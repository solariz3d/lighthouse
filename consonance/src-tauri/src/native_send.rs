//! native_send.rs (B): the native branch of the one write into a pane. Claude Code gives every session an inbox socket and a
//! per-session token; a process holding both can post a user message into that session, which reads it at its next tool boundary
//! when busy and starts a turn with it when idle. It never touches the composer. This file holds the pure half: which seat goes
//! native, the inbox its own SessionStart hook wrote, the two lines posted, and the order of try-native-then-paste. main.rs holds the
//! one call site, inside `inject_to_pane`, so every gate in front of that function stays in front of this one too.
//!
//! WHICH SEAT. One letter, the config key `native_delivery` in ~/.consonance.json (a string, e.g. "P"), absent by default: then
//! nothing here runs and every seat is pasted as before. One seat on purpose: the native message reaches the seat framed as another
//! Claude session's request, not the user's, and that seat is watched for how it takes orders before a second is switched. The key is
//! read at each delivery, so a change takes effect without a restart.
//!
//! THE PRIORITY IS THE CALLER'S. `post` takes a `Priority` and writes it on the line (`Plain` writes no field). Which one a room
//! message may use is a ruling, not a constant here: a plain message is read at the next tool boundary; a `now` message also denies an
//! open permission prompt, and the seat records that denial as the user's. A STOP keeps the Esc path in front of the write
//! (`gate_or_queue`), whatever the priority.
//!
//! THE FALLBACK. Anything that stops the native post (no inbox file, an unreadable one, the socket refusing or gone) pastes instead,
//! and the caller writes one row saying so. A slash command is always pasted: posted natively it would arrive as text, not a command.
//!
//! THE TOKEN is a credential. It is read from the file, put on the wire, and never formatted into a row, an error or a log.

use std::io::Write;

/// The config key: the one seat letter delivered natively.
pub const KEY: &str = "native_delivery";

/// A seat's inbox as its SessionStart hook wrote it: `{ "socket": "<pipe path>", "token": "<per-session token>" }`.
#[derive(Clone, PartialEq, Eq)]
pub struct Inbox {
    pub socket: String,
    pub token: String,
}

// Never print the token, even under {:?}.
impl std::fmt::Debug for Inbox {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "Inbox {{ socket: {:?}, token: <{} chars> }}", self.socket, self.token.len())
    }
}

/// Where one message goes.
#[derive(Debug, PartialEq, Eq)]
pub enum Route {
    /// Not the configured seat, or a slash command: paste, and no row.
    Paste,
    /// The configured seat with a readable inbox.
    Native(Inbox),
    /// The configured seat, but the native post cannot be tried: paste, and the row says why.
    Fallback(String),
}

/// The letter the key names, upper-cased, or None (absent, empty, not a string, or a config that is not JSON).
pub fn seat_letter(raw_config: Option<&str>) -> Option<String> {
    let v: serde_json::Value = serde_json::from_str(raw_config?).ok()?;
    let s = v.get(KEY)?.as_str()?.trim();
    if s.is_empty() {
        None
    } else {
        Some(s.to_ascii_uppercase())
    }
}

/// Reads the hook's file. Claude Code may name the socket `uds:<path>`; the prefix is dropped.
pub fn parse_inbox(raw: &str) -> Result<Inbox, String> {
    let v: serde_json::Value = serde_json::from_str(raw).map_err(|_| "its inbox file is not JSON".to_string())?;
    let field = |k: &str| v.get(k).and_then(|x| x.as_str()).map(str::trim).filter(|s| !s.is_empty()).map(str::to_string);
    let socket = field("socket").ok_or("its inbox file names no socket")?;
    let token = field("token").ok_or("its inbox file holds no token")?;
    let socket = socket.strip_prefix("uds:").unwrap_or(&socket).to_string();
    Ok(Inbox { socket, token })
}

/// The decision for one message. `inbox` is read only for the configured seat.
pub fn route(
    config_letter: Option<&str>,
    pane_letter: Option<&str>,
    text: &str,
    inbox: impl FnOnce() -> Result<String, String>,
) -> Route {
    let (Some(want), Some(have)) = (config_letter, pane_letter) else { return Route::Paste };
    if !want.eq_ignore_ascii_case(have) || text.trim_start().starts_with('/') {
        return Route::Paste;
    }
    match inbox().and_then(|raw| parse_inbox(&raw)) {
        Ok(ib) => Route::Native(ib),
        Err(why) => Route::Fallback(why),
    }
}

/// The queue priority a posted message carries. `Plain` writes no field.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Priority {
    Plain,
    Next,
    Now,
    Later,
}

impl Priority {
    /// The line's `priority` value, or None for a plain message.
    pub fn field(self) -> Option<&'static str> {
        match self {
            Priority::Plain => None,
            Priority::Next => Some("next"),
            Priority::Now => Some("now"),
            Priority::Later => Some("later"),
        }
    }
}

