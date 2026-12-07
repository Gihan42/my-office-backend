import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtUtil } from '../util/jwt.util.js';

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

    let payload: any;
    try {
      payload = this.jwtUtil.verifyToken(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    
    if (payload.token_type !== 'access') {
      throw new UnauthorizedException('Invalid token type');
    }

    
    request.user = {
      id: payload.id,
      empId: payload.id,
      email: payload.email,
      role: payload.type, 
    };

    return true;
  }
}