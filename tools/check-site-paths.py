"""Check local HTML and stylesheet references in the offline site."""
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
errors = []
checked_css = set()
references = 0


def check(source, value):
    global references
    value = value.strip()
    if not value or value.startswith(("#", "//")):
        return
    u = urlsplit(value)
    if u.scheme or not u.path:
        return
    references += 1
    if u.path.startswith("/"):
        errors.append({"source": source.relative_to(ROOT).as_posix(), "reference": value,
                       "problem": "absolute local path"})
        return
    target = (source.parent / unquote(u.path)).resolve()
    if not target.is_file() or not target.is_relative_to(ROOT):
        errors.append({"source": source.relative_to(ROOT).as_posix(), "reference": value,
                       "problem": "missing local file"})
    elif target.suffix.lower() == ".css" and target not in checked_css:
        checked_css.add(target)
        css(target, target.read_text(encoding="utf-8"))


def css(source, text):
    for m in re.finditer(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)|@import\s+['\"]([^'\"]+)", text, re.I):
        check(source, m[1] or m[2])


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for name in ("src", "href", "xlink:href", "poster", "data-src"):
            if attrs.get(name):
                check(self.source, attrs[name])


pages = [ROOT / "index.html", *sorted((ROOT / "experiments").rglob("*.html"))]
for page in pages:
    Page(page).feed(page.read_text(encoding="utf-8"))
print(json.dumps({"pages": len(pages), "stylesheets": len(checked_css), "references": references,
                  "errors": errors}, ensure_ascii=False, indent=2))
raise SystemExit(bool(errors))
