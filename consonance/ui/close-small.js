// close-small.js — "COMPACT WARM SEATS", named "Close for the night" until L218 (L212, pane B; exo_memory/loop/packet_l212_close_small_B_2026-11-21.md).
//
// His words, 2026-11-21 00:23: "we could make our own wiring for auto compacts at close".
//
// The button shows the list FIRST: every seat, its last call, its context, and whether the close would cut it (warm AND large:
// last call under 50 minutes old, context over 300k) or skip it, with the reason. Nothing is cut until he presses the cut button
// on that list. The click sends the list's token; Rust takes the list, checks it, and cuts only the seats that were on it and are
// still warm and large (close_small.rs). Each cut seat is first asked to write where it stands; the progress arrives on the
// `close-small` event, one line a seat.
//
// Loaded after term.js: it calls term.js's `inv` and `escapeHtml`. One function scope, no top-level binding.
(function () {
  'use strict';

  const root = document.getElementById('close-small');
  const btn = document.getElementById('closesmall');
  if (!root || !btn) return;
  const body = root.querySelector('.stick-body');
  const E = (s) => escapeHtml(s == null ? '' : String(s));
  const k = (n) => (n == null ? '?' : `${Math.round(n / 1000)}k`);
  let clicked = false;

  let before = null;   // the click time of the last run that was over before this one was asked for

  function hide() { root.hidden = true; }   // a run goes on behind a hidden panel

  // THREE ROW STATES. The tool decides (close-small.js `decide`, untouched here) and says "cut" or "skip" with its reason; this only
  // says what that means for the seat. His catch: a 935k seat showed the same grey "skip" as a 21k one, and nothing said it was over
  // the limit. So a skipped seat over the limit is its own row, and the tool's note (`coldNote`: listed to be cut before its next
  // dispatch, or not) picks its plain sentence. The tool's words are not changed; other code reads them.
  function rowState(s, big) {
    if (s.action === 'cut') return 'cut';
    if (s.note || (s.context != null && s.context > big)) return 'cold';
    return 'fine';
  }
  const beforeNextJob = (s) => /before its next dispatch/.test(s.note || '');
  const overSentence = (s) => `Over the limit (${k(s.context)}), but cold. This button leaves it alone: cutting it now would re-read all of `
    + `it at full price. ${beforeNextJob(s) ? 'The app cuts it by itself just before its next job.' : 'It stays large until it is next used.'}`;
  const named = (a) => a.map((s) => `${s.name} (${k(s.context)})`).join(', ');
  const seatsWord = (n) => `${n} seat${n === 1 ? '' : 's'}`;

  // The line above the table, always: what the button will do, and what happens to a seat over the limit that it leaves alone.
  function summary(cut, cold) {
    const head = cut.length ? `${seatsWord(cut.length)} will be cut: ${named(cut)}.`
      : (cold.length ? 'No seat will be cut now.' : 'Nothing needs compacting.');
    if (!cold.length) return head;
    const one = cold.length === 1;
    const soon = cold.filter(beforeNextJob), later = cold.filter((s) => !beforeNextJob(s));
    let fate;
    if (!later.length) fate = one ? 'It is handled before its next job.' : 'They are handled before their next jobs.';
    else if (!soon.length) fate = one ? 'It stays large until it is next used.' : 'They stay large until they are next used.';
    else {
      const names = (a) => a.map((s) => s.name).join(', ');
      fate = `${names(soon)} ${soon.length === 1 ? 'is handled before its next job' : 'are handled before their next jobs'}; `
        + `${names(later)} ${later.length === 1 ? 'stays large until it is next used' : 'stay large until they are next used'}.`;
    }
    return `${head} ${seatsWord(cold.length)} ${one ? 'is' : 'are'} over the limit and cold: ${named(cold)}. ${fate}`;
  }

  function show(list) {
    const seats = list.seats || [];
    const big = Number(list.big) || 300000;
    const cut = seats.filter((s) => rowState(s, big) === 'cut');
    const cold = seats.filter((s) => rowState(s, big) === 'cold');
    const rows = seats.map((s) => {
      const st = rowState(s, big);
      const known = s.context != null;
      const label = st === 'cut' ? 'CUT' : st === 'cold' ? 'over, cold' : (known ? 'fine' : '-');
      const why = st === 'cut' ? s.reason : st === 'cold' ? overSentence(s)
        : (known ? `${k(s.context)}, not over the ${k(big)} limit` : s.reason);
      return `<tr class="cs-${st}">
        <td><b>${E(s.name)}</b></td><td>${s.ageMin == null ? '-' : `${E(s.ageMin)} min ago`}</td><td>${E(k(s.context))}</td>
        <td>${E(label)}</td><td>${E(why)}</td></tr>`;
    }).join('');
    body.innerHTML = `
      <h2>Compact warm seats</h2>
      <p id="cs-summary-line" class="cs-summary"><b>${E(summary(cut, cold))}</b></p>
      <p class="stick-muted">A seat is cut only when its last call is under ${E(list.warmMin)} minutes old AND its context is over ${E(k(list.big))}.
        A cold seat is never cut here: cutting it would re-read its whole context at full price. Each cut seat is first asked to write where it stands.</p>
      <table class="cs-table"><tr><th>seat</th><th>last call</th><th>context</th><th></th><th>what happens</th></tr>${rows}</table>
      <p>
        ${cut.length ? `<button id="cs-go" class="btn accent">Cut ${cut.length === 1 ? 'this seat' : `these ${cut.length} seats`}</button>` : ''}
        <button id="cs-cancel" class="btn">${cut.length ? 'Cancel' : 'Close'}</button>
      </p>
      <p id="cs-note" class="stick-muted"></p>`;
    body.querySelector('#cs-cancel').onclick = hide;
    const go = body.querySelector('#cs-go');
    if (!go) return;   // nothing to cut: no button to press
    go.onclick = async () => {
      if (clicked) return;
      clicked = true;
      asking = true;
      last = null;
      go.disabled = true;
      body.querySelector('#cs-cancel').textContent = 'Hide';   // it no longer cancels anything
      const note = body.querySelector('#cs-note');
      try {
        const said = await inv('close_small_confirm', { token: list.token });
        // The run's own view replaces the list; the ledger's rows (the `close-small` event) fill it in.
        asking = false;
        running(said);
        if (last) render(last);   // lines that came before this answer
        await ask();
      } catch (e) {
        asking = clicked = false;
        note.innerHTML = `Nothing was cut: ${E(e)}`;
        body.querySelector('#cs-cancel').textContent = 'Close';
        root.hidden = false;
      }
    };
  }

  // ---- L221 (B): THE RUN, SEAT BY SEAT. His words, 07:05: "it takes too long, and has no indication of the process or that its not
  // done or done so it was confusing, maybe wire in an ability to see the progress of each pane being cut". Rust reads the run from
  // its ledger (close_small.rs `progress`) and sends it whole on every row; this only draws it. One line a seat, one line for the run,
  // and at the end "Done: …" stays until he closes it.
  const WORDS = {
    waiting: () => 'waiting its turn',
    asked: (s) => `asked to write where it stands${s.detail ? ` (${s.detail})` : ''}`,
    answering: () => 'writing where it stands; the cut waits for that turn to end',
    compacting: (s) => `compacting, ${secondsSince(s.since)} s so far`,
    done: (s) => `done: ${String(s.detail).replace(/^cut: /, '')}`,
    skipped: (s) => `skipped: ${s.detail}`,
    failed: (s) => `failed: ${String(s.detail).replace(/^NOT cut: /, '')}`,
  };
  const secondsSince = (t) => { const ms = Date.parse(t); return Number.isFinite(ms) ? Math.max(0, Math.round((Date.now() - ms) / 1000)) : '?'; };
  let asking = false;  // the cut was pressed and the app has not answered yet
  let last = null;     // the run as last drawn
  let ticking = null;  // redraws the compaction's seconds while a seat is compacting

  function running(said) {
    body.innerHTML = `
      <h2>Compact warm seats</h2>
      <p class="stick-muted">${E(said || '')}</p>
      <p id="cs-summary" class="cs-summary">Starting…</p>
      <table class="cs-table" id="cs-progress"></table>
      <p id="cs-read" class="stick-muted"></p>
      <p id="cs-end"><button class="btn" id="cs-hide">Hide</button></p>`;
    body.querySelector('#cs-hide').onclick = hide;
  }

  // Draws a reading of the run; false when it is not this run's (none, or the one before it).
  function take(p) {
    if (!p || !Array.isArray(p.seats) || (p.click && p.click === before)) return false;
    if (last && last.finished && !p.finished && p.click === last.click) return false;   // an older reading that came late
    render(p);
    body.querySelector('#cs-read').innerHTML = '';
    return true;
  }

  // Asks the app where the run is. When it cannot say, the last lines stay and the panel says so.
  async function ask() {
    let p = null;
    try { p = await inv('close_small_progress'); } catch (_) { /* said below */ }
    if (take(p) || !clicked) return;
    const read = body.querySelector('#cs-read');
    if (read) read.innerHTML = 'The run\'s progress could not be read just now. Press the Compact warm seats button to ask again.';
  }

  function render(p) {
    if (!p || !Array.isArray(p.seats)) return;
    last = p;
    if (!body.querySelector('#cs-progress')) running('');
    body.querySelector('#cs-summary').innerHTML = `<b>${E(p.summary)}</b>`;
    body.querySelector('#cs-progress').innerHTML = `<tr><th>seat</th><th>where it is</th></tr>` + p.seats.map((s) => {
      const say = WORDS[s.state] || ((x) => `${x.state}: ${x.detail}`);
      return `<tr class="cs-${E(s.state)}"><td><b>${E(s.name)}</b></td><td>${E(say(s))}</td></tr>`;
    }).join('');
    const compacting = !p.finished && p.seats.some((s) => s.state === 'compacting');
    if (compacting && !ticking) ticking = setInterval(() => { if (last) render(last); }, 1000);
    if (!compacting && ticking) { clearInterval(ticking); ticking = null; }
    const end = body.querySelector('#cs-end');
    if (p.finished) {
      clicked = false;
      if (!body.querySelector('#cs-close')) {
        end.innerHTML = '<button class="btn" id="cs-close">Close</button>';
        body.querySelector('#cs-close').onclick = hide;
      }
    } else {
      clicked = true;
      end.innerHTML = '<span class="stick-muted">The seats are cut at once. Closing this view does not stop the run.</span> <button class="btn" id="cs-hide">Hide</button>';
      body.querySelector('#cs-hide').onclick = hide;
    }
  }

  btn.addEventListener('click', async () => {
    root.hidden = false;
    if (clicked) { if (!asking) await ask(); return; }
    // A run still going (the screen was reloaded mid-run) is shown, never a new list over it.
    before = null;
    try {
      const p = await inv('close_small_progress');
      if (p && !p.finished) { running(''); take(p); return; }
      if (p) before = p.click;
    } catch (_) { /* show the list */ }
    body.innerHTML = '<h2>Compact warm seats</h2><p class="stick-muted">Reading every seat…</p><p><button class="btn" id="cs-cancel">Close</button></p>';
    body.querySelector('#cs-cancel').onclick = hide;
    try { show(await inv('close_small_plan')); }
    catch (e) { body.innerHTML = `<h2>Compact warm seats</h2><p>The list could not be made: ${E(e)}</p><p><button class="btn" id="cs-cancel">Close</button></p>`;
      body.querySelector('#cs-cancel').onclick = hide; }
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden) hide(); });

  // Every ledger row of a run arrives here as the whole run (L221). A run that ends while the view is hidden shows itself, so
  // "Done" is seen.
  window.__TAURI__.event.listen('close-small', (e) => {
    const p = e.payload;
    if (take(p) && p.finished) root.hidden = false;
  });
})();
