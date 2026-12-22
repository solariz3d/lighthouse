'use strict';
/* fixture.js: a tiny real project with its own git history, for the benches' short examples: a node test, a plain script, a Rust crate. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const scratch = require('../../tools/scratch.js');
const bench = require('../bench.js');
const { ownEnv } = require('./tree.js');

const FILES = {
  'sum.js': "exports.sum = (a, b) => a + b;\nexports.same = (a, b) => a === b;\nexports.home = () => require('os').homedir();\n",
  'sum.test.js': "const { test } = require('node:test');\nconst assert = require('node:assert');\nconst s = require('./sum.js');\ntest('adds', () => assert.strictEqual(s.sum(2, 3), 5));\ntest('tells equal from not', () => { assert.ok(s.same(1, 1)); assert.ok(!s.same(1, 2)); });\n",
  'plain.test.js': "const s = require('./sum.js');\nconst ok = s.sum(1, 1) === 2;\nconsole.log((ok ? 'PASS' : 'FAIL') + ' one and one');\nprocess.exit(ok ? 0 : 1);\n",
  'home.test.js': "const { test } = require('node:test');\nconst assert = require('node:assert');\nconst fs = require('fs');\ntest('home is empty', () => assert.deepStrictEqual(fs.readdirSync(require('./sum.js').home()), []));\n",
  'src-tauri/Cargo.toml': '[package]\nname = "tiny"\nversion = "0.1.0"\nedition = "2021"\n',
  'src-tauri/src/lib.rs': '/// Half of a number.\npub fn half(n: u32) -> u32 { n / 2 }\npub fn twice(n: u32) -> u32 { n * 2 }\n\n#[cfg(test)]\nmod tests {\n    #[test]\n    fn halves() { assert_eq!(super::half(8), 4); }\n    #[test]\n    fn doubles() { assert_eq!(super::twice(8), 16); }\n}\n',
  '.gitignore': 'target/\nCargo.lock\n',
};
function write(dir, files) { for (const [f, t] of Object.entries(files)) { const p = path.join(dir, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); } }
const git = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@localhost', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...a], { encoding: 'utf8', env: ownEnv(), stdio: ['ignore', 'pipe', 'pipe'] }).trim();
function commit(repo, files, message = 'x') { write(repo, files); git(repo, 'add', '-A'); git(repo, 'commit', '-q', '-m', message); return git(repo, 'rev-parse', 'HEAD'); }

/** { root, repo, run }: run(name, settings) uses a bench in a scratch root of its own, with a lock folder of its own, and returns { exit, said, out, station }. */
function project() {
  const base = scratch.mkdtemp('bench-check-'), repo = path.join(base, 'repo'), root = path.join(base, 'root');
  fs.mkdirSync(repo); fs.mkdirSync(root); fs.mkdirSync(path.join(base, 'data'));
  process.env.CONSONANCE_DATA = path.join(base, 'data');
  process.env.CARGO_TARGET_DIR = path.join(base, 'target');
  git(repo, 'init', '-q', '-b', 'main'); git(repo, 'config', 'core.autocrlf', 'false');
  commit(repo, FILES);
  let n = 0;
  const run = async (name, set) => {
    const said = [], out = path.join(base, 'out-' + ++n), card = bench.readCards().find((c) => c.name === name);
    const exit = await bench.use(card, { repo, ...set }, { seat: 'T', root, out, log: (l) => said.push(l) });
    return { exit, said: said.join('\n'), out, station: path.join(root, 'benches', name, 'T') };
  };
  const file = (name, content) => { const p = path.join(base, name); write(base, { [name]: typeof content === 'string' ? content : JSON.stringify(content) }); return p; };
  return { base, repo, root, run, file, commit: (files, m) => commit(repo, files, m), git: (...a) => git(repo, ...a) };
}
module.exports = { project, FILES };
