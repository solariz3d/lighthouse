//! cut_at_handback.rs (B, L218, `exo_memory/loop/packet_l218_cut_at_handback_B_2026-11-21.md`): the pure half of cutting a builder
//! pane at the one moment a cut loses least, and of cutting a cold, large pane before its first dispatch.
//!
//! Why: pane B was dispatched at 776,800 tokens and worked to 918,178 with no cut (170 turns, 142,867,983 tokens read from cache in
//! about 47 minutes; the packet's "Why"). L212's control cuts warm, large seats only on his click, and nothing cut a pane between laps.
//! A pane's state at a hand-back is on disk by the room's own rule (the file is committed and rung), so that is where it is cut.
//! A seat used earlier and idle now is cold at every close, so the close never reaches it (his catch, 04:52); such a pane is cut
//! just before its next dispatch instead, paying the cold read once, as the wake would have.
//!
//! THE STANDING RULE THIS SERVES, unchanged: no seat's conversation is cut without his word for that seat. His word is the config key
//! `cut_at_handback` in ~/.consonance.json, a list of pane letters, EMPTY by default. Empty (or absent, or unreadable) means this
//! does nothing at all. The chair, the librarian and the Third Place cannot be listed: such an entry is refused by name.
//!
//! main.rs holds the impure half: `cut_at_handback_after_ring` (from `pane_call_librarian_exec`), `cut_before_dispatch` (from
//! `chair_inject_exec`), and the one `/compact` send both share with the close (`compact_and_confirm`).

/// The context, in tokens, over which a listed pane is cut. 100k since L294 (his order, 00:53: usage first, and the threshold must not
/// limit the builder panes' room to work). It no longer equals the close's bar (close-small.js BIG, still 300k), on purpose: this cut
/// comes only at a hand-back or before the next dispatch, when the pane's work is committed and rung, so a low dial takes no room from
/// a lap in progress and spares every later call a large cache re-read; the close is his click on warm seats at any moment, and its
/// bar was not part of the order. The same-lap exception still spares a pane up to HARD_WINDOW, so a lap's own work is not cut.
pub const DIAL: u64 = 100_000;
/// A pane whose last call is at least this old has a cold cache (close-small.js WARM_MIN: a seat is warm under 50 minutes).
pub const COLD_MIN: u64 = 50;
/// The config key.
pub const KEY: &str = "cut_at_handback";

/// The housed seats, refused by name whatever the letter table says.
const HOUSED_NAMES: [&str; 7] = ["main", "chair", "librarian", "lib", "third place", "third-place", "thirdplace"];

/// What the key says: the letters listed, and the entries refused (each with why).
#[derive(Debug, Default, PartialEq, Eq)]
pub struct Listing {
    pub letters: Vec<String>,
    pub refused: Vec<(String, String)>,
}

/// Reads the key from the raw config. `housed_letters` are the letters the letter table gives the chair, the librarian and the Third
/// Place (main.rs reads them from letters.json by their fixed session ids). A missing key, a key that is not a list, or a config that
/// is not JSON all give an empty listing: the feature does nothing.
pub fn listing(raw_config: Option<&str>, housed_letters: &[String]) -> Listing {
    let mut out = Listing::default();
    let Some(v) = raw_config.and_then(|r| serde_json::from_str::<serde_json::Value>(r.trim_start_matches('\u{feff}')).ok()) else { return out };
    let Some(list) = v.get(KEY).and_then(|x| x.as_array()) else { return out };
    for e in list {
        let Some(s) = e.as_str().map(str::trim).filter(|s| !s.is_empty()) else {
            out.refused.push((e.to_string(), "not a pane letter".to_string()));
            continue;
        };
        let low = s.to_ascii_lowercase();
        if HOUSED_NAMES.contains(&low.as_str()) {
            out.refused.push((s.to_string(), "the chair, the librarian and the Third Place are never cut by this".to_string()));
        } else if housed_letters.iter().any(|h| h.eq_ignore_ascii_case(s)) {
            out.refused.push((s.to_string(), "that letter is a housed seat's (the chair, the librarian or the Third Place)".to_string()));
        } else if !out.letters.iter().any(|l| l.eq_ignore_ascii_case(s)) {
            out.letters.push(s.to_ascii_uppercase());
        }
    }
    out
}

impl Listing {
    pub fn has(&self, letter: &str) -> bool {
        self.letters.iter().any(|l| l.eq_ignore_ascii_case(letter))
    }
}

/// A ring is a hand-back when it points at a file in the hand-back folder (the room's rule: a hand-back is a file there, rung as a
/// pointer). A progress ring, a question or a refusal is not.
pub fn is_handback(text: &str) -> bool {
    text.split(|c: char| c.is_whitespace() || c == '`' || c == '(' || c == ')' || c == ',' || c == ';')
        .any(|w| w.contains("handback/") && w.trim_end_matches(|c: char| c == '.' || c == ':').ends_with(".md"))
}

/// The decision at a ring, before the wait for the turn to end. `None` means nothing happens and no row is written (the pane is not
/// listed: the empty key is nothing at all). `Some(Err)` is a row saying why a listed pane was left alone.
pub fn at_ring(listed: bool, text: &str) -> Option<Result<(), String>> {
    if !listed {
        return None;
    }
    if !is_handback(text) {
        return Some(Err("left alone: the ring was not a hand-back (no handback/….md pointer)".to_string()));
    }
    Some(Ok(()))
}

/// The decision once the ringing turn has ended (or the wait for it gave up). `context` is the last request's, from the transcript.
pub fn after_turn(turn_ended: bool, open_tasks: &[String], context: Option<u64>, dial: u64) -> Result<u64, String> {
    if !turn_ended {
        return Err("left alone: its turn had not ended".to_string());
    }
    if !open_tasks.is_empty() {
        return Err(format!("left alone: {} background task(s) still running ({})", open_tasks.len(), open_tasks.join(", ")));
    }
    match context {
        Some(c) if c > dial => Ok(c),
        Some(c) => Err(format!("left alone: {}k is not over the dial ({}k)", c / 1000, dial / 1000)),
        None => Err("left alone: its context could not be read from the transcript".to_string()),
    }
}

/// Before a dispatch: cut first only a listed pane whose cache is cold and whose context is over the dial.
pub fn before_dispatch(listed: bool, last_call_age_min: Option<u64>, context: Option<u64>, dial: u64) -> bool {
    listed && last_call_age_min.is_some_and(|a| a >= COLD_MIN) && context.is_some_and(|c| c > dial)
}

/// The background tasks a transcript started and has not seen end. Read from the transcript, the one record the app has of the seat's
/// own work; a task started by other means than these is not seen, and one whose end was never written (its program was closed) stays.
///
/// A START is a tool's own result: its `backgroundTaskId`, or a result that begins with STARTED. An END is the harness's notice with a
/// status (its own row, or queued), or a stop the seat made, which gets no notice. Each is read only where it stands itself, never
/// where a text quotes it: a quoted start keeps a seat that has nothing running, a quoted end cuts one that has. Ids are not used
/// twice, so an end counts wherever it stands: a quick task's is written before its start. Only `user` rows start one, since after a
/// compaction the requests kept beside them (`api-request-blob`) hold the old results again.
pub fn open_background_tasks(jsonl: &str) -> Vec<String> {
    let mut started: Vec<String> = Vec::new();
    let mut ended: std::collections::HashSet<String> = std::collections::HashSet::new();
    for line in jsonl.lines() {
        let Ok(v) = serde_json::from_str::<serde_json::Value>(line) else { continue };
        if v.get("isSidechain").and_then(|x| x.as_bool()) == Some(true) {
            continue;
        }
        match v.get("type").and_then(|x| x.as_str()).unwrap_or("") {
            "user" => {
                let content = v.get("message").and_then(|m| m.get("content"));
                started.extend(started_task(&v, content).filter(|id| !started.contains(id)));
                ended.extend(stopped_task(&v));
                ended.extend(content.and_then(|c| c.as_str()).and_then(noticed_end));
            }
            "queue-operation" => ended.extend(v.get("content").and_then(|c| c.as_str()).and_then(noticed_end)),
            "attachment" => ended.extend(v.get("attachment").and_then(|a| a.get("prompt")).and_then(|c| c.as_str()).and_then(noticed_end)),
            _ => {}
        }
    }
    started.retain(|id| !ended.contains(id));
    started
}

const STARTED: &str = "Command running in background with ID: ";

/// The task a tool's result says it started.
fn started_task(row: &serde_json::Value, content: Option<&serde_json::Value>) -> Option<String> {
    if let Some(id) = row.get("toolUseResult").and_then(|r| r.get("backgroundTaskId")).and_then(|x| x.as_str()) {
        return Some(id.to_string());
    }
    content?.as_array()?.iter().filter(|b| b.get("type").and_then(|x| x.as_str()) == Some("tool_result")).find_map(|b| {
        let said = b.get("content")?;
        let text = said.as_str().or_else(|| said.as_array()?.first()?.get("text")?.as_str())?;
        let id: String = text.strip_prefix(STARTED)?.chars().take_while(|c| c.is_ascii_alphanumeric()).collect();
        (!id.is_empty()).then_some(id)
    })
}

/// The task the seat stopped itself.
fn stopped_task(row: &serde_json::Value) -> Option<String> {
    let r = row.get("toolUseResult")?;
    r.get("message")?.as_str()?.starts_with("Successfully stopped task").then(|| r.get("task_id")?.as_str().map(str::to_string))?
}

/// The task a notice says has ended: completed, failed, killed, any status. A notice with none tells of a task that still runs.
fn noticed_end(text: &str) -> Option<String> {
    let body = text.trim_start().strip_prefix("<task-notification>")?.trim_start().strip_prefix("<task-id>")?;
    let (id, rest) = body.split_once("</task-id>")?;
    rest.split("<summary>").next()?.contains("<status>").then(|| id.to_string())
}

