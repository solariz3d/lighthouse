// D737 libfloor (C): one-edit mutants of main.rs's seat launch settings; each must turn a row red.
// usage: node mutate.js <main.rs> <cargo.sh> <outdir>
const fs = require('fs');
const { spawnSync } = require('child_process');
const [file, cargoSh, outdir] = process.argv.slice(2);
if (!file || !cargoSh || !outdir) { console.error('usage: node mutate.js <main.rs> <cargo.sh> <outdir>'); process.exit(2); }
const orig = fs.readFileSync(file, 'utf8');
const mutants = [
  ['M1 the switch ignored for housed seats', '    if !builder_floor_on_from(raw_config.unwrap_or("")) {\n        return None;\n    }\n    match pane_id {', '    match pane_id {'],
  ['M2 the librarian gets the chair\'s file', 'LIBRARIAN_SID => Some(("librarian-launch.settings.json", LIBRARIAN_LAUNCH_SETTINGS))', 'LIBRARIAN_SID => Some(("librarian-launch.settings.json", HOUSED_LAUNCH_SETTINGS))'],
  ['M3 the spawn never asks the housed rule', 'launch_settings(no_prompt, floor).or_else(|| housed_launch_settings(&pane_id, raw_config.as_deref())) {\n        match', 'launch_settings(no_prompt, floor) {\n        match'],
  ['M4 workflow-authoring hidden for every seat', 'r#""init":"user-invocable-only","security-review":"user-invocable-only""#', 'r#""init":"user-invocable-only","security-review":"user-invocable-only","workflow-authoring":"user-invocable-only""#'],
  ['M5 panes deny researcher', 'r#""Agent(claude)","Agent(critic)","Agent(general-purpose)","Agent(Plan)","Agent(statusline-setup)""#', 'r#""Agent(claude)","Agent(critic)","Agent(general-purpose)","Agent(researcher)","Agent(statusline-setup)""#'],
  ['M6 the librarian denies general-purpose', '"Agent(room-reader)","Agent(Plan)"', '"Agent(general-purpose)","Agent(Plan)"'],
  ['M7 the librarian keeps the synced skills', '"syncClaudeAiSkills":false,', ''],
];
const rows = [];
try {
  for (const [name, from, to] of mutants.slice(Number(process.env.FROM || 0))) {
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
}
fs.appendFileSync(`${outdir}/mutants.tsv`, rows.join('\n') + '\n');
