//! L368 piece 2: fresh sessions at a task boundary (plan `exo_memory/loop/plan_one_lap_cores_sessions_2026-12-14.md`, piece 2).
//!
//! His words (05:22): "so we get rid of the long transcript fk it, it is storage, and who you are isnt storage."
//!
//! A FRESH-START MARKER is one small file, `<data>/retire/<pane id>`. Its presence decides fresh against resume at the seat's next
//! spawn: the old transcript is moved to the attic (`sync_launch::attic_for`, timestamped, never overwritten, outside the folder the
//! vendor indexes), and the seat starts `--session-id` on the SAME id. Nothing is deleted. The marker is consumed by that spawn.
//!
//! Same id is what keeps a builder's letter: letters are keyed by pane id (`letters.json`), and they never recycle, so a new id per
//! task would spend a letter per task. Crash recovery never reads or writes a marker, so a crash still `--resume`s.
//!
//! The kill switch: `"intake": "full"` in `~/.consonance.json` brings today back, so no marker is written at a hand-back ring.

use std::collections::HashMap;
use std::path::{Path, PathBuf};

use crate::{cut_at_handback, sync_launch};

/// Where a pane's marker lives.
pub fn marker_path(data: &Path, pane: &str) -> PathBuf {
    data.join("retire").join(pane)
}

/// Write the marker. The text is only for a person reading the folder (who retired it, and why).
pub fn mark(data: &Path, pane: &str, why: &str) -> std::io::Result<()> {
    let p = marker_path(data, pane);
    if let Some(dir) = p.parent() {
        std::fs::create_dir_all(dir)?;
    }
    std::fs::write(p, why)
}

/// Withdraw a marker that was written for a retire that did not happen (the ringing turn never ended).
pub fn unmark(data: &Path, pane: &str) {
    let _ = std::fs::remove_file(marker_path(data, pane));
}

/// Is the retire on? Off only when the config says `"intake": "full"`. An unreadable or absent config is the default (`core`), on.
/// ONE reader for the switch (L368 landing): the cores' own `crate::intake_mode_from` (trimmed, case-blind, past a BOM), so the
/// retire and the cores can never read one config two ways.
pub fn enabled(raw_config: Option<&str>) -> bool {
    let Some(raw) = raw_config else { return true };
    crate::intake_mode_from(raw) != crate::IntakeMode::Full
}

/// A ring is a hand-back by the same rule the L218 cut uses for `call_librarian` (`cut_at_handback::at_ring`): one detector, not two.
pub fn is_handback_ring(text: &str) -> bool {
    matches!(cut_at_handback::at_ring(true, text), Some(Ok(())))
}

/// What a spawn did with the marker.
#[derive(Debug, PartialEq)]
pub enum OnSpawn {
    /// No marker: today's decision (resume when the transcript exists).
    Kept,
    /// Marker taken; the transcript (if any) is in the attic at this path, so the spawn is fresh.
    SetAside(Option<PathBuf>),
    /// Marker taken, but the move failed: the transcript is still in place, so the spawn resumes it. Said, never silent.
    MoveFailed(String),
}

/// At a spawn, before the resume decision. Consumes the marker; on a marker, moves `<home>/.claude/projects/<enc>/<sid>.jsonl` to the
/// attic with the launch's own retire (`sync_launch::set_aside_plan` + `apply_set_aside`, one seat, nothing exempt).
pub fn on_spawn(data: &Path, home: &Path, encoded_cwd: &str, sid: &str, stamp: &str) -> OnSpawn {
    let m = marker_path(data, sid);
    if !m.exists() {
        return OnSpawn::Kept;
    }
    let _ = std::fs::remove_file(&m);
    let plan = sync_launch::set_aside_plan(home, &[("set aside at a task boundary".to_string(), sid.to_string(), encoded_cwd.to_string())], stamp);
    let out = sync_launch::apply_set_aside(&plan, &HashMap::new());
    match out.into_iter().next() {
        Some(o) if o.moved => OnSpawn::SetAside(Some(o.to)),
        Some(o) if o.error.is_some() => OnSpawn::MoveFailed(o.error.unwrap_or_default()),
        _ => OnSpawn::SetAside(None),
    }
}

/// L374: how old a filed row must be before it is read as a lap close. Filing one lap is part of opening the next: the chair's
/// D717 `filed` row (23:19:38.491Z) and D718's `open` row (23:19:39.260Z) are 769 ms apart in lap.jsonl, and the watches poll every
/// 5 s, so a tick could fall between them. A minute is far past that gap, and only delays a real lap close by a minute.
pub const LAP_CLOSE_SETTLE_MS: u64 = 60_000;

fn is_filed(r: &serde_json::Value) -> bool {
    r.get("stage").and_then(|v| v.as_str()) == Some("chain") && r.get("chain").and_then(|v| v.as_str()) == Some("filed")
}

/// A lap's end: filed, or voided (`stage: void` or `chain: void`, as baton-wake.js reads it).
fn is_closed(r: &serde_json::Value) -> bool {
    is_filed(r) || r.get("stage").and_then(|v| v.as_str()) == Some("void") || r.get("chain").and_then(|v| v.as_str()) == Some("void")
}

