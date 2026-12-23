'use strict';
/* The cost sheet's arithmetic: what each thing in the hub costs = the frames with nothing switched off, less the frames with that thing off.
 * A row may bring its own frames with nothing off (base), taken in pairs with its own: then it is set against those, pair by pair, and against no other row.
 * No browser and no files here, so it can be tested by hand-made numbers. A number that could not be read is null all the way through, never 0. */
const COLS = ['script', 'card', 'whole'], SHARE = 0.2;   // a planted cost must come back within this share of its size
const r2 = (x) => (x === null ? null : Math.round(x * 100) / 100 + 0);   // + 0 turns -0 into 0
const minus = (a, b) => (a == null || b == null ? null : a - b);
const each = (f) => Object.fromEntries(COLS.map((c) => [c, f(c)]));
const within = (x, size) => x !== null && Math.abs(x) <= SHARE * size + 1e-9;   // the hair on top is for binary fractions: 0.8 of 4 must count as a fifth

/** The middle of a list, or null when it is empty. */
function median(list) {
  if (!list || !list.length) return null;
  const a = [...list].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
const isNothing = (r) => r.id === 'nothing', nothings = (place) => (place.rows || []).filter(isNothing);
/** The medians of one column over some rows, or null when any of them was not read. */
const medians = (rows, c) => { const m = rows.map((r) => median(r[c])); return m.length && !m.includes(null) ? m : null; };

/** Frames taken in pairs: the middle of the differences, pair by pair, so what came and went while the row was taken falls out. */
const pairwise = (a, b) => (!a.length || !b.length ? null : a.length === b.length ? median(a.map((x, k) => x - b[k])) : median(a) - median(b));

function baseOf(place) {
  const n = nothings(place);
  return { ...each((c) => r2(median(medians(n, c)))), draws: n[0]?.draws ?? null, triangles: n[0]?.triangles ?? null };
}
function noiseOf(place) {   // how far the frames move when nothing at all was changed
  const n = nothings(place);
  if (n.some((r) => r.base)) { const c = n.map((r, i) => costOf(n, i)); return each((k) => (c.some((x) => x[k] === null) ? null : r2(Math.max(...c.map((x) => Math.abs(x[k])))))); }   // taken in pairs: what switching off nothing came out as, at its worst
  return each((c) => { const m = medians(n, c); return m && m.length > 1 ? r2(Math.max(...m.slice(1).map((x, i) => Math.abs(x - m[i])))) : null; });
}
/** One row's cost against the 'nothing' rows either side of it, so a machine that slows down as it goes is not taken for a cost. Null with none beside it. */
function costOf(rows, i) {
  const row = rows[i];
  if (row.base) return { ...each((c) => r2(pairwise(row.base[c] || [], row[c] || []))), draws: minus(row.base.draws, row.draws), triangles: minus(row.base.triangles, row.triangles), bytes: row.bytes || 0 };
  const sides = [rows.slice(0, i).findLast(isNothing), rows.slice(i + 1).find(isNothing)].filter(Boolean);
  if (!sides.length) return null;
  const cost = each((c) => { const m = medians(sides, c); return r2(minus(m && m.reduce((a, b) => a + b, 0) / m.length, median(row[c]))); });
  return { ...cost, draws: minus(sides[0].draws, row.draws), triangles: minus(sides[0].triangles, row.triangles), bytes: row.bytes || 0 };
}

function placeOf(place, later) {
  const raw = place.rows || [], base = baseOf(place), noise = noiseOf(place), missing = [...(place.missing || [])], rows = [], cost = new Map();
  const add = (id, what, c, more = {}) => rows.push({ id, what, ...c, quiet: c.whole !== null && noise.whole !== null && Math.abs(c.whole) <= noise.whole, part: null, opening: false, ...more });
  raw.forEach((r, i) => { if (isNothing(r)) return; const c = costOf(raw, i); if (c) cost.set(r, c); else missing.push({ id: r.id, what: r.what, why: 'no frames with nothing switched off beside it' }); });
  const things = [...cost.keys()].filter((r) => r.kind !== 'planted' && !r.opening), named = (id) => things.find((r) => r.id === id);
  for (const r of things) {
    const [, stem, half] = /^(.+)-(off|plain)$/.exec(r.id) || [], c = cost.get(r), split = { id: stem + '-glass', what: r.what + ', split into glass and shapes' };
    if (!stem) add(r.id, r.what, c);
    else if (half === 'plain') { if (!named(stem + '-off')) missing.push({ ...split, why: 'the whole of it was not switched off' }); }   // with its other half there, it is added below
    else {
      const plain = named(stem + '-plain'), g = cost.get(plain); add(stem, r.what, c);
      if (!g) { missing.push({ ...split, why: 'its glass could not be made plain' }); continue; }
      add(stem + '-glass', 'its glass', g, { part: stem });
      add(stem + '-shapes', 'its shapes', { ...c, ...each((k) => r2(minus(c[k], g[k]))) }, { part: stem });   // what is left once the glass is paid for
    }
  }
  // a thing left out as the page is built is judged against a second opening with nothing left out, because two openings differ by more than two looks at one
  const costs = [];
  let noiseOpenings = null;
  for (const o of later) {
    if (!o.places) { missing.push({ id: o.id, what: o.what, why: o.missing || 'that opening was not made' }); continue; }
    const p = o.places.find((x) => x.id === place.id);
    if (!p || !nothings(p).length || !nothings(place).length) { missing.push({ id: o.id, what: o.what, why: 'no frames to set side by side here' }); continue; }
    const b = baseOf(p), c = { ...each((k) => r2(minus(base[k], b[k]))), draws: minus(base.draws, b.draws), triangles: minus(base.triangles, b.triangles), bytes: 0 };
    if (o.id === 'again') noiseOpenings = each((k) => (c[k] === null ? null : Math.abs(c[k]))); else costs.push([o, c]);
  }
  // the same, where the second opening's frames were taken in pairs with this one's and stand among its rows
  for (const r of [...cost.keys()].filter((x) => x.opening)) { const c = cost.get(r); if (r.id === 'again') noiseOpenings = each((k) => (c[k] === null ? null : Math.abs(c[k]))); else costs.push([r, c]); }
  const still = noiseOpenings ? noiseOpenings.whole : null;
  for (const [o, c] of costs) add(o.id, o.what, c, { opening: true, quiet: c.whole !== null && still !== null && Math.abs(c.whole) <= still });
  const heaviest = rows.filter((r) => !r.part && !r.quiet && r.whole > 0).sort((a, b) => b.whole - a.whole).slice(0, 3).map(({ id, what, script, card, whole }) => ({ id, what, script, card, whole }));
  const planted = raw.filter((r) => r.kind === 'planted').map((r) => ({ id: r.id, cost: cost.get(r) }));
  return { sheet: { id: place.id, what: place.what, base, noise, noiseOpenings, rows, missing, heaviest }, planted };
}

/** Did the costs put in on purpose come out, in the right column and at the right size? If not, the rest of the sheet is not to be believed. */
function plantedOf(size, places) {
  if (!size) return null;
  // one in script and one on the card at every place: a cost that was never planted comes out as not held, never as nothing to say
  const rows = places.flatMap(({ sheet, planted }) => ['planted-script', 'planted-card'].map((id) => planted.find((x) => x.id === id) || { id, cost: null }).map(({ id, cost }) => {
    const column = id === 'planted-card' ? 'card' : 'script', longer = (c) => r2(minus(0, cost ? cost[c] : null));   // a planted cost makes the frames longer, so its cost is below zero
    const found = longer(column), other = longer(column === 'card' ? 'script' : 'card');
    return { place: sheet.id, id, column, found, other, ok: within(minus(found, size), size) && within(other, size) };
  }));
  const control = places.map(({ sheet: { id, noise } }) => ({ place: id, script: noise.script, card: noise.card, ok: within(noise.script, size) && within(noise.card, size) }));
  return { size, ok: [...rows, ...control].every((x) => x.ok), rows, control };
}

/** The raw frames in, the cost sheet out. */
function table(raw) {
  const [main, ...later] = raw.openings, places = ((main && main.places) || []).map((p) => placeOf(p, later));
  return { clock: raw.clock, places: places.map((p) => p.sheet), planted: plantedOf(raw.plant, places) };
}

const NOT = 'not read', num = (x, d = 2) => (x == null ? NOT : x.toFixed(d)), ms = (x, d) => (x == null ? NOT : num(x, d) + ' ms'), held = (ok) => (ok ? 'held' : 'NOT held');
const count = (x) => (x == null ? NOT : String(x)), tris = (x) => (x == null ? NOT : Math.abs(x) >= 1e4 ? (x / 1e6).toFixed(2) + ' M' : String(x));   // a few thousand would print as 0.00 M
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');   // a bar or a new line in a name would break the table

/** The sheet as text, for a log. */
function text(t) {
  const out = [], moved = (n) => `script ${num(n.script)}, card ${num(n.card)}, whole ${ms(n.whole)}`;
  for (const p of t.places) {
    const b = p.base, heavy = (r) => (r.whole === null ? -Infinity : r.whole), tops = p.rows.filter((r) => !r.part).sort((x, y) => (heavy(y) > heavy(x)) - (heavy(y) < heavy(x)));
    out.push('## ' + p.what, `nothing off: script ${ms(b.script)}, card ${ms(b.card)}, whole frame ${ms(b.whole)}; ${count(b.draws)} draws, ${tris(b.triangles)} triangles`);
    out.push(`switching off nothing moved it by: ${moved(p.noise)}${p.noiseOpenings ? '; between two openings: ' + moved(p.noiseOpenings) : ''}`, '');
    out.push('| switched off | script ms | card ms | whole frame ms | draws | triangles | shapes MB |', '|---|---|---|---|---|---|---|');
    for (const r of tops.flatMap((s) => [s, ...p.rows.filter((x) => x.part && x.part === s.id)])) {
      const name = (r.part ? '· ' : '') + cell(r.what) + (r.opening ? ' (a fresh opening)' : '') + (r.quiet ? ' (within the noise)' : '');
      out.push(`| ${name} | ${num(r.script)} | ${num(r.card)} | ${num(r.whole)} | ${count(r.draws)} | ${tris(r.triangles)} | ${(r.bytes / 1e6).toFixed(1)} |`);
    }
    for (const m of p.missing) out.push(`| ${cell(m.what)} | not there: ${cell(m.why)} | | | | | |`);
    out.push('', 'heaviest: ' + (p.heaviest.map((h) => h.what).join(', ') || 'nothing cost anything'), '');
  }
  if (t.planted) {
    const { size, ok, rows, control } = t.planted, at = (id) => (t.places.find((p) => p.id === id) || { what: id }).what, on = { script: 'in script', card: 'on the card' };
    for (const r of rows) out.push(`planted ${size} ms ${on[r.column]} at ${at(r.place)}: ${ms(r.found, 1)} came out ${on[r.column]}, ${num(r.other, 1)} ${on[r.column === 'card' ? 'script' : 'card']}: ${held(r.ok)}`);
    for (const c of control) out.push(`nothing planted at ${at(c.place)}: script moved by ${ms(c.script)}, card by ${ms(c.card)}: ${held(c.ok)}`);
    // how near they came is the sheet's own error: every row of it is to be read with this beside it
    const share = (r) => (r.found === null ? 'not read' : Math.round(100 * r.found / size) + ' %'), worst = (k) => { const v = control.map((c) => c[k]); return v.includes(null) ? NOT : Math.max(...v).toFixed(2) + ' ms'; };
    out.push(`THE SHEET'S ERROR: of ${size} ms planted, ${rows.map((r) => `${share(r)} came out ${on[r.column]} at ${at(r.place)}`).join(', ')}; switching off nothing came out as up to ${worst('script')} in script and ${worst('card')} on the card`);
    out.push('THE PLANTED COSTS: ' + held(ok));
  }
  return out.join('\n').trimEnd();
}
module.exports = { median, table, text };
