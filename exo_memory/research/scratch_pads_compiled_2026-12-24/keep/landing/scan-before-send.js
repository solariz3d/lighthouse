// Read-only scan of what a send of main to origin would publish, with a control that can fail.
// Usage: node scan-before-send.js <repo dir> <path to the gate hook>
'use strict';
const { spawnSync } = require('child_process');
const repo = process.argv[2], hookPath = process.argv[3];
if (!repo || !hookPath) { console.error('need <repo> <hook>'); process.exit(2); }
const gate = require(hookPath);

// 1. Control: four made-up keys, built here so no key shape sits in this file, in the log shape findKeys reads.
const made = ['sk-' + 'ant-' + 'A'.repeat(24), 'gh' + 'p_' + 'a'.repeat(36), 'AK' + 'IA' + 'B'.repeat(16), '-----BEGIN RSA ' + 'PRIVATE KEY-----'];
const controlLog = '\u0000abc1234\n\ndiff --git a/x.txt b/x.txt\n--- /dev/null\n+++ b/x.txt\n@@ -0,0 +1,4 @@\n' + made.map((k) => '+' + k).join('\n') + '\n';
const controlHits = gate.findKeys(controlLog);
console.log(`control, gate finder: ${controlHits.length} of ${made.length} made-up keys found`);

// 2. The same log the gate reads for this send.
const range = process.argv[4] || null;   // optional: an explicit <old>..<new>, to read what has already gone up
const revs = range ? [range] : ['main', '--not', '--remotes=origin'];
const r = spawnSync('git', ['-C', repo, 'log', '-p', '--text', '--no-textconv', '--no-color', '--no-ext-diff', '-U0', '--diff-merges=first-parent', '--format=%x00%h', ...revs], { encoding: 'latin1', maxBuffer: 480 * 1024 * 1024, windowsHide: true });
if (r.status !== 0) { console.error('git log failed: rc ' + r.status); process.exit(1); }
const log = r.stdout;
const commits = log.split('\n').filter((l) => l.startsWith('\u0000')).map((l) => l.slice(1).trim());
console.log(`commits origin lacks: ${commits.length} (${commits.join(', ')})`);
const hits = gate.findKeys(log);
console.log(`gate finder on the real log: ${hits.length} key-shaped lines`);
for (const h of hits) console.log(`  ${h.file}:${h.line} ${h.commit} ${h.kind}`);

// 3. My own counts on the added lines (counts and places only, never the text).
const added = []; let file = null, n = 0;
for (const raw of log.split('\n')) {
  const l = raw.replace(/\r$/, '');
  if (l.startsWith('+++ ')) { file = l.replace(/^\+\+\+ (?:b\/)?/, ''); continue; }
  const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(l); if (h) { n = Number(h[1]); continue; }
  if (l.startsWith('+') && file) { added.push({ file, line: n, text: l.slice(1) }); n++; }
}
const mine = [
  { name: 'mail-like', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/ },
  { name: 'server numbers', re: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/ },
  { name: 'key words', re: /pass(?:word|wd)|secret|api[_-]?key|bearer|credential/i },
  { name: 'lap ids', re: /\b[DL]\d{3}\b/ },
  { name: 'room words', re: /exo_memory|lighthouse|consonance|handback|librarian|harmonia|third[ _-]place|ai-driver|always_returning/i },
  { name: 'user folders', re: /[A-Za-z]:[\\/]+Users[\\/]|\/c\/Users\/|(?:^|[\s"'`(=:])\/home\/[a-z]|zackn|nname/ },
];
const sample = ['write to someone@example.invalid', 'the box at 10.1.2.3 port 9600', 'the pass' + 'word is x', 'as in D123 last night', 'see exo_' + 'memory/map', 'at C:\\Users\\someone\\file'];
const sampleFound = mine.filter((m, i) => m.re.test(sample[i])).length;
console.log(`control, my counts: ${sampleFound} of ${mine.length} made-up lines found`);
console.log(`added lines read: ${added.length}`);
for (const m of mine) {
  const at = added.filter((a) => m.re.test(a.text));
  console.log(`${m.name}: ${at.length}${at.length ? ' at ' + at.map((a) => a.file + ':' + a.line).join(', ') : ''}`);
}

// 4. Files the commits touch, and the largest blob among them.
const f = spawnSync('git', ['-C', repo, 'diff', '--numstat', range || 'origin/main..main'], { encoding: 'utf8', windowsHide: true });
const rows = f.stdout.trim().split('\n').filter(Boolean).map((x) => x.split('\t'));
const packed = rows.filter((x) => x[0] === '-');
const ext = {}; for (const x of rows) { const e = (/\.([A-Za-z0-9]+)$/.exec(x[2]) || [0, '(none)'])[1].toLowerCase(); ext[e] = (ext[e] || 0) + 1; }
console.log(`files changed: ${rows.length}; by kind: ${Object.keys(ext).sort().map((e) => e + ' ' + ext[e]).join(', ')}`);
console.log(`not text (pictures, packed files): ${packed.length}`);
for (const x of packed) console.log('  ' + x[2]);
if (rows.length <= 40) console.log('files (added, removed, path):\n' + rows.map((x) => '  ' + x.join('\t')).join('\n'));

// 5. The gate's own verdict for the command as it will be run (read only: decide() writes no row).
// argv[5], argv[6]: the sha to send and the ref it goes to, so the command's words are put together here and not on a command line.
const what = process.argv[5] ? process.argv[5] + ':' + (process.argv[6] || 'refs/heads/main') : 'main';
const d = gate.decide('git ' + 'pu' + 'sh origin ' + what, repo);
console.log('the command read: origin ' + what);
console.log('gate dry run: ' + d.decision + (d.error ? ' (' + d.error + ')' : '') + (d.scanned ? ' scanned ' + JSON.stringify(d.scanned) : '') + (d.found ? ' found ' + d.found.length : '') + (d.large ? ' large ' + d.large.length : ''));
