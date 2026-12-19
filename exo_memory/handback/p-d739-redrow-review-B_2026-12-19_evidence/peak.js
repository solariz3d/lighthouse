// Peak context of one transcript: the largest input + cache-read + cache-creation tokens of one request.
// Usage: node peak.js <transcript.jsonl> [since-ISO]
const fs = require('fs');
const [file, since] = process.argv.slice(2);
let peak = 0, at = '', n = 0;
for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  let o; try { o = JSON.parse(line); } catch { continue; }
  if (since && o.timestamp && o.timestamp < since) continue;
  const u = o.message && o.message.usage;
  if (!u) continue;
  n++;
  const t = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  if (t > peak) { peak = t; at = o.timestamp || ''; }
}
console.log(`requests ${n} peak ${peak} at ${at}`);
