// UserPromptSubmit hook — recall: his message in, the room searched against it, the best few FOUND LINES put in the seat's
// context before it composes, or nothing.
//
// WHAT IT IS FOR. The room has measured, more than once, that a seat's miss is mostly not a missing file but a known one nobody
// opened (48-53 of 56 reach misses were KNOWN-UNOPENED). A path is one more known thing to not open, so this hook injects the
// LINES themselves, each with its path:line, not a pointer to them.
//
// WHERE IT STARTS FROM: R1 of the 08-30 live-exchange retriever registration. score = relevance + recency + shelf tier; one ledger
// row per firing, injected or silent; silence as a scoreable output (R6); no term rated by the model that reads the output (R8).
// What differs from R1, each on purpose:
//   - relevance is plain word matching (Node built-ins only, no encoder): idf-weighted share of his message's words that meet in
//     one passage of WINDOW lines. A word typed wrong simply does not match.
//   - the live exchange is his message alone (the payload's prompt), not the message plus the seat's last output.
//   - weights are rel 1.0, recency 0.1, tier 0.1, not R1's all-ones. Recency here is 0.995^hours since the file changed, so on the
//     room's own corpus every file touched this week would score near 1 on recency alone; at equal weight recency outranks the
//     words, and a ranker led by recency IS the B-REC baseline it has to beat (R3). Recency and tier break near-ties only.
//   - tier is the shelf's carry flag, frozen below from main.rs corpus_shelf order[] at base cfbdb9fd5, and its digest goes in
//     every ledger row (R8): carried dirs 1, everything else 0.
//
// SILENCE IS THE DEFAULT (ask-surface.js:9-10: "answering a REACHING problem with MORE SURFACE"). A passage is shown only when
//   - at least MIN_TERMS of his words meet in it (one shared word is a coincidence, not a cue), and
//   - that same set of words meets, within one passage, in at most PLACES_MAX files of the room. If his words meet in more places
//     than the hook may show, it cannot say which one he means, and showing three of many is noise (R10: precision first), and
//   - it is not his message quoted back (a run of ECHO_RUN of his words in order): the room's notes quote him, and the note of
//     this very message is not a memory of anything else.
//
// THE CAP: CAP_BYTES per firing, header included. Why this number: three passages of a few lines, about 550 bytes each, is what a
// seat can read before it composes without the block crowding the turn; the room's own measure of what an unchanging block
// becomes is the ferry line read as furniture (R7), and retrieval format draws attention even when the content is noise (R10).
// The pinned carry, the nearest kind of block, is capped at 2000; this stays under it.
//
// THE LAW, from ask-surface.js: every path exits 0. No prompt, no room, a throw, a timeout: silence, plus a ledger row saying which.
// It must never be the reason a prompt fails to submit.
//
// The ledger: <data_dir>/recall_ledger.jsonl, one row per firing. It carries a digest and the length of his message, never its
// words. The seat does not edit it.
//
// CLI, for the exam and for anyone checking it without a live seat:
//   node consonance/hooks/recall.js --replay "<message>"   prints exactly what the hook would inject (nothing when silent).
'use strict';
if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const K = 3;                      // passages injected at most (R5's k)
const WINDOW = 3;                 // lines in one passage
const MIN_TERMS = 2;              // his words that must meet in a passage
const PLACES_MAX = K;             // files in which that same set may meet, at most
const ECHO_RUN = 6;               // his words in a row that make a passage a quote of him
const MAX_TERMS = 30;             // his rarest words kept (one bit each; 30 stays clear of the sign bit)
const CAP_BYTES = 1800;           // per firing, header included; the why is in the header above
const BUDGET_MS = 8000;           // the scan gives up past this and is silent
const W = { rel: 1.0, rec: 0.1, tier: 0.1 };
// The shelf's carried directories, from main.rs corpus_shelf order[] at cfbdb9fd5 ('' is the root of exo_memory, not recursive).
const CARRIED = ['', 'cards', 'memory', 'librarian', 'third_place'];
const TIER_SHA = crypto.createHash('sha256').update(JSON.stringify(CARRIED)).digest('hex').slice(0, 12);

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

/** A word as both sides are matched: lower case, apostrophes dropped, a plural s dropped. */
function norm(w) { return w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w; }
/** Every word of a text, in order, normalised (stop words kept: the echo check needs the order). */
function words(text) { return String(text).toLowerCase().replace(/['\u2019]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length >= 3).map(norm); }

function walk(dir, out) {
  let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of ents) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.isFile() && e.name.toLowerCase().endsWith('.md')) out.push(p);
  }
}

const bits = (m) => { let c = 0; while (m) { m &= m - 1; c++; } return c; };

