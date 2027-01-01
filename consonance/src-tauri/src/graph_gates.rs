// L370 piece 3 (pane E): THE EDGE GATES, a fixed compiled list.
//
// `hand_on` (O, piece 2, graph.rs) runs an edge's gates by NAME through `run_gate`, and a name is all a graph can say: C's amendment
// (a), "a gate is a NAME from a fixed list compiled or checked in, never a free command string". The list is `graph_register::GATES`
// (registration refuses any other name), and `run_gate` answers every name outside it "no such gate", ok false.
//
//   digest   the node's hand-back is a repo-relative file that exists, and git hashes it (`git hash-object --no-filters`, the digest
//            gate's command); the out line carries the git-blob.
//   map      for each BASE: line in the hand-back whose commit is the graph's base: mcp.rs `map_one`, the map gate's own rule (source
//            files created or deleted under the gated folders with no MAP.md in the diff is red), except that a node whose allow
//            holds no MAP.md beside them may carry the lines in its hand-back for Harmonia instead (D739, `map_by_hand_back`).
//   lap      the graph's lap is open in <data>/lap.jsonl (a precondition: a filed or unknown lap is red).
//   private  no path the edge carries points into the private folder (the hand-back path, the next node's packet and hand-back), and the
//            hand-back's own text names none (mcp.rs `points_into_private`, the ring's refusal rule).
//   (scope and tests are both red when that checkout has an uncommitted change to a tracked file, naming the files: see clean_tree.
//   map, scope and tests are red when it holds a file that was never added to git, naming it: see never_added.)
//   scope    for each such BASE: `git diff --name-only BASE..HEAD` in that checkout, every path inside the node's `allow` globs, or its
//            own hand-back, the hand-back's _evidence folder, or its seat's map line file (exo_memory/map/<pane>.md).
//   tests    the node's `tests` (repo-relative *.test.js files, checked again here) run as `node --test` in every BASE checkout, through
//            `heavy-run.js --run --priority belownormal`; ok when each exits 0. A checkout must hold every test, unless a BASE at
//            another commit (another repository) holds it. A run that never got its turn on a busy machine is asked for again,
//            `BUSY_TRIES` times. When no test run began, for that or any other reason, the out starts with `NOT_RUN` and says why: not
//            green, and not a failed test. A test in the checkout's commit and not on its disk (a sparse checkout) is such a reason,
//            with the command that brings it; one in neither is a plain red.
//   verdict  D734 (D733 piece 5, the gate gap): the hand-back's one machine line, `VERDICT: GREEN | HOLD | RED`, upper case at the
//            line's start with nothing after the word. Ok only on GREEN. Fails closed: HOLD, RED, no line, two lines, or a near miss
//            (a line that reads as a verdict line in any case or markdown dress, `**VERDICT:** HOLD`, `verdict: green`, indented) is
//            red, so a held hand-back cannot pass behind a GREEN line. Only an edge that lists it reads the line; no other gate does.
//            A quoted line of code (`Verdict::Hold => …`) is not a verdict line (code_path). The same gate reads the brief line,
//            `BRIEF: held` or `BRIEF: wrong: <what, and the path>`, which a green hand-back must carry (brief_problem).
//
// EVERY GATE READS THE FILE THAT WAS HANDED ON (handback_file): an absolute path where the pane wrote it, never a file of the same
// name in the room's checkout; a repo-relative path is the room's own file.
//
// THE CHECKOUT COMES FROM THE HAND-BACK, THE COMMIT FROM THE GRAPH. A pane works in its own worktree, which only the pane can name, and
// a hand-back that changed a repository already carries `BASE: <checkout> <sha>` (COMMITTEE.md). EVERY BASE line must name the same
// commit as one of the graph's `base` shas (both resolved in that checkout), or map, scope and tests are red, naming the line: one
// line at any other commit is red even beside one that matches (D727), so a pane cannot pick a base that hides its diff, nor name a
// checkout that goes unchecked. They FAIL CLOSED with no BASE line too: the graph's author chose those gates for the edge, and a node
// that changed nothing is given an edge without them.
//
// D751 (C), A FORM RED: a red the pane can fix in its own hand-back, or with one `git add` and a commit, without touching its work. Its out starts with `FORM`, so
// its reader knows the work itself stands. Every red goes back to the pane now (graph.rs `red_return`), form or not. Form: no VERDICT: line, a
// near-miss verdict line, or several (unless any of them says HOLD or RED: that is the pane's own hold, the red route); no BRIEF:
// line, or one in neither form, beside a verdict that does not hold; no BASE: line, or an unparsable one; hand_on given a path
// other than the node's hand-back; the MAP.md section for Harmonia missing or short of a file; a file never added to git. Everything else stays a plain red:
// a HOLD or RED verdict, a BASE at another commit, scope, tests, private, lap, a dirty tree, a MAP.md row the
// node must commit itself.
//
// THE SEAM WITH graph.rs: O's `GateCtx` (graph, edge, node, hand-back) is not on main when this lands, so `run_gate` takes the same facts
// as plain fields (`GateInput`). At the merge O's stub body becomes a call to `run_gate` with those fields (written in the
// hand-back, handback/p-l370-gates-E_2026-12-14.md, as the adapter from GateCtx to GateInput).
use std::path::{Path, PathBuf};

use crate::mcp::GitOut;

/// What a gate is given: the facts of `hand_on`'s context, as plain fields.
#[derive(Debug, Clone, Default)]
pub struct GateInput {
    pub lap: String,
    /// The graph's `base`: (repo path, sha).
    pub base: Vec<(String, String)>,
    pub node_id: String,
    pub pane: String,
    /// The node's declared hand-back (repo-relative).
    pub node_handback: String,
    pub allow: Vec<String>,
    pub tests: Vec<String>,
    /// The path the pane passed to hand_on.
    pub handback: String,
    /// The paths the delivery carries onward (the next node's packet and hand-back).
    pub onward: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GateOut {
    pub ok: bool,
    pub name: String,
    pub out: String,
}

/// Everything outside the process the gates read or run, so a test can ask what a gate would do without a checkout, and one test
/// runs the real thing.
pub trait Env {
    fn root(&self) -> Option<PathBuf>;
    fn git(&mut self, checkout: &str, args: &[&str]) -> Result<GitOut, String>;
    fn lap_ledger(&mut self) -> Option<String>;
    fn read(&mut self, path: &Path) -> Option<String>;
    fn is_file(&mut self, path: &Path) -> bool;
    /// `node --test <files>` in `checkout` through heavy-run; (exit code, output).
    fn node_tests(&mut self, checkout: &str, files: &[String], label: &str) -> Result<(i32, String), String>;
}

pub struct RealEnv;

/// How many times the tests gate asks for a turn on a busy machine before it says the tests were not run.
const BUSY_TRIES: usize = 3;

const TESTS_LIMIT: std::time::Duration = std::time::Duration::from_secs(45 * 60);

impl Env for RealEnv {
    fn root(&self) -> Option<PathBuf> {
        crate::repo_root()
    }
    fn git(&mut self, checkout: &str, args: &[&str]) -> Result<GitOut, String> {
        crate::mcp::run_git_for_seal(Path::new(checkout), args)
    }
    fn lap_ledger(&mut self) -> Option<String> {
        std::fs::read_to_string(crate::data_dir().join("lap.jsonl")).ok()
    }
    fn read(&mut self, path: &Path) -> Option<String> {
        std::fs::read_to_string(path).ok()
    }
    fn is_file(&mut self, path: &Path) -> bool {
        path.is_file()
    }
    fn node_tests(&mut self, checkout: &str, files: &[String], label: &str) -> Result<(i32, String), String> {
        let root = crate::repo_root().ok_or("no checkout resolves on this machine, so heavy-run.js cannot be found")?;
        let heavy = root.join("consonance").join("tools").join("heavy-run.js");
        let heavy = heavy.to_string_lossy().into_owned();
        let mut args: Vec<&str> = vec![&heavy, "--run", "--priority", "belownormal", "--cmd", label, "--", "node", "--test", "--test-reporter=tap"];
        args.extend(files.iter().map(|f| f.as_str()));
        run_heard("node", &args, Path::new(checkout), TESTS_LIMIT)
    }
}

/// Did a test run begin? Then the output holds lines of `node --test --test-reporter=tap`: its first, a test's result, or its count.
fn began(out: &str) -> bool {
    out.lines().any(|l| ["TAP version", "ok ", "not ok ", "# tests ", "# pass ", "# fail "].iter().any(|w| l.starts_with(w)))
}

/// `mcp::run_bounded`, with what the program said on stderr after its output when no test run began: the reason stands only there.
fn run_heard(program: &str, args: &[&str], cwd: &Path, limit: std::time::Duration) -> Result<(i32, String), String> {
    use std::io::Read;
    use std::process::{Command, Stdio};
    let mut cmd = Command::new(program);
    cmd.args(args).current_dir(cwd).stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(crate::NO_WINDOW);
    }
    let mut child = cmd.spawn().map_err(|e| format!("{NOT_RUN}{program} could not be started ({e}), so no test ran. This is not a failed test"))?;
    fn drain(pipe: Option<impl Read + Send + 'static>) -> std::thread::JoinHandle<Vec<u8>> {
        std::thread::spawn(move || {
            let mut buf = Vec::new();
            if let Some(mut p) = pipe {
                let _ = p.read_to_end(&mut buf);
            }
            buf
        })
    }
    let (out, err) = (drain(child.stdout.take()), drain(child.stderr.take()));
    let deadline = std::time::Instant::now() + limit;
    let status = loop {
        match child.try_wait() {
            Ok(Some(s)) => break s,
            Ok(None) if std::time::Instant::now() < deadline => std::thread::sleep(std::time::Duration::from_millis(25)),
            Ok(None) => {
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!("{program} {} did not finish within {} s", args.first().copied().unwrap_or(""), limit.as_secs()));
            }
            Err(e) => return Err(format!("{program} could not be waited on ({e})")),
        }
    };
    let text = |t: std::thread::JoinHandle<Vec<u8>>| String::from_utf8_lossy(&t.join().unwrap_or_default()).into_owned();
    let mut said = text(out);
    if !began(&said) {
        said.push('\n');
        said.push_str(&text(err));
    }
    Ok((status.code().unwrap_or(-1), said))
}

/// The fixed list's runner. An unknown name is ok false, "no such gate".
/// The mark at the start of a form red's out (see the header, "A FORM RED").
pub const FORM: &str = "[form] ";

fn form(why: String) -> String {
    format!("{FORM}{why}")
}

/// A red the pane can fix in its own hand-back: the gate was red and its out carries the form mark.
pub fn is_form(ok: bool, out: &str) -> bool {
    !ok && out.starts_with(FORM)
}

pub fn run_gate(name: &str, input: &GateInput) -> GateOut {
    run_gate_with(name, input, &mut RealEnv)
}

pub fn run_gate_with(name: &str, input: &GateInput, env: &mut dyn Env) -> GateOut {
    let r = match name {
        "digest" => digest(input, env),
        "map" => map(input, env),
        "lap" => lap(input, env),
        "private" => private(input, env),
        "scope" => scope(input, env),
        "tests" => tests(input, env),
        "verdict" => verdict(input, env),
        _ => Err(format!("no such gate: {name} (the gates are: {})", crate::graph_register::GATES.join(", "))),
    };
    match r {
        Ok(out) => GateOut { ok: true, name: name.to_string(), out },
        Err(out) => GateOut { ok: false, name: name.to_string(), out },
    }
}

/// The hand-back file a gate reads: THE FILE THAT WAS HANDED ON. An absolute path (a hand-back written in a worktree) is read where
/// it is, or the gate is red: a file of the same name in the room's checkout is never read in its place, whatever it says. The room
/// holds one after a red pass is landed as its record, and it used to be read first, so an older file decided digest, map, scope,
/// tests and private for the new one. A repo-relative path is the room's own file. Returns (where, its text).
fn handback_file(input: &GateInput, env: &mut dyn Env) -> Result<(PathBuf, String), String> {
    if let Some(why) = crate::graph_register::rel_path_problem(&input.node_handback) {
        return Err(format!("the node's hand-back {} {why}", input.node_handback));
    }
    let given = PathBuf::from(&input.handback);
    if given.is_absolute() {
        return match env.is_file(&given).then(|| env.read(&given)).flatten() {
            Some(t) => Ok((given, t)),
            None => Err(format!("the hand-back handed on, {}, is not a readable file (fail closed)", input.handback)),
        };
    }
    let room = env.root().map(|r| r.join(&input.node_handback));
    match room.filter(|p| env.is_file(p)).and_then(|p| env.read(&p).map(|t| (p, t))) {
        Some(found) => Ok(found),
        None => Err(format!("no readable hand-back at {} in the room's checkout", input.node_handback)),
    }
}

/// The mark at the start of a tests gate's out when no test was run.
pub const NOT_RUN: &str = "[not run] ";

/// The tests gate is not green, and no test was run: nothing is known about the work. For graph.rs `finish`, which decides what a
/// node whose only reds are these is told.
pub fn is_not_run(ok: bool, out: &str) -> bool {
    !ok && out.starts_with(NOT_RUN)
}

fn sha_of(o: &GitOut) -> Option<String> {
    let s = o.stdout.trim();
    (o.code == 0 && s.len() == 40 && s.chars().all(|c| c.is_ascii_hexdigit())).then(|| s.to_ascii_lowercase())
}

fn digest(input: &GateInput, env: &mut dyn Env) -> Result<String, String> {
    if !same_file(&input.handback, &input.node_handback) {
        return Err(form(format!("hand_on was given {}, and the node's hand-back is {}", input.handback, input.node_handback)));
    }
    let (path, text) = handback_file(input, env)?;
    let dir = path.parent().map(|p| p.to_string_lossy().into_owned()).unwrap_or_default();
    let o = env.git(&dir, &["hash-object", "--no-filters", &path.to_string_lossy()])?;
    match sha_of(&o) {
        Some(id) => Ok(format!("git-blob {id} — {}, {} bytes", input.node_handback, text.len())),
        None => Err(format!("git could not hash {}", input.node_handback)),
    }
}

/// The same file named two ways (O's `same_path` rule): equal after folding slashes and case, or one ends with "/" + the other.
fn same_file(a: &str, b: &str) -> bool {
    let f = |p: &str| p.trim().replace('\\', "/").trim_start_matches("./").to_ascii_lowercase();
    let (a, b) = (f(a), f(b));
    !a.is_empty() && !b.is_empty() && (a == b || a.ends_with(&format!("/{b}")) || b.ends_with(&format!("/{a}")))
}

