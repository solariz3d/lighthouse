#!/usr/bin/env node
'use strict';
// heavy-run.js — ONE HEAVY RUNNER PER TREE (L098, stall fix 3 of exo_memory/loop/stall_trace_2026-09-23.md).
//
// WHY. On 2026-09-23 several seats ran the full js-suite and the mutant harnesses at once in one checkout. The chair read
// 122/1 off a snapshot of another seat's half-written files, and a pane hit portable-paths red the same way. A reading
// taken while another run is rewriting the tree is a reading of nobody's state. One heavy run at a time makes it mean
// something.
//
// THE LOCK is <data>/heavy-run.lock — the data dir every tool already resolves (state-manifest.js dataDir: CONSONANCE_DATA,
// then ~/.consonance.json data_dir) — holding {pid, seat, cmd, started, token}. It is created EXCLUSIVELY ('wx'), so two
// runners can never both hold it. `seat` is the first 8 of CONSONANCE_PANE (the pane's session id), or 'terminal'.
//
// D286 (the keeper, 2026-10-10 09:38: "multiple heavy runs at once"): TWO SLOTS, ONE PER TREE. The lock exists because seats read each other's half-written files IN ONE CHECKOUT, so it
// only has to serialise within a tree; one machine-wide file made a t180 landing wait on a lighthouse run in another worktree. There are now N slots (default 2; CONSONANCE_HEAVY_SLOTS, 1..8,
// else the default: a typo must not switch the lock off): <data>/heavy-run.lock, heavy-run.2.lock, ... Each lock records its TREE (`git rev-parse --show-toplevel` of the cwd, lower-cased on
// Windows; a cwd outside git, or where git cannot run, is the ONE shared bucket "(not in a git tree)", so such runs serialise with each other and run beside a run in a real tree). A runner
// whose tree already holds a slot WAITS, whichever slot is free; a lock with no tree recorded (written before D286) blocks every tree. With ONE slot every live lock blocks: today's behaviour.
// The slot scan looks at every slot file (to 8) even when this runner may claim fewer. Two runners of one tree can claim different free slots in the same instant, so after writing its claim a runner
// looks once more and backs off (removes its own claim, tries again after a jitter) if a blocking lock is there: the one that proceeds is the one that saw nobody. The takeover rules below are
// applied PER SLOT, unchanged. A runner waiting with every slot held names every holder; one held up by its own tree names that holder.
//
// A SECOND RUNNER WAITS and says whom it waits on — `heavy-run: waiting on <seat> pid <pid> (<cmd>, since <t>)` — once at
// once, then once a minute, polling every 2 s.
//
// THE MAX WAIT IS 90 MINUTES (30 until D923), and after it the runner FAILS LOUDLY with the holder's details (exit 3), and the board is told. It never runs
// anyway: running anyway is the defect this file exists to end. Why it was 30: a full js-suite on L takes a few minutes and a
// single `--only` mutant a few more, so a waiter behind ordinary work gets through; a whole-harness run (state-sync's
// 54 mutants, each a full suite) takes far longer than 30 minutes, and a seat parked silently behind it for hours is the
// stall this lap is fixing in another costume. At 30 minutes the waiting seat is told who holds the tree and decides
// (wait again, ask that seat), rather than spending its night in a poll. CONSONANCE_HEAVY_WAIT_MS overrides it.
//
// A STALE LOCK (its pid is not alive) is TAKEN OVER, and the takeover is LOGGED on stderr with the holder and its age,
// and recorded in the new lock as `took_over`. There is no separate log file: a new file in the data dir is UNPLACED at
// close until the manifest names it, and the lock itself already needs that row (see the hand-back). Liveness is the
// codebase's own idiom (ledger-union.js :293, head-watch.js, close.mutants.js): process.kill(pid, 0), EPERM = alive.
// D283 (the chair, 2026-10-10: "C's run took over my LIVE lock"): checked, and the takeover was RIGHT. The chair's own TaskStop on its land_turnby run is in its
// transcript at 01:58:50.042Z; the takeover's age_ms was 2,300,472 on a lock started 01:20:31.118Z, i.e. 01:58:51.590Z, 1.5 s later, from a waiter that polls every 2 s. A
// stopped background task takes its whole tree with it (holder, cmd.exe, child: all three read dead by kill(0), tasklist and CIM) and leaves the lock file behind, so
// "a stale lock, taken over at once" is what TaskStop produces. Cross-session kill(0) works: the chair's live holder, read from another seat's session, was alive by all
// three methods, and its CIM creation time matched the lock's started to 27 ms. BUT a lock this young deserves a second witness before it is taken, so it now is:
//   - a lock YOUNGER than YOUNG_MS (30 min: the longest known full run is 1,570 s) is taken only when pidGone(pid) (tasklist on Windows) ALSO says the holder is gone;
//     if the two disagree, or the second cannot tell, it waits and says so once. A lock with no readable `started` counts as young (unknown is the safe side). An older
//     lock is as before: kill(0) alone.
// A pid the OS has since REUSED reads alive. Since L124 (L's 88278a1, ported at the L/D convergence 2026-11-04) a lock records its holder's image and start,
// and a live pid whose process differs is taken over as stale (see PID REUSE below); an OLD lock without them still waits and, at the max wait, fails loudly
// naming it, which is the safe direction. The takeover moves the stale file aside with an atomic rename; if a race moved ANOTHER runner's
// lock instead, it is put back with linkSync, which cannot overwrite, and the waiter keeps waiting; the next poll judges that lock like any other (D289). That includes
// an unreadable one younger than the grace: a claim whose write has not landed yet (D289 F1).
// D729 (C), WHAT A YOUNG TAKEOVER CANNOT SEE. A 0-minute takeover (L306, pid 23600) was the case above: the holder had been stopped by TaskStop; both methods
// read it gone, and it was. Probed on D, 2026-12-16 (handback p-d729-lock-C): node starts every child it spawns in a job that kills it when node dies, so a
// holder stopped ALONE (its pid only) takes its direct children with it, and a node child takes its own. OPEN: that job lets a child's own children leave it, so
// the work a holder starts through cmd /c, powershell or bash (a .cmd given to --run, `-- bash -c ...`) outlives a holder stopped alone. Its parent id names
// the dead shell, not the holder, so no witness here can link it to the lock, and the lock is taken while that work runs. Stop a run by its whole tree
// (taskkill /T /PID, as TaskStop does), never its pid alone. CLOSED for --run by D745: the holder records the pid it starts, and a gone holder's lock is
// held while that work runs (THE WORK A HOLDER STARTED, below). Still open: a hold() taken from node, which starts its own work and records none.
//
// NESTED RUNS ARE THE SAME RUN. The holder exports its token as CONSONANCE_HEAVY_RUN_TOKEN, which every child inherits;
// a runner whose environment carries the token of the current lock does not wait (it would wait on its own parent
// forever) and does not release. js-suite runs mutant-harness.test.js, which spawns mutant-harness.js --audit.
//
// RELEASED on normal exit and on an uncaught error (both fire process 'exit'), and on SIGINT/SIGTERM/SIGBREAK/SIGHUP. A
// release removes the lock only if it still carries this run's token.
//
// THE DISK GUARD (D287 part 2; C: hit 0 bytes at 12:13 on 2026-10-10, and a run that fills the disk takes every seat's transcript with it).
// Before it takes a slot, a runner reads the free space of every drive the run will write to: the cwd's, the scratch root's (scratch.js) and
// CARGO_TARGET_DIR's when set. The lowest decides. Under 50 GB it WARNS once; under 20 GB it REFUSES (exit 4) with the free figure and what
// the janitor's dry run would free, so the fix is in the message. A nested run is the same run and is not checked again.
//
// THE SHAPE of the cap (L155 follow-up): "spread" (the default when the machine's cores can be read) takes ONE THREAD PER PHYSICAL CORE first, then the siblings, so N CPUs
// are N cores' worth of silicon instead of N/2 cores run hot; "lowest" is the lowest N logical CPUs. The siblings are READ from the OS (GetLogicalProcessorInformationEx,
// RelationProcessorCore, through a PowerShell Add-Type), never assumed adjacent. If the topology cannot be read it falls back to "lowest" and says so.
// THE CPU CAP (L155, the keeper: "use our hardware but not maxing it out"). CONSONANCE_HEAVY_CPUS=N makes hold() pin ITS OWN process to the N lowest logical CPUs
// (Windows: Get-Process -Id <pid> ProcessorAffinity, read back to confirm). A Windows child is created with its parent's affinity, so everything the runner starts
// afterwards (test workers, headless Chrome, cargo, and theirs) shares those N CPUs whatever the run's own concurrency. Unset, empty, unusable, N >= the machine's
// CPUs, or not Windows: no cap, today's behaviour, and a set-but-unusable value is said once. The cap is taken AFTER the lock, so a waiter is never throttled.
//
// THE MACHINE PROFILE (L155 amendment: one size does not fit a 32-thread laptop and a 16-thread desktop). `heavy: { cpus, concurrency, slots, timing }` in THIS machine's
// ~/.consonance.json (never synced; CONSONANCE_CONFIG names another file): cpus = the cap above; slots = the slot count; concurrency = test workers (read by t180's runners);
// timing = whether frame-timing tests belong on this machine. Each field is overridden for one run by CONSONANCE_HEAVY_CPUS / _CONCURRENCY / _SLOTS / _TIMING. A missing file,
// key or field, or an invalid value (dropped and named in `ignored`), is today's behaviour. Other tools read it with `node consonance/tools/heavy-run.js --profile [key]`
// (JSON of every set field, or one value, empty when unset) or `require('./heavy-run.js').profile().values`.
//
// THE EXCLUSIVE HOLD (D663; the chair, 2026-11-11 21:23Z: a hold RELAYED to a busy pane waits in its inbox and cannot bind, so C's slot-2 work ran in P's quiet landing
// window 14 minutes before the word reached it). A run that needs the machine quiet — a timing session, a landing's quiet window — calls hold({ cmd, exclusive: true }),
// or the CLI `node heavy-run.js --run --exclusive --cmd "<what>" -- <program> [args...]`. It writes <data>/heavy-run.hold with 'wx' ({pid, seat, cmd, tree, started,
// token, image, holder_start, exclusive}), then takes its slot under the same token (since D923 only once EVERY slot is free of other runs: see THE LINE). While the hold
// exists every other runner WAITS, in the lock's own style (not a refusal), and says once: `heavy-run: waiting on an exclusive hold by <seat> pid <pid> (<cmd>, since <t>)`;
// the max wait and its loud failure apply as for a lock. A runner carrying the hold's token (the holder's children, through CONSONANCE_HEAVY_RUN_TOKEN) passes. A
// runner that claimed a slot looks at the hold once more after its claim and backs off if one appeared (the same two-step as the slot rival check), so a claim racing
// the hold's write never runs inside it. Release removes the hold only with its own token, and a holder that gives up (the max wait) removes its hold before it fails.
// A STALE hold (holder gone) is taken over by the lock's own rules (takeIfStale: kill(0), D283's second witness when young, PID reuse), and logged. A hold older
// than HOLD_MAX_MS (90 min) is IGNORED, with a loud line once per hold: a forgotten hold must never park the room. An exclusive runner that meets an over-age hold moves it
// aside (loudly) and writes its own. Not in scope: a process watcher (a run that never takes heavy-run is not stopped by any of this; GATES.md says which runs must).
//
// THE LINE (D923; 2026-12-26: a 4-minute timing kept everybody out for 20 before it could start, a finished build lost its turn four times to whoever looked first, a
// 10-second picture waited 50 minutes behind a run it had nothing to do with, and two runs gave up unheard). Whoever waits is in a line, and the line is the order:
//   - A slot goes to the first in line that can use it. One that waits for its own checkout lets others by, but nobody passes it INTO that checkout. --first (the lander's) goes before all.
//   - A run that must be ALONE (--exclusive, a timing) puts its hold up only when nothing runs. Until then it lets others by, for PATIENCE_MS; then those who came after it stand
//     behind it, so it gets its turn when what runs is over. So a hold in the folder now means: it is at work.
//   - A run says WHICH CHECKOUT it works on (--on, --reads; hold({ on: [..], reads: [..] })). Two in one checkout wait for each other unless both only read. Unsaid, it is the folder it was
//     started in, if that is a checkout, and every checkout among the paths it was given; if there is none, the one shared bucket, as before.
//   - --short: a lane of its own (slot 8), for a run that is over in 90 s; one that is not is ended with all it started, exit 5.
//   - THE FILE FROM BEFORE THE LINE may run beside this one: it knows nothing of the line and takes a free slot when it sees one, but it reads these locks, and two never share a checkout by it:
//     a run on several checkouts writes no `tree`, which it takes as standing in everybody's way. Its own hold is honoured here as ever. What it cannot see is a checkout an OLD run did not name.
//
//   const h = require('./heavy-run.js').hold({ cmd: 'js-suite' });   // waits, or exits 3 loudly; releases on exit

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { dataDir: manifestDataDir } = require('./state-manifest.js');
// D454: the app's third step (main.rs default_data), for a config with no data_dir: a new user's default Data folder. The app creates it at
// launch; acquire() creates it too, so a heavy run before the first launch is not refused.
const appDefaultDataDir = () => path.join(process.env.USERPROFILE || require('os').homedir(), '.consonance');

