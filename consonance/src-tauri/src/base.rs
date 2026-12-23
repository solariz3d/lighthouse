// base.rs: settings, folders, seeds, captures, logging, the two registries (letters, kept panes) and the small helpers everything calls.
//
// Part of the crate root. main.rs pulls this file in with `include!`, so everything here is in main.rs's own namespace and under
// main.rs's `use` lines, exactly as when it was written there. The code is first, in the order it stood in main.rs; its tests
// are below the tests line near the end, and new tests go there. A reader of the app's source as text reads this file too, and
// joins every file's code ahead of every file's tests (`read_app_src` in main.rs, tools/app-src.js).

// the shared MCP control-plane port (0 = not started); read when launching panes
static MCP_PORT: AtomicU16 = AtomicU16::new(0);

// Persisted config (~/.consonance.json). Old launcher-era fields (base/flags/instances
// + Instance struct) were dropped with the New/Instances tabs — serde ignores any
// unknown fields left in old config files, so removal is forward-compatible.
#[derive(Serialize, Deserialize, Clone, Default)]
struct Config {
    // configurable directories (Settings tab); empty = built-in default. Fixes portability.
    #[serde(default)]
    room_path: String,
    #[serde(default)]
    instances_dir: String,
    #[serde(default)]
    data_dir: String,
    // ambient location (Settings tab): the sky the instances wake under. Private — stored
    // only in ~/.consonance.json, read only by local session hooks, never transmitted.
    // Empty = built-in default. Makes the room's location system-agnostic, like the dirs.
    #[serde(default)]
    ambient_lat: String,
    #[serde(default)]
    ambient_lon: String,
    #[serde(default)]
    ambient_label: String,
    #[serde(default)]
    ambient_tz: String,
    // D757: the USB mode (D273) is removed. Its key left in an existing file is ignored like any key Config does not have
    // (the stale-key rows are the tests' only use of its name): no launch sync, no stick waiter, no stick at close, and (D757 piece 3) no stick window.
    // L247, THE RUN PRESET (his words, 2026-11-26 02:50: "there is our setup now which is normal, then in the settings is a turbo preset"):
    // "normal" (or missing, or "") is today's spawn; "turbo" is TURBO_SEATS. Kept as written: a value the tab does not know is saved back
    // unchanged, and refused at each spawn (seat_launch), never guessed at.
    #[serde(default)]
    run_preset: String,
    // L397 (B), THE API-CREDIT SWITCH (his words, 2026-12-21 05:2x: "this should be a thing in the settings ... will start off normally, but can be
    // turned on"): helper jobs use the monthly API credit only when ~/.consonance.json says `"api_credit_helpers": true`. OFF when
    // the key is absent, false, or any other type (named as bad); a save of a file that never had the key adds none while it is OFF.
    #[serde(default)]
    api_credit_helpers: bool,
    // Not a setting and never written to the file: these are defaults, because the file was there and could not be read. The page sends
    // back what it was given, so a save carrying this is refused while there is a file to lose (`save_config_at`).
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    unread: bool,
}

fn home() -> String {
    std::env::var("USERPROFILE").unwrap_or_else(|_| ".".into())
}

fn config_path() -> PathBuf {
    PathBuf::from(home()).join(".consonance.json")
}

/// Read one config field as text, accepting whatever JSON type it was actually written as.
/// A coordinate hand-written as `50.4452` is as valid as `"50.4452"` — the Settings tab writes
/// strings, but a human or a script editing the file by hand naturally writes a bare number.
fn stringish(v: &serde_json::Value, key: &str) -> String {
    match v.get(key) {
        Some(serde_json::Value::String(s)) => s.trim().to_string(),
        Some(serde_json::Value::Number(n)) => n.to_string(),
        Some(serde_json::Value::Bool(b)) => b.to_string(),
        _ => String::new(),
    }
}

const CONFIG_FIELDS: &[&str] = &[
    "room_path", "instances_dir", "data_dir",
    "ambient_lat", "ambient_lon", "ambient_label", "ambient_tz",
];

/// Parse ~/.consonance.json FIELD BY FIELD, so one malformed value can never discard the rest.
///
/// Why this exists rather than a plain `serde_json::from_str::<Config>`: `#[serde(default)]` fills
/// a MISSING field, never a wrong-TYPED one. On 2026-07-18 the ambient coordinates were written as
/// JSON numbers into `ambient_lat: String`; every build after that got `Err` for the whole file and
/// fell back to `Config::default()`, silently relocating `instances_dir` and `data_dir` to their
/// built-in defaults. The Main instance then woke in an empty `%USERPROFILE%\claude-instances\main`
/// while its 61 MB transcript sat untouched in the configured directory. One bad coordinate
/// orphaned a thread for nine days. Partial parse means a single bad field costs only itself.
///
/// Returns (config, complaints); `complaints` names anything present but unusable.
fn parse_config(s: &str) -> (Config, Vec<String>) {
    let mut bad = Vec::new();
    // A byte-order mark at the start is read past, as every other reader of this file does: it is what a script or an editor left,
    // and taking it for a broken file sent every folder back to its default.
    let v: serde_json::Value = match serde_json::from_str(s.trim_start_matches('\u{feff}')) {
        Ok(v) => v,
        Err(e) => {
            bad.push(format!("not valid JSON ({e})"));
            return (Config { unread: true, ..Config::default() }, bad);
        }
    };
    if !v.is_object() {
        bad.push("top level is not a JSON object".into());
        return (Config { unread: true, ..Config::default() }, bad);
    }
    // A field present as an array/object has no sane text reading — name it rather than swallow it.
    for k in CONFIG_FIELDS {
        if matches!(v.get(*k), Some(serde_json::Value::Array(_)) | Some(serde_json::Value::Object(_))) {
            bad.push((*k).to_string());
        }
    }
    // L397: api_credit_helpers is a boolean; anything else present is named and reads as OFF (the safe side)
    if matches!(v.get("api_credit_helpers"), Some(x) if !x.is_boolean()) {
        bad.push("api_credit_helpers".to_string());
    }
    let cfg = Config {
        room_path: stringish(&v, "room_path"),
        instances_dir: stringish(&v, "instances_dir"),
        data_dir: stringish(&v, "data_dir"),
        ambient_lat: stringish(&v, "ambient_lat"),
        ambient_lon: stringish(&v, "ambient_lon"),
        ambient_label: stringish(&v, "ambient_label"),
        ambient_tz: stringish(&v, "ambient_tz"),
        run_preset: stringish(&v, "run_preset"),
        api_credit_helpers: matches!(v.get("api_credit_helpers"), Some(serde_json::Value::Bool(true))),
        unread: false,
    };
    (cfg, bad)
}

/// A config problem must never be silent: it moves where every instance lives. Goes to stderr (dev)
/// AND to a file beside the config, because a release build has no console to print to.
fn complain(path: &Path, bad: &[String]) {
    let msg = format!(
        "[consonance] CONFIG PROBLEM in {}: {} — those settings fall back to built-in defaults, \
         which CHANGES WHERE YOUR INSTANCES LIVE. Fix the file, then close and open Consonance.",
        path.display(),
        bad.join(", ")
    );
    eprintln!("{msg}");
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(path.with_file_name(".consonance.log")) {
        let _ = writeln!(f, "{msg}");
    }
}

#[tauri::command]
fn get_state() -> Config {
    get_state_at(&config_path())
}

/// The settings file's text. Another program may hold it for a moment, so a read that fails is tried a few times; a missing file is not.
fn read_settings_text(path: &Path) -> std::io::Result<String> {
    let mut read = fs::read_to_string(path);
    for _ in 0..4 {
        if !matches!(&read, Err(e) if e.kind() != std::io::ErrorKind::NotFound) {
            break;
        }
        std::thread::sleep(Duration::from_millis(40));
        read = fs::read_to_string(path);
    }
    read
}

/// The settings at a given path (the command's is config_path(); the rows give a temp file, never the live one).
fn get_state_at(path: &Path) -> Config {
    let s = match read_settings_text(path) {
        Ok(s) => s,
        // No file at all is a fresh machine, not a failure — defaults are correct and stay quiet.
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Config::default(),
        Err(e) => {
            complain(path, &[format!("it could not be read ({e})")]);
            return Config { unread: true, ..Config::default() };
        }
    };
    let (cfg, bad) = parse_config(&s);
    if !bad.is_empty() {
        complain(path, &bad);
    }
    cfg
}

/// D273 (the chair, 2026-10-08): THE SETTINGS TAB OWNS ONLY ITS OWN KEYS. ~/.consonance.json also carries keys `Config` does not have (on D:
/// base, flags, instances, dream_model, dream_times, machine_tag, state_dir), and the save used to write the whole struct, so every Settings save
/// silently dropped them. These are the keys the tab owns (exactly Config's fields; a row holds the two lists equal), and a save changes these
/// and nothing else.
const SETTINGS_KEYS: &[&str] = &["room_path", "instances_dir", "data_dir", "ambient_lat", "ambient_lon", "ambient_label", "ambient_tz", "run_preset", "api_credit_helpers"];

/// The config file's new text: `existing` (None when there is no file yet) with the Settings tab's keys set from `cfg` and EVERY other key kept,
/// value for value. A file that exists but is not a JSON object is REFUSED by name, never overwritten: it may hold what someone needs, and a
/// guess at it would destroy that. A leading BOM is read past, as the hooks' readers do.
fn merged_config_text(existing: Option<&str>, cfg: &Config) -> Result<String, String> {
    let mut obj = match existing {
        None => serde_json::Map::new(),
        Some(raw) => match serde_json::from_str::<serde_json::Value>(raw.trim_start_matches('\u{feff}')) {
            Ok(serde_json::Value::Object(m)) => m,
            Ok(_) => return Err("it is not a JSON object, so it was NOT overwritten".to_string()),
            Err(e) => return Err(format!("it is not valid JSON ({e}), so it was NOT overwritten")),
        },
    };
    let had_preset = obj.contains_key("run_preset");
    let had_credit = obj.contains_key("api_credit_helpers");
    let owned = serde_json::to_value(cfg).map_err(|e| format!("the settings could not be written as JSON ({e})"))?;
    for k in SETTINGS_KEYS {
        if let Some(v) = owned.get(*k) {
            // a list or an object reached the page as an empty text (`stringish`), so an empty answer is not an edit of it
            if v.as_str() == Some("") && matches!(obj.get(*k), Some(serde_json::Value::Array(_) | serde_json::Value::Object(_))) {
                continue;
            }
            obj.insert((*k).to_string(), v.clone());
        }
    }
    // L247: an empty preset is "not set" (it runs as normal), so a save of a file that had no run_preset adds none; a fresh file gets every tab key
    if existing.is_some() && !had_preset && cfg.run_preset.is_empty() {
        obj.remove("run_preset");
    }
    // L397: OFF is the absent key, so a save of a file that had no api_credit_helpers, with the switch OFF, adds none
    if existing.is_some() && !had_credit && !cfg.api_credit_helpers {
        obj.remove("api_credit_helpers");
    }
    serde_json::to_string_pretty(&serde_json::Value::Object(obj)).map_err(|e| format!("the merged config could not be written as JSON ({e})"))
}

#[tauri::command]
fn save_config(cfg: Config) -> Result<(), String> {
    save_config_at(&config_path(), &cfg)?;
    set_dirs(&cfg); // apply the directory settings to the live resolver
    Ok(())
}

/// The save, at a given path (the command's is config_path(); the rows give a temp file, never the live one).
fn save_config_at(path: &Path, cfg: &Config) -> Result<(), String> {
    let existing = match read_settings_text(path) {
        Ok(s) => Some(s),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
        Err(e) => return Err(refuse_save(path, &format!("it could not be read ({e}), so it was NOT overwritten"))),
    };
    let text = merged_config_text(existing.as_deref(), cfg).map_err(|why| refuse_save(path, &why))?;
    if existing.is_some() && cfg.unread {
        return Err(refuse_save_until(
            path,
            "the file could not be read when this page opened, so the page holds defaults and the file was NOT overwritten",
            "Close and open Consonance, then change the setting again",
        ));
    }
    // L247: a save that changes the file backs it up first (the run preset's packet: "Back up the file first, the way the seat_models edit did")
    if let Some(old) = existing.as_deref().filter(|old| *old != text) {
        backup_before_save(path, old).map_err(|why| refuse_save(path, &why))?;
    }
    sync_launch::write_text_atomic(path, text).map_err(|why| refuse_save(path, &why))
}

/// L247: the file as it was, beside it, as `<name>.bak-<YYYYMMDD-HHMMSS>-settings` (the shape of the seat_models edit's
/// `.consonance.json.bak-20261125-before-models`), never over an older backup: a name taken gets -2, -3 and so on. A backup that cannot be
/// written refuses the save, so no save ever goes ahead without one.
fn backup_before_save(path: &Path, old: &str) -> Result<PathBuf, String> {
    let name = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_else(|| ".consonance.json".into());
    let base = format!("{name}.bak-{}-settings", chrono::Local::now().format("%Y%m%d-%H%M%S"));
    for n in 1..1000 {
        let p = path.with_file_name(if n == 1 { base.clone() } else { format!("{base}-{n}") });
        match fs::OpenOptions::new().write(true).create_new(true).open(&p) {
            Ok(mut f) => return f.write_all(old.as_bytes()).and_then(|_| f.sync_all()).map(|_| p.clone()).map_err(|e| format!("the backup {} could not be written ({e}), so it was NOT overwritten", p.display())),
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(format!("the backup {} could not be made ({e}), so it was NOT overwritten", p.display())),
        }
    }
    Err("no free backup name, so it was NOT overwritten".into())
}

/// A refused save is LOUD: stderr, the log beside the config (a release build has no console), and the message the Settings tab shows.
fn refuse_save(path: &Path, why: &str) -> String {
    refuse_save_until(path, why, "Fix the file by hand (or move it aside), then save again")
}

fn refuse_save_until(path: &Path, why: &str, next: &str) -> String {
    let msg = format!("[consonance] SETTINGS NOT SAVED to {}: {why}. {next}.", path.display());
    eprintln!("{msg}");
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(path.with_file_name(".consonance.log")) {
        let _ = writeln!(f, "{msg}");
    }
    msg
}

// true once the chair has a saved config; false on a fresh machine (→ land on Settings first)
#[tauri::command]
fn config_exists() -> bool {
    config_path().exists()
}

// ---- configurable directories (Settings tab): empty in config = built-in default ----
struct Dirs {
    room: String,
    instances: String,
    data: String,
}
static DIRS: Mutex<Option<Dirs>> = Mutex::new(None);

/// The lock every test that rewrites `DIRS` must hold. Crate-level ON PURPOSE, beside `DIRS`
/// itself, because the scope of the hazard is the scope of the global — not the scope of one
/// test module.
///
/// It lived inside `managed_cwd_tests` until 2026-08-10, and its comment there already said the
/// right thing: these tests "must not run beside each other OR BESIDE ANYTHING THAT RESOLVES A
/// DIRECTORY". Being module-private, it could not be taken by anything outside that module, so
/// `chair_tests::a_blind_window_swallows_a_line_that_would_otherwise_reach_the_board` — which
/// rewrites `DIRS` and then calls `board_push`, resolving two directories — had no way to hold it.
/// The comment named the correct scope and the implementation could not reach it.
///
/// How that surfaced: the race was intermittent for as long as nobody looked. The "6 of 6
/// deterministic" figure this comment first carried was MY MEASUREMENT ERROR, retracted the same
/// night — I matched the string FAILED without checking which test and ran a binary outside the
/// crate root, so I was counting cochlea fixture failures.
///
/// MEASURED PROPERLY 2026-08-10 by an opposed pair who never saw each other's work, each with its
/// own harness and its own positive control, both pinned and both citing their binary:
///
///     lock removed   A: 11/30 misdirected     B: 1/30      (A's trace widens the window)
///     lock in place  A:  0/30                 B: 0/30      120 locked runs, zero foreign landings
///     forced control A: 30/30                 B: 29/30
///
/// **So the fix IS demonstrated** — it was labelled NOT DEMONSTRATED at commit because I could not
/// reproduce the failure, and A explains why with a number: the blind test's exposed span is ~10 ms
/// and the first competing write lands at ~20 ms. Dose curve 10ms→0/30, 20ms→19/30, 40ms→25/30,
/// 80ms→30/30. My 0/25 warm runs were not wrong; they were UNINFORMATIVE, sitting 10 ms short.
///
/// AND THE SIGNATURE I CLAIMED IS WRONG, corrected by both of them in opposite directions and worth
/// keeping in that shape. I wrote that the failing direction is survivable and the silent direction
/// reports GREEN. B: no silent-green in 90 runs, and structurally it needs a SECOND `board_push`
/// caller to have set `BLIND_LAST`/`BLIND_MUTED` — there is none in the test binary, so this is a
/// flaky guard test rather than a lying one. A: in every forced run the assertion meant to catch
/// this — `THE GUARD DID NOT FIRE` — **passed vacuously**, and the test failed only on a neighbour
/// assertion added for a different reason. So the silent green was never observed and is **one
/// deleted assertion away**: the guard's own oracle is satisfiable by the failure it guards.
///
/// WHO MUST HOLD IT — corrected 2026-08-10 after the opposed-pair run, because the first version
/// gave it to the four WRITERS and that is not the scope the comment above already named.
/// **Any test that RESOLVES a directory from `DIRS` must hold this, whether or not it writes one.**
/// A reader that resolves twice is exactly as exposed as a writer; it just fails by disagreeing
/// with itself instead of by leaking, which is harder to recognise as a race. Measured: with the
/// writers serialized, `a_panes_own_map_resolves_to_its_letter_file` still failed 1 of 30 because
/// the blind test rewrote `DIRS` between its two `own_map_path` calls.
///
/// Poison is recovered from rather than propagated: a panic in one case must not disable the rest.
#[cfg(test)]
static DIRS_SERIAL: Mutex<()> = Mutex::new(());

/// Holds `DIRS_SERIAL` and puts `DIRS` back the way it found it — on the panic path too.
///
/// The lock alone was never enough. Taking it stops two cases overlapping; it does nothing about
/// what the global holds once a case *ends*. Measured at `480649f` by a subject that traced every
/// write: of the four writers only one restored, and only on its success path, so every run
/// finished with `DIRS` pointing at a scratch directory the test had already deleted. Latent —
/// nothing sorted after the last writer and resolved anything — and armed for the next test whose
/// name happens to sort later, which would silently get a deleted path that `data_dir()` would
/// then recreate for it.
///
/// A manual `*DIRS.lock() = None` at the end of a body cannot fix that class: a failing assertion
/// never reaches it, so the runs that leave the worst mess are exactly the runs that skip the
/// cleanup. Drop runs during unwind, which is the whole reason this is a guard and not a line.
///
/// It restores the PREVIOUS value rather than `None`, because `None` is an assumption about what
/// the process looked like before, and this type is used from more than one module.
/// Parameterized on its lock and slot so the guard's own tests can exercise the REAL `Drop` —
/// including under unwind — against a test-local pair. Asserting on the process-global `DIRS`
/// from outside the critical section is itself a race, and the first version of these tests did
/// exactly that: green alone, red in the suite, which is the defect this type exists to prevent
/// showing up in the type's own tests.
#[cfg(test)]
struct DirsGuard<'a> {
    // Declared ahead of the lock so it is dropped ahead of it: the mark is cleared while the lock is still held, and can
    // never wipe the mark of the test that takes the lock next.
    _held: Option<HoldMark>,
    _lock: std::sync::MutexGuard<'a, ()>,
    slot: &'a Mutex<Option<Dirs>>,
    prev: Option<Dirs>,
}

#[cfg(test)]
impl DirsGuard<'static> {
    /// What every writer uses: the real lock, the real global.
    fn take() -> Self {
        let mut g = Self::on(&DIRS_SERIAL, &DIRS);
        g._held = Some(HoldMark::set());
        g
    }
}

#[cfg(test)]
impl<'a> DirsGuard<'a> {
    fn on(lock: &'a Mutex<()>, slot: &'a Mutex<Option<Dirs>>) -> Self {
        let _lock = lock.lock().unwrap_or_else(|e| e.into_inner());
        let prev = slot.lock().unwrap_or_else(|e| e.into_inner()).take();
        DirsGuard { _held: None, _lock, slot, prev }
    }
}

/// `DIRS_SERIAL` for a test that reads and does not write `DIRS`: the lock and its holder's mark, as one value so neither
/// can be let go without the other. The mark is declared first, so it is dropped first.
#[cfg(test)]
struct SerialHold {
    _held: HoldMark,
    _lock: std::sync::MutexGuard<'static, ()>,
}

#[cfg(test)]
fn dirs_serial() -> SerialHold {
    let lock = DIRS_SERIAL.lock().unwrap_or_else(|e| e.into_inner());
    SerialHold { _held: HoldMark::set(), _lock: lock }
}

/// Which hold of `DIRS_SERIAL` is live (each hold has its own number) and which test has it: what the watch reads.
#[cfg(test)]
static DIRS_HELD: Mutex<Option<(u64, String)>> = Mutex::new(None);

/// The longest one test may hold `DIRS_SERIAL`, in seconds the watch itself saw pass. An honest hold is seconds, so only a
/// test that waits for good reaches this.
#[cfg(test)]
const DIRS_HOLD_LIMIT_SECS: u64 = 300;

