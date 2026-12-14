import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';
export class CreateLoanDto {
  @Transform(({ value }) => Number(value)) @IsInt({ message: 'ID buku harus berupa angka' }) @Min(1) book_id;
  @IsOptional() @IsDateString({}, { message: 'Tanggal peminjaman tidak valid' }) borrowed_at;
}
