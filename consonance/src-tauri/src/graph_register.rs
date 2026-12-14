// L370 piece 1 (pane E): THE GRAPH FILE AND ITS REGISTRATION.
//
// A lap run as a graph is a file, `exo_memory/loop/graph_<lap>.json`, whose seam is fixed in
// `exo_memory/loop/plan_graph_build_2026-12-14-D.md` ("The seams"):
//   { "lap": "D7xx", "base": {"<repo path>": "<sha>"},
//     "nodes": [{"id", "pane", "packet", "handback", "allow": [<path glob>], "tests": [<test file>]}],
//     "edges": [{"from", "to", "gates": [<gate name>]}], "end": "<node id>" }
// C's read found the file is a second address table that panes can write (`handback/p-graph-read-C_2026-12-14.md` §1), so it
// counts only once the CHAIR has registered it: `register_graph` (mcp.rs) validates it here, refuses a lap that is not open, and
// records its git-blob in `<data>/graph-registry.jsonl`, one row in the shape O's `hand_on` reads (graph.rs `registrations`, the seam in
// handback/p-l370-handon-O_2026-12-14.md:46): {"lap","path" (repo-relative),"digest" (40-hex git-blob),"at","by"}, the newest per lap.
// hand_on re-hashes the file and refuses it when the digest changed. The second belt is `consonance/hooks/graph-write-gate.js`, a
// PreToolUse deny on writes to a registered graph file.
//
// THE SCHEMA IS STRICT ON PURPOSE. An unknown key anywhere is refused, so a field like "cmd" can never ride in and be read later as a
// command; a gate is a NAME from `GATES`, never a command string (C's amendment (a)); a test is a repo-relative `*.test.js` file, never
// a command line.
use serde_json::Value;
use std::path::Path;

/// The fixed list of edge gates (C's amendment (c)). `graph_gates::run_gate` dispatches on exactly these; a name outside it is refused
/// here at registration and answered "no such gate" there.
pub const GATES: [&str; 6] = ["digest", "map", "lap", "private", "scope", "tests"];

/// The registry, one JSON row per registration, under the data dir. The newest row for a lap is the one in force.
pub const REGISTRY: &str = "graph-registry.jsonl";

#[derive(Debug, Clone, PartialEq)]
pub struct Node {
    pub id: String,
    pub pane: String,
    pub packet: String,
    pub handback: String,
    pub allow: Vec<String>,
    pub tests: Vec<String>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Edge {
    pub from: String,
    pub to: String,
    pub gates: Vec<String>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Graph {
    pub lap: String,
    /// (repo path, base sha), in the file's order.
    pub base: Vec<(String, String)>,
    pub nodes: Vec<Node>,
    pub edges: Vec<Edge>,
    pub end: String,
}

/// What is wrong with a repo-relative path a graph names, or None. Forward slashes only, so one path has one spelling.
pub fn rel_path_problem(p: &str) -> Option<&'static str> {
    if p.is_empty() || p.trim() != p {
        return Some("is empty or has space around it");
    }
    if p.chars().any(|c| c.is_control()) {
        return Some("carries a control character");
    }
    if p.contains('\\') {
        return Some("uses a backslash (write repo-relative paths with /)");
    }
    if p.starts_with('/') || p.contains(':') {
        return Some("is not repo-relative");
    }
    if p.split('/').any(|c| c == "..") {
        return Some("climbs out of the checkout with ..");
    }
    if p.starts_with('-') {
        return Some("starts with -");
    }
    if crate::mcp::points_into_private(p) {
        return Some("points into the private folder");
    }
    None
}

/// A node's test file: a repo-relative `*.test.js` (or .cjs/.mjs) path of plain characters, so it can only ever be an argument to
/// `node --test`, never an option or a command.
pub fn test_path_problem(p: &str) -> Option<&'static str> {
    if let Some(why) = rel_path_problem(p) {
        return Some(why);
    }
    if !p.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '.' | '/' | '-')) {
        return Some("has a character outside A-Z a-z 0-9 _ . / -");
    }
    if ![".test.js", ".test.cjs", ".test.mjs"].iter().any(|s| p.ends_with(s)) {
        return Some("is not a *.test.js file");
    }
    None
}

