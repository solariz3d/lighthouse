// launch.open.test.js — node --test consonance/launch.open.test.js
//
// A click on the icon ends with the app open, or with a sentence saying why not. This runs launch.ps1 WHOLE, and the two helper
// scripts restore-main.ps1 and dev/rebuild-on-close.ps1 with it, in made-up folders with a made-up cargo and a made-up app.
//
// Nothing here can touch the real app: every copy of a script has the program's name, the launcher's lock and the dialog swapped
// for test ones (each swap fails loudly when its text is gone), and USERPROFILE, LOCALAPPDATA and CARGO_TARGET_DIR point into the
// test's own folder. The dialog's text goes to a file, so no window opens. A start that Windows refuses opens none either.
'use strict';
const { describe, test, before } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile, spawn } = require('child_process');

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'launch-open-'));
const STUB = path.join(base, 'stub.exe'), CARGO = path.join(base, 'cargo-stub.exe'), CHECKOUT = path.join(base, 'checkout');

// Runs a program without blocking this process. Never rejects: the exit code (null when killed at the timeout) and what was printed.
const run = (file, args, opts = {}) => new Promise((resolve) => {
  const c = execFile(file, args, { encoding: 'utf8', windowsHide: true, timeout: 60000, ...opts }, (error, stdout, stderr) => resolve({ status: c.exitCode, stdout, stderr }));
  c.stdin?.end();
});
const ps = (file, env) => run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', file], { env });

/** Waits, 10 s at most, until `ask` is true; hands back whether it was. */
const until = async (ask) => { for (let i = 0; i < 100; i++) { if (ask()) return true; await new Promise((r) => setTimeout(r, 100)); } return ask(); };

// One program plays both parts. As cargo it answers `metadata`, and `build` does what FAKE_BUILD says; as the app it notes that it
// ran, stays for FAKE_APP_STAY ms and ends with FAKE_APP_EXIT. The JSON line is the shape cargo 1.97 prints for a binary, one it had no work for included.
const STUB_CS = `
using System; using System.IO;
static class P {
  static string E(string k) { return Environment.GetEnvironmentVariable(k) ?? ""; }
  static string J(string s) { return s.Replace("\\\\", "\\\\\\\\"); }
  static int Main(string[] a) {
    string target = E("FAKE_TARGET"), app = E("FAKE_APP"), exe = Path.Combine(target, "release", app + ".exe");
    if (Path.GetFileNameWithoutExtension(System.Diagnostics.Process.GetCurrentProcess().MainModule.FileName) != "cargo") {
      File.AppendAllText(E("FAKE_LOG"), "app\\n"); int c; int.TryParse(E("FAKE_APP_EXIT"), out c); int stay; int.TryParse(E("FAKE_APP_STAY"), out stay); System.Threading.Thread.Sleep(stay); return c;
    }
    if (a.Length > 0 && a[0] == "metadata") { Console.WriteLine("{\\"target_directory\\":\\"" + J(target) + "\\"}"); return 0; }
    string how = E("FAKE_BUILD"), named = exe; File.AppendAllText(E("FAKE_LOG"), "build\\n");
    if (how == "fails quietly") return 101;
    if (how == "fails") { Console.Error.WriteLine("error: could not compile"); return 101; }
    if (how == "builds") { Directory.CreateDirectory(Path.GetDirectoryName(exe)); File.Copy(E("FAKE_STUB"), exe, true); File.SetLastWriteTime(exe, DateTime.Now); }
    if (how == "elsewhere") named = Path.Combine(target, "other", "release", app + ".exe");
    if (Array.IndexOf(a, "--message-format=json-render-diagnostics") >= 0) {
      string other = "{\\"reason\\":\\"compiler-artifact\\",\\"target\\":{\\"kind\\":[\\"bin\\"],\\"name\\":\\"helper\\"},\\"executable\\":\\"" + J(Path.Combine(target, "release", "helper.exe")) + "\\",\\"fresh\\":true}";
      Console.WriteLine(other);   // another program of the same crate, before the app and after it: cargo keeps no fixed order
      Console.WriteLine("{\\"reason\\":\\"compiler-artifact\\",\\"target\\":{\\"kind\\":[\\"bin\\"],\\"name\\":\\"" + app + "\\"},\\"executable\\":\\"" + J(named).Replace("\\\\\\\\release", "/release") + "\\",\\"fresh\\":true}");
      Console.WriteLine(other);
      Console.WriteLine("{\\"reason\\":\\"build-finished\\",\\"success\\":true}");
    }
    return 0;
  }
}`;

