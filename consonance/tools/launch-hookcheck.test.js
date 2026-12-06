// launch-hookcheck.test.js - node --test consonance/tools/launch-hookcheck.test.js   (L304, item 4b)
// The fixtures are the SHAPES install.ps1 -Check and landed-live.js --all print, with made-up paths (this repo is public).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');
const H = require('./launch-hookcheck.js');

const CHECK = [
  'ok       hooks\\session-start.js',
  'DRIFT    lib\\ambient.js',
  'ABSENT   hooks\\new-gate.js   never installed - nothing to compare',
  'universe -- what this run could and could not see',
  'registration -- whether the files above are WIRED UP, which "ok" never meant',
  '  $register      33 entr(ies)   what a fresh install of this repo would wire',
  '                  2 DECLARED, NOT REGISTERED   the file can be byte-perfect and the hook never fires',
  '                     Stop             hooks\\reply-slot.js',
  '                     PreToolUse       hooks\\sources-gate.js',
  '                  1 REGISTERED, NOT DECLARED   runs here; a fresh install copies it and wires nothing',
  '                     UserPromptSubmit C:\\Users\\u\\.claude\\shell\\x.js   installed and running; no $register entry',
  '                  1 EXCLUDED BUT LIVE   a ruling says do not register this and it is registered here.',
  '                     UserPromptSubmit hooks\\jev-flags.js   Jev retired (D164)',
  '                       live as: UserPromptSubmit C:\\Users\\u\\.claude\\shell\\hooks\\jev-flags.js',
  '1 file(s) ABSENT - never installed here.',
].join('\r\n');
const CLEAN_CHECK = [
  'ok       hooks\\session-start.js',
  '                  0 DECLARED, NOT REGISTERED   the file can be byte-perfect and the hook never fires',
  '                  0 EXCLUDED BUT LIVE   a ruling says do not register this and it is registered here.',
].join('\n');
const LANDED = ['LIVE              ambient.js', 'NOT RUN HERE      reply-slot.js', 'NEW               ring-status.js', 'OWED              push-gate.js', 'EXCLUDED          stop.js   keeper', 'LIVE-HERE L HEAD 1 tree +0: 31/32 live; owed push-gate.js'].join('\n');

test('CHECK: DRIFT and ABSENT copies, and each item under a non-zero DECLARED, NOT REGISTERED and EXCLUDED BUT LIVE heading, are found', () => {
  assert.deepStrictEqual(H.checkFindings(CHECK).map((f) => f.kind + ' | ' + f.item), [
    'DRIFT | lib\\ambient.js',
    'ABSENT | hooks\\new-gate.js',
    'DECLARED, NOT REGISTERED | Stop hooks\\reply-slot.js',
    'DECLARED, NOT REGISTERED | PreToolUse hooks\\sources-gate.js',
    'EXCLUDED BUT LIVE | UserPromptSubmit hooks\\jev-flags.js',
  ]);
});

test('CHECK: a summary line ("1 file(s) ABSENT ...") and REGISTERED, NOT DECLARED are not findings', () => {
  const kinds = H.checkFindings(CHECK).map((f) => f.item);
  assert.ok(!kinds.some((k) => /file\(s\)|x\.js/.test(k)), kinds.join(' ; '));
});

test('LANDED: only the failing states are found; LIVE, NOT RUN HERE, EXCLUDED and the summary line are not', () => {
  assert.deepStrictEqual(H.landedFindings(LANDED).map((f) => f.kind + ' ' + f.item), ['NEW ring-status.js', 'OWED push-gate.js']);
});

test('REPORT: a clean machine says nothing; a dirty one names each line under its check and says nothing was changed', () => {
  assert.strictEqual(H.report([...H.checkFindings(CLEAN_CHECK), ...H.landedFindings('LIVE  a.js')]), '');
  const r = H.report([...H.checkFindings(CHECK), ...H.landedFindings(LANDED)]);
  assert.ok(/warning only/.test(r) && /install\.ps1 -Check:/.test(r) && /landed-live\.js --all:/.test(r), r);
  assert.ok(r.includes('hooks\\jev-flags.js') && r.includes('ring-status.js'), r);
});

test('REPORT: a check that could not run is said, never silent', () => {
  assert.ok(/Could not run: install\.ps1 -Check: ENOENT/.test(H.report([], ['install.ps1 -Check: ENOENT'])));
});

test('NEVER BLOCKS: run against a folder with neither check in it, the tool exits 0 and says what it could not read', () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'launch-hookcheck.js'), '--repo', require('./scratch.js').mkdtemp('lhc-')], { encoding: 'utf8', timeout: 60000 });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.ok(/Could not run: install\.ps1 -Check: not found/.test(r.stdout) && /Could not run: landed-live\.js --all: not found/.test(r.stdout), r.stdout);
});
