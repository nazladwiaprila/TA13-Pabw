import { Dependencies, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { revokedTokens } from './token-blacklist';

@Injectable()
@Dependencies(JwtService)
export class JwtAuthGuard {
  constructor(jwtService) { this.jwtService = jwtService; }
  async canActivate(context) {
    const request = context.switchToHttp().getRequest();
    const [scheme, token] = request.headers.authorization?.split(' ') || [];
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException('Token tidak ditemukan');
    if (revokedTokens.has(token)) throw new UnauthorizedException('Token sudah tidak berlaku');
    try {
      const payload = await this.jwtService.verifyAsync(token);
      request.user = { id: Number(payload.sub), email: payload.email, role: payload.role };
      request.token = token;
      return true;
    } catch { throw new UnauthorizedException('Token tidak valid atau kedaluwarsa'); }
  }
}