/// The board line for one cut: seat, context before, confirmed or not.
pub fn board_line(how: &str, letter: &str, context: u64, outcome: &str) -> String {
    format!("{how} -> {letter}: context {}k before; {outcome}", context / 1000)
}

// ---- THE PENDING CUT (pane A's second read, item 1, 2026-11-21: `handback/p-l216-read-A_2026-11-21.md`).
//
// A hand-back cut belongs to the turn that rang. Without a record that a cut is pending, the drain wrote the chair's next dispatch
// within 250 ms of the pane's Stop while the cut thread polled every 5 s, so the cut either fired at the end of the NEXT lap's turn
// or wrote /compact beside the dispatch. The rule now:
//   - from the ring until the cut is confirmed or dropped, the pane is PENDING: nothing is taken from its inbox, and a dispatch to it
//     is put there (held), then delivered when the cut resolves, whatever its outcome;
//   - a cut that has not sent its /compact when a later turn begins is DROPPED, with a row (and what it held goes on);
//   - a cut whose ringing turn has not ended within the wait is dropped too (the 30-minute abandon), releasing what it held.

/// One pane's pending cut. `gen` tells a newer hand-back's cut from an older one's thread.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Cut {
    pub gen: u64,
    pub ring_ms: u64,
    pub sent: bool,
}

/// Every pending cut, by pane id. main.rs keeps one behind a mutex.
#[derive(Debug, Default)]
pub struct Pending {
    cuts: std::collections::HashMap<String, Cut>,
    next_gen: u64,
}

impl Pending {
    /// A hand-back ring: the pane is pending from now. A cut not yet sent is replaced (the newer hand-back's turn owns the pane, and
    /// the older thread sees its `gen` is gone and stops without a word). None if a cut for the pane is already sending.
    pub fn begin(&mut self, pane: &str, ring_ms: u64) -> Option<u64> {
        if self.cuts.get(pane).is_some_and(|c| c.sent) {
            return None;
        }
        self.next_gen += 1;
        self.cuts.insert(pane.to_string(), Cut { gen: self.next_gen, ring_ms, sent: false });
        Some(self.next_gen)
    }
    /// The click's cut: the pane is pending with its /compact about to be written. None while any other cut holds it, sent or not: a
    /// hand-back's own cut or fresh start owns the pane, and taking it over would end that thread without a word.
    pub fn begin_if_free(&mut self, pane: &str, now_ms: u64) -> Option<u64> {
        if self.holds(pane) {
            return None;
        }
        let gen = self.begin(pane, now_ms)?;
        self.mark_sent(pane, gen).then_some(gen)
    }
    /// Is a delivery to this pane held?
    pub fn holds(&self, pane: &str) -> bool {
        self.cuts.contains_key(pane)
    }
    pub fn is_current(&self, pane: &str, gen: u64) -> bool {
        self.cuts.get(pane).is_some_and(|c| c.gen == gen)
    }
    /// The /compact is about to be written: from here a later turn no longer drops the cut.
    pub fn mark_sent(&mut self, pane: &str, gen: u64) -> bool {
        match self.cuts.get_mut(pane) {
            Some(c) if c.gen == gen => {
                c.sent = true;
                true
            }
            _ => false,
        }
    }
    /// Confirmed or dropped: the pane is released, and what was held for it is delivered. Only the current cut's thread can release.
    pub fn resolve(&mut self, pane: &str, gen: u64) -> bool {
        if self.is_current(pane, gen) {
            self.cuts.remove(pane);
            true
        } else {
            false
        }
    }
}

/// One look at a pending cut that has not sent its /compact yet.
#[derive(Debug, PartialEq, Eq)]
pub enum Poll {
    Wait,
    Go,
    Drop(String),
}

pub fn poll(turn_ended: bool, later_turn: bool, waited: std::time::Duration, limit: std::time::Duration) -> Poll {
    if later_turn {
        return Poll::Drop("dropped: a later turn began before its /compact was sent".to_string());
    }
    if turn_ended {
        return Poll::Go;
    }
    if waited >= limit {
        return Poll::Drop(format!("dropped: the turn that rang had not ended within {} min", limit.as_secs() / 60));
    }
    Poll::Wait
}

/// Has a turn begun after the ring? A prompt row (a user row whose content is text, not a tool result) stamped after `ring_ms`. The
/// ringing turn's own rows after the ring are tool results and the model's replies, so they never count.
pub fn later_turn_began(jsonl: &str, ring_ms: u64) -> bool {
    jsonl.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()).any(|v| {
        if v.get("type").and_then(|x| x.as_str()) != Some("user") || v.get("isSidechain").and_then(|x| x.as_bool()) == Some(true) {
            return false;
        }
        let after = v
            .get("timestamp")
            .and_then(|x| x.as_str())
            .and_then(|t| chrono::DateTime::parse_from_rfc3339(t).ok())
            .is_some_and(|t| t.timestamp_millis() as u64 > ring_ms);
        let prompt = match v.get("message").and_then(|m| m.get("content")) {
            Some(serde_json::Value::String(_)) => true,
            Some(serde_json::Value::Array(a)) => a.iter().any(|b| b.get("type").and_then(|x| x.as_str()) == Some("text")),
            _ => false,
        };
        after && prompt
    })
}

/// D740: the labels the app opens a message with when it writes it into the chair's or the librarian's composer, each named by its
/// writer. A turn whose opening prompt carries none of them was begun by him. Left out on purpose, because each is his own act: the
/// warm-seat close's question (`close_small::ASK`, his click), its `/compact`, and a dyad spot (his click in the UI).
pub const DELIVERY_LABELS: [&str; 12] = [
    "[graph:",                                       // graph.rs `label` and `end_label`: a graph packet, and a red ring into the chair
    "[harmonia:HAR]",                                // main.rs `harmonia_call_librarian_exec`
    "[third-place]",                                 // main.rs `third_place_call_librarian_exec`
    "[pane:",                                        // main.rs `pane_call_chair_exec`, `pane_call_librarian_exec`; premise.rs `message`
    "[librarian:LIB]",                               // main.rs `librarian_call_exec` (call_chair)
    "[chair:MAIN]",                                  // main.rs `chair_inject_exec`, and the actuator's chair_inject arm
    "[delivery, from the app — not the keeper]",     // pane_exit.rs `refusal_notice`; main.rs `failed_respawn_notice`
    "[committee]",                                   // main.rs `deliver_pull`
    "[keep-warm, from the chair — not the keeper]",  // main.rs `KEEP_WARM_TEXT`
    "[work turn — from the room, not the keeper, and not a keep-warm]", // warm.rs `owed_work_text` and `next_pass_work_for`
    "[restart]",                                     // main.rs `RESTART_LINE`
    "[start, from the app — not the keeper]",        // seats.rs `START_LINE`
];

/// The text a prompt opens with, out of the paste wrapper a seat's transcript may hold it in.
fn unwrapped(text: &str) -> &str {
    let t = text.trim_start();
    let t = match t.strip_prefix("<pasted_content") {
        Some(rest) => rest.split_once('>').map_or(rest, |(_, r)| r),
        None => t,
    };
    t.trim_start()
}

/// Does this prompt open with one of the app's labels?
pub fn opens_with_delivery_label(text: &str) -> bool {
    let t = unwrapped(text);
    DELIVERY_LABELS.iter().any(|l| t.starts_with(l))
}

/// The first line of a prompt as the app wrote it: the key a delivery is matched by.
pub fn head_line(text: &str) -> String {
    unwrapped(text).lines().next().unwrap_or("").trim_end().chars().take(200).collect()
}

/// A row that carries no one's words: a background task's notice, a local command's output, an interrupt's note, a compact preamble,
/// the echo of a bare `/compact`. It continues the work begun before it, so it is never the turn's opening prompt. Any other slash
/// command's echo is his: he typed it, and a prompt command opens a turn of his (a local command's echo inside its frame aside, which
/// `prompts` reads, since the frame is in the rows around it).
fn machine_prompt(v: &serde_json::Value, text: &str) -> bool {
    const MACHINE: [&str; 5] = [
        "<task-notification",
        "<local-command",
        "Caveat: The messages below",
        "[Request interrupted",
        "This session is being continued",
    ];
    let t = text.trim_start();
    v.get("origin").and_then(|o| o.get("kind")).and_then(|k| k.as_str()) == Some("task-notification")
        || MACHINE.iter().any(|m| t.starts_with(m))
        || bare_compact_echo(t)
}

/// The echo of a bare `/compact`, the one command the app writes into a seat (`close_small::COMPACT`): only the command's own tags,
/// its name `/compact` and no args. It carries no words and starts no turn of its own. Words after it, or anything outside the tags,
/// make it his.
fn bare_compact_echo(text: &str) -> bool {
    command_echo(text) == Some((crate::close_small::COMPACT, ""))
}

/// A command's echo that is only the command's own tags, as (name, args). Words outside the tags, an unclosed tag, or no name: None.
fn command_echo(text: &str) -> Option<(&str, &str)> {
    let mut rest = text.trim();
    let (mut name, mut args) = (None, "");
    while !rest.is_empty() {
        let tag = ["command-name", "command-message", "command-args"].into_iter().find(|t| rest.starts_with(&format!("<{t}>")))?;
        let (value, after) = rest[tag.len() + 2..].split_once(&format!("</{tag}>"))?;
        match tag {
            "command-name" => name = Some(value.trim()),
            "command-args" => args = value.trim(),
            _ => {}
        }
        rest = after.trim_start();
    }
    Some((name?, args))
}

/// A user row's text: its string content, or its text parts joined. None for a row with no text (a tool result).
fn user_text(v: &serde_json::Value) -> Option<String> {
    match v.get("message")?.get("content")? {
        serde_json::Value::String(t) => Some(t.clone()),
        serde_json::Value::Array(a) => {
            let texts: Vec<&str> = a
                .iter()
                .filter(|b| b.get("type").and_then(|x| x.as_str()) == Some("text"))
                .filter_map(|b| b.get("text").and_then(|x| x.as_str()))
                .collect();
            if texts.is_empty() {
                None
            } else {
                Some(texts.join("\n"))
            }
        }
        _ => None,
    }
}