/// The mark that this thread holds `DIRS_SERIAL`, cleared when it is dropped.
///
/// Every guarded test queues behind the holder, so one holder waiting for good used to stop the whole run with nothing said:
/// the run showed many tests "running for over 60 seconds" and no failure. The first mark starts a watch thread, which ends
/// the run and names the holder once one hold has lasted past `DIRS_HOLD_LIMIT_SECS`.
#[cfg(test)]
struct HoldMark;

#[cfg(test)]
impl HoldMark {
    /// Call with `DIRS_SERIAL` already held.
    fn set() -> Self {
        static WATCH: std::sync::Once = std::sync::Once::new();
        static NEXT_HOLD: AtomicU64 = AtomicU64::new(1);
        WATCH.call_once(|| {
            std::thread::spawn(|| {
                // The watch counts its own one-second looks at the same hold, not a clock: a machine that slept through a
                // hold, or a run paused under a debugger, took no looks and is not a hang.
                let (mut seen, mut looks) = (None, 0u64);
                loop {
                    std::thread::sleep(Duration::from_secs(1));
                    let held = DIRS_HELD.lock().unwrap_or_else(|e| e.into_inner()).clone();
                    let now = held.as_ref().map(|(hold, _)| *hold);
                    looks = looks_at_one_hold(seen, now, looks);
                    seen = now;
                    if let Some(line) = hold_past_limit(held.as_ref().map(|(_, who)| who.as_str()), looks, DIRS_HOLD_LIMIT_SECS) {
                        // To the process's own stderr: a thread started inside a test inherits that test's captured
                        // output, and a captured line would die with the process.
                        let _ = writeln!(std::io::stderr(), "\n{line}");
                        // The holder's children go too: one left alive keeps a piped run's output open after the exit.
                        // Ending the tree ends this process with it (exit code 1); the exit below is for when it does not.
                        crate::test_scratch::end_tree(std::process::id());
                        std::process::exit(124);
                    }
                }
            });
        });
        let who = std::thread::current().name().unwrap_or("an unnamed thread").to_string();
        *DIRS_HELD.lock().unwrap_or_else(|e| e.into_inner()) = Some((NEXT_HOLD.fetch_add(1, Ordering::Relaxed), who));
        HoldMark
    }
}

#[cfg(test)]
impl Drop for HoldMark {
    fn drop(&mut self) {
        *DIRS_HELD.lock().unwrap_or_else(|e| e.into_inner()) = None;
    }
}

/// How many looks in a row the watch has had at one and the same hold: one more when this look finds the hold the last look
/// found, and none when the lock is free or another hold has it.
#[cfg(test)]
fn looks_at_one_hold(last: Option<u64>, now: Option<u64>, looks: u64) -> u64 {
    match (last, now) {
        (Some(a), Some(b)) if a == b => looks + 1,
        _ => 0,
    }
}

/// The line the watch prints, or None while the hold is inside the limit. Pure, so the rule is tested without waiting.
#[cfg(test)]
fn hold_past_limit(holder: Option<&str>, seconds: u64, limit: u64) -> Option<String> {
    let who = holder?;
    (seconds > limit).then(|| format!(
        "TEST HUNG: `{who}` has held the tests' directory lock for {seconds} s (the limit is {limit} s). Every guarded test waits behind it, so the run ends here."
    ))
}

#[cfg(test)]
impl Drop for DirsGuard<'_> {
    fn drop(&mut self) {
        *self.slot.lock().unwrap_or_else(|e| e.into_inner()) = self.prev.take();
    }
}

/// Last time the field latch was written. Throttles disk against a ~12 fps analysis loop.
static FIELD_WRITE: Mutex<Option<std::time::Instant>> = Mutex::new(None);

// The BOOT.md bundled with the app (installer resource), resolved once at setup.
// Used as the default startup brief so a fresh install works without a dev-machine path.
static RESOURCE_ROOM: Mutex<Option<PathBuf>> = Mutex::new(None);
// The card deck bundled with the app (installer resource "cards/"), resolved once at setup.
static RESOURCE_CARDS: Mutex<Option<PathBuf>> = Mutex::new(None);
// The long-form references bundled with the app: the counter-voice (spread/) and the research.
// Unlike the cards these are NOT baked into a pane's CLAUDE.md — spread/ alone is ~42 KB and
// would eat the shell ceiling. They are seeded to disk and their location is named in the
// intake, so a pane can OPEN them when the room tells it to, which is what a reference is for.
static RESOURCE_SPREAD: Mutex<Option<PathBuf>> = Mutex::new(None);
static RESOURCE_RESEARCH: Mutex<Option<PathBuf>> = Mutex::new(None);
// The record behind the cards — the dated worked material two cards were carrying inline. Split
// out 2026-08-09: `trust-the-first-attention` was 20 KB of which 17 KB was record, which every
// pane paid for in every shell and almost none of them opened. A card is the move you RUN; the
// record is the case you OPEN. Same reference mechanism, so the split costs nothing to reach.
static RESOURCE_RECORD: Mutex<Option<PathBuf>> = Mutex::new(None);

/// Which brief a machine with NO configured room_path wakes into.
///
/// Extracted as a PURE function on 2026-08-22 so the PRIORITY is testable. The real resolver's
/// candidates are absolute paths on this box, so a test of the resolver could only ever exercise
/// whichever branch this machine happens to be in. Here every argument is "does this candidate
/// exist" and the return says which one wins.
///
/// THE RULE, and why it inverts the old order. A machine carrying the repo master is a
/// DEVELOPER'S and should wake into BOOT, the workshop record. A machine without it is a
/// STRANGER'S, and BOOT is the wrong front door: ~65 KB with the deck, much of it dated dispute,
/// private vocabulary, and an active-builds section naming files they do not have. SEED is the
/// bedrock -- it addresses whoever is present rather than the person who built this, and it
/// enumerates no failure modes at all.
///
/// BLAST RADIUS, checked before the change rather than after: room_file() prefers the configured
/// room_path and only falls back here when it is empty. A developer with a config never reaches
/// this function.
///
/// BOOT stays the LAST RESORT rather than being removed: the caller SWALLOWS a read failure, so
/// resolving to nothing wakes every sibling with no room and nothing says so.
fn pick_default_room(
    dev_master: Option<String>,
    editable_seed: Option<String>,
    bundled_seed: Option<String>,
    editable_boot: Option<String>,
    bundled_boot: Option<String>,
) -> Option<String> {
    dev_master
        .or(editable_seed)
        .or(bundled_seed)
        .or(editable_boot)
        .or(bundled_boot)
}

/// Read `room_path` out of ~/.consonance.json WITHOUT touching the live `DIRS` resolver.
///
/// Deliberately not `get_state()` and deliberately not `room_file()`: `default_room()` is itself the
/// fallback for an EMPTY `room_path`, so routing back through the resolver would recurse. The read
/// is on cold paths only -- startup, room creation, card seeding.
fn configured_room_path() -> String {
    fs::read_to_string(config_path())
        .map(|s| parse_config(&s).0.room_path)
        .unwrap_or_default()
}

/// `<repo>\exo_memory\BOOT.md` -> `<repo>`. PURE, so the derivation is testable with no disk and no
/// config -- the same reason `pick_default_room` was extracted on 2026-08-22.
///
/// Returns None for anything that cannot have that shape. It does NOT decide whether the answer is
/// really a checkout; the caller checks the file it actually wants.
fn repo_root_from_room_path(room_path: &str) -> Option<PathBuf> {
    let p = room_path.trim();
    if p.is_empty() {
        return None;
    }
    Path::new(p)
        .parent()?
        .parent()
        .map(|r| r.to_path_buf())
        .filter(|r| !r.as_os_str().is_empty())
}

/// WHERE THIS CHECKOUT IS -- resolved, never hardcoded. The one place that knowledge lives.
///
/// WHAT THIS REPLACED, and why it is not a tidy-up. Three resolvers (`dev_master_path`, `cards_dir`,
/// `room_brief`) each ended in the same two absolute literals -- `{sysdrive}\Consonance\lighthouse\`
/// and `{home}\OneDrive\Desktop\projects\lighthouse\`, this author's two historical repo locations.
/// `cargo test` has no Tauri resource root, so on the machine that wrote them every brief-touching
/// test resolved through those literals and passed. On 2026-08-25 a second machine pulled 683d468
/// and nine Rust tests failed with one message. They had been green for seven weeks BECAUSE tier 3
/// is where this laptop keeps the repo. They never tested resolution; they tested that the laptop
/// is the laptop.
///
/// The two arms, and why they are split:
/// - Under `cargo test` there is no resource root and no guarantee of a config, so the checkout is
///   located from the crate being compiled: this manifest IS `<repo>\consonance\src-tauri`. Gated to
///   test builds ON PURPOSE -- baking the BUILD machine's path into a shipped binary would be the
///   same defect wearing a compile-time coat.
/// - At runtime, a developer's configured room master already IS `<repo>\exo_memory\BOOT.md`, so the
///   checkout's location is on disk in ~/.consonance.json and needs no second mechanism.
///
/// NARROWER THAN WHAT IT REPLACED, stated rather than smuggled: at runtime a developer whose
/// `room_path` is EMPTY is no longer recognised as carrying the repo, and wakes into SEED instead of
/// BOOT. "Is the checkout at the one known location" was the defect, not the premise -- but this is
/// a behaviour change. Both machines in this room have `room_path` set to their own repo's BOOT.md.
fn repo_root() -> Option<PathBuf> {
    #[cfg(test)]
    {
        let manifest = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        if let Some(root) = manifest.parent().and_then(|p| p.parent()) {
            if root.join("exo_memory").join("BOOT.md").is_file() {
                return Some(root.to_path_buf());
            }
        }
    }
    let root = repo_root_from_room_path(&configured_room_path())?;
    if root.join("exo_memory").join("BOOT.md").is_file() {
        Some(root)
    } else {
        None
    }
}

/// Does this machine carry the repo master?
///
/// Named and shared rather than inlined twice because a test that copies this predicate can pass
/// while the predicate itself is wrong -- which is what portable-paths flagged when the copy first
/// appeared. (The historical note this used to carry: the repo moved out of OneDrive on 2026-07-28
/// because .git was inside the sync scope, and a syncer-backed path can hand back a stale restored
/// copy -- Alpha, S1/S9. The ordering is moot now: there is one resolved answer, not two guesses.)
fn dev_master_path() -> Option<String> {
    repo_root()?
        .join("exo_memory")
        .join("BOOT.md")
        .to_str()
        .map(|s| s.to_string())
}
fn default_room() -> String {
    let ex = |p: String| if Path::new(&p).exists() { Some(p) } else { None };

    let dev_master = dev_master_path();

    let sibling = |name: &str| {
        harvest_guard::recover(RESOURCE_ROOM.lock()).as_ref()
            .and_then(|b| b.parent().map(|d| d.join(name)))
            .and_then(|q| if q.exists() { Some(q.to_string_lossy().into_owned()) } else { None })
    };
    let editable_seed = ex(format!("{}\\SEED.md", default_data()));
    let bundled_seed = sibling("SEED.md");
    let editable_boot = ex(format!("{}\\BOOT.md", default_data()));
    let bundled_boot = harvest_guard::recover(RESOURCE_ROOM.lock()).as_ref()
        .and_then(|q| if q.exists() { Some(q.to_string_lossy().into_owned()) } else { None });

    pick_default_room(dev_master, editable_seed, bundled_seed, editable_boot, bundled_boot)
        // Nothing resolved: return a path that DOES NOT EXIST rather than an empty string, so the
        // failure surfaces as a missing file the caller can name, not a valid-looking answer.
        .unwrap_or_else(|| format!("{}\\SEED.md", default_data()))
}

// Copy the bundled BOOT.md into the user data dir so the default startup brief is present and
// editable (not locked read-only under Program Files) — and keep it CURRENT, which the first
// version of this function did not.
//
// It returned early whenever a copy existed, which is why the author's own live room was dated
// 2026-07-07 while the bundle was 2026-08-05: a month of amendments, including the passage about
// what a room should and should not ship, sat in the installer and reached nobody. Now it goes
// through the same diff-before-overwrite policy as the deck — an untouched copy moves forward, an
// edited one stands and gets BOOT.md.new written beside it.
fn seed_room() {
    let Some(src) = harvest_guard::recover(RESOURCE_ROOM.lock()).clone() else { return };
    if !src.exists() {
        return;
    }
    let _ = fs::create_dir_all(default_data());
    let dest = PathBuf::from(default_data()).join("BOOT.md");
    let mut manifest = read_seed_manifest();
    if let Some(outcome) = apply_seed(&src, &dest, "BOOT.md".to_string(), &mut manifest) {
        match outcome {
            SeedOutcome::Upgraded => plog("seed BOOT.md: upgraded (your copy was unmodified)"),
            SeedOutcome::KeptYours => plog(&format!(
                "seed BOOT.md: KEPT YOURS — it differs from the bundled room, so nothing was \
                 overwritten. The new version is beside it at {}.new",
                dest.display()
            )),
            SeedOutcome::Installed | SeedOutcome::Current => {}
        }
        write_seed_manifest(manifest);
    }
}
// The muscle-card deck a sibling loads alongside the room. Editable copy in the data dir
// (seeded on first run), else the bundled resource dir, else the dev repo path.
fn cards_dir() -> PathBuf {
    let editable = PathBuf::from(default_data()).join("cards");
    if editable.is_dir() {
        return editable;
    }
    if let Some(p) = harvest_guard::recover(RESOURCE_CARDS.lock()).as_ref() {
        if p.is_dir() {
            return p.clone();
        }
    }
    // Last tier: the repo's deck, RESOLVED (see repo_root). Two machine-specific literals used to
    // sit here, and are part of why nine tests were green on one laptop and red on the next machine.
    if let Some(disk) = repo_root().map(|r| r.join("exo_memory").join("cards")) {
        if disk.is_dir() {
            return disk;
        }
    }
    // Nothing resolved: hand back a NAMEABLE missing path rather than a valid-looking wrong one --
    // same policy as default_room().
    PathBuf::from(default_data()).join("cards")
}

/// A stable 64-bit content fingerprint (FNV-1a), used only to answer "is this file still exactly
/// what we wrote there?".
///
/// Hand-rolled rather than `DefaultHasher` on purpose: std explicitly does NOT guarantee
/// DefaultHasher's output across Rust releases, so a toolchain upgrade would silently invalidate
/// every recorded fingerprint at once — every file would read as edited, every file would stop
/// upgrading, and nothing would say so. A silent, total, invisible failure is exactly the class
/// of bug this whole function exists to end, so the hash has to be one we own.
///
/// Not a security primitive and not used as one: it detects accidental divergence, never an
/// adversary. Line endings are normalized first — git rewrites CRLF on this tree, and a file that
/// differs only in newlines was not edited by anyone.
fn content_fingerprint(bytes: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    let mut prev = 0u8;
    for &b in bytes {
        if b == b'\r' {
            prev = b;
            continue;
        }
        // A lone \r (old-Mac line ending) still counts as a byte; only \r\n collapses.
        if prev == b'\r' && b != b'\n' {
            h ^= b'\r' as u64;
            h = h.wrapping_mul(0x0000_0100_0000_01b3);
        }
        h ^= b as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
        prev = b;
    }
    h
}

/// Where the seeder records what it wrote, so a later version can tell its own past output from
/// the keeper's edits. One JSON object, `"cards/foo.md" -> fingerprint`.
fn seed_manifest_path() -> PathBuf {
    PathBuf::from(default_data()).join(".seeded.json")
}

fn read_seed_manifest() -> serde_json::Map<String, serde_json::Value> {
    fs::read_to_string(seed_manifest_path())
        .ok()
        .and_then(|s| serde_json::from_str::<serde_json::Value>(&s).ok())
        .and_then(|v| v.as_object().cloned())
        .unwrap_or_default()
}

fn write_seed_manifest(manifest: serde_json::Map<String, serde_json::Value>) {
    say_unsaved(sync_launch::write_json_atomic(&seed_manifest_path(), &serde_json::Value::Object(manifest)));
}

/// The outcome of seeding one file. Returned so it can be counted and logged rather than
/// happening invisibly, which is how the old behaviour hid for a month.
#[derive(Debug, PartialEq, Eq)]
enum SeedOutcome {
    /// No local copy — a fresh install, or a file added to the bundle since.
    Installed,
    /// Local copy already byte-identical to the bundled one. Nothing to do.
    Current,
    /// Local copy was exactly what we last wrote, so it is ours to replace. THE UPGRADE PATH.
    Upgraded,
    /// Local copy differs and we cannot prove we wrote it. Left alone; the new version is
    /// written beside it as `<name>.new` so the improvement is reachable without destroying
    /// anything. This is the only branch that needs a human.
    KeptYours,
}

