import { HttpException, HttpStatus } from '@nestjs/common';

export class CustomAlreadyExistException extends HttpException {
  failedProcess: any;
  constructor(message: string, failedProcess: string, statusCode = 409) {
    super(
      {
        status: statusCode,
        message,
        failedProcess,
      },
      HttpStatus.CONFLICT,
    );
  }
}
