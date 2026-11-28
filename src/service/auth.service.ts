import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import { Employee } from '../entity/employee.entity';                       
import { PasswordResetOtp } from '../entity/password-reset-otp.entity';
import { MailService } from '../service/mail.service';
import { ResetPasswordDto } from '../dto/change-password/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Employee)
    private userRepo: Repository<Employee>,

    @InjectRepository(PasswordResetOtp)
    private otpRepo: Repository<PasswordResetOtp>,

    private mailService: MailService,
  ) {}


  async forgotPassword(email: string) {
    const genericResponse = {
      message: 'If the email exists, an OTP has been sent',
    };

    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) return genericResponse;

    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

   
    await this.otpRepo.delete({ email });
    await this.otpRepo.save({
      email,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await this.mailService.sendOtp(email, otp);
    return genericResponse;
  }

  
  async resetPassword(dto: ResetPasswordDto) {
    const { email, otp, newPassword, confirmPassword } = dto;

    if (newPassword !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const record = await this.otpRepo.findOne({ where: { email } });
    if (!record) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (record.expiresAt < new Date()) {
      await this.otpRepo.delete({ email });
      throw new BadRequestException('OTP expired');
    }

    if (record.attempts >= 5) {
      await this.otpRepo.delete({ email });
      throw new BadRequestException('Too many attempts, request a new OTP');
    }

    const isValid = await bcrypt.compare(otp, record.otpHash);
    if (!isValid) {
      record.attempts += 1;
      await this.otpRepo.save(record);
      throw new BadRequestException('Invalid OTP');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepo.update({ email }, { password: hashedPassword });
    await this.otpRepo.delete({ email }); 

    return { message: 'Password changed successfully' };
  }
}