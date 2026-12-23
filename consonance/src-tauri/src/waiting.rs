//! The waiting list on disk, and the proof that a message was read.
//!
//! `Inbox` (delivery.rs) holds the list and is the only writer. This file knows two things and touches no app state: how the list
//! is kept in a file, and how a transcript shows that a seat took a message in.
//!
//! THE RULE: a message leaves the file only once it arrived. It is saved when it is queued, saved as GIVEN before it is written into
//! its pane, and dropped when the pane's own transcript carries it. A message found given at the next launch may or may not have
//! been read: the transcript is asked, and if it does not say, the message is given again with `REPEAT_NOTE` on it.
//!
//! `running hand_ons` are kept the same way: a hand_on is accepted before its gates finish, so an app that closes between the two
//! must be able to say at the next launch which ones it dropped.

use serde::{Deserialize, Serialize};
use std::collections::{hash_map::DefaultHasher, VecDeque};
use std::hash::{Hash, Hasher};
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

/// The list, in the data dir.
pub const FILE: &str = "waiting-messages.json";
/// The hand_ons accepted and not yet finished, in the data dir.
pub const RUNNING_FILE: &str = "hand-ons-running.json";

/// One message as the file keeps it. Every field but the first four has a default, so a file written before a field existed reads.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
pub struct Saved {
    pub pane: String,
    pub text: String,
    pub label: String,
    /// When it was queued, on the wall clock: an `Instant` means nothing to the next run.
    pub queued_ms: u64,
    #[serde(default)]
    pub withdrawn: bool,
    #[serde(default)]
    pub ring_from: Option<String>,
    /// It waited behind text in the box, so it never sends Esc (`interrupt_take`), across a restart too.
    #[serde(default)]
    pub saw_text: bool,
    /// It may already have been read: it says so when it is given again.
    #[serde(default)]
    pub repeat: bool,
    /// Its write had begun. None: still waiting its turn.
    #[serde(default)]
    pub given: Option<SavedGiven>,
}

/// Where to look for a message whose write had begun.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
pub struct SavedGiven {
    pub transcript: Option<PathBuf>,
    /// The transcript's length when the write began: only a row after it is evidence of this write.
    pub from: u64,
}

/// What a launch found.
#[derive(Debug, Default, PartialEq)]
pub struct Loaded {
    pub messages: Vec<Saved>,
    /// What to say on the board, if anything went wrong.
    pub said: Option<String>,
    /// May the list be written to this path? False when the file is there, could not be used and could not be moved aside: writing
    /// would then put a new list over the messages in it.
    pub usable: bool,
}

/// Read the list. A missing file is a first run. A file that does not parse is moved aside whole, under a name that says when, and
/// said: its messages are still in it. A file that cannot be read or moved is left alone and said.
pub fn load(path: &Path, now_ms: u64) -> Loaded {
    let text = match std::fs::read(path) {
        Ok(b) => String::from_utf8_lossy(&b).into_owned(),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Loaded { usable: true, ..Default::default() },
        Err(e) => {
            return Loaded {
                said: Some(format!(
                    "THE WAITING LIST COULD NOT BE READ: {} ({e}). It is left as it is and nothing is written over it, so messages queued \
                     in this run are not kept across a restart",
                    path.display()
                )),
                ..Default::default()
            }
        }
    };
    match serde_json::from_str::<Vec<Saved>>(text.trim_start_matches('\u{feff}')) {
        Ok(messages) => Loaded { messages, said: None, usable: true },
        Err(e) => {
            let name = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
            let aside = path.with_file_name(format!("{name}.unreadable-{now_ms}"));
            match std::fs::rename(path, &aside) {
                Ok(()) => Loaded {
                    said: Some(format!(
                        "THE WAITING LIST DID NOT PARSE ({e}). It is kept whole as {}; the messages in it were NOT delivered and are not \
                         queued: read them there",
                        aside.display()
                    )),
                    usable: true,
                    ..Default::default()
                },
                Err(mv) => Loaded {
                    said: Some(format!(
                        "THE WAITING LIST DID NOT PARSE ({e}) and could not be moved aside ({mv}): {}. Nothing is written over it, so \
                         messages queued in this run are not kept across a restart",
                        path.display()
                    )),
                    ..Default::default()
                },
            }
        }
    }
}