const LOCK_NAME = 'heavy-run.lock';   // slot 1; slot k is heavy-run.k.lock (D286)
const HOLD_NAME = 'heavy-run.hold';   // D663: the exclusive hold
const HOLD_MAX_MS = 90 * 60 * 1000;   // D663: a hold older than this is ignored, loudly
// D675: A PAUSE is an exclusive hold that holds no slot and carries its own length (`max_ms`), so it can outlast a long game. Its length is
// capped here, and a dead pause holder is stale like any other (a pause can never park the room after its holder is gone).
const PAUSE_MAX_MS = 12 * 60 * 60 * 1000;
const PAUSE_DEFAULT_MIN = 180;
/** How long a hold binds before runners ignore it: its own max_ms (a pause, capped at PAUSE_MAX_MS), else the hold maximum. */
function holdLimitMs(h, holdMaxMs = HOLD_MAX_MS) {
  return h && Number.isFinite(h.max_ms) && h.max_ms > 0 ? Math.min(h.max_ms, PAUSE_MAX_MS) : holdMaxMs;
}
const DEFAULT_SLOTS = 2;
const MAX_SLOTS = 8;
const NON_GIT_TREE = '(not in a git tree)';
const TOKEN_ENV = 'CONSONANCE_HEAVY_RUN_TOKEN';
const MAX_WAIT_MS = 90 * 60 * 1000;      // D923: was 30. In a line that moves by its order a long wait is a wait with an end; giving up is told on the board (tellGivenUp)
const POLL_MS = 2000;
const SAY_EVERY_MS = 60 * 1000;
const YOUNG_MS = 30 * 60 * 1000;         // D283: a lock younger than this is taken only when a SECOND method also says its holder is gone (the full suite took 1,570 s)
const UNREADABLE_GRACE_MS = 10 * 1000;   // a lock being written this instant reads empty; only an OLD unreadable one is stale
// L202 (B), THE IDLE-HOLDER GUARD (loop/stall_trace_lockbn_cmd_c_mangled_2026-11-12.md). Twice a slot was held by a wrapper whose only
// child was an idle `cmd.exe C:/ ...` (Git Bash had turned `cmd /c` into `cmd C:/`): 6 minutes on 11-12, 40 on 11-13, the room on one
// slot and nobody told. A runner WAITING on a slot now samples each holder's WHOLE process tree once a minute and, when the tree has
// used under IDLE_CPU_S of CPU over IDLE_WINDOW_MS, names it once: a log line and, through the waiting seat's own MCP mount, a board
// line. It ONLY reports: it never stops a process, never releases or takes a lock, and a fault in it leaves the wait exactly as it was.
// REGISTERED (12:35Z, B's sampler over the two live holders): real runs used 55-57 s (A's sweep: node, cmd, dz-chase) and 117-122 s
// (C's: node, bash, world_app_tests) of tree CPU in every 30 s; the two stalls used 0 s in 6 min and 0.27 s in 40. The whole tree is
// summed because a ctest or cmd parent idles while its children work (cmd.exe 0.0 s beside dz-chase.exe 131 s, the chair at 12:32Z).
// 5 minutes is far inside the waiter's 30-minute give-up, and under 1 s in 5 minutes is three orders of magnitude below a real run.
// ITS LIMITS (P, 11-13, after it named two busy holders idle on D): (1) CLOSED: a tree whose CPU falls (a child that worked has exited)
// is not measurable and starts its window afresh, never named for the fall; (2) CLOSED: a parent id is a reused number, so a process
// counts as a child only when created at or after its parent (a stranger carrying a stale parent id is left out; an unknown time
// counts; a clock step backwards between the two leaves a real child out); (3) OPEN: work done only by children that start and end
// between two one-minute samples is never seen, so such a holder can read idle while it works. No row covers (3).
const IDLE_WINDOW_MS = 5 * 60 * 1000;
const IDLE_CPU_S = 1.0;
const IDLE_CHECK_MS = 60 * 1000;
const DISK_WARN_BYTES = 50e9;            // D287: under this, warn
const DISK_REFUSE_BYTES = 20e9;          // D287: under this, refuse to start

/** Free bytes on the drive holding `p` (fs.statfsSync: GetDiskFreeSpaceExW on Windows). */
function freeBytes(p) { const s = fs.statfsSync(path.parse(path.resolve(p)).root); return s.bavail * s.bsize; }
/** The paths a run writes to: its cwd, the scratch root, and CARGO_TARGET_DIR when set. scratch.js is required here, not at load. */
function writePaths(env = process.env, cwd = process.cwd()) {
  const out = [cwd];
  try { out.push(require('./scratch.js').scratchRoot(env)); } catch (_) { /* no scratch.js beside this copy: the cwd still counts */ }
  if (env.CARGO_TARGET_DIR) out.push(env.CARGO_TARGET_DIR);
  return out;
}
/** What the janitor's dry run would free, as text for the refusal; its failure is said, never thrown (the refusal stands either way). */
function janitorTotal() {
  try { const p = require('./janitor.js').plan(); return `the janitor's dry run would free ${(p.total / 1e9).toFixed(1)} GB (node consonance/tools/janitor.js to see it, --apply to act)`; }
  catch (e) { return `the janitor's dry run failed (${e.message}); run node consonance/tools/janitor.js`; }
}
/** D287: refuse (throw HEAVY_RUN_DISK) when a drive the run writes to is under DISK_REFUSE_BYTES; warn under DISK_WARN_BYTES. */
function checkDisk({ paths, free = freeBytes, total = janitorTotal, log }) {
  let low = null;
  for (const p of paths) {
    const root = path.parse(path.resolve(p)).root;
    let b; try { b = free(p); } catch (e) { log(`heavy-run: could not read the free space of ${root} (${e.code || e.message}); not checked`); continue; }
    if (low === null || b < low.bytes) low = { root, bytes: b };
  }
  if (!low) return null;
  const gbs = (low.bytes / 1e9).toFixed(1);
  if (low.bytes < DISK_REFUSE_BYTES) throw Object.assign(new Error(`heavy-run: refusing to start: ${low.root} has ${gbs} GB free, under the ${DISK_REFUSE_BYTES / 1e9} GB floor; a heavy run that fills the disk fails every seat's writes. ${total()}. How it works: consonance/GATES.md, "The heavy-run lock".`), { code: 'HEAVY_RUN_DISK', free: low });
  if (low.bytes < DISK_WARN_BYTES) log(`heavy-run: WARNING: ${low.root} has ${gbs} GB free, under ${DISK_WARN_BYTES / 1e9} GB; run node consonance/tools/janitor.js`);
  return low;
}

/**
 * MEMORY (2026-12-28). A slot counts runs, not what they hold: one run of three workers took 16 GB inside L's one slot and left 0.5 GB of 32 for the person
 * at the machine. `heavy.free_gb` in ~/.consonance.json is what must stay free; a run says what it takes, all its workers together, with --gb. The run
 * waits, in its slot, until that much is there; after MEMORY_WAIT_MS it gives the slot back and does not run. No free_gb and no --gb: nothing is asked.
 */
const MEMORY_WAIT_MS = 10 * 60000;
function waitMemory({ need = 0, keep = 0, free = () => require('os').freemem(), now = () => Date.now(), sleep = sleepSync, waitMs = MEMORY_WAIT_MS, log }) {
  if (!need && !keep) return true;
  const want = need + keep, gb = () => free() / 1024 ** 3, t0 = now(); let said = false;
  for (let have = gb(); have < want; have = gb()) {
    if (now() - t0 >= waitMs) { log(`heavy-run: not started: ${have.toFixed(1)} GB of memory free after ${waitMs / 60000} minutes, and ${want} are needed (${need} for the run, ${keep} left free). Start it with fewer workers and a smaller --gb.`); return false; }
    if (!said) { log(`heavy-run: waiting for memory: ${have.toFixed(1)} GB free, ${want} needed (${need} for the run, ${keep} left free)`); said = true; }
    sleep(5000);
  }
  return true;
}

const PROFILE_FIELDS = {
  free_gb: { env: 'CONSONANCE_HEAVY_FREE_GB', parse: (v) => (/^[0-9]+(\.[0-9]+)?$/.test(String(v).trim()) && Number(v) <= 1024 ? Number(v) : undefined) },
  shape: { env: 'CONSONANCE_HEAVY_SHAPE', parse: (v) => (/^(spread|lowest)$/.test(String(v).trim()) ? String(v).trim() : undefined) },
  cpus: { env: 'CONSONANCE_HEAVY_CPUS', parse: (v) => (/^[0-9]+$/.test(String(v).trim()) && Number(v) >= 1 ? Number(v) : undefined) },
  concurrency: { env: 'CONSONANCE_HEAVY_CONCURRENCY', parse: (v) => (/^[0-9]+$/.test(String(v).trim()) && Number(v) >= 1 && Number(v) <= 64 ? Number(v) : undefined) },
  slots: { env: 'CONSONANCE_HEAVY_SLOTS', parse: (v) => (/^[0-9]+$/.test(String(v).trim()) && Number(v) >= 1 && Number(v) <= MAX_SLOTS ? Number(v) : undefined) },
  timing: { env: 'CONSONANCE_HEAVY_TIMING', parse: (v) => (v === true || /^(1|true)$/i.test(String(v).trim()) ? true : v === false || /^(0|false)$/i.test(String(v).trim()) ? false : undefined) },
  // D675: more names for --wait-game ("a game of his"): a list in the file, or comma-separated in the env.
  games: { env: 'CONSONANCE_HEAVY_GAMES', parse: (v) => { const a = (Array.isArray(v) ? v : String(v).split(',')).map((x) => String(x).trim()).filter(Boolean); return a.length ? a : undefined; } },
};
/** This machine's heavy-run profile: { values, source, ignored }. File first, then each field's env var over it. Never throws; unusable input is an empty profile. */
function profile({ file, env = process.env } = {}) {
  const f = file || env.CONSONANCE_CONFIG || path.join(process.env.USERPROFILE || require('os').homedir(), '.consonance.json');
  let heavy = {};
  try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j && typeof j.heavy === 'object' && j.heavy !== null && !Array.isArray(j.heavy)) heavy = j.heavy; } catch (_) { /* no file or junk: empty */ }
  const values = {}, source = {}, ignored = [];
  for (const [k, { env: ev, parse }] of Object.entries(PROFILE_FIELDS)) {
    const fromEnv = env[ev] !== undefined && String(env[ev]).trim() !== '' ? parse(env[ev]) : undefined;
    if (fromEnv !== undefined) { values[k] = fromEnv; source[k] = 'env'; continue; }
    if (k in heavy) { const v = parse(heavy[k]); if (v === undefined) ignored.push(k); else { values[k] = v; source[k] = 'file'; } }
  }
  return { values, source, ignored };
}
const TOPOLOGY_PS = `Add-Type -TypeDefinition @'
using System; using System.Runtime.InteropServices; using System.Text;
public static class Topo {
  [DllImport("kernel32.dll", SetLastError=true)] static extern bool GetLogicalProcessorInformationEx(int rel, IntPtr buf, ref int len);
  public static string Cores() {
    int len = 0; GetLogicalProcessorInformationEx(0, IntPtr.Zero, ref len);
    IntPtr p = Marshal.AllocHGlobal(len);
    if (!GetLogicalProcessorInformationEx(0, p, ref len)) return "";
    StringBuilder sb = new StringBuilder(); int off = 0;
    while (off < len) {
      int size = Marshal.ReadInt32(p, off + 4); int gc = Marshal.ReadInt16(p, off + 30);
      for (int g = 0; g < gc; g++) sb.Append(Marshal.ReadInt16(p, off + 32 + g * 16 + 8)).Append(":").Append((ulong)Marshal.ReadInt64(p, off + 32 + g * 16)).Append(";");
      sb.Append("\\n"); off += size;
    }
    return sb.ToString();
  }
}
'@; [Topo]::Cores()`;
/** The logical-CPU mask (BigInt) of each physical core, from the OS: [mask, ...], or null when it cannot be read, is in more than one processor group, or does not cover exactly the machine's CPUs. */
function coreMasks({ run = spawnSync, platform = process.platform, cpus = require('os').cpus().length } = {}) {
  if (platform !== 'win32' || cpus > 64) return null;
  let r; try { r = run('powershell', ['-NoProfile', '-NonInteractive', '-Command', TOPOLOGY_PS], { encoding: 'utf8', timeout: 30000, windowsHide: true }); } catch (_) { return null; }
  if (!r || r.error || r.status !== 0 || typeof r.stdout !== 'string') return null;
  const out = [];
  for (const line of r.stdout.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = line.trim().match(/^0:([0-9]+);$/);
    if (!m) return null;
    out.push(BigInt(m[1]));
  }
  let all = 0n;
  for (const c of out) { if (c === 0n || (all & c) !== 0n) return null; all |= c; }
  return out.length && all === (1n << BigInt(cpus)) - 1n ? out : null;
}
/** The SPREAD mask of N CPUs over `cores` (from coreMasks): the lowest thread of each core first (cores in order), then each core's next thread, and so on. null = no cap (same rule as cpuMask). */
function spreadMask(raw, cores) {
  if (!Array.isArray(cores) || !cores.length) return null;
  let all = 0n; for (const c of cores) { if (typeof c !== 'bigint' || c === 0n || (all & c) !== 0n) return null; all |= c; }
  const total = cores.reduce((n, c) => n + c.toString(2).replace(/0/g, '').length, 0);
  const lowest = cpuMask(raw, total);
  if (lowest === null) return null;
  const n = lowest.toString(2).length;
  const rest = cores.map((c) => c);
  let mask = 0n, taken = 0;
  while (taken < n) {
    for (let i = 0; i < rest.length && taken < n; i++) {
      if (rest[i] === 0n) continue;
      const low = rest[i] & -rest[i];
      mask |= low; rest[i] ^= low; taken++;
    }
  }
  return mask;
}
/** The affinity mask (BigInt) of the N lowest logical CPUs, or null for "no cap": N must be a whole number from 1 to cpus-1, and cpus at most 64 (one processor group). */
function cpuMask(raw, cpus = require('os').cpus().length) {
  if (raw === undefined || raw === null || raw === '') return null;
  if (typeof raw === 'string' && !/^[0-9]+$/.test(raw.trim())) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || !Number.isInteger(cpus) || cpus > 64 || n >= cpus) return null;
  return (1n << BigInt(n)) - 1n;
}
/** Apply CONSONANCE_HEAVY_CPUS to process `pid` (default: this one). Returns { applied, cpus?, mask?, reason? }; never throws, never exits: a cap that cannot be set is said and the run goes on uncapped. */
function applyCap({ env = process.env, heavy, cores, pid = process.pid, platform = process.platform, cpus = require('os').cpus().length, run = spawnSync, log = (s) => process.stderr.write(s + '\n') } = {}) {
  const raw = env.CONSONANCE_HEAVY_CPUS !== undefined && String(env.CONSONANCE_HEAVY_CPUS).trim() !== '' ? env.CONSONANCE_HEAVY_CPUS : (heavy || profile({ env }).values).cpus;
  if (raw === undefined || raw === null || String(raw).trim() === '') return { applied: false, reason: 'unset' };
  const prof = heavy || profile({ env }).values;
  const want = env.CONSONANCE_HEAVY_SHAPE !== undefined && PROFILE_FIELDS.shape.parse(env.CONSONANCE_HEAVY_SHAPE) ? env.CONSONANCE_HEAVY_SHAPE.trim() : (prof.shape || 'spread');
  let shape = 'lowest', mask = cpuMask(String(raw).trim(), cpus);
  if (mask !== null && want === 'spread' && platform === 'win32') {
    const sp = spreadMask(String(raw).trim(), cores === undefined ? coreMasks({ run, platform, cpus }) : cores);
    if (sp !== null) { mask = sp; shape = 'spread'; } else log('heavy-run: the cores could not be read from the OS; using the lowest N logical CPUs');
  }
  if (mask === null) { log(`heavy-run: CONSONANCE_HEAVY_CPUS=${raw} is not a whole number from 1 to ${cpus - 1} (this machine has ${cpus} logical CPUs, or more than 64); NOT applied, running uncapped`); return { applied: false, reason: 'unusable' }; }
  if (platform !== 'win32') { log('heavy-run: CONSONANCE_HEAVY_CPUS is the Windows affinity cap; NOT applied on this platform'); return { applied: false, reason: 'platform' }; }
  if (!Number.isInteger(pid) || pid <= 0) return { applied: false, reason: 'pid' };
  let r; try {
    r = run('powershell', ['-NoProfile', '-NonInteractive', '-Command',
      `$p = Get-Process -Id ${pid} -ErrorAction Stop; $p.ProcessorAffinity = [IntPtr][Int64]${mask}; $p.Refresh(); $p.ProcessorAffinity.ToInt64()`],
    { encoding: 'utf8', timeout: 20000, windowsHide: true });
  } catch (_) { r = null; }
  const ok = Boolean(r) && r.status === 0 && !r.error;
  const got = ok ? String(r.stdout || '').trim() : '';
  if (got !== String(mask)) { log(`heavy-run: CONSONANCE_HEAVY_CPUS=${raw}: the affinity was NOT applied (wanted ${mask}, read back ${got || 'nothing'}); running uncapped`); return { applied: false, reason: 'readback' }; }
  log(`heavy-run: capped to ${raw} of ${cpus} logical CPUs, ${shape} (affinity ${mask}); every child inherits it`);
  return { applied: true, cpus: Number(raw), mask: String(mask), shape };
}

