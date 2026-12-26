'use strict';
/* tree.js: what the benches that run a project's tests share: a standing checkout inside the station, and one way to run tests and read them.
 *
 * WHY A STANDING CHECKOUT. Adding a worktree writes every file each time. A checkout that stays, moved from commit to commit, writes only the
 * files that differ, and its path never changes, so a warm Rust build stays warm.
 * WHY ONE READER OF RESULTS. The home-made scripts each read test output their own way. Three wrong readings came up again and again: a build
 * that failed counted as a test that failed, a filter that matched nothing counted as a pass, and an exit code read with no test named. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const TOOLS = path.join(__dirname, '..', '..', 'tools');
const { tempEnv } = require(path.join(TOOLS, 'scratch.js'));

const refuse = (why) => Object.assign(new Error(why), { refused: true });
const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

/** The environment without git's own variables. Git sets GIT_DIR and others for whatever a hook starts, and they beat -C and the current folder: a bench
 *  started from a hook would work on the caller's checkout. Git names them itself, so a new one is covered. Windows reads names in any case. */
let gitsOwn;
function ownEnv(env = process.env) {
  if (!gitsOwn) {
    const r = spawnSync('git', ['rev-parse', '--local-env-vars'], { encoding: 'utf8', windowsHide: true });
    if (r.error) throw r.error;
    const names = r.stdout.split(/\s+/).filter(Boolean);
    if (r.status !== 0 || !names.includes('GIT_DIR')) throw new Error('git did not name its own variables, so nothing was started: ' + r.stderr);
    gitsOwn = new Set(names);
  }
  return Object.fromEntries(Object.entries(env).filter(([k]) => !gitsOwn.has(k.toUpperCase())));
}
function tryGit(dir, args) {
  return spawnSync('git', ['-C', dir, '-c', 'core.longpaths=true', '-c', 'core.hooksPath=' + path.join(__dirname, 'no-hooks'), ...args], { encoding: 'utf8', env: ownEnv(), maxBuffer: 1 << 28, windowsHide: true });
}
function git(dir, args) {
  const r = tryGit(dir, args);
  if (r.error) throw r.error;
  if (r.status !== 0) throw refuse('git ' + args.slice(0, 3).join(' ') + ' failed in ' + dir + ': ' + (r.stderr || r.stdout).trim());
  return r.stdout;
}

// ---- links: a link inside a bench's folder is taken away as a link; what it points at is never entered ----
const isLink = (p) => { try { return fs.lstatSync(p).isSymbolicLink(); } catch (e) { if (e.code === 'ENOENT') return false; throw e; } };
/** Take away every link in dir (dir itself included), entering none. -> how many */
function cutLinks(dir) {
  if (isLink(dir)) { fs.unlinkSync(dir); return 1; }
  let n = 0, es;
  try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return 0; throw e; }
  for (const e of es) { const p = path.join(dir, e.name); if (e.isSymbolicLink()) { fs.unlinkSync(p); n++; } else if (e.isDirectory()) n += cutLinks(p); }
  return n;
}
function removeInside(base, p) {
  const rel = path.relative(base, p);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('not inside ' + base + ': ' + p);
  for (let d = path.dirname(p); d !== base; d = path.dirname(d)) if (isLink(d)) { fs.unlinkSync(d); return; }   // the way there was a link: it goes, and p was never ours
  cutLinks(p);
  fs.rmSync(p, { recursive: true, force: true });
}

