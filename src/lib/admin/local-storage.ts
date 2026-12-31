import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * File storage on the server's disk, used when `UPLOADS_DIR` is set (VPS).
 * The reverse proxy serves that folder under `/uploads/`.
 */
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf',
};

// Only names this module generates (or the migration script copies): one folder, no traversal.
const STORED_PATH = /^\/uploads\/portfolio\/([\w-]+(?:\.[\w-]+)*)$/;

export async function saveLocal(dir: string, file: File): Promise<string> {
  // The extension comes from the declared type, never from the client's file name.
  const extension = EXTENSIONS[file.type];
  if (!extension) throw new Error(`Unsupported file type: ${file.type}`);

  const name = `${Date.now()}-${randomUUID()}.${extension}`;
  await mkdir(join(dir, 'portfolio'), { recursive: true });
  await writeFile(join(dir, 'portfolio', name), Buffer.from(await file.arrayBuffer()), { flag: 'wx' });
  return `/uploads/portfolio/${name}`;
}

/** Deletes a stored file. Any other URL, or a missing file, is ignored. */
export async function deleteLocal(dir: string, url: string): Promise<void> {
  const name = STORED_PATH.exec(url)?.[1];
  if (!name) return;
  try {
    await unlink(join(dir, 'portfolio', name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
}
