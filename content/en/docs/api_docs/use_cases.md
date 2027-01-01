---
title: Create and update a collection
weight: 6
description: Store car IDs in a collection and keep existing members when you add a car.
---

A collection has its own ID. Its `cars` array contains IDs from the catalog. These examples continue the [Porsche lookup](/docs/api_docs/gettingstarted/) and illustrate the API contract. The mock server does not guarantee that writes persist.

## Create a collection

Send a `POST` request to `/collections` with the `write` scope and a JSON body. The collection name is required.

```json
{
  "name": "Transaxle cars",
  "cars": ["car123"]
}
```

A successful request returns `201 Created`. List collections with `GET /collections` and find the new entry by name. Copy its `id`, shown here as `collection123`.

## Add a second car

1. Retrieve the current collection with `GET /collections/collection123` using the `read` scope.
2. Append the second car’s ID to the existing list. Keep the collection name and any description.
3. Send the complete updated representation to `PUT /collections/collection123` using the `write` scope.

```json
{
  "name": "Transaxle cars",
  "cars": ["car123", "car124"]
}
```

A successful update returns `200 OK`. Retrieve the collection again and check its `cars` array for both IDs. Sending only the new ID would omit the original car from the replacement.
