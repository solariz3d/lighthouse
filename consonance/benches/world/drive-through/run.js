'use strict';
/* run.js: CAN A CAR DRIVE IN, STAND AT EVERY PUMP AND LEAVE GOING FORWARD? In node, on a flat floor, against the real shapes of what stands there. The checkout is only read; drive.mjs drives. */
const fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const { refuse } = require('../../lib/tree.js');
const heavy = require('../../../tools/heavy-run.js');

function read(inputs) {
  const car = String(inputs.car).split('x').map(Number), circle = Number(inputs.circle), kerb = Number(inputs.kerb);
  if (car.length !== 2 || !car.every((v) => v > 0.5 && v < 30) || car[0] <= car[1]) throw refuse('car is its length x its width in metres, as 5.0x2.0; got ' + JSON.stringify(inputs.car));
  if (!(circle > 2 * car[1] && circle < 60)) throw refuse('circle is a turning circle in metres, more than twice the car\'s width; got ' + JSON.stringify(inputs.circle));
  if (!(kerb >= 0.05 && kerb <= 1)) throw refuse('kerb is 0.05 to 1 m, got ' + JSON.stringify(inputs.kerb));
  const checkout = path.resolve(inputs.checkout); if (!fs.existsSync(path.join(checkout, 'app/home/world/areas/stops/index.js'))) throw refuse(inputs.checkout + ' has no stops: app/home/world/areas/stops/index.js is not in it');
  return { checkout, car, circle, kerb, on: inputs.on, plan: inputs.plan === 'yes', places: String(inputs.places || '').split(',').map((v) => v.trim()).filter(Boolean) };
}
async function run({ inputs, out, log }) {
  const { hold } = heavy.status(); if (hold.state === 'stands') throw refuse('somebody has the machine to himself (' + ((hold.holder || {}).cmd || 'an exclusive hold') + '), so nothing was started; run it again when that is over');
  // a place is a process of its own, four at a time: each is some seconds of sums that need nothing of another
  const o = read(inputs), one = (more, told) => new Promise((done, fail) => { const p = spawn(process.execPath, ['--no-warnings', path.join(__dirname, 'drive.mjs'), JSON.stringify({ ...o, ...more, out, told })], { windowsHide: true }); let said = '', err = ''; p.stdout.on('data', (d) => { said += d; }); p.stderr.on('data', (d) => { err += d; }); p.on('error', fail);
    p.on('close', (code) => { if (code !== 0 && code !== 3) { const why = /Error: (.*)/.exec(err); fail(refuse('nothing was driven: ' + (why ? why[1] : err.slice(-400)))); return; } const got = JSON.parse(fs.readFileSync(told, 'utf8')); fs.rmSync(told); done({ got, said: said.trim() }); }); });
  const file = (n) => path.join(out, '.told-' + n + '.json'), known = (await one({ list: true }, file('list'))).got, named = o.places.length > 0; for (const p of o.places) if (!known.includes(p)) throw refuse('no place called "' + p + '"; there are: ' + known.join(', '));
  const todo = (named ? o.places : known).map((p, i) => ({ p, i })), told = []; await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) { const { p, i } = todo.shift(); told[i] = await one({ places: [p], named }, file(i)); } }));
  const results = told.flatMap((q) => q.got); for (const { said } of told) if (said) log(said); fs.writeFileSync(path.join(out, 'drive-through.json'), JSON.stringify({ car: o.car, circle: o.circle, kerb: o.kerb, on: o.on, results }, null, 1)); return results.some((r) => r.not.length) ? 1 : 0;
}
module.exports = { run, leftIn: () => [] };
