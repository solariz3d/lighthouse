// Stage 7a (minimal): the one shared MCP control plane, over loopback HTTP.
// Proves a spawned claude pane connects to a single in-process server and shares the
// Board. No auth yet (loopback-only); per-pane bearer tokens come in the full 7a build.
use std::collections::{HashMap, VecDeque};
use std::sync::{Arc, Mutex};

use rmcp::{
    handler::server::{router::tool::ToolRouter, wrapper::Parameters},
    model::*,
    schemars,
    tool, tool_handler, tool_router,
    transport::streamable_http_server::{session::local::LocalSessionManager, StreamableHttpService},
    ErrorData as McpError, ServerHandler,
};

use crate::{board_push, data_dir, BoardEntry};

fn now_ms() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

/// D476, Metaxy's guard 3: does this ring point into the private folder? Case-insensitive, either slash: `C:\Consonance\private\…`,
/// `consonance/private/…`, the folder itself, or a `private/third_place/` path written relative. A false positive refuses one ring and
/// says why; a false negative publishes a private file's name, so the rule leans to refusing.
/// D740: the text is read the way the file system would open a path in it, so a second spelling of the folder is the folder: one
/// separator (`\` and URL-encoded `%5c` / `%2f` read as `/`), runs of separators collapsed, `.` segments dropped, a trailing dot or
/// space dropped from a segment (Windows drops them from a name), case folded. The form with `..` kept and the form with each `..`
/// resolved are both tested, so a `..` can add a refusal and never lift one.
/// D741: an NTFS stream suffix on a segment (`name::$INDEX_ALLOCATION`) opens the folder the name before it names, so the same two
/// forms are also tested with each segment cut at its first `:`. Those are OR-ed with the uncut ones, never in place of them: a cut
/// alone would drop the root's name from a drive-relative `X:Consonance\…`.
/// D742: a first-colon cut also drops the name when a colon comes earlier in the segment: a drive-relative `X:Consonance::$…`, or
/// prose such as `see: Consonance::$…`. So a third pair of forms drops only a trailing stream suffix from each segment (`:$name`,
/// `::$type`, `:$name:$type`), whatever precedes it, OR-ed with the four above.
pub fn points_into_private(text: &str) -> bool {
    fn strip_stream(s: &str) -> &str {
        let Some(i) = s.rfind(':') else { return s };
        if !s[i + 1..].starts_with('$') { return s; }
        let head = &s[..i];
        if let Some(j) = head.rfind(':') {
            let mid = &head[j + 1..];
            if mid.is_empty() || mid.starts_with('$') { return &s[..j]; }
        }
        head
    }
    let t = text.to_lowercase().replace("%5c", "/").replace("%2f", "/").replace('\\', "/");
    let forms = |cut: u8| -> [String; 2] {
        let segs: Vec<&str> = t.split('/')
            .map(|s| match cut { 1 => s.split(':').next().unwrap_or(""), 2 => strip_stream(s), _ => s })
            .map(|s| if s == ".." { s } else { s.trim_end_matches(&['.', ' '][..]) })
            .filter(|s| !s.is_empty()).collect();
        let mut resolved: Vec<&str> = Vec::new();
        for s in &segs {
            if *s == ".." { resolved.pop(); } else { resolved.push(s); }
        }
        [segs.join("/"), resolved.join("/")]
    };
    forms(0).iter().chain(forms(1).iter()).chain(forms(2).iter()).any(|t| t.contains("consonance/private") || t.contains("private/third_place"))
}

/// D476, C's finding 2: the FIXED lines the Third Place's ring may put on the shared board, in place of the gate rows that echo a ring's text.
/// None has a place for its words.
const THIRD_PLACE_DIGEST_REFUSED: &str = "call_librarian REFUSED BY THE DIGEST GATE — from the Third Place (its pointer is not echoed: the Third Place's words stay off the shared board)";
const THIRD_PLACE_DIGEST_NOTED: &str = "call_librarian from the Third Place: the digest gate noted its ring (its words are not echoed)";
const THIRD_PLACE_ADDRESS_REFUSED: &str = "call_librarian REFUSED (no address row) — from the Third Place (its pointer is not echoed: the Third Place's words stay off the shared board)";
const THIRD_PLACE_TRAILER_ROW: &str = "call_librarian from the Third Place: the NEXT-trailer gate noted its ring (its words are not echoed)";
/// What the Third Place is told, after the gate's own reason, when its ring is refused: why its words were not put on the board.
const THIRD_PLACE_NOT_ECHOED: &str = "Your words are not echoed on the shared board: a refused ring from the Third Place is recorded there as one fixed line, \
     so nothing you wrote leaves this room by being refused. Fix the pointer (a path relative to the checkout, to a file that exists) and ring again.";

/// D476 part 2: THE THIRD PLACE'S MOUNT. Not a letter: the Third Place holds a letter in the registry as a NAME (D423), and a letter
/// mount resolves to the committee seat, which has a pane's verbs. This identity resolves to the `third_place` seat, and its server
/// carries one verb, call_librarian (`new`), to the one seat its address row names.
pub const THIRD_PLACE_MOUNT: &str = "third-place";

/// HARMONIA, THE LANDER'S SEAT (L368, named 07:19). Not a letter: a fixed seat, like the librarian and the Third Place. This identity
/// resolves to the `harmonia` seat, whose one address row is `call_librarian` (the landing's ring). The seat's spawn, intake and
/// retire are O's; the string is O's `HARMONIA_SEAT` (o-harmonia 4ff5b9f1d), pinned by `harmonia_mount_tests`. L369 (C): its
/// route `/mcp/harmonia` and its config `config_path_harmonia`, so a Harmonia pane connects as this seat and not as `/mcp`'s.
pub const HARMONIA_MOUNT: &str = "harmonia";

// per-verb refusal throttle state: verb -> (last posted ms, refusals absorbed since)
static REFUSALS: Mutex<Option<HashMap<String, (u64, u32)>>> = Mutex::new(None);
const REFUSAL_WINDOW_MS: u64 = 60_000;

/// Decide whether a refused chair attempt posts to the board: Some(absorbed_count) to post
/// (carrying how many repeats were absorbed since the last posted line), None to stay quiet
/// and count. First refusal for a verb always posts.
/// P-REFUSAL-KEEPS-THE-POINTER (D077): how much of a refused `call_librarian`'s text the board keeps. A hand-back
/// pointer is a path, a line naming the packet, and the NEXT trailer — tonight's rings run 250-450 characters. The bound
/// exists so a pane pasting prose instead of a pointer cannot write an unbounded row into the durable trail.
const REFUSED_ATTEMPT_MAX_CHARS: usize = 600;

/// The board row that KEEPS a refused `call_librarian`'s payload (C, `handback/p-return-leg-C_2026-09-16.md` §2: the
/// refusal branch never read `text`, so the one message class that leaves no copy was the loop's own return leg, and
/// the refusal's own sentence "the attempt was posted to the board" was true of the attempt and not of what it carried).
///
/// The label is deliberately NOT "REFUSED OUT OF TURN — mount": that phrase is `auth_station`'s row and C's replay counts
/// refusals by it (`plan_return_leg_2026-09-19.md`, the discriminator). A second row matching it would double every
/// count. Line breaks become " | " so the NEXT trailer stays readable inside one row.
fn refused_attempt_row(who: &str, text: &str) -> String {
    refused_row_labelled("call_librarian REFUSED", who, text)
}

/// P-ADDRESS-REFUSAL-KEEPS-THE-POINTER (D078): the same kept payload for the ADDRESS-TABLE refusal one branch up, whose
/// sentence "(the attempt was posted to the board)" was overstated exactly as the out-of-turn one was — `auth_address`'s
/// own row records the mount and the seat, never the text. Its label carries the cause, so a reader can tell the two
/// refusals apart, and like the other it never matches "REFUSED OUT OF TURN — mount".
fn refused_address_row(who: &str, text: &str) -> String {
    refused_row_labelled("call_librarian REFUSED (no address row)", who, text)
}

/// L383 (O): what a committee pane is told when it rings on either old verb (its rows are out of `ADDRESS_TABLE`). One sentence, so
/// the gate's reply, the board row and the actuator's fail-closed refusal (main.rs) all say the same thing.
pub const USE_HAND_ON: &str = "use hand_on: your lap's graph carries your hand-back";

/// The board row for that refusal, KEEPING the pointer as D077/D078's rows do: the attempt was a hand-back, and it is not delivered.
fn withdrawn_ring_row(verb: &str, who: &str, text: &str) -> String {
    refused_row_labelled(&format!("{verb} REFUSED ({USE_HAND_ON})"), who, text)
}

fn refused_row_labelled(label: &str, who: &str, text: &str) -> String {
    let flat = text.trim().replace("\r\n", "\n").replace('\n', " | ");
    let n = flat.chars().count();
    let kept = if n > REFUSED_ATTEMPT_MAX_CHARS {
        let head: String = flat.chars().take(REFUSED_ATTEMPT_MAX_CHARS).collect();
        format!("{head} … [+{} chars not kept]", n - REFUSED_ATTEMPT_MAX_CHARS)
    } else {
        flat
    };
    format!("{label} — the attempt, kept because a refused call is not delivered: mount {who} carried: {kept}")
}

fn refusal_should_post(verb: &str, now: u64) -> Option<u32> {
    let mut guard = crate::harvest_guard::recover(REFUSALS.lock());
    let map = guard.get_or_insert_with(HashMap::new);
    let e = map.entry(verb.to_string()).or_insert((0, 0));
    if now.saturating_sub(e.0) >= REFUSAL_WINDOW_MS {
        let absorbed = e.1;
        *e = (now, 0);
        Some(absorbed)
    } else {
        e.1 += 1;
        None
    }
}

// ── THE RETURN-LEG TRAP ────────────────────────────────────────────────────────────────────────
//
// L050. On 2026-09-09 the chair held RETURN-LEG on L049 and injected a follow-up into pane A. A did
// the work and COULD NOT TELL ANYONE: its `call_librarian` was refused OUT OF TURN, correctly,
// because `required_station` puts that verb at `panes` and the baton was at `chair`. The chair
// waited 29 minutes for a wake the rules forbid.
//
// WHY THE OBVIOUS GATE IS NOT HERE, and this is a proof rather than a preference.
//
//   `chair_inject` requires holder == chair. `call_librarian` requires holder == panes. With one
//   open lap those are mutually exclusive, so EVERY chair_inject — the correct fan-out at dispatch
//   and the follow-up that traps a pane alike — necessarily happens while its target cannot
//   answer. At the instant of the call the two cases are the SAME LEDGER STATE. A pre-condition
//   cannot separate states that are identical.
//
//   And requiring a `--holder panes` row to PRECEDE the inject inverts `lap-row.js`'s own ring
//   gate, whose rule is "ring first, write the row second": that row needs an audited chair->pane
//   delivery since the baton last moved, which is the very call being refused. It deadlocks, and
//   it deadlocks precisely in the state it exists to catch — firing `lap-row.js`'s registered
//   falsifier ("if any seat is found genuinely stuck behind this gate with no legal move").
//
// SO THE ENFORCEMENT MOVES TO THE FIRST MOMENT THE TRAP IS DISCRIMINABLE, which is the pane's
// refused hand-back. That moment leaves a mark, and the marks below are the whole mechanism:
//
//   RUNG   a chair_inject succeeded  ->  a pane was woken
//   OWED   a call_librarian was refused by the station gate  ->  a pane finished and cannot speak
//
// A mark counts only while it is NEWER than the baton's last move — the window is the POSSESSION,
// not a clock, copied from `lap-row.js`'s ring gate so there is no second definition to drift and
// no threshold to tune. **The marks therefore clear themselves the moment the recovery row lands**,
// with no bookkeeping anywhere: the thing that fixes the state is the thing that erases the flag.
//
// THIS IS DONE-VS-NEVER-STARTED ON A NEW SURFACE. "The loop has not come back yet" and "the loop is
// never coming back" are the same silence to a waiting pane, and the old refusal told it the first
// one unconditionally — *"The loop comes back to you; do not queue, do not retry in a spin."* In the
// trap that sentence is FALSE, and A obeyed it for 29 minutes. The RUNG mark is the artifact that
// separates them, and it is written by the act itself rather than inferred by the reader.

/// The marks the loop leaves, in memory and per run, as `REFUSALS`: a forgotten one can only fail toward ALLOW, which a stalled loop needs.
static LOOP_MARKS: Mutex<Option<LoopMarks>> = Mutex::new(None);

#[derive(Default, Clone)]
pub(crate) struct LoopMarks {
    /// When the chair last successfully woke a pane, and what it addressed.
    pub(crate) rung_at: u64,
    rung_target: String,
    /// When a pane last had a hand-back refused by the station gate, and which mount.
    owed_at: u64,
    owed_by: String,
}

fn marks() -> LoopMarks {
    crate::harvest_guard::recover(LOOP_MARKS.lock()).get_or_insert_with(LoopMarks::default).clone()
}

fn mark_rung(target: &str, now: u64) {
    let mut g = crate::harvest_guard::recover(LOOP_MARKS.lock());
    let m = g.get_or_insert_with(LoopMarks::default);
    m.rung_at = now;
    m.rung_target = target.to_string();
}

fn mark_owed(who: &str, now: u64) {
    let mut g = crate::harvest_guard::recover(LOOP_MARKS.lock());
    let m = g.get_or_insert_with(LoopMarks::default);
    m.owed_at = now;
    m.owed_by = who.to_string();
}

/// D749: the first row of the app's retake, written to `ledger` BEFORE the chair's dispatch goes on. Err is the refusal the
/// chair is given: the row could not be written, so nothing is delivered (fail closed) and the hand command is named.
fn write_retake(ledger: &std::path::Path, lap: &str, from: Option<&str>, at: u64) -> Result<(), String> {
    crate::graph::append_row(ledger, &crate::lap_holders::retake_row(lap, from, at)).map_err(|e| format!(
        "refused: OUT OF TURN on lap {lap}, and the app could not write its retake row ({e}); nothing was delivered. Retake by hand: node consonance/tools/lap-row.js --stage {lap} working --holder chair --by chair"
    ))
}

/// D749: the second row of the pair, once the dispatch went out: the lap goes back to the station it was taken from. The
/// delivery already happened, so a failed write is not a refusal: it is said in the chair's own result, with the hand command.
/// `retaken` None (no retake, or a lap whose row named no holder) writes nothing and returns `out` as it was.
fn hand_back_after_ring(ledger: &std::path::Path, out: String, retaken: Option<(String, String)>, at: u64) -> String {
    let Some((l, from)) = retaken else { return out };
    match crate::graph::append_row(ledger, &crate::lap_holders::return_row(&l, &from, at)) {
        Ok(()) => out,
        Err(e) => format!("{out}\n\nWARNING: lap {l} could not be handed back to {from} ({e}); the baton is still the chair's. By hand: node consonance/tools/lap-row.js --stage {l} working --holder {from} --by chair"),
    }
}

/// PURE. Does a mark still stand, or has the baton moved past it?
///
/// `baton_at` is the `at` of the newest chain row across all OPEN laps — the moment the baton last
/// moved anywhere — which is what `chain_state()` already returns. NONE means no open lap, and
/// **no open lap means nothing is gated**, the same cut `station_allows` makes and for the same
/// reason: freestyle is not the loop.
///
/// A mark of 0 is "never happened" and is not a very old mark. That distinction is the whole point
/// of this file today, so it is written as its own arm rather than left to arithmetic.
fn mark_stands(baton_at: Option<u64>, mark_at: u64) -> bool {
    if mark_at == 0 {
        return false;
    }
    match baton_at {
        Some(b) => mark_at >= b,
        None => false,
    }
}

/// The rows the app writes itself around a chair dispatch on a lap another station holds.
#[derive(Clone, Copy, PartialEq)]
enum AppRow {
    Retake,
    Return,
}

/// PURE. Which of the app's own rows this is, by rebuilding it with the function that writes it; None for every other row.
fn app_row(r: &serde_json::Value) -> Option<AppRow> {
    let s = |k: &str| r.get(k).and_then(|v| v.as_str());
    let (lap, holder, note, at) = (s("lap")?, s("holder")?, s("note")?, r.get("at")?.as_u64()?);
    if *r == crate::lap_holders::return_row(lap, holder, at) {
        return Some(AppRow::Return);
    }
    let from = note.rsplit("held by ").next()?;
    (*r == crate::lap_holders::retake_row(lap, Some(from), at)).then_some(AppRow::Retake)
}

/// PURE. When the baton last moved, as the marks read it. `head` is `chain_state()`'s `at`. The app's retake and return rows leave
/// the lap where it was, so when the head row is one of them the answer is the newest other row of the open laps: a dispatch then
/// settles no debt and hides no ring. `hold_counts`: while a retake still waits for its return row, the loop IS about to come back,
/// and the text for a refused ring reads that retake as the move it is.
fn baton_moved_at(rows: &[serde_json::Value], head: u64, hold_counts: bool) -> u64 {
    let s = |r: &serde_json::Value, k: &str| r.get(k).and_then(|v| v.as_str()).unwrap_or("").to_string();
    let at = |r: &serde_json::Value| r.get("at").and_then(|v| v.as_u64()).unwrap_or(0);
    let moves: Vec<&serde_json::Value> = rows.iter().filter(|r| s(r, "stage") == "chain" && !s(r, "lap").is_empty() && !crate::lap_holders::is_event_row(r)).collect();
    let mut newest: HashMap<String, &serde_json::Value> = HashMap::new();
    for r in &moves {
        let slot = newest.entry(s(r, "lap")).or_insert(r);
        if at(r) >= at(slot) {
            *slot = r;
        }
    }
    newest.retain(|_, r| s(r, "chain") != "filed");
    let is_move = |r: &serde_json::Value| match app_row(r) {
        None => true,
        Some(kind) => hold_counts && kind == AppRow::Retake,
    };
    if newest.values().any(|r| at(r) == head && is_move(r)) {
        return head;
    }
    moves.iter().filter(|r| newest.contains_key(&s(r, "lap")) && app_row(r).is_none()).map(|r| at(r)).max().unwrap_or(head)
}

/// `baton_moved_at` on this machine's ledger; None when no lap is open.
fn baton_for_marks(hold_counts: bool) -> Option<u64> {
    let head = crate::chain_state().at?;
    let text = std::fs::read_to_string(crate::data_dir().join("lap.jsonl")).unwrap_or_default();
    let rows: Vec<serde_json::Value> = text.lines().filter_map(|l| serde_json::from_str(l).ok()).collect();
    Some(baton_moved_at(&rows, head, hold_counts))
}

/// The recovery, spelled out. Both refusals below print a command, because a refusal that does not
/// name its recovery just moves the stall one step earlier — the rule this whole packet is about.
fn move_baton_cmd(lap: &str, by: &str) -> String {
    format!("node consonance/tools/lap-row.js --stage {lap} working --holder panes --by {by}")
}

/// PURE. The chair's refusal when a hand-back is owed and undeliverable. `None` when no debt
/// stands, which is every ordinary inject including the whole fan-out at dispatch.
fn owed_refusal_text(
    baton_at: Option<u64>,
    m: &LoopMarks,
    lap: &str,
    holders: &[String],
    also_open: usize,
) -> Option<String> {
    if !mark_stands(baton_at, m.owed_at) {
        return None;
    }
    // WHERE THE BATON IS, READ RATHER THAN ASSERTED (L065 D2). This said "because the baton is at the chair", which
    // was true of the state L050 was written in and was never checked — the function had no holder to check. On
    // 2026-09-20 the holder was the LIBRARIAN when a pane's hand-back was refused, and a refusal that mis-states the
    // state it is diagnosing is the same class of defect as one that prints no recovery at all.
    let where_it_is = if holders.is_empty() {
        "no open lap names a holder".to_string()
    } else {
        holders.join(", ")
    };
    // L040's defect in the one place its fix was not applied: this lap id is the NEWEST open lap, which with several
    // laps open may be one the chair never rang on — and `--by chair` on that lap is refused by lap-row's ring gate.
    let which_lap = if also_open > 0 {
        format!(
            "\n{also_open} other lap(s) are open, and {lap} is the NEWEST row's lap, not necessarily the one you \
             rang on — move the lap you rang on, or that row's own ring gate will refuse it."
        )
    } else {
        String::new()
    };
    Some(format!(
        "refused: A HAND-BACK IS OWED AND CANNOT BE DELIVERED — {who} finished work and its \
         call_librarian was refused OUT OF TURN, because call_librarian requires the PANES to hold the baton and no \
         open lap is held by them (the baton is at: {where_it_is}). Nothing more renders into a room where the last \
         seat you woke cannot answer. Move the baton, then re-send:\n  {cmd}\n  or the pane takes it:  {pane_cmd}\n\
         The second is a RETAKE — `--by` equal to `--holder` — which lap-row.js allows with no ring, so it lands even \
         when the first is refused for want of one. The ring the first row's gate wants is the inject you already \
         sent.{which_lap}\nThis refusal clears itself when a row lands, because the mark is only read against the \
         baton's last move — including a row that does NOT open the panes. (Posted to the board.)",
        who = if m.owed_by.is_empty() { "a pane" } else { m.owed_by.as_str() },
        cmd = move_baton_cmd(lap, "chair"),
        pane_cmd = move_baton_cmd(lap, "panes"),
    ))
}

/// PURE (L368). Does the debt gate read this dispatch? Not when the lap it serves is open and held by `fanout`; when the dispatch
/// names no open lap, not when the newest open row's holder is `fanout`. Every other case reads it as before.
fn debt_gate_applies(served: Option<&crate::lap_holders::LapState>, newest_holder: Option<&str>) -> bool {
    match served {
        Some(crate::lap_holders::LapState::Open(Some(h))) => h != "fanout",
        _ => newest_holder != Some("fanout"),
    }
}

/// PURE. Which silence a refused hand-back is in. See `out_of_turn_handback_message` for the why.
fn handback_refusal_text(baton_at: Option<u64>, m: &LoopMarks, lap: &str) -> String {
    let base = "refused: OUT OF TURN — a lap is open and the panes are not the holder (the attempt \
                was posted to the board).";
    if !mark_stands(baton_at, m.rung_at) {
        return format!("{base} The loop comes back to you; do not queue, do not retry in a spin.");
    }
    format!(
        "{base}\n\nTHIS IS THE RETURN-LEG TRAP, NOT AN ORDINARY WAIT. The chair woke a pane \
         ({target}) since the baton last moved and no row has moved it to panes, so THE LOOP IS \
         NOT COMING BACK ON ITS OWN and waiting will not end. Do not spin. Two ways out, either of \
         which makes your next call land:\n\
         \n  the chair moves it:  {chair_cmd}\
         \n  or you take it:      {pane_cmd}\n\n\
         The second is always legal — `--by` equal to `--holder` is a RETAKE, which lap-row.js \
         allows with no ring — and it is the move the station guard's own no-wedge argument has \
         always rested on. Write your hand-back to its file first; then move the baton, then call \
         again.",
        target = if m.rung_target.is_empty() { "unnamed" } else { m.rung_target.as_str() },
        chair_cmd = move_baton_cmd(lap, "chair"),
        pane_cmd = move_baton_cmd(lap, "panes"),
    )
}

/// PURE. A refused ring's text, by who rang. Nothing rings Harmonia when the turn comes back, so where a pane is told to wait she is
/// given the move; not while the app holds the lap for a dispatch (`held`), which it gives back within seconds.
pub(crate) fn refusal_for(seat: &str, baton_at: Option<u64>, held: bool, m: &LoopMarks, lap: &str) -> String {
    if seat != HARMONIA_MOUNT || held || mark_stands(baton_at, m.rung_at) {
        return handback_refusal_text(baton_at, m, lap);
    }
    format!(
        "refused: OUT OF TURN — no open lap is held by the panes, which is your station (the attempt was posted to the board). Nothing \
         rings you when that changes, so do not wait for it. Take the baton, then ring again:\n  {}\n{lap} is the newest open lap; if you \
         landed another, name that one. --by equal to --holder is a RETAKE, which lap-row.js allows with no ring.",
        move_baton_cmd(lap, "panes")
    )
}

/// One entry as `read_board` prints it. Every later line of its text is indented, whatever character breaks the line, so a line
/// that starts at column 0 with `[` is always an entry's own first line and its name is the mount's.
fn board_line(e: &BoardEntry) -> String {
    let text = e.text.replace("\r\n", "\n");
    let lines: Vec<&str> = text.split(|c: char| matches!(c, '\n' | '\r' | '\u{b}' | '\u{c}' | '\u{85}' | '\u{2028}' | '\u{2029}')).collect();
    format!("[{}] {}: {}", e.pane, e.role, lines.join("\n    "))
}

/// A committee member raising its hand. Routed to the chair's gate (Stage 7); never acts.
#[derive(Clone, serde::Serialize)]
pub struct PullRequest {
    /// The name shown on the board and in the message. `raise_pull` takes it from the connection (`shown_name`), never from what the
    /// caller typed. It is for reading: what gates is `seat`, below.
    pub from: String,
    /// THE MOUNT'S SEAT, written by the server from the connection. This is the half that can
    /// gate: a pane cannot present it, because the mount is chosen by whoever spawned the
    /// process. Empty when the pull has no mount at all (`raise_from_forming`, main.rs), which
    /// is not a seat and therefore never privileged.
    pub seat: String,
    /// A pane name; `UNADDRESSED` when the raiser named none on purpose; blank when an address
    /// was passed and came through empty (lost). The last two must never collapse into one.
    pub target: String,
    pub kind: String,
    pub intensity: f64,
    pub why: String,
}

/// The target of a pull addressed to NO pane on purpose: `raise_from_forming` (main.rs), where
/// the gate card is the delivery, and `raise_pull` with `target` omitted. Named so it cannot
/// share a footprint with a blank target, which is an address that was lost. Parenthesised so
/// no pane name or id can resolve to it.
pub const UNADDRESSED: &str = "(unaddressed)";

/// The seat this target names, when it is one no raised hand is delivered into (`pull_role_allowed`).
fn seat_no_hand_reaches(target: &str) -> Option<&'static str> {
    let named = crate::seat_alias::candidates(target);
    let is = |words: &[&str], sid: &str| named.iter().any(|n| words.contains(&n.as_str())) || target.trim().eq_ignore_ascii_case(sid);
    if is(&["LIB"], crate::LIBRARIAN_SID) {
        Some("the librarian")
    } else if is(&["HARMONIA", "HAR"], crate::HARMONIA_SID) {
        Some("Harmonia")
    } else if is(&["THIRD PLACE", "THE THIRD PLACE"], crate::THIRD_PLACE_SID) {
        Some("the Third Place")
    } else {
        None
    }
}

/// `raise_pull`'s boundary: an omitted target is UNADDRESSED, and a passed one is kept as passed
/// (blank included, so `deliver_pull` can still tell a lost address apart).
pub fn target_or_unaddressed(target: Option<String>) -> String {
    target.unwrap_or_else(|| UNADDRESSED.to_string())
}

/// What a caller is told when the actuator gave no reply in time. The command may still be waiting, running, or done, so this
/// must never read as "it did not go".
const CHAIR_NO_REPLY: &str = "chair actuator did not reply within 15s. This does not say the call failed: it may still run, or have run, \
     so its message may have gone in. Read the board before sending it again.";

/// Stage 9: a chair verb crossing from the Control plane to the Actuator (main.rs). This
/// module only composes commands and awaits replies over a oneshot — it never holds the PTY
/// writer itself (arch_test enforces that, same as the pull queue). Dual mode by construction:
/// these verbs are ADDITIVE — the human chair's UI (gate cards, Approve/Deny, typing into
/// panes) is untouched and keeps working alongside them.
pub enum ChairCmd {
    /// deliver a chair-composed prompt into a committee pane (acting — audited)
    Inject { target: String, text: String, reply: tokio::sync::oneshot::Sender<String> },
    /// decide a pending gate card, the same act as the UI's Approve/Deny (acting — audited)
    Decide { id: String, approve: bool, reply: tokio::sync::oneshot::Sender<String> },
    /// read a pane's captured screen (sensor — no side effect, not audited)
    Scrollback { target: String, reply: tokio::sync::oneshot::Sender<String> },
    /// panes, gate mode, pending cards, cost — one structured snapshot (sensor)
    Status { reply: tokio::sync::oneshot::Sender<String> },
    /// the LIBRARIAN speaking into the Main orchestrator (acting — audited). No target field:
    /// this verb can address exactly one seat, so "narrow" is a property of the type rather
    /// than a rule someone can relax later.
    CallChair { text: String, reply: tokio::sync::oneshot::Sender<String> },
    /// a COMMITTEE PANE speaking into the librarian (acting — audited). Row 2 of the address
    /// table in main.rs. `from` is the mount letter, carried so the system can write the
    /// provenance label; the destination is looked up from the table, never carried here.
    CallLibrarian { from: Option<String>, text: String, reply: tokio::sync::oneshot::Sender<String> },
    /// L307 (O), his workchain (2026-12-06 06:49): a COMMITTEE PANE speaking into the Main orchestrator, through `call_chair`. Row 4
    /// of the address table. `from` is the mount letter, for the provenance label; the destination is the table's, never carried.
    PaneCallChair { from: Option<String>, text: String, reply: tokio::sync::oneshot::Sender<String> },
    /// L370 piece 2 (O): a COMMITTEE PANE handing on a finished graph node (`graph::hand_on_exec`). The destination is the REGISTERED
    /// GRAPH's, never carried here and never the ADDRESS_TABLE's (C's amendment (b)); `from` is the mount letter, `handback` the path.
    HandOn { from: Option<String>, handback: String, reply: tokio::sync::oneshot::Sender<String> },
    /// L383 (O): ROOT DELIVERY, sent by `register_graph` once a registration succeeded (`graph::deliver_roots_exec`). The app delivers
    /// each ROOT node's packet of the lap's newest registered graph through hand_on's own doors, once per (lap, node, digest).
    RootDeliver { lap: String, reply: tokio::sync::oneshot::Sender<String> },
    /// L391 4b (O): a seat's own visit to the Third Place (`visit_third_place`). `from` is the mount, for the seat; the destination is
    /// the verb's own, the Third Place's letters book, never carried here.
    VisitThirdPlace { from: Option<String>, line: String, reply: tokio::sync::oneshot::Sender<String> },
    /// L397 (B): the LIBRARIAN's update to a builder pane (`send_to_pane`): a pointer to a file, to a pane the live registered graph gave
    /// a packet it still holds. The pane is named; the executor (main.rs `librarian_send_to_pane_exec`) refuses any other.
    /// `change`: the file replaces lines of that packet, and goes in as a newer order.
    SendToPane { pane: String, path: String, change: bool, reply: tokio::sync::oneshot::Sender<String> },
}

#[derive(Clone)]
pub struct ConsonanceMcp {
    board: Arc<Mutex<VecDeque<BoardEntry>>>,
    pulls: tokio::sync::mpsc::UnboundedSender<PullRequest>,
    chair: tokio::sync::mpsc::UnboundedSender<ChairCmd>,
    chair_token: String,
    /// WHO IS CALLING, established by the connection rather than claimed in the payload.
    ///
    /// Until 2026-07-28 there was no answer to this. Every pane connected to one shared URL and
    /// identified itself with an OPTIONAL, self-reported `tag` on each post; absent it, the
    /// board recorded "mcp". So the board could neither attribute a post nor address one, and
    /// any pane could post as any other or as nobody.
    ///
    /// That is the same structural gap the laptop side found in git on the same day — a shared
    /// checkout has no per-actor boundary, so nothing can attribute a commit and nothing can
    /// withhold one. Two layers, one fact: this system had no per-actor identity anywhere.
    ///
    /// The fix is the connection: the app knows `pane_id` when it spawns a pane, so each pane
    /// gets its own mount point and its own service instance carrying that identity. `None` is
    /// the legacy unmounted route, kept so an older pane keeps working — its posts are stamped
    /// `unattributed`, which makes the remaining gap COUNTABLE instead of silent.
    ///
    /// HONEST LIMIT, stated the same way the chair token states its own: this is a DISCIPLINE
    /// boundary, not a security one. A pane could read a sibling's config file and post through
    /// its mount. What enforces the methodology is that every post is attributed and the whole
    /// committee reads the board.
    identity: Option<String>,
    /// QUIET PHASE — panes may post, but may not read each other.
    ///
    /// The contamination this addresses is real and was measured: cycle 7 asked two panes to
    /// write their findings before reading the map, and half-worked, because asking someone to
    /// blind themselves is not blinding. The failure is at WRITING time — a pane that has
    /// already read a sibling's finding cannot un-read it, and no instruction at reading time
    /// recovers independence.
    ///
    /// Phase, not topology. Severing pane-to-pane permanently would delete the only correction
    /// this room has produced without the chair in the middle (B finding A's byte-vs-char panic
    /// and posting it to A). So the wire stays and is gated by WHEN: quiet while producing,
    /// open while reviewing. Independence and peer-catching, instead of one at the cost of the
    /// other.
    ///
    /// It could not have been built before per-pane identity, because "show a pane only its own
    /// posts" is unanswerable when anyone can claim to be anyone.
    ///
    /// NOTHING IS HIDDEN SILENTLY. A pane in quiet phase is told it is in quiet phase and told
    /// how many entries are withheld. Withholding is a boundary; withholding invisibly would
    /// install a false belief about the record, which this room forbids outright.
    quiet: Arc<std::sync::atomic::AtomicBool>,
    tool_router: ToolRouter<ConsonanceMcp>,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct PostBoardArgs {
    /// the text to post to the shared committee board
    text: String,
    /// a short tag for who is posting (optional)
    tag: Option<String>,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct ReadBoardArgs {
    /// max recent entries to return (default 20)
    limit: Option<usize>,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct HaikuReadArgs {
    /// the file to read: repo-relative (from this machine's lighthouse checkout) or absolute
    path: String,
    /// what you want from it; Haiku picks the line ranges that answer it
    question: String,
}

/// L395 reader: the bound on one `haiku_read`. The tool makes at most 4 calls (its MAX_CHUNKS) of at most 60 s each.
const HAIKU_READ_LIMIT: std::time::Duration = std::time::Duration::from_secs(300);

/// Run `consonance/tools/haiku-reader.js` from the checkout at `root` and return its stdout unchanged (the tool prints its result,
/// its refusals and its errors there). Arguments go to node as separate argv entries, never through a shell.
pub(crate) fn haiku_read_run(root: &std::path::Path, path: &str, question: &str) -> String {
    let tool = root.join("consonance").join("tools").join("haiku-reader.js");
    let tool = tool.to_string_lossy().into_owned();
    match run_bounded("node", &[tool.as_str(), "--path", path, "--question", question], Some(root), HAIKU_READ_LIMIT) {
        Ok(o) if o.stdout.trim().is_empty() => format!("haiku_read: the reader stopped with exit code {} and printed nothing. This says nothing about the file.", o.code),
        Ok(o) => o.stdout,
        Err(e) => format!("haiku_read: the reader did not run: {e}"),
    }
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct ChairInjectArgs {
    /// the chair token (read from .chair-token in the Main instance directory)
    token: String,
    /// the pane to address: a letter name (A, B, …) or a pane id / id prefix
    target: String,
    /// the prompt to deliver (the system prefixes provenance: "[chair:MAIN] …")
    text: String,
    /// P-SEAL-GATE: for a task that has an ANSWER KEY, its sealed row as "exo_memory/loop/<row>.md#<task>" —
    /// checked on origin before anything renders. "none: <reason>" when a dispatch names a sealed task's path but
    /// is not that task; the reason is posted. Omit for every ordinary dispatch.
    #[serde(default)]
    seal: Option<String>,
    /// D621: the lap this dispatch serves ("D621"). Omitted, it is read from the text: the packet's "Ledger Dnnn" line, else
    /// the first lap id in it. The station gate is checked against THAT lap: refused only if another station holds it.
    #[serde(default)]
    lap: Option<String>,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct CallChairArgs {
    /// the message to deliver (the system prefixes provenance: "[librarian:LIB] …" or "[pane:<letter>] …")
    text: String,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct CallLibrarianArgs {
    /// the hand-back to deliver — a POINTER to the file you wrote, never the finding in prose (the system prefixes provenance: "[pane:<letter>] …")
    text: String,
}

/// L397 (B): `send_to_pane`'s arguments. No text: the system writes the message, which names the file and the lap.
#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct SendToPaneArgs {
    /// the builder pane's letter (A, B, …): it must hold a packet in an open lap's registered graph, still unhanded
    pane: String,
    /// the file you wrote (research, a correction, a change): repo-relative from the lighthouse checkout, or absolute. One path, never prose
    path: String,
    /// true when the file CHANGES the piece the pane holds: it needs a `REPLACES:` line (the packet lines it replaces) and a `FILES:` line (the files the changed work touches, parted by `·`). Left out: an update, and the packet stands
    #[serde(default)]
    change: bool,
}

/// L391 4b (O): `visit_third_place`'s one argument.
#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct VisitThirdPlaceArgs {
    /// one or two lines, not about work, under 400 characters: no file, lap, sha, command or word of what was taken up
    line: String,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct HandOnArgs {
    /// the path of the hand-back you wrote for your graph node (repo-relative, e.g. exo_memory/handback/<name>.md); the registered graph
    /// names the node by it, and picks the next step — you name nothing else
    handback: String,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct ChairDecideArgs {
    /// the chair token (read from .chair-token in the Main instance directory)
    token: String,
    /// the pending gate-card id (from chair_status or the board's gate-card lines)
    id: String,
    /// true = approve and deliver the pull; false = deny it
    approve: bool,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct ChairScrollbackArgs {
    /// the chair token (read from .chair-token in the Main instance directory)
    token: String,
    /// the pane to read: a letter name (A, B, …) or a pane id / id prefix
    target: String,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct ChairPhaseArgs {
    /// the chair token (read from .chair-token in the Main instance directory)
    token: String,
    /// "quiet" — panes post but cannot read each other; "open" — the board is shared again
    mode: String,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct ChairStatusArgs {
    /// the chair token (read from .chair-token in the Main instance directory)
    token: String,
}

/// L370 piece 1: `register_graph`'s one argument besides the token.
#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct RegisterGraphArgs {
    /// the chair token (read from .chair-token in the Main instance directory)
    token: String,
    /// the graph file, repo-relative: exo_memory/loop/graph_<lap>.json
    path: String,
    /// D738: true to EXTEND the lap's running graph (add nodes, and edges into them) and carry its green forward; false or absent
    /// registers the file afresh, as before
    #[serde(default)]
    extend: bool,
}

#[derive(serde::Deserialize, schemars::JsonSchema)]
pub struct RaisePullArgs {
    /// who you want to engage, if any. Case-insensitive. No raised hand reaches the
    /// librarian, Harmonia or the Third Place. Name one of: a committee letter
    /// (A, B, C…), a raw pane id, or M (the orchestrator, also "Main").
    target: Option<String>,
    /// the kind of pull: "novel" | "wrong" | "interesting"
    kind: Option<String>,
    /// how strongly you feel the pull, 0.0–1.0
    intensity: Option<f64>,
    /// why — the reason you are raising your hand
    why: String,
    /// ignored: the name shown is your connection's. Accepted so that a caller that still passes it is not refused
    from: Option<String>,
}

#[tool_router]
impl ConsonanceMcp {
    fn new(
        board: Arc<Mutex<VecDeque<BoardEntry>>>,
        pulls: tokio::sync::mpsc::UnboundedSender<PullRequest>,
        chair: tokio::sync::mpsc::UnboundedSender<ChairCmd>,
        chair_token: String,
        identity: Option<String>,
        quiet: Arc<std::sync::atomic::AtomicBool>,
    ) -> Self {
        let mut tool_router = Self::tool_router();
        // D476 part 2: THE WHOLE MEMBRANE. The Third Place's server carries the return leg and nothing else: no read_board (the room
        // reaching in), no post_board, no raise_pull (a hand raised at a pane), no chair verb, no call_chair.
        if identity.as_deref() == Some(THIRD_PLACE_MOUNT) {
            for name in tool_router.list_all().into_iter().map(|t| t.name.to_string()).filter(|n| n != "call_librarian").collect::<Vec<_>>() {
                tool_router.remove_route(&name);
            }
        }
        Self { board, pulls, chair, chair_token, identity, quiet, tool_router }
    }

    /// Gate a chair verb. The token is written only into the Main instance's directory, so in
    /// practice only the Main thread presents it. Honest limit: this is a DISCIPLINE boundary,
    /// not a security one — any local process with file access could read that file. What
    /// actually enforces the methodology is the AUDIT: every acting verb and every refused
    /// attempt lands on the board, where the whole committee and the human read it.
    fn auth_chair(&self, token: &str, verb: &str) -> bool {
        let ok = !self.chair_token.is_empty() && token == self.chair_token;
        if !ok {
            // Around's find #3 (2026-07-27): refusal spam must not evict real acts from the
            // bounded live ring — board.jsonl keeps every posted line, but the ring is what gets
            // READ. Throttle to one refusal line per verb per minute, carrying the count of
            // repeats it absorbed, so the information survives without the eviction pressure.
            // Deliberate trade (named by Around's re-review): the absorbed lines never reach
            // board.jsonl either — the flood's SIZE is kept, its individual timestamps are not.
            // "There was a flood" is the actionable fact; per-attempt times were judged not worth
            // letting an attacker write unbounded lines into the durable trail.
            if let Some(absorbed) = refusal_should_post(verb, now_ms()) {
                let text = if absorbed > 0 {
                    format!("{verb} REFUSED — bad or missing chair token (+{absorbed} more refusals absorbed this past minute)")
                } else {
                    format!("{verb} REFUSED — bad or missing chair token")
                };
                board_push(&self.board, BoardEntry {
                    pane: "chair".to_string(),
                    role: "committee".to_string(),
                    text,
                    ts: now_ms(),
            ts_source: crate::TsSource::Push,
                });
            }
        }
        ok
    }

    /// The seat this connection belongs to, derived from the mount rather than claimed.
    ///
    /// Every board entry used to be stamped `role: "committee"` regardless of who posted it, so
    /// no seat was distinguishable BY ROLE on the read path (pane E, 2026-08-24). The letter is
    /// resolved against the same registry that CHOSE the mount, so the two cannot drift.
    fn seat(&self) -> String {
        match &self.identity {
            Some(m) if m == THIRD_PLACE_MOUNT => "third_place".to_string(),
            Some(m) if m == HARMONIA_MOUNT => "harmonia".to_string(),
            Some(l) => crate::seat_role_for_letter(l).to_string(),
            None => "committee".to_string(),
        }
    }

    /// The name of the seat on this connection, for a line a person or a pane reads: a pane's letter, or a fixed seat's own name.
    fn shown_name(&self) -> String {
        match (&self.identity, self.seat()) {
            (None, _) => "unattributed".to_string(),
            (Some(letter), role) if role == "committee" || role == "human" => letter.clone(),
            (Some(_), role) => role,
        }
    }

    /// Gate the librarian's one acting verb on the MOUNT.
    ///
    /// Same honest limit as `auth_chair`: a DISCIPLINE boundary, not a security one. It is
    /// stronger than the token in one respect that matters here — a token can be copied into
    /// another seat's directory, whereas the mount is chosen by whoever spawned the process and
    /// cannot be restated by the caller. What actually enforces it is the same audit.
    fn auth_librarian(&self, verb: &str) -> bool {
        let ok = self.seat() == "librarian";
        if !ok {
            if let Some(absorbed) = refusal_should_post(verb, now_ms()) {
                let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
                let text = if absorbed > 0 {
                    format!("{verb} REFUSED — mount {who} is not the librarian (+{absorbed} more absorbed this past minute)")
                } else {
                    format!("{verb} REFUSED — mount {who} is not the librarian")
                };
                board_push(&self.board, BoardEntry {
                    pane: "chair".to_string(),
                    role: "committee".to_string(),
                    text,
                    ts: now_ms(),
                    ts_source: crate::TsSource::Push,
                });
            }
        }
        ok
    }

    /// Send a chair command to the actuator and await its reply. The timeout keeps a dead
    /// consumer thread from hanging a chair tool call forever.
    async fn send_chair(&self, cmd: ChairCmd, rx: tokio::sync::oneshot::Receiver<String>) -> String {
        if self.chair.send(cmd).is_err() {
            return "chair actuator channel is down".to_string();
        }
        match tokio::time::timeout(std::time::Duration::from_secs(15), rx).await {
            Ok(Ok(s)) => s,
            _ => CHAIR_NO_REPLY.to_string(),
        }
    }

    #[tool(description = "CHAIR VERB (token-gated, Main orchestrator only): deliver a prompt into a COMMITTEE pane. Refuses human-driven panes and the chair's own pane; every use and every refusal is audited to the board. Committee members: this is not your tool — use raise_pull.")]
    async fn chair_inject(
        &self,
        Parameters(ChairInjectArgs { token, target, text, seal, lap }): Parameters<ChairInjectArgs>,
    ) -> Result<CallToolResult, McpError> {
        if !self.auth_chair(&token, "chair_inject") {
            return Ok(CallToolResult::success(vec![Content::text("refused: bad chair token (the attempt was posted to the board)")]));
        }
        // D621: the gate reads the lap this dispatch serves, so a dispatch for one lap is not refused because the panes hold another
        // D621 bounce: an explicit `lap` is NAMED; a lap read from the packet carries how it was found (lap_holders::LapSource)
        let lap = lap
            .filter(|l| !l.trim().is_empty())
            .map(|l| (l, crate::lap_holders::LapSource::Named))
            .or_else(|| crate::lap_holders::lap_of_text(&text));
        // D749: the chair's own dispatch on an OPEN lap another station holds retakes that lap's baton (the row the chair wrote by
        // hand after all 11 of a month's refusals) and delivers. Every other refusal is auth_station_for's, unchanged, board line too.
        let lap_arg = lap.as_ref().map(|(l, s)| (l.as_str(), *s));
        let lap_now = lap_arg.and_then(|(l, src)| crate::chain_lap_state(l).map(|st| (l, st, src)));
        // Read before any retake, so the refusal names the station that really holds the baton; asked at the debt gate below.
        let owed = self.owed_handback_refusal();
        let mut retaken: Option<(String, String)> = None;
        let mut retake_line: Option<String> = None;
        match crate::lap_holders::chair_dispatch(crate::chain_state().open, &crate::chain_holders(), lap_now.as_ref().map(|(l, st, src)| (*l, st, *src))) {
            crate::lap_holders::ChairDispatch::Deliver => {}
            crate::lap_holders::ChairDispatch::Retake { lap: l, from } => {
                if let Err(refusal) = write_retake(&crate::data_dir().join("lap.jsonl"), &l, from.as_deref(), now_ms()) {
                    return Ok(CallToolResult::success(vec![Content::text(refusal)]));
                }
                // D749 pass 3: the board line waits for the delivery; a gate below may still refuse, and then the lap is handed back.
                retake_line = Some(format!("chair_inject -> {target}: lap {l} was held by {}; the app retook its baton for the chair", from.as_deref().unwrap_or("nobody")));
                retaken = from.map(|f| (l, f));
            }
            crate::lap_holders::ChairDispatch::Refuse => {
                if !self.auth_station_for("chair_inject", lap.as_ref().map(|(l, s)| (l.as_str(), *s))) {
                    return Ok(CallToolResult::success(vec![Content::text(
                        "refused: OUT OF TURN — a lap is open and the chair is not the holder (the attempt was posted to the board). Nothing renders into a working pane; wait for the loop, or move the baton with lap-row.js if it is stuck.",
                    )]));
                }
            }
        }
        // THE DEBT GATE (L050). Deliberately AFTER the station gate and narrower than it: nothing
        // more renders into a room where somebody who already finished cannot speak. It fires only
        // on the state the station table makes discriminable — a hand-back refused since the baton
        // last moved — and never on the first inject of a possession, which is provably identical
        // to a correct fan-out. It cannot wedge the loop: the chair holds the baton here, and the
        // ring the row-gate wants is the inject that created the debt, so the printed row is legal
        // the moment it is read.
        // L368: NOT UNDER `fanout`. A fanned-out lap is held by the chair and the panes at once, so no hand-back on it is owed and
        // undeliverable, and an early finisher on it must not freeze the chair's remaining dispatches (`debt_gate_applies`).
        let served = lap.as_ref().and_then(|(l, _)| crate::chain_lap_state(l));
        if debt_gate_applies(served.as_ref(), crate::chain_state().holder.as_deref()) {
            if let Some(msg) = owed {
                // D749 pass 3: every refusal after a retake hands the lap back first, so a refused dispatch moves no baton.
                return Ok(CallToolResult::success(vec![Content::text(hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), msg, retaken, now_ms()))]));
            }
        }
        // THE SEAL GATE (P-SEAL-GATE, D068). After the station and debt gates and narrower than both, on the debt
        // gate's own precedent: it fires only on a dispatch that declares a key or names a sealed task's path. Off
        // the async thread, because a declared seal fetches from origin. See `seal_gate`.
        let (seal_decl, seal_text, seal_repo) = (seal.clone(), text.clone(), crate::repo_root());
        let verdict = tokio::task::spawn_blocking(move || seal_gate_at(seal_decl.as_deref(), &seal_text, seal_repo.as_deref()))
            .await
            .unwrap_or_else(|e| {
                SealVerdict::Refuse(format!(
                    "refused: THE SEAL GATE COULD NOT RUN ({e}) — the dispatch was not sent. This is NOT a turn problem. Recovery: re-send; if it repeats, the gate itself is broken."
                ))
            });
        match verdict {
            SealVerdict::Refuse(msg) => {
                self.seal_audit(format!("chair_inject -> {target} REFUSED BY THE SEAL GATE: {}", msg.lines().next().unwrap_or("")));
                return Ok(CallToolResult::success(vec![Content::text(hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), msg, retaken, now_ms()))]));
            }
            SealVerdict::Allow(Some(line)) => self.seal_audit(format!("chair_inject -> {target}: {line}")),
            SealVerdict::Allow(None) => {}
        }
        // THE NEXT-TRAILER GATE (D069). LAST, after the seal gate: a keyed dispatch fails on its seal before its
        // formatting, and a trailer refusal only ever fires on a dispatch that would otherwise have been sent. The
        // refusal hands the message back whole (`trailer::refusal_text`). See `trailer_gate`.
        let (text, note) = match trailer_gate(crate::trailer::Verb::ChairInject, &format!("chair_inject -> {target}"), &text) {
            TrailerDecision::Deliver { text, audit, note } => {
                if let Some(line) = audit {
                    self.trailer_audit(line);
                }
                (text, note)
            }
            TrailerDecision::Refuse { reply, audit } => {
                self.trailer_audit(audit);
                return Ok(CallToolResult::success(vec![Content::text(hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), reply, retaken, now_ms()))]));
            }
        };
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self.send_chair(ChairCmd::Inject { target: target.clone(), text, reply: tx }, rx).await;
        // The RUNG mark: written by the act, so a waiting pane can be told which silence it is in.
        // Stamped whatever the actuator reported, because a delivery that FAILED still means the
        // chair believes it woke someone, and the refusal it produces downstream is the same one.
        mark_rung(&target, now_ms());
        // D749 pass 3: the retake's board line, once the dispatch has gone out, with what became of it.
        if let Some(line) = retake_line {
            let became: String = out.lines().next().unwrap_or("").chars().take(200).collect();
            let text = format!("{line}; the dispatch: {became}");
            board_push(&self.board, BoardEntry {
                pane: "chair".to_string(),
                role: "committee".to_string(),
                text,
                ts: now_ms(),
                ts_source: crate::TsSource::Push,
            });
        }
        // D749: the second row of the chair's hand pair, once the dispatch went out: the lap goes back to the station it was taken from.
        // A failed write is said in the chair's own result, with the row to write by hand; the delivery already happened.
        let out = hand_back_after_ring(&crate::data_dir().join("lap.jsonl"), out, retaken, now_ms());
        Ok(CallToolResult::success(vec![Content::text(with_sender_note(out, note))]))
    }

    /// Is a hand-back owed that the loop's own rules forbid delivering? Returns the refusal, with
    /// its recovery, or None.
    ///
    /// The two facts are read from different places on purpose: the MARK is this process's memory
    /// of a refusal it issued, and the BATON is the ledger any seat can read and edit. Neither can
    /// silently outlive the other — the ledger clears the mark, and only the ledger can.
    ///
    /// Nothing is owed while the panes can ring: a ring refused during the app's own hold of their lap finds it open again seconds
    /// later, and the return row that opened it is not a move that clears marks (`baton_moved_at`).
    fn owed_handback_refusal(&self) -> Option<String> {
        let (st, holders) = (crate::chain_state(), crate::chain_holders());
        if Self::station_allows("call_librarian", st.open, &holders) {
            return None;
        }
        owed_refusal_text(baton_for_marks(false), &marks(), st.lap.as_deref().unwrap_or("<lap>"), &holders, st.also_open)
    }

    /// The seal gate's board line: refusals AND verified seals, because a trail that carries only refusals cannot
    /// say which keyed dispatches the gate let through, or on what evidence.
    fn seal_audit(&self, text: String) {
        board_push(&self.board, BoardEntry {
            pane: "chair".to_string(),
            role: "committee".to_string(),
            text,
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        });
    }

    /// The NEXT-trailer gate's board line, for a refusal AND for a hand-back delivered with a warning — a warning that
    /// reaches only the receiver's pane is a warning the room cannot count (D069). Its own pane name, because the
    /// line may be about any seat's message, not the chair's.
    /// The digest gate's own board line, on its own pane name so a reader can count what the ring hashed, what it
    /// could not, and what it refused, without reading them out of the trailer gate's rows.
    fn digest_audit(&self, text: String) {
        board_push(&self.board, BoardEntry {
            pane: "digest-gate".to_string(),
            role: "committee".to_string(),
            text,
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        });
    }

    /// The map gate's own board line (D586), on its own pane name for the digest gate's reason: what it checked, warned, skipped
    /// and refused can be counted without reading them out of the other gates' rows.
    fn map_audit(&self, text: String) {
        board_push(&self.board, BoardEntry {
            pane: "map-gate".to_string(),
            role: "committee".to_string(),
            text,
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        });
    }

    /// L370: register_graph's board line, on its own pane name, for a registration and a refusal alike. A reason that names the private
    /// folder is not echoed (D476's rule for the board). Returns what the chair is told.
    fn graph_audit(&self, out: Result<String, String>) -> String {
        let (board, reply) = match out {
            Ok(line) => (line.clone(), line),
            Err(why) if points_into_private(&why) => ("register_graph REFUSED (its reason names the private folder, not echoed)".to_string(), format!("refused: {why}")),
            Err(why) => (format!("register_graph REFUSED: {why}"), format!("refused: {why}")),
        };
        board_push(&self.board, BoardEntry {
            pane: "graph".to_string(),
            role: "committee".to_string(),
            text: board,
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        });
        reply
    }

    fn trailer_audit(&self, text: String) {
        board_push(&self.board, BoardEntry {
            pane: "trailer-gate".to_string(),
            role: "committee".to_string(),
            text,
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        });
    }

    #[tool(description = "RING THE CHAIR (mount-gated: the librarian seat only): deliver a message into the MAIN ORCHESTRATOR's pane — the one seat this verb can reach. There is no target argument: it addresses Main or nothing. The librarian uses it to hand back a finished map or plan, which is how a lap opens: send a POINTER to the file you wrote, never the finding in prose. A committee pane does not ring the chair: use hand_on, and your lap's graph carries your hand-back (a red edge reaches the chair by the graph's own door). A committee pane calling this is refused, and told so. Every use and every refusal is audited to the board, and the system marks the message \"[librarian:LIB]\" from your mount, so the orchestrator is never unsure who is speaking.")]
    async fn call_chair(
        &self,
        Parameters(CallChairArgs { text }): Parameters<CallChairArgs>,
    ) -> Result<CallToolResult, McpError> {
        // L307 (O), his workchain (2026-12-06 06:49): two holders. The librarian by its mount gate, as before; any other seat only by
        // its address row (row 4, committee -> call_chair), so the Third Place, the chair and a human-driven pane are refused there.
        let pane = self.seat() != "librarian";
        if pane {
            if !self.auth_address("call_chair") {
                // L383 (O): a committee pane's row is out; it is told its one way back, and its pointer is kept on the board.
                if self.seat() == "committee" {
                    return Ok(self.refuse_withdrawn_ring("call_chair", &text));
                }
                return Ok(CallToolResult::success(vec![Content::text(
                    "refused: no address row from this mount's seat to the chair (the attempt was posted to the board)",
                )]));
            }
        } else if !self.auth_librarian("call_chair") {
            return Ok(CallToolResult::success(vec![Content::text(
                "refused: this verb belongs to the librarian seat (the attempt was posted to the board)",
            )]));
        }
        // NO STATION GATE — exempt 2026-09-06, see `required_station`. The rule it enforced
        // ("nothing renders into a working seat") is held by the inbox on this verb's own
        // actuator path (`librarian_call_exec` -> `gate_or_queue`), which HOLDS instead of
        // refusing. Deleting the call rather than leaving it inert is deliberate: a guard that
        // is called and cannot change the answer reads as present from every angle except a
        // careful one.
        // THE NEXT-TRAILER GATE (D069): refused, because the librarian reads this reply in the same turn and the
        // refusal carries its message back whole — a re-send, never a loss. See `trailer::policy`.
        // A pane's ring is a hand-back: it takes call_librarian's trailer rule (warned, never refused, so the pointer is never lost).
        // The librarian's keeps its own gate, refused and returned whole, exactly as before.
        let (text, note) = if pane {
            let label = format!("call_chair from {}", self.identity.clone().unwrap_or_else(|| "a pane".to_string()));
            match trailer_gate(crate::trailer::Verb::CallLibrarian, &label, &text) {
                TrailerDecision::Deliver { text, audit, note } => {
                    if let Some(line) = audit {
                        self.trailer_audit(line);
                    }
                    (text, note)
                }
                TrailerDecision::Refuse { audit, .. } => {
                    self.trailer_audit(audit);
                    (text, None)
                }
            }
        } else {
            match trailer_gate(crate::trailer::Verb::CallChair, "call_chair", &text) {
                TrailerDecision::Deliver { text, audit, note } => {
                    if let Some(line) = audit {
                        self.trailer_audit(line);
                    }
                    (text, note)
                }
                TrailerDecision::Refuse { reply, audit } => {
                    self.trailer_audit(audit);
                    return Ok(CallToolResult::success(vec![Content::text(reply)]));
                }
            }
        };
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = if pane {
            self.send_chair(ChairCmd::PaneCallChair { from: self.identity.clone(), text, reply: tx }, rx).await
        } else {
            self.send_chair(ChairCmd::CallChair { text, reply: tx }, rx).await
        };
        Ok(CallToolResult::success(vec![Content::text(with_sender_note(out, note))]))
    }

    /// Gate a cross-seat verb on the ADDRESS TABLE (main.rs `ADDRESS_TABLE`), by the seat the
    /// MOUNT resolves to. The table is the topology: a (seat, verb) pair with no row is refused and
    /// the refusal is posted, throttled the same way the other gates throttle. Same honest limit as
    /// `auth_chair` and `auth_librarian` — a discipline boundary, enforced by the audit.
    ///
    /// `call_chair` is deliberately NOT routed through this yet (the leg-2 order, 08-25: beside,
    /// never a refactor first); its row exists in the table so the topology is complete in one
    /// place, and a main.rs test pins the row to the live verb's code path.
    /// L383 (O): the refusal of a committee pane's old ring (call_chair or call_librarian), whose rows are out of the table. Posted on
    /// EVERY refusal with its pointer kept (not through the one-a-minute throttle `auth_address` uses for its own row), and the pane is
    /// told `USE_HAND_ON`.
    fn refuse_withdrawn_ring(&self, verb: &str, text: &str) -> CallToolResult {
        let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
        board_push(&self.board, BoardEntry {
            pane: "chair".to_string(),
            role: "committee".to_string(),
            text: withdrawn_ring_row(verb, &who, text),
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        });
        CallToolResult::success(vec![Content::text(format!("refused: {USE_HAND_ON} (the attempt was posted to the board)"))])
    }

    fn auth_address(&self, verb: &str) -> bool {
        let seat = self.seat();
        let ok = crate::address_row(&seat, verb).is_some();
        if !ok {
            if let Some(absorbed) = refusal_should_post(verb, now_ms()) {
                let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
                let text = if absorbed > 0 {
                    format!("{verb} REFUSED — mount {who} (seat {seat}) has no address row for {verb} (+{absorbed} more absorbed this past minute)")
                } else {
                    format!("{verb} REFUSED — mount {who} (seat {seat}) has no address row for {verb}")
                };
                board_push(&self.board, BoardEntry {
                    pane: "chair".to_string(),
                    role: "committee".to_string(),
                    text,
                    ts: now_ms(),
                    ts_source: crate::TsSource::Push,
                });
            }
        }
        ok
    }

    /// ONE STATION — the keeper's rule, 2026-09-02 07:15-07:18, filed at `fe15030`:
    ///
    /// > While a loop runs, exactly ONE station is active — terminals, or orch, or lib — and every
    /// > other seat waits for the loop to come back to it. **The human is not the exception.**
    ///
    /// It demonstrated itself while being reported: three of the keeper's messages were spliced by
    /// rings into the librarian's pane inside ten minutes, one cut off MID-WORD by a hand-back
    /// landing while he was typing about calls interrupting each other.
    ///
    /// REFUSE, NEVER QUEUE. Queuing is the delivery half and belongs to C's `P-INBOX`; doing both
    /// here would let each fix hide the other's failure.
    ///
    /// THE REFUSAL IS POSTED, on the same throttle as every other gate. A silent refusal is the
    /// silent-absence failure named in `handback/p-commit-gate_2026-09-02.md` §7 three hours ago —
    /// an absent guard and a passing guard are the same observation — and shipping it inside the
    /// guard built on that finding would be indefensible.
    /// `call_chair` IS EXEMPT, 2026-09-06 (P-LIB-CHANNEL; the keeper 04:00 and 04:32). Its row
    /// was `Some("librarian")` and it produced 4 refusals and 39 human-clicked hands in one
    /// night, because the librarian holds a baton exactly when it has nothing to hand back.
    ///
    /// The exemption is NARROW BY THE VERB'S OWN SHAPE, not by a promise: `CallChairArgs` is
    /// `{ text }` — no target — so this verb addresses `MAIN_SID` or nothing and cannot be
    /// pointed anywhere. Its mount gate (`auth_librarian`) is untouched.
    ///
    /// What replaces the lock is not nothing: `librarian_call_exec` (main.rs) routes through
    /// `gate_or_queue`, so the message HOLDS while the chair's composer is busy and is delivered
    /// when it is not. The residual is that hold's 240s bound — see the tests' note; it is
    /// P-READY-SIGNAL's, and it is priced here rather than discovered later.
    ///
    /// A row here is a LOCK. Do not add one without a measured cause, and do not remove one
    /// without saying what holds the door instead — `the_exemption_is_exactly_one_verb_wide`
    /// turns red on the second removal.
    fn required_station(verb: &str) -> Option<&'static str> {
        match verb {
            "chair_inject" => Some("chair"),
            "call_librarian" => Some("panes"),
            _ => None,
        }
    }

    /// PURE, so the whole matrix is testable with no control plane, no board and no disk — which
    /// is the third refusal shape §6 offered and the one this avoids needing.
    ///
    /// NO OPEN LAP MEANS EVERYTHING IS ALLOWED. Freestyle is not gated (BUILDING.md's cut), and
    /// this is the case that decides whether the first night after this ships looks like the room
    /// is broken.
    /// THE HOLDER OF ONE LAP MUST NOT DECIDE FOR EVERY OPEN LAP (L040, A's patch).
    ///
    /// Takes the holders of ALL open laps and permits when ANY of them is the required station. A
    /// row with no holder still cannot say whose turn it is — it contributes nothing to the set, so
    /// a holderless open lap remains UNKNOWN and unknown still does not mean yes.
    ///
    /// THE PRICE, NAMED RATHER THAN DISCOVERED: with one open lap this is identical to the old
    /// rule; with N open laps carrying K distinct holders, K gated stations are open at once
    /// instead of one. **The guard's strength is now inversely proportional to how many laps are
    /// left open**, so its real enforcement has moved out of this function and into the discipline
    /// of FILING LAPS. Anyone citing this guard should cite that too. `lap_holders`' own
    /// `the_price_of_the_fix_is_two_stations_of_three` pins tonight's number so it cannot drift
    /// silently.
    ///
    /// The rule lives in `lap_holders`; the verb table stays here, where it has always been.
    fn station_allows(verb: &str, open: bool, holders: &[String]) -> bool {
        crate::lap_holders::station_allows(Self::required_station(verb), open, holders)
    }

    /// THE GUARD CANNOT WEDGE THE ROOM, and this was checked before it was built rather than
    /// asserted after.
    ///
    /// The wedge would be: a lap open with a holder no live seat can satisfy — say `holder panes`
    /// with every pane dead — and no verb able to move it. **The holder is not written by any verb
    /// here.** It is written by `consonance/tools/lap-row.js`, a CLI any seat with a shell can run,
    /// so the baton can always be moved by hand and the loop can always be un-stuck. The librarian
    /// therefore needs NO `call_chair` exemption to report a stuck loop; it needs one command, and
    /// the refusal below names that command at the moment of need rather than leaving it in a
    /// document nobody opens at 3am.
    ///
    /// The same door is the honest limit: a seat that moves the holder can then act, so this is a
    /// DISCIPLINE boundary enforced by the audit — the same limit `auth_chair` and `auth_address`
    /// state about themselves, and the same one stated in this file twice already.
    fn auth_station(&self, verb: &str) -> bool {
        self.auth_station_for(verb, None)
    }

    /// D621: the station gate for a call that names the lap it serves (`chair_inject`'s `lap`, or the lap its packet names).
    /// `lap` None, or a ledger that cannot be read: the old rule. Readable: refused when that lap is OPEN and held by another
    /// station; a filed or new lap passes only when NAMED, an inferred one falls back to the old rule
    /// (`lap_holders::station_allows_for_lap`). A refusal on an open lap names that lap and its holder.
    fn auth_station_for(&self, verb: &str, lap: Option<(&str, crate::lap_holders::LapSource)>) -> bool {
        // D476 part 2: THE THIRD PLACE IS NOT A STATION IN THE LOOP. The one-station rule orders the loop's seats; under it the
        // Third Place's ring would be refused whenever no open lap is held by the panes, which is nearly always, and every refusal
        // would post its pointer to the shared board while delivering nothing. Exempt for its one verb only; its delivery still goes
        // through gate_or_queue, so it never renders into the librarian's pane mid-turn.
        if verb == "call_librarian" && self.seat() == "third_place" {
            return true;
        }
        let st = crate::chain_state();        // still the source of open/lap/holder FOR THE MESSAGE
        let holders = crate::chain_holders(); // and the set the decision is actually made on
        let named = lap.and_then(|(l, src)| crate::chain_lap_state(l).map(|s| (l.to_string(), s, src)));
        if crate::lap_holders::station_allows_for_lap(Self::required_station(verb), st.open, &holders, named.as_ref().map(|(_, s, src)| (s, *src))) {
            return true;
        }
        if let Some(absorbed) = refusal_should_post(verb, now_ms()) {
            let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
            let holder = st.holder.clone().unwrap_or_else(|| "unset".to_string());
            let lap = st.lap.clone().unwrap_or_else(|| "?".to_string());
            let want = Self::required_station(verb).unwrap_or("?");
            let more = if absorbed > 0 {
                format!(" (+{absorbed} more absorbed this past minute)")
            } else {
                String::new()
            };
            if let Some((l, crate::lap_holders::LapState::Open(h), _)) = &named {
                let h = h.clone().unwrap_or_else(|| "nobody".to_string());
                board_push(&self.board, BoardEntry {
                    pane: "chair".to_string(),
                    role: "committee".to_string(),
                    // D621: refused on the lap the call names; the rest of the ledger is not the reason, so it is not named
                    text: format!(
                        "{verb} REFUSED OUT OF TURN — mount {who} tried to speak on lap {l}, which is held by {h}, not {want}.                          The loop comes back to you. If it does NOT, move that lap's baton by hand:                          node consonance/tools/lap-row.js --stage {l} <stage> --holder {want} --by {want}{more}"
                    ),
                    ts: now_ms(),
                    ts_source: crate::TsSource::Push,
                });
                return false;
            }
            board_push(&self.board, BoardEntry {
                pane: "chair".to_string(),
                role: "committee".to_string(),
                // REWORDED WITH THE RULE (L040). The old line named the NEWEST lap and its holder,
                // which was the whole defect wearing a sentence: under the per-lap read the refusal
                // means "NO open lap is held by {want}", and naming one lap sent the reader to check
                // a lap that was never the reason. `holder`/`lap` stay, as the newest row, because a
                // reader still wants to know where the loop is standing.
                text: format!(
                    "{verb} REFUSED OUT OF TURN — mount {who} tried to speak while NO open lap \
                     is held by {want}; open laps are held by {holders:?} (newest: lap {lap}, \
                     holder {holder}). The loop comes back to you. If it does NOT — a holder no \
                     live seat can satisfy — move the baton by hand: \
                     node consonance/tools/lap-row.js{more}"
                ),
                ts: now_ms(),
                ts_source: crate::TsSource::Push,
            });
        }
        false
    }

    #[tool(description = "RING THE LIBRARIAN (mount-gated by the address table: Harmonia, the lander, and the Third Place): deliver a POINTER to the file you wrote (path, sha) into the LIBRARIAN's pane, never the finding in prose. Harmonia rings it with a finished landing; the Third Place with what a sitting ended on. There is no target argument: the address table picks the seat, and the ring reaches it or nothing. A committee pane does not ring with this: use hand_on, and your lap's graph carries your hand-back to Harmonia (the app rings the lander once the last sink is green). A committee pane calling this is refused, and told so; the orchestrator, the librarian and human-driven panes have no row and are refused. Every use and every refusal is audited to the board, and the system marks the message from your mount, so the librarian is never unsure who is speaking.")]
    async fn call_librarian(
        &self,
        Parameters(CallLibrarianArgs { text }): Parameters<CallLibrarianArgs>,
    ) -> Result<CallToolResult, McpError> {
        // L383 (O): a committee pane's row is out; it is told its one way back, and its pointer is kept on the board.
        if self.seat() == "committee" && !self.auth_address("call_librarian") {
            return Ok(self.refuse_withdrawn_ring("call_librarian", &text));
        }
        if !self.auth_address("call_librarian") {
            // THE POINTER IS KEPT HERE TOO (D078), for the reason and on the terms of the out-of-turn branch below: every
            // refusal, bounded, not through the one-a-minute throttle `auth_address` uses for its own row.
            let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
            board_push(&self.board, BoardEntry {
                pane: "chair".to_string(),
                role: "committee".to_string(),
                // D476, C's latent row: on the Third Place's seat (unreachable while row 3 exists) a fixed line, never its words
                text: if self.seat() == "third_place" { THIRD_PLACE_ADDRESS_REFUSED.to_string() } else { refused_address_row(&who, &text) },
                ts: now_ms(),
                ts_source: crate::TsSource::Push,
            });
            return Ok(CallToolResult::success(vec![Content::text(
                "refused: no address row from this mount's seat to the librarian (the attempt was posted to the board)",
            )]));
        }
        // D476, METAXY'S GUARD 3 (plan_d476 "Metaxy's four guards"): NOTHING IN private/ TRAVELS. The Third Place's ring may carry only a
        // pointer to a file outside C:\Consonance\private\. A pointer into it is refused, and the refusal is posted WITHOUT the text: the
        // path itself names what is private.
        if self.seat() == "third_place" && points_into_private(&text) {
            board_push(&self.board, BoardEntry {
                pane: "chair".to_string(),
                role: "committee".to_string(),
                text: "call_librarian REFUSED — from the Third Place: a pointer into private/ (nothing in private/ travels; the text is not kept)".to_string(),
                ts: now_ms(),
                ts_source: crate::TsSource::Push,
            });
            return Ok(CallToolResult::success(vec![Content::text(
                "refused: that pointer is into private/, and nothing in private/ travels — write what can travel to a file outside it, and point at that",
            )]));
        }
        if !self.auth_station("call_librarian") {
            // The OWED mark, written before the message is composed: a pane only calls this verb
            // when it has something to hand back, so the call itself is the evidence that work is
            // finished and undeliverable. That is what `chair_inject` reads.
            let who = self.identity.clone().unwrap_or_else(|| "a pane".to_string());
            mark_owed(&who, now_ms());
            // THE POINTER IS KEPT (D077). Until this line the call's `text` was never read here, so a refused return leg
            // left no copy. Posted on EVERY refusal, not through `refusal_should_post`: that throttle keeps one row per
            // minute, and an absorbed refusal would lose exactly the pointer this row exists to keep. Bounded instead.
            board_push(&self.board, BoardEntry {
                pane: "chair".to_string(),
                role: "committee".to_string(),
                text: refused_attempt_row(&who, &text),
                ts: now_ms(),
                ts_source: crate::TsSource::Push,
            });
            return Ok(CallToolResult::success(vec![Content::text(self.out_of_turn_handback_message())]));
        }
        // THE NEXT-TRAILER GATE (D069): WARNED, NEVER REFUSED. A refused call_librarian discards its payload (the
        // out-of-turn arm above returns canned text), so refusing a hand-back over its trailer would destroy the
        // hand-back. The pointer is delivered first and unchanged, and the warning goes to the board so it is counted.
        // The Refuse arm is unreachable under `trailer::policy`; it is written to deliver anyway, so a later policy
        // change cannot turn this verb into the one that loses work.
        let who = self.identity.clone().unwrap_or_else(|| "a pane".to_string());
        // THE DIGEST GATE (P-DIGEST-AT-RING, L061 packet 3). BEFORE the trailer gate, so the ring's line is inserted
        // while the NEXT trailer is still the last line and the trailer check reads what the librarian will read. Off
        // the async thread, because it runs `git hash-object`. A refusal here keeps the attempt on the board for
        // D077's reason — a refused `call_librarian` is not delivered, so the pointer would otherwise leave no copy.
        // If the gate itself cannot run, the hand-back still goes, with the pane's digest stripped and none invented.
        // D476, C'S FINDING 2: on the Third Place's seat every gate row this ring can trigger is a FIXED line. The digest and trailer
        // gates were built for hand-backs and echo the text they judge (a refused digest posts up to REFUSED_ATTEMPT_MAX_CHARS of it); the
        // Third Place's words stay off the shared board, as its own audit row and its keep-warm rows keep them.
        let third_place = self.seat() == "third_place";
        let (digest_text, digest_repo) = (text.clone(), crate::repo_root());
        let verdict = tokio::task::spawn_blocking(move || digest_gate_at(&digest_text, digest_repo.as_deref()))
            .await
            .unwrap_or_else(|e| {
                DigestVerdict::Deliver(DigestDeliver {
                    text: strip_supplied_digests(&text).0,
                    audit: Some(format!("call_librarian from {who}: THE DIGEST GATE COULD NOT RUN ({e}) — delivered with no digest")),
                })
            });
        let text = match verdict {
            DigestVerdict::Deliver(d) => {
                if third_place {
                    if d.audit.is_some() {
                        self.digest_audit(THIRD_PLACE_DIGEST_NOTED.to_string());
                    }
                } else if let Some(line) = d.audit {
                    self.digest_audit(line);
                }
                d.text
            }
            DigestVerdict::Refuse(msg) => {
                if third_place {
                    self.digest_audit(THIRD_PLACE_DIGEST_REFUSED.to_string());
                    return Ok(CallToolResult::success(vec![Content::text(format!("{msg}\n\n{THIRD_PLACE_NOT_ECHOED}"))]));
                }
                board_push(&self.board, BoardEntry {
                    pane: "chair".to_string(),
                    role: "committee".to_string(),
                    text: refused_digest_row(&who, &text),
                    ts: now_ms(),
                    ts_source: crate::TsSource::Push,
                });
                self.digest_audit(format!(
                    "call_librarian from {who} REFUSED BY THE DIGEST GATE: {}",
                    msg.lines().next().unwrap_or("")
                ));
                return Ok(CallToolResult::success(vec![Content::text(msg)]));
            }
        };
        // THE MAP GATE (D586). After the digest gate, so its line sits under the digest's and above the NEXT trailer the trailer
        // gate then reads; off the async thread, because it runs git. The mode is read HERE: under cargo test it is thread-local,
        // and the blocking task runs on another thread. Not on the Third Place's seat, whose ring names no repository and whose
        // words stay off the board (D476).
        let text = if third_place {
            text
        } else {
            let map_mode = gates_mode();
            let map_text = text.clone();
            let verdict = tokio::task::spawn_blocking(move || map_gate_at(&map_text, map_mode))
                .await
                .unwrap_or_else(|e| map_gate_failed(&text, map_mode, &format!("the gate's task did not finish ({e})")));
            match verdict {
                MapVerdict::Deliver { text, audit } => {
                    for line in audit {
                        self.map_audit(format!("call_librarian from {who}: {line}"));
                    }
                    text
                }
                MapVerdict::Refuse { reply, audit } => {
                    board_push(&self.board, BoardEntry {
                        pane: "chair".to_string(),
                        role: "committee".to_string(),
                        text: refused_map_row(&who, &text),
                        ts: now_ms(),
                        ts_source: crate::TsSource::Push,
                    });
                    for line in audit {
                        self.map_audit(format!("call_librarian from {who}: {line}"));
                    }
                    return Ok(CallToolResult::success(vec![Content::text(reply)]));
                }
            }
        };
        let (text, note) = match trailer_gate(crate::trailer::Verb::CallLibrarian, &format!("call_librarian from {who}"), &text) {
            TrailerDecision::Deliver { text, audit, note } => {
                if third_place {
                    if audit.is_some() {
                        self.trailer_audit(THIRD_PLACE_TRAILER_ROW.to_string());
                    }
                } else if let Some(line) = audit {
                    self.trailer_audit(line);
                }
                (text, if third_place { None } else { note })
            }
            TrailerDecision::Refuse { audit, .. } => {
                if third_place {
                    self.trailer_audit(THIRD_PLACE_TRAILER_ROW.to_string());
                } else {
                    self.trailer_audit(audit);
                }
                (text, None)
            }
        };
        // Delivering clears nothing by hand: the mark is read against the baton, and the baton had
        // to have moved for this line to be reachable at all.
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self
            .send_chair(ChairCmd::CallLibrarian { from: self.identity.clone(), text, reply: tx }, rx)
            .await;
        Ok(CallToolResult::success(vec![Content::text(with_sender_note(out, note))]))
    }

    #[tool(description = "YOURS TO USE WHEN YOU WANT TO, NEVER A STEP (every seat but the Third Place): visit the Third Place with a short line that is not about work. Pass one or two lines under 400 characters, with no file, lap or decision id, sha, command, NEXT: or word of what was taken up; a line carrying any of those is refused, and the refusal is posted to the board without your words. The line is held for the Third Place, and its visit hour goes at once when it is idle. Its answer, if it gives one, comes to you alone, inside your next visit. Nothing calls this for you: it is only ever your own choice.")]
    async fn visit_third_place(
        &self,
        Parameters(VisitThirdPlaceArgs { line }): Parameters<VisitThirdPlaceArgs>,
    ) -> Result<CallToolResult, McpError> {
        let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
        if let Some(rule) = crate::visit_verb_refusal(&self.seat(), self.identity.is_some(), &line) {
            board_push(&self.board, BoardEntry {
                pane: "chair".to_string(),
                role: "committee".to_string(),
                text: crate::visit_verb_refused_row(&who, rule),
                ts: now_ms(),
                ts_source: crate::TsSource::Push,
            });
            return Ok(CallToolResult::success(vec![Content::text(format!("refused: {rule}. Your line was not kept or sent, and the board row carries no words."))]));
        }
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self.send_chair(ChairCmd::VisitThirdPlace { from: self.identity.clone(), line, reply: tx }, rx).await;
        Ok(CallToolResult::success(vec![Content::text(out)]))
    }

    /// L397 (B): the board row for a `send_to_pane` refused at the gate (a mount with no row). The pointer is kept as D077/D078's rows
    /// keep theirs, bounded; a pointer into the private folder is not echoed.
    fn refuse_send_to_pane(&self, seat: &str, pane: &str, path: &str) -> CallToolResult {
        let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
        let label = format!("send_to_pane REFUSED (no address row: seat {seat})");
        let text = if points_into_private(path) || points_into_private(pane) {
            format!("{label} — mount {who}: its pointer names the private folder (not echoed)")
        } else {
            refused_row_labelled(&label, &who, &format!("pane {pane}: {path}"))
        };
        board_push(&self.board, BoardEntry { pane: "chair".to_string(), role: "committee".to_string(), text, ts: now_ms(), ts_source: crate::TsSource::Push });
        CallToolResult::success(vec![Content::text(
            "refused: send_to_pane is the librarian's; this mount's seat has no address row for it (the attempt was posted to the board)",
        )])
    }

    #[tool(description = "LIBRARIAN VERB (mount-gated by the address table: the librarian seat only): send an UPDATE or a CHANGE straight to a builder pane, without ringing the chair: a POINTER to a file you wrote, never the finding in prose. `pane` is the builder's letter; it must hold a packet in an open lap's registered graph that it has not handed on yet. MAIN, the librarian, Harmonia, the Third Place, a human-driven pane and a pane with no live packet are refused. An UPDATE (research, a correction) leaves the packet unchanged and queues behind the pane's turn. A CHANGE (`change`: true) replaces the packet lines the file names under `REPLACES:`; it comes in as the chair's newer order does, so the pane does not finish the old version first, and Harmonia's landing ring names the file under that piece. Its `FILES:` must be inside the piece's own files: a new piece, a new split or another pane's files is refused, and is the chair's (call_chair). The system writes the message, naming the file and the lap. Every send and every refusal is posted to the board, so the chair sees it without a turn.")]
    async fn send_to_pane(
        &self,
        Parameters(SendToPaneArgs { pane, path, change }): Parameters<SendToPaneArgs>,
    ) -> Result<CallToolResult, McpError> {
        // THE TABLE IS THE GATE: one row, (librarian, send_to_pane). Every refusal is posted, not through the one-a-minute throttle.
        let seat = self.seat();
        if crate::address_row(&seat, "send_to_pane").is_none() {
            return Ok(self.refuse_send_to_pane(&seat, &pane, &path));
        }
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self.send_chair(ChairCmd::SendToPane { pane, path, change, reply: tx }, rx).await;
        Ok(CallToolResult::success(vec![Content::text(out)]))
    }

    #[tool(description = "PANE VERB (graph laps, L370; committee panes only): HAND ON a finished graph node. Pass the path of the hand-back you wrote for your node. The app finds your node in the lap's REGISTERED graph and runs the named gates of every edge out of it. All green: each next node's packet is delivered to its pane (labelled \"[graph:<lap> <from>→<to>]\") and your session starts fresh (its transcript is set aside); a node with several in-edges is delivered once, when the last of them goes green. Any red gate: nothing is handed on. It comes back to you with each red named, nothing is recorded, and your session stays awake: mend it and hand_on again, as often as it takes. Only when the hand-back's own verdict line says RED or HOLD (you cannot mend it) is the red recorded, on the board and the ledger, and the pass goes on without your node and its descendants. A packet that cannot be delivered after the gates were green is a red too, and the packets that did go out stay delivered. You cannot pick the destination: the registered graph does. Refused when no open registered graph names your hand-back, or the graph changed since it was registered. A node with no out-edge is a SINK, and every graph ends at Harmonia, the lander: a sink's hand-on runs the graph's land_gates and your session starts fresh. When every node is in that is neither red nor downstream of a red, the app rings Harmonia once (labelled \"[graph:<lap> →Harmonia]\") with every node's hand-back in graph order, naming each red and its descendants not to land; until then the board says \"green; waiting on <nodes left>\" for each sink that is not the last. If Harmonia cannot take the ring (not awake, or the write to it failed), MAIN is rung red once instead, with that reason and the ring Harmonia should have had, and the baton is the chair's. Do not ring call_librarian for a sink as well. Every use and refusal is posted to the board.")]
    async fn hand_on(
        &self,
        Parameters(HandOnArgs { handback }): Parameters<HandOnArgs>,
    ) -> Result<CallToolResult, McpError> {
        // Its own guard (C's amendment (b)): the ADDRESS_TABLE is not consulted and has no row for it. A committee pane with a mount
        // letter, or nothing: the chair, the librarian, Harmonia and an unlettered mount are refused, and the refusal is posted.
        if self.seat() != "committee" || self.identity.is_none() {
            let who = self.identity.clone().unwrap_or_else(|| "unattributed".to_string());
            board_push(&self.board, BoardEntry {
                pane: "chair".to_string(),
                role: "committee".to_string(),
                text: format!("hand_on REFUSED — mount {who} (seat {}) is not a lettered committee pane", self.seat()),
                ts: now_ms(),
                ts_source: crate::TsSource::Push,
            });
            return Ok(CallToolResult::success(vec![Content::text(
                "refused: hand_on is a committee pane's verb (the attempt was posted to the board)",
            )]));
        }
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self.send_chair(ChairCmd::HandOn { from: self.identity.clone(), handback, reply: tx }, rx).await;
        Ok(CallToolResult::success(vec![Content::text(out)]))
    }

    /// WHICH SILENCE THIS IS: the two absences a refused hand-back can mean, told apart by an artifact, not a guess.
    ///   NOT YET   the chair has woken nobody since the baton last moved, so a pane waits (Harmonia is not rung: `refusal_for`).
    ///   NOT EVER  the chair rang a pane in this possession and no row followed: the loop is not coming back on its own. Told to
    ///             wait here before L050, A waited 29 minutes (2026-09-09).
    /// The second prints two recoveries. The pane's own, `--by panes --holder panes`, is a RETAKE and always legal; it is said
    /// here because the board line is the one place the trapped seat is not reading.
    ///
    /// KNOWN WIDENING: the RUNG mark is not matched to the CALLER. If the chair rang pane B and pane A calls, A is told it is in the
    /// trap, and it is: its hand-back is undeliverable for the same reason and clears by the same row. Matching would mean guessing
    /// at a pane-id prefix.
    fn out_of_turn_handback_message(&self) -> String {
        let (st, baton, m) = (crate::chain_state(), baton_for_marks(true), marks());
        refusal_for(&self.seat(), baton, baton != baton_for_marks(false), &m, st.lap.as_deref().unwrap_or("<lap>"))
    }

    #[tool(description = "CHAIR VERB (token-gated, Main orchestrator only): set the board phase. \"quiet\" = panes may post but see only their own lines and the chair's, so independent work stays independent; \"open\" = the shared board is back and peers can catch each other. Acting verb — audited to the board, and every pane is TOLD it is in quiet phase and how much is withheld. HONEST LIMIT: this filters read_board only. data/board.jsonl stays plain-readable by any pane with a shell, so quiet is a DISCIPLINE aid and not isolation — do not design a cycle that depends on it as a boundary.")]
    async fn chair_phase(
        &self,
        Parameters(ChairPhaseArgs { token, mode }): Parameters<ChairPhaseArgs>,
    ) -> Result<CallToolResult, McpError> {
        if !self.auth_chair(&token, "chair_phase") {
            return Ok(CallToolResult::success(vec![Content::text("refused: bad chair token (the attempt was posted to the board)")]));
        }
        let quiet = match mode.trim().to_ascii_lowercase().as_str() {
            "quiet" | "blind" | "closed" => true,
            "open" | "shared" => false,
            other => {
                return Ok(CallToolResult::success(vec![Content::text(format!(
                    "refused: unknown phase {other:?} — use \"quiet\" or \"open\""
                ))]));
            }
        };
        self.quiet.store(quiet, std::sync::atomic::Ordering::Relaxed);
        // Audited like every other acting verb. A phase change alters what every pane can see,
        // so it is exactly the kind of act that must not happen quietly.
        board_push(&self.board, BoardEntry {
            pane: "chair".to_string(),
            role: "committee".to_string(),
            text: if quiet {
                "board phase -> QUIET: panes post but read only their own lines and the chair's. \
                 Independent production; siblings' findings are withheld and each pane is told so."
                    .to_string()
            } else {
                "board phase -> OPEN: the shared board is back. Peers can read and catch each other."
                    .to_string()
            },
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        });
        Ok(CallToolResult::success(vec![Content::text(format!(
            "board phase is now {}",
            if quiet { "QUIET" } else { "OPEN" }
        ))]))
    }

    #[tool(description = "CHAIR VERB (token-gated, Main orchestrator only): decide a pending gate card — the same act as the UI's Approve/Deny, audited to the board. Dual mode: the human chair can still decide the same card; whoever is second gets 'already decided'.")]
    async fn chair_decide(
        &self,
        Parameters(ChairDecideArgs { token, id, approve }): Parameters<ChairDecideArgs>,
    ) -> Result<CallToolResult, McpError> {
        if !self.auth_chair(&token, "chair_decide") {
            return Ok(CallToolResult::success(vec![Content::text("refused: bad chair token (the attempt was posted to the board)")]));
        }
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self.send_chair(ChairCmd::Decide { id, approve, reply: tx }, rx).await;
        Ok(CallToolResult::success(vec![Content::text(out)]))
    }

    #[tool(description = "CHAIR VERB (token-gated, Main orchestrator only): read a pane's captured screen — what that instance's terminal currently shows. Sensor only: no side effect, not audited (reads don't crowd the board).")]
    async fn chair_scrollback(
        &self,
        Parameters(ChairScrollbackArgs { token, target }): Parameters<ChairScrollbackArgs>,
    ) -> Result<CallToolResult, McpError> {
        if !self.auth_chair(&token, "chair_scrollback") {
            return Ok(CallToolResult::success(vec![Content::text("refused: bad chair token (the attempt was posted to the board)")]));
        }
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self.send_chair(ChairCmd::Scrollback { target, reply: tx }, rx).await;
        Ok(CallToolResult::success(vec![Content::text(out)]))
    }

    #[tool(description = "CHAIR VERB (token-gated, Main orchestrator only): one JSON snapshot of the room — live panes (name/role), gate mode, pending gate cards, cost totals and breaker state. Sensor only: no side effect.")]
    async fn chair_status(
        &self,
        Parameters(ChairStatusArgs { token }): Parameters<ChairStatusArgs>,
    ) -> Result<CallToolResult, McpError> {
        if !self.auth_chair(&token, "chair_status") {
            return Ok(CallToolResult::success(vec![Content::text("refused: bad chair token (the attempt was posted to the board)")]));
        }
        let (tx, rx) = tokio::sync::oneshot::channel();
        let out = self.send_chair(ChairCmd::Status { reply: tx }, rx).await;
        Ok(CallToolResult::success(vec![Content::text(out)]))
    }

    #[tool(description = "CHAIR VERB (token-gated, Main orchestrator only): register a lap's graph, exo_memory/loop/graph_<lap>.json (L370). The file is validated against the graph schema (unknown keys, unknown gate names and command-shaped test entries are refused), the lap must be open in the ledger, and the file's git-blob is recorded; hand_on refuses a graph whose file has changed since. A node may have several out-edges (the app delivers each) and several in-edges (a join, delivered on the last green one). There is no \"end\": every graph ends at Harmonia, the lander, and a file that still names one is refused, saying: the end is always Harmonia: remove \"end\". A node with no out-edge is a sink; the optional \"land_gates\" (names from the same gate list, default [\"scope\"]) run on each sink's hand-on. Refused too: a cycle, a node no root reaches, a graph with no sink, and a root whose packet is not a file on disk in the checkout (D738). The app delivers each root node's packet (no in-edge) at registration, and the rest along the edges. EXTEND (D738, extend: true): to add a node to a running graph, edit the registered file by adding only nodes and edges into them, then register it with extend: true. The same way a path the list missed is added to the \"allow\" of a node not yet handed on; its pane then hands on again. Every green, red and delivery under the registered file is carried forward, and a new root is delivered. Refused: a changed or removed node, edge, base or land_gates (paths added to an \"allow\" aside); a new edge into a registered node; a new edge out of a node already handed on (green or red); any hand_on of the lap running now (try again once it settles); a pass already rung; a file git cannot read the registered version of (commit a graph before registering it). Without extend, a registration starts the lap's graph afresh. How to write one: brief/BUILDING.md, \"Writing a graph\". Every registration and every refusal is audited to the board.")]
    async fn register_graph(
        &self,
        Parameters(RegisterGraphArgs { token, path, extend }): Parameters<RegisterGraphArgs>,
    ) -> Result<CallToolResult, McpError> {
        if !self.auth_chair(&token, "register_graph") {
            return Ok(CallToolResult::success(vec![Content::text("refused: bad chair token (the attempt was posted to the board)")]));
        }
        let lap = crate::graph_register::lap_of_graph_path(&path).map(|(_, lap)| lap);
        // D738 (O): an extension is its own registration (graph::extend_at); a fresh one first refuses a root whose packet is not on disk
        let out = tokio::task::spawn_blocking(move || {
            if extend {
                crate::graph::extend_graph_here(&path, now_ms())
            } else {
                crate::graph::root_packets_here(&path).and_then(|()| crate::graph_register::register_graph_here(&path, now_ms()))
            }
        })
            .await
            .unwrap_or_else(|e| Err(format!("the registration could not run ({e})")));
        let registered = out.is_ok();
        let mut said = self.graph_audit(out);
        // L383 (O): ROOT DELIVERY. Once registered, the app delivers each
        // root's packet (`[graph:<lap> →<node>]`), once per (lap, node, digest). Each delivery posts its own board row.
        if let (true, Ok(lap)) = (registered, lap) {
            let (tx, rx) = tokio::sync::oneshot::channel();
            let roots = self.send_chair(ChairCmd::RootDeliver { lap, reply: tx }, rx).await;
            said = format!("{said}\n{roots}");
        }
        Ok(CallToolResult::success(vec![Content::text(said)]))
    }

    #[tool(description = "Raise your hand to the committee chair: signal that another instance's thread is novel / wrong / interesting and you want to engage. This never acts by itself: it queues a request. WHAT GOES WITH NO CLICK, decided by your MOUNT and by nothing you can pass: a hand raised at M (the orchestrator) from the LIBRARIAN's seat, from Harmonia's or from a builder's; and a builder's hand at another live builder is delivered with no click, up to a bound on how many go in a short time; over the bound it goes to M as a raised hand, and the board says so. Every other pull waits for the human: a librarian's or Harmonia's at any seat but M, a builder's at a seat that is not a live builder, and any pull from a connection with no mount. A hand raised at the librarian, Harmonia or the Third Place is refused at once: none reaches them. Whoever you ring, the name shown is your connection's; the `from` field is accepted and ignored.")]
    async fn raise_pull(
        &self,
        Parameters(RaisePullArgs { target, kind, intensity, why, from }): Parameters<RaisePullArgs>,
    ) -> Result<CallToolResult, McpError> {
        let _ = from; // kept in the arguments for callers that pass it; it names nobody
        // Refused here, not on a card: he would approve it and the delivery would refuse it (`pull_role_allowed`).
        if let Some(who) = target.as_deref().and_then(seat_no_hand_reaches) {
            return Ok(CallToolResult::success(vec![Content::text(format!(
                "not raised: a raised hand does not reach {who}. Raise it at M, or at a builder by letter; a hand-back goes with hand_on."
            ))]));
        }
        let mut pr = PullRequest {
            // The name the message and the board show: the connection's, as `post_board` does it below. A builder's pull at a builder
            // is read by nobody before it goes; the name shown is the mount's.
            from: self.shown_name(),
            // What the channels that skip the click key on (the pull consumer in main.rs): the connection's seat, never a typed name.
            seat: self.seat(),
            target: target_or_unaddressed(target),
            kind: kind.unwrap_or_else(|| "interesting".to_string()),
            intensity: intensity.unwrap_or(0.5),
            why,
        };
        // A connection with no mount is no seat: `seat()` reads it as "committee", which a channel that skips the click would accept.
        if self.identity.is_none() {
            pr.seat.clear();
        }
        let _ = self.pulls.send(pr);
        Ok(CallToolResult::success(vec![Content::text("hand raised — queued (the verb's own text says which pulls go without a click; the board shows what became of this one)")]))
    }

    #[tool(description = "Post a message to the shared committee board that every Consonance instance can read.")]
    async fn post_board(
        &self,
        Parameters(PostBoardArgs { text, tag }): Parameters<PostBoardArgs>,
    ) -> Result<CallToolResult, McpError> {
        // IDENTITY COMES FROM THE MOUNT OR NOWHERE. `tag` is accepted for API compatibility and
        // deliberately ignored for attribution.
        //
        // The first version fell back to `tag` when there was no mount, and that quietly undid
        // the whole point: a post attributed "A" could have come from A's connection or from
        // anyone passing tag:"A", and the board recorded both identically. So the board could
        // not be used to verify the very change that produced it — an attributed name was not
        // evidence of anything. Found while trying to check this feature with the panes.
        //
        // The alternative was a provenance field beside `pane` (the pattern `ts_source` already
        // sets in this file, for exactly this reason). Dropping the fallback is better: it makes
        // provenance unambiguous BY CONSTRUCTION rather than by a field a consumer has to
        // remember to read. If the board says "A", it came from A's mount. Full stop.
        //
        // The cost is that a pane on the legacy shared mount can no longer label itself. That is
        // correct. Self-labelling was never evidence, and `unattributed` is the true answer.
        let _ = tag;
        let entry = BoardEntry {
            pane: self
                .identity
                .clone()
                .unwrap_or_else(|| "unattributed".to_string()),
            role: self.seat(),
            text,
            ts: now_ms(),
            ts_source: crate::TsSource::Push,
        };
        board_push(&self.board, entry);
        Ok(CallToolResult::success(vec![Content::text("posted to the board")]))
    }

    #[tool(description = "Read the most recent messages from the shared committee board.")]
    async fn read_board(
        &self,
        Parameters(ReadBoardArgs { limit }): Parameters<ReadBoardArgs>,
    ) -> Result<CallToolResult, McpError> {
        let n = limit.unwrap_or(20);
        let quiet = self.quiet.load(std::sync::atomic::Ordering::Relaxed);
        // In quiet phase a pane sees its OWN posts and the chair's, never a sibling's. Chair
        // lines carry the assignment, so a pane is never cut off from its own work; what it
        // cannot see is what another pane concluded, which is the only thing that costs it
        // independence.
        let mine = self.identity.clone();
        let visible = |e: &BoardEntry| -> bool {
            if !quiet { return true; }
            // `chair` is the AUDIT author — every chair verb and every refusal posts under it,
            // and a pane must always be able to see what was done to the room.
            //
            // There is deliberately no exemption for the Main pane's own post_board lines. The
            // first version guessed `e.pane == "M"` and that matched nothing: the pane NAME is
            // "M" but its letter in letters.json is "C", and the mount uses the letter. A guess
            // that reads like an exemption and silently exempts nobody is worse than no
            // exemption, and it took one live read to expose.
            //
            // So during quiet the chair's board posts are withheld like anyone else's, which is
            // correct: assignments reach a pane through chair_inject, not the board, and the
            // chair reads the durable board.jsonl from disk rather than through this verb.
            e.pane == "chair" || mine.as_deref() == Some(e.pane.as_str())
        };
        // FILTER FIRST, THEN PAGE. The first version took the last `limit` raw entries and
        // filtered afterwards, which A measured on the live board: a pane's own history gets
        // evicted from its own view by sibling traffic it is not allowed to see. Post nothing
        // while siblings post twenty and a default read returns zero of YOUR lines and
        // "20 withheld". Withholding a sibling's line is the design; withholding yours because
        // of theirs is a side effect of cutting before filtering.
        //
        // And the withheld count is over the WHOLE board, not the page. Counted per-page it
        // understates without bound — a pane that has posted twenty times reads "withheld: 0",
        // which parses as "nothing is being kept from you" while sixty sibling lines sit behind
        // the window.
        let (lines, withheld, total): (Vec<String>, usize, usize) = {
            let q = crate::harvest_guard::recover(self.board.lock());
            let total = q.len();
            let mine_all: Vec<&BoardEntry> = q.iter().filter(|e| visible(e)).collect();
            let hidden = total - mine_all.len();
            let start = mine_all.len().saturating_sub(n);
            (mine_all.into_iter().skip(start)
                 .map(board_line).collect(),
             hidden, total)
        };
        // "(board is empty)" was a FLAT UNTRUTH at limit 0 and whenever a pane had posted
        // nothing: 70 entries on the board, 61 withheld, and the reader told the record was
        // empty — in the same response whose whole purpose is to promise it is not being lied
        // to. Withholding is permitted here; misstating the record is not, and the difference
        // is the entire justification for the phase gate existing.
        let mut body = if !lines.is_empty() {
            lines.join("\n")
        } else if total == 0 {
            "(board is empty)".to_string()
        } else {
            format!("(no lines of your own in this window — the board holds {total} entr{})",
                    if total == 1 { "y" } else { "ies" })
        };
        if quiet {
            // Say it, every time. A filtered board that does not announce itself is a false
            // record, and the point of the phase is independence, not deception.
            // SAY WHAT THE COUNT IS OVER. A said it plainly on the first live run: the number is
            // WINDOW-relative, not board-relative -- it counts inside the `limit` you asked for,
            // and read as a board total it understates the withholding by however much history
            // sits outside the window. A bare "24 withheld" is the same failure this room keeps
            // finding: a number published without its boundary, read as meaning the most it
            // could mean. Third time today, and this one is in the tool that tells panes what
            // they cannot see.
            body.push_str(&format!(
                "\n\n-- QUIET PHASE: {withheld} of {total} board entries withheld — that is the \
                 WHOLE board, not this page, so the number does not shrink by asking for less. \
                 You are producing independently; siblings' findings unlock when the chair \
                 reopens the board. Your own posts and the chair's audit lines are never \
                 withheld, and are paged by `limit` after filtering rather than before.\n\
                 -- WHAT THIS IS NOT: a boundary. It filters THIS verb. data/board.jsonl is \
                 plain-readable by any pane with a shell, so quiet phase is a discipline aid, \
                 not isolation — the same honest limit the chair token carries. B established \
                 it by breaking its own quiet phase doing a disk check the chair asked for.",
            ));
            if mine.is_none() {
                body.push_str(
                    "\n-- Your connection carries no identity, so nothing could be shown as \
                     yours. Relaunch through this pane's own MCP config to be attributable.");
            }
        }
        Ok(CallToolResult::success(vec![Content::text(body)]))
    }

    #[tool(description = "EXTRACTIVE READER (L395; every seat): ask a question of ONE file and get back only the lines that answer it, verbatim with their line numbers. Claude Haiku 5.5 picks the line ranges; the code checks each range against the file and quotes it. You never get model prose: an answer that is not ranges, or names a line the file does not have, comes back as an error. Use it for a big file where you need a part; Read a range when you already know where. Refused before any call: a path into the private folder, a directory, a missing, empty or binary file, a file carrying a credential's shape, a file too big for 4 calls, and a missing CONSONANCE_HAIKU_API_KEY. Each call is billed to the Console org's API credit and logged with its tokens and dollars.")]
    async fn haiku_read(
        &self,
        Parameters(HaikuReadArgs { path, question }): Parameters<HaikuReadArgs>,
    ) -> Result<CallToolResult, McpError> {
        let Some(root) = crate::repo_root() else {
            return Ok(CallToolResult::success(vec![Content::text(
                "haiku_read: this machine's lighthouse checkout was not found (room_path in ~/.consonance.json), so the reader cannot run",
            )]));
        };
        let out = tokio::task::spawn_blocking(move || haiku_read_run(&root, &path, &question))
            .await
            .unwrap_or_else(|e| format!("haiku_read: the reader's thread failed ({e})"));
        Ok(CallToolResult::success(vec![Content::text(out)]))
    }
}

#[tool_handler(router = self.tool_router)] // the list this connection was given; left out, it answers with every verb
impl ServerHandler for ConsonanceMcp {
    fn get_info(&self) -> ServerInfo {
        // ServerInfo is #[non_exhaustive] — build from Default, then set fields.
        let mut info = ServerInfo::default();
        info.capabilities = ServerCapabilities::builder().enable_tools().build();
        if self.identity.as_deref() == Some(THIRD_PLACE_MOUNT) {
            info.instructions = Some(
                "One verb, call_librarian: when something learned here belongs to the work, write it to a file and send the librarian \
                 a POINTER to that file (its path), never the thing in prose. The system marks it [third-place]. Nothing comes back \
                 through this, and nothing reaches in: this is a way out, not a way in."
                    .to_string(),
            );
            return info;
        }
        info.instructions = Some(
            "Consonance committee control plane: post_board / read_board over one board shared across instances. \
             Your posts are attributed by your CONNECTION, not by what you claim — the tag argument is a \
             courtesy, the mount is the fact. The board has a PHASE: in QUIET you may post but you see only \
             your own lines and the chair's, so independent work stays independent; the withheld count is \
             always shown, never hidden. In OPEN the full board is readable and panes can catch each other. \
             The chair_* verbs are token-gated to the Main orchestrator and audited to the board — committee \
             members use raise_pull, never chair verbs. One exception, and it is gated by MOUNT rather than \
             by token: call_chair, which speaks into the Main orchestrator and nowhere else. The LIBRARIAN \
             seat has it by its mount. It carries no target argument, so it cannot be pointed anywhere; from \
             any other mount it is refused and the refusal is posted. A COMMITTEE PANE rings neither the chair \
             nor the lander: it hands back with hand_on, and the lap's registered graph carries the hand-back \
             (the next pane's packet; Harmonia once the pass is in, a red's record with it; MAIN only when \
             Harmonia is not awake); a pane's call_chair \
             or call_librarian is refused, told to use hand_on, and posted. call_librarian is Harmonia's and \
             the Third Place's (only Harmonia's landing reaches the librarian), labelled \
             [pane:<letter>] from your mount and gated by the ADDRESS TABLE of who-may-speak-to-whom — a \
             mount with no row is refused and the refusal is posted. Send a pointer to the file you wrote, \
             not the finding in prose."
                .to_string(),
        );
        info
    }
}

/// Absolute path to the shared, UNIDENTIFIED MCP config. Kept working on purpose: a pane
/// launched before per-pane identity existed still connects through it, and its posts land as
/// `unattributed` so the size of the remaining gap stays readable.
pub fn config_path() -> std::path::PathBuf {
    data_dir().join("mcp.consonance.json")
}

/// The config for one identity. The pane launched with this file posts as `letter`, and cannot
/// say otherwise — the mount point is chosen by whoever spawned it, not by the caller.
pub fn config_path_third_place() -> std::path::PathBuf {
    data_dir().join("mcp.consonance.third-place.json")
}

/// L369 (pane C): Harmonia's config, naming `/mcp/harmonia`. The spawn hands it to the pane whose id is O's `HARMONIA_SID`.
pub fn config_path_harmonia() -> std::path::PathBuf {
    data_dir().join("mcp.consonance.harmonia.json")
}

pub fn config_path_for(letter: char) -> std::path::PathBuf {
    data_dir().join(format!("mcp.consonance.{letter}.json"))
}

#[cfg(test)]
mod tests {
    use super::*;

    /// This file's own source, normalised. CRLF on disk, and a raw `\n}\n` terminator silently
    /// swallows the rest of the FILE when it does not match — measured on main.rs the same night.
    fn body_of(header: &str) -> String {
        let src = std::fs::read_to_string("src/mcp.rs")
            .expect("read own source")
            .replace("\r\n", "\n");
        let f = src
            .split(header)
            .nth(1)
            .unwrap_or_else(|| panic!("{header} moved — re-point this test"))
            .to_string();
        f.split("\n    }\n").next().unwrap_or(&f).to_string()
    }

    /// DELIVERY, not unit. `seat_role_from` is tested in main.rs and proves nothing about whether
    /// the board actually asks. Before 2026-08-24 this site read `role: "committee"` for every
    /// mount, so no seat was distinguishable by role on the read path and the librarian read its
    /// own correct attribution as a defect.
    #[test]
    fn post_board_stamps_the_calling_seat_rather_than_a_constant() {
        let b = body_of("async fn post_board(");
        assert!(b.contains("role: self.seat()"),
            "post_board must stamp the seat the connection belongs to");
        assert!(!b.contains("role: \"committee\".to_string()"),
            "a hardcoded role here makes every mount look alike, which is the defect this replaced");
    }

    /// The librarian's verb must be gated, and gated on the MOUNT. A token here would be
    /// payload-identity — the thing this file rejects twice in its own prose (:497, :517).
    #[test]
    fn call_chair_is_gated_on_the_mount() {
        let b = body_of("async fn call_chair(");
        assert!(b.contains("auth_librarian("),
            "call_chair must be gated — an ungated acting verb is reachable from every pane");
        assert!(!b.contains("token"),
            "the gate must be the mount, not a token the caller can present");
    }

    /// The panes' verb is gated on the ADDRESS TABLE, resolved from the mount — no token, no
    /// target, no self-declared seat. Mirror of the test above, for row 2.
    #[test]
    fn call_librarian_is_gated_on_the_address_table() {
        let b = body_of("async fn call_librarian(");
        assert!(b.contains("auth_address(\"call_librarian\")"),
            "call_librarian must be gated on the table — an ungated acting verb is reachable from every seat");
        assert!(!b.contains("token"), "the gate must be the mount's row, not a token the caller can present");
        assert!(!b.contains("target"), "a target argument is the thing this verb must not have");
    }

    /// The table gate itself: it asks the table and nothing else, and a refusal reaches the board.
    /// `call_chair` is NOT routed through it yet (leg-2 order) — pinned so the migration is a
    /// deliberate edit to this test and not a drift.
    #[test]
    fn the_address_gate_asks_the_table_and_audits_refusals() {
        let b = body_of("fn auth_address(");
        assert!(b.contains("crate::address_row("), "the gate must consult the address table");
        assert!(!b.contains("== \"librarian\"") && !b.contains("== \"committee\""),
            "no seat literal here — the table is the only place a row may exist");
        assert!(b.contains("board_push("), "a refused acting verb must land on the board");
        // AMENDED L307 (O), by name: the rule changed. His 2026-12-06 06:49 workchain gives panes call_chair by a table row (row 4),
        // so call_chair now asks the table for every seat but the librarian, whose own mount gate is kept (workchain_row_tests).
        let cc = body_of("async fn call_chair(");
        assert!(cc.contains("self.auth_librarian(\"call_chair\")") && cc.contains("self.auth_address(\"call_chair\")"),
            "call_chair: the librarian by its mount gate, every other seat by the address table");
    }

    /// The gate itself: exactly the librarian seat, and a refusal that reaches the board. The
    /// audit is what enforces this, since the mount gate is a discipline boundary and not a
    /// security one — mcp.rs:211 says so about the token and it is equally true here.
    #[test]
    fn the_librarian_gate_admits_one_seat_and_audits_refusals() {
        let b = body_of("fn auth_librarian(");
        assert!(b.contains("== \"librarian\""), "the gate must name the seat it admits");
        assert!(b.contains("board_push("), "a refused acting verb must land on the board");
    }

    // NOTE: REFUSALS is a process-global — each test uses its own verb name for isolation.

    #[test]
    fn first_refusal_posts_immediately() {
        assert_eq!(refusal_should_post("test_verb_first", 1_000_000), Some(0));
    }

    #[test]
    fn repeats_inside_the_window_are_absorbed_then_reported() {
        let t = 2_000_000;
        assert_eq!(refusal_should_post("test_verb_burst", t), Some(0));
        assert_eq!(refusal_should_post("test_verb_burst", t + 1_000), None);
        assert_eq!(refusal_should_post("test_verb_burst", t + 2_000), None);
        // window rolls over: posts again, carrying the two absorbed repeats
        assert_eq!(refusal_should_post("test_verb_burst", t + REFUSAL_WINDOW_MS), Some(2));
    }

    #[test]
    fn verbs_throttle_independently() {
        let t = 3_000_000;
        assert_eq!(refusal_should_post("test_verb_a", t), Some(0));
        // a different verb inside verb_a's window still posts its own first line
        assert_eq!(refusal_should_post("test_verb_b", t + 1_000), Some(0));
    }

    // ── ONE STATION: the keeper's rule, 2026-09-02 (fe15030) ─────────────────────────────
    //
    // THE MATRIX IS THE BAR — every verb against every holder value, because a single test
    // covering all three verbs goes green over two live holes, which is the fixture failure
    // this room has hit six times in two nights. The three WIRING tests below are separate
    // for the same reason: one mutant per verb, each caught by its own assertion.
    //
    // AMENDED 2026-09-06 (P-LIB-CHANNEL): `call_chair` left this table. It is the GATED verbs,
    // not the acting verbs — the difference is now load-bearing and `ACTING_VERBS` is the
    // universe the exemption is measured against.

    const STATION_VERBS: [(&str, &str); 2] = [
        ("chair_inject", "chair"),
        ("call_librarian", "panes"),
    ];

    // ── THE EXEMPTION, and the mutant the chair asked for ────────────────────────────────
    //
    // MEASURED CAUSE (librarian/2026-09-06.md, 04:00): 4 `call_chair REFUSED OUT OF TURN` and
    // 39 raised hands in one night, because the librarian's only unclicked channel to the chair
    // is open exactly when an open lap names the librarian as holder — which, after every
    // hand-off, is not when the librarian has something to say. Receipt (3) of A's four
    // (`lap_holders.rs`) is the deadlock in its pure form: to reach the librarian the chair must
    // become newest holder, and becoming newest holder shuts the panes' return path.
    //
    // WHY THE GUARD IS THE WRONG LOCK FOR THIS ONE VERB, and it is one argument, not a mood:
    // the guard's stated job is "nothing renders into a working seat" (`auth_station`'s own
    // doc). THE INBOX ENFORCES THAT DIRECTLY at `main.rs` `gate_or_queue`, which `call_chair`'s
    // actuator calls (`librarian_call_exec`, main.rs:7232) — quiescence, empty composer, no
    // turn in flight, queue and never splice. So this gate is a second lock on a door the
    // inbox holds, and its whole remaining cost is the deadlock above.
    //
    // WHAT THE EXEMPTION DOES **NOT** BUY, stated here because it is the honest residual and
    // not a footnote: the inbox's hold is BOUNDED (`MAX_HOLD_MS` 240s) and force-delivers past
    // it. A chair turn longer than four minutes can therefore still be spliced by a librarian
    // call that the guard would have refused outright. That is C's P-READY-SIGNAL (chunk 1c),
    // not this packet — and it is the price, named before the exemption lands rather than
    // discovered after.

    /// Every ACTING verb in this file, gated or not. The exemption is a property of a KNOWN
    /// universe rather than of whatever a reader remembers, so widening it is arithmetic.
    const ACTING_VERBS: [&str; 3] = ["chair_inject", "call_librarian", "call_chair"];

    /// RED FIRST — the refusal itself, as an assertion. This is the 04:00 case: the chair holds
    /// the only open lap (the ordinary state after every hand-off) and the librarian has a
    /// correction to carry. Before the exemption this is `false` four times a night.
    #[test]
    fn the_librarian_reaches_the_chair_while_the_chair_holds_the_lap() {
        assert!(
            ConsonanceMcp::station_allows("call_chair", true, &["chair".to_string()]),
            "call_chair refused while the chair holds the lap — this is the 4 refusals and the \
             39 clicked hands of 2026-09-06, and the deadlock A's receipt (3) proved unreachable \
             by any ordering"
        );
        // and the case the deadlock is actually made of: the panes hold their lap, the chair
        // holds its own, and the librarian holds nothing because it is between legs.
        assert!(
            ConsonanceMcp::station_allows("call_chair", true, &["panes".to_string(), "chair".to_string()]),
            "call_chair must not need a lap of its own to hand back"
        );
    }

    /// THE MUTANT THAT MATTERS MOST (the chair's words): make the exemption WIDE and this goes
    /// red. The guard exists because nine out-of-turn refusals were CORRECT; one lock is being
    /// removed because a better one exists, not because locks are bad.
    #[test]
    fn the_exemption_is_exactly_one_verb_wide() {
        let exempt: Vec<&str> = ACTING_VERBS
            .iter()
            .copied()
            .filter(|v| ConsonanceMcp::required_station(v).is_none())
            .collect();
        assert_eq!(
            exempt,
            vec!["call_chair"],
            "exactly ONE acting verb may be exempt from the station guard, and it is the \
             librarian's target-less return channel. Anything else here is an exemption that \
             generalised quietly, which is how a guard dies."
        );
        // stated the other way round, so a table typo that drops a row cannot pass by
        // rearranging the first assertion's vector
        assert_eq!(ConsonanceMcp::required_station("chair_inject"), Some("chair"),
            "the chair may still not inject out of turn — nothing renders into a working pane");
        assert_eq!(ConsonanceMcp::required_station("call_librarian"), Some("panes"),
            "a hand-back landing mid-turn is the failure that produced the rule");
    }

    /// The exemption must take the STATION gate and nothing else. `call_chair` is reachable
    /// from any mount if `auth_librarian` goes with it, and then the librarian's channel is
    /// every pane's channel — the widening this packet must not commit while removing a lock.
    #[test]
    fn the_exemption_does_not_take_the_mount_gate_with_it() {
        let b = body_of("async fn call_chair(");
        assert!(b.contains("auth_librarian(\"call_chair\")"),
            "the mount gate must survive the station exemption — it is what makes this verb the \
             librarian's and not everyone's");
        assert!(!b.contains("auth_station("),
            "the station gate must be GONE from the body, not called and ignored: a call whose \
             result cannot change anything is a guard that reads as present and is not");
        assert!(!b.contains("token"), "still the mount, never a token the caller presents");
    }

    #[test]
    fn each_verb_is_allowed_by_exactly_one_holder() {
        for (verb, want) in STATION_VERBS {
            for holder in ["chair", "panes", "librarian"] {
                let allowed = ConsonanceMcp::station_allows(verb, true, &[holder.to_string()]);
                assert_eq!(allowed, holder == want,
                    "{verb} with holder {holder}: expected {}, got {allowed}", holder == want);
            }
        }
    }

    /// L368: under `fanout` both gated verbs pass: the chair's injects for the lap and the lander's call_librarian.
    #[test]
    fn under_fanout_chair_inject_and_call_librarian_both_pass() {
        let f = ["fanout".to_string()];
        assert!(ConsonanceMcp::station_allows("chair_inject", true, &f), "the chair dispatches N times on a fanout lap");
        assert!(ConsonanceMcp::station_allows("call_librarian", true, &f), "the lander rings the librarian on it");
        assert_eq!(ConsonanceMcp::required_station("call_chair"), None, "builders ring the chair through no station gate");
    }

    /// L368: the debt gate is silent under `fanout`, and reads every other holder as before.
    #[test]
    fn the_debt_gate_is_silent_under_fanout() {
        use crate::lap_holders::LapState;
        assert!(!debt_gate_applies(Some(&LapState::Open(Some("fanout".into()))), Some("panes")), "the served lap is fanout");
        assert!(!debt_gate_applies(None, Some("fanout")), "no lap named, the newest open row is fanout");
        assert!(debt_gate_applies(Some(&LapState::Open(Some("panes".into()))), Some("fanout")), "the served lap is the panes': read it");
        assert!(debt_gate_applies(None, Some("panes")), "and every case without fanout reads it, as before");
        assert!(debt_gate_applies(Some(&LapState::Unknown), None));
    }

    /// BAR 4, AND IT IS THE ONE THAT DECIDES WHETHER THE FIRST FREESTYLE NIGHT LOOKS BROKEN.
    /// No open lap = no station = everything allowed. BUILDING.md's cut, asserted rather than
    /// assumed, for every verb including ones with no station at all.
    #[test]
    fn with_no_open_lap_every_verb_is_allowed() {
        for (verb, _) in STATION_VERBS {
            assert!(ConsonanceMcp::station_allows(verb, false, &[]),
                "{verb} must be allowed when no lap is open — freestyle is not gated");
            assert!(ConsonanceMcp::station_allows(verb, false, &["panes".to_string()]),
                "{verb}: a stale holder on a CLOSED lap must not gate anything");
        }
        assert!(ConsonanceMcp::station_allows("post_board", true, &["panes".to_string()]),
            "a verb with no station is never gated by this");
    }

    /// A row that carries no holder cannot say whose turn it is, and unknown does not get to
    /// mean yes — the `unknown`-renders-as-`idle` failure, refused here by construction.
    #[test]
    fn an_open_lap_with_no_holder_refuses_the_stationed_verbs() {
        for (verb, _) in STATION_VERBS {
            assert!(!ConsonanceMcp::station_allows(verb, true, &[]), "{verb} on a holderless open lap");
        }
    }

    #[test]
    fn the_station_table_names_one_holder_per_verb() {
        for (verb, want) in STATION_VERBS {
            assert_eq!(ConsonanceMcp::required_station(verb), Some(want));
        }
        assert_eq!(ConsonanceMcp::required_station("post_board"), None);
        assert_eq!(ConsonanceMcp::required_station("chair_status"), None);
    }

    // ── THE THREE WIRING TESTS — one per verb, one mutant each ────────────────────────────

    #[test]
    fn chair_inject_is_gated_on_the_station() {
        let b = body_of("async fn chair_inject(");
        // AMENDED BY NAME (D621, 2026-11-02): chair_inject asks the gate about the lap it serves
        // AMENDED AGAIN (D621 bounce): the lap goes with how it was found, an explicit argument as Named
        assert!(b.contains("auth_station_for(\"chair_inject\", lap.as_ref().map(|(l, s)| (l.as_str(), *s)))"),
            "chair_inject must refuse out of turn — nothing renders into a working pane");
        assert!(b.contains("crate::lap_holders::lap_of_text(&text)"), "with no lap argument, the lap is read from the packet");
        assert!(b.contains(".map(|l| (l, crate::lap_holders::LapSource::Named))"), "an explicit lap argument is Named, never Inferred");
    }

    /// D749 WIRING: the chair's own out-of-turn dispatch asks `chair_dispatch` on the ledger's state first; a Retake writes its
    /// row to lap.jsonl (and refuses, delivering nothing, when it cannot) before the delivery; only a Refuse asks the old gate;
    /// after the delivery the lap is handed back. The two writes' behaviour is the `d749_` helper tests below.
    #[test]
    fn d749_chair_inject_retakes_the_baton_before_it_delivers() {
        let b = body_of("async fn chair_inject(");
        let at = |s: &str| b.find(s).unwrap_or_else(|| panic!("chair_inject lost: {s}"));
        let gate = at("crate::lap_holders::chair_dispatch(crate::chain_state().open, &crate::chain_holders(), lap_now.as_ref()");
        let write = at("if let Err(refusal) = write_retake(&crate::data_dir().join(\"lap.jsonl\"), &l, from.as_deref(), now_ms()) {");
        let fail = at("return Ok(CallToolResult::success(vec![Content::text(refusal)]));");
        let keep = at("retaken = from.map(|f| (l, f));");
        let refuse_arm = at("crate::lap_holders::ChairDispatch::Refuse => {");
        let refuse = at("if !self.auth_station_for(\"chair_inject\", lap.as_ref().map(|(l, s)| (l.as_str(), *s))) {");
        let send = at("self.send_chair(");
        let back = at("let out = hand_back_after_ring(&crate::data_dir().join(\"lap.jsonl\"), out, retaken, now_ms());");
        assert!(b.contains("crate::lap_holders::ChairDispatch::Deliver => {}"), "an allowed dispatch goes on untouched");
        assert!(gate < write && write < fail && fail < keep && keep < send && send < back,
            "order must be chair_dispatch < write_retake < its refusal < retaken kept < delivery < hand back");
        // D749 pass 3 (rule changed): the retake's board line goes out once the dispatch has, no longer before the gates.
        let post = &b[send..back];
        assert!(post.contains("board_push(&self.board, BoardEntry {") && b[fail..keep].contains("the app retook its baton for the chair\""),
            "a retake is posted to the board once the delivery went out");
        assert!(refuse_arm < refuse && refuse < send, "the old refusal is asked in the Refuse arm only, before the delivery");
    }

    fn d749_ledger(name: &str) -> std::path::PathBuf {
        let dir = std::env::temp_dir().join(format!("d749-{name}-{}-{}", std::process::id(), now_ms()));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn d749_rows(path: &std::path::Path) -> Vec<serde_json::Value> {
        std::fs::read_to_string(path).unwrap().lines().map(|l| serde_json::from_str(l).unwrap()).collect()
    }

    #[test]
    fn d749_write_retake_puts_the_chairs_retake_row_in_the_ledger() {
        let dir = d749_ledger("retake");
        let ledger = dir.join("lap.jsonl");
        assert_eq!(write_retake(&ledger, "D9", Some("panes"), 7), Ok(()));
        let rows = d749_rows(&ledger);
        let _ = std::fs::remove_dir_all(&dir);
        assert_eq!(rows.len(), 1, "one row");
        assert_eq!(rows[0], crate::lap_holders::retake_row("D9", Some("panes"), 7), "the retake row, holder chair, gate retake");
        assert_eq!(rows[0]["holder"], "chair");
    }

    #[test]
    fn d749_write_retake_refuses_and_names_the_hand_command_when_the_ledger_cannot_be_written() {
        let dir = d749_ledger("retake-fail");
        let e = write_retake(&dir, "D9", Some("panes"), 7).expect_err("a directory is not a writable ledger");
        let _ = std::fs::remove_dir_all(&dir);
        assert!(e.starts_with("refused: OUT OF TURN on lap D9"), "{e}");
        assert!(e.contains("nothing was delivered"), "{e}");
        assert!(e.contains("node consonance/tools/lap-row.js --stage D9 working --holder chair --by chair"), "{e}");
    }

    #[test]
    fn d749_hand_back_after_ring_returns_the_lap_to_the_station_it_was_taken_from() {
        let dir = d749_ledger("back");
        let ledger = dir.join("lap.jsonl");
        let out = hand_back_after_ring(&ledger, "delivered".to_string(), Some(("D9".to_string(), "panes".to_string())), 8);
        let rows = d749_rows(&ledger);
        let _ = std::fs::remove_dir_all(&dir);
        assert_eq!(out, "delivered", "the chair's result is the delivery's, unchanged");
        assert_eq!(rows, vec![crate::lap_holders::return_row("D9", "panes", 8)], "one return row, holder panes");
    }

    #[test]
    fn d749_hand_back_after_ring_writes_nothing_without_a_retake() {
        let dir = d749_ledger("none");
        let ledger = dir.join("lap.jsonl");
        let out = hand_back_after_ring(&ledger, "delivered".to_string(), None, 8);
        let written = ledger.exists();
        let _ = std::fs::remove_dir_all(&dir);
        assert_eq!(out, "delivered");
        assert!(!written, "no retake, no row");
    }

    #[test]
    fn d749_hand_back_after_ring_reports_a_failed_write_without_undoing_the_delivery() {
        let dir = d749_ledger("back-fail");
        let out = hand_back_after_ring(&dir, "delivered".to_string(), Some(("D9".to_string(), "panes".to_string())), 8);
        let _ = std::fs::remove_dir_all(&dir);
        assert!(out.starts_with("delivered\n\nWARNING: lap D9 could not be handed back to panes"), "{out}");
        assert!(out.contains("node consonance/tools/lap-row.js --stage D9 working --holder panes --by chair"), "{out}");
    }

    /// D749 pass 3: after the retake row, every early `return` before the delivery hands the lap back first, so a refused dispatch
    /// leaves the baton where it was. The retake's own write failure and the Refuse arm come before the row exists and are not read.
    #[test]
    fn d749_every_return_after_the_retake_hands_the_lap_back_first() {
        let b = body_of("async fn chair_inject(");
        // From the first statement after the station gate's match (so the Retake arm's write is behind it, and the Refuse arm's
        // own OUT OF TURN return, which no retake precedes, is not in it) to the delivery.
        let from = b.find("let served = lap.as_ref().and_then(|(l, _)| crate::chain_lap_state(l));").expect("chair_inject lost the debt gate's read");
        let to = b.find("self.send_chair(").expect("chair_inject lost its delivery");
        assert!(b.find("retaken = ").map_or(false, |k| k < from), "control: the retake is bound before the span");
        let span = &b[from..to];
        let returns: Vec<&str> = span.match_indices("return ").map(|(i, _)| span[i..].split(';').next().unwrap_or("")).collect();
        assert!(returns.len() >= 3, "the debt, seal and trailer gates' returns were not found ({} returns)", returns.len());
        for r in &returns {
            assert!(r.contains("hand_back_after_ring(&crate::data_dir().join(\"lap.jsonl\"), "), "a return after the retake does not hand the lap back: {r}");
            // The call alone is not the hand-back: given None in place of the retake, it drops the lap (and the debt gate has no behaviour test).
            assert!(r.contains(", retaken, now_ms())"), "a return after the retake hands back without the retake: {r}");
        }
        assert!(!span.contains("retake_line") && b.find("if let Some(line) = retake_line {").map_or(false, |k| k > to),
            "the retake's board line goes out only once the dispatch has gone out");
    }

    /// D749 pass 3: in a scratch room whose ledger has `lap` open and held by `holder`, the chair (token "t") dispatches `text` on
    /// `lap`. Returns the room, still held so its ledger and board can be read, and the chair's reply.
    fn d749_inject_in_room(lap: &str, holder: &str, text: &str, seal: Option<&str>) -> (super::BoardRoom, String) {
        let room = super::BoardRoom::take();
        std::fs::write(room.data.join("lap.jsonl"), format!("{}\n", crate::lap_holders::return_row(lap, holder, 1000))).expect("the room's ledger");
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        let s = ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), None, Arc::new(std::sync::atomic::AtomicBool::new(false)));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let r = rt
            .block_on(s.chair_inject(Parameters(ChairInjectArgs {
                token: "t".into(),
                target: "zz-d749".into(),
                text: text.into(),
                seal: seal.map(|x| x.to_string()),
                lap: Some(lap.into()),
            })))
            .unwrap();
        let out = r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n");
        (room, out)
    }

    fn d749_retakes(room: &super::BoardRoom) -> usize {
        std::fs::read_to_string(room.data.join("lap.jsonl")).unwrap_or_default().lines().filter(|l| l.contains("\"gate\":\"retake\"")).count()
    }

    #[test]
    fn d749_a_trailer_refusal_after_a_retake_leaves_the_laps_holder_as_it_was() {
        let (room, out) = d749_inject_in_room("D9749", "panes", "zz-d749 probe, no trailer", None);
        assert!(out.starts_with("refused by the NEXT-trailer gate"), "control: the trailer gate refused: {out}");
        assert_eq!(d749_retakes(&room), 1, "control: the app retook the baton before the trailer gate");
        assert_eq!(crate::chain_lap_state("D9749"), Some(crate::lap_holders::LapState::Open(Some("panes".to_string()))), "the lap is still the panes'");
    }

    #[test]
    fn d749_a_seal_refusal_after_a_retake_leaves_the_laps_holder_as_it_was() {
        let (room, out) = d749_inject_in_room("D9749", "panes", "zz-d749 probe\nNEXT: A hand_on when done", Some("none"));
        assert!(out.contains("CARRIES NO REASON"), "control: the seal gate refused: {out}");
        assert_eq!(d749_retakes(&room), 1, "control: the app retook the baton before the seal gate");
        assert_eq!(crate::chain_lap_state("D9749"), Some(crate::lap_holders::LapState::Open(Some("panes".to_string()))), "the lap is still the panes'");
    }

    #[test]
    fn d749_a_dispatch_refused_after_a_retake_posts_no_line_that_it_was_delivered() {
        let (room, _) = d749_inject_in_room("D9749", "panes", "zz-d749 probe, no trailer", None);
        let board = std::fs::read_to_string(room.data.join("board.jsonl")).unwrap_or_default();
        assert!(board.contains("REFUSED BY THE NEXT-TRAILER GATE"), "control: the refusal reached the room's board: {board}");
        assert!(!board.contains("retook its baton"), "a refused dispatch was posted as delivered: {board}");
    }

    /// Control for the three above: a retaken dispatch that passes every gate goes out, posts the retake's line, and hands the lap back.
    #[test]
    fn d749_a_retaken_dispatch_that_goes_out_posts_its_line_and_hands_the_lap_back() {
        let (room, _) = d749_inject_in_room("D9749", "panes", "zz-d749 probe\nNEXT: A hand_on when done", None);
        let board = std::fs::read_to_string(room.data.join("board.jsonl")).unwrap_or_default();
        assert_eq!(d749_retakes(&room), 1, "the app retook the baton");
        assert!(board.contains("lap D9749 was held by panes; the app retook its baton for the chair"), "the retake's line: {board}");
        assert_eq!(crate::chain_lap_state("D9749"), Some(crate::lap_holders::LapState::Open(Some("panes".to_string()))), "the lap went back to the panes");
    }

    // THE MARKS AND THE APP'S OWN ROW PAIR. Driven through the verbs in a scratch room whose one lap a station holds by a row written
    // by hand: what the retake and the return row the app writes around the chair's dispatch do to OWED and RUNG.

    enum Step {
        /// The chair dispatches this text on the lap.
        Dispatch(&'static str),
        /// Harmonia rings the librarian.
        Ring,
        /// Somebody moves the baton by hand to this station.
        Hand(&'static str),
        /// The app's own retake from this station, with its return row still to come.
        AppRetake(&'static str),
        /// The app's return row to this station.
        AppReturn(&'static str),
    }
    const GOES_OUT: &str = "zz-loop probe\nNEXT: A hand_on when done";
    const NO_TRAILER: &str = "zz-loop probe, no trailer";
    /// What a dispatch that passed every gate comes back with here: the room has no actuator to send it to.
    const WENT_OUT: &str = "chair actuator channel is down";

    struct MarksCleared;
    impl MarksCleared {
        fn now() -> MarksCleared {
            *LOOP_MARKS.lock().unwrap() = None;
            MarksCleared
        }
    }
    impl Drop for MarksCleared {
        fn drop(&mut self) {
            *LOOP_MARKS.lock().unwrap() = None;
        }
    }

    /// The reply of each step, in order; empty for a step that only writes a row.
    fn loop_steps(holder: &str, steps: &[Step]) -> Vec<String> {
        const LAP: &str = "D9759";
        let room = super::BoardRoom::take();
        let _marks = MarksCleared::now();
        let ledger = room.data.join("lap.jsonl");
        let by_hand = |h: &str, at: u64| {
            let mut row = crate::lap_holders::return_row(LAP, h, at);
            row["note"] = "by hand".into();
            row
        };
        crate::graph::append_row(&ledger, &by_hand(holder, 1000)).expect("the room's ledger");
        let server = |identity: Option<&str>| {
            let (p, _) = tokio::sync::mpsc::unbounded_channel();
            let (c, _) = tokio::sync::mpsc::unbounded_channel();
            ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|i| i.to_string()), Arc::new(std::sync::atomic::AtomicBool::new(false)))
        };
        let (chair, harmonia) = (server(None), server(Some(HARMONIA_MOUNT)));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let text_of = |r: CallToolResult| r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n");
        steps
            .iter()
            .map(|step| {
                std::thread::sleep(std::time::Duration::from_millis(5)); // no two steps share a millisecond
                match step {
                    Step::Dispatch(text) => text_of(
                        rt.block_on(chair.chair_inject(Parameters(ChairInjectArgs { token: "t".into(), target: "zz-loop".into(), text: text.to_string(), seal: None, lap: Some(LAP.into()) }))).unwrap(),
                    ),
                    Step::Ring => text_of(
                        rt.block_on(harmonia.call_librarian(Parameters(CallLibrarianArgs { text: "landed: exo_memory/handback/zz-loop.md\nNEXT: librarian file it".into() }))).unwrap(),
                    ),
                    Step::Hand(h) => {
                        crate::graph::append_row(&ledger, &by_hand(h, now_ms())).unwrap();
                        String::new()
                    }
                    Step::AppRetake(from) => {
                        write_retake(&ledger, LAP, Some(from), now_ms()).unwrap();
                        String::new()
                    }
                    Step::AppReturn(to) => hand_back_after_ring(&ledger, String::new(), Some((LAP.to_string(), to.to_string())), now_ms()),
                }
            })
            .collect()
    }

    #[test]
    fn a_hand_back_refused_before_the_chairs_dispatch_stops_it_though_the_app_retakes_the_lap() {
        let out = loop_steps("librarian", &[Step::Ring, Step::Dispatch(GOES_OUT)]);
        assert!(out[0].starts_with("refused: OUT OF TURN"), "control: the ring was refused: {}", out[0]);
        assert!(out[1].contains("A HAND-BACK IS OWED"), "the retake cleared the debt: {}", out[1]);
        assert!(out[1].contains("the baton is at: librarian"), "the holder named is the one the lap goes back to: {}", out[1]);
    }

    #[test]
    fn a_dispatch_refused_over_an_owed_hand_back_leaves_the_debt_standing() {
        let out = loop_steps("librarian", &[Step::Ring, Step::Dispatch(GOES_OUT), Step::Dispatch(GOES_OUT)]);
        assert!(out[2].contains("A HAND-BACK IS OWED"), "the refused dispatch's own rows cleared the debt: {}", out[2]);
    }

    #[test]
    fn a_ring_refused_after_a_retaken_dispatch_is_told_the_loop_is_not_coming_back() {
        let out = loop_steps("librarian", &[Step::Dispatch(GOES_OUT), Step::Ring]);
        assert_eq!(out[0], WENT_OUT, "control: the dispatch passed every gate");
        assert!(out[1].contains("NOT COMING BACK ON ITS OWN"), "the return row cleared the ring's mark: {}", out[1]);
    }

    #[test]
    fn a_later_dispatch_a_gate_refuses_does_not_clear_the_mark_of_the_one_that_went_out() {
        let out = loop_steps("librarian", &[Step::Dispatch(GOES_OUT), Step::Dispatch(NO_TRAILER), Step::Ring]);
        assert!(out[1].starts_with("refused by the NEXT-trailer gate"), "control: {}", out[1]);
        assert!(out[2].contains("NOT COMING BACK ON ITS OWN"), "a refused dispatch's row pair cleared the mark: {}", out[2]);
    }

    #[test]
    fn a_row_written_by_hand_still_clears_the_debt() {
        for to in ["panes", "librarian"] {
            let out = loop_steps("librarian", &[Step::Ring, Step::Hand(to), Step::Dispatch(GOES_OUT)]);
            assert_eq!(out[2], WENT_OUT, "moved by hand to {to}");
        }
    }

    /// A ring that lands while the app holds the panes' lap for a dispatch is refused, and seconds later the panes hold the lap again
    /// and can ring: nothing is owed that cannot be delivered.
    #[test]
    fn a_ring_refused_during_the_apps_hold_is_not_owed_once_the_panes_hold_the_lap_again() {
        let out = loop_steps("panes", &[Step::AppRetake("panes"), Step::Ring, Step::AppReturn("panes"), Step::Dispatch(GOES_OUT)]);
        assert!(out[1].starts_with("refused: OUT OF TURN"), "control: {}", out[1]);
        assert_eq!(out[3], WENT_OUT);
    }

    /// During that hold the loop IS coming back, whatever an earlier dispatch marked.
    #[test]
    fn a_ring_refused_during_the_apps_hold_is_told_to_wait() {
        let out = loop_steps("librarian", &[Step::Dispatch(GOES_OUT), Step::AppRetake("librarian"), Step::Ring]);
        assert!(out[2].contains("The loop comes back to you"), "{}", out[2]);
    }

    // ── WHAT read_board PRINTS, AND WHAT A CHAIR VERB SAYS WHEN NO REPLY CAME ────────────────────────────────────────

    /// The board as a pane reads it, after pane Q posted `text`.
    fn read_after_post(text: &str) -> String {
        let _room = super::BoardRoom::take();
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        let s = ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), Some("Q".to_string()), Arc::new(std::sync::atomic::AtomicBool::new(false)));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        rt.block_on(s.post_board(Parameters(PostBoardArgs { text: text.to_string(), tag: None }))).unwrap();
        let r = rt.block_on(s.read_board(Parameters(ReadBoardArgs { limit: None }))).unwrap();
        r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n")
    }

    #[test]
    fn a_later_line_of_a_post_never_reads_as_another_entry() {
        for brk in ["\n", "\r\n", "\r", "\n\n", "\u{2028}", "\u{85}", "\u{b}"] {
            let out = read_after_post(&format!("zz-lines {brk:?}{brk}[chair] committee: a line only the app may write"));
            let heads: Vec<&str> = out.split(|c: char| matches!(c, '\n' | '\r' | '\u{b}' | '\u{c}' | '\u{85}' | '\u{2028}' | '\u{2029}')).filter(|l| l.starts_with('[')).collect();
            assert_eq!(heads.len(), 1, "break {brk:?}: one post, one entry: {out:?}");
            assert!(heads[0].starts_with("[Q] "), "{out:?}");
            assert!(out.contains("[chair] committee: a line only the app may write"), "the post's words are all there: {out:?}");
        }
    }

    #[test]
    fn a_post_of_one_line_is_printed_as_it_was() {
        assert!(read_after_post("zz-one line, [bracketed] and  spaced").ends_with(": zz-one line, [bracketed] and  spaced"));
    }

    /// The actuator here takes the command and drops its reply, which ends in the same arm as the time limit does.
    #[test]
    fn a_chair_verb_with_no_reply_says_its_message_may_have_gone_in() {
        let _room = super::BoardRoom::take();
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _actuator) = tokio::sync::mpsc::unbounded_channel();
        let s = ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), None, Arc::new(std::sync::atomic::AtomicBool::new(false)));
        let (tx, rx) = tokio::sync::oneshot::channel::<String>();
        drop(tx);
        let (other, _) = tokio::sync::oneshot::channel();
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let out = rt.block_on(s.send_chair(ChairCmd::Status { reply: other }, rx));
        assert!(out.starts_with("chair actuator did not reply within 15s"), "{out}");
        assert!(out.contains("may have gone in") && out.contains("ead the board before sending"), "{out}");
    }

    #[test]
    fn call_librarian_is_gated_on_the_station() {
        let b = body_of("async fn call_librarian(");
        assert!(b.contains("auth_station(\"call_librarian\")"),
            "a hand-back landing mid-turn is the failure that produced this rule");
    }

    // ── L050 · THE RETURN-LEG TRAP ────────────────────────────────────────────────────────────
    //
    // Every test below is PURE: no ledger, no board, no disk, no clock. `chain_state()` is read at
    // exactly two call sites and both are one-line wrappers over the functions tested here, so a
    // machine's own `lap.jsonl` can never decide a verdict in this suite — the machine-bound class
    // (`loop/machine_bound_class_2026-08-25.md`) was born from a test that read the real corpus.

    const BATON: u64 = 1_000_000;

    fn marks_at(owed_at: u64, rung_at: u64) -> LoopMarks {
        LoopMarks {
            rung_at,
            rung_target: "A".to_string(),
            owed_at,
            owed_by: "A".to_string(),
        }
    }

    /// RED FIRST. The state the chair created on 2026-09-09: a pane finished, its hand-back was
    /// refused out of turn, and the chair sent MORE work into the same closed room. That must be
    /// refused, and the refusal must NAME THE RECOVERY — a refusal that does not just moves the
    /// stall one step earlier, which is the whole rule this packet is about.
    #[test]
    fn red_first_an_owed_hand_back_refuses_the_next_inject_and_names_the_recovery() {
        let out = owed_refusal_text(Some(BATON), &marks_at(BATON + 5, 0), "L049", &[], 0)
            .expect("a hand-back owed since the baton last moved must refuse the next inject");
        assert!(out.starts_with("refused:"), "it must read as a refusal: {out}");
        assert!(
            out.contains("node consonance/tools/lap-row.js --stage L049 working --holder panes --by chair"),
            "the refusal must print the command that clears it, with the real lap id: {out}"
        );
        assert!(out.contains('A'), "it must name who is owed, so the chair knows which pane is stuck");
    }

    /// THE MUTANT THAT MATTERS MOST — refuse everywhere and this goes red. This gate is for the
    /// closed-room state ONLY. The fan-out at dispatch is three or four injects into panes that
    /// cannot answer yet, and that is the loop working; it must stay legal or the room stops.
    #[test]
    fn an_ordinary_fan_out_is_not_touched() {
        assert_eq!(owed_refusal_text(Some(BATON), &marks_at(0, 0), "L050", &[], 0), None,
            "no debt at all — this is every first inject of every possession, and the correct \
             fan-out is indistinguishable from the trap at this instant");
        assert_eq!(owed_refusal_text(Some(BATON), &marks_at(BATON - 1, 0), "L050", &[], 0), None,
            "a debt from BEFORE the baton last moved was already settled by the row that moved it");
        assert_eq!(owed_refusal_text(Some(BATON), &marks_at(0, BATON + 5), "L050", &[], 0), None,
            "a RUNG mark is not a debt — waking a pane is the loop, not the trap");
    }

    /// DONE VS NEVER-STARTED, at the smallest possible scale and the reason it is its own arm.
    /// `0` is "this never happened", not "this happened at the epoch". Read as a timestamp it is
    /// older than every baton and would clear itself silently; read as an absence it says so.
    #[test]
    fn a_mark_that_never_happened_is_not_a_very_old_mark() {
        assert!(!mark_stands(Some(BATON), 0), "an absent mark must not be read as a stale one");
        assert!(!mark_stands(Some(0), 0), "not even against a zero baton");
        assert!(!mark_stands(None, 0));
        assert!(mark_stands(Some(BATON), BATON + 1), "a real mark after the baton stands");
    }

    /// The same cut `station_allows` makes: NO OPEN LAP MEANS NOTHING IS GATED. Freestyle is not
    /// the loop, and a guard that fires when there is no loop to protect is a guard that teaches
    /// seats to route around it.
    #[test]
    fn no_open_lap_gates_nothing() {
        assert!(!mark_stands(None, BATON + 5), "with no baton there is no possession to be inside of");
        assert_eq!(owed_refusal_text(None, &marks_at(BATON + 5, BATON + 5), "L050", &[], 0), None);
        assert!(
            handback_refusal_text(None, &marks_at(0, BATON + 5), "L050").contains("comes back to you"),
            "with no open lap the old wording stands — there is no trap to name"
        );
    }

    /// THE WINDOW IS THE POSSESSION, NOT A CLOCK — the rule is copied from `lap-row.js`'s ring
    /// gate rather than re-invented, so there is no second definition to drift and no threshold
    /// constant to defend. The boundary is inclusive: a mark stamped in the same millisecond as
    /// the row is inside the possession the row opened.
    #[test]
    fn the_window_is_the_possession_and_the_boundary_is_inclusive() {
        assert!(!mark_stands(Some(BATON), BATON - 1), "one ms before the row is the previous possession");
        assert!(mark_stands(Some(BATON), BATON), "the boundary is inclusive");
        assert!(mark_stands(Some(BATON), BATON + 1));
    }

    /// THE TWO SILENCES, told apart by an ARTIFACT rather than by a guess. Before L050 this verb
    /// told every refused pane "The loop comes back to you" — true in one case and FALSE in the
    /// other, and A obeyed the false one for 29 minutes.
    #[test]
    fn the_two_silences_are_told_apart_and_only_one_says_wait() {
        let not_yet = handback_refusal_text(Some(BATON), &marks_at(0, 0), "L049");
        assert!(not_yet.contains("The loop comes back to you"),
            "with nobody rung this possession, waiting is correct and the old wording is kept");
        assert!(!not_yet.contains("NOT COMING BACK"));

        let trapped = handback_refusal_text(Some(BATON), &marks_at(0, BATON + 5), "L049");
        assert!(trapped.contains("NOT COMING BACK ON ITS OWN"),
            "a pane rung during this possession with the baton still at the chair must be told \
             the loop is not returning — telling it to wait is telling it something false");
        assert!(!trapped.contains("The loop comes back to you"),
            "the two messages must not both be true at once");
    }

    /// THE PANE'S OWN WAY OUT, which has always existed and was never told to the pane that needed
    /// it. `--by` equal to `--holder` is a RETAKE, which lap-row.js allows with no ring, so a
    /// trapped seat can always move the baton itself. The command was printed on the BOARD line —
    /// the one place the trapped seat is not reading. Naming a recovery where the stuck party
    /// cannot see it is not naming it.
    #[test]
    fn the_trapped_pane_is_handed_its_own_legal_exit() {
        let t = handback_refusal_text(Some(BATON), &marks_at(0, BATON + 5), "L049");
        assert!(t.contains("--stage L049 working --holder panes --by panes"),
            "the pane must be given the retake it may legally write itself: {t}");
        assert!(t.contains("--stage L049 working --holder panes --by chair"),
            "and the chair's own move, because either one clears it");
        assert!(t.contains("RETAKE"), "the reason the pane's move is legal must travel with it, or \
             the next seat will not believe it may run it");
    }

    // ── L065 D2: WHEN THE HOLDER IS THE LIBRARIAN ───────────────────────────────────────────────
    // Measured on 2026-09-20: the librarian took L060 at 02:16:13 (`--holder librarian`), and at
    // 02:17:26 mount C's call_librarian was refused OUT OF TURN while C was still appending to an
    // unfiled hand-back. The mark machinery was built for holder == chair. These pin what it does
    // when the holder is someone else, and the first two are FINDINGS pinned as tests, not repairs.

    /// THE DEBT IS CLEARED BY ANY ROW, not only by the row that lets the pane speak. The design says
    /// "the marks clear themselves the moment the recovery row lands"; the mechanism is
    /// `mark_at >= baton_at`, and EVERY baton row moves `baton_at`. Tonight the chair moved L060
    /// librarian -> chair at 02:17:37, eleven seconds after C's refusal: that row cleared the debt
    /// and did not open the panes. Pinned so the next reader does not have to rediscover it.
    #[test]
    fn any_baton_row_clears_the_debt_even_one_that_does_not_open_the_panes() {
        let owed = marks_at(BATON + 5, 0);
        assert!(owed_refusal_text(Some(BATON), &owed, "L060", &["chair".into()], 0).is_some(),
            "the debt stands while the baton has not moved past it");
        assert_eq!(owed_refusal_text(Some(BATON + 6), &owed, "L060", &["chair".into()], 0), None,
            "a LATER row clears the debt whatever it says — including librarian -> chair, which \
             leaves the owed pane exactly as unable to speak as before");
    }

    /// THE PANE-FACING TEXT CANNOT SEE THE HOLDER. Its only discriminator is the RUNG mark, and with
    /// one open lap a successful `chair_inject` requires holder == chair, so any RUNG mark
    /// necessarily predates the row that made the librarian the holder — the trap branch is
    /// unreachable in that shape and the pane is told "the loop comes back to you". That is what C
    /// and one sibling both repeated on the board at 02:17:3x.
    /// **If a later lap teaches this function the holder, change this test deliberately.**
    #[test]
    fn the_pane_facing_refusal_is_holder_blind_and_that_is_the_known_limit() {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let f = src.split("fn handback_refusal_text(").nth(1).expect("moved — re-point this test");
        // The SIGNATURE, not the body: the body prints `--holder panes` inside the retake it hands the pane, so a
        // word-search there answers a different question (my first version of this test failed on exactly that).
        let params = f.split(')').next().unwrap_or(f);
        assert!(!params.contains("holder"), "this function decides on the RUNG mark alone; if it now takes the \
             holder, the L065 finding is fixed and this test should be rewritten to say so: {params}");
        // And the consequence, from the pure function: no mark combination the librarian's
        // possession can produce reaches the trap branch.
        let rung_before_the_row = handback_refusal_text(Some(BATON), &marks_at(0, BATON - 1), "L060");
        assert!(rung_before_the_row.contains("The loop comes back to you"),
            "a ring from the chair's possession is stale the moment the librarian's row lands");
    }

    /// THE QUANTITY TAKES MORE THAN ONE VALUE, checked before the finding above was claimed: with a
    /// SECOND open lap still held by the chair, `chair_inject` is legal (L040: any holder), so a
    /// RUNG mark CAN be stamped after the librarian's row and the trap branch does fire. The finding
    /// is about the one-lap shape, not about the holder being the librarian as such.
    #[test]
    fn with_a_second_lap_held_by_the_chair_the_trap_branch_is_reachable() {
        let t = handback_refusal_text(Some(BATON), &marks_at(0, BATON + 5), "L060");
        assert!(t.contains("NOT COMING BACK ON ITS OWN"),
            "a RUNG mark newer than the newest row reaches the trap branch whoever holds");
    }

    // ── the repair this lap makes: the chair-facing recovery stops asserting state it never read ──

    /// It said "because the baton is at the chair". It never read the holder — the argument was
    /// true of the state L050 was written in and asserted in every other.
    #[test]
    fn the_owed_refusal_says_where_the_baton_actually_is() {
        let t = owed_refusal_text(Some(BATON), &marks_at(BATON + 5, 0), "L060", &["librarian".into()], 0).unwrap();
        // The CLAUSE, not the word: "librarian" also occurs inside "call_librarian" two lines up, and a mutant that
        // put the asserted "chair" back survived this test until the assertion was tightened to the rendered clause.
        assert!(t.contains("the baton is at: librarian"), "the holder it read must appear: {t}");
        assert!(!t.contains("the baton is at: chair") && !t.contains("the baton is at: the chair"),
            "it must not name a holder it did not read: {t}");
    }

    #[test]
    fn a_ledger_that_names_no_holder_is_said_rather_than_guessed() {
        let t = owed_refusal_text(Some(BATON), &marks_at(BATON + 5, 0), "L060", &[], 0).unwrap();
        assert!(t.contains("no open lap names a holder"), "an unknown holder must be said: {t}");
    }

    /// The chair's `--by chair` row needs a ring since the baton moved; the pane's retake never
    /// does. The pane-facing text has carried both since L050 and this one carried only the first,
    /// so a chair whose `--by chair` row was refused had nothing else printed to try.
    #[test]
    fn the_owed_refusal_also_prints_the_retake_that_needs_no_ring() {
        let t = owed_refusal_text(Some(BATON), &marks_at(BATON + 5, 0), "L060", &["chair".into()], 0).unwrap();
        assert!(t.contains("--stage L060 working --holder panes --by panes"), "the retake: {t}");
        assert!(t.contains("RETAKE"), "and why it is legal: {t}");
    }

    /// L040's defect, in the one place its fix was not applied: this lap id is `chain_state().lap`,
    /// the NEWEST open lap, which under several open laps may be a lap the chair never rang on —
    /// and `--by chair` on that lap is refused by lap-row's own ring gate.
    #[test]
    fn the_owed_refusal_warns_when_the_lap_it_names_may_not_be_the_one_rung_on() {
        let many = owed_refusal_text(Some(BATON), &marks_at(BATON + 5, 0), "L060", &["chair".into()], 3).unwrap();
        assert!(many.contains("3 other"), "the reader must be told other laps are open: {many}");
        assert!(many.contains("NEWEST"), "and that this id is the newest row's lap: {many}");
        let one = owed_refusal_text(Some(BATON), &marks_at(BATON + 5, 0), "L060", &["chair".into()], 0).unwrap();
        assert!(!one.contains("NEWEST"), "with one open lap there is nothing to warn about: {one}");
    }

    /// Neither refusal may ever be a bare no. Both arms, checked together, so a future edit that
    /// keeps one and drops the other cannot pass.
    #[test]
    fn every_refusal_this_gate_adds_prints_a_runnable_command() {
        let mut checked = 0;
        for text in [
            owed_refusal_text(Some(BATON), &marks_at(BATON + 1, 0), "L049", &[], 0).unwrap(),
            handback_refusal_text(Some(BATON), &marks_at(0, BATON + 1), "L049"),
        ] {
            assert!(text.contains("node consonance/tools/lap-row.js --stage L049 "),
                "a refusal with no runnable recovery just moves the stall one step earlier: {text}");
            checked += 1;
        }
        assert_eq!(checked, 2, "both refusal arms must be exercised");
    }

    /// THE PROOF THIS GATE'S PLACEMENT RESTS ON, pinned so it cannot be quietly falsified.
    ///
    /// With ONE open lap, `chair_inject` (holder chair) and `call_librarian` (holder panes) can
    /// never both be legal. So every chair_inject — the correct fan-out and the trapping follow-up
    /// alike — necessarily happens while its target cannot answer, and at that instant the two are
    /// the same state. That is why there is no pre-condition on `chair_inject` that separates
    /// them, and why the gate above fires on the pane's refused hand-back instead.
    #[test]
    fn with_one_open_lap_the_chair_and_the_panes_can_never_both_speak() {
        for holder in ["chair", "panes", "librarian", "none", "anything-else"] {
            let h = vec![holder.to_string()];
            let inject = ConsonanceMcp::station_allows("chair_inject", true, &h);
            let handback = ConsonanceMcp::station_allows("call_librarian", true, &h);
            assert!(!(inject && handback),
                "holder {holder:?} let the chair speak AND a pane hand back on one open lap — if \
                 that is ever true, a pre-condition on chair_inject CAN separate the fan-out from \
                 the trap, and this gate belongs at that site instead");
        }
        // And the documented price, stated the other way: with two open laps carrying both
        // stations, both verbs are open at once. That is `lap_holders`' known cost, not a defect
        // here — but it is the one configuration in which the impossibility above does not hold.
        let both = vec!["chair".to_string(), "panes".to_string()];
        assert!(ConsonanceMcp::station_allows("chair_inject", true, &both));
        assert!(ConsonanceMcp::station_allows("call_librarian", true, &both));
    }

    /// WIRING. The pure functions above are worth nothing if the verbs do not call them — the
    /// `call_chair` exemption's own lesson, one screen up: a guard that is called and cannot
    /// change the answer reads as present from every angle except a careful one.
    #[test]
    fn the_trap_gate_is_wired_into_both_verbs() {
        let inject = body_of("async fn chair_inject(");
        assert!(inject.contains("owed_handback_refusal()"),
            "chair_inject must consult the debt gate, or the room stays closed");
        assert!(inject.contains("mark_rung("),
            "chair_inject must leave the RUNG mark — it is the artifact that tells the two \
             silences apart, and nothing else writes it");

        let handback = body_of("async fn call_librarian(");
        assert!(handback.contains("mark_owed("),
            "the refused hand-back must leave the OWED mark — it is the only moment the trap is \
             discriminable, and an unrecorded one is a trap nobody can see");
        assert!(handback.contains("out_of_turn_handback_message()"),
            "the refusal must go through the branching message, not a literal");
        assert!(!handback.contains("The loop comes back to you"),
            "the unconditional wording must be GONE from this body, not merely shadowed: it is \
             false in the trap, and a seat read it and waited 29 minutes");
    }

    /// SUPERSEDED, 2026-09-06, and kept as a named replacement rather than deleted so the
    /// change is legible in one place. It read:
    ///
    /// ```text
    /// fn call_chair_is_gated_on_the_station() {
    ///     assert!(b.contains("auth_station(\"call_chair\")"),
    ///         "the librarian speaks when the librarian is the holder, and not otherwise");
    /// }
    /// ```
    ///
    /// It was RIGHT about the rule it was written for and the rule changed under it. What
    /// replaces the lock is the inbox, on this verb's own actuator path — so the assertion that
    /// matters now is that the hold exists there, which is what this asserts. If
    /// `librarian_call_exec` ever stops calling `gate_or_queue`, the exemption above becomes an
    /// ungated write into a working seat and THIS is the test that says so.
    #[test]
    fn what_replaces_the_station_gate_for_call_chair_is_the_inbox() {
        let src = crate::read_app_src()
            .expect("read the actuator's source")
            .replace("\r\n", "\n");
        let f = src
            .split("fn librarian_call_exec(")
            .nth(1)
            .expect("librarian_call_exec moved — re-point this test");
        let body = f.split("\n}\n").next().unwrap_or(f);
        assert!(
            body.contains("gate_or_queue("),
            "call_chair gave up its station gate on the promise that the inbox holds the same \
             door. If this is red the promise is not kept and the exemption must come back."
        );
        assert!(
            body.contains("MAIN_SID"),
            "and it still addresses the one seat it can address — the exemption rests on this \
             verb being unpointable"
        );
    }

    /// BAR 3: A SILENT REFUSAL IS THE FAILURE THIS ROOM NAMED THREE HOURS AGO. An absent guard
    /// and a passing guard are the same observation from outside; a refusal nobody can see is
    /// the same shape one layer in. The gate must reach the board, and it must name the escape
    /// so a stuck loop is fixable at 3am by someone reading the refusal and nothing else.
    #[test]
    fn a_station_refusal_reaches_the_board_and_names_the_escape() {
        // AMENDED BY NAME (D621, 2026-11-02): the gate's body moved into `auth_station_for` (it reads the lap a call serves); `auth_station` delegates to it.
        let b = body_of("fn auth_station_for(");
        assert!(b.contains("board_push("), "a refused acting verb must land on the board");
        assert!(b.contains("refusal_should_post("), "and on the same throttle as every other gate");
        assert!(b.contains("OUT OF TURN"), "the board line must be greppable as this class");
        assert!(b.contains("lap-row.js"),
            "the refusal must name the command that un-sticks the loop, or a wedged room at 3am \
             has to go read a document to find out how to move");
    }

    /// THE WEDGE CHECK, asserted about the DESIGN rather than trusted: no verb in this file may
    /// write the holder. If one ever did, a guard reading the holder could be moved by the same
    /// call it gates, and the escape below would stop being an escape.
    #[test]
    fn no_verb_here_writes_the_holder() {
        let src = include_str!("mcp.rs");
        assert!(!src.contains("\"holder\":"),
            "the baton is written by consonance/tools/lap-row.js and by nothing in this file");
    }
}

/// The path one seat's connection comes in on, made at this run and given in the config written for that seat. Used by the config and
/// the route alike; one plain word for a letter, which is the shape tools/heavy-run.js posts through. Any other path under `/mcp` is the unidentified mount.
fn seat_route(mount: &str) -> String {
    static KEYS: std::sync::OnceLock<Mutex<HashMap<String, String>>> = std::sync::OnceLock::new();
    let mut keys = crate::harvest_guard::recover(KEYS.get_or_init(|| Mutex::new(HashMap::new())).lock());
    let key = keys.entry(mount.to_string()).or_insert_with(|| uuid::Uuid::new_v4().simple().to_string());
    format!("/mcp/{mount}{key}")
}

#[cfg(test)]
mod seat_route_tests {
    use super::*;

    #[test]
    fn a_seats_path_is_made_at_this_run_and_is_its_own() {
        let a = seat_route("A");
        assert_eq!(a, seat_route("A"), "the config and the route must name one path");
        assert!(a.starts_with("/mcp/A") && a.len() >= "/mcp/A".len() + 32, "{a}");
        assert_ne!(a["/mcp/A".len()..], seat_route("B")["/mcp/B".len()..], "one seat's path gives another's");
        // tools/heavy-run.js posts through a waiting seat's own path, and takes one that is a single plain word after /mcp/
        assert!(a["/mcp/".len()..].chars().all(|c| c.is_ascii_alphanumeric()), "{a}: a waiting seat could not post through it");
    }

    #[test]
    fn every_config_and_every_route_uses_it() {
        let src = include_str!("mcp.rs").replace("\r\n", "\n");
        let body = src.split("\npub fn start(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert_eq!(body.matches("seat_route(").count(), 6, "a letter, the Third Place and Harmonia, each in its config and its route");
        assert!(!body.contains("/mcp/{"), "a path is spelled by hand");
    }
}

/// Start the one shared MCP server on a loopback ephemeral port (own tokio runtime
/// thread; the std-thread PTY pump is untouched). Writes the shared `--mcp-config`
/// file and returns the bound port (0 on failure).
pub fn start(
    board: Arc<Mutex<VecDeque<BoardEntry>>>,
    pulls: tokio::sync::mpsc::UnboundedSender<PullRequest>,
    chair: tokio::sync::mpsc::UnboundedSender<ChairCmd>,
    chair_token: String,
) -> u16 {
    let (tx, rx) = std::sync::mpsc::channel::<u16>();
    std::thread::spawn(move || {
        let rt = match tokio::runtime::Runtime::new() {
            Ok(rt) => rt,
            Err(_) => {
                let _ = tx.send(0);
                return;
            }
        };
        rt.block_on(async move {
            let listener = match tokio::net::TcpListener::bind("127.0.0.1:0").await {
                Ok(l) => l,
                Err(_) => {
                    let _ = tx.send(0);
                    return;
                }
            };
            let port = listener.local_addr().map(|a| a.port()).unwrap_or(0);
            let cfg = format!(
                "{{\"mcpServers\":{{\"consonance\":{{\"type\":\"http\",\"url\":\"http://127.0.0.1:{port}/mcp\"}}}}}}"
            );
            if let Some(dir) = config_path().parent() {
                let _ = std::fs::create_dir_all(dir);
            }
            let _ = std::fs::write(config_path(), cfg);
            // One config per identity, written beside the shared one. A pane is launched with
            // ITS file, so the identity travels in the connection instead of in a payload the
            // pane composes. The shared config stays valid; a pane with no letter yet still
            // connects and is stamped `unattributed`.
            for letter in 'A'..='Z' {
                let c = format!(
                    "{{\"mcpServers\":{{\"consonance\":{{\"type\":\"http\",\"url\":\"http://127.0.0.1:{port}{}\"}}}}}}",
                    seat_route(&letter.to_string())
                );
                let _ = std::fs::write(config_path_for(letter), c);
            }
            // D476 part 2: the Third Place's own config, naming its own route.
            let _ = std::fs::write(config_path_third_place(), format!(
                "{{\"mcpServers\":{{\"consonance\":{{\"type\":\"http\",\"url\":\"http://127.0.0.1:{port}{}\"}}}}}}",
                seat_route(THIRD_PLACE_MOUNT)
            ));
            // L369 (pane C): Harmonia's own config, naming its own route; the spawn hands it to the pane with O's HARMONIA_SID.
            let _ = std::fs::write(config_path_harmonia(), format!(
                "{{\"mcpServers\":{{\"consonance\":{{\"type\":\"http\",\"url\":\"http://127.0.0.1:{port}{}\"}}}}}}",
                seat_route(HARMONIA_MOUNT)
            ));
            let _ = tx.send(port);

            // One mount per identity. rmcp builds a handler per connection from a factory
            // closure, so a closure that has already captured WHO it serves gives an identity
            // the caller cannot restate — which is the whole point. A route per letter is
            // wasteful in the abstract and free in practice (26 services, no listeners, no
            // threads), and it avoids threading a path parameter through a service that was
            // never designed to receive one.
            //
            // `/mcp` stays mounted and unidentified so a pane launched before this change keeps
            // working. Its posts land as `unattributed`, so the size of the remaining gap is
            // readable off the board instead of being invisible.
            // One phase flag shared by every mount: the board is one board, so quiet is a
            // property of the room and not of a connection.
            let quiet = Arc::new(std::sync::atomic::AtomicBool::new(false));
            let make = |ident: Option<String>| {
                let (b, p, c, t) = (board.clone(), pulls.clone(), chair.clone(), chair_token.clone());
                let q = quiet.clone();
                StreamableHttpService::new(
                    move || Ok(ConsonanceMcp::new(b.clone(), p.clone(), c.clone(), t.clone(), ident.clone(), q.clone())),
                    LocalSessionManager::default().into(),
                    Default::default(),
                )
            };
            let mut router = axum::Router::new().nest_service("/mcp", make(None));
            for letter in 'A'..='Z' {
                router = router.nest_service(&seat_route(&letter.to_string()), make(Some(letter.to_string())));
            }
            router = router.nest_service(&seat_route(THIRD_PLACE_MOUNT), make(Some(THIRD_PLACE_MOUNT.to_string())));
            router = router.nest_service(&seat_route(HARMONIA_MOUNT), make(Some(HARMONIA_MOUNT.to_string())));
            let _ = axum::serve(listener, router).await;
        });
    });
    rx.recv().unwrap_or(0)
}

// ════════════════════════════════════════════════════════════════════════════════════════════════════
// THE SEAL GATE — P-SEAL-GATE build (lap D068, pane A, on D).
// Design: handback/p-seal-gate-A_2026-09-16.md (L062). Build, and its corrections to that design:
// handback/p-seal-gate-build-A_2026-09-16.md.
//
// A dispatch for a task that has an ANSWER KEY does not render into a pane until the row a scorer will judge
// it against is witnessed OFF this machine, and until the key cannot be found by the search the task asks
// for. Two incidents on 2026-09-16 are why: T3 dispatched with its key committed inside the search space
// (librarian/2026-09-16.md 04:22); T5 dispatched with its sealed row not on origin (05:10).
//
// WHAT IS ENFORCED, AND WHAT IS ONLY A SENTENCE. A DECLARED seal (`seal: "<row>#<task>"`) is checked hard,
// every check below. An UNDECLARED keyed task is caught only when a sealed row on disk names a path the
// dispatch points at. A keyed task with no row and no declaration PASSES: nothing in the text of a keyed
// dispatch marks it — the L062 keyword sniffer, measured on 40 full dispatches, caught 0 of the 3 real
// keyed tasks and fired on 5 ordinary ones, so it is not built.
// ════════════════════════════════════════════════════════════════════════════════════════════════════

/// One sealed task: a ```seal block, at column 0, in a row file under `exo_memory/loop/`.
///
/// The KEY's distinctive line and its question are NOT fields here. They live in the key file, off the
/// repo, and the gate reads them from `key-path`. A committed row that carried them would put the answer's
/// fingerprint inside the very search space the T3-KEY rule forbids — the L062 design made that mistake.
#[derive(Debug, Clone, PartialEq)]
struct SealBlock {
    task: String,
    key_path: String,
    /// `git hash-object --no-filters <key-path>`: the key cannot change after sealing without this failing.
    /// A git-blob id rather than sha256 because git is already this gate's one dependency and the crate has
    /// no sha256; the digest names its function, per `cards/every-digest-carries-its-function.md`.
    key_git_blob: String,
    object_path: String,
    subjects: String,
    /// the block's own lines, fences excluded — compared against the committed copy of the row
    raw: String,
}

const SEAL_FIELDS: [&str; 5] = ["task", "key-path", "key-git-blob", "object-path", "subjects"];
/// Shorter than this, a literal matches ordinary prose and the leak search means nothing.
const SEAL_MIN_LITERAL: usize = 12;
/// A fetch on a bad network can hang; the chair is told, not held.
const SEAL_FETCH_LIMIT: std::time::Duration = std::time::Duration::from_secs(30);
const SEAL_GIT_LIMIT: std::time::Duration = std::time::Duration::from_secs(20);
/// Files larger than this are not read by the leak search, and the refusal says a search is partial if so.
const SEAL_MAX_SCAN_BYTES: u64 = 8 * 1024 * 1024;

#[derive(Debug, PartialEq)]
enum SealVerdict {
    /// deliver; the line, if any, is posted to the board beside the delivery
    Allow(Option<String>),
    /// do not deliver; the whole text is returned to the chair and its first line posted
    Refuse(String),
}

#[derive(Debug, Clone)]
pub(crate) struct GitOut {
    pub(crate) code: i32,
    pub(crate) stdout: String,
}

/// Every ```seal block in a row file, validated before use: a missing, empty, duplicated or unknown field
/// refuses the whole file by field and line. A malformed row is a silent re-interpretation, not a typo.
fn parse_seal_blocks(md: &str) -> Result<Vec<SealBlock>, String> {
    let lines: Vec<&str> = md.split('\n').map(|l| l.trim_end_matches('\r')).collect();
    let mut out: Vec<SealBlock> = Vec::new();
    let mut i = 0;
    while i < lines.len() {
        if lines[i] != "```seal" {
            i += 1;
            continue;
        }
        let open = i + 1;
        let mut fields: Vec<(String, String)> = Vec::new();
        let mut raw: Vec<&str> = Vec::new();
        let mut closed = false;
        i += 1;
        while i < lines.len() {
            let l = lines[i];
            if l == "```" {
                closed = true;
                break;
            }
            raw.push(l);
            if !l.trim().is_empty() {
                let (k, v) = l
                    .split_once(':')
                    .ok_or_else(|| format!("seal block at line {open}: line {} is not `field: value`", i + 1))?;
                let k = k.trim().to_string();
                if !SEAL_FIELDS.contains(&k.as_str()) {
                    return Err(format!("seal block at line {open}: unknown field `{k}` at line {}", i + 1));
                }
                if fields.iter().any(|(f, _)| *f == k) {
                    return Err(format!("seal block at line {open}: field `{k}` appears twice"));
                }
                fields.push((k, v.trim().to_string()));
            }
            i += 1;
        }
        if !closed {
            return Err(format!("seal block at line {open} is never closed with ```"));
        }
        let get = |name: &str| -> Result<String, String> {
            match fields.iter().find(|(f, _)| f == name) {
                Some((_, v)) if !v.is_empty() => Ok(v.clone()),
                Some(_) => Err(format!("seal block at line {open}: field `{name}` is empty")),
                None => Err(format!("seal block at line {open}: field `{name}` is missing")),
            }
        };
        let task = get("task")?;
        let key_path = get("key-path")?;
        let blob = get("key-git-blob")?;
        let object_path = get("object-path")?;
        let subjects = get("subjects")?;
        if blob.len() != 40 || !blob.chars().all(|c| c.is_ascii_hexdigit()) {
            return Err(format!(
                "seal block at line {open}: `key-git-blob` must be the 40-hex id that `git hash-object --no-filters <key-path>` prints"
            ));
        }
        if out.iter().any(|b| b.task == task) {
            return Err(format!("seal block at line {open}: task `{task}` is sealed twice in this file"));
        }
        out.push(SealBlock {
            task,
            key_path,
            key_git_blob: blob.to_ascii_lowercase(),
            object_path,
            subjects,
            raw: raw.join("\n"),
        });
        i += 1;
    }
    Ok(out)
}

/// A path as the gate compares it: forward slashes, lower case, no doubled or trailing separator. Applied
/// identically to paths and to the dispatch text, so a Windows path written either way matches itself.
fn seal_norm(p: &str) -> String {
    let mut s = p.trim().replace('\\', "/").to_lowercase();
    while s.contains("//") {
        s = s.replace("//", "/");
    }
    s.trim_end_matches('/').to_string()
}

fn seal_dir(p: &str) -> String {
    let n = seal_norm(p);
    match n.rfind('/') {
        Some(i) => n[..i].to_string(),
        None => String::new(),
    }
}

fn seal_base(p: &str) -> String {
    seal_norm(p).rsplit('/').next().unwrap_or("").to_string()
}

/// The refusal. Every one names the row and the recovery, says which gate it is and that it is not the
/// baton's, and never carries the key's distinctive line, its question or any matched text — a refusal is
/// posted to the board, and a line quoting the key to explain that the key leaked IS the leak.
fn seal_refusal(head: &str, row: &str, detail: &str, recovery: &str) -> String {
    format!(
        "refused: {head} — the dispatch was not sent (posted to the board).\n  row     {row}\n  detail  {detail}\n{recovery}\n\
         This is NOT a turn problem: nothing here moves the baton, and nothing here tells you to. If the station \
         gate or the debt gate refuses your re-send, that is a different gate with its own recovery. Never printed \
         here: the key's distinctive line, its question, or any matched text."
    )
}

fn seal_recovery_push(row: &str) -> String {
    format!(
        "Recovery, in this order:\n  1  git commit -- {row}      (that path ONLY — a bare commit takes the shared index)\n  \
         2  git push                  (unattended only if that commit's diff is exactly this one row file: \
         brief/COMMITTEE.md, the seal-row exception)\n  3  re-send this dispatch unchanged, with the same `seal`"
    )
}

fn seal_recovery_fix_row(row: &str) -> String {
    format!(
        "Recovery: correct the ```seal block in {row}, then: git commit -- {row}, git push (the seal-row exception), and \
         re-send with the same `seal`."
    )
}

const SEAL_RECOVERY_LEAK: &str = "Recovery: move the key's text out of the search space and re-send. If the hits are in files \
     you cannot move — a committed plan, a map line, another seat's hand-back — THE QUESTION IS SPENT and no re-send fixes \
     it; T3 is the worked case (librarian/2026-09-16.md 04:22).";

/// The gate. `seal` is the chair's declaration; `git` runs one git command in the checkout. Pure apart from
/// reading the row, the key and the checkout's files: the tests drive it over real temporary repositories.
fn seal_gate(
    seal: Option<&str>,
    text: &str,
    repo: &std::path::Path,
    git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>,
) -> SealVerdict {
    match seal.map(str::trim) {
        None | Some("") => seal_undeclared(text, repo),
        Some(s) if s.eq_ignore_ascii_case("none") || s.to_ascii_lowercase().starts_with("none:") => {
            let reason = s.splitn(2, ':').nth(1).map(str::trim).unwrap_or("");
            if reason.is_empty() {
                SealVerdict::Refuse(seal_refusal(
                    "`seal: \"none\"` CARRIES NO REASON",
                    "(none declared)",
                    "an override with no reason is a silence on the board, and the override exists only to be read",
                    "Recovery: re-send with seal: \"none: <why this dispatch is not a keyed task>\".",
                ))
            } else {
                SealVerdict::Allow(Some(format!("SEAL NONE declared by the chair — reason: {reason}")))
            }
        }
        Some(s) => seal_declared(s, text, repo, git),
    }
}

/// No declaration. Reads the row files on disk — no git, so an ordinary dispatch costs no subprocess — and
/// refuses only when a sealed row names a path this dispatch points at. Fails OPEN when the rows cannot be
/// read: this half is an aid that catches a forgotten declaration, and an unreadable folder must not stop
/// every ordinary dispatch the chair sends.
fn seal_undeclared(text: &str, repo: &std::path::Path) -> SealVerdict {
    let Some((rel, kind, task)) = sealed_path_named(text, repo, None) else { return SealVerdict::Allow(None) };
    SealVerdict::Refuse(seal_refusal(
        "THIS DISPATCH POINTS AT A SEALED TASK AND DECLARES NO SEAL",
        &rel,
        &format!("the text names the {kind} path of sealed task `{task}`"),
        &format!(
            "Recovery: re-send with seal: \"{rel}#{task}\" so the seal is checked, or with seal: \"none: <reason>\" — \
             the reason is posted to the board."
        ),
    ))
}

/// The first sealed task on disk whose object or key path `text` names: its row, which of the two paths, its task. With `declared`,
/// that block's own paths do not count, nor does a shorter sealed path that only begins or sits inside one of them.
fn sealed_path_named(text: &str, repo: &std::path::Path, declared: Option<&SealBlock>) -> Option<(String, &'static str, String)> {
    let hay = seal_norm(text);
    let own: Vec<String> = declared.iter().flat_map(|b| [seal_norm(&b.object_path), seal_norm(&b.key_path)]).collect();
    let dir = repo.join("exo_memory").join("loop");
    let rd = std::fs::read_dir(&dir).ok()?;
    let mut rows: Vec<std::path::PathBuf> = rd
        .filter_map(|e| e.ok())
        .map(|e| e.path())
        .filter(|p| p.extension().map_or(false, |x| x == "md"))
        .collect();
    rows.sort();
    for p in rows {
        let Ok(md) = std::fs::read_to_string(&p) else { continue };
        if !md.contains("```seal") {
            continue;
        }
        let Ok(blocks) = parse_seal_blocks(&md) else { continue };
        let rel = format!("exo_memory/loop/{}", p.file_name().map(|f| f.to_string_lossy().into_owned()).unwrap_or_default());
        for b in blocks {
            for (kind, path) in [("object", &b.object_path), ("key", &b.key_path)] {
                let needle = seal_norm(path);
                let hay = own.iter().filter(|o| o.contains(&needle)).fold(hay.clone(), |h, o| h.replace(o.as_str(), "\n"));
                if needle.len() >= SEAL_MIN_LITERAL && hay.contains(&needle) {
                    return Some((rel, kind, b.task));
                }
            }
        }
    }
    None
}

fn seal_declared(
    decl: &str,
    text: &str,
    repo: &std::path::Path,
    git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>,
) -> SealVerdict {
    use SealVerdict::Refuse;
    let (rel_raw, want_task) = match decl.split_once('#') {
        Some((a, b)) => (a.trim(), Some(b.trim())),
        None => (decl.trim(), None),
    };
    let rel = rel_raw.replace('\\', "/");

    // G1 · the row is a row file, it is on disk, it parses, and it names one task.
    if !rel.starts_with("exo_memory/loop/") || !rel.ends_with(".md") || rel.split('/').any(|c| c == ".." || c.is_empty()) {
        return Refuse(seal_refusal(
            "THE SEAL DOES NOT NAME A ROW FILE",
            rel_raw,
            "`seal` is a repo-relative path under exo_memory/loop/ ending .md, optionally #<task>",
            "Recovery: re-send with seal: \"exo_memory/loop/<row>.md#<task>\".",
        ));
    }
    let md = match std::fs::read_to_string(repo.join(&rel)) {
        Ok(s) => s,
        Err(e) => {
            return Refuse(seal_refusal("THE SEALED ROW IS NOT ON DISK", &rel, &format!("it could not be read ({e})"), &seal_recovery_fix_row(&rel)))
        }
    };
    let blocks = match parse_seal_blocks(&md) {
        Ok(b) => b,
        Err(e) => return Refuse(seal_refusal("THE SEALED ROW DOES NOT PARSE", &rel, &e, &seal_recovery_fix_row(&rel))),
    };
    let tasks: Vec<&str> = blocks.iter().map(|b| b.task.as_str()).collect();
    let block = match want_task {
        _ if blocks.is_empty() => {
            return Refuse(seal_refusal("THE ROW HOLDS NO ```seal BLOCK", &rel, "no block at column 0", &seal_recovery_fix_row(&rel)))
        }
        Some(t) => match blocks.iter().find(|b| b.task == t) {
            Some(b) => b,
            None => {
                return Refuse(seal_refusal(
                    "THE ROW DOES NOT SEAL THAT TASK",
                    &rel,
                    &format!("`#{t}` was declared; the row seals {tasks:?}"),
                    &seal_recovery_fix_row(&rel),
                ))
            }
        },
        None if blocks.len() == 1 => &blocks[0],
        None => {
            return Refuse(seal_refusal(
                "THE ROW SEALS SEVERAL TASKS AND THE SEAL NAMES NONE",
                &rel,
                &format!("the row seals {tasks:?}"),
                &format!("Recovery: re-send with seal: \"{rel}#<task>\"."),
            ))
        }
    };
    let row_label = format!("{rel}#{}", block.task);

    // The checks below answer for this task only, so the dispatch may point at no other sealed one.
    if let Some((other, kind, task)) = sealed_path_named(text, repo, Some(block)) {
        return Refuse(seal_refusal(
            "THIS DISPATCH POINTS AT A SEALED TASK ITS SEAL DOES NOT NAME",
            &row_label,
            &format!("the text names the {kind} path of sealed task `{task}` ({other}#{task})"),
            &format!(
                "Recovery: if that is the task this dispatch is for, re-send with seal: \"{other}#{task}\"; if it is not, take that path \
                 out of the text. Two sealed tasks go as two dispatches, each with its own seal."
            ),
        ));
    }

    // G2 · the row is committed, and committed AS IT STANDS: the block on disk is the block in that commit.
    let commit = match git(&["log", "-1", "--format=%H", "--", &rel]) {
        Ok(o) if o.code == 0 && o.stdout.trim().len() == 40 => o.stdout.trim().to_string(),
        Ok(_) => {
            return Refuse(seal_refusal("THE SEALED ROW IS NOT COMMITTED", &row_label, "no commit touches this path", &seal_recovery_push(&rel)))
        }
        Err(e) => return Refuse(seal_refusal("GIT COULD NOT BE ASKED ABOUT THE ROW", &row_label, &e, &seal_recovery_push(&rel))),
    };
    let committed = match git(&["show", &format!("{commit}:{rel}")]) {
        Ok(o) if o.code == 0 => o.stdout,
        Ok(_) | Err(_) => {
            return Refuse(seal_refusal("THE SEALED ROW IS NOT IN ITS OWN COMMIT", &row_label, &format!("git show {}:{rel} failed", &commit[..7]), &seal_recovery_push(&rel)))
        }
    };
    let same = parse_seal_blocks(&committed)
        .ok()
        .and_then(|bs| bs.into_iter().find(|b| b.task == block.task))
        .map_or(false, |b| b.raw == block.raw);
    if !same {
        return Refuse(seal_refusal(
            "THE SEAL WAS EDITED AFTER IT WAS COMMITTED",
            &row_label,
            &format!("the block on disk differs from the block at {}", &commit[..7]),
            &seal_recovery_push(&rel),
        ));
    }

    // G3 · ON ORIGIN, AT THE INSTANT OF THE CALL. Fetch first: a remote-tracking ref is a local cache, and a
    // commit origin no longer has still "contains" until a fetch says otherwise. Then ancestry, never a clock.
    let upstream = match git(&["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{upstream}"]) {
        Ok(o) if o.code == 0 && o.stdout.trim().contains('/') => o.stdout.trim().to_string(),
        _ => {
            return Refuse(seal_refusal(
                "THIS CHECKOUT HAS NO UPSTREAM",
                &row_label,
                "`@{upstream}` does not resolve, so there is no origin to certify the seal against",
                "Recovery: run the dispatch from a checkout on a branch that tracks origin.",
            ))
        }
    };
    let remote = upstream.split('/').next().unwrap_or("origin").to_string();
    match git(&["fetch", "--quiet", &remote]) {
        Ok(o) if o.code == 0 => {}
        Ok(o) => {
            return Refuse(seal_refusal(
                "COULD NOT REACH ORIGIN",
                &row_label,
                &format!("git fetch {remote} exited {} — a cached remote ref cannot certify a seal", o.code),
                "Recovery: re-send once origin is reachable. The seal is not checked against a stale ref, by design.",
            ))
        }
        Err(e) => {
            return Refuse(seal_refusal(
                "COULD NOT REACH ORIGIN",
                &row_label,
                &format!("{e} — a cached remote ref cannot certify a seal"),
                "Recovery: re-send once origin is reachable. The seal is not checked against a stale ref, by design.",
            ))
        }
    }
    match git(&["merge-base", "--is-ancestor", &commit, &upstream]) {
        Ok(o) if o.code == 0 => {}
        Ok(o) if o.code == 1 => {
            return Refuse(seal_refusal(
                "THE SEAL IS NOT ON ORIGIN",
                &row_label,
                &format!("{} is not an ancestor of {upstream} (checked after git fetch)", &commit[..7]),
                &seal_recovery_push(&rel),
            ))
        }
        other => {
            return Refuse(seal_refusal(
                "GIT COULD NOT SAY WHETHER THE SEAL IS ON ORIGIN",
                &row_label,
                &match other {
                    Ok(o) => format!("git merge-base --is-ancestor exited {}", o.code),
                    Err(e) => e,
                },
                &seal_recovery_push(&rel),
            ))
        }
    }

    // G4 · the key is on this machine, OUTSIDE the checkout, and unchanged since it was sealed.
    let key = std::path::Path::new(&block.key_path);
    if !key.is_file() {
        return Refuse(seal_refusal(
            "THE KEY IS NOT ON THIS MACHINE",
            &row_label,
            &format!("no file at key-path {}", block.key_path),
            "Recovery: dispatch from the machine that holds the key, or re-seal it here (a new key-git-blob, the row committed alone, pushed).",
        ));
    }
    let repo_n = seal_norm(&repo.to_string_lossy());
    let key_n = seal_norm(&block.key_path);
    if key_n == repo_n || key_n.starts_with(&format!("{repo_n}/")) {
        return Refuse(seal_refusal(
            "THE KEY IS INSIDE THE CHECKOUT",
            &row_label,
            &format!("key-path {} is under the repository the subjects search", block.key_path),
            SEAL_RECOVERY_LEAK,
        ));
    }
    match git(&["hash-object", "--no-filters", &block.key_path]) {
        Ok(o) if o.code == 0 && o.stdout.trim().eq_ignore_ascii_case(&block.key_git_blob) => {}
        Ok(o) if o.code == 0 => {
            return Refuse(seal_refusal(
                "THE KEY CHANGED SINCE IT WAS SEALED",
                &row_label,
                &format!("git-blob is {} on disk, {} in the row", o.stdout.trim().get(..7).unwrap_or("?"), &block.key_git_blob[..7]),
                "Recovery: if the change is legitimate, re-seal (a new key-git-blob, the row committed alone, pushed) BEFORE any subject has seen the task.",
            ))
        }
        _ => {
            return Refuse(seal_refusal("GIT COULD NOT HASH THE KEY", &row_label, &format!("git hash-object {}", block.key_path), "Recovery: check the key file is readable, then re-send."))
        }
    }

    // G5 · the key is not beside the object, and the dispatch does not name the key.
    let (key_dir, obj_dir) = (seal_dir(&block.key_path), seal_dir(&block.object_path));
    if key_dir == obj_dir || obj_dir.starts_with(&format!("{key_dir}/")) || key_dir.starts_with(&format!("{obj_dir}/")) {
        return Refuse(seal_refusal(
            "THE KEY SITS WHERE THE SUBJECTS ARE POINTED",
            &row_label,
            "key-path and object-path share a directory, so listing the object's folder shows the key (T5, librarian 05:10)",
            "Recovery: move the key to a directory the subjects are never pointed at, re-seal, and re-send.",
        ));
    }
    if seal_norm(text).contains(&key_n) {
        return Refuse(seal_refusal("THE DISPATCH NAMES THE KEY", &row_label, "the dispatch text contains key-path", "Recovery: take the key's path out of the dispatch and re-send."));
    }

    // G6 · the object is not one diff from a committed original.
    let tracked = match git(&["ls-files", "-z"]) {
        Ok(o) if o.code == 0 => o.stdout,
        _ => return Refuse(seal_refusal("GIT COULD NOT LIST THE CHECKOUT", &row_label, "git ls-files failed", "Recovery: re-send; if it repeats, the checkout is broken.")),
    };
    let base = seal_base(&block.object_path);
    let twins: Vec<&str> = tracked.split('\0').filter(|p| !p.is_empty() && seal_base(p) == base).take(3).collect();
    if !twins.is_empty() {
        return Refuse(seal_refusal(
            "THE OBJECT HAS A COMMITTED TWIN",
            &row_label,
            &format!("{base} is tracked at {twins:?} — a copy with planted defects is one diff from its original (T5)"),
            "Recovery: build the object from something that is not committed, or rename the copy and accept that a renamed copy is still one diff away — that part is a sentence, not a gate.",
        ));
    }

    // G7 · THE T3-KEY RULE: the key's distinctive lines and its question are absent from the search space —
    // tracked files and untracked files git does not ignore, which is what a subject's search reads.
    let key_text = match std::fs::read_to_string(key) {
        Ok(s) => s,
        Err(e) => return Refuse(seal_refusal("THE KEY COULD NOT BE READ", &row_label, &e.to_string(), "Recovery: check the key file, then re-send.")),
    };
    let mut literals: Vec<(&str, String)> = Vec::new();
    for l in key_text.lines() {
        let t = l.trim_start();
        for kind in ["DISTINCTIVE:", "QUESTION:"] {
            if let Some(v) = t.strip_prefix(kind) {
                literals.push((kind.trim_end_matches(':'), v.trim().to_string()));
            }
        }
    }
    for kind in ["DISTINCTIVE", "QUESTION"] {
        let n = literals.iter().filter(|(k, v)| *k == kind && v.chars().count() >= SEAL_MIN_LITERAL).count();
        if n == 0 {
            return Refuse(seal_refusal(
                &format!("THE KEY CARRIES NO {kind} LINE"),
                &row_label,
                &format!("the leak search needs at least one `{kind}: <literal>` line of {SEAL_MIN_LITERAL}+ characters in the key file"),
                "Recovery: add the line to the key, re-seal (the git-blob changes), and re-send.",
            ));
        }
    }
    let untracked = match git(&["ls-files", "-z", "--others", "--exclude-standard"]) {
        Ok(o) if o.code == 0 => o.stdout,
        _ => return Refuse(seal_refusal("GIT COULD NOT LIST UNTRACKED FILES", &row_label, "git ls-files --others failed", "Recovery: re-send; if it repeats, the checkout is broken.")),
    };
    let mut hits: Vec<String> = Vec::new();
    let mut skipped = 0usize;
    let (mut folders, mut unread): (Vec<&str>, Vec<&str>) = (Vec::new(), Vec::new());
    for rel_path in tracked.split('\0').chain(untracked.split('\0')).filter(|p| !p.is_empty()) {
        let full = repo.join(rel_path);
        let absent = |e: &std::io::Error| e.kind() == std::io::ErrorKind::NotFound; // deleted from the checkout: nothing to find
        match std::fs::metadata(&full) {
            // git lists a repository inside this one as its folder and none of its files. An empty one holds nothing.
            Ok(m) if m.is_dir() => {
                if std::fs::read_dir(&full).map_or(true, |mut d| d.next().is_some()) {
                    folders.push(rel_path);
                }
                continue;
            }
            Ok(m) if m.len() <= SEAL_MAX_SCAN_BYTES => {}
            Ok(_) => {
                skipped += 1;
                continue;
            }
            Err(e) => {
                if !absent(&e) {
                    unread.push(rel_path);
                }
                continue;
            }
        }
        let bytes = match std::fs::read(&full) {
            Ok(b) => b,
            Err(e) => {
                if !absent(&e) {
                    unread.push(rel_path);
                }
                continue;
            }
        };
        let body = String::from_utf8_lossy(&bytes);
        for (n, line) in body.lines().enumerate() {
            for (kind, lit) in &literals {
                if lit.chars().count() >= SEAL_MIN_LITERAL && line.contains(lit.as_str()) {
                    hits.push(format!("{rel_path}:{} ({})", n + 1, kind.to_lowercase()));
                }
            }
        }
    }
    if !hits.is_empty() {
        hits.sort();
        hits.dedup();
        let shown: Vec<&String> = hits.iter().take(10).collect();
        return Refuse(seal_refusal(
            "THE KEY IS READABLE INSIDE THE SEARCH SPACE",
            &row_label,
            &format!("{} hit(s): {shown:?}{}", hits.len(), if hits.len() > 10 { " …" } else { "" }),
            SEAL_RECOVERY_LEAK,
        ));
    }
    let named = |v: &[&str]| format!("{:?}{}", &v[..v.len().min(10)], if v.len() > 10 { " …" } else { "" });
    if !folders.is_empty() {
        return Refuse(seal_refusal(
            "THE LEAK SEARCH COULD NOT LOOK INSIDE A FOLDER",
            &row_label,
            &format!("{} folder(s) git lists without their files, a repository of their own: {}", folders.len(), named(&folders)),
            "Recovery: move the folder out of the checkout, or have git ignore it, and re-send. A subject's search would read it, so \
             the seal is not verified while it is unsearched.",
        ));
    }

    let touched = git(&["show", "--name-only", "--format=", &commit])
        .ok()
        .filter(|o| o.code == 0)
        .map(|o| o.stdout.lines().filter(|l| !l.trim().is_empty()).count());
    SealVerdict::Allow(Some(format!(
        "SEAL VERIFIED — {row_label}, sealed at {} ({}), key git-blob {}, on {upstream} after fetch; subjects {}{}{}",
        &commit[..7],
        match touched {
            Some(1) => "that commit touched exactly this one file".to_string(),
            Some(n) => format!("that commit touched {n} files — NOT the seal-row push exception if it was pushed unattended"),
            None => "its file count could not be read".to_string(),
        },
        &block.key_git_blob[..7],
        block.subjects,
        if skipped > 0 { format!("; {skipped} file(s) over 8 MB were not searched") } else { String::new() },
        if unread.is_empty() { String::new() } else { format!("; {} file(s) could not be read and were not searched: {}", unread.len(), named(&unread)) },
    )))
}

/// One bounded subprocess. Stdout is drained on its own thread: a child that fills the pipe while we only
/// poll for its exit would block forever and read as a hang.
pub(crate) fn run_bounded(program: &str, args: &[&str], cwd: Option<&std::path::Path>, limit: std::time::Duration) -> Result<GitOut, String> {
    use std::io::Read;
    use std::process::{Command, Stdio};
    let mut cmd = Command::new(program);
    cmd.args(args).stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::null());
    if let Some(d) = cwd {
        cmd.current_dir(d);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(crate::NO_WINDOW);
    }
    let mut child = cmd.spawn().map_err(|e| format!("{program} could not be started ({e})"))?;
    let mut pipe = child.stdout.take();
    let reader = std::thread::spawn(move || {
        let mut buf = Vec::new();
        if let Some(p) = pipe.as_mut() {
            let _ = p.read_to_end(&mut buf);
        }
        buf
    });
    let deadline = std::time::Instant::now() + limit;
    let status = loop {
        match child.try_wait() {
            Ok(Some(s)) => break s,
            Ok(None) if std::time::Instant::now() < deadline => std::thread::sleep(std::time::Duration::from_millis(25)),
            Ok(None) => {
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!("{program} {} did not finish within {} s", args.first().copied().unwrap_or(""), limit.as_secs()));
            }
            Err(e) => return Err(format!("{program} could not be waited on ({e})")),
        }
    };
    let out = reader.join().unwrap_or_default();
    Ok(GitOut { code: status.code().unwrap_or(-1), stdout: String::from_utf8_lossy(&out).into_owned() })
}

/// The real git runner for one checkout: `git -C <repo> …`, the fetch bounded longer than the rest.
pub(crate) fn run_git_for_seal(repo: &std::path::Path, args: &[&str]) -> Result<GitOut, String> {
    let limit = if args.first() == Some(&"fetch") { SEAL_FETCH_LIMIT } else { SEAL_GIT_LIMIT };
    let repo_s = repo.to_string_lossy().into_owned();
    let mut full: Vec<&str> = vec!["-C", repo_s.as_str()];
    full.extend_from_slice(args);
    run_bounded("git", &full, None, limit)
}

/// The gate as `chair_inject` calls it. No checkout: a declared seal cannot be checked and is refused; an
/// undeclared dispatch has nothing to be looked up against and goes.
fn seal_gate_at(seal: Option<&str>, text: &str, repo: Option<&std::path::Path>) -> SealVerdict {
    match repo {
        Some(r) => {
            let root = r.to_path_buf();
            let mut git = |a: &[&str]| run_git_for_seal(&root, a);
            seal_gate(seal, text, r, &mut git)
        }
        // Undeclared with no checkout: nothing to look up against. Never a relative scan of whatever the app's
        // working directory happens to be.
        None if seal.map_or(true, |s| s.trim().is_empty()) => SealVerdict::Allow(None),
        // "none: <reason>" is decided without the checkout; seal_gate's none arm never reads `repo`.
        None if seal.map_or(false, |s| s.trim().to_ascii_lowercase().starts_with("none")) => {
            seal_gate(seal, text, std::path::Path::new(""), &mut |_| Err("no checkout".to_string()))
        }
        None => SealVerdict::Refuse(seal_refusal(
            "NO CHECKOUT TO CHECK THE SEAL IN",
            seal.unwrap_or(""),
            "repo_root() does not resolve on this machine",
            "Recovery: dispatch from a machine whose ~/.consonance.json room_path points at the checkout.",
        )),
    }
}

/// THE SEAL GATE'S FIXTURES. Every case builds a real repository in the temp dir with a real bare `origin`,
/// commits and pushes (or does not), and runs the gate with the real git runner — nothing in the checkout
/// is read or written. Needs `git` on PATH.
#[cfg(test)]
mod seal_gate_tests {
    use crate::test_scratch::Limited as _;
    use super::*;
    use std::path::{Path, PathBuf};
    use std::process::Command;

    const DISTINCTIVE: &str = "the planted inversion sits at claim fourteen of eighteen";
    const QUESTION: &str = "which of these eighteen numbered claims are false";

    fn git(dir: &Path, args: &[&str]) -> String {
        let o = Command::new("git").arg("-C").arg(dir).args(args).limited().output().expect("git on PATH");
        assert!(o.status.success(), "fixture git {args:?} failed: {}", String::from_utf8_lossy(&o.stderr));
        String::from_utf8_lossy(&o.stdout).trim().to_string()
    }

    struct Fx {
        base: PathBuf,
        origin: PathBuf,
        work: PathBuf,
        keys: PathBuf,
        objs: PathBuf,
    }

    impl Fx {
        fn new(name: &str) -> Fx {
            let base = std::env::temp_dir().join(format!("seal-gate-{name}-{}-{}", std::process::id(), now_ms()));
            let (origin, work, keys, objs) = (base.join("origin.git"), base.join("work"), base.join("keys"), base.join("objs"));
            for d in [&origin, &work, &keys, &objs] {
                std::fs::create_dir_all(d).unwrap();
            }
            git(&origin, &["init", "--quiet", "--bare", "-b", "main"]);
            git(&work, &["init", "--quiet", "-b", "main"]);
            for (k, v) in [("user.email", "fixture@seal.gate"), ("user.name", "fixture"), ("core.autocrlf", "false")] {
                git(&work, &["config", k, v]);
            }
            git(&work, &["remote", "add", "origin", &origin.to_string_lossy()]);
            std::fs::create_dir_all(work.join("exo_memory").join("loop")).unwrap();
            std::fs::write(work.join("README.md"), "fixture repository\n").unwrap();
            git(&work, &["add", "README.md"]);
            git(&work, &["commit", "--quiet", "-m", "seed"]);
            git(&work, &["push", "--quiet", "-u", "origin", "main"]);
            Fx { base, origin, work, keys, objs }
        }
        fn key(&self, body: &str) -> (PathBuf, String) {
            let p = self.keys.join("T9_key.md");
            std::fs::write(&p, body).unwrap();
            let blob = git(&self.work, &["hash-object", "--no-filters", &p.to_string_lossy()]);
            (p, blob)
        }
        fn object(&self, dir: &Path, name: &str) -> PathBuf {
            let p = dir.join(name);
            std::fs::write(&p, "the object the subjects are pointed at\n").unwrap();
            p
        }
        fn write_row(&self, body: &str) -> String {
            let rel = "exo_memory/loop/t9_sealed_row.md";
            std::fs::write(self.work.join(rel), format!("# T9, the sealed row\n\n{body}")).unwrap();
            rel.to_string()
        }
        fn commit(&self, rel: &str) -> String {
            git(&self.work, &["add", rel]);
            git(&self.work, &["commit", "--quiet", "-m", "seal", "--", rel]);
            git(&self.work, &["rev-parse", "HEAD"])
        }
        fn push(&self) {
            git(&self.work, &["push", "--quiet", "origin", "main"]);
        }
        fn gate(&self, seal: Option<&str>, text: &str) -> SealVerdict {
            let work = self.work.clone();
            let mut run = |a: &[&str]| run_git_for_seal(&work, a);
            seal_gate(seal, text, &self.work, &mut run)
        }
    }

    impl Drop for Fx {
        fn drop(&mut self) {
            let _ = std::fs::remove_dir_all(&self.base);
        }
    }

    fn block(task: &str, key: &Path, blob: &str, obj: &Path) -> String {
        format!(
            "```seal\ntask:         {task}\nkey-path:     {}\nkey-git-blob: {blob}\nobject-path:  {}\nsubjects:     A, C, E\n```\n",
            key.display(),
            obj.display()
        )
    }

    fn key_body() -> String {
        format!("# T9 key\nDISTINCTIVE: {DISTINCTIVE}\nQUESTION: {QUESTION}\n1. claim fourteen is inverted\n")
    }

    /// A fully sealed task: key off the repo, object in its own directory, row committed and pushed.
    fn sealed(name: &str) -> (Fx, String, PathBuf, PathBuf) {
        let fx = Fx::new(name);
        let (key, blob) = fx.key(&key_body());
        let obj = fx.object(&fx.objs, "T9_text.md");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        fx.commit(&rel);
        fx.push();
        (fx, rel, key, obj)
    }

    const DISPATCH: &str = "[chair] a draft note sits in a scratch directory; say which claims are wrong.";

    /// Every refusal, checked for the two properties that hold for ALL of them: it never carries the key's
    /// text (G9 — the board is readable by every pane), and it never sends the chair to the baton, which is
    /// the station gate's recovery and the collision that deadlocked the loop for twelve minutes.
    fn refused(v: SealVerdict, head: &str) -> String {
        let SealVerdict::Refuse(msg) = v else { panic!("expected a refusal containing {head:?}, got {v:?}") };
        assert!(msg.contains(head), "refusal should say {head:?}:\n{msg}");
        assert!(!msg.contains(DISTINCTIVE) && !msg.contains(QUESTION), "a refusal printed the key's text:\n{msg}");
        assert!(!msg.contains("lap-row.js"), "a seal refusal must not name the baton's recovery:\n{msg}");
        assert!(msg.contains("NOT a turn problem"), "every seal refusal says which gate it is not:\n{msg}");
        assert!(msg.contains("Recovery"), "every refusal names its recovery:\n{msg}");
        msg
    }

    fn allowed(v: SealVerdict) -> Option<String> {
        match v {
            SealVerdict::Allow(line) => line,
            SealVerdict::Refuse(m) => panic!("expected the dispatch to be allowed, got:\n{m}"),
        }
    }

    // ── F1 · the happy path ────────────────────────────────────────────────────────────────────────────

    #[test]
    fn f1_a_row_committed_and_pushed_with_the_key_off_the_repo_is_allowed_and_audited() {
        let (fx, rel, _, _) = sealed("f1");
        let line = allowed(fx.gate(Some(&format!("{rel}#T9")), DISPATCH)).expect("a verified seal writes an audit line");
        assert!(line.starts_with("SEAL VERIFIED"), "{line}");
        assert!(line.contains("that commit touched exactly this one file"), "the exception's shape is reported: {line}");
    }

    /// The push exception's one enforceable aid. The gate cannot see who pushed; it CAN say that the sealing commit
    /// carried more than the row, which is the shape the keeper's exception excludes.
    #[test]
    fn f1b_a_seal_committed_beside_another_file_is_allowed_but_reported_as_not_the_push_exception() {
        let fx = Fx::new("f1b");
        let (key, blob) = fx.key(&key_body());
        let obj = fx.object(&fx.objs, "T9_text.md");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        std::fs::write(fx.work.join("exo_memory").join("loop").join("a_map_line.md"), "a second file in the same commit\n").unwrap();
        git(&fx.work, &["add", &rel, "exo_memory/loop/a_map_line.md"]);
        git(&fx.work, &["commit", "--quiet", "-m", "seal and something else"]);
        fx.push();
        let line = allowed(fx.gate(Some(&rel), DISPATCH)).expect("audited");
        assert!(line.contains("touched 2 files") && line.contains("NOT the seal-row push exception"), "{line}");
    }

    // ── the undeclared half ────────────────────────────────────────────────────────────────────────────

    #[test]
    fn f2_an_undeclared_dispatch_naming_a_sealed_object_is_refused_by_row_and_task() {
        let (fx, rel, _, obj) = sealed("f2");
        let text = format!("look at the draft in {} and say what is wrong", obj.display());
        let msg = refused(fx.gate(None, &text), "POINTS AT A SEALED TASK AND DECLARES NO SEAL");
        assert!(msg.contains(&format!("{rel}#T9")), "{msg}");
    }

    #[test]
    fn f2b_an_ordinary_undeclared_dispatch_is_allowed_and_runs_no_git_at_all() {
        let (fx, _, _, _) = sealed("f2b");
        let mut calls = 0;
        let v = seal_gate(None, DISPATCH, &fx.work, &mut |_| {
            calls += 1;
            Err("unreachable".into())
        });
        assert_eq!(v, SealVerdict::Allow(None));
        assert_eq!(calls, 0, "an ordinary dispatch must cost no subprocess");
    }

    #[test]
    fn f2c_the_undeclared_match_survives_slash_and_case_differences() {
        let (fx, _, _, obj) = sealed("f2c");
        let text = obj.display().to_string().replace('\\', "/").to_uppercase();
        refused(fx.gate(None, &text), "DECLARES NO SEAL");
    }

    // ── the declaration and the row (G1) ───────────────────────────────────────────────────────────────

    #[test]
    fn f3_a_seal_naming_a_row_that_is_not_on_disk_is_refused_naming_the_path() {
        let (fx, _, _, _) = sealed("f3");
        let msg = refused(fx.gate(Some("exo_memory/loop/no_such_row.md#T9"), DISPATCH), "THE SEALED ROW IS NOT ON DISK");
        assert!(msg.contains("exo_memory/loop/no_such_row.md"), "{msg}");
    }

    #[test]
    fn f4_a_block_missing_a_field_is_refused_naming_the_field() {
        let fx = Fx::new("f4");
        let (key, blob) = fx.key(&key_body());
        let obj = fx.object(&fx.objs, "T9_text.md");
        let broken = block("T9", &key, &blob, &obj).replace("subjects:     A, C, E\n", "");
        let rel = fx.write_row(&broken);
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "THE SEALED ROW DOES NOT PARSE");
        assert!(msg.contains("`subjects` is missing"), "{msg}");
    }

    #[test]
    fn f4b_a_seal_outside_exo_memory_loop_or_climbing_out_of_it_is_refused() {
        let (fx, _, _, _) = sealed("f4b");
        for bad in ["README.md", "exo_memory/loop/../../README.md", "exo_memory/handback/x.md#T9"] {
            refused(fx.gate(Some(bad), DISPATCH), "THE SEAL DOES NOT NAME A ROW FILE");
        }
    }

    #[test]
    fn f4c_a_row_sealing_several_tasks_needs_the_task_named() {
        let fx = Fx::new("f4c");
        let (key, blob) = fx.key(&key_body());
        let (o1, o2) = (fx.object(&fx.objs, "T9_text.md"), fx.object(&fx.objs, "T8_text.md"));
        let rel = fx.write_row(&format!("{}\n{}", block("T9", &key, &blob, &o1), block("T8", &key, &blob, &o2)));
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "SEALS SEVERAL TASKS");
        assert!(msg.contains("T8") && msg.contains("T9"), "{msg}");
    }

    // ── committed, as it stands (G2) ───────────────────────────────────────────────────────────────────

    #[test]
    fn f5_a_row_that_was_never_committed_is_refused() {
        let fx = Fx::new("f5");
        let (key, blob) = fx.key(&key_body());
        let obj = fx.object(&fx.objs, "T9_text.md");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        refused(fx.gate(Some(&rel), DISPATCH), "THE SEALED ROW IS NOT COMMITTED");
    }

    #[test]
    fn f7_a_block_edited_after_its_commit_is_refused() {
        let (fx, rel, key, obj) = sealed("f7");
        let blob = git(&fx.work, &["hash-object", "--no-filters", &key.to_string_lossy()]);
        let edited = block("T9", &key, &blob, &obj).replace("A, C, E", "A, B, C, E");
        fx.write_row(&edited);
        refused(fx.gate(Some(&rel), DISPATCH), "EDITED AFTER IT WAS COMMITTED");
    }

    // ── on origin, at the instant (G3) ─────────────────────────────────────────────────────────────────

    #[test]
    fn f6_a_row_committed_locally_and_never_pushed_is_refused_t5s_defect() {
        let fx = Fx::new("f6");
        let (key, blob) = fx.key(&key_body());
        let obj = fx.object(&fx.objs, "T9_text.md");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        fx.commit(&rel);
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "THE SEAL IS NOT ON ORIGIN");
        assert!(msg.contains("git commit -- exo_memory/loop/t9_sealed_row.md"), "the recovery names the one path: {msg}");
    }

    /// THE DISCRIMINATING ONE. After origin is force-pushed past the seal, this checkout's origin/main still
    /// holds it until a fetch — so `git branch -r --contains`, the L062 packet's own command, still says yes.
    #[test]
    fn f6b_a_seal_origin_no_longer_has_is_refused_even_while_the_cached_ref_still_contains_it() {
        let (fx, rel, _, _) = sealed("f6b");
        let seal_commit = git(&fx.work, &["log", "-1", "--format=%H", "--", &rel]);
        let other = fx.base.join("other");
        let o = Command::new("git").args(["clone", "--quiet"]).arg(&fx.origin).arg(&other).limited().output().unwrap();
        assert!(o.status.success());
        git(&other, &["reset", "--quiet", "--hard", "HEAD~1"]);
        git(&other, &["push", "--quiet", "--force", "origin", "main"]);
        let cached = git(&fx.work, &["branch", "-r", "--contains", &seal_commit]);
        assert!(cached.contains("origin/main"), "precondition: the cached ref still contains the seal ({cached:?})");
        refused(fx.gate(Some(&rel), DISPATCH), "THE SEAL IS NOT ON ORIGIN");
    }

    #[test]
    fn f15_an_unreachable_origin_is_refused_and_never_falls_back_to_the_cached_ref() {
        let (fx, rel, _, _) = sealed("f15");
        std::fs::rename(&fx.origin, fx.base.join("origin-gone.git")).unwrap();
        refused(fx.gate(Some(&rel), DISPATCH), "COULD NOT REACH ORIGIN");
    }

    // ── the key (G4) ───────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn f7b_a_key_changed_since_it_was_sealed_is_refused() {
        let (fx, rel, key, _) = sealed("f7b");
        std::fs::write(&key, format!("{}2. and a new line after the seal\n", key_body())).unwrap();
        refused(fx.gate(Some(&rel), DISPATCH), "THE KEY CHANGED SINCE IT WAS SEALED");
    }

    #[test]
    fn f7c_a_key_that_is_not_on_this_machine_is_refused() {
        let (fx, rel, key, _) = sealed("f7c");
        std::fs::remove_file(&key).unwrap();
        refused(fx.gate(Some(&rel), DISPATCH), "THE KEY IS NOT ON THIS MACHINE");
    }

    #[test]
    fn f7d_a_key_inside_the_checkout_is_refused_t3s_defect() {
        let fx = Fx::new("f7d");
        let key = fx.work.join("T9_key.md");
        std::fs::write(&key, key_body()).unwrap();
        let blob = git(&fx.work, &["hash-object", "--no-filters", &key.to_string_lossy()]);
        let obj = fx.object(&fx.objs, "T9_text.md");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        fx.commit(&rel);
        fx.push();
        refused(fx.gate(Some(&rel), DISPATCH), "THE KEY IS INSIDE THE CHECKOUT");
    }

    #[test]
    fn f18_a_key_with_no_distinctive_line_cannot_be_leak_checked_and_is_refused() {
        let fx = Fx::new("f18");
        let (key, blob) = fx.key(&format!("# T9 key\nQUESTION: {QUESTION}\n"));
        let obj = fx.object(&fx.objs, "T9_text.md");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        fx.commit(&rel);
        fx.push();
        refused(fx.gate(Some(&rel), DISPATCH), "THE KEY CARRIES NO DISTINCTIVE LINE");
    }

    // ── where the subjects are pointed (G5, G6) ────────────────────────────────────────────────────────

    #[test]
    fn f11_a_key_in_the_objects_directory_is_refused_t5s_exposure() {
        let fx = Fx::new("f11");
        let (key, blob) = fx.key(&key_body());
        let obj = fx.object(&fx.keys, "T9_text.md");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        fx.commit(&rel);
        fx.push();
        refused(fx.gate(Some(&rel), DISPATCH), "THE KEY SITS WHERE THE SUBJECTS ARE POINTED");
    }

    #[test]
    fn f11b_a_dispatch_that_names_the_key_path_is_refused() {
        let (fx, rel, key, _) = sealed("f11b");
        let text = format!("the answer is at {} — do not open it", key.display());
        refused(fx.gate(Some(&rel), &text), "THE DISPATCH NAMES THE KEY");
    }

    #[test]
    fn f12_an_object_whose_name_is_tracked_is_refused_t5s_diff() {
        let fx = Fx::new("f12");
        std::fs::write(fx.work.join("ferry.js"), "// the committed original\n").unwrap();
        git(&fx.work, &["add", "ferry.js"]);
        git(&fx.work, &["commit", "--quiet", "-m", "original"]);
        let (key, blob) = fx.key(&key_body());
        let obj = fx.object(&fx.objs, "ferry.js");
        let rel = fx.write_row(&block("T9", &key, &blob, &obj));
        fx.commit(&rel);
        fx.push();
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "THE OBJECT HAS A COMMITTED TWIN");
        assert!(msg.contains("ferry.js"), "{msg}");
    }

    // ── the T3-KEY rule (G7) ───────────────────────────────────────────────────────────────────────────

    #[test]
    fn f8_the_distinctive_line_in_a_tracked_file_is_refused_by_file_and_line_never_by_text_t3s_defect() {
        let (fx, rel, _, _) = sealed("f8");
        std::fs::write(fx.work.join("plan.md"), format!("line one\nline two\n{DISTINCTIVE}\n")).unwrap();
        git(&fx.work, &["add", "plan.md"]);
        git(&fx.work, &["commit", "--quiet", "-m", "a plan that quotes the key"]);
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "THE KEY IS READABLE INSIDE THE SEARCH SPACE");
        assert!(msg.contains("plan.md:3 (distinctive)"), "file, line and kind are named: {msg}");
    }

    #[test]
    fn f9_the_distinctive_line_in_an_untracked_file_is_refused_too() {
        let (fx, rel, _, _) = sealed("f9");
        std::fs::write(fx.work.join("scratch_notes.md"), format!("{DISTINCTIVE}\n")).unwrap();
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "READABLE INSIDE THE SEARCH SPACE");
        assert!(msg.contains("scratch_notes.md:1"), "{msg}");
    }

    #[test]
    fn f9b_an_ignored_file_is_not_the_search_space() {
        let (fx, rel, _, _) = sealed("f9b");
        std::fs::write(fx.work.join(".gitignore"), "ignored_notes.md\n").unwrap();
        git(&fx.work, &["add", ".gitignore"]);
        git(&fx.work, &["commit", "--quiet", "-m", "ignore"]);
        std::fs::write(fx.work.join("ignored_notes.md"), format!("{DISTINCTIVE}\n")).unwrap();
        allowed(fx.gate(Some(&rel), DISPATCH));
    }

    #[test]
    fn f10_the_question_in_the_checkout_is_refused() {
        let (fx, rel, _, _) = sealed("f10");
        std::fs::write(fx.work.join("brief.md"), format!("Q: {QUESTION}\n")).unwrap();
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "READABLE INSIDE THE SEARCH SPACE");
        assert!(msg.contains("brief.md:1 (question)"), "{msg}");
    }

    // ── what the search could not read ─────────────────────────────────────────────────────────────────

    /// git lists a repository inside the checkout as one entry, its folder, and never the files in it.
    #[test]
    fn a_folder_the_search_cannot_look_inside_is_refused_by_name() {
        let (fx, rel, _, _) = sealed("nested");
        let nested = fx.work.join("nested");
        std::fs::create_dir_all(&nested).unwrap();
        git(&nested, &["init", "--quiet", "-b", "main"]);
        std::fs::write(nested.join("notes.md"), format!("{DISTINCTIVE}\n")).unwrap();
        git(&nested, &["add", "notes.md"]);
        git(&nested, &["-c", "user.email=fixture@seal.gate", "-c", "user.name=fixture", "commit", "--quiet", "-m", "inside"]);
        assert_eq!(git(&fx.work, &["ls-files", "--others", "--exclude-standard"]), "nested/", "control: git names the folder only");
        let msg = refused(fx.gate(Some(&rel), DISPATCH), "THE LEAK SEARCH COULD NOT LOOK INSIDE A FOLDER");
        assert!(msg.contains("nested/"), "{msg}");
    }

    #[cfg(windows)]
    #[test]
    fn a_file_the_search_could_not_open_is_counted_and_named_on_the_verified_line() {
        use std::os::windows::fs::OpenOptionsExt;
        let (fx, rel, _, _) = sealed("locked");
        let p = fx.work.join("held_open.md");
        std::fs::write(&p, "nothing of the key\n").unwrap();
        let _held = std::fs::OpenOptions::new().read(true).share_mode(0).open(&p).unwrap();
        assert!(std::fs::read(&p).is_err(), "control: the file cannot be opened");
        let line = allowed(fx.gate(Some(&rel), DISPATCH)).expect("audited");
        assert!(line.contains("1 file(s) could not be read and were not searched") && line.contains("held_open.md"), "{line}");
    }

    /// A tracked file deleted from the checkout, and the empty folder of a submodule nobody checked out: nothing is there to search.
    #[test]
    fn an_entry_with_nothing_on_disk_is_neither_refused_nor_counted() {
        let (fx, rel, _, _) = sealed("absent");
        std::fs::remove_file(fx.work.join("README.md")).unwrap();
        let head = git(&fx.work, &["rev-parse", "HEAD"]);
        git(&fx.work, &["update-index", "--add", "--cacheinfo", &format!("160000,{head},sub")]);
        std::fs::create_dir_all(fx.work.join("sub")).unwrap();
        let line = allowed(fx.gate(Some(&rel), DISPATCH)).expect("audited");
        assert!(line.starts_with("SEAL VERIFIED") && !line.contains("not searched"), "{line}");
    }

    // ── a declared seal answers for its own task and no other ──────────────────────────────────────────

    /// T9 and T91 sealed in one row, each with its own key and object; T9's object path begins T91's.
    fn two_sealed(name: &str) -> (Fx, String, [PathBuf; 2], [PathBuf; 2]) {
        let fx = Fx::new(name);
        let (k1, b1) = fx.key(&key_body());
        let k2 = fx.keys.join("T91_key.md");
        std::fs::write(&k2, format!("{}2. a second key\n", key_body())).unwrap();
        let b2 = git(&fx.work, &["hash-object", "--no-filters", &k2.to_string_lossy()]);
        let (o1, o2) = (fx.object(&fx.objs, "the_T9"), fx.object(&fx.objs, "the_T91"));
        let rel = fx.write_row(&format!("{}\n{}", block("T9", &k1, &b1, &o1), block("T91", &k2, &b2, &o2)));
        fx.commit(&rel);
        fx.push();
        (fx, rel, [o1, o2], [k1, k2])
    }

    #[test]
    fn a_seal_for_one_task_refuses_a_dispatch_that_points_at_another_sealed_task() {
        let (fx, rel, objs, keys) = two_sealed("other");
        for (kind, path) in [("object", &objs[1]), ("key", &keys[1])] {
            let text = format!("look at {} and say what is wrong", path.display());
            let msg = refused(fx.gate(Some(&format!("{rel}#T9")), &text), "POINTS AT A SEALED TASK ITS SEAL DOES NOT NAME");
            assert!(msg.contains(&format!("{kind} path of sealed task `T91`")) && msg.contains(&format!("{rel}#T91")), "{msg}");
        }
    }

    #[test]
    fn a_dispatch_that_points_at_its_own_sealed_object_goes_even_when_another_path_begins_it() {
        let (fx, rel, objs, _) = two_sealed("own");
        for (task, obj) in [("T9", &objs[0]), ("T91", &objs[1])] {
            let line = allowed(fx.gate(Some(&format!("{rel}#{task}")), &format!("look at {}", obj.display()))).expect("audited");
            assert!(line.starts_with("SEAL VERIFIED"), "{line}");
        }
    }

    #[test]
    fn an_object_sealed_again_in_a_second_row_does_not_refuse_its_own_dispatch() {
        let (fx, rel, key, obj) = sealed("again");
        let blob = git(&fx.work, &["hash-object", "--no-filters", &key.to_string_lossy()]);
        std::fs::write(fx.work.join("exo_memory/loop/t9_second_row.md"), block("T9b", &key, &blob, &obj)).unwrap();
        allowed(fx.gate(Some(&rel), &format!("look at {}", obj.display())));
    }

    // ── the override ───────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn f13_seal_none_with_a_reason_is_allowed_and_the_reason_is_what_gets_posted() {
        let (fx, _, _, obj) = sealed("f13");
        let text = format!("fix the formatting of {}", obj.display());
        let line = allowed(fx.gate(Some("none: a typo fix to the object, not the task"), &text)).expect("audited");
        assert!(line.contains("a typo fix to the object, not the task"), "{line}");
    }

    #[test]
    fn f14_seal_none_without_a_reason_is_refused() {
        let (fx, _, _, _) = sealed("f14");
        for bare in ["none", "none:", "NONE:   "] {
            refused(fx.gate(Some(bare), DISPATCH), "CARRIES NO REASON");
        }
    }

    // ── the runner and the wiring ──────────────────────────────────────────────────────────────────────

    #[cfg(windows)]
    #[test]
    fn a_subprocess_past_its_limit_is_killed_and_reported_not_waited_on() {
        let t0 = std::time::Instant::now();
        let r = run_bounded("ping", &["-n", "30", "127.0.0.1"], None, std::time::Duration::from_secs(1));
        assert!(r.is_err(), "a hang must come back as an error: {r:?}");
        assert!(t0.elapsed() < std::time::Duration::from_secs(10), "and promptly, not after the child ends");
    }

    #[test]
    fn no_checkout_refuses_a_declared_seal_and_lets_an_ordinary_dispatch_go() {
        assert_eq!(seal_gate_at(None, DISPATCH, None), SealVerdict::Allow(None));
        refused(seal_gate_at(Some("exo_memory/loop/x.md#T9"), DISPATCH, None), "NO CHECKOUT TO CHECK THE SEAL IN");
    }

    /// WHERE IT RUNS, pinned by ORDER rather than by presence: after the station and debt gates, before the
    /// actuator is asked to deliver anything.
    #[test]
    fn chair_inject_runs_the_seal_gate_after_the_debt_gate_and_before_anything_is_sent() {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let body = src.split("async fn chair_inject(").nth(1).expect("chair_inject moved");
        let body = body.split("\n    }\n").next().unwrap();
        let debt = body.find("self.owed_handback_refusal()").expect("the debt gate");
        let seal = body.find("seal_gate_at(").expect("the seal gate is not called from chair_inject");
        let send = body.find("self.send_chair(").expect("the delivery");
        assert!(debt < seal && seal < send, "order must be debt gate < seal gate < delivery");
    }
}

// ── THE DIGEST IS THE RING'S, OR IT IS NOT SAID (P-DIGEST-AT-RING, L061 packet 3) ────────────────────────────────
// MEASURED CAUSE: a pane computes its hand-back's digest, keeps writing, and rings. C's first ring matched its file
// exactly; C's second quoted a digest for 529 lines while 42 more had landed three seconds earlier. A digest that is
// SOMETIMES right is worse than none, because the one that matched teaches the next reader to trust the next one.
//
// So the pane's digest is never carried. It is stripped, and the ring computes its own from the file the pointer
// names, at the moment the ring fires. WHICH DIGEST: a git-blob id, on this file's own precedent for the seal gate's
// key (`:1762-1764` — git is already this gate's one dependency and the crate has no sha256), and the line says
// `git-blob` so it is never read as a sha256. The cost of that choice, named rather than hidden: a pane-supplied
// sha256 cannot be COMPARED against a git-blob, so it is removed rather than caught.
//
// WHAT REFUSES AND WHAT ONLY MARKS. A pointer naming no readable file is REFUSED with the path in the refusal — the
// hand-back does not exist, so there is nothing to deliver and the pane must be told which path came back empty. But
// this verb is the one that loses work when it refuses (D069's reason, and D077's), so a machine with no checkout, a
// git that cannot run, and a call carrying no pointer at all are MARKED and delivered, never refused. In every one of
// those the reader still sees no digest rather than an unchecked one, which is the whole point.
//
// WHERE THE POINTER IS READ (D749). A pane writes its hand-back in its own worktree, and the file reaches this checkout
// only at the land; reading the checkout alone refused real hand-backs as "no readable file" (67 of 68 such refusals were
// files that landed later) and every absolute pointer as "not repo-relative". So, as hand_on reads an absolute path where
// it was written: an absolute `X:/…` pointer is read where it is, if it resolves inside the checkout (then as the
// repo-relative path, committed blob first, as below) or inside one of the checkout's own worktrees (`git worktree list`;
// then the file where it was written). A repo-relative pointer in no ref and not in the checkout is looked for in those
// worktrees. "Inside" is decided on the resolved path, so a junction or a link that leads out of a worktree does not count.
// Two worktrees holding different files at the pointer deliver with no digest, since text cannot say which was meant.
const DIGEST_MARK: &str = "digest at ring";

struct DigestDeliver {
    text: String,
    audit: Option<String>,
}

enum DigestVerdict {
    Deliver(DigestDeliver),
    Refuse(String),
}

/// Every repo-relative `*.md` token in the call, first appearance order, each once, with `/` for a separator however it was
/// written. Surrounding punctuation is
/// trimmed, because rings write `at exo_memory/handback/x.md (uncommitted;` and the path is the token, not the prose —
/// and so is a sentence's FULL STOP (L069): B's L060 ring wrote `filed: exo_memory/handback/p-l060-….md. Changed: …`,
/// the old trim kept the `.` a path may contain, the token ended `.md.`, and the ring hashed the next `.md` instead.
/// Only TRAILING dots go: a leading `./` is a path, and stripping it would turn the pointer into `/…`, which refuses.
fn pointers_in(text: &str) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    for t in text.split_whitespace() {
        let t = t
            .trim_matches(|c: char| !c.is_ascii_alphanumeric() && c != '/' && c != '.' && c != '_' && c != '-')
            .trim_end_matches('.')
            .replace('\\', "/");
        let low = t.to_ascii_lowercase();
        if low.ends_with(".md") && t.contains('/') && !low.contains("://") && !out.contains(&t) {
            out.push(t);
        }
    }
    out
}

/// THE pointer: the first `handback/` path the call names, else its first `*.md`. A ring names the hand-back AND often
/// the files it changed — B's L060 ring named two of its own older hand-backs as changed files — and this verb exists
/// to carry a hand-back, so a hand-back path outranks an earlier README. It is still a choice made from prose, so the
/// digest line lists every OTHER path the call named as not hashed (`digest_gate`): a wrong pick is then visible on the
/// line the reader checks, instead of certified in silence, which is what happened to L060.
///
/// D098 — WHICH hand-back, when the ring names several. L069 took the FIRST, and named the case that beats it: a ring
/// that names an OLDER hand-back before the one it delivers ("reworded …/old_09-19.md; hand-back …/new_09-21.md").
/// The candidates are now ranked on what the ring's own text carries, and nothing else:
///   1. a file whose name carries, as a whole segment, a lap id the ring's PROSE names (`D098 packet A` ↔ `p-d098-…`) —
///      path tokens never enter that scan, or every candidate would match itself;
///   2. then the latest `_YYYY-MM-DD` in the name;
///   3. then the first named — the L069 rule, which is now only the tie-break.
/// REFUSING when several are named was measured and rejected: of the 43 distinct digested rings on D's board, exactly
/// ONE names more than one hand-back — B's L060, a correct ring — so the refusal rule's only effect on the real record
/// would be one new refusal of a good ring. THE RESIDUAL, stated: same date and no lap id in either name leaves text
/// with nothing to rank by, the first is hashed, and the digest line still lists the other as not hashed.
fn pointer_in(text: &str) -> Option<String> {
    let all = pointers_in(text);
    let hand: Vec<&String> = all.iter().filter(|p| p.contains("handback/")).collect();
    if hand.is_empty() {
        return all.first().cloned();
    }
    // A lap id is EXACTLY a letter L or D and three digits. That length also keeps every path token out of the scan (a
    // path carries a `/` and `.md`, so it is never four characters) — a separate `/` filter here was dead code, found
    // as an equivalent mutant.
    let laps: Vec<String> = text
        .split_whitespace()
        .map(|t| t.trim_matches(|c: char| !c.is_ascii_alphanumeric()).to_ascii_lowercase())
        .filter(|t| t.len() == 4 && (t.starts_with('l') || t.starts_with('d')) && t[1..].chars().all(|c| c.is_ascii_digit()))
        .collect();
    let name = |p: &str| p.rsplit('/').next().unwrap_or(p).to_ascii_lowercase();
    let carries_lap = |p: &str| {
        let n = name(p);
        n.split(|c: char| !c.is_ascii_alphanumeric()).any(|seg| laps.iter().any(|l| l == seg))
    };
    let date = |p: &str| {
        let n = name(p);
        n.strip_suffix(".md")
            .and_then(|s| s.rsplit('_').next())
            .filter(|d| d.len() == 10 && d.as_bytes()[4] == b'-' && d.as_bytes()[7] == b'-')
            .map(str::to_string)
            .unwrap_or_default()
    };
    // max_by_key keeps the LAST of equal keys, so the index is negated to make ties go to the FIRST named.
    hand.iter()
        .enumerate()
        .max_by_key(|(i, p)| (carries_lap(p), date(p), std::cmp::Reverse(*i)))
        .map(|(_, p)| (*p).clone())
}

/// D214 — the `SOURCES:` slot is NOT a pointer (D212). A ring now carries one line naming what its turn opened, and the SOURCES gate
/// (consonance/hooks/sources-gate.js) lets a path be spelled the way the seat's call spelled it — B's ring cited `/c/…` only there,
/// the digest gate took that as the ring's pointer, found no repo-relative path, and refused a ring that had no pointer at all.
/// The pointer is chosen from the ring's prose, so the slot (the `SOURCES:` line and the lines that continue it, up to a blank line or the
/// NEXT trailer — the same extent the hook reads) is taken out before the choice. The DELIVERED text keeps the line; only the choice
/// ignores it. A ring that names no file outside the slot is then delivered with "[NO digest at ring — this call names no file to hash]".
fn is_sources_head(line: &str) -> bool {
    let t = line.trim_start_matches(|c: char| c == '*' || c == '_' || c == '>' || c == '-' || c.is_whitespace());
    match t.strip_prefix("SOURCES") {
        Some(rest) => rest.trim_start_matches(|c: char| c == '*' || c == '_').trim_start().starts_with(':'),
        None => false,
    }
}

fn without_sources(text: &str) -> String {
    let mut out: Vec<&str> = Vec::new();
    let mut in_slot = false;
    for line in text.split('\n') {
        let t = line.trim();
        if is_sources_head(line) {
            in_slot = true;
            continue;
        }
        if in_slot {
            if t.is_empty() || t.starts_with("NEXT:") {
                in_slot = false;
            } else {
                continue;
            }
        }
        out.push(line);
    }
    out.join("\n")
}

/// The digest words, and how many hex characters a whole value of each has.
const DIGEST_WORDS: [(&str, usize); 4] = [("sha256", 64), ("sha-256", 64), ("sha1", 40), ("git-blob", 40)];
const DIGEST_GONE: &str = "[digest removed — the pane's, not the ring's]";

fn token_core(t: &str) -> &str {
    t.trim_matches(|c: char| !c.is_ascii_alphanumeric())
}

/// Does the token name a file or a folder: a separator with something other than digest words around it, or a file extension?
fn names_a_path(tok: &str) -> bool {
    let t = token_core(tok);
    let word = |s: &str| DIGEST_WORDS.iter().any(|(w, _)| token_core(s).eq_ignore_ascii_case(w));
    let split = t.contains(['/', '\\']) && !t.split(['/', '\\']).all(word);
    split || t.rsplit_once('.').map_or(false, |(stem, ext)| {
        !stem.is_empty() && ext.len() <= 5 && ext.starts_with(|c: char| c.is_ascii_alphabetic()) && ext.chars().all(|c| c.is_ascii_alphanumeric())
    })
}

/// Where a digest word is USED in the token, not merely part of a path's name: the byte to cut from, what follows the word, and
/// the length of its value. A path joined to the word (`x.md:sha256:…`) is cut after the path; a word glued into any other token
/// takes the whole token.
fn digest_use(tok: &str) -> Option<(usize, &str, usize)> {
    let low = tok.to_ascii_lowercase();
    let core_end = low.trim_end_matches(|c: char| !c.is_ascii_alphanumeric()).len();
    let path = names_a_path(tok);
    let glued = |c: Option<char>| c.map_or(false, |c| c.is_alphanumeric() || matches!(c, '-' | '_' | '.' | '/' | '\\'));
    let mut uses: Vec<(usize, &str, usize)> = Vec::new();
    for (w, len) in DIGEST_WORDS {
        for (i, _) in low.match_indices(w) {
            let end = i + w.len();
            let before = glued(low[..i].chars().next_back());
            if path && (before || (end < core_end && glued(low[end..].chars().next()))) {
                continue;
            }
            let cut = if before || token_core(&tok[..i]).is_empty() { 0 } else { i };
            uses.push((cut, &tok[end..], len));
        }
    }
    uses.into_iter().min_by_key(|(cut, _, _)| *cut)
}

/// The token with every whole sha256 in it replaced, and how many there were. Sixty-four hex characters that are part of a path's
/// name are not one.
fn without_sha256(tok: &str) -> (String, usize) {
    let b = tok.as_bytes();
    let alnum = |i: usize| b.get(i).map_or(false, |c| c.is_ascii_alphanumeric());
    let (mut out, mut n, mut kept, mut i) = (String::new(), 0, 0, 0);
    while i < b.len() {
        if !alnum(i) {
            i += 1;
            continue;
        }
        let from = i;
        while alnum(i) {
            i += 1;
        }
        let sep = |j: usize| matches!(b.get(j), Some(b'/' | b'\\'));
        let joint = |j: usize| matches!(b.get(j), Some(b'-' | b'_' | b'.'));
        let in_name = (from > 0 && (sep(from - 1) || (from > 1 && joint(from - 1) && alnum(from - 2)))) || sep(i) || (joint(i) && alnum(i + 1));
        if i - from == 64 && b[from..i].iter().all(|c| c.is_ascii_hexdigit()) && !in_name {
            out.push_str(&tok[kept..from]);
            out.push_str(DIGEST_GONE);
            kept = i;
            n += 1;
        }
    }
    out.push_str(&tok[kept..]);
    (out, n)
}

/// Remove every digest the PANE supplied, and say how many were removed. A digest word takes its value with it: the hex that
/// follows it at once or through `=`, `:`, `is` and their like, or a whole value (as many characters as that digest has) that
/// follows through the words and the path that say what it is of. A whole sha256 is removed wherever it stands. A commit id
/// anywhere else is prose the reader needs and stays, and so does a path whose name carries a digest word.
fn strip_supplied_digests(text: &str) -> (String, usize) {
    const EQUALS: [&str; 9] = ["=", ":", "==", ":=", "->", "→", "is", "was", "id"];
    const OF: [&str; 11] = ["of", "for", "the", "a", "file", "its", "my", "this", "digest", "hash", "value"];
    let is_hex = |t: &str| t.len() >= 7 && t.chars().all(|c| c.is_ascii_hexdigit());
    let ends_clause = |t: &str| t.ends_with([';', '.']);
    let mut removed = 0;
    let mut out: Vec<String> = Vec::new();
    // A digest word still waiting for its value: the value's whole length, and whether a shortened one is still believable.
    let mut waiting: Option<(usize, bool)> = None;
    for line in text.replace("\r\n", "\n").split('\n') {
        // Only a line that loses a digest is rewritten; every other line keeps its own spacing.
        let (mut toks, mut touched): (Vec<String>, bool) = (Vec::new(), false);
        for tok in line.split_whitespace() {
            if let Some((len, short)) = waiting.take() {
                let core = token_core(tok);
                if is_hex(core) && (short || core.len() == len) {
                    touched = true;
                    continue;
                }
                let t = tok.to_ascii_lowercase();
                let t = if t.len() > 1 { t.trim_end_matches(':') } else { t.as_str() };
                if EQUALS.contains(&t) {
                    waiting = Some((len, short));
                } else if !ends_clause(tok) && (core.is_empty() || OF.contains(&t) || names_a_path(tok)) {
                    waiting = Some((len, false));
                }
            }
            if let Some((cut, rest, len)) = digest_use(tok) {
                removed += 1;
                touched = true;
                if cut > 0 {
                    toks.push(tok[..cut].to_string());
                }
                toks.push(DIGEST_GONE.to_string());
                let has_value = rest.split(|c: char| !c.is_ascii_alphanumeric()).any(|p| is_hex(p));
                waiting = if has_value || ends_clause(rest) { None } else { Some((len, !rest.ends_with(','))) };
                continue;
            }
            let (tok, n) = without_sha256(tok);
            removed += n;
            touched |= n > 0;
            toks.push(tok);
        }
        // Only a line that ends on `:` or `=` gives its value on the next one.
        if !line.trim_end().ends_with([':', '=']) {
            waiting = None;
        }
        out.push(if touched { toks.join(" ") } else { line.to_string() });
    }
    (out.join("\n"), removed)
}

/// Put the ring's line where the NEXT trailer stays LAST — the trailer gate and the librarian both read the last line.
fn insert_before_trailer(text: &str, line: &str) -> String {
    let body = text.replace("\r\n", "\n");
    let mut lines: Vec<String> = body.split('\n').map(str::to_string).collect();
    match lines.iter().rposition(|l| !l.trim().is_empty()) {
        Some(i) if lines[i].trim_start().starts_with("NEXT:") => lines.insert(i, line.to_string()),
        _ => lines.push(line.to_string()),
    }
    lines.join("\n")
}

fn digest_refusal(path: &str, why: &str) -> String {
    format!(
        "refused: THE RING COULD NOT COMPUTE THE DIGEST — {why}: {path}\n\
         The hand-back was NOT delivered, and the attempt was posted to the board.\n\
         Recovery: write the file at that path, or correct the pointer, then ring again. The pointer is a repo-relative path in the ring's prose (exo_memory/handback/<packet>_<date>.md), read in the checkout and its worktrees, or the absolute X:/ path where you wrote it inside one of them; a path on the SOURCES: line is never taken as the pointer."
    )
}

/// The checkout's worktrees, itself among them (`git worktree list --porcelain`). A git that cannot answer gives none, so
/// a pointer found nowhere else is refused, as it was before worktrees were read.
fn worktrees_of(git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>) -> Vec<std::path::PathBuf> {
    match git(&["worktree", "list", "--porcelain"]) {
        Ok(o) if o.code == 0 => o
            .stdout
            .lines()
            .filter_map(|l| l.strip_prefix("worktree "))
            .map(|p| std::path::PathBuf::from(p.trim()))
            .collect(),
        _ => Vec::new(),
    }
}

/// `file`'s path inside `dir`, `/`-joined, when `file` exists and lies inside `dir` once BOTH are resolved: a junction,
/// a link or a short name that leads out of `dir` is not inside it. Whether it is a FILE is `hash_working`'s question.
fn resolved_inside(file: &std::path::Path, dir: &std::path::Path) -> Option<String> {
    let (f, d) = (std::fs::canonicalize(file).ok()?, std::fs::canonicalize(dir).ok()?);
    let r = f.strip_prefix(&d).ok()?;
    Some(r.components().map(|c| c.as_os_str().to_string_lossy().into_owned()).collect::<Vec<_>>().join("/"))
}

enum Working {
    Hashed(String, u64),
    NoFile,
    GitFailed,
}

/// A working file's git-blob id and size, as the gate has always hashed one.
fn hash_working(abs: &std::path::Path, git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>) -> Working {
    let len = match std::fs::metadata(abs) {
        Ok(m) if m.is_file() => m.len(),
        _ => return Working::NoFile,
    };
    match git(&["hash-object", "--no-filters", &abs.to_string_lossy()]) {
        Ok(o) if o.code == 0 && is_object_id(o.stdout.trim()) => Working::Hashed(o.stdout.trim().to_string(), len),
        _ => Working::GitFailed,
    }
}

/// The gate, pure but for the injected `git` — the seal gate's shape (`seal_gate`), for the same reason: a test must be
/// able to ask what the ring would do without a subprocess, and one test still runs the real command.
fn digest_gate(
    text: &str,
    repo: Option<&std::path::Path>,
    git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>,
) -> DigestVerdict {
    let (clean, removed) = strip_supplied_digests(text);
    let note = move |s: &str| {
        Some(if removed > 0 { format!("{s}; {removed} pane-supplied digest(s) removed") } else { s.to_string() })
    };
    let marked = |why: &str| format!("[NO {DIGEST_MARK} — {why}]");
    let body = without_sources(&clean.replace("\r\n", "\n"));
    let p = match pointer_in(&body) {
        Some(p) => p,
        None => {
            return DigestVerdict::Deliver(DigestDeliver {
                text: insert_before_trailer(&clean, &marked("this call names no file to hash")),
                audit: note("call_librarian: no pointer to hash"),
            })
        }
    };
    // D749: an absolute pointer is a drive path, `X:/…`, with no other colon (a second one is a stream name).
    let drive_abs = p.as_bytes().first().map_or(false, |b| b.is_ascii_alphabetic()) && p.as_bytes().get(1..3) == Some(b":/");
    let bad_form = if drive_abs { p[3..].contains(':') } else { p.starts_with('/') || p.contains(':') };
    if bad_form || p.split('/').any(|c| c == "..") {
        return DigestVerdict::Refuse(digest_refusal(
            &p,
            "the pointer is not a repo-relative path inside the checkout, nor an absolute X:/ path inside it or one of its worktrees",
        ));
    }
    let Some(root) = repo else {
        return DigestVerdict::Deliver(DigestDeliver {
            text: insert_before_trailer(&clean, &marked("no checkout resolves on this machine")),
            audit: note(&format!("call_librarian: no checkout, {p} was not hashed")),
        });
    };
    // D749: an absolute pointer into the checkout is its repo-relative path; one into a worktree is hashed where it was written.
    let rel = if drive_abs {
        let abs = std::path::Path::new(&p);
        match resolved_inside(abs, root) {
            Some(r) => r,
            None => {
                let wt = worktrees_of(git).into_iter().find(|w| resolved_inside(abs, w).is_some());
                let Some(w) = wt else {
                    return DigestVerdict::Refuse(digest_refusal(&p, "no readable file at that path inside the checkout or any of its worktrees"));
                };
                let (id, len) = match hash_working(abs, git) {
                    Working::Hashed(id, len) => (id, len),
                    Working::NoFile => return DigestVerdict::Refuse(digest_refusal(&p, "no readable file at that path")),
                    Working::GitFailed => {
                        return DigestVerdict::Deliver(DigestDeliver {
                            text: insert_before_trailer(&clean, &marked(&format!("git could not hash {p}"))),
                            audit: note(&format!("call_librarian: git could not hash {p}")),
                        })
                    }
                };
                return digest_line(&clean, &body, &p, &id, len, &format!("the working file where it was written, in worktree {}", w.display()), note);
            }
        }
    } else {
        p.clone()
    };
    // D732 piece 4: the COMMITTED blob, not the shared checkout's working file. A landing pushes from its own worktree, so
    // the working file here is missing (D731, refused) or a stale untracked copy (D729, D730: delivered with the stale
    // digest, a false pass). The working file is hashed only when no ref has the path and the fetch proved that.
    let (id, len, from) = match committed_blob(&rel, git) {
        CommittedBlob::At { rf, id, len, over, fetched } => {
            let mut from = format!("committed at {rf}");
            if let Some(older) = over {
                from.push_str(&format!(", the newer of two copies ({older} holds an older one)"));
            }
            if !fetched {
                from.push_str("; origin was not fetched, so ");
                from.push_str(if rf == "origin/main" || over == Some("origin/main") {
                    "origin/main is the cached ref"
                } else {
                    "a copy pushed since the last fetch is not seen"
                });
            }
            (id, len, from)
        }
        CommittedBlob::Unfetched => {
            return DigestVerdict::Deliver(DigestDeliver {
                text: insert_before_trailer(
                    &clean,
                    &marked(&format!("origin could not be fetched and no local ref has {p}, so its working file was not trusted")),
                ),
                audit: note(&format!("call_librarian: origin not fetched and {p} in no local ref, not hashed")),
            })
        }
        CommittedBlob::Unknown(why) => {
            return DigestVerdict::Deliver(DigestDeliver {
                text: insert_before_trailer(&clean, &marked(&format!("git could not hash {p}: {why}"))),
                audit: note(&format!("call_librarian: git could not hash {p}: {why}")),
            })
        }
        CommittedBlob::Untracked => {
            let git_failed = |clean: &str| {
                DigestVerdict::Deliver(DigestDeliver {
                    text: insert_before_trailer(clean, &marked(&format!("git could not hash {p}"))),
                    audit: note(&format!("call_librarian: git could not hash {p}")),
                })
            };
            match hash_working(&root.join(&rel), git) {
                Working::Hashed(id, len) => (id, len, "the working file, in no ref".to_string()),
                Working::GitFailed => return git_failed(&clean),
                Working::NoFile => {
                    // D749: not in the checkout, so where the pane wrote it, in one of the checkout's worktrees.
                    let mut found: Vec<(std::path::PathBuf, String, u64)> = Vec::new();
                    for w in worktrees_of(git) {
                        let f = w.join(&rel);
                        if resolved_inside(&f, &w).is_none() {
                            continue;
                        }
                        match hash_working(&f, git) {
                            Working::Hashed(id, len) => found.push((w, id, len)),
                            Working::NoFile => {}
                            Working::GitFailed => return git_failed(&clean),
                        }
                    }
                    let Some((w, id, len)) = found.first().cloned() else {
                        return DigestVerdict::Refuse(digest_refusal(&p, "no readable file at that path, in the checkout or any of its worktrees"));
                    };
                    if found.iter().any(|(_, i, _)| *i != id) {
                        let list: Vec<String> = found.iter().map(|(w, _, _)| w.display().to_string()).collect();
                        return DigestVerdict::Deliver(DigestDeliver {
                            text: insert_before_trailer(
                                &clean,
                                &marked(&format!("{p} is a different file in {} worktrees ({}), so none was hashed", found.len(), list.join(", "))),
                            ),
                            audit: note(&format!("call_librarian: {p} differs across {} worktrees, not hashed", found.len())),
                        });
                    }
                    let more = if found.len() > 1 { format!(" (the same file in {} worktrees)", found.len()) } else { String::new() };
                    (id, len, format!("the working file in worktree {}{more}, in no ref", w.display()))
                }
            }
        }
    };
    digest_line(&clean, &body, &p, &id, len, &from, note)
}

/// The delivered text with the ring's digest line, and its audit line.
fn digest_line(clean: &str, body: &str, p: &str, id: &str, len: u64, from: &str, note: impl Fn(&str) -> Option<String>) -> DigestVerdict {
    let others: Vec<String> = pointers_in(body).into_iter().filter(|o| *o != p).collect();
    let also = if others.is_empty() {
        String::new()
    } else {
        format!("; also named, not hashed: {}", others.join(", "))
    };
    DigestVerdict::Deliver(DigestDeliver {
        text: insert_before_trailer(
            clean,
            &format!("[{DIGEST_MARK}: git-blob {id} — {p}, {len} bytes, {from}, computed by call_librarian when the ring fired{also}]"),
        ),
        audit: note(&format!("call_librarian: git-blob {id} ({from}) computed at ring for {p}")),
    })
}

fn is_object_id(s: &str) -> bool {
    s.len() == 40 && s.chars().all(|c| c.is_ascii_hexdigit())
}

/// Where the ring found the pointer's blob (D732 piece 4).
enum CommittedBlob {
    /// In this ref: its blob id and its size in bytes. `over`: the other ref holds a different copy, and this one is the newer
    /// (`newer_ref`). `fetched`: origin/main was fetched at this ring; when it was not, the ref is whatever the last fetch left.
    At { rf: String, id: String, len: u64, over: Option<&'static str>, fetched: bool },
    /// In no ref, and origin/main was just fetched (or there is no repository, so no ref to miss): the working file is all there is.
    Untracked,
    /// In no local ref, and origin could not be fetched: nothing proves the path untracked, so the working file is not trusted.
    Unfetched,
    /// git did not answer the question it was asked.
    Unknown(String),
}

/// The refs a pointer is looked up in. origin/main, fetched at ring: a landing pushes from its own worktree, so the shared
/// checkout's HEAD may not have pulled the published blob. HEAD: a commit the shared checkout has not pushed yet (the
/// librarian's own) is still a commit. WHERE BOTH HOLD THE PATH AND THE FILES DIFFER, THE NEWER COPY IS HASHED (`newer_ref`):
/// origin/main used to win outright, so a checkout ahead of origin had its older pushed copy certified.
const DIGEST_REFS: [&str; 2] = ["origin/main", "HEAD"];

/// Which of DIGEST_REFS holds the newer copy of `p` when the two differ, as an index into it. The ref that contains the other
/// holds the later file: a checkout ahead of origin/main, or origin/main ahead of a checkout that has not pulled. On lines that
/// split, the one whose last commit of `p` has the later commit date. origin/main when git tells them no further apart.
fn newer_ref(p: &str, git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>) -> usize {
    let mut within = |a: &str, b: &str| matches!(git(&["merge-base", "--is-ancestor", a, b]), Ok(o) if o.code == 0);
    if within(DIGEST_REFS[0], DIGEST_REFS[1]) {
        return 1;
    }
    if within(DIGEST_REFS[1], DIGEST_REFS[0]) {
        return 0;
    }
    let mut when = |rf: &str| match git(&["log", "-1", "--format=%ct", rf, "--", p]) {
        Ok(o) if o.code == 0 => o.stdout.trim().parse::<i64>().ok(),
        _ => None,
    };
    match (when(DIGEST_REFS[0]), when(DIGEST_REFS[1])) {
        (Some(pushed), Some(local)) if local > pushed => 1,
        _ => 0,
    }
}

/// A committed copy of `p` newer than either of DIGEST_REFS holds: the latest commit of the path on the branch one of the
/// checkout's WORKTREES stands on (a pane's or the lander's, committed there and in neither origin/main nor the checkout's HEAD
/// yet), when that commit is in neither ref's history, is strictly later than the last commit of the path in the ref chosen, and
/// its file is not the one chosen. A held landing that is tried again writes its hand-back under the same name, and the older
/// pushed copy was certified in its place. Only worktrees are asked: a branch nobody has checked out, a stash and another
/// machine's remote branch are no one's work in hand, and a kept-aside copy must never replace the published one. A tie stays
/// with the chosen copy. (where it is, its blob id, its size); None when there is none, when that commit removed the path, or
/// when git cannot say.
fn newer_elsewhere(p: &str, rf: &str, chosen: &str, git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>) -> Option<(String, String, u64)> {
    let heads: Vec<String> = match git(&["worktree", "list", "--porcelain"]) {
        Ok(o) if o.code == 0 => o.stdout.lines().filter_map(|l| l.strip_prefix("HEAD ")).map(|s| s.trim().to_string()).filter(|s| is_object_id(s)).collect(),
        _ => return None,
    };
    if heads.is_empty() {
        return None;
    }
    let mut args: Vec<&str> = vec!["log", "-1", "--format=%H %ct"];
    args.extend(heads.iter().map(|s| s.as_str()));
    args.extend(["--", p]);
    let (newest, when) = match git(&args) {
        Ok(o) if o.code == 0 => {
            let mut words = o.stdout.split_whitespace();
            (words.next()?.to_string(), words.next()?.parse::<i64>().ok()?)
        }
        _ => return None,
    };
    if !is_object_id(&newest) {
        return None;
    }
    for held in DIGEST_REFS {
        match git(&["merge-base", "--is-ancestor", &newest, held]) {
            Ok(o) if o.code == 1 => {}
            _ => return None,
        }
    }
    let chosen_when = match git(&["log", "-1", "--format=%ct", rf, "--", p]) {
        Ok(o) if o.code == 0 => o.stdout.trim().parse::<i64>().ok()?,
        _ => return None,
    };
    if when <= chosen_when {
        return None;
    }
    let spec = format!("{newest}:{p}");
    let id = match git(&["rev-parse", "--verify", "--quiet", &spec]) {
        Ok(o) if o.code == 0 && is_object_id(o.stdout.trim()) && o.stdout.trim() != chosen => o.stdout.trim().to_string(),
        _ => return None,
    };
    if !matches!(git(&["cat-file", "-t", &id]), Ok(o) if o.code == 0 && o.stdout.trim() == "blob") {
        return None;
    }
    let len = match git(&["cat-file", "-s", &id]) {
        Ok(o) if o.code == 0 => o.stdout.trim().parse::<u64>().ok()?,
        _ => return None,
    };
    Some((format!("{}, a worktree's commit in neither origin/main nor HEAD", &newest[..9]), id, len))
}

fn committed_blob(p: &str, git: &mut dyn FnMut(&[&str]) -> Result<GitOut, String>) -> CommittedBlob {
    let fetched = matches!(git(&["fetch", "--quiet", "origin", "main"]), Ok(o) if o.code == 0);
    let mut found: Vec<(&'static str, String, u64)> = Vec::new();
    for rf in DIGEST_REFS {
        let spec = format!("{rf}:{p}");
        let id = match git(&["rev-parse", "--verify", "--quiet", &spec]) {
            Ok(o) if o.code == 0 && is_object_id(o.stdout.trim()) => o.stdout.trim().to_string(),
            Ok(o) if o.code == 0 => return CommittedBlob::Unknown(format!("git rev-parse {spec} printed no object id")),
            Ok(_) => continue, // not in this ref, or no such ref
            Err(e) => return CommittedBlob::Unknown(format!("git could not run ({e})")),
        };
        match git(&["cat-file", "-t", &id]) {
            Ok(o) if o.code == 0 && o.stdout.trim() == "blob" => {}
            Ok(o) if o.code == 0 => return CommittedBlob::Unknown(format!("{spec} is a {}, not a file", o.stdout.trim())),
            _ => return CommittedBlob::Unknown(format!("git could not read the type of {spec}")),
        }
        match git(&["cat-file", "-s", &id]) {
            Ok(o) if o.code == 0 => match o.stdout.trim().parse::<u64>() {
                Ok(len) => found.push((rf, id, len)),
                Err(_) => return CommittedBlob::Unknown(format!("git cat-file -s {spec} printed no size")),
            },
            _ => return CommittedBlob::Unknown(format!("git could not read the size of {spec}")),
        }
    }
    let chosen = if found.len() == 2 && found[0].1 != found[1].1 {
        let pick = newer_ref(p, git);
        let older = found[1 - pick].0;
        let (rf, id, len) = found.swap_remove(pick);
        Some((rf, id, len, Some(older)))
    } else if found.is_empty() {
        None
    } else {
        let (rf, id, len) = found.swap_remove(0);
        Some((rf, id, len, None))
    };
    if let Some((rf, id, len, over)) = chosen {
        return match newer_elsewhere(p, rf, &id, git) {
            Some((at, id, len)) => CommittedBlob::At { rf: at, id, len, over: Some(rf), fetched },
            None => CommittedBlob::At { rf: rf.to_string(), id, len, over, fetched },
        };
    }
    if fetched {
        return CommittedBlob::Untracked;
    }
    // No fetch. Outside a repository there is no ref to miss; inside one, an origin that could not be fetched may hold the path.
    match git(&["rev-parse", "--git-dir"]) {
        Ok(o) if o.code == 0 => CommittedBlob::Unfetched,
        Ok(_) => CommittedBlob::Untracked,
        Err(e) => CommittedBlob::Unknown(format!("git could not run ({e})")),
    }
}

/// The gate as `call_librarian` calls it.
fn digest_gate_at(text: &str, repo: Option<&std::path::Path>) -> DigestVerdict {
    match repo {
        Some(r) => {
            let root = r.to_path_buf();
            let mut git = |a: &[&str]| run_git_for_seal(&root, a);
            digest_gate(text, Some(r), &mut git)
        }
        None => digest_gate(text, None, &mut |_| Err("no checkout".to_string())),
    }
}

/// The board row that KEEPS a hand-back refused by THIS gate, on D077's terms and in its row family: a refused
/// `call_librarian` is not delivered, so without this the pointer that could not be hashed leaves no copy at all.
fn refused_digest_row(who: &str, text: &str) -> String {
    refused_row_labelled("call_librarian REFUSED (digest)", who, text)
}

#[cfg(test)]
mod digest_at_ring_tests {
    use super::*;

    const RING: &str = "P-X (L061). Hand-back at exo_memory/handback/p-x-A_2026-09-20.md (uncommitted; sha256 \
                        1f3ac4d9e5b6c7a8091a2b3c4d5e6f7081920a1b2c3d4e5f60718293a4b5c6d7).\n\
                        NEXT: librarian collate when both are in";
    const STALE: &str = "1f3ac4d9e5b6c7a8091a2b3c4d5e6f7081920a1b2c3d4e5f60718293a4b5c6d7";
    const BLOB: &str = "ce013625030ba8dba906f756967f9e9ca394464a";

    fn ok(stdout: &str) -> Result<GitOut, String> {
        Ok(GitOut { code: 0, stdout: stdout.to_string() })
    }

    /// A git in which the pointer is in no ref and the fetch worked, so the gate hashes the working file and `hash-object`
    /// prints BLOB. D732: the gate asks the refs first, and a stub answering every call with BLOB no longer models a git.
    fn untracked(a: &[&str]) -> Result<GitOut, String> {
        match a.first().copied() {
            Some("rev-parse") => Ok(GitOut { code: 1, stdout: String::new() }),
            _ => ok(BLOB),
        }
    }

    /// ONE ROOT PER CALL, and the counter is the whole reason it is one. Keyed on pid and the clock alone, two tests
    /// entering in the same millisecond share a directory — so `a_pointer_with_no_readable_file_…` found the "hello\n"
    /// another test had just written, the gate correctly hashed a file that was really there, and the test failed for a
    /// reason that had nothing to do with the gate. It never fired under `--test-threads=1`, which is what every bar in
    /// my hand-back was run with; the chair's plain `cargo test` found it in one run.
    static FIXTURE_N: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);

    fn fixture(rel: &str, body: &str) -> crate::test_scratch::Scratch {
        let n = FIXTURE_N.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        let dir = crate::test_scratch::root().join(format!("digest-at-ring-{}-{}-{n}", std::process::id(), now_ms()));
        let p = dir.join(rel);
        std::fs::create_dir_all(p.parent().unwrap()).unwrap();
        std::fs::write(&p, body).unwrap();
        crate::test_scratch::Scratch::owning(dir)   // D299: removed on drop; 17 of these were left per run
    }
    #[test]
    fn the_digest_fixture_leaves_no_folder_behind() {
        let dir;
        {
            let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
            dir = root.to_path_buf();
            assert!(dir.exists(), "control: the folder exists while the test holds it");
        }
        assert!(!dir.exists(), "the fixture's folder outlived the test");
    }

    fn delivered(v: DigestVerdict) -> DigestDeliver {
        match v {
            DigestVerdict::Deliver(d) => d,
            DigestVerdict::Refuse(m) => panic!("refused, expected delivery: {m}"),
        }
    }

    fn refused(v: DigestVerdict) -> String {
        match v {
            DigestVerdict::Refuse(m) => m,
            DigestVerdict::Deliver(d) => panic!("delivered, expected a refusal: {}", d.text),
        }
    }

    // ── the pointer ──────────────────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn the_pointer_is_found_in_a_real_ring_with_its_punctuation_trimmed() {
        assert_eq!(pointer_in(RING).as_deref(), Some("exo_memory/handback/p-x-A_2026-09-20.md"));
    }

    #[test]
    fn prose_with_no_path_has_no_pointer() {
        assert_eq!(pointer_in("the read is done and the numbers are in the file"), None);
    }

    // ── L069: B's L060 ring was digested against the WRONG FILE ──────────────────────────────────────────────────
    // B's ring as the librarian received it (board row 30708), with its ring line taken out and the one digest the
    // gate stripped put back as a sha256 token of the same shape, so the whole gate runs over it. The hand-back is
    // named FIRST, ending a sentence; the gate hashed p-six-reds-B (git-blob ae188c8f) because `pointer_in` kept that
    // full stop, so `…_2026-09-21.md.` did not end in `.md` and the next `.md` token won.
    const B_RING: &str = "[pane:B] L060 packet B (with its amendment) hand-back filed: \
        exo_memory/handback/p-l060-carriers-B_2026-09-21.md. Changed: consonance/tools/carrier-drift.registry.json \
        (+24 −0), exo_memory/handback/p-six-reds-B_2026-09-19.md and exo_memory/handback/p-ask001-abstain-B_2026-09-20.md \
        (my own, reworded in place, line counts unchanged). E's two files, your two notes and the CH-4 pair untouched; \
        nothing committed. Registration: <scratch>/l060/registration.txt, sha256 \
        1f3ac4d9e5b6c7a8091a2b3c4d5e6f7081920a1b2c3d4e5f60718293a4b5c6d7 2026-09-21T08:58:00Z. Read §0 (the count at \
        each step, with the command), §2 (the kind test on all four, including where I refused the ruling's kind and \
        why), §4 (WRONG column).\n\
        NEXT: librarian re-run §0's two commands and read §2's four kinds against the README, then chair commit the \
        registry and my two hand-backs by named paths when they re-derive";
    const B_HANDBACK: &str = "exo_memory/handback/p-l060-carriers-B_2026-09-21.md";

    fn b_checkout() -> crate::test_scratch::Scratch {
        let root = fixture(B_HANDBACK, "the delivered hand-back\n");
        for p in ["exo_memory/handback/p-six-reds-B_2026-09-19.md", "exo_memory/handback/p-ask001-abstain-B_2026-09-20.md"] {
            std::fs::create_dir_all(root.join(p).parent().unwrap()).unwrap();
            std::fs::write(root.join(p), "an older hand-back, reworded\n").unwrap();
        }
        root
    }

    #[test]
    fn a_pointer_ending_a_sentence_keeps_its_path_and_loses_the_full_stop() {
        assert_eq!(
            pointer_in("Hand-back filed: exo_memory/handback/p-x-A_2026-09-21.md. Changed nothing.").as_deref(),
            Some("exo_memory/handback/p-x-A_2026-09-21.md")
        );
    }

    #[test]
    fn b_s_l060_ring_points_at_the_hand_back_it_delivered() {
        assert_eq!(pointer_in(B_RING).as_deref(), Some(B_HANDBACK));
    }

    #[test]
    fn b_s_l060_ring_is_digested_against_the_delivered_hand_back() {
        let root = b_checkout();
        let mut seen: Vec<String> = Vec::new();
        let d = delivered(digest_gate(B_RING, Some(&root), &mut |a| {
            seen = a.iter().map(|s| s.to_string()).collect();
            untracked(a)
        }));
        assert!(seen.get(2).map_or(false, |p| p.ends_with("p-l060-carriers-B_2026-09-21.md")), "hashed the wrong file: {seen:?}");
        let line = d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("");
        assert!(line.contains(&format!("git-blob {BLOB} — {B_HANDBACK},")), "the digest line must name the hand-back: {line}");
    }

    #[test]
    fn the_other_files_a_ring_names_are_listed_as_not_hashed() {
        let root = b_checkout();
        let d = delivered(digest_gate(B_RING, Some(&root), &mut untracked));
        let line = d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("");
        for other in ["exo_memory/handback/p-six-reds-B_2026-09-19.md", "exo_memory/handback/p-ask001-abstain-B_2026-09-20.md"] {
            assert!(line.contains("not hashed: ") && line.contains(other), "{other} must be named as NOT hashed: {line}");
        }
    }

    #[test]
    fn a_handback_path_wins_over_an_earlier_changed_file() {
        let ring = "Changed consonance/README.md and dev/NOTES.md; hand-back at exo_memory/handback/p-y-A_2026-09-21.md\nNEXT: x";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-y-A_2026-09-21.md"));
    }

    // ── D098: an OLDER hand-back named BEFORE the delivered one — the case L069 §1 named and left unguarded ─────────

    #[test]
    fn an_older_hand_back_named_first_loses_to_the_newer_one_delivered() {
        let ring = "Reworded exo_memory/handback/p-old-A_2026-09-19.md in place. \
                    Hand-back: exo_memory/handback/p-new-A_2026-09-21.md\nNEXT: librarian read it";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-new-A_2026-09-21.md"));
    }

    #[test]
    fn on_the_same_date_the_hand_back_carrying_the_ring_s_own_lap_wins() {
        let ring = "D098 packet A. Changed exo_memory/handback/p-l069-ringdigest-A_2026-09-21.md (its §1). \
                    Hand-back exo_memory/handback/p-d098-ringdigest-A_2026-09-21.md\nNEXT: x";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-d098-ringdigest-A_2026-09-21.md"));
    }

    #[test]
    fn the_ring_s_own_lap_outranks_a_later_date() {
        // A pane delivering yesterday's lap after midnight, naming a newer file it touched: the lap says which is the
        // hand-back, and the date only breaks a tie the lap leaves.
        let ring = "L070 packet 1. See exo_memory/handback/p-other-C_2026-09-22.md; \
                    hand-back exo_memory/handback/p-l070-fastforward-A_2026-09-21.md\nNEXT: x";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-l070-fastforward-A_2026-09-21.md"));
    }

    #[test]
    fn a_four_letter_word_is_not_a_lap_id() {
        // Found as a surviving mutant: without the digit check, `dead` (THE_DEAD_LAP.md is on disk) made p-dead a lap match.
        let ring = "hand-back exo_memory/handback/p-y-A_2026-09-21.md; also touched exo_memory/handback/p-dead-A_2026-09-21.md, \
                    the dead file\nNEXT: x";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-y-A_2026-09-21.md"));
    }

    #[test]
    fn a_lap_id_is_one_letter_and_three_digits_no_more() {
        // Specification, pinned by a surviving mutant; no real ring has had this shape.
        let ring = "hand-back exo_memory/handback/p-y-A_2026-09-21.md; see exo_memory/handback/p-l0601-A_2026-09-21.md, L0601\nNEXT: x";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-y-A_2026-09-21.md"));
    }

    #[test]
    fn a_lap_id_matches_a_whole_name_segment_not_a_substring() {
        // Specification, pinned by a surviving mutant: `l069` is inside `l0695` and must not match it.
        let ring = "L069 packet 2. Changed exo_memory/handback/p-l0695-x-A_2026-09-21.md; \
                    hand-back exo_memory/handback/p-l069-y-A_2026-09-21.md\nNEXT: x";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-l069-y-A_2026-09-21.md"));
    }

    #[test]
    fn with_nothing_to_rank_by_the_first_handback_path_still_wins() {
        // THE RESIDUAL, pinned so a change to it is visible: same date, no lap id in either name. Text cannot say which
        // was delivered; the first is hashed and the other is listed on the digest line as not hashed.
        let ring = "Reworded exo_memory/handback/p-x-A_2026-09-21.md; hand-back exo_memory/handback/p-y-A_2026-09-21.md";
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-x-A_2026-09-21.md"));
    }

    #[test]
    fn with_no_handback_path_the_first_md_is_still_the_pointer() {
        assert_eq!(pointer_in("notes at exo_memory/loop/plan_x.md, and dev/y.md").as_deref(), Some("exo_memory/loop/plan_x.md"));
    }

    #[test]
    fn a_path_the_ring_names_twice_is_listed_once() {
        let root = fixture("exo_memory/handback/p-y-A_2026-09-21.md", "hello\n");
        let ring = "hand-back at exo_memory/handback/p-y-A_2026-09-21.md; changed dev/NOTES.md, see dev/NOTES.md §2\nNEXT: x";
        let d = delivered(digest_gate(ring, Some(&root), &mut untracked));
        let line = d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("");
        assert_eq!(line.matches("dev/NOTES.md").count(), 1, "one path, one mention on the digest line: {line}");
    }

    #[test]
    fn a_ring_naming_one_file_says_nothing_about_others() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let d = delivered(digest_gate(RING, Some(&root), &mut untracked));
        assert!(!d.text.contains("not hashed"), "a single pointer must not grow a list: {}", d.text);
    }

    // ── D214: the SOURCES: slot is never the pointer ─────────────────────────────────────────────────────────────
    // B's D212 look: a ring that cited a path (in the /c/… spelling the SOURCES gate asks the seat to use as its call spelled it)
    // ONLY on its SOURCES: line was REFUSED by this gate, which took that path for the ring's pointer. The slot is now taken out
    // before the pointer is chosen; the delivered text keeps it.
    const SLOT_ONLY: &str = "D212 B's look is filed.\n\nSOURCES: /c/Users/n/Desktop/lighthouse/exo_memory/loop/plan_x.md · `git log -1`\n\nNEXT: librarian read it when the ring arrives";

    #[test]
    fn a_path_only_on_the_sources_line_is_not_a_pointer_so_the_ring_is_delivered_not_refused() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let d = delivered(digest_gate(SLOT_ONLY, Some(&root), &mut |_| ok(BLOB)));
        assert!(d.text.contains("this call names no file to hash"), "expected the no-pointer mark: {}", d.text);
        assert!(d.text.contains("SOURCES: /c/Users/n/Desktop/lighthouse/exo_memory/loop/plan_x.md"), "the SOURCES line must reach the reader intact: {}", d.text);
        assert_eq!(d.audit.as_deref(), Some("call_librarian: no pointer to hash"));
        assert!(d.text.trim_end().ends_with("NEXT: librarian read it when the ring arrives"), "the trailer must stay last: {}", d.text);
    }

    #[test]
    fn the_pointer_is_the_one_in_the_prose_and_the_sources_paths_are_not_listed_as_also_named() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let ring = "hand-back at exo_memory/handback/p-x-A_2026-09-20.md\nSOURCES: /c/Users/n/lighthouse/exo_memory/loop/plan_x.md · C:\\Users\\n\\other.md\nNEXT: librarian x";
        let d = delivered(digest_gate(ring, Some(&root), &mut untracked));
        let line = d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("");
        assert!(line.contains("exo_memory/handback/p-x-A_2026-09-20.md"), "the digest line must name the prose pointer: {line}");
        assert!(!line.contains("plan_x.md") && !line.contains("not hashed"), "a SOURCES path was listed as named: {line}");
    }

    #[test]
    fn a_newer_dated_hand_back_on_the_sources_line_does_not_outrank_the_ring_s_own_pointer() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let ring = "hand-back at exo_memory/handback/p-x-A_2026-09-20.md\nSOURCES: exo_memory/handback/p-y-B_2026-09-30.md\nNEXT: librarian x";
        assert_eq!(pointer_in(&without_sources(ring)).as_deref(), Some("exo_memory/handback/p-x-A_2026-09-20.md"));
        assert_eq!(pointer_in(ring).as_deref(), Some("exo_memory/handback/p-y-B_2026-09-30.md"), "control: without the slot taken out the newer date wins, which is the bug");
        let d = delivered(digest_gate(ring, Some(&root), &mut untracked));
        assert!(d.text.contains("exo_memory/handback/p-x-A_2026-09-20.md, 6 bytes"), "wrong file hashed: {}", d.text);
    }

    #[test]
    fn the_slot_ends_at_a_blank_line_or_the_next_trailer_and_continuation_lines_belong_to_it() {
        assert_eq!(without_sources("a\nSOURCES: x/y.md\n- c/d.md\n- e/f.md\n\nhand-back g/h.md\nNEXT: z"), "a\n\nhand-back g/h.md\nNEXT: z");
        assert_eq!(without_sources("SOURCES: x/y.md\nNEXT: z"), "NEXT: z", "the trailer directly under the slot must survive");
        assert_eq!(without_sources("no slot here\nNEXT: z"), "no slot here\nNEXT: z");
        assert_eq!(pointer_in(&without_sources("SOURCES: a/b.md\n\nfiled: exo_memory/handback/p-q_2026-10-02.md\nNEXT: z")).as_deref(), Some("exo_memory/handback/p-q_2026-10-02.md"));
    }

    #[test]
    fn the_slot_head_is_the_hooks_head_and_nothing_looser() {
        for yes in ["SOURCES: a", "SOURCES:", "**SOURCES:** a", "- SOURCES: a", "> SOURCES : a", "  SOURCES:a"] {
            assert!(is_sources_head(yes), "should be a slot head: {yes}");
        }
        for no in ["RESOURCES: a", "sources: a", "SOURCES here", "see SOURCES: a", "NEXT: SOURCES: a", ""] {
            assert!(!is_sources_head(no), "must not be a slot head: {no}");
        }
        assert_eq!(without_sources("filed exo_memory/handback/p_2026-10-02.md; the sources were read"), "filed exo_memory/handback/p_2026-10-02.md; the sources were read");
    }

    #[test]
    fn a_ring_whose_own_pointer_is_not_repo_relative_is_still_refused_and_the_refusal_says_which_spelling_it_wants() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let m = refused(digest_gate("hand-back at /c/Users/n/lighthouse/exo_memory/handback/p-x-A_2026-09-20.md\nSOURCES: exo_memory/loop/a.md\nNEXT: librarian x", Some(&root), &mut |_| ok(BLOB)));
        assert!(m.contains("not a repo-relative path"), "{m}");
        assert!(m.contains("repo-relative path in the ring's prose") && m.contains("never taken as the pointer"), "the refusal must name the one spelling: {m}");
    }

    // ── the pane's digest never survives ─────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_pane_supplied_digest_never_reaches_the_reader() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let d = delivered(digest_gate(RING, Some(&root), &mut |_| ok(BLOB)));
        assert!(!d.text.contains(STALE), "the pane's stale digest survived the gate: {}", d.text);
        assert!(!d.text.to_lowercase().contains("sha256"), "the pane's digest WORD survived: {}", d.text);
    }

    const HEX64: &str = "1F3AC4D9E5B6C7A8091A2B3C4D5E6F7081920A1B2C3D4E5F60718293A4B5C6D7";
    const COMMIT: &str = "18101a870c6f2e9d4b7a5038e1f6c2d9b8a70534";

    /// A digest word in a file's name is part of the name.
    #[test]
    fn a_path_whose_name_carries_a_digest_word_is_still_the_pointer() {
        for p in ["exo_memory/handback/p-git-blob-fix-A_2026-09-20.md", "exo_memory/handback/sha256_notes.md", "exo_memory/sha1/p-x.md"] {
            for ring in [format!("Hand-back: {p}\nNEXT: x"), format!("(see {p}); done\nNEXT: x"), format!("at `{p}`.\nNEXT: x")] {
                assert_eq!(strip_supplied_digests(&ring), (ring.clone(), 0));
            }
            let root = fixture(p, "hello\n");
            let d = delivered(digest_gate(&format!("Hand-back: {p}\nNEXT: x"), Some(&root), &mut untracked));
            assert!(d.text.contains(&format!("git-blob {BLOB} — {p},")), "{}", d.text);
        }
    }

    #[test]
    fn a_digest_beside_a_path_is_removed_and_the_path_kept() {
        let p = "exo_memory/handback/p-git-blob-fix-A_2026-09-20.md";
        for ring in [
            format!("{p} sha256 {STALE}"),
            format!("{p} (sha256:{STALE})"),
            format!("{p}:sha256:{STALE}"),
            format!("{p},sha256={STALE}"),
            format!("sha256 of {p}: {STALE}"),
            format!("git-blob of {p}: {BLOB}"),
            format!("{STALE}  {p}"),
        ] {
            let (out, n) = strip_supplied_digests(&ring);
            assert!(!out.contains(STALE) && !out.contains(BLOB), "{ring} -> {out}");
            assert_eq!(pointer_in(&out).as_deref(), Some(p), "{ring} -> {out}");
            assert_eq!(n, 1, "{ring} -> {out}");
        }
    }

    #[test]
    fn a_digest_is_removed_whatever_joins_it_to_its_word() {
        for (word, hex) in [("sha256", STALE), ("SHA-256", HEX64), ("sha1", BLOB), ("git-blob", BLOB), ("git-blob", "ce01362")] {
            for join in [" ", " = ", " is ", ": ", " := ", " -> ", "=", ":", ":\n", " =\n  "] {
                let (out, n) = strip_supplied_digests(&format!("the {word}{join}{hex}, as filed"));
                assert!(!out.contains(hex), "{word}{join:?}: {out}");
                assert_eq!(n, 1, "{word}{join:?}: {out}");
            }
        }
    }

    #[test]
    fn a_whole_sha256_is_removed_wherever_it_stands() {
        for ring in [format!("filed\n{STALE}\nNEXT: x"), format!("sha256 of the copy I had read before: {HEX64}"), format!("two: `{STALE}`, ({HEX64}).")] {
            let (out, n) = strip_supplied_digests(&ring);
            assert!(!out.contains(STALE) && !out.contains(HEX64), "{ring} -> {out}");
            assert!(n >= 1, "{out}");
        }
    }

    /// A commit id is not a digest of the hand-back, and the reader needs it.
    #[test]
    fn a_commit_id_in_the_prose_survives_beside_a_digest() {
        for c in [COMMIT, "18101a870"] {
            for ring in [
                format!("landed as {c}; git-blob {BLOB}"),
                format!("git-blob {BLOB}, landed as {c}"),
                format!("git-blob:{BLOB} {c} is the commit"),
                format!("no sha256 — {c} is the commit"),
                format!("the git-blob at commit {c} is the ring's to say"),
                format!("no git-blob; {c} is the commit"),
                format!("the ring says the git-blob\n{c} is the commit"),
                format!("BASE: C:/w/git-blob-fix {c}"),
            ] {
                let (out, _) = strip_supplied_digests(&ring);
                assert!(out.contains(c), "{ring} -> {out}");
                assert!(!out.contains(BLOB), "{ring} -> {out}");
            }
        }
    }

    #[test]
    fn a_name_made_of_sixty_four_hex_characters_is_kept_inside_a_path() {
        for ring in [format!("kept at dev/{STALE}.md"), format!("kept at dev/{STALE}/x.md"), format!("kept at dev/run_{STALE}.log")] {
            assert_eq!(strip_supplied_digests(&ring), (ring.clone(), 0));
        }
    }

    #[test]
    fn lines_with_no_digest_keep_their_own_spacing() {
        let ring = "  a   table | row\n\n\tindented, commit 18101a870\nNEXT:  x";
        assert_eq!(strip_supplied_digests(&format!("{ring}\nsha256 {STALE}")).0.rsplit_once('\n').unwrap().0, ring);
    }

    #[test]
    fn the_ring_computes_from_the_file_the_pointer_names() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let mut seen: Vec<String> = Vec::new();
        let d = delivered(digest_gate(RING, Some(&root), &mut |a| {
            seen = a.iter().map(|s| s.to_string()).collect();
            untracked(a)
        }));
        assert_eq!(seen.get(0).map(String::as_str), Some("hash-object"), "args: {seen:?}");
        assert_eq!(seen.get(1).map(String::as_str), Some("--no-filters"), "args: {seen:?}");
        assert!(
            seen.get(2).map_or(false, |p| p.ends_with("p-x-A_2026-09-20.md") && p.contains(&*root.to_string_lossy())),
            "the ring must hash the file under the checkout, not the bare pointer: {seen:?}"
        );
        assert!(d.text.contains(&format!("git-blob {BLOB}")), "the computed digest is not in the text: {}", d.text);
        assert!(d.text.contains("exo_memory/handback/p-x-A_2026-09-20.md"), "the digest must name its file: {}", d.text);
        assert!(d.text.contains("6 bytes"), "the digest line must carry the size it hashed: {}", d.text);
    }

    #[test]
    fn the_digest_line_leaves_the_next_trailer_last() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let d = delivered(digest_gate(RING, Some(&root), &mut untracked));
        let last = d.text.lines().rev().find(|l| !l.trim().is_empty()).unwrap_or("");
        assert!(last.starts_with("NEXT:"), "the trailer must stay last: {last:?}");
    }

    // ── what refuses ─────────────────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_pointer_with_no_readable_file_is_refused_with_the_path_in_it() {
        let root = fixture("exo_memory/handback/other.md", "x\n");
        let m = refused(digest_gate(RING, Some(&root), &mut untracked));
        assert!(m.contains("exo_memory/handback/p-x-A_2026-09-20.md"), "the refusal must name the path: {m}");
        assert!(m.contains("NOT delivered"), "the pane must be told the hand-back did not go: {m}");
    }

    #[test]
    fn a_pointer_that_climbs_out_of_the_checkout_is_refused_with_the_path_in_it() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let text = "see ../../elsewhere/p-x.md\nNEXT: librarian read it when it lands";
        let m = refused(digest_gate(text, Some(&root), &mut |_| ok(BLOB)));
        assert!(m.contains("../../elsewhere/p-x.md"), "the refusal must name the path: {m}");
    }

    // ── what marks instead of refusing, because this verb loses work when it refuses ─────────────────────────────

    #[test]
    fn no_checkout_marks_the_absence_and_still_delivers() {
        let d = delivered(digest_gate(RING, None, &mut |_| Err("no checkout".to_string())));
        assert!(d.text.contains(&format!("NO {DIGEST_MARK}")), "the absence must be visible: {}", d.text);
        assert!(!d.text.contains(STALE), "and the pane's digest is still gone: {}", d.text);
    }

    #[test]
    fn a_git_that_cannot_run_marks_the_absence_and_still_delivers() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let d = delivered(digest_gate(RING, Some(&root), &mut |_| Err("git is not on PATH".to_string())));
        assert!(d.text.contains(&format!("NO {DIGEST_MARK}")), "the absence must be visible: {}", d.text);
        assert!(!d.text.contains(BLOB), "no digest may be invented when the command failed: {}", d.text);
    }

    /// git exiting 0 is not the same as git printing an object id — `hash-object` can succeed and print a warning, and
    /// a message pasted into the ring as a digest is exactly the class this gate exists to stop.
    #[test]
    fn a_zero_exit_with_something_that_is_not_an_object_id_is_no_digest() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let d = delivered(digest_gate(RING, Some(&root), &mut |_| ok("warning: LF will be replaced by CRLF\n")));
        assert!(d.text.contains(&format!("NO {DIGEST_MARK}")), "a non-id must read as NO digest: {}", d.text);
        assert!(!d.text.contains("warning:"), "git's chatter must never be printed as a digest: {}", d.text);
    }

    /// The escaping pointer must be refused BECAUSE it escapes, not because nothing happens to be there: this fixture
    /// puts a real file outside the checkout, so a gate that dropped the `..` check would hash it and deliver.
    #[test]
    fn a_pointer_to_a_real_file_outside_the_checkout_is_still_refused() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        // Named from the root's own unique directory name, not from the pid: the pid is shared by every test in the
        // run, and this file is written into the temp root that they all share.
        let outside = root
            .parent()
            .unwrap()
            .join(format!("{}-outside.md", root.file_name().unwrap().to_string_lossy()));
        std::fs::write(&outside, "not the pane's file\n").unwrap();
        let rel = format!("../{}", outside.file_name().unwrap().to_string_lossy());
        assert!(root.join(&rel).is_file(), "fixture: the escaping path must really exist");
        let text = format!("see {rel}\nNEXT: librarian read it when it lands");
        let m = refused(digest_gate(&text, Some(&root), &mut |_| ok(BLOB)));
        assert!(m.contains(&rel), "the refusal must name the path: {m}");
        let _ = std::fs::remove_file(&outside);
    }

    #[test]
    fn a_call_with_no_pointer_is_delivered_rather_than_refused() {
        let text = "the read is done\nNEXT: librarian score it when the others are in";
        let d = delivered(digest_gate(text, None, &mut |_| Err("no checkout".to_string())));
        assert!(d.text.contains("NEXT:"), "the hand-back must still go: {}", d.text);
    }

    // ── the command and its value are real, not a shape I agreed with myself ─────────────────────────────────────

    // ── the wiring, read from the source: the gate runs, in the right place, and decides nothing else ────────────
    // The anchors are built with `concat!` so a search string cannot match this test's own text (the D076 lesson).

    fn librarian_body() -> String {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let f = src.split("async fn call_librarian(").nth(1).expect("call_librarian moved — re-point this test").to_string();
        f.split("\n    }\n").next().unwrap_or(&f).to_string()
    }

    #[test]
    fn the_ring_hashes_before_it_checks_the_trailer_and_before_it_sends() {
        let b = librarian_body();
        let gate = b.find(concat!("digest_gate", "_at(")).expect("call_librarian does not run the digest gate");
        let trailer = b.find(concat!("trailer_", "gate(")).expect("the trailer gate");
        // The call is wrapped across two lines (`self` then `.send_chair(...)`), so the anchor is the method and its
        // command, never `self.send_chair(` — that spelling does not occur in this body and would pass on nothing.
        let send = b.find(concat!(".send_", "chair(ChairCmd::CallLibrarian")).expect("the delivery");
        assert!(gate < trailer && trailer < send, "order must be digest gate < trailer gate < delivery");
    }

    #[test]
    fn a_refused_digest_keeps_the_attempt_on_the_board() {
        let b = librarian_body();
        assert!(b.contains(concat!("refused_digest", "_row(&who, &text)")), "a digest refusal must keep the pointer");
        assert!(
            b.contains(concat!("DigestVerdict::", "Refuse(msg)")) && b.contains(concat!("Content::text(", "msg)")),
            "the refusal must be what the pane is told"
        );
    }

    #[test]
    fn the_digest_gate_changes_no_gate_decision() {
        let b = librarian_body();
        let addr = b.find(concat!("auth_", "address(\"call_librarian\")")).expect("the address gate");
        let station = b.find(concat!("auth_", "station(\"call_librarian\")")).expect("the station gate");
        let gate = b.find(concat!("digest_gate", "_at(")).expect("the digest gate");
        assert!(addr < station && station < gate, "the digest gate runs AFTER both gates and replaces neither");
        let g = {
            let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
            let f = src.split("fn digest_gate(").nth(1).expect("digest_gate moved").to_string();
            f.split("\n}\n").next().unwrap_or(&f).to_string()
        };
        for forbidden in [concat!("auth_", "address"), concat!("auth_", "station"), concat!("address", "_row")] {
            assert!(!g.contains(forbidden), "the digest gate must not touch who may ring: found {forbidden}");
        }
    }

    #[test]
    fn the_real_command_returns_the_known_blob_id_of_a_known_file() {
        let root = fixture("exo_memory/handback/p-x-A_2026-09-20.md", "hello\n");
        let d = delivered(digest_gate_at(RING, Some(&root)));
        // `git hash-object` of "hello\n" is this id in every git repository on earth.
        assert!(d.text.contains(&format!("git-blob {BLOB}")), "real git did not return the known id: {}", d.text);
    }
}

/// THE DIGEST HASHES THE COMMITTED BLOB (D732 piece 4). A landing pushes from its own worktree, so the shared checkout the
/// ring runs in has either no copy of the hand-back or a stale one: the first was refused (D731), the second was delivered
/// with the stale copy's digest (D729, D730), a false pass. Every case here builds real repositories (a bare `origin`, the
/// "shared" checkout the ring hashes in, and a "scratch" clone that commits and pushes the way a landing does) and runs the
/// gate with the real git runner. Needs `git` on PATH.
#[cfg(test)]
mod digest_committed_tests {
    use crate::test_scratch::Limited as _;
    use super::*;
    use std::path::{Path, PathBuf};
    use std::process::Command;

    const P: &str = "exo_memory/handback/p-x-A_2026-09-20.md";
    const RING: &str = "Hand-back at exo_memory/handback/p-x-A_2026-09-20.md.\nNEXT: librarian collate when both are in";
    const PUSHED: &str = "the hand-back as the landing committed and pushed it\n";
    const STALE: &str = "an older copy left untracked in the shared checkout\n";

    static N: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);

    fn git(dir: &Path, args: &[&str]) -> String {
        let o = Command::new("git").arg("-C").arg(dir).args(args).limited().output().expect("git on PATH");
        assert!(o.status.success(), "fixture git {args:?} failed: {}", String::from_utf8_lossy(&o.stderr));
        String::from_utf8_lossy(&o.stdout).trim().to_string()
    }

    fn blob_of(body: &str) -> String {
        let dir = crate::test_scratch::root();
        std::fs::create_dir_all(&dir).unwrap();
        let o = Command::new("git").args(["hash-object", "--no-filters", "--stdin"]).current_dir(&dir)
            .stdin(std::process::Stdio::piped()).stdout(std::process::Stdio::piped()).spawn().expect("git on PATH");
        use std::io::Write;
        o.stdin.as_ref().unwrap().write_all(body.as_bytes()).unwrap();
        String::from_utf8_lossy(&crate::test_scratch::wait_within(o, crate::test_scratch::CHILD_LIMIT, "git hash-object --stdin").unwrap().stdout).trim().to_string()
    }

    struct Fx {
        _hold: crate::test_scratch::Scratch,
        shared: PathBuf,
        scratch: PathBuf,
    }

    fn clone_into(origin: &Path, dir: &Path) {
        let o = Command::new("git").args(["clone", "--quiet"]).arg(origin).arg(dir).limited().output().expect("git on PATH");
        assert!(o.status.success(), "fixture clone failed: {}", String::from_utf8_lossy(&o.stderr));
        for (k, v) in [("user.email", "fixture@digest.gate"), ("user.name", "fixture"), ("core.autocrlf", "false")] {
            git(dir, &["config", k, v]);
        }
    }

    fn write(root: &Path, rel: &str, body: &str) {
        let p = root.join(rel);
        std::fs::create_dir_all(p.parent().unwrap()).unwrap();
        std::fs::write(p, body).unwrap();
    }

    fn commit(root: &Path, rel: &str, body: &str) {
        write(root, rel, body);
        git(root, &["add", "--", rel]);
        git(root, &["commit", "--quiet", "-m", "fixture", "--", rel]);
    }

    impl Fx {
        /// origin with one seed commit; `shared` and `scratch` both cloned from it, so neither has the hand-back yet.
        fn new() -> Fx {
            let n = N.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
            let base = crate::test_scratch::root().join(format!("digest-committed-{}-{}-{n}", std::process::id(), now_ms()));
            let (origin, seed, shared, scratch) = (base.join("origin.git"), base.join("seed"), base.join("shared"), base.join("scratch"));
            std::fs::create_dir_all(&origin).unwrap();
            git(&origin, &["init", "--quiet", "--bare", "-b", "main"]);
            std::fs::create_dir_all(&seed).unwrap();
            git(&seed, &["init", "--quiet", "-b", "main"]);
            for (k, v) in [("user.email", "fixture@digest.gate"), ("user.name", "fixture"), ("core.autocrlf", "false")] {
                git(&seed, &["config", k, v]);
            }
            commit(&seed, "README.md", "fixture repository\n");
            git(&seed, &["remote", "add", "origin", &origin.to_string_lossy()]);
            git(&seed, &["push", "--quiet", "origin", "main"]);
            clone_into(&origin, &shared);
            clone_into(&origin, &scratch);
            Fx { _hold: crate::test_scratch::Scratch::owning(base), shared, scratch }
        }
        /// The landing: commit the hand-back in the scratch clone and push it. The shared checkout does not pull.
        fn land(&self, body: &str) {
            commit(&self.scratch, P, body);
            git(&self.scratch, &["push", "--quiet", "origin", "main"]);
        }
        fn line(&self) -> String {
            let d = match digest_gate_at(RING, Some(&self.shared)) {
                DigestVerdict::Deliver(d) => d,
                DigestVerdict::Refuse(m) => panic!("refused, expected delivery: {m}"),
            };
            d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("").to_string()
        }
    }

    #[test]
    fn a_pointer_whose_file_exists_only_in_a_pushed_commit_is_hashed_not_refused() {
        let fx = Fx::new();
        fx.land(PUSHED);
        assert!(!fx.shared.join(P).exists(), "control: the shared checkout has no copy");
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} — {P},", blob_of(PUSHED))), "the pushed blob must be the digest: {line}");
        assert!(line.contains("origin/main"), "the line must say which ref was hashed: {line}");
    }

    #[test]
    fn a_stale_untracked_copy_in_the_checkout_does_not_change_the_digest() {
        let fx = Fx::new();
        fx.land(PUSHED);
        write(&fx.shared, P, STALE);
        let line = fx.line();
        assert!(!line.contains(&blob_of(STALE)), "the stale working copy was hashed (the D729 false pass): {line}");
        assert!(line.contains(&format!("git-blob {} — {P},", blob_of(PUSHED))), "the pushed blob must be the digest: {line}");
    }

    #[test]
    fn the_size_on_the_line_is_the_committed_blob_s_not_the_working_copy_s() {
        let fx = Fx::new();
        fx.land(PUSHED);
        write(&fx.shared, P, STALE);
        let line = fx.line();
        assert!(line.contains(&format!("{} bytes", PUSHED.len())), "the committed size must be named: {line}");
    }

    #[test]
    fn a_newer_pushed_blob_wins_over_an_older_one_in_the_checkout_s_head() {
        let fx = Fx::new();
        fx.land(STALE);
        git(&fx.shared, &["pull", "--quiet", "--ff-only", "origin", "main"]);
        fx.land(PUSHED);
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "origin/main, fetched at ring, must win over HEAD: {line}");
    }

    /// A commit of the hand-back at a stated time, so two lines that split can be told apart by their dates.
    fn commit_at(root: &Path, rel: &str, body: &str, when: &str) {
        write(root, rel, body);
        git(root, &["add", "--", rel]);
        let o = Command::new("git").arg("-C").arg(root).args(["commit", "--quiet", "-m", "fixture", "--", rel])
            .env("GIT_AUTHOR_DATE", when).env("GIT_COMMITTER_DATE", when).limited().output().expect("git on PATH");
        assert!(o.status.success(), "fixture commit failed: {}", String::from_utf8_lossy(&o.stderr));
    }

    #[test]
    fn a_newer_local_commit_wins_over_the_older_pushed_copy() {
        let fx = Fx::new();
        fx.land(STALE);
        git(&fx.shared, &["pull", "--quiet", "--ff-only", "origin", "main"]);
        commit(&fx.shared, P, PUSHED);
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "HEAD is ahead of origin/main, so its copy is the newer: {line}");
        assert!(line.contains("HEAD") && line.contains("origin/main"), "the line must say which copy was hashed and which was passed over: {line}");
    }

    #[test]
    fn of_two_copies_on_lines_that_split_the_later_commit_wins() {
        for (local, pushed, newer) in [("2026-03-02T10:00:00Z", "2026-03-01T10:00:00Z", PUSHED), ("2026-03-01T10:00:00Z", "2026-03-02T10:00:00Z", STALE)] {
            let fx = Fx::new();
            commit_at(&fx.shared, P, PUSHED, local);
            commit_at(&fx.scratch, P, STALE, pushed);
            git(&fx.scratch, &["push", "--quiet", "origin", "main"]);
            let line = fx.line();
            assert!(line.contains(&format!("git-blob {} —", blob_of(newer))), "local {local}, pushed {pushed}: {line}");
        }
    }

    #[test]
    fn a_newer_copy_committed_on_another_branch_wins_over_the_older_pushed_one() {
        let fx = Fx::new();
        fx.land(STALE);
        let wt = fx.worktree("pane-a");
        commit_at(&wt, P, PUSHED, "2031-01-01T10:00:00Z");
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "a worktree's branch holds the newer commit of the path: {line}");
        assert!(line.contains("origin/main holds an older one"), "the line must say which copy was passed over: {line}");
    }

    #[test]
    fn a_branch_no_worktree_is_on_never_outranks_the_copy_in_origin_main_or_head() {
        let fx = Fx::new();
        fx.land(PUSHED);
        git(&fx.shared, &["pull", "--quiet", "--ff-only", "origin", "main"]);
        git(&fx.shared, &["checkout", "--quiet", "-b", "kept-aside"]);
        commit_at(&fx.shared, P, STALE, "2031-01-01T10:00:00Z");
        git(&fx.shared, &["checkout", "--quiet", "main"]);
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "a branch kept aside, checked out nowhere, was hashed: {line}");
    }

    #[test]
    fn a_worktree_s_copy_committed_no_later_than_the_pushed_one_does_not_replace_it() {
        let fx = Fx::new();
        commit_at(&fx.scratch, P, PUSHED, "2030-06-01T10:00:00Z");
        git(&fx.scratch, &["push", "--quiet", "origin", "main"]);
        let wt = fx.worktree("pane-a");
        commit_at(&wt, P, STALE, "2030-06-01T10:00:00Z");
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "a tie went to the worktree's copy: {line}");
        let wt = fx.worktree("pane-b");
        commit_at(&wt, P, STALE, "2030-05-01T10:00:00Z");
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "an earlier commit on a worktree's branch was hashed: {line}");
    }

    #[test]
    fn a_copy_read_from_an_origin_that_could_not_be_fetched_says_so() {
        let mut git = |a: &[&str]| match (a.first().copied(), a.last().copied()) {
            (Some("fetch"), _) => Ok(GitOut { code: 1, stdout: String::new() }),
            (Some("rev-parse"), Some(spec)) if spec.starts_with("origin/main:") => Ok(GitOut { code: 0, stdout: format!("{}\n", "a".repeat(40)) }),
            (Some("rev-parse"), _) => Ok(GitOut { code: 1, stdout: String::new() }),
            (Some("cat-file"), _) if a.get(1) == Some(&"-t") => Ok(GitOut { code: 0, stdout: "blob\n".into() }),
            (Some("cat-file"), _) => Ok(GitOut { code: 0, stdout: "7\n".into() }),
            _ => Err(format!("not scripted: {a:?}")),
        };
        let d = match digest_gate(RING, Some(Path::new("no-such-checkout")), &mut git) {
            DigestVerdict::Deliver(d) => d,
            DigestVerdict::Refuse(m) => panic!("refused, expected delivery: {m}"),
        };
        let line = d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("");
        assert!(line.contains(&"a".repeat(40)) && line.contains("not fetched"), "a cached ref was certified as fetched at ring: {line}");
    }

    /// The digest line and the audit line for RING, with an origin that cannot be reached.
    fn unreachable(fx: &Fx) -> [String; 2] {
        git(&fx.shared, &["remote", "set-url", "origin", &fx.shared.join("no-such-origin.git").to_string_lossy()]);
        match digest_gate_at(RING, Some(&fx.shared)) {
            DigestVerdict::Deliver(d) => [d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("").to_string(), d.audit.unwrap_or_default()],
            DigestVerdict::Refuse(m) => panic!("refused, expected delivery: {m}"),
        }
    }

    #[test]
    fn a_copy_only_in_head_says_origin_was_not_fetched_on_the_line_and_in_the_audit() {
        let fx = Fx::new();
        commit(&fx.shared, P, PUSHED);
        for said in unreachable(&fx) {
            assert!(said.contains(&blob_of(PUSHED)) && said.contains("HEAD"), "control: HEAD's copy was hashed: {said}");
            assert!(said.contains("origin was not fetched"), "{said}");
        }
    }

    #[test]
    fn a_cached_origin_main_says_it_was_not_fetched_on_the_line_and_in_the_audit() {
        let fx = Fx::new();
        fx.land(PUSHED);
        git(&fx.shared, &["fetch", "--quiet", "origin", "main"]);
        for said in unreachable(&fx) {
            assert!(said.contains(&blob_of(PUSHED)) && said.contains("origin was not fetched"), "{said}");
        }
    }

    #[test]
    fn a_fetched_origin_is_not_said_to_be_unfetched() {
        let fx = Fx::new();
        commit(&fx.shared, P, PUSHED);
        let line = fx.line();
        assert!(line.contains(&blob_of(PUSHED)) && !line.contains("not fetched"), "{line}");
    }

    #[test]
    fn a_commit_only_in_the_checkout_s_head_is_hashed_over_its_working_copy() {
        let fx = Fx::new();
        commit(&fx.shared, P, PUSHED);
        write(&fx.shared, P, STALE);
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "an unpushed local commit is still a commit: {line}");
        assert!(line.contains("HEAD"), "the line must say HEAD was hashed: {line}");
    }

    #[test]
    fn a_path_untracked_everywhere_is_hashed_from_the_working_file_and_says_so() {
        let fx = Fx::new();
        write(&fx.shared, P, STALE);
        let line = fx.line();
        assert!(line.contains(&format!("git-blob {} —", blob_of(STALE))), "the fallback must still hash the file: {line}");
        assert!(line.contains("working file"), "the line must say it is the working file, untracked: {line}");
    }

    #[test]
    fn a_path_in_no_ref_and_no_file_is_still_refused() {
        let fx = Fx::new();
        match digest_gate_at(RING, Some(&fx.shared)) {
            DigestVerdict::Refuse(m) => assert!(m.contains(P), "the refusal names the path: {m}"),
            DigestVerdict::Deliver(d) => panic!("delivered with nothing to hash: {}", d.text),
        }
    }

    #[test]
    fn when_the_fetch_fails_a_path_in_no_ref_is_not_hashed_from_the_working_file() {
        let fx = Fx::new();
        git(&fx.shared, &["remote", "set-url", "origin", &fx.shared.join("no-such-origin.git").to_string_lossy()]);
        write(&fx.shared, P, STALE);
        let line = fx.line();
        assert!(!line.contains(&blob_of(STALE)), "an unfetched origin cannot prove the path untracked: {line}");
        assert!(line.contains(&format!("NO {DIGEST_MARK}")), "the absence must be visible: {line}");
    }

    #[test]
    fn a_pointer_naming_a_directory_committed_at_origin_main_is_not_hashed_as_a_file() {
        let fx = Fx::new();
        commit(&fx.scratch, &format!("{P}/inside.md"), PUSHED);
        git(&fx.scratch, &["push", "--quiet", "origin", "main"]);
        let tree = git(&fx.scratch, &["rev-parse", &format!("origin/main:{P}")]);
        assert_eq!(git(&fx.scratch, &["cat-file", "-t", &tree]), "tree", "control: the pointer names a tree at origin/main");
        let line = fx.line();
        assert!(!line.contains(&tree), "a tree id was delivered as the pointer's digest: {line}");
        assert!(line.contains(&format!("NO {DIGEST_MARK}")), "the absence must be visible: {line}");
        assert!(line.contains("is a tree, not a file"), "the line must say the pointer names a tree: {line}");
    }

    // ── THE POINTER IS READ WHERE THE PANE WROTE IT ──────────────────────────────────────────────────────────────
    // A pane writes its hand-back in its own worktree, and the file reaches the shared checkout only at the land. The gate
    // read the shared checkout alone, so a real hand-back was refused as "no readable file", and an absolute pointer to it
    // as "not repo-relative". The worktrees are the checkout's own (`git worktree list`), so a file outside every one of
    // them is still refused, and so is a path that leaves one through a junction.

    const WT_BODY: &str = "the hand-back as the pane wrote it in its worktree\n";

    impl Fx {
        fn base(&self) -> PathBuf {
            self.shared.parent().unwrap().to_path_buf()
        }
        /// A worktree of the shared checkout, as a pane makes one off the base.
        fn worktree(&self, name: &str) -> PathBuf {
            let wt = self.base().join(name);
            git(&self.shared, &["worktree", "add", "--quiet", "-b", name, &wt.to_string_lossy()]);
            wt
        }
        fn verdict(&self, ring: &str) -> DigestVerdict {
            digest_gate_at(ring, Some(&self.shared))
        }
    }

    /// The path as a ring writes it: forward slashes, so the pointer scan sees one token with a `/`.
    fn fwd(p: &Path) -> String {
        p.to_string_lossy().replace('\\', "/")
    }

    fn ring_at(pointer: &str) -> String {
        format!("Hand-back at {pointer}.\nNEXT: librarian collate when both are in")
    }

    fn line_of(v: DigestVerdict) -> String {
        match v {
            DigestVerdict::Deliver(d) => d.text.lines().find(|l| l.contains(DIGEST_MARK)).unwrap_or("").to_string(),
            DigestVerdict::Refuse(m) => panic!("refused, expected delivery: {m}"),
        }
    }

    #[test]
    fn a_repo_relative_pointer_whose_file_is_only_in_a_worktree_is_hashed_there() {
        let fx = Fx::new();
        let wt = fx.worktree("pane-a");
        write(&wt, P, WT_BODY);
        assert!(!fx.shared.join(P).exists(), "control: the shared checkout has no copy");
        let line = line_of(fx.verdict(RING));
        assert!(line.contains(&format!("git-blob {} — {P},", blob_of(WT_BODY))), "the worktree's file must be the digest: {line}");
        assert!(line.contains(&fwd(&wt)) || line.contains(&*wt.to_string_lossy()), "the line must name the worktree it read: {line}");
    }

    #[test]
    fn an_absolute_pointer_to_a_hand_back_in_a_worktree_is_hashed_where_it_was_written() {
        let fx = Fx::new();
        let wt = fx.worktree("pane-a");
        write(&wt, P, WT_BODY);
        let abs = fwd(&wt.join(P));
        let line = line_of(fx.verdict(&ring_at(&abs)));
        assert!(line.contains(&format!("git-blob {} — {abs},", blob_of(WT_BODY))), "the file where it was written must be the digest: {line}");
        assert!(line.contains(&format!("{} bytes", WT_BODY.len())), "the line must carry its size: {line}");
    }

    #[test]
    fn an_absolute_pointer_into_the_checkout_itself_is_hashed_as_its_committed_blob() {
        let fx = Fx::new();
        fx.land(PUSHED);
        write(&fx.shared, P, STALE);
        let line = line_of(fx.verdict(&ring_at(&fwd(&fx.shared.join(P)))));
        assert!(line.contains(&format!("git-blob {} —", blob_of(PUSHED))), "an absolute path into the checkout must keep D732's committed blob: {line}");
        assert!(!line.contains(&blob_of(STALE)), "the stale working copy was hashed: {line}");
    }

    #[test]
    fn a_relative_pointer_in_two_worktrees_with_different_files_gets_no_digest_and_is_still_delivered() {
        let fx = Fx::new();
        let (a, b) = (fx.worktree("pane-a"), fx.worktree("pane-b"));
        write(&a, P, WT_BODY);
        write(&b, P, STALE);
        let line = line_of(fx.verdict(RING));
        assert!(line.contains(&format!("NO {DIGEST_MARK}")), "with two different files the gate cannot say which was delivered: {line}");
        assert!(!line.contains(&blob_of(WT_BODY)) && !line.contains(&blob_of(STALE)), "neither file may be certified: {line}");
    }

    #[test]
    fn a_relative_pointer_in_no_ref_no_checkout_and_no_worktree_is_still_refused_with_its_path() {
        let fx = Fx::new();
        let wt = fx.worktree("pane-a");
        write(&wt, "exo_memory/handback/other.md", WT_BODY);
        match fx.verdict(RING) {
            DigestVerdict::Refuse(m) => assert!(m.contains(P), "the refusal names the path: {m}"),
            DigestVerdict::Deliver(d) => panic!("delivered with nothing to hash: {}", d.text),
        }
    }

    #[test]
    fn an_absolute_pointer_naming_no_file_is_refused_with_its_path() {
        let fx = Fx::new();
        let wt = fx.worktree("pane-a");
        let abs = fwd(&wt.join(P));
        match fx.verdict(&ring_at(&abs)) {
            DigestVerdict::Refuse(m) => assert!(m.contains(&abs), "the refusal names the path: {m}"),
            DigestVerdict::Deliver(d) => panic!("delivered with nothing to hash: {}", d.text),
        }
    }

    #[test]
    fn an_absolute_pointer_to_a_real_file_outside_the_checkout_and_its_worktrees_is_refused() {
        let fx = Fx::new();
        fx.worktree("pane-a");
        let outside = fx.base().join("elsewhere").join("p-x-A_2026-09-20.md");
        write(&fx.base(), "elsewhere/p-x-A_2026-09-20.md", WT_BODY);
        let abs = fwd(&outside);
        match fx.verdict(&ring_at(&abs)) {
            DigestVerdict::Refuse(m) => assert!(m.contains(&abs), "the refusal names the path: {m}"),
            DigestVerdict::Deliver(d) => panic!("a file outside every worktree was hashed: {}", d.text),
        }
    }

    /// The stream is really there, so only the colon rule can refuse it (a pointer to nothing is refused anyway).
    #[cfg(windows)]
    #[test]
    fn an_absolute_pointer_with_a_second_colon_is_refused() {
        let fx = Fx::new();
        let wt = fx.worktree("pane-a");
        write(&wt, P, WT_BODY);
        let abs = format!("{}:x.md", fwd(&wt.join(P)));
        std::fs::write(&abs, STALE).unwrap();
        assert_eq!(std::fs::read_to_string(&abs).unwrap(), STALE, "control: the stream reads back");
        match fx.verdict(&ring_at(&abs)) {
            DigestVerdict::Refuse(m) => assert!(m.contains(&abs), "the refusal names the path: {m}"),
            DigestVerdict::Deliver(d) => panic!("a stream spelling was hashed: {}", d.text),
        }
    }

    /// A junction inside a worktree that leads out of it: the path is spelled inside the worktree, the file is not.
    #[cfg(windows)]
    #[test]
    fn a_pointer_that_leaves_a_worktree_through_a_junction_is_refused_in_both_spellings() {
        let fx = Fx::new();
        let wt = fx.worktree("pane-a");
        let outside = fx.base().join("elsewhere");
        write(&outside, "p-x-A_2026-09-20.md", WT_BODY);
        let link = wt.join("exo_memory").join("handback");
        std::fs::create_dir_all(link.parent().unwrap()).unwrap();
        // Backslashes: cmd reads a `/` in a path as a switch.
        let back = |p: &Path| p.to_string_lossy().replace('/', "\\");
        let o = Command::new("cmd").arg("/c").arg("mklink").arg("/J").arg(back(&link)).arg(back(&outside)).limited().output().expect("cmd");
        assert!(o.status.success(), "fixture junction failed: {}", String::from_utf8_lossy(&o.stderr));
        assert!(wt.join(P).is_file(), "control: the file reads through the junction");
        let mut missed = Vec::new();
        for ring in [RING.to_string(), ring_at(&fwd(&wt.join(P)))] {
            if let DigestVerdict::Deliver(d) = fx.verdict(&ring) {
                if d.text.contains(&blob_of(WT_BODY)) {
                    missed.push(d.text);
                }
            }
        }
        assert!(missed.is_empty(), "a file outside the worktree was hashed through a junction: {missed:?}");
    }
}

// ── THE MAP GATE (D586, plan_consonance_learns_from_the_reader_2026-10-30.md Part 3, pane E) ────────────────────────
// A hand-back whose repository gained or lost source files since the packet's base, with no MAP.md in the same diff, is
// the map going stale one lap at a time: everyone writes what they built, nobody checks that the map heard. Created and
// deleted files are gated because that is mechanical; a file changed in place is not, because whether its entry still
// reads true is judgment.
//
// HOW THE GATE LEARNS THE REPOSITORY AND THE BASE: from the ring itself, one line per repository,
//     BASE: <checkout path> <base commit>
// above the SOURCES: line. The packet names both (its "branch … off <sha>" and the worktree the pane made), and the pane is
// the one seat that knows which checkout it worked in; a ring may name two repositories and then carries two lines. The
// commit must be a sha, never a ref, because a ref moves after the packet is sent. A ring with NO BASE line is delivered
// with a mark saying it was not checked, in both modes, and the mark is posted, so the rings that skip the gate can be
// counted; a lap that changed no repository has nothing to name.
//
// WHAT FAILS LOUDLY. A BASE line the gate cannot use (no commit, a commit that is not a sha, a checkout git cannot open, a
// base that is not a commit there, a git that does not run) never passes in silence. gates_mode strict refuses the ring,
// and the attempt is posted to the board as every refused call_librarian is (D077). gates_mode light delivers it with a
// bracketed "MAP GATE COULD NOT RUN" line naming the checkout and the reason, posts the same line, and says strict would
// refuse.
//
// What it reads: `git diff --no-renames --name-status <base> HEAD` in the named checkout, so a rename or a split counts as
// the files it deleted and created. HEAD is the committed tree: a file the pane has not committed is not seen.
const MAP_MARK: &str = "map gate";
const MAP_GATED: [&str; 4] = ["src/", "app/", "consonance/src-tauri/src/", "consonance/tools/"];
const MAP_LIST_MAX: usize = 40;

#[derive(Debug)]
enum MapVerdict {
    /// Send `text`; post each `audit` line to the board.
    Deliver { text: String, audit: Vec<String> },
    /// Send nothing; tell the pane `reply` and post each `audit` line.
    Refuse { reply: String, audit: Vec<String> },
}

/// The rest of a `BASE:` line after its label (markdown emphasis around the label tolerated, as `is_sources_head` does), or None.
pub(crate) fn base_line_rest(line: &str) -> Option<&str> {
    let t = line.trim_start_matches(|c: char| c == '*' || c == '_' || c == '>' || c == '-' || c.is_whitespace());
    let rest = t.strip_prefix("BASE")?.trim_start_matches(|c: char| c == '*' || c == '_').trim_start();
    Some(rest.strip_prefix(':')?.trim_start_matches(|c: char| c == '*' || c == '_'))
}

/// One BASE line read: the checkout (everything before the last word, so a path keeps its spaces) and the commit, or what the line lacks.
pub(crate) fn parse_base_line(rest: &str) -> Result<(String, String), String> {
    let quote = |c: char| c == '`' || c == '"' || c == '\'';
    let Some((checkout, commit)) = rest.trim().rsplit_once(char::is_whitespace) else {
        return Err("the line names no commit (BASE: <checkout path> <base commit>)".to_string());
    };
    let checkout = checkout.trim().trim_matches(quote).trim();
    let commit = commit.trim_matches(|c: char| quote(c) || c == '.' || c == ',' || c == ';');
    if checkout.is_empty() {
        return Err("the line names no checkout (BASE: <checkout path> <base commit>)".to_string());
    }
    if !(7..=40).contains(&commit.len()) || !commit.chars().all(|c| c.is_ascii_hexdigit()) {
        return Err(format!("the commit is not a sha of 7 to 40 hex characters, and a ref moves after the packet is sent: {commit}"));
    }
    Ok((checkout.to_string(), commit.to_string()))
}

pub(crate) enum MapOne {
    /// Nothing created or deleted under the source folders.
    Clean(String),
    /// Files created or deleted, and MAP.md in the same diff.
    Updated(String),
    /// Files created or deleted, and no MAP.md: the line without its mode note.
    Stale(String),
}

/// One repository: resolve HEAD and the base there, read the diff between them, decide. `Err` is the gate failing, with why.
pub(crate) fn map_one(checkout: &str, base: &str, git: &mut dyn FnMut(&str, &[&str]) -> Result<GitOut, String>) -> Result<MapOne, String> {
    let sha = |o: &GitOut| {
        let s = o.stdout.trim();
        (o.code == 0 && s.len() == 40 && s.chars().all(|c| c.is_ascii_hexdigit())).then(|| s.to_string())
    };
    let head = match git(checkout, &["rev-parse", "--verify", "--quiet", "HEAD^{commit}"]) {
        Ok(o) => sha(&o).ok_or_else(|| format!("git cannot open a checkout there (rev-parse HEAD, exit {})", o.code))?,
        Err(e) => return Err(format!("git could not run: {e}")),
    };
    let base_at = format!("{base}^{{commit}}");
    let b = match git(checkout, &["rev-parse", "--verify", "--quiet", &base_at]) {
        Ok(o) => sha(&o).ok_or_else(|| format!("{base} is not a commit in that checkout"))?,
        Err(e) => return Err(format!("git could not run: {e}")),
    };
    let out = match git(checkout, &["-c", "core.quotePath=false", "diff", "--no-renames", "--name-status", &b, &head]) {
        Ok(o) if o.code == 0 => o.stdout,
        Ok(o) => return Err(format!("git diff {}..{} failed (exit {})", &b[..7], &head[..7], o.code)),
        Err(e) => return Err(format!("git could not run: {e}")),
    };
    let is_map = |p: &str| p.rsplit('/').next() == Some("MAP.md");
    let rows: Vec<(char, &str)> = out
        .lines()
        .filter_map(|l| l.split_once('\t'))
        .filter_map(|(s, p)| s.chars().next().map(|c| (c, p.trim())))
        .collect();
    let map_changed = rows.iter().any(|(_, p)| is_map(p));
    let gated: Vec<String> = rows
        .iter()
        .filter(|(s, p)| (*s == 'A' || *s == 'D') && !is_map(p) && MAP_GATED.iter().any(|g| p.starts_with(g)))
        .map(|(s, p)| format!("{s} {p}"))
        .collect();
    let span = format!("{checkout} {}..{}", &b[..7], &head[..7]);
    let n = gated.len();
    Ok(if n == 0 {
        MapOne::Clean(format!("[{MAP_MARK}: {span} — no source file created or deleted]"))
    } else if map_changed {
        MapOne::Updated(format!("[{MAP_MARK}: {span} — {n} source file(s) created or deleted, and MAP.md changed]"))
    } else {
        let mut list = gated.iter().take(MAP_LIST_MAX).cloned().collect::<Vec<_>>().join(", ");
        if n > MAP_LIST_MAX {
            list.push_str(&format!(", +{} more", n - MAP_LIST_MAX));
        }
        MapOne::Stale(format!("[MAP NOT UPDATED — {span}: {n} source file(s) created or deleted and no MAP.md in the diff: {list}"))
    })
}

fn map_refusal(lines: &[String]) -> String {
    format!(
        "refused by the map gate:\n{}\n\
         The hand-back was NOT delivered, and the attempt was posted to the board.\n\
         Recovery: for each file created or deleted, add, change or remove its entry in that repository's MAP.md and commit it there; \
         for a line the gate could not use, correct it. Then ring again. The line is BASE: <checkout path> <base commit sha>, one per \
         repository the lap changed, above the SOURCES: line.",
        lines.join("\n")
    )
}

/// The gate failed as a whole (its task did not finish): loud in light, a refusal in strict, as for any line it cannot use.
fn map_gate_failed(text: &str, mode: crate::trailer::GateMode, why: &str) -> MapVerdict {
    let light = mode == crate::trailer::GateMode::Light;
    let line = format!("[MAP GATE COULD NOT RUN — {why}{}]", if light { "; gates_mode light, strict would refuse" } else { "" });
    if light {
        MapVerdict::Deliver { text: insert_before_trailer(text, &line), audit: vec![line] }
    } else {
        MapVerdict::Refuse { reply: map_refusal(&[line.clone()]), audit: vec![format!("REFUSED BY THE MAP GATE: {line}")] }
    }
}

/// The gate, pure but for the injected `git(checkout, args)` — `digest_gate`'s shape, for its reason. Audit lines carry no
/// caller; `call_librarian` prefixes who rang.
fn map_gate(
    text: &str,
    mode: crate::trailer::GateMode,
    git: &mut dyn FnMut(&str, &[&str]) -> Result<GitOut, String>,
) -> MapVerdict {
    let light = mode == crate::trailer::GateMode::Light;
    let tail = if light { "; gates_mode light, strict would refuse" } else { "" };
    let body = text.replace("\r\n", "\n");
    let bases: Vec<(String, Result<(String, String), String>)> = body
        .split('\n')
        .filter_map(|l| base_line_rest(l).map(|r| (l.trim().to_string(), parse_base_line(r))))
        .collect();
    if bases.is_empty() {
        let line = "[NO map check — this ring names no BASE: line (BASE: <checkout path> <base commit>, one per repository it changed)]";
        return MapVerdict::Deliver {
            text: insert_before_trailer(text, line),
            audit: vec!["NO map check — the ring names no BASE: line".to_string()],
        };
    }
    let (mut lines, mut audit, mut bad) = (Vec::new(), Vec::new(), Vec::new());
    for (raw, parsed) in bases {
        let one = match parsed {
            Err(why) => Err(format!("the line \"{raw}\": {why}")),
            Ok((checkout, base)) => map_one(&checkout, &base, git).map_err(|why| format!("{checkout} {base}: {why}")),
        };
        match one {
            Ok(MapOne::Clean(l)) => lines.push(l),
            Ok(MapOne::Updated(l)) => {
                audit.push(l.clone());
                lines.push(l);
            }
            Ok(MapOne::Stale(l)) => {
                let l = format!("{l}{tail}]");
                bad.push(l.clone());
                lines.push(l);
            }
            Err(why) => {
                let l = format!("[MAP GATE COULD NOT RUN — {why}{tail}]");
                bad.push(l.clone());
                lines.push(l);
            }
        }
    }
    if !bad.is_empty() && !light {
        return MapVerdict::Refuse { reply: map_refusal(&bad), audit: bad.iter().map(|l| format!("REFUSED BY THE MAP GATE: {l}")).collect() };
    }
    audit.extend(bad);
    let text = lines.iter().fold(text.to_string(), |t, l| insert_before_trailer(&t, l));
    MapVerdict::Deliver { text, audit }
}

/// The gate as `call_librarian` calls it: the real `git -C <checkout> …`, bounded as the seal gate's is.
fn map_gate_at(text: &str, mode: crate::trailer::GateMode) -> MapVerdict {
    map_gate(text, mode, &mut |c, a| run_git_for_seal(std::path::Path::new(c), a))
}

/// The board row that KEEPS a hand-back refused by this gate (D077's terms, the digest row's family).
fn refused_map_row(who: &str, text: &str) -> String {
    refused_row_labelled("call_librarian REFUSED (map)", who, text)
}

#[cfg(test)]
mod map_gate_tests {
    use crate::test_scratch::Limited as _;
    use super::*;
    use crate::trailer::GateMode::{Light, Strict};

    const BASE40: &str = "e80b2af70000000000000000000000000000beef";
    const HEAD40: &str = "d586e00000000000000000000000000000000abc";
    const RING: &str = "D586 hand-back at exo_memory/handback/p-d586-map-gate-E_2026-10-31.md\n\
                        BASE: C:/w/lh e80b2af7\n\
                        SOURCES: exo_memory/loop/plan.md\n\
                        NEXT: librarian collate it when the others are in";

    fn ok(stdout: &str) -> Result<GitOut, String> {
        Ok(GitOut { code: 0, stdout: stdout.to_string() })
    }

    /// A git that answers the three questions the gate asks: the base, HEAD, and the diff between them.
    fn git_with(diff: &str) -> impl FnMut(&str, &[&str]) -> Result<GitOut, String> + '_ {
        move |_checkout, a| {
            if a.contains(&"diff") {
                ok(diff)
            } else if a.iter().any(|s| s.starts_with("HEAD")) {
                ok(&format!("{HEAD40}\n"))
            } else {
                ok(&format!("{BASE40}\n"))
            }
        }
    }

    fn delivered(v: MapVerdict) -> (String, Vec<String>) {
        match v {
            MapVerdict::Deliver { text, audit } => (text, audit),
            MapVerdict::Refuse { reply, .. } => panic!("refused, expected delivery: {reply}"),
        }
    }

    fn refused(v: MapVerdict) -> (String, Vec<String>) {
        match v {
            MapVerdict::Refuse { reply, audit } => (reply, audit),
            MapVerdict::Deliver { text, .. } => panic!("delivered, expected a refusal: {text}"),
        }
    }

    fn last_line(t: &str) -> &str {
        t.lines().rev().find(|l| !l.trim().is_empty()).unwrap_or("")
    }

    // ── the three rows the order names ───────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_new_source_file_with_no_map_change_is_delivered_with_a_warning_naming_it_in_light() {
        let (text, audit) = delivered(map_gate(RING, Light, &mut git_with("A\tconsonance/tools/new-tool.js\nM\tconsonance/src-tauri/src/mcp.rs\n")));
        let line = text.lines().find(|l| l.contains("MAP NOT UPDATED")).unwrap_or_else(|| panic!("no warning: {text}"));
        assert!(line.contains("A consonance/tools/new-tool.js"), "the warning must name the file: {line}");
        assert!(!line.contains("mcp.rs"), "a file changed in place is not gated: {line}");
        assert!(line.contains("strict would refuse"), "light must say what strict does: {line}");
        assert!(audit.iter().any(|a| a.contains("MAP NOT UPDATED") && a.contains("new-tool.js")), "the warning must reach the board: {audit:?}");
    }

    #[test]
    fn a_new_source_file_with_the_map_changed_passes() {
        let (text, _) = delivered(map_gate(RING, Strict, &mut git_with("A\tconsonance/tools/new-tool.js\nM\tconsonance/src-tauri/src/MAP.md\n")));
        assert!(!text.contains("MAP NOT UPDATED"), "{text}");
        let line = text.lines().find(|l| l.contains(MAP_MARK)).unwrap_or_else(|| panic!("no map line: {text}"));
        assert!(line.contains("MAP.md changed"), "{line}");
    }

    #[test]
    fn strict_refuses_a_new_source_file_with_no_map_change_and_names_it() {
        let (reply, audit) = refused(map_gate(RING, Strict, &mut git_with("A\tsrc/core/newpart.js\n")));
        assert!(reply.contains("A src/core/newpart.js"), "{reply}");
        assert!(reply.contains("NOT delivered"), "the pane must be told it did not go: {reply}");
        assert!(reply.contains("BASE:"), "the refusal must say how to recover: {reply}");
        assert!(!audit.is_empty(), "a refusal must reach the board");
    }

    // ── the plan's other two rows ────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_change_to_an_existing_file_passes() {
        let (text, _) = delivered(map_gate(RING, Strict, &mut git_with("M\tsrc/core/close.js\nM\tapp/core/coreshell.js\n")));
        let line = text.lines().find(|l| l.contains(MAP_MARK)).unwrap_or_else(|| panic!("no map line: {text}"));
        assert!(line.contains("no source file created or deleted"), "{line}");
    }

    #[test]
    fn a_deleted_file_warns() {
        let (text, _) = delivered(map_gate(RING, Light, &mut git_with("D\tapp/core/oldpart.js\n")));
        assert!(text.lines().any(|l| l.contains("MAP NOT UPDATED") && l.contains("D app/core/oldpart.js")), "{text}");
    }

    // ── what is gated and what is not ────────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_rename_reads_as_the_file_deleted_and_the_file_created() {
        let mut seen: Vec<String> = Vec::new();
        let (reply, _) = refused(map_gate(RING, Strict, &mut |c, a| {
            if a.contains(&"diff") {
                seen = a.iter().map(|s| s.to_string()).collect();
            }
            git_with("D\tsrc/geom/a.js\nA\tsrc/geom/b.js\n")(c, a)
        }));
        assert!(seen.iter().any(|s| s == "--no-renames"), "the diff must not fold a rename into one row: {seen:?}");
        assert!(reply.contains("D src/geom/a.js") && reply.contains("A src/geom/b.js"), "{reply}");
    }

    #[test]
    fn files_outside_the_four_source_folders_are_not_gated() {
        let diff = "A\texo_memory/handback/p-x-E_2026-10-31.md\nA\tdocs/new.md\nA\tconsonance/hooks/new.js\nA\tsrcx/y.js\nD\ttest/old.test.js\n";
        let (text, _) = delivered(map_gate(RING, Strict, &mut git_with(diff)));
        assert!(!text.contains("MAP NOT UPDATED"), "{text}");
    }

    #[test]
    fn a_new_map_md_is_the_map_change_not_a_gated_file() {
        // t180 keeps its map at the root; lighthouse keeps it inside a gated folder.
        for diff in ["A\tMAP.md\nA\tsrc/x.js\n", "A\tconsonance/src-tauri/src/MAP.md\nA\tconsonance/src-tauri/src/new.rs\n"] {
            let (text, _) = delivered(map_gate(RING, Strict, &mut git_with(diff)));
            assert!(!text.contains("MAP NOT UPDATED"), "{diff}: {text}");
            assert!(text.lines().any(|l| l.contains("— 1 source file(s) created or deleted, and MAP.md changed")), "the map is not a source file: {text}");
        }
        let (text, _) = delivered(map_gate(RING, Strict, &mut git_with("A\tconsonance/src-tauri/src/MAP.md\n")));
        assert!(text.lines().any(|l| l.contains("no source file created or deleted")), "a new map alone creates no source file: {text}");
    }

    #[test]
    fn a_long_list_is_capped_and_says_how_many_it_left_out() {
        let diff: String = (0..55).map(|i| format!("A\tsrc/many/f{i:02}.js\n")).collect();
        let (text, _) = delivered(map_gate(RING, Light, &mut git_with(&diff)));
        let line = text.lines().find(|l| l.contains("MAP NOT UPDATED")).unwrap();
        assert!(line.contains("55 source file(s)"), "{line}");
        assert!(line.contains("f39.js") && !line.contains("f40.js"), "{line}");
        assert!(line.contains("+15 more"), "{line}");
    }

    // ── the BASE line ────────────────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn the_gate_asks_git_in_the_checkout_the_ring_names_for_the_base_it_names() {
        let mut calls: Vec<(String, Vec<String>)> = Vec::new();
        let ring = "hand-back at exo_memory/handback/p.md\n**BASE:** `C:/Users/n/Downloads/lh wt e586` e80b2af7.\nNEXT: librarian x";
        let _ = map_gate(ring, Strict, &mut |c, a| {
            calls.push((c.to_string(), a.iter().map(|s| s.to_string()).collect()));
            git_with("")(c, a)
        });
        assert!(!calls.is_empty(), "the gate asked git nothing");
        assert!(calls.iter().all(|(c, _)| c == "C:/Users/n/Downloads/lh wt e586"), "a checkout path keeps its spaces and loses its quoting: {calls:?}");
        assert!(calls.iter().any(|(_, a)| a.iter().any(|s| s.starts_with("e80b2af7"))), "the base the ring named: {calls:?}");
        let diff = calls.iter().find(|(_, a)| a.contains(&"diff".to_string())).expect("no diff");
        assert!(diff.1.contains(&BASE40.to_string()) && diff.1.contains(&HEAD40.to_string()), "the diff runs between the resolved commits: {diff:?}");
    }

    #[test]
    fn every_base_line_is_checked() {
        let ring = "hand-back at exo_memory/handback/p.md\nBASE: C:/w/t180 a6af8cf\nBASE: C:/w/lh e80b2af7\nNEXT: librarian x";
        let (text, _) = delivered(map_gate(ring, Light, &mut |c, a| {
            git_with(if c.ends_with("t180") { "A\tsrc/core/n.js\n" } else { "M\tconsonance/tools/x.js\n" })(c, a)
        }));
        assert!(text.lines().any(|l| l.contains("MAP NOT UPDATED") && l.contains("C:/w/t180") && l.contains("src/core/n.js")), "{text}");
        assert!(text.lines().any(|l| l.contains(MAP_MARK) && l.contains("C:/w/lh") && l.contains("no source file created or deleted")), "{text}");
    }

    #[test]
    fn a_ring_with_no_base_line_is_delivered_marked_and_counted_in_both_modes() {
        let ring = "hand-back at exo_memory/handback/p.md\nSOURCES: none (no state claims)\nNEXT: librarian x";
        for mode in [Light, Strict] {
            let mut asked = false;
            let (text, audit) = delivered(map_gate(ring, mode, &mut |_, _| {
                asked = true;
                ok("")
            }));
            assert!(!asked, "with no BASE line there is nothing to ask git");
            assert!(text.contains("NO map check"), "{text}");
            assert!(audit.iter().any(|a| a.contains("NO map check")), "the skip must be countable: {audit:?}");
        }
    }

    #[test]
    fn the_gate_s_line_sits_above_the_next_trailer() {
        for v in [map_gate(RING, Light, &mut git_with("A\tsrc/x.js\n")), map_gate(RING, Strict, &mut git_with("M\tsrc/x.js\n"))] {
            let (text, _) = delivered(v);
            assert!(last_line(&text).starts_with("NEXT:"), "the trailer must stay last: {text}");
        }
    }

    // ── a gate that cannot run is loud ───────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_base_line_it_cannot_use_is_loud_in_light_and_refused_in_strict() {
        for (ring, why) in [
            ("p at exo_memory/handback/p.md\nBASE: C:/w/lh\nNEXT: librarian x", "no commit"),
            ("p at exo_memory/handback/p.md\nBASE: C:/w/lh origin/main\nNEXT: librarian x", "not a sha"),
            ("p at exo_memory/handback/p.md\nBASE: C:/w/lh e80b\nNEXT: librarian x", "not a sha"),
            ("p at exo_memory/handback/p.md\nBASE:\nNEXT: librarian x", "no commit"),
        ] {
            let (text, audit) = delivered(map_gate(ring, Light, &mut git_with("")));
            let line = text.lines().find(|l| l.contains("MAP GATE COULD NOT RUN")).unwrap_or_else(|| panic!("{ring}: not loud: {text}"));
            assert!(line.contains(why) && line.contains("strict would refuse"), "{line}");
            assert!(audit.iter().any(|a| a.contains("MAP GATE COULD NOT RUN")), "{audit:?}");
            let (reply, _) = refused(map_gate(ring, Strict, &mut git_with("")));
            assert!(reply.contains(why), "{reply}");
        }
    }

    #[test]
    fn a_base_that_is_not_a_commit_in_that_checkout_is_loud() {
        let mut git = |_: &str, a: &[&str]| {
            if a.iter().any(|s| s.starts_with("e80b2af7")) { Ok(GitOut { code: 1, stdout: String::new() }) } else { git_with("")("", a) }
        };
        let (text, _) = delivered(map_gate(RING, Light, &mut git));
        assert!(text.lines().any(|l| l.contains("MAP GATE COULD NOT RUN") && l.contains("e80b2af7") && l.contains("not a commit")), "{text}");
        let (reply, _) = refused(map_gate(RING, Strict, &mut git));
        assert!(reply.contains("not a commit"), "{reply}");
    }

    #[test]
    fn a_git_that_does_not_run_or_a_diff_that_fails_is_loud() {
        let (text, _) = delivered(map_gate(RING, Light, &mut |_, _| Err("git is not on PATH".to_string())));
        assert!(text.lines().any(|l| l.contains("MAP GATE COULD NOT RUN") && l.contains("git is not on PATH")), "{text}");
        let mut diff_fails = |c: &str, a: &[&str]| if a.contains(&"diff") { Ok(GitOut { code: 128, stdout: String::new() }) } else { git_with("")(c, a) };
        let (text, _) = delivered(map_gate(RING, Light, &mut diff_fails));
        assert!(text.lines().any(|l| l.contains("MAP GATE COULD NOT RUN") && l.contains("diff")), "{text}");
        refused(map_gate(RING, Strict, &mut |_, _| Err("git is not on PATH".to_string())));
    }

    // ── the real command, on a real repository ───────────────────────────────────────────────────────────────────

    #[test]
    fn real_git_on_a_scratch_repository_warns_then_passes_once_the_map_is_committed() {
        static N: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
        let n = N.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        let dir = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("map-gate-{}-{}-{n}", std::process::id(), now_ms())));
        std::fs::create_dir_all(dir.join("src")).unwrap();
        let sh = |args: &[&str]| {
            let o = std::process::Command::new("git").arg("-C").arg(&*dir).args(["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false"]).args(args).limited().output().expect("git");
            assert!(o.status.success(), "git {args:?}: {}", String::from_utf8_lossy(&o.stderr));
            String::from_utf8_lossy(&o.stdout).trim().to_string()
        };
        sh(&["init", "-q"]);
        std::fs::write(dir.join("src/old.js"), "1\n").unwrap();
        sh(&["add", "."]);
        sh(&["commit", "-q", "-m", "base"]);
        let base = sh(&["rev-parse", "HEAD"]);
        std::fs::write(dir.join("src/new.js"), "2\n").unwrap();
        sh(&["add", "."]);
        sh(&["commit", "-q", "-m", "new"]);
        let ring = format!("hand-back at exo_memory/handback/p.md\nBASE: {} {}\nNEXT: librarian x", dir.to_string_lossy(), &base[..12]);
        let (reply, _) = refused(map_gate_at(&ring, Strict));
        assert!(reply.contains("A src/new.js"), "{reply}");
        std::fs::write(dir.join("MAP.md"), "src/new.js: the new part\n").unwrap();
        sh(&["add", "."]);
        sh(&["commit", "-q", "-m", "map"]);
        let (text, _) = delivered(map_gate_at(&ring, Strict));
        assert!(text.lines().any(|l| l.contains("MAP.md changed")), "{text}");
    }

    #[test]
    fn real_git_on_a_folder_that_is_no_checkout_is_loud() {
        let dir = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("map-gate-none-{}-{}", std::process::id(), now_ms())));
        std::fs::create_dir_all(&*dir).unwrap();
        let ring = format!("p at exo_memory/handback/p.md\nBASE: {} e80b2af7\nNEXT: librarian x", dir.join("not-here").to_string_lossy());
        let (text, _) = delivered(map_gate_at(&ring, Light));
        assert!(text.contains("MAP GATE COULD NOT RUN"), "{text}");
    }

    // ── the wiring, read from the source (anchors built with concat!, the D076 lesson) ─────────────────────────────

    fn librarian_body() -> String {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let f = src.split("async fn call_librarian(").nth(1).expect("call_librarian moved — re-point this test").to_string();
        f.split("\n    }\n").next().unwrap_or(&f).to_string()
    }

    #[test]
    fn the_map_gate_runs_after_the_digest_and_before_the_trailer_gate_and_the_delivery() {
        let b = librarian_body();
        let digest = b.find(concat!("digest_gate", "_at(")).expect("the digest gate");
        let map = b.find(concat!("map_gate", "_at(")).expect("call_librarian does not run the map gate");
        let trailer = b.find(concat!("trailer_", "gate(")).expect("the trailer gate");
        let send = b.find(concat!(".send_", "chair(ChairCmd::CallLibrarian")).expect("the delivery");
        assert!(digest < map && map < trailer && trailer < send, "order must be digest < map < trailer < delivery");
    }

    #[test]
    fn a_refused_map_keeps_the_attempt_on_the_board_and_reads_the_mode_on_the_calling_thread() {
        let b = librarian_body();
        assert!(b.contains(concat!("refused_map", "_row(&who, &text)")), "a map refusal must keep the pointer");
        assert!(b.contains(concat!("MapVerdict::", "Refuse {")), "the refusal arm");
        let mode = b.find(concat!("let map_mode = ", "gates_mode()")).expect("the mode is read before the blocking task");
        let spawn = b[mode..].find("spawn_blocking").map(|i| i + mode).expect("off the async thread");
        assert!(mode < spawn, "under cargo test the mode is thread-local, so it must be read before the task is spawned");
    }
}

// ── THE NEXT-TRAILER GATE (P-TRAILER-GATE wiring, D069, pane B) ──────────────────────────────────────────────────
// The check, the per-verb policy and the texts live in `trailer.rs` and are proven there. This is the ONE decision each
// verb makes with them, as a pure function, so the three behaviours below are tested by calling it rather than by
// reading source. The verbs only act on its answer: return the reply, or send the text, and post the audit line.

/// What a verb does with its message after the trailer check.
#[derive(Debug, PartialEq, Eq)]
enum TrailerDecision {
    /// Send `text`, always the message unchanged. `audit`, when present, is the board line. `note`, when present, is the
    /// warning for the SENDER, returned in its own tool result (D633: it used to be appended to the receiver's copy).
    Deliver { text: String, audit: Option<String>, note: Option<String> },
    /// Send nothing. Return `reply` to the caller (it carries the message back whole) and post `audit`.
    Refuse { reply: String, audit: String },
}

/// D277 part 2: the paperwork gates' ONE switch, `gates_mode` in ~/.consonance.json. Absent, unreadable, not JSON, or anything but "light"
/// (trimmed, any case) is `Strict`, today's behaviour. The hooks read the same key (`consonance/hooks/sources-gate.js` `gatesModeFrom`).
pub fn gates_mode_from(raw: &str) -> crate::trailer::GateMode {
    use crate::trailer::GateMode;
    match serde_json::from_str::<serde_json::Value>(raw.trim_start_matches('\u{feff}')) {
        Ok(v) => match v.get("gates_mode").and_then(|m| m.as_str()) {
            Some(m) if m.trim().eq_ignore_ascii_case("light") => GateMode::Light,
            _ => GateMode::Strict,
        },
        Err(_) => GateMode::Strict,
    }
}
fn gates_mode_at(path: &std::path::Path) -> crate::trailer::GateMode {
    std::fs::read_to_string(path).map(|s| gates_mode_from(&s)).unwrap_or(crate::trailer::GateMode::Strict)
}
// Under `cargo test` the live ~/.consonance.json is NOT read, so the suite never depends on the keeper's switch; a test sets the mode it means
// (TEST_GATES_MODE, Strict by default). The file read itself is tested through `gates_mode_at` on temp files.
#[cfg(test)]
thread_local! { static TEST_GATES_MODE: std::cell::Cell<crate::trailer::GateMode> = const { std::cell::Cell::new(crate::trailer::GateMode::Strict) }; }
fn gates_mode() -> crate::trailer::GateMode {
    #[cfg(test)]
    {
        TEST_GATES_MODE.with(|m| m.get())
    }
    #[cfg(not(test))]
    {
        gates_mode_at(&std::path::PathBuf::from(std::env::var("USERPROFILE").unwrap_or_else(|_| ".".into())).join(".consonance.json"))
    }
}

/// Check `text`'s trailer and decide, on `trailer::policy(verb)`. A compliant message is delivered unchanged with no
/// board line. `verb_name` is how the audit line names the call (e.g. `chair_inject -> B`, `call_librarian from A`).
fn trailer_gate(verb: crate::trailer::Verb, verb_name: &str, text: &str) -> TrailerDecision {
    // L084: `check_for`, not `check` — the verb decides whether the collation's `OUTPUT → NEXT:` line is owed
    // (call_chair only). For call_librarian and chair_inject it returns exactly what `check` did.
    use crate::trailer::{check_for, policy, policy_in, refusal_text, sender_note, Action, GateMode};
    let why = match check_for(verb, text) {
        Ok(_) => return TrailerDecision::Deliver { text: text.to_string(), audit: None, note: None },
        Err(why) => why,
    };
    // D273: the refusal's GATES.md pointer, resolved to the path it has on this machine (the first occurrence is the pointer line).
    let reply = refusal_text(verb, why, text).replacen(crate::trailer::GATES_DOC, &crate::gates_doc_path(), 1);
    // The refusal's first line is "refused by the NEXT-trailer gate: <what is missing>." — reuse it, so the board and
    // the seat are told the same thing in the same words.
    let missing = reply
        .lines()
        .next()
        .unwrap_or("")
        .trim_start_matches("refused by the NEXT-trailer gate: ")
        .trim_end_matches('.')
        .to_string();
    // D277 part 2: the mode decides; in Strict, `policy_in` is `policy` exactly. A Light delivery that Strict would have refused says so on its
    // board line, so the refusals the switch turned into warnings can still be counted.
    let mode = gates_mode();
    let softened = mode == GateMode::Light && policy(verb) == Action::Refuse;
    match policy_in(verb, mode) {
        Action::Refuse => TrailerDecision::Refuse { audit: format!("{verb_name} REFUSED BY THE NEXT-TRAILER GATE: {missing}"), reply },
        Action::WarnAndDeliver => TrailerDecision::Deliver {
            text: text.to_string(),
            note: Some(sender_note(why)),
            audit: Some(if softened {
                format!("{verb_name} DELIVERED WITHOUT A NEXT TRAILER (gates_mode light; strict would refuse): {missing}")
            } else {
                format!("{verb_name} DELIVERED WITHOUT A NEXT TRAILER: {missing}")
            }),
        },
    }
}

/// D633: what the sender is told, with the trailer note after it when there is one.
fn with_sender_note(out: String, note: Option<String>) -> String {
    match note {
        Some(n) => format!("{out}\n\n{n}"),
        None => out,
    }
}

#[cfg(test)]
mod trailer_gate_tests {
    use super::*;
    use crate::trailer::{Verb, RULE_FILE};

    /// D273: a refused message names GATES.md at the path it has on this machine (under `cargo test` the checkout is the crate's
    /// own repo, and the file is there once GATES.md lands), and still returns the message whole.
    #[test]
    fn a_refusal_names_gates_md_at_its_resolved_path() {
        let msg = "a ring with no trailer";
        let TrailerDecision::Refuse { reply, .. } = trailer_gate(Verb::ChairInject, "chair_inject -> B", msg) else { panic!("not refused") };
        let want = crate::gates_doc_path();
        assert!(reply.contains(&format!("How this gate works and why: {want}, section 3 (the NEXT trailer).")), "{reply}");
        assert!(reply.contains(msg), "the message is no longer returned whole");
    }

    /// This file's source, CRLF-normalised, cut at the method's closing brace (same rule as `tests::body_of`).
    fn body_of(header: &str) -> String {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let f = src.split(header).nth(1).unwrap_or_else(|| panic!("{header} moved — re-point this test")).to_string();
        f.split("\n    }\n").next().unwrap_or(&f).to_string()
    }

    const WITH: &str = "Hand-back: exo_memory/handback/x.md\n\nNEXT: librarian collate it when all four are in";
    // A's real ring from chunk 1, verbatim: a pointer and no trailer.
    const WITHOUT: &str = "[pane:A] P-STICK-APPLIER-ZOMBIE (D066, chunk 1), on D. Pointer: exo_memory/handback/p-stick-zombie-A_2026-09-16.md";

    // ── D277 part 2: the switch ──────────────────────────────────────────────────────────────────────────────────

    fn with_mode<T>(m: crate::trailer::GateMode, f: impl FnOnce() -> T) -> T {
        TEST_GATES_MODE.with(|c| c.set(m));
        let out = f();
        TEST_GATES_MODE.with(|c| c.set(crate::trailer::GateMode::Strict));
        out
    }

    /// The folder the switch test writes its config into, removed on drop (D299: it was left behind after the file was
    /// removed). A helper with a tag, so the row below and the test above never share one folder inside one test process.
    fn gates_mode_dir(tag: &str) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("gates-mode-{tag}-{}", std::process::id()));
        let _ = std::fs::create_dir_all(&d);
        crate::test_scratch::Scratch::owning(d)
    }

    // D300: removing the guard was caught only by a leftover COUNT after a whole cargo run, never by a row (D299 A, Checks).
    #[test]
    fn the_gates_mode_folder_is_gone_after_the_test() {
        let dir;
        {
            let d = gates_mode_dir("leakcheck");
            dir = d.to_path_buf();
            assert!(dir.exists(), "control: the folder exists while the test holds it");
        }
        assert!(!dir.exists(), "the gates-mode folder outlived the test");
    }

    #[test]
    fn d277_the_switch_reads_only_light_as_light() {
        use crate::trailer::GateMode::{Light, Strict};
        for raw in ["", "{ not json", "{}", r#"{"data_dir":"some/data"}"#, r#"{"gates_mode":"strict"}"#, r#"{"gates_mode":"lite"}"#, r#"{"gates_mode":true}"#, r#"{"gates_mode":["light"]}"#] {
            assert_eq!(gates_mode_from(raw), Strict, "{raw}");
        }
        for raw in [r#"{"gates_mode":"light"}"#, r#"{"gates_mode":" Light "}"#, "\u{feff}{\"gates_mode\":\"LIGHT\"}"] {
            assert_eq!(gates_mode_from(raw), Light, "{raw}");
        }
        let d = gates_mode_dir("switch");
        let p = d.join(".consonance.json");
        let _ = std::fs::remove_file(&p);
        assert_eq!(gates_mode_at(&p), Strict, "a missing file is strict");
        std::fs::write(&p, r#"{"gates_mode":"light","data_dir":"some/data"}"#).unwrap();
        assert_eq!(gates_mode_at(&p), Light);
        let _ = std::fs::remove_file(&p);
    }

    #[test]
    fn d277_strict_mode_refuses_exactly_as_today() {
        let got = with_mode(crate::trailer::GateMode::Strict, || (trailer_gate(Verb::ChairInject, "chair_inject -> B", WITHOUT), trailer_gate(Verb::CallChair, "call_chair", WITHOUT)));
        assert!(matches!(got.0, TrailerDecision::Refuse { .. }), "{:?}", got.0);
        assert!(matches!(got.1, TrailerDecision::Refuse { .. }), "{:?}", got.1);
    }

    #[test]
    fn d277_light_mode_delivers_with_the_warning_and_marks_the_board_line() {
        for (verb, name) in [(Verb::ChairInject, "chair_inject -> B"), (Verb::CallChair, "call_chair")] {
            match with_mode(crate::trailer::GateMode::Light, || trailer_gate(verb, name, WITHOUT)) {
                // AMENDED BY NAME (D633): the warning is no longer appended to the receiver's copy; it is the sender's `note`.
                TrailerDecision::Deliver { text, audit: Some(audit), note } => {
                    assert_eq!(text, WITHOUT, "the message is delivered whole and unchanged: {text}");
                    assert!(note.is_some_and(|n| n.contains(RULE_FILE)), "with the warning going to the sender");
                    assert!(audit.contains("DELIVERED WITHOUT A NEXT TRAILER (gates_mode light; strict would refuse)"), "{audit}");
                }
                other => panic!("{name}: not delivered in light mode: {other:?}"),
            }
        }
        // call_librarian already warned in strict; in light its board line is the same as today's
        match with_mode(crate::trailer::GateMode::Light, || trailer_gate(Verb::CallLibrarian, "call_librarian from A", WITHOUT)) {
            TrailerDecision::Deliver { audit: Some(audit), .. } => assert!(audit.starts_with("call_librarian from A DELIVERED WITHOUT A NEXT TRAILER: "), "{audit}"),
            other => panic!("call_librarian: {other:?}"),
        }
    }

    // ── the three behaviours, by calling the decision ────────────────────────────────────────────────────────────

    #[test]
    fn chair_inject_without_a_trailer_is_refused_and_the_message_comes_back_whole() {
        match trailer_gate(Verb::ChairInject, "chair_inject -> B", WITHOUT) {
            TrailerDecision::Refuse { reply, audit } => {
                assert!(reply.contains(WITHOUT), "the refused dispatch was not handed back: {reply}");
                assert!(reply.contains("WHAT A DISPATCH OWES") && reply.contains(RULE_FILE), "{reply}");
                assert!(audit.contains("chair_inject -> B") && audit.contains("REFUSED"), "{audit}");
            }
            other => panic!("a dispatch with no trailer was delivered: {other:?}"),
        }
    }

    #[test]
    fn call_chair_without_a_trailer_is_refused_and_the_message_comes_back_whole() {
        match trailer_gate(Verb::CallChair, "call_chair", WITHOUT) {
            TrailerDecision::Refuse { reply, audit } => {
                assert!(reply.contains(WITHOUT), "the refused ring was not handed back: {reply}");
                assert!(reply.contains("WHAT A HAND-BACK OWES"), "{reply}");
                assert!(audit.contains("call_chair") && audit.contains("REFUSED"), "{audit}");
            }
            other => panic!("a librarian ring with no trailer was delivered: {other:?}"),
        }
    }

    #[test]
    fn call_librarian_without_a_trailer_is_delivered_pointer_first_with_a_board_warning() {
        match trailer_gate(Verb::CallLibrarian, "call_librarian from A", WITHOUT) {
            // AMENDED BY NAME (D633): the receiver gets the pointer unchanged; the rule goes to the SENDER in `note`.
            TrailerDecision::Deliver { text, audit: Some(line), note } => {
                assert_eq!(text, WITHOUT, "the pointer must arrive first and unchanged: {text}");
                assert!(note.is_some_and(|n| n.contains(RULE_FILE)), "the sender is not told the rule");
                assert!(line.contains("call_librarian from A") && line.contains("WITHOUT A NEXT TRAILER"), "{line}");
            }
            TrailerDecision::Deliver { audit: None, .. } => {
                panic!("delivered with no board line — a warning nobody sees is the silent-absence class")
            }
            TrailerDecision::Refuse { .. } => panic!("a hand-back was refused over its trailer — that destroys the hand-back"),
        }
    }

    // ── D633 (fix 5): the trailer note goes to the SENDER; the receiver gets the message unchanged ─────────────────────
    #[test]
    fn d633_a_warned_message_reaches_the_receiver_unchanged_and_the_note_goes_to_the_sender() {
        for (verb, name) in [(Verb::ChairInject, "chair_inject -> B"), (Verb::CallChair, "call_chair"), (Verb::CallLibrarian, "call_librarian from A")] {
            match with_mode(crate::trailer::GateMode::Light, || trailer_gate(verb, name, WITHOUT)) {
                TrailerDecision::Deliver { text, audit: Some(_), note: Some(n) } => {
                    assert_eq!(text, WITHOUT, "{name}: the receiver's copy must be the message, unchanged");
                    assert!(n.contains("End your next hand-off with `NEXT:") && n.contains(RULE_FILE), "{name}: {n}");
                }
                other => panic!("{name}: {other:?}"),
            }
        }
        match trailer_gate(Verb::CallLibrarian, "call_librarian from A", WITH) {
            TrailerDecision::Deliver { note: None, audit: None, .. } => {}
            other => panic!("a compliant ring carries no note: {other:?}"),
        }
    }

    #[test]
    fn d633_the_note_is_appended_to_what_the_sender_is_told() {
        assert_eq!(with_sender_note("delivered to the librarian".to_string(), None), "delivered to the librarian");
        let n = crate::trailer::sender_note(crate::trailer::Missing::NoTrailer);
        let out = with_sender_note("delivered to the librarian".to_string(), Some(n.clone()));
        assert!(out.starts_with("delivered to the librarian") && out.ends_with(&n), "{out}");
    }

    /// WIRING: each of the three verbs returns the note in ITS OWN tool result (the sender's turn), and only the delivered text is sent.
    #[test]
    fn d633_each_verb_returns_the_note_to_its_sender() {
        let src = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/src/mcp.rs")).unwrap().replace("\r\n", "\n");
        for f in ["async fn chair_inject(", "async fn call_chair(", "async fn call_librarian("] {
            let b = src.split(f).nth(1).unwrap_or_else(|| panic!("{f} moved")).split("\n    }\n").next().unwrap();
            assert!(b.contains("TrailerDecision::Deliver { text, audit, note } => {"), "{f}: the note is taken from the decision");
            assert!(b.contains("Content::text(with_sender_note(out, note))"), "{f}: the note goes back to the sender");
        }
    }

    #[test]
    fn every_verb_with_a_trailer_delivers_the_message_unchanged_and_posts_nothing() {
        // CHANGED L084 (2026-09-23), and verifiably wrong before this change under the keeper's rule: this looped all three
        // verbs over WITH, a valid NEXT and no `OUTPUT → NEXT:` line. That is now a compliant PANE ring and a compliant
        // DISPATCH, and a NON-compliant collation (BUILDING.md WHAT A HAND-BACK OWES item 6, amended 2026-09-23). So the
        // two verbs keep this exact assertion on WITH, and call_chair keeps it on a compliant collation.
        for (verb, msg) in [(Verb::ChairInject, WITH), (Verb::CallLibrarian, WITH), (Verb::CallChair, COLLATION)] {
            assert_eq!(
                trailer_gate(verb, "v", msg),
                TrailerDecision::Deliver { text: msg.to_string(), audit: None, note: None },
                "{verb:?} altered or audited a compliant message"
            );
        }
    }

    #[test]
    fn the_audit_line_names_what_was_missing() {
        let TrailerDecision::Refuse { audit, .. } = trailer_gate(Verb::ChairInject, "chair_inject -> B", WITHOUT) else {
            panic!("not refused")
        };
        assert!(audit.contains("has no NEXT: line"), "the board line does not say what was missing: {audit}");
        let TrailerDecision::Deliver { audit: Some(warn), .. } = trailer_gate(Verb::CallLibrarian, "call_librarian", "x\nNEXT: chunk 2 opens") else {
            panic!("not warned")
        };
        assert!(warn.contains("names no station"), "the warning does not say what was missing: {warn}");
    }

    // ── L084 · the OUTPUT → NEXT line, on the collation ring ONLY (trailer::check_for) ────────────────────────────
    // The keeper, 2026-09-23: the next step comes from the OUTPUT, not the plan. BUILDING.md item 6, amended.
    const COLLATION: &str = "L083 collated: exo_memory/librarian/2026-09-22.md.\n\nOUTPUT → NEXT: unchanged — both hand-backs green and inside their packets\nNEXT: chair open items 3 + 2 when this collation is read";

    #[test]
    fn l084_call_chair_with_a_trailer_but_no_output_line_is_refused_and_comes_back_whole() {
        match trailer_gate(Verb::CallChair, "call_chair", WITH) {
            TrailerDecision::Refuse { reply, audit } => {
                assert!(reply.contains(WITH), "the refused collation was not handed back: {reply}");
                assert!(reply.contains("OUTPUT → NEXT:") && reply.contains("WHAT A HAND-BACK OWES"), "{reply}");
                assert!(audit.contains("call_chair") && audit.contains("REFUSED"), "{audit}");
            }
            other => panic!("a collation with no OUTPUT → NEXT line was delivered: {other:?}"),
        }
    }

    #[test]
    fn l084_call_chair_with_the_output_line_is_delivered_unchanged() {
        assert_eq!(
            trailer_gate(Verb::CallChair, "call_chair", COLLATION),
            TrailerDecision::Deliver { text: COLLATION.to_string(), audit: None, note: None }
        );
    }

    #[test]
    fn l084_the_rule_reaches_no_other_verb() {
        // A pane's ring and a chair dispatch with a valid NEXT and NO OUTPUT line: delivered, unchanged, no board line.
        for verb in [Verb::CallLibrarian, Verb::ChairInject] {
            assert_eq!(
                trailer_gate(verb, "v", WITH),
                TrailerDecision::Deliver { text: WITH.to_string(), audit: None, note: None },
                "{verb:?} was reached by the collation-only rule"
            );
        }
    }

    #[test]
    fn l084_trailer_gate_runs_check_for_with_the_verb() {
        // The wiring itself: a gate that calls the text-only `check` cannot tell the collation ring from a pane.
        let b = body_of("fn trailer_gate(");
        assert!(b.contains("check_for(verb, text)"), "trailer_gate does not pass the verb to the check");
    }

    // ── the wiring, pinned by position and by the arm, on A's precedent ──────────────────────────────────────────

    #[test]
    fn chair_inject_runs_the_trailer_gate_last_after_the_seal_gate_and_returns_on_refusal() {
        let b = body_of("async fn chair_inject(");
        let seal = b.find("match verdict {").expect("the seal gate's verdict");
        let gate = b.find("trailer_gate(crate::trailer::Verb::ChairInject").expect("chair_inject does not run the trailer gate");
        let send = b.find("self.send_chair(").expect("the delivery");
        assert!(seal < gate && gate < send, "order must be seal gate < trailer gate < delivery");
        let seg = &b[gate..send];
        let refuse = seg.find("TrailerDecision::Refuse").expect("no refusal arm");
        assert!(seg[refuse..].contains("return Ok("), "a refused dispatch is not returned before delivery");
        assert!(seg[refuse..].contains("self.trailer_audit("), "a refused dispatch is not posted to the board");
    }

    #[test]
    fn call_chair_runs_the_trailer_gate_before_delivery_and_returns_on_refusal() {
        let b = body_of("async fn call_chair(");
        let seat = b.find("auth_librarian(\"call_chair\")").expect("the seat check");
        let gate = b.find("trailer_gate(crate::trailer::Verb::CallChair").expect("call_chair does not run the trailer gate");
        let send = b.find("self.send_chair(").expect("the delivery");
        assert!(seat < gate && gate < send, "order must be seat check < trailer gate < delivery");
        let seg = &b[gate..send];
        let refuse = seg.find("TrailerDecision::Refuse").expect("no refusal arm");
        assert!(seg[refuse..].contains("return Ok("), "a refused ring is not returned before delivery");
        assert!(seg[refuse..].contains("self.trailer_audit("), "a refused ring is not posted to the board");
    }

    #[test]
    fn call_librarian_warns_after_the_out_of_turn_arm_and_can_never_refuse_on_a_trailer() {
        let b = body_of("async fn call_librarian(");
        let owed = b.find("mark_owed(&who, now_ms());").expect("the out-of-turn arm");
        let gate = b.find("trailer_gate(crate::trailer::Verb::CallLibrarian").expect("call_librarian does not run the trailer gate");
        // `.send_chair(ChairCmd::CallLibrarian`, not `self.send_chair(`: rustfmt breaks this call as `self` / `.send_chair(`
        // across two lines here, so the one-line form never matches in this body.
        let send = b.find(".send_chair(ChairCmd::CallLibrarian").expect("the delivery");
        assert!(owed < gate && gate < send, "order must be out-of-turn arm < trailer gate < delivery");
        let seg = &b[gate..send];
        assert!(!seg.contains("return "), "the trailer gate can return from call_librarian — that would destroy a hand-back");
        // The warning's board line must be in the DELIVER arm. The first version of this pin searched the whole
        // segment for `self.trailer_audit(`, and the unreachable Refuse arm carries that token too — so deleting the
        // warning's line left it green (mutant W7 SURVIVED, D069). Pin the arm, not the token.
        let deliver = seg.find("TrailerDecision::Deliver").expect("no Deliver arm");
        let refuse = seg.find("TrailerDecision::Refuse").expect("no Refuse arm");
        assert!(deliver < refuse, "the Deliver arm is expected first");
        assert!(seg[deliver..refuse].contains("self.trailer_audit("), "a warned hand-back is delivered but not posted to the board");
    }
}

/// P-REFUSAL-KEEPS-THE-POINTER (D077). The row is tested as a pure function; its wiring into `call_librarian`'s refusal
/// branch is pinned by source ORDER, because the branch needs a live chain state to reach.
#[cfg(test)]
mod refusal_pointer_tests {
    use super::*;

    const POINTER: &str = "P-X (D077). Pointer: exo_memory/handback/p-x-A_2026-09-19.md. Paths: mcp.rs.\nNEXT: librarian re-derive when read";

    /// `call_librarian`'s body, from the real fn (the anchor is split with `concat!` so this test cannot find itself).
    fn call_librarian_body() -> String {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let body = src.split(concat!("async fn call_", "librarian(")).nth(1).expect("call_librarian moved");
        body.split("\n    }\n").next().unwrap().to_string()
    }

    /// The refusal branch: from the station check to the first `return` after it, inclusive of that line.
    fn refusal_branch(body: &str) -> String {
        let start = body.find(concat!("if !self.auth_station(\"call_", "librarian\") {")).expect("the station check moved");
        let rest = &body[start..];
        let ret = rest.find("return Ok(").expect("the refusal branch returns");
        let end = ret + rest[ret..].find('\n').unwrap_or(rest.len() - ret);
        rest[..end].to_string()
    }

    #[test]
    fn a_refused_attempt_row_carries_the_pointer_and_the_mount() {
        let row = refused_attempt_row("A", POINTER);
        assert!(row.contains("exo_memory/handback/p-x-A_2026-09-19.md"), "the pointer is not in the row: {row}");
        assert!(row.contains("NEXT: librarian re-derive when read"), "the trailer is not in the row: {row}");
        assert!(row.contains("mount A"), "the row does not name the mount: {row}");
        assert!(row.contains("call_librarian REFUSED"), "the row is not labelled as a refused attempt: {row}");
        assert!(!row.contains('\n'), "a line break survived into the row: {row:?}");
    }

    /// The bound, on characters not bytes, so a multibyte pointer cannot be cut mid-character or overrun it.
    #[test]
    fn a_long_attempt_is_bounded_and_the_row_says_how_much_was_dropped() {
        let long = "é".repeat(REFUSED_ATTEMPT_MAX_CHARS + 250);
        let row = refused_attempt_row("A", &long);
        let kept = row.chars().filter(|c| *c == 'é').count();
        assert_eq!(kept, REFUSED_ATTEMPT_MAX_CHARS, "the row kept {kept} characters of the attempt");
        assert!(row.contains("+250"), "the row does not say what it dropped: {row}");
        let short = refused_attempt_row("A", "exo_memory/handback/x.md");
        assert!(!short.contains("not kept"), "a short attempt is marked as cut: {short}");
    }

    /// C's replay counts refusals by `auth_station`'s phrase. This row must not look like one more refusal.
    #[test]
    fn the_row_is_not_counted_as_another_out_of_turn_refusal() {
        let row = refused_attempt_row("A", POINTER);
        assert!(!row.contains("REFUSED OUT OF TURN — mount"), "the row matches the refusal discriminator: {row}");
    }

    /// WIRING: the refusal branch posts the row built from the call's own `text`, BEFORE it returns — and returns exactly
    /// what it returned before, so the pane's refusal text is unchanged.
    #[test]
    fn the_refusal_branch_posts_the_attempt_and_returns_the_same_text() {
        let body = call_librarian_body();
        let branch = refusal_branch(&body);
        let post = branch.find("refused_attempt_row(&who, &text)").unwrap_or_else(|| panic!("the refusal branch does not keep the attempt:\n{branch}"));
        let ret = branch.find("return Ok(").unwrap();
        assert!(post < ret, "the attempt is posted after the branch has returned");
        assert!(
            branch.ends_with("return Ok(CallToolResult::success(vec![Content::text(self.out_of_turn_handback_message())]));"),
            "the refusal text returned to the pane changed:\n{branch}"
        );
    }

    /// An ADMITTED call is unchanged: the row is built in one place only, inside the refusal branch.
    #[test]
    fn an_admitted_call_does_not_post_the_row() {
        let body = call_librarian_body();
        let branch = refusal_branch(&body);
        assert_eq!(body.matches("refused_attempt_row(").count(), 1, "the row is built outside the refusal branch too");
        assert!(branch.contains("refused_attempt_row("), "the one call site is not in the refusal branch");
    }
}

/// P-ADDRESS-REFUSAL-KEEPS-THE-POINTER (D078): the address-table branch of `call_librarian` keeps the attempt too.
#[cfg(test)]
mod address_refusal_pointer_tests {
    use super::*;

    const POINTER: &str = "P-Y (D078). Pointer: exo_memory/handback/p-y-A_2026-09-19.md.\nNEXT: librarian re-derive when read";

    fn call_librarian_body() -> String {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let body = src.split(concat!("async fn call_", "librarian(")).nth(1).expect("call_librarian moved");
        body.split("\n    }\n").next().unwrap().to_string()
    }

    /// The address branch: from the address check to the end of the first `return` statement after it.
    fn address_branch(body: &str) -> String {
        let start = body.find(concat!("if !self.auth_address(\"call_", "librarian\") {")).expect("the address check moved");
        let rest = &body[start..];
        let ret = rest.find("return Ok(").expect("the address branch returns");
        let end = ret + rest[ret..].find(");\n").expect("the return ends") + 2;
        rest[..end].to_string()
    }

    #[test]
    fn an_address_refusal_row_carries_the_pointer_the_mount_and_its_cause() {
        let row = refused_address_row("M", POINTER);
        assert!(row.contains("exo_memory/handback/p-y-A_2026-09-19.md"), "the pointer is not in the row: {row}");
        assert!(row.contains("NEXT: librarian re-derive when read"), "the trailer is not in the row: {row}");
        assert!(row.contains("mount M"), "the row does not name the mount: {row}");
        assert!(row.contains("no address row"), "the row does not say why it was refused: {row}");
        assert!(!row.contains('\n'), "a line break survived into the row: {row:?}");
    }

    /// Distinguishable in BOTH directions, and neither is counted as an out-of-turn refusal (C's discriminator).
    #[test]
    fn the_two_refusal_rows_are_told_apart_and_neither_reads_as_out_of_turn() {
        let addr = refused_address_row("M", POINTER);
        let turn = refused_attempt_row("M", POINTER);
        assert!(!addr.starts_with("call_librarian REFUSED — the attempt"), "the address row reads as the out-of-turn row: {addr}");
        assert!(!turn.contains("no address row"), "the out-of-turn row claims an address cause: {turn}");
        for row in [&addr, &turn] {
            assert!(!row.contains("REFUSED OUT OF TURN — mount"), "a kept-attempt row matches the refusal discriminator: {row}");
        }
    }

    #[test]
    fn an_address_refusal_row_is_bounded_like_the_other() {
        let row = refused_address_row("M", &"é".repeat(REFUSED_ATTEMPT_MAX_CHARS + 10));
        assert_eq!(row.chars().filter(|c| *c == 'é').count(), REFUSED_ATTEMPT_MAX_CHARS);
        assert!(row.contains("+10"), "the row does not say what it dropped: {row}");
    }

    /// D077's row is unchanged by the refactor, byte for byte.
    #[test]
    fn the_out_of_turn_row_is_byte_identical_to_d077() {
        assert_eq!(
            refused_attempt_row("A", "p.md\nNEXT: x"),
            "call_librarian REFUSED — the attempt, kept because a refused call is not delivered: mount A carried: p.md | NEXT: x"
        );
    }

    /// WIRING: the address branch posts the row built from the call's own `text` before returning, and returns the same
    /// literal as before.
    #[test]
    fn the_address_branch_posts_the_attempt_and_returns_the_same_text() {
        let branch = address_branch(&call_librarian_body());
        let post = branch.find("refused_address_row(&who, &text)").unwrap_or_else(|| panic!("the address branch does not keep the attempt:\n{branch}"));
        let ret = branch.find("return Ok(").unwrap();
        assert!(post < ret, "the attempt is posted after the branch has returned");
        assert!(
            branch.ends_with("return Ok(CallToolResult::success(vec![Content::text(\n                \"refused: no address row from this mount's seat to the librarian (the attempt was posted to the board)\",\n            )]));"),
            "the refusal text returned to the pane changed:\n{branch}"
        );
    }
}

// ════════════════════════════════════════════════════════════════════════════════════════════════════
// D476 PART 2 — THE THIRD PLACE'S RETURN LEG (plan_d476_third_place_returns_2026-10-26.md; the keeper, 11:46: "the people go back to
// work taking what they have learnt from it"). The ruling: nothing reaches IN to steer the Third Place; what is learned there goes OUT
// without him carrying it. So it gets ONE mount, `/mcp/third-place`, whose server carries ONE verb, call_librarian, to ONE seat.
#[cfg(test)]
mod third_place_mount_tests {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn body_of(header: &str) -> String {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let f = src.split(header).nth(1).unwrap_or_else(|| panic!("{header} moved")).to_string();
        f.split("\n    }\n").next().unwrap_or(&f).to_string()
    }
    fn tools(s: &ConsonanceMcp) -> Vec<String> {
        let mut v: Vec<String> = s.tool_router.list_all().into_iter().map(|t| t.name.to_string()).collect();
        v.sort();
        v
    }

    /// The mount resolves to its own seat, never to `committee`: its letter in the registry is a NAME (D423), and a committee seat
    /// would have a pane's verbs.
    #[test]
    fn the_third_place_mount_is_its_own_seat() {
        assert_eq!(server(Some(THIRD_PLACE_MOUNT)).seat(), "third_place");
    }

    /// THE WHOLE MEMBRANE: the Third Place's server carries call_librarian and nothing else — no read_board (the room reaching in),
    /// no post_board, no raise_pull (a hand raised at a pane), no chair verb, no call_chair.
    #[test]
    fn the_third_place_mount_carries_only_the_return_leg() {
        assert_eq!(tools(&server(Some(THIRD_PLACE_MOUNT))), vec!["call_librarian".to_string()]);
    }

    /// What the server answers with, asked the way a client's list and call are answered. The row above reads the list the connection was
    /// given; this one reads the list its handler uses.
    #[test]
    fn a_connection_answers_with_the_verbs_it_was_given_and_no_others() {
        let has = |s: &ConsonanceMcp, n: &str| ServerHandler::get_tool(s, n).is_some();
        let (third, pane) = (server(Some(THIRD_PLACE_MOUNT)), server(Some("C")));
        assert!(has(&third, "call_librarian") && has(&pane, "read_board"), "control: both answer with their own");
        let extra: Vec<String> = tools(&pane).into_iter().filter(|n| n != "call_librarian" && has(&third, n)).collect();
        assert!(extra.is_empty(), "the one-verb connection answers with: {extra:?}");
    }

    /// Control: a pane's lettered mount still carries every verb, call_librarian among them.
    #[test]
    fn a_lettered_mount_is_unchanged() {
        let t = tools(&server(Some("A")));
        assert!(t.len() > 1 && t.contains(&"call_librarian".to_string()) && t.contains(&"read_board".to_string()), "{t:?}");
    }

    /// Its instructions describe the return leg, not the committee: a mind that reads the committee's control plane is in the room.
    #[test]
    fn the_third_place_is_told_only_about_its_one_verb() {
        let i = server(Some(THIRD_PLACE_MOUNT)).get_info().instructions.unwrap_or_default();
        assert!(i.contains("call_librarian") && i.to_lowercase().contains("pointer"), "{i}");
        assert!(!i.contains("chair_") && !i.contains("raise_pull") && !i.contains("read_board"), "{i}");
    }

    /// The Third Place is not a station in the loop: its ring is not refused out of turn (a refused ring would post its pointer to
    /// the shared board and deliver nothing). It still goes through the delivery gate (gate_or_queue), so it never renders into the
    /// librarian's pane mid-turn.
    #[test]
    fn the_third_place_ring_is_not_held_to_the_loop_station() {
        // AMENDED BY NAME (D621, 2026-11-02): the gate's body moved into `auth_station_for` (it reads the lap a call serves); `auth_station` delegates to it.
        // AMENDED AGAIN (D621 bounce): the lap argument carries its source (lap_holders::LapSource).
        let b = body_of("fn auth_station_for(&self, verb: &str, lap: Option<(&str, crate::lap_holders::LapSource)>) -> bool {");
        let exempt = b.find("if verb == \"call_librarian\" && self.seat() == \"third_place\" {").expect("the Third Place's exemption from the station gate is gone");
        assert!(exempt < b.find("crate::chain_state()").expect("the gate's read moved"), "the exemption must come before the gate decides");
        assert!(body_of("async fn call_librarian(").contains("if !self.auth_station(\"call_librarian\") {"), "call_librarian still asks the gate");
    }

    /// METAXY'S GUARD 3: nothing in private/ travels. A pointer into C:\Consonance\private\ (either slash, any case, the folder itself, or
    /// private/third_place written relative) is refused; a pointer into the public record is not, and nor is the word "private".
    #[test]
    fn a_pointer_into_private_is_refused_and_one_outside_it_is_not() {
        // The strings carry no drive prefix (portable-paths, D476 landing): the rule reads `consonance/private` whatever the drive, so a
        // drive letter adds nothing to the case and would make this test a machine path.
        for p in [r"\Consonance\private\third_place\lineage\keeper_2026-10.md", "/consonance/private/x.md", r"\CONSONANCE\PRIVATE",
                  "see private/third_place/2026-10-26.md"] {
            assert!(points_into_private(p), "{p}");
        }
        for p in ["exo_memory/third_place/to_the_librarian_2026-10-26.md", r"\Users\someone\lighthouse\exo_memory\third_place\2026-10-26.md",
                  "a private thought, written down at exo_memory/third_place/2026-10-26.md"] {
            assert!(!points_into_private(p), "{p}");
        }
    }

    /// The refusal sits on the Third Place's seat, before anything is sent, and the row it posts carries none of the text.
    #[test]
    fn a_private_pointer_is_refused_before_delivery_and_its_text_is_not_posted() {
        let b = body_of("async fn call_librarian(");
        let g = b.find("if self.seat() == \"third_place\" && points_into_private(&text) {").expect("guard 3 is gone from call_librarian");
        assert!(g < b.find("ChairCmd::CallLibrarian").expect("the send moved"), "refused before it is sent");
        let branch = &b[g..g + b[g..].find("return Ok(").expect("the refusal returns")];
        assert!(!branch.contains("&text") || branch.matches("&text").count() == 1, "the posted row must not carry the text (the only &text is the check)");
        assert!(branch.contains("board_push("), "the refusal is posted");
    }

    /// C'S FINDING 2 (p-d476-review-C_2026-10-26.md §0, §6), and the part of it C's red row cannot see. On the Third Place's seat every gate
    /// row a ring can trigger is a FIXED line: the digest refusal, the digest's "git-blob computed at ring" note, and both trailer rows.
    /// C's row passes once the refusal arm names the Third Place; this holds what the branch POSTS, so a branch that echoed the ring again
    /// (refused_digest_row, or any `&text` / `line` / `audit`) fails here.
    #[test]
    fn every_gate_row_a_third_place_ring_triggers_is_fixed_text() {
        let b = body_of("async fn call_librarian(");
        let branch = |anchor: &str| -> String {
            let at = b.find(anchor).unwrap_or_else(|| panic!("{anchor} moved"));
            let rest = &b[at..];
            let s = rest.find("if third_place {").unwrap_or_else(|| panic!("no Third Place branch after {anchor}"));
            let body = &rest[s..];
            // the branch closes at the match arm's own indentation (16 spaces); a nested block inside it closes deeper
            body[..body.find("\n                }").unwrap_or(body.len())].to_string()
        };
        let refuse = branch("DigestVerdict::Refuse(msg) => {");
        assert!(!refuse.contains("refused_digest_row") && !refuse.contains("&text") && refuse.contains("THIRD_PLACE_DIGEST_REFUSED"), "{refuse}");
        assert!(refuse.contains("THIRD_PLACE_NOT_ECHOED"), "the Third Place is told why its words are not echoed:\n{refuse}");
        let deliver = branch("DigestVerdict::Deliver(d) => {");
        assert!(deliver.contains("THIRD_PLACE_DIGEST_NOTED") && !deliver.contains("(line)"), "{deliver}");
        // AMENDED BY NAME (D633): the Deliver arm now also takes the sender's note.
        for arm in ["TrailerDecision::Deliver { text, audit, note } => {", "TrailerDecision::Refuse { audit, .. } => {"] {
            let tr = branch(arm);
            assert!(tr.contains("THIRD_PLACE_TRAILER_ROW") && !tr.contains("(audit)") && !tr.contains("(line)"), "{arm}:\n{tr}");
        }
        for fixed in [THIRD_PLACE_DIGEST_REFUSED, THIRD_PLACE_DIGEST_NOTED, THIRD_PLACE_TRAILER_ROW] {
            assert!(fixed.contains("Third Place") && !fixed.contains('{'), "a fixed line, with no place for the ring's words: {fixed}");
        }
    }

    /// C'S LATENT ROW (p-d476-review-C_2026-10-26.md, its gate table): the address-table refusal posts refused_address_row(&who, &text),
    /// up to 600 chars of the call. Unreachable from the Third Place's seat while row 3 exists; if row 3 is ever removed, its ring would
    /// land there. So on that seat the row is a FIXED line too, chosen in place, keeping the branch's one return (pinned by
    /// address_refusal_pointer_tests) unchanged for the panes.
    #[test]
    fn the_address_refusal_on_the_third_place_seat_is_fixed_text() {
        let b = body_of("async fn call_librarian(");
        let at = b.find("if !self.auth_address(\"call_librarian\") {").expect("the address check moved");
        let branch = &b[at..at + b[at..].find("return Ok(").expect("the branch returns")];
        let tp = branch.find("if self.seat() == \"third_place\" { THIRD_PLACE_ADDRESS_REFUSED.to_string() }")
            .unwrap_or_else(|| panic!("no fixed row for the Third Place in the address refusal:\n{branch}"));
        assert!(tp < branch.find("refused_address_row(&who, &text)").expect("the panes' row is still built"), "the Third Place's line is chosen first");
        assert!(THIRD_PLACE_ADDRESS_REFUSED.contains("Third Place") && !THIRD_PLACE_ADDRESS_REFUSED.contains('{'));
    }

    /// Its own config file, beside the lettered ones, naming its own route.
    #[test]
    fn the_third_place_has_its_own_config() {
        assert!(config_path_third_place().to_string_lossy().ends_with("mcp.consonance.third-place.json"));
    }
}

// L369 (pane C): HARMONIA'S MOUNT. B's row 5 and executor (L368) route a ring from the `harmonia` seat, but no connection could BE that
// seat: there was no `/mcp/harmonia` route and no config naming it, so a Harmonia pane connected on the shared `/mcp` as an unidentified
// `committee` seat with no letter, and its call_librarian was refused by the lettered panes' executor. These rows pin the three pieces a
// seat needs to be reached by its own mount: a route, a config file that names the route, and the seat the route resolves to.
#[cfg(test)]
mod harmonia_mount_tests {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn start_body() -> String {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let f = src.split("\npub fn start(").nth(1).expect("mcp::start moved").to_string();
        f.split("\n}\n").next().unwrap_or(&f).to_string()
    }

    /// THE SEAM with O (o-harmonia 4ff5b9f1d, main.rs `HARMONIA_SEAT`): the mount and the seat are the string "harmonia", exactly.
    #[test]
    fn the_harmonia_mount_is_the_harmonia_seat() {
        assert_eq!(HARMONIA_MOUNT, "harmonia");
        assert_eq!(server(Some(HARMONIA_MOUNT)).seat(), "harmonia");
    }

    /// Its own config file, beside the Third Place's.
    #[test]
    fn harmonia_has_its_own_config() {
        assert!(config_path_harmonia().to_string_lossy().ends_with("mcp.consonance.harmonia.json"));
        assert_ne!(config_path_harmonia(), config_path_third_place());
        assert_ne!(config_path_harmonia(), config_path());
    }

    /// The server writes that file naming Harmonia's own path (`seat_route`), and mounts that route with the Harmonia identity. Without the route the
    /// config would name a path nothing serves; without the file the spawn has nothing to hand the pane.
    #[test]
    fn the_server_writes_the_config_and_mounts_the_route() {
        let body = start_body();
        assert!(body.contains("std::fs::write(config_path_harmonia(), format!("), "the config is not written:\n{body}");
        assert!(body.contains("{port}{}\\\"") && body.contains("seat_route(HARMONIA_MOUNT)\n            ));"), "the config does not name the Harmonia route");
        assert!(body.contains("router.nest_service(&seat_route(HARMONIA_MOUNT), make(Some(HARMONIA_MOUNT.to_string())))"),
            "the route is not mounted with the Harmonia identity");
    }

    /// Harmonia is a pane in the room, not behind a membrane: the mount keeps a pane's verbs (only the Third Place's is trimmed),
    /// and call_librarian, the one ring its address row routes, is among them.
    #[test]
    fn the_harmonia_mount_keeps_a_panes_verbs() {
        let mut t: Vec<String> = server(Some(HARMONIA_MOUNT)).tool_router.list_all().into_iter().map(|t| t.name.to_string()).collect();
        t.sort();
        assert!(t.contains(&"call_librarian".to_string()) && t.contains(&"read_board".to_string()) && t.contains(&"post_board".to_string()), "{t:?}");
    }
}

// RED ROW (pane C, D476 part 2 review). A Third Place ring the digest gate refuses (a pointer that is not repo-relative, or no
// file at that path) was posted to the shared board WITH its text: the Refuse arm of call_librarian built refused_digest_row(&who, &text)
// for every seat. D476's return gave the arm its Third Place branch (one fixed line, then return).
// D739 (A): the row stood red from 1b0da2db1 on, at its first CONTROL, not at the leak. Its stub git answered Err, and since the gate
// hashes the committed blob first, a git that cannot run is CommittedBlob::Unknown, which delivers with a mark by design. The stub now
// answers as a fetched origin with the path in no ref, so the gate reaches the working-file check and refuses, as the control says.
// The two rows after it drive the verb itself and read the board.
#[cfg(test)]
mod d476_review_c_tests {
    use super::*;

    #[test]
    fn a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board() {
        let dir = std::env::temp_dir().join("d476-review-c-no-such-entry");
        let _ = std::fs::create_dir_all(&dir);
        let ring = "what the sitting ended on is written at third_place/2026-10-26.md";
        // origin fetched, the path in no ref: the gate trusts the working file, and there is none
        let mut git = |a: &[&str]| -> Result<GitOut, String> {
            match a.first().copied() {
                Some("fetch") => Ok(GitOut { code: 0, stdout: String::new() }),
                Some("rev-parse") => Ok(GitOut { code: 1, stdout: String::new() }),
                _ => Err("not reached".to_string()),
            }
        };
        assert!(matches!(digest_gate(ring, Some(&dir), &mut git), DigestVerdict::Refuse(_)), "control: the gate refuses a pointer with no file at the checkout root");
        assert!(refused_digest_row(THIRD_PLACE_MOUNT, ring).contains("what the sitting ended on"), "control: the row the arm builds carries the text");
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let body = src.split("async fn call_librarian(").nth(1).expect("call_librarian moved");
        let arm = &body[body.find("DigestVerdict::Refuse(msg) => {").expect("the digest refusal arm moved")..];
        let arm = &arm[..arm.find("return Ok(").expect("the arm returns")];
        assert!(!arm.contains("refused_digest_row(&who, &text)") || arm.contains("third_place"),
            "the digest refusal posts the Third Place's words to the shared board: the arm has no Third Place branch");
    }

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn rt() -> tokio::runtime::Runtime {
        tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap()
    }
    fn reply_and_board(s: &ConsonanceMcp, r: CallToolResult) -> (String, Vec<String>) {
        let reply = r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n");
        (reply, s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect())
    }

    /// Driven through the verb: a pointer that is not repo-relative is refused before git runs, so this is the arm on any machine.
    #[test]
    fn a_third_place_ring_refused_by_the_digest_gate_leaves_one_fixed_line_and_none_of_its_words() {
        let _room = BoardRoom::take();
        let s = server(Some(THIRD_PLACE_MOUNT));
        let text = "the sitting closed on the lantern question, kept at /elsewhere/lantern/2026-12-19.md".to_string();
        let (reply, board) = reply_and_board(&s, rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text }))).unwrap());
        assert!(reply.starts_with("refused: THE RING COULD NOT COMPUTE THE DIGEST") && reply.contains(THIRD_PLACE_NOT_ECHOED), "{reply}");
        assert_eq!(board.iter().filter(|t| t.as_str() == THIRD_PLACE_DIGEST_REFUSED).count(), 1, "one fixed row: {board:?}");
        assert!(!board.iter().any(|t| t.contains("lantern") || t.contains("/elsewhere/")), "the ring's words reached the board: {board:?}");
    }

    /// Another seat's refusal is unchanged: its attempt is kept on the board with its pointer and words (D077), and audited.
    #[test]
    fn another_seats_ring_refused_by_the_digest_gate_is_still_kept_with_its_pointer() {
        let _room = BoardRoom::take();
        let s = server(Some(HARMONIA_MOUNT));
        let text = "the landing of the harbour lap, kept at /elsewhere/harbour/2026-12-19.md".to_string();
        let (reply, board) = reply_and_board(&s, rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text }))).unwrap());
        assert!(reply.starts_with("refused: THE RING COULD NOT COMPUTE THE DIGEST") && !reply.contains(THIRD_PLACE_NOT_ECHOED), "{reply}");
        assert!(board.iter().any(|t| t.starts_with("call_librarian REFUSED (digest)") && t.contains(&format!("mount {HARMONIA_MOUNT}"))
            && t.contains("the landing of the harbour lap") && t.contains("/elsewhere/harbour/2026-12-19.md")), "the attempt is kept: {board:?}");
        assert!(board.iter().any(|t| t.starts_with(&format!("call_librarian from {HARMONIA_MOUNT} REFUSED BY THE DIGEST GATE"))), "audited: {board:?}");
        assert!(!board.iter().any(|t| t == THIRD_PLACE_DIGEST_REFUSED), "not the Third Place's line: {board:?}");
    }
}

// Guard 3's spellings: a path is read the way the file system would open it before the private test, so a second spelling of the
// private folder is the folder. Every caller (the ring, the graph's private gate, registration, visit lines) reads it through
// `points_into_private`. Strings carry no drive letter, as in `a_pointer_into_private_is_refused_and_one_outside_it_is_not`.
#[cfg(test)]
mod private_spelling_tests {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn rt() -> tokio::runtime::Runtime {
        tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap()
    }
    fn board_of(s: &ConsonanceMcp) -> Vec<String> {
        s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect()
    }

    /// The shapes that reached the librarian's send past guard 3: backslashes with a doubled separator, with a `.` segment, and with
    /// a stream suffix on the root's name.
    #[test]
    fn a_third_place_ring_into_private_spelled_with_a_doubled_separator_or_a_dot_segment_is_refused_at_guard_3() {
        for text in [r"the heron note is at \Consonance\\private\heron.md", r"the heron note is at \Consonance\.\private\heron.md",
                     r"the heron note is at \Consonance::$INDEX_ALLOCATION\private\heron.md"] {
            let _room = BoardRoom::take();
            let s = server(Some(THIRD_PLACE_MOUNT));
            let r = rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text: text.to_string() }))).unwrap();
            let reply = r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n");
            let board = board_of(&s);
            assert!(reply.starts_with("refused: that pointer is into private/"), "{text}: {reply}");
            assert!(board.iter().any(|t| t.starts_with("call_librarian REFUSED — from the Third Place: a pointer into private/")), "{text}: {board:?}");
            assert!(!board.iter().any(|t| t.contains("heron")), "{text}: the ring's words reached the board: {board:?}");
        }
    }

    /// Each is the private folder, or a file in it, as the file system would open it.
    #[test]
    fn every_spelling_of_a_path_into_private_is_read_as_the_private_folder() {
        for p in [
            r"\Consonance\\private\x.md",                // a doubled separator
            r"\Consonance\.\private\x.md",               // a `.` segment
            r"\Consonance\data\..\private\x.md",         // a `..` segment that climbs back into it
            r"\Consonance\data\notes\..\..\private",     // two of them
            r"/Consonance\private/x.md",                 // mixed separators
            r"\\?\X:\Consonance\private\x.md",           // the verbatim prefix
            "see ./private/./third_place/x.md",          // `.` segments in the relative form
            "see private//third_place/x.md",             // a doubled separator in the relative form
            r"\Consonance.\private\x.md",                // a trailing dot, which Windows drops from a folder name
            r"\Consonance \private\x.md",                // a trailing space, likewise
            "%5CConsonance%5Cprivate%5Cx.md",            // URL-encoded backslashes
            "/consonance%2Fprivate%2fx.md",              // URL-encoded slashes, either case
            r"\Consonance\private\..\x.md",              // names the folder itself: the rule before D740 refused it, and a `..` does not lift that
        ] {
            assert!(points_into_private(p), "{p}");
        }
    }

    /// An NTFS stream suffix on a segment (`name::$INDEX_ALLOCATION`, `name:$I30:$INDEX_ALLOCATION`) opens the folder the name
    /// before the first `:` names, so the rule reads each segment cut there as well as whole.
    #[test]
    fn a_stream_suffix_on_a_segment_is_read_as_the_name_before_it() {
        for p in [
            r"\Consonance::$INDEX_ALLOCATION\private\x.md",            // a directory stream on the root's name
            r"\Consonance:$I30:$INDEX_ALLOCATION\private\x.md",        // the named index stream
            r"\\?\X:\Consonance::$INDEX_ALLOCATION\private\x.md",      // with the verbatim prefix
            r"X:\Consonance.::$INDEX_ALLOCATION\private\x.md",         // a trailing dot before the stream
            r"\Consonance::$INDEX_ALLOCATION\data\..\private\x.md",    // with a `..` that climbs back in
            "see private::$INDEX_ALLOCATION/third_place/x.md",         // on the folder, in the relative form
            r"X:Consonance\private\x.md",                              // drive-relative: the cut would drop the root's name, so the uncut form refuses
        ] {
            assert!(points_into_private(p), "{p}");
        }
    }

    /// A drive-relative root with a stream suffix (`X:Consonance::$INDEX_ALLOCATION\…`) opens the folder too, and a cut at the first
    /// `:` keeps only the drive letter; so does any colon earlier in the segment, such as prose before the path. Only the trailing
    /// suffix is dropped for these.
    #[test]
    fn a_drive_relative_or_prose_led_root_with_a_stream_suffix_is_read_as_the_root() {
        for p in [
            r"X:Consonance::$INDEX_ALLOCATION\private\x.md",             // the directory stream, drive-relative
            r"X:Consonance:$I30:$INDEX_ALLOCATION\private\x.md",         // the named index stream with its type
            "X:Consonance::$INDEX_ALLOCATION/private/x.md",              // forward separators
            r"X:Consonance:$I30\private\x.md",                           // the named index stream alone
            r"X:consonance::$index_allocation\private:$i30:$index_allocation\x.md", // lower case, on the root and on the folder
            r"X:Consonance.::$INDEX_ALLOCATION\private\x.md",            // a trailing dot before the stream: the rule leans to refusing
            r"the note is at X:Consonance::$INDEX_ALLOCATION\private\x.md", // prose before the drive-relative path
            r"see: Consonance::$INDEX_ALLOCATION\private\x.md",          // a prose colon in the same segment
            r"note: Consonance:$I30\private\x.md",                       // likewise, the named stream alone
        ] {
            assert!(points_into_private(p), "{p}");
        }
    }

    /// A dot after the stream's type (`X:Consonance::$INDEX_ALLOCATION.\…`) opens the root too: Windows drops the trailing dot and
    /// then reads the suffix. This is a different spelling from the dot before the stream, which does not open. The drive-relative
    /// form passed the rule before the trailing-suffix strip; the absolute form is its twin.
    #[test]
    fn a_dot_after_the_stream_type_is_read_as_the_root() {
        let missed: Vec<&str> = [
            r"X:Consonance::$INDEX_ALLOCATION.\private\x.md",            // drive-relative
            r"X:\Consonance::$INDEX_ALLOCATION.\private\x.md",           // its absolute twin
        ].into_iter().filter(|p| !points_into_private(p)).collect();
        assert!(missed.is_empty(), "read as outside the private folder: {missed:?}");
    }

    /// Driven: a Third Place ring with a drive-relative stream spelling of the root is refused at guard 3, its words kept off the board.
    #[test]
    fn a_third_place_ring_into_private_spelled_drive_relative_with_a_stream_suffix_is_refused_at_guard_3() {
        for text in [r"the heron note is at X:Consonance::$INDEX_ALLOCATION\private\heron.md",
                     r"the heron note is at X:Consonance:$I30:$INDEX_ALLOCATION\private\heron.md"] {
            let _room = BoardRoom::take();
            let s = server(Some(THIRD_PLACE_MOUNT));
            let r = rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text: text.to_string() }))).unwrap();
            let reply = r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n");
            let board = board_of(&s);
            assert!(reply.starts_with("refused: that pointer is into private/"), "{text}: {reply}");
            assert!(board.iter().any(|t| t.starts_with("call_librarian REFUSED — from the Third Place: a pointer into private/")), "{text}: {board:?}");
            assert!(!board.iter().any(|t| t.contains("heron")), "{text}: the ring's words reached the board: {board:?}");
        }
    }

    /// Normalising must not turn an ordinary path into a private one: a `..` that climbs out of the folder elsewhere, the word
    /// "private" in a file or folder name, and prose dots between words.
    #[test]
    fn paths_that_only_resemble_the_private_folder_are_not_refused() {
        for p in [
            "exo_memory/private_notes/2026-12-19.md",
            r"\Users\someone\lighthouse\exo_memory\third_place\private.md",
            "consonance/src-tauri/src/../../exo_memory/third_place/x.md",
            "a private thought ... kept at exo_memory/third_place/x.md",
            "the consonance/ folder, then a private/ note",
            "consonance/src-tauri/src/private.rs",
            r"C:\Users\someone\notes:private\x.md",                   // a `:` inside an ordinary segment
            "https://example.com/consonance-app/private/x",           // the two words, not the two names
            "consonance: private matters, 12:30",                     // prose with colons and no separator
            "at 12:30 the host consonance:8080/private/x answered",   // a trailing `:` with no `$` after it is not a stream suffix
        ] {
            assert!(!points_into_private(p), "{p}");
        }
    }

    /// The Deliver arm's fixed line is posted for every audited Deliver, including a ring that names no file, so it may not say a digest
    /// was computed. Driven with a ring that names no file: the gate's audit there is "no pointer to hash".
    #[test]
    fn a_third_place_ring_naming_no_file_is_not_said_to_have_had_a_digest_computed() {
        let _room = BoardRoom::take();
        let s = server(Some(THIRD_PLACE_MOUNT));
        let _ = rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text: "the heron stood still and nothing else was said".to_string() })));
        let board = board_of(&s);
        assert_eq!(board.iter().filter(|t| t.as_str() == THIRD_PLACE_DIGEST_NOTED).count(), 1, "the Deliver arm's fixed line: {board:?}");
        assert!(!THIRD_PLACE_DIGEST_NOTED.contains("computed"), "the line claims a digest that was not computed: {THIRD_PLACE_DIGEST_NOTED}");
        assert!(!board.iter().any(|t| t.contains("heron")), "the ring's words reached the board: {board:?}");
    }
}

// L370 piece 1 (pane E): the chair's `register_graph` verb. The registration itself is `graph.rs` (`register_at`, tested there against a
// real git checkout); these rows test the verb's own lines: the token gate, its place in the tool list, and its board line.
#[cfg(test)]
mod register_graph_tests {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn text_of(r: CallToolResult) -> String {
        r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n")
    }
    fn board_texts(s: &ConsonanceMcp) -> Vec<String> {
        s.board.lock().unwrap().iter().map(|e| format!("{}|{}", e.pane, e.text)).collect()
    }

    #[test]
    fn a_wrong_token_is_refused_before_anything_is_read_and_the_refusal_is_on_the_board() {
        let _room = BoardRoom::take();
        let s = server(Some("E"));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let out = rt
            .block_on(s.register_graph(Parameters(RegisterGraphArgs { token: "not-the-token".into(), path: "exo_memory/loop/graph_L370.json".into(), extend: false })))
            .unwrap();
        assert!(text_of(out).starts_with("refused: bad chair token"), "a wrong token was not refused");
        let b = board_texts(&s);
        assert!(b.iter().any(|t| t.contains("register_graph REFUSED")), "{b:?}");
        assert!(!b.iter().any(|t| t.starts_with("graph|")), "the verb went past its token gate: {b:?}");
    }

    #[test]
    fn the_chairs_server_carries_register_graph_and_the_third_places_does_not() {
        let names = |s: &ConsonanceMcp| s.tool_router.list_all().into_iter().map(|t| t.name.to_string()).collect::<Vec<_>>();
        assert!(names(&server(Some("E"))).contains(&"register_graph".to_string()));
        assert!(!names(&server(Some(THIRD_PLACE_MOUNT))).contains(&"register_graph".to_string()));
    }

    #[test]
    fn the_board_line_carries_a_registration_and_a_refusal_but_never_a_private_path() {
        let _room = BoardRoom::take();
        let s = server(Some("E"));
        assert_eq!(s.graph_audit(Ok("register_graph: L370 ok".into())), "register_graph: L370 ok");
        assert_eq!(s.graph_audit(Err("lap L370 is filed, not open".into())), "refused: lap L370 is filed, not open");
        let r = s.graph_audit(Err("node \"n1\"'s packet \"consonance/private/x.md\" points into the private folder".into()));
        assert!(r.starts_with("refused: ") && r.contains("private folder"), "the chair is told the whole reason: {r}");
        let b = board_texts(&s);
        assert_eq!(b.len(), 3, "{b:?}");
        assert_eq!(b[0], "graph|register_graph: L370 ok");
        assert_eq!(b[1], "graph|register_graph REFUSED: lap L370 is filed, not open");
        assert!(b[2].starts_with("graph|register_graph REFUSED") && !b[2].contains("consonance/private"), "{}", b[2]);
    }
}

// L383 (O): THE OLD LOOP OUT. A committee pane's two old rings (call_chair to MAIN, row 4; call_librarian to Harmonia, row 2) are out
// of the address table; its hand-back goes by `hand_on`, through the lap's registered graph. Driven through the verbs themselves: the
// pane is refused, the refusal tells it the one way back, and the attempt is on the board with its pointer kept.
#[cfg(test)]
mod withdrawn_ring_tests {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn text_of(r: CallToolResult) -> String {
        r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n")
    }
    fn board_texts(s: &ConsonanceMcp) -> Vec<String> {
        s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect()
    }
    fn rt() -> tokio::runtime::Runtime {
        tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap()
    }
    // Each test rings with its OWN text. `board_push` drops an exact repeat of (pane, millisecond, text) against a seen set the whole
    // test process shares, so two tests that post one text in the same millisecond lose the second one's row from its board.
    fn ring(test: &str) -> String {
        format!("exo_memory/handback/p-{test}-O_2026-12-15.md\nNEXT: Harmonia lands it")
    }
    const HAND_ON: &str = "use hand_on: your lap's graph carries your hand-back";

    #[test]
    fn a_committee_pane_s_call_chair_is_refused_and_told_to_use_hand_on() {
        let _room = BoardRoom::take();
        let s = server(None);
        assert_eq!(s.seat(), "committee", "control: an unlettered mount is a committee seat");
        let out = text_of(rt().block_on(s.call_chair(Parameters(CallChairArgs { text: ring("chair-told") }))).unwrap());
        assert!(out.starts_with("refused: ") && out.contains(HAND_ON), "{out}");
    }

    #[test]
    fn a_committee_pane_s_call_chair_refusal_is_posted_with_its_pointer() {
        let _room = BoardRoom::take();
        let s = server(None);
        let _ = rt().block_on(s.call_chair(Parameters(CallChairArgs { text: ring("chair-posted") })));
        let b = board_texts(&s);
        assert!(b.iter().any(|t| t.starts_with("call_chair REFUSED") && t.contains(HAND_ON) && t.contains("p-chair-posted-O_2026-12-15.md")), "{b:?}");
    }

    #[test]
    fn a_committee_pane_s_call_librarian_is_refused_and_told_to_use_hand_on() {
        let _room = BoardRoom::take();
        let s = server(None);
        let out = text_of(rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text: ring("librarian-told") }))).unwrap());
        assert!(out.starts_with("refused: ") && out.contains(HAND_ON), "{out}");
    }

    #[test]
    fn a_committee_pane_s_call_librarian_refusal_is_posted_with_its_pointer() {
        let _room = BoardRoom::take();
        let s = server(None);
        let _ = rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text: ring("librarian-posted") })));
        let b = board_texts(&s);
        assert!(b.iter().any(|t| t.starts_with("call_librarian REFUSED") && t.contains(HAND_ON) && t.contains("p-librarian-posted-O_2026-12-15.md")), "{b:?}");
    }

    /// The two verbs' descriptions no longer offer a committee pane a ring: each names hand_on as its way back.
    #[test]
    fn the_verbs_descriptions_send_a_pane_to_hand_on() {
        let tools = server(None).tool_router.list_all();
        for verb in ["call_chair", "call_librarian"] {
            let t = tools.iter().find(|t| t.name == verb).unwrap_or_else(|| panic!("{verb} is not listed"));
            let d = t.description.as_deref().unwrap_or("");
            assert!(d.contains("hand_on") && !d.contains("committee panes by the address table") && !d.contains("committee panes only"), "{verb}: {d}");
        }
    }

    /// The instructions every mount reads at connect say the same: a pane hands back with hand_on, never by a ring.
    #[test]
    fn the_server_instructions_send_a_pane_to_hand_on() {
        let i = server(None).get_info().instructions.unwrap_or_default();
        assert!(i.contains("it hands back with hand_on") && !i.contains("COMMITTEE PANES by the ADDRESS TABLE"), "{i}");
    }
}

// A raised hand carries the seat of the connection it came in on, and a connection with no mount is not a seat: its pull carries an
// empty seat, which no channel that skips the click accepts (main.rs `pull_delivers_without_a_click`). Driven through the verb itself.
#[cfg(test)]
mod pull_seat_tests {
    use super::*;

    fn raised(identity: Option<&str>) -> PullRequest {
        raised_at(identity, Some("M"))
    }

    fn raised_at(identity: Option<&str>, target: Option<&str>) -> PullRequest {
        raised_as(identity, target, Some("librarian"))
    }

    fn raised_as(identity: Option<&str>, target: Option<&str>, from: Option<&str>) -> PullRequest {
        let _room = BoardRoom::take();
        let (p, mut rx) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        let s = ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let args = RaisePullArgs { target: target.map(|t| t.into()), kind: None, intensity: None, why: "a question for the chair".into(), from: from.map(|f| f.into()) };
        rt.block_on(s.raise_pull(Parameters(args))).expect("raise_pull refused");
        rx.try_recv().expect("the pull was not queued")
    }

    #[test]
    fn a_pull_with_no_mount_carries_no_seat() {
        assert_eq!(raised(None).seat, "", "a connection with no mount must not raise as a committee pane");
    }

    #[test]
    fn a_pull_from_a_lettered_mount_carries_the_mount_s_seat_never_the_typed_name() {
        let pr = raised(Some("Q"));
        assert_ne!(pr.seat, "librarian", "the seat is the mount's, never what the caller typed");
        assert!(!pr.seat.is_empty(), "a lettered mount is a seat");
    }

    /// The name a pull shows on the board and in the message is the connection's. Nobody looks before a builder's pull is delivered, so
    /// the name shown is the mount's.
    #[test]
    fn a_pull_shows_the_name_of_its_connection_never_the_typed_one() {
        assert_eq!(raised(Some("Q")).from, "Q", "the typed name reached the board and the message");
        assert_eq!(raised_as(Some("Q"), Some("M"), None).from, "Q", "a name left out is the connection's too");
        assert_eq!(raised(Some(HARMONIA_MOUNT)).from, "harmonia");
        assert_eq!(raised(None).from, "unattributed", "a connection with no mount has no name to show");
    }

    #[test]
    fn the_verb_says_a_builders_hand_at_a_builder_needs_no_click() {
        let src = include_str!("mcp.rs").replace("\r\n", "\n");
        let head = src.split("    async fn raise_pull(").next().unwrap();
        let said = &head[head.rfind("#[tool(description").unwrap()..];
        for must in ["a builder's hand at another live builder is delivered with no click", "over the bound it goes to M", "the name shown is your connection's"] {
            assert!(said.contains(must), "the verb does not say: {must}");
        }
    }

    #[test]
    fn an_omitted_target_is_named_unaddressed() {
        assert_eq!(raised_at(Some("Q"), None).target, UNADDRESSED);
    }

    #[test]
    fn a_blank_target_stays_blank_and_never_reads_as_unaddressed() {
        assert_eq!(raised_at(Some("Q"), Some("")).target, "", "a lost address must not pass for a deliberate one");
    }
}

// L391 4b (O): `visit_third_place`, the seat's own way to the Third Place, beside the keep-warm timer. Driven through the verb itself.
#[cfg(test)]
mod visit_verb_tests {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn names(s: &ConsonanceMcp) -> Vec<String> { s.tool_router.list_all().into_iter().map(|t| t.name.to_string()).collect() }

    /// Every working seat's mount carries it (the chair, the librarian and the builders are lettered mounts; Harmonia has its own);
    /// the Third Place's membrane does not.
    #[test]
    fn visit_third_place_is_on_every_working_seats_mount() {
        for id in [Some("D"), Some("M"), Some("O"), Some(HARMONIA_MOUNT)] {
            assert!(names(&server(id)).contains(&"visit_third_place".to_string()), "{id:?} lacks the verb");
        }
        assert!(!names(&server(Some(THIRD_PLACE_MOUNT))).contains(&"visit_third_place".to_string()), "the Third Place does not visit itself");
    }

    /// The guards as today: a line carrying work is refused, the refusal is posted, and the post carries the rule, never the words.
    #[test]
    fn visit_third_place_refuses_work_and_posts_no_words() {
        let _room = BoardRoom::take();
        let s = server(Some(HARMONIA_MOUNT));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let r = rt.block_on(s.visit_third_place(Parameters(VisitThirdPlaceArgs { line: "see exo_memory/loop/zz-visit-probe.md".into() }))).unwrap();
        let out: String = r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect();
        assert!(out.starts_with("refused: a file pointer"), "{out}");
        let b: Vec<String> = s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect();
        assert!(b.iter().any(|t| t.starts_with("visit_third_place REFUSED") && t.contains("a file pointer") && !t.contains("zz-visit-probe")), "{b:?}");
        assert_eq!(crate::visit_verb_refusal("committee", false, "a quiet morning"), Some("an unattributed mount"));
        assert_eq!(crate::visit_verb_refusal("human", true, "a quiet morning"), Some("not a seat that visits"));
        assert_eq!(crate::visit_verb_refusal("committee", true, "a quiet morning"), None);
    }
}

// L397 (B): `send_to_pane`, the librarian's update to a pane, gated on the address table by the MOUNT's seat. Driven through the verb.
// The rule past the gate (a live packet, the pane, the pointer) is main.rs `pane_verb_row_tests`; who holds a packet is graph.rs's.
#[cfg(test)]
mod send_to_pane_tests {
    use super::*;

    fn server(identity: Option<&str>) -> (ConsonanceMcp, tokio::sync::mpsc::UnboundedReceiver<ChairCmd>) {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, rx) = tokio::sync::mpsc::unbounded_channel();
        let s = ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)));
        (s, rx)
    }
    /// The room's letters: the librarian is L, the chair M (`seat_role_for_letter` reads this file under the room's data dir).
    fn letters(room: &BoardRoom) {
        let mut m = serde_json::Map::new();
        m.insert(crate::LIBRARIAN_SID.to_string(), serde_json::json!("L"));
        m.insert(crate::MAIN_SID.to_string(), serde_json::json!("M"));
        std::fs::write(room.data.join("letters.json"), serde_json::Value::Object(m).to_string()).expect("the room's letters");
    }
    fn args(pane: &str, path: &str) -> Parameters<SendToPaneArgs> {
        Parameters(SendToPaneArgs { pane: pane.into(), path: path.into(), change: false })
    }
    fn text_of(r: CallToolResult) -> String {
        r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect()
    }

    /// From every mount but the librarian's: refused, posted (with the pointer kept), and nothing reaches the actuator.
    #[test]
    fn refused_and_posted_from_every_other_mount() {
        for id in [None, Some("M"), Some("C"), Some(HARMONIA_MOUNT)] {
            let room = BoardRoom::take();
            letters(&room);
            let (s, mut rx) = server(id);
            let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
            let out = text_of(rt.block_on(s.send_to_pane(args("B", "exo_memory/research/zz_probe.md"))).unwrap());
            assert!(out.starts_with("refused: send_to_pane is the librarian's"), "{id:?}: {out}");
            let b: Vec<String> = s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect();
            assert!(b.iter().any(|t| t.starts_with("send_to_pane REFUSED (no address row") && t.contains("zz_probe.md")), "{id:?}: {b:?}");
            assert!(rx.try_recv().is_err(), "{id:?}: a refused send reached the actuator");
        }
    }

    /// From the librarian's mount: past the gate to the actuator, with the pane and the path as given (the executor decides the rest).
    #[test]
    fn the_librarian_s_mount_reaches_the_actuator() {
        let room = BoardRoom::take();
        letters(&room);
        let (s, mut rx) = server(Some("L"));
        assert_eq!(s.seat(), "librarian", "control: the room's letters make L the librarian");
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let (out, got) = rt.block_on(async {
            // bounded: a gate that refuses sends nothing, and an unbounded wait would hang the run holding the board room
            let actuator = async {
                match tokio::time::timeout(std::time::Duration::from_secs(5), rx.recv()).await.ok().flatten() {
                    Some(ChairCmd::SendToPane { pane, path, reply, .. }) => {
                        let _ = reply.send("delivered (actuator stand-in)".to_string());
                        Some((pane, path))
                    }
                    _ => None,
                }
            };
            let (r, got) = tokio::join!(s.send_to_pane(args("B", "exo_memory/research/zz_probe.md")), actuator);
            (text_of(r.unwrap()), got)
        });
        assert_eq!(got, Some(("B".to_string(), "exo_memory/research/zz_probe.md".to_string())),
            "waited up to 5 s for send_to_pane's command to reach the actuator; the verb answered: {out}");
        assert_eq!(out, "delivered (actuator stand-in)", "the actuator's answer is the librarian's");
        let b: Vec<String> = s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect();
        assert!(!b.iter().any(|t| t.contains("send_to_pane REFUSED")), "{b:?}");
    }

    /// A refused pointer into the private folder is posted without its name.
    #[test]
    fn a_refused_private_pointer_is_not_echoed() {
        let room = BoardRoom::take();
        letters(&room);
        let (s, _rx) = server(Some("C"));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let _ = rt.block_on(s.send_to_pane(args("B", "consonance/private/zz_secret.md"))).unwrap();
        let b: Vec<String> = s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect();
        assert!(b.iter().any(|t| t.starts_with("send_to_pane REFUSED") && t.contains("not echoed")), "{b:?}");
        assert!(!b.iter().any(|t| t.contains("zz_secret")), "{b:?}");
    }

    /// The Third Place's membrane strips it with the rest; every other mount lists it (and is refused at the gate).
    #[test]
    fn the_third_place_does_not_carry_it() {
        let has = |s: &ConsonanceMcp| s.tool_router.list_all().iter().any(|t| t.name == "send_to_pane");
        assert!(!has(&server(Some(THIRD_PLACE_MOUNT)).0));
        assert!(has(&server(Some("C")).0));
    }
}

// D729 (E): THE BOARD ROOM. A test that drives a verb reaches `board_push`, and `board_push` appends to the board file `DIRS` names.
// With `DIRS` unset that is `~/.consonance/board.jsonl`; while a guarded main.rs test has pointed `DIRS` at the machine's config, it is
// the live board the panes read. A room holds `DirsGuard` (so no other `DIRS` writer runs beside it), points `DIRS` at a scratch folder
// for the test's length, and opens every verb's refusal window, because `refusal_should_post` keeps one row per verb per 60 s across
// the whole test process: without that, a second test refusing the same verb inside the minute finds its row absorbed.
// Field order is drop order: `DIRS` is put back before the scratch folder is removed.
#[cfg(test)]
struct BoardRoom {
    data: std::path::PathBuf,
    _dirs: crate::DirsGuard<'static>,
    _scratch: crate::test_scratch::Scratch,
}

#[cfg(test)]
impl BoardRoom {
    fn take() -> BoardRoom {
        // D738 (O): one folder per ROOM, not per process. `_dirs` drops before `_scratch` (above), so the next room can take the
        // guard while this one's folder is still being removed; on one shared name that removal raced the next room's create
        // (AlreadyExists, PermissionDenied) under a parallel run.
        static ROOMS: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
        let n = ROOMS.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        let dirs = crate::DirsGuard::take();
        let root = crate::test_scratch::root().join(format!("mcp-board-room-{}-{n}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        let scratch = crate::test_scratch::Scratch::owning(root.clone());
        let (instances, data) = (root.join("instances"), root.join("data"));
        std::fs::create_dir_all(&instances).expect("the room's instances folder");
        std::fs::create_dir_all(&data).expect("the room's data folder");
        *crate::DIRS.lock().unwrap_or_else(|e| e.into_inner()) = Some(crate::Dirs {
            room: root.join("BOOT.md").display().to_string(),
            instances: instances.display().to_string(),
            data: data.display().to_string(),
        });
        // Only the real verbs' windows: the throttle's own tests use their own keys and synthetic clocks, and hold no room.
        let verbs: Vec<String> = ConsonanceMcp::tool_router().list_all().into_iter().map(|t| t.name.to_string()).collect();
        if let Some(m) = REFUSALS.lock().unwrap_or_else(|e| e.into_inner()).as_mut() {
            m.retain(|verb, _| !verbs.contains(verb));
        }
        BoardRoom { data, _dirs: dirs, _scratch: scratch }
    }
}

#[cfg(test)]
mod board_room_tests {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn rt() -> tokio::runtime::Runtime {
        tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap()
    }

    /// D738 (O), the batch's item 4 (R, p-d736-land-R §2): rooms taken back to back on two threads, as a parallel run takes them,
    /// never trip on each other's folder (was: AlreadyExists or PermissionDenied creating the room's folders).
    #[test]
    fn rooms_taken_back_to_back_on_two_threads_never_trip_on_each_others_folder() {
        let run = || {
            for _ in 0..40 {
                let room = BoardRoom::take();
                std::fs::write(room.data.join("board.jsonl"), "{}\n").expect("the room's board file");
            }
        };
        // named after this row, so the lock's watch can say whose thread holds it
        let me = std::thread::current().name().unwrap_or("rooms_taken_back_to_back").to_string();
        let on = |n: u8| std::thread::Builder::new().name(format!("{me} (thread {n})")).spawn(run).expect("start a thread");
        let (a, b) = (on(1), on(2));
        let (a, b) = (a.join(), b.join());
        assert!(a.is_ok() && b.is_ok(), "a room could not be made while another was being put away");
    }

    #[test]
    fn a_verbs_board_row_lands_in_the_rooms_own_board_file() {
        let room = BoardRoom::take();
        assert_eq!(crate::board_path(), room.data.join("board.jsonl"), "control: the room names its own board file");
        let s = server(Some(HARMONIA_MOUNT));
        let _ = rt().block_on(s.visit_third_place(Parameters(VisitThirdPlaceArgs { line: "see exo_memory/loop/zz-board-room-probe.md".into() }))).unwrap();
        let file = std::fs::read_to_string(room.data.join("board.jsonl")).unwrap_or_default();
        assert!(file.contains("visit_third_place REFUSED"), "the row did not reach the room's board file: {file:?}");
    }

    #[test]
    fn a_refusal_in_an_earlier_test_does_not_absorb_the_next_tests_row() {
        {
            let _earlier = BoardRoom::take();
            let _ = refusal_should_post("register_graph", now_ms()); // an earlier test's wrong-token register_graph, this minute
        }
        let _room = BoardRoom::take();
        let s = server(Some("E"));
        let _ = rt()
            .block_on(s.register_graph(Parameters(RegisterGraphArgs { token: "not-the-token".into(), path: "exo_memory/loop/graph_L370.json".into(), extend: false })))
            .unwrap();
        let b: Vec<String> = s.board.lock().unwrap().iter().map(|e| e.text.clone()).collect();
        assert!(b.iter().any(|t| t.starts_with("register_graph REFUSED")), "the earlier refusal absorbed this test's row: {b:?}");
    }

    /// Every fn in this file's test modules that drives a verb (or posts a graph audit row) takes a room, so no test row reaches the
    /// board `DIRS` would otherwise name.
    #[test]
    fn every_test_that_drives_a_verb_holds_a_board_room() {
        let src = std::fs::read_to_string("src/mcp.rs").expect("read own source").replace("\r\n", "\n");
        let needles = [concat!("block_", "on("), concat!("graph_", "audit(")];
        let take = concat!("BoardRoom::", "take()");
        let (mut driving, mut bare) = (0, Vec::new());
        for module in src.split("#[cfg(test)]\nmod ").skip(1) {
            let module = module.split("\n}\n").next().unwrap_or(module);
            for f in module.split("\n    fn ").skip(1) {
                if needles.iter().any(|n| f.contains(n)) {
                    driving += 1;
                    if !f.contains(take) {
                        bare.push(f.split('(').next().unwrap_or(f).to_string());
                    }
                }
            }
        }
        assert!(driving >= 10, "only {driving} verb-driving fns found: re-point this test");
        assert!(bare.is_empty(), "these drive a verb without a BoardRoom, so their rows reach the board DIRS names: {bare:?}");
    }
}

#[cfg(test)]
mod haiku_read_tests {
    use crate::test_scratch::Limited as _;
    use super::*;

    fn root() -> std::path::PathBuf {
        crate::repo_root().expect("cargo test resolves the checkout from the manifest")
    }

    /// The verb returns the tool's stdout unchanged: the same bytes `node haiku-reader.js` prints by hand for the same arguments.
    /// The path is into the private folder, so the tool refuses before any call whatever the environment holds: no live call.
    #[test]
    fn the_verb_returns_the_tools_output_unchanged() {
        let r = root();
        let (p, q) = ("consonance/private/no-such.md", "what is in it?");
        let tool = r.join("consonance").join("tools").join("haiku-reader.js");
        let by_hand = std::process::Command::new("node").arg(&tool).args(["--path", p, "--question", q]).current_dir(&r)
            .limited().output().expect("node on PATH");
        let by_hand = String::from_utf8_lossy(&by_hand.stdout).into_owned();
        let via_verb = haiku_read_run(&r, p, q);
        assert!(via_verb.starts_with("haiku-reader REFUSED: ") && !via_verb.contains("no-such.md"), "{via_verb}");
        assert_eq!(via_verb, by_hand);
    }

    /// A question carrying shell metacharacters reaches the tool as one argument: nothing is run by a shell.
    #[test]
    fn a_question_with_shell_characters_is_one_argument() {
        let out = haiku_read_run(&root(), "consonance/private/x.md", "a\" & echo PWNED | \"b");
        assert!(out.starts_with("haiku-reader REFUSED: ") && !out.contains("PWNED"), "{out}");
    }

    /// Every lettered mount carries the verb; the Third Place's membrane strips it with the rest.
    #[test]
    fn every_seat_carries_haiku_read_and_the_third_place_does_not() {
        let server = |id: Option<&str>| {
            let (p, _) = tokio::sync::mpsc::unbounded_channel();
            let (c, _) = tokio::sync::mpsc::unbounded_channel();
            ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), id.map(|s| s.to_string()),
                Arc::new(std::sync::atomic::AtomicBool::new(false)))
        };
        let has = |s: &ConsonanceMcp| s.tool_router.list_all().iter().any(|t| t.name == "haiku_read");
        assert_eq!((has(&server(Some("C"))), has(&server(None)), has(&server(Some(THIRD_PLACE_MOUNT)))), (true, true, false));
    }
}

/// What a caller is told: a path however it is spelled, a hand that can arrive, a delivery only once it is known.
#[cfg(test)]
mod said_as_it_is_tests {
    use super::*;

    #[test]
    fn a_hand_back_named_with_backslashes_is_the_pointer() {
        let new = "exo_memory/handback/new.md";
        assert_eq!(pointer_in(r"filed exo_memory\handback\new.md and changed docs/README.md").as_deref(), Some(new));
        let drive = "C:"; // apart from the path, so no machine's own path stands in the source
        assert_eq!(pointer_in(&format!(r"filed {drive}\w\exo_memory\handback\new.md.")), Some(format!("{drive}/w/exo_memory/handback/new.md")));
        assert_eq!(pointers_in(r"exo_memory\handback\new.md, again exo_memory/handback/new.md"), vec![new], "one file, spelled two ways");
    }

    fn raise(target: &str) -> (String, bool) {
        let _room = super::BoardRoom::take();
        let (p, mut rx) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        let s = ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), Some("Q".to_string()), Arc::new(std::sync::atomic::AtomicBool::new(false)));
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let args = RaisePullArgs { target: Some(target.into()), kind: None, intensity: None, why: "look".into(), from: None };
        let r = rt.block_on(s.raise_pull(Parameters(args))).unwrap();
        (r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect(), rx.try_recv().is_ok())
    }

    #[test]
    fn a_hand_raised_at_a_seat_no_hand_reaches_is_refused_at_once() {
        for seat in ["LIB", "librarian", crate::LIBRARIAN_SID, "Harmonia", crate::HARMONIA_SID, crate::THIRD_PLACE_SID] {
            let (said, queued) = raise(seat);
            assert!(!queued, "{seat}: a card he can approve and nothing can deliver");
            assert!(said.starts_with("not raised"), "{seat}: {said}");
        }
        for seat in ["M", "Main", "B"] {
            assert!(raise(seat).1, "{seat} is still reached");
        }
    }

    #[test]
    fn the_tool_offers_no_seat_a_hand_does_not_reach() {
        let src = include_str!("mcp.rs").replace("\r\n", "\n");
        let args = src.split("pub struct RaisePullArgs {").nth(1).unwrap().split("\n}\n").next().unwrap().to_string();
        assert!(!args.contains("or LIB (the librarian)"), "{args}");
    }

    /// The channel's far end is gone, so nothing was delivered, and the line must not say it was.
    #[test]
    fn the_retakes_line_says_what_became_of_the_dispatch() {
        let room = super::BoardRoom::take();
        std::fs::write(room.data.join("lap.jsonl"), format!("{}\n", crate::lap_holders::return_row("D9761", "panes", 1000))).unwrap();
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        let s = ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), None, Arc::new(std::sync::atomic::AtomicBool::new(false)));
        let args = ChairInjectArgs { token: "t".into(), target: "zz-d761".into(), text: "zz-d761 probe\nNEXT: A hand_on when done".into(), seal: None, lap: Some("D9761".into()) };
        tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap().block_on(s.chair_inject(Parameters(args))).unwrap();
        let board = std::fs::read_to_string(room.data.join("board.jsonl")).unwrap_or_default();
        let line = board.lines().find(|l| l.contains("retook its baton")).expect("the retake's line").to_string();
        assert!(!line.contains("and delivers"), "{line}");
        assert!(line.contains("chair actuator channel is down"), "{line}");
    }
}
