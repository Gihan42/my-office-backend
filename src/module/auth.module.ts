import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from '../service/auth.service';
import { AuthController } from '../controller/auth.controller';
import { Employee } from '../entity/employee.entity';        
import { PasswordResetOtp } from '../entity/password-reset-otp.entity';
import { MailModule } from '../module/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Employee, PasswordResetOtp]), 
    MailModule,                                          
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}