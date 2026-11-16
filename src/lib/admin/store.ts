import type { Certificate, Project } from '@/types';
import { getSql } from '@/lib/db';
import { deleteBlobQuietly } from './blob';

/**
 * Database mutations used by the admin panel. Callers (the Astro actions) are
 * responsible for authorization; nothing in this module is reachable without it.
 */

export type OrderableType = 'projects' | 'certificates';

/**
 * Single choke point every project/certificate write goes through before it
 * reaches SQL. A future "translate from Spanish" step plugs in here: make
 * these functions async, fill the missing `en`/`pt`/`ja` entries of the
 * `*I18n` maps from the Spanish base fields, and return the completed record.
 * No caller or query needs to change.
 */
function prepareProject(project: Project): Project {
  return project;
}

function prepareCertificate(certificate: Certificate): Certificate {
  return certificate;
}

// PROJECTS

export async function addProject(input: Project): Promise<void> {
  const project = prepareProject(input);
  await getSql()`
    INSERT INTO projects (
      id, title, title_i18n, description, description_i18n, category, secondary_category, technologies,
      github_url, live_url, image_url, gallery,
      featured, is_starred, is_real_world, sort_order, created_at
    ) VALUES (
      ${project.id}, ${project.title}, ${JSON.stringify(project.titleI18n || {})}::jsonb, ${project.description}, ${JSON.stringify(project.descriptionI18n || {})}::jsonb, ${project.category}, ${project.secondaryCategory || null}, ${project.technologies},
      ${project.githubUrl || ''}, ${project.liveUrl || ''}, ${project.imageUrl || ''}, ${project.gallery || []},
      ${project.featured ?? true}, ${project.isStarred ?? false}, ${project.isRealWorld ?? false},
      COALESCE((SELECT MIN(sort_order) FROM projects), 0) - 1,
      ${project.createdAt || new Date().toISOString()}
    )
  `;
}

export async function updateProject(input: Project): Promise<void> {
  const project = prepareProject(input);
  const sql = getSql();

  // Read the previous image/gallery first so orphaned blobs can be removed afterwards.
  const prev = await sql`SELECT image_url, gallery FROM projects WHERE id = ${project.id} LIMIT 1`;
  const prevRow = prev && prev.length > 0 ? prev[0] : null;

  await sql`
    UPDATE projects SET
      title = ${project.title},
      title_i18n = ${JSON.stringify(project.titleI18n || {})}::jsonb,
      description = ${project.description},
      description_i18n = ${JSON.stringify(project.descriptionI18n || {})}::jsonb,
      category = ${project.category},
      secondary_category = ${project.secondaryCategory || null},
      technologies = ${project.technologies},
      github_url = ${project.githubUrl || ''},
      live_url = ${project.liveUrl || ''},
      image_url = ${project.imageUrl || ''},
      gallery = ${project.gallery || []},
      featured = ${project.featured ?? true},
      is_starred = ${project.isStarred ?? false},
      is_real_world = ${project.isRealWorld ?? false}
    WHERE id = ${project.id}
  `;

  if (prevRow?.image_url && prevRow.image_url !== project.imageUrl) {
    await deleteBlobQuietly(prevRow.image_url, 'previous project image');
  }

  const prevGallery: string[] = prevRow?.gallery || [];
  const newGallery: string[] = project.gallery || [];
  for (const img of prevGallery) {
    if (!newGallery.includes(img)) {
      await deleteBlobQuietly(img, 'previous project gallery image');
    }
  }
}

export async function deleteProject(id: string): Promise<void> {
  const sql = getSql();

  try {
    const rows = await sql`SELECT image_url, gallery FROM projects WHERE id = ${id} LIMIT 1`;
    const row = rows && rows.length > 0 ? rows[0] : null;
    if (row) {
      await deleteBlobQuietly(row.image_url, 'deleted project image');
      for (const img of (row.gallery || []) as string[]) {
        await deleteBlobQuietly(img, 'deleted project gallery image');
      }
    }
  } catch (error) {
    console.error('Error reading project images before delete:', error);
  }

  await sql`DELETE FROM projects WHERE id = ${id}`;
}

// CERTIFICATES

