//! PULL, VERIFY, THEN START — and the retire rule that keeps a machine from waking as its own past.
//!
//! P-SYNC-AT-LAUNCH + P-RETIRE. Pane C, L052, 2026-09-09.
//! Packet: `exo_memory/loop/packet_sync_launch_retire_2026-09-09.md`.
//!
//! ---------------------------------------------------------------------------------------------
//! THE FAILURE THIS EXISTS TO PREVENT, and it is silent
//!
//! Main (`MAIN_SID`), the Librarian (`LIBRARIAN_SID`) and the Third Place (`THIRD_PLACE_SID`) have
//! HARD-CODED session ids, and each of the three spawn paths decides `resume` by asking whether
//! `~/.claude/projects/<encoded cwd>/<sid>.jsonl` exists. On a second machine that file exists too
//! — written by THAT machine's own past. So `--resume` finds it, the seat wakes, it has history,
//! it talks, and nobody notices until it contradicts something. **A plausible success over a wrong
//! source**, which is the same class as the offsets defect (`handback/p-board-replay_2026-09-09.md`:
//! a read that ran before `set_dirs` and used the default directory for six weeks).
//!
//! ---------------------------------------------------------------------------------------------
//! THE ORDER, and the apparent contradiction in the packet, resolved
//!
//! The plan says the pull runs "before `set_dirs` reads anything" AND "after the resolver". Both,
//! because `set_dirs` is not a read — it is the resolver. The rule is three steps, not two:
//!
//!     RESOLVE  (set_dirs)   — decide where the data dir IS
//!     FILL     (--pull)     — put the record there
//!     READ     (everything) — offsets, seeds, seats
//!
//! The offsets bug was a READ before the RESOLVE. A partial pull that proceeds would be a READ
//! before the FILL — the same hazard with a network in the middle, and the larger sibling of it:
//! a seat waking from a half-arrived record and announcing it is in sync.
//!
//! ---------------------------------------------------------------------------------------------
//! THE RULING ON REFUSING TO START — asked for in §8 of the packet, and the answer is NO
//!
//! Refuse-to-start is correct for the record and catastrophic for the keeper: a bad link at 08:00
//! and Consonance opens on neither machine. Nothing here can produce that. The verdicts below never
//! contain a lockout — they differ in WHAT THE HOUSE IS when it opens, never in whether it opens.
//!
//! The same ruling was reached independently by pane E for the live-host guard
//! (`consonance/tools/live-host.js`, "THE FAILURE DIRECTION"), from the precedent already in
//! `main.rs`: `claim_named_singleton` fails OPEN when it cannot tell, because "a launcher bug must
//! never be able to make the app permanently unstartable, and the cost of a second instance is
//! recoverable while the cost of no instance is not." Two seats, two surfaces, one answer. It is
//! cited rather than re-derived because agreement arrived at twice is worth more than a rule
//! written once, and because if E's ruling is ever reversed this one must be revisited with it.
//!
//! **The third shape the packet asked for is `ReadOnly`, and its scope is exact: the window opens,
//! the seats do not wake.** Not a general write-lock — see `READ-ONLY IS ENFORCED AT THE SPAWNS`
//! below for why that is sufficient, argued by enumeration rather than assumed.
//!
//! ---------------------------------------------------------------------------------------------
//! WHY THE DANGEROUS STATE IS RARE, AND WHOSE JOB THAT IS
//!
//! `ReadOnly` exists for one condition only: **the data dir may be half-promoted.** If a pull can
//! write a hundred files into `data\` and stop at the fiftieth, there is no intact local house to
//! fall back on, and starting means starting on a chimera.
//!
//! That state should not be reachable, and removing it is A's, not mine: **`--pull` must fetch and
//! verify into the state checkout and only then promote into `data\`, all-or-nothing.** With an
//! atomic promotion, "partial pull" means "the promotion did not happen" and the local house is
//! untouched and startable — which is `LocalHouse`, not `ReadOnly`. The journal below exists
//! because I cannot verify that A's tool has that property, and an absence has no author.
//!
//! ---------------------------------------------------------------------------------------------
//! D757, 2026-12-21: THE ABOVE IS HISTORY. Moving seats between computers was removed: the pull,
//! the decision (`decide` and its facts, the completion, the promotion journal, the live-host read),
//! the stick's arrival, its setup window and the close's save to the stick are deleted. What stays
//! is what a Standalone launch and an ordinary close still use: the verdict and its seam line, the
//! retire's outcome type, the prior-conversation text, the close's seat wait and spawn flights, the
//! keep-awake rule, and the launch's tidy-up of LEAVE_* files an older build left behind.

use std::collections::HashMap;
use std::path::{Path, PathBuf};

/// What the house IS when the window opens. **None of these is a lockout.**
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Verdict {
    /// Not in the sync. Exactly today's behaviour, and the only verdict that changes nothing.
    Standalone { why: String },
    /// The record arrived and this machine already holds it. Resume as normal.
    Resume { why: String, adopt: Option<String> },
    /// The record advanced somewhere that is not this machine's last adoption. Retire this
    /// machine's transcripts for the fixed-id seats and wake them from the synced tails.
    Migrate { why: String, adopt: Option<String> },
    /// The record did not arrive, and the local house is intact. Start AS THIS MACHINE — its own
    /// seats, its own transcripts — and say so. Read-write, because this is not a chimera: it is
    /// the pre-sync world, whose divergence is an append-merge and is what the room lives with now.
    LocalHouse { why: String },
    /// The data dir may be half-promoted. Open the window; wake nothing.
    ReadOnly { why: String },
}

impl Verdict {
    pub fn is_migrate(&self) -> bool {
        matches!(self, Verdict::Migrate { .. })
    }
    pub fn is_read_only(&self) -> bool {
        matches!(self, Verdict::ReadOnly { .. })
    }
    /// The short tag that leads the board row and the log line.
    pub fn tag(&self) -> &'static str {
        match self {
            Verdict::Standalone { .. } => "STANDALONE",
            Verdict::Resume { .. } => "RESUME",
            Verdict::Migrate { .. } => "MIGRATE",
            Verdict::LocalHouse { .. } => "LOCAL HOUSE",
            Verdict::ReadOnly { .. } => "READ-ONLY",
        }
    }
    pub fn why(&self) -> &str {
        match self {
            Verdict::Standalone { why }
            | Verdict::Resume { why, .. }
            | Verdict::Migrate { why, .. }
            | Verdict::LocalHouse { why }
            | Verdict::ReadOnly { why } => why,
        }
    }
}

/// The one line that goes to the board, in the `backfill` announcement's old slot.
///
/// It states the verdict, the reason, and — for a migrate — what was moved and where, because a
/// row that says "retired" without naming the file is a row nobody can undo.
pub fn seam_line(v: &Verdict, retired: &[RetireOutcome]) -> String {
    let mut s = format!("sync at launch — {}: {}", v.tag(), v.why());
    if v.is_migrate() {
        let moved: Vec<&RetireOutcome> = retired.iter().filter(|r| r.moved).collect();
        let failed: Vec<&RetireOutcome> = retired.iter().filter(|r| r.error.is_some()).collect();
        let kept: Vec<&RetireOutcome> = retired.iter().filter(|r| r.kept_carried).collect();
        let absent = retired.len() - moved.len() - failed.len() - kept.len();
        s.push_str(&format!(
            " RETIRED {} transcript(s), {absent} seat(s) had none here",
            moved.len()
        ));
        for r in &moved {
            s.push_str(&format!("; {} -> {}", r.seat, r.to.display()));
        }
        for r in moved.iter().filter(|r| r.prune_error.is_some()) {
            // The retire stands and nothing is lost: the older attic copy just stays beside the new one.
            s.push_str(&format!(
                "; ATTIC PRUNE FAILED for {} ({}) — the older attic copy stays",
                r.seat,
                r.prune_error.as_deref().unwrap_or("unknown")
            ));
        }
        if !kept.is_empty() {
            s.push_str(&format!("; KEPT {} the stick placed", kept.len()));
            for r in &kept {
                s.push_str(&format!("; {} resumes {}", r.seat, r.from.display()));
            }
        }
        for r in &failed {
            // A retire that failed is the dangerous one: the seat will resume the wrong thread and
            // the row must say so in the words that make it findable, not as a soft note.
            s.push_str(&format!(
                "; RETIRE FAILED for {} ({}) — that seat will resume THIS machine's transcript",
                r.seat,
                r.error.as_deref().unwrap_or("unknown")
            ));
        }
    }
    s
}

