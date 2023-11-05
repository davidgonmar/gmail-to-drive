// main.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ credentials: true, origin: 'https://mail.google.com' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // this will remove all the properties that are not in the DTO
      forbidNonWhitelisted: true, // this will throw an error if there are properties that are not in the DTO
    }),
  );

  await app.listen(3000);
}

bootstrap();
