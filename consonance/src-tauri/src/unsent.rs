//! A message of ours never stands unsent in an input box (a child of delivery.rs, which declares and calls it).
//!
//! WHAT CLAUDE CODE DOES (2.1.358, `bin/esc_probe`): an Esc pressed before the answer has begun is not an interrupt. It hands the prompt
//! back into the input box, with every message queued behind it, and writes no "interrupted" row. Once the answer has begun the same Esc
//! cuts the turn and the box stays empty. So the app's Esc for a newer order, seconds after a message went in, took that message out of its
//! turn, and the newer order then waited behind a box that held text.
//!
//! THREE HANDS, each for when the one before it misses:
//!   1. `sparing`: no Esc into a turn that has written nothing yet. The newer order goes in behind it, and Claude Code queues it.
//!   2. `enter_after_esc`: after an Esc of ours, our own message found in the box is entered, once, and the board says so.
//!   3. `look` and `messages_unsent`: what still stands is an alarm in his window, with a button (ui/unsent-alarm.js).
//!
//! HIS LINE IS NEVER ENTERED. The box must be our messages and nothing else, letter for letter (white space aside, which wrapping changes).
//! A long message is drawn as `[Pasted text #2 +23 lines]`, which shows no letters: it counts as ours only while no key has been pressed in
//! that pane since. And hand 2 presses nothing at all once he has touched the keys (`typed`).
use super::*;

/// How many of the messages last written into a pane are kept to know the box by.
const OURS_KEPT: usize = 16;
/// Our own message is entered by itself only this long after our Esc; later it is an alarm.
const AFTER_ESC: Duration = Duration::from_secs(30);
/// A key pressed this shortly before our Esc may still be on its way to the screen.
const KEYS_BEFORE: Duration = Duration::from_secs(2);
/// A message of ours in the box this long is an alarm. Shorter is a paste waiting for its own Enter (`SUBMIT_CHECK_GAPS_MS`).
const STANDS_AFTER: Duration = Duration::from_secs(5);
/// How much of a transcript's end is read for the turn's first row.
const TAIL_BYTES: u64 = 256 * 1024;

/// What the input box holds.
#[derive(Debug, PartialEq, Eq, Clone, Copy)]
enum Holds {
    /// Our messages and nothing else.
    Ours,
    /// One of ours, and something more.
    OursAndMore,
    Other,
}

struct Standing {
    since: Instant,
    alone: bool,
    told: bool,
}

#[derive(Default)]
struct Box_ {
    ours: VecDeque<String>,
    wrote: Option<Instant>,
    esc: Option<Instant>,
    /// Our message was entered after that Esc: once is all.
    entered: bool,
    typed: Option<Instant>,
    standing: Option<Standing>,
}

impl Box_ {
    /// No key of his since the app last did something here.
    fn untouched(&self) -> bool {
        let Some(typed) = self.typed else { return true };
        self.wrote.max(self.esc).is_some_and(|ours| typed + KEYS_BEFORE < ours)
    }
    fn may_enter(&self, now: Instant) -> bool {
        !self.entered && self.untouched() && self.esc.is_some_and(|t| now.saturating_duration_since(t) <= AFTER_ESC)
    }
}

fn boxes() -> std::sync::MutexGuard<'static, BTreeMap<String, Box_>> {
    static BOXES: Mutex<BTreeMap<String, Box_>> = Mutex::new(BTreeMap::new());
    harvest_guard::recover(BOXES.lock())
}

/// Called with every message written into a pane. A slash command is not kept: he types the same letters.
pub(super) fn remember(pane: &str, text: &str) {
    if native_door::is_command(text) {
        return;
    }
    let mut all = boxes();
    let b = all.entry(pane.to_string()).or_default();
    b.wrote = Some(Instant::now());
    b.ours.push_back(text.to_string());
    if b.ours.len() > OURS_KEPT {
        b.ours.pop_front();
    }
}

