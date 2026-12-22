//! L370 piece 5 (pane C): `premise_disputed:`, a builder's own door back to the hub.
//!
//! The research's critique 4 (`exo_memory/research/consonance_as_graph_2026-12-14.md` :180-183): a gate catches the builder, and
//! nothing lets a node correct the hub. The 2026-09-01 case (the pane was right and the hop invented the premise) needed exactly
//! that door. So a pane's ring, or the hand-back file it points at, may carry one line starting `premise_disputed: <text>`; the app
//! routes it to MAIN at once as its own message, counted apart from replans and from the ring itself, in a graph lap and in today's
//! loop alike. A held fanout ring does not hold it (the chair's correction, 16:54Z).
//!
//! The pure half lives here: the detection, the pointer names, the lap, the row and the two text shapes. `main.rs`
//! `route_premise` does the I/O (the ledger row, the delivery, the board row) and the drain counts a delivery that waited.

use std::path::Path;

/// The field, at the start of a line (leading whitespace allowed), outside a ``` fence.
pub const FIELD: &str = "premise_disputed:";
/// The ledger row's `chain` (plan_graph_build_2026-12-14-D.md, the seams); `lap_holders::EVENT_CHAINS` names it as an event.
pub const CHAIN: &str = "premise-disputed";
/// A note longer than this is cut, with an ellipsis: the hand-back file is the master, the note is the door's label.
pub const NOTE_MAX: usize = 400;
/// A hand-back larger than this is not read for the field (a hand-back is a page, not a log).
pub const HANDBACK_MAX_BYTES: u64 = 1 << 20;
/// The ledger's `lap` when no lap is open: the row still carries the key (ledger-union keys rows by lap, stage, at).
pub const NO_LAP: &str = "none";

/// The disputed premise `text` carries: the first line outside a ``` fence whose start (after whitespace) is `premise_disputed:`
/// with something after it. One line, cut at `NOTE_MAX` characters. A mention mid-line, quoted, or fenced is not a dispute.
pub fn disputed(text: &str) -> Option<String> {
    let mut fenced = false;
    for line in text.lines() {
        let t = line.trim_start();
        if t.starts_with("```") {
            fenced = !fenced;
            continue;
        }
        if fenced {
            continue;
        }
        if let Some(rest) = t.strip_prefix(FIELD) {
            let note = rest.trim();
            if !note.is_empty() {
                return Some(cap(note));
            }
        }
    }
    None
}

fn cap(note: &str) -> String {
    let mut out: String = note.chars().take(NOTE_MAX).collect();
    if note.chars().count() > NOTE_MAX {
        out.push('…');
    }
    out
}

/// The hand-back files a ring points at, by NAME only (the part after the last `handback/`), so the read can never leave the
/// hand-back folder: a name with anything outside `[A-Za-z0-9._-]` (a separator included) is dropped, so `../x.md` is no name. The ring's own split
/// (`cut_at_handback::is_handback`), so a pointer is found here exactly when the ring counts as a hand-back.
pub fn handback_names(text: &str) -> Vec<String> {
    let mut names: Vec<String> = Vec::new();
    for w in text.split(|c: char| c.is_whitespace() || c == '`' || c == '(' || c == ')' || c == ',' || c == ';') {
        let Some(i) = w.rfind("handback/") else { continue };
        let name = w[i + "handback/".len()..].trim_end_matches(|c: char| c == '.' || c == ':');
        let ok = name.len() > ".md".len()
            && name.ends_with(".md")
            && name.chars().all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '_' || c == '-');
        if ok && !names.iter().any(|n| n == name) {
            names.push(name.to_string());
        }
    }
    names
}

/// The dispute in the first pointed-at hand-back (in `dir`, the hand-back folder) that carries one. An unreadable, missing or
/// oversized file is skipped: the ring's own text was read first, and the ring is delivered either way.
///
/// A text that IS an absolute path (what `hand_on` gives) is that one file, wherever it is: a builder's worktree has it and the room does
/// not until the landing, and an older file of the same name in the room is somebody else's word.
pub fn from_handbacks(text: &str, dir: &Path) -> Option<String> {
    let one = Path::new(text.trim());
    if one.is_absolute() {
        let named = one.extension().is_some_and(|x| x.eq_ignore_ascii_case("md")) && !crate::mcp::points_into_private(text.trim());
        let fits = std::fs::metadata(one).is_ok_and(|m| m.is_file() && m.len() <= HANDBACK_MAX_BYTES);
        return if named && fits { std::fs::read_to_string(one).ok().and_then(|t| disputed(&t)) } else { None };
    }
    for name in handback_names(text) {
        let p = dir.join(&name);
        match std::fs::metadata(&p) {
            Ok(m) if m.is_file() && m.len() <= HANDBACK_MAX_BYTES => {}
            _ => continue,
        }
        if let Some(d) = std::fs::read_to_string(&p).ok().and_then(|t| disputed(&t)) {
            return Some(d);
        }
    }
    None
}

