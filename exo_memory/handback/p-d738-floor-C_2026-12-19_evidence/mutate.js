// D738 floor (C): one-edit mutants of main.rs's tool denies (E's rule 6); each must turn a row red. main.rs is restored after.
// usage: node mutate.js <main.rs> <cargo.sh> <outdir>
const fs = require('fs');
const { spawnSync } = require('child_process');
const [file, cargoSh, outdir] = process.argv.slice(2);
if (!file || !cargoSh || !outdir) { console.error('usage: node mutate.js <main.rs> <cargo.sh> <outdir>'); process.exit(2); }
const orig = fs.readFileSync(file, 'utf8');
const mutants = [
  ['M1 the panes keep Workflow', 'concat!(r#""Workflow","#, tools_unused_by_every_seat!())', 'concat!(tools_unused_by_every_seat!())'],
  ['M2 the librarian denies Workflow', '"Agent(statusline-setup)","#,\n    tools_unused_by_every_seat!(),\n', '"Agent(statusline-setup)","#,\n    pane_tools_unused!(),\n'],
  ['M3 the chair and Harmonia deny the tools', 'artifact_and_synced_skills!(), "}}");', 'artifact_and_synced_skills!(), r#"},"permissions":{"deny":["#, tools_unused_by_every_seat!(), "]}}");'],
  ['M4 one name dropped (McpTaskCheck)', '"ExitWorktree","McpTaskCheck""#', '"ExitWorktree""#'],
  ['M5 the pane launch file loses the tool denies', '    ",",\n    pane_tools_unused!(),\n    r#"]},"skillListingBudgetFraction"', '    r#"]},"skillListingBudgetFraction"'],
  ['M6 WebFetch denied everywhere', '"SavePlugin","NotebookEdit",', '"SavePlugin","NotebookEdit","WebFetch",'],
];
const rows = [];
try {
  for (const [name, from, to] of mutants) {
    const n = orig.split(from).length - 1;
    if (n !== 1) throw new Error(`${name}: anchor found ${n} times, want 1`);
    fs.writeFileSync(file, orig.replace(from, to));
    const log = `${outdir}/${name.split(' ')[0]}.log`;
    const r = spawnSync('bash', [cargoSh, log, '--', 'seat_launch_floor_tests', 'one_settings_tests', 'floor_launch_tests', 'no_prompt_tests'], { windowsHide: true });
    const text = fs.readFileSync(log, 'utf8');
    const res = (text.match(/test result: .*/) || ['no result line (compile error?)'])[0];
    const failed = (text.match(/^test \S+ \.\.\. FAILED$/gm) || []).map(l => l.split(' ')[1]);
    rows.push(`${name}\trc=${r.status}\t${r.status === 0 ? 'SURVIVED' : 'killed'}\t${res}\t${failed.join(',')}`);
    console.log(rows[rows.length - 1]);
  }
} finally {
  fs.writeFileSync(file, orig);
  console.log('restored:', fs.readFileSync(file, 'utf8') === orig);
  fs.writeFileSync(`${outdir}/mutants.tsv`, rows.join('\n') + '\n');
}
