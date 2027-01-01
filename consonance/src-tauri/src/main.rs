#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::os::windows::process::CommandExt;
use std::process::{Command, Stdio};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

// Windows: spawn child processes with no console window (CREATE_NO_WINDOW)
const NO_WINDOW: u32 = 0x0800_0000;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet, VecDeque};
use std::io::{Read, Seek, SeekFrom, Write};
use std::sync::atomic::{AtomicBool, AtomicU16, AtomicU64, AtomicU8, AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use portable_pty::{native_pty_system, CommandBuilder, MasterPty, PtySize};
use tauri::{AppHandle, Emitter, Manager, State};
use uuid::Uuid;

mod mcp;
mod trailer;  // the NEXT-trailer check behind chair_inject / call_chair / call_librarian (B, D068-D069)
mod gate;
mod tether;
mod capture;
mod cochlea;   // audio as relationships: ratios, not frequencies. Pure maths, no unsafe.
mod listen;
mod capture_audio;
mod cochlea_service;  // threads, the ledger, and the refusal to run near an anti-cheat  // WASAPI process loopback: the untestable half, isolated on purpose    // choosing what to listen to: per-process, so a call is never delivered
mod graph_gates;  // L370 piece 3: the edge gates, a fixed compiled list behind run_gate (E)
mod graph_register;  // L370 piece 1: the graph file's strict schema and its registration behind register_graph (E)
mod lap_holders;  // whose turn it is when MORE THAN ONE lap is open — the guard's pure half (A, L040)
mod seat_alias;  // what a person TYPES -> what PaneNames INDEXES; the 58 measured 'Main' failures (E, L040)
mod nowplaying;  // what is actually playing, from Windows' own media session — so the title is read, not inferred
mod harvest_guard;  // the capture watcher's recovery + liveness policy; one mutex, one policy (E, L043)
mod sync_launch;  // pull-verify-then-start, and the retire rule for a second machine (C, L052)
mod pane_exit;  // a pane's claude process ending by itself: shown, recorded, a fixed seat reopened ONCE (A, D143)
mod closing;  // what keeps a stuck part of the app from holding the close: limits, the deadline, the question's words
mod close_small;  // "Compact warm seats" (was "Close for the night"): the click's check, the ask, the compaction read from the transcript (B, L212)
mod graph;  // L370 piece 2: hand_on, the pane verb whose destination is the registered graph, not the address table (O)
mod fresh_start;  // L368 piece 2: the fresh-start marker, read at a spawn before the resume decision; a builder's hand-back writes it (O)
mod cut_at_handback;  // a listed builder pane cut at its hand-back, or before its dispatch when cold and large; the key is empty by default (B, L218)
mod priority;  // High class and no EcoQoS for this process and its WebView2 children, set at startup and kept (A, D338)
mod native_door;  // ONE seat's rings posted into its own inbox pipe instead of pasted, the paste kept as the fallback (B, D694)
mod premise;  // L370 piece 5: a ring's or hand-back's `premise_disputed:` line, routed to MAIN as its own counted back-edge (C)
mod home;  // what the Home view shows: the baton and each builder's objective, read only
mod waiting;  // the waiting messages on disk, and how a transcript shows that one was read
#[cfg(test)] mod test_scratch;  // test folders that remove themselves on drop (A, D299)

// ── the app's own source, as the tests read it ──
//
// This crate root's code is in main.rs and the files split out of it by job, each pulled in below with `include!`: one
// namespace, one set of `use` lines (those above), so a moved item reads and compiles exactly as it did here. Hundreds of
// tests read that source as TEXT, to find a function, a string or a count. One that still read main.rs alone would pass by
// finding nothing once the code it looks for had moved, so every such reader asks here.

/// The files, in the order the readers join their code (`read_app_src`): the files split out, then main.rs LAST. `fn main()` was
/// the end of the one file, and a reader that slices from it to the end still gets main and the tests that follow it, not six
/// files of other code. `tools/app-src.js` holds the same list for the JS readers, and its test holds the two lists and the
/// `include!` lines equal.
#[cfg(test)]
const APP_FILES: &[&str] = &["base.rs", "intake.rs", "record.rs", "warm.rs", "seats.rs", "delivery.rs", "main.rs"];

/// The line in a split-out file that its tests are below. The code is above it, in the order it stood in main.rs; the test modules
/// below it, in theirs.
#[cfg(test)]
const TESTS_BELOW: &str = "// ---- tests: everything below this line is the tests of this file's code. A reader of the app's source joins it after all the code. ----";

/// The app's own source read from disk, joined CODE FIRST, TESTS LAST: each split-out file's code in the order of `APP_FILES`,
/// then main.rs whole, then each split-out file's tests.
///
/// WHY NOT FILE AFTER FILE. A test that searches the source for `fn name(` takes the first match, and the test's own text holds
/// that string. In the one file every definition stood before the tests that quote it. Joined file after file, a test in one
/// file would come before the code of the next, find itself, and pass or fail on its own text. With all code before all moved
/// tests, a test can live in the file of the code it tests and still find any function of any file first.
#[cfg(test)]
fn read_app_src() -> std::io::Result<String> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
    let cut = format!("\n{TESTS_BELOW}\n");
    let (mut code, mut tests) = (String::new(), String::new());
    for f in APP_FILES {
        let mut text = fs::read_to_string(dir.join(f))?;
        if !text.ends_with('\n') {
            text.push('\n');
        }
        match text.split_once(&cut) {
            Some((above, below)) if *f != "main.rs" => {
                code.push_str(above);
                code.push('\n');
                tests.push_str(below);
            }
            _ => code.push_str(&text),
        }
    }
    Ok(code + &tests)
}

/// `read_app_src`, read once: for the readers that used to take the file at compile time.
#[cfg(test)]
fn app_src() -> &'static str {
    static SRC: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    SRC.get_or_init(|| read_app_src().expect("read the app's own source"))
}

/// A source file by the path a test names it with: `src/main.rs` is the app's own source, all of it (`read_app_src`); any
/// other path is that one file.
#[cfg(test)]
fn read_src(file: &str) -> std::io::Result<String> {
    if file == "src/main.rs" {
        read_app_src()
    } else {
        fs::read_to_string(file)
    }
}

/// The app's files as paths from the crate folder (`src/<name>`), for a test that walks them one by one and names the file
/// a finding is in.
#[cfg(test)]
fn app_paths() -> &'static [String] {
    static PATHS: std::sync::OnceLock<Vec<String>> = std::sync::OnceLock::new();
    PATHS.get_or_init(|| APP_FILES.iter().map(|f| format!("src/{f}")).collect())
}

// ── the files this crate root's code is split into, in the order `APP_FILES` joins them ──
include!("base.rs");
include!("intake.rs");
include!("record.rs");
include!("warm.rs");
include!("seats.rs");
include!("delivery.rs");

#[cfg(test)]
mod app_src_tests {
    /// Code first, tests last, and every line of every file once: the two things every reader of the source leans on.
    #[test]
    fn the_join_puts_a_split_out_files_tests_after_all_the_code_and_loses_no_line() {
        let joined = crate::read_app_src().expect("read the app's source");
        let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
        let cut = format!("\n{}\n", crate::TESTS_BELOW);
        let main_at = joined.find("\nfn main() {").expect("fn main is in the joined text");
        let mut lines = 0usize;
        for f in crate::APP_FILES {
            let text = std::fs::read_to_string(dir.join(f)).expect("read a listed file");
            if *f == "main.rs" {
                lines += text.lines().count();
                continue;
            }
            lines += text.lines().filter(|l| *l != crate::TESTS_BELOW).count();
            match text.split_once(&cut) {
                Some((above, below)) => {
                    assert!(!above.contains("\n#[cfg(test)]\nmod "), "{f}: a test module is above its tests line, so it is joined as code");
                    let first = below.lines().find(|l| l.starts_with("mod ")).unwrap_or_else(|| panic!("{f}: a tests line with no test module below it"));
                    let at = joined.find(&format!("\n{first}\n")).unwrap_or_else(|| panic!("{f}: `{first}` is not in the joined text"));
                    assert!(at > main_at, "{f}: `{first}` is joined before main.rs's code, where it can be found ahead of the code a test looks for");
                }
                None => assert!(!text.contains("\n#[cfg(test)]\nmod "), "{f}: test modules and no tests line, so they are joined as code"),
            }
        }
        assert_eq!(joined.lines().count(), lines, "the joined text is not the files' own lines, each once");
    }
}

/* ---------------------------------------------------------------------------------------- *
 * THE COCHLEA — listening to one application, as ratios rather than as a spectrum.
 *
 * Optional and off. Nothing is captured until a source is picked, and the only option that can
 * hear a voice call is flagged as such and offered last. Per-process loopback means choosing
 * Spotify does not filter Discord out — Discord's audio is never delivered.
 * ---------------------------------------------------------------------------------------- */

/// What is running that could be listened to, plus whether an anti-cheat currently forbids it.
#[tauri::command]
fn audio_sources() -> serde_json::Value {
    let mut sys = sysinfo::System::new();
    sys.refresh_processes();
    serde_json::json!({
        "sources": listen::sources(&sys),
        "blocked_by": listen::anticheat_present(&sys),
    })
}

#[tauri::command]
fn audio_status(svc: State<cochlea_service::Service>) -> serde_json::Value {
    let g = harvest_guard::recover(svc.0.lock());
    serde_json::json!({ "listening": g.stop.is_some(), "source": g.source })
}

#[tauri::command]
fn audio_start(
    app: AppHandle,
    svc: State<cochlea_service::Service>,
    pid: u32,
    label: String,
) -> Result<String, String> {
    {
        // Idempotent rather than stacking: a second start would open a second tap on the same
        // tree and every event would arrive twice, which reads as the music being frantic.
        let g = harvest_guard::recover(svc.0.lock());
        if g.stop.is_some() { return Err("already listening — stop first".into()); }
    }
    let app_ev = app.clone();
    let app_fr = app.clone();
    let dir = data_dir();
    let dir_ev = dir.clone();
    let dir_fr = dir.clone();
    // The frame latch: last-write-wins into shared state, and a push to the tab. Deliberately
    // NOT written to disk — the spectrum is the living thing that evaporates, the way hearing
    // does. Only what survived it (onsets, tension, resolution) reaches the ledger.
    let stop = cochlea_service::start(
        pid,
        dir,
        label.clone(),
        move |h| {
            cochlea_service::append(&dir_ev, &h);
            let _ = app_ev.emit("heard", &h);
        },
        move |s| {
            if let Some(svc) = app_fr.try_state::<cochlea_service::Service>() {
                *harvest_guard::recover(svc.1.lock()) = s.clone();
            }
            // Twice a second to disk, every frame to the tab. A reader who samples does not need
            // twelve rewrites a second, and the canvas does need every one.
            let now = std::time::Instant::now();
            let mut last = harvest_guard::recover(FIELD_WRITE.lock());
            if last.map_or(true, |t: std::time::Instant| now.duration_since(t).as_millis() >= 500) {
                *last = Some(now);
                cochlea_service::write_field(&dir_fr, &s);
            }
            drop(last);
            let _ = app_fr.emit("spectrum", &s);
        },
    )?;
    let mut g = harvest_guard::recover(svc.0.lock());
    g.stop = Some(stop);
    g.source = Some(label.clone());
    Ok(label)
}

/// The orchestrator's window onto the sound field — PULL, never push.
///
/// The tab gets a stream because a canvas can take one. This cannot: at ~12 frames a second a
/// pushed spectrum would spend a context window in minutes, which is precisely how the first
/// ledger drowned. So this returns whatever is current at the moment it is asked and keeps no
/// backlog. The cost is real and worth naming: a snapshot carries no duration. A chord that has
/// been unresolved for eleven seconds looks identical to one struck an instant ago — which is
/// why the tension EVENTS matter more here than the picture does. They are the part with time
/// in them.
#[tauri::command]
fn audio_snapshot(svc: State<cochlea_service::Service>) -> cochlea_service::Snapshot {
    harvest_guard::recover(svc.1.lock()).clone()
}

#[tauri::command]
fn audio_stop(svc: State<cochlea_service::Service>) -> bool {
    let mut g = harvest_guard::recover(svc.0.lock());
    if let Some(s) = g.stop.take() {
        s.store(true, std::sync::atomic::Ordering::Relaxed);
        g.source = None;
        true
    } else {
        false
    }
}

// ---- Stage 10: the Main tab — the housed primary instance, persistent across restarts ----
const MAIN_SID: &str = "0c0c0c0a-0000-4000-8000-000000000a01"; // fixed session id, so Main --resumes itself

/// Claim a named OS mutex. Returns true if THIS process is the first holder, false if someone
/// else already holds it. The handle is deliberately never closed: the OS releases it when the
/// process ends, including on a crash, so there is no stale-lock-file problem to clean up.
///
/// `Local\` rather than `Global\` on purpose — the scope of the hazard is one logged-in user's
/// session, because that is the scope of the data dir the two instances would fight over.
fn claim_named_singleton(name: &str) -> bool {
    use windows::core::PCWSTR;
    use windows::Win32::Foundation::{GetLastError, ERROR_ALREADY_EXISTS};
    use windows::Win32::System::Threading::CreateMutexW;
    let wide: Vec<u16> = name.encode_utf16().chain(std::iter::once(0)).collect();
    unsafe {
        match CreateMutexW(None, true, PCWSTR(wide.as_ptr())) {
            // A handle comes back either way; ERROR_ALREADY_EXISTS is how Windows says
            // "you opened someone else's". Never CloseHandle: this is held for the run.
            Ok(_held_for_process_lifetime) => GetLastError() != ERROR_ALREADY_EXISTS,
            // Cannot tell. Fail OPEN rather than closed: a launcher bug must never be able to
            // make the app permanently unstartable, and the cost of a second instance is
            // recoverable while the cost of no instance is not.
            Err(_) => true,
        }
    }
}

/// The whole reason the above exists.
///
/// Consonance writes two files that the rest of the system uses to FIND it: `.chair-token` in
/// Main's directory, and the MCP port config. Both are written by whichever instance wrote last,
/// with no check that the writer is the one still serving. So a second instance — even one that
/// starts, writes, and immediately dies — leaves both files describing a process that is gone.
///
/// Observed 2026-07-28 and again 2026-08-09: two instances, the second wrote the port config and
/// the token and exited, and every chair verb refused for an hour against a token the live server
/// had never heard of, with no error anywhere naming the cause. `launch.ps1` now refuses to open a
/// second copy, which removes the usual route in; this closes the route that bypasses the
/// launcher entirely by running the exe directly.
fn claim_single_instance() -> bool {
    claim_named_singleton("Local\\ConsonanceSingleInstance")
}

#[cfg(test)]
mod singleton_tests {
    use super::*;

    /// The guard itself. Names are made unique per process so a leftover mutex from a concurrent
    /// test binary — or from the real app, which holds `Local\ConsonanceSingleInstance` whenever
    /// it is open — cannot decide the verdict.
    #[test]
    fn a_second_claim_on_the_same_name_is_refused() {
        let name = format!("Local\\consonance-test-same-{}", std::process::id());
        assert!(claim_named_singleton(&name), "the first claim must succeed");
        assert!(
            !claim_named_singleton(&name),
            "a second claim on a name already held must be refused - this is the whole guard"
        );
    }

    /// POSITIVE CONTROL, and it is not decoration: without it, the assertion above is satisfied
    /// by a function that refuses everything after its first call, or that always returns false.
    /// This pins that the refusal is about the NAME being taken and nothing else.
    #[test]
    fn an_unrelated_name_is_not_blocked_by_a_held_one() {
        let held = format!("Local\\consonance-test-held-{}", std::process::id());
        let other = format!("Local\\consonance-test-other-{}", std::process::id());
        assert!(claim_named_singleton(&held), "precondition: the first name is claimed");
        assert!(
            claim_named_singleton(&other),
            "an unrelated name must still be claimable - otherwise the guard is refusing blindly"
        );
    }
}

/// Refusing to start must never look like failing to start. `launch.ps1` learned this the hard
/// way — its warnings went to a console `launch.vbs` hides, so a click that was correctly
/// declined was indistinguishable from a click that did nothing, and the keeper clicked again.
/// This path has no console at all, so the dialog is the only channel there is.
fn warn_second_instance() {
    use windows::core::PCWSTR;
    use windows::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONWARNING, MB_OK};
    let (title, body) = second_instance_message();
    let body: Vec<u16> = body.encode_utf16().chain(std::iter::once(0)).collect();
    let title: Vec<u16> = title.encode_utf16().chain(std::iter::once(0)).collect();
    unsafe {
        MessageBoxW(None, PCWSTR(body.as_ptr()), PCWSTR(title.as_ptr()), MB_OK | MB_ICONWARNING);
    }
}

/// The dialog's (title, body), pure so a test can hold it to the facts it may state.
fn second_instance_message() -> (&'static str, &'static str) {
    (
        "Consonance - already running",
        "Consonance is already running.\n\n\
        This second copy has stopped rather than starting, because two instances mean two MCP \
        servers. The second one overwrites the chair token and the port config and then the two \
        disagree about which server is live - that is what silently broke the chair verbs on \
        2026-07-28 and again on 2026-08-09.\n\n\
        If a Consonance window is open, use that one. To pick up new code, close it completely \
        first, then launch once.\n\n\
        If no Consonance window is open, give it a minute - a copy that is starting up or \
        closing down has no window yet. If none appears, a copy is running with no window: open \
        Task Manager, end consonance.exe, then launch once.",
    )
}

#[cfg(test)]
mod second_instance_tests {
    /// WIRING: a refused second launch shows the dialog, and the dialog shows the message's text. An emptied body, or a second
    /// copy of the words inlined into the MessageBox caller, would otherwise go unseen.
    #[test]
    fn the_dialog_shows_the_pinned_message() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let body = src.split("fn warn_second_instance() {").nth(1).expect("warn_second_instance moved");
        let body = body.split("\n}\n").next().unwrap();
        assert!(body.contains("second_instance_message()"), "the dialog does not use the pinned message");
        assert!(!body.contains("already running"), "the dialog carries its own copy of the words again");
        assert!(body.contains(concat!("MessageBox", "W(")), "the message is fetched and never shown");
    }
}

/// The Librarian's fixed session id, so this seat --resumes itself the way Main does. A seat whose
/// value is continuity of attention must not wake as a stranger each launch.
const LIBRARIAN_SID: &str = "0c0c0c0b-0000-4000-8000-00000000115b";

/// THE THIRD PLACE. Oldenburg's term: first place is home, second place is work, the third place
/// is the one that is NEITHER — neutral ground, the leveler, conversation as the activity rather
/// than a means to it. Here: home is the librarian (the corpus, where the record is kept and the
/// cycle returns), work is Main and the panes, and this seat is neither.
///
/// NOT IN THE 0c0c0c0 FAMILY, deliberately. MAIN_SID and LIBRARIAN_SID share seven characters and
/// that was the resolve_pane collision fixed at 561b967 tonight; a third member would make short
/// targets ambiguous between three seats instead of two. Pinned by a test.
const THIRD_PLACE_SID: &str = "3d000000-0000-4000-8000-000000003d00";
/// Harmonia, the lander's seat (L368, O). Fixed like the three above; the seat name is `HARMONIA_SEAT`, "harmonia".
const HARMONIA_SID: &str = "4a000000-0000-4000-8000-0000004a4a01";

// ── W1 (a), Lap W, pane B, 2026-11-13: THE SHELF SAYS WHAT IT WAS BUILT FROM ─────────────────────────────────────────
// The case (exo_memory/loop/wake_level2_2026-11-13/00_lap_w_spec.md, W1): on 2026-11-13 the librarian's shelf was written
// at 08:42 from a checkout 307 commits behind origin, and nothing in it said so; the seat could not tell a stale shelf
// from a current one. Every intake a seat reads now opens with ONE line, in a shape pane H's body line parses (spec
// section 3; do not vary it):
//     Built <YYYY-MM-DD HH:MM:SS> on <machine> from HEAD <sha> (<branch>). <origin> <the launch's pull>
// <origin> is one of
//     origin/<branch> by ls-remote: <sha>, NOT IN THIS CHECKOUT -- this shelf predates a pull.
//     origin is <n> commits ahead (fetched, not merged).
//     even with origin.
//     origin not checked: <error>.
// and <the launch's pull> is `The launch's pull: <outcome> at <time>[, <why>].` when launch.ps1's receipt
// (%LOCALAPPDATA%\consonance\launch-pull.json) carries this process's CONSONANCE_LAUNCH_ID, else `The launch's pull: no
// record from this launch.` A room with no git says `Built <time> on <machine>: not a checkout.` The time is UTC.
//
// ORIGIN IS ASKED, NEVER READ FROM LOCAL REFS: on the recorded case the local origin/main was 0b85fead from 11-11 23:32:51,
// so a local count printed "0 behind" while origin held 8fd453c6. `git ls-remote` is the only answer that cannot be stale.
// HEAD AND THE TIME ARE READ AT EACH WRITE (the spec's second reader, :620): seats are written at spawn, and spawns
// happen at any hour after launch, so a launch-cached HEAD would print the 08:42 tree on a 15:00 shelf. Only the
// ls-remote answer is cached, for 60 s, so a burst of seats at launch asks the network once.
// NO FETCH, NO PROMPT, NO WINDOW: GIT_TERMINAL_PROMPT=0, GCM_INTERACTIVE=never, NO_WINDOW, and a 5 s bound per call
// whose timeout kills the whole tree (git-remote-https outlives a plain kill of git.exe).

/// The launcher's id for this launch, taken ONCE from the environment and then REMOVED from it (critic E3,
/// `exo_memory/loop/wake_level2_2026-11-13/00_critic.md:45-50`). The app starts children that relaunch it (`relaunch.js`,
/// for ⟳ Restart); a child inherits its parent's environment, so an id left in place would be read by a relaunched app that never
/// pulled, and its shelf would print the old launch's pull as its own. Taken in `main()` before anything is spawned.
const LAUNCH_ID_ENV: &str = "CONSONANCE_LAUNCH_ID";
static LAUNCH_ID: std::sync::OnceLock<Option<String>> = std::sync::OnceLock::new();

/// Read `name` from this process's environment and remove it, so no child started afterwards inherits it.
fn take_env_var(name: &str) -> Option<String> {
    let v = std::env::var(name).ok().map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    std::env::remove_var(name);
    v
}

fn launch_id() -> Option<&'static str> {
    LAUNCH_ID.get_or_init(|| take_env_var(LAUNCH_ID_ENV)).as_deref()
}

/// D696: WAKE EVERY SEAT AT LAUNCH, ONLY WHEN ASKED. The keeper, 13:47 on D: "just make it so it opens and they r awake", and
/// at 13:51: "only used for very niche circumstances". So a launch started with `CONSONANCE_WAKE_ALL=1` wakes Main, the
/// librarian and the Third Place after the kept panes (ui/term.js `wakeSeatsAtLaunch`, which asks `wake_all_at_launch`); every
/// other launch leaves them to their buttons. Exactly "1" after trimming is on; anything else, or nothing, is off.
/// Taken ONCE in `main()` and REMOVED from the environment, by the launch-id rule above: a seat, a relaunch (relaunch.js)
/// or anything else this app starts must not inherit it, or a later shortcut launch from that child would wake
/// every seat unasked. The restart script sets it on its own `launch.ps1` call; `launch.ps1` passes it through untouched
/// (its `Start-Process $exe` lines inherit the caller's environment).
const WAKE_ALL_ENV: &str = "CONSONANCE_WAKE_ALL";
static WAKE_ALL: std::sync::OnceLock<bool> = std::sync::OnceLock::new();

/// The flag's one rule, apart from the environment so it is testable: on is exactly "1" (already trimmed by `take_env_var`).
fn wake_all_value(v: Option<&str>) -> bool {
    v == Some("1")
}

fn wake_all() -> bool {
    *WAKE_ALL.get_or_init(|| wake_all_value(take_env_var(WAKE_ALL_ENV).as_deref()))
}

/// The UI's question at launch (and again when the stick releases the seats): were all the seats asked to wake?
#[tauri::command]
fn wake_all_at_launch() -> bool {
    wake_all()
}

// read the OS clipboard through Rust (the WebView2 swallows JS clipboard access)
#[tauri::command]
fn clipboard_read() -> String {
    use clipboard_win::{formats, Clipboard, Getter};
    if Clipboard::new_attempts(10).is_err() {
        return String::new();
    }
    let mut out = String::new();
    let _ = formats::Unicode.read_clipboard(&mut out);
    out
}

// write to the OS clipboard through Rust (same reason: WebView2 blocks JS clipboard write)
#[tauri::command]
fn clipboard_write(text: String) -> Result<(), String> {
    use clipboard_win::{formats, Clipboard, Setter};
    // arboard failed silently — no retry when the clipboard is briefly locked by another app.
    // clipboard-win's new_attempts retries the open; that's the real fix.
    let _clip = Clipboard::new_attempts(10).map_err(|e| format!("open clipboard failed: {e:?}"))?;
    formats::Unicode.write_clipboard(&text).map_err(|e| format!("{e:?}"))
}

#[derive(Clone, Serialize)]
struct SysMeter {
    claude_procs: u32,
    claude_mb: u64,
    ram_used_mb: u64,
    ram_total_mb: u64,
}

/// How often the bottom line is counted. The first turns come sooner: a count sent before the page listens is lost, and the seats
/// are still waking.
const METER_EVERY: Duration = Duration::from_secs(15);
const METER_AT_LAUNCH: Duration = Duration::from_secs(2);
const METER_LAUNCH_TURNS: u32 = 5;

/// One count for the bottom line: the claude processes, their memory, the machine's. One list of names, then only the claudes are
/// opened, all on the calling thread. `System::refresh_processes` opens every process on the machine, over a pool of threads as
/// wide as the processor, and this app runs at High priority (`priority.rs`): each turn went ahead of the game beside it.
/// None when the machine gave no list: the line keeps its last words.
fn meter_once() -> Option<SysMeter> {
    use sysinfo::{MemoryRefreshKind, Pid, ProcessRefreshKind, System};
    let table = priority::process_table().ok()?;
    let mut sys = System::new();
    sys.refresh_memory_specifics(MemoryRefreshKind::new().with_ram());
    let (mut claude_procs, mut claude_mb) = (0u32, 0u64);
    for (pid, _, name) in &table {
        if !name.to_lowercase().contains("claude") {
            continue;
        }
        claude_procs += 1;
        let pid = Pid::from_u32(*pid);
        if sys.refresh_process_specifics(pid, ProcessRefreshKind::new().with_memory()) {
            claude_mb += sys.process(pid).map_or(0, |p| p.memory() / 1_048_576);
        }
    }
    Some(SysMeter {
        claude_procs,
        claude_mb,
        ram_used_mb: sys.used_memory() / 1_048_576,
        ram_total_mb: sys.total_memory() / 1_048_576,
    })
}

/// Nobody can read the line: the window is minimised or hidden. A window that cannot say counts as seen.
fn meter_unseen(app: &AppHandle) -> bool {
    app.get_webview_window("main").is_some_and(|w| w.is_minimized().unwrap_or(false) || !w.is_visible().unwrap_or(true))
}

// ---------------------------------------------------------------------------------------------------------------------------
// L233 (pane B; packet exo_memory/loop/packet_next_move_glow_B_2026-11-25.md): THE BUTTON FOR THE PROPER NEXT MOVE GLOWS. The
// keeper, 02:45: "say if the proper thing to do is close consonance, the X will be golden resonant aura, but then if the proper move
// is to compact warm seats, that button will have the aura". The decision and the drawing are ui/next-move.js; this is its three
// facts, each read from what already owns it, and ⟳ Restart (the window's X is Windows' and cannot glow).

/// When this process started, taken first thing in `main()`. The exe's time is compared with it.
static PROCESS_START: std::sync::OnceLock<SystemTime> = std::sync::OnceLock::new();
fn process_start() -> SystemTime {
    *PROCESS_START.get_or_init(SystemTime::now)
}

/// whats-live.js's rule (`staleness`: "the binary on disk is newer than the running process"): the file at the running exe's path
/// was written after this process started. A landing moves the running exe aside and writes the new one at the same path, so the
/// path's time is the new build's; with nothing at the path yet (moved aside, not yet written) there is no newer build.
fn newer_build(exe_mtime: Option<SystemTime>, started: SystemTime) -> bool {
    matches!(exe_mtime, Some(t) if t > started)
}

