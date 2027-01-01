# Portfolio builds and releases

The portfolio uses Hugo 0.125.7 Extended with its own templates. The build
copies an explicit list of inputs into a fresh project and exports eleven
files. It requires no Netlify environment, Docsy theme, submodules or tokens.

## Test and review privately

Use Node 24, Python 3.12 and Hugo on your PATH. From the repository root,
choose a fresh destination for each build.

```sh
python3 -m venv ../portfolio-tests
source ../portfolio-tests/bin/activate
python -m pip install -r deploy/requirements.txt
python -m playwright install --with-deps --only-shell chromium
python deploy/verify.py ../review-site
python -m http.server 8080 --bind 127.0.0.1 --directory ../review-site
```

Review http://127.0.0.1:8080/ and keep the SHA-256 printed by the verifier.
For a private snapshot, copy only the verified output into an access-controlled
preview. The source repository is public. Keep confidential material out of
source, logs and commits.

GitHub Actions runs the same checks on pushes and pull requests to
`portfolio-refresh` and `main`. It compares the search report with embedded
ClickHouse, validates the file list and local links, and tests the pages and
interactive example in Chromium at two widths. It prints the digest in the
run summary. CI does not publish a preview or deploy a site.

The demo searches seven operations in a fictional OpenAPI document locally.
Run `node tools/check-catalog.cjs` to inspect the 14 hand-written cases.
If the scoring changes, run `python tools/report.py > ../catalog-new.json`
and review the difference before updating `data/catalog.json`.

## Optional DigitalOcean App Platform setup

Both branches below are public. Creating either app also gives it a public
hostname. Leave them uncreated while review is private. Disabling automatic
deploys does not restrict access.

After approval, start from a clean checkout of the tested source commit.
Check the origin URL, select the personal DigitalOcean team, and authorize
the repository. Use only the command for the approved destination. Paste
the digest of the reviewed build into `APPROVED_SHA256` first.

| Destination | Release command | App spec | Future deployments |
| --- | --- | --- | --- |
| Public staging | `bash deploy/release.sh --stage-public "$APPROVED_SHA256"` | `deploy/staging.yaml` | Manually deploy the new `portfolio-staging` revision |
| Production | `bash deploy/release.sh --publish "$APPROVED_SHA256"` | `deploy/app.yaml` | Automatically deploy each push to `portfolio-public` |

The script rebuilds, rejects different output and pushes only `public/`
to the selected branch. It never force-pushes or changes the source branch.
For the first release, create the static app from its spec after its branch
exists. Check the default hostname, direct links, demo, 404 handling and
absence of private samples before moving a domain. Retain Netlify for
existing archive links. To roll back, check out a known good revision and
repeat the release with its verified digest.
