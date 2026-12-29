'use strict';
// A stop with acts: what is refused, and the app itself played in Lua over a made-up game, so that a slip in it is not first seen with the game open.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), scratch = require('../../../tools/scratch.js');
const { stopsOf } = require('./run.js'), { script } = require('./app.js'), { linesOf } = require('./sheet.js');
const read = (acts, more = {}) => { const f = path.join(scratch.mkdtemp('in-assetto-acts-'), 's.json'); fs.writeFileSync(f, JSON.stringify([{ name: 'a', acts, ...more }])); return () => stopsOf(f); };

// Lua is wasmoon, found in the scratch folder as the bench track-script finds it
function lua() {
  const root = scratch.scratchRoot(), at = process.env.CONSONANCE_WASMOON ? [process.env.CONSONANCE_WASMOON] : fs.readdirSync(root).map((d) => path.join(root, d, 'node_modules', 'wasmoon')), hit = at.find((p) => fs.existsSync(path.join(p, 'package.json')));
  assert.ok(hit, 'wasmoon was not found under ' + root); return new (require(hit).LuaFactory)().createEngine();
}
// a game that keeps what it was told: M sends the car to 500, 7, 0, looking to +x; the way it is given is the tail's
const GAME = `
local V = {} V.__index = V V.__sub = function(a, b) return vec3(a.x - b.x, a.y - b.y, a.z - b.z) end
function V:normalize() return self end function V:length() return math.sqrt(self.x ^ 2 + self.y ^ 2 + self.z ^ 2) end
function vec3(x, y, z) return setmetatable({ x = x or 0, y = y or 0, z = z or 0 }, V) end
SAID, SAVED, FRONT, LEAVE, NOW = {}, {}, true, true, 0
local function tell(...) SAID[#SAID + 1] = table.concat({ ... }, ' ') end
CAR = { position = vec3(0, 5, 0), look = vec3(0, 0, 1), speedKmh = 0, fuel = 30, maxFuel = 60 }
sim = { frame = 9, isInMainMenu = false, timeTotalSeconds = 43200, lightDirection = vec3(0, -1, 0), dayOfYear = 80, isWeatherFXActive = true, fps = 60, cameraClipFar = 20000 }
setmetatable(sim, { __index = function(_, k) if k == 'isWindowForeground' then return FRONT end end })
os.preciseClock = function() return NOW end os.time = function() return math.floor(NOW) end math.pow = math.pow or function(a, b) return a ^ b end
JSON = { stringify = function(t) return t end } io.save = function(name, t) SAVED[name:match('[^/]+$')] = t end
ui = { KeyIndex = { M = 77, Return = 13 } }
ac = { getSim = function() return sim end, dirname = function() return '.' end, log = function() end, getCar = function() return CAR end, setAudioVolume = function() end, overrideCameraClipPlanes = function() end, setAppsHidden = function() end, ScreenshotFormat = { JPG = 1 }, shutdownAssettoCorsa = function() tell('closed') end,
  makeScreenshot = function(name, _, back) tell('picture', name:match('[^/]+$')) back() end,
  sendKeyboardButtonEvent = function(k, down) tell('key', k, tostring(down)) if FRONT and k == 77 and down then CAR.position = vec3(500, 7, 0) CAR.look = vec3(1, 0, 0) end end }
physics = { allowed = function() return LEAVE end, setGentleStop = function() end, setCarVelocity = function() end, setCarFuel = function(_, l) CAR.fuel = l end, setCarPosition = function(_, p, d) CAR.position = p CAR.look = vec3(-d.x, 0, -d.z) end }
script = {}
`;
async function play(acts, before = '', more = {}) {
  const L = await lua(); try {
    await L.doString(GAME + before); await L.doString(script({ stops: [{ name: 'a', acts, ...more }, { name: 'after' }], settle: 0.1, watch: 0.1, limit: 200, hour: 12, far: 20000 }));
    return JSON.parse(await L.doString(`for _ = 1, 60000 do NOW = NOW + 0.01 script.update() if SAVED['done.json'] then break end end
      local function j(v) if type(v) == 'table' then local l = {} if #v > 0 or next(v) == nil then for i, w in ipairs(v) do l[i] = j(w) end return '[' .. table.concat(l, ',') .. ']' end for k, w in pairs(v) do l[#l + 1] = string.format('%q', k) .. ':' .. j(w) end return '{' .. table.concat(l, ',') .. '}' end
        if type(v) == 'string' then return '"' .. v:gsub('[\\\\"]', '\\\\%0'):gsub('%c', ' ') .. '"' end if type(v) == 'number' and v ~= v then return 'null' end return tostring(v) end
      return j({ said = SAID, tour = SAVED['done.json'] or { why = 'never done' } })`));
  } finally { L.global.close(); }
}
const linesFor = (tour) => linesOf({ track: 't180b_x', bytes: 1, hour: 12, runs: [{ how: 'whole', load: 1, tour }], back: { ok: true, files: 1, read: 1, restored: [], moved: [] } }).join('\n');