function pidAlive(pid, kill = process.kill.bind(process)) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
/** The SECOND witness (D283): true = the pid is gone, false = a process with that pid is listed, null = cannot tell. On Windows it asks `tasklist /FI "PID eq n"`, which
 *  is the OS's own process list and does not depend on what kill(0) is allowed to open; elsewhere kill(0) is the whole truth, so there is nothing to add (true). */
function pidGone(pid, run = spawnSync, platform = process.platform) {
  if (platform !== 'win32') return true;
  let r; try { r = run('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8', timeout: 8000, windowsHide: true }); } catch (_) { return null; }
  if (!r || r.error || r.status !== 0 || typeof r.stdout !== 'string') return null;
  const listed = r.stdout.split(/\r?\n/).some((line) => { const c = line.match(/"[^"]*"/g); return !!c && c.length >= 2 && Number(c[1].slice(1, -1)) === pid; });
  return !listed;
}
// PID REUSE (L124, L's 88278a1). A live pid is not a live HOLDER: on 2026-09-27 a stale lock's pid 27836 had been handed by Windows to another program's crash
// handler five seconds after the holder exited, and kill(0) read it as alive. So a lock records who took it — `image` (this executable's base name) and
// `holder_start` (this process's start) — and a live pid whose process has a DIFFERENT image, or started more than START_TOLERANCE_MS away from the recorded
// start, is a different process: the lock is stale (reason 'pid_reused'). D283's second witness is not asked here: the pid IS running, and the identity is
// the witness that it is not the holder.
//   * RECORDING needs no spawn: the start is Date.now() - process.uptime(), the image path.parse(process.execPath).name.
//   * ASKING about another pid is `Get-Process … StartTime` (whats-live.js's query), Windows only. Elsewhere, or if the query fails, the identity is UNKNOWN
//     (null) and the lock is treated as held. Failing to look is never a reason to take a live lock.
//   * An OLD lock (no `image`, no `holder_start`) is never asked about and behaves exactly as before.
//   * The tolerance absorbs the gap between the OS's creation time and node's own start; a pid reused by the SAME image within that window is not caught.
const START_TOLERANCE_MS = 10 * 1000;
const IDENTITY_RECHECK_MS = 60 * 1000;   // a waiter asks the OS about the same holder at most this often, not every poll
function selfIdentity() {
  return { image: path.parse(process.execPath).name, holder_start: new Date(Date.now() - process.uptime() * 1000).toISOString() };
}
/** { image, start } of the process at `pid`, or null when it cannot be told. The pid comes from a lock FILE and is interpolated into PowerShell, so a
 *  non-integer never reaches the shell. */
function processIdentity(pid, run = spawnSync, platform = process.platform) {
  if (!Number.isInteger(pid) || pid <= 0 || platform !== 'win32') return null;
  let r; try {
    r = run('powershell', ['-NoProfile', '-NonInteractive', '-Command',
      `$p = Get-Process -Id ${pid} -ErrorAction SilentlyContinue; if ($p) { $s = ''; try { $s = $p.StartTime.ToUniversalTime().ToString('o') } catch {}; $p.ProcessName + '|' + $s }`],
    { encoding: 'utf8', timeout: 20000, windowsHide: true });
  } catch (_) { return null; }
  if (!r || r.error || r.status !== 0 || typeof r.stdout !== 'string') return null;
  const out = r.stdout.trim(), i = out.lastIndexOf('|');
  if (i <= 0) return null;
  const start = Date.parse(out.slice(i + 1));
  return { image: out.slice(0, i), start: Number.isFinite(start) ? start : null };
}
// D745 (O), THE WORK A HOLDER STARTED (closes D729's OPEN above). --run records in its own lock the pid it starts (`child`) and when it began
// (`child_started`). When the holder reads gone (dead, or its pid reused), the lock is still HELD while that child, or a process whose parent id
// is the child's and which was created after the work began, is running: that is a grandchild the job let leave (cmd /c, powershell, bash).
// FAILS CLOSED: a record that is not a pid and a time, or a process list that cannot be read, holds the lock; the waiter's 30-minute give-up
// names it. A lock with no `child` (hold() from node, a lock from before D745) is judged as before. NOT SEEN: a great-grandchild whose own
// parent (the grandchild) has exited too; off Windows, anything but the child itself; work started in the instant between the spawn and the
// record. A pid Windows has reused for a stranger after the work began reads as the work: the safe side, a wait.
const WORK_SLACK_MS = 2000;   // the OS's creation stamp and node's clock, read a moment apart
/** The processes still running of the work lock `h` records: [{ pid, name }] ([] = none, or none recorded), or null when it cannot be told. */
function startedWork(h, run = spawnSync, platform = process.platform) {
  if (!h || !Object.prototype.hasOwnProperty.call(h, 'child')) return [];
  const pid = h.child, since = Date.parse(h.child_started);
  if (!Number.isInteger(pid) || pid <= 0 || !Number.isFinite(since)) return null;   // the pid is interpolated into PowerShell: only an integer reaches it
  if (platform !== 'win32') return pidAlive(pid) ? [{ pid, name: null }] : [];
  let r; try {
    r = run('powershell', ['-NoProfile', '-NonInteractive', '-Command',
      `Get-CimInstance Win32_Process -Filter "ProcessId=${pid} OR ParentProcessId=${pid}" -ErrorAction Stop | ForEach-Object { '{0}|{1}|{2}|{3}' -f $_.ProcessId, $_.ParentProcessId, $_.Name, $(if ($_.CreationDate) { $_.CreationDate.ToUniversalTime().ToString('o') } else { '' }) }`],
    { encoding: 'utf8', timeout: 20000, windowsHide: true });
  } catch (_) { return null; }
  if (!r || r.error || r.status !== 0 || typeof r.stdout !== 'string') return null;
  const out = [];
  for (const line of r.stdout.split(/\r?\n/)) {
    const [p, , name, created] = line.trim().split('|');
    if (!p) continue;
    const t = Date.parse(created);
    if (Number.isFinite(t) && t < since - WORK_SLACK_MS) continue;   // created before the work began: a stranger carrying a reused pid as its parent id
    out.push({ pid: Number(p), name: name || null });
  }
  return out;
}
const workText = (w) => (w === null ? 'whether the work it started still runs cannot be read' : `the work it started runs on: ${w.slice(0, 4).map((p) => `pid ${p.pid}${p.name ? ` (${p.name})` : ''}`).join(', ')}`);
/** D745: after the holder is judged gone, its lock is held while the work it started runs, or when that cannot be told. */
const workHolds = (w) => w === null || w.length > 0;
/** D745: --run writes the pid it started into its own lock (atomically, only while the lock is still its own). False when it could not. */
function recordStarted(lock, pid, started, sleep = sleepSync) {
  if (!lock || lock.reentrant || !Number.isInteger(pid)) return false;
  const tmp = `${lock.file}.child-${process.pid}`;
  for (let i = 0; i < 3; i++) {
    const cur = readLock(lock.file);
    if (!cur || cur.unreadable || cur.token !== lock.holder.token) return false;
    try { fs.writeFileSync(tmp, JSON.stringify({ ...cur, child: pid, child_started: started })); fs.renameSync(tmp, lock.file); return true; } catch (_) { try { fs.unlinkSync(tmp); } catch (__) { /* not written */ } sleep(50); }   // a reader holding the file open: try again
  }
  return false;
}
const hasIdentity = (h) => Boolean(h && (h.image || h.holder_start));
/** Is the process `id` (from processIdentity) the one that took lock `h`? Unknown (null) counts as the same. */
function sameHolder(h, id) {
  if (!id) return true;
  if (h.image && id.image && String(h.image).toLowerCase() !== String(id.image).toLowerCase()) return false;
  const recorded = Date.parse(h.holder_start);
  if (Number.isFinite(recorded) && Number.isFinite(id.start) && Math.abs(id.start - recorded) > START_TOLERANCE_MS) return false;
  return true;
}
const ageOf = (h, t) => { const s = Date.parse(h && h.started); return Number.isFinite(s) ? t - s : null; };
function seatName(env) { const p = String(env.CONSONANCE_PANE || '').trim(); return p ? p.slice(0, 8) : 'terminal'; }
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function readLock(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return e.code === 'ENOENT' ? null : { unreadable: e.message }; }
}
const describe = (h) => `${h.seat || '?'} pid ${h.pid} (${h.cmd || '?'}, since ${h.started || '?'})`;
const mins = (ms) => `${Math.round(ms / 60000)}m`;

const slotFile = (dir, k) => path.join(dir, k === 1 ? LOCK_NAME : `heavy-run.${k}.lock`);
/** The slot count: the `slots` option, else CONSONANCE_HEAVY_SLOTS, else DEFAULT_SLOTS. Anything that is not a whole number from 1 to MAX_SLOTS is the default (a typo must not switch the lock off). */
function slotCount(raw) {
  if (raw === undefined || raw === null || raw === '') return DEFAULT_SLOTS;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= MAX_SLOTS ? n : DEFAULT_SLOTS;
}
/** D286: the tree a run belongs to — `git rev-parse --show-toplevel` of the cwd, lower-cased on Windows (git prints C:/ and the OS may say c:\). A cwd that is not in a git tree (or where git cannot
 *  run) is NON_GIT_TREE: ONE shared bucket, so non-git runs serialise with each other (unknown is the safe side) and still run beside a run in a real tree. */
function resolveTree(cwd = process.cwd(), run = spawnSync, platform = process.platform) {
  let r; try { r = run('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8', timeout: 8000, windowsHide: true }); } catch (_) { return NON_GIT_TREE; }
  const top = r && !r.error && r.status === 0 && typeof r.stdout === 'string' ? r.stdout.trim() : '';
  if (!top) return NON_GIT_TREE;
  const p = path.resolve(top);
  return platform === 'win32' ? p.toLowerCase() : p;
}

