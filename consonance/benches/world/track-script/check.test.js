'use strict';
// A made-up reference with the names the stand-in needs, and small scripts. The game is not needed; Lua (wasmoon) is.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { play, wrongIn, wayOf, eventsOf, driver } = require('./run.js');
const { readReference, rightsOf, tooNew } = require('./reference.js');

const src = fs.readFileSync(path.join(__dirname, 'game.lua'), 'utf8'), own = { ac_: 'ac', ui_: 'ui', re: 'render', ph: 'physics' }, names = new Set(['ui.dwriteDrawText', 'ui.button', 'render.fullscreenPass', 'physics.setCarVelocity']);
for (const m of src.matchAll(/\b(ac_|ui_|re|ph)\.(\w+)(?=[^=\n]* = )/g)) names.add(own[m[1]] + '.' + m[2]);
const fields = (n) => [...new Set([...(n === 'Car' ? /local function carAt.*?return \{(.*?)\} end/s : n === 'Sim' ? /NOW\.sim = \{(.*?)\}\n/s : /ui = \{(.*?)\}\}\n/s).exec(src)[1].matchAll(/(\w+) = /g)].map((m) => m[1]))].map((k) => `---@field ${k} number`).join('\n');
const REF = ['Car', 'Sim', 'UI'].map((n) => `---@class ac.State${n} : ClassBase\n${fields(n)}\n${n === 'Car' ? '---@field rpmLimiter number\n' : ''}local _ = nil\n`).join('\n') + `
---@class ScriptData
---@field update fun(dt: number)
---@field draw3D fun() @Only here.
---@field onReplayStart fun()
script = {}
ac.SessionType = {
  Practice = 1, ---@type ac.SessionType #Value: 1.
  Race = 3, ---@type ac.SessionType #Value: 3.
}
---Draws first.
---Not available to car and track scripts.
function ui.onExclusiveHUD(callback) end
function _ac_ControlButton:pressed() end
function _ui_ExtraCanvas:clear(col) end
` + [...names].map((n) => `function ${n}(a) end`).join('\n') + '\n';
const go = (script, more = {}) => play({ files: { 't.lua': script }, main: 't.lua', reference: REF, seconds: 2, ...more });
const faults = (r) => r.faults.map((f) => f.what).join('\n'), logs = (r) => r.rows.filter((x) => x.name === 'ac.log').map((x) => JSON.parse(x.args)), moved = (r) => r.rows.filter((x) => x.name === 'moved').map((x) => JSON.parse(x.args));

test('drive-through: a ring is met once, at the time the speed gives', async () => {
  const r = await go('local s = ac.storage{ a = false }\nfunction script.update() if car.position.z > 50 and not s.a then s.a = true end end', { way: wayOf('0,0,0,180; 0,0,200,180'), seconds: 3 });
  assert.strictEqual(faults(r), ''); const k = r.rows.filter((x) => x.name === 'kept'); assert.strictEqual(k.length, 1); assert.ok(Math.abs(k[0].t - 1) < .05, String(k[0].t)); assert.deepStrictEqual(r.kept, { a: true }); });
test('second-visit: what was kept is there again, a vector too', async () => {
  const s = "local s = ac.storage{ n = 0, p = vec3(1, 1, 1) } s.n = s.n + 1 s.p = s.p * 2 ac.log(s.n, s.p)", a = await go(s), b = await go(s, { kept: JSON.parse(JSON.stringify(a.kept)) }); assert.deepStrictEqual([logs(a), logs(b)], [[[1, [2, 2, 2]]], [[2, [4, 4, 4]]]]); });
const MENU = "local b = ac.ControlButton('m') b:onPressed(function() physics.setCarPosition(0, vec3(9, 0, 100), vec3(0, 0, -1)) end)\nac.onCarJumped(0, function() ac.log(car.look, car.speedKmh) end)\nfunction script.update(dt) if car.position.x == 9 and car.fuel < 20 then physics.setCarFuel(0, car.fuel + 10 * dt) end end";
test('moved-and-filled: it stands where it was put, nose away from the direction given, is told of the jump and filled', async () => {
  const r = await go(MENU, { events: eventsOf('0.5 press m'), fuel: 10 }); assert.strictEqual(faults(r), ''); assert.strictEqual(moved(r).length, 1); assert.deepStrictEqual(logs(r), [[[0, 0, 1], 0]]); assert.ok(r.fuel >= 20 && r.fuel < 20.3, String(r.fuel)); });
