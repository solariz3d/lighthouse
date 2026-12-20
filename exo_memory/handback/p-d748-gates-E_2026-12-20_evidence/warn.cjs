// Warn-only rows since 2026-11-20: the board's trailer rows (committee only), sources-gate warns, reply-slot would-blocks.
const fs = require('fs'); const readline = require('readline');
const SINCE = Date.parse('2026-11-20T00:00:00Z');
const D = 'C:/Consonance/data/';
const cnt = (f, pred) => fs.readFileSync(D + f, 'utf8').split('\n').filter(Boolean).reduce((a, l) => { let o; try { o = JSON.parse(l); } catch { return a; } if (Date.parse(o.ts || o.t) >= SINCE && pred(o)) a++; return a; }, 0);
console.log('sources-gate warn', cnt('sources-gate.jsonl', o => o.decision === 'warn'), 'deny', cnt('sources-gate.jsonl', o => o.decision === 'deny'), 'all', cnt('sources-gate.jsonl', () => true));
console.log('reply-slot wouldBlock', cnt('reply-slot.jsonl', o => o.wouldBlock === true), 'blocked', cnt('reply-slot.jsonl', o => o.blocked === true), 'all', cnt('reply-slot.jsonl', () => true));
const rl = readline.createInterface({ input: fs.createReadStream(D + 'board.jsonl') });
const k = {}; const ex = {};
rl.on('line', (l) => {
  if (!/trailer/i.test(l)) return; let o; try { o = JSON.parse(l); } catch { return; }
  if (!(o.ts >= SINCE) || o.role === 'user' || o.role === 'assistant') return;
  const t = String(o.text); const m = t.match(/(refused by the NEXT-trailer gate|NEXT-trailer[^:—]{0,40}|trailer gate[^:—]{0,30}|TRAILER[^:—]{0,30})/i);
  const key = (o.pane || '') + ' :: ' + (m ? m[0] : 'other');
  k[key] = (k[key] || 0) + 1; if (!ex[key]) ex[key] = t.slice(0, 260).replace(/\s+/g, ' ');
});
rl.on('close', () => { for (const x of Object.keys(k).sort((a, b) => k[b] - k[a]).slice(0, 12)) console.log(k[x], x, '\n    ', ex[x]); });
