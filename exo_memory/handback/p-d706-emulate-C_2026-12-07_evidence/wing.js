// wing.js (pane C, D706): setup.ini [WING_1] range relations between G#200 (his TH folder), the AI copy and car11. Relations only.
const fs = require('fs'), path = require('path');
const g = (p) => { const s = fs.readFileSync(p, 'utf8').split(/^\[/m).find((b) => b.startsWith('WING_1]'));
  const v = (k) => { const m = s.match(new RegExp('^' + k + '=([-\\d.]+)', 'm')); return m ? +m[1] : null; };
  const r = { min: v('MIN'), max: v('MAX'), def: v('DEFAULT') }; if (!Number.isFinite(r.min) || !Number.isFinite(r.max)) throw new Error('unreadable range'); return r; };
const c11 = path.join(__dirname, 'car11x', fs.readdirSync(path.join(__dirname, 'car11x'))[0], 'b_d691_t180_ai', 'data', 'setup.ini');
const a = g(path.join(__dirname, 'g200_data', 'setup.ini')), b = g('C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data/setup.ini'), c = g(c11);
const inside = (x, r) => x.min >= r.min && x.max <= r.max;
console.log(`G#200: ${a.max - a.min + 1} clicks, no DEFAULT ${a.def === null}`);
console.log(`AI copy: pinned to one click ${b.min === b.max}, inside G#200's range ${inside(b, a)}`);
console.log(`car11: pinned to one click ${c.min === c.max}, inside G#200's range ${inside(c, a)}, same click as the copy ${c.min === b.min}`);