test('a car that is put, filled and read back is where it belongs, its nose the way it was asked', async () => {
  const { tour } = await play([{ put: [10, 5, 20], nose: [0, 1] }, { fuel: 6 }, { read: 'there', at: [10, 5, 20], nose: [0, 1] }]); assert.strictEqual(tour.why, 'whole', JSON.stringify(tour)); assert.deepStrictEqual(tour.notes, []);
  const r = tour.stops[0].acts[2]; assert.ok(r.off < 0.01 && r.turned < 0.5, JSON.stringify(r)); assert.strictEqual(r.fuel, 6); assert.match(linesFor(tour), /read there .*0\.0 m from where it belongs, turned 0 degrees from it; 0\.0 km\/h; 6\.0 of 60 litres/);
});
test('a key goes down and up again, and a car the script moved far does not end the tour', async () => {
  const { said, tour } = await play([{ key: 'M' }, { picture: 'menu' }, { read: 'moved', at: [500, 7, 0], nose: [0, 1] }]); assert.deepStrictEqual(said.slice(0, 3), ['key 77 true', 'key 77 false', 'picture a-menu.jpg']); assert.strictEqual(tour.why, 'whole'); assert.deepStrictEqual(tour.stops.map((s) => s.name), ['a', 'after']);
  assert.ok(Math.abs(tour.stops[0].acts[2].turned - 90) < 0.5, 'a car that looks across is told from one that looks along');
});
test('a key pressed while the game is not in front is said, not taken for pressed', async () => { const { tour } = await play([{ key: 'M' }], 'FRONT = false\n'); assert.match(linesFor(tour), /key M .*NOT IN FRONT/); });
test('a script of the track is written again as it was, and one that is not there is said', async () => {
  const FILES = `KEPT = { ['T/extension/a.lua'] = 'x = 1' } ac.FolderID = { CurrentTrack = 1 } ac.getFolder = function() return 'T' end local s = io.save io.load = function(f) return KEPT[f] end io.save = function(f, t, e) if KEPT[f] then SAID[#SAID + 1] = 'saved ' .. f .. ' ' .. t return true end return s(f, t, e) end\n`;
  const { said, tour } = await play([{ again: 'extension/a.lua' }, { again: 'extension/b.lua' }], FILES); assert.ok(said.includes('saved T/extension/a.lua x = 1'), JSON.stringify(said)); const l = linesFor(tour); assert.match(l, /again extension\/a\.lua .*starts it anew/); assert.match(l, /again extension\/b\.lua .*COULD NOT BE WRITTEN/);
  for (const bad of ['../x.lua', 'extension/x.ini', 'extension/../../x.lua', 1]) assert.throws(read([{ again: bad }]), /script of the track/);
});
test('a key the kit does not have is said', async () => { const { said, tour } = await play([{ key: 'Nokey' }]); assert.ok(!said.some((s) => s.startsWith('key'))); assert.match(linesFor(tour), /NO KEY OF THAT NAME/); });
test('without leave the car is not put, and that is said', async () => { const { tour } = await play([{ put: [1, 2, 3], nose: [1, 0] }], 'LEAVE = false\n'); assert.match(linesFor(tour), /put .*NO LEAVE/); });
test('steps that say nothing, two things, or a crooked nose are refused before the game is opened', () => {
  for (const [acts, re] of [[[], /list of steps/], [[{}], /a step is one of/], [[{ wait: 1, key: 'M' }], /a step is one of/], [[{ key: 'M"' }], /KeyIndex/], [[{ put: [1, 2], nose: [1, 0] }], /three numbers/], [[{ put: [1, 2, 3], nose: [3, 0] }], /one long/], [[{ put: [1, 2, 3] }], /nose/], [[{ wait: 0 }], /60 at most/], [[{ picture: 'x' }, { picture: 'x' }], /twice/], [[{ wait: 1, at: [0, 0, 0] }], /not known beside/]]) assert.throws(read(acts), re, JSON.stringify(acts));
  assert.throws(read([{ wait: 1 }], { car: [0, 0, 0] }), /no way and no car/); assert.strictEqual(read([{ key: 'M' }, { wait: 1 }, { read: 'r' }])().length, 1);
});
// the made-up car goes where its speed takes it, a hundredth of a second at a time
const ROLL = "CAR.velocity = vec3() CAR.speedKmh = 0 physics.setCarVelocity = function(_, v) CAR.velocity = v CAR.position = vec3(CAR.position.x + v.x * 0.01, CAR.position.y, CAR.position.z + v.z * 0.01) CAR.speedKmh = math.sqrt(v.x ^ 2 + v.z ^ 2) * 3.6 end\nac.grabCamera = function() return { transform = {}, dispose = function() end } end\n";
const PASS = { pass: 'by', from: [0, 0, -50], nose: [0, 1], speed: 50, shots: 5 };
test('a car that is sent by is photographed only near what the camera looks at, at its speed', async () => {
  const { tour } = await play([{ ...PASS, within: 10 }], ROLL, { eye: [6, 1, 0], look: [0, 0.5, 0] }), l = tour.stops[0].acts; assert.deepStrictEqual(tour.notes, []); assert.strictEqual(tour.why, 'whole'); assert.strictEqual(l.length, 5);
  for (const a of l) assert.ok(a.picture === 'taken' && Math.abs(a.along) <= 10 && (a.kmh === 0 || Math.abs(a.kmh - 180) < 0.1), JSON.stringify(a)); assert.match(linesFor(tour), /pass by 5 .*taken, at 180 km\/h/);
});
test('a camera that goes along takes its row, and a car that never comes by is said', async () => {
  const along = await play([{ ...PASS, ride: [3, 0.5, 0], at: [0, 0.5, 0] }], ROLL); assert.deepStrictEqual(along.tour.notes, []); assert.strictEqual(along.tour.stops[0].acts.filter((a) => a.picture === 'taken').length, 5);
  const { tour } = await play([{ ...PASS, nose: [0, -1], within: 10 }], ROLL, { eye: [6, 1, 0], look: [0, 0.5, 0] }); assert.match(linesFor(tour), /THE CAR NEVER CAME BY/);
});
test('a pass without a camera, a speed or a place is refused before the game is opened', () => {
  for (const [a, re] of [[{ ...PASS, within: 10 }, /there is none/], [{ ...PASS }, /within/], [{ ...PASS, speed: 900, within: 10 }, /speed/], [{ ...PASS, from: [1, 2], within: 10 }, /from/], [{ ...PASS, ride: [1, 0], at: [0, 0, 0] }, /ride/]]) assert.throws(read([a]), re);
});
// a driving line along +z, a kilometre long; the game's own driver goes 50 metres a second, and the replay shows the car where it was at the moment asked for
const DRIVER = `local on, at, born, was = false, nil, 0, nil
CAR.side, CAR.up = vec3(1, 0, 0), vec3(0, 1, 0) V = getmetatable(CAR.position)
V.__add = function(a, b) return vec3(a.x + b.x, a.y + b.y, a.z + b.z) end V.__mul = function(a, k) return vec3(a.x * k, a.y * k, a.z * k) end function V:normalize() local l = self:length() self.x, self.y, self.z = self.x / l, self.y / l, self.z / l return self end
sim.replayFrameMs, sim.replayFrames, sim.isReplayActive = 100, 0, false ac.hasTrackSpline = function() return true end ac.trackProgressToWorldCoordinate = function(p) return vec3(0, 0, p * 1000) end ac.worldCoordinateToTrackProgress = function(v) return v.z / 1000 end
physics.setCarAutopilot = function(b) tell_ai = b if b then on, born = true, NOW else on = false end end
local plain = ac.getCar ac.getCar = function() if on and not sim.isReplayActive then CAR.position = vec3(0, 0, (NOW - born) * 50) CAR.speedKmh = 180 sim.replayFrames = math.floor((NOW - born) * 10) + 1 end return CAR end
ac.tryToToggleReplay = function(b) sim.isReplayActive = b return true end ac.setReplayPosition = function(f, c) CAR.position = vec3(0, 0, (f + c) * 5) end
CAMS = {} local shot = ac.makeScreenshot ac.grabCamera = function() CAM = { transform = {}, dispose = function() end } return CAM end ac.makeScreenshot = function(n, f, back) SAID[#SAID + 1] = string.format('eye %.2f car %.2f', CAM.transform.position.z, CAR.position.z) shot(n, f, back) end
`;
const LAP = { ai: 'lap', from: 0, seconds: 10, push: 50, fps: 10, film: [{ at: 4, seconds: 1, ride: [2, 1, 3] }, { at: 6, seconds: 1, stand: [5, 1, 0] }] };
test('a driven lap is filmed at even steps out of the replay, along with the car and from beside the road', async () => {
  const { tour, said } = await play([LAP], DRIVER); assert.deepStrictEqual(tour.notes, []); const a = tour.stops[0].acts[0], eyes = said.filter((s) => s.startsWith('eye')).map((s) => s.match(/-?[\d.]+/g).map(Number)); assert.strictEqual(a.taken, 20, JSON.stringify(a));
  const ride = eyes.slice(0, 10), stand = eyes.slice(10, 20); for (let i = 0; i < 10; i++) { assert.ok(Math.abs(ride[i][0] - ride[i][1] - 3) < 0.02, 'goes along'); assert.ok(Math.abs(stand[i][0] - stand[0][0]) < 0.02, 'stands'); if (i) for (const l of [ride, stand]) assert.ok(Math.abs(l[i][1] - l[i - 1][1] - 5) < 0.1, 'even steps ' + l.map((x) => x[1])); }
  assert.ok(Math.abs(stand[5][1] - stand[0][0]) < 3, 'the car passes the camera half way'); assert.match(linesFor(tour), /ai lap .*20 pictures/); assert.strictEqual(tour.why, 'whole');
});
test('a driven lap without a line, a take or a camera is said or refused', async () => {
  const { tour } = await play([LAP], DRIVER + 'ac.hasTrackSpline = function() return false end'); assert.match(tour.stops[0].acts[0].why, /no driving line/);
  for (const [a, re] of [[{ ...LAP, seconds: 500 }, /seconds/], [{ ...LAP, film: [] }, /takes/], [{ ...LAP, film: [{ at: 9, seconds: 5, ride: [1, 1, 1] }] }, /within the drive/], [{ ...LAP, film: [{ at: 1, seconds: 1 }] }, /ride or stand/]]) assert.throws(read([a]), re);
});
