---
title: Documentation Search API
linkTitle: Engineering
kicker: DigitalOcean · Open source
type: portfolio
topic: Engineering
featured: true
weight: 10
description: I built a search API for developers and added documentation tools to DigitalOcean’s open-source MCP server.
menu:
  main:
    name: Engineering
    weight: 10
---

I built a way for developers to search DigitalOcean’s documentation from a script, using a single HTTP request.

## Code and documentation

I added [documentation tools](https://github.com/digitalocean-labs/mcp-digitalocean/pull/295) to DigitalOcean’s open-source Model Context Protocol (MCP) server. I then built an [HTTP endpoint](https://github.com/digitalocean-labs/mcp-digitalocean/pull/533) for the same search and wrote the [API reference](https://docs.digitalocean.com/reference/mcp/documentation-search-api/).

## Search quality

I changed how search ranks guides and reference pages. For example, “create a Kubernetes cluster” should lead to a setup guide. Adding `doctl` tells us the developer wants the command reference.

The first result answered **74 of 94 test queries**, up from 50. [See the benchmark on GitHub](https://github.com/digitalocean-labs/mcp-digitalocean/pull/531).
