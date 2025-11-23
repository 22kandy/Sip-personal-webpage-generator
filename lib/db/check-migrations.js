import postgres from 'postgres';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { readFileSync } from 'fs';

// Load environment variables from .env file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: resolve(__dirname, '../../.env') });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const client = postgres(process.env.DATABASE_URL, { prepare: false, max: 1 });

async function checkAndApplyMigrations() {
  try {
    // Check if profiles table exists and if it has the unique constraint
    const constraintCheck = await client`
      SELECT constraint_name 
      FROM information_schema.table_constraints 
      WHERE table_name = 'profiles' 
      AND constraint_type = 'UNIQUE' 
      AND constraint_name = 'profiles_user_id_unique'
    `;

    if (constraintCheck.length === 0) {
      console.log('Applying unique constraint migration...');
      const migrationSQL = readFileSync('./drizzle/0001_abandoned_nightcrawler.sql', 'utf8');
      await client.unsafe(migrationSQL);
      console.log('Unique constraint applied successfully!');
    } else {
      console.log('Unique constraint already exists. Skipping...');
    }

    // Check if published_profiles table exists
    const tableCheck = await client`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('profiles', 'published_profiles')
    `;

    const existingTables = tableCheck.map(row => row.table_name);
    console.log('Existing tables:', existingTables);

    if (!existingTables.includes('published_profiles')) {
      console.log('Creating published_profiles table...');
      const createTableSQL = `
        CREATE TABLE "published_profiles" (
          "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
          "user_id" uuid NOT NULL,
          "profile_data" jsonb NOT NULL,
          "url" text NOT NULL,
          "created_at" timestamp DEFAULT now() NOT NULL,
          CONSTRAINT "published_profiles_url_unique" UNIQUE("url")
        );
      `;
      await client.unsafe(createTableSQL);
      console.log('published_profiles table created successfully!');
    } else {
      console.log('published_profiles table already exists.');
    }

    // Mark migrations as applied in drizzle migrations table
    const migrationRecords = await client`
      SELECT hash FROM drizzle.__drizzle_migrations WHERE hash IN (
        '0000_big_hardball',
        '0001_abandoned_nightcrawler'
      )
    `;

    const appliedHashes = migrationRecords.map(row => row.hash);
    
    // Check the structure of the migrations table first
    const migrationsTableInfo = await client`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'drizzle' 
      AND table_name = '__drizzle_migrations'
    `;
    
    const createdAtType = migrationsTableInfo.find(col => col.column_name === 'created_at')?.data_type;
    const timestampValue = createdAtType === 'bigint' 
      ? Date.now() 
      : new Date().toISOString();

    if (!appliedHashes.includes('0000_big_hardball')) {
      if (createdAtType === 'bigint') {
        await client`
          INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
          VALUES ('0000_big_hardball', ${Date.now()})
        `;
      } else {
        await client`
          INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
          VALUES ('0000_big_hardball', NOW())
        `;
      }
      console.log('Marked migration 0000_big_hardball as applied');
    }

    if (!appliedHashes.includes('0001_abandoned_nightcrawler')) {
      if (createdAtType === 'bigint') {
        await client`
          INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
          VALUES ('0001_abandoned_nightcrawler', ${Date.now()})
        `;
      } else {
        await client`
          INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
          VALUES ('0001_abandoned_nightcrawler', NOW())
        `;
      }
      console.log('Marked migration 0001_abandoned_nightcrawler as applied');
    }

    console.log('All migrations are up to date!');
    process.exit(0);
  } catch (error) {
    console.error('Error checking/applying migrations:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

checkAndApplyMigrations();

