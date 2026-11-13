import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomNoContentException extends HttpException {
  constructor(message: string = 'No Content') {
    super({ status: 204, message }, HttpStatus.NO_CONTENT);
  }
}