/// The prompts of a transcript tail, oldest first, as (ms, text): a main-thread user row with text (sidechains, tool results, meta
/// rows and compact summaries are not prompts), and a message typed while the seat was mid-turn, which the transcript keeps as a
/// `queued_command` attachment rather than a user row (and an `enqueue` row when he pressed Enter). Machine rows are kept, flagged,
/// so a caller can step over them.
///
/// D742: a local command he runs (`/model`, `/effort`, `/compact` ...) sits in Claude Code's own frame: a meta row opening
/// `<local-command-caveat>` ("not sent to you as a message"), the echo, then a row opening `<local-command-stdout>`. An echo that is
/// only its command's tags, with that caveat as the main thread's user row just before it and that output just after, carries no
/// words to the seat and is flagged machine. Anything short of the whole frame leaves the echo his.
fn prompts(jsonl: &str) -> Vec<(u64, String, bool)> {
    let ms = |v: &serde_json::Value| {
        v.get("timestamp")
            .and_then(|x| x.as_str())
            .and_then(|t| chrono::DateTime::parse_from_rfc3339(t).ok())
            .map(|t| t.timestamp_millis() as u64)
    };
    let flag = |b: Option<&serde_json::Value>| b.and_then(|x| x.as_bool()) == Some(true);
    let rows: Vec<serde_json::Value> = jsonl
        .lines()
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| !flag(v.get("isSidechain")))
        .collect();
    // the main thread's user rows in file order, meta rows included: a local command's frame is read on these
    let users: Vec<usize> = (0..rows.len()).filter(|&i| rows[i].get("type").and_then(|x| x.as_str()) == Some("user")).collect();
    let opens = |i: usize, tag: &str| user_text(&rows[i]).is_some_and(|t| t.trim_start().starts_with(tag));
    let framed = |i: usize| {
        let Ok(p) = users.binary_search(&i) else { return false };
        let (Some(&before), Some(&after)) = (p.checked_sub(1).and_then(|q| users.get(q)), users.get(p + 1)) else { return false };
        flag(rows[before].get("isMeta")) && opens(before, "<local-command-caveat>") && opens(after, "<local-command-stdout>")
    };
    rows.iter()
        .enumerate()
        .filter(|(_, v)| !flag(v.get("isMeta")) && !flag(v.get("isCompactSummary")))
        .filter_map(|(i, v)| {
            let text = match v.get("type").and_then(|x| x.as_str())? {
                "user" => user_text(v)?,
                "attachment" => {
                    let a = v.get("attachment")?;
                    if a.get("type").and_then(|x| x.as_str()) != Some("queued_command") {
                        return None;
                    }
                    a.get("prompt")?.as_str()?.to_string()
                }
                // the moment he pressed Enter on a message queued behind a running turn
                "queue-operation" => {
                    if v.get("operation").and_then(|x| x.as_str()) != Some("enqueue") {
                        return None;
                    }
                    v.get("content")?.as_str()?.to_string()
                }
                _ => return None,
            };
            let at = ms(v).or_else(|| v.get("attachment").and_then(ms))?;
            let machine = machine_prompt(v, &text) || (command_echo(&text).is_some() && framed(i));
            Some((at, text, machine))
        })
        .collect()
}

/// Did anyone speak into the seat after `ms`, his words typed mid-turn included? `later_turn_began` reads user rows only, and a
/// message he types while the seat is working is kept as a `queued_command` attachment, so the hand-off watch reads both.
pub fn spoken_after(jsonl: &str, ms: u64) -> bool {
    later_turn_began(jsonl, ms) || prompts(jsonl).iter().any(|(at, _, _)| *at > ms)
}

/// The window in which a delivery the app wrote is matched to the prompt row it became (the row is written when the seat takes it,
/// which an inbox hold can put some minutes after the write).
pub const DELIVERY_MATCH_MS: u64 = 30 * 60 * 1000;
/// The clock slack between the app's write stamp and the transcript's row stamp (one machine, two writers).
pub const DELIVERY_SLACK_MS: u64 = 2_000;

/// D740: was the work that ended in the hand-off at `marked_ms` begun by an app delivery into this seat? The last prompt at or before
/// the hand-off, stepping over machine rows, decides: it must open with one of the app's labels AND be one the app wrote into this seat
/// (`delivered`: (write ms, head line)), so a label he types or pastes himself does not pass. His message, a prompt the app did not
/// write, or no prompt in the tail at all, is talk: false, and the seat keeps its thread.
pub fn begun_by_delivery(jsonl: &str, marked_ms: u64, delivered: &[(u64, String)]) -> bool {
    let all = prompts(jsonl);
    let Some((at, text, _)) = all.iter().rev().find(|(at, _, machine)| *at <= marked_ms && !*machine) else { return false };
    if !opens_with_delivery_label(text) {
        return false;
    }
    let head = head_line(text);
    delivered
        .iter()
        .any(|(w, h)| *h == head && *w <= at + DELIVERY_SLACK_MS && at.saturating_sub(*w) <= DELIVERY_MATCH_MS)
}

/// The window Claude Code itself cuts at (`autoCompactWindow` in each builder's settings.local.json, 600,000 since L235's note). A pane
/// over it is never helped by the same-lap exception: past the hard window the pane is cut whatever the lap.
pub const HARD_WINDOW: u64 = 600_000;

/// The lap id a dispatch or ring names: the first token `L` or `D` (the machine that minted it) followed by 3 or 4 digits, among the first 160 characters (the chair writes
/// it first: "L229 addendum 3", "L232 amendment"). Letters or digits glued on either side are not a lap id ("ML229", "L2290x").
pub fn lap_id(text: &str) -> Option<String> {
    let head: Vec<char> = text.chars().take(160).collect();
    let mut i = 0;
    while i < head.len() {
        let boundary = i == 0 || !head[i - 1].is_alphanumeric();
        if matches!(head[i], 'L' | 'D') && boundary {
            let n = head[i + 1..].iter().take_while(|c| c.is_ascii_digit()).count();
            let after = head.get(i + 1 + n).copied();
            if (3..=4).contains(&n) && !after.is_some_and(|c| c.is_alphanumeric()) {
                return Some(head[i..i + 1 + n].iter().collect());
            }
        }
        i += 1;
    }
    None
}

/// The lap id of the last chair dispatch in a transcript (a prompt row whose text carries `[chair:MAIN]`), None when there is none.
pub fn last_dispatch_lap(jsonl: &str) -> Option<String> {
    jsonl
        .lines()
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| v.get("type").and_then(|x| x.as_str()) == Some("user") && v.get("isSidechain").and_then(|x| x.as_bool()) != Some(true))
        .filter(|v| v.get("isCompactSummary").and_then(|x| x.as_bool()) != Some(true))
        .filter_map(|v| match v.get("message").and_then(|m| m.get("content"))? {
            serde_json::Value::String(t) => Some(t.clone()),
            serde_json::Value::Array(a) => a
                .iter()
                .filter(|b| b.get("type").and_then(|x| x.as_str()) == Some("text"))
                .filter_map(|b| b.get("text").and_then(|x| x.as_str()))
                .find(|t| t.contains("[chair:MAIN]"))
                .map(|t| t.to_string()),
            _ => None,
        })
        .filter(|t| t.contains("[chair:MAIN]"))
        .filter_map(|t| lap_id(t.split("[chair:MAIN]").nth(1).unwrap_or("")))
        .last()
}

/// The lap a dispatch CONTINUES, by the chair's explicit marker (the librarian's ruling, L235): the words "same lap" right after the lap id
/// ("L229 same lap: addendum 4"; case does not matter, a comma, colon or dash may sit between). No marker is None, so a dispatch the chair did
/// not mark is cut as today and forgetting the marker is safe. The marker exists because the id alone misreads a new lap that first names the
/// one it closes ("L215 IS COLLATED ... YOUR NEXT LAP IS L217"; pane C's replay found 7 of 164 November calls so).
pub fn marked_lap(text: &str) -> Option<String> {
    let id = lap_id(text)?;
    let at = text.find(id.as_str())? + id.len();
    let rest: String = text[at..].trim_start_matches(|c: char| c.is_whitespace() || c == ',' || c == ':' || c == '-' || c == '—').chars().take(8).collect();
    rest.eq_ignore_ascii_case("same lap").then_some(id)
}

/// Is the next job the same lap as the pane's last one? Both ids must be there and equal; an id missing on either side is NOT the same
/// lap (the pane is cut as today).
pub fn same_lap(last: Option<&str>, next: Option<&str>) -> bool {
    matches!((last, next), (Some(a), Some(b)) if a == b)
}

/// `before_dispatch` with the exception: a cold, large pane is NOT cut when the dispatch continues its own lap, unless its context is
/// over the hard window (the exception never helps a pane there).
pub fn before_dispatch_in_lap(listed: bool, last_call_age_min: Option<u64>, context: Option<u64>, dial: u64, same_lap: bool) -> bool {
    before_dispatch(listed, last_call_age_min, context, dial) && !(same_lap && context.is_some_and(|c| c <= HARD_WINDOW))
}

/// L370 (pane C, piece 4): a graph delivery's label at the head of a text, `[graph:<lap> <from>→<to>]` (the seam,
/// exo_memory/loop/plan_graph_build_2026-12-14-D.md), read after an optional paste wrapper. Returns (lap, from, to). None for any other
/// text: a chair packet that quotes the label, a label with no edge, an empty end, a third token, or no closing bracket.
pub fn graph_label(text: &str) -> Option<(String, String, String)> {
    let mut s = text.trim_start();
    if s.starts_with("<pasted_content") {
        s = s[s.find('>')? + 1..].trim_start();
    }
    let inner = s.strip_prefix("[graph:")?;
    let inner = &inner[..inner.find(']')?];
    let mut it = inner.split_whitespace();
    let (lap, edge) = (it.next()?, it.next()?);
    if it.next().is_some() {
        return None;
    }
    let (from, to) = edge.split_once('→')?;
    if from.is_empty() || to.is_empty() || to.contains('→') {
        return None;
    }
    Some((lap.to_string(), from.to_string(), to.to_string()))
}