/// `exo_memory/loop/graph_<lap>.json` → (the path with / separators, the lap). Anything else is refused.
pub fn lap_of_graph_path(rel: &str) -> Result<(String, String), String> {
    let p = rel.trim().replace('\\', "/");
    let lap = p
        .strip_prefix("exo_memory/loop/graph_")
        .and_then(|r| r.strip_suffix(".json"))
        .ok_or_else(|| "the path is not exo_memory/loop/graph_<lap>.json (repo-relative)".to_string())?;
    if !crate::lap_holders::is_lap_id(lap) {
        return Err(format!("\"{lap}\" in the file name is not a lap id (D or L and three to five digits)"));
    }
    Ok((p.clone(), lap.to_string()))
}

fn only_keys(o: &serde_json::Map<String, Value>, allowed: &[&str], what: &str) -> Result<(), String> {
    match o.keys().find(|k| !allowed.contains(&k.as_str())) {
        Some(k) => Err(format!("{what} carries an unknown key \"{k}\" (its keys are: {})", allowed.join(", "))),
        None => Ok(()),
    }
}

fn str_of(o: &serde_json::Map<String, Value>, key: &str, what: &str) -> Result<String, String> {
    match o.get(key).and_then(Value::as_str) {
        Some(s) if !s.trim().is_empty() => Ok(s.to_string()),
        _ => Err(format!("{what} has no \"{key}\" (a non-empty string)")),
    }
}

fn list_of(o: &serde_json::Map<String, Value>, key: &str, what: &str) -> Result<Vec<String>, String> {
    let Some(a) = o.get(key).and_then(Value::as_array) else {
        return Err(format!("{what} has no \"{key}\" list"));
    };
    a.iter()
        .map(|v| match v.as_str() {
            Some(s) if !s.is_empty() => Ok(s.to_string()),
            _ => Err(format!("{what}'s \"{key}\" holds something that is not a non-empty string")),
        })
        .collect()
}

fn is_sha(s: &str) -> bool {
    (7..=40).contains(&s.len()) && s.chars().all(|c| c.is_ascii_hexdigit())
}

/// The whole schema, strictly. Every refusal names what is wrong, so the chair can fix the file and register again.
pub fn validate(v: &Value) -> Result<Graph, String> {
    let o = v.as_object().ok_or("the graph is not a JSON object")?;
    only_keys(o, &["lap", "base", "nodes", "edges", "end"], "the graph")?;
    let lap = str_of(o, "lap", "the graph")?;
    if !crate::lap_holders::is_lap_id(&lap) {
        return Err(format!("\"lap\" is \"{lap}\", not a lap id (D or L and three to five digits)"));
    }
    let bo = o.get("base").and_then(Value::as_object).ok_or("the graph has no \"base\" object")?;
    if bo.is_empty() {
        return Err("\"base\" names no repository".to_string());
    }
    let mut base = Vec::new();
    for (repo, sha) in bo {
        let sha = sha.as_str().unwrap_or("");
        if repo.trim().is_empty() || crate::mcp::points_into_private(repo) {
            return Err("a \"base\" key is empty or points into the private folder".to_string());
        }
        if !is_sha(sha) {
            return Err(format!("\"base\" for {repo} is \"{sha}\", not a commit sha (7 to 40 hex digits)"));
        }
        base.push((repo.clone(), sha.to_string()));
    }
    let na = o.get("nodes").and_then(Value::as_array).ok_or("the graph has no \"nodes\" list")?;
    if na.is_empty() {
        return Err("\"nodes\" is empty".to_string());
    }
    let mut nodes: Vec<Node> = Vec::new();
    for (i, nv) in na.iter().enumerate() {
        let what = format!("node {}", i + 1);
        let no = nv.as_object().ok_or_else(|| format!("{what} is not an object"))?;
        only_keys(no, &["id", "pane", "packet", "handback", "allow", "tests"], &what)?;
        let id = str_of(no, "id", &what)?;
        let what = format!("node \"{id}\"");
        if nodes.iter().any(|n| n.id == id) {
            return Err(format!("{what} is named twice"));
        }
        let pane = str_of(no, "pane", &what)?;
        if !(pane.len() == 1 && pane.chars().all(|c| c.is_ascii_uppercase())) {
            return Err(format!("{what}'s pane \"{pane}\" is not one capital letter"));
        }
        let packet = str_of(no, "packet", &what)?;
        let handback = str_of(no, "handback", &what)?;
        let allow = list_of(no, "allow", &what)?;
        let tests = list_of(no, "tests", &what)?;
        for (k, p) in [("packet", &packet), ("handback", &handback)].into_iter().chain(allow.iter().map(|a| ("allow", a))) {
            if let Some(why) = rel_path_problem(p) {
                return Err(format!("{what}'s {k} \"{p}\" {why}"));
            }
        }
        for t in &tests {
            if let Some(why) = test_path_problem(t) {
                return Err(format!("{what}'s test \"{t}\" {why}"));
            }
        }
        nodes.push(Node { id, pane, packet, handback, allow, tests });
    }
    let ea = o.get("edges").and_then(Value::as_array).ok_or("the graph has no \"edges\" list")?;
    let mut edges: Vec<Edge> = Vec::new();
    for (i, ev) in ea.iter().enumerate() {
        let what = format!("edge {}", i + 1);
        let eo = ev.as_object().ok_or_else(|| format!("{what} is not an object"))?;
        only_keys(eo, &["from", "to", "gates"], &what)?;
        let (from, to) = (str_of(eo, "from", &what)?, str_of(eo, "to", &what)?);
        for end in [&from, &to] {
            if !nodes.iter().any(|n| &n.id == end) {
                return Err(format!("{what} names node \"{end}\", which the graph does not have"));
            }
        }
        if from == to {
            return Err(format!("{what} goes from \"{from}\" to itself"));
        }
        if edges.iter().any(|e| e.from == from && e.to == to) {
            return Err(format!("{what} repeats the edge {from}→{to}"));
        }
        let gates = list_of(eo, "gates", &what)?;
        if gates.is_empty() {
            return Err(format!("{what} ({from}→{to}) names no gate"));
        }
        for (j, g) in gates.iter().enumerate() {
            if !GATES.contains(&g.as_str()) {
                return Err(format!("{what} ({from}→{to}) names \"{g}\": no such gate (the gates are: {})", GATES.join(", ")));
            }
            if gates[..j].contains(g) {
                return Err(format!("{what} ({from}→{to}) names \"{g}\" twice"));
            }
        }
        edges.push(Edge { from, to, gates });
    }
    let end = str_of(o, "end", "the graph")?;
    if !nodes.iter().any(|n| n.id == end) {
        return Err(format!("\"end\" names node \"{end}\", which the graph does not have"));
    }
    Ok(Graph { lap, base, nodes, edges, end })
}

