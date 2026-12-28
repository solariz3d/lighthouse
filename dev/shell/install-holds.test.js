/* install-holds.test.js — Lap I, I7 (exo_memory/loop/landed_live_2026-11-13/00_lap_i_spec.md:416-461, with its second reader's changes, :852-857):
 * a ruled hold is installer DATA that the installer honours, with a date it ends on.
 *
 * The recorded hold: "NOT installed, on purpose: dispatch-gate, carrier-drift-watch" at the 09-21 install on D (loop/install_D_2026-09-21.md:14),
 * renewed by K3 on 2026-11-13 until 2026-11-27 (loop/plan_room_stretch_2026-11-13.md:167). Before I7 a bare run on D copied both files and ADDED
 * their registrations, dispatch-gate.js among them; the hold lived only in a hand-back. Every run below uses a THROWAWAY repo (a copy of the
 * branch's dev/shell and consonance/hooks) and a THROWAWAY USERPROFILE, as install-only.test.js does; nothing touches ~/.claude.
 * The second reader's points, taken: the -Check report's DECLARED NOT REGISTERED list says HELD too; a clock seam (CONSONANCE_INSTALL_NOW); the
 * tests assert the HOLD EXPIRED LINE, never -Check's exit code (it is 1 on D for other reasons).
 * Run: node --test dev/shell/install-holds.test.js
 */
