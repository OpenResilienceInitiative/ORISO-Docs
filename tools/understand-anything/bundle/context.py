"""Return a focused JSON view of a locally installed ORISO generation."""

import hashlib
import json
import re

from .contract import (
    GRAPH_SCHEMA, MAX_FILE, aggregate_inputs, asset, envelope, now_utc, read_json, require,
    validate_release_evidence,
)

PLATFORM = "ORISO-Platform"
MAX_BYTES = 12 * 1024
MAX_RELATIONS = 12
FLOW_EDGES = ("contains_flow", "flow_step", "on_error", "compensates", "tested_by")
RELATIONS = FLOW_EDGES + (
    "calls", "exposes", "consumes", "owns", "governs", "documents", "deploys",
    "depends_on", "imports", "contains", "calls_unconfirmed", "related",
)


def load_context_manifest(root):
    manifest = read_json(asset(root, "manifest.json"))
    # Released source evidence remains useful after the producer's freshness window.
    sources = envelope(manifest, now_utc(), float("inf"))
    validate_release_evidence(manifest, sources)
    return manifest, sources


def load_graph(root, manifest, scope, sources):
    name = f"{scope}/.understand-anything/knowledge-graph.json"
    entries = [entry for entry in manifest["files"] if entry["path"] == name]
    require(len(entries) == 1, f"graph absent from generation: {scope}")
    path = asset(root, name)
    entry = entries[0]
    require(path.stat().st_size == entry["size"] <= MAX_FILE, f"asset size mismatch: {name}")
    with path.open("rb") as handle:
        data = handle.read(entry["size"] + 1)
    require(len(data) == entry["size"] and hashlib.sha256(data).hexdigest() == entry["sha256"],
            f"asset checksum mismatch: {name}")
    graph = json.loads(data)
    require(graph.get("schemaVersion") == GRAPH_SCHEMA and
            graph.get("generationId") == manifest["generationId"], f"graph generation mismatch: {scope}")
    inputs = aggregate_inputs(graph, sources) if scope == PLATFORM else [scope]
    expected_sources = [sources[repository] for repository in inputs]
    require(graph.get("sourceRepositories") == expected_sources, f"source vector mismatch: {scope}")
    return graph


def project_node(node, scope, sources, *, with_summary=False):
    result = {key: node[key] for key in ("id", "type", "name", "filePath", "lineRange") if key in node}
    metadata = node.get("metadata", {})
    repository = node.get("sourceRepo") or node["id"].partition("::")[0]
    if repository not in sources:
        repository = scope
    result["repository"] = repository
    if repository in sources:
        result["sourceRevision"] = sources[repository]["sourceSHA"]
    for key in ("featureSlug", "stepOrder"):
        if key in metadata:
            result[key] = metadata[key]
    claim = metadata.get("semanticClaim")
    if isinstance(claim, dict):
        result["semanticClaim"] = {
            key: claim[key] for key in ("status", "reviewedAt", "sourceCommit", "confidence")
            if key in claim
        }
    if with_summary and node.get("summary"):
        result["summary"] = node["summary"][:400]
    return result


def rank_node(node, phrase, terms):
    name = node["name"].casefold()
    identifier = node["id"].casefold()
    fields = " ".join((name, identifier, node.get("filePath", "").casefold(),
                       " ".join(node.get("tags", [])).casefold()))
    summary = node.get("summary", "").casefold()
    matched = sum(term in fields for term in terms)
    mentioned = sum(term in summary for term in terms)
    return (100 * (phrase in (identifier, name)) + 30 * (phrase in fields) +
            4 * matched + mentioned + 2 * bool(matched and node["type"] in ("concept", "flow", "endpoint")))


def search_graph(graph, scope, sources, phrase, terms, limit):
    ranked = [(rank_node(node, phrase, terms), node) for node in graph["nodes"]]
    ranked = [(score, node) for score, node in ranked if score]
    ranked.sort(key=lambda hit: (-hit[0], hit[1]["id"]))
    hits = ranked[:limit]
    hit_ids = {node["id"] for _, node in hits}
    neighbours = {node["id"]: [] for _, node in hits}
    for edge in graph["edges"]:
        if edge["type"] in RELATIONS:
            for endpoint in (edge["source"], edge["target"]):
                if endpoint in hit_ids:
                    neighbours[endpoint].append(edge)
    by_id = {node["id"]: node for node in graph["nodes"]}

    def relation_order(edge):
        return (RELATIONS.index(edge["type"]), edge.get("order", 0), edge["source"], edge["target"])

    result = []
    for score, node in hits:
        relations = []
        seen = set()
        for edge in sorted(neighbours[node["id"]], key=relation_order):
            key = (edge["source"], edge["type"], edge["target"], edge.get("order"))
            if key in seen:
                continue
            seen.add(key)
            other = edge["target"] if edge["source"] == node["id"] else edge["source"]
            relation = {field: edge[field] for field in ("source", "target", "type", "direction", "order", "testExecution") if field in edge}
            target = by_id[other]
            relation["node"] = project_node(target, scope, sources, with_summary=edge["type"] in FLOW_EDGES)
            relations.append(relation)
            if len(relations) > MAX_RELATIONS:
                break
        result.append((score, {"graph": scope, "node": project_node(node, scope, sources, with_summary=True),
                               "relations": relations}))
    return result, len(ranked)


def query_context(root, manifest, sources, scopes, query, limit, verification, checkout, *,
                  graph_loader=load_graph):
    phrase = query.strip().casefold()
    terms = set(re.findall(r"[^\W_]+", phrase))
    require(terms and len(query) <= 256, "query must contain search terms and be at most 256 characters")
    results = []
    total = 0
    coverage = None
    for scope in scopes:
        graph = graph_loader(root, manifest, scope, sources)
        hits, count = search_graph(graph, scope, sources, phrase, terms, limit)
        if scope == PLATFORM:
            reported = graph.get("metadata", {}).get("capabilityCoverage", {})
            if all(type(reported.get(field)) is int for field in ("files", "unmatched")):
                coverage = {field: reported[field] for field in ("files", "unmatched")}
        del graph
        total += count
        results.extend(hits)
    results.sort(key=lambda hit: (-hit[0], hit[1]["graph"] != PLATFORM, hit[1]["node"]["id"]))
    hits = [hit for _, hit in results[:limit]]
    payload = {
        "generationId": manifest["generationId"], "generatedAt": manifest["generatedAt"],
        "release": manifest.get("release", {}).get("lock", {}).get("version"),
        "sourceVerification": verification, "checkoutRevision": checkout, "scopes": scopes,
        "matchedNodes": total, "truncated": total > len(hits), "hits": hits,
    }
    if coverage is not None:
        payload["capabilityCoverage"] = coverage

    def render():
        return json.dumps(payload, ensure_ascii=False, separators=(",", ":"))

    relations_left = MAX_RELATIONS
    # Distribute relationships in rank order so a broad hit cannot use the whole response.
    for index, hit in enumerate(hits):
        kept = min(len(hit["relations"]), (relations_left + len(hits) - index - 1) // (len(hits) - index))
        payload["truncated"] |= len(hit["relations"]) > kept
        hit["relations"] = hit["relations"][:kept]
        relations_left -= kept
    output = render()
    while len(output.encode("utf-8")) + 1 > MAX_BYTES:
        payload["truncated"] = True
        last_with_relations = next((hit for hit in reversed(hits) if hit["relations"]), None)
        if last_with_relations:
            last_with_relations["relations"].pop()
        else:
            hits.pop()
        output = render()
    return output
