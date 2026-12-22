"""Check local references in a lab batch and compare before/after reports."""
import argparse
import json
import os
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
KIND = os.environ.get("MIGRATION_KIND", "lab")
PLAN = json.loads((ROOT / ("tools/" + KIND + "-migration.json")).read_text())


def scan(batch, mode):
    results = []
    for group in (g for g in PLAN if g["batch"] == batch):
        for old, new in group["files"].items():
            if not old.endswith(".html"):
                continue
            page = old if mode == "before" else new
            missing, visited = [], set()

            def check(source, value):
                value = value.strip()
                u = urlsplit(value)
                if not value or value.startswith(("#", "//")) or u.scheme or not u.path:
                    return
                target = (source.parent / unquote(u.path)).resolve()
                if not target.is_file():
                    missing.append(unquote(u.path).split("/")[-1])
                elif target.suffix.lower() == ".css" and target not in visited:
                    visited.add(target)
                    css(target, target.read_text())

            def css(source, text):
                for m in re.finditer(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)|@import\s+['\"]([^'\"]+)", text, re.I):
                    check(source, m[1] or m[2])

            class Parser(HTMLParser):
                in_style = False

                def handle_starttag(self, tag, attrs):
                    attrs = dict(attrs)
                    for key in ("src", "href", "poster", "data-src"):
                        if attrs.get(key):
                            check(ROOT / page, attrs[key])
                    if attrs.get("style"):
                        css(ROOT / page, attrs["style"])
                    if tag == "style":
                        self.in_style = True

                def handle_endtag(self, tag):
                    if tag == "style":
                        self.in_style = False

                def handle_data(self, data):
                    if self.in_style:
                        css(ROOT / page, data)

            Parser().feed((ROOT / page).read_text())
            results.append({"old": old, "new": new, "missing": sorted(missing)})
    return results


def compare(before, after, browser=False):
    failures = []
    for a, b in zip(before, after):
        if a["old"] != b["old"]:
            raise ValueError("Report order mismatch")
        if browser:
            if b.get("status", "loaded") == "unavailable":
                if a.get("status", "loaded") != "unavailable":
                    failures.append({"page": b["next"], "error": "Page became unavailable"})
                continue
            if a.get("status", "loaded") == "unavailable":
                continue
            def issue_key(i):
                detail = (i.get("detail") or "").split("\n")[0]
                detail = re.sub(r"^Uncaught(?: \(in promise\))?\s*", "", detail)
                module = re.search(r"(Failed to resolve module specifier ['\"][^'\"]+['\"])", detail)
                if module:
                    detail = module[1]
                url = "" if i["type"] == "Runtime.exceptionThrown" else (i.get("url") or "").split("/")[-1]
                if ".gifpingver=" in url:
                    url = url.split("pingver=", 1)[0]
                if url.endswith(".html"):
                    url = ""
                return i["type"], detail, url
            extra = Counter(map(issue_key, b["issues"])) - Counter(map(issue_key, a["issues"]))
            fields = ("title", "canvas", "svg", "buttons", "inputs")
            changed = [f for f in fields if a["state"][f] != b["state"][f]]
            if extra or changed or b["interaction"].startswith("error") or (a["link"] and not b["link"]):
                failures.append({"page": b["next"], "new_issues": list(extra.elements()),
                                 "changed": changed, "interaction": b["interaction"]})
        else:
            extra = Counter(b["missing"]) - Counter(a["missing"])
            if extra:
                failures.append({"page": b["new"], "new_missing": list(extra.elements())})
    if len(before) != len(after):
        failures.append({"error": "Report lengths differ"})
    return failures


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("action", choices=["before", "after", "compare", "browser-compare"])
    p.add_argument("batch", type=int)
    p.add_argument("report", nargs="?")
    args = p.parse_args()
    if args.action in ("before", "after"):
        data = scan(args.batch, args.action)
        Path(args.report).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    else:
        prefix = "browser" if args.action == "browser-compare" else "paths"
        base = ROOT / "tools/reports" / f"{KIND}-{args.batch:02d}-{prefix}"
        a = json.loads(Path(str(base) + "-before.json").read_text())
        b = json.loads(Path(str(base) + "-after.json").read_text())
        if prefix == "browser":
            a, b = a["results"], b["results"]
        failures = compare(a, b, prefix == "browser")
        print(json.dumps({"batch": args.batch, "check": prefix, "regressions": failures},
                         ensure_ascii=False, indent=2))
        raise SystemExit(bool(failures))
