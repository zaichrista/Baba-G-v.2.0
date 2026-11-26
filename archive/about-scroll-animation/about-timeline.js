(() => {
// Distances are viewport fractions. The page stays split half orange, half black throughout.
const CYCLE = 10;
// Scroll distance per timeline unit, as a share of the viewport height. Below 1 shortens every scroll.
const PACE = .4;
// While a block is being read it keeps creeping away from the line, so no scroll is ever wasted.
const DRIFT = .04;
// The closing words creep too, as a share of their own height.
const CLOSING_DRIFT = .12;
const range = (p, from, to) => Math.max(0, Math.min(1, (p - from) / (to - from)));
const wrap = (position, length) => ((position % length) + length) % length;
// Travel needed for a paired swap: the arriving paragraph starts level with the departing one's
// top edge (2 gaps + its own height), and the departing one must clear the line (gap + its height).
const swapTravel = (gap, leaving, arriving) => Math.max(2 * gap + arriving, gap + leaving);
function aboutFrame(p, dist = {}) {
  // Two different paragraphs share the split line as a mask. The orange-on-black one lives
  // just below it, the black-on-orange one just above it, each hugging the centre of the page.
  // Each is revealed by crossing the line and hidden by crossing back, and a panel's paragraph
  // always starts on the opposite side of the line from where it rests (side: +1 below, -1 above).
  // Photos slide in from the left, stack on one another, then leave together.
  // dist[key] = { in, out } in viewport fractions: how far the paragraph travels to get from
  // fully hidden to resting (in) and from resting to fully hidden (out). For a paired swap the
  // leaving paragraph's `out` and the arriving one's `in` are the same number, so they move in
  // exact lockstep and the incoming text appears exactly where the outgoing text vanishes.
  const panel = (key, enter, settled, leave, gone, side) => {
    const d = { in: .5, out: .5, ...dist[key] };
    const inn = 1 - range(p, enter, settled);
    const out = range(p, leave, gone);
    const held = range(p, settled, leave);
    const photoIn = 1 - range(p, enter, settled);
    const photoOut = range(p, 6.5, 7.2);
    return { text: -side * (d.in * inn - DRIFT * held + (d.out + DRIFT) * out), image: -.5 * (photoIn + photoOut),
      imageVisible: p >= enter && p < 7.2, visible: p >= enter && p < gone };
  };
  // Each handover shares one window, so something is always arriving as something leaves.
  const story = panel('story', .5, 1.3, 2.5, 3.3, -1); // black on orange, as BABA goes
  const food = panel('food', 2.5, 3.3, 4.5, 5.3, 1);   // orange on black
  const place = panel('place', 4.5, 5.3, 6.5, 7.3, -1); // black on orange
  // Closing words: 1 hidden, 0 arrived, then creeping outwards until they turn back.
  const closingWords = (from, to) => {
    const held = range(p, to, 8.5), out = range(p, 8.5, 9.2);
    return 1 - range(p, from, to) - CLOSING_DRIFT * held + (1 + CLOSING_DRIFT) * out;
  };
  return {
    // The words start moving with the very first scroll and are still arriving until the loop point.
    hero: { words: .3 * (p < 9.2 ? range(p, 0, 1.3) : 1 - range(p, 9.2, CYCLE)) },
    split: .5,
    story, food, place,
    // The lower half arrives while the third text leaves; the upper half follows once its space is clear.
    closing: {
      top: closingWords(7.1, 7.7),
      bottom: closingWords(6.5, 7.3),
      visible: p >= 6.5 && p < 9.2,
    },
    showHero: p < 1.3 || p >= 9.2,
    nav: true,
    active: p < .9 ? 'hero' : p < 2.9 ? 'story' : p < 4.9 ? 'food' : p < 6.9 ? 'place' : p < 9.2 ? 'closing' : 'hero',
  };
}

  globalThis.BabaAboutTimeline = { CYCLE, PACE, DRIFT, range, wrap, aboutFrame, swapTravel };
})();
