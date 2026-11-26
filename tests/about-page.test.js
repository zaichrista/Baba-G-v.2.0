import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../about.html'), css = read('../css/about.css');

test('the About page leaves scrolling to the browser', () => {
  assert.doesNotMatch(html, /about-(loop|timeline)\.js/);
  assert.doesNotMatch(css, /about-motion/);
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