// ── D923: THE LINE (see the header). A runner that waits has a file of its own, heavy-run.wait-<token>.lock (a name the file from before the line never looks at, and the
// manifest's heavy-run.*.lock covers), and touches it at every look; one not touched for LINE_STALE_MS, or whose pid is gone, stands in nobody's way. ──
const LINE_RE = /^heavy-run\.wait-[0-9a-f-]+\.lock$/;
const LINE_STALE_MS = 60 * 1000;
const PATIENCE_MS = 15 * 60 * 1000;      // a run that must be alone lets others pass this long; then those who came after it stand behind it
const SHORT_MS = 90 * 1000;              // a --short run is ended after this
const SHORT_SLOT = MAX_SLOTS;            // its lane: a slot file the older runners read too, above every usual slot count
const NO_CHECKOUT = '(no checkout)';
const treeKey = (p) => (process.platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p));
/** The checkout a path lies in, as resolveTree names it, or null. */
function checkoutOf(p) { for (let d = path.resolve(p); ; d = path.dirname(d)) { if (fs.existsSync(path.join(d, '.git'))) return treeKey(d); if (d === path.dirname(d)) return null; } }
const ONLY_STARTS = /[\\/]consonance[\\/](tools[\\/]heavy-run|benches[\\/]bench)\.js$/i;   // these start a run; they are not what it works on
/** What a run says itself: [{ tree, reads }]. 'none' is no checkout at all. A place that is no checkout is refused, never guessed. */
function saidWorks({ on = [], reads = [] }) {
  const out = []; for (const [list, r] of [[on, false], [reads, true]]) for (const p of list) { if (p === 'none') continue; const tree = checkoutOf(p); if (!tree) throw Object.assign(new Error(`heavy-run: ${p} is in no checkout, so it says nothing of where this run works. Name a checkout, or none.`), { code: 'HEAVY_RUN_USAGE' }); out.push({ tree, reads: r }); }
  return out;
}
/** What a run works on when it did not say: the folder it was started in, if that is a checkout, and every checkout among the paths it was given. Neither: the one shared bucket. */
function worksOf({ on = [], tree }) {
  const named = new Set(on.filter((p) => !ONLY_STARTS.test(p)).map(checkoutOf).filter(Boolean)); if (tree !== NON_GIT_TREE) named.add(tree);
  return (named.size ? [...named] : [tree]).map((t) => ({ tree: t, reads: false }));
}
/** The same of another's lock. null: it does not say, and stands in everybody's way. One from before the line is judged by its tree AND the paths it was given. */
function claimsOf(h) {
  if (Array.isArray(h.works)) return h.works; if (!h.tree) return null;
  const all = worksOf({ on: Array.isArray(h.on) ? h.on : [], tree: h.tree }); return all.some((w) => w.tree === h.tree) ? all : [...all, { tree: h.tree, reads: false }];
}
const clash = (a, b) => a === null || b === null || a.some((x) => b.some((y) => x.tree === y.tree && !(x.reads && y.reads)));
/** THE RULE OF THE LINE, nothing but reckoning. me { works, exclusive, short }; live [{ k, h }]; ahead: those before me in line, in order; free: the usual slots that are free, lane: whether
 *  the short lane is. -> { go: slot } or { live: [...], ahead: [...], why: 'tree' | 'full' | 'line' } */
function turn({ me, live, ahead, free, lane, n, t, patienceMs }) {
  const hits = (a, b) => n === 1 || clash(a, b), at = live.map((x) => ({ x, works: claimsOf(x.h) })), wait = (why, l, a = []) => ({ live: l, ahead: a, why });
  if (me.exclusive) return live.length ? wait('full', live) : ahead.length ? wait('line', [], ahead) : { go: free[0] || 1 };
  const held = at.filter((q) => hits(me.works, q.works)); if (held.length) return wait('tree', held.map((q) => q.x));
  const before = []; let room = free.length;
  for (const a of ahead) {
    if (a.exclusive) {   // it lets others by while it could not start anyway, and not for ever; a short one may still pass while a long one is at work
      if (live.length && (t - a.at < patienceMs || (me.short && live.some((x) => !x.h.short)))) continue;
      return wait('line', live, [a]);
    }
    if (hits(me.works, a.works)) return wait('line', [], [a]);
    if (!a.short && !at.some((q) => hits(a.works, q.works)) && !before.some((b) => hits(a.works, b.works))) room--;   // it can start now, so one free slot is its
    before.push(a);
  }
  if (me.short && lane) return { go: SHORT_SLOT };
  return room > 0 ? { go: free[0] } : wait('full', live, before);
}
/** Giving up is heard: one line on the board, by the seat's own mount, from a child of its own so that nothing waits on it. */
function tellGivenUp(e, { cmd, dataDir, env = process.env, spawnFn = require('child_process').spawn }) {
  const url = seatMountUrl({ dataDir: dataDir === undefined ? manifestDataDir() : dataDir, env }); if (!url) return false;
  spawnFn(process.execPath, [__filename, '--post-board', url, `heavy-run: GAVE UP: "${cmd}" of seat ${seatName(env)} did NOT run. ${e.message}`], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); return true;
}

/** What a lock says of WHERE its run works, beside its tree: the folder it was started in, and every full path among its arguments. A run started outside
 *  any git tree works on a checkout all the same, and the janitor must know which (janitor.js heldLocks). Paths only, never the arguments themselves. */
