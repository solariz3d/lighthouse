// heavy-run-log.js - one line for each run that went through heavy-run, in <data>/heavy-run.jsonl, and the count of them by piece and day.
//
// A line: at (when it asked), seat, piece ("<lap> <node>") and tier as ../hooks/piece.js finds them, or why it could not; cmd (--cmd); lane
// ("slot", "short", "alone"); timing, first; waited and ran, in seconds; ended: "ok", "exit <n>", "gave up", "not started", "refused", or "killed" (it wrote
// nothing itself; the next run found its lock); bug (--bug); rule, the size rule that was in force. A test run started plainly that
// consonance/hooks/test-gate.js refused or let by for a bug has the lane "plain". Nothing here throws: a log that cannot be written never stops a run.
'use strict';
const fs = require('fs');
const path = require('path');
const LOG_NAME = 'heavy-run.jsonl';
const LOOKS = 2;   // THE SIZE of a piece that is just do it or check it: one look before the change and one after it. One more with the fault named.

/** Whose run this is: { seat, piece, tier, given } or { seat, why }. cmd: its text, which may name the piece (../hooks/piece.js). */
function whose(pane, dataDir, cmd, room) {
  try {
    const P = require('../hooks/piece.js'), seat = P.letterOf(pane, dataDir), { packet, ...found } = P.pieceOf(seat, { dataDir, cmd, ...(room === undefined ? {} : { room }) });
    return { seat: seat || 'terminal', ...found };
  } catch (e) { return { seat: '?', why: `not read: ${e.message}` }; }
}
function write(dataDir, line) { try { fs.appendFileSync(path.join(dataDir, LOG_NAME), JSON.stringify(line) + '\n'); return true; } catch (_) { return false; } }
function read(dataDir) {
  let text; try { text = fs.readFileSync(path.join(dataDir, LOG_NAME), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  return text.split('\n').flatMap((l) => { try { const r = JSON.parse(l); return r && r.at ? [r] : []; } catch (_) { return []; } });
}

const OTHER = ' A run for another open piece of yours says so first: --cmd "<lap> <what>".';
/** THE RULE. Why this run may not go, as the two lines its seat is told; null: it goes. `beside`: runs of this piece that are at work now. A run that
 * did not end well is not a look, nor is a --short one or a timing. */
function refusal(me, { bug, short, timing, dataDir, env, beside = 0 }) {
  try {
    if (short || timing || !require('../hooks/piece.js').sized(me, me.seat, { dataDir, env })) return null;
    const had = read(dataDir).filter((r) => r.piece === me.piece && r.seat === me.seat && r.ended === 'ok' && (r.lane === 'slot' || r.lane === 'alone') && !r.timing), n = had.length + beside;
    if (n < LOOKS || (n === LOOKS && bug)) return null;
    const what = `heavy-run: refused: ${me.piece} is "${me.tier}" and has had its ${n} runs (${[...had.map((r) => `"${r.cmd}"`), ...(beside ? [`${beside} at work now`] : [])].join(', ')}).`;
    return n === LOOKS ? `${what}\nHand on what you have. If you saw a fault, name it and run once more: --run --bug "<what was seen>".${OTHER}`
      : `${what}\nHand on what you have, and name in the hand-back what is still wrong.${OTHER}`;
  } catch (_) { return null; }   // a rule that cannot read lets the run go
}

const dayOf = (at) => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** The table --drift prints: a row for each piece on each of the last `days` days, the most runs first. */
function drift(lines, { days = 1, now = Date.now() } = {}) {
  const from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - (days - 1));
  const by = new Map();
  for (const r of lines) {
    if (Date.parse(r.at) < from.getTime()) continue;
    const day = dayOf(r.at), who = r.piece || `(no piece) ${r.seat}`, key = `${day} ${who}`;
    const x = by.get(key) || { day, who, seat: r.seat, tier: r.tier || '?', refused: 0, runs: 0, ok: 0, short: 0, timing: 0, ran: 0, waited: 0, bugs: [] }; by.set(key, x);
    if (r.bug) x.bugs.push(r.bug);
    if (r.ended === 'refused') { x.refused++; continue; }
    x.runs++; x.ran += r.ran || 0; x.waited += r.waited || 0;
    if (r.ended === 'ok') x.ok++; if (r.lane === 'short') x.short++; if (r.timing) x.timing++;
  }
  const all = [...by.values()].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : b.runs - a.runs)), m = (s) => (s / 60).toFixed(1);
  if (!all.length) return `heavy-run drift: no run in the log${days === 1 ? ' today' : ` in ${days} days`}.\n`;
  const pieces = all.filter((x) => !x.who.startsWith('(')), sum = (k) => all.reduce((s, x) => s + x[k], 0);
  return [`heavy-run drift: ${sum('runs')} runs, ${m(sum('ran'))} min run, ${m(sum('waited'))} min waited${pieces.length ? `; ${(pieces.reduce((s, x) => s + x.runs, 0) / pieces.length).toFixed(1)} runs a piece over ${pieces.length}` : ''}`,
    ...all.map((x) => `  ${x.day}  ${x.who}  ${x.seat}  ${x.tier}: ${x.runs} runs (${x.ok} ended well, ${x.short} short, ${x.timing} timing)${x.refused ? `, ${x.refused} refused` : ''}, ${m(x.ran)} min run, ${m(x.waited)} min waited${x.bugs.map((b) => `\n      bug: ${b}`).join('')}`)].join('\n') + '\n';
}

module.exports = { LOG_NAME, LOOKS, whose, write, read, refusal, drift };
