// Ask a delete gate for its DECISION ONLY. Nothing is deleted here: the hook reads a command line and answers allow or deny.
// Three gates: 'base' (the installed one), 'mid' (the rework as it was left), 'new' (the one under test).
//   const { world, ask, targets } = require('C:/consonance-scratch/o-l398-deletegate-ev/ask.cjs');
//   const w = world('C:/consonance-scratch/o-l398-deletegate-ev/h1');      // a fresh fixture: w.root, w.home (holds a junction), w.keep, w.cwd, w.data
//   ask('new', 'rm -rf wt', { w, cwd: w.cwd, tool: 'Bash' })               // -> { deny, reason, links, ms } or { skipped }
//   targets('new', 'rm -rf wt', { w, cwd: w.cwd })                         // -> [{ how, target, base, abs }]  (pure parse: no folder is walked)
//   w.junction('cwd/wt/reads')   w.dir('cwd/clean/build')   w.done()       // make a junction to keep / a folder; remove the whole fixture at the end
// ask() first reads the targets that gate names; if one is OUTSIDE the fixture root it does not run the hook (a walk of a real drive or
// profile tells nothing about the fixture) and returns { skipped, outside } instead. Read those with targets().
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const EV = 'C:/consonance-scratch/o-l398-deletegate-ev';
const TREES = { base: EV + '/trees/base', mid: EV + '/trees/mid', new: EV + '/trees/new', fin: EV + '/trees/fin' };
const hook = (tree) => path.join(TREES[tree] || tree, 'hooks', 'delete-gate.js');
function world(under) {
  const at = path.resolve(under);
  if (!at.toLowerCase().startsWith(path.resolve(EV).toLowerCase() + path.sep)) throw new Error('fixtures go under ' + EV);
  fs.mkdirSync(at, { recursive: true });
  const root = fs.mkdtempSync(path.join(at, 'fx-')), P = (...a) => path.join(root, ...a), links = [];
  for (const d of ['home', 'keep', 'cwd', 'data']) fs.mkdirSync(P(d));
  fs.writeFileSync(P('keep', 'k.txt'), 'k');
  const w = { root, home: P('home'), keep: P('keep'), cwd: P('cwd'), data: P('data'), P,
    dir: (rel) => { fs.mkdirSync(P(rel), { recursive: true }); return P(rel); },
    junction: (rel) => { fs.mkdirSync(path.dirname(P(rel)), { recursive: true }); fs.symlinkSync(P('keep'), P(rel), 'junction'); links.push(P(rel)); return P(rel); },
    intact: () => fs.readFileSync(P('keep', 'k.txt'), 'utf8') === 'k',
    done: () => { for (const l of links) { try { fs.unlinkSync(l); } catch (_) { /* gone */ } } fs.rmSync(root, { recursive: true, force: true }); } };
  w.junction('home/Application Data');   // every Windows profile holds junctions
  return w;
}
const envOf = (w) => { const e = { ...process.env, CONSONANCE_DATA: w.data, USERPROFILE: w.home, HOME: w.home }; delete e.CONSONANCE_DREAM; return e; };
function targets(tree, command, { w, cwd }) {
  const src = 'const G=require(process.argv[1]);const p=require("path");let o;try{o=G.deleteTargets(process.argv[2],process.argv[3]).map(t=>({...t,abs:p.resolve(t.base,G.nativePath(G.expandEnv(String(t.target)).replace(/^~(?=$|[\\\\/])/,require("os").homedir())))}))}catch(e){o={error:String(e&&e.message||e)}}process.stdout.write(JSON.stringify(o))';
  const r = spawnSync(process.execPath, ['-e', src, hook(tree), command, cwd || w.cwd], { encoding: 'utf8', env: envOf(w), timeout: 20000 });
  try { return JSON.parse(r.stdout); } catch (_) { return { error: (r.stderr || 'no output').slice(0, 200) }; }
}
function ask(tree, command, { w, cwd, tool = 'Bash' }) {
  const outside = [];
  { const ts = targets(tree, command, { w, cwd }); if (Array.isArray(ts)) for (const x of ts) if (!(x.abs + path.sep).toLowerCase().startsWith(w.root.toLowerCase() + path.sep)) outside.push(x.abs); }
  if (outside.length) return { skipped: 'a target outside the fixture', outside };
  const t0 = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [hook(tree)], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: cwd || w.cwd, session_id: 'probe' }), encoding: 'utf8', env: envOf(w), timeout: 20000 });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  let reason = ''; try { reason = JSON.parse(r.stdout).hookSpecificOutput.permissionDecisionReason || ''; } catch (_) { /* allowed: the hook prints nothing */ }
  const links = [...reason.matchAll(/^\s+(.+?)\s+->\s/gm)].map((m) => path.relative(w.root, m[1]));
  return { deny: !!reason, links, ms: Math.round(ms), reason };
}
module.exports = { world, ask, targets, TREES, EV };
