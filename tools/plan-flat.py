"""Create the fixed migration plan for the original flat page directories."""
import json
import re
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / "tools/flat-migration.json"
if out.exists():
    raise SystemExit("Plan already exists")
hs = dict(line.split() for line in (root / "tools/hs-names.tsv").read_text().splitlines() if line)
pages = list((root / "sim").glob("*.html")) + list((root / "hs").glob("*.html"))
assert set(hs) == {p.stem for p in pages if p.parent.name == "hs"}
used = {p.name for p in (root / "experiments").iterdir() if p.is_dir()}
references = defaultdict(set)
for p in pages:
    for match in re.finditer(r'\.\./(assets/[^"\'\s<>?#()]+)', p.read_text()):
        asset = match[1]
        if (root / asset).is_file():
            references[asset].add(p)

groups = []
for p in sorted(pages, key=lambda p: (p.parent.name != "sim", p.stat().st_size, p.name)):
    if p.parent.name == "hs":
        slug = hs[p.stem]
    else:
        slug = re.sub(r"^(anim-|innolab-)", "", p.stem)
        slug = slug.replace("ggb-runner", "geogebra-offline-notice-")
    if slug in used:
        slug += "-simulation"
    while slug in used:
        slug += "-interactive"
    used.add(slug)
    dest = "experiments/" + slug
    files = {p.relative_to(root).as_posix(): dest + "/index.html"}
    for asset, owners in references.items():
        if owners != {p}:
            continue
        path = Path(asset)
        if "/vendor/" in asset or "/innolab-assets/" in asset:
            continue
        if not re.match(r"assets/(images|audio|data)/tensorphys/(hs|sim)/assets/", asset):
            continue
        folder = {"images": "images", "audio": "audio", "data": "data"}[path.parts[1]]
        files[asset] = dest + "/" + folder + "/" + path.name
    groups.append({"old": p.relative_to(root).as_posix(), "new": dest + "/index.html",
                   "files": files, "batch": len(groups) // 12 + 1})
targets = [v for g in groups for v in g["files"].values()]
assert len(targets) == len(set(targets))
out.write_text(json.dumps(groups, ensure_ascii=False, indent=2) + "\n")
print(len(groups), "pages in", groups[-1]["batch"], "batches")
