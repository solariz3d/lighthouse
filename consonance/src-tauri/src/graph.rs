//! L370 piece 2 (O): `hand_on`, the one pane verb whose destination comes from a REGISTERED FILE, not from the ADDRESS_TABLE
//! (plan_graph_workchain_2026-12-14.md, C's amendment (b): the table stays as it is; this verb has its own guard and tests).
//!
//! A pane that finishes a graph node calls `hand_on(<its hand-back path>)`. The app, not a seat:
//!   1. finds the registered graph that names this pane's node by that hand-back (`<data>/graph-registry.jsonl`, piece 1's record),
//!      and REFUSES when the graph's digest changed since registration, when its lap is not open, or when no graph names it;
//!   2. finds the one edge out of that node and runs its gates through `run_gate` (piece 3's fixed list; a stub here, failing closed);
//!   3. GREEN: delivers the next node's packet labelled `[graph:<lap> <from>→<to>]` (queued behind the pane's turn, never Esc-cut,
//!      no `with_order_note`: it is not an order), posts the board, writes the `graph-edge` row, and retires the sender as a
//!      delivered hand-back does (`retire_after_ring`, else `cut_at_handback_after_ring`);
//!   4. RED, or no edge: rings MAIN with the gate output, then writes the `graph-edge` row (ok false) and the `handbacks-in` row
//!      that moves the baton to the chair (`--by panes`), so MAIN's replan is not refused out of turn (amendment (d)).
//!   5. THE END node (L377): no gates; the app hands it on to Harmonia, the lander, with every node's hand-back (`end_ring`,
//!      through the builder's own ring executor), retires the sender, and writes the `graph-edge` row to harmonia; Harmonia not
//!      awake rings MAIN red with that reason. Harmonia's landing then rings the librarian.
//! The pane cannot pick the destination: it names only its own hand-back. The seams are fixed in plan_graph_build_2026-12-14-D.md.
//!
//! The gates and the delivery run on their own thread after the reply: the chair actuator is one serial loop and its caller waits
//! 15 s, and a `tests` gate runs for minutes. The pane is told "accepted"; the outcome goes to the board and the ledger.

use serde::Deserialize;
use std::collections::{BTreeMap, HashSet};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

/// Where piece 1's `register_graph` records each registration, under the data dir. The newest row per lap wins.
pub const REGISTRY: &str = "graph-registry.jsonl";

#[derive(Debug, Clone, Deserialize, PartialEq)]
pub struct Node {
    pub id: String,
    pub pane: String,
    pub packet: String,
    pub handback: String,
    #[serde(default)]
    pub allow: Vec<String>,
    #[serde(default)]
    pub tests: Vec<String>,
}

#[derive(Debug, Clone, Deserialize, PartialEq)]
pub struct Edge {
    pub from: String,
    pub to: String,
    #[serde(default)]
    pub gates: Vec<String>,
}

#[derive(Debug, Clone, Deserialize, PartialEq)]
pub struct Graph {
    pub lap: String,
    #[serde(default)]
    pub base: BTreeMap<String, String>,
    pub nodes: Vec<Node>,
    pub edges: Vec<Edge>,
    pub end: String,
}

/// What `hand_on` relies on, checked here; the full schema is piece 1's (`register_graph` validates it at registration).
pub fn parse_graph(text: &str) -> Result<Graph, String> {
    let g: Graph = serde_json::from_str(text).map_err(|e| format!("the graph file is not a graph ({e})"))?;
    if g.lap.trim().is_empty() {
        return Err("the graph names no lap".to_string());
    }
    let mut ids = HashSet::new();
    for n in &g.nodes {
        if n.id.trim().is_empty() || !ids.insert(n.id.as_str()) {
            return Err(format!("node id {:?} is empty or repeated", n.id));
        }
    }
    if !ids.contains(g.end.as_str()) {
        return Err(format!("the end node {:?} is not a node", g.end));
    }
    Ok(g)
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Registration {
    pub lap: String,
    pub path: String,
    pub digest: String,
}

/// The registry's rows, the newest per lap, newest first. A row missing a field is skipped (it registered nothing).
pub fn registrations(text: &str) -> Vec<Registration> {
    let mut seen = HashSet::new();
    let mut out = Vec::new();
    for line in text.lines().rev() {
        let Ok(v) = serde_json::from_str::<serde_json::Value>(line) else { continue };
        let get = |k: &str| v.get(k).and_then(|x| x.as_str()).map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
        let (Some(lap), Some(path), Some(digest)) = (get("lap"), get("path"), get("digest")) else { continue };
        if seen.insert(lap.clone()) {
            out.push(Registration { lap, path, digest });
        }
    }
    out
}

/// Forward slashes, no leading `./`, compared without case (Windows paths).
pub fn norm(p: &str) -> String {
    p.trim().replace('\\', "/").trim_start_matches("./").to_ascii_lowercase()
}

/// The same file named two ways: equal, or one is the other with more leading directories (`handback/x.md` and
/// `C:/…/lighthouse/exo_memory/handback/x.md`). Cut only at a `/`, so `xhandback/x.md` is not `handback/x.md`.
pub fn same_path(a: &str, b: &str) -> bool {
    let (a, b) = (norm(a), norm(b));
    if a.is_empty() || b.is_empty() {
        return false;
    }
    a == b || a.ends_with(&format!("/{b}")) || b.ends_with(&format!("/{a}"))
}

/// What the found node does next.
#[derive(Debug, Clone, PartialEq)]
pub enum Ready {
    /// the end node: the app hands it on to Harmonia, the lander (`end_ring`), with every node's hand-back
    End,
    /// no edge to take: MAIN replans
    NoEdge { why: String },
    /// the one edge out of the node, by its index in `graph.edges`
    Edge { edge: usize },
}

#[derive(Debug, Clone, PartialEq)]
pub struct Prepared {
    pub reg: Registration,
    pub graph: Graph,
    /// the from-node's id
    pub from: String,
    pub ready: Ready,
}

/// Step 1, before the reply: which registered graph names this pane's node by this hand-back, and what the node does next.
/// `read` reads a graph file by its registered path; `digest` hashes it now; `lap_open` reads the ledger. Err is the refusal.
pub fn prepare(
    regs: &[Registration],
    read: &dyn Fn(&str) -> Result<String, String>,
    digest: &dyn Fn(&str) -> Result<String, String>,
    lap_open: &dyn Fn(&str) -> bool,
    letter: &str,
    handback: &str,
) -> Result<Prepared, String> {
    if regs.is_empty() {
        return Err("no graph is registered (graph-registry.jsonl is empty or missing): this is not a graph lap — ring the chair with call_chair".to_string());
    }
    let mut why: Vec<String> = Vec::new();
    let mut found: Vec<(Registration, Graph, String)> = Vec::new();
    for r in regs {
        let now = match digest(&r.path) {
            Ok(d) => d,
            Err(e) => {
                why.push(format!("lap {}: {} could not be hashed ({e})", r.lap, r.path));
                continue;
            }
        };
        if !now.trim().eq_ignore_ascii_case(r.digest.trim()) {
            why.push(format!("lap {}: {} CHANGED since it was registered ({} registered, {} now); the chair registers it again", r.lap, r.path, r.digest, now.trim()));
            continue;
        }
        let g = match read(&r.path).and_then(|t| parse_graph(&t)) {
            Ok(g) => g,
            Err(e) => {
                why.push(format!("lap {}: {}: {e}", r.lap, r.path));
                continue;
            }
        };
        if g.lap != r.lap {
            why.push(format!("lap {}: {} says it is lap {}", r.lap, r.path, g.lap));
            continue;
        }
        let Some(node) = g.nodes.iter().find(|n| same_path(&n.handback, handback)) else { continue };
        if !node.pane.trim().eq_ignore_ascii_case(letter.trim()) {
            why.push(format!("lap {}: node {} is pane {}'s, not {letter}'s", r.lap, node.id, node.pane));
            continue;
        }
        if !lap_open(&r.lap) {
            why.push(format!("lap {} is not open (filed, or not in the ledger)", r.lap));
            continue;
        }
        let id = node.id.clone();
        found.push((r.clone(), g, id));
    }
    if found.len() > 1 {
        let laps: Vec<&str> = found.iter().map(|(r, _, _)| r.lap.as_str()).collect();
        return Err(format!("refused: {} registered graphs name this hand-back ({}); the chair says which", found.len(), laps.join(", ")));
    }
    let Some((reg, graph, from)) = found.pop() else {
        let tail = if why.is_empty() { String::new() } else { format!(": {}", why.join("; ")) };
        return Err(format!("refused: no open registered graph names {handback} as pane {letter}'s hand-back{tail}"));
    };
    let ready = if graph.end == from {
        Ready::End
    } else {
        let out: Vec<usize> = graph.edges.iter().enumerate().filter(|(_, e)| e.from == from).map(|(i, _)| i).collect();
        match out.as_slice() {
            [] => Ready::NoEdge { why: format!("no edge from {from}") },
            [i] if graph.nodes.iter().any(|n| n.id == graph.edges[*i].to) => Ready::Edge { edge: *i },
            [i] => Ready::NoEdge { why: format!("the edge from {from} goes to {:?}, which is not a node", graph.edges[*i].to) },
            many => Ready::NoEdge { why: format!("{} edges from {from}: a node hands on along one edge", many.len()) },
        }
    };
    Ok(Prepared { reg, graph, from, ready })
}

/// The gate runner's context (the seam): the graph, the edge, the from-node and its hand-back path.
pub struct GateCtx<'a> {
    pub graph: &'a Graph,
    pub edge: &'a Edge,
    pub node: &'a Node,
    pub handback: &'a str,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GateResult {
    pub ok: bool,
    pub name: String,
    pub out: String,
}

