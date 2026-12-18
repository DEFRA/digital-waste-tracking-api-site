# Digital Waste Tracking API — public documentation site

Public documentation for software providers integrating with the Digital Waste Tracking API. The current preview is published at <https://defra.github.io/digital-waste-tracking-api-site/preview/>.

It holds the integration guidance, the OpenAPI specifications for each beta version, and the problem-type pages that the API's error responses link to. Internal design and planning material lives in the internal `DEFRA/digital-waste-tracking-api-docs` repo.

## Local development

Requires Node.js 22+ and Python 3.

```bash
npm ci
npm run specs:bundle            # builds docs/api/openapi-beta-N.yaml for the Swagger UI pages
pip install mkdocs-material mike mkdocs-swagger-ui-tag
mkdocs serve
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run schemas:sync` | Copies the JSON Schemas and OpenAPI specs from `waste-movement-backend` (beta-1, beta-2) and `waste-movement-api` (beta-3 on) into `docs/event-model/schemas/` |
| `npm run schema-explorer:build` | Builds the schema explorer from `docs/event-model/schemas/` (and a `waste-movement-backend` clone for the legacy page) into `docs/schema-explorer/` (gitignored); run `schemas:sync` first to update the schemas |
| `npm run specs:bundle` | Bundles and validates each `beta-*` spec into `docs/api/` |
| `npm run format` / `format:check` | Prettier |

## Publishing

Versions are managed with [mike](https://github.com/jimporter/mike) on the `gh-pages` branch:

- **preview**: deployed on every push to `main` (`docs-preview.yml`)
- **test** / **production**: deployed manually with the _Deploy Release Docs_ workflow (`docs-release.yml`)

### Automatic schema sync

`docs/event-model/schemas/` is a committed copy of the JSON Schemas, examples and OpenAPI specs in `waste-movement-backend` (beta-1, beta-2) and `waste-movement-api` (beta-3 on), and it is kept current without anyone running `npm run schemas:sync`:

1. Daily at 06:00 UTC, `schemas-auto-sync.yml` runs `npm run schemas:sync` (the latest `main` of both services) and stops if nothing changed. Both services are public repos, so this needs no token or secret.
2. It runs `npm run specs:bundle`, so a broken spec fails before anything is committed.
3. It commits `chore: sync schemas`, naming both upstream commits, to the `chore/schemas-sync` branch and opens a PR into `main` (or reuses the open one).
4. A person opens the PR, clicks **Approve workflows to run**, waits for `test` to pass and merges it. The merge deploys the preview like any push to `main`.

Why a person merges: `main` is protected (PR required, `test` must pass), and GitHub holds the workflows of a PR the bot opens until someone approves them, so the bot cannot merge on its own. It needs _Settings → Actions → General → Allow GitHub Actions to create and approve pull requests_.

The sync only ever updates **preview**. Test and production change only when someone runs _Deploy Release Docs_.

Run _Schemas auto-sync_ from the Actions tab on `main` to pick up a change sooner; from any other branch it commits in the runner but neither pushes nor opens a PR, which is how to try a change to it. GitHub disables a scheduled workflow after 60 days with no commit to the repo; re-enable it from the Actions tab if that happens. The `Schemas / schemas:sync` PR check stays as a backstop: red there means upstream changed since the last daily run. The workflow is a copy of the one in `digital-waste-tracking-api-docs`, whose [`docs/event-model/schemas/README.md`](https://github.com/DEFRA/digital-waste-tracking-api-docs/blob/main/docs/event-model/schemas/README.md#how-the-sync-works) has the full write-up and troubleshooting.

Each deploy also builds the schema explorer (`schema-explorer.yml`) and publishes it in that version, e.g. `/preview/schema-explorer/`. Its beta versions are built from the schemas committed in `docs/event-model/schemas/` at the ref being deployed, the same snapshot as the API spec pages, so a schema change in the backend reaches both with the next schema sync (below). The legacy page comes from a clone of the backend's `main` (or `backend_ref`). A build is reused from the cache until the schemas, the backend commit or the explorer's code changes. If the explorer fails to build, its job goes red and the version keeps the explorer it already has.

## Search indexing and URLs

MkDocs generates `sitemap.xml` from the pages included in each build. The `mike` plugin adjusts canonical and sitemap URLs to the deployed version path (`/preview/`, `/test/` or `/production/`). Beta-3 pages remain excluded by `exclude_docs` until they are published.

The preview is deployed from `main`; this repository does not deploy feature branches. The repository does not establish whether `/preview/` or `/test/` should be indexed, so confirm that policy before adding `noindex` directives or changing canonical URLs. A `robots.txt` in this project would be served below the repository path and would not control crawling for the `defra.github.io` host root.

When Phase 2 guidance moves into the main Digital Waste Tracking Developer Guide:

- Agree the destination URLs and indexing policy with the documentation owners before changing canonical URLs.
- Publish the replacement pages, update the sitemap and add permanent redirects from old documentation URLs where the hosting setup supports them.
- Keep the `/preview/problems/` pages available or coordinate any URI change with the API services that return those problem-type links. Verify the error links after the move.
- After redirects and canonicals are live, update the submitted sitemap in Search Console and retire old version pages only when their URLs are no longer needed.

## Schema explorer

An interactive page per API version, drawing each request and response as a block diagram with a **Try it** view that validates JSON the way the API does. The generator is in `scripts/schema-explorer/` (see its README). Its beta versions are drawn from the synced schemas in `docs/event-model/schemas/`, with each version's `openapi.json` giving its top-level schemas. **Try it checks against the schema only**, not the checks the API runs after it (reference data such as EWC codes, dates not in the future), so the API may still reject something that's valid there. The legacy (ReceiptOfWaste) page is built from the backend's Joi schemas, in a clone of `waste-movement-backend`, which the build also uses to test its errors against the API's and for examples.

```bash
npm run schema-explorer:build
open docs/schema-explorer/index.html
```

The docs pages show it with a `<schema-explorer/>` tag, the way the API spec pages use `<swagger-ui/>`. `hooks/schema_explorer.py` replaces each tag with the built explorer in a frame, with a "Full screen" button and an "Open in a new tab" link:

```text
<schema-explorer version="beta-3"/>                          a whole version
<schema-explorer version="beta-3" schema="f-hazardous"/>     one schema or fragment
```

`schema` is a top-level schema's file name (`create-movement-request`) or a fragment's with `f-` in front, as in the explorer's own `#` links. `height` and `side="open|closed"` (the explorer's own nav) are optional; see the hook for the defaults. Each version has a page in `docs/schemas/`, in the nav under **Schema explorer**; a new `beta-N` needs a page and a nav entry like the others.

A tag naming a version or schema that isn't in the built explorer is a warning, so `mkdocs build --strict` fails until the explorer has been built.

`docs-bootstrap.yml` initialises `gh-pages` once, for a new repo.

Problem-type URIs returned by the API (`PROBLEM_DETAILS_TYPE_BASE` in `waste-movement-backend` and `waste-movement-external-api`) point at `/preview/problems/` on this site, so don't rename or remove those pages without updating the services.
