// Stale-enrichment gate. Concept and flow `related` entries that name a source path must exist in
// the analysed checkout of the target repository. A removed file used to be dropped silently while
// the concept kept describing it (e.g. the legacy cal.com Appointment model in UserService).

const NODE_REFERENCE = /^[a-z][a-z_-]*:/; // endpoint:, class:, config:, concept: … resolve against the graph, not the tree
const HTTP_ROUTE = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s/;

export function relatedPaths(enrichment) {
  const out = [];
  for (const kind of ["concepts", "flows"])
    for (const item of enrichment?.[kind] ?? [])
      for (const ref of item?.related ?? [])
        if (typeof ref === "string" && !NODE_REFERENCE.test(ref) && !HTTP_ROUTE.test(ref) && (ref.includes("/") || ref.includes(".")))
          out.push({ owner: item.id, path: ref.replace(/^\.\//, "") });
  return out;
}

/** @param exists (path) => boolean for the target repository at the analysed ref */
export function staleRelatedPaths(enrichment, exists) {
  return relatedPaths(enrichment).filter(({ path }) => !exists(path));
}

/**
 * Close to resolveReference in semantic-claims.mjs, but deliberately more lenient: a related path matches a
 * file or directory at that exact repository path, or any file whose path ends with "/<path>" (bare file
 * names are allowed; an ambiguous suffix counts as existing). It only flags paths that match nothing.
 * @param files every tracked file path of the target repository at the analysed ref
 */
export function treeExists(files) {
  const all = new Set(files);
  const dirs = new Set();
  for (const file of files) {
    const parts = file.split("/");
    for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join("/"));
  }
  const list = [...all];
  return (raw) => {
    const path = raw.replace(/\/$/, "");
    return all.has(path) || dirs.has(path) || list.some((f) => f.endsWith(`/${path}`));
  };
}

/** Repository, branch and enrichment file of every input declared in bundle/pipeline.py REPOS. */
export function pipelineInputs(pipelineSource) {
  return [...pipelineSource.matchAll(/\("(ORISO-[A-Za-z0-9-]+)",\s*"([^"]+)",\s*"([^"]+\.json)"\)/g)]
    .map(([, repository, branch, enrichment]) => ({ repository, branch, enrichment }));
}

export const baselineKey = (e) => `${e.repository}|${e.owner}|${e.path}`;

/**
 * The ratchet. readTree(repository) returns the tracked files or undefined when no tree was listed.
 * baseBaseline is the baseline on the PR's base branch: the baseline may only shrink against it.
 */
export function evaluateGate({ inputs, publicRepos, readTree, readEnrichment, baseline, baseBaseline }) {
  const found = [], checked = new Set(), errors = [], notes = [];
  if (!inputs.length) errors.push("no pipeline inputs found in bundle/pipeline.py");
  for (const { repository, branch, enrichment } of inputs) {
    const files = readTree(repository);
    if (files === undefined) {
      if (publicRepos.has(repository)) errors.push(`${repository}: no source tree for ${branch}`);
      else notes.push(`${repository}: private repository, not checked here`);
      continue;
    }
    if (!files.length) { errors.push(`${repository}: empty source tree for ${branch}`); continue; }
    checked.add(repository);
    for (const s of staleRelatedPaths(readEnrichment(enrichment), treeExists(files))) found.push({ repository, ...s });
  }
  const known = new Set(baseline.entries.map(baselineKey));
  const now = new Set(found.map(baselineKey));
  for (const e of found.filter((e) => !known.has(baselineKey(e))))
    errors.push(`stale: ${e.repository} ${e.owner} -> ${e.path} (file no longer exists; update or remove the related path)`);
  for (const e of baseline.entries.filter((e) => checked.has(e.repository) && !now.has(baselineKey(e))))
    errors.push(`resolved: ${e.repository} ${e.owner} -> ${e.path} is no longer stale; remove it from the baseline`);
  if (baseBaseline) {
    const before = new Set(baseBaseline.entries.map(baselineKey));
    for (const e of baseline.entries.filter((e) => !before.has(baselineKey(e))))
      errors.push(`baseline grew: ${e.repository} ${e.owner} -> ${e.path} is not in the base branch baseline; fix the enrichment instead`);
  }
  return { found, checked, errors, notes, known: found.length - found.filter((e) => !known.has(baselineKey(e))).length };
}

/** Baseline after a full check: entries of unchecked (private) repositories are kept as they were. */
export function nextBaseline(baseline, found, checked) {
  const kept = baseline.entries.filter((e) => !checked.has(e.repository));
  return { about: baseline.about, entries: [...kept, ...found].sort((a, b) => baselineKey(a).localeCompare(baselineKey(b))) };
}