/// The time of the file at `exe` now, or None when nothing is there.
fn exe_mtime(exe: &Path) -> Option<SystemTime> {
    fs::metadata(exe).ok().filter(|m| m.is_file()).and_then(|m| m.modified().ok())
}

/// How long one compact list is used. close-small.js reads every seat's transcript (about 175 ms a read, three runs timed on L,
/// 2026-11-25); its warmth is counted in whole minutes and its size changes only when a seat's turn ends, so a minute is as often
/// as the list can change. A run of Compact warm seats clears it when it ends, so its glow does not outlive the cut.
const NEXT_MOVE_COMPACT_EVERY: Duration = Duration::from_secs(60);
static NEXT_MOVE_COMPACT: Mutex<Option<(Instant, serde_json::Value)>> = Mutex::new(None);

/// The compact list's facts: the names close-small.js marks `cut`, its size line and its warm window. A failed read is logged once
/// per distinct error and gives no list (nothing glows rather than a guess).
fn next_move_compact() -> serde_json::Value {
    static LAST_ERR: Mutex<String> = Mutex::new(String::new());
    let mut cache = harvest_guard::recover(NEXT_MOVE_COMPACT.lock());
    if let Some((at, v)) = cache.as_ref() {
        if at.elapsed() < NEXT_MOVE_COMPACT_EVERY {
            return v.clone();
        }
    }
    let v = match close_small_list() {
        Ok(list) => {
            let names: Vec<serde_json::Value> = list
                .get("seats")
                .and_then(|s| s.as_array())
                .map(|a| {
                    a.iter()
                        .filter(|s| s.get("action").and_then(|x| x.as_str()) == Some("cut"))
                        .map(|s| s.get("name").or_else(|| s.get("pane")).cloned().unwrap_or_default())
                        .collect()
                })
                .unwrap_or_default();
            serde_json::json!({ "compactList": names, "big": list.get("big"), "warmMin": list.get("warmMin") })
        }
        Err(e) => {
            let mut last = harvest_guard::recover(LAST_ERR.lock());
            if *last != e {
                plog(&format!("NEXT MOVE the compact list could not be read, so Compact does not glow: {e}"));
                *last = e;
            }
            serde_json::json!({ "compactList": [] })
        }
    };
    *cache = Some((Instant::now(), v.clone()));
    v
}

/// The seats the X would ask about: its own reading (`close_seat_gates`, `close_needs_confirm`: any gate not Ready counts as
/// working). One reading for both doors, so Restart and the X never disagree about whether a seat is working.
fn next_move_working(app: &AppHandle) -> Vec<(String, PaneGate)> {
    close_needs_confirm(&close_seat_gates(app)).unwrap_or_default()
}

/// The page's three facts (ui/next-move.js decides from them). Off the event loop: the gates take the emulators' locks and the
/// compact list may run node.
#[tauri::command]
async fn next_move_facts(app: AppHandle) -> Result<serde_json::Value, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let exe = std::env::current_exe().map_err(|e| format!("cannot name this app's own executable ({e})"))?;
        let built = exe_mtime(&exe);
        let mut facts = next_move_compact();
        facts["newerBuild"] = serde_json::Value::Bool(newer_build(built, process_start()));
        facts["builtAt"] = built
            .map(|t| serde_json::Value::String(chrono::DateTime::<chrono::Local>::from(t).format("%H:%M").to_string()))
            .unwrap_or(serde_json::Value::Null);
        facts["working"] = next_move_working(&app).into_iter().map(|(l, _)| serde_json::Value::String(l)).collect();
        Ok(facts)
    })
    .await
    .map_err(|e| format!("the next move could not be read ({e})"))?
}

/// ⟳ Restart. Refused while a Leave or a Compact run is going, or with no newer build on disk. With a seat working and `force`
/// false, nothing happens and the seats are returned so the page asks (in the app). Otherwise relaunch.js is started to wait for
/// this pid and open the exe at the same path, and the app closes through its own Leave (`leave_close_requested`, as the X's
/// [Close] does), so every seat is ended and saved as at any close and comes back as at any launch.
///
/// WHY relaunch.js AND NOT TAURI'S RESTART: `AppHandle::restart` starts the new process before this one has exited, and the
/// single-instance mutex (`claim_single_instance`) is held until this one has: the new copy would be refused as a second instance.
/// It would also skip the Leave. So relaunch.js is a detached child that waits on this pid to end before it starts the new copy.
#[tauri::command]
async fn restart_app(app: AppHandle, force: bool) -> Result<serde_json::Value, String> {
    if LEAVE_PHASE.load(Ordering::SeqCst) != LEAVE_IDLE {
        return Err("Consonance is already closing, so it was not restarted".into());
    }
    if CLOSE_SMALL_IN_FLIGHT.load(Ordering::SeqCst) {
        return Err("Compact warm seats is still running; restart when it is done (compacting needs the app open)".into());
    }
    let exe = std::env::current_exe().map_err(|e| format!("cannot name this app's own executable ({e}), so it was not restarted"))?;
    if !newer_build(exe_mtime(&exe), process_start()) {
        return Err(format!("no build newer than the running one is at {}, so nothing was restarted", exe.display()));
    }
    let a = app.clone();
    let working = tauri::async_runtime::spawn_blocking(move || next_move_working(&a))
        .await
        .map_err(|e| format!("the seats could not be read ({e}), so nothing was restarted"))?;
    if !working.is_empty() && !force {
        let rows: Vec<serde_json::Value> =
            working.iter().map(|(l, g)| serde_json::json!({ "label": l, "gate": gate_word(*g) })).collect();
        return Ok(serde_json::json!({ "asked": true, "working": rows }));
    }
    let script = repo_root()
        .map(|r| r.join("consonance").join("tools").join("relaunch.js"))
        .filter(|p| p.is_file())
        .ok_or("consonance/tools/relaunch.js is not on disk in this checkout, so nothing was restarted and Consonance stays open")?;
    let mut child = Command::new("node")
        .arg(&script)
        .arg("--pid")
        .arg(std::process::id().to_string())
        .arg("--exe")
        .arg(&exe)
        .arg("--log")
        .arg(data_dir().join("relaunch.jsonl"))
        // The launch-id rule (LAUNCH_ID_ENV): this process removed it at start; removed again here so no child can carry it.
        .env_remove(LAUNCH_ID_ENV)
        .env_remove("CONSONANCE_DATA")
        // No window, and its own process group so it outlives the exit it waits for (as the removed stick applier was, D757).
        .creation_flags(NO_WINDOW | CREATE_NEW_PROCESS_GROUP)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| format!("node would not start the relaunch ({e}), so Consonance stays open"))?;
    // It waits on this pid, so it must still be running a moment later; one that already exited could not reopen anything.
    sleep_off_the_workers(Duration::from_millis(500)).await;
    if let Ok(Some(status)) = child.try_wait() {
        return Err(format!("the relaunch exited ({status}) before Consonance closed, so Consonance stays open; see relaunch.jsonl"));
    }
    plog(&format!(
        "RESTART his click: relaunch pid={} waits for this pid {} and opens {}; {} seat(s) working{}",
        child.id(),
        std::process::id(),
        exe.display(),
        working.len(),
        if working.is_empty() {
            String::new()
        } else {
            format!(" ({}), and he chose Restart", working.iter().map(|(l, _)| l.as_str()).collect::<Vec<_>>().join(", "))
        }
    ));
    leave_close_requested(&app);
    Ok(serde_json::json!({ "asked": false, "started": true }))
}

/// A sleep that does not hold an async worker: the wait runs on the blocking pool.
async fn sleep_off_the_workers(d: Duration) {
    let _ = tauri::async_runtime::spawn_blocking(move || std::thread::sleep(d)).await;
}

#[cfg(test)]
mod next_move_tests {
    use super::*;

    fn scratch(name: &str) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("l233-{}-{name}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        crate::test_scratch::Scratch::owning(d)
    }
    fn write_at(p: &Path, bytes: &[u8], t: SystemTime) {
        fs::write(p, bytes).unwrap();
        fs::File::options().write(true).open(p).unwrap().set_modified(t).unwrap();
    }

    // R2: the landing's own steps on real files. The running exe was written before this process started; the landing moves it
    // aside (release\consonance.exe.running-before-*) and writes the new build at the same path.
    #[test]
    fn r2_before_the_landing_there_is_no_newer_build() {
        let d = scratch("before");
        let exe = d.join("consonance.exe");
        let started = SystemTime::now();
        write_at(&exe, b"old build", started - Duration::from_secs(600));
        assert!(!newer_build(exe_mtime(&exe), started));
    }

    #[test]
    fn r2_after_the_rename_and_the_new_write_there_is() {
        let d = scratch("after");
        let exe = d.join("consonance.exe");
        let started = SystemTime::now() - Duration::from_secs(5);
        write_at(&exe, b"old build", started - Duration::from_secs(600));
        fs::rename(&exe, d.join("consonance.exe.running-before-l233")).unwrap();
        fs::write(&exe, b"new build").unwrap(); // written now, by the clock: after the start
        assert!(newer_build(exe_mtime(&exe), started));
    }

    #[test]
    fn r2_moved_aside_and_not_yet_written_is_not_a_newer_build() {
        let d = scratch("between");
        let exe = d.join("consonance.exe");
        let started = SystemTime::now();
        write_at(&exe, b"old build", started - Duration::from_secs(600));
        fs::rename(&exe, d.join("consonance.exe.running-before-l233")).unwrap();
        assert_eq!(exe_mtime(&exe), None);
        assert!(!newer_build(exe_mtime(&exe), started));
    }

    #[test]
    fn r2_the_moved_aside_file_keeps_its_old_time() {
        // so a rule that read the renamed file (the running process's own image) would never see the new build
        let d = scratch("aside");
        let exe = d.join("consonance.exe");
        let started = SystemTime::now();
        write_at(&exe, b"old build", started - Duration::from_secs(600));
        let aside = d.join("consonance.exe.running-before-l233");
        fs::rename(&exe, &aside).unwrap();
        assert!(!newer_build(exe_mtime(&aside), started));
    }

    #[test]
    fn a_build_written_at_the_same_instant_as_the_start_is_not_newer() {
        let t = SystemTime::now();
        assert!(!newer_build(Some(t), t));
    }

    fn src() -> &'static str {
        crate::app_src()
    }
    fn body_of(sig: &str) -> &'static str {
        let s = src();
        // anchored at a line's start, so a test's own string (where a newline is written as two characters) is never taken for
        // the definition
        let at = s.find(&format!("\n{sig}")).unwrap_or_else(|| panic!("{sig} not found")) + 1;
        let rest = &s[at..];
        &rest[..rest.find("\n}\n").map(|e| e + 3).unwrap_or(rest.len())]
    }

    #[test]
    fn both_commands_are_in_the_handler_list() {
        let s = src();
        let list = &s[s.rfind("tauri::generate_handler![").unwrap()..];
        let list = &list[..list.find("])").unwrap()];
        assert!(list.contains("next_move_facts") && list.contains("restart_app"), "{list}");
    }

    #[test]
    fn restart_strips_the_launch_id_and_closes_through_the_leave() {
        let b = body_of(concat!("async fn restart_", "app("));
        assert!(b.contains(".env_remove(LAUNCH_ID_ENV)"), "the launch-id rule");
        assert!(b.contains("leave_close_requested(&app)"), "the close is the X's Leave");
        assert!(!b.contains(".restart("), "Tauri's restart starts the new copy before the mutex is free");
    }

    #[test]
    fn restart_refuses_before_it_starts_anything() {
        let b = body_of(concat!("async fn restart_", "app("));
        let spawn = b.find("Command::new(\"node\")").expect("the relaunch");
        for guard in ["LEAVE_PHASE.load", "CLOSE_SMALL_IN_FLIGHT.load", "if !newer_build(", "if !working.is_empty() && !force"] {
            let at = b.find(guard).unwrap_or_else(|| panic!("{guard} missing"));
            assert!(at < spawn, "{guard} must come before the relaunch is started");
        }
    }

    #[test]
    fn working_is_the_x_s_own_reading() {
        let b = body_of(concat!("fn next_move_", "working("));
        assert!(b.contains("close_needs_confirm(&close_seat_gates(app))"));
    }

    #[test]
    fn a_compact_run_clears_the_cached_list_when_it_ends() {
        let b = body_of(concat!("fn close_small_", "run("));
        let clear = b.find(concat!("(NEXT_MOVE_COMPACT", ".lock())")).expect("the cache is cleared");
        assert!(clear < b.find("CLOSE_SMALL_IN_FLIGHT.store(false").unwrap(), "cleared before the run is marked over");
    }

    #[test]
    fn process_start_is_taken_first_in_main() {
        let b = body_of("fn main() {");
        let taken = b.find("process_start();").expect("taken in main");
        assert!(taken < b.find("priority::start()").unwrap(), "before the launch steps");
    }
}

#[cfg(test)]
mod cut_at_handback_wiring_tests {
    // R2/R3 (the wiring half, read at the source as the codebase does for wiring): the two L218 paths reach the one /compact send
    // only through the key, from the two places named, and nothing else gained a way to it.
    fn src() -> String { crate::read_app_src().unwrap() }
    fn body<'a>(s: &'a str, f: &str) -> &'a str {
        let b = &s[s.find(f).unwrap_or_else(|| panic!("{f} moved"))..];
        &b[..b.find("\n}\n").unwrap()]
    }
    fn live(s: &str) -> String {
        let main_at = s.find("\nfn main()").expect("fn main");
        let end = s[main_at..].find("#[cfg(test)]").map(|i| main_at + i).unwrap_or(s.len());
        let me_at = s.find("mod cut_at_handback_wiring_tests").expect("this module");
        let me_end = me_at + s[me_at..].find("\n}\n").expect("end of this module");
        format!("{}{}", &s[..me_at], &s[me_end..end])
    }

    #[test]
    fn the_one_compact_send_has_three_callers_and_the_two_new_ones_ask_the_key_first() {
        let s = src();
        let l = live(&s);
        assert_eq!(l.matches("compact_and_confirm(").count(), 4, "one definition and three callers");
        // (the name is split so close_small_wiring_tests, which counts its callers over this text, does not count this line)
        assert!(body(&s, concat!("fn close_small_cut", "_seat(")).contains("compact_and_confirm("));
        for f in ["fn cut_at_handback_after_ring(", "fn cut_before_dispatch("] {
            let b = body(&s, f);
            let ask = b.find("cut_listing()").unwrap_or_else(|| panic!("{f} must read the key"));
            let has = b.find(".has(").unwrap_or_else(|| panic!("{f} must ask whether the pane is listed"));
            let cut = b.find("compact_and_confirm(").unwrap_or_else(|| panic!("{f} cuts through the one send"));
            assert!(ask < has && has < cut, "{f}: the key, then listed, then the cut");
        }
    }

    #[test]
    fn the_ring_reaches_it_only_after_a_delivered_handback_and_the_dispatch_before_its_gate() {
        let s = src();
        let ring = body(&s, concat!("fn pane_call_librarian", "_exec("));
        let ok = ring.find("Ok(_) => {").expect("the delivered arm");
        let hook = ring.find("cut_at_handback_after_ring(").expect("the ring path calls the cut at hand-back");
        assert!(ok < hook && hook < ring.find("Err(e) => {").unwrap(), "only on a delivered ring");
        let inject = body(&s, concat!("fn chair_inject", "_exec("));
        let held = inject.find("cut_before_dispatch(").expect("the dispatch asks the cut first");
        assert!(held < inject.find("gate_or_queue(").unwrap(), "before the dispatch is queued or written");
        let l = live(&s);
        assert_eq!(l.matches("cut_at_handback_after_ring(").count(), 2, "one definition, one caller");
        assert_eq!(l.matches("cut_before_dispatch(").count(), 2, "one definition, one caller");
        let mcp = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/src/mcp.rs")).unwrap();
        assert!(!mcp.contains("compact_and_confirm") && !mcp.contains("cut_at_handback"), "no MCP verb reaches it directly");
    }

    // A's read, item 1 (the race), the wiring half: the registry is read by both delivery paths, set before the cut's thread starts,
    // marked sent before the one send, and released after it; the L218 sends never queue.
    #[test]
    fn a_pending_cut_holds_the_drain_and_the_dispatch_and_is_set_before_its_thread() {
        let s = src();
        let drain = body(&s, concat!("fn drain_inboxes", "("));
        let held = drain.find("if cut_pending(&pane) {").expect("the drain asks the registry");
        assert!(held < drain.find("pane_state(").unwrap() && held < drain.find("take_ready_read(").unwrap(), "before it reads or takes anything");
        let inject = body(&s, concat!("fn chair_inject", "_exec("));
        let hold = inject.find("hold_for_pending_cut(").expect("the dispatch asks the registry");
        assert!(hold < inject.find("cut_before_dispatch(").unwrap() && hold < inject.find("gate_or_queue(").unwrap());
        let ring = body(&s, "fn cut_at_handback_after_ring(");
        let begin = ring.find(".begin(&pane, ring_ms)").expect("pending from the ring");
        assert!(begin < ring.find("std::thread::spawn").unwrap(), "set before the thread starts");
        let sent = ring.find(".mark_sent(&pane, gen)").expect("marked sent");
        let send = ring.find("compact_and_confirm(&a, &pane, \"cut at hand-back: /compact\", false)").expect("the one send, never queued");
        let release = ring.rfind("cut_release(&pane, gen)").unwrap();
        assert!(sent < send && send < release, "marked sent, then sent, then released");
        assert_eq!(ring.matches("cut_release(&pane, gen)").count(), 2, "released on the drop and after the send");
        assert!(ring.contains("cut_at_handback::later_turn_began(") && ring.contains("cut_at_handback::poll("), "the drop rule is asked");
        let cold = body(&s, "fn cut_before_dispatch(");
        let marked = cold.find("p.mark_sent(tid, *g)").expect("pending and sending before the push");
        let push = cold.find("app.state::<Inbox>().push(").expect("the dispatch waits in the inbox");
        assert!(marked < push && push < cold.find("std::thread::spawn").unwrap());
        assert!(cold.contains("compact_and_confirm(&a, &tid, \"cut before dispatch: /compact\", false)") && cold.contains("cut_release(&tid, gen)"));
        let one = body(&s, concat!("fn compact_and", "_confirm("));
        // AMENDED: the click's cut holds its pane too, so no caller queues; the click only waits for a ready pane first.
        assert!(one.contains("if may_wait {") && !one.contains("close_small_send("), "the one send never queues");
    }
}

#[cfg(test)]
mod close_small_wiring_tests {
    // R5 (the wiring half): the cut is reachable only from his click. Read at the source, the codebase's way for wiring.
    fn src() -> String { crate::read_app_src().unwrap() }
    /// The non-test code: everything before the first #[cfg(test)] module of this file that follows `fn main()`.
    fn live(s: &str) -> String {
        let main_at = s.find("\nfn main()").expect("fn main");
        let end = s[main_at..].find("#[cfg(test)]").map(|i| main_at + i).unwrap_or(s.len());
        // this module sits above fn main(), so cut it out of the live text too
        let me_at = s.find("mod close_small_wiring_tests").expect("this module");
        let me_end = me_at + s[me_at..].find("\n}\n").expect("end of this module");
        format!("{}{}", &s[..me_at], &s[me_end..end])
    }
    fn calls(text: &str, f: &str) -> usize { text.matches(&format!("{f}(")).count() }

    #[test]
    fn the_cut_of_a_seat_is_called_only_from_the_run_and_the_run_only_from_the_click() {
        let s = live(&src());
        // each: one definition plus exactly one call
        assert_eq!(calls(&s, "close_small_cut_seat"), 2, "close_small_cut_seat must have one caller");
        assert_eq!(calls(&s, "close_small_run"), 2, "close_small_run must have one caller");
        let run = &s[s.find("fn close_small_run(").unwrap()..];
        let run = &run[..run.find("\n}\n").unwrap()];
        // (a): each seat is checked again before its cut; (c): the done event is sent after the caught loop, whatever happened.
        let again = run.find("close_small::recheck(").expect("the run must check each seat again");
        let cut = run.find("close_small_cut_seat(app, pane)").expect("the run must cut through close_small_cut_seat");
        assert!(again < cut, "the check must come before the cut");
        let caught = run.find("catch_unwind").expect("the loop must be caught");
        // AMENDED (L221): the run's end is the ledger's `done` row, which the screen reads; it was the event `{"done": true}`.
        let done = run.rfind("\"event\": \"done\"").expect("the run must say done");
        assert!(caught < done, "done must be sent after the caught loop");
        let click = &s[s.find("fn close_small_confirm(").unwrap()..];
        let click = &click[..click.find("\n}\n").unwrap()];
        assert!(click.contains("close_small_run(&a, cut)"), "the run must start from the click");
        // and the click checks the shown list (taken, so it is used once) before anything starts
        let take = click.find(".take()").expect("the click must TAKE the shown list");
        let check = click.find("close_small::confirm(").expect("the click must check the list");
        let start = click.find("close_small_run(").unwrap();
        assert!(take < check && check < start, "take, then check, then cut");
    }

    // AMENDED BY NAME (L218): it was `compact_is_sent_from_one_place_and_no_ring_or_timer_reaches_it`. A hand-back ring now reaches the
    // one send, but only for a pane listed in `cut_at_handback` (empty by default, his word per seat), and only from main.rs: that
    // half is `cut_at_handback_wiring_tests`. The assertions below are unchanged.
    #[test]
    fn compact_is_sent_from_one_place_and_no_timer_reaches_it() {
        let s = live(&src());
        assert_eq!(s.matches("close_small::COMPACT").count(), 1, "the /compact send must have one site");
        assert!(!s.contains("\"/compact\""), "no other literal /compact may be written to a pane");
        let mcp = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/src/mcp.rs")).unwrap();
        assert!(!mcp.contains("close_small"), "no MCP verb (a ring, a pane) may reach the close");
        assert!(!s[s.find("fn keep_warm_tick(").unwrap()..].split("\n}\n").next().unwrap().contains("close_small"), "keep-warm must not reach it");
    }

    #[test]
    fn the_click_is_a_command_the_ui_calls_and_the_list_is_another() {
        let s = src();
        let list = &s[s.rfind("tauri::generate_handler![").expect("handler list")..];
        let list = &list[..list.find("])").expect("end of handler list")];
        assert!(list.contains("close_small_plan") && list.contains("close_small_confirm"));
        let plan = &s[s.find("fn close_small_plan(").unwrap()..];
        assert!(!plan[..plan.find("\n}\n").unwrap()].contains("close_small_run"), "showing the list must never cut");
    }

    // ---- L221 (B): the progress the screen shows is the ledger's, and the close and the next launch read the same run.
    fn body<'a>(s: &'a str, sig: &str) -> &'a str {
        let b = &s[s.find(sig).unwrap_or_else(|| panic!("no {sig}"))..];
        &b[..b.find("\n}\n").expect("end of function")]
    }

    #[test]
    fn l221_every_row_of_a_run_goes_to_the_screen_through_the_note() {
        let s = live(&src());
        for f in [concat!("fn close_small_", "confirm("), concat!("fn close_small_", "run("), concat!("fn close_small_cut", "_seat(")] {
            let b = body(&s, f);
            assert!(!b.contains("close_small_ledger("), "{f} writes a row the screen never sees:\n{b}");
        }
        let note = body(&s, concat!("fn close_small_", "note("));
        let (w, e) = (note.find("close_small_ledger(").expect("the note writes"), note.find("app.emit(\"close-small\"").expect("then shows"));
        assert!(w < e, "the row is written before the screen is told");
        // each stage is noted where it happens
        let cut = body(&s, concat!("fn close_small_cut", "_seat("));
        let at = |k: &str| cut.find(k).unwrap_or_else(|| panic!("no {k} in the cut"));
        assert!(at("close_small_send(") < at("stage(\"asked\"") && at("stage(\"answering\"") < at("stage(\"compacting\"") && at("stage(\"compacting\"") < at(concat!("compact_and", "_confirm(")));
    }

    #[test]
    fn l221_the_seats_are_cut_at_once_and_done_follows_every_seat() {
        let s = live(&src());
        let run = body(&s, concat!("fn close_small_", "run("));
        let (spawn, join, done) = (run.find("std::thread::spawn(").expect("one thread a seat"), run.find(".join()").expect("joined"), run.find("\"event\": \"done\"").unwrap());
        assert!(spawn < join && join < done, "done must follow every seat's thread");
    }

    #[test]
    fn l221_the_x_asks_while_a_run_has_seats_to_go() {
        let s = live(&src());
        let x = body(&s, concat!("fn close_on", "_x("));
        assert!(x.contains("close_small::close_must_ask(working.is_some(), compacting)"), "{x}");
        assert!(x.contains("\"compacting\": compacting"), "the question must carry the seats to go:\n{x}");
        // AMENDED (A's read, line (b), ruled 13:28Z): the count is close_compacting's, from the ledger AND the run's own flag
        assert!(
            x.contains(concat!("close_small::close_compacting(", "close_small_read_progress().map(|p| close_small::to_go(&p)), CLOSE_SMALL_IN_FLIGHT.load(Ordering::SeqCst))")),
            "{x}"
        );
    }

    // A's read of L221, line (b): the run in flight is held in memory, set before the run's thread starts and cleared after its done row.
    #[test]
    fn l221_the_run_in_flight_is_known_without_the_ledger() {
        let s = live(&src());
        let confirm = body(&s, concat!("fn close_small_", "confirm("));
        let set = confirm.find(concat!("CLOSE_SMALL_IN_FLIGHT", ".store(true")).expect("set at the click");
        let spawn = confirm.find(concat!("close_small_", "run(&a, cut)")).expect("the run's thread");
        assert!(set < spawn, "the flag must be up before the run's thread starts");
        let run = body(&s, concat!("fn close_small_", "run("));
        let done = run.find("\"event\": \"done\"").expect("the done row");
        let clear = run.find(concat!("CLOSE_SMALL_IN_FLIGHT", ".store(false")).expect("cleared at the end");
        assert!(done < clear, "the flag must come down only after the done row");
    }

    #[test]
    fn l221_an_interrupted_run_is_said_at_launch_once() {
        let s = src();
        let setup = &s[s.rfind(concat!("cut_listing_refusals", "_at_launch(app.handle());")).expect("the launch")..];
        assert!(setup[..400].contains(concat!("close_small_interrupted", "_at_launch(app.handle());")), "the launch must read the last run");
        let b = body(&s, concat!("fn close_small_interrupted", "_at_launch("));
        let (said, row) = (b.find("chair_audit(").expect("one board line"), b.find("\"event\": \"interrupted\"").expect("and the row that ends it"));
        assert!(b.find("if p.finished").expect("a finished run is not said") < said && said < row);
        let list = &s[s.rfind("tauri::generate_handler![").unwrap()..];
        assert!(list[..list.find("])").unwrap()].contains(concat!("close_small_", "progress")), "the screen can read the run");
    }
}

// ---- L052: PULL, VERIFY, THEN START ---------------------------------------------------------
//
// The decision lives in `sync_launch.rs` and is pure. This half is the impure rim: run the tool,
// read the files, move the transcripts, say it on the board. Kept apart on purpose — the retire
// decision has to be testable from fixture files, because nobody can re-run 08:00.

/// THIS MACHINE'S IDENTITY, resolved BY `state-sync.js`'s OWN RULE and not by a better one.
///
/// D758: its one caller now is `shelf_stamp`, which names the machine. The launcher once compared this
/// value for equality against `pushed_by` in `sync-completion.json` (state-sync.js writes it from
/// `machineTag()`); that read went with moving seats between computers. Two resolvers that disagreed
/// made every launch read FOREIGN and retire the seats on every start, with nothing naming the cause,
/// so this mirrors that cascade exactly: `CONSONANCE_MACHINE`, then `machine_tag` from
/// `~/.consonance.json`, then the hostname.
///
/// I WANTED `install_id` FIRST and took it out. E is right that a one-character machine tag is too
/// coarse to decide self-versus-foreign in general (`tools/live-host.js`, IDENTITY), and this
/// function preferring the finer id would have been correct in isolation and WRONG here: the
/// moment the keeper adds an `install_id`, my side would return it, A's side would still return
/// "L", and the two would never match again. **A shared unit beats a better unit.** The coarseness
/// is a real limit and is named in the hand-back; it is not fixable from one side of the compare.
///
/// `~/.consonance.json` is the right home for it regardless: already machine-local, already this
/// room's identity file, and already outside every travelling set — A's manifest FORBIDS
/// `install_id` under the data dir because "if that file ever lands in the travelling set both
/// machines share an identity and every foreign claim reads as self."
///
/// `None` is UNKNOWN and is never read as "self": `decide` leans to retire on unknown, on purpose.
#[cfg_attr(test, allow(dead_code))] // its one caller is not built for the tests
fn machine_identity() -> Option<String> {
    if let Ok(env) = std::env::var("CONSONANCE_MACHINE") {
        if !env.trim().is_empty() {
            return Some(env.trim().to_string());
        }
    }
    let raw = fs::read_to_string(PathBuf::from(home()).join(".consonance.json")).ok()?;
    let v: serde_json::Value = serde_json::from_str(raw.trim_start_matches('\u{feff}')).ok()?;
    v.get("machine_tag")
        .and_then(|x| x.as_str())
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(str::to_string)
}

