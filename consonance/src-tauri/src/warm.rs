// warm.rs: keep-warm, visits, compacting warm seats, the cut at hand-back.
//
// Part of the crate root. main.rs pulls this file in with `include!`, so everything here is in main.rs's own namespace and under
// main.rs's `use` lines, exactly as when it was written there. The code is first, in the order it stood in main.rs; its tests
// are below the tests line near the end, and new tests go there. A reader of the app's source as text reads this file too, and
// joins every file's code ahead of every file's tests (`read_app_src` in main.rs, tools/app-src.js).

// ── KEEP-WARM (L067, pane E) ─────────────────────────────────────────────────────────────────────
//
// THE KEEPER, 2026-09-21 ~05:28 (`exo_memory/loop/plan_keep_warm_2026-09-21.md`): *"if consonance is
// open, every pane that is active and seats as well need to ping themselves to keep the instances
// alive"*. A seat idle past its prompt cache's one-hour TTL re-writes its whole conversation on its next
// turn — measured at 603k-924k tokens of cache write per seat. One cache READ inside the hour costs a
// twentieth of that (Opus) or an eightieth (Fable), and the TTL is counted "from the start of the
// request" (Anthropic's prompt-caching docs), so a seat pinged before the hour runs out stays warm and
// only an app restart re-reads it.
//
// THE RULES, all from the plan, none relaxed: a per-seat timer, only while the app is open (the thread
// dies with the process); ping only when idle >= 45 min (50 until Lap W) since the LAST REQUEST STARTED, AND the seat's
// own Stop stamp says ready, AND its composer reads empty; through `gate_or_queue`, never a raw
// `inject_to_pane`; a board row per ping; a per-seat off switch.
//
// WHERE THE SPEC AND THE GATE DISAGREED, and what this does about it (the hand-back argues it in full):
// `gate_or_queue` QUEUES a message it cannot deliver now, and the drain FORCE-delivers a queued message
// after `MAX_HOLD_MS` even over a composer that never read empty — and with the idle switch off it
// delivers into a working seat outright. Both are right for a packet that must arrive; both are wrong for
// a ping whose whole point is to be harmless. So keep-warm makes its OWN strict decision first (Stop stamp
// only, composer exactly Empty, never the bounded screen fallback), still asks `gate_or_queue` before it
// writes, and if the gate queues it anyway — the state moved between the two reads — withdraws its own
// message at once. A withdrawal inside the same tick cannot be overtaken: forcing needs 240 s of waiting.

/// Idle this long since the last request STARTED and the seat is pinged: the TTL is one hour from the
/// start of the request, and ten minutes of margin covers a 60 s tick and a slow delivery.
///
/// 45, NOT 50, SINCE LAP W (pane B, 2026-11-13; RULED, `exo_memory/loop/plan_room_stretch_2026-11-13.md`:114-115: "every seat's
/// keep-warm ping moves before minute 54"). Claude Code's idle compaction fires on a seat of 200k+ tokens idle "about 54
/// minutes" (2.1.299 changelog; measured 54.5-55.5 min after the previous call). A ping SENT at minute 50-52 lost that race
/// 0 times in 602, at 53 2 in 361, at 54 168 in 323, at 56 97 in 169 (idle_compaction_keepwarm.md:79-83, the second reader's
/// count by sent minute), so a seat at 50 + its 0..=6 offset + one tick reached 57 and was compacted with no word for it.
/// 45 + 6 + 1 = 52. The seven slots are KEPT (the second reader's form, idle:173): three slots would put eight seats in three
/// crossing minutes, and one-ping-per-tick deferral would push the overflow back past 54. The cost: about 11% more pings.
/// Still a race with a timing the harness calls "about an hour": a release can move it, and `every_seats_ping_is_sent_
/// before_minute_54` holds only this side of it.
const KEEP_WARM_AFTER: Duration = Duration::from_secs(45 * 60);
const KEEP_WARM_TICK: Duration = Duration::from_secs(60);

/// THE PER-SEAT OFFSET (L104; the Third Place's cadence question, librarian `db76263`). Every seat on the same idle
/// clock crossed `KEEP_WARM_AFTER` in the same tick, so seats whose last requests STARTED together — one dispatch
/// ringing several panes at once — were re-written in one burst. Each seat now waits `KEEP_WARM_AFTER` plus a FIXED
/// 0..=6 whole minutes: its own cadence is unchanged, it just stops sharing a crossing minute with most seats.
///
/// STABLE: 64-bit FNV-1a over the pane id's UTF-8 bytes, mod 7 — the same across calls, restarts and machines, where
/// Rust's `DefaultHasher` is randomly keyed per process. It is this file's own `fnv1a` (the transcript fingerprint's
/// hash), not a second copy. (The id is the session id, which a resumed seat keeps.)
/// WHY 7 AND NOT MORE: the cache lives one hour from the request's start. 50 + 6 = 56 min, and a 60 s tick can add one
/// more — 57 — leaving three minutes of the old ten-minute margin for a slow delivery. More slots would eat it.
/// WHAT IT DOES NOT DO: seven slots cannot separate every seat (tonight three live seats hash to 4), and an offset
/// cannot separate seats that are BOTH long overdue — the one same-minute pair on the board (07:07Z, 151 and 123 min
/// idle) was that case, released in the same tick by something other than the threshold (hand-back L104).
const KEEP_WARM_SPREAD_MIN: u64 = 7;

/// This seat's keep-warm threshold: `KEEP_WARM_AFTER` + (FNV-1a(pane id) mod 7) minutes. Every reader of the
/// threshold goes through here, so no message or check can say "45 min" for a seat whose threshold is 48.
fn keep_warm_after(seat: &str) -> Duration {
    KEEP_WARM_AFTER + Duration::from_secs(60 * (fnv1a(seat.as_bytes()) % KEEP_WARM_SPREAD_MIN))
}
/// ONE LINE AND NO `NEXT:` TRAILER — deliberately. The trailer gate lives in `mod trailer` and is wired
/// only into the MCP verbs (chair_inject / call_chair / call_librarian); `gate_or_queue` never consults it,
/// so this app-side line is not refused for lacking one. And a trailer would be read by the receiving seat
/// as a routing instruction — the one thing a ping must not carry, since its only permitted answer is `ok`.
const KEEP_WARM_TEXT: &str = "[keep-warm, from the chair — not the keeper] Reply with exactly: ok";
const KEEP_WARM_LABEL: &str = "keep-warm";
/// How much of a transcript's end is read to find its last request. A final tool_result larger than this
/// only makes the start found EARLIER (an older line bounds it), which pings early, never late.
const KEEP_WARM_TAIL_BYTES: u64 = 4 << 20;

/// Seats this app pinged, and when — so one that has not answered yet is not pinged again every tick.
struct KeepWarmPinged(Mutex<HashMap<String, Instant>>);
/// Each live pane's transcript, recorded by `start_tailer`, which is where the path is already built.
struct PaneTranscripts(Mutex<HashMap<String, PathBuf>>);
/// D098: seats seen USED this session (sticky), each seat's last skip reason, and the request start each missed
/// window was reported for — so a miss is said once and says why.
struct KeepWarmActivated(Mutex<HashSet<String>>);
struct KeepWarmLastSkip(Mutex<HashMap<String, &'static str>>);
struct KeepWarmMissed(Mutex<HashMap<String, u64>>);

/// The last API request a seat made: when it STARTED, and the context it carried.
#[derive(Debug, PartialEq, Eq, Clone)]
struct LastRequest {
    started_ms: u64,
    /// input + cache_read + cache_creation of that request, when the transcript recorded usage.
    context: Option<u64>,
}

/// An assistant line's request id — one API request can write several assistant lines (thinking,
/// text, tool_use), all carrying the same id.
fn req_id(v: &serde_json::Value) -> Option<&str> {
    if v.get("type")?.as_str()? != "assistant" {
        return None;
    }
    v.get("requestId")?.as_str().filter(|s| !s.is_empty())
}

/// WHEN THE LAST REQUEST STARTED — established from the transcript, not assumed (L067).
///
/// Measured on a live transcript (this seat's own, 2026-09-21): every API request writes one or more
/// `assistant` lines sharing a `requestId`, stamped when the RESPONSE lands; the line just before the
/// first of them — the prompt, a `tool_result`, or an `attachment` — is stamped when the request was
/// SENT. So the start is the timestamp of the last non-request line before the last request's run.
/// That line can only be at or before the true start, so a seat is pinged EARLY, never late.
///
/// Neither ready stamp gives this: `stop` is when the turn ENDED (late by the whole last response) and
/// `prompt` is the turn's FIRST request, and it is overwritten by `stop` anyway. Sidechain lines are a
/// subagent's own requests on its own prefix, so they neither start nor end the seat's request.
fn last_request(jsonl: &str) -> Option<LastRequest> {
    let rows: Vec<serde_json::Value> = jsonl
        .lines()
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| v.get("isSidechain").and_then(|x| x.as_bool()) != Some(true))
        .collect();
    let last = rows.iter().rposition(|v| req_id(v).is_some())?;
    let r = req_id(&rows[last])?;
    let context = rows[last]
        .get("message")
        .and_then(|m| m.get("usage"))
        .map(|u| {
            ["input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"]
                .iter()
                .map(|k| u.get(*k).and_then(|x| x.as_u64()).unwrap_or(0))
                .sum::<u64>()
        })
        .filter(|n| *n > 0);
    rows[..last]
        .iter()
        .rev()
        .filter(|v| req_id(v) != Some(r))
        .find_map(|v| v.get("timestamp").and_then(|x| x.as_str()).and_then(iso_utc_ms))
        .map(|started_ms| LastRequest { started_ms, context })
}

#[derive(Debug, PartialEq, Eq)]
enum KeepWarm {
    Ping,
    Skip(&'static str),
}

/// THE WHOLE DECISION, pure, so every bar is a unit test rather than a night of watching panes.
///
/// STRICTER THAN THE DELIVERY GATE ON PURPOSE. `drain_decision` carries Stale/Unstamped/Contradicted
/// seats on a bounded screen fallback and forces past the hold — right for a packet that must arrive.
/// A ping has no such duty: if the seat's own Stop stamp does not say ready, or the composer does not
/// read exactly Empty (text, or unreadable), the ping simply does not happen this tick.
fn keep_warm_decision(
    on: bool,
    seat: &str,
    role: &str,
    gate: PaneGate,
    composer: Composer,
    since_start: Option<Duration>,
    since_ping: Option<Duration>,
    activated: bool,
) -> KeepWarm {
    if !on {
        return KeepWarm::Skip("off for this seat (keep-warm-off.json)");
    }
    // THE KEEPER, 05:57: "each seat and pane" (and 05:28, "every pane that is active and seats as well"). A
    // human-driven pane is IN, with exactly the safety every seat gets below — its own Stop stamp, a composer
    // read exactly empty, never mid-turn. An unknown role is not a seat anybody named, and is left alone. L369 (O): Harmonia, the
    // lander's fixed seat, is a seat, so it is in.
    if !matches!(role, "main" | "librarian" | "third_place" | "committee" | "human" | "harmonia") {
        return KeepWarm::Skip("not a seat or pane role keep-warm knows");
    }
    if gate != PaneGate::Ready {
        return KeepWarm::Skip("not idle by its own Stop stamp: a turn runs, or the signal is stale, absent or contradicted");
    }
    if composer != Composer::Empty {
        return KeepWarm::Skip("composer not read empty: never over the keeper's typing");
    }
    let Some(s) = since_start else {
        return KeepWarm::Skip("no request start established from its transcript");
    };
    // THE KEEPER, 05:57: "wait for each seat and pane to activate, then after that point its always on during
    // that session". ACTIVATION IS A FACT ABOUT THIS SESSION — a request since the app started — and never about
    // how recent the last request was. L067's amendment translated it as "last request under 60 min", which
    // abandoned an activated seat for the rest of the session the first time a ping was missed; the keeper,
    // 07:33: "shouldnt it have been kept warm since it was working this session" (L070). So: a seat that has not
    // spoken since launch waits, however recent its pre-launch request; a seat that has is pinged at >= 45 min (50 until Lap W)
    // idle, with no ceiling. Past the TTL that ping is a full re-write — the price of "always on", which he chose.
    if !activated {
        return KeepWarm::Skip("not activated this session: no request since the app started; it waits to be spoken to");
    }
    // L104: the seat's OWN threshold, 45 min plus its fixed 0..=6 min offset (keep_warm_after). Both bars use it, and
    // the reasons name no number that would be wrong for most seats.
    let after = keep_warm_after(seat);
    if s < after {
        return KeepWarm::Skip("warm: under its keep-warm threshold (45 min + its fixed seat offset) since its last request started");
    }
    if since_ping.is_some_and(|p| p < after) {
        return KeepWarm::Skip("pinged within its keep-warm threshold (45 min + its fixed seat offset) and not yet answered");
    }
    KeepWarm::Ping
}

/// L391 4a: A SEAT THAT WENT FRESH IS STILL ON. Seats go fresh at hand-back and at lap close (`builder_respawn_fresh`): the same pane id,
/// a new session with nothing said in it yet. Its transcript has no request, so it had no idle clock, and its last Stop stamp is the
/// dead child's (older than the reopen, `gate_stamp`), so it read Unstamped: it was never pinged, and never visited. Its activation
/// is the sticky `KeepWarmActivated`, keyed by pane id, so that part survives the respawn untouched. What it gets here, PURE:
/// - its idle clock starts at the fresh start (`reopened_at`, set by `new_session_for`) when its transcript has no request;
/// - Unstamped then reads Ready, because every prompt writes a `ready:false` stamp, so no stamp since the reopen means no prompt,
///   and no turn. A Working stamp stays Working, and a seat with a request in its transcript is read exactly as before.
fn fresh_seat_reading(gate: PaneGate, last_started_ms: Option<u64>, fresh_ms: Option<u64>) -> (PaneGate, Option<u64>) {
    match (last_started_ms, fresh_ms) {
        (Some(s), _) => (gate, Some(s)),
        (None, Some(f)) => (if gate == PaneGate::Unstamped { PaneGate::Ready } else { gate }, Some(f)),
        (None, None) => (gate, None),
    }
}

/// HAS SOMEONE USED THIS SEAT SINCE THE APP STARTED? (D098, pane E — supersedes "any request since launch".)
///
/// True iff the transcript holds a turn-starting `user` entry timestamped at or after launch that a person or a
/// seat sent: not a tool result (that continues a turn), not a sidechain, not `isMeta`, and NOT a harness notice,
/// AND THAT A REQUEST ANSWERED: the next row that is not a continuation is a real assistant reply (C3, Lap W).
///
/// WHY THE NOTICE IS EXCLUDED, measured on D: at 14:47:24Z pane A was woken at launch by
/// `origin: {"kind":"task-notification"}` — "<task-notification> … <status>stopped</status> … Background shell
/// command didn't finish before the previous session ended" — and ran an eleven-request turn nobody asked for.
/// "Any request since launch" (L070) called that activation. The keeper's rule is "wait for each seat and pane to
/// ACTIVATE", and a notice about a job the last session left behind is the harness, not a person activating it.
/// Recognised by `origin.kind` AND by its text, because older transcripts record no origin: across 3,657
/// transcripts on D, all 1,517 task-notification prompts start "<task-notification>".
///
/// EITHER CLOCK UNKNOWN IS "NOT ACTIVATED", as before: an unreadable start must never ping every cold seat.
fn activated_by_use(jsonl: &str, app_start_ms: Option<u64>) -> bool {
    let Some(start) = app_start_ms else { return false };
    // C3 (Lap W, pane B, 2026-11-13): THE ROW MUST BE ANSWERED. A local slash command (/effort, /model) writes user rows
    // that carry text, no isMeta and no origin, and starts no turn: no API request follows it. On 2026-11-13 O was pinged
    // at 13,722 idle minutes because its /effort echo at 14:51:28.831Z read as use (idle_compaction_keepwarm.md:105-111);
    // 8 of 11 pings at 60+ idle minutes since 09-21 followed such an echo. So a turn-starting row counts only when the
    // next row that is not a continuation is an assistant reply that a request produced. A tag list alone would miss
    // other non-turn rows and would wrongly refuse a slash command that expands to a prompt and IS answered (the spec's
    // second reader, idle:215-220); the structure covers both. `<local-command-` texts are refused outright as well:
    // they are the harness's echo, never a prompt. A synthetic reply (model "<synthetic>") made no request.
    let mut pending = false;
    for v in jsonl.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        if v.get("isSidechain").and_then(|x| x.as_bool()) == Some(true) {
            continue;
        }
        match v.get("type").and_then(|x| x.as_str()) {
            Some("assistant") => {
                let synthetic = v.get("message").and_then(|m| m.get("model")).and_then(|m| m.as_str()) == Some("<synthetic>");
                if pending && !synthetic {
                    return true;
                }
            }
            Some("user") => {
                if v.get("isMeta").and_then(|x| x.as_bool()) == Some(true) {
                    continue;
                }
                let content = v.get("message").and_then(|m| m.get("content"));
                let text = match content {
                    Some(serde_json::Value::String(s)) => Some(s.as_str()),
                    Some(serde_json::Value::Array(parts)) => parts
                        .iter()
                        .find(|p| p.get("type").and_then(|t| t.as_str()) == Some("text"))
                        .and_then(|p| p.get("text")).and_then(|t| t.as_str()),
                    _ => None,
                };
                // No text part = a tool result or an attachment-only entry: it continues a turn, it never starts one.
                let Some(t) = text else { continue };
                let t = t.trim_start();
                let notice = v.get("origin").and_then(|o| o.get("kind")).and_then(|k| k.as_str()) == Some("task-notification")
                    || t.starts_with("<task-notification>");
                let after_launch = v.get("timestamp").and_then(|x| x.as_str()).and_then(iso_utc_ms).is_some_and(|ts| ts >= start);
                pending = after_launch && !notice && !t.starts_with("<local-command-");
            }
            _ => {}
        }
    }
    false
}

/// THE MISSED-WINDOW REPORT (E, L070 §5). An activated seat whose last request started 60 min or more ago has
/// crossed its cache's one-hour TTL without a ping landing; its next ping re-reads it whole. That was silent. Now
/// it is one board row per crossing — `already_reported` is keyed to the request start, so a seat that stays past
/// the hour is said once, not every tick.
fn keep_warm_missed(activated: bool, since_start: Option<Duration>, already_reported: bool) -> bool {
    activated && !already_reported && since_start.is_some_and(|s| s >= Duration::from_secs(60 * 60))
}

/// The row for one miss. It names WHY the seat was not pinged — the last skip reason keep-warm recorded for it —
/// because a miss reported as a bare count tells the reader nothing to act on. The Third Place's carries no numbers.
fn keep_warm_missed_row(short: &str, role: &str, since_start: Duration, last_skip: Option<&str>) -> String {
    let why = last_skip.unwrap_or("no reason recorded (the seat was never evaluated idle this session)");
    if role == "third_place" {
        return format!("keep-warm MISSED -> the Third Place: its cache window passed without a ping; last reason: {why}");
    }
    format!(
        "keep-warm MISSED -> {short} ({role}): {} min since its last request started, past the 60-min cache lifetime; \
         its next ping re-reads it whole. Last reason it was not pinged: {why}",
        since_start.as_secs() / 60
    )
}

/// D138: when the transcript's LAST message is an open AskUserQuestion, the seat is waiting on the keeper's answer —
/// not idle past a cache window it missed. Returns that question's `timestamp` as written, or None. The same rule as
/// `chain-status.js` openQuestion: the last `user`/`assistant` row counts (sidechain rows skipped, as `last_request`
/// skips them; attachment and system rows are neither side of a turn); if it is an assistant row carrying a
/// `tool_use` named AskUserQuestion, its answer — a later `user` tool_result — has not landed.
/// THE CASE: the librarian's turn sat on one from 02:04:45Z to 05:32:16Z on 2026-09-25 and nothing said so
/// (loop/stall_trace_2026-09-23.md, corrected at b348c7f).
fn awaiting_answer_since(jsonl: &str) -> Option<String> {
    let last = jsonl
        .lines()
        .rev()
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| v.get("isSidechain").and_then(|x| x.as_bool()) != Some(true))
        .find(|v| matches!(v.get("type").and_then(|t| t.as_str()), Some("user") | Some("assistant")))?;
    if last.get("type").and_then(|t| t.as_str()) != Some("assistant") {
        return None;
    }
    let asks = last
        .get("message")
        .and_then(|m| m.get("content"))
        .and_then(|c| c.as_array())
        .is_some_and(|a| {
            a.iter().any(|b| {
                b.get("type").and_then(|x| x.as_str()) == Some("tool_use")
                    && b.get("name").and_then(|x| x.as_str()) == Some("AskUserQuestion")
            })
        });
    if !asks {
        return None;
    }
    last.get("timestamp").and_then(|x| x.as_str()).map(|s| s.to_string())
}

/// The keep-warm report row for one crossing (D138). A seat waiting on the keeper's answer is SAID so — "waiting on
/// YOUR answer since <t>" — because a wait on the keeper is not a missed cache window and must not read as a stall.
/// Every other case is `keep_warm_missed_row`, word for word. `<t>` is the question's own UTC time, cut to HH:MM:SSZ.
/// The Third Place's row keeps its rule and carries no numbers.
fn keep_warm_report_row(short: &str, role: &str, since_start: Duration, last_skip: Option<&str>, awaiting: Option<&str>) -> String {
    let Some(t) = awaiting else {
        return keep_warm_missed_row(short, role, since_start, last_skip);
    };
    if role == "third_place" {
        return "keep-warm -> the Third Place: waiting on YOUR answer (an AskUserQuestion is open) — not a missed cache window".to_string();
    }
    let hms = t.get(11..19).filter(|_| t.len() >= 19 && t.as_bytes()[10] == b'T').map(|s| format!("{s}Z")).unwrap_or_else(|| t.to_string());
    format!("keep-warm -> {short} ({role}): waiting on YOUR answer since {hms} (an AskUserQuestion is open) — not a missed cache window")
}

/// D143: the skip reason for a pane whose claude child has exited. It says why in the words a reader acts on.
const KEEP_WARM_EXITED: &str = "its process EXITED: the claude child ended and the pane was not reopened — nothing to ping; ↻ on its pane reopens it";

/// The skip reason for a pane held for a cut: a visit written into it would land between its /compact and the check of it.
const KEEP_WARM_CUT: &str = "held for a cut: nothing is written into it until its compaction is confirmed or dropped";

/// D143, on D138's row: an EXITED pane's row is the missed row with its exit reason, never "waiting on YOUR answer" — an
/// AskUserQuestion open in a dead process's transcript is not waiting on anyone. Otherwise D138's row, unchanged.
fn keep_warm_row_for(short: &str, role: &str, since_start: Duration, last_skip: Option<&str>, awaiting: Option<&str>, exited: bool) -> String {
    if exited {
        return keep_warm_missed_row(short, role, since_start, Some(KEEP_WARM_EXITED));
    }
    keep_warm_report_row(short, role, since_start, last_skip, awaiting)
}

/// The per-seat off switch: `<data_dir>/keep-warm-off.json`, a JSON list of pane ids, short ids or
/// letters. Absent or blank switches nobody off. ANYTHING ELSE IS REFUSED (None) and the tick pings
/// nobody: a malformed "off" read as "all on" would ping the very seat the keeper tried to stop.
fn keep_warm_off(raw: &str) -> Option<HashSet<String>> {
    if raw.trim().is_empty() {
        return Some(HashSet::new());
    }
    let v: Vec<String> = serde_json::from_str(raw.trim_start_matches('\u{feff}')).ok()?;
    Some(v.into_iter().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).collect())
}

fn keep_warm_off_path() -> PathBuf {
    data_dir().join("keep-warm-off.json")
}

/// The board row for one ping. THE THIRD PLACE'S ROW CARRIES NO NUMBERS: its record is kept off every
/// transport (`.gitignore`, 08-29), and its idle time and context size on the shared committee board
/// would be the seat's activity published by the thing keeping it warm.
fn keep_warm_row(short: &str, role: &str, idle: Duration, context: Option<u64>, ok: bool) -> String {
    let failed = if ok { "" } else { " [WRITE FAILED]" };
    if role == "third_place" {
        return format!("keep-warm -> the Third Place{failed} (its idle time and size stay off the shared board)");
    }
    let ctx = context.map_or_else(|| "context unknown".to_string(), |c| format!("context {c} tokens"));
    format!(
        "keep-warm -> {short} ({role}){failed} · {} min since its last request started · {ctx}",
        idle.as_secs() / 60
    )
}

/// The end of a file, from the first whole line inside the last `max` bytes.
fn read_tail(path: &Path, max: u64) -> Option<String> {
    use std::io::{Read, Seek, SeekFrom};
    let mut f = fs::File::open(path).ok()?;
    let len = f.metadata().ok()?.len();
    let start = len.saturating_sub(max);
    f.seek(SeekFrom::Start(start)).ok()?;
    let mut buf = Vec::new();
    f.read_to_end(&mut buf).ok()?;
    let s = String::from_utf8_lossy(&buf).into_owned();
    Some(if start > 0 { s.split_once('\n').map(|(_, r)| r.to_string()).unwrap_or_default() } else { s })
}

/// AT MOST ONE PING PER TICK (L104 step 2). The one recorded same-minute pair (07:07Z) was two seats 151 and 123 min
/// idle — both long OVERDUE, released in one tick — which no threshold offset separates. So the tick collects every
/// seat whose decision is Ping, and this picks ONE: the MOST OVERDUE, where overdue = idle since its last request
/// started minus THAT seat's own threshold (`keep_warm_after`, offset included). A tie goes to the smaller pane id, so
/// the order is stable. `due` is `(pane id, idle since the last request started)`.
///
/// NOBODY IS STARVED, and the keeper's rule (every activated seat warm all session) holds: a deferred seat is not
/// queued, it is simply decided again next tick, still Ping, and more overdue by a minute; a seat just pinged drops
/// out for its own threshold. N seats due at once clear in N ticks (N minutes). The cost: the Nth waits N-1 extra
/// minutes, so in a room of ~7 released together the last is pinged up to 6 minutes later — past the hour if it was
/// crossing fresh at +6, a re-write it would not otherwise pay. That happens only when many seats are due at once.
fn keep_warm_pick(due: &[(String, Duration)]) -> Option<usize> {
    due.iter()
        .enumerate()
        .max_by(|(_, (pa, ia)), (_, (pb, ib))| {
            let over = |p: &str, i: &Duration| i.saturating_sub(keep_warm_after(p));
            over(pa, ia).cmp(&over(pb, ib)).then_with(|| pb.cmp(pa))
        })
        .map(|(i, _)| i)
}

