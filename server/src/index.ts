import path from 'node:path';
import dotenv from 'dotenv';
import { createApp } from './app';
import { defaultDatabasePath, openDatabase, repoRoot } from './db';
import { runIntent } from './intents';
import { migrateAndSeed } from './seed';

dotenv.config({ path: path.join(repoRoot, '.env') });

const database = openDatabase(process.env.DATABASE_PATH ?? defaultDatabasePath());
migrateAndSeed(database);

const port = Number(process.env.PORT ?? 3001);
const app = createApp((intent) => runIntent(database, intent));

app.listen(port, () => {
  console.log(`API listening on ${port}`);
});
