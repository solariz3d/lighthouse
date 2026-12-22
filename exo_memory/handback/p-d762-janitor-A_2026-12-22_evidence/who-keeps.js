'use strict';
// what keeps the folders: for each lap folder in P's lists, which uses name it, by seat, by how, and by time. Reads transcripts only.
const fs = require('fs'), path = require('path'), os = require('os');
const base = path.join(os.homedir(), '.claude'), now = Date.now(), DAY = 864e5, START = Date.parse('2026-12-22T21:13:00Z');
const EV = 'C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d761-lists-P_2026-12-22_evidence/';
const laps = new Set(fs.readFileSync(EV + 'could_go_worktrees.txt', 'utf8').split('\n').map((l) => l.split('\t')[2]).filter(Boolean).map((x) => x.trim().toLowerCase().split('/')[0]));
for (const l of fs.readFileSync(EV + 'build_folders.txt', 'utf8').split('\n')) { const m = l.match(/consonance-scratch\/([^/\s.][^/\s]*)/); if (m) laps.add(m[1].toLowerCase()); }
const uses = [];
const walk = (d, from, src) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { walk(f, from, src); continue; } if (!f.endsWith('.jsonl')) continue; const st = fs.statSync(f); if (now - st.mtimeMs > from) continue;
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) { if (!l) continue; let j; try { j = JSON.parse(l); } catch { continue; } const at = Date.parse(j.timestamp); if (src === 'attic' && now - at > DAY) continue; const who = f.slice(base.length).split(path.sep)[2].replace('C--Consonance-instances-', '').slice(0, 14) + (src === 'attic' ? '*' : '');
    const add = (t, how) => uses.push({ t: t.toLowerCase().replace(/\\+/g, '/'), how, at, who }); if (j.cwd) add(j.cwd, 'cwd');
    if (j.type === 'assistant' && j.message && Array.isArray(j.message.content)) for (const c of j.message.content) if (c.type === 'tool_use' && c.input) for (const k of ['command', 'file_path', 'notebook_path', 'path']) if (typeof c.input[k] === 'string') add(c.input[k], k); } } };
walk(path.join(base, 'projects'), 3 * DAY, 'live'); walk(path.join(base, 'consonance-attic'), DAY, 'attic');
const esc = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hit = (u, n) => new RegExp('(^|[^a-z0-9._-])' + esc(n) + '(?![a-z0-9_-])', 'm').test(u.t) ? 'name' : [...u.t.matchAll(/(?:^|[^a-z0-9._-])([a-z0-9][a-z0-9._-]{3,})[*?${]/gm)].some((m) => n.startsWith(m[1])) ? 'pattern' : null;
const seen = new Map(); for (const u of uses) { const k = u.t + u.who + u.how; if (!seen.has(k) || seen.get(k).at < u.at) seen.set(k, u); }
const U = [...seen.values()], tab = {}, one = {}; let before = 0, beforeName = 0;
for (const n of laps) { let b = false, bn = false; const ws = new Set(); for (const u of U) { const h = hit(u, n); if (!h) continue; const k = u.who + ' ' + h + ' ' + u.how + (u.at >= START ? ' since 21:13Z' : ' before'); ws.add(k); if (u.at < START) { b = true; if (h === 'name') bn = true; } } for (const k of ws) (tab[k] = tab[k] || []).push(n); if (b) before++; if (bn) beforeName++; }
console.log({ laps: laps.size, namedOrPatternBefore2113: before, namedBefore2113: beforeName });
for (const [k, v] of Object.entries(tab).sort((a, b) => b[1].length - a[1].length).slice(0, 22)) console.log(v.length, k);
const many = U.map((u) => ({ u, n: [...laps].filter((n) => hit(u, n)).length })).filter((x) => x.n > 5).sort((a, b) => b.n - a.n).slice(0, 14);
for (const { u, n } of many) console.log('\n#', n, u.who, u.how, new Date(u.at).toISOString(), u.t.slice(0, 260).replace(/\n/g, ' ⏎ '));
