// A folder of our own, from the real C: to the real Z: and back, and each thing that must stop a move, seen. Its own roots only: node over_and_back.cjs
const fs = require('fs'), path = require('path'), cp = require('child_process');
const J = require('../../../consonance/tools/janitor.js'), S = require('../../../consonance/tools/scratch.js');
const root = 'C:\\consonance-scratch\\e-d986-own', far = 'Z:\\consonance\\e-d986', scr = path.join(root, 'scratch'), data = path.join(root, 'data'), arch = path.join(far, 'archive'), room = path.join(root, 'room');
for (const d of [root, far]) if (fs.existsSync(d)) throw new Error(d + ' is there already');
const put = (p, t) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); return p; }, old = new Date(Date.now() - 5 * 864e5);
const age = (p) => { if (fs.lstatSync(p).isDirectory()) for (const n of fs.readdirSync(p)) age(path.join(p, n)); fs.utimesSync(p, old, old); };
const git = (d, ...a) => { const r = cp.spawnSync('git', ['-C', d, ...a], { encoding: 'utf8' }); if (r.status) throw new Error(a.join(' ') + r.stderr); return r.stdout.trim(); };
const make = (n) => { const d = path.join(scr, n); put(path.join(d, 'a.txt'), n); put(path.join(d, 'deep', 'er', 'b.bin'), require('crypto').randomBytes(3e6)); put(path.join(d, 'empty.txt'), ''); fs.mkdirSync(path.join(d, 'nothing')); return d; };
(async () => {
  const names = ['goes', 'held', 'open', 'named', 'copy'].map((x) => 'e-d1-' + x + '-out'), at = Object.fromEntries(names.map((n) => [n.split('-')[2], make(n)]));
  S.hold(at.held, 'a hold'); put(path.join(data, 'graph-registry.jsonl'), JSON.stringify({ at: Date.now(), lap: 'D1', path: 'g.json' }) + '\n');
  put(path.join(room, 'g.json'), JSON.stringify({ nodes: [{ id: 'n', packet: 'p.md', handback: 'h.md' }] })); put(path.join(room, 'p.md'), 'Read ' + at.named);
  const repo = path.join(root, 'repo'); fs.mkdirSync(repo, { recursive: true }); git(repo, 'init', '-q', '-b', 'main'); git(repo, 'config', 'user.name', 't'); git(repo, 'config', 'user.email', 't@t'); put(path.join(repo, 'x'), '1'); git(repo, 'add', 'x'); git(repo, 'commit', '-qm', 'x');
  const trees = ['landed', 'dirty', 'unpushed'].map((n) => { const w = path.join(scr, 'e-d1-' + n); git(repo, 'worktree', 'add', '-q', '-b', n, w); return w; });
  put(path.join(trees[1], 'x'), '2'); put(path.join(trees[2], 'y'), '3'); git(trees[2], 'add', 'y'); git(trees[2], 'commit', '-qm', 'y');
  for (const w of trees) { age(w); const g = git(w, 'rev-parse', '--absolute-git-dir'); for (const f of ['HEAD', 'index', 'logs/HEAD']) fs.utimesSync(path.join(g, f), old, old); } for (const d of Object.values(at)) age(d);
  const was = S.snapshot ? Object.fromEntries(['a.txt', 'deep/er/b.bin', 'empty.txt'].map((f) => [f, S.hashFile(path.join(at.goes, f)).sha256])) : null;
  const busy = cp.spawn(process.execPath, ['-e', 'console.log(1);process.stdin.resume().on("end",()=>process.exit())'], { cwd: path.join(at.open, 'deep') }); await new Promise((r) => busy.stdout.once('data', r));
  put(path.join(data, 'janitor-read.json'), JSON.stringify({ read_by: 'E, its own box', sha256: 'x', rules: J.RULES, scratch: scr, archive: arch })); fs.mkdirSync(arch, { recursive: true });
  const o = { tempDirs: [], dataDir: data, room, archiveRoot: arch, scratchDir: scr, exo: [], paneDirs: [], claudeProjects: null, claudeAttic: null, mainCheckouts: [repo], waysBack: null, aside: () => null, free: (p) => (/^c/i.test(path.resolve(p)) ? 80 : 1e4) * 2 ** 30,
    afterCopy: (part) => { if (/-copy-/.test(part)) fs.writeFileSync(path.join(part, 'a.txt'), 'torn'); } };
  const l = await J.outputs(o); await new Promise((r) => { busy.once('exit', r); busy.kill(); }); console.log(JSON.stringify(l, null, 1));
  const link = (d) => fs.lstatSync(d).isSymbolicLink(), moved = path.join(arch, 'laps', 'e-d1-goes-out');
  console.log('went, its old path opens:', link(at.goes) && fs.readFileSync(path.join(at.goes, 'a.txt'), 'utf8') === 'e-d1-goes-out');
  for (const k of ['held', 'open', 'named', 'copy']) console.log('stopped,', k + ':', !link(at[k]) && fs.readFileSync(path.join(at[k], 'a.txt'), 'utf8') === names.find((n) => n.includes(k)) && !fs.existsSync(path.join(arch, 'laps', path.basename(at[k]))));
  console.log('checkouts, landed gone / dirty stays / unpushed stays:', trees.map((w) => fs.existsSync(w)).join(' '), '| branch kept:', git(repo, 'branch', '--list', 'landed'));
  console.log('the trail:\n' + J.whereIs('e-d1', o).join('\n'));
  const back = path.join(root, 'back'); await S.unseal(moved, back, { root: scr }); console.log('back whole:', Object.entries(was).every(([f, h]) => S.hashFile(path.join(back, f)).sha256 === h) && fs.existsSync(path.join(back, 'nothing')), S.same(moved, back).same);
})().catch((e) => { console.error(e); process.exitCode = 1; });
