# DigitalOcean release

The public build uses Hugo 0.125.7, Node 20+ and Python 3.10+. It copies
only named sources into a temporary project, checks the demo against the
stored results, verifies internal paths, then exports eleven files. It
does not need the Netlify environment, Docsy, PDF submodule or a token.

## Preview locally

From the repository root, choose a fresh destination.

```sh
python3 deploy/public.py ../review-site
python3 -m http.server 8080 --bind 127.0.0.1 --directory ../review-site
```

The car example searches seven operations from the sample OpenAPI document.
To inspect the 14 hand-written cases, run `node tools/check-catalog.cjs`.
To refresh the report with embedded ClickHouse, install chdb 3.7.2 in an
isolated Python environment, run `python3 tools/report.py > /tmp/catalog-new.json`
and review the difference before replacing `data/catalog.json`.
The deployed page stores no searches and makes no search API calls.

## Publish an approved version

The release branch is separate from the source and has its own history.
Use a clean checkout with the intended GitHub repository as `origin`.
After review, `bash deploy/release.sh --publish` builds and pushes only
`public/` to `portfolio-public`. It never force-pushes or changes `main`.
Treat that push as publication. No other branch should be connected to
this app.

For initial setup, check the active personal team, authorize the
repository and review `deploy/app.yaml` before creating a static app.
The spec watches only the release branch. Test the default hostname,
direct links, the demo, the 404 page and the absence of sample files
before moving a personal domain. Keep Netlify serving existing archive
links. For rollback, release the previous approved source revision.
