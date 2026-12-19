// P's D738 graph2-review mutants: ones not in O's mutate.js. One at a time, restored in finally.
// usage: node mutate_p.js <src-tauri dir> <evidence dir>
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const [src, ev, only] = process.argv.slice(2);
const G = path.join(src, 'src', 'graph.rs');
const M = path.join(src, 'src', 'mcp.rs');
const MUT = [
  ['Q1 base change unchecked', G, 'if new.base != old.base {', 'if false {', ['graph::tests']],
  ['Q2 land_gates change unchecked', G, 'if new.land_gates != old.land_gates {', 'if false {', ['graph::tests']],
  ['Q3 registered path unchecked', G, 'if !same_path(&reg.path, &rel) {', 'if false {', ['graph::tests']],
  ['Q4 lap with no baton row passes', G, 'crate::lap_holders::LapState::Unknown => return Err(format!("lap {lap} has no baton row: it is not open")),', 'crate::lap_holders::LapState::Unknown => {}', ['graph::tests']],
  ['Q5 digests_of one hop only', G, '        if mine.len() == before {', '        if true || mine.len() == before {', ['graph::tests']],
  ['R1 BoardRoom one folder per process (the old name)', M, 'join(format!("mcp-board-room-{}-{n}", std::process::id()))', 'join(format!("mcp-board-room-{}", std::process::id()))', ['mcp::', 'mcp::', 'mcp::']],
];
const out = [];
for (const [name, file, from, to, filters] of MUT.filter(m => !only || only.split(',').includes(m[0].split(' ')[0]))) {
  const orig = fs.readFileSync(file, 'utf8');
  const n = orig.split(from).length - 1;
  if (n !== 1) { out.push(`${name}: NOT RUN, anchor matched ${n} times`); continue; }
  try {
    fs.writeFileSync(file, orig.replace(from, to));
    filters.forEach((f, i) => {
      const r = spawnSync('cargo', ['test', '--bin', 'consonance', '--', f], { cwd: src, encoding: 'utf8', maxBuffer: 1 << 28 });
      const log = (r.stdout || '') + (r.stderr || '');
      const tag = name.split(' ')[0];
      fs.writeFileSync(path.join(ev, `mut_${tag}_${i}.log`), log);
      const failed = [...log.matchAll(/^test (\S+) \.\.\. FAILED/gm)].map(m => m[1]);
      const res = (log.match(/^test result: .*$/m) || ['no result line: ' + (r.error ? r.error.message : 'status ' + r.status)])[0];
      const mine = failed.filter(t => /::p_/.test(t));
      const others = failed.filter(t => !/::p_/.test(t));
      out.push(`${name} [${f} #${i + 1}]: ${res} | failed by O's or older rows: ${others.join(', ') || 'none'} | by P's probes: ${mine.join(', ') || 'none'}`);
    });
  } finally {
    fs.writeFileSync(file, orig);
  }
}
fs.writeFileSync(path.join(ev, only ? 'mutants_p_' + only.replace(/,/g, '') + '.txt' : 'mutants_p.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
