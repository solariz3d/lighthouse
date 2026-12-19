// D738 floor (C): ONE claude -p call, E's ladder step 4 (the pane launch as main.rs gives it) with the settings file this branch
// lands, in a fresh cwd whose CLAUDE.md is L367's intake (core.md at ba6608355), as E's step 4. No other call.
// Reads: the first request's tokens (first assistant message.usage: input + cache read + cache create) and the init tool list,
// and says which denied names are still in it.
//   node probe.js <out dir> <core.md> <settings file> <mcp config> <E ladder_result.json>
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const [OUT, CORE, BSET, MCP, EREF] = process.argv.slice(2);
if (!OUT || !CORE || !BSET || !MCP || !EREF) { console.error('usage: probe.js <out> <core.md> <settings> <mcp.json> <E ladder_result.json>'); process.exit(2); }
for (const p of [CORE, BSET, MCP, EREF]) if (!fs.existsSync(p)) { console.error('missing: ' + p); process.exit(2); }
const settings = JSON.parse(fs.readFileSync(BSET, 'utf8'));
const deniedTools = (settings.permissions && settings.permissions.deny || []).filter((r) => !r.startsWith('Agent('));
if (deniedTools.length !== 14) { console.error('expected the 14 pane tool denies, found ' + deniedTools.length); process.exit(2); }
const MODEL = 'claude-opus-5-5', PROMPT = 'Reply with the single word ok.';
const args = ['-p', PROMPT, '--model', MODEL, '--settings', BSET, '--disallowedTools', 'Artifact', '--dangerously-skip-permissions',
  '--mcp-config', MCP, '--strict-mcp-config', '--output-format', 'stream-json', '--verbose'];
// main.rs's pane env, less CONSONANCE_* (a pane id there would make the hooks write a ready stamp for a live pane), as E's ladder.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^CLAUDECODE$|^CLAUDE_CODE_|^CONSONANCE_/.test(k)));
Object.assign(env, { TERM: 'xterm-256color', FORCE_COLOR: '1', CLAUDE_CODE_FORCE_SESSION_PERSIST: '1', CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN: '1' });
fs.mkdirSync(OUT, { recursive: true });
const cwd = path.join(OUT, 'step4c'); fs.rmSync(cwd, { recursive: true, force: true }); fs.mkdirSync(cwd);
fs.writeFileSync(path.join(cwd, 'CLAUDE.md'), fs.readFileSync(CORE));
fs.writeFileSync(path.join(OUT, 'args.json'), JSON.stringify(args, null, 1));
const r = spawnSync('claude', args, { cwd, env, encoding: 'utf8', timeout: 240000, windowsHide: true });
if (r.error) { console.error('spawn failed: ' + r.error.message); process.exit(1); }
fs.writeFileSync(path.join(OUT, 'stdout.jsonl'), r.stdout || ''); fs.writeFileSync(path.join(OUT, 'stderr.txt'), r.stderr || '');
let usage = null, init = null;
for (const l of (r.stdout || '').split('\n')) {
  let v; try { v = JSON.parse(l); } catch { continue; }
  if (v.type === 'system' && v.subtype === 'init' && !init) init = v;
  if (v.type === 'assistant' && v.message && v.message.usage && !usage) usage = v.message.usage;
}
if (!init || !usage) { console.error(`rc ${r.status}: no init or no usage in stdout (see ${OUT})`); process.exit(1); }
const total = (usage.input_tokens || 0) + (usage.cache_read_input_tokens || 0) + (usage.cache_creation_input_tokens || 0);
const ref = JSON.parse(fs.readFileSync(EREF, 'utf8'))[3];
const stayed = deniedTools.filter((t) => init.tools.includes(t));
const wasThere = deniedTools.filter((t) => ref.init.tools.includes(t));
const res = { rc: r.status, model: init.model, total, usage, tools: init.tools, mcp: (init.mcp_servers || []).map((m) => m.name + ':' + m.status),
  agents: init.agents, skills: init.skills, deniedTools, stayed, wasThereInE: wasThere, eStep4Total: ref.total, eStep4Tools: ref.init.tools.length };
fs.writeFileSync(path.join(OUT, 'probe_result.json'), JSON.stringify(res, null, 1));
console.log(`rc ${r.status} | model ${init.model} | first request ${total} tokens (E step 4: ${ref.total}) | tools ${init.tools.length} (E step 4: ${ref.init.tools.length}) | mcp ${res.mcp.join(',')}`);
console.log(`denied by bare name: ${deniedTools.length}; in E's step-4 list: ${wasThere.length}; still in this list: ${stayed.length}${stayed.length ? ' -> ' + stayed.join(' ') : ''}`);
console.log(`agents ${(init.agents || []).length}: ${(init.agents || []).join(' ')}`);
