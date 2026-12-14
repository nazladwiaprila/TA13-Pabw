import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn() id;
  @Column({ name: 'judul', type: 'varchar', length: 255 }) title;
  @Column({ name: 'penulis', type: 'varchar', length: 255 }) author;
  @Column({ name: 'penerbit', type: 'varchar', length: 255, default: '' }) publisher;
  @Column({ name: 'tahun_terbit', type: 'int' }) publication_year;
  @Column({ name: 'stok', type: 'int', default: 1 }) stock;
  @Column({ name: 'cover', type: 'varchar', length: 255, nullable: true }) cover_path;
  @CreateDateColumn() created_at;
  @UpdateDateColumn() updated_at;
  @OneToMany(() => Loan, (loan) => loan.book) loans;
}
