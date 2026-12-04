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