/// One pass over every live pane. Runs on its own thread every `KEEP_WARM_TICK`, started in setup,
/// and ends when the app process does — "stops when the app closes" by construction, not by a flag.
fn keep_warm_tick(app: &AppHandle) {
    static REFUSED_SAID: AtomicBool = AtomicBool::new(false);
    let off = match fs::read_to_string(keep_warm_off_path()) {
        Ok(raw) => keep_warm_off(&raw),
        Err(_) => Some(HashSet::new()),
    };
    let Some(off) = off else {
        if !REFUSED_SAID.swap(true, Ordering::Relaxed) {
            chair_audit(app, format!(
                "keep-warm PAUSED for every seat: {} is not a JSON list of pane ids or letters, and a \
                 switch that cannot be read is not read as 'all on'",
                keep_warm_off_path().display()
            ));
        }
        return;
    };
    REFUSED_SAID.store(false, Ordering::Relaxed);
    pages_follow_cores(app);
    let now_ms = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    // D476 part 4: read the replies to the visits in flight before deciding who is next.
    keep_warm_harvest(app, now_ms);
    let ids: Vec<String> = harvest_guard::recover(app.state::<Panes>().0.lock()).keys().cloned().collect();
    // L104 step 2: every pane is still visited and all its bookkeeping runs; only the PING is rationed — the seats
    // whose decision is Ping are collected here and ONE is sent after the loop (keep_warm_pick).
    let mut due: Vec<(String, Duration)> = Vec::new();
    let mut due_meta: HashMap<String, (String, Option<u64>)> = HashMap::new();
    for pane in ids {
        let role = harvest_guard::recover(app.state::<PaneRoles>().0.lock()).get(&pane).cloned().unwrap_or_else(|| "human".to_string());
        let names: Vec<String> = harvest_guard::recover(app.state::<PaneNames>().0.lock())
            .iter().filter(|(_, id)| **id == pane).map(|(n, _)| n.clone()).collect();
        let on = !(off.contains(&pane) || off.contains(short_id(&pane)) || names.iter().any(|n| off.contains(n)));
        let (gate, _, _, composer) = pane_state(&app.state::<PaneEmus>(), &pane);
        // D098: the transcript is read for EVERY seat that is on, not only an idle one — a seat whose composer
        // sat full for an hour is exactly the case the missed-window report exists to catch, and a busy seat's
        // last request is what makes its idle time known at all.
        let tail = if on {
            let path = harvest_guard::recover(app.state::<PaneTranscripts>().0.lock()).get(&pane).cloned();
            path.and_then(|p| read_tail(&p, KEEP_WARM_TAIL_BYTES))
        } else {
            None
        };
        let last = tail.as_deref().and_then(last_request);
        // L391 4a: a seat that went fresh (same pane id, a new session nothing has been said in) is read from its fresh start.
        let fresh_ms = harvest_guard::recover(reopened_at().lock()).get(&pane).copied();
        let (gate, start_ms) = fresh_seat_reading(gate, last.as_ref().map(|l| l.started_ms), fresh_ms);
        let since_start = start_ms.map(|s| Duration::from_millis(now_ms.saturating_sub(s)));
        let since_ping = harvest_guard::recover(app.state::<KeepWarmPinged>().0.lock()).get(&pane).map(|t| t.elapsed());
        // STICKY for the session: once a seat is seen used it stays activated, so a long session whose activating
        // prompt has scrolled out of the 4 MB tail is not dropped (D098).
        let activated = {
            let already = harvest_guard::recover(app.state::<KeepWarmActivated>().0.lock()).contains(&pane);
            already || {
                let now_used = tail.as_deref().is_some_and(|t| activated_by_use(t, iso_utc_ms(app_started_at())));
                if now_used {
                    harvest_guard::recover(app.state::<KeepWarmActivated>().0.lock()).insert(pane.clone());
                }
                now_used
            }
        };
        // D143: an exited child is not pinged, and its missed-window row says so rather than guessing from the stamp.
        let current_pid = harvest_guard::recover(app.state::<Panes>().0.lock()).get(&pane).and_then(|s| s.pid);
        let exited = matches!(pane_exit::liveness(&harvest_guard::recover(pane_exits().lock()), &pane, current_pid), pane_exit::Liveness::Exited { .. });
        match keep_warm_decision(on, &pane, &role, gate, composer, since_start, since_ping, activated) {
            _ if exited => {
                harvest_guard::recover(app.state::<KeepWarmLastSkip>().0.lock()).insert(pane.clone(), KEEP_WARM_EXITED);
            }
            _ if cut_pending(&pane) => {
                harvest_guard::recover(app.state::<KeepWarmLastSkip>().0.lock()).insert(pane.clone(), KEEP_WARM_CUT);
            }
            KeepWarm::Ping => {
                due.push((pane.clone(), since_start.unwrap_or_default()));
                due_meta.insert(pane.clone(), (role.clone(), last.as_ref().and_then(|l| l.context)));
            }
            KeepWarm::Skip(why) => {
                harvest_guard::recover(app.state::<KeepWarmLastSkip>().0.lock()).insert(pane.clone(), why);
            }
        }
        // D098: THE MISSED-WINDOW REPORT, once per crossing (keyed to the request start that crossed). L391 4a: or to the fresh start,
        // so a fresh seat that is never pinged is said too.
        if let Some(started_ms) = start_ms {
            let reported = harvest_guard::recover(app.state::<KeepWarmMissed>().0.lock()).get(&pane).copied() == Some(started_ms);
            if keep_warm_missed(activated, since_start, reported) {
                harvest_guard::recover(app.state::<KeepWarmMissed>().0.lock()).insert(pane.clone(), started_ms);
                let why = harvest_guard::recover(app.state::<KeepWarmLastSkip>().0.lock()).get(&pane).copied();
                // D138: a seat whose turn is an open AskUserQuestion is waiting on the keeper, and the row says so.
                let awaiting = tail.as_deref().and_then(awaiting_answer_since);
                chair_audit(app, keep_warm_row_for(short_id(&pane), &role, since_start.unwrap_or_default(), why, awaiting.as_deref(), exited));
            }
        }
    }
    // One ping this tick: the most overdue. The others were due too; they are recorded as deferred (the missed-window
    // report reads this reason if a window passes while waiting) and decided afresh next tick.
    if let Some(i) = keep_warm_pick(&due) {
        let (pane, idle) = &due[i];
        {
            let skips = app.state::<KeepWarmLastSkip>();
            let mut m = harvest_guard::recover(skips.0.lock());
            for (other, _) in due.iter().filter(|(p, _)| p != pane) {
                m.insert(other.clone(), "deferred: due, but another seat more overdue was pinged this tick (one ping per tick)");
            }
        }
        let (role, context) = due_meta.remove(pane).unwrap_or_else(|| ("human".to_string(), None));
        keep_warm_send(app, pane, &role, *idle, context);
    }
}

/// Ask the inbox, then write — or take back our own message if the inbox queued it.
fn keep_warm_send(app: &AppHandle, pane: &str, role: &str, idle: Duration, context: Option<u64>) {
    // D476 part 4: WHAT is sent depends on the seat. A seat that works (committee, main, librarian) gets its visit, carrying the Third Place's
    // answer to it; the Third Place gets the visit hour when lines are held, else "ok" as before; a human-driven pane gets "ok" (a person is
    // not visited by the room). Nothing in the book changes unless the write lands.
    if cut_pending(pane) {
        return; // asked again here: the visit verb sends an hour without passing the tick's look
    }
    // C's part-4 finding 2: the clock is read BEFORE the inject, and the visit carries a NONCE; the harvest reads the reply after the row that
    // carries it, never after a time.
    let sent_ms = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    let nonce = format!("{:08x}", fnv1a(format!("{pane}:{sent_ms}").as_bytes()) as u32);
    let (text, hour) = visit_book(app, |b| b.compose(role, pane));
    // D628: a seat the pulse names as OWED gets a work turn in place of the visit; every other seat's text is exactly the above.
    let work = if matches!(role, "committee" | "librarian") {
        match read_owed_state() {
            Ok(s) => read_letters().get(pane).and_then(|l| owed_work_text(l, role, &s, sent_ms)),
            Err(why) => {
                chair_audit(app, format!("keep-warm -> {}: the owed state was not read ({why}); the usual visit goes", short_id(pane)));
                None
            }
        }
    } else if role == "main" {
        // D736 wake: the chair is owed the next pass when the newest scan says TIGHTEN and no lap is open since it
        match read_next_pass() {
            Ok(n) => {
                if n.state == "not-read" {
                    chair_audit(app, format!("keep-warm -> {}: the next pass was not read ({}); the usual visit goes", short_id(pane), n.why));
                }
                next_pass_work_for(role, &n)
            }
            Err(why) => {
                chair_audit(app, format!("keep-warm -> {}: the next pass was not read ({why}); the usual visit goes", short_id(pane)));
                None
            }
        }
    } else {
        None
    };
    let owed = work.is_some();
    let (text, visiting) = owed_visit_choice(text, work);
    let text = if visiting { format!("{text} (letter {nonce})") } else { text };
    if gate_or_queue(app, pane, &text, KEEP_WARM_LABEL).is_some() {
        let pulled = app.state::<Inbox>().withdraw_tail_if(pane, KEEP_WARM_LABEL);
        chair_audit(app, format!(
            "keep-warm NOT SENT -> {}: the gate queued it (its state moved between two reads); {}",
            short_id(pane),
            if pulled {
                "withdrawn at once, so it can never be force-delivered over the keeper's typing; the next tick retries"
            } else {
                "COULD NOT WITHDRAW it — the inbox tail was not this ping; read the inbox"
            }
        ));
        return;
    }
    let wrote = inject_to_pane(&app.state::<Panes>(), pane, &text, &app.state::<PaneEmus>());
    let ok = wrote.is_ok();
    if ok {
        harvest_guard::recover(app.state::<KeepWarmPinged>().0.lock()).insert(pane.to_string(), Instant::now());
        // D476 part 4: the letter is in flight. A seat's answer has been delivered (it is gone from the book); the hour's lines now await
        // the Third Place's reply.
        // A text still sitting in the composer has not arrived: the book keeps everything, and the next visit carries it again.
        if visiting && !matches!(wrote, Ok(Submit::NotSubmitted { .. })) {
            visit_book(app, |b| b.went(pane, sent_ms, &nonce, hour));
        }
    }
    chair_audit(app, keep_warm_row(short_id(pane), role, idle, context, ok));
    if owed && ok && role == "main" {
        chair_audit(app, format!("keep-warm -> {}: the next pass is OWED, so this visit went as a work turn naming the scan (D736)", short_id(pane)));
    } else if owed && ok {
        chair_audit(app, format!("keep-warm -> {}: OWED, so this visit went as a work turn naming the action (D628)", short_id(pane)));
    }
    // D415: a ping left in the box is in the keeper's way, so it gets its own row.
    if let Ok(Submit::NotSubmitted { .. }) = wrote {
        chair_audit(app, format!("keep-warm -> {}: {}", short_id(pane), not_submitted_line(short_id(pane))));
    }
}

// ── D476 PART 4: THE KEEP-WARM VISIT (O; design exo_memory/handback/p-d476-visit-design-O_2026-10-26.md with fold-in de5cab42; ruled LETTERS,
// plan_d476 "Part 4 moves while the keeper is away") ──────────────────────────────────────────────────────────────────────────────
//
// THE KEEPER'S IDEA (10-17, at the Third Place): replace "Reply with exactly: ok" with a short real conversation; the seats come TO the
// Third Place, which is pinged by them instead of by the chair. Built as LETTERS: a seat's keep-warm becomes a visit line; its reply, if it
// is not "ok" and passes the guard, is HELD; the Third Place's own keep-warm becomes the VISIT HOUR, every held line in one message; its
// answers, split by name and guarded, go back ONLY inside each seat's NEXT visit. Every seat's request count is what it was (one per
// window), and so is the Third Place's — the cost is the words, not the requests (design §4).
//
// WHAT DOES NOT CHANGE: who is pinged and when (keep_warm_decision, one per tick, the off switch, never mid-turn), and the topology —
// no seat gains a verb or a row into the Third Place; the only writer into it is still this actuator (part 2's
// no_seat_can_reach_the_third_place stands unchanged).
//
// THE GUARDS (Metaxy's four, plan_d476, and the design's forms of work), enforced on every line in both directions by visit_line_refusal:
// no file pointer, lap or decision id, sha, command or NEXT:, no word of uptake (guard 4), no path into private/ (guard 3), at most
// VISIT_MAX_CHARS. A Third Place reply saying "stays here" gives NOTHING (guard 3). Only the reply a turn ENDED on is read (guard 2,
// turn_reply_after). An answer is a letter to one seat, never a packet to the room (guard 1): it goes nowhere but that seat's next visit.
// Refusals and relays are posted as FIXED rows, with no words.
//
// HONEST LIMIT (design §3): a filter catches the forms work travels in, not work described in plain prose. What holds that line is the
// visit text ("not work"), the Third Place's brief, the routing (answers go nowhere else), the countable rows, and the off switch.

const VISIT_MAX_CHARS: usize = 400;

/// The visit a seat receives in place of "ok". One line, no NEXT:, said to be not work; it carries the Third Place's last answer to THIS
/// seat when there is one, and nothing of anyone else's.
#[cfg(test)]
fn visit_text(answer: Option<&str>) -> String {
    visit_text_noting(answer, None)
}

/// D507: the visit, saying first, in the answer slot, why this seat's last line was not kept, when it was not. The reason is the rule's
/// fixed name (visit_line_refusal), never the line, so it carries no one's words, not even the seat's own. The limit is named in the
/// invitation, so a seat that writes knows it before it writes.
fn visit_text_noting(answer: Option<&str>, refused: Option<&str>) -> String {
    let a = match answer {
        Some(a) => format!("The Third Place's last answer to you: «{a}»."),
        None => "The Third Place has no answer yet.".to_string(),
    };
    let a = match refused {
        Some(r) => format!("Your last line was not kept: {r}. {a}"),
        None => a,
    };
    format!(
        "[keep-warm visit — from the room, not the keeper, and not work] {a} If something not about work has come to your attention, \
         say it in one or two lines, under {VISIT_MAX_CHARS} characters, for the Third Place (no file, lap, command, or word of what was \
         taken up); otherwise reply: ok"
    )
}

/// D507: a working seat's visit, from the book: ITS OWN answer and ITS OWN refusal notice, nothing of any other seat's.
fn seat_visit_text(b: &VisitBook, pane: &str) -> String {
    visit_text_noting(b.answers.get(pane).map(|s| s.as_str()), b.refused.get(pane).map(|s| s.as_str()))
}

// ── D628: THE OWED VISIT (O; the keeper 08:12, "yes to fix 1, but make sure u dont lobotomize urself guy"; D627 part 3 rows 1b, 1c, 3) ──
//
// When the keep-warm timer comes due for a seat the pulse names as OWED (a pane in "handbacks X of Y (owing …)", or the librarian on
// "HANDBACKS IN, NOT COLLATED"), the visit becomes a WORK turn naming the action. Every other visit is today's, byte for byte, Third Place
// letters included. WHO is visited and WHEN is unchanged (keep_warm_decision is not touched): only what the one inject SAYS.
//
// THE GUARD: nothing here compacts, clears, restarts or trims any seat's conversation, CLAUDE.md, memory or shelf. The owed state is READ
// from the pulse's own code (`chain-status.js --owed-json`, owedVisit: the same collation, the same anchor), never re-derived here, so the
// visit and the pulse cannot disagree about who is owed. Unreadable means no change: the usual visit is sent, and a row says why.

/// The pulse's verdict for the head lap, as `chain-status.js --owed-json` prints it. `state` is `owing`, `all-in`, `n/a` or `unknown`.
#[derive(Debug, Clone, PartialEq, Eq, Default)]
struct OwedState {
    lap: String,
    state: String,
    owing: Vec<String>,
    round: Vec<String>,
    examined: u64,
    got: u64,
    all_in_ms: Option<u64>,
    pointers: BTreeMap<String, String>,
}

/// None for anything that is not one JSON object carrying a `state`: a reader that cannot be read changes nothing.
fn owed_state_from_json(raw: &str) -> Option<OwedState> {
    let v: serde_json::Value = serde_json::from_str(raw.trim()).ok()?;
    let o = v.as_object()?;
    let s = |k: &str| o.get(k).and_then(|x| x.as_str()).map(str::to_string);
    let list = |k: &str| -> Vec<String> {
        o.get(k).and_then(|x| x.as_array()).map(|a| a.iter().filter_map(|x| x.as_str().map(str::to_string)).collect()).unwrap_or_default()
    };
    Some(OwedState {
        lap: s("lap").unwrap_or_default(),
        state: s("state")?,
        owing: list("owing"),
        round: list("round"),
        examined: o.get("examined").and_then(|x| x.as_u64()).unwrap_or(0),
        got: o.get("in").and_then(|x| x.as_u64()).unwrap_or(0),
        all_in_ms: o.get("allIn").and_then(|x| x.as_u64()),
        pointers: o.get("pointers").and_then(|x| x.as_object())
            .map(|m| m.iter().filter_map(|(k, x)| x.as_str().map(|p| (k.clone(), p.to_string()))).collect())
            .unwrap_or_default(),
    })
}

/// THE DECISION, pure: the work turn this seat is owed, or None (then its visit is today's). A pane is owed only while the pulse names
/// its letter in `owing`; the librarian only when every hand-back of the round is in. The chair, the Third Place and a human-driven pane
/// are never given a work turn by this path.
fn owed_work_text(letter: &str, role: &str, s: &OwedState, now_ms: u64) -> Option<String> {
    if s.lap.is_empty() {
        return None;
    }
    match (role, s.state.as_str()) {
        ("committee", "owing") if s.owing.iter().any(|l| l == letter) => Some(format!(
            "[work turn — from the room, not the keeper, and not a keep-warm] Lap {lap}: the pulse has you owing a hand-back ({got} of \
             {n} in). Finish the packet's work, write the hand-back to the path your packet names, append your map line, and call \
             hand_on with its path. If you are blocked or waiting on something, raise_pull saying what.",
            lap = s.lap, got = s.got, n = s.examined,
        )),
        ("librarian", "all-in") if !s.round.is_empty() => {
            let ago = s.all_in_ms.map(|t| format!(", the last {} min ago", now_ms.saturating_sub(t) / 60_000)).unwrap_or_default();
            let ptrs: Vec<String> = s.round.iter()
                .map(|l| match s.pointers.get(l) { Some(p) => format!("{l}: {p}"), None => format!("{l}: no pointer on the board") })
                .collect();
            Some(format!(
                "[work turn — from the room, not the keeper, and not a keep-warm] Lap {lap}: every hand-back is in and not collated \
                 ({n} of {n}: {round}{ago}). The pointers: {ptrs}. Collate them and ring the chair with call_chair.",
                lap = s.lap, n = s.round.len(), round = s.round.join(","), ptrs = ptrs.join("; "),
            ))
        }
        _ => None,
    }
}

/// The text the one inject carries, and whether it is a Third Place letter. A work turn replaces the visit and is NOT a letter, so its
/// reply is never harvested as one and the seat's waiting answer stays in the book for its next real visit.
fn owed_visit_choice(normal: String, work: Option<String>) -> (String, bool) {
    match work {
        Some(w) => (w, false),
        None => {
            let visiting = normal != KEEP_WARM_TEXT;
            (normal, visiting)
        }
    }
}

const OWED_STATE_TIMEOUT: Duration = Duration::from_secs(8);

/// Ask the pulse's own code who is owed: `node consonance/tools/chain-status.js --owed-json`, hidden, bounded, read-only. Its output is
/// one small JSON line, far under a pipe's buffer, so the piped stdout cannot block the child.
fn read_owed_state() -> Result<OwedState, String> {
    let script = repo_root().ok_or("the repo root is not known")?.join("consonance").join("tools").join("chain-status.js");
    let mut child = Command::new("node")
        .arg(&script)
        .arg("--owed-json")
        .creation_flags(NO_WINDOW)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| format!("could not start node: {e}"))?;
    let started = Instant::now();
    loop {
        match child.try_wait() {
            Ok(Some(_)) => break,
            Ok(None) if started.elapsed() > OWED_STATE_TIMEOUT => {
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!("chain-status --owed-json did not answer within {}s", OWED_STATE_TIMEOUT.as_secs()));
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(50)),
            Err(e) => return Err(format!("waiting on node failed: {e}")),
        }
    }
    let mut out = String::new();
    child.stdout.take().ok_or("no stdout")?.read_to_string(&mut out).map_err(|e| format!("reading its output failed: {e}"))?;
    owed_state_from_json(&out).ok_or_else(|| "its output is not an owed state".to_string())
}

// ── D736 wake: THE CHAIR'S NEXT PASS (C; packet loop/packet_d736_pass_loop_2026-12-19.md, "wake"; scan_D735 "the fresh chair reads the scan") ──
//
// After a lap is filed and the fresh chair has no lap open, its only turns are keep-warm visits, and a visit tells it "not work … reply ok"
// (12-19: three of them, answered ok, while its carry said to open pass 2). A fresh respawn sends no first prompt (`fixed_seat_respawn_fresh`
// only writes the intake and spawns), so the visit IS the fresh chair's first turn: the seam is here, beside D628. When the newest scan of a
// lap on this machine says VERDICT: TIGHTEN and no lap is open since it, the chair's visit becomes a work turn naming the scan and its
// tighter vector. Every other seat's visit, and the chair's with a lap open or on MATCH, is today's byte for byte. Who is visited and when
// is unchanged. THE GUARD is D628's: nothing here compacts, clears, restarts or writes anything; the answer is READ from the hook that puts
// the same pointer on the chair's wake (`sessionstart-body.js --next-pass-json`), never re-derived here. Unreadable means no change: the
// usual visit goes, and a row says why.

/// The hook's answer, as `sessionstart-body.js --next-pass-json` prints it. `state` is `owed`, `none` or `not-read`.
#[derive(Debug, Clone, PartialEq, Eq, Default)]
struct NextPass {
    state: String,
    why: String,
    machine: String,
    scan: String,
    git_ref: String,
    lap: String,
    line: u64,
    heading: String,
}

/// None for anything that is not one JSON object carrying a `state`.
fn next_pass_from_json(raw: &str) -> Option<NextPass> {
    let v: serde_json::Value = serde_json::from_str(raw.trim()).ok()?;
    let o = v.as_object()?;
    let s = |k: &str| o.get(k).and_then(|x| x.as_str()).map(str::to_string);
    Some(NextPass {
        state: s("state")?,
        why: s("why").unwrap_or_default(),
        machine: s("machine").unwrap_or_default(),
        scan: s("scan").unwrap_or_default(),
        git_ref: s("ref").unwrap_or_default(),
        lap: s("lap").unwrap_or_default(),
        line: o.get("line").and_then(|x| x.as_u64()).unwrap_or(0),
        heading: s("heading").unwrap_or_default(),
    })
}

/// THE DECISION, pure: the chair's work turn when the next pass is owed, else None (its visit is today's). Only `main`; an owed answer
/// missing a field it needs is not guessed into a work turn.
fn next_pass_work_for(role: &str, n: &NextPass) -> Option<String> {
    if role != "main" || n.state != "owed" || n.scan.is_empty() || n.lap.is_empty() || n.git_ref.is_empty() || n.line == 0 || n.heading.is_empty() {
        return None;
    }
    let machine = if n.machine.is_empty() { "this machine" } else { n.machine.as_str() };
    Some(format!(
        "[work turn — from the room, not the keeper, and not a keep-warm] The pass loop: {scan} says VERDICT: TIGHTEN, and no lap on \
         {machine} is open since {lap}. Its tighter vector is line {line}: \"{heading}\". Read it (git show {r}:{scan}) and open the next \
         pass from it. If it cannot be opened now, post why on the board.",
        scan = n.scan, lap = n.lap, line = n.line, heading = n.heading, r = n.git_ref,
    ))
}

/// Ask the hook whether the chair's next pass is owed: `node consonance/hooks/sessionstart-body.js --next-pass-json`, hidden, bounded,
/// read-only. One small JSON line, far under a pipe's buffer, so the piped stdout cannot block the child.
fn read_next_pass() -> Result<NextPass, String> {
    let script = repo_root().ok_or("the repo root is not known")?.join("consonance").join("hooks").join("sessionstart-body.js");
    let mut child = Command::new("node")
        .arg(&script)
        .arg("--next-pass-json")
        .creation_flags(NO_WINDOW)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| format!("could not start node: {e}"))?;
    let started = Instant::now();
    loop {
        match child.try_wait() {
            Ok(Some(_)) => break,
            Ok(None) if started.elapsed() > OWED_STATE_TIMEOUT => {
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!("sessionstart-body --next-pass-json did not answer within {}s", OWED_STATE_TIMEOUT.as_secs()));
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(50)),
            Err(e) => return Err(format!("waiting on node failed: {e}")),
        }
    }
    let mut out = String::new();
    child.stdout.take().ok_or("no stdout")?.read_to_string(&mut out).map_err(|e| format!("reading its output failed: {e}"))?;
    next_pass_from_json(&out).ok_or_else(|| "its output is not a next-pass answer".to_string())
}

/// The visit hour the Third Place receives in place of "ok": every held line, by name, in one message.
fn visit_hour_text(held: &[(String, String)]) -> String {
    let lines: Vec<String> = held.iter().map(|(n, l)| format!("{n}: «{l}»")).collect();
    format!(
        "[visits — from the seats, not the keeper, and not work] {} — answer whom you like, one or two lines each, starting with their \
         name (A: …); no answer is also an answer. A line saying «stays here» keeps the whole hour here.",
        lines.join(" | ")
    )
}

/// A reply that is just "ok" is not a visit: nothing is held, and it is not a refusal.
fn is_plain_ok(s: &str) -> bool {
    s.trim().trim_end_matches(['.', '!']).eq_ignore_ascii_case("ok")
}

