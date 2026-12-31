import type { APIRoute } from 'astro';
import { projects } from '@/content/projects';
import { projectUrl } from '@/content/site';
import { supportedLocales } from '@/i18n/config';

export const GET: APIRoute = ({ site }) => {
  const paths = supportedLocales.flatMap((lang) => [`/${lang}`, ...projects.map((project) => projectUrl(lang, project.slug))]);
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n');

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
};
