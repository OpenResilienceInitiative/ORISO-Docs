# Hosted graph source previews

Compatibility repair for the audited custom viewer on understand.oriso.org.
Refs OpenResilienceInitiative/ORISO-Docs#114. This is not an upstream plugin upgrade.

The source viewer now sends the exact graph node ID. The server derives the
repository from that node and resolves the indexed file within an explicit
read-only repository map. Private unpublished repositories remain unavailable.
Same-name files cannot silently resolve in ORISO-Docs, and symlink/path escapes
are rejected. Optional unpublished views and unsupported source previews have
neutral explanations; real loading failures remain errors.

## Apply and rollback

`python3 apply.py /path/to/understand-anything-plugin --check` verifies the
three audited file hashes and dry-runs the patch. Omit `--check` to apply.
`--rollback` reverses this patch only when its output files remain unchanged.
Unexpected upstream/local changes fail instead of being overwritten. Preserve
the pre-existing ORISO customization when upgrading the underlying plugin.

On the hosted server, `fix-data-routes.py` repairs the two nginx data-route
rewrites, then run `nginx -t` before reloading nginx. The script retains the
previous config beside it. `configure-source-mounts.py` updates only the Docs
service, retaining a mode-0600 compose backup; it mounts the 14 public source
repositories read-only and provides ORISO_SOURCE_REPOS. Neither script prints
configuration secrets. Recreate the Docs container to activate mount/env changes.
Explicitly restart viewer containers when changing vite.config.ts; Vite did not
reliably reload that file during this repair. Existing URL access tokens remain
in the runtime configuration and must never be copied into this repository.

Rollback configuration using the retained nginx and compose copies, validating
nginx and recreating Docs afterward. Do not overwrite changes made since this
repair; compare the targeted sections first.

## Verification

`node --test source-location.test.mjs`: matching filenames across repositories,
exact node/path binding, unpublished repositories, traversal/symlink escape,
single-repository membership and missing files.

The isolated UI TypeScript check and production build passed. Live Playwright
verified optional 404 states; route-mocked 500/schema errors remain distinct.
The disclosure fits at 320px. The exact reported Helm file opens through the
Supergraph. Source content was not logged; the evidence image masks it because
seed scripts may contain test credentials. Browser mocks prove presentation,
not the existence of corresponding live errors.

## Explicit operator bindings

The retained scripts are reviewed compatibility tools, not deployment proof.
`configure-source-mounts.py` now requires `--compose`, `--source-root`, and
`--repositories` and rejects any repository outside the verified public policy.
`fix-data-routes.py` requires `--config`. No host path or service activation is
inferred. Inspect the selected files first; the pinned patch refuses an unknown
viewer baseline. These scripts were not executed against any server.

## Pinned source-preview integration

The current installer applies `oriso-schema-viewer-v1.patch`,
`patches/oriso-public-source-preview-v1.patch` and `oriso-call-relations-v1.patch`
(node panel "Called by" / "Calls" lists with labelled possible calls and an include toggle,
Docs#167) in that order on the exact locked upstream commit. It verifies
the patch checksums and the resolver/type-module checksums, copies those modules,
and builds core and dashboard before activating its immutable runtime release.
The older `apply.py`/`viewer.patch`/manifest are historical compatibility tooling
for their recorded baseline; do not apply them blindly to the current pinned tree.

`runtime-test.mjs --upstream <installed-upstream>` starts and closes an isolated
Vite fixture. It verifies actual public source bytes, private-unavailable and
node/path mismatch responses, plus the separate repository viewer source root.
It proves the built route with synthetic fixtures, not the live server.

`ua-public-site.yml` produces a fresh validated public generation and hub artifact
from approved Dev. The hosted binding job requires an approved JSON list of every
viewer (`service`, `repository`, `origin`, `workspaceTarget`, `graphTarget`), existing
per-service token bindings, and explicit host roots/Compose/current-link bindings.
All generation public repositories need their own declared viewer. Missing
coverage fails by repository name; no source graph is replaced with Supergraph.
The consumer clones exact public source commits into immutable generation trees,
keeps each viewer's selected graph, mounts code read-only, rebuilds the pinned
viewer and reads back each selected public source hash. Credentials and source
bodies are never printed. Existing legal services/trees are untouched.

The host operator still must supply the actual approved viewer list, tokens,
Compose path/container targets, runner registration and nginx hub current-link
migration. The actual Understand root is a directory, so no existing current-link
is inferred. Missing bindings fail; these tools were not run on the host.

## Deep links (Docs#199)

`oriso-deep-link-v1.patch` (with `deep-link.mjs`, copied next to the dashboard by
the installer) makes every viewer accept `?node=<id>`: the node is selected and
centred, the sidebar shows it, and an id the graph does not contain shows a
"Knoten nicht gefunden / Node not found" notice instead of failing silently.
A repository-prefixed id (`ORISO-X::file:p`) also matches a single-repository
graph that stores `file:p`. Each node panel gets "Auf der Karte zeigen / Show on
map", linking to `/map/#node=<id>`. Ids: `capability:<slug>`,
`<repo>::folder:<dir>`, `<repo>::file:<path>`. `deep-link-browser-test.mjs
--upstream DIR --playwright PATH` runs the real dashboard against a synthetic graph.

## ORISO look (oriso-theme-v1)

`patches/oriso-theme-v1.patch` gives every viewer the ORISO colour scheme and type, so the
graphs match the hub, docs.oriso.org and the ORISO app. It is a style layer, not a redesign:

- `src/oriso-theme.css` maps the viewer's theme variables to the ORISO colour roles from the
  Frontend Storybook "Design System/Colour tokens" (M3 roles, seed `#A5000A`), for light and dark.
  The theme engine writes these variables inline on `<html>`, so the layer uses `!important` and
  wins for every preset. Node-type colours stay unchanged because they carry meaning in the graph.
- Graph edges and container nodes used hard-coded gold; they now read the theme variables
  (`--color-edge`, `--color-edge-dim`, `--color-accent`, `--color-text-secondary`).
- Headings use Inter (`--font-sans`) instead of the serif display font, like the hub and docs.
- Without a saved choice the viewer follows the system light/dark setting. A choice made in the
  theme picker is still kept in `localStorage` (`ua-theme`).

When the ORISO colour roles change, update the values in `oriso-theme.css` from the Storybook
page, regenerate the patch against the patched upstream tree and update its checksum in
`toolchain.lock.json`.
