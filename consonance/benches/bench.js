#!/usr/bin/env node
'use strict';
/* bench.js: find, use, make, reset and count the room's benches (D762).
 *
 * WHY. Every job wrote its own small scripts for the same few purposes: from 2026-12-02 to 12-22 at least 75 scripts that break code to test a
 * test, in 55 folders, while a shared tool for it was tracked and named nowhere. A bench is one purpose, done once, with a setting for every
 * variation the room has really needed.
 *
 *   node consonance/benches/bench.js find [what you want to do]       what does it, best first: the benches, the room's tools, the pieces inside the benches,
 *                                                                     the builder's scripts and test helpers (lib/helpers.js); with no words, the benches
 *   node consonance/benches/bench.js show <name>                      its card: when to use it, settings, what comes out, past variations; of a tool, its own words
 *   node consonance/benches/bench.js use <name> --<setting> <value>   run it in your own station; every bench also takes --out <folder> for the results and --seat <letter>
 *   node consonance/benches/bench.js new <group>/<name> [--card <file>]   make one: without a card it writes the form to fill in
 *   node consonance/benches/bench.js check [<name>]                   the card is whole and every variation's short example passes
 *   node consonance/benches/bench.js reset <name>                     clear your station of that bench, and nothing else
 *   node consonance/benches/bench.js report [--with <uses.jsonl>]     (with: the other machine's log, or several with commas) new benches a week beside jobs a week, uses, and benches ready to put away
 *
 * A heavy input (a folder of pictures, a big table) is not tracked: bench.js shelve puts it on the shelf and names it in the card, and any setting
 * takes it as shelf:<name>. lib/shelf.js says how, and what is refused.
 *
 * WHERE. Cards and scripts: consonance/benches/<group>/<name>/ (bench.json, run.js, check.test.js), tracked. Working folders:
 * <scratch root>/benches/<name>/<seat letter>/, one station per seat, so seats do not queue. Uses: <scratch root>/benches/uses.jsonl.
 * A true one-off needs none of this: a plain scratch folder is fine. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const scratch = require('../tools/scratch.js');
const { pidAlive } = require('../tools/heavy-run.js');
const { cutLinks, isLink, ownEnv, refuse } = require('./lib/tree.js');
const { readHelpers } = require('./lib/helpers.js');
const shelf = require('./lib/shelf.js');

const REPO = path.resolve(__dirname, '..', '..');
const CARDS = __dirname;
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const TWIN = 0.4;          // two cards sharing this much of their wording are shown to the maker as near-twins
const IDLE_DAYS = 28;      // a bench unused this long is reported as ready to put away
const LONG_LIST = 20;      // above this many, find with no words shows the groups, not every line

// ---- cards ----
function readCards(dir = CARDS) {
  const cards = [];
  if (!fs.existsSync(dir)) return cards;
  for (const g of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!g.isDirectory()) continue;
    for (const n of fs.readdirSync(path.join(dir, g.name), { withFileTypes: true })) {
      const file = path.join(dir, g.name, n.name, 'bench.json');
      if (!n.isDirectory() || !fs.existsSync(file)) continue;
      let card; try { card = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw refuse(file + ' is not JSON: ' + e.message); }
      cards.push({ ...card, group: g.name, name: n.name, dir: path.dirname(file) });
    }
  }
  return cards.sort((a, b) => (a.group + a.name).localeCompare(b.group + b.name));
}
function cardCalled(name, dir) {
  const cards = readCards(dir), c = cards.find((x) => x.name === name || x.group + '/' + x.name === name);
  if (!c) throw refuse('there is no bench called ' + name + (cards.length ? '; there are: ' + cards.map((x) => x.name).join(', ') : ''));
  return c;
}

/** Words that tie text to one job, which a bench must take as a setting. */
const TIED = [
  [/\b[DL]\d{3,}\b/i, 'a lap'], [/\b[a-z]-[dl]\d{3}/i, 'a lap folder or branch'], [/\borigin\/\w+/, 'a branch'], [/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{9,40}\b/, 'a commit'],
  [/\b[A-Za-z]:[\\/]/, 'a path on one machine'], [/\b[\w-]+\.html\b/, 'a page'],
];
const FILE_NAMED = /\b[\w-]+\/[\w./-]*\.(?:js|cjs|mjs|rs|md|json|ts|css|ps1|sh)\b|\b[\w-]+\.(?:rs|md|css|ps1)\b/;
const tied = (text) => TIED.filter(([re]) => re.test(text)).map(([re, what]) => what + ' (' + re.exec(text)[0] + ')');

