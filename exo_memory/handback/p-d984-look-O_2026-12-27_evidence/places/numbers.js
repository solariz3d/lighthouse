// mocks/places/numbers.js: EVERY NUMBER OF THE NAME AND THE MENU, in one place. The game's script is written from this file.
// Lengths are in u: a 1080th of the height of the screen the driver looks at (with three screens, the middle one). x counts from that screen's middle, y from its top.
// The menu has to fit whole: there a u is a 1080th of the height or a 1920th of the width, whichever is smaller, and it stands in the middle.
// Times are seconds from the start of the name or of the menu. Colours are red, green, blue 0..255 and how solid 0..1. The one angle is the hub's: 12 degrees.
var N = {
  SLANT: Math.tan(12 * Math.PI / 180),
  colour: { ink: [15, 18, 34], panel: [26, 31, 58], edge: [70, 79, 134], paper: [245, 242, 234], dim: [163, 170, 203], live: [255, 45, 135], mine: [21, 87, 217], act: [255, 194, 26], water: [62, 104, 176] },
  // curves, u from 0 to 1
  ease: { out: (u) => 1 - Math.pow(1 - u, 4), in: (u) => u * u * u, both: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2) },
  name: {
    all: 4.0,
    shade: { h: 300, solid: 0.62, in: [0, 0.3], out: [3.5, 4.0] },                 // ink from the screen's top edge down to nothing: the tinted strip of a windscreen
    letters: { font: 'semibold', size: 112, track: 9, space: -9, most: 1240, foot: 158, from: 104, start: 0.6, each: 0.022, takes: 0.4, leave: 3.36, gone: 0.3, drop: [0, 4, 0.55] },   // foot: the letters' foot. space: how much more or less a gap between two words is. from: how far below it each one starts, hidden behind the line. most: a longer name is set smaller. drop: right, down, how solid its shadow
    line: { y: 176, w: 4, over: 46, grow: [0, 0.5, 'both'], flat: [0.3, 0.76, 'both'], leave: [3.34, 3.9, 'in'], tall: 62, points: 48, drop: [0, 3, 0.5] },   // the road, bent as it is on the map, that goes flat. over: past the name on each side. tall: half the height a bent road may take
    car: { w: 26, h: 12 },                                                        // the slab that runs at the road's end, stands under the name's middle, and drives off
    rest: { at: [0.5, 0.95, 'out'] },                                             // from the road's end back to the middle
    small: { font: 'semibold', size: 30, track: 3, foot: 216, in: [0.85, 1.15], out: [3.3, 3.5] },
  },
  note: { all: 3.0, font: 'semibold', size: 44, track: 2, foot: 128, in: [0, 0.2], out: [2.7, 3.0] },   // one plain line in the name's place: why the menu stays shut
  menu: {
    cover: [0, 0.22], land: [0.2, 0.7], spread: [0.12, 1.4, 'both'], reach: 14000, marks: 1500, close: 0.18,   // spread: the roads grow from the car, `reach` metres in that time. marks: a place's mark grows while they go this many metres on past it
    map: { size: 1064, x: 390, y: 512, solid: 1, lean: 0.07, glide: 0.45 },        // size: the whole square of land. x: the map's middle from the screen's. lean: how much of the way to the picked place the map moves toward it
    road: { main: [2.6, 0.95], road: [1.9, 0.8], dirt: [1.3, 0.42], track: [3.2, 1] }, river: [6, 0.5],
    mark: { w: 24, h: 17, station: [32, 25], picked: 1.35, name: 24, gap: 6, pad: 9, moves: 0.24, west: 300 },
    you: { w: 30, h: 26, lift: 20, near: 250 },
    text: { x: -870, title: { font: 'semibold', size: 112, track: 3, foot: 470, most: 640 }, over: { size: 30, track: 3, foot: 356 }, rows: { size: 36, foot: 536, step: 50 }, rise: 0.32 },
    go: { x: -870, y: 660, w: 250, h: 62, size: 36 }, keys: { size: 25, foot: 962, step: 36 },
    veil: { from: -960, to: -120, solid: 0.94 },                                  // ink from the left edge to nothing, under the words
  },
  go: { close: [0, 0.32, 'in'], dark: 0.3, open: [0.62, 1.05, 'out'] },            // the dark moment: a slab of ink at the one angle comes over from the left, the car is moved, and it leaves to the right
};
