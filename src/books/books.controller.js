import { Bind, Body, Controller, Delete, Dependencies, Get, MethodNotAllowedException, Param, Patch, Post, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createReadStream } from 'node:fs';
import { basename } from 'node:path';
import { BooksService } from './books.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { validationPipe } from '../common/validation.pipe';
import { coverOptions, removeCover } from './upload.config';

@Controller('books')
@Dependencies(BooksService)
export class BooksController {
  constructor(service) { this.service = service; }
  @Get() @Bind() findAll() { return this.service.findAll(); }
  @Get(':id/cover') @Bind(Param('id'), Res()) async cover(id, res) { const path = await this.service.cover(id); res.type(basename(path).toLowerCase().match(/\.png$/) ? 'image/png' : 'image/jpeg'); createReadStream(path).pipe(res); }
  @Get(':id') @Bind(Param('id')) findOne(id) { return this.service.findOne(id); }
  @Post() @UseGuards(JwtAuthGuard) @UseInterceptors(FileInterceptor('cover', coverOptions())) @Bind(Body(validationPipe(CreateBookDto)), UploadedFile()) async create(data, file) { try { return await this.service.create(data, file); } catch (error) { removeCover(file?.path); throw error; } }
  @Patch(':id') @UseGuards(JwtAuthGuard) @UseInterceptors(FileInterceptor('cover', coverOptions())) @Bind(Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile()) async update(id, data, file) { try { return await this.service.update(id, data, file); } catch (error) { removeCover(file?.path); throw error; } }
  @Post(':id') @UseGuards(JwtAuthGuard) @UseInterceptors(FileInterceptor('cover', coverOptions())) @Bind(Param('id'), Body(validationPipe(UpdateBookDto)), UploadedFile()) async updateWithPost(id, data, file) { if (data._method !== 'PATCH') { removeCover(file?.path); throw new MethodNotAllowedException('Gunakan _method=PATCH untuk mengubah buku'); } try { return await this.service.update(id, data, file); } catch (error) { removeCover(file?.path); throw error; } }
  @Delete(':id') @UseGuards(JwtAuthGuard) @Bind(Param('id')) delete(id) { return this.service.delete(id); }
}