/** Everything wrong with a card and its folder. [] is whole. The past job in a variation is a record, so it alone may name a lap. */
function problems(card, dir) {
  const p = [], text = (v) => typeof v === 'string' && v.trim().length > 0;
  if (!text(card.use_when)) p.push('use_when: one line that starts with the moment a builder needs this');
  else if (/\n/.test(card.use_when) || card.use_when.length > 160) p.push('use_when: one line, at most 160 characters; it is ' + card.use_when.length);
  if (!Array.isArray(card.words) || card.words.length < 3) p.push('words: at least three other ways a builder might ask for this');
  if (!text(card.out)) p.push('out: what comes out, and where');
  if (!text(card.reset)) p.push('reset: how the station is left clean after each use');
  const inputs = card.inputs && typeof card.inputs === 'object' && !Array.isArray(card.inputs) ? card.inputs : null;
  if (!inputs || !Object.keys(inputs).length) p.push('inputs: every setting, each with what it is');
  else for (const [k, v] of Object.entries(inputs)) {
    if (!NAME.test(k)) p.push('inputs.' + k + ': lower-case words joined by -');
    if (!v || !text(v.what)) p.push('inputs.' + k + ': say what it is');
    else if (v.values !== undefined && !(Array.isArray(v.values) && v.values.length)) p.push('inputs.' + k + ': values is a list');
  }
  const vs = Array.isArray(card.variations) ? card.variations : [];
  if (vs.length < 2) p.push('variations: the ones the room has really needed, at least two, each with the past job it came from; with only one, this is a one-off and a plain scratch folder is right');
  const ids = new Set();
  vs.forEach((v, i) => {
    const at = 'variations[' + i + ']';
    if (!v || !text(v.id) || !NAME.test(v.id)) return p.push(at + ': an id, lower-case words joined by -');
    if (ids.has(v.id)) p.push(at + ': the id ' + v.id + ' is used twice'); ids.add(v.id);
    if (!text(v.what)) p.push(at + ' (' + v.id + '): what is different in it');
    if (!text(v.job)) p.push(at + ' (' + v.id + '): the past job that needed it');
    const set = v.set && typeof v.set === 'object' ? Object.keys(v.set) : [];
    if (!set.length) p.push(at + ' (' + v.id + '): set, the settings that make it');
    for (const k of set) if (inputs && !inputs[k]) p.push(at + ' (' + v.id + '): sets ' + k + ', which is not an input');
  });
  p.push(...shelf.problems(card.files));
  for (const [k, f] of Object.entries(card.files || {})) for (const t of tied([f && f.file, f && f.what, f && f.ours].join(' '))) p.push('files.' + k + ' names ' + t);
  const words = JSON.stringify({ use_when: card.use_when, words: card.words, inputs: card.inputs, out: card.out, reset: card.reset, set: vs.map((v) => v && [v.id, v.what, v.set]) });
  for (const t of tied(words)) p.push('the card names ' + t + '; make it a setting');
  const f = FILE_NAMED.exec(words); if (f) p.push('the card names a file (' + f[0] + '); make it a setting');
  if (dir) {
    const run = path.join(dir, 'run.js'), check = path.join(dir, 'check.test.js');
    if (!fs.existsSync(run)) p.push('there is no run.js'); else for (const t of tied(fs.readFileSync(run, 'utf8'))) p.push('run.js names ' + t + '; make it a setting');
    if (!fs.existsSync(check)) p.push('there is no check.test.js');
    else { const c = fs.readFileSync(check, 'utf8'); for (const id of ids) if (!c.includes("'" + id + ':')) p.push("check.test.js has no test named '" + id + ": ...'"); }
  }
  return p;
}

// ---- finding ----
const EMPTY = new Set('a an and any are as at be before by can do does each for from get got has have how i if in into is it its me my need of on one or other our out own so some still than that the their them then there these they this to two up use used want was what when whether which while who will with would you your'.split(' '));
const stem = (w) => { for (const e of ['ations', 'ation', 'ings', 'ing', 'ies', 'ied', 'ers', 'er', 'ed', 'es', 's', 'e', 'y']) if (w.length - e.length >= 3 && w.endsWith(e)) return w.slice(0, -e.length); return w; };
const plain = (w) => stem(w).replace(/([b-df-hj-km-np-rtv-z])\1$/, '$1');   // laggy and lag, popping and pop; call and pass keep both letters
const tokens = (s) => new Set((String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => !EMPTY.has(w)).map(plain));
/** Everyday words that ask for the same thing, one meaning a line. A card that holds another word of the line answers too, for less than one that
 *  holds the word itself, so these find what was missed and leave a good match first. Keep a line to words that always mean the same here. */
