# Dan Finn · Documentation engineering

I built this site with Astro, TypeScript and Cloudflare Nimbus. The writing samples are MDX pages. Each one has a Markdown version, and Nimbus builds an index at `/llms.txt`. The only page that loads React is the API explorer.

- [How I changed search ranking](src/content/docs/engineering.mdx) · [Go implementation and benchmark](https://github.com/digitalocean-labs/mcp-digitalocean/pull/531)
- [Cloud networking guides and API documentation](src/content/docs/writing.mdx)
- [Experience](src/content/docs/about.mdx)
- [Résumé](src/content/docs/resume.mdx) · [Print the PDF and check the downloads](../deploy/#update-the-résumé)

## Try the API explorer

With Node 24 and pnpm 11.25.0, run these commands from this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the demo](http://localhost:4321/cars/) and select **Add a second car**. The request uses PUT. It includes the original car because the operation replaces the collection. Clear the search box to browse all seven operations. Everything runs locally.

## Test the search

The [React component](src/components/Catalog.tsx) and [test cases](tests/check-catalog.ts) import the same [TypeScript search code](src/lib/catalog.ts). Run `pnpm test:catalog` to see what each version ranked first.

| Search fields | Intended request ranked first |
| --- | --- |
| Method, path and OpenAPI summary | 4 of 14 |
| Same fields plus task names and keywords | 13 of 14 |

“Change the cars in my garage” still misses. The word “garage” matches several operations and “change” carries no weight in the index. These are hand-written checks for a small demo. They measure how the example behaves on those tasks.

[Embedded ClickHouse](../tools/report.py) scores the results with [one SQL query](../tools/catalog.sql). The [CI job](../.github/workflows/portfolio-ci.yml) fails if the computed report disagrees with the scores shown on the page. It also runs `pnpm check`, builds the static site and tests the interactive controls in Chromium at 390 and 1280 pixels.

See [build and release instructions](../deploy/) for the full test suite.
