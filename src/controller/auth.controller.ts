import { Controller } from '@nestjs/common';
import {
  Post,
  Body,
  Req,
  HttpStatus,
  HttpCode,
  UseGuards,
  Put,
  Param,
  Delete,
  Get,
  Query,
  ParseIntPipe,
} from '@nestjs/common';

import { AuthService } from '../service/auth.service.js';
import { ForgotPasswordDto } from '../dto/change-password/forgot-password.dto.js';
import { ResetPasswordDto } from '../dto/change-password/reset-password.dto.js';
import { ResponseUtil } from '../util/response/response.util.js';
import { VerifyOtpDto } from '../dto/change-password/verify-otp.dto.js';
@Controller('/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<ResponseUtil> {
    const response = await this.authService.forgotPassword(dto.email);
    return new ResponseUtil(
      200,
      'Password reset otp sent successfully',
      response,
    );
  }

  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<ResponseUtil> {
    const response = await this.authService.resetPassword(dto);
    return new ResponseUtil(
      200,
      'Password reset link sent successfully',
      response,
    );
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() dto: VerifyOtpDto):Promise<ResponseUtil> {
    const response = await this.authService.verifyOtp(dto);
    return new ResponseUtil(200, 'OTP verified successfully', response);
  }
}