function workPlace(argv = process.argv.slice(1), cwd = process.cwd()) {
  const on = new Set();
  for (const a of argv.map(String)) { if (path.isAbsolute(a)) on.add(path.resolve(a)); for (const m of a.matchAll(/(?:^|[^A-Za-z0-9])([A-Za-z]:[\\/][^\s"'<>|*?;,]*)/g)) on.add(path.resolve(m[1])); }
  return { dir: path.resolve(cwd), on: [...on].slice(0, 40) };
}
// ── L202: the idle-holder guard's parts (see IDLE_WINDOW_MS). Each is replaceable in acquire() for the rows, and none can throw into it. ──
/** pid -> { cpu (seconds, the whole tree's kernel + user time), names } for each pid asked, from ONE CIM query of every process. */
function idleSampleTree(pids, run = spawnSync, platform = process.platform) {
  const out = new Map();
  if (platform !== 'win32' || !pids.length) return out;
  const r = run('powershell', ['-NoProfile', '-NonInteractive', '-Command',
    'Get-CimInstance Win32_Process | ForEach-Object { "{0}|{1}|{2}|{3}|{4}" -f $_.ProcessId, $_.ParentProcessId, ([double]$_.KernelModeTime + [double]$_.UserModeTime), $_.Name, $(if ($_.CreationDate) { $_.CreationDate.ToFileTimeUtc() } else { \'\' }) }'],
  { encoding: 'utf8', timeout: 30000, windowsHide: true, maxBuffer: 1 << 26 });
  if (!r || r.error || r.status !== 0) return out;
  const procs = new Map(), kids = new Map();
  for (const line of String(r.stdout || '').split(/\r?\n/)) {
    const [pid, ppid, cpu, name, created] = line.split('|');
    if (!pid) continue;
    procs.set(Number(pid), { cpu: Number(cpu) / 1e7, name, created: created ? Number(created) : null });
    if (!kids.has(Number(ppid))) kids.set(Number(ppid), []);
    kids.get(Number(ppid)).push(Number(pid));
  }
  // A process is a child only when it was created AT OR AFTER its parent (L202, the chair's ruling from O's accident at 18:13Z on 11-13:
  // a parent id is a number Windows reuses, so a stranger whose real parent died can carry a later holder's pid as its parent id; it
  // was created before that holder). An unknown creation time on either side counts, as before: leaving out a real child is what
  // names a busy holder idle. Not closed: a clock step backwards between a parent's and a child's creation leaves the real child out
  // (seen at boot on D: Secure System is stamped before its parent System).
  const childOf = (p, k) => { const a = procs.get(p).created, b = procs.get(k).created; return a === null || b === null || b >= a; };
  for (const root of pids) {
    if (!procs.has(root)) continue;
    const tree = [root];
    for (let i = 0; i < tree.length; i++) for (const k of kids.get(tree[i]) || []) if (k !== tree[i] && !tree.includes(k) && childOf(tree[i], k)) tree.push(k);
    out.set(root, { cpu: tree.reduce((s, p) => s + procs.get(p).cpu, 0), names: [...new Set(tree.map((p) => procs.get(p).name))] });
  }
  return out;
}
/** The WAITING seat's own MCP mount (the app writes <data>/mcp.consonance.<letter>.json at each start), or null: then the log only. */
function seatMountUrl({ dataDir, env = process.env }) {
  try {
    const pane = String(env.CONSONANCE_PANE || '').trim();
    if (!pane || !dataDir) return null;
    const letter = JSON.parse(fs.readFileSync(path.join(dataDir, 'letters.json'), 'utf8'))[pane];
    if (!letter || !/^[A-Za-z0-9]+$/.test(letter)) return null;
    const url = JSON.parse(fs.readFileSync(path.join(dataDir, `mcp.consonance.${letter}.json`), 'utf8')).mcpServers.consonance.url;
    return /^http:\/\/127\.0\.0\.1:\d+\/mcp\/[A-Za-z0-9]+$/.test(url) ? url : null;   // loopback, the seat's own route, nothing else
  } catch (_) { return null; }
}
/** post_board through that mount: the MCP handshake, then the one call. Each request gives up after 10 s. */
async function postBoardVia(url, text) {
  const head = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
  const send = async (body, extra = {}) => {
    const r = await fetch(url, { method: 'POST', headers: { ...head, ...extra }, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) });
    await r.text();
    return r;
  };
  const r1 = await send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'heavy-run', version: '1' } } });
  const sid = r1.headers.get('mcp-session-id');
  const extra = sid ? { 'mcp-session-id': sid } : {};
  await send({ jsonrpc: '2.0', method: 'notifications/initialized' }, extra);
  await send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'post_board', arguments: { text } } }, extra);
}
/** Name an idle holder: one log line here, and a board line posted by a detached child (so the wait never blocks on the network). */
function reportIdle(h, info, { log, dataDir, env = process.env, spawnFn = require('child_process').spawn }) {
  const text = `heavy-run: IDLE HOLDER — ${describe(h)}: its whole process tree (${(info.names || []).join(', ') || '?'}) used ${info.cpu.toFixed(2)} s of CPU in the last ${Math.round(info.minutes)} min. An idle shell that Git Bash started with its \`cmd /c\` rewritten into a drive argument looks like this. Reported only: nothing is stopped or released (L202).`;
  log(text);
  const url = seatMountUrl({ dataDir, env });
  if (url) spawnFn(process.execPath, [__filename, '--post-board', url, text], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}

function acquire({
  cmd, dataDir, env = process.env, slots, tree, onClaim, beforeClaim, beforeTake, onStale,
  maxWaitMs = Number(process.env.CONSONANCE_HEAVY_WAIT_MS) || MAX_WAIT_MS, pollMs = POLL_MS,
  alive = pidAlive, confirmGone = pidGone, identify = processIdentity, workLeft = startedWork, log = (s) => process.stderr.write(s + '\n'), now = () => Date.now(), sleep = sleepSync,
  writes, diskFree = freeBytes, diskTotal = janitorTotal, heavy, exclusive = false, holdMaxMs = HOLD_MAX_MS, holdOnly = false, pauseMs, timing = false,
  idleSample = idleSampleTree, idleReport, idleWindowMs = IDLE_WINDOW_MS, idleCpuS = IDLE_CPU_S,
  on, reads, first = false, short = false, patienceMs = PATIENCE_MS,
} = {}) {
  let dir = dataDir === undefined ? manifestDataDir() : dataDir;
  if (dataDir === undefined && !dir) { dir = appDefaultDataDir(); fs.mkdirSync(dir, { recursive: true }); }
  if (!dir) throw Object.assign(new Error('heavy-run: no data dir (CONSONANCE_DATA unset and ~/.consonance.json has no data_dir) — refusing to run without the lock'), { code: 'HEAVY_RUN_NO_DATA' });
  const n = slotCount(slots !== undefined ? slots : (heavy || profile({ env: process.env }).values).slots);

  // A nested run carries the token of the lock it runs under, in whichever slot that lock is.
  if (env[TOKEN_ENV]) {
    for (let k = 1; k <= MAX_SLOTS; k++) {
      const file = slotFile(dir, k), current = readLock(file);
      if (current && current.token === env[TOKEN_ENV]) return { file, slot: k, reentrant: true, holder: current, release() {} };
    }
  }

  checkDisk({ paths: writes || writePaths(env), free: diskFree, total: diskTotal, log });   // D287: refuses (throws) under the floor; a nested run returned above
  if (first) {   // D923: a build or a landing for him goes before all; the lander's word only
    let letter = null; try { letter = JSON.parse(fs.readFileSync(path.join(dir, 'letters.json'), 'utf8'))[String(env.CONSONANCE_PANE || '').trim()]; } catch (_) { /* no letters: nobody is the lander */ }
    if (letter !== 'R') throw Object.assign(new Error("heavy-run: --first is the lander's (R's) word: a build or a landing. Not running; start it without --first."), { code: 'HEAVY_RUN_USAGE' });
  }
  const place = workPlace(), isSaid = on !== undefined || reads !== undefined;
  const works = tree !== undefined ? [{ tree, reads: false }] : isSaid ? saidWorks({ on, reads }) : worksOf({ on: place.on, tree: resolveTree() });
  // For the runners from before the line, which read `tree` alone: one checkout is that; none is a name nobody has; several, no tree at all, which they take as standing in everybody's way
  const myTree = works.length === 1 ? works[0].tree : works.length ? undefined : NO_CHECKOUT;
  place.on = [...new Set([...place.on, ...works.map((w) => w.tree).filter((t) => path.isAbsolute(t))])];   // the janitor reads these
  const token = crypto.randomUUID();
  const t0 = now();
  let said = -Infinity;
  // L202: per holder (by token), its tree's CPU samples while we wait on it; a holder is named at most once per waiter.
  let idleAt = -Infinity;
  const idleSeen = new Map(), idleNamed = new Set();
  const nameIdle = idleReport || ((h, info) => reportIdle(h, info, { log, dataDir: dir, env }));
  const watchIdle = (holders) => {
    try {
      if (now() - idleAt < IDLE_CHECK_MS) return;
      idleAt = now();
      const cpu = idleSample(holders.map((h) => h.pid));
      for (const h of holders) {
        const s = cpu && cpu.get(h.pid), key = h.token || String(h.pid);
        if (!s || idleNamed.has(key)) continue;
        // A live tree's CPU only grows. A fall means a child that used CPU has exited and taken its time out of the sum (A's sweep
        // and C's stomp run named idle at -47.67 s and -504.44 s on D, 11-13): nothing before the fall measures this tree, so the
        // window starts afresh here. A shrinking tree is not measurable, never idle.
        const prev = idleSeen.get(key) || [];
        const kept = prev.length && s.cpu < prev[prev.length - 1].cpu ? [] : prev;
        const samples = kept.concat([{ t: now(), cpu: s.cpu }]);
        // keep the newest sample at least a window old (the baseline) and everything after it
        let b = 0;
        for (let i = 0; i < samples.length; i++) if (now() - samples[i].t >= idleWindowMs) b = i;
        idleSeen.set(key, samples.slice(b));
        const base = samples[b];
        if (now() - base.t >= idleWindowMs && s.cpu - base.cpu < idleCpuS) {
          idleNamed.add(key);
          nameIdle(h, { cpu: s.cpu - base.cpu, minutes: (now() - base.t) / 60000, names: s.names });
        }
      }
    } catch (_) { /* the guard only reports: a fault in it leaves the wait exactly as it was */ }
  };
  let tookOver = null;
  const disagreed = new Set();   // tokens whose liveness disagreement has been said once
  const probes = new Map();      // L124: token -> { at, id }, the last identity asked of the OS for that holder
  const leftWork = new Map(), workSaid = new Set();   // D745: token -> { at, w }, the last look at a gone holder's started work; tokens said once
  const self = selfIdentity();
  // Does a lock held by `h` forbid me to run? Always with ONE slot; else when we work on one checkout and one of us writes there, or it does not say (unknown is the safe side).
  const blocks = (h) => n === 1 || clash(works, claimsOf(h));

  // D283's judgement of one lock file, unchanged: true = the lock was STALE and has been taken out of the way (the slot is free now), false = it is live.
  function takeIfStale(file, k, h) {
    let stale = false, reason = null, nowRunning = null;
    if (h.unreadable) {
      let age = 0;
      try { age = now() - fs.statSync(file).mtimeMs; } catch (_) { return true; }
      stale = age > UNREADABLE_GRACE_MS;
      reason = 'unreadable';
    } else {
      stale = !alive(h.pid);
      reason = 'dead';
      if (!stale && hasIdentity(h)) {   // L124: alive, but is it still the holder? (see PID REUSE)
        const p = probes.get(h.token);
        if (!p || now() - p.at >= IDENTITY_RECHECK_MS) probes.set(h.token, { at: now(), id: identify(h.pid) });
        const id = probes.get(h.token).id;
        if (!sameHolder(h, id)) { stale = true; reason = 'pid_reused'; nowRunning = id; }
      } else if (stale) {   // D283: a young lock needs a second witness (see the header)
        const age = ageOf(h, now());
        if (age === null || age < YOUNG_MS) {
          const second = confirmGone(h.pid);
          if (second !== true) {
            stale = false;
            if (!disagreed.has(h.token)) {
              disagreed.add(h.token);
              log(`heavy-run: ${describe(h)} reads not-running to process.kill(pid, 0) but ${second === false ? 'RUNNING to tasklist' : 'tasklist could not confirm it'}; the lock is ${age === null ? 'of unknown age' : mins(age) + ' old'}, younger than ${mins(YOUNG_MS)}, so it is NOT taken over: waiting`);
            }
          }
        }
      }
      if (stale && Object.prototype.hasOwnProperty.call(h, 'child')) {   // D745: the holder is gone; is the work it started? (see THE WORK A HOLDER STARTED)
        const p = leftWork.get(h.token);
        if (!p || now() - p.at >= IDENTITY_RECHECK_MS) leftWork.set(h.token, { at: now(), w: workLeft(h) });
        const w = leftWork.get(h.token).w;
        if (workHolds(w)) {
          stale = false;
          if (!workSaid.has(h.token)) { workSaid.add(h.token); log(`heavy-run: ${describe(h)} is not running, but ${workText(w)}; the lock is NOT taken over: waiting`); }
        }
      }
    }
    if (!stale) return false;
    const aside = `${file}.stale-${process.pid}-${now()}`;
    if (beforeTake) beforeTake({ slot: k, file });   // a seam for the tests: the instant between judging a lock stale and moving it aside (D289 F1)
    try { fs.renameSync(file, aside); } catch (e) { if (e.code === 'ENOENT') return true; throw e; }
    const moved = readLock(aside);
    // D289 F1: an UNREADABLE moved lock is another runner's claim caught between its 'wx' open and its write, unless it is OLD. The rule every unreadable lock gets decides
    // (UNREADABLE_GRACE_MS, by mtime, which the rename keeps): the old unreadable file the first read saw is still taken, and a fresh claim that replaced it is put back.
    const movedAge = () => { try { return now() - fs.statSync(aside).mtimeMs; } catch (_) { return 0; } };   // the aside vanished under us: unknown is the safe side (try to put back, judge at the next poll)
    if (moved && (moved.unreadable ? movedAge() <= UNREADABLE_GRACE_MS : moved.token !== h.token)) {
      // A race: between our read and our rename another runner took the lock. Put ITS lock back; linkSync fails
      // rather than overwrite, so a lock created meanwhile is never clobbered either. D289: put back whether or not kill(0) reads it alive, and judged
      // at the next poll by the rules every lock gets: judging it here by kill(0) alone threw a young lock away without D283's second witness.
      try { fs.linkSync(aside, file); } catch (_) { /* a newer lock is already there */ }
      try { fs.unlinkSync(aside); } catch (_) {}
      return false;
    }
    try { fs.unlinkSync(aside); } catch (_) {}
    if (onStale && k !== 'hold' && !h.unreadable) onStale(h);
    const age = h.started ? now() - Date.parse(h.started) : null;
    tookOver = { holder: { pid: h.pid ?? null, seat: h.seat ?? null, cmd: h.cmd ?? null, started: h.started ?? null }, age_ms: Number.isFinite(age) ? age : null, reason };
    const ageTxt = `it was ${Number.isFinite(age) ? mins(age) : 'an unknown age'} old (slot ${k})`;
    if (reason === 'pid_reused') {
      const at = Number.isFinite(nowRunning.start) ? new Date(nowRunning.start).toISOString() : null;
      tookOver.now_running = { image: nowRunning.image ?? null, start: at };
      log(`heavy-run: took over a stale lock — ${describe(h)}: pid ${h.pid} is now ${nowRunning.image || '?'}, started ${at || '?'} — the pid was reused (the lock recorded ${h.image || '?'}, started ${h.holder_start || '?'}); ${ageTxt}`);
    } else {
      log(`heavy-run: took over a stale lock — ${h.unreadable ? `an unreadable lock (${h.unreadable})` : describe(h)} is not running; ${ageTxt}`);
    }
    return true;
  }

  // D663: the exclusive hold (see the header). foreignHold() reads <data>/heavy-run.hold: null = none that binds me (absent, mine, my parent's, or stale and now taken
  // over); { h, ignored } = another run's hold, ignored when past holdMaxMs (said once per hold).
  const holdFile = path.join(dir, HOLD_NAME);
  const ignoredHolds = new Set();
  let myHold = false, saidHold = false, holdTookOver = null, myHoldRec = null;
  function foreignHold() {
    for (let i = 0; i < 3; i++) {
      const h = readLock(holdFile);
      if (h === null) return null;
      if (h.token && (h.token === token || h.token === env[TOKEN_ENV])) return null;   // mine, or the holder's child
      const before = tookOver;
      if (takeIfStale(holdFile, 'hold', h)) { holdTookOver = tookOver; tookOver = before; continue; }   // a stale hold, taken over by the lock's own rules and logged
      const hAge = ageOf(h, now());
      if (hAge !== null && hAge > holdLimitMs(h, holdMaxMs)) {
        if (!ignoredHolds.has(h.token)) {
          ignoredHolds.add(h.token);
          log(`heavy-run: IGNORING the exclusive hold by ${describe(h)}: it is ${mins(hAge)} old, past the ${mins(holdLimitMs(h, holdMaxMs))} maximum, so it no longer parks the room. If its run is over, remove ${holdFile}`);
        }
        return { h, ignored: true };
      }
      return { h, ignored: false };
    }
    return null;
  }
  const dropMyHold = () => { if (!myHold) return; const cur = readLock(holdFile); if (cur && cur.token === token) { try { fs.unlinkSync(holdFile); } catch (_) {} } myHold = false; };
  // My place in the line, and those before me: the lander's first, then by when they came.
  const mine = { pid: process.pid, seat: seatName(env), cmd, at: t0, started: new Date(t0).toISOString(), token, works, exclusive, short, first }, lineFile = path.join(dir, `heavy-run.wait-${token}.lock`);
  const before = (a, b) => (a.first === true) !== (b.first === true) ? a.first === true : a.at !== b.at ? a.at < b.at : a.token < b.token;
  const leaveLine = () => { try { fs.unlinkSync(lineFile); } catch (_) { /* not in line */ } };
  const beat = () => { const t = now() / 1000; try { fs.utimesSync(lineFile, t, t); } catch (_) { fs.writeFileSync(lineFile, JSON.stringify(mine)); try { fs.utimesSync(lineFile, t, t); } catch (_e) { /* the next look */ } } };
  const aheadOfMe = () => {
    const out = [];
    for (const f of fs.readdirSync(dir)) {
      if (!LINE_RE.test(f)) continue;
      const file = path.join(dir, f), h = readLock(file); if (h === null || h.token === token) continue;
      let quiet; try { quiet = now() - fs.statSync(file).mtimeMs; } catch (_) { continue; }
      if (h.unreadable || !Number.isFinite(h.at)) { if (quiet > LINE_STALE_MS) try { fs.unlinkSync(file); } catch (_) {} continue; }   // being written this instant, or a leftover
      if (!alive(h.pid)) { try { fs.unlinkSync(file); } catch (_) {} continue; }   // it is gone; were it not, it would write its place again at its next look
      if (quiet <= LINE_STALE_MS && before(h, mine)) out.push(h);
    }
    return out.sort((a, b) => (before(a, b) ? -1 : 1));
  };
  const holdWait = (h) => {
    const waited = now() - t0;
    if (waited >= maxWaitMs) { dropMyHold(); throw Object.assign(new Error(`heavy-run: gave up waiting on an exclusive hold after ${mins(waited)} — ${describe(h)} still holds ${holdFile}. Not running inside it: an exclusive hold is a quiet window (a timing session or a landing). Wait for it, or ask that seat.`), { code: 'HEAVY_RUN_TIMEOUT', holder: h, holders: [h] }); }
    if (!saidHold) { saidHold = true; log(`heavy-run: waiting on an exclusive hold by ${describe(h)}`); }
    sleep(pollMs);
  };
  /** Write my hold. False: another's stands. */
  function takeHold() {
    for (;;) {
      const f = foreignHold();
      if (f && f.ignored) {   // past the maximum: moved aside, loudly (said by foreignHold), so this run's hold can be written
        const aside = `${holdFile}.ignored-${process.pid}-${now()}`;
        try { fs.renameSync(holdFile, aside); } catch (_) { continue; }
        const moved = readLock(aside);
        if (moved && moved.token !== f.h.token) { try { fs.linkSync(aside, holdFile); } catch (_) { /* a newer hold is already there */ } }
        try { fs.unlinkSync(aside); } catch (_) {}
        continue;
      }
      if (f) return false;
      let hfd;
      try { hfd = fs.openSync(holdFile, 'wx'); } catch (e) { if (e.code === 'EEXIST') continue; throw e; }
      const hrec = { pid: process.pid, seat: seatName(env), cmd, exclusive: true, tree: myTree, works, ...place, started: new Date(now()).toISOString(), token, image: self.image, holder_start: self.holder_start };
      if (holdTookOver) hrec.took_over = holdTookOver;
      if (pauseMs) { hrec.pause = true; hrec.max_ms = pauseMs; }   // D675: a pause, honoured for max_ms instead of HOLD_MAX_MS (holdLimitMs)
      try { fs.writeSync(hfd, JSON.stringify(hrec)); } finally { fs.closeSync(hfd); }
      myHold = true;
      myHoldRec = hrec;
      return true;
    }
  }
  // D675: a pause holds the hold and NO slot: runs already in a slot finish, every new one waits on the hold. It stands in no line: it is there to stop what comes.
  if (holdOnly) {
    while (!takeHold()) { const f = foreignHold(); if (f && !f.ignored) holdWait(f.h); }
    return { file: holdFile, slot: 0, reentrant: false, holder: myHoldRec, release() { dropMyHold(); } };
  }

  try {
  for (;;) {
    beat();
    const fh = foreignHold();   // D663: a hold binds every runner but its holder and the holder's children
    if (fh && !fh.ignored) { holdWait(fh.h); continue; }
    // Look at every slot — the ones above n too: a runner told to use fewer slots still honours a holder in another.
    const live = [], free = [];
    for (let k = 1; k <= MAX_SLOTS; k++) {
      const file = slotFile(dir, k), h = readLock(file);
      if (h === null) { if (k <= n) free.push(k); continue; }
      if (takeIfStale(file, k, h)) { if (k <= n) free.push(k); continue; }
      live.push({ k, file, h });
    }
    const lane = n > 1 && n < SHORT_SLOT && !live.some((x) => x.k === SHORT_SLOT);
    const my = turn({ me: mine, live, ahead: aheadOfMe(), free, lane, n, t: now(), patienceMs });
    if (my.go) {
      if (exclusive) {
        // D923: the hold goes up only now that nothing runs. Whoever claims after it sees it and goes back; whoever claimed before it is seen here, and then the hold comes down again.
        if (!takeHold()) continue;
        const other = () => { for (let j = 1; j <= MAX_SLOTS; j++) if (readLock(slotFile(dir, j)) !== null) return true; return false; };
        for (let i = 0; i < 5 && other(); i++) sleep(Math.min(pollMs, 200));
        if (other()) { dropMyHold(); sleep(Math.floor(Math.random() * pollMs)); continue; }
      }
      const k = my.go, file = slotFile(dir, k);
      const rec = { pid: process.pid, seat: seatName(env), cmd, tree: myTree, works, ...place, started: new Date(now()).toISOString(), token, image: self.image, holder_start: self.holder_start };
      if (tookOver) rec.took_over = tookOver;
      if (short) rec.short = true;
      if (timing === true) rec.timing = true;   // D678 N1: a timing session SAYS it is one (--timing); --status gates on this mark, never on the label
      if (beforeClaim) beforeClaim({ slot: k, file });   // a seam for the tests: the instant between looking and claiming
      let fd;
      try { fd = fs.openSync(file, 'wx'); } catch (e) { if (e.code === 'EEXIST') { dropMyHold(); continue; } throw e; }
      try { fs.writeSync(fd, JSON.stringify(rec)); } finally { fs.closeSync(fd); }
      if (onClaim) onClaim({ slot: k, file });
      // Two runners of one tree can each claim a DIFFERENT free slot in the same instant. Look again: whoever finds another lock that blocks it backs off, so the one that
      // proceeds is the one that saw nobody, and any later claimer sees it (that claimer's look comes after its own write, which comes after the earlier one's look).
      let rival = false;   // one that must be alone has its hold up and has seen every slot empty under it: a claim beside it now is one that is going back
      for (let j = 1; !exclusive && j <= MAX_SLOTS && !rival; j++) {
        if (j === k) continue;
        const o = readLock(slotFile(dir, j));
        if (o && o.token !== token && blocks(o)) rival = true;
      }
      if (!rival && !exclusive) {   // D663: a hold written between my look and my claim: back off, so a racing claim never runs inside it
        const late = foreignHold();
        if (late && !late.ignored) rival = true;
      }
      if (!rival) {
        leaveLine();
        env[TOKEN_ENV] = token;
        let released = false;
        return {
          file, slot: k, reentrant: false, holder: rec,
          release() {
            if (released) return;
            released = true;
            const cur = readLock(file);
            if (cur && cur.token === token) { try { fs.unlinkSync(file); } catch (_) { /* already gone */ } }
            const curHold = myHold ? readLock(holdFile) : null;   // D663: the hold goes only with its own token
            if (curHold && curHold.token === token) { try { fs.unlinkSync(holdFile); } catch (_) { /* already gone */ } }
            if (env[TOKEN_ENV] === token) delete env[TOKEN_ENV];
          },
        };
      }
      const cur = readLock(file);
      if (cur && cur.token === token) { try { fs.unlinkSync(file); } catch (_) {} }
      sleep(Math.floor(Math.random() * pollMs));
      continue;
    }

    // Wait. Name what holds us: the locks in our checkout if there are any, else every holder, or who is before us in the line.
    const named = [...my.live.map((x) => x.h), ...(my.live.length ? [] : my.ahead)], heldBy = my.live, tail = my.live.length && my.ahead.length ? `, ${my.ahead.length} before this run in the line` : '';
    if (!named.length) { sleep(pollMs); continue; }   // a claim came and went between two looks
    const unsaid = my.why === 'tree' && works.some((w) => w.tree === NON_GIT_TREE) ? '. This run does not say which checkout it works on: with --on <checkout> (or --on none) it need not wait for runs elsewhere' : '';
    const waited = now() - t0;
    if (waited >= maxWaitMs) {
      const many = named.length > 1;
      throw Object.assign(new Error(`heavy-run: gave up after ${mins(waited)} — ${many ? `${named.map(describe).join(' and ')} still hold the slots` : `${describe(named[0])} ${heldBy.length ? `still holds ${heldBy[0].file}` : 'is still before this run in the line'}`}. Not running anyway: two heavy runs in one tree make both readings meaningless. Wait for ${many ? 'them' : 'it'}, or ask ${many ? 'those seats' : 'that seat'}.`), { code: 'HEAVY_RUN_TIMEOUT', holder: named[0], holders: named });
    }
    watchIdle(heldBy.map((x) => x.h));
    if (now() - said >= SAY_EVERY_MS) {
      log(`heavy-run: waiting on ${named.map(describe).join(' and ')}${n === 1 && heldBy.length ? ' — one heavy run at a time' : my.why === 'tree' ? ' — it holds this tree' : my.why === 'line' ? ' — before this run in the line' : exclusive ? ' — this run must be alone; it stops nobody while it waits' : ` — all ${n} slots are held`}${tail}${unsaid}`);
      said = now();
    }
    sleep(pollMs);
  }
  } catch (e) { dropMyHold(); leaveLine(); throw e; }   // D663: a holder that gives up (the max wait) leaves no hold behind
}

/** Take the lock for this process (waiting as acquire does) and release it on exit, error and signal. On a timeout or a
 *  refusal the process EXITS here, loudly — the runner never starts. */
function hold(opts = {}) {
  // D678 N1 (pane O): a label is never read for a timing session, so a label that says "timing" without the mark is told so, at once, to the one
  // who wrote it. The note gates nothing: a spurious one costs a line.
  if (opts.timing !== true && /\btiming\b/i.test(String(opts.cmd || ''))) process.stderr.write('heavy-run: note: this label mentions timing, but a label is not read for that: only --timing (hold({ timing: true }) from node) marks a timing session, so this run does not gate another seat\'s --status. A timing session also takes --exclusive (GATES.md). If it is not one, nothing to do; "(not a timing session)" is no longer needed.\n');
  // The log (heavy-run-log.js): one line for each run, written when it ends; a run that was killed is written by the run that finds its lock.
  const env = opts.env || process.env, L = require('./heavy-run-log.js'), dir = opts.dataDir === undefined ? manifestDataDir() || appDefaultDataDir() : opts.dataDir, asked = Date.now(), bug = String(opts.bug || env.BUG || '').trim() || undefined;
  const secs = (ms) => Math.round(ms / 100) / 10;
  const me = env[TOKEN_ENV] ? null : L.whose(env.CONSONANCE_PANE, dir, opts.cmd);
  const line = (more) => dir && me && L.write(dir, { at: new Date(asked).toISOString(), ...me, cmd: opts.cmd, lane: opts.exclusive ? 'alone' : opts.short ? 'short' : 'slot', timing: opts.timing === true || undefined, first: opts.first || undefined, bug, rule: 1, ...more });
  // The size of a piece (heavy-run-log.js, refusal): asked before the wait, and again when the turn comes, for the seat's other runs may have ended since.
  const tooMany = (beside) => { const no = me && dir && L.refusal(me, { bug, short: opts.short, timing: opts.timing === true, dataDir: dir, env, beside }); if (no) { process.stderr.write(no + '\n'); line({ waited: secs(Date.now() - asked), ran: 0, ended: 'refused' }); } return Boolean(no); };
  if (tooMany(0)) process.exit(6);
  const onStale = (x) => { const { given, ...w } = L.whose(x.seat, dir, x.cmd); L.write(dir, { at: x.started, ...w, cmd: x.cmd, lane: x.short ? 'short' : 'slot', timing: x.timing, ended: 'killed' }); };
  let h;
  try { h = acquire({ onStale, ...opts }); } catch (e) {
    line({ waited: secs(Date.now() - asked), ran: 0, ended: e.code === 'HEAVY_RUN_TIMEOUT' ? 'gave up' : 'not started' });
    process.stderr.write(e.message + '\n');
    if (e.code === 'HEAVY_RUN_TIMEOUT') { try { tellGivenUp(e, { cmd: opts.cmd, dataDir: opts.dataDir, env: opts.env }); } catch (_) { /* it is said on stderr, and by the exit */ } }
    process.exit(e.code === 'HEAVY_RUN_TIMEOUT' ? 3 : e.code === 'HEAVY_RUN_DISK' ? 4 : 2);
  }
  if (h.reentrant) return h;
  let beside = 0; for (let k = 1; k <= MAX_SLOTS; k++) { const o = readLock(slotFile(dir, k)); if (o && o.seat === h.holder.seat && o.token !== h.holder.token && !o.short && !o.timing && !o.unreadable && (!me || L.whose(o.seat, dir, o.cmd).piece === me.piece)) beside++; }
  if (tooMany(beside)) { h.release(); process.exit(6); }
  applyCap({ env: opts.env || process.env, heavy: opts.heavy });   // L155: after the lock, so a waiter is never throttled
  const began = Date.now();
  process.on('exit', (code) => { h.release(); line({ waited: secs(began - asked), ran: secs(Date.now() - began), ended: code ? `exit ${code}` : 'ok' }); });
  // On a signal, EXIT, and the 'exit' handler above releases. (A release call here was redundant — process.exit fires
  // 'exit' — and its mutant could not be told apart: L098 H7.) Only when this is the sole listener: a harness with its
  // own signal cleanup exits itself, and its exit releases the same way.
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP']) {
    process.on(sig, () => { if (process.listenerCount(sig) === 1) process.exit(130); });
  }
  return h;
}