pub fn parse(text: &str) -> Result<Graph, String> {
    let v: Value = serde_json::from_str(text.trim_start_matches('\u{feff}')).map_err(|e| format!("the graph is not JSON ({e})"))?;
    validate(&v)
}

/// The git-blob of a file, by the digest gate's own command (`git hash-object --no-filters`, as `digest_gate` runs it).
pub fn blob_of(root: &Path, rel: &str, git: &mut dyn FnMut(&[&str]) -> Result<String, String>) -> Result<String, String> {
    let abs = root.join(rel);
    let out = git(&["hash-object", "--no-filters", &abs.to_string_lossy()])?;
    let id = out.trim();
    if id.len() == 40 && id.chars().all(|c| c.is_ascii_hexdigit()) {
        Ok(id.to_string())
    } else {
        Err(format!("git did not hash {rel}"))
    }
}

/// `git -C <root> …` as the seal and digest gates run it (bounded); exit 0 or an error.
pub fn real_git(root: &Path) -> impl FnMut(&[&str]) -> Result<String, String> + '_ {
    move |a: &[&str]| match crate::mcp::run_git_for_seal(root, a) {
        Ok(o) if o.code == 0 => Ok(o.stdout),
        Ok(o) => Err(format!("git {} exited {}", a.first().unwrap_or(&""), o.code)),
        Err(e) => Err(format!("git could not run: {e}")),
    }
}

