
import { Injectable,Logger  } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { LeaveRequestStatus } from '../entity/enum/leave-request-status.js';
@Injectable()
export class MailService {

  private readonly logger = new Logger(MailService.name);
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS, 
    },
  });

  async sendOtp(to: string, otp: string) {
    await this.transporter.sendMail({
      from: `"My-Office" <${process.env.MAIL_USER}>`,
      to,
      subject: 'Password Reset OTP',
      html: `<p>Your OTP is <b>${otp}</b>. It expires in 10 minutes.</p>`,
    });
  }

  async sendLeaveDecision(params: {
    to: string;
    employeeName: string;
    requestNo: string;
    fromDate: string;
    toDate: string;
    decision: LeaveRequestStatus.APPROVED | LeaveRequestStatus.CANCELED;
    comment?: string;
  }): Promise<void> {
    const { to, employeeName, requestNo, fromDate, toDate, decision, comment } = params;

    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_USER,
        to,
        subject: `Leave request ${requestNo} ${decision}`,
        html: `
          <p>Hi ${employeeName},</p>
          <p>Your leave request <b>${requestNo}</b>
             (${fromDate} to ${toDate}) has been <b>${decision}</b>.</p>
          ${comment ? `<p>Comment: ${comment}</p>` : ''}
          <p>Regards,<br/>My-Office Team</p>
        `,
      });
    } catch (error) {
      this.logger.error(`Failed to send mail to ${to}`, error);
    }
  }

}