// ---------------------------------------------------------------------------------------------
// THE RETIRE, as a plan and an application, so the decision is testable without moving a file.

/// One fixed-id seat, as the retire needs it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SeatTranscript {
    /// "main" / "librarian" / "third place" — for the row, not for any lookup.
    pub seat: String,
    /// The session id — the key the stick's receipt is looked up by.
    pub sid: String,
    /// The exact file `--resume` would find.
    pub from: PathBuf,
    /// Where it goes. Timestamped: see `attic_for`.
    pub to: PathBuf,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RetireOutcome {
    pub seat: String,
    pub from: PathBuf,
    pub to: PathBuf,
    /// The file existed and is now at `to`.
    pub moved: bool,
    /// Present iff the move was attempted and failed. `moved: false` with no error means the seat
    /// simply had no transcript here — a different fact, kept distinct.
    pub error: Option<String>,
    /// The transcript here IS the conversation the stick placed (see `read_carried`), so it was
    /// left where `--resume` finds it. Not moved, not an error, not absent — a fourth fact.
    pub kept_carried: bool,
    /// Present iff the move landed and removing this seat's older attic transcripts then failed,
    /// naming each file (or the folder) that could not be removed. The retire itself still stands:
    /// `moved` is true and `error` is None, so a caller that reads only those two sees a retire.
    pub prune_error: Option<String>,
}

/// THE ATTIC IS OUTSIDE `~/.claude/projects/`, DELIBERATELY, AND THE PACKET SAID "a projects
/// attic". The deviation has a reason and the reason is in this repo's own comments.
///
/// `resume_pane` (main.rs) already moves a leftover jsonl aside before spawning fresh, and states
/// why: "a leftover jsonl for this id can make the fresh `--session-id` collide (already in use)".
/// A retired transcript that still sits anywhere the vendor indexes can therefore either be found
/// by `--resume` or block the fresh `--session-id` — and BOTH failures land as "the seat woke as
/// this machine's past" or "the seat did not wake at all". Moving it out of the indexed tree is
/// what makes the retirement real rather than a rename.
///
/// ONE PER SEAT, THE NEWEST. The attic holds one transcript for each session id: when a retire's
/// move lands, `apply_retire` removes that sid's older `<sid>.<stamp>.jsonl` files in the same attic
/// folder. It never touches another sid's file or a file that does not end `.jsonl`, and it prunes
/// nothing when the move did not land (no transcript, kept as carried, or the rename failed), so the
/// older copy is let go only once the newer one is in place. The name stays timestamped so the new
/// file never lands on the old one's name before that point. The move out of `projects/` above
/// still stands: pruning only changes what the attic keeps, not where a retired transcript goes.
pub fn attic_for(home: &Path, encoded_cwd: &str, sid: &str, stamp: &str) -> PathBuf {
    home.join(".claude")
        .join("consonance-attic")
        .join(encoded_cwd)
        .join(format!("{sid}.{stamp}.jsonl"))
}

/// The plan, from paths alone. Nothing is read and nothing is moved.
pub fn retire_plan(
    home: &Path,
    seats: &[(String, String, String)], // (label, sid, encoded cwd)
    stamp: &str,
) -> Vec<SeatTranscript> {
    seats
        .iter()
        .map(|(label, sid, enc)| SeatTranscript {
            seat: label.clone(),
            sid: sid.clone(),
            from: home
                .join(".claude")
                .join("projects")
                .join(enc)
                .join(format!("{sid}.jsonl")),
            to: attic_for(home, enc, sid, stamp),
        })
        .collect()
}

/// Bytes of head scanned for the first timestamped record — `KEY_SCAN_BYTES` in tail-carry.js.
const KEY_SCAN_BYTES: u64 = 1024 * 1024;

/// The identity of a conversation, by the same rule as `conversationKey` in tail-carry.js: the
/// first JSONL record carrying a string `"timestamp"`, within the first megabyte, never a line only
/// half read. Compared as text rather than hashed so no new crate is needed; same line, same key.
pub fn first_timestamped_line(p: &Path) -> Option<String> {
    use std::io::Read;
    let size = std::fs::metadata(p).ok()?.len();
    let mut buf = Vec::new();
    std::fs::File::open(p).ok()?.take(KEY_SCAN_BYTES).read_to_end(&mut buf).ok()?;
    let text = String::from_utf8_lossy(&buf);
    let mut lines: Vec<&str> = text.split('\n').collect();
    if (buf.len() as u64) < size {
        lines.pop();
    }
    lines.into_iter().find(|l| {
        !l.trim().is_empty()
            && serde_json::from_str::<serde_json::Value>(l)
                .ok()
                .and_then(|v| v.get("timestamp").map(|t| t.is_string()))
                .unwrap_or(false)
    })
    .map(str::to_string)
}

/// Apply it. A missing source is NOT an error — it is a seat that has never run here, which is the
/// ordinary case on a machine joining the sync — and it is reported as its own outcome so the row
/// can tell "nothing to retire" from "retire failed", which look identical in a count.
///
/// A transcript whose identity matches the stick's receipt for its sid is KEPT: it is the synced
/// lineage already, and retiring it is what woke three seats blank on L, 2026-09-14.
pub fn apply_retire(plan: &[SeatTranscript], carried: &HashMap<String, String>) -> Vec<RetireOutcome> {
    plan.iter()
        .map(|s| {
            if !s.from.exists() {
                return RetireOutcome {
                    seat: s.seat.clone(),
                    from: s.from.clone(),
                    to: s.to.clone(),
                    moved: false,
                    error: None,
                    kept_carried: false,
                    prune_error: None,
                };
            }
            if let Some(line) = carried.get(&s.sid) {
                if first_timestamped_line(&s.from).as_deref() == Some(line.as_str()) {
                    return RetireOutcome {
                        seat: s.seat.clone(),
                        from: s.from.clone(),
                        to: s.to.clone(),
                        moved: false,
                        error: None,
                        kept_carried: true,
                        prune_error: None,
                    };
                }
            }
            let mkdir = s.to.parent().map(std::fs::create_dir_all).unwrap_or(Ok(()));
            let res = mkdir.and_then(|_| std::fs::rename(&s.from, &s.to));
            match res {
                Ok(()) => {
                    // The new one has landed: let go of this sid's older attic transcripts, and
                    // only those (see `attic_for`). A failure here is named, never swallowed, and
                    // does not undo the retire.
                    let mut failed: Vec<String> = Vec::new();
                    if let (Some(dir), Some(keep)) = (s.to.parent(), s.to.file_name()) {
                        let prefix = format!("{}.", s.sid);
                        match std::fs::read_dir(dir) {
                            Err(e) => failed.push(format!("{}: {e}", dir.display())),
                            Ok(entries) => {
                                for entry in entries {
                                    let entry = match entry {
                                        Ok(x) => x,
                                        Err(e) => {
                                            failed.push(format!("{}: {e}", dir.display()));
                                            continue;
                                        }
                                    };
                                    let name = entry.file_name();
                                    if name == keep {
                                        continue;
                                    }
                                    let Some(n) = name.to_str() else { continue };
                                    let older = n
                                        .strip_prefix(&prefix)
                                        .and_then(|rest| rest.strip_suffix(".jsonl"))
                                        .is_some_and(|stamp| !stamp.is_empty());
                                    if !older {
                                        continue;
                                    }
                                    match entry.file_type() {
                                        Ok(t) if t.is_file() => {}
                                        Ok(_) => continue,
                                        Err(e) => {
                                            failed.push(format!("{n}: {e}"));
                                            continue;
                                        }
                                    }
                                    if let Err(e) = std::fs::remove_file(entry.path()) {
                                        failed.push(format!("{n}: {e}"));
                                    }
                                }
                            }
                        }
                    }
                    RetireOutcome {
                        seat: s.seat.clone(),
                        from: s.from.clone(),
                        to: s.to.clone(),
                        moved: true,
                        error: None,
                        kept_carried: false,
                        prune_error: if failed.is_empty() { None } else { Some(failed.join("; ")) },
                    }
                }
                Err(e) => RetireOutcome {
                    seat: s.seat.clone(),
                    from: s.from.clone(),
                    to: s.to.clone(),
                    moved: false,
                    error: Some(e.to_string()),
                    kept_carried: false,
                    prune_error: None,
                },
            }
        })
        .collect()
}

