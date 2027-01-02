// Validate the static output before CI, a manual export or a Vercel build can use it.
import { readdirSync, readFileSync, unlinkSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const out = fileURLToPath(new URL('../dist/', import.meta.url));
const paths = ['about', 'engineering', 'writing', 'cars', 'resume'];
const expected = new Set([
  'index.html', '404.html', 'index.md', 'llms.txt', 'portfolio/mark.svg',
  'portfolio/layers.svg', 'portfolio/dan-finn.jpg', 'resume/Daniel-Finn-Resume.pdf', 'DANFINN5-EuroClassics-1.0.0-resolved.json',
  'fonts/DMSans_400Regular.woff', 'fonts/DMSans_700Bold.woff', 'fonts/OFL.txt',
  ...paths.flatMap(p => [p + '/index.html', p + '/index.md']),
]);
// A private build has no canonical URL. Keep portable Markdown and the index,
// and omit the generated discovery files that require an absolute public origin.
const omit = new Set(['_headers', '_nimbus/shiki.css', 'nimbus-api/coordinates.json']);
const origin = process.env.SITE_ORIGIN;
for (const file of ['.well-known/ard.json', '.well-known/ai-catalog.json',
                    'sitemap.xml', 'sitemap-index.xml', 'sitemap-0.xml']) {
  (origin ? expected : omit).add(file);
}
const files = new Set<string>();
for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
  assert(!entry.isSymbolicLink(), 'Refusing symlink ' + entry.name);
  if (entry.isDirectory()) continue;
  const full = join(entry.parentPath, entry.name);
  const name = relative(out, full).replaceAll('\\', '/');
  if (omit.has(name)) { unlinkSync(full); continue; }
  assert(expected.has(name) || /^_astro\/(?:Site\.[\w-]+\.css|[\w-]+\.[\w-]+\.js)$/.test(name),
    'Unexpected file in web output: ' + name);
  if (name.endsWith('.pdf')) {
    assert.equal(readFileSync(full).subarray(0, 5).toString(), '%PDF-', 'Expected a PDF');
    files.add(name);
    continue;
  }
  if (name.endsWith('.jpg') || name.endsWith('.woff')) {
    files.add(name);
    continue;
  }
  const data = readFileSync(full, 'utf8');
  assert(!/basic-auth:|\/(?:pdfs|samples|writing_samples)\/|localhost:4321|\/workspace\//i.test(data),
    'Check for references to local or private content in ' + name);
  files.add(name);
}
for (const name of expected) assert(files.has(name), 'Missing ' + name);
const index = readFileSync(join(out, 'llms.txt'), 'utf8');
for (const path of paths) assert(index.includes('/' + path + '/index.md'), path);
console.log('Checked ' + files.size + ' static files.');
