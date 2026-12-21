const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const swaps = [
[`// drain and never be recorded as lost. The last launch is read from the one file the app writes at startup,
// \`<data>/stick-waiter.lock\` (\`at\`: the waiter main.rs starts first thing, start_exit_waiter) — a PROXY for
// APP_STARTED_AT, which is held in memory only. QUEUED rows older than it are not reported as waiting. If the lock is
// absent, nothing is excluded: the error then runs toward printing, never toward silence.`,
`// drain and never be recorded as lost. The last launch is read from the app's own launch stamp,
// \`<data>/app-started.json\` (\`at\`: APP_STARTED_AT, RFC 3339 with ms, UTC; \`pid\`), which the app writes once at
// startup. QUEUED rows older than it are not reported as waiting. If the stamp is absent or unreadable, nothing is
// excluded: the error then runs toward printing, never toward silence.`],
[`/** \`<data>/stick-waiter.lock\`'s \`at\`, the proxy for the app's start; 0 when absent or unreadable. */
function launchedAt(store) {
  try { return Date.parse(JSON.parse(fs.readFileSync(path.join(store, 'stick-waiter.lock'), 'utf8')).at) || 0; }`,
`/** \`<data>/app-started.json\`'s \`at\`, the app's own launch stamp; 0 when absent or unreadable. */
function launchedAt(store) {
  try { return Date.parse(JSON.parse(fs.readFileSync(path.join(store, 'app-started.json'), 'utf8')).at) || 0; }`],
[`// A LAUNCH ENDS IT: a question opened before the app last started (stick-waiter.lock, the proxy QUEUED uses) died with`,
 `// A LAUNCH ENDS IT: a question opened before the app last started (app-started.json, the stamp QUEUED uses) died with`],
];
for (const [a, b] of swaps) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ': ' + a.slice(0, 60)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(f, s);
console.log('applied', swaps.length);
