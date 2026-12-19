import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional, Min } from 'class-validator';

export class CreateLoanDto {
    @Type(() => Number)
    @IsInt()
    @Min(1)
    book_id: number;

    @IsDateString()
    tanggal_pinjam: string;

    @IsOptional()
    @IsDateString()
    tanggal_kembali?: string | null;

    @IsEnum(['Dipinjam', 'Dikembalikan'])
    status: 'Dipinjam' | 'Dikembalikan';
}
