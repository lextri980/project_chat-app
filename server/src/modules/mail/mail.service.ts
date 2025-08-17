import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  /**
   * [Sub service] Send mail to verify account
   * @param email - Email of receiver
   * @param otp - OTP to verify account
   */
  async sendMailOtpVerifyAccount(email: string, otp: string) {
    await this.mailerService.sendMail({
      to: email,
      subject: 'OTP to verify account',
      template: './mail-confirm-register',
      context: {
        email: email,
        otp: otp,
      },
    });
  }
}
