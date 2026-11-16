import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { env, isProduction } from './env';

/**
 * Stateless admin session: a signed, expiring token stored in an httpOnly
 * cookie. Token format: `<expiresAtMs>.<nonce>.<hmacSha256(base64url)>`.
 */
export const SESSION_COOKIE = 'admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export class SessionConfigError extends Error {}

// Dev-only fallback so `astro dev` works without configuration. It changes on
// every restart, which simply invalidates dev sessions.
let ephemeralDevSecret: string | undefined;

function getSecret(): string {
  const configured = env('ADMIN_SESSION_SECRET');
  if (configured) return configured;

  if (isProduction) {
    // Fail closed: without a secret nobody can obtain or validate a session.
    throw new SessionConfigError(
      'ADMIN_SESSION_SECRET is not set. Admin login is disabled until it is configured.',
    );
  }

  ephemeralDevSecret ??= randomBytes(32).toString('hex');
  return ephemeralDevSecret;
}

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

function createToken(): string {
  const payload = `${Date.now() + SESSION_TTL_SECONDS * 1000}.${randomBytes(16).toString('base64url')}`;
  return `${payload}.${sign(payload, getSecret())}`;
}

function isValidToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expiresAt, nonce, signature] = parts as [string, string, string];

  let secret: string;
  try {
    secret = getSecret();
  } catch {
    return false;
  }

  const expected = Buffer.from(sign(`${expiresAt}.${nonce}`, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false;

  const expiresAtMs = Number(expiresAt);
  return Number.isFinite(expiresAtMs) && expiresAtMs > Date.now();
}

export function hasValidSession(cookies: AstroCookies): boolean {
  return isValidToken(cookies.get(SESSION_COOKIE)?.value);
}

/** Issues the session cookie. Throws `SessionConfigError` if the secret is missing in production. */
export function startSession(cookies: AstroCookies): void {
  cookies.set(SESSION_COOKIE, createToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function endSession(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE, { path: '/' });
}