// ---------------------------------------------------------------------------------------------
// THE PRIOR-CONVERSATION SECTION for a retired fixed-id seat.
//
// After a retire the seat spawns FRESH (`--session-id`), so its window is empty. The thread is
// carried by the synced capture tail (`captures/<sid>.txt`, A's manifest: TRAVELS, "THE WARM-RESUME
// CARRIERS — this is the thread"). Without this section a migrate produces three amnesiac seats
// and the desktop's first words come from nowhere at all, which is a different failure from the
// one the packet named but no better.
//
// The wording is `warm_resume_brief`'s, deliberately unchanged: a seat that reads two different
// framings of the same event across two paths has been told the room is inconsistent about what a
// restore IS.

/// `transcript` must already be trimmed to fit — the caller owns the budget, because only the
/// caller knows how big the seat's intake already is. `settled`/`now` are formatted by the caller
/// for the same reason: this module takes no clock.
pub fn prior_conversation_section(transcript: &str, interval: Option<&str>) -> String {
    let mut s = String::from(
        "\n\n---\n\n# PRIOR CONVERSATION — you have been here before\n\nConsonance restored this \
         seat from its own capture: the record moved to this machine, and the session file that \
         was here belongs to this machine's own past, not to your thread. It has been retired \
         (moved aside, revivable), not deleted. The exchange below IS your conversation so far — \
         you lived it. Read it as your own memory, not a transcript handed to a stranger, then \
         continue the thread when the user next speaks. Do not re-greet, summarize, or announce \
         that you were restored.\n\n",
    );
    if let Some(i) = interval {
        s.push_str(i);
        s.push_str("\n\n");
    }
    s.push_str("```\n");
    s.push_str(transcript);
    s.push_str("\n```\n");
    s
}

/// When the tail could not ride at all, the seat is told where it is rather than left to wake
/// believing it has no past. Absent-is-silent is the failure this room keeps paying for.
pub fn prior_conversation_pointer(path: &Path, bytes: usize) -> String {
    format!(
        "\n\n---\n\n# PRIOR CONVERSATION — on disk, not in this shell\n\nThe record moved to this \
         machine and the session file that was here has been retired (moved aside, revivable). \
         Your thread is carried by the synced capture tail, and it did NOT fit in this shell: \
         {bytes} bytes at `{}`. Open it before you answer — you have a past here and this shell \
         is not it.\n",
        path.display()
    )
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// WHAT IS LEFT OF THE STICK'S HALF (L059, pane E): D757 removed the stick's arrival, its setup window and
// its applier handshake. What stays here is pure and used by an ordinary launch and close: the process
// facts, the drop guard, the keep-awake rule and the spawn guards.
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/// What the launch can know about a process from its pid, without starting one.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ProcInfo {
    pub name: String,
    pub cmd: Vec<String>,
}

/// The image the old exit waiter was told to watch, and the one `leave_cleanup` compares a LEAVE file's pid against. §3 (11d9eb5) names it literally, and every build of this repo
/// produces `consonance.exe`, so it is the literal and not the running file's name.
pub const APP_IMAGE: &str = "consonance.exe";

/// **P-LEAVE-3 ROW 5: should the keep-awake hold change?** `held` is what this process believes it holds, `seats`
/// the number of live seats. Pure, so the rule is tested without Windows: the OS call is the only part that is not.
/// **B7: run this on the way out, whatever the way out is.** Built for the one job of posting WM_LEAVE_DONE when the
/// shutdown Leave ends — including when it ends by unwinding, which is the hole B found: the block reason outlives a
/// dead thread and the shutdown hangs until Windows forces it.
///
/// **Why a guard and not `catch_unwind`, which this file uses three times elsewhere:**
/// - it fires on EVERY exit, so "the post happens on every return path" stops being a property someone has to
///   re-verify by reading each `return` — B had to read them all to close B1;
/// - `catch_unwind` would need `AssertUnwindSafe` around a closure holding the `AppHandle`, which is a claim about
///   that handle's state after a panic that nobody here can make;
/// - it cannot be skipped by a later edit that adds a return, which is how this hole would come back.
///
/// It does NOT catch the panic: the thread still dies, and that is right — the guard's job is the block, not the Leave.
pub struct OnDrop<F: FnMut()>(F);

impl<F: FnMut()> OnDrop<F> {
    pub fn new(f: F) -> Self {
        OnDrop(f)
    }
}

impl<F: FnMut()> Drop for OnDrop<F> {
    fn drop(&mut self) {
        (self.0)();
    }
}

/// **P-LEAVE-3 R5-2: how many units of work are worth holding the machine awake for.** Seats, plus a running Leave
/// (which drains the seats before it saves), and ONLY on mains power. On battery the answer is 0 however busy the app
/// is: a laptop held awake until it dies is the one harm the keeper did not ask for, and dream_cycle.ps1:2 already
/// runs on the same premise. Power that Windows will not report is NOT AC — it fails toward the OS's own policy.
pub fn keep_awake_work(seats: usize, leave_running: bool, on_ac: Option<bool>) -> usize {
    if on_ac != Some(true) {
        return 0;
    }
    seats + usize::from(leave_running)
}

pub fn keep_awake_transition(held: bool, seats: usize) -> Option<bool> {
    match (held, seats > 0) {
        (false, true) => Some(true),
        (true, false) => Some(false),
        _ => None,
    }
}

/// **P-LEAVE-2 (b) 1, B's read2 §8.4 item 1: a spawn that fails after its child is running ends that child.**
/// `spawn_claude_pane`'s `try_clone_reader()?` and `take_writer()?` run after `spawn_command`; an `Err` there used to
/// drop the child, the killer and the flight together, leaving a live `claude.exe` outside Panes and outside the
/// count the close waits on. `kill` is called on `Err` only, before the error returns. Its result is not read: the
/// portable-pty 0.8.1 killer reports it backwards (§2.7 D-1).
pub fn or_kill<T, E: std::fmt::Display>(r: Result<T, E>, kill: &mut dyn FnMut()) -> Result<T, String> {
    r.map_err(|e| {
        kill();
        e.to_string()
    })
}

/// **P-LEAVE-2 (b) 2, B's read2 §8.4 item 2: a live session that a pane id's insert replaces is ended, not dropped.**
/// `insert_pane` passes `map.insert`'s return here. `Some` is the session the map held under that id (reachable from
/// `pty_reopen`, which does not check first): it is killed. `None` kills nothing.
pub fn kill_replaced<V>(replaced: Option<V>, kill: &mut dyn FnMut(&mut V)) {
    if let Some(mut old) = replaced {
        kill(&mut old);
    }
}

