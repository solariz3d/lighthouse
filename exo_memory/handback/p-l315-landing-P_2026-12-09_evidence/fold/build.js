// build.js (fold: da8901b) <result.json>: pane P's L315 build wrapper (from L259's) (scratch). Run with cwd = the t180 worktree, under heavy-run.
// Refuses if his builder is running or HEAD is not da8901b. Runs src-tauri/release.cjs, then keeps P-named copies of the exe and the
// installer (never overwriting), hashes all four, and puts back Cargo.toml only if the build changed nothing in it but line endings.
'use strict';
const { spawnSync, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const WT = process.cwd(), OUT = path.resolve(process.argv[2]);
const res = { started: new Date().toISOString(), wt: WT };
const save = () => fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const git = (...a) => execFileSync('git', a, { cwd: WT, encoding: 'utf8' });

const tl = execFileSync('tasklist', ['/FI', 'IMAGENAME eq t180-track-builder.exe', '/NH'], { encoding: 'utf8' });
res.tasklistBefore = tl.trim();
if (/t180-track-builder\.exe/i.test(tl)) { res.refused = 'his builder is running: nothing built'; save(); console.log(res.refused); process.exit(5); }
res.head = git('rev-parse', 'HEAD').trim();
if (res.head !== 'da8901bfa814104cdc64d2f034764abe119eaec2') { res.refused = `HEAD is ${res.head}, not da8901b`; save(); console.log(res.refused); process.exit(6); }
res.statusBefore = git('status', '--porcelain');
save();

const t0 = Date.now();
const r = spawnSync(process.execPath, ['src-tauri/release.cjs'], { cwd: WT, stdio: 'inherit' });
res.releaseExit = r.status; res.buildSec = Math.round((Date.now() - t0) / 1000); res.ended = new Date().toISOString();
if (r.status !== 0) { save(); console.log(`release.cjs exit ${r.status}`); process.exit(r.status || 1); }

const conf = JSON.parse(fs.readFileSync(path.join(WT, 'src-tauri', 'tauri.conf.json'), 'utf8'));
const target = process.env.CARGO_TARGET_DIR || path.join(WT, 'src-tauri', 'target');
const exe = path.join(target, 'release', 't180-track-builder.exe');
const setup = path.join(target, 'release', 'bundle', 'nsis', `${conf.productName}_${conf.version}_x64-setup.exe`);
const exeCopy = exe.replace(/\.exe$/, '.p-l315-da8901b.exe'), setupCopy = setup.replace(/\.exe$/, '.p-l315-da8901b.exe');
fs.copyFileSync(exe, exeCopy, fs.constants.COPYFILE_EXCL);
fs.copyFileSync(setup, setupCopy, fs.constants.COPYFILE_EXCL);
res.files = [exe, setup, exeCopy, setupCopy].map((f) => ({ f, bytes: fs.statSync(f).size, mtime: fs.statSync(f).mtime.toISOString(), sha256: sha(f) }));
res.copiesMatch = res.files[0].sha256 === res.files[2].sha256 && res.files[1].sha256 === res.files[3].sha256;

res.statusAfterBuild = git('status', '--porcelain');
const onlyEol = spawnSync('git', ['diff', '--ignore-cr-at-eol', '--quiet', '--', 'src-tauri/Cargo.toml'], { cwd: WT }).status === 0;
if (/Cargo\.toml/.test(res.statusAfterBuild) && onlyEol) { git('checkout', '--', 'src-tauri/Cargo.toml'); res.cargoTomlRestored = 'line endings only; checked out'; }
res.statusAfter = git('status', '--porcelain');
save();
console.log(JSON.stringify(res, null, 1));
