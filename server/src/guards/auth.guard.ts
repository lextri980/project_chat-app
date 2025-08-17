import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { UserDto } from 'src/common/dto/user.dto';
import { JWT_ERROR } from 'src/constants';

declare module 'Express' {
  interface Request {
    user?: {
      id: number;
      email: string;
      name: string;
      avatar: string;
    };
  }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException('Access token not found!');
    }
    try {
      const payload = await this.jwtService.verifyAsync<UserDto>(token, {
        secret: this.configService.get<string>('env.jwtSecret'),
      });
      request['user'] = payload;
    } catch (error) {
      if (error instanceof Error && error.message === JWT_ERROR.EXPIRED) {
        throw new UnauthorizedException('Session expired!');
      } else {
        throw new UnauthorizedException('Invalid token!');
      }
    }
    return request.user ? true : false;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