fn is_open(r: &serde_json::Value) -> bool {
    matches!(r.get("stage").and_then(|v| v.as_str()), Some("open") | Some("opened"))
}

fn lap_of(r: &serde_json::Value) -> Option<&str> {
    r.get("lap").and_then(|v| v.as_str())
}

/// LAP CLOSE, read from the lap ledger: the newest lap with a `stage: chain, chain: filed` row stamped after `since_ms`, settled
/// (`LAP_CLOSE_SETTLE_MS` old at `now_ms`), with NO OTHER LAP OPEN behind it. Harmonia, the chair and the librarian retire on it;
/// no ring path is involved.
///
/// L374 (his 17:2x: "you broke all the seats"): filing D717 opened D718, and the watch retired all three fixed seats mid-lap. A
/// lap still open behind the filed one is one opened after the filed lap itself opened (an older, abandoned lap does not count, or
/// it would hold every seat forever) and not filed or voided since. While one is open, the seat is working in it: no lap close.
pub fn filed_after(rows: &[serde_json::Value], since_ms: u64, now_ms: u64) -> Option<String> {
    let (filed_at, lap) = rows
        .iter()
        .filter(|r| is_filed(r))
        .filter_map(|r| Some((r.get("at")?.as_u64()?, lap_of(r)?.to_string())))
        .filter(|(at, _)| *at > since_ms)
        .max_by_key(|(at, _)| *at)?;
    if now_ms < filed_at.saturating_add(LAP_CLOSE_SETTLE_MS) {
        return None;
    }
    // one pass (lap.jsonl is ~19,000 rows and three watches read it every 5 s): each lap's first open, and the laps that ended
    let mut first_open: HashMap<&str, u64> = HashMap::new();
    let mut closed: std::collections::HashSet<&str> = std::collections::HashSet::new();
    for r in rows {
        let Some(l) = lap_of(r) else { continue };
        if is_open(r) {
            if let Some(at) = r.get("at").and_then(|v| v.as_u64()) {
                first_open.entry(l).and_modify(|a| *a = (*a).min(at)).or_insert(at);
            }
        }
        if is_closed(r) {
            closed.insert(l);
        }
    }
    let anchor = first_open.get(lap.as_str()).copied().unwrap_or(filed_at);
    let later_open = first_open.iter().any(|(l, at)| *l != lap && *at > anchor && !closed.contains(l));
    if later_open {
        return None;
    }
    Some(lap)
}

/// D739: ONE TRIGGER for the chair and the librarian, the hand-off. A fixed seat goes fresh after it sends its own hand-off forward
/// (the chair's dispatch, the librarian's ring to the chair), at the end of the turn that sent it; never on a token count, and never
/// on talk: the next hand-off that reaches it, or a message, wakes it. Each hand-off writes the seat's marker as it is sent, so the
/// marker's write time is the hand-off's time. None when there is no marker, or its time cannot be read.
pub fn marked_at(data: &Path, pane: &str) -> Option<u64> {
    let t = std::fs::metadata(marker_path(data, pane)).ok()?.modified().ok()?;
    t.duration_since(std::time::UNIX_EPOCH).ok().map(|d| d.as_millis() as u64)
}

/// What the hand-off watch does with a seat on one tick.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AfterHandOff {
    /// Nothing yet: no hand-off, or the turn that sent it has not ended, or his hand is in the composer, a message is waiting, a
    /// background task is still open, or the app is leaving. The marker stands.
    Wait,
    /// The hand-off was not forward motion: his own message began the turn that sent it, or words reached the seat after it (his,
    /// or a ring). Talking with him never wipes a seat, so the marker is withdrawn and the seat goes fresh after a later hand-off
    /// from work a delivery began.
    Withdraw,
    /// The turn that sent the hand-off has ended and nothing else is under way: start it fresh.
    Fresh,
}

/// The hand-off watch's decision, pure. `marked`: the hand-off's time (`marked_at`). `ended`: the seat's own Stop stamp while its
/// gate reads Ready, else None. `talk`: the hand-off was not forward motion (`after_hand_off_in` reads it from the transcript).
pub fn after_hand_off(marked: Option<u64>, ended: Option<u64>, talk: bool, composer_empty: bool, inbox: usize, leaving: bool, open_tasks: usize) -> AfterHandOff {
    let Some(marked) = marked else { return AfterHandOff::Wait };
    if talk {
        return AfterHandOff::Withdraw;
    }
    let turn_ended = ended.is_some_and(|e| e >= marked);
    if turn_ended && composer_empty && inbox == 0 && !leaving && open_tasks == 0 {
        AfterHandOff::Fresh
    } else {
        AfterHandOff::Wait
    }
}

