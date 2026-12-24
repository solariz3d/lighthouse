'use strict';
// unsent-alarm.js: A MESSAGE THE APP SENT STANDS IN A PANE'S INPUT BOX AND WAS NEVER ENTERED.
//
// The seat has not read it and nobody is working on it, so it is an alarm and not a chip: a bar under the window's top
// line, one line a pane, whatever tab is open, until the box is empty. It takes its own room in the page and covers nothing.
//
//     A never got its message: it stands unsent in the input box (4 min)   [Send it]
//
// The button presses Enter in that pane, once, and the app reads the box again first: it sends only a box that holds the app's
// own message and nothing else. With anything more in the box there is no button, because the Enter would send that too.
//
// The list comes from Rust (`messages_unsent`: pane, label, seconds, alone; unsent.rs), read on a timer. One function scope, no
// top-level binding, its own style in the page's colour variables, like message-waiting.js.
(function (root) {
  var BAR_ID = 'unsentalarm';
  var POLL_MS = 2000;

  function howLong(seconds) {
    var s = Math.max(0, Math.floor(Number(seconds) || 0));
    if (s < 60) return s + ' s';
    var m = Math.floor(s / 60);
    return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  }

  // One line a pane, the longest first: { pane, text, button }. Anything malformed is dropped.
  function lines(rows) {
    if (!Array.isArray(rows)) return [];
    return rows
      .filter(function (r) { return r && typeof r.pane === 'string' && r.pane; })
      .sort(function (a, b) { return (Number(b.seconds) || 0) - (Number(a.seconds) || 0); })
      .map(function (r) {
        var name = typeof r.label === 'string' && r.label ? r.label : r.pane.slice(0, 8);
        var said = name + ' never got its message: it stands unsent in the input box (' + howLong(r.seconds) + ')';
        return r.alone === true
          ? { pane: r.pane, text: said, button: 'Send it' }
          : { pane: r.pane, text: said + ', with something else typed there. Press Enter in that pane to send both', button: '' };
      });
  }

  // Draws the lines. `send(pane)` returns a promise; while it runs the button is off, and a refusal is said on the line.
  // The bar is only drawn again when something changed, so a click never lands on a button that was just replaced.
  function draw(doc, bar, list, send) {
    var key = JSON.stringify(list);
    if (bar.unsentKey === key) return;
    bar.unsentKey = key;
    bar.hidden = !list.length;
    bar.textContent = '';
    list.forEach(function (l) {
      var row = doc.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:14px;padding:3px 0;';
      var words = doc.createElement('span');
      words.textContent = l.text;
      row.appendChild(words);
      if (l.button) {
        var b = doc.createElement('button');
        b.textContent = l.button;
        b.style.cssText = 'font:inherit;font-weight:700;padding:3px 14px;border-radius:6px;border:0;cursor:pointer;background:#fff;color:#8c1d18;';
        b.onclick = function () {
          b.disabled = true;
          return send(l.pane).then(
            function () { words.textContent = 'Sent.'; b.hidden = true; },
            function (e) { words.textContent = l.text + '. Not sent: ' + String(e); b.disabled = false; }
          );
        };
        row.appendChild(b);
      }
      bar.appendChild(row);
    });
  }

  function makeBar(doc) {
    var bar = doc.getElementById(BAR_ID);
    if (bar) return bar;
    bar = doc.createElement('div');
    bar.id = BAR_ID;
    bar.hidden = true;
    bar.setAttribute('role', 'alert');
    // `hidden` is the page's own display:none, so no display is set here: it would show an empty bar
    bar.style.cssText = 'flex:0 0 auto;padding:6px 16px;border-radius:8px;background:#8c1d18;color:#fff;' +
      'font-size:14px;font-weight:600;text-align:center;';
    var top = doc.getElementById('topbar');
    doc.body.insertBefore(bar, top ? top.nextSibling : doc.body.firstChild);
    return bar;
  }

  function start() {
    if (!window.__TAURI__) return;
    var invoke = window.__TAURI__.core.invoke;
    var bar = makeBar(document);
    var send = function (pane) { return invoke('enter_unsent', { pane: pane }); };
    var tick = function () {
      invoke('messages_unsent').then(
        function (rows) { draw(document, bar, lines(rows), send); },
        function (e) { console.error('messages_unsent', e); }   // the chip beside it says that the list cannot be read
      );
    };
    tick();
    setInterval(tick, POLL_MS);
  }

  var api = { lines: lines, draw: draw, makeBar: makeBar, howLong: howLong };
  root.UnsentAlarm = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
