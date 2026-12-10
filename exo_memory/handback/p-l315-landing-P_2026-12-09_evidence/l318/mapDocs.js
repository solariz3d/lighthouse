// D707 landing (P): MAP.md and CHANGELOG.md say the Drive layer is mounted, and the hub line stops describing the Drive page it replaced
'use strict';
const fs = require('fs'), dir = process.argv[2];
function edit(f, pairs) {
  const p = `${dir}/${f}`; let t = fs.readFileSync(p, 'utf8');
  for (const [a, b] of pairs) { const i = t.indexOf(a); if (i < 0 || t.indexOf(a, i + 1) >= 0) throw new Error(`${f}: not once: ${a.slice(0, 60)}`); t = t.slice(0, i) + b + t.slice(i + a.length); }
  fs.writeFileSync(p, t);
}
edit('MAP.md', [
  ["Drive is the round-2 mock's layout (addendum 5): the car and track cards side by side (Change car and Change track are the builder's `<details class=\"more\">` drop-down with rows the page draws), the conditions strip (time, weather), the stats strip (`#result`, the last result), and the race column on the right (`#left`, the builder's side panel: the session, its settings, the grid, DRIVE). ",
   "Drive is `app/home/drive/`'s mode layer (L318, below), which `page.js` mounts on the empty Drive page. "],
  ["`page.js` draws it with the racing FX", "`page.js` draws the bar and the tabs, mounts Settings and Drive, and owns the racing FX"],
  ["The car window is the slot `#car-stage`, which fills its card's picture frame (453 × 397 at 1400 × 860) and is never sized by its content (`contain: strict`), kept for the 3D showroom (L316). ", ""],
  ["(L318 C, D707, NOT YET MOUNTED: the landing adds it to `app/home/index.html` and `page.js`)",
   "(L318 C, D707; mounted at the L318 landing: `app/home/index.html` links `drive.css` after `home.css` and loads `session.js` and `layer.js` before `page.js`, whose `T180DriveLayer.mount` hands in the Home, the store, E's `cmQuickDrive` and the FX)"],
]);
edit('CHANGELOG.md', [["(`app/home/drive/`, not yet mounted).", "(`app/home/drive/`, mounted in place of the old Drive page and its race column)."]]);
console.log('MAP and CHANGELOG');
