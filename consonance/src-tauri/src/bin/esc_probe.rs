// esc_probe (C, D796): WHEN DOES AN Esc PUT THE PROMPT OF THE RUNNING TURN BACK INTO THE INPUT BOX? Scratch seats, never a room seat, built on
// ring_probe (the same launch, terminal-query answers and bytes). One seat a case, `at a time` of them side by side. The box is read off a real
// screen grid (vt100, 34x110) and the turn off the seat's own transcript, never one from the other.
//
// A case is `<start>:<delay ms>:<hook s>[:<then>]`
//   start  fresh  the prompt is the first thing the seat is given (pasted, Enter)
//          line   the prompt is on the start command, as the app's own wake line is
//          warm   a turn has been answered before it
//   delay  from the prompt's own row in the transcript to the Esc; `e<ms>` counts from the Enter instead (a row that is not written yet)
//   hook   a UserPromptSubmit hook that sleeps this many seconds; 0 is none
//   then   enter   (default) 3 s after the Esc, if the prompt is in the box: one lone Enter
//          typed   a letter is typed onto it first, and no Enter: what the box then reads
//          behind  no Esc at all: a second message is written into the running turn
//          queued  a second message is written into the running turn, then the Esc: where both are then
//          wrap    as enter, with one line longer than the box is wide
//          long    as enter, with a prompt of a packet's size (24 lines), which the box draws as [Pasted text ...]
//
// The screen 3 s after the Esc is kept as <scratch folder>/screen-<case>.txt, for the tests that need a real one.
//
// Run: esc_probe <scratch folder> <model> <at a time> <case> [<case> ...]
use portable_pty::{native_pty_system, CommandBuilder, PtySize};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

const PROMPT: &str = "[probe] Think about how a tide mill works, then write four hundred words about it.\nNo tools are needed.\nBegin with the word: mill";
const SECOND: &str = "[probe two] A newer order. Stop the piece about the mill.\nReply with the one word: second";

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

fn rows(transcript: &Path) -> Vec<serde_json::Value> {
    std::fs::read_to_string(transcript).unwrap_or_default().lines().filter_map(|l| serde_json::from_str(l).ok()).collect()
}

fn at(v: &serde_json::Value) -> u64 {
    v.get("timestamp").and_then(|t| t.as_str()).and_then(|t| chrono::DateTime::parse_from_rfc3339(t).ok()).map_or(0, |t| t.timestamp_millis() as u64)
}

fn is(v: &serde_json::Value, kind: &str, holds: &str) -> bool {
    v.get("type").and_then(|t| t.as_str()) == Some(kind) && v.to_string().contains(holds)
}

fn until(limit: Duration, mut f: impl FnMut() -> bool) -> bool {
    let t = Instant::now();
    while t.elapsed() < limit {
        if f() {
            return true;
        }
        std::thread::sleep(Duration::from_millis(40));
    }
    f()
}

