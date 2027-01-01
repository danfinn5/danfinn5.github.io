// Emit one judgement per query for offline analysis. No visitor data.
const assert = require('node:assert/strict');
const {indexOperations, search} = require('../static/portfolio/catalog.js');
const spec = require('../static/DANFINN5-EuroClassics-1.0.0-resolved.json');
const ops = indexOperations(spec);
assert.equal(ops.length, 7);
assert.equal(search(ops, 'bicycle').length, 0);
assert.equal(search(ops, '').length, 0);
const tasks = [
  ['Find a 1988 Porsche', 'GET /cars'],
  ['Get car123', 'GET /cars/{id}'],
  ['List my collections', 'GET /collections'],
  ['Create a collection', 'POST /collections'],
  ['Open a collection', 'GET /collections/{id}'],
  ['Add a second car', 'PUT /collections/{id}'],
  ['Delete a collection', 'DELETE /collections/{id}'],
  ['Filter by model', 'GET /cars'],
  ['vehicle history', 'GET /cars/{id}'],
  ['Show all garages', 'GET /collections'],
  ['New garage', 'POST /collections'],
  ['See members', 'GET /collections/{id}'],
  ['Change the cars in my garage', 'PUT /collections/{id}'],
  ['remove garage', 'DELETE /collections/{id}']
];
for (const [query, expected] of tasks) {
  assert(ops.some(op => op.key === expected));
  const top = expand => search(ops, query, expand)[0]?.op.key ?? '';
  const row = {query, expected, standard: top(false), expanded: top(true)};
  if (tasks.slice(0,7).some(([q]) => q === query)) assert.equal(row.expanded, expected, query);
  console.log(JSON.stringify(row));
}
