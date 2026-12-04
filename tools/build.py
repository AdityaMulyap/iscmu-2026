#!/usr/bin/env python3
"""Build the ISCMU site pages.

Reads every src/pages/NAME.html, wraps its body with the shared head,
skip link, header, optional subnav, footer (with the skyline strip inlined)
and scripts, and writes NAME.html into the site folder.

Run from anywhere:  python3 tools/build.py

It only writes the built pages. It never deletes anything. A page with a
problem is reported and skipped; the other pages are still built. The exit
code is 1 if any page failed.

Page body placeholders:
  {{art:NAME}}  inlines src/art/NAME.svg (for example {{art:wave}}).
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
PAGES = SRC / "pages"
PARTIALS = SRC / "partials"
ART = SRC / "art"

NAV_ITEMS = ("home", "about", "events", "guide")
FONTS = "https://fonts.googleapis.com/css2?family=ABeeZee&family=Inter:wght@400;600&display=swap"


class PageError(Exception):
    pass


def read(path, what):
    if not path.is_file():
        raise PageError(f"{what} not found: {path.relative_to(ROOT)}")
    return path.read_text(encoding="utf-8")


def parse(text, name):
    lines = text.splitlines(keepends=True)
    if not lines or lines[0].strip() != "---":
        raise PageError("the file must start with a '---' front matter line")
    meta = {}
    for i, line in enumerate(lines[1:], start=1):
        if line.strip() == "---":
            body = "".join(lines[i + 1:]).strip("\n")
            break
        if not line.strip():
            continue
        if ":" not in line:
            raise PageError(f"front matter line {i + 1} has no 'key: value': {line.strip()!r}")
        key, value = line.split(":", 1)
        meta[key.strip()] = value.strip()
    else:
        raise PageError("the front matter has no closing '---' line")
    for key in ("title", "nav", "strip", "batik"):
        if not meta.get(key):
            raise PageError(f"front matter is missing '{key}'")
    if meta["nav"] not in NAV_ITEMS:
        raise PageError(f"nav must be one of {', '.join(NAV_ITEMS)}, not {meta['nav']!r}")
    if '<main id="main"' not in body:
        raise PageError('the body must contain <main id="main">')
    return meta, body


def names(value):
    return [n.strip() for n in (value or "").split(",") if n.strip()]


def safe_name(value, what):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", value):
        raise PageError(f"{what} name {value!r} may only use a-z, 0-9 and '-'")
    return value


def strip_svg(name):
    svg = read(ART / f"strip-{safe_name(name, 'strip')}.svg", "strip").strip()
    if not svg.startswith("<svg"):
        raise PageError(f"src/art/strip-{name}.svg does not start with <svg")
    extra = ' preserveAspectRatio="xMidYMax slice" role="img" focusable="false"'
    svg = re.sub(r'\s(width|height)="[^"]*"', "", svg.split(">", 1)[0]) + ">" + svg.split(">", 1)[1]
    return svg.replace("<svg", "<svg" + extra, 1)


def inline_art(body):
    def repl(m):
        svg = read(ART / f"{safe_name(m.group(1), 'art')}.svg", "art").strip()
        head, rest = svg.split(">", 1)
        head = re.sub(r'\s(width|height)="[^"]*"', "", head)
        if "aria-label" not in head:
            head += ' aria-hidden="true"'
        return head + ' focusable="false">' + rest
    return re.sub(r"\{\{art:([^}]+)\}\}", repl, body)


def header(nav):
    html = read(PARTIALS / "header.html", "partial").strip()
    marker = f'data-nav="{nav}"'
    if marker not in html:
        raise PageError(f"src/partials/header.html has no link with {marker}")
    return html.replace(marker, marker + ' aria-current="page"', 1)


def build_page(src):
    name = src.stem
    meta, body = parse(src.read_text(encoding="utf-8"), name)

    if name == "index":
        title = "ISCMU | Indonesian Students at Carnegie Mellon University"
    else:
        title = f"{meta['title']} | ISCMU"

    batik = meta["batik"]
    if batik != "none":
        read(ROOT / "img" / "batik" / f"{safe_name(batik, 'batik')}.svg", "batik")

    subnav = ""
    if meta.get("subnav"):
        subnav = read(PARTIALS / f"{safe_name(meta['subnav'], 'subnav')}.html", "partial").strip() + "\n"

    footer = read(PARTIALS / "footer.html", "partial").strip()
    if "{{strip}}" not in footer:
        raise PageError("src/partials/footer.html has no {{strip}} placeholder")
    footer = footer.replace("{{strip}}", strip_svg(meta["strip"]))

    warnings = []
    styles = ['<link rel="stylesheet" href="css/site.css">']
    for s in names(meta.get("styles")):
        if not (ROOT / "css" / f"{safe_name(s, 'styles')}.css").is_file():
            warnings.append(f"css/{s}.css does not exist yet")
        styles.append(f'<link rel="stylesheet" href="css/{s}.css">')
    scripts = ['<script src="js/site.js" defer></script>']
    for s in names(meta.get("scripts")):
        if not (ROOT / "js" / f"{safe_name(s, 'scripts')}.js").is_file():
            warnings.append(f"js/{s}.js does not exist yet")
        scripts.append(f'<script src="js/{s}.js" defer></script>')

    body = inline_art(body)
    classes = f"nav-{meta['nav']} batik-{batik} page-{name}"

    out = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="icon" href="img/iscmu-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS}">
{chr(10).join(styles)}
<script>if(!window.matchMedia||!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')</script>
{chr(10).join(scripts)}
</head>
<body class="{classes}">
<a class="skip" href="#main">Skip to content</a>
{header(meta['nav'])}
{subnav}{body}
{footer}
</body>
</html>
"""
    (ROOT / f"{name}.html").write_text(out, encoding="utf-8")
    return warnings


def main():
    sources = sorted(PAGES.glob("*.html"))
    if not sources:
        print(f"No pages found in {PAGES.relative_to(ROOT)}")
        return 1
    failed = 0
    for src in sources:
        try:
            warnings = build_page(src)
        except PageError as e:
            failed += 1
            print(f"FAILED  src/pages/{src.name}: {e}")
            continue
        print(f"built   {src.stem}.html")
        for w in warnings:
            print(f"  note: {w}")
    if failed:
        print(f"{failed} page(s) failed; the others were built.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