/// Called with everything the window sends into a pane. The terminal's own answers (its size, its colours, focus, the mouse) are no keys.
pub(super) fn typed(pane: &str, data: &str) {
    let answer = data.starts_with("\x1b]")
        || data.starts_with("\x1bP")
        || data.starts_with("\x1b[<")
        || data.strip_prefix("\x1b[").is_some_and(|d| d.ends_with(['c', 'R', 'y', 'n', 'I', 'O']));
    if !data.is_empty() && !answer {
        boxes().entry(pane.to_string()).or_default().typed = Some(Instant::now());
    }
}

/// Called once an Esc of ours is written.
pub(super) fn note_esc(pane: &str) {
    let mut all = boxes();
    let b = all.entry(pane.to_string()).or_default();
    b.esc = Some(Instant::now());
    b.entered = false;
}

// ---- 1: no Esc into a turn that has written nothing yet

/// Has the turn on this pane written nothing yet? `tail` is the end of its transcript, `stamp_at` when its own hooks last wrote. PURE.
/// A turn begins at its prompt's row or at the stamp, whichever is later (the row can be seconds behind a slow hook, and a stamp that says
/// "done" is older than the turn that runs now). Nothing to go by: false, and the Esc goes as it always did.
fn nothing_said(tail: &str, stamp_at: Option<u64>) -> bool {
    let (mut prompt, mut spoke) = (None::<u64>, None::<u64>);
    for v in tail.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        if ["isSidechain", "isMeta", "isCompactSummary"].iter().any(|k| v.get(*k).and_then(|b| b.as_bool()) == Some(true)) {
            continue;
        }
        let Some(at) = v.get("timestamp").and_then(|t| t.as_str()).and_then(iso_utc_ms) else { continue };
        let result = || v["message"]["content"].as_array().is_some_and(|parts| parts.iter().any(|p| p["type"] == "tool_result"));
        match v.get("type").and_then(|t| t.as_str()) {
            Some("assistant") => spoke = spoke.max(Some(at)),
            Some("user") if result() || interrupt_record_at(&v).is_some() => spoke = spoke.max(Some(at)),
            Some("user") => prompt = prompt.max(Some(at)),
            _ => {}
        }
    }
    // no row of either kind in what was read: one long row can fill it, and that says nothing about when the turn began
    (prompt.is_some() || spoke.is_some()) && spoke <= prompt.max(stamp_at)
}

fn turn_just_begun(app: &AppHandle, pane: &str) -> bool {
    let Some(t) = harvest_guard::recover(app.state::<PaneTranscripts>().0.lock()).get(pane).cloned() else { return false };
    if !t.exists() {
        return true; // a fresh seat, its first prompt still in the hooks
    }
    read_tail(&t, TAIL_BYTES).is_some_and(|tail| nothing_said(&tail, stamp_written_at(pane)))
}

/// May the Esc of a STOP or a newer order go into this pane now? False, and the board says why, while its turn has written nothing.
pub(super) fn esc_may_go(app: &AppHandle, pane: &str) -> bool {
    if !turn_just_begun(app, pane) {
        return true;
    }
    chair_audit(app, format!(
        "NO ESC -> {}: its turn has only just begun and has written nothing yet, and an Esc now would put the message it began with back \
         into the input box, unsent. The newer message goes in behind it",
        short_id(pane)
    ));
    false
}

impl Interrupt {
    /// The decision at the door, with the Esc left out for a turn that has written nothing yet.
    pub(super) fn sparing(self, app: &AppHandle, pane: &str) -> Interrupt {
        match self {
            Interrupt::EscThenDeliver if !esc_may_go(app, pane) => Interrupt::DeliverPlain,
            d => d,
        }
    }
}

// ---- 2: our own message in the box after our Esc

