'use strict';
const path = require('path'), cp = require('child_process'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const sv = require(path.join(process.argv[2], 'consonance/tools/second-vantage.js'));
function repo(name) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), `d679dbg-${name}-`)); const git = (...a) => cp.spawnSync('git', a, { cwd: dir, encoding: 'utf8', windowsHide: true });
  git('init', '-q'); fs.writeFileSync(path.join(dir, 'f.dat'), `${name} 0\n`); git('add', 'f.dat'); git('-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'c0'); return { dir, git }; }
for (const [name, want] of [['digits', /^[0-9]{7}$/], ['letters', /^[a-f]{7}$/]]) {
  const r = repo(name); const tree = r.git('rev-parse', 'HEAD^{tree}').stdout.trim(); const who = 't <t@t> 1700000000 +0000';
  let n = 0, sha; for (;; n++) { const body = `tree ${tree}\nauthor ${who}\ncommitter ${who}\n\nforged ${n}\n`; sha = crypto.createHash('sha1').update(`commit ${Buffer.byteLength(body)}\0${body}`).digest('hex'); if (want.test(sha.slice(0, 7))) break; }
  const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_AUTHOR_DATE: '1700000000 +0000', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t', GIT_COMMITTER_DATE: '1700000000 +0000' };
  const made = cp.spawnSync('git', ['-c', 'commit.gpgsign=false', 'commit-tree', tree, '-m', `forged ${n}`], { cwd: r.dir, encoding: 'utf8', env }).stdout.trim();
  const s7 = sha.slice(0, 7);
  const ce = (d) => cp.spawnSync('git', ['cat-file', '-e', `${s7}^{commit}`], { cwd: d, encoding: 'utf8' });
  const inOther = ce(r.dir), inRepo = ce(sv.REPO);
  console.log(name, 'n', n, 'short', s7, 'made==sha', made === sha, '| in other', inOther.status, inOther.stderr.trim().slice(0, 120), '| in REPO', inRepo.status, inRepo.stderr.trim().slice(0, 120));
}