/// The lap a dispute is on: the lap the ring names, when the ledger shows it open; else the newest open lap the panes hold
/// (`holder_satisfies(.., "panes")`); else the newest open lap. None when no lap is open. Event rows never open a lap.
pub fn dispute_lap(rows: &[serde_json::Value], ring: &str) -> Option<String> {
    use crate::lap_holders::{holder_satisfies, is_event_row, lap_of_text, lap_state, LapState};
    if let Some((lap, _)) = lap_of_text(ring) {
        if matches!(lap_state(rows, &lap), LapState::Open(_)) {
            return Some(lap);
        }
    }
    // (newest baton row's at, lap) for every lap with a baton row
    let mut laps: Vec<(u64, String)> = Vec::new();
    for r in rows {
        if r.get("stage").and_then(|v| v.as_str()) != Some("chain") || is_event_row(r) {
            continue;
        }
        let (Some(lap), at) = (r.get("lap").and_then(|v| v.as_str()), r.get("at").and_then(|v| v.as_u64()).unwrap_or(0)) else { continue };
        match laps.iter_mut().find(|(_, l)| l == lap) {
            Some(e) => e.0 = e.0.max(at),
            None => laps.push((at, lap.to_string())),
        }
    }
    laps.sort_by(|a, b| b.0.cmp(&a.0));
    let open: Vec<(String, Option<String>)> = laps
        .into_iter()
        .filter_map(|(_, l)| match lap_state(rows, &l) {
            LapState::Open(h) => Some((l, h)),
            _ => None,
        })
        .collect();
    open.iter()
        .find(|(_, h)| h.as_deref().map_or(false, |h| holder_satisfies(h, "panes")))
        .or_else(|| open.first())
        .map(|(l, _)| l.clone())
}

/// The ledger row: `{"lap","stage":"chain","chain":"premise-disputed","from","note","at"}`, the plan's shape with the lap (16:54Z).
pub fn row(lap: &str, from: &str, note: &str, at: u64) -> serde_json::Value {
    serde_json::json!({ "lap": lap, "stage": "chain", "chain": CHAIN, "from": from, "note": note, "at": at })
}

/// What MAIN receives: the system's `[pane:<letter>]` label (so MAIN's hooks read it as a ring, never as the keeper's words) and the
/// lap, then the note. Not the pane's own `premise_disputed:` form: `of_message` tells the two apart.
pub fn message(letter: &str, lap: &str, note: &str) -> String {
    format!("[pane:{letter}] premise_disputed ({lap}): {note}")
}

/// `(letter, lap)` when `text` is the back-edge `message` wrote (the drain counts it on delivery); None for anything else,
/// a pane's own ring that starts with the field included.
pub fn of_message(text: &str) -> Option<(String, String)> {
    let rest = text.strip_prefix("[pane:")?;
    let (letter, rest) = rest.split_once(']')?;
    let rest = rest.strip_prefix(" premise_disputed (")?;
    let (lap, rest) = rest.split_once(')')?;
    let ok = |s: &str| !s.is_empty() && s.chars().all(|c| c.is_ascii_alphanumeric());
    (ok(letter) && ok(lap) && rest.starts_with(':')).then(|| (letter.to_string(), lap.to_string()))
}