/** D675: who holds each slot and the exclusive hold, READ ONLY. It judges each file by the rules --run applies (takeIfStale and foreignHold in acquire():
 *  dead, a young lock's second witness, a reused pid, an unreadable file's grace, a hold past the maximum, the caller's own hold), but moves, writes and
 *  posts nothing, and takes no slot. `free` means a runner would find the slot free or take it over. The rows that pin it to acquire() are "STATUS agrees
 *  with --run" in heavy-run.test.js. */
function status({ dataDir, env = process.env, slots, alive = pidAlive, confirmGone = pidGone, identify = processIdentity, workLeft = startedWork, now = () => Date.now(), holdMaxMs = HOLD_MAX_MS } = {}) {
  const dir = dataDir === undefined ? (manifestDataDir() || appDefaultDataDir()) : dataDir;
  if (!dir) throw Object.assign(new Error('heavy-run: no data dir (CONSONANCE_DATA unset and ~/.consonance.json has no data_dir)'), { code: 'HEAVY_RUN_NO_DATA' });
  const n = slotCount(slots !== undefined ? slots : profile({ env: process.env }).values.slots);
  // One file, judged: 'held' (a live holder), 'free' (absent, or a runner would take it over: stale, with the reason), 'writing' (unreadable and young).
  const judge = (file, h) => {
    const v = judgeHolder(file, h);
    if (v.state === 'free' && (v.stale === 'dead' || v.stale === 'pid_reused') && Object.prototype.hasOwnProperty.call(h, 'child')) {   // D745, as takeIfStale
      const w = workLeft(h);
      if (workHolds(w)) return { state: 'held', note: `the holder is not running, but ${workText(w)}` };
    }
    return v;
  };
  const judgeHolder = (file, h) => {
    if (h === null) return { state: 'free' };
    if (h.unreadable) {
      let age;
      try { age = now() - fs.statSync(file).mtimeMs; } catch (_) { return { state: 'free' }; }
      return age > UNREADABLE_GRACE_MS ? { state: 'free', stale: 'unreadable' } : { state: 'writing' };
    }
    if (!alive(h.pid)) {
      const age = ageOf(h, now());
      if (age !== null && age >= YOUNG_MS) return { state: 'free', stale: 'dead' };
      return confirmGone(h.pid) === true ? { state: 'free', stale: 'dead' } : { state: 'held', note: 'kill(0) reads it dead, the second method does not' };
    }
    if (hasIdentity(h) && !sameHolder(h, identify(h.pid))) return { state: 'free', stale: 'pid_reused' };
    return { state: 'held' };
  };
  const out = { dir, slots: [], hold: null, holdStands: false, timingSlots: [] };
  for (let k = 1; k <= MAX_SLOTS; k++) {
    const file = slotFile(dir, k), h = readLock(file);
    if (h === null && k > n) continue;   // the slots above the count are shown only when a lock sits in one (a runner told to use fewer still honours it)
    const x = { k, holder: h, ...judge(file, h) };
    // A live slot of another run MARKED a timing session (timing: true, written by --timing) gates like a hold. The label is never read for it
    // (D678 N1, pane O): "(read, not timing)" closed this gate on every seat on 11-27, because a phrase rule's negation list is always one behind.
    x.timing = x.state === 'held' && h.timing === true && !(h.token && h.token === env[TOKEN_ENV]);
    if (x.timing) out.timingSlots.push(k);
    out.slots.push(x);
  }
  let names = []; try { names = fs.readdirSync(dir).filter((f) => LINE_RE.test(f)); } catch (_) { /* no data folder yet: nobody waits */ }
  out.line = names.map((f) => readLock(path.join(dir, f))).filter((h) => h && !h.unreadable && Number.isFinite(h.at) && alive(h.pid)).sort((a, b) => (b.first === true) - (a.first === true) || a.at - b.at);
  const hf = path.join(dir, HOLD_NAME), hh = readLock(hf);
  const hj = judge(hf, hh);
  if (hh === null) out.hold = { state: 'none' };
  else if (hh.token && hh.token === env[TOKEN_ENV]) out.hold = { state: 'yours', holder: hh };
  else if (hj.state === 'free') out.hold = { state: 'stale', holder: hh, stale: hj.stale };
  else {
    const age = ageOf(hh, now());
    if (age !== null && age > holdLimitMs(hh, holdMaxMs)) out.hold = { state: 'ignored', holder: hh, age_ms: age, limit_ms: holdLimitMs(hh, holdMaxMs) };
    else { out.hold = { state: 'stands', holder: hh, note: hj.note }; out.holdStands = true; }
  }
  return out;
}

