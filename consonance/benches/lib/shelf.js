'use strict';
/* shelf.js: the heavy files benches need, kept outside git.
 *
 * WHY. A recipe fits in the repository; a big input does not, and a machine with little room must not keep every one. So the card names the file
 * (name, size, sha256), the machine with room keeps one copy, a private repository holds another as a release file, and a machine without a shelf
 * fetches it for one use and drops it after.
 *
 *   bench.js shelve <bench> <file or folder> --name <n> --what "<what it is>" --ours "<who made it, and what can be seen in it>" [--seconds <to make it>]
 *   bench.js use <bench> --<setting> shelf:<n>
 *
 * Shelving again under the same name points the card at the new file. A stored file is named by its sha256, so a new one never overwrites an old one.
 * WHERE is each machine's own setting, in ~/.consonance.json or the environment:
 *   bench_shelf_dir  (CONSONANCE_BENCH_SHELF)       the folder of stored files; not set means this machine fetches
 *   bench_shelf_repo (CONSONANCE_BENCH_SHELF_REPO)  owner/name of the private repository, which has one release called "files"
 * NOT SEEN BY CODE: a picture of somebody else's work, or a private file already copied into scratch under another name. That is what --ours asks. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const scratch = require('../../tools/scratch.js');
const { pidAlive } = require('../../tools/heavy-run.js');
const { KEYS } = require('../../hooks/push-gate.js');
const { isLink, refuse } = require('./tree.js');

const RELEASE = 'files';
const MAX = 2 ** 31;   // GitHub: one release file must be under 2 GiB
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, FILE = /^(?!\.)[\w.-]+$/, SHA = /^[0-9a-f]{64}$/;
const MB = (n) => (n / 1e6).toFixed(1) + ' MB';
const text = (v) => typeof v === 'string' && v.trim().length > 0;

function settings(env = process.env, file = path.join(os.homedir(), '.consonance.json')) {
  let c = {};
  try { c = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) || {}; } catch (e) { if (e.code !== 'ENOENT') throw refuse(file + ' could not be read: ' + e.message); }
  const one = (e, k) => String(env[e] || c[k] || '').trim();
  return { dir: one('CONSONANCE_BENCH_SHELF', 'bench_shelf_dir'), repo: one('CONSONANCE_BENCH_SHELF_REPO', 'bench_shelf_repo') };
}

/** Everything wrong with a card's files. [] is whole, and so is a card with none. */
function problems(files) {
  if (files === undefined) return [];
  if (!files || typeof files !== 'object' || Array.isArray(files)) return ['files: each heavy file by its name'];
  return Object.entries(files).flatMap(([k, f]) => [
    [NAME.test(k), 'lower-case words joined by -'], [f && FILE.test(f.file || ''), 'file: a plain file name'], [f && Number.isSafeInteger(f.bytes) && f.bytes > 0, 'bytes: its size'],
    [f && SHA.test(f.sha256 || ''), 'sha256: 64 hex digits'], [f && text(f.what), 'what: what it is'],
  ].filter(([ok]) => !ok).map(([, why]) => 'files.' + k + ': ' + why));
}

// ---- programs ----
const gh = (args) => spawnSync('gh', args, { encoding: 'utf8', windowsHide: true, timeout: 30 * 60000, maxBuffer: 1 << 26 });
function ask(run, args, what) {
  const r = run(args);
  if (r.error || r.status !== 0) throw refuse(what + ': ' + String(r.error ? r.error.message : r.stderr || r.stdout).trim().slice(0, 300));
  return r.stdout;
}
const needRepo = (repo) => { if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw refuse('no private repository is set for the shelf (bench_shelf_repo in ~/.consonance.json, as owner/name)'); };
// Windows carries its own tar; the one in Git's shell reads C: as the name of another computer.
const TAR = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
function tar(args) {
  const r = spawnSync(TAR, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 });
  if (r.error || r.status !== 0) throw refuse('tar failed: ' + String(r.error ? r.error.message : r.stderr).trim().slice(0, 300));
  return r.stdout;
}

