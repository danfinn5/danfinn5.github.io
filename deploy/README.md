# Build and review

The standalone project is in `web/`. Its inputs are independent of the legacy Hugo site and its submodules. Use Node 24, pnpm 11.25.0 and Python 3.12. From the repository root, choose a fresh output directory.

```sh
(cd web && pnpm install --frozen-lockfile && pnpm run check)
python3 -m venv ../portfolio-tests
source ../portfolio-tests/bin/activate
python -m pip install -r deploy/requirements.txt
python -m playwright install --with-deps --only-shell chromium
python deploy/verify.py ../review-site
python -m http.server 8080 --bind 127.0.0.1 --directory ../review-site
```

GitHub Actions runs the checks on pushes and pull requests to `portfolio-refresh` and `main`. The workflow has read-only repository permissions and does not deploy. Review the exact files locally and keep the SHA-256 in the run summary. Rebuilds with a different digest require fresh review.

The test reruns the search queries against the demo’s index. To review a scoring change, run `python tools/report.py > ../catalog-new.json` and compare it with `web/src/data/catalog.json`. Build checks reject unknown output paths and private sample references.

## Update the résumé

Edit [resume.mdx](../web/src/content/docs/resume.mdx). The site renders that file as HTML and Markdown. Keep the body in plain Markdown and omit private contact details.

After installing the dependencies above, run these commands from the repository root.

```sh
python deploy/resume.py
python deploy/verify.py ../review-resume
```

The first command prints the page in Chromium. Review [the PDF](../web/public/resume/Daniel-Finn-Resume.pdf) and commit it with the source. CI downloads both formats, compares the Markdown with the source and checks the PDF’s page count, reading order and links. Keeping the reviewed PDF in Git lets the hosting provider build the site without a browser.

## Vercel

Use a standalone personal Hobby project. Keep it disconnected from Git during private review. Vercel treats the first deployment as a production deployment. Before uploading anything, confirm the Hobby team and enable Vercel Authentication for **All Deployments** with no access exceptions or shared links. The CLI supports creating and protecting the empty project separately.

```sh
vercel project create dan-finn-portfolio-stage
vercel project protection enable dan-finn-portfolio-stage --vercel-authentication --deployment-type all
vercel project protection status dan-finn-portfolio-stage --json
```

After verifying access, link only the `web/` directory to that project and run `vercel deploy` from there. The local [configuration](../web/vercel.json) disables automatic Git deployments. Confirm signed-out requests cannot read HTML, Markdown or static files. Leave domains and the existing Netlify site alone until publication is approved.

The default build emits portable links without a public hostname. Set `SITE_ORIGIN` to an approved HTTPS origin without a trailing slash for canonical sitemaps and discovery files. Rebuild and test before releasing.

## Optional DigitalOcean static hosting

These commands push public files. Neither target is suitable for a private review.
From a clean checkout with dependencies installed, use only the command for the approved destination and supply the reviewed digest in `APPROVED_SHA256`.

| Destination | Command | App Platform spec |
| --- | --- | --- |
| Public staging | `bash deploy/release.sh --stage-public "$APPROVED_SHA256"` | `staging.yaml` watches `portfolio-staging`, manual deploy |
| Production | `bash deploy/release.sh --publish "$APPROVED_SHA256"` | `app.yaml` watches `portfolio-public`, auto deploy |

The release script verifies the digest and pushes only the static output under `public/`. Create the corresponding app only after its release branch exists. To roll back, check out the last approved source revision, reinstall locked dependencies and repeat the release with its verified digest.
