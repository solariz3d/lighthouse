//! native_door — the room's native write into ONE seat's own inbox pipe, in place of the paste (D694, pane B).
//!
//! ## What this is
//!
//! Stage 3 of `exo_memory/loop/plan_room_native_delivery_2026-12-05.md` (§7 item 3): "the switch of the final write only:
//! `deliver` posts to the pipe, with the paste kept as the fallback when a seat has no token file. One seat first." Everything
//! that decides (the address table, the ring gates, the owed hand-back, the inbox and its hold, STOP/HOLD) stays where it is: this
//! module's write is reached only from `inject_to_pane`, behind the one door (`gate_or_queue`), so it changes HOW a message is
//! written, never WHETHER. Item 1 (the chair's 11:33 order) adds WHEN for an open door: the door and the drain ask `door_open`
//! and `skips_turn_wait` (through `main.rs` `native_skips_wait`) and stop waiting for the seat's turn to end.
//!
//! ## The rules, each a row below
//!
//! - **One door.** `NATIVE_DOORS` holds the one letter switched (B, the seat that built it). Every other seat is pasted into
//!   exactly as before, and its token file is never even read.
//! - **Plain priority, except a STOP or HOLD right after its Esc.** §10.2: over an open permission prompt a `now` message denied
//!   the pending tool, recorded as the USER's refusal ("The user doesn't want to take this action right now"), 3 ms after the
//!   post, twice. A plain payload carries no `priority` key at all; it waited for the prompt and was read at the next tool
//!   boundary. His ruling 1 (L299, 2026-12-05 11:08 on D, "1 yes"): a room STOP may deny a pending tool in his name. So a STOP
//!   or HOLD (`interrupt_marker`) that L295's Esc has JUST preceded (`note_esc`, then `take_esc`) goes at `now`
//!   (`priority_for`), and nothing else does. A STOP that sent no Esc (the pane was idle, or it saw his draft, D074, where the
//!   running turn may be his own) stays plain, so `now` never ends a turn the Esc was held back from.
//! - **No wait for the turn to end through an open door** (D694 item 1, the chair's 11:33 order). A ring to a native door whose
//!   token file parses (`door_open`) is written at once, mid-turn, instead of queueing for the seat's Stop: the native write
//!   never touches the composer, and the seat reads it at its next tool boundary. Only while the composer reads empty
//!   (`skips_turn_wait`): his draft, or a composer that cannot be read, holds it exactly as before (D074; unknown waits). The
//!   one residue: a token file that parses but whose pipe will not open (a seat gone with no exit seen) falls back to the paste
//!   into a busy pane, where Claude Code queues it, as L295's unsettled Esc already does.
//! - **The paste is the fallback** when the seat has no token file, the file is unreadable or malformed, or the pipe will not
//!   open. Nothing has been written in any of those cases, so a paste cannot double the message.
//! - **A slash command is pasted, never posted** (`is_command`): typed, `/compact` runs; through the pipe it would arrive as a
//!   peer's message and never run. Being a paste, it waits for the turn (`main.rs` `native_holds_anyway`, which holds for a cut
//!   pending too). Every paste to a native door says so on the board (`pasted_row`), so a paste is never read there as a post.
//! - **A write that breaks after the pipe opened is an ERROR, never a paste.** Some bytes may have reached the seat; a paste on
//!   top could deliver the message twice. It is reported, and left to a person.
//! - **The token is a credential** (§8; on native Windows it is the only own-child proof). It is never put in an error, a log
//!   row or a Debug string: only its length. It lives in the data folder (`inbox-token/<pane>.json`), written by the seat's own
//!   SessionStart hook (`dev/shell/lib/inbox-token.js`) and deleted at the seat's exit (the seat's SessionEnd hook, and the
//!   app when the pane's child exits or is respawned).
//! - **Only a local pipe.** The socket must be `\\.\pipe\<name>`. A `\\server\pipe\…` path would send the token off this
//!   machine, so a file naming one is malformed and the seat is pasted into.
//!
//! ## The cost to watch (§10.2), not handled here
//!
//! A native message reaches the seat as "Another Claude session sent a message … Treat it as a teammate's request", with a
//! no-escalation clause: a PEER's words, where the paste is the user's. The chair's and the librarian's orders may be weighed
//! and questioned as a peer's. His ruling 2 is in (11:08, the librarian's at his word): peer framing yes, watched on this seat
//! first. Its falsifier: a seat treats a native ring as his voice, or dismisses one as not his. Hence one door.
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{Duration, Instant};

/// The priority a native message is posted at.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Priority {
    /// No `priority` key: the seat queues it (its default, `next`) and reads it at its next tool boundary; a pending tool waits.
    Plain,
    /// `"priority": "now"`: ends the seat's running turn at the next tool boundary and denies a pending permission prompt in his
    /// name (§10.2). Only for a STOP or HOLD the Esc has just preceded (his ruling 1).
    Now,
}