'use strict';
const { test, describe } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const REPO = path.resolve(__dirname, '..', '..');
const tmp = require('../../consonance/tools/scratch.js').mkdtemp('installholds-');
let seq = 0;
function mkRepo(mutate) {
  const root = path.join(tmp, 'repo' + (++seq));
  for (const rel of ['dev/shell/lib', 'dev/shell/hooks', 'consonance/hooks', 'dev/shell']) {
    const from = path.join(REPO, ...rel.split('/')), to = path.join(root, ...rel.split('/'));
    fs.mkdirSync(to, { recursive: true });
    for (const e of fs.readdirSync(from, { withFileTypes: true })) if (e.isFile() && (rel !== 'dev/shell' || /\.(ps1|py|js)$/.test(e.name))) fs.copyFileSync(path.join(from, e.name), path.join(to, e.name));
  }
  const script = path.join(root, 'dev', 'shell', 'install.ps1');
  if (mutate) fs.writeFileSync(script, mutate(fs.readFileSync(script, 'utf8')));   // the copy only, as install-only.test.js does
  return { root, script };
}
function mkHome() {
  const home = path.join(tmp, 'home' + (++seq));
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify({ hooks: {} }, null, 2));
  return home;
}
function run(repo, home, args, machine, now) {
  return new Promise((resolve, reject) => {
    const c = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', repo.script, ...(args || [])], {
      stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, timeout: 180000,
      env: { ...process.env, USERPROFILE: home, CONSONANCE_MACHINE: machine, ...(now ? { CONSONANCE_INSTALL_NOW: now } : {}) },
    });
    let out = '', err = '';
    c.stdout.setEncoding('utf8').on('data', (d) => { out += d; });
    c.stderr.setEncoding('utf8').on('data', (d) => { err += d; });
    c.on('error', reject);
    c.on('close', (code, signal) => (code === null ? reject(new Error(`install.ps1 did not finish (${signal})\n` + out + err)) : resolve({ code, out: out + err })));
  });
}
const commands = (home) => { const h = JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8')).hooks || {}; const out = []; for (const ev of Object.keys(h)) for (const g of [].concat(h[ev] || [])) for (const k of [].concat(g.hooks || [])) if (k.command) out.push(`${ev} ${k.command}`); return out; };
const registered = (home, leaf) => commands(home).some((c) => new RegExp(`[\\\\/]${leaf.replace(/\./g, '\\.')}"?$`, 'i').test(c));
const installed = (home, leaf) => fs.existsSync(path.join(home, '.claude', 'shell', leaf));
const HELD = ['dispatch-gate.js', 'carrier-drift-watch.js'];
const RULING = /plan_room_stretch_2026-11-13\.md:252/;   // AMENDED (D681): K3 re-ruled at its expiry, off D for good (:252); it was :167 until 2026-11-27
// AMENDED (D681, the rule changed by name): the real K3 rows lost their HoldUntil at the re-ruling (:252, no date), so the rows below that test the
// DATED-hold mechanism (HELD until a date, HOLD EXPIRED after it, the summary's dated count) put the old date back on their THROWAWAY copy. The
// mechanism keeps its rows; the real data has its own row ("K3 (RED FIRST) the real data on D", below).
const K3_ROW = "Hold = 'exo_memory/loop/plan_room_stretch_2026-11-13.md:252 - K3, off D for good'; HoldOn = @('D') }";
const DATED = (body) => { if (body.split(K3_ROW).length !== 3) throw new Error('fixture anchor: the two K3 rows not found'); return body.split(K3_ROW).join(K3_ROW.replace(" }", "; HoldUntil = '2026-11-27' }")); };
const skip = process.platform !== 'win32' && 'install.ps1 is Windows PowerShell';

// The rows spend their time waiting for PowerShell, so several run at once: each has its own repo and its own home. Within a row the runs stay in order.
describe('install.ps1 holds', { concurrency: Math.max(1, Math.min(6, os.availableParallelism())) }, () => {
test('I7 (RED FIRST) a BARE run on D neither copies nor registers the two held hooks, and says HELD with the ruling and the date', { skip }, async () => {
  const repo = mkRepo(DATED), home = mkHome();   // AMENDED (D681): the dated copy, see DATED
  const r = await run(repo, home, [], 'D', '2026-11-13T12:00:00');
  for (const leaf of HELD) {
    assert.ok(!installed(home, leaf), `${leaf} was copied on machine D\n${r.out.slice(-1500)}`);
    assert.ok(!registered(home, leaf), `${leaf} was registered on D: ${JSON.stringify(commands(home))}`);
    assert.match(r.out, new RegExp(`HELD\\s+${leaf.replace(/\./g, '\\.')}: .*until 2026-11-27`), leaf);
  }
  assert.match(r.out, RULING);
  assert.ok(installed(home, path.join('hooks', 'session-start.js')), 'everything else installs as before');
});

test('I7 the same bare run on L copies and registers them: the hold names D only', { skip }, async () => {
  const repo = mkRepo(), home = mkHome();
  const r = await run(repo, home, [], 'L', '2026-11-13T12:00:00');
  assert.ok(installed(home, 'dispatch-gate.js'), r.out.slice(-800));
  assert.ok(registered(home, 'dispatch-gate.js'));
  assert.ok(registered(home, 'carrier-drift-watch.js'));
});

test('I7 -Check on D prints HELD in place of ABSENT and of DECLARED NOT REGISTERED', { skip }, async () => {
  const repo = mkRepo(DATED), home = mkHome();   // AMENDED (D681): the dated copy, see DATED
  const r = await run(repo, home, ['-Check'], 'D', '2026-11-13T12:00:00');
  for (const leaf of HELD) {
    const e = leaf.replace(/\./g, '\\.');
    assert.match(r.out, new RegExp(`HELD\\s+${e}: .*until 2026-11-27`), leaf);
    assert.doesNotMatch(r.out, new RegExp(`ABSENT\\s+\\S*${e}`), `${leaf} is not reported ABSENT`);
    // the list runs from its own header to the next count header ("  N REGISTERED, NOT DECLARED", "  N HELD BY A DATED HOLD", ...)
    const dnr = (r.out.split(/\d+ DECLARED, NOT REGISTERED[^\n]*\n/)[1] || '').split(/\n\s+\d+ [A-Z]/)[0];
    assert.ok(!new RegExp(e).test(dnr), `${leaf} is not in the DECLARED, NOT REGISTERED list:\n${dnr}`);
  }
});

test('I7 an EXPIRED hold: -Check prints HOLD EXPIRED (the line, not the exit code), and a bare run still writes nothing for it', { skip }, async () => {
  const repo = mkRepo(DATED), home = mkHome();   // AMENDED (D681): the dated copy, see DATED
  const c = await run(repo, home, ['-Check'], 'D', '2026-11-28T09:00:00');
  for (const leaf of HELD) assert.match(c.out, new RegExp(`HOLD EXPIRED\\s+${leaf.replace(/\./g, '\\.')}`), leaf);
  const r = await run(repo, home, [], 'D', '2026-11-28T09:00:00');
  for (const leaf of HELD) { assert.ok(!installed(home, leaf), `${leaf} copied after expiry`); assert.ok(!registered(home, leaf), `${leaf} registered after expiry`); }
  assert.match(r.out, /HOLD EXPIRED\s+dispatch-gate\.js/);
});

// D681 (pane P, landing pane, 2026-11-29): K3 RE-RULED at its expiry: "off D for good, no date" (loop/plan_room_stretch_2026-11-13.md:252,
// the librarian, d8a9c71c). The installer's own data now carries no HoldUntil and points at :252. This row reads the REAL data, unmutated.
test('K3 (RED FIRST) the real data on D: both hooks HELD on the :252 ruling with no date, and never HOLD EXPIRED, years on', { skip }, async () => {
  const repo = mkRepo(), home = mkHome();
  for (const now of ['2026-11-29T12:00:00', '2031-01-01T12:00:00']) {
    const c = await run(repo, home, ['-Check'], 'D', now);
    for (const leaf of HELD) {
      const e = leaf.replace(/\./g, '\\.');
      assert.match(c.out, new RegExp(`HELD\\s+${e}: exo_memory/loop/plan_room_stretch_2026-11-13\\.md:252 `), `${leaf} on ${now}\n${c.out.slice(-1200)}`);
      assert.doesNotMatch(c.out, new RegExp(`HELD\\s+${e}: [^\\n]*until`), `${leaf} carries no date`);
      assert.doesNotMatch(c.out, new RegExp(`HOLD EXPIRED\\s+${e}`), `${leaf} never expires (${now})`);
    }
  }
  const r = await run(repo, home, [], 'D', '2031-01-01T12:00:00');
  for (const leaf of HELD) { assert.ok(!installed(home, leaf), `${leaf} copied`); assert.ok(!registered(home, leaf), `${leaf} registered`); }
});

// D745 (pane B found it, pane P wrote the row in D752): a dated hold's ruling is a STRING, and a non-empty string is truthy, so the two-way
// conflict branch took every string Hold, on machines its HoldOn leaves out as well. With a differing installed copy on L, -Check said HOLD and a
// bare run never installed. The row above ("the same bare run on L") cannot see it: an absent copy is taken by the ABSENT branch first.
test('D745 (RED FIRST) a string Hold whose HoldOn leaves this machine out is no conflict: on L a differing copy reads DRIFT, never HOLD, and a bare run updates it', { skip }, async () => {
  const repo = mkRepo(), home = mkHome(), OLD = '// an older installed copy\n';
  for (const leaf of HELD) { fs.mkdirSync(path.join(home, '.claude', 'shell'), { recursive: true }); fs.writeFileSync(path.join(home, '.claude', 'shell', leaf), OLD); }
  const c = await run(repo, home, ['-Check'], 'L', '2026-12-20T12:00:00');
  for (const leaf of HELD) {
    const e = leaf.replace(/\./g, '\\.');
    assert.match(c.out, new RegExp(`DRIFT\\s+${e}`), `${leaf} on L\n${c.out.slice(-1500)}`);
    assert.doesNotMatch(c.out, new RegExp(`HOLD\\s+${e}`), `${leaf} is no two-way conflict on L`);
    assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'shell', leaf), 'utf8'), OLD, `-Check wrote ${leaf}`);
  }
  await run(repo, home, [], 'L', '2026-12-20T12:00:00');
  for (const leaf of HELD) {
    assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'shell', leaf), 'utf8'),
      fs.readFileSync(path.join(repo.root, 'consonance', 'hooks', leaf), 'utf8'), `a bare run on L updates ${leaf}`);
  }
});

