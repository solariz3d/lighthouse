'use strict';
/* run.js: HOW LONG A MAKER OF THE HUB RUNS WITHOUT HANDING A FRAME BACK, and whether it still makes the same thing. In node, with the real land and roads of a
 * checkout and no browser. The hub's loaders are makers in steps (a function*): the page may hand a frame back only at a yield, so the longest stretch between
 * two yields is the longest stop that maker can cause, whatever budget the page keeps.
 *
 *   each checkout is run in a process of its own (step.js), so the first run of each is equally cold. The checkouts are only read.
 *   the table, for every road: steps and the whole time of the first run, the longest stretch at the first run and at the best of the times (the run whose
 *   longest stretch is the least), what that one ended by (the maker's own word at the yield, or its end), and its stretches over the mark; under it those
 *   stretches by what ended them. Then: did every checkout make the same thing as the first?
 *
 * It may run beside other work, and says so when it did: a busy machine makes the first run longer, the best of the times hardly. Not beside an exclusive hold. */
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const { refuse } = require('../../lib/tree.js');
const heavy = require('../../../tools/heavy-run.js');
const { dataDir } = require('../../../tools/state-manifest.js');

const MAKERS = { placing: { file: 'roadside/place.js', name: 'placing', given: 'line' }, laying: { file: 'roadside/lay.js', name: 'laying', given: 'road' } };
const HANDED = { line: 'a road\'s line', pieces: 'the line, its places and the tools', road: 'the road and the world', nothing: 'nothing' };
const pad = (v, n) => String(v).padStart(n), ms = (v) => v.toFixed(1);

function amount(text, otherwise, what, min) {
  if (text === '' || text === undefined) return otherwise; const v = Number(text);
  if (!(Number.isFinite(v) && v >= min)) throw refuse(what + ' is a number from ' + min + ' up, got ' + JSON.stringify(text)); return v;
}
function makerOf(inputs) {
  if (MAKERS[inputs.maker]) return MAKERS[inputs.maker];
  const m = /^(.+):([A-Za-z_$][\w$]*)$/.exec(String(inputs.maker || ''));
  if (!m) throw refuse('maker is ' + Object.keys(MAKERS).join(', ') + ', or one of your own as file:export with the file given from the hub\'s world folder; got ' + JSON.stringify(inputs.maker));
  return { file: m[1].replace(/\\/g, '/'), name: m[2], given: inputs.given || 'line' };
}
/** A checkout's short name, and its commit where git knows one. */
function nameOf(dir, taken) {
  let label = path.basename(dir); while (taken.has(label)) label += '-again'; taken.add(label);
  const git = (...a) => { const r = spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.trim() : null; };
  const head = git('rev-parse', '--short=8', 'HEAD'), changed = head && git('status', '--porcelain', '--untracked-files=no');
  return { label, title: label + (head ? ', ' + head + (changed ? ' with changes not committed' : '') : '') };
}
/** Where two things that were made first differ, in words; null when they are alike. */
function firstDiff(a, b, at) {
  if (Object.is(a, b)) return null;
  const plain = (v) => v === null || typeof v !== 'object', short = (v) => { const s = JSON.stringify(v); return s === undefined ? 'nothing' : s.length > 60 ? s.slice(0, 57) + '...' : s; };
  if (plain(a) || plain(b) || Array.isArray(a) !== Array.isArray(b)) return (at || 'the whole of it') + ': ' + short(a) + ' on the first, ' + short(b) + ' here';
  const keys = Array.isArray(a) ? Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i) : [...new Set([...Object.keys(a), ...Object.keys(b)])];
  for (const k of keys) { const d = firstDiff(a[k], b[k], Array.isArray(a) ? (at || '') + '[' + k + ']' : at ? at + '.' + k : String(k)); if (d) return d; }
  return null;
}

/** Not beside somebody's timing. With no hold file nothing more is asked; with one, heavy-run says whether it binds (one whose holder is gone does not).
 * A run inside a slot that is held right now goes on: whoever wants the machine to himself waits for every slot to come free before he begins. */
