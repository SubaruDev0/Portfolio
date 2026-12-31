import assert from 'node:assert/strict';
import { test } from 'node:test';
import { useUploadedUrls } from '../scripts/load-recovered.mjs';

test('replaces every local path with its new URL, without touching longer names', () => {
  const sql = `('/uploads/portfolio/a.png', ARRAY['/uploads/portfolio/a.png.webp'], 'see /uploads/portfolio/a.png')`;
  const urls = new Map([
    ['/uploads/portfolio/a.png', 'https://new/a.png'],
    ['/uploads/portfolio/a.png.webp', 'https://new/a.webp'],
  ]);

  assert.equal(useUploadedUrls(sql, urls), `('https://new/a.png', ARRAY['https://new/a.webp'], 'see https://new/a.png')`);
});

test('refuses to continue when a path has no uploaded file', () => {
  assert.throws(() => useUploadedUrls(`'/uploads/portfolio/missing.png'`, new Map()), /missing\.png/);
});
