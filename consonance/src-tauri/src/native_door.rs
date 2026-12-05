//! native_door — the room's native write into ONE seat's own inbox pipe, in place of the paste (D694, pane B).
//!
//! ## What this is
//!
//! Stage 3 of `exo_memory/loop/plan_room_native_delivery_2026-12-05.md` (§7 item 3): "the switch of the final write only:
//! `deliver` posts to the pipe, with the paste kept as the fallback when a seat has no token file. One seat first." Everything
//! that decides (the address table, the ring gates, the owed hand-back, the inbox and its hold, STOP/HOLD) stays where it is: this
//! module is reached only from `inject_to_pane`, behind the one door (`gate_or_queue`), so it changes HOW a message is written,
//! never WHETHER.
//!
//! ## The rules, each a row below
//!
//! - **One door.** `NATIVE_DOORS` holds the one letter switched (B, the seat that built it). Every other seat is pasted into
//!   exactly as before, and its token file is never even read.
//! - **Plain priority, never `now`.** §10.2: over an open permission prompt a `now` message denied the pending tool, recorded as
//!   the USER's refusal ("The user doesn't want to take this action right now"), 3 ms after the post, twice. The payload carries
//!   no `priority` key at all; a plain message waited for the prompt and was read at the next tool boundary.
//! - **The paste is the fallback** when the seat has no token file, the file is unreadable or malformed, or the pipe will not
//!   open. Nothing has been written in any of those cases, so a paste cannot double the message.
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
//! and questioned as a peer's. That is his ruling 2, and why this is one door and not landed until it is in.
use std::io::Write;
use std::path::{Path, PathBuf};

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
    let name = socket.strip_prefix(r"\\.\pipe\").ok_or("the socket is not a local named pipe (\\\\.\\pipe\\<name>)")?;
    if name.is_empty() || name.len() > 200 || !name.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_' || b == b'.') || name.contains("..") {
        return Err(format!("the pipe name is not a plain name ({} chars)", name.chars().count()));
    }
    let token = v.get("token").and_then(|t| t.as_str()).ok_or("no \"token\" string")?;
    // The live token is 32 characters (plan §6: "only its length, 32, was logged"); anything outside 16..=256 printable ASCII
    // characters is not one. The error names the length, never the value.
    if !(16..=256).contains(&token.len()) || !token.bytes().all(|b| b.is_ascii_graphic()) {
        return Err(format!("the token is not one ({} chars, or not printable ASCII)", token.chars().count()));
    }
    Ok(Door { pipe: socket.to_string(), token: token.to_string() })
}

