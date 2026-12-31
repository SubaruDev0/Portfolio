import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { deleteLocal, saveLocal } from '../src/lib/admin/local-storage.ts';
import { isStoredUrl } from '../src/lib/admin/stored-url.ts';

const tempDir = () => mkdtemp(join(tmpdir(), 'uploads-'));

test('saves a file under /uploads/portfolio with an extension taken from its type', async () => {
  const dir = await tempDir();
  const url = await saveLocal(dir, new File(['pdf-bytes'], '../../evil.html', { type: 'application/pdf' }));

  assert.match(url, /^\/uploads\/portfolio\/[\w-]+\.pdf$/);
  assert.equal(await readFile(join(dir, url.replace('/uploads/', '')), 'utf8'), 'pdf-bytes');
});

test('rejects a type that is not in the allow list', async () => {
  const dir = await tempDir();
  await assert.rejects(saveLocal(dir, new File(['x'], 'x.tiff', { type: 'image/tiff' })), /Unsupported file type/);
  assert.deepEqual(await readdir(dir), []);
});

test('deletes a stored file and ignores URLs that point outside the uploads folder', async () => {
  const dir = await tempDir();
  const url = await saveLocal(dir, new File(['x'], 'x.png', { type: 'image/png' }));
  await writeFile(join(dir, 'keep.txt'), 'keep');

  await deleteLocal(dir, '/uploads/portfolio/../keep.txt');
  await deleteLocal(dir, 'https://example.com/uploads/portfolio/x.png');
  assert.equal(await readFile(join(dir, 'keep.txt'), 'utf8'), 'keep');

  await deleteLocal(dir, url);
  assert.deepEqual(await readdir(join(dir, 'portfolio')), []);
});

test('recognises both Vercel Blob and local upload URLs as stored files', () => {
  assert.equal(isStoredUrl('https://abc.public.blob.vercel-storage.com/portfolio/a.png'), true);
  assert.equal(isStoredUrl('/uploads/portfolio/a.png'), true);
  assert.equal(isStoredUrl('https://github.com/x.png'), false);
  assert.equal(isStoredUrl(undefined), false);
});
