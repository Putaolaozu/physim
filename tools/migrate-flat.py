"""Extract flat HTML pages while preserving classic script execution order."""
import html
import json
import re
import runpy
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
plan = json.loads((ROOT / "tools/flat-migration.json").read_text())
by_directory = {str(Path(g["new"]).parent): g for g in plan}
base = runpy.run_path(str(ROOT / "tools/migrate-lab.py"))
apply = base["apply"]
scope = apply.__globals__
original_separate = scope["separate"]
rewrite_text = scope["rewrite_text"]
scope["PLAN"] = ROOT / "tools/flat-migration.json"


class Attributes(HTMLParser):
    def __init__(self):
        super().__init__()
        self.attrs = {}

    def handle_starttag(self, tag, attrs):
        self.attrs = dict(attrs)


def attributes(raw):
    p = Attributes()
    p.feed("<script " + raw + ">")
    return p.attrs


def is_metadata(body):
    start = re.match(r"\s*(?:// Feature flag|/\* TODO:|/\* Performance budget|var _bm_)", body)
    dynamic = re.search(r"\b(document|window|globalThis|location|fetch|import|eval|setTimeout|addEventListener)\b", body)
    return bool(start and not dynamic)


def separate_flat(text, destination, allow_embedded=True):
    directory = str(Path(destination).parent)
    base_name = Path(destination).stem
    extra = {}
    group = by_directory[directory]

    if allow_embedded:
        def embedded(m):
            content = html.unescape(m[1])
            # Some mirrored script tags lost their closing angle brackets.
            content = re.sub(r"<script\s+src=([^\s>]+)[ \t]*(?=\n|<script)",
                             r"<script src=\1></script>", content, flags=re.I)
            # These embedded modules contain no imports or exports. Defer their
            # classic scripts until the document has been parsed.
            def classic(module):
                body = module[1]
                if re.search(r"\b(import|export)\s", body):
                    raise ValueError("Module imports need a separate conversion")
                return "<script defer>(function () {\n'use strict';\n" + body + "\n})();</script>"
            content = re.sub(r'<script\b[^>]*type=["\']module["\'][^>]*>(.*?)</script>',
                             classic, content, flags=re.I | re.S)
            # Restore local copies of scripts referenced by mirrored filenames.
            def mirrored(m):
                filename = m[1]
                local = ROOT / "assets/js/tensorphys/hs/vendor" / filename
                if not local.is_file():
                    raise ValueError("Missing embedded script: " + filename)
                return 'src="../assets/js/tensorphys/hs/vendor/' + filename + '"'
            content = re.sub(r'src=["\']?_/hs/vendor/([A-Za-z0-9]+\.js)___/script_\.html["\']?',
                             mirrored, content, flags=re.I)
            content = re.sub(r'src=["\']?_https_/cdn\.tailwindcss\.com___/script_\.html["\']?',
                             'src="../assets/js/tensorphys/sim/innolab-assets/tailwind/tailwind.min.js"',
                             content, flags=re.I)
            name = "embedded.html"
            target = directory + "/" + name
            content = rewrite_text(content, group["old"], target, group["files"], True)
            clean, files = separate_flat(content, target, False)
            extra.update(files)
            extra[target] = clean
            return ' src="' + name + '"'
        text = re.sub(r'\ssrcdoc="([^"]*)"', embedded, text, flags=re.I)

    script_pattern = re.compile(r"<script\b([^>]*)>(.*?)</script\s*>", re.I | re.S)
    scripts = list(script_pattern.finditer(text))
    replacements = {}
    metadata = []
    records = []
    metadata_number = 0
    loader = f"data/{base_name}-config-loader.js"

    def flush_metadata():
        nonlocal metadata_number
        if not metadata:
            return
        metadata_number += 1
        filename = f"scripts/{base_name}-metadata-{metadata_number}.js"
        extra[directory + "/" + filename] = "\n;\n".join(s for _, s in metadata) + "\n"
        for i, _ in metadata:
            replacements[i] = ""
        replacements[metadata[-1][0]] = '<script src="' + filename + '"></script>'
        metadata.clear()

    for i, match in enumerate(scripts):
        attrs = attributes(match[1])
        body = match[2]
        if attrs.get("type", "").lower() == "application/json" and not attrs.get("src"):
            n = len(records)
            records.append({"attrs": attrs, "body": body})
            replacements[i] = f'<script src="{loader}" data-config-index="{n}"></script>'
        elif not attrs and is_metadata(body):
            metadata.append((i, body.strip()))
        else:
            flush_metadata()
    flush_metadata()

    if records:
        # Classic local script restores the original JSON data element in place.
        payload = json.dumps(records, ensure_ascii=True, separators=(",", ":"))
        extra[directory + "/" + loader] = """(function () {
  const current = document.currentScript;
  const records = """ + payload + """;
  const record = records[Number(current.dataset.configIndex)];
  const element = document.createElement('script');
  for (const [key, value] of Object.entries(record.attrs)) element.setAttribute(key, value || '');
  element.textContent = record.body;
  current.replaceWith(element);
})();
"""

    for i in range(len(scripts) - 1, -1, -1):
        if i in replacements:
            m = scripts[i]
            text = text[:m.start()] + replacements[i] + text[m.end():]

    # Consolidate style blocks in their original order. Keep imports in their own sheet.
    styles = []
    def collect_style(m):
        if re.search(r"@import\b", m[2], re.I):
            return m[0]
        if not styles:
            styles.append(m[2].strip())
            return '<link rel="stylesheet" href="' + ("style.css" if base_name == "index" else base_name + ".css") + '">'
        styles.append(m[2].strip())
        return ""
    # Protect script bodies from the style matcher.
    protected = []
    def protect(m):
        protected.append(m[0])
        return f"__PHYSIM_SCRIPT_PLACEHOLDER_{len(protected)-1}__"
    text = script_pattern.sub(protect, text)
    text = re.sub(r"<style\b([^>]*)>(.*?)</style\s*>", collect_style, text, flags=re.I | re.S)
    for i, script in enumerate(protected):
        text = text.replace(f"__PHYSIM_SCRIPT_PLACEHOLDER_{i}__", script)
    if styles:
        filename = "style.css" if base_name == "index" else base_name + ".css"
        extra[directory + "/" + filename] = "\n\n".join(styles) + "\n"

    clean, files = original_separate(text, destination)
    if set(extra) & set(files):
        raise ValueError("Generated file name collision in " + destination)
    extra.update(files)
    return clean, extra


scope["separate"] = separate_flat
if __name__ == "__main__":
    apply(int(sys.argv[1]))
