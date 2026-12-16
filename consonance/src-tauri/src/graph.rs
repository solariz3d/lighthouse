//! L370 piece 2 (O): `hand_on`, the one pane verb whose destination comes from a REGISTERED FILE, not from the ADDRESS_TABLE
//! (plan_graph_workchain_2026-12-14.md, C's amendment (b): the table stays as it is; this verb has its own guard and tests).
//!
//! A pane that finishes a graph node calls `hand_on(<its hand-back path>)`. The app, not a seat:
//!   1. finds the registered graph that names this pane's node by that hand-back (`<data>/graph-registry.jsonl`, piece 1's record),
//!      and REFUSES when the graph's digest changed since registration, when its lap is not open, or when no graph names it;
//!   2. runs the gates of EVERY edge out of that node (L378: a fan-out), or a SINK's (a node with no out-edge) `land_gates`, through
//!      `run_gate` (piece 3's fixed list). Any red: MAIN, and nothing is delivered from that node;
//!   3. GREEN: delivers each next node's packet labelled `[graph:<lap> <from>→<to>]` (queued behind the pane's turn, never Esc-cut,
//!      no `with_order_note`: it is not an order), posts the board, writes the `graph-edge` row, and retires the sender once, as a
//!      delivered hand-back does (`retire_after_ring`, else `cut_at_handback_after_ring`). A node with several in-edges (a JOIN) is
//!      delivered once, when its LAST in-edge goes green; the state is the ledger's `graph-edge` rows under the registration's digest;
//!   4. RED, or an edge to nowhere: rings MAIN with the gate output, then writes the `graph-edge` row (ok false) and the
//!      `handbacks-in` row that moves the baton to the chair (`--by panes`), so MAIN's replan is not refused out of turn (amendment (d));
//!   5. THE END (L378): every sink joins at Harmonia, the lander. A sink's green writes its `graph-edge` row to harmonia and retires
//!      it; once every sink is green the app makes ONE ring to Harmonia with every node's hand-back (`land_sink`, through the
//!      builder's own ring executor) and writes the join marker. Harmonia not awake rings MAIN red with that reason. Harmonia's
//!      landing then rings the librarian.
//! The pane cannot pick the destination: it names only its own hand-back. The seams are fixed in plan_graph_build_2026-12-14-D.md.
//!
//! The gates and the delivery run on their own thread after the reply: the chair actuator is one serial loop and its caller waits
//! 15 s, and a `tests` gate runs for minutes. The pane is told "accepted"; the outcome goes to the board and the ledger. So two
//! threads can reach one join at once: `join_once` writes the caller's green row first, then holds ONE blocking lock across the
//! check, the delivery or ring, and the marker, so a join fires exactly once (E's design, handback/p-l378-read-E_2026-12-15.md §1).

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
    /// L378: the gates every sink's hand-on runs before it joins at Harmonia (from the fixed list; default `["scope"]`)
    #[serde(default = "default_land_gates")]
    pub land_gates: Vec<String>,
}

fn default_land_gates() -> Vec<String> {
    vec!["scope".to_string()]
}

/// What `hand_on` relies on, checked here; the full schema is piece 1's (`register_graph` validates it at registration, and refuses
/// `end`, a cycle, an unreachable node and a graph with no sink there, not here: serde ignores a key this struct does not name).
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
    /// a sink (no out-edge): its `land_gates` run, and it joins at Harmonia, the lander (`land_sink`)
    Sink,
    /// an edge that cannot be taken (it goes to no node): MAIN replans
    NoEdge { why: String },
    /// every edge out of the node, by index in `graph.edges`, in the graph's order (L378: one or more, a fan-out)
    Edges { edges: Vec<usize> },
}

