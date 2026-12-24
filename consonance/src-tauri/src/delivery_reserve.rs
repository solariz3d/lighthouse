//! A pane taken for one message, and three small truths about what was delivered (a child of delivery.rs, which declares and calls it).
//!
//! THE FAULT IT ENDS. A STOP or a newer order sends Esc, waits up to `INTERRUPT_SETTLE_MS` for the prompt, and only then is written. In
//! between the pane reads idle with an empty box, which is exactly what the queue waits for: on 2026-12-22 at 19:23 an older note went in
//! ahead of a STOP, and the STOP was read 13 minutes later.
//!
//! THE RULE. Before the Esc the pane is taken for that one message (`take`). Until its write is over, however it ends, the queue passes the
//! pane by (`taken`), another sender's message is queued at the door (`hold_while_taken`), and a write that was already past both is
//! refused with nothing pasted and goes back to the front of its queue (`enter`, `Unwritten::Reserved`).
//!
//! IT CANNOT STAY. The write gives it up as it returns, a panic included. If no write ever comes, it ends by itself after `UNUSED_MAX`; a
//! write that hangs keeps it for `WRITING_MAX`. The keeper's own typing never asks it.
use super::*;

/// A pane taken and never written into is free again after this long: the Esc's own wait, and room for the caller to begin its write.
const UNUSED_MAX: Duration = Duration::from_secs(10);
/// A write is over in a few seconds (`SUBMIT_CHECK_GAPS_MS`); one that has not come back after this long no longer keeps the pane.
const WRITING_MAX: Duration = Duration::from_secs(60);

struct Mark {
    id: u64,
    /// The message without its send stamp, which is rewritten on the way in.
    head: String,
    since: Instant,
    writing: bool,
}

impl Mark {
    fn live(&self, now: Instant) -> bool {
        now.saturating_duration_since(self.since) < if self.writing { WRITING_MAX } else { UNUSED_MAX }
    }
}

fn marks() -> std::sync::MutexGuard<'static, BTreeMap<String, Mark>> {
    static MARKS: Mutex<BTreeMap<String, Mark>> = Mutex::new(BTreeMap::new());
    harvest_guard::recover(MARKS.lock())
}

/// Takes the pane for this message. False: another message has it.
fn take_at(pane: &str, text: &str, now: Instant) -> bool {
    static NEXT: AtomicU64 = AtomicU64::new(1);
    let mut all = marks();
    if all.get(pane).is_some_and(|m| m.live(now)) {
        return false;
    }
    let id = NEXT.fetch_add(1, Ordering::Relaxed);
    all.insert(pane.to_string(), Mark { id, head: waiting::head(text).to_string(), since: now, writing: false });
    true
}

pub(super) fn take(pane: &str, text: &str) -> bool {
    take_at(pane, text, Instant::now())
}

/// The Esc could not be written, so the message goes the ordinary way and the pane is anybody's.
pub(super) fn let_go(pane: &str) {
    marks().remove(pane);
}

fn taken_at(pane: &str, now: Instant) -> bool {
    marks().get(pane).is_some_and(|m| m.live(now))
}

/// Is a STOP or a newer order on its way into this pane?
pub(super) fn taken(pane: &str) -> bool {
    taken_at(pane, Instant::now())
}

/// Held for as long as the write runs; gives the pane up when it is dropped.
pub(super) struct Writing {
    pane: String,
    id: u64,
}

impl Drop for Writing {
    fn drop(&mut self) {
        let mut all = marks();
        if all.get(&self.pane).is_some_and(|m| m.id == self.id) {
            all.remove(&self.pane);
        }
    }
}

fn enter_at(pane: &str, text: &str, now: Instant) -> Result<Option<Writing>, Unwritten> {
    let mut all = marks();
    let Some(m) = all.get_mut(pane).filter(|m| m.live(now)) else { return Ok(None) };
    if m.writing || m.head != waiting::head(text) {
        return Err(Unwritten::Reserved);
    }
    m.writing = true;
    m.since = now;
    Ok(Some(Writing { pane: pane.to_string(), id: m.id }))
}

/// Asked first by the one write into a pane. A pane nobody took is open to all; one that is taken, only to the message it was taken for.
pub(super) fn enter(pane: &str, text: &str) -> Result<Option<Writing>, Unwritten> {
    enter_at(pane, text, Instant::now())
}

