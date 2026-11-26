/* Have It Your Way: edit the choices here. The page builds itself from these lists. */
export const BASES = [
  { id: 'wrap', label: 'Wrap' },
  { id: 'rice-box', label: 'Box' },
  { id: 'salad-box', label: 'Salad Box' }
];

/* One protein is included. Any extra one costs more. */
export const PROTEINS = [
  { id: 'lamb-shawarma', label: 'Lamb Shawarma' },
  { id: 'chicken-shawarma', label: 'Chicken Shawarma' },
  { id: 'mix-shawarma', label: 'Mix Shawarma' },
  { id: 'falafel', label: 'Falafel' },
  { id: 'halloumi', label: 'Grilled Halloumi' },
  { id: 'lamb-kafta', label: 'Spiced Lamb Kafta' },
  { id: 'chicken-taouk', label: 'Chicken Shish Taouk' },
  { id: 'prawns', label: 'Grilled Prawns' }
];

const choices = labels => labels.map(label => ({ id: label.toLowerCase().replace(/ /g, '-'), label }));
export const SALADS = choices(['Houmous', 'Baba Ghanouj', 'Fattoush', 'Tabbouleh', 'Lettuce', 'Sliced Tomato',
  'Cucumber', 'Red Cabbage', 'Pickled Cucumber', 'Onion Parsley Sumac', 'Pitted Olives']);
export const SAUCES = choices(['Garlic', 'Tahini', 'Tzatziki', 'Harissa']);

/* Ready-made dishes, as on the printed menu. "inside" is the ingredient line on each tile; veg marks vegetarian. */
export const BOXES = [
  { name: 'Chicken Run', inside: 'Chicken shawarma, rice, fattoush, houmous & garlic sauce' },
  { name: 'Silence of the Lamb', inside: 'Lamb shawarma, rice, tabbouleh, baba ghanouj & tahini' },
  { name: 'The Godfather', inside: 'Chicken & lamb shawarma, rice, fattoush, tabbouleh, houmous, tahini & garlic sauce' },
  { name: 'Holy Falafel', veg: true, inside: 'Falafel, fattoush, tabbouleh, houmous, red cabbage, pickles, tahini & harissa' },
  { name: 'The Greek', veg: true, inside: 'Halloumi cheese, fattoush, red cabbage, houmous, olives, tzatziki & garlic' },
  { name: 'Prince of Persia', inside: 'Spiced lamb kafta, rice, tabbouleh, houmous, tzatziki & harissa' },
  { name: 'Goldfinger', inside: 'Chicken taouk, rice, fattoush, houmous, pickles & garlic sauce' },
  { name: 'The Fisherman', inside: 'Grilled prawns, rice, tabbouleh, houmous, garlic mayo & harissa' }
];

/* Top row, then bottom row. */
export const WRAPS = [
  { name: 'Chicken Shawarma', inside: 'Sliced marinated chicken with pickled cucumber, tomato & garlic sauce' },
  { name: 'Chicken Shish Taouk', inside: 'Grilled marinated chicken breast cubes with tomato, pickled cucumber & garlic sauce' },
  { name: 'Lamb Shawarma', inside: 'Sliced marinated lamb with tomato, red onion, parsley, pickles & tahini sauce' },
  { name: 'Spiced Lamb Kafta', inside: 'Skewer of minced lamb with houmous, pickled cucumber, tomato, red onion & parsley' },
  { name: 'Mix Shawarma', inside: 'Sliced marinated chicken & lamb with pickled cucumber, tomato & garlic sauce' },
  { name: 'Grilled Prawns', inside: 'Grilled prawns with lettuce, tomato & garlic mayo' },
  { name: 'Falafel', veg: true, inside: 'Falafel, houmous, pickles, tomato, red cabbage, parsley & tahini sauce' },
  { name: 'Grilled Halloumi', veg: true, inside: 'Halloumi with fresh mint, tomato, cucumber & olives' }
];

export const MEZZE = [
  { name: 'Dips', veg: true, inside: 'Houmous or baba ghanouj' },
  { name: 'Salads', veg: true, inside: 'Tabbouleh or fattoush' },
  { name: 'Falafel', veg: true, inside: 'Our secret recipe, crispy on the outside and succulent on the inside' },
  { name: 'Halloumi', veg: true, inside: 'Lebanon’s favourite cheese' },
  { name: 'Spring Rolls', inside: 'Chicken or lamb shawarma' },
  { name: 'Wings', inside: 'Six grilled chicken wings' },
  { name: 'Fries', veg: true, inside: 'Plain or sumac' },
  { name: 'Bread & Rice', veg: true, inside: 'Lebanese bread or Lebanese rice' }
];

/* Price of each extra protein, e.g. '£2.00'. null shows "costs extra". */
export const EXTRA_PROTEIN_PRICE = null;

/* Paste the restaurant's full https links. A button stays switched off while its link is null. */
export const DELIVERY = [
  { id: 'deliveroo', label: 'Deliveroo', url: 'https://deliveroo.co.uk/menu/London/hammersmith/baba-g' }
];
