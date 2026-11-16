import { getSql } from '@/lib/db';

/**
 * Checks the admin password against the existing `admin_auth` row (read-only).
 * Fails closed: a missing row or a database error never authenticates.
 *
 * The comparison is case-insensitive against the stored plaintext value,
 * exactly as before this migration (hashing is a tracked follow-up).
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  try {
    const rows = await getSql()`SELECT password_hash FROM admin_auth WHERE id = 'admin_secret' LIMIT 1`;
    const stored: unknown = rows?.[0]?.password_hash;
    if (typeof stored !== 'string' || stored.length === 0) return false;
    return stored.toLowerCase() === password.toLowerCase();
  } catch (error) {
    console.error('Auth error:', error);
    return false;
  }
}
