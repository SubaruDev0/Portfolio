/**
 * Copies every Vercel Blob file referenced in the database to UPLOADS_DIR and
 * rewrites those URLs to /uploads/... Safe to run again. Nothing is deleted
 * from Vercel Blob.
 *
 *   docker compose exec app node migrate-files.mjs --dry-run
 *   docker compose exec app node migrate-files.mjs
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const BLOB_URL = /https:\/\/[a-z0-9.-]+\.blob\.vercel-storage\.com\/[^\s"'()<>[\]{}\\,]+/gi;
const SAFE_NAME = /^[\w-]+(\.[\w-]+)*$/;

export function findBlobUrls(text) {
  return [...new Set((text.match(BLOB_URL) ?? []).map((url) => url.replace(/[.;:!?]+$/, '')))];
}

export function localUrlFor(url) {
  const { pathname } = new URL(url);
  const base = pathname.slice(pathname.lastIndexOf('/') + 1);
  if (pathname === `/portfolio/${base}` && SAFE_NAME.test(base)) return `/uploads/portfolio/${base}`;

  // Anything else gets a hash prefix, so equal names from different folders do not collide.
  const hash = createHash('sha256').update(url).digest('hex').slice(0, 10);
  const clean = base.replace(/[^\w.-]+/g, '-').replace(/\.{2,}/g, '.').replace(/^\.|\.$/g, '');
  return `/uploads/portfolio/${hash}-${clean || 'file'}`;
}

const quote = (name) => `"${name.replaceAll('"', '""')}"`;

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const { DATABASE_URL, UPLOADS_DIR } = process.env;
  if (!DATABASE_URL || !UPLOADS_DIR) throw new Error('DATABASE_URL and UPLOADS_DIR are required.');

  const { default: pg } = await import('pg');
  const client = new pg.Client({ connectionString: DATABASE_URL });
  await client.connect();

  try {
    // Every text, text[] and json column, so URLs inside descriptions are found too.
    const { rows: columns } = await client.query(`
      SELECT table_name, column_name,
             CASE WHEN data_type = 'ARRAY' THEN 'text[]' ELSE data_type END AS type
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND (data_type IN ('text', 'character varying', 'json', 'jsonb') OR udt_name = '_text')
    `);

    const found = new Set();
    for (const { table_name, column_name } of columns) {
      const { rows } = await client.query(
        `SELECT ${quote(column_name)}::text AS value FROM ${quote(table_name)}
         WHERE ${quote(column_name)}::text LIKE '%blob.vercel-storage.com%'`,
      );
      for (const { value } of rows) findBlobUrls(value).forEach((url) => found.add(url));
    }
    // Longest first, so a URL that is a prefix of another one is not replaced inside it.
    const urls = [...found].sort((a, b) => b.length - a.length);
    console.log(`${urls.length} files referenced in the database.`);
    if (dryRun) return urls.forEach((url) => console.log(`${url} -> ${localUrlFor(url)}`));

    // Download everything before touching the database: one failure changes nothing.
    await mkdir(join(UPLOADS_DIR, 'portfolio'), { recursive: true });
    for (const url of urls) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
      const target = join(UPLOADS_DIR, localUrlFor(url).replace('/uploads/', ''));
      await writeFile(target, Buffer.from(await response.arrayBuffer()));
    }

    await client.query('BEGIN');
    for (const url of urls) {
      for (const { table_name, column_name, type } of columns) {
        const column = quote(column_name);
        await client.query(
          `UPDATE ${quote(table_name)} SET ${column} = replace(${column}::text, $1, $2)::${type}
           WHERE strpos(${column}::text, $1) > 0`,
          [url, localUrlFor(url)],
        );
      }
    }
    await client.query('COMMIT');
    console.log('Files copied and URLs updated.');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    await client.end();
  }
}

if (process.argv[1] === import.meta.filename) await main();
