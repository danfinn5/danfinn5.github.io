-- Score the same hand-written queries against two versions of the sample index.
SELECT count() AS tasks,
       countIf(standard = expected) AS baseline,
       countIf(expanded = expected) AS enriched,
       groupArrayIf(query, expanded != expected) AS misses
FROM file('judgments.jsonl', JSONEachRow)