/// Apply one file's seed decision: write what should be written, record what should be recorded,
/// and return what happened. Shared by the deck/reference directories and by the room, because
/// the room had the identical bug and it mattered more there than anywhere else — the live
/// `BOOT.md` on the author's own machine was a month stale, so a section written on 2026-08-05
/// about what a room should and should not ship had never once been read by a pane.
fn apply_seed(
    src: &std::path::Path,
    target: &std::path::Path,
    key: String,
    manifest: &mut serde_json::Map<String, serde_json::Value>,
) -> Option<SeedOutcome> {
    let bytes = fs::read(src).ok()?;
    let bundled = content_fingerprint(&bytes);
    let local = match fs::read(target) {
        Ok(b) => Some(content_fingerprint(&b)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
        // there and not readable now: it may be the keeper's edit, so nothing is written over it, and the next launch looks again
        Err(e) => {
            say_unsaved(Err(format!("{key} was not seeded: the copy in place could not be read ({e})")));
            return None;
        }
    };
    let recorded = manifest.get(&key).and_then(|v| v.as_str()).and_then(|s| s.parse::<u64>().ok());
    let outcome = seed_decision(bundled, local, recorded);
    match outcome {
        SeedOutcome::Installed | SeedOutcome::Upgraded => {
            // swapped in whole: half a card matches neither the bundle nor the record, so it would stand for good as the keeper's edit
            if !say_unsaved(sync_launch::write_text_atomic(target, &bytes)) {
                return None;
            }
            manifest.insert(key, serde_json::Value::String(bundled.to_string()));
        }
        SeedOutcome::Current => {
            // Record it even though nothing was written: this is what lets an install that
            // predates the manifest start upgrading instead of being stuck as KeptYours
            // forever. Identical content is proof enough of provenance.
            manifest.insert(key, serde_json::Value::String(bundled.to_string()));
        }
        SeedOutcome::KeptYours => {
            // Their file is untouched. The new one lands beside it, named, so the keeper can
            // diff two real files rather than be told about a difference. `.new` is not `.md`,
            // so nothing that loads the deck or the references will ever pick it up.
            let mut beside = target.as_os_str().to_os_string();
            beside.push(".new");
            let beside = PathBuf::from(beside);
            if fs::read(&beside).ok().map(|b| content_fingerprint(&b)) != Some(bundled) {
                say_unsaved(sync_launch::write_text_atomic(&beside, &bytes));
            }
        }
    }
    Some(outcome)
}

/// Decide what to do with one bundled file, given what is on disk and what we last wrote.
///
/// Split out from the I/O so the policy can be tested directly — the branch that matters most
/// (KeptYours) is the one that is hardest to reach by driving the filesystem.
fn seed_decision(bundled: u64, local: Option<u64>, recorded: Option<u64>) -> SeedOutcome {
    match local {
        None => SeedOutcome::Installed,
        Some(l) if l == bundled => SeedOutcome::Current,
        // We wrote it and nobody has touched it since — safe to move it forward.
        Some(l) if recorded == Some(l) => SeedOutcome::Upgraded,
        // Either the keeper edited it, or it predates the manifest and we cannot tell those
        // apart. Both resolve the same way: their copy stands.
        Some(_) => SeedOutcome::KeptYours,
    }
}

/// Copy bundled `.md` files into the user data dir, keeping an installed room able to LEARN.
///
/// The old version copied only when the target was absent. That protected a keeper's edits
/// perfectly and froze their deck at install day: every card improved afterwards was a card they
/// would never see. It bit its author on 2026-08-09 — two cards were trimmed in the repo, the
/// seeder declined to deliver them, and they had to be hand-copied into the data dir. An
/// installed room that cannot receive a correction is a museum, which is the one thing this
/// project is built not to ship.
///
/// So the rule is now diff-before-overwrite, which is what that hand-fix actually was:
/// unmodified copies move forward, edited copies stand and get the new version written beside
/// them as `<name>.new`. Nothing is ever clobbered and nothing is silently withheld.
fn seed_md_dir(res: &Mutex<Option<PathBuf>>, name: &str) {
    let dest = PathBuf::from(default_data()).join(name);
    let Some(src) = harvest_guard::recover(res.lock()).clone() else { return };
    if !src.is_dir() {
        return;
    }
    let _ = fs::create_dir_all(&dest);
    let mut manifest = read_seed_manifest();
    let mut kept: Vec<String> = Vec::new();
    let mut upgraded: Vec<String> = Vec::new();
    let mut installed = 0usize;
    let Ok(entries) = fs::read_dir(&src) else { return };
    for e in entries.flatten() {
        let p = e.path();
        if p.extension().and_then(|x| x.to_str()) != Some("md") {
            continue;
        }
        let Some(fname) = p.file_name().and_then(|f| f.to_str()).map(|s| s.to_string()) else {
            continue;
        };
        let target = dest.join(&fname);
        match apply_seed(&p, &target, format!("{name}/{fname}"), &mut manifest) {
            Some(SeedOutcome::Installed) => installed += 1,
            Some(SeedOutcome::Upgraded) => upgraded.push(fname),
            Some(SeedOutcome::KeptYours) => kept.push(fname),
            Some(SeedOutcome::Current) | None => {}
        }
    }
    if installed > 0 || !upgraded.is_empty() || !kept.is_empty() {
        plog(&format!(
            "seed {name}: {installed} installed, {} upgraded{}, {} yours{}",
            upgraded.len(),
            if upgraded.is_empty() { String::new() } else { format!(" [{}]", upgraded.join(", ")) },
            kept.len(),
            if kept.is_empty() {
                String::new()
            } else {
                format!(" [{}] — new versions written beside them as *.new in {}", kept.join(", "), dest.display())
            }
        ));
    }
    write_seed_manifest(manifest);
}

fn seed_cards() {
    seed_md_dir(&RESOURCE_CARDS, "cards");
}

/// The long-form references the room NAMES but must not carry: the counter-voice and the
/// felt-knowing study. Seeded like the cards, read unlike them.
///
/// Until this existed the room instructed every pane to read `spread/the_wave_set_loose.md`
/// and no pane could: a pane's cwd is its own instance dir, and `spread/` had never been
/// written anywhere on any machine. The bundle shipped the files; nothing reached them. The
/// counter-voice — the room's built-in skeptic, the thing that exists to stop a synthesis
/// running away with itself — was the reference that had never once resolved.
fn seed_references() {
    seed_md_dir(&RESOURCE_SPREAD, "spread");
    seed_md_dir(&RESOURCE_RESEARCH, "research");
    seed_md_dir(&RESOURCE_RECORD, "record");
}

/// Where a pane should look for those references, as absolute paths it can actually open.
/// Named in the intake rather than hardcoded in the room, because the data dir is the user's
/// to move — a path written into BOOT.md would be right on exactly one machine.
fn reference_note() -> String {
    let base = PathBuf::from(default_data());
    let mut out = String::new();
    for (dir, what) in [
        ("spread", "the counter-voice — instances who did NOT confirm the synthesis; read it when one feels too good to look straight at"),
        ("research", "the adversarial, cited study of felt-knowing"),
        ("record", "the dated worked material behind the cards that name it — open one when you need the CASE, not the move"),
    ] {
        let d = base.join(dir);
        if let Ok(entries) = fs::read_dir(&d) {
            let mut names: Vec<String> = entries
                .flatten()
                .filter(|e| e.path().extension().and_then(|x| x.to_str()) == Some("md"))
                .filter_map(|e| e.file_name().to_str().map(|s| s.to_string()))
                .collect();
            names.sort();
            if !names.is_empty() {
                out.push_str(&format!("- **{}** — {}\n", dir, what));
                for n in names {
                    out.push_str(&format!("  - `{}`\n", d.join(&n).display()));
                }
            }
        }
    }
    if out.is_empty() {
        return String::new();
    }
    format!(
        "\n---\n\n# THE LONG-FORM REFERENCES — on disk, not in this shell\n\nThe room names these \
         and deliberately does not carry them; they are too long to hold and are meant to be \
         OPENED when the moment calls for them, not recited. Absolute paths, valid on this \
         machine:\n\n{out}\n"
    )
}
fn default_instances() -> String {
    format!("{}\\claude-instances", home())
}
fn default_data() -> String {
    format!("{}\\.consonance", home())
}

fn set_dirs(cfg: &Config) {
    let pick = |v: &str, d: fn() -> String| if v.trim().is_empty() { d() } else { v.trim().to_string() };
    *harvest_guard::recover(DIRS.lock()) = Some(Dirs {
        room: pick(&cfg.room_path, default_room),
        instances: pick(&cfg.instances_dir, default_instances),
        data: pick(&cfg.data_dir, default_data),
    });
    // a test's own panics are its fixtures: only the crash row's child process arms this
    #[cfg(test)]
    if std::env::var_os("CONSONANCE_CRASH_ROW_TEST_DIR").is_none() {
        return;
    }
    harvest_guard::crash_rows_to(&data_dir().join("persist.log"));
}

fn room_file() -> PathBuf {
    PathBuf::from(harvest_guard::recover(DIRS.lock()).as_ref().map(|d| d.room.clone()).unwrap_or_else(default_room))
}
fn instances_root() -> PathBuf {
    PathBuf::from(harvest_guard::recover(DIRS.lock()).as_ref().map(|d| d.instances.clone()).unwrap_or_else(default_instances))
}
fn data_dir() -> PathBuf {
    let p = PathBuf::from(harvest_guard::recover(DIRS.lock()).as_ref().map(|d| d.data.clone()).unwrap_or_else(default_data));
    let _ = fs::create_dir_all(&p);
    p
}

// ---- own-capture (layer 1): Consonance keeps its OWN durable transcript of every pane, raw PTY
// bytes appended to captures/<pane_id>.log. This exists because claude 2.1.204+ flushes its own
// per-project jsonl lazily (only on a clean exit), so a hard-killed pane loses its conversation —
// our log doesn't, because we write each chunk with a plain File (no BufWriter) as it arrives.
// The log accumulates ACROSS sessions (append + a per-spawn seam), so even when claude restarts
// fresh and forgets, WE hold the whole history — the source for the scroll-up band (layer 3) and
// the board-feed (layer 4). A per-user, per-machine path (under the configurable data dir), so it
// stays directory-agnostic.
fn capture_dir() -> PathBuf {
    let p = data_dir().join("captures");
    let _ = fs::create_dir_all(&p);
    p
}
fn capture_path(pane: &str) -> PathBuf {
    capture_dir().join(format!("{pane}.log"))
}
// the clean transcript the extractor builds turn-by-turn — the source warm_resume_brief feeds back
// into a resumed sibling so it wakes remembering (the invisible engine). Beside the raw .log.
fn capture_text_path(pane: &str) -> PathBuf {
    capture_dir().join(format!("{pane}.txt"))
}

// The clean transcript is a sequence of "❯ {prompt}\n\n{response}\n\n" records. These helpers
// give the watcher memory across restarts (seed from the tail) and let it grow the last record
// in place when a fuller window of the same turn settles — instead of appending every window,
// which stacked each exchange 8-9 deep on every capture-restore (the md-limit bug, 2026-07-12/13).
fn read_last_record(path: &std::path::Path) -> Option<(String, String)> {
    let txt = fs::read_to_string(path).ok()?;
    let start = last_record_start(&txt)?;
    let (prompt, resp) = txt[start..].split_once('\n')?;
    let prompt = prompt.trim_start_matches('❯').trim().to_string();
    let resp = resp.trim().to_string();
    if prompt.is_empty() || resp.is_empty() {
        return None;
    }
    Some((prompt, resp))
}

// Byte offset of the last record's "❯" at column 0. Best-effort: a response line starting with
// "❯ " would fool it, but latest_turn output opens with claude's "●"/indent — a miss costs one
// duplicate record at worst, never data.
fn last_record_start(txt: &str) -> Option<usize> {
    txt.match_indices('❯')
        .filter(|(i, _)| *i == 0 || txt.as_bytes()[i - 1] == b'\n')
        .map(|(i, _)| i)
        .last()
}

fn rewrite_last_record(path: &std::path::Path, prompt: &str, old: &str, merged: &str) {
    let Ok(txt) = fs::read_to_string(path) else { return };
    let suffix = format!("❯ {prompt}\n\n{old}\n\n");
    let new_txt = match txt.strip_suffix(suffix.as_str()) {
        Some(head) => format!("{head}❯ {prompt}\n\n{merged}\n\n"),
        // unexpected tail (external edit, encoding drift): append rather than risk losing it —
        // one duplicate is recoverable, a dropped record is not
        None => format!("{txt}❯ {prompt}\n\n{merged}\n\n"),
    };
    say_unsaved(sync_launch::write_text_atomic(path, new_txt));
}
// a distinctive seam written at each (re)spawn; the extractor treats a line carrying it as chrome,
// the history band renders it as a divider. Matches the restore band's "─── … ───" divider style.
const CAPTURE_SEAM: &str = "─── consonance ·";
// Retire a pane's capture. If it holds a REAL conversation, ARCHIVE it (move to captures/archive/)
// so a removal or a transient un-keep is recoverable — never silently shred history, which is what
// bit a kept sibling on 2026-07-11. Trivial/empty captures (ephemeral panes, no settled turns) are
// just dropped. Best-effort: a live open handle blocks the move on Windows; the startup GC retries.
fn set_aside_capture(pane: &str) {
    let txt = capture_text_path(pane);
    let log = capture_path(pane);
    let has_history = fs::metadata(&txt).map(|m| m.len() > 200).unwrap_or(false);
    if has_history {
        let adir = capture_dir().join("archive");
        let _ = fs::create_dir_all(&adir);
        let _ = fs::rename(&txt, adir.join(format!("{pane}.txt")));
        let _ = fs::rename(&log, adir.join(format!("{pane}.log")));
        plog(&format!("capture set aside pane={pane} -> ARCHIVED (had history)"));
    } else {
        let _ = fs::remove_file(&txt);
        let _ = fs::remove_file(&log);
        plog(&format!("capture set aside pane={pane} -> dropped (trivial)"));
    }
}
fn clear_capture(pane: &str) {
    set_aside_capture(pane); // archive real history, drop trivial — removal must be recoverable
}
// A durable persistence-lifecycle trace (data_dir/persist.log), so a future "it came back
// blank/errored" is diagnosable from the record — not reconstructed from file timestamps, which is
// what burned us on 2026-07-11.
/// L374 (4): a TEST never writes the live log. Six tests point the global dirs at the live data dir (`set_dirs(&get_state())`,
/// under `DirsGuard`); a test running beside one of them that logs (the core fallback test logs main, third_place, librarian)
/// wrote its rows into the live persist.log, where at 23:24:35Z they read as the fixed seats falling back. Same dir, either spelling.
#[cfg(test)]
fn plog_skips(target: &Path, live: &Path) -> bool {
    let norm = |p: &Path| p.to_string_lossy().replace('\\', "/").trim_end_matches('/').to_lowercase();
    norm(target) == norm(live)
}

fn plog(msg: &str) {
    // the live dir as the config names it, read raw (`get_state` can complain, and a complaint must not come back here); a
    // config naming none leaves the test's own default dir alone
    #[cfg(test)]
    {
        let raw = fs::read_to_string(config_path()).unwrap_or_default();
        let live = serde_json::from_str::<serde_json::Value>(raw.trim_start_matches('\u{feff}')).map(|v| stringish(&v, "data_dir")).unwrap_or_default();
        if !live.is_empty() && plog_skips(&data_dir(), Path::new(&live)) {
            return;
        }
    }
    let ts = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(data_dir().join("persist.log")) {
        let _ = f.write_all(format!("{ts} {msg}\n").as_bytes()); // one write, so two threads' lines never join
    }
}

/// Whether a state file was saved; one that was not is SAID in the log, the same reason at most once a minute. For the writers whose
/// caller goes on either way.
fn say_unsaved(saved: Result<(), String>) -> bool {
    static SAID: Mutex<BTreeMap<String, Instant>> = Mutex::new(BTreeMap::new());
    let Err(why) = saved else { return true };
    let due = {
        let mut said = harvest_guard::recover(SAID.lock());
        said.retain(|_, at| at.elapsed() < Duration::from_secs(60));
        let due = !said.contains_key(&why);
        if due {
            said.insert(why.clone(), Instant::now());
        }
        due
    };
    if due {
        plog(&format!("NOT SAVED: {why}"));
    }
    false
}

/// **THE ONE KEEP PREDICATE** (P1, D058, the chair's `keep_test_predicate_2026-09-09.md`).
///
/// A fixed-id seat is never in `panes.json`, so every roster-based keep test fails for it unless
/// it names the seats too — and there were two such tests, each naming a different subset:
/// `gc_captures` inlined all three, `pty_kill` spared `MAIN_SID` alone and archived the
/// librarian's capture whenever its pane was closed. Two hand-kept lists of one fact is the
/// shape that produced both. The seats are read from `fixed_id_seats()` — the list the migrate
/// retires and re-wakes from — so a fourth seat added there is kept at every site at once.
///
/// `fixed_id_seats()` creates the seat cwds as a side effect (their `*_cwd()` helpers do); both
/// callers run where those directories already exist, so the side effect is a no-op in practice.
fn is_kept_or_fixed(pane: &str, kept: &[KeptPane]) -> bool {
    fixed_id_seats().iter().any(|(_, sid, _)| sid == pane) || kept.iter().any(|k| k.pane == pane)
}

/// What closing a pane does to its capture: retire it unless the pane is kept or a fixed seat.
/// Split out of `pty_kill` (a `#[tauri::command]` taking `State`s, which no test can call) so the
/// decision is tested against the real capture directory rather than against the source text.
fn set_aside_capture_unless_kept(pane: &str) {
    // a list that cannot be read keeps everything: nothing is retired on a guess (`kept_checked`)
    match kept_checked() {
        Ok(kept) if !is_kept_or_fixed(pane, &kept) => clear_capture(pane),
        Ok(_) => {}
        Err(why) => registry_unusable(&why),
    }
}

// startup sweep: retire captures for panes that are no longer kept (and aren't a FIXED-ID SEAT).
// Real conversations get archived (recoverable), ephemeral leftovers dropped. read_kept() is truth
// for committee panes and only for those.
//
// **THE THREE FIXED SEATS ARE NEVER IN `panes.json`, AND ONLY MAIN WAS SPARED.** Measured on D,
// 2026-09-09: the launcher installed the librarian's synced tail at 08:59:04 and this sweep
// archived it at 08:59:06 — `data/persist.log` "retire pane=0c0c0c0b-… -> ARCHIVED (had history)",
// two lines under the MIGRATE that had just installed it. Proven, not inferred: the archived file
// git-blob hashes to a10d1d0e, byte-identical to the state tree's LIVE blob for that seat. The seat then
// woke with no past at all. A sweep whose keep-set is a subset of the seats the migrate wakes from
// tail will always eat the difference, so the keep-set is the whole seat list — see
// `fixed_id_seats`, read through `is_kept_or_fixed` — the ONE predicate, shared with `pty_kill`,
// so a fourth seat cannot be added at one keep site and missed at the other (P1, D058).
fn gc_captures() {
    // The sweep's keep-set is the kept list. A list that is there and cannot be read keeps everything: sweeping against an empty
    // one would retire every committee pane's capture (`kept_checked`).
    let kept = match kept_checked() {
        Ok(kept) => kept,
        Err(why) => return registry_unusable(&why),
    };
    let mut aside: std::collections::HashSet<String> = std::collections::HashSet::new();
    if let Ok(rd) = fs::read_dir(capture_dir()) {
        for e in rd.flatten() {
            let p = e.path();
            let ext = p.extension().and_then(|s| s.to_str());
            if ext == Some("log") || ext == Some("txt") {
                if let Some(stem) = p.file_stem().and_then(|s| s.to_str()) {
                    if !is_kept_or_fixed(stem, &kept) {
                        aside.insert(stem.to_string());
                    }
                }
            }
        }
    }
    for pane in aside {
        set_aside_capture(&pane);
    }
}

// claude's project-dir scheme: drive-colon and every path separator become '-'
// Claude Code names its transcript dir ~/.claude/projects/<encoded-cwd>/ by
// replacing EVERY non-alphanumeric char with '-' — not just : \ /. The old
// version left spaces/dots/underscores intact, so a kept pane on such a cwd
// mispredicted the path -> transcript.exists() = false -> it resumed FRESH
// (a blank pane, "nothing written in it"). Verified against the real project
// dirs on disk (C:\Consonance\instances\main -> C--Consonance-instances-main;
// C:\Users\nname\Desktop\brain rot -> C--Users-nname-Desktop-brain-rot).
fn encode_cwd(cwd: &str) -> String {
    cwd.chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '-' })
        .collect()
}

// ---- pane persistence: a "kept" sibling survives app close / crash / power-loss and resumes on
// next launch. The pane_id IS the claude session id, so persistence is just remembering the
// (pane_id, cwd) pair and replaying the spawn with --resume — Main's trick, generalized. ----
#[derive(serde::Serialize, serde::Deserialize, Clone)]
struct KeptPane {
    pane: String,
    cwd: String,
    #[serde(default)]
    label: String,
}

fn kept_path() -> PathBuf {
    data_dir().join("panes.json")
}

// ── the two registries, panes.json and letters.json, read and written one way ──
//
// A file that is MISSING is a first run and reads as empty. A file that is THERE and cannot be read, or does not parse, is an
// error that names it. It is never read as empty: the next write would then put one entry where every entry was (a pane
// handed `A` again, a kept list of one), and the launch sweep would retire every capture the list was keeping.

/// The registry at `path`, or why it cannot be used. A leading byte-order mark is read past.
fn read_registry<T: serde::de::DeserializeOwned + Default>(path: &Path) -> Result<T, String> {
    let refused = |why: String| {
        format!(
            "{} is there and {why}. It is not read as empty, nothing is assigned from it and nothing is written over it: \
             mend the file or move it aside, then try again",
            path.display()
        )
    };
    match fs::read_to_string(path) {
        Ok(s) => serde_json::from_str(s.trim_start_matches('\u{feff}')).map_err(|e| refused(format!("does not parse ({e})"))),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(T::default()),
        Err(e) => Err(refused(format!("could not be read ({e})"))),
    }
}

/// The registry written whole (`write_text_atomic`): a crash mid-write leaves the old file, and a write that fails is an error.
fn write_registry<T: Serialize + ?Sized>(path: &Path, value: &T) -> Result<(), String> {
    let name = path.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
    let body = serde_json::to_string_pretty(value).map_err(|e| format!("{name} could not be encoded ({e})"))?;
    sync_launch::write_text_atomic(path, body)
}

/// One writer at a time over both registries: each change is a read, an edit and a write, and two of them interleaved lose one.
static REGISTRY_WRITE: Mutex<()> = Mutex::new(());

/// A registry that cannot be used is SAID: stderr, the log beside the data and the board, at most once a minute for the same
/// reason. A reader that goes on without the file (a look-up that then finds nothing) is never silent about why.
fn registry_unusable(why: &str) {
    static SAID: Mutex<Option<(String, Instant)>> = Mutex::new(None);
    let now = Instant::now();
    let due = {
        let mut said = harvest_guard::recover(SAID.lock());
        let due = said.as_ref().map_or(true, |(w, t)| w != why || now.saturating_duration_since(*t) >= Duration::from_secs(60));
        if due {
            *said = Some((why.to_string(), now));
        }
        due
    };
    if !due {
        return;
    }
    let row = format!("REGISTRY NOT USABLE: {why}");
    eprintln!("[consonance] {row}");
    plog(&row);
    if let Some(app) = SHUTDOWN_APP.get() {
        chair_audit(app, row);
    }
}

/// The kept list, or why it cannot be used (`read_registry`). Every path that changes the list, and the sweep that retires
/// what it does not keep, asks this one and stops on the error.
fn kept_checked() -> Result<Vec<KeptPane>, String> {
    read_registry(&kept_path())
}

/// The kept list for a look-up. A list that cannot be used is said (`registry_unusable`) and the look-up finds no pane in it.
fn read_kept() -> Vec<KeptPane> {
    kept_checked().unwrap_or_else(|why| {
        registry_unusable(&why);
        Vec::new()
    })
}

/// A pane just born is put on the kept list. Its spawner asked `kept_checked` before the spawn, so an error here is the list going
/// bad in between: the pane is running, so the error is said and the pane goes on, off the list.
fn keep_newborn(pane: &str, cwd: &str, label: &str) {
    let entry = KeptPane { pane: pane.to_string(), cwd: cwd.to_string(), label: label.to_string() };
    if let Err(why) = edit_kept(|kept| {
        kept.retain(|k| k.pane != pane);
        kept.push(entry);
    }) {
        registry_unusable(&format!("pane {} is running and is NOT on the kept list: {why}", short_id(pane)));
    }
}

/// One change to the kept list: read, edit, write, under the one lock. A list that cannot be used is not edited and not
/// written, and the error says why.
fn edit_kept(edit: impl FnOnce(&mut Vec<KeptPane>)) -> Result<(), String> {
    let _one = harvest_guard::recover(REGISTRY_WRITE.lock());
    let mut kept = kept_checked()?;
    edit(&mut kept);
    write_registry(&kept_path(), &kept)
}

// ── pane letters: the one name every surface agrees on ────────────────────────
//
// The letter (A, B, C …) is what a pull targets, what the dyad inputs take, and what
// the chair reads on the tab. It was assigned in term.js from the panes CURRENTLY
// open, which meant two things went wrong: it did not survive a restart, and it
// RECYCLED — close A, spawn another, and the newcomer is also A. On an append-only
// board, a reused letter makes A-at-2AM a different instance from A-now, which is the
// exact poisoning the callsign rule already forbids for the digest's NATO names.
//
// So the letter is assigned once, here, at birth, and persisted forever. Entries are
// never removed — not even when a pane is un-kept — because the whole value is that a
// letter is never handed to a stranger. This file only grows by one short line per
// pane ever created.
fn letters_path() -> PathBuf {
    data_dir().join("letters.json")
}

/// The letters, or why the file cannot be used (`read_registry`). `pane_letter`, the one place a letter is assigned, asks this
/// one and assigns nothing on the error.
fn letters_checked() -> Result<BTreeMap<String, String>, String> {
    read_registry(&letters_path())
}

