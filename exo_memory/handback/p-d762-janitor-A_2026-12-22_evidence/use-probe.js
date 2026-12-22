'use strict';
// How many scratch folders does each reading of "in use" keep? Reads transcripts only.
const fs = require('fs'), path = require('path'), os = require('os');
const base = path.join(os.homedir(), '.claude'), now = Date.now(), DAY = 864e5;
const files = [];
const walk = (d, src) => { let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of es) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f, src); else if (e.name.endsWith('.jsonl')) { const s = fs.statSync(f); files.push({ f, src: f.includes('subagents') ? 'sub' : src, age: (now - s.mtimeMs) / DAY, size: s.size }); } } };
for (const [r, src] of [['projects', 'live'], ['consonance-attic', 'attic']]) for (const p of fs.readdirSync(path.join(base, r))) if (/consonance|claude-instances/i.test(p)) walk(path.join(base, r, p), src);
const names = fs.readdirSync('C:/consonance-scratch', { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name);
const lower = new Map(names.map((n) => [n.toLowerCase(), n]));
const uses = []; let bad = 0; const t0 = Date.now();
for (const x of files.filter((x) => x.age < 7)) for (const l of fs.readFileSync(x.f, 'utf8').split('\n')) {
  if (!l) continue; let j; try { j = JSON.parse(l); } catch { bad++; continue; }
  const add = (t, how) => { for (const m of String(t).toLowerCase().matchAll(/[a-z0-9][a-z0-9._-]*/g)) { const n = lower.get(m[0].replace(/\.+$/, '')); if (n) uses.push({ n, how, src: x.src, at: Date.parse(j.timestamp) || now, fileAge: x.age, f: x.f }); } };
  if (j.cwd) add(j.cwd, 'cwd');
  if (j.type === 'assistant' && j.message && Array.isArray(j.message.content)) for (const c of j.message.content) if (c.type === 'tool_use' && c.input) {
    const i = c.input;
    if (i.command) add(i.command, 'command'); if (i.file_path || i.notebook_path) add(i.file_path || i.notebook_path, /Read/.test(c.name) ? 'read' : 'write'); if (i.path) add(i.path, 'search');
  }
}
const count = (f) => new Set(uses.filter(f).map((u) => u.n)).size;
console.log({ folders: names.length, transcripts7d: files.filter((x) => x.age < 7).length, mb: Math.round(files.filter((x) => x.age < 7).reduce((a, x) => a + x.size, 0) / 1e6), bad, ms: Date.now() - t0 });
for (const d of [1, 2, 3, 7]) console.log(d + ' d', { all: count((u) => now - u.at < d * DAY), live: count((u) => u.src === 'live' && now - u.at < d * DAY), attic: count((u) => u.src === 'attic' && now - u.at < d * DAY), sub: count((u) => u.src === 'sub' && now - u.at < d * DAY), noReads: count((u) => now - u.at < d * DAY && u.how !== 'read' && u.how !== 'search') });
console.log('whole live thread, file young 1d / 3d / 7d', [1, 3, 7].map((d) => count((u) => u.src !== 'attic' && u.fileAge < d)));
const per = {}; for (const u of uses.filter((u) => now - u.at < DAY)) { (per[u.f] = per[u.f] || new Set()).add(u.n); }
for (const [f, s] of Object.entries(per).sort((a, b) => b[1].size - a[1].size).slice(0, 8)) console.log(s.size, f.slice(base.length));
