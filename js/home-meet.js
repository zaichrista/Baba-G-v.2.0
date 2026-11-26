/* Fit visible letter edges to matching boxes, mirrored about the section centre. */
(() => {
  const words = document.querySelectorAll('.home-meet-word');
  if (!words.length) return;
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return;
  const fit = () => words.forEach(word => {
    const text = word.querySelector('text');
    const style = getComputedStyle(text);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const bounds = context.measureText(text.textContent);
    const width = bounds.actualBoundingBoxLeft + bounds.actualBoundingBoxRight;
    const height = bounds.actualBoundingBoxAscent + bounds.actualBoundingBoxDescent;
    if (width > 0 && height > 0) {
      word.setAttribute('viewBox', `${-bounds.actualBoundingBoxLeft} ${-bounds.actualBoundingBoxAscent} ${width} ${height}`);
    }
  });
  const section = document.querySelector('.home-meet');
  const button = section.querySelector('.home-meet-link');
  const svg = section.querySelector('.home-meet-type');
  const spaceWords = () => {
    const height = svg.getBoundingClientRect().height;
    if (!height) return;
    // Convert the button's quarter-height gap to the SVG's 800-unit canvas.
    const gap = button.getBoundingClientRect().height / 4 * 800 / height;
    const wordHeight = Math.max(0, 380 - gap / 2);
    const wordWidth = 630 * wordHeight / 380;
    words.forEach(word => {
      word.setAttribute('height', wordHeight);
      word.setAttribute('width', wordWidth);
    });
    words[1].setAttribute('x', 980 - wordWidth);
    words[1].setAttribute('y', 400 + gap / 2);
  };
  fit();
  spaceWords();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(spaceWords);
    observer.observe(section);
    observer.observe(button);
  } else {
    addEventListener('resize', spaceWords);
  }
  document.fonts && document.fonts.ready.then(() => { fit(); spaceWords(); });
})();
