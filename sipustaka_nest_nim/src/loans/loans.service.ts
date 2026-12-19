import {
    ForbiddenException,
    Injectable,
    NotFoundException,
    UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from '../entities/book.entity.js';
import { Loan } from '../entities/loan.entity.js';
import type { CreateLoanDto } from './dto/create-loan.dto.js';
import type { UpdateLoanDto } from './dto/update-loan.dto.js';

interface LoanBookResponse {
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

export interface LoanResponse {
    id: number;
    book_id: number;
    user_id: number;
    tanggal_pinjam: string;
    tanggal_kembali: string | null;
    status: 'Dipinjam' | 'Dikembalikan';
    created_at: Date;
    updated_at: Date;
    book: LoanBookResponse;
}

@Injectable()
export class LoansService {
    constructor(
        @InjectRepository(Loan)
        private readonly loans: Repository<Loan>,
        @InjectRepository(Book)
        private readonly books: Repository<Book>,
    ) {}

    async findAll(userId: number, baseUrl: string): Promise<LoanResponse[]> {
        const loans = await this.loans.find({
            where: { user_id: userId },
            relations: { book: true },
            order: { created_at: 'DESC' },
        });
        return loans.map((loan) => this.toResponse(loan, baseUrl));
    }

    async create(
        userId: number,
        dto: CreateLoanDto,
        baseUrl: string,
    ): Promise<LoanResponse> {
        await this.findBook(dto.book_id);
        this.validateDates(dto.tanggal_pinjam, dto.tanggal_kembali);

        const loan = this.loans.create({
            book_id: dto.book_id,
            user_id: userId,
            tanggal_pinjam: dto.tanggal_pinjam,
            tanggal_kembali: dto.tanggal_kembali ?? null,
            status: dto.status,
        });
        await this.loans.save(loan);
        return this.toResponse(await this.findLoan(loan.id), baseUrl);
    }

    async findOne(
        id: number,
        userId: number,
        baseUrl: string,
    ): Promise<LoanResponse> {
        const loan = await this.findLoan(id);
        this.assertOwner(loan, userId);
        return this.toResponse(loan, baseUrl);
    }

    async update(
        id: number,
        userId: number,
        dto: UpdateLoanDto,
        baseUrl: string,
    ): Promise<LoanResponse> {
        const loan = await this.findLoan(id);
        this.assertOwner(loan, userId);

        if (dto.book_id !== undefined) {
            await this.findBook(dto.book_id);
        }

        const tanggalPinjam = dto.tanggal_pinjam ?? loan.tanggal_pinjam;
        const tanggalKembali =
            dto.tanggal_kembali !== undefined
                ? dto.tanggal_kembali
                : loan.tanggal_kembali;
        this.validateDates(tanggalPinjam, tanggalKembali);

        await this.loans.update({ id }, dto);
        return this.toResponse(await this.findLoan(id), baseUrl);
    }

    async delete(id: number, userId: number): Promise<void> {
        const loan = await this.findLoan(id);
        this.assertOwner(loan, userId);
        await this.loans.delete({ id });
    }

    private async findLoan(id: number): Promise<Loan> {
        const loan = await this.loans.findOne({
            where: { id },
            relations: { book: true },
        });
        if (!loan) {
            throw new NotFoundException('Peminjaman tidak ditemukan');
        }
        return loan;
    }

    private async findBook(id: number): Promise<Book> {
        const book = await this.books.findOne({ where: { id } });
        if (!book) {
            throw new NotFoundException('Buku tidak ditemukan');
        }
        return book;
    }

    private assertOwner(loan: Loan, userId: number): void {
        if (loan.user_id !== userId) {
            throw new ForbiddenException(
                'Anda tidak berhak mengakses peminjaman ini',
            );
        }
    }

    private validateDates(
        tanggalPinjam: string,
        tanggalKembali: string | null | undefined,
    ): void {
        if (
            tanggalKembali &&
            new Date(tanggalKembali) < new Date(tanggalPinjam)
        ) {
            throw new UnprocessableEntityException({
                message: 'Validasi gagal',
                errors: {
                    tanggal_kembali: [
                        'Tanggal kembali harus sama atau setelah tanggal pinjam',
                    ],
                },
            });
        }
    }

    private toResponse(loan: Loan, baseUrl: string): LoanResponse {
        return {
            id: loan.id,
            book_id: loan.book_id,
            user_id: loan.user_id,
            tanggal_pinjam: loan.tanggal_pinjam,
            tanggal_kembali: loan.tanggal_kembali,
            status: loan.status,
            created_at: loan.created_at,
            updated_at: loan.updated_at,
            book: {
                id: loan.book.id,
                judul: loan.book.judul,
                penulis: loan.book.penulis,
                penerbit: loan.book.penerbit,
                tahun_terbit: loan.book.tahun_terbit,
                stok: loan.book.stok,
                cover_url: loan.book.cover
                    ? `${baseUrl}/api/books/${loan.book.id}/cover`
                    : null,
                created_at: loan.book.created_at,
                updated_at: loan.book.updated_at,
            },
        };
    }
}
