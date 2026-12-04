// teleport.test.js: THE TELEPORT TO THE PITS FOR A HOLD PAST ITS BOUND (pane E). When an AI car's driver holds (it waits for the game's
// reset, gas 0 and brake 1) and the hold goes past its bound, the app asks the game to put the car back in its pit box with
// physics.teleportCarTo(car, ac.SpawnSet.Pits), as the game's own put-back would. On N2-3 a hold began at t 627.936 and never ended:
// no put-back came, and the run ended on its stall rule 86 s later.
//
// THE SIGNAL IS A STUB until B's car writes its own: car-physics channel 209 (the driver's mode) reading 7 (the hold), unbroken for more
// than 6 s (B's option 1: "209 = 7 ... held for N s, for example 6 s"). The app keeps it in three constants (HOLD_CH, HOLD_VALUE,
// HOLD_WAIT_S); the tests read those constants from the app's source, so a change to B's signal moves the expectations with it.
//
// The pure rule (teleportStep, in the app's PURE RULES block) is run under LuaJIT off AC. The whole app, unchanged, is then driven frame
// by frame on a stand-in for CSP's SDK, as tools/contact693.test.js does, from three slices of the N2-3 run's record (car 1's every-frame A
// lines, with their channel 200 and 209; x, y and z blanked): the hold the game ended itself at 74.005 (3.74 s), a short hold that the car
// released (1.71 s), and the hold that never ended. Seeded faults are exact strings in the app that must occur once (else NOT APPLIED).
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const R = require('./read286.js');
const APP = path.join(__dirname, '../harness/e_l286_harness/e_l286_harness.lua');
const RUNNER = path.join(__dirname, 'luarun.ps1');
const HOLD = [1, 2, 3].map((k) => path.join(__dirname, `../runs/n23-hold${k}-cut`));
const DRIVER = 'E N23 AI';
const SRC = fs.readFileSync(APP, 'utf8').replace(/\r\n/g, '\n');
const constant = (src, name) => { const m = new RegExp(`local [A-Z_, ]*\\b${name}\\b[A-Z_, ]* = ([^\\n]+)`).exec(src); assert.ok(m, `no ${name} in the app`);
  const names = /local ([A-Z_, ]+) = /.exec(m[0])[1].split(',').map((s) => s.trim()), vals = m[1].replace(/--.*$/, '').split(',').map((s) => s.trim());
  return Number(vals[names.indexOf(name)]); };

function lua(code) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'teleport-')), 'run.lua');
  fs.writeFileSync(f, code);
  try { return execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', RUNNER, f], { encoding: 'utf8', maxBuffer: 1 << 26 }).replace(/\r\n/g, '\n').trim(); }
  catch (e) { throw new Error(((e.stdout || '') + (e.stderr || '')).slice(0, 2000)); }
}
const BLOCK = (src) => { const a = src.indexOf('-- PURE RULES BEGIN'), b = src.indexOf('-- PURE RULES END'); assert.ok(a >= 0 && b > a, 'no PURE RULES block'); return src.slice(a, b); };

// ---- the pure rule: a sequence of { t, on } frames through teleportStep; the frames where it said something
function stepRun(src, seq, waitS, maxN) {
  const body = `local T, O = {${seq.map((x) => x[0]).join(',')}}, {${seq.map((x) => (x[1] ? 'true' : 'false')).join(',')}}
local st, out = {}, {}
for k = 1, #T do local r = teleportStep(st, T[k], O[k], ${waitS}, ${maxN}); if r then out[#out + 1] = r .. '@' .. string.format('%.3f', T[k]) end end
return table.concat(out, ';')`;
  const r = lua(BLOCK(src) + '\n' + body);
  return r ? r.split(';') : [];
}
const frames60 = (t0, t1, on) => { const out = []; for (let t = t0; t <= t1 + 1e-9; t += 1 / 60) out.push([+t.toFixed(4), on(t)]); return out; };

