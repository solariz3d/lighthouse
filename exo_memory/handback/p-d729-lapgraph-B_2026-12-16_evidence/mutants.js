#!/usr/bin/env node
'use strict';
// D729 node lapgraph (B): the mutation run over the two changed files. Run from the worktree root:
//   node exo_memory/handback/p-d729-lapgraph-B_2026-12-16_evidence/mutants.js [--only <n>]
// The frame is consonance/tools/landed-live.mutants.js's: a temp tree mirrors what the two suites read, the copy is mutated, the copy's
// suite runs, the tree is removed. The tracked sources are never written. Every anchor must occur EXACTLY ONCE or the row is NOT APPLIED.
// Holds the heavy-run lock itself (heavy-run.js hold), as the room's other mutants runners do.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const LO = 'consonance/tools/lap-open.js', GW = 'consonance/hooks/graph-write-gate.js';
const SUITE = { [LO]: 'consonance/tools/lap-open.test.js', [GW]: 'consonance/hooks/graph-write-gate.test.js' };
const COPY = [LO, SUITE[LO], 'consonance/tools/scratch.js', 'consonance/tools/handoff-check.js', GW, SUITE[GW], 'consonance/src-tauri/src/main.rs'];

const MUTANTS = [
  // ════ item 6: lap-open.js, a landed sha asked of the repositories its lap's graph is based in ════
  ['LO the other repositories are never asked', LO, '  if (off.length) {', '  if (false) {'],
  ['LO the graph file matched with case', LO, "names.find((n) => n.toLowerCase() === `graph_${id}.json`.toLowerCase())", 'names.find((n) => n === `graph_${id}.json`)'],
  ['LO a graph with no base throws', LO, "  if (!base || typeof base !== 'object') return [];", ''],
  ['LO a base path resolved from the cwd, not the room', LO, 'Object.keys(base).map((k) => path.resolve(repoDir, k))', 'Object.keys(base).map((k) => path.resolve(k))'],
  ['LO the room itself asked again', LO, '.filter((k) => k.toLowerCase() !== self)', ''],
  ['LO a row on the room\'s origin asked of the others too', LO, 'landed.filter((r) => SHA.test(r.sha) && !on.has(r.sha))', 'landed.filter((r) => SHA.test(r.sha))'],
  ['LO each row asks its repository alone', LO, 'if (repos.some((repo) => there.get(repo).has(r.sha))) on.add(r.sha);', 'if (repos.some((repo) => onOrigin(repo, [r.sha]).has(r.sha))) on.add(r.sha);'],
  ['LO the answer is not kept', LO, ') on.add(r.sha);', ') void 0;'],
  ['LO another repository\'s answer closes every row', LO, 'if (repos.some((repo) => there.get(repo).has(r.sha)))', 'if (repos.some((repo) => there.get(repo).size))'],
  // ════ item 8: graph-write-gate.js, the write judged in its clause ════
  ['GW harmless redirects not taken out', GW, "    const s = c.replace(HARMLESS, ' ');", '    const s = c;'],
  ['GW a null name that goes on into a path is taken out', GW, "(?:\\/dev\\/null|\\$null|nul)(?![\\w.\\/\\\\:-])", '(?:\\/dev\\/null|\\$null|nul)'],
  ['GW a redirect into another stream is a write', GW, '|[0-9*]?>&[0-9-]/gi;', '/gi;'],
  ['GW no clauses: the whole command', GW, '  const esc = tool === ', '  return [cmd];\n  const esc = tool === '],
  ['GW quotes not followed', GW, '    if (c === "\'" || c === \'"\') { q = c; cur += c; continue; }', ''],
  ['GW an escaped line end splits', GW, '    if (c === esc && q !== "\'" && i + 1 < cmd.length) { cur += two; i++; continue; }', ''],
  ['GW && and || do not split', GW, "    if (two === '&&' || two === '||') { out.push(cur); cur = ''; i++; continue; }", ''],
  ['GW || does not split', GW, "    if (two === '&&' || two === '||') {", "    if (two === '&&') {"],
  ['GW a line end does not split', GW, "    if (c === ';' || c === '\\n') {", "    if (c === ';') {"],
  ['GW the PowerShell escape is a backslash', GW, "const esc = tool === 'PowerShell' ? '`' : '\\\\';", "const esc = '\\\\';"],
  ['GW a write naming the graph is not counted', GW, '    return names.some((n) => lc.includes(n)) || GRAPH_GLOB.test(lc) || REACH.test(s);', '    return GRAPH_GLOB.test(lc) || REACH.test(s);'],
  ['GW a write to a graph_ glob is not counted', GW, '    return names.some((n) => lc.includes(n)) || GRAPH_GLOB.test(lc) || REACH.test(s);', '    return names.some((n) => lc.includes(n)) || REACH.test(s);'],
  ['GW REACH not counted', GW, '    return names.some((n) => lc.includes(n)) || GRAPH_GLOB.test(lc) || REACH.test(s);', '    return names.some((n) => lc.includes(n)) || GRAPH_GLOB.test(lc);'],
  ['GW REACH: a variable reaches nothing', GW, "'[$`*?]'", "'[`*?]'"],
  ['GW REACH: a glob reaches nothing', GW, "'[$`*?]'", "'[$`]'"],
  ['GW REACH: a command substitution reaches nothing', GW, "'[$`*?]'", "'[$*?]'"],
  ['GW REACH: %VAR% reaches nothing', GW, "'%\\\\w+%', ", ''],
  ['GW REACH: xargs reaches nothing', GW, "'\\\\bxargs\\\\b', ", ''],
  ['GW REACH: -exec reaches nothing', GW, "'\\\\s-exec\\\\b',", ''],
  ['GW REACH: a recursive short flag reaches nothing', GW, "'(?:^|\\\\s)(?:-[a-z]*r[a-z]*|--recursive)(?=\\\\s|$)'", "'(?:^|\\\\s)(?:--recursive)(?=\\\\s|$)'"],
  ['GW REACH: --recursive reaches nothing', GW, "'(?:^|\\\\s)(?:-[a-z]*r[a-z]*|--recursive)(?=\\\\s|$)'", "'(?:^|\\\\s)(?:-[a-z]*r[a-z]*)(?=\\\\s|$)'"],
  ['GW REACH: a directory moved reaches nothing', GW, "'\\\\b(mv|move|mi|ren|rni|Move-Item|Rename-Item|del|erase)\\\\b',", "'\\\\b(del|erase)\\\\b',"],
  ['GW REACH: a directory deleted by del reaches nothing', GW, "'\\\\b(mv|move|mi|ren|rni|Move-Item|Rename-Item|del|erase)\\\\b',", "'\\\\b(mv|move|mi|ren|rni|Move-Item|Rename-Item)\\\\b',"],
  ['GW REACH: an interpreter reaches nothing', GW, "  INTERPRETERS, GIT_TREE, '\\\\[(System", "  GIT_TREE, '\\\\[(System"],
  ['GW REACH: a tree-wide git verb reaches nothing', GW, "  INTERPRETERS, GIT_TREE, '\\\\[(System", "  INTERPRETERS, '\\\\[(System"],
  ['GW git options before the verb not followed', GW, "'\\\\bgit(?:\\\\s+-\\\\S+(?:\\\\s+[^-\\\\s]\\\\S*)?)*\\\\s+(checkout", "'\\\\bgit\\\\s+(checkout"],
  ['GW git merge-base is a write again', GW, 'merge(?!-(?:base|tree)\\\\b)', 'merge'],
  ['GW every git merge-* is a read', GW, 'merge(?!-(?:base|tree)\\\\b)', 'merge(?![\\\\w-])'],
  ['GW the read check judges the whole command (the base)', GW, '    if (!writesGraph(cmd, tool, named)) return', '    if (!WRITES.test(cmd)) return'],
];