function giveWay() {
  const dir = dataDir(), mine = process.env.CONSONANCE_HEAVY_RUN_TOKEN; if (dir && !fs.existsSync(path.join(dir, heavy.HOLD_NAME))) return;
  if (dir && mine && ['heavy-run.lock', 'heavy-run.2.lock'].some((f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).token === mine; } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return false; throw e; } })) return;
  const { hold } = heavy.status(), h = hold.holder || {};
  if (hold.state === 'stands') throw refuse('somebody has the machine to himself (' + (h.cmd || 'an exclusive hold') + (h.started ? ', since ' + h.started : '') + '), so nothing was started; run it again when that is over');
}
/** What else holds a slot right now, by its own words: the times were taken beside it. */
function beside() {
  try { return (heavy.status().slots || []).filter((s) => s.state === 'held' && s.holder && s.holder.token !== process.env.CONSONANCE_HEAVY_RUN_TOKEN).map((s) => s.holder.cmd || 'a run'); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
}

async function run({ inputs, out, log }) {
  giveWay();
  const maker = makerOf(inputs), times = amount(inputs.times, 3, 'times', 1), over = amount(inputs.over, 1, 'over', 0), must = amount(inputs.must, null, 'must', 0);
  if (!Number.isInteger(times) || times > 50) throw refuse('times is a whole number from 1 to 50, got ' + JSON.stringify(inputs.times));
  const profile = inputs.profile === 'yes'; if (profile && times < 2) throw refuse('a profile leaves the first run out, so it needs times of 2 or more');
  const dirs = String(inputs.checkouts).split(',').map((s) => s.trim()).filter(Boolean).map((d) => path.resolve(d));
  for (const d of dirs) if (!fs.existsSync(path.join(d, 'app', 'home', 'world'))) throw refuse(d + ' is no T-180 checkout: it has no world folder of the hub');
  if (inputs.setup && !fs.existsSync(inputs.setup)) throw refuse('there is no setup module at ' + inputs.setup);
  const lines = [], say = (l) => { lines.push(l); log(l); }, taken = new Set(), busy = beside(), all = [];
  say('step-times: ' + maker.name + ' (' + maker.file + '), handed ' + (inputs.setup ? 'what the setup returns' : HANDED[maker.given]) + '; each ' + times + ' time' + (times > 1 ? 's' : '') + '; a stretch over ' + over + ' ms is counted');
  if (profile) say('with a profile on: it slows the steps a little, so take the times from a run without it');
  if (busy.length) say('beside it ran: ' + busy.join('; ') + '. So the first run is a busy machine\'s; trust the best of the times.');

  for (const dir of dirs) {
    const { label, title } = nameOf(dir, taken), answer = path.join(out, label + '.json'), keep = inputs.keep === 'yes' ? path.join(out, label) : '';
    if (keep) fs.mkdirSync(keep, { recursive: true });
    const r = spawnSync(process.execPath, [path.join(__dirname, 'step.js'), JSON.stringify({ checkout: dir, ...maker, setup: inputs.setup || '', roads: inputs.roads || 'all', times, over, keep, profile, answer })], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
    if (!fs.existsSync(answer)) throw new Error('the run on ' + label + ' ended without an answer (exit ' + r.status + '): ' + String(r.stderr || r.stdout || r.error || '').trim().slice(-2000));
    const got = JSON.parse(fs.readFileSync(answer, 'utf8')); if (got.refused) throw refuse(label + ': ' + got.refused); if (got.broke) throw new Error(label + ': ' + got.broke);
    const rows = got.rows.map((q) => ({ ...q, first: q.runs[0], best: q.runs.reduce((b, x) => (x.long < b.long ? x : b)) })), wide = Math.max(8, ...rows.map((q) => q.road.length)), by = Math.max(8, ...rows.map((q) => q.best.by.length));
    say(''); say(title);
    say('  ' + 'road'.padEnd(wide) + pad('steps', 8) + pad('whole ms', 10) + pad('longest', 9) + pad('at best', 9) + '  ' + 'ended by'.padEnd(by) + pad('over ' + over + ' ms', 12));
    for (const q of rows) say('  ' + q.road.padEnd(wide) + pad(q.first.steps, 8) + pad(ms(q.first.whole), 10) + pad(ms(q.first.long), 9) + pad(ms(q.best.long), 9) + '  ' + q.best.by.padEnd(by) + pad(q.best.over, 12));
    const worst = rows.reduce((b, q) => (q.best.long > b.best.long ? q : b)), words = new Map();
    for (const q of rows) for (const [w, o] of Object.entries(q.best.overBy || {})) { const m = words.get(w) || { n: 0, long: 0 }; m.n += o.n; m.long = Math.max(m.long, o.long); words.set(w, m); }
    say('  the longest stretch: ' + ms(worst.best.long) + ' ms at best (' + ms(worst.first.long) + ' at the first run)' + (worst.road ? ', ' + worst.road : '') + ', ended by ' + worst.best.by + '; ' + rows.reduce((n, q) => n + q.best.over, 0) + ' stretches over ' + over + ' ms in all');
    if (words.size) say('  over ' + over + ' ms, by what ended them: ' + [...words].sort((a, b) => b[1].long - a[1].long).map(([w, m]) => w + ' ' + m.n + ' (the longest ' + ms(m.long) + ')').join('; '));
    if (got.profile) { say('  where the time went, each function by its own time (a small one may be counted in its caller), of ' + ms(got.profile.sampled) + ' ms in every run but the first:');
      for (const f of got.profile.own) say('  ' + pad(ms(f.ms), 9) + pad(Math.round(100 * f.ms / (got.profile.sampled || 1)) + ' %', 6) + '  ' + f.what); }
    all.push({ label, title, dir, rows, worst, keep, profile: got.profile });
  }

  // did every checkout make what the first made
  let differs = 0;
  if (all.length > 1) {
    say('');
    for (const other of all.slice(1)) {
      const bad = [], gone = all[0].rows.filter((q) => !other.rows.some((o) => o.road === q.road)).map((q) => q.road), added = other.rows.filter((o) => !all[0].rows.some((q) => q.road === o.road)).map((o) => o.road);
      for (const q of all[0].rows) { const o = other.rows.find((x) => x.road === q.road); if (!o || o.made === q.made) continue; let where = '';
        if (other.keep) { const f = require('./step.js').fileOf(q.road ? { name: q.road } : null), d = firstDiff(JSON.parse(fs.readFileSync(path.join(all[0].keep, f), 'utf8')), JSON.parse(fs.readFileSync(path.join(other.keep, f), 'utf8')), ''); where = ' (' + (d || 'in a way that only its text shows') + ')'; }
        bad.push((q.road || 'what it made') + where); }
      differs += bad.length + gone.length + added.length;
      if (!bad.length && !gone.length && !added.length) say('WHAT WAS MADE: the same on ' + other.label + ' as on ' + all[0].label + ', ' + (all[0].rows.length > 1 || all[0].rows[0].road ? 'for ' + all[0].rows.length + ' road' + (all[0].rows.length > 1 ? 's' : '') : 'to the last figure'));
      else say('WHAT WAS MADE DIFFERS on ' + other.label + ' from ' + all[0].label + ': ' + [...bad, ...gone.map((n) => n + ' (not there)'), ...added.map((n) => n + ' (new)')].join('; ') + (other.keep || !bad.length ? '' : '. With keep yes the first place is named'));
    }
  }
  const last = all[all.length - 1], late = must !== null && last.worst.best.long > must;
  if (must !== null) say((late ? 'OVER THE MARK: ' : 'under the mark: ') + 'the longest stretch on ' + last.label + ' is ' + ms(last.worst.best.long) + ' ms at best, and must be ' + must + ' or under');
  fs.writeFileSync(path.join(out, 'table.txt'), lines.join('\n') + '\n');
  fs.writeFileSync(path.join(out, 'figures.json'), JSON.stringify({ maker, times, over, must, beside: busy, differs, checkouts: all.map((c) => ({ label: c.label, title: c.title, dir: c.dir, profile: c.profile, rows: c.rows.map(({ road, runs, made, size }) => ({ road, runs, made, size })) })) }, null, 1) + '\n');
  for (const c of all) fs.rmSync(path.join(out, c.label + '.json'), { force: true });
  return late ? 1 : 0;
}
/** What an earlier run left in the station that would spoil the next one, by name. [] is clean: the station is never written. */
function leftIn() { return []; }
module.exports = { run, leftIn, firstDiff };
