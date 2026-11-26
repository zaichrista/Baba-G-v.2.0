import { MENU_ITEMS } from './menu-data.js';

/* Sections shown for now; the rest of the menu comes later. */
const SECTIONS = ['Wraps', 'Boxes', 'Mezze & sides'];
const TITLES = { 'Mezze & sides': 'Mezze' };

const TONES = { 'Wraps': 'yellow', 'Boxes': 'ink', 'Mezze & sides': 'cream', 'Build your own': 'yellow' };
const INTRO = {
  'Wraps': 'Warm Lebanese bread, packed full',
  'Boxes': 'Rice, bread and everything on top',
  'Mezze & sides': 'Small plates for sharing',
  'Build your own': 'Pick your base, fillings and sides'
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

function card(item, tone, index) {
  const art = item.image
    ? Object.assign(el('img', 'dish-img'), { src: item.image, alt: item.name, loading: 'lazy' })
    : el('span', 'dish-placeholder');
  if (!item.image) art.setAttribute('aria-hidden', 'true');

  const article = el('article', 'dish-card tone-' + tone);
  const head = el('div', 'dish-head');
  head.append(el('span', 'dish-format', item.format || item.section), el('span', 'dish-mark'));
  head.lastChild.setAttribute('aria-hidden', 'true');

  const info = el('div', 'dish-info');
  info.append(head, el('h3', 'dish-name', item.name));

  const panel = el('div', 'dish-panel');
  panel.append(art);

  const note = el('p', 'dish-note', `${TITLES[item.section] || item.section} · No. ${String(index).padStart(2, '0')}`);
  article.append(info, panel, note);
  return article;
}

const grid = document.getElementById('cards-grid');
const frag = document.createDocumentFragment();
for (const section of SECTIONS) {
  const items = MENU_ITEMS.filter(i => i.section === section);
  if (!items.length) continue;
  const tile = el('div', 'grid-tile');
  tile.append(el('h2', null, TITLES[section] || section), el('p', null, INTRO[section] || ''));
  frag.append(tile);
  items.forEach((item, i) => frag.append(card(item, TONES[section] || 'yellow', i + 1)));
}
grid.replaceChildren(frag);

/* Hover: the dish image eases up in scale (desktop only). */
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
function bindHover() {
  if (innerWidth <= 991 || !window.gsap || reduced) return;
  grid.querySelectorAll('.dish-card').forEach(c => {
    const art = c.querySelector('.dish-img,.dish-placeholder');
    gsap.set(art, { scale: .7 });
    c.addEventListener('mouseenter', () => gsap.to(art, { scale: .8, duration: .8, ease: 'expo.out', overwrite: true }));
    c.addEventListener('mouseleave', () => gsap.to(art, { scale: .7, duration: .35, ease: 'power2.out', overwrite: true }));
  });
}
bindHover();