/// Is this region (white space out) made of our messages and nothing else? `folded` lets a `[Pasted text #k +n lines]` stand for one of
/// ours with n newlines. PURE.
fn made_of(region: &str, ours: &[String], folded: bool) -> bool {
    let rest = |after: &str| after.is_empty() || made_of(after, ours, folded);
    if ours.iter().any(|m| !m.is_empty() && region.strip_prefix(squeeze(m).as_str()).is_some_and(rest)) {
        return true;
    }
    let Some(end) = region.starts_with("[Pastedtext#").then(|| region.find(']')).flatten() else { return false };
    let (mark, after) = region.split_at(end + 1);
    let lines = pasted_placeholder_lines(mark);
    folded && ours.iter().any(|m| lines.contains(&m.matches('\n').count())) && rest(after)
}

/// What the box on this screen holds. PURE.
fn holds(rendered: &[String], ours: &[String], folded: bool) -> Holds {
    let Some(i) = composer_row(rendered) else { return Holds::Other };
    let end = rendered[i + 1..].iter().position(|l| is_separator_rule(l)).map_or(rendered.len(), |k| i + 1 + k);
    let region = squeeze(&rendered[i..end].concat());
    let region = region.trim_start_matches('\u{276f}');
    if region.is_empty() || open_dialog(rendered).is_some() {
        Holds::Other
    } else if made_of(region, ours, folded) {
        Holds::Ours
    } else if ours.iter().any(|m| ours_in_box(rendered, m)) && (folded || !region.contains("[Pastedtext#")) {
        Holds::OursAndMore
    } else {
        Holds::Other
    }
}

fn holds_now(b: &Box_, rendered: &[String]) -> Holds {
    let mut ours: Vec<String> = b.ours.iter().cloned().collect();
    ours.push(START_LINE.to_string()); // it goes in on the start command, never through a write of ours
    holds(rendered, &ours, b.untouched())
}

type Screen<'a> = &'a mut dyn FnMut() -> Option<(Vec<String>, Vec<String>)>;

/// One lone Enter, with the pane's pen in hand and the box read again under it. `may` is asked of the pane as it is then. True: pressed.
fn press(pane: &str, w: &mut dyn Write, read: Screen, sleep: &mut dyn FnMut(Duration), may: &dyn Fn(&Box_) -> bool) -> Result<bool, String> {
    sleep(Duration::from_millis(LOOK_SETTLE_MS));
    let Some((rendered, _)) = read() else { return Ok(false) };
    {
        let mut all = boxes();
        let Some(b) = all.get_mut(pane) else { return Ok(false) };
        if !may(b) || holds_now(b, &rendered) != Holds::Ours {
            return Ok(false);
        }
        b.entered = true;
        b.standing = None;
    }
    w.write_all(b"\r").and_then(|_| w.flush()).map_err(|e| e.to_string())?;
    Ok(true)
}

/// Our own message, found in the box after our Esc, is entered once. True: it was.
fn enter_own(pane: &str, w: &mut dyn Write, read: Screen, sleep: &mut dyn FnMut(Duration), now: Instant) -> Result<bool, String> {
    press(pane, w, read, sleep, &|b| b.may_enter(now))
}

/// `enter_own` on the live pane, and its row. Asked after every Esc of ours, and by the drain when the box reads as text.
pub(super) fn enter_after_esc(app: &AppHandle, pane: &str) -> bool {
    if !boxes().get(pane).is_some_and(|b| b.may_enter(Instant::now())) {
        return false;
    }
    let emus = app.state::<PaneEmus>();
    let mut read = || live_screen(&emus, pane).map(|(rendered, typed, _)| (rendered, typed));
    let short = short_id(pane);
    let pressed = pane_writer(&app.state::<Panes>(), pane).and_then(|writer| {
        let mut w = harvest_guard::recover(writer.lock());
        enter_own(pane, &mut **w, &mut read, &mut |d| std::thread::sleep(d), Instant::now())
    });
    match pressed {
        Ok(false) => return false,
        Ok(true) => chair_audit(app, format!(
            "ENTERED AGAIN -> {short}: our own message stood in its input box after our Esc, and nothing else did; one Enter sent it"
        )),
        Err(e) => {
            chair_audit(app, format!("NOT ENTERED -> {short}: our own message stands in its input box after our Esc, and the Enter could not be written ({e})"));
            return false;
        }
    }
    // the newer message is pasted next, and only into an empty box
    for _ in 0..10 {
        std::thread::sleep(Duration::from_millis(150));
        if pane_state(&emus, pane).3.is_empty() {
            break;
        }
    }
    true
}