/** The search itself. Returns { action, reason, ctx, top3, n_terms, n_files, n_candidates }. */
function recall(message, now = Date.now()) {
  const t0 = Date.now();
  const res = { action: 'silent', reason: '', ctx: '', top3: [], n_terms: 0, n_files: 0, n_candidates: 0 };
  const room = roomDir();
  if (!room) { res.reason = 'no corpus: room_path missing or not a folder'; return res; }
  const repo = path.dirname(room);
  const msgWords = words(message);
  const uniq = [...new Set(msgWords.filter((w) => !STOP.has(w) && !/^\d+$/.test(w)))];
  if (uniq.length < MIN_TERMS) { res.reason = `fewer than ${MIN_TERMS} content words`; return res; }

  const files = []; walk(room, files);
  res.n_files = files.length;
  if (!files.length) { res.reason = 'no corpus: no .md files'; return res; }

  // Pass 1: document frequency by substring, per file, for every content word of his; the text kept for pass 2.
  const df = new Map(uniq.map((w) => [w, 0]));
  const docs = [];
  for (const f of files) {
    if (Date.now() - t0 > BUDGET_MS) { res.reason = `timeout after ${BUDGET_MS} ms reading`; return res; }
    let text; try { text = fs.readFileSync(f, 'utf8'); } catch (_) { continue; }
    const low = text.toLowerCase();
    const has = uniq.filter((w) => low.includes(w));
    for (const w of has) df.set(w, df.get(w) + 1);
    if (has.length >= MIN_TERMS) docs.push({ f, text, has });
  }
  const N = files.length;
  const idf = (w) => Math.log((N + 1) / (df.get(w) + 0.5));
  // His rarest words in the room, one bit each. A word the room never holds is not a term (it would only shrink every share).
  const terms = uniq.filter((w) => df.get(w) > 0).sort((a, b) => idf(b) - idf(a)).slice(0, MAX_TERMS);
  res.n_terms = terms.length;
  if (terms.length < MIN_TERMS) { res.reason = `fewer than ${MIN_TERMS} of his words are in the room`; return res; }
  const bit = new Map(terms.map((w, i) => [w, 1 << i]));
  const idfOf = terms.map(idf);
  const totalIdf = idfOf.reduce((a, b) => a + b, 0);
  const relOf = (m) => { let s = 0; for (let i = 0; i < terms.length; i++) if (m & (1 << i)) s += idfOf[i]; return s / totalIdf; };

  // Pass 2: per file, the distinct sets of his words that meet within one passage, each with the passages where it does.
  const placed = [];   // { f, masks: Map<mask, start lines (0-based)> }
  for (const d of docs) {
    if (Date.now() - t0 > BUDGET_MS) { res.reason = `timeout after ${BUDGET_MS} ms matching`; return res; }
    if (d.has.filter((w) => bit.has(w)).length < MIN_TERMS) continue;
    const lines = d.text.split('\n');
    const lm = lines.map((l) => { let m = 0; for (const w of words(l)) { const b = bit.get(w); if (b) m |= b; } return m; });
    const masks = new Map();
    for (let i = 0; i < lines.length; i++) {
      if (!lm[i]) continue;
      let m = 0; for (let j = i; j < Math.min(lines.length, i + WINDOW); j++) m |= lm[j];
      if (bits(m) < MIN_TERMS) continue;
      const at = masks.get(m); if (at) { if (at.length < 4) at.push(i); } else masks.set(m, [i]);
    }
    if (masks.size) placed.push({ f: d.f, lines, masks });
  }

  // Places of a set: the files in which it meets within one passage (a superset counts).
  const placesMemo = new Map();
  const places = (S) => {
    if (placesMemo.has(S)) return placesMemo.get(S);
    let c = 0; for (const p of placed) { for (const m of p.masks.keys()) if ((m & S) === S) { c++; break; } }
    placesMemo.set(S, c); return c;
  };
  const isEcho = (text) => {
    const pw = ' ' + words(text).join(' ') + ' ';
    for (let i = 0; i + ECHO_RUN <= msgWords.length; i++) if (pw.includes(' ' + msgWords.slice(i, i + ECHO_RUN).join(' ') + ' ')) return true;
    return false;
  };
  const rel = (p) => path.relative(repo, p).replace(/\\/g, '/');
  const tierOf = (p) => { const r = path.relative(room, p).replace(/\\/g, '/'); const top = r.includes('/') ? r.split('/')[0] : ''; return CARRIED.includes(top) ? 1 : 0; };

  // Every (file, set) pair, by the share of his words' weight it holds.
  const pairs = [];
  for (const p of placed) for (const [m, starts] of p.masks) pairs.push({ p, m, starts, rel: relOf(m) });
  pairs.sort((a, b) => b.rel - a.rel);
  res.n_candidates = pairs.length;

  const passage = (p, s) => { let e = Math.min(p.lines.length, s + WINDOW); while (e > s + 1 && !p.lines[e - 1].trim()) e--; return { s, e, text: p.lines.slice(s, e).join('\n') }; };
  const near = [];          // the best by words alone, gate or not: the margin a silent firing writes down (R6)
  const chosen = new Map(); // file -> its best passage that passes every gate
  for (const x of pairs) {
    if (Date.now() - t0 > BUDGET_MS) { res.reason = `timeout after ${BUDGET_MS} ms ranking`; return res; }
    if (chosen.size >= 4 * K && x.rel < [...chosen.values()][0].rel - (W.rec + W.tier)) break;
    if (chosen.has(x.p.f)) continue;
    const pl = places(x.m);
    const pass = pl <= PLACES_MAX;
    let pick = null;
    if (pass) for (const s of x.starts) { const ps = passage(x.p, s); if (!isEcho(ps.text)) { pick = ps; break; } }
    if (near.length < K && !near.some((n) => n.f === x.p.f)) near.push({ f: x.p.f, path: rel(x.p.f), line: x.starts[0] + 1, rel: +x.rel.toFixed(3), places: pl, terms: bits(x.m), gate: pass ? (pick ? 'pass' : 'echo') : 'places' });
    if (!pick) continue;
    let mtime = now; try { mtime = fs.statSync(x.p.f).mtimeMs; } catch (_) { /* gone since the walk: no recency */ }
    const rec = Math.pow(0.995, Math.max(0, (now - mtime) / 3.6e6));
    const tier = tierOf(x.p.f);
    chosen.set(x.p.f, { f: x.p.f, path: rel(x.p.f), ...pick, m: x.m, rel: x.rel, places: pl, score: W.rel * x.rel + W.rec * rec + W.tier * tier });
  }

  const top = [...chosen.values()].sort((a, b) => b.score - a.score).slice(0, K);
  if (!top.length) {
    res.top3 = near.map(({ f, ...n }) => n);
    res.reason = near.length ? `no passage passed: best was ${near[0].gate}` : 'no passage held two of his words';
    return res;
  }
  res.top3 = top.map((t) => ({ path: t.path, line: t.s + 1, rel: +t.rel.toFixed(3), score: +t.score.toFixed(3), places: t.places, terms: bits(t.m), gate: 'pass' }));
  res.ctx = render(top, terms);
  res.action = 'inject';
  res.reason = `${top.length} passage(s)`;
  return res;
}

