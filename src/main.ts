import { NestFactory } from '@nestjs/core';
import { AppModule} from './app.module';
import { ensureDatabaseExists } from './database/ensure-database';
import {GlobalExceptionFilter} from './util/exceptions/global-exception.filter';

async function bootstrap() {
  await ensureDatabaseExists();
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: ['http://localhost:5173', 'http://localhost:5174'] });

  app.useGlobalFilters(new GlobalExceptionFilter());
  const port = Number(process.env.APP_PORT || 3000);
  await app.listen(port);

  console.log(`Application running on port ${port}`);
}
void bootstrap();
