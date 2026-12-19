// UserPromptSubmit hook — recall: his message in, the room searched against it, the few FOUND LINES a reader matches to it by
// meaning put in the seat's context before it composes, or nothing.
//
// WHAT IT IS FOR. The room has measured, more than once, that a seat's miss is mostly not a missing file but a known one nobody
// opened (48-53 of 56 reach misses were KNOWN-UNOPENED). A path is one more known thing to not open, so this hook injects the
// LINES themselves, each with its path:line, not a pointer to them.
//
// WHERE IT STARTS FROM: R1 of the 08-30 live-exchange retriever registration. score = relevance + recency + shelf tier; one ledger
// row per firing, injected or silent; silence as a scoreable output (R6). Pass 1 and 2 of this hook matched by plain words and
// found 1 of 4 sources in the sealed exam: the sources he meant shared 2-3 of his words. Pass 3 (this file) matches by meaning.
//
// HOW IT CHOOSES, in two steps, one model call per message:
//   1. THE POOL, by words, wide (no model). Every .md under the room is read, as before. His content words are cut to a stem (a
//      plural s; words of 8 letters or more to their first 7, so remembered/remembering and transcript/transcripts meet). Each file
//      gives its best passage of POOL_WINDOW lines by the idf-weighted share of his stems in it (ONE stem is enough to enter), plus
//      recency and the shelf's carry flag at 0.1 each as before. The best POOL_N passages, one per file, are the pool. There is no
//      places gate and no two-word floor in a passage any more: those were the word matcher's way of guessing which one he meant,
//      and they are what kept the sources out (D734 replay: absent of 33/197/128). That guess is now the reader's.
//   2. THE READER, by meaning: one `claude -p` call on READER_MODEL with his message and the pool (each passage under its
//      path:line label and its age), no tools, no hooks, no MCP, no session file. It answers with at most K labels, or NONE.
//   Why this shape and not the reader searching the room itself with tools: one model turn keeps the wait bounded (the hook waits
//   on every message), the reader sees only what the hook read from the room it was pointed at (so a time-correct room stays
//   time-correct: no tool can reach git history or another folder), and the reader never writes what the seat reads: every
//   injected line is read back from the room's own file; a label the pool did not hold is dropped and counted.
//   The cost of the shape: a source that shares not one stem with his message never reaches the reader.
//
// SILENCE IS THE DEFAULT (ask-surface.js:9-10: "answering a REACHING problem with MORE SURFACE"). Nothing is shown when
//   - his message has fewer than MIN_TERMS content words (no reader is asked), or no passage holds any of them (none asked), or
//   - a passage is his message quoted back (a run of ECHO_RUN of his words in order): it never enters the pool, or
//   - the reader answers NONE, fails, times out, answers nothing, or names only labels the pool did not hold.
//
// THE CAP: CAP_BYTES per firing, header included. Why this number: three passages of a few lines, about 550 bytes each, is what a
// seat can read before it composes without the block crowding the turn; the room's own measure of what an unchanging block
// becomes is the ferry line read as furniture (R7), and retrieval format draws attention even when the content is noise (R10).
// The pinned carry, the nearest kind of block, is capped at 2000; this stays under it.
//
// THE LAW, from ask-surface.js: every path exits 0. No prompt, no room, a throw, a reader that fails, a timeout: silence, plus a
// ledger row saying which. It must never be the reason a prompt fails to submit. BUDGET_MS bounds the whole firing, reader included.
//
// The ledger: <data_dir>/recall_ledger.jsonl, one row per firing. It carries a digest and the length of his message, never its
// words, and the reader's time, tokens and what it picked or dropped. The seat does not edit it.
//
// THE READER'S OWN SESSION fires no hook: it runs with --setting-sources "" (no settings, so no hooks), and with RECALL_READER=1 in
// its env, which this file checks first, beside the dream gate, so a recall can never call a recall.
// RECALL_CLAUDE names another reader executable (a .js runs under node): the tests' stand-in at the `claude -p` boundary.
//
// CLI, for the exam and for anyone checking it without a live seat:
//   node consonance/hooks/recall.js --replay "<message>"   prints exactly what the hook would inject (nothing when silent).
//   The reader is a model, so two replays of one message can differ; the ledger row says what it picked each time.
'use strict';
if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks
if (process.env.RECALL_READER) process.exit(0);      // inside the reader's own `claude -p`: never a recall of a recall

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const K = 3;                      // passages injected at most (R5's k)
const MIN_TERMS = 2;              // content words his message must hold before anything is searched
const POOL_WINDOW = 4;            // lines in one passage
const POOL_N = 48;                // passages the reader chooses from, one per file
const PRE_N = 600;                // files, by their share of his stems, that get the passage scan
const EXCERPT_BYTES = 500;        // of each passage, as the reader sees it
const ECHO_RUN = 6;               // his words in a row that make a passage a quote of him
const MAX_TERMS = 30;             // his rarest stems kept
const CAP_BYTES = 1800;           // per firing, header included; the why is in the header above
const BUDGET_MS = 25000;          // the whole firing, scan and reader; past it the hook is silent
const READER_MODEL = 'claude-haiku-5-5';   // named, not the default: the default became another model on 12-18, and this waits on every message
const W = { rel: 1.0, rec: 0.1, tier: 0.1 };
// The shelf's carried directories, from main.rs corpus_shelf order[] at cfbdb9fd5 ('' is the root of exo_memory, not recursive).
const CARRIED = ['', 'cards', 'memory', 'librarian', 'third_place'];
const TIER_SHA = crypto.createHash('sha256').update(JSON.stringify(CARRIED)).digest('hex').slice(0, 12);