test('a move is told with the session it was made in', async () => { const r = await go(MENU, { events: eventsOf('0.5 press m'), session: 'race' }); assert.match(moved(r)[0][2], /^race, /); });
test('told that the direction is the nose, the same call faces it the other way', async () => { assert.deepStrictEqual(logs(await go(MENU, { events: eventsOf('0.5 press m'), tail: false })), [[[0, 0, -1], 0]]); });
test('no-right: the car stays, the tank stays, and each call is a fault', async () => { const r = await go(MENU, { events: eventsOf('0.5 press m'), rights: { yes: false, why: 'no word' }, fuel: 10 }); assert.match(faults(r), /setCarPosition without the right: no word/); assert.strictEqual(moved(r).length, 0); assert.strictEqual(r.fuel, 10); });
test('put on a car that stands there is a fault', async () => { assert.match(faults(await go(MENU, { events: eventsOf('0.5 press m'), standing: [[9, 0, 103]] })), /3\.0 m from car 1/); });
test('a name the game has not stops the script', async () => { assert.match(faults(await go('physics.setCarFeul(0, 1)')), /no such thing in the game: physics\.setCarFeul/); });
test('a field the car has not stops the script', async () => { assert.match(faults(await go('local x = car.fule')), /has no "fule"/); });
test('what a track is not given is a fault, a server\'s script may', async () => { const s = 'ui.onExclusiveHUD(function() end)'; assert.match(faults(await go(s)), /not given to a track/); assert.strictEqual(faults(await go(s, { kind: 'online' })), ''); });
test('a function the game never calls is a fault', async () => { assert.match(faults(await go('function script.drawUI() end')), /script\.drawUI is never called/); });
test('writing on the flat screen is a fault, on a canvas that is then shown it is not', async () => {
  assert.match(faults(await go("function script.update() ui.dwriteDrawText('a', 9, vec2()) end")), /no canvas under it/);
  const c = "local c = ui.ExtraCanvas(vec2(64, 64)) function script.update() c:clear():update(function() ui.dwriteDrawText('a', 9, vec2()) end) end", a = await go(c), b = await go(c + ' function script.draw3D() render.fullscreenPass{textures = {txA = c}} end');
  assert.deepStrictEqual([faults(a), a.unseen, faults(b), b.unseen], ['', 'canvas 1', '', '']); assert.strictEqual(b.rows.find((x) => x.name === 'ui.dwriteDrawText').on, 'canvas 1'); });
