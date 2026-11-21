import { Injectable } from '@nestjs/common';
import jwt, { SignOptions } from 'jsonwebtoken';

@Injectable()
export class JwtUtil {
  private readonly SECRET: string;
  private readonly ACCESS_EXPIRE?: string;
  private readonly REFRESH_EXPIRE?: string;

  constructor() {
    this.SECRET =
      process.env.SECRET_KEY ||
      (() => {
        throw new Error('SECRET_KEY not defined');
      })();
    this.ACCESS_EXPIRE = process.env.JWT_ACCESS_EXPIRATION;
    this.REFRESH_EXPIRE = process.env.JWT_REFRESH_EXPIRATION;
  }

  // generateAccessToken(employee: { employeeId: string }, role: string): string {
  //   const options: SignOptions = {
  //     expiresIn: this.ACCESS_EXPIRE as jwt.SignOptions['expiresIn'],
  //     subject: employee.employeeId,
  //   };

  //   return jwt.sign({ type: role, token_type: 'access' }, this.SECRET, options);
  // }

  generateAccessToken(employee: { id: number; email: string }, role: string): string {
  const options: SignOptions = {
    expiresIn: this.ACCESS_EXPIRE as jwt.SignOptions['expiresIn'],
    subject: employee.email,
  };
   return jwt.sign(
    { id: employee.id, email: employee.email, type: role, token_type: 'access' },
    this.SECRET,
    options,
  );
}

  generateRefreshToken(employee: { employeeId: string }, role: string): string {
    const options: SignOptions = {
      expiresIn: this.REFRESH_EXPIRE as jwt.SignOptions['expiresIn'],
      subject: employee.employeeId,
    };

    return jwt.sign(
      { type: role, token_type: 'refresh' },
      this.SECRET,
      options,
    );
  }

  verifyToken(token: string): any {
    return jwt.verify(token, this.SECRET);
  }

  isRefreshToken(token: string): boolean {
    const decoded = jwt.decode(token) as any;
    return decoded?.token_type === 'refresh';
  }
}
