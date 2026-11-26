/* PIECE 5 — INFINITE SCROLL, HERO = FOOTER (wired in from 5-infinite-scroll-hero-footer.html)
   • The site's existing hero is cloned (one source, so they can never drift apart) and is the very last block of the page.
   • Lenis runs with infinite:true exactly as in the piece: scrolling past the bottom wraps to the top (and past the top wraps
     to the bottom). Hero and footer are the same block, so the jump is invisible.

   SEAMLESS WRAP — why there is a little extra code compared with the piece:
   The piece's hero is exactly one viewport tall, so Lenis' default loop length (page height − viewport) equals the
   hero→footer distance. Here the hero is shorter than the viewport, so we (1) tell Lenis the true loop length and
   (2) append a clipped, inert copy of whatever sits right under the hero, filling the rest of the screen when the
   footer-hero is in view, so the last screen is pixel-identical to the first screen.
   Nothing else on the page is moved or restyled. */
(() => {
  /* Always open on the hero: the browser must not restore an old scroll position (on this looping page that can be
     the footer copy of the hero, with the closing section above it). Links with a #hash still go where they point. */
  try { history.scrollRestoration = 'manual'; } catch (e) {}  // (no-op outside a browser)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const main = document.querySelector('main');
  const hero = main && main.querySelector(':scope > .hero');
  const next = hero && hero.nextElementSibling;                   // the section visible under the hero
  if (!hero || !next || typeof Lenis === 'undefined') return;

  const strip = n => { n.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); n.removeAttribute('id'); };

  /* ---------- hero → footer copy ---------- */
  const copy = hero.cloneNode(true);
  copy.classList.add('hero-as-footer');
  copy.removeAttribute('aria-labelledby');
  copy.setAttribute('aria-label', 'Baba G');
  copy.setAttribute('role', 'contentinfo');
  strip(copy);
  copy.querySelectorAll('h1').forEach(n => n.remove());            // one <h1> per page
  main.insertAdjacentElement('afterend', copy);

  /* ---------- filler: the first pixels of the next section, shown under the footer-hero ----------
     Re-copied after the other pieces have initialised (curved title, first colour circle…) and after a resize,
     so it always matches what the top of the page shows. */
  const filler = document.createElement('div');
  filler.className = 'hero-as-footer-filler';
  filler.setAttribute('aria-hidden', 'true');
  filler.inert = true;
  copy.insertAdjacentElement('afterend', filler);
  const buildFiller = () => {
    const nextCopy = next.cloneNode(true);
    strip(nextCopy);
    // The loop joins the opening state, never a previously visited carousel colour.
    nextCopy.style.backgroundColor = '#1e1e1e';
    nextCopy.querySelectorAll('.c-promotions').forEach(n => n.style.setProperty('--promo-ink', 'var(--palette-paper)'));
    nextCopy.querySelectorAll('.c-promotions_track,.c-promotion_media').forEach(n => n.style.transform = 'none');
    nextCopy.querySelectorAll('.c-promotions_backsplash').forEach((n, i) => {
      n.style.transform = 'translate(-50%,-50%) scale(' + (i === 0 ? 1 : 0) + ')';
      n.style.zIndex = i === 0 ? '-10' : '-30';
    });
    filler.replaceChildren(nextCopy);
  };
  buildFiller();

  /* ============================ THE INFINITE SCROLL (as in the piece) ============================ */
  const lenis = new Lenis({
    duration: 1,
    smoothWheel: !reduced,
    infinite: true,                                   // ← wrap at both ends: the hero/footer swap is invisible
    syncTouch: !reduced,                              // phones: swipes only wrap if Lenis drives them too
    anchors: true,                                    // keeps the site's smooth #anchor scrolling now that Lenis owns scrolling
    easing: x => x === 1 ? 1 : 1 - Math.pow(2, -10 * x),
  });

  /* loop length = distance from the hero to its copy (cached; recomputed on resize) */
  let loop = 0;
  const measure = () => {
    const heroTop = hero.getBoundingClientRect().top + scrollY;
    const copyTop = copy.getBoundingClientRect().top + scrollY;
    loop = copyTop - heroTop;
    filler.style.height = Math.max(0, innerHeight - copy.offsetHeight) + 'px';
  };
  Object.defineProperty(lenis.dimensions, 'limit', { get: () => ({ x: 0, y: loop }) });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  /* "Contact" in the hero nav: the contact strip is the end of the loop, so go UP to it instead of down through the page.
     The hero and its footer copy are identical, so scrolling up from the hero wraps to the end seamlessly. */
  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.site-nav a[href="#visit"]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    const target = loop - innerHeight;                     // contact strip sitting at the bottom of the window
    const up = ((lenis.scroll - target) % loop + loop) % loop;
    lenis.scrollTo(lenis.animatedScroll - up, { duration: reduced ? 0 : 1.4, immediate: reduced, force: true });
  }, true);

  let ft;   // the first colour circle takes 0.5s to grow in, so copy the section once things have settled
  const refresh = () => { measure(); lenis.resize(); ScrollTrigger.refresh(); clearTimeout(ft); ft = setTimeout(buildFiller, 900); };
  refresh();
  const toTop = () => { if (typeof location !== 'undefined' && location.hash) return; if (typeof scrollTo === 'function') scrollTo(0, 0); if (typeof lenis.scrollTo === 'function') lenis.scrollTo(0, { immediate: true, force: true }); };
  toTop();
  addEventListener('load', () => { refresh(); toTop(); });
  addEventListener('pageshow', e => { if (e.persisted) toTop(); });
  let rt; addEventListener('resize', () => { measure(); clearTimeout(rt); rt = setTimeout(refresh, 450); });
  document.fonts && document.fonts.ready.then(refresh);
})();
