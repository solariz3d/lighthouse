// what the installed gate's own ledger says about commits (read only)
const fs = require('fs');
const rows = fs.readFileSync('C:/Consonance/data/tier-gate.jsonl', 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean);
const since = rows.filter((r) => r.ts >= '2026-12-08');
const by = (list, k) => list.reduce((m, r) => { const key = k(r); m[key] = (m[key] || 0) + 1; return m; }, {});
console.log('rows in all', rows.length, '| since 12-08', since.length, '| first', rows[0].ts.slice(0, 10), '| last', rows[rows.length - 1].ts.slice(0, 16));
console.log('since 12-08 by tool:', JSON.stringify(by(since, (r) => r.tool || 'none')));
const sh = since.filter((r) => r.tool === 'Bash' || r.tool === 'PowerShell');
console.log('shell rows since 12-08 by decision:', JSON.stringify(by(sh, (r) => r.decision + (r.rule ? '/' + r.rule : ''))));
console.log('their errors:', JSON.stringify(by(sh.filter((r) => r.error), (r) => String(r.error).slice(0, 60))));
const all = rows.filter((r) => r.tool === 'Bash' || r.tool === 'PowerShell');
console.log('shell rows ever by decision:', JSON.stringify(by(all, (r) => r.decision + (r.rule ? '/' + r.rule : ''))), '| last judged commit:', (all.filter((r) => r.file).pop() || {}).ts);
console.log('error rows ever, by month:', JSON.stringify(by(rows.filter((r) => /ENOENT/.test(r.error || '')), (r) => r.ts.slice(0, 10))));
