import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { openDatabase } from './db';
import { runIntent } from './intents';
import { migrateAndSeed } from './seed';

test('top customers query runs against a temporary SQLite file', () => {
  const file = path.join(os.tmpdir(), `banking-${Date.now()}-${process.pid}.sqlite`);
  const database = openDatabase(file);
  try {
    const seeded = migrateAndSeed(database);
    assert.equal(seeded.seeded, true);
    assert.equal(migrateAndSeed(database).seeded, false);

    const rows = runIntent(database, 'top_customers');
    assert.equal(rows.length, 5);
    assert.equal(rows[0]?.customer, 'Amina Shah');
    const values = rows.map((row) => Number(row.transaction_value));
    const sorted = [...values].sort((left, right) => right - left);
    assert.deepEqual(values, sorted);

    const rejection = runIntent(database, 'branch_rejection_rate');
    assert.equal(rejection[0]?.branch, 'Airport');
  } finally {
    database.close();
    fs.rmSync(file, { force: true });
  }
});
