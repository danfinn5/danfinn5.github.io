---
title: Get started
weight: 2
description: Find a car in the catalog and use its ID to retrieve the full record.
---

Suppose you want to add a 1988 Porsche 944 to a collection. Start by finding the car in the catalog. You’ll need its ID when you create the collection.

These examples show the HTTP messages for a fictional service. The sample token and IDs are illustrative. You can inspect the request parameters in the [API reference](/docs/api_docs/reference/) without credentials.

## Search the catalog

Use the make, model and year to narrow the results. The `read` scope covers both requests in this guide.

```http
GET /cars?make=Porsche&model=944&year=1988 HTTP/1.1
Host: example.com
Authorization: Bearer SAMPLE_TOKEN
```

The response is an array, even when only one car matches.

```json
[
  {
    "id": "car123",
    "make": "Porsche",
    "model": "944",
    "year": 1988
  }
]
```

If you get an empty array, remove the year filter to see other model years.

## Retrieve one record

Copy the `id` from the matching item into the path. This request returns a single object.

```http
GET /cars/car123 HTTP/1.1
Host: example.com
Authorization: Bearer SAMPLE_TOKEN
```

```json
{
  "id": "car123",
  "make": "Porsche",
  "model": "944",
  "year": 1988,
  "description": "Black coupe with a naturally aspirated engine"
}
```

Next, [create a collection using this ID](/docs/api_docs/use_cases/).