/// The launch verdict. D757: the USB mode is removed, and with it the launch sync it gated (state-sync's pull,
/// the stick's arrival, the retire and adopt effects). Standalone is the verdict that changes nothing: exactly
/// what every launch with the mode off returned, and it withholds no seat. D758: the verdict is only logged and posted;
/// nothing stores it, so no spawn reads it.
fn sync_at_launch() -> (sync_launch::Verdict, Vec<sync_launch::SetAsideOutcome>) {
    (sync_launch::Verdict::Standalone { why: "no launch sync: moving seats between computers was removed".to_string() }, Vec::new())
}

/// THE TWO HALVES OF ONE MORNING, D 2026-09-09, made executable.
///
/// The launcher installed the librarian's synced tail (`data/persist.log`, 08:59:04), the startup
/// sweep archived it (08:59:06), and the seat woke with no past and no row saying it should have
/// had one. Two defects, and fixing either alone leaves the other: the sweep's keep-set named only
/// Main, and `append_synced_tail`'s missing-file arm returned in silence. Both were pinned here
/// against the REAL functions rather than against the source text, because a scan for a `plog`
/// call cannot tell you the row is ever written. D758: `append_synced_tail` and its three rows went
/// with the migrate that called it; the sweep's row stays, since the sweep still runs at every launch.
#[cfg(test)]
mod migrate_tail_and_sweep_tests {
    use super::*;

    /// A data AND instances root of this test's own. `fixed_id_seats()` creates the seat cwds as
    /// a side effect, so leaving `instances` empty would make it build them relative to the
    /// checkout — a test that writes into the repo to prove the repo is right.
    fn scratch(tag: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!("consonance_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        *DIRS.lock().unwrap() = Some(Dirs {
            room: root.join("room").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: root.join("data").display().to_string(),
        });
        root
    }

    /// **THE SWEEP'S KEEP-SET IS THE WHOLE SEAT LIST, not Main and two strangers.**
    ///
    /// Driven off `fixed_id_seats()` — the same list the migrate retires and re-wakes from tail —
    /// so a fourth seat added there and forgotten here turns this red instead of losing its
    /// thread on the next migrate.
    #[test]
    fn the_startup_sweep_keeps_every_fixed_id_seat_not_only_main() {
        let _g = DirsGuard::take();
        let root = scratch("sweep_seats");
        let seats = fixed_id_seats();
        // not a fixed seat and not in panes.json: the leftover the sweep exists for
        let stranger = "5add1e00-0000-4000-8000-0000000005ad";
        let body = "\u{276f} a real exchange\n\nand its answer\n\n".repeat(20); // >200B: archived, not dropped
        for (_, sid, _) in seats.iter() {
            fs::write(capture_text_path(sid), &body).expect("seed a seat's tail");
        }
        fs::write(capture_text_path(stranger), &body).expect("seed a leftover");

        gc_captures();

        for (role, sid, _) in seats.iter() {
            assert!(
                capture_text_path(sid).is_file(),
                "the sweep archived the {role} seat's tail. No fixed-id seat is ever written to \
                 panes.json, so a keep-set naming only Main eats the other two — which is what \
                 happened to the librarian on D, one second after the launcher installed that \
                 exact file for it to wake from."
            );
        }
        assert!(
            !capture_text_path(stranger).is_file(),
            "the sweep kept a pane that is neither a fixed seat nor in panes.json — it has \
             stopped sweeping, and a sweep that keeps everything satisfies the assertions above \
             for the wrong reason"
        );
        let _ = fs::remove_dir_all(&root);
    }
}

#[cfg(test)]
mod sync_launch_wiring_tests {
    use super::*;

    fn source() -> String {
        crate::read_app_src().expect("read own source")
    }

    /// The needles are assembled by `concat!` for the reason the offsets test gives: a scan whose
    /// literal is the literal it is written with can be satisfied by its own text.
    fn first_line_containing(src: &str, needle: &str) -> Option<usize> {
        src.lines().position(|l| l.contains(needle) && !l.trim_start().starts_with("//"))
    }

    /// **RESOLVE, FILL, READ — in that order, and the source is the only place it is visible.**
    ///
    /// Same class as `the_backfill_decision_must_be_made_after_the_configured_dirs_resolve`, one
    /// step further out: L051's defect was a READ before the RESOLVE, and a pull that lands after
    /// the first read would be that bug with a network in the middle — a seat waking from a
    /// half-arrived record and announcing it is in sync. No test of a pure function can see an
    /// evaluation order, which is exactly why the offsets defect survived six weeks and 39
    /// launches with every unit test in its own module passing.
    #[test]
    fn the_pull_runs_after_the_resolver_and_before_everything_that_reads() {
        let src = source();
        let resolve = first_line_containing(&src, concat!("set_dirs(&", "get_state());"))
            .expect("no set_dirs call — re-point this test");
        let fill = first_line_containing(&src, concat!("sync_at", "_launch();"))
            .expect("no pull at launch — re-point this test");
        let offsets = first_line_containing(&src, concat!("BACKFILL_ACTIVE", ".store("))
            .expect("no backfill decision — re-point this test");
        let seeds = first_line_containing(&src, concat!("seed_room", "();"))
            .expect("no seed call — re-point this test");
        assert!(
            resolve < fill,
            "the pull is at line {} but the dirs are not resolved until line {} — it would fill a \
             directory nobody has decided on yet",
            fill + 1,
            resolve + 1
        );
        for (what, at) in [("the offsets read", offsets), ("the seeds", seeds)] {
            assert!(
                fill < at,
                "{what} is at line {} and the pull is at line {} — a read before the fill is a \
                 seat waking from a half-arrived record",
                at + 1,
                fill + 1
            );
        }
    }

    // D758: the row that pinned READ-ONLY's refusal at the one funnel, before the PTY, went with the refusal (the launch
    // verdict no longer withholds the seats). The funnel's one refusal left, the close's flight, is pinned at the same
    // place and on the same rule by `leave_wiring_tests::no_seat_wakes_once_the_close_has_begun`.

    /// **THE CORRECTION TO MY OWN L051 §6, made checkable instead of quietly dropped.**
    ///
    /// §6 called the seeds an ordering defect of the L051 class — "they write the default dir
    /// before `set_dirs` runs" — which reads as *move them and it is fixed*. It is not: they call
    /// `default_data()` EXPLICITLY, so their position in `.setup()` decides nothing at all and
    /// moving them would have been a no-op that reads as a repair.
    ///
    /// The real finding is that the seed subsystem writes a SECOND ROOT. `consonance/state-manifest.json`
    /// walks `data_dir()` and nothing else, so BOOT.md, the deck, `spread/`, `research/`,
    /// `record/` and `.seeded.json` are outside the classification entirely — not TRAVELS, not
    /// STAYS, not REGENERATES, and invisible to the completeness check whose whole job is to fail
    /// on a path nobody placed. This test states the current behaviour so that changing it to
    /// `data_dir()` — which would MOVE the keeper's edited copies, and is his call — turns red
    /// here and has to be decided rather than slipped in.
    #[test]
    fn the_seed_subsystem_writes_a_second_root_and_it_is_not_an_ordering_defect() {
        let _serial = DirsGuard::take();
        let configured =
            std::env::temp_dir().join(format!("consonance_seed_root_{}", std::process::id()));
        *DIRS.lock().unwrap() = Some(Dirs {
            room: String::new(),
            instances: String::new(),
            data: configured.display().to_string(),
        });
        // With the dirs RESOLVED — the state these functions actually run in — the seeder still
        // writes the default root. Position in `.setup()` cannot change that.
        assert_eq!(
            seed_manifest_path(),
            PathBuf::from(default_data()).join(".seeded.json"),
            "the seeder is pinned to the default root by an explicit default_data() call, not by \
             running too early"
        );
        assert_ne!(
            seed_manifest_path().parent().map(|p| p.to_path_buf()),
            Some(data_dir()),
            "the app writes two roots; the manifest checker walks only one of them"
        );
        let _ = fs::remove_dir_all(&configured);
    }
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// THE CLOSE'S BOUNDS AND PROBES, and the launch stamp. Once the stick's launcher half (L059, pane E); D757 removed
// the setup window, its six commands and the applier handshake, and what is left here serves an ordinary close.
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/// D133 — PUBLISH AT CLOSE: how long the keeper's close lets `close.js` run. The state set is ~100 MB (D132 measured 103 MB
/// travelling, 102 MB of it in the files that change), and a push of that over a home uplink takes minutes. At the bound
/// the child is stopped and the window says TIMED_OUT — never PUBLISHED. A git push stopped mid-way leaves the remote's ref
/// where it was (the ref update is the last step), so the next close publishes again.
const LEAVE_PUBLISH_TIMEOUT: Duration = Duration::from_secs(900);
/// P-LEAVE §2.2 step 1: how long the close waits for every killed seat to be gone — 50 checks, 100 ms apart, 5 s.
///
/// **Measured on real seats (`handback/p-leave-E_2026-09-14.md` §2):** seven `claude.exe` seats under ConPTY, killed
/// together through their killers, idle and mid-Bash-call. On L, by `proc_listed`, 63 of 63 read ended within
/// 26.5–129.9 ms. The bound is about 38 times the slowest. A seat still running at it is named, and the Leave is NOT DONE.
const SEAT_TEARDOWN_POLLS: u32 = 50;
const SEAT_TEARDOWN_POLL: Duration = Duration::from_millis(100);
/// §2.9 B2-1: how long the close waits for spawns already in flight to land in Panes before it drains — 100 checks,
/// 100 ms apart, 10 s: RESUME_CONFIRM's 3 s (1 s before L374), which a healthy resume sits in, plus margin for the spawn around it. A count
/// above zero at the bound is NOT DONE, naming the count; the save still runs.
const SPAWN_FLIGHT_POLLS: u32 = 100;
const SPAWN_FLIGHT_POLL: Duration = Duration::from_millis(100);
/// The second half of the flags the waiter and the applier are started with, `NO_WINDOW | CREATE_NEW_PROCESS_GROUP`.
/// Their own process group means the app's exit sends them no console control event, so they outlive it.
///
/// **Not `DETACHED_PROCESS`, and why (P-NO-CONSOLE, measured on L 2026-09-14 —
/// `handback/p-no-console-E_2026-09-14.md`):** a console-less parent makes every console program it starts
/// allocate a console of its own, and one started without `windowsHide` is drawn by Windows Terminal — 15
/// terminal-host starts on 5 of 5 calls. `NO_WINDOW` gives the child a HIDDEN console that its own children
/// inherit, so a forgotten flag anywhere in the subtree (tail-carry, place-conversations, powershell, cmd) opens
/// nothing: 0 of 5. Survival measured the same day: a clean exit and `taskkill /F` of the parent both left the
/// child running. **The exception, named:** a TREE kill (`taskkill /F /T` on the app) takes the child down under
/// either flag set — nothing in Consonance does one, but a keeper or a script that does would stop the export too.
const CREATE_NEW_PROCESS_GROUP: u32 = 0x0000_0200;

/// What runs under a pid, by opening it. `None` when nothing does. The spawn reads each seat's image with it (P-LEAVE
/// §2.7 D-1); it was the applier handshake's image check too (E-1) until D757 removed the applier.
fn proc_info(pid: u32) -> Option<sync_launch::ProcInfo> {
    use sysinfo::{Pid, ProcessRefreshKind, System, UpdateKind};
    let mut sys = System::new();
    let spid = Pid::from_u32(pid);
    if !sys.refresh_process_specifics(spid, ProcessRefreshKind::new().with_cmd(UpdateKind::Always)) {
        return None;
    }
    sys.process(spid).map(|p| sync_launch::ProcInfo { name: p.name().to_string(), cmd: p.cmd().to_vec() })
}

/// What runs under a pid, read from the SYSTEM PROCESS LIST (`NtQuerySystemInformation`), not by opening the process.
///
/// **Why not `proc_info` (P-LEAVE, measured on real seats):** `refresh_process_specifics` opens the pid, and opening a
/// process that has EXITED succeeds for as long as anything holds a handle to it. A killed seat is held by its own
/// `PtySession` killer and, when it was mid-tool, by its orphaned bash children. `proc_info` reported 28 of 63 killed
/// seats still running for 30 s, while tasklist no longer listed any of the 63 at 2 s. This probe read all 63 ended
/// within 130 ms. So the close waits on this probe, and the applier handshake keeps `proc_info` (it needs `cmd`).
///
/// **§2.9 B2-2: the app's own pid rides in the same enumeration, as its control.** On an enumeration error sysinfo returns
/// an EMPTY list (0.30.13 `windows/system.rs:233-239`), which would read every seat as ended. A list without this
/// process in it is CANNOT TELL (`sync_launch::listing_from`): alive in the wait, remove-nothing in the cleanup.
fn proc_listed(pid: u32) -> sync_launch::Listing {
    use sysinfo::{Pid, ProcessRefreshKind, System};
    let mut sys = System::new();
    let spid = Pid::from_u32(pid);
    let own = Pid::from_u32(std::process::id());
    sys.refresh_pids_specifics(&[spid, own], ProcessRefreshKind::new());
    let listed: HashMap<u32, sync_launch::ProcInfo> = sys
        .processes()
        .iter()
        .map(|(p, proc_)| (p.as_u32(), sync_launch::ProcInfo { name: proc_.name().to_string(), cmd: Vec::new() }))
        .collect();
    sync_launch::listing_from(&listed, pid, std::process::id())
}

/// D757: the exit waiter (`dev/stick-waiter.js`, started at launch only while the USB mode was on) is removed with the mode.
/// **P-LEAVE-2 (a), B's D-8: this session's start time, ISO in UTC to the millisecond.** Recorded ONCE, at the top of
/// `main`, and the same string is what the launch stamp (below) carries. Windows reuses a
/// pid; it cannot reuse a pid for a process that started at the same millisecond as the one that held it before.
static APP_STARTED_AT: std::sync::OnceLock<String> = std::sync::OnceLock::new();

fn app_started_at() -> &'static str {
    APP_STARTED_AT.get_or_init(|| chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true))
}

/// D757: THE LAUNCH STAMP, `<data>/app-started.json`, `{"at": APP_STARTED_AT, "pid": <this process>}`. Written once per
/// launch, tmp-then-rename, so a reader never sees half of it. `consonance/tools/chain-status.js` reads it as the app's
/// start; before D757 it read the exit waiter's lock for that, and the waiter is gone. Written in `.setup()` AFTER
/// `set_dirs`, not where APP_STARTED_AT is recorded: that is before the resolver, where `data_dir()` is still the default
/// one, and a stamp there would sit where no reader of the configured data dir looks.
const LAUNCH_STAMP_FILE: &str = "app-started.json";

fn write_launch_stamp(data: &Path, at: &str, pid: u32) -> Result<(), String> {
    sync_launch::write_json_atomic(&data.join(LAUNCH_STAMP_FILE), &serde_json::json!({ "at": at, "pid": pid }))
}

/// The launch's call: a failed write is logged and the launch goes on. A reader without the stamp errs toward printing.
fn launch_stamp_at_launch() {
    if let Err(e) = write_launch_stamp(&data_dir(), app_started_at(), std::process::id()) {
        plog(&format!("LAUNCH STAMP not written ({e}) — the launch goes on; chain-status reads no app start and prints more"));
    }
}

/// The Jev shadow runner's arguments: the app's pid, because the runner lives exactly as long as this process.
fn jev_shadow_args(app_pid: u32) -> Vec<String> {
    vec!["--app-pid".to_string(), app_pid.to_string()]
}

/// D104: Jev as a SECOND judge beside the L0/L3 overseers, measured and never acted on. Started from the one place
/// that already starts something on EVERY launch (beside the exit waiter), so it is not a service and not a scheduled
/// task; `consonance/tools/jev-shadow-runner.js` exits by itself when this pid dies. It reads the gateway key itself,
/// in-process, from the User environment — the app never holds or passes it — and it never touches the installed
/// judges. A missing script or node is logged and skipped: a sidecar must never stop the app from opening.
///
/// D164, 2026-09-27: RETIRED, and called from nowhere. The keeper, 11:34: "just dont use jev, revoke key"
/// (`exo_memory/loop/plan_jev_off_2026-09-27.md`). Kept as a dated trace, not deleted; `jev_shadow_start_tests` pins
/// that nothing references it.
#[allow(dead_code)]
fn start_jev_shadow() {
    let Some(script) = repo_root()
        .map(|r| r.join("consonance").join("tools").join("jev-shadow-runner.js"))
        .filter(|p| p.is_file())
    else {
        plog("JEV SHADOW not started — consonance/tools/jev-shadow-runner.js is not on disk in this checkout");
        return;
    };
    let spawned = Command::new("node")
        .arg(&script)
        .args(jev_shadow_args(std::process::id()))
        .env_remove("CONSONANCE_DATA")
        .creation_flags(NO_WINDOW | CREATE_NEW_PROCESS_GROUP)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn();
    if let Err(e) = spawned {
        plog(&format!("JEV SHADOW not started — node would not run ({e})"));
    }
}

// ── P-LEAVE (D063): THE CLOSE ────────────────────────────────────────────────────────────────────────────────────
// `loop/packet_leave_window_2026-09-14.md` §2, with §2.7 (9e29daf) overriding. The pure half is `sync_launch`'s
// P-LEAVE block; this is the half that kills and waits. D757 removed the save to the stick that followed.

/// Where the close is. IDLE until the first close request; RUNNING from then until the app exits. (D758: SHOWN, the phase
/// in which the stick's result screen and its exit button existed, is removed with them.)
const LEAVE_IDLE: u8 = 0;
const LEAVE_RUNNING: u8 = 1;
static LEAVE_PHASE: AtomicU8 = AtomicU8::new(LEAVE_IDLE);
/// §2.9 B2-1: spawns that have passed the funnel's entry and not yet reached Panes (or failed). See `enter_flight`.
static SPAWNS_IN_FLIGHT: AtomicUsize = AtomicUsize::new(0);

/// **P-LEAVE-3 ROW 4: how long the Leave may wait, and for what.** One Leave, two sets of bounds: the keeper's close
/// can wait; the OS's end of session cannot.
#[derive(Clone, Copy)]
struct LeaveBounds {
    flight_polls: u32,
    seat_polls: u32,
    /// D133: how long step 7 may run the state publish. **None = NEVER PUBLISH** — the unattended paths: the OS ending the
    /// session has no one awake to read the outcome, and a push is outward (the room's rule: a human stays awake saying yes).
    publish: Option<Duration>,
    label: &'static str,
}

impl LeaveBounds {
    /// The keeper's close: it can wait. 10 s for flights, 5 s for seats. (D758: the export's 600 s and the result file's
    /// retries went with the save to the stick.)
    const NORMAL: LeaveBounds = LeaveBounds { flight_polls: SPAWN_FLIGHT_POLLS, seat_polls: SEAT_TEARDOWN_POLLS, publish: Some(LEAVE_PUBLISH_TIMEOUT), label: "close" };
    /// **The OS's end of session: it cannot.** It waits less: 1 s for flights (a seat still starting is not waited
    /// for), 1.5 s for seats (they are killed either way; the wait only proves it). D758: the export's 30 s share of the
    /// shutdown window and the result file's 6 s went with the save to the stick.
    const SHUTDOWN: LeaveBounds = LeaveBounds { flight_polls: 10, seat_polls: 15, publish: None, label: "shutdown" };
}

impl LeaveBounds {
    /// **R4-1: the longest this Leave can run once every bound in it has cut** — the two waits, and the publish where
    /// one is allowed. D758: the export and step 6 (the result file, with JOIN_RESULT_GRACE for NORMAL's unbounded
    /// retry) went with the save to the stick.
    fn worst_case(&self) -> Duration {
        SPAWN_FLIGHT_POLL * self.flight_polls
            + SEAT_TEARDOWN_POLL * self.seat_polls
            // D133: step 7. A shutdown that joins the keeper's close waits for the publish too, or it would release the
            // block with the push still running and read the close as unfinished.
            + self.publish.unwrap_or(Duration::ZERO)
    }

    /// When the Leave is ended whatever it is stuck on: its two waits and a grace. Not `worst_case`, whose publish the Leave does
    /// not run.
    fn stuck_after(&self) -> Duration {
        SPAWN_FLIGHT_POLL * self.flight_polls + SEAT_TEARDOWN_POLL * self.seat_polls + closing::STUCK_GRACE
    }
}

/// End this process now, with nothing run on the way out: an ordinary exit can wait on the very thing that is stuck. A seat not yet
/// ended loses its console with the process.
fn end_process() {
    use windows::Win32::System::Threading::{GetCurrentProcess, TerminateProcess};
    unsafe {
        let _ = TerminateProcess(GetCurrentProcess(), 0);
    }
}

/// The main window's close request (`WindowEvent::CloseRequested`), already prevented by the caller. The first request
/// starts the Leave off the event loop; every later one only says the close is already running.
fn leave_close_requested(app: &AppHandle) {
    match LEAVE_PHASE.compare_exchange(LEAVE_IDLE, LEAVE_RUNNING, Ordering::SeqCst, Ordering::SeqCst) {
        Ok(_) => {
            let app = app.clone();
            std::thread::spawn(move || leave_run(&app, LeaveBounds::NORMAL));
        }
        // D758: RUNNING is the only phase past IDLE ('use-button' was SHOWN's, removed with the stick's result screen).
        Err(_) => {
            let _ = app.emit("leave", serde_json::json!({ "phase": "busy" }));
        }
    }
}

// ---------------------------------------------------------------------------------------------------------------------------
// D317 (pane B; plan `exo_memory/loop/plan_close_confirm_2026-10-13.md`): THE WINDOW'S X ASKS BEFORE IT ENDS WORKING SEATS. The
// keeper, 14:08: "if any seat or shell is working, and X is pressed, ask again yes or no you know before close". Before, the X
// went straight into `leave_close_requested`, which ends every seat.

/// The seats whose gate is not Ready, in the order given, or None when the X may close as today (every seat Ready, or no seats).
/// Unknown counts as working (fail-safe): Stale, Unstamped and Contradicted ask exactly as Working does. L304 (E): Interrupted does
/// not ask: its turn ended by an interrupt the transcript recorded, so it is at its prompt, as Ready is.
fn close_needs_confirm(seats: &[(String, PaneGate)]) -> Option<Vec<(String, PaneGate)>> {
    let working: Vec<(String, PaneGate)> = seats.iter().filter(|(_, g)| !matches!(g, PaneGate::Ready | PaneGate::Interrupted)).cloned().collect();
    if working.is_empty() { None } else { Some(working) }
}

#[derive(Debug, PartialEq, Eq, Clone, Copy)]
enum CloseRoute {
    /// A Leave is under way: today's path, which answers "busy".
    Leave,
    /// A check is in flight, or the question went out under CLOSE_ASK_HOLD ago: this X adds nothing.
    Swallow,
    /// Read the seats' gates and either ask or close.
    Check,
}

/// How long after the question goes out a further X is swallowed. The contract (`close-confirm`, `leave_confirmed`) has no
/// signal for [Keep working], which "does nothing at all", so the app cannot know the question was dismissed: a guard that held
/// until an answer would swallow every X after a [Keep working] for good. So the guard stops STACKING (a double click, a held
/// key) and a later X asks again; the modal treats a repeat `close-confirm` as a refresh. A judgement, not a measurement.
const CLOSE_ASK_HOLD: Duration = Duration::from_secs(2);

/// What an X on the main window does, from the Leave's phase, whether a check is in flight, and how long ago the question went out.
fn close_route(leave_idle: bool, checking: bool, since_asked: Option<Duration>) -> CloseRoute {
    if !leave_idle {
        return CloseRoute::Leave;
    }
    if checking || since_asked.is_some_and(|d| d < CLOSE_ASK_HOLD) {
        return CloseRoute::Swallow;
    }
    CloseRoute::Check
}

/// A check is in flight: set by the X that starts it, cleared when it has asked or handed over to the Leave.
static CLOSE_CHECKING: AtomicBool = AtomicBool::new(false);
/// When the question last went out (CLOSE_ASK_HOLD).
static CLOSE_ASKED_AT: Mutex<Option<Instant>> = Mutex::new(None);

/// Every seat's gate, the way the inbox and keep-warm read it (`pane_state`), labelled by the seat's name when it has one
/// (PaneNames), else its short id. Sorted, so the question lists the seats in a stable order.
fn close_seat_gates(app: &AppHandle) -> Vec<(String, PaneGate)> {
    seat_gates(&app.state::<Panes>().0, &app.state::<PaneNames>(), &app.state::<PaneEmus>(), closing::ANSWER_LIMIT)
}

/// The label a seat gets when it, or the list of seats, cannot be read in time.
fn not_answering(what: &str) -> String {
    format!("{what} (not answering)")
}

/// `close_seat_gates` over its three locks. A seat's screen lock, or the seats' own, can be held for good behind a write that never
/// returns, so none is waited for past `limit`: that seat is named as not answering, and counts as working (Unstamped, unknown).
fn seat_gates<S>(panes: &Mutex<HashMap<String, S>>, names: &PaneNames, emus: &PaneEmus, limit: Duration) -> Vec<(String, PaneGate)> {
    let Some(mut ids) = closing::lock_within(panes, limit).map(|m| m.keys().cloned().collect::<Vec<String>>()) else {
        return vec![(not_answering("the seats"), PaneGate::Unstamped)];
    };
    ids.sort();
    let names = closing::lock_within(&names.0, limit).map(|m| m.clone()).unwrap_or_default();
    let end = Instant::now() + limit;   // one limit for every screen together: two stuck seats are not two waits
    ids.into_iter()
        .map(|pane| {
            let label = names.iter().filter(|(_, id)| **id == pane).map(|(n, _)| n.clone()).min().unwrap_or_else(|| short_id(&pane).to_string());
            let left = || end.saturating_duration_since(Instant::now());
            let free = closing::lock_within(&emus.0, left())
                .map(|m| m.get(&pane).cloned())
                .is_some_and(|emu| emu.map_or(true, |e| closing::lock_within(&e, left()).is_some()));
            if free { (label, pane_state(emus, &pane).0) } else { (not_answering(&label), PaneGate::Unstamped) }
        })
        .collect()
}

/// A line in the app's log, written apart: a disk that hangs, or a data folder that cannot be named, must not hold the close.
fn close_log(line: String) {
    drop(closing::read_apart(move || plog(&line)));
}

/// One look of the auto-scribe: it fires when 6 or more new turns have piled up and 3 minutes have passed since the end of the
/// last call, one that failed included. Without that a limit or a lost network started a model call every 20 seconds.
fn auto_distill_tick(new: usize, now: u64, last_ms: &mut u64, distill: impl FnOnce() -> Result<usize, String>, clock: impl FnOnce() -> u64, say: impl FnOnce(&str)) {
    if new < 6 || now.saturating_sub(*last_ms) < 180_000 {
        return;
    }
    let got = harvest_guard::guarded(distill).unwrap_or_else(|why| Err(format!("it panicked: {why}")));
    *last_ms = clock();
    if let Err(why) = got {
        say(&format!("auto-scribe FAILED, its turns are tried again in 3 minutes or later: {why}"));
    }
}

/// One item of a loop that serves the room: a panic costs that item, is said, and the loop goes on to the next.
fn one_of_the_loop(name: &str, item: impl FnOnce(), say: impl FnOnce(String)) {
    if let Err(why) = harvest_guard::guarded(item) {
        let _ = harvest_guard::guarded(|| say(format!("{name} FAILED: a panic ended this one, and the next is served: {why}")));
    }
}

