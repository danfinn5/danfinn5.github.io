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
description: How to test a new route, connect private networks and create a private virtual machine.
---

I was DigitalOcean’s primary networking writer. These are three guides I wrote and the decisions behind them. The team maintains the live pages.

## Changing the default route

A bad default route can cut off the SSH session you need to fix it. In [Configure a Droplet to use a NAT gateway](https://docs.digitalocean.com/products/networking/vpc/how-to/configure-droplet-nat-gateway/), I separated testing the route from making it survive a reboot. That gives the reader a chance to check where traffic goes before committing to the change.

## Connecting two private networks

The first question in [Update routes for VPC peering](https://docs.digitalocean.com/products/networking/vpc/how-to/update-peering-routes/) is whether you need to do anything at all. The guide helps readers identify which machines need a route update before they touch the configuration.

## Creating a Private Droplet

I documented Private Droplets from preview through general availability. [Create a Private Droplet](https://docs.digitalocean.com/products/droplets/how-to/create-private-droplet/) covers the same task in the control panel, from the command line and through the API. A developer can switch from trying it once to scripting it.

## More samples

- [Documentation Search API](https://docs.digitalocean.com/reference/mcp/documentation-search-api/) — The API reference for a [search endpoint I built](/engineering/).
- [Classic European Cars API](/cars/) — An interactive guide to a fictional car collection service.
- [Release automation in Jira](https://danfinn5.netlify.app/docs/automation_guides/jira_automation/) and [Slack integration](https://danfinn5.netlify.app/docs/automation_guides/slack_app/) — Earlier automation guides.
