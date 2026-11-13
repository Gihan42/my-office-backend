import { HttpException, HttpStatus } from '@nestjs/common';
export class CustomBadCredentialsException extends HttpException {
  constructor(message: string) {
    super({ status: 401, message }, HttpStatus.UNAUTHORIZED);
  }
}
