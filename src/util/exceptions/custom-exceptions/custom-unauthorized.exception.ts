import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomUnauthorizedException extends HttpException {
  constructor(message: string) {
    super({ status: 401, message }, HttpStatus.UNAUTHORIZED);
  }
}
