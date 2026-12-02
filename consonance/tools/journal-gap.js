#!/usr/bin/env node
// journal-gap.js - his lines in the briefs against the journal, by date (L277).
//
//   node consonance/tools/journal-gap.js <YYYY-MM-DD> [--to <YYYY-MM-DD>] [--lines] [--root <repo>]
//   node consonance/tools/journal-gap.js --undated [--root <repo>]
//
// For a date it prints ONE line:
//   2026-12-02  his lines 41 (L 41, D 0) in 3 briefs  journal yes  malformed 1
// "his lines" are the lines of exo_memory/briefs/*.md that begin `- <date or HH:MM> (L|D)`: the briefs' own stamp for
// his words. "journal" is whether exo_memory/journal/<date>.md exists: yes, NO (he has lines that day and there is no
// journal), or no (no lines, no journal). "malformed" counts lines that begin with a stamp the tool cannot read as one of
// his (no (L) or (D) tag, an impossible date or time); they are never counted as his lines, and --lines names each one.
//
// IT DOES NOT JUDGE. Which of his lines are "room side" (about the room, not a build) is a reader's call; this tool reports
// where a reader must look. A date is taken as written: a time-only line ("- 03:02 (L):") takes the date of the nearest
// stamped line or heading above it in the same brief, and a line written after midnight under a heading dated the evening
// before is counted on the heading's date. That is how the briefs are kept; it is named here because it is a limit.
//
// With --to, it prints a line for every date in the range that has his lines, a journal or a malformed line, then one
// summary line: the days with his lines, and how many of those have no journal, by date. That second number is the count
// the 2026-12-02 journal falsifier asks for ("if a month passes with room-side lines in the briefs and no journal entry for
// those nights, the trigger did not take"): run it over the month, then read the NO days' lines (--lines) to judge which
// are room side. --undated lists the stamped lines no date could be given to.
//
// Reads only. No dependencies; standard library only.
'use strict';
const fs = require('fs');
const path = require('path');

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const STAMPED = /^- ~?(?:\d{4}-\d{2}-\d{2}|\d{1,2}:\d)/;
// a stamp: a date, a date and a time, or a time; a time may carry "~" before it, "x" for an unknown minute and "Z" after it
const STAMP = /^- (?:(\d{4}-\d{2}-\d{2})(?: ~?(\d{1,2}):(\d\d|\dx)Z?)?|~?(\d{1,2}):(\d\d|\dx)Z?)/;
const TAG = /^ \((L|D)[),]/;   // "(L)", or "(L, a note)"
const HEADING_DATE = /^#+ .*?(\d{4}-\d{2}-\d{2})/;

const realDate = (d) => {
  if (!DATE.test(d)) return false;
  const [y, m, day] = d.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, day));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === day;
};
const realTime = (h, mm) => Number(h) <= 23 && (mm.endsWith('x') ? Number(mm[0]) <= 5 : Number(mm) <= 59);

/** One brief's text: every stamped line, as { line, date (or null), kind: 'his' | 'malformed', machine, why }. */
function readBrief(text) {
  const out = []; let ctx = null;
  text.split(/\r?\n/).forEach((s, i) => {
    const h = HEADING_DATE.exec(s); if (h && realDate(h[1])) { ctx = h[1]; return; }
    if (!STAMPED.test(s)) return;
    const line = i + 1, m = STAMP.exec(s);
    const bad = (why, date = ctx) => out.push({ line, date, kind: 'malformed', why });
    if (!m) return bad('a stamp it cannot read');
    const [all, d, dh, dm, th, tm] = m;
    if (d !== undefined && !realDate(d)) return bad('bad date', null);
    if (d !== undefined) ctx = d;
    const date = d !== undefined ? d : ctx;
    const hh = d !== undefined ? dh : th, mm = d !== undefined ? dm : tm;
    if (hh !== undefined && !realTime(hh, mm)) return bad('bad time', date);
    if (date === null) return bad('a time with no date above it', null);
    const t = TAG.exec(s.slice(all.length));
    if (!t) return bad('no (L) or (D) tag', date);
    out.push({ line, date, kind: 'his', machine: t[1] });
  });
  return out;
}

