import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Put,
    Req,
    Res,
    StreamableFile,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { Public } from '../common/decorators/public.decorator.js';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Controller('books')
export class BooksController {
    constructor(private readonly booksService: BooksService) {}

    @Public()
    @Get()
    async findAll(@Req() request: Request) {
        const data = await this.booksService.findAll(this.baseUrl(request));
        return { message: 'Daftar buku', data };
    }

    @Public()
    @Get(':id/cover')
    async cover(
        @Param('id', ParseIntPipe) id: number,
        @Res({ passthrough: true }) response: Response,
    ): Promise<StreamableFile> {
        const cover = await this.booksService.getCover(id);
        response.setHeader('Content-Type', cover.mimeType);
        return new StreamableFile(cover.stream);
    }

    @Public()
    @Get(':id')
    async findOne(
        @Param('id', ParseIntPipe) id: number,
        @Req() request: Request,
    ) {
        const data = await this.booksService.findOne(id, this.baseUrl(request));
        return { message: 'Detail buku', data };
    }

    @Post()
    @UseInterceptors(FileInterceptor('cover'))
    async create(
        @Body() dto: CreateBookDto,
        @UploadedFile() cover: Express.Multer.File | undefined,
        @Req() request: Request,
    ) {
        const data = await this.booksService.create(
            dto,
            cover,
            this.baseUrl(request),
        );
        return { message: 'Buku berhasil ditambahkan', data };
    }

    @Put(':id')
    @UseInterceptors(FileInterceptor('cover'))
    async updatePut(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateBookDto,
        @UploadedFile() cover: Express.Multer.File | undefined,
        @Req() request: Request,
    ) {
        return this.update(id, dto, cover, request);
    }

    @Patch(':id')
    @UseInterceptors(FileInterceptor('cover'))
    async updatePatch(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateBookDto,
        @UploadedFile() cover: Express.Multer.File | undefined,
        @Req() request: Request,
    ) {
        return this.update(id, dto, cover, request);
    }

    @Delete(':id')
    async delete(@Param('id', ParseIntPipe) id: number) {
        await this.booksService.delete(id);
        return { message: 'Buku berhasil dihapus' };
    }

    private async update(
        id: number,
        dto: UpdateBookDto,
        cover: Express.Multer.File | undefined,
        request: Request,
    ) {
        const data = await this.booksService.update(
            id,
            dto,
            cover,
            this.baseUrl(request),
        );
        return { message: 'Buku berhasil diubah', data };
    }

    private baseUrl(request: Request): string {
        return `${request.protocol}://${request.get('host')}`;
    }
}
