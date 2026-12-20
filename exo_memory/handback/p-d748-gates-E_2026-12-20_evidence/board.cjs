// Board refusal rows since 2026-11-20, posted by the app (not transcript echoes).
const fs = require('fs'); const readline = require('readline');
const SINCE = Date.parse('2026-11-20T00:00:00Z');
const PAT = /OUT OF TURN|refused by the map gate|MAP GATE COULD NOT RUN|refused by the NEXT-trailer gate|REFUSED NOT DELIVERED|debt gate|digest gate|wake gate|SOURCES gate|REPLY SLOT|is refused|refused/i;
const rl = readline.createInterface({ input: fs.createReadStream('C:/Consonance/data/board.jsonl') });
const roles = {}; const hits = {}; const ex = {}; let n = 0, ln = 0;
const out = fs.createWriteStream(process.argv[2]);
rl.on('line', (l) => {
  ln++; let o; try { o = JSON.parse(l); } catch { return; }
  if (!(o.ts >= SINCE)) return; n++;
  const src = o.role + '/' + (o.ts_source || '');
  roles[src] = (roles[src] || 0) + 1;
  if (o.role === 'user' || o.role === 'assistant') return;
  const t = String(o.text || '');
  if (!PAT.test(t)) return;
  const k = src + ' :: ' + (t.match(PAT)[0]).toLowerCase();
  hits[k] = (hits[k] || 0) + 1;
  if (!ex[k]) ex[k] = ln + ' ' + t.slice(0, 260).replace(/\n/g, ' ');
  out.write(JSON.stringify({ ln, ts: new Date(o.ts).toISOString(), pane: o.pane, role: o.role, k, text: t.slice(0, 1200) }) + '\n');
});
rl.on('close', () => {
  console.log('rows since 11-20', n); console.log('roles', JSON.stringify(roles));
  for (const k of Object.keys(hits).sort((a, b) => hits[b] - hits[a])) console.log(hits[k], k, '\n    e.g. line', ex[k]);
  out.end();
});