/// **P-DIVERGED (e): why the seats are not waking.** The spawn funnel refuses on one flag for two reasons, and it said
/// READ-ONLY for both — so a stick hold sent the keeper looking for a half-promoted data dir that was never there.
pub fn withheld_line(read_only: bool, verdict_why: &str) -> String {
    if read_only {
        format!("Consonance opened READ-ONLY and is not waking seats. {verdict_why}")
    } else {
        "The seats are waiting for the transfer window: they wake when you carry, or continue without carrying."
            .to_string()
    }
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// P-LEAVE (D063) — THE CLOSE: end every seat and wait for it. Packet `loop/packet_leave_window_2026-09-14.md` §2,
// with §2.7 (9e29daf) overriding where they conflict. D757 removed the save to the stick that followed the wait; the
// wait, the spawn flights and the launch's tidy-up of the LEAVE_* files older builds wrote are what stay.
//
// Everything here is pure or takes its outside in: the probe, the sleep and the clock are injected, so every branch
// is a test and not a close of the real app.
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/// §2.1: written by older builds' close after every seat had ended and before the save; no build writes it now (D757).
pub const LEAVE_STARTED: &str = "stick-leave.started.json";
/// §2.1: written by older builds' close when the save ended. The old WAITER removed it after acting on it (§2.7 D-4).
pub const LEAVE_RESULT: &str = "stick-leave.result.json";
/// The exit waiter's own lock in the data dir (A's `stick-waiter.js` LOCK). Read here only to leave its files alone.
pub const WAITER_LOCK: &str = "stick-waiter.lock";

/// An image name the way pidImage spells it (`tail-carry.js`): lower-case, ".exe" stripped. §2.7 D-7 compares on
/// BOTH sides in this shape, so "consonance.exe" and "consonance" are one image.
pub fn image_stem(name: &str) -> String {
    let lower = name.to_ascii_lowercase();
    lower.strip_suffix(".exe").map(str::to_string).unwrap_or(lower)
}

/// One seat as the Leave ends it: its pane, the pid kept at spawn (§2.7 D-1) and the image that pid ran then.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SeatProc {
    pub pane: String,
    pub pid: Option<u32>,
    pub image: Option<String>,
}

/// What the process list says about one pid (§2.9 B2-2).
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Listing {
    Running(ProcInfo),
    Gone,
    /// The list could not be trusted: it does not even hold the process asking. sysinfo returns an EMPTY list on an
    /// enumeration error (0.30.13 `windows/system.rs:233-239`), and an empty list must never read as "everything ended".
    CannotTell,
}

/// **§2.9 B2-2: the app's own pid is refreshed in the same call, as the list's control.** `listed` is what one
/// enumeration returned for `[pid, own_pid]`. Without `own_pid` in it, nothing in it is evidence: CANNOT TELL.
pub fn listing_from(listed: &HashMap<u32, ProcInfo>, pid: u32, own_pid: u32) -> Listing {
    if !listed.contains_key(&own_pid) {
        return Listing::CannotTell;
    }
    match listed.get(&pid) {
        Some(p) => Listing::Running(p.clone()),
        None => Listing::Gone,
    }
}

/// §2.7 D-1: **a pid is ended when the process is gone or runs another image.** The killer's return value is never
/// evidence (portable-pty 0.8.1 `win/mod.rs:71-78` returns Err on a SUCCESSFUL TerminateProcess).
///
/// A pid whose image was not read at spawn is ended only when it is gone: with no image to compare, a live pid is
/// treated as the seat — the direction that can only cost a NOT DONE, never a false DONE. CANNOT TELL is not ended.
pub fn seat_ended(image_at_spawn: Option<&str>, now: &Listing) -> bool {
    match (now, image_at_spawn) {
        (Listing::Gone, _) => true,
        (Listing::CannotTell, _) => false,
        (Listing::Running(p), Some(img)) => image_stem(&p.name) != image_stem(img),
        (Listing::Running(_), None) => false,
    }
}

/// §2.2 step 1's wait, bounded by `polls` (one check before each injected sleep, one after the last). Returns the
/// panes still running at the bound, in the order given; empty means every seat ended. A seat with no pid never
/// ends here: there is nothing to wait on, so it cannot be called ended.
pub fn await_seats(seats: &[SeatProc], polls: u32, probe: &dyn Fn(u32) -> Listing, sleep: &mut dyn FnMut()) -> Vec<String> {
    let mut alive: Vec<&SeatProc> = seats.iter().collect();
    for round in 0..=polls {
        alive.retain(|s| match s.pid {
            Some(pid) => !seat_ended(s.image.as_deref(), &probe(pid)),
            None => true,
        });
        if alive.is_empty() || round == polls {
            break;
        }
        sleep();
    }
    alive.into_iter().map(|s| s.pane.clone()).collect()
}

/// **§2.9 B2-1: one seat being spawned.** Held from the spawn funnel's entry until the caller's insert into Panes has
/// completed, or until the spawn fails — dropping it is the decrement, so no path can skip it.
#[derive(Debug)]
pub struct Flight {
    count: &'static std::sync::atomic::AtomicUsize,
}

impl Drop for Flight {
    fn drop(&mut self) {
        self.count.fetch_sub(1, std::sync::atomic::Ordering::SeqCst);
    }
}

/// B2-1's entry, race-free by its order: INCREMENT first, THEN read the phase. A close that sets its phase before this
/// read refuses the spawn; a close that sets it after sees this flight in the count and waits for it.
pub fn enter_flight(
    count: &'static std::sync::atomic::AtomicUsize,
    phase: &std::sync::atomic::AtomicU8,
    idle: u8,
) -> Option<Flight> {
    count.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
    let flight = Flight { count };
    if phase.load(std::sync::atomic::Ordering::SeqCst) != idle {
        return None; // `flight` drops here: the decrement
    }
    Some(flight)
}

/// B2-1's wait: called after the phase is set, before Panes is drained. Returns the count still in flight at the bound
/// (0 when every spawn landed in Panes or failed).
pub fn await_flights(count: &std::sync::atomic::AtomicUsize, polls: u32, sleep: &mut dyn FnMut()) -> usize {
    for round in 0..=polls {
        let n = count.load(std::sync::atomic::Ordering::SeqCst);
        if n == 0 || round == polls {
            return n;
        }
        sleep();
    }
    0
}

/// Write `value` to `path` tmp-then-rename (§2.1), so a reader never sees half a record.
pub fn write_json_atomic(path: &Path, value: &serde_json::Value) -> Result<(), String> {
    let name = path.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
    let tmp = path.with_file_name(format!("{name}.tmp"));
    let body = serde_json::to_string_pretty(value).map_err(|e| format!("could not encode {name} ({e})"))?;
    std::fs::write(&tmp, body).map_err(|e| format!("could not write {name} ({e})"))?;
    std::fs::rename(&tmp, path).map_err(|e| {
        let _ = std::fs::remove_file(&tmp);
        format!("could not put {name} in place ({e})")
    })
}

/// What the launch does with LEAVE_* files it finds (§2.7 D-4).
#[derive(Debug, Clone, PartialEq, Eq, Default)]
pub struct LeaveCleanup {
    pub remove: Vec<(PathBuf, String)>,
    pub keep: Vec<(PathBuf, String)>,
}

