/* About page photos travel faster than the text. Scrolling stays the browser's own:
   each photo is only nudged according to how far it is from the middle of the screen.
   Runs after about-infinite.js, so both copies of the page move alike. */
(() => {
  const SPEED = 1.35; // 1 = same speed as the text
  const shots = [...document.querySelectorAll('.about-shot')];
  const still = matchMedia('(prefers-reduced-motion:reduce), (max-width:700px)');

  const drift = () => {
    for (const shot of shots) {
      if (still.matches) { shot.style.removeProperty('--drift'); continue; }
      // offsetTop ignores the nudge itself, so this never feeds back on itself.
      const middle = shot.parentElement.getBoundingClientRect().top + shot.offsetTop;
      shot.style.setProperty('--drift', `${(middle - innerHeight / 2) * (SPEED - 1)}px`);
    }
  };

  drift();
  addEventListener('scroll', drift, { passive: true });
  addEventListener('resize', drift);
  addEventListener('load', drift);
  document.fonts?.ready.then(drift);
})();
