"""Move third-party assets under assets/vendor, retaining their relative layout."""
import json
import re
import runpy
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
base = runpy.run_path(str(ROOT / "tools/migrate-lab.py"))
resolve, relative = base["resolve"], base["relative"]
rewrite_markup = base["rewrite_text"]
plan = ROOT / "tools/vendor-migration.json"
if plan.exists():
    raise SystemExit("Vendor migration already planned")

def vendor_file(p):
    s = p.as_posix()
    return ("vendor" in p.parts or "/tensorphys/includes/" in s or
            "/tensorphys/lab/includes/" in s or
            any("/innolab-assets/" + n + "/" in s
                for n in ("three", "mathjax", "tailwind", "fontawesome", "fonts")) or
            s == "assets/data/three-planet-textures.js")

mapping = {}
for p in (ROOT / "assets").rglob("*"):
    if p.is_file() and not p.name.startswith("."):
        rel = p.relative_to(ROOT)
        if vendor_file(rel):
            old = rel.as_posix()
            mapping[old] = "assets/vendor/" + old.removeprefix("assets/")
if len(set(mapping.values())) != len(mapping):
    raise ValueError("Duplicate vendor destinations")
for old, new in mapping.items():
    if (ROOT / new).exists():
        raise ValueError("Destination exists: " + new)

quoted = re.compile(r"""(?P<q>["'])(?P<url>(?:\.\.?/|assets/)[^"'\s<>`]+?\.(?:js|mjs|css|json|png|jpe?g|svg|gif|woff2?|ttf|mp3|wasm)(?:[?#][^"']*)?)(?P=q)""", re.I)
css_url = base["CSS_URL"]
import_css = re.compile(r"""(@import\s+)(["'])([^"']+)\2""", re.I)

def url(value, old, new, moved=False):
    result = resolve(value, old)
    if not result:
        return value
    target, suffix = result
    if target in mapping:
        target = mapping[target]
    elif not moved:
        return value
    return relative(target, new) + suffix

def css(text, old, new, moved):
    text = css_url.sub(lambda m: m["pre"] + m["q"] + url(m["url"], old, new, moved) +
                       m["q"] + m["post"], text)
    return import_css.sub(lambda m: m[1] + m[2] + url(m[3], old, new, moved) + m[2], text)

def javascript(text, old, new, moved):
    def sub(m):
        result = resolve(m["url"], old)
        if not result or result[0] not in mapping:
            return m[0]
        return m["q"] + url(m["url"], old, new) + m["q"]
    return quoted.sub(sub, text)

pending = {}
sources = set(mapping)
for folder in ("assets", "experiments"):
    for p in (ROOT / folder).rglob("*"):
        if p.is_file() and p.suffix.lower() in (".html", ".css", ".js", ".svg"):
            sources.add(p.relative_to(ROOT).as_posix())
sources.add("index.html")

for old in sorted(sources):
    new = mapping.get(old, old)
    p = ROOT / old
    ext = p.suffix.lower()
    if ext not in (".html", ".css", ".js", ".svg"):
        continue
    try:
        text = p.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        continue
    if ext in (".html", ".svg"):
        updated = rewrite_markup(text, old, new, mapping, old in mapping)
    elif ext == ".css":
        updated = css(text, old, new, old in mapping)
    else:
        updated = javascript(text, old, new, old in mapping)
    if updated != text or old in mapping:
        pending[new] = updated.encode("utf-8")

for old, new in mapping.items():
    if new not in pending:
        pending[new] = (ROOT / old).read_bytes()

# All destinations and transformations have been checked before changing files.
for name, data in pending.items():
    p = ROOT / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(data)
for old in mapping:
    (ROOT / old).unlink()
plan.write_text(json.dumps(mapping, ensure_ascii=False, indent=2) + "\n")
print("Centralized", len(mapping), "assets; updated", len(pending), "files")
