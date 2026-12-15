// wake-at-launch.test.js — run with: node wake-at-launch.test.js (the js-suite finds it by name).
//
// D696 (pane E, 2026-12-05). The keeper, 13:46-13:47 on D: "make a script to manually restart consonance once its done to rebuild it
// and then reawaken each seat" / "but then you also have to click them, or just make it so it opens and they r awake". Kept committee
// panes already resumed at launch (restoreKeptPanes); Main, the librarian and the Third Place waited for their wake buttons.
// AMENDED the same lap at his 13:51 ("only used for very niche circumstances, but at least we have it covered now"): the three
// wake only on a launch started with CONSONANCE_WAKE_ALL=1, which main.rs takes at start and hands to the UI as
// wake_all_at_launch. A shortcut launch is unchanged: the buttons.
//
// This lifts the REAL launch code and the REAL wake functions out of term.js and drives them against a stub backend that refuses a
// second seat with main.rs's own words, read from main.rs below, so a reworded refusal turns this red rather than quietly loud.
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const term = fs.readFileSync(path.join(__dirname, 'term.js'), 'utf8');
const rs = fs.readFileSync(path.join(__dirname, '..', 'src-tauri', 'src', 'main.rs'), 'utf8');

let pass = 0, fail = 0;
const queue = [];
const t = (name, fn) => queue.push([name, fn]);

function region(src, start, end) {
  const i = src.indexOf(start), j = src.indexOf(end, i);
  assert.ok(i >= 0 && j > i, `"${start}" … "${end}" not found — this test is pointed at nothing`);
  return src.slice(i, j);
}

const MAIN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';
const LIB_SID = '0c0c0c0b-0000-4000-8000-00000000115b';
const TP_SID = '3d000000-0000-4000-8000-000000003d00';
const HAR_SID = '4a000000-0000-4000-8000-0000004a4a01';   // L369 (C): O's HARMONIA_SID

/** The seat's spawn command in main.rs, from its name to the backend's refusal of a second one: [the text before it, the words]. */
function refusalOf(cmd) {
  const body = region(rs, `fn ${cmd}(`, '\n}\n');
  const m = /let in_map = panes\.0\.lock\(\)\.unwrap\(\)\.contains_key\((\w+)\);\s*if seat_awake\(in_map, exit_gate_for\(&app, \1\)\) \{\s*return Err\("([^"]+)"\.into\(\)\);/.exec(body);
  assert.ok(m, `${cmd}: no refusal of a second seat found in main.rs`);
  return { before: body.slice(0, m.index), guards: m[1], words: m[2] };
}
const SEATS = {
  spawn_main: { role: 'main', ...refusalOf('spawn_main'), sid: MAIN_SID, constName: 'MAIN_SID' },
  spawn_librarian: { role: 'librarian', ...refusalOf('spawn_librarian'), sid: LIB_SID, constName: 'LIBRARIAN_SID' },
  spawn_harmonia: { role: 'harmonia', ...refusalOf('spawn_harmonia'), sid: HAR_SID, constName: 'HARMONIA_SID' },
  spawn_third_place: { role: 'third_place', ...refusalOf('spawn_third_place'), sid: TP_SID, constName: 'THIRD_PLACE_SID' },
};

const SPAWNS = Object.keys(SEATS);
const KEPT = [{ pane: 'aaaa1111-0000-4000-8000-000000000001', cwd: 'seat/a', label: '✦ A' }, { pane: 'bbbb2222-0000-4000-8000-000000000002', cwd: 'seat/b', label: '✦ B' }];

/**
 * One launch: term.js's wake functions and its launch code, run with a stub backend.
 * flag: what wake_all_at_launch answers (main.rs: CONSONANCE_WAKE_ALL=1 → true; a shortcut launch → false); MISSING: an app without it.
 * running: the seats the backend already holds. refuseAll: a refusal every spawn gets instead (the withheld line). noKept: list_kept_panes fails.
 */