/// The line a message carries when it may already have been read.
pub const REPEAT_NOTE: &str = "(This may be a repeat: the app closed, or your session was started again, while this was being given to \
                               you, so you may already have it. If you have acted on it, do not do it twice; say so and go on.)";

/// `text` with `REPEAT_NOTE` as its own line, above the send stamp when there is one (the stamp stays the last line).
pub fn with_repeat_note(text: &str) -> String {
    match split_stamp(text) {
        (head, Some(stamp)) => format!("{head}\n{REPEAT_NOTE}\n{stamp}"),
        (head, None) => format!("{head}\n{REPEAT_NOTE}"),
    }
}

/// The message and its final `[sent …]` line, if it has one.
fn split_stamp(text: &str) -> (&str, Option<&str>) {
    match text.rsplit_once('\n') {
        Some((head, last)) if last.starts_with("[sent ") && last.ends_with(']') => (head, Some(last)),
        _ => (text, None),
    }
}

/// Is this a message one seat sent another? Each carries a send stamp; the app's own pings and lines do not, and those are not
/// followed after the write.
pub fn from_a_seat(text: &str) -> bool {
    split_stamp(text).1.is_some()
}

/// The message without its stamp. A stamp is rewritten at delivery and a repeat note is added above it, so this is the part that is
/// the same however many times the message is written.
pub fn head(text: &str) -> &str {
    split_stamp(text).0
}

/// Whitespace out and the four XML escapes undone: a transcript may wrap a message in a frame of its own.
fn squeeze(s: &str) -> String {
    let s = s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&amp;", "&");
    s.chars().filter(|c| !c.is_whitespace()).collect()
}

/// Does this transcript line show the seat TOOK IN the message? A user row, or a message Claude Code had queued and then handed to
/// the turn. NOT an `enqueue` row: that is a message still waiting inside Claude Code, and it dies with the process. NOT a tool
/// result: the seat may have read the message's words on the board. NOT a compaction's summary, which quotes.
fn row_shows(line: &str, wanted: &str) -> usize {
    if !(line.contains("\"user\"") || line.contains("queued_command")) {
        return 0;
    }
    let Ok(v) = serde_json::from_str::<serde_json::Value>(line) else { return 0 };
    let flag = |k: &str| v.get(k).and_then(|x| x.as_bool()) == Some(true);
    if flag("isSidechain") || flag("isCompactSummary") {
        return 0;
    }
    let is = |x: Option<&serde_json::Value>, want: &str| x.and_then(|t| t.as_str()) == Some(want);
    let content = if is(v.get("type"), "user") {
        v.get("message").and_then(|m| m.get("content"))
    } else if is(v.get("type"), "attachment") && is(v.get("attachment").and_then(|a| a.get("type")), "queued_command") {
        v.get("attachment").and_then(|a| a.get("prompt"))
    } else {
        None
    };
    let text = match content {
        Some(serde_json::Value::String(s)) => s.clone(),
        Some(serde_json::Value::Array(parts)) => {
            parts.iter().filter(|p| is(p.get("type"), "text")).filter_map(|p| p.get("text")?.as_str()).collect::<Vec<_>>().join("\n")
        }
        _ => return 0,
    };
    squeeze(&text).matches(wanted).count()
}

/// Does the transcript carry the message after byte `from`? `from` moves past the whole lines that were read, so the next look reads
/// only what is new. A transcript shorter than `from` was replaced by a new session's: it is read from its start.
#[cfg(test)]
pub fn seen(transcript: &Path, from: &mut u64, text: &str) -> bool {
    look(transcript, from, text, &mut |_, _| true)
}

/// `seen`, and a line proves as many messages as it carries: the same words sent twice are two messages, and one line that shows them once
/// has shown one. Which lines have been used is kept for this run; the last `USED_KEPT` are enough, since `from` moves past what was read.
pub fn seen_once(transcript: &Path, from: &mut u64, text: &str) -> bool {
    const USED_KEPT: usize = 256;
    static USED: Mutex<VecDeque<(u64, usize)>> = Mutex::new(VecDeque::new());
    look(transcript, from, text, &mut |line, carries| {
        let mut h = DefaultHasher::new();
        (transcript, head(text), line).hash(&mut h); // the line itself carries its own id and time
        let key = h.finish();
        let mut used = USED.lock().unwrap_or_else(|p| p.into_inner());
        if let Some(u) = used.iter_mut().find(|u| u.0 == key) {
            u.1 += 1;
            return u.1 <= carries;
        }
        if used.len() == USED_KEPT {
            used.pop_front();
        }
        used.push_back((key, 1));
        true
    })
}

