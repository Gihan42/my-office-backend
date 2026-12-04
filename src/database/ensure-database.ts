import 'dotenv/config';
import { Client } from 'pg';

export async function ensureDatabaseExists(): Promise<void> {
  const databaseName = (process.env.DB_NAME || 'my_office').trim();

  if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(databaseName)) {
    throw new Error(`DB_NAME is invalid: "${databaseName}"`);
  }

  const host = process.env.DB_HOST || 'localhost';
  const port = Number(process.env.DB_PORT || 5432);
  const useSsl =
    process.env.DB_SSL === 'false'
      ? false
      : process.env.DB_SSL === 'true' ||
          (host !== 'localhost' && host !== '127.0.0.1')
        ? { rejectUnauthorized: false }
        : false;

  const baseConfig = {
    host,
    port,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    ssl: useSsl,
    connectionTimeoutMillis: 5000,
  };

  // First try connecting directly to the target database; if it succeeds, it already exists.
  const targetClient = new Client({
    ...baseConfig,
    database: databaseName,
  });

  try {
    await targetClient.connect();
    return;
  } catch (err: any) {
    // 3D000 = database does not exist; any other error should be handled below or logged
    if (err?.code !== '3D000') {
      throw err;
    }
  } finally {
    await targetClient.end().catch(() => {});
  }

  // Target database does not exist yet -> connect to maintenance DB and create it
  const maintenanceDbs = [
    process.env.DB_MAINTENANCE_DB,
    'defaultdb',
    'postgres',
  ].filter((db): db is string => Boolean(db && db !== databaseName));

  let lastError: unknown;
  for (const maintenanceDb of maintenanceDbs) {
    const adminClient = new Client({
      ...baseConfig,
      database: maintenanceDb,
    });

    try {
      await adminClient.connect();
      const result = await adminClient.query(
        'SELECT 1 FROM pg_database WHERE datname = $1',
        [databaseName],
      );

      if (result.rowCount === 0) {
        await adminClient.query(`CREATE DATABASE "${databaseName}"`);
        console.log(`Database "${databaseName}" created.`);
      }
      return;
    } catch (err) {
      lastError = err;
    } finally {
      await adminClient.end().catch(() => {});
    }
  }

  if (lastError) {
    throw lastError;
  }
}
