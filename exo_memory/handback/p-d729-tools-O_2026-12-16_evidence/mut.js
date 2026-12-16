// ad-hoc mutant run for D729 O: node mut.js <worktree>. Copies consonance/tools/*.js to a temp tree per row, mutates the copy, runs the suite.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const WT = process.argv[2], TOOLS = path.join(WT, 'consonance', 'tools');
const HC = 'handoff-check.js', LL = 'landed-live.js', LO = 'leftovers.js';
const rows = [
  ['H1 one rev-list walk never answers (per-ref fallback)', HC, "  const raw = git(repo, ['rev-list', '--parents'", "  const raw = null && git(repo, ['rev-list', '--parents'"],
  ['H2 walk stops at the tip (no parents followed)', HC, "for (const p of parents.get(c) || []) if (parents.has(p)) stack.push(p);", ''],
  ['H3 --no-merged dropped (expected equivalent: merged tips count 0)', HC, "`--no-merged=${ORIGIN}`, ", ''],
  ['H4 parked counted only after a count', HC, "if (r.ahead === null && PARKED.test(r.name)) { parked++; continue; }", ''],
  ['H5 walk counts never applied', HC, "if (r.tip && off.has(r.tip)) r.ahead = off.get(r.tip);", ''],
  ['H6 tips never read', HC, "tip: /^[0-9a-f]{40,64}$/.test(ab) ? ab : null", 'tip: null'],
  ['H7 count off by one', HC, 'out.set(tip, seen.size);', 'out.set(tip, seen.size - 1);'],
  ['E1 merge diffs dropped (-m)', LL, "'--reverse', '-m', ", "'--reverse', "],
  ['E2 tree check dropped (first candidate)', LL, "const c = cands.find((x) => (git(res.repo, ['rev-parse', `${x}:${p}`]) || '').trim() === b);", 'const c = cands[0];'],
  ['L1 no process is an orphan', LO, 'orphan = !parent || parent.started > p.started', 'orphan = false'],
  ['L2 a reused parent pid reads as alive', LO, 'orphan = !parent || parent.started > p.started', 'orphan = !parent'],
  ['L3 the orphan floor ignored', LO, 'Math.min(minAgeMin, orphan ? ORPHAN_MIN_AGE_MIN : Infinity)', 'minAgeMin'],
  ['L4 the orphan floor at 0', LO, 'const ORPHAN_MIN_AGE_MIN = 15;', 'const ORPHAN_MIN_AGE_MIN = 0;'],
  ['L5 the report does not say parent gone', LO, "${x.orphan ? '  (parent gone)' : ''}", ''],
];
const only = process.argv[3] ? Number(process.argv[3]) : null;
let killed = 0, survived = [], notApplied = [];
rows.forEach((r, i) => {
  if (only && only !== i + 1) return;
  const [name, file, anchor, repl] = r;
  const src = fs.readFileSync(path.join(TOOLS, file), 'utf8');
  if (src.split(anchor).length !== 2) { notApplied.push(name); console.log(`NOT APPLIED  ${name}`); return; }
  const dir = fs.mkdtempSync(path.join('C:/consonance-scratch/O-d729-mut', 'm-'));
  const tdir = path.join(dir, 'consonance', 'tools'); fs.mkdirSync(tdir, { recursive: true });
  for (const f of fs.readdirSync(TOOLS)) if (f.endsWith('.js')) fs.copyFileSync(path.join(TOOLS, f), path.join(tdir, f));
  fs.writeFileSync(path.join(tdir, file), src.replace(anchor, repl));
  const suite = path.join(tdir, file.replace('.js', '.test.js'));
  const env = { ...process.env, LANDED_HISTORY_REPO: WT };
  const t = spawnSync(process.execPath, ['--test', '--test-reporter=tap', suite], { encoding: 'utf8', env, windowsHide: true, maxBuffer: 1 << 26 });
  const fail = Number((/^# fail (\d+)/m.exec(t.stdout) || [])[1] || 0);
  if (fail > 0 || t.status !== 0) { killed++; console.log(`KILLED (${fail} red)  ${name}`); } else { survived.push(name); console.log(`SURVIVED  ${name}`); }
  fs.rmSync(dir, { recursive: true, force: true });
});
console.log(`score: ${killed} killed of ${killed + survived.length} applied; not applied ${notApplied.length}`);
