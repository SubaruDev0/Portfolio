import { put, del } from '@vercel/blob';
import { env } from '@/lib/env';

const BLOB_HOST_MARKER = 'blob.vercel-storage.com';
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB

export type UploadResult = { success: true; url: string } | { success: false; error: string };

export function isBlobUrl(url: unknown): url is string {
  return typeof url === 'string' && url.includes(BLOB_HOST_MARKER);
}

/** Uploads an image or PDF (CV) to Vercel Blob. */
export async function uploadFile(file: File): Promise<UploadResult> {
  if (file.size > MAX_UPLOAD_BYTES) {
    return { success: false, error: `File too large. Max allowed size is ${MAX_UPLOAD_BYTES} bytes.` };
  }

  const isImage = Boolean(file.type) && file.type.startsWith('image/');
  const isPDF = file.type === 'application/pdf';
  if (!isImage && !isPDF) {
    return { success: false, error: 'Invalid file type. Only images and PDFs are allowed.' };
  }

  const extension = file.name.split('.').pop() || (isPDF ? 'pdf' : 'png');
  const filename = `portfolio/${Date.now()}-${Math.random().toString(36).substring(7)}.${extension}`;

  const blob = await put(filename, file, {
    access: 'public',
    addRandomSuffix: false,
    token: env('BLOB_READ_WRITE_TOKEN'),
  });

  return { success: true, url: blob.url };
}

/** Deletes a file from Vercel Blob. URLs that are not blob URLs are ignored. */
export async function deleteBlob(url: string): Promise<void> {
  if (isBlobUrl(url)) {
    await del(url, { token: env('BLOB_READ_WRITE_TOKEN') });
  }
}

/** Best-effort cleanup: failures are logged and never abort the calling mutation. */
export async function deleteBlobQuietly(url: unknown, context: string): Promise<void> {
  if (!isBlobUrl(url)) return;
  try {
    await deleteBlob(url);
  } catch (error) {
    console.error(`Error deleting blob (${context}):`, error);
  }
}