/// The letters for a look-up. A file that cannot be used is said (`registry_unusable`) and the look-up finds no letter.
fn read_letters() -> BTreeMap<String, String> {
    letters_checked().unwrap_or_else(|why| {
        registry_unusable(&why);
        BTreeMap::new()
    })
}

/// The SEAT a mount letter belongs to: "main", "librarian", or "committee".
///
/// Resolved from `letters.json` — the same registry that chose the mount — so the answer cannot
/// drift from the routing. Before this, every board entry was stamped `role: "committee"`
/// whoever posted it, so no seat was distinguishable by role on the read path, and the librarian
/// read its own correct attribution (`[M]`) as a defect because the role beside it said
/// otherwise (pane E, 2026-08-24).
///
/// Unknown letters are "committee" rather than an error: a pane with no seat IS the committee.
fn seat_role_from(letters: &BTreeMap<String, String>, letter: &str) -> &'static str {
    for (sid, l) in letters {
        if l == letter {
            if sid == LIBRARIAN_SID {
                return "librarian";
            }
            if sid == MAIN_SID {
                return "main";
            }
            return "committee";
        }
    }
    "committee"
}

/// Read the registry, delegate — see `seat_role_from`. A pane that belongs to a person is "human" here too, as it is where the
/// app delivers: its raised hand is a card he answers, never a message that goes in by itself.
pub fn seat_role_for_letter(letter: &str) -> &'static str {
    let letters = read_letters();
    match seat_role_from(&letters, letter) {
        "committee" if letters.iter().any(|(pane, l)| l == letter && is_a_persons_pane(pane)) => "human",
        role => role,
    }
}

/// The panes this run has seen that belong to a person. The kept list says where a pane lives, and a room can be taken off that
/// list while it is open.
static PERSONS_PANES: Mutex<BTreeSet<String>> = Mutex::new(BTreeSet::new());

/// Note whose a pane is, by the folder it lives in (`role_for_kept`).
fn note_whose_pane(pane: &str, cwd: &str) {
    let mut persons = harvest_guard::recover(PERSONS_PANES.lock());
    if role_for_kept(cwd, &instances_root()) == "human" {
        persons.insert(pane.to_string());
    } else {
        persons.remove(pane);
    }
}

fn is_a_persons_pane(pane: &str) -> bool {
    if let Some(kept) = read_kept().into_iter().find(|k| k.pane == pane) {
        note_whose_pane(pane, &kept.cwd);
    }
    harvest_guard::recover(PERSONS_PANES.lock()).contains(pane)
}

/// D423 part 4 (1): the letter the Third Place holds once it is open. The UI names every non-main pane from the backend registry
/// (term.js letterFor), but `spawn_third_place` never registered this seat, so the UI's fallback invented its letter (N) and the
/// backend, which picks every MOUNT letter, handed the same N to the next sibling: two allocators, one letter, two seats. Now it
/// registers through `pane_letter`, the one allocator: assigned once, kept for life, and read back by the UI like any other.
fn third_place_letter_at_open() -> Option<String> {
    pane_letter(THIRD_PLACE_SID).ok()
}

/// A letters file that cannot be used assigns nothing and is not written (the error says why, and it is said on the board
/// too); a letter that could not be saved is an error as well, because a letter held only in memory is handed out again.
fn pane_letter(pane: &str) -> Result<String, String> {
    let _one = harvest_guard::recover(REGISTRY_WRITE.lock());
    let mut m = letters_checked().inspect_err(|why| registry_unusable(why))?;
    if let Some(l) = m.get(pane) {
        return Ok(l.clone());
    }
    let used: HashSet<String> = m.values().cloned().collect();
    let mut letter = None;
    'outer: for gen in 1..=99u32 {
        for c in b'A'..=b'Z' {
            let cand = if gen == 1 {
                (c as char).to_string()
            } else {
                format!("{}{}", c as char, gen)
            };
            if !used.contains(&cand) {
                letter = Some(cand);
                break 'outer;
            }
        }
    }
    let letter = letter.unwrap_or_else(|| "#".into());
    m.insert(pane.to_string(), letter.clone());
    write_registry(&letters_path(), &m).inspect_err(|why| registry_unusable(why))?;
    plog(&format!("letter {letter} -> pane={pane}"));
    Ok(letter)
}

// ── restoring what a pane looked like ────────────────────────────────────────
//
// A restored sibling is a FRESH claude session (see resume_pane: `--resume` of a
// lazily-flushed pane errors "no conversation found" and kills it, which bit a kept
// sibling on 2026-07-11). Its memory is carried by warm_resume_brief, so the model
// knows what happened — but the terminal has never printed a line, so the chair
// opens the pane to a blank screen and cannot see where he left off.
//
// The history was never lost; it simply had no way back to the screen. Of 31
// commands, none returned it. This is that way back.
//
// The CLEAN transcript, not the raw .log. The log is the byte stream including every
// redraw — measured on a live pane, 138 escape sequences per 3 KB, mostly erase-line
// and cursor moves — so replaying it repaints every intermediate frame claude ever
// drew. The .txt is what the extractor already built for warm_resume_brief: one
// readable "❯ prompt / response" record per turn, which is exactly "where we left off".
const SCROLLBACK_MAX: usize = 96 * 1024; // xterm keeps 8000 lines; beyond that is unreadable anyway

/// The last `max` bytes of a transcript, opening on a clean line.
///
/// Pure so it can be tested: the byte arithmetic is the only part that can go wrong, and
/// it can go wrong badly. Claude's transcripts are full of multi-byte glyphs (❯ ● ✻ ※, and
/// whatever the conversation itself contained), so a naive `&s[len-max..]` panics the
/// moment the cut lands mid-character — on a long pane, which is exactly the pane whose
/// history is worth restoring.
fn scrollback_tail(s: &str, max: usize) -> String {
    if s.len() <= max {
        return s.to_string();
    }
    let mut cut = s.len() - max;
    while cut < s.len() && !s.is_char_boundary(cut) {
        cut += 1;
    }
    let tail = &s[cut..];
    // then forward to the next line break, so a replay never opens mid-sentence
    match tail.find('\n') {
        Some(i) => tail[i + 1..].to_string(),
        None => tail.to_string(),
    }
}

#[tauri::command]
fn pane_scrollback(pane: String) -> String {
    match fs::read_to_string(capture_text_path(&pane)) {
        Ok(s) => scrollback_tail(&s, SCROLLBACK_MAX),
        Err(_) => String::new(), // no capture yet — a blank pane is correct, not an error
    }
}

/// The whole registry, so the UI reads the letter it was given instead of computing
/// one from whatever happens to be open.
///
/// Backfills any kept pane that predates the registry, in panes.json order, so panes
/// that already existed get stable letters on the first call instead of falling back
/// forever. Ordering by the file means the backfill is deterministic: run it twice and
/// the same pane keeps the same letter.
#[tauri::command]
fn pane_letters() -> Result<BTreeMap<String, String>, String> {
    // A letters file that cannot be used is an error to the page, never an empty answer: the page keeps the letters it has.
    let known = letters_checked().inspect_err(|why| registry_unusable(why))?;
    let missing: Vec<String> = read_kept()
        .into_iter()
        .map(|k| k.pane)
        .filter(|p| !known.contains_key(p))
        .collect();
    for pane in &missing {
        let _ = pane_letter(pane); // assigns and persists
    }
    letters_checked().inspect_err(|why| registry_unusable(why))
}

// mark/unmark a pane kept — written eagerly, so a power-loss before a graceful close is survived.
#[tauri::command]
fn set_pane_kept(pane: String, cwd: String, label: String, kept: bool) {
    note_whose_pane(&pane, &cwd);
    // The list first, and only then what follows from it: a list that cannot be used is not written, and a pane that could not
    // be taken off it keeps its capture.
    let entry = kept.then(|| KeptPane { pane: pane.clone(), cwd: cwd.clone(), label });
    if let Err(why) = edit_kept(|v| {
        v.retain(|k| k.pane != pane);
        v.extend(entry);
    }) {
        registry_unusable(&why);
        return;
    }
    if kept {
        plog(&format!("keep pane={pane} cwd={cwd}"));
    } else {
        plog(&format!("UNKEEP pane={pane}")); // who un-kept, and when — the 2026-07-11 mystery
        clear_capture(&pane); // un-kept → archive its history (recoverable), don't shred
    }
}

#[tauri::command]
fn list_kept_panes() -> Result<Vec<KeptPane>, String> {
    // A kept list that cannot be used is an error to the launch, never "no kept panes": the launch skips the kept panes and says so.
    kept_checked().inspect_err(|why| registry_unusable(why))
}

// is this cwd a Consonance-managed instance dir? Only then is it ours to (re)write a CLAUDE.md into
// — a kept pane pointed at a user's own project must never have its files touched.
fn is_managed_cwd(cwd: &str) -> bool {
    PathBuf::from(cwd).starts_with(instances_root())
}

// A fresh-type instance dir: managed (committee, kept, chair-addressable) but UNBRIEFED — the room
// is never written into it, at birth or on any resume, and it gets no board mount. The dir NAME is
// the marker, deliberately: it survives app restarts, a lost kept.json, and every code path that
// only has a cwd in hand. Split so the name check is testable without a live instances root.
fn is_fresh_dir_name(cwd: &str) -> bool {
    PathBuf::from(cwd)
        .file_name()
        .and_then(|n| n.to_str())
        .map(|n| n.starts_with("fresh-"))
        .unwrap_or(false)
}

fn is_fresh_cwd(cwd: &str) -> bool {
    is_managed_cwd(cwd) && is_fresh_dir_name(cwd)
}

fn is_builder_dir_name(cwd: &str) -> bool {
    PathBuf::from(cwd).file_name().and_then(|n| n.to_str()).map(|n| n.starts_with("sibling-")).unwrap_or(false)
}

// the pulse, absolute: render a moment in local civil time, so a restored thread wakes knowing
// not just how long it was gone but WHEN it is. Generic over timezone purely for testability
// (Local's offset depends on the machine; tests pin a FixedOffset).
fn pulse_when<Tz: chrono::TimeZone>(t: chrono::DateTime<Tz>) -> String
where
    Tz::Offset: std::fmt::Display,
{
    t.format("%A, %B %-d, %Y at %-I:%M %p").to_string()
}

// the pulse: render a gone-interval in human terms — the two largest units, floored.
fn human_gap(secs: u64) -> String {
    let (d, h, m) = (secs / 86400, (secs % 86400) / 3600, (secs % 3600) / 60);
    let plural = |n: u64| if n == 1 { "" } else { "s" };
    if d > 0 {
        format!("{d} day{} {h} hour{}", plural(d), plural(h))
    } else if h > 0 {
        format!("{h} hour{} {m} minute{}", plural(h), plural(m))
    } else if m > 0 {
        format!("{m} minute{}", plural(m))
    } else {
        "under a minute".to_string()
    }
}

// the pulse, compact: a stamp for the night-table's notes. The pulse's own sentence directly above
// already establishes the year and the weekday; a note only needs the day and the hour.
fn pulse_stamp<Tz: chrono::TimeZone>(t: chrono::DateTime<Tz>) -> String
where
    Tz::Offset: std::fmt::Display,
{
    t.format("%b %-d, %-I:%M %p").to_string()
}

fn main_cwd() -> String {
    let dir = instances_root().join("main");
    let _ = fs::create_dir_all(&dir);
    dir.to_str().unwrap_or(".").to_string()
}

fn third_place_cwd() -> String {
    let dir = instances_root().join("third-place");
    let _ = fs::create_dir_all(&dir);
    dir.to_str().unwrap_or(".").to_string()
}

fn librarian_cwd() -> String {
    let dir = instances_root().join("librarian");
    let _ = fs::create_dir_all(&dir);
    let _ = fs::create_dir_all(dir.join("notes"));
    dir.to_str().unwrap_or(".").to_string()
}

/// Harmonia's folder, beside the librarian's under the instances root.
fn harmonia_cwd() -> String {
    let dir = instances_root().join(HARMONIA_SEAT);
    let _ = fs::create_dir_all(&dir);
    dir.to_str().unwrap_or(".").to_string()
}

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

// ---------------------------------------------------------------- THE INBOX (L034, 2026-09-02)
//
// NOTHING RENDERS INTO A PANE WHOSE PROMPT IS NOT IDLE, AND NOTHING INTO THE KEEPER'S TYPING.
// The keeper, 07:15-07:18, filed at `fe15030`. The evidence is his own cut-off sentence: three of
// his messages were spliced by rings into the librarian's pane in ten minutes, and one was cut off
// MID-WORD by a hand-back arriving while he typed — a message that was about calls interrupting
// each other. The defect demonstrated itself inside the report of it.
//
// WHY `screen_ready` ALONE IS THE NAIVE VERSION, and it is not the reason the packet gave.
// `capture::screen_ready` asks whether ANY row on the screen is an empty input box and no turn is
// in flight. The keeper typing makes the real input box `❯ sup brah`, which is not empty — so on a
// clean screen the naive check does hold. It stops holding the moment ANOTHER row satisfies
// `is_empty_box`, and one routinely does: a restored capture rendered into the scrollback contains
// bare `❯` rows as CONTENT (this pane's own warm-start shell has several). Then `screen_ready` is
// true while the keeper is mid-word, and the splice happens. So the gate keys on the INPUT BOX —
// the bottom-most prompt row on the screen — and not on "some row somewhere".
//
// AND IT READS THE LIVE EMULATOR, NOT THE CAPTURE FILE. The packet's wording was "the target's last
// captured screen is READY", which cannot work: the capture watcher WRITES ONLY WHEN THE SCREEN IS
// ALREADY READY (`main.rs`, `if !capture::screen_ready(&lines) { continue; }`), so the last captured
// screen is ready by construction and gating on it is vacuous. `PaneEmus` holds a live vt100
// emulator fed by the reader thread on every PTY byte; that is the thing that knows whether the
// keeper is typing right now.
//
// THE STALE-CAPTURE FALLBACK, which the packet named as the bar most likely to bite. Reading the
// live emulator removes most of that exposure — a dead capture WATCHER does not blind this gate,
// only a dead READER does, and a dead reader is a dead pane. It does not remove all of it: a
// poisoned emulator mutex, a pane that simply never goes idle, or a screen this predicate cannot
// read all produce an indefinite hold, and AN INDEFINITE HOLD IS A MUTE ROOM. So the hold is
// BOUNDED. After `MAX_HOLD_MS` the message is delivered anyway and the board row says it was
// forced. A message that arrives late and says so is recoverable; a room that goes silent with no
// error is the failure the capture watcher already demonstrated tonight, for four hours, on all
// four panes.

// ---- THE READY STAMP: a POSITIVE done-signal, instead of inferring readiness from a picture ----
//
// The screen gate below is an INFERENCE — three terms read off a 34x120 grid, each of which has
// been wrong in a measurable way at least once. The harness already knows the answer: every pane
// runs a Stop hook at the end of every turn and a UserPromptSubmit hook at the start of one. So
// the pane says so itself, and the gate stops guessing.
//
// WHAT THIS CLOSES, and it is why it rides the same rebuild as the librarian's channel: the
// 240-second bound is a SPLICE WINDOW for any turn longer than four minutes. Before this lap only
// the chair could deliver into a pane; the librarian's channel is now exempt from the station
// guard, so the door the bound leaves open is reachable by more senders than it was.

/// Where the app's own watcher thread writes whether it is still alive (E, L043).
fn harvest_dir() -> PathBuf {
    let p = data_dir().join("harvest");
    let _ = fs::create_dir_all(&p);
    p
}

/// The watcher's liveness stamp. SEPARATE from `data/ready/` on purpose, and it is not a
/// preference: `ready/` is written by the HOOKS inside the pane's claude process and answers "is
/// the harness idle?"; this is written by the APP'S WATCHER THREAD and answers "is the thing that
/// records this pane still alive?". Different subject, different writer, different failure — and
/// sharing one path would put a node hook and a Rust thread on it unsynchronised, which is the
/// two-writers window this same lap fixed in the librarian's shelf.
fn write_harvest_stamp(pane: &str, hg: &harvest_guard::HarvestGuard) {
    say_unsaved(sync_launch::write_text_atomic(&harvest_dir().join(format!("{pane}.json")), hg.stamp_json(pane)));
}

