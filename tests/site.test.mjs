import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const site = new URL('https://example.test/portfolio/');
const pages = {
  'index.html': { title: 'Engineering work', current: 'index.html' },
  'work/platform.html': { title: 'Development platform', current: 'index.html#work-list' },
  'work/browser.html': { title: 'Browser client', current: 'index.html#work-list', scripts: ['boot-demo.js'] },
  'work/performance.html': { title: 'Performance investigation', current: 'index.html#work-list', scripts: ['app.js', 'table-demo.js'] },
  'how-i-work.html': { title: 'Approach and leadership', current: 'how-i-work.html' },
  'codex.html': { title: 'Codex template', current: 'codex.html' },
};
const documents = new Map(Object.keys(pages).map(file => [file, read(file)]));
const overview = documents.get('index.html');
const platform = documents.get('work/platform.html');
const browser = documents.get('work/browser.html');
const performance = documents.get('work/performance.html');

function resolveLocal(from, href) {
  const url = new URL(href, new URL(from, site));
  assert.ok(url.href.startsWith(site.href), from + ' has a link outside the site path: ' + href);
  return url.href.slice(site.href.length);
}

test('the overview links to each page and retains selected work and results', () => {
  const links = [...overview.matchAll(/\shref="([^"]+\.html)"/g)]
    .map(([, href]) => resolveLocal('index.html', href));
  for (const file of documents.keys()) assert.ok(links.includes(file), 'Overview link missing for ' + file);
  assert.match(overview, /Selected production results/);
  assert.match(overview, /<section\b[^>]*\sid="work-list" tabindex="-1"/);
});

test('every page has a title, one main heading, and a focusable skip target', () => {
  for (const [file, html] of documents) {
    assert.equal(html.match(/<title>([^<]+)<\/title>/)?.[1], 'Marcus Green | ' + pages[file].title, file);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, file);
    assert.match(html, /<h1(?:\s+[^>]*)?>[^<]+<\/h1>/, file);
    assert.equal([...html.matchAll(/<main\b/g)].length, 1, file);
    assert.match(html, /<a class="skip" href="#main">/, file);
    assert.match(html, /<main id="main" tabindex="-1">/, file);
  }
});

test('primary navigation is consistent and marks the current page or Work section', () => {
  for (const [file, html] of documents) {
    const nav = html.match(/<nav aria-label="Primary navigation">([\s\S]+?)<\/nav>/)?.[1];
    assert.ok(nav, file + ' has no primary navigation');
    const links = [...nav.matchAll(/<a href="([^"]+)"(?: aria-current="([^"]+)")?>/g)]
      .filter(([, href]) => !href.startsWith('mailto:'));
    assert.deepEqual(links.map(([, href]) => resolveLocal(file, href)), [
      'index.html', 'index.html#work-list', 'how-i-work.html', 'codex.html',
    ], file);
    const active = links.filter(([, , state]) => state);
    assert.equal(active.length, 1, file);
    const [, href, state] = active[0];
    assert.equal(resolveLocal(file, href), pages[file].current, file);
    assert.equal(state, file.startsWith('work/') ? 'true' : 'page', file);
  }
});

test('each page links the shared stylesheet and only its own demo scripts', () => {
  for (const [file, html] of documents) {
    const stylesheet = html.match(/<link href="([^"]+)" rel="stylesheet">/)?.[1];
    assert.ok(stylesheet, file + ' has no stylesheet');
    assert.equal(resolveLocal(file, stylesheet), 'styles.css', file);
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)]
      .map(([, src]) => resolveLocal(file, src));
    assert.deepEqual(scripts, pages[file].scripts ?? [], file);
  }
});

test('IDs are unique within each page and local assets and fragments resolve', () => {
  const pageIds = new Map();
  for (const [file, html] of documents) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, 'Duplicate ID in ' + file);
    pageIds.set(file, new Set(ids));
  }
  for (const [file, html] of documents) {
    for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(link)) continue;
      const [target, fragment] = resolveLocal(file, link).split('#');
      assert.ok(existsSync(join(root, target)), file + ' links to missing file ' + target);
      if (fragment) {
        assert.ok(pageIds.get(target)?.has(decodeURIComponent(fragment)), file + ' links to missing fragment ' + link);
      }
    }
  }
});

test('professional and demo measurements remain distinguishable', () => {
  assert.match(performance, /synthetic (data|tree|table|dataset)/i);
  assert.match(performance, /professional (work|case)|production (measurements|results)/i);
  assert.doesNotMatch(performance, /compared against production performance using the demo/);
});

test('Codex documentation and review instructions exist', () => {
  for (const path of ['AGENTS.md','docs/architecture.md','docs/decisions.md','docs/verification.md','.agents/skills/review-change/SKILL.md']) {
    assert.ok(existsSync(join(root,path)), `Missing guidance: ${path}`);
  }
});

test('two separate React modernization efforts are explained without conflating measurements', () => {
  assert.match(platform, /Why the web applications users built moved from jQuery to React/);
  assert.match(browser, /new browser client carries forward the desktop tool/);
  assert.match(platform, /should not be credited to either React migration/);
});

test('the two migrations have distinct purposes and desktop sunset is ongoing', () => {
  assert.match(platform, /APPLICATION RUNTIME/);
  assert.match(platform, /AUTHORING ENVIRONMENT/);
  assert.match(platform, /jQuery → React/);
  assert.match(browser, /desktop client is being phased out/);
  assert.match(browser, /This was a separate React project/);
});

test('desktop web-editor result is accurately scoped and attributed', () => {
  assert.match(platform, /live preview of the application being built/);
  assert.match(platform, /edit directly in that preview/);
  assert.match(platform, /backend work running on the wrong thread/);
  assert.match(platform, /same loading path took about ten seconds/);
  assert.match(platform, /should not be credited to either React migration/);
  assert.match(platform, /~4 min/);
  assert.match(platform, /~10 s/);
});