/// The hand-back's BASE lines whose commit is one of the graph's base commits: (checkout, the full base sha). Err when there is none,
/// or a line names a commit that is not the graph's.
fn bases(input: &GateInput, env: &mut dyn Env) -> Result<Vec<(String, String)>, String> {
    let (_, text) = handback_file(input, env)?;
    let lines: Vec<(String, String)> = text
        .replace("\r\n", "\n")
        .split('\n')
        .filter_map(crate::mcp::base_line_rest)
        .map(|r| crate::mcp::parse_base_line(r))
        .collect::<Result<_, _>>()
        .map_err(|e| form(format!("a BASE: line in the hand-back is malformed: {e}")))?;
    if lines.is_empty() {
        return Err(form(format!("the hand-back {} names no BASE: line, so there is no checkout to check", input.node_handback)));
    }
    let mut out = Vec::new();
    for (checkout, base) in lines {
        let at = format!("{base}^{{commit}}");
        let full = env
            .git(&checkout, &["rev-parse", "--verify", "--quiet", &at])
            .ok()
            .and_then(|o| sha_of(&o))
            .ok_or_else(|| format!("{base} is not a commit in {checkout}"))?;
        let mut matched = false;
        for (_, g) in &input.base {
            let gat = format!("{g}^{{commit}}");
            if env.git(&checkout, &["rev-parse", "--verify", "--quiet", &gat]).ok().and_then(|o| sha_of(&o)).as_deref() == Some(full.as_str()) {
                matched = true;
                break;
            }
        }
        if !matched {
            return Err(format!("BASE {checkout} {base} is not one of the graph's base commits ({})", input.base.iter().map(|(_, s)| s.as_str()).collect::<Vec<_>>().join(", ")));
        }
        out.push((checkout, full));
    }
    Ok(out)
}

fn map(input: &GateInput, env: &mut dyn Env) -> Result<String, String> {
    let mut lines = Vec::new();
    for (checkout, base) in bases(input, env)? {
        never_added(&checkout, env)?;
        let mut git = |c: &str, a: &[&str]| env.git(c, a);
        match crate::mcp::map_one(&checkout, &base, &mut git) {
            Ok(crate::mcp::MapOne::Clean(l)) | Ok(crate::mcp::MapOne::Updated(l)) => lines.push(l),
            Ok(crate::mcp::MapOne::Stale(l)) => lines.push(map_by_hand_back(input, env, &l)?),
            Err(why) => return Err(format!("the map gate could not run: {checkout} {base}: {why}")),
        }
    }
    Ok(lines.join("; "))
}

// D739 (O): THE MAP LINE GOES WHERE THE NODE MAY WRITE. The packet's rule since D738 (packet_d738 :101, packet_d739 "Every builder")
// is that a node whose allow holds no MAP.md carries its MAP.md line in the hand-back for Harmonia, so one seat owns MAP.md per lap;
// the gate wanted MAP.md in the diff, and L391 names and D738 floor went red on it (loop/cause_d738_stall_2026-12-19.md :15). Now:
// files created or deleted with no MAP.md in the diff are red, as before, when the node may write a MAP.md beside one of them (its
// allow matches `<an ancestor folder>/MAP.md`): it owns the map, so the row goes in its commit. When it may not, the hand-back must
// carry a section whose heading names both MAP.md and Harmonia, and that section must name every file created or deleted (by file
// name). Anything less is red and says which. The diff's file list comes from the map gate's own line; a list it cut short
// ("+N more") is red, since the files it did not name cannot be checked.

/// The files the map gate's stale line names, or None when it cut the list short.
fn stale_files(line: &str) -> Option<Vec<String>> {
    let list = line.split_once("no MAP.md in the diff: ")?.1;
    if list.rsplit(", ").next().is_some_and(|t| t.starts_with('+') && t.ends_with(" more")) {
        return None;
    }
    Some(list.split(", ").filter_map(|s| s.get(2..)).map(str::to_string).filter(|p| !p.is_empty()).collect())
}

/// The node may write a MAP.md in a folder that holds `path` (the file's own folder up to the checkout's root).
fn may_write_map(allow: &[String], path: &str) -> bool {
    let mut dir = path;
    loop {
        dir = match dir.rfind('/') {
            Some(i) => &dir[..i],
            None => "",
        };
        let map = if dir.is_empty() { "MAP.md".to_string() } else { format!("{dir}/MAP.md") };
        if allow.iter().any(|g| glob_match(g, &map)) {
            return true;
        }
        if dir.is_empty() {
            return false;
        }
    }
}

/// The text under every heading of the hand-back that names both MAP.md and Harmonia, to the next heading; None when there is none.
fn map_lines_for_harmonia(text: &str) -> Option<String> {
    let mut out: Option<String> = None;
    let mut inside = false;
    for line in text.lines() {
        let t = line.trim_start();
        if t.starts_with('#') {
            inside = t.contains("MAP.md") && t.to_ascii_lowercase().contains("harmonia");
            if inside {
                out.get_or_insert_with(String::new);
            }
            continue;
        }
        if let (true, Some(o)) = (inside, out.as_mut()) {
            o.push_str(line);
            o.push('\n');
        }
    }
    out.filter(|o| !o.trim().is_empty())
}

fn map_by_hand_back(input: &GateInput, env: &mut dyn Env, line: &str) -> Result<String, String> {
    let Some(files) = stale_files(line) else {
        return Err(format!("{line}]; the list is cut short, so the hand-back's MAP.md lines cannot be checked against every file"));
    };
    if let Some(f) = files.iter().find(|f| may_write_map(&input.allow, f)) {
        return Err(format!("{line}]; node {} may write the MAP.md beside {f} (its allow), so the row goes in that commit", input.node_id));
    }
    let (_, text) = handback_file(input, env)?;
    let how = "under a heading that names MAP.md and Harmonia (`## MAP.md lines for Harmonia`), one line per file, naming it";
    let Some(section) = map_lines_for_harmonia(&text) else {
        return Err(form(format!("{line}]; MAP.md is outside node {}'s allow, so its line(s) go in the hand-back for Harmonia, {how}", input.node_id)));
    };
    let name = |p: &str| p.rsplit('/').next().unwrap_or(p).to_string();
    let missing: Vec<String> = files.iter().filter(|f| !section.contains(&name(f))).cloned().collect();
    if !missing.is_empty() {
        return Err(form(format!("{line}]; the hand-back's MAP.md section for Harmonia names none of: {} ({how})", missing.join(", "))));
    }
    Ok(format!(
        "[map gate: {} file(s) created or deleted; MAP.md is outside node {}'s allow, and the hand-back's MAP.md section for Harmonia names each]",
        files.len(),
        input.node_id
    ))
}

fn lap(input: &GateInput, env: &mut dyn Env) -> Result<String, String> {
    let ledger = env.lap_ledger().ok_or("the lap ledger could not be read, so the lap cannot be shown open")?;
    let rows: Vec<serde_json::Value> = ledger.lines().filter_map(|l| serde_json::from_str(l).ok()).collect();
    match crate::lap_holders::lap_state(&rows, &input.lap) {
        crate::lap_holders::LapState::Open(h) => Ok(format!("lap {} is open (holder {})", input.lap, h.as_deref().unwrap_or("none named"))),
        crate::lap_holders::LapState::Filed => Err(format!("lap {} is filed", input.lap)),
        crate::lap_holders::LapState::Unknown => Err(format!("lap {} has no baton row", input.lap)),
    }
}

fn private(input: &GateInput, env: &mut dyn Env) -> Result<String, String> {
    let named = [&input.handback, &input.node_handback].into_iter().chain(input.onward.iter());
    if named.clone().any(|p| crate::mcp::points_into_private(p)) {
        return Err("a path this edge carries points into the private folder (the path is not echoed)".to_string());
    }
    let (_, text) = handback_file(input, env)?;
    if crate::mcp::points_into_private(&text) {
        return Err(format!("the hand-back {} names a path into the private folder (the path is not echoed)", input.node_handback));
    }
    Ok(format!("{} path(s) and the hand-back's text name nothing in the private folder", named.count()))
}

/// A path glob: `**` is any number of folders (none included), `*` any characters inside one folder name, `?` one character. Case
/// sensitive, as git prints the paths.
pub fn glob_match(pat: &str, path: &str) -> bool {
    fn seg(p: &[u8], s: &[u8]) -> bool {
        match (p.first(), s.first()) {
            (None, None) => true,
            (Some(b'*'), _) => seg(&p[1..], s) || (!s.is_empty() && seg(p, &s[1..])),
            (Some(b'?'), Some(_)) => seg(&p[1..], &s[1..]),
            (Some(a), Some(b)) if a == b => seg(&p[1..], &s[1..]),
            _ => false,
        }
    }
    fn segs(p: &[&str], s: &[&str]) -> bool {
        match p.first() {
            None => s.is_empty(),
            Some(&"**") => (0..=s.len()).any(|k| segs(&p[1..], &s[k..])),
            Some(one) => !s.is_empty() && seg(one.as_bytes(), s[0].as_bytes()) && segs(&p[1..], &s[1..]),
        }
    }
    let p: Vec<&str> = pat.split('/').collect();
    let s: Vec<&str> = path.split('/').collect();
    segs(&p, &s)
}

/// The checkout's working tree must be the commit handed on: no uncommitted change to a tracked file, and no file that was never
/// added (`never_added`). The tests gate runs in that tree while scope reads only the committed diff BASE..HEAD, so a dirty tree
/// could pass tests on work the commit does not carry (the librarian's fix, L370 17:25Z). A status that cannot run is red (fail
/// closed). The files are named, except one in the private folder, which is only counted (the private gate's rule: a private
/// path is never echoed).
fn clean_tree(checkout: &str, env: &mut dyn Env) -> Result<(), String> {
    let o = env.git(checkout, &["-c", "core.quotePath=false", "status", "--porcelain", "--untracked-files=no"])?;
    if o.code != 0 {
        return Err(format!("git status failed in {checkout} (exit {}), so its tree is not known to be clean", o.code));
    }
    let dirty: Vec<&str> = o.stdout.lines().map(str::trim_end).filter(|l| !l.is_empty()).map(|l| l.get(3..).unwrap_or(l)).collect();
    if !dirty.is_empty() {
        return Err(format!("{checkout} has {} uncommitted change(s) to tracked files, so what runs there is not the commit handed on: {}", dirty.len(), listed(dirty)));
    }
    never_added(checkout, env)
}

/// Up to 20 paths by name; one in the private folder is only counted.
fn listed(paths: Vec<&str>) -> String {
    let (private, named): (Vec<&str>, Vec<&str>) = paths.into_iter().partition(|p| crate::mcp::points_into_private(p));
    let mut list = named.iter().take(20).cloned().collect::<Vec<_>>().join(", ");
    if named.len() > 20 {
        list.push_str(", …");
    }
    if !private.is_empty() {
        list.push_str(&format!("{}{} in the private folder (not named)", if list.is_empty() { "" } else { "; " }, private.len()));
    }
    list
}

/// A FILE NEVER ADDED TO GIT IS IN NO COMMIT. Scope and map read the committed diff and the tests gate runs in the tree, so a node
/// that made a new file and never ran `git add` passed all three with that file left behind at the land. The checkout must hold
/// none (`git ls-files --others --exclude-standard`: untracked, and not ignored), or map, scope and tests are red, naming them. A
/// file git ignores does not count; a listing that cannot run is red (fail closed). The listing is of the whole tree (`:/`), as the
/// diff and the status beside it are: a BASE line may name a folder inside the checkout, and git lists only below where it stands.
fn never_added(checkout: &str, env: &mut dyn Env) -> Result<(), String> {
    let o = env.git(checkout, &["-c", "core.quotePath=false", "ls-files", "--others", "--exclude-standard", "--full-name", "--", ":/"])?;
    if o.code != 0 {
        return Err(format!("git ls-files failed in {checkout} (exit {}), so its files are not known to be in the commit handed on", o.code));
    }
    let new: Vec<&str> = o.stdout.lines().map(str::trim_end).filter(|l| !l.is_empty()).collect();
    if new.is_empty() {
        return Ok(());
    }
    Err(form(format!(
        "{checkout} holds {} file(s) never added to git, so the commit handed on does not carry them: {}. Add and commit each that is yours, or remove it; a file git ignores does not count",
        new.len(),
        listed(new)
    )))
}

/// The tests gate's form red, found without running a test: a BASE: line missing or malformed, or a file never added to git. `hand_on`
/// asks it before its reply, for an edge whose only gate that reads the tree is `tests`. Every other fault is the gate's own to say.
pub fn tests_form_red(input: &GateInput) -> Option<GateOut> {
    tests_form_red_with(input, &mut RealEnv)
}

fn tests_form_red_with(input: &GateInput, env: &mut dyn Env) -> Option<GateOut> {
    let why = match bases(input, env) {
        Ok(b) => checkouts(b).iter().find_map(|(c, _)| clean_tree(c, env).err())?,
        Err(why) => why,
    };
    is_form(false, &why).then(|| GateOut { ok: false, name: "tests".to_string(), out: why })
}

/// D739 (O): what a node may write, as globs: its `allow`, its own hand-back, the hand-back's `_evidence` folder and its seat's map
/// line file. The scope gate reads its diff against this list, and registration (graph_register.rs `packet_write_problem`) reads the
/// packet's write paths against the same list, so the two cannot disagree.
pub fn write_set(node_handback: &str, pane: &str, allow: &[String]) -> Vec<String> {
    let stem = node_handback.strip_suffix(".md").unwrap_or(node_handback);
    let mut out = allow.to_vec();
    out.extend([node_handback.to_string(), format!("{stem}_evidence/**"), format!("exo_memory/map/{pane}.md")]);
    out
}