/// Run the page's commands off the main thread, in the order they came. One of them can block for good (a write to a seat that has
/// stopped reading), and the window's X is delivered on the main thread. The question's own two commands are answered at once.
fn off_the_main_thread(handler: impl Fn(tauri::ipc::Invoke<tauri::Wry>) -> bool + Send + Sync + 'static) -> impl Fn(tauri::ipc::Invoke<tauri::Wry>) -> bool + Send + Sync + 'static {
    let handler = Arc::new(handler);
    let apart = handler.clone();
    let line = closing::Line::new(
        move |invoke: tauri::ipc::Invoke<tauri::Wry>| {
            let (name, resolver) = (invoke.message.command().to_string(), invoke.resolver.clone());
            match harvest_guard::guarded(|| apart(invoke)) {
                Ok(true) => {}
                Ok(false) => resolver.reject(format!("Command {name} not found")),
                Err(why) => {
                    resolver.reject(format!("{name} failed: {why}"));
                    close_log(format!("COMMAND {name} PANICKED: {why}"));
                }
            }
        },
        |why| close_log(format!("COMMAND LINE PANICKED: {why}")),
    );
    let line = PAGE_COMMANDS.get_or_init(|| line);
    move |invoke| {
        if CLOSE_COMMANDS.contains(&invoke.message.command()) {
            return handler(invoke);
        }
        line.put(invoke);
        true
    }
}
static PAGE_COMMANDS: std::sync::OnceLock<closing::Line<tauri::ipc::Invoke<tauri::Wry>>> = std::sync::OnceLock::new();
const CLOSE_COMMANDS: [&str; 2] = ["leave_confirmed", "close_confirm_shown"];

/// The question the page was last sent, and the last one it said it is showing (`close_confirm_shown`).
static CLOSE_ASK: AtomicU64 = AtomicU64::new(0);
static CLOSE_ASK_SHOWN: AtomicU64 = AtomicU64::new(0);

/// The page shows question `ask`: its buttons answer it, so the box is not needed.
#[tauri::command]
fn close_confirm_shown(ask: u64) {
    CLOSE_ASK_SHOWN.fetch_max(ask, Ordering::SeqCst);
}

/// The question in a box of Windows' own, for when the page does not show it. It needs neither the page nor the event loop.
/// None: the box could not be shown.
fn close_box(words: &str) -> Option<bool> {
    use windows::core::PCWSTR;
    use windows::Win32::UI::WindowsAndMessaging::{MessageBoxW, IDYES, MB_DEFBUTTON2, MB_ICONWARNING, MB_SETFOREGROUND, MB_TOPMOST, MB_YESNO};
    let wide = |s: &str| s.encode_utf16().chain(std::iter::once(0)).collect::<Vec<u16>>();
    let (body, title) = (wide(words), wide("Close Consonance?"));
    let r = unsafe { MessageBoxW(None, PCWSTR(body.as_ptr()), PCWSTR(title.as_ptr()), MB_YESNO | MB_ICONWARNING | MB_DEFBUTTON2 | MB_SETFOREGROUND | MB_TOPMOST) };
    if r.0 == 0 { None } else { Some(r == IDYES) }
}

/// THE MAIN WINDOW'S X (D317), already prevented by the caller. During a Leave: today's path ("busy"). Otherwise read every
/// seat's gate OFF the event loop (the emulators' locks are the PTY readers' too) and either ask with `close-confirm` or, when
/// nothing is working, run today's Leave. A second X while the check runs, or just after the question, adds nothing.
fn close_on_x(app: &AppHandle) {
    let since = harvest_guard::recover(CLOSE_ASKED_AT.lock()).map(|t| t.elapsed());
    match close_route(LEAVE_PHASE.load(Ordering::SeqCst) == LEAVE_IDLE, CLOSE_CHECKING.load(Ordering::SeqCst), since) {
        CloseRoute::Leave => leave_close_requested(app),
        CloseRoute::Swallow => close_log("CLOSE X — swallowed: the question is being asked or was just asked".into()),
        CloseRoute::Check => {
            if CLOSE_CHECKING.compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst).is_err() {
                return;
            }
            let app = app.clone();
            std::thread::spawn(move || {
                // Whatever happens in here, a panic included, the next X is heard.
                let _over = sync_launch::OnDrop::new(|| CLOSE_CHECKING.store(false, Ordering::SeqCst));
                // Read apart and side by side: nothing below can keep the question from being asked.
                let (a, b) = (app.clone(), app.clone());
                let seats = closing::read_apart(move || close_seat_gates(&a));
                let waiting = closing::read_apart(move || messages_waiting(b.state::<Inbox>(), b.state::<PaneNames>()).into_iter().map(|r| (r.label, r.count)).collect::<Vec<_>>());
                let compacting = closing::read_apart(move || {
                    close_small::close_compacting(close_small_read_progress().map(|p| close_small::to_go(&p)), CLOSE_SMALL_IN_FLIGHT.load(Ordering::SeqCst))
                });
                let seats = seats.within(closing::READING_LIMIT).unwrap_or_else(|| vec![(not_answering("the seats"), PaneGate::Unstamped)]);
                // L221: a compaction run with seats to go asks too, even with every seat ready ("Compacting is still running").
                // A's read, line (b), ruled 13:28Z: a run this session started and has not ended asks even when its ledger cannot be read.
                // A ledger that does not answer says nothing about a run: then only the app's own flag counts.
                let compacting = compacting.within(closing::ANSWER_LIMIT).unwrap_or_else(|| close_small::close_compacting(None, CLOSE_SMALL_IN_FLIGHT.load(Ordering::SeqCst)));
                let working = close_needs_confirm(&seats);
                let going = closing::Going {
                    working: working.iter().flatten().map(|(l, g)| (l.clone(), gate_word(*g))).collect(),
                    compacting,
                    waiting: waiting.within(closing::ANSWER_LIMIT),
                };
                if !(close_small::close_must_ask(working.is_some(), compacting) || going.messages_must_ask()) {
                    close_log(format!("CLOSE X — {} seat(s), none working, no message waiting: the Leave runs as before", seats.len()));
                    leave_close_requested(&app);
                    return;
                }
                *harvest_guard::recover(CLOSE_ASKED_AT.lock()) = Some(Instant::now());
                close_log(format!(
                    "CLOSE X — asked: {} working ({}); compacting to go {} (unknown: a run in flight the ledger cannot count); messages waiting {}",
                    going.working.len(),
                    going.working.iter().map(|(l, g)| format!("{l}={g}")).collect::<Vec<_>>().join(", "),
                    compacting.map_or("unknown".to_string(), |n| n.to_string()),
                    going.waiting.as_ref().map_or("unread".to_string(), |w| w.iter().map(|(l, n)| format!("{l}={n}")).collect::<Vec<_>>().join(", "))
                ));
                let ask = CLOSE_ASK.fetch_add(1, Ordering::SeqCst) + 1;
                let rows: Vec<serde_json::Value> = going.working.iter().map(|(l, g)| serde_json::json!({ "label": l, "gate": g })).collect();
                let show = || {
                    let _ = app.emit("close-confirm", serde_json::json!({ "working": rows, "compacting": compacting, "waiting": going.waiting_json(), "ask": ask }));
                    // An X from the taskbar can come while the window is minimised: the question must be where he can see it.
                    if let Some(w) = app.get_webview_window("main") {
                        let _ = w.unminimize();
                        let _ = w.set_focus();
                    }
                };
                // [Close] on the page starts the Leave, so a Leave under way has been answered too.
                let shown = || CLOSE_ASK_SHOWN.load(Ordering::SeqCst) >= ask || LEAVE_PHASE.load(Ordering::SeqCst) != LEAVE_IDLE;
                let box_answer = || {
                    close_log("CLOSE X — the page did not show the question: Windows' own box asks it".into());
                    close_box(&going.words())
                };
                match closing::ask(show, shown, closing::PAGE_LIMIT, box_answer) {
                    closing::Asked::OnPage => {}
                    closing::Asked::Keep => close_log("CLOSE X — the box: keep working".into()),
                    closing::Asked::Close => {
                        close_log("CLOSE X — the box: close".into());
                        leave_close_requested(&app);
                    }
                }
            });
        }
    }
}

/// [Close] in the question (D317): today's Leave path, unchanged. A second call meets the Leave already running ("busy").
#[tauri::command]
fn leave_confirmed(app: AppHandle) {
    close_log("CLOSE CONFIRMED — the keeper chose [Close] with seats working".into());
    leave_close_requested(&app);
}

/// The `gate` word in `close-confirm`'s `working` rows.
fn gate_word(g: PaneGate) -> &'static str {
    match g {
        PaneGate::Ready => "ready",
        PaneGate::Working => "working",
        PaneGate::Stale => "stale",
        PaneGate::Interrupted => "interrupted",
        PaneGate::Unstamped => "unstamped",
        PaneGate::Contradicted => "contradicted",
    }
}

/// §2.2, in order: wait for spawns in flight (0), end every seat and wait (1), exit (2). D757 removed what followed the
/// wait (find the stick, save, write the result, show it, publish at close), which only ever ran past a stick.
fn leave_run(app: &AppHandle, b: LeaveBounds) {
    // Before anything that can stick: a lock never released, a console that will not close, an event loop that no longer turns.
    closing::end_by(b.stuck_after(), move || {
        let said = closing::read_apart(move || plog(&format!("LEAVE({}) STUCK — not over after {} s: the process is ended as it stands", b.label, b.stuck_after().as_secs())));
        let _ = said.within(Duration::from_secs(1));   // the log's disk may be what is stuck
        end_process();
    });
    // 0 · §2.9 B2-1: THE PHASE IS ALREADY SET (leave_close_requested), so no new spawn can pass the funnel. Wait for the
    //     ones that passed before it to land in Panes, THEN drain — or the drain misses a seat still being started.
    let in_flight = sync_launch::await_flights(&SPAWNS_IN_FLIGHT, b.flight_polls, &mut || std::thread::sleep(SPAWN_FLIGHT_POLL));
    if in_flight > 0 {
        plog(&format!("LEAVE({}) SPAWNS {in_flight} still in flight at the {} ms bound — the drain goes on without them, so a seat still starting may outlive this close", b.label, b.flight_polls as u64 * SPAWN_FLIGHT_POLL.as_millis() as u64));
    }
    // 1 · END EVERY SEAT. Out of the map, killed, and DROPPED before the wait: a held killer is an open handle to the
    //     process. Every seat is killed before any is dropped, and each is dropped apart: one console that blocks as it
    //     closes keeps neither the other seats alive nor the app open. The kill's return value is discarded unread — on Windows it is inverted (§2.7 D-1).
    // B7: NOT `.unwrap()`. Row 5 already treats this same mutex as poisonable, and a panic here on the shutdown path
    // would kill the Leave thread with the block reason still held. One mutex, one policy: harvest_guard::recover.
    let mut sessions: Vec<(String, PtySession)> = harvest_guard::recover(app.state::<Panes>().0.lock()).drain().collect();
    let mut seats = Vec::with_capacity(sessions.len());
    for (pane, s) in sessions.iter_mut() {
        let _ = s.killer.kill();
        seats.push(sync_launch::SeatProc { pane: pane.clone(), pid: s.pid, image: s.image.take() });
    }
    closing::drop_apart(sessions);
    let t0 = Instant::now();
    let alive = sync_launch::await_seats(&seats, b.seat_polls, &proc_listed, &mut || std::thread::sleep(SEAT_TEARDOWN_POLL));
    plog(&format!(
        "LEAVE SEATS {} killed, {} still running after {} ms{}",
        seats.len(),
        alive.len(),
        t0.elapsed().as_millis(),
        if alive.is_empty() { String::new() } else { format!(": {}", alive.join(", ")) }
    ));

    // What the page asked for before the close is still done (a save can stand behind a slow command); a stuck one is not waited out.
    if !PAGE_COMMANDS.get().map_or(true, |l| l.settled(closing::COMMANDS_LIMIT)) {
        plog(&format!("LEAVE({}) COMMANDS — not all of the page's commands had run after {} s", b.label, closing::COMMANDS_LIMIT.as_secs()));
    }

    // 2 · D757: there is no stick and so no save. With every seat ended, exit as an ordinary close always has.
    app.exit(0);
}

/// D133: run `consonance/tools/close.js` (the state publish: `state-sync --push` through its gates, then `git push`, then
/// the remote asked what it holds) under `timeout`, and turn what it did into what the Leave window shows. No window, ever
/// (P-NO-CONSOLE): the same NO_WINDOW as the stick export. Both streams are read on their own threads, so a long output
/// cannot fill a pipe and read here as a timeout.
///
/// D757, 2026-12-21: CALLED FROM NOWHERE. The publish ran only on a close that found a stick (step 7 of the old Leave),
/// and D757 removed the stick's save. Kept, with `publish_outcome`, as a dated trace for the keeper's word: wire it into
/// the ordinary close, or delete it (his D133 ruling put it there, so that call is his).
#[allow(dead_code)]
fn run_publish(timeout: Duration) -> serde_json::Value {
    let Some(script) = repo_root().map(|r| r.join("consonance").join("tools").join("close.js")).filter(|p| p.is_file()) else {
        return publish_outcome(None, "", "", false, Some("consonance/tools/close.js is not on disk in this checkout, so nothing was published".into()));
    };
    let spawned = Command::new("node")
        .arg(&script)
        .env("CONSONANCE_DATA", data_dir())
        .creation_flags(NO_WINDOW)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn();
    let mut child = match spawned {
        Ok(c) => c,
        Err(e) => return publish_outcome(None, "", "", false, Some(format!("could not start node ({e}), so nothing was published"))),
    };
    let read = |p: Option<Box<dyn Read + Send>>| std::thread::spawn(move || {
        let mut s = String::new();
        if let Some(mut p) = p { let _ = p.read_to_string(&mut s); }
        s
    });
    let out = read(child.stdout.take().map(|p| Box::new(p) as Box<dyn Read + Send>));
    let err = read(child.stderr.take().map(|p| Box::new(p) as Box<dyn Read + Send>));
    let started = Instant::now();
    let (code, timed_out, wait_err) = loop {
        match child.try_wait() {
            Ok(Some(st)) => break (st.code(), false, None),
            Ok(None) if started.elapsed() > timeout => {
                let _ = child.kill();
                let _ = child.wait();
                break (None, true, None);
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(200)),
            Err(e) => break (None, false, Some(format!("waiting on node failed ({e})"))),
        }
    };
    let (o, e) = (out.join().unwrap_or_default(), err.join().unwrap_or_default());
    publish_outcome(code, &o, &e, timed_out, wait_err)
}

/// D133, the pure half: close.js's exit code and lines -> the outcome the window shows. It PARSES only its two success
/// lines (`published: <branch> <to> -> origin (was <from>)` and `nothing to publish: the remote is already at <sha>`); every
/// other exit is shown as close.js said it, stdout then stderr, verbatim. Outcomes:
///   PUBLISHED { from, to }  ·  UNCHANGED { at }  ·  CLOSED (a clean exit with neither line)  ·  REFUSED { code }  ·
///   TIMED_OUT  ·  FAILED (could not start, or could not be waited on). Every one carries `text`.
/// D757: called only by `run_publish`, which is called from nowhere (see there).
#[allow(dead_code)]
fn publish_outcome(code: Option<i32>, stdout: &str, stderr: &str, timed_out: bool, failed: Option<String>) -> serde_json::Value {
    let both = || [stdout.trim_end(), stderr.trim_end()].iter().filter(|s| !s.is_empty()).cloned().collect::<Vec<_>>().join("\n");
    if let Some(why) = failed {
        return serde_json::json!({ "outcome": "FAILED", "text": why });
    }
    if timed_out {
        return serde_json::json!({ "outcome": "TIMED_OUT", "text": format!("close.js did not finish within its bound and was stopped, so nothing is confirmed published. Its output so far:\n{}", both()) });
    }
    if code == Some(0) {
        for l in stdout.lines() {
            let t = l.trim();
            if let Some(rest) = t.strip_prefix("published: ") {
                // "<branch> <to> -> origin (was <from>)"
                let w: Vec<&str> = rest.split_whitespace().collect();
                if w.len() >= 5 && w[2] == "->" && w[4] == "(was" {
                    let from = w.get(5).map(|s| s.trim_end_matches(')')).unwrap_or("");
                    return serde_json::json!({ "outcome": "PUBLISHED", "branch": w[0], "to": w[1], "from": from, "text": t });
                }
            }
            if let Some(at) = t.strip_prefix("nothing to publish: the remote is already at ") {
                return serde_json::json!({ "outcome": "UNCHANGED", "at": at.trim(), "text": t });
            }
        }
        let last = stdout.lines().map(str::trim).filter(|l| !l.is_empty()).last().unwrap_or("close.js exited 0 and printed nothing");
        return serde_json::json!({ "outcome": "CLOSED", "text": last });
    }
    serde_json::json!({ "outcome": "REFUSED", "code": code, "text": both() })
}

// ── P-LEAVE-3 ROW 4 (D-6): THE OS ENDS THE SESSION ────────────────────────────────────────────────────────────────
// It happened on D on 2026-09-15: Windows Update restarted the machine at 19:58:51 (event 1074) with the stick in, and
// no LEAVE record exists for that session. tao raises CloseRequested for WM_CLOSE only, so the app never heard it.
//
// WHAT THE DOCUMENTATION GUARANTEES, AND WHAT IT DOES NOT (learn.microsoft.com, WM_QUERYENDSESSION;
// ShutdownBlockReasonCreate/Destroy; "Shutdown Changes for Windows Vista", all read 2026-09-15):
//   · "Applications can delay responding to WM_QUERYENDSESSION for 5 seconds, then the system allows the user to
//     continue or cancel shutdown." So 5 s is the answer budget, not the work budget: this proc answers at once and
//     does the work on another thread.
//   · "the system does not allow console applications or applications WITHOUT A VISIBLE WINDOW to cancel shutdown.
//     These applications are automatically terminated if they do not respond ... or if they return FALSE." THAT IS
//     WHY THIS SUBCLASSES THE APP'S OWN WINDOW instead of opening a hidden one: a hidden window's FALSE is not a
//     block, it is a death sentence with a 5 s stay.
//   · ShutdownBlockReasonCreate and ...Destroy "can only be called from the thread that created the window" — so both
//     run inside this proc, on tao's UI thread, and the Leave thread asks for the release by posting WM_LEAVE_DONE.
//   · "If an application returns FALSE ... it still appears in the shutdown UI", with the reason string, and the USER
//     decides. The reason is truncated after MAX_STR_BLOCKREASON, so it is one short sentence.
//   · "Applications cannot rely on being able to block shutdown." ENDSESSION_CRITICAL says the app is forced to shut
//     down; that answer is TRUE at once, and the Leave races the kill.
//   · NONE OF THIS VETOES A WINDOWS UPDATE RESTART. It buys the save a chance, and it is not the control that stops
//     tonight's cause — that one is a policy on the keeper's machine, and it is his to set.
static SHUTDOWN_APP: std::sync::OnceLock<AppHandle> = std::sync::OnceLock::new();
/// One fast Leave per session end, however many times Windows asks.
static SHUTDOWN_LEAVING: AtomicBool = AtomicBool::new(false);
/// Posted to the main window by the Leave thread when the save is done: the block is released on the UI thread, the
/// only thread allowed to release it.
const WM_LEAVE_DONE: u32 = windows::Win32::UI::WindowsAndMessaging::WM_APP + 0x51;

/// The reason shown on the shutdown screen, as the wide string Windows reads: it reads up to a zero, so the string ends
/// in one, and holds no other.
fn shutdown_block_reason() -> Vec<u16> {
    "Consonance is closing its seats.\0".encode_utf16().collect()
}

/// Tell Windows WHY the app asked for time. One short sentence: the system truncates it, and the keeper reads it on
/// the shutdown screen. Must run on the window's own thread.
fn block_shutdown(hwnd: windows::Win32::Foundation::HWND) {
    let reason = shutdown_block_reason();
    unsafe {
        if windows::Win32::System::Shutdown::ShutdownBlockReasonCreate(hwnd, windows::core::PCWSTR(reason.as_ptr())).is_err() {
            plog("SHUTDOWN the block reason was refused — the close runs anyway, with no claim on the OS");
        }
    }
}

/// The fast Leave, off the UI thread, then the release is ASKED FOR by posting to the window (its own thread is the
/// only one that may release it).
fn shutdown_leave(hwnd_raw: isize) {
    plog("SHUTDOWN the OS is ending the session — fast Leave (the seats), then the block is released");
    // R4-1: whether the process may exit when the block is released. True when THIS Leave ran; false when it joined a
    // Leave that was already running, which exits the app itself when it ends (D758; it once orphaned an export).
    // B7: a Cell, because the post below is a DROP GUARD that reads it on the way out — including an unwind.
    let exit_after = std::cell::Cell::new(true);
    // B7: installed BEFORE any work that could panic. Whatever happens next, the block gets released.
    let _post = sync_launch::OnDrop::new(|| unsafe {
        let _ = windows::Win32::UI::WindowsAndMessaging::PostMessageW(
            Some(windows::Win32::Foundation::HWND(hwnd_raw as *mut std::ffi::c_void)),
            WM_LEAVE_DONE,
            windows::Win32::Foundation::WPARAM(u32::from(exit_after.get()) as usize),
            windows::Win32::Foundation::LPARAM(0),
        );
    });
    if let Some(app) = SHUTDOWN_APP.get() {
        let app = app.clone();
        match LEAVE_PHASE.compare_exchange(LEAVE_IDLE, LEAVE_RUNNING, Ordering::SeqCst, Ordering::SeqCst) {
            // Nothing else is leaving: the one Leave, on the shutdown bounds.
            Ok(_) => leave_run(&app, LeaveBounds::SHUTDOWN),
            // **R4-1 (B1): the keeper's own close is already running, so this JOINS it.** No second Leave. D758: that
            // close ends by exiting the app itself (`leave_run`'s `app.exit(0)`, once its seats have ended), so the join
            // only waits, on THAT Leave's own worst case. If the process is still here when it has passed, the block is
            // released WITHOUT exiting: this thread does not end a close it did not start, and Windows ends the session
            // on its own schedule.
            Err(_) => {
                let t0 = Instant::now();
                let bound = LeaveBounds::NORMAL.worst_case();
                while t0.elapsed() < bound {
                    std::thread::sleep(Duration::from_millis(200));
                }
                exit_after.set(false);
                plog(&format!(
                    "SHUTDOWN a Leave was already running — joined it for {} s and it has not exited: releasing the block without exiting",
                    t0.elapsed().as_secs()
                ));
            }
        }
    } else {
        plog("SHUTDOWN no app handle yet — no seats to close");
    }
}

/// The subclass on the app's MAIN window. WM_QUERYENDSESSION: take the block, start the fast Leave, answer FALSE
/// ("not yet") — or TRUE at once when the end is ENDSESSION_CRITICAL, which cannot be blocked at all.
/// WM_LEAVE_DONE: release the block (this thread owns it) and exit, so the session can end.
unsafe extern "system" fn session_end_proc(
    hwnd: windows::Win32::Foundation::HWND,
    msg: u32,
    wparam: windows::Win32::Foundation::WPARAM,
    lparam: windows::Win32::Foundation::LPARAM,
    _id: usize,
    _data: usize,
) -> windows::Win32::Foundation::LRESULT {
    use windows::Win32::Foundation::LRESULT;
    use windows::Win32::UI::Shell::DefSubclassProc;
    use windows::Win32::UI::WindowsAndMessaging::{ENDSESSION_CRITICAL, WM_ENDSESSION, WM_QUERYENDSESSION};
    let raw = hwnd.0 as isize;
    match msg {
        WM_QUERYENDSESSION => {
            let critical = (lparam.0 as u32) & ENDSESSION_CRITICAL != 0;
            if !SHUTDOWN_LEAVING.swap(true, Ordering::SeqCst) {
                if !critical {
                    block_shutdown(hwnd);
                }
                std::thread::spawn(move || shutdown_leave(raw));
            }
            plog(&format!("SHUTDOWN WM_QUERYENDSESSION lparam={:#x} critical={critical} — answering {}", lparam.0, if critical { "TRUE" } else { "FALSE (not yet)" }));
            // FALSE only when a block is allowed: a forced end is answered at once, and the Leave races it.
            if critical { LRESULT(1) } else { LRESULT(0) }
        }
        WM_LEAVE_DONE => {
            unsafe {
                let _ = windows::Win32::System::Shutdown::ShutdownBlockReasonDestroy(hwnd);
            }
            // R4-1: the Leave says whether exiting is safe. wparam 0 means a Leave that was already running has not
            // finished — the block goes back, the process stays, and Windows ends the session when it decides to.
            if wparam.0 != 0 {
                plog("SHUTDOWN block released — exiting so the session can end");
                std::process::exit(0);
            }
            // ...and this session end is OVER, so the next one must be able to ask again. Without this the guard
            // stays latched: every later WM_QUERYENDSESSION would be answered FALSE with no block and no way out.
            SHUTDOWN_LEAVING.store(false, Ordering::SeqCst);
            plog("SHUTDOWN block released, but the close that was already running has not exited — NOT exiting; a later session end will ask again");
            LRESULT(0)
        }
        WM_ENDSESSION => {
            // The session IS ending. Nothing may block now; the Leave either finished or is about to be killed. Nothing tells the
            // next launch which: the one trace is whether persist.log has this Leave's LEAVE SEATS row.
            plog(&format!("SHUTDOWN WM_ENDSESSION ending={} — the session is over", wparam.0 != 0));
            // R4-3 (B3): tao handles this message (tao-0.35.3 event_loop.rs:2384-2392, loop_destroyed on wParam
            // TRUE). This subclass runs BEFORE tao's proc, so swallowing it would skip that teardown.
            DefSubclassProc(hwnd, msg, wparam, lparam)
        }
        _ => DefSubclassProc(hwnd, msg, wparam, lparam),
    }
}

/// Put the subclass on the main window. Runs in setup, on the UI thread, which is the thread that created it.
fn watch_session_end(app: &AppHandle) {
    use windows::Win32::UI::Shell::SetWindowSubclass;
    let Some(win) = app.get_webview_window("main") else {
        plog("SHUTDOWN WATCH not started — no main window; an OS restart will run no Leave");
        return;
    };
    let hwnd = match win.hwnd() {
        Ok(h) => windows::Win32::Foundation::HWND(h.0 as *mut std::ffi::c_void),
        Err(e) => {
            plog(&format!("SHUTDOWN WATCH not started — no window handle ({e}); an OS restart will run no Leave"));
            return;
        }
    };
    let ok = unsafe { SetWindowSubclass(hwnd, Some(session_end_proc), 1, 0) };
    if ok.as_bool() {
        plog("SHUTDOWN WATCH on the main window: the OS's end of session now runs the Leave");
    } else {
        plog("SHUTDOWN WATCH not started — the subclass was refused; an OS restart will run no Leave");
    }
}

// ── P-LEAVE-3 ROW 5: THE KEEP-AWAKE HOLD ──────────────────────────────────────────────────────────────────────────
// At the keeper's word, 2026-09-15 22:17. While a seat is live the machine does not go to IDLE SLEEP. The DISPLAY is
// not held, so the screen still sleeps. It is not a veto over anything: no application can stop a Windows restart.
const KEEP_AWAKE_POLL: Duration = Duration::from_secs(2);

/// **R5-2: is this machine on mains power?** Some(true) = AC, Some(false) = battery, None = Windows would not say
/// (ACLineStatus 255, or the call failed). None is not AC, so the hold is not taken on an answer nobody gave.
fn ac_line_status() -> Option<bool> {
    use windows::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
    let mut st = SYSTEM_POWER_STATUS::default();
    if unsafe { GetSystemPowerStatus(&mut st) }.is_err() {
        return None;
    }
    // 1 = online, 0 = running on the battery, 255 = unknown. Only the first is AC.
    if st.ACLineStatus == 1 {
        Some(true)
    } else if st.ACLineStatus == 0 {
        Some(false)
    } else {
        None
    }
}

