import { HttpException, HttpStatus } from '@nestjs/common';
export class CustomIllegalArgumentException extends HttpException {
  constructor(message: string) {
    super({ status: 409, message }, HttpStatus.BAD_REQUEST);
  }
}
