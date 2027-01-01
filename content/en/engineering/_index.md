---
title: Documentation platform
linkTitle: Engineering
kicker: DigitalOcean
type: portfolio
topic: Engineering
featured: true
weight: 10
description: I built the automation platform and search API that keep DigitalOcean's docs accurate for developers and their AI coding agents.
headline: Documentation platform
menu:
  main:
    name: Engineering
    weight: 10
---

A growing share of the developers who read DigitalOcean's docs are AI coding agents. An agent won't notice that a pricing table is a month old or that an example is missing a required field. It copies what the page says into someone's project. So the docs need to be correct on the day they're read, and structured so a machine can parse them without guessing.

I set the direction for that shift. I wrote the strategy and the automation roadmap, built the platform the automation runs on, and opened the docs to search, Markdown delivery and outside contributors. My team built features on top of it, and writers on the team are growing into documentation platform engineers who ship Go services and run LLM evaluations alongside the writing.

## Automation

**Problem.** The docs site had no automation. Every change was hand-written, and writers checked facts manually.

**What I built.** I built the team's Go automation service from scratch — the service itself, its CI/CD pipeline, secrets handling and first scheduled jobs. I was the sole author through June 2026. I wrote the 2026 automation roadmap it runs against. Teammates later extended the service to check published facts against live product data, refresh pricing every hour and draft the docs for new AI model launches.

I also built a Slack drafting agent that turns a one-line request into a docs pull request for a writer to review. It runs on DigitalOcean's own inference platform, with guardrails on paths, daily runs and diff size.

## AI readability

**Problem.** AI agents were reading the docs but getting HTML meant for browsers. They couldn't reliably find the right page or parse the content.

**What I built.** I led the work that made the docs readable by AI agents. Every page now has a Markdown version, and an agent that requests Markdown at any docs URL gets it. I published discovery files — [AGENTS.md](https://docs.digitalocean.com/AGENTS.md), skill.md, an MCP server card and an API catalog — that point agents to the right entry points.

In December the docs scored **99 on the AFDocs, Fern and Mintlify** agent-readiness scanners, ahead of AWS and Google Cloud on all three.

I shipped [get-started.md](https://docs.digitalocean.com/get-started.md), a setup playbook that hands developers to their coding agent, and worked with the CLI team to add a prompt that points new users to it after sign-in.

## Opening docs to contributors

**Problem.** Only writers could change the docs. Engineers and product managers filed tickets and waited.

**What I built.** I opened docs contribution to product and engineering teams by adding agent guidance to the repository for Cursor and Claude Code users and a Slack command for small fixes. About 75 people joined the contributor program and 15 outside contributors shipped changes in the first month.

## Search and MCP server

**Problem.** Developers couldn't search the docs from a script. The only way to find a page was the browser search box.

**What I built.** I added [documentation tools](https://github.com/digitalocean-labs/mcp-digitalocean/pull/295) to DigitalOcean's open-source Model Context Protocol (MCP) server, then built an [HTTP endpoint](https://github.com/digitalocean-labs/mcp-digitalocean/pull/533) for the same search and wrote the [API reference](https://docs.digitalocean.com/reference/mcp/documentation-search-api/). The API is plain HTTPS — no account or token needed.

I changed how search ranks guides and reference pages. The core idea: match the developer's task, not just the API surface text. For example, "create a Kubernetes cluster" should lead to a setup guide. Adding `doctl` tells us the developer wants the command reference. The first result answered **74 of 94 test queries**, up from 50. [See the benchmark on GitHub](https://github.com/digitalocean-labs/mcp-digitalocean/pull/531).

The same principle drives the search in my [API demo](/cars/). Try the demo to see how enriched task vocabulary finds the right operation where the API surface alone fails.