const READER_SYSTEM = [
  'You choose memories for an assistant. A person has just sent the MESSAGE below to an assistant that works in a shared room of notes.',
  'Below it are CANDIDATE passages from the room\'s notes, each under its label in square brackets and its age.',
  'Choose the passages, at most 3, that the message is actually reaching for or building on: the earlier thought, decision, ruling or conversation it means, matched by meaning, not by shared words.',
  'A passage that only shares words with the message is not a match. A note that only records this same message, or the last few minutes of this same conversation, is not a memory: skip it.',
  'Many messages (an instruction, a thanks, a short reply) reach for nothing in the notes: then answer NONE.',
  'Answer with the chosen labels only, exactly as written inside the brackets, one per line, best first; or the single word NONE. No other text.',
].join(' ');

const STOP = new Set(('the and for are but not you all any can had her was one our out has him his how its may new now old see two way who did '
  + 'let put say she too use that with have this will your from they know want been good much some time very when come here just like '
  + 'make many more only over such take than them well were what there their about would could should which these those then into also '
  + 'does doing done dont didnt doesnt isnt wasnt arent werent cant wont wouldnt couldnt shouldnt havent hasnt ive youre theyre thats whats '
  + 'lets youve weve were being because where while after before again still even really thing something anything everything maybe '
  + 'going gonna wanna yeah yes lol idk okay why whom ours mine yours each every other same own both few most might must shall myself '
  + 'yourself having are get got way them they then than our out off down above below under between through during until against '
  + 'among upon onto within without per via can also just very').split(/\s+/).map(norm));

// D273 dirs: begin. The Consonance data and instances folders by THE APP'S OWN RULE (consonance/src-tauri/src/main.rs set_dirs and default_data /
// default_instances): ~/.consonance.json's data_dir / instances_dir when set, else %USERPROFILE%\.consonance and %USERPROFILE%\claude-instances.
// Never a hard-coded C:\Consonance: on a stranger's machine that wrote where the app never reads. One text in the five hooks that need it
// (session-start, sessionstart-state, findings-return, sourced-stop, precompact-preserve); consonance/hooks/dirs.test.js holds them to it.
function consonanceDir(key, under) {
  const home = process.env.USERPROFILE || '.';
  try { const v = JSON.parse(fs.readFileSync(path.join(home, '.consonance.json'), 'utf8').replace(/^\uFEFF/, ''))[key]; if (typeof v === 'string' && v.trim()) return v.trim(); } catch (e) { /* no config, or not JSON: the default, as the app */ }
  return `${home}\\${under}`;
}
// D273 dirs: end