/// The look itself. `proves`: may this line, which carries the message so many times, stand for it?
fn look(transcript: &Path, from: &mut u64, text: &str, proves: &mut dyn FnMut(&str, usize) -> bool) -> bool {
    let Ok(mut f) = std::fs::File::open(transcript) else { return false };
    let len = f.metadata().map(|m| m.len()).unwrap_or(0);
    if len < *from {
        *from = 0;
    }
    if len == *from || f.seek(SeekFrom::Start(*from)).is_err() {
        return false;
    }
    let mut buf = Vec::new();
    if f.read_to_end(&mut buf).is_err() {
        return false;
    }
    let Some(end) = buf.iter().rposition(|b| *b == b'\n') else { return false };
    *from += end as u64 + 1;
    let wanted = squeeze(head(text));
    !wanted.is_empty() && String::from_utf8_lossy(&buf[..end]).lines().any(|l| match row_shows(l, &wanted) {
        0 => false,
        carries => proves(l, carries),
    })
}

/// A hand_on that was accepted and whose gates were still running.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct Running {
    pub key: String,
    pub letter: String,
    pub handback: String,
    /// What was being sent when this was written, by the node (or `harmonia`) it goes to: noted before each send, taken off when the send
    /// was refused. One with no row on the ledger may or may not have arrived.
    #[serde(default)]
    pub sending: Vec<String>,
}

