// D688 Amended 11:4x live check: feed PreToolUse Write payloads to the INSTALLED tier gate and print its decision per case.
'use strict';
const { spawnSync } = require('child_process');
const os = require('os');
const path = require('path');
const hook = path.join(os.homedir(), '.claude', 'shell', 'hooks', 'tier-gate.js');
const file = 'C:\\Users\\nname\\Desktop\\lighthouse\\exo_memory\\loop\\packet_livecheck_d688b_2026-12-02.md';
const JUST = 'TIER: just do it — seen at once: yes; cheap to undo: yes';
const PROVE = 'TIER: prove it (release) — seen at once: no; cheap to undo: no';
const cases = [
  ['under-tiered: just do it editing src/export/', `# Packet: the dot\n\n${JUST}\n\n- edit src/export/trackfiles.js so the dot is drawn\n`, 'deny'],
  ['just do it, a cited path only', `# Packet: the dot\n\n${JUST}\n\n- the size comes from src/export/trackfiles.js:179\n- draw the dot in ui/overlay.js\n`, 'allow'],
  ['under-tiered, with the Amended override', `# Packet: the dot\n\n${JUST}\n\n- edit src/export/trackfiles.js so the dot is drawn\n\n## Amended 12:10\nTOUCHES: src/export/ — seen at once: the dot shows on his stream; cheap to undo: one line, reverted by a commit\n`, 'allow'],
  ['release without its review', `# Packet: release 0.4.44\n\n${PROVE}\n\n- build and publish\n`, 'deny'],
  ['release with its review', `# Packet: release 0.4.44\n\n${PROVE}\n\nREVIEW: exo_memory/handback/p-review-B_2026-12-02.md — the just-do-it and check-it diffs since 0.4.43\n\n- build and publish\n`, 'allow'],
];
let ok = 0;
for (const [name, content, want] of cases) {
  const payload = JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: file, content }, cwd: 'C:\\Users\\nname\\Desktop\\lighthouse' });
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [hook], { input: payload, encoding: 'utf8', timeout: 15000, windowsHide: true });
  let got = 'allow', why = '';
  try { const o = JSON.parse(r.stdout || '{}'); const h = o.hookSpecificOutput || {}; if (h.permissionDecision) got = h.permissionDecision; why = (h.permissionDecisionReason || '').split('\n')[0]; } catch (e) { got = 'unparsed: ' + String(r.stdout).slice(0, 80); }
  if (got === want) ok++;
  console.log(`${got === want ? 'ok  ' : 'FAIL'} ${name}: ${got} (want ${want}), exit ${r.status}, ${Date.now() - t0} ms${why ? '\n     ' + why.slice(0, 200) : ''}`);
}
console.log(`${ok} of ${cases.length} as wanted`);