/** The room's exo_memory: ~/.consonance.json room_path (…/exo_memory/BOOT.md), its folder; null when there is none. */
function roomDir() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(process.env.USERPROFILE || '.', '.consonance.json'), 'utf8').replace(/^\uFEFF/, ''));
    if (typeof cfg.room_path !== 'string' || !cfg.room_path.trim()) return null;
    const d = path.dirname(path.resolve(cfg.room_path.trim()));
    return fs.statSync(d).isDirectory() ? d : null;
  } catch (_) { return null; }
}

/** A word as both sides are matched for the echo check: lower case, apostrophes dropped, a plural s dropped. */
function norm(w) { return w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w; }
/** Every word of a text, in order, normalised (stop words kept: the echo check needs the order). */
function words(text) { return String(text).toLowerCase().replace(/['\u2019]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length >= 3).map(norm); }
/** The pool's stem: a long word's first 7 letters, so its inflections meet; a short one as norm left it. */
function stem(w) { return w.length >= 8 ? w.slice(0, 7) : w; }

function walk(dir, out) {
  let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of ents) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.isFile() && e.name.toLowerCase().endsWith('.md')) out.push(p);
  }
}

/** The budget, which an env value may only shorten (the tests' way to reach the timeout path without waiting it out). */
function budgetMs() { const v = Number(process.env.RECALL_BUDGET_MS); return Number.isFinite(v) && v > 0 ? Math.min(v, BUDGET_MS) : BUDGET_MS; }

const age = (ms) => { const m = Math.max(0, ms) / 60000; return m < 90 ? `${Math.round(m)}m` : m < 2880 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };

/** The pool: his stems against every .md in the room, one best passage per file. Returns { pool, n_terms, n_files, reason }. */
function buildPool(room, message, now, deadline) {
  const out = { pool: [], n_terms: 0, n_files: 0, reason: '' };
  const repo = path.dirname(room);
  const msgWords = words(message);
  const uniq = [...new Set(msgWords.filter((w) => !STOP.has(w) && !/^\d+$/.test(w)))];
  if (uniq.length < MIN_TERMS) { out.reason = `fewer than ${MIN_TERMS} content words`; return out; }
  const stems = [...new Set(uniq.map(stem))];

  const files = []; walk(room, files);
  out.n_files = files.length;
  if (!files.length) { out.reason = 'no corpus: no .md files'; return out; }

  // Pass 1: document frequency by substring, per file, for every stem of his; the text kept for pass 2.
  const df = new Map(stems.map((w) => [w, 0]));
  const docs = [];
  for (const f of files) {
    if (Date.now() > deadline) { out.reason = 'timeout reading the room'; return out; }
    let text; try { text = fs.readFileSync(f, 'utf8'); } catch (_) { continue; }
    const low = text.toLowerCase();
    const has = stems.filter((w) => low.includes(w));
    for (const w of has) df.set(w, df.get(w) + 1);
    if (has.length) docs.push({ f, text, has });
  }
  const N = files.length;
  const idfMap = new Map(stems.map((w) => [w, Math.log((N + 1) / (df.get(w) + 0.5))]));
  const terms = stems.filter((w) => df.get(w) > 0).sort((a, b) => idfMap.get(b) - idfMap.get(a)).slice(0, MAX_TERMS);
  out.n_terms = terms.length;
  if (!terms.length) { out.reason = 'none of his words are in the room'; return out; }
  const termSet = new Set(terms);
  const totalIdf = terms.reduce((a, w) => a + idfMap.get(w), 0);
  const fileScore = (d) => d.has.reduce((a, w) => a + (termSet.has(w) ? idfMap.get(w) : 0), 0);
  docs.sort((a, b) => fileScore(b) - fileScore(a));

  const isEcho = (text) => {
    const pw = ' ' + words(text).join(' ') + ' ';
    for (let i = 0; i + ECHO_RUN <= msgWords.length; i++) if (pw.includes(' ' + msgWords.slice(i, i + ECHO_RUN).join(' ') + ' ')) return true;
    return false;
  };
  const tierOf = (p) => { const r = path.relative(room, p).replace(/\\/g, '/'); const top = r.includes('/') ? r.split('/')[0] : ''; return CARRIED.includes(top) ? 1 : 0; };

  // Pass 2: per file (the best PRE_N by their share of his stems), its best passage of POOL_WINDOW lines that is not a quote of him.
  const cands = [];
  for (const d of docs.slice(0, PRE_N)) {
    if (Date.now() > deadline) { out.reason = 'timeout matching'; return out; }
    const lines = d.text.split('\n');
    const ls = lines.map((l) => new Set(words(l).map(stem).filter((w) => termSet.has(w))));
    const wins = [];
    for (let i = 0; i < lines.length; i++) {
      if (!ls[i].size) continue;
      const got = new Set(); for (let j = i; j < Math.min(lines.length, i + POOL_WINDOW); j++) for (const w of ls[j]) got.add(w);
      let s = 0; for (const w of got) s += idfMap.get(w);
      wins.push({ i, rel: s / totalIdf, n: got.size });
    }
    wins.sort((a, b) => b.rel - a.rel || a.i - b.i);
    for (const w of wins.slice(0, 8)) {
      let e = Math.min(lines.length, w.i + POOL_WINDOW); while (e > w.i + 1 && !lines[e - 1].trim()) e--;
      const text = lines.slice(w.i, e).join('\n');
      if (isEcho(text)) continue;
      let mtime = now; try { mtime = fs.statSync(d.f).mtimeMs; } catch (_) { /* gone since the walk: no recency */ }
      const rec = Math.pow(0.995, Math.max(0, (now - mtime) / 3.6e6));
      const label = `${path.relative(repo, d.f).replace(/\\/g, '/')}:${w.i + 1}`;
      cands.push({ f: d.f, label, path: label.replace(/:\d+$/, ''), s: w.i, e, text, rel: w.rel, terms: w.n, mtime, score: W.rel * w.rel + W.rec * rec + W.tier * tierOf(d.f) });
      break;
    }
  }
  cands.sort((a, b) => b.score - a.score);
  out.pool = cands.slice(0, POOL_N);
  if (!out.pool.length) out.reason = 'no passage held his words outside a quote of him';
  return out;
}