// ---- the whole app on a stand-in SDK
const PRELUDE = `
FAKE = { calls = {}, saved = {}, tag = 'load', ch = { [0] = {}, {} } }
local function V(x, y, z) return { x = x, y = y, z = z } end
vec3 = V
script = {}
local function wheel() return { loadK = 1, surfaceValidTrack = true, suspensionTravel = 0 } end
local function mkcar(ai) return { splinePosition = 0, position = V(0, 0, 0), lapCount = 0, previousLapTimeMs = 0,
  wheels = { [0] = wheel(), wheel(), wheel(), wheel() }, wheelsOutside = 0, gear = 1, gas = 0, brake = 0, clutch = 0, steer = 0, rpm = 0,
  speedKmh = 0, collisionDepth = 0, collidedWith = 0, look = V(0, 0, 1), velocity = V(0, 0, 0), up = V(0, 1, 0),
  isAIControlled = ai, aiLevel = 0.9, aiAggression = 0, pitTransform = { position = V(0, 0, 0) }, isInPit = true, isInPitlane = true } end
FAKE.cars = { [0] = mkcar(false), mkcar(true) }
SIM = { time = 0, isOnlineRace = false, carsCount = 2, isSessionStarted = false, isLive = true, trackLengthM = 0 }
INI = { ID = 'TELEPORT', DRIVER = FAKE_DRIVER, OUT_DIR = 'C:/fake/rec', LAPS = 1, CAP_S = 900, STALL_S = 30 }
local function call(s) FAKE.calls[#FAKE.calls + 1] = s .. '@' .. FAKE.tag end
ac = {
  FolderID = { ScriptOrigin = 1 }, SpawnSet = { Start = 'START', Pits = 'PIT', HotlapStart = 'HOTLAP_START', TimeAttack = 'TIME_ATTACK' },
  getFolder = function () return 'C:/fake/app' end,
  INIConfig = { load = function () return { get = function (self, s, k, d) local v = INI[k]; if v == nil then return d end; return v end } end },
  getSim = function () return SIM end,
  getCar = function (i) return FAKE.cars[i] end,
  getDriverName = function (i) if i == 1 then return 'E N23 AI' end; return 'him' end,
  getCarID = function (i) return 'car' .. i end,
  getPatchVersion = function () return 'stand-in' end, getPatchVersionCode = function () return 0 end,
  getTrackID = function () return 'stand-in' end, getTrackLayout = function () return '' end,
  hasTrackSpline = function () return false end,
  worldCoordinateToTrack = function () return V(0, 0, 0) end,
  getCarPhysics = function (i) return { scriptControllerInputs = FAKE.ch[i] } end,
  tryToStart = function () call('start'); SIM.isSessionStarted = true; return true end,
  tryToPause = function (on) call('pause(' .. tostring(on) .. ')'); return true end,
  shutdownAssettoCorsa = function () call('shutdown') end,
  onCarCollision = function (i, cb) call('onCarCollision(' .. tostring(i) .. ')'); return {} end,
}
physics = { raycastTrack = function () return 1 end, allowed = function () return PHYS_ALLOWED end,
  teleportCarTo = function (i, set) call('teleport(' .. tostring(i) .. ',' .. tostring(set) .. ')'); if TELEPORT_ERR then error(TELEPORT_ERR) end end }
io = { fileExists = function () return true end, createDir = function () end, dirExists = function () return true end,
  save = function (name, data) FAKE.saved[#FAKE.saved + 1] = data; return true end }
`;
// the frames: { t, ch200, ch209 } for car 1; car 0 stands still, its channels empty
const DRIVE = `
local F = FRAMES
for k = 1, #F do
  local f = F[k]
  FAKE.tag = string.format('%.3f', f[1])
  SIM.time = f[1] * 1000
  FAKE.ch[1] = { [200] = f[2], [209] = f[3] }
  local dt = 0.016
  if k > 1 then dt = f[1] - F[k - 1][1] end
  if script.update then script.update(dt) end
end
return table.concat(FAKE.calls, ';') .. '\\n' .. table.concat(FAKE.saved)
`;
function drive(src, F, o = {}) {
  const rows = F.map((f) => `{${f.map((v) => (v === null || v === undefined ? 0 : v)).join(',')}}`);
  const code = `FAKE_DRIVER = ${JSON.stringify(o.driver || DRIVER)}\nPHYS_ALLOWED = ${o.allowed === false ? 'false' : 'true'}\nTELEPORT_ERR = ${o.err ? JSON.stringify(o.err) : 'nil'}\n` +
    `${PRELUDE}\nFRAMES = {${rows.join(',\n')}}\n${src}\n${DRIVE}`;
  const outp = lua(code), nl = outp.indexOf('\n');
  const calls = (nl < 0 ? outp : outp.slice(0, nl)).split(';').filter(Boolean), rec = nl < 0 ? '' : outp.slice(nl + 1);
  const E = rec.split('\n').filter((l) => l.startsWith('E\t')).map((l) => { const c = l.split('\t'); return { t: c[1], car: c[2], kind: c[3], info: c[9] || '' }; });
  return { calls, E, at: (name) => calls.filter((c) => c.startsWith(name)) };
}
// a slice's frames: a load frame at t 0, then each of car 1's A lines with its channels 200 and 209
const cache = {};
function sliceFrames(k) {
  if (cache[k]) return cache[k];
  const r = R.readRecord(HOLD[k - 1]);
  const A = r.A.filter((a) => a.car === 1);
  return (cache[k] = [[0, 1, 1], ...A.map((a) => [a.t, a.p200, a.p209])]);
}
// the oracle, from the record and the app's constants: the first A line where channel HOLD_CH has read HOLD_VALUE without a break for more
// than HOLD_WAIT_S
function firstPastBound(F, value, wait) { let since = null; for (const [t, , v] of F.slice(1)) { if (v === value) { if (since === null) since = t; if (t - since > wait) return t; } else since = null; } return null; }

