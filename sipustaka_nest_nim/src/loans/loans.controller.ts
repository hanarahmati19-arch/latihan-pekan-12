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
} from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../common/types/jwt-payload.type.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';
import { UpdateLoanDto } from './dto/update-loan.dto.js';
import { LoansService } from './loans.service.js';

@Controller('loans')
export class LoansController {
    constructor(private readonly loansService: LoansService) {}

    @Get()
    async findAll(@CurrentUser() user: JwtPayload, @Req() request: Request) {
        const data = await this.loansService.findAll(
            user.sub,
            this.baseUrl(request),
        );
        return { message: 'Daftar peminjaman saya', data };
    }

    @Post()
    async create(
        @CurrentUser() user: JwtPayload,
        @Body() dto: CreateLoanDto,
        @Req() request: Request,
    ) {
        const data = await this.loansService.create(
            user.sub,
            dto,
            this.baseUrl(request),
        );
        return { message: 'Peminjaman berhasil ditambahkan', data };
    }

    @Get(':id')
    async findOne(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() user: JwtPayload,
        @Req() request: Request,
    ) {
        const data = await this.loansService.findOne(
            id,
            user.sub,
            this.baseUrl(request),
        );
        return { message: 'Detail peminjaman', data };
    }

    @Put(':id')
    async updatePut(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() user: JwtPayload,
        @Body() dto: UpdateLoanDto,
        @Req() request: Request,
    ) {
        return this.update(id, user, dto, request);
    }

    @Patch(':id')
    async updatePatch(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() user: JwtPayload,
        @Body() dto: UpdateLoanDto,
        @Req() request: Request,
    ) {
        return this.update(id, user, dto, request);
    }

    @Delete(':id')
    async delete(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() user: JwtPayload,
    ) {
        await this.loansService.delete(id, user.sub);
        return { message: 'Peminjaman berhasil dihapus' };
    }

    private async update(
        id: number,
        user: JwtPayload,
        dto: UpdateLoanDto,
        request: Request,
    ) {
        const data = await this.loansService.update(
            id,
            user.sub,
            dto,
            this.baseUrl(request),
        );
        return { message: 'Peminjaman berhasil diubah', data };
    }

    private baseUrl(request: Request): string {
        return `${request.protocol}://${request.get('host')}`;
    }
}
