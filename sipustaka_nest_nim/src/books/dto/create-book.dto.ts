import { Type } from 'class-transformer';
import {
    IsInt,
    IsNotEmpty,
    IsString,
    Max,
    MaxLength,
    Min,
} from 'class-validator';

export class CreateBookDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    judul: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    penulis: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    penerbit: string;

    @Type(() => Number)
    @IsInt()
    @Min(1900)
    @Max(new Date().getFullYear())
    tahun_terbit: number;

    @Type(() => Number)
    @IsInt()
    @Min(0)
    stok: number;
}
