'use strict';
/* step.js: ONE CHECKOUT, IN A PROCESS OF ITS OWN. The maker is run step by step, and every stretch between two yields is timed. run.js asks, and reads the
 * answer from the file it named. The checkout is only read.
 *
 *   node step.js '<json>'    { checkout, file, name, given, setup, roads, times, over, keep, profile, answer }
 *   the answer               { rows: [{ road, runs: [{ steps, whole, long, by, over, overBy }], made, size }], profile }, or { refused: why }, or { broke: what }
 *       profile              null, or { sampled, own: [{ what, ms }] }: the fifteen functions the maker's time went to, each by its own time, over every run but the first
 *       long, by             the longest stretch in ms, and what it ended by: the maker's own word at that yield, or 'its end'
 *       over, overBy         the stretches over the mark: how many, and by what ended them { word: { n, long } }
 *       made, size           what the first run made, as a sum over its text, and how long that text is
 *
 * The land is opened as the hub's own tests open it (the two halves, parsed, with no mouths cut), so a figure here is not the page's to the millisecond: the
 * page has other code warm and other work beside. What carries over is which stretch is the long one, and by how much. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const { pathToFileURL } = require('url');
const { performance } = require('perf_hooks');

const WORLD = ['app', 'home', 'world'];
const refuse = (why) => Object.assign(new Error(why), { refused: true });
const fileOf = (road) => (road ? road.name.replace(/[^\w-]+/g, '_') : 'made') + '.json';

/** What a maker made, as text that is the same whenever the thing is: typed arrays as lists, a function by a word, a thing inside itself by a word. */
function told(v, inside = new Set()) {
  if (typeof v === 'function') return '"(a function)"';
  if (v === undefined) return '"(nothing)"';
  if (typeof v === 'number') return Number.isFinite(v) ? (Object.is(v, -0) ? '-0' : String(v)) : '"' + v + '"';
  if (typeof v === 'bigint') return '"' + v + 'n"';
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (inside.has(v)) return '"(itself again)"';
  inside.add(v); let s;
  if (ArrayBuffer.isView(v)) s = '[' + Array.from(v, (x) => told(x)).join(',') + ']';
  else if (Array.isArray(v) || v instanceof Set) s = '[' + Array.from(v, (x) => told(x, inside)).join(',') + ']';
  else if (v instanceof Map) s = '{' + Array.from(v, ([k, x]) => JSON.stringify(String(k)) + ':' + told(x, inside)).join(',') + '}';
  else s = '{' + Object.keys(v).map((k) => JSON.stringify(k) + ':' + told(v[k], inside)).join(',') + '}';
  inside.delete(v); return s;
}

