'use strict';
/* run.js: A PLACE OF THE HUB FROM STRAIGHT ABOVE, IN ITS OWN METRES, WITHOUT A BROWSER: the roads near it, its yard, and every piece its makers put down, the
 * highest on top, with a line every 10 m. For drawing an outline by numbers and seeing at once what it runs into. The checkout is only read; plan.mjs draws. */
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const { refuse } = require('../../lib/tree.js');
const heavy = require('../../../tools/heavy-run.js');

const list = (t) => String(t || '').split(',').map((v) => v.trim()).filter(Boolean);
function read(inputs) {
  const box = list(inputs.box).map(Number), scale = Number(inputs.scale);
  if (box.length !== 4 || !box.every(Number.isFinite) || box[0] >= box[1] || box[2] >= box[3]) throw refuse('box is x from,x to,z from,z to in the place\'s own metres, the smaller first; got ' + JSON.stringify(inputs.box));
  if (!(scale >= 1 && scale <= 30)) throw refuse('scale is a number from 1 to 30, got ' + JSON.stringify(inputs.scale));
  const checkout = path.resolve(inputs.checkout), world = path.join(checkout, 'app/home/world'); if (!fs.existsSync(path.join(world, 'outside/network.js'))) throw refuse(inputs.checkout + ' has no road network: app/home/world/outside/network.js is not in it');
  const pieces = list(inputs.pieces); for (const p of pieces) if (!fs.existsSync(path.join(world, p))) throw refuse('there is no ' + p + ' in the hub\'s world folder');
  return { checkout, place: inputs.place, pieces, box, scale, without: list(inputs.without) };
}
async function run({ inputs, out, log }) {
  const { hold } = heavy.status(); if (hold.state === 'stands') throw refuse('somebody has the machine to himself (' + ((hold.holder || {}).cmd || 'an exclusive hold') + '), so nothing was started; run it again when that is over');
  const o = { ...read(inputs), out: path.join(out, 'plan.png') }, r = spawnSync(process.execPath, ['--no-warnings', path.join(__dirname, 'plan.mjs'), JSON.stringify(o)], { encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) { const why = /Error: (.*)/.exec(r.stderr); throw refuse('the plan was not drawn: ' + (why ? why[1] : r.stderr.slice(-400))); }
  log(r.stdout.trim()); return 0;
}
module.exports = { run, leftIn: () => [] };
