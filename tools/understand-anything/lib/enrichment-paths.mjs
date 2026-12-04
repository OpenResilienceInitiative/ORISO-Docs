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
 * Mirrors resolveReference in semantic-claims.mjs: a related path matches a file or directory at that
 * exact repository path, or any file whose path ends with "/<path>" (bare file names are allowed).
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
  return [...pipelineSource.matchAll(/\("(ORISO-[A-Za-z0-9]+)",\s*"([^"]+)",\s*"([^"]+\.json)"\)/g)]
    .map(([, repository, branch, enrichment]) => ({ repository, branch, enrichment }));
}