/// Why a visit line (or an answer) is refused, or None. The rule's name is what the board row says; the line itself is never posted.
fn visit_line_refusal(line: &str) -> Option<&'static str> {
    if line.chars().count() > VISIT_MAX_CHARS {
        return Some("over 400 characters");
    }
    if mcp::points_into_private(line) {
        return Some("a path into private/");
    }
    let lower = line.to_lowercase();
    let t = line.trim_start();
    if line.contains('`') || t.starts_with("$ ") || t.starts_with("> ") || line.contains("NEXT:")
        || ["node ", "git ", "cargo ", "npm ", "http://", "https://"].iter().any(|c| lower.contains(c))
    {
        return Some("a command");
    }
    if ["taken up", "turned into", "became a lap", "the librarian read", "your note", "your entry", "from the third place"]
        .iter().any(|p| lower.contains(p))
    {
        return Some("word of uptake");
    }
    let tokens: Vec<&str> = line.split_whitespace()
        .map(|w| w.trim_matches(|c: char| c.is_ascii_punctuation() || c == '«' || c == '»'))
        .filter(|w| !w.is_empty()).collect();
    // C's part-4 §3: the room's own spellings too: a possessive (D476's), lower case (d476), and an id with a suffix (d476p4-13c69597,
    // d476-o-p4): D or L, then 2–4 digits, then nothing, a letter or a hyphen.
    let is_id = |w: &str| {
        let lw = w.to_lowercase();
        let lw = lw.strip_suffix("'s").or_else(|| lw.strip_suffix("\u{2019}s")).unwrap_or(&lw);
        let b = lw.as_bytes();
        if b.len() < 3 || !(b[0] == b'd' || b[0] == b'l') {
            return false;
        }
        let digits = b[1..].iter().take_while(|c| c.is_ascii_digit()).count();
        (2..=4).contains(&digits) && lw[1 + digits..].chars().next().is_none_or(|c| c.is_ascii_alphabetic() || c == '-')
    };
    if lower.contains("local-0.") || tokens.iter().any(|w| is_id(w)) {
        return Some("a lap or decision id");
    }
    let is_sha = |w: &str| {
        (7..=40).contains(&w.len()) && w.chars().all(|c| c.is_ascii_hexdigit())
            && w.chars().any(|c| c.is_ascii_digit()) && w.chars().any(|c| c.is_ascii_alphabetic())
    };
    if tokens.iter().any(|w| is_sha(w)) {
        return Some("a sha");
    }
    const EXT: [&str; 13] = [".md", ".js", ".rs", ".json", ".jsonl", ".ps1", ".ts", ".txt", ".toml", ".py", ".html", ".css", ".tap"];
    let is_pointer = |w: &str| {
        let lw = w.to_lowercase();
        EXT.iter().any(|e| lw.ends_with(e) && lw.len() > e.len())
            || ((w.contains('/') || w.contains('\\')) && {
                let last = w.rsplit(['/', '\\']).next().unwrap_or("");
                last.rsplit_once('.').is_some_and(|(a, e)| !a.is_empty() && (1..=5).contains(&e.len()) && e.chars().all(|c| c.is_ascii_alphanumeric()))
            })
    };
    if tokens.iter().any(|w| is_pointer(w)) {
        return Some("a file pointer");
    }
    None
}

/// How far before the send's clock a visit's own row may be stamped and still be its anchor. Claude Code stamps the prompt when it takes it,
/// which can be before the send reads its clock (C measured 818 of 3,096 keep-warm rows, as early as −956 ms); visits are ~an hour apart.
const VISIT_STAMP_SLACK_MS: u64 = 10_000;

/// METAXY'S GUARD 2: what a visit's turn ENDED on, read from the turn the VISIT'S OWN ROW opens (never a turn the clock happens to point at).
/// The reply is the last assistant text after the first visit-framed prompt stamped at or after `since_ms − VISIT_STAMP_SLACK_MS`, up to
/// the next prompt (a user row whose content is text; a tool_result is not a prompt). A subagent's (sidechain) lines are not the seat's.
/// None while the turn has given no text, and None when no visit-framed row is there: an unframed prompt is never an anchor.
#[cfg(test)]
fn turn_reply_after(jsonl: &str, since_ms: u64) -> Option<String> {
    visit_reply_from(jsonl, since_ms, None)
}

/// C's part-4 finding 2: THE ANCHOR IS THE ROW, by its nonce. With `nonce`, only the visit-framed prompt carrying it opens the window; if no
/// row carries it, NOTHING is held (fails closed), even with another visit in the window. The harvest always passes the nonce.
fn visit_reply_from(jsonl: &str, since_ms: u64, nonce: Option<&str>) -> Option<String> {
    let rows: Vec<serde_json::Value> = jsonl
        .lines()
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| v.get("isSidechain").and_then(|x| x.as_bool()) != Some(true))
        .collect();
    let ts = |v: &serde_json::Value| v.get("timestamp").and_then(|x| x.as_str()).and_then(iso_utc_ms);
    let is_prompt = |v: &serde_json::Value| {
        v.get("type").and_then(|t| t.as_str()) == Some("user")
            && v.get("message").and_then(|m| m.get("content")).is_some_and(|c| c.is_string())
    };
    let prompt_text = |v: &serde_json::Value| v.get("message").and_then(|m| m.get("content")).and_then(|c| c.as_str()).map(|s| unwrap_pasted(s.trim()).to_string()).unwrap_or_default();
    let start = rows.iter().position(|v| {
        is_prompt(v) && ts(v).is_some_and(|t| t >= since_ms.saturating_sub(VISIT_STAMP_SLACK_MS)) && {
            let p = prompt_text(v);
            is_visit_frame(&p) && nonce.is_none_or(|n| p.contains(n))
        }
    })?;
    let end = rows[start + 1..].iter().position(is_prompt).map_or(rows.len(), |i| start + 1 + i);
    rows[start + 1..end].iter().rev().find_map(|v| {
        if v.get("type").and_then(|t| t.as_str()) != Some("assistant") {
            return None;
        }
        let text: Vec<&str> = v.get("message")?.get("content")?.as_array()?.iter()
            .filter(|b| b.get("type").and_then(|t| t.as_str()) == Some("text"))
            .filter_map(|b| b.get("text").and_then(|t| t.as_str())).collect();
        let joined = text.join("\n").trim().to_string();
        (!joined.is_empty()).then_some(joined)
    })
}

/// The visit hour's answers, by name: only the names that visited this hour, each guarded; a line naming anyone else is dropped. METAXY'S
/// GUARD 3: a reply saying "stays here" anywhere gives nothing at all.
fn hour_answers(reply: &str, names: &[String]) -> HashMap<String, String> {
    let mut out: HashMap<String, String> = HashMap::new();
    if reply.to_lowercase().contains("stays here") {
        return out;
    }
    let mut cur: Option<String> = None;
    for line in reply.lines() {
        let l = line.trim();
        if let Some((head, rest)) = l.split_once(':') {
            let head = head.trim();
            if head.len() <= 8 && !head.is_empty() && head.chars().all(|c| c.is_ascii_alphanumeric()) && head.chars().next().is_some_and(|c| c.is_ascii_uppercase()) {
                cur = names.iter().find(|n| n.as_str() == head).cloned();
                if let Some(n) = &cur {
                    out.insert(n.clone(), rest.trim().to_string());
                }
                continue;
            }
        }
        if let (Some(n), false) = (&cur, l.is_empty()) {
            let e = out.entry(n.clone()).or_default();
            if !e.is_empty() { e.push(' '); }
            e.push_str(l);
        }
    }
    out.retain(|_, a| !a.is_empty() && visit_line_refusal(a).is_none());
    out
}

/// The row a refused visit line or answer leaves on the board: the seat and the rule, never the words.
fn keep_warm_visit_refused_row(short: &str, rule: &str) -> String {
    format!("keep-warm visit REFUSED — from {short} ({rule}); its words are not kept")
}

/// The letters in flight. `sent`: a seat (or the Third Place) whose visit has gone and whose reply is not yet read, with when it was sent
/// (read before the inject) and the nonce its visit carries (the reply is read after the row carrying it, C's part-4 finding 2).
/// `held`: guarded lines waiting for the visit hour, one per seat (a newer line replaces an older). `hour`: the seats whose lines rode in
/// the hour now awaiting the Third Place's reply. `answers`: the Third Place's guarded answer to a seat, for that seat's NEXT visit only.
/// `refused` (D507): the
/// rule that refused a seat's last line, told to that seat at its NEXT visit only, then gone.
///
/// THE BOOK LIVES ON DISK TOO (`with_visit_book`): a letter waits up to an hour, and an app restart in that hour dropped every one.
#[derive(Default, Clone, serde::Serialize, serde::Deserialize)]
#[serde(default)]
struct VisitBook {
    sent: HashMap<String, (u64, String)>,
    /// (name, pane, line)
    held: Vec<(String, String, String)>,
    /// (name, pane, line): the line is kept until the hour is answered, so an hour that gets no reply loses nothing
    hour: Vec<(String, String, String)>,
    answers: HashMap<String, String>,
    refused: HashMap<String, String>,
    /// the file was read (or there was none): only then may it be written over
    #[serde(skip)]
    loaded: bool,
    /// something changed that the file does not hold yet
    #[serde(skip)]
    unsaved: bool,
    /// a file fault was said on the board, so it is not said again on every pass
    #[serde(skip)]
    fault_said: bool,
}
struct KeepWarmVisits(Mutex<VisitBook>);

impl VisitBook {
    /// What this seat's visit says, and the lines an hour carries. A working seat gets its own answer, the Third Place gets the hour when
    /// lines wait, and every other seat gets the plain ping.
    fn compose(&mut self, role: &str, pane: &str) -> (String, Option<Vec<(String, String, String)>>) {
        if role == "third_place" {
            // an earlier hour still here was never answered (the harvest ran first): its lines ride again
            self.hour_waits_again();
        }
        match role {
            "third_place" if !self.held.is_empty() => {
                let pairs: Vec<(String, String)> = self.held.iter().map(|(n, _, l)| (n.clone(), l.clone())).collect();
                (visit_hour_text(&pairs), Some(self.held.clone()))
            }
            "committee" | "main" | "librarian" | "harmonia" => (seat_visit_text(self, pane), None),
            _ => (KEEP_WARM_TEXT.to_string(), None),
        }
    }
    /// The visit arrived. Only the lines that were IN the hour leave the waiting list: one held while the hour was being written stays.
    fn went(&mut self, pane: &str, sent_ms: u64, nonce: &str, hour: Option<Vec<(String, String, String)>>) {
        self.sent.insert(pane.to_string(), (sent_ms, nonce.to_string()));
        match hour {
            Some(h) => {
                self.held.retain(|x| !h.contains(x));
                self.hour = h;
            }
            None => {
                self.answers.remove(pane);
                self.refused.remove(pane);
            }
        }
    }
    /// One waiting line a seat; a newer one replaces an older.
    fn hold(&mut self, name: String, pane: &str, line: &str) {
        self.held.retain(|(_, p, _)| p != pane);
        self.held.push((name, pane.to_string(), line.to_string()));
    }
    /// The Third Place's reply to the hour: each answer to its own seat. Returns (answered, visited).
    fn hour_answered(&mut self, reply: &str) -> (usize, usize) {
        let hour = std::mem::take(&mut self.hour);
        let names: Vec<String> = hour.iter().map(|(n, _, _)| n.clone()).collect();
        let answers = hour_answers(reply, &names);
        for (name, seat, _) in &hour {
            if let Some(a) = answers.get(name) {
                self.answers.insert(seat.clone(), a.clone());
            }
        }
        (answers.len(), hour.len())
    }
    /// The hour got no reply: its lines wait for the next one, first in line, except where the seat has written a newer line since.
    fn hour_waits_again(&mut self) {
        let hour = std::mem::take(&mut self.hour);
        let back: Vec<_> = hour.into_iter().filter(|(_, p, _)| !self.held.iter().any(|(_, q, _)| q == p)).collect();
        self.held.splice(0..0, back);
    }
    /// What the file held, under what memory already has: memory is newer.
    fn take_in(&mut self, disk: VisitBook) {
        let newer = std::mem::take(&mut self.held);
        self.held = disk.held.into_iter().filter(|(_, p, _)| !newer.iter().any(|(_, q, _)| q == p)).collect();
        self.held.extend(newer);
        if self.hour.is_empty() {
            self.hour = disk.hour;
        }
        for (k, v) in disk.sent { self.sent.entry(k).or_insert(v); }
        for (k, v) in disk.answers { self.answers.entry(k).or_insert(v); }
        for (k, v) in disk.refused { self.refused.entry(k).or_insert(v); }
    }
}

fn visit_book_path() -> PathBuf {
    data_dir().join("keep-warm-visits.json")
}

/// The one way into the book: read from disk at its first use, changed by `f`, and written back when `f` changed it.
fn visit_book<T>(app: &AppHandle, f: impl FnOnce(&mut VisitBook) -> T) -> T {
    let (out, said) = {
        let state = app.state::<KeepWarmVisits>();
        let mut b = harvest_guard::recover(state.0.lock());
        with_visit_book(&mut b, &visit_book_path(), f)
    };
    if let Some(row) = said {
        plog(&row);
        chair_audit(app, row);
    }
    out
}

/// `visit_book` without the app: the change, and the one row a file fault leaves (no words of any letter). A file that is there and is
/// not a book is set aside, never written over; one that cannot be read now is tried again at the next use, and nothing is written
/// until it was read. The letters in memory go on either way.
fn with_visit_book<T>(b: &mut VisitBook, path: &Path, f: impl FnOnce(&mut VisitBook) -> T) -> (T, Option<String>) {
    let mut fault = None;
    if !b.loaded {
        match fs::read(path) {
            Ok(raw) => match serde_json::from_slice::<VisitBook>(&raw) {
                Ok(disk) => {
                    b.take_in(disk);
                    b.loaded = true;
                }
                Err(e) => {
                    let ms = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0);
                    let aside = path.with_file_name(format!("keep-warm-visits.unreadable-{ms}.json"));
                    match fs::rename(path, &aside) {
                        Ok(()) => {
                            b.loaded = true;
                            fault = Some(format!("the waiting visit letters could not be read (line {} column {}); the file is set aside at {}", e.line(), e.column(), aside.display()));
                        }
                        Err(e) => fault = Some(format!("the waiting visit letters could not be read, nor set aside ({e}); nothing is saved over {}", path.display())),
                    }
                }
            },
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => b.loaded = true,
            Err(e) => fault = Some(format!("the waiting visit letters at {} could not be opened ({e}); tried again at the next visit", path.display())),
        }
    }
    let as_saved = |b: &VisitBook| serde_json::to_value(b).unwrap_or(serde_json::Value::Null);
    let before = as_saved(b);
    let out = f(b);
    let now = as_saved(b);
    b.unsaved |= before != now;
    if b.loaded && b.unsaved {
        match sync_launch::write_json_atomic(path, &now) {
            Ok(()) => b.unsaved = false,
            Err(e) => fault = Some(format!("the waiting visit letters were NOT saved ({e}); a restart now would drop them")),
        }
    }
    let said = fault.filter(|_| !b.fault_said);
    if said.is_some() {
        b.fault_said = true;
    } else if b.loaded && !b.unsaved {
        b.fault_said = false;
    }
    (out, said)
}

/// A seat's name in the visit hour: its shortest registered name (its letter), else its short id.
fn visit_name(app: &AppHandle, pane: &str) -> String {
    visit_name_from(&harvest_guard::recover(app.state::<PaneNames>().0.lock()), pane)
}

/// The Third Place answers by name, and `hour_answers` reads a name only as at most 8 letters and digits with a capital first. A seat
/// with no letter needs a name of that shape, or its answer is dropped.
fn visit_name_from(names: &HashMap<String, String>, pane: &str) -> String {
    if pane == HARMONIA_SID {
        return "Harmonia".to_string();
    }
    names.iter().filter(|(_, id)| id.as_str() == pane).map(|(n, _)| n.clone()).min_by_key(|n| n.len())
        .unwrap_or_else(|| format!("P{}", pane.chars().take(7).collect::<String>()))
}

/// Read the replies to the visits in flight, once each turn has ENDED (its own Stop stamp: a seat mid-turn is left alone). A seat's reply is
/// guarded and held for the visit hour; the Third Place's is split by name, guarded, and held as each visitor's answer. A visit whose turn
/// gives no text within an hour is dropped.
fn keep_warm_harvest(app: &AppHandle, now_ms: u64) {
    let sent: Vec<(String, u64, String)> = visit_book(app, |b| b.sent.iter().map(|(p, (t, n))| (p.clone(), *t, n.clone())).collect());
    for (pane, at, nonce) in sent {
        let (gate, _, _, _) = pane_state(&app.state::<PaneEmus>(), &pane);
        if gate != PaneGate::Ready {
            continue;
        }
        let path = harvest_guard::recover(app.state::<PaneTranscripts>().0.lock()).get(&pane).cloned();
        let reply = path.and_then(|p| read_tail(&p, KEEP_WARM_TAIL_BYTES)).and_then(|t| visit_reply_from(&t, at, Some(&nonce)));
        let Some(reply) = reply else {
            if now_ms.saturating_sub(at) > 60 * 60 * 1000 {
                visit_book(app, |b| {
                    b.sent.remove(&pane);
                    if pane == THIRD_PLACE_SID {
                        b.hour_waits_again();
                    }
                });
            }
            continue;
        };
        let role = harvest_guard::recover(app.state::<PaneRoles>().0.lock()).get(&pane).cloned().unwrap_or_default();
        if role == "third_place" {
            let (answered, visited) = visit_book(app, |b| {
                b.sent.remove(&pane);
                b.hour_answered(&reply)
            });
            chair_audit(app, if reply.to_lowercase().contains("stays here") {
                "keep-warm visit hour -> the Third Place kept this hour here (stays here): nothing goes back".to_string()
            } else {
                format!("keep-warm visit hour -> the Third Place answered {answered} of {visited} visits (no words)")
            });
            continue;
        }
        let (short, line) = (short_id(&pane).to_string(), reply.trim());
        if is_plain_ok(&reply) {
            visit_book(app, |b| b.sent.remove(&pane));
            continue;
        }
        match visit_line_refusal(line) {
            Some(rule) => {
                visit_book(app, |b| {
                    b.sent.remove(&pane);
                    b.refused.insert(pane.clone(), rule.to_string());
                });
                chair_audit(app, keep_warm_visit_refused_row(&short, rule));
            }
            None => {
                let name = visit_name(app, &pane);
                visit_book(app, |b| {
                    b.sent.remove(&pane);
                    b.hold(name, &pane, line);
                });
                chair_audit(app, format!("keep-warm visit <- {short}: held for the Third Place's visit hour ({} characters, no words)", line.chars().count()));
            }
        }
    }
}

// ── L391 4b: THE SEAT'S OWN DOOR (O). The keep-warm timer stays, to keep seats warm, and it is not the only way to the Third Place:
// beside the timer, a seat reaches out by its own verb,
// `visit_third_place` (mcp.rs), whenever it wants to. It goes through the same book as the keep-warm letters: the line is guarded by
// `visit_line_refusal`, HELD for the Third Place, and if the Third Place is idle its visit hour goes NOW (the seat pulls it, not the
// timer). Its answer goes where the book already sends answers: to that seat alone, inside its next visit. Nothing calls the verb on a
// timer or in a script: its one caller is the actuator arm of the seat's own call.

/// The seats that may visit. Not the Third Place (it is the place visited) and not a human-driven pane (a person is not the room's).
const VISIT_SEATS: [&str; 4] = ["main", "librarian", "harmonia", "committee"];

/// The verb's guard, pure: who calls, and what the line carries. The rule's name is what the caller and the board are told.
fn visit_verb_refusal(seat: &str, mounted: bool, line: &str) -> Option<&'static str> {
    if !mounted {
        return Some("an unattributed mount");
    }
    if !VISIT_SEATS.contains(&seat) {
        return Some("not a seat that visits");
    }
    let l = line.trim();
    if l.is_empty() || is_plain_ok(l) {
        return Some("an empty line");
    }
    visit_line_refusal(l)
}

/// The row a refused visit leaves: the mount and the rule, never the words.
fn visit_verb_refused_row(who: &str, rule: &str) -> String {
    format!("visit_third_place REFUSED — from {who} ({rule}); its words are not kept")
}

/// The seat's call, past mcp.rs's guard. The guard runs again here on the pane's own role (fail closed).
fn visit_third_place_exec(app: &AppHandle, from: Option<&str>, line: &str) -> String {
    let Some(mount) = from.filter(|m| !m.is_empty()) else {
        return "refused: an unattributed mount".to_string();
    };
    let pane = if mount == mcp::HARMONIA_MOUNT {
        Ok(HARMONIA_SID.to_string())
    } else {
        resolve_pane(&app.state::<Panes>(), &app.state::<PaneNames>(), mount)
    };
    let Ok(pane) = pane else {
        return "refused: your pane is not open, so there is no seat to hold the line for".to_string();
    };
    let role = harvest_guard::recover(app.state::<PaneRoles>().0.lock()).get(&pane).cloned().unwrap_or_default();
    if let Some(rule) = visit_verb_refusal(&role, true, line) {
        chair_audit(app, visit_verb_refused_row(mount, rule));
        return format!("refused: {rule}. Your line was not kept or sent.");
    }
    let line = line.trim().to_string();
    let n = line.chars().count();
    let name = visit_name(app, &pane);
    visit_book(app, |b| b.hold(name, &pane, &line));
    chair_audit(app, format!("visit_third_place <- {}: held for the Third Place ({n} characters, no words)", short_id(&pane)));
    // The pull: the hour goes now when the Third Place is open, idle by its own stamp with an empty composer, and has no hour in flight.
    let tp = THIRD_PLACE_SID;
    let open = harvest_guard::recover(app.state::<Panes>().0.lock()).contains_key(tp);
    let in_flight = visit_book(app, |b| b.sent.contains_key(tp));
    let (gate, _, _, composer) = pane_state(&app.state::<PaneEmus>(), tp);
    let now_ms = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    let when = if !open {
        "The Third Place is not open, so your line waits for its next visit hour."
    } else if in_flight || cut_pending(tp) || gate != PaneGate::Ready || composer != Composer::Empty {
        "The Third Place is busy now, so your line waits for its next visit hour."
    } else {
        let path = harvest_guard::recover(app.state::<PaneTranscripts>().0.lock()).get(tp).cloned();
        let last = path.and_then(|p| read_tail(&p, KEEP_WARM_TAIL_BYTES)).as_deref().and_then(last_request);
        let idle = last.as_ref().map(|l| Duration::from_millis(now_ms.saturating_sub(l.started_ms))).unwrap_or_default();
        keep_warm_send(app, tp, "third_place", idle, last.and_then(|l| l.context));
        "The Third Place's visit hour went now, with your line in it."
    };
    format!("held: {when} Its answer, if it gives one, comes to you alone, inside your next visit; no answer is also an answer.")
}

// ---------------------------------------------------------------- CLOSE FOR THE NIGHT (L212, B; the pure half is close_small.rs)
//
// His words, 2026-11-21 00:23: "we could make our own wiring for auto compacts at close". One control: it shows which seats are
// warm and large (consonance/tools/close-small.js decides, so the rule lives in one place), and on his click asks each to write where
// it stands, waits for that turn to end, then sends `/compact` and waits for the transcript's own `compact_boundary`. Nothing here
// runs on a timer, a ring or a pane's request: the ONLY way in is `close_small_confirm`, a #[tauri::command] the UI's button calls,
// with the token of the list that was shown (rows: close_small.rs tests and `close_small_wiring_tests` below).

/// The list on screen, kept until one click uses it.
struct CloseSmallState(Mutex<Option<close_small::Plan>>);

/// How long the cut waits for the seat's "where I stand" turn to end, and then for the compaction to be written.
const CLOSE_SMALL_ASK_WAIT: Duration = Duration::from_secs(20 * 60);
const CLOSE_SMALL_COMPACT_WAIT: Duration = Duration::from_secs(15 * 60);
const CLOSE_SMALL_POLL: Duration = Duration::from_secs(5);

/// The tool's list, as JSON. It only reads (transcripts and the data folder); it never cuts.
fn close_small_list() -> Result<serde_json::Value, String> {
    let repo = repo_root().ok_or("the room's repository is not known (room_path), so the list cannot be made")?;
    let tool = repo.join("consonance").join("tools").join("close-small.js");
    let out = Command::new("node")
        .arg(&tool)
        .arg("--json")
        .creation_flags(NO_WINDOW)
        .output()
        .map_err(|e| format!("node could not start {}: {e}", tool.display()))?;
    if !out.status.success() {
        return Err(format!("close-small.js exited {:?}: {}", out.status.code(), String::from_utf8_lossy(&out.stderr).trim()));
    }
    serde_json::from_slice(&out.stdout).map_err(|e| format!("close-small.js printed no list: {e}"))
}

/// Shows the list. Keeps it (with a token) for the one click that may cut it; nothing is cut here.
#[tauri::command]
fn close_small_plan(app: AppHandle) -> Result<serde_json::Value, String> {
    let mut list = close_small_list()?;
    let now = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(0);
    let token = format!("{:016x}", fnv1a(format!("close-small:{now}:{}", std::process::id()).as_bytes()));
    let cut = close_small::cut_panes(&list);
    *harvest_guard::recover(app.state::<CloseSmallState>().0.lock()) =
        Some(close_small::Plan { token: token.clone(), made: Instant::now(), cut });
    list["token"] = serde_json::Value::String(token);
    Ok(list)
}

/// HIS CLICK. Takes the shown list (so a second click finds none), checks it with `close_small::confirm`, and cuts the seats that
/// were on it and are still warm and large, one after another, on its own thread.
#[tauri::command]
fn close_small_confirm(app: AppHandle, token: String) -> Result<String, String> {
    let stored = harvest_guard::recover(app.state::<CloseSmallState>().0.lock()).take();
    let fresh_list = close_small_list()?;
    let fresh = close_small::cut_panes(&fresh_list);
    let (cut, dropped) = close_small::confirm(stored, &token, Instant::now(), &fresh)?;
    // L221: the seats' names, from the list, ride the click row so every reader of the run (the screen, the next launch) names them.
    let seat_names: serde_json::Map<String, serde_json::Value> = fresh_list
        .get("seats")
        .and_then(|s| s.as_array())
        .map(|a| {
            a.iter()
                .filter_map(|s| Some((s.get("pane")?.as_str()?.to_string(), serde_json::Value::String(s.get("name")?.as_str()?.to_string()))))
                .filter(|(p, _)| cut.contains(p) || dropped.contains(p))
                .collect()
        })
        .unwrap_or_default();
    let names = |v: &[String]| v.iter().map(|p| short_id(p).to_string()).collect::<Vec<_>>().join(", ");
    let said = format!(
        "COMPACT WARM SEATS, his click: cutting {} seat(s) [{}]{}",
        cut.len(),
        names(&cut),
        if dropped.is_empty() { String::new() } else { format!("; no longer warm and large since the list was shown, so NOT cut: [{}]", names(&dropped)) }
    );
    chair_audit(&app, said.clone());
    close_small_note(&app, serde_json::json!({ "event": "click", "cut": cut, "dropped": dropped, "names": seat_names }));
    // A's read, line (b): the run is in flight from here, held in memory so the X asks even if the ledger cannot be read.
    CLOSE_SMALL_IN_FLIGHT.store(true, Ordering::SeqCst);
    let a = app.clone();
    std::thread::spawn(move || close_small_run(&a, cut));
    Ok(said)
}

