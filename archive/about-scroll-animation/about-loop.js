(() => {
const { CYCLE, PACE, DRIFT, aboutFrame, wrap, swapTravel } = globalThis.BabaAboutTimeline;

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
  // One shared text size; shrink it only if some paragraph would not fit its half of the screen.
  function fitType() {
    main.style.removeProperty('--about-type');
    const blocks = Object.values(copy).filter(Boolean);
    // Leave space for the drift, and for the menu above the top half.
    const room = block => unit * (.47 - DRIFT) - (block === copy.food ? 8 : 60);
    let size = Math.max(18, Math.min(48, innerWidth * .03, unit * .054));
    main.style.setProperty('--about-type', `${size}px`);
    while (size > 14 && blocks.some(block => block.offsetHeight > room(block))) {
      size -= 1;
      main.style.setProperty('--about-type', `${size}px`);
    }
  }
  // Measure each paragraph so a swap's two halves move the same distance and stay glued together.
  function measureCopy() {
    const gap = .025 * unit;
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
  // Phones get a plain scrolling page: text on one half, photo on the other.
  const phone = matchMedia('(max-width: 700px)');
  const track = document.createElement('div');
  track.className = 'about-scroll-track';
  main.before(track);
  track.append(main);
  let enabled = false;
  let unit = innerHeight;
  let start = unit;
  let progress = 0;
  let queued = false;
  const move = (element, x, y) => { element.style.transform = `translate3d(${x}px,${y}px,0)`; };
  const show = (element, visible) => { element.style.visibility = visible ? 'visible' : 'hidden'; };
  const jump = top => window.scrollTo({ top, behavior: 'instant' });

  function read() {
    let position = scrollY - start;
    const length = CYCLE * unit * PACE;
    if (position < 0 || position >= length) {
      position = wrap(position, length);
      jump(start + position);
    }
    progress = position / (unit * PACE);
  }

  // Everything on screen is a direct function of the scroll position: no easing, no timers.
  function render() {
    const f = aboutFrame(progress, dist);
    const wordTravel = f.hero.words * Math.max(unit, innerWidth * .7);
    sections.hero.style.setProperty('--meet-travel', `${wordTravel}px`);
    sections.hero.style.setProperty('--baba-travel', `${wordTravel}px`);
    show(sections.hero, f.showHero);
    show(sections.closing, f.closing.visible);
    for (const key of ['story', 'food', 'place']) {
      show(sections[key], f[key].visible);
      // Both colour copies of the paragraph read this one offset, so it moves as a single block.
      sections[key].style.setProperty('--copy-y', `${f[key].text * unit}px`);
      show(images[key], f[key].imageVisible);
      move(images[key], f[key].image * innerWidth, 0);
    }
    sections.closing.style.setProperty('--ask-top', f.closing.top);
    sections.closing.style.setProperty('--ask-bottom', f.closing.bottom);
    for (const [key, section] of Object.entries(sections)) section.inert = key !== f.active;
    nav.hidden = !f.nav;
  }

  function paint() {
    queued = false;
    if (!enabled) return;
    read();
    render();
  }

  function requestPaint() {
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }

  function measure() {
    const wasEnabled = enabled;
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;height:100dvh;pointer-events:none;visibility:hidden';
    document.body.append(probe);
    unit = probe.getBoundingClientRect().height || innerHeight;
    probe.remove();
    enabled = !reduced.matches && !phone.matches;
    document.body.classList.toggle('about-motion', enabled);
    if (enabled) {
      fitType();
      measureCopy();
      track.style.height = `${(CYCLE * PACE + 3) * unit}px`;
      start = track.getBoundingClientRect().top + scrollY + unit;
      jump(start + progress * unit * PACE);
      paint();
    } else {
      track.style.height = '';
      for (const section of Object.values(sections)) {
        section.inert = false;
        section.removeAttribute('style');
      }
      for (const element of Object.values(images)) {
        element.style.removeProperty('transform');
        element.style.removeProperty('visibility');
      }
      main.style.removeProperty('--about-type');
      nav.hidden = false;
      if (wasEnabled) jump(0);
    }
  }

  const destinations = { 'our-story': 1.9, 'about-food-title': 3.9, 'about-neighbourhood-title': 5.9, 'about-last-title': 8.1, 'about-page-title': 0 };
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
  measure();
  document.fonts?.ready.then(() => {
    measure();
    if (location.hash) goToHash(decodeURIComponent(location.hash.slice(1)));
  });
}

})();
