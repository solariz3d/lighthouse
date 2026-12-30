// push-gate.js - G1, CREDENTIALS BEFORE A PUSH (D248; C's CLAUDE.md audit, exo_memory/handback/p-claudemd-C_2026-10-06.md "GATES"; the keeper delegated,
// the librarian ruled BUILD).
//
// A PreToolUse hook on Bash and PowerShell. When the command runs `git push`, it reads what the push would publish and DENIES it when any of those COMMITS
// ADDS a line that matches a credential shape. The deny names the FILE, the LINE, the COMMIT and the kind of key, and never the secret: a scan that printed the
// key would publish it to the transcript instead.
//   - what is scanned (the fix lap, from A's look, exo_memory/handback/p-gates-A_2026-10-06.md): EVERY COMMIT the remote does not have, each one's added lines,
//     `git log -p HEAD --not --remotes=<remote>`. Not the net diff: a key added in one commit and removed in the next is still in the history that is pushed
//     (A's H3). With no remote-tracking refs at all (the first push to an EMPTY remote, A's H1; a remote not called origin, A's H2) that is the whole history.
//   - which repo: the `cd` / `Set-Location` earlier in the same command, then `git -C <dir>`, then the hook's cwd (A's section 4: the Bash tool resets its cwd
//     every call, so `cd <repo> && git push` is how a sibling seat pushes).
//   - which remote and ref: `git push <remote> <src>[:<dst>]` as written; else the upstream's remote, else origin; else HEAD.
//   - heredoc and here-string BODIES are text, not commands, and are skipped (a script being written that mentions git push is not a push).
//
// WHY A GATE: `push-correct-work-dont-hold` and `privacy-means-credentials` both say "scan before every push", a remember-to-add rule, the class the D210 census
// measured at 0.000-0.052; the breach is outward and cannot be undone.
//
// FAILS CLOSED FOR A PUSH (D677, 2026-11-15, the chair's order of 13:43Z; it failed OPEN until then and let a push through unscanned on "not a
// git repo"): an error of its own on a push (not a repo, a git call that fails or passes its 6 s timeout, the 8 s watchdog, a throw) REFUSES the
// push and says why. What is not a push (another tool, a command that does not push, a payload it does not recognise) passes: nothing to gate. Every decision is logged to <data dir>/push-gate.jsonl when there is one, with the file, line, commit and kind, never the line.
//
// When this script does not run at all (it cannot start, or takes over 20 s), the guard in its registered command stops the push, and only a push
// (dev/shell/install.ps1, $gateGuard; gate-front.test.js).
//
// NOT CAUGHT, and said so: a push run inside a script or a `node -e` string; a `cd` to a variable the command itself sets; a key shape not in KEYS; a key added
// in a merge commit's own resolution (merges are diffed against their first parent only). Every ref a push names is scanned, and what --all, --tags, --mirror
// and a pattern send; a push handed to another shell (`bash -c "git push"`, powershell, cmd /c, eval) and one run by a path to git are read too. A push is not
// seen after a program other than those, timeout, env and nohup (xargs, sudo, find -exec). A key inside a compressed file (a zip, a .png) is not text, and is not found.
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const LEDGER = 'push-gate.jsonl';
const WATCHDOG_MS = 8000;
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
// The shapes the packet names (vck_, sk-ant-, sk-or-, ghp_ and its siblings, AWS access keys, a private-key header), each with a minimum length so a word in prose
// ("the vck_ prefix") is not a key. The generic API_KEY=... shape the sources gate also carries is NOT here: on a diff it fires on every config example.
const KEYS = [
  { kind: 'openrouter key (sk-or-)', re: /\bsk-or-[A-Za-z0-9_-]{16,}/ },
  { kind: 'anthropic key (sk-ant-)', re: /\bsk-ant-[A-Za-z0-9_-]{16,}/ },
  { kind: 'gateway key (vck_)', re: /\bvck_[A-Za-z0-9_-]{16,}/ },
  { kind: 'github token (ghp_/gho_/ghu_/ghs_/ghr_/github_pat_)', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}|\bgithub_pat_[A-Za-z0-9_]{22,}/ },
  { kind: 'aws access key (AKIA/ASIA)', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { kind: 'private key header', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try { const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).data_dir || '').trim(); if (d) return d; } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');   // D454: the app's third step (main.rs default_data), so a new user's default Data folder has this gate's record
}
function record(dir, row) {
  if (!dir) return false;
  try { fs.mkdirSync(dir, { recursive: true }); const fd = fs.openSync(path.join(dir, LEDGER), 'a'); fs.writeSync(fd, JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); fs.fsyncSync(fd); fs.closeSync(fd); return true; } catch (_) { return false; }
}