/// D740: the hand-off watch's whole decision, read from the seat's transcript tail. `delivered`: what the app wrote into this seat,
/// as (write ms, head line) (main.rs `delivered_into`). The hand-off is talk, and withdrawn, when the work that ended in it was not
/// begun by an app delivery into the seat (his message began it, or a label he typed himself, or the tail shows no opening prompt),
/// or when words reached the seat after it, his typed mid-turn included. Only a delivery's own work goes fresh.
pub fn after_hand_off_in(tail: &str, marked: u64, ended: Option<u64>, composer_empty: bool, inbox: usize, leaving: bool, delivered: &[(u64, String)]) -> AfterHandOff {
    let talk = crate::cut_at_handback::spoken_after(tail, marked) || !crate::cut_at_handback::begun_by_delivery(tail, marked, delivered);
    let open = crate::cut_at_handback::open_background_tasks(tail).len();
    after_hand_off(Some(marked), ended, talk, composer_empty, inbox, leaving, open)
}

/// The line the app writes on a seat's pane when it starts the seat fresh, before the new session writes: dim, on a line of its own,
/// naming why (the fresh-start marker's own text) and where the thread went, so the pane says it went fresh and the reply above it is
/// not the new session's. The reason is the app's own marker text, still treated as untrusted: control characters (an escape would
/// restyle the pane) are dropped and it is cut to `NOTICE_WHY_MAX` characters.
pub fn fresh_notice(why: &str, attic_dir: &Path) -> String {
    let clean: String = why.chars().filter(|c| !c.is_control()).collect();
    let clean = clean.trim();
    let why: String = if clean.is_empty() { "no reason recorded".to_string() } else { clean.chars().take(NOTICE_WHY_MAX).collect() };
    format!("\r\n\x1b[2m— the app started this seat fresh: it went fresh ({why}). Its whole thread is kept in the attic: {} —\x1b[0m\r\n", attic_dir.display())
}

const NOTICE_WHY_MAX: usize = 120;

#[cfg(test)]
mod tests {
    use super::*;

