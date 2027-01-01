// The explorer and its offline evaluation share this index and ranking function.
interface Operation {
  summary: string;
  responses: Record<string, unknown>;
  security: { accessCode: string[] }[];
}

interface Example {
  title: string;
  note: string;
  terms: string;
  url?: string;
  body?: { name: string; cars: string[] };
}

const examples: Record<string, Example> = {
  "GET /cars": {
    title: "Search the catalog",
    note: "Filter cars by make, model, year or country. Remove a filter if the list is empty.",
    terms:
      "Porsche 944 1988 German find lookup list catalog filter make model year country",
    url: "/cars?make=Porsche&model=944&year=1988",
  },
  "GET /cars/{id}": {
    title: "Look up one car",
    note: "Use a car ID from the catalog to fetch a single record.",
    terms: "detail history car123 one vehicle by id",
  },
  "GET /collections": {
    title: "List my collections",
    note: "Check which collections exist and copy the ID of the one you want.",
    terms: "all saved garages show mine overview",
  },
  "POST /collections": {
    title: "Create a collection",
    note: "Give the collection a name and include an array of car IDs.",
    terms: "new create start first garage save",
    body: { name: "Transaxle cars", cars: ["car123"] },
  },
  "GET /collections/{id}": {
    title: "Open a collection",
    note: "Fetch a single collection by its ID to see which cars it contains.",
    terms: "view inspect contents members id collection123",
  },
  "PUT /collections/{id}": {
    title: "Add a second car",
    note: "Read the collection first. Send the complete list of IDs, including the original car, to replace the collection.",
    terms:
      "update replace append edit rename existing keep add another second change modify garage",
    body: { name: "Transaxle cars", cars: ["car123", "car124"] },
  },
  "DELETE /collections/{id}": {
    title: "Delete a collection",
    note: "Check the collection ID before sending the request. A successful deletion returns no response body.",
    terms: "delete discard erase remove garage",
  },
};

const stopWords = new Set([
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
]);

function words(text: string) {
  return new Set(
    (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(
      (word) => !stopWords.has(word),
    ),
  );
}

export function indexOperations(spec: {
  paths: Record<string, Record<string, Operation>>;
}) {
  return Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([verb, op]) => {
      const method = verb.toUpperCase();
      const key = method + " " + path;
      const example = examples[key];
      const status = Object.keys(op.responses).find((code) =>
        code.startsWith("2"),
      );
      const scope = op.security[0]?.accessCode.join(", ");
      if (!example || !status || !scope)
        throw new Error("Incomplete example for " + key);

      const { title, note, terms, body } = example;
      const url =
        example.url ??
        path.replace(
          "{id}",
          path.startsWith("/cars") ? "car123" : "collection123",
        );
      const request =
        method +
        " " +
        url +
        (body ? "\n\n" + JSON.stringify(body, null, 2) : "");
      return {
        key,
        title,
        note,
        request,
        status,
        scope,
        base: words(key + " " + op.summary),
        extra: words(title + " " + terms),
      };
    }),
  );
}

// Rank matches in the task vocabulary twice as highly as matches in the API text.
export function search(
  ops: ReturnType<typeof indexOperations>,
  input: string,
  expand = true,
) {
  const query = words(input);
  return ops
    .map((op) => {
      let score = 0;
      for (const word of query) {
        if (op.base.has(word)) score++;
        if (expand && op.extra.has(word)) score += 2;
      }
      return { op, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score);
}
