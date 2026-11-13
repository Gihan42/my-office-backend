import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomNotFoundException extends HttpException {
  constructor(message: string) {
    super({ status: 404, message }, HttpStatus.NOT_FOUND);
  }
}