/** `text` with every [from, to] swapped; a `from` that is not there fails, so a reworded script cannot run with a real name in it. */
function swap(text, swaps) {
  for (const [from, to] of swaps) {
    const next = text.replace(from, () => to);
    assert.notStrictEqual(next, text, `the script no longer holds ${from}: this test would run it with the real one`);
    text = next;
  }
  return text;
}
/** The program's name, in a path and as a process: each made-up app has its own, so tests that overlap never see each other's. */
const names = (w) => [[/\bconsonance\.exe\b/g, w.app + '.exe'], [/(?<=-Name |-eq )'?consonance'?(?=[ )])/g, `'${w.app}'`]];

/**
 * A made-up checkout: consonance/, dev/, a home with a cargo in it, and a target folder outside the checkout.
 * exe: 'good' | 'damaged' | 'none'. newer: the file under consonance/ that is newer than the exe. built: what cargo's list beside the
 * exe says it was built from, under consonance/ (no list when left out); listEnd: how that list ends.
 */
function world({ exe = 'good', newer = null, build = 'nothing to do', appExit = 0, cargo = 'good', built = null, listEnd = '\n' } = {}) {
  const app = 'zz-app-' + crypto.randomUUID().slice(0, 8), dir = fs.mkdtempSync(path.join(base, 'w-')), at = (...p) => path.join(dir, ...p);
  const root = at('repo', 'consonance'), home = at('home'), target = at('target'), log = at('ran.log'), notes = at('notes.log');
  const put = (file, text, when) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); if (when) fs.utimesSync(file, when, when); };
  const old = new Date(Date.now() - 3600e3), mid = new Date(Date.now() - 1800e3);
  for (const f of ['src-tauri/src/main.rs', 'src-tauri/src/MAP.md', 'src-tauri/Cargo.toml', 'ui/term.js', 'ui/a.test.js', 'src-tauri/brief/note.md']) put(path.join(root, f), '.', old);
  fs.mkdirSync(at('repo', 'dev'), { recursive: true });
  fs.cpSync(path.join(CHECKOUT, '.git'), at('repo', '.git'), { recursive: true });
  const appExe = path.join(target, 'release', app + '.exe');
  fs.mkdirSync(path.dirname(appExe), { recursive: true });
  if (exe === 'good') { fs.copyFileSync(STUB, appExe); fs.utimesSync(appExe, mid, mid); }
  if (exe === 'damaged') put(appExe, 'not a program\r\n', mid);
  if (newer) put(path.join(root, newer), 'changed', new Date());
  if (built) fs.writeFileSync(path.join(target, 'release', app + '.d'), `${appExe}: ${built.map((f) => root + '\\' + f).join(' ')}${listEnd}`);
  fs.mkdirSync(path.join(home, '.cargo', 'bin'), { recursive: true });
  if (cargo === 'good') fs.copyFileSync(CARGO, path.join(home, '.cargo', 'bin', 'cargo.exe'));
  if (cargo === 'damaged') put(path.join(home, '.cargo', 'bin', 'cargo.exe'), 'not a program\r\n');
  const env = { ...process.env, USERPROFILE: home, HOME: home, LOCALAPPDATA: at('local'), CARGO_TARGET_DIR: target, FAKE_TARGET: target, FAKE_STUB: STUB, FAKE_APP: app,
    FAKE_LOG: log, FAKE_BUILD: build, FAKE_APP_EXIT: String(appExit) };
  const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
  return {
    app, dir, root, target, appExe, env, notesFile: notes,
    /** What ran, in order: 'build' and 'app'. */
    ran: () => read(log).split('\n').filter(Boolean),
    /** The dialogs shown. */
    notes: () => read(notes).split('\u0001').map((s) => s.trim()).filter(Boolean),
    rebuildLog: () => read(at('repo', 'dev', 'rebuild-on-close.log')),
  };
}