// ---- folders this file makes: what goes in is written down first, and only that is taken away ----
const baseOf = (root) => path.join(root, 'benches', '.shelf');
function openFolder(root) {
  const base = baseOf(root);
  for (const d of [root, path.dirname(base), base]) if (isLink(d)) throw refuse(d + ' is a link, so nothing is fetched into it');
  fs.mkdirSync(base, { recursive: true });
  const id = process.pid + '-' + crypto.randomBytes(5).toString('hex'), list = path.join(base, id + '.json'), files = [], dirs = [''];
  const add = (more, moreDirs = []) => { files.push(...more); dirs.push(...moreDirs); fs.writeFileSync(list, JSON.stringify({ pid: process.pid, files, dirs })); };
  add([]); fs.mkdirSync(path.join(base, id));
  return { dir: path.join(base, id), add, drop: () => drop(root, id) };
}
/** Take away what the list of one folder names, entering no link. -> what is left there, by path; [] is all gone. */
function drop(root, id) {
  const base = baseOf(root), dir = path.join(base, id), list = path.join(base, id + '.json');
  for (const d of [root, path.dirname(base), base, dir]) if (isLink(d)) return [d + ' (a link)'];
  let was; try { was = JSON.parse(fs.readFileSync(list, 'utf8')); } catch (e) { return e.code === 'ENOENT' ? [] : [list + ' (' + e.message + ')']; }
  const left = []; let ours = 0;
  const reach = (rel) => {   // the real path, or null when it is outside, behind a link, or gone
    const p = path.resolve(dir, rel), r = path.relative(dir, p);
    if (r.startsWith('..') || path.isAbsolute(r)) return null;
    for (let d = path.dirname(p); r && d !== dir; d = path.dirname(d)) if (isLink(d)) return null;
    return p;
  };
  for (const f of was.files) {
    const p = reach(f); if (!p) { left.push(path.join(dir, f)); continue; }
    try { if (!fs.lstatSync(p).isFile()) { left.push(p); continue; } fs.chmodSync(p, 0o666); fs.unlinkSync(p); } catch (e) { if (e.code !== 'ENOENT') { left.push(p + ' (' + e.code + ')'); ours++; } }
  }
  const all = new Set(was.dirs); for (const f of [...was.files, ...was.dirs]) for (let d = path.posix.dirname(f); d !== '.' && d !== '/'; d = path.posix.dirname(d)) all.add(d);
  for (const d of [...all].sort((a, b) => b.length - a.length)) {
    const p = reach(d); if (!p || isLink(p)) continue;
    try { fs.rmdirSync(p); } catch (e) { if (e.code !== 'ENOENT' && !d) left.push(p); }
  }
  if (!ours) fs.unlinkSync(list);   // a file that was only open is tried again by the next use
  return left;
}
/** Take away what a stopped run left. */
function sweep(root, alive = pidAlive) {
  const base = baseOf(root); if (isLink(base) || !fs.existsSync(base)) return;
  for (const n of fs.readdirSync(base)) { const m = /^((\d+)-[0-9a-f]+)\.json$/.exec(n); if (m && !alive(Number(m[2]))) drop(root, m[1]); }
}

function walk(dir, rel = '') {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap((e) => {
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) return walk(dir, r);
    if (!e.isFile()) throw refuse(r + ' is a link; the shelf takes files only');
    return [r];
  });
}
/** Unpack into <folder>/<name>, with every path on the list before it is written. */
function unpack(file, folder, name) {
  const rows = tar(['-tf', file]).split(/\r?\n/).filter(Boolean).map((l) => l.replace(/\\/g, '/').replace(/^(\.\/)+/, ''));
  const bad = rows.find((r) => r.startsWith('/') || /^[A-Za-z]:/.test(r) || r.split('/').includes('..')); if (bad) throw refuse('the archive holds a path outside itself: ' + bad);
  const files = rows.filter((r) => r && r !== '.' && !r.endsWith('/')), to = path.join(folder.dir, name);
  folder.add(files.map((f) => name + '/' + f), [name, ...rows.filter((r) => r.endsWith('/')).map((r) => name + '/' + r.slice(0, -1))]);
  fs.mkdirSync(to);
  tar(['-xf', file, '-C', to]);
  const got = new Set(walk(to)), odd = files.find((f) => !got.has(f)); if (odd || got.size !== new Set(files).size) throw refuse('the archive did not unpack to what it lists' + (odd ? ': ' + odd : ''));
  return to;
}