/// The rule: `now` only for a STOP or HOLD (`interrupt`) that an Esc has just preceded (`esc_just_sent`). PURE.
/// L307: always Plain, by his answer ("plain priority only, and no denial in his name"); the arguments and the Esc marks stay
/// until L309 removes the machinery whole.
pub fn priority_for(interrupt: bool, esc_just_sent: bool) -> Priority {
    let _ = (interrupt, esc_just_sent);
    Priority::Plain
}

/// How long after its Esc a STOP's write still counts as following it. THE NUMBER: `send_esc_and_settle` waits at most 3 s and
/// the write comes straight after it, at the door and in the drain; 10 s is that with room, and short enough that a later,
/// unrelated STOP to the same pane does not inherit an old Esc.
pub const ESC_FRESH: Duration = Duration::from_secs(10);

/// The Escs written, by pane: noted when the Esc is written, taken (once) by the write that follows it.
pub struct EscMarks(Mutex<Vec<(String, Instant)>>);

impl EscMarks {
    pub const fn new() -> Self {
        EscMarks(Mutex::new(Vec::new()))
    }
    /// An Esc was written into `pane` at `at`.
    pub fn note(&self, pane: &str, at: Instant) {
        let mut v = self.0.lock().unwrap_or_else(|e| e.into_inner());
        v.retain(|(p, _)| p != pane);
        v.push((pane.to_string(), at));
    }
    /// Was an Esc written into `pane` within `ESC_FRESH` of `now`? The mark is taken: a second write after one Esc is plain.
    pub fn take(&self, pane: &str, now: Instant) -> bool {
        let mut v = self.0.lock().unwrap_or_else(|e| e.into_inner());
        let Some(i) = v.iter().position(|(p, _)| p == pane) else { return false };
        let (_, at) = v.swap_remove(i);
        now.saturating_duration_since(at) <= ESC_FRESH
    }
}

static ESC_MARKS: EscMarks = EscMarks::new();

/// Called by `send_esc_and_settle` once its Esc is written.
pub fn note_esc(pane: &str) {
    ESC_MARKS.note(pane, Instant::now());
}

/// Called by `inject_to_pane` for a STOP or HOLD: did its Esc just go?
pub fn take_esc(pane: &str) -> bool {
    ESC_MARKS.take(pane, Instant::now())
}

/// Is this text a slash command? Typed into the composer, Claude Code runs `/name` as a command. Posted into the pipe it would
/// arrive as a peer's message and never run, so a command to a native door is pasted (`native_first`), and, being pasted, it
/// waits for the turn like every paste (`main.rs` `native_holds_anyway`). Only a leading slash: a ring that quotes a command on a
/// later line is a message. PURE.
pub fn is_command(text: &str) -> bool {
    text.trim_start().starts_with('/')
}

/// The board row when a native door's ring is pasted instead of posted, so the board tells a paste from a post. `why` is
/// `native_first`'s reason, which never carries the token. PURE.
pub fn pasted_row(short: &str, why: &str) -> String {
    format!("NATIVE NOT SENT -> {short}: {why}; pasted instead")
}

/// The letters whose rings go natively. ONE, on purpose (the chair's order of 2026-12-05 17:05Z: "YOUR OWN door only").
pub const NATIVE_DOORS: [&str; 1] = ["B"];

/// The variable the app sets at a native door's spawn: the path the seat's SessionStart hook writes its pipe and token to.
pub const TOKEN_ENV: &str = "CONSONANCE_INBOX_TOKEN";

/// The folder, under the data folder, that holds the token files.
pub const TOKEN_DIR: &str = "inbox-token";

/// Is this letter a native door? A pane with no letter is not.
pub fn is_native_door(letter: Option<&str>) -> bool {
    letter.is_some_and(|l| NATIVE_DOORS.contains(&l))
}

/// D694 item 1 (the chair, 11:33): is this seat's native door OPEN, i.e. a native letter whose token file reads and parses? The
/// same two checks `native_first` makes before it opens the pipe; `read_token` is called only for a native door. PURE.
pub fn door_open(letter: Option<&str>, read_token: impl FnOnce() -> Option<String>) -> bool {
    is_native_door(letter) && read_token().is_some_and(|file| parse_token_file(&file).is_ok())
}

/// D694 item 1: does a ring skip the wait for the seat's turn to end? Only through an open native door, which never touches the
/// composer and is read at the seat's next tool boundary, and only while the composer reads EMPTY: his draft, or a composer
/// that cannot be read, holds a ring exactly as before (D074, and unknown waits). PURE.
pub fn skips_turn_wait(door_open: bool, composer_empty: bool) -> bool {
    door_open && composer_empty
}

/// The token file for a pane: `<data>/inbox-token/<pane>.json`. None for a pane id that is not a plain id, so a name can never
/// climb out of the folder.
pub fn token_path(data: &Path, pane: &str) -> Option<PathBuf> {
    // The ready stamp's rule for a pane id that keys a file name (`dev/shell/lib/ready.js`), and no dot: nothing but a plain id.
    let plain = !pane.is_empty() && pane.len() <= 128 && pane.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_');
    plain.then(|| data.join(TOKEN_DIR).join(format!("{pane}.json")))
}