/// The registration itself, with every outside fact passed in: the checkout, the lap ledger's text (None = unreadable), the data dir
/// the registry row is appended to, the clock and git. Returns the line the board and the chair are told.
pub fn register_at(
    root: Option<&Path>,
    rel: &str,
    lap_ledger: Option<&str>,
    data: &Path,
    now: u64,
    git: &mut dyn FnMut(&[&str]) -> Result<String, String>,
) -> Result<String, String> {
    let (rel, lap) = lap_of_graph_path(rel)?;
    let root = root.ok_or("no checkout resolves on this machine (~/.consonance.json room_path)")?;
    let text = std::fs::read_to_string(root.join(&rel)).map_err(|_| format!("no readable file at {rel}"))?;
    let graph = parse(&text)?;
    if graph.lap != lap {
        return Err(format!("{rel} names lap {} inside, not {lap}", graph.lap));
    }
    let ledger = lap_ledger.ok_or("the lap ledger could not be read, so the lap cannot be shown open")?;
    let rows: Vec<Value> = ledger.lines().filter_map(|l| serde_json::from_str(l).ok()).collect();
    match crate::lap_holders::lap_state(&rows, &lap) {
        crate::lap_holders::LapState::Open(_) => {}
        crate::lap_holders::LapState::Filed => return Err(format!("lap {lap} is filed, not open")),
        crate::lap_holders::LapState::Unknown => return Err(format!("lap {lap} has no baton row: it is not open")),
    }
    let blob = blob_of(root, &rel, git)?;
    let bytes = text.len() as u64;
    // EXACTLY the seam's shape (O, handback/p-l370-handon-O_2026-12-14.md:46): no other key.
    let row = serde_json::json!({ "lap": lap, "path": rel, "digest": blob, "at": now, "by": "chair" });
    std::fs::create_dir_all(data).map_err(|e| format!("the data dir could not be made ({e})"))?;
    use std::io::Write;
    std::fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(data.join(REGISTRY))
        .and_then(|mut f| f.write_all(format!("{row}\n").as_bytes()))
        .map_err(|e| format!("the registry row could not be written ({e})"))?;
    Ok(format!(
        "register_graph: {lap} {rel} registered, git-blob {blob}, {bytes} bytes, {} node(s), {} edge(s); hand_on refuses it if the file changes",
        graph.nodes.len(),
        graph.edges.len()
    ))
}

/// The registration with the machine's own facts: the room's checkout, `<data>/lap.jsonl`, `<data>/graph-registry.jsonl`.
pub fn register_graph_here(rel: &str, now: u64) -> Result<String, String> {
    let root = crate::repo_root();
    let data = crate::data_dir();
    let ledger = std::fs::read_to_string(data.join("lap.jsonl")).ok();
    let mut git = |a: &[&str]| match root.as_deref() {
        Some(r) => real_git(r)(a),
        None => Err("no checkout".to_string()),
    };
    register_at(root.as_deref(), rel, ledger.as_deref(), &data, now, &mut git)
}

#[cfg(test)]
mod graph_register_tests {
    use super::*;

