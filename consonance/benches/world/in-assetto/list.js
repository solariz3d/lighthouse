'use strict';
/* list.js: several folders in one visit, one after the other. Each part is a whole visit of its own (visit.js): the settings are kept before it and are back after it, so what goes wrong in
 * one costs only that one; but when the FIRST one fails, and nothing stands in for it, the visit ends there. What is known of the time is said before anything is touched.
 *   the list: { "parts": [ { "name", "track", "stops", "hour", "unless-opened", and any setting of a single visit } ] }; paths count from the list's own folder
 *   unless-opened: the name of an earlier part; this one is only opened when that one never showed a picture */
const fs = require('fs'), path = require('path');
const V = require('./visit.js'), { pageOf } = require('./page.js'), { READ } = require('./app.js'), SEEN = require('./seen.js');
const MENU = 15, PICTURE = 3, FRAME = 0.35, TREMBLE = 3, QUICK = 40, TRIES = 3, CLOSE = 20, KEEP = 15, COPY = 120e6, COPY_SLOW = 50e6, MOST_MIN = 85;   // seconds, bytes a second. A hold on the machine lapses after 90 minutes
const OWN = ['name', 'title', 'beside', 'track', 'stops', 'hour', 'unless-opened', 'car', 'skin', 'skin-from', 'weather', 'wind', 'style', 'filter', 'settings', 'date', 'far', 'settle', 'watch', 'load-limit', 'tour-limit', 'twice'];

/** the tour, by what each stop waits for; it goes by the clock, so slow frames hardly lengthen it */
const lengthOf = (w) => w.reduce((n, p, i) => (i ? n + Math.hypot(...p.map((v, k) => v - w[i - 1][k])) : 0), 0);
const ownOf = (s, x) => (x.clock !== undefined ? 4 : 0) + (x.set ? 2.5 : 0) + (x.jump ? x.jump + 5 - s.settle : 0) + (x.seen ? s.settle + 5 + Math.floor(lengthOf(x.way) / x.seen) * ((x.still || 1.5) + 0.5) : 0) + (x.way ? (x.first ? s.settle : 1.5) + lengthOf(x.way) / x.speed - s.settle - s.watch : 0) + (x.groups ? (2 * x.groups.length + 1) * ((x.each || 1.6) + 0.35) : 0) + (x.bare ? 4 * 3.1 : 0) + (x.acts || []).reduce((n, a) => n + (a.wait || (a.key ? 0.24 : a.put ? 0.5 : a.fuel ? 0.2 : a.picture ? PICTURE : a.pass ? a.shots * PICTURE + 4 : a.ai ? a.seconds + 8 + a.film.reduce((m, f) => m + f.seconds * a.fps * FRAME, 0) : 0)), 0);   // a moving pass, the groups, the passes (app.js)
const tourOf = (s) => MENU + s.stops.reduce((n, x) => n + ownOf(s, x) + (x.car ? 2 * s.settle + TREMBLE : s.settle) + s.watch + PICTURE + READ + (x.again ? x.again + PICTURE : 0), 0);
/** { copy, tour, least, most } in seconds: least has no loading in it, for nobody knows that beforehand; most is every limit reached */
function timeOf(s) { const tour = tourOf(s), first = s.twice ? tourOf({ ...s, stops: s.stops.slice(0, 1) }) : 0, again = s.twice ? 2 : 1, least = KEEP + s.bytes / COPY + tour + first + again * CLOSE / 2; return { copy: s.bytes / COPY, tour: tour + first, least, loads: again, most: KEEP + s.bytes / COPY_SLOW + again * ((TRIES - 1) * QUICK + s.loadLimit + CLOSE) + s.tourLimit + (s.twice ? first + 60 : 0) }; }

