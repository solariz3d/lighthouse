// splice-4b.js <main.rs> [--write] — the close's export bounds (D758 4b), by exact text replacement. Dry by default.
// Each `from` must match exactly once. The publish half (LeaveBounds.publish, LEAVE_PUBLISH_TIMEOUT) is left as it is.
'use strict';
const fs = require('fs');
const [file, write] = process.argv.slice(2);
const raw = fs.readFileSync(file, 'utf8');
const crlf = raw.includes('\r\n');
let s = raw.replace(/\r\n/g, '\n');
const R = [];
const rep = (label, from, to) => R.push({ label, from, to });

rep('phase doc and LEAVE_SHOWN',
`/// Where the close is. IDLE until the first close request; RUNNING from then until the result file is written; SHOWN
/// after, when (and only when) the exit button exists.
const LEAVE_IDLE: u8 = 0;
const LEAVE_RUNNING: u8 = 1;
const LEAVE_SHOWN: u8 = 2;
`,
`/// Where the close is. IDLE until the first close request; RUNNING from then until the app exits. (D758: SHOWN, the phase
/// in which the stick's result screen and its exit button existed, is removed with them.)
const LEAVE_IDLE: u8 = 0;
const LEAVE_RUNNING: u8 = 1;
`);

rep('LeaveBounds fields',
`    seat_polls: u32,
    export: Duration,
    /// R4-2: how long step 6 may go on retrying the result file. None = until it is written.
    result_deadline: Option<Duration>,
    /// D133: how long step 7`,
`    seat_polls: u32,
    /// D133: how long step 7`);

rep('NORMAL and SHUTDOWN',
`    /// The keeper's close: it can wait. 10 s for flights, 5 s for seats, 600 s for the export.
    const NORMAL: LeaveBounds = LeaveBounds { flight_polls: SPAWN_FLIGHT_POLLS, seat_polls: SEAT_TEARDOWN_POLLS, export: LEAVE_EXPORT_TIMEOUT, result_deadline: None, publish: Some(LEAVE_PUBLISH_TIMEOUT), label: "close" };
    /// **The OS's end of session: it cannot.** What is dropped is WAITING — 1 s for flights (a seat still starting is
    /// named NOT DONE instead of waited for), 1.5 s for seats (they are killed either way; the wait only proves it) —
    /// so the export keeps the rest. The export bound is SHUTDOWN_EXPORT_TIMEOUT, 30 s, measured against L's own
    /// closes — see that constant for the three figures and for when to re-read it. Step 6 is bounded too (R4-2):
    /// a disk that will not take the record must not hold a shutdown open for ever.
    const SHUTDOWN: LeaveBounds = LeaveBounds { flight_polls: 10, seat_polls: 15, export: SHUTDOWN_EXPORT_TIMEOUT, result_deadline: Some(SHUTDOWN_RESULT_DEADLINE), publish: None, label: "shutdown" };`,
`    /// The keeper's close: it can wait. 10 s for flights, 5 s for seats. (D758: the export's 600 s and the result file's
    /// retries went with the save to the stick.)
    const NORMAL: LeaveBounds = LeaveBounds { flight_polls: SPAWN_FLIGHT_POLLS, seat_polls: SEAT_TEARDOWN_POLLS, publish: Some(LEAVE_PUBLISH_TIMEOUT), label: "close" };
    /// **The OS's end of session: it cannot.** It waits less: 1 s for flights (a seat still starting is not waited
    /// for), 1.5 s for seats (they are killed either way; the wait only proves it). D758: the export's 30 s share of the
    /// shutdown window and the result file's 6 s went with the save to the stick.
    const SHUTDOWN: LeaveBounds = LeaveBounds { flight_polls: 10, seat_polls: 15, publish: None, label: "shutdown" };`);

rep('worst_case',
`    /// **R4-1: the longest this Leave can run once every bound in it has cut** — the two waits, the export, and
    /// step 6. A Leave whose step 6 is unbounded (NORMAL) contributes JOIN_RESULT_GRACE for that term, because the
    /// join has to end somewhere; that is the one estimate in this number, and it is named rather than hidden.
    fn worst_case(&self) -> Duration {
        SPAWN_FLIGHT_POLL * self.flight_polls
            + SEAT_TEARDOWN_POLL * self.seat_polls
            + self.export
            + self.result_deadline.unwrap_or(JOIN_RESULT_GRACE)
            // D133`,
`    /// **R4-1: the longest this Leave can run once every bound in it has cut** — the two waits, and the publish where
    /// one is allowed. D758: the export and step 6 (the result file, with JOIN_RESULT_GRACE for NORMAL's unbounded
    /// retry) went with the save to the stick.
    fn worst_case(&self) -> Duration {
        SPAWN_FLIGHT_POLL * self.flight_polls
            + SEAT_TEARDOWN_POLL * self.seat_polls
            // D133`);