// ---- using ----
/** The file a card names, ready to read, in a folder of this use alone. -> { path, drop }. */
function open(card, name, { root = scratch.scratchRoot(), where = settings(), run = gh, log = () => {}, alive } = {}) {
  const f = Object.hasOwn(card.files || {}, name) ? card.files[name] : null;
  if (!f) throw refuse(card.name + ' names no heavy file ' + JSON.stringify(name) + '; it names: ' + (Object.keys(card.files || {}).join(', ') || 'none'));
  const bad = problems({ [name]: f }); if (bad.length) throw refuse(bad.join('\n'));
  const called = name + ' (' + f.file + ', ' + MB(f.bytes) + ')', stored = where.dir ? path.join(where.dir, f.sha256) : '';
  if (stored && !fs.existsSync(where.dir)) throw refuse(called + ' cannot be had: this machine\'s shelf, ' + where.dir + ', is not there. Is the drive in?');
  if (stored && !fs.existsSync(stored)) throw refuse(called + ' is not on this machine\'s shelf, ' + where.dir);
  if (!stored) needRepo(where.repo);
  sweep(root, alive);
  const folder = openFolder(root), t0 = Date.now();
  try {
    const here = path.join(folder.dir, f.sha256);
    folder.add([f.sha256]);
    if (stored) fs.copyFileSync(stored, here); else ask(run, ['release', 'download', RELEASE, '-R', where.repo, '-p', f.sha256, '-D', folder.dir], called + ' could not be fetched');
    if (!fs.existsSync(here)) throw refuse(called + ' could not be fetched: nothing came');
    const got = scratch.hashFile(here);
    if (got.sha256 !== f.sha256 || got.bytes !== f.bytes) throw refuse(called + ' is not the file the card names: ' + got.bytes + ' bytes, sha256 ' + got.sha256 + '. The copy was removed' + (stored ? '; the shelf\'s own, ' + stored + ', is damaged' : ''));
    let at;
    if (f.file.endsWith('.tar')) { at = unpack(here, folder, name); fs.unlinkSync(here); } else { at = path.join(folder.dir, f.file); folder.add([f.file]); fs.renameSync(here, at); }
    const s = (Date.now() - t0) / 1000;
    log(called + (stored ? ': from the shelf in ' : ': fetched in ') + s.toFixed(1) + ' s' + (f.seconds ? '; making it takes ' + f.seconds + ' s' + (s > f.seconds ? ', so MAKE IT INSTEAD' : '') : ''));
    return { path: at, drop: folder.drop };
  } catch (e) { folder.drop(); throw e; }
}
/** Settings with every shelf:<name> turned into a path. -> { inputs, drop }; drop says what it had to leave. */
function resolve(card, inputs, opts) {
  const out = { ...inputs }, held = [], dropAll = () => held.flatMap((h) => h.drop());
  try { for (const [k, v] of Object.entries(inputs)) if (String(v).startsWith('shelf:')) { const h = open(card, v.slice(6), opts); held.push(h); out[k] = h.path; } } catch (e) { dropAll(); throw e; }
  return { inputs: out, drop: dropAll };
}

