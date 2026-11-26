import { MENU_ITEMS, MENU_SECTIONS } from './menu-data.js';

// One spread per menu section: chapter title on the left, dishes on the right.
const spreads = MENU_SECTIONS.map((section, i) => ({
  section,
  number: String(i + 1).padStart(2, '0'),
  items: MENU_ITEMS.filter(item => item.section === section),
  folio: [i * 2 + 1, i * 2 + 2]
}));

const $ = id => document.getElementById(id);
const slotLeft = $('slot-left'), slotRight = $('slot-right'), spreadEl = $('spread');
const tabsEl = $('chapter-tabs'), prevBtn = $('prev'), nextBtn = $('next'), statusEl = $('book-status');
const stacked = matchMedia('(max-width:760px)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

function leftPage(sp) {
  const page = el('article', 'page page-left');
  page.append(el('span', 'chapter-no', sp.number), el('h2', 'chapter-title', sp.section));
  page.append(el('p', 'chapter-count', `${sp.items.length} ${sp.items.length === 1 ? 'dish' : 'dishes'}`));
  page.append(el('span', 'folio', sp.folio[0]));
  return page;
}

function rightPage(sp) {
  const page = el('article', 'page page-right');
  const list = el('ul', 'dish-list' + (sp.items.length > 8 ? ' two-col' : ''));
  for (const item of sp.items) list.append(el('li', 'dish', item.name));
  page.append(list, el('span', 'folio', sp.folio[1]));
  return page;
}

let current = 0, busy = false;

tabsEl.replaceChildren(...spreads.map((sp, i) => {
  const btn = el('button', 'chapter-tab', sp.section);
  btn.type = 'button';
  btn.addEventListener('click', () => go(i));
  return btn;
}));

function sync() {
  [...tabsEl.children].forEach((btn, i) => btn.setAttribute('aria-current', String(i === current)));
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === spreads.length - 1;
  statusEl.textContent = `${spreads[current].section}, page ${spreads[current].folio[0]} of ${spreads.length * 2}`;
}

function render() {
  slotLeft.replaceChildren(leftPage(spreads[current]));
  slotRight.replaceChildren(rightPage(spreads[current]));
  sync();
}

function go(target) {
  target = Math.max(0, Math.min(spreads.length - 1, target));
  if (busy || target === current) return;
  if (stacked.matches || reduced.matches) { current = target; render(); return; }

  const forward = target > current;
  const from = spreads[current], to = spreads[target];
  const leaf = el('div', 'leaf ' + (forward ? 'fwd' : 'bwd'));
  const front = el('div', 'face front'), back = el('div', 'face back');
  leaf.setAttribute('aria-hidden', 'true');

  // The incoming page is laid down beneath the leaf; the leaf carries the outgoing
  // page on its front and the other new page on its back.
  if (forward) {
    slotRight.replaceChildren(rightPage(to));
    front.append(rightPage(from)); back.append(leftPage(to));
  } else {
    slotLeft.replaceChildren(leftPage(to));
    front.append(leftPage(from)); back.append(rightPage(to));
  }
  leaf.append(front, back);
  spreadEl.append(leaf);

  busy = true;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    current = target;
    render();
    leaf.remove();
    busy = false;
  };
  leaf.addEventListener('transitionend', finish);
  setTimeout(finish, 1200);
  void leaf.offsetWidth;
  leaf.classList.add('turn');
}

prevBtn.addEventListener('click', () => go(current - 1));
nextBtn.addEventListener('click', () => go(current + 1));
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight') go(current + 1);
  if (e.key === 'ArrowLeft') go(current - 1);
});
// Clicking a page edge turns it, like a real book.
slotRight.addEventListener('click', e => { if (!e.target.closest('a,button')) go(current + 1); });
slotLeft.addEventListener('click', e => { if (!e.target.closest('a,button')) go(current - 1); });

render();