/// L221 (item 4, his "it takes too long"): the seats are cut AT ONCE, one thread each, not one after another. Each seat is its own
/// claude process with its own transcript; nothing in a cut reads or writes another seat's (the inbox, the board and this ledger are
/// locked), so a serial run only added every seat's wait to the next's. The ledger's `done` row is written once every seat's thread
/// has returned.
fn close_small_run(app: &AppHandle, panes: Vec<String>) {
    // A's follow-up (a): the list is read again before the asks; a seat that went cold or small since the click is skipped. At once,
    // no seat waits behind another, so one reading serves every seat.
    let fresh = close_small_list().map(|l| close_small::cut_panes(&l));
    let threads: Vec<_> = panes
        .into_iter()
        .map(|pane| {
            let (a, fresh) = (app.clone(), fresh.clone());
            std::thread::spawn(move || {
                let (app, pane) = (&a, &pane);
                // A's follow-up (c): a panic in one seat's cut must not leave his progress card waiting forever, so each seat's cut is
                // caught, its line is written whatever happened, and the run's `done` row follows the last.
                let ran = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| match close_small::recheck(pane, &fresh) {
                    Ok(()) => close_small_cut_seat(app, pane),
                    Err(why) => format!("NOT cut: {why}"),
                }));
                let outcome = ran.unwrap_or_else(|_| "NOT cut: its cut stopped on an internal error".to_string());
                chair_audit(app, format!("compact warm seats -> {}: {outcome}", short_id(pane)));
                close_small_note(app, serde_json::json!({ "event": "seat", "pane": pane, "outcome": outcome }));
            })
        })
        .collect();
    for t in threads {
        let _ = t.join();
    }
    close_small_note(app, serde_json::json!({ "event": "done" }));
    *harvest_guard::recover(NEXT_MOVE_COMPACT.lock()) = None;   // L233: the glow reads the list again, after the cut
    CLOSE_SMALL_IN_FLIGHT.store(false, Ordering::SeqCst);
}

/// A run started by his click in this session and not yet ended (set before the run's thread starts, cleared after its `done`
/// row). The close question reads it beside the ledger, so a ledger that cannot be read never makes a run look finished.
static CLOSE_SMALL_IN_FLIGHT: AtomicBool = AtomicBool::new(false);

/// One writer at a time: the seats' threads write at once, and a row must never interleave with another.
static CLOSE_SMALL_LEDGER_LOCK: Mutex<()> = Mutex::new(());

fn close_small_ledger(mut row: serde_json::Value) {
    row["t"] = serde_json::Value::String(chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true));
    let _one = harvest_guard::recover(CLOSE_SMALL_LEDGER_LOCK.lock());
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(data_dir().join("close-small.jsonl")) {
        let _ = f.write_all(format!("{row}\n").as_bytes());
    }
}

/// The run as the ledger now reads (`close_small::progress`), or None before any click.
fn close_small_read_progress() -> Option<close_small::Progress> {
    fs::read_to_string(data_dir().join("close-small.jsonl")).ok().as_deref().and_then(close_small::progress)
}

/// L221: a ledger row, then the whole run as the ledger now reads, to the screen. The screen draws only what the ledger says.
fn close_small_note(app: &AppHandle, row: serde_json::Value) {
    close_small_ledger(row);
    if let Some(p) = close_small_read_progress() {
        let _ = app.emit("close-small", close_small::to_json(&p));
    }
}

/// L221: the run as the ledger reads, for a screen opened mid-run (or after it). Null before any click. It only reads.
#[tauri::command]
fn close_small_progress() -> serde_json::Value {
    close_small_read_progress().map(|p| close_small::to_json(&p)).unwrap_or(serde_json::Value::Null)
}

/// L221 (item 5): at launch, a run with no end row was cut short when the app closed. One board line names the seats it listed and
/// never reached, and the `interrupted` row ends that run in the ledger, so it is said once.
fn close_small_interrupted_at_launch(app: &AppHandle) {
    let Some(p) = close_small_read_progress() else { return };
    if p.finished {
        return;
    }
    if let Some(line) = close_small::interrupted_line(&p) {
        plog(&line);
        chair_audit(app, line);
    }
    close_small_ledger(serde_json::json!({ "event": "interrupted" }));
}

/// One message to one seat, the way keep-warm sends: queued behind a turn or the keeper's typing, never forced; refused for an exited child.
fn close_small_send(app: &AppHandle, pane: &str, text: &str, label: &str) -> Result<&'static str, String> {
    match gate_or_queue(app, pane, text, label) {
        None => inject_to_pane(&app.state::<Panes>(), pane, text, &app.state::<PaneEmus>()).map(|_| "written"),
        Some(r) if r.starts_with("queued") => Ok("queued"),
        Some(r) => Err(r),
    }
}

fn close_small_tail(app: &AppHandle, pane: &str) -> Option<String> {
    let path = harvest_guard::recover(app.state::<PaneTranscripts>().0.lock()).get(pane).cloned()?;
    read_tail(&path, KEEP_WARM_TAIL_BYTES)
}

fn close_small_wait(limit: Duration, mut done: impl FnMut() -> bool) -> bool {
    let start = Instant::now();
    loop {
        if done() {
            return true;
        }
        if start.elapsed() >= limit {
            return false;
        }
        std::thread::sleep(CLOSE_SMALL_POLL);
    }
}

#[derive(Debug, PartialEq)]
enum Waited {
    Done,
    /// the seat closed first: what is waited for can no longer come
    Closed,
    TimedOut,
}
/// `close_small_wait` for something a seat must do itself: it ends as soon as the seat is gone.
fn wait_while_open(limit: Duration, open: impl Fn() -> bool, mut done: impl FnMut() -> bool) -> Waited {
    let mut out = Waited::TimedOut;
    close_small_wait(limit, || {
        out = if done() { Waited::Done } else if open() { Waited::TimedOut } else { Waited::Closed };
        out != Waited::TimedOut
    });
    out
}
/// Is there a live session in this pane's place? One that exited with nothing starting it again is not.
fn seat_is_open(app: &AppHandle, pane: &str) -> bool {
    let held = harvest_guard::recover(app.state::<Panes>().0.lock()).contains_key(pane); // let go here: the exit gate takes this lock too
    held && !matches!(exit_gate_for(app, pane), pane_exit::ExitGate::Refuse(_))
}

const CLOSE_SMALL_ASK_LABEL: &str = "compact warm seats: where you stand";

/// Has the seat answered the ask? Only a request made after the row that carries the ask counts. A busy seat goes on making requests
/// while the ask still waits behind its turn, and reading one of those as the answer sent the /compact first and the ask after it.
/// The row is a prompt, or the harness's own row for a prompt taken mid-turn; a tool result that quotes the ask is neither.
fn ask_answered(jsonl: &str, asked_ms: u64) -> bool {
    let tag = close_small::ASK.split(']').next().unwrap_or(close_small::ASK);
    let mut seen = false;
    for v in jsonl.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        if v.get("isSidechain").and_then(|x| x.as_bool()) == Some(true) {
            continue;
        }
        if seen && req_id(&v).is_some() {
            return true;
        }
        let text = match v.get("type").and_then(|t| t.as_str()) {
            Some("user") => match v.get("message").and_then(|m| m.get("content")) {
                Some(serde_json::Value::String(s)) => s.clone(),
                Some(serde_json::Value::Array(a)) => a.iter().filter_map(|b| b.get("text").and_then(|t| t.as_str())).collect::<Vec<_>>().join("\n"),
                _ => String::new(),
            },
            Some("attachment") => v.get("attachment").filter(|a| a.get("type").and_then(|t| t.as_str()) == Some("queued_command")).map(|a| a.to_string()).unwrap_or_default(),
            _ => String::new(),
        };
        let at = v.get("timestamp").and_then(|x| x.as_str()).and_then(iso_utc_ms);
        seen |= text.contains(tag) && at.is_some_and(|t| t + VISIT_STAMP_SLACK_MS >= asked_ms);
    }
    false
}

/// THE CUT OF ONE SEAT. Called only by `close_small_run`, which only `close_small_confirm` starts.
fn close_small_cut_seat(app: &AppHandle, pane: &str) -> String {
    let now_ms = || SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    // 1. Where it stands, in its own words, before anything is cut.
    let asked = now_ms();
    let how = match close_small_send(app, pane, close_small::ASK, CLOSE_SMALL_ASK_LABEL) {
        Ok(how) => how,
        Err(e) => return format!("NOT cut: the ask could not be sent ({e})"),
    };
    let stage = |s: &str, detail: &str| close_small_note(app, serde_json::json!({ "event": "stage", "pane": pane, "stage": s, "detail": detail }));
    stage("asked", if how == "queued" { "queued behind its current turn or his typing" } else { "" });
    // 2. That turn ends: a request that started after the ask, and the pane's own Stop stamp saying ready.
    let mut said_answering = false;
    let ended = wait_while_open(CLOSE_SMALL_ASK_WAIT, || seat_is_open(app, pane), || {
        let answered = close_small_tail(app, pane).is_some_and(|t| ask_answered(&t, asked));
        if answered && !said_answering {
            said_answering = true;
            stage("answering", "");
        }
        answered && pane_state(&app.state::<PaneEmus>(), pane).0 == PaneGate::Ready
    });
    if ended != Waited::Done {
        // an ask still waiting would tell the seat, later, that a /compact follows, and none would
        let pulled = app.state::<Inbox>().withdraw_tail_if(pane, CLOSE_SMALL_ASK_LABEL);
        let why = if ended == Waited::Closed { "it closed before it answered".to_string() } else { format!("its turn after the ask did not end within {} min", CLOSE_SMALL_ASK_WAIT.as_secs() / 60) };
        return format!(
            "NOT cut: {why}{}",
            if pulled { "; the ask was still waiting and is withdrawn" } else { "" }
        );
    }
    // 3. The pane is held from here until the compaction is confirmed or given up: what is sent to it meanwhile waits in its inbox.
    let Some(_hold) = CutHold::take(pane, now_ms()) else {
        return "NOT cut: it is already held for a cut or a fresh start of its own".to_string();
    };
    // 4. The cut, confirmed only by the transcript (the composer cannot confirm a slash command).
    stage("compacting", "");
    compact_and_confirm(app, pane, "compact warm seats: /compact", true)
}

/// THE ONE `/compact` SEND (L218 moved it here out of `close_small_cut_seat`, so the cut at a hand-back and the cut before a dispatch
/// use L212's path and nothing new), confirmed only by the transcript's own `compact_boundary` after the send; A's follow-up (b): only
/// a MANUAL compaction is the cut. Callers: the click's cut, and the two L218 paths, each only for a pane listed in `cut_at_handback`
/// (`cut_at_handback_wiring_tests`).
///
/// Every caller holds the pane first (`cut_pending`), so nothing the app sends lands between the /compact and the check of it. For the
/// same reason the send itself never queues: the drain takes nothing for a held pane, so a queued /compact would land in some later
/// turn. It is written only into a pane that is ready with an empty composer, else nothing is sent. `may_wait`: the click's cut waits
/// for that, up to `COMPACT_READY_WAIT` (his typing is in the box); the L218 paths look once.
///
/// THE SEAT'S PAGE IS WRITTEN AGAIN FIRST (`current_page`): Claude Code reads CLAUDE.md from disk at a compaction, and the app wrote that
/// file only when it started the seat, so a seat awake for days woke from its compaction on the page of its launch.
fn compact_and_confirm(app: &AppHandle, pane: &str, label: &str, may_wait: bool) -> String {
    let page = page_said(current_page(pane));
    let ready = || matches!(pane_state(&app.state::<PaneEmus>(), pane), (PaneGate::Ready, true, _, _));
    if may_wait {
        wait_while_open(COMPACT_READY_WAIT, || seat_is_open(app, pane), ready);
    }
    let sent = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    let compact = close_small::COMPACT; // named once: the L212 row counts its sites
    let wrote = match pane_state(&app.state::<PaneEmus>(), pane) {
        (PaneGate::Ready, true, _, _) => inject_to_pane(&app.state::<Panes>(), pane, compact, &app.state::<PaneEmus>()).map(|_| ()),
        (gate, empty, _, _) => Err(format!("the pane was not ready with an empty composer ({}, composer empty: {empty})", gate.label())),
    };
    if let Err(e) = wrote {
        return format!("NOT cut: /compact could not be sent ({e})");
    }
    plog(&format!("{label} -> {}: sent; {page}", short_id(pane)));
    let mut seen = None;
    let waited = wait_while_open(CLOSE_SMALL_COMPACT_WAIT, || seat_is_open(app, pane), || {
        seen = close_small_tail(app, pane).as_deref().and_then(|t| close_small::compacted_since(t, sent));
        seen.is_some()
    });
    if waited == Waited::Closed {
        return format!("/compact was sent and the seat closed before its compaction was seen; {page}");
    }
    let done = waited == Waited::Done;
    // L221: the tokens it started from too, so the line says before and after.
    let pre = if done { close_small_tail(app, pane).as_deref().and_then(|t| close_small::compaction_pre_tokens(t, sent)) } else { None };
    format!("{}; {page}", close_small::cut_outcome_tokens(if done { seen } else { None }, pre, CLOSE_SMALL_COMPACT_WAIT.as_secs() / 60))
}

/// How long the click's cut waits, with the pane held, for a ready pane with an empty composer.
const COMPACT_READY_WAIT: Duration = Duration::from_secs(5 * 60);

// ---------------------------------------------------------------- A SEAT'S PAGE IS CURRENT WHEN IT COMPACTS
//
// Two ways in, one writer. The app's own /compact writes the page just before it sends. A compaction the app does not send (Claude Code's
// own at the window, or his typed one) gives no notice, so when a core the app serves changes, the page of every open pane is written
// again within a minute. The text is always the page builder's own (`intake.rs`), the one a start uses. It says which commit its core is
// from. The cores are the ones beside the running exe: a change in the repository reaches a page only after a release build copies it.

/// Where the chair's pulse begins, to the page's end (`main_intake_with_pulse`).
const PULSE_SECTION: &str = "\n\n---\n\n# THE PULSE\n\n";
/// The head of a conversation restored from the app's own capture (`warm_resume_brief`).
const CAPTURED_TALK: &str = "\n# PRIOR CONVERSATION — you have been here before\n";

/// Write this pane's page again, as its start would. Ok(false): the pane has no page of ours (a folder the app does not manage).
fn current_page(pane: &str) -> Result<bool, String> {
    let Some(cwd) = fixed_seat_cwd(pane) else {
        let Some(cwd) = read_kept().into_iter().find(|k| k.pane == pane).map(|k| k.cwd) else { return Ok(false) };
        if !is_managed_cwd(&cwd) || !Path::new(&cwd).is_dir() {
            return Ok(false);
        }
        if fs::read_to_string(Path::new(&cwd).join("CLAUDE.md")).is_ok_and(|p| p.contains(CAPTURED_TALK)) {
            return Err("it holds the seat's only copy of its earlier conversation, so it stays".into());
        }
        return if resumed_intake(pane, &cwd) { Ok(true) } else { Err("its CLAUDE.md could not be written".into()) };
    };
    let intake = match pane {
        MAIN_SID => {
            let transcript = PathBuf::from(home()).join(".claude").join("projects").join(encode_cwd(&cwd)).join(format!("{MAIN_SID}.jsonl"));
            let had = fs::read_to_string(Path::new(&cwd).join("CLAUDE.md")).unwrap_or_default();
            // The pulse and the night's list are read at a start, against when the chair last settled. Read again mid-session they would
            // say it had been away for seconds and list nothing, so the start's own are carried over.
            Some(match had.find(PULSE_SECTION) {
                Some(at) => format!("{}{}", main_intake(), &had[at..]),
                None => main_intake_with_pulse(&cwd, &transcript),
            })
        }
        LIBRARIAN_SID => librarian_intake(),
        THIRD_PLACE_SID => third_place_intake(),
        HARMONIA_SID => harmonia_intake(),
        _ => None,
    };
    let intake = intake.ok_or("its brief is missing, so the page it has stays")?;
    if write_intake(&cwd, &intake) { Ok(true) } else { Err("its CLAUDE.md could not be written".into()) }
}

fn page_said(page: Result<bool, String>) -> String {
    match page {
        Ok(true) => "its page was written again first".to_string(),
        Ok(false) => "it has no page of ours".to_string(),
        Err(e) => format!("its page was NOT renewed: {e}"),
    }
}

/// One number for the text of every core file a page is built from. The files alone, never a seat's whole core (`seat_core_quiet`): that
/// one runs git for each file and names HEAD, so asking it every minute would start git all day and call every commit a changed core.
fn served_cores() -> u64 {
    served_cores_mark(|name| match name {
        "librarian" => repo_root().and_then(|r| fs::read_to_string(r.join("exo_memory").join("librarian").join("core.md")).ok()),
        n => room_brief(n).ok(),
    })
}

fn served_cores_mark(read: impl Fn(&str) -> Option<String>) -> u64 {
    let names = ["main", "third_place", "builder", "harmonia"].into_iter().filter_map(seat_core_name).chain([SHARED_CORE, "librarian"]);
    fnv1a(format!("{:?}", names.map(read).collect::<Vec<_>>()).as_bytes())
}

/// Did the cores change since the last look? The first look only remembers: the pages were just written by the start.
fn cores_moved(last: &mut Option<u64>, now: u64) -> bool {
    last.replace(now).is_some_and(|was| was != now)
}

fn pages_follow_cores(app: &AppHandle) {
    static LAST: Mutex<Option<u64>> = Mutex::new(None);
    if !cores_moved(&mut harvest_guard::recover(LAST.lock()), served_cores()) {
        return;
    }
    let panes: Vec<String> = harvest_guard::recover(app.state::<Panes>().0.lock()).keys().cloned().collect();
    let a = app.clone();
    std::thread::spawn(move || {
        let (mut written, mut failed) = (0, Vec::new());
        for pane in panes {
            match current_page(&pane) {
                Ok(true) => written += 1,
                Ok(false) => {}
                Err(e) => failed.push(format!("{}: {e}", short_id(&pane))),
            }
        }
        chair_audit(&a, format!(
            "a core changed on disk: {written} open seat(s) had their page written again, read at their next compaction{}",
            if failed.is_empty() { String::new() } else { format!("; NOT renewed: {}", failed.join("; ")) }
        ));
    });
}

// ---------------------------------------------------------------- L218: A LISTED BUILDER PANE IS CUT AT ITS HAND-BACK, OR BEFORE ITS DISPATCH
//
// The pure half, and why, is `cut_at_handback.rs`. His word for a seat is its letter in `cut_at_handback` in ~/.consonance.json,
// EMPTY by default: then neither path below does anything, and writes no row. The config is read at each event, so a change takes
// effect without a restart.

/// How long the cut at a hand-back waits for the ringing turn to end before it leaves the pane alone (with a row).
const CUT_TURN_WAIT: Duration = Duration::from_secs(30 * 60);

/// The key, read now, with the housed seats' letters (from the letter table, by their fixed session ids) refused.
fn cut_listing() -> cut_at_handback::Listing {
    let letters = read_letters();
    let housed: Vec<String> = [MAIN_SID, LIBRARIAN_SID, THIRD_PLACE_SID, HARMONIA_SID].iter().filter_map(|s| letters.get(*s).cloned()).collect();
    cut_at_handback::listing(fs::read_to_string(config_path()).ok().as_deref(), &housed)
}

/// At launch: one row per refused entry in the key, so a housed seat named there is seen refused, not silently skipped.
fn cut_listing_refusals_at_launch(app: &AppHandle) {
    for (entry, why) in cut_listing().refused {
        chair_audit(app, format!("cut_at_handback: the entry {entry} in {} is REFUSED: {why}", config_path().display()));
    }
}

/// THE PENDING CUTS (A's read, item 1): a pane is in here from its hand-back ring (or a cut before its dispatch) until the cut is
/// confirmed or dropped. While it is, `drain_inboxes` takes nothing for it and `chair_inject_exec` puts a dispatch to it in its inbox
/// (held), so the drain delivers it once the pane is released, whatever the cut's outcome. The rule and its rows: cut_at_handback.rs.
static PENDING_CUTS: std::sync::OnceLock<Mutex<cut_at_handback::Pending>> = std::sync::OnceLock::new();
fn pending_cuts() -> &'static Mutex<cut_at_handback::Pending> {
    PENDING_CUTS.get_or_init(|| Mutex::new(cut_at_handback::Pending::default()))
}
/// Is a delivery to this pane held for a pending cut?
fn cut_pending(pane: &str) -> bool {
    harvest_guard::recover(pending_cuts().lock()).holds(pane)
}
/// Releases the pane (only the current cut's own thread can); what was held is delivered by the drain's next tick.
fn cut_release(pane: &str, gen: u64) {
    harvest_guard::recover(pending_cuts().lock()).resolve(pane, gen);
}
/// The pane's release, whatever ends the cut: a panic between the hold and the release would hold every message to that pane until the
/// app closed. A second release, or one after a newer cut took the pane, does nothing.
struct CutHold {
    pane: String,
    gen: u64,
}
impl CutHold {
    /// Hold a pane no other cut holds, its /compact about to be written.
    fn take(pane: &str, now_ms: u64) -> Option<CutHold> {
        let gen = harvest_guard::recover(pending_cuts().lock()).begin_if_free(pane, now_ms)?;
        Some(CutHold { pane: pane.to_string(), gen })
    }
}
impl Drop for CutHold {
    fn drop(&mut self) {
        cut_release(&self.pane, self.gen);
    }
}

/// After a committee pane's ring was delivered (`pane_call_librarian_exec`). Returns at once; the wait runs on its own thread.
fn cut_at_handback_after_ring(app: &AppHandle, letter: &str, text: &str) {
    const HOW: &str = "cut at hand-back";
    let listing = cut_listing();
    let Some(first) = cut_at_handback::at_ring(listing.has(letter), text) else { return };
    if let Err(why) = first {
        chair_audit(app, format!("{HOW} -> {letter}: {why}"));
        return;
    }
    let Some(pane) = read_letters().into_iter().find(|(_, l)| l.eq_ignore_ascii_case(letter)).map(|(p, _)| p) else {
        chair_audit(app, format!("{HOW} -> {letter}: left alone: no pane has that letter in the letter table"));
        return;
    };
    let ring_ms = handed_back_ms();
    // Pending from NOW, before the thread starts: a dispatch that arrives in the next quarter second is already held.
    let Some(gen) = harvest_guard::recover(pending_cuts().lock()).begin(&pane, ring_ms) else {
        chair_audit(app, format!("{HOW} -> {letter}: left alone: a cut for it is already being sent"));
        return;
    };
    let a = app.clone();
    let letter = letter.to_string();
    std::thread::spawn(move || {
        let _hold = CutHold { pane: pane.clone(), gen }; // released even if this thread panics
        let current = || harvest_guard::recover(pending_cuts().lock()).is_current(&pane, gen);
        let start = Instant::now();
        // The ring is a tool call inside the pane's turn, so its own stamp says working until that turn's Stop.
        let decided = loop {
            if !current() {
                return; // a newer hand-back took the pane over; its own thread reports
            }
            let tail = close_small_tail(&a, &pane);
            let later = tail.as_deref().is_some_and(|t| cut_at_handback::later_turn_began(t, ring_ms));
            let ended = pane_state(&a.state::<PaneEmus>(), &pane).0 == PaneGate::Ready;
            match cut_at_handback::poll(ended, later, start.elapsed(), CUT_TURN_WAIT) {
                cut_at_handback::Poll::Wait => std::thread::sleep(CLOSE_SMALL_POLL),
                cut_at_handback::Poll::Drop(why) => break Err(why),
                cut_at_handback::Poll::Go => {
                    let open = tail.as_deref().map(cut_at_handback::open_background_tasks).unwrap_or_default();
                    let context = tail.as_deref().and_then(last_request).and_then(|l| l.context);
                    break cut_at_handback::after_turn(true, &open, context, cut_at_handback::DIAL);
                }
            }
        };
        match decided {
            Err(why) => {
                cut_release(&pane, gen);
                chair_audit(&a, format!("{HOW} -> {letter}: {why}; anything held for it is delivered now"));
            }
            Ok(c) => {
                let sending = harvest_guard::recover(pending_cuts().lock()).mark_sent(&pane, gen);
                if !sending {
                    return; // taken over between the look and the send
                }
                let outcome = compact_and_confirm(&a, &pane, "cut at hand-back: /compact", false);
                cut_release(&pane, gen);
                chair_audit(&a, format!("{}; anything held for it is delivered now", cut_at_handback::board_line(HOW, &letter, c, &outcome)));
            }
        }
    });
}

thread_local! {
    static HANDED_ON_MS: std::cell::Cell<Option<u64>> = const { std::cell::Cell::new(None) };
}
/// While this lives, a hand-back finished on this thread is timed from the `hand_on` that made it. The gates can run for many minutes
/// after that call, the pane is free all that time, and a turn it began meanwhile is newer work: timed from the green, it was not seen.
pub(crate) struct AsOfHandOn;
impl AsOfHandOn {
    pub(crate) fn begin(at_ms: u64) -> AsOfHandOn {
        HANDED_ON_MS.with(|c| c.set(Some(at_ms)));
        AsOfHandOn
    }
}
impl Drop for AsOfHandOn {
    fn drop(&mut self) {
        HANDED_ON_MS.with(|c| c.set(None));
    }
}
/// When the hand-back being finished on this thread was made: its `hand_on`'s call, or now for a ring that is its own hand-back.
fn handed_back_ms() -> u64 {
    HANDED_ON_MS
        .with(|c| c.get())
        .unwrap_or_else(|| SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0))
}

/// One look at a pane that handed back: end its session now, wait, or leave it alone. Ending it loses whatever is only in that session,
/// so it is left alone when someone spoke to it since (`newer`), when a run of its own is still going (`open`, by id; None: its
/// transcript could not be read, so nobody knows), and it is waited for while there is text in its box: sent, that text is newer work;
/// cleared, the pane goes fresh; still there at the limit, the pane is left alone. PURE.
fn fresh_look(ended: bool, newer: bool, open: Option<&[String]>, box_empty: bool, waited: Duration, limit: Duration) -> cut_at_handback::Poll {
    use cut_at_handback::Poll;
    if newer {
        return Poll::Drop("it was given newer work since it handed on".to_string());
    }
    match cut_at_handback::poll(ended, false, waited, limit) {
        Poll::Go => match open {
            None => Poll::Drop("its transcript could not be read, so what it still has running is not known".to_string()),
            Some(ids) if !ids.is_empty() => Poll::Drop(format!("{} background task(s) of its own still running ({})", ids.len(), ids.join(", "))),
            Some(_) if box_empty => Poll::Go,
            Some(_) if waited >= limit => Poll::Drop(format!("text stood unsent in its box for {} min", limit.as_secs() / 60)),
            Some(_) => Poll::Wait,
        },
        other => other,
    }
}

