// Usage: node cursor.cjs <log> ; what Claude writes after each queued-messages line, to the end of that frame (escaped), tallied
const fs = require('fs');
const f = process.argv[2];
const size = fs.statSync(f).size, N = Math.min(size, 60 * 1024 * 1024);
const b = Buffer.alloc(N), fd = fs.openSync(f, 'r');
fs.readSync(fd, b, 0, N, size - N); fs.closeSync(fd);
const s = b.toString('latin1');
const re = /Press up to edit queued messages/g; let m; const tally = new Map(); let n = 0, ex = [];
while ((m = re.exec(s))) {
  n++;
  const rest = s.slice(m.index, m.index + 6000);
  const end = rest.indexOf('\x1b[?2026l');
  const frame = end >= 0 ? rest.slice(0, end) : rest.slice(0, 1500);
  const tail = frame.slice(-60);
  const cur = [...frame.matchAll(/\x1b\[(\d+);(\d+)H/g)].pop();
  const vis = /\x1b\[\?25[hl]/.exec(frame);
  const key = JSON.stringify({ endMark: end >= 0, lastCup: cur ? 'col ' + cur[2] : null, vis: vis && vis[0].slice(-1) });
  tally.set(key, (tally.get(key) || 0) + 1);
  if (ex.length < 4) ex.push(JSON.stringify(Buffer.from(tail, 'latin1').toString('utf8')));
}
console.log(n); for (const [k, v] of tally) console.log(v, k); ex.forEach((e) => console.log(e));