impl Interrupt {
    /// The decision, with the pane taken when it is an Esc. Two senders at once: the second waits in the queue and is decided again there,
    /// so the pane never gets two Esc in a row (that opens Claude Code's rewind).
    pub(super) fn taking(self, pane: &str, text: &str) -> Interrupt {
        match self {
            Interrupt::EscThenDeliver if !take(pane, text) => Interrupt::WaitUnreadable,
            d => d,
        }
    }
}

/// The door, for a pane that is taken: the message is queued. The reply begins as every queued one does, so a caller reads it so.
pub(super) fn hold_while_taken(app: &AppHandle, pane: &str, msg: &str, preview: &str) -> Option<String> {
    if !taken(pane) {
        return None;
    }
    let short = short_id(pane);
    let depth = app.state::<Inbox>().push(pane, msg.to_string(), preview.to_string(), Instant::now());
    chair_audit(app, format!("QUEUED -> {short} ({depth} waiting, a STOP or a newer order is going in first): {preview}"));
    Some(format!("queued for {short} — a STOP or a newer order is going in first; it delivers when it is ready"))
}

/// A pane's box has read as text for `held` with messages waiting. The hold is right (a paste would join what is in the box) and it has no
/// end of its own, so the chair is told once, beside the board's row. Not of the chair's own box: that message would wait behind the hold.
/// False: nobody was told.
pub(super) fn tell_of_text_hold(inbox: &Inbox, pane: &str, letter: Option<&str>, waiting: usize, held: Duration, now: Instant) -> bool {
    if pane == MAIN_SID {
        return false;
    }
    let who = letter.map_or_else(|| short_id(pane).to_string(), |l| format!("pane {l}"));
    let text = format!(
        "[delivery, from the app — not the keeper] {waiting} waiting for {who}, and nothing goes in: its input box has read as text for {} s, and a \
         paste would join that text. Look at its screen (chair_scrollback). If the keeper is typing there, leave it. If it is a message of ours \
         that was never sent, one Enter in that pane sends it. What waits goes in by itself when the box is empty. You are told once a hold.",
        held.as_secs()
    );
    inbox.push(MAIN_SID, with_send_stamp(&text, chrono::Utc::now()), format!("{who}'s box holds {waiting} back"), now);
    true
}

