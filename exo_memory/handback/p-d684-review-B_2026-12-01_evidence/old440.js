// old440.js (pane B, D684 review): does 0.4.40 open a track the release saves with an apron slope or underside depth set? Fixture-made tracks only.
'use strict';
const path = require('path'), NEW = require(path.join(process.argv[2], 'src/core/document.js')), OLD = require(path.join(process.argv[3], 'src/core/document.js'));
const base = NEW.create ? null : null;
const fx = require('fs').readFileSync(process.argv[4], 'utf8'), d0 = NEW.parse(fx);
const cases = [['none', (d) => d], ['width 3 only', (d) => NEW.setEdgeApron(d, 3)], ['slope 27', (d) => NEW.setEdgeApronSlope(d, 27)], ['slope 25 (written)', (d) => NEW.setEdgeApronSlope(d, 25)], ['slope 0', (d) => NEW.setEdgeApronSlope(d, 0)],
  ['depth 1.2', (d) => NEW.setUndersideDepth(d, 1.2)], ['depth 1.5 (written)', (d) => NEW.setUndersideDepth(d, 1.5)], ['depth 3', (d) => NEW.setUndersideDepth(d, 3)]];
for (const [label, f] of cases) {
  const txt = NEW.serialize(f(d0));
  let r; try { const o = OLD.parse(txt); r = 'opens' + (o.edgeApronSlopeDeg !== undefined || o.undersideDepthM !== undefined ? ' (keeps the field)' : ' (field dropped)'); } catch (e) { r = `REFUSED ${e.code}: ${String(e.message).slice(0, 110)}`; }
  console.log(label.padEnd(22), JSON.parse(txt).schema, '|', r);
}
