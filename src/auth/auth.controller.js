import { Bind, Body, Controller, Dependencies, Get, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { validationPipe } from '../common/validation.pipe';

@Controller('auth')
@Dependencies(AuthService)
export class AuthController {
  constructor(service) { this.service = service; }
  @Post('register') @Bind(Body(validationPipe(RegisterDto))) register(body) { return this.service.register(body); }
  @Post('login') @HttpCode(HttpStatus.OK) @Bind(Body(validationPipe(LoginDto))) login(body) { return this.service.login(body); }
  @Get('me') @UseGuards(JwtAuthGuard) @Bind(Req()) me(req) { return this.service.me(req.user.id); }
  @Post('logout') @HttpCode(HttpStatus.OK) @UseGuards(JwtAuthGuard) @Bind(Req()) logout(req) { return this.service.logout(req.token); }
}