/// The prompt texts of a transcript's main-thread user rows, oldest first: sidechains and compact summaries are not deliveries. For each
/// row, its string content, or the first text block `pick` accepts.
fn prompt_texts<'a>(jsonl: &'a str, pick: impl Fn(&str) -> bool + 'a) -> impl Iterator<Item = String> + 'a {
    jsonl
        .lines()
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| v.get("type").and_then(|x| x.as_str()) == Some("user") && v.get("isSidechain").and_then(|x| x.as_bool()) != Some(true))
        .filter(|v| v.get("isCompactSummary").and_then(|x| x.as_bool()) != Some(true))
        .filter_map(move |v| match v.get("message").and_then(|m| m.get("content"))? {
            serde_json::Value::String(t) => Some(t.clone()),
            serde_json::Value::Array(a) => a
                .iter()
                .filter(|b| b.get("type").and_then(|x| x.as_str()) == Some("text"))
                .filter_map(|b| b.get("text").and_then(|x| x.as_str()))
                .find(|t| pick(t))
                .map(|t| t.to_string()),
            _ => None,
        })
}

/// L370: the lap of the last graph delivery in a transcript (a prompt whose head is a graph label), None when there is none.
pub fn last_graph_lap(jsonl: &str) -> Option<String> {
    prompt_texts(jsonl, |t| graph_label(t).is_some()).filter_map(|t| graph_label(&t)).map(|(lap, _, _)| lap).last()
}

/// L370: does the pane's last chair dispatch name `lap` as a whole token in its head (the first 160 characters after the stamp)? The
/// chair writes the ledger's id beside its own ("L370 (Ledger D716)"), and a graph's lap is the ledger's.
fn last_chair_dispatch_names(jsonl: &str, lap: &str) -> bool {
    prompt_texts(jsonl, |t| t.contains("[chair:MAIN]"))
        .filter(|t| t.contains("[chair:MAIN]"))
        .last()
        .is_some_and(|t| {
            let head: String = t.split("[chair:MAIN]").nth(1).unwrap_or("").chars().take(160).collect();
            head.split(|c: char| !c.is_alphanumeric()).any(|w| w == lap)
        })
}