fn scope(input: &GateInput, env: &mut dyn Env) -> Result<String, String> {
    let set = write_set(&input.node_handback, &input.pane, &input.allow);
    let allowed = |p: &str| set.iter().any(|g| glob_match(g, p));
    let mut outside = Vec::new();
    let mut n = 0usize;
    for (checkout, base) in bases(input, env)? {
        clean_tree(&checkout, env)?;
        let o = env.git(&checkout, &["-c", "core.quotePath=false", "diff", "--name-only", "--no-renames", &base, "HEAD"])?;
        if o.code != 0 {
            return Err(format!("git diff {}..HEAD failed in {checkout} (exit {})", &base[..7], o.code));
        }
        for p in o.stdout.lines().map(str::trim).filter(|p| !p.is_empty()) {
            n += 1;
            if !allowed(p) {
                outside.push(p.to_string());
            }
        }
    }
    if outside.is_empty() {
        Ok(format!("{n} changed path(s), all inside node {}'s allow-list", input.node_id))
    } else {
        let k = outside.len();
        let list = outside.iter().take(20).cloned().collect::<Vec<_>>().join(", ");
        Err(format!("{k} of {n} changed path(s) outside node {}'s allow-list: {list}{}", input.node_id, if k > 20 { ", …" } else { "" }))
    }
}

fn tests(input: &GateInput, env: &mut dyn Env) -> Result<String, String> {
    if input.tests.is_empty() {
        return Err(format!("node {} names no tests", input.node_id));
    }
    for t in &input.tests {
        if let Some(why) = crate::graph_register::test_path_problem(t) {
            return Err(format!("the test {t} {why}"));
        }
    }
    let all = checkouts(bases(input, env)?);
    let (mut held, mut sparse): (Vec<(&str, Vec<String>)>, Vec<String>) = Default::default();
    for (checkout, base) in &all {
        clean_tree(checkout, env)?;
        let (has, lacks): (Vec<&String>, Vec<&String>) = input.tests.iter().partition(|t| env.is_file(&Path::new(checkout).join(t)));
        let (committed, lacks): (Vec<&String>, Vec<&String>) = lacks.into_iter().partition(|t| in_commit(checkout, t, env));
        let missing: Vec<&str> = lacks
            .into_iter()
            .filter(|t| !all.iter().any(|(other, at)| at != base && (env.is_file(&Path::new(other).join(t)) || in_commit(other, t, env))))
            .map(|t| t.as_str())
            .collect();
        if !missing.is_empty() {
            return Err(format!("no such test file in {checkout}: {}", missing.join(", ")));
        }
        if !committed.is_empty() {
            let names = committed.iter().map(|t| t.as_str()).collect::<Vec<_>>().join(", ");
            sparse.push(format!("{checkout} is a sparse checkout: its commit holds {names} and its disk does not. To get it: `git -C \"{checkout}\" sparse-checkout disable`"));
        }
        held.push((checkout.as_str(), has.into_iter().cloned().collect()));
    }
    if !sparse.is_empty() {
        return Err(format!("{NOT_RUN}no test ran. {}. This is not a failed test", sparse.join("; ")));
    }
    let label = format!("graph {} {} tests (hand_on)", input.lap, input.node_id);
    let (mut lines, mut not_run) = (Vec::new(), Vec::new());
    for (checkout, files) in held {
        if files.is_empty() {
            lines.push(format!("none of the tests is in {checkout}, so none ran there"));
            continue;
        }
        match run_tests(checkout, &files, &label, env)? {
            Ok((code, out)) => {
                let summary: Vec<&str> = out.lines().filter(|l| l.starts_with("# tests") || l.starts_with("# pass") || l.starts_with("# fail")).collect();
                let fails: Vec<&str> = out.lines().filter(|l| l.starts_with("not ok")).take(10).collect();
                let line = format!("node --test {} in {checkout}: exit {code}; {}{}", files.join(" "), summary.join(", "),
                    if fails.is_empty() { String::new() } else { format!("; {}", fails.join("; ")) });
                if code != 0 {
                    return Err(line);
                }
                lines.push(line);
            }
            Err(why) => not_run.push(format!("{checkout}: {why}")),
        }
    }
    if not_run.is_empty() {
        Ok(lines.join("; "))
    } else {
        Err(format!("{NOT_RUN}no test ran in {}. This is not a failed test", not_run.join("; ")))
    }
}

/// Is `path` a file in the commit `checkout` stands on? Asked only when it is not on the disk of a clean tree, so yes means git was told
/// to leave it off the disk (a sparse checkout). A git that cannot answer is a no, and the gate stays red.
fn in_commit(checkout: &str, path: &str, env: &mut dyn Env) -> bool {
    env.git(checkout, &["ls-tree", "HEAD", "--", path]).is_ok_and(|o| o.code == 0 && o.stdout.split_whitespace().nth(1) == Some("blob"))
}

/// Each checkout once, in the hand-back's order, with its base commit.
fn checkouts(bases: Vec<(String, String)>) -> Vec<(String, String)> {
    let name = |c: &str| c.trim().replace('\\', "/").trim_end_matches('/').to_ascii_lowercase();
    let mut out: Vec<(String, String)> = Vec::new();
    for (c, b) in bases {
        if !out.iter().any(|(o, _)| name(o) == name(&c)) {
            out.push((c, b));
        }
    }
    out
}

/// heavy-run.js `hold`: the exit code of a run that gave up waiting for its turn, so the program was never started.
const HEAVY_RUN_BUSY: i32 = 3;

/// The tests' exit code and output, or why none began: a busy machine, asked `BUSY_TRIES` times, or anything else that ended without a
/// word from the test runner, with its exit code (0 too: a run nobody saw begin is not green) and its last words. The runner's own
/// words mean they did begin, whatever the code.
fn run_tests(checkout: &str, files: &[String], label: &str, env: &mut dyn Env) -> Result<Result<(i32, String), String>, String> {
    for _ in 0..BUSY_TRIES {
        let (code, out) = env.node_tests(checkout, files, label)?;
        if began(&out) {
            return Ok(Ok((code, out)));
        }
        if code != HEAVY_RUN_BUSY {
            let lines: Vec<&str> = out.lines().map(str::trim).filter(|l| !l.is_empty()).collect();
            let words: String = lines[lines.len().saturating_sub(3)..].join(" / ").chars().take(400).collect();
            return Ok(Err(format!("exit {code}, {}", if words.is_empty() { "and it said nothing".to_string() } else { words })));
        }
    }
    Ok(Err(format!("the machine was busy, heavy-run gave up waiting for a turn {BUSY_TRIES} times")))
}

/// The three words the machine line may carry; only the first passes.
pub const VERDICTS: [&str; 3] = ["GREEN", "HOLD", "RED"];

/// A line that reads as a verdict line: past any blanks and markdown marks (`* _ > # - + | \``) and one list number (`1.` or `1)`),
/// the word "verdict" in any case, then any marks or blanks, then a colon. The machine line is one; so is every near miss, which the
/// gate reads as red, never skips.
fn verdict_shaped(line: &str) -> bool {
    let marks = |c: char| c.is_whitespace() || "*_>#-+|`".contains(c);
    let mut t = line.trim_start_matches(marks);
    let digits = t.len() - t.trim_start_matches(|c: char| c.is_ascii_digit()).len();
    if digits > 0 && matches!(t[digits..].chars().next(), Some('.' | ')')) {
        t = t[digits + 1..].trim_start_matches(marks);
    }
    match t.get(..7) {
        Some(head) if head.eq_ignore_ascii_case("verdict") => {
            let rest = t[7..].trim_start_matches(|c: char| c.is_whitespace() || "*_`".contains(c));
            rest.starts_with(':') && !(head != "VERDICT" && code_path(rest))
        }
        _ => false,
    }
}

/// A LINE OF CODE IS NOT A VERDICT LINE. A hand-back that quoted source holding `Verdict::` was read as carrying a second, malformed
/// verdict line. Two shapes are code. A path at the line's start: `Verdict::Hold => …`, two colons with the next name (or `{`, `<`,
/// `*`) hard against them. And a field or binding named verdict whose value holds the verdict type's own path and states no verdict
/// word of its own: `verdict: Verdict::Pass,`, `verdict: r.unwrap_or(Verdict::Hold),`. A verdict word is green, hold or red in any
/// case standing as a word; the name after a `::` is part of a path and is not one. So everything that states a verdict, or names
/// some other path, stays a near miss and is red: `verdict :: hold`, `Verdict::` with nothing after it, `verdict: hold
/// (Verdict::Hold)`, `Verdict: HOLD(scope::allow)`, `Verdict: waiting on scope::allow`, and the machine word itself in upper case
/// (`VERDICT::HOLD`), which no source line spells.
fn code_path(rest: &str) -> bool {
    let opens = |r: &str| r.chars().next().is_some_and(|c| c.is_ascii_alphanumeric() || "_{<*".contains(c));
    let Some(value) = rest.strip_prefix(':') else { return false };
    if let Some(r) = value.strip_prefix(':') {
        return opens(r);
    }
    const OWN: &str = "Verdict::";
    value.match_indices(OWN).any(|(i, _)| opens(&value[i + OWN.len()..])) && !states_a_verdict(value)
}

/// A verdict word (green, hold, red, in any case) standing as a word of its own in `s`, not the name after a `::`.
fn states_a_verdict(s: &str) -> bool {
    let word = |c: char| c.is_ascii_alphanumeric() || c == '_';
    let stated = |from: usize, to: usize| ["green", "hold", "red"].iter().any(|v| s[from..to].eq_ignore_ascii_case(v)) && !s[..from].ends_with("::");
    let mut start = None;
    for (i, c) in s.char_indices() {
        match (word(c), start) {
            (true, None) => start = Some(i),
            (false, Some(from)) => {
                if stated(from, i) {
                    return true;
                }
                start = None;
            }
            _ => {}
        }
    }
    start.is_some_and(|from| stated(from, s.len()))
}

/// The machine line's word: `VERDICT:` at the line's start, blanks, one of `VERDICTS`, then only blanks. None for anything else.
fn verdict_word(line: &str) -> Option<&'static str> {
    let w = line.strip_prefix("VERDICT:")?.trim_matches(|c: char| c == ' ' || c == '\t');
    VERDICTS.iter().copied().find(|v| *v == w)
}

/// The two forms of the brief line, as a refusal prints them.
pub const BRIEF_FORMS: &str = "`BRIEF: held`, or `BRIEF: wrong: <what the packet said, and the path that shows it>`";

/// THE BRIEF LINE: whether the packet held against the files. A builder that opens the files before it takes the packet's word
/// repeats a wrong claim far less often, and this line is where it says what it found. The machine line is `BRIEF:` in upper case at
/// a line's start, and the first one is read: `held`, or `wrong:` with what was wrong named. None when it passes, else what to fix.
/// A line that only resembles it (`Brief: the chair, …`, a bullet, a bolded word) is not read at all, so it is never a near miss.
fn brief_problem(text: &str, hb: &str) -> Option<String> {
    let Some((n, rest)) = text.split('\n').enumerate().find_map(|(i, l)| l.strip_prefix("BRIEF:").map(|r| (i + 1, r.trim()))) else {
        return Some(format!("{hb} carries no BRIEF: line; say on a line of its own whether the packet held against the files: {BRIEF_FORMS}"));
    };
    let after = |word: &str| rest.get(..word.len()).filter(|h| h.eq_ignore_ascii_case(word)).map(|_| &rest[word.len()..]);
    let held = after("held").is_some_and(|r| !r.starts_with(|c: char| c.is_alphanumeric() || c == '_'));
    let wrong = after("wrong:").map(str::trim).is_some_and(|what| !what.is_empty() && !(what.starts_with('<') && what.ends_with('>')));
    if held || wrong {
        return None;
    }
    Some(format!("line {n} of {hb} begins BRIEF: and says neither form; write {BRIEF_FORMS}"))
}

/// The verdict gate reads the hand-back's two machine lines: the verdict, then the brief line. A HOLD or RED verdict is the pane's
/// own hold and takes the red route whatever else the file says. Otherwise a missing or malformed brief line is a form red, named
/// beside a form red on the verdict line so one return fixes both.
fn verdict(input: &GateInput, env: &mut dyn Env) -> Result<String, String> {
    let text = handback_file(input, env)?.1.replace("\r\n", "\n");
    let hb = &input.node_handback;
    let text = text.trim_start_matches('\u{feff}');
    match (verdict_line(text, hb), brief_problem(text, hb)) {
        (Ok(v), None) => Ok(v),
        (Ok(_), Some(b)) => Err(form(b)),
        (Err(v), Some(b)) if v.starts_with(FORM) => Err(format!("{v}; and {b}")),
        (Err(v), _) => Err(v),
    }
}

fn verdict_line(text: &str, hb: &str) -> Result<String, String> {
    let found: Vec<(usize, Option<&str>)> = text
        .split('\n')
        .enumerate()
        .filter(|(_, l)| verdict_shaped(l))
        .map(|(i, l)| (i + 1, verdict_word(l)))
        .collect();
    // D751: a verdict line that says HOLD or RED in any dress is the pane's own hold, never a form red
    let held = text.split('\n').filter(|l| verdict_shaped(l)).any(says_hold);
    let fix = |why: String| if held { why } else { form(why) };
    if let Some((n, _)) = found.iter().find(|(_, w)| w.is_none()) {
        return Err(fix(format!(
            "line {n} of {hb} reads as a verdict line but is not the machine form `VERDICT: GREEN|HOLD|RED` (upper case, at the line's \
             start, no marks, nothing after the word), so the verdict cannot be read (fail closed)"
        )));
    }
    match found.as_slice() {
        [] => Err(form(format!("{hb} carries no VERDICT: line; on an edge gated verdict a missing line is red (fail closed)"))),
        [(n, Some("GREEN"))] => Ok(format!("VERDICT: GREEN at line {n} of {hb}")),
        [(n, Some(w))] => Err(format!("{hb} says VERDICT: {w} at line {n}; only GREEN passes an edge gated verdict")),
        many => Err(fix(format!(
            "{hb} carries {} VERDICT: lines (lines {}); a hand-back carries one, so the verdict is not read (fail closed)",
            many.len(),
            many.iter().map(|(n, _)| n.to_string()).collect::<Vec<_>>().join(", ")
        ))),
    }
}

/// The hand-back's own word that it cannot pass: a verdict line, in any dress, that says HOLD or RED. `hand_on` records a red only then.
pub fn says_cannot(text: &str) -> bool {
    text.lines().filter(|l| verdict_shaped(l)).any(says_hold)
}

/// D751: the line names HOLD or RED as a word, in any case (`**Verdict:** hold`, `VERDICT: GREEN (RED on x)`).
fn says_hold(line: &str) -> bool {
    line.split(|c: char| !c.is_ascii_alphanumeric()).any(|w| w.eq_ignore_ascii_case("HOLD") || w.eq_ignore_ascii_case("RED"))
}

#[cfg(test)]
mod graph_gates_tests {
    use crate::test_scratch::Limited as _;
    use super::*;
    use std::collections::HashMap;