/// L368 piece 2: a builder's hand-back ring retires it (plan :47, :50). Called after a delivered ring in both ring executors. A
/// hand-back is told from a question by the L218 cut's own rule (`fresh_start::is_handback_ring` is `cut_at_handback::at_ring`). Returns
/// true when the ring retired the pane, and the caller then skips the L218 cut: retire wins (the session is ending anyway).
///
/// The marker is written at once, so a pane whose app closes before its turn ends still wakes fresh. Then, on its own thread, the
/// ringing turn is waited out exactly as the cut waits for it, with the pane's deliveries held in the cut's own `pending_cuts` (a
/// dispatch never lands in a session being retired), and the pane is started fresh on its own id (`builder_respawn_fresh`). A turn that
/// never ends, newer work, a run of its own or a draft left in its box (`fresh_look`) withdraws the marker, with a row. The fixed seats are never retired here: they
/// retire at lap close and at the end of the sitting (the librarian rings `call_chair` too). Off under `"intake": "full"`.
fn fresh_after_ring(app: &AppHandle, letter: &str, text: &str) -> bool {
    const HOW: &str = "fresh at hand-back";
    if !fresh_start::enabled(fs::read_to_string(config_path()).ok().as_deref()) || !fresh_start::is_handback_ring(text) {
        return false;
    }
    let Some(pane) = read_letters().into_iter().find(|(_, l)| l.eq_ignore_ascii_case(letter)).map(|(p, _)| p) else {
        return false;
    };
    if fixed_seat_cwd(&pane).is_some() {
        return false;
    }
    let Some(cwd) = read_kept().into_iter().find(|k| k.pane == pane).map(|k| k.cwd).filter(|c| !c.trim().is_empty()) else {
        chair_audit(app, format!("{HOW} -> {letter}: left alone: no kept record, so no folder to wake it fresh in"));
        return false;
    };
    if let Err(e) = fresh_start::mark(&data_dir(), &pane, &format!("{HOW} -> {letter}")) {
        chair_audit(app, format!("{HOW} -> {letter}: the marker could not be written ({e}); left to the cut"));
        return false;
    }
    let ring_ms = handed_back_ms();
    let Some(gen) = harvest_guard::recover(pending_cuts().lock()).begin(&pane, ring_ms) else {
        // it is being compacted before newer work, or by his click: a marker left standing would set that session aside at its next start
        fresh_start::unmark(&data_dir(), &pane);
        chair_audit(app, format!("{HOW} -> {letter}: left alone: a cut for it is already being sent"));
        return true;
    };
    let a = app.clone();
    let letter = letter.to_string();
    std::thread::spawn(move || {
        let _hold = CutHold { pane: pane.clone(), gen }; // released even if this thread panics
        let current = || harvest_guard::recover(pending_cuts().lock()).is_current(&pane, gen);
        let start = Instant::now();
        let decided = loop {
            if !current() {
                return; // a newer hand-back took the pane over; its own thread reports
            }
            // the pane first, its transcript after: a turn that begins between the two is in the transcript
            let (gate, box_empty, _, _) = pane_state(&a.state::<PaneEmus>(), &pane);
            let tail = close_small_tail(&a, &pane);
            let newer = tail.as_deref().is_some_and(|t| cut_at_handback::spoken_after(t, ring_ms));
            let open = tail.as_deref().map(cut_at_handback::open_background_tasks);
            match fresh_look(gate == PaneGate::Ready, newer, open.as_deref(), box_empty, start.elapsed(), CUT_TURN_WAIT) {
                cut_at_handback::Poll::Wait => std::thread::sleep(CLOSE_SMALL_POLL),
                cut_at_handback::Poll::Drop(why) => break Err(why),
                cut_at_handback::Poll::Go => break Ok(()),
            }
        };
        let outcome = match decided {
            Err(why) => {
                fresh_start::unmark(&data_dir(), &pane);
                format!("left alone: {why}; the marker is withdrawn")
            }
            Ok(()) => {
                if !harvest_guard::recover(pending_cuts().lock()).mark_sent(&pane, gen) {
                    return; // taken over between the look and the respawn
                }
                match builder_respawn_fresh(&a, &pane, &cwd) {
                    Ok(true) => "started fresh on its own id (same letter); its thread is in the attic".to_string(),
                    Ok(false) => "its transcript could not be moved aside, so it RESUMED (see persist.log)".to_string(),
                    Err(e) => {
                        // The error says what became of the pane and of what waits for it, so the line below, with its tail, is not said.
                        cut_release(&pane, gen);
                        chair_audit(&a, format!("{HOW} -> {letter}: {e}"));
                        return;
                    }
                }
            }
        };
        cut_release(&pane, gen);
        chair_audit(&a, format!("{HOW} -> {letter}: {outcome}; anything held for it is delivered now"));
    });
    true
}

/// Before the chair's dispatch to a listed pane that is cold and large (`chair_inject_exec`, before its gate). Returns None when the
/// dispatch goes on as before; Some(the chair's reply) when it is held for the cut. The held dispatch is delivered after the cut, or
/// after the wait for it ends unconfirmed: a pane is never left without its work because a cut failed.
fn cut_before_dispatch(app: &AppHandle, tid: &str, msg: &str, preview: &str) -> Option<String> {
    const HOW: &str = "cut before dispatch";
    let letter = read_letters().get(tid).cloned()?;
    if !cut_listing().has(&letter) {
        return None;
    }
    let tail = close_small_tail(app, tid);
    let last = tail.as_deref().and_then(last_request);
    // L235: a dispatch the chair marks "same lap" after an id equal to the pane's last chair dispatch's is not cut first, unless it is over the hard window.
    // L370 (pane C, piece 4 fix 4): the reading is `dispatch_same_lap`, which keeps that rule for a chair dispatch and lets a graph edge hold too.
    let same_lap = cut_at_handback::dispatch_same_lap(tail.as_deref(), msg);
    let now = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    let age_min = last.as_ref().map(|l| now.saturating_sub(l.started_ms) / 60_000);
    let context = last.and_then(|l| l.context);
    if !cut_at_handback::before_dispatch_in_lap(true, age_min, context, cut_at_handback::DIAL, same_lap) {
        // L235 (pane C): a row where the exception let a dispatch through that today's rule would have cut, so the trial has a measure on both sides.
        if same_lap && cut_at_handback::before_dispatch(true, age_min, context, cut_at_handback::DIAL) {
            chair_audit(app, format!("cut skipped by same lap -> {letter}: cold ({} min) and large ({}k) but the dispatch is marked the same lap as its last; delivered uncut", age_min.unwrap_or(0), context.unwrap_or(0) / 1000));
        }
        return None;
    }
    let (c, age) = (context.unwrap_or(0), age_min.unwrap_or(0));
    // Pending, and marked sent at once (no turn of its own to wait for), BEFORE the dispatch is put in the inbox: the drain then holds
    // it, and every other message for this pane, until the cut is released.
    let now_ms = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    let gen = {
        let mut p = harvest_guard::recover(pending_cuts().lock());
        p.begin(tid, now_ms).filter(|g| p.mark_sent(tid, *g))?
    };
    let depth = app.state::<Inbox>().push(tid, msg.to_string(), preview.to_string(), Instant::now());
    let said = format!(
        "held for {letter} ({depth} waiting): cold ({age} min) and large ({}k), so /compact first; this dispatch follows the cut, or the end \
         of a {}-min wait for it, and the board says which",
        c / 1000,
        CLOSE_SMALL_COMPACT_WAIT.as_secs() / 60
    );
    chair_audit(app, format!("{HOW} -> {letter}: {said}"));
    let (a, tid) = (app.clone(), tid.to_string());
    std::thread::spawn(move || {
        let _hold = CutHold { pane: tid.clone(), gen }; // released even if this thread panics
        let outcome = compact_and_confirm(&a, &tid, "cut before dispatch: /compact", false);
        cut_release(&tid, gen);
        chair_audit(&a, format!("{}; the dispatch is delivered now", cut_at_handback::board_line(HOW, &letter, c, &outcome)));
    });
    Some(said)
}

/// A dispatch to a pane whose cut is pending (A's read, item 1): put in its inbox, where the drain holds it until the cut resolves.
fn hold_for_pending_cut(app: &AppHandle, tid: &str, msg: &str, preview: &str) -> Option<String> {
    if !cut_pending(tid) {
        return None;
    }
    let depth = app.state::<Inbox>().push(tid, msg.to_string(), preview.to_string(), Instant::now());
    let said = format!(
        "held for {} ({depth} waiting): a hand-back cut is pending for it; this delivers when the cut is confirmed or dropped",
        short_id(tid)
    );
    chair_audit(app, format!("HELD -> {said}: {preview}"));
    Some(said)
}

// ---- tests: everything below this line is the tests of this file's code. A reader of the app's source joins it after all the code. ----

// ── L067 keep-warm (pane E): the three bars the packet named, red before and green after ─────────────
#[cfg(test)]
mod keep_warm_tests {
    use super::*;

    const MIN: u64 = 60_000;
    fn min(n: u64) -> Option<Duration> {
        Some(Duration::from_millis(n * MIN))
    }
    /// L104: a seat id whose fixed offset is 0, so every test written for the flat base threshold keeps its exact
    /// meaning (pinned by `the_zero_offset_test_seat_really_is_at_the_base_threshold`; 50 min until Lap W, 45 since).
    const Z: &str = "seat-6";

    #[test]
    fn the_offset_hash_is_the_published_fnv1a_not_a_process_keyed_hash() {
        // The FNV-1a 64-bit test vectors: the empty string is the offset basis, and "a" is af63dc4c8601ec8c.
        assert_eq!(fnv1a(b""), 0xcbf2_9ce4_8422_2325);
        assert_eq!(fnv1a(b"a"), 0xaf63_dc4c_8601_ec8c);
    }

    /// L391 4a: A SEAT THAT WENT FRESH (same pane id, nothing said in its new session, its stamp older than the reopen) and stayed
    /// activated is pinged once it is idle past its threshold FROM THE FRESH START, and not before. Through the real decision.
    #[test]
    fn keep_warm_pings_a_seat_that_went_fresh_from_its_fresh_start() {
        let now = 1_000 * MIN;
        let decide = |gate, last: Option<u64>, fresh: Option<u64>, activated| {
            let (g, start) = fresh_seat_reading(gate, last, fresh);
            keep_warm_decision(true, Z, "committee", g, Composer::Empty, start.map(|s| Duration::from_millis(now - s)), None, activated)
        };
        assert_eq!(decide(PaneGate::Unstamped, None, Some(now - 46 * MIN), true), KeepWarm::Ping, "fresh 46 min ago, activated: pinged");
        assert!(matches!(decide(PaneGate::Unstamped, None, Some(now - 10 * MIN), true), KeepWarm::Skip(_)), "the clock runs from the fresh start");
        assert!(matches!(decide(PaneGate::Unstamped, None, Some(now - 46 * MIN), false), KeepWarm::Skip(_)), "never activated: still waits");
        assert!(matches!(decide(PaneGate::Working, None, Some(now - 46 * MIN), true), KeepWarm::Skip(_)), "a prompt since the fresh start: its turn runs");
        assert!(matches!(decide(PaneGate::Unstamped, None, None, true), KeepWarm::Skip(_)), "no stamp and no fresh start: as strict as before");
        assert_eq!(fresh_seat_reading(PaneGate::Unstamped, Some(5), Some(9)), (PaneGate::Unstamped, Some(5)), "a request in the transcript: read as before");
    }

    // ── L104 step 2: AT MOST ONE PING PER TICK, the most overdue first ─────────────────────────────────────────────
    // A seat as one tick sees it: its idle time and, if pinged, how long ago. `tick` runs the real decision for every
    // seat and the real `keep_warm_pick` over the Pings — the pass, minus the app — and returns the one it would ping.
    struct Seat { id: &'static str, idle: u64, pinged: Option<u64> }
    fn tick(seats: &[Seat]) -> Option<&'static str> {
        let cands: Vec<(String, Duration)> = seats
            .iter()
            .filter(|s| keep_warm_decision(true, s.id, "committee", PaneGate::Ready, Composer::Empty, min(s.idle), s.pinged.and_then(min), true) == KeepWarm::Ping)
            .map(|s| (s.id.to_string(), Duration::from_secs(s.idle * 60)))
            .collect();
        keep_warm_pick(&cands).map(|i| seats.iter().find(|s| s.id == cands[i].0).unwrap().id)
    }
    const E_ID: &str = "a2122153-a37e-41a6-a86f-534267ec0565"; // +3
    const A_ID: &str = "6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f"; // +6

    #[test]
    fn two_overdue_seats_on_one_tick_are_pinged_on_two_different_ticks_most_overdue_first() {
        // 07:07Z tonight: E 151 min idle, A 123 — both overdue, both Ping on the same tick.
        let t1 = tick(&[Seat { id: A_ID, idle: 123, pinged: None }, Seat { id: E_ID, idle: 151, pinged: None }]);
        assert_eq!(t1, Some(E_ID), "the most overdue first (E: 151 - 48 = 103 min over; A: 123 - 51 = 72; thresholds since Lap W)");
        // one minute later E has just been pinged and A has waited a tick
        let t2 = tick(&[Seat { id: A_ID, idle: 124, pinged: None }, Seat { id: E_ID, idle: 152, pinged: Some(1) }]);
        assert_eq!(t2, Some(A_ID), "A is pinged on the NEXT tick, not dropped");
        assert_ne!(t1, t2);
    }

    #[test]
    fn one_overdue_seat_is_pinged_on_the_first_tick() {
        // AMENDED in Lap W: A's threshold was 56 (50 + 6) and is 51 (45 + 6) by ruling; the rule tested is unchanged.
        assert_eq!(tick(&[Seat { id: A_ID, idle: 52, pinged: None }]), Some(A_ID));
        assert_eq!(tick(&[Seat { id: A_ID, idle: 50, pinged: None }]), None, "and not before its own threshold (51)");
    }

    #[test]
    fn a_seat_that_becomes_active_between_ticks_is_not_pinged() {
        assert_eq!(tick(&[Seat { id: A_ID, idle: 123, pinged: None }, Seat { id: E_ID, idle: 151, pinged: None }]), Some(E_ID));
        // before the next tick A is spoken to: its last request now started 0 min ago
        assert_eq!(tick(&[Seat { id: A_ID, idle: 0, pinged: None }, Seat { id: E_ID, idle: 152, pinged: Some(1) }]), None,
            "a deferred seat is re-decided every tick, never carried as a queued ping");
    }

    #[test]
    fn keep_warm_pick_takes_the_largest_overdue_and_breaks_ties_by_pane_id() {
        let c = |v: &[(&str, u64)]| v.iter().map(|(p, m)| (p.to_string(), KEEP_WARM_AFTER + Duration::from_secs(m * 60))).collect::<Vec<_>>();
        assert_eq!(keep_warm_pick(&[]), None);
        // overdue is measured against EACH seat's own threshold: seat-6 is +0, seat-4 is +6
        let v = c(&[("seat-4", 8), ("seat-6", 5)]);   // seat-4: 58-56 = 2 over; seat-6: 55-50 = 5 over
        assert_eq!(keep_warm_pick(&v), Some(1), "5 min over beats 2 min over, though seat-4 has been idle longer");
        let tie = c(&[("seat-6", 3), ("seat-13", 3)]);  // both +0, both 3 over
        assert_eq!(keep_warm_pick(&tie), Some(1), "a tie goes to the smaller pane id, so the order is stable");
    }

    #[test]
    fn no_seat_is_starved_n_overdue_seats_clear_in_n_ticks() {
        // Seven seats all overdue at once (the whole room released together). One per tick; each pinged seat drops
        // out for its own threshold; every other seat's overdue keeps growing, so each is reached within N ticks.
        let ids = ["seat-0", "seat-1", "seat-2", "seat-3", "seat-4", "seat-5", "seat-6"];
        let mut pinged_at: Vec<Option<u64>> = vec![None; ids.len()];
        for t in 0..ids.len() as u64 {
            let cands: Vec<(String, Duration)> = ids.iter().enumerate()
                .filter(|(i, id)| keep_warm_decision(true, id, "committee", PaneGate::Ready, Composer::Empty, min(120 + t), pinged_at[*i].map(|p| t - p).and_then(min), true) == KeepWarm::Ping)
                .map(|(_, id)| (id.to_string(), Duration::from_secs((120 + t) * 60)))
                .collect();
            let i = keep_warm_pick(&cands).expect("an overdue seat remains");
            let who = ids.iter().position(|id| *id == cands[i].0).unwrap();
            pinged_at[who] = Some(t);
        }
        assert!(pinged_at.iter().all(|p| p.is_some()), "every seat pinged within {} ticks: {pinged_at:?}", ids.len());
    }

    #[test]
    fn the_tick_rations_only_the_ping_every_pane_is_still_visited() {
        // STRUCTURAL, a source sweep over keep_warm_tick: the per-pane loop must never stop early (activation, the
        // last-skip reason and the missed-window report run for EVERY pane), and the one send happens after it.
        let src = crate::app_src();
        let start = src.find(concat!("fn keep_warm_", "tick(app: &AppHandle)")).expect("keep_warm_tick exists");
        let body = &src[start..start + src[start..].find("\n}\n").expect("it ends")];
        let lp = body.find("for pane in ids {").expect("the per-pane loop");
        let pick = body.find("keep_warm_pick(&due)").expect("the pick after the loop");
        assert!(lp < pick);
        assert!(!body[lp..pick].contains("break") && !body[lp..pick].contains("keep_warm_send("), "no early exit and no send inside the loop");
        assert_eq!(body.matches("keep_warm_send(").count(), 1, "exactly one send per tick");
        // and every seat that was due but not pinged is RECORDED as deferred — the reason the missed-window report
        // prints if its window passes while it waits (L104 mutant S5 survived until this line)
        assert!(body[pick..].contains(concat!("m.insert(other.clone(), \"defe", "rred:")), "the deferred seats' reason is recorded");
    }

    #[test]
    fn the_keep_warm_pass_hands_the_decision_the_pane_id_not_the_role() {
        // STRUCTURAL, a source sweep (L104 mutant K8 survived every behavioural test): the pass needs a live app, so no
        // unit test can run it. A role as the seat would give every committee pane the SAME offset — the burst, back.
        let src = crate::app_src();
        // Split with concat! so this test does not itself hold the text it looks for (the sweep would find itself).
        let call = concat!("match keep_warm_decision(on, &pa", "ne, &role, gate, composer, since_start, since_ping, activated)");
        assert_eq!(src.matches(call).count(), 1, "the one keep-warm pass must pass the pane id as the seat");
    }

    #[test]
    // RENAMED in Lap W (was `..._is_at_50_minutes`): the base moved to 45 min by ruling; the assertion is unchanged.
    fn the_zero_offset_test_seat_really_is_at_the_base_threshold() {
        assert_eq!(keep_warm_after(Z), KEEP_WARM_AFTER);
    }

    #[test]
    fn one_seats_threshold_is_identical_across_repeated_calls() {
        let seat = "0845a868-38f2-4cc2-b45a-431e0c088fb1";
        let first = keep_warm_after(seat);
        for _ in 0..1000 {
            assert_eq!(keep_warm_after(seat), first);
        }
        // and across processes and machines: the value is a pure function of the id's bytes, pinned here
        assert_eq!(first, KEEP_WARM_AFTER + Duration::from_secs(4 * 60), "0845a868… is +4 min by FNV-1a mod 7");
    }

    #[test]
    fn the_offset_stays_within_zero_to_six_minutes_and_uses_every_slot() {
        let mut seen = HashSet::new();
        for i in 0..500 {
            let extra = keep_warm_after(&format!("seat-{i}")) - KEEP_WARM_AFTER;
            assert!(extra <= Duration::from_secs(6 * 60), "seat-{i}: +{extra:?}");
            assert_eq!(extra.as_secs() % 60, 0, "whole minutes: the tick is one minute");
            seen.insert(extra.as_secs() / 60);
        }
        assert_eq!(seen.len(), 7, "all seven slots 0..=6 are used: {seen:?}");
        // the worst case still sits inside the one-hour cache life with a tick of slack
        assert!(KEEP_WARM_AFTER + Duration::from_secs(6 * 60) + KEEP_WARM_TICK < Duration::from_secs(60 * 60));
    }

    #[test]
    fn two_seats_whose_idle_clocks_start_together_are_pinged_in_different_minutes() {
        // Tonight's pair by id: E a2122153… is +3 min and A 6fe15f0a… is +6 min. Both last requests start at t=0.
        let (e, a) = ("a2122153-a37e-41a6-a86f-534267ec0565", "6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f");
        let first_ping = |seat: &str| (0..=70u64)
            .find(|m| keep_warm_decision(true, seat, "committee", PaneGate::Ready, Composer::Empty, min(*m), None, true) == KeepWarm::Ping)
            .expect("pinged within 70 min");
        let (pe, pa) = (first_ping(e), first_ping(a));
        // AMENDED in Lap W: (53, 56) at the 50-min base; the base is 45 by ruling, so the same offsets cross at 48 and 51.
        assert_eq!((pe, pa), (48, 51));
        assert_ne!(pe, pa, "the same idle clock no longer means the same crossing minute");
    }