/// What the pane is told at the next launch about a hand_on the app dropped before anything of it went (graph.rs `after_a_close`).
pub fn dropped_hand_on(r: &Running) -> String {
    format!(
        "[delivery, from the app] Your hand_on of {} ({}) was accepted, and the app closed before its gates finished, so nothing went on \
         from it. Call hand_on again with the same path.",
        r.handback, r.key
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    fn dir(name: &str) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("consonance_{name}_{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(&d).unwrap();
        crate::test_scratch::Scratch::owning(d)
    }

    fn user(text: &str) -> String {
        serde_json::json!({"type": "user", "message": {"role": "user", "content": text}}).to_string() + "\n"
    }

    const MSG: &str = "[chair:MAIN] Read <the plan> & start \"now\".\nSecond line.\n[sent 2026-12-22T18:19:07Z · Tue 12:19 local]";

    #[test]
    fn a_missing_list_is_a_first_run() {
        let d = dir("waiting-first");
        assert_eq!(load(&d.join(FILE), 1), Loaded { usable: true, ..Default::default() });
    }

    #[test]
    fn a_list_that_does_not_parse_is_kept_whole_and_said() {
        let d = dir("waiting-bad");
        let p = d.join(FILE);
        for bad in ["", "[{\"pane\":\"p\",\"text\":\"half", "{}"] {
            std::fs::write(&p, bad).unwrap();
            let l = load(&p, 77);
            assert!(l.messages.is_empty() && l.usable, "{bad:?}");
            assert!(l.said.unwrap().contains("unreadable-77"), "{bad:?}: the board names the kept file");
            assert!(!p.exists(), "{bad:?}: moved, so the next save writes over nothing");
            assert_eq!(std::fs::read_to_string(d.join(format!("{FILE}.unreadable-77"))).unwrap(), bad);
        }
    }

    #[test]
    fn a_list_from_before_a_field_existed_still_reads() {
        let d = dir("waiting-old");
        let p = d.join(FILE);
        std::fs::write(&p, "\u{feff}[{\"pane\":\"p\",\"text\":\"t\",\"label\":\"l\",\"queued_ms\":5}]").unwrap();
        let l = load(&p, 1);
        assert_eq!(l.messages, vec![Saved { pane: "p".into(), text: "t".into(), label: "l".into(), queued_ms: 5, ..Default::default() }]);
    }

    #[test]
    fn the_repeat_note_sits_above_the_stamp_and_leaves_the_head_alone() {
        let noted = with_repeat_note(MSG);
        assert!(noted.starts_with(head(MSG)));
        assert!(noted.lines().last().unwrap().starts_with("[sent "));
        assert!(noted.contains(REPEAT_NOTE));
        assert_eq!(with_repeat_note("bare"), format!("bare\n{REPEAT_NOTE}"));
    }

    #[test]
    fn a_user_row_after_the_write_shows_the_message_was_read() {
        let d = dir("waiting-seen");
        let t = d.join("t.jsonl");
        // each shape a transcript takes: plain, wrapped and escaped, in parts, restamped with the note, and handed to a running turn
        let escaped = head(MSG).replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;");
        let parts = serde_json::json!({"type": "user", "message": {"content": [{"type": "text", "text": MSG}]}}).to_string() + "\n";
        let queued = serde_json::json!({"type": "attachment", "attachment": {"type": "queued_command", "prompt": MSG}}).to_string() + "\n";
        for row in [user(MSG), user(&format!("Another session sent a message: {escaped} ...")), parts, user(&with_repeat_note(MSG)), queued] {
            std::fs::write(&t, &row).unwrap();
            assert!(seen(&t, &mut 0, MSG), "{row}");
        }
    }

    #[test]
    fn a_row_that_is_not_the_seat_reading_it_does_not_count() {
        let d = dir("waiting-unseen");
        let t = d.join("t.jsonl");
        let enqueue = serde_json::json!({"type": "queue-operation", "operation": "enqueue", "content": MSG, "for": "user"}).to_string() + "\n";
        let tool = serde_json::json!({"type": "user", "message": {"content": [{"type": "tool_result", "content": MSG}]}}).to_string() + "\n";
        let summary = serde_json::json!({"type": "user", "isCompactSummary": true, "message": {"content": MSG}}).to_string() + "\n";
        let side = serde_json::json!({"type": "user", "isSidechain": true, "message": {"content": MSG}}).to_string() + "\n";
        for row in [enqueue, tool, summary, side, user("[chair:MAIN] Read another plan."), "not json \"user\"\n".to_string()] {
            std::fs::write(&t, &row).unwrap();
            assert!(!seen(&t, &mut 0, MSG), "{row}");
        }
        assert!(!seen(&d.join("absent.jsonl"), &mut 0, MSG));
    }

    #[test]
    fn an_older_copy_is_not_evidence_and_a_half_written_line_is_read_later() {
        let d = dir("waiting-from");
        let t = d.join("t.jsonl");
        std::fs::write(&t, user(MSG)).unwrap();
        let mut from = std::fs::metadata(&t).unwrap().len();
        assert!(!seen(&t, &mut from, MSG), "the earlier copy is before the write");
        let row = user(MSG);
        let (a, b) = row.split_at(row.len() / 2);
        let add = |s: &str| {
            use std::io::Write;
            std::fs::OpenOptions::new().append(true).open(&t).unwrap().write_all(s.as_bytes()).unwrap()
        };
        add(a);
        assert!(!seen(&t, &mut from, MSG), "half a line");
        add(b);
        assert!(seen(&t, &mut from, MSG), "the whole line, once it is there");
    }

    #[test]
    fn a_transcript_replaced_by_a_shorter_one_is_read_from_its_start() {
        let d = dir("waiting-new");
        let t = d.join("t.jsonl");
        std::fs::write(&t, user(MSG)).unwrap();
        assert!(seen(&t, &mut 1_000_000, MSG));
    }

    /// One line, one message; a line that carries the words twice (Claude Code joins what was queued) is two; a line with a new id is new.
    #[test]
    fn a_line_proves_as_many_messages_as_it_carries() {
        let d = dir("waiting-once");
        let t = d.join("t.jsonl");
        let look = |text: &str| seen_once(&t, &mut 0, text);
        std::fs::write(&t, user(MSG)).unwrap();
        assert_eq!((look(MSG), look(MSG), look(MSG)), (true, false, false));
        let both = MSG.replace("Second line.", "Third line.");
        std::fs::write(&t, user(&format!("{both}\n\n{both}"))).unwrap();
        assert_eq!((look(&both), look(&both), look(&both)), (true, true, false));
        assert!(look("[chair:MAIN] Read <the plan>"), "other words in the same line are another message, as before");
        assert!(seen(&t, &mut 0, &both) && seen(&t, &mut 0, &both), "control: the old look");
    }
}