const CHECKS = {
  // the pure rule: the bound is strict, it fires once per hold, a frame with the signal off re-arms it, and past maxN it says 'spent' once per hold
  pureBoundIsStrictAndOncePerHold: (src) => {
    assert.deepStrictEqual(stepRun(src, [[0, true], [6, true], [6.001, true], [7, true], [9, true]], 6, 3), ['teleport@6.001']);
  },
  pureOffRearms: (src) => {
    const seq = [[0, true], [7, true], [7.5, false], [8, true], [15, true], [16, true]];
    assert.deepStrictEqual(stepRun(src, seq, 6, 3), ['teleport@7.000', 'teleport@15.000']);
  },
  pureSpentPastMax: (src) => {
    const seq = []; for (let h = 0; h < 5; h++) { const b = h * 10; seq.push([b, true], [b + 7, true], [b + 8, true], [b + 9, false]); }
    assert.deepStrictEqual(stepRun(src, seq, 6, 3), ['teleport@7.000', 'teleport@17.000', 'teleport@27.000', 'spent@37.000', 'spent@47.000']);
  },
  // the hold that never ended: one teleport of car 1 to the pits, at the first frame past the bound, logged with how long it held
  neverEndingHoldTeleportsOnce: (src) => {
    const F = sliceFrames(3), want = firstPastBound(F, constant(src, 'HOLD_VALUE'), constant(src, 'HOLD_WAIT_S'));
    assert.ok(want !== null && want > 627.936 && want < 627.936 + constant(src, 'HOLD_WAIT_S') + 0.1, `oracle ${want}`);
    const r = drive(src, F);
    assert.deepStrictEqual(r.at('teleport'), [`teleport(1,PIT)@${want.toFixed(3)}`], r.calls.join(';'));
    const ev = r.E.filter((e) => e.kind.startsWith('teleport'));
    assert.strictEqual(ev.length, 1, JSON.stringify(ev));
    assert.deepStrictEqual([ev[0].kind, ev[0].car, ev[0].t], ['teleport', '1', want.toFixed(3)]);
    assert.match(ev[0].info, new RegExp(`^held_s=6\\.\\d{3};signal=p${constant(src, 'HOLD_CH')}=${constant(src, 'HOLD_VALUE')};n=1;ok=true$`));
    assert.deepStrictEqual([r.at('shutdown'), r.at('pause')], [[], []]);
  },
  // the hold the game ended itself after 3.74 s, and the hold the car released after 1.71 s: no teleport
  shortHoldsDoNotTeleport: (src) => {
    for (const k of [1, 2]) { const r = drive(src, sliceFrames(k)); assert.deepStrictEqual(r.at('teleport'), [], `slice ${k}: ${r.calls.join(';')}`); assert.strictEqual(r.E.filter((e) => e.kind.startsWith('teleport')).length, 0); }
  },
  // the signal needs channel 200 at 1 (the driver publishing); a car not publishing is never teleported
  notPublishingDoesNotTeleport: (src) => { const r = drive(src, sliceFrames(3).map(([t, , v]) => [t, 0, v])); assert.deepStrictEqual(r.at('teleport'), [], r.calls.join(';')); },
  // physics not allowed to this app: no call; one refusal line for the hold
  notAllowedIsRefusedAndLogged: (src) => {
    const r = drive(src, sliceFrames(3), { allowed: false });
    assert.deepStrictEqual(r.at('teleport'), [], r.calls.join(';'));
    const ev = r.E.filter((e) => e.kind.startsWith('teleport'));
    assert.deepStrictEqual(ev.map((e) => [e.kind, e.car]), [['teleport_refused', '1']]);
    assert.match(ev[0].info, /reason=physics_not_allowed/);
  },
  // the call raising an error: the app goes on and logs it, ok=false with the error. An error that escaped script.update would stop the
  // stand-in's frame loop, and luarun would print LUA ERROR, which drive() throws on
  callErrorIsLoggedAndTheRunGoesOn: (src) => {
    const r = drive(src, sliceFrames(3), { err: 'stand-in refusal' });
    const ev = r.E.filter((e) => e.kind === 'teleport');
    assert.strictEqual(ev.length, 1, JSON.stringify(r.E.slice(-3)));
    assert.match(ev[0].info, /;n=1;ok=false;err=.*stand-in refusal/);
  },
  // the app's gate: another driver name leaves the app off, so nothing is teleported
  gateOffDoesNothing: (src) => { const r = drive(src, sliceFrames(3), { driver: 'someone else' }); assert.deepStrictEqual(r.calls, []); },
};
for (const [name, fn] of Object.entries(CHECKS)) test(name, () => fn(SRC));

