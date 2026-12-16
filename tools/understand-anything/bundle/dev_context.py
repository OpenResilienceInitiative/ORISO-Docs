"""Publish and read the compact, public nightly Platform Graph snapshot."""

import gzip
import io
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

from .context import PLATFORM, load_context_manifest, load_graph, query_context
from .contract import ContractError, GRAPH_SCHEMA, require
from .pipeline import run

REMOTE = "https://github.com/OpenResilienceInitiative/ORISO-Docs.git"
REF = "refs/heads/ua-dev-context"
SNAPSHOT = "platform-context.json.gz"
SCHEMA = "oriso.ua-dev-context/v1"
MAX_COMPRESSED = 4 * 1024 * 1024
MAX_JSON = 32 * 1024 * 1024


def pack(generation, target):
    manifest, sources = load_context_manifest(generation)
    public = json.loads(Path(__file__).with_name("public-repositories.json").read_text())
    require("release" not in manifest and set(sources) <= set(public["repositories"]),
            "Dev context requires a non-release generation with only public sources")
    graph = load_graph(generation, manifest, PLATFORM, sources)
    snapshot = {"schema": SCHEMA, "generatedAt": manifest["generatedAt"], "graph": graph}
    encoded = json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")).encode()
    require(len(encoded) <= MAX_JSON, "Dev context exceeds its JSON size budget")
    compressed = gzip.compress(encoded, mtime=0)
    require(len(compressed) <= MAX_COMPRESSED, "Dev context exceeds its transfer size budget")
    target.write_bytes(compressed)


def decode(compressed):
    require(len(compressed) <= MAX_COMPRESSED, "Dev context exceeds its transfer size budget")
    try:
        with gzip.GzipFile(fileobj=io.BytesIO(compressed)) as data:
            encoded = data.read(MAX_JSON + 1)
    except (OSError, EOFError) as error:
        raise ContractError("Dev context is not valid gzip") from error
    require(len(encoded) <= MAX_JSON, "Dev context exceeds its JSON size budget")
    snapshot = json.loads(encoded)
    require(isinstance(snapshot, dict) and snapshot.get("schema") == SCHEMA,
            "Unsupported Dev context schema")
    graph = snapshot.get("graph")
    require(isinstance(graph, dict) and graph.get("schemaVersion") == GRAPH_SCHEMA,
            "Invalid Platform Graph in Dev context")
    return snapshot


def fetch_snapshot(cache):
    try:
        head, ref = run(["git", "ls-remote", "--exit-code", REMOTE, REF], timeout=20).split()
    except (ContractError, ValueError) as error:
        raise ContractError("Latest Dev context is unavailable; check the nightly workflow") from error
    require(re.fullmatch(r"[a-f0-9]{40}", head) and ref == REF, "Invalid Dev context reference")

    cache.mkdir(parents=True, exist_ok=True)
    cached = cache / SNAPSHOT
    if cached.is_file():
        with cached.open("rb") as handle:
            if handle.readline(41) == head.encode() + b"\n":
                try:
                    return decode(handle.read(MAX_COMPRESSED + 1))
                except (ContractError, ValueError):
                    pass  # Recover an incomplete or damaged cache from the exact published revision.

    with tempfile.TemporaryDirectory(dir=cache) as staged:
        run(["git", "init", "--bare", staged], timeout=10)
        run(["git", "-C", staged, "fetch", "--no-tags", "--depth=1", REMOTE, head], timeout=60)
        object_id = f"{head}:{SNAPSHOT}"
        size = int(run(["git", "-C", staged, "cat-file", "-s", object_id], timeout=10))
        require(size <= MAX_COMPRESSED, "Dev context exceeds its transfer size budget")
        try:
            result = subprocess.run(
                ["git", "-C", staged, "show", object_id], capture_output=True, timeout=10, check=True
            )
        except subprocess.SubprocessError as error:
            raise ContractError("Cannot read the fetched Dev context") from error
        snapshot = decode(result.stdout)
        pending = Path(staged) / SNAPSHOT
        pending.write_bytes(head.encode() + b"\n" + result.stdout)
        os.replace(pending, cached)
        return snapshot


def respond(snapshot, query=None, limit=8):
    graph = snapshot["graph"]
    sources = {source["repository"]: source for source in graph["sourceRepositories"]}
    manifest = {"generationId": graph["generationId"], "generatedAt": snapshot["generatedAt"]}
    if query is not None:
        return query_context(
            None, manifest, sources, [PLATFORM], query, limit, "nightly-snapshot", None,
            graph_loader=lambda *_: graph,
        )
    overview = {
        **manifest,
        "channel": "dev-nightly",
        "docsRevision": sources.get("ORISO-Docs", {}).get("sourceSHA"),
        "capabilities": [
            {"id": node["metadata"]["capabilityId"], "name": node["name"]}
            for node in graph["nodes"] if node.get("metadata", {}).get("kind") == "capability"
        ],
        "services": [node["name"] for node in graph["nodes"] if node["type"] == "service"],
    }
    return json.dumps(overview, ensure_ascii=False, separators=(",", ":"))
