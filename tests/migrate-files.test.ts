import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findBlobUrls, localUrlFor } from '../deploy/scripts/migrate-files.mjs';

const a = 'https://abc.public.blob.vercel-storage.com/portfolio/1700-x1.png';
const b = 'https://abc.public.blob.vercel-storage.com/portfolio/cv.pdf';

test('finds blob URLs in plain values, JSON and markdown, once each', () => {
  const text = `![shot](${a}) {"en":"see ${b}"} ${a} https://github.com/x.png`;
  assert.deepEqual(findBlobUrls(text), [a, b]);
});

test('maps a blob URL to a local upload URL that keeps the file name', () => {
  assert.equal(localUrlFor(a), '/uploads/portfolio/1700-x1.png');
});

test('gives unsafe or repeated-looking paths distinct safe names', () => {
  const nested = 'https://abc.public.blob.vercel-storage.com/projects/mi%20foto.png';
  const other = 'https://abc.public.blob.vercel-storage.com/certs/mi%20foto.png';
  assert.match(localUrlFor(nested), /^\/uploads\/portfolio\/[\w-]+(\.[\w-]+)*$/);
  assert.notEqual(localUrlFor(nested), localUrlFor(other));
});