/// PIECE 3'S SEAM. L370 landing (pane P, D): O's stub body is replaced by E's adapter (handback/p-l370-gates-E_2026-12-14.md §2):
/// the gate runs from piece 3's fixed compiled list (`graph_gates::run_gate`), which answers an unknown name red, "no such gate".
pub fn run_gate(name: &str, ctx: &GateCtx) -> GateResult {
    let r = crate::graph_gates::run_gate(name, &gate_input(ctx));
    GateResult { ok: r.ok, name: r.name, out: r.out }
}

/// E's adapter, as a function so its mapping is tested on its own (`the_gate_input_carries_the_graph_the_node_and_the_onward_paths`).
/// The onward paths are the edge's TO node's packet and hand-back (what the delivery carries next).
pub(crate) fn gate_input(ctx: &GateCtx) -> crate::graph_gates::GateInput {
    let next = ctx.graph.nodes.iter().find(|n| n.id == ctx.edge.to);
    crate::graph_gates::GateInput {
        lap: ctx.graph.lap.clone(),
        base: ctx.graph.base.iter().map(|(r, s)| (r.clone(), s.clone())).collect(),
        node_id: ctx.node.id.clone(),
        pane: ctx.node.pane.clone(),
        node_handback: ctx.node.handback.clone(),
        allow: ctx.node.allow.clone(),
        tests: ctx.node.tests.clone(),
        handback: ctx.handback.to_string(),
        onward: next.map(|n| vec![n.packet.clone(), n.handback.clone()]).unwrap_or_default(),
    }
}

/// Step 2, on the thread: every gate of the edge, in order, all run (the red output names each one). Green only when there is at
/// least one gate and every gate is ok: an edge with no gates is not run green.
pub fn run_edge(p: &Prepared, handback: &str, gate: &dyn Fn(&str, &GateCtx) -> GateResult) -> (bool, Vec<GateResult>) {
    let Ready::Edge { edge } = p.ready else { return (false, Vec::new()) };
    let e = &p.graph.edges[edge];
    let Some(node) = p.graph.nodes.iter().find(|n| n.id == p.from) else { return (false, Vec::new()) };
    let ctx = GateCtx { graph: &p.graph, edge: e, node, handback };
    let results: Vec<GateResult> = e.gates.iter().map(|g| gate(g, &ctx)).collect();
    let ok = !results.is_empty() && results.iter().all(|r| r.ok);
    (ok, results)
}

/// The system label on a graph delivery: `[graph:<lap> <from>→<to>]`, node ids.
pub fn label(lap: &str, from: &str, to: &str) -> String {
    format!("[graph:{lap} {from}→{to}]")
}

/// What the next pane receives. The packet path is made absolute against the repository so the pane's map reader finds it.
pub fn packet_message(lap: &str, from: &Node, to: &Node, root: Option<&Path>) -> String {
    let abs = |p: &str| match root {
        Some(r) if !Path::new(p).is_absolute() => r.join(p).display().to_string(),
        _ => p.to_string(),
    };
    format!(
        "{} Your packet: {}. The step before yours handed back {}. When you finish, write your hand-back to {} and call hand_on with that path.",
        label(lap, &from.id, &to.id),
        abs(&to.packet),
        abs(&from.handback),
        to.handback
    )
}

/// What MAIN receives on red: the gate output, whole, under the label to MAIN.
pub fn red_message(lap: &str, from: &str, letter: &str, handback: &str, why: &str, results: &[GateResult]) -> String {
    let mut s = format!("{} RED — pane {letter}'s hand-back {handback} was not handed on: {why}.", label(lap, from, "MAIN"));
    for r in results {
        s.push_str(&format!("\n  gate {}: {} — {}", r.name, if r.ok { "green" } else { "RED" }, r.out.trim()));
    }
    s.push_str("\nThe baton is the chair's: replan (a new registered graph, or a dispatch).");
    s
}

/// The end node's receiver in the label, and its name in the `graph-edge` row's `to`.
pub const END_TO: &str = "Harmonia";
pub const END_ROW_TO: &str = "harmonia";

/// What Harmonia, the lander, receives at a graph's end: every node's hand-back in the graph's order (absolute against the
/// repository, forward slashes, so a reader finds the name after `handback/`), the graph's base, and a NEXT line.
pub fn end_message(lap: &str, g: &Graph, from: &str, root: Option<&Path>) -> String {
    let abs = |p: &str| match root {
        Some(r) if !Path::new(p).is_absolute() => r.join(p).display().to_string().replace('\\', "/"),
        _ => p.replace('\\', "/"),
    };
    let mut s = format!("{} Lap {lap}'s graph reached its end node, {from}: it is yours to land. Every node's hand-back, in the graph's order:", label(lap, from, END_TO));
    for n in &g.nodes {
        s.push_str(&format!("\n  {} (pane {}): {}", n.id, n.pane.trim().to_ascii_uppercase(), abs(&n.handback)));
    }
    for (repo, sha) in &g.base {
        s.push_str(&format!("\nBASE: {repo} {sha}"));
    }
    s.push_str(&format!("\nNEXT: {END_TO} land lap {lap} when every hand-back above is read"));
    s
}

/// What the end ring's reply (`pane_call_librarian_exec`'s own words) means here.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum EndRing {
    /// written into Harmonia's pane; the exec retired the sender
    Delivered,
    /// in Harmonia's inbox, behind its turn or its respawn
    Queued,
    /// nothing was written (Harmonia not awake, its child exited, no row): MAIN is rung red with these words
    Refused(String),
}

pub fn end_outcome(reply: &str) -> EndRing {
    let low = reply.to_ascii_lowercase();
    if low.contains("not delivered") || low.contains("nothing was delivered") || low.starts_with("delivery failed") {
        EndRing::Refused(reply.to_string())
    } else if low.starts_with("queued for") || low.contains(" waiting for ") {
        EndRing::Queued
    } else {
        EndRing::Delivered
    }
}

pub fn edge_row(lap: &str, from: &str, to: Option<&str>, gates: &[String], ok: bool, at: u64, digest: &str) -> serde_json::Value {
    serde_json::json!({ "lap": lap, "stage": "chain", "chain": "graph-edge", "from": from, "to": to, "gates": gates, "ok": ok, "at": at, "by": "app", "digest": digest })
}

