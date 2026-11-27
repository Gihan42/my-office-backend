import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ResponseUtil } from '../response/response.util';

// Custom exceptions
import { CustomAlreadyExistException } from './custom-exceptions/custom-already-exist.exception';
import { CustomBadCredentialsException } from './custom-exceptions/custom-bad-credentials.exception';
import { CustomIllegalArgumentException } from './custom-exceptions/custom-illegal-arg.exception';
import { CustomIOException } from './custom-exceptions/custom-io.exception';
import { CustomNotFoundException } from './custom-exceptions/custom-not-found.exception';
import { CustomBadRequestException } from './custom-exceptions/custom-bad-request.exception';
import { CustomNoContentException } from './custom-exceptions/custom-no-content.exception';
import { CustomUnauthorizedException } from './custom-exceptions/custom-unauthorized.exception';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    const data: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;

      return response
        .status(status)
        .json(
          new ResponseUtil(
            status,
            res?.message || exception.message,
            res?.error || null,
          ),
        );
    }

    if (exception instanceof CustomAlreadyExistException) {
      return response
        .status(HttpStatus.CONFLICT)
        .json(
          new ResponseUtil(409, exception.message, exception.failedProcess),
        );
    }

    if (exception instanceof CustomNotFoundException) {
      return response
        .status(HttpStatus.NOT_FOUND)
        .json(new ResponseUtil(404, 'Not Found Error', exception.message));
    }

    if (exception instanceof CustomBadCredentialsException) {
      return response
        .status(HttpStatus.UNAUTHORIZED)
        .json(
          new ResponseUtil(401, 'Bad Credentials Exception', exception.message),
        );
    }

    if (exception instanceof CustomUnauthorizedException) {
      return response
        .status(HttpStatus.UNAUTHORIZED)
        .json(
          new ResponseUtil(403, 'Unauthorized Exception', exception.message),
        );
    }

    if (exception instanceof CustomBadRequestException) {
      return response
        .status(HttpStatus.BAD_REQUEST)
        .json(new ResponseUtil(400, 'Bad Request', exception.message));
    }

    if (exception instanceof CustomIllegalArgumentException) {
      return response
        .status(HttpStatus.BAD_REQUEST)
        .json(new ResponseUtil(400, 'Invalid Argument', exception.message));
    }

    if (exception instanceof CustomIOException) {
      return response
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json(new ResponseUtil(500, 'IO Error', exception.message));
    }

    if (exception instanceof CustomNoContentException) {
      return response
        .status(HttpStatus.NO_CONTENT)
        .json(new ResponseUtil(204, 'No Content', exception.message));
    }

    const msg = exception?.message?.toLowerCase() || '';
    console.error('Unhandled exception:', exception?.message, exception?.stack);

    // Constraint / foreign key
    if (
      msg.includes('constraint') ||
      msg.includes('foreign key') ||
      msg.includes('integrity')
    ) {
      return response
        .status(HttpStatus.CONFLICT)
        .json(
          new ResponseUtil(
            409,
            'Cannot be deleted because it is referenced in another entity',
            'Delete operation failed',
          ),
        );
    }

    // SQL syntax / null / field error
    if (
      msg.includes('unknown column') ||
      msg.includes('syntax error') ||
      msg.includes('null value')
    ) {
      return response
        .status(HttpStatus.BAD_REQUEST)
        .json(
          new ResponseUtil(
            400,
            'Invalid SQL or field reference',
            exception.message,
          ),
        );
    }

    // generic "database" keyword
    if (msg.includes('database')) {
      return response
        .status(HttpStatus.BAD_REQUEST)
        .json(new ResponseUtil(400, 'Database Error', exception.message));
    }

    return response
      .status(HttpStatus.UNPROCESSABLE_ENTITY)
      .json(
        new ResponseUtil(
          422,
          'Operation Failed',
          exception.message || 'Unexpected error',
        ),
      );
  }
}
