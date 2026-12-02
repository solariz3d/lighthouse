/* Tests for sessionstart-pinned.js (D689, exo_memory/loop/packet_room_pinned_carry_2026-12-02.md): a seat's own pinned file, injected word for word
 * after a compaction and at a resume, cut with a line over 2,000 bytes, and nothing (never a blocked start) when the file is missing or unreadable.
 *
 * Every row runs the hook as Claude Code does: a SessionStart payload on stdin, the output read from stdout. The seat is the pane's own folder
 * directly under the instances folder (~/.consonance.json instances_dir), the room is ~/.consonance.json room_path two levels up.
 *
 * Run: node --test consonance/hooks/sessionstart-pinned.test.js
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const HOOK = path.join(__dirname, 'sessionstart-pinned.js');
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p);
const CLEAN = (env) => { const e = { ...process.env }; for (const k of Object.keys(e)) if (/^(CONSONANCE_|CLAUDE_OVERSEER)/.test(k)) delete e[k]; return { ...e, ...env }; };

/** A room (exo_memory/BOOT.md, exo_memory/pinned/), an instances folder with the seat's own folder, a data folder, and a home whose
 * ~/.consonance.json names all three. `pinned` is the seat file's content (a Buffer or string), or null for no file. */
function world({ seat = 'librarian', pinned = null } = {}) {
  const root = tmp('pinned-');
  const repo = path.join(root, 'repo'), inst = path.join(root, 'instances'), data = path.join(root, 'data'), home = path.join(root, 'home');
  for (const d of [path.join(repo, 'exo_memory', 'pinned'), path.join(inst, seat), data, home]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(repo, 'exo_memory', 'BOOT.md'), 'room\n');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ room_path: path.join(repo, 'exo_memory', 'BOOT.md'), instances_dir: inst, data_dir: data }));
  const file = path.join(repo, 'exo_memory', 'pinned', `${seat}.md`);
  if (pinned !== null) fs.writeFileSync(file, pinned);
  return { root, repo, inst, data, home, file, cwd: path.join(inst, seat) };
}
function run(w, payload, env = {}) {
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', timeout: 15000, windowsHide: true,
    env: CLEAN({ USERPROFILE: w.home, HOME: w.home, ...env }) });
  const ctx = r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : null;
  return { status: r.status, stdout: r.stdout, ctx };
}
const ledger = (w) => { try { return fs.readFileSync(path.join(w.data, 'sessionstart-pinned.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)); } catch (_) { return []; } };

// A seat's carry as the librarian's will be: several lines, a non-ASCII character, CRLF line ends, no newline at the end.
const CARRY = '# pinned: librarian\r\n- the falsifier: **If it is again an inventory or an audit, this letter did nothing as text.**\r\n- TIER: prove it (a gate) — seen at once: no\r\n- today: exo_memory/librarian/2026-12-02.md';

test('after a compact start, the seat file\'s exact bytes are in the injected context', () => {
  const w = world({ pinned: CARRY });
  const r = run(w, { hook_event_name: 'SessionStart', source: 'compact', cwd: w.cwd, session_id: 's1' });
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx, 'something was injected');
  assert.ok(r.ctx.includes(CARRY), 'the whole file, byte for byte, CRLF and the dash included');
  assert.ok(Buffer.from(r.ctx, 'utf8').includes(fs.readFileSync(w.file)), 'the file\'s bytes appear unchanged in the context\'s bytes');
  assert.ok(!/cut/i.test(r.ctx.replace(CARRY, '')), 'a file under the cap carries no cut line');
  assert.ok(r.ctx.includes('exo_memory/pinned/librarian.md'), 'the injection names the file it carries');
});

test('at a resume the seat file is injected too, and at a startup it is not (the intake carries a start)', () => {
  const w = world({ pinned: CARRY });
  assert.ok(run(w, { source: 'resume', cwd: w.cwd }).ctx.includes(CARRY), 'resume');
  const s = run(w, { source: 'startup', cwd: w.cwd });
  assert.strictEqual(s.status, 0);
  assert.strictEqual(s.stdout, '', 'startup: nothing on stdout');
});

test('a file over 2,000 bytes is injected up to the cap with a line saying it was cut, never dropped', () => {
  // 1,999 ASCII bytes and then a 3-byte character straddling the cap: the cut must not split it.
  const head = 'a'.repeat(1999), body = head + '—' + 'tail that is past the cap\n'.repeat(40);
  const w = world({ pinned: body });
  const size = Buffer.byteLength(body);
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.ok(r.ctx.includes(head), 'the first 1,999 bytes are there');
  assert.ok(!r.ctx.includes('tail that is past the cap'), 'nothing past the cap');
  assert.ok(!r.ctx.includes('�'), 'no character is split at the cut');
  const cut = r.ctx.split('\n').find((l) => /\bcut\b/i.test(l));
  assert.ok(cut, 'a line says it was cut');
  assert.ok(cut.includes(String(size)) || cut.includes(size.toLocaleString('en-US')), `the cut line gives the file's size (${size}): ${cut}`);
  assert.ok(cut.includes('exo_memory/pinned/librarian.md'), 'the cut line names the file to open for the rest');
  assert.ok(ledger(w).some((x) => x.event === 'emitted' && x.cut === true), 'the ledger records the cut');
});

test('a file of exactly 2,000 bytes is whole and carries no cut line', () => {
  const body = 'b'.repeat(2000);
  const w = world({ pinned: body });
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.ok(r.ctx.includes(body));
  assert.ok(!/\bcut\b/i.test(r.ctx));
  assert.deepStrictEqual(ledger(w).filter((x) => x.event === 'emitted').map((x) => [x.bytes, x.cut]), [[2000, false]], 'the ledger records it whole, not cut');
});

test('a missing file injects nothing and the start goes on', () => {
  const w = world({ pinned: null });
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '', 'nothing on stdout');
  assert.ok(ledger(w).some((x) => x.event === 'none' && x.seat === 'librarian'), 'a ledger row says there was no file');
});

test('an unreadable file does not block: nothing injected, exit 0, the error in the ledger', () => {
  const w = world({ pinned: null });
  fs.mkdirSync(w.file);   // a folder where the file should be: every read of it fails
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
  assert.ok(ledger(w).some((x) => x.event === 'error'), 'the error is recorded');
});

test('a payload that is not JSON, or a cwd that is not a seat, injects nothing and exits 0', () => {
  const w = world({ pinned: CARRY });
  for (const p of ['not json', '', JSON.stringify({ source: 'compact' }), JSON.stringify({ source: 'compact', cwd: w.repo }),
    JSON.stringify({ source: 'compact', cwd: path.join(w.repo, 'exo_memory', 'librarian') })]) {
    const r = run(w, p);
    assert.strictEqual(r.status, 0, p);
    assert.strictEqual(r.stdout, '', `nothing injected for ${p.slice(0, 60)}`);
  }
});

test('each seat gets its own file only', () => {
  const w = world({ seat: 'sibling-0845a868', pinned: 'C carry' });
  fs.writeFileSync(path.join(w.repo, 'exo_memory', 'pinned', 'librarian.md'), 'the librarian\'s carry');
  const r = run(w, { source: 'compact', cwd: w.cwd });
  assert.ok(r.ctx.includes('C carry'));
  assert.ok(!r.ctx.includes('the librarian\'s carry'));
  assert.ok(r.ctx.includes('exo_memory/pinned/sibling-0845a868.md'));
});

test('a fresh pane, an overseer run and a dreaming instance get nothing', () => {
  const w = world({ seat: 'fresh-0c607a8e', pinned: CARRY });
  assert.strictEqual(run(w, { source: 'compact', cwd: w.cwd }).stdout, '', 'fresh pane');
  const v = world({ pinned: CARRY });
  assert.strictEqual(run(v, { source: 'compact', cwd: v.cwd }, { CLAUDE_OVERSEER_RUN: '1' }).stdout, '', 'overseer run');
  assert.strictEqual(run(v, { source: 'compact', cwd: v.cwd }, { CONSONANCE_DREAM: '1' }).stdout, '', 'dream');
});

test('the seeded librarian file in the repo is within the cap', () => {
  const f = path.join(__dirname, '..', '..', 'exo_memory', 'pinned', 'librarian.md');
  const n = fs.statSync(f).size;
  assert.ok(n > 0 && n <= 2000, `exo_memory/pinned/librarian.md is ${n} bytes`);
});
