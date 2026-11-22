import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import '../about-timeline.js';
const { CYCLE, PACE, aboutFrame, wrap, arrivalWords, swapTravel } = globalThis.BabaAboutTimeline;

test('the hero fills the window and holds still for half a viewport of scrolling', () => {
  const first = aboutFrame(0);
  for (const p of [0, .1, .3, .5]) {
    assert.deepEqual(aboutFrame(p).hero, first.hero);
    assert.equal(aboutFrame(p).split, .5);
    assert.equal(aboutFrame(p).nav, true);
  }
  assert.ok(aboutFrame(.8).hero.words > 0);
});

test('the split stays at exactly half through all three story panels', () => {
  for (let p = 0; p <= 7.2; p += .025) assert.equal(aboutFrame(p).split, .5);
  for (const [p, key] of [[2.5, 'story'], [4.2, 'food'], [5.9, 'place']]) {
    const f = aboutFrame(p);
    assert.equal(f.active, key);
    assert.equal(f[key].visible, true);
    assert.equal(Math.abs(f[key].image), 0);
  }
  // Words rest against the centre line in alternating halves: lower, upper, lower.
  for (const [p, key] of [[2.5, 'story'], [4.2, 'food'], [5.9, 'place']]) assert.equal(Math.abs(aboutFrame(p)[key].text), 0);
});

test('each paragraph is revealed by crossing the split from the opposite side and hidden by crossing back', () => {
  // Starts on the far side of the line, rests, then returns to the far side.
  for (const [key, from, to, r] of [['story', 1.2, 3.8, 1], ['food', 3.0, 5.4, -1], ['place', 4.6, 7.2, 1]]) {
    assert.equal(aboutFrame(from)[key].text, -r * .5);
    assert.ok(Math.abs(aboutFrame(to - .0001)[key].text + r * .5) < .001);
    // Never strays more than half a viewport from the centre line.
    for (let p = from; p < to; p += .02) assert.ok(Math.abs(aboutFrame(p)[key].text) <= .5 + 1e-9);
  }
  // Orange paragraph drops in, then goes up; black paragraph rises in, then goes down.
  assert.ok(aboutFrame(1.6).story.text < aboutFrame(2.0).story.text);
  assert.ok(aboutFrame(3.4).story.text < aboutFrame(3.0).story.text);
  assert.ok(aboutFrame(3.4).food.text < aboutFrame(3.0).food.text);
  assert.ok(aboutFrame(5.0).food.text > aboutFrame(4.6).food.text);
  assert.ok(aboutFrame(5.0).place.text > aboutFrame(4.6).place.text);
  // Lockstep: while one leaves and the next arrives they move by identical amounts.
  for (const [a, b] of [['story', 'food'], ['food', 'place']]) {
    for (let p = 3.0; p <= 3.8; p += .1) {
      const q = a === 'story' ? p : p + 1.6;
      const da = aboutFrame(q)[a].text - aboutFrame(q - .05)[a].text;
      const db = aboutFrame(q)[b].text - aboutFrame(q - .05)[b].text;
      assert.ok(Math.abs(da - db) < 1e-9);
    }
  }
});

test('a swap is seamless: the arriving paragraph appears exactly where the departing one vanishes', () => {
  const gap = .04, h = { story: .22, food: .34, place: .46 };
  const first = swapTravel(gap, h.story, h.food), second = swapTravel(gap, h.food, h.place);
  const dist = {
    story: { in: gap + h.story, out: first },
    food: { in: first, out: second },
    place: { in: second, out: gap + h.place },
  };
  // Distances are shared: what one paragraph's `out` is, the next one's `in` is.
  assert.equal(dist.story.out, dist.food.in);
  assert.equal(dist.food.out, dist.place.in);
  for (let p = 3.0; p <= 3.8 + 1e-9; p += .02) {
    const f = aboutFrame(p, dist);
    // Leading (top) edges, measured from the line (+ is below it): the departing orange block's
    // top edge and the arriving black block's top edge are the same point at every moment.
    const orangeTop = gap + f.story.text;
    const blackTop = -gap - h.food + f.food.text;
    assert.ok(Math.abs(orangeTop - blackTop) < 1e-9, `top edges differ at ${p}`);
  }
  for (let p = 4.6; p <= 5.4 + 1e-9; p += .02) {
    const f = aboutFrame(p, dist);
    // Mirror image going down: bottom edges coincide.
    const blackBottom = -gap + f.food.text;
    const orangeBottom = gap + h.place + f.place.text;
    assert.ok(Math.abs(blackBottom - orangeBottom) < 1e-9, `bottom edges differ at ${p}`);
  }
  // Fully hidden at the start and end of each swap, so nothing pops.
  assert.ok(aboutFrame(3.0, dist).food.text >= first - 1e-9);
  assert.ok(aboutFrame(3.8, dist).story.text <= -(gap + h.story) + 1e-9);
  assert.ok(aboutFrame(4.6, dist).place.text <= -second + 1e-9);
  assert.ok(aboutFrame(5.4, dist).food.text >= gap + h.food - 1e-9);
});