    const GOOD: &str = r#"{
      "lap": "L370",
      "base": {"C:/w/lighthouse": "912d7bf23"},
      "nodes": [
        {"id": "n1", "pane": "E", "packet": "exo_memory/loop/packet_a.md", "handback": "exo_memory/handback/p-a-E_2026-12-14.md",
         "allow": ["consonance/src-tauri/src/**"], "tests": ["consonance/tools/x.test.js"]},
        {"id": "n2", "pane": "P", "packet": "exo_memory/loop/packet_b.md", "handback": "exo_memory/handback/p-b-P_2026-12-14.md",
         "allow": [], "tests": []}
      ],
      "edges": [{"from": "n1", "to": "n2", "gates": ["digest", "scope", "tests"]}],
      "end": "n2"
    }"#;

    fn good() -> Value {
        serde_json::from_str(GOOD).unwrap()
    }

    fn refused_with(v: Value, want: &str) {
        match validate(&v) {
            Ok(g) => panic!("accepted, expected a refusal naming {want:?}: {g:?}"),
            Err(e) => assert!(e.contains(want), "the refusal {e:?} does not name {want:?}"),
        }
    }

    #[test]
    fn a_graph_in_the_seams_shape_is_read_whole() {
        let g = parse(GOOD).expect("the seam's own shape is refused");
        assert_eq!(g.lap, "L370");
        assert_eq!(g.base, vec![("C:/w/lighthouse".to_string(), "912d7bf23".to_string())]);
        assert_eq!(g.nodes.len(), 2);
        assert_eq!(g.nodes[0].allow, vec!["consonance/src-tauri/src/**"]);
        assert_eq!(g.nodes[0].tests, vec!["consonance/tools/x.test.js"]);
        assert_eq!(g.edges, vec![Edge { from: "n1".into(), to: "n2".into(), gates: vec!["digest".into(), "scope".into(), "tests".into()] }]);
        assert_eq!(g.end, "n2");
    }

    #[test]
    fn an_unknown_key_is_refused_at_every_level_so_no_command_can_ride_in() {
        let mut v = good();
        v["cmd"] = "rm -rf .".into();
        refused_with(v, "unknown key \"cmd\"");
        let mut v = good();
        v["nodes"][0]["cmd"] = "node evil.js".into();
        refused_with(v, "unknown key \"cmd\"");
        let mut v = good();
        v["edges"][0]["run"] = "x".into();
        refused_with(v, "unknown key \"run\"");
    }

    #[test]
    fn a_gate_outside_the_fixed_list_is_refused_as_no_such_gate() {
        let mut v = good();
        v["edges"][0]["gates"] = serde_json::json!(["digest", "node -e 1"]);
        refused_with(v, "no such gate");
        let mut v = good();
        v["edges"][0]["gates"] = serde_json::json!([]);
        refused_with(v, "names no gate");
        let mut v = good();
        v["edges"][0]["gates"] = serde_json::json!(["scope", "scope"]);
        refused_with(v, "twice");
    }

    #[test]
    fn every_name_in_the_fixed_list_is_accepted_on_an_edge() {
        let mut v = good();
        v["edges"][0]["gates"] = serde_json::json!(GATES);
        assert_eq!(validate(&v).unwrap().edges[0].gates.len(), GATES.len());
    }

    #[test]
    fn an_edge_or_end_naming_a_missing_node_is_refused() {
        let mut v = good();
        v["edges"][0]["to"] = "n9".into();
        refused_with(v, "\"n9\", which the graph does not have");
        let mut v = good();
        v["edges"][0]["from"] = "n9".into();
        refused_with(v, "\"n9\", which the graph does not have");
        let mut v = good();
        v["end"] = "n9".into();
        refused_with(v, "\"end\" names node \"n9\"");
    }

    #[test]
    fn a_self_edge_a_repeated_edge_and_a_repeated_node_are_refused() {
        let mut v = good();
        v["edges"][0]["to"] = "n1".into();
        refused_with(v, "to itself");
        let mut v = good();
        let e = v["edges"][0].clone();
        v["edges"].as_array_mut().unwrap().push(e);
        refused_with(v, "repeats the edge");
        let mut v = good();
        v["nodes"][1]["id"] = "n1".into();
        refused_with(v, "named twice");
    }

    #[test]
    fn the_lap_the_base_and_the_pane_must_have_their_shapes() {
        let mut v = good();
        v["lap"] = "lap370".into();
        refused_with(v, "not a lap id");
        let mut v = good();
        v["base"] = serde_json::json!({"C:/w/lighthouse": "main"});
        refused_with(v, "not a commit sha");
        let mut v = good();
        v["base"] = serde_json::json!({});
        refused_with(v, "names no repository");
        let mut v = good();
        v["nodes"][0]["pane"] = "chair".into();
        refused_with(v, "not one capital letter");
        let mut v = good();
        v["nodes"] = serde_json::json!([]);
        refused_with(v, "\"nodes\" is empty");
    }

    #[test]
    fn a_missing_field_or_a_wrong_type_is_refused_not_defaulted() {
        for (ptr, key) in [("/lap", "lap"), ("/end", "end"), ("/nodes/0/handback", "handback"), ("/nodes/0/allow", "allow"), ("/nodes/0/tests", "tests"), ("/edges/0/gates", "gates")] {
            let mut v = good();
            let (parent, last) = ptr.rsplit_once('/').unwrap();
            let p = if parent.is_empty() { &mut v } else { v.pointer_mut(parent).unwrap() };
            p.as_object_mut().unwrap().remove(last);
            refused_with(v, key);
        }
        let mut v = good();
        v["nodes"][0]["allow"] = "consonance/**".into();
        refused_with(v, "\"allow\" list");
        refused_with(serde_json::json!([1, 2]), "not a JSON object");
        assert!(parse("").unwrap_err().contains("not JSON"));
        assert!(parse("{").unwrap_err().contains("not JSON"));
    }

    #[test]
    fn a_path_that_leaves_the_checkout_or_enters_the_private_folder_is_refused() {
        for (field, bad, why) in [
            ("packet", "C:/x/packet.md", "not repo-relative"),
            ("handback", "/abs/h.md", "not repo-relative"),
            ("packet", "exo_memory/../../x.md", "climbs out"),
            ("handback", "consonance/private/third_place/x.md", "private"),
            ("packet", "exo_memory\\loop\\p.md", "backslash"),
            ("packet", "-rf", "starts with -"),
        ] {
            let mut v = good();
            v["nodes"][0][field] = bad.into();
            refused_with(v, why);
        }
        let mut v = good();
        v["nodes"][0]["allow"] = serde_json::json!(["../**"]);
        refused_with(v, "climbs out");
    }

    #[test]
    fn a_test_is_a_test_file_never_a_command() {
        for (bad, why) in [
            ("consonance/tools/x.js", "not a *.test.js"),
            ("consonance/tools/x.test.js && del x", "outside A-Z"),
            ("--eval=1.test.js", "starts with -"),
            ("../x.test.js", "climbs out"),
        ] {
            let mut v = good();
            v["nodes"][0]["tests"] = serde_json::json!([bad]);
            refused_with(v, why);
        }
        for ok in ["a/b.test.js", "a/b.test.cjs", "a/b.test.mjs"] {
            assert_eq!(test_path_problem(ok), None, "{ok} was refused");
        }
    }

    #[test]
    fn only_a_graph_path_in_the_loop_folder_names_a_lap() {
        assert_eq!(lap_of_graph_path("exo_memory/loop/graph_L370.json").unwrap(), ("exo_memory/loop/graph_L370.json".into(), "L370".into()));
        assert_eq!(lap_of_graph_path("exo_memory\\loop\\graph_D716.json").unwrap().1, "D716", "a Windows spelling is the same path");
        for bad in ["exo_memory/loop/graph_L370.md", "exo_memory/graph_L370.json", "exo_memory/loop/graph_x.json", "exo_memory/loop/graph_L37.json", "", "C:/r/exo_memory/loop/graph_L370.json"] {
            assert!(lap_of_graph_path(bad).is_err(), "{bad:?} was taken as a graph path");
        }
    }

    // ── registration ────────────────────────────────────────────────────────────────────────────────────────────────────────────

    static N: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);

    /// A real checkout (git init) holding the graph, and a data dir beside it. Removed on drop.
    fn checkout(graph: &str) -> (crate::test_scratch::Scratch, std::path::PathBuf, std::path::PathBuf) {
        let n = N.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
        let dir = crate::test_scratch::root().join(format!("graph-reg-{}-{}-{n}", std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()));
        let repo = dir.join("repo");
        std::fs::create_dir_all(repo.join("exo_memory/loop")).unwrap();
        std::fs::write(repo.join("exo_memory/loop/graph_L370.json"), graph).unwrap();
        let st = std::process::Command::new("git").args(["init", "-q"]).current_dir(&repo).status().unwrap();
        assert!(st.success(), "git init");
        let data = dir.join("data");
        (crate::test_scratch::Scratch::owning(dir), repo, data)
    }

    const OPEN: &str = r#"{"stage":"chain","lap":"L370","chain":"dispatch","holder":"panes","at":10}"#;
    const FILED: &str = "{\"stage\":\"chain\",\"lap\":\"L370\",\"chain\":\"dispatch\",\"holder\":\"panes\",\"at\":10}\n\
                         {\"stage\":\"chain\",\"lap\":\"L370\",\"chain\":\"filed\",\"at\":20}";

    fn git_blob(repo: &Path, rel: &str) -> String {
        let o = std::process::Command::new("git").args(["hash-object", "--no-filters", rel]).current_dir(repo).output().unwrap();
        String::from_utf8(o.stdout).unwrap().trim().to_string()
    }

    #[test]
    fn registration_writes_exactly_the_seams_row_with_the_files_own_git_blob() {
        let (_s, repo, data) = checkout(GOOD);
        let line = register_at(Some(&repo), "exo_memory/loop/graph_L370.json", Some(OPEN), &data, 1234, &mut real_git(&repo)).expect("refused an open lap");
        let want = git_blob(&repo, "exo_memory/loop/graph_L370.json");
        assert!(line.contains(&want), "the line {line:?} does not carry the file's git-blob {want}");
        let registry = std::fs::read_to_string(data.join(REGISTRY)).unwrap();
        let rows: Vec<Value> = registry.lines().map(|l| serde_json::from_str(l).unwrap()).collect();
        assert_eq!(rows.len(), 1, "{registry}");
        let mut keys: Vec<&str> = rows[0].as_object().unwrap().keys().map(|k| k.as_str()).collect();
        keys.sort();
        assert_eq!(keys, ["at", "by", "digest", "lap", "path"], "the row is not the seam's shape: {registry}");
        assert_eq!(rows[0], serde_json::json!({"lap": "L370", "path": "exo_memory/loop/graph_L370.json", "digest": want, "at": 1234, "by": "chair"}));
    }

    #[test]
    fn a_second_registration_appends_so_the_newest_row_is_last() {
        let (_s, repo, data) = checkout(GOOD);
        register_at(Some(&repo), "exo_memory/loop/graph_L370.json", Some(OPEN), &data, 1, &mut real_git(&repo)).unwrap();
        std::fs::write(repo.join("exo_memory/loop/graph_L370.json"), GOOD.replace("\"end\": \"n2\"", "\"end\": \"n1\"")).unwrap();
        register_at(Some(&repo), "exo_memory/loop/graph_L370.json", Some(OPEN), &data, 2, &mut real_git(&repo)).unwrap();
        let rows: Vec<Value> = std::fs::read_to_string(data.join(REGISTRY)).unwrap().lines().map(|l| serde_json::from_str(l).unwrap()).collect();
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[1]["digest"].as_str().unwrap(), git_blob(&repo, "exo_memory/loop/graph_L370.json"), "the newest row is not last");
        assert_ne!(rows[0]["digest"], rows[1]["digest"]);
    }

    #[test]
    fn a_lap_that_is_filed_unknown_or_unreadable_is_refused_and_nothing_is_recorded() {
        for (ledger, why) in [(Some(FILED), "is filed"), (Some(""), "no baton row"), (None, "could not be read")] {
            let (_s, repo, data) = checkout(GOOD);
            let e = register_at(Some(&repo), "exo_memory/loop/graph_L370.json", ledger, &data, 1, &mut real_git(&repo)).unwrap_err();
            assert!(e.contains(why), "{e:?} does not say {why:?}");
            assert!(!data.join(REGISTRY).exists(), "a refused registration wrote a row");
        }
    }

    #[test]
    fn a_file_whose_lap_is_not_its_names_lap_is_refused() {
        let (_s, repo, data) = checkout(&GOOD.replace("\"lap\": \"L370\"", "\"lap\": \"L371\""));
        let e = register_at(Some(&repo), "exo_memory/loop/graph_L370.json", Some(OPEN), &data, 1, &mut real_git(&repo)).unwrap_err();
        assert!(e.contains("names lap L371 inside, not L370"), "{e}");
    }

    #[test]
    fn an_invalid_graph_or_a_missing_file_or_checkout_is_refused_and_nothing_is_recorded() {
        let (_s, repo, data) = checkout(&GOOD.replace("\"digest\"", "\"sh\""));
        let e = register_at(Some(&repo), "exo_memory/loop/graph_L370.json", Some(OPEN), &data, 1, &mut real_git(&repo)).unwrap_err();
        assert!(e.contains("no such gate"), "{e}");
        let e = register_at(Some(&repo), "exo_memory/loop/graph_L371.json", Some(OPEN), &data, 1, &mut real_git(&repo)).unwrap_err();
        assert!(e.contains("no readable file"), "{e}");
        let e = register_at(None, "exo_memory/loop/graph_L370.json", Some(OPEN), &data, 1, &mut real_git(&repo)).unwrap_err();
        assert!(e.contains("no checkout"), "{e}");
        assert!(!data.join(REGISTRY).exists());
    }

    #[test]
    fn git_output_that_is_not_a_blob_id_is_refused_never_recorded_as_a_digest() {
        for out in ["fatal: not a git repository", "", "ce013625030ba8dba906f756967f9e9ca39446", "ce013625030ba8dba906f756967f9e9ca394464z"] {
            let e = blob_of(Path::new("C:/w"), "exo_memory/loop/graph_L370.json", &mut |_| Ok(out.to_string())).unwrap_err();
            assert!(e.contains("git did not hash"), "{out:?} was taken as a digest: {e}");
        }
        let e = blob_of(Path::new("C:/w"), "x", &mut |_| Err("git could not run: x".to_string())).unwrap_err();
        assert!(e.contains("could not run"), "{e}");
    }
}
