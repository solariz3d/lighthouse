'use strict';
// message-waiting.js: A MESSAGE IS WAITING, AND FOR WHAT.
//
// The app holds a message for a pane until the pane can take it: until its turn ends, until an open dialog is answered,
// and, with no time limit, for as long as the pane's input box holds text. Nothing is ever pasted into a box that holds
// text, because a paste joins what is there and the next Enter sends both. A hold like that has to be visible, or a
// message waits unseen for a line someone forgot they started (or for a box the app reads wrongly as holding text).
//
// So this draws one small chip in the bottom bar's status cluster while anything waits, and nothing when nothing does:
//
//     ✉ 1 waiting · Main: text in its box
//
// It is amber when the wait is one the person at the screen can end (text in a box, an open dialog) and muted when the
// pane is only busy. Its title carries the whole of it, a line a pane. It never moves, flashes or takes a click.
//
// The list comes from Rust (`messages_waiting`: pane, label, count, seconds, on), read on a timer. This file only
// words it and draws it. It defines no top-level binding (one function scope), so it cannot collide with the other
// scripts in the page's shared scope; it styles itself, with the page's own colour variables.
(function (root) {
  var CHIP_ID = 'msgwaiting';
  var POLL_MS = 2000;

  // What a pane's oldest message waits on, in the chip (short) and in the title (whole).
  var ON = {
    text: {
      short: 'text in its box',
      whole: 'its input box holds text. Nothing is pasted into a box that holds text: it is delivered when the box reads empty, so send or clear what is in it. If the box looks empty, the app is reading it wrong'
    },
    dialog: {
      short: 'a dialog is open',
      whole: 'a dialog is open on it. Nothing is written into a dialog: it is delivered when the dialog is answered'
    },
    pane: { short: '', whole: 'it is not ready to take a message yet (its turn is running, or its screen cannot be read)' }
  };

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  // 45 s, 4 min, 2 h 5 min: how long, to the size a glance needs.
  function howLong(seconds) {
    var s = Math.max(0, Math.floor(Number(seconds) || 0));
    if (s < 60) return s + ' s';
    var m = Math.floor(s / 60);
    if (m < 60) return m + ' min';
    return Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  }

  // Rows as Rust gives them, with anything malformed dropped: a row needs a pane and a count above zero.
  function clean(rows) {
    if (!Array.isArray(rows)) return [];
    return rows
      .filter(function (r) { return r && typeof r.pane === 'string' && r.pane && Number(r.count) > 0; })
      .map(function (r) {
        return {
          pane: r.pane,
          label: typeof r.label === 'string' && r.label ? r.label : r.pane.slice(0, 8),
          count: Math.floor(Number(r.count)),
          seconds: Math.max(0, Math.floor(Number(r.seconds) || 0)),
          on: Object.prototype.hasOwnProperty.call(ON, r.on) ? r.on : 'pane'
        };
      });
  }

  // What the chip shows: { shown, text, title, attention }. `attention` is true when a wait is his to end.
  function view(rows) {
    var list = clean(rows);
    if (!list.length) return { shown: false, text: '', title: '', attention: false };
    // the waits he can end come first, then the longest wait
    var rank = { text: 0, dialog: 1, pane: 2 };
    list.sort(function (a, b) { return rank[a.on] - rank[b.on] || b.seconds - a.seconds || (a.label < b.label ? -1 : 1); });
    var total = list.reduce(function (n, r) { return n + r.count; }, 0);
    var names = list.map(function (r) {
      var name = r.label + (r.count > 1 ? ' ×' + r.count : '');
      return ON[r.on].short ? name + ': ' + ON[r.on].short : name;
    });
    var title = list.map(function (r) {
      return r.label + ': ' + plural(r.count, 'message', 'messages') + ', waiting ' + howLong(r.seconds) + '; ' + ON[r.on].whole + '.';
    }).join('\n');
    return {
      shown: true,
      text: '✉ ' + total + ' waiting · ' + names.join(', '),
      title: title,
      attention: list.some(function (r) { return r.on !== 'pane'; })
    };
  }

  // What the chip shows when the list could not be read: not "nothing waiting", which it does not know.
  function unreadView(why) {
    return { shown: true, text: '✉ ?', title: 'the list of waiting messages could not be read: ' + String(why), attention: false };
  }

  // Writes a view onto the chip.
  function apply(v, el) {
    if (!el) return;
    el.hidden = !v.shown;
    el.textContent = v.text;
    el.title = v.title;
    el.style.color = v.attention ? 'var(--amber)' : 'var(--muted)';
    el.style.fontWeight = v.attention ? '600' : '';
  }

  // The chip, made once: first in the bottom bar's status cluster, or fixed in the corner on a page without one.
  function chip(doc) {
    var el = doc.getElementById(CHIP_ID);
    if (el) return el;
    el = doc.createElement('span');
    el.id = CHIP_ID;
    el.hidden = true;
    el.setAttribute('data-nodrawer', '');
    el.style.cssText = 'font-family:"Consolas",monospace;font-size:11px;letter-spacing:0;white-space:nowrap;cursor:default;' +
      'max-width:420px;overflow:hidden;text-overflow:ellipsis;';
    var cluster = doc.querySelector('#streambar .statuscluster');
    if (cluster) cluster.insertBefore(el, cluster.firstChild);
    else {
      el.style.cssText += 'position:fixed;right:12px;bottom:6px;z-index:50;';
      doc.body.appendChild(el);
    }
    return el;
  }

  // ── In the app ────────────────────────────────────────────────────────────────────────────────────────────────
  function start() {
    if (!window.__TAURI__) return;
    var el = chip(document);
    var tick = function () {
      window.__TAURI__.core.invoke('messages_waiting').then(
        function (rows) { apply(view(rows), el); },
        function (e) { apply(unreadView(e), el); }
      );
    };
    tick();
    setInterval(tick, POLL_MS);
  }

  var api = { view: view, unreadView: unreadView, apply: apply, chip: chip, clean: clean, howLong: howLong, start: start,
    CHIP_ID: CHIP_ID, POLL_MS: POLL_MS };
  root.MessageWaiting = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // Autostart in the app; inert under node, where there is no document.
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
