import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailService } from './mail.service';

@Global()
@Module({
  imports: [
    MailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: {
          host: config.get<string>('env.mailHost'),
          port: Number(config.get<string>('env.mailPort')),
          secure: true,
          auth: {
            user: config.get<string>('env.mailUsername'),
            pass: config.get<string>('env.mailPassword'),
          },
          connectionTimeout: 10000,
          greetingTimeout: 5000,
          socketTimeout: 10000,
          requireTLS: true,
          tls: {
            rejectUnauthorized: false,
          },
        },
        defaults: {
          from: `"Chat App" ${config.get<string>('env.mailHost')}`,
        },
        template: {
          dir: `${process.cwd()}/src/templates`,
          adapter: new HandlebarsAdapter(undefined, {
            inlineCssEnabled: true,
          }),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