    fn root(name: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("consonance-fresh-start-test-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&p);
        std::fs::create_dir_all(&p).unwrap();
        p
    }

    fn transcript(home: &Path, enc: &str, sid: &str) -> PathBuf {
        let p = home.join(".claude").join("projects").join(enc).join(format!("{sid}.jsonl"));
        std::fs::create_dir_all(p.parent().unwrap()).unwrap();
        std::fs::write(&p, "the long thread").unwrap();
        p
    }

    /// Marker present: the transcript leaves the vendor's folder (so the spawn's `jsonl.exists()` reads false: no `--resume`), it
    /// is readable in the attic, and the marker is spent.
    #[test]
    fn a_marker_moves_the_transcript_aside_and_is_spent() {
        let (data, home) = (root("marker-data"), root("marker-home"));
        let jsonl = transcript(&home, "C--seat", "sid-1");
        mark(&data, "sid-1", "test").unwrap();
        let got = on_spawn(&data, &home, "C--seat", "sid-1", "20261214-1300");
        let OnSpawn::SetAside(Some(to)) = got else { panic!("expected a retire with an attic path, got {got:?}") };
        assert!(!jsonl.exists(), "the transcript still sits where --resume would find it");
        assert_eq!(std::fs::read_to_string(&to).unwrap(), "the long thread", "nothing is deleted");
        assert!(!marker_path(&data, "sid-1").exists(), "the marker must be consumed, or every later spawn is fresh too");
    }

    /// The code says "fresh" now; the folder on disk keeps its old word, so a marker an older build wrote is still read, and an older
    /// build reads this one's.
    #[test]
    fn a_marker_in_the_folder_an_older_build_wrote_is_still_read() {
        let (data, home) = (root("old-data"), root("old-home"));
        let jsonl = transcript(&home, "C--seat", "sid-old");
        std::fs::create_dir_all(data.join("retire")).unwrap();
        std::fs::write(data.join("retire").join("sid-old"), "fresh at hand-back -> B").unwrap();
        assert!(marked_at(&data, "sid-old").is_some());
        assert!(matches!(on_spawn(&data, &home, "C--seat", "sid-old", "20261222-1500"), OnSpawn::SetAside(Some(_))));
        assert!(!jsonl.exists());
        mark(&data, "sid-new", "t").unwrap();
        assert!(data.join("retire").join("sid-new").exists(), "an older build would not see it");
    }

    /// Crash recovery and an ordinary relaunch: no marker, nothing moves, so the transcript is there to `--resume`.
    #[test]
    fn no_marker_leaves_the_transcript_to_resume() {
        let (data, home) = (root("nomark-data"), root("nomark-home"));
        let jsonl = transcript(&home, "C--seat", "sid-2");
        assert_eq!(on_spawn(&data, &home, "C--seat", "sid-2", "20261214-1300"), OnSpawn::Kept);
        assert!(jsonl.exists());
    }

    /// The attic keeps one transcript per seat: a second retirement leaves the newest and lets the older one go.
    #[test]
    fn a_second_fresh_start_keeps_only_the_newest() {
        let (data, home) = (root("twice-data"), root("twice-home"));
        transcript(&home, "C--seat", "sid-3");
        mark(&data, "sid-3", "t").unwrap();
        let OnSpawn::SetAside(Some(a)) = on_spawn(&data, &home, "C--seat", "sid-3", "20261214-1300") else { panic!() };
        transcript(&home, "C--seat", "sid-3");
        mark(&data, "sid-3", "t").unwrap();
        let OnSpawn::SetAside(Some(b)) = on_spawn(&data, &home, "C--seat", "sid-3", "20261214-1400") else { panic!() };
        assert!(a != b && !a.exists() && b.exists());
    }

    /// A marker for a seat that has never run here: retired with nothing to move, and the marker is still spent.
    #[test]
    fn a_marker_with_no_transcript_is_spent() {
        let (data, home) = (root("empty-data"), root("empty-home"));
        mark(&data, "sid-4", "t").unwrap();
        assert_eq!(on_spawn(&data, &home, "C--seat", "sid-4", "20261214-1300"), OnSpawn::SetAside(None));
        assert!(!marker_path(&data, "sid-4").exists());
    }

    #[test]
    fn the_full_switch_turns_it_off_and_nothing_else_does() {
        assert!(!enabled(Some(r#"{"intake": "full"}"#)));
        assert!(enabled(Some(r#"{"intake": "core"}"#)));
        assert!(enabled(Some("{}")));
        assert!(enabled(Some("not json")));
        assert!(enabled(None));
    }

    /// L368 landing (P), the seam C named: ONE reader for the switch. The cores read `"intake"` trimmed and case-blind
    /// (`crate::intake_mode_from`), so " Full " and "FULL" turn the cores off; the retire must turn off on the same values, or the
    /// seats wake on today's bytes with the retire still on.
    #[test]
    fn fresh_starts_read_the_switch_by_the_cores_own_rule() {
        for raw in [r#"{"intake": " Full "}"#, r#"{"intake": "FULL"}"#, "\u{feff}{\"intake\": \"full\"}"] {
            assert_eq!(crate::intake_mode_from(raw), crate::IntakeMode::Full, "{raw:?}: the cores read the kill switch");
            assert!(!enabled(Some(raw)), "{raw:?}: the retire is off on the same value");
        }
        for raw in [r#"{"intake": "fulll"}"#, r#"{"intake": 1}"#, "{}", "not json"] {
            assert_eq!(crate::intake_mode_from(raw), crate::IntakeMode::Core, "{raw:?}");
            assert!(enabled(Some(raw)), "{raw:?}: not the switch, so the retire is on");
        }
    }

    #[test]
    fn a_hand_back_is_told_from_a_question_by_the_cuts_own_rule() {
        assert!(is_handback_ring("exo_memory/handback/p-x-O_2026-12-14.md — piece 2 done"));
        assert!(!is_handback_ring("a question: which branch do I rebase on?"));
    }

    /// Lap close is a filed row NEWER than the session; an older one, or any other stage, is not.
    #[test]
    fn lap_close_is_a_filed_row_after_the_session_began() {
        let row = |lap: &str, chain: &str, at: u64| serde_json::json!({"lap": lap, "stage": "chain", "chain": chain, "at": at});
        let rows = vec![row("L367", "filed", 100), row("L368", "dispatched", 300), row("L368", "handbacks-in", 400)];
        let now = 500 + LAP_CLOSE_SETTLE_MS;
        assert_eq!(filed_after(&rows, 200, now), None, "an earlier lap filed before Harmonia's session is not its lap close");
        let mut rows = rows;
        rows.push(row("L368", "filed", 500));
        assert_eq!(filed_after(&rows, 200, now).as_deref(), Some("L368"));
        assert_eq!(filed_after(&rows, 500, now), None, "a filed row at the session start is already behind that session");
    }

    fn lap_row(lap: &str, stage: &str, chain: Option<&str>, at: u64) -> serde_json::Value {
        match chain {
            Some(c) => serde_json::json!({"lap": lap, "stage": stage, "chain": c, "at": at}),
            None => serde_json::json!({"lap": lap, "stage": stage, "at": at}),
        }
    }

    /// L374 (1), red first: the 23:19Z break, from lap.jsonl's own rows. The chair filed D717 at 23:19:38.491 to open D718 at
    /// 23:19:39.260, then opened D719. Every fixed seat was retired mid-lap. A filed lap with a later lap open behind it is not a
    /// lap close.
    #[test]
    fn a_lap_filed_while_a_later_lap_is_open_closes_nothing() {
        let rows = vec![
            lap_row("D717", "open", None, 1_797_271_264_361),
            lap_row("D717", "opened", None, 1_797_271_267_344),
            lap_row("D717", "chain", Some("handbacks-in"), 1_797_284_645_107),
            lap_row("D717", "chain", Some("filed"), 1_797_290_378_491),
            lap_row("D718", "open", None, 1_797_290_379_260),
            lap_row("D718", "opened", None, 1_797_290_383_524),
            lap_row("D719", "open", None, 1_797_290_486_301),
        ];
        let since = 1_797_289_916_000; // the chair's session at the 17:11 launch
        let late = 1_797_290_684_559; // Harmonia's retire, the last of the three
        assert_eq!(filed_after(&rows, since, late), None, "D717 was filed while D718 and D719 were open");
        assert_eq!(filed_after(&rows[..4], since, late).as_deref(), Some("D717"), "with nothing opened after it, D717 is a lap close");
    }

    /// The race inside one command: the filing and the next lap's open are 769 ms apart in the ledger, and the watch polls every
    /// 5 s. A filed row younger than the settle time is not read yet, so the open that follows it is seen with it.
    #[test]
    fn a_filed_row_is_not_read_until_it_has_settled() {
        let rows = vec![lap_row("D717", "open", None, 100), lap_row("D717", "chain", Some("filed"), 1_000)];
        assert_eq!(filed_after(&rows, 0, 1_000 + LAP_CLOSE_SETTLE_MS - 1), None, "read inside the gap before the next lap's open row");
        assert_eq!(filed_after(&rows, 0, 1_000 + LAP_CLOSE_SETTLE_MS).as_deref(), Some("D717"));
    }

    /// A lap opened BEFORE the filing but still unfiled (D718 and D719 out together, D718 filed first) holds the seat too; one
    /// that was itself filed or voided does not.
    #[test]
    fn an_earlier_lap_still_open_holds_the_seat_and_a_closed_one_does_not() {
        let now = 10_000 + LAP_CLOSE_SETTLE_MS;
        let mut rows = vec![
            lap_row("D718", "open", None, 100),
            lap_row("D719", "open", None, 200),
            lap_row("D718", "chain", Some("filed"), 10_000),
        ];
        assert_eq!(filed_after(&rows, 0, now), None, "D719 is still open behind D718's filing");
        rows.insert(2, lap_row("D719", "void", None, 300));
        assert_eq!(filed_after(&rows, 0, now).as_deref(), Some("D718"), "a voided lap is closed");
        rows[2] = lap_row("D719", "chain", Some("filed"), 9_000);
        assert_eq!(filed_after(&rows, 0, now).as_deref(), Some("D718"), "a filed lap is closed");
    }

    /// A lap opened long before the filed one (an old, never-filed lap) is not a later lap: only laps opened after the filed lap
    /// itself opened hold the seat, or one abandoned lap would keep every seat from ever retiring.
    #[test]
    fn an_abandoned_lap_from_before_the_filed_one_does_not_hold_the_seat() {
        let rows = vec![
            lap_row("D600", "open", None, 50),
            lap_row("D717", "open", None, 100),
            lap_row("D717", "chain", Some("filed"), 1_000),
        ];
        assert_eq!(filed_after(&rows, 0, 1_000 + LAP_CLOSE_SETTLE_MS).as_deref(), Some("D717"));
    }

    // D739: the hand-off trigger. AMENDED (the rule changed, his 10:28 and 10:3x words): the fresh line's rows (150,000) and the read
    // grace's rows (D727, 10 min) are gone with the line and the grace; neither is a trigger any more. HAND is any hand-off time.
    const HAND: u64 = 1_797_432_250_581;
    use AfterHandOff::{Fresh, Wait, Withdraw};

    /// The one way fresh: the turn that sent the hand-off has ended, the composer is empty, nothing waits, nothing runs.
    #[test]
    fn a_seat_whose_hand_off_turn_has_ended_goes_fresh() {
        assert_eq!(after_hand_off(Some(HAND), Some(HAND + 4_000), false, true, 0, false, 0), Fresh);
    }

    /// Edge: the Stop stamp in the same millisecond as the hand-off still ends that turn.
    #[test]
    fn a_turn_end_in_the_hand_offs_own_millisecond_counts() {
        assert_eq!(after_hand_off(Some(HAND), Some(HAND), false, true, 0, false, 0), Fresh);
    }

    /// No hand-off, no fresh start, however idle the seat is or however long its thread.
    #[test]
    fn a_seat_that_has_not_handed_off_never_goes_fresh() {
        assert_eq!(after_hand_off(None, Some(HAND + 4_000), false, true, 0, false, 0), Wait);
    }

    /// Never mid-turn: the gate is not Ready (no turn end read) or its last Stop is from before the hand-off.
    #[test]
    fn a_seat_mid_turn_after_its_hand_off_waits() {
        assert_eq!(after_hand_off(Some(HAND), None, false, true, 0, false, 0), Wait, "not Ready");
        assert_eq!(after_hand_off(Some(HAND), Some(HAND - 1), false, true, 0, false, 0), Wait, "the Stop before the hand-off");
    }

    /// Talking with him never wipes a seat: a turn begun after the hand-off withdraws the marker, even once that turn has ended.
    #[test]
    fn a_turn_begun_after_the_hand_off_withdraws_it() {
        assert_eq!(after_hand_off(Some(HAND), Some(HAND + 90_000), true, true, 0, false, 0), Withdraw, "his message, answered");
        assert_eq!(after_hand_off(Some(HAND), None, true, true, 0, false, 0), Withdraw, "his message, being answered");
    }

    /// His hand in the composer holds it: he is answering what is on screen.
    #[test]
    fn his_hand_in_the_composer_holds_the_fresh_start() {
        assert_eq!(after_hand_off(Some(HAND), Some(HAND + 4_000), false, false, 0, false, 0), Wait);
    }

    #[test]
    fn a_message_waiting_for_the_seat_holds_the_fresh_start() {
        assert_eq!(after_hand_off(Some(HAND), Some(HAND + 4_000), false, true, 1, false, 0), Wait);
    }

    #[test]
    fn an_open_background_task_holds_the_fresh_start() {
        assert_eq!(after_hand_off(Some(HAND), Some(HAND + 4_000), false, true, 0, false, 1), Wait);
    }

    /// The app leaving never respawns; the marker stands, so the next launch wakes the seat fresh.
    #[test]
    fn the_app_leaving_never_starts_a_seat_fresh() {
        assert_eq!(after_hand_off(Some(HAND), Some(HAND + 4_000), false, true, 0, true, 0), Wait);
    }

    /// The hand-off's time is the marker's write time; no marker is no time.
    #[test]
    fn the_hand_offs_time_is_its_markers_write_time() {
        let data = root("marked-at");
        assert_eq!(marked_at(&data, "sid-h"), None, "no marker");
        let before = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_millis() as u64;
        mark(&data, "sid-h", "hand-off").unwrap();
        let at = marked_at(&data, "sid-h").expect("a marker has a time");
        assert!(at + 2_000 >= before && at <= before + 60_000, "{at} vs {before}");
        let _ = std::fs::remove_dir_all(&data);
    }

    fn attic() -> PathBuf {
        PathBuf::from("C:/Users/x/.claude/consonance-attic/C--Consonance-instances-librarian")
    }

    /// The pane says the line fired, why, and where the whole thread is kept, on a dim line of its own (the pane's divider under it
    /// already says the new session has not read what is above).
    #[test]
    fn the_notice_says_why_the_seat_went_fresh_and_where_its_thread_is() {
        let n = fresh_notice("fresh line: context 161000", &attic());
        assert!(n.starts_with("\r\n\x1b[2m") && n.ends_with("\x1b[0m\r\n"), "a dim line of its own: {n:?}");
        let inner = &n["\r\n\x1b[2m".len()..n.len() - "\x1b[0m\r\n".len()];
        assert!(!inner.contains('\n') && !inner.contains('\r'), "one line: {inner:?}");
        assert!(inner.contains("went fresh (fresh line: context 161000)"), "{inner}");
        assert!(inner.contains(&format!("kept in the attic: {}", attic().display())), "names the attic folder: {inner}");
    }

    /// Edge: a marker with no text still yields a notice, and says it has no reason rather than an empty pair of brackets.
    #[test]
    fn a_notice_with_no_recorded_reason_says_so() {
        let n = fresh_notice("  \n", &attic());
        assert!(n.contains("went fresh (no reason recorded)"), "{n}");
    }

    /// Edge: the reason is printed onto his pane, so an escape or a line break in it cannot restyle or break the line, and a long one
    /// is cut.
    #[test]
    fn the_notice_drops_control_characters_and_cuts_a_long_reason() {
        let n = fresh_notice("lap close\x1b[31m: D726\r\nfiled", &attic());
        let inner = &n["\r\n\x1b[2m".len()..n.len() - "\x1b[0m\r\n".len()];
        assert!(!inner.chars().any(|c| c.is_control()), "{inner:?}");
        assert!(inner.contains("lap close[31m: D726filed"), "{inner:?}");
        let long = "x".repeat(500);
        let n = fresh_notice(&long, &attic());
        assert!(n.contains(&format!("({})", "x".repeat(NOTICE_WHY_MAX))) && !n.contains(&"x".repeat(NOTICE_WHY_MAX + 1)), "cut at the max");
    }
}

/// D740: a hand-off goes fresh only from work an app delivery began. The rows are the shapes of the seats' own transcripts (a
/// delivery pasted into the composer; his message as a user row; his message typed while the seat works, kept as a `queued_command`
/// attachment; a background task's notice), with neutral text in place of his.
#[cfg(test)]
mod d740_talk_tests {
    use super::*;
    use crate::cut_at_handback::head_line;
    use AfterHandOff::{Fresh, Withdraw};

    fn ms(t: &str) -> u64 {
        chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64
    }
    fn his(t: &str, text: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "origin": {"kind": "human"}, "message": {"role": "user", "content": text}}).to_string()
    }
    fn pasted(t: &str, text: &str) -> String {
        his(t, &format!("\n\n<pasted_content id=\"d7d4\">\n{text}\n</pasted_content id=\"d7d4\">\n"))
    }
    fn typed_mid_turn(t: &str, text: &str) -> String {
        serde_json::json!({"type": "attachment", "isSidechain": false, "timestamp": t, "attachment": {"type": "queued_command", "prompt": text, "commandMode": "prompt", "origin": {"kind": "human"}, "timestamp": t}}).to_string()
    }
    fn tool(t: &str, name: &str) -> String {
        serde_json::json!({"type": "assistant", "isSidechain": false, "timestamp": t, "message": {"role": "assistant", "content": [{"type": "tool_use", "id": "x", "name": name, "input": {}}]}}).to_string()
    }
    fn result(t: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "message": {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "x", "content": "ok"}]}}).to_string()
    }
    fn reply(t: &str) -> String {
        serde_json::json!({"type": "assistant", "isSidechain": false, "timestamp": t, "message": {"role": "assistant", "content": [{"type": "text", "text": "the reply"}]}}).to_string()
    }
    fn task_notice(t: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "origin": {"kind": "task-notification"}, "message": {"role": "user", "content": "<task-notification>\n<task-id>b1</task-id>\n<status>completed</status>\n</task-notification>"}}).to_string()
    }
    /// What the watch decides for a seat whose turn ended at `ended`, composer empty, nothing waiting, the app staying.
    fn decide(rows: &[String], marked: &str, ended: &str, delivered: &[(u64, String)]) -> AfterHandOff {
        after_hand_off_in(&rows.join("\n"), ms(marked), Some(ms(ended)), true, 0, false, delivered)
    }

    const LANDING: &str = "[harmonia:HAR] the landing hand-back: exo_memory/handback/p-land.md at 8a49131cd\n[sent 2026-12-19T16:33:40Z · Dec 19, 10:33 AM local]";

    /// E's red row, on the shape of the librarian's own turn: his message began it, the ring to the chair was part of the answer.
    #[test]
    fn e_a_ring_inside_a_reply_to_him_is_not_a_fresh_start() {
        let rows = [
            his("2026-12-19T16:17:16.595Z", "a question of his"),
            tool("2026-12-19T16:17:17.952Z", "mcp__consonance__read_board"),
            result("2026-12-19T16:17:17.971Z"),
            tool("2026-12-19T16:18:12.391Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:18:12.491Z"),
            tool("2026-12-19T16:18:18.311Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:18:19.000Z"),
            reply("2026-12-19T16:18:28.566Z"),
        ];
        let earlier = [(ms("2026-12-19T15:00:00Z"), head_line(LANDING))];
        assert_eq!(decide(&rows, "2026-12-19T16:18:18.400Z", "2026-12-19T16:18:28.758Z", &earlier), Withdraw);
    }

    /// E's row: his next message, once in, withdraws too.
    #[test]
    fn e_his_next_message_withdraws_only_after_the_fact() {
        let rows = [
            pasted("2026-12-19T16:17:16.595Z", LANDING),
            tool("2026-12-19T16:18:18.311Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:18:19.000Z"),
            reply("2026-12-19T16:18:28.566Z"),
            his("2026-12-19T16:18:54.000Z", "a second question of his"),
        ];
        let d = [(ms("2026-12-19T16:17:16.400Z"), head_line(LANDING))];
        assert_eq!(decide(&rows, "2026-12-19T16:18:18.400Z", "2026-12-19T16:18:28.758Z", &d), Withdraw);
    }

    /// E's control: Harmonia's landing began the turn, the ring to the chair is the hand-off forward.
    #[test]
    fn e_control_a_ring_after_the_landing_goes_fresh() {
        let rows = [
            pasted("2026-12-19T16:33:41.113Z", LANDING),
            tool("2026-12-19T16:34:20.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:34:21.618Z"),
            reply("2026-12-19T16:34:27.000Z"),
        ];
        let d = [(ms("2026-12-19T16:33:40.950Z"), head_line(LANDING))];
        assert_eq!(decide(&rows, "2026-12-19T16:34:21.000Z", "2026-12-19T16:34:27.407Z", &d), Fresh);
    }

    /// The chair's pair. His "go" began the turn that dispatched: the chair keeps its thread.
    #[test]
    fn the_chairs_dispatch_on_his_go_keeps_its_thread() {
        let rows = [his("2026-12-19T17:00:00.000Z", "go"), tool("2026-12-19T17:00:05.000Z", "mcp__consonance__register_graph"), result("2026-12-19T17:00:06.500Z"), reply("2026-12-19T17:00:10.000Z")];
        assert_eq!(decide(&rows, "2026-12-19T17:00:06.100Z", "2026-12-19T17:00:10.500Z", &[]), Withdraw);
    }

    /// …and a librarian's ring began it: the dispatch is forward motion, the chair goes fresh.
    #[test]
    fn the_chairs_dispatch_on_a_librarians_ring_goes_fresh() {
        let ring = "[librarian:LIB] the scan is in: exo_memory/loop/scan.md\n[sent 2026-12-19T17:10:00Z · Dec 19, 11:10 AM local]";
        let rows = [pasted("2026-12-19T17:10:00.400Z", ring), tool("2026-12-19T17:10:30.000Z", "mcp__consonance__register_graph"), result("2026-12-19T17:10:31.500Z"), reply("2026-12-19T17:10:40.000Z")];
        let d = [(ms("2026-12-19T17:10:00.100Z"), head_line(ring))];
        assert_eq!(decide(&rows, "2026-12-19T17:10:31.100Z", "2026-12-19T17:10:40.500Z", &d), Fresh);
    }

    /// A label he types or pastes himself is still his message: the app wrote nothing like it into the seat.
    #[test]
    fn a_label_he_types_himself_is_still_talk() {
        let rows = [pasted("2026-12-19T17:20:00.000Z", LANDING), tool("2026-12-19T17:20:10.000Z", "mcp__consonance__call_chair"), result("2026-12-19T17:20:11.000Z"), reply("2026-12-19T17:20:15.000Z")];
        assert_eq!(decide(&rows, "2026-12-19T17:20:10.500Z", "2026-12-19T17:20:15.500Z", &[]), Withdraw, "nothing written");
        let other = [(ms("2026-12-19T17:19:59.000Z"), "[harmonia:HAR] another landing".to_string())];
        assert_eq!(decide(&rows, "2026-12-19T17:20:10.500Z", "2026-12-19T17:20:15.500Z", &other), Withdraw, "a different delivery");
    }

    /// A delivery held in the seat's inbox is taken minutes after the app wrote it, and still matches; one copied long after does not.
    #[test]
    fn a_delivery_is_matched_to_its_write_within_the_window() {
        let rows = |at: &str| [pasted(at, LANDING), tool("2026-12-19T18:00:00.000Z", "mcp__consonance__call_chair"), result("2026-12-19T18:00:01.000Z"), reply("2026-12-19T18:00:05.000Z")];
        let d = [(ms("2026-12-19T17:25:00.000Z"), head_line(LANDING))];
        assert_eq!(decide(&rows("2026-12-19T17:54:00.000Z"), "2026-12-19T18:00:00.500Z", "2026-12-19T18:00:05.500Z", &d), Fresh, "29 min held");
        assert_eq!(decide(&rows("2026-12-19T17:56:00.000Z"), "2026-12-19T18:00:00.500Z", "2026-12-19T18:00:05.500Z", &d), Withdraw, "31 min after");
        let late = [(ms("2026-12-19T17:54:03.000Z"), head_line(LANDING))];
        assert_eq!(decide(&rows("2026-12-19T17:54:00.000Z"), "2026-12-19T18:00:00.500Z", "2026-12-19T18:00:05.500Z", &late), Withdraw, "a write after the row is not its write");
    }

    /// His words typed while the seat works on a delivery, after its ring: he is talking, the seat keeps its thread.
    #[test]
    fn his_words_typed_mid_turn_after_the_ring_keep_the_thread() {
        let rows = [
            pasted("2026-12-19T16:33:41.113Z", LANDING),
            tool("2026-12-19T16:34:20.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:34:21.618Z"),
            typed_mid_turn("2026-12-19T16:34:24.000Z", "one more thing"),
            reply("2026-12-19T16:34:27.000Z"),
        ];
        let d = [(ms("2026-12-19T16:33:40.950Z"), head_line(LANDING))];
        assert_eq!(decide(&rows, "2026-12-19T16:34:21.000Z", "2026-12-19T16:34:27.407Z", &d), Withdraw);
    }

    /// …and before its ring: the ring is then part of an answer to him.
    #[test]
    fn his_words_typed_mid_turn_before_the_ring_keep_the_thread() {
        let rows = [
            pasted("2026-12-19T16:33:41.113Z", LANDING),
            typed_mid_turn("2026-12-19T16:34:00.000Z", "one more thing"),
            tool("2026-12-19T16:34:20.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:34:21.618Z"),
            reply("2026-12-19T16:34:27.000Z"),
        ];
        let d = [(ms("2026-12-19T16:33:40.950Z"), head_line(LANDING))];
        assert_eq!(decide(&rows, "2026-12-19T16:34:21.000Z", "2026-12-19T16:34:27.407Z", &d), Withdraw);
    }

    /// A background task's notice starts a turn but is no one's words: the delivery before it began the work, and the seat goes fresh.
    #[test]
    fn a_task_notice_continues_the_work_the_delivery_began() {
        let rows = [
            pasted("2026-12-19T16:33:41.113Z", LANDING),
            reply("2026-12-19T16:33:50.000Z"),
            task_notice("2026-12-19T16:40:00.000Z"),
            tool("2026-12-19T16:40:05.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:40:06.000Z"),
            reply("2026-12-19T16:40:10.000Z"),
        ];
        let d = [(ms("2026-12-19T16:33:40.950Z"), head_line(LANDING))];
        assert_eq!(decide(&rows, "2026-12-19T16:40:05.500Z", "2026-12-19T16:40:10.500Z", &d), Fresh);
    }

    /// No prompt in the tail at all: nothing says a delivery began it, so the seat keeps its thread.
    #[test]
    fn a_tail_with_no_prompt_keeps_the_thread() {
        let rows = [tool("2026-12-19T16:34:20.000Z", "mcp__consonance__call_chair"), result("2026-12-19T16:34:21.618Z"), reply("2026-12-19T16:34:27.000Z")];
        assert_eq!(decide(&rows, "2026-12-19T16:34:21.000Z", "2026-12-19T16:34:27.407Z", &[]), Withdraw);
    }

    /// His click asking a warm seat where it stands is his act, not a delivery, even though the app writes it.
    #[test]
    fn his_warm_seat_click_is_not_a_delivery() {
        let ask = crate::close_small::ASK;
        let rows = [pasted("2026-12-19T16:33:41.113Z", ask), tool("2026-12-19T16:34:20.000Z", "mcp__consonance__call_chair"), result("2026-12-19T16:34:21.618Z"), reply("2026-12-19T16:34:27.000Z")];
        let d = [(ms("2026-12-19T16:33:40.950Z"), head_line(ask))];
        assert_eq!(decide(&rows, "2026-12-19T16:34:21.000Z", "2026-12-19T16:34:27.407Z", &d), Withdraw);
    }
}