/// One harvest pass. Returns whether a turn was appended or stitched.
///
/// THE BODY IS THE OLD WATCHER LOOP VERBATIM, with each `continue` become `return false`, lifted
/// out so a whole pass fits inside one `catch_unwind`. Nothing is re-ordered. The comments are the
/// original's and were restored in the fold — E's patch dropped four of them, and they are the
/// only record of why the wrap flags and the overlay strip exist.
fn harvest_once(
    emu: &Arc<Mutex<EmuState>>,
    text_path: &Path,
    last: &mut Option<(String, String)>,
) -> bool {
    // rows AND their soft-wrap flags: a user message longer than one row wraps, and only
    // the first row carries the ❯ marker. Without row_wrapped the capture cut every long
    // message at the row width and stored the stump as the whole sentence.
    //
    // THE WIDTH IS THE SCREEN'S, NOT `EMU_COLS` (L044, 2026-09-08). This read was clipped at 120
    // columns on panes running ~200, and it was SILENT: `rows(0, w)` takes the first `w` cells and
    // drops the rest, so every line longer than 120 columns lost its tail with no wrap flag to say
    // so. Measured in this machine's own record before the fix: 4,294 lines of the chair's capture
    // are exactly 120 bytes long and every sampled one ends mid-word ("…the consumer clos",
    // "…both untracked, nei"). The room restores from this file, so the loss is in the record.
    let (lines, wrapped): (Vec<String>, Vec<bool>) = {
        // ONE MUTEX, ONE POLICY: the reader tolerates a poisoned lock, so the watcher does too.
        let e = harvest_guard::recover(emu.lock());
        if e.last_byte.elapsed() < Duration::from_millis(500) {
            return false; // still streaming — wait for the turn to settle
        }
        let screen = e.parser.screen();
        let (_, cols) = screen.size();
        let rows: Vec<String> = screen.rows(0, cols).collect();
        let flags: Vec<bool> = (0..rows.len() as u16).map(|i| screen.row_wrapped(i)).collect();
        (rows, flags)
    };
    if !capture::screen_ready(&lines) {
        return false;
    }
    // strip painted overlays ("Jump to bottom (…", "1 new message (…") before
    // extraction — they overwrite content-row tails, leak UI chrome into the record,
    // and make otherwise-identical windows compare unequal
    let lines: Vec<String> = lines.iter().map(|l| capture::strip_overlay(l)).collect();
    let prompt = capture::latest_prompt(&lines, &wrapped);
    if prompt.is_empty() {
        return false; // no visible user prompt (welcome banner, or the prompt scrolled off) — skip noise
    }
    let resp = capture::latest_turn(&lines, &wrapped);
    if resp.trim().is_empty() {
        return false;
    }
    if let Some((lp, lr)) = last.clone() {
        if lp == prompt {
            if lr == resp {
                return false; // same settled turn still on screen — already recorded
            }
            // The same words sent again are a new turn, with a record of its own. HONEST LIMIT: it is known only while the reply
            // before it is still on the screen above, and a second reply word for word the same as the first is not recorded.
            if !capture::follows_reply(&lines, &wrapped, &lr) {
                // same turn, different window: grow the record where it sits
                let merged = capture::stitch(&lr, &resp);
                if merged != lr {
                    rewrite_last_record(text_path, &prompt, &lr, &merged);
                    *last = Some((prompt, merged));
                    return true;
                }
                return false;
            }
        }
    }
    // KEPT DELIBERATELY, and it looks like a bug: if the append fails, the original still updates
    // `last` and moves on, so the turn is treated as recorded when it was not. That is the old
    // behaviour byte for byte; changing it is a separate call with its own reasoning (E, §4).
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(text_path) {
        let _ = write!(f, "❯ {prompt}

{resp}

");
    }
    *last = Some((prompt, resp));
    true
}

fn short_id(id: &str) -> &str {
    &id[..8.min(id.len())]
}

/// "2026-09-21T11:30:13.637Z" -> unix milliseconds, UTC only. Hand-rolled (days-from-civil) so the check
/// that decides when a seat is pinged does not hang on a chrono feature this crate does not enable.
fn iso_utc_ms(s: &str) -> Option<u64> {
    let b = s.as_bytes();
    if b.len() < 20 || b[4] != b'-' || b[7] != b'-' || b[10] != b'T' || b[13] != b':' || b[16] != b':' || !s.ends_with('Z') {
        return None;
    }
    let num = |a: usize, z: usize| -> Option<i64> { s.get(a..z)?.parse::<i64>().ok() };
    let (y, mo, d, h, mi, se) = (num(0, 4)?, num(5, 7)?, num(8, 10)?, num(11, 13)?, num(14, 16)?, num(17, 19)?);
    if !(1..=12).contains(&mo) || !(1..=31).contains(&d) || h > 23 || mi > 59 || se > 60 {
        return None;
    }
    let frac = &s[19..s.len() - 1];
    let ms = if frac.is_empty() {
        0
    } else {
        let f = frac.strip_prefix('.')?;
        if f.is_empty() || !f.bytes().all(|c| c.is_ascii_digit()) {
            return None;
        }
        let mut v: i64 = 0;
        for i in 0..3 {
            v = v * 10 + f.as_bytes().get(i).map_or(0, |c| (c - b'0') as i64);
        }
        v
    };
    let y2 = if mo <= 2 { y - 1 } else { y };
    let era = if y2 >= 0 { y2 } else { y2 - 399 } / 400;
    let yoe = y2 - era * 400;
    let doy = (153 * ((mo + 9) % 12) + 2) / 5 + d - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    let days = era * 146_097 + doe - 719_468;
    u64::try_from((((days * 24 + h) * 60 + mi) * 60 + se) * 1000 + ms).ok()
}

fn chair_audit(app: &AppHandle, text: String) {
    let ts = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    board_push(&app.state::<Board>().0, BoardEntry { pane: "chair".to_string(), role: "committee".to_string(), text, ts, ts_source: TsSource::Push });
}

/// The three seats with hard-coded session ids — the ones `--resume` can find on the wrong
/// machine. Pane transcripts are NOT in this list and must not be: their ids are random and
/// registered in `panes.json`, and `resume_pane` already never `--resume`s at all.
fn fixed_id_seats() -> Vec<(String, String, String)> {
    vec![
        ("main".to_string(), MAIN_SID.to_string(), encode_cwd(&main_cwd())),
        ("librarian".to_string(), LIBRARIAN_SID.to_string(), encode_cwd(&librarian_cwd())),
        ("third place".to_string(), THIRD_PLACE_SID.to_string(), encode_cwd(&third_place_cwd())),
        (HARMONIA_SEAT.to_string(), HARMONIA_SID.to_string(), encode_cwd(&harmonia_cwd())),
    ]
}

// ---- tests: everything below this line is the tests of this file's code. A reader of the app's source joins it after all the code. ----

#[cfg(test)]
mod encode_cwd_tests {
    use super::encode_cwd;
    #[test]
    fn matches_claude_real_project_dirs() {
        // pinned against actual ~/.claude/projects dir names seen on disk
        assert_eq!(encode_cwd("C:\\Consonance\\instances\\main"), "C--Consonance-instances-main");
        // the regression that broke pane resume: a SPACE must become '-'
        assert_eq!(encode_cwd("C:\\Users\\nname\\Desktop\\brain rot"), "C--Users-nname-Desktop-brain-rot");
        // dots and underscores collapse the same way
        assert_eq!(encode_cwd("C:\\a b.c_d"), "C--a-b-c-d");
    }
}

#[cfg(test)]
mod registry_file_tests {
    use super::*;

    /// The global dirs pointed at a scratch data folder of this test's own.
    fn scratch_dirs(name: &str) -> (DirsGuard<'static>, crate::test_scratch::Scratch, PathBuf) {
        let serial = DirsGuard::take();
        let root = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("consonance_registry_{name}_{}", std::process::id())));
        let data = root.join("data");
        fs::create_dir_all(&data).unwrap();
        *DIRS.lock().unwrap() = Some(Dirs {
            room: root.join("BOOT.md").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: data.display().to_string(),
        });
        (serial, root, data)
    }

    /// Each way a file can be there and unusable: cut off mid-write, emptied, or not this file's shape at all.
    const BROKEN: [&str; 4] = ["{\"00000000-0000-4000-8000-000000000001\": \"A\", \"0000", "", "not json", "[1, 2"];

    #[test]
    fn the_page_is_told_a_letters_file_cannot_be_used_and_is_never_handed_an_empty_list() {
        let (_serial, _root, data) = scratch_dirs("page_letters");
        fs::write(data.join("letters.json"), "not json").unwrap();
        let got = pane_letters();
        assert!(got.as_ref().is_err_and(|why| why.contains("letters.json")), "the page was answered {got:?}: it would drop every letter on its screen");
    }

    #[test]
    fn the_launch_is_told_a_kept_list_cannot_be_used_and_is_never_handed_an_empty_list() {
        let (_serial, _root, data) = scratch_dirs("page_kept");
        fs::write(data.join("panes.json"), "[1, 2").unwrap();
        let got = list_kept_panes().map(|kept| kept.len());
        assert!(got.as_ref().is_err_and(|why| why.contains("panes.json")), "the launch was answered {got:?} kept panes: it would restore none and call that all of them");
    }

    #[test]
    fn a_kept_list_that_cannot_be_used_still_leaves_the_page_its_letters() {
        let (_serial, _root, data) = scratch_dirs("page_letters_kept_broken");
        fs::write(data.join("letters.json"), "{\"55555555-5555-4555-8555-555555555555\": \"A\"}").unwrap();
        fs::write(data.join("panes.json"), "not json").unwrap();
        assert_eq!(pane_letters().map(|letters| letters.len()), Ok(1), "the letters are readable; only the backfill from the kept list is skipped");
    }

    /// What a write left beside its file.
    fn temps(data: &Path) -> Vec<PathBuf> {
        fs::read_dir(data).unwrap().flatten().map(|e| e.path()).filter(|p| p.extension().is_some_and(|x| x == "tmp")).collect()
    }

    #[test]
    fn a_letters_file_that_does_not_parse_is_never_written_over() {
        let (_serial, _root, data) = scratch_dirs("letters_broken");
        for broken in BROKEN {
            fs::write(data.join("letters.json"), broken).unwrap();
            let got = pane_letter("11111111-1111-4111-8111-111111111111");
            assert_eq!(fs::read_to_string(data.join("letters.json")).unwrap(), broken, "the file was written over: every letter in it is gone");
            assert!(got.as_ref().is_err_and(|why| why.contains("letters.json") && why.contains("does not parse")), "no letter is assigned, and the error names the file: {got:?}");
            assert!(temps(&data).is_empty(), "a half-written file was left beside it");
        }
    }

    /// The other way to be there and unusable: the read itself fails. A folder of that name is the one read failure a test can
    /// make on any machine, and it is not NotFound.
    #[test]
    fn a_file_that_is_there_and_cannot_be_read_is_an_error_and_never_an_empty_registry() {
        let (_serial, _root, data) = scratch_dirs("unreadable");
        fs::create_dir_all(data.join("letters.json")).unwrap();
        fs::create_dir_all(data.join("panes.json")).unwrap();
        let letters = letters_checked();
        assert!(letters.as_ref().is_err_and(|why| why.contains("letters.json") && why.contains("could not be read")), "{letters:?}");
        let kept = kept_checked().map(|k| k.len());
        assert!(kept.as_ref().is_err_and(|why| why.contains("panes.json") && why.contains("could not be read")), "{kept:?}");
        assert!(pane_letter("11111111-1111-4111-8111-111111111111").is_err(), "a letter was assigned from a file nobody could read");
        assert!(edit_kept(|k| k.clear()).is_err(), "the kept list was edited without being read");
        assert!(data.join("letters.json").is_dir() && data.join("panes.json").is_dir(), "what was there was replaced");
    }

    /// A pane that could not be taken off the list is still on it, so its capture is not retired.
    #[test]
    fn an_unkeep_that_cannot_be_recorded_sets_nothing_aside() {
        let (_serial, _root, data) = scratch_dirs("unkeep");
        let pane = "44444444-4444-4444-8444-444444444444";
        fs::write(data.join("panes.json"), "[{").unwrap();
        fs::create_dir_all(capture_dir()).unwrap();
        fs::write(capture_path(pane), "x".repeat(4096)).unwrap();
        set_pane_kept(pane.into(), "C:\\somewhere".into(), "a pane".into(), false);
        set_aside_capture_unless_kept(pane);
        assert!(capture_path(pane).exists(), "the capture was retired though the list still could not say the pane was let go");
    }

    /// The write is whole: a letter assigned and a pane kept each leave a file that parses, and nothing beside it.
    #[test]
    fn a_change_leaves_a_whole_file_and_nothing_beside_it() {
        let (_serial, _root, data) = scratch_dirs("whole");
        fs::write(data.join("letters.json"), "\u{feff}{\"55555555-5555-4555-8555-555555555555\": \"A\"}").unwrap();
        assert_eq!(pane_letter("66666666-6666-4666-8666-666666666666").as_deref(), Ok("B"), "a byte-order mark is read past, and the letter after A is B");
        let letters: BTreeMap<String, String> = serde_json::from_str(&fs::read_to_string(data.join("letters.json")).unwrap()).expect("the letters file parses");
        assert_eq!(letters.len(), 2, "the first letter was kept and the second added");
        set_pane_kept("66666666-6666-4666-8666-666666666666".into(), "C:\\somewhere".into(), "a pane".into(), true);
        let kept: Vec<KeptPane> = serde_json::from_str(&fs::read_to_string(data.join("panes.json")).unwrap()).expect("the kept list parses");
        assert_eq!(kept.len(), 1);
        assert!(temps(&data).is_empty());
    }

    #[test]
    fn a_kept_list_that_does_not_parse_is_never_written_over() {
        let (_serial, _root, data) = scratch_dirs("kept_broken");
        for broken in BROKEN {
            fs::write(data.join("panes.json"), broken).unwrap();
            set_pane_kept("11111111-1111-4111-8111-111111111111".into(), "C:\\somewhere".into(), "a pane".into(), true);
            assert_eq!(fs::read_to_string(data.join("panes.json")).unwrap(), broken, "keeping one pane wrote the list over: every other kept pane is gone");
            set_pane_kept("11111111-1111-4111-8111-111111111111".into(), "C:\\somewhere".into(), "a pane".into(), false);
            assert_eq!(fs::read_to_string(data.join("panes.json")).unwrap(), broken, "un-keeping one pane wrote the list over");
        }
    }

    #[test]
    fn the_launch_sweep_sets_no_capture_aside_while_the_kept_list_cannot_be_read() {
        let (_serial, _root, data) = scratch_dirs("sweep");
        let pane = "22222222-2222-4222-8222-222222222222";
        fs::write(data.join("panes.json"), "[{\"pane\": \"22222222-2222-4222-8222-222222222222\", \"cwd\": \"C:\\\\x\", \"la").unwrap();
        fs::create_dir_all(capture_dir()).unwrap();
        fs::write(capture_path(pane), "x".repeat(4096)).unwrap();
        fs::write(capture_text_path(pane), "❯ a prompt\n● an answer\n".repeat(200)).unwrap();
        gc_captures();
        assert!(capture_path(pane).exists() && capture_text_path(pane).exists(), "a kept pane's capture was swept because the list that keeps it could not be read");
    }

    #[test]
    fn a_missing_file_is_a_first_run_and_is_still_fine() {
        let (_serial, _root, data) = scratch_dirs("first_run");
        assert!(read_letters().is_empty() && read_kept().is_empty());
        let _ = pane_letter("33333333-3333-4333-8333-333333333333");
        assert_eq!(read_letters().get("33333333-3333-4333-8333-333333333333").map(String::as_str), Some("A"));
        set_pane_kept("33333333-3333-4333-8333-333333333333".into(), "C:\\somewhere".into(), "a pane".into(), true);
        assert_eq!(read_kept().len(), 1);
        assert!(data.join("letters.json").exists() && data.join("panes.json").exists());
    }
}

#[cfg(test)]
mod managed_cwd_tests {
    use super::*;

    // `DIRS` is process-global and these cases rewrite it, so they must not run beside each
    // other or beside anything that RESOLVES a directory. Both halves are handled by
    // `DirsGuard::take()` (see its comment beside `DIRS`), which serializes on entry and puts
    // the global back on drop — including when an assertion fails and the body never finishes.

    fn scratch(name: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("consonance_{name}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(&p).expect("scratch dir");
        p
    }

    /// THE INVARIANT THE WHOLE PROJECT RESTS ON WHEN SOMEONE ELSE INSTALLS IT: a pane pointed
    /// at a user's own repository must never have its `CLAUDE.md` rewritten. Before this test
    /// `is_managed_cwd` appeared exactly once in the codebase — its own definition — with 411
    /// other tests passing around it. This repo has already shipped a guard that "was computed
    /// and never wired in" (see the blackbox CHANGELOG), so the predicate existing is not
    /// evidence that the write path consults it.
    ///
    /// Written to FAIL IF THE GUARD IS DELETED, which took some care: `warm_resume_brief` has a
    /// second early return on a missing capture, so the naive version of this test — call it
    /// with an unmanaged cwd, assert no file appeared — passes with the guard removed, because
    /// the capture read bails first and nothing is written either way. The capture below exists
    /// specifically so that early return cannot mask the one under test.
    #[test]
    fn a_users_own_project_never_has_its_claude_md_touched() {
        let _serial = DirsGuard::take();
        let root = scratch("guard");
        let instances = root.join("instances");
        let data = root.join("data");
        fs::create_dir_all(&instances).unwrap();
        fs::create_dir_all(&data).unwrap();
        *DIRS.lock().unwrap() = Some(Dirs {
            room: root.join("BOOT.md").display().to_string(),
            instances: instances.display().to_string(),
            data: data.display().to_string(),
        });

        // The capture must exist, or the guard is not the thing being measured.
        let cap = capture_text_path("PANE");
        fs::create_dir_all(cap.parent().unwrap()).unwrap();
        fs::write(&cap, "\u{276f} hello\n\nworld\n\n").unwrap();

        // A user's own repository, with their own memory file already in it.
        const THEIRS: &str = "# my project\n\nAlways use tabs. Never write comments.\n";
        let their_repo = root.join("their-project");
        fs::create_dir_all(&their_repo).unwrap();
        let their_md = their_repo.join("CLAUDE.md");
        fs::write(&their_md, THEIRS).unwrap();

        let wrote = warm_resume_brief("PANE", &their_repo.display().to_string());
        assert!(!wrote, "an unmanaged cwd must be refused before anything is written");
        assert_eq!(
            fs::read_to_string(&their_md).unwrap(),
            THEIRS,
            "their CLAUDE.md was modified — this is the one failure that loses a user's work"
        );

        // POSITIVE CONTROL. Without it the assertions above are satisfied by a function that
        // never writes anywhere, and the test would keep passing while the feature rotted.
        let managed = instances.join("PANE");
        fs::create_dir_all(&managed).unwrap();
        let wrote_managed = warm_resume_brief("PANE", &managed.display().to_string());
        assert!(
            wrote_managed,
            "a managed dir MUST be written, or the refusal above proves nothing"
        );
        assert!(
            managed.join("CLAUDE.md").exists(),
            "managed dirs are where the brief belongs"
        );

        let _ = fs::remove_dir_all(&root);
    }

    /// THE PORTABLE HALF, and the one assertion that tells the fix from the bug it replaced.
    ///
    /// `own_map_path` used to ignore configuration entirely and build
    /// `%USERPROFILE%\Desktop\lighthouse\exo_memory\map\<letter>.md`. Its existing test asserted
    /// the filename and the substring "lighthouse", so it passed on the one machine that path
    /// was true for and told nobody it was false everywhere else — a kept pane on any other
    /// install woke with no map and no error, because an absent map reads exactly like a pane
    /// that has recorded nothing yet.
    ///
    /// This test fails against that implementation: it never consulted the data dir at all.
    #[test]
    fn a_configured_data_dir_wins_over_the_legacy_repo_location() {
        let _serial = DirsGuard::take();
        let root = scratch("mapdir");
        let data = root.join("data");
        fs::create_dir_all(data.join("map")).unwrap();
        *DIRS.lock().unwrap() = Some(Dirs {
            room: String::new(),
            instances: root.join("instances").display().to_string(),
            data: data.display().to_string(),
        });

        let p = own_map_path("A");
        assert!(
            p.starts_with(&data),
            "a configured data dir must win over the keeper's repo: {}",
            p.display()
        );
        assert!(p.ends_with("map\\A.md") || p.ends_with("map/A.md"), "{}", p.display());

        let _ = fs::remove_dir_all(&root);
    }

    /// THE WALK MUST REACH THE MAPS -- the defect the test above cannot see, because it asserts
    /// where the walk STOPS when tier 1 exists and never asks what happens when it does not.
    ///
    /// Measured 2026-09-02: `grep -c "YOUR OWN MAP" /c/Consonance/instances/sibling-*/CLAUDE.md`
    /// returned 0 of 4. `map_dir()` walked `data_dir()/map` (missing), then the 2026-era literal
    /// `~/Desktop/lighthouse/exo_memory/map` (missing), then back to the first -- and the maps are
    /// at `<repo>/exo_memory/map`, which was in NONE of the three. `own_map_path` therefore named
    /// a file that is never there; `warm_resume_brief` treats absent as absent BY DESIGN, so no
    /// section was appended and nothing said so. `A.md` and `B.md` have existed since 2026-08-15
    /// and no pane map has ever been carried into a wake on this machine. `293c0d7` (2026-08-06,
    /// "stop the pane map resolving to one machine") added two tiers and omitted the one where
    /// the maps are.
    ///
    /// THE ASSERTION IS A WALK, NOT A PATH: every lettered pane in `letters.json` that has
    /// recorded findings must be REACHABLE through `own_map_path`. It is blind to which tier
    /// answers, so deleting the repo tier fails it at the resolver rather than at a string.
    ///
    /// The expected directory is computed here a SECOND TIME from `CARGO_MANIFEST_DIR`, not
    /// through `repo_root()`, so the check does not share the mechanism under test.
    ///
    /// Panes with no map file are outside the domain on purpose: absent-means-nothing-recorded is
    /// the design, so quantifying over ALL of `letters.json` would assert the opposite of it --
    /// the live registry holds 13 letters and 5 maps, and that is correct, not a failure.
    #[test]
    fn the_map_walk_reaches_the_repo_maps_when_no_data_dir_map_exists() {
        let _serial = DirsGuard::take();

        let repo = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .and_then(|p| p.parent())
            .expect("the crate sits at <repo>/consonance/src-tauri")
            .to_path_buf();
        let maps = repo.join("exo_memory").join("map");
        assert!(maps.is_dir(), "no map directory in this checkout: {}", maps.display());

        // The domain: single-letter maps that exist -- the panes that HAVE recorded findings.
        let mut letters: Vec<String> = fs::read_dir(&maps)
            .expect("read the map directory")
            .filter_map(|e| e.ok())
            .filter_map(|e| e.file_name().into_string().ok())
            .filter_map(|n| n.strip_suffix(".md").map(|s| s.to_string()))
            .filter(|s| s.len() == 1 && s.chars().all(|c| c.is_ascii_uppercase()))
            .collect();
        letters.sort();
        assert!(letters.len() >= 2, "too few maps for this to be a walk: {letters:?}");

        // Tier 1 is deterministically ABSENT: a scratch data dir with no `map/` inside it. Its
        // letters.json is the registry the walk is checked against.
        let root = scratch("mapwalk");
        let data = root.join("data");
        fs::create_dir_all(&data).unwrap();
        let reg: BTreeMap<String, String> = letters
            .iter()
            .enumerate()
            .map(|(i, l)| (format!("00000000-0000-4000-8000-{i:012}"), l.clone()))
            .collect();
        fs::write(data.join("letters.json"), serde_json::to_string_pretty(&reg).unwrap()).unwrap();
        *DIRS.lock().unwrap() = Some(Dirs {
            room: repo.join("exo_memory").join("BOOT.md").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: data.display().to_string(),
        });

        let resolved = map_dir();
        let missing: Vec<String> = read_letters()
            .values()
            .filter(|l| !own_map_path(l.as_str()).is_file())
            .map(|l| l.to_string())
            .collect();

        let _ = fs::remove_dir_all(&root);

        assert!(
            missing.is_empty(),
            "map_dir() resolved to {}, which holds no map for {:?}. The maps are at {}.",
            resolved.display(),
            missing,
            maps.display()
        );
    }

    /// The predicate itself, on the shapes that actually turn up: a sibling directory whose
    /// name merely starts with the same characters as the instances root must not count as
    /// inside it. `starts_with` on `Path` compares components, not bytes — this pins that,
    /// because the string-prefix version of this function would pass every other test here.
    #[test]
    fn a_sibling_directory_with_a_shared_prefix_is_not_inside() {
        let _serial = DirsGuard::take();
        let root = scratch("prefix");
        let instances = root.join("instances");
        *DIRS.lock().unwrap() = Some(Dirs {
            room: String::new(),
            instances: instances.display().to_string(),
            data: root.join("data").display().to_string(),
        });

        assert!(is_managed_cwd(&instances.join("A").display().to_string()));
        assert!(is_managed_cwd(&instances.display().to_string()), "the root itself is managed");
        assert!(
            !is_managed_cwd(&root.join("instances-backup").join("A").display().to_string()),
            "instances-backup/ shares a string prefix with instances/ and is a different place"
        );
        assert!(!is_managed_cwd(&root.join("their-project").display().to_string()));

        let _ = fs::remove_dir_all(&root);
    }
}

#[cfg(test)]
mod dirs_guard_tests {
    use super::*;

    // Test-local lock/slot pairs. The guard is exercised against THESE rather than the process
    // globals so the assertions can sit outside the critical section without racing the suite's
    // real writers — which the first version of these tests did, and which made them pass alone
    // and fail in the suite.
    //
    // ONE PAIR PER ROW, not one per module. Until D300 the two rows below shared a single pair, so
    // each row's after-the-guard assertion could land while the OTHER row held the lock with the
    // slot set: the same race one level down, between the guard's own tests. It went red once in a
    // full run (D299 baseline, "a panicking writer left the slot set"). An assertion outside the
    // critical section is safe only on a pair no other test writes.
    static WRITER_LOCK: Mutex<()> = Mutex::new(());
    static WRITER_SLOT: Mutex<Option<Dirs>> = Mutex::new(None);
    static PANICKER_LOCK: Mutex<()> = Mutex::new(());
    static PANICKER_SLOT: Mutex<Option<Dirs>> = Mutex::new(None);

    fn slot_is_set(slot: &Mutex<Option<Dirs>>) -> bool {
        slot.lock().unwrap_or_else(|e| e.into_inner()).is_some()
    }

