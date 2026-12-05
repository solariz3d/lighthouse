// interrupt_probe (A, L295 piece 1, exo_memory/loop/packet_room_interrupt_busy_pane_2026-12-05.md): WHAT DOES A BUSY CLAUDE CODE SEAT DO
// WITH (i) TEXT WRITTEN MID-TURN AND (ii) Esc THEN TEXT, and (iii) Esc while a hand-typed draft sits in the composer. A scratch seat, never a
// room seat, built on ring_probe (the same launch, the same terminal-query answers, deliver()'s bytes). Each condition starts a turn that runs
// three tool calls (Bash `sleep 8`, one after another), so a tool boundary exists, and every transcript row after the condition starts is
// printed (type, time, the first characters), so what happened is read from the transcript, never from the screen alone.
//
// Run: cargo run --bin interrupt_probe -- <scratch folder> [model]      (model default: haiku; the seat is launched with
// --dangerously-skip-permissions, as the app launches a builder pane, so Bash runs without a prompt)
use portable_pty::{native_pty_system, CommandBuilder, PtySize};
use std::io::{Read, Write};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

fn strip_ansi(s: &str) -> String {
    let mut out = String::new();
    let mut chars = s.chars().peekable();
    while let Some(c) = chars.next() {
        if c == '\x1b' {
            while let Some(&n) = chars.peek() {
                chars.next();
                if n.is_ascii_alphabetic() || n == '\u{7}' { break; }
            }
        } else if c != '\r' {
            out.push(c);
        }
    }
    out
}

fn now_ms() -> u64 { SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0) }

fn rows_after(transcript: &PathBuf, after_ms: u64) -> Vec<serde_json::Value> {
    std::fs::read_to_string(transcript)
        .unwrap_or_default()
        .lines()
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| {
            v.get("timestamp").and_then(|t| t.as_str()).and_then(|t| chrono::DateTime::parse_from_rfc3339(t).ok())
                .map(|t| t.timestamp_millis() as u64 >= after_ms).unwrap_or(false)
        })
        .collect()
}

fn wait_for(limit: Duration, mut f: impl FnMut() -> bool) -> bool {
    let t = Instant::now();
    while t.elapsed() < limit { if f() { return true; } std::thread::sleep(Duration::from_millis(1000)); }
    f()
}

/// What xterm.js answers to the queries a TUI (and ConPTY itself) sends: the replies for every query found in `chunk`.
fn answer_queries(chunk: &[u8]) -> Vec<u8> {
    let s = String::from_utf8_lossy(chunk);
    let mut out = Vec::new();
    for (q, a) in [
        ("\x1b[6n", "\x1b[1;1R"), // cursor position: ConPTY asks this at start and waits for it
        ("\x1b[c", "\x1b[?1;2c"),
        ("\x1b[0c", "\x1b[?1;2c"),
        ("\x1b[>c", "\x1b[>0;276;0c"),
        ("\x1b[>0c", "\x1b[>0;276;0c"),
        ("\x1b]10;?", "\x1b]10;rgb:ffff/ffff/ffff\x1b\\"),
        ("\x1b]11;?", "\x1b]11;rgb:0000/0000/0000\x1b\\"),
        ("\x1b[?2026$p", "\x1b[?2026;2$y"),
    ] {
        for _ in s.matches(q) {
            out.extend_from_slice(a.as_bytes());
        }
    }
    out
}

