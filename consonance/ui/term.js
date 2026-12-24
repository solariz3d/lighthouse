// Stage 2: a multi-pane workspace — N embedded claude instances, each its own xterm,
// routed by pane id. Nothing touches window.__TAURI__ until a user action fires, so a
// not-yet-ready global can't break handler attachment at load.
const panes = new Map(); // id -> { term, fit, el }
let listenersReady = false;
let focusPaneId = null;       // the committee's focus pane
const lastTurn = new Map();   // pane -> { role, text } — most recent completed turn
let convene = null;           // active convene: { question, expecting:Set, reached:Set, got:Map }
let lastForming = null;       // last committee synthesis (for "give to focus")

function inv(cmd, args) { return window.__TAURI__.core.invoke(cmd, args); }
function setStatus(t) { const s = document.getElementById('status'); if (s) s.textContent = t; }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// ---- P-LIB-CHANNEL piece 3 (2026-09-06): a gate card renders WHERE THE RECEIVER IS ----
//
// THE MEASURED CAUSE. 39 raised hands in one night waited on a click, and the keeper's own words
// for why (04:32): *"you'd think it would appear in the orch tab."* Every card has always
// rendered into `#gatecards`, which lives inside `<section id="terminal">` — so a pull aimed at
// the orchestrator surfaced in the pane grid, and a card in a tab nobody is looking at is a card
// nobody sees. The failure is invisible to every test that only checks the card was CREATED,
// which is the class this seat has now hit twice (a letter registered where a label was
// expected; `var()` in an SVG presentation attribute). Creation is not arrival.
//
// RESOLUTION IS THE BACKEND'S. `c.target_pane` is the session id `resolve_from` already produced;
// this reads it and never re-derives it. A second resolver in JavaScript is how the two drift
// apart, and `resolve_pane_delegates_and_never_matches_prefixes_itself` (main.rs) says the same
// thing about the Rust side.
//
// AND IT FALLS BACK RATHER THAN DROPS: unresolved target, unknown pane, or a pane in the grid all
// return the terminal stack, which is exactly today's behaviour. This can move a card; it can
// never lose one.
function gateCardHost(targetPane) {
  const fallback = document.getElementById('gatecards');
  const p = targetPane && panes.get(targetPane);
  if (!p || !p.el) return fallback;
  const section = p.el.closest('section.tab');
  if (!section || section.id === 'terminal') return fallback;
  let wrap = section.querySelector('.gatecards');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'gatecards';
    section.insertBefore(wrap, section.firstChild);
  }
  return wrap;
}

// The other half, and without it piece 3 would be a LATERAL move: a card correctly filed in the
// Orchestrator tab is no more visible to someone sitting in Terminal than one filed in Terminal
// was to someone sitting in the Orchestrator. So the tab says it holds one.
//
// IT TRACKS THE CONTAINER, NOT AN EVENT. The mark is present exactly while that tab holds an
// undecided card — counted off the DOM after every append and every decision — so there is no
// second copy of the state to fall out of step with the cards themselves. It deliberately does
// NOT clear when you open the tab: an undecided card is still undecided after you have glanced
// at it, and a mark that clears on attention is how 39 hands went unread.
//
// NOT THE RETIRED PER-TAB AURA. That render (loop_indicator_design_2026-09-02.md, amendments 2-3)
// tried to show WHERE THE BATON IS and was superseded by the logo because a marker between two
// tabs misreads on one hop. This says something else entirely — *a decision is waiting here* —
// and it is anchored to the tab that holds the thing, so there is no direction to misread.
function refreshGateBadge(wrap) {
  const section = wrap && wrap.closest ? wrap.closest('section.tab') : null;
  if (!section) return;
  const n = section.querySelectorAll('.gatecard').length;
  const btn = document.querySelector('.tabs button[data-tab="' + section.id + '"]');
  if (!btn) return;
  btn.classList.toggle('gcpending', n > 0);
  // The Librarian and Third Place buttons ship with a title that TEACHES THE SEAT, and a naive
  // set-then-remove here erases it permanently on the first decided card. The shipped text is
  // stashed once, on first touch, and restored — the badge borrows the tooltip, it does not own it.
  if (btn.dataset.baseTitle === undefined) btn.dataset.baseTitle = btn.getAttribute('title') || '';
  if (n > 0) btn.title = n + ' pull' + (n === 1 ? '' : 's') + ' waiting on your decision here';
  else if (btn.dataset.baseTitle) btn.title = btn.dataset.baseTitle;
  else btn.removeAttribute('title');
}

// The line at the bottom: panes, claude, RAM. The app counts seldom (main.rs `METER_EVERY`), so a pane opened or closed in between
// writes it again from the last count; and the page is touched only when the words change.
let lastMeter = null, hudWords = '';
function writeHud() {
  const m = lastMeter, hud = m && document.getElementById('hud');
  if (!hud) return;
  const usedG = (m.ram_used_mb / 1024).toFixed(1);
  const totG = (m.ram_total_mb / 1024).toFixed(1);
  const frac = m.ram_total_mb ? m.ram_used_mb / m.ram_total_mb : 0;
  const words = panes.size + ' pane' + (panes.size === 1 ? '' : 's') +
    '  ·  claude ' + m.claude_procs + ' · ' + m.claude_mb + 'MB' +
    '  ·  <span class="' + (frac > 0.9 ? 'warn' : '') + '">RAM ' + usedG + '/' + totG + 'GB</span>';
  if (words !== hudWords) hud.innerHTML = hudWords = words;
}

function ensureListeners() {
  if (listenersReady) return;
  const listen = window.__TAURI__.event.listen;
  listen('pty-output', (e) => {
    const p = panes.get(e.payload.pane);
    if (p) paneOutput(p, new Uint8Array(e.payload.data));
  });
  listen('pty-exit', (e) => {
    const p = panes.get(e.payload);
    if (!p) return;
    p.term.write('\r\n\x1b[2m— process exited —\x1b[0m\r\n');
    markDead(e.payload);
    programGone(e.payload);
  });
  // D143: what the backend decided the exit means (pane_exit.rs), and the one automatic reopen of a fixed seat.
  // Both also mean that the program a convene asked is gone: a respawn the app makes sends no pty-exit, only one of these at its end.
  const programGone = (payload) => { const id = String((payload && payload.pane) || payload); stopWaitingFor(id, 'pane ' + id.slice(0, 8) + ' ended'); };
  listen('pane-exit', (e) => { onPaneExit(e.payload); programGone(e.payload); });
  listen('pane-reopened', (e) => { onPaneReopened(e.payload); programGone(e.payload); });
  listen('pane-respawning', (e) => onPaneRespawning(e.payload));
  listen('sysmeter', (e) => { lastMeter = e.payload; writeHud(); });
  listen('cost', (e) => {
    const c = e.payload;
    const outk = (c.output / 1000).toFixed(1);
    const el = document.getElementById('cost');
    if (el) el.textContent = 'session generated: ' + outk + 'k out tok';
    const bs = document.getElementById('breakerstate');
    if (bs) {
      if (c.tripped) bs.innerHTML = '<span class="brk-tripped">⛔ breaker tripped — autonomy paused (click to reset)</span>';
      else if (c.ceiling_out > 0) bs.textContent = 'cap ' + (c.ceiling_out / 1000).toFixed(0) + 'k · at ' + outk + 'k';
      else bs.textContent = '';
    }
  });
  listen('context', (e) => {
    const { pane, ctx, limit } = e.payload;
    const p = panes.get(pane);
    if (!p) return;
    const el = p.el.querySelector('.pctx');
    if (!el) return;
    const pct = limit ? Math.round((ctx / limit) * 100) : 0;
    el.textContent = 'ctx ' + pct + '% · ' + (ctx / 1000).toFixed(0) + 'k';
    el.className = 'pctx' + (pct >= 80 ? ' warn' : '');
  });
  listen('distilled', (e) => {
    renderResonance(e.payload);
    if (e.payload && e.payload.auto) setStatus('summarizer auto-summarized · ' + e.payload.kept + ' kept');
  });
  listen('gate-card', (e) => {
    const c = e.payload;
    const wrap = gateCardHost(c.target_pane);
    if (!wrap) return;
    const card = document.createElement('div');
    card.className = 'gatecard';
    const tgt = c.target ? ' &rarr; <b>' + escapeHtml(c.target) + '</b>' : '';
    card.innerHTML =
      '<div class="gcbody"><span class="gckind">' + escapeHtml(c.kind) + '</span> ' +
      '<b>' + escapeHtml(c.from) + '</b>' + tgt +
      ' <span class="gcint">' + Math.round((c.intensity || 0) * 100) + '%</span>' +
      '<div class="gcwhy">' + escapeHtml(c.why) + '</div></div>' +
      '<div class="gcbtns"><button class="gcapprove">Approve</button><button class="gcdeny">Deny</button></div>';
    const decide = (approve) => {
      card.remove();
      refreshGateBadge(wrap);
      inv('gate_decide', { id: c.id, approve })
        .then(() => setStatus((approve ? 'approved' : 'denied') + ' pull from ' + c.from))
        .catch(e => setStatus('gate decision failed for pull from ' + c.from + ': ' + e));
    };
    card.querySelector('.gcapprove').onclick = () => decide(true);
    card.querySelector('.gcdeny').onclick = () => decide(false);
    wrap.appendChild(card);
    refreshGateBadge(wrap);
  });
  listen('gate-mode', (e) => {
    const el = document.getElementById('gatemode');
    if (el) el.textContent = e.payload;
  });
  listen('tether', (e) => {
    const p = panes.get(e.payload.pane);
    if (!p) return;
    const el = p.el.querySelector('.ptether');
    if (el) el.textContent = 'ref ' + e.payload.referents + ' · nov ' + e.payload.novelty.toFixed(2);
  });
  listen('delta', (e) => {
    const d = e.payload;
    const el = document.getElementById('deltaline');
    if (!el) return;
    el.textContent = 'Δ +' + d.new_confirmed + ' conf · +' + d.new_forks + ' fork · -' + d.resolved_forks + ' resolved · refs ' + d.new_refs + ' · echo ' + d.echo_ratio.toFixed(2) + ' · nov ' + d.novelty.toFixed(2);
  });
  listen('spread', (e) => {
    // seal/land correction (RECONCEPTION.md): low spread = convergence, NOT collapse by itself.
    // grounded convergence is a LANDING (agreeing on real referents); only UNGROUNDED convergence is
    // the echo/folie-a-deux worth a skeptic. Distinguish by groundedness (survival-under-scrutiny).
    const p = e.payload || {};
    const s = Number(p.spread != null ? p.spread : p);   // tolerate a bare-number payload
    const grounded = Number(p.grounded || 0);
    // THE VERDICT LABELS ARE GONE, and the skeptic no longer waits on this number.
    //
    // Measured 2026-08-06 (exo_memory/loop/diversity2_preregistration.md): this gauge scores
    // six equal slices of ONE instance at 0.9162 and six DIFFERENT instances answering one
    // prompt at 0.8201 — it rates one mind as more diverse than six, because minds engaging a
    // shared question converge in wording while one mind changes subject as it goes. So a low
    // reading is not evidence of echo, and "ungrounded (echo?)" was a verdict from a measure
    // pointing the wrong way. It had also never fired: 0 of 144 real laps met the trigger.
    //
    // The number still shows, because it is real and cheap. It shows as a NUMBER.
    const el = document.getElementById('spreadline');
    if (el) el.textContent = 'lexical spread ' + s.toFixed(2) + ' · ground ' + grounded;
    // The skeptic stays available for the chair to invoke — the capability was never the
    // problem, only the claim that a metric knew when to offer it.
    const sb = document.getElementById('skepticbtn');
    if (sb) sb.style.display = '';
  });
  listen('turn', (e) => {
    const { pane, role, text } = e.payload;
    lastTurn.set(pane, { role, text });
    if (panes.has(pane)) panes.get(pane).unread = false;   // it came out of the pane's transcript, so there is one
    // committee: capture a conscripted contributor's first assistant turn after the question came up in its transcript. What it says before that is
    // about the job it was already on: the question waits in its queue until it gets there.
    if (convene && role === 'user' && convene.expecting.has(pane) && isConveneQuestion(text, convene.question)) convene.reached.add(pane);
    if (convene && role === 'assistant' && convene.reached.has(pane) && convene.expecting.has(pane) && !convene.got.has(pane)) {
      convene.got.set(pane, text);
      const p = panes.get(pane);
      if (p) p.el.classList.remove('convening');
      setStatus('convening… ' + convene.got.size + '/' + convene.expecting.size + ' contributed');
      if (convene.got.size >= convene.expecting.size) finishConvene();
    }
    const log = document.getElementById('streamlog');
    if (!log) return;
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = '<span class="pid">' + pane.slice(0, 8) + '</span> ' +
      '<span class="role-' + role + '">' + role + '</span>  ' + escapeHtml(text.slice(0, 280));
    // pin-aware follow: scrolling up to read implicitly pauses the auto-scroll
    const pinned = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    log.appendChild(row);
    while (log.childNodes.length > 100) log.removeChild(log.firstChild);
    if (pinned) log.scrollTop = log.scrollHeight;
    tapNotify(pane, role, text);
  });
  registerDragDrop(listen);
  listenersReady = true;
}

