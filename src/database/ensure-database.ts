import 'dotenv/config';
import { Client } from 'pg';

export async function ensureDatabaseExists(): Promise<void> {
  const databaseName = process.env.DB_NAME;

  if (!databaseName || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(databaseName)) {
    throw new Error('DB_NAME is missing or invalid in .env');
  }

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    // Connect to default database first
     database: process.env.DB_NAME||'my_office',

    // Aiven SSL configuration
    ssl: {
      rejectUnauthorized: false,
    },
    //database:process.env.DB_NAME|| 'postgres',
  });

  await client.connect();

  try {
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName],
    );

    if (result.rowCount === 0) {
      await client.query(`CREATE DATABASE "${databaseName}"`);
      console.log(`Database "${databaseName}" created.`);
    } else {
      console.log(`Database "${databaseName}" already exists.`);
    }
  } finally {
    await client.end();
  }
}
