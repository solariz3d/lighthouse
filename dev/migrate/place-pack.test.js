// place-pack.test.js - the scripts that carry seats between machines, on made-up homes, repos and packs. Nothing of this machine's own is touched:
// every folder a script writes to is passed in or comes from a made-up USERPROFILE. Windows only. Run: node --test dev/migrate/place-pack.test.js
'use strict';
const { test, describe, after } = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const skip = process.platform !== 'win32' ? 'the scripts are PowerShell on Windows' : false;
const root = require('../../consonance/tools/scratch.js').mkdtemp('place-pack-');
after(() => fs.rmSync(root, { recursive: true, force: true }));
let seq = 0;
const dir = () => { const d = path.join(root, 'w' + (++seq)); fs.mkdirSync(d); return d; };
const put = (file, body) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, body); return file; };
const read = (f) => fs.readFileSync(f, 'utf8');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const filesUnder = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)) : []);
const run = (file, args, env = {}) => new Promise((done, fail) => {
  const c = spawn(file, args, { env: { ...process.env, ...env }, windowsHide: true, timeout: 120000 }); let out = '';
  c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; }); c.on('error', fail); c.on('close', (code) => done({ code, out }));
});
const quote = (s) => "'" + String(s).replace(/'/g, "''") + "'";
/** Runs one of the scripts. The app may be open on this machine, and each script refuses then, so inside the run no process is called consonance. */
function ps(script, params, env) {
  const line = Object.entries(params).map(([k, v]) => (v === true ? `-${k}` : `-${k} ${quote(v)}`)).join(' ');
  return run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', `function Get-Process { }; & ${quote(path.join(__dirname, script))} ${line}; exit $LASTEXITCODE`], env);
}

describe('the pack scripts', { skip, concurrency: 4 }, () => {
  test('every script here can be read by the PowerShell that Windows comes with', async () => {
    const each = fs.readdirSync(__dirname).filter((f) => f.endsWith('.ps1')).map((f) => quote(path.join(__dirname, f))).join(',');
    const r = await run('powershell', ['-NoProfile', '-Command', `foreach ($f in ${each}) { $e = $null; [void][Management.Automation.Language.Parser]::ParseFile($f, [ref]$null, [ref]$e); if ($e) { Split-Path -Leaf $f } }; 'done'`]);
    assert.strictEqual(r.out.trim(), 'done');
  });
  // ── third-place-place.ps1 ──
  const SID = '3d000000-0000-4000-8000-000000003d00';
  /** A machine with `mine` in its notes, and a pack holding `theirs`. */
  function thirdPlace(mine, theirs) {
    const w = dir(), home = path.join(w, 'home'), repo = path.join(w, 'repo'), from = path.join(w, 'pack'), backups = path.join(w, 'backups');
    fs.mkdirSync(home);
    const notes = path.join(repo, 'exo_memory', 'third_place');
    for (const [rel, body] of Object.entries(mine)) put(path.join(notes, rel), body);
    const files = Object.entries(theirs).map(([rel, body]) => { put(path.join(from, 'third_place', rel), body); return { item: 'notes', rel, bytes: Buffer.byteLength(body), sha256: sha(body) }; });
    put(path.join(from, `${SID}.jsonl`), '{"theirs":1}\n');
    files.push({ item: 'transcript', rel: `${SID}.jsonl`, bytes: 13, sha256: sha('{"theirs":1}\n') });
    put(path.join(from, 'third-place-manifest.json'), JSON.stringify({ sid: SID, machine: 'X', at: 'then', files }));
    const place = (more = { Apply: true }) => ps('third-place-place.ps1', { From: from, Repo: repo, DataDir: path.join(w, 'data'), BackupRoot: backups, ...more }, { USERPROFILE: home });
    const kept = () => filesUnder(backups).map(read);
    return { notes, place, kept, backups };
  }
  test('a note of this machine that the pack would replace is kept in the backup folder first', async () => {
    const w = thirdPlace({ 'letters/one.md': 'written here\n' }, { 'letters/one.md': 'written there\n' });
    const r = await w.place();
    assert.strictEqual(r.code, 0, r.out);
    assert.strictEqual(read(path.join(w.notes, 'letters', 'one.md')), 'written there\n');
    assert.deepStrictEqual(w.kept(), ['written here\n'], r.out);
    assert.ok(r.out.includes(w.backups), 'it does not say where the copy is: ' + r.out);
  });
  test('two notes with one file name in two folders are both kept', async () => {
    const w = thirdPlace({ 'a/n.md': 'here a\n', 'b/n.md': 'here b\n' }, { 'a/n.md': 'there a\n', 'b/n.md': 'there b\n' });
    await w.place();
    assert.deepStrictEqual(w.kept().sort(), ['here a\n', 'here b\n']);
  });
  test('a note that is already the same is not copied to the backup folder', async () => {
    const w = thirdPlace({ 'one.md': 'same\n' }, { 'one.md': 'same\n' });
    const r = await w.place();
    assert.deepStrictEqual([r.code, w.kept()], [0, []], r.out);
  });
  test('the dry run names the note that would be replaced, and changes nothing', async () => {
    const w = thirdPlace({ 'one.md': 'written here\n' }, { 'one.md': 'written there\n' });
    const r = await w.place({});
    assert.match(r.out, /one\.md[^\n]*\n[^\n]*(kept|copied) first/i);
    assert.deepStrictEqual([read(path.join(w.notes, 'one.md')), w.kept()], ['written here\n', []]);
  });

  // ── desktop-place.ps1 ──
  const row = (at, text) => JSON.stringify({ type: 'user', timestamp: at, message: { content: text } }) + '\n';
  const START = '2026-01-01T00:00:00.000Z';
  const younger = row(START, 'first') + row('2026-01-03T00:00:00.000Z', 'the latest turn');
  /** Places a staged pack that holds these two copies of one seat, for real, on a made-up machine. Hands back the seat's live file. */
  async function placeSeat(inProjects, inAttic) {
    const w = dir(), staged = path.join(w, 'staged'), home = path.join(w, 'home'), state = path.join(w, 'state'), sid = crypto.randomUUID();
    const rels = { [`projects/made-up/${sid}.jsonl`]: inProjects, [`consonance-attic/made-up/${sid}.20260101-000000.jsonl`]: inAttic };
    for (const [rel, body] of Object.entries(rels)) put(path.join(staged, 'files', rel), body);
    put(path.join(staged, 'MANIFEST.tsv'), 'rel\tsize\tsha256\tparts\tsource\n' + Object.entries(rels).map(([rel, body]) => [rel, body.length, sha(body), '', ''].join('\t')).join('\n') + '\n');
    fs.mkdirSync(home);
    await run('git', ['init', '-q', state]);
    await run('git', ['-C', state, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'state: D made up']);
    await run('git', ['-C', state, 'update-ref', 'refs/remotes/origin/main', 'HEAD']);
    const r = await ps('desktop-place.ps1', { Staged: staged, Apply: true, IgnoreRunning: true, HomeRoot: home, StateDir: state, DataDir: path.join(w, 'data'), Repo: path.join(w, 'repo') }, { USERPROFILE: home });
    assert.strictEqual(r.code, 0, r.out);
    return { live: read(path.join(home, '.claude', 'projects', 'made-up', `${sid}.jsonl`)), keptToo: filesUnder(path.join(home, '.claude', 'consonance-attic-L')).map(read) };
  }
  for (const [name, a, b] of [
    ['the shorter one is in projects', row(START, 'first'), younger],
    ['the shorter one is in the attic', younger, row(START, 'first')],
    ['the older one is the bigger file', row(START, 'first' + 'x'.repeat(5000)), younger],
  ]) test(`of two copies of a seat that start at one moment, the one with the latest turn goes live (${name})`, async () => {
    const { live, keptToo } = await placeSeat(a, b);
    assert.strictEqual(live, younger);
    assert.strictEqual(keptToo.length, 1, 'the other copy was not kept');
  });
  test('the copy that started first still goes live over one that started later', async () => {
    const original = row(START, 'the original') + row('2026-01-02T00:00:00.000Z', 'more');
    assert.strictEqual((await placeSeat(row('2026-01-05T00:00:00.000Z', 'a new thread'), original)).live, original);
  });

  // ── laptop-to-desktop.ps1 ──
  test('the pack holds the thread of every fixed seat the app has', async () => {
    const main = read(path.join(__dirname, '..', '..', 'consonance', 'src-tauri', 'src', 'main.rs'));
    const seats = Object.fromEntries([...main.matchAll(/^const (\w+_SID): &str = "([0-9a-f-]{36})"/gm)].map((m) => [m[1], m[2]]));
    assert.ok(seats.HARMONIA_SID && Object.keys(seats).length >= 4, JSON.stringify(seats));
    const w = dir(), home = path.join(w, 'home'), repo = path.join(w, 'repo');
    await run('git', ['init', '-q', repo]); await run('git', ['-C', repo, 'remote', 'add', 'origin', path.join(w, 'nowhere')]);
    put(path.join(home, '.consonance.json'), JSON.stringify({ data_dir: path.join(w, 'data') }));
    for (const id of [...Object.values(seats), crypto.randomUUID()]) put(path.join(home, '.claude', 'projects', 'C--x-instances-seat', `${id}.jsonl`), row(START, 'hello'));
    const r = await ps('laptop-to-desktop.ps1', { Repo: repo, AllowAnyRemote: true }, { USERPROFILE: home });
    assert.strictEqual(r.code, 0, r.out);
    assert.deepStrictEqual(Object.keys(seats).filter((k) => !r.out.includes(seats[k])), [], 'left behind: ' + r.out);
    assert.match(r.out, /Left behind: 1 /, 'a one-off session is not a seat');
  });
});