fn answer_queries(chunk: &[u8]) -> Vec<u8> {
    let s = String::from_utf8_lossy(chunk);
    let mut out = Vec::new();
    for (q, a) in [
        ("\x1b[6n", "\x1b[1;1R"),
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

type Pen = Arc<Mutex<Box<dyn Write + Send>>>;

fn key(w: &Pen, bytes: &[u8]) {
    let mut w = w.lock().unwrap();
    let _ = w.write_all(bytes);
    let _ = w.flush();
}

fn paste(w: &Pen, text: &str) {
    key(w, format!("\x1b[200~{text}\x1b[201~").as_bytes());
    std::thread::sleep(Duration::from_millis(250));
    key(w, b"\r");
}

/// The rows from the last `❯` to the rule under it.
fn boxed(grid: &Arc<Mutex<vt100::Parser>>) -> String {
    let p = grid.lock().unwrap();
    let (_, cols) = p.screen().size();
    let all: Vec<String> = p.screen().rows(0, cols).collect();
    let Some(i) = all.iter().rposition(|l| l.trim_start().starts_with('\u{276f}')) else { return "(no box)".into() };
    let rest = &all[i..];
    let end = rest.iter().position(|l| !l.trim().is_empty() && l.trim().chars().all(|c| c == '\u{2500}')).unwrap_or(rest.len());
    rest[..end].iter().map(|l| l.trim()).collect::<Vec<_>>().join(" / ")
}

fn run(dir: &Path, model: &str, case: &str, n: u64) -> String {
    let part: Vec<&str> = case.split(':').collect();
    let (start, delay, hook, then) = (part[0], part[1], part[2].parse::<u64>().unwrap(), part.get(3).copied().unwrap_or("enter"));
    let (from_enter, delay) = delay.strip_prefix('e').map_or((false, delay), |d| (true, d));
    let delay = Duration::from_millis(delay.parse().unwrap());
    let home = PathBuf::from(std::env::var("USERPROFILE").expect("USERPROFILE"));
    let sid = format!("c0c0c0c0-0000-4000-8000-{:012x}", (now_ms() + n) & 0xffff_ffff_ffff);
    let encoded: String = dir.to_string_lossy().chars().map(|c| if c.is_ascii_alphanumeric() { c } else { '-' }).collect();
    let transcript = home.join(".claude").join("projects").join(encoded).join(format!("{sid}.jsonl"));
    let pair = native_pty_system().openpty(PtySize { rows: 34, cols: 110, pixel_width: 0, pixel_height: 0 }).expect("openpty");
    let mut cmd = CommandBuilder::new(home.join(".local").join("bin").join("claude.exe"));
    cmd.cwd(dir);
    cmd.args(["--model", model, "--session-id", &sid, "--dangerously-skip-permissions"]);
    if hook > 0 {
        let file = dir.join(format!("hook-{hook}.json"));
        let text = serde_json::json!({ "hooks": { "UserPromptSubmit": [{ "hooks": [{ "type": "command", "command": format!("sleep {hook}") }] }] } });
        std::fs::write(&file, text.to_string()).unwrap();
        cmd.args(["--settings", &file.to_string_lossy()]);
    }
    if start == "line" {
        cmd.arg(PROMPT);
    }
    cmd.env("TERM", "xterm-256color");
    cmd.env("FORCE_COLOR", "1");
    for (k, _) in std::env::vars() {
        // CONSONANCE_*: with the pane id of the seat that runs the probe, the scratch seat's hooks write THAT seat's ready stamp
        if k == "CLAUDECODE" || k.starts_with("CLAUDE_CODE_") || k.starts_with("CONSONANCE_") {
            cmd.env_remove(&k);
        }
    }
    let mut child = pair.slave.spawn_command(cmd).expect("spawn claude.exe");
    drop(pair.slave);
    let mut reader = pair.master.try_clone_reader().expect("reader");
    let pen: Pen = Arc::new(Mutex::new(pair.master.take_writer().expect("writer")));
    let grid = Arc::new(Mutex::new(vt100::Parser::new(34, 110, 0)));
    let (g, answering) = (grid.clone(), pen.clone());
    std::thread::spawn(move || {
        let mut tmp = [0u8; 8192];
        while let Ok(n) = reader.read(&mut tmp) {
            if n == 0 {
                break;
            }
            let reply = answer_queries(&tmp[..n]);
            if !reply.is_empty() {
                key(&answering, &reply);
            }
            g.lock().unwrap().process(&tmp[..n]);
        }
    });
    let screen = || grid.lock().unwrap().screen().contents();
    let mut finish = |said: String| {
        let _ = child.kill();
        let _ = child.wait();
        format!("{case:<22} {said}")
    };
    if !until(Duration::from_secs(45), || screen().contains('\u{276f}')) {
        return finish(format!("NO SEAT: {}", screen()));
    }
    if screen().to_lowercase().contains("trust this folder") {
        std::thread::sleep(Duration::from_millis(1500)); // drawn before it listens
        key(&pen, b"\x1b[B");
        std::thread::sleep(Duration::from_millis(400));
        key(&pen, b"\r");
    }
    std::thread::sleep(Duration::from_millis(if start == "line" { 0 } else { 3000 }));
    if start == "warm" {
        paste(&pen, "Reply with the one word: ready");
        if !until(Duration::from_secs(90), || rows(&transcript).iter().any(|v| is(v, "assistant", "eady"))) {
            return finish("NO WARM-UP".into());
        }
        std::thread::sleep(Duration::from_millis(4000));
    }
    let long = format!("{PROMPT}{}", "\nA line that makes the message as long as a real packet is, so that the box folds it up.".repeat(21));
    let wide = format!("{PROMPT}\n[sent by nobody] {}and that is all of it.", "a line that is wider than the box, so that it goes round; ".repeat(5));
    let prompt = match then { "long" => long.as_str(), "wrap" => wide.as_str(), _ => PROMPT };
    let count = |needle: &str| rows(&transcript).iter().filter(|v| is(v, "user", needle)).count();
    if start != "line" {
        paste(&pen, prompt);
    }
    let entered = now_ms();
    if !from_enter && !until(Duration::from_secs(25), || count("tide mill") > 0) {
        return finish(format!("NO ROW: {}", screen()));
    }
    std::thread::sleep(delay);
    let wrote = |before: u64| rows(&transcript).iter().any(|v| is(v, "assistant", "") && at(v) > entered.saturating_sub(60_000) && at(v) <= before && !v.to_string().contains("eady\""));
    let stopped = now_ms();
    let before = format!("row written {}, answer begun {}", count("tide mill") > 0, wrote(stopped));
    if then == "behind" {
        paste(&pen, SECOND);
        let took = until(Duration::from_secs(120), || rows(&transcript).iter().any(|v| is(v, "assistant", "\"second")));
        let whole = rows(&transcript).iter().any(|v| is(v, "assistant", "mill"));
        return finish(format!("{before} | no Esc, second message answered {took} after {} ms, the first was answered too {whole}", now_ms() - stopped));
    }
    if then == "queued" {
        paste(&pen, SECOND);
        std::thread::sleep(Duration::from_millis(700));
    }
    let stopped = now_ms();
    key(&pen, b"\x1b");
    let mut first = None;
    until(Duration::from_secs(3), || {
        let b = boxed(&grid);
        if first.is_none() && (b.contains("tide mill") || b.contains("[Pasted text")) {
            first = Some(now_ms() - stopped);
        }
        false
    });
    let cut = rows(&transcript).iter().any(|v| is(v, "user", "interrupted by user"));
    let held = boxed(&grid);
    let shown: Vec<String> = { let p = grid.lock().unwrap(); p.screen().rows(0, 110).collect() };
    let _ = std::fs::write(dir.join(format!("screen-{}.txt", case.replace(':', "-"))), shown.join("\n"));
    let mut said = format!("{before} | Esc {} ms after the Enter | back in the box {} | interrupted row {cut} | box: {held}", stopped - entered, first.map_or("NO".into(), |m| format!("YES after {m} ms")));
    if first.is_some() && then == "typed" {
        key(&pen, b"x");
        std::thread::sleep(Duration::from_millis(500));
        said += &format!(" | with a letter: {}", boxed(&grid));
    } else if then == "queued" {
        std::thread::sleep(Duration::from_secs(12));
        said += &format!(" | 12 s later: second answered {}, box: {}", rows(&transcript).iter().any(|v| is(v, "assistant", "\"second")), boxed(&grid));
    } else if first.is_some() {
        let had = count("tide mill");
        key(&pen, b"\r");
        let again = until(Duration::from_secs(20), || count("tide mill") > had);
        let answered = until(Duration::from_secs(60), || rows(&transcript).iter().any(|v| is(v, "assistant", "ill") && at(v) > stopped));
        said += &format!(" | one Enter: new row {again}, answered {answered}");
    }
    finish(said)
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.len() < 4 {
        eprintln!("usage: esc_probe <scratch folder> <model> <at a time> <case> [<case> ...]   (cases: see the head of this file)");
        std::process::exit(2);
    }
    std::fs::create_dir_all(&args[0]).expect("scratch folder");
    let dir = std::fs::canonicalize(&args[0]).expect("canonical scratch folder");
    let dir = PathBuf::from(dir.to_string_lossy().trim_start_matches(r"\\?\"));
    let work = Arc::new(Mutex::new(args[3..].iter().cloned().enumerate().rev().collect::<Vec<_>>()));
    let hands: Vec<_> = (0..args[2].parse::<usize>().expect("a number"))
        .map(|_| {
            let (work, dir, model) = (work.clone(), dir.clone(), args[1].clone());
            std::thread::spawn(move || loop {
                let Some((n, case)) = work.lock().unwrap().pop() else { return };
                println!("{}", run(&dir, &model, &case, n as u64));
            })
        })
        .collect();
    for h in hands {
        let _ = h.join();
    }
}
