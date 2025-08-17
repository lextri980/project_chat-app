import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { instanceToPlain } from 'class-transformer';
import { GenerateDataUtil } from 'src/utils/generate-data.util';
import { Repository } from 'typeorm';
import { MailService } from '../mail/mail.service';
import { Users } from '../user/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Users) private readonly userRepo: Repository<Users>,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * [Service] Login user
   * @param body - LoginDto
   * @returns User & accessToken
   */
  async login(body: LoginDto) {
    const user = await this.userRepo.findOne({
      where: { email: body.email },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const isPasswordValid = await bcrypt.compare(body.password, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Invalid password');
    }

    const accessToken = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
    });
    return { ...instanceToPlain(user), accessToken };
  }

  /**
   * [Service] Register user
   * @param body - RegisterDto
   * @returns New user information
   */
  async register(body: RegisterDto) {
    const user = await this.userRepo.findOne({
      where: { email: body.email },
    });
    if (user) {
      throw new BadRequestException('User already exists');
    }
    const hashedPassword = await bcrypt.hash(body.password, 10);
    const newUser = this.userRepo.create({
      ...body,
      password: hashedPassword,
    });
    await this.userRepo.save(newUser);
  }

  async sendMailOtp(email: string) {
    const otp = GenerateDataUtil.generateOtp();
    await this.mailService.sendMailOtpVerifyAccount(email, otp);
  }
}
