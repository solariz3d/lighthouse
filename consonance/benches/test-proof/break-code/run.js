'use strict';
/* break-code: plant one fault at a time and see whether the tests go red. The faults are the caller's, in a file of rows; see bench.json. */
const fs = require('fs');
const path = require('path');
const T = require('../../lib/tree.js');

function loadRows(file, defaultFile) {
  const abs = path.resolve(file);
  if (!fs.existsSync(abs)) throw T.refuse('there is no rows file ' + abs);
  let given; try { given = require(abs); } catch (e) { throw T.refuse('the rows file could not be read: ' + e.message); }
  const rows = Array.isArray(given) ? given : given && given.rows;
  if (!Array.isArray(rows) || !rows.length) throw T.refuse('the rows file must hold a list of rows, and at least one');
  const bad = [];
  const out = rows.map((r, i) => {
    const o = Array.isArray(r) ? (r.length === 3 ? { name: r[0], from: r[1], to: r[2] } : { name: r[0], file: r[1], from: r[2], to: r[3] }) : { ...r };
    const swaps = [o, ...(o.also || [])].map((s) => ({ file: s.file || o.file || defaultFile, from: s.from, to: s.to, nth: s.nth }));
    if (typeof o.name !== 'string' || !o.name.trim()) bad.push('row ' + (i + 1) + ': no name');
    for (const s of swaps) {
      if (!s.file) bad.push('row ' + (i + 1) + ': no file (in the row, or the file setting for all rows)');
      if (typeof s.from !== 'string' || !s.from) bad.push('row ' + (i + 1) + ': no "from" text');
      if (typeof s.to !== 'string') bad.push('row ' + (i + 1) + ': no "to" text (it may be empty, to take the line out)');
      if (s.from === s.to) bad.push('row ' + (i + 1) + ': "to" is the same as "from"');
      if (s.nth !== undefined && !(Number.isInteger(s.nth) && s.nth > 0)) bad.push('row ' + (i + 1) + ': nth is a whole number from 1');
    }
    return { name: String(o.name), swaps, node: o.node, cargo: o.cargo, expect: o.expect };
  });
  if (bad.length) throw T.refuse('the rows file is not right:\n  ' + bad.join('\n  '));
  return out;
}

/** Put one swap into a text. -> { text }, or { why } when the place is not exactly one place. Line ends follow the file. */
function swap(text, { from, to, nth }) {
  const crlf = text.includes('\r\n'), fit = (s) => (crlf ? s.replace(/\r?\n/g, '\r\n') : s.replace(/\r\n/g, '\n'));
  const a = fit(from), pieces = text.split(a), n = pieces.length - 1;
  if (n === 0) return { why: 'the text is not there' };
  if (nth === undefined && n !== 1) return { why: 'the text is there ' + n + ' times; make it longer, or say which with nth' };
  if (nth > n) return { why: 'nth is ' + nth + ' and the text is there ' + n + ' time(s)' };
  const at = pieces.slice(0, nth || 1).join(a).length;
  return { text: text.slice(0, at) + fit(to) + text.slice(at + a.length) };
}
function plan(tree, row) {
  const texts = new Map(), why = [];
  for (const s of row.swaps) {
    const p = T.insideTree(tree, s.file);
    if (!texts.has(p)) { if (!fs.existsSync(p)) { why.push('there is no ' + s.file); continue; } const t = fs.readFileSync(p, 'utf8'); texts.set(p, { was: t, now: t }); }
    const r = swap(texts.get(p).now, s);
    if (r.why) why.push(s.file + ': ' + r.why); else texts.get(p).now = r.text;
  }
  return { texts, why };
}

async function run({ inputs, station, out, log }) {
  const all = loadRows(inputs.rows, inputs.file);
  const only = T.list(inputs.only);
  const rows = only.length ? all.filter((r, i) => only.some((o) => o === String(i + 1) || r.name === o || r.name.startsWith(o + ' '))) : all;
  if (!rows.length) throw T.refuse('only ' + inputs.only + ' picks no row');
  if (inputs.working === 'yes' && inputs.ref !== 'HEAD') throw T.refuse('working lays your uncommitted files over HEAD, so it cannot be used with ref');
  const spec = T.testSpec(inputs);
  const specOf = (r) => (r.node || r.cargo ? { ...spec, node: r.node ? [].concat(r.node) : [], cargo: r.cargo || '' } : spec);
  const { tree, top } = T.openTree(station, inputs.repo);
  try {
    const no = T.stand(tree, top, inputs.ref); if (no) throw T.refuse(no);
    if (inputs.working === 'yes') T.layWorking(top, tree);
    // Every row is tried on the text before anything runs, so a row that cannot be planted costs a second and not a build.
    const misfits = rows.map((r) => [r, plan(tree, r).why]).filter(([, w]) => w.length);
    if (misfits.length) throw T.refuse('nothing was run, because these rows do not fit the code:\n' + misfits.map(([r, w]) => '  ' + r.name + '\n      ' + w.join('\n      ')).join('\n'));
    const specs = [...new Map(rows.map((r) => [JSON.stringify(specOf(r)), specOf(r)])).entries()];
    T.beHeavy(specs.map(([, s]) => s), 'bench break-code');
    for (const [, s] of specs) {
      const b = await T.runTests(s, { tree, station, logDir: out, label: 'unbroken' });
      log('unbroken: ' + b.state + ', ' + b.ok.length + ' passed, ' + b.fails.length + ' failed, ' + b.seconds + ' s');
      if (b.state !== 'green') throw T.refuse('the tests are not green on the unbroken code, so a red would say nothing: ' + (b.why || b.fails.join(' | ')));
    }
    const lines = [], count = { caught: 0, SURVIVED: 0, 'DID NOT RUN': 0, 'WRONG TEST': 0 };
    for (const [i, r] of rows.entries()) {
      const { texts } = plan(tree, r);
      let t;
      try { for (const [p, x] of texts) fs.writeFileSync(p, x.now); t = await T.runTests(specOf(r), { tree, station, logDir: out, label: 'fault-' + (i + 1) }); }
      finally { for (const [p, x] of texts) fs.writeFileSync(p, x.was); }
      const verdict = t.state === 'none' ? 'DID NOT RUN' : t.state === 'green' ? 'SURVIVED' : r.expect && !t.fails.some((f) => f.includes(r.expect)) ? 'WRONG TEST' : 'caught';
      count[verdict]++;
      const by = verdict === 'DID NOT RUN' ? t.why : verdict === 'WRONG TEST' ? 'wanted ' + r.expect + '; red: ' + t.fails.join(' | ') : t.fails.join(' | ');
      lines.push([verdict, r.name, t.seconds, by].join('\t'));
      log(verdict.padEnd(12) + r.name + (verdict === 'caught' ? '   (' + t.fails.length + ' red)' : by ? '   ' + by : ''));
      fs.writeFileSync(path.join(out, 'faults.tsv'), 'verdict\tfault\tseconds\tred tests, or why\n' + lines.join('\n') + '\n');
    }
    log(rows.length + ' faults: ' + count.caught + ' caught, ' + count.SURVIVED + ' survived, ' + count['WRONG TEST'] + ' caught by another test, ' + count['DID NOT RUN'] + ' did not run');
    return count.caught === rows.length ? 0 : 1;
  } finally { T.clean(tree); }
}
module.exports = { leftIn: T.leftIn, run, swap, loadRows };