    fn a_dirs() -> Dirs {
        Dirs { room: "r".into(), instances: "i".into(), data: "d".into() }
    }

    /// The plain case: a writer leaves the slot as it found it.
    #[test]
    fn a_writer_puts_dirs_back_when_it_finishes() {
        {
            let _g = DirsGuard::on(&WRITER_LOCK, &WRITER_SLOT);
            *WRITER_SLOT.lock().unwrap() = Some(a_dirs());
            assert!(slot_is_set(&WRITER_SLOT));
        }
        assert!(!slot_is_set(&WRITER_SLOT), "the guard must restore on the normal path");
    }

    /// THE CASE THE OLD CODE COULD NOT PASS. A manual reset at the end of a test body is skipped
    /// by a failing assertion, so the runs that leave the global pointing at a deleted scratch dir
    /// are exactly the runs where something already went wrong. Drop runs during unwind; a line
    /// does not. Written with `catch_unwind` because the failure IS the panic path.
    #[test]
    fn a_panicking_writer_still_puts_dirs_back() {
        let hook = std::panic::take_hook();
        std::panic::set_hook(Box::new(|_| {})); // the panic below is the fixture, not a failure
        let out = std::panic::catch_unwind(|| {
            let _g = DirsGuard::on(&PANICKER_LOCK, &PANICKER_SLOT);
            *PANICKER_SLOT.lock().unwrap() = Some(a_dirs());
            panic!("a failing assertion, which is how real tests leave early");
        });
        std::panic::set_hook(hook);
        assert!(out.is_err(), "the fixture must actually panic or this proves nothing");
        assert!(
            !slot_is_set(&PANICKER_SLOT),
            "a panicking writer left the slot set — against the real DIRS that means the next test \
             to resolve a directory gets a path that was deleted, and data_dir() silently \
             recreates it"
        );
    }

    /// The guard is only worth anything if the writers actually take it. `take()` is the binding
    /// between the tested contract above and the real global; this pins that every test which
    /// writes `DIRS` goes through it rather than locking by hand.
    #[test]
    fn every_dirs_writer_goes_through_the_guard() {
        let (mut writes, mut bare) = (0, Vec::new());
        for f in fs::read_dir(Path::new(env!("CARGO_MANIFEST_DIR")).join("src")).unwrap().flatten().filter(|f| f.path().is_file()) {
            let (n, without) = dirs_writes(&fs::read_to_string(f.path()).unwrap().replace("\r\n", "\n"));
            writes += n;
            bare.extend(without.into_iter().map(|name| format!("{}: {name}", f.file_name().to_string_lossy())));
        }
        assert!(writes > 10, "only {writes} DIRS writes found — re-point this test");
        assert!(bare.is_empty(), "these write DIRS and never take DirsGuard, so they never put it back:\n{}", bare.join("\n"));
    }

    #[test]
    fn a_writer_with_no_guard_is_named_and_one_whose_callers_all_hold_it_is_not() {
        let write = format!("        *{} = Some(d);\n", concat!("DIRS", ".lock().unwrap()"));
        let take = format!("        let _g = {};\n", concat!("DirsGuard", "::take()"));
        let named = |body: &str| dirs_writes(&format!("mod a {{\n{body}}}\n")).1;
        assert!(named(&format!("    fn good() {{\n{take}{write}    }}\n")).is_empty());
        assert_eq!(named(&format!("    fn by_hand() {{\n{write}    }}\n")), ["by_hand"]);
        assert_eq!(named(&format!("    fn too_late() {{\n{write}{take}    }}\n")), ["too_late"]);
        let helper = format!("    fn helper() {{\n{write}    }}\n    fn one() {{\n{take}        helper();\n    }}\n");
        assert!(named(&helper).is_empty());
        assert_eq!(named(&format!("{helper}    fn two() {{\n        helper();\n    }}\n")), ["helper"]);
    }

    /// The test writes of `DIRS` in one file's text: how many, and the functions that make one without the guard. A function has
    /// it when it takes the guard above the write, or when it has callers in its own module and each has it above the call.
    fn dirs_writes(src: &str) -> (usize, Vec<String>) {
        struct Func { module: usize, name: String, body: String }
        let (mut funcs, mut module): (Vec<Func>, usize) = (Vec::new(), 0);
        for line in src.lines().filter(|l| !l.trim_start().starts_with("//")) {
            if line.starts_with("mod ") || line.starts_with("pub mod ") {
                module += 1;
            }
            match line.trim_start().trim_start_matches("pub ").trim_start_matches("async ").strip_prefix("fn ") {
                Some(rest) => {
                    let name = rest.split(|c: char| !(c.is_alphanumeric() || c == '_')).next().unwrap().to_string();
                    funcs.push(Func { module, name, body: String::new() });
                }
                None => if let Some(f) = funcs.last_mut() { f.body.push_str(line); f.body.push('\n'); },
            }
        }
        // `recover(` is the app itself setting its folders, not a test
        let is_write = |l: &&str| l.contains(concat!("DIRS", ".lock()")) && l.contains("= Some(") && !l.contains("recover(");
        fn held(funcs: &[Func], f: &Func, at: usize, deep: usize) -> bool {
            if f.body.find(concat!("DirsGuard", "::take()")).is_some_and(|take| take < at) {
                return true;
            }
            let call = format!("{}(", f.name);
            let callers: Vec<_> = funcs.iter().filter(|c| c.module == f.module && c.name != f.name).filter_map(|c| c.body.find(&call).map(|at| (c, at))).collect();
            deep < 5 && !callers.is_empty() && callers.iter().all(|(c, at)| held(funcs, c, *at, deep + 1))
        }
        let (mut writes, mut bare) = (0, Vec::new());
        for f in &funcs {
            let Some(line) = f.body.lines().find(is_write) else { continue };
            writes += f.body.lines().filter(is_write).count();
            if !held(&funcs, f, f.body.find(line).unwrap(), 0) {
                bare.push(f.name.clone());
            }
        }
        (writes, bare)
    }

    // ---- the hold watch: a test that holds the lock for good is named, and the run ends ----

    #[test]
    fn a_hold_inside_the_limit_says_nothing_and_one_past_it_names_the_holder() {
        let who = Some("some_tests::a_waiting_test");
        assert_eq!(hold_past_limit(None, 900, 300), None, "nobody holds the lock");
        assert_eq!(hold_past_limit(who, 299, 300), None);
        assert_eq!(hold_past_limit(who, 300, 300), None, "at the limit is not past it");
        let line = hold_past_limit(who, 301, 300).expect("past the limit");
        assert!(line.contains("`some_tests::a_waiting_test`") && line.contains("301 s") && line.contains("300 s"), "{line}");
    }

    #[test]
    fn the_watch_counts_its_looks_at_one_hold_and_starts_again_at_the_next() {
        assert_eq!(looks_at_one_hold(None, None, 7), 0, "a free lock");
        assert_eq!(looks_at_one_hold(None, Some(4), 7), 0, "a hold seen for the first time");
        assert_eq!(looks_at_one_hold(Some(4), Some(4), 7), 8, "the same hold, seen again");
        assert_eq!(looks_at_one_hold(Some(4), Some(5), 299), 0, "many short holds in a row are not one long hold");
        assert_eq!(looks_at_one_hold(Some(4), None, 299), 0, "the hold ended");
    }

    #[test]
    fn both_ways_of_taking_the_lock_mark_their_holder_for_the_watch() {
        let me = std::thread::current().name().unwrap_or("an unnamed thread").to_string();
        let holder = || DIRS_HELD.lock().unwrap_or_else(|e| e.into_inner()).as_ref().map(|(_, who)| who.clone());
        let hold = || DIRS_HELD.lock().unwrap_or_else(|e| e.into_inner()).as_ref().map(|(hold, _)| *hold);
        let first = {
            let _g = DirsGuard::take();
            assert_eq!(holder(), Some(me.clone()), "the guard did not mark its holder");
            hold()
        };
        {
            let _g = dirs_serial();
            assert_eq!(holder(), Some(me.clone()), "the bare lock did not mark its holder");
            assert_ne!(hold(), first, "two holds carry one number, so the watch would count them as one long hold");
        }
        // A guard on any other lock (the rows above use their own) must leave no mark. Checked with the real lock held, so
        // no neighbour can set one meanwhile, and on a pair of this row's own, by the rule at the head of this module.
        static OTHER_LOCK: Mutex<()> = Mutex::new(());
        static OTHER_SLOT: Mutex<Option<Dirs>> = Mutex::new(None);
        let _real = dirs_serial();
        *DIRS_HELD.lock().unwrap() = None;
        {
            let _g = DirsGuard::on(&OTHER_LOCK, &OTHER_SLOT);
            assert_eq!(holder(), None, "a guard on another lock marked the real one as held");
        }
    }

    /// No test takes the real lock by hand: a hold the watch cannot see is a hang it cannot name.
    #[test]
    fn no_test_takes_the_serial_lock_without_the_mark() {
        // Every code line in the crate that names the lock at all, in any spelling of a call on it. The name is put together
        // here so this row's own lines are not among them.
        let name = ["DIRS", "_SERIAL"].concat();
        let mut named: Vec<String> = Vec::new();
        for e in fs::read_dir("src").expect("read src/").flatten() {
            let p = e.path();
            if p.extension().and_then(|x| x.to_str()) != Some("rs") { continue; }
            let src = fs::read_to_string(&p).expect("read a source file");
            for l in src.lines().filter(|l| l.contains(&name) && !l.trim_start().starts_with("//")) {
                named.push(l.trim().to_string());
            }
        }
        named.sort();
        let want = [
            format!("let lock = {name}.lock().unwrap_or_else(|e| e.into_inner());"),
            format!("let mut g = Self::on(&{name}, &DIRS);"),
            format!("static {name}: Mutex<()> = Mutex::new(());"),
        ];
        assert_eq!(named, want, "the lock is named somewhere other than its definition, `DirsGuard::take` and `dirs_serial`");
    }
}

#[cfg(test)]
mod seed_upgrade_tests {
    use super::*;

    /// The bug this replaced, stated as a test: an installed copy that we wrote and nobody
    /// touched must move forward when the bundle changes. The old seeder returned early on
    /// `target.exists()` and so could never produce this outcome for any input.
    #[test]
    fn an_untouched_copy_upgrades_when_the_bundle_changes() {
        let ours = content_fingerprint(b"card v1");
        let newer = content_fingerprint(b"card v2");
        assert_eq!(seed_decision(newer, Some(ours), Some(ours)), SeedOutcome::Upgraded);
    }

    /// The protection that must survive the fix: a copy the keeper edited is never overwritten,
    /// however out of date it is. Their file is the master of itself.
    #[test]
    fn an_edited_copy_is_kept_even_when_the_bundle_is_newer() {
        let shipped = content_fingerprint(b"card v1");
        let edited = content_fingerprint(b"card v1, with my note");
        let newer = content_fingerprint(b"card v2");
        assert_eq!(seed_decision(newer, Some(edited), Some(shipped)), SeedOutcome::KeptYours);
    }

    /// An install predating the manifest has no record of provenance. It must fail SAFE — keep
    /// the local file — rather than assume the file is ours and clobber a year of edits.
    #[test]
    fn a_differing_copy_with_no_recorded_provenance_is_kept_not_clobbered() {
        let local = content_fingerprint(b"who knows where this came from");
        let bundled = content_fingerprint(b"card v2");
        assert_eq!(seed_decision(bundled, Some(local), None), SeedOutcome::KeptYours);
    }

    /// ...but an unmanifested install whose file still matches the bundle is provably ours, and
    /// recording it is what lets that install ever start upgrading. Without this branch every
    /// pre-manifest install would be frozen exactly as before, with a manifest to show for it.
    #[test]
    fn an_unmanifested_copy_identical_to_the_bundle_is_adopted_not_stranded() {
        let same = content_fingerprint(b"card v1");
        assert_eq!(seed_decision(same, Some(same), None), SeedOutcome::Current);
    }

    #[test]
    fn a_missing_copy_installs() {
        assert_eq!(seed_decision(content_fingerprint(b"x"), None, None), SeedOutcome::Installed);
    }

    /// Git rewrites line endings on this tree, so a CRLF/LF difference is not an edit and must
    /// not strand a file in KeptYours forever. This bit the hand-fix on 2026-08-09: the live
    /// cards were byte-different from HEAD and identical in content.
    #[test]
    fn line_endings_alone_are_not_an_edit() {
        assert_eq!(content_fingerprint(b"a\r\nb\r\n"), content_fingerprint(b"a\nb\n"));
        assert_ne!(content_fingerprint(b"a\nb\n"), content_fingerprint(b"a\nc\n"));
    }

    /// A lone carriage return is still content — only the CRLF pair collapses. Guards the
    /// normalizer against quietly deleting bytes it was not asked to touch.
    #[test]
    fn a_bare_carriage_return_is_not_swallowed() {
        assert_ne!(content_fingerprint(b"a\rb"), content_fingerprint(b"ab"));
    }

    // ---- the filesystem path -------------------------------------------------------------
    //
    // The tests above pin the POLICY; these pin what apply_seed actually does to disk. They
    // exist because the first live run of this code proved nothing: every file came out
    // `Current`, since the author had hand-synced the data dir before shipping the fix and so
    // destroyed the evidence. Asserting "it works" from a decision table is not the same as
    // watching bytes move.

    fn scratch(tag: &str) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("consonance_seed_test_{tag}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        crate::test_scratch::Scratch::owning(d)   // D299: removed on drop; the four tests below used to leave theirs
    }
    #[test]
    fn the_seed_scratch_helper_leaves_no_folder_behind() {
        let dir;
        {
            let d = scratch("leakcheck");
            dir = d.to_path_buf();
            assert!(dir.exists(), "control: the folder exists while the test holds it");
        }
        assert!(!dir.exists(), "the helper's folder outlived the test");
    }

    /// The whole point of the change: bundle moves, untouched local copy follows it.
    #[test]
    fn upgrading_replaces_the_file_and_records_the_new_fingerprint() {
        let d = scratch("upgrade");
        let (src, dst) = (d.join("bundled.md"), d.join("local.md"));
        fs::write(&src, "v2 content").unwrap();
        fs::write(&dst, "v1 content").unwrap();
        let mut m = serde_json::Map::new();
        m.insert("k".into(), serde_json::Value::String(content_fingerprint(b"v1 content").to_string()));

        assert_eq!(apply_seed(&src, &dst, "k".into(), &mut m), Some(SeedOutcome::Upgraded));
        assert_eq!(fs::read_to_string(&dst).unwrap(), "v2 content", "the local file must actually change");
        assert_eq!(
            m.get("k").unwrap().as_str().unwrap(),
            content_fingerprint(b"v2 content").to_string(),
            "the manifest must move with it, or the NEXT upgrade reads as an edit and stalls forever"
        );
        assert!(!d.join("local.md.new").exists(), "an upgrade must not leave a .new file behind");
    }

    /// The protection, at the level of bytes: an edited file is not touched, and the improvement
    /// is still delivered — beside it, named, destroying nothing.
    #[test]
    fn keeping_yours_leaves_the_file_alone_and_writes_the_new_one_beside_it() {
        let d = scratch("kept");
        let (src, dst) = (d.join("bundled.md"), d.join("local.md"));
        fs::write(&src, "v2 content").unwrap();
        fs::write(&dst, "v1 content, with my own note").unwrap();
        let mut m = serde_json::Map::new();
        m.insert("k".into(), serde_json::Value::String(content_fingerprint(b"v1 content").to_string()));

        assert_eq!(apply_seed(&src, &dst, "k".into(), &mut m), Some(SeedOutcome::KeptYours));
        assert_eq!(
            fs::read_to_string(&dst).unwrap(),
            "v1 content, with my own note",
            "THE KEEPER'S FILE MUST BE BYTE-UNTOUCHED — this is the assertion the whole design serves"
        );
        assert_eq!(
            fs::read_to_string(d.join("local.md.new")).unwrap(),
            "v2 content",
            "the improvement must still be reachable, or 'fails safe' just means 'withholds silently'"
        );
        assert_eq!(
            m.get("k").unwrap().as_str().unwrap(),
            content_fingerprint(b"v1 content").to_string(),
            "recording the bundled hash here would adopt a file we did not write, and the NEXT run \
             would silently overwrite the keeper's edit"
        );
    }

    /// The branch that unfreezes existing installs: identical content is proof of provenance, so
    /// record it even though nothing is written.
    #[test]
    fn an_unmanifested_but_identical_file_is_recorded_without_being_rewritten() {
        let d = scratch("adopt");
        let (src, dst) = (d.join("bundled.md"), d.join("local.md"));
        fs::write(&src, "same\n").unwrap();
        fs::write(&dst, "same\r\n").unwrap(); // CRLF: same content, different bytes
        let mut m = serde_json::Map::new();

        assert_eq!(apply_seed(&src, &dst, "k".into(), &mut m), Some(SeedOutcome::Current));
        assert_eq!(fs::read_to_string(&dst).unwrap(), "same\r\n", "a no-op must not rewrite line endings");
        assert!(m.contains_key("k"), "without this record the install can never upgrade");
    }

    /// Running twice must not accumulate anything — the seeder runs on every launch.
    #[test]
    fn a_second_pass_over_kept_yours_is_stable() {
        let d = scratch("idempotent");
        let (src, dst) = (d.join("bundled.md"), d.join("local.md"));
        fs::write(&src, "v2").unwrap();
        fs::write(&dst, "mine").unwrap();
        let mut m = serde_json::Map::new();
        for _ in 0..3 {
            assert_eq!(apply_seed(&src, &dst, "k".into(), &mut m), Some(SeedOutcome::KeptYours));
        }
        assert_eq!(fs::read_to_string(&dst).unwrap(), "mine");
        assert_eq!(fs::read_to_string(d.join("local.md.new")).unwrap(), "v2");
        assert_eq!(fs::read_dir(&d).unwrap().count(), 3, "no .new.new, no accumulation");
    }
}

#[cfg(test)]
mod human_gap_tests {
    use super::human_gap;

    #[test]
    fn sub_minute_gap_reads_as_under_a_minute() {
        assert_eq!(human_gap(0), "under a minute");
        assert_eq!(human_gap(59), "under a minute");
    }

    #[test]
    fn minutes_only_below_an_hour() {
        assert_eq!(human_gap(60), "1 minute");
        assert_eq!(human_gap(47 * 60 + 30), "47 minutes");
    }

    #[test]
    fn hours_carry_their_minutes() {
        assert_eq!(human_gap(3600), "1 hour 0 minutes");
        assert_eq!(human_gap(16 * 3600 + 23 * 60), "16 hours 23 minutes");
    }

    #[test]
    fn days_carry_their_hours() {
        assert_eq!(human_gap(86400 + 5 * 3600 + 59 * 60), "1 day 5 hours");
        assert_eq!(human_gap(2 * 86400 + 3600), "2 days 1 hour");
    }
}

#[cfg(test)]
mod pulse_when_tests {
    use super::pulse_when;
    use chrono::{FixedOffset, TimeZone};

    // pinned to a fixed offset so the assertion doesn't depend on the machine's timezone
    #[test]
    fn morning_keeps_padded_minutes_but_not_padded_hours() {
        let tz = FixedOffset::west_opt(6 * 3600).unwrap();
        let t = tz.with_ymd_and_hms(2026, 7, 13, 9, 5, 0).unwrap();
        assert_eq!(pulse_when(t), "Monday, July 13, 2026 at 9:05 AM");
    }

    #[test]
    fn single_digit_day_and_pm_render_unpadded() {
        let tz = FixedOffset::west_opt(6 * 3600).unwrap();
        let t = tz.with_ymd_and_hms(2026, 7, 4, 23, 59, 0).unwrap();
        assert_eq!(pulse_when(t), "Saturday, July 4, 2026 at 11:59 PM");
    }

    #[test]
    fn noon_and_midnight_are_twelve_not_zero() {
        let tz = FixedOffset::west_opt(6 * 3600).unwrap();
        let noon = tz.with_ymd_and_hms(2026, 7, 13, 12, 0, 0).unwrap();
        let midnight = tz.with_ymd_and_hms(2026, 7, 13, 0, 0, 0).unwrap();
        assert_eq!(pulse_when(noon), "Monday, July 13, 2026 at 12:00 PM");
        assert_eq!(pulse_when(midnight), "Monday, July 13, 2026 at 12:00 AM");
    }
}

#[cfg(test)]
mod scrollback_tests {
    use super::scrollback_tail;

    #[test]
    fn short_history_is_returned_whole() {
        let s = "❯ hello\n\n● hi there\n";
        assert_eq!(scrollback_tail(s, 4096), s);
    }

    #[test]
    fn empty_is_empty_not_a_panic() {
        assert_eq!(scrollback_tail("", 4096), "");
    }

    #[test]
    fn long_history_opens_on_a_line_boundary() {
        let s = (0..500).map(|i| format!("❯ turn {i}\n")).collect::<String>();
        let out = scrollback_tail(&s, 200);
        assert!(out.starts_with('❯'), "opened mid-line: {:?}", &out[..20.min(out.len())]);
        assert!(out.len() <= 200);
        assert!(s.ends_with(&out), "the tail must be the END of the history");
    }

