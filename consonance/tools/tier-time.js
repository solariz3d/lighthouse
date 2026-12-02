#!/usr/bin/env node
'use strict';
// tier-time.js - node consonance/tools/tier-time.js [--since <ISO>] [--board <path>] [--json]     (D688, item 4; reads only)
//
// For each just-do-it lap, the time from his words to the thing in front of him. The keeper, 2026-12-02 10:37: "its not take up 2-4 hours doing one
// damn thing that could be done in 5 mins". This is the number that says whether the tier gate (consonance/hooks/tier-gate.js) moved it.
//
// WHAT IT READS. The board (<data>/board.jsonl) and the packets a dispatch names (exo_memory/loop/packet_*.md).
// - A just-do-it lap is a chair dispatch row ("chair injected ... -> <seat>: <lap id> ...") whose text says "just do it", or that names a packet
//   whose top TIER line is just do it. A lap's first such dispatch counts, so a lap cut down to just do it is timed from the cut-down.
// - His words: the dispatch's "His HH:MM" (local). When his own turn is on the board (a "user" row that is not a relay, carrying the first words
//   the dispatch quotes, inside HH:MM -10 min .. the dispatch), its time to the second; else HH:MM:00, marked "by HH:MM".
// - In front of him: the first hand-back ring after the dispatch that names the lap id ("call_librarian <pane> -> LIB"). That is a proxy: the
//   seat says the thing is live; nobody's eyes are measured. A lap with no ring yet prints "not yet".
// Times print in the machine's local zone (the room's is UTC-6).
const fs = require('fs');
const os = require('os');
const path = require('path');

