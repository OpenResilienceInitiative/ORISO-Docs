#!/usr/bin/env node
// Stale-enrichment gate (ratchet). For every repository in bundle/pipeline.py REPOS, checks that each
// concept/flow `related` path in its enrichment still exists at the analysed branch.
//
//   node check-enrichment-paths.mjs --list-inputs            # "<repo> <branch>" for public repositories
//   node check-enrichment-paths.mjs --trees <dir>            # <dir>/<repo>.txt = `git ls-tree -r --name-only <branch>`
//        [--baseline <file>] [--base-baseline <file>] [--write-baseline]
//
// Fails on (a) a stale path not in the baseline, (b) a baseline entry that is no longer stale
// (remove it, so the baseline only shrinks), (c) a missing or empty tree for a public repository,
// (d) with --base-baseline: an entry that is not in the base branch's baseline (the baseline grew).
// Test seams: --pipeline <pipeline.py> --public-repositories <json> --enrichments <dir>.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pipelineInputs, evaluateGate, nextBaseline } from "./lib/enrichment-paths.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i < 0 ? fallback : args[i + 1]; };
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

const inputs = pipelineInputs(readFileSync(opt("--pipeline", join(here, "bundle/pipeline.py")), "utf8"));
const publicRepos = new Set(readJson(opt("--public-repositories", join(here, "../truth-chain/public-repositories.json"))).repositories);
const enrichmentsDir = opt("--enrichments", join(here, "enrichments"));

if (args.includes("--list-inputs")) {
  for (const i of inputs) if (publicRepos.has(i.repository)) console.log(`${i.repository} ${i.branch}`);
  process.exit(0);
}
const trees = opt("--trees");
if (!trees) { console.error("usage: see header of check-enrichment-paths.mjs"); process.exit(2); }
const baselinePath = opt("--baseline", join(enrichmentsDir, "stale-related-baseline.json"));
const baseline = existsSync(baselinePath) ? readJson(baselinePath) : { entries: [] };
const basePath = opt("--base-baseline");
if (basePath && !existsSync(basePath)) {
  console.error(`--base-baseline ${basePath} does not exist`);
  process.exit(2);
}
const baseBaseline = basePath ? readJson(basePath) : undefined;

const result = evaluateGate({
  inputs, publicRepos, baseline, baseBaseline,
  readTree: (repository) => {
    const file = join(trees, `${repository}.txt`);
    return existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : undefined;
  },
  readEnrichment: (name) => readJson(join(enrichmentsDir, name)),
});
for (const note of result.notes) console.log(note);

if (args.includes("--write-baseline")) {
  const next = nextBaseline(baseline, result.found, result.checked);
  writeFileSync(baselinePath, JSON.stringify(next, null, 2) + "\n");
  console.log(`baseline written: ${next.entries.length} known stale related paths`);
  const fatal = result.errors.filter((e) => !/^(stale|resolved|baseline grew):/.test(e));
  if (fatal.length) { console.error(fatal.join("\n")); process.exit(1); }
  process.exit(0);
}
console.log(`checked ${result.checked.size} repositories: ${result.found.length} stale related paths, ${result.known} known in baseline`);
if (result.errors.length) { console.error(result.errors.join("\n")); process.exit(1); }