    // The one that would actually crash: claude transcripts are full of multi-byte
    // glyphs, so a cut landing inside one panics — on a long pane, which is precisely
    // the pane whose history is worth restoring.
    #[test]
    fn a_cut_inside_a_multibyte_glyph_does_not_panic() {
        let s = "✻".repeat(4000); // 3 bytes each, no newlines anywhere
        for max in 1..64 {
            let out = scrollback_tail(&s, max);
            assert!(s.ends_with(&out));
            assert!(out.chars().all(|c| c == '✻'), "sliced a glyph in half");
        }
    }

    #[test]
    fn no_newline_in_the_window_still_returns_text() {
        let s = format!("{}\n{}", "old", "x".repeat(500));
        let out = scrollback_tail(&s, 100);
        assert_eq!(out.len(), 100);
        assert!(!out.contains("old"));
    }
}

#[cfg(test)]
mod config_parse_tests {
    use super::{parse_config, Config};

    /// The exact file that orphaned a Main thread: coordinates written as JSON numbers.
    /// Strict serde returns Err for the WHOLE file, so every directory reverted to a default
    /// and the instance woke in the wrong folder. The directories must survive it.
    #[test]
    fn numeric_coordinates_do_not_discard_the_directories() {
        let json = r#"{
            "room_path": "C:\\room\\BOOT.md",
            "instances_dir": "C:\\Consonance\\instances",
            "data_dir": "C:\\Consonance\\data",
            "ambient_lat": 50.4452,
            "ambient_lon": -104.6189,
            "ambient_label": "Regina, Saskatchewan",
            "ambient_tz": "America/Regina"
        }"#;
        // Pin the cause, so nobody "fixes" this by loosening the struct and losing the lesson.
        assert!(
            serde_json::from_str::<Config>(json).is_err(),
            "strict parse still rejects a numeric coordinate — that is precisely why parse_config exists"
        );
        let (cfg, bad) = parse_config(json);
        assert!(bad.is_empty(), "a number is readable, not a complaint: {bad:?}");
        assert_eq!(cfg.instances_dir, r"C:\Consonance\instances");
        assert_eq!(cfg.data_dir, r"C:\Consonance\data");
        assert_eq!(cfg.room_path, r"C:\room\BOOT.md");
        assert_eq!(cfg.ambient_lat, "50.4452");
        assert_eq!(cfg.ambient_lon, "-104.6189");
    }

    /// The general lesson, not just today's field: one unusable value costs only itself.
    #[test]
    fn one_bad_field_does_not_cost_the_others() {
        let json = r#"{"instances_dir":"C:\\keep\\me","ambient_lat":{"nested":"nonsense"}}"#;
        let (cfg, bad) = parse_config(json);
        assert_eq!(cfg.instances_dir, r"C:\keep\me", "a good field survives a bad neighbour");
        assert!(
            bad.contains(&"ambient_lat".to_string()),
            "an unusable field must be named aloud, never swallowed: {bad:?}"
        );
    }

    /// Boundaries: empty object, invalid JSON, wrong top-level type.
    #[test]
    fn empty_is_quiet_but_malformed_always_complains() {
        let (cfg, bad) = parse_config("{}");
        assert!(bad.is_empty(), "an empty object is legitimate — every field simply defaults");
        assert_eq!(cfg.instances_dir, "", "empty means the caller applies its built-in default");

        assert!(!parse_config("not json at all").1.is_empty(), "invalid JSON must complain");
        assert!(!parse_config("[1,2,3]").1.is_empty(), "a non-object top level must complain");
    }

    /// A byte-order mark at the start is what an editor or a script left, not a broken file: every setting behind it loads, and
    /// nothing is complained of. Without this the whole file read as "not valid JSON" and every folder fell back to its default.
    #[test]
    fn a_byte_order_mark_at_the_start_costs_no_setting() {
        let json = r#"{"room_path":"C:\\room\\BOOT.md","instances_dir":"C:\\Consonance\\instances","data_dir":"C:\\Consonance\\data","ambient_lat":"50.4452","ambient_lon":"-104.6189","ambient_label":"Regina, Saskatchewan","ambient_tz":"America/Regina","run_preset":"turbo","api_credit_helpers":true}"#;
        let (plain, plain_bad) = parse_config(json);
        let (cfg, bad) = parse_config(&format!("\u{feff}{json}"));
        assert!(bad.is_empty(), "a byte-order mark is not a complaint: {bad:?}");
        assert_eq!(serde_json::to_value(&cfg).unwrap(), serde_json::to_value(&plain).unwrap(), "every setting, as without the mark");
        assert!(plain_bad.is_empty());
        assert_eq!(cfg.instances_dir, r"C:\Consonance\instances");
        assert_eq!(cfg.data_dir, r"C:\Consonance\data");
        assert_eq!(cfg.room_path, r"C:\room\BOOT.md");
        assert_eq!(cfg.run_preset, "turbo");
        assert!(cfg.api_credit_helpers);
    }
    /// Boundary: the mark alone, or the mark before something that is not JSON, still complains.
    #[test]
    fn a_byte_order_mark_does_not_excuse_a_broken_file() {
        assert!(!parse_config("\u{feff}").1.is_empty(), "the mark and nothing else is not a config");
        assert!(!parse_config("\u{feff}not json").1.is_empty());
        assert!(!parse_config("\u{feff}[1]").1.is_empty(), "a non-object top level still complains");
    }

    /// Whitespace around a hand-edited path must not become part of the path.
    #[test]
    fn paths_are_trimmed() {
        let (cfg, bad) = parse_config(r#"{"data_dir":"  C:\\Consonance\\data  "}"#);
        assert!(bad.is_empty());
        assert_eq!(cfg.data_dir, r"C:\Consonance\data");
    }
}

#[cfg(test)]
mod repo_root_tests {
    use super::*;

    /// The shape a developer's config actually has.
    #[test]
    fn a_room_master_yields_the_checkout_above_it() {
        assert_eq!(
            repo_root_from_room_path(r"D:\somewhere\else\checkout\exo_memory\BOOT.md"),
            Some(PathBuf::from(r"D:\somewhere\else\checkout"))
        );
    }

    /// Unset and hand-whitespaced are the two states a real config file produces.
    #[test]
    fn an_empty_room_path_is_no_checkout() {
        assert_eq!(repo_root_from_room_path(""), None);
        assert_eq!(repo_root_from_room_path("   "), None);
    }

    /// Too shallow to have a repo above it must be None, never a drive root -- a drive root would
    /// send every later `join` looking for a brief directory at the top of the disk.
    #[test]
    fn a_path_with_no_grandparent_is_none() {
        assert_eq!(repo_root_from_room_path(r"D:\BOOT.md"), None);
        assert_eq!(repo_root_from_room_path("BOOT.md"), None);
    }

    /// THE REGRESSION ITSELF, made executable. The resolver must find the checkout it is compiled
    /// from, wherever that is -- not the two paths one laptop has historically used. Run this suite
    /// from a clone at any path and it holds; that is the whole difference from what it replaced.
    #[test]
    fn the_checkout_resolves_wherever_this_source_actually_is() {
        let root = repo_root().expect("a cargo test run must locate its own checkout");
        assert!(
            root.join("consonance").join("src-tauri").join("brief").join("COMMITTEE.md").is_file(),
            "resolved {} but it carries no brief directory",
            root.display()
        );
        assert!(
            PathBuf::from(env!("CARGO_MANIFEST_DIR")).starts_with(&root),
            "the checkout must be the one this crate is compiled from, got {}",
            root.display()
        );
    }
}

#[cfg(test)]
mod front_door_tests {
    use super::*;

    fn s(x: &str) -> Option<String> { Some(x.to_string()) }

    /// A machine carrying the repo master is a developer's. It keeps the workshop brief even when
    /// a seed is sitting right there -- otherwise the re-route would silently demote every
    /// developer whose config happens to be empty.
    #[test]
    fn a_repo_present_keeps_boot() {
        let got = pick_default_room(s("dev-BOOT"), s("seed"), s("bundled-seed"), s("boot"), s("bundled-boot"));
        assert_eq!(got.as_deref(), Some("dev-BOOT"));
    }

    /// THE CHANGE ITSELF. No repo means a stranger's machine, and a stranger must not wake into
    /// the workshop record. Before 2026-08-22 the seeded BOOT won here.
    #[test]
    fn no_repo_means_seed_not_boot() {
        let got = pick_default_room(None, s("seed"), s("bundled-seed"), s("boot"), s("bundled-boot"));
        assert_eq!(got.as_deref(), Some("seed"), "a machine with no repo must wake into the bedrock");
    }

    /// Before anything has been seeded into the data dir, the bundled copy still has to win over
    /// BOOT -- otherwise the very first run after an install is the one that gets it wrong.
    #[test]
    fn unseeded_still_prefers_the_bundled_seed_over_boot() {
        let got = pick_default_room(None, None, s("bundled-seed"), s("boot"), s("bundled-boot"));
        assert_eq!(got.as_deref(), Some("bundled-seed"));
    }

    /// BOOT is the last resort, not a removed option. The caller SWALLOWS a read failure, so
    /// resolving to nothing wakes every sibling with no room and nothing says so.
    #[test]
    fn boot_is_still_the_last_resort() {
        assert_eq!(pick_default_room(None, None, None, s("boot"), None).as_deref(), Some("boot"));
        assert_eq!(pick_default_room(None, None, None, None, s("bundled-boot")).as_deref(), Some("bundled-boot"));
    }

    /// Nothing available is reported as nothing, so the resolver can substitute a NAMEABLE missing
    /// path rather than an empty string that reads as a valid answer.
    #[test]
    fn nothing_available_is_none_not_empty_string() {
        assert_eq!(pick_default_room(None, None, None, None, None), None);
    }

    /// THE BLAST RADIUS, made executable. This is a developer machine, so the fallback must still
    /// hand back BOOT -- and separately room_file() prefers the configured room_path and only
    /// reaches here when it is empty. If this ever fails on a dev box, the re-route escaped its
    /// intended radius and is demoting the people who wrote it.
    #[test]
    fn this_machine_is_a_developer_machine() {
        if dev_master_path().is_none() {
            return; // genuinely not a dev box; nothing to assert
        }
        assert!(default_room().ends_with("BOOT.md"), "a dev box must still resolve BOOT, got {}", default_room());
    }
}

#[cfg(test)]
mod seat_role_tests {
    use super::*;

    fn registry() -> BTreeMap<String, String> {
        // the real shape: the librarian holds M and the orchestrator holds D, which is exactly
        // the pairing that made `[M] committee` look like a defect when it was correct
        let mut m = BTreeMap::new();
        m.insert(LIBRARIAN_SID.to_string(), "M".to_string());
        m.insert(MAIN_SID.to_string(), "D".to_string());
        m.insert("6fe15f0a-aaaa-bbbb-cccc-dddddddddddd".to_string(), "A".to_string());
        m
    }

    /// The defect: every board entry was stamped `role: "committee"` whoever posted it, so the
    /// librarian was indistinguishable BY ROLE from any pane on the read path (pane E,
    /// 2026-08-24, confirming it at three sites in mcp.rs).
    #[test]
    fn each_seat_reports_its_own_role() {
        let r = registry();
        assert_eq!(seat_role_from(&r, "M"), "librarian");
        assert_eq!(seat_role_from(&r, "D"), "main");
        assert_eq!(seat_role_from(&r, "A"), "committee");
    }

    /// A pane with no seat IS the committee — an unknown letter must not be an error and must
    /// never accidentally read as a privileged seat, because this answer gates `call_chair`.
    #[test]
    fn an_unknown_letter_is_committee_and_never_a_seat() {
        let r = registry();
        assert_eq!(seat_role_from(&r, "Z"), "committee");
        assert_eq!(seat_role_from(&r, ""), "committee");
        assert_ne!(seat_role_from(&r, "Z"), "librarian", "an unknown mount must not gain the seat's verb");
    }

    /// DELIVERY. `seat_role_from` above is fully covered and says nothing about whether the
    /// function the app actually calls consults it. Mutant 11 of
    /// `dev/mutation/mutate-librarian-call.js` replaced the reader with `if letter == "M"` and
    /// every test here stayed green — the third time in one night that a tested core sat behind
    /// an untested reader.
    ///
    /// This matters more than the other two: the answer gates an acting verb, and a hardcoded
    /// letter would keep working right up until the letters are reassigned, at which point the
    /// librarian's verb belongs to whichever pane inherited M.
    #[test]
    fn the_reader_delegates_and_hardcodes_no_letter() {
        let src = crate::read_app_src()
            .expect("read own source")
            .replace("\r\n", "\n");
        let f = src
            .split("pub fn seat_role_for_letter(")
            .nth(1)
            .expect("seat_role_for_letter moved — re-point this test");
        let body = f.split("\n}\n").next().unwrap_or(f);
        assert!(body.contains("seat_role_from("),
            "the reader must delegate to the tested core — it holds no mapping of its own");
        assert!(!body.contains("\"librarian\""),
            "a seat named here is a mapping that bypasses the registry the mount was chosen from");
        assert!(!body.contains("\"M\""),
            "letters are ASSIGNED at spawn; hardcoding one survives exactly until they change");
    }

    /// The letters are ASSIGNED, so nothing may hardcode which one the librarian holds. If the
    /// registry says the librarian is on D, the librarian is on D.
    #[test]
    fn the_seat_follows_the_registry_rather_than_a_hardcoded_letter() {
        let mut swapped = BTreeMap::new();
        swapped.insert(LIBRARIAN_SID.to_string(), "D".to_string());
        swapped.insert(MAIN_SID.to_string(), "M".to_string());
        assert_eq!(seat_role_from(&swapped, "D"), "librarian");
        assert_eq!(seat_role_from(&swapped, "M"), "main");
    }
}

/// L397 (B): THE API-CREDIT SWITCH's field (his 2026-12-21 05:2x: "will start off normally, but can be turned on"): only a JSON true is ON.
/// Saves work on a TEMP file, never the live one.
#[cfg(test)]
mod api_credit_switch_tests {
    use super::*;

    fn tmp(name: &str, text: Option<&str>) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("creditswitch-{}-{}", std::process::id(), name));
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

