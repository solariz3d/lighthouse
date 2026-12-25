// which kept piece's sources changed between two commits: node keys.cjs <tree> <sha> <sha> ...
const { execFileSync } = require('child_process'), crypto = require('crypto'), path = require('path').posix;
const [tree, ...shas] = process.argv.slice(2), git = (...a) => execFileSync('git', ['-C', tree, ...a], { maxBuffer: 1e9 });
const O = 'app/home/world/outside/', H = 'app/home/world/hub/', R = 'app/home/world/roadside/';
const PIECES = { all: [O + 'made_worker.js'], river: [O + 'riverwater.js', O + 'rivergate.js'], scatter: [O + 'scatter.js', O + 'plant.js', O + 'ground.js'], draw: [O + 'landdraw.js'], roads: [O + 'landdraw.js', 'app/home/world/areas/links.js', H + 'roads_joins.js', R + 'ring/ranks.js'], sides: [R + 'index.js', R + 'lay.js', R + 'skins.js'] };
const imports = (t) => [...t.matchAll(/\b(?:from|import)\s*\(?\s*(['"])(\.{1,2}\/[^'"\n]+)\1/g)].map((m) => m[2]);
let last = null;
for (const sha of shas) {
  const blobs = new Map(git('ls-tree', '-r', sha, 'app/home', 'app/core', 'src').toString().trim().split('\n').map((l) => { const [a, f] = l.split('\t'); return [f, a.split(' ')[2]]; })), text = new Map(), read = (f) => { if (!text.has(f)) text.set(f, git('cat-file', 'blob', blobs.get(f)).toString()); return text.get(f); };
  const out = {}; for (const k in PIECES) { const seen = new Map(), go = (f) => { if (seen.has(f) || !blobs.has(f)) return; seen.set(f, blobs.get(f)); for (const i of imports(read(f))) go(path.normalize(path.join(path.dirname(f), i))); }; PIECES[k].forEach(go); out[k] = seen; }
  console.log(sha.slice(0, 8), git('log', '-1', '--format=%cd', '--date=format:%m-%d %H:%M', sha).toString().trim(), Object.keys(out).map((k) => { const n = out[k], o = last && last[k], ch = o ? [...new Set([...n.keys(), ...o.keys()])].filter((f) => n.get(f) !== o.get(f)) : []; return `${k} ${n.size}${o ? (ch.length ? ' CHANGED ' + ch.map((f) => path.basename(f)).slice(0, 9).join(',') : ' same') : ''}`; }).join(' | '));
  last = out;
}
