import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { relatedPaths, staleRelatedPaths, treeExists, pipelineInputs } from "../lib/enrichment-paths.mjs";

test("only source paths are checked, graph references and HTTP routes are not", () => {
  const enr = { concepts: [{ id: "concept:a", related: ["src/A.java", "endpoint:GET /x", "GET /agencies", "class:Foo", "Dockerfile", "./docs/b.md"] }], flows: [{ id: "flow:b", related: ["lib/c.ts"] }] };
  assert.deepEqual(relatedPaths(enr).map((r) => r.path), ["src/A.java", "docs/b.md", "lib/c.ts"]);
});

test("a removed file is stale; exact path, directory and path suffix still resolve", () => {
  const exists = treeExists(["src/main/java/x/Session.java", "charts/keycloak/realm.json", "README.md"]);
  const enr = { concepts: [{ id: "concept:appointments-booking", related: [
    "src/main/java/x/Appointment.java", // removed upstream
    "src/main/java/x/Session.java", "src/main", "realm.json", "keycloak/realm.json", "README.md",
  ] }] };
  assert.deepEqual(staleRelatedPaths(enr, exists), [{ owner: "concept:appointments-booking", path: "src/main/java/x/Appointment.java" }]);
});

test("a bare name does not match a longer file name", () => {
  assert.equal(treeExists(["src/MyAppointment.java"])("Appointment.java"), false);
});

test("pipeline inputs are read from bundle/pipeline.py, including digits in repository names", () => {
  const inputs = pipelineInputs(readFileSync(new URL("../bundle/pipeline.py", import.meta.url), "utf8"));
  assert.ok(inputs.some((i) => i.repository === "ORISO-E2E" && i.enrichment === "enrich-e2e.json"));
  assert.ok(inputs.some((i) => i.repository === "ORISO-UserService" && i.branch === "dev"));
});

test("the baseline is well formed and sorted", () => {
  const { entries } = JSON.parse(readFileSync(new URL("../enrichments/stale-related-baseline.json", import.meta.url), "utf8"));
  const keys = entries.map((e) => `${e.repository}|${e.owner}|${e.path}`);
  assert.deepEqual(keys, [...keys].sort((a, b) => a.localeCompare(b)));
  assert.equal(new Set(keys).size, keys.length);
});

// CLI exit codes, on temporary fixtures through the --pipeline/--public-repositories/--enrichments seams.
import { mkdtempSync, writeFileSync, readFileSync as read, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const cli = new URL("../check-enrichment-paths.mjs", import.meta.url).pathname;
function fixture({ tree = ["src/A.java", "src/B.java"], baseline = [], pipeline } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "enr-gate-"));
  mkdirSync(join(dir, "enrichments")); mkdirSync(join(dir, "trees"));
  writeFileSync(join(dir, "pipeline.py"), pipeline ?? 'REPOS = [\n    ("ORISO-Pub", "dev", "enrich-pub.json"),\n    ("ORISO-Priv", "main", "enrich-priv.json"),\n]\n');
  writeFileSync(join(dir, "public.json"), JSON.stringify({ repositories: ["ORISO-Pub"] }));
  writeFileSync(join(dir, "enrichments/enrich-pub.json"), JSON.stringify({ concepts: [{ id: "concept:x", related: ["src/A.java", "src/Gone.java"] }] }));
  writeFileSync(join(dir, "enrichments/enrich-priv.json"), JSON.stringify({ concepts: [] }));
  writeFileSync(join(dir, "enrichments/stale-related-baseline.json"), JSON.stringify({ entries: baseline }));
  if (tree) writeFileSync(join(dir, "trees/ORISO-Pub.txt"), tree.join("\n"));
  const run = (...extra) => spawnSync(process.execPath, [cli, "--pipeline", join(dir, "pipeline.py"), "--public-repositories", join(dir, "public.json"), "--enrichments", join(dir, "enrichments"), "--trees", join(dir, "trees"), ...extra], { encoding: "utf8" });
  return { dir, run, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}
const gone = { repository: "ORISO-Pub", owner: "concept:x", path: "src/Gone.java" };

test("CLI: a new stale path fails; the same path in the baseline passes", () => {
  let f = fixture(); let r = f.run(); f.cleanup();
  assert.equal(r.status, 1); assert.match(r.stderr, /stale: ORISO-Pub concept:x -> src\/Gone\.java/);
  f = fixture({ baseline: [gone] }); r = f.run(); f.cleanup();
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /ORISO-Priv: private repository, not checked here/);
});

test("CLI: a resolved baseline entry fails until it is removed", () => {
  const f = fixture({ tree: ["src/A.java", "src/Gone.java"], baseline: [gone] }); const r = f.run(); f.cleanup();
  assert.equal(r.status, 1); assert.match(r.stderr, /resolved: ORISO-Pub concept:x -> src\/Gone\.java/);
});

test("CLI: a missing or empty public tree fails, and so does an empty pipeline", () => {
  let f = fixture({ tree: null, baseline: [gone] }); let r = f.run(); f.cleanup();
  assert.equal(r.status, 1); assert.match(r.stderr, /ORISO-Pub: no source tree/);
  f = fixture({ tree: [], baseline: [gone] }); r = f.run(); f.cleanup();
  assert.equal(r.status, 1); assert.match(r.stderr, /ORISO-Pub: empty source tree/);
  f = fixture({ pipeline: "REPOS = []\n" }); r = f.run(); f.cleanup();
  assert.equal(r.status, 1); assert.match(r.stderr, /no pipeline inputs/);
});

test("CLI: with --base-baseline the baseline may shrink but never grow", () => {
  const f = fixture({ baseline: [gone] });
  const base = join(f.dir, "base.json");
  writeFileSync(base, JSON.stringify({ entries: [] }));
  let r = f.run("--base-baseline", base);
  assert.equal(r.status, 1); assert.match(r.stderr, /baseline grew: ORISO-Pub concept:x -> src\/Gone\.java/);
  writeFileSync(base, JSON.stringify({ entries: [gone, { ...gone, path: "src/Old.java" }] }));
  r = f.run("--base-baseline", base); f.cleanup();
  assert.equal(r.status, 0, r.stderr);
});

test("CLI: --write-baseline records current stale paths and keeps private entries", () => {
  const priv = { repository: "ORISO-Priv", owner: "concept:p", path: "x.md" };
  const f = fixture({ baseline: [priv] }); const r = f.run("--write-baseline");
  const written = JSON.parse(read(join(f.dir, "enrichments/stale-related-baseline.json"), "utf8")).entries; f.cleanup();
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(written, [priv, gone]);
});
