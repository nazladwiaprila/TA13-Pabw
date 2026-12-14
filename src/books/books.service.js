import { Dependencies, Injectable, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Book } from './book.entity';
import { removeCover, resolveCoverPath } from './upload.config';
import { basename } from 'node:path';

@Injectable()
@Dependencies(getRepositoryToken(Book), ConfigService)
export class BooksService {
  constructor(repository, config) { this.repository = repository; this.config = config; }
  response(book) {
    const base = this.config.get('APP_URL') || 'http://localhost:3000';
    return { id: book.id, title: book.title, author: book.author, year: book.publication_year,
      publisher: book.publisher, stock: book.stock, cover_name: book.cover_path ? basename(book.cover_path) : null,
      judul: book.title, penulis: book.author, penerbit: book.publisher, tahun_terbit: book.publication_year,
      stok: book.stock, cover: book.cover_path,
      cover_url: book.cover_path ? `${base}/api/books/${book.id}/cover` : null,
      created_at: book.created_at, updated_at: book.updated_at };
  }
  async findAll() { return (await this.repository.find({ order: { id: 'DESC' } })).map((book) => this.response(book)); }
  async findOne(id) { const book = await this.repository.findOne({ where: { id: Number(id) } }); if (!book) throw new NotFoundException('Buku tidak ditemukan'); return this.response(book); }
  async create(data, file) {
    const book = await this.repository.save(this.repository.create({
      title: data.title, author: data.author, publication_year: data.year,
      publisher: data.publisher ?? '', stock: data.stock ?? 1,
      cover_path: file ? `covers/${file.filename}` : null,
    }));
    return this.findOne(book.id);
  }
  async update(id, data, file) {
    const book = await this.repository.findOne({ where: { id: Number(id) } });
    if (!book) { removeCover(file?.path); throw new NotFoundException('Buku tidak ditemukan'); }
    const changes = {};
    if (data.title !== undefined) changes.title = data.title;
    if (data.author !== undefined) changes.author = data.author;
    if (data.year !== undefined) changes.publication_year = data.year;
    if (data.publisher !== undefined) changes.publisher = data.publisher;
    if (data.stock !== undefined) changes.stock = data.stock;
    if (file) { removeCover(book.cover_path); changes.cover_path = `covers/${file.filename}`; }
    const result = await this.repository.update({ id: Number(id) }, changes);
    if (!result.affected) { removeCover(file?.path); throw new NotFoundException('Buku tidak ditemukan'); }
    return this.findOne(id);
  }
  async delete(id) {
    const book = await this.repository.findOne({ where: { id: Number(id) }, select: { id: true, cover_path: true } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    await this.repository.delete({ id: Number(id) });
    removeCover(book.cover_path);
    return { message: 'Buku berhasil dihapus' };
  }
  async cover(id) {
    const book = await this.repository.findOne({ where: { id: Number(id) } });
    if (!book?.cover_path) throw new NotFoundException('Sampul tidak ditemukan');
    return resolveCoverPath(book.cover_path);
  }
}
