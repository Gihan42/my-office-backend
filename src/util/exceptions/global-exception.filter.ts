import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';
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
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // ---------- Nest built-in HttpException (ValidationPipe, NotFoundException, ...) ----------
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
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

    // ---------- Custom exceptions ----------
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
        .status(HttpStatus.FORBIDDEN)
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
      this.logger.error(exception.message, exception.stack);
      return response
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json(new ResponseUtil(500, 'IO Error', exception.message));
    }

    if (exception instanceof CustomNoContentException) {
     
      return response.status(HttpStatus.NO_CONTENT).send();
    }

    // ---------- Database errors (PostgreSQL SQLSTATE codes) ----------
    if (exception instanceof QueryFailedError) {
      const err = (exception as any).driverError ?? {};
      const code: string | undefined = err.code;

      switch (code) {
        case '23505': {
          // unique_violation:not log
          const column = err.detail?.match(/Key \((.+?)\)=/)?.[1];
          return response
            .status(HttpStatus.CONFLICT)
            .json(
              new ResponseUtil(
                409,
                'Duplicate entry',
                column ? `${column} already exists` : 'Record already exists',
              ),
            );
        }

        case '23503': // foreign_key_violation
          return response
            .status(HttpStatus.CONFLICT)
            .json(
              new ResponseUtil(
                409,
                'Related record conflict',
                'Referenced record does not exist or is still in use',
              ),
            );

        case '23502': // not_null_violation
          return response
            .status(HttpStatus.BAD_REQUEST)
            .json(
              new ResponseUtil(
                400,
                'Required field is missing',
                err.column ? `${err.column} is required` : 'Invalid field value',
              ),
            );

        case '22P02': // invalid_text_representation (wrong type / bad enum)
          return response
            .status(HttpStatus.BAD_REQUEST)
            .json(
              new ResponseUtil(400, 'Invalid input', 'Invalid value format'),
            );

        default:
          // unexpected DB error:
          this.logger.error(exception.message, exception.stack);
          return response
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .json(
              new ResponseUtil(
                500,
                'Database Error',
                'Database operation failed',
              ),
            );
      }
    }

    // ---------- Unexpected errors (TypeError  bugs) ----------
    this.logger.error(exception?.message, exception?.stack);
    return response
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json(
        new ResponseUtil(500, 'Internal Server Error', 'Something went wrong'),
      );
  }
}