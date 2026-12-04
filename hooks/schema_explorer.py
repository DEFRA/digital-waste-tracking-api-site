"""A <schema-explorer/> tag for Markdown pages, like swagger-ui-tag's <swagger-ui/>.

    <schema-explorer version="beta-3"/>
    <schema-explorer version="beta-3" schema="f-hazardous" height="600px"/>

It's replaced with the schema explorer in an iframe, a "Full screen" button
above it and an "Open in a new tab" link under it. The explorer itself is built
separately, into docs/schema-explorer/ (`npm run schema-explorer:build`, or the
Schema Explorer workflow on CI); this only puts it in pages.

Attributes:
  version  the explorer version's folder: beta-1, beta-2, beta-3, … or legacy
  schema   optional; a top-level schema by its file name
           ("create-movement-request") or a fragment's, starting "f-"
           ("f-hazardous"), the same as the explorer's own #links
  height   optional CSS height (default: most of the window for a whole
           version, 600px for one schema)
  side     optional "open" or "closed": the explorer's own nav (default open
           for a whole version, closed for one schema)

It sits in the page's content column, the same width as every other page's.

A version or schema that isn't in the built explorer is a warning, which fails
`mkdocs build --strict`; the page then says the explorer isn't available.
"""

import html
import json
import logging
import posixpath
import re
from pathlib import Path

log = logging.getLogger("mkdocs.hooks.schema_explorer")

EXPLORER_DIR = "schema-explorer"
TAG = re.compile(r"<schema-explorer\b([^>]*?)/?>(?:\s*</schema-explorer>)?", re.I)
ATTR = re.compile(r'([\w-]+)\s*=\s*"([^"]*)"')
MODEL = re.compile(
    r'<script id="model" type="application/json">(.*?)</script>', re.S
)

# Each version's schema #links, read from its built page once per build.
_ids = {}


def on_pre_build(config, **kwargs):
    _ids.clear()


def _schema_ids(docs_dir, version):
    """The #links one built version has, or None if it isn't built."""
    if version not in _ids:
        page = Path(docs_dir, EXPLORER_DIR, version, "index.html")
        if not page.is_file():
            _ids[version] = None
        else:
            match = MODEL.search(page.read_text(encoding="utf-8"))
            model = json.loads(match.group(1)) if match else {}
            _ids[version] = {r["id"] for r in model.get("roots", [])} | {
                "f-" + f["id"] for f in model.get("fragments", [])
            }
    return _ids[version]


def _relative(page, target):
    """target (a path from the site root) as a link from page."""
    url = page.url
    base = url if url == "" or url.endswith("/") else posixpath.dirname(url)
    return posixpath.relpath(target, base or ".")


def _unavailable(where, why):
    log.warning("%s: %s", where, why)
    return (
        '\n\n<div class="admonition warning"><p class="admonition-title">'
        "Schema explorer unavailable</p><p>"
        + html.escape(why)
        + "</p></div>\n\n"
    )


def _embed(attrs, page, config):
    where = page.file.src_uri
    version = attrs.get("version", "").strip()
    schema = attrs.get("schema", "").strip().lstrip("#")
    if not version:
        return _unavailable(where, '<schema-explorer/> needs a version, e.g. version="beta-3".')
    ids = _schema_ids(config["docs_dir"], version)
    if ids is None:
        return _unavailable(
            where,
            f"Version {version} of the schema explorer hasn't been built. "
            "Run `npm run schema-explorer:build`.",
        )
    if schema and schema not in ids:
        return _unavailable(
            where, f"The {version} schema explorer has no schema {schema}."
        )

    whole = not schema
    height = attrs.get("height") or (
        "max(640px, calc(100vh - 12rem))" if whole else "600px"
    )
    side = attrs.get("side") or ("open" if whole else "closed")
    href = _relative(page, f"{EXPLORER_DIR}/{version}/index.html")
    hash_ = f"#{schema}" if schema else ""
    query = "?embed" + ("&side=closed" if side == "closed" else "")
    title = f"Schema explorer: {version}" + (f", {schema}" if schema else "")
    style = (
        f"display:block;width:100%;height:{height};"
        "border:1px solid var(--md-default-fg-color--lightest);border-radius:4px"
    )
    # One block of raw HTML, with no blank lines, so Markdown leaves it alone.
    return (
        '\n\n<div class="schema-explorer-embed">'
        '<button type="button" class="schema-explorer-fullscreen md-button" hidden>'
        "Full screen</button>"
        f'<iframe src="{html.escape(href + query + hash_)}" '
        f'title="{html.escape(title)}" style="{html.escape(style)}" '
        'loading="lazy"></iframe>'
        '<p style="margin:.4em 0 0;text-align:right;font-size:.7rem">'
        f'<a class="schema-explorer-open" href="{html.escape(href + hash_)}" '
        'target="_blank" rel="noopener">Open in a new tab</a></p></div>\n\n'
    )


# The "Full screen" button fills the screen with the explorer and the button,
# which then exits. It stays hidden where the browser can't (iPhones).
#
# Also keeps each "Open in a new tab" link on whatever its explorer is showing:
# the explorer posts its location (see "Embedded in a docs page" in
# scripts/schema-explorer/template.html).
PAGE_CODE = """

<style>
.schema-explorer-embed { display: flex; flex-direction: column; }
.md-typeset .schema-explorer-fullscreen { align-self: flex-end; margin: 0 0 .4rem; padding: .3em 1em; font-size: .7rem; cursor: pointer; }
.md-typeset .schema-explorer-fullscreen[hidden] { display: none; }
.schema-explorer-embed:fullscreen { padding: .4rem; background: var(--md-default-bg-color); }
.schema-explorer-embed:fullscreen iframe { flex: 1; min-height: 0; height: auto !important; }
.schema-explorer-embed:fullscreen p { display: none; }
</style>

<script>
for (const button of document.querySelectorAll('.schema-explorer-fullscreen')) {
  const embed = button.parentElement
  button.hidden = !document.fullscreenEnabled
  button.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else embed.requestFullscreen()
  })
  embed.addEventListener('fullscreenchange', () => {
    button.textContent = document.fullscreenElement === embed ? 'Exit full screen' : 'Full screen'
  })
}
addEventListener('message', (e) => {
  if (!e.data || e.data.type !== 'schema-explorer:location') return
  for (const frame of document.querySelectorAll('.schema-explorer-embed iframe')) {
    if (frame.contentWindow !== e.source) continue
    const link = frame.parentElement.querySelector('.schema-explorer-open')
    if (link) link.href = e.data.href
  }
})
</script>
"""

def on_page_markdown(markdown, page, config, files, **kwargs):
    if "<schema-explorer" not in markdown.lower():
        return markdown
    markdown = TAG.sub(
        lambda match: _embed(dict(ATTR.findall(match.group(1))), page, config),
        markdown,
    )
    return markdown + PAGE_CODE