test('a button on a canvas is a fault', async () => { assert.match(faults(await go("ui.ExtraCanvas(vec2(9, 9)):update(function() ui.button('a') end)")), /controls do not work there/); });
test('a table cannot be kept', async () => { assert.match(faults(await go('ac.storage{ list = {} }')), /cannot keep a table/); });
test('pause, replay and session are told', async () => { const r = await go("local was = '' function script.update(dt) local n = table.concat({tostring(dt == 0), tostring(sim.isReplayActive), sim.raceSessionType}, ' ') if n ~= was then was = n ac.log(n) end end", { events: eventsOf('0.5 pause; 1 pause off; 1.2 replay; 1.4 replay off; 1.6 session race') }); assert.deepStrictEqual(logs(r).map((x) => x[0]), ['false false 1', 'true false 1', 'false false 1', 'false true 1', 'false false 1', 'false false 3']); });
test('surfaces.ini gives the right only with both halves', () => { const on = '[SURFACE_0]\nKEY=A\nWAV_PITCH=extended-0\n', w = '[_SCRIPTING_PHYSICS]\r\nALLOW_TRACK_SCRIPTS = 1 ; yes\r\n'; assert.deepStrictEqual([on + w, on, w, on + '[_SCRIPTING_PHYSICS]\nALLOW_APPS=1\n', ''].map((s) => rightsOf(s).yes), [true, false, false, false, false]); });
test('words newer than the game\'s Lua are named with their line, not in strings or comments', () => { assert.deepStrictEqual(tooNew("local a = 7 // 2\n-- b // c\nlocal u = 'http://x' if a ~= 1 then end\nlocal d = a & 1"), ['line 1: //', 'line 4: &']); });
test('the reference: a line, what is closed, a list of values', () => { const r = readReference(REF); assert.strictEqual(r.calls['ui.onExclusiveHUD'].closed, true); assert.strictEqual(r.calls['ui.button'].closed, false); assert.strictEqual(r.values['ac.SessionType'].Race, 3); assert.deepStrictEqual(r.script, ['update', 'draw3D', 'onReplayStart']); });
test('the car slows evenly, waits, and holds after its way', () => { const d = driver(wayOf('0,0,0,72; 0,0,40,0; wait 1; 0,0,50,36')); let s; for (let i = 0; i < 120; i++) s = d.step(1 / 60); assert.ok(s.at[2] > 25 && s.at[2] < 40 && s.kmh < 40, JSON.stringify(s)); for (let i = 0; i < 2000; i++) s = d.step(1 / 60); assert.deepStrictEqual([s.at[2], s.kmh], [50, 0]); });
test('many-scenes: a scene that holds has nothing wrong, and each thing that does not is told', async () => { const r = await go(MENU, { events: eventsOf('0.5 press m'), fuel: 10 }); assert.deepStrictEqual(wrongIn(r, { moved: 1, stands: [9, 100], looks: [0, 1], fills: 1, fuel: [19, 21], rows: { 'ac.log': 1 } }), []); assert.strictEqual(wrongIn(r, { moved: 0, stands: [0, 0], looks: [1, 0], fills: 0, fuel: [0, 1], rows: { 'ac.log': 0 }, faults: 1 }).length, 7); });
test('words on the screen are counted by stretches, and seen when they stay too long or meet', () => { const at = (t, w) => ({ t, what: 'draw', name: 'x', args: w }), r = { rows: [at(1, 'A'), at(1.1, 'A'), at(3, 'A'), at(3, 'B')], faults: [], seconds: 9 }; assert.deepStrictEqual(wrongIn(r, { drawn: { A: 2, B: 1 }, gone: { A: 3 } }), []); assert.strictEqual(wrongIn(r, { drawn: { A: 1 }, gone: { A: 2 }, apart: ['A', 'B'] }).length, 3); });
test('the loop over the cars counts from one, as the game\'s own', async () => { assert.deepStrictEqual(logs(await go('for i, c in ac.iterateCars() do ac.log(i, c.index) end', { standing: [[5, 0, 5]] })), [[1, 0], [2, 1]]); });
test('a way or an event that is not one is refused', () => { assert.throws(() => wayOf('0,0,0'), /not 4 numbers/); assert.throws(() => eventsOf('soon pause'), /is not <seconds>/); assert.throws(() => eventsOf('1 session cup'), /a session is one of/); });
test('seen: a picture of the screen for each second asked for, and it is not the same with the words as without', async (t) => {
  const { picturesOf } = require('./picture.js'), out = fs.mkdtempSync(path.join(require('os').tmpdir(), 'track-script-')); t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  const r = await go("local c, n = ui.ExtraCanvas(vec2(64, 64)), 0 function script.update(dt) n = n + dt c:clear():update(function() ui.dwriteDrawText('HELLO', 40, vec2()) end) end function script.draw3D() if n > 1 then render.fullscreenPass{textures = {txA = c}, values = {}, shader = 'float4 main(PS_IN pin) { return txA.SampleLevel(samLinear, pin.Tex, 0.0); }'} end end");
  const said = await picturesOf({ r, times: [0.5, 1.5], base: out, behind: '', view: 'flat', screen: [320, 180], out }), of = (f) => fs.readFileSync(path.join(out, f)); assert.strictEqual(faults(r), ''); assert.match(said[0], /nothing was drawn then/); assert.match(said[1], /1 of 1 laid over it$/);
  assert.notDeepStrictEqual(of('picture_0_5.png'), of('picture_1_5.png')); });