/** The block the seat reads, held to CAP_BYTES. Each passage gets an equal share; a long one is cut around his first word in it. */
function render(top, terms) {
  const head = `[recall] Lines in the room that share words with his message (plain word match, not a verdict; open the file before you cite it):`;
  const nameOf = (t) => `- ${t.path}:${t.s + 1}${t.e - t.s > 1 ? '-' + t.e : ''}`;
  const share = Math.floor((CAP_BYTES - Buffer.byteLength(head) - 1) / top.length);
  const parts = top.map((t) => {
    const name = nameOf(t);
    const room = share - Buffer.byteLength(name) - 2 - 3;   // newline + indent, and room for the cut marks
    let body = t.text.replace(/\s+$/g, '').split('\n').map((l) => '  ' + l.trim()).join('\n');
    if (Buffer.byteLength(body) > room) {
      const low = body.toLowerCase();
      let at = -1; for (let i = 0; i < terms.length; i++) if (t.m & (1 << i)) { const k = low.indexOf(terms[i]); if (k >= 0 && (at < 0 || k < at)) at = k; }
      const from = Math.max(0, at - 80);
      body = (from > 0 ? '  …' : '') + body.slice(from);
      while (Buffer.byteLength(body) > room - 1) body = body.slice(0, Math.max(0, body.length - Math.max(1, Math.ceil((Buffer.byteLength(body) - room) / 2))));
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
  try { r = recall(message); } catch (e) { r = { action: 'silent', reason: `threw: ${e && e.message}`, ctx: '', top3: [], n_terms: 0, n_files: 0, n_candidates: 0 }; }
  const msg = String(message || '');
  ledger({
    ts: new Date().toISOString(), mode, session_id: payload.session_id || null, cwd: payload.cwd || null,
    msg_sha256: crypto.createHash('sha256').update(msg).digest('hex').slice(0, 16), msg_len: msg.length,
    n_terms: r.n_terms, n_files: r.n_files, n_candidates: r.n_candidates, top3: r.top3, action: r.action, reason: r.reason,
    bytes: Buffer.byteLength(r.ctx || ''), ms: Date.now() - t0,
    params: { k: K, window: WINDOW, min_terms: MIN_TERMS, places_max: PLACES_MAX, echo_run: ECHO_RUN, cap: CAP_BYTES, w: W, tier_sha: TIER_SHA },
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
