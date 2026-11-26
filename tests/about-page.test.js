import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../about.html'), css = read('../css/about.css');

test('the About page leaves scrolling to the browser', () => {
  assert.doesNotMatch(html, /about-(loop|timeline)\.js/);
  assert.doesNotMatch(css, /about-motion/);
});

test('the infinite loop hops one whole page length between identical views', () => {
  const events = {}, copy = { offsetTop: 0, setAttribute() {}, querySelectorAll: () => [] };
  let before = false;
  const cycle = { offsetTop: 4000, cloneNode: () => copy, before: () => { before = true; } };
  const context = {
    document: { querySelector: () => cycle }, location: { hash: '' }, history: {}, scrollY: 0,
    scrollTo({ top }) { context.scrollY = top; },
    addEventListener: (name, fn) => { events[name] = fn; },
  };
  vm.runInNewContext(read('../js/about-infinite.js'), context);
  assert.ok(before);
  assert.equal(context.scrollY, 4000);
  for (const [from, to] of [[6000, 2000], [1999, 5999], [3000, 3000]]) {
    context.scrollY = from;
    events.scroll();
    assert.equal(context.scrollY, to);
  }
});

test('source order gives phones alternating text and photo halves', () => {
  const order = [...html.matchAll(/class="about-(chapter|shot) about-\1-(\d)/g)].map(m => m[1] + m[2]);
  assert.deepEqual(order, ['chapter1', 'shot1', 'shot2', 'chapter2', 'chapter3', 'shot3']);
});

test('desktop photos stick and stack while the text scrolls', () => {
  assert.match(css, /\.about-shot\{[^}]*position:sticky/);
  for (const rows of ['1\\/4', '2\\/4', '3\\/4']) assert.match(css, new RegExp(`grid-row:${rows}`));
  assert.match(html, /id="our-story"/);
});
