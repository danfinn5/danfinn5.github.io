import { Fragment, useEffect, useState } from "react";
import spec from "../data/DANFINN5-EuroClassics-1.0.0-resolved.json";
import report from "../data/catalog.json";
import { indexOperations, search } from "../lib/catalog";

const operations = indexOperations(spec);
const tasks = [
  "Find a 1988 Porsche",
  "Add a second car",
  "Delete a collection",
] as const;

export default function Catalog() {
  const [query, setQuery] = useState<string>(tasks[0]);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const matches = query.trim()
    ? search(operations, query).map((result) => result.op)
    : operations;

  return (
    <section className="catalog" aria-label="API explorer">
      <label htmlFor="task">Find a request</label>
      <input
        id="task"
        type="search"
        maxLength={120}
        autoComplete="off"
        spellCheck={false}
        value={query}
        placeholder="Try a keyword or HTTP method"
        disabled={!ready}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
      <div className="examples">
        {tasks.map((task) => (
          <button
            key={task}
            type="button"
            aria-pressed={query === task}
            disabled={!ready}
            onClick={() => setQuery(task)}
          >
            {task}
          </button>
        ))}
      </div>
      <div id="matches" aria-live="polite" aria-atomic="true">
        {!matches.length && (
          <p>
            No matching request. Try "Porsche", "collection" or an HTTP method.
          </p>
        )}
        {matches.map((op, i) => (
          <details key={op.key} open={i === 0}>
            <summary>
              {op.title}
              <code>{op.key}</code>
            </summary>
            <p>{op.note}</p>
            <pre>
              {op.request.split("&").map((part, j) => (
                <Fragment key={j}>
                  {j > 0 && (
                    <>
                      &amp;
                      <wbr />
                    </>
                  )}
                  {part}
                </Fragment>
              ))}
            </pre>
            <small>
              OAuth scope · {op.scope} / Success · HTTP {op.status}
            </small>
          </details>
        ))}
      </div>
      <details className="evaluation">
        <summary>How well does the search work?</summary>
        <p>
          In {report.tasks} hand-picked examples, searching HTTP methods, paths
          and OpenAPI summaries ranked the intended request first{" "}
          <strong>{report.baseline}</strong> times. Including task names and
          keywords raised that to <strong>{report.enriched}</strong>.
        </p>
        <p>
          The test uses ClickHouse to score the sample queries offline. Your
          searches stay in this browser. See the{" "}
          <a href="/engineering/">engineering case study</a> for a side-by-side
          comparison.
        </p>
        {report.misses.map((miss) => (
          <p key={miss}>One miss was "{miss}".</p>
        ))}
      </details>
      <noscript>
        Enable JavaScript to try the search or open the specification above.
      </noscript>
    </section>
  );
}
