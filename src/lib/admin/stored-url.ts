/** Shared by the server and the admin island: which URLs point to files this app stores. */
export const BLOB_HOST_MARKER = 'blob.vercel-storage.com';
export const UPLOADS_PREFIX = '/uploads/';

export function isStoredUrl(url: unknown): url is string {
  return typeof url === 'string' && (url.includes(BLOB_HOST_MARKER) || url.startsWith(UPLOADS_PREFIX));
}
