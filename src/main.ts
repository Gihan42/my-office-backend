import { NestFactory } from '@nestjs/core';
import { AppModule} from './app.module';
import { ensureDatabaseExists } from './database/ensure-database';
import {GlobalExceptionFilter} from './util/exceptions/global-exception.filter';

async function bootstrap() {
  try {
    await ensureDatabaseExists();
  } catch (error) {
    console.warn(
      'ensureDatabaseExists skipped:',
      error instanceof Error ? error.message : error,
    );
  }

  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalFilters(new GlobalExceptionFilter());
  const port = Number(process.env.APP_PORT || 3000);
  await app.listen(port);

  console.log(`Application running on port ${port}`);
}
bootstrap().catch((error) => {
  console.error('Application bootstrap failed:', error);
  process.exit(1);
});
