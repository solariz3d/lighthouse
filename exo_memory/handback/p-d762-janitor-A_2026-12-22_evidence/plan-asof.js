'use strict';
// the real plan, on the real disk, with "in use" as it stood at 2026-12-22T21:13:00Z, before three seats walked the whole folder list. Dry: plan() only.
const fs = require('fs'), path = require('path'), os = require('os');
const J = require('C:/consonance-scratch/a-d762-janitor/consonance/tools/janitor.js');
const base = path.join(os.homedir(), '.claude'), now = Date.now(), DAY = 864e5, START = Date.parse('2026-12-22T21:13:00Z'), uses = new Set();
const walk = (d, win, attic) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { walk(f, win, attic); continue; } if (!f.endsWith('.jsonl') || now - fs.statSync(f).mtimeMs > win) continue;
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) { if (!l) continue; let j; try { j = JSON.parse(l); } catch { continue; } const at = Date.parse(j.timestamp); if (at >= START || (attic && START - at > DAY)) continue; if (j.cwd) uses.add(j.cwd);
    if (j.type === 'assistant' && j.message && Array.isArray(j.message.content)) for (const c of j.message.content) if (c.type === 'tool_use' && c.input) for (const k of ['command', 'file_path', 'notebook_path', 'path']) if (typeof c.input[k] === 'string') uses.add(c.input[k]); } } };
walk(path.join(base, 'projects'), 3 * DAY, false); walk(path.join(base, 'consonance-attic'), DAY, true);
const text = [...uses].join('\n'); process.stdout.write(JSON.stringify(J.plan({ paneText: () => text })));