const MISSING = Symbol('no such command');
async function launch({ flag = false, running = [], refuseAll = null, noKept = false } = {}) {
  const log = [], attached = [], statuses = [], lineArgs = [];
  const held = new Set(running);
  const inv = async (cmd, args) => {
    log.push(cmd);
    if (cmd === 'wake_all_at_launch') { if (flag === MISSING) throw 'command wake_all_at_launch not found'; return flag; }
    if (cmd === 'restart_line_to_main') { lineArgs.push(args); return 'written'; }   // main.rs decides the flag, Main, the once
    if (cmd === 'list_kept_panes') { if (noKept) throw 'backend gone'; return KEPT; }
    if (cmd === 'resume_pane') return { pane: args.pane, cwd: args.cwd, role: 'committee' };
    const seat = SEATS[cmd];
    if (!seat) throw new Error('unexpected command ' + cmd);
    if (refuseAll) throw refuseAll;
    if (held.has(seat.sid)) throw seat.words;            // a Tauri Err(String) rejects with the string itself
    held.add(seat.sid);
    return { pane: seat.sid, cwd: 'seat/' + seat.role, role: seat.role };
  };
  const buttons = new Map();
  const document = { getElementById: (id) => { if (!buttons.has(id)) buttons.set(id, { id, disabled: false, textContent: '' }); return buttons.get(id); } };
  const src = region(term, 'const WAKE_MAIN_STATES', '// ---- Stage 6') + '\n' + region(term, 'async function restoreKeptPanes(', 'const cvc =');
  // eslint-disable-next-line no-new-func
  const fns = new Function('inv', 'document', 'setStatus', 'attachPane', 'paintScrollback', 'refreshPaneLetters',
    src + '\nreturn { wakeMain, wakeLibrarian, wakeHarmonia, wakeThirdPlace, restoreKeptPanes };')(
    inv, document, (s) => statuses.push(s), (...a) => attached.push(a), async () => {}, async () => {});
  for (let i = 0; i < 50; i++) await new Promise((r) => setImmediate(r));
  const label = (id) => (buttons.get(id) || {}).textContent;
  return { ...fns, log, attached, statuses, held, buttons, label, lineArgs, settle: async () => { for (let i = 0; i < 50; i++) await new Promise((r) => setImmediate(r)); } };
}

t('with no flag (a shortcut launch) nothing is woken: the kept panes come back and the four wait for their buttons', async () => {
  // false: the app's answer with no CONSONANCE_WAKE_ALL=1. MISSING: an app built before D696. 1 and 'true': only a real true counts.
  for (const flag of [false, MISSING, 1, 'true']) {
    const app = await launch({ flag });
    const what = typeof flag === 'symbol' ? 'no command' : JSON.stringify(flag);
    assert.deepStrictEqual(app.log.filter((c) => SPAWNS.includes(c)), [], `${what}: the launch woke ${app.log.join(', ')}`);
    assert.ok(!app.log.includes('restart_line_to_main'), `${what}: the restart line was asked for`);
    assert.strictEqual(app.attached.length, 2, `${what}: only the two kept panes attach`);
    assert.deepStrictEqual(app.statuses, ['2 kept instances resumed'], `${what}: ${JSON.stringify(app.statuses)}`);
    for (const b of ['wakemain', 'wakelibrarian', 'wakeharmonia', 'wakethirdplace']) assert.ok(!app.buttons.has(b), `${what}: ${b} was touched`);
  }
});

t('with the flag, a launch wakes Main, then the librarian, then Harmonia, then the Third Place, each once, after the kept panes', async () => {
  const app = await launch({ flag: true });
  assert.deepStrictEqual(app.log, ['list_kept_panes', 'resume_pane', 'resume_pane', 'wake_all_at_launch', ...SPAWNS, 'restart_line_to_main'], 'the launch called: ' + app.log.join(', '));
  assert.deepStrictEqual(app.attached.slice(2).map((a) => [a[0], a[3], a[4]]),
    [[MAIN_SID, 'main', 'mainpane'], [LIB_SID, 'librarian', 'librarianpane'], [HAR_SID, 'harmonia', 'harmoniapane'], [TP_SID, 'third_place', 'thirdplacepane']]);
  assert.strictEqual(app.label('wakemain'), 'Main is awake');
  assert.strictEqual(app.label('wakelibrarian'), 'the librarian is awake');
  assert.strictEqual(app.label('wakeharmonia'), 'Harmonia is awake');
  assert.strictEqual(app.label('wakethirdplace'), 'the third place is open');
});

