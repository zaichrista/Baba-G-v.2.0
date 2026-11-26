/* Review collage: a pile of photos that covers the whole area at any window size. At each step the next photo is
   dropped on top — no transition.
   Coverage: the area is split into equal slots, and every print is large enough to hide its whole slot even after its
   tilt and offset. Each slot always keeps its newest prints, so no gap can open. */
(() => {
  const section = document.getElementById('reviews');
  const wrap = section && section.querySelector('.reviews-title-wrap');
  if (!wrap || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

  const INTERVAL = 600;   // ms between changes
  const COUNT = 13;       // assets/reviews/food-01.jpg … food-13.jpg
  const SLOTS = 6;        // roughly how many prints it takes to cover the area
  const DEPTH = 3;        // prints kept per slot
  const TILT = 8;         // maximum tilt, degrees
  const SHIFT = .04;      // maximum offset, as a share of the slot's shorter side

  const between = (min, max) => min + Math.random() * (max - min);
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);

  const pile = document.createElement('div');
  pile.className = 'review-collage';
  pile.setAttribute('aria-hidden', 'true');
  wrap.prepend(pile);

  const photos = Array.from({ length: COUNT }, (_, i) => {
    const img = new Image();
    img.alt = '';
    return img;
  });
  let slots = [], order = [], next = 0, timer = 0, visible = false, ready = false;

  /* drop the next photo onto a slot */
  function drop(slot){
    const photo = photos[next++ % COUNT];
    const img = photo.cloneNode();
    const turn = between(-TILT, TILT);
    const rad = Math.abs(turn) * Math.PI / 180;
    const shift = Math.min(slot.w, slot.h) * SHIFT;
    /* the smallest upright box that still hides the slot once rotated and moved */
    const needW = slot.w * Math.cos(rad) + slot.h * Math.sin(rad) + shift * 3;
    const needH = slot.h * Math.cos(rad) + slot.w * Math.sin(rad) + shift * 3;
    const scale = Math.max(needW / photo.naturalWidth, needH / photo.naturalHeight);   // one scale: aspect ratio kept
    img.style.width = Math.ceil(photo.naturalWidth * scale) + 'px';
    img.style.height = Math.ceil(photo.naturalHeight * scale) + 'px';
    img.style.left = slot.x + between(-shift, shift) + 'px';
    img.style.top = slot.y + between(-shift, shift) + 'px';
    img.style.setProperty('--turn', turn + 'deg');
    pile.appendChild(img);
    slot.prints.push(img);
    if (slot.prints.length > DEPTH) slot.prints.shift().remove();
  }

  /* (re)lay the whole pile for the current size */
  function build(){
    const W = pile.clientWidth, H = pile.clientHeight;
    if (!ready || !W || !H) return;
    const cols = Math.max(1, Math.round(Math.sqrt(SLOTS * W / H)));
    const rows = Math.max(1, Math.ceil(SLOTS / cols));
    const w = W / cols, h = H / rows;
    pile.replaceChildren();
    slots = Array.from({ length: cols * rows }, (_, i) =>
      ({ w, h, x: (i % cols + .5) * w, y: (Math.floor(i / cols) + .5) * h, prints: [] }));
    order = [];
    for (let layer = 0; layer < 2; layer++) shuffle([...slots]).forEach(drop);
  }

  function deal(){
    if (!slots.length) return;
    if (!order.length) order = shuffle([...slots]);
    drop(order.pop());
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync(){
    const run = ready && visible && !document.hidden && !reduced;
    if (run && !timer) timer = setInterval(deal, INTERVAL);
    if (!run && timer) { clearInterval(timer); timer = 0; }
  }

  /* fetch the photos shortly before the section arrives */
  const loader = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    loader.disconnect();
    Promise.all(photos.map((img, i) => {
      img.src = `assets/reviews/food-${String(i + 1).padStart(2, '0')}.jpg`;
      return img.decode().then(() => img, () => null);
    })).then(loaded => {
      const good = loaded.filter(Boolean);
      if (!good.length) return;
      photos.splice(0, photos.length, ...good);
      while (photos.length < COUNT) photos.push(good[photos.length % good.length]);
      ready = true;
      build();
      sync();
    });
  }, { rootMargin: '100% 0px' });
  loader.observe(section);

  new ResizeObserver(build).observe(pile);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(section);
  document.addEventListener('visibilitychange', sync);
})();