test('photos slide in from and out to the left, overlapping slightly during the swap', () => {
  for (const [key, from, to] of [['story', 1.2, 3.8], ['food', 3.0, 5.4], ['place', 4.6, 7.2]]) {
    assert.equal(aboutFrame(from)[key].image, -.5);
    assert.ok(aboutFrame(to - .001)[key].image < -.4);
    for (let p = from; p < to; p += .05) assert.ok(aboutFrame(p)[key].image <= 0);
  }
  // Between the departing and arriving photo there is a window where both are on screen.
  const f = aboutFrame(3.5);
  assert.ok(f.story.image > -.5 && f.story.image < 0 && f.food.image > -.5 && f.food.image < 0);
});

test('the nav is always on in the timeline', () => {
  for (let p = 0; p <= CYCLE; p += .05) assert.equal(aboutFrame(p).nav, true);
});

test('only the closing section expands black; the downward return restores the split', () => {
  assert.ok(aboutFrame(7.6).split < .5);
  assert.equal(aboutFrame(8.6).split, 0);
  assert.equal(aboutFrame(8.6).active, 'closing');
  assert.equal(Math.abs(aboutFrame(8.6).closing.y), 0);
  assert.ok(aboutFrame(9.4).split > aboutFrame(9.1).split);
  const first = aboutFrame(0), last = aboutFrame(CYCLE);
  assert.deepEqual(first.hero, last.hero);
  assert.equal(first.split, last.split);
  assert.equal(first.showHero, last.showHero);
  for (const key of ['story','food','place','closing']) assert.equal(first[key].visible,last[key].visible);
  assert.equal(first.nav,last.nav);
  assert.ok(wrap(-.1, CYCLE) > CYCLE - .11);
  assert.ok(wrap(CYCLE + .1, CYCLE) < .11);
});

test('the entire sequence retraces exactly when scrolling backwards', () => {
  const positions = [0, .5, 1.2, 2.4, 3.7, 4.4, 5.7, 6.4, 7.6, 8.6, 9.4, 10.5];
  const forward = new Map(positions.map(p => [p, aboutFrame(p)]));
  for (const p of positions.reverse()) assert.deepEqual(aboutFrame(p), forward.get(p));
});

test('returning BABA waits until the split is exactly centered; the nav never hides', () => {
  for (let p = 9; p < 9.7; p += .01) {
    const frame = aboutFrame(p);
    assert.ok(frame.split < .5);
    assert.equal(frame.showHero, false);
    assert.equal(frame.nav, true);
    assert.equal(frame.hero.words, .3);
  }
  assert.equal(aboutFrame(9.7).split, .5);
  assert.equal(aboutFrame(9.7).showHero, true);
  assert.ok(aboutFrame(9.9).hero.words < .3);
});

test('the closing content is clipped at the moving orange edge, including its CTA', () => {
  const css = readFileSync(new URL('../about.css', import.meta.url), 'utf8');
  assert.match(css, /\.about-motion \.about-last-word\{[^}]*clip-path:inset\(var\(--about-split,50%\) 0 0 0\)/);
  const stage = scrollStage();
  stage.context.scrollY = 800 * (1 + (9.4) * PACE);
  stage.events.scroll();
  assert.ok(parseFloat(stage.context.document.querySelector('.about-page main').style['--about-split']) > 0);
  assert.equal(stage.nav.hidden, false);
  assert.ok(stage.closing.children.every(child => child.style.transform.includes(',-')));
});

