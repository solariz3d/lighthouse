// harmonia-tab.test.js: node ui/harmonia-tab.test.js. L368 (B): Harmonia, the lander's own seat, has their own tab between the
// librarian and the Third Place, a wake button that calls `spawn_harmonia` (O's backend), and a pane their role attaches to.
// Asserted against the shipped files themselves, as third-place-wiring.test.js does.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const term = fs.readFileSync(path.join(__dirname, 'term.js'), 'utf8').replace(/\r\n/g, '\n');

let pass = 0, fail = 0;
const t = (name, fn) => {
  try { fn(); console.log('  ok   ' + name); pass++; } catch (e) { console.log('  FAIL ' + name + '\n       ' + e.message); fail++; }
};

t('the tab sits between the librarian and the Third Place', () => {
  const tabs = [...html.matchAll(/<button data-tab="([a-z]+)"/g)].map((m) => m[1]);
  const i = tabs.indexOf('harmonia');
  assert.ok(i > 0, 'no harmonia tab: ' + tabs.join(','));
  assert.deepStrictEqual(tabs.slice(i - 1, i + 2), ['librarian', 'harmonia', 'thirdplace']);
});

t('the tab has its section, its wake button and its pane', () => {
  const sec = html.split('<section id="harmonia" class="tab seat">')[1];
  assert.ok(sec, 'no <section id="harmonia">');
  const body = sec.split('</section>')[0];
  assert.match(body, /<button id="wakeharmonia" class="btn accent">Wake Harmonia<\/button>/);
  assert.match(body, /<div id="harmoniapane" class="seatpane"><\/div>/);
});

t('the button wakes Harmonia through spawn_harmonia and attaches their pane under their role', () => {
  assert.match(term, /if \(wh\) wh\.onclick = wakeHarmonia;/);
  const f = term.split('async function wakeHarmonia(how) {')[1];
  assert.ok(f, 'no wakeHarmonia');
  const body = f.split('\n}\n')[0];
  assert.match(body, /await inv\('spawn_harmonia'\)/);
  assert.match(body, /attachPane\(r\.pane, '◈ Harmonia', r\.cwd, 'harmonia', 'harmoniapane'\)/);
  assert.match(term, /else if \(role === 'harmonia'\) setWakeHarmonia\(state\);/, "Harmonia's pane's exit state reaches their button");
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