function tree() {
  const dir = require(path.join(ROOT, 'consonance/tools/scratch.js')).mkdtemp('d729b-mut-');
  for (const f of COPY) { fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)); }
  return dir;
}
function run(dir, suite) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k)) delete env[k];
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, suite)], { encoding: 'utf8', env, timeout: 10 * 60 * 1000, windowsHide: true });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  return { pass: n('pass'), fail: n('fail') };
}

function main() {
  require(path.join(ROOT, 'consonance/tools/heavy-run.js')).hold({ cmd: 'd729-lapgraph-B mutants' });   // ONE HEAVY RUNNER PER TREE
  const onlyAt = process.argv.indexOf('--only'), only = onlyAt > 0 ? Number(process.argv[onlyAt + 1]) : null;
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
  for (const f of [LO, GW]) {
    const d = tree();
    try { const c = run(d, SUITE[f]); console.log(`control ${path.basename(SUITE[f])} (unmutated copy)`.padEnd(100) + ` pass ${c.pass} fail ${c.fail}`); if (!(c.fail === 0 && c.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; } } finally { fs.rmSync(d, { recursive: true, force: true }); }
  }
  let applied = 0, caught = 0, notApplied = 0;
  MUTANTS.forEach(([name, file, anchor, repl], i) => {
    if (only != null && only !== i + 1) return;
    const src = read(file), hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(100);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, file), src.replace(anchor, () => repl));
      const r = run(d, SUITE[file]), ok = r.fail > 0; if (ok) caught++;
      console.log(`${label} pass ${r.pass} fail ${r.fail}  ${ok ? 'CAUGHT' : 'SURVIVED'}`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  console.log(`\n${applied} applied · ${caught} caught · ${applied - caught} survived · ${notApplied} NOT APPLIED`);
  if (applied - caught > 0 || notApplied > 0) process.exitCode = 1;
}

main();