async function main(ask) {
  const load = (file) => { const f = path.join(ask.checkout, ...WORLD, file); if (!fs.existsSync(f)) throw refuse('there is no ' + file + ' in the world folder of ' + ask.checkout); return import(pathToFileURL(f).href); };
  const mod = await load(ask.file), maker = mod[ask.name];
  if (typeof maker !== 'function') throw refuse(ask.file + ' exports no ' + ask.name + '; it has ' + Object.keys(mod).join(', '));
  const setup = ask.setup ? await import(pathToFileURL(path.resolve(ask.setup)).href) : null;
  if (setup && typeof setup.inputs !== 'function') throw refuse('the setup module exports no inputs({ load, world, road, line })');

  let world = null, roads = [null], Lay = null, Pieces = null;
  if (ask.given !== 'nothing') {
    const N = await load('outside/network.js'), J = await load('hub/roads_joins.js'), { parseLand } = await load('outside/land.js'), { HALVES } = await load('outside/landfile.js');
    const b = zlib.gunzipSync(Buffer.concat(HALVES.map((n) => fs.readFileSync(path.join(ask.checkout, ...WORLD, 'outside', n))))), all = [...N.ROADS, ...J.JOINS], want = String(ask.roads || 'all');
    world = { land: parseLand(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), bridges: N.BRIDGES, roads: all, river: N.RIVER };
    if (want === 'all') roads = all; else if (want === 'rough') roads = all.filter((r) => r.rough);
    else { const names = want.split(';').map((s) => s.trim()).filter(Boolean), miss = names.filter((n) => !all.some((r) => r.name === n)); if (miss.length) throw refuse('no road called ' + miss.join(' or ') + '; there are: ' + all.map((r) => r.name).join(', ')); roads = names.map((n) => all.find((r) => r.name === n)); }
    if (!roads.length) throw refuse('no road is ' + want + ' in ' + ask.checkout);
    Lay = await load('roadside/lay.js');
    if (ask.given === 'pieces' && !setup) { Pieces = { Place: await load('roadside/place.js'), Wall: await load('roadside/wall.js') }; if (typeof Pieces.Wall.rock !== 'function') throw refuse('this checkout\'s wall maker has no rock(line, spots), which the tools of a piece are made with: too old for given pieces'); }
  }

  // a profile of the maker alone: on only while its steps run, so laying the line and opening the land are not in it
  const session = ask.profile ? new (require('inspector').Session)() : null, post = (m, p) => new Promise((ok, no) => session.post(m, p, (e, r) => (e ? no(e) : ok(r)))), own = new Map(); let sampled = 0;
  if (session) { session.connect(); await post('Profiler.enable'); await post('Profiler.setSamplingInterval', { interval: 100 }); }
  const root = pathToFileURL(ask.checkout).href.replace(/\/?$/, '/'), where = (url) => (!url ? '' : url.startsWith(root) ? url.slice(root.length) : url.replace(/^.*\//, ''));
  const tally = ({ nodes, samples, timeDeltas }) => { const by = new Map(nodes.map((n) => [n.id, n.callFrame])); samples.forEach((id, i) => { const f = by.get(id), file = where(f.url); if (f.url.startsWith('node:inspector') || f.functionName === '(idle)' || f.functionName === '(root)') return;   // the profile's own stopping and starting is no cost of the maker
      const key = (f.functionName || '(no name)') + (file ? ', ' + file + ' line ' + (f.lineNumber + 1) : ''); own.set(key, (own.get(key) || 0) + timeDeltas[i] / 1000); sampled += timeDeltas[i] / 1000; }); };

  const rows = [];
  for (const road of roads) {
    const laid = ask.given === 'line' || ask.given === 'pieces' ? Lay.layLine(road, world) : null, line = () => laid || Lay.layLine(road, world), runs = []; let made;
    // a piece beside a road is handed what the hub's own gathering hands it: the line, its places, and the tools with the rock over the walls worked out once
    const spots = Pieces ? Pieces.Place.places(laid) : null, rock = Pieces ? Lay.whole(Pieces.Wall.rock(laid, spots)) : null;
    for (let t = 0; t < ask.times; t++) {
      if (session && t) await post('Profiler.start');   // the first run is left out: code met for the first time is another cost
      const a = setup ? await setup.inputs({ load, world, road, line }) : Pieces ? [laid, spots, { land: world.land, river: world.river, plans: new Map(), rock }] : ask.given === 'line' ? [laid] : ask.given === 'road' ? [road, world] : [];
      if (!Array.isArray(a)) throw refuse('the setup\'s inputs must return a list: what the maker is handed, in order');
      const g = maker(...a); if (!g || typeof g.next !== 'function' || typeof g[Symbol.iterator] !== 'function') throw refuse(ask.name + ' gave no steps: it is no maker in steps (a function*), so there is nothing between two yields to time');
      let steps = 0, whole = 0, long = 0, by = '', over = 0, from = performance.now(); const overBy = {};
      for (;;) { const r = g.next(), ms = performance.now() - from, word = r.done ? 'its end' : String(r.value); steps++; whole += ms; if (ms > long || !by) { long = ms; by = word; }
        if (ms > ask.over) { over++; const o = Object.hasOwn(overBy, word) ? overBy[word] : (overBy[word] = { n: 0, long: 0 }); o.n++; if (ms > o.long) o.long = ms; }
        if (r.done) { if (!t) made = r.value; break; } from = performance.now(); }
      runs.push({ steps, whole, long, by, over, overBy });
      if (session && t) tally((await post('Profiler.stop')).profile);
    }
    const text = told(made); if (ask.keep) fs.writeFileSync(path.join(ask.keep, fileOf(road)), text);
    rows.push({ road: road ? road.name : '', runs, made: crypto.createHash('sha1').update(text).digest('hex'), size: text.length });
  }
  if (session) session.disconnect();
  return { rows, profile: session ? { sampled, own: [...own].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([what, ms]) => ({ what, ms })) } : null };
}

if (require.main === module) {
  const ask = JSON.parse(process.argv[2]);
  main(ask).then((answer) => fs.writeFileSync(ask.answer, JSON.stringify(answer)), (e) => { fs.writeFileSync(ask.answer, JSON.stringify(e && e.refused ? { refused: e.message } : { broke: String((e && e.stack) || e) })); process.exitCode = 1; });
}
module.exports = { told, fileOf };