// ── reading the command: the same helpers as delete-gate.js (each installed hook is self-contained, so they are copied, and tested in both) ──
/**
 * Where to look for Git's cygpath: on PATH first, then under THIS machine's Program Files folders, read from the variables Windows sets (D273 devreds: this was
 * two literal `C:/Program Files...` paths, which portable-paths.js flags because a Program Files on another drive would never be found). Same candidates, in the
 * same order, on a machine whose Program Files is on C:; no variable set means PATH only, never an invented drive.
 */
function cygpathCandidates(env = process.env) {
  const dirs = [env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramW6432].filter(Boolean);
  return ['cygpath', ...[...new Set(dirs)].map((d) => path.win32.join(d, 'Git', 'usr', 'bin', 'cygpath.exe'))];
}
/**
 * A path as the Bash tool writes it, made one a native Windows process can open (found live on 2026-10-06: `git -C /tmp/x push` read as C:\tmp\x, "not a git
 * repo", and the gate failed open): /c/Users/... is C:/Users/...; any other absolute MSYS path (/tmp/...) goes through Git's own cygpath -w. Elsewhere, and on
 * any failure, as written.
 */
function nativePath(p) {
  if (process.platform !== 'win32' || typeof p !== 'string' || !p.startsWith('/')) return p;
  const drive = /^\/([a-zA-Z])(\/.*)?$/.exec(p); if (drive) return `${drive[1].toUpperCase()}:${drive[2] || '/'}`;
  for (const exe of cygpathCandidates()) {
    try { const r = spawnSync(exe, ['-w', p], { encoding: 'utf8', timeout: 2000, windowsHide: true }); if (r.status === 0 && r.stdout.trim()) return r.stdout.trim(); } catch (_) { /* try the next */ }
  }
  return p;
}
/** Environment variables, from the hook's own environment: $env:NAME, ${NAME}, $NAME. Unknown ones stay as written. */
const expandEnv = (p) => String(p).replace(/\$env:([A-Za-z_][A-Za-z0-9_]*)|\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)/gi, (m, a, b, c) => { const k = a || b || c, v = process.env[k] !== undefined ? process.env[k] : process.env[Object.keys(process.env).find((x) => x.toLowerCase() === k.toLowerCase())]; return v !== undefined ? v : m; });
const toPath = (p) => nativePath(expandEnv(p).replace(/^~(?=$|[\\/])/, os.homedir()));
/** Shell-ish words: a run of quoted and unquoted pieces with no space between them is ONE word, quotes stripped. */
function words(seg) { return (String(seg).match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) || []).map((w) => w.replace(/"([^"]*)"|'([^']*)'/g, (_, a, b) => (a !== undefined ? a : b))); }
/**
 * Does this line go on in the next one? Bash: an odd number of backslashes at its very end; PowerShell: of backticks, a CR after them or not. Not when a comment
 * stands in it, which ends with its line. Each shell by its own sign only: `cd C:\x\` ends a PowerShell line, and a Bash one may end with a closing backtick.
 */
