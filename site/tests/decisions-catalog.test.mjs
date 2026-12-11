import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decisionSourcePattern, uncataloguedDecisions, validateDecisionsCatalogued, sourceHash, buildPageIndex, validateFullCurrent } from '../scripts/page-catalog.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const catalog = JSON.parse(readFileSync(join(repo, 'site/page-catalog.json'), 'utf8'));
const decisions = readdirSync(join(repo, 'oriso-platform/decisions'));

test('uncataloguedDecisions lists only ADR files without a catalog page', () => {
  const cat = { pages: [{ source: 'oriso-platform/decisions/ADR-001-a.md' }] };
  assert.deepEqual(uncataloguedDecisions(cat, ['README.md', 'ADR-001-a.md', 'ADR-002-b.md', 'notes.txt']), ['oriso-platform/decisions/ADR-002-b.md']);
  assert.throws(() => validateDecisionsCatalogued(cat, ['ADR-002-b.md']), /ADR-002-b\.md/);
});

test('every decision record on this branch is published with current de/en translations', () => {
  assert.equal(validateDecisionsCatalogued(catalog, decisions), true);
  for (const name of decisions.filter(n => decisionSourcePattern.test(n))) {
    const source = `oriso-platform/decisions/${name}`;
    const page = catalog.pages.find(p => p.source === source);
    assert.equal(page.lifecycle, 'current', `${source} must be a current page`);
    const hash = sourceHash(readFileSync(join(repo, source)));
    for (const locale of ['de', 'en']) {
      const record = page.translations?.[locale];
      assert.ok(record && existsSync(join(repo, record.path)), `${source}: ${locale} translation missing`);
      assert.equal(record.sourceHash, hash, `${source}: ${locale} translation is stale; update it and its sourceHash`);
    }
  }
});

// The release build runs sync-content --full-current; PR CI did not, so a source edit without its
// translations (decisions/README in #307) reached dev and would only have failed the next release.
test('every current catalog page has current de/en translations, as the release build requires', () => {
  const read = p => existsSync(join(repo, p)) ? readFileSync(join(repo, p), 'utf8') : undefined;
  assert.equal(validateFullCurrent(buildPageIndex(catalog, read)), true);
});
