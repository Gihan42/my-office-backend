import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomBadRequestException extends HttpException {
  constructor(message: string) {
    super({ status: 400, message }, HttpStatus.BAD_REQUEST);
  }
}