// ---- the standing checkout ----
/** What differs from the commit it stands on, as git's own lines. [] is clean. A leftover a build writes (ignored files) counts too. */
function dirt(tree) {
  return git(tree, ['status', '--porcelain=v1', '-z', '--ignored', '--no-renames']).split('\0').filter(Boolean).map((l) => ({ state: l.slice(0, 2), file: l.slice(3) }));
}
function clean(tree) {
  const left = dirt(tree);
  for (const d of left) if (d.state === '??' || d.state === '!!') removeInside(tree, path.join(tree, d.file));
  if (left.some((d) => d.state !== '??' && d.state !== '!!')) git(tree, ['reset', '--hard', '-q']);
}
/** What a stopped run left in a station: changed or extra files in its checkouts, or a test's own folder. */
function leftIn(station) {
  return fs.readdirSync(station).flatMap((n) => {
    if (n === 'work') return ['the temp folder of a run'];
    if (!n.startsWith('tree-')) return [];
    if (!fs.existsSync(path.join(station, n, '.git'))) return [n + ' (half made)'];
    return dirt(path.join(station, n)).map((d) => d.file);
  });
}
const repoOf = (dir) => {
  const r = tryGit(dir, ['rev-parse', '--path-format=absolute', '--show-toplevel', '--git-common-dir']);
  if (r.error) throw r.error;
  if (r.status !== 0) throw refuse(dir + ' is not in a git checkout');
  const [top, common] = r.stdout.trim().split(/\r?\n/);
  return { top, common };
};
const commitOf = (repo, ref) => {
  const r = tryGit(repo, ['rev-parse', '--verify', '--quiet', '--end-of-options', ref + '^{commit}']);
  if (r.status !== 0) throw refuse('no commit called ' + JSON.stringify(ref) + ' in ' + repo);
  return r.stdout.trim();
};
/** The station's checkout of this repository, made the first time. One per repository, so two projects do not fight over it. */
function openTree(station, repo) {
  const { top, common } = repoOf(repo);
  const tree = path.join(station, 'tree-' + crypto.createHash('sha1').update(path.resolve(common).toLowerCase()).digest('hex').slice(0, 6));
  if (isLink(tree)) throw refuse(tree + ' is a link, so the bench will not work in it. Take it away: bench.js reset, with this bench\'s name');
  let made = false;
  if (!fs.existsSync(path.join(tree, '.git'))) { git(top, ['worktree', 'add', '--detach', '-q', tree, 'HEAD']); made = true; }
  return { tree, top, made };
}
/** Stand the checkout on a version: a commit, or several joined with + (a trial merge). -> null, or why it could not be made. */
function stand(tree, top, version) {
  const [first, ...rest] = version.split('+').map((s) => s.trim());
  clean(tree);
  git(tree, ['checkout', '--detach', '--force', '-q', commitOf(top, first)]);
  for (const ref of rest) {
    const sha = commitOf(top, ref);
    const r = tryGit(tree, ['-c', 'user.name=bench', '-c', 'user.email=bench@localhost', '-c', 'commit.gpgsign=false', 'merge', '--no-ff', '-q', '-m', 'bench: trial merge', sha]);
    if (r.status !== 0) {
      const files = git(tree, ['diff', '--name-only', '--diff-filter=U']).trim().split(/\r?\n/).filter(Boolean);
      git(tree, ['reset', '--hard', '-q']);
      return files.length ? 'merging ' + ref + ' conflicts in ' + files.join(', ') : 'merging ' + ref + ' failed: ' + (r.stderr || r.stdout).trim();
    }
  }
  return null;
}
/** Lay the caller's own checkout over the tree as it is now, uncommitted work included. */
function layWorking(top, tree) {
  const changed = git(top, ['diff', '--name-only', '--no-renames', '-z', 'HEAD']).split('\0').concat(git(top, ['ls-files', '-o', '--exclude-standard', '-z']).split('\0')).filter(Boolean);
  for (const f of changed) {
    const from = path.join(top, f), to = path.join(tree, f);
    if (!fs.existsSync(from)) { fs.rmSync(to, { force: true }); continue; }
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
  }
  return changed.length;
}
function insideTree(tree, rel) {
  const p = path.resolve(tree, rel), r = path.relative(tree, p);
  if (!r || r.startsWith('..') || path.isAbsolute(r)) throw refuse('a file must be a path inside the project, got ' + JSON.stringify(rel));
  return p;
}

