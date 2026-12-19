// O's D738 mutation harness: one mutant at a time, restored in finally. Usage: node mutate.js <src-tauri dir> [only-id]
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const dir = process.argv[2];
const only = process.argv[3];
const G = 'src/graph.rs', M = 'src/mcp.rs';
const mutants = [
  ['L1', G, 'if !ledger.contains("\\"extends\\"") {', 'if true {', 'graph::tests'],
  ['L2', G, 'Some(n) if n != o => return Err(format!("node {} changed', 'Some(n) if false && n != o => return Err(format!("node {} changed', 'graph::tests'],
  ['L3', G, 'Some(e) if e != o => return Err(format!("the edge {}→{} changed', 'Some(e) if false && e != o => return Err(format!("the edge {}→{} changed', 'graph::tests'],
  ['L4', G, 'None => return Err(format!("the edge {}→{} is gone: an extension only adds", o.from, o.to)),', 'None => {}', 'graph::tests'],
  ['L5', G, 'if !added.contains(&e.to) {', 'if false {', 'graph::tests'],
  ['L6', G, 'if added.is_empty() {', 'if false {', 'graph::tests'],
  ['L7', G, 'if !flying.is_empty() {', 'if false {', 'graph::tests'],
  ['L8', G, 'if join_fired(ledger, lap, END_ROW_TO, old_digest) {', 'if false {', 'graph::tests'],
  ['L9', G, 'let done = if already_green(ledger, lap, &e.from, old_digest) {', 'let done = if false {', 'graph::tests'],
  ['L10', G, '} else if reds.contains_key(&e.from) {', '} else if false {', 'graph::tests'],
  ['L11', G, 'crate::lap_holders::LapState::Filed => return Err(format!("lap {lap} is filed, not open")),', 'crate::lap_holders::LapState::Filed => {}', 'graph::tests'],
  ['L12', G, 'if blob.eq_ignore_ascii_case(reg.digest.trim()) {', 'if false {', 'graph::tests'],
  ['L13', G, 'if let Some(why) = root_packet_problem(root, &new) {', 'if let Some(why) = None::<String> {', 'graph::tests'],
  ['L14', G, 'regs.iter().find(|r| r.lap == reg.lap).is_some_and(|r| r.digest.trim().eq_ignore_ascii_case(reg.digest.trim()))', '{ let _ = (regs, reg); true }', 'graph::tests'],
  ['L15', G, 'if !still_registered(&registrations(', 'if false && !still_registered(&registrations(', 'graph::tests'],
  ['L16', G, 'append_row(&ledger_path, &extend_row(&lap, reg.digest.trim(), &blob, &added, now))', '{ let _ = (&ledger_path, &added); Ok::<(), String>(()) }', 'graph::tests'],
  ['L17', G, 'let ours = s("chain").as_deref() == Some("graph-edge") && s("lap").as_deref() == Some(lap) && s("from").as_deref() == Some(END_ROW_TO);', 'let ours = s("chain").as_deref() == Some("graph-edge") && s("from").as_deref() == Some(END_ROW_TO);', 'graph::tests'],
  ['P1', G, 'Err(_) => Some("is not on disk: write it (and commit it) before the graph is registered".to_string()),', 'Err(_) => None,', 'graph::tests'],
  ['P2', G, 'Ok(m) if !m.is_file() => Some(', 'Ok(m) if false && !m.is_file() => Some(', 'graph::tests'],
  ['P3', G, '(Ok(r), Ok(p)) if p.starts_with(r) => None,', '(Ok(_), Ok(_)) => None,', 'graph::tests'],
  ['P4', G, 'fn schema_roots(g: &Schema) -> Vec<&crate::graph_register::Node> {\n    g.nodes.iter().filter(|n| !g.edges.iter().any(|e| e.to == n.id)).collect()', 'fn schema_roots(g: &Schema) -> Vec<&crate::graph_register::Node> {\n    g.nodes.iter().collect()', 'graph::tests'],
  ['P5', M, 'crate::graph::root_packets_here(&path).and_then(|()| crate::graph_register::register_graph_here(&path, now_ms()))', 'crate::graph_register::register_graph_here(&path, now_ms())', 'graph::tests'],
  ['m3', M, 'Ok(o) if o.code == 0 && o.stdout.trim() == "blob" => {}', 'Ok(_) => {}', 'a_pointer_naming_a_directory_committed_at_origin_main'],
];
const out = [];
for (const [id, file, from, to, filter] of mutants) {
  if (only && id !== only) continue;
  const f = path.join(dir, file);
  const orig = fs.readFileSync(f, 'utf8');
  const n = orig.split(from).length - 1;
  if (n !== 1) { out.push(`${id} BAD: pattern found ${n} times`); continue; }
  try {
    fs.writeFileSync(f, orig.replace(from, to));
    const r = spawnSync('cargo', ['test', '--bin', 'consonance', '--', filter], { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28, shell: false });
    const text = (r.stdout || '') + (r.stderr || '');
    const failed = (text.match(/^test (\S+) \.\.\. FAILED$/mg) || []).map(l => l.split(' ')[1]);
    const result = (text.match(/^test result: .*$/m) || ['(no result line)'])[0];
    let verdict;
    if (/could not compile/.test(text)) verdict = 'INVALID (does not compile)';
    else if (failed.length) verdict = `KILLED by ${failed.join(', ')}`;
    else verdict = `SURVIVED (${result})`;
    out.push(`${id} ${verdict}`);
  } finally {
    fs.writeFileSync(f, orig);
  }
  console.log(out[out.length - 1]);
}
const k = out.filter(l => / KILLED/.test(l)).length;
console.log(`\n${k} of ${out.length} killed`);
