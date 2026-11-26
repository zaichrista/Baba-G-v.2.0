import { BASES, PROTEINS, SALADS, SAUCES, BOXES, WRAPS, MEZZE, EXTRA_PROTEIN_PRICE } from './builder-data.js';

const $ = id => document.getElementById(id);

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

function chips(container, name, options, type) {
  $(container).replaceChildren(...options.map(option => {
    const label = el('label', 'byo-chip');
    const input = Object.assign(el('input'), { type, name, value: option.id });
    label.append(input, el('span', null, option.label));
    return label;
  }));
}
chips('byo-base', 'base', BASES, 'checkbox');
chips('byo-protein', 'protein', PROTEINS, 'checkbox');
chips('byo-extras', 'extras', PROTEINS, 'checkbox');
chips('byo-salads', 'salads', SALADS, 'checkbox');
chips('byo-sauces', 'sauces', SAUCES, 'checkbox');

/* Dish tiles: name and ingredients, nothing to press. */
function dishes(container, list) {
  $(container).replaceChildren(...list.map(dish => {
    const tile = el('article', 'byo-dish');
    tile.append(el('h3', null, dish.name), el('p', null, dish.inside));
    if (dish.veg) tile.append(el('small', null, 'Vegetarian'));
    return tile;
  }));
}
dishes('byo-box-items', BOXES);
dishes('byo-wrap-items', WRAPS);
dishes('byo-mezze-items', MEZZE);
$('byo-extra-price').textContent = EXTRA_PROTEIN_PRICE ? `+${EXTRA_PROTEIN_PRICE} each` : 'costs extra';
const showExtras = open => {
  $('byo-more').setAttribute('aria-expanded', String(open));
  $('byo-extras').hidden = !open;
};
$('byo-more').addEventListener('click', () => showExtras($('byo-extras').hidden));
$('byo-form').addEventListener('submit', event => event.preventDefault());
/* One base and one protein: picking another swaps it, tapping the same one again clears it. */
$('byo-form').addEventListener('change', ({ target }) => {
  if (!target.checked || !['base', 'protein'].includes(target.name)) return;
  for (const other of $('byo-form').querySelectorAll(`input[name="${target.name}"]`)) other.checked = other === target;
});

/* Section buttons. The address bar keeps the section, so menu.html#wraps opens on wraps. */
const tabs = [...document.querySelectorAll('[role=tab]')];
function openTab(tab, remember = true) {
  for (const other of tabs) {
    const active = other === tab;
    other.setAttribute('aria-selected', String(active));
    other.tabIndex = active ? 0 : -1;
    $(other.getAttribute('aria-controls')).hidden = !active;
  }
  if (remember) history.replaceState(history.state, '', '#' + tab.dataset.section);
}
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => openTab(tab));
  tab.addEventListener('keydown', event => {
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    openTab(target);
    target.focus();
  });
}
function openFromAddress() {
  const section = location.hash.slice(1);
  openTab(tabs.find(tab => tab.dataset.section === section) || tabs.find(tab => tab.dataset.section === 'your-way'), false);
}
addEventListener('hashchange', openFromAddress);

openFromAddress();
