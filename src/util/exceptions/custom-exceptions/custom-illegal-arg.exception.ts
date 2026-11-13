import { HttpException, HttpStatus } from '@nestjs/common';
export class CustomIllegalArgumentException extends HttpException {
  constructor(message: string) {
    super({ status: 400, message }, HttpStatus.BAD_REQUEST);
  }
}