#[derive(Debug, Clone, PartialEq)]
pub struct Prepared {
    pub reg: Registration,
    pub graph: Graph,
    /// the from-node's id
    pub from: String,
    pub ready: Ready,
    /// the path the pane handed on, as it gave it (D727: carried by its green rows)
    pub handback: String,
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
        return Err("no graph is registered for this lap: the chair registers one (graph-registry.jsonl is empty or missing)".to_string());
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
    let out: Vec<usize> = graph.edges.iter().enumerate().filter(|(_, e)| e.from == from).map(|(i, _)| i).collect();
    let nowhere = out.iter().find(|i| !graph.nodes.iter().any(|n| n.id == graph.edges[**i].to));
    let ready = match nowhere {
        _ if out.is_empty() => Ready::Sink,
        Some(i) => Ready::NoEdge { why: format!("the edge from {from} goes to {:?}, which is not a node", graph.edges[*i].to) },
        None => Ready::Edges { edges: out },
    };
    Ok(Prepared { reg, graph, from, ready, handback: handback.trim().to_string() })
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

/// L378: a sink's gates, as an edge to harmonia carrying the graph's `land_gates`. Its `to` is no node, so the gate input carries
/// no onward paths (the one gate that reads them only adds names from them, graph_gates.rs `scope`).
pub fn land_edge(g: &Graph, from: &str) -> Edge {
    Edge { from: from.to_string(), to: END_ROW_TO.to_string(), gates: g.land_gates.clone() }
}

/// The edges a prepared node's hand-on runs, in the graph's order: every out-edge, or a sink's land edge, or none.
pub fn out_edges(p: &Prepared) -> Vec<Edge> {
    match &p.ready {
        Ready::Edges { edges } => edges.iter().map(|i| p.graph.edges[*i].clone()).collect(),
        Ready::Sink => vec![land_edge(&p.graph, &p.from)],
        Ready::NoEdge { .. } => Vec::new(),
    }
}

/// Step 2 per edge: (the edge, green, its gates' results). An edge is green only when it has at least one gate and every gate is
/// ok. With more than one edge, each result's name carries its edge (`n1→n3 scope`), so MAIN's red ring says which edge was red.
pub(crate) fn run_each(p: &Prepared, handback: &str, gate: &dyn Fn(&str, &GateCtx) -> GateResult) -> Vec<(Edge, bool, Vec<GateResult>)> {
    let Some(node) = p.graph.nodes.iter().find(|n| n.id == p.from) else { return Vec::new() };
    let edges = out_edges(p);
    let many = edges.len() > 1;
    edges
        .into_iter()
        .map(|e| {
            let ctx = GateCtx { graph: &p.graph, edge: &e, node, handback };
            let mut results: Vec<GateResult> = e.gates.iter().map(|g| gate(g, &ctx)).collect();
            if many {
                for r in &mut results {
                    r.name = format!("{}→{} {}", e.from, e.to, r.name);
                }
            }
            let ok = !results.is_empty() && results.iter().all(|r| r.ok);
            (e, ok, results)
        })
        .collect()
}

/// Step 2, on the thread: every gate of every edge the node runs (L378: all out-edges first, a fan-out; a sink's land gates), in
/// order, all run (the red output names each one). Green only when there is an edge and every edge is green: an edge with no gates
/// is not run green, and one red edge holds them all.
pub fn run_edge(p: &Prepared, handback: &str, gate: &dyn Fn(&str, &GateCtx) -> GateResult) -> (bool, Vec<GateResult>) {
    let runs = run_each(p, handback, gate);
    let ok = !runs.is_empty() && runs.iter().all(|(_, ok, _)| *ok);
    (ok, runs.into_iter().flat_map(|(_, _, r)| r).collect())
}

/// The system label on a graph delivery: `[graph:<lap> <from>→<to>]`, node ids.
pub fn label(lap: &str, from: &str, to: &str) -> String {
    format!("[graph:{lap} {from}→{to}]")
}

/// What the next pane receives. The packet path is made absolute against the repository so the pane's map reader finds it.
pub fn packet_message(lap: &str, from: &Node, to: &Node, root: Option<&Path>) -> String {
    join_packet_message(lap, from, &[from], to, root, &BTreeMap::new())
}

/// L378: a JOIN's packet, delivered by the in-edge that went green last (`by`, its label), carries every in-edge's hand-back.
pub fn join_packet_message(lap: &str, by: &Node, froms: &[&Node], to: &Node, root: Option<&Path>, given: &BTreeMap<String, String>) -> String {
    let abs = |p: &str| match root {
        Some(r) if !Path::new(p).is_absolute() => r.join(p).display().to_string(),
        _ => p.to_string(),
    };
    let backs: Vec<String> = froms.iter().map(|n| where_back(n, given, root)).collect();
    let steps = if backs.len() > 1 { "steps" } else { "step" };
    format!(
        "{} Your packet: {}. The {steps} before yours handed back {}. When you finish, write your hand-back to {} and call hand_on with its absolute path where you wrote it (a worktree's file reaches the room's checkout only at the land).",
        label(lap, &by.id, &to.id),
        abs(&to.packet),
        backs.join(", "),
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

/// The end's receiver in the label, and its name in the `graph-edge` row's `to`. L378: `harmonia` is a reserved id (C's validate
/// refuses a node with it), so it is also the join marker's `from` (`join_marker_row`), which no node's edge row can carry.
pub const END_TO: &str = "Harmonia";
pub const END_ROW_TO: &str = "harmonia";

/// The sinks: nodes with no out-edge, in the graph's order. Every one joins at Harmonia.
pub fn sinks(g: &Graph) -> Vec<String> {
    g.nodes.iter().filter(|n| !g.edges.iter().any(|e| e.from == n.id)).map(|n| n.id.clone()).collect()
}

/// The from-nodes of every edge into `to`, in the graph's order. More than one: `to` is a join.
pub fn in_edges(g: &Graph, to: &str) -> Vec<String> {
    g.edges.iter().filter(|e| e.to == to).map(|e| e.from.clone()).collect()
}

/// The label of the one ring to Harmonia: the lap's, from no one node (every sink joined). Its head on the wire is the exec's
/// `[pane:<letter>]`, so `cut_at_handback::graph_label` reads no graph edge from it, as before.
pub fn end_label(lap: &str) -> String {
    format!("[graph:{lap} →{END_TO}]")
}

/// What Harmonia, the lander, receives once every sink is green: every node's hand-back in the graph's order (absolute against the
/// repository, forward slashes, so a reader finds the name after `handback/`), the graph's base, and a NEXT line.
pub fn end_message(lap: &str, g: &Graph, root: Option<&Path>, given: &BTreeMap<String, String>) -> String {
    let mut s = format!(
        "{} Lap {lap}'s graph is green at every sink ({}): it is yours to land. Every node's hand-back, in the graph's order, where its pane handed it on (one in a worktree is on that pane's branch until you land it):",
        end_label(lap),
        sinks(g).join(", ")
    );
    for n in &g.nodes {
        s.push_str(&format!("\n  {} (pane {}): {}", n.id, n.pane.trim().to_ascii_uppercase(), where_back(n, given, root)));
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

/// D727 (pane E), Harmonia's D726 §1: the path a pane handed on, as a ring may carry it: forward slashes, never empty, never a path
/// into the private folder (mcp.rs `points_into_private`; such a node is named by the graph's own path instead).
fn carried(handback: &str) -> Option<String> {
    let h = handback.trim().replace('\\', "/");
    (!h.is_empty() && !crate::mcp::points_into_private(&h)).then_some(h)
}

/// A green row that carries the path its pane handed on (`handback`), so a ring made later, by another pane's hand_on (a join's
/// packet, the end ring), names the file where it is before the land: in that pane's worktree, on its branch.
pub fn carrying(mut row: serde_json::Value, handback: &str) -> serde_json::Value {
    if let Some(h) = carried(handback) {
        row["handback"] = serde_json::json!(h);
    }
    row
}

/// The path each node's pane handed on under this registration: node id → path, from the green `graph-edge` rows of this lap and
/// digest that carry one (the last row wins). The join marker (`from` harmonia) and rows written before rows carried it are not read.
pub fn handed_back(ledger: &str, lap: &str, digest: &str) -> BTreeMap<String, String> {
    let mut out = BTreeMap::new();
    for v in ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str());
        let green = s("chain") == Some("graph-edge") && s("lap") == Some(lap) && s("digest") == Some(digest) && v.get("ok").and_then(|x| x.as_bool()) == Some(true);
        if let (true, Some(from), Some(h)) = (green, s("from"), s("handback").and_then(carried)) {
            if from != END_ROW_TO {
                out.insert(from.to_string(), h);
            }
        }
    }
    out
}

/// What a ring made now knows of where each hand-back is: the ledger's paths (read now, so a join's or the end ring's reader sees
/// every in-edge's row) and this hand_on's own path, whose row may not be written yet. An unreadable ledger is not a failed delivery:
/// its nodes are named by the graph's path, as before rows carried theirs.
fn handed_back_now(ledger: &Path, lap: &str, p: &Prepared) -> BTreeMap<String, String> {
    let mut given = handed_back(&std::fs::read_to_string(ledger).unwrap_or_default(), lap, &p.reg.digest);
    if let Some(h) = carried(&p.handback) {
        given.insert(p.from.clone(), h);
    }
    given
}

/// Where a ring names a node's hand-back: the path its pane handed on (`given`), else the graph's repo-relative path against the
/// room's checkout (where it is after the land). Forward slashes, so a reader finds the name after `handback/`.
fn where_back(n: &Node, given: &BTreeMap<String, String>, root: Option<&Path>) -> String {
    let p = given.get(&n.id).map(String::as_str).unwrap_or(&n.handback);
    match root {
        Some(r) if !Path::new(p).is_absolute() => r.join(p).display().to_string().replace('\\', "/"),
        _ => p.replace('\\', "/"),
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

/// E's seam 4: the join reader. The edge `from`→`to` is green under this registration (lap, from, to, digest, ok true).
pub fn edge_green(ledger: &str, lap: &str, from: &str, to: &str, digest: &str) -> bool {
    ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()).any(|v| {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str()).map(|x| x.to_string());
        s("chain").as_deref() == Some("graph-edge")
            && s("lap").as_deref() == Some(lap)
            && s("from").as_deref() == Some(from)
            && s("to").as_deref() == Some(to)
            && s("digest").as_deref() == Some(digest)
            && v.get("ok").and_then(|x| x.as_bool()) == Some(true)
    })
}

/// The in-edges of a join not yet green, in order. Empty: the join may fire.
pub fn join_left(ledger: &str, lap: &str, ins: &[String], to: &str, digest: &str) -> Vec<String> {
    ins.iter().filter(|f| !edge_green(ledger, lap, f, to, digest)).cloned().collect()
}

/// THE JOIN MARKER (L378): a join fired, so no later caller fires it again. A `graph-edge` row (an EVENT: every baton reader skips
/// it, chain-status.js counts it) whose `from` is the reserved id `harmonia`, so `already_green` for a node can never read it;
/// `to` is what was joined (a node id, or `harmonia` for the sinks' one ring); `joined` names the in-edges, in the graph's order.
pub fn join_marker_row(lap: &str, to: &str, joined: &[String], at: u64, digest: &str) -> serde_json::Value {
    let mut row = edge_row(lap, END_ROW_TO, Some(to), &[], true, at, digest);
    row["joined"] = serde_json::json!(joined);
    row
}

/// The join under this registration fired already (its marker is on the ledger).
pub fn join_fired(ledger: &str, lap: &str, to: &str, digest: &str) -> bool {
    edge_green(ledger, lap, END_ROW_TO, to, digest)
}

/// What one caller of a join did.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Joined {
    /// this caller saw every in-edge green and fired: Ok(how it went out, marker written), Err(why it did not; no marker)
    Fired(Result<String, String>),
    /// in-edges not yet green (this caller's own row is written): the last of them fires
    Waiting(Vec<String>),
    /// another caller fired it (its marker is on the ledger)
    Done,
    /// the ledger could not be written or read, so the join cannot be decided: said, never a silent wait
    Failed(String),
}

/// One lock for every join (rings are rare): blocking, so a loser waits and then checks; `claim`'s set refuses instead, and a
/// refused caller whose row landed after the winner's read would leave the join unfired (E §1).
static JOIN: Mutex<()> = Mutex::new(());

/// THE JOIN (L378, E's design): this caller's green row is written BEFORE the lock; then, holding the lock across check → fire →
/// marker, the ledger is read, and the join fires only if every in-edge is green and no marker is there. The marker is written only
/// when the fire went out (Ok). So whichever check runs last sees every row (never zero), and the first to see them all writes the
/// marker (never two). A fire that is refused writes no marker: the in-edges' rows stay green, `already_green` refuses each node's
/// second hand_on, and only the chair's replan (a new registration, a new digest) starts a fresh join (E's seam 2, ruled).
pub(crate) fn join_once(
    ledger: &Path,
    lap: &str,
    digest: &str,
    ins: &[String],
    to: &str,
    own: &serde_json::Value,
    fire: &mut dyn FnMut() -> Result<String, String>,
) -> Joined {
    if let Err(e) = append_row(ledger, own) {
        return Joined::Failed(format!("this edge's green row was not written: {e}"));
    }
    let _held = JOIN.lock().unwrap_or_else(|p| p.into_inner());
    let text = match std::fs::read_to_string(ledger) {
        Ok(t) => t,
        Err(e) => return Joined::Failed(format!("the ledger could not be read: {e}")),
    };
    if join_fired(&text, lap, to, digest) {
        return Joined::Done;
    }
    let left = join_left(&text, lap, ins, to, digest);
    if !left.is_empty() {
        return Joined::Waiting(left);
    }
    match fire() {
        Ok(how) => match append_row(ledger, &join_marker_row(lap, to, ins, now_ms(), digest)) {
            Ok(()) => Joined::Fired(Ok(how)),
            Err(e) => Joined::Fired(Ok(format!("{how} (the join marker was NOT written: {e}; a later caller may fire it again)"))),
        },
        Err(why) => Joined::Fired(Err(why)),
    }
}

/// L383 (O): the ROOTS, nodes with no in-edge, in the graph's order. Each is a first step of the lap, delivered at registration.
pub fn roots(g: &Graph) -> Vec<&Node> {
    g.nodes.iter().filter(|n| !g.edges.iter().any(|e| e.to == n.id)).collect()
}

/// L383 (O): what a ROOT's pane receives at registration: the label from no node (`[graph:<lap> →<node>]`), its packet (absolute,
/// as an edge's is) and the hand-back path it writes and hands on.
pub fn root_packet_message(lap: &str, to: &Node, root: Option<&Path>) -> String {
    let packet = match root {
        Some(r) if !Path::new(&to.packet).is_absolute() => r.join(&to.packet).display().to_string(),
        _ => to.packet.clone(),
    };
    format!(
        "{} Your packet: {packet}. Yours is a first step of this lap's graph. When you finish, write your hand-back to {} and call hand_on with its absolute path where you wrote it (a worktree's file reaches the room's checkout only at the land).",
        label(lap, "", &to.id),
        to.handback
    )
}

/// L383 (O): the record that a root's packet went out under this registration: the join marker of a join of no in-edges (so
/// `join_fired` reads it, and it is a `graph-edge` EVENT row every baton reader already skips), marked `root`.
pub fn root_marker_row(lap: &str, to: &str, at: u64, digest: &str) -> serde_json::Value {
    let mut row = join_marker_row(lap, to, &[], at, digest);
    row["root"] = serde_json::json!(true);
    row
}

/// L383 (O), ROOT DELIVERY: each root of a registered graph is delivered ONCE per (lap, node, digest). Under the join lock, per
/// root: the ledger is read; a root with its record (or already handed on green: it had its packet, under an older exe) is
/// `Done`; any other is delivered, and its record is written only when the delivery went out (Ok, which a queued or held one is).
/// A failed delivery writes nothing, so registering the graph again retries it. A changed digest is a new registration: every
/// root is delivered again. Non-roots get nothing here.
pub(crate) fn deliver_roots(
    ledger: &Path,
    lap: &str,
    digest: &str,
    g: &Graph,
    at: &dyn Fn() -> u64,
    deliver: &mut dyn FnMut(&Node) -> Result<String, String>,
) -> Vec<(String, Joined)> {
    let mut out = Vec::new();
    for n in roots(g) {
        let _held = JOIN.lock().unwrap_or_else(|p| p.into_inner());
        let done = match std::fs::read_to_string(ledger) {
            Err(e) => Joined::Failed(format!("the ledger could not be read: {e}")),
            Ok(t) if join_fired(&t, lap, &n.id, digest) || already_green(&t, lap, &n.id, digest) => Joined::Done,
            Ok(_) => match deliver(n) {
                Ok(how) => match append_row(ledger, &root_marker_row(lap, &n.id, at(), digest)) {
                    Ok(()) => Joined::Fired(Ok(how)),
                    Err(e) => Joined::Fired(Ok(format!("{how} (its delivery record was NOT written: {e}; a re-registration may deliver it again)"))),
                },
                Err(why) => Joined::Fired(Err(why)),
            },
        };
        out.push((n.id.clone(), done));
    }
    out
}

/// The board line for a green that waits on a join: headed `hand_on`, outside lap-row.js `deliveryStation`'s graph shape
/// (`^graph-(edge|red) <lap> <from>→<to> -> <letter> [`), so it is never read as a delivery (E §3).
pub fn waiting_line(letter: &str, lap: &str, from: &str, to: &str, left: &[String]) -> String {
    format!("hand_on {letter}: {} green; waiting on {}", label(lap, from, to), left.join(", "))
}

/// Step 3 for a node whose every out-edge is green (E's seam 3, ruled): deliver each edge in the graph's order, and try every one
/// even after one fails, so one asleep pane does not hold an independent branch. A plain edge writes its green row after its
/// delivery went out (as before L378). An edge into a JOIN goes through `join_once`: its green row first, then the join is delivered
/// by whichever in-edge is green last (`deliver` gets every in-edge's from-node). Nothing here writes an ok:false row or retires:
/// the caller retires once if nothing failed, and otherwise rings MAIN red naming every failed edge (`red` writes the one ok:false
/// row, for the first failed edge, and the baton row, after MAIN is rung). A delivered edge stays delivered; the node's second
/// hand_on is refused by `already_green`, so the retry is the chair's replan.
pub(crate) fn fan_out(ledger: &Path, p: &Prepared, at: &dyn Fn() -> u64, deliver: &mut dyn FnMut(&Edge, &[String]) -> Result<String, String>) -> Vec<(Edge, Joined)> {
    let lap = p.reg.lap.as_str();
    let mut out = Vec::new();
    for e in out_edges(p) {
        let ins = in_edges(&p.graph, &e.to);
        let done = if ins.len() > 1 {
            let own = carrying(edge_row(lap, &p.from, Some(&e.to), &e.gates, true, at(), &p.reg.digest), &p.handback);
            join_once(ledger, lap, &p.reg.digest, &ins, &e.to, &own, &mut || deliver(&e, &ins))
        } else {
            match deliver(&e, std::slice::from_ref(&p.from)) {
                Ok(how) => {
                    let _ = append_row(ledger, &carrying(edge_row(lap, &p.from, Some(&e.to), &e.gates, true, at(), &p.reg.digest), &p.handback));
                    Joined::Fired(Ok(how))
                }
                Err(why) => Joined::Fired(Err(why)),
            }
        };
        out.push((e, done));
    }
    out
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
        let hint = if Path::new(handback).is_absolute() {
            ""
        } else {
            " (a repo-relative path is read in the room's checkout, which has a worktree's hand-back only after the land: hand on the absolute path where you wrote it)"
        };
        let out = format!("refused: {handback} is not a file — write your hand-back first, then hand it on{hint}");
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
        Ready::Edges { edges } => edges.iter().map(|i| p.graph.edges[*i].to.clone()).collect::<Vec<_>>().join(", "),
        Ready::Sink => END_TO.to_string(),
        Ready::NoEdge { .. } => "MAIN".to_string(),
    };
    let reply = if p.ready == Ready::Sink {
        crate::chair_audit(app, format!("hand_on {letter}: lap {lap} {}→{to} accepted; a sink, its land gates running", p.from));
        format!(
            "accepted: lap {lap} {}→{to}. This node is a sink (no edge out): the graph's land gates run now. On green this session \
             starts fresh (its transcript is set aside), and once every sink is green the app rings {END_TO} (the lander) once with every node's hand-back; until then \
             the board says which sinks are left. On red, or {END_TO} not awake, MAIN is rung red with the reason. The outcome goes \
             to the board. Nothing more is owed from you.",
            p.from
        )
    } else {
        crate::chair_audit(app, format!("hand_on {letter}: lap {lap} {}→{to} accepted; gates running", p.from));
        format!(
            "accepted: lap {lap} {}→{to}. Every out-edge's gates run now; when all are green each next pane gets its packet (a node \
             joining several edges gets it when its last one is green) and this session starts fresh; on any red MAIN is rung with \
             the gate output and nothing is delivered. The outcome goes to the board. Nothing more is owed from you on this node.",
            p.from
        )
    };
    let (a, hb) = (app.clone(), handback.to_string());
    std::thread::spawn(move || {
        // L370 piece 5 (C's §4.1): a `premise_disputed:` in this hand-back goes to MAIN as its own counted back-edge, with the
        // registered graph's lap (two open pane-held laps cannot be told apart from the ledger). A dispute is not a replan, so the
        // edge still runs. Once per accepted node, after the claim. L377: a sink too, here and only here, because the ring to
        // Harmonia routes no dispute (it carries every node's hand-back, and each was routed at its own hand_on; L383: the
        // end ring's executor no longer routes at all).
        // forward slashes: premise::handback_names finds the name after `handback/`, which a Windows absolute path would not carry
        crate::route_premise_on(&a, &letter, &hb.replace('\\', "/"), Some(&p.reg.lap));
        finish(&a, &letter, &hb, &p, root.as_deref());
        unclaim(&key);
    });
    reply
}

/// L383 (O), ROOT DELIVERY's executor, asked by `register_graph` once a registration succeeded: the lap's newest registered graph,
/// still the registered file (same git blob), its roots delivered on a thread through the doors an edge's packet takes
/// (`deliver_to_pane`), once per (lap, node, digest) (`deliver_roots`). The reply says what is owed; each outcome posts its own row.
pub(crate) fn deliver_roots_exec(app: &tauri::AppHandle, lap: &str) -> String {
    let refuse = |out: String| {
        crate::chair_audit(app, format!("root delivery {lap} REFUSED — {out}"));
        format!("root delivery {lap} refused: {out}")
    };
    let root = crate::repo_root();
    let data = crate::data_dir();
    let regs = registrations(&std::fs::read_to_string(data.join(REGISTRY)).unwrap_or_default());
    let Some(reg) = regs.into_iter().find(|r| r.lap == lap) else {
        return refuse(format!("no registration of lap {lap} is in the registry"));
    };
    let path = match &root {
        Some(r) if !Path::new(&reg.path).is_absolute() => r.join(&reg.path),
        _ => PathBuf::from(&reg.path),
    };
    let now = match &root {
        Some(r) => crate::git_out(r, &["hash-object", "--no-filters", &path.display().to_string()], std::time::Duration::from_secs(10)),
        None => Err("no repository root".to_string()),
    };
    match now {
        Ok(d) if d.trim().eq_ignore_ascii_case(reg.digest.trim()) => {}
        Ok(d) => return refuse(format!("{} CHANGED since it was registered ({} registered, {} now); the chair registers it again", reg.path, reg.digest, d.trim())),
        Err(e) => return refuse(format!("{} could not be hashed ({e})", reg.path)),
    }
    let g = match std::fs::read_to_string(&path).map_err(|e| e.to_string()).and_then(|t| parse_graph(&t)) {
        Ok(g) if g.lap == reg.lap => g,
        Ok(g) => return refuse(format!("{} says it is lap {}", reg.path, g.lap)),
        Err(e) => return refuse(format!("{}: {e}", reg.path)),
    };
    let owed: Vec<String> = roots(&g).iter().map(|n| format!("{} (pane {})", n.id, n.pane.to_ascii_uppercase())).collect();
    let reply = format!(
        "root delivery {lap}: {} root(s), {}; each goes through hand_on's doors once per (lap, node, digest), and posts its own board row",
        owed.len(),
        owed.join(", ")
    );
    let a = app.clone();
    std::thread::spawn(move || {
        let lap = reg.lap.as_str();
        let ledger = crate::data_dir().join("lap.jsonl");
        let pane = |id: &str| g.nodes.iter().find(|n| n.id == id).map(|n| n.pane.to_ascii_uppercase()).unwrap_or_default();
        let sent = deliver_roots(&ledger, lap, &reg.digest, &g, &now_ms, &mut |n| deliver_to_pane(&a, lap, "", n, &root_packet_message(lap, n, root.as_deref())));
        for (id, done) in sent {
            let at = label(lap, "", &id);
            crate::chair_audit(&a, match done {
                Joined::Fired(Ok(how)) => format!("root delivery {at} -> pane {} {how}", pane(&id)),
                Joined::Done => format!("root delivery {at}: delivered already under this registration; nothing is delivered twice"),
                Joined::Fired(Err(why)) | Joined::Failed(why) => {
                    format!("root delivery {at} -> pane {} FAILED — {why}; no record is written, so registering the graph again retries it", pane(&id))
                }
                // `deliver_roots` never waits: a root has no in-edge to wait on
                Joined::Waiting(left) => format!("root delivery {at}: waiting on {}", left.join(", ")),
            });
        }
    });
    reply
}

/// Steps 2-4, on the thread. Every edge's gates first (a sink's land gates); any red → MAIN and nothing is delivered from this
/// node. Then a sink joins at Harmonia (`land_sink`); any other node delivers each edge (`fan_out`) and retires once, or rings MAIN
/// red naming every edge that was not delivered.
fn finish(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    let runs = run_each(p, handback, &run_gate);
    let results: Vec<GateResult> = runs.iter().flat_map(|(_, _, r)| r.clone()).collect();
    let red_edge = runs.iter().find(|(_, ok, _)| !ok).map(|(e, _, _)| e);
    if runs.is_empty() || red_edge.is_some() {
        let why = match (&p.ready, red_edge) {
            (Ready::NoEdge { why }, _) => why.clone(),
            (_, Some(e)) if runs.iter().any(|(x, _, r)| x == e && r.is_empty()) => {
                format!("the edge {}→{} has no gates, and an edge with no gates is not run green", e.from, e.to)
            }
            _ => format!("{} of {} gates red", results.iter().filter(|r| !r.ok).count(), results.len()),
        };
        red(app, letter, handback, p, red_edge, &why, &results);
        return;
    }
    if p.ready == Ready::Sink {
        land_sink(app, letter, handback, p, root);
        return;
    }
    let ledger = crate::data_dir().join("lap.jsonl");
    let sent = fan_out(&ledger, p, &now_ms, &mut |e, froms| deliver(app, lap, p, e, froms, root));
    let mut failed: Vec<(&Edge, String)> = Vec::new();
    for (e, done) in &sent {
        match done {
            Joined::Fired(Ok(how)) => {
                crate::chair_audit(app, format!("hand_on {letter}: {} green [{}] -> pane {} {how}", label(lap, &p.from, &e.to), e.gates.join(", "), node_pane(p, &e.to)));
            }
            Joined::Waiting(left) => crate::chair_audit(app, waiting_line(letter, lap, &p.from, &e.to, left)),
            Joined::Done => crate::chair_audit(app, format!("hand_on {letter}: {} green; the join was delivered already", label(lap, &p.from, &e.to))),
            Joined::Fired(Err(why)) | Joined::Failed(why) => failed.push((e, why.clone())),
        }
    }
    if let Some((first, _)) = failed.first() {
        let each: Vec<String> = failed.iter().map(|(e, why)| format!("{}→{}: {why}", e.from, e.to)).collect();
        let why = format!("the gates were green but {} of {} packets were not delivered ({})", failed.len(), sent.len(), each.join("; "));
        red(app, letter, handback, p, Some(*first), &why, &results);
        return;
    }
    let ring = format!("hand_on {}", norm(handback));
    if !crate::retire_after_ring(app, letter, &ring) {
        crate::cut_at_handback_after_ring(app, letter, &ring);
    }
}

/// THE END (L378, his flow: the librarian, the chair, the builders, Harmonia, the librarian), on the thread, after the sink's land
/// gates went green. Every sink joins at Harmonia through `join_once`: this sink's `graph-edge` row to harmonia, then under the lock,
/// once every sink is green and no marker is there, the app makes the ONE ring (`pane_call_librarian_exec`, the app's own call to
/// Harmonia since L383 took a pane's row 2 out of the table; it routes no dispute, each hand_on routed its own), labelled `[graph:<lap> →Harmonia]` and carrying every
/// node's hand-back. A sink that is not the last says "green; waiting on <sinks left>" on the board and is retired at its green. The
/// ringing sink: delivered, the exec retired it; queued behind Harmonia's turn, it is retired here; refused (Harmonia not awake),
/// MAIN is rung red with the exec's words and no marker is written (a retry is the chair's replan).
fn land_sink(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    let e = land_edge(&p.graph, &p.from);
    let mut text = String::new();
    let own = edge_row(lap, &p.from, Some(END_ROW_TO), &e.gates, true, now_ms(), &p.reg.digest);
    let own = carrying(own, &p.handback);
    let ledger = crate::data_dir().join("lap.jsonl");
    let mut how: Option<EndRing> = None;
    let joined = join_once(&ledger, lap, &p.reg.digest, &sinks(&p.graph), END_ROW_TO, &own, &mut || {
        // D727: written here, under the join's lock, where every sink's row (and the path it carries) is on the ledger.
        text = end_message(lap, &p.graph, root, &handed_back_now(&ledger, lap, p));
        let reply = crate::pane_call_librarian_exec(app, Some(letter), &text);
        let h = end_outcome(&reply);
        how = Some(h.clone());
        match h {
            EndRing::Refused(why) => Err(why),
            EndRing::Delivered | EndRing::Queued => Ok(reply),
        }
    });
    let ring = format!("hand_on {}", norm(handback));
    match joined {
        Joined::Waiting(left) => {
            crate::chair_audit(app, waiting_line(letter, lap, &p.from, END_TO, &left));
            if !crate::retire_after_ring(app, letter, &ring) {
                crate::cut_at_handback_after_ring(app, letter, &ring);
            }
        }
        Joined::Done => {
            crate::chair_audit(app, format!("hand_on {letter}: {} green; {END_TO} was rung already", label(lap, &p.from, END_TO)));
            if !crate::retire_after_ring(app, letter, &ring) {
                crate::cut_at_handback_after_ring(app, letter, &ring);
            }
        }
        Joined::Fired(Ok(reply)) => {
            crate::chair_audit(app, format!("hand_on {letter}: {} {reply}", end_label(lap)));
            if how == Some(EndRing::Queued) && !crate::retire_after_ring(app, letter, &text) {
                crate::cut_at_handback_after_ring(app, letter, &text);
            }
        }
        Joined::Fired(Err(why)) => red(app, letter, handback, p, Some(&e), &format!("the ring to {END_TO} was refused: {why}"), &[]),
        Joined::Failed(why) => red(app, letter, handback, p, Some(&e), &format!("the join at {END_TO} could not be decided: {why}"), &[]),
    }
}

fn node_pane(p: &Prepared, id: &str) -> String {
    p.graph.nodes.iter().find(|n| n.id == id).map(|n| n.pane.to_ascii_uppercase()).unwrap_or_default()
}

/// Green: the next node's packet, through the same doors a dispatch takes (a pending cut holds it, a cold large listed pane is cut
/// first, a busy pane queues it), with the graph label and without the order note. Ok(how it went) once delivered or queued.
/// `froms`: the from-nodes whose hand-backs the packet carries (one, or every in-edge of a join, L378).
fn deliver(app: &tauri::AppHandle, lap: &str, p: &Prepared, e: &Edge, froms: &[String], root: Option<&Path>) -> Result<String, String> {
    let from = p.graph.nodes.iter().find(|n| n.id == p.from).ok_or("the from-node vanished")?;
    let to = p.graph.nodes.iter().find(|n| n.id == e.to).ok_or("the to-node vanished")?;
    let backs: Vec<&Node> = froms.iter().filter_map(|f| p.graph.nodes.iter().find(|n| &n.id == f)).collect();
    if backs.len() != froms.len() {
        return Err("an in-edge's from-node vanished".to_string());
    }
    let given = handed_back_now(&crate::data_dir().join("lap.jsonl"), lap, p);
    deliver_to_pane(app, lap, &p.from, to, &join_packet_message(lap, from, &backs, to, root, &given))
}

/// THE DOORS (L383, O: split out of `deliver`, unchanged, so a ROOT's packet goes through the very doors an edge's does): the pane by
/// its letter, awake, an addressable seat; a pending cut holds it, a cold large listed pane is cut first, a busy pane queues it; then
/// the write, its receipt, and the counted row (`from` is empty for a root: `graph-edge <lap> →<to> -> <letter> [..]`).
fn deliver_to_pane(app: &tauri::AppHandle, lap: &str, from: &str, to: &Node, text: &str) -> Result<String, String> {
    use tauri::Manager;
    let want = to.pane.trim().to_ascii_uppercase();
    let tid = crate::read_letters().into_iter().find(|(_, l)| l.eq_ignore_ascii_case(&want)).map(|(id, _)| id)
        .ok_or_else(|| format!("no pane has the letter {want}"))?;
    let panes = app.state::<crate::Panes>();
    if !panes.0.lock().unwrap().contains_key(&tid) {
        return Err(format!("pane {want} is not awake"));
    }
    let role = app.state::<crate::PaneRoles>().0.lock().unwrap().get(&tid).cloned().unwrap_or_else(|| "human".to_string());
    crate::chair_target_guard(&tid, &role).map_err(|e| format!("pane {want}: {e}"))?;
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
    crate::chair_audit(app, crate::graph_delivery_row(false, lap, from, &to.id, &want, &format!("{receipt:?}"), &pv));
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
      "edges":[{"from":"n1","to":"n2","gates":["digest","scope"]},{"from":"n2","to":"n3","gates":["tests"]}]}"#;