/** launch.ps1, whole, in this world. `extra` are further swaps. */
async function click(w, extra = []) {
  const text = swap(fs.readFileSync(path.join(__dirname, 'launch.ps1'), 'utf8'), [
    ...names(w),
    [/'Global\\ConsonanceLauncher'/, `'Local\\zz-${crypto.randomUUID()}'`],
    [/\nfunction Notify\([\s\S]*?\n\}\n/, `\nfunction Notify($message, $title, $seconds, $colour) { Add-Content -LiteralPath '${w.notesFile}' -Value ([char]1 + "[" + $title + "] " + $message) -Encoding UTF8 }\n`],
    ...extra]);
  const file = path.join(w.root, 'launch.ps1');
  fs.writeFileSync(file, text);
  return ps(file, w.env);
}

before(async () => {
  const cs = path.join(base, 'stub.cs');
  fs.writeFileSync(cs, STUB_CS);
  const csc = path.join(process.env.SystemRoot || 'C:\\Windows', 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe');
  // the app has no console, cargo has one: PowerShell waits only for a program with a console, and only that one sets its exit code
  const [a, b] = await Promise.all([run(csc, ['/nologo', '/target:winexe', '/out:' + STUB, cs]), run(csc, ['/nologo', '/target:exe', '/out:' + CARGO, cs])]);
  assert.ok(fs.existsSync(STUB) && fs.existsSync(CARGO), 'the made-up programs did not compile: ' + a.stdout + b.stdout);
  // a checkout that is not on main: the launcher leaves it alone, and git's last answer is a 0, as on a real launch
  await run('git', ['init', '-q', '-b', 'side', CHECKOUT]);
  const c = await run('git', ['-C', CHECKOUT, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'x']);
  assert.strictEqual(c.status, 0, c.stderr);
});

describe('the launcher', { concurrency: 4 }, () => {
  test('an up-to-date app opens, with no build and no dialog', async () => {
    const w = world();
    await click(w);
    assert.deepStrictEqual([w.ran(), w.notes()], [['app'], []]);
  });

  for (const newer of ['src-tauri/src/MAP.md', 'ui/a.test.js', 'src-tauri/brief/note.md']) {
    test(`only ${newer} changed, so cargo has nothing to build: the app opens and nothing is said`, async () => {
      const w = world({ newer });
      await click(w);
      assert.deepStrictEqual([w.ran(), w.notes()], [['build', 'app'], []]);
    });
  }

  test('a source file changed: it is built, then opened', async () => {
    const w = world({ newer: 'src-tauri/src/main.rs', build: 'builds' });
    await click(w);
    assert.deepStrictEqual([w.ran(), w.notes()], [['build', 'app'], []]);
  });

  test('cargo built into another folder: the old exe is still refused, with the sentence', async () => {
    const w = world({ newer: 'src-tauri/src/main.rs', build: 'elsewhere' });
    await click(w);
    assert.deepStrictEqual(w.ran(), ['build'], 'an exe cargo did not name was started');
    assert.match(w.notes().join('\n'), /^\[refusing to launch a stale binary\]/);
  });

  test('a build that fails says so and opens the last good one', async () => {
    const w = world({ newer: 'src-tauri/src/main.rs', build: 'fails' });
    await click(w);
    assert.deepStrictEqual(w.ran(), ['build', 'app']);
    assert.match(w.notes().join('\n'), /^\[build failed\]/);
  });

  test('a cargo Windows will not run is a failed build, not a finished one: the last good app opens', async () => {
    const w = world({ newer: 'src-tauri/src/main.rs', cargo: 'damaged' });
    // with no cargo to ask, the launcher looks in the folder's own target
    const own = path.join(w.root, 'src-tauri', 'target', 'release', w.app + '.exe');
    fs.mkdirSync(path.dirname(own), { recursive: true });
    fs.renameSync(w.appExe, own);
    await click(w);
    assert.deepStrictEqual(w.ran(), ['app']);
    assert.match(w.notes().join('\n'), /^\[build failed\]/);
  });

  test('a damaged exe that looks up to date: it is said, with the file and Windows\' own reason', async () => {
    const w = world({ exe: 'damaged' });
    await click(w);
    const said = w.notes();
    assert.strictEqual(said.length, 1, JSON.stringify(said));
    assert.ok(said[0].includes(w.appExe) && /not a valid/i.test(said[0]) && /Nothing has been started/.test(said[0]), said[0]);
  });

  test('a damaged exe after a build with nothing to do: it is said on that path too', async () => {
    const w = world({ exe: 'damaged', newer: 'src-tauri/src/MAP.md' });
    await click(w);
    assert.strictEqual(w.notes().length, 1, JSON.stringify(w.notes()));
    assert.match(w.notes()[0], /not a valid/i);
  });

  for (const newer of [null, 'src-tauri/src/MAP.md']) {
    test(`an app that ends at once with a failure is said, with its code (${newer ? 'after a build' : 'up to date'})`, async () => {
      const w = world({ appExit: -1073741515, newer });
      await click(w);
      assert.strictEqual(w.ran().filter((x) => x === 'app').length, 1);
      assert.strictEqual(w.notes().length, 1, JSON.stringify(w.notes()));
      assert.match(w.notes()[0], /0xC0000135/);
    });
  }

  test('no exe and a build that makes none: it is said', async () => {
    const w = world({ exe: 'none', build: 'fails' });
    await click(w);
    assert.match(w.notes().join('\n'), /\[nothing to start\]/);
  });

  for (const newer of [null, 'src-tauri/src/main.rs']) {
    test(`the launcher's lock is free once the app has started, so a click after closing it is not "already starting" (${newer ? 'after a build' : 'up to date'})`, async () => {
      const w = world({ newer, build: 'builds' }), lock = path.join(w.dir, 'lock.log');
      // the hook check is the long wait after the start: here it only asks, from another process, whether the lock can be taken
      const name = `Local\\zz-${crypto.randomUUID()}`, probe = path.join(w.dir, 'probe.ps1');
      fs.writeFileSync(probe, `$m = New-Object System.Threading.Mutex($false, '${name}'); $g = $false; try { $g = $m.WaitOne(0) } catch [System.Threading.AbandonedMutexException] { $g = $true }\nSet-Content -LiteralPath '${lock}' -Value $g\n`);
      await click(w, [[/'Local\\zz-[^']+'/, `'${name}'`],
        [/\nfunction Invoke-HookCheck\([\s\S]*?\n\}\n/, `\nfunction Invoke-HookCheck { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File '${probe}' }\n`]]);
      assert.strictEqual(fs.readFileSync(lock, 'utf8').trim(), 'True');
    });
  }
});

describe('the dream, beside the launcher', { concurrency: 4 }, () => {
  /** An installed dream: a log whose last run never ended, and a shim that notes each run and stays for `stay` ms. */
  const dream = (w, { stay = 0, last = 'launch' } = {}) => {
    const dir = path.join(w.env.LOCALAPPDATA, 'Consonance'), log = path.join(dir, 'dream_launch.log'), shim = path.join(dir, 'dream_launch.vbs'), ran = path.join(w.dir, 'dreams.log');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(log, `2026-01-02 3:04:05 AM  ${last}\r\n`);
    fs.writeFileSync(shim, `CreateObject("Scripting.FileSystemObject").OpenTextFile("${ran}", 8, True).WriteLine "dream"\r\nWScript.Sleep ${stay}\r\n`);
    const runs = () => (fs.existsSync(ran) ? fs.readFileSync(ran, 'utf8').split('\n').filter((l) => l.trim()).length : 0);
    return { shim, retried: () => /retry:/.test(fs.readFileSync(log, 'utf8')), ran: () => until(() => runs() > 0) };
  };

  test('an interrupted dream is retried when the app is up to date too', async () => {
    const w = world(), d = dream(w);
    await click(w);
    assert.deepStrictEqual([d.retried(), await d.ran(), w.ran()], [true, true, ['app']]);
  });

  test('closing an up-to-date app starts the dream', async () => {
    const w = world(), d = dream(w, { last: 'exit 0' });
    await click(w, [[/\$upMinutes -lt 20/, '$upMinutes -lt 0']]);
    assert.strictEqual(await d.ran(), true);
  });

  test('a dream that is still running is not started again', async () => {
    const w = world({ newer: 'src-tauri/src/MAP.md' }), d = dream(w, { stay: 60000 });
    const shim = spawn('wscript.exe', ['//B', '//Nologo', d.shim], { windowsHide: true, stdio: 'ignore' });
    try {
      assert.ok(await d.ran(), 'the made-up dream did not start');
      await click(w);
      assert.deepStrictEqual([d.retried(), w.ran()], [false, ['build', 'app']]);
    } finally { shim.kill(); }
  });

  test('when nothing can say whether a dream is running, none is started and the app opens', async () => {
    const w = world({ newer: 'src-tauri/src/MAP.md' }), d = dream(w);
    await click(w, [[/\nfunction Get-ClaudeProcessCount/, "\nfunction Get-CimInstance { throw 'no answer' }\nfunction Get-ClaudeProcessCount"]]);
    assert.deepStrictEqual([d.retried(), w.ran()], [false, ['build', 'app']]);
  });
});

describe('a click while the app is open', { concurrency: 4 }, () => {
  // No made-up app has a window: that it has one is swapped in, and so is bringing it forward, which is noted as 'forward'.
  const FORWARD = [/\(New-Object -ComObject WScript\.Shell\)\.AppActivate\(/, "& { Add-Content -LiteralPath $env:FAKE_LOG -Value 'forward' } ("];
  const WINDOW = [/\[int64\]\$p\.MainWindowHandle/, '1'];
  // a leftover: no window, and past the time an app may take to paint one; the pull, which would name it first, is left out
  const LEFTOVER = [[/\$script:GhostGraceSeconds = 30/, '$script:GhostGraceSeconds = 0'], [/\$script:GhostWaitSeconds = 10/, '$script:GhostWaitSeconds = 1'], [/\nUpdate-FromOrigin \$root\n/, '\n']];
  /** The app of world `w` runs for `stay` ms while `fn` does. */
  const open = async (w, fn, stay = 60000) => {
    const p = spawn(w.appExe, [], { env: { ...w.env, FAKE_APP_STAY: String(stay), FAKE_LOG: path.join(w.dir, 'open.log') }, windowsHide: true, stdio: 'ignore' });
    const gone = new Promise((r) => p.once('exit', r));
    try { assert.ok(await until(() => fs.existsSync(path.join(w.dir, 'open.log'))), 'the made-up app did not start'); await fn(); } finally { p.kill(); await gone; }
  };
  /** What a click does with the window open: what ran, and the dialogs. */
  const clickOpen = async (o) => { const w = world(o); await open(w, () => click(w, [FORWARD, WINDOW])); return { ran: w.ran().map((x) => x.trim()), notes: w.notes() }; };
  const MAIN = 'src-tauri/src/main.rs';

  test('up to date: the window comes forward, no second copy starts, nothing is said', async () => {
    assert.deepStrictEqual(await clickOpen({ built: [MAIN] }), { ran: ['forward'], notes: [] });
  });

  for (const newer of ['src-tauri/src/MAP.md', 'ui/term.js.map']) {
    test(`only ${newer} changed, which the app is not built from: the window comes forward and nothing is said`, async () => {
      assert.deepStrictEqual(await clickOpen({ newer, built: [MAIN, 'ui/term.js'] }), { ran: ['forward'], notes: [] });
    });
  }

  for (const [what, o] of [
    ['a source file cargo lists', { newer: MAIN, built: [MAIN] }],
    ['a file listed with "..", mixed slashes, other capitals and a space', { newer: 'ui/a file.js', built: [MAIN, 'SRC-TAURI\\..//UI/A\\ File.js'] }],
    ['a file in a folder cargo lists', { newer: 'src-tauri/brief/note.md', built: [MAIN, 'src-tauri/brief'] }],
    ['Cargo.toml, which cargo leaves out of its list', { newer: 'src-tauri/Cargo.toml', built: [MAIN] }],
    ['a file, and there is no list to look in', { newer: 'src-tauri/src/MAP.md' }],
    ['a file, and the list is another checkout\'s', { newer: 'src-tauri/src/MAP.md', built: ['../../elsewhere/src-tauri/src/main.rs'] }],
    ['a file, and the list is cut short', { newer: 'src-tauri/src/MAP.md', built: [MAIN], listEnd: '' }],
  ]) {
    test(`the build is old (${what}): the note says so`, async () => {
      const r = await clickOpen(o);
      assert.deepStrictEqual([r.ran, r.notes.length], [['forward'], 1], JSON.stringify(r));
      assert.match(r.notes[0], /Your code changed[\s\S]*OLD build/);
    });
  }

  test('a leftover with no window is said, without "Your code changed" when the build is not old', async () => {
    const w = world({ newer: 'src-tauri/src/MAP.md', built: [MAIN] });
    await open(w, () => click(w, LEFTOVER));
    assert.deepStrictEqual([w.ran(), w.notes().length], [[], 1], JSON.stringify(w.notes()));
    assert.match(w.notes()[0], /NO WINDOW[\s\S]*Task Manager/);
    assert.doesNotMatch(w.notes()[0], /code changed|new build/);
  });

  test('an app that has just started and has no window yet is not called "the window you have"', async () => {
    const w = world({ newer: MAIN, built: [MAIN] });
    await open(w, () => click(w, [LEFTOVER[1]]));
    assert.deepStrictEqual([w.ran(), w.notes().length], [[], 1], JSON.stringify(w.notes()));
    assert.match(w.notes()[0], /no window yet/);
    assert.doesNotMatch(w.notes()[0], /window you have/);
  });

  test('an app that is just closing is waited for, and the click then opens the app', async () => {
    const w = world({ newer: 'src-tauri/src/MAP.md', built: [MAIN] });
    await open(w, () => click(w), 6000);
    assert.deepStrictEqual([w.ran(), w.notes()], [['build', 'app'], []]);
  });
});

describe('restore-main.ps1', { concurrency: 4 }, () => {
  const restore = async (w) => {
    const file = path.join(w.root, 'restore-main.ps1');
    fs.writeFileSync(file, swap(fs.readFileSync(path.join(__dirname, 'restore-main.ps1'), 'utf8'), names(w)));
    return ps(file, w.env);
  };

  test('it starts the exe cargo built, wherever cargo puts it', async () => {
    const w = world({ build: 'builds', exe: 'none' });
    const r = await restore(w);
    assert.deepStrictEqual(w.ran(), ['build', 'app'], r.stdout + r.stderr);
    assert.strictEqual(r.status, 0);
  });

  test('it does not say it launched, nor what comes back, when Windows refuses the exe', async () => {
    const w = world({ exe: 'damaged' });
    const r = await restore(w);
    assert.strictEqual(r.status, 1, r.stdout);
    assert.doesNotMatch(r.stdout, /Launch(ing|ed)\.|should resume|restores as/);
    assert.match(r.stdout, /Windows would not start/);
  });

  test('it does not say it launched when the app ends at once with a failure', async () => {
    const w = world({ build: 'builds', appExit: -1073741515 });
    const r = await restore(w);
    assert.match(r.stdout, /0xC0000135/);
    assert.doesNotMatch(r.stdout, /Launched\.|should resume/);
    assert.strictEqual(r.status, 1);
  });

  test('it does not say the kept thread comes back when there was none to keep', async () => {
    const w = world({ build: 'builds' });
    const r = await restore(w);
    assert.match(r.stdout, /nothing to keep/);
    assert.doesNotMatch(r.stdout, /kept fork restores/);
  });
});

describe('dev/rebuild-on-close.ps1', { concurrency: 4 }, () => {
  const rebuild = async (w) => {
    const file = path.join(w.dir, 'repo', 'dev', 'rebuild-on-close.ps1');
    fs.writeFileSync(file, swap(fs.readFileSync(path.join(__dirname, '..', 'dev', 'rebuild-on-close.ps1'), 'utf8'),
      [...names(w), [/"\$env:SystemRoot\\System32\\ie4uinit\.exe"/, `'${STUB}'`]]));
    return ps(file, w.env);
  };

  test('POSITIVE CONTROL: a build that replaced the exe ends in DONE and exit 0', async () => {
    const w = world({ build: 'builds' });
    const r = await rebuild(w);
    assert.match(w.rebuildLog(), /build ok[\s\S]*DONE/);
    assert.strictEqual(r.status, 0);
  });

  for (const [what, o, said] of [['there is no cargo', { cargo: 'none' }, /BUILD FAILED/], ['cargo fails without a line that says error', { build: 'fails quietly' }, /BUILD FAILED/],
    ['cargo had nothing to build, so the exe is the old one', {}, /NOT REBUILT/]]) {
    test(`${what}: it never says build ok or DONE, and the exit code is not 0`, async () => {
      const w = world(o);
      const r = await rebuild(w);
      assert.doesNotMatch(w.rebuildLog(), /build ok|DONE/, w.rebuildLog());
      assert.match(w.rebuildLog(), said);
      assert.strictEqual(r.status, 1, w.rebuildLog());
    });
  }
});

process.on('exit', () => { try { fs.rmSync(base, { recursive: true, force: true, maxRetries: 3 }); } catch { /* a made-up app still closing keeps its folder */ } });
