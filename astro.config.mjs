// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import node from '@astrojs/node';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

// Deployment target is picked at build time: Vercel sets `VERCEL=1` in its
// build environment and gets the serverless adapter; any other build (VPS,
// Docker, local) gets the standalone Node server.
const isVercel = Boolean(process.env.VERCEL);
const adapter = isVercel ? vercel() : node({ mode: 'standalone' });

// Hostnames Vercel assigns to this deployment (production, branch and
// per-deployment preview URLs), exposed as system environment variables.
const vercelHosts = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
].filter(Boolean);

// Hosts the server accepts in the Host / X-Forwarded-Host headers. Astro only
// trusts those headers for allowed domains; for any other host it treats the
// request as `localhost`, and same-origin form posts (admin uploads) would then
// be rejected by the CSRF check. Resolved at BUILD time from PUBLIC_SITE_URL
// (legacy: NEXT_PUBLIC_SITE_URL) plus an optional comma-separated ALLOWED_HOSTS.
const buildEnv = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const siteUrl = buildEnv.PUBLIC_SITE_URL || buildEnv.NEXT_PUBLIC_SITE_URL || 'https://subarudev.com';
const siteHost = new URL(siteUrl).hostname;
const allowedHosts = new Set([
  siteHost,
  siteHost.startsWith('www.') ? siteHost.slice(4) : `www.${siteHost}`,
  'localhost',
  '127.0.0.1',
  ...vercelHosts,
  ...(buildEnv.ALLOWED_HOSTS || '').split(',').map((host) => host.trim()).filter(Boolean),
]);

export default defineConfig({
  // Every route is rendered on demand; pages read from Postgres per request.
  output: 'server',
  adapter,
  // React is only used by the admin island (`client:only="react"` on /admin).
  integrations: [react({ include: ['**/src/admin/**'] })],
  server: { host: true },
  // Locale URLs are `/es`, `/en`, ... without a trailing slash, as before.
  trailingSlash: 'ignore',
  security: {
    // Rejects cross-site form/JSON POSTs (CSRF) for on-demand routes and actions.
    checkOrigin: true,
    allowedDomains: [...allowedHosts].map((hostname) => ({ hostname })),
    // Admin uploads accept files up to 10 MB (see `uploadFile` action).
    actionBodySizeLimit: 12 * 1024 * 1024,
  },
  devToolbar: { enabled: false },
});