function scrollStage({ reduced = false, oversized = false, entering = false, manualArrival = false } = {}) {
  const events = {}, classes = new Set();
  const arrivalFrames = [];
  let clock = 0;
  const element = () => { const element = {
    style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } },
    children: [], scrollHeight: oversized ? 1600 : 800, offsetHeight: oversized ? 600 : 44,
    getBoundingClientRect: () => ({ top: -context.scrollY, height: 800 }),
    classList: { toggle(n, on) { (element.tones ??= {})[n] = on; }, remove() {} },
    before() {}, append() {}, remove() {}, removeAttribute() { this.style = { ...this.style }; },
    addEventListener(name, fn) { this[name] = fn; }, focus() { this.focused = true; },
  }; return element; };
  const hero = element(), story = element(), food = element(), place = element(), closing = element();
  const content = [element(), element(), element()], images = [element(), element(), element()];
  story.querySelector = s => s.includes('prose') ? content[0] : images[0];
  food.querySelector = s => s.includes('copy') ? content[1] : images[1];
  place.querySelector = s => s.includes('copy') ? content[2] : images[2];
  closing.children = [element(), element(), element()];
  const main = element(), nav = element(), skip = element(), about = element();
  const sections = { '.about-meet': hero, '.about-story-section': story, '.about-food-section': food, '.about-neighbourhood': place, '.about-last-word': closing };
  main.querySelector = s => sections[s];
  nav.querySelector = () => about;
  const media = { matches: reduced, addEventListener(name, fn) { this.change = fn; } };
  const document = {
    documentElement: { dataset: {}, classList: { contains: name => entering && name === 'is-entering' } },
    querySelector: s => s === '.about-page main' ? main : s === '.about-hero-nav' ? nav : skip,
    createElement: element, getElementById: id => id === 'our-story' ? story : null,
    body: { append() {}, classList: {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      toggle(name, on) { on ? classes.add(name) : classes.delete(name); },
    } },
  };
  const context = { document, innerHeight: 800, innerWidth: 1200, scrollY: 0,
    matchMedia: () => media, location: { hash: '' }, BabaAboutTimeline: { CYCLE, PACE, aboutFrame, wrap, arrivalWords, swapTravel },
    window: { scrollTo({ top }) { context.scrollY = top; } },
    requestAnimationFrame: fn => {
      if (manualArrival && fn.name === 'arrivalTick') arrivalFrames.push(fn);
      else fn(clock += 16);
    },
    setTimeout: () => 0,
    addEventListener: (name, fn) => { events[name] = fn; },
  };
  vm.runInNewContext(readFileSync(new URL('../about-loop.js', import.meta.url), 'utf8').replace(/^import[^\n]+\n/, ''), context);
  return { context, events, classes, hero, story, food, place, closing, nav, skip, media, content, images, arrivalFrames,
    frame(time) { for (const fn of arrivalFrames.splice(0)) fn(time); } };
}

test('arrival waits for the page curtain, then both words emerge automatically once', () => {
  const stage = scrollStage({ entering: true, manualArrival: true });
  const hidden = parseFloat(stage.hero.style['--meet-travel']);
  assert.ok(hidden > 0);
  assert.equal(stage.hero.style['--meet-travel'], stage.hero.style['--baba-travel']);
  assert.equal(stage.arrivalFrames.length, 0);
  stage.events['baba:page-ready']();
  stage.events['baba:page-ready']();
  assert.equal(stage.arrivalFrames.length, 1);
  stage.frame(0);
  stage.frame(475);
  assert.ok(parseFloat(stage.hero.style['--meet-travel']) < hidden);
  assert.equal(stage.context.scrollY, 800);
  stage.frame(950);
  assert.equal(stage.hero.style['--meet-travel'], '0px');
  assert.equal(stage.hero.style['--baba-travel'], '0px');
  stage.events['baba:page-ready']();
  assert.equal(stage.arrivalFrames.length, 0);
  stage.context.scrollY = 800 * (1 + .4 * PACE);
  stage.events.scroll();
  assert.equal(stage.hero.style['--meet-travel'], '0px');
});