// ---- drag a file onto a pane ----
// Why nothing happened before: Tauri's webview intercepts OS drag-and-drop itself, so the
// HTML5 `drop` event never fires in here — the drop was being swallowed by the frame with
// nobody listening on the other side. The webview's own event is the only route, and it is
// the BETTER one: it carries the real filesystem PATH, which a browser File object never
// does. A path is exactly what the CLI wants — it reads it and attaches the image. Written
// as a bracketed paste like ⎘ and Ctrl+V, so it lands in the input and never auto-submits.
function registerDragDrop(listen) {
  let lit = null;
  const highlight = (el) => {
    if (lit === el) return;
    if (lit) lit.classList.remove('dragover');
    lit = el;
    if (lit) lit.classList.add('dragover');
  };
  // Tauri reports the cursor in PHYSICAL pixels; getBoundingClientRect is in CSS pixels.
  const paneAt = (pos) => {
    if (!pos) return null;
    const dpr = window.devicePixelRatio || 1;
    const x = pos.x / dpr, y = pos.y / dpr;
    for (const [id, p] of panes) {
      const r = p.el.getBoundingClientRect();
      // a pane on an inactive tab is display:none, so its zero rect can never match
      if (r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return id;
    }
    return null;
  };
  const paneElAt = (pos) => { const id = paneAt(pos); return id ? panes.get(id).el : null; };

  listen('tauri://drag-over', (e) => highlight(paneElAt(e.payload && e.payload.position)));
  listen('tauri://drag-leave', () => highlight(null));
  listen('tauri://drag-drop', (e) => {
    highlight(null);
    const payload = e.payload || {};
    const paths = payload.paths || [];
    if (!paths.length) return;
    // dropped over a pane, else the committee's focus, else the only pane there is —
    // dropping onto chrome is a miss, not a reason to guess between several panes
    let id = paneAt(payload.position);
    if (!id && focusPaneId && panes.has(focusPaneId)) id = focusPaneId;
    if (!id && panes.size === 1) id = [...panes.keys()][0];
    if (!id) { setStatus('drop landed outside a pane — drop it on the one you mean'); return; }
    // Windows terminal convention: quote only when the path has spaces. Trailing space so
    // whatever is typed next doesn't glue onto the filename.
    const text = paths.map((p) => (/\s/.test(p) ? '"' + p + '"' : p)).join(' ') + ' ';
    const p = panes.get(id);
    if (p && p.term) p.term.focus();
    inv('pty_write', { pane: id, data: '\x1b[200~' + text + '\x1b[201~' })
      .then(() => setStatus(paths.length + ' file' + (paths.length === 1 ? '' : 's') + ' → pane ' + (p ? p.name : id.slice(0, 8))))
      .catch(() => setStatus('drop failed to reach the pane'));
  });
}

// ---- the tap bar: who / what / how many, at a glance, in 28px ----
let tapUnread = 0;

function renderTapPanes() {
  const el = document.getElementById('tappanes');
  if (!el) return;
  el.innerHTML = [...panes.values()]
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    .map((p) => '<span class="tp" data-pane-letter="' + p.name + '">' + p.name + '</span>').join('');
}

function tapNotify(pane, role, text) {
  const p = panes.get(pane);
  const letter = p ? p.name : String(pane).slice(0, 4);
  const t = document.getElementById('tapticker');
  if (t) t.innerHTML = '<span class="pid">' + escapeHtml(letter) + '</span> ' +
    '<span class="role-' + role + '">' + role + '</span>  ' + escapeHtml(String(text || '').slice(0, 140));
  if (p && role === 'assistant') {
    const lt = document.querySelector('#tappanes .tp[data-pane-letter="' + p.name + '"]');
    if (lt) { lt.classList.add('lit'); setTimeout(() => lt.classList.remove('lit'), 200); }
  }
  const s = document.getElementById('stream');
  if (s && !s.classList.contains('open')) {
    tapUnread++;
    const c = document.getElementById('tapcount');
    if (c) c.textContent = '+' + tapUnread;
  }
}

function toggleTap(open) {
  const s = document.getElementById('stream');
  if (!s) return;
  const to = open != null ? open : !s.classList.contains('open');
  s.classList.toggle('open', to);
  if (to) {
    tapUnread = 0;
    const c = document.getElementById('tapcount');
    if (c) c.textContent = '';
    const log = document.getElementById('streamlog');
    if (log) log.scrollTop = log.scrollHeight;
    const cp = document.getElementById('cmtpanel');            // one drawer at a time —
    if (cp) cp.classList.remove('show');                       // the actionable one wins
  }
}

// The letter registry, mirrored from the backend (data_dir/letters.json). The letter is
// assigned once at pane birth and never released, so it is READ here rather than derived
// from whatever is currently open — deriving it meant a letter did not survive a restart
// and, worse, recycled: close A, spawn another, and the newcomer was also A. On an
// append-only board a reused letter makes A-at-2AM a different instance from A-now.
let paneLetters = {};
async function refreshPaneLetters() {
  try { paneLetters = (await inv('pane_letters')) || {}; } catch (_) { /* keep what we have */ }
}

// D423 (the librarian's ruling 02:2x): ONE allocator. A pane's letter is the backend's (pane_letter, letters.json), or none.
// This used to invent one for a pane missing from the cached copy (the first letter not shown on an open pane), and the
// backend, which never saw it, handed the same letter to the next sibling: the crossed O/N labels of 2026-10-19. A pane the
// cache lacks is asked for again; one the backend has not lettered (no mount: a fresh pane) is shown without a letter.
async function letterFor(id) {
  if (paneLetters[id]) return paneLetters[id];
  await refreshPaneLetters();
  return paneLetters[id] || null;
}
const NO_LETTER = '–';   // shown for a pane the backend gave no letter; never sent as its name

// A pane a person may set to either role is a builder ('committee') or their own ('human'). Any other role is a fixed seat's: Main, the
// librarian, Harmonia, the Third Place. Asked this way round, a seat added later is fixed without being listed here.
const isFixedSeat = (role) => role !== 'committee' && role !== 'human';

function makePaneEl(id, name, cwd, container, role) {
  const el = document.createElement('div');
  el.className = 'pane';
  // header shows state (letter, place, role, gauges); the pid rides in the letter's
  // tooltip and the full path in the short cwd's — verbs reveal on hover (CSS).
  const shortCwd = String(cwd || '~').split(/[\\/]/).filter(Boolean).pop() || '~';
  el.innerHTML =
    '<div class="phead">' +
      '<span class="pname" title="pane name — raise_pull targets this letter · ' + id.slice(0, 8) + '">' + (name || '?') + '</span>' +
      '<span class="pfocus" title="make this the committee focus">◎</span>' +
      '<span class="pcwd" title="' + escapeHtml(cwd || '~') + '">' + escapeHtml(shortCwd) + '</span>' +
      '<span class="prole" title="' + (isFixedSeat(role) ? 'role — fixed: this seat keeps its own' : 'role — click to toggle; only committee panes can receive a gated inject') + '">human</span>' +
      '<span class="ptether" title="groundedness: external referents · novelty vs the board — numbers, not a verdict"></span>' +
      '<span class="pctx" title="context window used"></span>' +
      '<span class="ppaste" title="paste the clipboard into this pane&#39;s input">⎘</span>' +
      '<span class="pcopy" title="copy the latest response to the clipboard">⧉</span>' +
      // Main carries no ✕: the room's own thread is not a click away from gone. It is
      // re-woken from the Wake button, never closed from its own header.
      (role === 'main' ? '' : '<span class="pclose" title="remove this pane">✕</span>') +
    '</div><div class="pterm"></div>';
  document.getElementById(container || 'panes').appendChild(el);
  const closeBtn = el.querySelector('.pclose'); // absent on Main
  if (closeBtn) closeBtn.onclick = () => closePane(id);
  el.querySelector('.pfocus').onclick = () => setFocus(id);
  // A fixed seat's role chip is a readout, not a control — same reasoning as the ✕ above. `role` governs
  // committee inject-assertion, so a button that mutates it sits next to the panes whose role
  // must not move. Unbound here AND guarded in toggleRole: the guard is the load-bearing half,
  // since anything can call toggleRole directly.
  if (!isFixedSeat(role)) el.querySelector('.prole').onclick = () => toggleRole(id);
  el.querySelector('.pcopy').onclick = () => copyPaneOutput(id);
  el.querySelector('.ppaste').onclick = () => pastePaneInput(id);
  return el;
}

// Copy a pane's output straight from the xterm buffer to the OS clipboard, through the Rust
// path we proved works. Sidesteps text selection entirely — no highlight, no mouse-mode, no
// streaming-redraw race. Uses a live selection if there is one, else the whole scrollback.
// Paste the OS clipboard into a pane's input via the proven Rust read path, as one
// bracketed-paste block (newlines preserved, no auto-submit) — a reliable click instead of
// Ctrl+V. The text lands in the input; the chair reviews and hits Enter.
function pastePaneInput(id) {
  inv('clipboard_read').then((t) => {
    if (t) inv('pty_write', { pane: id, data: '\x1b[200~' + t + '\x1b[201~' });
  }).catch(() => {});
}

function copyPaneOutput(id) {
  const p = panes.get(id);
  if (!p || !p.term) return;
  const term = p.term;
  let text = (term.getSelection && term.getSelection()) || '';
  if (!text) {
    const buf = term.buffer.active;
    const lines = [];
    for (let i = 0; i < buf.length; i++) {
      const line = buf.getLine(i);
      lines.push(line ? line.translateToString(true) : '');
    }
    text = latestTurn(lines);
  }
  inv('clipboard_write', { text }).then(() => flashCopied(id, text.length)).catch(() => {});
}

// Pull just the instance's LATEST response out of the rendered TUI: everything after the
// last real user prompt (a "❯ …" line with text typed), minus the bottom input-box chrome
// (separator rules, the empty ❯ box, the ⏵⏵ footer, a trailing ✻ status line). Degrades to
// the whole buffer if those markers aren't present.
function latestTurn(lines) {
  let promptIdx = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (/^\s*❯\s+\S/.test(lines[i])) { promptIdx = i; break; }
  }
  const slice = lines.slice(promptIdx + 1);
  const isChrome = (s) =>
    s.trim() === '' ||
    /^\s*⏵/.test(s) ||                 // ⏵⏵ bypass-permissions footer
    /^[\s─–—-]+$/.test(s) ||           // separator rules
    /^\s*❯\s*$/.test(s) ||             // empty input box
    /^\s*✻/.test(s);                   // ✻ status / "Cooked for Ns"
  let end = slice.length;
  while (end > 0 && isChrome(slice[end - 1])) end--;
  let begin = 0;
  while (begin < end && slice[begin].trim() === '') begin++;
  const out = slice.slice(begin, end).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return out || lines.join('\n').trim();
}

function flashCopied(id, n) {
  const p = panes.get(id);
  const btn = p && p.el && p.el.querySelector('.pcopy');
  if (!btn) return;
  const orig = btn.textContent;
  btn.textContent = '✓' + n;
  setTimeout(() => { if (btn.textContent === '✓' + n) btn.textContent = orig; }, 1400);
}