/// ONE long-lived thread, because Windows drops an ES_CONTINUOUS state when the thread that set it exits. It asks
/// sync_launch::keep_awake_transition what to do, so the rule is tested without Windows.
fn keep_awake_thread(app: AppHandle) {
    use windows::Win32::System::Power::{SetThreadExecutionState, ES_CONTINUOUS, ES_SYSTEM_REQUIRED, EXECUTION_STATE};
    let mut held = false;
    loop {
        let seats = app.try_state::<Panes>().map_or(0, |p| harvest_guard::recover(p.0.lock()).len());
        // A RUNNING LEAVE COUNTS AS WORK. leave_run drains Panes before it saves, so seats reach 0 at the moment the
        // export starts — and that export is the longest thing this app does. Without this line the hold would be
        // dropped exactly when it is most needed.
        // R5-2: EVERY POLL, so unplugging releases the hold and plugging in re-takes it while the seats are live.
        // The latency is one KEEP_AWAKE_POLL (2 s), which is the re-evaluation this ruling asks for.
        let ac = ac_line_status();
        let work = sync_launch::keep_awake_work(seats, LEAVE_PHASE.load(Ordering::SeqCst) == LEAVE_RUNNING, ac);
        if let Some(hold) = sync_launch::keep_awake_transition(held, work) {
            let prev = if hold {
                unsafe { SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED) }
            } else {
                unsafe { SetThreadExecutionState(ES_CONTINUOUS) }
            };
            // R4-5 (B6): record the hold from the CALL, never from the answer. Whether a SUCCESS can return 0 is
            // not documented either way; if it can, reading 0 as failure would leave this thread believing it holds
            // nothing while the OS holds the state — and nothing would ever release it.
            held = hold;
            if prev == EXECUTION_STATE(0) {
                plog(&format!("KEEP AWAKE the OS answered 0 to {} — treated as taken so the release still runs; idle sleep may be unchanged", if hold { "the hold" } else { "the release" }));
            } else {
                plog(&format!(
                    "KEEP AWAKE {} — {seats} seat(s) live, {work} unit(s) of work, power {}; idle sleep {} (the screen still sleeps)",
                    if hold { "held" } else { "released" },
                    match ac { Some(true) => "AC", Some(false) => "battery", None => "unknown (not AC)" },
                    if hold { "held off" } else { "as the OS decides" }
                ));
            }
        }
        std::thread::sleep(KEEP_AWAKE_POLL);
    }
}

/// §2.7 D-4: the launch's look at LEAVE_* files, after `set_dirs` and before this launch's own waiter starts. Removes
/// only what `sync_launch::leave_cleanup` says is stale; a launch with no LEAVE_* file does nothing and writes no row.
fn leave_cleanup_at_launch() {
    let data = data_dir();
    let plan = sync_launch::leave_cleanup(&data, &proc_listed);
    for (f, why) in &plan.keep {
        plog(&format!("LEAVE FILE KEPT {} — {why}", f.display()));
    }
    for (f, why) in &plan.remove {
        match fs::remove_file(f) {
            Ok(()) => plog(&format!("LEAVE FILE STALE removed {} — {why}", f.display())),
            Err(e) => plog(&format!("LEAVE FILE STALE {} could not be removed ({e}) — {why}", f.display())),
        }
    }
}

#[cfg(test)]
mod close_confirm_tests {
    use super::*;

    fn seats(gs: &[(&str, PaneGate)]) -> Vec<(String, PaneGate)> { gs.iter().map(|(l, g)| (l.to_string(), *g)).collect() }

    #[test]
    fn every_seat_ready_closes_as_today() {
        assert_eq!(close_needs_confirm(&seats(&[("A", PaneGate::Ready), ("librarian", PaneGate::Ready)])), None);
    }

    #[test]
    fn no_seats_closes_as_today() {
        assert_eq!(close_needs_confirm(&[]), None);
    }

    #[test]
    fn each_gate_that_is_not_ready_asks_and_names_the_seat() {
        for g in [PaneGate::Working, PaneGate::Stale, PaneGate::Unstamped, PaneGate::Contradicted] {
            assert_eq!(close_needs_confirm(&seats(&[("A", PaneGate::Ready), ("C", g)])), Some(seats(&[("C", g)])), "{g:?} must ask");
        }
    }

    #[test]
    fn the_question_names_every_working_seat_in_order_and_no_ready_one() {
        let s = seats(&[("A", PaneGate::Working), ("B", PaneGate::Ready), ("librarian", PaneGate::Unstamped), ("E", PaneGate::Ready)]);
        assert_eq!(close_needs_confirm(&s), Some(seats(&[("A", PaneGate::Working), ("librarian", PaneGate::Unstamped)])));
    }

    #[test]
    fn an_x_during_the_leave_keeps_todays_busy() {
        assert_eq!(close_route(false, false, None), CloseRoute::Leave);
        assert_eq!(close_route(false, true, Some(Duration::from_millis(100))), CloseRoute::Leave);
    }

    #[test]
    fn a_second_x_while_the_check_runs_or_just_after_the_question_does_not_stack() {
        assert_eq!(close_route(true, true, None), CloseRoute::Swallow);
        assert_eq!(close_route(true, false, Some(CLOSE_ASK_HOLD - Duration::from_millis(1))), CloseRoute::Swallow);
    }

    #[test]
    fn an_x_with_nothing_pending_checks_and_a_later_x_after_keep_working_asks_again() {
        assert_eq!(close_route(true, false, None), CloseRoute::Check);
        assert_eq!(close_route(true, false, Some(CLOSE_ASK_HOLD)), CloseRoute::Check);
    }

    #[test]
    fn the_gate_words_are_the_contracts() {
        let w: Vec<_> = [PaneGate::Ready, PaneGate::Working, PaneGate::Stale, PaneGate::Unstamped, PaneGate::Contradicted].into_iter().map(gate_word).collect();
        assert_eq!(w, ["ready", "working", "stale", "unstamped", "contradicted"]);
    }

    // ---- the seats' gates, when something is stuck ----
    const LIMIT: Duration = Duration::from_millis(100);

    /// Three seats, one named, over the real locks. A seat with no screen reads as unknown, which counts as working.
    struct Seats { panes: Arc<Mutex<HashMap<String, ()>>>, names: Arc<PaneNames>, emus: Arc<PaneEmus> }
    fn three_seats() -> Seats {
        let ids = ["close-test-1", "close-test-2", "close-test-3"];
        let emu = || Arc::new(Mutex::new(EmuState { parser: vt100::Parser::new(EMU_ROWS, EMU_COLS, 0), last_byte: Instant::now() }));
        Seats {
            panes: Arc::new(Mutex::new(ids.iter().map(|i| (i.to_string(), ())).collect())),
            names: Arc::new(PaneNames(Mutex::new([("bravo".to_string(), ids[1].to_string())].into()))),
            emus: Arc::new(PaneEmus(Mutex::new(ids.iter().map(|i| (i.to_string(), emu())).collect()))),
        }
    }
    /// The labels, or None when the reading itself never came back.
    fn labels(s: &Seats) -> Option<Vec<String>> {
        let (p, n, e) = (s.panes.clone(), s.names.clone(), s.emus.clone());
        closing::read_apart(move || seat_gates(&p, &n, &e, LIMIT)).within(Duration::from_secs(10)).map(|v| v.into_iter().map(|(l, _)| l).collect())
    }
    fn poison<T: Send + 'static>(m: &Arc<Mutex<T>>) {
        let m = m.clone();
        let _ = std::thread::spawn(move || { let _g = m.lock().unwrap(); panic!("poison it") }).join();
    }

    #[test]
    fn every_seat_is_read_under_its_name_or_its_short_id() {
        let s = three_seats();
        assert_eq!(labels(&s), Some(vec![short_id("close-test-1").to_string(), "bravo".into(), short_id("close-test-3").to_string()]));
    }

    #[test]
    fn a_seat_whose_screen_is_held_for_good_is_named_and_the_others_are_still_read() {
        let s = three_seats();
        let stuck = s.emus.0.lock().unwrap()["close-test-2"].clone();
        let _held = stuck.lock().unwrap();
        assert_eq!(labels(&s), Some(vec![short_id("close-test-1").to_string(), "bravo (not answering)".into(), short_id("close-test-3").to_string()]));
    }

    #[test]
    fn seats_that_cannot_be_listed_are_asked_about_and_never_read_as_none() {
        let s = three_seats();
        let _held = s.panes.lock().unwrap();
        let (p, n, e) = (s.panes.clone(), s.names.clone(), s.emus.clone());
        let got = closing::read_apart(move || seat_gates(&p, &n, &e, LIMIT)).within(Duration::from_secs(10));
        assert_eq!(got.as_deref().and_then(close_needs_confirm), Some(seats(&[("the seats (not answering)", PaneGate::Unstamped)])));
    }

    #[test]
    fn a_seat_list_poisoned_by_a_panic_is_still_read() {
        let s = three_seats();
        poison(&s.panes);
        assert_eq!(labels(&s).map(|l| l.len()), Some(3), "working seats would be closed without a question");
    }

    #[test]
    fn a_leave_is_ended_only_after_its_own_waits_could_have_run() {
        for b in [LeaveBounds::NORMAL, LeaveBounds::SHUTDOWN] {
            let waits = SPAWN_FLIGHT_POLL * b.flight_polls + SEAT_TEARDOWN_POLL * b.seat_polls;
            assert!(b.stuck_after() > waits && b.stuck_after() <= Duration::from_secs(30), "{}: {:?}", b.label, b.stuck_after());
        }
    }

    #[test]
    fn the_leaves_deadline_is_set_before_anything_that_can_stick() {
        let b = body_of(&src(), concat!("fn leave_", "run(app: &AppHandle, b: LeaveBounds)"));
        let set = b.find("closing::end_by(b.stuck_after()").expect("the Leave sets no deadline");
        for sticks in ["await_flights(", "harvest_guard::recover(", "drop_apart(", "app.exit("] {
            assert!(set < b.find(sticks).unwrap_or_else(|| panic!("no {sticks} — re-point this test")), "{sticks} comes before the deadline");
        }
        assert!(b.contains("end_process()"), "the deadline does not end the process");
    }

    #[test]
    fn the_x_reads_the_waiting_messages_apart_and_the_page_can_say_it_asks() {
        let s = src();
        let b = body_of(&s, "fn close_on_x(app: &AppHandle)");
        assert!(b.contains("read_apart(move || messages_waiting(") && b.contains("going.messages_must_ask()") && b.contains("\"waiting\": going.waiting_json()"), "{b}");
        assert!(b.contains("sync_launch::OnDrop::new(|| CLOSE_CHECKING.store(false"), "a panic in the check would leave every later X unheard:\n{b}");
        assert!(b.contains("closing::ask(show, shown, closing::PAGE_LIMIT, box_answer)"), "{b}");
        let list = &s[s.rfind("tauri::generate_handler![").expect("handler list")..];
        assert!(list[..list.find("])").unwrap()].contains("close_confirm_shown"), "the page cannot say it shows the question");
    }

    #[test]
    fn nothing_between_the_x_and_the_leave_waits_for_the_log() {
        for f in ["fn close_on_x(app: &AppHandle)", "fn leave_confirmed("] {
            assert!(!body_of(&src(), f).contains(concat!("plo", "g(")), "{f} writes the log itself: a stuck disk would hold the close");
        }
    }

    #[test]
    fn the_leave_waits_for_the_pages_commands_before_it_exits() {
        let b = body_of(&src(), concat!("fn leave_", "run(app: &AppHandle, b: LeaveBounds)"));
        let waits = b.find(".settled(closing::COMMANDS_LIMIT)").expect("a save still in line is lost at the exit");
        assert!(waits < b.find("app.exit(").unwrap());
    }

    #[test]
    fn a_seat_that_blocks_a_command_does_not_block_the_x() {
        let s = src();
        assert!(s.contains(concat!(".invoke_handler(off_the_", "main_thread(tauri::generate_handler![")), "the page's commands run on the thread the X is delivered on");
        assert_eq!(CLOSE_COMMANDS, ["leave_confirmed", "close_confirm_shown"]);
        // Answered on the main thread, so nothing in them may wait.
        for f in ["fn leave_confirmed(", "fn close_confirm_shown("] {
            let b = body_of(&s, f);
            assert!(!b.contains(".lock()") && !b.contains(".recv"), "{b}");
        }
    }

    #[test]
    fn every_lock_in_this_file_is_taken_through_the_one_policy() {
        let s = fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/src/main.rs")).unwrap();
        let bad: Vec<&str> = s.lines()
            .filter(|l| l.contains(concat!(".lo", "ck()")) && !l.contains(concat!("harvest_guard::recover", "(")))
            .filter(|l| !l.trim_start().starts_with("//") && !["assert", "concat!", "*DIRS.", "let _held = ", "let stuck = ", "let _g = ", "= pgate.", "= ccost."].iter().any(|t| l.contains(t)))
            .collect();
        assert!(bad.is_empty(), "locks taken another way:\n{}", bad.join("\n"));
    }

    // THE WIRING, read at the one place it can be: the window event, the handler list and the two new functions.
    fn src() -> String { crate::read_app_src().unwrap() }
    fn body_of(src: &str, sig: &str) -> String {
        let after = src.split(sig).nth(1).unwrap_or_else(|| panic!("no {sig} — re-point this test"));
        after[..after.find("\n}\n").expect("no end of function")].to_string()
    }

    #[test]
    fn the_main_windows_x_goes_to_the_question_not_straight_to_the_leave() {
        let s = src();
        let ev = &s[s.rfind(".on_window_event(").expect("on_window_event")..];   // rfind: this test's own text comes first
        let ev = &ev[..ev.find("\n        })").expect("end of on_window_event")];
        assert!(ev.contains("close_on_x(window.app_handle())"), "the X must go through close_on_x:\n{ev}");
        assert!(!ev.contains("leave_close_requested("), "the X must not reach the Leave without the question:\n{ev}");
    }

    #[test]
    fn leave_confirmed_is_a_command_and_runs_todays_leave() {
        let s = src();
        let list = &s[s.rfind("tauri::generate_handler![").expect("handler list")..];   // rfind: this test's own text comes first
        let list = &list[..list.find("])").expect("end of handler list")];
        assert!(list.contains("leave_confirmed"), "leave_confirmed is not in the handler list");
        let b = body_of(&s, "fn leave_confirmed(app: AppHandle)");
        assert!(b.contains("leave_close_requested(&app)"), "leave_confirmed must run today's Leave path:\n{b}");
    }

    #[test]
    fn the_check_asks_with_close_confirm_or_runs_the_leave() {
        let b = body_of(&src(), "fn close_on_x(app: &AppHandle)");
        assert!(b.contains("close_needs_confirm(") && b.contains("\"close-confirm\"") && b.contains("leave_close_requested("), "close_on_x:\n{b}");
        assert!(b.contains("CloseRoute::Swallow"), "close_on_x must honour the guard:\n{b}");
    }
}