/// The existing chain row that hands the baton to the chair, written by the app for the panes (`lap-row.js --stage <lap>
/// handbacks-in --holder chair --by panes`), after its ring to MAIN went out (`gate: rung`).
pub fn red_baton_row(lap: &str, note: &str, at: u64) -> serde_json::Value {
    serde_json::json!({ "lap": lap, "stage": "chain", "chain": "handbacks-in", "holder": "chair", "at": at, "to": null, "note": note, "by": "panes", "gate": "rung" })
}

/// A node already handed on GREEN under this registration (same lap, node and digest): a second call delivers nothing.
pub fn already_green(ledger: &str, lap: &str, from: &str, digest: &str) -> bool {
    ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()).any(|v| {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str()).map(|x| x.to_string());
        s("chain").as_deref() == Some("graph-edge")
            && s("lap").as_deref() == Some(lap)
            && s("from").as_deref() == Some(from)
            && s("digest").as_deref() == Some(digest)
            && v.get("ok").and_then(|x| x.as_bool()) == Some(true)
    })
}

/// Append one row to a jsonl ledger (one write, so a line is never split by another writer's).
pub fn append_row(path: &Path, row: &serde_json::Value) -> Result<(), String> {
    use std::io::Write;
    let line = format!("{row}\n");
    std::fs::OpenOptions::new().create(true).append(true).open(path).and_then(|mut f| f.write_all(line.as_bytes())).map_err(|e| e.to_string())
}

/// The (lap, node) pairs being handed on now: a second call for the same node while the first runs is refused.
static IN_FLIGHT: Mutex<Option<HashSet<String>>> = Mutex::new(None);

fn claim(key: &str) -> bool {
    let mut g = IN_FLIGHT.lock().unwrap_or_else(|p| p.into_inner());
    g.get_or_insert_with(HashSet::new).insert(key.to_string())
}

fn unclaim(key: &str) {
    let mut g = IN_FLIGHT.lock().unwrap_or_else(|p| p.into_inner());
    if let Some(s) = g.as_mut() {
        s.remove(key);
    }
}

fn now_ms() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

fn preview(text: &str) -> String {
    let mut p: String = text.chars().take(110).collect();
    if text.chars().count() > 110 {
        p.push('…');
    }
    p
}

/// THE ACTUATOR (main.rs's chair loop calls it for `ChairCmd::HandOn`). Step 1 here, the rest on its own thread.
pub(crate) fn hand_on_exec(app: &tauri::AppHandle, from: Option<&str>, handback: &str) -> String {
    let Some(letter) = from.filter(|l| !l.is_empty()).map(|l| l.to_ascii_uppercase()) else {
        let out = "your mount carries no letter — connect through your lettered mcp config; an unnamed hand_on is not run".to_string();
        crate::chair_audit(app, format!("hand_on REFUSED — {out}"));
        return out;
    };
    let root = crate::repo_root();
    let resolve = |p: &str| -> PathBuf {
        match &root {
            Some(r) if !Path::new(p).is_absolute() => r.join(p),
            _ => PathBuf::from(p),
        }
    };
    if !resolve(handback).is_file() {
        let out = format!("refused: {handback} is not a file — write your hand-back first, then hand it on");
        crate::chair_audit(app, format!("hand_on {letter} REFUSED — {out}"));
        return out;
    }
    let data = crate::data_dir();
    let regs = registrations(&std::fs::read_to_string(data.join(REGISTRY)).unwrap_or_default());
    let read = |p: &str| std::fs::read_to_string(resolve(p)).map_err(|e| e.to_string());
    let digest = |p: &str| match &root {
        Some(r) => crate::git_out(r, &["hash-object", "--no-filters", &resolve(p).display().to_string()], std::time::Duration::from_secs(10)),
        None => Err("no repository root".to_string()),
    };
    let lap_open = |lap: &str| matches!(crate::chain_lap_state(lap), Some(crate::lap_holders::LapState::Open(_)));
    let p = match prepare(&regs, &read, &digest, &lap_open, &letter, handback) {
        Ok(p) => p,
        Err(e) => {
            crate::chair_audit(app, format!("hand_on {letter} REFUSED — {e}"));
            return e;
        }
    };
    let lap = p.reg.lap.clone();
    let ledger = std::fs::read_to_string(data.join("lap.jsonl")).unwrap_or_default();
    if already_green(&ledger, &lap, &p.from, &p.reg.digest) {
        let out = format!("refused: lap {lap} {} was already handed on green under this registration; nothing is delivered twice", p.from);
        crate::chair_audit(app, format!("hand_on {letter} REFUSED — {out}"));
        return out;
    }
    let key = format!("{lap}/{}", p.from);
    if !claim(&key) {
        let out = format!("refused: lap {lap} {} is being handed on now (an earlier call is running its gates)", p.from);
        crate::chair_audit(app, format!("hand_on {letter} REFUSED — {out}"));
        return out;
    }
    let to = match &p.ready {
        Ready::Edge { edge } => p.graph.edges[*edge].to.clone(),
        Ready::End => END_TO.to_string(),
        _ => "MAIN".to_string(),
    };
    let reply = if p.ready == Ready::End {
        crate::chair_audit(app, format!("hand_on {letter}: lap {lap} {}→{to} accepted; the end node, handed to the lander", p.from));
        format!(
            "handed to {END_TO}: lap {lap} {}→{to}. This is the end node: the app rings {END_TO} (the lander) now with every node's \
             hand-back and retires this session; if {END_TO} is not awake, MAIN is rung red with that reason. The outcome goes to the \
             board. Nothing more is owed from you.",
            p.from
        )
    } else {
        crate::chair_audit(app, format!("hand_on {letter}: lap {lap} {}→{to} accepted; gates running", p.from));
        format!(
            "accepted: lap {lap} {}→{to}. The edge's gates run now; on green the next pane gets its packet and this session is retired, \
             on red MAIN is rung with the gate output. The outcome goes to the board. Nothing more is owed from you on this node.",
            p.from
        )
    };
    let (a, hb) = (app.clone(), handback.to_string());
    std::thread::spawn(move || {
        // L370 piece 5 (C's §4.1): a `premise_disputed:` in this hand-back goes to MAIN as its own counted back-edge, with the
        // registered graph's lap (two open pane-held laps cannot be told apart from the ledger). A dispute is not a replan, so the
        // edge still runs. Once per accepted node, after the claim. L377: the end node too, here and only here, because its ring
        // to Harmonia is made with `route` false (it carries every node's hand-back, and the earlier ones were routed at their edges).
        // forward slashes: premise::handback_names finds the name after `handback/`, which a Windows absolute path would not carry
        crate::route_premise_on(&a, &letter, &hb.replace('\\', "/"), Some(&p.reg.lap));
        if p.ready == Ready::End {
            end_ring(&a, &letter, &hb, &p, root.as_deref());
        } else {
            finish(&a, &letter, &hb, &p, root.as_deref());
        }
        unclaim(&key);
    });
    reply
}

/// Steps 2-4, on the thread.
fn finish(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    let (ok, results) = match &p.ready {
        Ready::Edge { .. } => run_edge(p, handback, &run_gate),
        _ => (false, Vec::new()),
    };
    let edge = match &p.ready {
        Ready::Edge { edge } => Some(&p.graph.edges[*edge]),
        _ => None,
    };
    let why = match (&p.ready, ok) {
        (Ready::NoEdge { why }, _) => why.clone(),
        (_, true) => String::new(),
        _ if results.is_empty() => "the edge has no gates, and an edge with no gates is not run green".to_string(),
        _ => format!("{} of {} gates red", results.iter().filter(|r| !r.ok).count(), results.len()),
    };
    if ok {
        let e = edge.expect("green has an edge");
        match deliver(app, lap, p, e, root) {
            Ok(how) => {
                let _ = append_row(&crate::data_dir().join("lap.jsonl"), &edge_row(lap, &p.from, Some(&e.to), &e.gates, true, now_ms(), &p.reg.digest));
                crate::chair_audit(app, format!("hand_on {letter}: {} green [{}] -> pane {} {how}", label(lap, &p.from, &e.to), e.gates.join(", "), node_pane(p, &e.to)));
                let ring = format!("hand_on {}", norm(handback));
                if !crate::retire_after_ring(app, letter, &ring) {
                    crate::cut_at_handback_after_ring(app, letter, &ring);
                }
                return;
            }
            Err(e2) => {
                red(app, letter, handback, p, edge, &format!("the gates were green but the packet was not delivered: {e2}"), &results);
                return;
            }
        }
    }
    red(app, letter, handback, p, edge, &why, &results);
}

