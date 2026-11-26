/* Review hearts: spawn just under the top edge of Find us and float up like live "likes". */
(() => {
  const section = document.getElementById('reviews');
  const stack = document.querySelector('.closing-stack');
  const wrap = section && section.querySelector('.reviews-title-wrap');
  if (!wrap || !stack || !wrap.animate) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 767px)');
  const HEART = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#ff3040"/><path fill="#fff" d="M20 30.5C13 25.6 9.5 21.8 9.5 17.2c0-3.3 2.5-5.7 5.600-5.700 2 0 3.800 1 4.900 2.700 1.100-1.700 2.900-2.700 4.900-2.700 3.100 0 5.600 2.4 5.600 5.700 0 4.600-3.500 8.400-10.500 13.300z"/></svg>';

  const layer = document.createElement('div');
  layer.className = 'review-hearts';
  layer.setAttribute('aria-hidden', 'true');
  wrap.appendChild(layer);

  const between = (min, max) => min + Math.random() * (max - min);

  function spawn(side){
    const card = section.querySelector('.review-listing-item');
    const area = layer.getBoundingClientRect();
    const floor = stack.getBoundingClientRect().top;                    // top edge of Find us
    const ceiling = Math.max(0, section.getBoundingClientRect().top);   // never float above the reviews
    const climb = floor - ceiling;
    if (floor > innerHeight || climb < 200) return;                     // reviews not on screen

    const size = narrow.matches ? between(20, 28) : between(30, 46);
    const gutter = (document.documentElement.clientWidth - card.offsetWidth) / 2;
    const centre = Math.max(gutter / 2, size / 2 + 10);                 // middle of the side space
    const x = (side < 0 ? centre : document.documentElement.clientWidth - centre) - area.left - size / 2;
    const y = floor - area.top + 4;                                     // fully hidden behind Find us
    const rise = climb * between(.6, .92);
    const sway = (narrow.matches ? between(5, 10) : between(14, 34)) * (Math.random() < .5 ? -1 : 1);
    const drift = narrow.matches ? 0 : between(-30, 30);

    const heart = document.createElement('span');
    heart.className = 'review-heart';
    heart.style.width = heart.style.height = size + 'px';
    heart.innerHTML = HEART;
    layer.appendChild(heart);

    const frames = [];
    for (let i = 0; i <= 12; i++){
      const t = i / 12;
      const dx = Math.sin(t * Math.PI * 2.5) * sway * Math.min(1, t * 3) + drift * t;
      const scale = t < .2 ? .6 + t * 2 : 1 - Math.max(0, t - .65) * 1.1;
      frames.push({
        offset: t,
        opacity: t < .65 ? 1 : (1 - t) / .35,
        transform: `translate(${x + dx}px,${y - rise * (1 - Math.pow(1 - t, 1.4))}px) scale(${scale})`
      });
    }
    heart.animate(frames, { duration: between(2800, 4200), easing: 'linear', fill: 'both' })
      .onfinish = () => heart.remove();
  }

  /* each side keeps its own irregular rhythm so the two streams don't pulse together */
  function stream(side){
    if (!document.hidden && !reduced.matches) spawn(side);
    setTimeout(() => stream(side), between(260, 720));
  }
  stream(-1);
  stream(1);
})();
