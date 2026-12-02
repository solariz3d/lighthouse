// which "the user" match is in CODE at one commit and not the other (acorn comment ranges); node --expose-internals b_codeuser.js <repo> <a> <b>
const { execFileSync } = require('child_process'); const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [repo, A, B] = process.argv.slice(2), git = (...x) => execFileSync('git', ['-C', repo, ...x], { encoding: 'utf8', maxBuffer: 1 << 28 });
const codeHits = (sha) => { const out = []; for (const f of git('grep', '-l', '-i', 'the user', sha, '--', 'src', 'app', 'test', 'scripts').split('\n').filter(Boolean).map((l) => l.slice(sha.length + 1)).filter((f) => /\.(js|cjs)$/.test(f))) {
  const s = git('show', `${sha}:${f}`).replace(/\r\n/g, '\n'); let c = null; for (const t of ['module', 'script']) { const r = []; try { acorn.parse(s, { ecmaVersion: 'latest', sourceType: t, allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowImportExportEverywhere: true, onComment: r }); c = r; break; } catch (e) { } }
  if (!c) continue; const re = /the user/gi; let m; while ((m = re.exec(s))) if (!c.some((x) => m.index >= x.start && m.index < x.end)) out.push(`${f}|${s.slice(Math.max(0, m.index - 60), m.index + 60).replace(/\n/g, '⏎')}`); } return out; };
const a = codeHits(A), b = codeHits(B), sb = new Set(b), sa = new Set(a);
console.log('code hits', A, a.length, B, b.length); for (const x of a) if (!sb.has(x)) console.log('only at', A, ':', x); for (const x of b) if (!sa.has(x)) console.log('only at', B, ':', x);
