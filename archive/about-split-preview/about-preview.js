/* The only script on the preview: it makes the page loop. It never moves or animates anything.
   A copy of the page sits above the real one, and the scroll position hops by exactly one
   page length between two identical views. */
(() => {
  const cycle = document.querySelector('.about-cycle');
  const wide = matchMedia('(min-width: 701px)');
  if (!cycle || !wide.matches) return;

  const copy = cycle.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
  copy.querySelectorAll('a').forEach(link => { link.tabIndex = -1; });
  cycle.before(copy);

  let length = 0;
  const measure = () => {
    const progress = length ? (scrollY - length) / length : 0;
    length = cycle.offsetTop - copy.offsetTop;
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