/** One passage as the reader sees it: trimmed lines, cut to EXCERPT_BYTES. */
function excerpt(text) {
  let t = text.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
  if (Buffer.byteLength(t) > EXCERPT_BYTES) { t = Buffer.from(t).subarray(0, EXCERPT_BYTES).toString('utf8').replace(/\uFFFD+$/, '') + '…'; }
  return t;
}

/** The reader: one `claude -p` call. Returns { status, labels, ms, tokens, cost }; status is ok | timeout | failed: <why> | empty. */
function readerCall(message, pool, now, timeoutMs) {
  const t0 = Date.now();
  const r = { status: '', labels: [], ms: 0, tokens: null, cost: null };
  const prompt = `MESSAGE:\n${message}\n\nCANDIDATES:\n` + pool.map((c) => `[${c.label}] (age ${age(now - c.mtime)})\n${excerpt(c.text)}`).join('\n\n') + '\n';
  const args = ['-p', '--model', READER_MODEL, '--output-format', 'json', '--setting-sources', '', '--strict-mcp-config', '--tools', '',
    '--no-session-persistence', '--disable-slash-commands', '--system-prompt', READER_SYSTEM];
  const alt = process.env.RECALL_CLAUDE;
  const [cmd, argv] = alt ? (alt.toLowerCase().endsWith('.js') ? [process.execPath, [alt, ...args]] : [alt, args]) : ['claude', args];
  // The reader runs as the account's own home (the OS profile, which a USERPROFILE override does not move), so it finds his login
  // even when the hook was pointed at a scratch home for its room and ledger (the control's way); a CLAUDE_CONFIG_DIR instead makes
  // the CLI write a second global config into ~/.claude.
  let acct = {};
  try { const hd = require('os').userInfo().homedir; if (hd) acct = { USERPROFILE: hd, HOME: hd }; } catch (_) { /* no profile entry: the env as given */ }
  let p;
  try {
    p = spawnSync(cmd, argv, { input: prompt, encoding: 'utf8', timeout: Math.max(1, timeoutMs), windowsHide: true, maxBuffer: 4 * 1024 * 1024,
      cwd: require('os').tmpdir(), env: { ...process.env, ...acct, RECALL_READER: '1' } });
  } catch (e) { r.status = `failed: ${e.code || e.message}`; r.ms = Date.now() - t0; return r; }
  r.ms = Date.now() - t0;
  if (p.error && p.error.code === 'ETIMEDOUT') { r.status = 'timeout'; return r; }
  if (p.error) { r.status = `failed: ${p.error.code || p.error.message}`; return r; }
  if (p.status !== 0) { r.status = `failed: exit ${p.status}${p.signal ? ' ' + p.signal : ''}`; return r; }
  let j; try { j = JSON.parse(p.stdout); } catch (_) { r.status = 'failed: output not JSON'; return r; }
  if (j && j.usage) r.tokens = { in: j.usage.input_tokens || 0, out: j.usage.output_tokens || 0, cache_read: j.usage.cache_read_input_tokens || 0, cache_create: j.usage.cache_creation_input_tokens || 0 };
  if (j && typeof j.total_cost_usd === 'number') r.cost = j.total_cost_usd;
  if (!j || j.is_error) { r.status = `failed: ${j && j.subtype ? j.subtype : 'error result'}`; return r; }
  const text = typeof j.result === 'string' ? j.result.trim() : '';
  if (!text) { r.status = 'empty'; return r; }
  r.status = 'ok';
  r.labels = text.split(/\r?\n/).map((l) => (l.match(/(\S+?\.md):(\d+)/) || [])).filter((m) => m.length).map((m) => `${m[1].replace(/^\[/, '')}:${m[2]}`);
  return r;
}

