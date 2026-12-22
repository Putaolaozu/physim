"""Compare final browser runs with the per-batch pre-migration records."""
import json
import runpy
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPORTS = ROOT / "tools/reports"
compare = runpy.run_path(str(ROOT / "tools/check-lab-batch.py"))["compare"]


def read(path):
    return json.loads(path.read_text())


summary = {}
limitations = []
for kind in ("lab", "flat"):
    before = [r for p in sorted(REPORTS.glob(kind + "-??-browser-before.json"))
              for r in read(p)["results"]]
    final = read(REPORTS / (kind + "-final-browser.json"))["results"]
    before_by_old = {r["old"]: r for r in before}
    for r in read(REPORTS / "recheck-before.json")["results"]:
        if r["old"] in before_by_old:
            before_by_old[r["old"]] = r
    before = [before_by_old[r["old"]] for r in before]
    by_old = {r["old"]: r for r in final}
    for report in ("recheck-after.json", "three-lab-after.json", "three-flat-after.json",
                   "glow-lab-after.json", "marching-lab-after.json", "p5-flat-after.json"):
        for r in read(REPORTS / report)["results"]:
            if r["old"] in by_old:
                by_old[r["old"]] = r
    after = [by_old[r["old"]] for r in before]
    # Vendor files retained their relative layout beneath assets/vendor.
    for row in after:
        for issue in row["issues"]:
            for key in ("url", "detail"):
                if isinstance(issue.get(key), str):
                    issue[key] = issue[key].replace("assets/vendor/", "assets/")
    failures = compare(before, after, browser=True)
    # Repaired runtimes deliberately add canvases and controls. Record these
    # separately so the structural comparison remains useful.
    repaired = {r["next"] for report in ("three-lab-after.json", "three-flat-after.json",
                "glow-lab-after.json", "marching-lab-after.json", "p5-flat-after.json")
                for r in read(REPORTS / report)["results"]}
    improvements = [f for f in failures if f.get("page") in repaired
                    and not f.get("new_issues") and f.get("changed")
                    and set(f["changed"]) <= {"canvas", "svg", "buttons", "inputs"}
                    and not f.get("interaction", "").startswith("error")]
    failures = [f for f in failures if f not in improvements]
    summary[kind] = {"pages": len(after), "regressions": failures,
                     "intentional_rendering_changes": improvements}
    for row in after:
        if row.get("status") == "unavailable" or any(
                i["type"] == "Runtime.exceptionThrown" for i in row["issues"]):
            limitations.append({"page": row["next"], "status": row.get("status", "loaded"),
                                "exceptions": [i.get("detail") for i in row["issues"]
                                               if i["type"] == "Runtime.exceptionThrown"]})
summary["pages_with_unavailable_or_runtime_errors"] = len(limitations)
(REPORTS / "offline-limitations.json").write_text(
    json.dumps(limitations, ensure_ascii=False, indent=2) + "\n")
(REPORTS / "final-comparison.json").write_text(
    json.dumps(summary, ensure_ascii=False, indent=2) + "\n")
for kind in ("lab", "flat"):
    print(kind, "pages", summary[kind]["pages"], "regressions", len(summary[kind]["regressions"]))
print("Pages with unavailable navigation or runtime errors:", len(limitations))
raise SystemExit(any(summary[k]["regressions"] for k in ("lab", "flat")))
