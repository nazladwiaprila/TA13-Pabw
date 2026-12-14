import { Dependencies, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';

@Injectable()
@Dependencies(getRepositoryToken(User))
export class UsersService {
  constructor(repository) { this.repository = repository; }
  findByEmail(email) { return this.repository.createQueryBuilder('user').addSelect('user.password').where('user.email = :email', { email }).getOne(); }
  findById(id) { return this.repository.findOne({ where: { id: Number(id) } }); }
  create(data) { return this.repository.save(this.repository.create(data)); }
}
