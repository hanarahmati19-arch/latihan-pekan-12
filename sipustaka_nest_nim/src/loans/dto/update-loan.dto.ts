import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateLoanDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    book_id?: number;

    @IsOptional()
    @IsDateString()
    tanggal_pinjam?: string;

    @IsOptional()
    @IsDateString()
    tanggal_kembali?: string | null;

    @IsOptional()
    @IsEnum(['Dipinjam', 'Dikembalikan'])
    status?: 'Dipinjam' | 'Dikembalikan';
}
