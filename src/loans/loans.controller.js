import { Bind, Body, Controller, Delete, Dependencies, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { LoansService } from './loans.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateLoanDto } from './dto/create-loan.dto';
import { validationPipe } from '../common/validation.pipe';
import { UpdateLoanDto } from './dto/update-loan.dto';

@Controller('loans')
@UseGuards(JwtAuthGuard)
@Dependencies(LoansService)
export class LoansController {
  constructor(service) { this.service = service; }
  @Get() @Bind(Req()) findAll(req) { return this.service.findAllForUser(req.user.id); }
  @Get(':id') @Bind(Param('id'), Req()) findOne(id, req) { return this.service.findOneForUser(id, req.user.id); }
  @Post() @Bind(Body(validationPipe(CreateLoanDto)), Req()) create(body, req) { return this.service.create(body, req.user.id); }
  @Patch(':id') @Bind(Param('id'), Body(validationPipe(UpdateLoanDto)), Req()) update(id, body, req) { return this.service.update(id, body, req.user.id); }
  @Patch(':id/return') @Bind(Param('id'), Req()) returnBook(id, req) { return this.service.returnBook(id, req.user.id); }
  @Delete(':id') @Bind(Param('id'), Req()) delete(id, req) { return this.service.delete(id, req.user.id); }
}