function attachPane(id, label, cwd, role, container, kept) {
  ensureListeners();
  role = role || 'human';
  // D423: the backend's letter, from the cached registry when it is there, else asked for below; never one worked out here
  const name = role === 'main' ? 'M' : (paneLetters[id] || NO_LETTER);
  const el = makePaneEl(id, name, label, container, role);
  // Reading-first type: Cascadia Mono (ships with Win11, built for long terminal reading,
  // better Il1/O0) at 14/1.25; no blink (N panes pulsing in peripheral vision is noise) —
  // a steady bar marks input, unfocused panes ghost to an outline. Deep scrollback because
  // reading back through a long turn is a constant activity here.
  const term = new Terminal({
    fontFamily: '"Cascadia Mono", Consolas, "Courier New", monospace',
    fontSize: 14,
    lineHeight: 1.25,
    cursorBlink: false,
    cursorStyle: 'bar',
    cursorInactiveStyle: 'outline',
    scrollback: 8000,
    // the view is placed by settleBand, not snapped to the buffer's bottom on each key (that would show the band again
    // until the next output); a key or a paste puts the view back at the input through backToInput instead
    scrollOnUserInput: false,
    theme: { background: '#0B0E14', foreground: '#E6EAF2', cursor: '#5EEAD4', cursorAccent: '#0B0E14', selectionBackground: '#2E3A5C' },
  });
  const fit = new FitAddon.FitAddon();
  term.loadAddon(fit);
  const host = el.querySelector('.pterm');
  term.open(host);
  term.write(BAND_FLOOR);
  host.addEventListener('mousedown', (e) => {
    const p = panes.get(id);
    // a press on the scrollbar is the user moving the view; anywhere else, a view the user did not leave up comes back
    if (p) pressPane(p, !!(e.target && e.target.classList && e.target.classList.contains('xterm-viewport')));
    term.focus();
  });
  host.addEventListener('mouseup', () => { const p = panes.get(id); if (p) releasePane(p, term.hasSelection()); });
  // capture: these run before xterm's own handlers, which stop a page scroll's keydown from reaching the host
  host.addEventListener('wheel', (e) => {
    const p = panes.get(id);
    if (p) wheelPane(p, e.deltaY);
  }, { passive: true, capture: true });
  host.addEventListener('keydown', (e) => {
    const p = panes.get(id);
    if (p && e.shiftKey && (e.key === 'PageUp' || e.key === 'PageDown')) p.handAt = Date.now();
  }, true);
  // added after xterm's own scroll listener (registered at open), so the view's row is synced when readHand reads it
  const viewport = host.querySelector('.xterm-viewport');
  if (viewport) viewport.addEventListener('scroll', () => { const p = panes.get(id); if (p) readHand(p); }, { passive: true });
  followWhenShown(host, () => panes.get(id));   // a hidden tab's pane comes back at the present
  // the way back, shown while the pane is not following its chat (setHand)
  const jump = document.createElement('button');
  jump.type = 'button';
  jump.className = 'pjump';
  jump.title = 'not following the chat: back to the input';
  jump.textContent = '↓';
  jump.addEventListener('mousedown', (e) => e.stopPropagation());
  jump.addEventListener('mouseup', (e) => e.stopPropagation());
  jump.addEventListener('click', () => { const p = panes.get(id); if (p) backToInput(p); term.focus(); });
  host.appendChild(jump);
  if (term.textarea) term.textarea.addEventListener('focus', () => { const p = panes.get(id); if (p && !p.byHand) settleBand(p, true); });
  term.onKey(() => { const p = panes.get(id); if (p) backToInput(p); });
  term.onData((d) => inv('pty_write', { pane: id, data: d }));

  // Copy-on-select: write the selection to the NATIVE clipboard the instant it's made,
  // before a streaming redraw can clear it. (Ctrl+C-with-selection was flaky for exactly
  // that reason — the render ate the selection between highlight and keypress.) Never write
  // an empty selection, so a later clear can't wipe what you just copied. This is the
  // reliable path; the Ctrl+C handler below stays as a manual fallback.
  term.onSelectionChange(() => {
    const sel = term.getSelection();
    if (sel) inv('clipboard_write', { text: sel }).catch(() => {});
  });

  // paste -> PTY. WebView2 swallows JS clipboard access, so read it through Rust on
  // Ctrl/Cmd+V, and also catch right-click paste events.
  // bracketed paste (\x1b[200~ … \x1b[201~) so a multi-line paste lands as ONE block — without it,
  // every newline in the clipboard is read as Enter and submits the chunk early. No \r, so it
  // doesn't auto-send: the text lands in the input, the chair reviews and hits Enter.
  function writePaste(t) {
    if (!t) return;
    const p = panes.get(id);
    if (p) backToInput(p);
    inv('pty_write', { pane: id, data: '\x1b[200~' + t + '\x1b[201~' });
  }
  function pasteInto() {
    inv('clipboard_read').then(writePaste).catch(() => {});
  }
  term.attachCustomKeyEventHandler((e) => {
    if (e.type === 'keydown' && (e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) {
      e.preventDefault();
      pasteInto();
      return false;
    }
    // Ctrl/Cmd+C with a selection -> copy (write through Rust; WebView2 blocks JS clipboard).
    // Without a selection, fall through so the raw SIGINT reaches the PTY (terminal-standard).
    if (e.type === 'keydown' && (e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
      const sel = term.getSelection();
      if (sel) {
        e.preventDefault();
        inv('clipboard_write', { text: sel }).catch(() => {});
        return false;
      }
    }
    return true;
  });
  host.addEventListener('paste', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const cd = ev.clipboardData || window.clipboardData;
    const text = cd ? cd.getData('text') : '';
    if (text) writePaste(text);
    else pasteInto();
  }, true);

  panes.set(id, { term, fit, el, cwd, role, name, label: label || '', kept: !!kept, container: container || 'panes' });
  writeHud();
  if (name !== NO_LETTER) inv('set_pane_name', { pane: id, name }).catch(() => {});
  else letterFor(id).then((l) => {   // D423: not in the cached registry yet: the backend's letter, once read
    const p = panes.get(id), tag = el.querySelector('.pname');
    if (!p || !l) { if (tag) tag.title = 'no letter: the backend gave this pane none (it has no mount) · ' + id.slice(0, 8); return; }
    p.name = l; if (tag) tag.textContent = l;
    inv('set_pane_name', { pane: id, name: l }).catch(() => {});
  });
  if (role !== 'human') {
    const rb = el.querySelector('.prole');
    if (rb) { rb.textContent = role; rb.classList.toggle('committee', role === 'committee'); }
  }
  updateConveneBtn();
  renderTapPanes();
  setStatus(panes.size + ' pane' + (panes.size === 1 ? '' : 's'));
  setTimeout(fitAll, 80);
  term.focus();
}

async function addPane() {
  setStatus('opening pane…');
  const cwd = document.getElementById('termcwd').value.trim();
  let id;
  try {
    id = await inv('pty_spawn', { cwd });
  } catch (e) {
    setStatus('pane spawn failed: ' + e);
    return;
  }
  const sp = document.getElementById('spawnpop');
  if (sp) sp.classList.remove('show');
  attachPane(id, cwd, cwd);
}

async function addSibling() {
  const btn = document.getElementById('sibling');
  if (btn) { btn.disabled = true; btn.textContent = 'waking…'; }
  setStatus('a briefed instance is waking on the startup brief…');
  try {
    const r = await inv('spawn_sibling');
    // siblings persist by default (the backend registers them kept); pass kept so ✕ removes them.
    // role comes from the backend now — siblings are committee from birth (chair-addressable).
    attachPane(r.pane, '✦ brief', r.cwd, r.role || 'committee', 'panes', true);
    setStatus('briefed instance woken · ' + r.cwd + ' — persists until removed');
  } catch (e) {
    setStatus('briefed-instance spawn failed: ' + e);
  }
  if (btn) { btn.disabled = false; btn.textContent = '✦ Brief'; }
}

async function addFresh() {
  const btn = document.getElementById('fresh');
  if (btn) { btn.disabled = true; btn.textContent = 'waking…'; }
  setStatus('a fresh instance is waking — no brief, stock claude…');
  try {
    const r = await inv('spawn_fresh');
    // fresh panes persist by default too (born kept); a vanilla mind on committee plumbing —
    // the chair can inject and read, but it wakes with no room, no board, stock permissions.
    attachPane(r.pane, '○ fresh', r.cwd, r.role || 'committee', 'panes', true);
    setStatus('fresh instance woken · ' + r.cwd + ' — unbriefed; persists until removed');
  } catch (e) {
    setStatus('fresh-instance spawn failed: ' + e);
  }
  if (btn) { btn.disabled = false; btn.textContent = '○ Fresh'; }
}

async function addRoom() {
  const btn = document.getElementById('room');
  if (btn) { btn.disabled = true; btn.textContent = 'opening…'; }
  setStatus('opening a room — a personal growing space, yours from the first turn…');
  try {
    const r = await inv('new_room', { name: null });
    // rooms persist by default (born kept, like siblings); scoped perms, never bypassed
    attachPane(r.pane, '⌂ room', r.cwd, 'human', 'panes', true);
    setStatus('room opened · ' + r.cwd + ' — persists until removed');
  } catch (e) {
    setStatus('room open failed: ' + e);
  }
  if (btn) { btn.disabled = false; btn.textContent = '⌂ Room'; }
}

async function addBody() {
  const btn = document.getElementById('body');
  if (btn) { btn.disabled = true; btn.textContent = 'spawning…'; }
  const cwd = document.getElementById('termcwd').value.trim();
  setStatus('spawning a sandboxed worker…');
  try {
    const r = await inv('spawn_body', { cwd });
    attachPane(r.pane, r.worktree ? '✦ worker · worktree' : '✦ worker · sandbox', r.cwd, 'committee');
    setStatus('sandboxed worker in ' + r.cwd + (r.worktree ? ' (git worktree)' : ''));
  } catch (e) {
    setStatus('sandboxed-worker spawn failed: ' + e);
  }
  if (btn) { btn.disabled = false; btn.textContent = '✦ Sandbox'; }
}

// ---- Stage 10: the housed Main instance ----
//
// ONE OWNER FOR THE BUTTON. Its state used to be written in three places — disabled here on
// entry, relabelled on success, re-enabled from wakeMain's catch, and handed back from
// closePane — and the idle label was spelled two different ways: 'Wake the orchestrator' in
// index.html and resetWakeMain, 'Wake the Main instance' in the catch. Three writers and two
// spellings for one control is how a button ends up describing a state the app is not in.
// Sibling/Room/Sandbox restore their buttons unconditionally after the try; Main cannot, because
// it is a singleton and must STAY disabled once awake — so the states are named instead.
const WAKE_MAIN_STATES = {
  idle:   { disabled: false, text: 'Wake the orchestrator' },   // the label index.html ships with
  waking: { disabled: true,  text: 'waking…' },
  awake:  { disabled: true,  text: 'Main is awake' },
  // D143: never "awake" over an exited child. Disabled: the dead session is still Main's, so ↻ on its pane is the way.
  reopening: { disabled: true, text: "Main's process exited — reopening it once" },
  exited: { disabled: true, text: "Main's process EXITED — ↻ on its pane" },
};

function setWakeMain(state) {
  const btn = document.getElementById('wakemain');
  const s = WAKE_MAIN_STATES[state];
  if (btn && s) { btn.disabled = s.disabled; btn.textContent = s.text; }
}

// A seat closed with its ✕ goes back the way ↻ starts one, pty_reopen on the same pane: the app goes on reading the seat's transcript
// while the file is on disk, so its reader is still there. A seat that went fresh and has said nothing since (`unread`) has no
// transcript yet, and its reader may have ended with the old one: it goes back through its spawn command, which sees to a reader.
// How many readers a pane ends up with is decided in the app (start_tailer); this only takes the door that leaves it least to decide.
const closedSeats = new Map();   // role -> { pane, cwd }
async function reopenClosedSeat(role) {
  const seat = closedSeats.get(role);
  if (!seat) return null;
  await inv('pty_reopen', { pane: seat.pane, cwd: seat.cwd });
  closedSeats.delete(role);
  return seat;
}

// D696: the three seats wake at launch with these same functions (restoreKeptPanes → wakeSeatsAtLaunch). Each spawn command
// refuses a second seat in main.rs's words ("the Main instance is already awake", "the Librarian is already awake", "the Third
// Place is already open"), before it spawns or writes anything. At launch that refusal means the seat is running: it is said
// nowhere and the button reads awake. A click is unchanged (onclick hands these a MouseEvent, never AT_LAUNCH), and any other
// refusal at launch is shown as a click shows it. ui/wake-at-launch.test.js reads those words from main.rs.
const AT_LAUNCH = 'at-launch';
const alreadyRunning = (e) => /\balready (awake|open)\b/.test(String(e));

async function wakeMain(how) {
  setWakeMain('waking');
  try {
    const r = (await reopenClosedSeat('main')) || await inv('spawn_main');
    attachPane(r.pane, '★ Main', r.cwd, 'main', 'mainpane');
    setWakeMain('awake');
    setStatus('the Main instance is awake — talk to it here');
  } catch (e) {
    if (how === AT_LAUNCH && alreadyRunning(e)) { setWakeMain('awake'); return; }
    // NOTE, not fixed here: if spawn_main SUCCEEDS and attachPane then throws, the backend has a
    // Main and the button says idle, so a second click asks for a second one. Whether spawn_main
    // is idempotent is a backend question I have not verified — flagged rather than guessed at.
    setStatus('' + e);
    setWakeMain('idle');
  }
}

/* The Librarian seat. Mirrors wakeMain rather than inventing a second shape -- one pattern for
 * "a persistent seat lives in its own tab" is the whole point of copying it.
 *
 * Note the failure wakeMain documents and does not fix: if the spawn SUCCEEDS and attachPane then
 * throws, the backend has a seat while the button says idle, so a second click asks for a second
 * one. Here that is defended at the BACKEND -- spawn_librarian refuses when the pane is already
 * registered -- so the worst case is a visible error rather than two librarians.
 */
const WAKE_LIB_STATES = {
  idle:   { disabled: false, text: 'Wake the librarian' },
  waking: { disabled: true,  text: 'waking…' },
  awake:  { disabled: true,  text: 'the librarian is awake' },
  reopening: { disabled: true, text: "the librarian's process exited — reopening it once" },
  exited: { disabled: true, text: "the librarian's process EXITED — ↻ on its pane" },
};

function setWakeLibrarian(state) {
  const btn = document.getElementById('wakelibrarian');
  const s = WAKE_LIB_STATES[state];
  if (btn && s) { btn.disabled = s.disabled; btn.textContent = s.text; }
}

function resetWakeLibrarian() { setWakeLibrarian('idle'); }

async function wakeLibrarian(how) {
  setWakeLibrarian('waking');
  try {
    const r = (await reopenClosedSeat('librarian')) || await inv('spawn_librarian');
    attachPane(r.pane, '▤ Librarian', r.cwd, 'librarian', 'librarianpane');
    setWakeLibrarian('awake');
    setStatus('the librarian is awake — it holds the room; ask it for a path, not an opinion');
  } catch (e) {
    if (how === AT_LAUNCH && alreadyRunning(e)) { setWakeLibrarian('awake'); return; }   // D696: see AT_LAUNCH
    setStatus('' + e);
    setWakeLibrarian('idle');
  }
}
/* The Third Place. Same shape as wakeLibrarian for the same stated reason -- one pattern for
 * "a persistent seat lives in its own tab". The differences are all in the BACKEND and are the
 * design: no PaneNames entry (nothing can address it), a role outside ADDRESSABLE_SEATS (the
 * chair is refused it the way it is refused a person), and no MCP mount (it has no channel at
 * all). Nothing here needs to enforce that, and nothing here should try to.
 */
const WAKE_TP_STATES = {
  idle:   { disabled: false, text: 'Open the third place' },
  waking: { disabled: true,  text: 'opening…' },
  awake:  { disabled: true,  text: 'the third place is open' },
  reopening: { disabled: true, text: "the third place's process exited — reopening it once" },
  exited: { disabled: true, text: "the third place's process EXITED — ↻ on its pane" },
};

// D143: one entry point from a pane's role to its seat's wake control. A committee or human pane has none.
function setSeatWake(role, state) {
  if (role === 'main') setWakeMain(state);
  else if (role === 'librarian') setWakeLibrarian(state);
  else if (role === 'third_place') setWakeThirdPlace(state);
  else if (role === 'harmonia') setWakeHarmonia(state);
}

function setWakeThirdPlace(state) {
  const btn = document.getElementById('wakethirdplace');
  const s = WAKE_TP_STATES[state];
  if (btn && s) { btn.disabled = s.disabled; btn.textContent = s.text; }
}

function resetWakeThirdPlace() { setWakeThirdPlace('idle'); }

/* L368 (B): Harmonia, the lander's own seat. Same shape as the librarian's and the Third Place's: a persistent seat in its own tab.
 * Harmonia's backend (spawn, intake, retire) is O's; `spawn_harmonia` is the command this calls. */
const WAKE_HARMONIA_STATES = {
  idle:   { disabled: false, text: 'Wake Harmonia' },
  waking: { disabled: true,  text: 'waking…' },
  awake:  { disabled: true,  text: 'Harmonia is awake' },
  reopening: { disabled: true, text: "Harmonia's process exited — reopening it once" },
  exited: { disabled: true, text: "Harmonia's process EXITED — ↻ on Harmonia's pane" },
};

function setWakeHarmonia(state) {
  const btn = document.getElementById('wakeharmonia');
  const s = WAKE_HARMONIA_STATES[state];
  if (btn && s) { btn.disabled = s.disabled; btn.textContent = s.text; }
}

async function wakeHarmonia(how) {
  setWakeHarmonia('waking');
  try {
    const r = (await reopenClosedSeat('harmonia')) || await inv('spawn_harmonia');
    attachPane(r.pane, '◈ Harmonia', r.cwd, 'harmonia', 'harmoniapane');
    setWakeHarmonia('awake');
    setStatus('Harmonia is awake — they join the pieces and land them');
  } catch (e) {
    if (how === AT_LAUNCH && alreadyRunning(e)) { setWakeHarmonia('awake'); return; }
    setStatus('' + e);
    setWakeHarmonia('idle');
  }
}

async function wakeThirdPlace(how) {
  setWakeThirdPlace('waking');
  try {
    const r = (await reopenClosedSeat('third_place')) || await inv('spawn_third_place');
    attachPane(r.pane, '◇ Third Place', r.cwd, 'third_place', 'thirdplacepane');
    setWakeThirdPlace('awake');
    setStatus('the third place is open — it reaches nothing else here, and nothing reaches it');
  } catch (e) {
    if (how === AT_LAUNCH && alreadyRunning(e)) { setWakeThirdPlace('awake'); return; }   // D696: see AT_LAUNCH
    setStatus('' + e);
    setWakeThirdPlace('idle');
  }
}

// ---- Stage 6: the live committee — pick a focus pane, the rest convene to feed it ----
function setFocus(id) {
  focusPaneId = (focusPaneId === id) ? null : id;
  panes.forEach((p, pid) => {
    const on = pid === focusPaneId;
    p.el.classList.toggle('focus', on);
    const f = p.el.querySelector('.pfocus');
    if (f) f.textContent = on ? '◉' : '◎';
  });
  updateConveneBtn();
  setStatus(focusPaneId ? ('focus: ' + focusPaneId.slice(0, 8) + ' — ⛬ convene to gather the others') : 'focus cleared');
}

// Who Convene asks: the builders, less the one in focus. Never a fixed seat, and never a person's own pane.
function buildersToAsk() { return [...panes].filter(([id, p]) => id !== focusPaneId && p.role === 'committee'); }

// The ones that can answer: a pane whose program has ended cannot.
function buildersAlive() { return buildersToAsk().filter(([, p]) => !p.el.classList.contains('dead')); }

function updateConveneBtn() {
  const b = document.getElementById('convene');
  if (b) b.disabled = !(focusPaneId && buildersToAsk().length);
}

function toggleRole(id) {
  const p = panes.get(id);
  if (!p) return;
  /* A fixed seat's role does not toggle. The ternary below reads "committee ? human : committee", so from
   * a seat's own role the FIRST click lands on 'committee' — not 'human' — which makes the seat
   * chair-addressable and inject-assertable, and set_pane_role persists it. No click leads back to the
   * seat's own role, and its wake button and gauges stop knowing it. */
  if (isFixedSeat(p.role)) { setStatus('this seat’s role is fixed'); return; }
  p.role = p.role === 'committee' ? 'human' : 'committee';
  inv('set_pane_role', { pane: id, role: p.role }).catch(() => {});
  const el = p.el.querySelector('.prole');
  if (el) { el.textContent = p.role; el.classList.toggle('committee', p.role === 'committee'); }
  updateConveneBtn();
  setStatus('pane ' + id.slice(0, 8) + ' → ' + p.role);
}

// inject text as a bracketed paste (preserves newlines) then submit — robust for live panes
// D423 part 2: and CONFIRM the submit, by D415's rules (main.rs `deliver`, `submit_step`, `ours_in_box`), read on the screen this pane
// shows. The paste, 70 ms, one Enter as before; then the composer is read at 200, 300, 600 and 1,200 ms. Gone is a submit. OUR text still
// there gets a lone Enter again, up to 3 times, never a second paste (a paste appends). Text that is not ours gets no key, and the keeper's
// text already in the box gets nothing pasted onto it. Unreadable is never called submitted and never gets a retried Enter. No key that
// edits the box (backspace, escape, ctrl-u) is ever written. Resolves { outcome: 'submitted' | 'not-submitted' | 'not-ours' | 'occupied'
// | 'unknown', retries }; the callers say NOT SUBMITTED or NOT DELIVERED when it is either.
const SUBMIT_CHECK_GAPS_MS = [200, 300, 600, 1200];
const RECEIPT_NEEDLE_CHARS = 40, RECEIPT_NEEDLE_MIN = 8;   // main.rs receipt_needle: the squeezed head and tail, none under 8 characters
const squeezeText = (s) => String(s).replace(/\s+/g, '');
const isRuleRow = (s) => { const t = s.replace(/\s+$/, ''); return t.length > 0 && /^─+$/.test(t); };
/** The visible screen as two grids, cell for cell: `rendered` (every glyph) and `typed` (default-colour cells only, so a dim suggestion is blank). null: nothing to read. */
function paneScreen(pane) {
  const p = panes.get(pane), term = p && p.term;
  if (!term || !term.buffer || !term.buffer.active) return null;
  const buf = term.buffer.active, rendered = [], typed = [];
  for (let y = buf.baseY; y < buf.baseY + term.rows; y++) {
    const line = buf.getLine(y); if (!line) continue;
    let r = '', ty = '';
    for (let x = 0; x < line.length; x++) {
      const c = line.getCell(x); if (!c || c.getWidth() === 0) continue;
      const ch = c.getChars() || ' ';
      r += ch; ty += c.isFgDefault() ? ch : ' '.repeat(ch.length);
    }
    rendered.push(r); typed.push(ty);
  }
  return { rendered, typed };
}
/** main.rs composer_row: the last ❯ row, and only when a full-width rule is directly above it. */
function composerRowOf(rendered) {
  let i = -1; for (let k = rendered.length - 1; k >= 0; k--) if (/^\s*❯/.test(rendered[k])) { i = k; break; }
  return i > 0 && isRuleRow(rendered[i - 1]) ? i : -1;
}
/** main.rs composer_state: 'empty' | 'text' | 'unreadable'. */
function composerStateOf(s) {
  if (!s) return 'unreadable';
  const i = composerRowOf(s.rendered); if (i < 0) return 'unreadable';
  const m = s.rendered[i].indexOf('❯');
  return s.typed[i].slice(m + 1).trim() === '' ? 'empty' : 'text';
}
/** main.rs ours_in_box: the composer row and the rows under it to the next rule hold our head or tail needle, or a collapsed paste of our line count. */
function oursInBox(s, text) {
  const i = composerRowOf(s.rendered); if (i < 0) return false;
  let end = s.rendered.length; for (let k = i + 1; k < s.rendered.length; k++) if (isRuleRow(s.rendered[k])) { end = k; break; }
  const box = squeezeText(s.rendered.slice(i, end).join('')), sq = squeezeText(text);
  if (sq.length >= RECEIPT_NEEDLE_MIN && (box.includes(sq.slice(0, RECEIPT_NEEDLE_CHARS)) || box.includes(sq.slice(-RECEIPT_NEEDLE_CHARS)))) return true;
  const lines = (String(text).match(/\n/g) || []).length;
  return lines > 0 && [...box.matchAll(/\[Pastedtext#\d+\+(\d+)lines?\]/g)].some((m) => Number(m[1]) === lines);
}
/** main.rs submit_step, one reading's decision. */
function submitStepOf(reading, ours, retriesSent) {
  if (reading === 'empty') return 'submitted';
  if (reading === 'unreadable') return 'unknown';
  if (!ours) return 'not-ours';
  return retriesSent < SUBMIT_CHECK_GAPS_MS.length - 1 ? 'retry' : 'not-submitted';
}
async function injectAndSend(pane, text) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const write = (data) => inv('pty_write', { pane, data });
  // the keeper's own text in the box: nothing goes onto it (a paste would append to it, and the Enter would send both)
  const before = paneScreen(pane);
  if (composerStateOf(before) === 'text' && !oursInBox(before, text)) return { outcome: 'occupied', retries: 0 };
  write('\x1b[200~' + text + '\x1b[201~');
  await wait(70);
  write('\r');
  let retries = 0;
  for (const gap of SUBMIT_CHECK_GAPS_MS) {
    await wait(gap);
    const s = paneScreen(pane), step = submitStepOf(composerStateOf(s), !!s && oursInBox(s, text), retries);
    if (step !== 'retry') return { outcome: step, retries };
    write('\r'); retries++;
  }
  return { outcome: 'unknown', retries };   // unreachable: the last gap's reading is never a retry
}
/** The status words for an outcome that did not go in, or '' when it did. */
function notSentWords(pane, out) {
  const who = 'pane ' + String(pane).slice(0, 8);
  if (!out || out.outcome === 'submitted') return '';
  if (out.outcome === 'not-submitted') return `NOT SUBMITTED: the text is in ${who}'s input box after ${out.retries} retried Enter${out.retries === 1 ? '' : 's'}. Press Enter there; do not send it again`;
  if (out.outcome === 'occupied') return `NOT DELIVERED: ${who}'s input box already had text in it, so nothing was pasted`;
  if (out.outcome === 'not-ours') return `NOT CONFIRMED: other text is in ${who}'s input box now; no Enter was pressed on it`;
  return `UNCONFIRMED: ${who}'s input box could not be read after the Enter`;
}

function openConvene() {
  if (!focusPaneId) { setStatus('◎ a pane first to set the committee focus'); return; }
  if (!buildersAlive().length) { setStatus('need at least one other builder to convene'); return; }
  const lt = lastTurn.get(focusPaneId);
  document.getElementById('convtext').value = lt ? lt.text : '';
  document.getElementById('convbar').classList.add('show');
  document.getElementById('convtext').focus();
}

function cancelConvene() { document.getElementById('convbar').classList.remove('show'); }

// A builder that has not got to the question by then is let go, so one long job cannot hold the convene open for good. One that has it is waited for.
const CONVENE_REACH_MIN = 10;
/** Is this message, as a builder's transcript holds it (it may be wrapped, and its line ends changed), the convene's question? */
function isConveneQuestion(text, question) { return squeezeText(text).includes('FOCUSTHREAD:' + squeezeText(question.slice(0, 4000)).slice(0, RECEIPT_NEEDLE_CHARS)); }

function broadcast() {
  const question = document.getElementById('convtext').value.trim();
  if (!question) { setStatus('nothing to convene around'); return; }
  document.getElementById('convbar').classList.remove('show');
  const msg = '[Consonance committee — the focus instance is working on the thread below. Add your input from your own vantage and current context, briefly and concretely. Do not restate it; contribute or push back.]\n\nFOCUS THREAD:\n' + question.slice(0, 4000);
  // a convene that never completed (contributor pane lost its watcher) leaves stale glow behind
  panes.forEach((p) => p.el.classList.remove('convening'));
  const expecting = new Set(), got = new Map(), builders = buildersAlive();
  builders.forEach(([pid, p]) => {
    const lt = lastTurn.get(pid);
    if (lt && lt.role === 'user') return;          // busy: awaiting its own reply — skip
    const sent = injectAndSend(pid, msg);
    expecting.add(pid);
    p.el.classList.add('convening');
    // D423: a pane whose box held other text got nothing, so it is not waited for; one left NOT SUBMITTED still is (an Enter there sends it)
    sent.then((out) => {
      const why = notSentWords(pid, out);
      if (!why || !convene || convene.expecting !== expecting || !expecting.has(pid) || got.has(pid)) return;   // it answered, or is no longer waited for
      if (out.outcome === 'occupied') stopWaitingFor(pid, why);
      else setStatus(why);
    });
  });
  if (!expecting.size) { setStatus(builders.length ? 'all other builders are busy — try again shortly' : 'no other builder to convene'); return; }
  const reached = new Set();
  convene = { question, expecting, got, reached };
  setTimeout(() => {
    for (const pid of [...expecting]) {
      if (convene && convene.expecting === expecting && !reached.has(pid)) stopWaitingFor(pid, 'pane ' + pid.slice(0, 8) + ' did not get to the question in ' + CONVENE_REACH_MIN + ' minutes');
    }
  }, CONVENE_REACH_MIN * 60000);
  setStatus('convening… 0/' + expecting.size + ' (the panes are answering live)');
}

// A builder that cannot answer any more (closed, ended, started again, or never given the question) is not waited for. One that has
// answered stays counted, on both sides, so its going neither loses the answer nor ends the convene for the others.
function stopWaitingFor(id, why) {
  if (!convene || !convene.expecting.has(id) || convene.got.has(id)) return;
  const { expecting, got } = convene, p = panes.get(id);
  expecting.delete(id);
  if (p) p.el.classList.remove('convening');
  if (!expecting.size) { convene = null; setStatus(why + '; nobody left to convene'); return; }
  if (got.size >= expecting.size) { finishConvene(); return; }
  setStatus(why + '; convening… ' + got.size + '/' + expecting.size + ' contributed');
}

async function finishConvene() {
  const c = convene;
  convene = null;
  const contributions = [...c.got.entries()].map(([pid, text]) => ({ who: pid.slice(0, 8), text }));
  setStatus('triangulating ' + contributions.length + ' contribution' + (contributions.length === 1 ? '' : 's') + '…');
  try {
    lastForming = await inv('committee_form', { question: c.question, contributions });
    document.getElementById('cmtbody').innerHTML = renderForming(lastForming);
    toggleTap(false);                                   // one drawer at a time
    document.getElementById('cmtpanel').classList.add('show');
    setStatus('committee formed — review, then → give to focus');
  } catch (e) {
    setStatus('triangulation failed: ' + e);
  }
}

function renderForming(f) {
  f = f || {};
  const sec = (cls, head, items, render) => {
    let h = '<div class="fsec"><div class="fhead ' + cls + '">' + head + '</div>';
    if (!items || !items.length) h += '<div class="fitem muted">— none —</div>';
    else items.forEach((it) => { h += render(it); });
    return h + '</div>';
  };
  let h = '<div class="forming">';
  h += sec('confirmed', 'confirmed — ≥2 contributors converged', f.confirmed,
    (c) => '<div class="fitem">' + escapeHtml(c.claim || '') + ' <span class="ffrom">' + escapeHtml((c.from || []).join(', ')) + '</span></div>');
  h += sec('forks', 'forks — held divergence, the focus decides', f.forks, (fk) => {
    let s = '<div class="fitem"><b>' + escapeHtml(fk.axis || '') + '</b>';
    (fk.positions || []).forEach((p) => { s += '<div class="fpos"><span class="ffrom">' + escapeHtml(p.who || p.vantage || '') + ':</span> ' + escapeHtml(p.pos || '') + '</div>'; });
    return s + '</div>';
  });
  h += sec('novel', 'novel — a new angle to consider', f.novel,
    (n) => '<div class="fitem">' + escapeHtml(n.thing || '') + ' <span class="ffrom">' + escapeHtml(n.from || '') + '</span></div>');
  return h + '</div>';
}

function formingToText(f) {
  f = f || {};
  let s = '[Committee input on your current thread]\n';
  if ((f.confirmed || []).length) {
    s += '\nCONFIRMED (≥2 of us converged — trust):\n';
    f.confirmed.forEach((c) => { s += '- ' + (c.claim || '') + '\n'; });
  }
  if ((f.forks || []).length) {
    s += '\nFORKS (we diverge — your call):\n';
    f.forks.forEach((fk) => {
      s += '- ' + (fk.axis || '') + '\n';
      (fk.positions || []).forEach((p) => { s += '    · ' + (p.who || p.vantage || '') + ': ' + (p.pos || '') + '\n'; });
    });
  }
  if ((f.novel || []).length) {
    s += '\nNOVEL (consider):\n';
    f.novel.forEach((n) => { s += '- ' + (n.thing || '') + '\n'; });
  }
  return s;
}

async function giveToFocus() {
  if (!lastForming || !focusPaneId) { setStatus('no focus pane to give to'); return; }
  const pane = focusPaneId, sent = injectAndSend(pane, formingToText(lastForming));
  document.getElementById('cmtpanel').classList.remove('show');
  setStatus('committee input given to focus ' + pane.slice(0, 8));
  const out = await sent, why = notSentWords(pane, out);   // D423: say so when it did not go in
  if (why) setStatus(why);
}

function dismissCommittee() { document.getElementById('cmtpanel').classList.remove('show'); }

function fitPane(id) {
  const p = panes.get(id);
  if (!p) return;
  try {
    p.fit.fit();
    const rows = p.term.rows, cols = p.term.cols;
    // Only resize claude when the size ACTUALLY changed. fitAll fires on many triggers (window
    // resize, tab clicks, a ResizeObserver on any layout shift), and most compute the SAME dims.
    // A no-op resize still delivers a SIGWINCH that makes claude repaint its whole TUI, and a
    // repaint landing mid-submission is what occasionally bakes the highlighted input box into the
    // scrollback (the rare "input bar glued to the last output" artifact). Skip unchanged resizes.
    if (rows !== p.sentRows || cols !== p.sentCols) {
      p.sentRows = rows; p.sentCols = cols;
      p.band = 0;   // the reflow moved the rows; the repaint this resize brings settles the band again
      inv('pty_resize', { pane: id, rows, cols });
    }
  } catch (_) {}
}

function fitAll() { panes.forEach((_p, id) => fitPane(id)); }

// ✕ is destructive and was silent: pty_kill drops the pane's own-capture log (unless kept
// or Main) and removes its sandbox, and the un-keep below drops it from panes.json so it
// never returns on launch. One misclick took a pane and its history. Ask first.
async function closePane(id) {
  const before = panes.get(id);
  const kept = !!(before && before.kept);
  const seat = !!before && isFixedSeat(before.role);
  /* A rejection here is NOT a "no". `dialog:allow-ask` is compiled into the exe from
   * capabilities/default.json at build time, so running this file against a binary built before
   * that permission landed makes ask() reject — and the old `.catch(() => false)` turned that
   * into a ✕ that did nothing, said nothing, and logged nothing. The consequence is benign (it
   * fails toward NOT deleting, which is the right direction for a destructive control) but it is
   * undiagnosable from the UI, which is its own kind of failure. The try also covers the
   * synchronous TypeError if window.__TAURI__.dialog is absent entirely — .catch never could. */
  let ok = false;
  try {
    ok = await window.__TAURI__.dialog.ask(
      seat
        ? 'Close this seat? Its conversation and its log stay on disk, and its wake button opens it again.'
        : kept
        ? 'Remove this pane? Its own-capture log is dropped and it will not be restored on next launch.'
        : 'Remove this pane? Its own-capture log is dropped.',
      { title: seat ? 'Close seat' : 'Remove pane', kind: 'warning' }
    );
  } catch (e) {
    setStatus('pane not removed — the confirm dialog is unavailable (' + e + '). Rebuild: ' +
              'dialog:allow-ask must be in src-tauri/capabilities/default.json at build time.');
    return;
  }
  if (!ok) return;
  inv('pty_kill', { pane: id });
  const p = panes.get(id);
  if (p && p.kept) inv('set_pane_kept', { pane: id, cwd: p.cwd || '', label: '', kept: false }).catch(() => {});
  if (p) { try { p.term.dispose(); } catch (_) {} p.el.remove(); panes.delete(id); writeHud(); }
  // A seat gone by any path: hand its wake button back. It is disabled on wake and never
  // re-enabled on success, so without this a closed seat is unreachable until an app restart.
  if (seat) {
    if (!before.unread) closedSeats.set(before.role, { pane: id, cwd: before.cwd || '' });
    setSeatWake(before.role, 'idle');
  }
  if (id === focusPaneId) focusPaneId = null;
  lastTurn.delete(id);
  updateConveneBtn();
  renderTapPanes();
  setStatus(panes.size + ' pane' + (panes.size === 1 ? '' : 's'));
  stopWaitingFor(id, 'pane ' + id.slice(0, 8) + ' was closed');
  setTimeout(fitAll, 80);
}

// A dead pane: dimmed, with ↻ in its header to reopen it (resume the same session).
function markDead(id) {
  const p = panes.get(id);
  if (!p) return;
  p.el.classList.add('dead');
  const head = p.el.querySelector('.phead');
  if (head && !head.querySelector('.preopen')) {
    const b = document.createElement('span');
    b.className = 'preopen';
    b.title = 'reopen (resume session)';
    b.textContent = '↻';
    b.onclick = () => reopenPane(id);
    head.insertBefore(b, head.querySelector('.pclose'));
  }
}

// D143, the garbled reopen (the keeper's screenshot after ↻ on Main, 2026-09-25): a reopen is a NEW process on a
// FRESH PTY, born at 34x120. Two things made it paint over the dead one's screen at the wrong width: nothing reset the
// xterm, so the new claude drew over the old buffer; and fitPane sends pty_resize only when the fitted size differs
// from the last one SENT, which after a reopen it does not — so the new PTY never learned its size. Both are undone
// here, and ↻ and every pane-reopened come through it.
//
// Resume or fresh: the backend decides whether the new process resumes the session only after it is asked to reopen
// (pane-reopened's `resume`, pty_reopen's return), and the new process can write before that answer reaches the pane.
// So the pane's output is HELD from the ask ('reopening', or the ↻ click) to the answer, and the reset happens at the
// answer, before the held bytes are written: the new process still never draws over the old screen. A resume keeps no
// block (Claude Code prints the resumed chat itself, so a kept block would show it twice); a fresh start keeps the
// session before this gap above one divider. A reopen that fails resets nothing, so the old screen stays as it was.
function resetForReopen(p, resume) {
  p.el.classList.remove('dead');
  const btn = p.el.querySelector('.preopen');
  if (btn) btn.remove();
  const kept = resume ? '' : keptScreen(p.term);
  p.term.reset();
  p.band = 0;
  setHand(p, false);
  p.term.write(BAND_FLOOR);
  // The reset alone left a fresh start on a blank pane, and the user could not see where the seat had been. The session
  // before this gap goes back above a divider, dimmed, as plain text, before the new process writes. It is on screen
  // only: the new session never reads the terminal. A pane-height of blank lines under the divider moves the kept block
  // and the divider wholly into the scrollback: a new process's first bytes clear the visible screen (NEW_PROCESS
  // below), and that clear used to erase the block's last screen, which is the last reply before the gap.
  if (kept) p.term.write(`\x1b[2m${kept}\r\n${KEPT_DIVIDER}\x1b[0m` + '\r\n'.repeat(p.term.rows + 1));
  p.sentRows = undefined;
  p.sentCols = undefined;
  p.written = false;
  p.respawn = false;
  if (!resume) clearGauges(p);
  p.unread = !resume;   // no transcript to resume: none until this session's first turn
  endStartHold(p);
}

// The gauges read the session that was here; a new one has no reading until its first turn.
function clearGauges(p) {
  for (const cls of ['pctx', 'ptether']) {
    const el = p.el.querySelector('.' + cls);
    if (el) { el.textContent = ''; el.className = cls; }
  }
}

// The line between the kept screen and the session after it. keptScreen keeps only what is below the last one, so a
// pane shows the one session before this gap, never every gap before it.
const KEPT_DIVIDER = '── above: the earlier session, kept on screen only · the session below is new and has not read it ──';

// The session before this gap as plain text, read out of the xterm's normal buffer (scrollback and viewport): the lines
// below the last KEPT_DIVIDER, or all of them when there is none. A line the terminal wrapped is joined back to the line
// it continues, so the new width re-wraps it. Blank lines at either end dropped; '' when nothing was on screen.
function keptScreen(term) {
  const buf = term && term.buffer && term.buffer.normal;
  if (!buf || typeof buf.getLine !== 'function') return '';
  const lines = [];
  for (let i = 0; i < buf.length; i++) {
    const line = buf.getLine(i);
    if (!line) continue;
    const text = line.translateToString(true);
    if (line.isWrapped && lines.length) lines[lines.length - 1] += text;
    else lines.push(text);
  }
  let from = 0;
  for (let i = lines.length - 1; i >= 0; i--) if (lines[i].trim() === KEPT_DIVIDER) { from = i + 1; break; }
  const seg = lines.slice(from);
  while (seg.length && !seg[0].trim()) seg.shift();
  while (seg.length && !seg[seg.length - 1].trim()) seg.pop();
  return seg.join('\r\n');
}

// Every pty byte for a pane comes through here: written, then the band settled; or held while a reopen is being decided.
// A new process on a pane that already has a session's output, before the pane was told of it, is held too (see
// NEW_PROCESS): a respawn starts the new process before it sends pane-reopened, and with no exit before it.
function paneOutput(p, data) {
  if (p.held) { p.held.push(data); return; }
  if (p.written && startsNewProcess(data)) { holdForStart(p, data); return; }
  p.written = true;
  p.term.write(data, () => settleBand(p));
}

// The first bytes of every new process on the Windows pty, and never anything after them: win32-input-mode on. The
// same chunk then clears the visible screen (ESC[2J) and writes a blank row down every row, so on a pane still showing
// the session before, it erases that session's last screen before keptScreen can read it.
const NEW_PROCESS = '\x1b[?9001h';
function startsNewProcess(data) {
  if (typeof data === 'string') return data.startsWith(NEW_PROCESS);
  if (!data || data.length < NEW_PROCESS.length) return false;
  for (let i = 0; i < NEW_PROCESS.length; i++) if (data[i] !== NEW_PROCESS.charCodeAt(i)) return false;
  return true;
}

// Held until pane-reopened says resume or fresh (resetForReopen ends the hold, then the held bytes are written over the
// reset pane). If no word comes, the output is let through after START_WAIT_MS as it was before this hold: over the
// old screen, never lost.
const START_WAIT_MS = 3000;
function holdForStart(p, data) {
  holdOutput(p);
  p.held.push(data);
  const hold = {};
  p.startHold = hold;
  setTimeout(() => {
    if (p.startHold !== hold) return;
    endStartHold(p);
    p.written = false;
    releaseOutput(p);
  }, START_WAIT_MS);
}
function endStartHold(p) { p.startHold = null; }
function holdOutput(p) { if (!p.held) p.held = []; }
function releaseOutput(p) {
  const held = p.held;
  p.held = null;
  if (held) for (const d of held) paneOutput(p, d);
}

async function reopenPane(id) {
  const p = panes.get(id);
  if (!p) return;
  holdOutput(p);
  let resume;
  try {
    resume = await inv('pty_reopen', { pane: id, cwd: p.cwd || '' });
  } catch (e) {
    releaseOutput(p);
    setStatus('reopen failed: ' + e);
    markDead(id);
    return;
  }
  resetForReopen(p, resume === true);
  releaseOutput(p);
  setSeatWake(p.role, 'awake');
  setTimeout(() => fitPane(id), 80);
  p.term.focus();
}

// D143: the backend's reading of an exit. 'reopening' — a fixed seat's one automatic reopen is starting, so the pane's
// output is held until pane-reopened says resume or fresh; 'prompt' / 'exited_again' — nothing will reopen it, ↻ is the
// way; 'reopen_failed' — the automatic reopen was refused, so the pane goes back to dead with its ↻. Never 'awake' here.
function onPaneExit(payload) {
  const p = payload && panes.get(payload.pane);
  if (!p) return;
  if (payload.action === 'reopening') {
    setSeatWake(p.role, 'reopening');
    holdOutput(p);
    endStartHold(p);   // a new process held before this word is the automatic reopen's own
    return;
  }
  p.respawn = false;
  releaseOutput(p);
  setSeatWake(p.role, 'exited');
  if (payload.action === 'reopen_failed') {
    p.term.write('\r\n\x1b[2m— the automatic reopen failed; ↻ retries it —\x1b[0m\r\n');
    markDead(payload.pane);
  }
}

// D739: a respawn the app started itself (a seat going fresh after its hand-off, Harmonia after its landing). The backend says so
// after its notice is on the old screen and before the new child exists, so the pane holds everything from here until
// pane-reopened resets it: the new child's first bytes, which clear the visible screen, never land on the last reply, however
// late that word comes and whatever bytes the child begins with. Not an exit: pane-reopened does not announce it as the automatic
// reopen. A spawn that fails is told as 'reopen_failed' (onPaneExit), which lets the hold go.
function onPaneRespawning(payload) {
  const p = payload && panes.get(payload.pane);
  if (!p) return;
  holdOutput(p);
  endStartHold(p);
  p.respawn = true;
}

// D143: a new session landed — the automatic reopen, or a respawn (a lap close, or the seat going fresh) that can land
// after the old child's exit dimmed the pane, or with no exit event at all (the hub killed the old child itself). Either
// way the new session is live: undim it, reset the screen for it, and let fitPane send the new PTY its size
// (resetForReopen cleared the last-sent size, so fitPane sends it even though the pane's own size did not change).
// The payload is { pane, resume }; a bare pane id is read as a fresh start.
function onPaneReopened(payload) {
  const obj = payload && typeof payload === 'object';
  const id = obj ? payload.pane : payload;
  const resume = obj && payload.resume === true;
  const p = panes.get(id);
  if (!p) return;
  const automatic = !!p.held && !p.startHold && !p.respawn;   // held since 'reopening': the one automatic reopen, now decided
  resetForReopen(p, resume);
  if (automatic) {
    p.term.write(resume
      ? '\x1b[2m— the process exited and was reopened once, resuming the same session —\x1b[0m\r\n'
      : '\x1b[2m— the process exited and was reopened once, as a new session: there was none to resume —\x1b[0m\r\n');
  }
  releaseOutput(p);
  setSeatWake(p.role, 'awake');
  setTimeout(() => fitPane(id), 80);
}

// The blank band under the input. A seat's Claude Code (classic renderer, on the Windows pty) repaints its screen with
// absolute positions. While its live block (spinner, tip, queued line) is tall the screen scrolls and rows go into the
// scrollback; when the block shrinks, the shorter repaint leaves blank rows under the input, and no terminal pulls rows
// back out of the scrollback. So after each write the VIEW is moved up by those blank rows (`p.band`), never the
// buffer: the pty's next absolute repaint still lands where it would have.
// - The view is left alone while the pane is not following (`p.byHand`, read from the view's place: see STAY_ROWS);
//   a key, a paste, a plain click, the way-back sign, or a view back near the input ends that. Focus, a click, or the
//   next output brings back a view the user did not move.
// - A band that grows (content shrank) is applied only after BAND_SETTLE_MS without output, because a repaint passes
//   through tall blank states mid-flight; one that shrinks (content grew) is applied at once, so nothing is hidden
//   under the pane's edge.
// - BAND_FLOOR, written under every new session, is blank scrollback: a session shorter than the pane still has rows
//   to move the view into, so its input sits at the pane's bottom too. keptScreen drops those blank lines.
const BAND_SETTLE_MS = 150;
const BAND_FLOOR = '\r\n'.repeat(240);

// The blank rows under the last row with text, counted from the bottom of the screen; the cursor's row counts as
// content. At most baseY: the view cannot move above the top of the scrollback.
function bandRows(rows, cursorRow, baseY) {
  let last = rows.length - 1;
  while (last >= 0 && last > cursorRow && !String(rows[last]).trim()) last--;
  return Math.max(0, Math.min(rows.length - 1 - last, baseY));
}

function screenRows(term) {
  const buf = term.buffer.active;
  const rows = [];
  for (let i = 0; i < term.rows; i++) {
    const line = buf.getLine(buf.baseY + i);
    rows.push(line ? line.translateToString(true) : '');
  }
  return rows;
}

function placeView(p, k) {
  const buf = p.term.buffer.active;
  const move = (buf.baseY - k) - buf.viewportY;
  if (move) p.term.scrollLines(move);
  p.band = k;
  p.lastY = buf.viewportY;
}

// `quiet`: no output is pending (the settle timer fired, or the user came back to the pane), so a growing band is applied now.
function settleBand(p, quiet) {
  clearTimeout(p.bandTimer);
  p.bandTimer = null;
  const buf = p.term.buffer && p.term.buffer.active;
  if (!buf || buf.type !== 'normal') return;
  // a wheel turned up whose scroll xterm has not landed yet: moving the view now would overwrite the user's scroll
  if (recent(p.upAt)) { p.bandTimer = setTimeout(() => settleBand(p, quiet), BAND_SETTLE_MS); return; }
  if (p.byHand) {
    if (rowsUp(p) > RESTICK_ROWS) return;
    setHand(p, false);
  }
  const k = bandRows(screenRows(p.term), buf.cursorY, buf.baseY);
  const band = p.band || 0;
  if (quiet || k <= band) { placeView(p, k); return; }
  placeView(p, band);
  p.bandTimer = setTimeout(() => settleBand(p, true), BAND_SETTLE_MS);
}

// Following the chat (stick to bottom). Whether a pane follows is read from where its view is, with two margins so it
// does not fight the user's hand:
// - a wheel turned up stops following at once; any other move by the user (scrollbar, Shift+PageUp) stops it only when
//   the view lands more than STAY_ROWS above the input. Output, a resize, or the band's own moves never stop it.
// - a pane that is not following follows again once its view is within RESTICK_ROWS of the input, from either
//   direction, read at each scroll and at each output.
// The margins are a chat view's 160px to stay and 24px to resume, in rows at this pane's font (14px × 1.25 = 17.5px).
const STAY_ROWS = 9;
const RESTICK_ROWS = 1;
const HAND_MS = 250;   // a scroll this soon after the user's wheel, press or key is the user's: xterm lands it a frame later

const recent = (t) => !!t && Date.now() - t < HAND_MS;

// Rows the view sits above the input's place (the band row); below zero is down in the blank band.
function rowsUp(p) {
  const buf = p.term.buffer.active;
  return buf.baseY - buf.viewportY - (p.band || 0);
}

// Not following shows the way back (the pane's .pjump sign).
function setHand(p, on) {
  p.byHand = on;
  if (p.el) p.el.classList[on ? 'add' : 'remove']('unfollowed');
}

// Every scroll of the pane's viewport, once xterm has synced the view's row: where did the view land?
function readHand(p) {
  const buf = p.term.buffer && p.term.buffer.active;
  if (!buf) return;
  const y = buf.viewportY;
  const movedUp = p.lastY !== undefined && y < p.lastY;
  p.lastY = y;
  p.upAt = 0;
  const up = rowsUp(p);
  if (p.byHand) {
    if (up > RESTICK_ROWS) return;
    setHand(p, false);
    if (!p.onBar) settleBand(p, true);   // never moved under a scrollbar drag; its let-go settles it
    return;
  }
  if (movedUp && up > STAY_ROWS && (p.onBar || recent(p.handAt))) { setHand(p, true); return; }
  if (up < 0 && !p.onBar) settleBand(p, true);   // down into the blank band: back to the input
}

// A key, a paste, a plain click, or the way-back sign: the user is at the input, so the view goes back to it.
function backToInput(p) {
  p.upAt = 0;
  setHand(p, false);
  settleBand(p, true);
}

function wheelPane(p, deltaY) {
  p.handAt = Date.now();
  if (deltaY < 0) { p.upAt = p.handAt; setHand(p, true); }   // up: the user is reading back, from this tick
}

// A pane whose tab comes back. Every tab but the shown one is display:none, and while a pane's viewport is not laid out
// xterm still moves its view row with the output and the band (so the row is where the follow state says), but the
// scroll box under it keeps the place it had when the tab was left (and a height worked out for no viewport), and xterm
// does not look at it again until more output. The user's first scroll then reads the view from that stale box,
// hundreds of rows up, and the pane stops following. So on the edge from hidden to shown xterm resyncs its scroll box to
// its view row: a row away and back makes it do so on its next frame. A view the user left up stays where it was.
function cameIntoView(p) {
  const buf = p.term.buffer && p.term.buffer.active;
  if (!buf || !buf.baseY) return;
  const step = buf.viewportY > 0 ? -1 : 1;
  p.term.scrollLines(step);
  p.term.scrollLines(-step);
}

// `pane()` gives the pane's entry, which openPane stores only after the terminal is open.
function followWhenShown(host, pane) {
  if (!window.ResizeObserver) return;
  let shown = true;
  new ResizeObserver((entries) => {
    const now = entries[entries.length - 1].contentRect.height > 0;
    const p = pane();
    if (now && !shown && p) cameIntoView(p);
    shown = now;
  }).observe(host);
}

// Mouse down: on the scrollbar it starts the user's drag; elsewhere a view the user did not leave up comes back.
function pressPane(p, onBar) {
  if (onBar) { p.onBar = true; p.handAt = Date.now(); }
  else if (!p.byHand) settleBand(p, true);
}

// Mouse up: a drag on the scrollbar ends where it was let go; a click that selected nothing goes back to the input,
// and one that selected text leaves the view where it is, so the selection stays.
function releasePane(p, selected) {
  if (p.onBar) { p.onBar = false; p.handAt = Date.now(); readHand(p); return; }
  if (!selected) backToInput(p);
}

function renderResonance(r) {
  const log = document.getElementById('streamlog');
  if (!log) return;
  const div = document.createElement('div');
  div.className = 'resonance';
  let html = '<div class="rdiv">── kept notes · ' + r.kept + ' kept' + (r.auto ? ' · auto' : '') + ' ──</div>';
  (r.atoms || []).forEach((a) => {
    html += '<div class="ratom"><span class="rkind">' + escapeHtml(a.kind || '?') + '</span> ' +
      escapeHtml(a.claim || '') +
      (a.tether ? ' <span class="rtether">— ' + escapeHtml(a.tether) + '</span>' : '') + '</div>';
  });
  div.innerHTML = html;
  const pinned = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  log.appendChild(div);
  if (pinned) log.scrollTop = log.scrollHeight;
  const t = document.getElementById('tapticker');
  if (t) t.innerHTML = '<span class="kept">── kept notes · ' + r.kept + ' kept ──</span>';
}

async function distill() {
  const btn = document.getElementById('distill');
  if (btn) { btn.disabled = true; btn.textContent = 'summarizing…'; }
  setStatus('the summarizer is summarizing the board (good model)…');
  try {
    const kept = await inv('scribe_distill'); // render arrives via the 'distilled' event
    setStatus('summarizer kept ' + kept + ' note' + (kept === 1 ? '' : 's'));
  } catch (e) {
    setStatus('summarize failed: ' + e);
  }
  if (btn) { btn.disabled = false; btn.textContent = '⟳ summarize'; }
}

document.getElementById('termadd').onclick = addPane;
document.getElementById('termcwd').addEventListener('keydown', (e) => { if (e.key === 'Enter') addPane(); });
window.addEventListener('resize', fitAll);
const tbtn = document.querySelector('.tabs button[data-tab="terminal"]');
if (tbtn) tbtn.addEventListener('click', () => setTimeout(fitAll, 40));
const wm = document.getElementById('wakemain');
if (wm) wm.onclick = wakeMain;
const wl = document.getElementById('wakelibrarian');
if (wl) wl.onclick = wakeLibrarian;
const wtp = document.getElementById('wakethirdplace');
if (wtp) wtp.onclick = wakeThirdPlace;
const wh = document.getElementById('wakeharmonia');
if (wh) wh.onclick = wakeHarmonia;
const htab = document.querySelector('.tabs button[data-tab="harmonia"]');
if (htab) htab.addEventListener('click', () => setTimeout(fitAll, 40));
const tptab = document.querySelector('.tabs button[data-tab="thirdplace"]');
if (tptab) tptab.addEventListener('click', () => setTimeout(fitAll, 40));
const ltab = document.querySelector('.tabs button[data-tab="librarian"]');
if (ltab) ltab.addEventListener('click', () => setTimeout(fitAll, 40));
const mtab = document.querySelector('.tabs button[data-tab="main"]');
if (mtab) mtab.addEventListener('click', () => setTimeout(fitAll, 40));
const dbtn = document.getElementById('distill');
if (dbtn) dbtn.onclick = distill;
const sbtn = document.getElementById('sibling');
if (sbtn) sbtn.onclick = addSibling;
const fshb = document.getElementById('fresh');
if (fshb) fshb.onclick = addFresh;
const bbtn = document.getElementById('body');
if (bbtn) bbtn.onclick = addBody;
const rbtn = document.getElementById('room');
if (rbtn) rbtn.onclick = addRoom;
const adb = document.getElementById('autodistill');
if (adb) adb.onchange = (e) => inv('set_auto_distill', { on: e.target.checked });
const cvb = document.getElementById('convene'); if (cvb) cvb.onclick = openConvene;
const cvs = document.getElementById('convsend'); if (cvs) cvs.onclick = broadcast;

// A page reload (F5) empties this page while every process behind it runs on, and the app has no command that lists them. So the
// page notes its panes as it goes away, and the next page puts them back and starts nothing. sessionStorage belongs to this window's
// tab, so a new launch has none; the browser's own word that this load is a reload is asked as well, because a pane put back over
// no process would look alive.
const PANE_NOTES = 'consonance.panes';
let notYetBack = [];   // panes noted by the page before this one and not on this page yet: a second F5 meanwhile must not lose them
function notePanes() {
  const list = [...panes].map(([pane, p]) => ({ pane, label: p.label, cwd: p.cwd, role: p.role, container: p.container, kept: p.kept, dead: p.el.classList.contains('dead'), unread: !!p.unread }))
    .concat(notYetBack);
  try { sessionStorage.setItem(PANE_NOTES, JSON.stringify({ panes: list, closed: [...closedSeats] })); } catch (_) { /* no notes: the kept panes still come back, see restoreKeptPanes */ }
}
window.addEventListener('pagehide', notePanes);

// Restore kept instances on launch — they survive app close/crash and resume their own session.
// Repaint a restored pane's conversation.
//
// A kept sibling comes back as a FRESH claude session — resume_pane never uses
// `--resume`, because resuming a lazily-flushed pane errors "no conversation found" and
// kills it (2026-07-11). Its MEMORY returns via warm_resume_brief, so the instance knows
// what happened; but nothing had ever printed to that terminal, so the chair opened a
// kept pane to a blank screen and could not see where he left off. The history was never
// lost — it sits in data_dir/captures/<pane>.txt and simply had no route back to a screen.
//
// Cosmetic only, and labelled so it can never be read as live output: this is the record
// of what was said, above a pane that is genuinely new below the divider.
async function paintScrollback(id, since = 'restart', now = 'the session below is new') {
  const p = panes.get(id);
  if (!p) return;
  let text = '';
  try { text = await inv('pane_scrollback', { pane: id }); } catch (_) { return; }
  if (!text || !text.trim()) return;
  const dim = '\x1b[2m';
  const off = '\x1b[0m';
  p.term.write(`${dim}── restored from capture · what was said before the ${since} ──${off}\r\n\r\n`);
  // the capture is plain text with \n; a terminal needs \r\n or every line staircases
  p.term.write(text.replace(/\r?\n/g, '\r\n'));
  p.term.write(`\r\n${dim}── end of history · ${now} ──${off}\r\n\r\n`);
}

async function restoreKeptPanes() {
  const notes = notesOfReload();
  if (notes) { notYetBack = notes.panes; for (const [role, seat] of notes.closed) closedSeats.set(role, seat); }   // before anything is waited for
  let kept;
  // Letters first: a restored pane must come back wearing the letter it was born with,
  // not whatever position it happens to take in the restore loop.
  await refreshPaneLetters();
  while (notes && notYetBack.length) await putBack(notYetBack.shift());
  // D696: an unreadable kept list skips the kept panes only (it used to return here); the three seats below still wake.
  try { kept = await inv('list_kept_panes'); } catch (e) { kept = null; }
  for (const k of (kept || [])) {
    if (notes && panes.has(k.pane)) continue;
    try {
      const r = await inv('resume_pane', { pane: k.pane, cwd: k.cwd });
      // role comes from the backend: instance-dir siblings resume as committee, rooms stay human
      attachPane(r.pane, k.label || '✦ kept', r.cwd, r.role || 'human', 'panes', true);
      // Immediately, before claude's own startup paint: history first, live session under
      // it. If a future claude build clears the viewport on start, the record still lives
      // in xterm's scrollback (2J clears the screen, not the buffer) — scroll up and it
      // is there.
      await paintScrollback(r.pane);
    } catch (e) {
      // Already running, or the resume failed: skip. After a reload, "already running" is a pane this page has no note of, so it is
      // shown; the app does not say its role here, and 'human' is the one that nothing is sent to.
      if (notes && /already running/.test(String(e))) await putBack({ pane: k.pane, label: k.label || '✦ kept', cwd: k.cwd, role: 'human', container: 'panes', kept: true });
    }
  }
  if (notes) { setStatus(panes.size + ' pane' + (panes.size === 1 ? '' : 's') + ' back after the page was reloaded'); return; }   // the seats are as they were: none is woken here
  if (kept && kept.length) setStatus(kept.length + ' kept instance' + (kept.length === 1 ? '' : 's') + ' resumed');
  await wakeSeatsAtLaunch();
}

// What the page before this one noted, when this load is a reload: { panes, closed }, empty when it left nothing readable. Else null.
function notesOfReload() {
  let nav;
  try { nav = performance.getEntriesByType('navigation')[0]; } catch (_) { return null; }
  if (!nav || nav.type !== 'reload') return null;
  let notes = null;
  try { notes = JSON.parse(sessionStorage.getItem(PANE_NOTES)); } catch (_) { /* unreadable is the same as none */ }
  return { panes: notes && Array.isArray(notes.panes) ? notes.panes : [], closed: notes && Array.isArray(notes.closed) ? notes.closed : [] };
}

// One pane back on the page over the process it already has: what was said, then the live screen. The live screen comes by itself:
// fitPane sends the pane's size once it is on the page, and the console draws its whole screen again on any size it is sent, the one
// it already had included. That drawing is held until the history is written, or it would land first and the history over it; and it
// starts at the top of the visible screen, so blank lines move the history's end up out of its way: as many as a pane can be tall in this
// window, because a pane just put back has not been fitted yet, and one in a tab not shown is fitted only when it is.
async function putBack(n) {
  attachPane(n.pane, n.label, n.cwd, n.role, n.container, n.kept);
  if (n.dead) markDead(n.pane);
  setSeatWake(n.role, n.dead ? 'exited' : 'awake');
  const p = panes.get(n.pane);
  p.unread = !!n.unread;
  holdOutput(p);
  await paintScrollback(n.pane, 'page was reloaded', n.dead ? 'its process has ended' : 'the same session goes on below');
  if (!n.dead) p.term.write('\r\n'.repeat(Math.ceil(window.innerHeight / (p.term.options.fontSize * p.term.options.lineHeight))));
  releaseOutput(p);
}

// D696, the keeper (13:47): "just make it so it opens and they r awake"; amended at 13:51, "only used for very niche
// circumstances". So ONLY on a launch started with CONSONANCE_WAKE_ALL=1 (main.rs WAKE_ALL_ENV, answered by wake_all_at_launch):
// after the kept panes, Main, then the librarian, then Harmonia (L369), then the Third Place, one at a time, with the functions their
// buttons call.
// Any other launch, and an app without the command, leaves them to their buttons, as before. Called from the end of
// restoreKeptPanes, so the seats wake after the kept panes have resumed (its one caller is the launch call below). A
// seat already running is a no-op (see AT_LAUNCH); one seat's failure is shown and the next is still woken (each catches its own).
async function wakeSeatsAtLaunch() {
  let asked = false;
  try { asked = (await inv('wake_all_at_launch')) === true; } catch (_) { /* no such command: the buttons, as before */ }
  if (!asked) return;
  await wakeMain(AT_LAUNCH);
  await wakeLibrarian(AT_LAUNCH);
  await wakeHarmonia(AT_LAUNCH);      // L369 (C): the lander, between the librarian and the Third Place, as the tabs are
  await wakeThirdPlace(AT_LAUNCH);
  // D696 amendment 2 (13:51-13:52): then ONE fixed line to Main saying why it woke. No target and no text from here: main.rs holds
  // the text (RESTART_LINE) and decides (flag, Main awake, once per launch), and sends it through the normal door, queued until Main
  // is ready. Its answer is on the board (chair_audit), so nothing is shown here.
  try { await inv('restart_line_to_main'); } catch (_) { /* an app without it: no line */ }
}
restoreKeptPanes();
const cvc = document.getElementById('convcancel'); if (cvc) cvc.onclick = cancelConvene;
const gfb = document.getElementById('givefocus'); if (gfb) gfb.onclick = giveToFocus;
const skb = document.getElementById('skepticbtn');
if (skb) skb.onclick = () => {
  if (!focusPaneId) { setStatus('◎ a focus pane first to offer it a skeptic'); return; }
  // No longer cites a gauge as the reason: the chair pressed this, and the chair is the
  // discriminator. Asserting "low perspective diversity, few referents" told the pane a broken
  // measurement had detected something, which is a worse input than the plain request.
  const pane = focusPaneId, sent = injectAndSend(pane, "[committee] the chair is asking for a skeptic's vantage on this. Find the flaw, the hidden assumption, the place this breaks. If the agreement here is real, say why it holds — but do not agree because everyone else did.");
  skb.style.display = 'none';
  setStatus('skeptic vantage offered to focus ' + pane.slice(0, 8));
  sent.then((out) => { const why = notSentWords(pane, out); if (why) setStatus(why); });   // D423: say so when it did not go in
};
const cmx = document.getElementById('cmtclose'); if (cmx) cmx.onclick = dismissCommittee;
const setGateMode = (l) => { const el = document.getElementById('gatemode'); if (el) el.textContent = l; };
const ocb = document.getElementById('openchan');
if (ocb) ocb.onclick = () => inv('open_channel', { exchanges: 5, ttl: 300 }).then((l) => { setGateMode(l); setStatus('open-channel: 5 pulls auto-approve / 5 min, then snaps back'); }).catch(() => {});
const ccb = document.getElementById('closechan');
if (ccb) ccb.onclick = () => inv('close_channel').then((l) => { setGateMode(l); setStatus('gate: ask-each'); }).catch(() => {});
const sbk = document.getElementById('setbreaker');
if (sbk) sbk.onclick = () => {
  const k = parseFloat(document.getElementById('breakercap').value) || 0;
  inv('set_breaker_ceiling', { out: Math.round(k * 1000) }).then(() => setStatus(k > 0 ? ('breaker cap set: ' + k + 'k output tokens') : 'breaker cap cleared')).catch(() => {});
};
const bks = document.getElementById('breakerstate');
if (bks) bks.onclick = () => inv('reset_breaker').then(() => setStatus('breaker reset — autonomy may resume')).catch(() => {});
// the dyad: pair two panes at opposite lenses, then chair-trigger a mutual-spot
const dyadState = (t) => { const el = document.getElementById('dyadstate'); if (el) el.textContent = t; };
const dpb = document.getElementById('dyadpair');
if (dpb) dpb.onclick = () => {
  const trust = (document.getElementById('dyadtrust').value || '').trim();
  const doubt = (document.getElementById('dyaddoubt').value || '').trim();
  if (!trust || !doubt) { dyadState('give a trust pane and a doubt pane'); return; }
  inv('set_spot_pair', { trust, doubt }).then((r) => { dyadState(r); setStatus(r); }).catch((e) => dyadState('' + e));
};
const dsb = document.getElementById('dyadspotbtn');
if (dsb) dsb.onclick = () => {
  const target = (document.getElementById('dyadspot').value || '').trim();
  if (!target) { dyadState('give a pane letter to spot'); return; }
  inv('dyad_spot', { target }).then((r) => { dyadState(r); setStatus(r); }).catch((e) => dyadState('' + e));
};

// ---- streamlined chrome: tap drawer, popovers, self-healing refits ----
const sbar = document.getElementById('streambar');
if (sbar) sbar.onclick = (e) => {
  if (e.target.closest('[data-nodrawer]')) return;   // the status/controls cluster doesn't toggle
  toggleTap();
};
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (e.target && e.target.closest && e.target.closest('.pane')) return;  // Esc belongs to the TUI there
  const pops = document.querySelectorAll('.popover.show');
  if (pops.length) { pops.forEach((p) => p.classList.remove('show')); return; }
  const s = document.getElementById('stream');
  if (s && s.classList.contains('open')) { toggleTap(false); return; }
  const cp = document.getElementById('cmtpanel');
  if (cp) cp.classList.remove('show');
});

// popovers: ⚙ (gate · breaker · dyad) and ▾ (spawn options); click-outside closes
function togglePop(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const to = !el.classList.contains('show');
  document.querySelectorAll('.popover.show').forEach((p) => p.classList.remove('show'));
  el.classList.toggle('show', to);
}
const gearb = document.getElementById('gearbtn');
if (gearb) gearb.onclick = (e) => { e.stopPropagation(); togglePop('gearpop'); };
const spm = document.getElementById('spawnmenu');
if (spm) spm.onclick = (e) => { e.stopPropagation(); togglePop('spawnpop'); };
document.addEventListener('mousedown', (e) => {
  if (!e.target || !e.target.closest) return;
  if (e.target.closest('.popover') || e.target.closest('#gearbtn') || e.target.closest('#spawnmenu')) return;
  document.querySelectorAll('.popover.show').forEach((p) => p.classList.remove('show'));
});
// spawning from the ▾ closes it — the pane arriving is the feedback
['sibling', 'fresh', 'body', 'room'].forEach((bid) => {
  const b = document.getElementById(bid);
  if (b) b.addEventListener('click', () => { const sp = document.getElementById('spawnpop'); if (sp) sp.classList.remove('show'); });
});

// self-healing refits: anything that changes #panes' box (convbar showing, future
// chrome) re-fits every terminal — no more chasing individual call sites
const panesEl = document.getElementById('panes');
if (panesEl && window.ResizeObserver) {
  let roT;
  new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(fitAll, 60); }).observe(panesEl);
}

