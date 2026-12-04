#!/usr/bin/env node
// Stale-enrichment gate (ratchet). For every repository in bundle/pipeline.py REPOS, checks that each
// concept/flow `related` path in its enrichment still exists at the analysed branch.
//
//   node check-enrichment-paths.mjs --list-inputs            # "<repo> <branch>" for public repositories
//   node check-enrichment-paths.mjs --trees <dir>            # <dir>/<repo>.txt = `git ls-tree -r --name-only <branch>`
//        [--baseline enrichments/stale-related-baseline.json] [--write-baseline]
//
// Fails on (a) a stale path not in the baseline, (b) a baseline entry that is no longer stale
// (remove it, so the baseline only shrinks), (c) a missing tree for a public repository.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { staleRelatedPaths, treeExists, pipelineInputs } from "./lib/enrichment-paths.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };

const inputs = pipelineInputs(readFileSync(join(here, "bundle/pipeline.py"), "utf8"));
const publicRepos = new Set(JSON.parse(readFileSync(join(here, "../truth-chain/public-repositories.json"), "utf8")).repositories);

if (args.includes("--list-inputs")) {
  for (const i of inputs) if (publicRepos.has(i.repository)) console.log(`${i.repository} ${i.branch}`);
  process.exit(0);
}
const trees = opt("--trees");
if (!trees) { console.error("usage: see header of check-enrichment-paths.mjs"); process.exit(2); }
const baselinePath = opt("--baseline") ?? join(here, "enrichments/stale-related-baseline.json");
const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, "utf8")) : { entries: [] };
const key = (e) => `${e.repository}|${e.owner}|${e.path}`;

const found = [], checked = new Set(), errors = [];
for (const { repository, branch, enrichment } of inputs) {
  const treeFile = join(trees, `${repository}.txt`);
  if (!existsSync(treeFile)) {
    if (publicRepos.has(repository)) errors.push(`${repository}: no source tree for ${branch} in ${trees}`);
    else console.log(`${repository}: private repository, not checked here`);
    continue;
  }
  checked.add(repository);
  const files = readFileSync(treeFile, "utf8").split("\n").filter(Boolean);
  const enr = JSON.parse(readFileSync(join(here, "enrichments", enrichment), "utf8"));
  for (const s of staleRelatedPaths(enr, treeExists(files))) found.push({ repository, ...s });
}

if (args.includes("--write-baseline")) {
  const kept = baseline.entries.filter((e) => !checked.has(e.repository));
  const entries = [...kept, ...found].sort((a, b) => key(a).localeCompare(key(b)));
  writeFileSync(baselinePath, JSON.stringify({ about: baseline.about, entries }, null, 2) + "\n");
  console.log(`baseline written: ${entries.length} known stale related paths`);
  process.exit(errors.length ? 1 : 0);
}

const known = new Set(baseline.entries.map(key));
const now = new Set(found.map(key));
const fresh = found.filter((e) => !known.has(key(e)));
const fixed = baseline.entries.filter((e) => checked.has(e.repository) && !now.has(key(e)));
for (const e of fresh) errors.push(`stale: ${e.repository} ${e.owner} -> ${e.path} (file no longer exists; update or remove the related path)`);
for (const e of fixed) errors.push(`resolved: ${e.repository} ${e.owner} -> ${e.path} is no longer stale; remove it from ${baselinePath}`);
console.log(`checked ${checked.size} repositories: ${found.length} stale related paths, ${found.length - fresh.length} known in baseline`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