// ---- what may not go up ----
const GAME = /\.(kn5|acd|ksanim|bank|ai|vao-patch|knh)$|^(ui_car|ui_track|ui_skin)\.json$|^(surfaces|models[\w-]*|car|collider|tyres|engine|drivetrain|suspensions|aero)\.ini$|\.(lut|rto)$/i;
const PRIVATE = /^\.env|\.(pem|key|pfx|p12|kdbx|jsonl|sqlite|db)$|^id_(rsa|ed25519|ecdsa)|credential|^cookies$|^\.git(config)?$|^\.consonance\.json$/i;
const PACKED = /\.(zip|7z|rar|gz|tgz|bz2|xz|zst|cab|tar)$/i;
const FIRST = [['73633639', 'a game model'], ['504b0304', 'an archive'], ['1f8b', 'an archive'], ['377abcaf', 'an archive'], ['52617221', 'an archive'], ['28b52ffd', 'an archive'], ['fd377a58', 'an archive'], ['425a68', 'an archive']];
const MAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|net|org|io|ca)(?![A-Za-z0-9])/g, MAIL_OK = /^noreply@|users\.noreply\.github\.com$/i;
const hasMail = (s) => (s.match(MAIL) || []).some((a) => !MAIL_OK.test(a));
/** Why a file or folder may not go up by where it stands, or null. The path runs from the scratch folder down, so it does not matter which folder is shelved. */
function whyNotPath(where) {
  const parts = where.split(/[\\/]/);
  if (/(^|\/)content\/(cars|tracks)(\/|$)/i.test(parts.join('/'))) return 'it is a car or track file';
  if (parts.some((p) => PRIVATE.test(p) || /^private$/i.test(p))) return 'it is a private kind of file';
  return parts.some(hasMail) ? 'its name holds an email address' : null;
}
/** Why this file may not go up, or null. A key is named by its kind and never shown. */
function whyNot(file, where) {
  const base = where.split(/[\\/]/).at(-1), no = GAME.test(base) ? 'it is a car or track file' : whyNotPath(where); if (no) return no;
  if (PACKED.test(base)) return 'it is packed, so it cannot be looked into; unpack it first';
  const fd = fs.openSync(file, 'r'), buf = Buffer.alloc(1 << 24); let keep = '', isText = null;
  try {
    for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null));) {
      const b = buf.subarray(0, n);
      if (isText === null) {
        const hex = b.subarray(0, 8).toString('hex'), m = FIRST.find(([h]) => hex.startsWith(h)); if (m) return 'it is ' + m[1] + ' by its first bytes';
        if (b.subarray(257, 262).toString('latin1') === 'ustar') return 'it is an archive by its first bytes';
        isText = /^(fffe|feff)/.test(hex) || !b.subarray(0, 8192).includes(0);
      }
      const raw = keep + b.toString('latin1'), plain = raw.replace(/\0/g, '');   // without the zero bytes: how a UTF-16 file spells its text
      const k = KEYS.find((x) => x.re.test(raw) || x.re.test(plain)); if (k) return 'it holds a credential: ' + k.kind;
      if (isText && hasMail(plain)) return 'it holds an email address';
      keep = raw.slice(-8192);
    }
  } finally { fs.closeSync(fd); }
  return null;
}

