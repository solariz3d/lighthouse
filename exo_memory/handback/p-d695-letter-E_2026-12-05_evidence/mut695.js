// mut695.js (pane E, D695; LOCAL): hand mutants of send-gate.js's D695 exception. Each is applied in place, the test file is run, the original is
// restored. Reports applied / caught / NOT APPLIED. node mut695.js <worktree>
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const wt = process.argv[2];
const F = path.join(wt, 'consonance/hooks/send-gate.js');
const T = path.join(wt, 'consonance/hooks/send-gate.test.js');
const orig = fs.readFileSync(F, 'utf8');
const M = [
  ['sender: either id alone is enough', "if (payload.session_id !== LIBRARIAN_SID || String(env.CONSONANCE_PANE || '').trim() !== LIBRARIAN_SID) return null;", "if (payload.session_id !== LIBRARIAN_SID && String(env.CONSONANCE_PANE || '').trim() !== LIBRARIAN_SID) return null;"],
  ['sender: session id not checked', "if (payload.session_id !== LIBRARIAN_SID || String(", "if (String("],
  ['sender: seat env not checked', " || String(env.CONSONANCE_PANE || '').trim() !== LIBRARIAN_SID) return null;", ") return null;"],
  ['private in the message passes', "if (/private/i.test(m) || (typeof summary", "if ((typeof summary"],
  ['private in the summary passes', " || (typeof summary === 'string' && /private/i.test(summary))", ''],
  ['an ambiguous name is accepted', " && !entries.some((o) => o.sessionId !== THIRD_PLACE_SID && o.name === e.name)", ''],
  ['any registry entry counts as the Third Place', "entries.filter((e) => e.sessionId === THIRD_PLACE_SID)", 'entries.filter((e) => e)'],
  ['extra input fields pass', "if (extra.length) return", 'if (false) return'],
  ['the length cap is lifted', 'const POINTER_MAX = 280;', 'const POINTER_MAX = 28000;'],
  ['more than one line passes', "if (/[\\r\\n]/.test(m)) return", 'if (false) return'],
  ['a path outside third_place passes', "if (roots.some((p) => !/^exo_memory[\\\\/]third_place[\\\\/][^\\\\/]/i.test(p))) return", 'if (false) return'],
  ['.. passes', "if (/(^|[\\\\/])\\.\\.([\\\\/]|$)/.test(m)) return", 'if (false) return'],
  ['no path at all passes', "if (!roots.length) return", 'if (false) return'],
  ['a non-string message passes', "if (typeof message !== 'string') return { ok: false, why: 'the message is not text' };", "if (typeof message !== 'string') return { ok: true, why: 'x' };"],
  ['an unreadable registry allows', "try { addrs = thirdPlaceAddresses(registryEntries(sessionsDir(env))); } catch (_) { return null; }", "try { addrs = thirdPlaceAddresses(registryEntries(sessionsDir(env))); } catch (_) { return { decision: 'allow', why: 'x' }; }"],
  ['a non-Third-Place to from the librarian is allowed', "if (!addrs.some((a) => to === a.name || to === a.uds)) return null;", "if (!addrs.some((a) => to === a.name || to === a.uds)) return { decision: 'allow', why: 'x' };"],
  ['the exception replaces the old rule for the librarian', "if (!addrs.some((a) => to === a.name || to === a.uds)) return null;", "if (!addrs.some((a) => to === a.name || to === a.uds)) return { decision: 'deny', why: 'x' };"],
  ['the uds form is not accepted', "to === a.name || to === a.uds", 'to === a.name'],
  ['a non-local pipe is accepted', "LOCAL_PIPE.test(e.messagingSocketPath)", 'true'],
  ['key files are read too', "if (!/^\\d+\\.json$/.test(f)) continue;", "if (!/^\\d+\\./.test(f)) continue;"],
  ['--third-place prints every entry', "const tp = entries.filter((e) => e.sessionId === THIRD_PLACE_SID).sort(", 'const tp = entries.filter((e) => e).sort('],
  ['the wrong librarian id', "const LIBRARIAN_SID = '0c0c0c0b-0000-4000-8000-00000000115b';", "const LIBRARIAN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';"],
];
let applied = 0, caught = 0, na = 0;
const lines = [];
try {
  for (const [what, a, b] of M) {
    if (orig.split(a).length !== 2) { na++; lines.push(`NOT APPLIED  ${what}`); continue; }
    fs.writeFileSync(F, orig.replace(a, b));
    applied++;
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', T], { encoding: 'utf8', cwd: wt });
    const fail = /# fail (\d+)/.exec(r.stdout || '');
    const n = fail ? Number(fail[1]) : -1;
    if (n !== 0) caught++;
    lines.push(`${n !== 0 ? 'caught  ' : 'SURVIVED'}     ${what} (fail ${n})`);
  }
} finally { fs.writeFileSync(F, orig); }
console.log(lines.join('\n'));
console.log(`applied ${applied} / caught ${caught} / NOT APPLIED ${na}`);
