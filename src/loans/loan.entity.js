import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Book } from '../books/book.entity';

@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn() id;
  @Column({ type: 'int' }) user_id;
  @Column({ type: 'int' }) book_id;
  @Column({ name: 'tanggal_pinjam', type: 'date' }) borrowed_at;
  @Column({ name: 'tanggal_kembali', type: 'date', nullable: true }) due_date;
  @Column({ type: 'varchar', length: 30, default: 'Dipinjam' }) status;
  @CreateDateColumn() created_at;
  @UpdateDateColumn() updated_at;
  @ManyToOne(() => User, (user) => user.loans, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'user_id' }) user;
  @ManyToOne(() => Book, (book) => book.loans, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'book_id' }) book;
}
