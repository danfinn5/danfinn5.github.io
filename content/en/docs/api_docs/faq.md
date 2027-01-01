---
title: FAQ
weight: 7
description: Common questions about the Classic European Cars API sample.
---

## Can I get a real access token?

The [authentication example](/docs/api_docs/auth/) documents the flow for a fictional service. The demo has no token issuer.

## Why did my collection stay the same after an update?

A mock server can return a sample response even after a successful write. To check your request, compare the JSON with the [collection example](/docs/api_docs/use_cases/).

## Which ID goes in the path?

Use the collection ID in `/collections/{id}`. Put car IDs in the `cars` array in the request body.
