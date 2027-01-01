"use strict";

// Plain-JS version for the Hugo layout. The canonical implementation is
// web/src/lib/catalog.ts — keep the examples and scoring in sync.
// Examples use the IDs from the fictional API's getting-started guide.
const examples = {
  "GET /cars": [
    "Search the catalog",
    "Filter cars by make, model, year or country. Remove a filter if the list is empty.",
    "Porsche 944 1988 German find lookup list catalog filter make model year country",
    "/cars?make=Porsche&model=944&year=1988",
  ],
  "GET /cars/{id}": [
    "Look up one car",
    "Use a car ID from the catalog to fetch a single record.",
    "detail history car123 one vehicle by id",
  ],
  "GET /collections": [
    "List my collections",
    "Check which collections exist and copy the ID of the one you want.",
    "all saved garages show mine overview",
  ],
  "POST /collections": [
    "Create a collection",
    "Give the collection a name and include an array of car IDs.",
    "new create start first garage save",
    null,
    { name: "Transaxle cars", cars: ["car123"] },
  ],
  "GET /collections/{id}": [
    "Open a collection",
    "Fetch a single collection by its ID to see which cars it contains.",
    "view inspect contents members id collection123",
  ],
  "PUT /collections/{id}": [
    "Add a second car",
    "Read the collection first. Send the complete list of IDs, including the original car, to replace the collection.",
    "update replace append edit rename existing keep add another second change modify garage",
    null,
    { name: "Transaxle cars", cars: ["car123", "car124"] },
  ],
  "DELETE /collections/{id}": [
    "Delete a collection",
    "Check the collection ID before sending the request. A successful deletion returns no response body.",
    "delete discard erase remove garage",
  ],
};

function indexOperations(spec) {
  return Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([verb, op]) => {
      const key = verb.toUpperCase() + " " + path;
      const [title, note, terms, example, body] = examples[key];
      const url =
        example ||
        path.replace(
          "{id}",
          path.startsWith("/cars") ? "car123" : "collection123",
        );
      const request =
        verb.toUpperCase() +
        " " +
        url +
        (body ? "\n\n" + JSON.stringify(body, null, 2) : "");
      const status = Object.keys(op.responses).find((k) => k.startsWith("2"));
      return {
        key,
        title,
        note,
        terms,
        request,
        status,
        summary: op.summary,
        scope: op.security[0].accessCode.join(", "),
      };
    }),
  );
}

function words(s) {
  return new Set(
    (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(
      (w) =>
        ![
          "a",
          "my",
          "to",
          "the",
          "an",
          "i",
          "can",
          "how",
          "do",
          "for",
          "in",
          "by",
          "of",
          "is",
        ].includes(w),
    ),
  );
}

// A small field-weighted keyword index is enough for seven operations.
function search(ops, input, expand = true) {
  const query = words(input);
  return ops
    .map((op) => {
      const base = words(op.key + " " + op.summary);
      const extra = words(op.title + " " + op.terms);
      let score = 0;
      for (const w of query) {
        if (base.has(w)) score++;
        if (expand && extra.has(w)) score += 2;
      }
      return { op, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function startCatalog(root) {
  const ops = indexOperations(
    JSON.parse(root.querySelector("[data-spec]").textContent),
  );
  const input = root.querySelector("input");
  const matches = root.querySelector("#matches");
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function render() {
    const list = input.value.trim()
      ? search(ops, input.value).map((r) => r.op)
      : ops;
    matches.replaceChildren();
    if (!list.length) {
      matches.append(
        element(
          "p",
          "No matching request. Try “Porsche”, “collection” or an HTTP method.",
        ),
      );
    }
    for (const [i, op] of list.entries()) {
      const box = document.createElement("details");
      box.open = i === 0;
      const heading = element("summary", op.title);
      heading.append(element("code", op.key));
      const request = element("pre", "");
      op.request.split("&").forEach((part, index) => {
        if (index) request.append("&", document.createElement("wbr"));
        request.append(part);
      });
      box.append(
        heading,
        element("p", op.note),
        request,
        element(
          "small",
          "OAuth scope · " + op.scope + "    /    Success · HTTP " + op.status,
        ),
      );
      matches.append(box);
    }
    root
      .querySelectorAll("button")
      .forEach((btn) =>
        btn.setAttribute(
          "aria-pressed",
          String(btn.textContent === input.value),
        ),
      );
  }
  input.addEventListener("input", render);
  root.querySelectorAll("button").forEach((btn) =>
    btn.addEventListener("click", () => {
      input.value = btn.textContent;
      render();
    }),
  );
  render();
}

if (typeof module !== "undefined") module.exports = { indexOperations, search };
if (typeof document !== "undefined")
  startCatalog(document.querySelector(".catalog"));
