import { ConflictException, Dependencies, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Loan } from './loan.entity';
import { Book } from '../books/book.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loans, books) { this.loans = loans; this.books = books; }
  response(loan) { return { id: loan.id, user_id: loan.user_id, book_id: loan.book_id,
    borrowed_at: loan.borrowed_at, due_date: loan.due_date, tanggal_pinjam: loan.borrowed_at,
    tanggal_kembali: loan.due_date, status: loan.status,
    created_at: loan.created_at, updated_at: loan.updated_at,
    user: loan.user ? { id: loan.user.id, name: loan.user.name, email: loan.user.email } : undefined,
    book: loan.book ? { id: loan.book.id, title: loan.book.title, author: loan.book.author } : undefined };
  }
  async findAllForUser(userId) { return (await this.loans.find({ where: { user_id: Number(userId) }, relations: { book: true }, order: { id: 'DESC' } })).map((loan) => this.response(loan)); }
  async owned(id, userId) {
    const loan = await this.loans.findOne({ where: { id: Number(id) }, relations: { book: true, user: true } });
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    if (Number(loan.user_id) !== Number(userId)) throw new ForbiddenException('Peminjaman ini milik pengguna lain');
    return loan;
  }
  async findOneForUser(id, userId) { return this.response(await this.owned(id, userId)); }
  async create(data, userId) {
    const book = await this.books.findOne({ where: { id: Number(data.book_id) } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    const active = await this.loans.findOne({ where: { user_id: Number(userId), book_id: book.id, status: 'Dipinjam' } });
    if (active) throw new ConflictException('Anda masih meminjam buku ini');
    const update = await this.books.createQueryBuilder().update(Book).set({ stock: () => '`stok` - 1' }).where('id = :id AND `stok` > 0', { id: book.id }).execute();
    if (!update.affected) throw new ConflictException('Stok buku habis');
    try {
      const loan = await this.loans.save(this.loans.create({ user_id: Number(userId), book_id: book.id,
        borrowed_at: data.borrowed_at || new Date().toISOString().slice(0, 10), due_date: null, status: 'Dipinjam' }));
      return this.response(await this.loans.findOne({ where: { id: loan.id }, relations: { book: true } }));
    } catch (error) {
      await this.books.createQueryBuilder().update(Book).set({ stock: () => '`stok` + 1' }).where('id = :id', { id: book.id }).execute();
      throw error;
    }
  }
  async returnBook(id, userId) {
    const loan = await this.owned(id, userId);
    if (loan.status === 'Dikembalikan') throw new ConflictException('Peminjaman sudah dikembalikan');
    const returnedAt = new Date().toISOString().slice(0, 10);
    const result = await this.loans.update({ id: loan.id, user_id: Number(userId), status: 'Dipinjam' }, { status: 'Dikembalikan', due_date: returnedAt });
    if (!result.affected) throw new ConflictException('Status peminjaman sudah berubah');
    await this.books.createQueryBuilder().update(Book).set({ stock: () => '`stok` + 1' }).where('id = :id', { id: loan.book_id }).execute();
    return { ...this.response({ ...loan, status: 'Dikembalikan', due_date: returnedAt }) };
  }
  async update(id, data, userId) {
    if (data.status === 'Dikembalikan') return this.returnBook(id, userId);
    const loan = await this.owned(id, userId);
    if (loan.status !== data.status) throw new ConflictException('Status pinjaman hanya dapat diubah menjadi Dikembalikan');
    return this.response(loan);
  }
  async delete(id, userId) {
    const loan = await this.owned(id, userId);
    const result = await this.loans.delete({ id: loan.id, user_id: Number(userId) });
    if (!result.affected) throw new NotFoundException('Peminjaman tidak ditemukan');
    if (loan.status === 'Dipinjam') await this.books.createQueryBuilder().update(Book).set({ stock: () => '`stok` + 1' }).where('id = :id', { id: loan.book_id }).execute();
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