/// The two lines the seat's pipe is given: the auth line, then one user message, each JSON on its own line. The binary's own
/// recipe (`claude.exe` 2.1.337, `[uds-messaging] Inject messages`, plan §3). NO `priority` key: plain, never `now` (§10.2).
pub fn payload(door: &Door, text: &str) -> String {
    let auth = serde_json::json!({ "type": "auth", "token": door.token });
    let user = serde_json::json!({ "type": "user", "message": { "role": "user", "content": text } });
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
) -> Outcome {
    if !is_native_door(letter) {
        return Outcome::Paste("not a native door".into());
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
    match w.write_all(payload(&door, text).as_bytes()).and_then(|()| w.flush()) {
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
        }, "[chair:MAIN] the order");
        assert_eq!(out, Outcome::Posted);
        assert_eq!(opened.as_deref(), Some(PIPE), "the seat's own pipe, from its token file");
        let l = lines(&got);
        assert_eq!(l.len(), 2, "the auth line and one message");
        assert_eq!(l[0], serde_json::json!({ "type": "auth", "token": TOKEN }));
        assert_eq!(l[1]["type"], "user");
        assert_eq!(l[1]["message"]["role"], "user");
        assert_eq!(l[1]["message"]["content"], "[chair:MAIN] the order");
    }

    /// PLAIN, NEVER `now` (§10.2): no `priority` key on either line, whatever the text says, and the text arrives whole
    /// (newlines, quotes, backslashes, non-ASCII), escaped into one JSON line, never split into a second message.
    #[test]
    fn the_payload_never_carries_a_priority_and_keeps_the_text_whole() {
        let door = parse_token_file(&file(PIPE, TOKEN)).expect("a good file");
        for text in ["now", "STOP now\n\"priority\": \"now\"", "line one\nline two\r\n\\path\\x \u{2014} \u{1f3c1}", "{\"type\":\"user\"}"] {
            let p = payload(&door, text);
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
        let out = native_first::<Vec<u8>>(Some("B"), || None, |_| panic!("a pipe was opened with no token file"), "x");
        assert!(matches!(out, Outcome::Paste(ref r) if r.contains("no token file")), "{out:?}");
    }

    /// ONE DOOR, AT THE FILE: every other seat is pasted into, and its token file is never read.
    #[test]
    fn a_seat_that_is_not_a_door_is_pasted_and_its_token_file_is_never_read() {
        for letter in [Some("A"), Some("C"), Some("E"), None] {
            let out = native_first::<Vec<u8>>(letter, || panic!("{letter:?}'s token file was read"), |_| panic!("opened"), "x");
            assert!(matches!(out, Outcome::Paste(_)), "{letter:?}: {out:?}");
        }
    }

    /// A MALFORMED FILE IS PASTED, AND NO ERROR CARRIES THE TOKEN. A remote pipe (`\\server\pipe\x`) is malformed: the token
    /// would leave the machine.
    #[test]
    fn a_malformed_token_file_is_pasted_and_no_reason_carries_the_token() {
        let long = "t".repeat(300);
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
            file(PIPE, "short"),
            file(PIPE, "0123456789abcdef\n0123456789abcdef"),
            file(PIPE, &long),
            serde_json::json!({ "socket": PIPE, "token": 32 }).to_string(),
        ];
        for f in &bad {
            let out = native_first::<Vec<u8>>(Some("B"), || Some(f.clone()), |_| panic!("opened on a bad file: {f}"), "x");
            let Outcome::Paste(reason) = out else { panic!("{f}: not pasted") };
            assert!(!reason.contains(TOKEN) && !reason.contains(&long) && !reason.contains("0123456789abcdef"), "the reason carries the token: {reason}");
            assert!(parse_token_file(f).is_err(), "parsed: {f}");
        }
        assert!(parse_token_file(&format!("\u{feff}{}", file(PIPE, TOKEN))).is_ok(), "a BOM (PowerShell's) is not a malformed file");
    }

    /// A PIPE THAT WILL NOT OPEN IS PASTED: nothing was written, so the paste cannot double it.
    #[test]
    fn a_pipe_that_will_not_open_is_pasted() {
        let out = native_first::<Vec<u8>>(Some("B"), || Some(file(PIPE, TOKEN)), |_| Err(io::Error::new(io::ErrorKind::NotFound, "no pipe")), "x");
        let Outcome::Paste(reason) = out else { panic!("not pasted") };
        assert!(reason.contains("did not open") && !reason.contains(TOKEN), "{reason}");
    }

    /// A WRITE THAT BREAKS AFTER THE OPEN IS AN ERROR, NEVER A PASTE: part of it may be in the seat.
    #[test]
    fn a_write_that_breaks_after_the_open_is_an_error_never_a_paste() {
        for cut in [0usize, 10, 60] {
            let mut got = Vec::new();
            let out = native_first(Some("B"), || Some(file(PIPE, TOKEN)), |_| Ok(Sink { got: &mut got, fail_after: Some(cut) }), "the order");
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
        let out = native_first(Some("B"), || Some(file(&name, TOKEN)), open_pipe, text);
        assert_eq!(out, Outcome::Posted);
        let hex = rx.recv_timeout(Duration::from_secs(20)).expect("the server's read");
        drop(child);
        let bytes: Vec<u8> = (0..hex.len()).step_by(2).map(|i| u8::from_str_radix(&hex[i..i + 2], 16).unwrap()).collect();
        let door = parse_token_file(&file(&name, TOKEN)).unwrap();
        assert_eq!(bytes, payload(&door, text).into_bytes(), "the pipe got exactly the two lines");
        let none = native_first(Some("B"), || Some(file(&name, TOKEN)), open_pipe, text);
        assert!(matches!(none, Outcome::Paste(ref r) if r.contains("did not open")), "a closed pipe is pasted, not an error: {none:?}");
    }
}
