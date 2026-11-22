(() => {
// Distances are viewport fractions. The split stays fixed until the closing wipe.
const CYCLE = 10.7;
// Scroll distance per timeline unit, as a share of the viewport height. Below 1 shortens every scroll.
const PACE = .75;
const range = (p, from, to) => Math.max(0, Math.min(1, (p - from) / (to - from)));
const wrap = (position, length) => ((position % length) + length) % length;
// Travel needed for a paired swap: the arriving paragraph starts level with the departing one's
// top edge (2 gaps + its own height), and the departing one must clear the line (gap + its height).
const swapTravel = (gap, leaving, arriving) => Math.max(2 * gap + arriving, gap + leaving);
const arrivalWords = elapsed => .3 * (1 - Math.min(1, Math.max(0, elapsed / 950))) ** 3;
function aboutFrame(p, dist = {}) {
  // Two different paragraphs share the split line as a mask. The orange-on-black one lives
  // just below it, the black-on-orange one just above it, each hugging the centre of the page.
  // Each is revealed by crossing the line and hidden by crossing back, and a panel's paragraph
  // always starts on the opposite side of the line from where it rests (side: +1 below, -1 above).
  // Photos slide in from / out to the left, the next arriving as the last departs.
  // dist[key] = { in, out } in viewport fractions: how far the paragraph travels to get from
  // fully hidden to resting (in) and from resting to fully hidden (out). For a paired swap the
  // leaving paragraph's `out` and the arriving one's `in` are the same number, so they move in
  // exact lockstep and the incoming text appears exactly where the outgoing text vanishes.
  const panel = (key, enter, settled, leave, gone, side) => {
    const d = { in: .5, out: .5, ...dist[key] };
    const inn = 1 - range(p, enter, settled);
    const out = range(p, leave, gone);
    const photoIn = 1 - range(p, enter + .35, settled + .15);
    const photoOut = range(p, leave, leave + .6);
    return { text: -side * (d.in * inn + d.out * out), image: -.5 * (photoIn + photoOut), visible: p >= enter && p < gone };
  };
  const story = panel('story', 1.2, 2.0, 3.0, 3.8, 1);    // orange on black: drops in from the orange, rises back into it
  const food = panel('food', 3.0, 3.8, 4.6, 5.4, -1);     // black on orange: rises in from the black, sinks back into it
  const place = panel('place', 4.6, 5.4, 6.4, 7.2, 1);
  return {
    // Full viewport from the opening frame; hold the phrase for half a scroll.
    hero: { words: .3 * (p < 9 ? range(p, .5, 1.2) : 1 - range(p, 9.7, 10.2)) },
    split: .5 * (1 - range(p, 7.2, 8)) + .5 * range(p, 9, 9.7),
    story, food, place,
    closing: { y: .55 * (1 - range(p, 7.7, 8.3)) - .8 * range(p, 9, 9.7), visible: p >= 7.7 && p < 9.7 },
    showHero: p < 1.2 || p >= 9.7,
    nav: true,
    active: p < 1.7 ? 'hero' : p < 3.4 ? 'story' : p < 5.0 ? 'food' : p < 7.2 ? 'place' : p < 9.7 ? 'closing' : 'hero',
  };
}

  globalThis.BabaAboutTimeline = { CYCLE, PACE, range, wrap, aboutFrame, arrivalWords, swapTravel };
})();