/// THE END (L377, his flow: the librarian, the chair, the builders, Harmonia, the librarian), on the thread. The end node is handed
/// on as any node is, to Harmonia, the lander: the app makes the builder's own ring (`pane_call_librarian_exec`, whose destination is
/// row 2 of the table and whose door is its own `ring_door`), with `route` false because `hand_on_exec` routed this node's dispute.
/// Refused (Harmonia not awake, its child exited): MAIN is rung red with the exec's words, never a silent drop. Delivered or
/// queued: the `graph-edge` row (ok, to harmonia), which refuses a second `hand_on`. A delivered ring retired the sender in the
/// exec; the exec retires only a delivered one, so a ring queued behind Harmonia's turn retires it here, as `finish` retires a
/// sender whose next packet was queued.
fn end_ring(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    let text = end_message(lap, &p.graph, &p.from, root);
    let reply = crate::pane_call_librarian_exec(app, Some(letter), &text, false);
    let how = end_outcome(&reply);
    match &how {
        EndRing::Refused(why) => red(app, letter, handback, p, None, &format!("the end ring to {END_TO} was refused: {why}"), &[]),
        EndRing::Delivered | EndRing::Queued => {
            let _ = append_row(&crate::data_dir().join("lap.jsonl"), &edge_row(lap, &p.from, Some(END_ROW_TO), &[], true, now_ms(), &p.reg.digest));
            crate::chair_audit(app, format!("hand_on {letter}: {} {reply}", label(lap, &p.from, END_TO)));
        }
    }
    match how {
        EndRing::Queued => {
            if !crate::retire_after_ring(app, letter, &text) {
                crate::cut_at_handback_after_ring(app, letter, &text);
            }
        }
        EndRing::Delivered | EndRing::Refused(_) => {}
    }
}

fn node_pane(p: &Prepared, id: &str) -> String {
    p.graph.nodes.iter().find(|n| n.id == id).map(|n| n.pane.to_ascii_uppercase()).unwrap_or_default()
}

/// Green: the next node's packet, through the same doors a dispatch takes (a pending cut holds it, a cold large listed pane is cut
/// first, a busy pane queues it), with the graph label and without the order note. Ok(how it went) once delivered or queued.
fn deliver(app: &tauri::AppHandle, lap: &str, p: &Prepared, e: &Edge, root: Option<&Path>) -> Result<String, String> {
    use tauri::Manager;
    let from = p.graph.nodes.iter().find(|n| n.id == p.from).ok_or("the from-node vanished")?;
    let to = p.graph.nodes.iter().find(|n| n.id == e.to).ok_or("the to-node vanished")?;
    let want = to.pane.trim().to_ascii_uppercase();
    let tid = crate::read_letters().into_iter().find(|(_, l)| l.eq_ignore_ascii_case(&want)).map(|(id, _)| id)
        .ok_or_else(|| format!("no pane has the letter {want}"))?;
    let panes = app.state::<crate::Panes>();
    if !panes.0.lock().unwrap().contains_key(&tid) {
        return Err(format!("pane {want} is not awake"));
    }
    let role = app.state::<crate::PaneRoles>().0.lock().unwrap().get(&tid).cloned().unwrap_or_else(|| "human".to_string());
    crate::chair_target_guard(&tid, &role).map_err(|e| format!("pane {want}: {e}"))?;
    let text = packet_message(lap, from, to, root);
    let msg = crate::with_send_stamp(&text, chrono::Utc::now());
    let pv = preview(&text);
    if let Some(held) = crate::hold_for_pending_cut(app, &tid, &msg, &pv) {
        return Ok(format!("held for a pending cut ({held})"));
    }
    if let Some(held) = crate::cut_before_dispatch(app, &tid, &msg, &pv) {
        return Ok(format!("held for a cut before dispatch ({held})"));
    }
    if let Some(queued) = crate::gate_or_queue(app, &tid, &msg, &pv) {
        return Ok(format!("queued ({queued})"));
    }
    let cap = crate::capture_path(&tid);
    let before = std::fs::metadata(&cap).map(|m| m.len()).unwrap_or(0);
    let submit = crate::inject_to_pane(&panes, &tid, &msg, &app.state::<crate::PaneEmus>())?;
    let receipt = crate::delivery_receipt(crate::await_render(&cap, before, &crate::receipt_needle(&text), &crate::receipt_needle_tail(&text)), submit);
    // C's §4: the counted row in the one shape, so lap-row's gate and the chip count a direct edge (the drain writes a queued one)
    crate::chair_audit(app, crate::graph_delivery_row(false, lap, &p.from, &e.to, &want, &format!("{receipt:?}"), &pv));
    Ok(format!("delivered [{receipt:?}]"))
}

