import { neon } from '@neondatabase/serverless';
import { Pool } from 'pg';
import { env } from './env';

/** Tagged-template query function: sql`SELECT ... WHERE id = ${id}` resolves to the rows. */
export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<any[]>;

let client: Sql | null | undefined;

function createClient(): Sql | null {
  const url = env('DATABASE_URL');
  if (!url) return null;

  // Standard Postgres connection strings use node-postgres; anything else is
  // assumed to be a Neon serverless endpoint (fetch based).
  if (url.startsWith('postgres://') || url.startsWith('postgresql://')) {
    const pool = new Pool({ connectionString: url });
    return (strings, ...values) => {
      const text = strings.reduce((acc, s, i) => acc + s + (i < values.length ? `$${i + 1}` : ''), '');
      return pool.query(text, values as any[]).then((res) => res.rows);
    };
  }

  return neon(url) as unknown as Sql;
}

/** Returns the shared client, or `null` when `DATABASE_URL` is not configured. */
export function getSqlOrNull(): Sql | null {
  if (client === undefined) client = createClient();
  return client;
}

export function getSql(): Sql {
  const sql = getSqlOrNull();
  if (!sql) {
    throw new Error('Database not configured. Please set DATABASE_URL environment variable.');
  }
  return sql;
}