// ---- running tests ----
const plain = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');
/** -> { state: 'green' | 'red' | 'none', why, results: Map(name -> 'ok' | 'fail') }. 'none': no test gave an answer, which is neither. */
function readNode(file, exit, out) {
  const results = new Map(), text = plain(out);
  const put = (name, ok) => { const k = file + ' > ' + name.trim(); if (!ok || !results.has(k)) results.set(k, ok ? 'ok' : 'fail'); };
  for (const line of text.split(/\r?\n/)) {
    let m;
    if ((m = /^\s*([✔✖]) (.+?)(?: \([\d.]+m?s\))?(?: # .*)?$/.exec(line))) { if (m[2] !== 'failing tests:') put(m[2], m[1] === '✔'); }
    else if ((m = /^\s*(not ok|ok) \d+ - (.+?)(?:\s+# .*)?$/.exec(line))) put(m[2], m[1] === 'ok');
    else if ((m = /^\s*(PASS|FAIL|ok|not ok)[:\s]\s*(\S.*)$/.exec(line))) put(m[2], /^(PASS|ok)$/.test(m[1]));
  }
  if (exit === 0) { const bad = [...results.values()].includes('fail'); if (!results.size) results.set(file + ' > (exit 0, no test named)', 'ok'); return { state: bad ? 'red' : 'green', results }; }
  if (!results.size && /SyntaxError|Cannot find module|ERR_MODULE_NOT_FOUND/.test(text)) return { state: 'none', why: file + ' did not load', results };
  if (![...results.values()].includes('fail')) results.set(file + ' > (exit ' + exit + ', no test named)', 'fail');
  return { state: 'red', results };
}
function readCargo(exit, out) {
  const results = new Map(), text = plain(out);
  for (const m of text.matchAll(/^test (\S+)(?: - should panic)? \.\.\. (ok|FAILED)/gm)) results.set(m[1], m[2] === 'ok' ? 'ok' : 'fail');
  if (/error: could not compile|error: failed to (?:run|parse)|error: no such/.test(text)) return { state: 'none', why: 'it did not build', results };
  const ran = [...text.matchAll(/^running (\d+) tests?/gm)].reduce((n, m) => n + Number(m[1]), 0);
  if (!ran) return { state: 'none', why: exit === 0 ? 'the filter matched no test' : 'cargo ended with ' + exit + ' before any test ran', results };
  // Output printed in the middle of a line hides that test's row; cargo's own list of failures at the end still names it.
  for (const block of text.matchAll(/^failures:\r?\n((?: {4}\S+\r?\n)+)/gm)) for (const n of block[1].trim().split(/\s+/)) results.set(n, 'fail');
  if (exit !== 0 && ![...results.values()].includes('fail')) results.set('(cargo exit ' + exit + ', no test named)', 'fail');
  return { state: exit === 0 ? 'green' : 'red', results };
}

function run(cmd, args, { cwd, env, timeoutMs }) {
  return new Promise((done) => {
    const c = spawn(cmd, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const bits = []; let late = false;
    c.stdout.on('data', (b) => bits.push(b)); c.stderr.on('data', (b) => bits.push(b));
    const t = setTimeout(() => { late = true; if (process.platform === 'win32') spawnSync('taskkill', ['/T', '/F', '/PID', String(c.pid)], { windowsHide: true }); else c.kill('SIGKILL'); }, timeoutMs);
    c.on('error', (e) => { clearTimeout(t); done({ exit: -1, out: String(e.message), late }); });
    c.on('close', (code) => { clearTimeout(t); done({ exit: code === null ? -1 : code, out: Buffer.concat(bits).toString('utf8'), late }); });
  });
}
const words = (s) => (s.match(/"[^"]*"|\S+/g) || []).map((w) => w.replace(/^"(.*)"$/, '$1'));
function cargoExe() {
  const own = path.join(process.env.CARGO_HOME || path.join(os.homedir(), '.cargo'), 'bin', process.platform === 'win32' ? 'cargo.exe' : 'cargo');
  return fs.existsSync(own) ? own : 'cargo';
}

/** The settings every test-running bench takes. A card lists the ones it offers; this reads them. */
function testSpec(inputs) {
  const spec = { node: list(inputs.node), cargo: inputs.cargo || '', cargoDir: inputs['cargo-dir'] || '', home: inputs.home || 'real', minutes: Number(inputs.minutes || 30) };
  if (!(spec.minutes > 0)) throw refuse('minutes must be a number above 0, got ' + JSON.stringify(inputs.minutes));
  if (spec.home !== 'real' && spec.home !== 'empty' && !(fs.existsSync(spec.home) && fs.statSync(spec.home).isDirectory())) throw refuse('home is real, empty, or a folder to copy; there is no folder ' + spec.home);
  return spec;
}
/** Take the room's lock for a run that needs it, and give way to whoever is at the machine. A child of this process keeps the priority. */
function beHeavy(specs, label, on = '') {   // on: the checkout it works on; two runs on one checkout wait for each other, wherever they were typed. Else the folder it was typed in
  try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* the run is the same, only less polite */ }
  if (specs.some((s) => s.cargo || s.node.length > 3)) require(path.join(TOOLS, 'heavy-run.js')).hold({ cmd: label, ...(on ? { tree: process.platform === 'win32' ? path.resolve(on).toLowerCase() : path.resolve(on) } : {}) });
}

/** Run the spec's tests in the tree. Each run gets its own temp folder in the station (and its own home folder when asked), cleared after. */
async function runTests(spec, { tree, station, logDir, label }) {
  if (!spec.node.length && !spec.cargo) throw refuse('no tests named: give node (test files) or cargo (the words after cargo)');
  const work = path.join(station, 'work');
  removeInside(station, work);
  fs.mkdirSync(path.join(work, 'tmp'), { recursive: true });
  fs.mkdirSync(logDir, { recursive: true });
  const env = { ...ownEnv(), ...tempEnv(path.join(work, 'tmp')) };
  delete env.NODE_TEST_CONTEXT;   // a test file started below a test runner prints no names when it inherits this
  if (spec.home !== 'real') {
    const home = path.join(work, 'home');
    if (spec.home === 'empty') fs.mkdirSync(home); else fs.cpSync(spec.home, home, { recursive: true });
    Object.assign(env, { HOME: home, USERPROFILE: home, CARGO_HOME: env.CARGO_HOME || path.join(os.homedir(), '.cargo'), RUSTUP_HOME: env.RUSTUP_HOME || path.join(os.homedir(), '.rustup') });
  }
  const t0 = Date.now(), parts = [], timeoutMs = spec.minutes * 60000;
  const keep = (name, r, read) => {
    fs.writeFileSync(path.join(logDir, (label + '.' + name).replace(/[^A-Za-z0-9._-]+/g, '-').slice(-120) + '.log'), r.out);
    parts.push(r.late ? { state: 'none', why: name + ' was stopped at ' + spec.minutes + ' min', results: new Map() } : read);
  };
  try {
    const todo = [...spec.node];
    await Promise.all([1, 2, 3].map(async () => {
      for (let f; (f = todo.shift());) {
        if (!fs.existsSync(insideTree(tree, f))) { parts.push({ state: 'none', why: 'there is no ' + f + ' in this version', results: new Map() }); continue; }
        const r = await run(process.execPath, [f], { cwd: tree, env, timeoutMs });
        keep(f, r, readNode(f, r.exit, r.out));
      }
    }));
    if (spec.cargo) {
      const dir = [spec.cargoDir, 'consonance/src-tauri', 'src-tauri', '.'].filter(Boolean).map((d) => path.join(tree, d)).find((d) => fs.existsSync(path.join(d, 'Cargo.toml')));
      if (!dir) parts.push({ state: 'none', why: 'no Cargo.toml found; name its folder with cargo-dir', results: new Map() });
      else { const r = await run(cargoExe(), words(spec.cargo), { cwd: dir, env, timeoutMs }); keep('cargo', r, readCargo(r.exit, r.out)); }
    }
  } finally { removeInside(station, work); }
  const results = new Map(parts.flatMap((p) => [...p.results]));
  const none = parts.filter((p) => p.state === 'none');
  const names = (s) => [...results].filter(([, v]) => v === s).map(([k]) => k).sort();
  return { state: none.length ? 'none' : parts.some((p) => p.state === 'red') ? 'red' : 'green', why: none.map((p) => p.why).join('; '), results, ok: names('ok'), fails: names('fail'), seconds: Math.round((Date.now() - t0) / 100) / 10 };
}

module.exports = { refuse, list, ownEnv, git, repoOf, commitOf, isLink, cutLinks, removeInside, dirt, leftIn, clean, openTree, stand, layWorking, insideTree, readNode, readCargo, testSpec, beHeavy, runTests };
