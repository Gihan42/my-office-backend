import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtUtil } from '../util/jwt.util';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtUtil: JwtUtil) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token is missing');
    }

    const token = authHeader.split(' ')[1];

    try {
      if (this.jwtUtil.isRefreshToken(token)) {
        throw new ForbiddenException(
          'Refresh token cannot be used as access token',
        );
      }

      const decoded = this.jwtUtil.verifyToken(token);
      request.user = {
        empId: decoded.id,
        email: decoded.email || decoded.sub,
        userId: decoded.sub,
        role: decoded.type,
        tokenType: decoded.token_type,
      };

      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}