/// **§2.7 D-4: THE WAITER OWNS REMOVAL.** The launch removes a LEAVE_* file only when `stick-waiter.lock` names no live
/// holder AND the Consonance the file names is not live. Run after `set_dirs`, and before this launch starts its own
/// waiter, so a lock found here is the previous session's.
///
/// **As ruled, and no further.** A file naming THIS process's pid names a live Consonance, so it is kept — although it
/// was written by an earlier Consonance that had the same pid. B's D-8 is built for the WAITER by P-LEAVE-2 (a): both
/// files now carry `appStartedAt`, and the waiter matches on the pid AND it. This cleanup does not read the field —
/// P-LEAVE-2 did not rule it here — so such a file is still kept, and the waiter that owns it reads it as stale.
///
/// No LEAVE_* file: nothing is read at all, not even the lock.
pub fn leave_cleanup(data_dir: &Path, probe: &dyn Fn(u32) -> Listing) -> LeaveCleanup {
    let mut out = LeaveCleanup::default();
    let files: Vec<PathBuf> = [LEAVE_STARTED, LEAVE_RESULT].iter().map(|n| data_dir.join(n)).filter(|p| p.is_file()).collect();
    if files.is_empty() {
        return out;
    }
    let lock = data_dir.join(WAITER_LOCK);
    if lock.exists() {
        let holder = std::fs::read_to_string(&lock)
            .ok()
            .and_then(|raw| serde_json::from_str::<serde_json::Value>(raw.trim_start_matches('\u{feff}')).ok())
            .and_then(|v| v.get("pid").and_then(|p| p.as_u64()))
            .filter(|p| *p <= u32::MAX as u64);
        let why = match holder {
            None => Some(format!("{WAITER_LOCK} cannot be read, so whether the last session's waiter is live cannot be told")),
            Some(pid) => match probe(pid as u32) {
                // §2.9 B2-2: a list that cannot be trusted removes nothing.
                Listing::CannotTell => Some("the process list could not be read, so whether the last session's waiter is live cannot be told".to_string()),
                Listing::Running(p) if image_stem(&p.name) == "node" => {
                    Some(format!("the last session's exit waiter (pid {pid}) is live, and it removes these after acting on them"))
                }
                _ => None,
            },
        };
        if let Some(why) = why {
            out.keep = files.into_iter().map(|f| (f, why.clone())).collect();
            return out;
        }
    }
    for f in files {
        let pid = std::fs::read_to_string(&f)
            .ok()
            .and_then(|raw| serde_json::from_str::<serde_json::Value>(raw.trim_start_matches('\u{feff}')).ok())
            .and_then(|v| v.get("pid").and_then(|p| p.as_u64()))
            .filter(|p| *p <= u32::MAX as u64)
            .map(|p| p as u32);
        match pid {
            None => out.remove.push((f, "it names no pid, so no waiter can match it".into())),
            Some(p) => match probe(p) {
                Listing::CannotTell => out.keep.push((f, "the process list could not be read, so whether it is stale cannot be told".into())),
                Listing::Running(info) if image_stem(&info.name) == image_stem(APP_IMAGE) => {
                    out.keep.push((f, format!("the Consonance it names (pid {p}) is still running")))
                }
                _ => out.remove.push((f, format!("the Consonance it names (pid {p}) is not running"))),
            },
        }
    }
    out
}

// END OF THE STICK AT LAUNCH

#[cfg(test)]
mod tests {
    use super::*;

    // ---- the retire, from fixture files ------------------------------------------------------