// ---- 3: what still stands is shown to him

/// One reading of the box. Returns the board's row once, when our message has stood for `STANDS_AFTER`.
fn stand(pane: &str, what: Holds, now: Instant) -> Option<String> {
    let mut all = boxes();
    let b = all.get_mut(pane)?;
    if what == Holds::Other {
        b.standing = None;
        return None;
    }
    let s = b.standing.get_or_insert(Standing { since: now, alone: true, told: false });
    s.alone = what == Holds::Ours;
    if s.told || now.saturating_duration_since(s.since) < STANDS_AFTER {
        return None;
    }
    s.told = true;
    Some(format!(
        "OUR OWN MESSAGE STANDS UNSENT -> {}: it is in the input box{}. The window shows an alarm for it; an Enter in that pane sends it",
        short_id(pane),
        if s.alone { "" } else { ", with something more, so the app presses nothing" }
    ))
}

/// The drain's look at a pane whose queue it is about to read. True: our message was just entered, so the pane is left for this tick.
pub(super) fn look(app: &AppHandle, pane: &str, composer: Composer) -> bool {
    if composer != Composer::HasText {
        if composer.is_empty() {
            stand(pane, Holds::Other, Instant::now());
        }
        return false;
    }
    if enter_after_esc(app, pane) {
        return true;
    }
    if let Some(row) = live_screen(&app.state::<PaneEmus>(), pane).and_then(|(rendered, _, _)| {
        let what = boxes().get(pane).map(|b| holds_now(b, &rendered))?;
        stand(pane, what, Instant::now())
    }) {
        chair_audit(app, row);
    }
    false
}

/// One alarm, as the page reads it.
#[derive(Serialize, Clone, Debug, PartialEq, Eq)]
pub(super) struct UnsentRow {
    pane: String,
    label: String,
    /// How long it has stood, in seconds.
    seconds: u64,
    /// Nothing else is in the box, so the button may send it.
    alone: bool,
}

fn standing(now: Instant) -> Vec<(String, u64, bool)> {
    boxes()
        .iter()
        .filter_map(|(pane, b)| {
            let s = b.standing.as_ref()?;
            let stood = now.saturating_duration_since(s.since);
            (stood >= STANDS_AFTER).then(|| (pane.clone(), stood.as_secs(), s.alone))
        })
        .collect()
}

/// Every message of ours that stands unsent. Each is read off its screen again, so one he has sent or cleared is gone from the list.
#[tauri::command]
pub(super) fn messages_unsent(app: AppHandle) -> Vec<UnsentRow> {
    let now = Instant::now();
    let found = standing(now);
    if found.is_empty() {
        return Vec::new();
    }
    let letters = read_letters();
    let names = harvest_guard::recover(app.state::<PaneNames>().0.lock()).clone();
    found
        .into_iter()
        .filter_map(|(pane, seconds, _)| {
            let what = live_screen(&app.state::<PaneEmus>(), &pane)
                .and_then(|(rendered, _, _)| boxes().get(&pane).map(|b| holds_now(b, &rendered)))
                .unwrap_or(Holds::Other);
            stand(&pane, what, now);
            if what == Holds::Other {
                return None;
            }
            let given = names.iter().find(|(_, id)| **id == pane).map(|(n, _)| n.as_str());
            let label = waiting_label(&pane, given, letters.get(&pane).map(String::as_str));
            Some(UnsentRow { pane, label, seconds, alone: what == Holds::Ours })
        })
        .collect()
}

