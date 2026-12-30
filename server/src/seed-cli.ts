import path from 'node:path';
import dotenv from 'dotenv';
import { defaultDatabasePath, openDatabase, repoRoot } from './db';
import { migrateAndSeed } from './seed';

dotenv.config({ path: path.join(repoRoot, '.env') });

const database = openDatabase(process.env.DATABASE_PATH ?? defaultDatabasePath());
const result = migrateAndSeed(database);
console.log(result.seeded ? 'Seeded banking data.' : 'Customers already exist. Seed skipped.');
database.close();