function continues(line, tool) {
  const end = (tool === 'PowerShell' ? /(`+)\r?$/ : /(\\+)$/).exec(line);
  return !!end && end[1].length % 2 === 1 && !/(?:^|\s)#/.test(line.replace(/"[^"]*"|'[^']*'/g, '_'));
}
/**
 * The command with heredoc and here-string BODIES taken out (A's F3: they are text being written, not commands). Bash `<<WORD`, `<<'WORD'`, `<<-WORD` (the body
 * ends at a line that is the word, leading tabs allowed for <<-); PowerShell `@'` / `@"` at a line's end (the body ends at a line starting '@ / "@, whose rest is
 * a command again).
 * Lines end at LF, CR LF or a lone CR (PowerShell runs what follows one), and a continued line is joined to the next.
 */
function stripHeredocs(command, tool) {
  const lines = String(command || '').split(/\r(?!\n)|\n/), out = [];
  for (let i = 0; i < lines.length;) {
    let l = lines[i++]; while (i < lines.length && continues(l, tool)) l = l.replace(/.\r?$/, tool === 'PowerShell' ? ' ' : '') + lines[i++];
    out.push(l);
    for (const m of l.matchAll(/<<(-?)\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\2/g)) { while (i < lines.length && (m[1] ? lines[i].replace(/^\t+/, '') : lines[i]).replace(/\r$/, '') !== m[3]) i++; i++; }
    const ps = /@(['"])\s*$/.exec(l);
    if (ps) { while (i < lines.length && !lines[i].startsWith(ps[1] + '@')) i++; if (i < lines.length) out.push(lines[i++].slice(2)); }
  }
  return out.join('\n');
}
/**
 * The command split at && || ; | and newlines that stand OUTSIDE quotes (D745: `grep -n "Push\|git push" x.md` was split inside its pattern and read as a
 * push to a remote named x.md, refused on a scan of the whole history). Outside quotes `\` and the PowerShell backtick escape a quote or a backslash; inside
 * "..." they escape the next character; '...' has no escapes (its doubled '' closes and reopens, the same split). FAILS CLOSED: a quote the reading cannot
 * close is read as before, split everywhere, so a misread quote can only make the gate see more pushes, never fewer.
 */
function splitOutsideQuotes(text) {
  const out = []; let cur = '', q = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q === "'") { cur += c; if (c === "'") q = null; continue; }
    if (q === '"') { cur += c; if ((c === '\\' || c === '`') && i + 1 < text.length) cur += text[++i]; else if (c === '"') q = null; continue; }
    if ((c === '\\' || c === '`') && /["'\\]/.test(text[i + 1] || '')) { cur += c + text[++i]; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    const sep = /^(?:&&|\|\||[;|\n])/.exec(text.slice(i, i + 2));
    if (sep) { out.push(cur); cur = ''; i += sep[0].length - 1; continue; }
    cur += c;
  }
  if (q) return text.split(/&&|\|\||[;|\n]/);
  out.push(cur);
  return out;
}
/** Where these words move the directory (`cd` / `pushd` / `Set-Location` / `sl` / `chdir`), or null when they are no such command. */
function movedTo(w, dir) {
  if (!['cd', 'pushd', 'set-location', 'sl', 'chdir'].includes((w[0] || '').toLowerCase())) return null;
  let arg = null;
  for (let i = 1; i < w.length; i++) { if (/^-(?:path|literalpath|lp)$/i.test(w[i])) { arg = w[i + 1]; break; } if (!w[i].startsWith('-')) { arg = w[i]; break; } }
  return arg === null ? os.homedir() : arg !== '-' ? path.resolve(dir, toPath(arg)) : dir;
}
/** The command's segments in order, each with the directory it runs in: a `cd` moves the ones after it. */
function segments(command, cwd, tool) {
  const out = []; let dir = path.resolve(cwd || process.cwd());
  for (const seg of splitOutsideQuotes(stripHeredocs(command, tool))) {
    const w = words(seg.trim()); if (!w.length) continue;
    const to = movedTo(w, dir); if (to !== null) { dir = to; continue; }
    out.push({ words: w, dir });
  }
  return out;
}

const TWO_WORD = /^--(?:git-dir|work-tree|namespace|super-prefix|config-env|attr-source)$/;   // options of git itself whose value is the next word
const REDIRECTION = /^(?:\d*|[*&])(?:>>|>\||>|<)(&?.*)$/;                                      // 2>&1, >log, < file: what stands after the arrow, or ''
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;                                              // NAME=value before a command
/**
 * Where the command starts in a segment's words: past what can stand before a command and still run it. Before this the command word had to be the
 * segment's first after NAME=value words, and each of these pushes went out unscanned:
 *   - a shell keyword or an opening bracket standing alone: `then git push`, `do git push`, `else`, `!`, `time`, `{ git push; }`, `( git push )`, PowerShell's `& git push`;
 *   - `if` / `elif` / `while` / `until`: up to the brace when one follows (PowerShell's `if ($?) { git push }`, its usual chain where there is no &&), else that word
 *     alone (Bash runs the condition: `if git push; then`);
 *   - `timeout`, `env`, `nohup`, with their flags, numbers and NAME=value words: `timeout 60 git push`, `env X=1 git push`.
 * It only ever moves PAST such words to the command word. A push that was read before starts with `git` after NAME=value words, which is where this
 * stops too: it is read exactly as it was.
 */
function commandStart(w) {
  let i = 0;
  for (;;) {
    const x = w[i] || '';
    if (ASSIGNMENT.test(x) || /^(?:then|do|else|!|time|\{|\(|&)$/.test(x)) { i++; continue; }
    if (/^(?:if|elif|while|until)$/i.test(x)) { const brace = w.indexOf('{', i); i = brace > i ? brace + 1 : i + 1; continue; }
    if (/^(?:timeout|env|nohup)$/.test(x)) { i++; while (i < w.length && (/^-/.test(w[i]) || /^\d+(?:\.\d+)?[smhd]?$/.test(w[i]) || ASSIGNMENT.test(w[i]))) i++; continue; }
    return i;
  }
}
/**
 * The pushes of a command that has brackets, each command inside them read on its own: `( )` and `$( )` are a subshell (a `cd` in one ends with it),
 * `{ }` is a block (a `cd` in one stays), a pair of backticks is a command when its text holds a push. Inside "..." only `$( )` and backticks run;
 * inside '...' nothing does. A function's body runs when it is called, not here. { pushes, clean, brackets }: `clean` is false when a bracket or a quote
 * was left open or a `)` closed nothing, so the caller does not rest on this reading alone.
 */
function bracketPushes(text, cwd) {
  const pushes = []; let clean = true, brackets = 0;
  // one frame per open bracket or quote: `end` closes it, `at.dir` is where its commands run, `body` marks a function's body
  const stack = [{ end: null, at: { dir: path.resolve(cwd || process.cwd()) }, cur: '', body: false }];
  const top = () => stack[stack.length - 1];
  const finish = (fr) => {
    const w = words(fr.cur.trim()); fr.cur = ''; if (!w.length || fr.body) return;
    const to = movedTo(w, fr.at.dir); if (to !== null) { fr.at.dir = to; return; }
    pushes.push(...pushesOf([{ words: w, dir: fr.at.dir }]));
  };
  const open = (end, at, body) => { brackets++; stack.push({ end, at, cur: '', body }); };
  for (let i = 0; i < text.length; i++) {
    const c = text[i], fr = top(), inQuote = fr.end === '"';
    if ((c === '\\' || c === '`') && i + 1 < text.length) {
      const close = c === '`' ? text.indexOf('`', i + 1) : -1;
      const inner = close > 0 ? bracketPushes(text.slice(i + 1, close), fr.at.dir) : null;
      if (inner && inner.pushes.length) { brackets++; if (!fr.body) pushes.push(...inner.pushes); fr.cur += '\u0001'; i = close; continue; }
      if (inQuote || /["'\\(){}]/.test(text[i + 1])) { fr.cur += c + text[++i]; continue; }
      fr.cur += c; continue;
    }
    if (inQuote && c === '"') { stack.pop(); top().cur += fr.cur + '"'; continue; }
    if (c === '$' && text[i + 1] === '(') { open(')', { ...fr.at }, fr.body); i++; continue; }
    if (inQuote) { fr.cur += c; continue; }
    if (c === '"') { stack.push({ end: '"', at: fr.at, cur: '"', body: fr.body }); continue; }
    if (c === "'") { const e = text.indexOf("'", i + 1); if (e < 0) { clean = false; fr.cur += c; continue; } fr.cur += text.slice(i, e + 1); i = e; continue; }
    const fresh = !fr.cur || /[\s\u0001\u0002]$/.test(fr.cur);   // a new word begins here
    if (c === '#' && fresh) { const e = text.indexOf('\n', i); if (e < 0) break; i = e - 1; continue; }
    if (c === '$' && text[i + 1] === '{') { const e = text.indexOf('}', i); if (e > 0) { fr.cur += text.slice(i, e + 1); i = e; continue; } }
    if (c === '(') { open(')', { ...fr.at }, fr.body); continue; }
    if (c === '{' && (fresh || /[&=@]$/.test(fr.cur)) && !(/@$/.test(fr.cur) && !/(?:^|[\s=])@$/.test(fr.cur))) {
      const body = fr.body || /^\s*(?:function\s+[\w:-]+\s*[\u0001\u0002]?|[\w:-]+\s*\u0002)\s*$/i.test(fr.cur);
      finish(fr); open('}', fr.at, body); continue;
    }
    if (c === ')' || (c === '}' && fr.end === '}')) {
      if (fr.end !== c) { clean = false; finish(fr); continue; }
      const empty = !fr.cur.trim() && text[i - 1] === '('; finish(fr); stack.pop();
      if (c === ')') top().cur += empty ? '\u0002' : '\u0001';   // what the bracket gives back stands where it stood; \u0002 is `()`, a definition's
      continue;
    }
    const sep = /^(?:&&|\|\||[;|\n])/.exec(text.slice(i, i + 2));
    if (sep) { finish(fr); i += sep[0].length - 1; continue; }
    fr.cur += c;
  }
  if (stack.length > 1) clean = false;
  while (stack.length) finish(stack.pop());
  return { pushes, clean, brackets };
}
/**
 * The `git push` commands: [{ dir (the repo it runs in), remote (null: the default), src (null: HEAD) }]. A command with no bracket is read by its
 * segments alone. With brackets the bracket reading stands when it closed cleanly and lost no push; otherwise both readings count, so a misread bracket
 * can only make the gate see more pushes, never fewer.
 */
function pushTargets(command, cwd, tool) {
  const plain = pushesOf(segments(command, cwd, tool)), b = bracketPushes(stripHeredocs(command, tool), cwd);
  if (b.clean && !b.brackets) return plain;
  if (b.clean && b.pushes.length >= plain.length) return b.pushes;
  const key = (t) => [t.dir, t.remote, t.src].join('\n'), seen = new Set(plain.map(key));
  return [...plain, ...b.pushes.filter((t) => !seen.has(key(t)))];
}
/** What a word list hands to another shell to run (`bash -lc "<text>"`, `powershell -Command <text>`, `cmd /c <text>`, `eval <text>`), or null. */
function innerShell(w) {
  const name = path.win32.basename(w[0] || '').toLowerCase().replace(/\.exe$/, ''), say = (l) => (l.length ? l.join(' ') : null);
  if (name === 'eval') return say(w.slice(1));
  if (/^(?:ba|z|da)?sh$/.test(name)) { const k = w.findIndex((x, i) => i && /^-[a-z]*c[a-z]*$/i.test(x)); return k > 0 && w[k + 1] ? w[k + 1] : null; }
  if (/^(?:powershell|pwsh)$/.test(name)) { const k = w.findIndex((x, i) => i && /^-c(?:o(?:m(?:m(?:a(?:nd?)?)?)?)?)?$/i.test(x)); return k > 0 ? say(w.slice(k + 1)) : null; }
  if (name === 'cmd') { const k = w.findIndex((x, i) => i && /^\/{1,2}[ck]$/i.test(x)); return k > 0 ? say(w.slice(k + 1)) : null; }
  return null;
}
/** The pushes among segments (words and the directory they run in). */
function pushesOf(segs) {
  const out = [];
  for (const s of segs) {
    const w = s.words, start = commandStart(w); let i = start;
    const wrapped = !w.slice(0, start).every((x) => ASSIGNMENT.test(x));   // found past a keyword, a bracket or a runner: a push that was not seen before
    const inner = innerShell(w.slice(i)); if (inner !== null) { out.push(...pushTargets(inner, s.dir)); continue; }
    if (!/(?:^|[\\/])git(?:\.exe)?$/i.test(w[i] || '')) continue;
    let dir = s.dir; i++;
    while (i < w.length && w[i].startsWith('-')) { if (w[i] === '-C' && w[i + 1]) { dir = path.resolve(dir, toPath(w[i + 1])); i += 2; } else if ((w[i] === '-c' || TWO_WORD.test(w[i])) && w[i + 1]) i += 2; else i++; }
    if (w[i] !== 'push') continue;
    const rest = [], whole = new Set();   // whole: what a flag sends besides or instead of the refs
    for (let k = i + 1; k < w.length; k++) {
      if (rest.length ? /^[&#]$/.test(w[k]) : /^(?:&$|#)/.test(w[k])) break;   // the push ends here: what follows runs beside it, or is a comment
      const into = REDIRECTION.exec(w[k]); if (into) { if (!into[1] || into[1] === '&') k++; continue; }   // no remote and no ref; a file named in the next word goes with it
      if (/^(?:-o|--push-option|--repo|--receive-pack|--exec)$/.test(w[k])) { k++; continue; }
      if (/^--(?:all|branches)$/.test(w[k])) whole.add('--branches'); else if (w[k] === '--mirror') whole.add('--all'); else if (w[k] === '--tags') whole.add('--tags');
      if (!w[k].startsWith('-') && !(wrapped && /^[)}]+$/.test(w[k]))) rest.push(w[k]);   // the bracket that closes a block around the push is no remote
    }
    const at = { dir, remote: rest[0] || null };
    for (const ref of rest.slice(1)) {
      const src = ref.replace(/^\+/, '').split(':')[0] || null;
      if (/^\+?:$/.test(ref)) out.push({ ...at, src: '--branches', deleting: false });        // a bare `:` sends every branch the remote has too
      else if (src && src.includes('*')) out.push({ ...at, src: '--all', deleting: false });   // a pattern: whatever it can match
      else out.push({ ...at, src, deleting: !src });                                          // `:dst` deletes a remote ref: nothing of ours is sent
    }
    for (const src of whole) out.push({ ...at, src, deleting: false });
    if (rest.length < 2 && (!whole.size || (whole.size === 1 && whole.has('--tags')))) out.push({ ...at, src: null, deleting: false });
  }
  return out;
}
const git = (dir, args, encoding = 'utf8', maxBuffer = 256 * 1024 * 1024) => { const r = spawnSync('git', ['-C', dir, ...args], { encoding, timeout: 6000, windowsHide: true, maxBuffer }); return r.status === 0 ? r.stdout : null; };
/** The remote a push goes to: the one written, else the upstream's, else origin (git's own default). */
function remoteOf(dir, written) {
  if (written) return written;
  const up = (git(dir, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}']) || '').trim();
  return up.includes('/') ? up.split('/')[0] : 'origin';
}
/** The added lines of every commit the remote does not have that match a key shape: [{ file, line, commit, kind }]. Never the text. `log` holds one
 *  character per byte (latin1). A line is read as it stands and, when it holds zero bytes, without them: that is how a UTF-16 file spells its text. */
function findKeys(log) {
  const hits = []; let commit = null, file = null, line = 0, left = 0;   // `left`: added lines still to come in this hunk, so "+++ x" there is a line
  const keyIn = (t) => KEYS.find((x) => x.re.test(t)) || (t.includes('\u0000') ? KEYS.find((x) => x.re.test(t.replace(/\u0000/g, ''))) : undefined);
  for (const raw of String(log || '').split('\n')) {
    const l = raw.replace(/\r$/, '');
    if (left > 0 && l.startsWith('+')) { left--; const k = file && keyIn(l.slice(1)); if (k) hits.push({ file, line, commit, kind: k.kind }); line++; continue; }
    if (l.startsWith('\u0000')) { commit = l.slice(1).trim(); file = null; continue; }
    if (l.startsWith('+++ ')) { file = l === '+++ /dev/null' ? null : Buffer.from(l.replace(/^\+\+\+ (?:b\/)?/, '').replace(/\t$/, ''), 'latin1').toString('utf8'); continue; }
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(l); if (h) { line = Number(h[1]); left = h[2] === undefined ? 1 : Number(h[2]); continue; }
    if (l.startsWith(' ')) line++;
  }
  return hits;
}

// LAP W RULING 6 (exo_memory/loop/plan_room_stretch_2026-11-13.md:96; pane P, 2026-11-13): "From here no single file over 10 MB goes into this
// repository: the push gate refuses one, red first on the commit that carried it (3de92e53)" (an 85 MB encrypted transcript, which stays where it is).
// Every BLOB the push would send (rev-list --objects of what the remote lacks, merges included), so a big file added and deleted again before the
// push is still refused: it is in the history that leaves. Large records go to the private repository that holds the key. 10 MB is decimal.
const MAX_FILE_BYTES = 10 * 1000 * 1000;
/** Each file over MAX_FILE_BYTES among the blobs `src` carries that `notArgs` (e.g. --remotes=origin) do not: [{ file, bytes, blob }], or null on a git failure. */
function largeFiles(dir, src, notArgs) {
  const objs = git(dir, ['rev-list', '--objects', src, '--not', ...notArgs]);
  if (objs === null) return null;
  const r = spawnSync('git', ['-C', dir, 'cat-file', '--batch-check=%(objecttype) %(objectsize) %(objectname) %(rest)'], { input: objs, encoding: 'utf8', timeout: 6000, windowsHide: true, maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) return null;
  const out = [];
  for (const line of r.stdout.split('\n')) {
    const m = /^blob (\d+) ([0-9a-f]+) (.*)$/.exec(line.replace(/\r$/, ''));
    if (m && Number(m[1]) > MAX_FILE_BYTES) out.push({ file: m[3], bytes: Number(m[1]), blob: m[2].slice(0, 8) });
  }
  return out;
}

// Every file is read as text (--text), whatever git takes it for, and never through a converter. One character per byte: 160 MB of pictures took 1.2 s
// this way and 3.4 s as UTF-8 (D, 2026-12-22), under a watchdog of 8 s. What does not fit in LOG_MAX cannot be scanned, and is refused like any other error.
const LOG_MAX = 480 * 1024 * 1024;
function decide(command, cwd, tool) {
  const targets = pushTargets(command, cwd, tool);
  if (!targets.length) return { decision: 'not-a-push' };
  const found = [], scanned = [], large = [];
  for (const t of targets) {
    if (t.deleting) continue;
    if (git(t.dir, ['rev-parse', '--git-dir']) === null) return { decision: 'allow-error', error: 'not a git repo', dir: t.dir };
    const remote = remoteOf(t.dir, t.remote), src = /^--/.test(t.src || '') ? t.src : t.src && git(t.dir, ['rev-parse', '-q', '--verify', `${t.src}^{commit}`]) !== null ? t.src : 'HEAD';
    const log = git(t.dir, ['log', '-p', '--text', '--no-textconv', '--no-color', '--no-ext-diff', '-U0', '--diff-merges=first-parent', '--format=%x00%h', src, '--not', `--remotes=${remote}`], 'latin1', LOG_MAX);
    if (log === null) return { decision: 'allow-error', error: `git log failed, took over 6 s, or gave more than ${LOG_MAX / 1048576} MB to read; push fewer commits at a time if it is the size`, dir: t.dir };
    const big = largeFiles(t.dir, src, [`--remotes=${remote}`]);
    if (big === null) return { decision: 'allow-error', error: 'git rev-list failed', dir: t.dir };
    scanned.push({ dir: t.dir, remote, src });
    for (const h of findKeys(log)) found.push({ ...h, repo: t.dir, remote });
    for (const b of big) large.push({ ...b, repo: t.dir, remote });
  }
  return found.length || large.length ? { decision: 'deny', found, large, scanned } : { decision: 'allow', scanned };
}
const largeReasonOf = (large) => `push refused (Lap W ruling 6, no file over 10 MB): ${large.length} file(s) this push would send are over 10 MB (every blob the remote lacks, so a big file deleted again before the push still counts):\n`
  + large.slice(0, 12).map((b) => `  ${b.file}  ${b.bytes.toLocaleString('en-US')} bytes  (blob ${b.blob})`).join('\n') + (large.length > 12 ? `\n  … and ${large.length - 12} more` : '')
  + '\nTake the file out of every unpushed commit that carries it (rebase and drop or edit them), and keep large records in the private repository that holds the key. Why: consonance/GATES.md, the push gate.';
const reasonOf = (found) => `push refused (G1, credentials before a push): ${found.length} line(s) this push would publish look like a credential (each commit's ADDED lines, so a key removed again in a later commit still counts: it is in the history):\n`
  + found.slice(0, 12).map((h) => `  ${h.file}:${h.line}  in ${h.commit}  (${h.kind})`).join('\n') + (found.length > 12 ? `\n  … and ${found.length - 12} more` : '')
  + `\nThe secret itself is not shown. Take it out of the history (rebase and edit or drop the commit that added it; amending only the last commit is not enough if an earlier one holds it), rotate the key if it was ever pushed, then push again. Scanned: every commit ${found[0].remote} does not have.`;

// D677 (P, the chair's order of 13:43Z, 2026-11-15): A PUSH THE GATE CANNOT SCAN IS REFUSED. The gate failed OPEN on its own errors and let
// pane O's push through unscanned on "not a git repo". A push gate fails CLOSED: an error in the scan, a throw, or a hang past the watchdog
// now refuses the push with the reason. What is not a push (another tool, a command that does not push, a payload it cannot read) still
// passes, since there is nothing to gate.
const errorReasonOf = (error, where) => `push refused (G1, credentials before a push): the push gate could not scan this push (${error}${where ? ' in ' + where : ''}), and a gate that cannot look does not pass it. `
  + 'Run the push from the repository itself (cd <repo> && git push, or git -C <repo> push), or fix what failed, then push again. Why: consonance/GATES.md, the push gate.';
let pushSeen = false;
function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
function main() {
  setTimeout(() => (pushSeen ? emitDeny(errorReasonOf(`the scan took over ${WATCHDOG_MS / 1000} s`)) : process.exit(0)), WATCHDOG_MS).unref();   // a push that hangs the scan is refused
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  if (!payload || !SHELL_TOOLS.has(payload.tool_name)) return process.exit(0);
  const command = payload.tool_input && payload.tool_input.command;
  if (typeof command !== 'string' || !/\bgit\b/.test(command) || !/\bpush\b/.test(command)) return process.exit(0);
  pushSeen = true;
  const dir = dataDir(), seat = (process.env.CONSONANCE_PANE || '').trim() || null;
  let d; try { d = decide(command, payload.cwd || process.cwd(), payload.tool_name); } catch (e) { const msg = String(e && e.message || e).slice(0, 120); record(dir, { seat, decision: 'deny-error', error: msg }); return emitDeny(errorReasonOf('the gate itself failed: ' + msg)); }
  if (d.decision === 'not-a-push') return process.exit(0);
  if (d.decision === 'allow-error') d = { ...d, decision: 'deny-error' };
  record(dir, { seat, session: payload.session_id || null, cwd: payload.cwd || null, decision: d.decision, ...(d.error ? { error: d.error, dir: d.dir } : {}), ...(d.scanned ? { scanned: d.scanned } : {}), ...(d.found ? { found: d.found.slice(0, 50).map((h) => ({ file: h.file, line: h.line, commit: h.commit, kind: h.kind })) } : {}), ...(d.large && d.large.length ? { large: d.large.slice(0, 50).map((b) => ({ file: b.file, bytes: b.bytes, blob: b.blob })) } : {}) });
  if (d.decision === 'deny-error') return emitDeny(errorReasonOf(d.error, d.dir));
  if (d.decision !== 'deny') return process.exit(0);
  return emitDeny([d.found.length ? reasonOf(d.found) : null, d.large && d.large.length ? largeReasonOf(d.large) : null].filter(Boolean).join('\n\n'));
}

// A throw anywhere: a push is refused (fails CLOSED, D677); anything else passes, since there is nothing to gate.
if (require.main === module) { try { main(); } catch (e) { if (pushSeen) emitDeny(errorReasonOf('the gate itself failed: ' + String(e && e.message || e).slice(0, 120))); else process.exit(0); } }

module.exports = { KEYS, LEDGER, MAX_FILE_BYTES, pushTargets, bracketPushes, commandStart, segments, splitOutsideQuotes, stripHeredocs, words, remoteOf, findKeys, largeFiles, decide, reasonOf, largeReasonOf, nativePath, cygpathCandidates, expandEnv };
