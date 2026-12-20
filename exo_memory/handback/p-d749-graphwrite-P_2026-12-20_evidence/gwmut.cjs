// usage: node gwmut.cjs <gate.js> <test.js> — string-replace mutants over the D749 lines of the gate; each must turn the test red.
// Prints applied / caught / NOT APPLIED and each survivor. Restores the gate in finally, and checks the restore by content.
'use strict';
const fs = require('fs');
const { spawnSync } = require('child_process');
const [gate, test] = process.argv.slice(2);
const M = [
  ['harmless redirects are not taken out', "const s = c.text.replace(HARMLESS, ' ');\n    if (/\\[(System", "const s = c.text;\n    if (/\\[(System"],
  ['redirect targets are dropped', "targets: g.redirects.map((t) => [t, 'file'])", 'targets: []'],
  ['rm/mv/del take no directory', "const mode = TREE_CMDS.has(cmd) ? 'tree' : 'file';", "const mode = 'file';"],
  ['a piped cmdlet is not unknown', "if (!pos.length && g.piped && cmd !== 'tee') out.unknown = true;", ''],
  ['xargs is not unknown', 'if (inner.length && writer(commandOf(inner).cmd)) out.unknown = true;', ''],
  ['find -exec is not unknown', "if (/^-(exec|execdir|ok)$/.test(a)", "if (/^-(nope)$/.test(a)"],
  ['the copy destination is not a target', "    out.targets.push([dest, 'file']);\n", ''],
  ['a copy into a directory writes nothing', "if (intoDir) { if (/[$`%]/.test(b) || !b) out.unknown = true; else out.targets.push([dest + '/' + b, 'file']); }", ''],
  ['a recursive copy writes no tree', "if (recursive && b && !/[$`%]/.test(b)) out.targets.push([dest + '/' + b, 'tree']);", ''],
  ['sed never writes', "if (!args.some((a) => /^-[a-zA-Z]*i/.test(a) || a.startsWith('--in-place'))) return out;", 'return out;'],
  ['no git verb writes paths', 'if (!GIT_PATH_VERBS.has(args[i])) return out;', 'return out;'],
  ['git -C is not skipped', "i += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(args[i]) ? 2 : 1;", 'i += 1;'],
  ['bash -c is not read', "if (k >= 0 && args[k + 1] != null) out.code.push(['shell', args[k + 1], /^pw|^powershell/.test(cmd) ? 'PowerShell' : 'Bash']);\n    else if", 'if'],
  ['a shell here-document is not read', "else if (clause.body != null) out.code.push(['shell', clause.body, tool]);", ''],
  ['inline code is not read', "    for (const c of code) out.code.push(['code', c]);\n", ''],
  ['an argv write handed the graph passes', "if (code.some((c) => codeWrites(c, ctx, true)) && rest.some((a) => classify(a, 'file', ctx) !== 'none')) out.unknown = true;", ''],
  ['perl -i writes nothing', "for (const f of code.length ? rest : rest.slice(1)) out.targets.push([f, 'file']);", ''],
  ['an interpreter here-document is not code', "if (!code.length && clause.body != null && (!rest.length || rest[0] === '-')) code.push(clause.body);", ''],
  ['a substitution is read as a name', "if (/`|\\$\\(/.test(c)) { unknown = true; continue; }", ''],
  ['an unspelled file name is none', "if (!tail || /[$`%]/.test(tail)) { unknown = true; continue; }", 'if (!tail || /[$`%]/.test(tail)) { continue; }'],
  ['a directory holds no graph', "if (mode === 'tree' && dirsOf(p).some((d) => sameTail(n, d))) return 'graph';", ''],
  ['. is not unknown', "{ if (mode === 'tree') unknown = true; continue; }", '{ continue; }'],
  ['a glob is compared, not matched', 'if (!/[*?[]/.test(a)) return a === b;', 'return a === b;'],
  ['tails are not aligned', 'const k = Math.min(ts.length, xs.length);', 'const k = xs.length;'],
  ['variables are not put in', 'for (const v of vals) next.push(s.slice(0, m.index) + v + s.slice(m.index + m[0].length));', 'next.push(s);'],
  ['PowerShell assignments are not read', "if ((m = /^\\$(?:env:)?(\\w+)$/i.exec(ws[i])) && ws[i + 1] === '=' && ws[i + 2] != null) { add(m[1], ws[i + 2]); break; }", ''],
  ['loop variables are not read', "if (ws[i] === 'for' && ws[i + 2] === 'in') {", "if (false) {"],
  ['open() writes whatever its mode', 'if (writes && args.some(named)) return true;', 'if (args.some(named)) return true;'],
  ['a code variable is not followed', "if (depth <= 0 || !/^\\$?[A-Za-z_][\\w$]*$/.test(id)) return false;", 'return false;'],
  ['a glob names no graph', '    if (!hits.length) hits = globHits(lc, reg.rows);\n', ''],
  ['any glob names a graph', 'return rows.filter((r) => toks.some((t) => sameTail(t.replace(/\\/+$/, \'\'), r.path)));', 'return toks.length ? rows.slice(0, 1) : [];'],
  ['here-documents are not taken out', 'if (m) { pending.push({ delim: m[2], into: cur });', 'if (false) { pending.push({ delim: m[2], into: cur });'],
  ['no redirect is lexed', "if (rd && rd[0].includes('>') && (c === '>' || !has))", 'if (false)'],
  ['lead words are commands', "if (LEAD.has(w.toLowerCase()) || /^[A-Za-z_]\\w*=/.test(w)) { i++; continue; }", 'if (/^[A-Za-z_]\\w*=/.test(w)) { i++; continue; }'],
  ['the shell half refuses nothing', 'if (!writesGraph(cmd, tool, reg.rows.map((r) => r.path)))', 'if (true)'],
  ['the shell half refuses every graph mention', 'if (!writesGraph(cmd, tool, reg.rows.map((r) => r.path)))', 'if (false)'],
];
const orig = fs.readFileSync(gate, 'utf8');
let applied = 0, caught = 0, notApplied = 0;
const survivors = [], missing = [];
try {
  for (const [name, from, to] of M) {
    if (!orig.includes(from)) { notApplied++; missing.push(name); continue; }
    fs.writeFileSync(gate, orig.replace(from, to));
    applied++;
    const r = spawnSync(process.execPath, ['--test', test], { encoding: 'utf8' });
    if (r.status !== 0) caught++; else survivors.push(name);
  }
} finally {
  fs.writeFileSync(gate, orig);
}
if (fs.readFileSync(gate, 'utf8') !== orig) throw new Error('RESTORE FAILED');
console.log(`applied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}`);
for (const s of survivors) console.log('SURVIVED', s);
for (const s of missing) console.log('NOT APPLIED', s);