/// The word a queued hand-back is counted under. The ones a direct delivery uses for a doubt (`Receipt`) serve here too, so every reader of
/// the counted rows knows them, and chain-status.js follows an `Unconfirmed` ring until its receiver shows it.
pub(super) fn counted_as(wrote: &Result<Submit, String>) -> &'static str {
    match wrote {
        Ok(Submit::NotSubmitted { .. }) => "NotSubmitted",
        Ok(Submit::Unknown | Submit::NotOurs) => "Unconfirmed",
        _ => "DeliveredFromQueue",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const STOP: &str = "[chair:MAIN] STOP: the piece is paused\n[sent 2026-12-22T19:23:12Z · Dec 22, 1:23 PM local]";
    const NOTE: &str = "[librarian:LIB] read the note\n[sent 2026-12-22T19:19:51Z · Dec 22, 1:19 PM local]";

    fn point() -> WritePoint {
        WritePoint { from: 0, transcript: None, pid: Some(1) }
    }
    /// The one write into a pane, with `then` as what the pane did with it.
    fn write(inbox: &Inbox, pane: &str, text: &str, then: impl FnOnce() -> Result<Submit, Unwritten>) -> Result<Submit, String> {
        write_followed(inbox, pane, text, point(), || {
            let _mine = enter(pane, text)?;
            then()
        })
    }
    fn went() -> Result<Submit, Unwritten> {
        Ok(Submit::Submitted { retries: 0 })
    }

    /// The case of 2026-12-22, 19:23, with two real threads: a note waits, the chair's STOP sends Esc, the pane reads idle at once, and the
    /// STOP is written a moment later. The queue's thread looks all the time and writes as soon as it may.
    #[test]
    fn an_older_note_does_not_go_in_between_the_esc_and_the_stop() {
        let pane = "reserve-1923";
        let (inbox, idle, log) = (Arc::new(Inbox::new()), Arc::new(AtomicBool::new(false)), Arc::new(Mutex::new(Vec::<&str>::new())));
        let (i, d, l) = (inbox.clone(), idle.clone(), log.clone());
        let queue = std::thread::spawn(move || {
            let end = Instant::now() + Duration::from_secs(5);
            while Instant::now() < end {
                if !taken(pane) && d.load(Ordering::SeqCst) && write(&i, pane, NOTE, || { l.lock().unwrap().push("note"); went() }) != Ok(Submit::Waiting) {
                    return;
                }
                std::thread::sleep(Duration::from_millis(1));
            }
        });
        assert_eq!(Interrupt::EscThenDeliver.taking(pane, STOP), Interrupt::EscThenDeliver);
        idle.store(true, Ordering::SeqCst); // the Esc: the prompt is back
        std::thread::sleep(Duration::from_millis(80));
        write(&inbox, pane, &with_delivery_stamp(STOP, chrono::Utc::now()), || { log.lock().unwrap().push("STOP"); went() }).unwrap();
        queue.join().unwrap();
        assert_eq!(*log.lock().unwrap(), ["STOP", "note"], "and the note still goes in, once");
    }

    /// The queue had already looked when the pane was taken: its write is refused with nothing pasted, and the note is first in line again.
    #[test]
    fn a_write_already_under_way_goes_back_to_its_queue_and_is_not_lost_or_doubled() {
        let (pane, inbox) = ("reserve-late", Inbox::new());
        inbox.push(pane, NOTE.to_string(), "note".into(), Instant::now());
        let (text, ..) = inbox.take_ready_read(pane, PaneGate::Ready, true, true, Instant::now(), true).expect("premise: the queue gives it");
        assert!(take(pane, STOP));
        assert_eq!(write(&inbox, pane, &text, || panic!("pasted into a pane taken for a STOP")), Ok(Submit::Waiting));
        assert_eq!((inbox.depth(pane), inbox.in_hand(pane)), (1, false), "back in the queue, once");
        // a message a seat sends straight in the same moment waits too, and one of the app's own is told to its caller
        assert_eq!(write(&inbox, pane, "[pane:B] done\n[sent 2026-12-22T19:23:13Z · Dec 22, 1:23 PM local]", || panic!("pasted")), Ok(Submit::Waiting));
        assert_eq!(inbox.depth(pane), 2);
        assert!(write(&inbox, pane, "/compact", || panic!("pasted")).unwrap_err().contains("nothing was written"));
        assert!(write(&inbox, pane, STOP, went).is_ok() && !taken(pane));
        assert!(write(&inbox, pane, &text, went).is_ok(), "free again");
    }

    /// Every way out gives the pane back: written, not sent, a failed write, a dead pane, a panic, an Esc that could not be written.
    #[test]
    fn however_the_write_ends_the_pane_is_free() {
        let (pane, inbox) = ("reserve-out", Inbox::new());
        let ends: [fn() -> Result<Submit, Unwritten>; 5] = [
            went,
            || Ok(Submit::NotSubmitted { retries: 3 }),
            || Err(Unwritten::Partly("the pipe broke".into())),
            || Err(Unwritten::Nothing("pane not found".into())),
            || Err(Unwritten::Taken(Composer::HasText)),
        ];
        for (n, end) in ends.into_iter().enumerate() {
            assert!(take(pane, STOP) && taken(pane), "{n}");
            let _ = write(&inbox, pane, STOP, end);
            assert!(!taken(pane), "way out {n} keeps the pane");
        }
        assert!(take(pane, STOP));
        let fell = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| write(&inbox, pane, STOP, || panic!("the write fell over"))));
        assert!(fell.is_err() && !taken(pane), "a panic keeps the pane");
        assert!(take(pane, STOP));
        let_go(pane);
        assert!(!taken(pane));
    }

    /// Nobody comes to write: the pane is not kept. A write that never returns does not keep it for ever either.
    #[test]
    fn a_pane_taken_and_never_written_into_is_free_after_a_while() {
        let (pane, t0) = ("reserve-never", Instant::now());
        assert!(take_at(pane, STOP, t0));
        assert!(taken_at(pane, t0 + UNUSED_MAX - Duration::from_millis(1)) && !take_at(pane, NOTE, t0));
        assert!(UNUSED_MAX > Duration::from_millis(INTERRUPT_SETTLE_MS) * 2, "longer than the Esc's own wait");
        assert!(!taken_at(pane, t0 + UNUSED_MAX));
        assert!(matches!(enter_at(pane, NOTE, t0 + UNUSED_MAX), Ok(None)), "open to all");
        let hung = enter_at(pane, STOP, t0).unwrap();
        assert!(hung.is_some() && taken_at(pane, t0 + UNUSED_MAX));
        assert!(!taken_at(pane, t0 + WRITING_MAX), "a hung write keeps the pane for ever");
        // the next one takes it, and the hung write's end does not give away what is no longer its own
        assert!(take_at(pane, NOTE, t0 + WRITING_MAX));
        drop(hung);
        assert!(taken_at(pane, t0 + WRITING_MAX));
        let_go(pane);
    }

    /// Two at once: one Esc, and the second waits to be decided again.
    #[test]
    fn a_second_stop_in_the_same_moment_sends_no_second_esc() {
        let pane = "reserve-two";
        assert_eq!(Interrupt::EscThenDeliver.taking(pane, STOP), Interrupt::EscThenDeliver);
        assert_eq!(Interrupt::EscThenDeliver.taking(pane, STOP), Interrupt::WaitUnreadable);
        assert_eq!(Interrupt::DeliverPlain.taking("reserve-plain", STOP), Interrupt::DeliverPlain);
        assert!(!taken("reserve-plain"), "only an Esc takes a pane");
        let_go(pane);
    }

    /// The wiring, read from the source: the pane is taken where the Esc is decided, at the door and in the queue, and asked for everywhere.
    #[test]
    fn both_doors_the_queue_and_the_write_ask() {
        let s = crate::app_src();
        let body = |name: &str| { let at = s.find(name).unwrap_or_else(|| panic!("no {name}")); &s[at..at + s[at..].find("\n}\n").unwrap()] };
        let door = body(concat!("fn gate_or_", "queue("));
        assert_eq!(door.matches(".taking(pane_id, msg) {").count(), 2, "a STOP, and a newer order");
        assert!(door.find("hold_while_taken(app, pane_id").unwrap() < door.find("interrupt_marker(msg)").unwrap());
        assert_eq!(door.matches("delivery_reserve::let_go(pane_id)").count(), 2, "an Esc that failed");
        let drain = body(concat!("fn drain_", "inboxes("));
        assert!(drain.find("delivery_reserve::taken(&pane)").unwrap() < drain.find(".take_interrupt(").unwrap());
        assert_eq!(drain.matches("{ delivery_reserve::take(&pane, &text); Some(send_esc_and_settle(app, &pane)) }").count(), 2);
        assert_eq!(drain.matches("counted_as(&wrote)").count(), 3, "the ring, the edge, the dispute");
        assert!(drain.contains("tell_of_text_hold("));
        let write = body(concat!("fn write_into_", "pane("));
        assert!(write.find("delivery_reserve::enter(pane_id, text)?").unwrap() < write.find("if respawning(pane_id)").unwrap(), "before any way out");
    }

    /// The hold on a box that keeps reading as text: the chair hears of it once, and never of its own box.
    #[test]
    fn the_chair_is_told_once_that_a_box_holds_messages_back() {
        let (inbox, pane, t0) = (Inbox::new(), "reserve-text", Instant::now());
        inbox.push(pane, NOTE.to_string(), "note".into(), t0);
        inbox.note_reading_at(pane, Composer::HasText, t0);
        let late = t0 + Duration::from_millis(MAX_HOLD_MS) + Duration::from_secs(1);
        for tick in 0..3 {
            if let Some((waiting, held)) = inbox.text_hold_to_tell(pane, late + Duration::from_secs(tick)) {
                assert!(tell_of_text_hold(&inbox, pane, Some("P"), waiting, held, late));
            }
        }
        assert_eq!(inbox.depth(MAIN_SID), 1, "once a hold");
        let (text, ..) = inbox.take_ready_read(MAIN_SID, PaneGate::Ready, true, true, late, true).unwrap();
        assert!(text.contains("1 waiting for pane P") && waiting::from_a_seat(&text), "{text}");
        assert!(!tell_of_text_hold(&inbox, MAIN_SID, None, 1, MAX, late) && inbox.depth(MAIN_SID) == 0, "the chair's own box");
        assert_eq!(inbox.depth(pane), 1, "the hold itself stays");
    }
    const MAX: Duration = Duration::from_millis(MAX_HOLD_MS);

    #[test]
    fn a_queued_hand_back_is_counted_with_its_doubt() {
        let word = |s: Submit| counted_as(&Ok(s));
        assert_eq!((word(Submit::Submitted { retries: 1 }), word(Submit::Posted(native_door::Priority::Plain))), ("DeliveredFromQueue", "DeliveredFromQueue"));
        assert_eq!((word(Submit::NotSubmitted { retries: 3 }), word(Submit::Unknown), word(Submit::NotOurs)), ("NotSubmitted", "Unconfirmed", "Unconfirmed"));
        assert!(counted_ring_row("A", word(Submit::NotOurs), "x").contains(" [Unconfirmed]: "), "one word, as chain-status.js reads it");
    }

    /// The same words sent twice, and one line in the transcript: one message was read, the other is still looked for.
    #[test]
    fn one_line_in_a_transcript_clears_one_of_two_equal_messages() {
        let d = crate::test_scratch::root().join(format!("consonance_reserve_twice_{}", std::process::id()));
        fs::create_dir_all(&d).unwrap();
        let d = crate::test_scratch::Scratch::owning(d);
        let (t, inbox, pane) = (d.join("t.jsonl"), Inbox::new(), "reserve-twice");
        fs::write(&t, "").unwrap();
        let line = serde_json::json!({ "type": "user", "uuid": "one", "message": { "role": "user", "content": NOTE } }).to_string() + "\n";
        for _ in 0..2 {
            let p = WritePoint { from: 0, transcript: Some(t.clone()), pid: Some(1) };
            write_followed(&inbox, pane, NOTE, p, went).unwrap();
        }
        fs::write(&t, &line).unwrap();
        let look = || inbox.follow(pane, Some(Some(1)), true, Instant::now(), &mut waiting::seen_once);
        assert!(look().is_empty());
        assert!(inbox.in_hand(pane), "one line cleared both");
        look();
        assert!(inbox.in_hand(pane), "the same line, asked again");
        fs::write(&t, line.clone() + &line.replace("\"one\"", "\"two\"")).unwrap();
        look();
        assert!(!inbox.in_hand(pane), "its own line clears it");
    }
}

