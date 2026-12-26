// heavy-run-log.js - one line for each run that went through heavy-run, in <data>/heavy-run.jsonl, and the count of them by piece and day.
//
// A line: at (when it asked), seat, piece ("<lap> <node>") and tier as ../hooks/piece.js finds them, or why it could not; cmd (--cmd); lane
// ("slot", "short", "alone"); timing, first; waited and ran, in seconds; ended: "ok", "exit <n>", "gave up", "not started", or "killed" (it wrote
// nothing itself; the next run found its lock); bug (--bug). Nothing here throws: a log that cannot be written never stops a run.
'use strict';
const fs = require('fs');
const path = require('path');
const LOG_NAME = 'heavy-run.jsonl';

/** Whose run this is: { seat, piece, tier, given } or { seat, why }. */
function whose(pane, dataDir, room) {
  try {
    const P = require('../hooks/piece.js'), seat = P.letterOf(pane, dataDir), { packet, ...found } = P.pieceOf(seat, { dataDir, ...(room === undefined ? {} : { room }) });
    return { seat: seat || 'terminal', ...found };
  } catch (e) { return { seat: '?', why: `not read: ${e.message}` }; }
}
function write(dataDir, line) { try { fs.appendFileSync(path.join(dataDir, LOG_NAME), JSON.stringify(line) + '\n'); return true; } catch (_) { return false; } }
function read(dataDir) {
  let text; try { text = fs.readFileSync(path.join(dataDir, LOG_NAME), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  return text.split('\n').flatMap((l) => { try { const r = JSON.parse(l); return r && r.at ? [r] : []; } catch (_) { return []; } });
}

const dayOf = (at) => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** The table --drift prints: a row for each piece on each of the last `days` days, the most runs first. */
function drift(lines, { days = 1, now = Date.now() } = {}) {
  const from = new Date(now); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - (days - 1));
  const by = new Map();
  for (const r of lines) {
    if (Date.parse(r.at) < from.getTime()) continue;
    const day = dayOf(r.at), who = r.piece || `(no piece) ${r.seat}`, key = `${day} ${who}`;
    const x = by.get(key) || { day, who, seat: r.seat, tier: r.tier || '?', runs: 0, ok: 0, short: 0, timing: 0, ran: 0, waited: 0, bugs: [] }; by.set(key, x);
    x.runs++; x.ran += r.ran || 0; x.waited += r.waited || 0;
    if (r.ended === 'ok') x.ok++; if (r.lane === 'short') x.short++; if (r.timing) x.timing++; if (r.bug) x.bugs.push(r.bug);
  }
  const all = [...by.values()].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : b.runs - a.runs)), m = (s) => (s / 60).toFixed(1);
  if (!all.length) return `heavy-run drift: no run in the log${days === 1 ? ' today' : ` in ${days} days`}.\n`;
  const pieces = all.filter((x) => !x.who.startsWith('(')), sum = (k) => all.reduce((s, x) => s + x[k], 0);
  return [`heavy-run drift: ${sum('runs')} runs, ${m(sum('ran'))} min run, ${m(sum('waited'))} min waited${pieces.length ? `; ${(pieces.reduce((s, x) => s + x.runs, 0) / pieces.length).toFixed(1)} runs a piece over ${pieces.length}` : ''}`,
    ...all.map((x) => `  ${x.day}  ${x.who}  ${x.seat}  ${x.tier}: ${x.runs} runs (${x.ok} ended well, ${x.short} short, ${x.timing} timing), ${m(x.ran)} min run, ${m(x.waited)} min waited${x.bugs.map((b) => `\n      bug: ${b}`).join('')}`)].join('\n') + '\n';
}

module.exports = { LOG_NAME, whose, write, read, drift };
