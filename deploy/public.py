"""Build the small, public portfolio in an isolated Hugo project."""
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ("portfolio/site.css", "portfolio/layers.svg", "portfolio/mark.svg",
          "portfolio/catalog.js", "DANFINN5-EuroClassics-1.0.0-resolved.json")
PAGES = ("index.html", "about/index.html", "writing/index.html", "engineering/index.html",
         "cars/index.html", "404.html")
INPUTS = (
    "content/en/_index.md", "content/en/engineering/_index.md", "content/en/writing.md",
    "content/en/about/index.md", "content/en/cars.md", "layouts/home.html",
    "layouts/portfolio/list.html", "layouts/portfolio/single.html",
    "layouts/partials/portfolio.html", "layouts/partials/portfolio-index.html",
    "layouts/partials/catalog-search.html", "data/catalog.json",
    *("static/" + name for name in ASSETS),
)


class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, url in attrs:
            if key not in ("src", "href"):
                continue
            parts = urlsplit(url)
            if parts.scheme in ("https", "mailto") or url.startswith("#"):
                continue
            if not url.startswith("/") or parts.netloc:
                raise ValueError("Expected a root-relative link: " + url)
            path = parts.path[1:] + ("index.html" if parts.path.endswith("/") else "")
            if path not in PAGES + ASSETS:
                raise ValueError("Unknown link: " + url)


def check_demo():
    rows = subprocess.check_output(["node", ROOT / "tools/check-catalog.cjs"], text=True)
    cases = [json.loads(line) for line in rows.splitlines()]
    expected = dict(tasks=len(cases),
                    baseline=sum(c["standard"] == c["expected"] for c in cases),
                    enriched=sum(c["expanded"] == c["expected"] for c in cases),
                    misses=[c["query"] for c in cases if c["expanded"] != c["expected"]])
    if expected != json.loads((ROOT / "data/catalog.json").read_text()):
        raise ValueError("Stale demo evaluation. Run python tools/report.py and review the changes.")


def fingerprint(directory):
    """Identify the exact public paths and bytes that were tested."""
    hashes = [(file.relative_to(directory).as_posix(), hashlib.sha256(file.read_bytes()).hexdigest())
              for file in sorted(directory.rglob("*")) if file.is_file()]
    return hashlib.sha256(json.dumps(hashes, separators=(",", ":")).encode()).hexdigest()


def build(destination, expected=None):
    if destination.exists():
        raise FileExistsError("Use a fresh output directory. Never reuse the Netlify output.")
    check_demo()
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        for name in INPUTS:
            src = ROOT / name
            if src.resolve() != src or not src.is_file():
                raise ValueError("Missing file or symlink: " + name)
            (work / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, work / name)
        shutil.copyfile(ROOT / "deploy/404.html", work / "layouts/404.html")
        shutil.copyfile(ROOT / "deploy/hugo.toml", work / "hugo.toml")
        subprocess.run(["hugo", "--source", str(work)], check=True)
        out = work / "public"
        paths = {str(p.relative_to(out)) for p in out.rglob("*") if not p.is_dir()}
        unexpected = paths.symmetric_difference(PAGES + ASSETS)
        if unexpected:
            raise ValueError(f"Public file list changed: {unexpected}")
        for name in paths:
            file = out / name
            if file.is_symlink():
                raise ValueError(name)
            text = file.read_text()
            if any(k in text.lower() for k in ("basic-auth:", "/pdfs/", "/samples/", "/writing_samples/")):
                raise ValueError("Private sample reference in " + name)
            if name.endswith(".html"):
                Links().feed(text)
        if expected is not None and fingerprint(out) != expected:
            raise ValueError("This build differs from the reviewed candidate")
        shutil.copytree(out, destination)


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        raise SystemExit("Usage: python3 deploy/public.py NEW_DIRECTORY [APPROVED_SHA256]")
    build(Path(sys.argv[1]), sys.argv[2] if len(sys.argv) == 3 else None)