/** The search itself. Returns { action, reason, ctx, top3, n_terms, n_files, n_candidates, reader }. */
function recall(message, now = Date.now()) {
  const deadline = Date.now() + budgetMs();
  const res = { action: 'silent', reason: '', ctx: '', top3: [], n_terms: 0, n_files: 0, n_candidates: 0, reader: null };
  const room = roomDir();
  if (!room) { res.reason = 'no corpus: room_path missing or not a folder'; return res; }
  const b = buildPool(room, message, now, deadline);
  Object.assign(res, { n_terms: b.n_terms, n_files: b.n_files, n_candidates: b.pool.length });
  const margin = () => b.pool.slice(0, K).map((c) => ({ path: c.path, line: c.s + 1, rel: +c.rel.toFixed(3), terms: c.terms, gate: 'pool' }));
  if (!b.pool.length) { res.reason = b.reason; return res; }

  const rd = readerCall(message, b.pool, now, deadline - Date.now());
  const byLabel = new Map(b.pool.map((c) => [c.label, c]));
  const picked = []; let dropped = 0;
  for (const l of rd.labels) { const c = byLabel.get(l); if (!c) { dropped++; continue; } if (!picked.includes(c)) picked.push(c); }
  const top = picked.slice(0, K);
  res.reader = { model: READER_MODEL, status: rd.status, ms: rd.ms, n_pool: b.pool.length, named: rd.labels.length, dropped, tokens: rd.tokens, cost_usd: rd.cost };
  if (rd.status !== 'ok' || !top.length) {
    res.top3 = margin();
    res.reason = rd.status === 'timeout' ? 'reader timeout' : rd.status === 'empty' ? 'reader returned nothing'
      : rd.status !== 'ok' ? `reader failed (${rd.status.replace(/^failed: /, '')})`
        : dropped ? `reader named only ${dropped} label(s) not in the pool` : 'reader chose none';
    return res;
  }
  // The lines shown are read back from the room's own file, never taken from the reader's answer.
  const shown = [];
  for (const c of top) { let lines; try { lines = fs.readFileSync(c.f, 'utf8').split('\n'); } catch (_) { continue; } shown.push({ ...c, text: lines.slice(c.s, c.e).join('\n') }); }
  if (!shown.length) { res.top3 = margin(); res.reason = 'picked files gone before render'; return res; }
  res.top3 = shown.map((t) => ({ path: t.path, line: t.s + 1, rel: +t.rel.toFixed(3), terms: t.terms, gate: 'reader' }));
  res.ctx = render(shown, message);
  res.action = 'inject';
  res.reason = `${shown.length} passage(s)`;
  return res;
}

