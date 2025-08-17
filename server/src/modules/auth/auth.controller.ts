import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ResponseUtil } from 'src/utils/response.util';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('')
  async test() {
    return 'test';
  }

  /**
   * [Router] POST /auth/login
   * @param res - Express Response
   * @param body - LoginDto
   * @returns User information with accessToken
   */
  @Post('login')
  async login(@Res() res: Response, @Body() body: LoginDto) {
    const response = await this.authService.login(body);
    return ResponseUtil.success(res, response);
  }

  /**
   * [Router] POST /auth/register
   * @param res - Express Response
   * @param body - RegisterDto
   * @returns New user information
   */
  @Post('register')
  async register(@Res() res: Response, @Body() body: RegisterDto) {
    await this.authService.register(body);
    return ResponseUtil.created(res, null, 'Register successfully');
  }

  /**
   * [Router] POST /auth/send-mail-otp
   * @param res - Express Response
   * @param email - Email of receiver
   * @returns Message
   */
  @Post('send-mail-otp')
  async sendMailOtp(@Res() res: Response, @Body('email') email: string) {
    await this.authService.sendMailOtp(email);
    return ResponseUtil.success(res, null, 'Send mail successfully.');
  }
}