test('I7 every Lib row says which hooks need it (By), and each named hook is a $files row', () => {
  const L = require('../../consonance/tools/landed-live.js');
  const t = fs.readFileSync(path.join(REPO, 'dev', 'shell', 'install.ps1'), 'utf8');
  const files = L.tables(L.blockLines(t, 'files')).filter((x) => x.From && x.To);
  const leaves = new Set(files.map((f) => String(f.To).split(/[\\/]/).pop().toLowerCase()));
  const libs = files.filter((f) => f.Lib);
  // AMENDED (D694, pane B, 2026-12-05, the librarian's ruling librarian/2026-12-05.md 12:26): seven became eight by design. The eighth is
  // D694's lib\inbox-token.js (By session-start.js,session-end.js), the native door's token file. The By check below is unchanged.
  // AMENDED (L363, pane O, 2026-12-13, the librarian's ruling 01:45Z, option 1): eight became nine by design. The ninth is tools\scratch.js
  // (By delete-gate.js): the installed gate requires ../tools/scratch.js for holdOf, and without the row it failed open. The By check is unchanged.
  // AMENDED (2026-12-22): nine became ten by design. The tenth is tools\credit-pace.js (By usage-ledger.js), which the installed status line needs for
  // the API credit figure. The By check is unchanged.
  // AMENDED (2026-12-22): ten became thirteen by design: here.js, the one file that answers where the data folder is, goes to each of the three folders
  // hooks and libraries are installed in. The By check is unchanged.
  // AMENDED (2026-12-26): thirteen became fourteen by design. The fourteenth is hooks\piece.js (By test-gate.js), which the hook at a plain test run
  // requires to find the piece a seat works on. The By check is unchanged.
  // AMENDED (2026-12-27): fourteen became fifteen by design. The fifteenth is hooks\box-shapes.js (By delete-gate.js), which the delete gate requires to know
  // the commands that bring a box. The By check is unchanged.
  assert.strictEqual(libs.length, 15, 'the fifteen Lib rows');
  for (const f of libs) {
    assert.ok(typeof f.By === 'string' && f.By.trim(), `${f.To} has By`);
    for (const b of f.By.split(',').map((x) => x.trim().toLowerCase())) assert.ok(leaves.has(b), `${f.To}: By names ${b}, which is a $files row`);
  }
});

