import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';
const trim = ({ value }) => typeof value === 'string' ? value.trim() : value;
export class CreateBookDto {
  @Transform(trim) @IsString() @IsNotEmpty({ message: 'Judul wajib diisi' }) @MaxLength(255) title;
  @Transform(trim) @IsString() @IsNotEmpty({ message: 'Penulis wajib diisi' }) @MaxLength(255) author;
  @Transform(({ value }) => value === '' ? undefined : Number(value)) @IsInt({ message: 'Tahun terbit harus berupa angka' }) @Min(1900) @Max(2100) year;
  @ValidateIf((_object, value) => value !== undefined) @Transform(trim) @IsString() @MaxLength(255) publisher;
  @ValidateIf((_object, value) => value !== undefined) @Transform(({ value }) => value === '' ? undefined : value === null ? null : Number(value)) @IsInt() @Min(0, { message: 'Stok tidak boleh negatif' }) stock;
}