    const B7: &str = "912d7bf";
    const BFULL: &str = "912d7bf23aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    const HEAD: &str = "cccccccccccccccccccccccccccccccccccccccc";
    const BLOB: &str = "ce013625030ba8dba906f756967f9e9ca394464a";
    const HB: &str = "exo_memory/handback/p-x-E_2026-12-14.md";

    #[derive(Default)]
    struct Fake {
        files: HashMap<PathBuf, String>,
        git: HashMap<String, GitOut>,
        ledger: Option<String>,
        tests: Option<(i32, String)>,
        /// Answers of one checkout, first to last, before `tests` is asked.
        tests_at: HashMap<String, Vec<(i32, String)>>,
        ran: Vec<String>,
    }
    fn ok(s: &str) -> GitOut {
        GitOut { code: 0, stdout: s.to_string() }
    }
    impl Env for Fake {
        fn root(&self) -> Option<PathBuf> {
            Some(PathBuf::from("R"))
        }
        fn git(&mut self, checkout: &str, args: &[&str]) -> Result<GitOut, String> {
            let k = format!("{checkout}|{}", args.join(" "));
            self.ran.push(k.clone());
            self.git.get(&k).cloned().ok_or_else(|| format!("no such call: {k}"))
        }
        fn lap_ledger(&mut self) -> Option<String> {
            self.ledger.clone()
        }
        fn read(&mut self, path: &Path) -> Option<String> {
            self.files.get(path).cloned()
        }
        fn is_file(&mut self, path: &Path) -> bool {
            self.files.contains_key(path)
        }
        fn node_tests(&mut self, checkout: &str, files: &[String], label: &str) -> Result<(i32, String), String> {
            self.ran.push(format!("TESTS {checkout} {} [{label}]", files.join(" ")));
            if let Some(r) = self.tests_at.get_mut(checkout).filter(|v| !v.is_empty()).map(|v| v.remove(0)) {
                return Ok(r);
            }
            self.tests.clone().ok_or("no tests result".to_string())
        }
    }

    fn input() -> GateInput {
        GateInput {
            lap: "L370".into(),
            base: vec![("C:/w/lighthouse".into(), B7.into())],
            node_id: "n1".into(),
            pane: "E".into(),
            node_handback: HB.into(),
            allow: vec!["consonance/src-tauri/src/**".into()],
            tests: vec!["consonance/tools/x.test.js".into()],
            handback: HB.into(),
            onward: vec!["exo_memory/loop/packet_b.md".into(), "exo_memory/handback/p-b-P_2026-12-14.md".into()],
        }
    }

