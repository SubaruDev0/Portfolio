/**
 * Loads the content recovered from the public site into a NEW database and
 * Vercel Blob store. Run it once, from the project folder:
 *
 *   node scripts/load-recovered.mjs
 *
 * It asks for the connection string, the Blob token and a new admin password.
 * Input is hidden and nothing is written to disk.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const RECOVERED = 'deploy/backups/recovered';
const LOCAL_PATH = /\/uploads\/portfolio\/[\w-]+(?:\.[\w-]+)*/g;
const TYPES = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
};

/** Swaps every `/uploads/...` path in the seed for the URL of its uploaded file. */
export function useUploadedUrls(sql, urls) {
  return sql.replace(LOCAL_PATH, (path) => {
    const url = urls.get(path);
    if (!url) throw new Error(`No uploaded file for ${path}`);
    return url;
  });
}

function askHidden(label) {
  const readline = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((resolve) => {
    readline.question(label, (answer) => {
      readline.close();
      process.stdout.write('\n');
      resolve(answer.trim());
    });
    readline._writeToOutput = () => {};
  });
}

async function main() {
  const seed = await readFile(join(RECOVERED, 'seed.sql'), 'utf8');
  const schema = await readFile('sql/init.sql', 'utf8');
  const files = await readdir(join(RECOVERED, 'uploads', 'portfolio'));

  const databaseUrl = await askHidden('Database connection string (hidden): ');
  const token = await askHidden('Blob read/write token (hidden): ');
  const password = await askHidden('New admin password (hidden): ');
  if (!databaseUrl || !token || password.length < 12) {
    throw new Error('All three are required, and the password needs 12 characters or more.');
  }

  const { default: pg } = await import('pg');
  const { put } = await import('@vercel/blob');
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect(); // Fail on a wrong string before uploading anything.

  try {
    await client.query(schema);

    const urls = new Map();
    for (const name of files) {
      const blob = await put(`portfolio/${name}`, await readFile(join(RECOVERED, 'uploads', 'portfolio', name)), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: TYPES[name.split('.').pop().toLowerCase()],
        token,
      });
      urls.set(`/uploads/portfolio/${name}`, blob.url);
      process.stdout.write(`\rUploaded ${urls.size}/${files.length}`);
    }
    process.stdout.write('\n');

    // The seed is one transaction and skips rows that already exist.
    await client.query(useUploadedUrls(seed, urls));
    await client.query(
      `INSERT INTO admin_auth (id, password_hash) VALUES ('admin_secret', $1)
       ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [password],
    );

    const { rows } = await client.query(
      'SELECT (SELECT count(*) FROM projects) AS projects, (SELECT count(*) FROM certificates) AS certificates',
    );
    console.log(`Done: ${rows[0].projects} projects, ${rows[0].certificates} certificates.`);
  } finally {
    await client.end();
  }
}

if (process.argv[1] === import.meta.filename) await main();