const SAME = [
  'slow sluggish lag choppy jerky janky stutter hitch fps performance', 'game hub', 'open startup boot launch load', 'gpu graphics',
  'picture pic photo photograph screenshot screengrab image snapshot', 'dusk sunset evening', 'far distant distance', 'pop appear flicker flash', 'fail red',
  'main master base', 'fault bug mistake', 'plant vegetation foliage greenery',
].map((l) => new Set(l.split(' ').map(plain)));
const LESS = 0.5;
const alike = (w) => SAME.filter((l) => l.has(w)).flatMap((l) => [...l]);
const facets = (c) => c.kind ? [[tokens(c.name.replace(/[-_.]/g, ' ') + ' ' + c.use_when), 3], [tokens(c.words.join(' ')), 3], [tokens(c.variations.map((v) => v.what).join(' ')), 0.6]] : [[tokens(c.name.replace(/-/g, ' ') + ' ' + c.use_when), 3], [tokens((c.words || []).join(' ')), 3], [tokens((c.variations || []).map((v) => v.what).join(' ')), 1]];
/** How well each card answers the words, best first. A word that many cards hold counts for less. */
function rank(cards, query) {
  const q = [...tokens(query)], held = cards.map(facets);
  const own = (f, w) => Math.max(0, ...f.filter(([set]) => set.has(w)).map(([, n]) => n));
  const holds = (f, w) => Math.max(own(f, w), ...alike(w).map((x) => own(f, x) * LESS));
  const weight = (w) => Math.log(1 + cards.length / (1 + held.filter((f) => holds(f, w)).length)) + 0.2;
  return cards.map((card, i) => { const hit = q.filter((w) => holds(held[i], w)); return { card, hit: hit.length, score: hit.reduce((n, w) => n + holds(held[i], w) * weight(w), 0) }; })
    .filter((r) => r.hit >= Math.min(2, q.length) && r.score > 0).sort((a, b) => b.score - a.score);
}
/** One answer from everything there is: the benches rank() finds and the tools, bench pieces and builder's helpers beside them, best first, few enough to
 *  read. share says how much of what was asked a thing holds: 1 is every word in what it says it is for, a rare word counting for more. A tool's comment is
 *  long and says many things in passing, so it answers only with two of the words where it says what it is for, and a fair share of them all. */