    /// A hand-back with one BASE line at the worktree W, whose base resolves to the graph's base.
    fn fake(handback_text: &str) -> Fake {
        let mut f = Fake::default();
        f.files.insert(Path::new("R").join(HB), handback_text.to_string());
        f.files.insert(Path::new("W").join("consonance/tools/x.test.js"), String::new());
        f.git.insert(format!("W|rev-parse --verify --quiet {B7}^{{commit}}"), ok(&format!("{BFULL}\n")));
        f.git.insert(format!("W|rev-parse --verify --quiet {BFULL}^{{commit}}"), ok(&format!("{BFULL}\n")));
        f.git.insert("W|rev-parse --verify --quiet HEAD^{commit}".to_string(), ok(&format!("{HEAD}\n")));
        f.git.insert(STATUS.to_string(), ok(""));
        f.git.insert(UNTRACKED.to_string(), ok(""));
        f.ledger = Some(r#"{"stage":"chain","lap":"L370","chain":"dispatch","holder":"panes","at":10}"#.to_string());
        f
    }
    const STATUS: &str = "W|-c core.quotePath=false status --porcelain --untracked-files=no";
    const WITH_BASE: &str = "# hand-back\nBASE: W 912d7bf\nSOURCES: x\nNEXT: y when z";

    fn diff(f: &mut Fake, paths: &str) {
        f.git.insert(format!("W|-c core.quotePath=false diff --name-only --no-renames {BFULL} HEAD"), ok(paths));
    }

    #[test]
    fn a_name_outside_the_fixed_list_is_no_such_gate_and_every_listed_name_is_a_gate() {
        let r = run_gate_with("node -e 1", &input(), &mut Fake::default());
        assert_eq!((r.ok, r.name.as_str()), (false, "node -e 1"));
        assert!(r.out.starts_with("no such gate: node -e 1"), "{}", r.out);
        for g in crate::graph_register::GATES {
            let r = run_gate_with(g, &input(), &mut Fake::default());
            assert!(!r.out.contains("no such gate"), "{g} is in the list but has no gate");
            assert_eq!(r.name, g);
        }
        assert!(!run_gate_with("", &input(), &mut Fake::default()).ok);
    }

    #[test]
    fn digest_hashes_the_nodes_own_hand_back() {
        let mut f = fake(WITH_BASE);
        let p = Path::new("R").join(HB);
        f.git.insert(format!("{}|hash-object --no-filters {}", p.parent().unwrap().to_string_lossy(), p.to_string_lossy()), ok(&format!("{BLOB}\n")));
        let r = run_gate_with("digest", &input(), &mut f);
        assert!(r.ok && r.out.contains(BLOB), "{r:?} ran {:?}", f.ran);
    }

    #[test]
    fn digest_is_red_for_a_missing_file_a_bad_hash_or_another_files_path() {
        let r = run_gate_with("digest", &input(), &mut Fake::default());
        assert!(!r.ok && r.out.contains("no readable hand-back"), "{r:?}");
        let mut f = fake(WITH_BASE);
        let r = run_gate_with("digest", &input(), &mut f);
        assert!(!r.ok, "a hash git never gave was taken: {r:?}");
        let mut i = input();
        i.handback = "exo_memory/handback/other.md".into();
        let r = run_gate_with("digest", &i, &mut fake(WITH_BASE));
        assert!(!r.ok && r.out.contains("the node's hand-back is"), "{r:?}");
    }

    #[test]
    fn digest_is_red_when_git_exits_non_zero_even_with_a_sha_on_stdout() {
        let mut f = fake(WITH_BASE);
        let p = Path::new("R").join(HB);
        f.git.insert(format!("{}|hash-object --no-filters {}", p.parent().unwrap().to_string_lossy(), p.to_string_lossy()), GitOut { code: 1, stdout: format!("{BLOB}\n") });
        let r = run_gate_with("digest", &input(), &mut f);
        assert!(!r.ok, "{r:?}");
    }

    #[test]
    fn a_hand_back_written_in_a_worktree_is_found_at_the_absolute_path_the_pane_gave() {
        let abs = format!("C:/w/{HB}");
        let mut f = Fake::default();
        f.files.insert(PathBuf::from(&abs), "BASE: W 912d7bf\n".to_string());
        let mut i = input();
        i.handback = abs;
        let r = run_gate_with("private", &i, &mut f);
        assert!(r.ok, "{r:?}");
        i.handback = HB.into();
        assert!(!run_gate_with("private", &i, &mut f).ok, "found with no path to look in");
    }

    #[test]
    fn lap_is_green_only_for_an_open_lap() {
        assert!(run_gate_with("lap", &input(), &mut fake("")).ok);
        let mut f = fake("");
        f.ledger = Some("{\"stage\":\"chain\",\"lap\":\"L370\",\"chain\":\"x\",\"at\":1}\n{\"stage\":\"chain\",\"lap\":\"L370\",\"chain\":\"filed\",\"at\":2}".into());
        let r = run_gate_with("lap", &input(), &mut f);
        assert!(!r.ok && r.out.contains("is filed"), "{r:?}");
        f.ledger = Some(String::new());
        let r = run_gate_with("lap", &input(), &mut f);
        assert!(!r.ok && r.out.contains("no baton row"), "{r:?}");
        f.ledger = None;
        let r = run_gate_with("lap", &input(), &mut f);
        assert!(!r.ok && r.out.contains("could not be read"), "{r:?}");
    }

    #[test]
    fn private_is_red_for_a_carried_path_or_hand_back_text_into_the_private_folder_and_never_echoes_it() {
        assert!(run_gate_with("private", &input(), &mut fake(WITH_BASE)).ok);
        let mut i = input();
        i.onward.push("consonance/private/third_place/x.md".into());
        let r = run_gate_with("private", &i, &mut fake(WITH_BASE));
        assert!(!r.ok && !r.out.contains("third_place/x.md"), "{r:?}");
        let r = run_gate_with("private", &input(), &mut fake("see C:\\Consonance\\private\\notes.md\n"));
        assert!(!r.ok && !r.out.contains("notes.md"), "{r:?}");
        let r = run_gate_with("private", &input(), &mut Fake::default());
        assert!(!r.ok, "a hand-back that cannot be read was passed: {r:?}");
    }

    #[test]
    fn map_scope_and_tests_are_red_without_a_base_line_naming_the_graphs_commit() {
        for g in ["map", "scope", "tests"] {
            let r = run_gate_with(g, &input(), &mut fake("# hand-back\nNEXT: x when y"));
            assert!(!r.ok && r.out.contains("names no BASE: line"), "{g}: {r:?}");
            let mut f = fake("BASE: W abcdef1\n");
            f.git.insert("W|rev-parse --verify --quiet abcdef1^{commit}".into(), ok("abcdef1000000000000000000000000000000000\n"));
            let r = run_gate_with(g, &input(), &mut f);
            assert!(!r.ok && r.out.contains("is not one of the graph's base commits"), "{g}: {r:?}");
            let r = run_gate_with(g, &input(), &mut fake("BASE: W main\n"));
            assert!(!r.ok && r.out.contains("malformed"), "{g}: {r:?}");
            let r = run_gate_with(g, &input(), &mut fake("BASE: W 1234567\n"));
            assert!(!r.ok && r.out.contains("is not a commit in W"), "{g}: {r:?}");
        }
    }

    /// D727 (pane E): every BASE line must name one of the graph's commits. A second line at any other commit makes map, scope and
    /// tests red even beside a line that matches, and the red names that line; without it the same hand-back is green.
    #[test]
    fn one_base_line_at_another_commit_is_red_even_beside_one_at_the_graphs() {
        let green = |f: &mut Fake| {
            diff(f, "consonance/src-tauri/src/graph_gates.rs\n");
            f.tests = Some((0, "# pass 1\n# fail 0\n".into()));
        };
        let mut f = fake(WITH_BASE);
        green(&mut f);
        for g in ["scope", "tests"] {
            let r = run_gate_with(g, &input(), &mut f);
            assert!(r.ok, "the control, the graph's line alone, is green: {g}: {r:?}");
        }
        for g in ["map", "scope", "tests"] {
            let mut f = fake("# hand-back\nBASE: W 912d7bf\nBASE: V abcdef1\nNEXT: y when z");
            green(&mut f);
            f.git.insert("V|rev-parse --verify --quiet abcdef1^{commit}".into(), ok("abcdef1000000000000000000000000000000000\n"));
            f.git.insert(format!("V|rev-parse --verify --quiet {B7}^{{commit}}"), ok(&format!("{BFULL}\n")));
            let r = run_gate_with(g, &input(), &mut f);
            assert!(!r.ok && r.out.contains("BASE V abcdef1 is not one of the graph's base commits"), "{g}: {r:?}");
        }
    }

    #[test]
    fn scope_is_green_inside_the_allow_list_and_the_nodes_own_files() {
        let mut f = fake(WITH_BASE);
        diff(&mut f, &format!("consonance/src-tauri/src/graph_gates.rs\n{HB}\nexo_memory/handback/p-x-E_2026-12-14_evidence/a/b.txt\nexo_memory/map/E.md\n"));
        let r = run_gate_with("scope", &input(), &mut f);
        assert!(r.ok && r.out.starts_with("4 changed path(s)"), "{r:?}");
    }

    #[test]
    fn scope_is_red_for_a_path_outside_and_names_it() {
        let mut f = fake(WITH_BASE);
        diff(&mut f, "consonance/src-tauri/src/graph_gates.rs\nconsonance/tools/lap-row.js\nexo_memory/map/A.md\n");
        let r = run_gate_with("scope", &input(), &mut f);
        assert!(!r.ok && r.out.contains("2 of 3") && r.out.contains("consonance/tools/lap-row.js") && r.out.contains("exo_memory/map/A.md"), "{r:?}");
        let mut f = fake(WITH_BASE);
        f.git.insert(format!("W|-c core.quotePath=false diff --name-only --no-renames {BFULL} HEAD"), GitOut { code: 128, stdout: String::new() });
        assert!(!run_gate_with("scope", &input(), &mut f).ok, "a failed diff passed");
    }

    #[test]
    fn scope_and_tests_are_red_on_a_checkout_with_uncommitted_tracked_changes_and_name_the_files() {
        for g in ["scope", "tests"] {
            let mut f = fake(WITH_BASE);
            diff(&mut f, "consonance/src-tauri/src/graph_gates.rs\n");
            f.tests = Some((0, "# pass 1\n".into()));
            f.git.insert(STATUS.to_string(), ok(" M consonance/tools/x.test.js\nM  consonance/src-tauri/src/graph_gates.rs\n"));
            let r = run_gate_with(g, &input(), &mut f);
            assert!(!r.ok && r.out.contains("uncommitted") && r.out.contains("consonance/tools/x.test.js") && r.out.contains("consonance/src-tauri/src/graph_gates.rs"), "{g}: {r:?}");
            assert!(!f.ran.iter().any(|c| c.starts_with("TESTS")), "{g}: tests ran on a dirty tree");
        }
    }

    #[test]
    fn a_dirty_tree_list_counts_a_private_path_and_never_echoes_it() {
        let mut f = fake(WITH_BASE);
        diff(&mut f, "consonance/src-tauri/src/graph_gates.rs\n");
        f.git.insert(STATUS.to_string(), ok(" M private/third_place/notes.md\n M consonance/tools/x.test.js\n"));
        let r = run_gate_with("scope", &input(), &mut f);
        assert!(!r.ok && r.out.contains("consonance/tools/x.test.js") && r.out.contains("1 in the private folder"), "{r:?}");
        assert!(!r.out.contains("third_place") && !r.out.contains("notes.md"), "a private path was echoed: {r:?}");
    }

    #[test]
    fn scope_and_tests_are_red_when_the_status_check_itself_fails() {
        for g in ["scope", "tests"] {
            let mut f = fake(WITH_BASE);
            diff(&mut f, "consonance/src-tauri/src/graph_gates.rs\n");
            f.tests = Some((0, "# pass 1\n".into()));
            f.git.insert(STATUS.to_string(), GitOut { code: 128, stdout: String::new() });
            let r = run_gate_with(g, &input(), &mut f);
            assert!(!r.ok && r.out.contains("git status"), "{g}: {r:?}");
        }
    }

    #[test]
    fn map_is_red_for_a_source_file_created_with_no_map_change() {
        let mut f = fake(WITH_BASE);
        f.git.insert(format!("W|-c core.quotePath=false diff --no-renames --name-status {BFULL} {HEAD}"), ok("A\tconsonance/src-tauri/src/new.rs\n"));
        let r = run_gate_with("map", &input(), &mut f);
        assert!(!r.ok && r.out.contains("MAP NOT UPDATED"), "{r:?}");
        f.git.insert(format!("W|-c core.quotePath=false diff --no-renames --name-status {BFULL} {HEAD}"), ok("A\tconsonance/src-tauri/src/new.rs\nM\tconsonance/src-tauri/src/MAP.md\n"));
        let r = run_gate_with("map", &input(), &mut f);
        assert!(r.ok, "{r:?}");
    }

    // ── D739 (O): the map line goes where the node may write ───────────────────────────────────────────────────────────────────
    const NAME_STATUS: &str = "W|-c core.quotePath=false diff --no-renames --name-status 912d7bf23aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa cccccccccccccccccccccccccccccccccccccccc";

    fn repo_git(args: &[&str]) -> String {
        let o = std::process::Command::new("git").args(args).current_dir(env!("CARGO_MANIFEST_DIR")).limited().output().unwrap();
        assert!(o.status.success(), "git {args:?}: {}", String::from_utf8_lossy(&o.stderr));
        String::from_utf8(o.stdout).unwrap()
    }

    /// A real node: its graph at `graph_at`, its hand-back at `hb_at` (BASE lines pointed at the fake checkout W), and its real diff
    /// `base..head` as the map gate's name-status.
    fn real_node(lap: &str, graph_at: &str, id: &str, hb_at: &str, base: &str, head: &str) -> (GateInput, Fake) {
        let g = crate::graph_register::parse(&repo_git(&["show", &format!("{graph_at}:exo_memory/loop/graph_{lap}.json")])).unwrap();
        let n = g.nodes.iter().find(|n| n.id == id).unwrap();
        let text = repo_git(&["show", &format!("{hb_at}:{}", n.handback)]);
        let text: String = text.lines().filter(|l| crate::mcp::base_line_rest(l).is_none()).map(|l| format!("{l}\n")).collect();
        let mut f = fake(&format!("BASE: W 912d7bf\n{text}"));
        f.git.insert(NAME_STATUS.to_string(), ok(&repo_git(&["diff", "--no-renames", "--name-status", base, head])));
        let i = GateInput { node_id: n.id.clone(), pane: n.pane.clone(), allow: n.allow.clone(), ..input() };
        (i, f)
    }

    #[test]
    fn d738_floor_its_map_lines_for_harmonia_pass_the_map_gate_since_map_md_was_outside_its_allow() {
        let (i, mut f) = real_node("D738", "90ff3215f", "floor", "f27797cc8", "86dabb251", "f27797cc8");
        let r = run_gate_with("map", &i, &mut f);
        assert!(r.ok && r.out.contains("MAP.md is outside node floor's allow"), "{r:?}");
    }

    #[test]
    fn l391_names_carried_no_map_line_so_the_map_gate_is_red_and_says_where_the_line_goes() {
        let (i, mut f) = real_node("L391", "a8587ead3", "names", "fc31b7c28", "6ac393342", "6bf325cb4");
        let r = run_gate_with("map", &i, &mut f);
        assert!(!r.ok && r.out.contains("MAP NOT UPDATED") && r.out.contains("A consonance/tools/core-names.test.js"), "{r:?}");
        assert!(r.out.contains("MAP.md is outside node names's allow, so its line(s) go in the hand-back for Harmonia"), "{r:?}");
        let hb = Path::new("R").join(HB);
        let with = format!("{}\n## MAP.md line for Harmonia\n- `consonance/tools/core-names.test.js`: the names test.\n", f.files[&hb]);
        f.files.insert(hb, with);
        assert!(run_gate_with("map", &i, &mut f).ok);
    }

    /// A node allowed `allow`, whose diff is `name_status` and whose hand-back carries `section` after its BASE line.
    fn map_case(allow: &[&str], name_status: &str, section: &str) -> GateOut {
        let mut f = fake(&format!("{WITH_BASE}\n{section}"));
        f.git.insert(NAME_STATUS.to_string(), ok(name_status));
        let i = GateInput { allow: allow.iter().map(|s| s.to_string()).collect(), ..input() };
        run_gate_with("map", &i, &mut f)
    }
    const NEW: &str = "A\tconsonance/src-tauri/src/new.rs\nM\tconsonance/src-tauri/src/main.rs\n";
    const FOR_R: &str = "## MAP.md lines for Harmonia\n- `new.rs`: the new piece.\n";

    #[test]
    fn a_node_that_may_write_map_md_puts_the_row_in_its_own_commit() {
        for allow in [&["consonance/src-tauri/src/**"][..], &["consonance/src-tauri/src/new.rs", "consonance/src-tauri/src/MAP.md"], &["consonance/src-tauri/src/new.rs", "MAP.md"]] {
            let r = map_case(allow, NEW, FOR_R);
            assert!(!r.ok && r.out.contains("node n1 may write the MAP.md beside consonance/src-tauri/src/new.rs"), "{allow:?}: {r:?}");
        }
        assert!(map_case(&["consonance/src-tauri/src/new.rs"], NEW, FOR_R).ok, "control");
    }

    #[test]
    fn the_hand_backs_section_must_name_every_file_created_or_deleted() {
        let r = map_case(&["consonance/src-tauri/src/*.rs"], "A\tconsonance/src-tauri/src/new.rs\nD\tconsonance/src-tauri/src/old.rs\n", FOR_R);
        assert!(!r.ok && r.out.contains("names none of: consonance/src-tauri/src/old.rs") && !r.out.contains("none of: consonance/src-tauri/src/new.rs"), "{r:?}");
    }

    #[test]
    fn only_a_heading_that_names_map_md_and_harmonia_carries_the_line() {
        for section in ["## MAP.md\n- `new.rs`\n", "## For Harmonia\n- `new.rs`\n", "- `new.rs` goes in MAP.md for Harmonia\n", "## MAP.md lines for Harmonia\n\n## Next\n- `new.rs`\n"] {
            let r = map_case(&["consonance/src-tauri/src/new.rs"], NEW, section);
            assert!(!r.ok && r.out.contains("go in the hand-back for Harmonia"), "{section:?}: {r:?}");
        }
        assert!(map_case(&["consonance/src-tauri/src/new.rs"], NEW, "### For Harmonia: the MAP.md line (nobody owns MAP.md)\n`new.rs` row\n").ok);
    }

    #[test]
    fn a_file_list_the_map_gate_cut_short_is_red() {
        let many: String = (0..41).map(|k| format!("A\tconsonance/src-tauri/src/n{k}.rs\n")).collect();
        let names: String = (0..41).map(|k| format!("- `n{k}.rs`\n")).collect();
        let r = map_case(&["consonance/src-tauri/src/n*.rs"], &many, &format!("## MAP.md lines for Harmonia\n{names}"));
        assert!(!r.ok && r.out.contains("+1 more") && r.out.contains("cut short"), "{r:?}");
    }

    #[test]
    fn scope_and_registration_read_one_write_set() {
        let set = write_set("exo_memory/handback/p-x-E_2026-12-14.md", "E", &["src/a.rs".to_string()]);
        assert_eq!(set, ["src/a.rs", "exo_memory/handback/p-x-E_2026-12-14.md", "exo_memory/handback/p-x-E_2026-12-14_evidence/**", "exo_memory/map/E.md"]);
    }

    #[test]
    fn map_is_red_when_the_map_check_itself_cannot_run() {
        let r = run_gate_with("map", &input(), &mut fake(WITH_BASE));
        assert!(!r.ok && r.out.contains("the map gate could not run"), "{r:?}");
    }

    #[test]
    fn tests_run_the_nodes_files_in_the_base_checkout_and_go_red_on_a_failing_exit() {
        let mut f = fake(WITH_BASE);
        f.tests = Some((0, "TAP version 13\n# tests 3\n# pass 3\n# fail 0\n".into()));
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(r.ok && r.out.contains("# pass 3"), "{r:?}");
        assert!(f.ran.iter().any(|c| c.starts_with("TESTS W consonance/tools/x.test.js [graph L370 n1 tests")), "{:?}", f.ran);
        let mut f = fake(WITH_BASE);
        f.tests = Some((1, "not ok 2 - the seeded figure is wrong\n# fail 1\n".into()));
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(!r.ok && r.out.contains("not ok 2 - the seeded figure is wrong"), "{r:?}");
    }

    #[test]
    fn tests_are_red_with_no_test_a_command_shaped_one_or_a_missing_file_and_nothing_runs() {
        for (tests, why) in [(vec![], "names no tests"), (vec!["x.js && del y".to_string()], "outside A-Z"), (vec!["consonance/tools/gone.test.js".to_string()], "no such test file")] {
            let mut i = input();
            i.tests = tests;
            let mut f = fake(WITH_BASE);
            f.tests = Some((0, String::new()));
            let r = run_gate_with("tests", &i, &mut f);
            assert!(!r.ok && r.out.contains(why), "{why}: {r:?}");
            assert!(!f.ran.iter().any(|c| c.starts_with("TESTS")), "{why}: tests ran");
        }
    }

    const T: &str = "consonance/tools/x.test.js";
    const PASS: &str = "TAP version 13\n# tests 3\n# pass 3\n# fail 0\n";
    const FAIL: &str = "TAP version 13\nnot ok 1 - the old code\n# fail 1\n";

    /// A hand-back with two BASE lines, W and W2, both at the graph's base and both clean; W2 holds the test when `held`.
    fn two(held: bool) -> Fake {
        let mut f = fake("# hand-back\nBASE: W 912d7bf\nBASE: W2 912d7bf\n");
        for (k, v) in f.git.clone() {
            f.git.insert(k.replacen("W|", "W2|", 1), v);
        }
        if held {
            f.files.insert(Path::new("W2").join(T), String::new());
        }
        f.tests = Some((0, PASS.into()));
        f
    }
    fn runs(f: &Fake) -> Vec<String> {
        f.ran.iter().filter_map(|c| c.strip_prefix("TESTS ")).map(|c| c.split(' ').next().unwrap().to_string()).collect()
    }

    #[test]
    fn with_two_base_lines_the_tests_run_in_both_checkouts() {
        let mut f = two(true);
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(r.ok && r.out.contains("in W:") && r.out.contains("in W2:"), "{r:?}");
        assert_eq!(runs(&f), ["W", "W2"]);
        for bad in ["W", "W2"] {
            let mut f = two(true);
            f.tests_at.insert(bad.into(), vec![(1, FAIL.into())]);
            let r = run_gate_with("tests", &input(), &mut f);
            assert!(!r.ok && r.out.contains("not ok 1 - the old code") && r.out.contains(&format!("in {bad}:")), "a failure in {bad}: {r:?}");
        }
    }

    #[test]
    fn a_checkout_named_twice_is_tested_once() {
        let mut f = fake("BASE: W 912d7bf\nBASE: W 912d7bf\n");
        f.tests = Some((0, PASS.into()));
        assert!(run_gate_with("tests", &input(), &mut f).ok);
        assert_eq!(runs(&f), ["W"]);
    }

    #[test]
    fn a_second_checkout_without_the_test_is_red_and_nothing_runs() {
        let mut f = two(false);
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(!r.ok && r.out.contains("no such test file in W2"), "{r:?}");
        assert!(runs(&f).is_empty());
    }

    /// The test's file is in the commit `checkout` stands on, and not on its disk.
    fn only_in_commit(f: &mut Fake, checkout: &str) {
        f.files.remove(&Path::new(checkout).join(T));
        f.git.insert(format!("{checkout}|ls-tree HEAD -- {T}"), ok(&format!("100644 blob {BLOB}\t{T}\n")));
    }

    #[test]
    fn a_test_in_the_commit_and_not_on_the_disk_is_not_run_and_says_how_to_get_it() {
        let mut f = fake(WITH_BASE);
        only_in_commit(&mut f, "W");
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(is_not_run(r.ok, &r.out), "good work went red: {r:?}");
        assert!(r.out.contains("sparse checkout") && r.out.contains(T) && r.out.contains("git -C \"W\" sparse-checkout disable"), "{r:?}");
        assert!(runs(&f).is_empty());
    }

    #[test]
    fn a_test_in_neither_the_disk_nor_the_commit_is_a_plain_red() {
        for listing in [ok(""), ok(&format!("040000 tree {BLOB}\t{T}\n")), GitOut { code: 128, stdout: String::new() }] {
            let mut f = fake(WITH_BASE);
            only_in_commit(&mut f, "W");
            f.git.insert(format!("W|ls-tree HEAD -- {T}"), listing.clone());
            let r = run_gate_with("tests", &input(), &mut f);
            assert!(!r.ok && !is_not_run(r.ok, &r.out) && r.out.contains("no such test file in W"), "{listing:?}: {r:?}");
        }
    }

    #[test]
    fn a_wrongly_named_test_is_a_plain_red_beside_one_that_is_only_in_the_commit() {
        for names in [[T, "consonance/tools/gone.test.js"], ["consonance/tools/gone.test.js", T]] {
            let mut i = input();
            i.tests = names.map(String::from).to_vec();
            let mut f = fake(WITH_BASE);
            only_in_commit(&mut f, "W");
            let r = run_gate_with("tests", &i, &mut f);
            assert!(!r.ok && !is_not_run(r.ok, &r.out) && r.out.contains("no such test file in W: consonance/tools/gone.test.js"), "{r:?}");
        }
    }

    #[test]
    fn a_second_checkout_that_only_commits_the_test_is_not_run_and_a_dirty_one_is_still_red() {
        let mut f = two(true);
        only_in_commit(&mut f, "W2");
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(is_not_run(r.ok, &r.out) && r.out.contains("git -C \"W2\" sparse-checkout disable") && runs(&f).is_empty(), "{r:?}");
        let mut f = two(true);
        only_in_commit(&mut f, "W");
        f.git.insert(STATUS.replacen("W|", "W2|", 1), ok(" M consonance/tools/x.js\n"));
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(!r.ok && !is_not_run(r.ok, &r.out) && r.out.contains("consonance/tools/x.js"), "{r:?}");
    }

    #[test]
    fn a_dirty_second_checkout_is_red_and_its_unadded_file_goes_back_as_form() {
        let mut f = two(true);
        f.git.insert(STATUS.replacen("W|", "W2|", 1), ok(" M consonance/tools/x.js\n"));
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(!r.ok && r.out.contains("consonance/tools/x.js") && runs(&f).is_empty(), "{r:?}");
        let mut f = two(true);
        f.git.insert(UNTRACKED.replacen("W|", "W2|", 1), ok("consonance/tools/new.js\n"));
        let r = tests_form_red_with(&input(), &mut f).expect("a file never added in the second checkout");
        assert!(is_form(r.ok, &r.out) && r.out.contains("new.js"), "{r:?}");
    }

    #[test]
    fn a_run_the_busy_machine_never_started_is_not_a_failed_test() {
        let mut f = fake(WITH_BASE);
        f.tests = Some((3, String::new()));
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(is_not_run(r.ok, &r.out), "heavy-run gave up waiting, and it reads as a failed test: {r:?}");
        assert!(!is_form(r.ok, &r.out), "nothing in the hand-back can fix it: {r:?}");
        assert_eq!(runs(&f).len(), BUSY_TRIES, "it asks again before it gives up");
    }

    /// heavy-run ends with 4 when the disk is short and 2 when it refuses to start; node with 1 when it cannot read its arguments.
    #[test]
    fn a_run_that_never_began_is_not_run_with_its_code_and_words_whatever_the_code() {
        for (code, words) in [(4, "heavy-run: the disk is short"), (2, "heavy-run: the lock could not be read. Not running."), (1, "node: bad option"), (0, "")] {
            let mut f = fake(WITH_BASE);
            f.tests = Some((code, format!("{words}\n")));
            let r = run_gate_with("tests", &input(), &mut f);
            assert!(is_not_run(r.ok, &r.out), "exit {code} read as a test's result: {r:?}");
            assert!(r.out.contains(&format!("exit {code}")) && r.out.contains(words) && !r.out.contains("busy"), "{r:?}");
            assert_eq!(runs(&f).len(), 1, "only a busy machine is asked again");
        }
    }

    #[test]
    fn a_run_that_never_began_hides_no_failed_test_in_the_other_checkout() {
        for (never, failed) in [("W", "W2"), ("W2", "W")] {
            let mut f = two(true);
            f.tests_at.insert(never.into(), vec![(4, "heavy-run: the disk is short\n".into())]);
            f.tests_at.insert(failed.into(), vec![(1, FAIL.into())]);
            let r = run_gate_with("tests", &input(), &mut f);
            assert!(!r.ok && !is_not_run(r.ok, &r.out) && r.out.contains("not ok 1"), "{never} never began: {r:?}");
        }
    }

    #[test]
    fn what_a_program_says_on_its_way_out_is_kept_only_when_no_test_began() {
        let limit = std::time::Duration::from_secs(60);
        let (code, out) = run_heard("node", &["-e", "console.error('the disk is short'); process.exitCode = 4"], Path::new("."), limit).unwrap();
        assert!(code == 4 && out.contains("the disk is short"), "{code} {out}");
        let (code, out) = run_heard("node", &["-e", "console.log('TAP version 13'); console.error('noise'); process.exitCode = 1"], Path::new("."), limit).unwrap();
        assert!(code == 1 && out.contains("TAP version") && !out.contains("noise"), "{code} {out}");
    }

    #[test]
    fn a_run_that_gets_its_turn_on_a_later_try_is_read_as_any_other() {
        let mut f = fake(WITH_BASE);
        f.tests_at.insert("W".into(), vec![(3, String::new()), (0, PASS.into())]);
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(r.ok && r.out.contains("# pass 3"), "{r:?}");
        let mut f = fake(WITH_BASE);
        f.tests_at.insert("W".into(), vec![(3, String::new()), (1, FAIL.into())]);
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(!r.ok && !is_not_run(r.ok, &r.out) && r.out.contains("not ok 1"), "{r:?}");
    }

    #[test]
    fn an_exit_3_from_tests_that_ran_is_a_plain_red() {
        let mut f = fake(WITH_BASE);
        f.tests = Some((3, FAIL.into()));
        let r = run_gate_with("tests", &input(), &mut f);
        assert!(!r.ok && !is_not_run(r.ok, &r.out), "{r:?}");
        assert_eq!(runs(&f).len(), 1);
    }

    #[test]
    fn a_failed_test_in_one_checkout_is_not_hidden_by_a_run_that_never_started_in_the_other() {
        for (busy, failed) in [("W", "W2"), ("W2", "W")] {
            let mut f = two(true);
            f.tests_at.insert(busy.into(), vec![(3, String::new()); BUSY_TRIES]);
            f.tests_at.insert(failed.into(), vec![(1, FAIL.into())]);
            let r = run_gate_with("tests", &input(), &mut f);
            assert!(!r.ok && !is_not_run(r.ok, &r.out) && r.out.contains("not ok 1"), "{busy} busy: {r:?}");
        }
    }

    #[test]
    fn the_tests_gate_runs_through_heavy_run_at_belownormal() {
        let src = std::fs::read_to_string("src/graph_gates.rs").unwrap().replace("\r\n", "\n");
        let body = src.split("impl Env for RealEnv {").nth(1).unwrap().split("fn node_tests(&mut self, checkout: &str, files: &[String], label: &str)").nth(1).unwrap();
        let body = body.split("\n    }\n").next().unwrap();
        assert!(body.contains("heavy-run.js") && body.contains("\"--run\", \"--priority\", \"belownormal\"") && body.contains("\"--test\""), "{body}");
    }

    #[test]
    fn a_glob_matches_folders_with_double_star_and_names_with_star() {
        for (g, p) in [("a/**", "a/b/c.rs"), ("a/**", "a/b"), ("a/**/c.rs", "a/c.rs"), ("a/**/c.rs", "a/x/y/c.rs"), ("a/*.rs", "a/b.rs"), ("a/?.rs", "a/b.rs"), ("x.md", "x.md")] {
            assert!(glob_match(g, p), "{g} should match {p}");
        }
        for (g, p) in [("a/*.rs", "a/b/c.rs"), ("a/**", "b/a/c"), ("a/?.rs", "a/bc.rs"), ("x.md", "X.md"), ("a/b", "a/b/c"), ("a/*", "a"), ("a/*.rs", "a/b.txt")] {
            assert!(!glob_match(g, p), "{g} should not match {p}");
        }
    }

    // ── the verdict gate (D734) ────────────────────────────────────────────────────────────────────────────────────────────────

    fn verdict_of(text: &str) -> GateOut {
        run_gate_with("verdict", &input(), &mut fake(text))
    }

    #[test]
    fn verdict_green_is_green_and_names_its_line() {
        let r = verdict_of("# hand-back\n\nVERDICT: GREEN\nBRIEF: held\n\nBASE: W 912d7bf\nNEXT: y when z\n");
        assert!(r.ok && r.out.contains("GREEN") && r.out.contains("line 3"), "{r:?}");
        let r = verdict_of("\u{feff}VERDICT: GREEN\r\nBRIEF: held\r\nNEXT: y when z\r\n");
        assert!(r.ok, "a BOM or CRLF hid the line: {r:?}");
    }

    #[test]
    fn verdict_hold_or_red_on_a_gated_edge_is_red() {
        for w in ["HOLD", "RED"] {
            let r = verdict_of(&format!("# hand-back\nVERDICT: {w}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains(&format!("VERDICT: {w}")) && r.out.contains("line 2"), "{w}: {r:?}");
        }
    }

    #[test]
    fn a_missing_verdict_line_is_red_and_so_is_a_missing_hand_back() {
        let r = verdict_of(WITH_BASE);
        assert!(!r.ok && r.out.contains("no VERDICT:"), "{r:?}");
        let r = run_gate_with("verdict", &input(), &mut Fake::default());
        assert!(!r.ok && r.out.contains("no readable hand-back"), "{r:?}");
    }

    #[test]
    fn a_lower_case_bolded_or_decorated_verdict_line_is_red_alone_and_beside_a_green_one() {
        for bad in ["verdict: green", "Verdict: GREEN", "**VERDICT:** GREEN", "**VERDICT**: GREEN", "- VERDICT: GREEN", "> VERDICT: GREEN",
                    "  VERDICT: GREEN", "`VERDICT: GREEN`", "## VERDICT: GREEN", "| VERDICT: GREEN |", "VERDICT : GREEN"] {
            let r = verdict_of(&format!("# hand-back\n{bad}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains("line 2"), "{bad:?} alone: {r:?}");
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\n\n{}\nNEXT: y when z\n", bad.replace("GREEN", "HOLD").replace("green", "hold")));
            assert!(!r.ok && r.out.contains("line 4"), "{bad:?} beside a GREEN line: {r:?}");
        }
    }

    #[test]
    fn a_verdict_word_outside_the_three_or_with_trailing_text_is_red() {
        for bad in ["VERDICT: GREEN | HOLD | RED", "VERDICT: GREENISH", "VERDICT: green", "VERDICT: GREEN, mostly", "VERDICT: GREEN (HOLD on x)", "VERDICT:", "VERDICT: "] {
            let r = verdict_of(&format!("# hand-back\n{bad}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains("line 2"), "{bad:?}: {r:?}");
        }
        assert!(verdict_of("VERDICT:GREEN\nBRIEF: held\n").ok, "no space after the colon is still the machine line");
        assert!(verdict_of("VERDICT: GREEN \t\nBRIEF: held\n").ok, "trailing blanks are not text");
    }

    #[test]
    fn more_than_one_verdict_line_is_red_even_when_they_agree() {
        let r = verdict_of("VERDICT: GREEN\nbody\nVERDICT: HOLD\n");
        assert!(!r.ok && r.out.contains("2 VERDICT: lines"), "{r:?}");
        let r = verdict_of("VERDICT: GREEN\nbody\nVERDICT: GREEN\n");
        assert!(!r.ok && r.out.contains("2 VERDICT: lines"), "{r:?}");
    }

    #[test]
    fn prose_that_mentions_a_verdict_mid_line_is_not_a_verdict_line() {
        let r = verdict_of("# hand-back\nVERDICT: GREEN\nBRIEF: held\nThe gate reads the `VERDICT: HOLD` line; a verdict: hold is red.\nThe verdicts: none.\n");
        assert!(r.ok, "{r:?}");
    }

    #[test]
    fn a_numbered_or_plus_list_mark_does_not_hide_a_verdict_line() {
        for bad in ["1. VERDICT: HOLD", "+ VERDICT: HOLD", "2) verdict: hold", "10. **Verdict:** hold", "- 3. VERDICT: HOLD", "+1.VERDICT: HOLD"] {
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\n\n{bad}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains("line 4"), "{bad:?} beside a GREEN line: {r:?}");
            let r = verdict_of(&format!("# hand-back\n{}\nNEXT: y when z\n", bad.replace("HOLD", "GREEN").replace("hold", "green")));
            assert!(!r.ok && r.out.contains("line 2"), "{bad:?} alone: {r:?}");
        }
        let r = verdict_of("# hand-back\nVERDICT: GREEN\nBRIEF: held\n1. The verdict: none.\n2026-12-19: verdict pending\n2026 verdict: pending\n+ a plus line\n");
        assert!(r.ok, "a numbered prose line that is not a verdict line went red: {r:?}");
    }

    // ── D751: which reds are form (the pane fixes them in its hand-back) ─────────────────────────────────────────────────────────

    fn form_red(r: &GateOut) -> bool {
        is_form(r.ok, &r.out)
    }

    #[test]
    fn a_missing_malformed_or_doubled_green_verdict_line_is_a_form_red() {
        for text in ["# hand-back\nNEXT: y when z\n", "verdict: green\n", "**VERDICT:** GREEN\n", "  VERDICT: GREEN\n", "VERDICT: GREEN\nVERDICT: GREEN\n", "VERDICT:\n"] {
            let r = verdict_of(text);
            assert!(form_red(&r), "{text:?}: {r:?}");
        }
    }

    #[test]
    fn a_verdict_line_that_says_hold_or_red_in_any_dress_is_never_a_form_red() {
        for text in ["VERDICT: HOLD\n", "VERDICT: RED\n", "**VERDICT:** HOLD\n", "verdict: red\n", "VERDICT: GREEN\nVERDICT: HOLD\n",
                     "\u{feff}VERDICT: HOLD\nVERDICT: GREEN\n", "VERDICT: GREEN (HOLD on x)\n", "VERDICT: GREEN\n- verdict: hold\n"] {
            let r = verdict_of(text);
            assert!(!r.ok && !form_red(&r), "{text:?}: {r:?}");
        }
    }

    #[test]
    fn a_missing_or_unparsable_base_line_is_a_form_red_and_a_base_at_another_commit_is_not() {
        for g in ["map", "scope", "tests"] {
            assert!(form_red(&run_gate_with(g, &input(), &mut fake("# hand-back\nNEXT: x when y"))), "{g}: no BASE line");
            assert!(form_red(&run_gate_with(g, &input(), &mut fake("BASE: W main\n"))), "{g}: an unparsable BASE line");
            let mut f = fake("BASE: W abcdef1\n");
            f.git.insert("W|rev-parse --verify --quiet abcdef1^{commit}".into(), ok("abcdef1000000000000000000000000000000000\n"));
            let r = run_gate_with(g, &input(), &mut f);
            assert!(!r.ok && !form_red(&r), "{g}: a BASE at another commit is the work's base, not form: {r:?}");
        }
    }

    #[test]
    fn a_hand_back_handed_on_from_another_path_is_a_form_red() {
        let mut i = input();
        i.handback = "exo_memory/handback/other.md".into();
        assert!(form_red(&run_gate_with("digest", &i, &mut fake(WITH_BASE))));
    }

    #[test]
    fn a_missing_or_short_map_section_for_harmonia_is_a_form_red_and_a_row_the_node_must_commit_is_not() {
        assert!(form_red(&map_case(&["consonance/src-tauri/src/new.rs"], NEW, "")), "no section");
        let r = map_case(&["consonance/src-tauri/src/*.rs"], "A\tconsonance/src-tauri/src/new.rs\nD\tconsonance/src-tauri/src/old.rs\n", FOR_R);
        assert!(form_red(&r), "a section short of a file: {r:?}");
        let r = map_case(&["consonance/src-tauri/src/**"], NEW, FOR_R);
        assert!(!r.ok && !form_red(&r), "the node may write MAP.md, so the row is a commit: {r:?}");
    }

    #[test]
    fn scope_private_and_a_dirty_tree_reds_are_never_form() {
        let mut f = fake(WITH_BASE);
        diff(&mut f, "consonance/tools/lap-row.js\n");
        let r = run_gate_with("scope", &input(), &mut f);
        assert!(!r.ok && !form_red(&r), "{r:?}");
        let r = run_gate_with("private", &input(), &mut fake("see C:\\Consonance\\private\\notes.md\n"));
        assert!(!r.ok && !form_red(&r), "{r:?}");
        let mut f = fake(WITH_BASE);
        f.git.insert(STATUS.to_string(), ok(" M consonance/src-tauri/src/graph.rs\n"));
        let r = run_gate_with("scope", &input(), &mut f);
        assert!(!r.ok && !form_red(&r), "{r:?}");
    }

    /// The absolute path the pane handed on, in a worktree; the room copy is `R/<HB>`.
    fn abs() -> String {
        let t = std::env::temp_dir().display().to_string().replace('\\', "/");
        format!("{}/graph-gates-test-w/exo_memory/handback/p-x-E_2026-12-14.md", t.trim_end_matches('/'))
    }
    fn verdict_handed_on(room: Option<&str>, handed_on: Option<&str>) -> GateOut {
        let mut f = Fake::default();
        if let Some(t) = room {
            f.files.insert(Path::new("R").join(HB), t.into());
        }
        if let Some(t) = handed_on {
            f.files.insert(PathBuf::from(abs()), t.into());
        }
        let mut i = input();
        i.handback = abs();
        run_gate_with("verdict", &i, &mut f)
    }
    const SAYS_GREEN: &str = "# hand-back\nVERDICT: GREEN\nBRIEF: held\nNEXT: y when z\n";
    const SAYS_HOLD: &str = "# hand-back\nVERDICT: HOLD\nNEXT: y when z\n";

    #[test]
    fn the_handed_on_file_is_read_when_the_room_has_no_copy() {
        let r = verdict_handed_on(None, Some(SAYS_HOLD));
        assert!(!r.ok && r.out.contains("VERDICT: HOLD"), "{r:?}");
        let r = verdict_handed_on(None, Some(SAYS_GREEN));
        assert!(r.ok, "{r:?}");
    }

    #[test]
    fn a_room_copy_that_differs_never_decides_the_verdict_of_the_file_handed_on() {
        let r = verdict_handed_on(Some(SAYS_GREEN), Some(SAYS_HOLD));
        assert!(!r.ok && r.out.contains("VERDICT: HOLD"), "a GREEN copy in the room passed a hold: {r:?}");
        let r = verdict_handed_on(Some(SAYS_HOLD), Some(SAYS_GREEN));
        assert!(r.ok, "an older copy in the room refused a true hand-back: {r:?}");
        let r = verdict_handed_on(Some(SAYS_GREEN), Some("# hand-back, edited\nVERDICT: GREEN\nBRIEF: held\nNEXT: y when z\n"));
        assert!(r.ok, "{r:?}");
    }

    #[test]
    fn a_room_copy_that_matches_the_handed_on_file_is_read_as_one() {
        let r = verdict_handed_on(Some(SAYS_GREEN), Some(SAYS_GREEN));
        assert!(r.ok, "{r:?}");
        let r = verdict_handed_on(Some(&SAYS_GREEN.replace('\n', "\r\n")), Some(SAYS_GREEN));
        assert!(r.ok, "copies that differ only in line endings read the same, so they agree: {r:?}");
        let r = verdict_handed_on(Some(SAYS_GREEN), Some(&SAYS_GREEN.replace('\n', "\r\n")));
        assert!(r.ok, "a CRLF file handed on reads the same as its LF room copy: {r:?}");
        let r = verdict_handed_on(Some(SAYS_HOLD), Some(SAYS_HOLD));
        assert!(!r.ok && r.out.contains("VERDICT: HOLD"), "{r:?}");
    }

    #[test]
    fn an_absolute_hand_back_that_is_not_a_readable_file_is_red_even_beside_a_green_room_copy() {
        let r = verdict_handed_on(Some(SAYS_GREEN), None);
        assert!(!r.ok && r.out.contains(&abs()), "{r:?}");
    }

    #[test]
    fn a_node_hand_back_path_that_climbs_out_is_red_when_the_file_handed_on_is_absolute() {
        let mut f = Fake::default();
        f.files.insert(PathBuf::from(abs()), SAYS_GREEN.into());
        let mut i = input();
        i.handback = abs();
        i.node_handback = "../exo_memory/handback/p-x-E_2026-12-14.md".into();
        let r = run_gate_with("verdict", &i, &mut f);
        assert!(!r.ok && r.out.contains("climbs out"), "{r:?}");
    }

    /// An edge that does not list `verdict` is unchanged: every other gate gives the same answer, word for word, whatever the
    /// hand-back's verdict line says or whether it has one (each variant is the same length, so even digest's byte count agrees).
    #[test]
    fn every_other_gate_answers_the_same_whatever_the_verdict_line_says() {
        let variants = ["VERDICT: GREEN", "VERDICT: HOLD ", "VERDICT: RED  ", "**VERDICT:** X", "no verdict ...", "              "];
        for g in crate::graph_register::GATES.iter().filter(|g| **g != "verdict") {
            let answers: Vec<GateOut> = variants
                .iter()
                .map(|v| {
                    let mut f = fake(&format!("# hand-back\n{v}\nBASE: W 912d7bf\nSOURCES: x\nNEXT: y when z"));
                    let p = Path::new("R").join(HB);
                    f.git.insert(format!("{}|hash-object --no-filters {}", p.parent().unwrap().to_string_lossy(), p.to_string_lossy()), ok(&format!("{BLOB}\n")));
                    f.git.insert(format!("W|-c core.quotePath=false diff --no-renames --name-status {BFULL} {HEAD}"), ok("M\tconsonance/src-tauri/src/graph_gates.rs\n"));
                    diff(&mut f, "consonance/src-tauri/src/graph_gates.rs\n");
                    f.tests = Some((0, "# pass 1\n".into()));
                    run_gate_with(g, &input(), &mut f)
                })
                .collect();
            assert!(answers[0].ok, "{g} is not green in the control, so the comparison shows little: {:?}", answers[0]);
            assert!(answers.iter().all(|a| *a == answers[0]), "{g} changed with the verdict line: {answers:?}");
        }
    }

    // ── the file handed on is the one every gate reads ──────────────────────────────────────────────────────────────────────────

    const BLOB2: &str = "0b9f3c1d2e4a5b6c7d8e9fa0b1c2d3e4f5a6b7c8";
    const GOOD: &str = "# hand-back\nVERDICT: GREEN\nBRIEF: held\nBASE: W 912d7bf\nSOURCES: x\nNEXT: y when z\n";
    /// An older file of the same name: it holds, its BASE is another commit, and it names a private path.
    const OLDER: &str = "# hand-back\nVERDICT: HOLD\nBASE: V abcdef1\nsee C:\\Consonance\\private\\notes.md\nNEXT: y when z\n";
    const READERS: [&str; 6] = ["digest", "map", "private", "scope", "tests", "verdict"];

    /// A node handed on from a worktree by its absolute path, while the room's checkout holds `room` under the same name. Every
    /// git call a green gate makes is answered, for either file.
    fn two_copies(room: Option<&str>, handed_on: Option<&str>) -> (GateInput, Fake) {
        let mut f = fake(room.unwrap_or(""));
        if room.is_none() {
            f.files.remove(&Path::new("R").join(HB));
        }
        let a = PathBuf::from(abs());
        if let Some(t) = handed_on {
            f.files.insert(a.clone(), t.into());
        }
        let r = Path::new("R").join(HB);
        f.git.insert(format!("{}|hash-object --no-filters {}", a.parent().unwrap().to_string_lossy(), a.to_string_lossy()), ok(&format!("{BLOB2}\n")));
        f.git.insert(format!("{}|hash-object --no-filters {}", r.parent().unwrap().to_string_lossy(), r.to_string_lossy()), ok(&format!("{BLOB}\n")));
        f.git.insert("V|rev-parse --verify --quiet abcdef1^{commit}".into(), ok("abcdef1000000000000000000000000000000000\n"));
        f.git.insert(format!("V|rev-parse --verify --quiet {B7}^{{commit}}"), ok(&format!("{BFULL}\n")));
        f.git.insert(format!("W|-c core.quotePath=false diff --no-renames --name-status {BFULL} {HEAD}"), ok("M\tconsonance/src-tauri/src/graph_gates.rs\n"));
        diff(&mut f, "consonance/src-tauri/src/graph_gates.rs\n");
        f.tests = Some((0, "# pass 1\n".into()));
        let mut i = input();
        i.handback = abs();
        (i, f)
    }

    #[test]
    fn every_gate_reads_the_file_handed_on_when_the_room_holds_an_older_one_of_the_same_name() {
        for g in READERS {
            let (i, mut f) = two_copies(Some(OLDER), Some(GOOD));
            let r = run_gate_with(g, &i, &mut f);
            assert!(r.ok, "{g} read the room's older copy: {r:?}");
            assert!(g != "digest" || r.out.contains(BLOB2), "digest hashed the room's copy: {r:?}");
        }
    }

    #[test]
    fn a_fault_in_the_file_handed_on_is_not_hidden_by_a_clean_copy_in_the_room() {
        for (g, says) in [("private", "private folder"), ("scope", "is not one of the graph's base commits"), ("map", "is not one of the graph's base commits"), ("verdict", "VERDICT: HOLD")] {
            let (i, mut f) = two_copies(Some(GOOD), Some(OLDER));
            let r = run_gate_with(g, &i, &mut f);
            assert!(!r.ok && r.out.contains(says), "{g} passed on the room's copy: {r:?}");
        }
    }

    #[test]
    fn a_file_handed_on_that_cannot_be_read_is_red_on_every_gate_even_beside_a_good_copy_in_the_room() {
        for g in READERS {
            let (i, mut f) = two_copies(Some(GOOD), None);
            let r = run_gate_with(g, &i, &mut f);
            assert!(!r.ok && r.out.contains(&abs()), "{g} fell back to the room's copy: {r:?}");
        }
    }

    #[test]
    fn a_hand_back_handed_on_by_its_repo_relative_path_is_read_in_the_room() {
        for g in READERS {
            let (mut i, mut f) = two_copies(Some(GOOD), Some(OLDER));
            i.handback = HB.into();
            let r = run_gate_with(g, &i, &mut f);
            assert!(r.ok, "{g}: {r:?}");
            assert!(g != "digest" || r.out.contains(BLOB), "{r:?}");
        }
    }

    // ── a file never added to git ───────────────────────────────────────────────────────────────────────────────────────────────

    const UNTRACKED: &str = "W|-c core.quotePath=false ls-files --others --exclude-standard --full-name -- :/";

    /// A hand-back whose map, scope and tests gates are green, in a tree where git lists `untracked` as never added.
    fn with_untracked(untracked: GitOut) -> Fake {
        let mut f = fake(WITH_BASE);
        f.git.insert(format!("W|-c core.quotePath=false diff --no-renames --name-status {BFULL} {HEAD}"), ok("M\tconsonance/src-tauri/src/graph_gates.rs\n"));
        diff(&mut f, "consonance/src-tauri/src/graph_gates.rs\n");
        f.tests = Some((0, "# pass 1\n".into()));
        f.git.insert(UNTRACKED.to_string(), untracked);
        f
    }

    #[test]
    fn a_file_never_added_to_git_is_red_on_map_scope_and_tests_and_is_named() {
        for g in ["map", "scope", "tests"] {
            let r = run_gate_with(g, &input(), &mut with_untracked(ok("")));
            assert!(r.ok, "the control, a tree with nothing left out, is green: {g}: {r:?}");
            let mut f = with_untracked(ok("consonance/src-tauri/src/new.rs\nconsonance/tools/new.test.js\n"));
            let r = run_gate_with(g, &input(), &mut f);
            assert!(!r.ok && r.out.contains("never added") && r.out.contains("consonance/src-tauri/src/new.rs") && r.out.contains("consonance/tools/new.test.js"), "{g}: {r:?}");
            assert!(form_red(&r), "{g}: a forgotten add costs the node its pass: {r:?}");
            assert!(!f.ran.iter().any(|c| c.starts_with("TESTS")), "{g}: tests ran in a tree the commit does not carry");
        }
    }

    #[test]
    fn the_tests_gates_form_fault_is_found_without_running_a_test_and_no_other_fault_is_said_there() {
        let ask = |f: &mut Fake| tests_form_red_with(&input(), f);
        assert_eq!(ask(&mut with_untracked(ok(""))).map(|r| r.out), None, "a tree with nothing left out");
        let mut f = with_untracked(ok("consonance/tools/new.test.js\n"));
        let r = ask(&mut f).expect("a forgotten add");
        assert!(form_red(&r) && r.name == "tests" && r.out.contains("new.test.js"), "{r:?}");
        assert!(!f.ran.iter().any(|c| c.starts_with("TESTS")));
        assert_eq!(ask(&mut with_untracked(GitOut { code: 128, stdout: String::new() })).map(|r| r.out), None, "a listing that failed is a plain red");
        let r = run_gate_with("scope", &input(), &mut with_untracked(GitOut { code: 128, stdout: String::new() }));
        assert!(!r.ok && !form_red(&r), "{r:?}");
    }

    #[test]
    fn a_never_added_file_in_the_private_folder_is_counted_and_never_echoed() {
        let r = run_gate_with("scope", &input(), &mut with_untracked(ok("private/third_place/notes.md\nconsonance/tools/new.js\n")));
        assert!(!r.ok && r.out.contains("consonance/tools/new.js") && r.out.contains("1 in the private folder"), "{r:?}");
        assert!(!r.out.contains("third_place") && !r.out.contains("notes.md"), "a private path was echoed: {r:?}");
    }

    #[test]
    fn map_scope_and_tests_are_red_when_the_listing_of_never_added_files_fails() {
        for g in ["map", "scope", "tests"] {
            let r = run_gate_with(g, &input(), &mut with_untracked(GitOut { code: 128, stdout: String::new() }));
            assert!(!r.ok && r.out.contains("ls-files"), "{g}: {r:?}");
        }
    }

    // ── a line of code is not a verdict line ────────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_quoted_line_of_code_that_names_a_path_under_verdict_is_not_a_verdict_line() {
        let r = verdict_of("# hand-back\nVERDICT: GREEN\nBRIEF: held\n  - `Verdict::Migrate { why:` built: 0.\nVerdict::Hold => red(),\n    verdict::word(line)\n> Verdict::<T>\nNEXT: y when z\n");
        assert!(r.ok, "{r:?}");
    }

    #[test]
    fn a_doubled_colon_that_is_not_a_path_is_still_a_near_miss() {
        for bad in ["VERDICT:: HOLD", "verdict :: hold", "Verdict::", "**Verdict**:: RED", "VERDICT::HOLD"] {
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\nBRIEF: held\n\n{bad}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains("line 5"), "{bad:?} hid beside a GREEN line: {r:?}");
        }
    }

    #[test]
    fn a_quoted_field_named_verdict_whose_value_is_a_path_is_not_a_verdict_line() {
        let r = verdict_of("# hand-back\nVERDICT: GREEN\nBRIEF: held\n```\n    verdict: Verdict::Pass,\n    verdict: Verdict::Hold,\n+    verdict: Verdict::Pass,\n    verdict: Some(Verdict::Hold),\n    verdict: &Verdict::Red,\n```\n- `verdict: Verdict::Pass` in x.rs\nNEXT: y when z\n");
        assert!(r.ok, "{r:?}");
    }

    #[test]
    fn a_near_miss_that_names_a_path_after_its_own_word_is_still_red() {
        for bad in ["verdict: hold (Verdict::Hold)", "Verdict: HOLD, see graph_gates::verdict", "VERDICT: Verdict::Hold", "verdict: red; Verdict::Red in x.rs"] {
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\nBRIEF: held\n\n{bad}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains("line 5"), "{bad:?} hid beside a GREEN line: {r:?}");
        }
    }

    #[test]
    fn a_file_never_added_is_found_from_a_folder_inside_the_checkout_too() {
        let dir = crate::test_scratch::root().join(format!("graph-gates-sub-{}-{}", std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()));
        let _s = crate::test_scratch::Scratch::owning(dir.clone());
        let repo = dir.join("repo");
        std::fs::create_dir_all(repo.join("src")).unwrap();
        let git = |a: &[&str]| {
            let o = std::process::Command::new("git").args(["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false"]).args(a).current_dir(&repo).limited().output().unwrap();
            assert!(o.status.success(), "git {a:?}: {}", String::from_utf8_lossy(&o.stderr));
        };
        git(&["init", "-q"]);
        std::fs::write(repo.join("src/a.rs"), "a\n").unwrap();
        git(&["add", "."]);
        git(&["commit", "-qm", "base"]);
        std::fs::write(repo.join("new.txt"), "left behind\n").unwrap();
        let co = repo.to_string_lossy().replace('\\', "/");
        for at in [co.clone(), format!("{co}/src")] {
            let r = never_added(&at, &mut Real(repo.clone()));
            assert!(r.as_ref().is_err_and(|e| e.contains("new.txt")), "asked from {at}: {r:?}");
        }
    }

    #[test]
    fn a_verdict_word_stated_before_a_bracket_or_a_path_is_still_a_near_miss() {
        for bad in ["Verdict: HOLD(graph_gates::scope is red)", "verdict: hold(Verdict::Hold)", "**Verdict: RED(scope::allow)**", "Verdict: HOLD::see below", "Verdict: see graph_gates::verdict, HOLD"] {
            let r = verdict_of(&format!("VERDICT: GREEN\nBRIEF: held\n\n{bad}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains("line 4"), "{bad:?} hid beside a GREEN line: {r:?}");
        }
    }

    #[test]
    fn a_line_under_verdict_that_names_some_other_path_is_still_a_near_miss() {
        for bad in ["Verdict: BLOCKED (graph_gates::scope is not run)", "verdict: partial, see scope::allow", "Verdict: waiting on mcp::digest_gate"] {
            let r = verdict_of(&format!("VERDICT: GREEN\nBRIEF: held\n\n{bad}\nNEXT: y when z\n"));
            assert!(!r.ok && r.out.contains("line 4"), "{bad:?} hid beside a GREEN line: {r:?}");
        }
    }

    #[test]
    fn quoted_code_that_holds_a_path_anywhere_in_its_value_is_not_a_verdict_line() {
        let r = verdict_of("VERDICT: GREEN\nBRIEF: held\n    verdict: r.unwrap_or(Verdict::Pass),\n    verdict: if ok { Verdict::Pass } else { Verdict::Hold },\n    verdict: vec![Verdict::Pass],\nNEXT: y when z\n");
        assert!(r.ok, "{r:?}");
    }

    // ── the brief line ──────────────────────────────────────────────────────────────────────────────────────────────────────────

    #[test]
    fn a_green_hand_back_with_no_brief_line_is_a_form_red_that_gives_both_forms() {
        let r = verdict_of("# hand-back\nVERDICT: GREEN\nNEXT: y when z\n");
        assert!(form_red(&r) && r.out.contains("no BRIEF: line") && r.out.contains("BRIEF: held") && r.out.contains("BRIEF: wrong: "), "{r:?}");
    }

    #[test]
    fn brief_held_or_brief_wrong_naming_what_passes() {
        for b in ["BRIEF: held", "BRIEF: held.", "BRIEF:held", "BRIEF: Held (every line under Checked opened)", "BRIEF: held \t", "BRIEF: wrong: the packet says x at a.rs:3, and the file says y",
                  "BRIEF: WRONG: row 4, graph_gates.rs:150"] {
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\n{b}\nNEXT: y when z\n"));
            assert!(r.ok, "{b:?}: {r:?}");
        }
    }

    #[test]
    fn a_brief_line_that_says_neither_is_a_form_red_naming_its_line() {
        for b in ["BRIEF:", "BRIEF: ", "BRIEF: wrong", "BRIEF: wrong:", "BRIEF: wrong:  ", "BRIEF: wrong: <what in this packet, path>", "BRIEF: see below", "BRIEF: heldover", "BRIEF: mostly held"] {
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\n{b}\nNEXT: y when z\n"));
            assert!(form_red(&r) && r.out.contains("line 3"), "{b:?}: {r:?}");
        }
    }

    #[test]
    fn a_line_that_only_resembles_the_brief_line_is_not_read_as_one() {
        for b in ["Brief: the chair, at 02:14", "**BRIEF:** held", "- BRIEF: held", "  BRIEF: held", "the line is `BRIEF: held`"] {
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\n{b}\nNEXT: y when z\n"));
            assert!(form_red(&r) && r.out.contains("no BRIEF: line"), "{b:?}: {r:?}");
            let r = verdict_of(&format!("# hand-back\nVERDICT: GREEN\nBRIEF: held\n{b}\nNEXT: y when z\n"));
            assert!(r.ok, "{b:?} beside the machine line: {r:?}");
        }
    }

    #[test]
    fn the_first_brief_line_is_the_one_read() {
        assert!(verdict_of("VERDICT: GREEN\nBRIEF: held\nbody\nBRIEF: wrong\n").ok);
        assert!(form_red(&verdict_of("VERDICT: GREEN\nBRIEF: wrong\nbody\nBRIEF: held\n")));
    }

    #[test]
    fn a_hold_or_red_verdict_takes_the_red_route_whatever_the_brief_line_says() {
        for text in ["VERDICT: HOLD\n", "VERDICT: RED\nBRIEF: held\n", "VERDICT: HOLD\nBRIEF: see below\n", "**VERDICT:** hold\n"] {
            let r = verdict_of(text);
            assert!(!r.ok && !form_red(&r), "{text:?}: {r:?}");
        }
    }

    #[test]
    fn a_form_red_on_the_verdict_line_names_a_missing_brief_line_in_the_same_return() {
        let r = verdict_of("# hand-back\nNEXT: y when z\n");
        assert!(form_red(&r) && r.out.contains("no VERDICT:") && r.out.contains("no BRIEF: line"), "{r:?}");
    }

    // ── one real checkout ──────────────────────────────────────────────────────────────────────────────────────────────────────

    /// Real git and real files in a scratch checkout; the room's root is the checkout itself.
    struct Real(PathBuf);
    impl Env for Real {
        fn root(&self) -> Option<PathBuf> {
            Some(self.0.clone())
        }
        fn git(&mut self, checkout: &str, args: &[&str]) -> Result<GitOut, String> {
            crate::mcp::run_git_for_seal(Path::new(checkout), args)
        }
        fn lap_ledger(&mut self) -> Option<String> {
            None
        }
        fn read(&mut self, path: &Path) -> Option<String> {
            std::fs::read_to_string(path).ok()
        }
        fn is_file(&mut self, path: &Path) -> bool {
            path.is_file()
        }
        fn node_tests(&mut self, _: &str, _: &[String], _: &str) -> Result<(i32, String), String> {
            Err("not in this test".into())
        }
    }

    #[test]
    fn against_a_real_sparse_checkout_the_command_it_names_brings_the_test_to_the_disk() {
        let dir = crate::test_scratch::root().join(format!("graph-gates-sparse-{}-{}", std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()));
        let _s = crate::test_scratch::Scratch::owning(dir.clone());
        let repo = dir.join("a repo");
        std::fs::create_dir_all(repo.join("consonance/tools")).unwrap();
        std::fs::create_dir_all(repo.join("exo_memory/handback")).unwrap();
        let git = |a: &[&str]| {
            let o = std::process::Command::new("git").args(["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false"]).args(a).current_dir(&repo).limited().output().unwrap();
            assert!(o.status.success(), "git {a:?}: {}", String::from_utf8_lossy(&o.stderr));
            String::from_utf8(o.stdout).unwrap().trim().to_string()
        };
        git(&["init", "-q"]);
        std::fs::write(repo.join(T), "// a test\n").unwrap();
        git(&["add", "."]);
        git(&["commit", "-qm", "base"]);
        let base = git(&["rev-parse", "HEAD"]);
        let co = repo.to_string_lossy().replace('\\', "/");
        std::fs::write(repo.join(HB), format!("hand-back\nBASE: {co} {base}\nNEXT: x when y\n")).unwrap();
        git(&["add", "."]);
        git(&["commit", "-qm", "work"]);
        git(&["sparse-checkout", "set", "exo_memory/handback"]);
        assert!(!repo.join(T).exists(), "the checkout is not sparse, so this shows nothing");
        let mut i = input();
        i.base = vec![(co.clone(), base)];
        let r = run_gate_with("tests", &i, &mut Real(repo.clone()));
        assert!(is_not_run(r.ok, &r.out) && r.out.contains(&format!("git -C \"{co}\" sparse-checkout disable")), "{r:?}");
        i.tests = vec!["consonance/tools/gone.test.js".into()];
        let gone = run_gate_with("tests", &i, &mut Real(repo.clone()));
        assert!(!is_not_run(gone.ok, &gone.out) && gone.out.contains("no such test file"), "{gone:?}");
        git(&["sparse-checkout", "disable"]);
        assert!(repo.join(T).is_file(), "the command the gate names did not bring the test back");
    }

    #[test]
    fn against_a_real_checkout_scope_reads_the_real_diff_and_digest_the_real_blob() {
        let dir = crate::test_scratch::root().join(format!("graph-gates-{}-{}", std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()));
        let _s = crate::test_scratch::Scratch::owning(dir.clone());
        let repo = dir.join("repo");
        std::fs::create_dir_all(repo.join("src")).unwrap();
        let git = |a: &[&str]| {
            let o = std::process::Command::new("git").args(["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false"]).args(a).current_dir(&repo).limited().output().unwrap();
            assert!(o.status.success(), "git {a:?}: {}", String::from_utf8_lossy(&o.stderr));
            String::from_utf8(o.stdout).unwrap().trim().to_string()
        };
        git(&["init", "-q"]);
        std::fs::write(repo.join("src/a.rs"), "a\n").unwrap();
        git(&["add", "."]);
        git(&["commit", "-qm", "base"]);
        let base = git(&["rev-parse", "HEAD"]);
        std::fs::create_dir_all(repo.join("exo_memory/handback")).unwrap();
        let co = repo.to_string_lossy().replace('\\', "/");
        std::fs::write(repo.join(HB), format!("hand-back\nBASE: {co} {}\nNEXT: x when y\n", &base[..9])).unwrap();
        std::fs::write(repo.join("src/a.rs"), "b\n").unwrap();
        std::fs::write(repo.join("notes.txt"), "outside\n").unwrap();
        git(&["add", "."]);
        git(&["commit", "-qm", "work"]);
        let mut i = input();
        i.base = vec![(co.clone(), base[..12].to_string())];
        i.allow = vec!["src/**".into()];
        let r = run_gate_with("scope", &i, &mut Real(repo.clone()));
        assert!(!r.ok && r.out.contains("1 of 3") && r.out.contains("notes.txt"), "{r:?}");
        i.allow.push("*.txt".into());
        let r = run_gate_with("scope", &i, &mut Real(repo.clone()));
        assert!(r.ok, "{r:?}");
        let r = run_gate_with("digest", &i, &mut Real(repo.clone()));
        assert!(r.ok && r.out.contains(&git(&["hash-object", "--no-filters", HB])), "{r:?}");
        std::fs::create_dir_all(repo.join(".git/info")).unwrap();
        std::fs::write(repo.join(".git/info/exclude"), "ignored.txt\n").unwrap();
        std::fs::write(repo.join("ignored.txt"), "scratch\n").unwrap();
        let r = run_gate_with("scope", &i, &mut Real(repo.clone()));
        assert!(r.ok, "a file git ignores was counted: {r:?}");
        std::fs::write(repo.join("untracked.txt"), "new\n").unwrap();
        for g in ["scope", "map"] {
            let r = run_gate_with(g, &i, &mut Real(repo.clone()));
            assert!(!r.ok && r.out.contains("never added") && r.out.contains("untracked.txt") && !r.out.contains("ignored.txt"), "{g}: {r:?}");
        }
        std::fs::remove_file(repo.join("untracked.txt")).unwrap();
        std::fs::write(repo.join("src/a.rs"), "c\n").unwrap();
        for g in ["scope", "tests"] {
            i.tests = vec!["src/a.test.js".into()];
            let r = run_gate_with(g, &i, &mut Real(repo.clone()));
            assert!(!r.ok && r.out.contains("uncommitted") && r.out.contains("src/a.rs") && !r.out.contains("untracked.txt"), "{g}: {r:?}");
        }
    }
}