/** reads the list; what is wrong with the list itself stops all, what is wrong with one folder is written down with that part and costs no other its turn */
function partsOf(file, specOf) {
  const all = JSON.parse(fs.readFileSync(file, 'utf8')), list = all.parts, names = new Set(), from = path.dirname(path.resolve(file)); if (!Array.isArray(list) || !list.length) throw V.refuse('the list has no parts');
  return list.map((p) => {
    if (!/^[a-z0-9-]{1,40}$/.test(p.name || '') || names.has(p.name)) throw V.refuse('every part has its own name, of small letters, digits and -: ' + p.name);
    const odd = Object.keys(p).filter((k) => !OWN.includes(k)); if (odd.length) throw V.refuse(p.name + ': not a setting of a part: ' + odd.join(', '));
    if (p['unless-opened'] !== undefined && !names.has(p['unless-opened'])) throw V.refuse(p.name + ': unless-opened names a part that comes before it; got ' + p['unless-opened']); if (p.beside !== undefined && !names.has(p.beside)) throw V.refuse(p.name + ': beside names a part that comes before it; got ' + p.beside); if (p.title !== undefined && !(typeof p.title === 'string' && p.title.length <= 120)) throw V.refuse(p.name + ': title is a line of text'); names.add(p.name);
    const part = { name: p.name, title: p.title || null, beside: p.beside || null, unless: p['unless-opened'] || null, spec: null, time: null, state: 'waiting', why: null };
    try { if (!p.track || !p.stops) throw V.refuse('it says no track or no stops'); const s = specOf({ ...p, track: path.resolve(from, p.track), stops: path.resolve(from, p.stops), ...(p.settings ? { settings: path.resolve(from, p.settings) } : {}), ...(p.style ? { style: path.resolve(from, p.style) } : {}), ...(p['skin-from'] ? { 'skin-from': path.resolve(from, p['skin-from']) } : {}) }); s.bytes = V.trackOf(s.track).bytes; if (!p['tour-limit']) s.tourLimit = Math.ceil(tourOf(s) * 1.5 + 30); part.spec = s; part.time = timeOf(s); if (tourOf(s) > s.tourLimit - 20) throw V.refuse(`its tour takes ${Math.ceil(tourOf(s))} s, more than its tour-limit leaves`); }
    catch (e) { if (!e.refused && !(e instanceof SyntaxError) && !e.code) throw e; part.state = 'not opened'; part.why = e.message; part.spec = null; }
    return part;
  });
}
const min = (s) => Math.ceil(s / 60) + ' min';
/** least and most of the whole, in seconds. A part that only stands in for another is not in the least; and where it is opened, that other one had no tour */
function totalOf(parts) {
  const on = parts.filter((p) => p.spec), sum = (l, k) => l.reduce((n, p) => n + p.time[k], 0); let most = sum(on.filter((p) => !p.unless), 'most');
  for (const name of new Set(on.map((p) => p.unless).filter(Boolean))) { const first = on.find((p) => p.name === name); most += Math.max(0, sum(on.filter((p) => p.unless === name), 'most') - (first ? first.spec.tourLimit : 0)); }
  return { least: sum(on.filter((p) => !p.unless), 'least'), most, loads: on.filter((p) => !p.unless).reduce((n, p) => n + (p.time.loads || 1), 0) };
}
function planOf(parts, limit) {
  const t = totalOf(parts), n = (v) => String(Math.round(v)).padStart(6);
  return ['part                      GB    copy   tour  load limit   most   (seconds)', ...parts.map((p) => (p.spec ? `${p.name.padEnd(22)} ${(p.spec.bytes / 1e9).toFixed(2).padStart(5)}  ${n(p.time.copy)} ${n(p.time.tour)}  ${n(p.spec.loadLimit)}     ${n(p.time.most)}${p.unless ? '   only if ' + p.unless + ' does not open' : ''}` : `${p.name.padEnd(22)} WILL NOT BE OPENED: ${p.why}`)), '',
    `the whole visit: ${min(t.least)} and the ${t.loads} loadings, which nobody has timed yet; at the very most ${min(t.most)}` + (t.most > limit ? `: MORE THAN THE ${min(limit)} THE VISIT MAY TAKE, it would be refused` : '')];
}
/** how a part went, in one word for the table */
const STATE = { whole: 'gone through', hang: 'hung', closed: 'crashed', byhand: 'closed by hand', stopped: 'too slow', late: 'out of time', quick: 'ended at once', off: 'called off', full: 'closed: too little memory left' };

/** goes through the parts. `one(spec, folder, more)` is a single visit: { r, ok, telling }. After each part the sheet is written anew, so a visit that is stopped leaves what it had */
async function runList({ parts, limit, out, sheet, log, one, now = Date.now }) {
  const t = totalOf(parts), end = now() + limit * 1000; let halt = null; const write = () => { fs.writeFileSync(path.join(out, 'visit.json'), JSON.stringify(parts.map(({ spec, ...p }) => ({ ...p, track: spec && spec.track, hour: spec && spec.hour })), null, 1)); fs.writeFileSync(path.join(out, sheet), pageOf(parts)); };
  if (!parts.some((p) => p.spec)) throw V.refuse('none of the parts can be opened: ' + parts.map((p) => p.name + ': ' + p.why).join('; ')); if (t.most > limit) throw V.refuse(`with every limit reached it takes ${min(t.most)}, and the visit may take ${min(limit)}: the last ones could lose their turn`);
  write();
  for (const p of parts) {
    if (!p.spec) { log(`\n${p.name}: not opened: ${p.why}`); continue; } const before = p.unless && parts.find((x) => x.name === p.unless);
    if (halt) { p.state = 'not opened'; p.why = halt; continue; } if (before && (before.opened || before.state === 'not needed')) { p.state = 'not needed'; p.why = before.opened ? before.name + ' opened' : before.why; log(`\n${p.name}: not needed, ${p.why}`); write(); continue; }
    log(`\n=== ${p.name}`); const folder = path.join(out, p.name); fs.mkdirSync(folder, { recursive: true });
    try { const { r, ok, telling } = await one(p.spec, folder, { deadline: end }), run = r.runs[r.runs.length - 1]; p.state = run ? STATE[run.how] : 'gone through without the game'; p.ok = ok; p.telling = telling; p.opened = !!run && run.load !== null; p.run = run || null; p.first = r.first || null; p.back = r.back; const other = p.beside && parts.find((x) => x.name === p.beside); if (other) p.differs = await SEEN.beside(p, other, out, log);
      if (!r.back.ok) halt = 'after ' + p.name + ' not every file was back'; else if (run && run.how === 'byhand') halt = 'the game was closed by hand'; else if (run && /^the car was not held/.test(run.tour?.why || '')) { halt = run.tour.why; p.ok = false; p.why = halt; } else if (run && run.how === 'off') halt = 'the visit was called off'; else if (run && run.how === 'late') halt = 'the visit\'s time was over'; else if (p === parts.find((x) => x.spec) && run && run.how !== 'whole' && !parts.some((x) => x.unless === p.name)) halt = 'the first part failed'; }
    catch (e) { p.state = 'not opened'; p.why = e.message; p.back = e.back || null; p.ok = false; log(p.name + ': ' + e.message); if (e.all) halt = e.message; else if (e.back && !e.back.ok) halt = 'after ' + p.name + ' not every file was back'; }
    write();
  }
  write(); return { ok: parts.every((p) => p.state === 'not needed' || p.ok === true), halt };
}
module.exports = { partsOf, planOf, totalOf, timeOf, runList, MOST_MIN };