const FAIR = 0.45, NEAR = 0.6, SHOWN = 5;   // NEAR: what holds less than this part of the best one's share is left out
const LITTLE = 0.6;                         // a best answer under this may be no answer: the seat is told so, and report lists it
function search(cards, helpers, query) {
  const all = [...cards, ...helpers], q = [...tokens(query)], held = new Map(all.map((c) => [c, facets(c)]));
  const knows = (f, w) => f.some(([set]) => set.has(w) || alike(w).some((x) => set.has(x)));
  const forIt = (c) => { const said = held.get(c).filter(([, n]) => n === 3); return q.filter((w) => knows(said, w)).length; };
  const most = q.reduce((n, w) => n + 3 * (Math.log(1 + all.length / (1 + all.filter((c) => knows(held.get(c), w)).length)) + 0.2), 0);
  const share = new Map(rank(all, query).map((r) => [r.card, r.score / most]));
  const found = [...rank(cards, query).slice(0, 3).map((r) => r.card), ...helpers.filter((c) => share.get(c) >= FAIR && forIt(c) >= Math.min(2, q.length))]
    .map((card) => ({ card, share: share.get(card) || 0, long: held.get(card).reduce((n, [set, k]) => n + (k === 3 ? set.size : 0), 0) })).sort((x, y) => y.share - x.share || x.long - y.long);   // of two that hold as much, the one that is for less else
  return found.filter((r) => r.share >= found[0].share * NEAR).slice(0, SHOWN);
}
function twins(card, cards) {
  const bag = (c) => new Set([...tokens(c.use_when), ...tokens((c.words || []).join(' '))]), a = bag(card);
  return cards.map((c) => { const b = bag(c), both = [...a].filter((w) => b.has(w)).length; return { card: c, share: both / (Math.min(a.size, b.size) || 1) }; }).filter((t) => t.share >= TWIN).sort((x, y) => y.share - x.share);
}
const line = (c) => '  ' + c.name.padEnd(20) + c.use_when;
const example = (c) => 'node consonance/benches/bench.js use ' + c.name + Object.entries(c.inputs || {}).filter(([, v]) => v.required).map(([k, v]) => ' --' + k + ' <' + (v.like || k) + '>').join('');
const offered = (cards, query) => rank(cards, query).slice(0, 3);
const machine = () => { try { return String(JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')).machine_tag || ''); } catch { return ''; } };   // a log says whose it is, so two can be read together
/** Keep what was searched for and what it was offered, so a miss is seen. A search is not a use. It never costs the builder the answer. */
function recordFind(found, query, { root = scratch.scratchRoot() } = {}) {
  try {
    fs.mkdirSync(path.join(root, 'benches'), { recursive: true });
    record(path.join(root, 'benches'), { what: 'find', words: query, offered: found.filter((r) => !r.card.kind).map((r) => r.card.name),
      also: found.filter((r) => r.card.kind).map((r) => r.card.kind + ':' + r.card.name), best: found.length ? Math.round(found[0].share * 100) / 100 : 0, on: machine() });
  } catch (e) { if (!e.code && !e.refused) throw e; console.error('bench: this search was not recorded: ' + e.message); }
}
const groupLines = (cards) => [...new Set(cards.map((c) => c.group))].map((g) => g + ' (' + cards.filter((c) => c.group === g).length + '): ' + cards.filter((c) => c.group === g).map((c) => c.name).join(', ')).join('\n');
function find(cards, query) {
  if (!cards.length) return 'There are no benches yet.';
  if (!query) {
    const groups = [...new Set(cards.map((c) => c.group))];
    if (cards.length > LONG_LIST) return groupLines(cards) + '\n\nSay what you want to do: bench.js find "<words>"';
    return groups.map((g) => g + '\n' + cards.filter((c) => c.group === g).map(line).join('\n')).join('\n');
  }
  const best = offered(cards, query);
  if (!best.length) return 'No bench fits those words. The search knows words, not meaning, so look at what there is before you make one:\n' + groupLines(cards) + '\n\nOne of these may be it: bench.js show <name>. None is, and it is a one-off: use a plain scratch folder. Likely to be needed again: node consonance/benches/bench.js new <group>/<name>';
  return best.map((r) => line(r.card) + '\n' + ' '.repeat(22) + example(r.card)).join('\n') + '\n\nIts settings and past variations: bench.js show <name>. If none is your purpose, a plain scratch folder is fine.';
}
const KIND = { tool: 'tool', piece: 'inside a bench', builder: "builder's" };
/** The answer from everything, in words. */
function answer(found, cards, helpers) {
  const none = helpers.some((c) => c.kind === 'builder') ? '' : "\nThe builder's helpers were NOT searched: no checkout of it was found on this machine (builder_path in ~/.consonance.json names it).";
  if (!found.length) return find(cards, '\0').replace('No bench fits those words.', 'No bench fits those words, and none of the ' + helpers.length + ' tools and helpers.') + none;
  const called = (c) => (c.kind ? c.calls[0] : example(c));
  return found.map(({ card: c }) => '  ' + c.name.padEnd(19) + ' [' + (c.kind ? KIND[c.kind] : 'bench') + '] ' + (c.says || c.use_when) + '\n' + ' '.repeat(22) + called(c)).join('\n')
    + '\n\nMore of one: bench.js show <name>.' + (found[0].share < LITTLE ? ' None holds much of what you asked, so it may not be here.' : '') + ' If none is your purpose, a plain scratch folder is fine.' + none;
}
/** A tool or helper in its own words: every way it is called, then its first comment. */
const showHelper = (c) => [c.name + ' [' + KIND[c.kind] + '] ' + c.file, '', ...c.calls.map((x) => '  ' + x), '', ...c.head].join('\n');
function show(c) {
  const set = Object.entries(c.inputs).map(([k, v]) => '  --' + k.padEnd(14) + v.what + (v.values ? ' [' + v.values.join(' | ') + ']' : '') + (v.required ? ' (needed)' : v.default !== undefined && v.default !== '' ? ' (else: ' + v.default + ')' : ''));
  // Every bench takes these two; bench.js reads them itself, so they are on no card.
  const both = [['out', 'the folder results go to (else: a dated one in your station, which reset clears)'], ['seat', 'your letter (else: read from the build folder the app gives you)']].map(([k, what]) => '  --' + k.padEnd(14) + what);
  const vs = c.variations.map((v) => '  ' + v.id.padEnd(18) + v.what + '\n' + ' '.repeat(20) + Object.entries(v.set).map(([k, x]) => '--' + k + ' ' + x).join(' '));
  return [c.group + '/' + c.name, 'Use when: ' + c.use_when, '', 'Settings', ...set, ...both, '', 'Variations it covers', ...vs, '', 'Out: ' + c.out, 'Reset: ' + c.reset, ...(c.notes || []).map((n) => 'Note: ' + n), '', example(c)].join('\n');
}

// ---- using ----
function seatLetter(env = process.env, given) {
  if (given) { if (!/^[A-Za-z0-9]{1,16}$/.test(given)) throw refuse('a seat is letters or digits, got ' + JSON.stringify(given)); return given.toUpperCase(); }
  const t = env.CARGO_TARGET_DIR ? path.resolve(env.CARGO_TARGET_DIR) : '';   // the app gives every seat <scratch root>/.build/<letter>
  if (path.basename(path.dirname(t)) === '.build') return path.basename(t).toUpperCase();
  throw refuse('which seat is this? add --seat <letter>');
}
function stationOf(name, seat, root = scratch.scratchRoot()) {
  const benches = path.join(root, 'benches'), dir = path.join(benches, name, seat);
  for (const d of [benches, path.dirname(dir), dir]) if (isLink(d)) throw refuse(d + ' is a link, so the bench will not work in it');
  return { benches, dir, state: path.join(dir, 'station.json') };
}
const readState = (s) => { try { return JSON.parse(fs.readFileSync(s.state, 'utf8')); } catch (e) { return e.code === 'ENOENT' ? null : { state: 'unreadable' }; } };
const put = (s, o) => fs.writeFileSync(s.state, JSON.stringify(o) + '\n');
/** Take the station, or say why not: in use, or not clean. A script that exports leftIn(station) is asked what is really there, every time; without
 *  one, the record of how the last run ended decides. */
function claim(s, name, { alive = pidAlive, leftIn } = {}) {
  fs.mkdirSync(s.dir, { recursive: true });
  return scratch.withLock(s.dir + '.lock', () => {
    const was = readState(s);
    if (was && was.state === 'running' && alive(was.pid)) throw refuse('this station is in use (process ' + was.pid + ', since ' + was.at + ')');
    const left = leftIn ? leftIn(s.dir) : [];
    if (left.length) throw refuse('this station is not clean, so the last run may have left a planted fault: ' + left.slice(0, 5).join(', ') + (left.length > 5 ? ' and ' + (left.length - 5) + ' more' : '') + '. Clear it: node consonance/benches/bench.js reset ' + name);
    if (!leftIn && was && was.state !== 'clean') throw refuse('the last run here was stopped before it cleaned up, so the station may hold a planted fault. Clear it: node consonance/benches/bench.js reset ' + name);
    if (!leftIn && !was && fs.readdirSync(s.dir).length) throw refuse(s.dir + ' holds files and no record of a clean end. Look, then: node consonance/benches/bench.js reset ' + name);
    put(s, { state: 'running', pid: process.pid, at: new Date().toISOString() });
  });
}
function settings(card, given) {
  const out = {}, bad = [];
  for (const k of Object.keys(given)) if (!Object.hasOwn(card.inputs, k)) bad.push('there is no setting --' + k);
  for (const [k, v] of Object.entries(card.inputs)) {
    const x = Object.hasOwn(given, k) ? given[k] : v.default;
    if ((x === undefined || x === '') && v.required) bad.push('--' + k + ' is needed: ' + v.what);
    if (x !== undefined && v.values && !v.values.includes(x)) bad.push('--' + k + ' takes ' + v.values.join(' or ') + ', got ' + JSON.stringify(x));
    out[k] = x === undefined ? '' : x;
  }
  if (bad.length) throw refuse(bad.join('\n') + '\nThe card: node consonance/benches/bench.js show ' + card.name);
  return out;
}
const record = (benches, row) => fs.appendFileSync(path.join(benches, 'uses.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...row }) + '\n');

async function use(card, given, { seat, out, root, log = console.log, shelfOpts } = {}) {
  const asked = settings(card, given), s = stationOf(card.name, seat, root), t0 = Date.now();
  const mod = require(path.join(card.dir, 'run.js'));
  if (typeof mod.run !== 'function') throw refuse(card.name + ' has no run in its run.js');
  const { inputs, drop } = shelf.resolve(card, asked, { root, log, ...shelfOpts });
  try { claim(s, card.name, { leftIn: mod.leftIn }); } catch (e) { drop(); throw e; }
  let exit = 2, ended = false;
  try {
    const dest = path.resolve(out || path.join(s.dir, 'out', new Date().toISOString().replace(/[:.]/g, '-')));
    fs.mkdirSync(dest, { recursive: true });
    exit = await mod.run({ inputs, station: s.dir, out: dest, log });
    log('results: ' + dest);
    ended = true;
    return exit;
  } catch (e) { ended = !!e.refused; throw e; } finally {
    const left = drop(); if (left.length) log('left behind by the heavy file, look at it: ' + left.join(', '));
    put(s, ended ? { state: 'clean', at: new Date().toISOString() } : { state: 'stopped', at: new Date().toISOString() });
    record(s.benches, { what: 'use', bench: card.name, seat, exit, seconds: Math.round((Date.now() - t0) / 1000), set: Object.keys(given) });
  }
}

/** Clear one seat's station of one bench. Links inside go as links; a hold, or a run still going, keeps the folder. */
function reset(name, seat, { root, alive = pidAlive } = {}) {
  const s = stationOf(name, seat, root);
  if (!fs.existsSync(s.dir)) return 'nothing to clear: ' + s.dir + ' is not there';
  return scratch.withLock(s.dir + '.lock', () => {
    const was = readState(s);
    if (was && was.state === 'running' && alive(was.pid)) throw refuse('not cleared: this station is in use (process ' + was.pid + ')');
    const checkouts = fs.readdirSync(s.dir).map((n) => path.join(s.dir, n)).filter((d) => { try { return fs.statSync(path.join(d, '.git')).isFile(); } catch { return false; } });
    const repos = checkouts.map((d) => { const r = spawnSync('git', ['-C', d, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8', env: ownEnv(), windowsHide: true }); return r.status === 0 ? r.stdout.trim() : null; });
    const r = scratch.removeLooked(s.dir, (aside) => { const h = scratch.holdOf(aside); if (h) return 'it is held: ' + h.why; cutLinks(aside); return null; });
    if (!r.removed) throw refuse('not cleared: ' + r.why);
    // git still lists the checkout that stood here; take that one entry away, never "prune", which would drop other seats' too.
    // Forward slashes: git finds the entry of a folder that is gone only when the path is spelled its way.
    const kept = checkouts.filter((d, i) => repos[i] && spawnSync('git', ['--git-dir', repos[i], 'worktree', 'remove', '--force', d.replace(/\\/g, '/')], { env: ownEnv(), windowsHide: true }).status !== 0);
    return 'cleared ' + s.dir + (kept.length ? '; git still lists ' + kept.join(', ') : '');
  });
}

// ---- making ----
const FORM = {
  use_when: '', words: [], inputs: { example: { what: '', required: true } }, out: '', reset: '',
  variations: [{ id: '', what: 'what is different in it', set: { example: '' }, job: 'the past job that needed it: the name of its file in exo_memory/handback' }, { id: '', what: '', set: {}, job: '' }],
  different_because: '',
};
const RUN = `'use strict';
/** inputs: the settings, checked against the card. station: this seat's own folder; leave it as you found it. out: where results go. Return 0 when all is well. */
async function run({ inputs, station, out, log }) {
  throw new Error('not written yet');
}
/** What an earlier run left in the station that would spoil the next one, by name. [] is clean. It is asked before every use. */
function leftIn(station) { return []; }
module.exports = { run, leftIn };
`;
const checkFile = (ids) => `'use strict';
// One short example for each variation the card lists: bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
${ids.map((id) => `\ntest('${id}: say what must come out', () => { assert.fail('not written yet'); });`).join('')}
`;
function make(where, cardFile, { dir = CARDS, root = scratch.scratchRoot(), seat = '', handbacks = path.join(REPO, 'exo_memory', 'handback') } = {}) {
  const [group, name, more] = String(where).split('/');
  if (more !== undefined || !NAME.test(group || '') || !NAME.test(name || '')) throw refuse('new takes <group>/<name>, lower-case words joined by -');
  const t = tied(group + ' ' + name); if (t.length) throw refuse('the name holds ' + t.join(', ') + '; name the purpose');
  const cards = readCards(dir);
  if (group === 'lib' || cards.some((c) => c.name === name)) throw refuse('the name ' + name + ' is taken');
  if (!cardFile) {
    const form = path.join(root, 'benches', 'new-' + name + '.json');
    fs.mkdirSync(path.dirname(form), { recursive: true });
    if (!fs.existsSync(form)) fs.writeFileSync(form, JSON.stringify(FORM, null, 2) + '\n');
    return { made: false, text: 'Fill in ' + form + ', then: node consonance/benches/bench.js new ' + where + ' --card ' + form + '\nIt asks for the purpose, the settings, what comes out, how it is left clean, and the variations past jobs really needed. Search exo_memory/handback for those: they are what makes it one bench and not five.' + (cards.length ? '\n\nFirst, the benches there are:\n' + find(cards) : '') };
  }
  let card; try { card = JSON.parse(fs.readFileSync(cardFile, 'utf8')); } catch (e) { throw refuse('the card could not be read: ' + e.message); }
  const wrong = problems(card);
  const real = (job) => (String(job).match(/[\w.-]+/g) || []).some((w) => fs.existsSync(path.join(handbacks, w.replace(/(\.md)?\.?$/, '') + '.md')));
  for (const v of Array.isArray(card.variations) ? card.variations : []) if (v && v.job && !real(v.job)) wrong.push('variations (' + v.id + '): its past job names no file in ' + handbacks + ', got ' + JSON.stringify(v.job));
  if (wrong.length) throw refuse('not made yet. The card still needs:\n  ' + wrong.join('\n  '));
  const near = twins(card, cards);
  if (near.length && !String(card.different_because || '').trim()) throw refuse('not made: this is close to\n' + near.map((n) => line(n.card)).join('\n') + '\nIf the purpose is the same, add your variation to that card, its script and its check. If it is different, say how in different_because.');
  const to = path.join(dir, group, name);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.mkdirSync(to);
  if (!near.length) delete card.different_because;
  fs.writeFileSync(path.join(to, 'bench.json'), JSON.stringify(card, null, 2) + '\n');
  fs.writeFileSync(path.join(to, 'run.js'), RUN);
  fs.writeFileSync(path.join(to, 'check.test.js'), checkFile(card.variations.map((v) => v.id)));
  fs.mkdirSync(path.join(root, 'benches'), { recursive: true });
  record(path.join(root, 'benches'), { what: 'new', bench: name, seat });
  return { made: true, text: 'made ' + to + '\nWrite run.js and one short example per variation in check.test.js, then: node consonance/benches/bench.js check ' + name };
}
function check(card) {
  const wrong = problems(card, card.dir);
  if (wrong.length) return { ok: false, text: card.name + ' is not whole:\n  ' + wrong.join('\n  ') };
  const env = ownEnv(); delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', path.join(card.dir, 'check.test.js')], { encoding: 'utf8', env, windowsHide: true, maxBuffer: 1 << 26 });
  const ran = new Set([...r.stdout.matchAll(/^\s*ok \d+ - ([a-z0-9-]+):.*$/gm)].filter((m) => !/# (SKIP|TODO)/i.test(m[0])).map((m) => m[1])), missing = card.variations.filter((v) => !ran.has(v.id)).map((v) => v.id);
  const ok = r.status === 0 && !missing.length;
  return { ok, text: card.name + ': ' + (ok ? 'whole; all ' + card.variations.length + ' variations pass' : 'NOT passing: ' + (missing.join(', ') || 'exit ' + r.status) + '\n' + r.stdout.split('\n').filter((l) => /not ok|error:/.test(l)).slice(0, 12).join('\n')) };
}

// ---- counting ----
const monday = (d) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x.toISOString().slice(0, 10); };
const newest = (m) => [...m.values()].sort((a, b) => b.last.localeCompare(a.last));
function report({ repo = REPO, dir = CARDS, root = scratch.scratchRoot(), now = Date.now(), weeks = 8, others = [] } = {}) {
  const since = monday(now - (weeks - 1) * 7 * 864e5);
  const added = (args) => {
    const r = spawnSync('git', ['-C', repo, 'log', '--no-renames', '--diff-filter=A', '--format=@%cI', '--name-only', ...args], { encoding: 'utf8', env: ownEnv(), maxBuffer: 1 << 28, windowsHide: true });
    if (r.status !== 0) throw new Error('git log failed: ' + r.stderr);
    const first = new Map(); let at = '';
    for (const l of r.stdout.split(/\r?\n/)) { if (l.startsWith('@')) at = l.slice(1); else if (l) first.set(l, at); }   // newest first, so the last one kept is the first time
    return first;
  };
  const made = new Map([...added(['--', 'consonance/benches'])].filter(([f]) => f.endsWith('/bench.json')).map(([f, at]) => [f.split('/').at(-2), at]));
  const jobs = [...added(['--since=' + since, '--', 'exo_memory/handback'])].filter(([f]) => /^exo_memory\/handback\/[^/]+\.md$/.test(f));
  const log = (f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim());
  let lines = [];
  try { lines = log(path.join(root, 'benches', 'uses.jsonl')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const rows = [...new Set([...lines, ...others.flatMap(log)])].map((l) => JSON.parse(l)).sort((a, b) => a.at.localeCompare(b.at));   // one line in two logs is one act
  const uses = rows.filter((r) => r.what === 'use');
  const table = Array.from({ length: weeks }, (_, i) => monday(Date.parse(since) + i * 7 * 864e5)).map((w) => [w, [...made.values()].filter((at) => monday(at) === w).length, jobs.filter(([, at]) => monday(at) === w).length, uses.filter((u) => monday(u.at) === w).length]);
  const cards = readCards(dir).map((c) => {
    const mine = uses.filter((u) => u.bench === c.name), last = mine.length ? mine.at(-1).at : null, from = last || made.get(c.name);
    const idle = from ? Math.floor((now - Date.parse(from)) / 864e5) : 0;
    return { name: c.name, uses: mine.length, last, idle, putAway: idle >= IDLE_DAYS };
  });
  const finds = rows.filter((r) => r.what === 'find' && r.words), missed = new Map(), weak = new Map();   // weak: answered, by something that held little of it, which is as good as a miss
  for (const f of finds) {
    const got = [...f.offered, ...(f.also || [])], into = !got.length ? missed : f.best < LITTLE ? weak : null; if (!into) continue;
    const m = into.get(f.words) || { words: f.words, times: 0 }; m.times++; m.last = f.at; if (got.length) m.got = got; into.set(f.words, m);
  }
  return { table, cards, others: others.length, finds: finds.length, missed: newest(missed), weak: newest(weak) };
}
const reportText = (r) => ['week of      new benches   jobs   uses', ...r.table.map(([w, n, j, u]) => w + String(n).padStart(14) + String(j).padStart(7) + String(u).padStart(7)), '',
  ...r.cards.map((c) => c.name.padEnd(22) + String(c.uses).padStart(4) + ' uses, last ' + (c.last ? c.last.slice(0, 10) : 'never') + (c.putAway ? '   READY TO PUT AWAY (unused ' + c.idle + ' days)' : '')), '',
  'Searches: ' + r.finds + (r.missed.length ? '. These found nothing; where a bench does fit, add the words to its card, and a tool, to its first comment:' : r.finds ? ', and each was offered something' : ''), ...r.missed.map((m) => '  ' + m.last.slice(0, 10) + '  ' + m.words + (m.times > 1 ? '  (' + m.times + ' times)' : '')), '',
  ...(r.weak.length ? ['These were offered something that held little of what was asked, so look at them as misses:', ...r.weak.map((m) => '  ' + m.last.slice(0, 10) + '  ' + m.words + '  -> ' + m.got.join(', ')), ''] : []),
  (r.others ? 'Uses are this machine\'s and those of ' + r.others + ' other log' + (r.others > 1 ? 's' : '') : 'Uses are this machine\'s') + '. Jobs are hand-backs git first saw that week. New benches near none is good only while uses are not.'].join('\n');

// ---- the command line ----
function flags(argv) {
  const o = {}, words = [];
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) { words.push(argv[i]); continue; }
    const eq = argv[i].indexOf('='), k = argv[i].slice(2, eq < 0 ? undefined : eq);
    if (eq < 0 && i + 1 >= argv.length) throw refuse('--' + k + ' needs a value');
    if (Object.hasOwn(o, k)) throw refuse('--' + k + ' is given twice; several values go in one, with commas');
    o[k] = eq < 0 ? argv[++i] : argv[i].slice(eq + 1);
  }
  return { o, words };
}
async function cli(argv) {
  const [cmd, ...rest] = argv;
  const { o, words } = flags(rest), say = (s) => { console.log(s); return 0; };
  if (cmd === 'find') {
    const cards = readCards(), q = words.join(' ').trim(); if (!q) return say(find(cards, q) + '\n\nAnd the tools and helpers: say what you want to do, bench.js find "<words>"');
    const helpers = readHelpers(), found = search(cards, helpers, q); recordFind(found, q); return say(answer(found, cards, helpers));
  }
  if (cmd === 'show' && words[0] && !readCards().some((x) => x.name === words[0] || x.group + '/' + x.name === words[0])) { const hs = readHelpers().filter((h) => h.name === words[0] || path.basename(h.file) === words[0]); if (hs.length) return say(hs.map(showHelper).join('\n\n')); }
  if (cmd === 'show' && words[0]) { const c = cardCalled(words[0]); return say(show(c) + shelf.listed(c)); }
  if (cmd === 'use' && words[0]) { const { seat, out, ...given } = o; if (words.length > 1) throw refuse('what is ' + JSON.stringify(words[1]) + '? A value with spaces needs quotes'); return use(cardCalled(words[0]), given, { seat: seatLetter(process.env, seat), out }); }
  if (cmd === 'reset' && words[0]) return say(reset(cardCalled(words[0]).name, seatLetter(process.env, o.seat)));
  if (cmd === 'new' && words[0]) return say(make(words[0], o.card, { seat: o.seat || '' }).text);
  if (cmd === 'shelve' && words[0] && words[1]) { shelf.shelve(cardCalled(words[0]), words[1], o, { log: console.log }); return 0; }
  if (cmd === 'check') { let bad = 0; for (const c of words[0] ? [cardCalled(words[0])] : readCards()) { const r = check(c); console.log(r.text); if (!r.ok) bad++; } return bad ? 1 : 0; }
  if (cmd === 'report') return say(reportText(report({ others: o.with ? o.with.split(',') : [] })));
  console.error('bench.js: find [words] | show <name> | use <name> --<setting> <value> [--out <folder>] [--seat <letter>] | new <group>/<name> [--card <file>] | check [<name>] | reset <name> [--seat <letter>] | shelve <name> <file or folder> --name <n> --what <text> --ours <text> [--seconds <n>] | report [--with <uses.jsonl>]');
  return 2;
}
module.exports = { readCards, problems, rank, search, twins, find, show, settings, seatLetter, stationOf, claim, use, reset, make, check, report, reportText, flags };

if (require.main === module) {
  cli(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.refused ? 'bench: ' + e.message : e.stack); process.exitCode = 2; });
}
