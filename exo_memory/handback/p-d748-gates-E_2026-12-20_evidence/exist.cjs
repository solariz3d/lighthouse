// For each digest-gate "no readable file" and hand_on "is not a file" refusal: does the named file exist in lighthouse history now?
const fs = require('fs'); const { execFileSync } = require('child_process');
const REPO = 'C:/Users/nname/Desktop/lighthouse';
const L = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(JSON.parse).filter(r => r.role === 'committee');
const all = execFileSync('git', ['-C', REPO, 'log', '--all', '--name-only', '--format=', '--', 'exo_memory/handback', 'exo_memory/librarian', 'reads'], { maxBuffer: 1 << 28 }).toString().split('\n');
const seen = new Set(all.map(s => s.trim()).filter(Boolean));
const scratchHas = (base) => { try { return execFileSync('bash', ['-c', `ls -d /c/consonance-scratch/*/exo_memory/handback/${base} /g/consonance-worktrees/*/exo_memory/handback/${base} 2>/dev/null | head -1`]).toString().trim(); } catch { return ''; } };
const res = { digest: {}, handon: {} }; const rows = [];
for (const r of L) {
  let kind, p;
  let m = r.text.match(/REFUSED BY THE DIGEST GATE.*no readable file at that path: (\S+?\.md)/);
  if (m) { kind = 'digest'; p = m[1]; }
  m = r.text.match(/hand_on \w+ REFUSED — refused: (\S+?\.md) is not a file/);
  if (m) { kind = 'handon'; p = m[1]; }
  if (!kind) continue;
  const full = p.startsWith('exo_memory/') || p.startsWith('reads/') ? p : 'exo_memory/' + p;
  const inGit = seen.has(full);
  const base = full.split('/').pop();
  // a close name in git (same stem, a different date or letter) marks a mistyped pointer
  const stem = base.replace(/_\d{4}-\d\d-\d\d\.md$/, '');
  const near = inGit ? '' : [...seen].find(s => s.includes(stem)) || '';
  const sc = inGit ? '' : scratchHas(base);
  const cls = inGit ? 'landed-later' : near ? 'near-name-in-git' : sc ? 'in-a-worktree-only' : 'never-found';
  res[kind][cls] = (res[kind][cls] || 0) + 1;
  rows.push(`${kind} ${r.ln} ${r.ts.slice(5, 16)} ${cls} ${full}${near ? ' ~ ' + near : ''}${sc ? ' @ ' + sc : ''}`);
}
console.log(JSON.stringify(res)); if (process.argv[3]) rows.forEach(x => console.log(x));