/// His click on the alarm. The box is read again under the pane's pen: one Enter if it still holds our message and nothing else.
#[tauri::command(async)]
pub(super) fn enter_unsent(app: AppHandle, pane: String) -> Result<(), String> {
    let emus = app.state::<PaneEmus>();
    let mut read = || live_screen(&emus, &pane).map(|(rendered, typed, _)| (rendered, typed));
    let writer = pane_writer(&app.state::<Panes>(), &pane)?;
    let pressed = press(&pane, &mut **harvest_guard::recover(writer.lock()), &mut read, &mut |d| std::thread::sleep(d), &|_| true)?;
    if !pressed {
        return Err("its input box no longer holds that message alone; look at the pane".to_string());
    }
    chair_audit(&app, format!("ENTERED -> {}: our own message stood unsent in its input box, and the button in the window sent it", short_id(&pane)));
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const PACKET: &str = "[graph:D9 →piece] Your packet: C:\\x\\packet.md. When you finish, call hand_on.\nSecond line.\n[sent 2026-12-24T05:49:35Z · Dec 24, 11:49 PM local]";

    fn screen(box_lines: &[&str]) -> Vec<String> {
        let rule = "\u{2500}".repeat(60);
        let mut s = vec!["● an older reply".to_string(), rule.clone()];
        s.extend(box_lines.iter().enumerate().map(|(i, l)| if i == 0 { format!("\u{276f} {l}") } else { format!("  {l}") }));
        s.extend([rule, "  bypass permissions on".to_string()]);
        s
    }
    /// The packet as the box draws it, wrapped at another width than it was written in.
    fn packet_box(after: &str) -> Vec<String> {
        let flat: Vec<char> = PACKET.replace('\n', " ").chars().collect();
        let mut rows: Vec<String> = flat.chunks(50).map(|c| c.iter().collect()).collect();
        rows.last_mut().unwrap().push_str(after);
        screen(&rows.iter().map(String::as_str).collect::<Vec<_>>())
    }
    /// Every Enter the app would press by itself, looking `times` times.
    fn enters(pane: &str, shown: &[String], times: usize) -> usize {
        let mut out = Vec::<u8>::new();
        for _ in 0..times {
            enter_own(pane, &mut out, &mut || Some((shown.to_vec(), shown.to_vec())), &mut |_| {}, Instant::now()).unwrap();
        }
        assert!(out.iter().all(|b| *b == b'\r'), "something other than an Enter was written: {out:?}");
        out.len()
    }
    fn row(kind: &str, at: &str, content: serde_json::Value) -> String {
        serde_json::json!({ "type": kind, "timestamp": format!("2026-12-24T05:49:{at}Z"), "message": { "role": kind, "content": content } }).to_string() + "\n"
    }
    fn ms(at: &str) -> Option<u64> {
        iso_utc_ms(&format!("2026-12-24T05:49:{at}Z"))
    }

    /// The packet's row is in, the chair's note comes five seconds later, and the seat has written nothing.
    #[test]
    fn a_turn_that_has_written_nothing_yet_is_told_from_one_at_work() {
        let old = row("user", "01.000", "an older order".into()) + &row("assistant", "20.000", "done".into());
        let begun = old.clone() + &row("user", "45.061", PACKET.into());
        assert!(nothing_said(&begun, ms("44.000")), "its prompt's row is the last word");
        assert!(nothing_said(&old, ms("44.000")), "the row is still behind its hooks: the stamp is newer than anything written");
        assert!(nothing_said(&row("user", "45.061", PACKET.into()), None), "a fresh seat with no stamp");
        // at work, and the Esc goes as before
        let works = begun.clone() + &row("assistant", "49.000", "I read the packet".into());
        assert!(!nothing_said(&works, ms("44.000")));
        let tool = begun.clone() + &row("user", "52.000", serde_json::json!([{ "type": "tool_result", "content": "x" }]));
        assert!(!nothing_said(&tool, ms("44.000")), "a tool's result is no prompt: the seat has spoken");
        let cut = begun + &row("user", "50.000", "[Request interrupted by user]".into());
        assert!(!nothing_said(&cut, ms("44.000")), "nor is an interrupt");
        assert!(!nothing_said("", ms("44.000")) && !nothing_said("not json\n", None), "nothing to go by: as before");
    }

    /// Both doors and the drain ask it, before the pane is taken and before the Esc.
    #[test]
    fn no_esc_goes_out_without_asking() {
        let s = crate::app_src();
        let body = |name: &str| { let at = s.find(name).unwrap_or_else(|| panic!("no {name}")); &s[at..at + s[at..].find("\n}\n").unwrap()] };
        assert_eq!(body(concat!("fn gate_or_", "queue(")).matches(".sparing(app, pane_id).taking(pane_id, msg) {").count(), 2, "a STOP, and a newer order");
        let drain = body(concat!("fn drain_", "inboxes("));
        assert_eq!(drain.matches("unsent::esc_may_go(app, &pane) {").count(), 2, "a STOP that waited, and an order that waited");
        let esc = body(concat!("fn send_esc_", "and_settle("));
        assert!(esc.find("unsent::note_esc(pane_id)").unwrap() < esc.find("unsent::enter_after_esc(app, pane_id)").unwrap());
        assert!(drain.find("unsent::look(app, &pane, composer)").unwrap() < drain.find("note_reading(&pane, composer)").unwrap(), "a box about to be entered is not noted as his draft");
        assert!(body("fn pty_write(").contains("unsent::typed(&pane, &data);"), "his keys are not seen");
        assert!(body("fn note_delivered(").contains("unsent::remember(pane, text);"), "what we write is not known");
    }

    #[test]
    fn our_own_message_pulled_back_by_our_esc_is_entered_once() {
        let pane = "unsent-own";
        remember(pane, "[pane:B] an older ring");
        remember(pane, PACKET);
        assert_eq!(enters(pane, &packet_box(""), 1), 0, "no Esc of ours: the paste's own check has it");
        note_esc(pane);
        assert_eq!(enters(pane, &packet_box(""), 5), 1, "once, however often it is looked at");
        note_esc(pane);
        assert_eq!(enters(pane, &packet_box(""), 1), 1, "a later Esc is a new case");
        // what was queued behind it comes back with it, in one box
        let two = "[chair:MAIN] a newer order";
        remember(pane, two);
        note_esc(pane);
        assert_eq!(enters(pane, &packet_box(two), 1), 1);
        // the line a fresh seat starts with goes in on its start command
        typed("unsent-start", "");
        note_esc("unsent-start");
        assert_eq!(enters("unsent-start", &screen(&[START_LINE]), 1), 1);
        // a long one, folded up
        note_esc(pane);
        assert_eq!(enters(pane, &screen(&["[Pasted text #2 +2 lines]"]), 1), 1);
    }

    /// The last rows of real seats, three seconds after the Esc (`bin/esc_probe`, Claude Code 2.1.358, 110 columns).
    #[test]
    fn a_real_box_with_our_message_pulled_back_is_known() {
        const LONG: &str = "[probe] Think about how a tide mill works, then write four hundred words about it.\nNo tools are needed.\nBegin with the word: mill";
        const SECOND: &str = "[probe two] A newer order. Stop the piece about the mill.\nReply with the one word: second";
        let rule = "\u{2500}".repeat(110);
        let real = |rows: &[&str]| -> Vec<String> {
            let mut s = vec![rule.clone()];
            s.extend(rows.iter().map(|r| r.to_string()));
            s.extend([rule.clone(), "  7d 60%".into(), "  \u{23f5}\u{23f5} bypass permissions on (shift+tab to cycle)".into()]);
            s
        };
        let first = ["\u{276f} [probe] Think about how a tide mill works, then write four hundred words about it.", "  No tools are needed.", "  Begin with the word: mill"];
        let ours = [LONG.to_string(), SECOND.to_string()];
        assert_eq!(holds(&real(&first), &ours, false), Holds::Ours);
        let both = [&first[..], &["  [probe two] A newer order. Stop the piece about the mill.", "  Reply with the one word: second"]].concat();
        assert_eq!(holds(&real(&both), &ours, false), Holds::Ours, "what was queued behind it comes back in the same box");
        let folded = real(&["\u{276f} [Pasted text #2 +2 lines]"]);
        assert_eq!((holds(&folded, &ours, true), holds(&folded, &ours, false)), (Holds::Ours, Holds::Other), "folded: ours only while no key was pressed");
        let typed = real(&[first[0], first[1], "  Begin with the word: millx"]);
        assert_eq!(holds(&typed, &ours, true), Holds::OursAndMore, "one letter typed onto it");
    }

    #[test]
    fn a_line_with_a_letter_of_his_is_never_entered() {
        let pane = "unsent-his";
        remember(pane, PACKET);
        note_esc(pane);
        for his in [packet_box("x"), screen(&["x", "[graph:D9 →piece] Your packet: C:\\x\\packet.md."]), screen(&["a line of his"]), screen(&["[Pasted text #2 +2 lines] x"]), screen(&["[Pasted text #2 +7 lines]"]), screen(&[""])] {
            assert_eq!(enters(pane, &his, 3), 0, "{his:#?}");
        }
        // the letters are ours, and he has a hand on the keys: a space shows nowhere
        assert_eq!(enters(pane, &packet_box(""), 0), 0);
        typed(pane, " ");
        assert_eq!(enters(pane, &packet_box(""), 3), 0, "he typed after our Esc");
        assert_eq!(enters(pane, &screen(&["[Pasted text #2 +2 lines]"]), 3), 0, "his own paste of as many lines");
        // a key just before our Esc may still be on its way to the screen
        note_esc(pane);
        assert_eq!(enters(pane, &packet_box(""), 3), 0);
        // the premise: the same box, with no hand on the keys, is entered
        let other = "unsent-his-control";
        remember(other, PACKET);
        typed(other, "\x1b[1;1R"); // the terminal's own answer is no key
        note_esc(other);
        assert_eq!(enters(other, &packet_box(""), 1), 1);
    }

    #[test]
    fn what_still_stands_is_an_alarm_and_its_button_sends_only_ours() {
        let (pane, t0) = ("unsent-alarm", Instant::now());
        remember(pane, PACKET);
        let late = t0 + STANDS_AFTER;
        let mine = |now| standing(now).into_iter().filter(|r| r.0 == pane).collect::<Vec<_>>();
        assert!(stand(pane, Holds::Ours, t0).is_none() && mine(t0).is_empty(), "a paste waiting for its own Enter is no alarm");
        assert!(stand(pane, Holds::Ours, late).unwrap().contains("STANDS UNSENT"));
        assert!(stand(pane, Holds::Ours, late).is_none(), "one row, not one a tick");
        assert_eq!(mine(late + Duration::from_secs(60)), [(pane.to_string(), 65, true)]);
        stand(pane, Holds::OursAndMore, late);
        assert!(!mine(late)[0].2, "with something of his in it the button is not offered");
        let click = |shown: Vec<String>| {
            let mut out = Vec::<u8>::new();
            press(pane, &mut out, &mut || Some((shown.clone(), shown.clone())), &mut |_| {}, &|_| true).unwrap();
            out
        };
        assert!(click(packet_box("x")).is_empty());
        assert_eq!(click(packet_box("")), b"\r");
        assert!(mine(late).is_empty(), "sent: the alarm is over");
        stand(pane, Holds::Ours, t0);
        stand(pane, Holds::Other, late);
        assert!(mine(late).is_empty(), "he sent or cleared it himself");
    }
}