    #[test]
    fn a_ping_inside_the_seats_own_threshold_holds_the_next_one_by_that_same_threshold() {
        let a = "6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f"; // +6
        let d = |p| keep_warm_decision(true, a, "committee", PaneGate::Ready, Composer::Empty, min(120), min(p), true);
        // AMENDED in Lap W: its threshold was 56 (50 + 6) and is 51 (45 + 6) by ruling; the rule tested is unchanged.
        assert!(matches!(d(50), KeepWarm::Skip(_)), "50 min since the last ping is inside its 51");
        assert_eq!(d(51), KeepWarm::Ping);
    }
    /// An idle, empty-composer, committee seat 55 minutes after its last request started — the one
    /// case that must ping. Every skip test changes exactly one thing from this.
    fn ping_case() -> KeepWarm {
        keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, min(55), None, true)
    }

    #[test]
    fn the_one_case_that_pings() {
        assert_eq!(ping_case(), KeepWarm::Ping);
    }

    // BAR 1 — a busy seat is skipped. Every non-Ready gate, including the ones the DELIVERY gate
    // would carry on its bounded screen fallback: keep-warm never guesses that a seat is idle.
    #[test]
    fn a_busy_seat_is_skipped() {
        for g in [PaneGate::Working, PaneGate::Stale, PaneGate::Unstamped, PaneGate::Contradicted] {
            assert!(
                matches!(keep_warm_decision(true, Z, "committee", g, Composer::Empty, min(55), None, true), KeepWarm::Skip(_)),
                "{g:?} must never be pinged: a ping into a running turn is the splice the inbox exists to prevent"
            );
        }
    }

    // BAR 2 — a non-empty composer is skipped, and so is one the gate cannot read.
    #[test]
    fn a_non_empty_composer_is_skipped() {
        for c in [Composer::HasText, Composer::Unreadable(Unreadable::NoRow),
                  Composer::Unreadable(Unreadable::GridMismatch), Composer::Unreadable(Unreadable::NoScreen)] {
            assert!(
                matches!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, c, min(55), None, true), KeepWarm::Skip(_)),
                "{c:?} must never be pinged: never over the keeper's typing, and unknown is not empty"
            );
        }
    }

    // BAR 3 — the timer measures from the START of the last request. The fixture is a real transcript's
    // shape (entries copied in form from this seat's own .jsonl): the prompt lands at 10:00:00, the
    // request it triggers streams for nine minutes, and its assistant lines are stamped 10:09. The TTL
    // started at 10:00, so at 10:50 the seat is 50 minutes idle — measured from the response it would
    // read 41 and wait, and the cache would die at 11:00 before the next tick that thinks it is due.
    const TRANSCRIPT: &str = concat!(
        r#"{"type":"user","timestamp":"2026-09-21T09:40:00.000Z","message":{"role":"user","content":"earlier"}}"#, "\n",
        r#"{"type":"assistant","requestId":"req_OLD","timestamp":"2026-09-21T09:40:05.000Z","message":{"usage":{"input_tokens":3,"cache_read_input_tokens":1000,"cache_creation_input_tokens":10}}}"#, "\n",
        r#"{"type":"user","timestamp":"2026-09-21T10:00:00.000Z","message":{"role":"user","content":[{"type":"tool_result"}]}}"#, "\n",
        r#"{"type":"attachment","timestamp":"2026-09-21T10:00:00.004Z"}"#, "\n",
        r#"{"type":"assistant","requestId":"req_LAST","timestamp":"2026-09-21T10:09:00.000Z","message":{"usage":{"input_tokens":5,"cache_read_input_tokens":354505,"cache_creation_input_tokens":3407}}}"#, "\n",
        r#"{"type":"assistant","requestId":"req_LAST","timestamp":"2026-09-21T10:09:00.300Z","message":{"usage":{"input_tokens":5,"cache_read_input_tokens":354505,"cache_creation_input_tokens":3407}}}"#, "\n",
        r#"{"type":"last-prompt"}"#, "\n",
        r#"{"type":"mode"}"#, "\n",
    );

    #[test]
    fn the_timer_measures_from_the_start_of_the_last_request() {
        let r = last_request(TRANSCRIPT).expect("the fixture has a last request");
        assert_eq!(r.started_ms, iso_utc_ms("2026-09-21T10:00:00.004Z").unwrap(),
            "the last request STARTED when the line before its first assistant line was written — the \
             attachment at 10:00:00.004 — not when its response was stamped (10:09)");
        let at_1050 = iso_utc_ms("2026-09-21T10:50:00.004Z").unwrap();
        let idle = Duration::from_millis(at_1050 - r.started_ms);
        assert_eq!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, Some(idle), None, true),
            KeepWarm::Ping, "50 minutes after the request STARTED is due, whatever the response time");
    }

    #[test]
    fn the_last_request_carries_its_context_size() {
        assert_eq!(last_request(TRANSCRIPT).unwrap().context, Some(5 + 354_505 + 3_407));
    }

    #[test]
    fn a_sidechain_request_is_not_the_seats_own() {
        // A subagent's request warms a different prefix; it must not make the seat look fresh.
        let t = format!("{TRANSCRIPT}{}\n{}\n",
            r#"{"type":"user","isSidechain":true,"timestamp":"2026-09-21T10:40:00.000Z"}"#,
            r#"{"type":"assistant","isSidechain":true,"requestId":"req_SIDE","timestamp":"2026-09-21T10:40:02.000Z"}"#);
        assert_eq!(last_request(&t).unwrap().started_ms, iso_utc_ms("2026-09-21T10:00:00.004Z").unwrap());
    }

    #[test]
    fn a_transcript_with_no_request_establishes_nothing() {
        assert_eq!(last_request(r#"{"type":"user","timestamp":"2026-09-21T10:00:00.000Z"}"#), None);
        assert_eq!(last_request(""), None);
        assert!(matches!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, None, None, true),
            KeepWarm::Skip(_)), "no established start is never a reason to ping");
    }

    #[test]
    // AMENDED AND RENAMED in Lap W (was `under_fifty_minutes_is_warm_and_is_skipped`, 49 skip / 50 ping): the base is 45 by ruling.
    fn under_the_base_threshold_is_warm_and_is_skipped() {
        assert!(matches!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, min(44), None, true),
            KeepWarm::Skip(_)));
        assert_eq!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, min(45), None, true), KeepWarm::Ping);
    }

    /// Lap W, item 6 (ruled): every seat's ping is SENT before minute 54, where idle compaction starts: its own threshold plus
    /// one tick, for every offset slot. Red at the 50-min base: 50 + 6 + 1 = 57.
    #[test]
    fn every_seats_ping_is_sent_before_minute_54() {
        for i in 0..500 {
            let seat = format!("seat-{i}");
            let latest = keep_warm_after(&seat) + KEEP_WARM_TICK;
            assert!(latest < Duration::from_secs(54 * 60), "{seat} can be pinged as late as {} min", latest.as_secs() / 60);
        }
    }

    #[test]
    fn a_seat_pinged_recently_is_not_pinged_again() {
        assert!(matches!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, min(55), min(3), true),
            KeepWarm::Skip(_)), "a ping not yet answered must not be repeated every tick");
    }

    #[test]
    // AMENDED 2026-09-21 05:58 (L067 amendment): this test first pinned human-driven panes as SKIPPED, the
    // question left open for the keeper. He answered at 05:57 ("each seat and pane"; 05:28 "every pane that
    // is active and seats as well"), so the off switch stays pinned here and the human half moved to the two
    // tests below, which keep every safety a committee seat gets.
    fn the_off_switch_is_skipped_and_every_live_seat_is_in_scope() {
        assert!(matches!(keep_warm_decision(false, Z, "committee", PaneGate::Ready, Composer::Empty, min(55), None, true),
            KeepWarm::Skip(_)));
        for seat in ["main", "librarian", "third_place", "committee", "human"] {
            assert_eq!(keep_warm_decision(true, Z, seat, PaneGate::Ready, Composer::Empty, min(55), None, true), KeepWarm::Ping,
                "{seat} is in scope: the keeper, 05:57, 'each seat and pane'");
        }
    }

    // ── L067 AMENDMENT, the keeper 05:57: "keep warm what is already warm, and then wait for each seat and
    // pane to activate, then after that point its always on during that session" ─────────────────────────

    // ── L070 (pane E): THE RULE WAS MISTRANSLATED, and these replace the two tests that encoded it ──────────
    //
    // The keeper, 05:57: "wait for each seat and pane to activate, then after that point its always on during
    // that session". L067's amendment read that as "last request under 60 min" and pinned it in two tests —
    // `a_seat_never_used_since_launch_is_never_pinged` modelled NEVER-USED as IDLE-183-MIN, and
    // `a_seat_at_sixty_minutes_or_more_is_skipped` skipped any seat past the TTL. Both are verifiably wrong under
    // the rule as spoken: an activated seat that misses one ping is abandoned for the rest of the session. The
    // keeper, 07:33: "shouldnt it have been kept warm since it was working this session". Activation is a fact
    // about THIS SESSION, never about how recent the last request was.

    #[test]
    fn a_seat_never_used_since_launch_is_not_pinged_even_inside_the_window() {
        // Its last request predates the launch. 55 min is inside the old window, and it still waits.
        assert!(matches!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, min(55), None, false),
            KeepWarm::Skip(_)), "a seat not activated this session waits to be activated, however recent its last request");
    }

    #[test]
    fn a_seat_activated_this_session_is_pinged_however_long_it_has_been_idle() {
        for m in [60, 90, 183] {
            assert_eq!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, min(m), None, true),
                KeepWarm::Ping, "{m} min: activated this session means always on, even after a missed ping");
        }
    }

    // ── D098 (pane E) ITEM 1: ACTIVATION IS USE, and a harness notice is not use ─────────────────────────────
    //
    // REPLACES `activation_is_a_request_since_the_app_started` (L070), which asserted that ANY request after
    // launch activates. Measured on D, 2026-09-21: at 14:47:24Z pane A (6fe15f0a) was woken at launch by a
    // user entry with origin {"kind":"task-notification"} — "<task-notification> … <status>stopped</status> …
    // Background shell command didn't finish before the previous session ended" — and ran an eleven-request turn
    // that nobody asked for. Under the L070 rule that made A "activated" without anyone using it. The fixture
    // below is that entry's shape. The old test's other three claims survive as assertions here.
    const D098_START: &str = "2026-09-21T14:47:00.000Z";
    fn d098_prompt(ts: &str, origin: Option<&str>, text: &str) -> String {
        let o = origin.map_or(String::new(), |k| format!(r#","origin":{{"kind":"{k}"}}"#));
        format!(r#"{{"type":"user","timestamp":"{ts}"{o},"message":{{"role":"user","content":{}}}}}"#, serde_json::to_string(text).unwrap())
    }
    fn d098_reply(ts: &str, rid: &str) -> String {
        format!(r#"{{"type":"assistant","requestId":"{rid}","timestamp":"{ts}","message":{{"usage":{{"input_tokens":3}}}}}}"#)
    }
    fn d098_tool_result(ts: &str) -> String {
        format!(r#"{{"type":"user","timestamp":"{ts}","message":{{"role":"user","content":[{{"type":"tool_result","content":"ok"}}]}}}}"#)
    }
    const NOTICE: &str = "<task-notification>\n<task-id>bxkk3lr1e</task-id>\n<status>stopped</status>\n<summary>Background shell command didn't finish before the previous session ended</summary>\n</task-notification>";

    #[test]
    fn a_stopped_background_task_notice_at_launch_is_not_activation() {
        let t = [d098_prompt("2026-09-21T14:47:24.054Z", Some("task-notification"), NOTICE),
                 d098_reply("2026-09-21T14:47:43.394Z", "req_A"), d098_tool_result("2026-09-21T14:47:46.283Z"),
                 d098_reply("2026-09-21T14:48:01.804Z", "req_B")].join("\n");
        assert!(!activated_by_use(&t, iso_utc_ms(D098_START)),
            "a turn the harness started, which nobody asked for, is not the seat being used");
    }

    #[test]
    fn the_notice_is_recognised_by_its_text_when_no_origin_is_recorded() {
        // Across 3,657 transcripts on D every task-notification prompt starts "<task-notification>"; older
        // Claude Code versions record no `origin` at all, so the text is the second, independent marker.
        let t = [d098_prompt("2026-09-21T14:47:24.054Z", None, NOTICE), d098_reply("2026-09-21T14:47:43.394Z", "r")].join("\n");
        assert!(!activated_by_use(&t, iso_utc_ms(D098_START)));
        // And the other marker alone: an origin of task-notification excludes the entry whatever its text says.
        let by_origin = d098_prompt("2026-09-21T14:47:24.054Z", Some("task-notification"), "a notice in some future wording");
        assert!(!activated_by_use(&by_origin, iso_utc_ms(D098_START)), "the origin marker must work on its own");
    }

    #[test]
    fn a_prompt_after_launch_is_activation_and_so_is_one_after_a_notice() {
        let typed = [d098_prompt("2026-09-21T15:00:00.000Z", Some("human"), "[chair:MAIN] D098 packet E"),
                     d098_reply("2026-09-21T15:00:05.000Z", "r")].join("\n");
        assert!(activated_by_use(&typed, iso_utc_ms(D098_START)), "a dispatched or typed prompt after launch is use");
        let both = [d098_prompt("2026-09-21T14:47:24.054Z", Some("task-notification"), NOTICE),
                    d098_reply("2026-09-21T14:47:43.394Z", "r1"),
                    d098_prompt("2026-09-21T15:10:00.000Z", None, "hey"), d098_reply("2026-09-21T15:10:04.000Z", "r2")].join("\n");
        assert!(activated_by_use(&both, iso_utc_ms(D098_START)), "a real prompt after the notice still activates");
    }

    #[test]
    fn a_prompt_before_launch_tool_results_and_meta_are_not_activation() {
        let before = [d098_prompt("2026-09-21T14:40:00.000Z", Some("human"), "yesterday's work"),
                      d098_reply("2026-09-21T14:40:05.000Z", "r")].join("\n");
        assert!(!activated_by_use(&before, iso_utc_ms(D098_START)), "resuming a seat is not activating it");
        assert!(!activated_by_use(&d098_tool_result("2026-09-21T15:00:00.000Z"), iso_utc_ms(D098_START)),
            "a tool result continues a turn; it never starts one");
        let meta = r#"{"type":"user","isMeta":true,"timestamp":"2026-09-21T15:00:00.000Z","message":{"role":"user","content":"caveat"}}"#;
        assert!(!activated_by_use(meta, iso_utc_ms(D098_START)), "a meta entry is the harness, not a person");
        assert!(!activated_by_use("", iso_utc_ms(D098_START)), "no transcript is not activation");
        let typed = d098_prompt("2026-09-21T15:00:00.000Z", Some("human"), "x");
        assert!(!activated_by_use(&typed, None), "an unreadable start time activates nobody");
    }

    // ── C3 (Lap W, pane B, 2026-11-13): A SLASH COMMAND TYPED INTO A SEAT IS NOT ACTIVATION ──────────────────────
    // The recorded shape, synthetic text and real structure: O on D, last request 11-04T02:09:26.991Z, launch 14:42:42Z,
    // /effort echo 14:51:28.831Z (rows 52135-52137 of c88002b1), pinged 14:51:32Z at 13,722 idle minutes.
    fn c3_caveat(ts: &str) -> String {
        format!(r#"{{"type":"user","isMeta":true,"timestamp":"{ts}","message":{{"role":"user","content":"<local-command-caveat>Caveat: x</local-command-caveat>"}}}}"#)
    }
    const C3_START: &str = "2026-11-13T14:42:42.000Z";

    #[test]
    fn a_local_slash_command_after_launch_is_not_activation() {
        let t = [d098_reply("2026-11-04T02:09:26.991Z", "r"),
                 c3_caveat("2026-11-13T14:51:28.831Z"),
                 d098_prompt("2026-11-13T14:51:28.831Z", None, "<command-name>/effort</command-name>\n            <command-message>effort</command-message>\n            <command-args></command-args>"),
                 d098_prompt("2026-11-13T14:51:28.831Z", None, "<local-command-stdout>Cancelled</local-command-stdout>")].join("\n");
        assert!(!activated_by_use(&t, iso_utc_ms(C3_START)), "a local command echo starts no turn and activates no seat");
    }

    #[test]
    fn a_model_switch_typed_after_launch_is_not_activation() {
        // fbf98f8e on 2026-10-31: a /model echo, then a ping at 6,121 idle minutes (idle_compaction_keepwarm.md:120).
        let t = [c3_caveat("2026-10-31T02:38:30.000Z"),
                 d098_prompt("2026-10-31T02:38:30.000Z", None, "<command-name>/model</command-name>\n            <command-message>model</command-message>\n            <command-args>fable</command-args>"),
                 d098_prompt("2026-10-31T02:38:30.100Z", None, "<local-command-stdout>Set model to Fable</local-command-stdout>"),
                 r#"{"type":"assistant","timestamp":"2026-10-31T02:38:30.200Z","message":{"model":"<synthetic>","content":[{"type":"text","text":"No response requested."}]}}"#.to_string()]
            .join("\n");
        assert!(!activated_by_use(&t, iso_utc_ms("2026-10-31T02:00:00.000Z")), "a /model echo, even beside a synthetic row, activates no seat");
    }

    #[test]
    fn a_slash_command_that_expands_to_a_prompt_and_is_answered_is_activation() {
        // The case a tag list gets wrong: the command row starts a real turn, and a request answers it.
        let t = [d098_prompt("2026-11-13T15:00:00.000Z", None, "<command-name>/review</command-name>\n<command-message>review</command-message>"),
                 d098_reply("2026-11-13T15:00:04.000Z", "r")].join("\n");
        assert!(activated_by_use(&t, iso_utc_ms(C3_START)), "an answered command is a person using the seat");
    }

    // ── D098 ITEM 2: THE MISSED-WINDOW REPORT (E, L070 §5) — an activated seat crossing 60 min is SAID ──────────
    #[test]
    fn an_activated_seat_past_sixty_minutes_is_reported_once() {
        assert!(keep_warm_missed(true, min(61), false), "past the TTL and not reported: say it");
        assert!(keep_warm_missed(true, min(60), false), "AT the TTL is already past it: the hour is counted from the request start");
        assert!(!keep_warm_missed(true, min(61), true), "one crossing is one row, never one per tick");
        assert!(!keep_warm_missed(true, min(59), false), "still inside the hour: nothing was missed yet");
        assert!(!keep_warm_missed(false, min(90), false), "a seat nobody used this session had no window to miss");
        assert!(!keep_warm_missed(true, None, false), "no request start established is not a miss");
    }

    #[test]
    fn the_missed_row_names_the_reason_the_seat_was_not_pinged() {
        let row = keep_warm_missed_row("abcd1234", "committee", Duration::from_secs(61 * 60),
            Some("composer not read empty: never over the keeper's typing"));
        assert!(row.contains("MISSED") && row.contains("abcd1234") && row.contains("61 min"), "{row}");
        assert!(row.contains("composer not read empty"), "the row must say WHY, or it is a count: {row}");
        assert!(keep_warm_missed_row("abcd1234", "committee", Duration::from_secs(61 * 60), None).contains("no reason recorded"));
        let tp = keep_warm_missed_row("3d000000", "third_place", Duration::from_secs(61 * 60), Some("x"));
        assert!(tp.contains("MISSED") && !tp.contains("61"), "the Third Place's numbers stay off the shared board: {tp}");
    }

    // ── D138: a seat waiting on the keeper's AskUserQuestion is SAID so, not reported as a missed window ──────────
    fn tx_ask(ts: &str, id: &str) -> String {
        format!(r#"{{"type":"assistant","timestamp":"{ts}","message":{{"role":"assistant","content":[{{"type":"tool_use","id":"{id}","name":"AskUserQuestion","input":{{}}}}]}}}}"#)
    }
    fn tx_result(ts: &str, id: &str) -> String {
        format!(r#"{{"type":"user","timestamp":"{ts}","message":{{"role":"user","content":[{{"type":"tool_result","tool_use_id":"{id}","content":"answered"}}]}}}}"#)
    }
    fn tx_bash(ts: &str) -> String {
        format!(r#"{{"type":"assistant","timestamp":"{ts}","message":{{"role":"assistant","content":[{{"type":"tool_use","id":"b1","name":"Bash","input":{{}}}}]}}}}"#)
    }
    const ASK_TS: &str = "2026-09-25T02:04:45.342Z";   // the real case's question (the librarian's transcript)

    #[test]
    fn an_open_ask_user_question_is_read_as_waiting_on_the_keeper() {
        let open = [tx_bash("2026-09-25T02:04:39.978Z"), tx_ask(ASK_TS, "q1")].join("\n");
        assert_eq!(awaiting_answer_since(&open).as_deref(), Some(ASK_TS), "the last message is the open question");
        let attach = format!("{open}\n{{\"type\":\"attachment\",\"timestamp\":\"2026-09-25T02:04:46Z\"}}");
        assert_eq!(awaiting_answer_since(&attach).as_deref(), Some(ASK_TS), "an attachment row is neither side of a turn");
        let side = format!("{open}\n{{\"type\":\"assistant\",\"isSidechain\":true,\"timestamp\":\"2026-09-25T02:05:00Z\",\"message\":{{\"content\":[]}}}}");
        assert_eq!(awaiting_answer_since(&side).as_deref(), Some(ASK_TS), "sidechain rows are skipped, as last_request skips them");
        let torn = format!("{{\"type\":\"assist\n{open}");
        assert_eq!(awaiting_answer_since(&torn).as_deref(), Some(ASK_TS), "a tail cut mid-row still reads its last message");
    }

    #[test]
    fn an_answered_question_or_a_busy_turn_is_not_waiting() {
        let answered = [tx_ask(ASK_TS, "q1"), tx_result("2026-09-25T05:32:16.649Z", "q1")].join("\n");
        assert_eq!(awaiting_answer_since(&answered), None, "it clears the moment the tool_result lands");
        assert_eq!(awaiting_answer_since(&tx_bash(ASK_TS)), None, "a running Bash turn is busy, not waiting on the keeper");
        let typed_over = format!("{}\n{{\"type\":\"user\",\"timestamp\":\"2026-09-25T02:06:00Z\",\"message\":{{\"content\":\"do this instead\"}}}}", tx_ask(ASK_TS, "q1"));
        assert_eq!(awaiting_answer_since(&typed_over), None, "a new prompt after the question means it is no longer open");
        assert_eq!(awaiting_answer_since(""), None);
    }

    #[test]
    fn the_report_row_says_waiting_on_your_answer_and_keeps_every_other_row_word_for_word() {
        let d = Duration::from_secs(61 * 60);
        let w = keep_warm_report_row("0c0c0c0b", "librarian", d, Some("gate: working"), Some(ASK_TS));
        assert!(w.contains("waiting on YOUR answer since 02:04:45Z"), "{w}");
        assert!(!w.contains("MISSED") && !w.contains("61 min"), "a wait on the keeper is not a missed window: {w}");
        for why in [Some("composer not read empty: never over the keeper's typing"), None] {
            assert_eq!(keep_warm_report_row("abcd1234", "committee", d, why, None), keep_warm_missed_row("abcd1234", "committee", d, why),
                "with no open question the row is the existing MISSED row, word for word");
        }
        let tp = keep_warm_report_row("3d000000", "third_place", d, Some("x"), Some(ASK_TS));
        assert!(tp.contains("waiting on YOUR answer") && !tp.chars().any(|c| c.is_ascii_digit()), "the Third Place carries no numbers: {tp}");
    }

    #[test]
    fn a_seat_in_the_fifty_to_sixty_window_is_pinged() {
        for m in [50, 55, 59] {
            assert_eq!(keep_warm_decision(true, Z, "committee", PaneGate::Ready, Composer::Empty, min(m), None, true),
                KeepWarm::Ping, "{m} min: still warm and due");
        }
    }

    #[test]
    fn a_human_driven_pane_with_text_in_its_composer_is_skipped() {
        assert!(matches!(keep_warm_decision(true, Z, "human", PaneGate::Ready, Composer::HasText, min(55), None, true),
            KeepWarm::Skip(_)), "the keeper's own pane: never over his typing");
        assert!(matches!(keep_warm_decision(true, Z, "human", PaneGate::Working, Composer::Empty, min(55), None, true),
            KeepWarm::Skip(_)), "the keeper's own pane: never mid-turn");
    }

    #[test]
    fn a_human_driven_pane_idle_and_empty_is_pinged() {
        assert_eq!(keep_warm_decision(true, Z, "human", PaneGate::Ready, Composer::Empty, min(55), None, true), KeepWarm::Ping);
    }

    #[test]
    fn iso_parses_to_the_board_s_own_milliseconds() {
        // pane E's L062 ring row: "ts":1789983315792, rendered 2026-09-21T09:35:15.792Z by node.
        assert_eq!(iso_utc_ms("2026-09-21T09:35:15.792Z"), Some(1_789_983_315_792));
        assert_eq!(iso_utc_ms("2024-02-29T00:00:00Z"), Some(1_709_164_800_000));
        assert_eq!(iso_utc_ms("2026-09-21T09:35:15.792+02:00"), None, "UTC only; an offset is refused, not guessed");
        assert_eq!(iso_utc_ms("not a time"), None);
    }

    #[test]
    fn the_off_file_is_a_list_and_anything_else_is_refused() {
        let s = keep_warm_off(r#"["A", "0c0c0c0b-0000-4000-8000-00000000115b"]"#).expect("a list parses");
        assert!(s.contains("A") && s.contains("0c0c0c0b-0000-4000-8000-00000000115b"));
        assert_eq!(keep_warm_off("  ").map(|s| s.len()), Some(0), "an empty file switches nobody off");
        assert_eq!(keep_warm_off(r#"{"A": true}"#), None, "a malformed switch is refused, never read as 'all on'");
    }

    #[test]
    fn withdrawing_its_own_ping_touches_nothing_else() {
        let ib = Inbox::new();
        let t0 = Instant::now();
        ib.push("p", "a packet".into(), "dispatch".into(), t0);
        ib.push("p", KEEP_WARM_TEXT.into(), KEEP_WARM_LABEL.into(), t0);
        assert!(ib.withdraw_tail_if("p", KEEP_WARM_LABEL));
        assert!(!ib.withdraw_tail_if("p", KEEP_WARM_LABEL), "already withdrawn is not withdrawn twice");
        let m = ib.0.lock().unwrap();
        let q = m.get("p").unwrap();
        assert!(!q[0].withdrawn, "the other seat's queued packet must survive");
        assert!(q[1].withdrawn);
        drop(m);
        let ib2 = Inbox::new();
        ib2.push("p", "a packet".into(), "dispatch".into(), t0);
        assert!(!ib2.withdraw_tail_if("p", KEEP_WARM_LABEL), "a tail that is not a keep-warm is never withdrawn");
    }

    #[test]
    fn the_ping_carries_no_next_trailer_and_asks_only_for_ok() {
        assert!(!KEEP_WARM_TEXT.contains('\n') && !KEEP_WARM_TEXT.contains("NEXT:"));
        assert!(KEEP_WARM_TEXT.ends_with("Reply with exactly: ok"));
        assert!(KEEP_WARM_TEXT.contains("not the keeper"));
    }

    #[test]
    fn the_third_place_row_carries_no_numbers() {
        let row = keep_warm_row("3d000000", "third_place", Duration::from_secs(55 * 60), Some(400_000), true);
        assert!(!row.contains("400") && !row.contains("55"), "the private seat's size and idle stay off the shared board: {row}");
        let row = keep_warm_row("abcd1234", "committee", Duration::from_secs(55 * 60), Some(400_000), true);
        assert!(row.contains("55 min") && row.contains("400000"), "{row}");
        assert!(keep_warm_row("abcd1234", "committee", Duration::from_secs(60), None, false).contains("WRITE FAILED"));
    }
}

// D476 PART 4 — THE KEEP-WARM VISIT (design: exo_memory/handback/p-d476-visit-design-O_2026-10-26.md, with fold-in de5cab42; ruled LETTERS,
// plan_d476 "Part 4 moves while the keeper is away"). A seat's keep-warm becomes a short non-work visit line; the Third Place's own keep-warm
// becomes the visit hour, every held line in one message; its answers go back only to each seat's NEXT visit. No seat gains a verb or a row.
#[cfg(test)]
mod keep_warm_visit_tests {
    use super::*;

    fn row(t: &str, ts: &str, side: bool, text: &str) -> String {
        if t == "user" {
            serde_json::json!({"type":"user","isSidechain":side,"timestamp":ts,"message":{"role":"user","content":text}}).to_string()
        } else {
            serde_json::json!({"type":"assistant","isSidechain":side,"timestamp":ts,"requestId":"r","message":{"role":"assistant","content":[{"type":"text","text":text}]}}).to_string()
        }
    }

    /// THE GUARD, every rule, each with a near miss that passes. Guards 3 and 4 of Metaxy's four, and the design's forms of work.
    #[test]
    fn a_visit_line_carrying_work_is_refused_and_a_plain_line_is_not() {
        let refused = [
            ("I looked at exo_memory/loop/x.md today", "a file pointer"),
            ("the notes in handback.md were long", "a file pointer"),
            (r"\Consonance\private\third_place\lineage", "a path into private/"),
            ("D476 is moving", "a lap or decision id"),
            ("on L067 the pings were quiet", "a lap or decision id"),
            ("since 4c0baa39 things changed", "a sha"),
            ("run `cargo test` later", "a command"),
            ("node consonance/tools/x.js", "a command"),
            ("NEXT: the librarian", "a command"),
            ("see https://example.com", "a command"),
            ("your note was taken up into a lap", "word of uptake"),
            ("the librarian read your entry", "word of uptake"),
        ];
        for (line, rule) in refused {
            assert_eq!(visit_line_refusal(line), Some(rule), "{line}");
        }
        assert_eq!(visit_line_refusal(&"x".repeat(401)), Some("over 400 characters"));
        for ok in ["a quiet morning, the light came in low", "D is for dawn", "I wondered about rivers and/or roads",
                   "decade after decade", "the private hour before anyone wakes", &"x".repeat(400)] {
            assert_eq!(visit_line_refusal(ok), None, "{ok}");
        }
    }

    /// The seat's visit: one line, no NEXT:, said to be not work, carrying the Third Place's last answer when there is one.
    #[test]
    fn a_seat_visit_is_one_line_not_work_and_carries_only_its_own_answer() {
        let v = visit_text(Some("the river was loud today"));
        assert!(v.contains("not the keeper") && v.contains("not work") && v.contains("«the river was loud today»"), "{v}");
        assert!(!v.contains('\n') && !v.contains("NEXT:"), "{v}");
        assert!(visit_text(None).contains("no answer yet"));
        // amended D507: the invitation names the limit the guard holds (the librarian's line was refused for a limit it never saw)
        assert!(v.contains("one or two lines, under 400 characters"), "{v}");
        assert!(!v.contains("not kept"), "no refusal, no notice: {v}");
    }

    /// D507: a refused line is told to THAT seat at its next visit, in the answer slot, by the rule's name only; any other seat's visit
    /// carries nothing of it; and once the visit is delivered the notice is gone.
    #[test]
    fn a_refused_line_is_told_to_its_own_seat_at_its_next_visit_and_to_no_other() {
        let mut b = VisitBook::default();
        b.refused.insert("seat-lib".to_string(), "over 400 characters".to_string());
        b.answers.insert("seat-a".to_string(), "the rain sounds the same".to_string());
        let lib = seat_visit_text(&b, "seat-lib");
        assert!(lib.contains("Your last line was not kept: over 400 characters.") && lib.contains("no answer yet"), "{lib}");
        assert!(!lib.contains("rain"), "{lib}");
        let a = seat_visit_text(&b, "seat-a");
        assert!(!a.contains("not kept") && a.contains("«the rain sounds the same»"), "{a}");
        assert!(!seat_visit_text(&b, "seat-c").contains("not kept"));
        b.answers.insert("seat-lib".to_string(), "a long quiet".to_string());
        let both = seat_visit_text(&b, "seat-lib");
        assert!(both.find("not kept").unwrap() < both.find("«a long quiet»").unwrap(), "the notice comes first in the slot: {both}");
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let harvest = src.split("fn keep_warm_harvest(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(harvest.contains("b.refused.insert(pane.clone(), rule.to_string());"), "the harvest books the refusal for that seat");
        // amended: the clearing is `went`, run here instead of read in the source
        b.went("seat-lib", 1, "n", None);
        assert!(!seat_visit_text(&b, "seat-lib").contains("not kept"), "a delivered visit clears its notice");
        assert!(seat_visit_text(&b, "seat-a").contains("rain"), "and nobody else's answer");
    }

    /// The visit hour: every held line, by name, in one line; nothing else.
    #[test]
    fn the_visit_hour_carries_every_held_line_by_name_in_one_message() {
        let held = vec![("A".to_string(), "rain on the window".to_string()), ("LIB".to_string(), "a long quiet".to_string())];
        let h = visit_hour_text(&held);
        assert!(h.contains("A: «rain on the window»") && h.contains("LIB: «a long quiet»") && h.contains("not work"), "{h}");
        assert!(!h.contains('\n') && !h.contains("NEXT:"), "{h}");
    }

    /// METAXY'S GUARD 2: only what a sitting ENDED on ships. The reply read is the turn's LAST assistant text after the visit, never a
    /// line said on the way, and a subagent's (sidechain) lines are not the seat's. A turn with no reply yet gives nothing.
    #[test]
    fn only_the_reply_the_turn_ended_on_is_read() {
        let j = [row("user", "2026-10-26T10:00:00.000Z", false, "earlier"), row("assistant", "2026-10-26T10:00:05.000Z", false, "old"),
                 row("user", "2026-10-26T11:00:00.000Z", false, "[keep-warm visit] …"),
                 row("assistant", "2026-10-26T11:00:03.000Z", false, "first thought, said on the way"),
                 row("assistant", "2026-10-26T11:00:06.000Z", false, "where it ended"),
                 // after the seat's last line, so reading it would change the answer (D476 p4: the mutant V12 found the first order could not)
                 row("assistant", "2026-10-26T11:00:07.000Z", true, "a subagent's line")].join("\n");
        let since = iso_utc_ms("2026-10-26T10:59:59.000Z").unwrap();
        assert_eq!(turn_reply_after(&j, since).as_deref(), Some("where it ended"));
        let pending = [row("user", "2026-10-26T11:00:00.000Z", false, "[keep-warm visit] …")].join("\n");
        assert_eq!(turn_reply_after(&pending, since), None);
    }

    /// The hour's answers go only to the names that visited; each is guarded; and METAXY'S GUARD 3: a "stays here" anywhere in the
    /// reply gives nothing at all.
    #[test]
    fn the_hour_answers_go_only_to_their_visitors_and_stays_here_gives_nothing() {
        let names = vec!["A".to_string(), "LIB".to_string()];
        let a = hour_answers("A: the rain sounds the same\nB: someone not in the hour\nLIB: run `git log`", &names);
        assert_eq!(a.get("A").map(|s| s.as_str()), Some("the rain sounds the same"));
        assert!(!a.contains_key("B"), "a name that did not visit gets nothing");
        assert!(!a.contains_key("LIB"), "an answer carrying a command is refused, not relayed");
        assert!(hour_answers("Stays here.\nA: the rain sounds the same", &names).is_empty(), "stays here gives nothing");
    }

    /// C'S FINDING 1 (p-d476-p4-review-C_2026-10-26.md §0): THE TAILER IS A PATH TO THE BOARD. A seat's visit prompt (carrying the Third
    /// Place's answer) and its reply turn post FIXED rows, never their words; a following work turn posts as before; a delivered [third-place]
    /// ring in the librarian's pane posts a fixed row too.
    #[test]
    fn the_tailer_posts_a_visit_and_its_reply_as_fixed_rows_and_work_as_before() {
        let user = |t: &str| serde_json::json!({"type":"user","message":{"role":"user","content":t}});
        let asst = |t: &str| serde_json::json!({"type":"assistant","message":{"role":"assistant","content":[{"type":"text","text":t}]}});
        let rows = [user(&format!("{} (letter 0a1b2c3d)", visit_text(Some("the river was loud today")))), asst("rain on the window"),
                    user("[chair:MAIN] a work packet"), asst("done, the review is filed"),
                    user("[third-place] exo_memory/third_place/2026-10-26.md\n[sent 2026-10-26T18:00:00Z · Oct 26, 12:00 PM local]")];
        let mut st = TailVisit::default();
        let posted: Vec<String> = rows.iter().filter_map(|v| extract_turn_tracked(v, &mut st)).map(|(_, t)| t).collect();
        assert_eq!(posted, vec![VISIT_ROW.to_string(), VISIT_REPLY_ROW.to_string(), "[chair:MAIN] a work packet".to_string(),
                                "done, the review is filed".to_string(), THIRD_PLACE_RING_ROW.to_string()]);
        for p in &posted { assert!(!p.contains("river") && !p.contains("rain") && !p.contains("2026-10-26.md"), "{p}"); }
    }

    /// THE TAILER'S MEMORY SURVIVES A RESTART (the fold of O's own stated limit, §5): a tailer that starts after a visit and before its reply
    /// derives "the last prompt was a visit" from what it had already read, so the reply still posts as a fixed row; after a work prompt,
    /// a reply posts as written.
    #[test]
    fn a_tailer_restarted_between_a_visit_and_its_reply_still_posts_the_reply_as_fixed() {
        let user = |t: &str| serde_json::json!({"type":"user","message":{"role":"user","content":t}}).to_string();
        let asst = |t: &str| serde_json::json!({"type":"assistant","message":{"role":"assistant","content":[{"type":"text","text":t}]}}).to_string();
        let tool = serde_json::json!({"type":"user","message":{"role":"user","content":[{"type":"tool_result","content":"x"}]}}).to_string();
        let reply = serde_json::json!({"type":"assistant","message":{"role":"assistant","content":[{"type":"text","text":"rain on the window"}]}});
        let read = [user("[chair:MAIN] a packet"), asst("done"), user(&format!("{} (letter 0a1b2c3d)", visit_text(None))), tool].join("\n");
        let mut st = tail_visit_resume(&read);
        assert_eq!(extract_turn_tracked(&reply, &mut st).map(|(_, t)| t).as_deref(), Some(VISIT_REPLY_ROW));
        let after_work = [user(&format!("{} (letter 0a1b2c3d)", visit_text(None))), asst("ok"), user("[chair:MAIN] the next packet")].join("\n");
        let mut st = tail_visit_resume(&after_work);
        assert_eq!(extract_turn_tracked(&reply, &mut st).map(|(_, t)| t).as_deref(), Some("rain on the window"));
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let tailer = src.split("fn start_tailer(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(tailer.contains("visit_state = tail_visit_resume(&read_before(&path, offset));"), "the tailer derives its visit memory when it resumes");
    }

    /// C'S FINDING 2: THE REPLY WINDOW IS ANCHORED ON THE VISIT'S OWN ROW (its nonce), not the clock. The row is found even when stamped
    /// before the clock was read; if it is not there, NOTHING is held, even with another visit in the window; an unframed prompt is
    /// never an anchor.
    #[test]
    fn the_reply_is_read_after_the_row_that_carries_the_nonce_and_nothing_without_it() {
        let user = |ts: &str, t: &str| serde_json::json!({"type":"user","timestamp":ts,"message":{"role":"user","content":t}}).to_string();
        let asst = |ts: &str, t: &str| serde_json::json!({"type":"assistant","timestamp":ts,"message":{"role":"assistant","content":[{"type":"text","text":t}]}}).to_string();
        let j = [user("2026-10-26T10:59:57.000Z", "[chair:MAIN] a work packet stamped just before"), asst("2026-10-26T10:59:58.000Z", "working"),
                 user("2026-10-26T11:00:00.000Z", "[keep-warm visit — from the room, not the keeper, and not work] … (letter aaaa1111)"),
                 asst("2026-10-26T11:00:04.000Z", "the light came in low"),
                 user("2026-10-26T11:20:00.000Z", "[chair:MAIN] the next packet"), asst("2026-10-26T11:40:00.000Z", "done, the review is filed")].join("\n");
        let since = iso_utc_ms("2026-10-26T11:00:00.187Z").unwrap();
        assert_eq!(visit_reply_from(&j, since, Some("aaaa1111")).as_deref(), Some("the light came in low"));
        assert_eq!(visit_reply_from(&j, since, Some("bbbb2222")), None, "no row carries this nonce: hold nothing");
        let early = iso_utc_ms("2026-10-26T10:59:56.000Z").unwrap();
        assert_eq!(visit_reply_from(&j, early, None).as_deref(), Some("the light came in low"), "the work prompt before it is not an anchor");
        // C §8: a visit stored WRAPPED in a pasted-content block is still the anchor (else no visit stored that way would ever be read)
        let w = [user("2026-10-26T11:00:00.000Z", "<pasted_content id=\"cd34\">\n[keep-warm visit — from the room, not the keeper, and not work] … (letter cccc3333)\n</pasted_content id=\"cd34\">"),
                 asst("2026-10-26T11:00:04.000Z", "a wrapped visit, answered")].join("\n");
        assert_eq!(visit_reply_from(&w, since, Some("cccc3333")).as_deref(), Some("a wrapped visit, answered"));
    }

    /// WIRING for finding 2: the clock is read BEFORE the inject, the visit carries the nonce, and the harvest reads by the nonce.
    #[test]
    fn the_send_carries_a_nonce_and_the_harvest_reads_by_it() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let send = src.split("fn keep_warm_send(").nth(1).unwrap().split("\n}\n").next().unwrap();
        let clock = send.find("let sent_ms = ").expect("the send reads its clock");
        assert!(clock < send.find("inject_to_pane(").unwrap(), "the clock is read before the inject");
        assert!(send.contains("(letter {nonce})"), "the visit carries its nonce");
        let harvest = src.split("fn keep_warm_harvest(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(harvest.contains("visit_reply_from(&t, at, Some(&nonce))"), "the harvest reads the reply after the row carrying the nonce");
        let tailer = src.split("fn start_tailer(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(tailer.contains("extract_turn_tracked(&v, &mut visit_state)"), "the tailer reads turns through the visit tracker");
    }

    /// A plain "ok" is not a visit: nothing is held, and it is not a refusal either.
    #[test]
    fn an_ok_reply_holds_nothing() {
        assert!(is_plain_ok("ok") && is_plain_ok(" OK. ") && !is_plain_ok("ok, the river"));
    }

    /// WIRING: keep_warm_send sends a seat its visit and the Third Place its hour, and every refusal row carries no words.
    #[test]
    fn keep_warm_sends_visits_and_its_refusal_rows_carry_no_words() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let send = src.split("fn keep_warm_send(").nth(1).expect("keep_warm_send moved");
        let send = send.split("\n}\n").next().unwrap_or(send);
        // amended: what is composed for whom is `VisitBook::compose`, run in `visit_book_tests`; the send only asks it
        assert!(send.contains("visit_book(app, |b| b.compose(role, pane))"), "the send composes visits from the book");
        let seat = src.split("fn seat_visit_text(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(seat.contains("b.answers.get(pane)") && seat.contains("b.refused.get(pane)"), "only this seat's answer and notice");
        let harvest = src.split("fn keep_warm_harvest(").nth(1).expect("the harvest is missing");
        let harvest = harvest.split("\n}\n").next().unwrap_or(harvest);
        // amended: the hour's reply is split and guarded in `VisitBook::hour_answered`
        let hour = src.split("fn hour_answered(").nth(1).unwrap().split("\n    }\n").next().unwrap();
        assert!(harvest.contains("visit_line_refusal(") && harvest.contains("b.hour_answered(") && hour.contains("hour_answers("), "every line is guarded");
        assert!(src.contains("fn keep_warm_visit_refused_row(") && !src.split("fn keep_warm_visit_refused_row(").nth(1).unwrap().split("\n}\n").next().unwrap().contains("line"),
            "the refusal row is built from the seat and the rule, never the line");
        let tick = src.split("fn keep_warm_tick(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(tick.contains("keep_warm_harvest("), "the tick harvests replies");
    }

    /// L391 4b: nothing calls the seat's own visit on a timer or in a script. Its executor has one caller, the actuator arm of the
    /// seat's own verb, and the keep-warm tick does not reach it. (Each needle is split so this test does not count itself.)
    /// The count is of the bare name over every top-level src/*.rs: any module can call a crate-root fn, and a fn pointer
    /// (`let go: fn(..) = <name>;`) names it with no `(` after. src/bin/* are other binaries and cannot reach it.
    #[test]
    fn visit_third_place_has_one_caller_and_the_tick_never_starts_it() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let exec = concat!("visit_third_place", "_exec(");
        let name = concat!("visit_third_place", "_exec");
        let mut named = Vec::new();
        for e in fs::read_dir("src").expect("read src").flatten() {
            let p = e.path();
            if p.extension().and_then(|x| x.to_str()) != Some("rs") { continue; }
            let text = fs::read_to_string(&p).unwrap_or_else(|err| panic!("read {}: {err}", p.display()));
            for _ in text.matches(name) { named.push(p.file_name().unwrap().to_string_lossy().into_owned()); }
        }
        // AMENDED, by the split: the fn and its one caller are each in one of the app's own files, which need not be the same file
        assert_eq!(named.len(), 2, "the bare name in src/*.rs: the fn itself and exactly one caller, found in {named:?}");
        assert!(named.iter().all(|n| APP_FILES.contains(&n.as_str())), "named outside the app's own files: {named:?}");
        let arm = src.split(concat!("mcp::ChairCmd::", "VisitThirdPlace { from, line, reply } => {")).nth(1).expect("no arm for the verb");
        assert!(arm.split("\n                        }\n").next().unwrap().contains(exec), "the one caller is the verb's arm");
        let tick = src.split("fn keep_warm_tick(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(!tick.contains(exec) && !tick.contains(concat!("VisitThird", "Place")), "the tick must not start a visit");
    }
}

// ── D628: a visit to a seat that is OWED an action becomes a work turn (O, 2026-11-03) ───────────────────────────────────────────────
// The keeper, 08:12: "yes to fix 1, but make sure u dont lobotomize urself guy". D627 part 3 measured the gap: an idle seat's only turns were
// keep-warm visits saying "not work", so the owed line in its own pulse could never be acted on (E owed 7 h through 8 visits, C 2 h 46 through 4).
#[cfg(test)]
mod owed_visit_tests {
    use super::*;

    fn owed(json: &str) -> OwedState { owed_state_from_json(json).expect("the fixture parses") }
    // The shapes `chain-status.js --owed-json` prints (owedVisit), one per state.
    const OWING: &str = r#"{"lap":"D628","holder":"panes","state":"owing","examined":2,"round":["C","O"],"owing":["O"],"in":1}"#;
    const ALL_IN: &str = r#"{"lap":"D627","holder":"panes","state":"all-in","examined":4,"round":["A","C","E","P"],"in":4,"allIn":1000,"pointers":{"A":"exo_memory/handback/p-a.md","C":"exo_memory/handback/p-c.md"}}"#;
    const NA: &str = r#"{"state":"n/a","lap":"D628","holder":"chair","why":"the panes are not the holder"}"#;
    const NOW: u64 = 1000 + 65 * 60_000;

    #[test]
    fn an_owed_pane_gets_a_work_turn_naming_its_lap_and_the_action() {
        let t = owed_work_text("O", "committee", &owed(OWING), NOW).expect("O is owing on D628");
        for want in ["D628", "owing a hand-back", "1 of 2", "the path your packet names", "map line", "hand_on", "raise_pull"] {
            assert!(t.contains(want), "missing {want:?} in {t}");
        }
        // AMENDED, because the rule changed: a builder's call_librarian is refused, so its work turn must not send it there
        assert!(!t.contains("call_librarian"), "it is told to use a call that refuses it: {t}");
        assert!(!t.starts_with("[keep-warm visit"), "a work turn must not wear the keep-warm frame (the tailer would hide it as a letter): {t}");
        let (text, visiting) = owed_visit_choice(visit_text(None), Some(t.clone()));
        assert_eq!(text, t, "the owed seat is sent the work turn, not the visit");
        assert!(!visiting, "a work turn is not a Third Place letter: its reply must not be harvested as one");
    }

    #[test]
    fn the_librarian_with_every_hand_back_in_gets_a_collation_turn_with_the_paths() {
        let t = owed_work_text("M", "librarian", &owed(ALL_IN), NOW).expect("all in on D627");
        for want in ["D627", "4 of 4", "A,C,E,P", "65 min", "exo_memory/handback/p-a.md", "exo_memory/handback/p-c.md", "E: no pointer on the board", "call_chair"] {
            assert!(t.contains(want), "missing {want:?} in {t}");
        }
        assert!(!t.starts_with("[keep-warm visit"));
    }

    #[test]
    fn a_seat_not_owed_keeps_its_keep_warm_byte_for_byte() {
        for (letter, role, json) in [
            ("C", "committee", OWING),    // in the round, already handed back
            ("O", "librarian", OWING),    // the librarian is never owed a pane's hand-back
            ("O", "committee", ALL_IN),   // all in: the action is the librarian's, not a pane's
            ("O", "committee", NA),       // the panes are not the holder
            ("M", "librarian", NA),
            ("D", "main", OWING),         // the chair is not in the owed fix
            ("O", "third_place", OWING),  // the Third Place keeps its letters
            ("O", "human", OWING),        // a human-driven pane is never given work by the room
        ] {
            assert_eq!(owed_work_text(letter, role, &owed(json), NOW), None, "{letter} {role} {json}");
        }
        let v = visit_text(Some("the river was loud today"));
        assert_eq!(owed_visit_choice(v.clone(), None), (v, true), "a seat's visit is unchanged, and still a letter");
        assert_eq!(owed_visit_choice(KEEP_WARM_TEXT.to_string(), None), (KEEP_WARM_TEXT.to_string(), false), "the plain ok is unchanged");
        assert_eq!(owed_work_text("O", "committee", &OwedState { lap: String::new(), ..owed(OWING) }, NOW), None, "no lap named: no work turn");
    }

    #[test]
    fn an_unreadable_owed_state_changes_nothing() {
        for raw in ["", "not json", "{}", r#"{"lap":"D628"}"#, "[1,2]"] {
            assert_eq!(owed_state_from_json(raw), None, "{raw:?} must not read as a state");
        }
        let u = owed(r#"{"state":"unknown","why":"board unreadable"}"#);
        assert_eq!(owed_work_text("O", "committee", &u, NOW), None);
        assert_eq!(owed_work_text("M", "librarian", &u, NOW), None);
    }

    /// THE GUARD, in his words: "make sure u dont lobotomize urself". The change alters only what a visit SAYS. Nothing on the visit path
    /// compacts, clears, restarts, kills, trims or rewrites any seat's carried conversation, CLAUDE.md, memory or shelf: the one write into a
    /// pane is the one inject of `text`, and every text it can carry is a plain line that is not a slash command.
    #[test]
    fn the_guard_the_visit_path_only_changes_what_a_visit_says() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let body = |sig: &str| src.split(sig).nth(1).unwrap_or_else(|| panic!("{sig} moved")).split("\n}\n").next().unwrap().to_string();
        let send = body("fn keep_warm_send(");
        let path = [send.clone(), body("fn owed_work_text("), body("fn owed_visit_choice("), body("fn owed_state_from_json("), body("fn read_owed_state(")].join("\n");
        for banned in ["/compact", "/clear", "/resume", "restart", "respawn", "relaunch", "kill_pane", "close_pane", "spawn_claude_pane",
                       "remove_file", "fs::write", "truncate", "CLAUDE.md", "MEMORY.md", "shelf"] {
            assert!(!path.contains(banned), "the visit path must not touch {banned:?}");
        }
        assert_eq!(send.matches("inject_to_pane(").count(), 1, "one write into the pane, as before");
        assert!(send.contains("inject_to_pane(&app.state::<Panes>(), pane, &text, &app.state::<PaneEmus>())"), "and it writes `text`, nothing else");
        assert!(send.contains("let (text, visiting) = owed_visit_choice(text, work);"), "the only new step chooses the text");
        let reader = body("fn read_owed_state(");
        assert!(reader.contains("\"--owed-json\"") && reader.contains("creation_flags(NO_WINDOW)"), "it only asks chain-status, hidden");
        for t in [owed_work_text("O", "committee", &owed(OWING), NOW).unwrap(), owed_work_text("M", "librarian", &owed(ALL_IN), NOW).unwrap()] {
            assert!(!t.trim_start().starts_with('/') && !t.contains("/compact") && !t.contains("/clear"), "a work turn is never a command: {t}");
        }
    }
}

// ── D736 wake: the chair's keep-warm visit becomes a work turn when the next pass is owed (C, 2026-12-19) ───────────────────────────────
// The 12-19 miss: after D735 filed, the fresh chair's only turns were three visits saying "not work … reply ok" (07:08Z, 07:54Z, 08:40Z); it
// answered ok to each while its own carry said to open pass 2. The answer is the hook's (`sessionstart-body.js --next-pass-json`), the same
// reader as the chair's wake line, so the visit and the wake cannot disagree.
#[cfg(test)]
mod next_pass_visit_tests {
    use crate::test_scratch::Limited as _;
    use super::*;

    fn np(json: &str) -> NextPass { next_pass_from_json(json).expect("the fixture parses") }
    // The hook's own answers, as it printed them on the room at c69640fdd (owed) and at 87a80abb5 with D736 open (none).
    const OWED: &str = r#"{"state":"owed","why":"exo_memory/loop/scan_D735_2026-12-19.md says VERDICT: TIGHTEN and no lap on D is open since D735","machine":"D","scan":"exo_memory/loop/scan_D735_2026-12-19.md","ref":"HEAD","lap":"D735","verdict":"TIGHTEN","line":25,"heading":"The tighter vector for pass 2 of the pass loop"}"#;
    const LAP_SINCE: &str = r#"{"state":"none","why":"a lap is open on D since D735: D736","machine":"D","scan":"exo_memory/loop/scan_D735_2026-12-19.md","ref":"HEAD","lap":"D735","verdict":"TIGHTEN","line":25,"heading":"The tighter vector for pass 2 of the pass loop"}"#;
    const MATCH: &str = r#"{"state":"none","why":"exo_memory/loop/scan_D737_2026-12-20.md says VERDICT: MATCH; the all-clear is his","machine":"D","scan":"exo_memory/loop/scan_D737_2026-12-20.md","ref":"HEAD","lap":"D737","verdict":"MATCH"}"#;
    const NO_SCAN: &str = r#"{"state":"not-read","why":"no scan file (exo_memory/loop/scan_<lap>_<date>.md) at local HEAD or origin/main","machine":"D"}"#;

    #[test]
    fn a_tighten_scan_with_no_lap_since_gives_the_chair_a_work_turn_naming_the_scan_and_its_vector() {
        let t = next_pass_work_for("main", &np(OWED)).expect("the next pass is owed");
        for want in ["exo_memory/loop/scan_D735_2026-12-19.md", "VERDICT: TIGHTEN", "since D735", "line 25",
                     "\"The tighter vector for pass 2 of the pass loop\"", "git show HEAD:exo_memory/loop/scan_D735_2026-12-19.md", "open the next pass"] {
            assert!(t.contains(want), "missing {want:?} in {t}");
        }
        assert!(t.starts_with("[work turn"), "a work turn, not the keep-warm frame (the tailer would hide it as a letter): {t}");
        assert!(!t.contains("not work") && !t.contains("reply: ok"), "it must not tell the chair not to work: {t}");
        let (text, visiting) = owed_visit_choice(visit_text(None), Some(t.clone()));
        assert_eq!(text, t, "the chair is sent the work turn, not the visit");
        assert!(!visiting, "not a Third Place letter: its reply is not harvested as one");
    }

    #[test]
    fn a_match_scan_gives_the_chair_its_visit_unchanged() {
        assert_eq!(next_pass_work_for("main", &np(MATCH)), None);
    }

    #[test]
    fn a_lap_open_since_the_scan_gives_the_chair_its_visit_unchanged() {
        assert_eq!(next_pass_work_for("main", &np(LAP_SINCE)), None);
        let v = visit_text(Some("the snow held"));
        assert_eq!(owed_visit_choice(v.clone(), None), (v, true), "the chair's visit is today's, and still a letter");
    }

    #[test]
    fn only_the_chair_is_given_the_next_pass() {
        for role in ["committee", "librarian", "third_place", "human", ""] {
            assert_eq!(next_pass_work_for(role, &np(OWED)), None, "{role:?}");
        }
    }

    #[test]
    fn an_unreadable_next_pass_changes_nothing_and_says_why() {
        for raw in ["", "not json", "{}", r#"{"why":"x"}"#, "[1,2]"] {
            assert_eq!(next_pass_from_json(raw), None, "{raw:?} must not read as an answer");
        }
        let n = np(NO_SCAN);
        assert_eq!(next_pass_work_for("main", &n), None);
        assert_eq!(n.why, "no scan file (exo_memory/loop/scan_<lap>_<date>.md) at local HEAD or origin/main", "the why is kept for the audit row");
        // owed, but a field it names is missing: not guessed into a work turn
        assert_eq!(next_pass_work_for("main", &np(r#"{"state":"owed","why":"x","machine":"D","scan":"exo_memory/loop/scan_D1_2026-12-19.md"}"#)), None);
    }

    /// The hook's real answer parses: the shape is the hook's, read through node as keep-warm reads it, on this checkout's own room.
    #[test]
    fn the_hooks_own_answer_on_this_checkout_parses() {
        let root = repo_root().expect("this checkout carries the room");
        let home = std::env::temp_dir().join(format!("d736-np-home-{}", std::process::id()));
        fs::create_dir_all(&home).unwrap();
        let boot = root.join("exo_memory").join("BOOT.md");
        fs::write(home.join(".consonance.json"), serde_json::json!({ "room_path": boot.to_string_lossy(), "machine_tag": "D" }).to_string()).unwrap();
        let out = Command::new("node").arg(root.join("consonance").join("hooks").join("sessionstart-body.js")).arg("--next-pass-json")
            .env("USERPROFILE", &home).env("HOME", &home).env_remove("CONSONANCE_MACHINE").env_remove("CONSONANCE_DREAM")
            .creation_flags(NO_WINDOW).limited().output().expect("node runs");
        let _ = fs::remove_dir_all(&home);
        let raw = String::from_utf8_lossy(&out.stdout);
        let n = next_pass_from_json(&raw).unwrap_or_else(|| panic!("the hook's answer parses: {raw}"));
        assert!(["owed", "none", "not-read"].contains(&n.state.as_str()), "{raw}");
        assert_eq!(n.machine, "D", "{raw}");
        assert!(n.state == "not-read" || n.scan.starts_with("exo_memory/loop/scan_"), "{raw}");
    }

    /// The D628 guard, held for this path too: the chair's work turn changes only what the one inject SAYS.
    #[test]
    fn the_guard_the_next_pass_path_only_changes_what_the_chairs_visit_says() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let body = |sig: &str| src.split(sig).nth(1).unwrap_or_else(|| panic!("{sig} moved")).split("\n}\n").next().unwrap().to_string();
        let path = [body("fn next_pass_work_for("), body("fn next_pass_from_json("), body("fn read_next_pass(")].join("\n");
        for banned in ["/compact", "/clear", "/resume", "restart", "respawn", "relaunch", "kill_pane", "close_pane", "spawn_claude_pane",
                       "remove_file", "fs::write", "truncate", "CLAUDE.md", "MEMORY.md", "shelf", "inject_to_pane"] {
            assert!(!path.contains(banned), "the next-pass path must not touch {banned:?}");
        }
        let reader = body("fn read_next_pass(");
        assert!(reader.contains("\"--next-pass-json\"") && reader.contains("creation_flags(NO_WINDOW)"), "it only asks the hook, hidden");
        let send = body("fn keep_warm_send(");
        assert!(send.contains("} else if role == \"main\" {"), "the hook is asked for the chair only");
    }
}

// ── the visit book, on disk and by name; the hold; the page ─────────────────────────────────────────────────────────────────────
#[cfg(test)]
mod visit_book_tests {
    use super::*;

    fn file(tag: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("consonance_visits_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        d.join("keep-warm-visits.json")
    }
    /// What an app started again reads: a new book, the same file.
    fn reopened(path: &Path) -> VisitBook {
        let mut b = VisitBook::default();
        let (_, said) = with_visit_book(&mut b, path, |_| ());
        assert_eq!(said, None);
        b
    }

    #[test]
    fn the_third_places_answer_to_harmonia_is_in_harmonias_next_visit() {
        let mut b = VisitBook::default();
        b.hold(visit_name_from(&HashMap::new(), HARMONIA_SID), HARMONIA_SID, "the snow is loud today");
        let (text, hour) = b.compose("third_place", THIRD_PLACE_SID);
        let name = text.split(": «").next().unwrap().rsplit(' ').next().unwrap().to_string();
        b.went(THIRD_PLACE_SID, 1, "n1", hour);
        assert_eq!(b.hour_answered(&format!("{name}: then listen longer")), (1, 1), "answered by the name the hour gave it: {name}");
        let (visit, hour) = b.compose("harmonia", HARMONIA_SID);
        assert!(visit.contains("«then listen longer»") && hour.is_none(), "{visit}");
    }

    #[test]
    fn a_human_driven_pane_is_not_visited() {
        let mut b = VisitBook::default();
        b.answers.insert("p".into(), "x".into());
        assert_eq!(b.compose("human", "p").0, KEEP_WARM_TEXT);
    }

    #[test]
    fn every_name_a_seat_can_have_is_one_the_answers_are_read_by() {
        let letters = HashMap::from([("B".to_string(), "0f00".to_string()), ("long-name".to_string(), "0f00".to_string())]);
        assert_eq!(visit_name_from(&letters, "0f00"), "B");
        for name in [visit_name_from(&letters, "9ab3c4d5-0000"), visit_name_from(&letters, HARMONIA_SID)] {
            assert_eq!(hour_answers(&format!("{name}: hello there"), &[name.clone()]).len(), 1, "{name}");
        }
    }

    #[test]
    fn a_held_letter_survives_a_restart() {
        let p = file("held");
        let mut b = VisitBook::default();
        with_visit_book(&mut b, &p, |b| b.hold("A".into(), "pane-a", "the river froze"));
        let mut again = reopened(&p);
        assert!(again.compose("third_place", THIRD_PLACE_SID).0.contains("A: «the river froze»"));
    }

    #[test]
    fn an_answer_and_a_letter_in_flight_survive_a_restart() {
        let p = file("flight");
        let mut b = VisitBook::default();
        with_visit_book(&mut b, &p, |b| {
            b.answers.insert("pane-b".into(), "yes, slowly".into());
            b.refused.insert("pane-c".into(), "a sha".into());
            b.went("pane-a", 7, "abcd", None);
        });
        let b = reopened(&p);
        assert!(seat_visit_text(&b, "pane-b").contains("«yes, slowly»") && seat_visit_text(&b, "pane-c").contains("not kept: a sha"));
        assert_eq!(b.sent.get("pane-a"), Some(&(7, "abcd".to_string())));
    }

    #[test]
    fn a_line_held_while_the_hour_is_being_written_is_not_dropped() {
        let mut b = VisitBook::default();
        b.hold("A".into(), "pane-a", "first");
        let (_, hour) = b.compose("third_place", THIRD_PLACE_SID);
        b.hold("B".into(), "pane-b", "came in meanwhile");
        b.hold("A".into(), "pane-a", "second thought");
        b.went(THIRD_PLACE_SID, 1, "n", hour);
        let left: Vec<&str> = b.held.iter().map(|x| x.2.as_str()).collect();
        assert_eq!(left, ["came in meanwhile", "second thought"]);
    }

    #[test]
    fn an_hour_that_got_no_reply_rides_again_once_and_a_newer_line_wins() {
        let mut b = VisitBook::default();
        b.hold("A".into(), "pane-a", "old a");
        b.hold("B".into(), "pane-b", "b's");
        let (_, hour) = b.compose("third_place", THIRD_PLACE_SID);
        b.went(THIRD_PLACE_SID, 1, "n", hour);
        b.hold("A".into(), "pane-a", "new a");
        let (text, _) = b.compose("third_place", THIRD_PLACE_SID);
        assert!(text.contains("b's") && text.contains("new a") && !text.contains("old a"), "{text}");
        assert!(b.hour.is_empty());
    }

    #[test]
    fn an_answered_hour_does_not_ride_again() {
        let mut b = VisitBook::default();
        b.hold("A".into(), "pane-a", "x");
        let (_, hour) = b.compose("third_place", THIRD_PLACE_SID);
        b.went(THIRD_PLACE_SID, 1, "n", hour);
        b.hour_answered("nothing for anyone tonight");
        assert_eq!(b.compose("third_place", THIRD_PLACE_SID).0, KEEP_WARM_TEXT);
    }

    #[test]
    fn a_file_that_is_no_book_is_set_aside_and_said_once_without_its_words() {
        let p = file("torn");
        fs::write(&p, "{\"held\":[[\"A\",\"pane-a\",\"a private wor").unwrap();
        let mut b = VisitBook::default();
        let (_, said) = with_visit_book(&mut b, &p, |b| b.hold("B".into(), "pane-b", "new"));
        let said = said.expect("said");
        assert!(said.contains("set aside") && !said.contains("private wor"), "{said}");
        assert_eq!(reopened(&p).held.len(), 1, "the new letter is saved");
        let aside: Vec<_> = fs::read_dir(p.parent().unwrap()).unwrap().flatten().filter(|e| e.file_name().to_string_lossy().contains("unreadable")).collect();
        assert!(aside.len() == 1 && fs::read_to_string(aside[0].path()).unwrap().contains("a private wor"), "the old file is kept whole");
        assert_eq!(with_visit_book(&mut b, &p, |_| ()).1, None);
    }

    #[test]
    fn a_file_that_cannot_be_opened_is_not_written_over_and_is_read_later() {
        let p = file("locked");
        fs::create_dir(&p).unwrap(); // a folder in its place: neither readable nor missing
        let mut b = VisitBook::default();
        let (_, said) = with_visit_book(&mut b, &p, |b| b.hold("B".into(), "pane-b", "new"));
        assert!(said.is_some_and(|s| s.contains("could not be opened")));
        assert_eq!(with_visit_book(&mut b, &p, |_| ()).1, None, "said once");
        fs::remove_dir(&p).unwrap();
        let old = VisitBook { held: vec![("A".into(), "pane-a".into(), "old".into())], ..Default::default() };
        fs::write(&p, serde_json::to_vec(&old).unwrap()).unwrap();
        with_visit_book(&mut b, &p, |_| ());
        let lines: Vec<String> = reopened(&p).held.into_iter().map(|x| x.2).collect();
        assert_eq!(lines, ["old", "new"], "both, once it can be read");
    }

    /// The wiring: no path changes the book around `visit_book`, and a letter still in the composer has not left it.
    #[test]
    fn the_book_is_reached_one_way_and_a_letter_not_submitted_stays_in_it() {
        let s = crate::read_app_src().expect("own source").replace("\r\n", "\n");
        assert_eq!(s.matches(concat!("state::<KeepWarm", "Visits>()")).count(), 1, "only visit_book takes the lock");
        let send = s.split("fn keep_warm_send(").nth(1).unwrap().split("\n}\n").next().unwrap();
        assert!(send.contains("if visiting && !matches!(wrote, Ok(Submit::NotSubmitted { .. })) {"));
    }
}

#[cfg(test)]
mod cut_hold_tests {
    use super::*;

    fn body(sig: &str) -> String {
        let s = crate::read_app_src().expect("own source").replace("\r\n", "\n");
        s.split(sig).nth(1).unwrap_or_else(|| panic!("{sig} moved")).split("\n}\n").next().unwrap().to_string()
    }

    #[test]
    fn a_pane_is_held_for_the_whole_cut_and_released_after_it() {
        let hold = CutHold::take("hold-a", 1).expect("free");
        assert!(cut_pending("hold-a") && !cut_pending("hold-b"));
        assert!(CutHold::take("hold-a", 2).is_none(), "one cut at a time");
        drop(hold);
        assert!(!cut_pending("hold-a"));
    }

    #[test]
    fn a_cut_that_panics_still_releases_its_pane() {
        let _ = std::panic::catch_unwind(|| {
            let _hold = CutHold::take("hold-panic", 1).expect("free");
            panic!("planted");
        });
        assert!(!cut_pending("hold-panic"), "every message to it would wait until the app closed");
    }

    #[test]
    fn the_click_never_takes_a_pane_from_a_hand_backs_own_cut() {
        let gen = harvest_guard::recover(pending_cuts().lock()).begin("hold-ring", 1).unwrap();
        assert!(CutHold::take("hold-ring", 2).is_none());
        assert!(harvest_guard::recover(pending_cuts().lock()).is_current("hold-ring", gen), "the ring's thread still owns it");
        cut_release("hold-ring", gen);
    }

    #[test]
    fn the_registry_still_holds_and_releases_after_a_panic_with_its_lock() {
        let hold = CutHold::take("hold-poison", 1).unwrap();
        let _ = std::thread::spawn(|| {
            let _g = harvest_guard::recover(pending_cuts().lock());
            panic!("planted, holding the lock");
        }).join();
        assert!(pending_cuts().is_poisoned());
        assert!(cut_pending("hold-poison"), "a message would land in the compaction");
        drop(hold);
        assert!(!cut_pending("hold-poison"));
    }

    #[test]
    fn every_lock_in_these_files_is_taken_the_one_safe_way() {
        let marker = "// ---- tests: everything below this line";
        for (f, src) in [("warm.rs", include_str!("warm.rs")), ("cut_at_handback.rs", include_str!("cut_at_handback.rs")), ("lap_holders.rs", include_str!("lap_holders.rs")),
                         ("graph_gates.rs", include_str!("graph_gates.rs")), ("graph_register.rs", include_str!("graph_register.rs"))] {
            let code = src.split(marker).next().unwrap().split("\n#[cfg(test)]\nmod ").next().unwrap();
            for (i, l) in code.lines().enumerate().filter(|(_, l)| l.contains(".lock()") && !l.trim_start().starts_with("//")) {
                assert!(l.contains("recover("), "{f}:{}: {l}", i + 1);
            }
        }
    }

    #[test]
    fn the_clicks_compact_is_held_from_before_the_send_and_the_send_never_queues() {
        let cut = body(concat!("fn close_small_cut", "_seat("));
        let (hold, send) = (cut.find("CutHold::take(").expect("held"), cut.find(concat!("compact_and", "_confirm(")).unwrap());
        assert!(hold < send);
        assert!(cut.contains("let Some(_hold) ="), "named, so it lives to the end of the cut");
        let one = body(concat!("fn compact_and", "_confirm("));
        assert!(!one.contains("close_small_send(") && !one.contains("gate_or_queue("), "a queued /compact lands in a later turn");
        assert!(one.contains("(PaneGate::Ready, true, _, _) => inject_to_pane("));
    }

    #[test]
    fn an_ask_that_timed_out_is_taken_back_from_the_inbox() {
        let cut = body(concat!("fn close_small_cut", "_seat("));
        // AMENDED: a seat that closed takes the same way out as one that timed out, so its ask is taken back too
        let given_up = cut.split("if ended != Waited::Done {").nth(1).expect("the timeout").split("\n    }\n").next().unwrap();
        assert!(given_up.contains("withdraw_tail_if(pane, CLOSE_SMALL_ASK_LABEL)"), "it would promise the seat a /compact that never comes");
        assert!(cut.contains("close_small::ASK, CLOSE_SMALL_ASK_LABEL)"), "sent under the label it is looked for by");
    }

    #[test]
    fn keep_warm_writes_nothing_into_a_held_pane() {
        assert!(body("fn keep_warm_tick(").contains("_ if cut_pending(&pane) =>"));
        let send = body("fn keep_warm_send(");
        assert!(send.find("if cut_pending(pane) {").expect("asked") < send.find("inject_to_pane(").unwrap());
        assert!(body(concat!("fn visit_third_place", "_exec(")).contains("cut_pending(tp)"));
    }

    const T0: &str = "2026-12-22T10:00:00.000Z";
    fn asked() -> u64 {
        iso_utc_ms(T0).unwrap()
    }
    fn row(kind: &str, at: &str, content: serde_json::Value) -> String {
        serde_json::json!({ "type": kind, "timestamp": at, "requestId": if kind == "assistant" { "r1" } else { "" }, "message": { "content": content } }).to_string()
    }

    #[test]
    fn a_busy_turns_next_request_is_not_the_answer_to_an_ask_still_waiting() {
        let busy = row("assistant", "2026-12-22T10:00:05.000Z", "working".into());
        assert!(!ask_answered(&busy, asked()), "the /compact would go before the ask");
        let ask = row("user", "2026-12-22T10:01:00.000Z", close_small::ASK.into());
        assert!(!ask_answered(&format!("{busy}\n{ask}"), asked()), "asked, not answered");
        let reply = row("assistant", "2026-12-22T10:01:09.000Z", "nothing in flight".into());
        assert!(ask_answered(&format!("{busy}\n{ask}\n{reply}"), asked()));
    }

    #[test]
    fn an_ask_taken_mid_turn_counts_and_a_quoted_or_earlier_one_does_not() {
        let reply = row("assistant", "2026-12-22T10:01:09.000Z", "ok".into());
        let taken = serde_json::json!({ "type": "attachment", "timestamp": "2026-12-22T10:01:00.000Z", "attachment": { "type": "queued_command", "prompt": close_small::ASK } });
        assert!(ask_answered(&format!("{taken}\n{reply}"), asked()));
        let quoted = row("user", "2026-12-22T10:01:00.000Z", serde_json::json!([{ "type": "tool_result", "content": close_small::ASK }]));
        assert!(!ask_answered(&format!("{quoted}\n{reply}"), asked()), "a file the seat read");
        let before = row("user", "2026-12-22T09:00:00.000Z", close_small::ASK.into());
        assert!(!ask_answered(&format!("{before}\n{reply}"), asked()), "the last click's ask");
    }
}

#[cfg(test)]
mod current_page_tests {
    use super::*;

    struct Cores;
    impl Cores {
        fn set(core: &str) -> Self {
            TEST_CORES.with(|c| {
                let mut c = c.borrow_mut();
                for s in ["builder", "harmonia", "main", "third_place", "librarian"] {
                    c.insert(s.to_string(), format!("# core of {s}: {core}"));
                }
            });
            Cores
        }
    }
    impl Drop for Cores {
        fn drop(&mut self) {
            TEST_CORES.with(|c| c.borrow_mut().clear());
        }
    }
    fn room(tag: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!("consonance_page_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        for d in ["room", "instances", "data"] {
            fs::create_dir_all(root.join(d)).unwrap();
        }
        *DIRS.lock().unwrap() = Some(Dirs {
            room: root.join("room").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: root.join("data").display().to_string(),
        });
        root
    }
    fn kept(root: &Path, pane: &str, cwd: &Path) {
        fs::write(root.join("data").join("panes.json"), serde_json::json!([{ "pane": pane, "cwd": cwd.display().to_string(), "label": "" }]).to_string()).unwrap();
    }

    #[test]
    fn a_builder_awake_since_before_a_core_changed_has_the_change_on_its_page_and_the_commit_line() {
        let _g = DirsGuard::take();
        let root = room("builder");
        let cwd = root.join("instances").join("sibling-0abc");
        fs::create_dir_all(&cwd).unwrap();
        kept(&root, "0abc-pane", &cwd);
        let old = Cores::set("OLD-RULE");
        assert_eq!(current_page("0abc-pane"), Ok(true));
        let page = || fs::read_to_string(cwd.join("CLAUDE.md")).unwrap();
        assert!(page().contains("OLD-RULE"));
        drop(old);
        let _new = Cores::set("NEW-RULE");
        assert_eq!(current_page("0abc-pane"), Ok(true));
        let p = page();
        assert!(p.contains("NEW-RULE") && !p.contains("OLD-RULE"), "{p}");
        assert!(p.starts_with(&shelf_stamp()) && shelf_stamp().contains("from HEAD "), "the page builder's stamp, naming the commit, leads it: {p}");
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn a_fixed_seat_gets_its_own_page() {
        let _g = DirsGuard::take();
        let root = room("fixed");
        let _c = Cores::set("NEW-RULE");
        let cwd = PathBuf::from(fixed_seat_cwd(HARMONIA_SID).unwrap());
        fs::create_dir_all(&cwd).unwrap();
        assert_eq!(current_page(HARMONIA_SID), Ok(true));
        assert!(fs::read_to_string(cwd.join("CLAUDE.md")).unwrap().contains("# core of harmonia: NEW-RULE"));
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn a_pane_in_a_folder_the_app_does_not_manage_is_never_written() {
        let _g = DirsGuard::take();
        let root = room("outside");
        let _c = Cores::set("NEW-RULE");
        let own = root.join("his-project");
        fs::create_dir_all(&own).unwrap();
        fs::write(own.join("CLAUDE.md"), "his").unwrap();
        kept(&root, "p-out", &own);
        assert_eq!(current_page("p-out"), Ok(false));
        assert_eq!(current_page("p-unknown"), Ok(false));
        assert_eq!(fs::read_to_string(own.join("CLAUDE.md")).unwrap(), "his");
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn the_chairs_page_keeps_the_pulse_and_the_nights_list_of_its_start() {
        let _g = DirsGuard::take();
        let root = room("chair");
        let cwd = PathBuf::from(fixed_seat_cwd(MAIN_SID).unwrap());
        fs::create_dir_all(&cwd).unwrap();
        let start = format!("{}\nIt is the morning.\n\nA-DREAM-OF-THE-NIGHT\n", PULSE_SECTION.trim_end_matches('\n').to_string() + "\n");
        fs::write(cwd.join("CLAUDE.md"), format!("# core of main: OLD-RULE{start}")).unwrap();
        let _c = Cores::set("NEW-RULE");
        for _ in 0..2 {
            assert_eq!(current_page(MAIN_SID), Ok(true));
        }
        let p = fs::read_to_string(cwd.join("CLAUDE.md")).unwrap();
        assert!(p.contains("NEW-RULE") && !p.contains("OLD-RULE") && p.ends_with(&start), "{p}");
        assert_eq!(p.matches("# THE PULSE").count(), 1);
        fs::remove_file(cwd.join("CLAUDE.md")).unwrap();
        assert_eq!(current_page(MAIN_SID), Ok(true));
        assert!(fs::read_to_string(cwd.join("CLAUDE.md")).unwrap().contains(PULSE_SECTION), "the builder still writes the section this looks for");
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn a_page_holding_a_restored_conversation_is_left_as_it_is() {
        let _g = DirsGuard::take();
        let root = room("restored");
        let _c = Cores::set("NEW-RULE");
        let cwd = root.join("instances").join("fresh-0abc");
        fs::create_dir_all(&cwd).unwrap();
        kept(&root, "p-fresh", &cwd);
        fs::write(capture_text_path("p-fresh"), "an old talk\n").unwrap();
        assert!(warm_resume_brief("p-fresh", &cwd.display().to_string()), "the restore writes it");
        let had = fs::read_to_string(cwd.join("CLAUDE.md")).unwrap();
        assert!(current_page("p-fresh").is_err());
        assert_eq!(fs::read_to_string(cwd.join("CLAUDE.md")).unwrap(), had);
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn a_missing_brief_leaves_the_page_it_has() {
        let _g = DirsGuard::take();
        let root = room("missing");
        let cwd = PathBuf::from(fixed_seat_cwd(HARMONIA_SID).unwrap());
        fs::create_dir_all(&cwd).unwrap();
        fs::write(cwd.join("CLAUDE.md"), "the page of its start").unwrap();
        assert!(current_page(HARMONIA_SID).is_err(), "no core is served here");
        assert_eq!(fs::read_to_string(cwd.join("CLAUDE.md")).unwrap(), "the page of its start");
        let _ = fs::remove_dir_all(root);
    }

    #[test]
    fn a_changed_core_is_seen_once_and_the_first_look_only_remembers() {
        let one = served_cores_mark(|n| Some(format!("{n} one")));
        for changed in ["core/shared.md", "core/builder.md", "core/main.md", "core/third_place.md", "core/harmonia.md", "librarian"] {
            assert_ne!(one, served_cores_mark(|n| Some(format!("{n} {}", if n == changed { "two" } else { "one" }))), "{changed}");
        }
        let two = served_cores_mark(|n| Some(format!("{n} two")));
        let mut last = None;
        assert!(!cores_moved(&mut last, one) && !cores_moved(&mut last, one));
        assert!(cores_moved(&mut last, two));
        assert!(!cores_moved(&mut last, two));
    }

    #[test]
    fn the_page_is_written_before_the_compact_is_sent_and_when_a_core_changes() {
        let s = crate::read_app_src().expect("own source").replace("\r\n", "\n");
        let f = |sig: &str| s.split(sig).nth(1).unwrap().split("\n}\n").next().unwrap().to_string();
        let one = f(concat!("fn compact_and", "_confirm("));
        assert!(one.find("current_page(pane)").expect("written") < one.find("inject_to_pane(").unwrap());
        assert!(f("fn keep_warm_tick(").contains("pages_follow_cores(app);"));
        assert_eq!(served_cores(), served_cores(), "nothing changed on disk");
        assert!(!f("fn served_cores(").contains("seat_core_quiet("), "asked every minute, so it starts no git");
    }
}

/// A builder is started fresh after its hand-back only when nothing would be lost by it.
#[cfg(test)]
mod nothing_lost_at_the_hand_back_tests {
    use super::*;
    use cut_at_handback::Poll;

    const LIMIT: Duration = Duration::from_secs(1800);
    fn look(ended: bool, newer: bool, open: Option<&[String]>, box_empty: bool, waited_s: u64) -> Poll {
        fresh_look(ended, newer, open, box_empty, Duration::from_secs(waited_s), LIMIT)
    }

    #[test]
    fn it_goes_fresh_once_its_turn_is_over_with_nothing_running_and_nothing_typed() {
        assert_eq!(look(true, false, Some(&[]), true, 5), Poll::Go);
        assert_eq!(look(false, false, Some(&[]), true, 5), Poll::Wait, "its turn still runs");
        assert!(matches!(look(false, false, Some(&[]), true, 1800), Poll::Drop(_)));
    }

    #[test]
    fn newer_work_leaves_it_alone() {
        for ended in [true, false] {
            assert!(matches!(look(ended, true, Some(&[]), true, 5), Poll::Drop(_)));
        }
    }

    #[test]
    fn a_background_run_leaves_it_alone_and_is_named() {
        let Poll::Drop(why) = look(true, false, Some(&["b7x".to_string()]), true, 5) else { panic!("its run's result would have nobody to go to") };
        assert!(why.contains("b7x"), "{why}");
    }

    /// His words in the box are waited for: sent, they are newer work; cleared, it goes fresh; left there, it is left alone.
    #[test]
    fn a_draft_in_the_box_is_waited_for_and_never_ended() {
        assert_eq!(look(true, false, Some(&[]), false, 5), Poll::Wait);
        assert!(matches!(look(true, false, Some(&[]), false, 1800), Poll::Drop(_)));
    }

    #[test]
    fn a_transcript_that_cannot_be_read_is_not_an_idle_one() {
        assert!(matches!(look(true, false, None, true, 5), Poll::Drop(_)));
    }

    /// The gates can run for minutes after a hand_on. A turn begun meanwhile is after the hand_on and before the green, so everything
    /// done on that hand_on's thread is timed from the hand_on; any other ring is timed from itself.
    #[test]
    fn a_hand_on_is_timed_from_its_call_and_not_from_its_green() {
        {
            let _as_of = AsOfHandOn::begin(1_000);
            assert_eq!(handed_back_ms(), 1_000);
        }
        assert!(handed_back_ms() > 1_000_000_000_000, "over, the clock is read again");
        let s = crate::read_app_src().expect("own source").replace("\r\n", "\n");
        for f in ["\nfn fresh_after_ring(", "\nfn cut_at_handback_after_ring("] {
            let b = s.split(f).nth(1).expect(f).split("\n}\n").next().unwrap();
            assert!(b.contains("let ring_ms = handed_back_ms();"), "{f}");
        }
    }

    /// A pane being compacted now is being given newer work, or he compacted it: nothing may stand that sets its session aside at its
    /// next start.
    #[test]
    fn a_pane_being_compacted_keeps_no_marker_of_a_fresh_start() {
        let s = crate::read_app_src().expect("own source").replace("\r\n", "\n");
        let b = s.split("\nfn fresh_after_ring(").nth(1).unwrap().split("\n}\n").next().unwrap();
        let arm = b.split(".begin(&pane, ring_ms) else {").nth(1).expect("the arm").split("return true;").next().unwrap();
        assert!(arm.contains("fresh_start::unmark(&data_dir(), &pane);"), "{arm}");
    }

    /// A seat closed while its compaction is waited for ends the wait at once.
    #[test]
    fn a_seat_that_closes_ends_the_wait_for_it() {
        assert_eq!(wait_while_open(Duration::ZERO, || false, || false), Waited::Closed);
        assert_eq!(wait_while_open(Duration::ZERO, || true, || false), Waited::TimedOut);
        assert_eq!(wait_while_open(Duration::ZERO, || false, || true), Waited::Done, "seen, and then closed");
    }

    /// Read from the source, because the wait runs on a thread that needs the app's window.
    #[test]
    fn a_builder_with_a_background_task_running_is_not_ended_at_its_hand_back() {
        let s = crate::read_app_src().expect("own source").replace("\r\n", "\n");
        let body = |sig: &str| s.split(sig).nth(1).unwrap_or_else(|| panic!("{sig} moved")).split("\n}\n").next().unwrap().to_string();
        let asks = "cut_at_handback::open_background_tasks";
        assert!(body(concat!("fn cut_at_handback_after", "_ring(")).contains(asks), "control: the compact at a hand-back asks");
        let after_ring = body(concat!("fn fresh_after", "_ring("));
        let ends = after_ring.find("builder_respawn_fresh(").expect("control: it ends the session here");
        assert!(after_ring[..ends].contains(asks), "the session is ended without asking whether a task of its own still runs");
    }
}