    fn fixture_root(name: &str) -> PathBuf {
        let p = std::env::temp_dir().join(format!("consonance-retire-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&p);
        p
    }

    fn seats() -> Vec<(String, String, String)> {
        vec![
            ("main".into(), "0c0c0c0a-0000-4000-8000-000000000a01".into(), "C--Consonance-instances-main".into()),
            ("librarian".into(), "0c0c0c0b-1111".into(), "C--Consonance-instances-librarian".into()),
            ("third place".into(), "0c0c0c0c-2222".into(), "C--Consonance-instances-third-place".into()),
        ]
    }

    /// THE RETIRE DECISION EXERCISED FROM FIXTURE FILES — the packet's §4 bar. Nobody can re-run
    /// 08:00, so the migration is proved on a fake home directory that this test builds.
    #[test]
    fn retire_moves_the_transcript_out_of_the_indexed_tree_and_it_is_revivable() {
        let home = fixture_root("basic");
        let plan = retire_plan(&home, &seats(), "20260909-0800");
        // Only two of the three seats have ever run on this fixture machine.
        for s in plan.iter().take(2) {
            std::fs::create_dir_all(s.from.parent().unwrap()).unwrap();
            std::fs::write(&s.from, format!("this machine's own past for {}\n", s.seat)).unwrap();
        }

        let out = apply_retire(&plan, &HashMap::new());
        assert_eq!(out.iter().filter(|o| o.moved).count(), 2);
        assert_eq!(out.iter().filter(|o| o.error.is_some()).count(), 0);
        // The third is "nothing to retire", NOT a failure — the two must never collapse into one
        // count, because one is routine and the other means a seat woke on the wrong thread.
        let third = &out[2];
        assert!(!third.moved && third.error.is_none());

        // THE FILE `--resume` WOULD FIND IS GONE...
        assert!(!plan[0].from.exists(), "the vendor must not be able to find it");
        // ...AND IT IS OUT OF ~/.claude/projects ENTIRELY, not merely renamed inside it.
        let projects = home.join(".claude").join("projects");
        assert!(!plan[0].to.starts_with(&projects), "an attic inside projects/ is still indexed");
        // ...AND IT IS STILL THERE. Retire, never overwrite.
        assert_eq!(
            std::fs::read_to_string(&plan[0].to).unwrap(),
            "this machine's own past for main\n"
        );

        // REVIVABLE means exactly one move back, and this asserts it rather than claiming it.
        std::fs::rename(&plan[0].to, &plan[0].from).unwrap();
        assert!(plan[0].from.exists(), "a retired transcript that cannot be revived is a deleted one");
        let _ = std::fs::remove_dir_all(&home);
    }

    /// The attic files a seat's sid holds in one attic folder, as (name, contents), sorted by name.
    fn attic_files_of(dir: &Path, sid: &str) -> Vec<(String, String)> {
        let mut v: Vec<(String, String)> = std::fs::read_dir(dir)
            .map(|rd| {
                rd.filter_map(|e| e.ok())
                    .map(|e| e.file_name().to_string_lossy().into_owned())
                    .filter(|n| n.starts_with(&format!("{sid}.")) && n.ends_with(".jsonl"))
                    .map(|n| {
                        let body = std::fs::read_to_string(dir.join(&n)).unwrap_or_default();
                        (n, body)
                    })
                    .collect()
            })
            .unwrap_or_default();
        v.sort();
        v
    }

    /// An older attic file for the first seat, as an earlier retire would have left it.
    fn seed_older_attic_file(home: &Path, body: &str) -> PathBuf {
        let s = &seats()[0];
        let p = attic_for(home, &s.2, &s.1, "20260901-0800");
        std::fs::create_dir_all(p.parent().unwrap()).unwrap();
        std::fs::write(&p, body).unwrap();
        p
    }

    /// THE ATTIC KEEPS ONE TRANSCRIPT PER SEAT, THE NEWEST. Two retirements of the same seat leave
    /// one file for it: the second, with the second's bytes.
    #[test]
    fn a_second_retirement_leaves_only_the_newest_for_that_seat() {
        let home = fixture_root("twice");
        let first = retire_plan(&home, &seats(), "20260909-0800");
        std::fs::create_dir_all(first[0].from.parent().unwrap()).unwrap();
        std::fs::write(&first[0].from, "monday").unwrap();
        apply_retire(&first, &HashMap::new());

        let second = retire_plan(&home, &seats(), "20260910-0800");
        std::fs::write(&second[0].from, "tuesday").unwrap();
        apply_retire(&second, &HashMap::new());

        let name = second[0].to.file_name().unwrap().to_string_lossy().into_owned();
        assert_eq!(
            attic_files_of(second[0].to.parent().unwrap(), &second[0].sid),
            vec![(name, "tuesday".to_string())]
        );
        let _ = std::fs::remove_dir_all(&home);
    }

    /// The prune is by sid. Another sid's transcript in the same attic folder stays, including one
    /// whose sid merely begins with the retiring one's.
    #[test]
    fn a_retirement_leaves_another_seats_attic_files_alone() {
        let home = fixture_root("other-seat");
        let plan = retire_plan(&home, &seats(), "20260910-0800");
        let dir = plan[0].to.parent().unwrap().to_path_buf();
        std::fs::create_dir_all(&dir).unwrap();
        let other = dir.join("0c0c0c0f-9999.20260901-0800.jsonl");
        let longer = dir.join(format!("{}0.20260901-0800.jsonl", plan[0].sid));
        std::fs::write(&other, "another seat").unwrap();
        std::fs::write(&longer, "a sid that begins with this one's").unwrap();
        seed_older_attic_file(&home, "monday");
        std::fs::create_dir_all(plan[0].from.parent().unwrap()).unwrap();
        std::fs::write(&plan[0].from, "tuesday").unwrap();

        apply_retire(&plan, &HashMap::new());

        assert!(other.exists() && longer.exists(), "another seat's attic file must survive");
        let _ = std::fs::remove_dir_all(&home);
    }

    /// Only transcripts are pruned: a file under the seat's sid that does not end `.jsonl` stays.
    #[test]
    fn a_retirement_leaves_files_that_are_not_transcripts_alone() {
        let home = fixture_root("not-jsonl");
        let plan = retire_plan(&home, &seats(), "20260910-0800");
        let dir = plan[0].to.parent().unwrap().to_path_buf();
        std::fs::create_dir_all(&dir).unwrap();
        let note = dir.join(format!("{}.20260901-0800.txt", plan[0].sid));
        std::fs::write(&note, "a note").unwrap();
        seed_older_attic_file(&home, "monday");
        std::fs::create_dir_all(plan[0].from.parent().unwrap()).unwrap();
        std::fs::write(&plan[0].from, "tuesday").unwrap();

        apply_retire(&plan, &HashMap::new());

        assert!(note.exists(), "a file that is not a transcript must survive");
        let _ = std::fs::remove_dir_all(&home);
    }

    /// The older file is let go only once the newer one has landed. No transcript here: nothing
    /// moved, so nothing is pruned.
    #[test]
    fn nothing_is_pruned_when_the_seat_had_no_transcript() {
        let home = fixture_root("prune-absent");
        let older = seed_older_attic_file(&home, "monday");
        let plan = retire_plan(&home, &seats(), "20260910-0800");

        apply_retire(&plan, &HashMap::new());

        assert_eq!(std::fs::read_to_string(&older).unwrap(), "monday");
        let _ = std::fs::remove_dir_all(&home);
    }

    /// A move that failed landed nothing, so nothing is pruned: the older file is still the net.
    #[test]
    fn nothing_is_pruned_when_the_move_fails() {
        let home = fixture_root("prune-failed");
        let older = seed_older_attic_file(&home, "monday");
        let plan = retire_plan(&home, &seats(), "20260910-0800");
        // A non-empty directory where the new attic file would go: the rename cannot replace it.
        std::fs::create_dir_all(&plan[0].to).unwrap();
        std::fs::write(plan[0].to.join("blocker"), "x").unwrap();
        std::fs::create_dir_all(plan[0].from.parent().unwrap()).unwrap();
        std::fs::write(&plan[0].from, "tuesday").unwrap();

        let out = apply_retire(&plan, &HashMap::new());

        assert!(out[0].error.is_some(), "fixture: the move must have failed");
        assert_eq!(std::fs::read_to_string(&older).unwrap(), "monday");
        let _ = std::fs::remove_dir_all(&home);
    }

    /// A prune that fails does not fail the retire, and it is named in the outcome. The older file
    /// is held open with no sharing, so Windows refuses to delete it.
    #[cfg(windows)]
    #[test]
    fn a_prune_that_fails_is_named_and_the_retire_still_stands() {
        use std::os::windows::fs::OpenOptionsExt;
        let home = fixture_root("prune-held");
        let older = seed_older_attic_file(&home, "monday");
        let plan = retire_plan(&home, &seats(), "20260910-0800");
        std::fs::create_dir_all(plan[0].from.parent().unwrap()).unwrap();
        std::fs::write(&plan[0].from, "tuesday").unwrap();
        let held = std::fs::OpenOptions::new().read(true).share_mode(0).open(&older).unwrap();

        let out = apply_retire(&plan, &HashMap::new());
        drop(held);

        let older_name = older.file_name().unwrap().to_string_lossy().into_owned();
        assert!(
            out[0].moved
                && out[0].error.is_none()
                && out[0].prune_error.as_deref().is_some_and(|e| e.contains(&older_name)),
            "{:?}",
            out[0]
        );
        let _ = std::fs::remove_dir_all(&home);
    }

    // ---- reading the facts -------------------------------------------------------------------

    /// The seat must never be told it has no past when it has one it could not carry.
    #[test]
    fn a_tail_that_could_not_ride_becomes_a_pointer_not_a_silence() {
        let p = PathBuf::from("C:\\Consonance\\data\\captures\\main.txt");
        let s = prior_conversation_pointer(&p, 240_000);
        assert!(s.contains("240000") && s.contains("captures"));
        assert!(s.contains("you have a past here and this shell is not it"));
    }

    /// The restore wording is shared with `warm_resume_brief` on purpose — a seat that meets two
    /// framings of one event has been told the room disagrees with itself about what a restore is.
    #[test]
    fn the_prior_conversation_section_keeps_the_rooms_restore_wording() {
        let s = prior_conversation_section("❯ hi\n\n● hello\n", Some("The interval, witnessed: ..."));
        assert!(s.contains("Read it as your own memory, not a transcript handed to a stranger"));
        assert!(s.contains("Do not re-greet, summarize, or announce that you were restored"));
        assert!(s.contains("retired (moved aside, revivable), not deleted"));
        assert!(s.contains("❯ hi"));
    }
}

#[cfg(test)]
mod withheld_tests {
    use super::*;

    // ── (e) the withheld-seat line ─────────────────────────────────────────────────────────────────

    #[test]
    fn a_read_only_launch_says_read_only() {
        assert!(withheld_line(true, "the data dir may be half-promoted").contains("READ-ONLY"));
    }

    /// A stick hold is not READ-ONLY, and saying so sent the keeper looking for a broken data dir.
    #[test]
    fn a_stick_hold_says_the_seats_are_waiting_for_the_transfer_window() {
        let line = withheld_line(false, "");
        assert!(line.contains("transfer window") && !line.contains("READ-ONLY"), "{line}");
    }
}

/// P-LEAVE (D063): the close's seat wait, spawn flights, drop guard and the launch's LEAVE_* cleanup. The outcome tests
/// that read real `tail-carry --export` objects went with the save to the stick (D757).
#[cfg(test)]
mod leave_tests {
    use super::*;
    use std::cell::Cell;
    use std::fs;

    fn scratch(tag: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("consonance_leave_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&d);
        fs::create_dir_all(&d).unwrap();
        d
    }

    /// **B7: the guard runs on the way out, whatever the way out is.** A panic in the Leave thread must still post
    /// WM_LEAVE_DONE, or the block reason outlives the thread and the shutdown hangs until Windows forces it.
    #[test]
    fn an_on_drop_guard_runs_once_on_a_normal_return_and_on_an_unwind() {
        use std::sync::atomic::{AtomicUsize, Ordering};
        static RAN: AtomicUsize = AtomicUsize::new(0);

        // the ordinary way out
        {
            let _g = OnDrop::new(|| {
                RAN.fetch_add(1, Ordering::SeqCst);
            });
        }
        assert_eq!(RAN.load(Ordering::SeqCst), 1, "the guard did not run on a normal return");

        // the way out B7 is about
        let out = std::panic::catch_unwind(|| {
            let _g = OnDrop::new(|| {
                RAN.fetch_add(1, Ordering::SeqCst);
            });
            panic!("the Leave thread died");
        });
        assert!(out.is_err(), "the panic did not happen, so this proves nothing");
        assert_eq!(RAN.load(Ordering::SeqCst), 2, "the guard did not run on an unwind — the block would never be released");
    }

    /// **B7: the mutex row 5 already treats as poisonable is not unwrapped on the shutdown path.** One mutex, one
    /// policy: the same recovery the capture watcher uses (harvest_guard::recover).
    #[test]
    fn a_poisoned_panes_style_lock_is_recovered_rather_than_unwrapped() {
        use std::collections::HashMap;
        use std::sync::{Arc, Mutex};
        let m: Arc<Mutex<HashMap<String, u8>>> = Arc::new(Mutex::new(HashMap::from([("pane a".to_string(), 1u8)])));
        let m2 = m.clone();
        // poison it exactly as a panic under the lock would
        let _ = std::thread::spawn(move || {
            let _g = m2.lock().unwrap();
            panic!("a seat died under the lock");
        })
        .join();
        assert!(m.lock().is_err(), "the lock is not poisoned, so this proves nothing");
        let drained: Vec<(String, u8)> = crate::harvest_guard::recover(m.lock()).drain().collect();
        assert_eq!(drained, vec![("pane a".to_string(), 1u8)], "the seats are lost when the lock is poisoned");
    }

    /// **R5-2: the hold is AC-only.** On battery there is no work to hold the machine awake for, whatever the seats
    /// are doing — that is the one harm the keeper did not ask for. Unknown power is NOT AC: it fails toward the OS's
    /// own policy, exactly as a poisoned Panes lock does.
    #[test]
    fn work_counts_only_while_the_machine_is_on_mains_power() {
        assert_eq!(keep_awake_work(7, false, Some(true)), 7, "seven seats on AC are seven units of work");
        assert_eq!(keep_awake_work(7, true, Some(true)), 8, "a running Leave is one more");
        assert_eq!(keep_awake_work(0, true, Some(true)), 1, "the Leave alone still holds");
        assert_eq!(keep_awake_work(7, true, Some(false)), 0, "on battery nothing holds the machine awake");
        assert_eq!(keep_awake_work(7, true, None), 0, "power that cannot be read is not AC");
        assert_eq!(keep_awake_work(0, false, Some(true)), 0, "idle on AC holds nothing");
    }

    /// **P-LEAVE-3 ROW 5:** the keep-awake thread asks this before it touches the OS, so the decision is testable
    /// without Windows. Some(true) = take the hold, Some(false) = release it, None = nothing to do.
    #[test]
    fn the_keep_awake_hold_is_taken_when_a_seat_lives_and_released_when_the_last_one_ends() {
        assert_eq!(keep_awake_transition(false, 0), None, "no seats and no hold: nothing to do");
        assert_eq!(keep_awake_transition(false, 1), Some(true), "the first seat takes the hold");
        assert_eq!(keep_awake_transition(true, 7), None, "already held");
        assert_eq!(keep_awake_transition(true, 0), Some(false), "the last seat ending releases it");
        assert_eq!(keep_awake_transition(false, 3), Some(true), "a hold that was lost is taken again");
    }

    /// **P-LEAVE-2 (b) 1:** the error returns AND the child is killed, exactly once; an `Ok` kills nothing.
    #[test]
    fn a_spawn_step_that_fails_after_the_child_runs_kills_the_child_and_returns_the_error() {
        let mut kills = 0;
        let r: Result<u8, String> = or_kill(Err::<u8, _>("no reader"), &mut || kills += 1);
        assert_eq!((r, kills), (Err("no reader".to_string()), 1), "a failed step left its child running");
        let mut kills = 0;
        let r = or_kill(Ok::<u8, &str>(7), &mut || kills += 1);
        assert_eq!((r, kills), (Ok(7), 0), "a step that worked killed its child");
    }

    /// **P-LEAVE-2 (b) 2:** through a real map — the session the id held is killed, the new one is not, and a fresh id
    /// kills nothing.
    #[test]
    fn an_insert_that_replaces_a_session_kills_the_one_it_replaces_and_not_the_new_one() {
        let mut map: std::collections::HashMap<String, (&str, u32)> = std::collections::HashMap::new();
        let mut killed: Vec<&str> = Vec::new();
        kill_replaced(map.insert("p1".into(), ("first", 0)), &mut |s: &mut (&str, u32)| killed.push(s.0));
        assert!(killed.is_empty(), "a fresh pane id killed something: {killed:?}");
        kill_replaced(map.insert("p1".into(), ("second", 0)), &mut |s: &mut (&str, u32)| killed.push(s.0));
        assert_eq!(killed, vec!["first"], "the replaced session was not the one killed");
        assert_eq!(map["p1"].0, "second");
    }

    fn named(name: &'static str) -> impl Fn(u32) -> Listing {
        move |_| Listing::Running(ProcInfo { name: name.to_string(), cmd: Vec::new() })
    }

    fn gone(_: u32) -> Listing {
        Listing::Gone
    }

    // ── §2.7 D-1: what "ended" means, and the bounded wait ──────────────────────────────────────────────

    #[test]
    fn a_seat_is_ended_when_its_pid_is_gone() {
        assert!(seat_ended(Some("claude.exe"), &Listing::Gone));
    }

    #[test]
    fn a_seat_still_running_its_own_image_is_not_ended_in_any_spelling() {
        let p = ProcInfo { name: "CLAUDE".into(), cmd: Vec::new() };
        assert!(!seat_ended(Some("claude.exe"), &Listing::Running(p)));
    }

    #[test]
    fn a_reused_pid_running_another_image_is_ended() {
        let p = ProcInfo { name: "notepad.exe".into(), cmd: Vec::new() };
        assert!(seat_ended(Some("claude.exe"), &Listing::Running(p)));
    }

    #[test]
    fn a_live_pid_whose_image_was_never_read_is_not_ended() {
        let p = ProcInfo { name: "notepad.exe".into(), cmd: Vec::new() };
        assert!(!seat_ended(None, &Listing::Running(p)));
    }

    #[test]
    fn the_wait_names_the_seats_still_running_at_the_bound_and_sleeps_between_checks_only() {
        let seats = vec![
            SeatProc { pane: "gone".into(), pid: Some(1), image: Some("claude.exe".into()) },
            SeatProc { pane: "stuck".into(), pid: Some(2), image: Some("claude.exe".into()) },
            SeatProc { pane: "no-pid".into(), pid: None, image: None },
        ];
        let probe = |pid: u32| if pid == 2 { Listing::Running(ProcInfo { name: "claude.exe".into(), cmd: Vec::new() }) } else { Listing::Gone };
        let mut sleeps = 0;
        let alive = await_seats(&seats, 5, &probe, &mut || sleeps += 1);
        assert_eq!((alive, sleeps), (vec!["stuck".to_string(), "no-pid".to_string()], 5));
    }

    #[test]
    fn the_wait_returns_as_soon_as_every_seat_has_ended() {
        let seats = vec![SeatProc { pane: "a".into(), pid: Some(1), image: Some("claude.exe".into()) }];
        let checks = Cell::new(0);
        let probe = |_: u32| {
            checks.set(checks.get() + 1);
            if checks.get() < 3 { Listing::Running(ProcInfo { name: "claude.exe".into(), cmd: Vec::new() }) } else { Listing::Gone }
        };
        let mut sleeps = 0;
        let alive = await_seats(&seats, 100, &probe, &mut || sleeps += 1);
        assert_eq!((alive.len(), sleeps), (0, 2));
    }

    // ── §2.7 D-4 and D-8: the launch's cleanup ─────────────────────────────────────────────────────────

    fn with_files(tag: &str, pid: u32) -> PathBuf {
        let data = scratch(tag);
        fs::write(data.join(LEAVE_STARTED), format!("{{\"pid\":{pid},\"image\":\"consonance.exe\"}}")).unwrap();
        fs::write(data.join(LEAVE_RESULT), format!("{{\"pid\":{pid},\"image\":\"consonance.exe\",\"outcome\":\"DONE\"}}")).unwrap();
        data
    }

    #[test]
    fn a_launch_with_no_leave_file_reads_nothing() {
        let data = scratch("clean_none");
        fs::write(data.join(WAITER_LOCK), "{\"pid\":7}").unwrap();
        let c = leave_cleanup(&data, &|_| panic!("the probe ran on a launch with no LEAVE file"));
        assert_eq!(c, LeaveCleanup::default());
        let _ = fs::remove_dir_all(data);
    }

    #[test]
    fn a_live_waiter_lock_keeps_every_leave_file() {
        let data = with_files("clean_waiter", 500);
        fs::write(data.join(WAITER_LOCK), "{\"pid\":7,\"image\":\"node\"}").unwrap();
        let probe = |pid: u32| if pid == 7 { Listing::Running(ProcInfo { name: "node.exe".into(), cmd: Vec::new() }) } else { Listing::Gone };
        let c = leave_cleanup(&data, &probe);
        assert_eq!((c.remove.len(), c.keep.len()), (0, 2), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    #[test]
    fn an_unreadable_waiter_lock_keeps_every_leave_file() {
        let data = with_files("clean_badlock", 500);
        fs::write(data.join(WAITER_LOCK), "not json").unwrap();
        let c = leave_cleanup(&data, &gone);
        assert_eq!((c.remove.len(), c.keep.len()), (0, 2), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    #[test]
    fn a_dead_waiter_and_a_dead_app_remove_both_files() {
        let data = with_files("clean_dead", 500);
        fs::write(data.join(WAITER_LOCK), "{\"pid\":7,\"image\":\"node\"}").unwrap();
        let c = leave_cleanup(&data, &gone);
        assert_eq!((c.remove.len(), c.keep.len()), (2, 0), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    #[test]
    fn no_waiter_lock_and_a_dead_app_remove_both_files() {
        let data = with_files("clean_nolock", 500);
        let c = leave_cleanup(&data, &gone);
        assert_eq!((c.remove.len(), c.keep.len()), (2, 0), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    #[test]
    fn a_waiter_pid_reused_by_another_image_is_not_a_live_waiter() {
        let data = with_files("clean_reusedwaiter", 500);
        fs::write(data.join(WAITER_LOCK), "{\"pid\":7,\"image\":\"node\"}").unwrap();
        let c = leave_cleanup(&data, &named("svchost.exe"));
        assert_eq!(c.keep.len(), 0, "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    #[test]
    fn a_leave_file_naming_a_live_consonance_is_kept() {
        let data = with_files("clean_liveapp", 500);
        let c = leave_cleanup(&data, &named("Consonance.exe"));
        assert_eq!((c.remove.len(), c.keep.len()), (0, 2), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    /// D-8 (§2.8 a) is built for the waiter by P-LEAVE-2, not for this cleanup: a file naming this launch's own pid names
    /// a LIVE Consonance, so D-4 as ruled still keeps it.
    #[test]
    fn a_leave_file_naming_this_launchs_own_pid_is_kept_as_ruled() {
        let data = with_files("clean_ownpid", 99);
        let c = leave_cleanup(&data, &named("consonance.exe"));
        assert_eq!((c.remove.len(), c.keep.len()), (0, 2), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    #[test]
    fn the_leave_files_name_the_app_image_in_the_rust_spelling_and_match_pidimages_shape() {
        assert_eq!((APP_IMAGE, image_stem(APP_IMAGE).as_str()), ("consonance.exe", "consonance"));
    }

    // ── §2.9 B2-1: a seat in flight does not escape the drain ─────────────────────────────────────────

    use std::sync::atomic::{AtomicU8, AtomicUsize, Ordering};

    /// The ORDER is the race-freedom (§2.9 B2-1: "INCREMENT first, THEN read LEAVE_PHASE"), and no single-threaded test
    /// can observe it — both orders refuse a late spawn identically. So it is pinned at the source.
    #[test]
    fn the_flight_is_counted_before_the_phase_is_read() {
        let src = fs::read_to_string("src/sync_launch.rs").expect("read own source");
        let at = src.find(concat!("pub fn enter", "_flight(")).expect("no enter_flight");
        let body = &src[at..at + src[at..].find("\n}\n").unwrap()];
        let count = body.find(concat!("count.fetch", "_add(1")).expect("the flight is not counted");
        let phase = body.find(concat!("phase.", "load(")).expect("the phase is not read");
        assert!(count < phase, "the phase is read before the flight is counted — a close can drain between the two");
    }

    #[test]
    fn a_spawn_entering_after_the_close_began_is_refused_and_leaves_no_count() {
        static COUNT: AtomicUsize = AtomicUsize::new(0);
        static PHASE: AtomicU8 = AtomicU8::new(1);
        assert!(enter_flight(&COUNT, &PHASE, 0).is_none(), "a spawn woke after the close began");
        assert_eq!(COUNT.load(Ordering::SeqCst), 0);
    }

    #[test]
    fn a_flight_that_lands_during_the_wait_lets_the_drain_proceed() {
        static COUNT: AtomicUsize = AtomicUsize::new(0);
        static PHASE: AtomicU8 = AtomicU8::new(0);
        let mut flight = Some(enter_flight(&COUNT, &PHASE, 0).unwrap());
        PHASE.store(1, Ordering::SeqCst);
        let in_flight = await_flights(&COUNT, 100, &mut || drop(flight.take()));
        assert_eq!(in_flight, 0);
    }

    // ── §2.9 B2-2: an empty process list is CANNOT TELL, never "all ended" ─────────────────────────────

    #[test]
    fn an_empty_process_list_is_cannot_tell() {
        assert_eq!(listing_from(&HashMap::new(), 7, 99), Listing::CannotTell);
    }

    #[test]
    fn a_list_holding_the_app_says_gone_for_a_pid_it_lacks_and_running_for_one_it_has() {
        let me = ProcInfo { name: "consonance.exe".into(), cmd: Vec::new() };
        let seat = ProcInfo { name: "claude.exe".into(), cmd: Vec::new() };
        let listed: HashMap<u32, ProcInfo> = [(99, me), (8, seat.clone())].into_iter().collect();
        assert_eq!((listing_from(&listed, 7, 99), listing_from(&listed, 8, 99)), (Listing::Gone, Listing::Running(seat)));
    }

    #[test]
    fn the_wait_counts_an_empty_list_as_alive_to_the_bound() {
        let seats = vec![SeatProc { pane: "a".into(), pid: Some(7), image: Some("claude.exe".into()) }];
        let empty = HashMap::new();
        let probe = |pid: u32| listing_from(&empty, pid, 99);
        let mut sleeps = 0;
        assert_eq!((await_seats(&seats, 4, &probe, &mut || sleeps += 1), sleeps), (vec!["a".to_string()], 4));
    }

    #[test]
    fn the_cleanup_removes_nothing_on_an_empty_list() {
        let data = with_files("clean_emptylist", 500);
        let empty = HashMap::new();
        let c = leave_cleanup(&data, &|pid| listing_from(&empty, pid, 99));
        assert_eq!((c.remove.len(), c.keep.len()), (0, 2), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }

    /// Each probe call is its own enumeration, so one can fail while the next succeeds. A waiter that CANNOT be checked
    /// keeps every file even when the files' own app pid then reads plainly gone. (The first form of this test failed
    /// every call alike, and mutant Y6 — the waiter's CANNOT TELL ignored — survived it: the per-file check kept the
    /// files for it.)
    #[test]
    fn the_cleanup_removes_nothing_when_the_waiter_lock_cannot_be_checked_against_the_list() {
        let data = with_files("clean_emptylist_lock", 500);
        fs::write(data.join(WAITER_LOCK), "{\"pid\":7,\"image\":\"node\"}").unwrap();
        let empty = HashMap::new();
        let me: HashMap<u32, ProcInfo> = [(99, ProcInfo { name: "consonance.exe".into(), cmd: Vec::new() })].into_iter().collect();
        let probe = |pid: u32| if pid == 7 { listing_from(&empty, pid, 99) } else { listing_from(&me, pid, 99) };
        let c = leave_cleanup(&data, &probe);
        assert_eq!((c.remove.len(), c.keep.len()), (0, 2), "{c:?}");
        let _ = fs::remove_dir_all(data);
    }
}
