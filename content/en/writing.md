---
title: Technical writing
headline: Cloud networking guides
kicker: Selected samples
type: portfolio
topic: Writing
featured: true
weight: 20
menu:
  main:
    name: Writing
    weight: 20
description: Guides for configuring network routes, connecting private networks and creating virtual machines.
---

As DigitalOcean’s primary networking writer, I documented how to set up private networks and route traffic between them. The guides below walk a developer through testing a change before making it permanent — a pattern I used across all the networking docs. The team maintains these guides as the products change.

## Cloud networking

- [Configure a Droplet to use a NAT gateway](https://docs.digitalocean.com/products/networking/vpc/how-to/configure-droplet-nat-gateway/) — Test a route before making it persistent across reboots.
- [Update routes for VPC peering](https://docs.digitalocean.com/products/networking/vpc/how-to/update-peering-routes/) — Determine whether a machine needs a route update before changing its configuration.
- [Create a Private Droplet](https://docs.digitalocean.com/products/droplets/how-to/create-private-droplet/) — Complete the same task through the control panel, command line or API.

## API documentation

- [DigitalOcean Documentation Search API](https://docs.digitalocean.com/reference/mcp/documentation-search-api/) — The reference I wrote for a [search endpoint I built](/engineering/).
- [Classic European Cars API](/cars/) — A searchable reference for my fictional car collection service.

## What I look for in a guide

The NAT gateway guide is a good example of how I structure a how-to. The reader tests a route before making it persistent — so if the route is wrong, a reboot recovers the original state. The guide also separates the one-time setup from the persistent configuration and explains what each command does rather than presenting a script to paste. That pattern — test first, explain the risk, make it reversible — runs through all the networking guides I wrote.

## Earlier work

[Release automation in Jira](https://danfinn5.netlify.app/docs/automation_guides/jira_automation/) · [Slack integration](https://danfinn5.netlify.app/docs/automation_guides/slack_app/)
