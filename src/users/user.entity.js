import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id;
  @Column({ type: 'varchar', length: 100 }) name;
  @Column({ type: 'varchar', length: 150, unique: true }) email;
  @Column({ type: 'varchar', length: 255, select: false }) password;
  @Column({ type: 'timestamp', nullable: true }) email_verified_at;
  @Column({ type: 'varchar', length: 100, nullable: true }) remember_token;
  @CreateDateColumn() created_at;
  @UpdateDateColumn() updated_at;
  @OneToMany(() => Loan, (loan) => loan.user) loans;
}