/// main.rs `deliver`'s bytes: a bracketed paste, then a lone "\r" as a SEPARATE write after submit_delay_ms(payload) (main.rs).
fn deliver_like(w: &mut dyn Write, text: &str) {
    let payload = format!("\x1b[200~{text}\x1b[201~");
    let _ = w.write_all(payload.as_bytes());
    let _ = w.flush();
    std::thread::sleep(Duration::from_millis((120 + payload.len() as u64 / 32).min(900)));
    let _ = w.write_all(b"\r");
    let _ = w.flush();
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let Some(dir) = args.get(1).map(PathBuf::from) else {
        eprintln!("usage: interrupt_probe <scratch folder> [model]");
        std::process::exit(2);
    };
    let model = args.get(2).cloned().unwrap_or_else(|| "haiku".to_string());
    let home = PathBuf::from(std::env::var("USERPROFILE").expect("USERPROFILE"));
    let claude = home.join(".local").join("bin").join("claude.exe");
    std::fs::create_dir_all(&dir).expect("scratch folder");
    let dir = std::fs::canonicalize(&dir).expect("canonical scratch folder");
    let dir_s = dir.to_string_lossy().trim_start_matches(r"\\?\").to_string();
    let sid = format!("c0c0c0c0-0000-4000-8000-{:012x}", now_ms() & 0xffff_ffff_ffff);
    let encoded: String = dir_s.chars().map(|c| if c.is_ascii_alphanumeric() { c } else { '-' }).collect();
    let transcript = home.join(".claude").join("projects").join(encoded).join(format!("{sid}.jsonl"));
    println!("interrupt_probe: claude {} in {dir_s}, model {model}, session {sid}", claude.display());

    let pair = native_pty_system().openpty(PtySize { rows: 34, cols: 110, pixel_width: 0, pixel_height: 0 }).expect("openpty");
    let mut cmd = CommandBuilder::new(&claude);
    cmd.cwd(&dir_s);
    // A new folder asks whether it is trusted; that is accepted below, only when the screen shows it.
    cmd.args(["--model", model.as_str(), "--session-id", sid.as_str()]);
    // The flag the app gives a builder pane (ring_probe's "app" mode, L218 R0: the user settings carry skipDangerousModePermissionPrompt,
    // so its warning is not drawn). Each condition's turn runs Bash, which must not stop at a permission prompt.
    cmd.arg("--dangerously-skip-permissions");
    cmd.env("TERM", "xterm-256color");
    cmd.env("FORCE_COLOR", "1");
    // L218 R0: run from inside a seat, the probe inherits that seat's markers, and the child then writes NO transcript ("Transcript
    // saving is off — inherited CLAUDE_CODE_CHILD_SESSION marker", seen 2026-11-21). The app is started by him, not by a seat, so
    // its panes carry none of these: they are taken off here so the scratch seat starts as an app pane does.
    for (k, _) in std::env::vars() {
        if k == "CLAUDECODE" || k.starts_with("CLAUDE_CODE_") {
            cmd.env_remove(&k);
        }
    }
    let mut child = pair.slave.spawn_command(cmd).expect("spawn claude.exe");
    drop(pair.slave);
    let mut reader = pair.master.try_clone_reader().expect("reader");
    let writer = Arc::new(Mutex::new(pair.master.take_writer().expect("writer")));
    let buf = Arc::new(Mutex::new(Vec::<u8>::new()));
    let buf2 = buf.clone();
    let answering = writer.clone();
    std::thread::spawn(move || {
        let mut tmp = [0u8; 8192];
        while let Ok(n) = reader.read(&mut tmp) {
            if n == 0 { break; }
            let reply = answer_queries(&tmp[..n]);
            if !reply.is_empty() {
                let mut w = answering.lock().unwrap();
                let _ = w.write_all(&reply);
                let _ = w.flush();
            }
            buf2.lock().unwrap().extend_from_slice(&tmp[..n]);
        }
    });
    let screen = |b: &Arc<Mutex<Vec<u8>>>| {
        let s = strip_ansi(&String::from_utf8_lossy(&b.lock().unwrap()));
        let s: String = s.chars().filter(|c| *c == '\n' || !c.is_control()).collect();
        s.chars().rev().take(1500).collect::<Vec<_>>().into_iter().rev().collect::<String>()
    };
    let end = |child: &mut Box<dyn portable_pty::Child + Send + Sync>, code: i32| -> ! {
        let _ = child.kill();
        let _ = std::io::stdout().flush();
        std::process::exit(code)
    };

    // Startup: wait for the composer's mark, not a fixed time. 2.1.330 draws an "Updated: N features" notice first, and a write
    // sent at a fixed 8 s landed before the composer existed (the probe's third run: no transcript at all).
    let ready = wait_for(Duration::from_secs(45), || screen(&buf).contains('❯'));
    println!("composer {}", if ready { "drawn" } else { "NOT drawn within 45 s" });
    std::thread::sleep(Duration::from_millis(1500));
    if screen(&buf).to_lowercase().contains("trust") {
        println!("the folder-trust question is on screen (2.1.330 draws \"No, exit\" first): Down, then Enter, for \"Yes, I trust this folder\"");
        {
            let mut w = writer.lock().unwrap();
            let _ = w.write_all(b"\x1b[B");
            let _ = w.flush();
            std::thread::sleep(Duration::from_millis(400));
            let _ = w.write_all(b"\r");
            let _ = w.flush();
        }
        std::thread::sleep(Duration::from_millis(6000));
    }
    let user_has = |needle: &str, after: u64| rows_after(&transcript, after).iter().any(|v| v.get("type").and_then(|t| t.as_str()) == Some("user") && v.to_string().contains(needle));
    let said = |word: &str, after: u64| rows_after(&transcript, after).iter().any(|v| v.get("type").and_then(|t| t.as_str()) == Some("assistant") && v.to_string().to_lowercase().contains(word));
    let enter = |w: &Arc<Mutex<Box<dyn Write + Send>>>| { let mut w = w.lock().unwrap(); let _ = w.write_all(b"\r"); let _ = w.flush(); };

    let sent = now_ms();
    deliver_like(&mut **writer.lock().unwrap(), "Reply with the one word: ready");
    let ok = wait_for(Duration::from_secs(90), || said("ready", sent));
    println!("warm-up turn: {}", if ok { "answered" } else { "NO ANSWER" });
    if !ok { println!("--- screen ---
{}", screen(&buf)); end(&mut child, 1); }
    std::thread::sleep(Duration::from_millis(3000));

    let long = "Use the Bash tool three times, one call after another (not in parallel): run `sleep 8 && echo one`, then `sleep 8 && echo two`, then `sleep 8 && echo three`. After the third, reply with the one word: finished";
    let dump = |label: &str, from: u64| {
        println!("--- transcript rows for {label} (from {from}) ---");
        for v in rows_after(&transcript, from) {
            let ty = v.get("type").and_then(|t| t.as_str()).unwrap_or("?");
            let ts = v.get("timestamp").and_then(|t| t.as_str()).unwrap_or("?");
            let op = v.get("operation").and_then(|t| t.as_str()).unwrap_or("");
            let body = v.get("message").map(|m| m.to_string()).or_else(|| v.get("content").map(|c| c.to_string())).unwrap_or_default();
            let body: String = body.chars().take(170).collect();
            println!("{ts} {ty} {op} {body}");
        }
    };
    let esc = |w: &Arc<Mutex<Box<dyn Write + Send>>>| { let mut w = w.lock().unwrap(); let _ = w.write_all(b""); let _ = w.flush(); };
    let bash_ran = |word: &str, after: u64| rows_after(&transcript, after).iter().any(|v| v.get("type").and_then(|t| t.as_str()) == Some("user") && v.to_string().contains("tool_result") && v.to_string().contains(word));

    let mut verdicts = Vec::new();
    // (i) text written mid-turn, between the first and second tool call
    {
        let t0 = now_ms();
        deliver_like(&mut **writer.lock().unwrap(), long);
        let first = wait_for(Duration::from_secs(60), || bash_ran("one", t0));
        let rs = now_ms();
        deliver_like(&mut **writer.lock().unwrap(), "[chair:MAIN] probe i, written mid-turn. Reply with the one word: india");
        let landed = wait_for(Duration::from_secs(90), || user_has("probe i, written", rs));
        let landed_ms = now_ms() - rs;
        let answered = wait_for(Duration::from_secs(120), || said("india", rs));
        let third = bash_ran("three", t0);
        let v = format!("(i) mid-turn text: first tool done before it: {first}; its user row landed: {landed} after {} ms; answered: {answered}; the third tool call still ran: {third}", landed_ms);
        println!("{v}"); verdicts.push(v);
        std::thread::sleep(Duration::from_millis(4000));
        dump("(i)", t0);
    }
    // (ii) Esc, then the text, mid-turn
    {
        let t0 = now_ms();
        deliver_like(&mut **writer.lock().unwrap(), long);
        let first = wait_for(Duration::from_secs(60), || bash_ran("one", t0));
        std::thread::sleep(Duration::from_millis(2000)); // inside the second sleep
        let rs = now_ms();
        esc(&writer);
        std::thread::sleep(Duration::from_millis(600));
        deliver_like(&mut **writer.lock().unwrap(), "[chair:MAIN] STOP probe ii, after Esc. First say in one line what you were doing and where it stopped, then reply with the one word: juliet");
        let landed = wait_for(Duration::from_secs(90), || user_has("STOP probe ii", rs));
        let landed_ms = now_ms() - rs;
        let answered = wait_for(Duration::from_secs(120), || said("juliet", rs));
        let third = bash_ran("three", t0);
        let v = format!("(ii) Esc then text: first tool done before it: {first}; its user row landed: {landed} after {} ms; answered: {answered}; the third tool call still ran: {third}", landed_ms);
        println!("{v}"); verdicts.push(v);
        std::thread::sleep(Duration::from_millis(4000));
        dump("(ii)", t0);
    }
    // (iii) Esc while a hand-typed draft sits in the composer, mid-turn; then Enter alone, to see what the draft became
    {
        let t0 = now_ms();
        deliver_like(&mut **writer.lock().unwrap(), long);
        let first = wait_for(Duration::from_secs(60), || bash_ran("one", t0));
        { let mut w = writer.lock().unwrap(); let _ = w.write_all(b"his draft kilo"); let _ = w.flush(); }
        std::thread::sleep(Duration::from_millis(1500));
        let before = screen(&buf).contains("his draft kilo");
        let rs = now_ms();
        esc(&writer);
        std::thread::sleep(Duration::from_millis(2500));
        let after_screen = screen(&buf);
        let tail: String = after_screen.chars().rev().take(600).collect::<Vec<_>>().into_iter().rev().collect();
        let still_drawn = tail.contains("his draft kilo");
        enter(&writer);
        let submitted = wait_for(Duration::from_secs(60), || user_has("his draft kilo", rs));
        let v = format!("(iii) Esc over a draft: first tool done: {first}; draft drawn before Esc: {before}; draft still drawn 2.5 s after Esc: {still_drawn}; Enter then submitted the draft: {submitted}");
        println!("{v}"); verdicts.push(v);
        println!("--- screen tail after the Esc ---
{tail}");
        std::thread::sleep(Duration::from_millis(6000));
        dump("(iii)", t0);
    }
    println!("RESULT
{}
--- last screen ---
{}", verdicts.join("
"), screen(&buf));
    end(&mut child, 0);
}
