---
title: Documentation platform
linkTitle: Engineering
kicker: DigitalOcean
type: portfolio
topic: Engineering
featured: true
weight: 10
description: I built the automation platform, search API and AI-readability layer that keep DigitalOcean's docs accurate for developers and their coding agents.
headline: Documentation platform
menu:
  main:
    name: Engineering
    weight: 10
---

A growing share of the developers who read DigitalOcean's docs are AI coding agents — roughly 72,000 AI referral visits over 12 months. An agent won't notice that a pricing table is a month old or that an example is missing a required field. It copies what the page says into someone's project. So the docs need to be correct on the day they're read, and structured so a machine can parse them without guessing.

I set the direction for that shift. I wrote the strategy and the automation roadmap, built the platform the automation runs on, and opened the docs to search, Markdown delivery and outside contributors. The interactive board above replays one query from the public benchmark.

## Search and MCP server

When I searched for "create a kubernetes cluster," the top result was a CLI command reference I hadn't asked for. For a general task, the setup guide should come first. Add `doctl` to the query and the developer is asking for a specific command — then the reference should win.

I changed the ranker to account for the kind of page and the tools named in the query. I stopped counting words like "how" and "to" against a title and penalized results that matched only a fraction of the query.

I compared both versions on the same [94 developer tasks](https://github.com/digitalocean-labs/mcp-digitalocean/pull/531):

- **First result** — 50 correct answers before the change, **74 after**.
- **First three results** — 67 queries with an answer before, **89 after**.

The test set includes 45 tasks written before the ranker existed and 49 added later. Both groups improved. The [pull request](https://github.com/digitalocean-labs/mcp-digitalocean/pull/531) breaks out the groups so you can see the difference.

I added [documentation tools](https://github.com/digitalocean-labs/mcp-digitalocean/pull/295) to DigitalOcean's open-source Model Context Protocol (MCP) server — four read-only tools for finding and reading docs. I built an [HTTP endpoint in Go](https://github.com/digitalocean-labs/mcp-digitalocean/pull/533) so scripts and editor plugins can query the same index with one HTTP request. I wrote the [API reference](https://docs.digitalocean.com/reference/mcp/documentation-search-api/). Both interfaces share the index and ranker, so one change improves both. A teammate took ownership of the rollout.

## AI readability

AI agents were reading the docs but getting HTML meant for browsers. They couldn't reliably find the right page or parse the content.

I led the work that made the docs readable by AI agents. Every page now has a Markdown version, and an agent that requests Markdown at any docs URL gets it. I published discovery files — [AGENTS.md](https://docs.digitalocean.com/AGENTS.md), skill.md, an MCP server card and an API catalog — that point agents to the right entry points.

I [expanded the search index](https://github.com/digitalocean-labs/mcp-digitalocean/pull/511) from **319 to 4,579 searchable pages** and from 12 to 218 support articles. I split the docs into smaller Markdown bundles so agents can read one product's docs at a time. In December the docs scored **99 on the AFDocs, Fern and Mintlify** agent-readiness scanners, ahead of AWS and Google Cloud on all three.

I shipped [get-started.md](https://docs.digitalocean.com/get-started.md), a setup playbook that hands developers to their coding agent, and worked with the CLI team to add a prompt that points new users to it after sign-in.

I wrote a research report analyzing how ChatGPT, Gemini and Claude.ai consume docs differently than coding assistants. The core finding: consumer AI products answer from months-old training data and aggressively cache content, while coding assistants (Claude Code, Cursor, Windsurf) fetch live via RAG. That distinction shaped the team's approach to cache headers, release notes chunking and behavioral directives in llms.txt.

## Automation

The docs site had no automation. Every change was hand-written, and writers checked facts manually.

I built the team's Go automation service from scratch — the service itself, its CI/CD pipeline, secrets handling and first scheduled jobs. I was the sole author through June 2026. I wrote the 2026 automation roadmap it runs against. Teammates later extended the service to check published facts against live product data, refresh pricing every hour and draft the docs for new AI model launches.

I built a Slack drafting agent that turns a one-line request into a docs pull request for a writer to review. It runs on DigitalOcean's own inference platform, with guardrails on paths, daily runs and diff size.

## Opening docs to contributors

Only writers could change the docs. Engineers and product managers filed tickets and waited.

I opened docs contribution to product and engineering teams by adding agent guidance to the repository for Cursor and Claude Code users and a Slack command for small fixes. **75 people joined the contributor program and 15 outside contributors shipped changes in the first month.**

## Operational ownership

When I took responsibility for docs.digitalocean.com, I found no working uptime monitoring. I set up monitoring and wrote the escalation procedures and recovery playbook with Cloud Operations. I used Snowflake to measure the time from signup to a developer's first successful API call.

I also designed an agentic migration pipeline to update roughly 1,000 pages for a major UI overhaul — four bounded agent roles (navigator, writer, reviewer, PR agent), confidence-tiered routing and a build order that prototyped on 10 pages before scaling. The pipeline uses YAML flow specs per page and Playwright to capture the new UI state.
