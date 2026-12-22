"""Check local resource references for the pilot. Run with before or after."""
import json
import posixpath
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

BASELINE = "2448a12b496627f139d5002cb305a297e0b06495"
ROOT = Path(__file__).resolve().parent.parent
MODE = sys.argv[1] if len(sys.argv) > 1 else "after"
if MODE not in ("before", "after"):
    raise SystemExit("Use before or after")
manifest = json.loads((ROOT / "tools/pilot-migration.json").read_text())
if MODE == "before":
    existing = set(subprocess.check_output(
        ["git", "ls-tree", "-r", "--name-only", BASELINE], cwd=ROOT, text=True
    ).splitlines())

def exists(name):
    return name in existing if MODE == "before" else (ROOT / name).is_file()

def read(name):
    if MODE == "before":
        return subprocess.check_output(["git", "show", BASELINE + ":" + name], cwd=ROOT, text=True)
    return (ROOT / name).read_text(encoding="utf-8")

errors, visited, references = [], set(), 0
pages = [case["old" if MODE == "before" else "new"] for case in manifest]
pilot_dirs = {posixpath.dirname(page) for page in pages}
before_scripts = {
    posixpath.join("assets/js/tensorphys", page.replace("/index.html", "/index.js"))
    for page in pages
} if MODE == "before" else set()


def check(source, value, recurse=True):
    global references
    value = value.strip()
    if not value or value.startswith(("#", "//")):
        return
    url = urlsplit(value)
    if url.scheme or not url.path:
        return
    target = posixpath.normpath(posixpath.join(posixpath.dirname(source), unquote(url.path)))
    references += 1
    if target.startswith("../") or target.startswith("/") or not exists(target):
        errors.append(f"{source} -> {value} (missing: {target})")
    elif recurse and (
        (posixpath.dirname(target) in pilot_dirs and target.endswith((".html", ".css", ".js")))
        or target in before_scripts
    ):
        visit(target)

def css_refs(source, text):
    for match in re.finditer(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)|@import\s+['\"]([^'\"]+)", text, re.I):
        check(source, match.group(1) or match.group(2))

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source
        self.in_style = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("src", "poster", "href", "data-src"):
            if key in attrs and attrs[key]:
                check(self.source, attrs[key])
        if attrs.get("style"):
            css_refs(self.source, attrs["style"])
        if tag == "style":
            self.in_style = True

    def handle_endtag(self, tag):
        if tag == "style":
            self.in_style = False

    def handle_data(self, data):
        if self.in_style:
            css_refs(self.source, data)

def visit(name):
    if name in visited:
        return
    visited.add(name)
    text = read(name)
    if name.endswith(".html"):
        parser = Page(name)
        parser.feed(text)
    elif name.endswith(".css"):
        css_refs(name, text)
    elif name.endswith(".js"):
        # Literal resource paths in scripts. Computed paths need browser testing.
        for match in re.finditer(r"""(?:\.src\s*=|(?:fetch|new\s+(?:Audio|Image|Worker))\s*\()\s*['"]([^'"]+\.(?:png|jpg|jpeg|svg|gif|webp|mp3|wav|json|js|css))['"]""", text, re.I):
            document = next((page for page in pages if
                name == posixpath.join("assets/js/tensorphys", page.replace("/index.html", "/index.js"))
                or posixpath.dirname(name) == posixpath.dirname(page)), name)
            check(document, match.group(1), recurse=False)

index = read("index.html")
for case in manifest:
    page = case["old" if MODE == "before" else "new"]
    if f'href="{page}"' not in index:
        errors.append(f"index.html -> missing catalog link: {page}")
    if exists(page):
        visit(page)
    else:
        errors.append(f"Missing page: {page}")

print(json.dumps({"mode": MODE, "files_checked": len(visited), "references": references,
                  "errors": errors}, ensure_ascii=False, indent=2))
raise SystemExit(bool(errors))