// seeded faults on the app: [name, exact string, replacement, the check that must turn red]
const MUTANTS = [
  ['the bound is not strict', 'not (t - st.since > waitS)', 'not (t - st.since >= waitS)', 'pureBoundIsStrictAndOncePerHold'],
  ['an off frame does not re-arm', 'if not on then st.since = nil; st.done = false; return nil end', 'if not on then st.since = nil; return nil end', 'pureOffRearms'],
  ['no cap', "if (st.n or 0) >= maxN then return 'spent' end", '', 'pureSpentPastMax'],
  ['the wait is not passed', 'HOLD_WAIT_S, MAX_TELEPORTS)', '0, MAX_TELEPORTS)', 'shortHoldsDoNotTeleport'],
  ['the start set, not the pits', 'physics.teleportCarTo, i, ac.SpawnSet.Pits)', 'physics.teleportCarTo, i, ac.SpawnSet.Start)', 'neverEndingHoldTeleportsOnce'],
  ['his car is teleported', 'physics.teleportCarTo, i, ac.SpawnSet.Pits)', 'physics.teleportCarTo, 0, ac.SpawnSet.Pits)', 'neverEndingHoldTeleportsOnce'],
  ['channel 200 is not required', 'ch[200] == 1 and ch[HOLD_CH] == HOLD_VALUE', 'ch[HOLD_CH] == HOLD_VALUE', 'notPublishingDoesNotTeleport'],
  ['physics.allowed is not asked', 'if not physics.allowed() then', 'if false then', 'notAllowedIsRefusedAndLogged'],
  ['the call is not protected', 'pcall(physics.teleportCarTo, i, ac.SpawnSet.Pits)', 'true, physics.teleportCarTo(i, ac.SpawnSet.Pits)', 'callErrorIsLoggedAndTheRunGoesOn'],
];
const tally = { applied: 0, caught: 0, notApplied: 0 };
for (const [name, a, b, check] of MUTANTS) {
  test(`seeded fault turns ${check} red: ${name}`, () => {
    const n = SRC.split(a).length - 1;
    if (n !== 1) { tally.notApplied++; assert.fail(`NOT APPLIED (${n})`); }
    tally.applied++;
    let red = false;
    try { CHECKS[check](SRC.replace(a, () => b)); } catch (e) { red = true; }
    if (red) tally.caught++;
    assert.ok(red, `not caught: ${name}`);
  });
}
test('mutation tally', () => { console.log(`# teleport mutants: applied ${tally.applied} / caught ${tally.caught} / NOT APPLIED ${tally.notApplied}`); assert.strictEqual(tally.notApplied, 0); assert.strictEqual(tally.caught, MUTANTS.length); });