rep('the three export constants',
`/// ROW 4 (R4-4): the export's share of the shutdown window, MEASURED against this machine's real closes rather than
/// against the first carry. L's three, re-derived from persist.log (LEAVE SAVING → LEAVE DONE, lines 1384-1385,
/// 1440-1441, 1507-1508): 10 s, 11 s, 18 s. They are RISING, and 18 s is 90% of the 20 s this bound used to be.
///
/// **A cut export is not a lost save: it writes NOT_DONE with its reason and leaves LEAVE_STARTED on disk**, so the
/// next launch's waiter reads case c and carries it. That is why this is a bound and not a promise — and why the
/// number may be moved without redesigning anything.
///
/// **RE-READ THIS BOUND when any ordinary close exceeds 60% of it (18 s).** The newest of the three measured closes
/// is already exactly at that line, so the next close of that size is the signal, not a surprise.
const SHUTDOWN_EXPORT_TIMEOUT: Duration = Duration::from_secs(30);

/// R4-2: step 6 retries the result file every 2 s. Three tries on the shutdown path, then the Leave goes on and
/// releases the block — because bounded END TO END is the property this path exists to have. NORMAL keeps None.
const SHUTDOWN_RESULT_DEADLINE: Duration = Duration::from_secs(6);

/// R4-1: what an unbounded step 6 contributes to a joined Leave's worst case. The keeper's Leave may retry the
/// record for as long as its disk needs; the join cannot wait for ever, so it waits this much longer than the rest.
const JOIN_RESULT_GRACE: Duration = Duration::from_secs(60);

`, ``);

rep('leave_close_requested',
`/// starts the Leave off the event loop; every later one only says the save is still running (§2.2 step 6).`,
`/// starts the Leave off the event loop; every later one only says the close is already running.`);

rep('busy and use-button arms',
`        Err(LEAVE_RUNNING) => {
            let _ = app.emit("leave", serde_json::json!({ "phase": "busy" }));
        }
        Err(_) => {
            let _ = app.emit("leave", serde_json::json!({ "phase": "use-button" }));
        }`,
`        // D758: RUNNING is the only phase past IDLE ('use-button' was SHOWN's, removed with the stick's result screen).
        Err(_) => {
            let _ = app.emit("leave", serde_json::json!({ "phase": "busy" }));
        }`);

rep('CloseRoute::Leave doc',
`    /// A Leave is under way: today's path, which answers "busy" (or "use-button" once the Leave screen is up).`,
`    /// A Leave is under way: today's path, which answers "busy".`);

rep('shutdown_leave header plog and exit_after doc',
`    plog("SHUTDOWN the OS is ending the session — fast Leave (seats, stick, record), then the block is released");
    // R4-1: whether the process may exit when the block is released. True when THIS Leave wrote the record; false
    // when a Leave that was already running has not finished, because exiting then orphans its export.`,
`    plog("SHUTDOWN the OS is ending the session — fast Leave (the seats), then the block is released");
    // R4-1: whether the process may exit when the block is released. True when THIS Leave ran; false when it joined a
    // Leave that was already running, which exits the app itself when it ends (D758; it once orphaned an export).`);

rep('the join',
`            // **R4-1 (B1): the keeper's own close is already running, so this JOINS it.** No second Leave, and no
            // exit on the shutdown bound: exiting at 20 s mid-export orphaned the node child (exit(0) never reaches
            // run_carry_json's kill) and wrote no record. A close already saving is what this feature exists to
            // protect. The join waits on THAT Leave's own worst case, and if even that runs out the block is
            // released WITHOUT exiting — Windows ends the session on its own schedule, and a cancelled shutdown
            // leaves the save running.
            Err(_) => {
                let t0 = Instant::now();
                let bound = LeaveBounds::NORMAL.worst_case();
                while LEAVE_PHASE.load(Ordering::SeqCst) != LEAVE_SHOWN && t0.elapsed() < bound {
                    std::thread::sleep(Duration::from_millis(200));
                }
                exit_after.set(LEAVE_PHASE.load(Ordering::SeqCst) == LEAVE_SHOWN);
                plog(&format!(
                    "SHUTDOWN a Leave was already running — joined it for {} s; {}",
                    t0.elapsed().as_secs(),
                    if exit_after.get() { "it finished, so this exits" } else { "it has NOT finished: releasing the block without exiting, so its export is not orphaned" }
                ));
            }`,
`            // **R4-1 (B1): the keeper's own close is already running, so this JOINS it.** No second Leave. D758: that
            // close ends by exiting the app itself (\`leave_run\`'s \`app.exit(0)\`, once its seats have ended), so the join
            // only waits, on THAT Leave's own worst case. If the process is still here when it has passed, the block is
            // released WITHOUT exiting: this thread does not end a close it did not start, and Windows ends the session
            // on its own schedule.
            Err(_) => {
                let t0 = Instant::now();
                let bound = LeaveBounds::NORMAL.worst_case();
                while t0.elapsed() < bound {
                    std::thread::sleep(Duration::from_millis(200));
                }
                exit_after.set(false);
                plog(&format!(
                    "SHUTDOWN a Leave was already running — joined it for {} s and it has not exited: releasing the block without exiting",
                    t0.elapsed().as_secs()
                ));
            }`);

rep('leave_exit',
`/// The Leave screen's one button. It exits only once the result file is written (§2.2 step 6).
#[tauri::command]
fn leave_exit(app: AppHandle) -> Result<(), String> {
    if LEAVE_PHASE.load(Ordering::SeqCst) != LEAVE_SHOWN {
        return Err("the save to the stick is still running — Consonance closes when it is done".into());
    }
    plog("LEAVE CLOSE — the keeper closed Consonance from the Leave screen");
    app.exit(0);
    Ok(())
}

`, ``);

rep('invoke_handler', `            leave_exit, leave_confirmed,`, `            leave_confirmed,`);

for (const r of R) {
  const n = s.split(r.from).length - 1;
  if (n !== 1) { console.error(`${r.label}: matched ${n}, NOTHING WRITTEN`); process.exit(1); }
  s = s.replace(r.from, () => r.to);
  console.log(`${r.label}: -${r.from.split('\n').length} +${r.to ? r.to.split('\n').length : 0} lines`);
}
if (write === '--write') { fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s); console.log('written'); }
else console.log('dry run, nothing written');