/// THE SAME-LAP READING `cut_before_dispatch` asks (L370, piece 4 fix 4; the librarian's decision in
/// plan_graph_workchain_2026-12-14.md: "same-lap holds, so a warm pane is not cut at every edge").
/// - A chair dispatch: today's rule, unchanged: its "same lap" marker against the pane's last chair dispatch.
/// - A graph delivery: the same lap when the pane's last graph delivery carried the same lap, or its last chair dispatch names it.
///   So the first edge into a pane that last worked another lap is cut as today, and every later edge of the graph is not.
/// - Anything else: not the same lap.
pub fn dispatch_same_lap(tail: Option<&str>, msg: &str) -> bool {
    if msg.contains("[chair:MAIN]") {
        return same_lap(tail.and_then(last_dispatch_lap).as_deref(), marked_lap(msg.split("[chair:MAIN]").nth(1).unwrap_or("")).as_deref());
    }
    let (Some((lap, _, _)), Some(t)) = (graph_label(msg), tail) else { return false };
    same_lap(last_graph_lap(t).as_deref(), Some(&lap)) || last_chair_dispatch_names(t, &lap)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cfg(list: &str) -> String {
        format!(r#"{{"data_dir":"x","{KEY}":{list}}}"#)
    }
    const HANDBACK: &str = "exo_memory/handback/p-l218-cut-B_2026-11-21.md (main 1234abcd)\nNEXT: librarian reads it";

    // R2, the rule.
    #[test]
    fn a_listed_pane_over_the_dial_at_a_handback_is_cut() {
        let l = listing(Some(&cfg(r#"["B"]"#)), &[]);
        assert_eq!(at_ring(l.has("B"), HANDBACK), Some(Ok(())));
        assert_eq!(after_turn(true, &[], Some(918_178), DIAL), Ok(918_178));
    }
    #[test]
    fn a_byte_order_mark_at_the_start_does_not_empty_the_listing() {
        let l = listing(Some(&format!("\u{feff}{}", cfg(r#"["B"]"#))), &[]);
        assert_eq!(l.letters, vec!["B".to_string()], "a config saved with a byte-order mark lists nobody");
    }
    #[test]
    fn an_unlisted_pane_is_not_and_writes_no_row() {
        let l = listing(Some(&cfg(r#"["A"]"#)), &[]);
        assert_eq!(at_ring(l.has("B"), HANDBACK), None);
    }
    #[test]
    fn a_listed_pane_under_the_dial_is_not() {
        assert!(after_turn(true, &[], Some(DIAL), DIAL).is_err());
        assert!(after_turn(true, &[], Some(90_000), DIAL).is_err());
        assert!(after_turn(true, &[], None, DIAL).is_err(), "an unread context is not over the dial");
    }
    #[test]
    fn the_chair_the_librarian_and_the_third_place_cannot_be_listed() {
        let housed = vec!["M".to_string(), "L".to_string(), "T".to_string()];
        let l = listing(Some(&cfg(r#"["main","Librarian","third place","chair","lib","M","t","B"]"#)), &housed);
        assert_eq!(l.letters, vec!["B".to_string()]);
        assert_eq!(l.refused.len(), 7, "{:?}", l.refused);
    }
    #[test]
    fn no_cut_mid_turn_or_with_a_background_task_running() {
        assert!(after_turn(false, &[], Some(900_000), DIAL).is_err());
        assert!(after_turn(true, &["bx1".to_string()], Some(900_000), DIAL).is_err());
    }
    #[test]
    fn a_ring_that_is_not_a_handback_is_left_alone_with_a_row() {
        let r = at_ring(true, "a question: where is the packet for L218?\nNEXT: librarian answers");
        assert!(matches!(r, Some(Err(_))));
        assert!(is_handback("`exo_memory/handback/p-x_2026-11-21.md`."));
        // An absolute prefix before the repo-relative part, derived (not one machine's drive): the temp folder stands in for any checkout.
        assert!(is_handback(&format!("{}\\exo_memory/handback/p-x.md: read", std::env::temp_dir().display())));
        assert!(!is_handback("the handback/ folder is full"));
    }

    // L235: the same-lap exception (red first: these named functions that did not exist).
    #[test]
    // Amended by name (L235, the librarian's ruling after pane C's read): the exception needs the chair's marker "same lap" after the id.
    fn the_same_lap_id_skips_the_cut_before_a_dispatch() {
        let (last, next) = (Some("L229"), marked_lap("L229 same lap: addendum 4"));
        assert!(same_lap(last, next.as_deref()));
        assert!(!before_dispatch_in_lap(true, Some(90), Some(450_000), DIAL, true));
    }
    #[test]
    fn the_same_lap_marker_takes_the_desktops_id_and_the_laptops_alike() {
        let tail = |id: &str| serde_json::json!({ "type": "user", "message": { "content": format!("[chair:MAIN] {id}, yours: the packet") } }).to_string();
        for id in ["L741", "D741"] {
            assert!(dispatch_same_lap(Some(&tail(id)), &format!("[chair:MAIN] {id} same lap: addendum")), "{id}");
        }
        assert!(!dispatch_same_lap(Some(&tail("L741")), "[chair:MAIN] D741 same lap: addendum"), "the same number on the other machine is another lap");
        assert!(!dispatch_same_lap(Some(&tail("D741")), "[chair:MAIN] D741: a new packet"), "no marker, cut as before");
    }
    #[test]
    fn a_new_lap_id_is_cut_as_today() {
        assert!(!same_lap(Some("L229"), lap_id("L232, yours, after his restart").as_deref()));
        assert!(before_dispatch_in_lap(true, Some(90), Some(450_000), DIAL, false));
        assert!(!same_lap(Some("L229"), None), "no id is not the same lap");
    }
    #[test]
    fn a_pane_over_the_hard_window_is_never_helped_by_the_exception() {
        assert!(before_dispatch_in_lap(true, Some(90), Some(HARD_WINDOW + 1), DIAL, true));
        assert!(!before_dispatch_in_lap(true, Some(90), Some(HARD_WINDOW), DIAL, true));
    }
    #[test]
    fn the_lap_id_is_read_from_the_head_of_the_text_and_only_as_a_whole_token() {
        assert_eq!(lap_id(" L235, yours: skip the cut").as_deref(), Some("L235"));
        assert_eq!(lap_id("ML229 x"), None);
        assert_eq!(lap_id("L22 x L2290x"), None);
        assert_eq!(lap_id("D741 same lap: addendum").as_deref(), Some("D741"));
        assert_eq!(lap_id("MD229 D22 D2290x D: drive"), None);
        assert_eq!(lap_id(""), None);
    }
    #[test]
    fn the_last_chair_dispatch_names_the_pane_s_last_lap() {
        let j = concat!(
            r#"{"type":"user","message":{"content":"[chair:MAIN] L229, Addendum 2 (stamp)"}}"#, "\n",
            r#"{"type":"user","message":{"content":[{"type":"tool_result","content":"L999 noise"}]}}"#, "\n",
            r#"{"type":"user","message":{"content":[{"type":"text","text":"<pasted_content>[chair:MAIN] L232, yours</pasted_content>"}]}}"#, "\n",
            r#"{"type":"user","message":{"content":"[librarian:LIB] L240 not a chair dispatch"}}"#, "\n",
        );
        assert_eq!(last_dispatch_lap(j).as_deref(), Some("L232"));
        assert_eq!(last_dispatch_lap(""), None);
    }

    // L235 pane C's C1/C3 (red first).
    #[test]
    fn a_dispatch_without_the_marker_is_cut_as_today_even_when_it_names_the_same_lap_first() {
        assert_eq!(marked_lap("L229, addendum 4"), None);
        assert_eq!(marked_lap("L215 IS COLLATED; YOUR NEXT LAP IS L217"), None);
        assert_eq!(marked_lap("L229 same lap: addendum 4").as_deref(), Some("L229"));
        assert_eq!(marked_lap("L229, Same Lap - addendum").as_deref(), Some("L229"));
        assert_eq!(marked_lap("L229 addendum, the same lap as before"), None, "the marker is right after the id");
    }
    #[test]
    fn a_marker_with_another_id_than_the_panes_last_lap_is_cut() {
        assert!(!same_lap(Some("L229"), marked_lap("L232 same lap: x").as_deref()));
    }
    #[test]
    fn a_compact_summary_row_is_not_a_dispatch() {
        let j = concat!(
            r#"{"type":"user","message":{"content":"[chair:MAIN] L229 x"}}"#, "
",
            r#"{"type":"user","isCompactSummary":true,"message":{"content":"summary: [chair:MAIN] L221 quoted"}}"#, "
",
        );
        assert_eq!(last_dispatch_lap(j).as_deref(), Some("L229"));
    }

    // R3: with the key empty (or absent, or the config unreadable), a hand-back ring changes nothing.
    #[test]
    fn with_the_key_empty_a_handback_ring_changes_nothing() {
        for raw in [Some(cfg("[]")), Some(r#"{"data_dir":"x"}"#.to_string()), Some("not json".to_string()), None, Some(cfg(r#""B""#))] {
            let l = listing(raw.as_deref(), &[]);
            assert!(l.letters.is_empty(), "{raw:?}");
            assert_eq!(at_ring(l.has("B"), HANDBACK), None, "{raw:?}");
            assert!(!before_dispatch(l.has("B"), Some(240), Some(750_000), DIAL), "{raw:?}");
        }
    }

    // Addendum, R2: the cut before a dispatch.
    #[test]
    fn a_listed_cold_pane_over_the_dial_is_cut_before_its_dispatch() {
        assert!(before_dispatch(true, Some(240), Some(750_000), DIAL));
    }
    #[test]
    fn an_unlisted_warm_or_small_pane_receives_its_dispatch_at_once() {
        assert!(!before_dispatch(false, Some(240), Some(750_000), DIAL), "unlisted");
        assert!(!before_dispatch(true, Some(COLD_MIN - 1), Some(750_000), DIAL), "warm: a cut at the hand-back is the warm case");
        assert!(!before_dispatch(true, Some(240), Some(90_000), DIAL), "small");
        assert!(!before_dispatch(true, None, Some(750_000), DIAL), "no call read");
    }

    #[test]
    fn a_background_task_is_open_until_its_notification() {
        let start = r#"{"type":"user","message":{"content":[{"type":"tool_result","content":"Command running in background with ID: bruglnqfg. Output is being written to: x"}]},"toolUseResult":{"backgroundTaskId":"bruglnqfg"}}"#;
        let done = r#"{"type":"user","message":{"role":"user","content":"<task-notification>\n<task-id>bruglnqfg</task-id>\n<status>completed</status>\n</task-notification>"}}"#;
        let other = r#"{"type":"user","message":{"content":[{"type":"tool_result","content":"Command running in background with ID: b2. x"}]}}"#;
        assert_eq!(open_background_tasks(start), vec!["bruglnqfg".to_string()]);
        assert!(open_background_tasks(&format!("{start}\n{done}")).is_empty());
        assert_eq!(open_background_tasks(&format!("{start}\n{other}\n{done}")), vec!["b2".to_string()]);
        let side = r#"{"type":"user","isSidechain":true,"message":{"content":"Command running in background with ID: s1. x"}}"#;
        assert!(open_background_tasks(side).is_empty(), "a subagent's own task is the subagent's");
    }

    // Made-up rows in the shapes Claude Code writes.
    fn began(id: &str) -> String {
        format!(r#"{{"type":"user","message":{{"content":[{{"type":"tool_result","content":"Command running in background with ID: {id}. Output is being written to: x"}}]}},"toolUseResult":{{"backgroundTaskId":"{id}"}}}}"#)
    }
    fn notice(id: &str) -> String {
        format!(r"<task-notification>\n<task-id>{id}</task-id>\n<status>completed</status>\n<summary>x</summary>\n</task-notification>")
    }
    fn queued(id: &str) -> String {
        format!(r#"{{"type":"queue-operation","operation":"enqueue","content":"{}"}}"#, notice(id))
    }

    /// After a compaction the model's requests are kept as rows of their own, and they hold the old results again.
    #[test]
    fn tasks_that_began_and_ended_around_a_compaction_count_as_none() {
        let compact = r#"{"type":"system","subtype":"compact_boundary"}"#;
        let again = |id: &str| format!(r#"{{"type":"api-request-blob","message":{{"content":[{{"type":"tool_result","content":"Command running in background with ID: {id}. Output is being written to: x"}}]}}}}"#);
        let rows = [began("aa1"), queued("aa1"), began("aa2"), compact.to_string(), again("aa1"), again("aa2"), queued("aa2"), again("aa2")];
        assert!(open_background_tasks(&rows.join("\n")).is_empty(), "{:?}", open_background_tasks(&rows.join("\n")));
        let rows = [began("aa1"), queued("aa1"), began("aa3"), compact.to_string(), again("aa1"), again("aa3")];
        assert_eq!(open_background_tasks(&rows.join("\n")), vec!["aa3".to_string()], "one that still runs is kept over a compaction");
    }

    #[test]
    fn a_task_the_seat_stopped_itself_has_ended() {
        let stop = |m: &str| format!(r#"{{"type":"user","message":{{"content":[{{"type":"tool_result","content":"x"}}]}},"toolUseResult":{{"message":"{m}","task_id":"aa1","task_type":"local_bash"}}}}"#);
        assert!(open_background_tasks(&format!("{}\n{}", began("aa1"), stop("Successfully stopped task: aa1 (node x.js)"))).is_empty());
        assert_eq!(open_background_tasks(&format!("{}\n{}", began("aa1"), stop("Could not stop task aa1"))).len(), 1, "a stop that failed ends nothing");
    }

    #[test]
    fn a_task_whose_end_is_written_before_its_start_has_ended() {
        assert!(open_background_tasks(&format!("{}\n{}", queued("aa1"), began("aa1"))).is_empty());
    }

    #[test]
    fn a_text_that_quotes_the_start_line_is_no_task() {
        for quoted in ["12:    Command running in background with ID: aa1. x", "a log says: Command running in background with ID: aa1. x"] {
            let read = format!(r#"{{"type":"user","message":{{"content":[{{"type":"tool_result","content":"{quoted}"}}]}},"toolUseResult":{{"stdout":"{quoted}"}}}}"#);
            assert!(open_background_tasks(&read).is_empty(), "{quoted}");
        }
        for ty in ["user", "assistant"] {
            let said = format!(r#"{{"type":"{ty}","message":{{"content":[{{"type":"text","text":"Command running in background with ID: aa1. x"}}]}}}}"#);
            assert!(open_background_tasks(&said).is_empty(), "{ty}");
        }
    }

    /// The other side: a seat whose task still runs must not be cut because it read an old notice, or was told its task is slow.
    #[test]
    fn a_quoted_end_or_a_notice_without_a_status_ends_nothing() {
        let quoted = format!(r#"{{"type":"user","message":{{"content":[{{"type":"tool_result","content":"a log: {}"}}]}}}}"#, notice("aa1"));
        let slow = r#"{"type":"queue-operation","operation":"enqueue","content":"<task-notification>\n<task-id>aa1</task-id>\n<summary>it waits, <status>completed</status> is only its name</summary>\n</task-notification>"}"#;
        for row in [quoted.as_str(), slow] {
            assert_eq!(open_background_tasks(&format!("{}\n{row}", began("aa1"))), vec!["aa1".to_string()], "{row}");
        }
    }

    // ---- A's read, item 1 (the race), registered red first: the three cases the chair named, then the drop rule.
    const P: &str = "pane-b";
    const MIN: std::time::Duration = std::time::Duration::from_secs(60);
    #[test]
    fn race_a_dispatch_that_arrives_before_the_cuts_send_is_held_until_the_cut_resolves() {
        let mut p = Pending::default();
        let g = p.begin(P, 1_000).expect("a hand-back ring begins a pending cut");
        assert!(p.holds(P), "the dispatch arriving now is held, not written");
        assert_eq!(poll(true, false, MIN, 30 * MIN), Poll::Go, "the ringing turn ended and nothing began after it: the cut goes");
        assert!(p.mark_sent(P, g));
        assert!(p.resolve(P, g));
        assert!(!p.holds(P), "confirmed: the held dispatch is delivered");
    }
    #[test]
    fn race_a_dispatch_that_arrives_during_the_compaction_is_held_too() {
        let mut p = Pending::default();
        let g = p.begin(P, 1_000).unwrap();
        assert!(p.mark_sent(P, g));
        assert!(p.holds(P), "sent and not yet confirmed: still held");
        assert_eq!(p.begin(P, 2_000), None, "a cut that is sending is not replaced");
        assert!(p.resolve(P, g) && !p.holds(P));
    }
    #[test]
    fn race_the_30_minute_abandon_releases_the_held_dispatch() {
        let mut p = Pending::default();
        let g = p.begin(P, 1_000).unwrap();
        assert!(p.holds(P), "held while the ringing turn runs");
        assert_eq!(poll(false, false, 29 * MIN, 30 * MIN), Poll::Wait);
        assert!(matches!(poll(false, false, 30 * MIN, 30 * MIN), Poll::Drop(_)));
        assert!(p.resolve(P, g) && !p.holds(P), "dropped: what it held goes on");
    }
    #[test]
    fn a_cut_not_yet_sent_when_a_later_turn_begins_is_dropped() {
        assert!(matches!(poll(true, true, MIN, 30 * MIN), Poll::Drop(_)), "the later turn wins even if it has ended");
        assert!(matches!(poll(false, true, MIN, 30 * MIN), Poll::Drop(_)));
    }
    #[test]
    fn a_newer_handback_takes_the_pane_over_and_the_older_thread_cannot_release_it() {
        let mut p = Pending::default();
        let old = p.begin(P, 1_000).unwrap();
        let new = p.begin(P, 5_000).unwrap();
        assert!(!p.is_current(P, old) && p.is_current(P, new));
        assert!(!p.mark_sent(P, old) && !p.resolve(P, old), "the old thread can neither send nor release");
        assert!(p.holds(P));
        assert!(p.resolve(P, new) && !p.holds(P));
    }
    #[test]
    fn a_later_turn_is_a_prompt_after_the_ring_not_the_ringing_turns_own_rows() {
        let ring = chrono::DateTime::parse_from_rfc3339("2026-11-21T11:00:00Z").unwrap().timestamp_millis() as u64;
        let before = r#"{"type":"user","timestamp":"2026-11-21T10:59:00Z","message":{"content":"[chair:MAIN] the lap"}}"#;
        let result = r#"{"type":"user","timestamp":"2026-11-21T11:00:01Z","message":{"content":[{"type":"tool_result","content":"delivered"}]}}"#;
        let reply = r#"{"type":"assistant","timestamp":"2026-11-21T11:00:05Z","message":{"content":[{"type":"text","text":"done"}]}}"#;
        let side = r#"{"type":"user","isSidechain":true,"timestamp":"2026-11-21T11:00:06Z","message":{"content":"a subagent's prompt"}}"#;
        assert!(!later_turn_began(&[before, result, reply, side].join("\n"), ring));
        let next = r#"{"type":"user","timestamp":"2026-11-21T11:00:09Z","message":{"content":"[chair:MAIN] the next lap"}}"#;
        assert!(later_turn_began(&[before, result, reply, next].join("\n"), ring));
        let blocks = r#"{"type":"user","timestamp":"2026-11-21T11:00:09Z","message":{"content":[{"type":"text","text":"typed"}]}}"#;
        assert!(later_turn_began(blocks, ring));
    }

    // ---- A's read, item 2: the three survivors, each now a row.
    #[test]
    fn e3_a_pane_exactly_50_minutes_cold_is_cold() {
        assert!(before_dispatch(true, Some(COLD_MIN), Some(750_000), DIAL));
    }
    #[test]
    fn e6_a_context_that_could_not_be_read_is_not_counted_large() {
        assert!(!before_dispatch(true, Some(240), None, DIAL));
    }

    // L294: the dial at 100k (his order, 00:53). These pin the number; at 300k the 120k rows are red.
    #[test]
    fn l294_a_listed_pane_at_120k_is_cut_at_its_handback() {
        let l = listing(Some(&cfg(r#"["B"]"#)), &[]);
        assert_eq!(at_ring(l.has("B"), HANDBACK), Some(Ok(())));
        assert_eq!(after_turn(true, &[], Some(120_000), DIAL), Ok(120_000));
    }
    #[test]
    fn l294_a_listed_pane_at_90k_is_not() {
        assert!(after_turn(true, &[], Some(90_000), DIAL).is_err());
        assert!(!before_dispatch(true, Some(240), Some(90_000), DIAL));
    }
    #[test]
    fn l294_a_cold_pane_at_120k_is_cut_before_a_new_lap_s_dispatch() {
        assert!(before_dispatch_in_lap(true, Some(90), Some(120_000), DIAL, false));
    }
    #[test]
    fn l294_same_lap_at_500k_is_not_cut_before_its_dispatch() {
        let same = same_lap(Some("L294"), marked_lap("L294 same lap: addendum").as_deref());
        assert!(same);
        assert!(!before_dispatch_in_lap(true, Some(90), Some(500_000), DIAL, same));
    }
    #[test]
    fn l294_same_lap_at_650k_is_cut_past_the_hard_window() {
        assert!(before_dispatch_in_lap(true, Some(90), Some(650_000), DIAL, true));
    }
    #[test]
    fn l294_the_close_s_bar_is_not_moved_with_the_dial() {
        // The order: "Do NOT change the close's bar". close-small.js BIG stays 300000 while the dial is lower.
        let js = include_str!("../../tools/close-small.js");
        assert!(js.contains("const BIG = 300000;"), "the close's bar moved");
        assert!(DIAL < 300_000);
    }
    #[test]
    fn g1_a_ring_is_a_handback_only_when_it_points_into_the_handback_folder() {
        assert!(!is_handback("exo_memory/loop/packet_l218_cut_at_handback_B_2026-11-21.md"));
        assert!(!is_handback("p-l218-B_2026-11-21.md"));
    }

    // L370 (pane C, piece 4 fix 4, red first): a graph delivery `[graph:<lap> <from>→<to>]` (plan_graph_build_2026-12-14-D.md, the
    // seams) holds the same-lap exception, so a warm pane is not cut at every edge; a chair dispatch keeps today's rule exactly.
    fn user(text: &str) -> String {
        serde_json::json!({"type": "user", "message": {"content": text}}).to_string()
    }
    #[test]
    fn l370_a_graph_label_is_read_only_at_the_head_and_only_whole() {
        assert_eq!(graph_label("[graph:D716 n1→n2] the packet"), Some(("D716".into(), "n1".into(), "n2".into())));
        assert_eq!(graph_label("  [graph:D716 n2→n3]"), Some(("D716".into(), "n2".into(), "n3".into())));
        assert_eq!(graph_label("[chair:MAIN] L370: latest_packet accepts `[graph:`"), None, "a chair packet quoting the label is not one");
        assert_eq!(graph_label("note [graph:D716 n1→n2]"), None, "not at the head");
        assert_eq!(graph_label("[graph:D716 n1]"), None, "no edge");
        assert_eq!(graph_label("[graph:D716 →n2]"), None, "an empty end");
        assert_eq!(graph_label("[graph: n1→n2]"), None, "no lap");
        assert_eq!(graph_label("[graph:D716 n1→n2 extra]"), None, "three tokens");
        assert_eq!(graph_label("[graph:D716 n1→n2"), None, "unclosed");
        assert_eq!(graph_label(""), None);
    }
    #[test]
    fn l370_the_graph_label_is_read_inside_a_paste_wrapper() {
        assert_eq!(graph_label("<pasted_content id=\"e1\">\n[graph:D716 n1→n2] x"), Some(("D716".into(), "n1".into(), "n2".into())));
    }
    #[test]
    fn l370_a_graph_edge_into_a_pane_whose_last_edge_was_the_same_graph_lap_holds() {
        let tail = [user("[chair:MAIN] L369 old work"), user("[graph:D716 n1→n2] first edge")].join("\n");
        assert!(dispatch_same_lap(Some(&tail), "[graph:D716 n3→n2] back edge"));
    }
    #[test]
    fn l370_a_graph_edge_from_another_lap_is_cut_as_today() {
        let tail = [user("[graph:D715 n1→n2] an old graph")].join("\n");
        assert!(!dispatch_same_lap(Some(&tail), "[graph:D716 n1→n2] a new graph"));
        assert!(!dispatch_same_lap(None, "[graph:D716 n1→n2] no tail"), "no tail is not the same lap");
        assert!(!dispatch_same_lap(Some(""), "[graph:D716 n1→n2]"), "an empty tail is not the same lap");
    }
    #[test]
    fn l370_a_graph_edge_after_a_chair_dispatch_naming_the_same_lap_holds() {
        let tail = user("[chair:MAIN] D716 the first node's packet");
        assert!(dispatch_same_lap(Some(&tail), "[graph:D716 n2→n3]"));
    }
    #[test]
    fn l370_a_chair_dispatch_keeps_today_s_rule_after_a_graph_edge() {
        let tail = [user("[chair:MAIN] L370 the order"), user("[graph:D716 n1→n2] an edge")].join("\n");
        assert!(dispatch_same_lap(Some(&tail), "[chair:MAIN] L370 same lap: more"), "the chair's own last dispatch still decides");
        assert!(!dispatch_same_lap(Some(&tail), "[chair:MAIN] L370, more"), "no marker is cut as today");
        assert!(!dispatch_same_lap(Some(&tail), "[chair:MAIN] D716 same lap: x"), "a chair marker is read against the chair's last, not the graph's");
    }
    #[test]
    fn l370_a_graph_delivery_is_a_dispatch_text_the_lap_reader_finds_in_a_text_block() {
        let row = serde_json::json!({"type": "user", "message": {"content": [{"type": "text", "text": "<pasted_content id=\"a\">[graph:D716 n1→n2] x</pasted_content>"}]}}).to_string();
        assert_eq!(last_graph_lap(&row).as_deref(), Some("D716"));
        let summary = serde_json::json!({"type": "user", "isCompactSummary": true, "message": {"content": "[graph:D715 n1→n2] quoted"}}).to_string();
        assert_eq!(last_graph_lap(&[row, summary].join("\n")).as_deref(), Some("D716"), "a compact summary is not a delivery");
    }

    // D740: the app's labels, and the prompts a hand-off's turn is read from.

    /// Each label is the head its writer writes, read from the writer's own source: a writer that changes its label turns this red.
    #[test]
    fn every_delivery_label_is_the_head_its_writer_writes() {
        let main = crate::app_src();
        let graph = include_str!("graph.rs");
        let premise = include_str!("premise.rs");
        let exit = include_str!("pane_exit.rs");
        let warm = include_str!("warm.rs");
        let writers: [(&str, &str, &str); 17] = [
            ("[graph:", graph, "format!(\"[graph:{lap} {from}→{to}]\")"),
            ("[graph:", graph, "format!(\"[graph:{lap} →{END_TO}]\")"),
            ("[harmonia:HAR]", main, "let msg = format!(\"[harmonia:HAR] {text}\");"),
            ("[third-place]", main, "let msg = format!(\"[third-place] {text}\");"),
            ("[pane:", main, "let msg = format!(\"[pane:{letter}] {text}\");"),
            ("[pane:", premise, "format!(\"[pane:{letter}] premise_disputed ({lap}): {note}\")"),
            ("[librarian:LIB]", main, "let msg = format!(\"[librarian:LIB] {text}\");"),
            ("[chair:MAIN]", main, "let msg = format!(\"[chair:MAIN] {text}\");"),
            ("[delivery, from the app — not the keeper]", exit, "\"[delivery, from the app — not the keeper] REFUSED: your message to {to_short}"),
            ("[delivery, from the app — not the keeper]", main, "format!(\"[delivery, from the app — not the keeper] REFUSED: your message to {short}"),
            ("[committee]", main, "\"[committee] {} raised re: your thread"),
            ("[keep-warm, from the chair — not the keeper]", main, "const KEEP_WARM_TEXT: &str = \"[keep-warm, from the chair — not the keeper]"),
            ("[work turn — from the room, not the keeper, and not a keep-warm]", warm, "\"[work turn — from the room, not the keeper, and not a keep-warm] Lap {lap}: the pulse"),
            ("[work turn — from the room, not the keeper, and not a keep-warm]", warm, "\"[work turn — from the room, not the keeper, and not a keep-warm] Lap {lap}: every hand-back"),
            ("[work turn — from the room, not the keeper, and not a keep-warm]", warm, "\"[work turn — from the room, not the keeper, and not a keep-warm] The pass loop: {scan}"),
            ("[restart]", main, "const RESTART_LINE: &str = r\"[restart] "),
            ("[start, from the app — not the keeper]", main, "const START_LINE: &str = \"[start, from the app — not the keeper] look into the room\""),
        ];
        for (label, src, needle) in writers {
            assert!(src.contains(needle), "the writer of {label} no longer writes: {needle}");
            assert!(DELIVERY_LABELS.contains(&label), "{label} is written but not a delivery label");
        }
        for label in DELIVERY_LABELS {
            assert!(writers.iter().any(|(l, _, _)| *l == label), "{label} has no writer");
        }
    }

    /// Every message main.rs builds with a bracketed head is a delivery label, or one of the heads left out by name: a new writer
    /// with a new head turns this red until it is sorted.
    #[test]
    fn every_bracketed_message_head_is_sorted() {
        let left_out = ["[consonance]", "[dyad-spot]"]; // a settings line printed, never written to a seat; his dyad click
        let main = crate::app_src();
        let mut seen = 0;
        for (i, _) in main.match_indices("let msg = format!(\"[") {
            let rest = &main[i + "let msg = format!(\"".len()..];
            let end = rest.find(|c| c == ']' || c == '{').unwrap();
            let head = &rest[..=end];
            seen += 1;
            assert!(
                DELIVERY_LABELS.iter().any(|l| l.starts_with(head) || head.starts_with(l)) || left_out.contains(&head),
                "an unsorted head: {head}"
            );
        }
        assert!(seen >= 7, "{seen}: the scan found the writers");
        assert!(!DELIVERY_LABELS.iter().any(|l| crate::close_small::ASK.starts_with(l)), "his warm-seat click is not a delivery");
    }

    /// A label counts only where the prompt opens, a paste wrapper and leading blank lines aside.
    #[test]
    fn a_label_counts_only_where_the_prompt_opens() {
        assert!(opens_with_delivery_label("[pane:A] the hand-back"));
        assert!(opens_with_delivery_label("\n\n<pasted_content id=\"d7d4\">\n[harmonia:HAR] landed\n</pasted_content id=\"d7d4\">"));
        assert!(!opens_with_delivery_label("see [pane:A] above"), "a label inside his sentence");
        assert!(!opens_with_delivery_label("[compact warm seats] His click"));
        assert!(!opens_with_delivery_label(""));
        assert!(!opens_with_delivery_label("<pasted_content id=\"x\">\nhis own paste"));
        assert_eq!(head_line("\n<pasted_content id=\"d7d4\">\n[librarian:LIB] one\ntwo"), "[librarian:LIB] one");
        assert_eq!(head_line(""), "");
    }

    /// Words reaching the seat after a time: a user row, and a message typed mid-turn (a `queued_command` attachment), which
    /// `later_turn_began` alone does not see. Other attachments and the turn's own tool results are not words.
    #[test]
    fn words_typed_mid_turn_count_as_spoken_after() {
        let t = chrono::DateTime::parse_from_rfc3339("2026-12-19T16:34:21Z").unwrap().timestamp_millis() as u64;
        let typed = r#"{"type":"attachment","timestamp":"2026-12-19T16:34:24Z","attachment":{"type":"queued_command","prompt":"one more thing","commandMode":"prompt"}}"#;
        let hook = r#"{"type":"attachment","timestamp":"2026-12-19T16:34:24Z","attachment":{"type":"hook_success","content":"ok"}}"#;
        let result = r#"{"type":"user","timestamp":"2026-12-19T16:34:25Z","message":{"content":[{"type":"tool_result","content":"ok"}]}}"#;
        assert!(!later_turn_began(typed, t), "the builders' reading misses it");
        assert!(spoken_after(typed, t));
        assert!(!spoken_after(typed, t + 10_000), "typed before the time");
        assert!(!spoken_after(&[hook, result].join("\n"), t));
        let side = r#"{"type":"attachment","isSidechain":true,"timestamp":"2026-12-19T16:34:24Z","attachment":{"type":"queued_command","prompt":"a subagent's"}}"#;
        assert!(!spoken_after(side, t));
        let enqueued = r#"{"type":"queue-operation","operation":"enqueue","timestamp":"2026-12-19T16:34:23Z","content":"one more thing"}"#;
        let dequeued = r#"{"type":"queue-operation","operation":"dequeue","timestamp":"2026-12-19T16:34:23Z"}"#;
        assert!(spoken_after(enqueued, t), "the Enter itself");
        assert!(!spoken_after(dequeued, t));
    }

    /// The app's own work turn (warm.rs: owed work, and the chair's next pass) opens a turn no one typed, so a hand-off in it is the
    /// app's. Typed by him, with no delivery of it on record, the same words are his.
    #[test]
    fn a_hand_off_in_the_apps_own_work_turn_is_not_him_talking() {
        let ms = |t: &str| chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64;
        let heads: Vec<&str> = include_str!("warm.rs").split("format!(\n").skip(1).filter_map(|f| f.trim_start().strip_prefix('"')).filter(|f| f.starts_with("[work turn")).map(|f| f.split_once(']').unwrap().0).collect();
        assert_eq!(heads.len(), 3, "warm.rs writes three work turns: {heads:?}");
        for head in heads {
            let text = format!("{head}] Lap D761: the pulse has you owing a hand-back.");
            let row = serde_json::json!({"type": "user", "timestamp": "2026-12-19T16:00:00Z", "message": {"content": text}}).to_string();
            let at = ms("2026-12-19T16:06:00Z");
            assert!(begun_by_delivery(&row, at, &[(ms("2026-12-19T15:59:59Z"), head_line(&text))]), "read as him talking: {text}");
            assert!(!begun_by_delivery(&row, at, &[]), "the app wrote no such turn, and it is not read as his");
        }
    }

    /// The opening prompt steps over rows that are no one's words: a hook's meta row, a background task's notice. His message is
    /// not stepped over, and a prompt after the hand-off is never its opening.
    #[test]
    fn the_opening_prompt_steps_over_rows_that_are_no_ones_words() {
        let ms = |t: &str| chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64;
        let ring = "[pane:A] the hand-back";
        let delivery = r#"{"type":"user","timestamp":"2026-12-19T16:00:00Z","message":{"content":"[pane:A] the hand-back"}}"#;
        let meta = r#"{"type":"user","isMeta":true,"timestamp":"2026-12-19T16:00:01Z","message":{"content":"a hook's context"}}"#;
        let notice = r#"{"type":"user","timestamp":"2026-12-19T16:05:00Z","origin":{"kind":"task-notification"},"message":{"content":"the task is done"}}"#;
        let his = r#"{"type":"user","timestamp":"2026-12-19T16:05:00Z","message":{"content":"a question of his"}}"#;
        let d = [(ms("2026-12-19T15:59:59Z"), head_line(ring))];
        let at = ms("2026-12-19T16:06:00Z");
        assert!(begun_by_delivery(&[delivery, meta].join("\n"), at, &d), "a meta row");
        assert!(begun_by_delivery(&[delivery, notice].join("\n"), at, &d), "a task notice");
        assert!(!begun_by_delivery(&[delivery, his].join("\n"), at, &d), "his message");
        assert!(!begun_by_delivery(delivery, ms("2026-12-19T15:59:00Z"), &d), "a prompt after the hand-off");
    }

    /// A slash command he types opens a turn of his: its echo is his words, so a hand-off in that turn is talk, whatever the app
    /// delivered before it. Both echo shapes Claude Code writes (the name first, and a prompt command's message first), and
    /// `/compact` with words after it.
    #[test]
    fn his_slash_command_opening_a_turn_is_his_words() {
        let ms = |t: &str| chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64;
        let row = |at: &str, text: &str| serde_json::json!({"type": "user", "timestamp": at, "message": {"content": text}}).to_string();
        let delivery = row("2026-12-19T16:00:00Z", "[pane:A] the hand-back");
        let d = [(ms("2026-12-19T15:59:59Z"), head_line("[pane:A] the hand-back"))];
        let at = ms("2026-12-19T16:06:00Z");
        for his in [
            "<command-name>/review</command-name>\n            <command-message>review</command-message>\n            <command-args>the diff</command-args>",
            "<command-message>track-equations is running…</command-message>\n<command-name>/track-equations</command-name>",
            "<command-name>/compact</command-name>\n            <command-message>compact</command-message>\n            <command-args>keep the plan</command-args>",
            "<command-name>/model</command-name>\n            <command-message>model</command-message>\n            <command-args></command-args>",
        ] {
            let tail = [delivery.clone(), row("2026-12-19T16:05:00Z", his)].join("\n");
            assert!(!begun_by_delivery(&tail, at, &d), "his command read as a machine row: {his}");
        }
    }

    /// The echo of the bare `/compact` the app sends carries no words and starts no turn of its own, so it is still stepped over:
    /// the work it sits inside is the delivery's. Words outside its tags make it his.
    #[test]
    fn the_bare_compact_echo_is_still_stepped_over() {
        let ms = |t: &str| chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64;
        let row = |at: &str, text: &str| serde_json::json!({"type": "user", "timestamp": at, "message": {"content": text}}).to_string();
        let delivery = row("2026-12-19T16:00:00Z", "[pane:A] the hand-back");
        let d = [(ms("2026-12-19T15:59:59Z"), head_line("[pane:A] the hand-back"))];
        let at = ms("2026-12-19T16:06:00Z");
        let bare = "<command-name>/compact</command-name>\n            <command-message>compact</command-message>\n            <command-args></command-args>";
        let notice = r#"{"type":"user","timestamp":"2026-12-19T16:05:30Z","origin":{"kind":"task-notification"},"message":{"content":"done"}}"#;
        let tail = [delivery.clone(), row("2026-12-19T16:05:00Z", bare), notice.to_string()].join("\n");
        assert!(begun_by_delivery(&tail, at, &d), "the bare echo");
        let no_args = "<command-name>/compact</command-name><command-message>compact</command-message>";
        assert!(begun_by_delivery(&[delivery.clone(), row("2026-12-19T16:05:00Z", no_args)].join("\n"), at, &d), "no args tag");
        let words_after = format!("{bare}\nand then look at the plan");
        assert!(!begun_by_delivery(&[delivery.clone(), row("2026-12-19T16:05:00Z", &words_after)].join("\n"), at, &d), "his words after it");
        let unclosed = "<command-name>/compact</command-name>\n<command-args>keep the plan";
        assert!(!begun_by_delivery(&[delivery, row("2026-12-19T16:05:00Z", unclosed)].join("\n"), at, &d), "an unclosed tag is not the echo");
    }

    // A local command's frame as Claude Code writes it (real rows, the Third Place 12-19 and 09-02): a meta caveat row, the echo, the
    // command's output. The caveat's wording changed between those dates, and the older one is stamped 1 ms after its echo.
    const CAVEAT_NEW: &str = "<local-command-caveat>The command below was run directly in Claude Code, not sent to you as a message.</local-command-caveat>";
    const CAVEAT_OLD: &str = "<local-command-caveat>Caveat: The messages below were generated by the user while running local commands. DO NOT respond to these messages or otherwise consider them in your response unless the user explicitly asks you to.</local-command-caveat>";
    const MODEL_ECHO: &str = "<command-name>/model</command-name>\n            <command-message>model</command-message>\n            <command-args></command-args>";
    const MODEL_OUT: &str = "<local-command-stdout>Set model to `Opus 5.5` and saved as your default for new sessions</local-command-stdout>";
    fn frame_ms(t: &str) -> u64 {
        chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64
    }
    fn frame_row(at: &str, text: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": at, "message": {"role": "user", "content": text}}).to_string()
    }
    fn frame_meta(at: &str, text: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "isMeta": true, "timestamp": at, "message": {"role": "user", "content": [{"type": "text", "text": text}]}}).to_string()
    }
    /// A delivery's turn ends; `between`; a task's notice begins the turn that hands off at 16:10. True when the delivery began it.
    fn begun_around(between: &[String]) -> bool {
        let ring = "[pane:A] the hand-back";
        let mut rows = vec![frame_row("2026-12-19T16:00:00Z", ring)];
        rows.extend(between.iter().cloned());
        rows.push(r#"{"type":"user","timestamp":"2026-12-19T16:09:00Z","origin":{"kind":"task-notification"},"message":{"content":"<task-notification>done</task-notification>"}}"#.to_string());
        begun_by_delivery(&rows.join("\n"), frame_ms("2026-12-19T16:10:00Z"), &[(frame_ms("2026-12-19T15:59:59Z"), head_line(ring))])
    }

    /// A local command he runs between turns (`/model`, `/effort`, `/context` ...) sits in Claude Code's own frame and carries no
    /// words to the seat, so the work around it is still the delivery's: either caveat wording, args, the text-parts shape, two in a row.
    #[test]
    fn a_local_command_in_its_frame_is_not_his_words() {
        let t = "2026-12-19T16:05:00.000Z";
        assert!(begun_around(&[frame_meta(t, CAVEAT_NEW), frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT)]), "the /model frame");
        let older = [frame_meta("2026-12-19T16:05:00.001Z", CAVEAT_OLD), frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT)];
        assert!(begun_around(&older), "the older caveat, stamped after its echo");
        let args = MODEL_ECHO.replace("<command-args></command-args>", "<command-args>opus</command-args>");
        assert!(begun_around(&[frame_meta(t, CAVEAT_NEW), frame_row(t, &args), frame_row(t, MODEL_OUT)]), "with args");
        let parts = serde_json::json!({"type": "user", "timestamp": t, "message": {"content": [{"type": "text", "text": MODEL_ECHO}]}}).to_string();
        assert!(begun_around(&[frame_meta(t, CAVEAT_NEW), parts, frame_row(t, MODEL_OUT)]), "the echo as text parts");
        let effort = "<command-name>/effort</command-name>\n            <command-message>effort</command-message>\n            <command-args>high</command-args>";
        let u = "2026-12-19T16:06:00.000Z";
        let two = [
            frame_meta(t, CAVEAT_NEW), frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT),
            frame_meta(u, CAVEAT_NEW), frame_row(u, effort), frame_row(u, "<local-command-stdout>Set effort level to high</local-command-stdout>"),
        ];
        assert!(begun_around(&two), "two local commands back to back");
    }

    /// Only the whole frame steps an echo over: without the caveat before it, without the output after it, with another row
    /// between, or with words outside its tags, the echo is his and the seat keeps its thread.
    #[test]
    fn an_echo_outside_a_whole_frame_is_his() {
        let t = "2026-12-19T16:05:00.000Z";
        assert!(!begun_around(&[frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT)]), "no caveat");
        assert!(!begun_around(&[frame_meta(t, CAVEAT_NEW), frame_row(t, MODEL_ECHO)]), "no output");
        assert!(!begun_around(&[frame_meta(t, CAVEAT_NEW), frame_row(t, MODEL_ECHO), frame_row(t, "his words")]), "his words after it");
        assert!(!begun_around(&[frame_row(t, CAVEAT_NEW), frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT)]), "a caveat that is not meta");
        assert!(!begun_around(&[frame_meta(t, "a hook's context"), frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT)]), "a meta row that is not the caveat");
        let notice = r#"{"type":"user","timestamp":"2026-12-19T16:05:00Z","origin":{"kind":"task-notification"},"message":{"content":"<task-notification>x</task-notification>"}}"#;
        assert!(!begun_around(&[frame_meta(t, CAVEAT_NEW), notice.to_string(), frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT)]), "a row between the caveat and the echo");
        assert!(!begun_around(&[frame_meta(t, CAVEAT_NEW), frame_row(t, MODEL_ECHO), notice.to_string(), frame_row(t, MODEL_OUT)]), "a row between the echo and the output");
        let words = format!("{MODEL_ECHO}\nand look at the plan");
        assert!(!begun_around(&[frame_meta(t, CAVEAT_NEW), frame_row(t, &words), frame_row(t, MODEL_OUT)]), "words outside its tags");
        let only_message = "<command-message>model</command-message>";
        assert!(!begun_around(&[frame_meta(t, CAVEAT_NEW), frame_row(t, only_message), frame_row(t, MODEL_OUT)]), "no command name");
        let side = serde_json::json!({"type": "user", "isSidechain": true, "isMeta": true, "timestamp": t, "message": {"content": CAVEAT_NEW}}).to_string();
        assert!(!begun_around(&[side, frame_row(t, MODEL_ECHO), frame_row(t, MODEL_OUT)]), "a subagent's caveat");
    }

    /// The app's own `/compact` in its real surround (caveat, echo, the output 46 s later, the compaction's attachments and its
    /// summary) is stepped over as before.
    #[test]
    fn the_apps_compact_in_its_real_surround_is_stepped_over() {
        let t = "2026-12-19T16:05:00.000Z";
        let echo = "<command-name>/compact</command-name>\n            <command-message>compact</command-message>\n            <command-args></command-args>";
        let rows = [
            frame_meta(t, CAVEAT_NEW),
            frame_row(t, echo),
            frame_row("2026-12-19T16:05:46.000Z", "<local-command-stdout>\u{1b}[2mCompacted (ctrl+o to see full summary)\u{1b}[22m</local-command-stdout>"),
            r#"{"type":"attachment","timestamp":"2026-12-19T16:05:45.500Z","attachment":{"type":"compact_file_reference"}}"#.to_string(),
            serde_json::json!({"type": "user", "isCompactSummary": true, "timestamp": "2026-12-19T16:05:45.000Z", "message": {"content": "This session is being continued from a previous conversation."}}).to_string(),
        ];
        assert!(begun_around(&rows));
    }

    /// A delivery is recorded at the moment its write began, so the seat's row matches it however long the submit check then took.
    /// The same row against a record taken when the write returned, after a slow check, does not match: that was the miss.
    #[test]
    fn a_record_taken_before_the_write_matches_a_slow_submit() {
        let ms = |t: &str| chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64;
        let write_began = ms("2026-12-19T16:00:00Z");
        let delivery = r#"{"type":"user","timestamp":"2026-12-19T16:00:00.300Z","message":{"content":"[pane:A] the hand-back"}}"#;
        let head = head_line("[pane:A] the hand-back");
        let at = ms("2026-12-19T16:06:00Z");
        // the paste waited up to 1.5 s to be drawn, then the Enter, then the last composer reading at +2.3 s
        let returned = write_began + 1_500 + 900 + 2_300;
        assert!(begun_by_delivery(delivery, at, &[(write_began, head.clone())]), "stamped before the write");
        assert!(!begun_by_delivery(delivery, at, &[(returned, head)]), "stamped after a slow submit check");
    }
}