/** The block the seat reads, held to CAP_BYTES. Each passage gets an equal share; a long one is cut around his first word in it. */
function render(top, message) {
  const head = `[recall] Lines in the room a reader matched to his message by meaning (a pointer, not a verdict; open the file before you cite it):`;
  const nameOf = (t) => `- ${t.path}:${t.s + 1}${t.e - t.s > 1 ? '-' + t.e : ''}`;
  const share = Math.floor((CAP_BYTES - Buffer.byteLength(head) - 1) / top.length);
  const mine = [...new Set(words(message).filter((w) => !STOP.has(w)).map(stem))];
  const parts = top.map((t) => {
    const name = nameOf(t);
    const room = share - Buffer.byteLength(name) - 2 - 3;   // newline + indent, and room for the cut marks
    let body = t.text.replace(/\s+$/g, '').split('\n').map((l) => '  ' + l.trim()).join('\n');
    if (Buffer.byteLength(body) > room) {
      const low = body.toLowerCase();
      let at = -1; for (const w of mine) { const k = low.indexOf(w); if (k >= 0 && (at < 0 || k < at)) at = k; }
      const from = Math.max(0, at - 80);
      body = (from > 0 ? '  …' : '') + body.slice(from);
      while (body.length && Buffer.byteLength(body) > room - 1) body = body.slice(0, Math.max(0, body.length - Math.max(1, Math.ceil((Buffer.byteLength(body) - room) / 2))));
      body += '…';
    }
    return name + '\n' + body;
  });
  return [head, ...parts].join('\n');
}

function ledger(row) {
  try {
    const dir = consonanceDir('data_dir', '.consonance');
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'recall_ledger.jsonl'), JSON.stringify(row) + '\n');
  } catch (e) { try { process.stderr.write(`recall: ledger not written: ${e.code || e.message}\n`); } catch (_) { /* nothing left to tell */ } }
}

function fire(message, mode, payload) {
  const t0 = Date.now();
  let r;
  try { r = recall(message); } catch (e) { r = { action: 'silent', reason: `threw: ${e && e.message}`, ctx: '', top3: [], n_terms: 0, n_files: 0, n_candidates: 0, reader: null }; }
  const msg = String(message || '');
  ledger({
    ts: new Date().toISOString(), mode, session_id: payload.session_id || null, cwd: payload.cwd || null,
    msg_sha256: crypto.createHash('sha256').update(msg).digest('hex').slice(0, 16), msg_len: msg.length,
    n_terms: r.n_terms, n_files: r.n_files, n_candidates: r.n_candidates, top3: r.top3, action: r.action, reason: r.reason, reader: r.reader,
    bytes: Buffer.byteLength(r.ctx || ''), ms: Date.now() - t0,
    params: { k: K, min_terms: MIN_TERMS, pool_window: POOL_WINDOW, pool_n: POOL_N, pre_n: PRE_N, excerpt: EXCERPT_BYTES, echo_run: ECHO_RUN, cap: CAP_BYTES, budget_ms: budgetMs(), model: READER_MODEL, w: W, tier_sha: TIER_SHA },
  });
  return r.ctx || '';
}

function main() {
  if (process.argv[2] === '--replay') {
    const ctx = fire(process.argv.slice(3).join(' '), 'replay', {});
    if (ctx) process.stdout.write(ctx + '\n');
    return process.exit(0);
  }
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '')) || {}; } catch (_) { payload = {}; }
  const ctx = fire(typeof payload.prompt === 'string' ? payload.prompt : '', 'hook', payload);
  if (ctx) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: ctx } }));
  process.exit(0);
}

module.exports = { CAP_BYTES, recall, words };
if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }
