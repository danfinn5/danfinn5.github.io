"""Build, validate and export only the standalone Astro portfolio."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
PAGES = ("index.html", "about/index.html", "writing/index.html", "engineering/index.html",
         "cars/index.html", "resume/index.html", "404.html")
PHONE = re.compile(r"tel:|(?<!\w)(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b", re.I)


class Links(HTMLParser):
    def __init__(self, directory):
        super().__init__()
        self.directory = directory

    def handle_starttag(self, tag, attrs):
        for key, url in attrs:
            if key not in ("src", "href", "component-url", "renderer-url"):
                continue
            parts = urlsplit(url)
            if parts.scheme in ("https", "mailto") or url.startswith("#"):
                continue
            if not url.startswith("/") or parts.netloc or ".." in parts.path.split("/"):
                raise ValueError("Expected a root-relative link: " + url)
            path = parts.path[1:] + ("index.html" if parts.path.endswith("/") else "")
            if not (self.directory / path).is_file():
                raise ValueError("Unknown link: " + url)


def fingerprint(directory):
    """Identify the exact public paths and bytes that were tested."""
    hashes = [(file.relative_to(directory).as_posix(), hashlib.sha256(file.read_bytes()).hexdigest())
              for file in sorted(directory.rglob("*")) if file.is_file()]
    return hashlib.sha256(json.dumps(hashes, separators=(",", ":")).encode()).hexdigest()


def build(destination, expected=None):
    if destination.exists():
        raise FileExistsError("Use a fresh output directory.")
    subprocess.run(["pnpm", "run", "build"], cwd=WEB, check=True)
    out = WEB / "dist"
    for file in ("resume/index.html", "resume/index.md"):
        if PHONE.search((out / file).read_text()):
            raise ValueError(f"Check {file} for a private phone number")
    for page in PAGES:
        links = Links(out)
        links.feed((out / page).read_text())
        links.close()
    if expected is not None and fingerprint(out) != expected:
        raise ValueError("This build differs from the reviewed candidate")
    shutil.copytree(out, destination)


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        raise SystemExit("Usage: python3 deploy/public.py NEW_DIRECTORY [APPROVED_SHA256]")
    build(Path(sys.argv[1]), sys.argv[2] if len(sys.argv) == 3 else None)
