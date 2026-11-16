import type { Certificate, Locale, Project } from '@/types';
import { getLocalizedValue } from '@/i18n/getLocalizedValue';

/** Master filters shown before the technology filters (stored in Spanish, labelled per locale). */
export const FEATURED_FILTER = 'Destacados';
export const PRODUCTION_FILTER = 'Producción';

/** Projects revealed per "see more" step, and quick filters visible before expanding. */
export const PROJECTS_PAGE_SIZE = 6;
export const INITIAL_FILTERS_COUNT = 8;

/** Localizes projects and drops the per-locale maps so each route only ships its own strings. */
export function localizeProjects(projects: Project[], locale: Locale): Project[] {
  return projects.map(({ titleI18n, descriptionI18n, ...rest }) => ({
    ...rest,
    title: getLocalizedValue(rest.title, titleI18n, locale),
    description: getLocalizedValue(rest.description, descriptionI18n, locale),
  }));
}

export function localizeCertificates(certificates: Certificate[], locale: Locale): Certificate[] {
  return certificates.map(({ titleI18n, descriptionI18n, academyI18n, ...rest }) => ({
    ...rest,
    title: getLocalizedValue(rest.title, titleI18n, locale),
    description: getLocalizedValue(rest.description || '', descriptionI18n, locale),
    academy: getLocalizedValue(rest.academy, academyI18n, locale),
  }));
}

/**
 * Display order: starred + real-world first, then starred, then real-world,
 * then the admin-defined order, then newest first. The order does not depend
 * on the active filters, so it is computed once on the server.
 */
export function sortProjectsByPriority(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const aMax = Boolean(a.isStarred && a.isRealWorld);
    const bMax = Boolean(b.isStarred && b.isRealWorld);
    if (aMax !== bMax) return aMax ? -1 : 1;

    if (Boolean(a.isStarred) !== Boolean(b.isStarred)) return a.isStarred ? -1 : 1;
    if (Boolean(a.isRealWorld) !== Boolean(b.isRealWorld)) return a.isRealWorld ? -1 : 1;

    const aOrder = a.sortOrder || 0;
    const bOrder = b.sortOrder || 0;
    if (aOrder !== bOrder) return aOrder - bOrder;

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

/** Comparison key for a technology (`Name` or `Name:slug`): the lowercased name. */
export function techFilterKey(tech: string): string {
  return (tech.includes(':') ? tech.split(':')[0]!.trim() : tech).toLowerCase();
}

/**
 * Filters offered on the page: the master filters (when any project qualifies)
 * followed by every technology, most used first and then alphabetically.
 * When a technology appears with and without an icon slug, the slug form wins.
 */
export function collectTechFilters(projects: Project[]): string[] {
  const techs = new Map<string, { original: string; count: number }>();

  for (const project of projects) {
    for (const tech of project.technologies) {
      const key = techFilterKey(tech);
      if (key === 'producción' || key === 'destacados') continue;

      const existing = techs.get(key);
      if (!existing) {
        techs.set(key, { original: tech, count: 1 });
        continue;
      }
      existing.count++;
      if (!existing.original.includes(':') && tech.includes(':')) existing.original = tech;
    }
  }

  const nameOf = (tech: string) => (tech.includes(':') ? tech.split(':')[0]! : tech);
  const sorted = Array.from(techs.values())
    .sort((a, b) => b.count - a.count || nameOf(a.original).localeCompare(nameOf(b.original)))
    .map((item) => item.original);

  const masters: string[] = [];
  if (projects.some((p) => p.isStarred)) masters.push(FEATURED_FILTER);
  if (projects.some((p) => p.isRealWorld)) masters.push(PRODUCTION_FILTER);

  return [...masters, ...sorted];
}