/** Every brief under <root>/exo_memory/briefs/*.md, read: [{ file, rows }]. Throws when the folder is missing. */
function readRoom(root) {
  const dir = path.join(root, 'exo_memory', 'briefs');
  if (!fs.existsSync(dir)) throw new Error(`journal-gap: no briefs folder at ${dir}`);
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((file) => ({ file, rows: readBrief(fs.readFileSync(path.join(dir, file), 'utf8')) }));
}
const hasJournal = (root, date) => fs.existsSync(path.join(root, 'exo_memory', 'journal', `${date}.md`));

/** The day's figures. */
function day(room, root, date) {
  let L = 0, Dm = 0, mal = 0; const briefs = new Set(), rows = [];
  for (const { file, rows: rs } of room) for (const r of rs) {
    if (r.date !== date) continue;
    rows.push({ file, ...r });
    if (r.kind === 'his') { briefs.add(file); if (r.machine === 'L') L++; else Dm++; } else mal++;
  }
  return { date, his: L + Dm, L, D: Dm, briefs: briefs.size, journal: hasJournal(root, date), malformed: mal, rows };
}
function lineOf(x) {
  const j = x.journal ? 'yes' : x.his > 0 ? 'NO' : 'no';
  return `${x.date}  his lines ${x.his} (L ${x.L}, D ${x.D}) in ${x.briefs} brief${x.briefs === 1 ? '' : 's'}  journal ${j}  malformed ${x.malformed}`;
}
const rowOf = (r) => `  ${r.file}:${r.line}  ${r.kind === 'his' ? `his line (${r.machine})` : `malformed: ${r.why}`}`;
function* dates(from, to) {
  const [y, m, d] = from.split('-').map(Number);
  for (let t = Date.UTC(y, m - 1, d); ; t += 86400000) { const s = new Date(t).toISOString().slice(0, 10); if (s > to) return; yield s; }
}

function main(argv) {
  const a = argv.slice(), flag = (f) => { const i = a.indexOf(f); if (i < 0) return false; a.splice(i, 1); return true; };
  const opt = (f) => { const i = a.indexOf(f); if (i < 0) return null; const v = a[i + 1]; a.splice(i, 2); return v === undefined ? '' : v; };
  const root = path.resolve(opt('--root') || path.join(__dirname, '..', '..')), to = opt('--to'), lines = flag('--lines'), undated = flag('--undated');
  const fail = (m) => { process.stderr.write(m + '\n'); return 2; };
  let room; try { room = readRoom(root); } catch (e) { return fail(e.message); }
  if (undated) {
    for (const { file, rows } of room) for (const r of rows) if (r.date === null) process.stdout.write(rowOf({ file, ...r }) + '\n');
    return 0;
  }
  const from = a[0];
  if (a.length !== 1 || !realDate(from) || (to !== null && !realDate(to))) return fail('journal-gap: a date is YYYY-MM-DD, a real one: journal-gap.js <date> [--to <date>] [--lines] [--root <repo>] | --undated');
  if (to !== null && to < from) return fail(`journal-gap: --to ${to} is before ${from}`);
  const show = (x) => { process.stdout.write(lineOf(x) + '\n'); if (lines) for (const r of x.rows) process.stdout.write(rowOf(r) + '\n'); };
  if (to === null) { show(day(room, root, from)); return 0; }
  const withLines = [];
  for (const d of dates(from, to)) {
    const x = day(room, root, d);
    if (x.his || x.journal || x.malformed) show(x);
    if (x.his) withLines.push(x);
  }
  const gaps = withLines.filter((x) => !x.journal).map((x) => x.date);
  process.stdout.write(`${from}..${to}: ${withLines.length} day${withLines.length === 1 ? '' : 's'} with his lines; ${gaps.length} with no journal${gaps.length ? ': ' + gaps.join(', ') : ''}\n`);
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { readBrief, readRoom, day, lineOf, main };