/** The --status report: one line for the hold, one per slot, and a GATE line saying why when the exit is 1. Returns { text, code }: code 1
 *  while an exclusive hold stands or a live slot of another run is marked a timing session (--timing), else 0. */
function statusReport(s) {
  const who = (h) => (h && !h.unreadable ? describe(h) : `an unreadable file (${h && h.unreadable})`);
  const H = s.hold;
  const lines = [`heavy-run status (${s.dir}), read only:`];
  if (H.state === 'none') lines.push('  EXCLUSIVE HOLD: none');
  else if (H.state === 'stands') lines.push(`  EXCLUSIVE HOLD: STANDS — ${who(H.holder)}. Run nothing, light or heavy, until it is gone.${H.holder && H.holder.pause ? ` A pause: it binds until ${pauseEnd(H.holder)}; it ends with node consonance/tools/heavy-run.js --resume.` : ''}${H.note ? ` (${H.note})` : ''}`);
  else if (H.state === 'yours') lines.push(`  EXCLUSIVE HOLD: yours — ${who(H.holder)}; this run is its holder or the holder's child`);
  else if (H.state === 'ignored') lines.push(`  EXCLUSIVE HOLD: IGNORED by runners — ${who(H.holder)} is ${mins(H.age_ms)} old, past the ${mins(H.limit_ms || HOLD_MAX_MS)} maximum`);
  else lines.push(`  EXCLUSIVE HOLD: stale (${H.stale}) — ${who(H.holder)}; the next runner takes it over`);
  for (const x of s.slots) {
    if (x.state === 'held') lines.push(`  slot ${x.k}: held by ${who(x.holder)}${x.holder && x.holder.timing === true ? ' — a timing session (--timing)' : ''}${x.note ? ` (${x.note})` : ''}`);
    else if (x.state === 'writing') lines.push(`  slot ${x.k}: being claimed this instant (unreadable, young)`);
    else lines.push(`  slot ${x.k}: free${x.stale ? ` (a stale lock, ${x.stale}: ${who(x.holder)}; the next runner takes it over)` : ''}`);
  }
  (s.line || []).forEach((h, i) => lines.push(`  in line, ${i + 1}: ${who(h)}${h.first ? ' — goes before all' : ''}${h.exclusive ? ' — must be alone; it stops nobody yet' : ''}${h.short ? ' — short' : ''}`));
  const why = [];
  if (s.holdStands) why.push('an exclusive hold stands');
  for (const k of s.timingSlots || []) why.push(`slot ${k} is marked a timing session (--timing)`);
  if (why.length) lines.push(`  GATE: exit 1 — ${why.join('; ')}. Run nothing, light or heavy.`);
  return { text: lines.join('\n') + '\n', code: why.length ? 1 : 0 };
}

module.exports = { waitMemory, checkoutOf, saidWorks, worksOf, claimsOf, turn, tellGivenUp, PATIENCE_MS, SHORT_MS, SHORT_SLOT, NO_CHECKOUT, workPlace, startedWork, recordStarted, describeHolder: describe, status, statusReport, gamesIn, readProcesses, holdLimitMs, PAUSE_MAX_MS, runCli,IDLE_WINDOW_MS, IDLE_CPU_S, IDLE_CHECK_MS, idleSampleTree, seatMountUrl, postBoardVia, reportIdle, HOLD_NAME, HOLD_MAX_MS, runCli, acquire, hold, cpuMask, spreadMask, coreMasks, applyCap, profile, pidAlive, pidGone, processIdentity, sameHolder, START_TOLERANCE_MS, IDENTITY_RECHECK_MS, slotCount, slotFile, resolveTree, checkDisk, writePaths, freeBytes, LOCK_NAME, TOKEN_ENV, MAX_WAIT_MS, YOUNG_MS, DEFAULT_SLOTS, MAX_SLOTS, NON_GIT_TREE, DISK_WARN_BYTES, DISK_REFUSE_BYTES };

