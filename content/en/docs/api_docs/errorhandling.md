---
title: Troubleshooting requests
weight: 5
description: How to spot common mistakes when preparing a sample request.
---

The specification describes successful responses. These checks help you review a request before testing it. A mock server may accept requests that a live service would reject.

## A search returns no cars

Check the query parameters against the [reference](/docs/api_docs/reference/). Use an integer for `year`. Remove one filter at a time to find the condition that excludes the car.

## An update loses an existing car

Compare the previous collection with the JSON sent in the `PUT` request. The replacement needs the full list of IDs. See [Add a second car](/docs/api_docs/use_cases/#add-a-second-car).

## A collection request has the wrong shape

Include a string for `name`. Each entry in `cars` must be a string ID. A nested car object or a numeric ID does not match the schema.
