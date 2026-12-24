// seats.rs: starting, resuming, reopening and ending a claude process.
//
// Part of the crate root. main.rs pulls this file in with `include!`, so everything here is in main.rs's own namespace and under
// main.rs's `use` lines, exactly as when it was written there. The code is first, in the order it stood in main.rs; its tests
// are below the tests line near the end, and new tests go there. A reader of the app's source as text reads this file too, and
// joins every file's code ahead of every file's tests (`read_app_src` in main.rs, tools/app-src.js).

// Resolve the claude CLI binary path: prefer the per-user install, fall back to PATH.
// Used by every place we shell out to claude (pty spawn, scribe, sibling intake, etc.).
fn claude_bin() -> String {
    let p = format!("{}\\.local\\bin\\claude.exe", home());
    if Path::new(&p).exists() { p } else { "claude".into() }
}

// ---- embedded interactive claude panes (Stage 2: multi-pane workspace) ----
struct PtySession {
    input: PaneInput,
    master: Box<dyn MasterPty + Send>,
    killer: Box<dyn portable_pty::ChildKiller + Send + Sync>,
    /// P-LEAVE §2.7 D-1: the seat's process, kept so the close can WAIT on it. The killer's return value is not
    /// evidence of anything (portable-pty 0.8.1 `win/mod.rs:71-78` returns Err on a SUCCESSFUL TerminateProcess).
    pid: Option<u32>,
    /// The image that pid ran at spawn, so a reused pid is not mistaken for the seat.
    image: Option<String>,
    /// Did this session resume the pane's conversation? A start that asked to and was refused comes up fresh.
    resumed: bool,
    /// §2.9 B2-1: this session still counts as a spawn in flight until `insert_pane` has put it in Panes.
    flight: Option<sync_launch::Flight>,
}
struct Panes(Mutex<HashMap<String, PtySession>>);

/// One pane's terminal, for whoever writes into it. A message holds it from its paste to its Enter, so no key lands between them; it
/// is this pane's alone, so nothing else waits on that.
type SharedWriter = Arc<Mutex<Box<dyn Write + Send>>>;

/// One pane's way in: its terminal, and the line of keys waiting to go into it. The typing command puts keys in the line and returns
/// at once, whatever the terminal is doing (a message being pasted, a child that has stopped reading). One thread writes them, in the
/// order they were typed. It ends with the session, which holds the only sender.
struct PaneInput {
    writer: SharedWriter,
    keys: std::sync::mpsc::Sender<(String, Instant)>,
}

/// An Enter that waited in the line keeps its distance from the keys before it, up to this. The page sends a paste and, after a pause,
/// its Enter; written together, the Enter is eaten.
const ENTER_KEEPS_BACK: Duration = Duration::from_millis(100);

impl PaneInput {
    fn new(writer: Box<dyn Write + Send>) -> PaneInput {
        let writer: SharedWriter = Arc::new(Mutex::new(writer));
        let (keys, line) = std::sync::mpsc::channel::<(String, Instant)>();
        let terminal = writer.clone();
        std::thread::spawn(move || {
            let mut before: Option<(Instant, Instant)> = None; // the keys before these: when typed, when written
            for (data, typed) in line {
                if let (true, Some((was_typed, was_written))) = (data == "\r", before) {
                    let back = typed.saturating_duration_since(was_typed).min(ENTER_KEEPS_BACK);
                    std::thread::sleep(back.saturating_sub(was_written.elapsed()));
                }
                {
                    let mut w = harvest_guard::recover(terminal.lock());
                    let _ = w.write_all(data.as_bytes());
                    let _ = w.flush();
                }
                before = Some((typed, Instant::now()));
            }
        });
        PaneInput { writer, keys }
    }
    fn type_keys(&self, data: String) {
        let _ = self.keys.send((data, Instant::now()));
    }
}

/// This pane's terminal. The pane list is held only to find it, never while anything is written.
fn pane_writer(panes: &Panes, pane: &str) -> Result<SharedWriter, String> {
    harvest_guard::recover(panes.0.lock()).get(pane).map(|s| s.input.writer.clone()).ok_or_else(|| "pane not found".to_string())
}

/// §2.9 B2-1: the ONE way a spawned session reaches Panes. The flight is taken out, the session inserted, the lock
/// released, and only then the flight dropped — so a close waiting for the in-flight count to reach zero drains a map
/// that already holds this seat.
fn insert_pane(panes: &Panes, id: String, mut session: PtySession) {
    let flight = session.flight.take();
    let mut map = harvest_guard::recover(panes.0.lock());
    // P-LEAVE-2 (b) 2: a live session already under this id (pty_reopen does not check) is killed, not dropped unkilled.
    sync_launch::kill_replaced(map.insert(id, session), &mut |old: &mut PtySession| {
        let _ = old.killer.kill();
    });
    drop(map);
    drop(flight);
}

// layer 2: a headless vt100 emulator per pane, fed the same PTY bytes as the terminal. A watcher
// thread renders it and harvests settled turns. Held in a map so pty_resize can keep the emulator's
// dimensions matched to the real PTY (a size mismatch would misrender the extraction).
// THE SIZE A PANE IS BORN AT, AND NOTHING ELSE (L044, 2026-09-08). `pty_resize` moves the PTY and
// the emulator together within a second of a pane docking — measured live at 43x~200 on three
// panes — so these describe the first moment of a pane's life and no moment after it. Use them to
// CONSTRUCT a parser; never as a window to READ one. Every read path takes `screen.size()`, and the
// two that did not cost a 240 s hold on every full-height pane and a silent 120-column truncation
// of the capture the room restores from.
const EMU_ROWS: u16 = 34; // must match the openpty size below so claude's cursor moves render right
const EMU_COLS: u16 = 120;
struct EmuState {
    parser: vt100::Parser,
    last_byte: Instant,
}
struct PaneEmus(Mutex<HashMap<String, Arc<Mutex<EmuState>>>>);

// spawn claude in a fresh ConPTY: stream output, and detect exit by WAITING on the child
// process (the PTY master often doesn't EOF on conhost). resume=true reattaches a session.
/// The verbs a fresh pane may use without asking. Every one of these READS: none writes a file,
/// edits a file, or executes a command. Adding anything to this list that can write or run is the
/// mistake this constant exists to make visible — `every_tool_a_fresh_pane_may_use_is_read_only`
/// fails if it happens.
const FRESH_READONLY_TOOLS: &str = "Read,Glob,Grep,WebSearch,WebFetch,TodoWrite";

/// P-SUGGESTION-OFF (D076): Claude Code's PROMPT SUGGESTIONS off, in every seat this app spawns.
///
/// The grey text the keeper found stalling the loop — *"the greyed out text prediction! If it spawns in the bar, it
/// stops the loop"* (2026-09-07 05:09, quoted in `typed_only`'s doc) — is this feature: the startup `Try "..."` example
/// and the after-response guess at the next prompt. Both are drawn in the composer, the gate reads an idle composer
/// holding one as text, and the delivery holds. B found the switch at source and proved it live
/// (`handback/p-suggestion-switch-B_2026-09-19.md` §2): with this variable `false` a throwaway session drew no dim
/// text and its idle composer read EMPTY; unset, the same script ended holding a suggestion. The environment variable,
/// not the `promptSuggestionEnabled` setting, because it takes precedence over every settings file and reaches only
/// processes Consonance spawns — nothing the keeper starts from a terminal.
///
/// IT REACHES MAIN, and the keeper chose that knowing it: asked what is being turned off, "okay lets do it"
/// (2026-09-19 02:2x, `librarian/2026-09-16.md` 02:25). Main is a spawned pane like any other.
fn suppress_prompt_suggestions(cmd: &mut CommandBuilder) {
    cmd.env("CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION", "false");
}

// ── C1, Lap W, pane B, 2026-11-13: A MODEL NAMED PER SEAT, SHIPPED EMPTY ─────────────────────────────────────────────
// RULED (exo_memory/loop/plan_room_stretch_2026-11-13.md:111-113): "the mechanism is built (a model named per seat in
// Consonance's config), and it ships EMPTY, which keeps today's behaviour. Which seat runs which model week by week stays his
// to set." The cause it answers (cold_wake_cost.md:153-200): a resume keeps the model its transcript last used, so a seat he
// wants on another model wakes on the old one and pays a second full write when it is switched (2,049,358 written by three
// switches on the morning of 2026-11-13).
//
// The key: "seat_models" in ~/.consonance.json, an object from a seat to a model, e.g. {"librarian": "fable", "B": "opus"}.
// A seat is named by "main", "librarian" or "third_place", by its letter, or by its session id. Absent, empty, unreadable,
// or naming nothing for this seat: no --model, today's behaviour exactly. Named, it OUTRANKS a /model typed into that seat,
// past every restart: that is what naming it means. NOT a Settings-tab key (SETTINGS_KEYS), so a Settings save keeps it as
// written. A value that is not a plain model name is refused and logged, never put on a command line.
/// The name the config gives this seat, trimmed and unvalidated, or None.
fn seat_model_named(raw: &str, pane_id: &str, letter: Option<&str>) -> Option<String> {
    let v: serde_json::Value = serde_json::from_str(raw.trim_start_matches('\u{feff}')).ok()?;
    let map = v.get("seat_models")?.as_object()?;
    let fixed = match pane_id {
        MAIN_SID => Some("main"),
        LIBRARIAN_SID => Some("librarian"),
        THIRD_PLACE_SID => Some("third_place"),
        HARMONIA_SID => Some(HARMONIA_SEAT),
        _ => None,
    };
    [Some(pane_id), fixed, letter]
        .into_iter()
        .flatten()
        .find_map(|k| map.get(k).and_then(|m| m.as_str()).map(str::trim).filter(|m| !m.is_empty()).map(str::to_string))
}

/// A plain model name: what `--model` takes, and nothing a command line could read as another argument.
fn plain_model_name(m: &str) -> bool {
    !m.is_empty() && m.len() <= 64 && !m.starts_with('-') && m.chars().all(|c| c.is_ascii_alphanumeric() || "-._[]".contains(c))
}

/// The model for this seat from the config's text, or None (today's behaviour). Pure: a refusal is logged by `seat_launch` (L247; it was `seat_model`).
fn seat_model_from(raw: &str, pane_id: &str, letter: Option<&str>) -> Option<String> {
    seat_model_named(raw, pane_id, letter).filter(|m| plain_model_name(m))
}

// ── L247, pane A, 2026-11-26: THE RUN PRESET ────────────────────────────────────────────────────────────────────────────
// His words (2026-11-26 02:50, exo_memory/briefs/lighthouse_the_room.md): "setup a preset for how consonance can run, there is our
// setup now which is normal, then in the settings is a turbo preset, which makes all opus panes xhigh reasoning, and the orch and lib
// fable high reasoning". And: "I dont want to overtune our workflow too far" — so ONE key and ONE table, nothing per seat to tune.
//
// The key: "run_preset" in ~/.consonance.json, a Settings-tab key (SETTINGS_KEYS). Missing, empty or "normal": today's spawn exactly
// (seat_models as written, no --effort). "turbo": a seat TURBO_SEATS names takes the table's model and effort; a seat it does not name
// runs as normal. Any other value is REFUSED in plog and the seat runs as normal: never a guess at what was meant. Read at every spawn
// and resume, so a change reaches a seat when it next starts, never a running one.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum RunPreset {
    Normal,
    Turbo,
}

/// THE TURBO TABLE, the one place the preset's seats are named: (role, model, effort). BY ROLE, NEVER BY LETTER (the chair, 2026-11-26 08:58Z:
/// he adds panes, O and P on L, and letters are assigned at spawn): "main", "librarian" and "third_place" are the fixed seats, known by their
/// session ids; "builder" is every committee pane, a managed seat in a `sibling-` folder (is_managed_cwd && is_builder_dir_name, the rule the
/// builder's no-prompt and floor settings use). A model of None keeps the seat's own seat_models entry (the Third Place: fable on his machines).
const TURBO_SEATS: &[(&str, Option<&str>, &str)] = &[
    ("main", Some("opus"), "xhigh"),   // his words, 2026-11-26 03:00: Fable for the orchestrator was too expensive
    ("librarian", Some("fable"), "high"),
    ("third_place", None, "high"),
    ("builder", Some("opus"), "xhigh"),
];

/// The preset the config's text names. Ok(Normal) for no file, text that is not JSON (get_state complains about that), no key, "" or
/// "normal"; Ok(Turbo) for "turbo"; Err(what is written there, as JSON) for anything else, which the caller refuses.
fn run_preset_from(raw: Option<&str>) -> Result<RunPreset, String> {
    let Some(raw) = raw else { return Ok(RunPreset::Normal) };
    let Ok(v) = serde_json::from_str::<serde_json::Value>(raw.trim_start_matches('\u{feff}')) else { return Ok(RunPreset::Normal) };
    match v.get("run_preset") {
        None => Ok(RunPreset::Normal),
        Some(serde_json::Value::String(s)) if s.is_empty() || s == "normal" => Ok(RunPreset::Normal),
        Some(serde_json::Value::String(s)) if s == "turbo" => Ok(RunPreset::Turbo),
        Some(other) => Err(one_line(&other.to_string(), 80)),
    }
}

/// The plog line for a refused preset value.
fn run_preset_refusal(pane_id: &str, value: &str) -> String {
    format!("RUN PRESET REFUSED pane={pane_id}: run_preset is {value}, which is neither \"normal\" nor \"turbo\"; this seat runs as normal (today's spawn)")
}

/// What a spawn adds for the model and the effort.
#[derive(Debug, Clone, PartialEq, Eq)]
struct SeatLaunch {
    preset: RunPreset,
    refused: Option<String>,
    model: Option<String>,
    effort: Option<&'static str>,
    from_table: bool,
}

/// The seat's launch from the config's text, its session id and its letter. Pure. Normal is seat_model_from exactly, as before L247.
fn seat_launch_from(raw: Option<&str>, pane_id: &str, letter: Option<&str>, builder: bool) -> SeatLaunch {
    let (preset, refused) = match run_preset_from(raw) {
        Ok(p) => (p, None),
        Err(v) => (RunPreset::Normal, Some(v)),
    };
    let own = || raw.and_then(|r| seat_model_from(r, pane_id, letter));
    if preset == RunPreset::Turbo {
        let role = match pane_id {
            MAIN_SID => Some("main"),
            LIBRARIAN_SID => Some("librarian"),
            THIRD_PLACE_SID => Some("third_place"),
            _ if builder => Some("builder"),
            _ => None,
        };
        if let Some(&(_, model, effort)) = role.and_then(|r| TURBO_SEATS.iter().find(|row| row.0 == r)) {
            return SeatLaunch { preset, refused, model: model.map(str::to_string).or_else(own), effort: Some(effort), from_table: true };
        }
    }
    SeatLaunch { preset, refused, model: own(), effort: None, from_table: false }
}

/// The arguments a launch adds, in the order spawn_claude_pane adds them.
#[cfg(test)]
fn seat_launch_args(l: &SeatLaunch) -> Vec<String> {
    let mut a = Vec::new();
    if let Some(m) = &l.model {
        a.extend(["--model".to_string(), m.clone()]);
    }
    if let Some(e) = l.effort {
        a.extend(["--effort".to_string(), e.to_string()]);
    }
    a
}

/// The launch for this seat, read from the live config, with its plog lines: a refused preset, a refused model name (as seat_model said
/// before L247), and one RUN PRESET line per spawn naming the model and effort it starts on.
fn seat_launch(pane_id: &str, builder: bool) -> SeatLaunch {
    let raw = fs::read_to_string(config_path()).ok();
    // shipped empty: the letter registry is read only when the config names seat models or a preset
    let letter = match raw.as_deref() {
        Some(r) if r.contains("seat_models") || r.contains("run_preset") => read_letters().get(pane_id).cloned(),
        _ => None,
    };
    let l = seat_launch_from(raw.as_deref(), pane_id, letter.as_deref(), builder);
    if let Some(v) = &l.refused {
        plog(&run_preset_refusal(pane_id, v));
    }
    if l.model.is_none() {
        if let Some(named) = raw.as_deref().and_then(|r| seat_model_named(r, pane_id, letter.as_deref())) {
            if !plain_model_name(&named) {
                plog(&format!("SEAT MODEL REFUSED pane={pane_id}: seat_models names {:?}, which is not a plain model name; no --model", one_line(&named, 80)));
            }
        }
    }
    plog(&format!(
        "RUN PRESET pane={pane_id} {}: model {}, effort {}{}",
        if l.preset == RunPreset::Turbo { "turbo" } else { "normal" },
        l.model.as_deref().unwrap_or("(claude's own)"),
        l.effort.unwrap_or("(claude's own)"),
        if l.from_table { " (the turbo table)" } else { "" }
    ));
    l
}

/// L363 part B (`exo_memory/third_place/plan_sealed_scratch_2026-12-13.md` §3 B): ONE CARGO BUILD FOLDER PER PANE, NOT PER LAP.
/// Every lap folder that built Rust carried its own `target` (33.8 GB of 126 GB idle scratch was build output, plan §1); with
/// `CARGO_TARGET_DIR=<scratch root>\.build\<letter>` on the pane, a pane's builds reuse one folder however many laps it runs.
///
/// THE SCRATCH ROOT is read the way `consonance/tools/scratch.js` `scratchRoot()` reads it: `CONSONANCE_SCRATCH`, else
/// `scratch_dir` in ~/.consonance.json (a key the Settings tab does not own, so it is read raw, as `machine_identity` reads
/// `machine_tag`). With neither there is NO build folder: scratch.js falls back to the temp dir, and a build folder in %TEMP% is
/// the scatter this replaces. PURE (env and file text in, path out), so the rule is testable without the disk.
fn scratch_root_from(env: Option<String>, config_text: Option<&str>) -> Option<PathBuf> {
    if let Some(e) = env.map(|e| e.trim().to_string()).filter(|e| !e.is_empty()) {
        return Some(PathBuf::from(e));
    }
    let v: serde_json::Value = serde_json::from_str(config_text?.trim_start_matches('\u{feff}')).ok()?;
    v.get("scratch_dir").and_then(|x| x.as_str()).map(str::trim).filter(|s| !s.is_empty()).map(PathBuf::from)
}

fn scratch_root() -> Option<PathBuf> {
    let text = fs::read_to_string(PathBuf::from(home()).join(".consonance.json")).ok();
    scratch_root_from(std::env::var("CONSONANCE_SCRATCH").ok(), text.as_deref())
}

/// `<root>\.build\<letter>` for a lettered seat, else None. A letter is what `pane_letter` hands out: one of A-Z, alone or followed
/// by a generation number (A2 .. Z99). Anything else (Main and the librarian have none, "#" when letters ran out, a value someone
/// edited into letters.json) gets no folder, so no text from a file can become a path segment. PURE.
fn pane_build_dir(root: Option<&Path>, letter: Option<&str>) -> Option<PathBuf> {
    let l = letter?;
    let mut cs = l.chars();
    let first_ok = cs.next().map_or(false, |c| c.is_ascii_uppercase());
    let rest: String = cs.collect();
    let rest_ok = rest.is_empty() || (rest.len() <= 2 && rest.chars().all(|c| c.is_ascii_digit()) && !rest.starts_with('0'));
    if !first_ok || !rest_ok {
        return None;
    }
    Some(root?.join(".build").join(l))
}

/// L363 part B: SHARED TOOLS ONCE. `<root>\.tools\node_modules`, passed to every seat as NODE_PATH, so a lap that needs the room's
/// shared node tools (on 12-13 three laps each held the same 58 MB set: puppeteer-core, three and the rest) resolves them from one folder
/// instead of installing its own. Node reads NODE_PATH only after the normal node_modules walk fails, so a folder's own copy still wins;
/// ESM `import` does not read it at all. Filling it is one `npm install --prefix <root>\.tools <packages>`, not done here. PURE.
fn shared_tools_dir(root: Option<&Path>) -> Option<PathBuf> {
    Some(root?.join(".tools").join("node_modules"))
}

/// The first message a seat is given when it starts fresh, so it has read into its room, and its first reply is on the screen, before
/// anyone writes to it. The label says the app wrote it (`cut_at_handback::DELIVERY_LABELS`), so it is never read as the person's.
const START_LINE: &str = "[start, from the app — not the keeper] look into the room";

/// Which spawn carries START_LINE: a fresh start of Main, the librarian, Harmonia, the Third Place or a briefed builder. A resumed seat
/// still holds its conversation. A fresh-type pane is unbriefed by design, a person's room is theirs to open, and a body or a plain
/// terminal has no room written into it: none of them gets one. PURE.
fn start_line_for(resume: bool, pane_id: &str, managed_builder: bool) -> Option<&'static str> {
    let seat = [MAIN_SID, LIBRARIAN_SID, HARMONIA_SID, THIRD_PLACE_SID].contains(&pane_id) || managed_builder;
    (seat && !resume).then_some(START_LINE)
}

fn spawn_claude_pane(app: AppHandle, pane_id: String, cwd: String, resume: bool, skip_perms: bool) -> Result<PtySession, String> {
    // D758: the launch verdict no longer withholds the seats (its READ-ONLY and stick-hold refusal went with the launch
    // sync), so nothing refuses a seat before the close's flight below.
    // P-LEAVE: once the close has begun, no seat wakes. The Leave ends every seat and then exits; a seat spawned after
    // that — a reopen, a chair verb — would outlive the close (D758: it once wrote under the export, F1).
    //
    // §2.9 B2-1: and a seat ALREADY in here when the close begins must not escape the drain. So this is a FLIGHT: the
    // in-flight count is raised before the phase is read. The session carries the flight until `insert_pane` has put
    // it in Panes; every early return below drops it, which is the decrement.
    let Some(flight) = sync_launch::enter_flight(&SPAWNS_IN_FLIGHT, &LEAVE_PHASE, LEAVE_IDLE) else {
        plog(&format!("SEAT WITHHELD pane={pane_id} — Consonance is closing"));
        return Err("Consonance is closing — no seat wakes now".into());
    };
    let pair = native_pty_system()
        .openpty(PtySize { rows: EMU_ROWS, cols: EMU_COLS, pixel_width: 0, pixel_height: 0 })
        .map_err(|e| e.to_string())?;
    let mut cmd = CommandBuilder::new(claude_bin());
    cmd.cwd(&cwd);
    if resume {
        cmd.args(["--resume", &pane_id]);
    } else {
        cmd.args(["--session-id", &pane_id]); // names the transcript for the tap
    }
    // Here, before every option that takes a list (--allowedTools, --mcp-config): one of those would take a prompt after it as its own.
    if let Some(line) = start_line_for(resume, &pane_id, is_managed_cwd(&cwd) && is_builder_dir_name(&cwd)) {
        cmd.arg(line);
        plog(&format!("START LINE pane={pane_id}: a fresh start, so the seat is told to look into the room"));
    }
    // C1 (Lap W): the model named for this seat, on a fresh start and on a resume alike. None is today's behaviour.
    // L247: and, under the turbo preset, the model and effort its table names (seat_launch; normal is exactly the line above's rule).
    let launch = seat_launch(&pane_id, is_managed_cwd(&cwd) && is_builder_dir_name(&cwd));
    if let Some(model) = launch.model.clone() {
        cmd.args(["--model", &model]);
        let from = if launch.from_table { "the turbo table".to_string() } else { format!("seat_models in {}", config_path().display()) };
        plog(&format!("SEAT MODEL pane={pane_id} --model {model} ({from})"));
    }
    if let Some(effort) = launch.effort {
        cmd.args(["--effort", effort]);
    }
    // panes the chair drives/oversees skip the permission prompts (the chair is the gate).
    // autonomous bodies do NOT get this — their prompts are the only thing keeping a body's
    // tool use inside its sandbox (the gate only governs cross-pane injection, not local bash).
    // L216: a builder pane is denied, never held, by a prompt nobody sees (no_prompt_for, above is_fresh_cwd's neighbours).
    // L225 B1 (Q2 half B): a builder's launch leaves out the Artifact tool and most of the skills listing (floor_launch_for).
    // L225, pane A's read: Claude Code applies only the LAST `--settings`, so both rules' keys ride ONE file (launch_settings).
    let raw_config = fs::read_to_string(config_path()).ok();
    let no_prompt = no_prompt_for(skip_perms, is_managed_cwd(&cwd), is_builder_dir_name(&cwd), raw_config.as_deref());
    let floor = floor_launch_for(is_managed_cwd(&cwd), is_builder_dir_name(&cwd), raw_config.as_deref());
    // D737 (C): the librarian, the chair and Harmonia name their own seat's file at this same site (housed_launch_settings).
    if let Some((name, text)) = launch_settings(no_prompt, floor).or_else(|| housed_launch_settings(&pane_id, raw_config.as_deref())) {
        match launch_settings_file(name, text) {
            Ok(p) => {
                cmd.args(["--settings", &p]);
                if no_prompt {
                    plog(&format!("NO PROMPT pane={pane_id}: --settings {p} (denyInsteadOfPrompting; \"builder_no_prompt\": false in the config turns it off)"));
                }
                if floor {
                    plog(&format!("BUILDER FLOOR pane={pane_id}: --settings {p} (skillListingBudgetFraction 0.001, unused skills and subagents hidden; \"builder_floor\": false in the config puts it back)"));
                }
                if !no_prompt && !floor {
                    plog(&format!("SEAT FLOOR pane={pane_id}: --settings {p} (unused skills hidden; \"builder_floor\": false in the config puts it back)"));
                }
            }
            Err(e) => plog(&format!("NO PROMPT / BUILDER FLOOR pane={pane_id}: the settings file {name} was not written ({e}); this pane prompts and lists skills as before")),
        }
    }
    // The floor's other half needs no file, so it stands even when the settings file could not be written.
    if floor {
        cmd.args(["--disallowedTools", FLOOR_DISALLOWED]);
        plog(&format!("BUILDER FLOOR pane={pane_id}: --disallowedTools {FLOOR_DISALLOWED} (\"builder_floor\": false in the config puts it back)"));
    }
    if skip_perms {
        cmd.arg("--dangerously-skip-permissions");
    } else if is_fresh_cwd(&cwd) {
        // A fresh pane asks permission for everything, which is what makes it vanilla — and on a
        // six-pane research fan-out it turns the chair into a dialog box. Measured 2026-08-10:
        // three fresh instances doing web research, and every WebSearch, WebFetch and Read cost a
        // click. The keeper's words were "like playing a whack a mole mini game."
        //
        // So the READ-ONLY verbs are pre-allowed and nothing else is. The line is drawn where it
        // actually falls: THERE IS NO SAFE BASH SUBSET. `Bash(node *)` reads as scoped and is not
        // — `node -e '...'` is arbitrary code execution — so any Bash allowance is full machine
        // access, and a fresh pane's cwd is not a jail. Bash, Write and Edit still prompt, which
        // is the prompt that was ever worth answering.
        //
        // Deliberately NOT applied to rooms (their whole safety design is scoped permissions) or
        // to sandbox bodies (their prompts keep side-effects inside the worktree). Only fresh.
        cmd.args(["--allowedTools", FRESH_READONLY_TOOLS]);
    }
    // Join the MCP control plane (loopback) if it is up, THROUGH THIS PANE'S OWN MOUNT.
    //
    // Identity has to travel in the connection, not in the payload. Before 2026-07-28 every
    // pane was launched with one shared config and identified itself with an optional
    // self-reported tag, so the board could neither attribute a post nor address one. The app
    // has always known which pane it is spawning; it simply never told the control plane.
    //
    // Single letters only: pane_letter falls back to multi-character labels once A-Z is
    // exhausted, and the router mounts A-Z. Anything else takes the shared config and posts as
    // `unattributed`, which is the honest outcome rather than a wrong attribution.
    //
    // Fresh panes get NO mount at all: the MCP server's instructions describe the committee, the
    // board, and the chair — a fresh mind that reads them isn't fresh anymore. Gated here rather
    // than at the call sites so a fresh pane stays unmounted on every path, resume included.
    // AND THE THIRD PLACE GETS NO MOUNT EITHER, which is the whole of its Leg 1 safety. A seat
    // with no channel cannot steer, cannot echo and cannot be misused: its only interlocutor is
    // the human in it. The membrane is what it needs to TALK, not what it needs to be SAFE, so it
    // ships mute and the membrane lands in a later cycle (librarian, L007 sequencing).
    //
    // D476 part 2: THE MEMBRANE LANDS. The Third Place is launched with ITS OWN mount (mcp::THIRD_PLACE_MOUNT), never its letter's:
    // a letter mount is a committee seat with a pane's verbs, and the Third Place's server carries call_librarian alone.
    // L369 (C): Harmonia likewise gets ITS OWN mount (mcp::HARMONIA_MOUNT): with no letter it would fall to the unidentified /mcp,
    // and its call_librarian, the landing's ring, would be refused there.
    if MCP_PORT.load(Ordering::Relaxed) != 0 && !is_fresh_cwd(&cwd) {
        let letter = pane_letter(&pane_id)?;
        let mut chars = letter.chars();
        let cfg = if pane_id == THIRD_PLACE_SID { mcp::config_path_third_place() } else if pane_id == HARMONIA_SID { mcp::config_path_harmonia() } else { match (chars.next(), chars.next()) {
            (Some(c), None) if c.is_ascii_uppercase() => mcp::config_path_for(c),
            _ => mcp::config_path(),
        } };
        if let Some(p) = cfg.to_str() {
            cmd.args(["--mcp-config", p, "--strict-mcp-config"]);
        }
    }
    cmd.env("TERM", "xterm-256color");
    cmd.env("FORCE_COLOR", "1");
    // Panes the app spawns are ALWAYS real top-level sessions, never a subagent's children.
    // If Consonance itself was launched from inside a claude session's env (a terminal, a
    // script), it inherits CLAUDE_CODE_CHILD_SESSION and every pane would silently stop
    // persisting its transcript ("Transcript saving is off", 2026-07-23 — the Main tab's
    // whole night lived only in own-capture). Scrub the marker; assert persistence.
    cmd.env_remove("CLAUDE_CODE_CHILD_SESSION");
    cmd.env("CLAUDE_CODE_FORCE_SESSION_PERSIST", "1");
    // Every seat draws on the terminal's main screen, never the alternate one, on a fresh start and a resume alike: the
    // pane's own scrollback then keeps what was said, and a resume prints the earlier conversation into it once.
    cmd.env("CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN", "1");
    // No grey prompt suggestion in any seat's composer, Main included — the keeper's "If it spawns in the bar, it
    // stops the loop" (2026-09-07), switched off per B's `handback/p-suggestion-switch-B_2026-09-19.md`. See the fn.
    suppress_prompt_suggestions(&mut cmd);
    /* THE READY STAMP'S ADDRESS, passed rather than discovered. The pane's own Stop and
     * UserPromptSubmit hooks write `<ready dir>/<pane id>.json`, and the delivery gate reads it —
     * two sides of one contract, so BOTH sides have to agree on the name without a lookup table.
     *
     * KEYED BY PANE, NOT BY SESSION, and that is a departure from the plan of 2026-09-06 04:56.
     * The hooks know their session id and this binary does not: there is no session→pane map
     * anywhere in it, and building one so a filename could match a sentence is the wrong trade.
     * The session id is written INSIDE the stamp instead, so a later reader can still correlate.
     *
     * A pane that Consonance did not spawn has neither variable and its hooks no-op — a terminal
     * claude session must not be writing readiness stamps about a pane that does not exist. */
    cmd.env("CONSONANCE_PANE", &pane_id);
    cmd.env("CONSONANCE_READY_DIR", ready_dir());
    // D694: a native door's token file. The old one (a dead child's pipe) is removed before the new child starts, and the path is
    // named to it; its SessionStart hook writes its own pipe and token there (`dev/shell/lib/inbox-token.js`). No other seat is
    // given a path, so no other seat writes one. The letter is read, never allocated.
    if let Some(token) = native_door::door_token_path(read_letters().get(&pane_id).map(String::as_str), &data_dir(), &pane_id) {
        let _ = fs::remove_file(&token);
        cmd.env(native_door::TOKEN_ENV, &token);
    }
    // L363 part B: this pane's cargo builds go to <scratch root>\.build\<letter> (see `pane_build_dir`), and every seat's shared node tools
    // resolve from <scratch root>\.tools\node_modules (`shared_tools_dir`). A target folder already set in
    // Consonance's own environment is his and is left as it is. Anything that needs the exe a build made asks `cargo metadata` for
    // target_directory, as launch.ps1 has since 07-28, rather than assuming <checkout>\src-tauri\target.
    let scratch = scratch_root();
    if std::env::var_os("CARGO_TARGET_DIR").is_none() {
        if let Some(dir) = pane_build_dir(scratch.as_deref(), read_letters().get(&pane_id).map(String::as_str)) {
            cmd.env("CARGO_TARGET_DIR", &dir);
            plog(&format!("BUILD DIR pane={pane_id} CARGO_TARGET_DIR={}", dir.display()));
        }
    }
    if std::env::var_os("NODE_PATH").is_none() {
        if let Some(dir) = shared_tools_dir(scratch.as_deref()) {
            cmd.env("NODE_PATH", &dir);
        }
    }
    // ambient location (Settings): passed as env so session hooks see the chair's chosen sky
    // immediately on new spawns. Local env on a local child — never leaves this machine.
    {
        let cfg = get_state();
        let mut set = |k: &str, v: &str| {
            if !v.trim().is_empty() {
                cmd.env(k, v.trim());
            }
        };
        set("AMBIENT_LAT", &cfg.ambient_lat);
        set("AMBIENT_LON", &cfg.ambient_lon);
        set("AMBIENT_LABEL", &cfg.ambient_label);
        set("AMBIENT_TZ", &cfg.ambient_tz);
    }
    let mut child = pair.slave.spawn_command(cmd).map_err(|e| e.to_string())?;
    drop(pair.slave);

    // **P1b: A REFUSED `--resume` IS INVISIBLE TO EVERY OTHER SIGNAL THIS FUNCTION KEEPS.**
    //
    // Measured on 2.1.269 in a pty harness making the same two calls this function makes
    // (`handback/p1b-resume-the-conversation_2026-09-12.md` §4). A `--resume` of a session id with
    // no transcript prints one line — "No conversation found with session ID: <id>" — and the
    // child exits 1 inside the first second. `try_wait` sees it on the first poll, 3/3.
    //
    // The PTY reader does NOT: `alive` stayed TRUE and the reader saw no EOF three seconds after
    // that exit, 3/3, because this process still holds `pair.master` and a Windows ConPTY does
    // not close while a handle is open. `alive` is the ONLY liveness this function keeps — the
    // `Child` is dropped at the end of this body and `PtySession` stores a killer, not a child —
    // so without the check below a refused resume yields a pane the app counts as running, sitting
    // on an error message forever. That is the 2026-07-11 failure, and it is the whole reason
    // `resume_pane` never dared attempt a resume. The Child is alive HERE, so here is the one
    // place it can be asked.
    //
    // Bounded, and only on the resume path: a live session pays this wait once at launch, a
    // refused one is already gone before the first poll.
    if resume {
        let t0 = Instant::now();
        let mut refusal: Option<u32> = None;
        while t0.elapsed() < RESUME_CONFIRM {
            match child.try_wait() {
                Ok(Some(st)) => {
                    refusal = Some(st.exit_code());
                    break;
                }
                Ok(None) => std::thread::sleep(Duration::from_millis(100)),
                // A child we cannot interrogate is not a child we may declare healthy, but it is
                // also not evidence of refusal. Stop asking and let it live: the fallback exists
                // for a REFUSAL, and inventing one here would fresh-spawn over a good session.
                Err(_) => break,
            }
        }
        /* **P1c §2: THE WINDOW REPORTS ITS OWN MARGIN INSTEAD OF BEING PINNED BY A TEST.**
         *
         * A test asserting `RESUME_CONFIRM == 1000` would fix how the window is SPELLED and say
         * nothing about whether it is wide enough — the reasoning that left the survive-control
         * standing rather than killing it with a source-text assertion. So the number nobody has
         * is the one that gets recorded: how long `try_wait` actually took to return the exit.
         * Read the distribution out of `persist.log`, on machines slower than this one.
         *
         * Both paths, because the happy path's cost has never been measured either and it is
         * charged to every resumed pane at every launch. */
        let after = t0.elapsed().as_millis();
        if let Some(exit) = refusal {
            let row = resume_refused_row(&pane_id, exit, after);
            plog(&format!("{row} — falling back to a fresh warm spawn"));
            return Err(row);
        }
        plog(&format!(
            "resume pane={pane_id} confirm held after={after}ms window={}ms",
            RESUME_CONFIRM.as_millis()
        ));
    }

    let killer = child.clone_killer();
    // P-LEAVE §2.7 D-1: the pid, read while the Child is still here — it moves into the wait thread below. This is the
    // one construction of PtySession, so every spawn site (pty_spawn, spawn_sibling, spawn_fresh, new_room, the seats,
    // pty_reopen, …) carries it.
    let pid = child.process_id();
    let image = pid.and_then(proc_info).map(|p| p.name);
    // P-LEAVE-2 (b) 1: the child is running from here on, so a step that fails ends it before the Err returns — never a
    // live claude.exe outside Panes and outside the count the close waits on. The kill's result is not read (D-1).
    let mut reader = sync_launch::or_kill(pair.master.try_clone_reader(), &mut || {
        let _ = child.kill();
    })?;
    let writer = sync_launch::or_kill(pair.master.take_writer(), &mut || {
        let _ = child.kill();
    })?;

    let app_r = app.clone();
    let id_r = pane_id.clone();
    // layer 2: a per-pane headless emulator, fed the same bytes as the terminal, registered so
    // pty_resize can keep its size matched. The watcher thread reads it to harvest settled turns.
    let emu = Arc::new(Mutex::new(EmuState {
        parser: vt100::Parser::new(EMU_ROWS, EMU_COLS, 0),
        last_byte: Instant::now(),
    }));
    if let Some(map) = app.try_state::<PaneEmus>() {
        harvest_guard::recover(map.0.lock()).insert(pane_id.clone(), emu.clone());
    }
    // alive gates the watcher: flipped false when the reader ends, so the watcher stops instead of
    // spinning on a frozen emulator forever (the old tailer's leaked-loop, avoided).
    let alive = Arc::new(AtomicBool::new(true));
    // own-capture: append raw PTY bytes to our durable log. Plain File (NOT BufWriter) so each
    // write reaches the OS immediately and survives an abrupt kill — the whole point vs claude's
    // lazy flush. A per-spawn seam marks the session boundary for the band + extractor.
    let mut cap = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(capture_path(&pane_id))
        .ok();
    if let Some(f) = cap.as_mut() {
        let _ = f.write_all(
            format!("\r\n\x1b[0m{CAPTURE_SEAM} {} ───\r\n", if resume { "resumed" } else { "session start" }).as_bytes(),
        );
    }
    let emu_r = emu.clone();
    let alive_r = alive.clone();
    std::thread::spawn(move || {
        let mut cap = cap;
        let mut buf = [0u8; 8192];
        loop {
            match reader.read(&mut buf) {
                Ok(0) | Err(_) => break,
                Ok(n) => {
                    if let Some(f) = cap.as_mut() { let _ = f.write_all(&buf[..n]); }
                    // ONE MUTEX, ONE POLICY (E, L043). Declining to feed the emulator after a
                    // poisoning freezes the screen PERMANENTLY, which is indistinguishable from
                    // the watcher being dead — so recovering only the watcher would have bought a
                    // green light over the same frozen screen.
                    {
                        let mut e = harvest_guard::recover(emu_r.lock());
                        e.parser.process(&buf[..n]);
                        e.last_byte = Instant::now();
                    }
                    let _ = app_r.emit("pty-output", PtyChunk { pane: id_r.clone(), data: buf[..n].to_vec() });
                }
            }
        }
        alive_r.store(false, Ordering::Relaxed);
    });

    // the watcher: on quiescence (~500ms quiet) + a ready screen, harvest the settled turn and,
    // if it is new, append it to the clean transcript. Dedup is two-level: an exact re-poll of
    // the same settled screen is skipped, and a DIFFERENT window of the same turn (it scrolled
    // between settles, or a resume re-rendered recorded history) is stitched into the existing
    // record in place — never appended, which is what stacked each exchange 8-9 deep on every
    // capture-restore. v1 reads the visible screen only (scrollback 0): turns up to the pane's
    // CURRENT height are captured whole (not EMU_ROWS — that is the birth size only), taller
    // turns keep their tail — the raw .log still holds everything for a full-fidelity render.
    let text_path = capture_text_path(&pane_id);
    let emu_w = emu.clone();
    let alive_w = alive.clone();
    let pane_w = pane_id.clone(); // the liveness stamp needs to say WHICH pane went quiet
    std::thread::spawn(move || {
        // seed from the transcript's tail so a resume's re-rendered history dedups against
        // what's already on disk instead of re-recording it after every restart
        let mut last: Option<(String, String)> = read_last_record(&text_path);
        let mut read_at: Option<(Instant, (u16, u16))> = None; // the screen that was read last, by its last byte and its size
        let mut hg = harvest_guard::HarvestGuard::new();
        while alive_w.load(Ordering::Relaxed) {
            std::thread::sleep(Duration::from_millis(250));
            let now = harvest_guard::now_ms();

            // ATTEMPT, before the work and regardless of its outcome. A stamp that advanced only
            // on a successful write could not tell a dead thread from a quiet pane — which is the
            // bug this stamp exists to detect, rebuilt inside the detector.
            if hg.attempt(now) {
                write_harvest_stamp(&pane_w, &hg);
            }

            match harvest_guard::guarded(|| {
                // A settled screen gives the same turn however often it is read: read once, then not until a byte comes or its
                // size changes. Taken before the reading, so a byte that comes between the two is read at the next poll.
                let (at, settled) = {
                    let e = harvest_guard::recover(emu_w.lock());
                    ((e.last_byte, e.parser.screen().size()), e.last_byte.elapsed() >= Duration::from_millis(500))
                };
                if read_at == Some(at) {
                    return false;
                }
                let recorded = harvest_once(&emu_w, &text_path, &mut last);
                if settled {
                    read_at = Some(at);
                }
                recorded
            }) {
                Ok(recorded) => {
                    hg.note_ok();
                    if recorded {
                        hg.note_record(now);
                    }
                }
                Err(msg) => {
                    // A panic costs ONE TURN, not the pane. The message is kept because the app's
                    // stderr goes to no file, and on 09-02 that is exactly what was missing.
                    //
                    // AND RECOVERY IS BOUNDED. A DETERMINISTIC panic — a screen state that kills
                    // `rows()` every time — would otherwise be a permanent panic loop at the 250ms
                    // poll: a burned core, forever. Three consecutive panics is not transient, so
                    // the parser is rebuilt once; one success clears the count, so scattered
                    // unrelated panics never accumulate into a reset. A reset costs one screen; a
                    // loop costs a core.
                    if hg.note_panic(msg) == harvest_guard::Recovery::Reinitialise {
                        {
                            let mut e = harvest_guard::recover(emu_w.lock());
                            // AT THE SIZE IT HAD, not the size it was born at (L044). Rebuilding at
                            // the constants shrinks a resized pane's grid back to 34x120 — and
                            // `fitPane` only calls `pty_resize` when the fitted dims CHANGE, so
                            // nothing would ever put it back. One panic would clamp that pane's
                            // emulator for the rest of its life while its PTY stayed full height.
                            // Zero panics and zero reinitialisations on the run this was found in,
                            // so this is a latent path, not tonight's cause — said plainly because
                            // an unqualified fix reads as a diagnosis.
                            let (rows, cols) = e.parser.screen().size();
                            e.parser = vt100::Parser::new(rows, cols, 0);
                        }
                        hg.note_reinitialised();
                    }
                    write_harvest_stamp(&pane_w, &hg); // a panic is worth a stamp immediately
                }
            }
        }
        // The reader ended, which is the ordinary reason to stop. Say so: a killed thread cannot.
        hg.note_exit();
        write_harvest_stamp(&pane_w, &hg);
    });

    std::thread::spawn(move || {
        let code = child.wait().ok().map(|st| st.exit_code());
        // A child that ends while its own start is still being finished is judged once that start is over: before then the map does not
        // hold it, and its end would be read as an old child's and never told.
        while start_under_way(&pane_id) {
            std::thread::sleep(Duration::from_millis(50));
        }
        // A REPLACED child's late exit (a lap-close respawn, a ↻, a retire): the pane already belongs to the new session, or is
        // being started again. Its exit must not drop the new session's emulator or dim the live pane (2026-12-14, D).
        if !exit_of_replaced_child(&app, &pane_id, pid) {
            if let Some(map) = app.try_state::<PaneEmus>() {
                harvest_guard::recover(map.0.lock()).remove(&pane_id);
            }
            let _ = app.emit("pty-exit", &pane_id);
        }
        // D143: the one exit watcher there is — this thread — also decides what the exit MEANS (pane_exit.rs).
        on_pane_exit(&app, &pane_id, pid, code);
    });

    Ok(PtySession { input: PaneInput::new(writer), master: pair.master, resumed: resume, killer, pid, image, flight: Some(flight) })
}

#[derive(Clone, Serialize)]
struct PtyChunk {
    pane: String,
    data: Vec<u8>,
}
// Stage 7 (slice 3): sandboxed committee bodies — pane id -> (sandbox_path, is_worktree, parent_repo),
// for cleanup on close. A body's file/bash side-effects land here, never the user's live tree.
struct PaneSandboxes(Mutex<HashMap<String, (String, bool, String)>>);

#[tauri::command]
fn pty_spawn(
    app: AppHandle,
    panes: State<Panes>,
    cost: State<Cost>,
    board: State<Board>,
    cwd: String,
) -> Result<String, String> {
    let pane_id = Uuid::new_v4().to_string();
    let resolved_cwd = if cwd.trim().is_empty() { home() } else { cwd };
    let _claim = claim_start(&pane_id);
    let session = spawn_claude_pane(app.clone(), pane_id.clone(), resolved_cwd.clone(), false, true)?;
    start_tailer(app, pane_id.clone(), resolved_cwd, cost.0.clone(), board.0.clone());
    insert_pane(&panes, pane_id.clone(), session);
    Ok(pane_id)
}

// ---- Stage 5: the leak. A sibling wakes on the master room + the distilled resonance ----
#[derive(Serialize)]
struct SiblingInfo {
    pane: String,
    cwd: String,
    role: String, // "committee" | "human" | "main" — so the UI badge shows what the backend enforces
}

/// The role a kept pane comes back with, decided by WHERE it lives, not by its label (labels are
/// display text anyone can edit): instance dirs hold committee siblings — chair-addressable —
/// while rooms belong to people and must never be injected into. Found 2026-07-27 by the chair's
/// first status read: spawn_sibling/resume_pane never set a role, so every kept sibling defaulted
/// to "human" and the whole injection plane (pull delivery included) silently refused the roster.
fn role_for_kept(cwd: &str, instances: &Path) -> &'static str {
    if Path::new(cwd).starts_with(instances) { "committee" } else { "human" }
}

fn prepare_sibling_dir(pane: &str) -> Result<String, String> {
    let id = Uuid::new_v4().to_string();
    let dir = instances_root().join(format!("sibling-{}", &id[..8]));
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    // the brief a resume writes (`intake_with_map`), so the pane is told where its map is from its first wake
    let cwd = dir.to_str().map(|s| s.to_string()).ok_or("bad sibling path")?;
    let brief = intake_with_map(pane, &cwd);
    if !write_intake(&cwd, &brief) {
        return Err(format!("{}: its CLAUDE.md could not be written", dir.display()));
    }
    Ok(cwd)
}

#[tauri::command]
fn spawn_sibling(app: AppHandle, panes: State<Panes>, cost: State<Cost>, board: State<Board>, roles: State<PaneRoles>) -> Result<SiblingInfo, String> {
    kept_checked()?;   // first: a pane is not born while the list that keeps it cannot be read
    let pane_id = Uuid::new_v4().to_string();
    // claim the letter at birth, not at first render: it is the pane's identity on every
    // surface (pulls, dyad inputs, the digest), so it must exist before anything can ask.
    // L247 (the chair, 09:00Z): and BEFORE the first spawn, which reads it for the seat's model and the run preset's role.
    // O and P were born on L with no SEAT MODEL line, because the letter came 13 lines after the spawn.
    let letter = pane_letter(&pane_id)?;
    let born = Newborn::of(&pane_id);
    let cwd = prepare_sibling_dir(&pane_id)?;
    let session = spawn_claude_pane(app.clone(), pane_id.clone(), cwd.clone(), false, true)?;
    start_tailer(app, pane_id.clone(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, pane_id.clone(), session);
    born.lived();
    // a briefed sibling is committee from birth — addressable by the gate and the chair
    harvest_guard::recover(roles.0.lock()).insert(pane_id.clone(), "committee".to_string());
    // siblings persist by default — born kept, like the Orchestrator. No opt-in pin: persistence is
    // the default, and removing a pane is the explicit act. The chair drops the ones they don't want.
    keep_newborn(&pane_id, &cwd, "✦ brief");
    plog(&format!("born-kept sibling pane={pane_id} letter={letter} cwd={cwd}"));
    Ok(SiblingInfo { pane: pane_id, cwd, role: "committee".to_string() })
}

// ── the second spawn type, from the original design: a genuinely fresh pane ──
// A sibling wakes into the room; a fresh pane wakes into NOTHING — an empty managed dir, the
// user's own global shell, stock permissions, no board mount. A vanilla claude, exactly what a
// stranger's spawn on this machine would be, but still committee: the chair can inject into it
// and the tailer reads it. What makes it fresh is everything this function does NOT do.

fn prepare_fresh_dir() -> Result<String, String> {
    let id = Uuid::new_v4().to_string();
    let dir = instances_root().join(format!("fresh-{}", &id[..8]));
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    // NO CLAUDE.md, deliberately — the absence is the feature. The fresh- name prefix is what
    // keeps it absent for life: warm_resume_brief and the MCP mount both key on it.
    dir.to_str().map(|s| s.to_string()).ok_or_else(|| "bad fresh path".into())
}

#[tauri::command]
fn spawn_fresh(app: AppHandle, panes: State<Panes>, cost: State<Cost>, board: State<Board>, roles: State<PaneRoles>) -> Result<SiblingInfo, String> {
    kept_checked()?;
    let pane_id = Uuid::new_v4().to_string();
    let letter = pane_letter(&pane_id)?;   // L247: before the first spawn, which reads it for the seat's model (spawn_sibling says why)
    let born = Newborn::of(&pane_id);
    let cwd = prepare_fresh_dir()?;
    // skip_perms=false: a legit fresh spawn asks permission like anyone's claude. The chair
    // answers its prompts in the pane — same hands that click approve everywhere else.
    let session = spawn_claude_pane(app.clone(), pane_id.clone(), cwd.clone(), false, false)?;
    start_tailer(app, pane_id.clone(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, pane_id.clone(), session);
    born.lived();
    // committee, like siblings: addressable by the gate and the chair. What it lacks is the room
    // and the board — a vanilla mind on committee plumbing.
    harvest_guard::recover(roles.0.lock()).insert(pane_id.clone(), "committee".to_string());
    keep_newborn(&pane_id, &cwd, "○ fresh");
    plog(&format!("born-kept fresh pane={pane_id} letter={letter} cwd={cwd}"));
    Ok(SiblingInfo { pane: pane_id, cwd, role: "committee".to_string() })
}

fn prepare_room_dir(name: Option<String>) -> Result<String, String> {
    let id = Uuid::new_v4().to_string();
    let slug = name.filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| format!("room-{}", &id[..8]));
    let dir = rooms_root().join(&slug);
    if dir.exists() {
        return Err(format!("room '{slug}' already exists"));
    }
    fs::create_dir_all(dir.join("journal")).map_err(|e| e.to_string())?;
    fs::create_dir_all(dir.join("pending")).map_err(|e| e.to_string())?;
    fs::create_dir_all(dir.join(".claude")).map_err(|e| e.to_string())?;
    let header = format!(
        "<!-- room config: mode: pending-then-seal | keeper: not yet named | room: {slug} -->\n\n"
    );
    fs::write(dir.join("CLAUDE.md"), format!("{header}{}", room_brief("SEED.md")?))
        .map_err(|e| e.to_string())?;
    fs::write(dir.join("base_journal.md"), room_brief("BASE_JOURNAL.md")?)
        .map_err(|e| e.to_string())?;
    fs::write(dir.join(".claude").join("settings.json"), room_brief("room-settings.json")?)
        .map_err(|e| e.to_string())?;
    dir.to_str().map(|s| s.to_string()).ok_or_else(|| "bad room path".into())
}

// Without this flag Claude Code silently ignores the room's scoped permissions
// and every trace-write fails. Found the hard way, 2026-07-12.
fn set_workspace_trust(dir: &str) -> Result<(), String> {
    trust_in(&PathBuf::from(home()).join(".claude.json"), dir, &mut || {})
}

#[tauri::command]
fn new_room(app: AppHandle, panes: State<Panes>, cost: State<Cost>, board: State<Board>,
            name: Option<String>) -> Result<SiblingInfo, String> {
    kept_checked()?;
    let pane_id = Uuid::new_v4().to_string();
    let letter = pane_letter(&pane_id)?;   // L247: before the first spawn, which reads it for the seat's model (spawn_sibling says why)
    let born = Newborn::of(&pane_id);
    let cwd = prepare_room_dir(name)?;
    if let Err(e) = set_workspace_trust(&cwd) {
        chair_audit(&app, format!("room {cwd}: it could not be marked trusted ({e}), so Claude Code will ignore its scoped permissions until its trust prompt is answered"));
    }
    // skip_perms = FALSE, always: the room's safety design IS the scoped permissions —
    // the AI writes pending/ and journal/ and nothing else; canon is unreachable
    // except through the person's seal. Never bypass here.
    let session = spawn_claude_pane(app.clone(), pane_id.clone(), cwd.clone(), false, false)?;
    start_tailer(app, pane_id.clone(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, pane_id.clone(), session);
    born.lived();
    // rooms are born kept — a room that vanished on restart would betray its premise
    keep_newborn(&pane_id, &cwd, "⌂ room");
    plog(&format!("room opened pane={pane_id} letter={letter} cwd={cwd}"));
    // a room is a person's — role stays human so no injection path can ever reach it
    Ok(SiblingInfo { pane: pane_id, cwd, role: "human".to_string() })
}

// ---------------------------------------------------------------- L216: A BUILDER PANE NO LONGER WAITS ON A PROMPT NOBODY SEES
//
// `--dangerously-skip-permissions` does not skip everything: Claude Code's built-in safety check on a command it cannot be sure it
// parsed the way the shell will ("so it can't rule out a dangerous removal") still prompts, and on 2026-11-21 it held pane A on an
// 8,369-character heredoc until he clicked. `permissions.denyInsteadOfPrompting` turns such a prompt into a denial the seat is told
// about, so the turn goes on (seen: handback/p-l216-no-prompt-B_2026-11-21.md R1, R3). It is honoured from `--settings`, NOT from a
// settings file in the seat's folder (A's probe, handback/p-l215-fail-closed-A_2026-11-21.md). And it also denies a hook's "ask",
// which the dispatch gate gives the chair on purpose, so it goes to BUILDER panes only: a `sibling-` folder under the instances root,
// launched with skip_perms. Never the chair, the librarian or the Third Place (their own folders), never a pane the keeper opens with
// "+ Pane" (a folder he picks), never a fresh pane or a body (no skip_perms). `"builder_no_prompt": false` in ~/.consonance.json turns
// it off at the next spawn, without a rebuild.
const NO_PROMPT_SETTINGS: &str = r#"{"permissions":{"denyInsteadOfPrompting":true}}"#;

/* L225 B1 (Q2 half B, packet_q2_builder_floor_B_2026-11-21.md): a builder's LAUNCH leaves out what the probe showed removable AND
 * unused in 41 builder laps (handback/p-q2-builder-floor-B_2026-11-21.md, its L225 section):
 *   - the Artifact tool (0 laps). In the panes' own request shapes it rode as a FULL definition, 34,422 to 38,426 B, from 11-04 to
 *     11-21 and again today, not as a deferred line; `--disallowedTools Artifact` leaves it out;
 *   - most of the skills listing (Skill called 0 times ever): `skillListingBudgetFraction: 0.001` takes it from 17,777 to 8,498 B on
 *     opus (probe_fraction.js; 0 is REFUSED with the whole file, and 0.01 does not shrink it). Disallowing Skill instead grows Workflow's description (5,745 to 22,976 B).
 * Monitor, SendMessage and Agent are used, so they stay. Same gate as the intake floor (a `sibling-` folder) plus the instances root
 * (a keeper's "+ Pane" folder is not touched, as L216), and the same switch: `"builder_floor": false` puts all of it back at the next
 * spawn, no rebuild. */
/* D737 (C), the floor widened per seat from E's read of every seat's use, all history (handback/p-d737-skills-E_2026-12-19.md and
 * its proposed_settings.json): a skill no seat's history shows Claude calling leaves the listing Claude reads and stays in his `/`
 * menu ("user-invocable-only"); a subagent type the seat never used is denied, which also takes it out of the agent listing (E's
 * probe: 4,667 to 3,328 B of text sent; the 9,941 to 7,133 first written here were whole transcript rows). Kept on in every seat: workflow-authoring (hidden, Claude Code inlines its reference into the Workflow
 * tool, 5,774 to 23,595 B), claude-api, track-equations, update-config, duration-status, dataviz. The housed seats' files are
 * `housed_launch_settings`'s. Rows: seat_launch_floor_tests. */
macro_rules! bundled_skills_unused {
    () => {
        concat!(
            r#""keybindings-help":"user-invocable-only","code-review":"user-invocable-only","simplify":"user-invocable-only","#,
            r#""ship-local":"user-invocable-only","steward":"user-invocable-only","fewer-permission-prompts":"user-invocable-only","#,
            r#""claude-approvals":"user-invocable-only","loop":"user-invocable-only","schedule":"user-invocable-only","#,
            r#""eval-builder":"user-invocable-only","run":"user-invocable-only","plugin-authoring":"user-invocable-only","#,
            r#""init":"user-invocable-only","security-review":"user-invocable-only""#
        )
    };
}
macro_rules! artifact_and_synced_skills {
    () => {
        concat!(
            r#""artifact-design":"user-invocable-only","artifact-diagramming":"user-invocable-only","#,
            r#""artifact-capabilities":"user-invocable-only","#,
            r#""anthropic-skills:android-widget-builder":"user-invocable-only","anthropic-skills:built-in-browser":"user-invocable-only","#,
            r#""anthropic-skills:chrome-browser":"user-invocable-only","anthropic-skills:computer-use":"user-invocable-only","#,
            r#""anthropic-skills:deep-research":"user-invocable-only","anthropic-skills:docs":"user-invocable-only","#,
            r#""anthropic-skills:docx":"user-invocable-only","anthropic-skills:google-workspace":"user-invocable-only","#,
            r#""anthropic-skills:import-memory":"user-invocable-only","anthropic-skills:iphone-widget-builder":"user-invocable-only","#,
            r#""anthropic-skills:morning":"user-invocable-only","anthropic-skills:pdf":"user-invocable-only","#,
            r#""anthropic-skills:pptx":"user-invocable-only","anthropic-skills:skill-creator":"user-invocable-only","#,
            r#""anthropic-skills:xlsx":"user-invocable-only""#
        )
    };
}
macro_rules! pane_agents_unused {
    () => {
        r#""Agent(claude)","Agent(critic)","Agent(general-purpose)","Agent(Plan)","Agent(statusline-setup)""#
    };
}
/* D738 (C), E's rule 6 (handback/p-d737-skills-E_2026-12-19.md, "For C, first"): the tools with 0 calls in every seat's surviving
 * transcripts, subagents and records, denied by bare name, which takes the tool out of what Claude is sent. The librarian keeps
 * Workflow (it ran 7); the panes deny it too. The chair and Harmonia deny none. WebFetch, WebSearch, Monitor, SendMessage and
 * TaskStop show use and stay. Probed in this settings form on the pane launch: all 14 left the tool list (41 to 27 tools), tool
 * schemas 46,236 to 31,489 B, first request 35,672 to 28,171 tokens with D737's skill and agent cuts (handback/p-d738-floor-C). */
macro_rules! tools_unused_by_every_seat {
    () => {
        concat!(
            r#""ScheduleWakeup","ReportFindings","ListAgents","CronCreate","CronDelete","CronList","RemoteTrigger","#,
            r#""PushNotification","SavePlugin","NotebookEdit","EnterWorktree","ExitWorktree","McpTaskCheck""#
        )
    };
}
macro_rules! pane_tools_unused {
    () => {
        concat!(r#""Workflow","#, tools_unused_by_every_seat!())
    };
}
const FLOOR_LAUNCH_SETTINGS: &str = concat!(
    r#"{"skillListingBudgetFraction":0.001,"skillOverrides":{"#,
    bundled_skills_unused!(),
    ",",
    artifact_and_synced_skills!(),
    r#"},"permissions":{"deny":["#,
    pane_agents_unused!(),
    ",",
    pane_tools_unused!(),
    "]}}"
);
const FLOOR_DISALLOWED: &str = "Artifact";

/// Does this spawn get the floor's launch flags? Pure: the caller hands in what it read.
fn floor_launch_for(managed: bool, builder_name: bool, raw_config: Option<&str>) -> bool {
    managed && builder_name && builder_floor_on_from(raw_config.unwrap_or(""))
}

/* L225, pane A's read (handback/p-l225-A-read-B_2026-11-25.md): Claude Code applies only the LAST `--settings` it is given (with two,
 * the first file is dropped), so a builder with both rules lost its no-prompt file to the floor's. A spawn now passes ONE file:
 * the no-prompt keys, the floor's key, or, when both rules apply, one file holding both. A pane with one rule gets that rule's file,
 * as before. */
const BUILDER_LAUNCH_SETTINGS: &str = concat!(
    r#"{"permissions":{"denyInsteadOfPrompting":true,"deny":["#,
    pane_agents_unused!(),
    ",",
    pane_tools_unused!(),
    r#"]},"skillListingBudgetFraction":0.001,"skillOverrides":{"#,
    bundled_skills_unused!(),
    ",",
    artifact_and_synced_skills!(),
    "}}"
);

/// Which one settings file this spawn names, and its fixed text; None for a spawn neither rule reaches. Pure.
fn launch_settings(no_prompt: bool, floor: bool) -> Option<(&'static str, &'static str)> {
    match (no_prompt, floor) {
        (true, true) => Some(("builder-launch.settings.json", BUILDER_LAUNCH_SETTINGS)),
        (true, false) => Some(("builder-no-prompt.settings.json", NO_PROMPT_SETTINGS)),
        (false, true) => Some(("builder-floor.settings.json", FLOOR_LAUNCH_SETTINGS)),
        (false, false) => None,
    }
}

/// The settings file a spawn names, beside the room's other state, rewritten only when its fixed text differs.
fn launch_settings_file(name: &str, text: &str) -> Result<String, String> {
    let p = data_dir().join(name);
    if fs::read_to_string(&p).ok().as_deref() != Some(text) {
        fs::write(&p, text).map_err(|e| e.to_string())?;
    }
    p.to_str().map(str::to_string).ok_or_else(|| "a non-UTF-8 data path".to_string())
}

/* D737 (C): the housed seats' launch. The librarian's floor was left out at L379; its first request was 37,373 tokens in E's probe
 * and 31,338 with this file (handback/p-d737-skills-E_2026-12-19.md, arm 2 against arm 3). It keeps the Artifact tool and the three
 * artifact skills (it publishes for him), and never gets denyInsteadOfPrompting. The chair and Harmonia hide the unused skills only:
 * their surviving subagent history is too short to deny a type on. The Third Place has no row (its launch is its own). One file per
 * spawn, at the one `--settings` site; `"builder_floor": false` puts all three back at the next spawn. */
const LIBRARIAN_LAUNCH_SETTINGS: &str = concat!(
    r#"{"skillListingBudgetFraction":0.001,"syncClaudeAiSkills":false,"skillOverrides":{"#,
    bundled_skills_unused!(),
    r#"},"permissions":{"deny":["Agent(claude)","Agent(critic)","Agent(room-reader)","Agent(Plan)","Agent(statusline-setup)","#,
    tools_unused_by_every_seat!(),
    "]}}"
);
const HOUSED_LAUNCH_SETTINGS: &str = concat!(r#"{"skillOverrides":{"#, bundled_skills_unused!(), ",", artifact_and_synced_skills!(), "}}");

/// The one settings file a housed seat's spawn names (the librarian, the chair, Harmonia), and its fixed text; None for any other id,
/// or when the config's `"builder_floor": false` is set. Pure: the caller hands in what it read.
fn housed_launch_settings(pane_id: &str, raw_config: Option<&str>) -> Option<(&'static str, &'static str)> {
    if !builder_floor_on_from(raw_config.unwrap_or("")) {
        return None;
    }
    match pane_id {
        LIBRARIAN_SID => Some(("librarian-launch.settings.json", LIBRARIAN_LAUNCH_SETTINGS)),
        MAIN_SID => Some(("main-launch.settings.json", HOUSED_LAUNCH_SETTINGS)),
        HARMONIA_SID => Some(("harmonia-launch.settings.json", HOUSED_LAUNCH_SETTINGS)),
        _ => None,
    }
}

/// Does this spawn get the no-prompt `--settings`? Pure: the caller hands in what it read.
fn no_prompt_for(skip_perms: bool, managed: bool, builder_name: bool, raw_config: Option<&str>) -> bool {
    if !(skip_perms && managed && builder_name) {
        return false;
    }
    // Only an explicit `false` turns it off; a missing key, another value or an unreadable config leaves it on.
    match raw_config.and_then(|r| serde_json::from_str::<serde_json::Value>(r.trim_start_matches('\u{feff}')).ok()) {
        Some(v) => v.get("builder_no_prompt").and_then(|x| x.as_bool()) != Some(false),
        None => true,
    }
}

/// How long `spawn_claude_pane` waits for a `--resume` child to prove it did not refuse.
/// Measured: a refusal exits inside the first second — `after_ms=0` on the first poll, 3/3, and
/// that poll came after a 60 s boot wait. A second is several times the needed margin and is paid
/// once per resumed pane at launch.
/// L374 (3): not under load. On 2026-12-14 a refusal took up to 1285 ms (`SLOWEST_RESUME_REFUSAL_MS`) and passed the 1000 ms
/// window, so a dead pane was taken in as running. 3000 ms is over twice that; the cost is 2 s more per resumed pane.
const RESUME_CONFIRM: Duration = Duration::from_millis(3000);

/// **The refusal row, as a value rather than a format string buried in a match arm.**
///
/// It carries `after=<N>ms` — the elapsed at which `try_wait` returned the exit — so the confirm
/// window's margin is a measurement in `persist.log` and in the board row, not a constant defended
/// by a test. Two falsifiers read off this field and neither can be read off the constant:
/// **too tight** — a recorded latency above half the window; **too short** — a pane up on one line
/// of error text while the app counts it as running, the 2026-07-11 shape that `alive` cannot see
/// on ConPTY.
fn resume_refused_row(pane: &str, exit: u32, after_ms: u128) -> String {
    format!("{RESUME_REFUSED} pane={pane} exit={exit} after={after_ms}ms")
}

/// The marker on the one error `resume_pane` is allowed to swallow. A refusal is the ONLY spawn
/// failure with a fallback: every other error — a withheld seat, a pty that would not open — must
/// still reach the caller, so the fallback keys on this string rather than on `is_err()`.
const RESUME_REFUSED: &str = "RESUME_REFUSED";

/// Which way a kept pane comes up, decided BEFORE anything is written or moved.
#[derive(Debug, PartialEq)]
enum ResumePlan {
    /// The vendor's own transcript for this id is on disk under this cwd: ask for the real
    /// conversation back, and leave the file exactly where it is until the attempt has been made.
    Resume,
    /// Nothing to resume. The warm fresh spawn, unchanged from every launch before this one.
    Fresh,
}

/// **P1b: THE ORDERING TRAP, AS A FUNCTION.**
///
/// HEAD renames this file to `.jsonl.orphaned` before every spawn so a fresh `--session-id`
/// cannot collide with it — and that rename is the single reason no pane has ever resumed: 236 of
/// 236 rows in `data/persist.log` read `-> fresh`. The rename is still needed on the fallback and
/// must not happen before the attempt, so the decision has to be readable on its own, ahead of any
/// write.
///
/// Existence is the predicate because existence is what the vendor tests. Measured on 2.1.269
/// (`handback/p1b-resume-the-conversation_2026-09-12.md` §3): with the transcript present a
/// `--resume` came back with the real turns on screen, 3/3 — including a session hard-killed by
/// `TerminateProcess` mid-stream; with it absent the vendor refused, 5/5. It is a predicate and
/// not a guarantee — a present-but-CORRUPT transcript was never trialled — which is why the
/// refusal path exists underneath it rather than instead of it.
fn plan_resume(jsonl: &Path) -> ResumePlan {
    if jsonl.exists() { ResumePlan::Resume } else { ResumePlan::Fresh }
}

/// Where the vendor keeps this pane's transcript. One definition, because `resume_pane` has to
/// test this path, move it, and name it in a row, and three spellings of one path is how they
/// drift apart.
fn pane_jsonl(pane: &str, cwd: &str) -> PathBuf {
    PathBuf::from(home())
        .join(".claude")
        .join("projects")
        .join(encode_cwd(cwd))
        .join(format!("{pane}.jsonl"))
}

/// L368 piece 2: the fresh-start marker, read at a spawn before the resume decision (`fresh_start.rs`). On a marker the seat's transcript goes
/// to the attic, so the `exists()` its caller reads next is false and the spawn is fresh on the same id. Returns whether it retired.
/// A failed move is a row and a resume: the seat wakes as it would have, never blank by accident.
fn fresh_on_spawn(pane: &str, cwd: &str) -> bool {
    fresh_in(&data_dir(), Path::new(&home()), pane, cwd)
}

/// What `ensure_resume_cwd` found, when it let the resume through.
#[derive(Debug, PartialEq)]
enum ResumeCwd {
    Present,
    /// The stored cwd was absent and was made — the resume still lands in the directory
    /// `panes.json` names, and the row says a directory was created for it.
    Created,
}

/// **WHERE A SEAT LIVES (P1, D058): the stored cwd is honoured, or the resume says why not.**
///
/// `portable_pty` never fails on a bad working directory — it substitutes one.
/// `CommandBuilder::current_directory` (portable-pty 0.8.1, `src/cmdbuilder.rs:560-567`) filters
/// the cwd through `is_dir()` and falls back to `%USERPROFILE%`; `CreateProcessW` then succeeds,
/// so nothing anywhere records that the pane came up in the wrong house. Measured on D:
/// `data/persist.log` at 1789026884 (2026-09-10 01:54) resumes B and E `warmed=false` — their
/// directories did not exist — and `stat` shows both directories created by hand two minutes
/// later. Their conversations from that life are in `~/.claude/projects/C--Users-nname/`.
///
/// Three outcomes:
/// - **Present** — a directory. Nothing to do.
/// - **Created** — absent, and a DIRECT CHILD of the instances root: that directory is this app's
///   to make (`prepare_sibling_dir` / `prepare_fresh_dir` mint exactly that shape), and its
///   contents regenerate — `warm_resume_brief` writes the intake next, and a `fresh-` dir stays
///   fresh because the marker is the NAME, which the cwd string carries. This is the case the
///   roster produces when it arrives from the other machine, and refusing it would leave the room
///   unable to convene (0 of 4 resolved on 09-09 — why `e06cf4d` parked the refusal-only form).
/// - **Refused** — anything else: a path that exists and is a FILE (portable-pty's test is
///   `is_dir`, so a file is substituted exactly like an absence); a path outside the instances
///   root (a room, a project, an unmounted drive — not this app's to create); a path with `.`/`..`
///   or that is not a direct child. `panes.json` travels between machines, so its cwd is input
///   from outside and does not get to choose where a directory is made.
///
/// A refusal keeps the roster row: `restoreKeptPanes` (`ui/term.js:1031-1049`) skips a failed
/// resume without un-keeping it, so the seat returns the moment its directory does.
fn ensure_resume_cwd(pane: &str, cwd: &str) -> Result<ResumeCwd, String> {
    let p = Path::new(cwd);
    if p.is_dir() {
        return Ok(ResumeCwd::Present);
    }
    let refuse = |why: &str| {
        plog(&format!("resume pane={pane} REFUSED — cwd {cwd:?} {why} (roster row KEPT, not dropped)"));
        Err(format!(
            "resume of {pane} REFUSED — its cwd {cwd:?} {why}. The pane was NOT started: left \
             alone, portable-pty would have substituted %USERPROFILE% and the pane would have come \
             up in the wrong directory with nothing saying so. The kept-pane row is untouched; \
             restore the directory and it resumes."
        ))
    };
    if p.exists() {
        return refuse("exists and is not a directory");
    }
    let plain = p.is_absolute()
        && p.components().all(|c| {
            matches!(c, std::path::Component::Prefix(_) | std::path::Component::RootDir | std::path::Component::Normal(_))
        });
    if !plain || p.parent() != Some(instances_root().as_path()) {
        return refuse("does not exist and is not a direct child of the instances root, so it is not this app's to create");
    }
    if let Err(e) = fs::create_dir_all(p) {
        return refuse(&format!("does not exist and could not be created ({e})"));
    }
    plog(&format!("resume pane={pane} CREATED cwd {cwd:?} — it was absent; the pane resumes where panes.json says it lives"));
    Ok(ResumeCwd::Created)
}

// resume a kept pane. Prefer claude's real --resume when its jsonl exists (best fidelity — desktop /
// older claude). When it doesn't (2.1.207's lazy flush lost it), spawn fresh but WARM-resume from
// our own captured transcript, so the sibling still wakes remembering. The frontend calls this on
// load per kept pane, then attaches.
#[tauri::command]
fn resume_pane(
    app: AppHandle,
    panes: State<Panes>,
    cost: State<Cost>,
    board: State<Board>,
    roles: State<PaneRoles>,
    pane: String,
    cwd: String,
) -> Result<SiblingInfo, String> {
    let _claim = claim_start(&pane).ok_or("pane already running: it is being started")?;
    if harvest_guard::recover(panes.0.lock()).contains_key(&pane) {
        return Err("pane already running".into());
    }
    // BEFORE ANY WRITE. `warm_resume_brief` writes CLAUDE.md into this cwd (and may window the
    // capture into the attic), and the block below renames the pane's jsonl aside — all of it
    // would run against a directory the pty is about to swap for %USERPROFILE%. The board row is
    // what makes either outcome loud: the frontend swallows a failed resume and still counts it.
    let row = |text: String| {
        let ts = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
        board_push(&board.0, BoardEntry { pane: "resume".to_string(), role: "committee".to_string(), text, ts, ts_source: TsSource::Push });
    };
    // And before the letter is used for anything: a pane is not resumed while the letters cannot be read. Its letter names its
    // map and its mount, and a wake on a guessed one writes another seat's name into this one's brief.
    let letter = pane_letter(&pane).inspect_err(|why| row(format!("pane {} NOT RESUMED: {why}", short_id(&pane))))?;
    match ensure_resume_cwd(&pane, &cwd) {
        Ok(ResumeCwd::Present) => {}
        Ok(ResumeCwd::Created) => row(format!("pane {} — its cwd {cwd} was ABSENT and was created; resumed there, not in %USERPROFILE%", letter)),
        Err(why) => {
            row(format!("pane {} — {why}", letter));
            return Err(why);
        }
    }
    // **P1b, 2026-09-12: THE PANE COMES BACK INTO ITS OWN CONVERSATION, OR A ROW SAYS WHY NOT.**
    //
    // What stood here: *"we NEVER `--resume`: `--resume` of a lazily-flushed / hard-killed
    // session errors 'no conversation found' on 2.1.207 and kills the pane."* That was measured
    // against 2.1.207 and never re-measured; the app ships 2.1.269, and the premise is gone. On
    // 2.1.269 the vendor writes each record as it completes: a session hard-killed by the same
    // `TerminateProcess` call `pty_kill` makes kept every completed turn — 9/9 at three kill
    // delays, and 6/6 when the kill landed MID-turn, where the turn before it survived and only
    // the one in flight was lost. A turn in flight was never on disk to lose.
    //
    // The 07-11 failure was never *resume did not work* — it was that the pane DIED. So this is
    // not a flipped flag. The refusal is caught at the spawn funnel (see `RESUME_CONFIRM`), and
    // this arm turns it back into exactly the fresh warm spawn every launch has done until now.
    // Both outcomes are a LIVE pane; a board row and a `persist.log` line say which happened.
    //
    // **THE WARM BRIEF IS NOT WRITTEN ON THE RESUME PATH, and that is a decision, not an
    // omission.** `warm_resume_brief` bakes the pane's captured SCREEN into `CLAUDE.md` under the
    // heading "Consonance restored this pane from its own capture (the underlying session could
    // not be resumed)". On a real resume that sentence is false, and its content is the same
    // conversation a second time at a worse fidelity — the stacking that put 8-9 copies of one
    // exchange into a 204k `CLAUDE.md` is exactly this shape. A seat that genuinely remembers must
    // not also be handed a summary of what it remembers.
    // L368 piece 2: a retired pane's transcript goes to the attic BEFORE the plan, so the plan reads Fresh and the fallback below
    // has nothing to rename. Same id, so the same letter.
    let attempt = StartAttempt::begin(&app, &pane);
    let went_fresh = fresh_on_spawn(&pane, &cwd);
    let jsonl = pane_jsonl(&pane, &cwd);
    let plan = plan_resume(&jsonl);
    // a pane opened with its prompts on keeps them across restarts too: resuming must not quietly
    // grant it the bypass its birth deliberately withheld
    let skip_perms = !keeps_prompts(&cwd);
    // The fallback, and the ONLY writer of the orphan rename. It runs after a refusal, never
    // before an attempt: that rename is what makes a resume impossible, so it has to come second.
    // (L368: a RETIRED pane is the one deliberate exception, and it does not pass through here: `fresh_on_spawn` above moves
    // its transcript to the attic, timestamped, before the plan is read, so it is a fresh start by decision, not a lost resume.)
    let fresh = |app: AppHandle, refused: Option<&str>| -> Result<PtySession, String> {
        let warmed = warm_resume_brief(&pane, &cwd);
        let jsonl_existed = jsonl.exists();
        if jsonl_existed {
            set_aside_refused(&pane, &jsonl)?;
        }
        plog(&format!("resume pane={pane} warmed={warmed} jsonl_existed={jsonl_existed} -> fresh"));
        let session = spawn_claude_pane(app, pane.clone(), cwd.clone(), false, skip_perms)?;
        let session = match refused {
            Some(_) => still_up(session)?,
            None => session,
        };
        // a pane that went fresh on purpose has nothing to explain; any other one says what it woke without
        if refused.is_some() || !went_fresh {
            if let Some(text) = came_up_fresh_row(&letter, refused, capture_rides(&cwd, warmed), &capture_text_path(&pane)) {
                row(text);
            }
        }
        Ok(session)
    };
    let session = match plan {
        ResumePlan::Resume => {
            /* **P1c: THE INTAKE IS REWRITTEN BEFORE THE PROCESS THAT READS IT EXISTS.**
             *
             * The pane's `CLAUDE.md` still holds the warm brief from its last life, headed "the
             * underlying session could not be resumed" — false the moment this arm succeeds, and
             * followed by a lower-fidelity copy of the conversation this seat is about to actually
             * remember. It is rewritten to the same room a fresh pane gets, minus that heading and
             * minus the baked screen.
             *
             * THE RACE THE CHAIR GAVE PERMISSION TO REFUSE OVER DOES NOT EXIST HERE, and the
             * ordering is why rather than luck: the only reader of this file is the vendor process
             * that `spawn_claude_pane` has not started yet. Nothing between this line and that
             * spawn opens it. Were the rewrite moved after the spawn — or handed to a thread — a
             * stale brief read once would indeed be cheaper than a torn one, and the answer would
             * be to refuse rather than to widen a sleep. The write is atomic besides
             * (`write_intake`), so even a crash mid-write leaves the old file, not half of one. */
            let rewrote = resumed_intake(&pane, &cwd);
            match spawn_claude_pane(app.clone(), pane.clone(), cwd.clone(), true, skip_perms) {
            Ok(s) => {
                plog(&format!("resume pane={pane} jsonl_existed=true intake_rewritten={rewrote} -> RESUMED"));
                row(format!("pane {} — RESUMED its own conversation", letter));
                s
            }
            Err(why) if why.starts_with(RESUME_REFUSED) => {
                fresh(app.clone(), Some(&why))?
            }
            // Not a refusal: a withheld seat, a pty that would not open. No fallback — the caller
            // gets it, exactly as it did before this path existed.
            Err(why) => return Err(why),
            }
        }
        ResumePlan::Fresh => fresh(app.clone(), None)?,
    };
    app.state::<Inbox>().restart_wait(&pane, Instant::now()); // what waited through a failed start waits for this child
    start_tailer(app, pane.clone(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, pane.clone(), session);
    attempt.landed();
    // kept panes resume with the role their HOME decides: instance dirs are committee siblings,
    // rooms (and anything else) stay human — the injection plane must know who is who after a
    // restart, not only at first spawn (the gap the chair's first status read found, 2026-07-27)
    let role = role_for_kept(&cwd, &instances_root());
    if role == "committee" {
        harvest_guard::recover(roles.0.lock()).insert(pane.clone(), role.to_string());
    }
    Ok(SiblingInfo { pane, cwd, role: role.to_string() })
}

// ---- Stage 7 (slice 3): a sandboxed committee body ----
#[derive(Serialize)]
struct BodyInfo {
    pane: String,
    cwd: String,
    worktree: bool,
}

// Cut a sealed body's prompt friction without unsealing it: auto-accept file edits and pre-allow
// the read-only tools + the board MCP tools, so ordinary work flows. Bash is deliberately NOT
// allowed — it is the one way a body's local tool use escapes its worktree, so it still asks.
fn write_body_perms(sandbox: &Path) {
    let dir = sandbox.join(".claude");
    if fs::create_dir_all(&dir).is_err() {
        return;
    }
    let cfg = r#"{
  "permissions": {
    "allow": ["Read", "Grep", "Glob", "LS", "WebFetch", "WebSearch", "TodoWrite", "NotebookRead", "mcp__consonance__post_board", "mcp__consonance__read_board", "mcp__consonance__raise_pull"]
  },
  "defaultMode": "acceptEdits"
}"#;
    let _ = fs::write(dir.join("settings.json"), cfg);
}

// A throwaway sandbox for a committee body: a detached git worktree if `base` is a repo (isolated,
// discardable checkout), else a fresh throwaway dir. Returns (path, is_worktree, parent_repo).
fn prepare_body_sandbox(base: &str) -> Result<(String, bool, String), String> {
    let id = Uuid::new_v4().to_string();
    let sandbox = instances_root().join(format!("body-{}", &id[..8]));
    let sandbox_str = sandbox.to_str().ok_or("bad sandbox path")?.to_string();
    let base = base.trim();
    let is_repo = !base.is_empty()
        && Command::new("git")
            .arg("-C").arg(base).args(["rev-parse", "--is-inside-work-tree"])
            .creation_flags(NO_WINDOW)
            .stdout(Stdio::null()).stderr(Stdio::null())
            .status().map(|s| s.success()).unwrap_or(false);
    if is_repo {
        let out = Command::new("git")
            .arg("-C").arg(base)
            .args(["worktree", "add", "--detach", &sandbox_str])
            .creation_flags(NO_WINDOW)
            .output().map_err(|e| e.to_string())?;
        if !out.status.success() {
            return Err(format!("git worktree add failed: {}", String::from_utf8_lossy(&out.stderr).trim()));
        }
        write_body_perms(&sandbox);
        Ok((sandbox_str, true, base.to_string()))
    } else {
        fs::create_dir_all(&sandbox).map_err(|e| e.to_string())?;
        write_body_perms(&sandbox);
        Ok((sandbox_str, false, String::new()))
    }
}

#[tauri::command]
fn spawn_body(
    app: AppHandle,
    panes: State<Panes>,
    cost: State<Cost>,
    board: State<Board>,
    roles: State<PaneRoles>,
    sandboxes: State<PaneSandboxes>,
    cwd: String,
) -> Result<BodyInfo, String> {
    let (sandbox, is_wt, parent) = prepare_body_sandbox(&cwd)?;
    let pane_id = Uuid::new_v4().to_string();
    // a body keeps permission prompts ON: they are the only thing confining its local tool use to
    // the sandbox worktree (the gate governs cross-pane injection, not the body's own bash/writes)
    let _claim = claim_start(&pane_id);
    let session = spawn_claude_pane(app.clone(), pane_id.clone(), sandbox.clone(), false, false)?;
    start_tailer(app, pane_id.clone(), sandbox.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, pane_id.clone(), session);
    harvest_guard::recover(roles.0.lock()).insert(pane_id.clone(), "committee".to_string());
    harvest_guard::recover(sandboxes.0.lock()).insert(pane_id.clone(), (sandbox.clone(), is_wt, parent));
    Ok(BodyInfo { pane: pane_id, cwd: sandbox, worktree: is_wt })
}

/// Open the Third Place. Mirrors spawn_librarian, and differs in exactly three ways, each of them
/// the point:
///   NO ROLE OF ITS OWN in the addressable sense — registered "third_place", which is not in
///   ADDRESSABLE_SEATS, so chair_target_guard refuses it the way it refuses a person.
///   NO NAME in PaneNames — nothing can resolve a target to it, because nothing should address it.
///   NO MCP MOUNT — spawn_claude_pane skips the config for this SID (see the gate there).
/// It still resumes: a persistent seat is the whole point, and the transcript is its record.
///
/// THIS FUNCTION WAS MISSING FROM EVERY COMMIT UNTIL 2026-08-25 ~10:40, while `34afdf6` and
/// `cdc82d0` both reported Leg 1 as landed and then shipped. The supporting functions above
/// (third_place_cwd/_notes/_shelf/_intake) all landed; the COMMAND did not, so the tab called a
/// verb that did not exist. Nothing caught it: cargo test never referenced it, and
/// ui/third-place-wiring.test.js has a case NAMED "the handler calls the backend command that
/// exists" whose body only greps term.js. The name asserted existence; the body never checked it.
/// That test now reads this file — see its last case, and do not delete it.
#[tauri::command]
fn spawn_third_place(
    app: AppHandle,
    panes: State<Panes>,
    cost: State<Cost>,
    board: State<Board>,
    roles: State<PaneRoles>,
) -> Result<SiblingInfo, String> {
    let _claim = claim_start(THIRD_PLACE_SID).ok_or_else(|| being_started("the Third Place", "open"))?;
    // L374 (2): a dead child in the map is not awake (its exit recorded, nothing reopening it): the spawn takes the seat over
    let in_map = harvest_guard::recover(panes.0.lock()).contains_key(THIRD_PLACE_SID);
    if seat_awake(in_map, exit_gate_for(&app, THIRD_PLACE_SID)) {
        return Err("the Third Place is already open".into());
    }
    let intake = third_place_intake()
        .ok_or("THIRD_PLACE.md is missing -- refusing to open a room with no brief")?;
    let cwd = third_place_cwd();
    let _ = third_place_notes();
    let transcript = PathBuf::from(home())
        .join(".claude")
        .join("projects")
        .join(encode_cwd(&cwd))
        .join(format!("{THIRD_PLACE_SID}.jsonl"));
    let attempt = StartAttempt::begin(&app, THIRD_PLACE_SID);
    // L368 piece 2: a retired seat wakes fresh on its fixed id; its thread goes to the attic (`fresh_on_spawn`)
    if write_seat_intake(&app, THIRD_PLACE_SID, &cwd, &intake) {
        fresh_on_spawn(THIRD_PLACE_SID, &cwd);
    }
    let resume = transcript.exists();
    let session = spawn_claude_pane(app.clone(), THIRD_PLACE_SID.to_string(), cwd.clone(), resume, true)
        .or_else(|why| fresh_after_refusal(&app, THIRD_PLACE_SID, &cwd, true, why))?;
    app.state::<Inbox>().restart_wait(THIRD_PLACE_SID, Instant::now()); // what waited through a failed start waits for this child
    start_tailer(app, THIRD_PLACE_SID.to_string(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, THIRD_PLACE_SID.to_string(), session);
    attempt.landed();
    // D423 part 4 (1): the Third Place holds its letter in the registry like any pane, so no sibling is handed the letter the UI
    // shows for it. A letter is a NAME, not an address: it stays out of PaneNames below, and stays unaddressable.
    let _ = third_place_letter_at_open();
    harvest_guard::recover(roles.0.lock()).insert(THIRD_PLACE_SID.to_string(), "third_place".to_string());
    // deliberately NOT inserted into PaneNames: an unaddressable seat needs no address
    Ok(SiblingInfo { pane: THIRD_PLACE_SID.to_string(), cwd, role: "third_place".to_string() })
}

/// HARMONIA, the lander's own seat (L368, his 07:19 pick; the librarian's 2026-12-14.laptop.md "07:19" entry). The seat name is
/// "harmonia", exactly; B's address row and tab use that string. A fixed session id, in the `spawn_librarian` shape: it resumes its
/// own conversation, except after LAP CLOSE, when the fresh-start marker makes its next spawn fresh (`fresh_on_spawn`). Crash recovery
/// (`on_pane_exit` through `fixed_seat_cwd`) keeps `--resume`. Drift clause, as for the librarian: the name marks where the seat
/// stands, and is never used to tell a waking instance who it is.
const HARMONIA_SEAT: &str = "harmonia";

#[tauri::command]
fn spawn_harmonia(
    app: AppHandle,
    panes: State<Panes>,
    cost: State<Cost>,
    board: State<Board>,
    roles: State<PaneRoles>,
) -> Result<SiblingInfo, String> {
    let _claim = claim_start(HARMONIA_SID).ok_or_else(|| being_started("Harmonia", "awake"))?;
    // L374 (2): a dead child in the map is not awake (its exit recorded, nothing reopening it): the spawn takes the seat over
    let in_map = harvest_guard::recover(panes.0.lock()).contains_key(HARMONIA_SID);
    if seat_awake(in_map, exit_gate_for(&app, HARMONIA_SID)) {
        return Err("Harmonia is already awake".into());
    }
    let intake = harmonia_intake().ok_or("brief/core/harmonia.md is missing or empty -- refusing to open Harmonia with no brief")?;
    let cwd = harmonia_cwd();
    let transcript = PathBuf::from(home())
        .join(".claude")
        .join("projects")
        .join(encode_cwd(&cwd))
        .join(format!("{HARMONIA_SID}.jsonl"));
    let attempt = StartAttempt::begin(&app, HARMONIA_SID);
    if write_seat_intake(&app, HARMONIA_SID, &cwd, &intake) {
        fresh_on_spawn(HARMONIA_SID, &cwd); // the lap-close marker, read before the resume decision
    }
    let resume = transcript.exists();
    let session = spawn_claude_pane(app.clone(), HARMONIA_SID.to_string(), cwd.clone(), resume, true)
        .or_else(|why| fresh_after_refusal(&app, HARMONIA_SID, &cwd, true, why))?;
    app.state::<Inbox>().restart_wait(HARMONIA_SID, Instant::now()); // what waited through a failed start waits for this child
    start_tailer(app.clone(), HARMONIA_SID.to_string(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, HARMONIA_SID.to_string(), session);
    attempt.landed();
    harvest_guard::recover(roles.0.lock()).insert(HARMONIA_SID.to_string(), HARMONIA_SEAT.to_string());
    harmonia_session_began();
    start_harmonia_lap_close_watch(app);
    Ok(SiblingInfo { pane: HARMONIA_SID.to_string(), cwd, role: HARMONIA_SEAT.to_string() })
}

/// When Harmonia's current session began (ms). A lap filed after this closes Harmonia's lap; one filed before it is already behind that session.
static HARMONIA_SINCE: AtomicU64 = AtomicU64::new(0);
fn harmonia_session_began() {
    let now = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    HARMONIA_SINCE.store(now, Ordering::SeqCst);
}

/// D740 (E's finding 2): a hand-off marker still standing when the chair or the librarian is launched was left by an earlier app
/// run, and this run has no record of what began that turn (`delivered_into` starts empty), so it cannot tell talk from a delivery.
/// The marker is withdrawn: the seat resumes its thread and goes fresh after its next hand-off. True when one was withdrawn.
fn withdraw_standing_marker(data: &Path, sid: &str) -> bool {
    if fresh_start::marked_at(data, sid).is_none() {
        return false;
    }
    fresh_start::unmark(data, sid);
    true
}

fn withdraw_hand_off_at_launch(sid: &str) {
    if withdraw_standing_marker(&data_dir(), sid) {
        plog(&format!("hand-off marker withdrawn at launch pane={sid}: what began that turn is not known after a restart, so it resumes"));
    }
}

fn mark_after_hand_off(app: &AppHandle, sid: &str, why: &str) {
    if !fresh_start::enabled(fs::read_to_string(config_path()).ok().as_deref()) {
        return;
    }
    if let Err(e) = fresh_start::mark(&data_dir(), sid, why) {
        chair_audit(app, format!("{}: the hand-off marker could not be written ({e}); it does not go fresh after this hand-off", short_id(sid)));
    }
}

/// D739: did a root delivery's reply dispatch the lap? Not a refusal (`graph::deliver_roots_exec`), nor one naming a pane not awake.
fn dispatched(reply: &str, lap: &str) -> bool {
    !reply.starts_with(&format!("root delivery {lap} refused")) && !reply.contains(graph_register::ASLEEP)
}

/// D739 (C): THE HAND-OFF WATCH, one thread per seat per app run, for the chair and the librarian. It replaces, for these two, L370's
/// lap close and L380's fresh line with its D727 read grace (his 10:28 and 10:3x words); Harmonia's own watch and a builder's ring are
/// unchanged. With the seat's marker standing and its gate Ready, it reads the seat's own transcript tail and decides by
/// `fresh_start::after_hand_off_in` (D740): a hand-off from work his own message began, or with words reaching the seat after it,
/// WITHDRAWS the marker (talk never wipes a seat; what began the work is read against `delivered_into`); the hand-off's own turn
/// ended, his composer empty, nothing waiting, nothing running and the app staying starts it FRESH; anything else waits. A busy seat's
/// tail is not read; an unreadable tail is not a clear one, so the marker stands.
fn start_fixed_seat_hand_off_watch(app: AppHandle, sid: &'static str) {
    static STARTED: std::sync::OnceLock<Mutex<HashSet<&'static str>>> = std::sync::OnceLock::new();
    if !harvest_guard::recover(STARTED.get_or_init(|| Mutex::new(HashSet::new())).lock()).insert(sid) {
        return;
    }
    let seat = if sid == MAIN_SID { "the chair" } else { "the librarian" };
    std::thread::spawn(move || loop {
        std::thread::sleep(CLOSE_SMALL_POLL);
        let awake = harvest_guard::recover(app.state::<Panes>().0.lock()).contains_key(sid);
        let enabled = fresh_start::enabled(fs::read_to_string(config_path()).ok().as_deref());
        if !awake || !enabled {
            continue;
        }
        let Some(marked) = fresh_start::marked_at(&data_dir(), sid) else { continue };
        let (gate, composer_empty, _, _) = pane_state(&app.state::<PaneEmus>(), sid);
        if gate != PaneGate::Ready {
            continue; // mid-turn: the marker stands, and a busy turn's tail is not read
        }
        let ended = stamp_written_at(sid);
        let inbox = app.state::<Inbox>().depth(sid);
        let leaving = LEAVE_PHASE.load(Ordering::SeqCst) != LEAVE_IDLE;
        let Some(tail) = close_small_tail(&app, sid) else { continue };
        // D740: the decision reads who began the work that ended in the hand-off, against what the app wrote into this seat
        let delivered = delivered_into(sid);
        match fresh_start::after_hand_off_in(&tail, marked, ended, composer_empty, inbox, leaving, &delivered) {
            fresh_start::AfterHandOff::Wait => {}
            fresh_start::AfterHandOff::Withdraw => {
                fresh_start::unmark(&data_dir(), sid);
                chair_audit(&app, format!("{seat} stays: its hand-off was talk, not forward motion (his own message began that turn, or words reached it after), so its marker is withdrawn; it goes fresh after a hand-off from work a delivery began"));
            }
            fresh_start::AfterHandOff::Fresh => {
                let outcome = fixed_seat_respawn_fresh(&app, sid);
                if outcome.starts_with(NOT_NOW) {
                    // something reached it while its brief was built: its session runs on, and the next tick decides again
                } else if outcome.starts_with("left alone") {
                    fresh_start::unmark(&data_dir(), sid);
                    chair_audit(&app, format!("{seat} could not go fresh: {outcome}; its marker is withdrawn, so the watch says this once"));
                } else if outcome.starts_with("the respawn FAILED") {
                    chair_audit(&app, format!("{seat} did not go fresh after its hand-off: {outcome}"));
                } else {
                    chair_audit(&app, format!("{seat} went fresh after its hand-off: {outcome}"));
                }
            }
        }
    });
}

/// A seat is being started again from `on` until this is dropped: it is in `reopening`, and every message for it is held in its inbox.
/// Taken before the brief is built, which runs several git commands, one of them over the network. Dropped with the session still
/// running (the start was called off), what it held goes in by the ordinary gate.
struct SeatHold(String);
impl SeatHold {
    fn on(pane: &str) -> SeatHold {
        harvest_guard::recover(reopening().lock()).insert(pane.to_string());
        SeatHold(pane.to_string())
    }
}
impl Drop for SeatHold {
    fn drop(&mut self) {
        harvest_guard::recover(reopening().lock()).remove(&self.0);
    }
}

/// How an outcome begins when the start was called off because something reached the seat meanwhile.
const NOT_NOW: &str = "not now";

/// Asked with the seat held (`SeatHold`), just before its session is ended: is it still as its watch found it? A message that passed the
/// gate before the hold may be going in, or he may have typed; ending the session then would lose it. What the hold itself keeps
/// waiting does not count: it is for the new session.
fn still_quiet(app: &AppHandle, sid: &str) -> bool {
    // a paste under way ends before this lock is given, and any later one sees the hold
    if let Ok(writer) = pane_writer(&app.state::<Panes>(), sid) {
        drop(harvest_guard::recover(writer.lock()));
    }
    let (gate, composer_empty, _, _) = pane_state(&app.state::<PaneEmus>(), sid);
    if gate != PaneGate::Ready || app.state::<Inbox>().in_hand(sid) {
        return false;
    }
    let Some(tail) = close_small_tail(app, sid) else { return false };
    if sid == HARMONIA_SID {
        return harmonia_respawn_gate(true, 0, cut_at_handback::open_background_tasks(&tail).len());
    }
    let Some(marked) = fresh_start::marked_at(&data_dir(), sid) else { return false };
    let leaving = LEAVE_PHASE.load(Ordering::SeqCst) != LEAVE_IDLE;
    fresh_start::after_hand_off_in(&tail, marked, stamp_written_at(sid), composer_empty, 0, leaving, &delivered_into(sid)) == fresh_start::AfterHandOff::Fresh
}

/// L370 piece 8: end a fixed seat's session and start it fresh on its fixed id, `harmonia_respawn_fresh`'s sequence. The seat is held
/// (`SeatHold`) from before its brief is built until the new session is in, so a message to it then waits in its inbox.
fn fixed_seat_respawn_fresh(app: &AppHandle, sid: &'static str) -> String {
    let Some(cwd) = fixed_seat_cwd(sid) else { return "left alone: not a fixed seat".into() };
    let Some(claim) = claim_start(sid) else { return "left alone: another start of it is under way".into() };
    let hold = SeatHold::on(sid);
    let transcript = PathBuf::from(home()).join(".claude").join("projects").join(encode_cwd(&cwd)).join(format!("{sid}.jsonl"));
    let intake = match sid {
        MAIN_SID => Some(main_intake_with_pulse(&cwd, &transcript)),
        LIBRARIAN_SID => librarian_intake(),
        _ => None,
    };
    let Some(intake) = intake else { return "left alone: its brief is missing".into() };
    // asked, and the brief written, while the running session is still there to be left alone
    if let Err(why) = could_start(sid, &cwd, control_plane_up()) {
        return format!("left alone: it could not be started again ({why})");
    }
    if !write_intake(&cwd, &intake) {
        return "left alone: its brief could not be written".into();
    }
    if !still_quiet(app, sid) {
        return format!("{NOT_NOW}: something reached it while its brief was built");
    }
    end_session(app, sid); // its killed child lets go of the transcript before the move
    let attempt = StartAttempt::begin(app, sid);
    // D727: why it goes fresh, read before `fresh_on_spawn` spends the marker
    let why = fs::read_to_string(fresh_start::marker_path(&data_dir(), sid)).unwrap_or_default();
    let went_fresh = fresh_on_spawn(sid, &cwd);
    if went_fresh {
        // D727: the pane says it went fresh, why, and where the thread is: written onto the old screen before the new child exists,
        // so the pane's kept screen (ui/term.js `resetForReopen`) holds it above the divider, under the last reply
        let attic = sync_launch::attic_for(Path::new(&home()), &encode_cwd(&cwd), sid, "").parent().map(Path::to_path_buf).unwrap_or_default();
        let _ = app.emit("pty-output", PtyChunk { pane: sid.to_string(), data: fresh_start::fresh_notice(&why, &attic).into_bytes() });
    }
    // D739: the kept screen. The pane holds the new child's first bytes from here until pane-reopened resets it, so the clear those
    // bytes begin with never lands on the last reply (ui/term.js `onPaneRespawning`); after the notice, which belongs above the divider.
    let _ = app.emit("pane-respawning", serde_json::json!({ "pane": sid }));
    let resume = transcript.exists();
    ensure_tailer(app, sid, &cwd);
    let (out, failed) = match spawn_claude_pane(app.clone(), sid.to_string(), cwd.clone(), resume, true)
        .or_else(|why| fresh_after_refusal(app, sid, &cwd, true, why))
    {
        Ok(session) => {
            let came_back = session.resumed;
            app.state::<Inbox>().restart_wait(sid, Instant::now());
            insert_pane(&app.state::<Panes>(), sid.to_string(), session);
            attempt.landed();
            new_session_for(sid);
            let shut = closed_while_starting(app, sid, &claim);
            if !shut {
                let _ = app.emit("pane-reopened", reopened_payload(sid, came_back));
            }
            let out = if shut { "its pane was closed while it was starting, so it was ended".to_string() } else if went_fresh { "started fresh; its thread is in the attic".to_string() } else if came_back { "the move failed, so it RESUMED".to_string() } else { "the move failed and its thread was refused, so it started fresh".to_string() };
            (out, false)
        }
        Err(e) => {
            drop(attempt); // the thread, the marker and the waiting messages, before the hold on the seat is let go
            (format!("the respawn FAILED: {e}; its thread and its marker are back where they were and what waits is kept: ↻ or its tab starts it"), true)
        }
    };
    drop(hold);
    if failed {
        // D739: the pane let go of its hold, back to dead with its ↻ (ui/term.js `onPaneExit`), so nothing stays held for a child that never came
        let _ = app.emit("pane-exit", serde_json::json!({ "pane": sid, "code": serde_json::Value::Null, "action": "reopen_failed" }));
    }
    out
}

/// L370 piece 8: a ring to a seat being started again (`respawning`) is held in its inbox, delivered when the new session is ready,
/// as the D424 reopen holds one. L371: it holds exactly what the pure `ring_door` decided is Hold (kept for the next start if
/// this one fails); None for any other door, and the ring goes on to the delivery gate.
fn hold_for_respawn(app: &AppHandle, door: RingDoor, dest: &str, msg: &str, preview: &str) -> Option<String> {
    if door != RingDoor::Hold {
        return None;
    }
    let depth = app.state::<Inbox>().push(dest, msg.to_string(), preview.to_string(), Instant::now());
    chair_audit(app, format!("QUEUED -> {} ({depth} waiting, it is being started again): {preview}", short_id(dest)));
    Some(format!("queued for {} — it is being started again; it delivers when the new session is ready", short_id(dest)))
}

/// LAP CLOSE and Harmonia's own LANDING RING retire Harmonia: a `chain: filed` row in `lap.jsonl` newer than Harmonia's session
/// (`fresh_start::filed_after`), or the marker its landing ring wrote (`harmonia_call_librarian_exec`, before the queue return). No builder
/// ring path is involved (`pane_call_chair_exec`, `pane_call_librarian_exec`), so whether the landing ring is delivered or held
/// cannot stop the retire. One thread per app run. On a filed lap it writes the marker at once (so a closed app still wakes Harmonia
/// fresh); on either trigger it waits for Harmonia's turn-end gate (`harmonia_respawn_gate`), and starts it fresh.
///
/// THE GATE, the fixed seats' turn-end gate (as the chair's and the librarian's hand-off watch reads it, less the composer): idle by its own
/// Stop stamp, nothing waiting in its inbox, and no background task still open in its transcript. A hand-back that drains into
/// Harmonia after the marker starts the next landing, whose background run outlives the turn; not met, the marker stands and the
/// next tick looks again.
fn harmonia_respawn_gate(ready: bool, inbox: usize, open_tasks: usize) -> bool {
    ready && inbox == 0 && open_tasks == 0
}

fn start_harmonia_lap_close_watch(app: AppHandle) {
    static STARTED: std::sync::OnceLock<()> = std::sync::OnceLock::new();
    if STARTED.set(()).is_err() {
        return;
    }
    let mut left = String::new(); // the last reason it was left alone: said once, not at every tick
    // the ledger is over a megabyte and only grows: it is read and parsed again only when its time or size has changed
    let mut read_at: Option<(SystemTime, u64)> = None;
    let mut rows: Vec<serde_json::Value> = Vec::new();
    std::thread::spawn(move || loop {
        std::thread::sleep(CLOSE_SMALL_POLL);
        if !harvest_guard::recover(app.state::<Panes>().0.lock()).contains_key(HARMONIA_SID) {
            continue;
        }
        // the same off switch as the chair's and the librarian's watch: `"intake": "full"` stops the lap-close retire
        if !fresh_start::enabled(fs::read_to_string(config_path()).ok().as_deref()) {
            continue;
        }
        // an unreadable ledger is no filed lap, and the landing marker below still counts
        let ledger = data_dir().join("lap.jsonl");
        // taken before the read, so a row that lands between the two is read again at the next tick
        let now_at = fs::metadata(&ledger).ok().and_then(|m| Some((m.modified().ok()?, m.len())));
        if now_at.is_none() || now_at != read_at {
            let text = fs::read_to_string(&ledger);
            read_at = if text.is_ok() { now_at } else { None };
            rows = text
                .map(|text| text.lines().filter(|l| !l.trim().is_empty()).filter_map(|l| serde_json::from_str(l).ok()).collect())
                .unwrap_or_default();
        }
        let why = match fresh_start::filed_after(&rows, HARMONIA_SINCE.load(Ordering::SeqCst), SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)) {
            Some(lap) => {
                let _ = fresh_start::mark(&data_dir(), HARMONIA_SID, &format!("lap close: {lap} filed"));
                format!("at lap close ({lap} filed)")
            }
            // written by its own landing ring (`harmonia_call_librarian_exec`)
            None if fresh_start::marker_path(&data_dir(), HARMONIA_SID).exists() => "after its landing ring".to_string(),
            None => continue,
        };
        if pane_state(&app.state::<PaneEmus>(), HARMONIA_SID).0 != PaneGate::Ready {
            continue; // the marker stands; a busy turn's tail is not read
        }
        let inbox = app.state::<Inbox>().depth(HARMONIA_SID);
        // the tail is read only with the inbox empty; an unreadable tail is not a clear one, so the marker stands
        let open = if inbox == 0 {
            let Some(tail) = close_small_tail(&app, HARMONIA_SID) else { continue };
            cut_at_handback::open_background_tasks(&tail).len()
        } else {
            0
        };
        if !harmonia_respawn_gate(true, inbox, open) {
            continue; // the marker stands; Harmonia is retired at the first tick the gate holds, or at its next spawn
        }
        let outcome = harmonia_respawn_fresh(&app);
        if outcome.starts_with("left alone") {
            if outcome != left {
                chair_audit(&app, format!("Harmonia could not go fresh {why}: {outcome}; the marker stands and the watch tries again"));
                left = outcome;
            }
            continue;
        }
        left.clear();
        if outcome.starts_with("the respawn FAILED") {
            chair_audit(&app, format!("Harmonia did not go fresh {why}: {outcome}"));
        } else {
            chair_audit(&app, format!("Harmonia went fresh {why}: {outcome}"));
        }
    });
}

/// End Harmonia's session and start it fresh on its fixed id: the old child leaves the map and is killed, the intake is rewritten,
/// the marker moves its transcript to the attic, and the new child goes in (`builder_respawn_fresh`'s sequence; no second tailer).
fn harmonia_respawn_fresh(app: &AppHandle) -> String {
    let Some(claim) = claim_start(HARMONIA_SID) else { return "left alone: another start of it is under way".into() };
    let hold = SeatHold::on(HARMONIA_SID); // before its brief is built, as `fixed_seat_respawn_fresh`
    let Some(intake) = harmonia_intake() else { return "left alone: Harmonia's core is missing; the marker stands".into() };
    let cwd = harmonia_cwd();
    if let Err(why) = could_start(HARMONIA_SID, &cwd, control_plane_up()) {
        return format!("left alone: it could not be started again ({why})");
    }
    if !write_intake(&cwd, &intake) {
        return "left alone: its brief could not be written".into();
    }
    if !still_quiet(app, HARMONIA_SID) {
        return "left alone: something reached it while its brief was built".into();
    }
    end_session(app, HARMONIA_SID);
    let attempt = StartAttempt::begin(app, HARMONIA_SID);
    let went_fresh = fresh_on_spawn(HARMONIA_SID, &cwd);
    // D739: the kept screen, as `fixed_seat_respawn_fresh` tells it: the pane holds the new child's first bytes until pane-reopened
    let _ = app.emit("pane-respawning", serde_json::json!({ "pane": HARMONIA_SID }));
    let resume = pane_jsonl(HARMONIA_SID, &cwd).exists();
    ensure_tailer(app, HARMONIA_SID, &cwd);
    let out = match spawn_claude_pane(app.clone(), HARMONIA_SID.to_string(), cwd.clone(), resume, true)
        .or_else(|why| fresh_after_refusal(app, HARMONIA_SID, &cwd, true, why))
    {
        Ok(session) => {
            let came_back = session.resumed;
            app.state::<Inbox>().restart_wait(HARMONIA_SID, Instant::now());
            insert_pane(&app.state::<Panes>(), HARMONIA_SID.to_string(), session);
            attempt.landed();
            new_session_for(HARMONIA_SID);
            harmonia_session_began();
            let shut = closed_while_starting(app, HARMONIA_SID, &claim);
            if !shut {
                let _ = app.emit("pane-reopened", reopened_payload(HARMONIA_SID, came_back));
            }
            if shut { "its pane was closed while it was starting, so it was ended".to_string() } else if went_fresh { "started fresh; Harmonia's thread is in the attic".to_string() } else if came_back { "the move failed, so Harmonia RESUMED".to_string() } else { "the move failed and the thread was refused, so Harmonia started fresh".to_string() }
        }
        Err(e) => {
            drop(attempt); // the thread, the marker and the waiting messages, before the hold on the seat is let go
            let _ = app.emit("pane-exit", serde_json::json!({ "pane": HARMONIA_SID, "code": serde_json::Value::Null, "action": "reopen_failed" }));
            format!("the respawn FAILED: {e}; Harmonia's thread and its marker are back where they were and what waits is kept: ↻ or its tab starts it")
        }
    };
    drop(hold);
    out
}

/// Wake the Librarian. Deliberately NOT given the deck or the resonance window that a working
/// sibling gets: this seat reads from disk on demand and its context is for holding, not for
/// carrying a pre-chewed selection someone else made.
#[tauri::command]
fn spawn_librarian(
    app: AppHandle,
    panes: State<Panes>,
    cost: State<Cost>,
    board: State<Board>,
    roles: State<PaneRoles>,
    names: State<PaneNames>,
) -> Result<SiblingInfo, String> {
    let _claim = claim_start(LIBRARIAN_SID).ok_or_else(|| being_started("the Librarian", "awake"))?;
    // L374 (2): a dead child in the map is not awake (its exit recorded, nothing reopening it): the spawn takes the seat over
    let in_map = harvest_guard::recover(panes.0.lock()).contains_key(LIBRARIAN_SID);
    if seat_awake(in_map, exit_gate_for(&app, LIBRARIAN_SID)) {
        return Err("the Librarian is already awake".into());
    }
    let intake = librarian_intake()
        .ok_or("LIBRARIAN.md is missing -- refusing to wake a librarian with no brief")?;
    let cwd = librarian_cwd();
    let transcript = PathBuf::from(home())
        .join(".claude")
        .join("projects")
        .join(encode_cwd(&cwd))
        .join(format!("{LIBRARIAN_SID}.jsonl"));
    let attempt = StartAttempt::begin(&app, LIBRARIAN_SID);
    withdraw_hand_off_at_launch(LIBRARIAN_SID); // D740: a marker the last app run left is not read as a hand-off
    if write_seat_intake(&app, LIBRARIAN_SID, &cwd, &intake) {
        fresh_on_spawn(LIBRARIAN_SID, &cwd); // L368 piece 2, as in spawn_third_place
    }
    let resume = transcript.exists();
    let session = spawn_claude_pane(app.clone(), LIBRARIAN_SID.to_string(), cwd.clone(), resume, true)
        .or_else(|why| fresh_after_refusal(&app, LIBRARIAN_SID, &cwd, true, why))?;
    app.state::<Inbox>().restart_wait(LIBRARIAN_SID, Instant::now()); // what waited through a failed start waits for this child
    start_tailer(app.clone(), LIBRARIAN_SID.to_string(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, LIBRARIAN_SID.to_string(), session);
    attempt.landed();
    harvest_guard::recover(roles.0.lock()).insert(LIBRARIAN_SID.to_string(), "librarian".to_string());
    harvest_guard::recover(names.0.lock()).insert("LIB".to_string(), LIBRARIAN_SID.to_string());
    start_fixed_seat_hand_off_watch(app, LIBRARIAN_SID); // D739: it goes fresh after its own hand-off (its ring to the chair)
    Ok(SiblingInfo { pane: LIBRARIAN_SID.to_string(), cwd, role: "librarian".to_string() })
}

#[tauri::command]
fn spawn_main(
    app: AppHandle,
    panes: State<Panes>,
    cost: State<Cost>,
    board: State<Board>,
    roles: State<PaneRoles>,
    names: State<PaneNames>,
) -> Result<SiblingInfo, String> {
    let _claim = claim_start(MAIN_SID).ok_or_else(|| being_started("the Main instance", "awake"))?;
    // L374 (2): a dead child in the map is not awake (its exit recorded, nothing reopening it): the spawn takes the seat over
    let in_map = harvest_guard::recover(panes.0.lock()).contains_key(MAIN_SID);
    if seat_awake(in_map, exit_gate_for(&app, MAIN_SID)) {
        return Err("the Main instance is already awake".into());
    }
    let cwd = main_cwd();
    let transcript = PathBuf::from(home())
        .join(".claude")
        .join("projects")
        .join(encode_cwd(&cwd))
        .join(format!("{MAIN_SID}.jsonl"));
    let intake = main_intake_with_pulse(&cwd, &transcript);
    // the room is refreshed into CLAUDE.md each launch; --resume continues the same conversation
    let attempt = StartAttempt::begin(&app, MAIN_SID);
    withdraw_hand_off_at_launch(MAIN_SID); // D740: a marker the last app run left is not read as a hand-off
    if write_seat_intake(&app, MAIN_SID, &cwd, &intake) {
        fresh_on_spawn(MAIN_SID, &cwd); // L368 piece 2, as in spawn_third_place
    }
    let resume = transcript.exists(); // first wake = new session; thereafter = resume the same one
    let session = spawn_claude_pane(app.clone(), MAIN_SID.to_string(), cwd.clone(), resume, true)
        .or_else(|why| fresh_after_refusal(&app, MAIN_SID, &cwd, true, why))?;
    app.state::<Inbox>().restart_wait(MAIN_SID, Instant::now()); // what waited through a failed start waits for this child
    start_tailer(app.clone(), MAIN_SID.to_string(), cwd.clone(), cost.0.clone(), board.0.clone());
    insert_pane(&panes, MAIN_SID.to_string(), session);
    attempt.landed();
    harvest_guard::recover(roles.0.lock()).insert(MAIN_SID.to_string(), "main".to_string());
    harvest_guard::recover(names.0.lock()).insert("M".to_string(), MAIN_SID.to_string()); // committee can target 'M'
    start_fixed_seat_hand_off_watch(app, MAIN_SID); // D739: it goes fresh after its own hand-off (its dispatch)
    Ok(SiblingInfo { pane: MAIN_SID.to_string(), cwd, role: "main".to_string() })
}

// remove a body's sandbox on close (git worktree remove, or rm the throwaway dir)
fn cleanup_sandbox(sandboxes: &State<PaneSandboxes>, pane: &str) {
    if let Some((path, is_wt, parent)) = harvest_guard::recover(sandboxes.0.lock()).remove(pane) {
        if is_wt {
            let _ = Command::new("git").arg("-C").arg(&parent)
                .args(["worktree", "remove", "--force", &path])
                .creation_flags(NO_WINDOW).stdout(Stdio::null()).stderr(Stdio::null()).status();
        } else {
            let _ = fs::remove_dir_all(&path);
        }
    }
}

#[tauri::command]
fn pty_write(panes: State<Panes>, pane: String, data: String) {
    unsent::typed(&pane, &data);
    if let Some(s) = harvest_guard::recover(panes.0.lock()).get(&pane) {
        s.input.type_keys(data);
    }
}

#[tauri::command]
fn pty_resize(panes: State<Panes>, emus: State<PaneEmus>, pane: String, rows: u16, cols: u16) {
    if let Some(s) = harvest_guard::recover(panes.0.lock()).get(&pane) {
        let _ = s.master.resize(PtySize { rows, cols, pixel_width: 0, pixel_height: 0 });
    }
    // keep the emulator's grid matched to the PTY, else extraction misrenders after a resize
    if let Some(emu) = harvest_guard::recover(emus.0.lock()).get(&pane) {
        harvest_guard::recover(emu.lock()).parser.set_size(rows, cols);
    }
}

#[tauri::command]
fn pty_kill(app: AppHandle, panes: State<Panes>, sandboxes: State<PaneSandboxes>, pane: String) {
    note_closed(&pane); // before the session is taken: a start still under way ends what it puts in after this
    if let Some(mut s) = harvest_guard::recover(panes.0.lock()).remove(&pane) {
        let _ = s.killer.kill();
    }
    refuse_waiting_at_close(&app, &pane);
    cleanup_sandbox(&sandboxes, &pane); // remove the throwaway worktree/dir if this was a body
    // drop the own-capture log unless this pane is kept (persistence needs its history) or is a
    // fixed seat — ALL of them, not Main alone; see `is_kept_or_fixed`
    set_aside_capture_unless_kept(&pane);
}

/// Is this exit from a child that is no longer the pane's? True when the pane is being started again (`reopening`), or the map
/// already holds a session for it with a different pid. Pure over its inputs (`replaced_child_from`).
fn exit_of_replaced_child(app: &AppHandle, pane: &str, pid: Option<u32>) -> bool {
    let restarting = harvest_guard::recover(reopening().lock()).contains(pane);
    let held = app.try_state::<Panes>().and_then(|p| harvest_guard::recover(p.0.lock()).get(pane).map(|s| s.pid));
    replaced_child_from(restarting, held, pid)
}
fn replaced_child_from(restarting: bool, held: Option<Option<u32>>, pid: Option<u32>) -> bool {
    restarting || matches!(held, Some(h) if h != pid)
}

/// A reopen resumes only a session whose transcript is on disk. After a retire the transcript is in the attic until the fresh
/// session writes its first record; `--resume` then is refused by claude and the seat cannot be started (2026-12-14 17:20, D).
fn reopen_resumes(pane: &str, cwd: &str) -> bool {
    pane_jsonl(pane, cwd).exists()
}

/// What the UI is told when a pane's new session is in: the pane, and whether the spawn resumed its conversation (Claude Code then
/// prints the earlier chat itself) or started fresh. One shape for every reopen: the automatic one, and a seat going fresh.
fn reopened_payload(pane: &str, resume: bool) -> serde_json::Value {
    serde_json::json!({ "pane": pane, "resume": resume })
}

/// L374 (2): is a fixed seat awake, for its spawn command? A child in the map is awake unless the exit gate refuses for it (its exit
/// is recorded under the pid the map holds and nothing is reopening it): a dead child does not answer "already awake".
fn seat_awake(in_map: bool, gate: pane_exit::ExitGate) -> bool {
    in_map && !matches!(gate, pane_exit::ExitGate::Refuse(_))
}

// crash-recovery: relaunch a dead pane against the SAME session via --resume (same
// transcript continues, and its reader, kept or started again by `ensure_tailer`, catches its turns) — or fresh on the same id
// when there is no transcript.
#[tauri::command]
fn pty_reopen(app: AppHandle, panes: State<Panes>, pane: String, cwd: String) -> Result<bool, String> {
    let resolved_cwd = if cwd.trim().is_empty() { home() } else { cwd };
    let claim = claim_start(&pane).ok_or("pane already running: it is being started")?;
    // a session whose process is there and whose end was not recorded is running: it is not replaced
    let pid = harvest_guard::recover(panes.0.lock()).get(&pane).and_then(|s| s.pid);
    if seat_awake(pid.and_then(proc_info).is_some(), exit_gate_for(&app, &pane)) {
        return Err("pane already running".into());
    }
    let skip_perms = !keeps_prompts(&resolved_cwd);
    let attempt = StartAttempt::begin(&app, &pane);
    let resume = reopen_resumes(&pane, &resolved_cwd);
    // a reader that ended while the pane was closed is started again here; one still running is kept, and no second one starts
    ensure_tailer(&app, &pane, &resolved_cwd);
    let session = spawn_claude_pane(app.clone(), pane.clone(), resolved_cwd.clone(), resume, skip_perms)
        .or_else(|why| fresh_after_refusal(&app, &pane, &resolved_cwd, skip_perms, why))?;
    let came_back = session.resumed;
    // D424 (P items 2, 5): the held messages wait for THIS child, and once it is in, the dead child's exit and its last
    // ready stamp stop counting for the pane
    app.state::<Inbox>().restart_wait(&pane, Instant::now());
    insert_pane(&panes, pane.clone(), session);
    attempt.landed();
    new_session_for(&pane);
    if closed_while_starting(&app, &pane, &claim) {
        return Err("the pane was closed while it was starting, so it was ended".into());
    }
    Ok(came_back)
}

/// D424: a new session is in for this pane (the automatic reopen or the ↻): drop its exit, record the reopen time.
fn new_session_for(pane: &str) {
    let now_ms = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    pane_exit::on_new_session(&mut harvest_guard::recover(pane_exits().lock()), &mut harvest_guard::recover(reopened_at().lock()), pane, now_ms);
}

/// D143: the exits this app run has seen, by pane, keyed to the child's pid (pane_exit::liveness reads it), and the
/// fixed seats that have had their ONE automatic reopen.
static PANE_EXITS: std::sync::OnceLock<Mutex<HashMap<String, pane_exit::PaneExit>>> = std::sync::OnceLock::new();
static AUTO_REOPENED: std::sync::OnceLock<Mutex<HashSet<String>>> = std::sync::OnceLock::new();
fn pane_exits() -> &'static Mutex<HashMap<String, pane_exit::PaneExit>> {
    PANE_EXITS.get_or_init(|| Mutex::new(HashMap::new()))
}

/// D424: the panes whose one automatic reopen is under way (the gate holds their messages rather than refusing them),
/// and when each pane was last reopened automatically (a ready stamp older than that is the dead child's).
static REOPENING: std::sync::OnceLock<Mutex<HashSet<String>>> = std::sync::OnceLock::new();
static REOPENED_AT: std::sync::OnceLock<Mutex<HashMap<String, u64>>> = std::sync::OnceLock::new();
fn reopening() -> &'static Mutex<HashSet<String>> {
    REOPENING.get_or_init(|| Mutex::new(HashSet::new()))
}
fn reopened_at() -> &'static Mutex<HashMap<String, u64>> {
    REOPENED_AT.get_or_init(|| Mutex::new(HashMap::new()))
}

/// D424: what kind of seat this is for reopening, and the folder it resumes in. A fixed seat resumes in its own folder; a
/// committee pane in the folder its kept-pane record holds (the record `resume_pane` restores it from at launch); a
/// committee pane with no record, and every human pane, has nowhere the app may resume it and is left to the ↻.
fn reopen_seat(fixed_cwd: Option<String>, role: &str, kept: &[KeptPane], pane: &str) -> (pane_exit::Seat, Option<String>) {
    if let Some(cwd) = fixed_cwd {
        return (pane_exit::Seat::Fixed, Some(cwd));
    }
    match kept.iter().find(|k| k.pane == pane) {
        Some(k) if role == "committee" && !k.cwd.trim().is_empty() => (pane_exit::Seat::Committee, Some(k.cwd.clone())),
        _ => (pane_exit::Seat::Human, None),
    }
}

/// D424: the exit half of the delivery gate for this pane, from the exit record, the reopens under way and the pid the
/// map holds now.
fn exit_gate_for(app: &AppHandle, pane: &str) -> pane_exit::ExitGate {
    let held = app.try_state::<Panes>().and_then(|p| harvest_guard::recover(p.0.lock()).get(pane).map(|s| s.pid));
    // down because its last start failed: what waits for it is held for the next one
    if held_for_next_start(pane, held.is_some()) {
        return pane_exit::ExitGate::AwaitReopen;
    }
    let current_pid = held.flatten();
    pane_exit::exit_gate(&harvest_guard::recover(pane_exits().lock()), &harvest_guard::recover(reopening().lock()), pane, current_pid)
}

/// D424: a message refused in the queue is told to its sender, read from the app's own provenance label. The note is
/// queued like any message, so it waits for the sender's own ready signal, and it carries no sender of its own.
fn tell_refused_sender(app: &AppHandle, pane: &str, text: &str, note: String) {
    let who = match pane_exit::refusal_recipient(text) {
        pane_exit::Recipient::Tell(who) => who,
        pane_exit::Recipient::NotTold(letter) => {
            chair_audit(app, format!("REFUSAL NOT TOLD -> pane:{letter}: a lettered sender is not routed to until its mount letter maps to a pane id (the letters are crossed today, D423); the REFUSED row above, for {}, is the record", short_id(pane)));
            return;
        }
        pane_exit::Recipient::Nobody => return,
    };
    let to = match resolve_pane(&app.state::<Panes>(), &app.state::<PaneNames>(), who) {
        Ok(t) => t,
        Err(err) => {
            chair_audit(app, format!("REFUSAL NOT TOLD -> {who}: the sender of the refused message to {} was not found ({err}); the board row above is the only record", short_id(pane)));
            return;
        }
    };
    let preview = format!("refused: your message to {}", short_id(pane));
    let depth = app.state::<Inbox>().push(&to, note, preview.clone(), Instant::now());
    chair_audit(app, format!("QUEUED -> {} ({} waiting, the app's refusal note): {}", short_id(&to), depth, preview));
}

/// The fixed seats, and the folder each one runs in — the same folders their spawn_* commands use.
fn fixed_seat_cwd(pane: &str) -> Option<String> {
    match pane {
        MAIN_SID => Some(main_cwd()),
        LIBRARIAN_SID => Some(librarian_cwd()),
        THIRD_PLACE_SID => Some(third_place_cwd()),
        HARMONIA_SID => Some(harmonia_cwd()),
        _ => None,
    }
}

/// D143: a pane's claude child has exited. Called by its waiter thread, after `pty-exit`. An exit the app caused (the
/// session is no longer the map's, or the Leave has begun) is not news and does nothing. Any other is recorded, posted
/// to the board, and told to the UI (`pane-exit`); a fixed seat's first one is reopened once, with --resume, through
/// the same spawn + insert that ↻ uses (`pty_reopen`), and the UI is told `pane-reopened` so it resets the terminal
/// and sends the new PTY its size.
fn on_pane_exit(app: &AppHandle, pane: &str, pid: Option<u32>, code: Option<u32>) {
    let still_ours = pid.is_some()
        && LEAVE_PHASE.load(Ordering::SeqCst) == LEAVE_IDLE
        && app.try_state::<Panes>().is_some_and(|p| harvest_guard::recover(p.0.lock()).get(pane).is_some_and(|s| s.pid == pid));
    // D694: the native door's token goes with the child that wrote it, before anything below can return; kept only when the map
    // already holds a newer child (a respawn's late exit), whose own file it is.
    let held = app.try_state::<Panes>().map(|p| harvest_guard::recover(p.0.lock()).get(pane).map(|s| s.pid)).unwrap_or(None);
    if native_door::forget_on_exit(held, pid) {
        if let Some(token) = native_door::token_path(&data_dir(), pane) {
            let _ = fs::remove_file(&token);
        }
    }
    let role = pane_role(app, pane);
    let (seat, cwd) = reopen_seat(fixed_seat_cwd(pane), &role, &read_kept(), pane);
    let action = pane_exit::decide(
        still_ours,
        seat,
        pane,
        &mut harvest_guard::recover(AUTO_REOPENED.get_or_init(|| Mutex::new(HashSet::new())).lock()),
    );
    let Some(row) = pane_exit::exited_row(short_id(pane), &role, code, action) else {
        return;
    };
    let at_ms = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0);
    let claim = if action == pane_exit::ExitAction::ReopenOnce { claim_start(pane) } else { None };
    // D424: a reopen is marked under way BEFORE the exit is recorded, so the gate never sees this exit without it and
    // refuses a message that should wait for the reopened child.
    if claim.is_some() {
        harvest_guard::recover(reopening().lock()).insert(pane.to_string());
    }
    harvest_guard::recover(pane_exits().lock()).insert(pane.to_string(), pane_exit::PaneExit { pid, code, at_ms });
    plog(&row);
    chair_audit(app, row);
    let told = match action {
        pane_exit::ExitAction::ReopenOnce => "reopening",
        pane_exit::ExitAction::ExitedAgain => "exited_again",
        _ => "prompt",
    };
    let _ = app.emit("pane-exit", serde_json::json!({ "pane": pane, "code": code, "action": told }));
    if action != pane_exit::ExitAction::ReopenOnce {
        return;
    }
    let (Some(claim), Some(cwd)) = (claim, cwd) else {
        plog(&format!("reopen of pane={pane} not made here: another start of it is under way"));
        return;
    };
    let who = if pane == THIRD_PLACE_SID { "the Third Place".to_string() } else { short_id(pane).to_string() };
    harvest_guard::recover(reopened_at().lock()).insert(pane.to_string(), at_ms);
    let skip_perms = !keeps_prompts(&cwd);
    let attempt = StartAttempt::begin(app, pane);
    let resume = reopen_resumes(pane, &cwd);
    ensure_tailer(app, pane, &cwd);
    let reopened = spawn_claude_pane(app.clone(), pane.to_string(), cwd.clone(), resume, skip_perms)
        .or_else(|why| fresh_after_refusal(app, pane, &cwd, skip_perms, why));
    match reopened {
        Ok(session) => {
            let came_back = session.resumed;
            // the messages held across the reopen wait for THIS child from now; restarted before the new pid lands, so
            // no drain tick can read the new child open with the old clock
            app.state::<Inbox>().restart_wait(pane, Instant::now());
            insert_pane(&app.state::<Panes>(), pane.to_string(), session);
            attempt.landed();
            new_session_for(pane);
            harvest_guard::recover(reopening().lock()).remove(pane);
            if closed_while_starting(app, pane, &claim) {
                return;
            }
            let how = if came_back { "resumed the same session" } else { "no transcript it could resume, so started fresh on the same id" };
            chair_audit(app, format!("pane REOPENED -> {who}: {how}, once, automatically"));
            let _ = app.emit("pane-reopened", reopened_payload(pane, came_back));
        }
        Err(e) => {
            // the dead child leaves the map, so the seat reads as down after a failed start, as every other failed start leaves it
            harvest_guard::recover(app.state::<Panes>().0.lock()).remove(pane);
            drop(attempt);
            harvest_guard::recover(reopening().lock()).remove(pane);
            chair_audit(app, format!("pane REOPEN FAILED -> {who}: {e} — ↻ on its pane retries it by hand"));
            let _ = app.emit("pane-exit", serde_json::json!({ "pane": pane, "code": code, "action": "reopen_failed" }));
        }
    }
}

fn pane_role(app: &AppHandle, pane: &str) -> String {
    harvest_guard::recover(app.state::<PaneRoles>().0.lock()).get(pane).cloned().unwrap_or_else(|| "human".to_string())
}

/// L368 piece 2: end a retired builder's session and start it on the SAME id in its own folder, so it keeps its letter (letters are
/// keyed by pane id and never recycle). The reopen sequence `on_pane_exit` uses, with the retire in the middle: the old child leaves
/// the map before it is killed (so its exit is not news), the marker moves its transcript to the attic, the intake is rewritten as
/// a resumed seat's (`resumed_intake`: the room, with no screen baked in), and the new child goes in. Ok(false): the move failed and
/// the seat resumed its own conversation instead.
fn builder_respawn_fresh(app: &AppHandle, pane: &str, cwd: &str) -> Result<bool, String> {
    let Some(claim) = claim_start(pane) else { return Err("left running as it was: another start of it is under way".into()) };
    could_start(pane, cwd, control_plane_up()).map_err(|why| format!("left running as it was: it could not be started again ({why})"))?;
    if !resumed_intake(pane, cwd) && is_managed_cwd(cwd) {
        return Err("left running as it was: its brief could not be written".into());
    }
    harvest_guard::recover(reopening().lock()).insert(pane.to_string());
    end_session(app, pane); // the killed child lets go of its transcript before the move
    let attempt = StartAttempt::begin(app, pane);
    let went_fresh = fresh_on_spawn(pane, cwd);
    // D740 (E's finding 3): the kept screen for a builder too; the pane holds the new child's first bytes until pane-reopened resets it
    let _ = app.emit("pane-respawning", serde_json::json!({ "pane": pane }));
    let resume = pane_jsonl(pane, cwd).exists();
    ensure_tailer(app, pane, cwd);
    let spawned = spawn_claude_pane(app.clone(), pane.to_string(), cwd.to_string(), resume, !keeps_prompts(cwd))
        .or_else(|why| fresh_after_refusal(app, pane, cwd, !keeps_prompts(cwd), why));
    let out = match spawned {
        Ok(session) => {
            let came_back = session.resumed;
            app.state::<Inbox>().restart_wait(pane, Instant::now());
            insert_pane(&app.state::<Panes>(), pane.to_string(), session);
            attempt.landed();
            new_session_for(pane);
            if closed_while_starting(app, pane, &claim) {
                Err("its pane was closed while it was starting, so it was ended".to_string())
            } else {
                let _ = app.emit("pane-reopened", reopened_payload(pane, came_back));
                Ok(went_fresh)
            }
        }
        Err(e) => {
            drop(attempt); // the thread, the marker and the waiting messages, before the hold on the pane is let go
            // the pane lets go of its hold, back to dead with its ↻ (ui/term.js `onPaneExit`)
            let _ = app.emit("pane-exit", serde_json::json!({ "pane": pane, "code": serde_json::Value::Null, "action": "reopen_failed" }));
            Err(format!("its fresh start failed: {e}; its thread is back where it was and what waits for it is kept, and ↻ on its pane starts it"))
        }
    };
    harvest_guard::recover(reopening().lock()).remove(pane);
    out
}

// ---- a start that fails, or is asked for twice, loses nothing ----
//
// Every path that starts a seat on an id it already has holds two guards. The CLAIM (`claim_start`) lets one start of a pane run at a
// time and remembers a close that comes meanwhile. The ATTEMPT (`StartAttempt`) is opened before anything of the seat's is moved, and
// closed by `landed` once the new session is in the pane map; dropped any other way (an error, an early return, a panic) it puts the
// conversation and the fresh-start marker back and keeps the waiting messages for the next start.

static STARTING: std::sync::OnceLock<Mutex<HashMap<String, bool>>> = std::sync::OnceLock::new();
fn starting() -> &'static Mutex<HashMap<String, bool>> {
    STARTING.get_or_init(|| Mutex::new(HashMap::new()))
}

/// One pane's start, while it is under way. None from `claim_start` means another start of the same pane holds it.
struct StartClaim {
    pane: String,
}
fn claim_start(pane: &str) -> Option<StartClaim> {
    let mut m = harvest_guard::recover(starting().lock());
    if m.contains_key(pane) {
        return None;
    }
    m.insert(pane.to_string(), false);
    Some(StartClaim { pane: pane.to_string() })
}
impl StartClaim {
    /// Was the pane closed since this start began?
    fn closed(&self) -> bool {
        closed_meanwhile(&self.pane)
    }
}
impl Drop for StartClaim {
    fn drop(&mut self) {
        harvest_guard::recover(starting().lock()).remove(&self.pane);
    }
}
/// The pane is being closed. Said before its session is taken out of the map, so a start that inserts one after that sees it.
fn note_closed(pane: &str) {
    if let Some(closed) = harvest_guard::recover(starting().lock()).get_mut(pane) {
        *closed = true;
    }
}
fn closed_meanwhile(pane: &str) -> bool {
    harvest_guard::recover(starting().lock()).get(pane).copied().unwrap_or(false)
}
fn start_under_way(pane: &str) -> bool {
    harvest_guard::recover(starting().lock()).contains_key(pane)
}
/// The refusal of a second start. It holds the words the page reads as "this seat is up" (ui/term.js `alreadyRunning`).
fn being_started(who: &str, how: &str) -> String {
    format!("{who} is already {how}: it is being started")
}

/// What a start has set aside so far: each conversation file (from, to), and the fresh-start marker it spent with the time it was written.
#[derive(Default)]
struct SetAside {
    files: Vec<(PathBuf, PathBuf)>,
    marker: Option<(String, SystemTime)>,
}
static SET_ASIDE: std::sync::OnceLock<Mutex<HashMap<String, SetAside>>> = std::sync::OnceLock::new();
fn set_aside() -> &'static Mutex<HashMap<String, SetAside>> {
    SET_ASIDE.get_or_init(|| Mutex::new(HashMap::new()))
}
static START_FAILED: std::sync::OnceLock<Mutex<HashSet<String>>> = std::sync::OnceLock::new();
fn failed_starts() -> &'static Mutex<HashSet<String>> {
    START_FAILED.get_or_init(|| Mutex::new(HashSet::new()))
}
/// The panes whose fresh-start marker a failed start put back.
static PUT_BACK: std::sync::OnceLock<Mutex<HashSet<String>>> = std::sync::OnceLock::new();
fn markers_put_back() -> &'static Mutex<HashSet<String>> {
    PUT_BACK.get_or_init(|| Mutex::new(HashSet::new()))
}

/// The fresh-start marker read and spent, the conversation moved, and both remembered so a failed start can put them back. True when the
/// seat goes fresh.
fn fresh_in(data: &Path, home_dir: &Path, pane: &str, cwd: &str) -> bool {
    let m = fresh_start::marker_path(data, pane);
    let marker = fs::metadata(&m).and_then(|x| x.modified()).ok().map(|t| (fs::read_to_string(&m).unwrap_or_default(), t));
    // milliseconds: two retirements of one seat in one second must not share an attic name (a rename onto it would replace it)
    let stamp = chrono::Local::now().format("%Y%m%d-%H%M%S-%3f").to_string();
    let (gone_fresh, moved) = match fresh_start::on_spawn(data, home_dir, &encode_cwd(cwd), pane, &stamp) {
        fresh_start::OnSpawn::Kept => return false,
        fresh_start::OnSpawn::SetAside(to) => {
            plog(&format!("goes fresh pane={pane} -> fresh on the same id; transcript set aside to {}", to.as_ref().map(|p| p.display().to_string()).unwrap_or_else(|| "none on disk".into())));
            (true, to)
        }
        fresh_start::OnSpawn::MoveFailed(e) => {
            plog(&format!("goes fresh pane={pane} FAILED to set its transcript aside ({e}) -> it resumes"));
            (false, None)
        }
    };
    let from = home_dir.join(".claude").join("projects").join(encode_cwd(cwd)).join(format!("{pane}.jsonl"));
    let mut all = harvest_guard::recover(set_aside().lock());
    let kept = all.entry(pane.to_string()).or_default();
    kept.marker = marker;
    kept.files.extend(moved.map(|to| (from, to)));
    gone_fresh
}

/// A conversation the vendor refused to resume is moved beside itself, under a name of its own: an earlier refused one is never
/// written over. A move that fails stops the fresh start, which would otherwise begin on an id the refused file still holds.
fn set_aside_refused(pane: &str, jsonl: &Path) -> Result<PathBuf, String> {
    let stamp = chrono::Local::now().format("%Y%m%d-%H%M%S-%3f").to_string();
    let mut orphan = jsonl.with_file_name(format!("{pane}.jsonl.orphaned-{stamp}"));
    let mut n = 1;
    while orphan.exists() {
        n += 1;
        orphan = jsonl.with_file_name(format!("{pane}.jsonl.orphaned-{stamp}-{n}"));
    }
    fs::rename(jsonl, &orphan).map_err(|e| format!("the refused conversation {} could not be set aside ({e}), so no fresh start was made", jsonl.display()))?;
    harvest_guard::recover(set_aside().lock()).entry(pane.to_string()).or_default().files.push((jsonl.to_path_buf(), orphan.clone()));
    Ok(orphan)
}

/// Undo what this pane's start set aside. A conversation that has appeared since is never written over; the earlier one is then named
/// where it is, and the marker stays spent, because it was about the earlier one. Returns what could not be put back, for the board.
fn put_back(data: &Path, pane: &str) -> Vec<String> {
    let Some(kept) = harvest_guard::recover(set_aside().lock()).remove(pane) else { return Vec::new() };
    let mut said = Vec::new();
    for (from, to) in kept.files.iter().rev() {
        if from.exists() {
            said.push(format!("a newer conversation is already there, so the earlier one stays at {}", to.display()));
        } else if let Err(e) = fs::rename(to, from) {
            said.push(format!("its conversation could not be put back ({e}); it is at {}", to.display()));
        }
    }
    if !said.is_empty() {
        return said;
    }
    if let Some((why, at)) = kept.marker {
        let m = fresh_start::marker_path(data, pane);
        if !m.exists() {
            let put = fresh_start::mark(data, pane, &why).and_then(|()| fs::OpenOptions::new().write(true).open(&m)?.set_modified(at));
            match put {
                Ok(()) => {
                    harvest_guard::recover(markers_put_back().lock()).insert(pane.to_string());
                }
                Err(e) => said.push(format!("its go-fresh marker could not be put back ({e}), so it resumes")),
            }
        }
    }
    said
}

/// A start of this pane is in: what it set aside stays aside, and nothing waits for another start. A marker an earlier failure put
/// back goes too: either this start spent it, or the seat resumed and its newer work must not be set aside by the old go-fresh.
fn forget_failed_start(pane: &str) {
    harvest_guard::recover(set_aside().lock()).remove(pane);
    harvest_guard::recover(failed_starts().lock()).remove(pane);
    if harvest_guard::recover(markers_put_back().lock()).remove(pane) && fresh_start::marker_path(&data_dir(), pane).exists() {
        fresh_start::unmark(&data_dir(), pane);
        plog(&format!("goes fresh pane={pane} dropped: it resumed after the fresh start failed"));
    }
}
fn note_failed_start(pane: &str) {
    harvest_guard::recover(failed_starts().lock()).insert(pane.to_string());
}
/// Is this pane down because its last start failed? What waits for it then goes on waiting for the next one.
fn held_for_next_start(pane: &str, in_map: bool) -> bool {
    !in_map && harvest_guard::recover(failed_starts().lock()).contains(pane)
}

struct StartAttempt {
    app: AppHandle,
    pane: String,
    landed: bool,
}
impl StartAttempt {
    fn begin(app: &AppHandle, pane: &str) -> StartAttempt {
        StartAttempt { app: app.clone(), pane: pane.to_string(), landed: false }
    }
    fn landed(mut self) {
        self.landed = true;
        forget_failed_start(&self.pane);
    }
}
impl Drop for StartAttempt {
    fn drop(&mut self) {
        if !self.landed {
            start_failed(&self.app, &self.pane);
        }
    }
}
fn start_failed(app: &AppHandle, pane: &str) {
    for line in put_back(&data_dir(), pane) {
        chair_audit(app, format!("{}: its start failed, and {line}", short_id(pane)));
    }
    if closed_meanwhile(pane) {
        return refuse_waiting_at_close(app, pane);
    }
    note_failed_start(pane);
    let waiting = app.state::<Inbox>().depth(pane);
    if waiting > 0 {
        chair_audit(app, format!("{}: its start failed; {waiting} waiting message(s) are kept until it is next started", short_id(pane)));
    }
}

/// Asked before a running session is ended to start another: everything a start reads that can be known now. An error leaves the
/// session running. `mounts` is whether the control plane is up, which is when a start reads the letters.
fn could_start(pane: &str, cwd: &str, mounts: bool) -> Result<(), String> {
    if LEAVE_PHASE.load(Ordering::SeqCst) != LEAVE_IDLE {
        return Err("the app is closing".into());
    }
    if !Path::new(cwd).is_dir() {
        return Err(format!("the folder {cwd:?} of pane {} is not there", short_id(pane)));
    }
    if mounts && !is_fresh_cwd(cwd) {
        letters_checked()?;
    }
    Ok(())
}
fn control_plane_up() -> bool {
    MCP_PORT.load(Ordering::Relaxed) != 0
}

/// The pane's session leaves the map before it is killed, so its exit is not news, and is given time to let go of its files.
fn end_session(app: &AppHandle, pane: &str) {
    let old = harvest_guard::recover(app.state::<Panes>().0.lock()).remove(pane);
    if let Some(mut old) = old {
        let _ = old.killer.kill();
    }
    std::thread::sleep(Duration::from_millis(500));
}

/// The pane was closed while this start ran: the session it has just put in the map is ended, and what waited is refused.
fn closed_while_starting(app: &AppHandle, pane: &str, claim: &StartClaim) -> bool {
    if !claim.closed() {
        return false;
    }
    end_session(app, pane);
    refuse_waiting_at_close(app, pane);
    set_aside_capture_unless_kept(pane);
    chair_audit(app, format!("{}: its pane was closed while it was starting, so the new session was ended", short_id(pane)));
    true
}

/// A closed pane has no next start to wait for, so what waited is refused by name and each sender told.
fn refuse_waiting_at_close(app: &AppHandle, pane: &str) {
    harvest_guard::recover(failed_starts().lock()).remove(pane);
    let gate = pane_exit::ExitGate::Refuse(pane_exit::PaneExit { pid: None, code: None, at_ms: 0 });
    let short = short_id(pane);
    for (text, label, waited, withdrawn) in app.state::<Inbox>().take_refused(pane, gate, Instant::now()) {
        if withdrawn {
            chair_audit(app, format!("WITHDRAWN NOT DELIVERED -> {short} (queued {}s ago; its pane was closed): {label}", waited.as_secs()));
            continue;
        }
        chair_audit(app, format!("REFUSED NOT DELIVERED -> {short} (queued {}s ago; its pane was closed, so nothing was written into it): {label}", waited.as_secs()));
        tell_refused_sender(app, pane, &text, format!("[delivery, from the app — not the keeper] REFUSED: your message to {short} was not delivered. Its pane was closed while the message waited. The message: {label}"));
    }
}

/// The start that follows a refused resume. Any other failure is passed on. The refused conversation is set aside, a pane the app
/// briefs gets the brief of a pane that does not remember (a fixed seat's was written by its own spawn), and the board says so.
fn fresh_after_refusal(app: &AppHandle, pane: &str, cwd: &str, skip_perms: bool, why: String) -> Result<PtySession, String> {
    if !why.starts_with(RESUME_REFUSED) {
        return Err(why);
    }
    let jsonl = pane_jsonl(pane, cwd);
    let kept_at = if jsonl.exists() { set_aside_refused(pane, &jsonl)?.display().to_string() } else { "nowhere: it is gone from disk".to_string() };
    let rides = fixed_seat_cwd(pane).is_none() && capture_rides(cwd, warm_resume_brief(pane, cwd));
    let session = still_up(spawn_claude_pane(app.clone(), pane.to_string(), cwd.to_string(), false, skip_perms)?)?;
    let name = read_letters().get(pane).cloned().unwrap_or_else(|| short_id(pane).to_string());
    if let Some(row) = came_up_fresh_row(&name, Some(&why), rides, &capture_text_path(pane)) {
        chair_audit(app, format!("{row}. The refused conversation is kept at {kept_at}"));
    }
    Ok(session)
}

/// Is a child still running at the end of the window? `ended` is asked all through it.
fn stays_up(ended: &mut dyn FnMut() -> bool, window: Duration) -> bool {
    let t0 = Instant::now();
    while t0.elapsed() < window {
        if ended() {
            return false;
        }
        std::thread::sleep(Duration::from_millis(100).min(window));
    }
    true
}
/// The fresh start behind a refused resume counts only once it has stayed up for the same window. One that ends too shows the trouble
/// was not the conversation, so it is a failed start and the conversation goes back. A child that cannot be looked up is let live.
fn still_up(session: PtySession) -> Result<PtySession, String> {
    let Some(pid) = session.pid else { return Ok(session) };
    if stays_up(&mut || matches!(proc_listed(pid), sync_launch::Listing::Gone), RESUME_CONFIRM) {
        return Ok(session);
    }
    Err("it could not resume, and the fresh start after that ended at once too".into())
}

/// Did the brief just written carry the pane's captured conversation? A builder on its core gets the core alone.
fn capture_rides(cwd: &str, wrote: bool) -> bool {
    wrote && !(is_builder_dir_name(cwd) && seat_core_quiet("builder").is_some())
}

/// The board's line for a pane that should have come back into its conversation and did not: why, and what it woke with instead.
fn came_up_fresh_row(letter: &str, refused: Option<&str>, capture_rides: bool, capture: &Path) -> Option<String> {
    let why = match refused {
        Some(why) => format!("its transcript was on disk but the vendor refused it ({why})"),
        None => "there is no transcript of it on disk to resume".to_string(),
    };
    let with = if capture_rides {
        "came up FRESH from its capture instead".to_string()
    } else {
        format!("came up FRESH on its brief alone; what it said before is NOT carried, and any capture of it is at {}", capture.display())
    };
    Some(format!("pane {letter} — {why}; {with}"))
}

/// Does a pane living in this folder keep its permission prompts? Decided by the folder, because a pane that comes back is started
/// from its folder alone: a fresh pane, a sandboxed body, and a room were each opened with their prompts on.
fn keeps_prompts(cwd: &str) -> bool {
    let plain = |p: &str| p.replace('/', "\\").trim_end_matches('\\').to_lowercase();
    let (here, inst, rooms) = (plain(cwd), plain(&instances_root().display().to_string()), plain(&rooms_root().display().to_string()));
    let under = |root: &str| here.strip_prefix(root).is_some_and(|rest| rest.starts_with('\\'));
    let name = here.rsplit('\\').next().unwrap_or("");
    (under(&inst) && (name.starts_with("fresh-") || name.starts_with("body-"))) || under(&rooms) || Path::new(cwd).join("base_journal.md").exists()
}

/// A pane being born. Its letter is claimed before its first spawn, which reads it; if that spawn never happens the letter is given
/// back, because letters do not recycle and this one named nobody.
struct Newborn {
    pane: String,
    lived: bool,
    _claim: Option<StartClaim>,
}
impl Newborn {
    fn of(pane: &str) -> Newborn {
        Newborn { pane: pane.to_string(), lived: false, _claim: claim_start(pane) }
    }
    fn lived(mut self) {
        self.lived = true;
    }
}
impl Drop for Newborn {
    fn drop(&mut self) {
        if !self.lived {
            give_back_letter(&self.pane);
        }
    }
}
fn give_back_letter(pane: &str) {
    let _one = harvest_guard::recover(REGISTRY_WRITE.lock());
    let gone = letters_checked().and_then(|mut m| match m.remove(pane) {
        Some(_) => write_registry(&letters_path(), &m),
        None => Ok(()),
    });
    match gone {
        Ok(()) => plog(&format!("letter given back: pane={pane} never started")),
        Err(why) => plog(&format!("letter NOT given back: pane={pane} never started, and {why}")),
    }
}

/// A fixed seat's brief, replaced whole. False when it could not be written: said on the board, and the caller then leaves the seat's
/// conversation where it is, so the seat resumes instead of waking on an old brief with nothing behind it.
fn write_seat_intake(app: &AppHandle, sid: &str, cwd: &str, intake: &str) -> bool {
    let wrote = write_intake(cwd, intake);
    if !wrote {
        chair_audit(app, format!("{}: its CLAUDE.md in {cwd} could not be written, so it starts on the one already there and keeps its conversation", short_id(sid)));
    }
    wrote
}

/// Mark a folder trusted in Claude Code's own settings file, which every running session also writes. The new text goes beside the
/// file and is swapped in whole, and only over the text it was made from: when another session saved meanwhile, it is made again.
/// `before_swap` runs between the two reads (the tests put another writer there).
fn trust_in(cfg_path: &Path, dir: &str, before_swap: &mut dyn FnMut()) -> Result<(), String> {
    let cfg = fs::canonicalize(cfg_path).map_err(|e| format!("{}: {e}", cfg_path.display()))?;
    let tmp = cfg.with_file_name(format!(".consonance-trust-{}.tmp", Uuid::new_v4()));
    let mut last = "it changed at every try".to_string();
    for _ in 0..20 {
        let raw = fs::read_to_string(&cfg).map_err(|e| e.to_string())?;
        let mut v: serde_json::Value = serde_json::from_str(&raw).map_err(|e| e.to_string())?;
        let top = v.as_object_mut().ok_or("it is not a settings object")?;
        let projects = top.entry("projects").or_insert_with(|| serde_json::json!({}));
        let entry = projects.as_object_mut().ok_or("its projects entry is not an object")?.entry(dir.replace('\\', "/")).or_insert_with(|| serde_json::json!({}));
        entry.as_object_mut().ok_or("the folder's entry is not an object")?.insert("hasTrustDialogAccepted".into(), serde_json::Value::Bool(true));
        let out = serde_json::to_string_pretty(&v).map_err(|e| e.to_string())?;
        if let Err(e) = fs::write(&tmp, out) {
            let _ = fs::remove_file(&tmp);
            return Err(e.to_string());
        }
        before_swap();
        if fs::read_to_string(&cfg).ok().as_deref() == Some(raw.as_str()) {
            match fs::rename(&tmp, &cfg) {
                Ok(()) => return Ok(()),
                Err(e) => last = e.to_string(), // another session has it open; try again
            }
        }
        std::thread::sleep(Duration::from_millis(25));
    }
    let _ = fs::remove_file(&tmp);
    Err(last)
}

// ---- tests: everything below this line is the tests of this file's code. A reader of the app's source joins it after all the code. ----

#[cfg(test)]
mod suggestion_off_tests {
    use super::*;

    /// The variable, on a real `CommandBuilder`: `get_env` is portable-pty 0.8.1's own reader (`cmdbuilder.rs:322`).
    /// The value is the one the docs name — `false` — and nothing looser.
    #[test]
    fn a_seat_command_carries_prompt_suggestions_off() {
        let mut cmd = CommandBuilder::new("claude");
        suppress_prompt_suggestions(&mut cmd);
        assert_eq!(
            cmd.get_env("CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION"),
            Some(std::ffi::OsStr::new("false")),
            "a seat must be spawned with prompt suggestions switched off"
        );
    }

    /// WIRING, pinned by ORDER in the one funnel every seat passes through: the switch is applied to the command
    /// BEFORE it is spawned, and nothing between the two clears the environment or sets the variable again.
    /// The anchor is built with `concat!` because this test sits ABOVE the function it reads: a plain literal here is
    /// the first match in the file, and the first run of this test passed against its own text with no wiring at all.
    #[test]
    fn the_seat_spawn_applies_it_before_the_command_is_spawned() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let body = src.split(concat!("fn spawn_claude_", "pane(app: AppHandle")).nth(1).expect("spawn_claude_pane moved");
        let body = body.split("\n}\n").next().unwrap();
        let call = body.find("suppress_prompt_suggestions(&mut cmd);").expect("the seat spawn never applies the switch");
        let spawn = body.find("spawn_command(cmd)").expect("the spawn moved");
        assert!(call < spawn, "the switch is applied after the command has already been spawned");
        let between = &body[call..spawn];
        assert!(!between.contains("env_clear"), "the environment is cleared after the switch is set");
        assert!(!between.contains("CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION"), "the variable is set again after the switch");
    }

    /// Every seat is spawned on the main screen, fresh and resume alike: the variable is set at the top level of the
    /// spawn funnel (not inside a branch), before the command is spawned, and nothing between clears or resets it.
    /// The anchors are built with `concat!` for the same reason as the test above: this test sits above the function.
    #[test]
    fn the_seat_spawn_keeps_every_seat_off_the_alternate_screen() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let body = src.split(concat!("fn spawn_claude_", "pane(app: AppHandle")).nth(1).expect("spawn_claude_pane moved");
        let body = body.split("\n}\n").next().unwrap();
        let line = concat!("\n    cmd.env(\"CLAUDE_CODE_DISABLE_", "ALTERNATE_SCREEN\", \"1\");");
        let set = body.find(line).expect("the seat spawn never sets the main-screen variable at the funnel's top level");
        let spawn = body.find("spawn_command(cmd)").expect("the spawn moved");
        assert!(set < spawn, "the variable is set after the command has already been spawned");
        let between = &body[set + line.len()..spawn];
        assert!(!between.contains("env_clear"), "the environment is cleared after the variable is set");
        assert!(!between.contains(concat!("DISABLE_", "ALTERNATE_SCREEN")), "the variable is set again or removed after it is set");
    }

    /// The UI is told whether a reopened pane resumed its conversation or started fresh, in one shape.
    #[test]
    fn the_reopened_payload_says_whether_the_spawn_resumed() {
        let fresh = reopened_payload("p-1", false);
        let resumed = reopened_payload("p-1", true);
        assert_eq!(fresh["pane"], "p-1");
        assert_eq!(fresh["resume"], false, "a fresh start must say so");
        assert_eq!(resumed["resume"], true, "a resume must say so");
    }

    /// WIRING: every pane-reopened emit sends the payload built from the SAME `resume` its function handed the spawn, and after it.
    /// The ↻ (`pty_reopen`) returns that bool. Anchors built with `concat!` because this test sits above the functions it reads.
    #[test]
    fn every_reopen_tells_the_ui_the_spawn_s_own_resume_decision() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        assert_eq!(src.matches(concat!("emit(\"pane-", "reopened\", reopened_payload(")).count(), 4, "each of the four reopens sends the payload");
        assert_eq!(src.matches(concat!("emit(\"pane-", "reopened\",")).count(), 4, "a pane-reopened emit that does not send the payload");
        for (f, spawn, emit) in [
            (concat!("fn fixed_seat_respawn_", "fresh("), "cwd.clone(), resume, true)", "reopened_payload(sid, came_back)"),
            (concat!("fn harmonia_respawn_", "fresh("), "cwd.clone(), resume, true)", "reopened_payload(HARMONIA_SID, came_back)"),
            (concat!("fn on_pane_", "exit("), "cwd.clone(), resume, skip_perms)", "reopened_payload(pane, came_back)"),
            (concat!("fn builder_respawn", "_fresh("), "resume, !keeps_prompts(cwd))", "reopened_payload(pane, came_back)"),
        ] {
            let b = src.split(f).nth(1).unwrap_or_else(|| panic!("{f} moved")).split("\n}\n").next().unwrap();
            let s = b.find(spawn).unwrap_or_else(|| panic!("{f}: the spawn no longer takes `resume`"));
            let e = b.find(emit).unwrap_or_else(|| panic!("{f}: the emit does not send the spawn's `resume`"));
            assert!(s < e, "{f}: the UI is told before the spawn");
            // AMENDED: a refused resume now comes up fresh inside the same spawn, so the page is told what the session says of itself
            assert_eq!(b[s..e].matches("let came_back = session.resumed;").count(), 1, "{f}: the page is not told what the session did");
        }
        let r = src.split(concat!("fn pty_", "reopen(app: AppHandle")).nth(1).expect("pty_reopen moved").split("\n}\n").next().unwrap();
        assert!(r.contains("-> Result<bool, String>") && r.contains("let came_back = session.resumed;") && r.contains("Ok(came_back)"), "the ↻ does not return what the session did");
    }

    /// D074's RESIDUE. A hold that ran out on a ready pane with NO readings recorded cannot say its composer "never
    /// cleared": `SignalOutranked` is reached whenever the composer did not read empty, and that includes the gate not
    /// finding the composer at all (`input_box_empty`'s unknown-holds rule). The row keeps the fact it has — the stamp
    /// said ready — and says the rest was not recorded.
    #[test]
    fn an_outranked_hold_with_no_readings_claims_nothing_it_did_not_read() {
        let row = delivery_note(PaneGate::Ready, Some(Forced::SignalOutranked));
        assert!(!row.contains("never cleared"), "the row asserts a sighting it does not have: {row}");
        assert!(row.contains("signal said ready"), "the stamp's fact must stay: {row}");
        assert!(row.contains("no readings"), "the row must say its composer was not read: {row}");
    }
}

#[cfg(test)]
mod seat_launch_floor_tests {
    use super::*;
    fn json(s: &str) -> serde_json::Value {
        serde_json::from_str(s).expect("json")
    }
    // The fourteen bundled skills no seat's history shows Claude calling (E's table, all history).
    const BUNDLED_UNUSED: [&str; 14] = [
        "keybindings-help", "code-review", "simplify", "ship-local", "steward", "fewer-permission-prompts", "claude-approvals",
        "loop", "schedule", "eval-builder", "run", "plugin-authoring", "init", "security-review",
    ];
    // The three artifact skills (the librarian's, kept there) and the fifteen claude.ai-synced skills.
    const ARTIFACT_AND_SYNCED: [&str; 18] = [
        "artifact-design", "artifact-diagramming", "artifact-capabilities",
        "anthropic-skills:android-widget-builder", "anthropic-skills:built-in-browser", "anthropic-skills:chrome-browser",
        "anthropic-skills:computer-use", "anthropic-skills:deep-research", "anthropic-skills:docs", "anthropic-skills:docx",
        "anthropic-skills:google-workspace", "anthropic-skills:import-memory", "anthropic-skills:iphone-widget-builder",
        "anthropic-skills:morning", "anthropic-skills:pdf", "anthropic-skills:pptx", "anthropic-skills:skill-creator",
        "anthropic-skills:xlsx",
    ];
    // A name some seat has used: never hidden anywhere. workflow-authoring also because hiding it inlines its reference into the
    // Workflow tool (5,774 to 23,595 B in E's probe).
    const USED_SKILLS: [&str; 6] = ["workflow-authoring", "claude-api", "track-equations", "update-config", "duration-status", "dataviz"];
    const PANE_AGENTS_USED: [&str; 5] = ["web-fetch", "researcher", "room-reader", "Explore", "claude-code-guide"];
    const LIB_AGENTS_USED: [&str; 6] = ["general-purpose", "workflow-subagent", "researcher", "web-fetch", "Explore", "claude-code-guide"];
    // D738 (E's rule 6): the tools with 0 calls in every seat's surviving history, denied by bare name. The librarian ran Workflow
    // (7 runs), so it keeps it; the panes deny it too.
    const TOOLS_UNUSED_LIB: [&str; 13] = [
        "ScheduleWakeup", "ReportFindings", "ListAgents", "CronCreate", "CronDelete", "CronList", "RemoteTrigger", "PushNotification",
        "SavePlugin", "NotebookEdit", "EnterWorktree", "ExitWorktree", "McpTaskCheck",
    ];
    // Tools some seat calls: never denied anywhere.
    const TOOLS_USED: [&str; 17] = [
        "Bash", "PowerShell", "Read", "Edit", "Write", "Grep", "Glob", "Agent", "Skill", "ToolSearch", "WebFetch", "WebSearch",
        "Monitor", "SendMessage", "TaskStop", "mcp__consonance__hand_on", "mcp__consonance__post_board",
    ];
    fn pane_tools_unused() -> Vec<String> {
        let mut v = TOOLS_UNUSED_LIB.to_vec();
        v.push("Workflow");
        sorted(&v)
    }
    /// The bare tool names a file denies (the Agent(<type>) rules are `denied_agents`).
    fn denied_tools(v: &serde_json::Value) -> Vec<String> {
        denied(v).into_iter().filter(|r| !r.starts_with("Agent(")).collect()
    }
    fn denied_agents(v: &serde_json::Value) -> Vec<String> {
        denied(v).into_iter().filter(|r| r.starts_with("Agent(")).collect()
    }
    fn sorted(names: &[&str]) -> Vec<String> {
        let mut v: Vec<String> = names.iter().map(|s| s.to_string()).collect();
        v.sort();
        v
    }
    /// The names a file hides, each checked to be hidden from Claude and kept in his menu.
    fn hidden(v: &serde_json::Value) -> Vec<String> {
        let Some(o) = v.get("skillOverrides").and_then(|o| o.as_object()) else { return vec![] };
        for (k, val) in o {
            assert_eq!(val, "user-invocable-only", "{k}: hidden from Claude, kept in his / menu");
        }
        let mut names: Vec<String> = o.keys().cloned().collect();
        names.sort();
        names
    }
    fn denied(v: &serde_json::Value) -> Vec<String> {
        let mut d: Vec<String> = v["permissions"]["deny"].as_array().map(|a| a.iter().map(|x| x.as_str().expect("a rule").to_string()).collect()).unwrap_or_default();
        d.sort();
        d
    }
    fn keys(v: &serde_json::Value) -> Vec<String> {
        let mut k: Vec<String> = v.as_object().expect("an object").keys().cloned().collect();
        k.sort();
        k
    }
    fn agents(names: &[&str]) -> Vec<String> {
        sorted(&names.iter().map(|n| format!("Agent({n})")).collect::<Vec<_>>().iter().map(|s| s.as_str()).collect::<Vec<_>>())
    }
    fn all_seat_files() -> Vec<(&'static str, serde_json::Value)> {
        let mut out = vec![("pane floor", json(FLOOR_LAUNCH_SETTINGS)), ("pane launch", json(BUILDER_LAUNCH_SETTINGS))];
        for sid in [LIBRARIAN_SID, MAIN_SID, HARMONIA_SID] {
            out.push((sid, json(housed_launch_settings(sid, None).expect("a housed seat's file").1)));
        }
        out
    }

    #[test]
    fn the_librarian_launch_gets_its_floor_and_keeps_artifact() {
        let (name, text) = housed_launch_settings(LIBRARIAN_SID, None).expect("the librarian's file");
        assert_eq!(name, "librarian-launch.settings.json");
        let v = json(text);
        assert_eq!(keys(&v), sorted(&["permissions", "skillListingBudgetFraction", "skillOverrides", "syncClaudeAiSkills"]));
        assert_eq!(v["skillListingBudgetFraction"], serde_json::json!(0.001), "the panes' floor since L225");
        assert_eq!(v["syncClaudeAiSkills"], serde_json::json!(false), "the fifteen synced skills, none ever called");
        assert_eq!(hidden(&v), sorted(&BUNDLED_UNUSED));
        assert_eq!(denied_agents(&v), agents(&["claude", "critic", "room-reader", "Plan", "statusline-setup"]));
        assert_eq!(keys(&v["permissions"]), sorted(&["deny"]), "never denyInsteadOfPrompting: the librarian keeps its prompts");
        // The Artifact tool and its three skills stay: no deny names it, and the floor's --disallowedTools never reaches this folder.
        assert!(!text.contains("\"Artifact"), "no Artifact deny");
        for a in ["artifact-design", "artifact-diagramming", "artifact-capabilities"] {
            assert!(!hidden(&v).contains(&a.to_string()), "{a} stays listed for the librarian");
        }
        let lib = std::env::temp_dir().join("Consonance").join("instances").join("librarian").to_string_lossy().into_owned();
        assert!(!floor_launch_for(true, is_builder_dir_name(&lib), None), "no --disallowedTools Artifact for the librarian");
    }
    #[test]
    fn the_chair_and_harmonia_hide_only_the_unused_skills() {
        let mut all = BUNDLED_UNUSED.to_vec();
        all.extend(ARTIFACT_AND_SYNCED);
        for (sid, file) in [(MAIN_SID, "main-launch.settings.json"), (HARMONIA_SID, "harmonia-launch.settings.json")] {
            let (name, text) = housed_launch_settings(sid, None).expect("a file");
            assert_eq!(name, file);
            let v = json(text);
            assert_eq!(keys(&v), sorted(&["skillOverrides"]), "{file}: no agent denies (too little surviving history), no budget");
            assert_eq!(hidden(&v), sorted(&all), "{file}");
        }
    }
    #[test]
    fn a_builder_pane_hides_the_unused_skills_and_subagents() {
        let mut all = BUNDLED_UNUSED.to_vec();
        all.extend(ARTIFACT_AND_SYNCED);
        for (what, text) in [("floor", FLOOR_LAUNCH_SETTINGS), ("launch", BUILDER_LAUNCH_SETTINGS)] {
            let v = json(text);
            assert_eq!(hidden(&v), sorted(&all), "{what}");
            assert_eq!(denied_agents(&v), agents(&["claude", "critic", "general-purpose", "Plan", "statusline-setup"]), "{what}");
            assert_eq!(v["skillListingBudgetFraction"], serde_json::json!(0.001), "{what}");
        }
        assert_eq!(json(BUILDER_LAUNCH_SETTINGS)["permissions"]["denyInsteadOfPrompting"], serde_json::json!(true));
        assert!(json(FLOOR_LAUNCH_SETTINGS)["permissions"].get("denyInsteadOfPrompting").is_none(), "the floor alone carries no no-prompt key");
    }
    #[test]
    fn no_seat_hides_a_name_some_seat_has_used() {
        for (what, v) in all_seat_files() {
            for s in USED_SKILLS {
                assert!(!hidden(&v).contains(&s.to_string()), "{what} hides {s}");
            }
        }
        for text in [FLOOR_LAUNCH_SETTINGS, BUILDER_LAUNCH_SETTINGS] {
            for a in agents(&PANE_AGENTS_USED) {
                assert!(!denied(&json(text)).contains(&a), "a pane denies {a}, which panes use");
            }
        }
        let lib = json(housed_launch_settings(LIBRARIAN_SID, None).expect("file").1);
        for a in agents(&LIB_AGENTS_USED) {
            assert!(!denied(&lib).contains(&a), "the librarian denies {a}, which it uses");
        }
    }
    #[test]
    fn a_seat_with_no_row_is_unchanged() {
        assert_eq!(housed_launch_settings(THIRD_PLACE_SID, None), None, "the Third Place: its launch is its own");
        assert_eq!(housed_launch_settings("5bf9d657-0000-4000-8000-000000000000", None), None, "a builder pane's file comes from launch_settings");
        assert_eq!(housed_launch_settings("", None), None);
        assert_eq!(launch_settings(false, false), None, "a fresh pane, a body, a keeper's + Pane");
    }
    #[test]
    fn the_one_switch_puts_every_seat_back() {
        let off = Some(r#"{"builder_floor": false}"#);
        for sid in [LIBRARIAN_SID, MAIN_SID, HARMONIA_SID] {
            assert_eq!(housed_launch_settings(sid, off), None, "{sid}: \"builder_floor\": false");
            assert!(housed_launch_settings(sid, Some("{}")).is_some(), "{sid}: a config without the switch");
            assert!(housed_launch_settings(sid, Some("not json")).is_some(), "{sid}: an unreadable config is not the switch");
        }
        let pane = launch_settings(no_prompt_for(true, true, true, off), floor_launch_for(true, true, off));
        assert_eq!(pane, Some(("builder-no-prompt.settings.json", NO_PROMPT_SETTINGS)), "a pane keeps only its no-prompt key");
    }
    #[test]
    fn every_seat_file_is_one_claude_code_loads() {
        for (what, v) in all_seat_files() {
            if let Some(f) = v.get("skillListingBudgetFraction") {
                let f = f.as_f64().expect("a number");
                assert!(f > 0.0 && f <= 0.001, "{what}: 0 is refused with the whole file");
            }
            for rule in denied(&v) {
                let agent = rule.starts_with("Agent(") && rule.ends_with(')') && rule.len() > 7;
                // D738: a bare tool name, the whole tool (no specifier, no wildcard): one word of letters.
                let bare = !rule.is_empty() && rule.chars().all(|c| c.is_ascii_alphabetic());
                assert!(agent || bare, "{what}: {rule}");
            }
        }
    }
    #[test]
    fn a_builder_pane_denies_the_unused_tools_by_bare_name_workflow_included() {
        for (what, text) in [("floor", FLOOR_LAUNCH_SETTINGS), ("launch", BUILDER_LAUNCH_SETTINGS)] {
            assert_eq!(denied_tools(&json(text)), pane_tools_unused(), "{what}");
        }
    }
    #[test]
    fn the_librarian_denies_the_unused_tools_and_keeps_workflow() {
        let v = json(housed_launch_settings(LIBRARIAN_SID, None).expect("file").1);
        assert_eq!(denied_tools(&v), sorted(&TOOLS_UNUSED_LIB));
        assert!(!denied(&v).contains(&"Workflow".to_string()), "the librarian ran 7 workflows");
    }
    #[test]
    fn the_chair_harmonia_and_the_third_place_deny_no_tool() {
        for sid in [MAIN_SID, HARMONIA_SID] {
            let v = json(housed_launch_settings(sid, None).expect("file").1);
            assert!(denied(&v).is_empty(), "{sid}: too little surviving history to deny on");
        }
        assert_eq!(housed_launch_settings(THIRD_PLACE_SID, None), None);
    }
    #[test]
    fn no_seat_denies_a_tool_some_seat_calls() {
        for (what, v) in all_seat_files() {
            for t in TOOLS_USED {
                assert!(!denied(&v).contains(&t.to_string()), "{what} denies {t}");
            }
            assert!(!denied(&v).iter().any(|r| r.starts_with("mcp__")), "{what}: the room's MCP stays");
        }
    }
    #[test]
    fn the_spawn_names_the_housed_seats_file_at_its_one_settings_site() {
        let s = crate::read_app_src().unwrap();
        let spawn = &s[s.find("fn spawn_claude_pane(").expect("the spawn")..];
        let spawn = &spawn[..spawn.find("\n}\n").unwrap()];
        assert_eq!(spawn.matches("\"--settings\"").count(), 1, "one site: the last --settings given is the only one applied");
        let pick = "launch_settings(no_prompt, floor).or_else(|| housed_launch_settings(&pane_id, raw_config.as_deref()))";
        assert!(spawn.contains(pick), "a pane's rules first, then the housed seat's, from the config the spawn read");
        assert_eq!(spawn.matches("housed_launch_settings(").count(), 1, "asked once");
    }
}

#[cfg(test)]
mod one_settings_tests {
    use super::*;
    fn json(s: &str) -> serde_json::Value {
        serde_json::from_str(s).expect("json")
    }
    #[test]
    fn a_builder_with_both_rules_gets_one_file_holding_both() {
        let (name, text) = launch_settings(true, true).expect("a file");
        // AMENDED BY NAME (D737, C): the floor now carries `permissions.deny` too, so a shallow merge would drop one rule's
        // `permissions`; the two rules' `permissions` keys are merged into one object, as the combined file holds them.
        let mut both = json(FLOOR_LAUNCH_SETTINGS);
        let mut perms = both.get("permissions").cloned().unwrap_or_else(|| serde_json::json!({}));
        perms.as_object_mut().unwrap().extend(json(NO_PROMPT_SETTINGS)["permissions"].as_object().unwrap().clone());
        both.as_object_mut().unwrap().insert("permissions".into(), perms);
        assert_eq!(json(text), both, "the no-prompt keys and the floor's key, nothing else");
        assert_eq!(json(text)["permissions"]["denyInsteadOfPrompting"], serde_json::json!(true));
        assert_eq!(json(text)["skillListingBudgetFraction"], json(FLOOR_LAUNCH_SETTINGS)["skillListingBudgetFraction"]);
        assert!(name != "builder-no-prompt.settings.json" && name != "builder-floor.settings.json", "its own file, never one rule's");
    }
    // L225 (the repair's own probe, probe_fraction.js): Claude Code 2.1.332 REFUSES a settings file whose skillListingBudgetFraction is 0
    // ("Number must be greater than or equal to 0", --debug) and drops the WHOLE file, so the combined file lost denyInsteadOfPrompting
    // with it. 0.001 loads and halves the listing on opus (17,777 -> 8,498 B); 0.01 loads and does not (17,776 B).
    #[test]
    fn every_launch_file_holds_a_listing_budget_claude_code_loads() {
        for text in [FLOOR_LAUNCH_SETTINGS, BUILDER_LAUNCH_SETTINGS] {
            let f = json(text)["skillListingBudgetFraction"].as_f64().expect("the floor's key");
            assert!(f > 0.0 && f <= 0.001, "above 0 (0 is refused with the whole file) and at most 0.001 (0.01 does not shrink it): {text}");
        }
    }
    #[test]
    fn a_pane_with_one_rule_gets_that_rules_file_as_before() {
        assert_eq!(launch_settings(true, false), Some(("builder-no-prompt.settings.json", NO_PROMPT_SETTINGS)), "\"builder_floor\": false");
        assert_eq!(launch_settings(false, true), Some(("builder-floor.settings.json", FLOOR_LAUNCH_SETTINGS)), "\"builder_no_prompt\": false");
    }
    #[test]
    fn a_housed_seat_and_a_keepers_pane_get_no_settings() {
        let at = |name: &str| std::env::temp_dir().join("Consonance").join("instances").join(name).to_string_lossy().into_owned();
        for name in ["main", "librarian", "third-place", "fresh-12345678"] {
            let b = is_builder_dir_name(&at(name));
            assert_eq!(launch_settings(no_prompt_for(true, true, b, None), floor_launch_for(true, b, None)), None, "{name}");
        }
        assert_eq!(launch_settings(no_prompt_for(true, false, true, None), floor_launch_for(false, true, None)), None, "a keeper's + Pane");
        assert_eq!(launch_settings(false, false), None);
    }
    #[test]
    fn a_builder_spawn_passes_exactly_one_settings() {
        let s = crate::read_app_src().unwrap();
        let spawn = &s[s.find("fn spawn_claude_pane(").expect("the spawn")..];
        let spawn = &spawn[..spawn.find("\n}\n").unwrap()];
        assert_eq!(spawn.matches("\"--settings\"").count(), 1, "one --settings site: the last one given is the only one applied");
        // AMENDED BY NAME (D737, C): the one site now also names a housed seat's file (seat_launch_floor_tests pins the pick).
        let block = "    if let Some((name, text)) = launch_settings(no_prompt, floor).or_else(|| housed_launch_settings(&pane_id, raw_config.as_deref())) {\n        match launch_settings_file(name, text) {\n            Ok(p) => {\n                cmd.args([\"--settings\", &p]);";
        assert!(spawn.contains(block), "the one file, named by launch_settings from both rules");
        let file = &s[s.find("fn launch_settings_file(").expect("the writer")..];
        let file = &file[..file.find("\n}\n").unwrap()];
        assert!(file.contains("data_dir().join(name)"), "beside the room's other state");
    }
}

#[cfg(test)]
mod floor_launch_tests {
    use super::*;
    fn at(name: &str) -> String {
        std::env::temp_dir().join("Consonance").join("instances").join(name).to_string_lossy().into_owned()
    }
    #[test]
    fn r1_a_builder_pane_gets_the_floor_launch() {
        assert!(floor_launch_for(true, is_builder_dir_name(&at("sibling-5bf9d657")), None), "no config: on");
        assert!(floor_launch_for(true, true, Some("{}")), "a config without the switch: on");
        assert!(floor_launch_for(true, true, Some("not json")), "an unreadable config is not the switch");
    }
    #[test]
    fn r1_the_housed_seats_and_a_keepers_pane_keep_their_launch() {
        for name in ["main", "librarian", "third-place", "fresh-12345678"] {
            assert!(!floor_launch_for(true, is_builder_dir_name(&at(name)), None), "{name} keeps its launch");
        }
        assert!(!floor_launch_for(false, true, None), "a sibling- name outside the instances root (a keeper's + Pane folder)");
    }
    #[test]
    fn r1_the_one_switch_restores_the_launch_with_the_intake() {
        let off = r#"{"builder_floor": false}"#;
        assert!(!floor_launch_for(true, true, Some(off)));
        assert!(!builder_floor_on_from(off), "the same key restores the intake's three pieces");
    }
    #[test]
    fn r1_only_what_is_unused_is_left_out() {
        assert_eq!(FLOOR_DISALLOWED, "Artifact", "Monitor, SendMessage and Agent are used; leaving Skill out grows Workflow");
        let v: serde_json::Value = serde_json::from_str(FLOOR_LAUNCH_SETTINGS).expect("json");
        // AMENDED BY NAME (L225, the repair): it pinned 0, which Claude Code refuses with the whole file (one_settings_tests).
        // AMENDED BY NAME (D737, C): the floor now also hides the skills and denies the subagents no pane has used (E's read, all
        // history); their names are pinned in seat_launch_floor_tests. The budget is unchanged, and nothing else rides the file.
        assert_eq!(v["skillListingBudgetFraction"], serde_json::json!(0.001), "the listing budget");
        let mut k: Vec<&String> = v.as_object().unwrap().keys().collect();
        k.sort();
        assert_eq!(k, ["permissions", "skillListingBudgetFraction", "skillOverrides"], "and nothing else");
        assert_eq!(v["permissions"].as_object().unwrap().keys().collect::<Vec<_>>(), ["deny"], "only the subagent denies");
    }
    #[test]
    fn r1_the_spawn_passes_the_floor_rule_exactly_what_it_read() {
        let s = crate::read_app_src().unwrap();
        let spawn = &s[s.find("fn spawn_claude_pane(").expect("the spawn")..];
        let spawn = &spawn[..spawn.find("\n}\n").unwrap()];
        // AMENDED BY NAME (L225, pane A's read): the floor no longer passes its own `--settings` (a second one replaced the
        // no-prompt file); its key rides the one file `launch_settings` names (one_settings_tests), and Artifact is left out here.
        let read = "    let raw_config = fs::read_to_string(config_path()).ok();\n";
        let call = "    let floor = floor_launch_for(is_managed_cwd(&cwd), is_builder_dir_name(&cwd), raw_config.as_deref());\n";
        let flag = "    if floor {\n        cmd.args([\"--disallowedTools\", FLOOR_DISALLOWED]);";
        assert!(spawn.contains(read) && spawn.contains(call), "the ask, its three arguments, from the config the spawn read");
        assert!(spawn.contains(flag), "Artifact left out on the floor's rule alone");
        assert_eq!(spawn.matches("floor_launch_for(").count(), 1, "asked once");
    }
}

#[cfg(test)]
mod no_prompt_tests {
    use super::*;

    #[test]
    fn a_byte_order_mark_at_the_start_does_not_hide_the_off_switch() {
        assert!(!no_prompt_for(true, true, true, Some("\u{feff}{\"builder_no_prompt\": false}")), "an off switch behind a byte-order mark reads as on");
    }
    #[test]
    fn a_builder_pane_gets_the_no_prompt_settings() {
        assert!(no_prompt_for(true, true, true, None), "a sibling- pane under the instances root, with skip_perms");
        assert!(no_prompt_for(true, true, true, Some("{}")), "a config without the switch leaves it on");
    }
    #[test]
    fn the_housed_seats_a_keepers_pane_and_a_prompted_pane_do_not() {
        // The folders are derived from the temp folder (not one machine's drive); only the last name decides.
        let root = std::env::temp_dir().join("i");
        for name in ["main", "librarian", "third-place", "fresh-12345678"] {
            let seat = root.join(name).to_string_lossy().into_owned();
            assert!(!no_prompt_for(true, true, is_builder_dir_name(&seat), None), "{seat} must keep its prompts");
        }
        assert!(!no_prompt_for(true, false, true, None), "a sibling- name outside the instances root (a keeper's + Pane folder)");
        assert!(!no_prompt_for(false, true, true, None), "a seat launched without skip_perms keeps its prompts");
    }
    #[test]
    fn the_config_switch_turns_it_off_and_nothing_else_does() {
        assert!(!no_prompt_for(true, true, true, Some(r#"{"builder_no_prompt": false}"#)));
        assert!(no_prompt_for(true, true, true, Some(r#"{"builder_no_prompt": true}"#)));
        assert!(no_prompt_for(true, true, true, Some("not json")), "an unreadable config is not the switch");
    }
    #[test]
    fn the_builder_name_is_the_sibling_folder() {
        // An instances folder derived from the temp folder (not one machine's drive); only the last name decides.
        let inst = std::env::temp_dir().join("Consonance").join("instances");
        let at = |name: &str| inst.join(name).to_string_lossy().into_owned();
        assert!(is_builder_dir_name(&at("sibling-5bf9d657")));
        assert!(!is_builder_dir_name(&at("main")));
        assert!(!is_builder_dir_name(&at("fresh-12345678")));
    }
    #[test]
    fn the_spawn_asks_the_rule_and_settings_is_passed_from_one_place() {
        // Amended before it went green: its first form counted `"--settings"` over all the code above fn main(), which holds this
        // module's own strings and the Scribe's unrelated `disableAllHooks` spawn, so it read 3 against the stub for the wrong reason.
        // It now reads the spawn alone.
        let s = crate::read_app_src().unwrap();
        let spawn = &s[s.find("fn spawn_claude_pane(").expect("the spawn")..];
        let spawn = &spawn[..spawn.find("\n}\n").unwrap()];
        // AMENDED BY NAME, twice. L225 B1 counted 2 (a second site for the floor). L225 pane A's read: the second `--settings`
        // REPLACED the first in Claude Code, so a builder lost denyInsteadOfPrompting; there is one site again, naming the one file
        // `launch_settings` picks from both rules (one_settings_tests).
        assert_eq!(spawn.matches("\"--settings\"").count(), 1, "one site");
        let ask = spawn.find("no_prompt_for(").expect("the spawn asks the rule");
        let flag = spawn.find("\"--settings\"").unwrap();
        assert!(ask < flag, "the rule is asked before the flag is added");
        assert!(spawn[ask..flag].contains("launch_settings_file("), "the flag names the file the rules picked");
    }
    // A's read, item 3: the row above pinned the ORDER of two strings and nothing the ask is given, so five one-edit mutants of the
    // call site survived (S2 `|| true`, S3 inverted, S4 the builder name forced true, S5 the config never read, S6 another file).
    // S2 and S4 would deny the housed seats' prompts, the dispatch gate's ask among them. This row pins the call's exact text.
    #[test]
    fn the_spawn_passes_the_rule_exactly_what_it_read() {
        let s = crate::read_app_src().unwrap();
        let spawn = &s[s.find("fn spawn_claude_pane(").expect("the spawn")..];
        let spawn = &spawn[..spawn.find("\n}\n").unwrap()];
        // AMENDED BY NAME (L225, pane A's read): the ask now reads the config once (shared with the floor's ask) and the file is the
        // one `launch_settings` names; the file name and text for this rule alone are pinned in one_settings_tests.
        let read = "    let raw_config = fs::read_to_string(config_path()).ok();\n";
        let call = "    let no_prompt = no_prompt_for(skip_perms, is_managed_cwd(&cwd), is_builder_dir_name(&cwd), raw_config.as_deref());\n";
        assert!(spawn.contains(read) && spawn.contains(call), "the ask, its four arguments, exactly (S2-S6)");
        assert_eq!(spawn.matches("no_prompt_for(").count(), 1, "asked once");
        assert_eq!(NO_PROMPT_SETTINGS, r#"{"permissions":{"denyInsteadOfPrompting":true}}"#);
    }
}

#[cfg(test)]
mod fresh_permission_tests {
    use super::*;

    /// The allowlist is one comma-separated string, and widening it is a one-word edit that looks
    /// harmless in a diff. This is the thing that would make that edit loud.
    ///
    /// Everything a fresh pane may use without asking must READ ONLY. The moment `Bash`, `Write`,
    /// `Edit` or `NotebookEdit` appears here, an unattended instance in a folder that is not a
    /// jail can do anything to the machine — and the reason this list exists at all is convenience,
    /// which is the worst possible reason to be holding that door.
    #[test]
    fn every_tool_a_fresh_pane_may_use_is_read_only() {
        const CAN_WRITE_OR_EXECUTE: &[&str] =
            &["Bash", "Write", "Edit", "NotebookEdit", "Task", "Agent", "KillShell", "BashOutput"];
        for tool in FRESH_READONLY_TOOLS.split(',').map(|t| t.trim()) {
            assert!(!tool.is_empty(), "empty entry in FRESH_READONLY_TOOLS");
            assert!(
                !CAN_WRITE_OR_EXECUTE.iter().any(|w| tool.eq_ignore_ascii_case(w)),
                "`{tool}` can write or execute and must not be pre-allowed for a fresh pane. A \
                 fresh pane's cwd is NOT a sandbox — its prompts are the only thing standing \
                 between an unattended instance and the whole machine."
            );
        }
    }

    /// There is no safe Bash subset, so there must be no scoped Bash entry either. `Bash(node *)`
    /// reads as narrow and is not: `node -e '...'` is arbitrary code execution.
    #[test]
    fn no_scoped_bash_entry_sneaks_in() {
        assert!(
            !FRESH_READONLY_TOOLS.to_lowercase().contains("bash"),
            "a scoped Bash pattern is not a containment — any Bash allowance is full machine access"
        );
    }

    /// The elevated path and the allowlist path are mutually exclusive by construction: a pane that
    /// skips permissions never reaches the allowlist branch. Pins that the two are not both applied,
    /// which would silently make the allowlist decorative.
    // ── C1 (Lap W): the model per seat ──
    #[test]
    fn no_seat_models_key_keeps_todays_spawn() {
        for raw in ["", "{ not json", "{}", r#"{"machine_tag":"D"}"#, r#"{"seat_models":{}}"#, r#"{"seat_models":"fable"}"#, r#"{"seat_models":{"librarian":""}}"#] {
            assert_eq!(seat_model_from(raw, LIBRARIAN_SID, Some("M")), None, "{raw} must add no --model");
        }
    }

    #[test]
    fn a_seat_is_named_by_its_role_its_letter_or_its_session_id() {
        let raw = r#"{"seat_models":{"main":"opus","librarian":"fable","third_place":"claude-opus-5-5[1m]","B":"sonnet","0aa0":"haiku"}}"#;
        assert_eq!(seat_model_from(raw, MAIN_SID, None).as_deref(), Some("opus"));
        assert_eq!(seat_model_from(raw, LIBRARIAN_SID, Some("M")).as_deref(), Some("fable"));
        assert_eq!(seat_model_from(raw, THIRD_PLACE_SID, None).as_deref(), Some("claude-opus-5-5[1m]"));
        assert_eq!(seat_model_from(raw, "12fb81f6-pane", Some("B")).as_deref(), Some("sonnet"));
        assert_eq!(seat_model_from(raw, "0aa0", Some("B")).as_deref(), Some("haiku"), "the session id is the most specific name");
        assert_eq!(seat_model_from(raw, "another-pane", Some("C")), None, "a seat the map does not name keeps today's behaviour");
        assert_eq!(seat_model_from(&format!("\u{feff}{raw}"), MAIN_SID, None).as_deref(), Some("opus"), "a BOM is read past");
    }

    #[test]
    fn a_model_that_is_not_a_plain_name_never_reaches_the_command_line() {
        for bad in [r#"{"seat_models":{"main":"opus --dangerously-skip-permissions"}}"#, r#"{"seat_models":{"main":"a;b"}}"#, r#"{"seat_models":{"main":"--resume"}}"#, r#"{"seat_models":{"main":"x$y"}}"#] {
            assert_eq!(seat_model_from(bad, MAIN_SID, None), None, "{bad} was accepted");
        }
    }

    /// The pin is on the call, not on a word a comment could carry: `cmd.args(["--model", &model])` inside spawn_claude_pane,
    /// after the resume / session-id arguments, so a resume carries it too.
    #[test]
    fn the_seat_model_is_passed_on_spawn_and_resume() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let f = src.split("fn spawn_claude_pane(").nth(1).expect("spawn_claude_pane moved");
        let body = f.split("\n}\n").next().unwrap_or(f);
        let resume = body.find("cmd.args([\"--resume\", &pane_id]);").expect("the resume argument moved");
        let model = body.find("cmd.args([\"--model\", &model]);").expect("no --model call in spawn_claude_pane");
        assert!(model > resume, "--model must follow the resume / session-id arguments, outside that if");
        assert_eq!(body.matches("cmd.args([\"--model\"").count(), 1, "one --model call");
    }

    #[test]
    fn elevated_panes_do_not_also_get_the_allowlist() {
        let src = crate::read_app_src().expect("read own source");
        let spawn = src
            .split("fn spawn_claude_pane(")
            .nth(1)
            .expect("spawn_claude_pane moved — re-point this test");
        let body = spawn.split("\n}\n").next().unwrap_or(spawn);
        let skip = body.find("--dangerously-skip-permissions").expect("elevation arg gone");
        let allow = body.find("FRESH_READONLY_TOOLS").expect("allowlist arg gone");
        let between = &body[skip..allow];
        assert!(
            between.contains("else if"),
            "the allowlist must be an ELSE branch of the elevation check; if both can apply, a \
             fresh pane could be elevated and the allowlist would read as a limit while being none"
        );
    }
}

// L247 (his words, 2026-11-26 02:50: "there is our setup now which is normal, then in the settings is a turbo preset"): the run preset's rows.
// Pure on the config's text; the wiring into spawn_claude_pane is pinned by source shape, as the seat model's is.
#[cfg(test)]
mod run_preset_tests {
    use super::*;

    /// Today's (pre-L247) model arguments for a seat: seat_models, nothing else.
    fn todays_args(raw: Option<&str>, pane_id: &str, letter: Option<&str>) -> Vec<String> {
        raw.and_then(|r| seat_model_from(r, pane_id, letter)).map(|m| vec!["--model".to_string(), m]).unwrap_or_default()
    }
    const SEATS: [(&str, Option<&str>); 8] =
        [(MAIN_SID, None), (LIBRARIAN_SID, Some("M")), (THIRD_PLACE_SID, None), ("pane-a", Some("A")), ("pane-b", Some("B")), ("pane-c", Some("C")), ("pane-d", Some("D")), ("pane-e", Some("E"))];

    /// Row 1: normal gives back today's argv exactly: a missing key, "", "normal", and every config shape seat_models' own rows use.
    #[test]
    fn normal_gives_back_todays_argv() {
        let models = r#""seat_models":{"main":"opus","librarian":"fable","third_place":"fable","B":"sonnet","pane-c":"haiku","E":"opus --bad"}"#;
        let mut configs: Vec<Option<String>> = vec![None, Some(String::new()), Some("{ not json".into()), Some("{}".into()), Some(format!("{{{models}}}"))];
        for p in [r#""run_preset":"normal""#, r#""run_preset":"""#] {
            configs.push(Some(format!("{{{p}}}")));
            configs.push(Some(format!("{{{p},{models}}}")));
            configs.push(Some(format!("\u{feff}{{{models},{p}}}")));
        }
        for raw in &configs {
            for (id, letter) in SEATS {
                let l = seat_launch_from(raw.as_deref(), id, letter, id.starts_with("pane-"));
                assert_eq!(l.preset, RunPreset::Normal, "{raw:?}");
                assert_eq!(l.refused, None, "{raw:?} is not a refusal");
                assert_eq!(l.effort, None, "{raw:?} {id}: normal adds no --effort");
                assert_eq!(seat_launch_args(&l), todays_args(raw.as_deref(), id, letter), "{raw:?} {id}: not today's argv");
            }
        }
    }

    /// Row 2: turbo gives each seat the table's model and effort; the Third Place keeps its seat_models entry; a seat the table does not name runs as normal.
    #[test]
    fn turbo_gives_each_seat_its_model_and_effort() {
        let raw = r#"{"run_preset":"turbo","seat_models":{"main":"opus","third_place":"fable","A":"sonnet","D":"haiku"}}"#;
        let args = |id: &str, letter: Option<&str>| seat_launch_args(&seat_launch_from(Some(raw), id, letter, id.starts_with("pane-")));
        let v = |a: &[&str]| a.iter().map(|s| s.to_string()).collect::<Vec<_>>();
        assert_eq!(args(MAIN_SID, None), v(&["--model", "opus", "--effort", "xhigh"]), "the orchestrator: opus at xhigh (his 03:00 words), over its seat_models entry");
        assert_eq!(args(LIBRARIAN_SID, Some("M")), v(&["--model", "fable", "--effort", "high"]));
        assert_eq!(args(THIRD_PLACE_SID, None), v(&["--model", "fable", "--effort", "high"]), "the Third Place: its own seat_models model, at high");
        for (id, l) in [("pane-a", "A"), ("pane-b", "B"), ("pane-c", "C"), ("pane-e", "E")] {
            assert_eq!(args(id, Some(l)), v(&["--model", "opus", "--effort", "xhigh"]), "pane {l}");
        }
        assert_eq!(seat_launch_args(&seat_launch_from(Some(raw), "fresh-d", Some("D"), false)), v(&["--model", "haiku"]), "a seat with no turbo role (not a builder): today's (its seat_models, no effort)");
        assert_eq!(args("fresh", None), Vec::<String>::new(), "a seat with no name at all: today's");
        let bare = r#"{"run_preset":"turbo"}"#;
        assert_eq!(seat_launch_args(&seat_launch_from(Some(bare), THIRD_PLACE_SID, None, false)), v(&["--effort", "high"]), "no seat_models entry: no --model, the effort still");
        assert!(seat_launch_from(Some(raw), "pane-a", Some("A"), true).from_table);
        assert_eq!(TURBO_SEATS.iter().filter(|r| r.0.len() == 1).count(), 0, "no letter in the table (the chair, 08:58Z: by role)");
        // the table is the one place, and every effort in it is one claude takes
        for (seat, model, effort) in TURBO_SEATS {
            assert!(["low", "medium", "high", "xhigh", "max"].contains(effort), "{seat}: {effort}");
            assert!(model.map_or(true, plain_model_name), "{seat}: {model:?}");
        }
    }

    /// Row 2b (the chair, 08:58Z: "the turbo table goes by role, not by letter"): a committee pane the table names nowhere (O, P, any later
    /// letter) is a builder by its role and gets opus at xhigh under turbo; under normal it gets exactly today's argv. A seat that is not a builder
    /// (a fresh pane, a room) is not, whatever its letter.
    #[test]
    fn a_committee_pane_the_table_never_named_gets_turbo_by_its_role() {
        let models = r#""seat_models":{"O":"opus","P":"opus","Q":"sonnet"}"#;
        let v = |a: &[&str]| a.iter().map(|s| s.to_string()).collect::<Vec<_>>();
        let turbo = format!(r#"{{"run_preset":"turbo",{models}}}"#);
        for (id, letter) in [("pane-o", "O"), ("pane-p", "P"), ("pane-q", "Q"), ("pane-z9", "Z9")] {
            assert_eq!(seat_launch_args(&seat_launch_from(Some(&turbo), id, Some(letter), true)), v(&["--model", "opus", "--effort", "xhigh"]), "builder {letter} under turbo");
            for normal in [format!("{{{models}}}"), format!(r#"{{"run_preset":"normal",{models}}}"#)] {
                assert_eq!(seat_launch_args(&seat_launch_from(Some(&normal), id, Some(letter), true)), todays_args(Some(&normal), id, Some(letter)), "builder {letter} under normal");
            }
        }
        assert_eq!(seat_launch_args(&seat_launch_from(Some(&turbo), "fresh-1", Some("Q"), false)), v(&["--model", "sonnet"]), "not a builder: today's, whatever its letter");
    }

    /// Row 5 (the chair, 09:00Z: O and P were born on L with no SEAT MODEL line): a pane is born with its letter ALREADY claimed, so its very
    /// first spawn finds its seat_models entry and, under turbo, its role's effort. pane_letter comes before spawn_claude_pane in every birth.
    #[test]
    fn a_newborn_pane_has_its_letter_before_its_first_spawn() {
        let models = r#"{"seat_models":{"O":"opus"}}"#;
        assert_eq!(seat_launch_args(&seat_launch_from(Some(models), "pane-o", None, true)), Vec::<String>::new(), "control: with no letter yet the seat's model is missed (what O and P got)");
        assert_eq!(seat_launch_args(&seat_launch_from(Some(models), "pane-o", Some("O"), true)), vec!["--model".to_string(), "opus".to_string()]);
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let body_of = |sig: &str| {
            let f = src.split(sig).nth(1).unwrap_or_else(|| panic!("{sig} moved"));
            f.split("\n}\n").next().unwrap_or(f).to_string()
        };
        for sig in ["fn spawn_sibling(", "fn spawn_fresh(", "fn new_room("] {
            let b = body_of(sig);
            let letter = b.find("let letter = pane_letter(&pane_id)?;").unwrap_or_else(|| panic!("{sig}: no letter claim"));
            let spawn = b.find("spawn_claude_pane(").unwrap_or_else(|| panic!("{sig}: no spawn"));
            assert!(letter < spawn, "{sig}: the letter is claimed after the first spawn, so that spawn reads no letter");
            assert_eq!(b.matches("pane_letter(").count(), 1, "{sig}: one claim");
        }
        // the spawn reads the registry pane_letter writes
        assert!(body_of("fn seat_launch(pane_id: &str").contains("read_letters().get(pane_id)"));
        assert!(body_of("fn pane_letter(pane: &str)").contains("write_registry(&letters_path(), &m)"));
    }

    /// Row 3: an unknown value runs as normal and is refused, loudly, never guessed at ("Turbo" is not "turbo").
    #[test]
    fn an_unknown_value_runs_as_normal_and_is_refused() {
        for p in [r#""Turbo""#, r#""TURBO""#, r#"" turbo""#, r#""fast""#, "1", "true", "null", r#"{"turbo":true}"#, r#"["turbo"]"#] {
            let raw = format!(r#"{{"run_preset":{p},"seat_models":{{"A":"sonnet"}}}}"#);
            for (id, letter) in SEATS {
                let l = seat_launch_from(Some(&raw), id, letter, id.starts_with("pane-"));
                assert_eq!(l.preset, RunPreset::Normal, "{p}");
                assert!(l.refused.is_some(), "{p} was not refused");
                assert_eq!(seat_launch_args(&l), todays_args(Some(&raw), id, letter), "{p} {id}: not today's argv");
            }
            let line = run_preset_refusal("pane-a", &seat_launch_from(Some(&raw), "pane-a", Some("A"), true).refused.unwrap());
            assert!(line.starts_with("RUN PRESET REFUSED pane=pane-a") && line.contains(&one_line(&serde_json::from_str::<serde_json::Value>(p).unwrap().to_string(), 80)), "{line}");
        }
        // and the refusal reaches plog, once per spawn
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let f = src.split("fn seat_launch(pane_id: &str)").nth(1).expect("seat_launch moved");
        let body = f.split("\n}\n").next().unwrap_or(f);
        assert!(body.contains("plog(&run_preset_refusal(pane_id, v));"), "the refusal is not logged");
    }

    #[test]
    fn every_seat_and_builder_starting_fresh_gets_the_start_line() {
        for sid in [MAIN_SID, LIBRARIAN_SID, HARMONIA_SID, THIRD_PLACE_SID] {
            assert_eq!(start_line_for(false, sid, false), Some(START_LINE), "{sid}");
        }
        assert_eq!(start_line_for(false, "a-builder", true), Some(START_LINE));
    }

    #[test]
    fn a_resumed_seat_gets_no_start_line() {
        assert_eq!(start_line_for(true, MAIN_SID, false), None);
        assert_eq!(start_line_for(true, "a-builder", true), None);
    }

    #[test]
    fn a_pane_with_no_room_written_into_it_gets_no_start_line() {
        assert_eq!(start_line_for(false, "a-fresh-pane", false), None);
        assert!(!is_builder_dir_name("fresh-1234") && !is_builder_dir_name("room-1234"), "their folders are not builders'");
    }

    #[test]
    fn the_start_line_reads_as_the_apps_message() {
        assert!(cut_at_handback::opens_with_delivery_label(START_LINE));
    }

    /// Wiring: the line is passed before any option that takes a list, which would take it as one more of its own values.
    #[test]
    fn the_start_line_is_passed_before_every_list_option() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let f = src.split(concat!("fn spawn_claude_", "pane(app: AppHandle")).nth(1).expect("spawn_claude_pane moved");
        let body = f.split("\n}\n").next().unwrap_or(f);
        let line = body.find("cmd.arg(line);").expect("the spawn never passes the start line");
        for list in ["\"--allowedTools\"", "\"--disallowedTools\"", "\"--mcp-config\""] {
            assert!(line < body.find(list).unwrap_or_else(|| panic!("{list} moved")), "{list} comes before the start line");
        }
    }

    /// Row 4 (wiring): spawn_claude_pane takes its model and effort from seat_launch, once each, after the resume / session-id arguments.
    #[test]
    fn the_spawn_takes_the_launch_once() {
        let src = crate::read_app_src().expect("read own source").replace("\r\n", "\n");
        let f = src.split("fn spawn_claude_pane(").nth(1).expect("spawn_claude_pane moved");
        let body = f.split("\n}\n").next().unwrap_or(f);
        let resume = body.find("cmd.args([\"--resume\", &pane_id]);").expect("the resume argument moved");
        let launch = body.find("let launch = seat_launch(&pane_id, is_managed_cwd(&cwd) && is_builder_dir_name(&cwd));").expect("spawn does not read seat_launch by the pane's role");
        let effort = body.find("cmd.args([\"--effort\", effort]);").expect("no --effort call");
        assert!(resume < launch && launch < effort);
        assert_eq!(body.matches("\"--effort\"").count(), 1, "one --effort call");
        assert_eq!(body.matches("seat_launch(").count(), 1, "the config is read once per spawn");
    }
}

/// P1, D058 — where a seat lives, and the one keep predicate. Against the real functions and a
/// scratch data + instances root of their own; `resume_pane` and `pty_kill` are `#[tauri::command]`s
/// taking `State`s, so their WIRING is asserted against the source, the method
/// `no_seat_wakes_once_the_close_has_begun` also uses (D758: the row this first named went with READ-ONLY).
#[cfg(test)]
mod where_a_seat_lives_tests {
    use super::*;

    fn scratch(tag: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!("consonance_p1_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        *DIRS.lock().unwrap() = Some(Dirs {
            room: root.join("room").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: root.join("data").display().to_string(),
        });
        root
    }

    fn plog_text() -> String {
        fs::read_to_string(data_dir().join("persist.log")).unwrap_or_default()
    }

    fn fn_body(src: &str, sig: &str) -> String {
        let after = src.split(sig).nth(1).unwrap_or_else(|| panic!("no {sig} — re-point this test"));
        after[..after.find("\n}\n").expect("no end of function")].to_string()
    }

    /// **THE 09-10 01:54 LAUNCH, AS A TEST.** A kept pane whose directory is absent comes back in
    /// the directory `panes.json` names — created — and never in `%USERPROFILE%`.
    #[test]
    fn a_resume_whose_stored_cwd_is_absent_lands_in_that_cwd_created() {
        let _g = DirsGuard::take();
        let root = scratch("absent");
        let cwd = root.join("instances").join("sibling-0ff5eed0");
        assert!(!cwd.exists(), "premise: the directory is not there");

        let got = ensure_resume_cwd("pane-under-test", &cwd.display().to_string());

        assert_eq!(
            got,
            Ok(ResumeCwd::Created),
            "an absent cwd inside the instances root was not made. Left absent, portable-pty's \
             `is_dir` filter drops it and substitutes %USERPROFILE% — B and E on D at 1789026884."
        );
        assert!(cwd.is_dir(), "reported Created, and the directory is not there");
        assert!(
            plog_text().contains("pane=pane-under-test CREATED"),
            "the creation left no row: a directory made silently is the 09-10 morning with a \
             different ending. Log: {:?}",
            plog_text()
        );
        let _ = fs::remove_dir_all(&root);
    }

    /// portable-pty's test is `is_dir`, not `exists`: a FILE at the cwd is substituted exactly
    /// like an absence, and must not be created over either.
    #[test]
    fn a_cwd_that_exists_but_is_a_file_is_refused_and_left_alone() {
        let _g = DirsGuard::take();
        let root = scratch("file");
        let f = root.join("instances").join("sibling-f11e0000");
        fs::create_dir_all(f.parent().unwrap()).expect("scratch");
        fs::write(&f, b"i am a file").expect("scratch file");

        assert!(
            ensure_resume_cwd("p", &f.display().to_string()).is_err(),
            "a FILE was accepted as a working directory — the path portable-pty rehomes while every \
             existence check upstream reports fine"
        );
        assert_eq!(fs::read(&f).expect("the file"), b"i am a file", "the refusal touched the file");
        assert!(plog_text().contains("pane=p REFUSED"), "the refusal left no row");
        let _ = fs::remove_dir_all(&root);
    }

    /// A room, a project, an unmounted drive: absent there is not this app's to fix.
    #[test]
    fn an_absent_cwd_outside_the_instances_root_is_refused_not_created() {
        let _g = DirsGuard::take();
        let root = scratch("outside");
        let room = root.join("rooms").join("somebody");

        assert!(ensure_resume_cwd("p", &room.display().to_string()).is_err(), "an absent room was let through");
        assert!(!room.exists(), "the guard CREATED a directory outside the instances root");
        let _ = fs::remove_dir_all(&root);
    }

    /// `panes.json` travels between machines, so its cwd is input from outside: `..` must not be
    /// able to aim a `create_dir_all` out of the instances root, and nesting is not a sibling.
    #[test]
    fn a_cwd_that_climbs_or_nests_is_refused_even_when_it_starts_inside_the_root() {
        let _g = DirsGuard::take();
        let root = scratch("climb");
        let inst = root.join("instances");
        let climb = format!("{}\\..\\escaped", inst.display());
        let nested = inst.join("sibling-a").join("deeper");

        assert!(ensure_resume_cwd("p", &climb).is_err(), "a `..` cwd was let through");
        assert!(!root.join("escaped").exists(), "a `..` cwd created a directory OUTSIDE the instances root");
        assert!(ensure_resume_cwd("p", &nested.display().to_string()).is_err(), "a nested cwd was created");
        assert!(!nested.exists(), "a nested cwd was created");
        let _ = fs::remove_dir_all(&root);
    }

    /// The other direction, so the guard cannot become an unconditional refusal or creation.
    #[test]
    fn a_directory_that_resolves_is_let_through_as_present() {
        let _g = DirsGuard::take();
        let root = scratch("present");
        let d = root.join("instances").join("sibling-a11fe000");
        fs::create_dir_all(&d).expect("scratch dir");

        assert_eq!(ensure_resume_cwd("p", &d.display().to_string()), Ok(ResumeCwd::Present));
        assert!(!plog_text().contains("CREATED"), "a present directory was reported as created");
        let _ = fs::remove_dir_all(&root);
    }

    /// A recreated `fresh-` dir must come back FRESH — no room, no mount, no permission bypass.
    /// True because the marker is the name, which the cwd string carries; pinned because a
    /// marker that moved into the directory's contents would make recreation an escalation.
    #[test]
    fn a_fresh_pane_whose_directory_is_recreated_is_still_fresh() {
        let _g = DirsGuard::take();
        let root = scratch("fresh");
        let cwd = root.join("instances").join("fresh-0ff5eed0").display().to_string();

        assert_eq!(ensure_resume_cwd("p", &cwd), Ok(ResumeCwd::Created));
        assert!(
            is_fresh_cwd(&cwd),
            "a recreated fresh dir resumes as a briefed, mounted, permission-skipping sibling"
        );
        let _ = fs::remove_dir_all(&root);
    }

    /// **WHERE the guard sits.** It precedes every side effect of `resume_pane` — the CLAUDE.md
    /// write, the jsonl rename, the spawn — its refusal returns before any of them, and nothing in
    /// `resume_pane` un-keeps the pane.
    #[test]
    fn the_resume_guard_precedes_every_side_effect_and_keeps_the_roster_row() {
        let src = crate::read_app_src().expect("read own source");
        let body = fn_body(&src, concat!("fn resume", "_pane("));
        let guard = body
            .find(concat!("ensure_resume", "_cwd("))
            .expect("resume_pane does not check its stored cwd at all");
        for (what, needle) in [
            ("the CLAUDE.md write", concat!("warm_resume", "_brief(")),
            ("the jsonl rename", concat!("set_aside_", "refused(&pane, &jsonl)")),
            ("the pty spawn", concat!("spawn_claude", "_pane(")),
        ] {
            let at = body.find(needle).unwrap_or_else(|| panic!("{what} is gone — re-point this test"));
            assert!(guard < at, "{what} happens before the cwd check");
        }
        let refusal = &body[guard..];
        let ret = refusal.find("return Err(why)").expect("the refusal arm does not return");
        assert!(
            ret < refusal.find(concat!("warm_resume", "_brief(")).unwrap(),
            "the refusal arm falls through into the resume"
        );
        assert!(!body.contains(concat!("write", "_kept(")), "resume_pane writes the kept roster");
    }

    /// **P1b: THE PANE RESUMES ITS OWN CONVERSATION.** `resume_pane` is a `#[tauri::command]`
    /// taking `State`s, so — by the method `the_resume_guard_precedes_every_side_effect` already
    /// uses — its WIRING is asserted against the source. Stated as a limit rather than glossed:
    /// these four read text, so they prove the call is WRITTEN, never that it ran. What proves it
    /// ran is the `RESUMED` / `-> fresh` line each launch writes to `data/persist.log`, and the
    /// board row beside it.
    #[test]
    fn a_kept_pane_whose_transcript_is_on_disk_attempts_a_real_resume() {
        let src = crate::read_app_src().expect("read own source");
        let body = fn_body(&src, concat!("fn resume", "_pane("));
        assert!(
            body.contains(concat!("spawn_claude", "_pane(app.clone(), pane.clone(), cwd.clone(), true,")),
            "resume_pane never asks for a resume. 236 of 236 rows in persist.log read '-> fresh' \
             because of this: the seat wakes as a new session under its old id, warm-briefed from \
             a screen capture, and its real conversation is renamed .orphaned beside it."
        );
        let plan = body.find(concat!("plan", "_resume(")).expect("no plan_resume — re-point this test");
        for (what, needle) in [
            ("the CLAUDE.md write", concat!("warm_resume", "_brief(")),
            ("the jsonl rename", concat!("set_aside_", "refused(&pane, &jsonl)")),
        ] {
            let at = body.find(needle).unwrap_or_else(|| panic!("{what} is gone — re-point this test"));
            assert!(plan < at, "{what} happens before the resume is even planned");
        }
    }

    /// **THE ORDERING TRAP.** The rename to `.jsonl.orphaned` is what makes a resume impossible —
    /// (L368: a pane retired at a task boundary is set aside BEFORE the plan on purpose, by `fresh_on_spawn`, to the attic, not
    /// by this rename; `fresh_start_wiring_tests` pins that path. This trap is about a pane that should have resumed.)
    /// it is the reason the 07-11 decision survived two vendor minors unexamined. It is still
    /// needed on the fallback, so it has to come SECOND.
    #[test]
    fn the_orphan_rename_is_reachable_only_through_the_fallback() {
        let src = crate::read_app_src().expect("read own source");
        let body = fn_body(&src, concat!("fn resume", "_pane("));
        // CONTAINMENT, not source position. The fallback is a closure, so its body is written
        // above the attempt that may never call it — definition order is not execution order,
        // and the first version of this test went red on correct code for exactly that reason.
        let open = body.find("let fresh = |app: AppHandle, refused: Option<&str>|").expect("no fallback closure — re-point this test");
        let close = body[open..].find("\n    };").expect("the fallback closure does not close where expected") + open;
        let rename = body
            .find(concat!("set_aside_", "refused(&pane, &jsonl)"))
            .expect("the orphan rename is gone — re-point this test");
        assert!(
            rename > open && rename < close,
            "the jsonl is renamed aside somewhere other than the fallback. That rename is what \
             makes a resume impossible — the vendor is then asked for a conversation the rename \
             just moved — and it is the whole reason 236 of 236 resumes read '-> fresh'."
        );
        let attempt = body
            .find(concat!("spawn_claude", "_pane(app.clone(), pane.clone(), cwd.clone(), true,"))
            .expect("resume_pane makes no resume attempt at all");
        for call in body.match_indices("fresh(app.clone(), ") {
            assert!(call.0 > attempt, "the fallback is invoked before the resume is attempted");
        }
    }

    /// **A REFUSAL ENDS IN A LIVE PANE.** The 2026-07-11 failure was never that resume did not
    /// work — it was that the pane DIED. A refusal must fall back, not propagate.
    #[test]
    fn a_refused_resume_falls_back_to_a_fresh_pane_and_every_other_error_still_propagates() {
        let src = crate::read_app_src().expect("read own source");
        let body = fn_body(&src, concat!("fn resume", "_pane("));
        let arm = body
            .find(concat!("Err(why) if why.starts_with(RESUME", "_REFUSED)"))
            .expect("a refused resume has no fallback arm — the pane dies, which is 2026-07-11");
        let fell_back = body[arm..].find("fresh(app.clone(), Some(&why))?").expect("the refusal arm spawns nothing");
        let propagated = body[arm..].find("return Err(why)");
        assert!(
            propagated.map_or(true, |p| fell_back < p),
            "the refusal arm propagates the error instead of falling back"
        );
        assert!(
            body.contains("Err(why) => return Err(why)"),
            "every OTHER spawn failure — a withheld seat, a pty that would not open — is being \
             swallowed by the fallback too. Only a refusal has one."
        );
    }

    /// **AND THE REFUSAL IS READ FROM THE CHILD, NOT FROM THE SCREEN.** Measured 2026-09-12 on
    /// 2.1.269: a refused `--resume` exits 1 on the first `try_wait` poll, 3/3 — while the PTY
    /// reader sees no EOF and `alive` stays TRUE three seconds later, 3/3, because this process
    /// still holds `pair.master` and a Windows ConPTY does not close under an open handle.
    /// `alive` is the only liveness `PtySession` keeps, so a refusal not caught here cannot be
    /// caught at all: the pane would sit on an error message and be counted as running.
    #[test]
    fn a_refused_resume_is_caught_from_the_childs_exit_while_it_is_still_reachable() {
        let src = crate::read_app_src().expect("read own source");
        let body = fn_body(&src, concat!("fn spawn_claude", "_pane("));
        // Two `if resume {` blocks live in this function -- the first only chooses `--resume`
        // over `--session-id`. Anchoring on that one let mutant M4 disable the gate and survive.
        let gate = body
            .find("if resume {\n        let t0 = Instant::now();")
            .expect("the resume-confirm gate is gone or no longer guarded by `resume`");
        let wait = body[gate..].find("try_wait()").expect(
            "the refusal is not read from the child. The only other signal here is `alive`, and \
             `alive` was measured staying TRUE across a refusal.",
        );
        let refused = body[gate..]
            .find(concat!("resume_refused", "_row("))
            .expect("no refusal is reported");
        assert!(wait < refused, "the refusal is reported without asking the child");
        let killer = body.find("child.clone_killer()").expect("no killer — re-point this test");
        assert!(
            gate < killer,
            "the check runs after the reader and capture threads are wired up, so a refused \
             resume leaves a seam and a tailer behind for a pane that never existed"
        );
    }

    /// **THE PREDICATE, against a real directory.** Existence is what the vendor tests, so it is
    /// what this tests. Measured 2026-09-12: present -> resumed with the real turns on screen,
    /// 3/3; absent -> "No conversation found with session ID", 5/5.
    #[test]
    fn a_resume_is_planned_exactly_when_the_transcript_is_there() {
        let root = std::env::temp_dir().join(format!("consonance_p1b_plan_{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).expect("scratch");
        let jsonl = root.join("a2122153-a37e-41a6-a86f-534267ec0565.jsonl");

        assert_eq!(
            plan_resume(&jsonl),
            ResumePlan::Fresh,
            "a pane with no transcript would be sent to --resume, and the vendor refuses that"
        );
        fs::write(&jsonl, "{}").expect("write");
        assert_eq!(
            plan_resume(&jsonl),
            ResumePlan::Resume,
            "a pane whose real conversation is right there comes up fresh anyway"
        );
        let _ = fs::remove_dir_all(&root);
    }

    /// The one spelling of the transcript path. `resume_pane` tests it, moves it, and names it in
    /// a row; three spellings is how they drift apart.
    #[test]
    fn the_transcript_path_is_the_vendors_own_encoding_of_the_cwd() {
        let cwd = "C:\\Consonance\\instances\\sibling-07b8a48f";
        let got = pane_jsonl("a2122153-a37e-41a6-a86f-534267ec0565", cwd);
        assert_eq!(got.file_name().unwrap(), "a2122153-a37e-41a6-a86f-534267ec0565.jsonl");
        assert_eq!(
            got.parent().unwrap().file_name().unwrap().to_string_lossy(),
            encode_cwd(cwd),
            "the transcript is looked for somewhere the vendor does not put it"
        );
        assert!(got.starts_with(PathBuf::from(home()).join(".claude").join("projects")));
    }

    /// The sentence D059 stopped writing on the resume path and P1c removes from the file that
    /// was already there. Declared once: three spellings of it is how a grep-based falsifier
    /// quietly stops matching.
    const STALE_HEADING: &str = "Consonance restored this pane from its own capture (the underlying session could not be resumed)";

    /// **P1c: A SEAT THAT REMEMBERS IS NOT HANDED A DOCUMENT SAYING IT DOES NOT.**
    ///
    /// Behavioural, against the real function and a scratch room + instances root of their own.
    /// Measured on D at 02:05, before this: all four live pane cwds held a ~116 KB `CLAUDE.md`
    /// carrying the stale heading, and from 02:03 one of those panes resumes for real.
    #[test]
    fn a_resumed_pane_reads_a_room_that_does_not_say_it_could_not_be_resumed() {
        let _g = DirsGuard::take();
        let root = scratch("p1c_resumed");
        fs::create_dir_all(root.join("instances")).expect("instances root");
        fs::write(room_file(), "# BOOT\n\nTHE-ROOM-RIDES-HERE\n").expect("room master");
        let cwd = root.join("instances").join("sibling-deadbeef");
        fs::create_dir_all(&cwd).expect("cwd");
        let claude_md = cwd.join("CLAUDE.md");
        fs::write(
            &claude_md,
            format!("# stale\n\n# PRIOR CONVERSATION — you have been here before\n\n{}\n\n```\nold screen\n```\n", STALE_HEADING),
        )
        .expect("seed the stale brief");
        // The pane HAS a capture. The resumed intake must decline to bake it, not merely fail to
        // find it — otherwise this test passes for a reason that evaporates in production, where
        // every resumed pane has one.
        fs::write(capture_text_path("pane-under-test"), "❯ old prompt

OLD-SCREEN-BYTES
")
            .expect("seed the capture");

        let wrote = resumed_intake("pane-under-test", &cwd.display().to_string());

        assert!(wrote, "the resumed intake was not written at all");
        let got = fs::read_to_string(&claude_md).expect("CLAUDE.md is gone");
        assert!(
            !got.contains(STALE_HEADING),
            "a pane that resumed still reads that it could not be resumed — the P1c falsifier, \
             checkable with one grep in that pane's cwd"
        );
        assert!(
            !got.contains("OLD-SCREEN-BYTES"),
            "the captured screen was baked in anyway — the seat is handed a lower-fidelity copy              of the conversation it now actually remembers"
        );
        assert!(
            !got.contains("# PRIOR CONVERSATION"),
            "the baked screen is still under the room: the seat is handed a lower-fidelity copy \
             of the conversation it now actually remembers"
        );
        // AMENDED (L294): a pane's file no longer carries BOOT's body, only the line naming it; the bar is still that the file is
        // rewritten as the intake, not deleted.
        assert!(
            got.contains("The room lives in exo_memory/BOOT.md; the librarian holds it.") && !got.contains("THE-ROOM-RIDES-HERE"),
            "the intake was stripped instead of rewritten, or the room's body rides again. This file is the only place a sibling \
             receives the committee brief and the room's pointer; deleting it un-rooms a seat that resumed."
        );
        assert!(
            !cwd.join("CLAUDE.md.new").exists(),
            "the temp file the atomic replace writes was left behind"
        );
        let _ = fs::remove_dir_all(&root);
    }

    /// A fresh dir is UNBRIEFED for life — the room is never written into it, at birth or on any
    /// resume. Its stale file is a false heading over a screen and nothing else, so the correct
    /// end state is the absence stock claude expects, not a zero-byte room.
    #[test]
    fn a_resumed_fresh_pane_is_left_unbriefed_rather_than_holding_a_false_one() {
        let _g = DirsGuard::take();
        let root = scratch("p1c_fresh");
        fs::create_dir_all(root.join("instances")).expect("instances root");
        fs::write(room_file(), "# BOOT\n\nTHE-ROOM-RIDES-HERE\n").expect("room master");
        let cwd = root.join("instances").join("fresh-deadbeef");
        fs::create_dir_all(&cwd).expect("cwd");
        fs::write(cwd.join("CLAUDE.md"), format!("{}\n", STALE_HEADING)).expect("seed");
        assert!(is_fresh_cwd(&cwd.display().to_string()), "premise: this dir is fresh");

        assert!(resumed_intake("pane-under-test", &cwd.display().to_string()));

        assert!(
            !cwd.join("CLAUDE.md").exists(),
            "a fresh pane was left holding a brief — the room leaked in through the restore path, \
             which unbriefed is supposed to be a property of the dir for life"
        );
        let _ = fs::remove_dir_all(&root);
    }

    /// Only a managed instance dir is ours to rewrite. A room, a project, an unmounted drive: no.
    #[test]
    fn an_unmanaged_cwd_keeps_whatever_claude_md_it_has() {
        let _g = DirsGuard::take();
        let root = scratch("p1c_unmanaged");
        fs::create_dir_all(root.join("instances")).expect("instances root");
        let outside = root.join("somebody_elses_project");
        fs::create_dir_all(&outside).expect("cwd");
        fs::write(outside.join("CLAUDE.md"), "THEIRS").expect("seed");

        assert!(!resumed_intake("pane-under-test", &outside.display().to_string()));

        assert_eq!(
            fs::read_to_string(outside.join("CLAUDE.md")).unwrap(),
            "THEIRS",
            "an unmanaged cwd's CLAUDE.md was rewritten"
        );
        let _ = fs::remove_dir_all(&root);
    }

    /// **P1c §2: THE WINDOW REPORTS ITS MARGIN; NOTHING ASSERTS ITS WIDTH.** A test on the
    /// constant would pin how `RESUME_CONFIRM` is SPELLED and say nothing about whether it is
    /// wide enough. What this asserts is that the elapsed RIDES and varies — so the falsifiers
    /// ("a latency above half the window") can be read out of `persist.log` on machines slower
    /// than this one.
    #[test]
    fn the_refusal_row_carries_the_elapsed_margin_and_not_a_constant() {
        let quick = resume_refused_row("pane-x", 1, 0);
        let slow = resume_refused_row("pane-x", 1, 412);
        assert!(quick.starts_with(RESUME_REFUSED), "the fallback keys on this prefix");
        assert!(quick.contains("pane=pane-x") && quick.contains("exit=1"));
        assert!(quick.contains("after=0ms"), "the refusal row carries no elapsed field: {quick}");
        assert!(slow.contains("after=412ms"), "{slow}");
        assert_ne!(quick, slow, "the elapsed field is a constant, so it measures nothing");
    }

    /// **WIRING.** `resume_pane` is a `#[tauri::command]` taking `State`s, so this reads the
    /// source: it proves the call is written, never that it ran. What proves it ran is the
    /// `intake_rewritten=` field on the RESUMED row in `data/persist.log`.
    #[test]
    fn the_resume_arm_rewrites_the_intake_before_the_pane_that_reads_it_exists() {
        let src = crate::read_app_src().expect("read own source");
        let body = fn_body(&src, concat!("fn resume", "_pane("));
        let rewrite = body
            .find(concat!("resumed", "_intake(&pane, &cwd)"))
            .expect("the resume path never rewrites the intake — the resumed seat reads the warm \
                     brief from its last life, headed 'could not be resumed'");
        let attempt = body
            .find(concat!("spawn_claude", "_pane(app.clone(), pane.clone(), cwd.clone(), true,"))
            .expect("resume_pane makes no resume attempt at all");
        assert!(
            rewrite < attempt,
            "the intake is rewritten after the pty is spawned, so the only reader of that file is \
             already running while it is being replaced. A stale brief read once is cheaper than \
             a torn one."
        );
    }

    /// **WIRING.** One formatter builds the refusal row, so the elapsed cannot be dropped by a
    /// second spelling of it appearing in the spawn funnel.
    #[test]
    fn the_refusal_row_has_exactly_one_author() {
        let src = crate::read_app_src().expect("read own source");
        let body = fn_body(&src, concat!("fn spawn_claude", "_pane("));
        assert!(
            body.contains(concat!("resume_refused", "_row(&pane_id, exit, after)")),
            "the spawn funnel does not build its refusal row through the one formatter that \
             carries the margin"
        );
        assert!(
            !body.contains(concat!("format!(\"{RESUME", "_REFUSED}")),
            "a second spelling of the refusal row is back in the spawn funnel, and it is the one \
             that can quietly lose the elapsed field"
        );
    }

    /// **THE ONE PREDICATE, driven off the seat list.** Every fixed seat and every kept pane is
    /// kept; nothing else is. A fourth seat added to `fixed_id_seats()` is covered here with no
    /// edit, because the predicate reads that list rather than repeating it.
    #[test]
    fn every_fixed_seat_and_every_kept_pane_is_kept_by_the_one_predicate() {
        let _g = DirsGuard::take();
        let root = scratch("predicate");
        let kept = vec![KeptPane { pane: "k1".into(), cwd: "C:\\x".into(), label: String::new() }];
        for (role, sid, _) in fixed_id_seats() {
            assert!(is_kept_or_fixed(&sid, &[]), "the {role} seat is not kept by the predicate");
        }
        assert!(is_kept_or_fixed("k1", &kept), "a kept pane is not kept");
        assert!(!is_kept_or_fixed("5add1e00-0000-4000-8000-0000000005ad", &kept), "a stranger is kept");
        let _ = fs::remove_dir_all(&root);
    }

    /// **CLOSING A FIXED SEAT NEVER RETIRES ITS CAPTURE** — the `:7104` defect: `pty_kill` spared
    /// `MAIN_SID` alone, so closing the librarian's pane archived the capture it wakes from.
    #[test]
    fn closing_any_fixed_seat_keeps_its_capture_and_closing_a_stranger_does_not() {
        let _g = DirsGuard::take();
        let root = scratch("kill");
        let body = "\u{276f} a real exchange\n\nand its answer\n\n".repeat(20); // >200 B: archived, not dropped
        let stranger = "5add1e00-0000-4000-8000-0000000005ad";
        let seats = fixed_id_seats();
        for (_, sid, _) in seats.iter() {
            fs::write(capture_text_path(sid), &body).expect("seed a seat's capture");
            set_aside_capture_unless_kept(sid);
        }
        fs::write(capture_text_path(stranger), &body).expect("seed a stranger");
        set_aside_capture_unless_kept(stranger);

        for (role, sid, _) in seats.iter() {
            assert!(
                capture_text_path(sid).is_file(),
                "closing the {role} seat retired its capture — no fixed seat is in panes.json, so \
                 a kill-side keep test that names Main alone archives the rest"
            );
        }
        assert!(!capture_text_path(stranger).is_file(), "closing a stranger kept its capture — the kill stopped retiring");
        let _ = fs::remove_dir_all(&root);
    }

    /// **BOTH ROSTER KEEP SITES GO THROUGH THE ONE PREDICATE** — the ruling's falsifier is a fourth
    /// seat caught at one site and missed at the other, which only a second hand-kept list allows.
    #[test]
    fn both_roster_keep_sites_decide_through_the_one_predicate() {
        let src = crate::read_app_src().expect("read own source");
        let kill = fn_body(&src, concat!("fn pty", "_kill("));
        assert!(kill.contains(concat!("set_aside_capture", "_unless_kept(")), "pty_kill does not decide through the predicate");
        assert!(!kill.contains(concat!("MAIN", "_SID")), "pty_kill names a seat by hand again");
        let gc = fn_body(&src, concat!("fn gc", "_captures("));
        assert!(gc.contains(concat!("is_kept", "_or_fixed(")), "gc_captures does not decide through the predicate");
        assert!(!gc.contains(concat!("keep", ".insert(")), "gc_captures keeps a hand list again");
    }
}

/// D143 (pane A) — a pane's claude process ending by itself. The decision is pane_exit.rs's, tested there; these pin
/// the wiring it depends on and the keep-warm row built on D138's.
#[cfg(test)]
mod pane_exit_wiring_tests {
    use super::*;

    fn body_of(src: &str, sig: &str) -> String {
        let after = src.split(sig).nth(1).unwrap_or_else(|| panic!("no {sig} — re-point this test"));
        after[..after.find("\n}\n").expect("no end of function")].to_string()
    }
    fn src() -> String {
        crate::read_app_src().expect("read own source").replace("\r\n", "\n")
    }

    fn kept(pane: &str, cwd: &str) -> KeptPane {
        KeptPane { pane: pane.to_string(), cwd: cwd.to_string(), label: String::new() }
    }

    /// D424 ITEM 1: a committee pane resumes in the folder its kept record holds; a fixed seat in its own; a committee
    /// pane with no record (or an empty folder) and every human pane are left to the ↻, whatever the record says.
    #[test]
    fn a_committee_pane_resumes_where_its_kept_record_says_and_a_human_pane_never() {
        let rec = [kept("c88002b1-74d8", "C:/Consonance/instances/sibling-a"), kept("blank", "  "), kept("room", "C:/rooms/x")];
        assert_eq!(reopen_seat(None, "committee", &rec, "c88002b1-74d8"), (pane_exit::Seat::Committee, Some("C:/Consonance/instances/sibling-a".to_string())));
        assert_eq!(reopen_seat(None, "committee", &rec, "nobody"), (pane_exit::Seat::Human, None), "a committee pane with no record was reopened");
        assert_eq!(reopen_seat(None, "committee", &rec, "blank"), (pane_exit::Seat::Human, None), "an empty folder was resumed in");
        assert_eq!(reopen_seat(None, "human", &rec, "room"), (pane_exit::Seat::Human, None), "a human pane was reopened");
        assert_eq!(reopen_seat(Some("C:/main".to_string()), "main", &[], MAIN_SID), (pane_exit::Seat::Fixed, Some("C:/main".to_string())));
    }

    /// D424 ITEM 2, WIRED: the door asks the exit gate before the delivery decision; the drain asks it before any reading,
    /// refuses and tells the sender, and takes nothing for a pane that is not open; the stamp reader asks whether the
    /// stamp is the dead child's.
    #[test]
    fn the_door_and_the_drain_ask_the_exit_gate_first() {
        let s = src();
        let door = body_of(&s, "fn gate_or_queue(");
        let (g, d) = (door.find("exit_gate_for(app, pane_id)").expect("the door does not ask the exit gate"), door.find("drain_decision(").unwrap());
        assert!(g < d, "the door decides delivery before it asks whether the child exited");
        assert!(door[g..d].contains("pane_exit::refused_row(") && door[g..d].contains("return Some(row);"), "the door's refusal is not returned to the sender");
        let drain = body_of(&s, "fn drain_inboxes(");
        let at = |n: &str| drain.find(n).unwrap_or_else(|| panic!("drain_inboxes has no {n}"));
        let (gate, refuse, tell, stop, read, take) = (at("exit_gate_for(app, &pane)"), at(".take_refused(&pane, exit,"), at("tell_refused_sender("), at("if exit != pane_exit::ExitGate::Open {\n            return;\n        }"), at("pane_state(&app.state::<PaneEmus>(), &pane)"), at(".take_ready_read("));
        assert!(gate < refuse && refuse < tell && tell < stop && stop < read && read < take, "exit gate -> refusals -> told -> stop -> reading -> take is out of order");
        assert!(body_of(&s, "fn read_stamp(").contains("gate_stamp(&raw, harvest_guard::recover(reopened_at().lock()).get(pane).copied())"), "the stamp reader does not ask about the reopen");
    }

    /// D424 ITEM 2, AFTER THE REOPEN, at the stamp: the dead child's last Stop stamp (O's, before the reopen) reads as no
    /// stamp for the reopened child, so the screen gate decides; the new child's own stamp, written after, reads as itself;
    /// a pane never reopened keeps its stamp.
    #[test]
    fn the_dead_childs_ready_stamp_is_not_the_reopened_childs() {
        let reopen = iso_utc_ms("2026-10-21T04:25:00.000Z");
        let old = r#"{"ready":true,"at":"2026-10-21T04:12:31.000Z","event":"stop"}"#;
        let new = r#"{"ready":true,"at":"2026-10-21T04:26:10.000Z","event":"stop"}"#;
        let timeless = r#"{"ready":true}"#;
        assert_eq!(gate_stamp(old, reopen), Stamp::Absent, "the dead child's ready stamp let a message into the new one");
        assert_eq!(gate_stamp(timeless, reopen), Stamp::Absent);
        assert_eq!(gate_stamp(new, reopen), Stamp::Done, "the new child's own stamp was ignored");
        assert_eq!(gate_stamp(old, None), Stamp::Done, "a pane never reopened lost its stamp");
        assert_eq!(gate_stamp(r#"{"ready":false,"at":"2026-10-21T04:26:10.000Z"}"#, reopen), Stamp::Working);
    }

    /// D424 CUT, WIRED (P's items 1, 2 and 5): the sender is chosen by `refusal_recipient`, and a lettered one gets a NOT
    /// TOLD row naming its letter, never a note; both new-session paths (the automatic reopen's Ok arm and the ↻) drop the
    /// exit and record the reopen after the new session is in, and the ↻ restarts the held messages' wait before it.
    #[test]
    fn the_cut_tells_only_fixed_senders_and_both_new_sessions_clear_the_exit() {
        let s = src();
        let tell = body_of(&s, "fn tell_refused_sender(");
        assert!(tell.contains("pane_exit::refusal_recipient(text)"), "the sender is not chosen by refusal_recipient");
        let nt = tell.find("pane_exit::Recipient::NotTold(letter) =>").expect("no NotTold arm");
        let arm = &tell[nt..tell.find("pane_exit::Recipient::Nobody => return,").expect("no Nobody arm")];
        assert!(arm.contains("REFUSAL NOT TOLD -> pane:{letter}"), "the NOT TOLD row does not name the letter");
        assert!(arm.trim_end().ends_with("return;\n        }"), "the NotTold arm goes on to route the note");
        assert!(!tell.contains("sender_of("), "the old any-sender path is still there");
        let reopen = body_of(&s, "fn pty_reopen(");
        let at = |b: &str, n: &str| b.find(n).unwrap_or_else(|| panic!("no {n}"));
        assert!(at(&reopen, "restart_wait(&pane, Instant::now())") < at(&reopen, "insert_pane(") && at(&reopen, "insert_pane(") < at(&reopen, "new_session_for(&pane)"),
            "the ↻: restart the wait, insert, then clear the exit and record the reopen");
        let exit = body_of(&s, "fn on_pane_exit(");
        assert!(at(&exit, "insert_pane(&app.state::<Panes>(), pane.to_string(), session);") < at(&exit, "new_session_for(pane)"),
            "the automatic reopen does not clear the exit after the new session is in");
    }

    /// D424 ITEM 1, WIRED: the reopen is marked under way BEFORE the exit is recorded (so the gate never refuses what
    /// should wait), the held messages' wait restarts BEFORE the new pid lands, and the mark is cleared on both arms.
    #[test]
    fn the_reopen_is_marked_before_the_exit_and_cleared_after_the_new_pid() {
        let body = body_of(&src(), "fn on_pane_exit(");
        let at = |n: &str| body.find(n).unwrap_or_else(|| panic!("on_pane_exit has no {n}"));
        assert!(body.contains("reopen_seat(fixed_seat_cwd(pane), &role, &read_kept(), pane)"), "a committee pane's folder is not looked up");
        assert!(at("reopening().lock()).insert(pane.to_string())") < at("pane_exits().lock()).insert("), "the exit is recorded before the reopen is marked");
        let (restart, insert) = (at("restart_wait(pane, Instant::now())"), at("insert_pane(&app.state::<Panes>(), pane.to_string(), session);"));
        assert!(restart < insert, "the new pid lands before the held messages' wait restarts");
        assert_eq!(body.matches("reopening().lock()).remove(pane)").count(), 2, "the reopen mark is not cleared on both arms");
        assert!(at("reopened_at().lock()).insert(") < at("spawn_claude_pane("), "the reopen time is set after the new child could stamp");
    }

    /// The exited pane's row says EXITED even when its transcript ends on an open AskUserQuestion — a dead process is
    /// waiting on nobody.
    #[test]
    fn an_exited_pane_s_row_says_exited_not_waiting_on_you() {
        let r = keep_warm_row_for("0c0c0c0a", "main", Duration::from_secs(3700), Some("x"), Some("2026-09-25T13:20:00Z"), true);
        assert!(r.contains("process EXITED"), "{r}");
        assert!(!r.contains("waiting on YOUR answer"), "{r}");
    }

    /// And D138's row is untouched for a live pane.
    #[test]
    fn a_live_pane_s_row_is_d138_s_word_for_word() {
        let (d, w) = (Duration::from_secs(3700), Some("2026-09-25T02:04:45Z"));
        assert_eq!(keep_warm_row_for("0c0c0c0b", "librarian", d, Some("x"), w, false), keep_warm_report_row("0c0c0c0b", "librarian", d, Some("x"), w));
        assert_eq!(keep_warm_row_for("0c0c0c0b", "librarian", d, Some("x"), None, false), keep_warm_report_row("0c0c0c0b", "librarian", d, Some("x"), None));
    }

    /// THE ONE WATCHER: the waiter thread that already emitted pty-exit is the one that reports the exit — with the
    /// child's own code, after the emit. No second watcher was added.
    #[test]
    fn the_existing_waiter_reports_the_exit() {
        let body = body_of(&src(), "fn spawn_claude_pane(");
        let wait = body.find("let code = child.wait().ok().map(|st| st.exit_code());").expect("the waiter drops the exit code");
        let emit = body.find("app.emit(\"pty-exit\", &pane_id)").expect("pty-exit is gone");
        let report = body.find("on_pane_exit(&app, &pane_id, pid, code);").expect("the waiter does not report the exit");
        assert!(wait < emit && emit < report, "wait -> pty-exit -> on_pane_exit is out of order");
        assert_eq!(body.matches("child.wait()").count(), 1, "a second wait on the child");
    }

    /// on_pane_exit: an exit counts only if the map still holds THIS pid and no Leave has begun; the decision comes
    /// before any spawn; the ONE spawn in it is behind the ReopenOnce guard; the reopen goes through insert_pane.
    #[test]
    fn the_reopen_is_behind_the_once_guard_and_only_for_our_own_child() {
        let body = body_of(&src(), "fn on_pane_exit(");
        assert!(body.contains("s.pid == pid"), "an exit is counted without asking whether it is this child's");
        assert!(body.contains("LEAVE_PHASE.load(Ordering::SeqCst) == LEAVE_IDLE"), "a Leave's own kills could reopen a seat");
        let decide = body.find("pane_exit::decide(").expect("no decision");
        let guard = body.find("if action != pane_exit::ExitAction::ReopenOnce {\n        return;\n    }").expect("no ReopenOnce guard");
        let spawn = body.find("spawn_claude_pane(").expect("no reopen");
        assert!(decide < guard && guard < spawn, "decide -> guard -> spawn is out of order");
        assert_eq!(body.matches("spawn_claude_pane(").count(), 1, "more than one spawn in on_pane_exit");
        assert!(body[spawn..].contains("insert_pane(&app.state::<Panes>(), pane.to_string(), session);"), "the reopen does not land in Panes");
    }

    /// keep-warm consults the exit record and never pings an exited child.
    #[test]
    fn keep_warm_skips_an_exited_child() {
        let body = body_of(&src(), "fn keep_warm_tick(");
        let call = body.find("match keep_warm_decision(on, &pane,").expect("the one decision");
        let arm = body.find("_ if exited => {").expect("keep-warm may ping a dead pane: no exited arm");
        let ping = body.find("KeepWarm::Ping => {").expect("no Ping arm");
        assert!(call < arm && arm < ping, "the exited arm must come before Ping, or a dead pane is pinged");
        assert!(body[arm..ping].contains("KEEP_WARM_EXITED"), "the exited arm does not record why");
        assert!(body.contains("keep_warm_row_for(") && body.contains("awaiting.as_deref(), exited)"), "the row is not told the pane exited");
    }
}

// L363 part B's rows sit at the END of the file: their text holds the literal "fn spawn_claude_pane(" that every spawn row searches for,
// and above the fn it was found first (18 rows failed on the first run, brun_green_all.log).
#[cfg(test)]
mod pane_build_dir_tests {
    use super::*;
    #[test]
    fn a_lettered_pane_builds_in_its_own_folder_under_the_scratch_root() {
        let root = Path::new(r"C:\consonance-scratch");
        assert_eq!(pane_build_dir(Some(root), Some("O")), Some(root.join(".build").join("O")));
        assert_eq!(pane_build_dir(Some(root), Some("A2")), Some(root.join(".build").join("A2")));
        assert_eq!(pane_build_dir(Some(root), Some("Z99")), Some(root.join(".build").join("Z99")));
    }
    #[test]
    fn no_folder_for_anything_that_is_not_a_letter_or_with_no_scratch_root() {
        let root = Path::new(r"C:\consonance-scratch");
        for bad in ["", "#", "o", "AB", "A0", "A100", "A-", "..", r"..\x", "O/..", " O", "Ö"] {
            assert_eq!(pane_build_dir(Some(root), Some(bad)), None, "{bad:?}");
        }
        assert_eq!(pane_build_dir(Some(root), None), None, "Main and the librarian have no letter");
        assert_eq!(pane_build_dir(None, Some("O")), None, "no scratch root, no folder");
    }
    #[test]
    fn the_scratch_root_is_the_env_first_then_scratch_dir_in_the_config() {
        let cfg = r#"{"scratch_dir":"C:\\consonance-scratch","data_dir":"C:\\Consonance\\data"}"#;
        assert_eq!(scratch_root_from(Some(r"D:\s".into()), Some(cfg)), Some(PathBuf::from(r"D:\s")));
        assert_eq!(scratch_root_from(None, Some(cfg)), Some(PathBuf::from(r"C:\consonance-scratch")));
        assert_eq!(scratch_root_from(Some("  ".into()), Some(cfg)), Some(PathBuf::from(r"C:\consonance-scratch")), "a blank env is unset");
        assert_eq!(scratch_root_from(None, Some(&format!("\u{feff}{cfg}"))), Some(PathBuf::from(r"C:\consonance-scratch")), "a BOM is read past");
    }
    #[test]
    fn no_scratch_root_when_neither_is_set_or_the_config_cannot_be_read() {
        for raw in ["", "{ not json", "{}", r#"{"scratch_dir":""}"#, r#"{"scratch_dir":"   "}"#, r#"{"scratch_dir":7}"#] {
            assert_eq!(scratch_root_from(None, Some(raw)), None, "{raw:?}");
        }
        assert_eq!(scratch_root_from(None, None), None, "no config file");
    }
    #[test]
    fn the_spawn_sets_cargo_target_dir_from_the_pane_letter_and_never_over_one_already_set() {
        let s = crate::read_app_src().unwrap();
        let spawn = &s[s.find("fn spawn_claude_pane(").expect("the spawn")..];
        let spawn = &spawn[..spawn.find("\n}\n").unwrap()];
        let block = "    let scratch = scratch_root();\n    if std::env::var_os(\"CARGO_TARGET_DIR\").is_none() {\n        if let Some(dir) = pane_build_dir(scratch.as_deref(), read_letters().get(&pane_id).map(String::as_str)) {\n            cmd.env(\"CARGO_TARGET_DIR\", &dir);";
        assert!(spawn.contains(block), "the one site, keyed by the pane's letter, guarded by an existing CARGO_TARGET_DIR");
        assert_eq!(spawn.matches("CARGO_TARGET_DIR").count(), 3, "set in one place only (the guard, the env, the log line)");
    }
    #[test]
    fn every_seat_resolves_shared_node_tools_from_one_folder_and_never_over_a_node_path_already_set() {
        let root = Path::new(r"C:\consonance-scratch");
        assert_eq!(shared_tools_dir(Some(root)), Some(root.join(".tools").join("node_modules")));
        assert_eq!(shared_tools_dir(None), None, "no scratch root, no NODE_PATH");
        let s = crate::read_app_src().unwrap();
        let spawn = &s[s.find("fn spawn_claude_pane(").expect("the spawn")..];
        let spawn = &spawn[..spawn.find("\n}\n").unwrap()];
        assert!(spawn.contains("    if std::env::var_os(\"NODE_PATH\").is_none() {\n        if let Some(dir) = shared_tools_dir(scratch.as_deref()) {\n            cmd.env(\"NODE_PATH\", &dir);"), "every seat, guarded by an existing NODE_PATH");
        assert_eq!(spawn.matches("NODE_PATH").count(), 2, "set in one place only (the guard, the env)");
    }
}

/// L368 piece 2 (O): the fresh-start marker's wiring. The marker's own behaviour (moved aside, spent, nothing deleted, the full switch)
/// is tested in `fresh_start.rs`; these pin where it is read, where it is not, and the id a retired builder comes back on.
#[cfg(test)]
mod fresh_start_wiring_tests {
    fn src() -> String {
        crate::read_app_src().unwrap().replace("\r\n", "\n")
    }
    fn body(s: &str, head: &str) -> String {
        let f = s.split(head).nth(1).unwrap_or_else(|| panic!("{head} moved — re-point this test"));
        f.split("\n}\n").next().unwrap_or(f).to_string()
    }

    /// Marker present: no `--resume`. Every spawn that decides resume reads the marker first, so the transcript is already in the
    /// attic when `exists()` is read (and `fresh_start.rs` proves the move: the jsonl is gone, the attic copy reads back).
    #[test]
    fn every_seat_spawn_reads_the_marker_before_it_decides_to_resume() {
        let s = src();
        for (f, marker, decision) in [
            ("fn spawn_third_place(", "fresh_on_spawn(THIRD_PLACE_SID, &cwd);", "let resume = transcript.exists();"),
            ("fn spawn_librarian(", "fresh_on_spawn(LIBRARIAN_SID, &cwd);", "let resume = transcript.exists();"),
            ("fn spawn_main(", "fresh_on_spawn(MAIN_SID, &cwd);", "let resume = transcript.exists();"),
            ("fn resume_pane(", "fresh_on_spawn(&pane, &cwd);", "let plan = plan_resume(&jsonl);"),
        ] {
            let b = body(&s, f);
            let m = b.find(marker).unwrap_or_else(|| panic!("{f}: the marker is never read"));
            let d = b.find(decision).unwrap_or_else(|| panic!("{f}: its resume decision moved"));
            assert!(m < d, "{f}: the marker is read after the resume is decided, so a retired seat would resume");
        }
    }

    /// Does this source touch a seat's fresh start: its marker, or any of the functions that start one?
    pub(super) fn starts_fresh(b: &str) -> bool {
        ["fresh_start::", "fresh_on_spawn(", "fresh_after_ring(", "fresh_in(", "builder_respawn_fresh("].iter().any(|n| b.contains(n))
    }

    /// The rows that ask `starts_fresh` for a no would all pass if a name in it went stale, so it must say yes where one is used.
    #[test]
    fn starts_fresh_sees_every_way_the_code_starts_a_seat_fresh() {
        let s = src();
        for f in ["fn spawn_main(", "fn builder_respawn_fresh(", "fn fresh_on_spawn(", "fn fresh_after_ring(", "fn mark_after_hand_off(", "fn pane_call_chair_exec("] {
            assert!(starts_fresh(&body(&s, f)), "{f}");
        }
        for f in ["fn builder_respawn_fresh(", "fn fresh_on_spawn(", "fn fresh_after_ring(", "fn fresh_in("] {
            assert!(s.contains(&format!("\n{f}")), "{f} is gone: starts_fresh looks for a name nobody has");
        }
    }

    /// Crash: `--resume`. The crash path never reads or writes a marker, and still asks for the same session back.
    /// AMENDED L374 (pane P): the two pins on a constant `true` are gone, because the rule changed: a reopen resumes when the
    /// transcript is on disk and starts fresh when it is not (after a retire it is in the attic, and `--resume` is refused). The
    /// crash case keeps its transcript, so it still resumes; `l374_seat_close_tests` pins the decision and proves it on files.
    #[test]
    fn a_crash_still_resumes_and_never_touches_the_marker() {
        let s = src();
        for f in ["fn on_pane_exit(", "fn pty_reopen("] {
            let b = body(&s, f);
            assert!(!starts_fresh(&b), "{f} reads or writes the fresh-start marker: a crash would wake a seat blank");
            assert!(b.contains("spawn_claude_pane(app.clone(), pane"), "{f}: its reopen spawn moved");
        }
        // a crash leaves its transcript on disk, so `reopen_resumes` asks for the same session back; only a seat whose transcript
        // was moved to the attic (a retire) starts fresh on its id instead of being refused (2026-12-14, D)
        assert!(body(&s, "fn on_pane_exit(").contains("let resume = reopen_resumes(pane, &cwd);"));
        assert!(body(&s, "fn on_pane_exit(").contains("spawn_claude_pane(app.clone(), pane.to_string(), cwd.clone(), resume, skip_perms)"));
        assert!(body(&s, "fn pty_reopen(").contains("let resume = reopen_resumes(&pane, &resolved_cwd);"));
        assert!(body(&s, "fn pty_reopen(").contains("spawn_claude_pane(app.clone(), pane.clone(), resolved_cwd.clone(), resume, skip_perms)"));
    }

    /// A reopen of a pane with no transcript on disk does not ask for `--resume` (claude refuses it and the seat cannot start).
    #[test]
    fn a_reopen_with_no_transcript_on_disk_starts_fresh() {
        assert!(!super::reopen_resumes("00000000-dead-4000-8000-no-such-pane", "C:\\no\\such\\dir\\for\\a\\test"));
    }

    /// A replaced child's late exit is not the pane's: not while it is being started again, and not once a newer pid holds it.
    #[test]
    fn the_late_exit_of_a_replaced_child_is_not_the_panes() {
        assert!(super::replaced_child_from(true, None, Some(7)), "an exit while the seat is being started again");
        assert!(super::replaced_child_from(false, Some(Some(8)), Some(7)), "an exit after a newer child is in");
        assert!(!super::replaced_child_from(false, Some(Some(7)), Some(7)), "the pane's own child exiting");
        assert!(!super::replaced_child_from(false, None, Some(7)), "an exit with nothing in the map (a plain close)");
        let w = body(&src(), "fn spawn_claude_pane(");
        let guard = w.find("if !exit_of_replaced_child(&app, &pane_id, pid) {").expect("the waiter does not ask whose exit it is");
        assert!(guard < w.find("app.emit(\"pty-exit\", &pane_id)").unwrap(), "pty-exit is sent before the replaced-child check");
    }

    /// Harmonia's lap-close watch has the same off switch as the chair's and the librarian's.
    #[test]
    fn harmonias_lap_close_watch_obeys_intake_full() {
        let b = body(&src(), "fn start_harmonia_lap_close_watch(");
        let off = b.find("fresh_start::enabled(fs::read_to_string(config_path()).ok().as_deref())").expect("Harmonia's watch ignores the off switch");
        assert!(off < b.find("fresh_start::mark(").unwrap(), "Harmonia is marked before the switch is read");
    }

    /// The letter is inherited: a retired builder comes back on its OWN pane id (letters are keyed by pane id), and nothing on the
    /// retire path writes the letter table or mints an id.
    #[test]
    fn a_builder_started_fresh_comes_back_on_its_own_id_and_keeps_its_letter() {
        let s = src();
        let r = body(&s, "fn builder_respawn_fresh(");
        assert!(r.contains("spawn_claude_pane(app.clone(), pane.to_string(), cwd.to_string(), resume,"), "respawned on another id");
        assert!(r.contains("insert_pane(&app.state::<Panes>(), pane.to_string(), session)"), "inserted under another id");
        for f in ["fn builder_respawn_fresh(", "fn fresh_after_ring(", "fn fresh_on_spawn("] {
            let b = body(&s, f);
            for bad in ["letters_path(", "pane_letter(", "Uuid", "uuid"] {
                assert!(!b.contains(bad), "{f} touches {bad}: a retire must not move or mint a letter");
            }
        }
    }

    /// The trigger: one retire call after delivery in each ring executor; at the librarian it guards the L218 cut (retire wins).
    #[test]
    fn a_delivered_hand_back_starts_its_builder_fresh_and_that_wins_over_the_cut() {
        let s = src();
        let chair = body(&s, "fn pane_call_chair_exec(");
        // AMENDED at the L368 landing (P), by name: the rule changed. Under a fanout round a held hand-back has LANDED (B's seam
        // 2<->3, the librarian's 06:5x ruling), so pane_call_chair_exec retires on the held arm as well as after a delivery: two
        // calls, not one. The delivered call still sits only on the Ok arm.
        // AMENDED again, by name: the rule changed once more. A hand-back that waits in the inbox has been handed over too, so the
        // queued arm retires as well (`a_queued_hand_back_starts_its_builder_fresh`): three calls. The delivered call is still the last.
        assert_eq!(chair.matches("fresh_after_ring(").count(), 3, "one retire on the held arm, one on the queued arm, one after a delivery");
        let (ok, call, err) = (chair.find("Ok(_) => {").unwrap(), chair.rfind("fresh_after_ring(").unwrap(), chair.find("Err(e) => {").unwrap());
        assert!(ok < call && call < err, "the delivered retire only on a delivered ring");
        assert!(chair[call..err].contains("fresh_after_ring(app, letter, ring)"), "the delivered retire reads the pane's own ring");
        let lib = body(&s, "fn pane_call_librarian_exec(");
        assert!(lib.contains("if !fresh_after_ring(app, letter, text) {\n                cut_at_handback_after_ring(app, letter, text);\n            }"),
            "the cut runs only when the ring did not retire the pane");
        assert!(body(&s, "fn fresh_after_ring(").contains("fresh_start::is_handback_ring(text)"), "a second hand-back detector");
    }

    /// L368 landing (P), fix (a), B's catch at seam 2<->3: under a fanout round the N-1 hand-backs are HELD (kept, MAIN not woken),
    /// and the held arm returns before the delivery. Without a retire there, the collected builders never retire. The held arm must
    /// retire the pane on its own ring before it returns, and after it is kept (the collect decides first).
    #[test]
    fn a_held_fanout_hand_back_starts_its_builder_fresh() {
        let s = src();
        let chair = body(&s, "fn pane_call_chair_exec(");
        let held = chair.find("FanoutStep::Held(reply) => {").expect("the held arm");
        let ret = held + chair[held..].find("return reply;").expect("the held arm returns the reply");
        let arm = &chair[held..ret];
        assert!(arm.contains("fresh_after_ring(app, letter, ring);"), "the held arm retires the builder on its own ring");
        assert!(chair.find("fanout_collect_at(").unwrap() < held + arm.find("fresh_after_ring(").unwrap(), "kept first, then retired");
    }

    /// The queued arm of a ring executor: from the gate that queues the ring to its `return queued;`.
    fn queued_arm<'a>(b: &'a str, f: &str) -> &'a str {
        let start = b.find("if let Some(queued) = hold_for_respawn(").unwrap_or_else(|| panic!("{f}: its queued arm moved"));
        let end = start + b[start..].find("return queued;").unwrap_or_else(|| panic!("{f}: the queued arm no longer returns"));
        &b[start..end]
    }

    /// A hand-back that waits in the destination's inbox (the seat mid-turn, or being started again) has been handed over as surely
    /// as a delivered one: the drain delivers it later, without its sender. So each ring executor's queued arm retires the pane on
    /// its own ring before it returns, as the delivered arm and the held fanout arm do.
    #[test]
    fn a_queued_hand_back_starts_its_builder_fresh() {
        let s = src();
        for (f, call) in [
            ("fn pane_call_chair_exec(", "fresh_after_ring(app, letter, ring);"),
            ("fn pane_call_librarian_exec(", "fresh_after_ring(app, letter, text);"),
        ] {
            assert!(queued_arm(&body(&s, f), f).contains(call), "{f}: a queued hand-back returns without retiring its builder");
        }
    }

    /// A queued ring that is not a hand-back (a question, a status line) retires nothing: the queued arm retires only through
    /// `fresh_after_ring`, whose first gate is the hand-back rule, and never writes the marker itself.
    #[test]
    fn a_queued_ring_that_is_not_a_hand_back_starts_nothing_fresh() {
        let s = src();
        for f in ["fn pane_call_chair_exec(", "fn pane_call_librarian_exec("] {
            let b = body(&s, f);
            let arm = queued_arm(&b, f);
            assert!(arm.contains("fresh_after_ring(") && !arm.contains("fresh_start::mark("), "{f}: the queued arm retires past the hand-back rule");
        }
        assert!(body(&s, "fn fresh_after_ring(").contains("|| !fresh_start::is_handback_ring(text) {\n        return false;"), "the hand-back rule no longer gates the retire");
        assert!(!super::fresh_start::is_handback_ring("is the queue drained yet? nothing to file"), "a question reads as a hand-back");
        assert!(super::fresh_start::is_handback_ring("done: notes/handback/piece_one.md is the record"), "a hand-back no longer reads as one");
    }

    /// A refused ring retires nothing. The not-awake door returns before any retire, and the gate's own refusal (a child that
    /// exited with nothing reopening it) returns `Some` exactly as a queued ring does but puts nothing in the inbox. So the queued
    /// arm retires only when the ring is found in the destination's inbox.
    #[test]
    fn a_refused_ring_starts_nothing_fresh() {
        let s = src();
        for (f, held) in [
            ("fn pane_call_chair_exec(", "if app.state::<Inbox>().0.lock().is_ok_and(|m| m.get(dest).is_some_and(|q| q.iter().any(|it| it.text == msg))) {"),
            ("fn pane_call_librarian_exec(", "if app.state::<Inbox>().mark_ring(dest, &msg, letter) {"),
        ] {
            let b = body(&s, f);
            let door = b.find("if door == RingDoor::Refuse {").unwrap_or_else(|| panic!("{f}: its not-awake door moved"));
            let door_end = door + b[door..].find("return out;").unwrap();
            assert!(!starts_fresh(&b[door..door_end]), "{f}: a ring refused at the door starts its sender fresh");
            let arm = queued_arm(&b, f);
            let check = arm.find(held).unwrap_or_else(|| panic!("{f}: the queued arm retires without finding the ring in the inbox"));
            assert!(check < arm.find("fresh_after_ring(").unwrap(), "{f}: the retire comes before the inbox is read");
        }
        let gate = body(&s, "fn gate_or_queue(");
        let refuse = gate.find("pane_exit::ExitGate::Refuse(e) => {").expect("the gate's refusal arm moved");
        let refuse_end = refuse + gate[refuse..].find("pane_exit::ExitGate::AwaitReopen").unwrap();
        assert!(!gate[refuse..refuse_end].contains(".push("), "the gate's refusal now queues, so the inbox no longer tells it apart");
    }

    /// The inbox read the librarian's queued arm retires on: nothing found for a ring that was never queued, found once it is.
    #[test]
    fn the_inbox_finds_a_queued_ring_and_not_a_refused_one() {
        let inbox = super::Inbox::new();
        let msg = "[pane:Q] done: notes/handback/piece_one.md";
        assert!(!inbox.mark_ring("dest-pane", msg, "Q"), "a ring that was refused (never queued) was found in the inbox");
        inbox.push("dest-pane", msg.to_string(), "label".to_string(), std::time::Instant::now());
        assert!(inbox.mark_ring("dest-pane", msg, "Q"), "a queued ring was not found in the inbox");
    }
}

/// Harmonia (L368, O; finished L369, O): the lander's fixed seat. Its intake, read mode-blind; its place in every fixed-seat list and in
/// keep-warm; and a retire that hangs on the lap ledger and not on any ring.
#[cfg(test)]
mod harmonia_tests {
    use super::*;
    const CORE: &str = "# Harmonia core (fixture)\n\nThe lander's verbs and its one ring.\n";
    fn src() -> String {
        crate::read_app_src().unwrap().replace("\r\n", "\n")
    }
    fn body(s: &str, head: &str) -> String {
        let f = s.split(head).nth(1).unwrap_or_else(|| panic!("{head} moved — re-point this test"));
        f.split("\n}\n").next().unwrap_or(f).to_string()
    }

    /// Sets this thread's intake mode and fixture cores (`seat_core_raw`'s test seam); puts both back on drop, even when an assertion
    /// fails. Nothing under ~/.consonance is read or written.
    struct Cores;
    impl Cores {
        fn set(mode: IntakeMode, cores: &[(&str, &str)]) -> Self {
            TEST_INTAKE_MODE.with(|m| m.set(mode));
            TEST_CORES.with(|c| {
                let mut c = c.borrow_mut();
                c.clear();
                for (k, v) in cores {
                    c.insert(k.to_string(), v.to_string());
                }
            });
            Cores
        }
    }
    impl Drop for Cores {
        fn drop(&mut self) {
            TEST_INTAKE_MODE.with(|m| m.set(IntakeMode::Core));
            TEST_CORES.with(|c| c.borrow_mut().clear());
        }
    }

    /// The seam with B: the seat name and the id are fixed strings, distinct from every other seat's.
    #[test]
    fn the_seat_name_is_harmonia_and_its_id_is_its_own() {
        assert_eq!(HARMONIA_SEAT, "harmonia");
        for other in [MAIN_SID, LIBRARIAN_SID, THIRD_PLACE_SID] {
            assert_ne!(HARMONIA_SID, other, "two fixed seats cannot share a session id");
        }
    }

    /// Crash recovery reopens Harmonia in its own folder with --resume (the fixed-seat path), and the migrate retire and the capture
    /// keep know it; the L218 cut refuses its letter like the other housed seats.
    #[test]
    fn harmonia_is_in_every_fixed_seat_list() {
        // by source: calling harmonia_cwd() here would create Harmonia's folder under the live instances root, and race the tests
        // that swap that root
        let s = src();
        assert!(body(&s, "fn fixed_seat_cwd(").contains("HARMONIA_SID => Some(harmonia_cwd()),"), "crash recovery would not reopen Harmonia");
        assert!(body(&s, "fn fixed_id_seats(").contains("(HARMONIA_SEAT.to_string(), HARMONIA_SID.to_string(), encode_cwd(&harmonia_cwd()))"));
        assert!(body(&s, "fn cut_listing(").contains("HARMONIA_SID"));
    }

    /// Harmonia's core lives in brief/core, as every seat's but the librarian's does.
    #[test]
    fn harmonias_core_is_brief_core_harmonia_md() {
        assert_eq!(seat_core_name(HARMONIA_SEAT), Some("core/harmonia.md"));
    }

    /// The chair's ruling (L369): Harmonia reads its core MODE-BLIND, because it has no long brief to fall back on. Under core and
    /// under full alike the intake is the stamp, the core and the by-path block, and the spawn is not refused.
    #[test]
    fn harmonias_intake_is_its_core_under_core_and_under_full() {
        let _g = dirs_serial();
        for mode in [IntakeMode::Core, IntakeMode::Full] {
            let _c = Cores::set(mode, &[(HARMONIA_SEAT, CORE)]);
            let i = harmonia_intake().unwrap_or_else(|| panic!("{mode:?}: Harmonia's spawn was refused with its core present"));
            assert!(i.starts_with(&format!("{}{}", shelf_stamp(), CORE.trim_end())), "{mode:?}: the intake does not open on the stamp and the core");
            assert!(i.contains("# By path, not carried"), "{mode:?}: no by-path block under the core");
        }
    }

    /// A missing, empty or blank core refuses the spawn under either mode: there is nothing behind it to fall back on.
    #[test]
    fn a_missing_empty_or_blank_core_refuses_harmonia_under_either_mode() {
        let none: &[(&str, &str)] = &[];
        for mode in [IntakeMode::Core, IntakeMode::Full] {
            for cores in [none, &[(HARMONIA_SEAT, "")], &[(HARMONIA_SEAT, " \n\t\n")]] {
                let _c = Cores::set(mode, cores);
                assert!(harmonia_intake().is_none(), "{mode:?} {cores:?}: Harmonia was opened with no core");
            }
        }
    }

    /// Keep-warm knows Harmonia's role as it knows every seat's (the keeper, 05:57: "each seat and pane"); an unknown role is still
    /// skipped.
    #[test]
    fn keep_warm_pings_harmonia_like_any_seat() {
        let min = |n: u64| Some(Duration::from_secs(n * 60));
        let d = |role| keep_warm_decision(true, HARMONIA_SID, role, PaneGate::Ready, Composer::Empty, min(120), None, true);
        assert_eq!(d(HARMONIA_SEAT), KeepWarm::Ping);
        assert!(matches!(d("no-such-role"), KeepWarm::Skip(_)), "an unknown role must still be skipped");
    }

    /// Fresh at Harmonia's next spawn: the marker is read before the resume decision. The retire hangs on the ledger's filed row
    /// AND on Harmonia's own landing ring. Rule changed: it once hung on the ledger alone; now Harmonia's own executor marks it at a
    /// hand-back ring too, so it goes fresh after each landing. What still holds: no builder ring path names Harmonia.
    #[test]
    fn harmonia_goes_fresh_at_lap_close_and_at_its_own_landing_ring_never_by_a_builder_ring_path() {
        let s = src();
        let sp = body(&s, "fn spawn_harmonia(");
        assert!(sp.find("fresh_on_spawn(HARMONIA_SID, &cwd);").unwrap() < sp.find("let resume = transcript.exists();").unwrap());
        assert!(body(&s, "fn start_harmonia_lap_close_watch(").contains("fresh_start::filed_after(&rows"));
        for f in ["fn pane_call_chair_exec(", "fn pane_call_librarian_exec(", "fn fresh_after_ring("] {
            // AMENDED L383 (pane O), by rule: the end ring's executor names Harmonia as its one destination (no row to look up); that
            // line is its destination, not a retire, and nothing else in it may name Harmonia.
            assert!(!body(&s, f).replace("let dest = HARMONIA_SID;", "").contains("HARMONIA"), "{f}: Harmonia's retire must not depend on a builder ring path");
        }
        assert!(!super::fresh_start_wiring_tests::starts_fresh(&body(&s, "fn on_pane_exit(")), "crash recovery keeps --resume");
    }

    /// The landing ring marks Harmonia when the retire is on and the ring is a hand-back, by the one detector the builders use.
    #[test]
    fn a_landing_ring_marks_harmonia_when_fresh_starts_are_on_and_it_is_a_hand_back() {
        let exec = body(&src(), "fn harmonia_call_librarian_exec(");
        assert!(
            exec.contains("if fresh_start::enabled(fs::read_to_string(config_path()).ok().as_deref()) && fresh_start::is_handback_ring(text) {")
                && exec.contains("fresh_start::mark(&data_dir(), HARMONIA_SID,"),
            "Harmonia's executor does not mark it at a hand-back ring"
        );
    }

    /// A refused ring (the librarian not awake) returns before the mark: nothing was landed with anyone, so nothing is retired.
    #[test]
    fn a_refused_landing_ring_marks_nothing() {
        let exec = body(&src(), "fn harmonia_call_librarian_exec(");
        let refuse = exec.find("if door == RingDoor::Refuse {").expect("the door moved");
        let refused_return = refuse + exec[refuse..].find("return out;").expect("the refusal no longer returns");
        assert!(refused_return < exec.find("fresh_start::mark(").expect("no mark in the executor"), "a refused ring marks Harmonia");
    }

    /// A ring held or queued at the librarian's door still marks: the mark comes before the queue return, so a busy librarian
    /// cannot keep Harmonia from going fresh.
    #[test]
    fn a_queued_landing_ring_still_marks() {
        let exec = body(&src(), "fn harmonia_call_librarian_exec(");
        let mark = exec.find("fresh_start::mark(").expect("no mark in the executor");
        assert!(mark < exec.find("hold_for_respawn(").unwrap(), "the queue returns before the mark");
    }

    /// The watch starts Harmonia fresh on its marker as on a filed lap: the marker is a trigger, read before the Ready wait.
    #[test]
    fn the_watch_starts_harmonia_fresh_on_its_marker() {
        let b = body(&src(), "fn start_harmonia_lap_close_watch(");
        let marker = b.find("fresh_start::marker_path(&data_dir(), HARMONIA_SID).exists()").expect("the watch does not read Harmonia's marker");
        assert!(marker < b.find("harmonia_respawn_fresh(&app)").unwrap(), "the marker is read after the respawn");
    }

    /// Not before Ready: whatever the trigger, the respawn waits for Harmonia's own Stop stamp, so the ringing turn ends first.
    #[test]
    fn the_watch_waits_for_ready_before_it_starts_harmonia_fresh() {
        let b = body(&src(), "fn start_harmonia_lap_close_watch(");
        let marker = b.find("fresh_start::marker_path(&data_dir(), HARMONIA_SID).exists()").expect("the watch does not read Harmonia's marker");
        let ready = b.find("!= PaneGate::Ready {").expect("the Ready wait moved");
        assert!(marker < ready && ready < b.find("harmonia_respawn_fresh(&app)").unwrap(), "a respawn can run before Ready");
    }

    /// The shape of a landing ring passes the detector the executor uses; a ring with no hand-back pointer does not.
    #[test]
    fn a_landing_ring_is_a_hand_back_and_a_bare_note_is_not() {
        assert!(fresh_start::is_handback_ring("landing (Harmonia): hand-back at handback/p-x-land-R.md (pushed; tests green)"));
        assert!(!fresh_start::is_handback_ring("landed; nothing to file"));
    }

    /// A marked Harmonia is respawned only at the fixed seats' turn-end gate: a hand-back that drained into it after the marker
    /// starts the next landing, whose background run outlives the turn, and a cut then would end that landing mid-run.
    #[test]
    fn a_marked_harmonia_respawns_only_when_ready_with_an_empty_inbox_and_no_open_task() {
        assert!(!harmonia_respawn_gate(true, 0, 1), "an open background task must keep it");
        assert!(!harmonia_respawn_gate(true, 1, 0), "a waiting inbox must keep it");
        assert!(!harmonia_respawn_gate(false, 0, 0), "a turn still running must keep it");
        assert!(harmonia_respawn_gate(true, 0, 0), "ready, empty and idle respawns");
    }

    /// The watch feeds that gate the inbox and the open tasks read from Harmonia's own tail, and respawns only behind it.
    #[test]
    fn the_harmonia_watch_reads_inbox_and_open_tasks_before_it_respawns() {
        let b = body(&src(), "fn start_harmonia_lap_close_watch(");
        for needle in ["app.state::<Inbox>().depth(HARMONIA_SID)", "close_small_tail(&app, HARMONIA_SID)", "cut_at_handback::open_background_tasks("] {
            assert!(b.contains(needle), "the watch no longer reads {needle}");
        }
        let gate = b.find("harmonia_respawn_gate(").expect("the watch must decide by harmonia_respawn_gate");
        assert!(gate < b.find("harmonia_respawn_fresh(&app)").unwrap(), "the gate must come before the respawn");
    }
}

#[cfg(test)]
mod l370_fixed_seat_fresh_tests {
    use super::*;

    fn src() -> String {
        crate::read_app_src().expect("read main.rs").replace("\r\n", "\n")
    }
    fn body(s: &str, header: &str) -> String {
        // anchored at a line start: the definition, never this module's own text naming it (the first red run passed 2 rows that way)
        let f = s.split(&format!("\n{header}")).nth(1).unwrap_or_else(|| panic!("{header} is not defined")).to_string();
        f.split("\n}\n").next().unwrap_or(&f).to_string()
    }
    #[test]
    fn a_seat_being_started_again_is_respawning() {
        let p = "l370-test-respawning-seat";
        assert!(!respawning(p));
        harvest_guard::recover(reopening().lock()).insert(p.to_string());
        assert!(respawning(p));
        harvest_guard::recover(reopening().lock()).remove(p);
        assert!(!respawning(p));
    }

    /// The respawn is Harmonia's sequence: held from before the kill until the new session is in, the transcript to the attic before
    /// the resume decision. AMENDED D739 (the rule changed): no session start is stamped any more; it existed so the same filed row
    /// would not fire again, and neither the lap close nor a session start is read by the hand-off watch.
    #[test]
    fn the_respawn_holds_the_seat_from_kill_to_insert() {
        let b = body(&src(), "fn fixed_seat_respawn_fresh(");
        let at = |n: &str| b.find(n).unwrap_or_else(|| panic!("{n}"));
        assert!(at("SeatHold::on(sid)") < at("end_session(app, sid)"));
        assert!(at("end_session(app, sid)") < at("fresh_on_spawn(sid, &cwd)"));
        assert!(at("fresh_on_spawn(sid, &cwd)") < at("let resume = transcript.exists();"));
        assert!(at("insert_pane(") < at("drop(hold);"));
        assert!(b.contains("MAIN_SID => Some(main_intake_with_pulse(&cwd, &transcript))") && b.contains("LIBRARIAN_SID => librarian_intake()"));
    }

    /// One builder of the chair's intake: the spawn and the respawn write the same thing.
    #[test]
    fn the_chair_intake_is_built_once_for_the_spawn_and_the_respawn() {
        let s = src();
        // D758: was `let mut intake`; the `mut` was only for the migrate branch that went with the launch verdict
        assert!(body(&s, "fn spawn_main(").contains("let intake = main_intake_with_pulse(&cwd, &transcript);"));
        assert!(body(&s, "fn main_intake_with_pulse(").contains("night_table(cwd, settled)"));
    }

    /// D758 (A's cut, whose mutants found it unpinned): each fixed seat's spawn writes the CLAUDE.md it built, and before
    /// its pane is spawned — a seat woken without it reads the room it was last given.
    #[test]
    fn each_fixed_seat_spawn_writes_its_claude_md_before_its_pane() {
        let s = src();
        for f in ["fn spawn_third_place(", "fn spawn_harmonia(", "fn spawn_librarian(", "fn spawn_main("] {
            let b = body(&s, f);
            let w = b.find(concat!("write_seat_", "intake(&app, ")).unwrap_or_else(|| panic!("{f} does not write its CLAUDE.md"));
            let p = b.find(concat!("spawn_claude", "_pane(")).unwrap_or_else(|| panic!("{f} spawns no pane — re-point this test"));
            assert!(w < p, "{f} writes its CLAUDE.md after its pane is spawned");
        }
    }

    /// D758 (B's read; its mutants survived the whole bin): each fixed seat decides its resume from ITS OWN transcript and
    /// hands that decision to its pane. Silent if broken: the seat wakes fresh, or resumes another seat's thread.
    #[test]
    fn each_fixed_seat_resumes_from_its_own_transcript_and_passes_that_decision_to_its_pane() {
        let s = src();
        for (f, sid) in [("fn spawn_third_place(", "THIRD_PLACE_SID"), ("fn spawn_harmonia(", "HARMONIA_SID"), ("fn spawn_librarian(", "LIBRARIAN_SID"), ("fn spawn_main(", "MAIN_SID")] {
            let b = body(&s, f);
            assert!(b.contains(&format!(".join(format!(\"{{{sid}}}.jsonl\"));")), "{f} reads another seat's transcript for its resume");
            assert!(b.contains(concat!("let resume = transcript", ".exists();")), "{f}: its resume decision is not its transcript's presence");
            assert!(b.contains(&format!("spawn_claude_pane(app.clone(), {sid}.to_string(), cwd.clone(), resume, true)")), "{f} does not pass its resume decision to its pane");
        }
    }

    /// D758 (B's read): nothing runs between the funnel's flight and its PTY. A refusal there would withhold every seat,
    /// the shape the flight's own row catches one block higher.
    #[test]
    fn the_spawn_funnel_opens_the_pty_straight_after_its_flight() {
        let f = body(&src(), "fn spawn_claude_pane(");
        let flight = f.find(concat!("sync_launch::enter", "_flight(")).expect("no flight in the funnel");
        let close = "\n    };\n";
        let end = flight + f[flight..].find(close).expect("no end of the flight's let-else") + close.len();
        let pty = f.find(concat!("let pair = native_pty", "_system()")).expect("no pty in the funnel");
        assert!(f[end..pty].trim().is_empty(), "something runs between the flight and the PTY: {:?}", &f[end..pty]);
    }

    /// L370 (chair 17:15Z; premisecall hand-back §4): a premise_disputed back-edge that falls in the chair's lap-close respawn gap is
    /// HELD in its inbox and delivered when the new session is ready, as the five ring executors hold a ring; it is not dropped with a
    /// "not awake" board row. The held text is the same stamped message the gate would queue, so the drain still counts it on delivery.
    #[test]
    fn a_dispute_in_the_respawn_gap_is_held_and_delivered_not_dropped() {
        let s = src();
        // either way of taking the panes lock is the same door
        let b = body(&s, "fn route_premise_on(").replace("harvest_guard::recover(panes.0.lock())", "panes.0.lock().unwrap()");
        // AMENDED L371: the door is `ring_door`, and the hold takes it (the order 18:04Z)
        assert!(b.contains("let door = ring_door(panes.0.lock().unwrap().contains_key(MAIN_SID), respawning(MAIN_SID));\n    if door == RingDoor::Refuse {"), "a respawning chair is not 'not awake'");
        let hold = b
            .find("hold_for_respawn(app, door, MAIN_SID, &stamped, &preview).or_else(|| gate_or_queue(app, MAIN_SID, &stamped, &preview)).is_some()")
            .expect("the hold before the gate");
        assert!(hold < b.find("inject_to_pane(").unwrap(), "held before any direct write");
        let stamped = with_send_stamp(&premise::message("C", "D716", "the packet's premise is wrong"), chrono::Utc::now());
        assert_eq!(premise::of_message(&stamped), Some(("C".to_string(), "D716".to_string())), "the drain counts the held one");
    }

    /// L371 (A's read of piece 8, §3): THE DOOR's arms, pure. H1 (the hold's guard inverted) and H2 (never holding) survived the
    /// source-text row; they die here.
    #[test]
    fn the_door_holds_a_seat_being_started_again_in_the_map_or_not() {
        assert_eq!(ring_door(false, true), RingDoor::Hold, "out of the map for its lap-close respawn");
        assert_eq!(ring_door(true, true), RingDoor::Hold, "a D424 reopen, the dead child still in the map");
    }

    #[test]
    fn the_door_gates_a_seat_in_the_map_and_not_being_started_again() {
        assert_eq!(ring_door(true, false), RingDoor::Gate);
    }

    #[test]
    fn the_door_refuses_a_seat_in_neither() {
        assert_eq!(ring_door(false, false), RingDoor::Refuse);
    }

    /// L371 (A's read §3, F2): the hold is cleared by the statement after the spawn's match, so a FAILED spawn clears it too; moved
    /// into the Ok arm, a failed respawn would leave every later ring to that seat held forever.
    #[test]
    fn the_respawn_clears_its_hold_after_the_match_on_both_arms() {
        let s = src();
        let b = body(&s, "fn fixed_seat_respawn_fresh(");
        assert_eq!(b.matches("drop(hold)").count(), 1, "one clear");
        assert!(b.contains("    };\n    drop(hold);\n"), "the clear is the statement after the match");
    }

    /// AMENDED: the rule changed. What waited for a seat whose fresh start failed used to be refused; it is now kept for the next start.
    /// The attempt is dropped (which puts the thread back and marks the messages kept) before the hold on the seat is let go, so no
    /// drain tick finds the seat gone with nothing said. A pane closed after its start failed still has its messages refused and told.
    #[test]
    fn a_failed_respawn_keeps_what_was_held_and_a_close_after_it_refuses_it() {
        let s = src();
        let b = body(&s, "fn fixed_seat_respawn_fresh(");
        let at = |n: &str| b.find(n).unwrap_or_else(|| panic!("no {n}"));
        assert!(at("(format!(\"the respawn FAILED") < at("), true)"), "the Err arm says it failed");
        assert!(at("drop(attempt);") < at("drop(hold);"));
        assert!(!b.contains("take_refused(") && !b.contains("refuse_"), "what waited is refused instead of kept");
        assert!(body(&s, "fn refuse_waiting_at_close(").contains(".take_refused("), "a close after it refuses what waited");
    }

    /// Every ring into the chair or the librarian holds for a respawn instead of refusing it as asleep.
    /// AMENDED L371 (the chair's order 18:04Z; A's read §3): the door is decided once by the pure `ring_door` (its arms are the rows
    /// above) and `hold_for_respawn` takes it; this row now pins that all six doors in main.rs call them (the premise back-edge
    /// joins the five executors; hand_on's red ring is pinned in graph.rs), and that the hold holds exactly what the door holds.
    #[test]
    fn every_ring_to_a_fixed_seat_holds_while_it_is_started_again() {
        let s = src();
        for (f, dest) in [
            ("fn librarian_call_exec(", "MAIN_SID"),
            ("fn pane_call_chair_exec(", "dest"),
            ("fn pane_call_librarian_exec(", "dest"),
            ("fn third_place_call_librarian_exec(", "dest"),
            ("fn harmonia_call_librarian_exec(", "dest"),
            ("fn route_premise_on(", "MAIN_SID"),
        ] {
            // either way of taking the panes lock is the same door
            let b = body(&s, f).replace("harvest_guard::recover(panes.0.lock())", "panes.0.lock().unwrap()");
            assert!(
                b.contains(&format!("let door = ring_door(panes.0.lock().unwrap().contains_key({dest}), respawning({dest}));\n    if door == RingDoor::Refuse {{")),
                "{f}: the door"
            );
            assert!(b.contains(&format!("hold_for_respawn(app, door, {dest}, &")), "{f}: the hold");
            assert!(b.contains(&format!(").or_else(|| gate_or_queue(app, {dest}, &")), "{f}: else the gate");
        }
        let t = body(&s, "fn hold_for_respawn(");
        assert!(
            t.contains(") -> Option<String> {
    if door != RingDoor::Hold {
        return None;
    }
    let depth = app.state::<Inbox>().push(dest,"),
            "it holds exactly what the door holds, in the inbox"
        );
    }

    /// D727: a respawn says on the pane that it went fresh and why. The marker's reason is read before the spawn spends the marker;
    /// the line is written only for a real retire (a failed move RESUMES, and the resume's reset clears the pane anyway), and before
    /// the new child is started, so the pane's kept screen holds it above the divider and no new output can come before it.
    #[test]
    fn the_respawn_says_on_the_pane_that_it_went_fresh() {
        let b = body(&src(), "fn fixed_seat_respawn_fresh(");
        let at = |n: &str| b.find(n).unwrap_or_else(|| panic!("{n}"));
        assert!(at("fresh_start::marker_path(&data_dir(), sid)") < at("fresh_on_spawn(sid, &cwd)"), "the reason, before the marker is spent");
        assert!(at("fresh_on_spawn(sid, &cwd)") < at("if went_fresh {"));
        assert!(at("if went_fresh {") < at("app.emit(\"pty-output\", PtyChunk {"));
        assert!(b.contains("data: fresh_start::fresh_notice(&why, "), "the notice is fresh_start.rs's");
        assert!(at("app.emit(\"pty-output\", PtyChunk {") < at("spawn_claude_pane("), "before the new child can write");
    }
}

#[cfg(test)]
mod d739_hand_off_tests {
    use super::*;

    fn src() -> String {
        crate::read_app_src().expect("read main.rs").replace("\r\n", "\n")
    }
    fn body(s: &str, header: &str) -> String {
        let f = s.split(&format!("\n{header}")).nth(1).unwrap_or_else(|| panic!("{header} is not defined")).to_string();
        f.split("\n}\n").next().unwrap_or(&f).to_string()
    }
    /// The chair's actuator arm for a root delivery, up to the next arm.
    fn root_deliver_arm(s: &str) -> String {
        let head = "mcp::ChairCmd::RootDeliver { lap, reply } => {";
        let i = s.find(head).expect("the RootDeliver arm");
        let rest = &s[i + head.len()..];
        rest[..rest.find("mcp::ChairCmd::").unwrap_or(rest.len())].to_string()
    }

    #[test]
    fn a_root_delivery_that_went_out_is_the_chairs_dispatch() {
        assert!(dispatched("root delivery D739: 3 root(s), floor (pane C), gate (pane O), redrow (pane A); each goes through", "D739"));
    }

    #[test]
    fn a_refused_root_delivery_is_not_a_dispatch() {
        assert!(!dispatched("root delivery D739 refused: no registration of lap D739 is in the registry", "D739"));
    }

    /// The chair's hand-off: its registration's roots went out. Marked in the actuator, before the reply returns to its turn.
    #[test]
    fn the_chairs_dispatch_marks_the_chair() {
        let arm = root_deliver_arm(&src());
        let at = |n: &str| arm.find(n).unwrap_or_else(|| panic!("the arm has no {n}: {arm}"));
        assert!(at("graph::deliver_roots_exec(&chair_handle, &lap)") < at("if dispatched(&out, &lap) {"));
        assert!(at("if dispatched(&out, &lap) {") < at("mark_after_hand_off(&chair_handle, MAIN_SID,"));
        assert!(at("mark_after_hand_off(&chair_handle, MAIN_SID,") < at("reply.send(out)"));
    }

    /// The librarian's hand-off: its ring to the chair, past the door (a refused ring marks nothing), before the queue return (a ring
    /// queued at a busy chair is sent too).
    #[test]
    fn the_librarians_ring_to_the_chair_marks_the_librarian() {
        let b = body(&src(), "fn librarian_call_exec(");
        let at = |n: &str| b.find(n).unwrap_or_else(|| panic!("no {n}"));
        assert!(at("if door == RingDoor::Refuse {") < at("mark_after_hand_off(app, LIBRARIAN_SID,"));
        assert!(at("mark_after_hand_off(app, LIBRARIAN_SID,") < at("hold_for_respawn("));
    }

    /// The switch: under `"intake": "full"` no hand-off marks a seat, as no ring marks a builder or Harmonia.
    #[test]
    fn a_hand_off_marks_nothing_with_fresh_starts_off() {
        let b = body(&src(), "fn mark_after_hand_off(");
        let at = |n: &str| b.find(n).unwrap_or_else(|| panic!("no {n}"));
        // the whole guard (mutant M4, `if false && !fresh_start::enabled(`, survived a pin on the call alone)
        let guard = "    if !fresh_start::enabled(fs::read_to_string(config_path()).ok().as_deref()) {\n        return;\n    }";
        assert!(at(guard) < at("fresh_start::mark("), "the switch does not stop the mark");
    }

    /// Only the chair and the librarian are marked by a hand-off: every call names one of them, and the Third Place's ring and visit
    /// write no marker at all.
    #[test]
    fn the_third_place_is_never_marked() {
        let s = src();
        let calls: Vec<&str> = s.match_indices("mark_after_hand_off(").map(|(i, _)| &s[i..(i + 80).min(s.len())]).collect();
        assert!(calls.len() >= 3, "{calls:?}");
        // a call's window holds its seat; the definition (`app: &AppHandle`) and this module's quoted needles are not calls
        for c in calls.iter().filter(|c| !c.starts_with("mark_after_hand_off(app: ") && !c.starts_with("mark_after_hand_off(\"")) {
            assert!(c.contains("MAIN_SID") || c.contains("LIBRARIAN_SID"), "a hand-off marks another seat: {c}");
        }
        // the second needle is split so `keep_warm_visit_tests` does not count it as a caller
        for f in ["fn third_place_call_librarian_exec(", concat!("fn visit_third_place", "_exec(")] {
            let b = body(&s, f);
            assert!(!b.contains("fresh_start::mark(") && !b.contains("mark_after_hand_off("), "{f} marks a seat");
        }
    }

    /// The watch: the hand-off's time from the marker, a later turn from the seat's own transcript, its Ready gate and Stop stamp,
    /// his composer, its inbox, the Leave and its open tasks, decided by `fresh_start::after_hand_off`; a withdraw unmarks, a fresh respawns.
    #[test]
    fn the_watch_decides_on_the_hand_off_and_the_seat() {
        let b = body(&src(), "fn start_fixed_seat_hand_off_watch(");
        for want in [
            "fresh_start::enabled(",
            "fresh_start::marked_at(&data_dir(), sid)",
            "PaneGate::Ready",
            "stamp_written_at(sid)",
            "Inbox>().depth(sid)",
            "LEAVE_PHASE.load(",
            // the composer is this seat's own live screen, and every reading goes into the decision (mutant W3 survived without these)
            "let (gate, composer_empty, _, _) = pane_state(&app.state::<PaneEmus>(), sid);",
            // AMENDED (D740): the tail, the turn's opening prompt and his words in it are read inside the one pure decision
            "fresh_start::after_hand_off_in(&tail, marked, ended, composer_empty, inbox, leaving, &delivered)",
            "fresh_start::AfterHandOff::Withdraw => {",
            "fresh_start::unmark(&data_dir(), sid)",
            "fixed_seat_respawn_fresh(&app, sid)",
            "chair_audit(",
        ] {
            assert!(b.contains(want), "{want}");
        }
    }

    /// The lap close and the size are not triggers for these two any more: the watch reads no ledger and no context figure.
    #[test]
    fn neither_a_lap_close_nor_a_size_starts_the_chair_or_the_librarian_fresh() {
        let b = body(&src(), "fn start_fixed_seat_hand_off_watch(");
        for gone in ["filed_after(", "lap.jsonl", "last_request(", "fresh_start::mark("] {
            assert!(!b.contains(gone), "the watch still reads {gone}");
        }
    }

    /// Both seats start the hand-off watch at spawn, and only they do.
    #[test]
    fn the_chair_and_the_librarian_start_the_hand_off_watch_at_spawn() {
        let s = src();
        for (f, sid) in [("fn spawn_main(", "MAIN_SID"), ("fn spawn_librarian(", "LIBRARIAN_SID")] {
            let b = body(&s, f);
            let watch = b.find(&format!("start_fixed_seat_hand_off_watch(app, {sid});")).unwrap_or_else(|| panic!("{f}: no watch"));
            assert!(b.find("insert_pane(").unwrap() < watch, "{f}: the watch starts once the pane is in");
        }
        // calls at a line's start (this needle sits inside a string, after a quote)
        assert_eq!(s.matches("\n    start_fixed_seat_hand_off_watch(app, ").count(), 2, "a third seat is watched");
    }

    /// Harmonia and the builders are live and left as they were: Harmonia's landing ring and lap close, a builder's hand-back ring.
    #[test]
    fn harmonia_and_the_builders_are_unchanged() {
        let s = src();
        assert!(body(&s, "fn harmonia_call_librarian_exec(").contains("fresh_start::mark(&data_dir(), HARMONIA_SID, \"landing ring\")"));
        assert!(body(&s, "fn start_harmonia_lap_close_watch(").contains("fresh_start::filed_after(&rows, HARMONIA_SINCE.load("));
        let r = body(&s, "fn fresh_after_ring(");
        assert!(r.contains("if fixed_seat_cwd(&pane).is_some() {\n        return false;\n    }"), "a builder's ring now retires a fixed seat");
    }

    /// THE KEPT SCREEN, the Rust half (`ui/term-kept-screen.test.js` is the screen's): both respawns tell the pane it is being started
    /// again after the notice is on the old screen and before the new child exists, so the pane holds the new child's first bytes
    /// for the reset; a failed spawn tells it the reopen failed, so nothing stays held.
    #[test]
    fn both_respawns_tell_the_pane_before_the_new_child_and_after_the_notice() {
        let s = src();
        for f in ["fn fixed_seat_respawn_fresh(", "fn harmonia_respawn_fresh("] {
            let b = body(&s, f);
            let at = |n: &str| b.find(n).unwrap_or_else(|| panic!("{f}: no {n}"));
            assert!(at("fresh_on_spawn(") < at("app.emit(\"pane-respawning\""), "{f}: told before the move is decided (the D727 notice would be held under the divider)");
            assert!(at("app.emit(\"pane-respawning\"") < at("spawn_claude_pane("), "{f}: told only once the new child could already write");
            assert!(at("Err(e) =>") < at("\"reopen_failed\""), "{f}: a failed spawn leaves the pane held");
        }
        let b = body(&s, "fn fixed_seat_respawn_fresh(");
        assert!(b.find("app.emit(\"pty-output\", PtyChunk {").unwrap() < b.find("app.emit(\"pane-respawning\"").unwrap(), "the notice is held below the divider");
    }
}

/// L374 (pane P): the lap-close retire, the dead seat's spawn, the resume window and the core fallback rows. The reopen's resume
/// and the dimmed pane are main's (72ee3427e) and are pinned in `fresh_start_wiring_tests` (rebased at L378).
/// (packet exo_memory/loop/D720/P.md). Each was seen red at the branch's first commit, against stubs with today's behaviour.
#[cfg(test)]
mod l374_seat_close_tests {
    use super::*;

    fn src() -> String {
        crate::read_app_src().expect("read main.rs").replace("\r\n", "\n")
    }
    fn body(s: &str, head: &str) -> String {
        let f = s.split(head).nth(1).unwrap_or_else(|| panic!("{head} moved — re-point this test"));
        f.split("\n}\n").next().unwrap_or(f).to_string()
    }

    /// (2) A dead child in the map (its exit recorded under the pid the map holds, nothing reopening it) is not awake, so the seat's
    /// own spawn command takes the seat over instead of answering "already awake"; a live child, or one being reopened, is awake.
    #[test]
    fn a_dead_child_does_not_answer_already_awake() {
        let exit = pane_exit::PaneExit { pid: Some(7), code: Some(1), at_ms: 1 };
        assert!(!seat_awake(true, pane_exit::ExitGate::Refuse(exit)), "the 23:20Z librarian: dead in the map, still 'already awake'");
        assert!(seat_awake(true, pane_exit::ExitGate::Open));
        assert!(seat_awake(true, pane_exit::ExitGate::AwaitReopen), "its one automatic reopen is running");
        assert!(!seat_awake(false, pane_exit::ExitGate::Open));
    }

    /// (2) Every fixed seat's spawn asks `seat_awake` with the exit gate, not `contains_key` alone.
    #[test]
    fn every_fixed_seat_spawn_asks_whether_its_child_is_alive() {
        let s = src();
        for (f, sid, says) in [
            ("fn spawn_librarian(", "LIBRARIAN_SID", "the Librarian is already awake"),
            ("fn spawn_main(", "MAIN_SID", "the Main instance is already awake"),
            ("fn spawn_harmonia(", "HARMONIA_SID", "Harmonia is already awake"),
            ("fn spawn_third_place(", "THIRD_PLACE_SID", "the Third Place is already open"),
        ] {
            let b = body(&s, f);
            let ask = format!("seat_awake(in_map, exit_gate_for(&app, {sid}))");
            let at = b.find(&ask).unwrap_or_else(|| panic!("{f}: no {ask}"));
            assert!(at < b.find(says).unwrap_or_else(|| panic!("{f}: no {says:?}")), "{f}: asked after it answered");
        }
    }

    /// (3) The window covers the slowest refusal measured, with the margin the window was first written with ("several times").
    #[test]
    fn the_resume_window_covers_the_slowest_refusal_seen_twice_over() {
        // L374 (3): the slowest `--resume` refusal measured on D (ms, an upper bound). At 23:20:28Z on 2026-12-14 the librarian's resume
        // read "confirm held after=1002ms window=1000ms" (persist.log, second 1797290429) and its exit was recorded at 1797290429283 ms
        // (board.jsonl, "pane EXITED -> 0c0c0c0b"), so it exited between 1002 and 1285 ms after the spawn: past the window. The retry's
        // refusal took 902 ms (persist.log, "RESUME_REFUSED ... after=902ms").
        const SLOWEST_RESUME_REFUSAL_MS: u128 = 1285;
        assert!(
            RESUME_CONFIRM.as_millis() >= 2 * SLOWEST_RESUME_REFUSAL_MS,
            "a {} ms window passed a resume the vendor refused up to {} ms in (23:20:28Z): a dead pane read as running",
            RESUME_CONFIRM.as_millis(),
            SLOWEST_RESUME_REFUSAL_MS
        );
    }

    /// (4) A test's log row is not written into the live data dir, however the path is spelled; any other dir is written.
    #[test]
    fn a_test_never_logs_into_the_live_data_dir() {
        // built under the temp dir, so no machine's own path is written into the test (portable-paths)
        let root = std::env::temp_dir().join("Consonance");
        let live_buf = root.join("data");
        let live = live_buf.as_path();
        let shown = live.to_string_lossy().to_string();
        assert!(plog_skips(live, live));
        assert!(plog_skips(Path::new(&format!("{}/", shown.replace('\\', "/"))), live), "the same dir, slashes and a trailing one");
        assert!(plog_skips(Path::new(&shown.to_uppercase()), live), "Windows paths are case-blind");
        assert!(!plog_skips(&std::env::temp_dir().join("consonance-test-data"), live));
        assert!(!plog_skips(&root.join("data2"), live), "a sibling dir is not the live one");
    }

    /// (4) `plog` asks it, under test only, against the data dir the live config names.
    #[test]
    fn plog_checks_the_live_dir_under_test_only() {
        let b = body(&src(), "fn plog(msg: &str) {");
        let at = b.find("#[cfg(test)]").expect("plog has no test-only guard");
        assert!(b[at..].contains("if !live.is_empty() && plog_skips(&data_dir(), Path::new(&live)) {
            return;"), "the guard does not return on the live dir");
        assert!(at < b.find(".open(data_dir().join(\"persist.log\"))").unwrap(), "the guard comes after the write");
    }

}

/// A start that fails, or is asked for twice, loses nothing. The rows on files call the real functions over a scratch folder; the
/// commands take `State`s, so where each step sits in them is read from the source.
#[cfg(test)]
mod failed_start_tests {
    use super::*;

    fn src() -> String {
        crate::read_app_src().expect("read own source").replace("\r\n", "\n")
    }
    fn body(s: &str, head: &str) -> String {
        let f = s.split(&format!("\n{head}")).nth(1).unwrap_or_else(|| panic!("{head} is not defined"));
        f.split("\n}\n").next().unwrap_or(f).to_string()
    }
    fn at(b: &str, n: &str) -> usize {
        b.find(n).unwrap_or_else(|| panic!("no {n}"))
    }
    /// Sets the folders for one test and gives its scratch root.
    fn scratch(tag: &str) -> PathBuf {
        let root = std::env::temp_dir().join(format!("consonance_failed_start_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        for d in ["room", "instances", "data"] {
            fs::create_dir_all(root.join(d)).expect("scratch");
        }
        *DIRS.lock().unwrap_or_else(|e| e.into_inner()) = Some(Dirs {
            room: root.join("room").display().to_string(),
            instances: root.join("instances").display().to_string(),
            data: root.join("data").display().to_string(),
        });
        root
    }
    /// A seat with a conversation on disk and a fresh-start marker: (its working folder, its transcript, the data folder).
    fn marked_seat(root: &Path, pane: &str) -> (String, PathBuf, PathBuf) {
        let cwd = root.join("instances").join("sibling-0000aaaa").display().to_string();
        let transcript = root.join(".claude").join("projects").join(encode_cwd(&cwd)).join(format!("{pane}.jsonl"));
        fs::create_dir_all(transcript.parent().unwrap()).unwrap();
        fs::write(&transcript, "the whole thread").unwrap();
        let data = root.join("data");
        fresh_start::mark(&data, pane, "hand-off").unwrap();
        (cwd, transcript, data)
    }
    const RESPAWNS: [&str; 3] = ["fn fixed_seat_respawn_fresh(", "fn harmonia_respawn_fresh(", "fn builder_respawn_fresh("];
    const FIXED_SPAWNS: [&str; 4] = ["fn spawn_third_place(", "fn spawn_harmonia(", "fn spawn_librarian(", "fn spawn_main("];

    #[test]
    fn a_failed_start_puts_the_conversation_back() {
        let _g = DirsGuard::take();
        let root = scratch("thread");
        let (cwd, transcript, data) = marked_seat(&root, "pane-thread");
        assert!(fresh_in(&data, &root, "pane-thread", &cwd), "premise: the start set it aside");
        assert!(!transcript.exists(), "premise: the start set it aside");
        put_back(&data, "pane-thread");
        assert_eq!(fs::read_to_string(&transcript).ok().as_deref(), Some("the whole thread"), "the conversation stayed set aside after a start that failed");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn a_failed_start_puts_the_marker_back_with_its_time() {
        let _g = DirsGuard::take();
        let root = scratch("marker");
        let (cwd, _, data) = marked_seat(&root, "pane-marker");
        let when = fresh_start::marked_at(&data, "pane-marker");
        std::thread::sleep(Duration::from_millis(30));
        fresh_in(&data, &root, "pane-marker", &cwd);
        put_back(&data, "pane-marker");
        assert_eq!(fs::read_to_string(fresh_start::marker_path(&data, "pane-marker")).ok().as_deref(), Some("hand-off"), "the marker is spent by a start that failed");
        assert_eq!(fresh_start::marked_at(&data, "pane-marker"), when, "the marker's time is the hand-off's time");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn putting_a_conversation_back_never_writes_over_a_newer_one() {
        let _g = DirsGuard::take();
        let root = scratch("newer");
        let (cwd, transcript, data) = marked_seat(&root, "pane-newer");
        fresh_in(&data, &root, "pane-newer", &cwd);
        fs::write(&transcript, "a newer thread").unwrap();
        let said = put_back(&data, "pane-newer");
        assert_eq!(fs::read_to_string(&transcript).unwrap(), "a newer thread", "the newer conversation was written over");
        assert!(said.iter().any(|l| l.contains("consonance-attic")), "nothing says where the earlier one is: {said:?}");
        assert!(!fresh_start::marker_path(&data, "pane-newer").exists(), "the marker would set the newer conversation aside at the next start");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn a_start_that_succeeded_leaves_the_conversation_set_aside() {
        let _g = DirsGuard::take();
        let root = scratch("landed");
        let (cwd, transcript, data) = marked_seat(&root, "pane-landed");
        fresh_in(&data, &root, "pane-landed", &cwd);
        forget_failed_start("pane-landed");
        put_back(&data, "pane-landed");
        assert!(!transcript.exists(), "a later failure brought back a conversation an earlier start had finished with");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn messages_waiting_for_a_seat_whose_start_failed_stay_waiting() {
        assert!(!held_for_next_start("pane-held", false), "premise: nothing failed yet");
        note_failed_start("pane-held");
        assert!(held_for_next_start("pane-held", false), "the messages are let go to a seat that is not there");
        assert!(!held_for_next_start("pane-held", true), "a seat that is running again still holds its messages");
        forget_failed_start("pane-held");
        assert!(!held_for_next_start("pane-held", false), "the hold outlives the start that ended it");
        let gate = body(&src(), "fn exit_gate_for(");
        assert!(at(&gate, "held_for_next_start(") < at(&gate, "pane_exit::exit_gate("), "the delivery gate does not ask");
    }

    /// Every path that starts a seat on an id it already has: a failure after its checks goes through the one undo.
    #[test]
    fn every_start_of_a_known_seat_is_undone_when_it_fails() {
        let s = src();
        for f in RESPAWNS.iter().chain(FIXED_SPAWNS.iter()).chain(["fn resume_pane(", "fn pty_reopen(", "fn on_pane_exit("].iter()) {
            let b = body(&s, f);
            let (begin, spawn) = (at(&b, "StartAttempt::begin("), b.rfind("spawn_claude_pane(").unwrap());
            assert!(begin < spawn, "{f}: nothing would undo a failed spawn");
            assert!(at(&b, "insert_pane(") < at(&b, ".landed()"), "{f}: the start counts as done before the session is in");
            if let Some(fresh) = b.find("fresh_on_spawn(") {
                assert!(begin < fresh, "{f}: the conversation is set aside outside the undo");
            }
        }
        let undo = body(&s, "fn start_failed(");
        assert!(undo.contains("put_back(") && undo.contains("note_failed_start("), "{undo}");
    }

    #[test]
    fn a_seat_that_was_not_there_before_gives_its_letter_back() {
        let _g = DirsGuard::take();
        let root = scratch("letter");
        assert_eq!(pane_letter("older").unwrap(), "A");
        assert_eq!(pane_letter("never-lived").unwrap(), "B");
        give_back_letter("never-lived");
        assert_eq!(pane_letter("next").unwrap(), "B", "a pane that never started kept its letter");
        assert_eq!(pane_letter("older").unwrap(), "A");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn a_birth_asks_for_the_kept_list_before_it_takes_a_letter_or_a_folder() {
        let s = src();
        for (f, folder) in [("fn spawn_sibling(", "prepare_sibling_dir("), ("fn spawn_fresh(", "prepare_fresh_dir("), ("fn new_room(", "prepare_room_dir(")] {
            let b = body(&s, f);
            assert!(at(&b, "kept_checked()?") < at(&b, "pane_letter(&pane_id)?"), "{f}: a refused birth spends a letter");
            assert!(at(&b, "pane_letter(&pane_id)?") < at(&b, folder), "{f}: a refused birth leaves a folder");
            assert!(at(&b, "Newborn::of(") < at(&b, "spawn_claude_pane("), "{f}: a failed birth keeps its letter");
        }
    }

    #[test]
    fn a_new_builders_first_brief_says_where_its_map_is() {
        let s = src();
        assert!(body(&s, "fn prepare_sibling_dir(").contains("intake_with_map(pane"), "the first brief is not the one a resume writes, which names the map");
        assert!(body(&s, "fn spawn_sibling(").contains("prepare_sibling_dir(&pane_id)"));
    }

    #[test]
    fn an_unreadable_letters_file_says_a_start_would_fail() {
        let _g = DirsGuard::take();
        let root = scratch("letters");
        let cwd = root.join("instances").display().to_string();
        assert!(could_start("pane-l", &cwd, true).is_ok(), "premise: a missing file is a first run");
        fs::write(root.join("data").join("letters.json"), "{ not json").unwrap();
        assert!(could_start("pane-l", &cwd, true).is_err(), "nothing says the start would be refused");
        assert!(could_start("pane-l", &cwd, false).is_ok(), "with no control plane up the letters are not read");
        let _ = fs::remove_dir_all(&root);
    }

    /// Going fresh ends the running session only once the start is known to be possible and the new brief is written.
    #[test]
    fn going_fresh_asks_before_it_ends_the_running_session() {
        let s = src();
        for (f, brief) in [(RESPAWNS[0], "write_intake("), (RESPAWNS[1], "write_intake("), (RESPAWNS[2], "resumed_intake(")] {
            let b = body(&s, f);
            let end = at(&b, "end_session(");
            assert!(at(&b, "could_start(") < end, "{f}: the session is ended before anything asks whether another can start");
            assert!(at(&b, brief) < end, "{f}: the session is ended before its new brief is on disk");
        }
    }

    #[test]
    fn a_seat_already_being_started_is_not_started_again() {
        let first = claim_start("pane-twice").expect("the first start");
        assert!(claim_start("pane-twice").is_none(), "a second start of the same seat went ahead beside the first");
        assert!(claim_start("another-pane").is_some(), "one seat's start holds up another's");
        assert!(start_under_way("pane-twice"));
        drop(first);
        assert!(claim_start("pane-twice").is_some(), "the seat can never be started again");
    }

    #[test]
    fn a_pane_closed_while_it_is_starting_is_known_to_its_start() {
        let c = claim_start("pane-closed").unwrap();
        assert!(!c.closed());
        note_closed("some-other-pane");
        assert!(!c.closed());
        note_closed("pane-closed");
        assert!(c.closed(), "the start goes on and leaves a session running with no pane");
        drop(c);
        assert!(!claim_start("pane-closed").unwrap().closed(), "a close is remembered into the next start");
    }

    /// Each start of a known seat claims it before it looks whether the seat is running, and each automatic one ends what it started
    /// when the pane was closed meanwhile.
    #[test]
    fn every_start_of_a_known_seat_claims_it_first() {
        let s = src();
        for f in FIXED_SPAWNS.iter().chain(["fn resume_pane("].iter()) {
            let b = body(&s, f);
            assert!(at(&b, "claim_start(") < at(&b, ".contains_key("), "{f}: two starts can both find the seat not running");
        }
        for f in RESPAWNS.iter().chain(["fn pty_reopen(", "fn on_pane_exit("].iter()) {
            let b = body(&s, f);
            assert!(at(&b, "claim_start(") < at(&b, "spawn_claude_pane("), "{f}: no claim");
            assert!(at(&b, "insert_pane(") < at(&b, "closed_while_starting("), "{f}: a pane closed meanwhile gets a running session");
        }
        assert!(body(&s, "fn pty_kill(").contains("note_closed(&pane)"));
    }

    #[test]
    fn a_reopen_does_not_replace_a_session_that_is_running() {
        let b = body(&src(), "fn pty_reopen(");
        assert!(at(&b, "seat_awake(") < at(&b, "spawn_claude_pane("), "the reopen never asks whether the seat is running");
    }

    /// A child that ends while its start is still being finished is read once the start is over, so its end is not missed.
    #[test]
    fn a_child_that_ends_during_its_own_start_is_not_missed() {
        let b = body(&src(), "fn spawn_claude_pane(");
        assert!(at(&b, "child.wait()") < at(&b, "start_under_way(&pane_id)") && at(&b, "start_under_way(&pane_id)") < at(&b, "exit_of_replaced_child("), "the end is judged before the session is in");
    }

    #[test]
    fn a_closed_panes_waiting_messages_are_refused_to_their_senders() {
        let b = body(&src(), "fn pty_kill(");
        assert!(b.contains("refuse_waiting_at_close("), "a closed pane's messages wait for nobody");
        let r = body(&src(), "fn refuse_waiting_at_close(");
        assert!(r.contains(".take_refused(") && r.contains("tell_refused_sender("), "{r}");
        // tools/chain-status.js pairs a message's last row with its QUEUED row by these openings
        assert!(r.contains("WITHDRAWN NOT DELIVERED -> {short} (queued ") && r.contains("REFUSED NOT DELIVERED -> {short} (queued "), "{r}");
    }

    /// The pane is gone, so its senders are not sent to a button on it.
    #[test]
    fn a_closed_panes_senders_are_told_it_was_closed() {
        let r = body(&src(), "fn refuse_waiting_at_close(");
        assert!(!r.contains("its fresh start FAILED and it is not being reopened"), "the senders are told to reopen a pane that is closed");
        assert!(r.contains("failed_starts().lock()).remove(pane)"), "the closed pane still counts as waiting for its next start");
    }

    /// A pane closed while a start ran that then failed has no next start either.
    #[test]
    fn a_failed_start_of_a_closed_pane_keeps_nothing_waiting() {
        let b = body(&src(), "fn start_failed(");
        assert!(at(&b, "if closed_meanwhile(pane) {\n        return refuse_waiting_at_close(app, pane);") < at(&b, "note_failed_start("), "{b}");
    }

    /// A seat that resumes the conversation a failed fresh start gave back goes on working in it, so the old go-fresh is over.
    #[test]
    fn a_marker_put_back_does_not_outlive_the_resume_that_follows() {
        let _g = DirsGuard::take();
        let root = scratch("resumed");
        let (cwd, transcript, data) = marked_seat(&root, "pane-resumed");
        fresh_in(&data, &root, "pane-resumed", &cwd);
        put_back(&data, "pane-resumed");
        assert!(fresh_start::marker_path(&data, "pane-resumed").exists(), "premise: the marker is back");
        forget_failed_start("pane-resumed");
        assert!(!fresh_start::marker_path(&data, "pane-resumed").exists(), "the next launch would set the newer work aside");
        assert!(transcript.exists());
        // a marker no failed start put back is left alone
        fresh_start::mark(&data, "pane-resumed", "hand-off").unwrap();
        forget_failed_start("pane-resumed");
        assert!(fresh_start::marker_path(&data, "pane-resumed").exists(), "a go-fresh still asked for was dropped");
        let _ = fs::remove_dir_all(&root);
    }

    /// An early end of a resume may have nothing to do with the conversation. The fresh start behind it then ends as well.
    #[test]
    fn a_fresh_start_that_ends_at_once_is_a_failed_start() {
        let mut looks = 0;
        assert!(!stays_up(&mut || { looks += 1; looks > 2 }, Duration::from_secs(5)), "a child that ended counts as up");
        assert!(stays_up(&mut || false, Duration::from_millis(20)));
        let s = src();
        let b = body(&s, "fn fresh_after_refusal(");
        assert!(b.contains("still_up(spawn_claude_pane("), "the conversation stays set aside behind a seat that is not up");
        let r = body(&s, "fn resume_pane(");
        assert!(r.contains("Some(_) => still_up(") , "the launch's own fallback does not ask");
    }

    #[test]
    fn a_second_refused_conversation_is_set_aside_beside_the_first() {
        let _g = DirsGuard::take();
        let root = scratch("refused");
        let jsonl = root.join("pane-r.jsonl");
        fs::write(&jsonl, "first").unwrap();
        let one = set_aside_refused("pane-r", &jsonl).unwrap();
        forget_failed_start("pane-r");
        std::thread::sleep(Duration::from_millis(5));
        fs::write(&jsonl, "second").unwrap();
        let two = set_aside_refused("pane-r", &jsonl).unwrap();
        assert_eq!(fs::read_to_string(&one).ok().as_deref(), Some("first"), "the first refused conversation was lost");
        assert_eq!(fs::read_to_string(&two).ok().as_deref(), Some("second"));
        put_back(&root.join("data"), "pane-r");
        assert_eq!(fs::read_to_string(&jsonl).ok().as_deref(), Some("second"), "the start that failed after it did not put it back");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn a_refused_conversation_that_cannot_be_moved_stops_the_start() {
        let root = std::env::temp_dir().join(format!("consonance_failed_start_absent_{}", std::process::id()));
        assert!(set_aside_refused("pane-x", &root.join("pane-x.jsonl")).is_err(), "a move that failed is reported as done");
    }

    /// A conversation the vendor refuses is on disk at every start, so every start that resumes one needs the fresh start behind it.
    #[test]
    fn every_resume_has_a_fresh_start_behind_it() {
        let s = src();
        for f in RESPAWNS.iter().chain(FIXED_SPAWNS.iter()).chain(["fn pty_reopen(", "fn on_pane_exit("].iter()) {
            assert!(body(&s, f).contains("fresh_after_refusal("), "{f}: a refused conversation stops this seat for good");
        }
        let b = body(&s, "fn fresh_after_refusal(");
        assert!(at(&b, "if !why.starts_with(RESUME_REFUSED) {\n        return Err(why);") < at(&b, "set_aside_refused("), "any other failure is taken for a refusal");
    }

    #[test]
    fn a_room_comes_back_with_the_permissions_it_was_opened_with() {
        let _g = DirsGuard::take();
        let root = scratch("room");
        let room = rooms_root().join("kitchen").display().to_string();
        assert!(keeps_prompts(&room), "a room under the rooms folder");
        assert!(keeps_prompts(&room.to_uppercase()), "Windows paths are case-blind");
        let moved = root.join("elsewhere");
        fs::create_dir_all(moved.join("pending")).unwrap();
        fs::write(moved.join("base_journal.md"), "x").unwrap();
        assert!(keeps_prompts(&moved.display().to_string()), "a room outside the rooms folder");
        let inst = root.join("instances");
        assert!(keeps_prompts(&inst.join("fresh-00000000").display().to_string()));
        assert!(keeps_prompts(&inst.join("body-00000000").display().to_string()));
        assert!(!keeps_prompts(&inst.join("sibling-00000000").display().to_string()), "a builder was never given prompts");
        assert!(!keeps_prompts(&inst.join("main").display().to_string()));
        let s = src();
        for f in ["fn resume_pane(", "fn pty_reopen(", "fn on_pane_exit(", "fn builder_respawn_fresh("] {
            let b = body(&s, f);
            assert!(b.contains("keeps_prompts(&cwd)") || b.contains("keeps_prompts(cwd)") || b.contains("keeps_prompts(&resolved_cwd)"), "{f}: does not ask how the pane was opened");
        }
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn a_fixed_seats_brief_is_replaced_whole_and_a_failure_keeps_its_conversation() {
        let s = src();
        for f in FIXED_SPAWNS {
            let b = body(&s, f);
            assert!(at(&b, "if write_seat_intake(") < at(&b, "fresh_on_spawn("), "{f}: the conversation is set aside onto a brief that was not written");
            assert!(!b.contains("fs::write("), "{f}: the brief is written in place");
        }
        assert!(body(&s, "fn write_seat_intake(").contains("write_intake("));
    }

    #[test]
    fn trusting_a_new_room_keeps_what_another_session_saved_meanwhile() {
        let root = std::env::temp_dir().join(format!("consonance_trust_between_{}", std::process::id()));
        fs::create_dir_all(&root).unwrap();
        let cfg = root.join("settings.json");
        fs::write(&cfg, r#"{"projects":{},"n":1}"#).unwrap();
        let mut once = true;
        trust_in(&cfg, "C:\\rooms\\kitchen", &mut || {
            if std::mem::take(&mut once) {
                fs::write(&cfg, r#"{"projects":{},"n":2}"#).unwrap();
            }
        })
        .unwrap();
        let v: serde_json::Value = serde_json::from_str(&fs::read_to_string(&cfg).unwrap()).unwrap();
        assert_eq!(v["n"], 2, "what another session saved was written over");
        assert_eq!(v["projects"]["C:/rooms/kitchen"]["hasTrustDialogAccepted"], true);
        let _ = fs::remove_dir_all(&root);
    }

    /// A second name for the same file shows an in-place write: it changes with it. A file swapped in leaves it as it was.
    #[test]
    fn trusting_a_new_room_never_leaves_half_a_file() {
        let root = std::env::temp_dir().join(format!("consonance_trust_whole_{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(&root).unwrap();
        let (cfg, other) = (root.join("settings.json"), root.join("same-file"));
        fs::write(&cfg, r#"{"projects":{}}"#).unwrap();
        fs::hard_link(&cfg, &other).unwrap();
        trust_in(&cfg, "C:\\rooms\\kitchen", &mut || {}).unwrap();
        assert_eq!(fs::read_to_string(&other).unwrap(), r#"{"projects":{}}"#, "the file is truncated and filled in place");
        assert_eq!(fs::read_dir(&root).unwrap().count(), 2, "a temp file was left behind");
        assert!(trust_in(&root.join("absent.json"), "C:\\x", &mut || {}).is_err(), "a file that is not there is reported as trusted");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn a_fresh_start_after_a_resume_says_what_it_woke_with() {
        let cap = Path::new("captures").join("pane.txt");
        let core = came_up_fresh_row("B", Some("exit=1"), false, &cap).expect("a refused resume says nothing");
        assert!(core.contains("exit=1") && core.contains("NOT carried") && core.contains("pane.txt"), "{core}");
        let warm = came_up_fresh_row("B", Some("exit=1"), true, &cap).unwrap();
        assert!(warm.contains("from its capture") && !warm.contains("NOT carried"), "{warm}");
        let missing = came_up_fresh_row("B", None, false, &cap).expect("a missing conversation says nothing");
        assert!(missing.contains("no transcript"), "{missing}");
    }

    /// One panic under a lock must not spread to every later caller of it: these two files take each lock through the one recovering
    /// way. The code alone is read, not the tests.
    #[test]
    fn every_lock_here_is_taken_the_recovering_way() {
        let seats = fs::read_to_string("src/seats.rs").expect("seats.rs").replace("\r\n", "\n");
        let seats = seats[..seats.find("\n// ---- tests: everything below this line").expect("the tests line")].to_string();
        // mcp.rs keeps its tests beside its code: each top-level test item is cut out
        let mut mcp = String::new();
        let mut in_tests = false;
        let text = fs::read_to_string("src/mcp.rs").expect("mcp.rs").replace("\r\n", "\n");
        let mut lines = text.lines().peekable();
        while let Some(l) = lines.next() {
            if l == "#[cfg(test)]" && lines.peek().is_some_and(|n| !n.ends_with(';')) {
                in_tests = true;
            }
            if !in_tests {
                mcp.push_str(l);
                mcp.push('\n');
            }
            if in_tests && l == "}" {
                in_tests = false;
            }
        }
        for (name, code) in [("seats.rs", seats), ("mcp.rs", mcp)] {
            let bare: Vec<String> = code
                .lines()
                .filter(|l| !l.trim_start().starts_with("//"))
                .filter(|l| l.contains(".lock()") && l.matches(".lock()").count() != l.matches("recover(").count())
                .map(|l| l.trim().chars().take(110).collect())
                .collect();
            assert!(bare.is_empty(), "{name}: {} lock(s) taken another way: {bare:#?}", bare.len());
        }
    }
}

/// A pane's keys, and a message that arrives while a seat is being started fresh.
#[cfg(test)]
mod keys_and_fresh_start_tests {
    use super::*;

    fn src() -> String {
        crate::read_app_src().expect("read own source").replace("\r\n", "\n")
    }
    fn body(head: &str) -> String {
        src().split(&format!("\n{head}")).nth(1).unwrap_or_else(|| panic!("{head} is not defined")).split("\n}\n").next().unwrap().to_string()
    }

    /// The time is counted by running the real paste with a counted sleep; which lock it holds and how the typing command runs are
    /// read from the source, because both take the app's own state. A plain command runs where the window's messages are handled.
    #[test]
    fn typing_never_waits_on_a_message_being_pasted_into_a_pane() {
        let held = std::cell::Cell::new(false);
        let waited = std::cell::Cell::new(0u128);
        let mut out: Vec<u8> = Vec::new();
        let _ = deliver_if_clear(
            &mut |f| {
                held.set(true);
                let r = f(&mut out);
                held.set(false);
                r
            },
            &mut || None,
            &mut |d| if held.get() { waited.set(waited.get() + d.as_millis()) },
            &"a line of a message\n".repeat(300),
            true,
        );
        assert!(!out.is_empty(), "nothing was pasted, so nothing was timed");
        let holds_every_pane = body("fn write_into_pane(").split("deliver_if_clear(").nth(1).expect("the paste").contains("recover(panes.0.lock())");
        let typing_on_the_window = src().contains("#[tauri::command]\nfn pty_write(") && body("fn pty_write(").contains("recover(panes.0.lock())");
        assert!(
            waited.get() < 100 || !(holds_every_pane && typing_on_the_window),
            "the paste keeps the lock on every pane for up to {} ms, and a key typed in any pane waits for that lock on the window's own thread",
            waited.get()
        );
    }

    /// A terminal that keeps what is written into it, each write with its time.
    #[derive(Clone, Default)]
    struct Kept(Arc<Mutex<Vec<(Instant, String)>>>);
    impl Write for Kept {
        fn write(&mut self, b: &[u8]) -> std::io::Result<usize> {
            self.0.lock().unwrap().push((Instant::now(), String::from_utf8_lossy(b).into_owned()));
            Ok(b.len())
        }
        fn flush(&mut self) -> std::io::Result<()> {
            Ok(())
        }
    }
    impl Kept {
        /// What was written, once there are `n` writes.
        fn after(&self, n: usize) -> Vec<(Instant, String)> {
            let t0 = Instant::now();
            while self.0.lock().unwrap().len() < n && t0.elapsed() < Duration::from_secs(10) {
                std::thread::sleep(Duration::from_millis(5));
            }
            self.0.lock().unwrap().clone()
        }
    }

    /// Types from a thread of its own, so typing that waits fails here and does not hang the run.
    fn types(input: &Arc<PaneInput>, keys: &[&str]) {
        let (done, wait) = std::sync::mpsc::channel();
        let (input, keys) = (input.clone(), keys.iter().map(|k| k.to_string()).collect::<Vec<_>>());
        std::thread::spawn(move || {
            keys.into_iter().for_each(|k| input.type_keys(k));
            let _ = done.send(());
        });
        assert!(wait.recv_timeout(Duration::from_secs(5)).is_ok(), "typing waited for the terminal");
    }
    fn pane(kept: &Kept) -> Arc<PaneInput> {
        Arc::new(PaneInput::new(Box::new(kept.clone())))
    }

    #[test]
    fn keys_typed_during_a_paste_do_not_wait_and_go_in_after_it_in_order() {
        let kept = Kept::default();
        let input = pane(&kept);
        let mut paste = input.writer.lock().unwrap();
        types(&input, &["h", "e", "l", "l", "o"]);
        std::thread::sleep(Duration::from_millis(50));
        assert!(kept.0.lock().unwrap().is_empty(), "a key went in during the paste");
        paste.write_all(b"[the message]").unwrap();
        drop(paste);
        let all: String = kept.after(6).into_iter().map(|(_, s)| s).collect();
        assert_eq!(all, "[the message]hello");
    }

    #[test]
    fn a_pane_that_stopped_reading_holds_up_no_other_pane() {
        let (stuck, kept) = (pane(&Kept::default()), Kept::default());
        let other = pane(&kept);
        let _never_read = stuck.writer.lock().unwrap();
        types(&stuck, &["a"]);
        types(&other, &["b"]);
        assert_eq!(kept.after(1).len(), 1, "the other pane's key never went in");
    }

    /// The page pastes, waits, then sends the Enter. Both waited in the line here, and the Enter still comes after a pause.
    #[test]
    fn an_enter_that_waited_keeps_its_distance_from_the_paste_before_it() {
        let kept = Kept::default();
        let input = pane(&kept);
        let busy = input.writer.lock().unwrap();
        types(&input, &["\x1b[200~a line\x1b[201~"]);
        std::thread::sleep(Duration::from_millis(80));
        types(&input, &["\r"]);
        std::thread::sleep(Duration::from_millis(30));
        drop(busy);
        let w = kept.after(2);
        assert_eq!(w[1].1, "\r");
        assert!(w[1].0.duration_since(w[0].0) >= Duration::from_millis(60), "the Enter came {:?} after the paste", w[1].0.duration_since(w[0].0));
    }

    #[test]
    fn a_seat_is_held_until_the_hold_is_dropped_however_the_start_ends() {
        let p = "d761-hold-seat";
        let called_off = || {
            let _hold = SeatHold::on(p);
            assert!(respawning(p));
        };
        called_off();
        assert!(!respawning(p), "a start that was called off holds the seat's messages for ever");
    }

    /// The brief is built with several git commands, one over the network. A message that arrives meanwhile must find the seat already
    /// marked as being started again, and one that got in first must be seen before the session is ended.
    #[test]
    fn a_seat_going_fresh_is_held_before_its_brief_is_built_and_looked_at_again_before_it_is_ended() {
        for (f, brief, end) in [
            ("fn fixed_seat_respawn_fresh(", "main_intake_with_pulse(", "end_session(app, sid)"),
            ("fn harmonia_respawn_fresh(", "harmonia_intake()", "end_session(app, HARMONIA_SID)"),
        ] {
            let b = body(f);
            let at = |n: &str| b.find(n).unwrap_or_else(|| panic!("{f} has no {n}"));
            assert!(at("SeatHold::on(") < at(brief), "{f}: a message is written into the session that is about to be ended");
            assert!(at(brief) < at("still_quiet(app, ") && at("still_quiet(app, ") < at(end), "{f}: what reached it meanwhile is not looked for");
        }
        let door = body("fn gate_or_queue(");
        assert!(door.find("if respawning(pane_id) {").expect("the door does not ask") < door.find("return None;").unwrap(), "after a road that writes");
    }
}
