//! L368 piece 2: fresh sessions at a task boundary (plan `exo_memory/loop/plan_one_lap_cores_sessions_2026-12-14.md`, piece 2).
//!
//! His words (05:22): "so we get rid of the long transcript fk it, it is storage, and who you are isnt storage."
//!
//! A RETIRE MARKER is one small file, `<data>/retire/<pane id>`. Its presence decides fresh against resume at the seat's next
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
    Retired(Option<PathBuf>),
    /// Marker taken, but the move failed: the transcript is still in place, so the spawn resumes it. Said, never silent.
    MoveFailed(String),
}

/// At a spawn, before the resume decision. Consumes the marker; on a marker, moves `<home>/.claude/projects/<enc>/<sid>.jsonl` to the
/// attic with the launch's own retire (`sync_launch::retire_plan` + `apply_retire`, one seat, nothing exempt).
pub fn on_spawn(data: &Path, home: &Path, encoded_cwd: &str, sid: &str, stamp: &str) -> OnSpawn {
    let m = marker_path(data, sid);
    if !m.exists() {
        return OnSpawn::Kept;
    }
    let _ = std::fs::remove_file(&m);
    let plan = sync_launch::retire_plan(home, &[("retired at a task boundary".to_string(), sid.to_string(), encoded_cwd.to_string())], stamp);
    let out = sync_launch::apply_retire(&plan, &HashMap::new());
    match out.into_iter().next() {
        Some(o) if o.moved => OnSpawn::Retired(Some(o.to)),
        Some(o) if o.error.is_some() => OnSpawn::MoveFailed(o.error.unwrap_or_default()),
        _ => OnSpawn::Retired(None),
    }
}

/// LAP CLOSE, read from the lap ledger: the newest lap with a `stage: chain, chain: filed` row stamped after `since_ms`. Harmonia
/// retires on it; no ring path is involved.
pub fn filed_after(rows: &[serde_json::Value], since_ms: u64) -> Option<String> {
    rows.iter()
        .filter(|r| r.get("stage").and_then(|v| v.as_str()) == Some("chain") && r.get("chain").and_then(|v| v.as_str()) == Some("filed"))
        .filter_map(|r| Some((r.get("at")?.as_u64()?, r.get("lap")?.as_str()?.to_string())))
        .filter(|(at, _)| *at > since_ms)
        .max_by_key(|(at, _)| *at)
        .map(|(_, lap)| lap)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn root(name: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("consonance-retire-test-{name}-{}", std::process::id()));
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
        let OnSpawn::Retired(Some(to)) = got else { panic!("expected a retire with an attic path, got {got:?}") };
        assert!(!jsonl.exists(), "the transcript still sits where --resume would find it");
        assert_eq!(std::fs::read_to_string(&to).unwrap(), "the long thread", "nothing is deleted");
        assert!(!marker_path(&data, "sid-1").exists(), "the marker must be consumed, or every later spawn is fresh too");
    }

    /// Crash recovery and an ordinary relaunch: no marker, nothing moves, so the transcript is there to `--resume`.
    #[test]
    fn no_marker_leaves_the_transcript_to_resume() {
        let (data, home) = (root("nomark-data"), root("nomark-home"));
        let jsonl = transcript(&home, "C--seat", "sid-2");
        assert_eq!(on_spawn(&data, &home, "C--seat", "sid-2", "20261214-1300"), OnSpawn::Kept);
        assert!(jsonl.exists());
    }

    /// The second retirement must not destroy the first (the lesson `sync_launch` names from `resume_pane`'s one-deep `.orphaned`).
    #[test]
    fn a_second_retire_keeps_the_first() {
        let (data, home) = (root("twice-data"), root("twice-home"));
        transcript(&home, "C--seat", "sid-3");
        mark(&data, "sid-3", "t").unwrap();
        let OnSpawn::Retired(Some(a)) = on_spawn(&data, &home, "C--seat", "sid-3", "20261214-1300") else { panic!() };
        transcript(&home, "C--seat", "sid-3");
        mark(&data, "sid-3", "t").unwrap();
        let OnSpawn::Retired(Some(b)) = on_spawn(&data, &home, "C--seat", "sid-3", "20261214-1400") else { panic!() };
        assert!(a != b && a.exists() && b.exists());
    }

    /// A marker for a seat that has never run here: retired with nothing to move, and the marker is still spent.
    #[test]
    fn a_marker_with_no_transcript_is_spent() {
        let (data, home) = (root("empty-data"), root("empty-home"));
        mark(&data, "sid-4", "t").unwrap();
        assert_eq!(on_spawn(&data, &home, "C--seat", "sid-4", "20261214-1300"), OnSpawn::Retired(None));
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
    fn the_retire_reads_the_switch_by_the_cores_own_rule() {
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
        assert_eq!(filed_after(&rows, 200), None, "an earlier lap filed before Harmonia's session is not its lap close");
        let mut rows = rows;
        rows.push(row("L368", "filed", 500));
        assert_eq!(filed_after(&rows, 200).as_deref(), Some("L368"));
        assert_eq!(filed_after(&rows, 500), None, "a filed row at the session start is already behind that session");
    }
}