updateConveneBtn();

// register listeners at load too, so the RAM/process HUD updates before any pane exists
try { ensureListeners(); } catch (_) {}

// Load whatever the board ring currently holds into the stream.
//
// CORRECTED 2026-09-01. This said "the persisted board history ... survives app restarts", and it
// does not. `get_board` returns the IN-MEMORY ring, which main.rs builds as
// `VecDeque::new()` (search `manage(Board(Arc::new`) and never rehydrates. main.rs says so itself:
// "board.jsonl is a write-only mirror, never reloaded". On a relaunch this call returns an EMPTY
// array, and the ring then fills only with new pushes; since Cycle 3b persisted the tailer offsets
// precisely to stop transcripts being replayed, nothing refills it from history either. The
// comment was most likely true before that change and was not updated with it.
//
// Left as a comment fix, not a behaviour fix: making the ring survive restarts means loading
// board.jsonl in main.rs, which is a backend change nobody asked for here. Found while wiring
// chain-indicator.js, which depends on this exact fact — the chip must read an empty ring as
// "position unknown" rather than drawing an arrow it cannot support.
try {
  inv('get_board').then((entries) => {
    const log = document.getElementById('streamlog');
    if (!log || !entries) return;
    entries.slice(-100).forEach((e) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<span class="pid">' + (e.pane || '').slice(0, 8) + '</span> ' +
        '<span class="role-' + e.role + '">' + e.role + '</span>  ' + escapeHtml((e.text || '').slice(0, 280));
      log.appendChild(row);
    });
    log.scrollTop = log.scrollHeight;
    // seed the ticker from the last entry so the bar isn't blank on launch. (In practice the ring
    // is empty at launch — see the correction above — so this seeds nothing until the first push;
    // the guard below is what keeps that harmless.) — restored
    // history is not unread, so no count
    const last = entries[entries.length - 1];
    if (last) {
      const t = document.getElementById('tapticker');
      if (t) t.innerHTML = '<span class="pid">' + escapeHtml((last.pane || '').slice(0, 4)) + '</span> ' +
        '<span class="role-' + last.role + '">' + last.role + '</span>  ' + escapeHtml((last.text || '').slice(0, 140));
    }
  }).catch(() => {});
} catch (_) {}
