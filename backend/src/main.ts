// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  // все API будут начинаться с /api
  app.setGlobalPrefix('api');

  // разрешаем запросы с фронта
  app.enableCors({
    origin: 'http://localhost:5173', // Vite фронт
    credentials: true,               // чтобы куки работали
  });

  const port = 3000;
  await app.listen(port);
  console.log(`Server is running on http://localhost:${port}`);
}
bootstrap();