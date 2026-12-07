import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ensureDatabaseExists } from './database/ensure-database.js';
import { GlobalExceptionFilter } from './util/exceptions/global-exception.filter.js';

let cachedApp: INestApplication | null = null;
let initPromise: Promise<INestApplication> | null = null;

async function createNestApp(): Promise<INestApplication> {
  if (cachedApp) {
    return cachedApp;
  }

  if (!initPromise) {
    initPromise = (async () => {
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
      await app.init();

      cachedApp = app;
      return app;
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }

  return initPromise;
}

export default async function handler(req: any, res: any) {
  const app = await createNestApp();
  const expressInstance = app.getHttpAdapter().getInstance();
  return expressInstance(req, res);
}

async function bootstrap() {
  const app = await createNestApp();
  const port = Number(process.env.APP_PORT || 3000);
  await app.listen(port);
  console.log(`Application running on port ${port}`);
}

if (!process.env.VERCEL) {
  bootstrap().catch((error) => {
    console.error('Application bootstrap failed:', error);
    process.exit(1);
  });
}