// ── THE SUMMARY LINE (the librarian's ruling, librarian/2026-11-13.md, 4a871545; pane P, 2026-11-13) ──
// I7 counted a dated hold in the same `$held` as a real two-way conflict, so -Check's summary printed the conflict's wording ("a real two-way
// conflict this script refuses to decide" / "Resolve by hand, then drop Hold from the manifest entry") for K3's two dated holds on D, which
// reads as an instruction to drop them. Two counters, two lines.
const swapOnce = (body, a, b) => { if (body.split(a).length !== 2) throw new Error('fixture anchor not once: ' + a.slice(0, 60)); return body.replace(a, b); };
// AMENDED (D681): from the DATED copy (the real rows carry no date since the re-ruling at :252)
const ONE_DATED = (body) => swapOnce(DATED(body), "To = 'carrier-drift-watch.js';\n     Hold = 'exo_memory/loop/plan_room_stretch_2026-11-13.md:252 - K3, off D for good'; HoldOn = @('D'); HoldUntil = '2026-11-27' }",
  "To = 'carrier-drift-watch.js' }");
const PLUS_CONFLICT = (body) => swapOnce(ONE_DATED(body), "To = 'hooks\\session-end.js' }", "To = 'hooks\\session-end.js'; Hold = $true }");

test('SUMMARY (RED FIRST) one dated hold and no conflict: the summary names the dated hold with its date, and says nothing of a conflict or of dropping Hold', { skip }, async () => {
  const repo = mkRepo(ONE_DATED), home = mkHome();
  const r = await run(repo, home, ['-Check'], 'D', '2026-11-13T12:00:00');
  assert.match(r.out, /1 file\(s\) HELD BY A DATED HOLD/, r.out.slice(-1200));
  assert.match(r.out, /dispatch-gate\.js until 2026-11-27/);
  assert.doesNotMatch(r.out, /two-way conflict this script refuses/);
  assert.doesNotMatch(r.out, /Resolve by hand/);
});

test('SUMMARY one of each: two lines, each with its own count', { skip }, async () => {
  const repo = mkRepo(PLUS_CONFLICT), home = mkHome();
  const dst = path.join(home, '.claude', 'shell', 'hooks', 'session-end.js');   // an installed copy that differs: the two-way conflict
  fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, '// a copy changed on this machine\n');
  const r = await run(repo, home, ['-Check'], 'D', '2026-11-13T12:00:00');
  assert.match(r.out, /HOLD\s+hooks\\session-end\.js\s+two-way conflict/, 'the conflict row itself');
  assert.match(r.out, /1 file\(s\) HELD - a real two-way conflict this script refuses to decide\./);
  assert.match(r.out, /Resolve by hand, then drop Hold from the manifest entry\./);
  assert.match(r.out, /1 file\(s\) HELD BY A DATED HOLD/);
});
});