test('scroll can interrupt arrival and reduced motion does not start an entrance', () => {
  const stage = scrollStage({ manualArrival: true });
  stage.frame(0);
  stage.context.scrollY = 800 * (1 + .8 * PACE);
  stage.events.scroll();
  const travel = stage.hero.style['--meet-travel'];
  stage.frame(400);
  assert.equal(stage.hero.style['--meet-travel'], travel);
  assert.equal(stage.arrivalFrames.length, 0);
  assert.equal(scrollStage({ reduced: true, manualArrival: true }).arrivalFrames.length, 0);
});

test('native scroll wraps in either direction and enables the real closing CTA', () => {
  const stage = scrollStage();
  assert.ok(stage.classes.has('about-motion'));
  assert.equal(stage.context.scrollY, 800);
  stage.context.scrollY = 800 * (1 + (8.6) * PACE);
  stage.events.scroll();
  assert.equal(stage.closing.inert, false);
  assert.equal(stage.food.inert, true);
  assert.equal(stage.nav.hidden, false);
  stage.context.scrollY = 800 * (1 + (CYCLE + .1) * PACE);
  stage.events.scroll();
  assert.ok(Math.abs(stage.context.scrollY - (800 + .1 * 800 * PACE)) < .001);
  stage.context.scrollY = 799;
  stage.events.scroll();
  assert.ok(stage.context.scrollY > 800 * CYCLE * PACE);
});

test('nav stays visible and turns light only over the black plane', () => {
  const stage = scrollStage();
  stage.context.scrollY = 800 * (1 + (2.5) * PACE);
  stage.events.scroll();
  assert.equal(stage.nav.hidden, false);
  assert.equal(stage.nav.tones['is-on-dark'], false);
  stage.context.scrollY = 800 * (1 + (8.6) * PACE);
  stage.events.scroll();
  assert.equal(stage.nav.hidden, false);
  assert.equal(stage.nav.tones['is-on-dark'], true);
});

test('skip link reaches the story, resizing preserves progress, and reduced motion stays readable', () => {
  const stage = scrollStage();
  stage.skip.click({ preventDefault() {} });
  assert.equal(stage.story.inert, false);
  assert.equal(stage.story.focused, true);
  const position = stage.context.scrollY;
  stage.events.resize();
  assert.equal(stage.context.scrollY, position);
  const still = scrollStage({ reduced: true });
  assert.equal(still.classes.has('about-motion'), false);
  assert.equal(still.nav.hidden, false);
  assert.ok([still.hero, still.story, still.food, still.place, still.closing].every(s => s.inert === false));
});


test('tall content cannot silently switch off word movement, panel entrances or the loop', () => {
  const stage = scrollStage({ oversized: true });
  assert.ok(stage.classes.has('about-motion'));
  stage.context.scrollY = 800 * (1 + (.8) * PACE);
  stage.events.scroll();
  assert.notEqual(stage.hero.style['--meet-travel'], '0px');
  assert.notEqual(stage.hero.style['--baba-travel'], '0px');
  stage.context.scrollY = 800 * (1 + (1.6) * PACE);
  stage.events.scroll();
  assert.equal(stage.story.style.visibility, 'visible');
  assert.ok(parseFloat(stage.story.style['--copy-y']) < 0);
  assert.match(stage.images[0].style.transform, /translate3d\(-[\d.]+px,0px,0\)/);
  const enteringText = stage.story.style['--copy-y'];
  stage.context.scrollY = 800 * (1 + (2.5) * PACE);
  stage.events.scroll();
  assert.notEqual(stage.story.style['--copy-y'], enteringText);
  assert.equal(Math.abs(parseFloat(stage.story.style['--copy-y'])), 0);
  stage.context.scrollY = 800 * (1 + (CYCLE + .1) * PACE);
  stage.events.scroll();
  assert.ok(Math.abs(stage.context.scrollY - (800 + .1 * 800 * PACE)) < .001);
});

test('the preview loads ordered classic scripts, including from a local file URL', () => {
  const html = readFileSync(new URL('../about.html', import.meta.url), 'utf8');
  assert.match(html, /<script src="about-timeline\.js[^"]*"><\/script>\s*<script src="about-loop\.js[^"]*"><\/script>/);
  assert.doesNotMatch(html, /type="module"[^>]+about-/);
});