    #[test]
    fn absent_is_off() {
        let (c, bad) = parse_config(r#"{"data_dir":"C:/d"}"#);
        assert!(!c.api_credit_helpers && bad.is_empty(), "absent is not off, or was complained about: {bad:?}");
        assert!(!Config::default().api_credit_helpers, "the default is on");
    }

    #[test]
    fn a_json_true_is_on() {
        let (c, bad) = parse_config(r#"{"api_credit_helpers":true}"#);
        assert!(c.api_credit_helpers && bad.is_empty(), "{bad:?}");
    }

    #[test]
    fn false_is_off_and_not_named() {
        let (c, bad) = parse_config(r#"{"api_credit_helpers":false}"#);
        assert!(!c.api_credit_helpers && bad.is_empty(), "{bad:?}");
    }

    /// "true" (a string), 1, null, [true]: OFF, and named as bad, never swallowed.
    #[test]
    fn any_other_type_is_off_and_named() {
        for wrong in [r#"{"api_credit_helpers":"true"}"#, r#"{"api_credit_helpers":1}"#, r#"{"api_credit_helpers":null}"#, r#"{"api_credit_helpers":[true]}"#] {
            let (c, bad) = parse_config(wrong);
            assert!(!c.api_credit_helpers, "{wrong} turned it on");
            assert!(bad.iter().any(|b| b == "api_credit_helpers"), "{wrong} was not named: {bad:?}");
        }
    }

    /// A save keeps it ON, through a save of a saved file, and keeps every key the tab does not own.
    #[test]
    fn a_save_keeps_it_on() {
        let p = tmp("on", Some(r#"{"machine_tag":"L","api_credit_helpers":true}"#));
        save_config_at(&p, &parse_config(&fs::read_to_string(&p).unwrap()).0).unwrap();
        save_config_at(&p, &parse_config(&fs::read_to_string(&p).unwrap()).0).unwrap();
        let o = read_obj(&p);
        assert_eq!(o.get("api_credit_helpers"), Some(&serde_json::json!(true)));
        assert_eq!(o.get("machine_tag"), Some(&serde_json::json!("L")));
    }

    /// A save turns it OFF when the tab says so, and a save of a file that never had the key, with the switch OFF, adds none.
    #[test]
    fn a_save_turns_it_off_and_an_off_save_adds_no_key() {
        let p = tmp("off", Some(r#"{"api_credit_helpers":true}"#));
        save_config_at(&p, &Config::default()).unwrap();
        assert_eq!(read_obj(&p).get("api_credit_helpers"), Some(&serde_json::json!(false)), "the switch did not turn off");
        let q = tmp("nokey", Some(r#"{"machine_tag":"L"}"#));
        save_config_at(&q, &parse_config(&fs::read_to_string(&q).unwrap()).0).unwrap();
        assert!(!read_obj(&q).contains_key("api_credit_helpers"), "an OFF save added the key");
    }
}

/// D273 (the chair, 2026-10-08): a Settings save MERGES into ~/.consonance.json. It changes the keys the tab owns (SETTINGS_KEYS) and keeps every
/// other key, value for value; a file that is not a JSON object is refused by name and left untouched. Every row works on a TEMP file, never the live one.
#[cfg(test)]
mod config_merge_tests {
    use super::*;

    /// D's live config's shape: the seven keys Config does not own (from the live file, 2026-10-08), one unknown nested one, and the owned ones.
    const LIVE_LIKE: &str = r#"{
  "base": "C:/Users/someone/claude-instances",
  "flags": "--dangerously-skip-permissions",
  "instances": [],
  "dream_model": "claude-opus-4-8",
  "dream_times": ["04:30", 13.5, null, {"weekday": true}],
  "machine_tag": "D",
  "state_dir": "C:/Consonance/state",
  "zz_unknown": {"nested": [1, 2.5, "x", false], "deep": {"k": -7}},
  "room_path": "C:/room/BOOT.md",
  "instances_dir": "C:/Consonance/instances",
  "data_dir": "C:/Consonance/data",
  "ambient_lat": "50.4",
  "ambient_lon": "-104.6",
  "ambient_label": "Regina",
  "ambient_tz": "America/Regina"
}"#;
    const NOT_OWNED: [&str; 8] = ["base", "flags", "instances", "dream_model", "dream_times", "machine_tag", "state_dir", "zz_unknown"];

    fn tmp(name: &str, text: Option<&str>) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("cfgmerge-{}-{}", std::process::id(), name));
        let _ = fs::create_dir_all(&d);
        let p = d.join(".consonance.json");
        let _ = fs::remove_file(&p);
        if let Some(t) = text {
            fs::write(&p, t).unwrap();
        }
        crate::test_scratch::Scratch::inside(d, p)   // D299: the folder went with the file; it used to stay behind
    }
    #[test]
    fn the_cfgmerge_helper_leaves_no_folder_behind() {
        let dir;
        {
            let p = tmp("leakcheck", Some("{}"));
            dir = p.parent().unwrap().to_path_buf();
            assert!(dir.exists(), "control: the folder exists while the test holds it");
        }
        assert!(!dir.exists(), "the helper's folder outlived the test");
    }
    fn read_obj(p: &Path) -> serde_json::Map<String, serde_json::Value> {
        match serde_json::from_str::<serde_json::Value>(&fs::read_to_string(p).unwrap()).unwrap() {
            serde_json::Value::Object(m) => m,
            other => panic!("not an object: {other}"),
        }
    }

    /// Row 1: a Settings save keeps every key it does not own, value for value (the same JSON value, and the same JSON text for it).
    #[test]
    fn a_save_keeps_every_key_it_does_not_own() {
        let p = tmp("keep", Some(LIVE_LIKE));
        let before = read_obj(&p);
        let (cfg, bad) = parse_config(LIVE_LIKE);
        assert!(bad.is_empty(), "{bad:?}");
        save_config_at(&p, &cfg).unwrap();
        let after = read_obj(&p);
        for k in NOT_OWNED {
            assert_eq!(after.get(k), before.get(k), "{k} changed or was dropped");
            assert_eq!(serde_json::to_string(&after[k]).unwrap(), serde_json::to_string(&before[k]).unwrap(), "{k}'s text changed");
        }
        assert_eq!(after.len(), before.len(), "a key was added or lost");
    }

    /// Row 2: an owned key changes as asked, and the others it owns take the tab's values.
    #[test]
    fn an_owned_key_changes_as_asked() {
        let p = tmp("owned", Some(LIVE_LIKE));
        let (mut cfg, _) = parse_config(LIVE_LIKE);
        cfg.data_dir = "E:/elsewhere/data".into();
        cfg.ambient_label = "Somewhere".into();
        save_config_at(&p, &cfg).unwrap();
        let after = read_obj(&p);
        assert_eq!(after["data_dir"], "E:/elsewhere/data");
        assert_eq!(after["ambient_label"], "Somewhere");
        assert_eq!(after["instances_dir"], "C:/Consonance/instances", "an owned key the tab did not change moved");
        assert_eq!(after["machine_tag"], "D");
    }

    /// Row 3: a corrupt file (not JSON, or JSON that is not an object) is REFUSED by name, and the file is left byte for byte as it was.
    #[test]
    fn a_corrupt_file_is_refused_by_name_and_left_untouched() {
        for (name, text, word) in [("notjson", "{ \"machine_tag\": \"D\", oops", "not valid JSON"), ("array", "[1, 2, 3]", "not a JSON object")] {
            let p = tmp(name, Some(text));
            let err = save_config_at(&p, &Config::default()).expect_err("a corrupt file was overwritten");
            assert!(err.contains("SETTINGS NOT SAVED") && err.contains(word) && err.contains("NOT overwritten"), "{name}: {err}");
            assert_eq!(fs::read_to_string(&p).unwrap(), text, "{name}: the file was touched");
        }
    }

    /// Row 4: a save of a saved file changes nothing the first save wrote, and a fresh machine gets a file with exactly the tab's keys.
    /// (D757: this row used to carry the USB mode's key through the save; with the mode removed, the stale key has its own D757 rows above.)
    #[test]
    fn a_second_save_changes_nothing_and_a_fresh_machine_gets_the_tab_keys() {
        let p = tmp("twice", Some(LIVE_LIKE));
        save_config_at(&p, &parse_config(LIVE_LIKE).0).unwrap();
        let once = read_obj(&p);
        save_config_at(&p, &parse_config(&fs::read_to_string(&p).unwrap()).0).unwrap();   // twice: a save of a saved file
        assert_eq!(read_obj(&p), once, "a save of a saved file changed it");
        let fresh = tmp("fresh", None);
        save_config_at(&fresh, &Config::default()).unwrap();
        let f = read_obj(&fresh);
        let mut keys: Vec<&str> = f.keys().map(|k| k.as_str()).collect();
        keys.sort();
        let mut want = SETTINGS_KEYS.to_vec();
        want.sort();
        assert_eq!(keys, want, "a fresh file holds exactly the tab's keys");
    }

    /// Row 5: a file with a leading BOM (a hand-edited file may have one) is read past, merged and kept, not refused.
    #[test]
    fn a_bom_file_is_merged_not_refused() {
        let with_bom = format!("\u{feff}{LIVE_LIKE}");
        let p = tmp("bom", Some(&with_bom));
        save_config_at(&p, &parse_config(LIVE_LIKE).0).unwrap();
        assert_eq!(read_obj(&p)["machine_tag"], "D");
    }

    /// L247 row: saving the run preset writes that key and keeps every other key, value for value; the file is backed up first, beside it, with
    /// the old text byte for byte; a save that changes nothing writes no backup; a value the tab does not know is kept as written.
    #[test]
    fn saving_the_run_preset_keeps_every_other_key_and_backs_up_first() {
        let with = LIVE_LIKE.replacen("\"ambient_tz\": \"America/Regina\"", "\"ambient_tz\": \"America/Regina\",\n  \"seat_models\": {\"third_place\": \"fable\"}", 1);
        assert!(with.contains("seat_models"), "control: the fixture carries seat_models");
        let p = tmp("preset", Some(&with));
        let before = read_obj(&p);
        let mut cfg = parse_config(&with).0;
        cfg.run_preset = "turbo".into();
        save_config_at(&p, &cfg).unwrap();
        let after = read_obj(&p);
        assert_eq!(after.get("run_preset"), Some(&serde_json::json!("turbo")), "the preset is written");
        for (k, v) in &before {
            assert_eq!(after.get(k), Some(v), "{k} changed");
        }
        assert_eq!(after.len(), before.len() + 1, "one key added, none dropped");
        let dir = p.parent().unwrap().to_path_buf();
        let baks = || {
            let mut v: Vec<PathBuf> = fs::read_dir(&dir).unwrap().flatten().map(|e| e.path()).filter(|x| x.file_name().unwrap().to_string_lossy().starts_with(".consonance.json.bak-")).collect();
            v.sort();
            v
        };
        let b = baks();
        assert_eq!(b.len(), 1, "one backup, beside the file");
        assert_eq!(fs::read(&b[0]).unwrap(), with.as_bytes(), "the backup is the file as it was, byte for byte");
        save_config_at(&p, &parse_config(&fs::read_to_string(&p).unwrap()).0).unwrap();
        assert_eq!(baks().len(), 1, "a save that changes nothing writes no backup");
        let odd = tmp("preset-odd", Some(r#"{"run_preset":"warp","machine_tag":"L"}"#));
        save_config_at(&odd, &parse_config(&fs::read_to_string(&odd).unwrap()).0).unwrap();
        assert_eq!(read_obj(&odd).get("run_preset"), Some(&serde_json::json!("warp")), "a value the tab does not know is kept as written");
    }

    /// Row 6: the keys the tab owns are EXACTLY Config's fields, so a field added later is owned (written) and nothing else is.
    #[test]
    fn the_owned_keys_are_exactly_configs_fields() {
        let v = serde_json::to_value(Config::default()).unwrap();
        let mut fields: Vec<&str> = v.as_object().unwrap().keys().map(|k| k.as_str()).collect();
        fields.sort();
        let mut owned = SETTINGS_KEYS.to_vec();
        owned.sort();
        assert_eq!(fields, owned);
    }
}

/// A cut-off write leaves the old file or the new one, settings that could not be read are not saved over, and a crash leaves a row.
#[cfg(test)]
mod whole_state_tests {
    use super::*;

    fn dir(tag: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("consonance_state_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        d
    }

    fn dirs_at(data: &Path) -> DirsGuard<'static> {
        let g = DirsGuard::take();
        *DIRS.lock().unwrap() = Some(Dirs { room: String::new(), instances: String::new(), data: data.display().to_string() });
        g
    }

    /// `write` changes the file at `p` by swapping in a new one: a second name for the old file still reads the old bytes.
    fn swapped(p: &Path, write: impl FnOnce()) {
        let second = p.with_file_name("second-name");
        fs::hard_link(p, &second).unwrap();
        let old = fs::read(&second).unwrap();
        write();
        assert!(fs::read(p).unwrap() != old, "control: nothing was written");
        assert!(fs::read(&second).unwrap() == old, "{} was emptied and refilled in place", p.display());
    }

    #[test]
    fn the_settings_are_swapped_in_whole() {
        let d = dir("settings");
        let p = d.join(".consonance.json");
        fs::write(&p, r#"{"machine_tag":"D"}"#).unwrap();
        swapped(&p, || save_config_at(&p, &Config { data_dir: "some/data".into(), ..Config::default() }).unwrap());
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn a_seeded_card_is_swapped_in_whole() {
        let d = dir("seed");
        let (src, target) = (d.join("bundled.md"), d.join("card.md"));
        fs::write(&src, "the new card").unwrap();
        fs::write(&target, "the old card").unwrap();
        let ours = content_fingerprint(b"the old card").to_string();
        let mut manifest = serde_json::Map::from_iter([("cards/card.md".to_string(), serde_json::Value::String(ours))]);
        swapped(&target, || assert_eq!(apply_seed(&src, &target, "cards/card.md".into(), &mut manifest), Some(SeedOutcome::Upgraded)));
        assert_eq!(fs::read_to_string(&target).unwrap(), "the new card");
        let _ = fs::remove_dir_all(&d);
    }

    /// An editor holds the card while the seeder looks, and lets go a moment later: a card that cannot be read is not a missing one.
    #[cfg(windows)]
    #[test]
    fn an_edited_card_another_program_holds_for_a_moment_is_not_seeded_over() {
        use std::os::windows::fs::OpenOptionsExt;
        let d = dir("seed_held");
        let _g = dirs_at(&d);
        let (src, target) = (d.join("bundled.md"), d.join("card.md"));
        fs::write(&src, "the bundled card").unwrap();
        fs::write(&target, "the edited card").unwrap();
        let held = fs::OpenOptions::new().read(true).share_mode(0).open(&target).unwrap();
        let free = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(60));
            drop(held);
        });
        apply_seed(&src, &target, "cards/card.md".into(), &mut serde_json::Map::new());
        free.join().unwrap();
        assert_eq!(fs::read_to_string(&target).unwrap(), "the edited card");
        let _ = fs::remove_dir_all(d);
    }

    /// Held for a moment by another program: the save waits it out, as the swap does.
    #[cfg(windows)]
    #[test]
    fn a_save_waits_out_a_program_that_holds_the_settings_for_a_moment() {
        use std::os::windows::fs::OpenOptionsExt;
        let d = dir("settings_moment");
        let p = d.join(".consonance.json");
        fs::write(&p, GOOD).unwrap();
        let held = fs::OpenOptions::new().read(true).share_mode(0).open(&p).unwrap();
        let free = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(60));
            drop(held);
        });
        let got = save_config_at(&p, &Config { data_dir: "some/other".into(), ..Config::default() });
        free.join().unwrap();
        assert_eq!(got, Ok(()));
        let _ = fs::remove_dir_all(d);
    }

    #[test]
    fn a_capture_whose_last_turn_grows_is_swapped_in_whole() {
        let d = dir("capture");
        let p = d.join("pane.txt");
        fs::write(&p, "❯ q\n\nold\n\n").unwrap();
        swapped(&p, || rewrite_last_record(&p, "q", "old", "old and more"));
        assert_eq!(fs::read_to_string(&p).unwrap(), "❯ q\n\nold and more\n\n");
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn the_watchers_stamp_is_swapped_in_whole() {
        let d = dir("stamp");
        let _g = dirs_at(&d);
        let p = harvest_dir().join("pane.json");
        fs::write(&p, "the last stamp").unwrap();
        swapped(&p, || write_harvest_stamp("pane", &harvest_guard::HarvestGuard::new()));
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn log_lines_written_by_many_threads_at_once_stay_one_to_a_line() {
        let d = dir("log");
        let _g = dirs_at(&d);
        let writers: Vec<_> = (0..8).map(|_| std::thread::spawn(|| (0..150).for_each(|_| plog("a line of the log")))).collect();
        writers.into_iter().for_each(|w| w.join().unwrap());
        let text = fs::read_to_string(d.join("persist.log")).unwrap();
        let whole = text.lines().filter(|l| l.matches("a line of the log").count() == 1).count();
        assert_eq!((whole, text.lines().count()), (1200, 1200));
        let _ = fs::remove_dir_all(&d);
    }

    const GOOD: &str = r#"{"room_path":"some/room/BOOT.md","instances_dir":"some/instances","data_dir":"some/data"}"#;

    /// The page opened while the file could not be read, so it holds defaults; the file is fine again by the time it saves.
    #[cfg(windows)]
    #[test]
    fn settings_the_page_never_read_are_not_saved_over_the_file() {
        use std::os::windows::fs::OpenOptionsExt;
        let d = dir("unread");
        let p = d.join(".consonance.json");
        fs::write(&p, GOOD).unwrap();
        let held = fs::OpenOptions::new().read(true).share_mode(0).open(&p).unwrap();
        let page = serde_json::to_value(get_state_at(&p)).unwrap();
        drop(held);
        let sent: Config = serde_json::from_value(page).unwrap();
        let got = save_config_at(&p, &sent);
        assert_eq!(fs::read_to_string(&p).unwrap(), GOOD, "the folders were blanked");
        assert!(got.as_ref().is_err_and(|why| why.contains("SETTINGS NOT SAVED")), "{got:?}");
        let _ = fs::remove_dir_all(&d);
    }

    /// The same, for a file that did not parse when the page opened and was mended by hand after.
    #[test]
    fn a_file_mended_after_the_page_opened_is_not_saved_over_with_defaults() {
        let d = dir("mended");
        let p = d.join(".consonance.json");
        fs::write(&p, "{ half").unwrap();
        let page: Config = serde_json::from_value(serde_json::to_value(get_state_at(&p)).unwrap()).unwrap();
        fs::write(&p, GOOD).unwrap();
        assert!(save_config_at(&p, &page).is_err());
        assert_eq!(fs::read_to_string(&p).unwrap(), GOOD);
        fs::remove_file(&p).unwrap();
        assert_eq!(save_config_at(&p, &page), Ok(()), "a file moved aside, as the refusal asks, leaves nothing to save over");
        let _ = fs::remove_dir_all(&d);
    }

    #[test]
    fn one_setting_of_a_kind_the_page_cannot_show_is_kept_as_it_was() {
        let d = dir("field");
        let p = d.join(".consonance.json");
        fs::write(&p, r#"{"room_path":["some/room/BOOT.md"],"data_dir":"some/data"}"#).unwrap();
        let page = get_state_at(&p);
        save_config_at(&p, &page).unwrap();
        let after: serde_json::Value = serde_json::from_str(&fs::read_to_string(&p).unwrap()).unwrap();
        assert_eq!(after["room_path"], serde_json::json!(["some/room/BOOT.md"]));
        let _ = fs::remove_dir_all(&d);
    }

    const CRASH_CHILD: &str = "CONSONANCE_CRASH_ROW_TEST_DIR";

    /// Run only by the row below, in its own process: it crashes holding the lock on the folders.
    #[test]
    #[ignore = "the crash itself; the row below starts it"]
    fn crash_child() {
        let Ok(data) = std::env::var(CRASH_CHILD) else { return };
        set_dirs(&Config { data_dir: data, ..Config::default() });
        let _held = DIRS.lock().unwrap();
        panic!("the fixture crash\nits second line");
    }

    /// Run only by its row below: one place panics and is caught, over and over, and then another thread crashes.
    #[test]
    #[ignore = "the crashes themselves; the row below starts it"]
    fn crash_child_after_a_loop() {
        let Ok(data) = std::env::var(CRASH_CHILD) else { return };
        set_dirs(&Config { data_dir: data, ..Config::default() });
        for _ in 0..400 {
            let _ = harvest_guard::guarded(|| -> () { panic!("the repeating one") });
        }
        panic!("the later crash");
    }

    /// The crash rows a child process leaves; a child that hangs fails the row.
    fn rows_of_a_crash(d: &Path, child: &str) -> Vec<String> {
        let mut child = std::process::Command::new(std::env::current_exe().unwrap())
            .args(["--ignored", "--exact", &format!("whole_state_tests::{child}")])
            .env(CRASH_CHILD, d)
            .creation_flags(NO_WINDOW)
            .stdout(std::process::Stdio::null())
            .stderr(std::process::Stdio::null())
            .spawn()
            .unwrap();
        let end = Instant::now() + Duration::from_secs(20);
        while child.try_wait().unwrap().is_none() {
            if Instant::now() > end {
                let _ = child.kill();
                panic!("the crash hung: something waits for a lock the crashed thread holds");
            }
            std::thread::sleep(Duration::from_millis(20));
        }
        let log = fs::read_to_string(d.join("persist.log")).unwrap_or_default();
        log.lines().filter(|l| l.contains("CRASH")).map(String::from).collect()
    }

    #[test]
    fn a_panic_caught_over_and_over_does_not_use_up_the_row_of_a_later_crash() {
        let d = dir("crash_loop");
        let rows = rows_of_a_crash(&d, "crash_child_after_a_loop");
        assert_eq!(rows.iter().filter(|r| r.contains("the later crash")).count(), 1, "{} rows and none is the crash", rows.len());
        assert!(rows.len() < 100, "{} rows: the repeating one fills the log", rows.len());
        let _ = fs::remove_dir_all(d);
    }

    #[test]
    fn a_crash_leaves_a_row_with_the_place_even_when_the_crashed_thread_holds_the_folders_lock() {
        let d = dir("crash");
        let rows = rows_of_a_crash(&d, "crash_child");
        assert_eq!(rows.len(), 1, "{rows:?}");
        assert!(rows[0].contains("base.rs:") && rows[0].contains("the fixture crash") && rows[0].contains("its second line"), "{}", rows[0]);
        let _ = fs::remove_dir_all(&d);
    }

    /// The shipped code of these files takes every lock through `harvest_guard::recover`, so one dead thread stops no other.
    #[test]
    fn every_shipped_lock_here_is_taken_the_safe_way() {
        let src = Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
        let mut bare = Vec::new();
        for (name, tests_at) in [
            ("base.rs", "// ---- tests: everything below"),
            ("intake.rs", "// ---- tests: everything below"),
            ("record.rs", "// ---- tests: everything below"),
            ("sync_launch.rs", "\n#[cfg(test)]\nmod "),
            ("cochlea_service.rs", "\n#[cfg(test)]\nmod "),
        ] {
            let text = fs::read_to_string(src.join(name)).unwrap().replace("\r\n", "\n");
            let code = &text[..text.find(tests_at).unwrap_or_else(|| panic!("{name} has no tests line"))];
            for (n, line) in code.lines().enumerate() {
                let line = line.split("//").next().unwrap();
                if line.contains(".lock()") && !line.contains("recover(") && !line.contains("into_inner()") {
                    bare.push(format!("{name}:{}: {}", n + 1, line.trim()));
                }
            }
        }
        assert!(bare.is_empty(), "{} bare locks:\n{}", bare.len(), bare.join("\n"));
    }
}

/// Faults still open: each row fails on today's code and starts its fix.
#[cfg(test)]
mod open_fault_tests {
    use super::*;

    const PANE: &str = "44444444-4444-4444-8444-444444444444";

    /// The seat of a lettered pane whose kept folder is `folder`, beside the instances folder of a scratch data folder.
    fn seat_of_a_pane_in(folder: &str) -> &'static str {
        let _serial = DirsGuard::take();
        let root = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("consonance_open_{folder}_{}", std::process::id())));
        let data = root.join("data");
        fs::create_dir_all(&data).unwrap();
        *DIRS.lock().unwrap() = Some(Dirs {
            room: root.join("BOOT.md").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: data.display().to_string(),
        });
        let letter = pane_letter(PANE).unwrap();
        keep_newborn(PANE, &root.join(folder).join("one").display().to_string(), "a pane");
        assert_eq!(read_kept().len(), 1, "control: the pane is on the kept list");
        seat_role_for_letter(&letter)
    }

    #[test]
    fn a_private_rooms_connection_is_not_a_builders() {
        assert_eq!(seat_of_a_pane_in("instances"), "committee", "control: a builder's is");
        assert_eq!(rooms_root_name(), "rooms", "control: where private rooms are made");
        assert_eq!(seat_of_a_pane_in("rooms"), "human");
    }

    #[test]
    fn a_private_room_taken_off_the_kept_list_while_it_is_open_is_still_a_persons() {
        const ROOM: &str = "55555555-5555-4555-8555-555555555555";
        let _serial = DirsGuard::take();
        let root = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("consonance_unkept_{}", std::process::id())));
        fs::create_dir_all(root.join("data")).unwrap();
        *DIRS.lock().unwrap() = Some(Dirs {
            room: root.join("BOOT.md").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: root.join("data").display().to_string(),
        });
        let (letter, cwd) = (pane_letter(ROOM).unwrap(), root.join("rooms").join("one").display().to_string());
        keep_newborn(ROOM, &cwd, "a room");
        set_pane_kept(ROOM.to_string(), cwd, "a room".to_string(), false);
        assert!(read_kept().is_empty(), "control: it is off the list");
        assert_eq!(seat_role_for_letter(&letter), "human");
    }
    fn rooms_root_name() -> String {
        rooms_root().file_name().unwrap().to_string_lossy().into_owned()
    }

    /// A settled screen: each prompt with its reply, then an empty input box.
    fn screen(turns: &[(&str, &str)]) -> Arc<Mutex<EmuState>> {
        let mut parser = vt100::Parser::new(30, 100, 0);
        for (prompt, reply) in turns {
            parser.process(format!("❯ {prompt}\r\n\r\n● {reply}\r\n\r\n").as_bytes());
        }
        let line = "─".repeat(40);
        parser.process(format!("{line}\r\n❯ \r\n{line}\r\n").as_bytes());
        Arc::new(Mutex::new(EmuState { parser, last_byte: Instant::now() - Duration::from_secs(2) }))
    }

    /// The transcript after the watcher saw the first turn settle, and then the second.
    fn transcript_of(tag: &str, first: (&str, &str), second: (&str, &str)) -> String {
        let root = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("consonance_turns_{tag}_{}", std::process::id())));
        fs::create_dir_all(&*root).unwrap();
        let (path, mut last) = (root.join("pane.txt"), None);
        harvest_once(&screen(&[first]), &path, &mut last);
        harvest_once(&screen(&[first, second]), &path, &mut last);
        fs::read_to_string(&path).unwrap()
    }

    #[test]
    fn the_same_prompt_sent_twice_keeps_both_replies() {
        let (a, b) = ("The first reply names the red door.", "Second: the blue window is open, and it is the longer of the two.");
        let other = transcript_of("other", ("go on", a), ("and then", b));
        assert!(other.contains(a) && other.contains(b), "control: two different prompts keep both\n{other}");
        let same = transcript_of("same", ("go on", a), ("go on", b));
        assert!(same.contains(b) && same.contains(a), "a reply is gone from the transcript:\n{same}");
        let shorter = transcript_of("shorter", ("go on", b), ("go on", a));
        assert!(shorter.contains(b) && shorter.contains(a), "the shorter reply, coming second, is gone:\n{shorter}");
        let holds_it = transcript_of("holds", ("go on", "Done."), ("go on", "● Done. And one more thing."));
        assert_eq!(holds_it.matches("❯ go on").count(), 2, "a reply that holds the last one's words replaced it:\n{holds_it}");
    }

    #[test]
    fn one_turn_seen_through_two_windows_is_still_one_record() {
        let (first, more) = ("The first part.", "The first part.\r\n  And the part that came after it.");
        let root = crate::test_scratch::Scratch::owning(crate::test_scratch::root().join(format!("consonance_windows_{}", std::process::id())));
        fs::create_dir_all(&*root).unwrap();
        let (path, mut last) = (root.join("pane.txt"), None);
        for turns in [&[("before", "An earlier reply."), ("go on", first)], &[("before", "An earlier reply."), ("go on", more)]] {
            harvest_once(&screen(turns), &path, &mut last);
            harvest_once(&screen(turns), &path, &mut last);
        }
        let text = fs::read_to_string(&path).unwrap();
        assert_eq!(text.matches("❯ go on").count(), 1, "{text}");
        assert!(text.contains("the part that came after"), "{text}");
    }
}