export async function addCertificate(input: Certificate): Promise<void> {
  const certificate = prepareCertificate(input);
  await getSql()`
    INSERT INTO certificates (id, title, title_i18n, description, description_i18n, date, academy, academy_i18n, image_url, sort_order)
    VALUES (
      ${certificate.id},
      ${certificate.title},
      ${JSON.stringify(certificate.titleI18n || {})}::jsonb,
      ${certificate.description || ''},
      ${JSON.stringify(certificate.descriptionI18n || {})}::jsonb,
      ${certificate.date},
      ${certificate.academy},
      ${JSON.stringify(certificate.academyI18n || {})}::jsonb,
      ${certificate.imageUrl || ''},
      COALESCE((SELECT MIN(sort_order) FROM certificates), 0) - 1
    )
  `;
}

export async function updateCertificate(input: Certificate): Promise<void> {
  const certificate = prepareCertificate(input);
  const sql = getSql();
  const prev = await sql`SELECT image_url FROM certificates WHERE id = ${certificate.id} LIMIT 1`;
  const prevRow = prev && prev.length > 0 ? prev[0] : null;

  await sql`
    UPDATE certificates SET
      title = ${certificate.title},
      title_i18n = ${JSON.stringify(certificate.titleI18n || {})}::jsonb,
      description = ${certificate.description || ''},
      description_i18n = ${JSON.stringify(certificate.descriptionI18n || {})}::jsonb,
      date = ${certificate.date},
      academy = ${certificate.academy},
      academy_i18n = ${JSON.stringify(certificate.academyI18n || {})}::jsonb,
      image_url = ${certificate.imageUrl || ''}
    WHERE id = ${certificate.id}
  `;

  if (prevRow?.image_url && prevRow.image_url !== certificate.imageUrl) {
    await deleteBlobQuietly(prevRow.image_url, 'previous certificate image');
  }
}

export async function deleteCertificate(id: string): Promise<void> {
  const sql = getSql();

  try {
    const rows = await sql`SELECT image_url FROM certificates WHERE id = ${id} LIMIT 1`;
    const row = rows && rows.length > 0 ? rows[0] : null;
    if (row) await deleteBlobQuietly(row.image_url, 'deleted certificate image');
  } catch (error) {
    console.error('Error reading certificate image before delete:', error);
  }

  await sql`DELETE FROM certificates WHERE id = ${id}`;
}

// SETTINGS

export async function updateSettings(settings: Record<string, string>): Promise<void> {
  const sql = getSql();
  for (const [key, value] of Object.entries(settings)) {
    await sql`
      INSERT INTO portfolio_settings (key, value)
      VALUES (${key}, ${value})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
    `;
  }
}

// ORDERING

export async function saveOrder(type: OrderableType, orderedIds: string[]): Promise<void> {
  const sql = getSql();
  for (let i = 0; i < orderedIds.length; i++) {
    if (type === 'projects') {
      await sql`UPDATE projects SET sort_order = ${i} WHERE id = ${orderedIds[i]}`;
    } else {
      await sql`UPDATE certificates SET sort_order = ${i} WHERE id = ${orderedIds[i]}`;
    }
  }
}

/** Moves one item up or down. Returns `false` when the id does not exist. */
export async function reorder(type: OrderableType, id: string, direction: 'up' | 'down'): Promise<boolean> {
  const sql = getSql();
  const isProjects = type === 'projects';
  const items = (isProjects
    ? await sql`SELECT id, sort_order FROM projects ORDER BY sort_order ASC, created_at DESC`
    : await sql`SELECT id, sort_order FROM certificates ORDER BY sort_order ASC, date DESC`) as {
    id: string;
    sort_order: number;
  }[];

  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return false;

  // Normalize duplicated sort_order values so a swap is always meaningful.
  const orders = new Set(items.map((item) => item.sort_order));
  if (orders.size < items.length) {
    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      if (isProjects) {
        await sql`UPDATE projects SET sort_order = ${i} WHERE id = ${item.id}`;
      } else {
        await sql`UPDATE certificates SET sort_order = ${i} WHERE id = ${item.id}`;
      }
      item.sort_order = i;
    }
  }

  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= items.length) return true;

  const currentItem = items[index]!;
  const targetItem = items[targetIndex]!;

  if (isProjects) {
    await sql`UPDATE projects SET sort_order = ${targetItem.sort_order} WHERE id = ${currentItem.id}`;
    await sql`UPDATE projects SET sort_order = ${currentItem.sort_order} WHERE id = ${targetItem.id}`;
  } else {
    await sql`UPDATE certificates SET sort_order = ${targetItem.sort_order} WHERE id = ${currentItem.id}`;
    await sql`UPDATE certificates SET sort_order = ${currentItem.sort_order} WHERE id = ${targetItem.id}`;
  }

  return true;
}
