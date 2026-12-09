import { existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, '..', 'data');
const file = process.env.EVENTFLOW_DB ?? join(dataDir, 'eventflow.db');

let removed = 0;

for (const suffix of ['', '-wal', '-shm']) {
  const path = `${file}${suffix}`;
  if (existsSync(path)) {
    rmSync(path, { force: true });
    removed += 1;
    console.log(`removed ${path}`);
  }
}

if (removed === 0) {
  console.log('nothing to remove — the database will be recreated on next start');
} else {
  console.log('database reset — restart the server to reseed the demo data');
}
