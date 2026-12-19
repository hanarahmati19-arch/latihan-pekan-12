import { Type } from 'class-transformer';
import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Max,
    MaxLength,
    Min,
} from 'class-validator';

export class UpdateBookDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    judul?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    penulis?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    penerbit?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1900)
    @Max(new Date().getFullYear())
    tahun_terbit?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    stok?: number;
}