    /// L378: a fan-out, a join and two sinks. n1 fans out to n2 and n3; n4 joins n2 and n3; n5 stands alone. Sinks: n4, n5.
    const FAN: &str = r#"{"lap":"D901",
      "nodes":[{"id":"n1","pane":"E","packet":"p1.md","handback":"handback/h1.md"},
               {"id":"n2","pane":"O","packet":"p2.md","handback":"handback/h2.md"},
               {"id":"n3","pane":"C","packet":"p3.md","handback":"handback/h3.md"},
               {"id":"n4","pane":"B","packet":"p4.md","handback":"handback/h4.md"},
               {"id":"n5","pane":"P","packet":"p5.md","handback":"handback/h5.md"}],
      "edges":[{"from":"n1","to":"n2","gates":["scope"]},{"from":"n1","to":"n3","gates":["digest"]},
               {"from":"n2","to":"n4","gates":["scope"]},{"from":"n3","to":"n4","gates":["scope"]}]}"#;

    fn temp_ledger(tag: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("graph-join-{tag}-{}-{}", std::process::id(), now_ms()));
        std::fs::create_dir_all(&d).unwrap();
        d.join("lap.jsonl")
    }
    fn drop_ledger(f: &Path) {
        let _ = std::fs::remove_dir_all(f.parent().unwrap());
    }
    fn ids(v: &[&str]) -> Vec<String> {
        v.iter().map(|s| s.to_string()).collect()
    }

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

    /// AMENDED L378 (pane O), by rule: a node hands on along every out-edge, so `Ready::Edge { edge }` became `Ready::Edges`.
    #[test]
    fn a_registered_graph_finds_the_pane_node_and_its_out_edges() {
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", "exo_memory/handback/h1.md").unwrap();
        assert_eq!((p.from.as_str(), &p.ready), ("n1", &Ready::Edges { edges: vec![0] }));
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

    /// AMENDED L383 (pane O), by rule: was `no_registration_refuses_and_says_this_is_not_a_graph_lap`, whose refusal sent the pane to
    /// the old ring ("ring the chair with call_chair"). That ring is out of the address table: every lap registers a graph, so no
    /// registration is the chair's to mend, and the refusal names no ring at all.
    #[test]
    fn no_registration_refuses_and_says_the_chair_registers_one() {
        let e = prep(&[], G, "d1", true, "C", "exo_memory/handback/h1.md").unwrap_err();
        assert!(e.contains("no graph is registered for this lap: the chair registers one"), "{e}");
        assert!(!e.contains("call_chair") && !e.contains("call_librarian"), "the refusal offers the old ring: {e}");
    }

    /// L383 (pane O): a one-pane lap is a one-node graph. Its node is the root and the sink at once: its hand_on runs the land gates
    /// as an edge to harmonia, with no onward paths, and the app's end ring is the one that follows (`land_sink`).
    #[test]
    fn a_one_node_graph_is_its_own_root_and_sink_and_lands_toward_harmonia() {
        let one = r#"{"lap":"D902","base":{"C:/r":"abc"},
          "nodes":[{"id":"n1","pane":"O","packet":"exo_memory/loop/p1.md","handback":"exo_memory/handback/h1.md"}],
          "edges":[]}"#;
        let p = prep(&[reg("D902", "d1")], one, "d1", true, "O", "exo_memory/handback/h1.md").unwrap();
        assert_eq!((p.from.as_str(), &p.ready, sinks(&p.graph)), ("n1", &Ready::Sink, ids(&["n1"])));
        let seen = std::cell::RefCell::new(Vec::new());
        let gate = |n: &str, c: &GateCtx| {
            seen.borrow_mut().push(format!("{n}:{}:{}:{}", c.node.id, c.edge.to, gate_input(c).onward.len()));
            GateResult { ok: true, name: n.into(), out: String::new() }
        };
        assert!(run_edge(&p, "hb", &gate).0);
        assert_eq!(*seen.borrow(), vec!["scope:n1:harmonia:0"]);
    }

    // L383 (O), ROOT DELIVERY: three roots (n1 A, n2 C, n3 E) and one edge (n1→n4) into the one non-root (n4 O).
    const R3: &str = r#"{"lap":"D903","base":{"C:/r":"abc"},
      "nodes":[{"id":"n1","pane":"A","packet":"exo_memory/loop/p1.md","handback":"exo_memory/handback/h1.md"},
               {"id":"n2","pane":"C","packet":"exo_memory/loop/p2.md","handback":"exo_memory/handback/h2.md"},
               {"id":"n3","pane":"E","packet":"exo_memory/loop/p3.md","handback":"exo_memory/handback/h3.md"},
               {"id":"n4","pane":"O","packet":"exo_memory/loop/p4.md","handback":"exo_memory/handback/h4.md"}],
      "edges":[{"from":"n1","to":"n4","gates":["scope"]}]}"#;

    /// Registers R3 against `ledger` under `digest`; returns each delivery as (pane, the message's label head).
    fn register_roots(ledger: &Path, digest: &str, fail: &[&str]) -> Vec<(String, String)> {
        let g = parse_graph(R3).unwrap();
        let mut sent = Vec::new();
        deliver_roots(ledger, "D903", digest, &g, &|| 7, &mut |n| {
            let msg = root_packet_message("D903", n, None);
            sent.push((n.pane.clone(), msg[..msg.find(']').unwrap() + 1].to_string()));
            if fail.contains(&n.id.as_str()) { Err("pane is not awake".into()) } else { Ok("delivered".into()) }
        });
        sent
    }
    fn delivered(v: &[(&str, &str)]) -> Vec<(String, String)> {
        v.iter().map(|(p, l)| (p.to_string(), l.to_string())).collect()
    }

    #[test]
    fn registration_delivers_each_root_once_to_its_pane_under_its_label() {
        let f = temp_ledger("roots3");
        std::fs::write(&f, "").unwrap();
        let sent = register_roots(&f, "d1", &[]);
        drop_ledger(&f);
        assert_eq!(sent, delivered(&[("A", "[graph:D903 →n1]"), ("C", "[graph:D903 →n2]"), ("E", "[graph:D903 →n3]")]), "the non-root n4 gets none");
    }

    #[test]
    fn a_second_registration_of_the_same_digest_delivers_nothing() {
        let f = temp_ledger("roots-same");
        std::fs::write(&f, "").unwrap();
        register_roots(&f, "d1", &[]);
        let again = register_roots(&f, "d1", &[]);
        drop_ledger(&f);
        assert_eq!(again, vec![]);
    }

    #[test]
    fn a_changed_digest_delivers_every_root_again() {
        let f = temp_ledger("roots-changed");
        std::fs::write(&f, "").unwrap();
        register_roots(&f, "d1", &[]);
        let changed = register_roots(&f, "d2", &[]);
        drop_ledger(&f);
        assert_eq!(changed.len(), 3, "{changed:?}");
    }

    /// An older exe registered the graph and wrote no delivery record: the first registration under this exe delivers.
    #[test]
    fn a_registration_with_no_delivery_record_delivers() {
        let f = temp_ledger("roots-old");
        let old = [
            serde_json::json!({"lap":"D903","stage":"chain","chain":"dispatched","holder":"panes","at":1,"by":"chair"}),
            join_marker_row("D903", "n4", &ids(&["n1"]), 2, "d0"),
        ];
        std::fs::write(&f, old.iter().map(|r| format!("{r}\n")).collect::<String>()).unwrap();
        let sent = register_roots(&f, "d1", &[]);
        drop_ledger(&f);
        assert_eq!(sent.len(), 3, "{sent:?}");
    }

    /// A root that already handed on green under this registration (it had its packet by the old loop) is not sent it again.
    #[test]
    fn a_root_already_handed_on_green_is_not_delivered_again() {
        let f = temp_ledger("roots-green");
        std::fs::write(&f, format!("{}\n", edge_row("D903", "n1", Some("n4"), &ids(&["scope"]), true, 3, "d1"))).unwrap();
        let sent = register_roots(&f, "d1", &[]);
        drop_ledger(&f);
        assert_eq!(sent, delivered(&[("C", "[graph:D903 →n2]"), ("E", "[graph:D903 →n3]")]));
    }

    /// A delivery that did not go out writes no record, so registering the graph again retries that root, and only it.
    #[test]
    fn a_failed_root_delivery_is_retried_by_the_next_registration() {
        let f = temp_ledger("roots-fail");
        std::fs::write(&f, "").unwrap();
        register_roots(&f, "d1", &["n2"]);
        let retry = register_roots(&f, "d1", &[]);
        drop_ledger(&f);
        assert_eq!(retry, delivered(&[("C", "[graph:D903 →n2]")]));
    }

    #[test]
    fn a_root_packet_carries_its_packet_and_its_hand_back_paths() {
        let n = &parse_graph(R3).unwrap().nodes[1];
        let m = root_packet_message("D903", n, Some(Path::new("C:/r")));
        assert!(m.starts_with("[graph:D903 →n2] "), "{m}");
        assert!(m.contains(&Path::new("C:/r").join("exo_memory/loop/p2.md").display().to_string()), "{m}");
        assert!(m.contains("write your hand-back to exo_memory/handback/h2.md and call hand_on"), "{m}");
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

    /// AMENDED L378 (pane O), by rule: was `the_end_node_hands_nothing_on` (`Ready::End` from the graph's `end`). The end is no
    /// longer the chair's to pick: a node with no out-edge is a sink, and every sink joins at Harmonia.
    #[test]
    fn a_node_with_no_out_edge_is_a_sink() {
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "A", "exo_memory/handback/h3.md").unwrap();
        assert_eq!(p.ready, Ready::Sink);
    }

    /// AMENDED L378 (pane O), by rule: was `no_edge_or_two_edges_or_an_edge_to_nowhere_is_a_replan`. The removed rule was "a node
    /// hands on along one edge": two edges are now a fan-out, and no edge is a sink. An edge to nowhere is still a replan.
    #[test]
    fn an_edge_to_nowhere_is_a_replan_and_two_edges_are_a_fan_out() {
        let none = G.replace(r#"{"from":"n2","to":"n3","gates":["tests"]}"#, r#"{"from":"n1","to":"n3","gates":["tests"]}"#);
        let p = prep(&[reg("D900", "d1")], &none, "d1", true, "O", "exo_memory/handback/h2.md").unwrap();
        assert_eq!(p.ready, Ready::Sink, "no edge from n2: a sink");
        let two = prep(&[reg("D900", "d1")], &none, "d1", true, "C", "exo_memory/handback/h1.md").unwrap();
        assert_eq!(two.ready, Ready::Edges { edges: vec![0, 1] }, "two edges from n1: a fan-out, in the graph's order");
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

    /// AMENDED L378 (pane O), by rule: the graph has no `end`, so parse no longer checks one ("end node" removed). A file that still
    /// names `end` is refused by C's `validate` at registration, with the sentence naming Harmonia; parse ignores the key.
    #[test]
    fn a_malformed_graph_is_refused_by_parse() {
        assert!(parse_graph("{").is_err());
        assert!(parse_graph(&G.replace(r#""id":"n2""#, r#""id":"n1""#)).unwrap_err().contains("repeated"));
        assert!(parse_graph(&G.replace(r#""lap":"D900""#, r#""lap":" ""#)).unwrap_err().contains("no lap"));
        assert!(parse_graph(&G.replace(r#""lap":"D900","#, r#""lap":"D900","end":"n3","#)).is_ok(), "end is validate's to refuse, not parse's");
    }

    #[test]
    fn land_gates_default_to_scope_and_a_graph_may_name_its_own() {
        assert_eq!(parse_graph(G).unwrap().land_gates, vec!["scope".to_string()]);
        let own = G.replace(r#""lap":"D900","#, r#""lap":"D900","land_gates":["scope","tests"],"#);
        assert_eq!(parse_graph(&own).unwrap().land_gates, ids(&["scope", "tests"]));
    }

    #[test]
    fn the_sinks_are_the_nodes_with_no_edge_out_and_a_join_has_several_in_edges() {
        let g = parse_graph(FAN).unwrap();
        assert_eq!(sinks(&g), ids(&["n4", "n5"]));
        assert_eq!(in_edges(&g, "n4"), ids(&["n2", "n3"]));
        assert_eq!(in_edges(&g, "n2"), ids(&["n1"]));
        assert_eq!(sinks(&parse_graph(G).unwrap()), ids(&["n3"]));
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

    /// L378 fan-out: every out-edge's gates run first, each named by its edge, and one red edge holds them all (nothing is delivered).
    #[test]
    fn a_fan_out_runs_every_edge_s_gates_and_one_red_edge_holds_them_all() {
        let p = prep(&[reg("D901", "d1")], FAN, "d1", true, "E", "handback/h1.md").unwrap();
        let gate = |n: &str, c: &GateCtx| GateResult { ok: c.edge.to != "n3", name: n.into(), out: String::new() };
        let (ok, r) = run_edge(&p, "hb", &gate);
        assert!(!ok, "{r:?}");
        assert_eq!(r.iter().map(|x| x.name.as_str()).collect::<Vec<_>>(), vec!["n1→n2 scope", "n1→n3 digest"]);
        assert!(run_edge(&p, "hb", &green).0, "every edge green");
    }

    /// L378: a sink runs the graph's land gates, as an edge to harmonia whose gate input carries no onward paths.
    #[test]
    fn a_sink_runs_the_land_gates_toward_harmonia_with_no_onward_paths() {
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "A", "exo_memory/handback/h3.md").unwrap();
        let seen = std::cell::RefCell::new(Vec::new());
        let gate = |n: &str, c: &GateCtx| {
            seen.borrow_mut().push(format!("{n}:{}:{}:{}", c.node.id, c.edge.to, gate_input(c).onward.len()));
            GateResult { ok: true, name: n.into(), out: String::new() }
        };
        assert!(run_edge(&p, "hb", &gate).0);
        assert_eq!(*seen.borrow(), vec!["scope:n3:harmonia:0"]);
        let none = G.replace(r#""lap":"D900","#, r#""lap":"D900","land_gates":[],"#);
        let p = prep(&[reg("D900", "d1")], &none, "d1", true, "A", "exo_memory/handback/h3.md").unwrap();
        assert_eq!(run_edge(&p, "hb", &green), (false, vec![]), "no land gates is not run green");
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

    /// E's seam 4: the join reads (lap, from, to, digest, ok), not `already_green`'s (lap, from, digest).
    #[test]
    fn the_join_reader_keys_on_lap_from_to_digest_and_ok() {
        let row = edge_row("D901", "n2", Some("n4"), &[], true, 5, "d1").to_string();
        assert!(edge_green(&row, "D901", "n2", "n4", "d1"));
        assert!(!edge_green(&row, "D901", "n2", "n5", "d1"), "another to");
        assert!(!edge_green(&row, "D901", "n3", "n4", "d1"), "another from");
        assert!(!edge_green(&row, "D901", "n2", "n4", "d2"), "another registration");
        assert!(!edge_green(&row, "D902", "n2", "n4", "d1"), "another lap");
        assert!(!edge_green(&edge_row("D901", "n2", Some("n4"), &[], false, 5, "d1").to_string(), "D901", "n2", "n4", "d1"), "a red row");
        assert_eq!(join_left(&row, "D901", &ids(&["n2", "n3"]), "n4", "d1"), ids(&["n3"]));
    }

    /// The marker: a `graph-edge` EVENT row from the reserved id `harmonia`, so no baton reader moves and no node's
    /// `already_green` reads it as its own.
    #[test]
    fn the_join_marker_is_an_event_row_from_the_reserved_id() {
        let m = join_marker_row("D901", END_ROW_TO, &ids(&["n4", "n5"]), 7, "d1");
        assert_eq!(
            m,
            serde_json::json!({"lap":"D901","stage":"chain","chain":"graph-edge","from":"harmonia","to":"harmonia","gates":[],"ok":true,"at":7,"by":"app","digest":"d1","joined":["n4","n5"]})
        );
        let t = m.to_string();
        assert!(join_fired(&t, "D901", END_ROW_TO, "d1") && !join_fired(&t, "D901", END_ROW_TO, "d2"));
        assert!(!already_green(&t, "D901", "n4", "d1") && !already_green(&t, "D901", "n5", "d1"));
        assert!(crate::lap_holders::is_event_row(&m));
    }

    /// A join fires on its LAST green in-edge, once; an earlier one waits and says which are left; a late one finds it done.
    #[test]
    fn a_join_waits_on_its_last_in_edge_and_fires_once() {
        let f = temp_ledger("wait");
        let ins = ids(&["n2", "n3"]);
        let mut fired = 0;
        let own = |from: &str| edge_row("D901", from, Some("n4"), &["scope".into()], true, 1, "d1");
        let a = join_once(&f, "D901", "d1", &ins, "n4", &own("n2"), &mut || { fired += 1; Ok("delivered".into()) });
        assert_eq!(a, Joined::Waiting(ids(&["n3"])));
        let b = join_once(&f, "D901", "d1", &ins, "n4", &own("n3"), &mut || { fired += 1; Ok("delivered".into()) });
        assert_eq!(b, Joined::Fired(Ok("delivered".into())));
        let c = join_once(&f, "D901", "d1", &ins, "n4", &own("n3"), &mut || { fired += 1; Ok("delivered".into()) });
        assert_eq!((c, fired), (Joined::Done, 1));
        drop_ledger(&f);
    }

    /// THE RACE (E §1): two sinks green in the same second make exactly ONE ring to Harmonia (not two, not zero) and one marker.
    /// The ring takes time (a real one awaits the render), so a check without the lock would see both rows and ring twice.
    #[test]
    fn two_sinks_green_in_the_same_second_ring_harmonia_exactly_once() {
        use std::sync::atomic::{AtomicUsize, Ordering::SeqCst};
        let sinks = ids(&["n4", "n5"]);
        for round in 0..30 {
            let f = temp_ledger(&format!("sinks{round}"));
            let rings = AtomicUsize::new(0);
            let start = std::sync::Barrier::new(2);
            let (fr, rr, sr, br) = (&f, &rings, &sinks, &start);
            let outs: Vec<Joined> = std::thread::scope(|s| {
                let hs: Vec<_> = sinks
                    .iter()
                    .map(|me| {
                        s.spawn(move || {
                            let own = edge_row("D901", me, Some(END_ROW_TO), &["scope".into()], true, 1, "d1");
                            br.wait();
                            join_once(fr, "D901", "d1", sr, END_ROW_TO, &own, &mut || {
                                rr.fetch_add(1, SeqCst);
                                std::thread::sleep(std::time::Duration::from_millis(15));
                                Ok("delivered".into())
                            })
                        })
                    })
                    .collect();
                hs.into_iter().map(|h| h.join().unwrap()).collect()
            });
            let text = std::fs::read_to_string(&f).unwrap();
            let markers = text.lines().filter(|l| l.contains(r#""from":"harmonia""#)).count();
            drop_ledger(&f);
            assert_eq!((rings.load(SeqCst), markers), (1, 1), "round {round}: {outs:?}");
        }
    }

    /// THE RACE for a builder join: n2 and n3 both green in the same second; n4's packet is delivered exactly once, carrying both
    /// hand-backs, through the same `fan_out` the runner uses.
    #[test]
    fn two_in_edges_green_in_the_same_second_deliver_the_join_exactly_once() {
        use std::sync::atomic::{AtomicUsize, Ordering::SeqCst};
        let regs = [reg("D901", "d1")];
        let ps = [
            prep(&regs, FAN, "d1", true, "O", "handback/h2.md").unwrap(),
            prep(&regs, FAN, "d1", true, "C", "handback/h3.md").unwrap(),
        ];
        for round in 0..30 {
            let f = temp_ledger(&format!("join{round}"));
            let sent = AtomicUsize::new(0);
            let carried = Mutex::new(Vec::new());
            let start = std::sync::Barrier::new(2);
            let (fr, sr, cr, br) = (&f, &sent, &carried, &start);
            std::thread::scope(|s| {
                for p in &ps {
                    s.spawn(move || {
                        br.wait();
                        fan_out(fr, p, &|| 1, &mut |e, froms| {
                            assert_eq!(e.to, "n4");
                            sr.fetch_add(1, SeqCst);
                            cr.lock().unwrap().push(froms.to_vec());
                            std::thread::sleep(std::time::Duration::from_millis(15));
                            Ok("delivered".into())
                        })
                    });
                }
            });
            let markers = std::fs::read_to_string(&f).unwrap().lines().filter(|l| l.contains(r#""from":"harmonia""#)).count();
            drop_ledger(&f);
            assert_eq!((sent.load(SeqCst), markers), (1, 1), "round {round}");
            assert_eq!(*carried.lock().unwrap(), vec![ids(&["n2", "n3"])], "the join carries every in-edge, in the graph's order");
        }
    }

    /// E's seam 2, ruled: a refused joined ring (Harmonia asleep) writes no marker, and the sinks' green rows stay, so each sink's
    /// second hand_on is refused by `already_green`. The only retry this lap is the chair's replan: a new registration (a new
    /// digest) starts a fresh join, which rings.
    #[test]
    fn a_refused_joined_ring_writes_no_marker_and_only_a_new_registration_rings_again() {
        let f = temp_ledger("refused");
        let sinks = ids(&["n4", "n5"]);
        let own = |me: &str, d: &str| edge_row("D901", me, Some(END_ROW_TO), &["scope".into()], true, 1, d);
        let asleep = "Harmonia (the lander) is not awake — nothing was delivered";
        assert_eq!(join_once(&f, "D901", "d1", &sinks, END_ROW_TO, &own("n4", "d1"), &mut || Ok("x".into())), Joined::Waiting(ids(&["n5"])));
        assert_eq!(join_once(&f, "D901", "d1", &sinks, END_ROW_TO, &own("n5", "d1"), &mut || Err(asleep.into())), Joined::Fired(Err(asleep.into())));
        let t = std::fs::read_to_string(&f).unwrap();
        assert!(!join_fired(&t, "D901", END_ROW_TO, "d1"), "no marker on a refused ring");
        assert!(already_green(&t, "D901", "n4", "d1") && already_green(&t, "D901", "n5", "d1"), "each sink's second hand_on is refused");
        assert_eq!(join_once(&f, "D901", "d2", &sinks, END_ROW_TO, &own("n4", "d2"), &mut || Ok("x".into())), Joined::Waiting(ids(&["n5"])));
        assert_eq!(join_once(&f, "D901", "d2", &sinks, END_ROW_TO, &own("n5", "d2"), &mut || Ok("delivered".into())), Joined::Fired(Ok("delivered".into())));
        assert!(join_fired(&std::fs::read_to_string(&f).unwrap(), "D901", END_ROW_TO, "d2"), "the replan's join rang");
        drop_ledger(&f);
    }

    /// E's seam 3, ruled: a fan-out whose every gate was green tries EVERY edge even after one fails, writes a green row only for an
    /// edge that went, and writes no red row itself (`red` writes one, for the first failed edge, once MAIN is rung).
    #[test]
    fn a_half_delivered_fan_out_tries_every_edge_and_writes_green_rows_only_for_what_went() {
        let three = FAN.replace(r#"{"from":"n2","to":"n4""#, r#"{"from":"n1","to":"n5","gates":["scope"]},{"from":"n2","to":"n4""#);
        let p = prep(&[reg("D901", "d1")], &three, "d1", true, "E", "handback/h1.md").unwrap();
        let f = temp_ledger("half");
        let mut tried = Vec::new();
        let out = fan_out(&f, &p, &|| 1, &mut |e, _| {
            tried.push(e.to.clone());
            if e.to == "n3" { Err("pane C is not awake".into()) } else { Ok("delivered".into()) }
        });
        assert_eq!(tried, ids(&["n2", "n3", "n5"]), "the edge after the failed one is still tried");
        let got: Vec<(String, bool)> = out.iter().map(|(e, j)| (e.to.clone(), matches!(j, Joined::Fired(Ok(_))))).collect();
        assert_eq!(got, vec![("n2".into(), true), ("n3".into(), false), ("n5".into(), true)]);
        let t = std::fs::read_to_string(&f).unwrap();
        assert!(edge_green(&t, "D901", "n1", "n2", "d1") && edge_green(&t, "D901", "n1", "n5", "d1"));
        assert!(!edge_green(&t, "D901", "n1", "n3", "d1"), "no green row for the edge that did not go");
        assert_eq!(t.lines().count(), 2, "and no red row from fan_out: {t}");
        drop_ledger(&f);
    }

    /// E's seam 1, ruled: the verb replies "accepted"; "green; waiting on <left>" is a board line whose head is outside lap-row.js
    /// `deliveryStation`'s graph shape `^graph-(edge|red) \S+ \S+→\S+ -> \S+ \[`, so it is never read as a delivery.
    #[test]
    fn the_waiting_line_is_not_read_as_a_delivery() {
        let l = waiting_line("B", "D901", "n4", END_TO, &ids(&["n5"]));
        assert_eq!(l, "hand_on B: [graph:D901 n4→Harmonia] green; waiting on n5");
        assert!(!l.starts_with("graph-edge ") && !l.starts_with("graph-red "), "{l}");
        assert!(!l.contains(" -> "), "no arrow to a letter: {l}");
    }

    #[test]
    fn a_join_s_packet_carries_every_in_edge_s_hand_back() {
        let g = parse_graph(FAN).unwrap();
        let m = join_packet_message("D901", &g.nodes[2], &[&g.nodes[1], &g.nodes[2]], &g.nodes[3], None, &BTreeMap::new());
        assert!(m.starts_with("[graph:D901 n3→n4] "), "labelled by the in-edge that went green last: {m}");
        assert!(m.contains("The steps before yours handed back handback/h2.md, handback/h3.md."), "{m}");
        let one = packet_message("D901", &g.nodes[0], &g.nodes[1], None);
        assert!(one.contains("The step before yours handed back handback/h1.md."), "one in-edge reads as before: {one}");
    }

    /// D727 (pane E): the path each pane handed on is read back only from this registration's green rows (lap, digest, ok), the
    /// last one winning; a red row, another lap or digest, the join marker and a row written before rows carried it are not read.
    #[test]
    fn the_handed_on_paths_are_read_from_this_registrations_green_rows_only() {
        let row = |lap: &str, from: &str, ok: bool, d: &str, hb: &str| carrying(edge_row(lap, from, Some("n4"), &[], ok, 1, d), hb).to_string();
        let ledger = [
            row("D901", "n2", true, "d1", "C:\\s\\o\\wt\\handback\\h2.md"),
            row("D901", "n3", true, "d0", "C:/old/handback/h3.md"),
            row("D901", "n3", false, "d1", "C:/red/handback/h3.md"),
            row("D999", "n3", true, "d1", "C:/other/handback/h3.md"),
            edge_row("D901", "n5", Some(END_ROW_TO), &[], true, 1, "d1").to_string(),
            join_marker_row("D901", "n4", &ids(&["n2", "n3"]), 1, "d1").to_string(),
            row("D901", "n2", true, "d1", "C:/s/o/wt2/handback/h2.md"),
        ]
        .join("\n");
        let got = handed_back(&ledger, "D901", "d1");
        assert_eq!(got.into_iter().collect::<Vec<_>>(), vec![("n2".to_string(), "C:/s/o/wt2/handback/h2.md".to_string())]);
        assert!(handed_back("", "D901", "d1").is_empty() && handed_back("not json\n{}", "D901", "d1").is_empty());
        assert_eq!(carrying(edge_row("D901", "n2", None, &[], true, 1, "d1"), "  ").get("handback"), None, "an empty path is not carried");
        let private = carrying(edge_row("D901", "n2", None, &[], true, 1, "d1"), "C:\\x\\consonance\\private\\handback\\h2.md");
        assert_eq!(private.get("handback"), None, "a path into the private folder is never carried into a ring");
    }

    /// D727 (pane E), Harmonia's D726 §1: before the land a hand-back is only where its pane wrote it. A join's packet and the end
    /// ring name the path the pane handed on when the ledger has it, and the room's checkout path only when it does not.
    #[test]
    fn the_rings_name_each_hand_back_where_its_pane_handed_it_on() {
        let g = parse_graph(FAN).unwrap();
        let given: BTreeMap<String, String> = [("n2".to_string(), "C:/s/o/wt/handback/h2.md".to_string())].into_iter().collect();
        let root = Some(Path::new("C:\\repo"));
        let m = join_packet_message("D901", &g.nodes[2], &[&g.nodes[1], &g.nodes[2]], &g.nodes[3], root, &given);
        assert!(m.contains("handed back C:/s/o/wt/handback/h2.md, C:/repo/handback/h3.md."), "{m}");
        assert!(!m.contains("C:/repo/handback/h2.md"), "not the room's path, where it is not yet: {m}");
        let e = end_message("D901", &g, root, &given);
        assert!(e.contains("n2 (pane O): C:/s/o/wt/handback/h2.md") && e.contains("n3 (pane C): C:/repo/handback/h3.md"), "{e}");
        assert!(crate::retire::is_handback_ring(&e), "still a hand-back by the cut's rule: {e}");
        let none = end_message("D901", &g, root, &BTreeMap::new());
        assert!(none.contains("n2 (pane O): C:/repo/handback/h2.md"), "no ledger path: the room's, as before: {none}");
    }

    /// D727 (pane E): every green row a hand_on writes carries the path the pane gave, a plain edge's and a join's in-edge's alike,
    /// so the join (fired later, by another pane) and the end ring can name it.
    #[test]
    fn a_hand_ons_green_rows_carry_the_path_the_pane_handed_on() {
        let f = temp_ledger("carry");
        let regs = [reg("D901", "d1")];
        let p = prep(&regs, FAN, "d1", true, "E", "C:\\s\\e\\wt\\handback\\h1.md").unwrap();
        let sent = fan_out(&f, &p, &|| 1, &mut |_, _| Ok("delivered".into()));
        assert_eq!(sent.len(), 2);
        let p = prep(&regs, FAN, "d1", true, "O", "C:/s/o/wt/handback/h2.md").unwrap();
        let joined = fan_out(&f, &p, &|| 1, &mut |_, _| Ok("delivered".into()));
        assert!(matches!(joined[0].1, Joined::Waiting(_)), "{joined:?}");
        let got = handed_back(&std::fs::read_to_string(&f).unwrap(), "D901", "d1");
        drop_ledger(&f);
        assert_eq!(got.get("n1").map(String::as_str), Some("C:/s/e/wt/handback/h1.md"), "{got:?}");
        assert_eq!(got.get("n2").map(String::as_str), Some("C:/s/o/wt/handback/h2.md"), "{got:?}");
    }

    /// D727 (pane E): A and C were refused handing on the repo-relative path from a worktree; the packets say to hand on the
    /// absolute path where the pane wrote it.
    #[test]
    fn a_packet_says_to_hand_on_the_absolute_path_where_the_pane_wrote_it() {
        let g = parse_graph(FAN).unwrap();
        let join = join_packet_message("D901", &g.nodes[2], &[&g.nodes[1], &g.nodes[2]], &g.nodes[3], None, &BTreeMap::new());
        let root = root_packet_message("D903", &parse_graph(R3).unwrap().nodes[1], None);
        for m in [join, root] {
            assert!(m.contains("and call hand_on with its absolute path where you wrote it"), "{m}");
        }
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
    /// AMENDED L383 (pane O), by move, not by rule: the doors are `deliver_to_pane`'s now (`deliver` and the roots both call it).
    #[test]
    fn the_green_delivery_queues_behind_the_turn_and_carries_no_order_note() {
        let g = src("src/graph.rs");
        let d = body(&g, "\nfn deliver_to_pane(");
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
    /// AMENDED L378 (pane O), by rule: the green row moved from `finish` into `fan_out` (written per delivered edge, pinned by
    /// behaviour in `a_half_delivered_fan_out_…`), and the sender is retired ONCE, after every edge went, never on a red.
    #[test]
    fn green_retires_the_sender_as_a_delivered_hand_back_does() {
        let g = src("src/graph.rs");
        let f = body(&g, "fn finish(");
        let r = f.find("crate::retire_after_ring(app, letter, &ring)").expect("retire");
        let c = f.find("crate::cut_at_handback_after_ring(app, letter, &ring)").expect("cut");
        assert!(r < c && f.contains("if !crate::retire_after_ring("), "{f}");
        let fan = f.find("fan_out(&ledger, p, &now_ms,").expect("every edge delivered through fan_out");
        let gates_red = f.find("red(app, letter, handback, p, red_edge, &why, &results);").expect("a red gate rings MAIN");
        let failed = f.find("red(app, letter, handback, p, Some(*first), &why, &results);").expect("a failed delivery rings MAIN");
        assert!(gates_red < fan && fan < failed && failed < r, "gates before any delivery; the retire once, after every edge went: {f}");
        assert_eq!(f.matches("crate::retire_after_ring(").count(), 1, "retired once");
        let fo = body(&g, "pub(crate) fn fan_out(");
        let plain = fo.find("deliver(&e, std::slice::from_ref(&p.from))").expect("a plain edge's delivery");
        assert!(fo[plain..].contains("append_row(ledger, &carrying(edge_row(lap, &p.from, Some(&e.to), &e.gates, true"), "a plain edge's green row after its delivery: {fo}");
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
        // AMENDED L378 (pane O), by rule: `Ready::End` → `Ready::Sink`, and the thread calls `finish` alone (it runs a sink's land
        // gates and then `land_sink`), where it chose between `end_ring` and `finish` before
        assert!(x.find("if !claim(&key)").unwrap() < x.find("Ready::Sink").unwrap(), "a sink is claimed too, not returned before");
        let spawned = x.find("std::thread::spawn(move ||").unwrap();
        assert!(spawned < at, "off the verb's reply");
        let rest = &x[at + call.len()..];
        assert!(
            rest.trim_start().starts_with("finish(&a, &letter, &hb, &p, root.as_deref());\n        unclaim(&key);"),
            "the edges, or the sink, run right after"
        );
    }

    /// L377 (his flow: the librarian, the chair, the builders, Harmonia, the librarian): at the END node the app hands the lap on to
    /// Harmonia, the lander. Harmonia receives every node's hand-back, in the graph's order, so it lands the whole chain; the ring is
    /// a hand-back by the cut's own rule, so the sender is retired; it is not an order and never an interrupt.
    /// AMENDED L378 (pane O), by rule: the ring is the lap's, made once every sink is green, so it is labelled from no one node,
    /// `[graph:<lap> →Harmonia]` (was `[graph:D900 n3→Harmonia]`), and names its sinks.
    #[test]
    fn the_end_node_is_handed_to_harmonia_with_every_hand_back_in_graph_order() {
        let g = parse_graph(G).unwrap();
        let m = end_message("D900", &g, Some(Path::new("C:\\repo")), &BTreeMap::new());
        assert!(m.starts_with("[graph:D900 →Harmonia] "), "{m}");
        assert!(m.contains("green at every sink (n3)"), "{m}");
        let two = end_message("D901", &parse_graph(FAN).unwrap(), None, &BTreeMap::new());
        assert!(two.contains("green at every sink (n4, n5)") && two.contains("handback/h5.md"), "{two}");
        let at = |p: &str| m.find(p).unwrap_or_else(|| panic!("{p} is not carried: {m}"));
        let (a, b, c) = (at("C:/repo/exo_memory/handback/h1.md"), at("C:/repo/exo_memory/handback/h2.md"), at("C:/repo/exo_memory/handback/h3.md"));
        assert!(a < b && b < c, "in the graph's order: {m}");
        assert!(m.contains("BASE: C:/r abc"), "the graph's base, for the lander: {m}");
        assert!(crate::retire::is_handback_ring(&m), "a hand-back by the cut's own rule, so the end pane is retired: {m}");
        assert!(!m.contains("[chair:MAIN]") && !m.contains("Newest order wins") && crate::interrupt_marker(&m).is_none(), "not an order: {m}");
    }

    /// The end ring is the builder's ring to the lander, made by the app (`pane_call_librarian_exec`: the lander's seat is its
    /// destination, `[pane:<letter>]` its label), with its dispute routed once by `hand_on`. Delivered, the exec
    /// retires the sender; queued behind Harmonia's turn, `end_ring` retires it, as a green edge retires a queued delivery. The
    /// `graph-edge` row (ok, to harmonia) is written once the ring went out, before the retire. Nobody tells the pane to ring.
    /// AMENDED L378 (pane O), by rule: `end_ring` became `land_sink`. The sink's row to harmonia is written BEFORE the join (inside
    /// `join_once`, ahead of the lock; was: after the ring), the ring is made inside the join, and a sink that waits, or finds the
    /// ring made, is retired at its green.
    /// AMENDED L383 (pane O), by rule: a pane's own call_librarian is out of the table, so the exec has one caller, this end ring, and
    /// lost its `route` flag. The last two checks were "a pane's own ring routes its dispute" (the dispatch passing `true`, the exec's
    /// `if route` block); they are now: the dispatch hands no pane ring to the exec, and the exec routes no dispute (hand_on routes
    /// every node's, `route_premise_on` once per edge).
    #[test]
    fn the_app_rings_harmonia_for_the_end_node_and_retires_the_sender() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        assert!(!x.contains("ring the librarian"), "the end node is handed on by the app, not told to ring the librarian: {x}");
        let e = body(&g, "\nfn land_sink(");
        let row = e.find("let own = edge_row(lap, &p.from, Some(END_ROW_TO), &e.gates, true, now_ms(), &p.reg.digest);").expect("the sink's graph-edge row to harmonia");
        let join = e.find("join_once(&ledger, lap, &p.reg.digest, &sinks(&p.graph), END_ROW_TO, &own, &mut ||").expect("every sink joins");
        let call = e.find("crate::pane_call_librarian_exec(app, Some(letter), &text)").expect("the builder's ring, made by the app");
        assert!(row < join && join < call, "{e}");
        let waiting = e.find("Joined::Waiting(left) => {").expect("a sink not the last");
        assert!(e[waiting..].find("crate::retire_after_ring(app, letter, &ring)").is_some(), "retired at its green: {e}");
        let queued = e.find("how == Some(EndRing::Queued)").expect("a queued end ring");
        let retire = e.find("crate::retire_after_ring(app, letter, &text)").expect("the queued end ring retires the sender");
        assert!(queued < retire && e.contains("crate::cut_at_handback_after_ring(app, letter, &text)"), "{e}");
        let o = body(&g, "\npub(crate) fn join_once(");
        let (own, lock, fire, marker) = (o.find("append_row(ledger, own)").unwrap(), o.find("JOIN.lock()").unwrap(), o.find("match fire()").unwrap(), o.find("join_marker_row(").unwrap());
        assert!(own < lock && lock < fire && fire < marker, "own row, then the lock across check, fire and marker: {o}");
        let m = src("src/main.rs");
        assert!(!m.contains("pane_call_librarian_exec(&chair_handle"), "the actuator hands a pane's own ring to the end ring's exec");
        assert!(!body(&m, "\nfn pane_call_librarian_exec(").contains("route_premise"), "the end ring routes a dispute hand_on already routed");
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
        // AMENDED L383 (pane O), by rule: was `>= 3`. The exec's "no address row" refusal went with row 2 (its destination is the
        // lander's seat now, not a row that can be absent), leaving two: no mount letter, and Harmonia not awake. Each still reads as one.
        assert!(said.len() >= 2 && said.contains(&asleep), "{said:?}");
        for s in &said {
            assert_eq!(end_outcome(s), EndRing::Refused(s.to_string()), "{s}");
        }
        let exited = crate::pane_exit::refused_row("4a000000", &crate::pane_exit::PaneExit { pid: Some(1), code: Some(1), at_ms: 0 }, None, "p");
        assert!(matches!(end_outcome(&exited), EndRing::Refused(_)), "{exited}");
        assert!(matches!(end_outcome("delivery failed: the pipe is closed"), EndRing::Refused(_)));
        assert_eq!(end_outcome("queued for 4a000000 — it is being started again; it delivers when the new session is ready"), EndRing::Queued);
        assert_eq!(end_outcome(&crate::ring_reply("Harmonia", crate::Receipt::Received)), EndRing::Delivered);
        assert_eq!(end_outcome(&crate::ring_reply("Harmonia", crate::Receipt::NotSubmitted)), EndRing::Delivered);
        // AMENDED L378 (pane O), by rule: the refusal now leaves the join as Err (no marker) and `land_sink` rings MAIN red with it
        let e = body(&src("src/graph.rs"), "\nfn land_sink(");
        assert!(e.contains("EndRing::Refused(why) => Err(why),"), "a refused ring is no fire: {e}");
        let red = e.find("Joined::Fired(Err(why)) => red(app, letter, handback, p, Some(&e),").expect("a refused end ring goes to MAIN red");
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
        // AMENDED L378 (pane O), by rule: the sink's ring is reached through `finish` (land gates, then `land_sink`)
        let ring = x.find("finish(&a, &letter, &hb, &p, root.as_deref());").expect("the end ring is the app's");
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

    /// AMENDED L383 (pane O), by move, not by rule: the doors and the counted row moved out of `deliver` into `deliver_to_pane`
    /// unchanged, so a root's packet takes them too; the assertions are the same, read where the code now is.
    #[test]
    fn a_direct_delivery_writes_the_counted_graph_row() {
        let g = src("src/graph.rs");
        let d = body(&g, "\nfn deliver_to_pane(");
        let row = d.find(r#"crate::chair_audit(app, crate::graph_delivery_row(false, lap, from, &to.id, &want, &format!("{receipt:?}"), &pv));"#).expect("the edge's counted row");
        assert!(d.find("crate::inject_to_pane(").unwrap() < row && d.find("crate::gate_or_queue(").unwrap() < row, "after the direct write, never for a queued one");
        let r = body(&g, "\nfn red(");
        let row = r.find(r#"crate::chair_audit(app, crate::graph_delivery_row(true, lap, &p.from, "MAIN", letter, &format!("{r:?}"), &pv));"#).expect("the red ring's counted row");
        assert!(r.find("crate::inject_to_pane(").unwrap() < row && r.find("crate::gate_or_queue(").unwrap() < row, "after the direct write, never for a queued one");
        assert_eq!(crate::graph_delivery_row(false, "D716", "n1", "n2", "O", "Received", "p"), r#"graph-edge D716 n1→n2 -> O [Received]: "p""#);
        assert_eq!(crate::graph_delivery_row(true, "D716", "n1", "MAIN", "C", "Received", "p"), r#"graph-red D716 n1→MAIN -> Main [Received]: "p""#);
    }

    /// L383 (O): a root's packet and an edge's go through the ONE set of doors (a busy pane queues either), and the roots are
    /// delivered only once a registration succeeded, by the app, asked through the actuator.
    #[test]
    fn root_delivery_reuses_the_edge_doors_and_follows_a_good_registration() {
        let g = src("src/graph.rs");
        assert!(body(&g, "\nfn deliver(").contains("deliver_to_pane(app, lap, &p.from, to, "), "an edge's delivery");
        let x = body(&g, "\npub(crate) fn deliver_roots_exec(");
        assert!(x.contains(r#"deliver_to_pane(&a, lap, "", n, &root_packet_message(lap, n, root.as_deref()))"#), "a root's delivery");
        assert!(x.contains("deliver_roots(&ledger, lap, &reg.digest, &g,"), "once per (lap, node, digest)");
        let m = src("src/mcp.rs");
        let v = body(&m, "    async fn register_graph(");
        let ask = v.find("ChairCmd::RootDeliver {").expect("register_graph asks for the roots");
        assert!(v.find("if let (true, Ok(lap)) = (registered, lap)").unwrap() < ask, "only after a registration succeeded");
        assert!(src("src/main.rs").contains("graph::deliver_roots_exec(&chair_handle, &lap)"), "the actuator runs it");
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
