// D737 E, the chair's ladder (15:10Z order): 4 claude -p calls from L367's small-arm flags up to a pane's launch, one layer a step.
// Each step: fresh cwd whose CLAUDE.md is L367's intake (core.md at ba6608355), the same one-line prompt, model claude-opus-5-5.
// First-request tokens come from the stream-json stdout's first assistant message.usage (the control keeps --no-session-persistence,
// so it may leave no transcript); where a transcript exists, shape.js splits the request into parts.
//   node ladder.js <scratch root> <core.md path> <lighthouse checkout> <mcp config for E> <builder settings file>
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const { shape } = require('./shape.js');
const [ROOT, CORE, LH, MCP, BSET] = process.argv.slice(2);
if (!ROOT || !CORE || !LH || !MCP || !BSET) { console.error('usage: ladder.js <root> <core.md> <lighthouse> <mcp.json> <builder settings>'); process.exit(2); }
for (const p of [CORE, LH, MCP, BSET]) if (!fs.existsSync(p)) { console.error('missing: ' + p); process.exit(2); }
const MODEL = 'claude-opus-5-5', PROMPT = 'Reply with the single word ok.';
const SEALED = '{"permissions":{"deny":["Read(C:/Consonance/sealed/**)","Read(//c/Consonance/sealed/**)","Grep(C:/Consonance/sealed/**)","Glob(C:/Consonance/sealed/**)"]}}';
const OUT = ['--output-format', 'stream-json', '--verbose'];
const control = (allowed, disallowed, mcp) => ['-p', PROMPT, '--model', MODEL, '--setting-sources', 'project,local', ...mcp, '--add-dir', LH,
  '--allowedTools', ...allowed, '--disallowedTools', ...disallowed, '--settings', SEALED, ...OUT, '--no-session-persistence'];
const RO = ['Read', 'Grep', 'Glob'], BUILDER = ['Bash', 'PowerShell', 'Edit', 'Write'];
const STEPS = [
  { name: '1 control: run_small.sh flags', args: control(RO, [...BUILDER, 'NotebookEdit', 'WebFetch', 'WebSearch', 'Agent', 'Skill', 'Workflow'], ['--strict-mcp-config']) },
  { name: '2 + builder tools (Bash, PowerShell, Edit, Write)', args: control([...RO, ...BUILDER], ['NotebookEdit', 'WebFetch', 'WebSearch', 'Agent', 'Skill', 'Workflow'], ['--strict-mcp-config']) },
  { name: '3 + consonance MCP (E mount, as main.rs passes it)', args: control([...RO, ...BUILDER], ['NotebookEdit', 'WebFetch', 'WebSearch', 'Agent', 'Skill', 'Workflow'], ['--mcp-config', MCP, '--strict-mcp-config']) },
  // main.rs spawn_claude_pane order: --model, one --settings, --disallowedTools Artifact, --dangerously-skip-permissions, --mcp-config + strict.
  { name: '4 + user settings and hooks: the pane launch as main.rs gives it', args: ['-p', PROMPT, '--model', MODEL, '--settings', BSET, '--disallowedTools', 'Artifact', '--dangerously-skip-permissions', '--mcp-config', MCP, '--strict-mcp-config', ...OUT] },
];
if (STEPS.length > 4) { console.error('the order allows 4 calls'); process.exit(2); }
// main.rs's pane env, less CONSONANCE_* (a pane id there would make the hooks write a ready stamp for a live pane).
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^CLAUDECODE$|^CLAUDE_CODE_|^CONSONANCE_/.test(k)));
Object.assign(env, { TERM: 'xterm-256color', FORCE_COLOR: '1', CLAUDE_CODE_FORCE_SESSION_PERSIST: '1', CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN: '1' });
const projDir = (cwd) => path.join(os.homedir(), '.claude', 'projects', cwd.replace(/[:\\/.]/g, '-'));
fs.mkdirSync(ROOT, { recursive: true });
const core = fs.readFileSync(CORE);
const runs = STEPS.map((s, i) => {
  const cwd = path.join(ROOT, 'step' + (i + 1)); fs.rmSync(cwd, { recursive: true, force: true }); fs.mkdirSync(cwd);
  fs.rmSync(projDir(cwd), { recursive: true, force: true }); fs.writeFileSync(path.join(cwd, 'CLAUDE.md'), core);
  const t0 = Date.now(); const r = spawnSync('claude', s.args, { cwd, env, encoding: 'utf8', timeout: 240000 });
  fs.writeFileSync(path.join(ROOT, 'step' + (i + 1) + '.stdout.jsonl'), r.stdout || ''); fs.writeFileSync(path.join(ROOT, 'step' + (i + 1) + '.stderr.txt'), r.stderr || '');
  fs.writeFileSync(path.join(ROOT, 'step' + (i + 1) + '.args.json'), JSON.stringify(s.args, null, 1));
  return { s, cwd, r, ms: Date.now() - t0 };
});
spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},15000)']); // a transcript lands a few seconds after its process ends
const res = runs.map(({ s, cwd, r, ms }) => {
  let usage = null, init = null;
  for (const l of (r.stdout || '').split('\n')) {
    let v; try { v = JSON.parse(l); } catch { continue; }
    if (v.type === 'system' && v.subtype === 'init' && !init) init = { tools: v.tools, mcp: (v.mcp_servers || []).map((m) => m.name + ':' + m.status), agents: v.agents, skills: v.skills, plugins: v.plugins, model: v.model };
    if (v.type === 'assistant' && v.message && v.message.usage && !usage) usage = v.message.usage;
  }
  const total = usage ? (usage.input_tokens || 0) + (usage.cache_read_input_tokens || 0) + (usage.cache_creation_input_tokens || 0) : null;
  const sh = shape(projDir(cwd));
  console.log(`${s.name} | rc ${r.status} | ${Math.round(ms / 1000)} s | first request ${total} tokens | model ${init && init.model} | tools ${init ? init.tools.length : '?'} | mcp ${init ? init.mcp.join(',') || '-' : '?'} | transcript ${sh.error || 'yes, ' + sh.total}`);
  return { name: s.name, rc: r.status, ms, usage, total, init, shape: sh };
});
fs.writeFileSync(path.join(ROOT, 'ladder_result.json'), JSON.stringify(res, null, 1));