/// A native door's token file, or None for every other seat: the spawn names it to the seat (`TOKEN_ENV`) and clears it first.
pub fn door_token_path(letter: Option<&str>, data: &Path, pane: &str) -> Option<PathBuf> {
    if is_native_door(letter) {
        token_path(data, pane)
    } else {
        None
    }
}

/// Does a child's exit take the token file with it? `held` is the pid the pane map holds for the pane now (None: no session in
/// the map; Some(None): a session with no pid). Yes, unless the map already holds a DIFFERENT child: a respawned pane's new child
/// has written its own file, and an old child's late exit must not delete it.
pub fn forget_on_exit(held: Option<Option<u32>>, exiting: Option<u32>) -> bool {
    match held {
        None => true,
        Some(pid) => pid == exiting,
    }
}

/// A seat's inbox: its pipe and its token. The token is private, and Debug prints its length only.
pub struct Door {
    pub pipe: String,
    token: String,
}

impl std::fmt::Debug for Door {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "Door {{ pipe: {:?}, token: <{} chars> }}", self.pipe, self.token.chars().count())
    }
}

/// Read a token file. Every error names what is wrong and never the token.
pub fn parse_token_file(text: &str) -> Result<Door, String> {
    // PowerShell prepends a BOM when it writes; JSON.parse and serde both refuse one.
    let v: serde_json::Value = serde_json::from_str(text.trim_start_matches('\u{feff}')).map_err(|e| format!("not JSON ({e})"))?;
    let socket = v.get("socket").and_then(|s| s.as_str()).ok_or("no \"socket\" string")?;
    // L307: the documented, safety-only rule. Claude Code writes `\\.\pipe\LOCAL\cc-msg-<hex>` (2.1.337); the docs fix no name
    // format, so only what keeps the write local and the name sane is checked: the exact local prefix (a `\\server\` pipe would
    // send the token off the machine), no `/`, no control character, no empty, `.` or `..` segment, at most 256 characters
    // (CreateNamedPipe's limit for the whole name).
    let name = socket.strip_prefix(r"\\.\pipe\").ok_or("the socket is not a local named pipe (\\\\.\\pipe\\<name>)")?;
    let bad_segment = name.split('\\').any(|seg| seg.is_empty() || seg == "." || seg == "..");
    if socket.chars().count() > 256 || bad_segment || name.contains('/') || name.chars().any(|c| c.is_control()) {
        return Err(format!("the pipe name is not a safe local name ({} chars)", name.chars().count()));
    }
    let token = v.get("token").and_then(|t| t.as_str()).ok_or("no \"token\" string")?;
    // The token is Claude Code's: non-empty and at most 4,096 characters, and nothing more is asked of it. The error names the
    // length, never the value.
    if token.is_empty() || token.chars().count() > 4096 {
        return Err(format!("the token is not one ({} chars)", token.chars().count()));
    }
    Ok(Door { pipe: socket.to_string(), token: token.to_string() })
}

/// The two lines the seat's pipe is given: the auth line, then one user message, each JSON on its own line. The binary's own
/// recipe (`claude.exe` 2.1.337, `[uds-messaging] Inject messages`, plan §3). Plain carries NO `priority` key; `Now` puts
/// `"priority": "now"` on the user line, where the binary reads it (`e.priority`, default `next`; `claude.exe` 2.1.337, read with
/// `grep -a` around "Routed user message to queue (priority="). The auth line never carries one.
pub fn payload(door: &Door, text: &str, priority: Priority) -> String {
    let auth = serde_json::json!({ "type": "auth", "token": door.token });
    let mut user = serde_json::json!({ "type": "user", "message": { "role": "user", "content": text } });
    if priority == Priority::Now {
        user["priority"] = serde_json::json!("now");
    }
    format!("{auth}\n{user}\n")
}

/// What the native attempt came to.
#[derive(Debug, PartialEq, Eq)]
pub enum Outcome {
    /// Both lines went into the seat's pipe.
    Posted,
    /// Nothing was written: paste, as before. The reason never carries the token.
    Paste(String),
    /// The pipe opened and the write failed partway. NOT pasted (a paste could deliver it twice).
    Broken(String),
}

/// The whole native attempt, with no pipe of its own: `read_token` is called only for a native door, `open` only for a token
/// file that parsed.
pub fn native_first<W: Write>(
    letter: Option<&str>,
    read_token: impl FnOnce() -> Option<String>,
    open: impl FnOnce(&str) -> std::io::Result<W>,
    text: &str,
    priority: Priority,
) -> Outcome {
    if !is_native_door(letter) {
        return Outcome::Paste("not a native door".into());
    }
    if is_command(text) {
        return Outcome::Paste("a slash command is typed into the composer, never posted: the pipe would hand it over as a message".into());
    }
    let Some(file) = read_token() else {
        return Outcome::Paste("no token file".into());
    };
    let door = match parse_token_file(&file) {
        Ok(d) => d,
        Err(e) => return Outcome::Paste(format!("the token file is malformed: {e}")),
    };
    let mut w = match open(&door.pipe) {
        Ok(w) => w,
        Err(e) => return Outcome::Paste(format!("the seat's pipe did not open ({e})")),
    };
    // One write of both lines, then the flush; the pipe closes when `w` drops. An io error names its kind and text, and the
    // payload (the only place the token is) is never in one.
    match w.write_all(payload(&door, text, priority).as_bytes()).and_then(|()| w.flush()) {
        Ok(()) => Outcome::Posted,
        Err(e) => Outcome::Broken(format!("the write into the seat's pipe broke after it opened ({e})")),
    }
}

/// The live opener: a local named pipe, opened for writing (CreateFile on `\\.\pipe\<name>`).
pub fn open_pipe(path: &str) -> std::io::Result<std::fs::File> {
    std::fs::OpenOptions::new().write(true).open(path)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io;

    const TOKEN: &str = "0123456789abcdef0123456789abcdef";
    const PIPE: &str = r"\\.\pipe\cc-msg-0000aaaa";

    fn file(socket: &str, token: &str) -> String {
        serde_json::json!({ "socket": socket, "token": token, "session_id": "s-1", "pane": "p-1" }).to_string()
    }

    /// A writer that keeps what it was given, or fails after `fail_after` bytes.
    struct Sink<'a> {
        got: &'a mut Vec<u8>,
        fail_after: Option<usize>,
    }
    impl Write for Sink<'_> {
        fn write(&mut self, b: &[u8]) -> io::Result<usize> {
            if let Some(n) = self.fail_after {
                if self.got.len() + b.len() > n {
                    let room = n - self.got.len();
                    self.got.extend_from_slice(&b[..room]);
                    return if room == 0 { Err(io::Error::new(io::ErrorKind::BrokenPipe, "the pipe closed")) } else { Ok(room) };
                }
            }
            self.got.extend_from_slice(b);
            Ok(b.len())
        }
        fn flush(&mut self) -> io::Result<()> {
            Ok(())
        }
    }

    fn lines(bytes: &[u8]) -> Vec<serde_json::Value> {
        let s = std::str::from_utf8(bytes).expect("utf-8");
        assert!(s.ends_with('\n'), "each line ends in a newline: {s:?}");
        s.lines().map(|l| serde_json::from_str(l).expect("each line is one JSON value")).collect()
    }

    /// ONE DOOR: B, and nothing else, not even B's neighbours in name.
    #[test]
    fn only_pane_b_is_a_native_door() {
        assert!(is_native_door(Some("B")), "B is the one door switched");
        for other in ["A", "C", "E", "O", "P", "b", "B2", "BB", " B", ""] {
            assert!(!is_native_door(Some(other)), "{other:?} went native");
        }
        assert!(!is_native_door(None), "a pane with no letter went native");
        assert_eq!(NATIVE_DOORS.len(), 1, "one door, until the peer framing is ruled on");
    }

    /// A native door with a good token file: both lines into the pipe, and the caller is told Posted.
    #[test]
    fn a_door_with_a_token_file_is_posted_natively() {
        let mut got = Vec::new();
        let mut opened = None;
        let out = native_first(Some("B"), || Some(file(PIPE, TOKEN)), |p| {
            opened = Some(p.to_string());
            Ok(Sink { got: &mut got, fail_after: None })
        }, "[chair:MAIN] the order", Priority::Plain);
        assert_eq!(out, Outcome::Posted);
        assert_eq!(opened.as_deref(), Some(PIPE), "the seat's own pipe, from its token file");
        let l = lines(&got);
        assert_eq!(l.len(), 2, "the auth line and one message");
        assert_eq!(l[0], serde_json::json!({ "type": "auth", "token": TOKEN }));
        assert_eq!(l[1]["type"], "user");
        assert_eq!(l[1]["message"]["role"], "user");
        assert_eq!(l[1]["message"]["content"], "[chair:MAIN] the order");
    }

    /// PLAIN (§10.2): no `priority` key on either line, whatever the text says, and the text arrives whole (newlines, quotes,
    /// backslashes, non-ASCII), escaped into one JSON line, never split into a second message. (D694 amended, 11:08: this row's
    /// name said "never carries a priority" when Plain was the only kind; it now pins the Plain payload, and `Now` has its own
    /// row below. Its checks are unchanged.)
    #[test]
    fn the_plain_payload_never_carries_a_priority_and_keeps_the_text_whole() {
        let door = parse_token_file(&file(PIPE, TOKEN)).expect("a good file");
        for text in ["now", "STOP now\n\"priority\": \"now\"", "line one\nline two\r\n\\path\\x \u{2014} \u{1f3c1}", "{\"type\":\"user\"}"] {
            let p = payload(&door, text, Priority::Plain);
            let l = lines(p.as_bytes());
            assert_eq!(l.len(), 2, "two lines exactly, for {text:?}");
            for v in &l {
                assert!(v.get("priority").is_none(), "a priority on the line: {v}");
                assert!(v.get("message").and_then(|m| m.get("priority")).is_none(), "a priority on the message: {v}");
            }
            assert_eq!(l[1]["message"]["content"], text, "the text was changed");
        }
    }

    /// THE FALLBACK: a native door with no token file is pasted into, and nothing is opened.
    #[test]
    fn a_door_with_no_token_file_is_pasted() {
        let out = native_first::<Vec<u8>>(Some("B"), || None, |_| panic!("a pipe was opened with no token file"), "x", Priority::Plain);
        assert!(matches!(out, Outcome::Paste(ref r) if r.contains("no token file")), "{out:?}");
    }

    /// ONE DOOR, AT THE FILE: every other seat is pasted into, and its token file is never read.
    #[test]
    fn a_seat_that_is_not_a_door_is_pasted_and_its_token_file_is_never_read() {
        for letter in [Some("A"), Some("C"), Some("E"), None] {
            let out = native_first::<Vec<u8>>(letter, || panic!("{letter:?}'s token file was read"), |_| panic!("opened"), "x", Priority::Plain);
            assert!(matches!(out, Outcome::Paste(_)), "{letter:?}: {out:?}");
        }
    }

    /// A MALFORMED FILE IS PASTED, AND NO ERROR CARRIES THE TOKEN. A remote pipe (`\\server\pipe\x`) is malformed: the token
    /// would leave the machine.
    // AMENDED, by name (the rule changed: L307, the documented safety-only rule): `file(PIPE, "short")` and the token holding a
    // newline left this list, and the 300-character token became 4,097. The token's 16..=256 printable window was our guess, not
    // Claude Code's; the rule now asks only that a token be non-empty and at most 4,096 characters.
    #[test]
    fn a_malformed_token_file_is_pasted_and_no_reason_carries_the_token() {
        let long = "t".repeat(4097);
        let bad = [
            "not json".to_string(),
            "[]".to_string(),
            serde_json::json!({ "token": TOKEN }).to_string(),
            serde_json::json!({ "socket": PIPE }).to_string(),
            file(r"C:\Users\x\inbox", TOKEN),
            file(r"\\server\pipe\cc-msg-1", TOKEN),
            file(r"\\.\pipe\", TOKEN),
            file(r"\\.\pipe\a\..\b", TOKEN),
            file(PIPE, ""),
            file(PIPE, &long),
            serde_json::json!({ "socket": PIPE, "token": 32 }).to_string(),
        ];
        for f in &bad {
            let out = native_first::<Vec<u8>>(Some("B"), || Some(f.clone()), |_| panic!("opened on a bad file: {f}"), "x", Priority::Plain);
            let Outcome::Paste(reason) = out else { panic!("{f}: not pasted") };
            assert!(!reason.contains(TOKEN) && !reason.contains(&long) && !reason.contains("0123456789abcdef"), "the reason carries the token: {reason}");
            assert!(parse_token_file(f).is_err(), "parsed: {f}");
        }
        assert!(parse_token_file(&format!("\u{feff}{}", file(PIPE, TOKEN))).is_ok(), "a BOM (PowerShell's) is not a malformed file");
    }

    /// THE DOCUMENTED, SAFETY-ONLY RULE (L307; research/native_door_review_2026-12-06.md §2): Claude Code 2.1.337 writes the
    /// socket as `\\.\pipe\LOCAL\cc-msg-<hex>`, which the old character set refused, so the door never posted on L. What is kept
    /// is what keeps the write local and the name sane: the exact `\\.\pipe\` prefix, no `/`, no control character, no empty,
    /// `.` or `..` segment, at most 256 characters (CreateNamedPipe's limit); a token non-empty and at most 4,096 characters.
    #[test]
    fn the_pipe_and_token_rule_is_the_documented_safety_rule_only() {
        for (socket, token) in [
            (r"\\.\pipe\LOCAL\cc-msg-1a2b3c4d", TOKEN),
            (PIPE, "short"),
            (r"\\.\pipe\x", "t"),
            (r"\\.\pipe\name with space\and+more", TOKEN),
        ] {
            assert!(parse_token_file(&file(socket, token)).is_ok(), "refused a documented form: {socket}");
        }
        let at_cap = format!(r"\\.\pipe\{}", "n".repeat(256 - r"\\.\pipe\".len()));
        assert!(parse_token_file(&file(&at_cap, TOKEN)).is_ok(), "256 characters is within the limit");
        assert!(parse_token_file(&file(PIPE, &"t".repeat(4096))).is_ok(), "a 4,096-character token is within the limit");
        let over_cap = format!("{at_cap}n");
        for socket in [
            r"\\.\pipe\LOCAL\\x", r"\\.\pipe\LOCAL\", r"\\.\pipe\.\x", r"\\.\pipe\..", r"\\.\pipe\a/b", "\\\\.\\pipe\\a\u{7}b",
            "\\\\.\\pipe\\a\nb", r"\\server\pipe\x", r"\\.\PIPE\x", over_cap.as_str(),
        ] {
            assert!(parse_token_file(&file(socket, TOKEN)).is_err(), "accepted: {socket:?}");
        }
        assert!(parse_token_file(&file(PIPE, "")).is_err(), "an empty token");
        assert!(parse_token_file(&file(PIPE, &"t".repeat(4097))).is_err(), "a token over 4,096 characters");
    }

    /// A PIPE THAT WILL NOT OPEN IS PASTED: nothing was written, so the paste cannot double it.
    #[test]
    fn a_pipe_that_will_not_open_is_pasted() {
        let out = native_first::<Vec<u8>>(Some("B"), || Some(file(PIPE, TOKEN)), |_| Err(io::Error::new(io::ErrorKind::NotFound, "no pipe")), "x", Priority::Plain);
        let Outcome::Paste(reason) = out else { panic!("not pasted") };
        assert!(reason.contains("did not open") && !reason.contains(TOKEN), "{reason}");
    }

    /// A WRITE THAT BREAKS AFTER THE OPEN IS AN ERROR, NEVER A PASTE: part of it may be in the seat.
    #[test]
    fn a_write_that_breaks_after_the_open_is_an_error_never_a_paste() {
        for cut in [0usize, 10, 60] {
            let mut got = Vec::new();
            let out = native_first(Some("B"), || Some(file(PIPE, TOKEN)), |_| Ok(Sink { got: &mut got, fail_after: Some(cut) }), "the order", Priority::Plain);
            let Outcome::Broken(e) = out else { panic!("cut at {cut}: {out:?}") };
            assert!(!e.contains(TOKEN), "the error carries the token: {e}");
        }
    }

    /// THE TOKEN AT REST: in the data folder, one file per pane, and no pane id can name a path outside it.
    #[test]
    fn the_token_file_is_in_the_data_folder_and_a_pane_id_cannot_leave_it() {
        let data = Path::new(r"C:\Consonance\data");
        assert_eq!(token_path(data, "c88002b1-74d8"), Some(data.join(TOKEN_DIR).join("c88002b1-74d8.json")));
        for bad in ["", "..", "../x", r"a\b", "a/b", "a.b", "a b", "c:x", &"p".repeat(129)] {
            assert_eq!(token_path(data, bad), None, "{bad:?} made a path");
        }
    }

    /// Only a native door's spawn is given a token file to write; every other seat's is None, so no other seat writes one.
    #[test]
    fn only_a_native_doors_spawn_is_given_a_token_file() {
        let data = Path::new(r"C:\Consonance\data");
        assert_eq!(door_token_path(Some("B"), data, "a1b2"), Some(data.join(TOKEN_DIR).join("a1b2.json")));
        for other in [Some("A"), Some("C"), Some("O"), None] {
            assert_eq!(door_token_path(other, data, "a1b2"), None, "{other:?} was given a token file");
        }
        assert_eq!(door_token_path(Some("B"), data, "../a1b2"), None, "a pane id that is not plain");
    }

    /// THE TOKEN GOES WITH ITS CHILD: deleted when the exiting child is the map's, or the map holds no session; kept when the
    /// map already holds a newer child (a respawn's late exit).
    #[test]
    fn a_childs_exit_takes_its_token_unless_a_newer_child_holds_the_pane() {
        assert!(forget_on_exit(Some(Some(41)), Some(41)), "the map's own child exited");
        assert!(forget_on_exit(None, Some(41)), "the pane was already taken out of the map (a kill, the Leave)");
        assert!(forget_on_exit(None, None));
        assert!(!forget_on_exit(Some(Some(77)), Some(41)), "an old child's late exit deleted the new child's token");
        assert!(!forget_on_exit(Some(Some(77)), None), "an exit with no pid deleted a live child's token");
        assert!(forget_on_exit(Some(None), None));
    }

    /// A Debug of a door, the one place a struct holding the token could be printed, shows its length only.
    #[test]
    fn a_door_never_prints_its_token() {
        let door = parse_token_file(&file(PIPE, TOKEN)).expect("a good file");
        let shown = format!("{door:?}");
        // The pipe is shown Debug-escaped (its backslashes doubled), so its NAME is looked for, not the raw path.
        assert!(!shown.contains(TOKEN) && shown.contains("32 chars") && shown.contains("cc-msg-0000aaaa"), "{shown}");
    }

    /// AMENDED, by name: was `now_is_only_for_a_stop_or_hold_right_after_its_esc` (his ruling 1, 11:08). The rule changed: his answer
    /// is "plain priority only, and no denial in his name" (loop/handoff_lighthouse_2026-12-05-L.md:34), ruled for L307. `now` denied a
    /// pending prompt in his name in stage 2, so `priority_for` is Plain for every write, a STOP after its Esc included. The Esc
    /// stays the stop.
    #[test]
    fn priority_is_always_plain_by_his_answer() {
        assert_eq!(priority_for(true, true), Priority::Plain, "a STOP after its Esc is plain too");
        assert_eq!(priority_for(true, false), Priority::Plain, "a STOP that sent no Esc (idle, or his draft seen: D074)");
        assert_eq!(priority_for(false, true), Priority::Plain, "an ordinary ring is never `now`, even after an Esc");
        assert_eq!(priority_for(false, false), Priority::Plain, "an ordinary ring");
    }

    /// A `now` payload puts `"priority": "now"` on the USER line, where the binary reads it, and on nothing else; the text is
    /// whole and the auth line is unchanged.
    #[test]
    fn a_now_payload_carries_now_on_the_user_line_only() {
        let door = parse_token_file(&file(PIPE, TOKEN)).expect("a good file");
        let text = "[chair:MAIN] STOP: do not push\n[sent x]";
        let l = lines(payload(&door, text, Priority::Now).as_bytes());
        assert_eq!(l.len(), 2, "two lines exactly");
        assert_eq!(l[0], serde_json::json!({ "type": "auth", "token": TOKEN }), "the auth line changed");
        assert_eq!(l[1]["priority"], "now", "no `now` on the user line: {}", l[1]);
        assert!(l[1]["message"].get("priority").is_none(), "the priority is inside the message: {}", l[1]);
        assert_eq!(l[1]["message"]["content"], text, "the text was changed");
    }

    /// `native_first` posts at the priority it is given; a non-door is pasted whatever the priority.
    #[test]
    fn native_first_posts_at_the_priority_it_is_given() {
        for (priority, want) in [(Priority::Now, Some("now")), (Priority::Plain, None)] {
            let mut got = Vec::new();
            let out = native_first(Some("B"), || Some(file(PIPE, TOKEN)), |_| Ok(Sink { got: &mut got, fail_after: None }), "[chair:MAIN] STOP", priority);
            assert_eq!(out, Outcome::Posted);
            assert_eq!(lines(&got)[1].get("priority").and_then(|p| p.as_str()), want, "{priority:?}");
        }
        let out = native_first::<Vec<u8>>(Some("A"), || panic!("A's token file was read"), |_| panic!("opened"), "[chair:MAIN] STOP", Priority::Now);
        assert!(matches!(out, Outcome::Paste(_)), "a `now` STOP to a seat that is not a door went native: {out:?}");
    }

    /// THE ESC MARK: taken once, only for its own pane, and only while fresh, so one Esc lends `now` to one write and no
    /// later, unrelated STOP inherits it.
    #[test]
    fn a_door_is_open_only_for_a_native_letter_whose_token_file_parses() {
        assert!(door_open(Some("B"), || Some(file(PIPE, TOKEN))), "B with a good token file is not open");
        assert!(!door_open(Some("B"), || None), "B with no token file is open");
        assert!(!door_open(Some("B"), || Some(String::new())), "B with an empty token file is open");
        assert!(!door_open(Some("B"), || Some(file(r"\\server\pipe\x", TOKEN))), "a remote pipe opens the door");
        // AMENDED, by name (L307, the documented rule; the packet named this row): a 5-character token was "not one" by our guessed
        // 16..=256 window, and is a token now. An empty token is the token that is not one.
        assert!(!door_open(Some("B"), || Some(file(PIPE, ""))), "a token that is not one opens the door");
        let mut read = false;
        assert!(!door_open(Some("A"), || { read = true; Some(file(PIPE, TOKEN)) }), "A is open");
        assert!(!read, "a seat that is not a native door had its token file read");
        assert!(!door_open(None, || Some(file(PIPE, TOKEN))), "a pane with no letter is open");
    }

    /// D694 ITEM 1: the turn-end wait is skipped only through an open door with an empty composer; his draft or an unreadable
    /// composer (`composer_empty` false) holds the ring as before, open door or not.
    #[test]
    fn the_turn_wait_is_skipped_only_for_an_open_door_and_an_empty_composer() {
        assert!(skips_turn_wait(true, true), "an open door with an empty composer still waits for the turn to end");
        assert!(!skips_turn_wait(true, false), "a ring skipped the wait over his draft or an unreadable composer");
        assert!(!skips_turn_wait(false, true), "a closed door (a paste) skipped the wait");
        assert!(!skips_turn_wait(false, false));
    }

    #[test]
    fn an_esc_mark_is_taken_once_for_its_own_pane_while_fresh() {
        let marks = EscMarks::new();
        let t0 = Instant::now();
        assert!(!marks.take("p-1", t0), "a mark with no Esc");
        marks.note("p-1", t0);
        assert!(!marks.take("p-2", t0), "another pane took p-1's Esc");
        assert!(marks.take("p-1", t0 + Duration::from_secs(3)), "the write straight after the Esc did not see it");
        assert!(!marks.take("p-1", t0 + Duration::from_secs(3)), "one Esc lent `now` to a second write");
        marks.note("p-1", t0);
        assert!(!marks.take("p-1", t0 + ESC_FRESH + Duration::from_millis(1)), "a stale Esc lent `now`");
        assert!(!marks.take("p-1", t0 + Duration::from_secs(1)), "a stale mark was kept after it was looked at");
        marks.note("p-1", t0);
        marks.note("p-1", t0 + Duration::from_secs(5));
        assert!(marks.take("p-1", t0 + Duration::from_secs(12)), "a second Esc did not refresh the mark");
    }

    /// A SLASH COMMAND IS TYPED, NEVER POSTED: to a native door it is pasted, and its token file is never read. A ring that
    /// only quotes a command on a later line is a message and is posted.
    #[test]
    fn a_slash_command_to_a_door_is_pasted_and_its_token_file_is_never_read() {
        for cmd in ["/compact", " /compact", "/clear"] {
            let out = native_first::<Vec<u8>>(Some("B"), || panic!("the token file was read for {cmd:?}"), |_| panic!("opened"), cmd, Priority::Plain);
            assert!(matches!(out, Outcome::Paste(ref r) if r.contains("slash command")), "{cmd:?}: {out:?}");
        }
        let mut got = Vec::new();
        let quoted = "[chair:MAIN] the cut is next\n/compact runs after it";
        let out = native_first(Some("B"), || Some(file(PIPE, TOKEN)), |_| Ok(Sink { got: &mut got, fail_after: None }), quoted, Priority::Plain);
        assert_eq!(out, Outcome::Posted, "a ring quoting a command on a later line was not posted");
    }

    /// A command is a leading slash, after leading whitespace, and nothing else.
    #[test]
    fn a_command_is_a_leading_slash_only() {
        for yes in ["/compact", "/clear", "  /compact", "\n/compact"] {
            assert!(is_command(yes), "{yes:?} was not a command");
        }
        for no in ["", "compact", "[chair:MAIN] /compact", "a/b", "x\n/compact"] {
            assert!(!is_command(no), "{no:?} was a command");
        }
    }

    /// THE FALLBACK'S BOARD ROW names the seat, the reason, and that it was pasted.
    #[test]
    fn the_fallback_row_names_the_seat_the_reason_and_the_paste() {
        let row = pasted_row("abcd1234", "no token file");
        assert!(row.starts_with("NATIVE NOT SENT -> abcd1234: "), "{row:?}");
        assert!(row.contains("no token file"), "the reason is missing: {row:?}");
        assert!(row.ends_with("; pasted instead"), "{row:?}");
    }

    /// THE LIVE OPENER, AGAINST A REAL NAMED PIPE: a node pipe server stands in for the seat's inbox and hands back the bytes it
    /// read. This is the Windows path the pure rows cannot reach (CreateFile on `\\.\pipe\…`, write, close).
    #[cfg(windows)]
    #[test]
    fn the_live_opener_writes_both_lines_into_a_real_named_pipe() {
        use std::io::{BufRead, BufReader};
        use std::process::{Command, Stdio};
        use std::sync::mpsc;
        use std::time::Duration;
        let name = format!(r"\\.\pipe\d694-native-door-test-{}-{}", std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos());
        let server = "const net=require('net');const b=[];const s=net.createServer(c=>{c.on('data',d=>b.push(d));c.on('end',()=>{process.stdout.write(Buffer.concat(b).toString('hex')+'\\n');s.close();});});s.listen(process.argv[1],()=>process.stdout.write('listening\\n'));";
        // The server is killed on every path, a failed assert included: on the red run a server left waiting for a connection
        // kept cargo's output pipe open (it inherits the handle) and the run hung until it was stopped by hand.
        struct Server(std::process::Child);
        impl Drop for Server {
            fn drop(&mut self) {
                let _ = self.0.kill();
                let _ = self.0.wait();
            }
        }
        let mut child = Server(Command::new("node").args(["-e", server, &name]).stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::null()).spawn().expect("node, to stand in for the seat's pipe"));
        let (tx, rx) = mpsc::channel();
        let out = child.0.stdout.take().unwrap();
        std::thread::spawn(move || {
            for l in BufReader::new(out).lines().map_while(Result::ok) {
                let _ = tx.send(l);
            }
        });
        assert_eq!(rx.recv_timeout(Duration::from_secs(20)).expect("the pipe server started"), "listening");
        let text = "[librarian] a ring\nwith a second line";
        let out = native_first(Some("B"), || Some(file(&name, TOKEN)), open_pipe, text, Priority::Plain);
        assert_eq!(out, Outcome::Posted);
        let hex = rx.recv_timeout(Duration::from_secs(20)).expect("the server's read");
        drop(child);
        let bytes: Vec<u8> = (0..hex.len()).step_by(2).map(|i| u8::from_str_radix(&hex[i..i + 2], 16).unwrap()).collect();
        let door = parse_token_file(&file(&name, TOKEN)).unwrap();
        assert_eq!(bytes, payload(&door, text, Priority::Plain).into_bytes(), "the pipe got exactly the two lines");
        let none = native_first(Some("B"), || Some(file(&name, TOKEN)), open_pipe, text, Priority::Plain);
        assert!(matches!(none, Outcome::Paste(ref r) if r.contains("did not open")), "a closed pipe is pasted, not an error: {none:?}");
    }
}
