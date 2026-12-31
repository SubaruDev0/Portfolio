// Checks the generated site: run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const DIST = 'dist';
const pages = readdirSync(DIST, { recursive: true }).map(String).filter((file) => file.endsWith('.html'));
const html = new Map(pages.map((page) => [page.replaceAll('\\', '/'), readFileSync(join(DIST, page), 'utf8')]));

test('every project page exists in both languages', () => {
  const slugs = (folder) => readdirSync(join(DIST, folder)).sort();
  assert.ok(slugs('es/proyectos').length > 0);
  assert.deepEqual(slugs('es/proyectos'), slugs('en/projects'));
});

test('every internal link and image points to a generated file', () => {
  for (const [page, content] of html) {
    const targets = [...content.matchAll(/(?:href|src)="(\/[^"#?]*)/g)].map((match) => match[1]);
    const sources = [...content.matchAll(/srcset="([^"]+)"/g)].flatMap((match) => match[1].split(',').map((item) => item.trim().split(' ')[0]));
    for (const target of [...targets, ...sources]) {
      const found = target === '/' || /\.\w+$/.test(target) ? existsSync(join(DIST, target)) : existsSync(join(DIST, `${target}.html`));
      assert.ok(found, `${page} links to ${target}`);
    }
  }
});

test('no page contains a valid Chilean ID number', () => {
  const isRut = (body, digit) => {
    const sum = [...body].reverse().reduce((total, number, index) => total + Number(number) * (2 + (index % 6)), 0);
    const expected = 11 - (sum % 11);
    return (expected === 11 ? '0' : expected === 10 ? 'K' : String(expected)) === digit.toUpperCase();
  };
  for (const [page, content] of html) {
    const text = content.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    for (const [match, a, b, c, digit] of text.matchAll(/\b(\d{1,2})\.?(\d{3})\.?(\d{3})-?([\dkK])\b/g)) {
      assert.ok(!isRut(a + b + c, digit), `${page} contains ${match}`);
    }
  }
});

test('the email and phone number are not readable in any page', () => {
  for (const [page, content] of html) {
    assert.doesNotMatch(content, /mailto:\w|wa\.me|@gmail|\+56/, page);
  }
});
