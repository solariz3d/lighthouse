// D737 E probe: first-request context (input + cache read + cache create, from the transcript's first assistant message.usage) for
// each arm, launched the way main.rs launches a seat: one --settings file, the floor's --disallowedTools where the arm names it,
// --dangerously-skip-permissions (spawn_claude_pane's skip_perms for chair-driven seats). Fresh cwd and transcript folder per arm,
// NO --setting-sources (the app passes none). Also the skills listing and agent listing bytes from the request blob where present,
// and whether --debug said the settings file did not load.
//   node probe.js <scratch root> <arms.json> <model>
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [ROOT, ARMS_FILE, MODEL] = process.argv.slice(2);
if (!ROOT || !ARMS_FILE || !MODEL) { console.error('usage: probe.js <root> <arms.json> <model>'); process.exit(2); }
const ARMS = JSON.parse(fs.readFileSync(ARMS_FILE, 'utf8'));
if (ARMS.length > 4) { console.error('the packet allows at most 4 claude -p calls'); process.exit(2); }
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^CLAUDECODE$|^CLAUDE_CODE_|^CONSONANCE_PANE$/.test(k)));
const projDir = (cwd) => path.join(os.homedir(), '.claude', 'projects', cwd.replace(/[:\\/.]/g, '-'));
fs.mkdirSync(ROOT, { recursive: true });
const runs = ARMS.map((arm, i) => {
  const cwd = path.join(ROOT, 'arm' + i); fs.rmSync(cwd, { recursive: true, force: true }); fs.mkdirSync(cwd); fs.rmSync(projDir(cwd), { recursive: true, force: true });
  const args = ['-p', 'Reply with the single word ok.', '--model', MODEL, '--debug'];
  if (arm.settings) { const f = path.join(ROOT, 'arm' + i + '.settings.json'); fs.writeFileSync(f, JSON.stringify(arm.settings)); args.push('--settings', f); }
  if (arm.disallowed) args.push('--disallowedTools', arm.disallowed);
  args.push('--dangerously-skip-permissions');
  const r = spawnSync('claude', args, { cwd, env, encoding: 'utf8', timeout: 240000 });
  fs.writeFileSync(path.join(ROOT, 'arm' + i + '.debug.txt'), (r.stdout || '') + '\n--- stderr ---\n' + (r.stderr || ''));
  return { arm, cwd, r, notLoaded: /did not load|Invalid settings|invalid settings/i.test((r.stdout || '') + (r.stderr || '')) };
});
spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},15000)']); // a transcript lands a few seconds after its process ends
const res = [];
for (const { arm, cwd, r, notLoaded } of runs) {
  let usage = null, skills = 0, agents = 0, skillNames = [], agentNames = [];
  const pd = projDir(cwd);
  for (const f of fs.existsSync(pd) ? fs.readdirSync(pd).filter((f) => f.endsWith('.jsonl')) : [])
    for (const l of fs.readFileSync(path.join(pd, f), 'utf8').split('\n')) {
      let v; try { v = JSON.parse(l); } catch { continue; }
      if (!usage && v.type === 'assistant' && v.message && v.message.usage) usage = v.message.usage;
      const blob = JSON.stringify(v);
      const s = blob.indexOf('The following skills are available');
      if (s >= 0) { const e = blob.indexOf('</system-reminder>', s); const t = blob.slice(s, e < 0 ? undefined : e); skills = Math.max(skills, Buffer.byteLength(t)); skillNames = [...t.matchAll(/\\n- ([a-z][\w:-]*)/g)].map((m) => m[1]); }
      const a = blob.indexOf('Available agent types');
      if (a >= 0) { const e = blob.indexOf('When you launch multiple agents', a); const t = blob.slice(a, e < 0 ? a + 20000 : e); agents = Math.max(agents, Buffer.byteLength(t)); agentNames = [...t.matchAll(/\\n- ([\w:-]+): /g)].map((m) => m[1]); }
    }
  const total = usage ? (usage.input_tokens || 0) + (usage.cache_read_input_tokens || 0) + (usage.cache_creation_input_tokens || 0) : null;
  res.push({ name: arm.name, settings: arm.settings || null, disallowed: arm.disallowed || null, rc: r.status, settingsLoaded: arm.settings ? !notLoaded : null, usage, total, skillsListingBytes: skills, skillNames, agentListingBytes: agents, agentNames });
  console.log(`${arm.name} | rc ${r.status} | file ${arm.settings ? (notLoaded ? 'DID NOT LOAD' : 'loaded') : '-'} | first request ${total} tokens | skills listing ${skills} B (${skillNames.length}) | agents ${agents} B (${agentNames.length})`);
}
fs.writeFileSync(path.join(ROOT, 'probe_result.json'), JSON.stringify(res, null, 1));
