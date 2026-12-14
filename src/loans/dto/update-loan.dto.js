import { IsIn } from 'class-validator';
export class UpdateLoanDto {
  @IsIn(['Dipinjam', 'Dikembalikan'], { message: 'Status peminjaman tidak valid' }) status;
}