/// The two lines posted: the auth line, then one user message with the caller's priority.
pub fn frame(token: &str, text: &str, priority: Priority) -> String {
    let auth = serde_json::json!({ "type": "auth", "token": token });
    let mut user = serde_json::json!({ "type": "user", "message": { "role": "user", "content": text } });
    if let Some(p) = priority.field() {
        user["priority"] = serde_json::Value::from(p);
    }
    format!("{auth}\n{user}\n")
}

/// Posts one message into the seat's inbox socket (a named pipe on Windows). The error names the OS's reason, never the token.
pub fn post(inbox: &Inbox, text: &str, priority: Priority) -> Result<(), String> {
    let mut pipe = std::fs::OpenOptions::new()
        .write(true)
        .open(&inbox.socket)
        .map_err(|e| format!("its inbox socket could not be opened ({e})"))?;
    pipe.write_all(frame(&inbox.token, text, priority).as_bytes()).map_err(|e| format!("the post could not be written ({e})"))?;
    pipe.flush().map_err(|e| format!("the post could not be flushed ({e})"))
}

/// How the one write went when it went natively, or the paste's own result.
pub enum Wrote<T> {
    Native,
    Pasted(T),
}

/// The order: native for the routed seat; on any failure the paste, with one row. `post` and `paste` are the caller's, so the
/// real socket write stays at the call site inside `inject_to_pane`.
pub fn deliver<T>(
    route: Route,
    short: &str,
    post: &mut dyn FnMut(&Inbox) -> Result<(), String>,
    paste: &mut dyn FnMut() -> T,
    row: &mut dyn FnMut(String),
) -> Wrote<T> {
    let why = match route {
        Route::Paste => return Wrote::Pasted(paste()),
        Route::Fallback(why) => why,
        Route::Native(ib) => match post(&ib) {
            Ok(()) => return Wrote::Native,
            Err(why) => why,
        },
    };
    row(fallback_row(short, &why));
    Wrote::Pasted(paste())
}

/// The board row for a native delivery that fell back to paste.
pub fn fallback_row(short: &str, why: &str) -> String {
    format!("NATIVE NOT SENT -> {short}: {why}; pasted instead")
}

#[cfg(test)]
mod tests {
    use super::*;

    const CFG_P: &str = r#"{ "native_delivery": "P" }"#;
    const INBOX: &str = r#"{ "socket": "uds:\\\\.\\pipe\\cc-msg-x", "token": "t0k3n-abcdef" }"#;

