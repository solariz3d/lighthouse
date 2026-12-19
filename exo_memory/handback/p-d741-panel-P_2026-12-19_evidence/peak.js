// Peak context of one request in a transcript since a time: max(input + cache_read + cache_creation) over assistant rows.
const fs = require('fs'); const [file, since] = process.argv.slice(2);
let best = null, n = 0; const seen = new Set();
for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
  if (!line.trim()) continue; let r; try { r = JSON.parse(line); } catch (_) { continue; }
  if (r.type !== 'assistant' || !r.message || !r.message.usage || r.timestamp < since) continue;
  const id = r.message.id; if (seen.has(id)) continue; seen.add(id); n++;
  const u = r.message.usage; const t = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  if (!best || t > best.t) best = { t, at: r.timestamp };
}
console.log(JSON.stringify({ requests: n, peak: best }));
