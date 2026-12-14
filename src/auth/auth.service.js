import { ConflictException, Dependencies, Injectable, UnprocessableEntityException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { revokedTokens } from './token-blacklist';

const DUMMY_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8u3h/cT0Hk3k8m5zU1q6W7WUPzQw9e';
@Injectable()
@Dependencies(UsersService, JwtService)
export class AuthService {
  constructor(users, jwt) { this.users = users; this.jwt = jwt; }
  async register(data) {
    if (data.password_confirmation !== undefined && data.password !== data.password_confirmation) {
      throw new UnprocessableEntityException({ message: 'Data yang dikirim tidak valid', errors: { password_confirmation: ['Konfirmasi password tidak sama'] } });
    }
    try {
      const user = await this.users.create({ name: data.name.trim(), email: data.email.toLowerCase(), password: await bcrypt.hash(data.password, 10), role: 'user' });
      return { message: 'Registrasi berhasil', user: this.publicUser(user) };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY' || error.code === '23505') throw new ConflictException('Email sudah terdaftar');
      throw error;
    }
  }
  publicUser(user) { return { id: user.id, name: user.name, email: user.email }; }
  async login(data) {
    const user = await this.users.findByEmail(data.email.toLowerCase());
    const valid = await bcrypt.compare(data.password, user?.password || DUMMY_HASH);
    if (!user || !valid) throw new UnauthorizedException('Email atau password salah');
    const access_token = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return { message: 'Login berhasil', token_type: 'Bearer', access_token, user: this.publicUser(user) };
  }
  async me(id) {
    const user = await this.users.findById(id);
    if (!user) throw new UnauthorizedException('Pengguna tidak ditemukan');
    return this.publicUser(user);
  }
  logout(token) { revokedTokens.add(token); return { message: 'Logout berhasil' }; }
}
