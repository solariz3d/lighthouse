// box-count.js - how often did a seat stand at Claude Code's own box because of a delete? Counts them since a mark, and lists each.
//   node consonance/tools/box-count.js --mark        remember where every captured screen ends now; the count starts there
//   node consonance/tools/box-count.js [--days 7]    the count: boxes on the screens since the mark, boxes in the transcripts of those days, refusals before a box
//
// WHY TWO SOURCES. A transcript says outright that a person pressed (`permissionDecision`, circuitBreaker "dangerousRemoval"), but a seat that starts fresh leaves
// only its newest old transcript behind: of the two boxes of 2026-12-27 one was gone from them the same evening. The captured screens keep every box, with
// no time beside it, so they are read from the mark on. A box seen in both is in both counts: do not add them.
'use strict';
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const H = require('../hooks/here.js');

const markFile = (data) => path.join(data, 'box-count.mark.json');
const plain = (s) => s.replace(/\x1b\[\d*C/g, ' ').replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/\x1b\][^\x07]*\x07/g, '').replace(/[\u2500-\u257f\s]+/g, ' ');
const BOX = /^Dangerous (?:rm|rmdir) operation (?:on|not ruled out|detected).{0,900}?will automatically (?:deny|block) this request.{0,200}?Do you want to proceed\?/;

/** The boxes painted on one captured screen from byte `from`: [{ at, what }]. A box is painted many times while it stands: the same words within 4 MB are one. */
function boxesOnScreen(file, from = 0) {
  const fd = fs.openSync(file, 'r'), size = fs.fstatSync(fd).size, B = 8 << 20, OVER = 1 << 16, buf = Buffer.alloc(B + OVER), out = [], last = new Map();
  try {
    for (let pos = from > size ? 0 : from; pos < size; pos += B) {
      const n = fs.readSync(fd, buf, 0, B + OVER, pos);
      for (let i = buf.indexOf('Dangerous'); i >= 0 && i < Math.min(n, B); i = buf.indexOf('Dangerous', i + 9)) {
        const t = plain(buf.toString('utf8', i, Math.min(n, i + 4000))); if (!BOX.test(t)) continue;
        const what = t.replace(/(?:⚠|Claude Code will automatically).*$/, '').trim(), at = pos + i;
        if (!last.has(what) || at - last.get(what) > 4 << 20) out.push({ at, what });
        last.set(what, at);
      }
    }
  } finally { fs.closeSync(fd); }
  return out;
}
/** The deletes in one transcript since `since` that a person was asked about: [{ t, answer, command }]. */
async function boxesInTranscript(file, since) {
  const asked = new Map(), out = [];
  for await (const l of readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity })) {
    if (!l.includes('"circuitBreaker":"dangerousRemoval"') && !l.includes('"name":"Bash"')) continue;
    let o; try { o = JSON.parse(l); } catch (_) { continue; }   // a line cut off while the seat writes it
    const c = o.message && o.message.content; if (!Array.isArray(c)) continue;
    for (const p of c) {
      if (p.type === 'tool_use') asked.set(p.id, p.input && p.input.command);
      else if (p.type === 'tool_result' && o.permissionDecision && o.permissionDecision.circuitBreaker === 'dangerousRemoval' && Date.parse(o.timestamp) >= since) out.push({ t: o.timestamp, answer: o.permissionDecision.decision, command: String(asked.get(p.tool_use_id) || '?') });
    }
  }
  return out;
}
function* transcripts(dir, since, depth = 0) {
  let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of es) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (depth < 4) yield* transcripts(p, since, depth + 1); } else if (e.name.endsWith('.jsonl') && fs.statSync(p).mtimeMs >= since) yield p;
  }
}
const screensOf = (data) => { const d = path.join(data, 'captures'); return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.log')).map((f) => path.join(d, f)) : []; };

async function main(argv) {
  const data = H.dataDir(), screens = screensOf(data);
  if (argv.includes('--mark')) {
    const m = { t: new Date().toISOString(), sizes: Object.fromEntries(screens.map((f) => [path.basename(f), fs.statSync(f).size])) };
    fs.writeFileSync(markFile(data), JSON.stringify(m, null, 1) + '\n'); console.log(`marked ${screens.length} screens at ${m.t}: ${markFile(data)}`); return 0;
  }
  const d = argv.indexOf('--days'), days = d < 0 ? 7 : Number(argv[d + 1]); if (!(days > 0)) { console.error('--days needs a number above 0'); return 2; }
  const since = Date.now() - days * 864e5, home = path.join(H.home(), '.claude');
  if (!fs.existsSync(markFile(data))) console.log('screens: NOT COUNTED, there is no mark yet (box-count.js --mark)');
  else {
    const m = JSON.parse(fs.readFileSync(markFile(data), 'utf8')), hits = screens.flatMap((f) => boxesOnScreen(f, m.sizes[path.basename(f)] || 0).map((b) => ({ ...b, f })));
    console.log(`screens, since ${m.t}: ${hits.length} box(es) on a delete, on ${screens.length} screens`);
    for (const b of hits) console.log(`  ${path.basename(b.f).slice(0, 8)} at byte ${b.at}: ${b.what.slice(0, 160)}`);
  }
  let n = 0, rows = [];
  for (const root of ['projects', 'consonance-attic']) for (const f of transcripts(path.join(home, root), since)) { n++; for (const b of await boxesInTranscript(f, since)) rows.push({ ...b, f }); }
  rows = [...new Map(rows.map((r) => [r.t + r.command, r])).values()].sort((a, b) => (a.t < b.t ? -1 : 1));
  console.log(`transcripts, the last ${days} days: ${rows.length} box(es) on a delete, in ${n} files (what a restarted seat dropped is not in them)`);
  for (const r of rows) console.log(`  ${r.t} ${r.answer} ${path.basename(path.dirname(r.f)).slice(-26)}: ${r.command.replace(/\s+/g, ' ').slice(0, 110)}`);
  let refused = 0;
  try { for (const l of fs.readFileSync(path.join(data, 'delete-gate.jsonl'), 'utf8').split('\n')) if (l.includes('"deny-box"') && Date.parse(JSON.parse(l).t) >= since) refused++; } catch (e) { if (e.code !== 'ENOENT') throw e; }
  console.log(`refused before a box, the last ${days} days: ${refused}`);
  return 0;
}
if (require.main === module) main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.stack || String(e)); process.exitCode = 1; });
module.exports = { boxesOnScreen, boxesInTranscript, plain };
