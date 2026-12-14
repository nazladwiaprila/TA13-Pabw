import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { BooksModule } from './books/books.module';
import { LoansModule } from './loans/loans.module';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';
import { Book } from './books/book.entity';
import { Loan } from './loans/loan.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => ({
        type: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        username: process.env.DB_USERNAME || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_DATABASE || 'sipustaka_nest',
        entities: [User, Book, Loan],
        synchronize: process.env.DB_SYNCHRONIZE === 'true',
      }),
    }),
    UsersModule,
    AuthModule,
    BooksModule,
    LoansModule,
  ],
})
export class AppModule {}