// ---- shelving ----
/** The card's text with its files block replaced; every other line stays as it was. */
function cardWith(was, files) {
  const eol = was.includes('\r\n') ? '\r\n' : '\n', want = { ...JSON.parse(was), files };
  const block = ['  "files": {', Object.entries(files).map(([k, f]) => '    ' + JSON.stringify(k) + ': ' + JSON.stringify(f)).join(',' + eol), '  },', ''].join(eol);
  const now = was.replace(/^  "files": \{\r?\n(?:    .*\r?\n)*  \},\r?\n/m, '').replace(/^  "out":/m, () => block + '  "out":');
  const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
  let ok = false; try { ok = same(JSON.parse(now), want); } catch { /* said below */ }
  if (!ok) throw refuse('the card could not be changed in place; put this in it by hand:\n' + block);
  return now;
}
function shelve(card, src, { name, what, ours, seconds } = {}, { root = scratch.scratchRoot(), where = settings(), run = gh, log = () => {}, max = MAX } = {}) {
  if (!NAME.test(name || '')) throw refuse('--name: what the card calls it, lower-case words joined by -');
  if (!text(what)) throw refuse('--what: one line saying what it is');
  if (!text(ours)) throw refuse('--ours: who made it, and what can be seen in it. Nobody else\'s car or track, and nothing private, goes up');
  if (seconds !== undefined && !(Number(seconds) > 0)) throw refuse('--seconds: how long it took to make, above 0');
  if (!where.dir) throw refuse('this machine has no shelf (bench_shelf_dir in ~/.consonance.json); files are shelved where they are kept');
  if (!fs.existsSync(where.dir)) throw refuse('this machine\'s shelf, ' + where.dir + ', is not there. Is the drive in?');
  needRepo(where.repo);
  const from = path.resolve(src); if (!fs.existsSync(from)) throw refuse('there is no ' + from);
  const real = fs.realpathSync.native(from), inside = path.relative(fs.realpathSync.native(root), real);
  if (isLink(from) || !inside || inside.startsWith('..') || path.isAbsolute(inside)) throw refuse(from + ' is not in the scratch folder (' + root + '). Only what was made or copied there on purpose goes up');
  sweep(root);
  const folder = openFolder(root), isDir = fs.statSync(from).isDirectory(), file = isDir ? name + '.tar' : path.basename(from);
  if (!FILE.test(file)) throw refuse('its name holds more than letters, digits, dot, _ and -: ' + file);
  try {
    // One copy is made, looked into, hashed and sent: what was read is what goes up.
    const copy = path.join(folder.dir, 'copy'); folder.add(['copy']);
    if (isDir) { walk(from); tar(['-cf', copy, '-C', from, '.']); } else { if (fs.statSync(from).size >= max) throw refuse(tooBig(file, fs.statSync(from).size, max)); fs.copyFileSync(from, copy); }
    const { sha256, bytes } = scratch.hashFile(copy);
    if (!bytes) throw refuse(file + ' is empty');
    if (bytes >= max) throw refuse(tooBig(file, bytes, max));
    const judge = (where, no) => { if (no) throw refuse('not shelved: ' + where + ': ' + no + '. Nothing was sent'); };
    let looked = 1;
    if (file.endsWith('.tar')) {
      const d = unpack(copy, folder, 'look'), files = walk(d); looked = files.length;
      for (const r of ['', ...fs.readdirSync(d, { recursive: true })]) judge(path.join(inside, r), whyNotPath(path.join(inside, r)));   // folders too: an empty one goes up by its name
      for (const r of files) judge(path.join(inside, r), whyNot(path.join(d, r), path.join(inside, r)));
    } else judge(inside, whyNot(copy, inside));

    const seen = ask(run, ['repo', 'view', where.repo, '--json', 'visibility', '-q', '.visibility'], 'GitHub did not say whether the repository is private, so nothing was sent').trim();
    if (seen !== 'PRIVATE') throw refuse('nothing was sent: the repository is ' + (seen || 'of unknown visibility') + ', not PRIVATE');

    const stored = path.join(where.dir, sha256);
    if (!fs.existsSync(stored)) {
      const part = stored + '.part-' + process.pid;
      try { fs.copyFileSync(copy, part, fs.constants.COPYFILE_EXCL); if (scratch.hashFile(part).sha256 !== sha256) throw refuse('the copy on the shelf came out wrong; nothing was sent'); fs.renameSync(part, stored); } finally { fs.rmSync(part, { force: true }); }
      fs.chmodSync(stored, 0o444);
    } else if (scratch.hashFile(stored).sha256 !== sha256) throw refuse('the shelf\'s copy, ' + stored + ', is damaged. Look at it; nothing was sent');

    const there = () => JSON.parse(ask(run, ['release', 'view', RELEASE, '-R', where.repo, '--json', 'assets'], 'the release could not be read')).assets.find((a) => a.name === sha256);
    const whole = (a) => a && a.size === bytes && a.digest === 'sha256:' + sha256;
    const t0 = Date.now(), had = whole(there());
    if (!had) {   // clobber takes away only a broken upload of this same file: the name is its hash
      ask(run, ['release', 'upload', RELEASE, stored, '-R', where.repo, '--clobber'], 'the upload failed');
      if (!whole(there())) throw refuse('GitHub does not have the whole file after the upload, so the card was not changed. Run it again');
    }
    const up = (Date.now() - t0) / 1000, entry = { file, bytes, sha256, what, ours, ...(seconds === undefined ? {} : { seconds: Number(seconds) }) }, at = path.join(card.dir, 'bench.json');
    fs.writeFileSync(at, cardWith(fs.readFileSync(at, 'utf8'), { ...card.files, [name]: entry }));
    log(name + ': ' + MB(bytes) + ', ' + looked + ' files looked into; ' + (had ? 'already in the repository' : 'sent in ' + up.toFixed(1) + ' s') + '. Commit the card: ' + at);
    return { entry, stored, sent: !had, seconds: up };
  } finally { folder.drop(); }
}
const tooBig = (file, bytes, max) => file + ' is ' + MB(bytes) + ' and GitHub takes release files under ' + MB(max) + '. Make it smaller, or shelve it as several folders';

/** The lines bench.js show adds for a card that names heavy files. */
const listed = (card) => Object.entries(card.files || {}).map(([k, f], i) => (i ? '' : '\n\nHeavy files, given to a setting as shelf:<name>') + '\n  ' + k.padEnd(18) + f.what + ' (' + MB(f.bytes) + ')').join('');

module.exports = { listed, settings, problems, open, resolve, shelve, drop, sweep, whyNot, cardWith, baseOf, MAX };
