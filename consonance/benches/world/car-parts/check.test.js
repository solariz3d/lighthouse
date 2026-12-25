'use strict';
// One short example for each variation the card lists, on a made-up game and a stand-in for a checkout's readers. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project } = require('../../lib/fixture.js');
const { run } = require('./run.js');
const P = project(), put = (f, b) => { const p = path.join(P.root, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); };
// a car is its parts as JSON; the stand-in's rules take a material called lamp for a lamp, and give one mouth
put('co/package.json', '{ "type": "commonjs" }');
put('co/app/home/world/kn5car.js', "exports.readCar = (b) => { const m = JSON.parse(b.toString()); return { materials: m.map((x) => ({ name: x.mat })), meshes: m.map((x, i) => ({ name: x.name, path: x.path || '', material: i, visible: true, positions: x.p, indices: [0, 1, 2] })) }; };\nexports.mergeByMaterial = (ms) => ({ bounds: { lo: [0, 0, 0], hi: [1, 1, 1] }, groups: ms.map((m) => ({ material: m.material, positions: m.positions, indices: m.indices, parts: [{ name: m.name, i0: 0, ni: 3 }] })) });\n");
put('co/app/home/world/show/parts.js', "exports.lampsOf = ({ groups }) => { const g = groups.find((x) => x.name === 'lamp'); return { head: g ? { tris: new Float32Array(9), lamps: [{ p: g.positions.slice(0, 3), r: 0.1 }] } : null, tail: null }; };\nexports.clearOf = (l) => l; exports.exhaustsOf = () => [];\n");
put('co/app/home/world/themes/turbine.js', "exports.readCoords = () => ({}); exports.outletsOf = () => []; exports.jetsOf = () => ({ nozzles: [{ p: [0, 0.5, -2], fallback: 'body' }] });\n");
const part = (name, mat, at, more) => ({ name, mat, p: [...at, at[0] + 0.1, at[1], at[2], at[0], at[1] + 0.1, at[2]], ...more });
const car = (id, parts) => put('game/content/cars/' + id + '/' + id + '.kn5', JSON.stringify(parts));
car('x_t180_lit', [part('Nose', 'lamp', [0.5, 0.4, 2]), part('Rim', 'metal', [1, 0, 1], { path: '/WHEEL_LF' })]); car('x_t180_bare', [part('Body', 'paint', [0, 0, 0])]); car('x_t180_bare_d1', []); put('game/content/cars/x_t180_bare_d1/x_t180_bare_d1.kn5', 'not to be opened');
const card = JSON.parse(fs.readFileSync(path.join(__dirname, 'bench.json'), 'utf8')), base = { ...Object.fromEntries(Object.entries(card.inputs).map(([k, v]) => [k, v.default])), checkout: path.join(P.root, 'co'), game: path.join(P.root, 'game') };
const go = async (n, set) => { const out = path.join(P.root, 'out-' + n), said = []; fs.mkdirSync(out, { recursive: true }); return { code: await run({ inputs: { ...base, ...set }, out, log: (s) => said.push(s) }), text: said.join('\n'), out }; };

test('what-is-found: a car\'s lamps, a car with none, and one left out unopened', async () => { const r = await go('found', {}); assert.equal(r.code, 0); assert.match(r.text, /x_t180_lit\n {2}head {2}1 lamps, 1 faces: 0\.50,0\.40,2\.00/); assert.match(r.text, /x_t180_bare\n {2}head {2}NONE FOUND/); assert.doesNotMatch(r.text, /_d1/); assert.equal(JSON.parse(fs.readFileSync(path.join(r.out, 'car-parts.json'), 'utf8')).length, 2); });
test('lamp-like: only the parts that fit', async () => { const r = await go('like', { say: 'parts', match: 'lamp|rim', wheels: 'yes', names: 'no' }); assert.match(r.text, /car 2\n {2}Nose \| lamp/); assert.match(r.text, /Rim/); assert.match(r.text, /car 1\n {2}nothing that fits/); });
test('whole-car: one car\'s parts, its wheels left out', async () => { const r = await go('whole', { say: 'parts', cars: 'lit' }); assert.match(r.text, /Nose/); assert.doesNotMatch(r.text, /Rim|bare/); });
test('a car that cannot be read is said, and no car at all is refused', async () => { const r = await go('bad', { cars: 'bare', not: 'nothing', say: 'parts' }); assert.equal(r.code, 1); assert.match(r.text, /COULD NOT BE READ/); await assert.rejects(go('none', { cars: 'zzz' }), /no car fits/); });
