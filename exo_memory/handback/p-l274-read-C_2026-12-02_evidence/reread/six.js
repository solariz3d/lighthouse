'use strict';
const fs = require('fs'), d = process.argv[2];
const o = fs.readFileSync(d + '/old.md', 'utf8').split('\n'), n = fs.readFileSync(d + '/new.md', 'utf8').split('\n');
console.log('lines old', o.length, 'new', n.length);
const changed = []; for (let i = 0; i < Math.max(o.length, n.length); i++) if (o[i] !== n[i]) changed.push(i + 1);
console.log('changed lines', JSON.stringify(changed));
const want = {
  407: [' The night skies still looked low resolution and soft, and Glass\'s sky was too close to the others.', ' The stars were drawn as soft spots wider than a pixel, and Glass\'s sky was much like the others.'],
  427: [' (even turning a 1,000 m straight was not smooth)', ''],
  582: [' (lining the last turn up with the starting straight by hand was hard)', ''],
  598: [' (undoing the last piece lagged)', ''],
  687: [' (a 10 s freeze reads as broken)', ''],
  700: [': the loop is not closed until the jumps and the rest of the track are done', ''],
};
for (const [ln, [from, to]] of Object.entries(want)) {
  const a = o[ln - 1], b = n[ln - 1], k = a.indexOf(from);
  const exact = k >= 0 && a.slice(0, k) + to + a.slice(k + from.length) === b;
  console.log(ln, 'span found', k >= 0, 'old minus span (plus proposed) == new:', exact, 'quote marks in removed span:', /["“”]/.test(from));
}
