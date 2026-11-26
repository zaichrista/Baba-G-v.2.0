(function(){
  const root = document.documentElement;
  const hero = document.querySelector('main > .hero');
  const g = hero && hero.querySelector('.gold-frame .g-mark');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const done = () => root.classList.remove('g-smack-pending');
  if (!g || !g.animate || reduced.matches) { done(); return; }
  const frame = g.parentNode;
  const words = [frame.querySelector('.baba-mark'), frame.querySelector('.lg-mark')].filter(Boolean);
  let animations = [], timer, fallback, generation = 0;
  let ready = root.dataset.pageReady === 'true', started = false;
  // A cold-cache SVG may finish decoding after the whole impact has elapsed.
  const assets = Promise.allSettled([g, ...words].map(img =>
    typeof img.decode === 'function' ? img.decode() : Promise.resolve()
  ));
  function reset(){
    ++generation;
    clearTimeout(timer);
    animations.forEach(a => a.cancel());
    animations = [];
    hero.querySelectorAll('.smack-ring,.smack-flash').forEach(n => n.remove());
    words.forEach(n => n.style.opacity = '');
    done();
  }
  function animate(el, frames, options){
    const a = el.animate(frames, options);
    animations.push(a);
    return a;
  }
  function play(){
    reset();
    if (reduced.matches) return;
    // One clock owns the hit, lettering and shake; delayed callbacks cannot drift apart.
    animate(g, [
      {opacity:0,transform:'translateX(-50%) scale(9) rotate(-14deg)',offset:0,easing:'cubic-bezier(.75,0,1,.7)'},
      {opacity:1,transform:'translateX(-50%) scale(9) rotate(-14deg)',offset:.04,easing:'cubic-bezier(.75,0,1,.7)'},
      {opacity:1,transform:'translateX(-50%) scale(.82,.78) rotate(2deg)',offset:.52,easing:'ease-out'},
      {opacity:1,transform:'translateX(-50%) scale(1.1,1.12) rotate(-1deg)',offset:.72,easing:'ease-in-out'},
      {opacity:1,transform:'translateX(-50%) scale(.97) rotate(.5deg)',offset:.86},
      {opacity:1,transform:'translateX(-50%) scale(1) rotate(0)',offset:1}
    ], {duration:1000,fill:'backwards'});
    words.forEach((el,i) => animate(el, [{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'blur(0)'}],
      {delay:600+i*140,duration:350,easing:'ease-out',fill:'backwards'}));
    Array.from(hero.children).forEach(el => animate(el,
      [{translate:'0 0'},{translate:'-14px 10px'},{translate:'12px -9px'},{translate:'-9px -6px'},{translate:'7px 6px'},{translate:'-3px 2px'},{translate:'0 0'}],
      {delay:520,duration:420,easing:'ease-out'}));
    const ring = document.createElement('div'); ring.className='smack-ring'; hero.appendChild(ring);
    animate(ring, [{opacity:.9,transform:'translate(-50%,-50%) scale(.2)',borderWidth:'14px'},
      {opacity:0,transform:'translate(-50%,-50%) scale(4)',borderWidth:'1px'}],
      {delay:520,duration:800,easing:'cubic-bezier(.1,.7,.2,1)'}).onfinish = () => ring.remove();
    const flash = document.createElement('div'); flash.className='smack-flash'; hero.appendChild(flash);
    animate(flash, [{opacity:.95},{opacity:0}], {delay:520,duration:420,easing:'ease-out'}).onfinish = () => flash.remove();
  }
  function schedule(){
    if (!ready || started || reduced.matches || document.visibilityState === 'hidden') return;
    reset();
    root.classList.add('g-smack-pending');
    const current = generation;
    assets.then(() => {
      if (current !== generation || started || document.visibilityState === 'hidden') return;
      // Give the revealed page a paint before starting the animation clock.
      timer = setTimeout(() => {
        if (current !== generation || document.visibilityState === 'hidden') return;
        started = true;
        play();
      }, 150);
    });
  }
  function pageReady(){
    clearTimeout(fallback);
    ready = true;
    schedule();
  }
  addEventListener('baba:page-ready', pageReady);
  addEventListener('pagehide', () => {
    clearTimeout(fallback);
    ready = false;
    started = false;
    reset();
  });
  // A restored page does not fire load, and must not depend on the transition library.
  addEventListener('pageshow', e => { if (e.persisted) pageReady(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      reset();
      started = false;
    } else schedule();
  });
  reduced.addEventListener('change', () => {
    reset();
    if (!reduced.matches) schedule();
  });
  // Cover scripts loaded after readiness, and a missing/failed transition library.
  // Keep the fallback separate: resetting animation timers must not cancel it.
  if (ready) schedule();
  else fallback = setTimeout(pageReady, 4200);
})();
