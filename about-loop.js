(() => {
const { CYCLE, PACE, aboutFrame, wrap, arrivalWords, swapTravel } = globalThis.BabaAboutTimeline;

const main = document.querySelector('.about-page main');
if (main) {
  const nav = document.querySelector('.about-hero-nav');
  const sections = {
    hero: main.querySelector('.about-meet'),
    story: main.querySelector('.about-story-section'),
    food: main.querySelector('.about-food-section'),
    place: main.querySelector('.about-neighbourhood'),
    closing: main.querySelector('.about-last-word'),
  };
  const images = {
    story: sections.story.querySelector('.about-story-portrait-space'),
    food: sections.food.querySelector('.about-food-placeholder'),
    place: sections.place.querySelector('.about-place-placeholder'),
  };
  const copy = {
    story: sections.story.querySelector('.about-story-prose'),
    food: sections.food.querySelector('.about-food-copy'),
    place: sections.place.querySelector('.about-neighbourhood-copy'),
  };
  let dist = {};
  // Measure each paragraph so a swap's two halves move the same distance and stay glued together.
  function measureCopy() {
    const gap = .04 * unit;
    const h = key => (copy[key]?.offsetHeight || 0);
    const first = swapTravel(gap, h('story'), h('food')) / unit;
    const second = swapTravel(gap, h('food'), h('place')) / unit;
    dist = {
      story: { in: (gap + h('story')) / unit, out: first },
      food: { in: first, out: second },
      place: { in: second, out: (gap + h('place')) / unit },
    };
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const track = document.createElement('div');
  track.className = 'about-scroll-track';
  main.before(track);
  track.append(main);
  let enabled = false;
  let unit = innerHeight;
  let start = unit;
  let progress = 0;
  let queued = false;
  let arrivalFinished = reduced.matches || !!location.hash;
  let arrivalTravel = arrivalFinished ? 0 : .3;
  let arrivalRunning = false;
  let arrivalStart = null;
  let pageReady = document.documentElement.dataset.pageReady === 'true'
    || !document.documentElement.classList.contains('is-entering');
  let fontsReady = !document.fonts;
  const move = (element, x, y) => { element.style.transform = `translate3d(${x}px,${y}px,0)`; };
  const show = (element, visible) => { element.style.visibility = visible ? 'visible' : 'hidden'; };
  const jump = top => window.scrollTo({ top, behavior: 'instant' });

  function paint() {
    queued = false;
    if (!enabled) return;
    let position = scrollY - start;
    const length = CYCLE * unit * PACE;
    if (position < 0 || position >= length) {
      position = wrap(position, length);
      jump(start + position);
    }
    progress = position / (unit * PACE);
    const f = aboutFrame(progress, dist);
    main.style.setProperty('--about-split', `${f.split * 100}%`);
    // Scroll can take over immediately; the arrival never locks input.
    if (progress >= .5) { arrivalFinished = true; arrivalTravel = 0; }
    const entrance = arrivalTravel * Math.max(0, 1 - progress / .5);
    const wordTravel = (f.hero.words + entrance) * Math.max(unit, innerWidth * .7);
    sections.hero.style.setProperty('--meet-travel', `${wordTravel}px`);
    sections.hero.style.setProperty('--baba-travel', `${wordTravel}px`);
    document.body.classList.remove('about-arrival-pending');
    show(sections.hero, f.showHero);
    show(sections.closing, f.closing.visible);
    for (const key of ['story', 'food', 'place']) {
      show(sections[key], f[key].visible);
      // Both colour copies of the paragraph read this one offset, so it moves as a single block.
      sections[key].style.setProperty('--copy-y', `${f[key].text * unit}px`);
      move(images[key], f[key].image * innerWidth, 0);
    }
    // The message, question and CTA leave together through the orange.
    for (const child of sections.closing.children) move(child, 0, f.closing.y * unit);
    for (const [key, section] of Object.entries(sections)) section.inert = key !== f.active;
    const inset = innerWidth <= 700 ? 10 : 12;
    nav.hidden = !f.nav;
    nav.style.setProperty('--hero-nav-top', `${inset}px`);
    // The nav stays on screen; it turns light whenever the black plane is behind it.
    const navMid = inset + (nav.offsetHeight || 44) / 2;
    nav.classList.toggle('is-on-dark', f.split * unit < navMid);
  }

  function requestPaint() {
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }

  function arrivalTick(time) {
    if (arrivalFinished || !enabled) return;
    if (arrivalStart === null) arrivalStart = time;
    arrivalTravel = arrivalWords(time - arrivalStart);
    if (arrivalTravel === 0) arrivalFinished = true;
    paint();
    if (!arrivalFinished) requestAnimationFrame(arrivalTick);
  }

  function startArrival() {
    if (!enabled || arrivalFinished || arrivalRunning || !pageReady || !fontsReady) return;
    arrivalRunning = true;
    requestAnimationFrame(arrivalTick);
  }

  function measure() {
    const wasEnabled = enabled;
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;height:100dvh;pointer-events:none;visibility:hidden';
    document.body.append(probe);
    unit = probe.getBoundingClientRect().height || innerHeight;
    probe.remove();
    enabled = !reduced.matches;
    document.body.classList.toggle('about-motion', enabled);
    if (enabled) {
      measureCopy();
      track.style.height = `${(CYCLE * PACE + 3) * unit}px`;
      start = track.getBoundingClientRect().top + scrollY + unit;
      jump(start + progress * unit * PACE);
      paint();
    } else {
      arrivalFinished = true;
      arrivalTravel = 0;
      document.body.classList.remove('about-arrival-pending');
      track.style.height = '';
      for (const section of Object.values(sections)) {
        section.inert = false;
        section.removeAttribute('style');
      }
      for (const element of [...Object.values(images), ...sections.closing.children]) element.style.removeProperty('transform');
      main.style.removeProperty('--about-split');
      nav.hidden = false;
      nav.style.removeProperty('--hero-nav-top');
      nav.classList.remove('is-on-dark');
      if (wasEnabled) jump(0);
    }
  }

  const destinations = { 'our-story': 2.5, 'about-food-title': 4.2, 'about-neighbourhood-title': 5.9, 'about-last-title': 8.6, 'about-page-title': 0 };
  function goToHash(hash) {
    const target = document.getElementById(hash);
    if (!target) return;
    if (enabled) {
      jump(start + (destinations[hash] ?? 0) * unit * PACE);
      paint();
    } else target.scrollIntoView();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    goToHash('our-story');
  });
  nav.querySelector('[aria-current="page"]').addEventListener('click', event => {
    if (!enabled) return;
    event.preventDefault();
    jump(start);
    paint();
  });
  addEventListener('scroll', requestPaint, { passive: true });
  addEventListener('resize', measure);
  addEventListener('pageshow', requestPaint);
  addEventListener('hashchange', () => goToHash(decodeURIComponent(location.hash.slice(1))));
  reduced.addEventListener('change', measure);
  addEventListener('baba:page-ready', () => { pageReady = true; startArrival(); });
  // A failed transition dependency must not leave the words submerged forever.
  setTimeout(() => { pageReady = true; startArrival(); }, 4200);
  measure();
  startArrival();
  document.fonts?.ready.then(() => {
    fontsReady = true;
    measure();
    if (location.hash) goToHash(decodeURIComponent(location.hash.slice(1)));
    startArrival();
  });
}

})();
