import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { EntityPropertyNotFoundError, QueryFailedError } from 'typeorm';
import { ResponseUtil } from '../response/response.util.js';

// Custom exceptions
import { CustomAlreadyExistException } from './custom-exceptions/custom-already-exist.exception.js';
import { CustomBadCredentialsException } from './custom-exceptions/custom-bad-credentials.exception.js';
import { CustomIllegalArgumentException } from './custom-exceptions/custom-illegal-arg.exception.js';
import { CustomIOException } from './custom-exceptions/custom-io.exception.js';
import { CustomNotFoundException } from './custom-exceptions/custom-not-found.exception.js';
import { CustomBadRequestException } from './custom-exceptions/custom-bad-request.exception.js';
import { CustomNoContentException } from './custom-exceptions/custom-no-content.exception.js';
import { CustomUnauthorizedException } from './custom-exceptions/custom-unauthorized.exception.js';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // ---------- Custom exceptions (must be checked before HttpException) ----------
    if (exception instanceof CustomNoContentException) {
      return response.status(HttpStatus.NO_CONTENT).send();
    }

    if (exception instanceof CustomAlreadyExistException) {
      const res = exception.getResponse() as any;
      return response
        .status(HttpStatus.CONFLICT)
        .json(
          new ResponseUtil(
            409,
            res?.message || exception.message,
            res?.failedProcess ?? null,
          ),
        );
    }

    if (exception instanceof CustomNotFoundException) {
      const res = exception.getResponse() as any;
      return response
        .status(HttpStatus.NOT_FOUND)
        .json(
          new ResponseUtil(
            404,
            'Not Found Error',
            res?.message || exception.message,
          ),
        );
    }

    if (exception instanceof CustomBadCredentialsException) {
      const res = exception.getResponse() as any;
      return response
        .status(HttpStatus.UNAUTHORIZED)
        .json(
          new ResponseUtil(
            401,
            'Bad Credentials Exception',
            res?.message || exception.message,
          ),
        );
    }

    if (exception instanceof CustomUnauthorizedException) {
      const res = exception.getResponse() as any;
      return response
        .status(HttpStatus.FORBIDDEN)
        .json(
          new ResponseUtil(
            403,
            'Unauthorized Exception',
            res?.message || exception.message,
          ),
        );
    }

    if (exception instanceof CustomBadRequestException) {
      const res = exception.getResponse() as any;
      return response
        .status(HttpStatus.BAD_REQUEST)
        .json(
          new ResponseUtil(
            400,
            'Bad Request',
            res?.message || exception.message,
          ),
        );
    }

    if (exception instanceof CustomIllegalArgumentException) {
      const res = exception.getResponse() as any;
      return response
        .status(HttpStatus.BAD_REQUEST)
        .json(
          new ResponseUtil(
            400,
            'Invalid Argument',
            res?.message || exception.message,
          ),
        );
    }

    if (exception instanceof CustomIOException) {
      const res = exception.getResponse() as any;
      return response
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json(
          new ResponseUtil(
            500,
            'IO Error',
            res?.message || exception.message,
          ),
        );
    }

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

    // ---------- TypeORM invalid property errors ----------
    if (exception instanceof EntityPropertyNotFoundError) {
      return response
        .status(HttpStatus.BAD_REQUEST)
        .json(
          new ResponseUtil(400, 'Invalid field', exception.message),
        );
    }

    // ---------- Database errors (PostgreSQL SQLSTATE codes) ----------
    if (exception instanceof QueryFailedError) {
      const err = (exception as any).driverError ?? {};
      const code: string | undefined = err.code;

      switch (code) {
        case '23505': {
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

        case '23503':
          return response
            .status(HttpStatus.CONFLICT)
            .json(
              new ResponseUtil(
                409,
                'Related record conflict',
                'Referenced record does not exist or is still in use',
              ),
            );

        case '23502':
          return response
            .status(HttpStatus.BAD_REQUEST)
            .json(
              new ResponseUtil(
                400,
                'Required field is missing',
                err.column ? `${err.column} is required` : 'Invalid field value',
              ),
            );

        case '22P02':
          return response
            .status(HttpStatus.BAD_REQUEST)
            .json(
              new ResponseUtil(400, 'Invalid input', 'Invalid value format'),
            );

        default:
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

    // ---------- Unexpected errors ----------
    return response
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json(
        new ResponseUtil(
          500,
          'Internal Server Error',
          exception?.message || 'Something went wrong',
        ),
      );
  }
}