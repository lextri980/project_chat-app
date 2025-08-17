import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import envConfig from 'src/config/env.config';
import { createTypeOrmOptions } from 'src/config/orm.config';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { RoomMemberModule } from './room-member/room-member.module';
import { RoomModule } from './room/room.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
      cache: true,
      load: [envConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) =>
        createTypeOrmOptions(configService),
      inject: [ConfigService],
    }),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('env.jwtSecret'),
        signOptions: { expiresIn: configService.get('env.jwtExpiresIn') },
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UserModule,
    MailModule,
    RoomModule,
    RoomMemberModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
      }),
    },
  ],
})
export class AppModule {}