/// Red or no edge: MAIN is rung with the output; once the ring went out (delivered or queued) the graph-edge row (ok false) and the
/// baton row are written. If MAIN cannot be reached, the board says so and the baton is not moved.
fn red(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, edge: Option<&Edge>, why: &str, results: &[GateResult]) {
    use tauri::Manager;
    let lap = p.reg.lap.as_str();
    let text = red_message(lap, &p.from, letter, handback, why, results);
    let msg = crate::with_send_stamp(&text, chrono::Utc::now());
    let pv = preview(&text);
    let panes = app.state::<crate::Panes>();
    // L370 piece 8: a chair being started again at lap close is out of the pane map for a second or two; its ring is held, not refused
    let door = crate::ring_door(panes.0.lock().unwrap().contains_key(crate::MAIN_SID), crate::respawning(crate::MAIN_SID));
    let rung: Result<String, String> = if door == crate::RingDoor::Refuse {
        Err("the Main orchestrator is not awake".to_string())
    } else if let Some(queued) = crate::hold_for_respawn(app, door, crate::MAIN_SID, &msg, &pv).or_else(|| crate::gate_or_queue(app, crate::MAIN_SID, &msg, &pv)) {
        Ok(format!("queued ({queued})"))
    } else {
        let cap = crate::capture_path(crate::MAIN_SID);
        let before = std::fs::metadata(&cap).map(|m| m.len()).unwrap_or(0);
        crate::inject_to_pane(&panes, crate::MAIN_SID, &msg, &app.state::<crate::PaneEmus>()).map(|submit| {
            let r = crate::delivery_receipt(crate::await_render(&cap, before, &crate::receipt_needle(&text), &crate::receipt_needle_tail(&text)), submit);
            // C's §4: the red ring's counted row in the one shape (the drain writes a queued one)
            crate::chair_audit(app, crate::graph_delivery_row(true, lap, &p.from, "MAIN", letter, &format!("{r:?}"), &pv));
            format!("delivered [{r:?}]")
        })
    };
    match rung {
        Ok(how) => {
            let ledger = crate::data_dir().join("lap.jsonl");
            let gates: Vec<String> = edge.map(|e| e.gates.clone()).unwrap_or_default();
            let _ = append_row(&ledger, &edge_row(lap, &p.from, edge.map(|e| e.to.as_str()), &gates, false, now_ms(), &p.reg.digest));
            let _ = append_row(&ledger, &red_baton_row(lap, &format!("graph red: {} {}: {why}", p.from, letter), now_ms()));
            crate::chair_audit(app, format!("hand_on {letter}: {} RED ({why}) -> Main {how}; the baton is the chair's", label(lap, &p.from, "MAIN")));
        }
        Err(e) => {
            crate::chair_audit(app, format!("hand_on {letter}: {} RED ({why}) and MAIN was NOT rung ({e}); the baton is not moved", label(lap, &p.from, "MAIN")));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const G: &str = r#"{"lap":"D900","base":{"C:/r":"abc"},
      "nodes":[{"id":"n1","pane":"C","packet":"exo_memory/loop/p1.md","handback":"exo_memory/handback/h1.md","allow":["a/*"],"tests":["t.js"]},
               {"id":"n2","pane":"O","packet":"exo_memory/loop/p2.md","handback":"exo_memory/handback/h2.md"},
               {"id":"n3","pane":"A","packet":"exo_memory/loop/p3.md","handback":"exo_memory/handback/h3.md"}],
      "edges":[{"from":"n1","to":"n2","gates":["digest","scope"]},{"from":"n2","to":"n3","gates":["tests"]}],
      "end":"n3"}"#;

    fn reg(lap: &str, digest: &str) -> Registration {
        Registration { lap: lap.to_string(), path: format!("exo_memory/loop/graph_{lap}.json"), digest: digest.to_string() }
    }
    fn prep(regs: &[Registration], graph: &str, now: &str, open: bool, letter: &str, hb: &str) -> Result<Prepared, String> {
        let g = graph.to_string();
        let n = now.to_string();
        prepare(regs, &|_| Ok(g.clone()), &|_| Ok(n.clone()), &|_| open, letter, hb)
    }
    fn green(_: &str, _: &GateCtx) -> GateResult {
        GateResult { ok: true, name: "x".into(), out: "ok".into() }
    }

    #[test]
    fn a_registered_graph_finds_the_pane_node_and_its_one_edge() {
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", "exo_memory/handback/h1.md").unwrap();
        assert_eq!((p.from.as_str(), &p.ready), ("n1", &Ready::Edge { edge: 0 }));
    }

    #[test]
    fn the_hand_back_is_found_by_any_spelling_of_its_path() {
        for hb in ["C:\\Users\\x\\lighthouse\\exo_memory\\handback\\h1.md", "handback/h1.md", "./exo_memory/handback/H1.md"] {
            assert!(prep(&[reg("D900", "d1")], G, "d1", true, "c", hb).is_ok(), "{hb}");
        }
        assert!(!same_path("exo_memory/xhandback/h1.md", "handback/h1.md"), "cut only at a slash");
        assert!(!same_path("", "handback/h1.md"));
    }

    #[test]
    fn a_graph_whose_digest_changed_since_registration_is_refused() {
        let e = prep(&[reg("D900", "d1")], G, "d2", true, "C", "exo_memory/handback/h1.md").unwrap_err();
        assert!(e.contains("CHANGED since it was registered"), "{e}");
    }

    #[test]
    fn a_graph_whose_lap_is_not_open_is_refused() {
        let e = prep(&[reg("D900", "d1")], G, "d1", false, "C", "exo_memory/handback/h1.md").unwrap_err();
        assert!(e.contains("is not open"), "{e}");
    }

    #[test]
    fn no_registration_refuses_and_says_this_is_not_a_graph_lap() {
        let e = prep(&[], G, "d1", true, "C", "exo_memory/handback/h1.md").unwrap_err();
        assert!(e.contains("no graph is registered"), "{e}");
    }

    #[test]
    fn a_pane_cannot_hand_on_another_pane_node() {
        let e = prep(&[reg("D900", "d1")], G, "d1", true, "O", "exo_memory/handback/h1.md").unwrap_err();
        assert!(e.contains("is pane C's, not O's"), "{e}");
    }

    #[test]
    fn a_hand_back_no_node_names_is_refused() {
        let e = prep(&[reg("D900", "d1")], G, "d1", true, "C", "exo_memory/handback/other.md").unwrap_err();
        assert!(e.starts_with("refused: no open registered graph names"), "{e}");
    }

    #[test]
    fn a_graph_file_that_says_another_lap_than_its_registration_is_refused() {
        let e = prep(&[reg("D901", "d1")], G, "d1", true, "C", "exo_memory/handback/h1.md").unwrap_err();
        assert!(e.contains("says it is lap D900"), "{e}");
    }

    #[test]
    fn two_open_graphs_naming_one_hand_back_are_refused_as_ambiguous() {
        let g2 = G.replace("D900", "D901");
        let (a, b) = (G.to_string(), g2.clone());
        let read = move |p: &str| Ok(if p.contains("D901") { b.clone() } else { a.clone() });
        let e = prepare(&[reg("D901", "d"), reg("D900", "d")], &read, &|_| Ok("d".into()), &|_| true, "C", "exo_memory/handback/h1.md").unwrap_err();
        assert!(e.contains("2 registered graphs"), "{e}");
    }

    #[test]
    fn the_end_node_hands_nothing_on() {
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "A", "exo_memory/handback/h3.md").unwrap();
        assert_eq!(p.ready, Ready::End);
    }

    #[test]
    fn no_edge_or_two_edges_or_an_edge_to_nowhere_is_a_replan() {
        let none = G.replace(r#"{"from":"n2","to":"n3","gates":["tests"]}"#, r#"{"from":"n1","to":"n3","gates":["tests"]}"#);
        let p = prep(&[reg("D900", "d1")], &none, "d1", true, "O", "exo_memory/handback/h2.md").unwrap();
        assert_eq!(p.ready, Ready::NoEdge { why: "no edge from n2".into() });
        let two = prep(&[reg("D900", "d1")], &none, "d1", true, "C", "exo_memory/handback/h1.md").unwrap();
        assert!(matches!(two.ready, Ready::NoEdge { ref why } if why.contains("2 edges from n1")), "{:?}", two.ready);
        let nowhere = G.replace(r#""to":"n3""#, r#""to":"n9""#);
        let p = prep(&[reg("D900", "d1")], &nowhere, "d1", true, "O", "exo_memory/handback/h2.md").unwrap();
        assert!(matches!(p.ready, Ready::NoEdge { ref why } if why.contains("not a node")), "{:?}", p.ready);
    }

    #[test]
    fn the_registry_keeps_the_newest_row_per_lap() {
        let t = "{\"lap\":\"D1\",\"path\":\"g1\",\"digest\":\"old\"}\nnot json\n{\"lap\":\"D2\",\"path\":\"g2\",\"digest\":\"x\"}\n{\"lap\":\"D1\",\"path\":\"g1\",\"digest\":\"new\"}\n{\"lap\":\"D3\",\"path\":\"\",\"digest\":\"y\"}";
        let r = registrations(t);
        assert_eq!(r, vec![Registration { lap: "D1".into(), path: "g1".into(), digest: "new".into() }, Registration { lap: "D2".into(), path: "g2".into(), digest: "x".into() }]);
        assert!(registrations("").is_empty());
    }

    #[test]
    fn a_malformed_graph_is_refused_by_parse() {
        assert!(parse_graph("{").is_err());
        assert!(parse_graph(&G.replace(r#""end":"n3""#, r#""end":"n7""#)).unwrap_err().contains("end node"));
        assert!(parse_graph(&G.replace(r#""id":"n2""#, r#""id":"n1""#)).unwrap_err().contains("repeated"));
        assert!(parse_graph(&G.replace(r#""lap":"D900""#, r#""lap":" ""#)).unwrap_err().contains("no lap"));
    }

    #[test]
    fn every_gate_green_runs_the_edge_green_and_passes_the_seam_its_context() {
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", "exo_memory/handback/h1.md").unwrap();
        let seen = std::cell::RefCell::new(Vec::new());
        let gate = |n: &str, c: &GateCtx| {
            seen.borrow_mut().push(format!("{n}:{}:{}:{}", c.node.id, c.edge.to, c.handback));
            GateResult { ok: true, name: n.into(), out: String::new() }
        };
        let (ok, r) = run_edge(&p, "hb", &gate);
        assert!(ok && r.len() == 2);
        assert_eq!(*seen.borrow(), vec!["digest:n1:n2:hb", "scope:n1:n2:hb"]);
    }

    #[test]
    fn one_red_gate_runs_the_edge_red_and_every_gate_still_reports() {
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", "exo_memory/handback/h1.md").unwrap();
        let gate = |n: &str, _: &GateCtx| GateResult { ok: n != "digest", name: n.into(), out: String::new() };
        let (ok, r) = run_edge(&p, "hb", &gate);
        assert!(!ok);
        assert_eq!(r.len(), 2, "the red output names every gate");
    }

    #[test]
    fn an_edge_with_no_gates_is_not_run_green() {
        let g = G.replace(r#""gates":["digest","scope"]"#, r#""gates":[]"#);
        let p = prep(&[reg("D900", "d1")], &g, "d1", true, "C", "exo_memory/handback/h1.md").unwrap();
        assert_eq!(run_edge(&p, "hb", &green), (false, vec![]));
    }

    /// AMENDED at the L370 landing (pane P, D), by name: the rule changed. Piece 3's fixed list replaced the stub, so "every gate is
    /// red" no longer holds; what stays is that a name outside the list fails closed, now answered by the real runner.
    #[test]
    fn a_gate_name_outside_the_fixed_list_fails_closed() {
        let g = parse_graph(G).unwrap();
        let ctx = GateCtx { graph: &g, edge: &g.edges[0], node: &g.nodes[0], handback: "hb" };
        let r = run_gate("no-such-gate", &ctx);
        assert!(!r.ok && r.name == "no-such-gate" && r.out.starts_with("no such gate: no-such-gate"), "{r:?}");
    }

    /// E's adapter (landing, pane P): the graph's lap and base, the FROM node's fields, the pane's hand-back path, and the TO node's
    /// packet and hand-back as the onward paths; a TO node that is not in the graph carries no onward paths.
    #[test]
    fn the_gate_input_carries_the_graph_the_node_and_the_onward_paths() {
        let g = parse_graph(G).unwrap();
        let ctx = GateCtx { graph: &g, edge: &g.edges[0], node: &g.nodes[0], handback: "C:/w/exo_memory/handback/h1.md" };
        let i = gate_input(&ctx);
        assert_eq!(i.lap, "D900");
        assert_eq!(i.base, vec![("C:/r".to_string(), "abc".to_string())]);
        assert_eq!((i.node_id.as_str(), i.pane.as_str(), i.node_handback.as_str()), ("n1", "C", "exo_memory/handback/h1.md"));
        assert_eq!((i.allow, i.tests), (vec!["a/*".to_string()], vec!["t.js".to_string()]));
        assert_eq!(i.handback, "C:/w/exo_memory/handback/h1.md");
        assert_eq!(i.onward, vec!["exo_memory/loop/p2.md".to_string(), "exo_memory/handback/h2.md".to_string()]);
        let mut lost = g.edges[0].clone();
        lost.to = "n9".to_string();
        let ctx = GateCtx { graph: &g, edge: &lost, node: &g.nodes[0], handback: "hb" };
        assert!(gate_input(&ctx).onward.is_empty());
    }

    #[test]
    fn the_delivery_is_labelled_by_lap_and_node_ids_and_is_not_an_order() {
        let g = parse_graph(G).unwrap();
        let m = packet_message("D900", &g.nodes[0], &g.nodes[1], Some(Path::new("C:/repo")));
        assert!(m.starts_with("[graph:D900 n1→n2] "), "{m}");
        assert!(m.contains("C:/repo") && m.contains("p2.md") && m.contains("h1.md") && m.contains("exo_memory/handback/h2.md"), "{m}");
        assert!(!m.contains("[chair:MAIN]") && !m.contains("Newest order wins"), "not an order: no chair label, no order note");
    }

    /// Never Esc-cut: neither graph message is an interrupt to the delivery gate, whatever its body says.
    #[test]
    fn a_graph_message_is_never_an_interrupt() {
        let g = parse_graph(G).unwrap();
        let mut to = g.nodes[1].clone();
        to.packet = "STOP HOLD".into();
        assert_eq!(crate::interrupt_marker(&packet_message("L370", &g.nodes[0], &to, None)), None);
        assert_eq!(crate::interrupt_marker(&red_message("L370", "n1", "C", "h", "STOP", &[])), None);
        assert!(crate::interrupt_marker("[chair:MAIN] STOP now").is_some(), "control: the chair's STOP is one");
    }

    #[test]
    fn the_red_ring_to_main_carries_every_gate_output() {
        let r = vec![GateResult { ok: false, name: "tests".into(), out: "1 failed\n".into() }, GateResult { ok: true, name: "scope".into(), out: "ok".into() }];
        let m = red_message("D900", "n1", "C", "handback/h1.md", "1 of 2 gates red", &r);
        assert!(m.starts_with("[graph:D900 n1→MAIN] RED"), "{m}");
        assert!(m.contains("gate tests: RED — 1 failed") && m.contains("gate scope: green — ok"), "{m}");
    }

    #[test]
    fn the_rows_have_the_seam_shapes() {
        let e = edge_row("D900", "n1", Some("n2"), &["digest".into()], true, 5, "d1");
        assert_eq!(e, serde_json::json!({"lap":"D900","stage":"chain","chain":"graph-edge","from":"n1","to":"n2","gates":["digest"],"ok":true,"at":5,"by":"app","digest":"d1"}));
        let b = red_baton_row("D900", "graph red", 6);
        assert_eq!((b["chain"].as_str(), b["holder"].as_str(), b["by"].as_str()), (Some("handbacks-in"), Some("chair"), Some("panes")));
    }

    #[test]
    fn a_node_handed_on_green_is_not_handed_on_twice_under_the_same_registration() {
        let row = edge_row("D900", "n1", Some("n2"), &[], true, 5, "d1").to_string();
        let red = edge_row("D900", "n1", Some("n2"), &[], false, 5, "d1").to_string();
        assert!(already_green(&format!("junk\n{row}"), "D900", "n1", "d1"));
        assert!(!already_green(&red, "D900", "n1", "d1"), "a red edge may be handed on again");
        assert!(!already_green(&row, "D900", "n1", "d2"), "a re-registered graph may run the node again");
        assert!(!already_green(&row, "D900", "n2", "d1"));
    }

    #[test]
    fn the_in_flight_claim_admits_one_caller_per_node() {
        assert!(claim("T/n1"));
        assert!(!claim("T/n1"));
        unclaim("T/n1");
        assert!(claim("T/n1"));
        unclaim("T/n1");
    }

    fn src(f: &str) -> String {
        std::fs::read_to_string(f).unwrap_or_else(|e| panic!("{f}: {e}")).replace("\r\n", "\n")
    }
    fn body(s: &str, header: &str) -> String {
        let f = s.split(header).nth(1).unwrap_or_else(|| panic!("{header} moved")).to_string();
        f.split("\n}\n").next().unwrap_or(&f).to_string()
    }

    /// The verb is a pane's: a letterless mount, and any seat but a committee pane, is refused before the actuator is asked.
    #[test]
    fn hand_on_is_a_lettered_committee_pane_verb_that_asks_the_actuator() {
        let m = src("src/mcp.rs");
        let f = m.split("async fn hand_on(").nth(1).expect("the hand_on verb is in mcp.rs").split("\n    }\n").next().unwrap().to_string();
        assert!(f.contains("self.seat() != \"committee\"") && f.contains("self.identity.is_none()"), "{f}");
        assert!(f.contains("ChairCmd::HandOn { from: self.identity.clone(), handback, reply: tx }"), "{f}");
        assert!(m.contains("HandOn { from: Option<String>, handback: String, reply: tokio::sync::oneshot::Sender<String> }"));
    }

    /// The actuator runs it, and an expired call never fires late (the rule every acting verb keeps).
    #[test]
    fn the_actuator_runs_hand_on_and_drops_an_expired_call_loud() {
        let m = src("src/main.rs");
        let arm = m.split("mcp::ChairCmd::HandOn { from, handback, reply } => {").nth(1).expect("the actuator arm").split("mcp::ChairCmd::").next().unwrap().to_string();
        assert!(arm.contains("reply.is_closed()") && arm.contains("EXPIRED") && arm.contains("graph::hand_on_exec(&chair_handle, from.as_deref(), &handback)"), "{arm}");
        assert!(m.contains("\nmod graph;"), "the module is declared");
    }

    /// Amendment (b): the ADDRESS_TABLE is untouched, and hand_on takes no destination from it.
    #[test]
    fn the_address_table_has_no_hand_on_row_and_hand_on_reads_no_row() {
        let m = src("src/main.rs");
        let table = m.split("pub const ADDRESS_TABLE: &[AddressRow] = &[").nth(1).unwrap().split("\n];").next().unwrap().to_string();
        assert!(!table.contains("hand_on"), "{table}");
        let g = src("src/graph.rs");
        let code = g.split("#[cfg(test)]").next().unwrap();
        assert!(!code.contains("address_row("), "the destination is the registered graph's");
    }

    /// Green: the next pane's packet through the dispatch's own doors, never the order note or the interrupt note, never Esc.
    #[test]
    fn the_green_delivery_queues_behind_the_turn_and_carries_no_order_note() {
        let g = src("src/graph.rs");
        let d = body(&g, "fn deliver(");
        for door in ["crate::hold_for_pending_cut(", "crate::cut_before_dispatch(", "crate::gate_or_queue(", "crate::chair_target_guard("] {
            assert!(d.contains(door), "{door}");
        }
        for not in ["with_order_note", "with_interrupt_note", "send_escape", "\\x1b"] {
            assert!(!d.contains(not), "{not}");
        }
        let q = d.find("crate::gate_or_queue(").unwrap();
        assert!(d.find("crate::inject_to_pane(").unwrap() > q, "a busy pane queues it before any write");
    }

    /// Green retires the sender as a delivered hand-back does: retire wins, else the L218 cut; and the ring the retire reads is a
    /// hand-back by the cut's own rule, even from a Windows path.
    #[test]
    fn green_retires_the_sender_as_a_delivered_hand_back_does() {
        let g = src("src/graph.rs");
        let f = body(&g, "fn finish(");
        let r = f.find("crate::retire_after_ring(app, letter, &ring)").expect("retire");
        let c = f.find("crate::cut_at_handback_after_ring(app, letter, &ring)").expect("cut");
        assert!(r < c && f.contains("if !crate::retire_after_ring("), "{f}");
        assert!(f.find("edge_row(lap, &p.from, Some(&e.to), &e.gates, true").unwrap() < r, "the row is written before the retire");
        let ring = format!("hand_on {}", norm("C:\\r\\exo_memory\\handback\\h1.md"));
        assert!(crate::cut_at_handback::is_handback(&ring), "{ring}");
    }

    /// Red: the rows are written only once MAIN's ring went out, so the baton is never handed to a chair that was not told.
    #[test]
    fn red_moves_the_baton_only_after_main_is_rung() {
        let g = src("src/graph.rs");
        let f = body(&g, "fn red(");
        let ok = f.find("Ok(how) => {").unwrap();
        let err = f.find("Err(e) => {").unwrap();
        let baton = f.find("red_baton_row(").unwrap();
        assert!(ok < baton && baton < err, "the baton row is in the rung arm only");
        assert!(f.contains("crate::MAIN_SID") && !f.contains("with_order_note"), "{f}");
    }

    /// C's §4 (handback/p-l370-fixes-C_2026-12-14.md:71): a DIRECT delivery (not queued; the drain writes the queued one) writes the
    /// counted board row in C's one shape after the write, so lap-row's gate and the chip count it: the edge to the receiving pane's
    /// letter, the red ring to Main.
    /// L370 piece 5 (C's handback/p-l370-premise-C_2026-12-14.md §4.1): a hand-back carrying `premise_disputed:` in a graph lap goes
    /// to MAIN as its own counted back-edge WITH THE REGISTERED GRAPH'S LAP, and the edge STILL RUNS: the plan counts a dispute apart
    /// from a replan (plan_graph_build_2026-12-14-D.md :27; research critique 4, :183), and the red ring is the replan. It is routed
    /// once per accepted edge: after the claim (a refused or already-green call routes nothing) and before the gates, off the verb's
    /// reply. AMENDED L377 (pane O), by name: the END node is routed here too, by this same one call, because the app now makes the
    /// end ring itself (`end_ring`, with `route` false, so the chain's earlier hand-backs are not routed a second time). What was
    /// pinned at the old line (`Ready::End` returned before the claim) is the end he ruled wrong; it is now claimed like any node.
    #[test]
    fn a_disputed_premise_in_a_graph_lap_goes_to_main_with_its_lap_and_the_edge_still_runs() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        // C's §4.1 residual: `premise::handback_names` reads a name after `handback/`, so a hand-back passed as an absolute Windows
        // path is given with forward slashes (not `norm`, which also lowercases), or its dispute is silently not found
        let call = r#"crate::route_premise_on(&a, &letter, &hb.replace('\\', "/"), Some(&p.reg.lap));"#;
        let win = r"C:\Users\x\Desktop\lighthouse\exo_memory\handback\p-x_2026-12-14.md";
        assert!(crate::premise::handback_names(win).is_empty(), "the raw backslash path names nothing (why the replace)");
        assert_eq!(crate::premise::handback_names(&win.replace('\\', "/")), vec!["p-x_2026-12-14.md".to_string()]);
        let at = x.find(call).expect("hand_on routes a disputed premise with its graph's lap");
        assert_eq!(x.matches("route_premise_on(").count(), 1, "once per edge");
        assert!(x.find("if !claim(&key)").unwrap() < at, "after the claim: a refused call routes nothing");
        assert!(x.find("if !claim(&key)").unwrap() < x.find("Ready::End").unwrap(), "the end node is claimed too, not returned before");
        let spawned = x.find("std::thread::spawn(move ||").unwrap();
        assert!(spawned < at, "off the verb's reply");
        let rest = &x[at + call.len()..];
        assert!(
            rest.trim_start().starts_with("if p.ready == Ready::End {\n            end_ring(&a, &letter, &hb, &p, root.as_deref());\n        } else {\n            finish(&a, &letter, &hb, &p, root.as_deref());"),
            "the end ring, or the edge, runs right after"
        );
    }

    /// L377 (his flow: the librarian, the chair, the builders, Harmonia, the librarian): at the END node the app hands the lap on to
    /// Harmonia, the lander. Harmonia receives every node's hand-back, in the graph's order, so it lands the whole chain; the ring is
    /// a hand-back by the cut's own rule, so the sender is retired; it is not an order and never an interrupt.
    #[test]
    fn the_end_node_is_handed_to_harmonia_with_every_hand_back_in_graph_order() {
        let g = parse_graph(G).unwrap();
        let m = end_message("D900", &g, "n3", Some(Path::new("C:\\repo")));
        assert!(m.starts_with("[graph:D900 n3→Harmonia] "), "{m}");
        let at = |p: &str| m.find(p).unwrap_or_else(|| panic!("{p} is not carried: {m}"));
        let (a, b, c) = (at("C:/repo/exo_memory/handback/h1.md"), at("C:/repo/exo_memory/handback/h2.md"), at("C:/repo/exo_memory/handback/h3.md"));
        assert!(a < b && b < c, "in the graph's order: {m}");
        assert!(m.contains("BASE: C:/r abc"), "the graph's base, for the lander: {m}");
        assert!(crate::retire::is_handback_ring(&m), "a hand-back by the cut's own rule, so the end pane is retired: {m}");
        assert!(!m.contains("[chair:MAIN]") && !m.contains("Newest order wins") && crate::interrupt_marker(&m).is_none(), "not an order: {m}");
    }

    /// The end ring is the builder's own ring to the lander, made by the app (`pane_call_librarian_exec`: row 2 of the table is its
    /// destination, `[pane:<letter>]` its label), with its dispute routed once by `hand_on` (route false). Delivered, the exec
    /// retires the sender; queued behind Harmonia's turn, `end_ring` retires it, as a green edge retires a queued delivery. The
    /// `graph-edge` row (ok, to harmonia) is written once the ring went out, before the retire. Nobody tells the pane to ring.
    #[test]
    fn the_app_rings_harmonia_for_the_end_node_and_retires_the_sender() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        assert!(!x.contains("ring the librarian"), "the end node is handed on by the app, not told to ring the librarian: {x}");
        let e = body(&g, "\nfn end_ring(");
        let call = e.find("crate::pane_call_librarian_exec(app, Some(letter), &text, false)").expect("the builder's ring, made by the app");
        let row = e.find("edge_row(lap, &p.from, Some(END_ROW_TO), &[], true, now_ms(), &p.reg.digest)").expect("the graph-edge row to harmonia");
        let queued = e.find("EndRing::Queued =>").expect("a queued end ring");
        let retire = e.find("crate::retire_after_ring(app, letter, &text)").expect("the queued end ring retires the sender");
        assert!(call < row && queued < retire && e.contains("crate::cut_at_handback_after_ring(app, letter, &text)"), "{e}");
        let m = src("src/main.rs");
        assert!(m.contains("pane_call_librarian_exec(&chair_handle, from.as_deref(), &text, true)"), "a pane's own ring routes its dispute");
        assert!(body(&m, "\nfn pane_call_librarian_exec(").contains("if route {\n        route_premise(app, letter, text);\n    }"));
    }

    /// Harmonia asleep: the exec's own door refuses the ring ("Harmonia (the lander) is not awake"), and the app rings MAIN RED with
    /// that reason (the edge row ok false, the baton to the chair), never a silent drop. Every refusal the exec can return reads as
    /// one; a ring held for Harmonia's respawn, or queued behind its turn, is not a refusal.
    #[test]
    fn harmonia_asleep_rings_main_red_with_the_reason() {
        let asleep = "Harmonia (the lander) is not awake — nothing was delivered";
        assert_eq!(end_outcome(asleep), EndRing::Refused(asleep.to_string()));
        let m = src("src/main.rs");
        let exec = body(&m, "\nfn pane_call_librarian_exec(");
        let said: Vec<&str> = exec.split("let out = \"").skip(1).map(|s| s.split('"').next().unwrap()).collect();
        assert!(said.len() >= 3 && said.contains(&asleep), "{said:?}");
        for s in &said {
            assert_eq!(end_outcome(s), EndRing::Refused(s.to_string()), "{s}");
        }
        let exited = crate::pane_exit::refused_row("4a000000", &crate::pane_exit::PaneExit { pid: Some(1), code: Some(1), at_ms: 0 }, None, "p");
        assert!(matches!(end_outcome(&exited), EndRing::Refused(_)), "{exited}");
        assert!(matches!(end_outcome("delivery failed: the pipe is closed"), EndRing::Refused(_)));
        assert_eq!(end_outcome("queued for 4a000000 — it is being started again; it delivers when the new session is ready"), EndRing::Queued);
        assert_eq!(end_outcome(&crate::ring_reply("Harmonia", crate::Receipt::Received)), EndRing::Delivered);
        assert_eq!(end_outcome(&crate::ring_reply("Harmonia", crate::Receipt::NotSubmitted)), EndRing::Delivered);
        let e = body(&src("src/graph.rs"), "\nfn end_ring(");
        let red = e.find("EndRing::Refused(why) => red(app, letter, handback, p, None,").expect("a refused end ring goes to MAIN red");
        assert!(e[red..].contains("why") && !e.contains("address_row("), "{e}");
    }

    /// The end node is a node like any other before its ring: a second `hand_on` after its green `graph-edge` row is refused, and a
    /// second call while the first runs is refused, both before anything is rung; the ring runs on the thread, off the chair loop.
    #[test]
    fn the_end_node_is_checked_and_claimed_before_its_ring_and_rung_off_the_chair_loop() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        let green = x.find("if already_green(&ledger, &lap, &p.from, &p.reg.digest)").unwrap();
        let claim = x.find("if !claim(&key)").unwrap();
        let spawned = x.find("std::thread::spawn(move ||").unwrap();
        let ring = x.find("end_ring(&a, &letter, &hb, &p, root.as_deref());").expect("the end ring is the app's");
        assert!(green < claim && claim < spawned && spawned < ring, "{x}");
        assert!(x[ring..].contains("unclaim(&key);"), "released after the ring");
        let row = edge_row("D900", "n3", Some(END_ROW_TO), &[], true, 5, "d1").to_string();
        assert!(already_green(&row, "D900", "n3", "d1"), "the end's green row refuses a second hand_on");
    }

    /// L370 (O's piece 8 §3): a graph red that falls in the chair's lap-close respawn gap is HELD in its inbox (`hold_for_respawn`),
    /// as the five ring executors hold one, not refused as "the Main orchestrator is not awake" (which leaves the baton unmoved).
    #[test]
    fn a_graph_red_in_the_respawn_gap_is_held_not_refused() {
        let g = src("src/graph.rs");
        let r = body(&g, "\nfn red(");
        // AMENDED L371: the door is `crate::ring_door`, and the hold takes it (the order 18:04Z)
        assert!(r.contains("let door = crate::ring_door(panes.0.lock().unwrap().contains_key(crate::MAIN_SID), crate::respawning(crate::MAIN_SID));\n    let rung: Result<String, String> = if door == crate::RingDoor::Refuse {"), "a respawning chair is not 'not awake'");
        let hold = r
            .find("crate::hold_for_respawn(app, door, crate::MAIN_SID, &msg, &pv).or_else(|| crate::gate_or_queue(app, crate::MAIN_SID, &msg, &pv))")
            .expect("the hold before the gate");
        assert!(hold < r.find("crate::inject_to_pane(").unwrap(), "held before any direct write");
    }

    #[test]
    fn a_direct_delivery_writes_the_counted_graph_row() {
        let g = src("src/graph.rs");
        let d = body(&g, "\nfn deliver(");
        let row = d.find(r#"crate::chair_audit(app, crate::graph_delivery_row(false, lap, &p.from, &e.to, &want, &format!("{receipt:?}"), &pv));"#).expect("the edge's counted row");
        assert!(d.find("crate::inject_to_pane(").unwrap() < row && d.find("crate::gate_or_queue(").unwrap() < row, "after the direct write, never for a queued one");
        let r = body(&g, "\nfn red(");
        let row = r.find(r#"crate::chair_audit(app, crate::graph_delivery_row(true, lap, &p.from, "MAIN", letter, &format!("{r:?}"), &pv));"#).expect("the red ring's counted row");
        assert!(r.find("crate::inject_to_pane(").unwrap() < row && r.find("crate::gate_or_queue(").unwrap() < row, "after the direct write, never for a queued one");
        assert_eq!(crate::graph_delivery_row(false, "D716", "n1", "n2", "O", "Received", "p"), r#"graph-edge D716 n1→n2 -> O [Received]: "p""#);
        assert_eq!(crate::graph_delivery_row(true, "D716", "n1", "MAIN", "C", "Received", "p"), r#"graph-red D716 n1→MAIN -> Main [Received]: "p""#);
    }

    #[test]
    fn append_row_writes_one_line_per_row() {
        let d = std::env::temp_dir().join(format!("graph-append-{}", std::process::id()));
        let _ = std::fs::create_dir_all(&d);
        let f = d.join("lap.jsonl");
        let _ = std::fs::remove_file(&f);
        append_row(&f, &serde_json::json!({"a":1})).unwrap();
        append_row(&f, &serde_json::json!({"b":2})).unwrap();
        assert_eq!(std::fs::read_to_string(&f).unwrap(), "{\"a\":1}\n{\"b\":2}\n");
        let _ = std::fs::remove_dir_all(&d);
    }
}