/// The board row that counts a back-edge's delivery, written by `route_premise` (its receipt) and by the drain (`DeliveredFromQueue`).
pub fn board_row(lap: &str, letter: &str, receipt: &str, preview: &str) -> String {
    format!("premise-disputed {lap} {letter}→MAIN -> Main [{receipt}]: \"{preview}\"")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::lap_holders::{is_event_row, lap_state, LapState};

    fn rows(lines: &[&str]) -> Vec<serde_json::Value> {
        lines.iter().map(|l| serde_json::from_str(l).unwrap()).collect()
    }

    // Detection.
    #[test]
    fn l370_premise_a_line_starting_with_the_field_is_the_dispute() {
        let ring = "handback/p-x-C_2026-12-14.md\npremise_disputed: the packet says main.rs owns the row; it is graph.rs\nNEXT: chair when x";
        assert_eq!(disputed(ring).as_deref(), Some("the packet says main.rs owns the row; it is graph.rs"));
        assert_eq!(disputed("  premise_disputed:   indented is still the field  ").as_deref(), Some("indented is still the field"));
    }
    #[test]
    fn l370_premise_a_mention_is_not_a_dispute() {
        assert_eq!(disputed("the `premise_disputed:` field is new"), None, "mid-line");
        assert_eq!(disputed("> premise_disputed: quoted"), None, "a quote is a mention");
        assert_eq!(disputed("```\npremise_disputed: an example\n```\n"), None, "fenced");
        assert_eq!(disputed("premise_disputed:   \nNEXT: x"), None, "a field with nothing after it disputes nothing");
        assert_eq!(disputed("Premise_Disputed: x"), None, "the field's case is fixed");
        assert_eq!(disputed(""), None);
    }
    #[test]
    fn l370_premise_after_a_fence_closes_the_field_counts_again() {
        assert_eq!(disputed("```\nexample\n```\npremise_disputed: real").as_deref(), Some("real"));
    }
    #[test]
    fn l370_premise_the_note_is_cut_at_its_cap() {
        let long = format!("premise_disputed: {}", "é".repeat(NOTE_MAX + 5));
        let n = disputed(&long).unwrap();
        assert_eq!(n.chars().count(), NOTE_MAX + 1);
        assert!(n.ends_with('…'));
        let exact = format!("premise_disputed: {}", "a".repeat(NOTE_MAX));
        assert_eq!(disputed(&exact).unwrap().chars().count(), NOTE_MAX, "at the cap is not cut");
    }

    // Pointers.
    #[test]
    fn l370_premise_hand_back_names_are_names_only() {
        let t = "see exo_memory/handback/p-l370-premise-C_2026-12-14.md, and (C:/lh/exo_memory/handback/p-b_2026.md). once: handback/p-b_2026.md";
        assert_eq!(handback_names(t), vec!["p-l370-premise-C_2026-12-14.md".to_string(), "p-b_2026.md".to_string()]);
        assert_eq!(handback_names("handback/../secret.md handback/a b.md handback/x.txt handback/.md"), Vec::<String>::new(),
            "a traversal, a split name, another extension and an empty stem are dropped");
        assert_eq!(handback_names("handback/p-x.md:"), vec!["p-x.md".to_string()], "trailing punctuation is the sentence's");
    }
    #[test]
    fn l370_premise_the_pointed_hand_back_file_is_read_for_the_field() {
        let dir = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("premise-{}", std::process::id())));
        std::fs::create_dir_all(&*dir).unwrap();
        std::fs::write(dir.join("p-a.md"), "# a\nno field here\n").unwrap();
        std::fs::write(dir.join("p-b.md"), "# b\n\npremise_disputed: the plan's lap is D715, the ledger's D716\n").unwrap();
        assert_eq!(from_handbacks("handback/p-missing.md handback/p-a.md handback/p-b.md", &dir).as_deref(),
            Some("the plan's lap is D715, the ledger's D716"), "missing and field-less files are passed over");
        assert_eq!(from_handbacks("handback/p-a.md", &dir), None);
        assert_eq!(from_handbacks("no pointer", &dir), None);
    }

    // The lap.
    const OPEN_PANES: &str = r#"{"lap":"D716","stage":"chain","chain":"working","holder":"panes","at":300}"#;
    const OPEN_CHAIR: &str = r#"{"lap":"D717","stage":"chain","chain":"handbacks-in","holder":"chair","at":400}"#;
    const FILED: &str = r#"{"lap":"D715","stage":"chain","chain":"filed","holder":"librarian","at":500}"#;
    #[test]
    fn l370_premise_the_lap_is_the_panes_open_lap() {
        assert_eq!(dispute_lap(&rows(&[OPEN_PANES, OPEN_CHAIR, FILED]), "handback/p.md").as_deref(), Some("D716"),
            "the newest open lap the panes hold, over a newer one the chair holds");
        assert_eq!(dispute_lap(&rows(&[OPEN_CHAIR, FILED]), "x").as_deref(), Some("D717"), "else the newest open lap");
        assert_eq!(dispute_lap(&rows(&[FILED]), "x"), None, "a filed lap is no lap to dispute on");
        assert_eq!(dispute_lap(&[], "x"), None);
    }
    #[test]
    fn l370_premise_a_lap_the_ring_names_wins_only_when_open() {
        let r = rows(&[OPEN_PANES, OPEN_CHAIR, FILED]);
        assert_eq!(dispute_lap(&r, "Ledger D717: premise").as_deref(), Some("D717"));
        assert_eq!(dispute_lap(&r, "Ledger D715 was filed").as_deref(), Some("D716"), "a named filed lap falls back");
        assert_eq!(dispute_lap(&r, "about L370").as_deref(), Some("D716"), "a lap id the ledger never saw falls back");
    }
    #[test]
    fn l370_premise_an_event_row_opens_no_lap() {
        let r = rows(&[FILED, r#"{"lap":"D718","stage":"chain","chain":"premise-disputed","from":"C","note":"x","at":900}"#]);
        assert_eq!(dispute_lap(&r, "x"), None);
    }
    #[test]
    fn l370_premise_an_event_row_does_not_make_its_lap_the_newest() {
        let r = rows(&[
            OPEN_PANES,
            r#"{"lap":"D719","stage":"chain","chain":"working","holder":"panes","at":350}"#,
            r#"{"lap":"D716","stage":"chain","chain":"graph-edge","from":"n1","to":"n2","ok":true,"at":999,"by":"app"}"#,
        ]);
        assert_eq!(dispute_lap(&r, "x").as_deref(), Some("D719"), "the newest BATON row decides, not a later event on another lap");
    }

    // The row and the two texts.
    #[test]
    fn l370_premise_the_row_carries_its_lap_and_is_an_event() {
        let r = row("D716", "C", "the note", 1234);
        assert_eq!(r, serde_json::json!({"lap":"D716","stage":"chain","chain":"premise-disputed","from":"C","note":"the note","at":1234}));
        assert!(is_event_row(&r), "the baton readers skip it");
        let ledger = vec![serde_json::from_str(OPEN_PANES).unwrap(), r];
        assert_eq!(lap_state(&ledger, "D716"), LapState::Open(Some("panes".to_string())), "the panes still hold the lap after it");
    }
    #[test]
    fn l370_premise_the_back_edge_message_is_a_lettered_ring_and_reads_back() {
        let m = message("C", "D716", "the note");
        assert_eq!(m, "[pane:C] premise_disputed (D716): the note");
        assert_eq!(of_message(&m), Some(("C".to_string(), "D716".to_string())));
        assert_eq!(of_message(&format!("{m}\n[sent 2026-12-14T17:00:00Z]")), Some(("C".to_string(), "D716".to_string())), "a stamp after it");
    }
    #[test]
    fn l370_premise_a_pane_s_own_ring_is_not_the_back_edge() {
        assert_eq!(of_message("[pane:C] premise_disputed: x"), None, "the pane's form, not the app's");
        assert_eq!(of_message("[pane:C] handback/p.md\npremise_disputed (D716): x"), None, "not at the head");
        assert_eq!(of_message("[chair:MAIN] premise_disputed (D716): x"), None);
        assert_eq!(of_message("[pane:] premise_disputed (D716): x"), None, "no letter");
        assert_eq!(of_message("[pane:C] premise_disputed (): x"), None, "no lap");
        assert_eq!(of_message("[pane:C] premise_disputed (D716) x"), None, "no colon after the lap");
    }
    #[test]
    fn l370_premise_the_board_row_has_one_shape() {
        assert_eq!(board_row("D716", "C", "Received", "p"), "premise-disputed D716 C→MAIN -> Main [Received]: \"p\"");
    }
}

#[cfg(test)]
mod worktree_hand_back_tests {
    use super::from_handbacks;

    /// A builder hands on the file where it wrote it, in its own worktree, which the room's checkout does not have until the landing.
    /// That file is the one read, never an older one of the same name in the room.
    #[test]
    fn a_dispute_is_read_from_the_file_that_was_handed_on() {
        let base = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("premise tree-{}", std::process::id())));
        let (room, tree) = (base.join("room/handback"), base.join("tree/exo_memory/handback"));
        std::fs::create_dir_all(&room).unwrap();
        std::fs::create_dir_all(&tree).unwrap();
        std::fs::write(tree.join("p-a.md"), "# a\npremise_disputed: the packet names a file that is gone\n").unwrap();
        std::fs::write(tree.join("p-b.md"), "# b\nall well\n").unwrap();
        std::fs::write(room.join("p-b.md"), "# old\npremise_disputed: last month's\n").unwrap();
        let at = |n: &str| tree.join(n).display().to_string().replace('\\', "/");
        assert_eq!(from_handbacks(&at("p-a.md"), &room).as_deref(), Some("the packet names a file that is gone"));
        assert_eq!(from_handbacks(&at("p-b.md"), &room), None, "an older file of the same name was read");
        assert_eq!(from_handbacks("exo_memory/handback/p-b.md", &room).as_deref(), Some("last month's"), "control: a room path is read in the room");
    }
}
