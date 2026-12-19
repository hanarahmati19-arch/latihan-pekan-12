import {
    ConflictException,
    Injectable,
    NotFoundException,
    UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import type { Readable } from 'node:stream';
import { Repository } from 'typeorm';
import { Book } from '../entities/book.entity.js';
import { Loan } from '../entities/loan.entity.js';
import type { CreateBookDto } from './dto/create-book.dto.js';
import type { UpdateBookDto } from './dto/update-book.dto.js';

export interface BookResponse {
    id: number;
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: number;
    stok: number;
    cover_url: string | null;
    created_at: Date;
    updated_at: Date;
}

@Injectable()
export class BooksService {
    constructor(
        @InjectRepository(Book)
        private readonly books: Repository<Book>,
        @InjectRepository(Loan)
        private readonly loans: Repository<Loan>,
    ) {}

    async findAll(baseUrl: string): Promise<BookResponse[]> {
        const books = await this.books.find({
            order: { created_at: 'DESC' },
        });
        return books.map((book) => this.toResponse(book, baseUrl));
    }

    async findOne(id: number, baseUrl: string): Promise<BookResponse> {
        const book = await this.findBook(id);
        return this.toResponse(book, baseUrl);
    }

    async create(
        dto: CreateBookDto,
        cover: Express.Multer.File | undefined,
        baseUrl: string,
    ): Promise<BookResponse> {
        const coverPath = cover ? await this.saveCover(cover) : null;
        const book = this.books.create({
            judul: dto.judul,
            penulis: dto.penulis,
            penerbit: dto.penerbit,
            tahun_terbit: dto.tahun_terbit,
            stok: dto.stok,
            cover: coverPath,
        });

        try {
            await this.books.save(book);
        } catch (error) {
            if (coverPath) {
                await this.deleteCover(coverPath);
            }
            throw error;
        }

        return this.toResponse(book, baseUrl);
    }

    async update(
        id: number,
        dto: UpdateBookDto,
        cover: Express.Multer.File | undefined,
        baseUrl: string,
    ): Promise<BookResponse> {
        const existing = await this.findBook(id);
        const newCover = cover ? await this.saveCover(cover) : undefined;
        const changes: Partial<Book> = {};
        if (dto.judul !== undefined) changes.judul = dto.judul;
        if (dto.penulis !== undefined) changes.penulis = dto.penulis;
        if (dto.penerbit !== undefined) changes.penerbit = dto.penerbit;
        if (dto.tahun_terbit !== undefined) {
            changes.tahun_terbit = dto.tahun_terbit;
        }
        if (dto.stok !== undefined) changes.stok = dto.stok;
        if (newCover) changes.cover = newCover;

        const result = await this.books.update({ id }, changes);
        if (!result.affected) {
            if (newCover) {
                await this.deleteCover(newCover);
            }
            throw new NotFoundException('Buku tidak ditemukan');
        }

        if (newCover && existing.cover) {
            await this.deleteCover(existing.cover);
        }

        const updated = await this.findBook(id);
        return this.toResponse(updated, baseUrl);
    }

    async delete(id: number): Promise<void> {
        const book = await this.findBook(id);
        const hasLoans = await this.loans.existsBy({ book_id: id });
        if (hasLoans) {
            throw new ConflictException(
                'Buku tidak bisa dihapus karena memiliki data peminjaman',
            );
        }

        await this.books.delete({ id });
        if (book.cover) {
            await this.deleteCover(book.cover);
        }
    }

    async getCover(id: number): Promise<{
        stream: Readable;
        mimeType: string;
    }> {
        const book = await this.findBook(id);
        if (!book.cover) {
            throw new NotFoundException('Sampul tidak ditemukan');
        }

        const coverPath = this.coverPath(book.cover);
        try {
            await stat(coverPath);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
                throw new NotFoundException('Sampul tidak ditemukan');
            }
            throw error;
        }

        const extension = extname(coverPath).toLowerCase();
        const mimeTypes: Record<string, string> = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
        };

        return {
            stream: createReadStream(coverPath),
            mimeType: mimeTypes[extension] ?? 'application/octet-stream',
        };
    }

    private async findBook(id: number): Promise<Book> {
        const book = await this.books.findOne({ where: { id } });
        if (!book) {
            throw new NotFoundException('Buku tidak ditemukan');
        }
        return book;
    }

    private async saveCover(file: Express.Multer.File): Promise<string> {
        const allowedMimeTypes = ['image/jpeg', 'image/png'];
        const extension = extname(file.originalname).toLowerCase();
        if (
            !allowedMimeTypes.includes(file.mimetype) ||
            !['.jpg', '.jpeg', '.png'].includes(extension)
        ) {
            throw new UnprocessableEntityException({
                message: 'Validasi gagal',
                errors: { cover: ['Sampul harus berupa jpg, jpeg, atau png'] },
            });
        }

        if (file.size > 2 * 1024 * 1024) {
            throw new UnprocessableEntityException({
                message: 'Validasi gagal',
                errors: { cover: ['Ukuran sampul maksimal 2 MB'] },
            });
        }

        const relativePath = `covers/${randomUUID()}${extension}`;
        const destination = this.coverPath(relativePath);
        await mkdir(join(destination, '..'), { recursive: true });
        await writeFile(destination, file.buffer);
        return relativePath;
    }

    private coverPath(relativePath: string): string {
        return join(process.cwd(), 'storage', relativePath);
    }

    private async deleteCover(relativePath: string): Promise<void> {
        try {
            await unlink(this.coverPath(relativePath));
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
                throw error;
            }
        }
    }

    private toResponse(book: Book, baseUrl: string): BookResponse {
        return {
            id: book.id,
            judul: book.judul,
            penulis: book.penulis,
            penerbit: book.penerbit,
            tahun_terbit: book.tahun_terbit,
            stok: book.stok,
            cover_url: book.cover
                ? `${baseUrl}/api/books/${book.id}/cover`
                : null,
            created_at: book.created_at,
            updated_at: book.updated_at,
        };
    }
}
