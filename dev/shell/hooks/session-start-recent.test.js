// session-start-recent.test.js - the start lists sessions, not turns, and is never blocked by the shared settings file.
// Run: node --test dev/shell/hooks/session-start-recent.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'session-start.js'), LIBS = path.join(__dirname, '..', 'lib');

/** One start in a made-up home; `stops` are [session, minutes ago] turn-ends in its folder, `here` is the shared file: true, false or its text. */
function start(stops, { here = true, source = 'startup', dream = false, config } = {}) {
  const home = require('../../../consonance/tools/scratch.js').mkdtemp('ss-recent-'), shell = path.join(home, 'shell'), cwd = path.join(home, 'work');
  const put = (f, text) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  const at = (m) => new Date(Date.now() - m * 6e4).toISOString(), times = stops.map(([, m]) => at(m));
  try {
    for (const [from, to] of [[HOOK, 'hooks/session-start.js'], [path.join(LIBS, 'fresh-guard.js'), 'lib/fresh-guard.js']]) put(path.join(shell, to), fs.readFileSync(from));
    if (here) put(path.join(shell, 'lib', 'here.js'), here === true ? fs.readFileSync(path.join(LIBS, 'here.js')) : here);
    put(path.join(shell, 'event_log.jsonl'), stops.map(([session_id], i) => JSON.stringify({ type: 'session_stop', cwd, session_id, timestamp: times[i] })).join('\n') + '\n');
    if (config) put(path.join(home, '.consonance.json'), JSON.stringify(config(home)));
    if (dream) put(path.join(home, dream, 'main', 'dreams', 'a.md'), 'a dream\n');
    const env = { ...process.env, USERPROFILE: home, HOME: home, CONSONANCE_SHELL_DIR: shell };
    for (const k of ['CONSONANCE_DREAM', 'CLAUDE_OVERSEER_RUN', 'CONSONANCE_DATA']) delete env[k];
    const r = spawnSync(process.execPath, [path.join(shell, 'hooks', 'session-start.js')], { input: JSON.stringify({ cwd, source, session_id: 'now' }), encoding: 'utf8', env, cwd: home });
    assert.strictEqual(r.status, 0, r.stderr);
    const text = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
    return { text, times, listed: (text.split('## Recent sessions in ')[1] || '').split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2)) };
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
}

test('three turns of one session are one recent session, at its last turn', () => {
  const s = start([['A', 3], ['A', 2], ['A', 1]], { source: 'compact' });
  assert.deepStrictEqual(s.listed, [s.times[2]]);
});

test('the three newest sessions are listed, newest first, however many turns each had', () => {
  const s = start([['old', 90], ['A', 60], ['A', 50], ['B', 40], ['A', 30], ['C', 20], ['C', 10]]);
  assert.deepStrictEqual(s.listed, [s.times[6], s.times[4], s.times[3]]);
});

test('turns with no session id cannot be told apart from sessions, so each stays', () => {
  const s = start([[null, 3], [null, 2]]);
  assert.strictEqual(s.listed.length, 2);
});

test('the dreams of the dark are read from the folder the settings name, else the app\'s default', () => {
  assert.match(start([['A', 60]], { dream: 'claude-instances' }).text, /1 dream landed: main\/dreams\/a\.md/);
  assert.match(start([['A', 60]], { dream: 'inst', config: (h) => ({ instances_dir: path.join(h, 'inst') }) }).text, /1 dream landed: main\/dreams\/a\.md/);
});

test('a shared file that is missing or broken never blocks the start: the rest still comes out', () => {
  for (const here of [false, 'throw new Error("broken");', 'not javascript (']) {
    const s = start([['A', 60]], { here, dream: 'claude-instances' });
    assert.strictEqual(s.listed.length, 1, String(here));
  }
});
