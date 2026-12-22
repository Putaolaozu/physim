"""Verify experiment HTML contains no inline CSS, scripts, or event handlers."""
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class StructureCheck(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.errors = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        line = self.getpos()[0]
        if tag == "style" or (tag == "script" and not attributes.get("src")):
            self.errors.append(f"{self.path}:{line}: inline {tag}")
        for name, _ in attrs:
            if name == "style" or name.startswith("on"):
                self.errors.append(f"{self.path}:{line}: inline attribute {name}")


errors = []
pages = [ROOT / "index.html", *sorted((ROOT / "experiments").rglob("*.html"))]
for page in pages:
    checker = StructureCheck(page.relative_to(ROOT))
    checker.feed(page.read_text(encoding="utf-8"))
    errors.extend(checker.errors)
if errors:
    print("\n".join(errors))
    raise SystemExit(1)
print(f"Checked {len(pages)} pages. No inline CSS, scripts, or event handlers.")
