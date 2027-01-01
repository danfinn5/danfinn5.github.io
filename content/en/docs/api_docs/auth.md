---
title: Authentication
weight: 3
description: How the Classic European Cars API models authorization and access scopes.
---

The sample specification uses the OAuth 2.0 authorization code flow. The authorization and token URLs at `example.com` are placeholders. This demo has no account registration or token service. Do not enter real credentials.

## Choose a scope

| Scope | Operations |
| --- | --- |
| `read` | Look up cars and list or retrieve collections. |
| `write` | Create, replace or delete a collection. |

A client that looks up cars and then creates a collection needs both scopes.

## Read the examples

In a deployment, the client would direct the user to the authorization server, exchange the returned code for an access token and send the token with each API request. The examples use this placeholder header.

```http
Authorization: Bearer SAMPLE_TOKEN
```

See the [OpenAPI definition](/DANFINN5-EuroClassics-1.0.0-resolved.json) for the scope assigned to each operation.
