import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from './loan.entity';
import { Book } from '../books/book.entity';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';
import { AuthModule } from '../auth/auth.module';
@Module({ imports: [TypeOrmModule.forFeature([Loan, Book]), AuthModule], controllers: [LoansController], providers: [LoansService] })
export class LoansModule {}