/// A message that reaches the write while its pane is being started again waits for the new session.
#[cfg(test)]
mod restarting_write_tests {
    use super::*;

    const RING: &str = "[pane:B] a hand-back\n[sent 2026-12-22T19:00:00Z · Dec 22, 1:00 PM local]";

    #[test]
    fn it_goes_back_in_its_queue_and_the_sender_is_told_it_waits() {
        let inbox = Inbox::new();
        let point = WritePoint { from: 0, transcript: None, pid: Some(1) };
        let out = write_followed(&inbox, "seat", RING, point, || {
            assert!(inbox.in_hand("seat"), "a write under way is not seen by whoever would end the session");
            Err(Unwritten::Restarting)
        });
        assert_eq!(out, Ok(Submit::Waiting));
        assert_eq!(inbox.depth("seat"), 1, "the message is lost with the old session");
        assert!(!inbox.in_hand("seat"), "a message that is only waiting keeps the seat from going fresh");
    }

    /// Whoever ends the session takes the writer after the hold; the write asks for the hold with that writer in hand.
    #[test]
    fn the_hold_is_asked_for_again_with_the_panes_writer_in_hand() {
        let src = crate::read_app_src().unwrap().replace("\r\n", "\n");
        let b = src.split("\nfn write_into_pane(").nth(1).unwrap().split("\n}\n").next().unwrap().to_string();
        let lock = b.find("recover(writer.lock())").expect("the writer");
        let ask = lock + b[lock..].find("respawning(pane_id)").expect("not asked with the writer in hand");
        assert!(ask < lock + b[lock..].find("f(&mut **w)").unwrap(), "asked after the paste");
        assert!(b.find("respawning(pane_id)").unwrap() < b.find("native_door::native_first(").unwrap(), "a native post is not held");
    }
}
