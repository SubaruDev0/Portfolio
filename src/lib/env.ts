import { getSecret } from 'astro:env/server';

/**
 * Reads a server-side environment variable at request time.
 * In production the Node adapter resolves it from `process.env`; in dev Astro
 * also loads `.env`. Values are never inlined into the build output.
 */
export function env(name: string): string | undefined {
  const value = getSecret(name);
  return value && value.length > 0 ? value : undefined;
}

export const isProduction = import.meta.env.PROD;

const DEFAULT_SITE_URL = 'https://subarudev.com';

/** Public site origin. `NEXT_PUBLIC_SITE_URL` is still honoured for existing deployments. */
export function getSiteUrl(): string {
  const raw = env('PUBLIC_SITE_URL') ?? env('NEXT_PUBLIC_SITE_URL') ?? DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, '');
}
