import { useState } from "react";
import spec from "../data/DANFINN5-EuroClassics-1.0.0-resolved.json";
import { indexOperations, search } from "../lib/catalog";

const ops = indexOperations(spec);

const demos = [
  "Change the cars in my garage",
  "Find a 1988 Porsche",
  "See members",
  "Delete a collection",
];

export default function SearchComparison() {
  const [query, setQuery] = useState(demos[0]);

  const baseline = search(ops, query, false);
  const enriched = search(ops, query, true);

  const baseTop = baseline[0]?.op;
  const enrichTop = enriched[0]?.op;
  const agree = baseTop && enrichTop && baseTop.key === enrichTop.key;

  return (
    <div className="comparison" aria-label="Search comparison">
      <div className="examples">
        {demos.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={query === d}
            onClick={() => setQuery(d)}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="comparison-panels">
        <div className={`comparison-panel${!agree ? " comparison-miss" : ""}`}>
          <strong>API surface only</strong>
          <code>{baseTop?.key ?? "No match"}</code>
          <span>{baseTop?.title ?? "\u00a0"}</span>
        </div>
        <div className="comparison-panel comparison-hit">
          <strong>With task vocabulary</strong>
          <code>{enrichTop?.key ?? "No match"}</code>
          <span>{enrichTop?.title ?? "\u00a0"}</span>
        </div>
      </div>
    </div>
  );
}
