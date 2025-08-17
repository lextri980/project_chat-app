import { NestFactory } from '@nestjs/core';
import { AppModule } from 'src/modules/app.module';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { UuidValidationInterceptor } from './interceptors/uuid-validation.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // [Filter] Re-format failure response
  app.useGlobalFilters(new HttpExceptionFilter());

  // [Interceptor] Validate UUID format
  app.useGlobalInterceptors(new UuidValidationInterceptor());

  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();
