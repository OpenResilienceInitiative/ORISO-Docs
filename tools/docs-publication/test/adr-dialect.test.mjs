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
// Fences are followed line by line: a block ends only at a fence of the same sign that is at least as long.
const prose = path => {
  let fence = null;
  return readFileSync(join(repo, path), 'utf8').split('\n').map(line => {
    const mark = line.match(/^[ \t>]*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = null;
      return '';
    }
    if (mark && !(mark[1][0] === '`' && mark[2].includes('`'))) {
      fence = mark[1];
      return '';
    }
    return line.replace(/(`+)[\s\S]*?\1/g, '');
  }).join('\n');
};

test('ADRs use no Obsidian-only syntax', () => {
  const found = files.flatMap(path => {
    const text = prose(path);
    return [
      /\[\[[^\]\n]+\]\]/.test(text) && `${path}: [[wikilink]]`,
      /^[ \t>*+-]*>[ \t]*\[!/m.test(text) && `${path}: > [!callout]`,
    ].filter(Boolean);
  });
  assert.deepEqual(found, []);
});

test('every file in the decisions folder is a named ADR', () => {
  // The documentation catalogue skips other names, so such a record would stay unpublished.
  const found = readdirSync(join(repo, roots[0])).filter(name =>
    name !== 'README.md' && !/^ADR-\d{3}-.*\.md$/.test(name));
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
      !new RegExp(`^# ADR-${number}\\b`).test(text) && `${path}: first line is not "# ADR-${number}: title"`,
      !/\*\*Status:\*\*/.test(prose(path)) && `${path}: no "**Status:**" line`,
    ].filter(Boolean);
  });
  assert.deepEqual(found, []);
});