fn main() {
    // BEFORE ANYTHING ELSE, and specifically before any file that tells the rest of the system
    // where to find this process gets written. See claim_single_instance for what those files
    // are and what happens when a dead instance owns them.
    if !claim_single_instance() {
        warn_second_instance();
        return;
    }
    let _ = process_start(); // L233: the start the exe's time is compared with (next_move_facts, restart_app)
    // W1 / critic E3: take launch.ps1's id for this launch, and remove it from the environment, before anything is spawned.
    let _ = launch_id();
    // D696: and the wake-every-seat flag, by the same rule (see WAKE_ALL_ENV).
    let _ = wake_all();
    // D338: Consonance keeps its own priority (High) and opts out of EcoQoS, and so do its WebView2 children; a failure is logged and never stops the start.
    priority::start();
    // P-LEAVE-2 (a): the session's start time, recorded here and nowhere later — see APP_STARTED_AT.
    let _ = app_started_at();
    // Stage 7a/7b: the pull queue. pull_tx → the MCP control plane (bodies' raise_pull);
    // form_pull → the forming step (the 7b fallback puller). The consumer surfaces both.
    let (pull_tx, pull_rx) = tokio::sync::mpsc::unbounded_channel::<mcp::PullRequest>();
    let form_pull = pull_tx.clone();
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(cochlea_service::Service::default())   // the listening tab: off until a source is picked
        .manage(Panes(Mutex::new(HashMap::new())))
        .manage(PaneEmus(Mutex::new(HashMap::new())))
        .manage(Inbox::new())   // L034: the delivery queue — nothing lands in a busy pane
        .manage(KeepWarmPinged(Mutex::new(HashMap::new())))   // L067: who keep-warm pinged, and when
        .manage(KeepWarmVisits(Mutex::new(VisitBook::default())))   // D476 part 4: the visit letters in flight
        .manage(KeepWarmActivated(Mutex::new(HashSet::new())))  // D098: seats seen used this session (sticky)
        .manage(KeepWarmLastSkip(Mutex::new(HashMap::new())))   // D098: why each seat was last not pinged
        .manage(KeepWarmMissed(Mutex::new(HashMap::new())))     // D098: the request start each miss was reported for
        .manage(PaneTranscripts(Mutex::new(HashMap::new())))  // L067: each live pane's transcript, from start_tailer
        .manage(CloseSmallState(Mutex::new(None)))  // L212: the close's list on screen, until one click uses it
        .manage(Cost(Arc::new(Mutex::new(CostTotals::default()))))
        .manage(Board(Arc::new(Mutex::new(VecDeque::new()))))
        .manage(PaneRoles(Mutex::new(HashMap::new())))
        .manage(PaneModels(Arc::new(Mutex::new(HashMap::new()))))
        .manage(PaneCtxHigh(Arc::new(Mutex::new(HashMap::new()))))
        // Cycle 3b: loaded from disk at startup, so a relaunch resumes instead of replaying.
        // No file at all == the first launch under this scheme == the one backfill, which
        // announces itself below rather than arriving silently.
        //
        // L051, 2026-09-09: EMPTY HERE ON PURPOSE. This used to load the map and decide the
        // backfill as an ARGUMENT to `.manage()`, which Rust evaluates while the Builder is being
        // constructed — before `.setup()` runs `set_dirs`. `data_dir()` therefore fell through to
        // `default_data()`, so the decision asked the DEFAULT directory whether a file existed
        // that is only ever written to the CONFIGURED one. It never did: the map was empty and
        // `BACKFILL_ACTIVE` true on EVERY launch, every pane resolved to offset 0, and every pane
        // re-read its whole transcript. Measured: 39 `backfill` rows on `board.jsonl`, each one
        // announcing itself as the first launch and promising "ONE TIME"; 96.9% of every row
        // written since the board could tell a replay from a turn.
        // `handback/p-board-replay_2026-09-09.md` is the diagnosis; the fill is in `.setup()`.
        .manage(TailerOffsets(Arc::new(Mutex::new(HashMap::new()))))
        .manage(PaneNames(Mutex::new(HashMap::new())))
        .manage(PaneSandboxes(Mutex::new(HashMap::new())))
        .manage(PullSender(form_pull))
        .manage(Gate(Arc::new(Mutex::new(gate::GateInner::default()))))
        .manage(LastForming(Mutex::new(None)))
        .manage(SpotPairs(Mutex::new(HashMap::new())))
        .setup(move |app| {
            // Resolve the BOOT.md bundled with the app (installer resource) so a fresh
            // install has a working default startup brief instead of a hardcoded dev path.
            if let Ok(p) = app.path().resolve("BOOT.md", tauri::path::BaseDirectory::Resource) {
                *harvest_guard::recover(RESOURCE_ROOM.lock()) = Some(p);
            }
            if let Ok(p) = app.path().resolve("cards", tauri::path::BaseDirectory::Resource) {
                *harvest_guard::recover(RESOURCE_CARDS.lock()) = Some(p);
            }
            if let Ok(p) = app.path().resolve("spread", tauri::path::BaseDirectory::Resource) {
                *harvest_guard::recover(RESOURCE_SPREAD.lock()) = Some(p);
            }
            if let Ok(p) = app.path().resolve("research", tauri::path::BaseDirectory::Resource) {
                *harvest_guard::recover(RESOURCE_RESEARCH.lock()) = Some(p);
            }
            if let Ok(p) = app.path().resolve("record", tauri::path::BaseDirectory::Resource) {
                *harvest_guard::recover(RESOURCE_RECORD.lock()) = Some(p);
            }
            set_dirs(&get_state()); // resolve configurable dirs before anything reads them
            // P-LEAVE §2.7 D-4: stale LEAVE_* files, after the resolver and BEFORE this launch's waiter starts, so a
            // waiter lock found here is the last session's, and a live one leaves its files alone.
            leave_cleanup_at_launch();
            // D757: the launch stamp, after the resolver so it lands in the configured data dir (see LAUNCH_STAMP_FILE).
            launch_stamp_at_launch();
            // L052: FILL, between the RESOLVE above and every READ below.
            //
            // THE PACKET SAID BOTH "before set_dirs reads anything" AND "after the resolver", and
            // both are right because `set_dirs` is not a read — it is the resolver. Three steps,
            // not two: RESOLVE (where the data dir is), FILL (put the record there), READ
            // (offsets, seeds, seats). L051's defect was a READ before the RESOLVE; a pull landing
            // after the first read would be the same hazard with a network in the middle.
            let (launch_verdict, set_aside) = sync_at_launch();
            // D164, 2026-09-27: the Jev shadow runner is no longer started here. The keeper, 11:34:
            // "just dont use jev, revoke key" (exo_memory/loop/plan_jev_off_2026-09-27.md). Its start function is kept
            // as a dated trace and is called from nowhere; the runner script stays on disk and nothing here starts it.
            // P-LEAVE-3 ROW 4: the OS's end of session, which tao does not deliver. ROW 5: the keep-awake hold.
            let _ = SHUTDOWN_APP.set(app.handle().clone());
            watch_session_end(app.handle());
            let awake = app.handle().clone();
            std::thread::spawn(move || keep_awake_thread(awake));
            plog(&format!("SYNC AT LAUNCH {} — {}", launch_verdict.tag(), launch_verdict.why()));
            // L051/L052: THE SEEDS STAY HERE AND THE DIAGNOSIS IN L051 §6 WAS WRONG — recorded
            // rather than quietly corrected, because the wrong version is on my own map.
            //
            // §6 said these "write the default dir before set_dirs runs", which reads as an
            // ordering defect of the L051 class. It is not: `seed_room`, `seed_md_dir` and
            // `seed_manifest_path` call `default_data()` EXPLICITLY, not `data_dir()`, so moving
            // them changes nothing at all. Moving them anyway would have been a no-op that reads
            // as a fix, which is worse than leaving it.
            //
            // The real finding is bigger and is not an ordering bug: the whole seed subsystem —
            // BOOT.md, the deck, spread/research/record, `.seeded.json` — is pinned to
            // `~/.consonance` whatever the configured data dir is. That is a SECOND ROOT the app
            // writes to, and `consonance/state-manifest.json` walks only `data_dir()`, so nothing
            // in it is classified TRAVELS, STAYS or REGENERATES and A's completeness check cannot
            // see it. Pinned by `the_seed_subsystem_writes_a_second_root` below. Switching it to
            // `data_dir()` would MOVE the keeper's edited copies, so it is his call, not mine.
            seed_room(); // first run: copy the bundled brief into the data dir (editable)
            seed_cards(); // first run: copy the bundled card deck into the data dir (editable)
            seed_references(); // the counter-voice + the study: named by the room, opened on demand
            // L051: THE OFFSETS ARE READ HERE, one line after the resolver, because this is the
            // first moment `offsets_path()` names the file `save_offsets` actually writes.
            //
            // SAFE TO BE THIS LATE, and it was checked by enumeration rather than assumed — a
            // decision moved later is only correct if nothing reads it earlier. `BACKFILL_ACTIVE`
            // has exactly two readers, `backfill_note_pane` and `backfill_is_pane`, and the
            // managed map has exactly one, `start_tailer`. All three are reached ONLY from
            // `start_tailer`, and all nine of its call sites sit inside `#[tauri::command]`
            // functions, which the frontend cannot invoke until the event loop is running — after
            // `.setup()` has returned. The announcement's own read is further down this same
            // closure. So no reader of either value runs before this line.
            {
                BACKFILL_ACTIVE.store(!offsets_path().exists(), Ordering::Relaxed);
                let loaded = load_offsets();
                *harvest_guard::recover(app.state::<TailerOffsets>().0.lock()) = loaded;
            }
            gc_captures(); // drop own-capture logs for panes that are no longer kept
            // the messages the last run was holding, before the drain below can give one, and the hand_ons it dropped
            restore_waiting_at_launch(app.handle());
            graph::dropped_hand_ons_at_launch(app.handle());
            // L034: ONE thread for every queue, not one per pane. The per-pane capture watcher was
            // the obvious host and is the wrong one — it breaks on a poisoned lock and did so
            // silently on all four panes for four hours tonight. A gate hosted in a thread that can
            // die without a word is a gate that mutes the room.
            {
                let h = app.handle().clone();
                // D130: AND THE LOOP ITSELF IS GUARDED. It was not, so one panic in one tick ended
                // queued delivery for every pane, silently, until the next launch (see `guarded`).
                // Each pane is guarded inside `drain_inboxes`; this catches anything outside them.
                std::thread::spawn(move || loop {
                    std::thread::sleep(Duration::from_millis(250));
                    if let Some(why) = guarded(|| drain_inboxes(&h)) {
                        plog(&format!("DRAIN TICK PANICKED outside any one pane — {why}; caught, the drain goes on next tick"));
                    }
                });
            }
            // L067 KEEP-WARM: its own thread, so a slow transcript read never delays a delivery, and
            // a panic in one tick is caught rather than silently ending the loop (the L034 lesson —
            // a thread that can die without a word is a feature that stops without a word).
            {
                let h = app.handle().clone();
                std::thread::spawn(move || loop {
                    std::thread::sleep(KEEP_WARM_TICK);
                    let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| keep_warm_tick(&h)));
                });
            }
            // L218: a housed seat named in `cut_at_handback` is refused with a row, once a launch (the key is read again at each event).
            cut_listing_refusals_at_launch(app.handle());
            // L221: a compaction run the last close cut short is said once, with the seats it never reached.
            close_small_interrupted_at_launch(app.handle());
            // Stage 7a: shared MCP control plane + the pull queue. The Stage-7 gate will
            // consume this; for now a placeholder consumer surfaces every raised pull.
            //
            // Stage 9: the autonomous chair rides the same server. A fresh token per launch is
            // written ONLY into the Main instance's directory; the chair_* MCP verbs require it.
            // Discipline boundary, not security (see mcp.rs::auth_chair) — the audit is the
            // enforcement. Dual mode: nothing the human chair had is removed by any of this.
            let (chair_tx, chair_rx) = tokio::sync::mpsc::unbounded_channel::<mcp::ChairCmd>();
            let chair_token = Uuid::new_v4().to_string();
            let token_path = PathBuf::from(main_cwd()).join(".chair-token");
            if let Err(e) = fs::write(&token_path, &chair_token) {
                // an unusable chair must never be silent (the config-orphan lesson)
                if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(PathBuf::from(home()).join(".consonance.log")) {
                    let _ = writeln!(f, "[consonance] chair token write failed at {}: {e} — chair verbs will refuse all calls", token_path.display());
                }
            }
            let mboard = app.state::<Board>().0.clone();
            MCP_PORT.store(mcp::start(mboard, pull_tx, chair_tx, chair_token), Ordering::Relaxed);
            // Stage 9 actuator: execute chair verbs on the main side, same pattern as the pull
            // consumer. Acting verbs (inject/decide) audit to the board; sensor verbs
            // (status/scrollback) reply silently — audit what changes the world, not what looks
            // at it, or loop-tick reads would crowd the board past curation capacity.
            let chair_handle = app.handle().clone();
            std::thread::spawn(move || {
                let mut chair_rx = chair_rx;
                // Around's find #2 (2026-07-27): a command whose caller already timed out
                // (receiver dropped) must never fire late — the caller may have retried, and
                // a late fire is a double-inject. Acting verbs drop LOUDLY (audited); sensor
                // verbs drop silently (nothing changed, nobody is waiting).
                while let Some(cmd) = chair_rx.blocking_recv() {
                    one_of_the_loop("chair verb", || match cmd {
                        mcp::ChairCmd::Inject { target, text, reply } => {
                            if reply.is_closed() {
                                let cm = chair_model(&chair_handle);
                                chair_audit(&chair_handle, chair_inject_refusal_line(&target, &cm, "EXPIRED unexecuted (caller timed out before the actuator ran)"));
                                return;
                            }
                            let _ = reply.send(chair_inject_exec(&chair_handle, &target, &text));
                        }
                        mcp::ChairCmd::Decide { id, approve, reply } => {
                            if reply.is_closed() {
                                chair_audit(&chair_handle, format!("chair_decide {id}: EXPIRED unexecuted (caller timed out before the actuator ran)"));
                                return;
                            }
                            let _ = reply.send(chair_decide_exec(&chair_handle, &id, approve));
                        }
                        mcp::ChairCmd::CallChair { text, reply } => {
                            // Acting verb: a caller that already timed out must never fire late,
                            // and the drop is LOUD (Around, 2026-07-27).
                            if reply.is_closed() {
                                chair_audit(&chair_handle, "call_chair: EXPIRED unexecuted (caller timed out before the actuator ran)".to_string());
                                return;
                            }
                            let _ = reply.send(librarian_call_exec(&chair_handle, &text));
                        }
                        mcp::ChairCmd::PaneCallChair { from, text, reply } => {
                            // L307: a pane's inner hand-back to the chair. Same expiry rule: never fire late, drop LOUD.
                            if reply.is_closed() {
                                chair_audit(&chair_handle, "call_chair (pane): EXPIRED unexecuted (caller timed out before the actuator ran)".to_string());
                                return;
                            }
                            let _ = reply.send(pane_call_chair_exec(&chair_handle, from.as_deref(), &text));
                        }
                        mcp::ChairCmd::CallLibrarian { from, text, reply } => {
                            // Acting verb, same expiry rule as call_chair: never fire late, drop LOUD.
                            if reply.is_closed() {
                                chair_audit(&chair_handle, "call_librarian: EXPIRED unexecuted (caller timed out before the actuator ran)".to_string());
                                return;
                            }
                            if from.as_deref() == Some(mcp::THIRD_PLACE_MOUNT) {
                                let _ = reply.send(third_place_call_librarian_exec(&chair_handle, &text));
                            } else if from.as_deref() == Some(mcp::HARMONIA_MOUNT) {
                                let _ = reply.send(harmonia_call_librarian_exec(&chair_handle, &text));
                            } else {
                                // L383 (O): a pane's call_librarian is out of the table and refused at the gate; past it, refused here
                                // too (fail closed). The end ring's executor is the app's alone (graph.rs `land_sink`).
                                let who = from.as_deref().unwrap_or("unattributed");
                                chair_audit(&chair_handle, format!("call_librarian {who} REFUSED at the actuator — {}", mcp::USE_HAND_ON));
                                let _ = reply.send(format!("refused: {}", mcp::USE_HAND_ON));
                            }
                        }
                        mcp::ChairCmd::HandOn { from, handback, reply } => {
                            // L370 piece 2: a pane handing on a graph node. Same expiry rule: never fire late, drop LOUD. The gates and
                            // the delivery run on hand_on_exec's own thread, so this loop is not held while they run.
                            if reply.is_closed() {
                                chair_audit(&chair_handle, "hand_on: EXPIRED unexecuted (caller timed out before the actuator ran)".to_string());
                                return;
                            }
                            let _ = reply.send(graph::hand_on_exec(&chair_handle, from.as_deref(), &handback));
                        }
                        mcp::ChairCmd::VisitThirdPlace { from, line, reply } => {
                            // L391 4b: a seat's own visit. Same expiry rule: never fire late, drop LOUD.
                            if reply.is_closed() {
                                chair_audit(&chair_handle, "visit_third_place: EXPIRED unexecuted (caller timed out before the actuator ran)".to_string());
                                return;
                            }
                            let _ = reply.send(visit_third_place_exec(&chair_handle, from.as_deref(), &line));
                        }
                        mcp::ChairCmd::SendToPane { pane, path, change, reply } => {
                            // L397 (B): the librarian's update to a pane. Same expiry rule: never fire late, drop LOUD.
                            if reply.is_closed() {
                                chair_audit(&chair_handle, format!("send_to_pane {pane}: EXPIRED unexecuted (caller timed out before the actuator ran)"));
                                return;
                            }
                            let _ = reply.send(librarian_send_to_pane_exec(&chair_handle, &pane, &path, change));
                        }
                        mcp::ChairCmd::RootDeliver { lap, reply } => {
                            // L383 (O): root delivery after a registration. Same expiry rule; the deliveries run on their own thread.
                            if reply.is_closed() {
                                chair_audit(&chair_handle, format!("root delivery {lap}: EXPIRED unexecuted (caller timed out before the actuator ran)"));
                                return;
                            }
                            let out = graph_register::naming_the_asleep(&chair_handle, &lap, graph::deliver_roots_exec(&chair_handle, &lap));
                            // D739: a registration whose roots went out is the chair's dispatch, its hand-off forward; its watch
                            // starts it fresh once the registering turn has ended. A refused delivery is no dispatch: the chair registers again.
                            if dispatched(&out, &lap) {
                                mark_after_hand_off(&chair_handle, MAIN_SID, &format!("hand-off: {lap} dispatched"));
                            }
                            let _ = reply.send(out);
                        }
                        mcp::ChairCmd::Scrollback { target, reply } => {
                            if reply.is_closed() {
                                return;
                            }
                            let _ = reply.send(chair_scrollback_exec(&chair_handle, &target));
                        }
                        mcp::ChairCmd::Status { reply } => {
                            if reply.is_closed() {
                                return;
                            }
                            let _ = reply.send(chair_status_exec(&chair_handle));
                        }
                    }, |why| chair_audit(&chair_handle, why));
                }
            });
            // L052: the seam row, in the backfill announcement's slot and posted IMMEDIATELY
            // rather than delayed — unlike the backfill, every fact it carries is already known,
            // and this is the row that tells a reader at 08:00 which machine's house they are in.
            //
            // Posted for every verdict including `Standalone`, deliberately. A row only on the
            // interesting launches makes its absence ambiguous — "nothing happened" and "the
            // launcher never ran" read identically — which is the done-vs-never-started class this
            // room has now found on five surfaces.
            {
                let ts = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
                board_push(&app.state::<Board>().0.clone(), BoardEntry {
                    pane: "sync".to_string(),
                    role: "committee".to_string(),
                    text: sync_launch::seam_line(&launch_verdict, &set_aside),
                    ts,
                    ts_source: TsSource::Push,
                });
            }
            // Cycle 3b: the backfill announcement. One shot, one line, only on the launch that
            // actually performs it. Delayed rather than posted at startup because the count is
            // the point — a bare "a backfill is happening" carries less than the number of panes
            // and turns it moved, and neither is known until the tailers have resolved.
            if BACKFILL_ACTIVE.load(Ordering::Relaxed) {
                let bboard = app.state::<Board>().0.clone();
                std::thread::spawn(move || {
                    std::thread::sleep(BACKFILL_ANNOUNCE_AFTER);
                    let panes = harvest_guard::recover(BACKFILL_PANES.lock()).as_ref().map_or(0, |s| s.len());
                    let turns = BACKFILL_TURNS.load(Ordering::Relaxed);
                    if panes == 0 {
                        return; // nothing was backfilled; a line about it would be noise
                    }
                    let ts = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
                    board_push(&bboard, BoardEntry {
                        pane: "backfill".to_string(),
                        role: "committee".to_string(),
                        text: backfill_line(panes, turns, BACKFILL_ANNOUNCE_AFTER.as_secs()),
                        ts,
                        ts_source: TsSource::Push,
                    });
                });
            }
            let phandle = app.handle().clone();
            let pboard = app.state::<Board>().0.clone();
            let pgate = app.state::<Gate>().0.clone();
            let ccost = app.state::<Cost>().0.clone();
            std::thread::spawn(move || {
                let mut pull_rx = pull_rx;
                while let Some(pr) = pull_rx.blocking_recv() {
                    one_of_the_loop("raised hand", || {
                    let ts = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);

                    // RESOLVE THE TARGET ONCE, HERE, and use the answer twice: for the librarian
                    // channel's test below, and for the card's `target_pane` so the UI can put a
                    // card in the tab of the seat it is FOR. Resolution failure is not an error at
                    // this point — an unresolvable target still becomes a card the human can read,
                    // which is strictly better than dropping it, and `deliver_pull` reports the
                    // same failure at the moment of delivery as it always has.
                    let resolved = resolve_pane(
                        &phandle.state::<Panes>(),
                        &phandle.state::<PaneNames>(),
                        &pr.target,
                    )
                    .unwrap_or_default();

                    // THE LIBRARIAN'S CHANNEL — no card, no click. Before the intensity threshold
                    // on purpose: a suppressed pull is SILENT to its target, and a channel that
                    // silently drops the librarian's returns below a number it does not know about
                    // is the ferry problem with an extra failure mode. This edge is a return leg,
                    // not a hand raised for attention, so intensity is not its unit.
                    // The same for a committee pane's raised hand at the chair, or at another builder (bounded there).
                    let target_role = pane_role(&phandle, &resolved);
                    if pull_delivers_without_a_click(&pr.seat, &resolved, &target_role) {
                        // The gate mutex is deliberately NOT taken on this path: nothing here
                        // reads or writes gate state, and `deliver_pull` can block on a PTY write.
                        let text = deliver_unclicked_pull(&phandle, &pr, &resolved, &target_role, ts);
                        board_push(&pboard, BoardEntry {
                            pane: "gate".to_string(),
                            role: "committee".to_string(),
                            text,
                            ts,
                            ts_source: TsSource::Push,
                        });
                        return;
                    }

                    let mut g = harvest_guard::recover(pgate.lock());
                    // ask_each: below threshold the pull drops (counted); else it becomes a GateCard
                    if pr.intensity < g.pull_threshold {
                        g.suppressed += 1;
                        let n = g.suppressed;
                        drop(g);
                        board_push(&pboard, BoardEntry {
                            pane: "gate".to_string(),
                            role: "committee".to_string(),
                            text: format!("suppressed pull from {} (intensity {:.2} < threshold) — {} suppressed total", pr.from, pr.intensity, n),
                            ts,
            ts_source: TsSource::Push,
                        });
                        return;
                    }
                    // open-channel: auto-approve within the envelope + content-blind guards
                    // (cost breaker, global rate cap); else snap back to ask-each.
                    let mut auto = false;
                    let mut changed = false;
                    let mut snap_reason = "";
                    if g.mode == gate::GateMode::OpenChannel {
                        let tripped = harvest_guard::recover(ccost.lock()).tripped;
                        while let Some(&t) = g.auto_window.front() {
                            if ts.saturating_sub(t) > gate::RATE_WINDOW_MS { g.auto_window.pop_front(); } else { break; }
                        }
                        let rate_ok = (g.auto_window.len() as u32) < gate::RATE_CAP;
                        let env_ok = g.envelope.as_ref().map_or(false, |e| e.remaining_exchanges > 0 && ts < e.deadline_ms);
                        snap_reason = if tripped { "cost breaker tripped" }
                            else if !rate_ok { "rate cap" }
                            else if !env_ok { "envelope spent" }
                            else { "" };
                        if snap_reason.is_empty() {
                            if let Some(e) = g.envelope.as_mut() { e.remaining_exchanges -= 1; }
                            g.auto_window.push_back(ts);
                            auto = true;
                            changed = true;
                        } else {
                            g.mode = gate::GateMode::AskEach;
                            g.envelope = None;
                            changed = true;
                        }
                    }
                    let label = g.mode_label();
                    if auto {
                        drop(g);
                        let _ = phandle.emit("gate-mode", label);
                        let outcome = deliver_pull(&phandle, &pr);
                        board_push(&pboard, BoardEntry {
                            pane: "gate".to_string(),
                            role: "committee".to_string(),
                            text: format!("open-channel auto-approved + {} (from {} -> {})", outcome, pr.from, pr.target),
                            ts,
            ts_source: TsSource::Push,
                        });
                        return;
                    }
                    if !snap_reason.is_empty() {
                        board_push(&pboard, BoardEntry {
                            pane: "gate".to_string(),
                            role: "committee".to_string(),
                            text: format!("open-channel closed ({snap_reason}) — back to ask-each"),
                            ts,
            ts_source: TsSource::Push,
                        });
                    }
                    // ask-each (default, or just snapped back): surface a GateCard for the chair
                    let id = Uuid::new_v4().to_string();
                    let card = gate::GateCard {
                        id: id.clone(),
                        from: pr.from.clone(),
                        target: pr.target.clone(),
                        target_pane: resolved.clone(),
                        kind: pr.kind.clone(),
                        intensity: pr.intensity,
                        why: pr.why.clone(),
                    };
                    g.pending.insert(id, pr);
                    drop(g);
                    if changed {
                        let _ = phandle.emit("gate-mode", label);
                    }
                    board_push(&pboard, BoardEntry {
                        pane: "gate".to_string(),
                        role: "committee".to_string(),
                        text: format!("gate-card [{}] from {} -> {} [{}] {}", &card.id[..8], card.from, card.target, card.kind, card.why),
                        ts,
            ts_source: TsSource::Push,
                    });
                    let _ = phandle.emit("gate-card", card);
                    }, |why| chair_audit(&phandle, why));
                }
            });

            let handle = app.handle().clone();
            std::thread::spawn(move || {
                let mut turns = 0u32;
                loop {
                    if !meter_unseen(&handle) {
                        if let Some(m) = meter_once() {
                            let _ = handle.emit("sysmeter", m);
                        }
                    }
                    turns = turns.saturating_add(1);
                    std::thread::sleep(if turns < METER_LAUNCH_TURNS { METER_AT_LAUNCH } else { METER_EVERY });
                }
            });

            // auto-scribe: distill the board as turns accumulate, debounced (cost-bounded).
            // catches both "context filling" and "conversation ended" — that content is on the board.
            let dhandle = app.handle().clone();
            let dboard = app.state::<Board>().0.clone();
            std::thread::spawn(move || {
                let mut last_ms = 0u64;
                loop {
                    std::thread::sleep(Duration::from_secs(20));
                    if !AUTO_DISTILL.load(Ordering::Relaxed) {
                        continue;
                    }
                    // shared watermark, not a private counter — a manual ⟳ advances it too,
                    // so the worker never re-fires on turns the button already distilled.
                    let new = {
                        let q = harvest_guard::recover(dboard.lock());
                        undistilled_len(BOARD_PUSHED.load(Ordering::Relaxed), DISTILLED_MARK.load(Ordering::Relaxed), q.len())
                    };
                    let now = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
                    auto_distill_tick(new, now, &mut last_ms, || run_distill(&dboard, &dhandle, true), now_ms, plog);
                }
            });
            Ok(())
        })
        .invoke_handler(off_the_main_thread(tauri::generate_handler![
            get_state, save_config, config_exists,
            pty_spawn, pty_write, pty_resize, pty_kill, pty_reopen, get_board, chain_state,
            scribe_distill, set_auto_distill, clipboard_read, clipboard_write, spawn_sibling, spawn_fresh, committee_form,
            set_pane_role, set_pane_name, gate_decide, open_channel, close_channel, spawn_body,
            set_breaker_ceiling, reset_breaker, spawn_main, set_spot_pair, dyad_spot,
            spawn_librarian,
            spawn_harmonia,
            spawn_third_place,
            set_pane_kept, list_kept_panes, resume_pane, new_room, pane_letters,
            wake_all_at_launch,
            restart_line_to_main,
            close_small_plan, close_small_confirm, close_small_progress,
            pane_scrollback,
            messages_waiting, unsent::messages_unsent, unsent::enter_unsent,
            audio_sources, audio_start, audio_stop, audio_status, audio_snapshot,
            leave_confirmed, close_confirm_shown,
            next_move_facts, restart_app,
            home::home_state
        ]))
        // P-LEAVE §2.2: the main window's close is PREVENTED and becomes the Leave (D317: after the question, when a seat is working). `app.exit` (the applier's confirm,
        // the Leave's own button) raises ExitRequested, not CloseRequested, so it does not come back through here —
        // which is §2.4's first guard: the applier never runs a Leave.
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    api.prevent_close();
                    close_on_x(window.app_handle());   // D317: it asks first when a seat is working
                }
            }
        })
        // No graceful-shutdown delay on close: `/exit` doesn't reliably flush an interactive claude
        // (proven), the own-capture log persists every chunk as it arrives, and real `--resume` works
        // off claude's own periodic flush — so the window closes instantly, no hitch.
        // P-LEAVE amends "instantly": the close now kills every seat and waits for them to be gone (measured on L at
        // under 130 ms for seven, bounded at 5 s) before it looks for a stick. Still no `/exit`, still no flush wait.
        .run(tauri::generate_context!())
        .expect("error while running Consonance");
}

#[cfg(test)]
mod the_apps_loops_tests {
    use super::*;

    #[test]
    fn a_scribe_that_fails_waits_as_long_as_one_that_worked_and_says_so() {
        let (mut last, mut calls, mut said) = (0, 0, Vec::new());
        for tick in 0..9u64 {
            let now = 1_000_000 + tick * 20_000;
            auto_distill_tick(6, now, &mut last, || { calls += 1; Err("no list came back".to_string()) }, || now, |s| said.push(s.to_string()));
        }
        assert_eq!(calls, 1, "calls to the model in 160 s");
        assert!(said.len() == 1 && said[0].contains("no list came back"), "{said:?}");
        auto_distill_tick(6, 1_180_000, &mut last, || { calls += 1; Ok(1) }, || 1_180_000, |s| said.push(s.to_string()));
        assert_eq!((calls, said.len()), (2, 1), "and it tries again once the wait is over");
    }

    #[test]
    fn the_wait_is_counted_from_the_end_of_a_slow_call() {
        let (mut last, mut calls) = (0, 0);
        auto_distill_tick(6, 1_000_000, &mut last, || { calls += 1; Err("slow".to_string()) }, || 1_300_000, |_| {});
        auto_distill_tick(6, 1_320_000, &mut last, || { calls += 1; Ok(0) }, || 1_320_000, |_| {});
        assert_eq!(calls, 1);
    }

    #[test]
    fn a_scribe_that_panics_is_a_failure_and_its_loop_goes_on() {
        let (mut last, mut said) = (0, String::new());
        auto_distill_tick(6, 1_000_000, &mut last, || panic!("the fixture panic"), || 1_000_000, |s| said = s.to_string());
        assert!(said.contains("the fixture panic"), "{said}");
    }

    #[test]
    fn fewer_than_six_new_turns_start_nothing() {
        let mut last = 0;
        auto_distill_tick(5, 1_000_000, &mut last, || panic!("called"), || 1_000_000, |_| {});
        assert_eq!(last, 0);
    }

    #[test]
    fn an_order_that_panics_does_not_stop_the_orders_after_it() {
        let (mut done, mut said) = (Vec::new(), Vec::new());
        for n in 1..=3 {
            one_of_the_loop("chair verb", || { if n == 2 { panic!("order two") } done.push(n) }, |why| said.push(why));
        }
        assert_eq!(done, [1, 3]);
        assert!(said.len() == 1 && said[0].contains("chair verb") && said[0].contains("order two"), "{said:?}");
    }

    #[test]
    fn both_loops_that_carry_orders_and_raised_hands_run_each_item_that_way() {
        let src = app_src();
        for (from, name) in [("while let Some(cmd) = chair_rx.blocking_recv() {", "chair verb"), ("while let Some(pr) = pull_rx.blocking_recv() {", "raised hand")] {
            let body = src.split(from).nth(1).unwrap_or_else(|| panic!("{from} moved")).split("\n            });\n").next().unwrap();
            assert!(body.trim_start().starts_with(&format!("one_of_the_loop(\"{name}\", || ")), "{name}: a panic ends its loop");
            assert!(!body.contains("lock().unwrap()"), "{name}: a lock left by a panic would fail every item after it");
        }
    }
}

// The seam between the emulator and the extractor — where the 118-char amputation lived.
//
// capture.rs is pure by design and never touches vt100, so every fold test over there asserts
// against HAND-WRITTEN wrap flags. That proves the fold, and proves nothing about the premise the
// fold rests on: that a real vt100 at EMU_COLS actually reports row_wrapped for a soft wrap. If
// that premise were false, all of those tests stay green and the app stays broken — which is
// exactly the shape of a fix shipped without being run. So this drives the real emulator.
#[cfg(test)]
mod fold_seam_tests {
    use super::{capture, EMU_COLS, EMU_ROWS};

    fn render(input: &str) -> (Vec<String>, Vec<bool>) {
        let mut p = vt100::Parser::new(EMU_ROWS, EMU_COLS, 0);
        p.process(input.as_bytes());
        let screen = p.screen();
        let rows: Vec<String> = screen.rows(0, EMU_COLS).collect();
        let flags: Vec<bool> = (0..rows.len() as u16).map(|i| screen.row_wrapped(i)).collect();
        (rows, flags)
    }

    #[test]
    fn a_real_emulator_reports_the_soft_wrap() {
        // 176 chars: longer than the 118 a single row holds after "❯ "
        let msg = "Ideally what you suggested would be a good idea, but I want the best for you. \
                   I am sure we will be okay. Currently close to 5 hour limit so, I just wanted your opinion.";
        let (_, flags) = render(&format!("❯ {msg}"));
        assert!(
            flags[0],
            "vt100 did not flag the soft wrap — the fold's entire premise is false"
        );
        assert!(!flags[1], "the continuation row should not itself wrap");
    }

    #[test]
    fn the_real_wrap_unfolds_back_to_the_exact_message() {
        let msg = "Ideally what you suggested would be a good idea, but I want the best for you. \
                   I am sure we will be okay. Currently close to 5 hour limit so, I just wanted your opinion.";
        let (rows, flags) = render(&format!("❯ {msg}"));
        let got = capture::latest_prompt(&rows, &flags);
        assert_eq!(got, msg, "the fold did not reconstruct the original sentence");
        // and the regression itself, named:
        assert!(got.len() > 118, "still capped at one row: {} chars", got.len());
    }

    #[test]
    fn a_message_that_fits_one_row_is_untouched() {
        let msg = "short question";
        let (rows, flags) = render(&format!("❯ {msg}"));
        assert!(!flags[0], "a short line must not be flagged as wrapped");
        assert_eq!(capture::latest_prompt(&rows, &flags), msg);
    }

    #[test]
    fn a_wrap_landing_on_a_space_does_not_glue_two_words() {
        // the nastiest case: the fold joins with no separator (terminals cut mid-word), so if the
        // cut lands ON a space, that space must survive in the emulator's own row contents.
        let head = "x".repeat(117);
        let msg = format!("{head} boundary word here");
        let (rows, flags) = render(&format!("❯ {msg}"));
        assert!(flags[0]);
        let got = capture::latest_prompt(&rows, &flags);
        assert!(got.contains("boundary word here"), "words were glued: {got}");
        assert_eq!(got, msg);
    }

    #[test]
    fn the_response_starts_after_the_prompts_continuation_not_inside_it() {
        let msg = "Ideally what you suggested would be a good idea, but I want the best for you. \
                   I am sure we will be okay. Currently close to 5 hour limit so, I just wanted your opinion.";
        // \r\n moves to a fresh row so the reply is its own line, as claude paints it
        let (rows, flags) = render(&format!("❯ {msg}\r\n● Noted, and not brushed past.\r\n❯ "));
        let resp = capture::latest_turn(&rows, &flags);
        assert!(
            !resp.contains("5 hour limit"),
            "the user's wrapped tail leaked into the response: {resp}"
        );
        assert!(resp.contains("Noted, and not brushed past."), "resp: {resp}");
    }
}

/// **P-NO-CONSOLE — no terminal window ever opens for any process Consonance starts.**
///
/// Measured on L, 2026-09-14 (`handback/p-no-console-E_2026-09-14.md` §2): a parent started with
/// `DETACHED_PROCESS` has no console, so every console program it launches allocates one of its own, and one
/// launched without `windowsHide` is drawn by Windows Terminal — 15 terminal-host starts on 5 of 5 calls. Under
/// `CREATE_NO_WINDOW` the child gets a HIDDEN console its own children inherit, and the same unhidden call
/// opened nothing (0 of 5), while the child still outlived the app through a clean exit and through
/// `taskkill /F`. So every spawn here carries `NO_WINDOW`, and none is detached.
#[cfg(test)]
mod no_console_tests {
    use std::fs;

    /// Each `Command::new` in `file`, as the text from that call to the first `.spawn()`, `.status()` or
    /// `.output()` after it — the whole builder, including a `let mut cmd = …; … cmd.creation_flags(…)` split
    /// across statements.
    fn builders(file: &str) -> Vec<(usize, String)> {
        let src = fs::read_to_string(file).unwrap_or_else(|e| panic!("read {file}: {e}"));
        let needle = concat!("Command", "::new(");
        let mut out = Vec::new();
        let mut from = 0;
        while let Some(i) = src[from..].find(needle).map(|i| from + i) {
            let rest = &src[i..];
            let end = [concat!(".spa", "wn()"), concat!(".sta", "tus()"), concat!(".out", "put()")]
                .iter()
                .filter_map(|t| rest.find(t))
                .min()
                .unwrap_or_else(|| panic!("{file}: a Command::new at byte {i} is never spawned — re-point this test"));
            let line = src[..i].matches('\n').count() + 1;
            out.push((line, rest[..end].to_string()));
            from = i + needle.len();
        }
        out
    }

    /// **The sweep.** Every builder in both files passes `NO_WINDOW` (or `CREATE_NO_WINDOW`) to `creation_flags`.
    /// The count floor is this test's own positive control: a pattern that matched nothing would pass vacuously,
    /// and eight is how many spawn sites these two files had when this was written.
    #[test]
    fn every_process_the_app_starts_is_started_with_no_window() {
        let mut all = Vec::new();
        for file in crate::app_paths().iter().map(String::as_str).chain(["src/sync_launch.rs"]) {
            for (line, b) in builders(file) {
                all.push((file, line, b));
            }
        }
        assert!(all.len() >= 8, "found {} spawn sites; the sweep is not reading the source it claims to", all.len());
        let bare: Vec<String> = all
            .iter()
            .filter(|(_, _, b)| {
                let flags = b.split(concat!(".creation", "_flags(")).nth(1).map(|f| f.split(')').next().unwrap_or(""));
                !flags.map_or(false, |f| f.contains("NO_WINDOW"))
            })
            .map(|(file, line, _)| format!("{file}:{line}"))
            .collect();
        assert!(bare.is_empty(), "these spawns carry no NO_WINDOW and can open a terminal window: {bare:?}");
    }

    /// **No detached spawn, anywhere in either file.** A detached parent is what makes a forgotten `windowsHide` in
    /// any child become a visible window. The flag may still be NAMED in a comment that says why it is gone; it
    /// may not be defined, and no spawn may pass it.
    #[test]
    fn no_process_is_started_detached() {
        let detached = concat!("DETACHED", "_PROCESS");
        for file in crate::app_paths().iter().map(String::as_str).chain(["src/sync_launch.rs"]) {
            let src = fs::read_to_string(file).unwrap();
            assert!(!src.contains(&format!("const {detached}")), "{file} defines the detached-process flag again");
            for (line, b) in builders(file) {
                let flags = b.split(concat!(".creation", "_flags(")).nth(1).map(|f| f.split(')').next().unwrap_or("").to_string());
                assert!(!flags.map_or(false, |f| f.contains(detached)), "{file}:{line} starts a process detached");
            }
        }
    }

}

// P-DIVERGED's wiring rows: D757 removed the stick's commands they read, and D758 the withheld-seat line's wiring
// (`seats_withheld`, `withheld_line`), the last thing the module pinned; the module went with it.

#[cfg(test)]
mod leave_wiring_tests {
    use super::{LeaveBounds, SEAT_TEARDOWN_POLLS, SPAWN_FLIGHT_POLLS};
    use std::time::Duration;
    use std::fs;

    fn src() -> String {
        crate::read_app_src().expect("read own source")
    }

    fn body_of(src: &str, sig: &str) -> String {
        let after = src.split(sig).nth(1).unwrap_or_else(|| panic!("no {sig} — re-point this test"));
        after[..after.find("\n}\n").expect("no end of function")].to_string()
    }

    /// §2.7 D-1: every seat is a PtySession built in ONE place, and that place keeps the pid, read before the Child
    /// moves into its wait thread. So every spawn site carries it without each one having to remember.
    #[test]
    fn every_seat_carries_its_pid_from_the_one_place_a_session_is_built() {
        let s = src();
        assert_eq!(s.matches(concat!("Ok(PtySession", " {")).count() + s.matches(concat!("= PtySession", " {")).count(), 1, "a PtySession is built in more than one place");
        let body = body_of(&s, concat!("fn spawn_claude", "_pane("));
        let pid = body.find(concat!("child.process", "_id()")).expect("the pid is not read from the child");
        // D143: re-pointed from `let _ = child.wait();` — the waiter now keeps the exit code. Same assertion.
        let moved = body.find(concat!("child", ".wait()")).expect("no wait thread — re-point this test");
        assert!(pid < moved, "the pid is read after the Child has moved");
        assert!(body.contains(concat!("killer, pid, ", "image, flight: Some(flight) })")), "the session built does not keep the pid and image");
    }