// D663: `node heavy-run.js --run [--exclusive] --cmd "<what>" -- <program> [args...]` runs one program under the lock (and the hold, with --exclusive) and exits
// with its code. For a run that is not node (a Blender bake, a game run over 10 s, a timing session's own binary): GATES.md, "The heavy-run lock".
// D675 (P): A SCRIPT IS STARTED BY heavy-run ITSELF. Three times (11-12 B, 6 min; 11-13 E, 40 min; 11-14 E, 50 min) a hand-made launch line left
// an idle shell holding the lock: Git Bash rewrote `cmd /c` into a drive argument, and on 11-14 a `start` line carried a broken title quote
// (loop/stall_trace_lockbn_cmd_c_mangled_2026-11-12.md). A .cmd or .bat given to --run is started here: cmd.exe from an ARGUMENT LIST,
// `/d /s /c ""<path>" <args>"`, no shell between. An argument or path carrying a cmd metacharacter is REFUSED, never quoted around: a quoting
// rule for cmd is where those lines broke. --priority is set on THIS process before anything starts, so all it starts is created at it;
// a child keeps only below normal and idle of its creator's class (CreateProcessW, dwCreationFlags), so those are the two accepted.
const SCRIPT_RE = /\.(cmd|bat)$/i;
const CMD_META = /[&|<>^%"]/;
// D678 N1 (pane O): `cmd C:/`. Git Bash rewrites a lone `/c` into `C:/` (and /d, /s, /k into D:/, S:/, K:/) before node sees it, so a typed
// `-- cmd /c <file>` arrives as `cmd C:/ <file>`: cmd.exe with no /c, an interactive shell that waits on its input with no CPU and holds the slot
// until someone stops it (B 11-12 6 min, E 11-13 40 min, A 11-27 13 min: loop/stall_trace_lockbn_cmd_c_mangled_2026-11-12.md). A bare drive
// before cmd's first /c or /k is that rewrite, and --run REFUSES it before any slot is waited on. A drive after the switch is the command's
// own argument (cmd /c dir C:/) and passes. Returns the drives found, or null.
const CMD_EXE_RE = /^cmd(\.exe)?$/i, DRIVE_ARG_RE = /^[A-Za-z]:[\\/]?$/, CMD_RUN_SWITCH_RE = /^\/[ck]$/i;
function mangledCmd(prog) {
  if (!prog.length || !CMD_EXE_RE.test(path.win32.basename(prog[0]))) return null;
  const rest = prog.slice(1), sw = rest.findIndex((a) => CMD_RUN_SWITCH_RE.test(a));
  const drives = (sw < 0 ? rest : rest.slice(0, sw)).filter((a) => DRIVE_ARG_RE.test(a));
  return drives.length ? drives : null;
}
const PRIORITIES = { belownormal: 'PRIORITY_BELOW_NORMAL', idle: 'PRIORITY_LOW' };
const RUN_USAGE = 'heavy-run: usage: node heavy-run.js --run [--on <checkout>|none] [--reads <checkout>] [--short] [--bug "<what was seen>"] [--exclusive] [--timing] [--gb <n>] [--priority belownormal|idle] --cmd "<what>" -- <program|script.cmd> [args...]\n'
  + '  --on says which checkout the run works on (again for a second; none: it touches none), --reads one it only reads. Runs in different checkouts do not wait for each other.\n'
  + '  --short: it is over in 90 s, or it is ended. It has a lane of its own. --first: the lander\'s only, a build or a landing.\n'
  + '  --bug names the fault you saw: a piece that is just do it or check it has two runs that end well, and a third only with it.\n'
  + '  --timing marks a timing session: another seat\'s --status exits 1 while it runs. The --cmd label is never read for that.\n'
  + '  A .cmd or .bat is started by heavy-run itself, from an argument list: never compose `start ... cmd /c ...` by hand.\n'
  + '  --gb is the memory the run takes, all its workers together: it starts when that and this machine\'s heavy.free_gb are there.\n'
  + '  --priority is set before anything starts, so all the run starts inherits it.\n'
  + '  From Git Bash, an argument that begins with a slash is rewritten into a path before node sees it: pass a script\'s own switches as words or with a dash.\n';
/** End a run and all it started. */
function endTree(cp) { if (process.platform === 'win32') spawnSync('taskkill', ['/T', '/F', '/PID', String(cp.pid)], { windowsHide: true, stdio: 'ignore', timeout: 15000 }); else cp.kill('SIGKILL'); }
function runCli(argv, { shortMs = SHORT_MS, spawn = require('child_process').spawn, setPriority = (p) => require('os').setPriority(0, p) } = {}) {
  const dd = argv.indexOf('--');
  const flags = dd < 0 ? argv : argv.slice(0, dd), prog = dd < 0 ? [] : argv.slice(dd + 1);
  const ci = flags.indexOf('--cmd');
  const cmd = ci >= 0 ? flags[ci + 1] : undefined;
  if (!prog.length || !cmd) { process.stderr.write(RUN_USAGE); return 2; }
  const all = (f) => flags.flatMap((a, i) => (a === f && i !== ci + 1 ? [flags[i + 1]] : [])), on = all('--on'), reads = all('--reads'), short = flags.includes('--short');
  if ([...on, ...reads, ...all('--bug')].some((v) => !v || v.startsWith('--'))) { process.stderr.write(RUN_USAGE); return 2; }
  const gbAsked = all('--gb')[0], need = gbAsked === undefined ? 0 : Number(gbAsked);
  if (flags.includes('--gb') && !(need > 0 && need <= 1024)) { process.stderr.write('heavy-run: --gb takes the memory the run needs, all its workers together, in GB. Not running.\n'); return 2; }
  if (short && !on.length && !reads.length) { process.stderr.write('heavy-run: --short needs --on <checkout> (or --on none), so that it never waits for a run it has nothing to do with. Not running.\n'); return 2; }
  if (short && (flags.includes('--exclusive') || flags.includes('--timing'))) { process.stderr.write('heavy-run: --short runs beside others; a timing must be alone. Not running.\n'); return 2; }
  const drives = mangledCmd(prog);
  if (drives) {
    process.stderr.write('heavy-run: refused: `' + path.win32.basename(prog[0]) + ' ' + drives.join(' ') + '`. Git Bash rewrote cmd\'s switch (/c, /d, /s or /k) into a drive before node saw it, '
      + 'and cmd.exe without /c is an interactive shell that waits on its input and holds the slot until someone stops it (three times: exo_memory/loop/stall_trace_lockbn_cmd_c_mangled_2026-11-12.md). '
      + 'Type instead: give the script to --run itself, `-- <file.cmd> [args]` (heavy-run starts it with /c, from an argument list); or write `cmd //c ...`; or set MSYS_NO_PATHCONV=1 before the line. Not running.\n');
    return 2;
  }
  const pi = flags.indexOf('--priority');
  const prio = pi >= 0 ? flags[pi + 1] : undefined;
  if (pi >= 0 && !Object.prototype.hasOwnProperty.call(PRIORITIES, prio)) {
    process.stderr.write(`heavy-run: --priority takes belownormal or idle, got "${prio === undefined ? '' : prio}". A child keeps only those two classes of the process that creates it (CreateProcessW, dwCreationFlags), so no other would reach what the run starts. Not running.\n`);
    return 2;
  }
  let program = prog[0], args = prog.slice(1), opts = { stdio: 'inherit', windowsHide: true };
  if (SCRIPT_RE.test(prog[0])) {
    const file = path.resolve(prog[0]);
    if (CMD_META.test(file)) { process.stderr.write(`heavy-run: refused: a cmd metacharacter (& | < > ^ % ") in the script path ${file}. Not running.\n`); return 2; }
    const bad = args.findIndex((a) => CMD_META.test(a));
    if (bad >= 0) { process.stderr.write(`heavy-run: refused: a cmd metacharacter (& | < > ^ % ") in argument ${bad + 1} for ${path.basename(file)}. It is never quoted around; pass it another way. Not running.\n`); return 2; }
    if (!fs.existsSync(file)) { process.stderr.write(`heavy-run: no such script: ${file}. Not running.\n`); return 2; }
    const q = (a) => (a === '' || /[\s()]/.test(a) ? `"${a}"` : a);
    program = process.env.ComSpec || 'cmd.exe';
    args = ['/d', '/s', '/c', `""${file}"${args.length ? ' ' + args.map(q).join(' ') : ''}"`];
    opts = { ...opts, windowsVerbatimArguments: true };
  }
  if (prio !== undefined) {
    try { setPriority(require('os').constants.priority[PRIORITIES[prio]]); }
    catch (e) { process.stderr.write(`heavy-run: --priority ${prio} could not be set (${e.message}). Not running.\n`); return 2; }
  }
  const lock = hold({ cmd, exclusive: flags.includes('--exclusive'), timing: flags.includes('--timing'), first: flags.includes('--first'), short, bug: all('--bug')[0], ...(on.length || reads.length ? { on, reads } : {}) });
  if (!lock.reentrant && !waitMemory({ need, keep: profile({ env: process.env }).values.free_gb || 0, log: (s) => process.stderr.write(s + '\n') })) return 4;
  // D745: started without waiting on it (it was spawnSync), so the pid it starts goes into the lock while it runs (see THE WORK A HOLDER STARTED).
  return new Promise((resolve) => {
    let settled = false, over = null, late = false;
    const end = (code) => { if (!settled) { settled = true; clearTimeout(over); resolve(late ? 5 : code); } };
    const started = new Date().toISOString();
    let cp;
    try { cp = spawn(program, args, opts); } catch (e) { process.stderr.write(`heavy-run: could not start ${prog[0]}: ${e.message}\n`); return end(2); }
    cp.on('error', (e) => { process.stderr.write(`heavy-run: could not start ${prog[0]}: ${e.message}\n`); end(2); });
    cp.on('exit', (code) => end(code === null ? 1 : code));
    if (short && !lock.reentrant) over = setTimeout(() => { late = true; process.stderr.write(`heavy-run: a --short run is over in ${shortMs / 1000} s; this one was not and was ended, with all it started. Start it without --short.\n`); endTree(cp); }, shortMs);
    if (Number.isInteger(cp.pid) && !lock.reentrant && !recordStarted(lock, cp.pid, started)) process.stderr.write(`heavy-run: note: the pid this run started (${cp.pid}) could not be written into its lock; if this holder is stopped alone, work it started is not seen by the lock.\n`);
  });
}

// D675 (P): A PAUSE HELD AS THE EXCLUSIVE HOLD. On 11-14 the chair paused the panes by message at 13:22; one message sat queued across a
// compaction and that pane built and ran a test at 13:27 while he played, after asking the lock. Written as the hold, a pause stops such a
// run there. `--pause --cmd "<why>" [--minutes N]` starts a detached holder that takes the hold by acquire()'s own path (holdOnly: no slot,
// so runs already in a slot finish) and keeps it until --resume or N minutes; `--resume` ends a pause and nothing else.
const pauseEnd = (h) => { const s = Date.parse(h && h.started); return Number.isFinite(s) ? new Date(s + holdLimitMs(h)).toISOString() : '?'; };
const holdPath = () => path.join(manifestDataDir() || appDefaultDataDir(), HOLD_NAME);
function pauseCli(argv, { spawnFn = require('child_process').spawn, wait = 15000 } = {}) {
  const ci = argv.indexOf('--cmd'), cmd = ci >= 0 ? argv[ci + 1] : undefined;
  const mi = argv.indexOf('--minutes'), minutes = mi >= 0 ? Number(argv[mi + 1]) : PAUSE_DEFAULT_MIN;
  if (!cmd || !(Number.isFinite(minutes) && minutes > 0 && minutes * 60000 <= PAUSE_MAX_MS)) {
    process.stderr.write(`heavy-run: usage: node heavy-run.js --pause --cmd "<why>" [--minutes N]   (N above 0 and at most ${PAUSE_MAX_MS / 60000}; default ${PAUSE_DEFAULT_MIN}). Not paused.\n`);
    return 2;
  }
  const env = { ...process.env }; delete env[TOKEN_ENV];   // the holder is never "nested" in the caller's run
  const child = spawnFn(process.execPath, [__filename, '--pause-holder', String(Math.round(minutes * 60000)), cmd], { detached: true, stdio: 'ignore', windowsHide: true, env });
  child.unref();
  const file = holdPath(), t0 = Date.now();
  while (Date.now() - t0 < wait) {
    const h = readLock(file);
    if (h && h.pause && h.pid === child.pid) {
      process.stdout.write(`PAUSED — ${describe(h)}. Every new heavy run waits; runs already in a slot finish. It binds until ${pauseEnd(h)}, or until node consonance/tools/heavy-run.js --resume.\n`);
      return 0;
    }
    if (h && h.pid !== child.pid && Date.now() - t0 > 2000) {
      process.stdout.write(`PAUSE WAITING behind the exclusive hold by ${describe(h)}: its holder, pid ${child.pid}, takes the hold when that one is gone. New runs wait on that hold meanwhile.\n`);
      return 0;
    }
    if (!pidAlive(child.pid)) { process.stderr.write(`heavy-run --pause: its holder, pid ${child.pid}, exited without writing the hold. Not paused.\n`); return 2; }
    sleepSync(100);
  }
  process.stderr.write(`heavy-run --pause: no hold written in ${wait / 1000} s by holder pid ${child.pid}. Check with --status.\n`);
  return 2;
}
function pauseHolder(argv) {
  const ms = Number(argv[0]), cmd = argv[1];
  const h = acquire({ cmd: 'PAUSE: ' + cmd, exclusive: true, holdOnly: true, pauseMs: ms, maxWaitMs: ms, diskFree: () => Infinity, log: () => {} });
  const t0 = Date.now(), token = h.holder.token;
  process.on('exit', () => { h.release(); });
  const tick = setInterval(() => {
    const cur = readLock(h.file);
    if (!cur || cur.token !== token || Date.now() - t0 >= ms) { clearInterval(tick); process.exit(0); }   // resumed, replaced, or its time is up
  }, 1000);
}
function resumeCli({ wait = 10000 } = {}) {
  const file = holdPath(), h = readLock(file);
  if (h === null) { process.stdout.write('heavy-run --resume: no exclusive hold stands; nothing to resume.\n'); return 0; }
  if (h.unreadable) { process.stderr.write(`heavy-run --resume: the hold file cannot be read (${h.unreadable}); left alone.\n`); return 2; }
  if (!h.pause) { process.stderr.write(`heavy-run --resume: the exclusive hold is not a pause (${describe(h)}); it is left alone. A timing session or a landing ends with its own run.\n`); return 2; }
  const again = readLock(file);
  if (!again || again.token !== h.token) { process.stderr.write('heavy-run --resume: the hold changed while it was read; nothing removed. Run --status.\n'); return 2; }
  fs.unlinkSync(file);
  const t0 = Date.now();
  while (pidAlive(h.pid) && Date.now() - t0 < wait) sleepSync(100);
  process.stdout.write(`RESUMED — the pause by ${describe(h)} is removed${pidAlive(h.pid) ? `; its holder pid ${h.pid} is still alive after ${wait / 1000} s and holds nothing` : `; its holder pid ${h.pid} has exited`}.\n`);
  return 0;
}

// D675 (P): ONE COMMAND THAT WAITS FOR HIS GAME. On 11-14 three panes each wrote a wait (dz-world, dz-gym and acs; dz-world alone; the list
// by hand) and none saw Star Citizen. `--wait-game [--max-minutes N]` reads the process list every 30 s and waits while a game of his runs;
// it only reads, and never closes anything. A game of his: StarCitizen and acs whatever their window; dz-world, dz-gym and dz-view only
// with a visible main window (his play has one, the panes' offscreen runs do not); anything under steamapps\common with a visible window;
// and the names in the heavy profile's `games` field. The RSI Launcher and Steam itself match none of these (no game name, not under steamapps/common).
const GAME_NAMES = ['starcitizen', 'acs'];
const WINDOWED_GAMES = ['dz-world', 'dz-gym', 'dz-view'];
const exeName = (n) => String(n || '').trim().toLowerCase().replace(/\.exe$/, '');
/** The games of his among process rows { pid, name, win, path }: [{ pid, name, path }]. */
function gamesIn(rows, extra = []) {
  const named = new Set([...GAME_NAMES, ...extra.map(exeName)]);
  return rows.filter((r) => {
    const n = exeName(r.name);
    if (!n) return false;
    if (named.has(n)) return true;
    if (WINDOWED_GAMES.includes(n)) return Boolean(r.win);
    return Boolean(r.win) && /[\\/]steamapps[\\/]common[\\/]/i.test(String(r.path || ''));
  }).map((r) => ({ pid: r.pid, name: r.name, path: r.path }));
}
/** This machine's processes as rows, or null when they cannot be read (never an empty "clear"). CONSONANCE_PROC_LIST is a test seam: a
 *  file of `pid|name|win|path` lines, as STATE_BLOCK_REPO is the state block's. */
function readProcesses(env = process.env, run = spawnSync) {
  let text;
  if (env.CONSONANCE_PROC_LIST) { try { text = fs.readFileSync(env.CONSONANCE_PROC_LIST, 'utf8'); } catch (_) { return null; } }
  else {
    if (process.platform !== 'win32') return null;
    let r; try {
      r = run('powershell', ['-NoProfile', '-NonInteractive', '-Command', "Get-Process | ForEach-Object { '' + $_.Id + '|' + $_.ProcessName + '|' + [int]($_.MainWindowHandle -ne 0) + '|' + $_.Path }"],
        { encoding: 'utf8', timeout: 25000, windowsHide: true, maxBuffer: 1 << 24 });
    } catch (_) { return null; }
    if (!r || r.error || r.status !== 0 || typeof r.stdout !== 'string') return null;
    text = r.stdout;
  }
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    const p = line.split('|');
    if (p.length < 3 || !p[1].trim()) continue;
    rows.push({ pid: Number(p[0]), name: p[1].trim(), win: p[2].trim() === '1', path: p.slice(3).join('|').trim() });
  }
  return rows.length ? rows : null;   // a machine always has processes: an empty read is a failed read
}
function waitGameCli(argv, { env = process.env, now = () => Date.now(), sleep = sleepSync } = {}) {
  const mi = argv.indexOf('--max-minutes'), maxMin = mi >= 0 ? Number(argv[mi + 1]) : 240;
  if (!(Number.isFinite(maxMin) && maxMin > 0)) { process.stderr.write('heavy-run: usage: node heavy-run.js --wait-game [--max-minutes N]\n'); return 2; }
  const poll = Number(env.CONSONANCE_GAME_POLL_MS) > 0 ? Number(env.CONSONANCE_GAME_POLL_MS) : 30000;
  const extra = profile({ env }).values.games || [];
  const t0 = now(), named = new Set();
  const span = (ms) => (ms < 90000 ? `${Math.round(ms / 1000)} s` : mins(ms));
  for (;;) {
    const rows = readProcesses(env);
    if (!rows) { process.stderr.write('heavy-run --wait-game: the process list could not be read, so it cannot say no game is running. Not clear.\n'); return 2; }
    const games = gamesIn(rows, extra);
    if (!games.length) { process.stdout.write(`heavy-run --wait-game: no game of his running${named.size ? ` (waited ${span(now() - t0)})` : ''}.\n`); return 0; }
    for (const g of games) if (!named.has(g.pid)) { named.add(g.pid); process.stdout.write(`GAME: ${g.name} pid ${g.pid} — waiting; nothing is closed.\n`); }
    if (now() - t0 >= maxMin * 60000) { process.stdout.write(`heavy-run --wait-game: gave up after ${span(now() - t0)}: ${games.map((g) => g.name).join(', ')} still running.\n`); return 3; }
    sleep(poll);
  }
}

if (require.main === module && process.argv[2] === '--run') {
  Promise.resolve(runCli(process.argv.slice(3))).then((code) => { process.exitCode = code; });
}

// D675: `node consonance/tools/heavy-run.js --status` — who holds each slot and the exclusive hold, read only; exits 1 while a hold stands, 2 when it cannot read.
if (require.main === module && process.argv[2] === '--status') {
  try {
    const r = statusReport(status());
    process.stdout.write(r.text);
    process.exitCode = r.code;
  } catch (e) {
    process.stderr.write(`heavy-run --status: ${e.message}\n`);
    process.exitCode = 2;
  }
}

// `node heavy-run.js --drift [--days N]`: the log counted by piece and day.
if (require.main === module && process.argv[2] === '--drift') {
  const L = require('./heavy-run-log.js'), i = process.argv.indexOf('--days'), days = i < 0 ? 1 : Number(process.argv[i + 1]);
  if (!(Number.isInteger(days) && days > 0)) { process.stderr.write('heavy-run: usage: node heavy-run.js --drift [--days N]\n'); process.exitCode = 2; }
  else process.stdout.write(L.drift(L.read(manifestDataDir() || appDefaultDataDir()), { days }));
}

// D675: the pause, its holder, the resume, and the game wait (see above).
if (require.main === module && process.argv[2] === '--pause') process.exitCode = pauseCli(process.argv.slice(3));
if (require.main === module && process.argv[2] === '--pause-holder') pauseHolder(process.argv.slice(3));
if (require.main === module && process.argv[2] === '--resume') process.exitCode = resumeCli();
if (require.main === module && process.argv[2] === '--wait-game') process.exitCode = waitGameCli(process.argv.slice(3));

// L202: the detached child reportIdle starts, so a waiter never waits on the network. It says nothing and fails quietly.
if (require.main === module && process.argv[2] === '--post-board') {
  postBoardVia(process.argv[3], process.argv[4]).catch(() => {});
}

if (require.main === module && process.argv[2] === '--profile') {
  const { values } = profile();
  const key = process.argv[3];
  if (key === undefined) process.stdout.write(JSON.stringify(values) + '\n');
  else if (key in values) process.stdout.write(String(values[key]) + '\n');
}
