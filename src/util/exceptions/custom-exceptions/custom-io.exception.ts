import { HttpException, HttpStatus } from '@nestjs/common';
export class CustomIOException extends HttpException {
  constructor(message: string) {
    super({ status: 500, message }, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
