# Dan Finn · Documentation engineering

I lead the team that writes DigitalOcean’s product documentation and runs the site.
This repository contains my [Astro portfolio](web/) and an older archive of writing samples built with Hugo and Docsy.

## Selected work

- **[Documentation search](web/src/content/docs/engineering.mdx)**. I built the [Search API](https://github.com/digitalocean-labs/mcp-digitalocean/pull/533) and wrote its [reference](https://docs.digitalocean.com/reference/mcp/documentation-search-api/). A [change to the Go ranking code](https://github.com/digitalocean-labs/mcp-digitalocean/pull/531) put an answer first for 74 of 94 test queries, up from 50.
- **[Cloud networking](web/src/content/docs/writing.mdx)**. Three guides on routing traffic between private networks, using a NAT gateway and creating a virtual machine.
- **[Classic European Cars API](web/)**. A React demo that matches a task to a request in a fictional OpenAPI spec. The same search code runs in the browser and in a [ClickHouse evaluation](tools/catalog.sql).

## Run the portfolio

Use Node.js 24 and pnpm 11.25.0. A regular clone is enough.

```sh
cd web
pnpm install --frozen-lockfile
pnpm dev
```

[GitHub Actions](.github/workflows/portfolio-ci.yml) checks TypeScript, builds the site, validates the exported files, reruns the search evaluation and tests desktop and mobile layouts. See [build and release instructions](deploy/) for local checks and hosting.

The root Hugo project continues to support earlier [Netlify samples](https://danfinn5.netlify.app/docs/). The new build only uses the web directory.