    /// **P-LEAVE-2 (a), B's D-8:** ONE start time, recorded once at the top of `main`, and the same string reaches the
    /// waiter's argv and both LEAVE files — so what the waiter compares is what the Leave wrote. D757: the waiter is removed
    /// with the USB mode, and piece 3 removed the LEAVE files' writer; the same string now reaches the launch stamp.
    #[test]
    fn the_sessions_start_time_is_recorded_once_at_launch_and_reaches_the_launch_stamp() {
        let s = src();
        let main = body_of(&s, concat!("\nfn ma", "in() {"));
        let rec = main.find(concat!("let _ = app_started", "_at();")).expect("the start time is not recorded in main");
        assert!(rec < main.find(concat!("tauri::Builder::", "default()")).unwrap(), "the start time is recorded after the app is built");
        assert!(body_of(&s, concat!("fn launch_stamp_at", "_launch() {")).contains(concat!("app_started", "_at()")), "the launch stamp does not carry the start time");
        let acc = body_of(&s, concat!("fn app_started", "_at() -> &'static str {"));
        assert!(acc.contains(concat!("APP_STARTED_AT.get", "_or_init(")), "the start time is not a once-set value");
    }

    /// **P-LEAVE-2 (b) 1:** both spawn steps after `spawn_command` go through `or_kill` with a closure that kills the
    /// child, and neither is left as a bare `?`.
    #[test]
    fn a_spawn_that_fails_after_its_child_runs_kills_that_child() {
        let s = src();
        let body = body_of(&s, concat!("fn spawn_claude", "_pane("));
        let spawned = body.find(concat!("pair.slave.spawn", "_command(cmd)")).expect("no spawn — re-point this test");
        for step in [concat!("sync_launch::or_kill(pair.master.try_clone", "_reader(), &mut || {"), concat!("sync_launch::or_kill(pair.master.take", "_writer(), &mut || {")] {
            let at = body.find(step).unwrap_or_else(|| panic!("not through or_kill: {step}"));
            assert!(spawned < at, "{step} is before the spawn");
            assert!(body[at..].split('\n').take(3).collect::<String>().contains(concat!("child.", "kill()")), "{step} does not kill the child");
        }
        assert!(!body.contains(concat!("try_clone_reader().map_err", "(|e| e.to_string())?")) && !body.contains(concat!("take_writer().map_err", "(|e| e.to_string())?")), "a bare ? is still there");
    }

    /// **P-LEAVE-3 ROW 4 (D-6):** the OS's own end of session reaches the app. The documented rules decide the shape,
    /// and two of them are hard: only a VISIBLE window may answer FALSE (an invisible one is terminated instead), and
    /// the block reason may be created and destroyed ONLY on the thread that created that window. So: the app's own
    /// main window is subclassed, the proc answers at once, the work happens on another thread, and the release is
    /// asked for by posting back to the window.
    #[test]
    fn the_os_end_of_session_is_handled_on_the_apps_own_visible_window() {
        let s = src();
        for needle in [concat!("WM_QUERY", "ENDSESSION"), concat!("WM_END", "SESSION"), concat!("ShutdownBlockReason", "Create"), concat!("ShutdownBlockReason", "Destroy")] {
            assert!(s.contains(needle), "{needle} is nowhere in main.rs");
        }
        // A hidden window cannot cancel shutdown and is killed after 5 s, so neither of these may come back.
        assert!(!s.contains(concat!("HWND_", "MESSAGE")), "a message-only window never receives WM_QUERYENDSESSION");
        assert!(!s.contains(concat!("CreateWindow", "ExW")), "the watch opens its own window again instead of using the app's");
        // Both are started at launch, or none of this runs at all.
        assert!(s.contains(concat!("watch_session_end(app.", "handle());")), "the session-end watch is never installed");
        assert!(s.contains(concat!("keep_awake_thread", "(awake)")), "the keep-awake thread is never started");
        let install = body_of(&s, concat!("fn watch_session", "_end("));
        assert!(install.contains(concat!("get_webview_window(", "\"main\")")), "the subclass is not on the app's main window");
        assert!(install.contains(concat!("SetWindow", "Subclass(hwnd, Some(session_end_proc)")), "the window is not subclassed");

        let body = body_of(&s, concat!("unsafe extern \"system\" fn session_end", "_proc("));
        let q = body.find(concat!("WM_QUERY", "ENDSESSION =>")).expect("the proc does not handle the query");
        let block = body.find(concat!("block_shutdown", "(hwnd)")).expect("no block reason is created");
        let leave = body.find(concat!("shutdown_leave", "(raw)")).expect("the Leave does not run from the proc");
        assert!(q < block && block < leave, "the block reason is not created before the Leave runs");
        assert!(body.contains(concat!("SHUTDOWN_LEAVING.swap(true, ", "Ordering::SeqCst)")), "a second query would start a second Leave");
        assert!(body.contains(concat!("if critical { LRESULT(1) } else { ", "LRESULT(0) }")), "the answer is not FALSE, or a forced end is not answered TRUE at once");
        assert!(body.contains(concat!("std::thread::spawn(move || shutdown_leave", "(raw))")), "the Leave runs ON the UI thread, which makes the app unresponsive to Windows");

        // The release: asked for by the Leave, done by the window's own thread. B7 made the ASK a Drop guard, so the
        // order is no longer textual — it is structural. The guard is installed before the Leave runs, and Drop fires
        // it on every way out, including an unwind. What this pin now holds is that there IS exactly one ask and that
        // the guard wraps the work.
        let run = body_of(&s, concat!("fn shutdown_leave", "("));
        let guard = run.find(concat!("sync_launch::OnDrop::", "new(")).expect("the Leave never asks for the release");
        assert_eq!(run.matches(concat!("PostMessage", "W(")).count(), 1, "the ask happens somewhere other than the guard, or not at all");
        assert!(guard < run.find(concat!("leave_run", "(")).unwrap(), "the guard is installed after the Leave it is meant to survive");
        let destroy = body.find(concat!("ShutdownBlockReason", "Destroy")).expect("the proc never releases the block");
        assert!(body.find(concat!("WM_LEAVE_DONE", " =>")).unwrap() < destroy, "the block is released outside the WM_LEAVE_DONE arm");
    }

    /// The reason goes to Windows as a pointer to wide characters, read up to a zero: without the zero Windows reads past
    /// the buffer, and a zero inside cuts the sentence short. The sentence is free to change; its end is not.
    #[test]
    fn the_shutdown_block_reason_is_handed_to_windows_ending_in_a_zero() {
        let reason = super::shutdown_block_reason();
        assert_eq!(reason.last(), Some(&0), "the reason's wide string has lost the zero that ends it");
        assert_eq!(reason.iter().filter(|c| **c == 0).count(), 1, "a zero inside the reason cuts it short");
        assert!(reason.len() > 1, "the reason is empty");
        // and it is that string, whole, whose start Windows is given
        let b = body_of(&src(), concat!("fn block_shutdown", "("));
        assert!(b.contains(concat!("let reason = shutdown_block", "_reason();")), "the block is not created from the checked string");
        assert!(b.contains(concat!("PCWSTR(reason", ".as_ptr())")), "Windows is not given the start of the checked string");
    }

    /// **ROW 4: the fast Leave is the SAME Leave on shorter bounds**, not a second one.
    #[test]
    fn the_shutdown_leave_is_the_ordinary_leave_on_shorter_bounds() {
        let s = src();
        assert_eq!(s.matches(concat!("fn leave_run", "(")).count(), 1, "there is more than one Leave");
        assert!(body_of(&s, concat!("fn shutdown_leave", "(")).contains(concat!("leave_run(&app, LeaveBounds::", "SHUTDOWN)")), "the shutdown path does not reuse leave_run");
        assert!(body_of(&s, concat!("fn leave_close", "_requested(")).contains(concat!("leave_run(&app, LeaveBounds::", "NORMAL)")), "the close path does not use the normal bounds");
        // What the fast Leave drops is WAITING: both waits are shorter than the ordinary ones. (D758: the export, which
        // kept the largest share of the shutdown bound, went with the save to the stick, and its two rows with it.)
        assert!(LeaveBounds::SHUTDOWN.seat_polls < LeaveBounds::NORMAL.seat_polls);
        assert!(LeaveBounds::SHUTDOWN.flight_polls < LeaveBounds::NORMAL.flight_polls);
    }

    /// **R4-1 (B1): a session end DURING the keeper's close JOINS it.** No second Leave, and no exit on the shutdown
    /// bound — exiting there once orphaned a running export. D758: the close it joins exits the app itself once its
    /// seats have ended, so the join never exits: it only waits, then releases the block.
    #[test]
    fn a_session_end_during_the_keepers_close_joins_it_and_does_not_exit_on_the_shutdown_bound() {
        let s = src();
        let body = body_of(&s, concat!("fn shutdown", "_leave("));
        // it waits on THAT Leave's worst case, not on the shutdown's own bound
        assert!(body.contains(concat!("LeaveBounds::NORMAL.worst", "_case()")), "the join is not bounded by the running Leave's own bound");
        assert!(!body.contains(concat!("LeaveBounds::SHUTDOWN.worst", "_case()")), "the join cuts at the shutdown's own bound");
        // D758 (B's read): and it really waits on that bound; a loop that never runs releases the block mid-close
        assert!(body.contains(concat!("while t0.elapsed() < ", "bound {")), "the join does not wait out the running Leave's bound");
        // and the exit is a DECISION carried in the message, not unconditional
        assert!(body.contains(concat!("WPARAM(u32::from(exit_after.get()) as ", "usize)")), "the post does not carry whether to exit");
        // D758 (was: the join exits only when the phase reads SHOWN, a phase the stick's result screen set and that is removed)
        assert!(body.contains(concat!("exit_after.set(", "false);")) && !body.contains(concat!("exit_after.set(", "true")), "the join exits a close it did not start: that close exits the app itself");
        let proc_body = body_of(&s, concat!("unsafe extern \"system\" fn session_end", "_proc("));
        assert!(proc_body.contains(concat!("if wparam.0 != ", "0 {")), "the proc exits whatever the Leave did");
        assert!(proc_body.contains(concat!("SHUTDOWN_LEAVING.store(false, ", "Ordering::SeqCst)")), "after a release that does not exit, the guard stays latched and no later session end can be answered");
        let exit_at = proc_body.find(concat!("std::process::exit", "(0)")).expect("no exit");
        let destroy = proc_body.find(concat!("ShutdownBlockReason", "Destroy")).expect("no release");
        assert!(destroy < exit_at, "the block is released after the exit, which never happens");
        // NORMAL's worst case really is longer than the shutdown bound, or the join would be the bug again
        assert!(LeaveBounds::NORMAL.worst_case() > LeaveBounds::SHUTDOWN.worst_case());
        // D758: the bounds' shape after the export and step 6 went (was 10 + 5 + 600 + 60 + 900 = 1575 s and 1 + 1.5 + 30 + 6 = 38.5 s)
        assert_eq!(LeaveBounds::NORMAL.worst_case(), Duration::from_secs(915), "the keeper's close is no longer its two waits (10 s, 5 s) and the publish (900 s)");
        assert_eq!(LeaveBounds::SHUTDOWN.worst_case(), Duration::from_millis(2_500), "the shutdown Leave is no longer its two waits (1 s, 1.5 s)");
    }

    /// **R4-3 (B3): WM_ENDSESSION is chained.** tao handles it (tao-0.35.3 event_loop.rs:2384-2392, loop_destroyed),
    /// and this subclass runs first.
    #[test]
    fn the_end_of_session_message_is_chained_to_tao() {
        let body = body_of(&src(), concat!("unsafe extern \"system\" fn session_end", "_proc("));
        let arm = body.find(concat!("WM_ENDSESSION", " =>")).expect("no WM_ENDSESSION arm");
        let rest = &body[arm..];
        let end = rest.find("\n        }").unwrap_or(rest.len());
        assert!(rest[..end].contains(concat!("DefSubclassProc(hwnd, msg, wparam, ", "lparam)")), "tao never sees the end of session");
    }


    /// **R4-5 (B6): the hold is released on the path that SET it**, whatever the OS answered. A success that returns 0
    /// would otherwise strand the hold for the life of the process.
    #[test]
    fn the_keep_awake_hold_is_recorded_from_the_call_not_from_the_answer() {
        let body = body_of(&src(), concat!("fn keep_awake", "_thread("));
        let set = body.find(concat!("SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM", "_REQUIRED)")).expect("no hold");
        let mark = body.find(concat!("held = ", "hold;")).expect("the hold is never recorded");
        let check = body.find(concat!("if prev == EXECUTION_STATE", "(0)")).expect("a refusal is no longer noticed at all");
        assert!(set < mark, "the hold is recorded before it is taken");
        assert!(mark < check, "the hold is recorded only when the OS answered non-zero, so a 0 strands it");
        assert_eq!(body.matches(concat!("held = ", "hold")).count(), 1, "the hold is recorded in more than one place");
        let prev_at = body.find(concat!("let prev = if ", "hold")).expect("no call — re-point this test");
        assert!(!body[prev_at..mark].contains(concat!("if ", "prev")), "the record is inside a test of the answer");
    }

    /// **ROW 5: the hold is the SYSTEM, never the DISPLAY, and it lives on one long-lived thread** — Windows drops
    /// the state when the thread that set it exits.
    #[test]
    fn the_keep_awake_hold_is_system_only_and_lives_on_one_thread() {
        let s = src();
        assert!(!s.contains(concat!("ES_DISPLAY", "_REQUIRED")), "the display is held: the screen would never sleep");
        let body = body_of(&s, concat!("fn keep_awake", "_thread("));
        assert!(body.contains(concat!("ES_CONTINUOUS | ES_SYSTEM", "_REQUIRED")), "the hold is not ES_CONTINUOUS | ES_SYSTEM_REQUIRED");
        assert!(body.contains(concat!("SetThreadExecutionState(ES_", "CONTINUOUS)")), "the release is not ES_CONTINUOUS alone");
        assert!(body.contains(concat!("keep_awake_transition(held, ", "work)")), "the thread does not use the decision the pure test covers");
        assert!(body.contains(concat!("LEAVE_PHASE.load(Ordering::SeqCst) == ", "LEAVE_RUNNING")), "the hold is dropped when the Leave drains the seats, which is when the export starts");
        assert!(body.contains("loop {"), "the thread does not stay alive, so the OS drops the hold with it");
    }

    /// **B7: nothing on the shutdown path may die without releasing the block**, and the Panes lock is recovered,
    /// not unwrapped — row 5 already treats that same mutex as poisonable.
    #[test]
    fn the_shutdown_path_releases_the_block_even_if_the_leave_panics() {
        let s = src();
        let body = body_of(&s, concat!("fn shutdown", "_leave("));
        // the post is a GUARD, so it happens on every way out of this function, including an unwind
        let guard = body.find(concat!("sync_launch::OnDrop::", "new(")).expect("the post is not a drop guard");
        let decision = body.find(concat!("exit_after.set", "(")).expect("the exit decision is not carried to the guard");
        assert!(guard < decision, "the guard is installed after the work it is meant to survive");
        assert_eq!(body.matches(concat!("PostMessage", "W(")).count(), 1, "there is a post outside the guard, or none inside it");
        // and leave_run no longer panics on a poisoned Panes lock
        let run = body_of(&s, concat!("fn leave", "_run("));
        assert!(!run.contains(concat!(".0.lock().", "unwrap()")), "the Panes lock is still unwrapped on the shutdown path");
        assert!(run.contains(concat!("harvest_guard::recover(app.state::<Panes>().0.", "lock())")), "the drain does not use the one recovery policy");
    }