    #[test]
    fn the_key_names_one_letter_and_its_absence_names_none() {
        assert_eq!(seat_letter(Some(CFG_P)).as_deref(), Some("P"));
        assert_eq!(seat_letter(Some(r#"{ "native_delivery": " p " }"#)).as_deref(), Some("P"));
        for raw in [None, Some("{}"), Some(r#"{ "native_delivery": "" }"#), Some(r#"{ "native_delivery": ["P"] }"#), Some("not json")] {
            assert_eq!(seat_letter(raw), None, "{raw:?}");
        }
    }

    #[test]
    fn the_config_seat_takes_the_native_path() {
        let r = route(Some("P"), Some("P"), "[chair:MAIN] an order", || Ok(INBOX.to_string()));
        assert_eq!(r, Route::Native(Inbox { socket: r"\\.\pipe\cc-msg-x".to_string(), token: "t0k3n-abcdef".to_string() }));
    }

    #[test]
    fn any_other_seat_takes_paste_and_its_inbox_is_never_read() {
        for (cfg, pane) in [(Some("P"), Some("A")), (None, Some("P")), (Some("P"), None)] {
            let r = route(cfg, pane, "[chair:MAIN] an order", || panic!("the inbox of a seat not configured was read"));
            assert_eq!(r, Route::Paste, "{cfg:?} {pane:?}");
        }
    }

    #[test]
    fn a_slash_command_to_the_config_seat_is_pasted() {
        let r = route(Some("P"), Some("P"), "/compact", || panic!("read"));
        assert_eq!(r, Route::Paste);
    }

    #[test]
    fn the_config_seat_with_no_usable_inbox_falls_back_with_a_reason() {
        let missing = route(Some("P"), Some("P"), "x", || Err("no inbox file from its SessionStart hook".to_string()));
        assert_eq!(missing, Route::Fallback("no inbox file from its SessionStart hook".to_string()));
        let tokenless = route(Some("P"), Some("P"), "x", || Ok(r#"{ "socket": "\\\\.\\pipe\\a" }"#.to_string()));
        assert_eq!(tokenless, Route::Fallback("its inbox file holds no token".to_string()));
    }

    #[test]
    fn the_post_is_an_auth_line_then_one_plain_user_line() {
        let f = frame("tok", "line one\nline \"two\"", Priority::Plain);
        let lines: Vec<serde_json::Value> = f.lines().map(|l| serde_json::from_str(l).unwrap()).collect();
        assert_eq!(lines.len(), 2);
        assert_eq!(lines[0], serde_json::json!({ "type": "auth", "token": "tok" }));
        assert_eq!(lines[1]["type"], "user");
        assert_eq!(lines[1]["message"]["content"], "line one\nline \"two\"");
        assert!(lines[1].get("priority").is_none(), "a plain message carries no priority field");
        assert!(f.ends_with('\n'));
    }

    #[test]
    fn the_priority_is_the_callers_value_on_the_line() {
        for (p, want) in [(Priority::Next, "next"), (Priority::Now, "now"), (Priority::Later, "later")] {
            let f = frame("tok", "x", p);
            let user: serde_json::Value = serde_json::from_str(f.lines().nth(1).unwrap()).unwrap();
            assert_eq!(user["priority"], want, "{p:?}");
            assert_eq!(user["message"]["content"], "x");
        }
    }

    #[test]
    fn a_socket_failure_falls_back_to_paste_with_the_row() {
        let ib = Inbox { socket: r"\\.\pipe\consonance-native-test-nobody-listens-7f3a".to_string(), token: "secret-token-value".to_string() };
        let (mut pasted, mut rows) = (0, Vec::new());
        let out = deliver(Route::Native(ib), "abcd1234", &mut |ib| post(ib, "hello", Priority::Plain), &mut || { pasted += 1; "pasted" }, &mut |r| rows.push(r));
        assert!(matches!(out, Wrote::Pasted("pasted")));
        assert_eq!(pasted, 1, "pasted exactly once");
        assert_eq!(rows.len(), 1, "one row");
        assert!(rows[0].starts_with("NATIVE NOT SENT -> abcd1234: its inbox socket could not be opened"), "{}", rows[0]);
        assert!(rows[0].ends_with("; pasted instead"));
        assert!(!rows[0].contains("secret-token-value"), "the row never carries the token");
    }

    #[test]
    fn a_native_success_does_not_paste_and_writes_no_row() {
        let ib = Inbox { socket: "s".to_string(), token: "t".to_string() };
        let (mut pasted, mut rows, mut posted) = (0, Vec::<String>::new(), 0);
        let out = deliver(Route::Native(ib), "abcd1234", &mut |_| { posted += 1; Ok(()) }, &mut || { pasted += 1; }, &mut |r| rows.push(r));
        assert!(matches!(out, Wrote::Native));
        assert_eq!((posted, pasted, rows.len()), (1, 0, 0));
    }

    #[test]
    fn a_fallback_route_pastes_with_the_row_and_never_posts() {
        let (mut pasted, mut rows) = (0, Vec::new());
        let out = deliver(Route::Fallback("no inbox file".to_string()), "abcd1234", &mut |_| panic!("posted"), &mut || { pasted += 1; }, &mut |r| rows.push(r));
        assert!(matches!(out, Wrote::Pasted(())));
        assert_eq!(pasted, 1);
        assert_eq!(rows, vec!["NATIVE NOT SENT -> abcd1234: no inbox file; pasted instead".to_string()]);
    }

    #[test]
    fn a_plain_seat_pastes_with_no_row() {
        let (mut pasted, mut rows) = (0, Vec::<String>::new());
        let _ = deliver(Route::Paste, "abcd1234", &mut |_| panic!("posted"), &mut || { pasted += 1; }, &mut |r| rows.push(r));
        assert_eq!((pasted, rows.len()), (1, 0));
    }

    /// The real write over a real named pipe: the server reads exactly the two lines.
    #[test]
    fn the_post_reaches_a_listening_pipe_as_the_two_lines() {
        use tokio::io::AsyncReadExt;
        let name = format!(r"\\.\pipe\consonance-native-test-{}", std::process::id());
        let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
        let server = rt.block_on(async { tokio::net::windows::named_pipe::ServerOptions::new().first_pipe_instance(true).create(&name) }).unwrap();
        let ib = Inbox { socket: name.clone(), token: "tok-xyz".to_string() };
        let client = std::thread::spawn(move || post(&ib, "an order", Priority::Next));
        let got = rt.block_on(async move {
            let mut server = server;
            server.connect().await.unwrap();
            let mut buf = Vec::new();
            server.read_to_end(&mut buf).await.unwrap();
            buf
        });
        client.join().unwrap().unwrap();
        assert_eq!(String::from_utf8(got).unwrap(), frame("tok-xyz", "an order", Priority::Next));
    }

    #[test]
    fn the_inbox_debug_form_hides_the_token() {
        let ib = Inbox { socket: "s".to_string(), token: "secret-token-value".to_string() };
        let d = format!("{ib:?}");
        assert!(!d.contains("secret-token-value") && d.contains("18 chars"), "{d}");
    }
}
