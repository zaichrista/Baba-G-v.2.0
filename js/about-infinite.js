/* Makes the About page scroll forever. Scrolling stays the browser's own: nothing is animated.
   A copy of the page sits above the real one, and the scroll position hops by exactly one
   page length between two identical views. */
(() => {
  const cycle = document.querySelector('.about-cycle');
  if (!cycle) return;

  const copy = cycle.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
  copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
  cycle.before(copy);

  let length = 0;
  const measure = () => {
    const next = cycle.offsetTop - copy.offsetTop;
    // Phone toolbars fire resize while swiping; only reposition if the page really changed height.
    if (next === length) return;
    const progress = length ? (scrollY - length) / length : 0;
    length = next;
    scrollTo({ top: length * (1 + progress), behavior: 'instant' });
  };
  const wrap = () => {
    if (scrollY < length * .5) scrollTo({ top: scrollY + length, behavior: 'instant' });
    else if (scrollY >= length * 1.5) scrollTo({ top: scrollY - length, behavior: 'instant' });
  };

  history.scrollRestoration = 'manual';
  measure();
  addEventListener('scroll', wrap, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
})();
