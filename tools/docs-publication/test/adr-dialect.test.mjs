import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';

// An ADR is one file read by GitHub, Obsidian and the documentation site (ORISO-Docs#93).
const repo = resolve(import.meta.dirname, '../../..');
const roots = [
  'oriso-platform/decisions',
  'site/translations/de/oriso-platform/decisions',
  'site/translations/en/oriso-platform/decisions',
];
const files = roots.flatMap(dir =>
  readdirSync(join(repo, dir)).filter(name => name.endsWith('.md')).map(name => `${dir}/${name}`));

// Code blocks and inline code may show the forbidden syntax as an example.
const prose = path => readFileSync(join(repo, path), 'utf8')
  .replace(/^ *(```|~~~)[\s\S]*?^ *\1[^\n]*$/gm, '')
  .replace(/`[^`\n]*`/g, '');

test('ADRs use no Obsidian-only syntax', () => {
  const found = files.flatMap(path => {
    const text = prose(path);
    return [
      /\[\[[^\]\n]+\]\]/.test(text) && `${path}: [[wikilink]]`,
      /^ *> *\[!/m.test(text) && `${path}: > [!callout]`,
    ].filter(Boolean);
  });
  assert.deepEqual(found, []);
});

test('every ADR has a numbered title and a status line', () => {
  // The delivery plan belongs to ADR-036; it is not a decision of its own.
  const records = files.filter(path =>
    path.startsWith('oriso-platform/decisions/ADR-') && !path.endsWith('-delivery-plan.md'));
  assert.ok(records.length > 40);
  const found = records.flatMap(path => {
    const text = readFileSync(join(repo, path), 'utf8');
    const number = path.match(/ADR-(\d{3})/)?.[1];
    return [
      !new RegExp(`^# ADR-${number}\\b`, 'm').test(text) && `${path}: title does not start with "# ADR-${number}"`,
      !/\*\*Status:?\*\*|^## Status\b/m.test(text) && `${path}: no status line`,
    ].filter(Boolean);
  });
  assert.deepEqual(found, []);
});