const LAP = /\b([DL]\d{2,4}[a-z]?)\b/;
const DISPATCH = /^chair injected \([^)]*\) -> (\S+)[^:]*:\s*(?:\[[^\]]*\]\s*)?(.*)$/s;
const RING = /^call_librarian (\S+) -> LIB\b[^:]*:\s*(.*)$/s;
const PACKET = /exo_memory[\\/]loop[\\/](packet_[^\s`'")\]]+?\.md)/g;
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

/** The tier a packet's text states at its top, or null. */
function packetTier(text) {
  const { parseTier } = require('../hooks/tier-gate.js');
  for (const l of String(text).split(/\r?\n/).slice(0, 15)) { const t = parseTier(l); if (t) return t.tier; }
  return null;
}

/** "HH:MM" in the zone `offMin` minutes from UTC, on the local day of `refMs`, at or before refMs; as epoch ms. */
function localClockBefore(hh, mm, refMs, offMin) {
  const local = new Date(refMs + offMin * 60000);
  let t = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), hh, mm) - offMin * 60000;
  if (t > refMs) t -= 86400000;
  return t;
}
const clock = (ms, offMin) => new Date(ms + offMin * 60000).toISOString().slice(11, 19);
const day = (ms, offMin) => new Date(ms + offMin * 60000).toISOString().slice(0, 10);

/**
 * The just-do-it laps on a board. rows: parsed board rows ({ ts, pane, role, text }), oldest first. readPacket(name) -> text or null.
 * Returns [{ lap, seat, dispatched, his, hisBy, ring, ringPane, minutes }] (times in epoch ms; minutes null when not yet in front of him).
 */
function laps(rows, { since = 0, offMin = -new Date().getTimezoneOffset(), readPacket = () => null } = {}) {
  const out = [], seen = new Set();
  rows.forEach((r, i) => {
    if (!r || r.pane !== 'chair' || typeof r.ts !== 'number' || r.ts < since) return;
    const d = DISPATCH.exec(String(r.text || ''));
    if (!d) return;
    const body = d[2], lap = (LAP.exec(body) || [])[1];
    if (!lap || seen.has(lap)) return;
    let just = /\bjust do it\b/i.test(body);
    if (!just) for (const m of body.matchAll(PACKET)) { const t = readPacket(m[1]); if (t && packetTier(t) === 'just do it') { just = true; break; } }
    if (!just) return;
    seen.add(lap);   // the lap's first just-do-it dispatch
    const lapRow = { lap, seat: d[1], dispatched: r.ts, his: null, hisBy: null, ring: null, ringPane: null, minutes: null };
    const h = /\bHis (\d{1,2}):(\d{2})\b:?\s*["“]?([^"”]{0,200})/.exec(body);
    if (h) {
      const at = localClockBefore(Number(h[1]), Number(h[2]), r.ts, offMin), quote = norm(h[3]).slice(0, 30);
      const own = quote.length >= 10 && rows.find((x) => x && x.role === 'user' && typeof x.ts === 'number' && x.ts >= at - 600000 && x.ts <= r.ts
        && !/^\s*<pasted_content|^\s*This session is being continued/.test(String(x.text || '')) && norm(x.text).includes(quote));
      if (own) { lapRow.his = own.ts; lapRow.hisBy = 'his row'; } else { lapRow.his = at; lapRow.hisBy = 'by HH:MM'; }
    }
    for (let j = i + 1; j < rows.length; j++) {
      const x = rows[j];
      if (!x || x.pane !== 'chair' || typeof x.ts !== 'number' || x.ts < r.ts) continue;
      const g = RING.exec(String(x.text || ''));
      if (g && new RegExp(`\\b${lap}\\b`).test(g[2])) { lapRow.ring = x.ts; lapRow.ringPane = g[1]; break; }
    }
    if (lapRow.ring != null && lapRow.his != null) lapRow.minutes = Math.round((lapRow.ring - lapRow.his) / 6000) / 10;
    out.push(lapRow);
  });
  return out;
}

function table(list, offMin) {
  if (!list.length) return 'no just-do-it laps in this window';
  const lines = ['lap    seat      day         his words           dispatched  in front of him (ring)  minutes'];
  for (const l of list) {
    lines.push([l.lap.padEnd(6), l.seat.slice(0, 8).padEnd(9), day(l.dispatched, offMin).padEnd(11),
      (l.his == null ? '?' : `${clock(l.his, offMin)} (${l.hisBy})`).padEnd(19), clock(l.dispatched, offMin).padEnd(11),
      (l.ring == null ? 'not yet' : `${clock(l.ring, offMin)} (${l.ringPane})`).padEnd(23), l.minutes == null ? '-' : String(l.minutes)].join(' '));
  }
  return lines.join('\n');
}

function config() {
  try { return JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}; } catch (_) { return {}; }
}

function main(argv) {
  const arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  const cfg = config();
  const data = (process.env.CONSONANCE_DATA || cfg.data_dir || '').trim();
  const board = arg('--board') || (data && path.join(data, 'board.jsonl'));
  if (!board) throw new Error('tier-time: no board (give --board, or set CONSONANCE_DATA / data_dir)');
  const repo = (process.env.FERRY_REPO || cfg.room_path || path.resolve(__dirname, '..', '..')).trim();
  const offMin = -new Date().getTimezoneOffset();
  // default window: this week, from Monday 00:00 local
  const now = Date.now(), local = new Date(now + offMin * 60000), dow = (local.getUTCDay() + 6) % 7;
  const monday = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - dow) - offMin * 60000;
  const since = arg('--since') ? Date.parse(arg('--since')) : monday;
  if (!Number.isFinite(since)) throw new Error(`tier-time: --since ${arg('--since')} is not a date`);
  const rows = [];
  for (const l of fs.readFileSync(board, 'utf8').split('\n')) { if (!l.trim()) continue; try { rows.push(JSON.parse(l)); } catch (_) { /* a torn row */ } }
  rows.sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const readPacket = (name) => { try { return fs.readFileSync(path.join(repo, 'exo_memory', 'loop', path.basename(name)), 'utf8'); } catch (_) { return null; } };
  const list = laps(rows, { since, offMin, readPacket });
  if (argv.includes('--json')) console.log(JSON.stringify(list, null, 2));
  else console.log(`board ${board}, ${rows.length} rows, since ${new Date(since).toISOString()}\n` + table(list, offMin));
}

if (require.main === module) { try { main(process.argv.slice(2)); } catch (e) { console.error(String(e && e.message || e)); process.exit(1); } }

module.exports = { laps, packetTier, localClockBefore, table };
