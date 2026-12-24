'use strict';
// bench-cue.js: a new script in a scratch folder is answered with the benches nearest to it, once per folder and session. Each row but two runs the
// hook as Claude Code does: a child process with the PostToolUse payload on stdin. The scratch root and the data folder are temporary ones.
const { test } = require('node:test');
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'bench-cue.js');
const REPO = path.resolve(__dirname, '..', '..');
const SHOOT = '// the yard from named eyes, by day and by night, in one opening\nimport fs from "fs";\n';

// The system's own temp folder: js-suite.js gives each file one under the scratch root, where nothing is outside it.
function withWorld(fn) {
  const base = fs.mkdtempSync(path.join(process.env.CONSONANCE_OS_TMP || os.tmpdir(), 'bench-cue-')), w = { base, root: path.join(base, 'scratch'), data: path.join(base, 'data') };
  fs.mkdirSync(w.root); fs.mkdirSync(w.data);
  try { return fn(w); } finally { fs.rmSync(base, { recursive: true, force: true }); }
}
function run(w, payload, { hook = HOOK, env = {} } = {}) {
  const e = { ...process.env, CONSONANCE_SCRATCH: w.root, CONSONANCE_DATA: w.data, CONSONANCE_DREAM: '', ...env };
  const input = typeof payload === 'string' ? payload : JSON.stringify({ session_id: 's1', hook_event_name: 'PostToolUse', cwd: w.root, ...payload });
  const r = spawnSync(process.execPath, [hook], { input, env: e, encoding: 'utf8', timeout: 20000 });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(r.stderr, '');
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
}
const put = (w, rel, text = SHOOT) => { const f = path.join(w.root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return f; };
/** The payload of a Write that has just run; the reply's fields are those Claude Code keeps in its transcripts. */
const wrote = (file, type = 'create') => ({ tool_name: 'Write', tool_input: { file_path: file, content: SHOOT }, tool_response: { type, filePath: file, content: SHOOT, structuredPatch: [], originalFile: type === 'create' ? null : 'old', userModified: false } });
const shell = (command, tool_name = 'Bash') => ({ tool_name, tool_input: { command }, tool_response: { stdout: '', stderr: '', interrupted: false, isImage: false }, duration_ms: 50 });
const rows = (w) => { try { return fs.readFileSync(path.join(w.data, 'bench-cue.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)); } catch { return []; } };

test('a new shoot.mjs in a scratch folder is answered with one line naming world/map-stills; the same folder again is silence, another session is not', () => withWorld((w) => {
  const note = run(w, wrote(put(w, 'yard/shoot.mjs')));
  assert.strictEqual(note.hookEventName, 'PostToolUse');
  assert.match(note.additionalContext, /shoot\.mjs.*world\/map-stills/);
  assert.ok(!note.additionalContext.includes('\n'), 'one line');
  assert.strictEqual(run(w, wrote(put(w, 'yard/shoot2.mjs'))), null);
  assert.ok(run(w, { ...wrote(put(w, 'yard/shoot3.mjs')), session_id: 's2' }));
  assert.ok(run(w, wrote(put(w, 'other/shoot.mjs'))), 'another folder');
  assert.deepStrictEqual(rows(w).map((r) => r.session), ['s1', 's2', 's1']);
}));

test('a script no bench answers is told to make the bench', () => withWorld((w) => {
  assert.match(run(w, wrote(put(w, 'a/zorble.py', 'x = 1\n'))).additionalContext, /none fits.*make the bench/i);
}));

test('silence: an overwrite, another kind of file, a file in a git worktree, a file outside the scratch root, the dream', () => withWorld((w) => {
  assert.strictEqual(run(w, wrote(put(w, 'a/shoot.mjs'), 'update')), null);
  assert.strictEqual(run(w, wrote(put(w, 'a/notes.md'))), null);
  put(w, 'tree/.git', 'gitdir: elsewhere');
  assert.strictEqual(run(w, wrote(put(w, 'tree/tools/deep/shoot.mjs'))), null);
  const out = path.join(w.base, 'shoot.mjs'); fs.writeFileSync(out, SHOOT);
  assert.strictEqual(run(w, wrote(out)), null);
  assert.strictEqual(run(w, wrote(put(w, 'a/shoot.mjs')), { env: { CONSONANCE_DREAM: '1' } }), null);
  assert.deepStrictEqual(rows(w), []);
}));

test('the shells: a heredoc after cd, a path in a variable, and Set-Content each cue; a copy and a read do not', () => withWorld((w) => {
  for (const d of ['a', 'b', 'c', 'd']) put(w, d + '/shoot.mjs');
  assert.strictEqual(run(w, shell(`cp x.mjs ${w.root}/a/shoot.mjs; node ${w.root}/a/shoot.mjs > ${w.root}/a/log.txt`)), null);
  assert.match(run(w, shell("cd a && cat > shoot.mjs <<'E'\nconst f = (x) => x > 1;\nE\nnode shoot.mjs")).additionalContext, /map-stills/);
  assert.match(run(w, shell(`D="${w.root.replace(/\\/g, '/')}/b"; cat > "$D/shoot.mjs" <<E\nx\nE`)).additionalContext, /map-stills/);
  assert.match(run(w, shell(`$d = '${w.root}'\n@'\nx\n'@ | Set-Content -Encoding utf8 -Path "$d\\c\\shoot.mjs"`, 'PowerShell')).additionalContext, /map-stills/);
  assert.strictEqual(run(w, shell(`cat > notes.txt <<'E'\ncat > ${w.root}/d/shoot.mjs\nE`)), null, 'text inside a heredoc is not a command');
}));

test('a file a shell command wrote is new only when it was born while the command ran', () => withWorld((w) => {
  const { born } = require(HOOK), f = put(w, 'a/shoot.mjs'), at = fs.statSync(f).birthtimeMs;
  assert.strictEqual(born(f, { duration_ms: 50 }, at + 100), true);
  assert.strictEqual(born(f, { duration_ms: 50 }, at + 60000), false);
  assert.strictEqual(born(f, { duration_ms: 90000 }, at + 60000), true);
  assert.strictEqual(born(path.join(w.root, 'gone.mjs'), {}, at), false);
}));

test('the scratch root is the helper\'s, and also the folder of its conventional name on the file\'s own drive, for a machine that names no scratch_dir', () => withWorld((w) => {
  const { rootFor } = require(HOOK), { DEFAULT_DRIVE_DIR } = require('../tools/scratch.js'), top = path.join(path.parse(w.root).root, DEFAULT_DRIVE_DIR);
  assert.strictEqual(rootFor(path.join(w.root, 'a', 'x.mjs'), w.root), w.root);
  assert.strictEqual(rootFor(path.join(top, 'a', 'x.mjs'), w.root), top);
  assert.strictEqual(rootFor(path.join(w.base, 'x.mjs'), w.root), null);
  assert.strictEqual(rootFor(top + '-other' + path.sep + 'x.mjs', w.root), null);
}));

test('installed away from the repository, it finds the shelf through room_path; with no shelf it is silent and leaves a row', () => withWorld((w) => {
  const hooks = path.join(w.base, 'shell', 'hooks'), tools = path.join(w.base, 'shell', 'tools'), home = path.join(w.base, 'home');
  for (const d of [hooks, tools, home]) fs.mkdirSync(d, { recursive: true });
  const hook = path.join(hooks, 'bench-cue.js');
  fs.copyFileSync(HOOK, hook);
  fs.copyFileSync(path.join(REPO, 'dev', 'shell', 'lib', 'here.js'), path.join(hooks, 'here.js'));
  fs.copyFileSync(path.join(REPO, 'consonance', 'tools', 'scratch.js'), path.join(tools, 'scratch.js'));
  const env = { USERPROFILE: home, HOME: home };
  assert.strictEqual(run(w, wrote(put(w, 'a/shoot.mjs')), { hook, env }), null);
  assert.match(rows(w)[0].fault, /bench\.js/);
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ room_path: path.join(REPO, 'exo_memory', 'BOOT.md') }));
  assert.match(run(w, wrote(put(w, 'a/shoot.mjs')), { hook, env }).additionalContext, /world\/map-stills/);
}));

test('input that is not JSON, and a Write reply that does not say created or updated, are silence with a row each', () => withWorld((w) => {
  assert.strictEqual(run(w, '{not json'), null);
  assert.strictEqual(run(w, { ...wrote(put(w, 'a/shoot.mjs')), tool_response: { success: true } }), null);
  assert.deepStrictEqual(rows(w).map((r) => typeof r.fault), ['string', 'string']);
}));
