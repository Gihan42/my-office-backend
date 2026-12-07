import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from '../service/auth.service.js';
import { AuthController } from '../controller/auth.controller.js';
import { Employee } from '../entity/employee.entity.js';
import { PasswordResetOtp } from '../entity/password-reset-otp.entity.js';
import { MailModule } from '../module/mail.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Employee, PasswordResetOtp]), 
    MailModule,                                          
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}