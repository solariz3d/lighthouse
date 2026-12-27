// piece.js - which piece is this seat working on, and how big is it? The one answer, for the queue (consonance/tools/heavy-run.js) and for the
// hook at a plain test run. FOUND, never asked: the newest node of a registered graph that was delivered to the seat and that it has not handed on
// (<data>/lap.jsonl, the app's graph-edge rows: `to` is a delivery, `from` a hand-on), its packet, and the packet's last TIER line.
// A seat may hold several: then the lap at the head of the run's own text ("P D941 look2") says which, where it names one of them (D947), or one the
// graph still holds back and the chair had the seat begin. A name that is no piece of the seat, or one it has handed on, changes nothing.
//
// It reads and never throws. What it cannot find or read comes back as { why }, and whoever asked lets the run go and says so.
// Beside it stands here.js: in the repository the door to dev/shell/lib/here.js, installed the file itself.
'use strict';
const fs = require('fs');
const path = require('path');
const here = require('./here.js');

const TIER = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER(?:\*\*)?\s*:\s*(?:\*\*)?\s*(just do it|check it|prove it)\b/i;
const TAIL = 8 * 1024 * 1024;   // of the ledger: weeks of laps
const rows = (text) => text.split('\n').flatMap((l) => { try { const r = JSON.parse(l); return r && typeof r === 'object' ? [r] : []; } catch (_) { return []; } });
function tail(file) {
  const fd = fs.openSync(file, 'r');
  try { const n = fs.fstatSync(fd).size, from = Math.max(0, n - TAIL), b = Buffer.alloc(n - from); fs.readSync(fd, b, 0, b.length, from); return b.toString('utf8'); } finally { fs.closeSync(fd); }
}

/** The seat's letter: from its pane id, or from the first eight signs of it (a lock's `seat`). null: no seat of the room. */
function letterOf(pane, dataDir = here.dataDir()) {
  const p = String(pane || '').trim(); if (p.length < 8) return null;
  try { const all = JSON.parse(fs.readFileSync(path.join(dataDir, 'letters.json'), 'utf8')), k = Object.keys(all).find((x) => x === p || (p.length === 8 && x.startsWith(p))); return k ? all[k] : null; } catch (_) { return null; }
}

/** The lap a run's text begins with, after the seat's letter or without it: 'P D941 look2' -> 'D941'. null: none. */
function lapIn(cmd) { const m = /^\s*(?:[A-Z]\s+)?([A-Z]+\d+)(?![\w-])/i.exec(String(cmd || '')); return m ? m[1].toUpperCase() : null; }

/** { piece: 'D1 node', tier, given, packet } or { why }. `given`: when the lap's graph was first registered, in ms. cmd: the run's own text (lapIn). */
function pieceOf(letter, { dataDir = here.dataDir(), room = here.room(), cmd } = {}) {
  try {
    if (!letter) return { why: 'no seat of the room' };
    if (!room) return { why: 'no room on this machine' };
    const graphs = new Map(), nodesOf = (lap) => { const g = JSON.parse(fs.readFileSync(path.resolve(room, graphs.get(lap).path), 'utf8')).nodes; return Array.isArray(g) ? g : []; };
    for (const r of rows(fs.readFileSync(path.join(dataDir, 'graph-registry.jsonl'), 'utf8'))) if (r.lap && r.path) graphs.set(r.lap, { path: r.path, given: graphs.has(r.lap) ? graphs.get(r.lap).given : r.at });
    const edges = rows(tail(path.join(dataDir, 'lap.jsonl'))).filter((r) => r.chain === 'graph-edge' && graphs.has(r.lap)), over = new Set(), nodes = new Map();
    const named = lapIn(cmd), read = (node, id, r) => {
      let text; try { text = fs.readFileSync(path.resolve(room, node.packet), 'utf8'); } catch (e) { return { why: `not read: ${e.message}`, piece: id }; }
      const lines = text.split(/\r?\n/).map((l) => TIER.exec(l)).filter(Boolean);
      return lines.length ? { piece: id, tier: lines[lines.length - 1][1].toLowerCase(), given: graphs.get(r.lap).given, packet: node.packet } : { why: `no TIER line in ${node.packet}`, piece: id };
    };
    let unread = null, newest = null;
    for (const r of edges.reverse()) {   // newest first: a hand-on seen before the delivery means the node is over
      over.add(`${r.lap} ${r.from}`);
      const id = `${r.lap} ${r.to}`;
      if (r.ok !== true || over.has(id)) continue;
      if (!nodes.has(r.lap)) { let g = []; try { g = nodesOf(r.lap); } catch (_) { if (r.lap === named) return { why: `the graph of ${r.lap} could not be read` }; unread = unread || r.lap; } nodes.set(r.lap, g); }
      const node = nodes.get(r.lap).find((n) => n.id === r.to && n.pane === letter);
      if (!node) continue;
      if (!named || r.lap === named) return read(node, id, r);
      newest = newest || [node, id, r];   // the answer, if no open piece has the name
    }
    if (named && graphs.has(named)) {   // not delivered yet, but begun at the chair's word: a node of the seat's own that it has not handed on
      let g; try { g = nodesOf(named); } catch (_) { return { why: `the graph of ${named} could not be read` }; }
      const node = g.find((n) => n.pane === letter && !over.has(`${named} ${n.id}`)); if (node) return read(node, `${named} ${node.id}`, { lap: named });
    }
    if (newest) return read(...newest);
    return { why: unread ? `the graph of ${unread} could not be read` : 'no piece is out to this seat' };
  } catch (e) { return { why: `not read: ${e.message}` }; }
}

/** Does the size of a piece bind this one? found: pieceOf()'s answer. Free: what could not be found, prove it, the lander, a piece given before the
 * rule was first used (the first line of <data>/heavy-run.jsonl that carries `rule`), and everything while CONSONANCE_RUN_SIZE is off. */
function sized(found, seat, { dataDir = here.dataDir(), env = process.env } = {}) {
  if (/^off$/i.test(String(env.CONSONANCE_RUN_SIZE || '').trim()) || !found.tier || found.tier === 'prove it' || seat === 'R') return false;
  let first; try { first = rows(fs.readFileSync(path.join(dataDir, 'heavy-run.jsonl'), 'utf8')).find((r) => r.rule); } catch (_) { return false; }
  return Boolean(first) && Number.isFinite(found.given) && found.given >= Date.parse(first.at);
}

module.exports = { pieceOf, letterOf, lapIn, sized };
