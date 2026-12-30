import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const repoRoot = path.resolve(__dirname, '../..');

export function defaultDatabasePath(): string {
  return path.join(repoRoot, 'server', 'data', 'banking.sqlite');
}

export function openDatabase(filename: string): DatabaseSync {
  if (filename !== ':memory:') {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
  }
  const database = new DatabaseSync(filename);
  database.exec('PRAGMA foreign_keys = ON');
  return database;
}