    /// **R5-2: the thread reads the power source every poll**, so unplugging releases the hold and plugging in
    /// re-takes it while seats are live. The read is Windows' own, and its answer goes through the tested decision.
    #[test]
    fn the_keep_awake_hold_is_taken_on_mains_power_only() {
        let s = src();
        let body = body_of(&s, concat!("fn keep_awake", "_thread("));
        let read = body.find(concat!("ac_line", "_status()")).expect("the thread never reads the power source");
        let work = body.find(concat!("sync_launch::keep_awake", "_work(")).expect("the AC answer does not reach the decision");
        assert!(read < work, "the power source is read after the decision that uses it");
        assert!(body.contains("loop {") && read > body.find("loop {").unwrap(), "the power source is read once, not every poll");
        let probe = body_of(&s, concat!("fn ac_line", "_status("));
        assert!(probe.contains(concat!("GetSystemPower", "Status(")), "the probe is not Windows' own");
        assert!(probe.contains(concat!("ACLineStatus == ", "1")), "AC is not ACLineStatus == 1");
        assert!(probe.contains(concat!("ACLineStatus == ", "0")), "battery has no branch of its own, so battery and unknown cannot be told apart");
        let unknown = probe.rfind(concat!("} else {", "
        None")).is_some();
        assert!(unknown, "an unreadable power source does not fall through to None");
    }

    /// **ROW 5, said plainly:** no STRING this app can show may claim it stops a restart or a shutdown. It stops
    /// IDLE SLEEP. Comments are not swept — a comment explaining what Windows does is not a claim to the keeper — so
    /// this reads string literals in the Rust and the UI, and the text between tags in the HTML.
    #[test]
    fn no_string_the_app_can_show_claims_it_stops_a_restart() {
        let mut bad = Vec::new();
        for (name, text) in claim_sources() {
            eprintln!("sweep: {name}: {} strings read", read_strings(&name, &text).len());   // seen with --nocapture
            bad.extend(sweep_flags(&name, &text));
        }
        assert!(bad.is_empty(), "a string claims the app can stop a restart:\n{}", bad.join("\n"));
    }

    /// The strings the sweep reads in one source file (L307, pane A: one door, so the rows below read what the sweep reads). Rust is read
    /// as Rust (rust_shown_strings); the UI's JS and HTML keep shown_strings. A string that is one identifier ("block_shutdown") is code,
    /// not shown text, so it is not read.
    fn read_strings(name: &str, text: &str) -> Vec<String> {
        let all = if name.ends_with(".rs") { rust_shown_strings(text) } else { shown_strings(text, name.ends_with(".html")) };
        // a code identifier: identifier-shaped and snake_case or camelCase ("block_shutdown", "stopRestart"); a plain word such as a
        // button's "Restart" is shown text and stays read
        let identifier = |s: &str| {
            let mut cs = s.chars();
            let shaped = matches!(cs.next(), Some(c) if c.is_ascii_alphabetic() || c == '_') && cs.all(|c| c.is_ascii_alphanumeric() || c == '_');
            let b = s.as_bytes();
            shaped && (s.contains('_') || b.windows(2).any(|w| w[0].is_ascii_lowercase() && w[1].is_ascii_uppercase()))
        };
        all.into_iter().filter(|s| !identifier(s)).collect()
    }
    /// Rust as Rust (L307, pane A): the string literals of a Rust source, read whole, escapes and raw strings included, skipping comments,
    /// char literals ('"' among them) and any `#[cfg(test)]` item, which is code the app never shows. Every '"' in the file is then a
    /// string's delimiter, inside a string (escaped or raw), inside a comment, a char literal, or inside test code; none flips the reading.
    fn rust_shown_strings(text: &str) -> Vec<String> {
        const TEST_ATTR: &str = "#[cfg(test)]";
        let b = text.as_bytes();
        let n = b.len();
        let ident = |c: u8| c.is_ascii_alphanumeric() || c == b'_';
        let mut out = Vec::new();
        let (mut i, mut depth) = (0usize, 0i64);
        let mut pending_test = false;
        let mut test_until: Option<i64> = None; // inside test code until the brace depth falls back to this
        while i < n {
            let c = b[i];
            let next = if i + 1 < n { b[i + 1] } else { 0 };
            if c == b'/' && next == b'/' {
                while i < n && b[i] != b'\n' {
                    i += 1;
                }
                continue;
            }
            if c == b'/' && next == b'*' {
                let mut d = 1;
                i += 2;
                while i < n && d > 0 {
                    if b[i] == b'/' && i + 1 < n && b[i + 1] == b'*' {
                        d += 1;
                        i += 2;
                    } else if b[i] == b'*' && i + 1 < n && b[i + 1] == b'/' {
                        d -= 1;
                        i += 2;
                    } else {
                        i += 1;
                    }
                }
                continue;
            }
            let prev_ident = i > 0 && ident(b[i - 1]);
            if !prev_ident && (c == b'r' || (c == b'b' && next == b'r')) {
                let mut j = i + if c == b'b' { 2 } else { 1 };
                let mut hashes = 0;
                while j < n && b[j] == b'#' {
                    hashes += 1;
                    j += 1;
                }
                if j < n && b[j] == b'"' {
                    let start = j + 1;
                    let close = format!("\u{22}{}", "#".repeat(hashes));
                    let end = text[start..].find(&close).map(|k| start + k).unwrap_or(n);
                    if test_until.is_none() {
                        out.push(text[start..end].to_string());
                    }
                    i = (end + close.len()).min(n);
                    continue;
                }
            }
            if c == b'"' || (c == b'b' && next == b'"' && !prev_ident) {
                let start = i + if c == b'b' { 2 } else { 1 };
                let mut j = start;
                while j < n && b[j] != b'"' {
                    j += if b[j] == b'\\' { 2 } else { 1 };
                }
                let end = j.min(n);
                if test_until.is_none() {
                    out.push(text[start..end].to_string());
                }
                i = end + 1;
                continue;
            }
            if c == b'\'' {
                // a char literal ('x', '\n', '\u{22}', '"', '☐') is skipped whole; a lifetime ('a) is not a literal
                let rest = &text[i + 1..];
                let mut it = rest.char_indices();
                match it.next() {
                    Some((_, '\\')) => {
                        if let Some(k) = rest[1..].find('\'') {
                            if k <= 10 {
                                i += k + 3;
                                continue;
                            }
                        }
                    }
                    Some(_) => {
                        if let Some((k, '\'')) = it.next() {
                            i += k + 2;
                            continue;
                        }
                    }
                    None => {}
                }
                i += 1;
                continue;
            }
            if c == b'#' && text[i..].starts_with(TEST_ATTR) {
                pending_test = true;
                i += TEST_ATTR.len();
                continue;
            }
            if c == b';' && pending_test && test_until.is_none() {
                pending_test = false;
            }
            if c == b'{' {
                if pending_test && test_until.is_none() {
                    test_until = Some(depth);
                    pending_test = false;
                }
                depth += 1;
            }
            if c == b'}' {
                depth -= 1;
                if test_until == Some(depth) {
                    test_until = None;
                }
            }
            i += 1;
        }
        out
    }


    /// The sweep over one source file: each string it reads that claim_in flags, numbered as it was read.
    fn sweep_flags(name: &str, text: &str) -> Vec<String> {
        read_strings(name, text).into_iter().enumerate()
            .filter(|(_, s)| claim_in(s))
            .map(|(n, s)| format!("{name} string #{}: {}", n + 1, s.trim()))
            .collect()
    }

    // ── L307 (pane A): the sweep reads Rust as Rust. Step 0 (exo_memory/handback/p-l307-live-A_2026-12-06.md §1) found the split on '"'
    // flipped by a '"' char literal, escapes, comment quotes and raw strings, so it read about 44% of main.rs's strings and was green only
    // because it could not see three strings its own claim_in flags. One row per change; the fixtures are Rust source as text.

    #[test]
    fn sweep_reads_past_a_char_literal_quote() {
        let fx = r##"fn f() { let c = '"'; let s = "one"; let t = "two"; }"##;
        assert_eq!(read_strings("fx.rs", fx), vec!["one", "two"]);
    }

    #[test]
    fn sweep_reads_past_an_escaped_quote() {
        let fx = r##"let s = "a \" b"; let t = "two";"##;
        assert_eq!(read_strings("fx.rs", fx), vec![r#"a \" b"#, "two"]);
    }

    #[test]
    fn sweep_skips_quotes_inside_comments() {
        let fx = "// he said \"hi\nlet s = \"x\"; /* a \" stray */ let t = \"y\";";
        assert_eq!(read_strings("fx.rs", fx), vec!["x", "y"]);
    }

    #[test]
    fn sweep_reads_a_raw_string_whole() {
        let fx = r###"let r = r#"has " one"#; let s = "y";"###;
        assert_eq!(read_strings("fx.rs", fx), vec![r#"has " one"#, "y"]);
    }

    #[test]
    fn sweep_still_flags_a_true_claim_after_a_char_literal() {
        let fx = r##"fn f() { let c = '"'; let s = "this app stops the restart"; }"##;
        assert_eq!(sweep_flags("fx.rs", fx).len(), 1, "the claim the sweep exists for is missed");
    }

    #[test]
    fn sweep_does_not_read_strings_inside_test_code() {
        let fx = "#[cfg(test)]\nmod t { fn f() { let s = \"this app stops the restart\"; } }\nfn g() { let s = \"shown\"; }";
        assert_eq!(read_strings("fx.rs", fx), vec!["shown"]);
    }

    #[test]
    fn sweep_does_not_read_an_identifier_as_shown_text() {
        assert!(sweep_flags("fx.rs", r#"let s = "block_shutdown";"#).is_empty(), "an identifier is not shown text");
        assert_eq!(sweep_flags("fx.rs", r#"let s = "block shutdown";"#).len(), 1, "words still flag");
    }

    #[test]
    fn until_you_restart_is_not_a_claim_the_app_stops_one() {
        assert!(!claim_in("Keep the current app running; STOPs keep queuing behind busy panes until you restart."));
        assert!(!claim_in("stops until restart"));
        assert!(claim_in("this app stops the restart"), "the claim itself still flags");
    }

    #[test]
    fn claim_in_reads_multi_byte_text_without_panicking() {
        let s = format!("stop {}", "☐".repeat(40));
        assert!(!claim_in(&s));
    }

    /// Does this string claim the app stops a restart? A denial anywhere in it ("cannot", "never") makes it a true
    /// sentence instead, which is the one the app is allowed to say.
    fn claim_in(s: &str) -> bool {
        let heads = ["prevent", "stop", "block", "keep"];
        let tails = ["restart", "shutdown", "shut down", "shutting down", "reboot", "turning off", "turn off"];
        let denials = ["cannot", "can not", "can't", "does not", "doesn't", "never", "no app", "not a veto"];
        let low = s.to_lowercase();
        if denials.iter().any(|d| low.contains(d)) {
            return false;
        }
        for h in heads {
            let Some(i) = low.find(h) else { continue };
            let rest = &low[i + h.len()..];
            // a char boundary at or below 60 bytes (L307: reading every string meant multi-byte text reached here and panicked)
            let mut cut = rest.len().min(60);
            while !rest.is_char_boundary(cut) {
                cut -= 1;
            }
            let window = &rest[..cut];
            // "… until you restart" says when something happens, not that the app stops it (L307)
            let claimed = |t: &str| window.match_indices(t).any(|(j, _)| !(window[..j].ends_with("until ") || window[..j].ends_with("until you ")));
            if tails.iter().any(|t| claimed(*t)) {
                return true;
            }
        }
        false
    }

    /// The sweep is not vacuous: it catches the claim, and lets the true sentence through.
    #[test]
    fn the_restart_claim_sweep_catches_a_claim_and_allows_the_true_sentence() {
        // built from pieces, so the fixture is not itself a shown string the sweep would flag
        let bad = format!("let s = {}Consonance {} your PC from {}{};", char::from(34), concat!("ke","eps"), concat!("restart","ing"), char::from(34));
        let bad = bad.as_str();
        let good = "let s = \"Consonance cannot stop a Windows restart; it only prevents idle sleep\";";
        assert_eq!(shown_strings(bad, false).len(), 1);
        assert!(claim_in(&shown_strings(bad, false)[0]), "the sweep misses the claim it exists for");
        assert!(!claim_in(&shown_strings(good, false)[0]), "the sweep flags the true sentence");
        assert!(!claim_in("Consonance holds off idle sleep while a seat is live"), "the sweep flags what the app DOES do");
    }

    /// Every file a shown string could hide in: this source, its pure half, and the UI the keeper reads.
    fn claim_sources() -> Vec<(String, String)> {
        let mut out = vec![
            ("src/main.rs".to_string(), src()),
            ("src/sync_launch.rs".to_string(), fs::read_to_string("src/sync_launch.rs").unwrap()),
        ];
        for entry in fs::read_dir("../ui").expect("no ui dir").flatten() {
            let p = entry.path();
            if p.extension().map(|e| e == "js" || e == "html").unwrap_or(false) {
                out.push((p.display().to_string(), fs::read_to_string(&p).unwrap_or_default()));
            }
        }
        out
    }

    /// The double-quoted spans of a file, plus (for HTML) the text between tags. Rough on purpose: it may take a few
    /// spans that are not shown, which costs a false alarm, never a miss.
    fn shown_strings(text: &str, html: bool) -> Vec<String> {
        let mut out = Vec::new();
        for (i, span) in text.split('"').enumerate() {
            if i % 2 == 1 && !span.contains('\n') {
                out.push(span.to_string());
            }
        }
        if !html {
            return out;
        }
        let mut depth = 0i32;
        let mut node = String::new();
        for ch in text.chars() {
            match ch {
                '<' => {
                    depth += 1;
                    if !node.trim().is_empty() {
                        out.push(node.trim().to_string());
                    }
                    node.clear();
                }
                '>' => depth -= 1,
                c if depth <= 0 => node.push(c),
                _ => {}
            }
        }
        out
    }

    /// **P-LEAVE-2 (b) 2:** what `map.insert` replaces reaches `kill_replaced`, whose closure kills that session.
    #[test]
    fn insert_pane_kills_a_live_session_it_replaces() {
        let s = src();
        let body = body_of(&s, concat!("fn insert", "_pane("));
        let at = body.find(concat!("sync_launch::kill_replaced(map.insert(id, session), &mut |", "old: &mut PtySession| {")).expect("the replaced session is dropped unkilled");
        assert!(body[at..].split('\n').take(3).collect::<String>().contains(concat!("old.killer.", "kill()")), "the closure does not kill the replaced session");
    }

    /// §2.7 D-1: the close never reads the killer's result, and waits on the pids through the process LIST, after the
    /// sessions — and with them every killer's handle — have been dropped.
    #[test]
    fn the_close_waits_on_the_pids_and_never_reads_the_killers_result() {
        let s = src();
        let body = body_of(&s, concat!("fn leave", "_run("));
        assert!(body.contains(concat!("let _ = s.killer", ".kill();")), "the seats are not killed through their killers");
        assert_eq!(body.matches(concat!("killer.", "kill()")).count(), 1, "the killer's result is read somewhere");
        let wait = body.find(concat!("sync_launch::await", "_seats(")).expect("the close does not wait on the seats");
        let loop_end = body.find(concat!("image: s.image.take() });\n    ", "}")).expect("the kill loop changed — re-point this test");
        assert!(loop_end < wait, "the wait begins while the sessions are still held");
        // P-LEAVE-3 ROW 4 re-pointed this line: the bound is LeaveBounds's, not the constant. The probe and the order
        // are what this test guards, and both are unchanged; the bound itself is pinned in the ROW 4 test.
        assert!(body[wait..].starts_with(concat!("sync_launch::await_seats(&seats, b.seat_polls, &proc", "_listed,")), "the wait does not use the process-list probe");
        assert_eq!(LeaveBounds::NORMAL.seat_polls, SEAT_TEARDOWN_POLLS, "the keeper's close no longer waits the measured 5 s");
    }

    /// §2.2 step 6: the close request is prevented and becomes the Leave. D757 piece 3: the Leave no longer reaches SHOWN
    /// (that came after the save to the stick); the Leave now exits once the seats end. D758: SHOWN and the Leave
    /// screen's button (`leave_exit`) are removed, and the row that pinned the button's phase check with them.
    #[test]
    fn the_window_close_becomes_the_leave_and_the_leave_exits_once_the_seats_have_ended() {
        let s = src();
        let hook = &s[s.find(concat!(".on_window", "_event(")).expect("no window event hook")..];
        let hook = &hook[..hook.find(concat!(".run(tauri::generate", "_context!())")).expect("hook end — re-point")];
        assert!(hook.contains(concat!("api.prevent", "_close();")) && hook.contains(concat!("leave_close", "_requested(")));
        let run = body_of(&s, concat!("fn leave", "_run("));
        let wait = run.find(concat!("sync_launch::await", "_seats(")).expect("the close does not wait on the seats");
        let out = run.find(concat!("app.", "exit(0);")).expect("the close never exits");
        assert!(wait < out && run.matches(concat!("app.", "exit(")).count() == 1, "the close exits before the seats are waited for, or in more than one place");
    }

    /// D758 (A's cut, whose mutants found it unpinned): a second close request meets the close already running. It
    /// answers "busy" and starts no second Leave.
    #[test]
    fn a_second_close_request_answers_busy_and_starts_no_second_leave() {
        let body = body_of(&src(), concat!("fn leave_close", "_requested("));
        assert_eq!(body.matches(concat!("leave_run", "(")).count(), 1, "a close request can start a second Leave");
        let running = body.find("Err(_) =>").expect("no arm for a close already running");
        assert!(body[running..].contains(concat!("\"phase\": ", "\"busy\"")), "a second close request says nothing");
    }

    /// A seat spawned once the close has begun would outlive it (once: write under the save, F1). §2.9 B2-1: the spawn funnel enters a
    /// FLIGHT — the count raised before the phase is read — before anything is opened, and the session carries it.
    #[test]
    fn no_seat_wakes_once_the_close_has_begun() {
        let s = src();
        let body = body_of(&s, concat!("fn spawn_claude", "_pane("));
        let gate = body
            .find(concat!("sync_launch::enter_flight(&SPAWNS_IN_FLIGHT, &LEAVE_PHASE, LEAVE", "_IDLE)"))
            .expect("the spawn funnel does not enter a flight");
        assert!(gate < body.find(concat!("native_pty", "_system()")).unwrap(), "the flight is entered after the PTY is opened");
        assert!(body.contains(concat!("killer, pid, image, flight: ", "Some(flight) })")), "the session does not carry its flight");
    }

    /// §2.9 B2-1: the flight is released when the caller's insert into Panes has COMPLETED — so every insert goes through
    /// the one helper that takes the flight out, inserts, and only then drops it.
    #[test]
    fn every_spawned_session_reaches_panes_through_the_helper_that_releases_its_flight() {
        let s = src();
        assert_eq!(s.matches(concat!("panes.0.lock().unwrap()", ".insert(")).count(), 0, "a session is inserted without releasing its flight");
        assert_eq!(s.matches(concat!("insert_pane(&", "panes, ")).count(), 11, "not every spawn site inserts through insert_pane");
        let body = body_of(&s, concat!("fn insert", "_pane("));
        let take = body.find(concat!("let flight = session.flight", ".take();")).expect("the flight is not kept out of the session until the insert");
        let insert = body.find(concat!("map.insert", "(")).expect("no insert");
        let release = body.find(concat!("drop(", "flight)")).expect("the flight is not dropped");
        assert!(take < insert && insert < release, "the flight is released before the insert completes");
    }

    /// §2.9 B2-1: the close sets its phase (leave_close_requested), then waits for the flights, then drains.
    #[test]
    fn the_close_waits_for_spawns_in_flight_before_it_drains() {
        let s = src();
        let req = body_of(&s, concat!("fn leave_close", "_requested("));
        assert!(req.find(concat!("LEAVE_PHASE.compare_exchange(LEAVE_IDLE, ", "LEAVE_RUNNING")).unwrap() < req.find(concat!("leave", "_run(&app, LeaveBounds::NORMAL)")).unwrap());
        let run = body_of(&s, concat!("fn leave", "_run("));
        // P-LEAVE-3 ROW 4 re-pointed this line, as above; NORMAL still carries the measured constant.
        let wait = run.find(concat!("sync_launch::await_flights(&SPAWNS_IN_FLIGHT, b.flight", "_polls,")).expect("the close does not wait for flights");
        assert_eq!(LeaveBounds::NORMAL.flight_polls, SPAWN_FLIGHT_POLLS, "the keeper's close no longer waits for flights");
        assert!(wait < run.find(concat!(".drain", "()")).unwrap(), "the close drains before the flights have landed");
        // D757 piece 3: the row that carried the in-flight count into the save's DONE went with the save (no stick).
    }

    /// §2.9 B2-2: the probe asks about the app itself in the SAME enumeration, and reads the answer through
    /// `sync_launch::listing_from`, so an empty list is CANNOT TELL.
    #[test]
    fn the_process_list_probe_asks_about_the_app_itself_in_the_same_call() {
        let s = src();
        let body = body_of(&s, concat!("fn proc", "_listed("));
        assert!(body.contains(concat!("refresh_pids_specifics(&[spid, ", "own],")) && body.contains(concat!("sync_launch::listing", "_from(")), "{body}");
    }

    /// The process-list probe's positive control: a probe that always answered "gone" would make every seat end at once
    /// and every Leave read DONE. It must see a process that is running — this test's own — under its own image.
    #[test]
    fn the_process_list_probe_sees_a_running_process_under_its_image() {
        let crate::sync_launch::Listing::Running(me) = super::proc_listed(std::process::id()) else {
            panic!("the probe does not list this running process")
        };
        let exe = std::env::current_exe().unwrap().file_name().unwrap().to_string_lossy().to_string();
        assert_eq!(me.name.to_ascii_lowercase(), exe.to_ascii_lowercase());
    }

    /// §2.7 D-4: the launch cleanup runs after `set_dirs` and before the launch verdict. (D757: it used to be pinned before this
    /// launch's own waiter, which stood right after the verdict and is removed with the USB mode.)
    #[test]
    fn the_launch_cleanup_runs_after_the_resolver_and_before_the_launch_verdict() {
        let s = src();
        assert_eq!(s.matches(concat!("leave_cleanup_at", "_launch();")).count(), 1);
        let clean = s.find(concat!("            leave_cleanup_at", "_launch();")).unwrap();
        let dirs = s.find(concat!("set_dirs(&get_state()); // resolve ", "configurable")).unwrap();
        let verdict = s.find(concat!("            let (launch_verdict, set_aside) = sync_at", "_launch();")).unwrap();
        assert!(dirs < clean && clean < verdict);
    }
}

/// D133 — PUBLISH AT CLOSE (the keeper's ruling, 2026-09-24 17:18, "Publish at close (Recommended)"): the ATTENDED close —
/// the Leave window, on the keeper's own bounds — also runs `close.js` and shows its outcome beside the stick result; the
/// UNATTENDED paths (the OS ending the session, and the exit waiter) never publish.
#[cfg(test)]
mod publish_at_close_tests {
    use super::{publish_outcome, LeaveBounds, LEAVE_PUBLISH_TIMEOUT};
    use std::time::Duration;

    // ── what the window is told: the outcome, from close.js's own exit code and lines ───────────────────────────────
    #[test]
    fn a_publish_shows_the_sha_it_moved_the_remote_from_and_to() {
        let out = "consonance close · D · C:\\data -> C:\\state\n  published: main 1a2b3c4 -> origin (was 9486b30)\n  remote confirms: refs/heads/main = 1a2b3c4   (asked the remote, not the push)\n";
        let p = publish_outcome(Some(0), out, "", false, None);
        assert_eq!(p["outcome"], "PUBLISHED");
        assert_eq!((p["from"].as_str(), p["to"].as_str()), (Some("9486b30"), Some("1a2b3c4")));
    }

    #[test]
    fn nothing_to_publish_is_shown_as_unchanged_with_the_remote_head() {
        let p = publish_outcome(Some(0), "  nothing to publish: the remote is already at 9486b30\n", "", false, None);
        assert_eq!((p["outcome"].as_str(), p["at"].as_str()), (Some("UNCHANGED"), Some("9486b30")));
    }

    #[test]
    fn a_refusal_is_shown_verbatim_with_its_exit_code_never_skipped() {
        let why = "close.js: REFUSED — the state set was not prepared: REFUSED_DIVERGED\n  board.jsonl: the remote holds 12 row(s) this machine does not\n  Nothing was published.";
        let p = publish_outcome(Some(1), "consonance close · D\n", why, false, None);
        assert_eq!(p["outcome"], "REFUSED");
        assert_eq!(p["code"], 1);
        let text = p["text"].as_str().unwrap();
        assert!(text.contains("REFUSED_DIVERGED") && text.contains("the remote holds 12 row(s)") && text.contains("Nothing was published."), "{text}");
    }

    #[test]
    fn a_publish_that_runs_past_its_bound_is_shown_as_timed_out_not_as_published() {
        let p = publish_outcome(None, "  published: main 1a2b3c4 -> origin (was 9486b30)\n", "", true, None);
        assert_eq!(p["outcome"], "TIMED_OUT");
    }

    #[test]
    fn a_publish_that_could_not_start_is_shown_with_its_reason() {
        let p = publish_outcome(None, "", "", false, Some("could not start node (not found)".into()));
        assert_eq!((p["outcome"].as_str(), p["text"].as_str()), (Some("FAILED"), Some("could not start node (not found)")));
    }

    #[test]
    fn a_clean_exit_without_a_published_line_is_shown_as_closed_with_its_last_line() {
        let p = publish_outcome(Some(0), "  the remote already holds this tree's HEAD (9486b30).\n  CLOSED — the state on this machine is on the remote at 9486b30.\n", "", false, None);
        assert_eq!(p["outcome"], "CLOSED");
        assert!(p["text"].as_str().unwrap().contains("CLOSED — the state on this machine is on the remote at 9486b30."));
    }

    // ── attended vs unattended ─────────────────────────────────────────────────────────────────────────────────────
    #[test]
    fn the_os_ending_the_session_never_publishes_and_the_keepers_close_does_within_a_bound() {
        assert!(LeaveBounds::SHUTDOWN.publish.is_none(), "the unattended shutdown Leave would publish");
        assert_eq!(LeaveBounds::NORMAL.publish, Some(LEAVE_PUBLISH_TIMEOUT));
        assert!(LEAVE_PUBLISH_TIMEOUT >= Duration::from_secs(300), "a 100 MB state push needs minutes");
    }

    #[test]
    fn the_keepers_close_worst_case_counts_the_publish_so_a_shutdown_join_waits_for_it() {
        // D758: the export term is gone from both bounds (was `>= LEAVE_PUBLISH_TIMEOUT + NORMAL.export` and
        // `< SHUTDOWN.export + 60 s`); what this row holds is unchanged: the publish counts, and only where it may run.
        assert!(LeaveBounds::NORMAL.worst_case() >= LEAVE_PUBLISH_TIMEOUT);
        // The shutdown bounds are unchanged by this: no publish term.
        let s = LeaveBounds::SHUTDOWN;
        assert!(s.worst_case() < Duration::from_secs(60));
    }

}

#[cfg(test)]
mod jev_shadow_start_tests {
    /// D164 (pane A, 2026-09-27): THE PIN IS NOW THE ABSENCE. The keeper, 11:34: "just dont use jev, revoke key"
    /// (`exo_memory/loop/plan_jev_off_2026-09-27.md`). Until then this test (D104) pinned the runner's start right
    /// after the exit waiter on every launch; that start is what was retired, so the same source-shape check now pins
    /// that nothing starts it. The function stays as a dated trace, and it is referenced from nowhere but its own
    /// definition — not called, not passed as a function value, not spawned on a thread. The site where the call
    /// stood carries the date, the keeper's words and the plan path, so a reader there learns why it is gone.
    /// What it kept from D104, still true of the trace: windowless, and the key and the data dir never handed over.
    #[test]
    fn the_app_no_longer_starts_the_jev_shadow_runner_and_the_old_site_says_why() {
        // Every needle is split with concat! so this test's own text never matches what it searches for (D104's
        // lesson: an unsplit needle, or this comment spelling a statement out, counts itself).
        let src = crate::app_src();
        assert_eq!(
            src.matches(concat!("start_jev", "_shadow")).count(),
            1,
            "the retired runner start is referenced outside its own definition — something starts Jev again"
        );
        assert_eq!(
            src.matches(concat!("\"jev-shadow", "-runner.js\"")).count(),
            1,
            "the runner file is named outside the retired function — a second way to start it"
        );
        let site = src
            // D757: anchored on the launch verdict's line; the exit waiter's call that stood after it is removed with the USB mode
            .split(concat!("let (launch_verdict, set_aside) = sync_at", "_launch();\n"))
            .nth(1)
            .and_then(|s| s.split(concat!("let _ = SHUTDOWN", "_APP.set(")).next())
            .expect("the launch site after the launch verdict");
        // The date as its own stamp: a bare "2026-09-27" is also inside the plan's file name, so it proved nothing alone.
        for needle in ["D164, 2026-09-27:", "just dont use jev, revoke key", concat!("plan_jev_off", "_2026-09-27.md")] {
            assert!(site.contains(needle), "the old call site does not carry its dated trace: missing `{needle}`");
        }
        let body = src
            .split(concat!("fn start_jev", "_shadow("))
            .nth(1)
            .and_then(|b| b.split("\nfn ").next())
            .expect("the retired runner start is kept as a trace");
        assert!(body.contains("\"jev-shadow-runner.js\""), "it does not start the runner file");
        assert!(body.contains("jev_shadow_args(std::process::id())"), "it does not pass the app's own pid");
        assert!(body.contains("NO_WINDOW | CREATE_NEW_PROCESS_GROUP"), "it would open a console window");
        assert!(!body.contains("AI_GATEWAY_API_KEY"), "the key must never be handed to a child by the app");
        assert!(!body.contains(".env(\"CONSONANCE_DATA\""), "CONSONANCE_DATA must not ride into this child (D098)");
    }
}

/// D757: THE USB MODE IS REMOVED. A `usb_mode` key left in an existing ~/.consonance.json is IGNORED: it loads with no complaint, changes
/// nothing in the Config, is not a key the Settings tab owns, and a save leaves it as it was written, like any key the tab does not own.
/// Saves work on a TEMP file, never the live one. This module is the one place the key's name is left in the tree.
#[cfg(test)]
mod usb_mode_removed_tests {
    use super::*;

    const KEY: &str = "usb_mode";

    fn tmp(name: &str, text: Option<&str>) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("usbremoved-{}-{}", std::process::id(), name));
        let _ = fs::create_dir_all(&d);
        let p = d.join(".consonance.json");
        let _ = fs::remove_file(&p);
        if let Some(t) = text {
            fs::write(&p, t).unwrap();
        }
        crate::test_scratch::Scratch::inside(d, p)
    }
    fn read_obj(p: &Path) -> serde_json::Map<String, serde_json::Value> {
        match serde_json::from_str::<serde_json::Value>(&fs::read_to_string(p).unwrap()).unwrap() {
            serde_json::Value::Object(m) => m,
            other => panic!("not an object: {other}"),
        }
    }

    /// true, false and every wrong type: no complaint, and the Config is the one the same file without the key gives.
    #[test]
    fn a_stale_key_loads_with_no_complaint_and_no_effect() {
        let (plain, bad) = parse_config(r#"{"data_dir":"some/data","machine_tag":"L"}"#);
        assert!(bad.is_empty(), "control: the plain file complained: {bad:?}");
        let plain = serde_json::to_value(&plain).unwrap();
        for v in ["true", "false", "\"true\"", "1", "null", "[true]", "{}"] {
            let text = format!(r#"{{"data_dir":"some/data","machine_tag":"L","{KEY}":{v}}}"#);
            let (c, bad) = parse_config(&text);
            assert!(bad.is_empty(), "{KEY}: {v} was named as a config problem: {bad:?}");
            assert_eq!(serde_json::to_value(&c).unwrap(), plain, "{KEY}: {v} changed the config");
        }
    }

    /// The key is not the Settings tab's: not in SETTINGS_KEYS, not a Config field, and nothing in the app reads a mode from it.
    #[test]
    fn the_key_is_gone_from_the_settings_keys_and_the_config() {
        assert!(!SETTINGS_KEYS.contains(&KEY), "SETTINGS_KEYS still owns {KEY}");
        let fields = serde_json::to_value(Config::default()).unwrap();
        assert!(fields.get(KEY).is_none(), "Config still has a {KEY} field");
        let src = crate::read_app_src().expect("read own source");
        for reader in [format!("{KEY}_on("), format!(".{KEY}"), concat!("USB_OFF", "_WHY").to_string(), concat!("start_exit", "_waiter(").to_string()] {
            assert_eq!(src.matches(reader.as_str()).count(), 0, "the app still reads the mode: {reader}");
        }
    }

    /// A save leaves a stale key exactly as written (true stays true), and a save of a file without it adds none.
    #[test]
    fn a_save_keeps_a_stale_key_as_written_and_adds_none() {
        let p = tmp("stale", Some(&format!(r#"{{"machine_tag":"L","{KEY}":true}}"#)));
        save_config_at(&p, &parse_config(&fs::read_to_string(&p).unwrap()).0).unwrap();
        save_config_at(&p, &Config { data_dir: "other/data".into(), ..Config::default() }).unwrap();
        let o = read_obj(&p);
        assert_eq!(o.get(KEY), Some(&serde_json::json!(true)), "a save changed or dropped the stale key");
        assert_eq!(o.get("data_dir"), Some(&serde_json::json!("other/data")), "control: the save did write");
        let q = tmp("none", Some(r#"{"machine_tag":"L"}"#));
        save_config_at(&q, &parse_config(&fs::read_to_string(&q).unwrap()).0).unwrap();
        assert!(!read_obj(&q).contains_key(KEY), "a save added the key");
        let fresh = tmp("fresh", None);
        save_config_at(&fresh, &Config::default()).unwrap();
        assert!(!read_obj(&fresh).contains_key(KEY), "a fresh machine's file got the key");
    }

    /// The Settings tab no longer offers it: no checkbox in index.html, no read or write of it in app.js.
    #[test]
    fn the_settings_tab_no_longer_offers_it() {
        let html = fs::read_to_string("../ui/index.html").expect("read ui/index.html");
        let app = fs::read_to_string("../ui/app.js").expect("read ui/app.js");
        assert!(html.contains("id=\"apicredithelpers\""), "control: the Settings tab is where this test looks");
        assert!(!html.contains("id=\"usbmode\""), "index.html still has the USB checkbox");
        assert!(!app.contains("#usbmode") && !app.contains(KEY), "app.js still loads or saves the USB mode");
    }

    fn body_of(src: &str, sig: &str) -> String {
        let after = src.split(sig).nth(1).unwrap_or_else(|| panic!("no {sig} — re-point this test"));
        after[..after.find("\n}\n").expect("no end of function")].to_string()
    }

    /// B's D757 finding 1, as one row: the paths the mode once switched on cannot come back by an edit to one line.
    /// The close looks for no stick; the launch, from its resolver (`set_dirs`) to the shutdown hook, starts no process and
    /// no waiter; the launch verdict is the one Standalone line and the spawn funnel refuses nothing before its flight
    /// (nothing withholds the seats); the stick window's commands are
    /// gone; and no code line in this file names a dev/ script the stick used (comments may keep the history).
    #[test]
    fn the_close_and_the_launch_reach_for_no_stick_no_waiter_and_no_hold() {
        let src = crate::read_app_src().expect("read own source");
        let close = body_of(&src, concat!("fn leave", "_run("));
        assert!(close.contains(concat!("sync_launch::await", "_seats(")), "control: this is the close");
        for needle in [concat!("find_", "stick("), concat!("Stick", "Find"), concat!("sysinfo::", "Disks")] {
            assert!(!close.contains(needle), "the close looks for a stick again: {needle}");
        }
        let from = src.find(concat!("set_dirs(&get_state()); // resolve ", "configurable")).expect("no resolver in .setup()");
        let to = from + src[from..].find(concat!("SHUTDOWN_APP", ".set(")).expect("no SHUTDOWN_APP after the resolver");
        let setup = &src[from..to];
        for needle in [concat!("stick-", "waiter"), concat!("waiter", "_args"), concat!("Command::", "new(")] {
            assert!(!setup.contains(needle), "the launch starts something between its resolver and the shutdown hook: {needle}");
        }
        let verdict = body_of(&src, concat!("fn sync_at", "_launch() -> (sync_launch::Verdict, Vec<sync_launch::SetAsideOutcome>) {"));
        assert_eq!(
            verdict.trim(),
            concat!("(sync_launch::Verdict::Standalone { why: \"no launch sync: moving seats between computers was removed\".to_string() }, ", "Vec::new())"),
            "the launch verdict is no longer the one Standalone line"
        );
        let funnel = body_of(&src, concat!("fn spawn_claude", "_pane("));
        let flight = funnel.find(concat!("sync_launch::enter", "_flight(")).expect("no flight in the spawn funnel");
        assert!(!funnel[..flight].contains("return Err(") && !funnel[..flight].contains("?;"), "the spawn funnel refuses a seat before its flight: something withholds the seats again");
        for gone in [concat!("fn stick", "_state("), concat!("fn stick", "_release("), concat!("async fn stick_start", "_applier("), concat!("STICK", "_ARRIVAL")] {
            assert_eq!(src.matches(gone).count(), 0, "the stick window's half is back: {gone}");
        }
        let code: String = src.lines().filter(|l| !l.trim_start().starts_with("//")).collect::<Vec<_>>().join("\n");
        for script in [
            concat!("stick-", "apply.js"), concat!("stick-", "waiter.js"), concat!("tail-", "carry.js"), concat!("place-", "conversations.js"),
            concat!("LEAVING", ".ps1"), concat!("ARRIVING", ".ps1"), concat!("ON-", "EXIT.ps1"), concat!("TAKE-", "STICK.ps1"),
        ] {
            assert_eq!(code.matches(script).count(), 0, "a code line still names {script}");
        }
    }

    /// The launch stamp's shape (the contract with chain-status.js): `{"at": <RFC 3339, ms, UTC>, "pid": <n>}`, nothing
    /// else, no temp file left beside it, and a later launch's stamp replaces it. A data dir that cannot be written is an
    /// Err the launch logs, not a panic.
    #[test]
    fn the_launch_stamp_is_at_and_pid_written_whole() {
        let dir = crate::test_scratch::root().join(format!("launchstamp-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        let at = chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
        write_launch_stamp(&dir, &at, 4242).expect("the stamp was not written");
        let v: serde_json::Value = serde_json::from_str(&fs::read_to_string(dir.join(LAUNCH_STAMP_FILE)).unwrap()).unwrap();
        assert_eq!(v, serde_json::json!({ "at": at, "pid": 4242 }), "the stamp is not exactly at and pid");
        let parsed = chrono::DateTime::parse_from_rfc3339(v["at"].as_str().unwrap()).expect("at is not RFC 3339");
        assert_eq!(parsed.offset().local_minus_utc(), 0, "at is not UTC");
        assert!(v["at"].as_str().unwrap().ends_with('Z') && v["at"].as_str().unwrap().split('.').nth(1).map_or(false, |f| f.len() == 4), "at is not to the millisecond: {}", v["at"]);
        write_launch_stamp(&dir, "2026-12-21T22:00:00.000Z", 7).unwrap();
        let v: serde_json::Value = serde_json::from_str(&fs::read_to_string(dir.join(LAUNCH_STAMP_FILE)).unwrap()).unwrap();
        assert_eq!(v["pid"], 7, "a later launch's stamp did not replace the earlier one");
        let names: Vec<String> = fs::read_dir(&dir).unwrap().flatten().map(|e| e.file_name().to_string_lossy().to_string()).collect();
        assert_eq!(names, vec![LAUNCH_STAMP_FILE.to_string()], "something besides the stamp was left");
        assert!(write_launch_stamp(&dir.join("no-such-dir"), &at, 1).is_err(), "a write into a missing dir did not fail");
        assert!(body_of(&crate::read_app_src().unwrap(), concat!("fn write_launch", "_stamp(")).contains(concat!("write_json", "_atomic(")), "the stamp is not written temp-then-rename");
        let _ = fs::remove_dir_all(&dir);
    }

    /// The stamp is written once, after the resolver (so it lands in the configured data dir) and before the launch verdict,
    /// and a failed write is logged, never returned or unwrapped (the launch must not stop on it).
    #[test]
    fn the_launch_stamp_is_written_after_the_resolver_and_never_stops_the_launch() {
        let src = crate::read_app_src().expect("read own source");
        let call = concat!("            launch_stamp_at", "_launch();\n");
        assert_eq!(src.matches(call).count(), 1, "the stamp is not written exactly once");
        let at = src.find(call).unwrap();
        let resolver = src.find(concat!("            set_dirs(&get", "_state());")).expect("no resolver in .setup()");
        let verdict = src.find(concat!("let (launch_verdict, set_aside) = sync_at", "_launch();\n")).unwrap();
        assert!(resolver < at && at < verdict, "the stamp is not between the resolver and the launch verdict");
        let body = body_of(&src, concat!("fn launch_stamp_at", "_launch() {"));
        assert!(body.contains("plog(") && body.contains("app_started_at()") && !body.contains(".unwrap()") && !body.contains("?;"), "{body}");
    }
}

#[cfg(test)] #[path = "d476p4_review_c_tests.rs"] mod d476p4_review_c_tests;
#[cfg(test)] #[path = "d476p4_rr_c_tests.rs"] mod d476p4_rr_c_tests;
#[cfg(test)] #[path = "d476p4_rr2_c_tests.rs"] mod d476p4_rr2_c_tests;
#[cfg(test)] #[path = "second_read_tests.rs"] mod second_read_tests;
