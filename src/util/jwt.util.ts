import { Injectable, UnauthorizedException } from '@nestjs/common';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { randomUUID } from 'crypto';

@Injectable()
export class JwtUtil {
  private readonly SECRET: string;
  private readonly ACCESS_EXPIRE: string;
  private readonly REFRESH_EXPIRE: string;

  constructor() {
    if (!process.env.SECRET_KEY) throw new Error('SECRET_KEY not defined');
    this.SECRET = process.env.SECRET_KEY;
    this.ACCESS_EXPIRE = process.env.JWT_ACCESS_EXPIRATION ?? '15m';
    this.REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRATION ?? '7d';
  }

  generateAccessToken(
    employee: { id: number; email: string },
    role: string,
  ): string {
    const options: SignOptions = {
      expiresIn: this.ACCESS_EXPIRE as SignOptions['expiresIn'],
      subject: employee.email,
    };
    return jwt.sign(
      { id: employee.id, email: employee.email, type: role, token_type: 'access' },
      this.SECRET,
      options,
    );
  }

  generateRefreshToken(employee: { email: string }, role: string): string {
    const options: SignOptions = {
      expiresIn: this.REFRESH_EXPIRE as SignOptions['expiresIn'],
      subject: employee.email,
      jwtid: randomUUID(), 
    };
    return jwt.sign({ type: role, token_type: 'refresh' }, this.SECRET, options);
  }

  verifyToken(token: string): JwtPayload {
    return jwt.verify(token, this.SECRET) as JwtPayload;
  }

  verifyRefreshToken(token: string): JwtPayload {
    const payload = jwt.verify(token, this.SECRET) as JwtPayload;
    if (payload.token_type !== 'refresh') {
      throw new UnauthorizedException('Not a refresh token');
    }
    return payload;
  }

  getExpiry(token: string): Date {
    const decoded = jwt.decode(token) as JwtPayload | null;
    if (!decoded?.exp) throw new UnauthorizedException('Token has no expiry');
    return new Date(decoded.exp * 1000);
  }

  isRefreshToken(token: string): boolean {
    const decoded = jwt.decode(token) as JwtPayload | null;
    return decoded?.token_type === 'refresh';
  }
}