t('with the flag, the restart line is asked for once, after all four are woken, with no target and no text', async () => {
  const app = await launch({ flag: true });
  const asks = app.log.map((c, i) => [c, i]).filter(([c]) => c === 'restart_line_to_main');
  assert.strictEqual(asks.length, 1, 'asked ' + asks.length + ' times: ' + app.log.join(', '));
  assert.ok(asks[0][1] > app.log.indexOf('spawn_third_place'), 'asked before the four were woken: ' + app.log.join(', '));
  assert.deepStrictEqual(app.lineArgs, [undefined], 'the UI handed the command a target or a text: ' + JSON.stringify(app.lineArgs));
  // and the command exists and is registered; main.rs's own rows hold the text, Main-only, the door and the once
  assert.match(rs, /\n#\[tauri::command\]\nfn restart_line_to_main\(app: AppHandle\) -> String \{/, 'main.rs defines no restart_line_to_main(app) command');
  assert.match(rs, /^ {12}restart_line_to_main,$/m, 'restart_line_to_main is not in generate_handler');
});

t('with the flag, a launch with all four up spawns nothing new, says nothing, and the buttons read awake', async () => {
  const app = await launch({ flag: true, running: [MAIN_SID, LIB_SID, HAR_SID, TP_SID] });
  assert.deepStrictEqual(app.log.filter((c) => SPAWNS.includes(c)), SPAWNS, 'each seat was asked once: ' + app.log.join(', '));
  assert.strictEqual(app.held.size, 4, 'a second seat was made');
  assert.strictEqual(app.attached.length, 2, 'a pane was attached for a seat already running');
  assert.deepStrictEqual(app.statuses, ['2 kept instances resumed'], 'a refusal reached the status line: ' + JSON.stringify(app.statuses));
  assert.strictEqual(app.label('wakemain'), 'Main is awake');
  assert.strictEqual(app.label('wakelibrarian'), 'the librarian is awake');
  assert.strictEqual(app.label('wakeharmonia'), 'Harmonia is awake');
  assert.strictEqual(app.label('wakethirdplace'), 'the third place is open');
  for (const b of ['wakemain', 'wakelibrarian', 'wakeharmonia', 'wakethirdplace']) assert.strictEqual(app.buttons.get(b).disabled, true, b + ' left clickable');
});

t("the backend's refusal of a second seat comes before any spawn, any board row and any log line (main.rs)", () => {
  for (const [cmd, seat] of Object.entries(SEATS)) {
    assert.strictEqual(seat.guards, seat.constName, `${cmd} refuses on ${seat.guards}, not its own seat`);
    assert.ok(rs.includes(`const ${seat.constName}: &str = "${seat.sid}"`), `${cmd}: ${seat.constName} is no longer ${seat.sid}`);
    assert.ok(!/spawn_claude_pane|board\.|plog|post_board|push_board|fs::write|emit\(/.test(seat.before), `${cmd} does something before its refusal`);
    assert.match(seat.words, /\balready (awake|open)\b/, `${cmd}'s refusal is worded "${seat.words}", which the launch would show as an error`);
  }
  // and the command the UI asks exists and is registered, or every launch would read "no flag"
  assert.match(rs, /\n#\[tauri::command\]\nfn wake_all_at_launch\(\) -> bool \{/, 'main.rs defines no wake_all_at_launch command');
  assert.match(rs, /^ {12}wake_all_at_launch,$/m, 'wake_all_at_launch is not in generate_handler');
});

t('a click on a running seat is unchanged: the backend says so and the button comes back', async () => {
  const app = await launch({ flag: true, running: [MAIN_SID, LIB_SID, HAR_SID, TP_SID] });
  app.statuses.length = 0;
  await app.wakeMain({ type: 'click' });                // onclick hands the function its MouseEvent
  assert.deepStrictEqual(app.statuses, [SEATS.spawn_main.words]);
  assert.strictEqual(app.label('wakemain'), 'Wake the orchestrator');
  assert.strictEqual(app.buttons.get('wakemain').disabled, false);
});

t('with the flag, any other refusal at launch is shown, the button stays clickable, and the next seat is still tried', async () => {
  const why = 'SEAT WITHHELD — the stick is holding the seats for its window';
  const app = await launch({ flag: true, refuseAll: why });
  assert.deepStrictEqual(app.log.filter((c) => SPAWNS.includes(c)), SPAWNS, 'a refusal stopped the next seat: ' + app.log.join(', '));
  assert.deepStrictEqual(app.statuses, ['2 kept instances resumed', why, why, why, why]);
  assert.strictEqual(app.label('wakemain'), 'Wake the orchestrator');
  assert.strictEqual(app.label('wakelibrarian'), 'Wake the librarian');
  assert.strictEqual(app.label('wakeharmonia'), 'Wake Harmonia');
  assert.strictEqual(app.label('wakethirdplace'), 'Open the third place');
});

t('with the flag, a launch the stick held wakes the four when stick.js releases the seats (it calls restoreKeptPanes again)', async () => {
  assert.match(fs.readFileSync(path.join(__dirname, 'stick.js'), 'utf8'), /await restoreKeptPanes\(\)/, 'stick.js no longer calls restoreKeptPanes on release');
  const app = await launch({ flag: true, refuseAll: 'SEAT WITHHELD' });
  assert.ok(!app.attached.some((x) => [MAIN_SID, LIB_SID, HAR_SID, TP_SID].includes(x[0])), 'a held launch attached a seat');
  app.log.length = 0;
  await app.restoreKeptPanes();                         // stick.js release(): the second call
  assert.deepStrictEqual(app.log.filter((c) => SPAWNS.includes(c)), SPAWNS, 'the release did not reach the seats: ' + app.log.join(', '));
});

t('with the flag, a launch whose kept list cannot be read still wakes the four', async () => {
  const app = await launch({ flag: true, noKept: true });
  assert.deepStrictEqual(app.log, ['list_kept_panes', 'wake_all_at_launch', ...SPAWNS, 'restart_line_to_main'], 'the launch called: ' + app.log.join(', '));
  assert.strictEqual(app.attached.length, 4);
});

(async () => {
  console.log('ui/wake-at-launch');
  for (const [name, fn] of queue) {
    try { await fn(); console.log('  ok   ' + name); pass++; }
    catch (e) { console.log('  FAIL ' + name); console.log('       ' + e.message); fail++; }
  }
  console.log('');
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
