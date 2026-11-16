/**
 * Actions callable without an admin session. Every other action is rejected
 * by `src/middleware.ts` before it runs, and again by `requireAdmin` inside
 * its handler.
 */
export const PUBLIC_ACTIONS: ReadonlySet<string> = new Set(['login', 'logout', 'session']);
