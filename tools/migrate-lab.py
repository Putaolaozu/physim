"""Migrate numeric lab pages in batches. Run plan once, then apply a tested batch."""
import argparse
import html
import json
import posixpath as pp
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / "tools/lab-migration.json"
BATCH_SIZE = 15
ASSET_TYPES = {"js": "js", "css": "css", "images": "images", "audio": "audio",
               "data": "data", "fonts": "fonts"}


def relative(target, source):
    return pp.relpath(target, pp.dirname(source) or ".")


def make_plan():
    names = dict(line.split() for line in (ROOT / "tools/lab-names.tsv").read_text().splitlines() if line)
    groups = []
    for page in sorted((ROOT / "lab").rglob("index.html"),
                       key=lambda p: tuple(map(int, p.parent.relative_to(ROOT / "lab").parts))):
        old = page.parent.relative_to(ROOT / "lab").as_posix()
        slug = names[page.parent.name]
        destination = "experiments/" + slug
        files = {}
        for p in sorted(page.parent.iterdir()):
            if p.is_file() and not p.name.startswith("."):
                target = "index.html" if p.name == "index.html" else "history-" + p.name
                files[p.relative_to(ROOT).as_posix()] = destination + "/" + target
        for kind, folder in ASSET_TYPES.items():
            source = ROOT / "assets" / kind / "tensorphys/lab" / old
            if not source.is_dir():
                continue
            for p in sorted(source.rglob("*")):
                if not p.is_file() or p.name.startswith("."):
                    continue
                if kind == "js" and p.relative_to(source).as_posix() == "index.js":
                    target = "main.js"
                elif kind == "css" and p.relative_to(source).as_posix() == "style.css":
                    target = "style.css"
                else:
                    target = folder + "/" + p.relative_to(source).as_posix()
                files[p.relative_to(ROOT).as_posix()] = destination + "/" + target
        groups.append({"old": "lab/" + old + "/index.html", "new": destination + "/index.html",
                       "files": files, "batch": len(groups) // BATCH_SIZE + 1})
    if len(groups) != len(names):
        raise ValueError("Name list and page count differ")
    targets = [v for g in groups for v in g["files"].values()]
    if len(targets) != len(set(targets)):
        raise ValueError("Duplicate destination")
    PLAN.write_text(json.dumps(groups, ensure_ascii=False, indent=2) + "\n")


def resolve(value, source):
    if not value or value.startswith(("#", "/", "//")) or re.match(r"^[a-z][a-z0-9+.-]*:", value, re.I):
        return None
    path = re.split(r"[?#]", value, maxsplit=1)[0]
    if not path:
        return None
    return pp.normpath(pp.join(pp.dirname(source), path)), value[len(path):]


def rewrite_url(value, old, new, mapping, moved):
    resolved = resolve(value, old)
    if not resolved:
        return value
    target, suffix = resolved
    if target in mapping:
        target = mapping[target]
    elif not moved:
        return value
    return relative(target, new) + suffix


ATTR = re.compile(r"""(?P<prefix>\b(?:src|href|poster|data-src|data-href)\s*=\s*)(?P<q>["'])(?P<url>.*?)(?P=q)""", re.I | re.S)
CSS_URL = re.compile(r"""(?P<pre>url\(\s*)(?P<q>["']?)(?P<url>[^)'"]+?)(?P=q)(?P<post>\s*\))""", re.I)
JS_URL = re.compile(r"""(?P<q>["'])(?P<url>\.{1,2}/[^"'\s<>]+\.(?:png|jpe?g|gif|svg|webp|mp3|wav|json|js|css|html)(?:[?#][^"']*)?)(?P=q)""", re.I)


def rewrite_js(text, old, new, mapping):
    return JS_URL.sub(lambda m: m["q"] +
                      rewrite_url(m["url"], old, new, mapping, True) + m["q"], text)


def rewrite_text(text, old, new, mapping, moved):
    def markup(part):
        part = ATTR.sub(lambda m: m["prefix"] + m["q"] +
                        rewrite_url(m["url"], old, new, mapping, moved) + m["q"], part)
        return CSS_URL.sub(lambda m: m["pre"] + m["q"] +
                           rewrite_url(m["url"], old, new, mapping, moved) + m["q"] + m["post"], part)

    # Keep script bodies separate so paths are only rebased once.
    parts = re.split(r"(<script\b[^>]*>.*?</script\s*>)", text, flags=re.I | re.S)
    for i, part in enumerate(parts):
        if i % 2:
            match = re.match(r"(<script\b[^>]*>)(.*?)(</script\s*>)", part, re.I | re.S)
            head = markup(match[1])
            body = rewrite_js(match[2], old, new, mapping) if moved else match[2]
            parts[i] = head + body + match[3]
        else:
            parts[i] = markup(part)
    return "".join(parts)


def add_class(tag, name):
    m = re.search(r"""\bclass\s*=\s*(["'])(.*?)\1""", tag, re.I | re.S)
    if m:
        return tag[:m.end(2)] + " " + name + tag[m.end(2):]
    return re.sub(r"\s*(/?>)$", lambda m: ' class="' + name + '"' + m[1], tag)


def separate(text, destination):
    """Keep classic script order. Extract static styles and event attributes."""
    out = {}
    base = pp.basename(destination).removesuffix(".html")
    directory = pp.dirname(destination)
    counts = {"script": 0, "style": 0, "attr": 0, "event": 0}
    style_rules, handlers = [], []
    ui_url = relative("assets/js/experiment-ui.js", destination)
    ui_loaded = False

    def script(m):
        nonlocal ui_loaded
        attrs, body = m[1], m[2]
        if re.search(r"\bsrc\s*=", attrs, re.I):
            return m[0]
        if re.search(r"\btype\s*=", attrs, re.I):
            raise ValueError("Non-classic inline script in " + destination)
        if "window.a7s" in body and len(body) < 400:
            ui_loaded = True
            return '<script src="' + ui_url + '"></script>'
        counts["script"] += 1
        name = f"{base}-inline-{counts['script']}.js"
        out[pp.join(directory, name)] = body.strip() + "\n"
        return "<script" + attrs + ' src="' + name + '"></script>'

    text = re.sub(r"<script\b([^>]*)>(.*?)</script\s*>", script, text, flags=re.I | re.S)

    def style(m):
        counts["style"] += 1
        name = f"{base}-style-{counts['style']}.css"
        out[pp.join(directory, name)] = m[2].strip() + "\n"
        media = re.search(r"""\bmedia\s*=\s*(["'])(.*?)\1""", m[1], re.I | re.S)
        return '<link rel="stylesheet" href="' + name + '"' + ((' media="' + media[2] + '"') if media else "") + ">"

    text = re.sub(r"<style\b([^>]*)>(.*?)</style\s*>", style, text, flags=re.I | re.S)
    attr_pattern = re.compile(r"""\s(style|on[a-z]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""", re.I | re.S)

    def tag(m):
        raw = m[0]
        events = []
        def attr(a):
            key = a[1].lower()
            value = html.unescape(next(v for v in a.groups()[1:] if v is not None))
            if key == "style":
                counts["attr"] += 1
                cls = f"physim-inline-{counts['attr']}"
                style_rules.append(":not(#_physim_inline_):not(#_physim_inline_)." + cls + " {" + value + "}")
                nonlocal raw
                return ""
            events.append((key[2:], value))
            return ""
        styles = [a for a in attr_pattern.finditer(raw) if a[1].lower() == "style"]
        raw = attr_pattern.sub(attr, raw)
        if styles:
            raw = add_class(raw, f"physim-inline-{counts['attr']}")
        if events:
            if re.search(r"""\bid\s*=\s*["']tp-fs-btn["']""", raw) and all(e[0] == "click" for e in events):
                nonlocal ui_loaded
                if not ui_loaded:
                    handlers.append(("fullscreen-ui", "", ""))
                # Shared UI script binds the fullscreen button.
            else:
                counts["event"] += 1
                key = f"e{counts['event']}"
                raw = re.sub(r"\s*(/?>)$", lambda x: ' data-physim-events="' + key + '"' + x[1], raw)
                for event, code in events:
                    handlers.append((key, event, code))
        return raw

    text = re.sub(r"<[A-Za-z][^<>]*>", tag, text, flags=re.S)
    if any(h[0] == "fullscreen-ui" for h in handlers):
        handlers = [h for h in handlers if h[0] != "fullscreen-ui"]
        text = text.replace("</body>", '<script src="' + ui_url + '"></script>\n</body>', 1)
    if style_rules:
        name = base + "-attributes.css"
        out[pp.join(directory, name)] = "\n".join(style_rules) + "\n"
        link = '<link rel="stylesheet" href="' + name + '">\n'
        text = text.replace("</head>", link + "</head>", 1)
    if handlers:
        lines = ["// Bind the page's former HTML event attributes."]
        for key, event, code in handlers:
            lines.append("document.querySelector('[data-physim-events=\"" + key + "\"]').addEventListener(" +
                         json.dumps(event) + ", function (event) {\n" +
                         "  const result = (function (event) {\n" + code +
                         "\n  }).call(this, event);\n  if (result === false) event.preventDefault();\n});")
        name = base + "-events.js"
        out[pp.join(directory, name)] = "\n".join(lines) + "\n"
        text = text.replace("</body>", '<script src="' + name + '"></script>\n</body>', 1)
    return text, out


def apply(batch):
    groups = json.loads(PLAN.read_text())
    selected = [g for g in groups if g["batch"] == batch]
    if not selected:
        raise ValueError("Unknown batch")
    mapping = {old: new for g in selected for old, new in g["files"].items()}
    for old, new in mapping.items():
        if not (ROOT / old).is_file() or (ROOT / new).exists():
            raise ValueError("Missing source or existing destination: " + old + " -> " + new)
    pending = {}
    for old, new in mapping.items():
        p = ROOT / old
        if p.suffix.lower() == ".html":
            text = rewrite_text(p.read_text(), old, new, mapping, True)
            text, extra = separate(text, new)
            pending[new] = text.encode()
            pending.update({k: v.encode() for k, v in extra.items()})
        elif p.suffix.lower() == ".css":
            pending[new] = rewrite_text(p.read_text(), old, new, mapping, True).encode()
        elif p.suffix.lower() == ".js":
            # Browser resource URLs in classic scripts are resolved against the page.
            group = next(g for g in selected if old in g["files"])
            pending[new] = rewrite_js(p.read_text(), group["old"], group["new"], mapping).encode()
        else:
            pending[new] = p.read_bytes()

    # Update inbound links throughout the site, including the catalog.
    for folder in ("lab", "hs", "sim", "experiments", "."):
        paths = (ROOT / folder).glob("*.html") if folder == "." else (ROOT / folder).rglob("*.html")
        for p in paths:
            old = p.relative_to(ROOT).as_posix()
            if old in mapping:
                continue
            text = p.read_text()
            updated = rewrite_text(text, old, old, mapping, False)
            if updated != text:
                pending[old] = updated.encode()

    for name, data in pending.items():
        p = ROOT / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
    for old in mapping:
        (ROOT / old).unlink()
    print(f"Batch {batch}: {len(selected)} experiments, {len(mapping)} moved files, {len(pending)} written files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["plan", "apply"])
    parser.add_argument("batch", type=int, nargs="?")
    args = parser.parse_args()
    if args.action == "plan":
        if PLAN.exists():
            raise SystemExit("Plan already exists")
        make_plan()
    else:
        apply(args.batch)
