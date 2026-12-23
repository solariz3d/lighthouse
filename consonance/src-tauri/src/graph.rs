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
//!      delivered hand-back does (`fresh_after_ring`, else `cut_at_handback_after_ring`). A node with several in-edges (a JOIN) is
//!      delivered once, when its LAST in-edge goes green; the state is the ledger's `graph-edge` rows under the registration's digest;
//!   4. RED, or an edge to nowhere (D735, D733 piece 1; was: rings MAIN and hands the chair the baton): the red's text goes to the
//!      board and its `graph-edge` row (ok false, carrying its record) to the ledger, and the pass goes on without it. No replan in
//!      the middle of a pass;
//!   5. THE END (L378, D735): THE PASS joins at Harmonia, the lander. A sink's green writes its `graph-edge` row to harmonia and
//!      retires it; once every node is in that is neither red nor downstream of a red, the app makes ONE ring to Harmonia with every
//!      node's hand-back and the gates that read each, naming the red nodes and their descendants NOT to land (`pass_once`, through
//!      the builder's own ring executor), and writes the join marker; with a red in the pass it writes the baton row to the panes'
//!      station (Harmonia's), so Harmonia's landing ring is not refused out of turn. Harmonia not awake rings MAIN red with that
//!      reason and the pass's text, and the baton goes to the chair. Harmonia's landing then rings the librarian, who maps the red.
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
    // registration reads past a byte-order mark (`graph_register::parse`), so this does too
    let g: Graph = serde_json::from_str(text.trim_start_matches('\u{feff}')).map_err(|e| format!("the graph file is not a graph ({e})"))?;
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
#[cfg(test)]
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
#[cfg(test)]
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

/// D735 (O), seam (c): the red's own text, the gate output whole, under the label to Harmonia (was: to MAIN, ending "The baton is
/// the chair's: replan"). It goes on the board at the red; its `why` and gate output ride the red's row into the pass's one ring.
pub fn red_message(lap: &str, from: &str, letter: &str, handback: &str, why: &str, results: &[GateResult]) -> String {
    let mut s = format!("{} RED — pane {letter}'s hand-back {handback} was not handed on: {why}.", label(lap, from, END_TO));
    s.push_str(&gate_lines(results));
    s.push_str(&format!(
        "\n{END_TO} lands the pass without this node and every node downstream of it (their record only, branch kept), once the \
         rest is in; the librarian maps the red."
    ));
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
/// repository, forward slashes, so a reader finds the name after `handback/`), the gates that read each (D735, gap 8), the graph's
/// base, and a NEXT line. A pass with no red: `pass_message` with no records.
#[cfg(test)]
pub fn end_message(lap: &str, g: &Graph, root: Option<&Path>, given: &BTreeMap<String, String>) -> String {
    pass_message(lap, g, root, given, &BTreeMap::new(), &BTreeMap::new())
}

/// D735 (O), gap 8: the gates that read a node's hand-back at its hand_on, from the graph: each out-edge's (`n1→n2: digest, scope`),
/// or a sink's land gates (`→Harmonia: scope`). Never a bare "green": a gate reads files, not whether the work is good.
fn gates_named(g: &Graph, id: &str) -> String {
    let outs: Vec<&Edge> = g.edges.iter().filter(|e| e.from == id).collect();
    if outs.is_empty() {
        return format!("→{END_TO}: {}", land_edge(g, id).gates.join(", "));
    }
    outs.iter().map(|e| format!("→{}: {}", e.to, e.gates.join(", "))).collect::<Vec<_>>().join("; ")
}

/// D735 (O): the pass's one ring to Harmonia. All green, it is `end_message` (gap 8: each node's line names the gates that read it).
/// With a red: which nodes are red and which are downstream of one, each named NOT TO LAND (their record only: the hand-back and the
/// gate output, branch kept), the red's gate output under its line, and every hand-back in the graph's order. A node changed mid-lap
/// (`changes`) names the change file under its line, so the landing checks the work against the change and not the packet it replaced.
pub fn pass_message(lap: &str, g: &Graph, root: Option<&Path>, given: &BTreeMap<String, String>, reds: &BTreeMap<String, RedRecord>, changed: &BTreeMap<String, Vec<String>>) -> String {
    let red: Vec<String> = g.nodes.iter().filter(|n| reds.contains_key(&n.id)).map(|n| n.id.clone()).collect();
    let below = downstream(g, &red);
    let mut given = given.clone();
    for (id, r) in reds {
        if let Some(h) = &r.handback {
            given.entry(id.clone()).or_insert_with(|| h.clone());
        }
    }
    let read = "Each line names the gates that read its hand-back; a gate reads files, not whether the work is good, so read each \
                hand-back's own verdict.";
    let mut s = if red.is_empty() {
        format!(
            "{} Lap {lap}'s graph passed its gates at every sink ({}): it is yours to land. {read} Every node's hand-back, in the graph's \
             order, where its pane handed it on (one in a worktree is on that pane's branch until you land it):",
            end_label(lap),
            sinks(g).join(", ")
        )
    } else {
        let not: Vec<String> = g.nodes.iter().filter(|n| red.contains(&n.id) || below.contains(&n.id)).map(|n| n.id.clone()).collect();
        format!(
            "{} Lap {lap}'s pass is in, with a red at {}: it is yours to land. Land the nodes whose gates passed. From {} land NO code: \
             their record only (the hand-back and the gate output below), each branch kept. {read} Every node's hand-back, in the \
             graph's order, where its pane handed it on (one in a worktree is on that pane's branch until you land it):",
            end_label(lap),
            red.join(", "),
            not.join(", ")
        )
    };
    for n in &g.nodes {
        let state = match reds.get(&n.id) {
            Some(r) => format!("RED, not to land: {}{}", r.why, r.out.replace("\n  ", "\n      ")),
            None if below.contains(&n.id) => "downstream of a red, not to land".to_string(),
            None => format!("gates passed ({})", gates_named(g, &n.id)),
        };
        s.push_str(&format!("\n  {} (pane {}): {} — {state}", n.id, n.pane.trim().to_ascii_uppercase(), where_back(n, &given, root)));
        for path in changed.get(&n.id).into_iter().flatten() {
            s.push_str(&format!(
                "\n      CHANGED mid-lap by the librarian: {path}. It replaces the packet lines it names. A hand-back that does not name \
                 this file was built to the old packet: do not land its code, and ring the librarian."
            ));
        }
    }
    for (repo, sha) in &g.base {
        s.push_str(&format!("\nBASE: {repo} {sha}"));
    }
    if red.is_empty() {
        s.push_str(&format!("\nNEXT: {END_TO} land lap {lap} when every hand-back above is read"));
    } else {
        s.push_str(&format!(
            "\nNEXT: {END_TO} land lap {lap}'s passed nodes and the red's record, then ring the librarian (the red is its to map), when \
             every hand-back above is read"
        ));
    }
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

/// D738 (O), THE LATE NODE: every digest whose ledger rows a registration reads as its own: its own, and each one an extension row
/// (`extend_row`) says it extends, back to the first registration. A registration that extends none reads only its own, as before.
pub fn digests_of(ledger: &str, lap: &str, digest: &str) -> HashSet<String> {
    let mut mine: HashSet<String> = HashSet::from([digest.to_string()]);
    if !ledger.contains("\"extends\"") {
        return mine;
    }
    let links: Vec<(String, String)> = ledger
        .lines()
        .filter(|l| l.contains("\"extends\""))
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter_map(|v| {
            let s = |k: &str| v.get(k).and_then(|x| x.as_str()).map(str::to_string);
            let ours = s("chain").as_deref() == Some("graph-edge") && s("lap").as_deref() == Some(lap) && s("from").as_deref() == Some(END_ROW_TO);
            if ours { Some((s("digest")?, s("extends")?)) } else { None }
        })
        .collect();
    loop {
        let before = mine.len();
        for (d, old) in &links {
            if mine.contains(d) {
                mine.insert(old.clone());
            }
        }
        if mine.len() == before {
            return mine;
        }
    }
}

/// The path each node's pane handed on under this registration: node id → path, from the green `graph-edge` rows of this lap and
/// digest that carry one (the last row wins). The join marker (`from` harmonia) and rows written before rows carried it are not read.
pub fn handed_back(ledger: &str, lap: &str, digest: &str) -> BTreeMap<String, String> {
    let mine = digests_of(ledger, lap, digest);
    let mut out = BTreeMap::new();
    for v in ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str());
        let green = s("chain") == Some("graph-edge") && s("lap") == Some(lap) && s("digest").is_some_and(|d| mine.contains(d)) && v.get("ok").and_then(|x| x.as_bool()) == Some(true);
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

/// D735 (O), seam (a): the chain row a pass with a red writes once its ring to Harmonia went out (`gate: rung`): the baton to the
/// panes' station, Harmonia's (`lap-row.js --stage <lap> handbacks-in --holder panes --by panes`; was `--holder chair`, written at
/// the red after its ring to MAIN). Harmonia's landing ring (`call_librarian`, station panes) is then not refused out of turn, even
/// on a lap the chair held through the pass, and Harmonia's own row handing the baton to the librarian is one it rang for.
pub fn red_baton_row(lap: &str, note: &str, at: u64) -> serde_json::Value {
    serde_json::json!({ "lap": lap, "stage": "chain", "chain": "handbacks-in", "holder": "panes", "at": at, "to": null, "note": note, "by": "panes", "gate": "rung" })
}

/// D735 (O): the fallback's row, after the pass's ring went to MAIN because Harmonia refused it: the baton is the chair's.
pub fn main_baton_row(lap: &str, note: &str, at: u64) -> serde_json::Value {
    serde_json::json!({ "lap": lap, "stage": "chain", "chain": "handbacks-in", "holder": "chair", "at": at, "to": null, "note": note, "by": "panes", "gate": "rung" })
}

/// A node already handed on GREEN under this registration (same lap, node and digest, or a digest it extends): a second call
/// delivers nothing.
pub fn already_green(ledger: &str, lap: &str, from: &str, digest: &str) -> bool {
    let mine = digests_of(ledger, lap, digest);
    ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()).any(|v| {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str()).map(|x| x.to_string());
        s("chain").as_deref() == Some("graph-edge")
            && s("lap").as_deref() == Some(lap)
            && s("from").as_deref() == Some(from)
            && s("digest").is_some_and(|d| mine.contains(&d))
            && v.get("ok").and_then(|x| x.as_bool()) == Some(true)
    })
}

/// E's seam 4: the join reader. The edge `from`→`to` is green under this registration (lap, from, to, digest or a digest it
/// extends, ok true).
pub fn edge_green(ledger: &str, lap: &str, from: &str, to: &str, digest: &str) -> bool {
    let mine = digests_of(ledger, lap, digest);
    ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()).any(|v| {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str()).map(|x| x.to_string());
        s("chain").as_deref() == Some("graph-edge")
            && s("lap").as_deref() == Some(lap)
            && s("from").as_deref() == Some(from)
            && s("to").as_deref() == Some(to)
            && s("digest").is_some_and(|d| mine.contains(&d))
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

/// D735 (O), D733 piece 1: what a red left on the ledger, read back by the pass's one ring (made later, maybe by another pane's
/// hand_on): the path its pane handed on, why it went red, and its gate output.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RedRecord {
    pub handback: Option<String>,
    pub why: String,
    pub out: String,
}

/// The gate output, one line a gate, as the red ring has always carried it.
fn gate_lines(results: &[GateResult]) -> String {
    results.iter().map(|r| format!("\n  gate {}: {} — {}", r.name, if r.ok { "green" } else { "RED" }, r.out.trim())).collect()
}

/// D735 (O): a red's own `graph-edge` row (ok false), carrying the path its pane handed on and its record (`why`, `out`).
pub fn red_row(lap: &str, from: &str, edge: Option<&Edge>, why: &str, results: &[GateResult], at: u64, digest: &str, handback: &str) -> serde_json::Value {
    let gates: Vec<String> = edge.map(|e| e.gates.clone()).unwrap_or_default();
    let mut row = carrying(edge_row(lap, from, edge.map(|e| e.to.as_str()), &gates, false, at, digest), handback);
    row["why"] = serde_json::json!(why);
    row["out"] = serde_json::json!(gate_lines(results));
    row
}

/// D735 (O): every red under this registration (lap, digest, ok false, from a node, never the join marker), node id → its record,
/// the last row winning. A node handed on again and green is no longer red: a green row after its red clears it.
pub fn red_records(ledger: &str, lap: &str, digest: &str) -> BTreeMap<String, RedRecord> {
    let mine = digests_of(ledger, lap, digest);
    let mut out = BTreeMap::new();
    for v in ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str());
        let ours = s("chain") == Some("graph-edge") && s("lap") == Some(lap) && s("digest").is_some_and(|d| mine.contains(d));
        let ok = v.get("ok").and_then(|x| x.as_bool());
        if let (true, Some(from)) = (ours, s("from")) {
            if ok == Some(true) {
                out.remove(from);
            } else if ok == Some(false) && from != END_ROW_TO {
                let rec = RedRecord { handback: s("handback").and_then(carried), why: s("why").unwrap_or("red").to_string(), out: s("out").unwrap_or("").to_string() };
                out.insert(from.to_string(), rec);
            }
        }
    }
    out
}

/// Has the pass's one ring gone out, with nothing owed since? A node that ring held back as red, handed on again and green, must reach
/// Harmonia with what follows it, so the pass is open again until it is rung once more. The marker names the nodes its ring held back
/// (`held`), because a green row can be written while the ring is on its way, before the marker; a marker without them is read by order.
pub fn pass_rung(ledger: &str, lap: &str, digest: &str) -> bool {
    let mine = digests_of(ledger, lap, digest);
    let mut red: HashSet<String> = HashSet::new();
    let mut held: Option<HashSet<String>> = None; // of the last ring; None: no ring
    for v in ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        let s = |k: &str| v.get(k).and_then(|x| x.as_str());
        if s("chain") != Some("graph-edge") || s("lap") != Some(lap) || !s("digest").is_some_and(|d| mine.contains(d)) {
            continue;
        }
        let (Some(from), Some(ok)) = (s("from"), v.get("ok").and_then(|x| x.as_bool())) else { continue };
        if from == END_ROW_TO {
            if ok && s("to") == Some(END_ROW_TO) {
                let named = v.get("held").and_then(|h| h.as_array());
                held = Some(named.map_or_else(|| red.clone(), |a| a.iter().filter_map(|x| x.as_str()).map(str::to_string).collect()));
            }
        } else if ok {
            red.remove(from);
        } else {
            red.insert(from.to_string());
        }
    }
    held.is_some_and(|h| h.is_subset(&red))
}

/// D735 (O): the red nodes, in the graph's order.
pub fn red_nodes(ledger: &str, lap: &str, g: &Graph, digest: &str) -> Vec<String> {
    let reds = red_records(ledger, lap, digest);
    g.nodes.iter().filter(|n| reds.contains_key(&n.id)).map(|n| n.id.clone()).collect()
}

/// D735 (O): every node reachable along the edges from `of`, less `of` itself, in the graph's order.
pub fn downstream(g: &Graph, of: &[String]) -> Vec<String> {
    let mut seen: HashSet<&str> = HashSet::new();
    let mut todo: Vec<&str> = of.iter().map(String::as_str).collect();
    while let Some(id) = todo.pop() {
        for e in g.edges.iter().filter(|e| e.from == id) {
            if seen.insert(e.to.as_str()) {
                todo.push(e.to.as_str());
            }
        }
    }
    g.nodes.iter().filter(|n| seen.contains(n.id.as_str()) && !of.contains(&n.id)).map(|n| n.id.clone()).collect()
}

/// D735 (O), seam (b): the nodes the pass's ring still waits for: not red, not downstream of a red, and not yet handed on green
/// (a sink's green is its row to harmonia). Never a partial train: a node still running that no red is upstream of is waited for.
pub fn pass_left(ledger: &str, lap: &str, g: &Graph, digest: &str) -> Vec<String> {
    let red = red_nodes(ledger, lap, g, digest);
    let below = downstream(g, &red);
    g.nodes
        .iter()
        .filter(|n| !red.contains(&n.id) && !below.contains(&n.id) && !already_green(ledger, lap, &n.id, digest))
        .map(|n| n.id.clone())
        .collect()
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
    once(ledger, lap, digest, to, ins, Some(own), &|text| join_left(text, lap, ins, to, digest), fire, &|| None)
}

/// The join's body (D735, O: moved out of `join_once` unchanged, so the pass's ring takes the same lock and order): the caller's
/// row (when it has one) BEFORE the lock; then under the lock read, marker check, `left`, fire, marker. `joined` goes on the marker, and
/// `held`, asked once the fire went out: the reds the pass's ring held back (None for a join between nodes).
fn once(
    ledger: &Path,
    lap: &str,
    digest: &str,
    to: &str,
    joined: &[String],
    own: Option<&serde_json::Value>,
    left: &dyn Fn(&str) -> Vec<String>,
    fire: &mut dyn FnMut() -> Result<String, String>,
    held: &dyn Fn() -> Option<Vec<String>>,
) -> Joined {
    if let Some(own) = own {
        if let Err(e) = append_row(ledger, own) {
            return Joined::Failed(format!("this edge's row was not written: {e}"));
        }
    }
    let _held = JOIN.lock().unwrap_or_else(|p| p.into_inner());
    let text = match std::fs::read_to_string(ledger) {
        Ok(t) => t,
        Err(e) => return Joined::Failed(format!("the ledger could not be read: {e}")),
    };
    // the pass can be opened again by a red put right; a join between nodes fires once
    let fired = if to == END_ROW_TO { pass_rung(&text, lap, digest) } else { join_fired(&text, lap, to, digest) };
    if fired {
        return Joined::Done;
    }
    let left = left(&text);
    if !left.is_empty() {
        return Joined::Waiting(left);
    }
    match fire() {
        Ok(how) => {
            let mut marker = join_marker_row(lap, to, joined, now_ms(), digest);
            if let Some(held) = held() {
                marker["held"] = serde_json::json!(held);
            }
            match append_row(ledger, &marker) {
                Ok(()) => Joined::Fired(Ok(how)),
                Err(e) => Joined::Fired(Ok(format!("{how} (the join marker was NOT written: {e}; a later caller may fire it again)"))),
            }
        }
        Err(why) => Joined::Fired(Err(why)),
    }
}

/// What the pass's one ring did (D735, O).
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Passed {
    /// these nodes (none red, none downstream of a red) are not in yet: no ring
    Waiting(Vec<String>),
    /// another caller rang already (the marker is on the ledger)
    Done,
    /// Harmonia was rung with `text`; `queued` behind its turn or its respawn
    Harmonia { reply: String, text: String, queued: bool },
    /// Harmonia refused (`why`): MAIN was rung red with that reason and the pass's text (`rung`: how, or why not)
    Main { why: String, rung: Result<String, String> },
    /// the ledger could not be written or read, so the pass cannot be decided: said, never a silent wait
    Failed(String),
}

/// THE PASS (D735, O; D733 piece 1, his 12-16 and 12-18 words): one ring to Harmonia per registration, made by whichever caller
/// finds every node in that is neither red nor downstream of a red (`pass_left`). A red does not stop the pass and does not ring
/// MAIN: its row (`own`) goes on the ledger and the pass goes on. The ring carries every hand-back and names what is not to land.
/// The join's lock and marker (`once`), so it is made once, never twice and never zero. Harmonia refusing (not awake) is the one
/// way to MAIN: rung red with the reason and the pass's text, inside the fire (under the lock), the baton to the chair once that ring
/// went out. A fallback that reached MAIN writes the marker too, so a late hand_on finds the pass Done (D736, O: B's hole); one that
/// reached no one writes none, and the next caller rings again. A ring to Harmonia
/// on a pass with a red writes the baton row to the panes' station (Harmonia's), so its landing ring is not refused out of turn.
pub(crate) fn pass_once(
    ledger: &Path,
    p: &Prepared,
    letter: &str,
    root: Option<&Path>,
    own: Option<&serde_json::Value>,
    harmonia: &mut dyn FnMut(&str) -> String,
    main: &mut dyn FnMut(&str) -> Result<String, String>,
) -> Passed {
    let (lap, digest, g) = (p.reg.lap.as_str(), p.reg.digest.as_str(), &p.graph);
    let mut text = String::new();
    let mut queued = false;
    let reds: std::cell::RefCell<Vec<String>> = Default::default();
    let mut fell: Option<(String, Result<String, String>)> = None;
    let mut again = false;
    let joined = once(ledger, lap, digest, END_ROW_TO, &sinks(g), own, &|t| pass_left(t, lap, g, digest), &mut || {
        let now = std::fs::read_to_string(ledger).unwrap_or_default();
        let records = red_records(&now, lap, digest);
        *reds.borrow_mut() = red_nodes(&now, lap, g, digest);
        text = pass_message(lap, g, root, &handed_back_now(ledger, lap, p), &records, &changes(&now, lap));
        again = join_fired(&now, lap, END_ROW_TO, digest);
        if again {
            let head = end_label(lap);
            text = format!("{head} This pass was rung before with a red that has since been handed on again and passed: what was held back then is yours to land now.{}", &text[head.len()..]);
        }
        let reply = harmonia(&text);
        match end_outcome(&reply) {
            // D736 (O): MAIN is rung here, under the lock, so its ring is settled with the marker (B's hole: a late hand_on rang
            // the pass again). Reached, the marker is written and a later caller is Done; not reached, no marker, the door open.
            EndRing::Refused(why) => {
                let rung = main(&fallback_message(lap, &p.from, letter, &why, &text));
                let out = match &rung {
                    Ok(how) => Ok(how.clone()),
                    Err(_) => Err(why.clone()),
                };
                fell = Some((why, rung));
                out
            }
            h => {
                queued = h == EndRing::Queued;
                Ok(reply)
            }
        }
    }, &|| Some(reds.borrow().clone()));
    let reds = reds.into_inner();
    match joined {
        Joined::Waiting(left) => Passed::Waiting(left),
        Joined::Done => Passed::Done,
        Joined::Failed(why) => Passed::Failed(why),
        Joined::Fired(Ok(reply)) if fell.is_some() => {
            let why = fell.map(|f| f.0).unwrap_or_default();
            if let Err(e) = append_row(ledger, &main_baton_row(lap, &format!("graph: {END_TO} was not rung ({why})"), now_ms())) {
                return Passed::Main { why, rung: Ok(format!("{reply} (the baton row was NOT written: {e})")) };
            }
            Passed::Main { why, rung: Ok(reply) }
        }
        Joined::Fired(Ok(reply)) => {
            // rung again, the baton may have moved on with the first landing
            if !reds.is_empty() || again {
                let note = if reds.is_empty() { format!("graph: a red was put right; {END_TO} lands what it held back") } else { format!("graph red: {}; {END_TO} lands the rest", reds.join(", ")) };
                if let Err(e) = append_row(ledger, &red_baton_row(lap, &note, now_ms())) {
                    return Passed::Harmonia { reply: format!("{reply} (the baton row was NOT written: {e})"), text, queued };
                }
            }
            Passed::Harmonia { reply, text, queued }
        }
        Joined::Fired(Err(why)) => match fell {
            Some((why, rung)) => Passed::Main { why, rung },
            None => Passed::Main { why, rung: Err("MAIN was not tried".into()) },
        },
    }
}

/// The pass's ring to MAIN when Harmonia refused it: labelled from the node whose hand_on made it, the reason, and the ring Harmonia
/// should have had, whole.
pub fn fallback_message(lap: &str, from: &str, letter: &str, why: &str, pass: &str) -> String {
    format!(
        "{} RED — pane {letter}'s hand_on settled the pass, but {END_TO} (the lander) was not rung: {why}. The baton is the chair's: \
         land it by hand or replan. The ring {END_TO} should have had:\n{pass}",
        label(lap, from, "MAIN")
    )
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

// ── L397 (B): WHO HOLDS A LIVE PACKET, for the librarian's `send_to_pane` (main.rs `librarian_send_to_pane_exec`) ───────────────────

/// One node a pane holds now: its lap and node id under a live registration.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Held {
    pub lap: String,
    pub node: String,
}

/// The node's packet went out under this registration: a root's or a join's marker (`join_fired`), or, for a node with exactly one
/// in-edge, that edge's green row (a plain edge writes it after its delivery, `fan_out`).
pub fn packet_delivered(g: &Graph, ledger: &str, lap: &str, node: &str, digest: &str) -> bool {
    if join_fired(ledger, lap, node, digest) {
        return true;
    }
    let ins = in_edges(g, node);
    ins.len() == 1 && edge_green(ledger, lap, &ins[0], node, digest)
}

/// L397 (B): the nodes pane `letter` HOLDS under the live graphs: of each (registration, graph) given (the caller gives only the newest
/// registration of each open lap, still the registered file), a node whose pane is `letter`, whose packet was delivered, and which has
/// not been handed on (no green row from it, no red record). Pure, so the rule is tested with no app and no disk.
pub fn held_by(live: &[(Registration, Graph)], ledger: &str, letter: &str) -> Vec<Held> {
    let want = letter.trim();
    let mut out = Vec::new();
    if want.is_empty() {
        return out;
    }
    for (reg, g) in live {
        let reds = red_records(ledger, &reg.lap, &reg.digest);
        for n in g.nodes.iter().filter(|n| n.pane.trim().eq_ignore_ascii_case(want)) {
            if packet_delivered(g, ledger, &reg.lap, &n.id, &reg.digest)
                && !already_green(ledger, &reg.lap, &n.id, &reg.digest)
                && !reds.contains_key(&n.id)
            {
                out.push(Held { lap: reg.lap.clone(), node: n.id.clone() });
            }
        }
    }
    out
}

// ── A CHANGE TO A PIECE A PANE HOLDS (`send_to_pane` with `change`) ────────────────────────────────────────────────────────────────
// The librarian writes a file that says which packet lines it replaces and which files the new work touches. It goes straight to the
// pane when those files are inside that piece's own write set. A new piece, or a file outside the set, is a new split: the chair's.

/// The files a change names, from its `FILES:` line, or why the file is not a change. Both lines are needed: `REPLACES:` (the packet
/// lines that no longer hold; the rest stands) and `FILES:` (paths, parted by `·` or a comma). A list mark or bold is allowed.
pub fn change_files(text: &str) -> Result<Vec<String>, String> {
    let value = |key: &str| -> Option<String> {
        text.lines().find_map(|l| {
            let rest = l.trim_start_matches(|c: char| c.is_whitespace() || c == '-' || c == '*').strip_prefix(key)?;
            let v = rest.trim_matches(|c: char| c.is_whitespace() || c == '*').to_string();
            (!v.is_empty()).then_some(v)
        })
    };
    if value("REPLACES:").is_none() {
        return Err("the change file has no `REPLACES:` line (the packet lines it replaces; the rest of the packet stands)".to_string());
    }
    let files: Vec<String> = value("FILES:")
        .unwrap_or_default()
        .split(|c| c == '·' || c == ',')
        .map(|p| p.trim().trim_matches('`').trim().replace('\\', "/"))
        .filter(|p| !p.is_empty())
        .collect();
    if files.is_empty() {
        return Err("the change file has no `FILES:` line (the files the changed work touches, parted by `·`)".to_string());
    }
    Ok(files)
}

/// The one held piece whose write set (`graph_gates::write_set`, the list the scope gate reads) holds every file of the change. None:
/// refused, naming the files outside, because work outside a piece is a new split. More than one: refused, never guessed.
pub fn change_target(live: &[(Registration, Graph)], held: &[Held], files: &[String]) -> Result<Held, String> {
    let mut fits = Vec::new();
    let mut outside: Vec<String> = Vec::new();
    for h in held {
        let Some(n) = live.iter().filter(|(r, _)| r.lap == h.lap).find_map(|(_, g)| g.nodes.iter().find(|n| n.id == h.node)) else { continue };
        let set = crate::graph_gates::write_set(&n.handback, n.pane.trim(), &n.allow);
        let out: Vec<String> = files.iter().filter(|f| !set.iter().any(|g| crate::graph_gates::glob_match(g, f))).cloned().collect();
        if out.is_empty() {
            fits.push(h.clone());
        } else {
            outside.push(format!("lap {} ({}): {}", h.lap, h.node, out.join(", ")));
        }
    }
    match fits.len() {
        1 => Ok(fits.remove(0)),
        0 => Err(format!("the change touches files outside the piece this pane holds ({}); that is a new split, so ring the chair", outside.join("; "))),
        _ => Err("the change fits more than one piece this pane holds; ring the chair".to_string()),
    }
}

/// The ledger row of a change sent. Its stage is its own, never `chain`, so it moves no baton.
pub fn change_row(to: &Held, pane: &str, path: &str, at: u64) -> serde_json::Value {
    serde_json::json!({ "lap": to.lap, "stage": "pane-change", "node": to.node, "pane": pane, "path": path, "at": at, "by": "librarian" })
}

/// Every change sent into a lap, by node, oldest first, each file once.
pub fn changes(ledger: &str, lap: &str) -> BTreeMap<String, Vec<String>> {
    let mut out: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for r in ledger.lines().filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok()) {
        let s = |k: &str| r.get(k).and_then(|v| v.as_str());
        if s("stage") != Some("pane-change") || s("lap") != Some(lap) {
            continue;
        }
        if let (Some(node), Some(path)) = (s("node"), s("path")) {
            let v = out.entry(node.to_string()).or_default();
            if !v.iter().any(|p| p == path) {
                v.push(path.to_string());
            }
        }
    }
    out
}

/// L397 (B): the live registered graphs, read from disk: the newest registration of each lap whose lap is open, whose file still
/// hashes to its registered digest (as `hand_on` and root delivery require), and that parses as its lap. A registration that fails any
/// of these is skipped, never guessed at; the skipped ones are named in the second list, for the refusal's words.
pub(crate) fn live_graphs() -> (Vec<(Registration, Graph)>, Vec<String>) {
    let root = crate::repo_root();
    let data = crate::data_dir();
    let mut live = Vec::new();
    let mut skipped = Vec::new();
    for reg in registrations(&std::fs::read_to_string(data.join(REGISTRY)).unwrap_or_default()) {
        if !matches!(crate::chain_lap_state(&reg.lap), Some(crate::lap_holders::LapState::Open(_))) {
            continue; // a closed lap's graph is not live: not named, it is the ordinary case
        }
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
            Ok(_) => {
                skipped.push(format!("{} (its graph changed since it was registered)", reg.lap));
                continue;
            }
            Err(e) => {
                skipped.push(format!("{} (its graph could not be hashed: {e})", reg.lap));
                continue;
            }
        }
        match std::fs::read_to_string(&path).map_err(|e| e.to_string()).and_then(|t| parse_graph(&t)) {
            Ok(g) if g.lap == reg.lap => live.push((reg, g)),
            Ok(g) => skipped.push(format!("{} (its graph file says lap {})", reg.lap, g.lap)),
            Err(e) => skipped.push(format!("{} ({e})", reg.lap)),
        }
    }
    (live, skipped)
}

// ── D738 (O), the batch's item 11 (D733 piece 2): THE LATE NODE ─────────────────────────────────────────────────────────────────
// The chair adds nodes to a running graph: `register_graph` with `extend: true` (mcp.rs). The file grows; nothing in it changes.
// The new registration names the digest it extends twice: on the ledger (`extend_row`, a `graph-edge` EVENT row from the reserved
// id with no `to`, which no reader of a node, an edge, a join or a red can match), so every ledger reader here reads the rows of the
// digests a registration extends as its own (`digests_of`): green is carried forward, a node green under the old file is not
// delivered again, a join counts an in-edge's earlier green, and a pass already rung stays rung; and on the registry row
// (`extends`), for the record. Refused: a changed or removed node or edge, base or land gates; a new edge INTO an existing node (its
// in-edges decide when it is delivered); a new edge OUT of a node already handed on (green or red: its hand_on ran its edges' gates
// once, and the new edge's would never run); any hand_on of the lap in flight; a lap that is not open; a pass already rung; an
// extension that adds no node; an old file git cannot read back. A new root is delivered as a registration's roots are.

/// The schema's graph (graph_register.rs), which carries every field a node and an edge have, so "unchanged" means unchanged.
type Schema = crate::graph_register::Graph;

/// The roots of a schema graph (no in-edge), in the file's order.
fn schema_roots(g: &Schema) -> Vec<&crate::graph_register::Node> {
    g.nodes.iter().filter(|n| !g.edges.iter().any(|e| e.to == n.id)).collect()
}

/// D738 (O), the batch's item 12 (handoff_lighthouse_2026-12-15-D.md rule 1: D724's root went out before its packet): a root's packet
/// must be a file on disk inside the checkout before the graph is registered, since registration delivers it at once. Each root's
/// problem, or None: missing, a directory, or a path that resolves outside the checkout (a link or junction).
pub fn root_packet_problem(root: &Path, g: &Schema) -> Option<String> {
    let inside = std::fs::canonicalize(root);
    for n in schema_roots(g) {
        let at = root.join(&n.packet);
        let why = match std::fs::metadata(&at) {
            Err(_) => Some("is not on disk: write it (and commit it) before the graph is registered".to_string()),
            Ok(m) if !m.is_file() => Some("is a directory, not a file".to_string()),
            Ok(_) => match (inside.as_ref(), std::fs::canonicalize(&at).as_ref()) {
                (Ok(r), Ok(p)) if p.starts_with(r) => None,
                (Ok(_), Ok(_)) => Some("resolves outside the checkout".to_string()),
                (Err(e), _) | (_, Err(e)) => Some(format!("could not be resolved ({e})")),
            },
        };
        if let Some(why) = why {
            return Some(format!("root {}'s packet {} {why}; a registration delivers each root's packet at once", n.id, n.packet));
        }
    }
    None
}

/// Item 12 on the machine's own checkout, before `graph_register::register_graph_here`. A file that cannot be read or parsed is
/// left to the registration, which refuses it in its own words.
pub fn root_packets_here(rel: &str) -> Result<(), String> {
    let (rel, _) = crate::graph_register::lap_of_graph_path(rel)?;
    let Some(root) = crate::repo_root() else { return Ok(()) };
    let Ok(g) = std::fs::read_to_string(root.join(&rel)).map_err(|e| e.to_string()).and_then(|t| crate::graph_register::parse(&t)) else {
        return Ok(());
    };
    root_packet_problem(&root, &g).or_else(|| packet_writes_problem(&root, &g, None)).map_or(Ok(()), Err)
}

/// D739 (O): each node's packet, read from the checkout, against what the node's gates let it write (graph_register.rs
/// `packet_write_problem`); `only` limits it to the nodes an extension adds.
pub fn packet_writes_problem(root: &Path, g: &Schema, only: Option<&[String]>) -> Option<String> {
    let mut read = |rel: &str| {
        let at = root.join(rel);
        if at.is_file() {
            std::fs::read_to_string(at).ok()
        } else {
            None
        }
    };
    crate::graph_register::packet_write_problem(g, only, &mut read)
}

/// The ledger's record of an extension: `new` extends `old`, adding `added`. A `graph-edge` EVENT row (every baton reader skips it)
/// from the reserved id `harmonia` with no `to`, so it is never a node's green or red, an edge's green, or a join's marker.
pub fn extend_row(lap: &str, old: &str, new: &str, added: &[String], at: u64) -> serde_json::Value {
    let mut row = edge_row(lap, END_ROW_TO, None, &[], true, at, new);
    row["extends"] = serde_json::json!(old);
    row["added"] = serde_json::json!(added);
    row
}

/// The new file against the registered one, by the schema alone: Ok(the added node ids, in the new file's order), or why it is not
/// an extension. Nothing registered may change; only nodes, and edges into them, are added.
pub fn extension_problem(old: &Schema, new: &Schema) -> Result<Vec<String>, String> {
    if new.lap != old.lap {
        return Err(format!("the file says lap {}, the registered graph lap {}", new.lap, old.lap));
    }
    if new.base != old.base {
        return Err("\"base\" changed: an extension only adds nodes and edges into them".to_string());
    }
    if new.land_gates != old.land_gates {
        return Err("\"land_gates\" changed: an extension only adds nodes and edges into them".to_string());
    }
    for o in &old.nodes {
        match new.nodes.iter().find(|n| n.id == o.id) {
            None => return Err(format!("node {} is gone: an extension only adds", o.id)),
            Some(n) if n != o => return Err(format!("node {} changed: a registered node cannot be changed, only added to", o.id)),
            Some(_) => {}
        }
    }
    for o in &old.edges {
        match new.edges.iter().find(|e| e.from == o.from && e.to == o.to) {
            None => return Err(format!("the edge {}→{} is gone: an extension only adds", o.from, o.to)),
            Some(e) if e != o => return Err(format!("the edge {}→{} changed its gates: a registered edge cannot be changed", o.from, o.to)),
            Some(_) => {}
        }
    }
    let added: Vec<String> = new.nodes.iter().filter(|n| !old.nodes.iter().any(|o| o.id == n.id)).map(|n| n.id.clone()).collect();
    if added.is_empty() {
        return Err("it adds no node: an extension adds at least one".to_string());
    }
    for e in new.edges.iter().filter(|e| !old.edges.iter().any(|o| o.from == e.from && o.to == e.to)) {
        if !added.contains(&e.to) {
            return Err(format!(
                "the new edge {}→{} goes into registered node {}: a node's in-edges decide when it is delivered, so they cannot change",
                e.from, e.to, e.to
            ));
        }
    }
    Ok(added)
}

/// The extension against the ledger, under the locks: None, or why not now. `flying`: this lap's nodes being handed on now.
pub fn extension_ledger_problem(old: &Schema, new: &Schema, ledger: &str, lap: &str, old_digest: &str, flying: &[String]) -> Option<String> {
    if !flying.is_empty() {
        return Some(format!("a hand_on of lap {lap} is running its gates now ({}): extend once it has settled (the board says when)", flying.join(", ")));
    }
    if join_fired(ledger, lap, END_ROW_TO, old_digest) {
        return Some(format!("the pass's one ring went out already ({END_TO}, or MAIN): a late node cannot join a pass that is rung"));
    }
    let reds = red_records(ledger, lap, old_digest);
    for e in new.edges.iter().filter(|e| !old.edges.iter().any(|o| o.from == e.from && o.to == e.to)) {
        if !old.nodes.iter().any(|n| n.id == e.from) {
            continue;
        }
        let done = if already_green(ledger, lap, &e.from, old_digest) {
            "green"
        } else if reds.contains_key(&e.from) {
            "red"
        } else {
            continue;
        };
        return Some(format!(
            "the new edge {}→{} leaves node {}, already handed on {done}: its hand_on ran its edges' gates once, and this edge's would never \
             run. Hang {} off a node not yet in, or make it a root",
            e.from, e.to, e.from, e.to
        ));
    }
    None
}

/// The extension itself, with the outside facts passed in: the checkout, the data dir (`lap.jsonl` and the registry), the clock and
/// git. The checks that read only files run first; then, holding the hand_on claims and the join lock (so no hand_on of the lap can
/// start and no join or pass can fire between the check and the rows), the ledger checks, the ledger's row, the registry's row.
pub fn extend_at(root: Option<&Path>, rel: &str, data: &Path, now: u64, git: &mut dyn FnMut(&[&str]) -> Result<String, String>) -> Result<String, String> {
    let (rel, lap) = crate::graph_register::lap_of_graph_path(rel)?;
    let root = root.ok_or("no checkout resolves on this machine (~/.consonance.json room_path)")?;
    let regs = registrations(&std::fs::read_to_string(data.join(REGISTRY)).unwrap_or_default());
    let reg = regs.into_iter().find(|r| r.lap == lap).ok_or_else(|| format!("lap {lap} has no registered graph to extend: register it without extend first"))?;
    if !same_path(&reg.path, &rel) {
        return Err(format!("lap {lap}'s registered graph is {}, not {rel}", reg.path));
    }
    let text = std::fs::read_to_string(root.join(&rel)).map_err(|_| format!("no readable file at {rel}"))?;
    let new = crate::graph_register::parse(&text)?;
    let blob = crate::graph_register::blob_of(root, &rel, git)?;
    if blob.eq_ignore_ascii_case(reg.digest.trim()) {
        return Err(format!("{rel} is the registered graph unchanged (git-blob {blob}): there is nothing to extend"));
    }
    let old_text = git(&["cat-file", "blob", reg.digest.trim()]).map_err(|e| {
        format!("the registered graph (git-blob {}) cannot be read back from git ({e}): commit a graph before registering it, so an extension can be checked against it", reg.digest)
    })?;
    let old = crate::graph_register::parse(&old_text).map_err(|e| format!("the registered graph (git-blob {}) does not parse now ({e})", reg.digest))?;
    let added = extension_problem(&old, &new)?;
    if let Some(why) = root_packet_problem(root, &new).or_else(|| packet_writes_problem(root, &new, Some(&added))) {
        return Err(why);
    }
    let claims = IN_FLIGHT.lock().unwrap_or_else(|p| p.into_inner());
    let at = format!("{lap}/");
    let flying: Vec<String> = claims.iter().flatten().filter_map(|k| k.strip_prefix(&at).map(str::to_string)).collect();
    let _held = JOIN.lock().unwrap_or_else(|p| p.into_inner());
    let ledger_path = data.join("lap.jsonl");
    let ledger = std::fs::read_to_string(&ledger_path).map_err(|e| format!("the lap ledger could not be read, so the lap cannot be shown open ({e})"))?;
    let rows: Vec<serde_json::Value> = ledger.lines().filter_map(|l| serde_json::from_str(l).ok()).collect();
    match crate::lap_holders::lap_state(&rows, &lap) {
        crate::lap_holders::LapState::Open(_) => {}
        crate::lap_holders::LapState::Filed => return Err(format!("lap {lap} is filed, not open")),
        crate::lap_holders::LapState::Unknown => return Err(format!("lap {lap} has no baton row: it is not open")),
    }
    if let Some(why) = extension_ledger_problem(&old, &new, &ledger, &lap, reg.digest.trim(), &flying) {
        return Err(why);
    }
    append_row(&ledger_path, &extend_row(&lap, reg.digest.trim(), &blob, &added, now)).map_err(|e| format!("the ledger's extension row could not be written ({e}); nothing is extended"))?;
    let row = serde_json::json!({ "lap": lap, "path": rel, "digest": blob, "at": now, "by": "chair", "extends": reg.digest.trim() });
    append_row(&data.join(REGISTRY), &row).map_err(|e| {
        format!("the registry row could not be written ({e}): the ledger's extension row is written, and only a registration of git-blob {blob} reads it")
    })?;
    drop(claims);
    Ok(format!(
        "register_graph (extend): {lap} {rel} extended, git-blob {} → {blob}: {} node(s) added ({}); every green, red and delivery under the \
         registered file is carried forward; hand_on refuses it if the file changes",
        reg.digest.trim(),
        added.len(),
        added.join(", ")
    ))
}

/// The extension with the machine's own facts: the room's checkout and `<data>`.
pub fn extend_graph_here(rel: &str, now: u64) -> Result<String, String> {
    let root = crate::repo_root();
    let data = crate::data_dir();
    let mut git = |a: &[&str]| match root.as_deref() {
        Some(r) => crate::graph_register::real_git(r)(a),
        None => Err("no checkout".to_string()),
    };
    extend_at(root.as_deref(), rel, &data, now, &mut git)
}

/// D738 (O): the registration a hand_on read is still the lap's newest. A hand_on reads the registry before it claims its node, so
/// an extension written between the two would leave it running the older file: after its claim it checks again, and is refused.
pub fn still_registered(regs: &[Registration], reg: &Registration) -> bool {
    regs.iter().find(|r| r.lap == reg.lap).is_some_and(|r| r.digest.trim().eq_ignore_ascii_case(reg.digest.trim()))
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
/// hand_on is refused by `already_green`, so the retry is the chair's replan (`undelivered`: the nodes not reached are the reds).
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
                Ok(how) => match append_row(ledger, &carrying(edge_row(lap, &p.from, Some(&e.to), &e.gates, true, at(), &p.reg.digest), &p.handback)) {
                    Ok(()) => Joined::Fired(Ok(how)),
                    Err(why) => Joined::Fired(Ok(format!(
                        "{how} (its green row was NOT written: {why}; the packet is out, but the lap's ring waits for {} as if it had not handed on)",
                        p.from
                    ))),
                },
                Err(why) => Joined::Fired(Err(why)),
            }
        };
        out.push((e, done));
    }
    out
}

/// The newest time on a ledger's rows of `lap`; None when it has none, or the ledger cannot be read.
fn newest_at(path: &Path, lap: &str) -> Option<u64> {
    let bytes = std::fs::read(path).ok()?;
    String::from_utf8_lossy(&bytes)
        .lines()
        .filter(|l| l.contains(lap))
        .filter_map(|l| serde_json::from_str::<serde_json::Value>(l).ok())
        .filter(|v| v.get("lap").and_then(|x| x.as_str()) == Some(lap))
        .filter_map(|v| v.get("at").and_then(|x| x.as_u64()))
        .max()
}

/// Append one row to a jsonl ledger (one write, so a line is never split by another writer's). A lap's newest row is found by its time,
/// so a row is never written earlier than the newest of its lap: a clock that stepped back would leave the baton where it was.
pub fn append_row(path: &Path, row: &serde_json::Value) -> Result<(), String> {
    use std::io::Write;
    static ONE: Mutex<()> = Mutex::new(());
    let _one = crate::harvest_guard::recover(ONE.lock());
    let mut row = row.clone();
    if let (Some(lap), Some(at)) = (row.get("lap").and_then(|x| x.as_str()), row.get("at").and_then(|x| x.as_u64())) {
        if let Some(newest) = newest_at(path, lap).filter(|n| *n > at) {
            row["at"] = serde_json::json!(newest);
        }
    }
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

/// Runs `write` with no hand_on of `lap` running and none able to start; or names the nodes being handed on now, and runs nothing.
pub(crate) fn while_none_hands_on<T>(lap: &str, write: impl FnOnce() -> T) -> Result<T, Vec<String>> {
    let claims = IN_FLIGHT.lock().unwrap_or_else(|p| p.into_inner());
    let at = format!("{lap}/");
    let flying: Vec<String> = claims.iter().flatten().filter_map(|k| k.strip_prefix(&at).map(str::to_string)).collect();
    if flying.is_empty() { Ok(write()) } else { Err(flying) }
}

/// L395 (P), M4: THE HAND-BACK SIZE BAR. A hand-back costs twice: written in the pane's context, then read whole by the next pane
/// and Harmonia. `hand_on` refuses one over `HANDBACK_BAR_BYTES`, or one whose FIRST BLOCK runs past `FIRST_BLOCK_LINES` non-blank
/// lines, before its claim: no row, nothing down the graph, the pane cuts it and hands on again. The first block is line 1 up to
/// the first line that begins `## ` (the first section heading), so a gate can find its end without reading prose; with no such
/// heading the whole file is the first block. It is the summary the next pane can stop at. Both numbers are the room's reversible
/// call, measured on 12-14..12-21's 352 hand-backs (handback/p-l395-handbar-P_2026-12-21.md): bytes p50 9,288, p90 14,819, p95
/// 19,189, max 35,254; first block p90 8 non-blank lines, max 21.
pub(crate) const HANDBACK_BAR_BYTES: usize = 16_000;
pub(crate) const FIRST_BLOCK_LINES: usize = 15;

/// The non-blank lines of the first block: line 1 up to the first `## ` heading.
pub(crate) fn first_block_lines(text: &str) -> usize {
    text.lines().take_while(|l| !l.starts_with("## ")).filter(|l| !l.trim().is_empty()).count()
}

/// The refusal for a hand-back over the bar, naming the bar; None when it is under both.
pub(crate) fn handback_bar(handback: &str, text: &str) -> Option<String> {
    let mut over = Vec::new();
    if text.len() > HANDBACK_BAR_BYTES {
        over.push(format!("it is {} bytes, over the hand-back bar of {HANDBACK_BAR_BYTES} bytes (HANDBACK_BAR_BYTES)", text.len()));
    }
    let first = first_block_lines(text);
    if first > FIRST_BLOCK_LINES {
        over.push(format!(
            "its first block (line 1 to the first `## ` heading) has {first} non-blank lines, over the first-block bar of \
             {FIRST_BLOCK_LINES} (FIRST_BLOCK_LINES)"
        ));
    }
    if over.is_empty() {
        return None;
    }
    Some(format!(
        "refused (the hand-back size bar): {handback}: {}. Nothing was recorded and nothing went down the graph. Cut it: the first \
         block is the summary the next pane stops at; detail goes under `## ` headings, cited as path:line, never pasted whole. \
         Then hand_on again.",
        over.join("; and ")
    ))
}

/// D751 (C), lever 1: A FORM-ONLY RED GOES BACK TO THE PANE. Before its reply `hand_on` runs every out-edge's gates but `tests`
/// (`quick_gate`; tests can take 45 min and run on the thread as before). When there is a red and every red is a form red
/// (graph_gates.rs, "A FORM RED"), the reply is the refusal, naming each line to fix: no row is written, nothing goes down the graph,
/// the pane stays awake and hands on again. Any other red beside a form red takes the red route, as before. A node is handed back at
/// most `FORM_RETURNS` times per registration; past that a form red takes the red route too, so a pane that cannot fix it still
/// reaches Harmonia. The count lives in memory, so an app restart starts it again.
pub(crate) const FORM_RETURNS: u32 = 2;

static FORM_RETURNED: Mutex<Option<std::collections::HashMap<String, u32>>> = Mutex::new(None);

/// The gates hand_on runs before its reply: every gate but `tests`, which the thread runs. Of `tests` only its form fault is asked
/// here (a file never added to git, a BASE: line missing); anything else counts as passed until the thread runs it.
pub(crate) fn quick_gate(name: &str, ctx: &GateCtx) -> GateResult {
    if name == "tests" {
        return match crate::graph_gates::tests_form_red(&gate_input(ctx)) {
            Some(r) => GateResult { ok: r.ok, name: r.name, out: r.out },
            None => GateResult { ok: true, name: name.to_string(), out: "not run before the reply".to_string() },
        };
    }
    run_gate(name, ctx)
}

/// The refusal to hand back, when there is a red, every red is a form red, and the node has been handed back fewer than
/// `FORM_RETURNS` times (`returned`). None: the hand_on goes on as before (green, or the red route).
pub(crate) fn form_return(lap: &str, from: &str, results: &[GateResult], returned: u32) -> Option<String> {
    let reds: Vec<&GateResult> = results.iter().filter(|r| !r.ok).collect();
    if reds.is_empty() || returned >= FORM_RETURNS || !reds.iter().all(|r| crate::graph_gates::is_form(r.ok, &r.out)) {
        return None;
    }
    let each: Vec<String> = reds.iter().map(|r| format!("- {}: {}", r.name, r.out)).collect();
    Some(format!(
        "returned to you (form only, {} of {FORM_RETURNS}): lap {lap} {from}'s hand-back is red only on its form, so nothing was recorded \
         and nothing went down the graph. Fix each as its line says (the work itself stands), then hand_on again:\n{}\nPast {FORM_RETURNS} \
         returns a form red takes the red route.",
        returned + 1,
        each.join("\n")
    ))
}

fn form_returned(key: &str) -> u32 {
    let g = FORM_RETURNED.lock().unwrap_or_else(|p| p.into_inner());
    g.as_ref().and_then(|m| m.get(key).copied()).unwrap_or(0)
}

fn count_form_return(key: &str) {
    let mut g = FORM_RETURNED.lock().unwrap_or_else(|p| p.into_inner());
    *g.get_or_insert_with(Default::default).entry(key.to_string()).or_insert(0) += 1;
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
    let called = now_ms();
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
    // L395 M4: the size bar, before the claim and the gates, so a refusal records nothing (`handback_bar`)
    match std::fs::read_to_string(resolve(handback)) {
        Ok(text) => {
            if let Some(out) = handback_bar(handback, &text) {
                crate::chair_audit(app, format!("hand_on {letter} REFUSED — {out}"));
                return out;
            }
        }
        Err(e) => {
            let out = format!("refused: {handback} could not be read for the hand-back size bar ({e})");
            crate::chair_audit(app, format!("hand_on {letter} REFUSED — {out}"));
            return out;
        }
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
    // D738 (O): an extension (or a new registration) written between the read above and this claim would leave this call running
    // the older file; `extend_at` holds the claims while it writes, so this read sees it.
    if !still_registered(&registrations(&std::fs::read_to_string(data.join(REGISTRY)).unwrap_or_default()), &p.reg) {
        unclaim(&key);
        let out = format!("refused: lap {lap}'s graph was registered again (extended) while this hand_on was read; hand on again");
        crate::chair_audit(app, format!("hand_on {letter} REFUSED — {out}"));
        return out;
    }
    // D751 lever 1: a form-only red goes back to this pane now, with no record (`form_return`)
    let mut quick: Vec<GateResult> = Vec::new();
    if let Some(why) = crate::guarded(|| quick = run_each(&p, handback, &quick_gate).into_iter().flat_map(|(_, _, r)| r).collect()) {
        unclaim(&key);
        let out = format!("refused: a gate stopped on a fault of its own ({why}); nothing was recorded and nothing went down the graph");
        crate::chair_audit(app, format!("hand_on {letter} REFUSED — {out}"));
        return out;
    }
    let fkey = format!("{key}/{}", p.reg.digest);
    if let Some(out) = form_return(&lap, &p.from, &quick, form_returned(&fkey)) {
        count_form_return(&fkey);
        unclaim(&key);
        crate::chair_audit(app, format!("hand_on {letter} RETURNED (form only) — {}", out.lines().next().unwrap_or_default()));
        return out;
    }
    let to = match &p.ready {
        Ready::Edges { edges } => edges.iter().map(|i| p.graph.edges[*i].to.clone()).collect::<Vec<_>>().join(", "),
        Ready::Sink => END_TO.to_string(),
        Ready::NoEdge { .. } => END_TO.to_string(),
    };
    let reply = if p.ready == Ready::Sink {
        crate::chair_audit(app, format!("hand_on {letter}: lap {lap} {}→{to} accepted; a sink, its land gates running", p.from));
        format!(
            "accepted: lap {lap} {}→{to}. This node is a sink (no edge out): the graph's land gates run now. On green this session \
             starts fresh (its transcript is set aside), and once every node not downstream of a red is in the app rings {END_TO} (the \
             lander) once with every node's hand-back; until then the board says which nodes are left. On red the pass goes on without \
             this node: its record goes to {END_TO} in that ring, not to land. Only {END_TO} not awake rings MAIN, red, with the \
             reason. The outcome goes to the board. Nothing more is owed from you.",
            p.from
        )
    } else {
        crate::chair_audit(app, format!("hand_on {letter}: lap {lap} {}→{to} accepted; gates running", p.from));
        format!(
            "accepted: lap {lap} {}→{to}. Every out-edge's gates run now; when all are green each next pane gets its packet (a node \
             joining several edges gets it when its last one is green) and this session starts fresh; on any red nothing is \
             delivered from this node and the pass goes on without it: its record (the gate output) goes to {END_TO} in the pass's \
             one ring, not to land. The outcome goes to the board. Nothing more is owed from you on this node.",
            p.from
        )
    };
    let (a, hb) = (app.clone(), handback.to_string());
    // on disk from here until it is finished: an app that closes with the gates running says so at its next launch
    let running = crate::waiting::Running { key: key.clone(), letter: letter.clone(), handback: handback.to_string(), sending: Vec::new() };
    if let Err(e) = note_running(&data.join(crate::waiting::RUNNING_FILE), Some(running), &key) {
        crate::chair_audit(app, format!("hand_on {letter}: {key} could not be written to the list of running hand_ons ({e}); if the app closes before its gates finish, nothing will say so"));
    }
    std::thread::spawn(move || {
        // L370 piece 5 (C's §4.1): a `premise_disputed:` in this hand-back goes to MAIN as its own counted back-edge, with the
        // registered graph's lap (two open pane-held laps cannot be told apart from the ledger). A dispute is not a replan, so the
        // edge still runs. Once per accepted node, after the claim. L377: a sink too, here and only here, because the ring to
        // Harmonia routes no dispute (it carries every node's hand-back, and each was routed at its own hand_on; L383: the
        // end ring's executor no longer routes at all).
        // forward slashes: premise::handback_names finds the name after `handback/`, which a Windows absolute path would not carry
        let (fell, off) = run_claimed(&crate::data_dir().join(crate::waiting::RUNNING_FILE), &key, || {
            let _as_of = crate::AsOfHandOn::begin(called);
            crate::route_premise_on(&a, &letter, &hb.replace('\\', "/"), Some(&p.reg.lap));
            finish(&a, &letter, &hb, &p, root.as_deref());
        });
        if let Some(why) = fell {
            hand_on_fell(&a, &letter, &hb, &key, &why, &p);
        }
        if let Err(e) = off {
            crate::chair_audit(&a, format!("hand_on {letter}: {key} is finished and could not be taken off the list of running hand_ons ({e}); the next launch will say it was dropped"));
        }
    });
    reply
}

/// Who can finish a hand_on that stopped half-way (true: the chair), and what they are told. A green node's second hand_on is refused, so
/// once its green is written only the chair can send what had not gone out.
fn fell_words(handback: &str, key: &str, why: &str, green: bool) -> (bool, String) {
    let head = format!("[delivery, from the app] The hand_on of {handback} ({key}) was accepted, and then the app's own code stopped on a fault while it ran ({why}).");
    if green {
        (true, format!("{head} Its green is on the ledger, so its pane cannot hand on again, and a next node's packet or the lap's ring to {END_TO} may not have gone out. Read the board for what {key} sent, and send the rest by hand."))
    } else {
        (false, format!("{head} Nothing went on from it. Call hand_on again with the same path. If it stops again, raise_pull."))
    }
}

/// The gates, or what follows them, stopped on a fault of the app's own. The lap would wait on this node with nobody knowing, so it is
/// said, and whoever can finish it is told (`fell_words`).
fn hand_on_fell(app: &tauri::AppHandle, letter: &str, handback: &str, key: &str, why: &str, p: &Prepared) {
    use tauri::Manager;
    let ledger = std::fs::read_to_string(crate::data_dir().join("lap.jsonl")).unwrap_or_default();
    let (chair, text) = fell_words(handback, key, why, already_green(&ledger, &p.reg.lap, &p.from, &p.reg.digest));
    let to = if chair { Some(crate::MAIN_SID.to_string()) } else { crate::read_letters().into_iter().find(|(_, l)| l.eq_ignore_ascii_case(letter)).map(|(pane, _)| pane) };
    let told = match to {
        Some(pane) => {
            let text = crate::with_send_stamp(&text, chrono::Utc::now());
            app.state::<crate::Inbox>().push(&pane, text, format!("a hand_on stopped: {key}"), std::time::Instant::now());
            if chair { "the chair is told, to send what did not go out" } else { "its pane is told to hand on again" }
        }
        None => "no pane has that letter, so nobody is told but this row",
    };
    crate::chair_audit(app, format!("hand_on {letter}: {key} STOPPED on a fault of the app's own ({why}); {told}"));
}

/// A claimed hand_on's work, to its end. Whatever ends it, a panic included, the node comes off the list of running hand_ons and then
/// its claim is given up (in that order, or the next call's own entry could be the one taken off). What it panicked with, and whether
/// the list was written.
fn run_claimed(running: &Path, key: &str, work: impl FnOnce()) -> (Option<String>, Result<(), String>) {
    let fell = crate::guarded(work);
    let off = note_running(running, None, key);
    unclaim(key);
    (fell, off)
}

/// The red rows of the nodes a green node's failed packets did not reach, one each. None when none of its packets went out: it has handed
/// nothing on, so the red is its own and it may hand on again. With one out, that branch is being worked on: a red of the sender would
/// write off every node below it, this branch included.
fn undelivered(ledger: &str, p: &Prepared, failed: &[(&Edge, String)], at: u64) -> Option<Vec<serde_json::Value>> {
    let lap = p.reg.lap.as_str();
    already_green(ledger, lap, &p.from, &p.reg.digest).then(|| {
        failed
            .iter()
            .map(|(e, why)| red_row(lap, &e.to, None, &format!("its packet from {} was not delivered, so it never started: {why}", p.from), &[], at, &p.reg.digest, ""))
            .collect()
    })
}

/// A green node with some packets out and some not: the ones not reached are the reds, and the pass goes on with the rest.
fn cut_off(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, why: &str, rows: &[serde_json::Value], root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    let ids: Vec<&str> = rows.iter().filter_map(|r| r.get("from").and_then(|f| f.as_str())).collect();
    crate::chair_audit(app, format!("hand_on {letter}: {} RED — {why}. The packets that went out stand; {} and what follows from there is not to land.", label(lap, &p.from, &ids.join(", ")), ids.join(", ")));
    let ledger = crate::data_dir().join("lap.jsonl");
    let Some((own, others)) = rows.split_last() else { return };
    for r in others {
        if let Err(e) = append_row(&ledger, r) {
            crate::chair_audit(app, format!("hand_on {letter}: a red row was NOT written ({e}), so the lap's ring waits for a node that never got its packet: {r}"));
        }
    }
    match settle(app, letter, p, root, Some(own)) {
        Passed::Waiting(left) => crate::chair_audit(app, format!("hand_on {letter}: {} the pass goes on; {END_TO} is rung once these are in: {}", end_label(lap), left.join(", "))),
        Passed::Done => crate::chair_audit(app, format!("hand_on {letter}: {} the pass's one ring went out already, so this red is on the ledger and the board only", end_label(lap))),
        Passed::Harmonia { .. } | Passed::Main { .. } | Passed::Failed(_) => return,
    }
    let ring = format!("hand_on {}", norm(handback));
    if !crate::fresh_after_ring(app, letter, &ring) {
        crate::cut_at_handback_after_ring(app, letter, &ring);
    }
}

/// The list of hand_ons whose gates are running: `key`'s entry out, and `add` in.
fn note_running(path: &Path, add: Option<crate::waiting::Running>, key: &str) -> Result<(), String> {
    change_running(path, |all| {
        all.retain(|r| r.key != key);
        all.extend(add);
    })
}

/// The list of running hand_ons, read, changed and written back. One writer at a time.
fn change_running(path: &Path, change: impl FnOnce(&mut Vec<crate::waiting::Running>)) -> Result<(), String> {
    static WRITE: Mutex<()> = Mutex::new(());
    let _one = crate::harvest_guard::recover(WRITE.lock());
    let mut all: Vec<crate::waiting::Running> = crate::read_registry(path)?;
    change(&mut all);
    crate::write_registry(path, &all)
}

/// What a launch says of a hand_on the close cut off, and to whom.
#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) enum CutOff {
    /// nothing went on from it: its pane hands on again
    Again(String),
    /// something went, or may have: the pane cannot finish it, the chair can
    Chair(String),
    /// all of it had gone out
    Whole,
}

/// What of this hand_on had gone out when the app closed, read off the lap's ledger and the note of what was being sent (`noting`).
/// `facts`: the lap's registration, its graph and the ledger's text, or why they could not be read. `named`: what this launch has already
/// told the chair to send, so a join cut off under two of its in-edges is owed once.
/// A node with a green row cannot hand on again (`already_green`), so whatever it still owes is the chair's to send. A send that was noted
/// and has no row may have arrived: it is never called unsent, or the chair would send it twice.
fn after_a_close(r: &crate::waiting::Running, facts: &Result<(Registration, Graph, String), String>, named: &mut HashSet<String>) -> CutOff {
    let head = format!("[delivery, from the app] The app closed while the hand_on of {} ({}, pane {}) was being sent on.", r.handback, r.key, r.letter);
    let (reg, g, ledger) = match facts {
        Ok((reg, g, ledger)) => (reg, g, ledger.as_str()),
        Err(why) => {
            return CutOff::Chair(format!(
                "{head} What of it had gone out could not be read ({why}). Read the board for {}, look in the panes that come after it, and send by hand what is not there.",
                r.key
            ))
        }
    };
    let node = r.key.split_once('/').map(|(_, n)| n).unwrap_or_default();
    let (lap, digest) = (reg.lap.as_str(), reg.digest.as_str());
    let green = already_green(ledger, lap, node, digest);
    let reds = red_records(ledger, lap, digest);
    let (mut unsent, mut maybe) = (Vec::new(), Vec::new());
    for e in g.edges.iter().filter(|e| e.from == node && !reds.contains_key(&e.to)) {
        let begun = r.sending.contains(&e.to);
        let own = edge_green(ledger, lap, node, &e.to, digest);
        let ins = in_edges(g, &e.to);
        let left: Vec<String> = join_left(ledger, lap, &ins, &e.to, digest).into_iter().filter(|n| n != node).collect();
        let gone = if ins.len() > 1 { join_fired(ledger, lap, &e.to, digest) || (own && !left.is_empty()) } else { own };
        if gone || !(green || begun) || !named.insert(format!("{lap}/{}", e.to)) {
            continue;
        }
        let to = g.nodes.iter().find(|n| n.id == e.to);
        let what = format!(
            "{}, pane {}, its packet {}",
            label(lap, node, &e.to),
            to.map(|n| n.pane.trim().to_ascii_uppercase()).unwrap_or_default(),
            to.map(|n| n.packet.as_str()).unwrap_or_default()
        );
        if begun {
            maybe.push(what);
        } else if left.is_empty() {
            unsent.push(what);
        } else {
            unsent.push(format!("{what} (it joins several nodes and the ledger does not have this one's green, so the app will not send it: send it once {} handed on)", left.join(", ")));
        }
    }
    // the lap's one ring: owed once every node is in, whichever of them was the last
    if (green || reds.contains_key(node)) && pass_left(ledger, lap, g, digest).is_empty() && !pass_rung(ledger, lap, digest) {
        let begun = r.sending.iter().any(|s| s == END_ROW_TO);
        if (green || begun) && named.insert(format!("{lap}/{END_ROW_TO}")) {
            if begun { &mut maybe } else { &mut unsent }.push(format!("the lap's ring to {END_TO}, that every node of {lap} is in"));
        } else if !green {
            return CutOff::Again(crate::waiting::dropped_hand_on(r)); // a red may be handed on again, and that rings
        }
    }
    if unsent.is_empty() && maybe.is_empty() {
        let recorded = green || reds.contains_key(node);
        return if recorded { CutOff::Whole } else { CutOff::Again(crate::waiting::dropped_hand_on(r)) };
    }
    let mut text = head;
    if green {
        text.push_str(" Its green is on the ledger, so its pane cannot hand on again: what is named here is yours to send by hand. What is not named had gone out, or waits on another node.");
    }
    for w in &unsent {
        text.push_str(&format!("\nNOT SENT: {w}."));
    }
    for w in &maybe {
        text.push_str(&format!("\nMAY HAVE ARRIVED: {w}. It was being written when the app closed: look there first, and send it only if it is not there."));
    }
    if !green && !reds.contains_key(node) {
        text.push_str(&format!(
            "\nThe ledger has no green of {node} yet, so the lap still waits for it. When you have looked, have pane {} call hand_on again with the same path: that sends every \
             packet of {node}, so if one did arrive, tell its pane first that the next copy is a repeat.",
            r.letter
        ));
    }
    CutOff::Chair(text)
}

/// One send of a hand_on, on the running list before it begins (`Running::sending`), so a close in the middle of it is not taken for one
/// before it. A send that was refused comes off again; one that went stays, and its row on the ledger says that it went.
fn noting(path: &Path, key: &str, to: &str, say: &dyn Fn(String), send: impl FnOnce() -> Result<String, String>) -> Result<String, String> {
    let mark = |on: bool| {
        let done = change_running(path, |all| {
            for r in all.iter_mut().filter(|r| r.key == key) {
                r.sending.retain(|s| s != to);
                if on {
                    r.sending.push(to.to_string());
                }
            }
        });
        if let Err(e) = done {
            say(format!("{key}: that its send to {to} {} could not be written to the list of running hand_ons ({e}); if the app closes now, the next launch may say the wrong thing of it", if on { "began" } else { "was refused" }));
        }
    };
    mark(true);
    let out = send();
    if out.is_err() {
        mark(false);
    }
    out
}

/// `noting` on the app's own list, for this hand_on.
fn noted(app: &tauri::AppHandle, letter: &str, p: &Prepared, to: &str, send: impl FnOnce() -> Result<String, String>) -> Result<String, String> {
    let say = |w: String| crate::chair_audit(app, format!("hand_on {letter}: {w}"));
    noting(&crate::data_dir().join(crate::waiting::RUNNING_FILE), &format!("{}/{}", p.reg.lap, p.from), to, &say, send)
}

/// A lap's registration, its graph as it was registered, and the ledger, for `after_a_close`.
fn registered_now(lap: &str) -> Result<(Registration, Graph, String), String> {
    let data = crate::data_dir();
    let regs = std::fs::read_to_string(data.join(REGISTRY)).map_err(|e| format!("the graph registry could not be read: {e}"))?;
    let reg = registrations(&regs).into_iter().find(|r| r.lap == lap).ok_or_else(|| format!("no registration of lap {lap} is in the registry"))?;
    let root = crate::repo_root().ok_or("no repository root")?;
    let path = if Path::new(&reg.path).is_absolute() { PathBuf::from(&reg.path) } else { root.join(&reg.path) };
    let now = crate::git_out(&root, &["hash-object", "--no-filters", &path.display().to_string()], std::time::Duration::from_secs(10)).map_err(|e| format!("{} could not be hashed: {e}", reg.path))?;
    if !now.trim().eq_ignore_ascii_case(reg.digest.trim()) {
        return Err(format!("{} changed since it was registered", reg.path));
    }
    let g = std::fs::read_to_string(&path).map_err(|e| e.to_string()).and_then(|t| parse_graph(&t)).map_err(|e| format!("{}: {e}", reg.path))?;
    let ledger = std::fs::read_to_string(data.join("lap.jsonl")).map_err(|e| format!("the lap ledger could not be read: {e}"))?;
    Ok((reg, g, ledger))
}

/// At launch: every hand_on the last run accepted and did not finish (`after_a_close`). One from which nothing went is its pane's to hand on
/// again; one that was cut off in its sending is the chair's, told what did not go; each is said on the board. The list is then emptied.
pub(crate) fn dropped_hand_ons_at_launch(app: &tauri::AppHandle) {
    use tauri::Manager;
    let path = crate::data_dir().join(crate::waiting::RUNNING_FILE);
    let dropped: Vec<crate::waiting::Running> = match crate::read_registry(&path) {
        Ok(d) => d,
        Err(e) => return crate::chair_audit(app, format!("the list of running hand_ons could not be read ({e}): a hand_on the last run dropped is not named here")),
    };
    if dropped.is_empty() {
        return;
    }
    let letters = crate::read_letters();
    let push = |pane: &str, text: &str, label: String| app.state::<crate::Inbox>().push(pane, crate::with_send_stamp(text, chrono::Utc::now()), label, std::time::Instant::now());
    let mut named = HashSet::new();
    for r in &dropped {
        let facts = registered_now(r.key.split_once('/').map(|(lap, _)| lap).unwrap_or_default());
        let said = match after_a_close(r, &facts, &mut named) {
            CutOff::Again(text) => match letters.iter().find(|(_, l)| l.eq_ignore_ascii_case(&r.letter)) {
                Some((pane, _)) => {
                    push(pane, &text, format!("hand on again: {}", r.key));
                    "before its gates finished, so nothing went on from it; its pane is told to hand on again".to_string()
                }
                None => "before its gates finished, so nothing went on from it; no pane has that letter, so nobody is told but this row".to_string(),
            },
            CutOff::Chair(text) => {
                push(crate::MAIN_SID, &text, format!("a hand_on was cut off: {}", r.key));
                format!("while it was being sent on; the chair is told: {}", text.replace('\n', " · "))
            }
            CutOff::Whole => "after all of it had gone out; nothing is owed".to_string(),
        };
        crate::chair_audit(app, format!("hand_on {}: {} was accepted and the app closed {said}", r.letter, r.key));
    }
    if let Err(e) = crate::write_registry(&path, &Vec::<crate::waiting::Running>::new()) {
        crate::chair_audit(app, format!("the list of running hand_ons could not be emptied ({e}); the next launch will name these again"));
    }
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

/// Is every red of this hand_on a tests gate that never got its turn on a busy machine? Then nothing is known against the work. An
/// edge with no gates is not such a red.
fn only_not_run(runs: &[(Edge, bool, Vec<GateResult>)]) -> bool {
    runs.iter().filter(|(_, ok, _)| !ok).all(|(_, _, r)| {
        let mut reds = r.iter().filter(|g| !g.ok).peekable();
        reds.peek().is_some() && reds.all(|g| crate::graph_gates::is_not_run(g.ok, &g.out))
    })
}

/// The tests never started: no row is written, nothing goes down the graph, the pane keeps its thread and is told to hand on again.
fn ask_again(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared) {
    use tauri::Manager;
    let key = format!("{}/{}", p.reg.lap, p.from);
    let told = match crate::read_letters().into_iter().find(|(_, l)| l.eq_ignore_ascii_case(letter)) {
        Some((pane, _)) => {
            let text = format!(
                "[delivery, from the app — not the keeper] Your hand_on of {handback} ({key}) went nowhere yet: the machine was busy and its tests \
                 never started. Nothing is wrong with the work and nothing was recorded. Call hand_on again with the same path."
            );
            app.state::<crate::Inbox>().push(&pane, crate::with_send_stamp(&text, chrono::Utc::now()), format!("hand on again: {key}"), std::time::Instant::now());
            "its pane is told to hand on again"
        }
        None => "no pane has that letter, so nobody is told but this row",
    };
    crate::chair_audit(app, format!("hand_on {letter}: {key} NOT RUN — the machine was busy and its tests never started; no red is recorded; {told}"));
}

/// Steps 2-4, on the thread. Every edge's gates first (a sink's land gates); any red → `red` (the pass goes on without this node)
/// and nothing is delivered from it. Then a sink joins at Harmonia (`land_sink`); any other node delivers each edge (`fan_out`)
/// and retires once, or goes `red` naming every edge that was not delivered. D735: a green node in a pass that already has a red
/// may be the last one in, so it asks the pass (`settle`) before it retires.
fn finish(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    let runs = run_each(p, handback, &run_gate);
    let results: Vec<GateResult> = runs.iter().flat_map(|(_, _, r)| r.clone()).collect();
    let red_edge = runs.iter().find(|(_, ok, _)| !ok).map(|(e, _, _)| e);
    if red_edge.is_some() && only_not_run(&runs) {
        ask_again(app, letter, handback, p);
        return;
    }
    if runs.is_empty() || red_edge.is_some() {
        let why = match (&p.ready, red_edge) {
            (Ready::NoEdge { why }, _) => why.clone(),
            (_, Some(e)) if runs.iter().any(|(x, _, r)| x == e && r.is_empty()) => {
                format!("the edge {}→{} has no gates, and an edge with no gates is not run green", e.from, e.to)
            }
            _ => format!("{} of {} gates red", results.iter().filter(|r| !r.ok).count(), results.len()),
        };
        red(app, letter, handback, p, red_edge, &why, &results, root);
        return;
    }
    if p.ready == Ready::Sink {
        land_sink(app, letter, handback, p, root);
        return;
    }
    let ledger = crate::data_dir().join("lap.jsonl");
    let sent = fan_out(&ledger, p, &now_ms, &mut |e, froms| noted(app, letter, p, &e.to, || deliver(app, lap, p, e, froms, root)));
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
        match undelivered(&std::fs::read_to_string(&ledger).unwrap_or_default(), p, &failed, now_ms()) {
            Some(rows) => cut_off(app, letter, handback, p, &why, &rows, root),
            None => red(app, letter, handback, p, Some(*first), &why, &results, root),
        }
        return;
    }
    // D735: with a red on the ledger this green may be the last node not downstream of it (its join waits on the red for ever)
    if !red_nodes(&std::fs::read_to_string(&ledger).unwrap_or_default(), lap, &p.graph, &p.reg.digest).is_empty()
        && matches!(settle(app, letter, p, root, None), Passed::Harmonia { .. })
    {
        return; // the ring retired the sender (delivered: the exec; queued: `settle`)
    }
    let ring = format!("hand_on {}", norm(handback));
    if !crate::fresh_after_ring(app, letter, &ring) {
        crate::cut_at_handback_after_ring(app, letter, &ring);
    }
}

/// D735 (O): THE PASS's ring for this hand_on (`pass_once`), through the app's doors: Harmonia by the end ring's executor
/// (`pane_call_librarian_exec`), MAIN only when Harmonia refuses it (`ring_main`). Posts what the ring did; a Waiting or Done is
/// the caller's to say. The sender: delivered, the exec retired it; queued behind Harmonia's turn, it is retired here.
fn settle(app: &tauri::AppHandle, letter: &str, p: &Prepared, root: Option<&Path>, own: Option<&serde_json::Value>) -> Passed {
    let lap = p.reg.lap.as_str();
    let ledger = crate::data_dir().join("lap.jsonl");
    // each ring is noted before it goes, and Harmonia's refusal takes the note off again, as a refused packet's does
    let mut harmonia = |text: &str| {
        let ring = || match crate::pane_call_librarian_exec(app, Some(letter), text) {
            reply if matches!(end_outcome(&reply), EndRing::Refused(_)) => Err(reply),
            reply => Ok(reply),
        };
        noted(app, letter, p, END_ROW_TO, || ring()).unwrap_or_else(|refused| refused)
    };
    let out = pass_once(&ledger, p, letter, root, own, &mut harmonia, &mut |text| noted(app, letter, p, END_ROW_TO, || ring_main(app, letter, p, text)));
    let to_main = label(lap, &p.from, "MAIN");
    match &out {
        Passed::Harmonia { reply, text, queued } => {
            crate::chair_audit(app, format!("hand_on {letter}: {} {reply}", end_label(lap)));
            if *queued && !crate::fresh_after_ring(app, letter, text) {
                crate::cut_at_handback_after_ring(app, letter, text);
            }
        }
        Passed::Main { why, rung: Ok(how) } => {
            crate::chair_audit(app, format!("hand_on {letter}: {to_main} RED ({END_TO} was not rung: {why}) -> Main {how}; the baton is the chair's"));
        }
        Passed::Main { why, rung: Err(e) } => {
            crate::chair_audit(app, format!("hand_on {letter}: {to_main} RED ({END_TO} was not rung: {why}) and MAIN was NOT rung ({e}); the baton is not moved"));
        }
        Passed::Failed(why) => {
            let why = format!("the pass could not be decided: {why}");
            let said = match ring_main(app, letter, p, &fallback_message(lap, &p.from, letter, &why, "(none was made)")) {
                Ok(how) => format!("-> Main {how}"),
                Err(e) => format!("and MAIN was NOT rung ({e})"),
            };
            crate::chair_audit(app, format!("hand_on {letter}: {to_main} RED ({why}) {said}"));
        }
        Passed::Waiting(_) | Passed::Done => {}
    }
    out
}

/// THE END (L378, his flow: the librarian, the chair, the builders, Harmonia, the librarian), on the thread, after the sink's land
/// gates went green. This sink's `graph-edge` row to harmonia, then THE PASS (`settle` → `pass_once`, D735: was `join_once` over the
/// sinks): under the join's lock, once every node is in that is neither red nor downstream of a red and no marker is there, the app
/// makes the ONE ring (`pane_call_librarian_exec`, the app's own call to Harmonia since L383 took a pane's row 2 out of the table;
/// it routes no dispute, each hand_on routed its own), labelled `[graph:<lap> →Harmonia]` and carrying every node's hand-back. A
/// sink that is not the last says "green; waiting on <nodes left>" on the board and is retired at its green. The ringing sink:
/// delivered, the exec retired it; queued behind Harmonia's turn, `settle` retires it; refused (Harmonia not awake), MAIN is rung
/// red with the exec's words and the pass's text, and the marker is written once MAIN has it (a retry is the chair's replan).
fn land_sink(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    let e = land_edge(&p.graph, &p.from);
    let own = edge_row(lap, &p.from, Some(END_ROW_TO), &e.gates, true, now_ms(), &p.reg.digest);
    let own = carrying(own, &p.handback);
    let ring = format!("hand_on {}", norm(handback));
    match settle(app, letter, p, root, Some(&own)) {
        Passed::Waiting(left) => {
            crate::chair_audit(app, waiting_line(letter, lap, &p.from, END_TO, &left));
            if !crate::fresh_after_ring(app, letter, &ring) {
                crate::cut_at_handback_after_ring(app, letter, &ring);
            }
        }
        Passed::Done => {
            crate::chair_audit(app, format!("hand_on {letter}: {} green; the pass's one ring went out already ({END_TO}, or MAIN when {END_TO} was not awake)", label(lap, &p.from, END_TO)));
            if !crate::fresh_after_ring(app, letter, &ring) {
                crate::cut_at_handback_after_ring(app, letter, &ring);
            }
        }
        Passed::Harmonia { .. } | Passed::Main { .. } | Passed::Failed(_) => {}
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
    // a builder being started again is out of the pane list for a second or two: its packet is held, not refused
    let door = crate::ring_door(crate::harvest_guard::recover(panes.0.lock()).contains_key(&tid), crate::respawning(&tid));
    if door == crate::RingDoor::Refuse {
        return Err(format!("pane {want} is not awake"));
    }
    let role = crate::harvest_guard::recover(app.state::<crate::PaneRoles>().0.lock()).get(&tid).cloned().unwrap_or_else(|| "human".to_string());
    crate::chair_target_guard(&tid, &role).map_err(|e| format!("pane {want}: {e}"))?;
    let msg = crate::with_send_stamp(&text, chrono::Utc::now());
    let pv = preview(&text);
    if let Some(held) = crate::hold_for_respawn(app, door, &tid, &msg, &pv) {
        return Ok(format!("queued ({held})"));
    }
    if let Some(held) = crate::hold_for_pending_cut(app, &tid, &msg, &pv) {
        return Ok(format!("held for a pending cut ({held})"));
    }
    if let Some(held) = crate::cut_before_dispatch(app, &tid, &msg, &pv) {
        return Ok(format!("held for a cut before dispatch ({held})"));
    }
    if let Some(reply) = crate::gate_or_queue(app, &tid, &msg, &pv) {
        return queued_or_refused(reply);
    }
    let cap = crate::capture_path(&tid);
    let before = std::fs::metadata(&cap).map(|m| m.len()).unwrap_or(0);
    let submit = crate::inject_to_pane(&panes, &tid, &msg, &app.state::<crate::PaneEmus>())?;
    if submit == crate::Submit::Waiting {
        return Ok(format!("queued ({})", crate::still_waiting(app, &tid, &pv)));
    }
    let receipt = crate::delivery_receipt(crate::await_render(&cap, before, &crate::receipt_needle(&text), &crate::receipt_needle_tail(&text)), submit);
    // C's §4: the counted row in the one shape, so lap-row's gate and the chip count a direct edge (the drain writes a queued one)
    crate::chair_audit(app, crate::graph_delivery_row(false, lap, from, &to.id, &want, &format!("{receipt:?}"), &pv));
    Ok(format!("delivered [{receipt:?}]"))
}

/// What the gate's reply means for a packet: in the queue, or refused, with nothing written (the pane's child exited). A refusal taken
/// for a queued packet would put the node down as delivered when nobody has it. PURE.
fn queued_or_refused(reply: String) -> Result<String, String> {
    if end_outcome(&reply) == EndRing::Queued {
        Ok(format!("queued ({reply})"))
    } else {
        Err(reply)
    }
}

/// Red or no edge (D735, O; D733 piece 1: was "MAIN is rung with the output"): the red is the PASS's, not the chair's. The board
/// gets the red's own text (`red_message`, gate output whole); the red's row (ok false, carrying its path, `why` and gate output)
/// goes on the ledger; then the pass is asked (`settle`): the ring to Harmonia goes once every node not downstream of a red is in,
/// and names this node and its descendants not to land. The sender is retired at its red, as a green sink is at its green, unless
/// the ring retired it. MAIN hears of it only when Harmonia cannot take the ring (`settle` → `ring_main`).
fn red(app: &tauri::AppHandle, letter: &str, handback: &str, p: &Prepared, edge: Option<&Edge>, why: &str, results: &[GateResult], root: Option<&Path>) {
    let lap = p.reg.lap.as_str();
    crate::chair_audit(app, format!("hand_on {letter}: {}", red_message(lap, &p.from, letter, handback, why, results)));
    let own = red_row(lap, &p.from, edge, why, results, now_ms(), &p.reg.digest, handback);
    let at = label(lap, &p.from, END_TO);
    let said = match settle(app, letter, p, root, Some(&own)) {
        Passed::Waiting(left) => format!("hand_on {letter}: {at} RED; the pass goes on: {END_TO} is rung once {} {} in", left.join(", "), if left.len() == 1 { "is" } else { "are" }),
        Passed::Done => format!("hand_on {letter}: {at} RED after the pass's one ring went out ({END_TO}, or MAIN when {END_TO} was not awake): its record is on the ledger and the board, not in that ring"),
        Passed::Harmonia { .. } | Passed::Main { .. } | Passed::Failed(_) => return,
    };
    crate::chair_audit(app, said);
    let ring = format!("hand_on {}", norm(handback));
    if !crate::fresh_after_ring(app, letter, &ring) {
        crate::cut_at_handback_after_ring(app, letter, &ring);
    }
}

/// The one way to MAIN left on a graph (D735): the pass's ring when Harmonia refused it, or a pass that could not be decided. The
/// doors are the old red ring's, moved here unchanged: a chair being started again is held for, a busy one queued, else the write,
/// its receipt and the counted `graph-red` row. Ok(how it went), or Err(why MAIN was not rung).
fn ring_main(app: &tauri::AppHandle, letter: &str, p: &Prepared, text: &str) -> Result<String, String> {
    use tauri::Manager;
    let lap = p.reg.lap.as_str();
    let msg = crate::with_send_stamp(text, chrono::Utc::now());
    let pv = preview(text);
    let panes = app.state::<crate::Panes>();
    // L370 piece 8: a chair being started again at lap close is out of the pane map for a second or two; its ring is held, not refused
    let door = crate::ring_door(crate::harvest_guard::recover(panes.0.lock()).contains_key(crate::MAIN_SID), crate::respawning(crate::MAIN_SID));
    let rung: Result<String, String> = if door == crate::RingDoor::Refuse {
        Err("the Main orchestrator is not awake".to_string())
    } else if let Some(reply) = crate::hold_for_respawn(app, door, crate::MAIN_SID, &msg, &pv).or_else(|| crate::gate_or_queue(app, crate::MAIN_SID, &msg, &pv)) {
        queued_or_refused(reply)
    } else {
        let cap = crate::capture_path(crate::MAIN_SID);
        let before = std::fs::metadata(&cap).map(|m| m.len()).unwrap_or(0);
        crate::inject_to_pane(&panes, crate::MAIN_SID, &msg, &app.state::<crate::PaneEmus>()).map(|submit| {
            if submit == crate::Submit::Waiting {
                return format!("queued ({})", crate::still_waiting(app, crate::MAIN_SID, &pv));
            }
            let r = crate::delivery_receipt(crate::await_render(&cap, before, &crate::receipt_needle(text), &crate::receipt_needle_tail(text)), submit);
            // C's §4: the red ring's counted row in the one shape (the drain writes a queued one)
            crate::chair_audit(app, crate::graph_delivery_row(true, lap, &p.from, "MAIN", letter, &format!("{r:?}"), &pv));
            format!("delivered [{r:?}]")
        })
    };
    rung
}

#[cfg(test)]
mod tests {
    use crate::test_scratch::Limited as _;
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

    /// AMENDED D735 (pane O), by rule: the red's text is labelled to Harmonia, not MAIN (D733 piece 1, seam (c)); renamed from
    /// `the_red_ring_to_main_carries_every_gate_output`. The gate output it carries is unchanged.
    #[test]
    fn the_red_s_text_carries_every_gate_output() {
        let r = vec![GateResult { ok: false, name: "tests".into(), out: "1 failed\n".into() }, GateResult { ok: true, name: "scope".into(), out: "ok".into() }];
        let m = red_message("D900", "n1", "C", "handback/h1.md", "1 of 2 gates red", &r);
        assert!(m.starts_with("[graph:D900 n1→Harmonia] RED"), "{m}");
        assert!(m.contains("gate tests: RED — 1 failed") && m.contains("gate scope: green — ok"), "{m}");
    }

    #[test]
    fn the_rows_have_the_seam_shapes() {
        let e = edge_row("D900", "n1", Some("n2"), &["digest".into()], true, 5, "d1");
        assert_eq!(e, serde_json::json!({"lap":"D900","stage":"chain","chain":"graph-edge","from":"n1","to":"n2","gates":["digest"],"ok":true,"at":5,"by":"app","digest":"d1"}));
        // AMENDED D735 (pane O), by rule (seam (a)): the red's baton row passes to Harmonia's station, `panes`; was `chair`. The
        // chair's row is now the fallback's, `main_baton_row`, written only when Harmonia could not take the ring.
        let b = red_baton_row("D900", "graph red", 6);
        assert_eq!((b["chain"].as_str(), b["holder"].as_str(), b["by"].as_str()), (Some("handbacks-in"), Some("panes"), Some("panes")));
        let m = main_baton_row("D900", "graph: Harmonia was not rung", 7);
        assert_eq!((m["chain"].as_str(), m["holder"].as_str(), m["by"].as_str()), (Some("handbacks-in"), Some("chair"), Some("panes")));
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
                            // the barrier first: a panic ahead of it would leave the other thread waiting on it for good
                            br.wait();
                            let own = edge_row("D901", me, Some(END_ROW_TO), &["scope".into()], true, 1, "d1");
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
        assert!(crate::fresh_start::is_handback_ring(&e), "still a hand-back by the cut's rule: {e}");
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
        crate::read_src(f).unwrap_or_else(|e| panic!("{f}: {e}")).replace("\r\n", "\n")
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
        let code = g.split("\n#[cfg(test)]\nmod ").next().unwrap();
        assert!(code.contains("\nfn finish("), "the code is cut short, so this looks at part of it");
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
    /// AMENDED D735 (pane O), by rule: `red` takes the room's root (the pass's ring names hand-backs against it) and no longer
    /// rings MAIN; a green that ends the pass is retired by that ring, so `finish` asks the pass before its one retire.
    #[test]
    fn green_starts_the_sender_fresh_as_a_delivered_hand_back_does() {
        let g = src("src/graph.rs");
        let f = body(&g, "fn finish(");
        let r = f.find("crate::fresh_after_ring(app, letter, &ring)").expect("retire");
        let c = f.find("crate::cut_at_handback_after_ring(app, letter, &ring)").expect("cut");
        assert!(r < c && f.contains("if !crate::fresh_after_ring("), "{f}");
        let fan = f.find("fan_out(&ledger, p, &now_ms,").expect("every edge delivered through fan_out");
        let gates_red = f.find("red(app, letter, handback, p, red_edge, &why, &results, root);").expect("a red gate goes red");
        // AMENDED: with some packets out, the nodes not reached are the reds and not the sender (`undelivered`), so the call is an arm now
        let failed = f.find("None => red(app, letter, handback, p, Some(*first), &why, &results, root),").expect("a failed delivery goes red");
        assert!(f.contains("Some(rows) => cut_off(app, letter, handback, p, &why, &rows, root),"), "{f}");
        let pass = f.find("matches!(settle(app, letter, p, root, None), Passed::Harmonia { .. })").expect("a green asks the pass");
        assert!(failed < pass && pass < r, "the pass is asked after every edge went, before the retire: {f}");
        let asked = "if !red_nodes(&std::fs::read_to_string(&ledger).unwrap_or_default(), lap, &p.graph, &p.reg.digest).is_empty()";
        assert!(f.find(asked).is_some_and(|a| a < pass), "asked only when this registration has a red (an all-green pass rings at its last sink): {f}");
        assert!(gates_red < fan && fan < failed && failed < r, "gates before any delivery; the retire once, after every edge went: {f}");
        assert_eq!(f.matches("crate::fresh_after_ring(").count(), 1, "retired once");
        let fo = body(&g, "pub(crate) fn fan_out(");
        let plain = fo.find("deliver(&e, std::slice::from_ref(&p.from))").expect("a plain edge's delivery");
        assert!(fo[plain..].contains("append_row(ledger, &carrying(edge_row(lap, &p.from, Some(&e.to), &e.gates, true"), "a plain edge's green row after its delivery: {fo}");
        let ring = format!("hand_on {}", norm("C:\\r\\exo_memory\\handback\\h1.md"));
        assert!(crate::cut_at_handback::is_handback(&ring), "{ring}");
    }

    /// Red: the rows are written only once MAIN's ring went out, so the baton is never handed to a chair that was not told.
    /// AMENDED D735 (pane O), by rule: a red no longer rings MAIN or moves the baton; the pass does (`pass_once`), and its baton rows
    /// follow a ring that went out, pinned by behaviour (`harmonia_asleep_and_main_unreachable_moves_no_baton`, `…lets_harmonia_s_
    /// landing_ring_through`). What stays pinned here: `red` has no door of its own to MAIN, and the one door left is not an order.
    #[test]
    fn red_moves_the_baton_only_after_main_is_rung() {
        let g = src("src/graph.rs");
        let f = body(&g, "\nfn red(");
        assert!(!f.contains("crate::MAIN_SID") && !f.contains("_baton_row(") && f.contains("settle(app, letter, p, root, Some(&own))"), "{f}");
        // a red pane that waited or came after the ring is retired like a green one (its record is on the ledger and the board)
        let said = f.find("crate::chair_audit(app, said);").expect("the red's outcome is posted");
        let fresh = f.find("    if !crate::fresh_after_ring(app, letter, &ring) {").expect("the red pane is retired");
        assert!(said < fresh && f.contains("crate::cut_at_handback_after_ring(app, letter, &ring)"), "{f}");
        let m = body(&g, "\nfn ring_main(");
        assert!(m.contains("crate::MAIN_SID") && !m.contains("with_order_note"), "{m}");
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
        // AMENDED: the thread's work runs inside `run_claimed`, which takes the node off the running list and gives the claim up
        assert!(rest.trim_start().starts_with("finish(&a, &letter, &hb, &p, root.as_deref());\n        });"), "the edges, or the sink, run right after");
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
        // AMENDED D735 (pane O), by rule (gap 8): "green at every sink" became "passed its gates at every sink", and each line
        // names the gates that read it (`the_end_ring_names_the_gates_that_read_each_hand_back`)
        assert!(m.contains("passed its gates at every sink (n3)"), "{m}");
        let two = end_message("D901", &parse_graph(FAN).unwrap(), None, &BTreeMap::new());
        assert!(two.contains("passed its gates at every sink (n4, n5)") && two.contains("handback/h5.md"), "{two}");
        let at = |p: &str| m.find(p).unwrap_or_else(|| panic!("{p} is not carried: {m}"));
        let (a, b, c) = (at("C:/repo/exo_memory/handback/h1.md"), at("C:/repo/exo_memory/handback/h2.md"), at("C:/repo/exo_memory/handback/h3.md"));
        assert!(a < b && b < c, "in the graph's order: {m}");
        assert!(m.contains("BASE: C:/r abc"), "the graph's base, for the lander: {m}");
        assert!(crate::fresh_start::is_handback_ring(&m), "a hand-back by the cut's own rule, so the end pane is retired: {m}");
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
    fn the_app_rings_harmonia_for_the_end_node_and_starts_the_sender_fresh() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        assert!(!x.contains("ring the librarian"), "the end node is handed on by the app, not told to ring the librarian: {x}");
        // AMENDED D735 (pane O), by move: the sink's ring is the pass's (`settle` → `pass_once`, whose join over every node not
        // downstream of a red is pinned by behaviour in the D735 rows below); the exec call and the queued retire moved into
        // `settle`, and the join's body (own row, lock, fire, marker) into `once`, which `join_once` and `pass_once` share.
        let e = body(&g, "\nfn land_sink(");
        let row = e.find("let own = edge_row(lap, &p.from, Some(END_ROW_TO), &e.gates, true, now_ms(), &p.reg.digest);").expect("the sink's graph-edge row to harmonia");
        let join = e.find("settle(app, letter, p, root, Some(&own))").expect("every sink joins the pass");
        assert!(row < join, "{e}");
        let waiting = e.find("Passed::Waiting(left) => {").expect("a sink not the last");
        assert!(e[waiting..].find("crate::fresh_after_ring(app, letter, &ring)").is_some(), "retired at its green: {e}");
        let s = body(&g, "\nfn settle(");
        assert!(s.contains("crate::pane_call_librarian_exec(app, Some(letter), text)"), "the builder's ring, made by the app: {s}");
        let queued = s.find("if *queued && !crate::fresh_after_ring(app, letter, text)").expect("the queued end ring retires the sender");
        assert!(s[queued..].contains("crate::cut_at_handback_after_ring(app, letter, text)"), "{s}");
        let o = body(&g, "\nfn once(");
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
        // AMENDED D735 (pane O), by move: the refusal is read in `pass_once`, which rings MAIN with the reason and the pass's text
        // (pinned by behaviour: `harmonia_asleep_falls_back_to_main_red_with_the_reason`)
        // AMENDED D736 (pane O), by rule: MAIN is rung inside the fire, under the pass's lock, so a fallback that reached MAIN writes
        // the marker (pinned by behaviour: `a_pass_that_fell_back_to_main_is_not_rung_again_by_a_late_descendant`)
        let e = body(&src("src/graph.rs"), "\npub(crate) fn pass_once(");
        let refused = e.find("EndRing::Refused(why) => {").expect("a refused ring is read in the fire");
        let main = e.find("main(&fallback_message(lap, &p.from, letter, &why, &text))").expect("a refused end ring goes to MAIN red");
        let settled = e.find("match joined {").expect("the pass is settled after the lock");
        assert!(refused < main && main < settled && !e.contains("address_row("), "{e}");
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
        // AMENDED: released by `run_claimed`, a panic included (`a_panic_in_the_gates_gives_the_claim_up`)
        let held = x.find("run_claimed(&crate::data_dir().join(crate::waiting::RUNNING_FILE), &key, || {").expect("the work runs under the claim");
        assert!(spawned < held && held < ring, "released after the ring");
        let row = edge_row("D900", "n3", Some(END_ROW_TO), &[], true, 5, "d1").to_string();
        assert!(already_green(&row, "D900", "n3", "d1"), "the end's green row refuses a second hand_on");
    }

    /// L370 (O's piece 8 §3): a graph red that falls in the chair's lap-close respawn gap is HELD in its inbox (`hold_for_respawn`),
    /// as the five ring executors hold one, not refused as "the Main orchestrator is not awake" (which leaves the baton unmoved).
    #[test]
    fn a_graph_red_in_the_respawn_gap_is_held_not_refused() {
        let g = src("src/graph.rs");
        let r = body(&g, "\nfn ring_main("); // AMENDED D735 (pane O), by move: the door to MAIN moved from `red` into `ring_main` unchanged
        // AMENDED L371: the door is `crate::ring_door`, and the hold takes it (the order 18:04Z)
        assert!(r.contains("let door = crate::ring_door(crate::harvest_guard::recover(panes.0.lock()).contains_key(crate::MAIN_SID), crate::respawning(crate::MAIN_SID));\n    let rung: Result<String, String> = if door == crate::RingDoor::Refuse {"), "a respawning chair is not 'not awake'");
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
        let r = body(&g, "\nfn ring_main("); // AMENDED D735 (pane O), by move: the red ring's counted row moved with the door into `ring_main`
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

    // ---- D735 (pane O): the red route, D733 piece 1. A red is the pass's, not the chair's. ----

    /// A worktree's absolute hand-back path, as a pane hands it on. Rooted in the temp dir, forward slashes,
    /// so it is absolute on every platform and the file carries no drive-letter literal.
    fn wt(n: &str) -> String {
        let t = std::env::temp_dir().display().to_string().replace('\\', "/");
        format!("{}/graph-test-wt/exo_memory/handback/h{n}.md", t.trim_end_matches('/'))
    }
    /// A ledger's rows, as the hand_ons write them: a green row carrying its path, or a red row with its record.
    fn green_row(lap: &str, from: &str, to: &str, d: &str) -> serde_json::Value {
        carrying(edge_row(lap, from, Some(to), &["scope".into()], true, 1, d), &wt(&from[1..]))
    }
    fn red_of(lap: &str, from: &str, to: &str, d: &str) -> serde_json::Value {
        let e = Edge { from: from.into(), to: to.into(), gates: vec!["tests".into()] };
        let r = [GateResult { ok: false, name: "tests".into(), out: "1 failed: the_route\n".into() }];
        red_row(lap, from, Some(&e), "1 of 1 gates red", &r, 1, d, &wt(&from[1..]))
    }
    fn write(f: &Path, rows: &[serde_json::Value]) {
        for r in rows {
            append_row(f, r).unwrap();
        }
    }
    const ASLEEP: &str = "Harmonia (the lander) is not awake — nothing was delivered";

    #[test]
    fn a_red_s_descendants_are_downstream_of_it_and_the_pass_does_not_wait_for_them() {
        let g = parse_graph(FAN).unwrap();
        assert_eq!(downstream(&g, &ids(&["n2"])), ids(&["n4"]));
        assert_eq!(downstream(&g, &ids(&["n1"])), ids(&["n2", "n3", "n4"]), "in the graph's order, the red itself not counted");
        assert!(downstream(&g, &ids(&["n5"])).is_empty() && downstream(&g, &[]).is_empty());
        let rows = [green_row("D901", "n1", "n2", "d1"), green_row("D901", "n1", "n3", "d1"), red_of("D901", "n2", "n4", "d1"), green_row("D901", "n3", "n4", "d1")];
        let t: String = rows.iter().map(|r| format!("{r}\n")).collect();
        assert_eq!(red_nodes(&t, "D901", &g, "d1"), ids(&["n2"]));
        assert_eq!(pass_left(&t, "D901", &g, "d1"), ids(&["n5"]), "n4 is downstream of the red: only n5 is waited for");
        let all = format!("{t}{}\n", green_row("D901", "n5", END_ROW_TO, "d1"));
        assert!(pass_left(&all, "D901", &g, "d1").is_empty(), "every node not downstream of the red is in");
        assert!(red_nodes(&all, "D901", &g, "d2").is_empty() && red_nodes(&all, "D999", &g, "d1").is_empty(), "keyed on lap and digest");
    }

    #[test]
    fn a_red_edge_rings_harmonia_not_main_with_every_hand_back_and_the_red_s_record() {
        let f = temp_ledger("red-harmonia");
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", &wt("1")).unwrap();
        let (mut h, mut m) = (Vec::new(), 0);
        let out = pass_once(&f, &p, "C", None, Some(&red_of("D900", "n1", "n2", "d1")), &mut |t| { h.push(t.to_string()); "Harmonia: Received".into() }, &mut |_| { m += 1; Ok("x".into()) });
        assert!(matches!(out, Passed::Harmonia { queued: false, .. }), "{out:?}");
        assert_eq!((h.len(), m), (1, 0), "Harmonia once, MAIN never");
        let t = &h[0];
        assert!(t.starts_with("[graph:D900 →Harmonia] "), "{t}");
        assert!(t.contains(&format!("n1 (pane C): {} — RED, not to land: 1 of 1 gates red", wt("1"))), "the red's hand-back and why: {t}");
        assert!(t.contains("gate tests: RED — 1 failed: the_route"), "the red's gate output: {t}");
        assert!(t.contains("n2 (pane O): exo_memory/handback/h2.md — downstream of a red, not to land"), "{t}");
        assert!(t.contains("n3 (pane A): exo_memory/handback/h3.md — downstream of a red, not to land"), "{t}");
        assert!(t.contains("From n1, n2, n3 land NO code"), "{t}");
        assert!(crate::fresh_start::is_handback_ring(t) && crate::interrupt_marker(t).is_none(), "a hand-back, not an order: {t}");
        let l = std::fs::read_to_string(&f).unwrap();
        drop_ledger(&f);
        assert!(join_fired(&l, "D900", END_ROW_TO, "d1"), "the marker: the pass is rung once");
    }

    /// The red handed on before another pane's green completed the pass: the ring still names the red's hand-back where its pane
    /// handed it on (its worktree), not the room's path, since a red's hand-back is not on main until Harmonia lands its record.
    #[test]
    fn a_red_handed_on_earlier_is_named_where_its_pane_handed_it_on() {
        let f = temp_ledger("red-earlier");
        let regs = [reg("D901", "d1")];
        write(&f, &[green_row("D901", "n1", "n2", "d1"), green_row("D901", "n1", "n3", "d1"), green_row("D901", "n2", "n4", "d1"), green_row("D901", "n3", "n4", "d1")]);
        write(&f, &[red_of("D901", "n5", END_ROW_TO, "d1")]);
        let p4 = prep(&regs, FAN, "d1", true, "B", &wt("4")).unwrap();
        let own = carrying(edge_row("D901", "n4", Some(END_ROW_TO), &["scope".into()], true, 1, "d1"), &wt("4"));
        let mut rings = Vec::new();
        let out = pass_once(&f, &p4, "B", None, Some(&own), &mut |t| { rings.push(t.to_string()); "Harmonia: Received".into() }, &mut |_| panic!("MAIN"));
        drop_ledger(&f);
        assert!(matches!(out, Passed::Harmonia { .. }), "{out:?}");
        let t = &rings[0];
        assert!(t.contains(&format!("n5 (pane P): {} — RED, not to land", wt("5"))), "the red's own path, from its row: {t}");
    }

    #[test]
    fn harmonia_asleep_falls_back_to_main_red_with_the_reason() {
        let f = temp_ledger("red-asleep");
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", &wt("1")).unwrap();
        let mut to_main = Vec::new();
        let out = pass_once(&f, &p, "C", None, Some(&red_of("D900", "n1", "n2", "d1")), &mut |_| ASLEEP.into(), &mut |t| { to_main.push(t.to_string()); Ok("delivered".into()) });
        assert_eq!(out, Passed::Main { why: ASLEEP.into(), rung: Ok("delivered".into()) });
        assert_eq!(to_main.len(), 1);
        let m = &to_main[0];
        assert!(m.starts_with("[graph:D900 n1→MAIN] RED") && m.contains(ASLEEP) && m.contains("[graph:D900 →Harmonia]"), "the reason and the pass's ring: {m}");
        let l = std::fs::read_to_string(&f).unwrap();
        drop_ledger(&f);
        // AMENDED D736 (pane O), by rule: a fallback that reached MAIN settles the pass (B's hole: no marker let a late hand_on ring again)
        assert!(join_fired(&l, "D900", END_ROW_TO, "d1"), "the marker: the pass is settled at MAIN");
        let rows: Vec<serde_json::Value> = l.lines().filter_map(|x| serde_json::from_str(x).ok()).collect();
        assert_eq!(crate::lap_holders::lap_state(&rows, "D900"), crate::lap_holders::LapState::Open(Some("chair".into())), "the baton is the chair's");
    }

    #[test]
    fn harmonia_asleep_and_main_unreachable_moves_no_baton() {
        let f = temp_ledger("red-nowhere");
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", &wt("1")).unwrap();
        let out = pass_once(&f, &p, "C", None, Some(&red_of("D900", "n1", "n2", "d1")), &mut |_| ASLEEP.into(), &mut |_| Err("the Main orchestrator is not awake".into()));
        assert_eq!(out, Passed::Main { why: ASLEEP.into(), rung: Err("the Main orchestrator is not awake".into()) });
        let l = std::fs::read_to_string(&f).unwrap();
        drop_ledger(&f);
        assert!(!l.contains("handbacks-in"), "no baton row when no one was told: {l}");
        assert!(!join_fired(&l, "D900", END_ROW_TO, "d1"), "no marker when no one was told");
    }

    #[test]
    fn a_join_still_waiting_when_the_red_fires_waits_for_every_non_descendant() {
        let f = temp_ledger("red-join");
        let regs = [reg("D901", "d1")];
        let g1 = prep(&regs, FAN, "d1", true, "E", &wt("1")).unwrap();
        fan_out(&f, &g1, &|| 1, &mut |_, _| Ok("delivered".into()));
        let g2 = prep(&regs, FAN, "d1", true, "O", &wt("2")).unwrap();
        assert!(matches!(fan_out(&f, &g2, &|| 1, &mut |_, _| Ok("delivered".into()))[0].1, Joined::Waiting(_)), "the join n4 waits on n3");
        let mut rings = Vec::new();
        let p3 = prep(&regs, FAN, "d1", true, "C", &wt("3")).unwrap();
        let out = pass_once(&f, &p3, "C", None, Some(&red_of("D901", "n3", "n4", "d1")), &mut |t| { rings.push(t.to_string()); "Harmonia: Received".into() }, &mut |_| panic!("MAIN"));
        assert_eq!(out, Passed::Waiting(ids(&["n5"])), "n4 is downstream of the red; n5 is not, and is not in");
        assert!(rings.is_empty(), "no ring while a non-descendant is out");
        let p5 = prep(&regs, FAN, "d1", true, "P", &wt("5")).unwrap();
        let own = carrying(edge_row("D901", "n5", Some(END_ROW_TO), &["scope".into()], true, 1, "d1"), &wt("5"));
        let out = pass_once(&f, &p5, "P", None, Some(&own), &mut |t| { rings.push(t.to_string()); "Harmonia: Received".into() }, &mut |_| panic!("MAIN"));
        assert!(matches!(out, Passed::Harmonia { .. }), "{out:?}");
        assert_eq!(rings.len(), 1);
        let t = &rings[0];
        assert!(t.contains("with a red at n3") && t.contains("From n3, n4 land NO code"), "{t}");
        assert!(t.contains(&format!("n2 (pane O): {} — gates passed (→n4: scope)", wt("2"))), "n2 is not downstream of the red: {t}");
        assert!(t.contains("n4 (pane B): handback/h4.md — downstream of a red, not to land"), "{t}");
        let again = pass_once(&f, &p5, "P", None, None, &mut |_| panic!("a second ring"), &mut |_| panic!("MAIN"));
        drop_ledger(&f);
        assert_eq!(again, Passed::Done, "never twice");
    }

    #[test]
    fn a_red_and_the_last_green_in_the_same_second_ring_harmonia_exactly_once() {
        use std::sync::atomic::{AtomicUsize, Ordering::SeqCst};
        let regs = [reg("D901", "d1")];
        for round in 0..30 {
            let f = temp_ledger(&format!("red-race{round}"));
            write(&f, &[green_row("D901", "n1", "n2", "d1"), green_row("D901", "n1", "n3", "d1"), green_row("D901", "n2", "n4", "d1"), green_row("D901", "n3", "n4", "d1")]);
            let rings = AtomicUsize::new(0);
            let start = std::sync::Barrier::new(2);
            let p4 = prep(&regs, FAN, "d1", true, "B", &wt("4")).unwrap();
            let p5 = prep(&regs, FAN, "d1", true, "P", &wt("5")).unwrap();
            let red4 = red_of("D901", "n4", END_ROW_TO, "d1");
            let green5 = green_row("D901", "n5", END_ROW_TO, "d1");
            let outs: Vec<Passed> = std::thread::scope(|s| {
                let a = s.spawn(|| { start.wait(); pass_once(&f, &p4, "B", None, Some(&red4), &mut |_| { rings.fetch_add(1, SeqCst); std::thread::sleep(std::time::Duration::from_millis(5)); "Harmonia: Received".into() }, &mut |_| panic!("MAIN")) });
                let b = s.spawn(|| { start.wait(); pass_once(&f, &p5, "P", None, Some(&green5), &mut |_| { rings.fetch_add(1, SeqCst); std::thread::sleep(std::time::Duration::from_millis(5)); "Harmonia: Received".into() }, &mut |_| panic!("MAIN")) });
                vec![a.join().unwrap(), b.join().unwrap()]
            });
            drop_ledger(&f);
            assert_eq!(rings.load(SeqCst), 1, "round {round}: {outs:?}");
            assert_eq!(outs.iter().filter(|o| matches!(o, Passed::Harmonia { .. })).count(), 1, "round {round}: {outs:?}");
            // AMENDED D736 (pane O), the test was wrong: a loser that takes the lock before the winner's row is written reads
            // Waiting (the winner's later read sees both rows and rings), so the loser is Done OR Waiting; the ring is still one.
            assert!(outs.iter().all(|o| matches!(o, Passed::Harmonia { .. } | Passed::Done | Passed::Waiting(_))), "round {round}: {outs:?}");
        }
    }

    #[test]
    fn an_all_green_pass_rings_harmonia_once_at_its_last_sink_and_moves_no_baton() {
        let f = temp_ledger("green-pass");
        let regs = [reg("D901", "d1")];
        write(&f, &[green_row("D901", "n1", "n2", "d1"), green_row("D901", "n1", "n3", "d1"), green_row("D901", "n2", "n4", "d1"), green_row("D901", "n3", "n4", "d1")]);
        let mut rings = Vec::new();
        let p4 = prep(&regs, FAN, "d1", true, "B", &wt("4")).unwrap();
        let out = pass_once(&f, &p4, "B", None, Some(&green_row("D901", "n4", END_ROW_TO, "d1")), &mut |t| { rings.push(t.to_string()); "x".into() }, &mut |_| panic!("MAIN"));
        assert_eq!(out, Passed::Waiting(ids(&["n5"])));
        let p5 = prep(&regs, FAN, "d1", true, "P", &wt("5")).unwrap();
        let out = pass_once(&f, &p5, "P", None, Some(&green_row("D901", "n5", END_ROW_TO, "d1")), &mut |t| { rings.push(t.to_string()); "queued for 4a000000 — it is being started again".into() }, &mut |_| panic!("MAIN"));
        assert!(matches!(out, Passed::Harmonia { queued: true, .. }), "{out:?}");
        assert_eq!(rings.len(), 1);
        assert!(rings[0].contains("passed its gates at every sink (n4, n5)") && !rings[0].contains("land NO code"), "{}", rings[0]);
        let l = std::fs::read_to_string(&f).unwrap();
        drop_ledger(&f);
        assert!(!l.contains("handbacks-in"), "an all-green pass moves no baton, as before: {l}");
    }

    /// Seam (a): Harmonia's own landing ring (`call_librarian`, station `panes`, mcp.rs `required_station`) must not be refused out
    /// of turn after a red, even when the chair held the baton through the pass (D734's rows).
    #[test]
    fn the_baton_row_at_a_red_lets_harmonia_s_landing_ring_through() {
        let open = serde_json::json!({"lap":"D900","stage":"open","at":1});
        let chair = serde_json::json!({"lap":"D900","stage":"chain","chain":"working","holder":"chair","at":2,"by":"chair","gate":"retake"});
        let f = temp_ledger("red-baton");
        write(&f, &[open, chair]);
        let p = prep(&[reg("D900", "d1")], G, "d1", true, "C", &wt("1")).unwrap();
        pass_once(&f, &p, "C", None, Some(&red_of("D900", "n1", "n2", "d1")), &mut |_| "Harmonia: Received".into(), &mut |_| panic!("MAIN"));
        let rows: Vec<serde_json::Value> = std::fs::read_to_string(&f).unwrap().lines().filter_map(|x| serde_json::from_str(x).ok()).collect();
        drop_ledger(&f);
        let holders = crate::lap_holders::open_holders(&rows);
        assert!(crate::lap_holders::station_allows(Some("panes"), true, &holders), "Harmonia's call_librarian passes: {holders:?}");
        assert_eq!(crate::lap_holders::lap_state(&rows, "D900"), crate::lap_holders::LapState::Open(Some("panes".into())));
        let b = red_baton_row("D900", "graph red", 6);
        assert_eq!((b["chain"].as_str(), b["holder"].as_str(), b["by"].as_str()), (Some("handbacks-in"), Some("panes"), Some("panes")));
    }

    #[test]
    fn the_red_s_own_text_names_harmonia_and_never_hands_the_chair_the_baton() {
        let r = vec![GateResult { ok: false, name: "tests".into(), out: "1 failed\n".into() }];
        let m = red_message("D900", "n1", "C", "handback/h1.md", "1 of 1 gates red", &r);
        assert!(m.starts_with("[graph:D900 n1→Harmonia] RED"), "{m}");
        assert!(!m.contains("The baton is the chair's") && !m.contains("replan"), "{m}");
        assert!(m.contains("Harmonia lands the pass without"), "{m}");
    }

    /// Gap 8: the ring says which gates read each hand-back, never a bare "green at every sink".
    #[test]
    fn the_end_ring_names_the_gates_that_read_each_hand_back() {
        let g = parse_graph(G).unwrap();
        let m = end_message("D900", &g, None, &BTreeMap::new());
        assert!(!m.contains("green at every sink"), "{m}");
        assert!(m.contains("n1 (pane C): exo_memory/handback/h1.md — gates passed (→n2: digest, scope)"), "{m}");
        assert!(m.contains("n3 (pane A): exo_memory/handback/h3.md — gates passed (→Harmonia: scope)"), "{m}");
        assert!(m.contains("a gate reads files, not whether the work is good"), "{m}");
        let fan = end_message("D901", &parse_graph(FAN).unwrap(), None, &BTreeMap::new());
        assert!(fan.contains("n1 (pane E): handback/h1.md — gates passed (→n2: scope; →n3: digest)"), "every out-edge's gates: {fan}");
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

    // ---- D736 (O): a pass that fell back to MAIN is settled. B's two probes (D735 red-review), red first, then the fix. ----

    /// Harmonia asleep at the pass, so MAIN is told the baton is the chair's. A red's descendant delivered before its parent's other
    /// edge failed (a half fan-out) hands on later, Harmonia now awake: the pass was settled, so nobody is rung again.
    #[test]
    fn a_pass_that_fell_back_to_main_is_not_rung_again_by_a_late_descendant() {
        let f = temp_ledger("fell-refire");
        let regs = [reg("D901", "d1")];
        write(&f, &[green_row("D901", "n1", "n2", "d1"), green_row("D901", "n5", END_ROW_TO, "d1")]);
        let p1 = prep(&regs, FAN, "d1", true, "E", &wt("1")).unwrap();
        let (mut to_h, mut to_m) = (Vec::<String>::new(), Vec::<String>::new());
        let first = pass_once(&f, &p1, "E", None, Some(&red_of("D901", "n1", "n3", "d1")), &mut |_| ASLEEP.into(), &mut |t| { to_m.push(t.to_string()); Ok("delivered".into()) });
        assert!(matches!(first, Passed::Main { rung: Ok(_), .. }), "{first:?}");
        let p2 = prep(&regs, FAN, "d1", true, "O", &wt("2")).unwrap();
        let sent = fan_out(&f, &p2, &|| 2, &mut |_, _| panic!("the join n4 waits on n3 for ever"));
        assert!(matches!(sent[0].1, Joined::Waiting(_)), "{sent:?}");
        let second = pass_once(&f, &p2, "O", None, None, &mut |t| { to_h.push(t.to_string()); "Harmonia: Received".into() }, &mut |t| { to_m.push(t.to_string()); Ok("delivered".into()) });
        let l = std::fs::read_to_string(&f).unwrap();
        drop_ledger(&f);
        let rows: Vec<serde_json::Value> = l.lines().filter_map(|x| serde_json::from_str(x).ok()).collect();
        assert_eq!(second, Passed::Done, "the pass was settled at MAIN");
        assert_eq!((to_m.len(), to_h.len()), (1, 0), "one ring for one pass: MAIN once, Harmonia never");
        assert_eq!(crate::lap_holders::lap_state(&rows, "D901"), crate::lap_holders::LapState::Open(Some("chair".into())), "the baton stays the chair's");
    }

    /// The same, Harmonia still asleep: MAIN is not rung red a second time for the same pass.
    #[test]
    fn a_pass_that_fell_back_to_main_does_not_ring_main_twice() {
        let f = temp_ledger("fell-main-twice");
        let regs = [reg("D901", "d1")];
        write(&f, &[green_row("D901", "n1", "n2", "d1"), green_row("D901", "n5", END_ROW_TO, "d1")]);
        let p1 = prep(&regs, FAN, "d1", true, "E", &wt("1")).unwrap();
        let mut to_m = 0;
        pass_once(&f, &p1, "E", None, Some(&red_of("D901", "n1", "n3", "d1")), &mut |_| ASLEEP.into(), &mut |_| { to_m += 1; Ok("delivered".into()) });
        let p2 = prep(&regs, FAN, "d1", true, "O", &wt("2")).unwrap();
        fan_out(&f, &p2, &|| 2, &mut |_, _| panic!("the join n4 waits on n3 for ever"));
        let second = pass_once(&f, &p2, "O", None, None, &mut |_| ASLEEP.into(), &mut |_| { to_m += 1; Ok("delivered".into()) });
        drop_ledger(&f);
        assert_eq!(to_m, 1, "MAIN rung red for one pass {to_m} times: second={second:?}");
    }

    /// The edge: Harmonia asleep AND MAIN unreachable, so no one was told. The door stays open: the next caller, with Harmonia
    /// awake, rings it.
    #[test]
    fn a_pass_that_reached_no_one_is_rung_by_the_next_caller() {
        let f = temp_ledger("fell-nowhere");
        let regs = [reg("D901", "d1")];
        write(&f, &[green_row("D901", "n1", "n2", "d1"), green_row("D901", "n5", END_ROW_TO, "d1")]);
        let p1 = prep(&regs, FAN, "d1", true, "E", &wt("1")).unwrap();
        let first = pass_once(&f, &p1, "E", None, Some(&red_of("D901", "n1", "n3", "d1")), &mut |_| ASLEEP.into(), &mut |_| Err("the Main orchestrator is not awake".into()));
        assert!(matches!(first, Passed::Main { rung: Err(_), .. }), "{first:?}");
        let p2 = prep(&regs, FAN, "d1", true, "O", &wt("2")).unwrap();
        fan_out(&f, &p2, &|| 2, &mut |_, _| panic!("the join n4 waits on n3 for ever"));
        let mut to_h = 0;
        let second = pass_once(&f, &p2, "O", None, None, &mut |_| { to_h += 1; "Harmonia: Received".into() }, &mut |_| panic!("Harmonia is awake"));
        drop_ledger(&f);
        assert!(matches!(second, Passed::Harmonia { .. }), "{second:?}");
        assert_eq!(to_h, 1);
    }

    // ── D738 (O): THE LATE NODE (item 11) and THE ROOT'S PACKET (item 12) ──────────────────────────────────────────────────────────
    // A real checkout (git init, the graph committed so its blob can be read back), a data dir with an open lap and one registration.

    const V1: &str = r#"{"lap":"LAP","base":{"C:/w/lighthouse":"912d7bf23"},
      "nodes":[{"id":"n1","pane":"E","packet":"exo_memory/loop/p1.md","handback":"exo_memory/handback/h1.md","allow":[],"tests":[]},
               {"id":"n2","pane":"P","packet":"exo_memory/loop/p2.md","handback":"exo_memory/handback/h2.md","allow":[],"tests":[]},
               {"id":"n3","pane":"C","packet":"exo_memory/loop/p3.md","handback":"exo_memory/handback/h3.md","allow":[],"tests":[]}],
      "edges":[{"from":"n1","to":"n3","gates":["scope"]},{"from":"n2","to":"n3","gates":["scope"]}]}"#;
    /// The node a late extension adds: n4, pane A.
    const N4: &str = r#"{"id":"n4","pane":"A","packet":"exo_memory/loop/p4.md","handback":"exo_memory/handback/h4.md","allow":[],"tests":[]}"#;

    /// V1 with n4 added, and `extra` (",{an edge}" or "") after its edges.
    fn v2(extra: &str) -> String {
        V1.replacen("\"tests\":[]}],", &format!("\"tests\":[]}},{N4}],"), 1)
            .replacen(r#"{"from":"n2","to":"n3","gates":["scope"]}]"#, &format!(r#"{{"from":"n2","to":"n3","gates":["scope"]}}{extra}]"#), 1)
    }

    struct Ext {
        _s: crate::test_scratch::Scratch,
        repo: PathBuf,
        data: PathBuf,
        lap: String,
        d1: String,
    }

    fn sh(repo: &Path, args: &[&str]) -> String {
        let o = std::process::Command::new("git").args(args).current_dir(repo).limited().output().unwrap();
        assert!(o.status.success(), "git {args:?}: {}", String::from_utf8_lossy(&o.stderr));
        String::from_utf8(o.stdout).unwrap().trim().to_string()
    }

    impl Ext {
        /// `lap` is the test's own (the claims and the join lock are process-wide). The graph is V1 with LAP replaced.
        fn new(lap: &str) -> Ext {
            let dir = crate::test_scratch::root().join(format!("graph-ext-{lap}-{}-{}", std::process::id(), now_ms()));
            let (repo, data) = (dir.join("repo"), dir.join("data"));
            std::fs::create_dir_all(repo.join("exo_memory/loop")).unwrap();
            std::fs::create_dir_all(&data).unwrap();
            for p in 1..=5 {
                std::fs::write(repo.join(format!("exo_memory/loop/p{p}.md")), "a packet\n").unwrap();
            }
            let s = crate::test_scratch::Scratch::owning(dir);
            let x = Ext { _s: s, repo, data, lap: lap.to_string(), d1: String::new() };
            x.write(V1);
            sh(&x.repo, &["init", "-q"]);
            sh(&x.repo, &["add", "-A"]);
            sh(&x.repo, &["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "v1"]);
            let d1 = sh(&x.repo, &["hash-object", "--no-filters", &x.rel()]);
            std::fs::write(x.data.join("lap.jsonl"), format!("{{\"stage\":\"chain\",\"lap\":\"{lap}\",\"chain\":\"dispatch\",\"holder\":\"panes\",\"at\":10}}\n")).unwrap();
            std::fs::write(x.data.join(REGISTRY), format!("{}\n", serde_json::json!({"lap": lap, "path": x.rel(), "digest": d1, "at": 1, "by": "chair"}))).unwrap();
            Ext { d1, ..x }
        }
        fn rel(&self) -> String {
            format!("exo_memory/loop/graph_{}.json", self.lap)
        }
        fn write(&self, g: &str) {
            std::fs::write(self.repo.join(self.rel()), g.replace("LAP", &self.lap)).unwrap();
        }
        fn row(&self, v: serde_json::Value) {
            append_row(&self.data.join("lap.jsonl"), &v).unwrap();
        }
        fn extend(&self) -> Result<String, String> {
            extend_at(Some(&self.repo), &self.rel(), &self.data, 99, &mut crate::graph_register::real_git(&self.repo))
        }
        fn ledger(&self) -> String {
            std::fs::read_to_string(self.data.join("lap.jsonl")).unwrap()
        }
        fn registry(&self) -> String {
            std::fs::read_to_string(self.data.join(REGISTRY)).unwrap()
        }
        fn d2(&self) -> String {
            registrations(&self.registry()).into_iter().find(|r| r.lap == self.lap).unwrap().digest
        }
        /// A refusal names `want`, and writes neither a ledger row nor a registry row.
        fn refused(&self, want: &str) {
            let (l, r) = (self.ledger(), self.registry());
            let e = self.extend().expect_err("extended");
            assert!(e.contains(want), "{e}");
            assert_eq!((self.ledger(), self.registry()), (l, r), "a refusal wrote a row");
        }
    }

    #[test]
    fn the_v2_fixture_is_v1_with_n4_after_n3() {
        let g = crate::graph_register::parse(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replace("LAP", "D960")).unwrap();
        assert_eq!(g.nodes.iter().map(|n| n.id.as_str()).collect::<Vec<_>>(), ["n1", "n2", "n3", "n4"]);
        assert_eq!(g.edges.len(), 3);
    }

    #[test]
    fn an_extension_registers_the_new_file_naming_the_one_it_extends() {
        let x = Ext::new("D961");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        let out = x.extend().expect("refused");
        assert!(out.contains("n4"), "{out}");
        let d2 = x.d2();
        assert_ne!(d2, x.d1, "the registry's newest row is the new file");
        let newest: serde_json::Value = serde_json::from_str(x.registry().lines().last().unwrap()).unwrap();
        assert_eq!(newest["extends"], serde_json::json!(x.d1));
        assert_eq!(digests_of(&x.ledger(), "D961", &d2), HashSet::from([d2.clone(), x.d1.clone()]));
    }

    #[test]
    fn a_node_green_under_the_extended_file_is_green_under_the_new_one() {
        let x = Ext::new("D962");
        x.row(edge_row("D962", "n1", Some("n3"), &[], true, 20, &x.d1));
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.extend().expect("refused");
        assert!(already_green(&x.ledger(), "D962", "n1", &x.d2()), "n1's green was not carried forward");
        assert!(!already_green(&x.ledger(), "D962", "n1", "another-digest"), "control: a digest the new one does not extend reads nothing");
    }

    #[test]
    fn a_join_counts_an_in_edge_green_under_the_extended_file() {
        let x = Ext::new("D963");
        x.row(edge_row("D963", "n1", Some("n3"), &[], true, 20, &x.d1));
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.extend().expect("refused");
        assert_eq!(join_left(&x.ledger(), "D963", &ids(&["n1", "n2"]), "n3", &x.d2()), ids(&["n2"]));
    }

    #[test]
    fn a_root_delivered_under_the_extended_file_is_not_delivered_again_and_a_new_root_is() {
        let x = Ext::new("D964");
        for n in ["n1", "n2"] {
            x.row(root_marker_row("D964", n, 15, &x.d1));
        }
        x.write(&v2(""));
        x.extend().expect("refused: n4 is a new root and a sink");
        let g = parse_graph(&std::fs::read_to_string(x.repo.join(x.rel())).unwrap()).unwrap();
        let mut sent = Vec::new();
        deliver_roots(&x.data.join("lap.jsonl"), "D964", &x.d2(), &g, &|| 30, &mut |n| {
            sent.push(n.id.clone());
            Ok("delivered".into())
        });
        assert_eq!(sent, ids(&["n4"]));
    }

    #[test]
    fn a_red_under_the_extended_file_is_red_under_the_new_one() {
        let x = Ext::new("D965");
        x.row(red_row("D965", "n2", None, "1 of 1 gates red", &[], 20, &x.d1, "h2.md"));
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.extend().expect("refused");
        assert!(red_records(&x.ledger(), "D965", &x.d2()).contains_key("n2"));
    }

    #[test]
    fn the_extension_row_is_no_nodes_green_no_edges_green_no_join_and_no_red() {
        let l = format!("{}\n", extend_row("D966", "d1", "d2", &ids(&["n4"]), 5));
        assert!(!already_green(&l, "D966", "n4", "d2") && !edge_green(&l, "D966", END_ROW_TO, "n4", "d2"));
        assert!(!join_fired(&l, "D966", END_ROW_TO, "d2") && !join_fired(&l, "D966", "n4", "d2"));
        assert!(red_records(&l, "D966", "d2").is_empty() && handed_back(&l, "D966", "d2").is_empty());
        let v: serde_json::Value = serde_json::from_str(l.trim()).unwrap();
        assert_eq!(v["chain"], "graph-edge", "an EVENT row: every baton reader skips it");
    }

    #[test]
    fn another_laps_extension_row_is_not_read_as_this_laps() {
        let l = format!("{}\n", extend_row("D990", "d1", "d2", &ids(&["n4"]), 5));
        assert_eq!(digests_of(&l, "D991", "d2"), HashSet::from(["d2".to_string()]));
        assert_eq!(digests_of(&l, "D990", "d2"), HashSet::from(["d2".to_string(), "d1".to_string()]), "control: its own lap reads it");
    }

    #[test]
    fn an_extension_that_changes_a_registered_node_is_refused() {
        let x = Ext::new("D967");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replacen("\"pane\":\"E\"", "\"pane\":\"B\"", 1));
        x.refused("node n1 changed");
    }

    #[test]
    fn an_extension_that_changes_a_registered_edge_s_gates_is_refused() {
        let x = Ext::new("D968");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replacen(r#"{"from":"n1","to":"n3","gates":["scope"]}"#, r#"{"from":"n1","to":"n3","gates":["digest"]}"#, 1));
        x.refused("the edge n1→n3 changed");
    }

    #[test]
    fn an_extension_that_removes_a_registered_edge_is_refused() {
        let x = Ext::new("D969");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replacen(r#"{"from":"n1","to":"n3","gates":["scope"]},"#, r#"{"from":"n1","to":"n4","gates":["scope"]},"#, 1));
        x.refused("the edge n1→n3 is gone");
    }

    #[test]
    fn a_new_edge_into_a_registered_node_is_refused() {
        let x = Ext::new("D970");
        x.write(&v2(r#",{"from":"n4","to":"n3","gates":["scope"]}"#));
        x.refused("goes into registered node n3");
    }

    #[test]
    fn a_new_edge_out_of_a_node_already_green_is_refused() {
        let x = Ext::new("D971");
        x.row(edge_row("D971", "n1", Some("n3"), &[], true, 20, &x.d1));
        x.write(&v2(r#",{"from":"n1","to":"n4","gates":["scope"]}"#));
        x.refused("already handed on green");
    }

    #[test]
    fn a_new_edge_out_of_a_node_already_red_is_refused() {
        let x = Ext::new("D972");
        x.row(red_row("D972", "n2", None, "red", &[], 20, &x.d1, "h2.md"));
        x.write(&v2(r#",{"from":"n2","to":"n4","gates":["scope"]}"#));
        x.refused("already handed on red");
    }

    #[test]
    fn a_new_edge_out_of_a_node_not_yet_in_is_accepted() {
        let x = Ext::new("D973");
        x.write(&v2(r#",{"from":"n2","to":"n4","gates":["scope"]}"#));
        x.extend().expect("n2 is not in yet: refused");
    }

    #[test]
    fn an_extension_while_a_hand_on_of_the_lap_runs_is_refused() {
        let x = Ext::new("D974");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        assert!(claim("D974/n2"));
        let (l, r) = (x.ledger(), x.registry());
        let e = x.extend();
        unclaim("D974/n2");
        let e = e.expect_err("extended under a running hand_on");
        assert!(e.contains("running its gates now (n2)"), "{e}");
        assert_eq!((x.ledger(), x.registry()), (l, r), "a refusal wrote a row");
        x.extend().expect("control: refused once the hand_on settled");
    }

    #[test]
    fn an_extension_after_the_pass_is_rung_is_refused() {
        let x = Ext::new("D975");
        x.row(join_marker_row("D975", END_ROW_TO, &ids(&["n3"]), 40, &x.d1));
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.refused("the pass's one ring went out already");
    }

    #[test]
    fn an_extension_of_a_lap_that_is_not_open_is_refused() {
        let x = Ext::new("D976");
        x.row(serde_json::json!({"stage": "chain", "lap": "D976", "chain": "filed", "at": 20}));
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.refused("is filed, not open");
    }

    #[test]
    fn an_extension_that_adds_no_node_is_refused() {
        let x = Ext::new("D977");
        x.write(&format!("{V1}\n"));
        x.refused("adds no node");
    }

    #[test]
    fn the_registered_file_unchanged_is_not_an_extension() {
        let x = Ext::new("D978");
        x.refused("there is nothing to extend");
    }

    #[test]
    fn an_extension_of_a_file_git_cannot_read_back_is_refused() {
        let x = Ext::new("D979");
        let ghost = "0123456789abcdef0123456789abcdef01234567";
        std::fs::write(x.data.join(REGISTRY), format!("{}\n", serde_json::json!({"lap": "D979", "path": x.rel(), "digest": ghost, "at": 1, "by": "chair"}))).unwrap();
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.refused("cannot be read back from git");
    }

    #[test]
    fn an_extension_with_no_registration_to_extend_is_refused() {
        let x = Ext::new("D980");
        std::fs::write(x.data.join(REGISTRY), "").unwrap();
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.refused("has no registered graph to extend");
    }

    #[test]
    fn an_extension_whose_new_root_has_no_packet_on_disk_is_refused() {
        let x = Ext::new("D981");
        std::fs::remove_file(x.repo.join("exo_memory/loop/p4.md")).unwrap();
        x.write(&v2(""));
        x.refused("root n4's packet exo_memory/loop/p4.md is not on disk");
    }

    #[test]
    fn a_hand_on_read_before_an_extension_is_not_still_registered_after_it() {
        let x = Ext::new("D982");
        let before = registrations(&x.registry()).remove(0);
        assert!(still_registered(&registrations(&x.registry()), &before), "control");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.extend().expect("refused");
        assert!(!still_registered(&registrations(&x.registry()), &before));
    }

    #[test]
    fn hand_on_checks_its_registration_again_after_its_claim() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        let (claimed, again) = (x.find("if !claim(&key)").unwrap(), x.find("if !still_registered(").expect("the second read"));
        assert!(claimed < again, "the second read must follow the claim, which extend_at holds while it writes");
        assert!(x[again..].find("unclaim(&key);").unwrap() < x[again..].find("return out;").unwrap(), "a refused call gives its claim back");
    }

    #[test]
    fn a_root_whose_packet_is_missing_is_named() {
        let x = Ext::new("D983");
        std::fs::remove_file(x.repo.join("exo_memory/loop/p2.md")).unwrap();
        let g = crate::graph_register::parse(&V1.replace("LAP", "D983")).unwrap();
        let why = root_packet_problem(&x.repo, &g).expect("a missing packet passed");
        assert!(why.contains("root n2's packet exo_memory/loop/p2.md is not on disk"), "{why}");
    }

    #[test]
    fn a_root_whose_packet_is_a_directory_is_named() {
        let x = Ext::new("D984");
        std::fs::remove_file(x.repo.join("exo_memory/loop/p1.md")).unwrap();
        std::fs::create_dir_all(x.repo.join("exo_memory/loop/p1.md")).unwrap();
        let g = crate::graph_register::parse(&V1.replace("LAP", "D984")).unwrap();
        assert!(root_packet_problem(&x.repo, &g).expect("a directory passed").contains("is a directory, not a file"));
    }

    #[test]
    fn only_roots_need_their_packet_on_disk() {
        let x = Ext::new("D985");
        std::fs::remove_file(x.repo.join("exo_memory/loop/p3.md")).unwrap();
        let g = crate::graph_register::parse(&V1.replace("LAP", "D985")).unwrap();
        assert_eq!(root_packet_problem(&x.repo, &g), None, "n3 is not a root: its packet comes later");
    }

    #[test]
    fn a_root_packet_through_a_junction_out_of_the_checkout_is_named() {
        let x = Ext::new("D986");
        let outside = x.repo.parent().unwrap().join("outside");
        std::fs::create_dir_all(&outside).unwrap();
        std::fs::write(outside.join("p.md"), "elsewhere\n").unwrap();
        let link = x.repo.join("exo_memory/loop/out");
        let ok = std::process::Command::new("cmd").args(["/C", "mklink", "/J"]).arg(link.to_string_lossy().replace('/', "\\")).arg(outside.to_string_lossy().replace('/', "\\")).limited().output().map(|o| o.status.success()).unwrap_or(false);
        assert!(ok, "control: the junction was made");
        let g = crate::graph_register::parse(&V1.replace("LAP", "D986").replacen("exo_memory/loop/p1.md", "exo_memory/loop/out/p.md", 1)).unwrap();
        let why = root_packet_problem(&x.repo, &g);
        let _ = std::fs::remove_dir(&link); // the link alone, before anything can panic: the scratch folder is removed after
        let why = why.expect("a packet outside the checkout passed");
        assert!(why.contains("resolves outside the checkout"), "{why}");
    }

    #[test]
    fn d739_registration_reads_each_packets_writes_from_the_checkout() {
        let x = Ext::new("D987");
        let g = crate::graph_register::parse(&V1.replace("LAP", "D987")).unwrap();
        assert_eq!(packet_writes_problem(&x.repo, &g, None), None, "control");
        std::fs::write(x.repo.join("exo_memory/loop/p3.md"), "Then write `exo_memory/pinned/C.md`.\n").unwrap();
        let why = packet_writes_problem(&x.repo, &g, None).expect("a non-root's write outside its allow passed");
        assert!(why.contains("node n3: exo_memory/loop/p3.md:1 asks it to write exo_memory/pinned/C.md"), "{why}");
        let body = body(&src("src/graph.rs"), "\npub fn root_packets_here(");
        assert!(body.contains("root_packet_problem(&root, &g).or_else(|| packet_writes_problem(&root, &g, None))"), "{body}");
    }

    #[test]
    fn d739_an_extension_is_refused_when_an_added_nodes_packet_writes_outside_its_allow() {
        let x = Ext::new("D988");
        std::fs::write(x.repo.join("exo_memory/loop/p4.md"), "Write `exo_memory/pinned/A.md`.\n").unwrap();
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        let why = x.extend().expect_err("an added node's write outside its allow was extended");
        assert!(why.contains("node n4") && why.contains("exo_memory/pinned/A.md"), "{why}");
        std::fs::write(x.repo.join("exo_memory/loop/p4.md"), "Write `exo_memory/handback/h4_evidence/carry.md`.\n").unwrap();
        x.extend().expect("a write inside its own evidence folder was refused");
    }

    #[test]
    fn register_graph_checks_the_roots_packets_before_it_registers() {
        let m = src("src/mcp.rs");
        let at = m.find("crate::graph::root_packets_here(&path).and_then(|()| crate::graph_register::register_graph_here(").expect("the check, then the registration");
        assert!(m[..at].rfind("if extend {").is_some(), "an extension takes its own path, which checks its roots too");
    }
    // ── D738 graph2-review (P): probes. Each tries to make the late node or the root-packet check lie. ─────────────────────────────
    const N5: &str = r#"{"id":"n5","pane":"B","packet":"exo_memory/loop/p5.md","handback":"exo_memory/handback/h5.md","allow":[],"tests":[]}"#;
    /// V1 + n4 + n5, and `extra` edges after n2→n3.
    fn v3(extra: &str) -> String {
        V1.replacen("\"tests\":[]}],", &format!("\"tests\":[]}},{N4},{N5}],"), 1)
            .replacen(r#"{"from":"n2","to":"n3","gates":["scope"]}]"#, &format!(r#"{{"from":"n2","to":"n3","gates":["scope"]}}{extra}]"#), 1)
    }

    impl Ext {
        /// the chair commits the graph file it registered (so a later extension can read it back)
        fn commit(&self) {
            sh(&self.repo, &["add", "-A"]);
            sh(&self.repo, &["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "next"]);
        }
    }

    #[test]
    fn p_changing_a_node_already_green_is_refused_and_writes_nothing() {
        let x = Ext::new("D990");
        x.row(edge_row("D990", "n1", Some("n3"), &[], true, 20, &x.d1));
        let g = v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replacen(
            r#""handback":"exo_memory/handback/h1.md","allow":[]"#,
            r#""handback":"exo_memory/handback/h1.md","allow":["consonance/x.rs"]"#,
            1,
        );
        assert!(g.contains("consonance/x.rs"), "the probe edited n1");
        x.write(&g);
        x.refused("node n1 changed");
    }

    #[test]
    fn p_changing_a_node_that_is_running_is_refused() {
        // n2 delivered (its root marker), not handed on: running. Its packet path changes.
        let x = Ext::new("D991");
        x.row(root_marker_row("D991", "n2", 15, &x.d1));
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replacen("exo_memory/loop/p2.md", "exo_memory/loop/p5.md", 1));
        x.refused("node n2 changed");
    }

    #[test]
    fn p_a_cycle_among_added_nodes_is_refused() {
        let x = Ext::new("D992");
        // n3 stays the sink, so only the cycle n4→n5→n4 is wrong
        x.write(&v3(r#",{"from":"n2","to":"n4","gates":["scope"]},{"from":"n4","to":"n5","gates":["scope"]},{"from":"n5","to":"n4","gates":["scope"]}"#));
        x.refused("cycle");
    }

    #[test]
    fn p_added_nodes_no_root_reaches_are_refused() {
        let x = Ext::new("D993");
        x.write(&v3(r#",{"from":"n4","to":"n5","gates":["scope"]},{"from":"n5","to":"n4","gates":["scope"]}"#));
        x.refused("reached from no root");
    }

    #[test]
    fn p_a_cycle_back_into_a_registered_node_is_refused() {
        let x = Ext::new("D994");
        // n2→n4→n1: parses (n3 the sink, n2 the one root, no cycle), so only the extension check can refuse it
        let t = v2(r#",{"from":"n2","to":"n4","gates":["scope"]},{"from":"n4","to":"n1","gates":["scope"]}"#);
        crate::graph_register::parse(&t.replace("LAP", "D994")).expect("control: the file itself is a valid graph");
        x.write(&t);
        let (l, r) = (x.ledger(), x.registry());
        let e = x.extend().expect_err("extended");
        assert!(e.contains("goes into registered node n1"), "{e}");
        assert_eq!((x.ledger(), x.registry()), (l, r), "a refusal wrote a row");
    }

    #[test]
    fn p_a_lap_with_no_baton_row_is_not_open() {
        let x = Ext::new("D995");
        std::fs::write(x.data.join("lap.jsonl"), "").unwrap();
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.refused("it is not open");
    }

    #[test]
    fn p_a_new_edge_out_of_a_sink_already_green_is_refused() {
        let x = Ext::new("D996");
        x.row(green_row("D996", "n3", END_ROW_TO, &x.d1));
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.refused("already handed on green");
    }

    #[test]
    fn p_after_the_pass_rang_main_because_harmonia_was_asleep_an_extension_is_refused() {
        // The real pass: n1, n2 green; n3 (the sink) hands on; Harmonia refuses; MAIN is rung. Then the chair extends.
        let x = Ext::new("D997");
        let d1 = x.d1.clone();
        x.row(edge_row("D997", "n1", Some("n3"), &[], true, 20, &d1));
        x.row(edge_row("D997", "n2", Some("n3"), &[], true, 21, &d1));
        let g = parse_graph(&V1.replace("LAP", "D997")).unwrap();
        let p = Prepared {
            reg: Registration { lap: "D997".into(), path: x.rel(), digest: d1.clone() },
            graph: g,
            from: "n3".into(),
            ready: Ready::Sink,
            handback: "exo_memory/handback/h3.md".into(),
        };
        let own = edge_row("D997", "n3", Some(END_ROW_TO), &[], true, 30, &d1);
        let mut mains = 0;
        let out = pass_once(&x.data.join("lap.jsonl"), &p, "C", None, Some(&own), &mut |_| ASLEEP.to_string(), &mut |_| {
            mains += 1;
            Ok("rung".into())
        });
        assert!(matches!(out, Passed::Main { .. }), "{out:?}");
        assert_eq!(mains, 1);
        x.write(&v2(""));
        x.refused("the pass's one ring went out already");
    }

    #[test]
    fn p_after_the_pass_rang_under_the_first_file_a_second_extension_is_refused() {
        let x = Ext::new("D998");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#));
        x.extend().expect("first extension");
        x.commit();
        let d2 = x.d2();
        assert_ne!(d2, x.d1);
        // the marker is under the FIRST digest; the registry's newest is the second
        x.row(join_marker_row("D998", END_ROW_TO, &ids(&["n4"]), 40, &x.d1));
        x.write(&v3(r#",{"from":"n3","to":"n4","gates":["scope"]},{"from":"n4","to":"n5","gates":["scope"]}"#));
        x.refused("the pass's one ring went out already");
    }

    #[test]
    fn p_green_is_carried_across_two_extensions() {
        let x = Ext::new("D999");
        x.row(edge_row("D999", "n1", Some("n3"), &[], true, 20, &x.d1));
        x.write(&v2(r#",{"from":"n2","to":"n4","gates":["scope"]}"#));
        x.extend().expect("first");
        x.commit();
        x.write(&v3(r#",{"from":"n2","to":"n4","gates":["scope"]},{"from":"n4","to":"n5","gates":["scope"]}"#));
        x.extend().expect("second");
        let d3 = x.d2();
        assert!(already_green(&x.ledger(), "D999", "n1", &d3), "n1's green under the first file is lost after two extensions");
    }

    #[test]
    fn p_a_hand_on_prepared_after_an_extension_runs_the_new_edge_out_of_its_node() {
        // n2 was delivered under v1; it hands on after the chair hung n4 off it. The newest file decides its edges.
        let x = Ext::new("D989");
        x.write(&v2(r#",{"from":"n2","to":"n4","gates":["scope"]}"#));
        x.extend().expect("extended");
        let regs = registrations(&x.registry());
        let repo = x.repo.clone();
        let read = |p: &str| std::fs::read_to_string(repo.join(p)).map_err(|e| e.to_string());
        let r2 = x.repo.clone();
        let digest = |p: &str| Ok(sh(&r2, &["hash-object", "--no-filters", p]));
        let p = prepare(&regs, &read, &digest, &|_| true, "P", "exo_memory/handback/h2.md").expect("prepared");
        let Ready::Edges { edges } = &p.ready else { panic!("{:?}", p.ready) };
        let to: Vec<&str> = edges.iter().map(|i| p.graph.edges[*i].to.as_str()).collect();
        assert_eq!(to, ["n3", "n4"]);
        assert_eq!(p.reg.digest, x.d2());
    }

    #[test]
    fn p_a_new_root_whose_packet_is_a_directory_is_refused_and_writes_nothing() {
        let x = Ext::new("D988");
        x.write(&v2("").replacen("exo_memory/loop/p4.md", "exo_memory/loop", 1));
        x.refused("is a directory, not a file");
    }

    #[test]
    fn p_a_root_packet_whose_directory_is_a_junction_out_of_the_checkout_is_named() {
        let x = Ext::new("D987");
        let outside = x.data.join("outside");
        std::fs::create_dir_all(&outside).unwrap();
        std::fs::write(outside.join("p.md"), "a packet\n").unwrap();
        let link = x.repo.join("exo_memory").join("j");
        let st = std::process::Command::new("cmd")
            .args(["/C", "mklink", "/J", &link.display().to_string().replace('/', "\\"), &outside.display().to_string().replace('/', "\\")])
            .limited().output()
            .unwrap();
        assert!(st.status.success(), "{}", String::from_utf8_lossy(&st.stderr));
        let g = crate::graph_register::parse(&v2("").replace("LAP", "D987").replacen("exo_memory/loop/p4.md", "exo_memory/j/p.md", 1)).unwrap();
        let why = root_packet_problem(&x.repo, &g);
        let _ = std::fs::remove_dir(&link);
        let why = why.expect("a packet behind a junction out of the checkout was accepted");
        assert!(why.contains("root n4") && why.contains("resolves outside the checkout"), "{why}");
    }

    #[test]
    fn p_parse_refuses_a_root_packet_outside_by_absolute_or_dotdot_path() {
        for bad in ["C:/Windows/win.ini", "/etc/passwd", "../outside.md", "exo_memory/../../x.md"] {
            let t = v2("").replace("LAP", "D986").replacen("exo_memory/loop/p4.md", bad, 1);
            assert!(crate::graph_register::parse(&t).is_err(), "{bad} parsed");
        }
    }
    #[test]
    fn p_an_extension_that_changes_base_is_refused() {
        let x = Ext::new("D9001");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replacen("912d7bf23", "912d7bf24", 1));
        x.refused("\"base\" changed");
    }

    #[test]
    fn p_an_extension_that_adds_land_gates_other_than_the_default_is_refused() {
        let x = Ext::new("D9002");
        x.write(&v2(r#",{"from":"n3","to":"n4","gates":["scope"]}"#).replacen(r#""base":"#, r#""land_gates":["scope","digest"],"base":"#, 1));
        x.refused("\"land_gates\" changed");
    }

    // ── D751 lever 1: a form-only red goes back to the pane ──────────────────────────────────────────────────────────────────────

    #[test]
    fn a_red_that_is_only_a_run_that_never_started_is_told_from_every_other() {
        let e = || Edge { from: "n1".into(), to: "n2".into(), gates: vec![] };
        let busy = || gr(false, "tests", &format!("{}busy", crate::graph_gates::NOT_RUN));
        let run = |ok: bool, r: Vec<GateResult>| (e(), ok, r);
        assert!(only_not_run(&[run(false, vec![gr(true, "scope", "ok"), busy()]), run(true, vec![gr(true, "digest", "ok")])]));
        assert!(!only_not_run(&[run(false, vec![busy(), gr(false, "scope", "outside")])]), "a scope red beside it");
        assert!(!only_not_run(&[run(false, vec![busy()]), run(false, vec![gr(false, "tests", "exit 1")])]), "a failed test on another edge");
        assert!(!only_not_run(&[run(false, vec![])]), "an edge with no gates");
    }

    fn gr(ok: bool, name: &str, out: &str) -> GateResult {
        GateResult { ok, name: name.to_string(), out: out.to_string() }
    }
    fn form_out(why: &str) -> String {
        format!("{}{why}", crate::graph_gates::FORM)
    }

    #[test]
    fn a_form_only_red_is_returned_to_the_pane_naming_what_to_fix() {
        let results = [gr(true, "scope", "3 changed path(s)"), gr(false, "verdict", &form_out("h1.md carries no VERDICT: line"))];
        let out = form_return("D900", "n1", &results, 0).expect("a form-only red goes back to the pane");
        assert!(out.starts_with("returned to you (form only, 1 of 2)"), "{out}");
        assert!(out.contains("- verdict: ") && out.contains("carries no VERDICT: line"), "names the line to fix: {out}");
        assert!(!out.contains("scope"), "a green gate is not listed: {out}");
    }

    #[test]
    fn a_form_red_beside_a_real_red_takes_the_red_route() {
        let form = gr(false, "verdict", &form_out("no VERDICT: line"));
        for real in [gr(false, "scope", "1 of 3 changed path(s) outside node n1's allow-list"), gr(false, "verdict", "h1.md says VERDICT: HOLD at line 3"),
                     gr(false, "private", "the hand-back names a path into the private folder")] {
            assert_eq!(form_return("D900", "n1", &[form.clone(), real.clone()], 0), None, "{real:?}");
        }
    }

    #[test]
    fn a_node_is_returned_at_most_form_returns_times_then_takes_the_red_route() {
        let results = [gr(false, "map", &form_out("names no BASE: line"))];
        assert!(form_return("D900", "n1", &results, FORM_RETURNS - 1).is_some_and(|o| o.contains(&format!("{FORM_RETURNS} of {FORM_RETURNS}"))));
        assert_eq!(form_return("D900", "n1", &results, FORM_RETURNS), None, "past the bound the red route takes it");
        assert_eq!(FORM_RETURNS, 2);
    }

    #[test]
    fn a_green_hand_back_is_not_returned() {
        assert_eq!(form_return("D900", "n1", &[gr(true, "verdict", "VERDICT: GREEN at line 3")], 0), None);
        assert_eq!(form_return("D900", "n1", &[], 0), None, "no gate ran (no edge): the thread decides, as before");
    }

    #[test]
    fn the_check_before_the_reply_does_not_run_the_tests_gate() {
        let g = parse_graph(G).unwrap();
        let ctx = GateCtx { graph: &g, edge: &g.edges[0], node: &g.nodes[0], handback: "hb" };
        let r = quick_gate("tests", &ctx);
        assert!(r.ok && r.out == "not run before the reply", "{r:?}");
        assert!(!quick_gate("no-such-gate", &ctx).ok, "every other name runs the real gate");
    }

    /// A real checkout and the real gates: the edge n2→n3 has only the `tests` gate, which the thread runs, so a file never added was
    /// first seen there, after the reply, and cost the node its pass.
    #[test]
    fn a_forgotten_git_add_is_returned_to_the_pane_even_when_tests_is_the_only_gate() {
        let d = std::env::temp_dir().join(format!("consonance_form_add_{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(d.join("exo_memory/handback")).unwrap();
        let git = |a: &[&str]| {
            let o = std::process::Command::new("git").args(["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false"]).args(a).current_dir(&d).output().expect("git runs");
            assert!(o.status.success(), "{a:?}: {}", String::from_utf8_lossy(&o.stderr));
            String::from_utf8_lossy(&o.stdout).trim().to_string()
        };
        git(&["init", "-q"]);
        std::fs::write(d.join("t.js"), "1").unwrap();
        git(&["add", "t.js"]);
        git(&["commit", "-q", "-m", "base"]);
        let sha = git(&["rev-parse", "HEAD"]);
        let co = d.display().to_string().replace('\\', "/");
        let hb = d.join("exo_memory/handback/h2.md");
        std::fs::write(&hb, format!("VERDICT: GREEN\nBRIEF: held\n\nBASE: {co} {sha}\nNEXT: a b when c\n")).unwrap();
        git(&["add", "exo_memory/handback/h2.md"]);
        git(&["commit", "-q", "-m", "hand-back"]);
        let g = parse_graph(&G.replace("C:/r", &co).replace("\"abc\"", &format!("\"{sha}\""))).unwrap();
        let path = hb.display().to_string();
        let ctx = GateCtx { graph: &g, edge: &g.edges[1], node: &g.nodes[1], handback: &path };
        let r = quick_gate("tests", &ctx);
        assert!(r.ok, "the control: nothing left out: {r:?}");
        std::fs::write(d.join("new.js"), "1").unwrap();
        let r = quick_gate("tests", &ctx);
        let back = form_return("D900", "n2", &[r.clone()], 0).unwrap_or_else(|| panic!("not returned: {r:?}"));
        assert!(back.contains("new.js") && back.contains("Add and commit each"), "{back}");
        assert_eq!(form_return("D900", "n2", &[r], FORM_RETURNS), None, "twice at most");
        let _ = std::fs::remove_dir_all(&d);
    }

    /// The wiring, read from the source as this module's other `hand_on_exec` checks are (it takes an AppHandle): the form check runs
    /// after the claim, returns before the thread, releases the claim, and writes no row (it neither calls `red` nor spawns).
    #[test]
    fn hand_on_returns_a_form_red_before_its_thread_and_releases_the_claim() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        let at = x.find("run_each(&p, handback, &quick_gate)").expect("hand_on runs the quick gates");
        assert!(x.find("if !claim(&key)").unwrap() < at, "after the claim");
        assert!(at < x.find("std::thread::spawn(move ||").unwrap(), "before the thread");
        let ret = &x[at..x.find("let to = match &p.ready").unwrap()];
        assert!(ret.contains("unclaim(&key);") && ret.contains("count_form_return(&fkey);") && ret.contains("return out;"), "{ret}");
        // The bound is read under the key it is written under: read under `key`, the count is always 0 and the bound never bites.
        assert!(ret.contains("form_returned(&fkey)"), "the form-return count is not read under the key it is written under: {ret}");
        assert!(!ret.contains("red(") && !ret.contains("chair_audit(app, crate::graph_delivery_row"), "no record: {ret}");
    }

    // ── L395 M4: the hand-back size bar ──────────────────────────────────────────────────────────────────────────────────────

    fn shaped(first: usize, body_bytes: usize) -> String {
        let mut s = String::from("# Hand-back: x\n\nVERDICT: GREEN\n");
        for i in 1..first.saturating_sub(1) {
            s.push_str(&format!("summary line {i}\n"));
        }
        s.push_str("\n## Detail\n");
        while s.len() < body_bytes {
            s.push_str("- detail, cited as graph.rs:1238 and never pasted whole\n");
        }
        s
    }

    #[test]
    fn a_hand_back_over_the_bar_is_refused_naming_the_bar() {
        let text = shaped(5, HANDBACK_BAR_BYTES + 1);
        assert!(text.len() > HANDBACK_BAR_BYTES);
        let out = handback_bar("handback/h1.md", &text).expect("over the bar is refused");
        assert!(out.starts_with("refused (the hand-back size bar): handback/h1.md: "), "{out}");
        assert!(out.contains(&format!("{} bytes, over the hand-back bar of {HANDBACK_BAR_BYTES} bytes (HANDBACK_BAR_BYTES)", text.len())), "{out}");
        assert!(!out.contains("FIRST_BLOCK_LINES"), "the first block is under its bar, so that bar is not named: {out}");
    }

    #[test]
    fn a_hand_back_under_the_bar_passes() {
        let text = shaped(FIRST_BLOCK_LINES, HANDBACK_BAR_BYTES - 200);
        assert!(text.len() <= HANDBACK_BAR_BYTES && first_block_lines(&text) == FIRST_BLOCK_LINES, "{}", first_block_lines(&text));
        assert_eq!(handback_bar("h1.md", &text), None);
        let exact = format!("{}\n{}", "x".repeat(HANDBACK_BAR_BYTES - 2), "y");
        assert_eq!((exact.len(), handback_bar("h1.md", &exact)), (HANDBACK_BAR_BYTES, None), "the bar itself passes");
    }

    #[test]
    fn a_first_block_past_its_bar_is_refused_naming_that_bar() {
        let text = shaped(FIRST_BLOCK_LINES + 1, 2_000);
        let out = handback_bar("h1.md", &text).expect("a long first block is refused");
        assert!(out.contains(&format!("has {} non-blank lines, over the first-block bar of {FIRST_BLOCK_LINES} (FIRST_BLOCK_LINES)", FIRST_BLOCK_LINES + 1)), "{out}");
        assert!(!out.contains("HANDBACK_BAR_BYTES"), "{out}");
    }

    #[test]
    fn the_first_block_ends_at_the_first_section_heading_and_blank_lines_do_not_count() {
        assert_eq!(first_block_lines("# t\n\nVERDICT: GREEN\n\nBASE: x y\n## A\nmore\nmore\n"), 3);
        assert_eq!(first_block_lines("# t\n### not a section\nline\n"), 3, "with no `## ` heading the whole file is the first block");
        assert_eq!(first_block_lines("## A\nline\n"), 0);
        assert_eq!(first_block_lines(""), 0);
        assert_eq!(handback_bar("h1.md", ""), None, "an empty file is under the bar (the verdict gate reads what is missing)");
    }

    #[test]
    fn the_bars_are_the_measured_numbers() {
        assert_eq!((HANDBACK_BAR_BYTES, FIRST_BLOCK_LINES), (16_000, 15), "a change here is the room's call, reported at the landing");
    }

    /// The wiring, read from the source as the other `hand_on_exec` checks are: the bar runs on the file the pane named, after the
    /// not-a-file refusal and before `prepare` and the claim, so a refusal writes no row and holds no claim.
    #[test]
    fn hand_on_runs_the_size_bar_before_the_claim_and_records_nothing() {
        let g = src("src/graph.rs");
        let x = body(&g, "\npub(crate) fn hand_on_exec(");
        // the refusal is the call's own result, returned: a call whose result is dropped would pass a bare `find`
        let at = x.find("if let Some(out) = handback_bar(handback, &text) {").expect("hand_on returns the size bar's refusal");
        assert!(x.find("is not a file").unwrap() < at, "after the not-a-file refusal");
        assert!(at < x.find("match prepare(").unwrap() && at < x.find("if !claim(&key)").unwrap(), "before prepare and the claim");
        let arm = &x[at..x.find("let data = crate::data_dir();").unwrap()];
        assert!(arm.contains("return out;") && !arm.contains("claim(") && !arm.contains("red("), "{arm}");
    }
}

/// L397 (B): WHO HOLDS A LIVE PACKET (`held_by`), the rule `send_to_pane` reads. A pane holds a node when its packet went out under the
/// registration (a root's or join's marker, or a plain edge's green row) and the node has not been handed on (green or red).
#[cfg(test)]
mod held_by_tests {
    use super::*;

    /// A fan-out and a join: n1 (E) and n5 (P) are roots; n1 fans out to n2 (O) and n3 (C); n4 (B) joins n2 and n3.
    const FAN: &str = r#"{"lap":"L900",
      "nodes":[{"id":"n1","pane":"E","packet":"p1.md","handback":"handback/h1.md"},
               {"id":"n2","pane":"O","packet":"p2.md","handback":"handback/h2.md"},
               {"id":"n3","pane":"C","packet":"p3.md","handback":"handback/h3.md"},
               {"id":"n4","pane":"B","packet":"p4.md","handback":"handback/h4.md"},
               {"id":"n5","pane":"P","packet":"p5.md","handback":"handback/h5.md"}],
      "edges":[{"from":"n1","to":"n2","gates":["scope"]},{"from":"n1","to":"n3","gates":["digest"]},
               {"from":"n2","to":"n4","gates":["scope"]},{"from":"n3","to":"n4","gates":["scope"]}]}"#;

    fn live() -> Vec<(Registration, Graph)> {
        let reg = Registration { lap: "L900".into(), path: "exo_memory/loop/graph_L900.json".into(), digest: "d1".into() };
        vec![(reg, parse_graph(FAN).unwrap())]
    }
    fn rows(rows: &[serde_json::Value]) -> String {
        rows.iter().map(|r| format!("{r}\n")).collect()
    }
    fn nodes(h: &[Held]) -> Vec<&str> {
        h.iter().map(|x| x.node.as_str()).collect()
    }
    fn roots_out() -> Vec<serde_json::Value> {
        vec![root_marker_row("L900", "n1", 1, "d1"), root_marker_row("L900", "n5", 1, "d1")]
    }

    #[test]
    fn a_root_whose_packet_went_out_is_held_by_its_pane() {
        assert_eq!(held_by(&live(), &rows(&roots_out()), "E"), vec![Held { lap: "L900".into(), node: "n1".into() }]);
    }

    // ── a change to a held piece ──

    fn two_pieces() -> Vec<(Registration, Graph)> {
        let mut v = live();
        v[0].1.nodes[0].allow = vec!["consonance/ui/**".to_string()];
        v[0].1.nodes[4].allow = vec!["consonance/launch.ps1".to_string()];
        v
    }
    fn holds(node: &str) -> Held {
        Held { lap: "L900".into(), node: node.into() }
    }

    #[test]
    fn a_change_file_names_its_files_with_list_marks_bold_and_backslashes_read() {
        let text = "# a change\n- **REPLACES:** lines 4 to 9\n- **FILES:** `consonance/ui/term.js` · consonance\\ui\\app.js, consonance/ui/x.css\n";
        assert_eq!(change_files(text).unwrap(), vec!["consonance/ui/term.js", "consonance/ui/app.js", "consonance/ui/x.css"]);
    }

    #[test]
    fn a_file_with_no_replaces_line_or_no_files_line_is_not_a_change() {
        for (text, missing) in [
            ("FILES: a.js", "REPLACES:"),
            ("REPLACES:\nFILES: a.js", "REPLACES:"),
            ("REPLACES: line 4", "FILES:"),
            ("REPLACES: line 4\nFILES: · ,", "FILES:"),
            ("", "REPLACES:"),
        ] {
            let err = change_files(text).expect_err(text);
            assert!(err.contains(&format!("no `{missing}` line")), "{text:?}: {err}");
        }
    }

    #[test]
    fn a_change_goes_to_the_held_piece_that_owns_every_file() {
        let files = ["consonance/ui/term.js".to_string()];
        assert_eq!(change_target(&two_pieces(), &[holds("n1"), holds("n5")], &files), Ok(holds("n1")));
    }

    #[test]
    fn a_file_another_pane_holds_is_refused_and_named() {
        let files = ["consonance/ui/term.js".to_string(), "consonance/launch.ps1".to_string()];
        let err = change_target(&two_pieces(), &[holds("n1")], &files).expect_err("went to a pane that does not own the file");
        assert!(err.contains("(n1): consonance/launch.ps1)") && err.contains("ring the chair"), "{err}");
    }

    #[test]
    fn a_change_that_fits_two_held_pieces_is_never_guessed() {
        let mut v = two_pieces();
        v[0].1.nodes[4].allow = vec!["consonance/ui/**".to_string()];
        let err = change_target(&v, &[holds("n1"), holds("n5")], &["consonance/ui/term.js".to_string()]).expect_err("guessed");
        assert!(err.contains("more than one piece"), "{err}");
    }

    #[test]
    fn harmonias_ring_names_a_change_under_its_own_piece_only() {
        let ledger = rows(&[
            change_row(&holds("n1"), "E", "loop/change.md", 5),
            change_row(&holds("n1"), "E", "loop/change.md", 6),
            change_row(&Held { lap: "L901".into(), node: "n5".into() }, "P", "loop/other.md", 7),
        ]);
        let g = parse_graph(FAN).unwrap();
        let m = pass_message("L900", &g, None, &BTreeMap::new(), &BTreeMap::new(), &changes(&ledger, "L900"));
        assert_eq!(m.matches("CHANGED mid-lap").count(), 1, "{m}");
        assert!(m.find("  n1 (pane E)").unwrap() < m.find("loop/change.md").unwrap() && m.find("loop/change.md").unwrap() < m.find("  n2 (pane O)").unwrap(), "{m}");
        assert!(!m.contains("other.md"), "another lap's change: {m}");
    }

    #[test]
    fn a_change_moves_no_baton_and_leaves_the_piece_held() {
        let mut r = roots_out();
        r.push(change_row(&holds("n1"), "E", "loop/change.md", 5));
        assert_ne!(r[2]["stage"], "chain");
        assert_eq!(nodes(&held_by(&live(), &rows(&r), "E")), vec!["n1"]);
    }

    #[test]
    fn the_letter_is_read_without_case() {
        assert_eq!(nodes(&held_by(&live(), &rows(&roots_out()), "p")), vec!["n5"]);
    }

    #[test]
    fn a_node_whose_packet_has_not_gone_out_is_not_held() {
        assert!(held_by(&live(), &rows(&roots_out()), "O").is_empty(), "n2's in-edge is not green yet");
    }

    #[test]
    fn a_pane_with_no_node_holds_nothing() {
        assert!(held_by(&live(), &rows(&roots_out()), "Q").is_empty());
        assert!(held_by(&live(), &rows(&roots_out()), "").is_empty(), "an empty letter matches no node");
    }

    /// n1 handed on green: its edges' rows deliver n2 and n3 (each a plain edge), and n1 is held no longer.
    #[test]
    fn a_plain_edge_s_green_row_delivers_its_node_and_the_sender_is_no_longer_held() {
        let mut r = roots_out();
        r.push(edge_row("L900", "n1", Some("n2"), &["scope".into()], true, 2, "d1"));
        r.push(edge_row("L900", "n1", Some("n3"), &["digest".into()], true, 2, "d1"));
        let ledger = rows(&r);
        assert!(held_by(&live(), &ledger, "E").is_empty(), "n1 was handed on");
        assert_eq!(nodes(&held_by(&live(), &ledger, "O")), vec!["n2"]);
        assert_eq!(nodes(&held_by(&live(), &ledger, "C")), vec!["n3"]);
    }

    /// A join is held only once its marker is written: one in-edge green is not a delivery.
    #[test]
    fn a_join_is_held_only_once_it_fired() {
        let mut r = roots_out();
        r.push(edge_row("L900", "n2", Some("n4"), &["scope".into()], true, 3, "d1"));
        assert!(held_by(&live(), &rows(&r), "B").is_empty(), "one in-edge of two is green");
        r.push(edge_row("L900", "n3", Some("n4"), &["scope".into()], true, 4, "d1"));
        r.push(join_marker_row("L900", "n4", &ids(&["n2", "n3"]), 4, "d1"));
        assert_eq!(nodes(&held_by(&live(), &rows(&r), "B")), vec!["n4"]);
    }

    #[test]
    fn a_red_node_is_no_longer_held() {
        let mut r = roots_out();
        r.push(red_row("L900", "n5", None, "1 of 1 gates red", &[], 5, "d1", "handback/h5.md"));
        assert!(held_by(&live(), &rows(&r), "P").is_empty());
    }

    /// Rows of another registration (an older digest) are not this one's: the packet went out under a graph that is not live.
    #[test]
    fn another_registration_s_rows_do_not_count() {
        let r = vec![root_marker_row("L900", "n1", 1, "old")];
        assert!(held_by(&live(), &rows(&r), "E").is_empty());
    }

    /// No live graph (no open lap): nobody holds anything.
    #[test]
    fn with_no_live_graph_nobody_holds_anything() {
        assert!(held_by(&[], &rows(&roots_out()), "E").is_empty());
    }

    fn ids(v: &[&str]) -> Vec<String> {
        v.iter().map(|s| s.to_string()).collect()
    }
}

/// A packet that was refused, and a hand_on the app closed on.
#[cfg(test)]
mod delivery_kept_tests {
    use super::*;

    /// One function's text, from its name to its closing brace.
    fn body_text<'a>(s: &'a str, f: &str) -> &'a str {
        let at = s.find(&format!("\n{f}")).unwrap_or_else(|| panic!("{f} is gone"));
        &s[at..at + s[at..].find("\n}\n").unwrap()]
    }

    /// A packet the gate refused (its pane's child exited) is not a queued one: the edge fails and the node is not put down as sent.
    #[test]
    fn a_refused_packet_is_a_failed_delivery_and_a_queued_one_is_not() {
        let e = crate::pane_exit::PaneExit { pid: Some(1), code: Some(1), at_ms: 0 };
        let refused = crate::pane_exit::refused_row("aaaaaaaa", &e, None, "packet");
        assert_eq!(queued_or_refused(refused.clone()), Err(refused));
        for reply in ["queued for aaaaaaaa — busy; it delivers when it is ready", "STOP waiting for aaaaaaaa — a dialog is open"] {
            assert_eq!(queued_or_refused(reply.to_string()), Ok(format!("queued ({reply})")));
        }
        let src = crate::read_src("src/graph.rs").unwrap().replace("\r\n", "\n");
        for f in ["fn deliver_to_pane(", "fn ring_main("] {
            assert!(body_text(&src, f).contains("queued_or_refused(reply)"), "{f}");
        }
        assert!(body_text(&src, "fn deliver_to_pane(").contains("hold_for_respawn(app, door, &tid"), "a builder being started again is held for");
    }

    /// An accepted hand_on is on disk until it is finished, so a launch can name the ones a close dropped.
    #[test]
    fn a_running_hand_on_is_on_disk_until_it_is_finished() {
        let d = crate::test_scratch::root().join(format!("consonance_running_{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        let d = crate::test_scratch::Scratch::owning(d);
        let path = d.join(crate::waiting::RUNNING_FILE);
        let r = |k: &str| crate::waiting::Running { key: k.into(), letter: "A".into(), handback: format!("{k}.md"), sending: Vec::new() };
        let now = || crate::read_registry::<Vec<crate::waiting::Running>>(&path).unwrap();
        note_running(&path, Some(r("L1/a")), "L1/a").unwrap();
        note_running(&path, Some(r("L1/b")), "L1/b").unwrap();
        note_running(&path, Some(r("L1/a")), "L1/a").unwrap();
        assert_eq!(now(), vec![r("L1/b"), r("L1/a")], "once each");
        note_running(&path, None, "L1/a").unwrap();
        assert_eq!(now(), vec![r("L1/b")]);
        let src = crate::read_src("src/graph.rs").unwrap().replace("\r\n", "\n");
        let f = body_text(&src, "pub(crate) fn hand_on_exec(");
        // AMENDED: off the list in `run_claimed`, which the work runs inside
        let (on, held, fin) = (f.find("Some(running), &key)").unwrap(), f.find("run_claimed(").unwrap(), f.find("finish(&a,").unwrap());
        assert!(on < held && held < fin, "on before the gates run, off after");
    }
}

/// What must still hold when a piece of a lap goes wrong: a packet that is not delivered, a red put right, a clock that steps back, a
/// gate that panics, a graph registered twice.
#[cfg(test)]
mod gone_wrong_tests {
    use super::*;

    /// n1 hands on to n2 and n3; n2 hands on to the sink n4; n3 is a sink.
    const FAN: &str = r#"{"lap":"D901","base":{"C:/r":"abcdef1"},
      "nodes":[{"id":"n1","pane":"A","packet":"p1.md","handback":"handback/h1.md"},{"id":"n2","pane":"B","packet":"p2.md","handback":"handback/h2.md"},
               {"id":"n3","pane":"C","packet":"p3.md","handback":"handback/h3.md"},{"id":"n4","pane":"E","packet":"p4.md","handback":"handback/h4.md"}],
      "edges":[{"from":"n1","to":"n2","gates":["scope"]},{"from":"n1","to":"n3","gates":["scope"]},{"from":"n2","to":"n4","gates":["scope"]}]}"#;

    fn scratch(tag: &str) -> crate::test_scratch::Scratch {
        let d = crate::test_scratch::root().join(format!("consonance_wrong_{tag}_{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        crate::test_scratch::Scratch::owning(d)
    }
    fn prep(graph: &str, letter: &str, n: u32) -> Prepared {
        let reg = Registration { lap: "D901".into(), path: "graph_D901.json".into(), digest: "d1".into() };
        prepare(&[reg], &|_| Ok(graph.to_string()), &|_| Ok("d1".into()), &|_| true, letter, &format!("handback/h{n}.md")).unwrap()
    }
    fn read(f: &Path) -> String {
        std::fs::read_to_string(f).unwrap()
    }
    fn failed_of(sent: &[(Edge, Joined)]) -> Vec<(&Edge, String)> {
        sent.iter().filter_map(|(e, j)| match j { Joined::Fired(Err(w)) | Joined::Failed(w) => Some((e, w.clone())), _ => None }).collect()
    }
    /// What `finish` writes when packets failed: the rows of the nodes that were not reached, or the sender's own red.
    fn write_failed(f: &Path, p: &Prepared, sent: &[(Edge, Joined)]) {
        let failed = failed_of(sent);
        match undelivered(&read(f), p, &failed, 2) {
            Some(rows) => rows.iter().for_each(|r| append_row(f, r).unwrap()),
            None => append_row(f, &red_row("D901", &p.from, Some(failed[0].0), "not delivered", &[], 2, "d1", &p.handback)).unwrap(),
        }
    }
    fn red_of(from: &str) -> serde_json::Value {
        red_row("D901", from, None, "1 of 1 gates red", &[], 1, "d1", "handback/h1.md")
    }
    fn green_to(from: &str, to: &str) -> serde_json::Value {
        edge_row("D901", from, Some(to), &["scope".into()], true, 1, "d1")
    }

    /// n1's packet reaches n2 and not n3. n2 is working: the pass waits for it and for what follows it, and calls neither downstream of
    /// a red. n1's own work passed its gates. Only n3, which never started, is not to land.
    #[test]
    fn a_packet_that_fails_does_not_write_off_the_branch_that_went_out() {
        let d = scratch("fan");
        let f = d.join("lap.jsonl");
        let p = prep(FAN, "A", 1);
        let sent = fan_out(&f, &p, &|| 1, &mut |e, _| if e.to == "n3" { Err("pane C is not awake".into()) } else { Ok("delivered".into()) });
        write_failed(&f, &p, &sent);
        let t = read(&f);
        assert_eq!(pass_left(&t, "D901", &p.graph, "d1"), vec!["n2".to_string(), "n4".to_string()], "the branch that went out is waited for");
        let m = pass_message("D901", &p.graph, None, &BTreeMap::new(), &red_records(&t, "D901", "d1"), &BTreeMap::new());
        let line = |id: &str| m.lines().find(|l| l.starts_with(&format!("  {id} (pane"))).unwrap_or_else(|| panic!("no line for {id}: {m}")).to_string();
        for id in ["n1", "n2", "n4"] {
            assert!(line(id).contains("gates passed ("), "{}", line(id));
        }
        assert!(line("n3").contains("not to land") && line("n3").contains("pane C is not awake"), "{}", line("n3"));
    }

    /// The other half: a node none of whose packets went out has handed nothing on. The red is its own, and it may hand on again.
    #[test]
    fn a_node_whose_only_packet_failed_is_red_itself() {
        let d = scratch("only");
        let f = d.join("lap.jsonl");
        let p = prep(FAN, "B", 2);
        let sent = fan_out(&f, &p, &|| 1, &mut |_, _| Err("pane E is not awake".into()));
        std::fs::write(&f, "").unwrap();
        write_failed(&f, &p, &sent);
        assert_eq!(red_nodes(&read(&f), "D901", &p.graph, "d1"), vec!["n2".to_string()]);
        assert!(!already_green(&read(&f), "D901", "n2", "d1"), "it may hand on again");
    }

    /// The packet went out and its row did not: the pass will wait for this node, so the outcome says so.
    #[test]
    fn a_green_row_that_was_not_written_is_said() {
        let d = scratch("norow"); // a folder where the ledger should be
        let p = prep(FAN, "B", 2);
        let sent = fan_out(&d, &p, &|| 1, &mut |_, _| Ok("delivered".into()));
        let Joined::Fired(Ok(how)) = &sent[0].1 else { panic!("{sent:?}") };
        assert!(how.starts_with("delivered") && how.contains("NOT written"), "{how}");
    }

    /// A red put right and handed on again is not listed as not to land, and what follows it is waited for again. Red twice stays red.
    #[test]
    fn a_red_is_cleared_by_handing_on_again_green_and_stays_when_it_is_red_again() {
        let g = parse_graph(FAN).unwrap();
        let text = |rows: &[serde_json::Value]| rows.iter().map(|r| format!("{r}\n")).collect::<String>();
        let red = text(&[green_to("n1", "n2"), green_to("n1", "n3"), red_of("n2")]);
        assert_eq!(red_nodes(&red, "D901", &g, "d1"), vec!["n2".to_string()], "control: red once");
        let twice = text(&[red_of("n2"), red_of("n2")]);
        assert_eq!(red_nodes(&twice, "D901", &g, "d1"), vec!["n2".to_string()], "red twice is red");
        let cleared = format!("{red}{}\n", green_to("n2", "n4"));
        assert!(red_nodes(&cleared, "D901", &g, "d1").is_empty(), "handed on again, green");
        assert_eq!(pass_left(&cleared, "D901", &g, "d1"), vec!["n3".to_string(), "n4".to_string()]);
    }

    /// The pass was rung with n2 red. n2 is put right, n4 finishes: Harmonia is rung once more, told it is the second ring, and with
    /// nothing held back. A caller after that finds the pass done.
    #[test]
    fn a_red_put_right_after_the_ring_rings_once_more() {
        let d = scratch("again");
        let f = d.join("lap.jsonl");
        for r in [green_to("n1", "n2"), green_to("n1", "n3"), green_to("n3", END_ROW_TO)] {
            append_row(&f, &r).unwrap();
        }
        let mut rings: Vec<String> = Vec::new();
        let mut ring = |p: &Prepared, own: Option<&serde_json::Value>| {
            pass_once(&f, p, "B", None, own, &mut |t| { rings.push(t.to_string()); "Harmonia: Received".into() }, &mut |_| panic!("MAIN"))
        };
        let (p2, p4) = (prep(FAN, "B", 2), prep(FAN, "E", 4));
        assert!(matches!(ring(&p2, Some(&red_of("n2"))), Passed::Harmonia { .. }), "control: rung with the red");
        append_row(&f, &green_to("n2", "n4")).unwrap();
        let again = ring(&p4, Some(&green_to("n4", END_ROW_TO)));
        assert!(matches!(again, Passed::Harmonia { .. }), "what was put right reaches nobody: {again:?}");
        assert_eq!(ring(&p4, None), Passed::Done, "once more, and once only");
        assert_eq!(rings.len(), 2);
        assert!(rings[1].starts_with("[graph:D901 →Harmonia] ") && rings[1].contains("rung before"), "{}", rings[1]);
        assert!(!rings[1].contains("not to land"), "{}", rings[1]);
    }

    /// The same, when n2 goes green while the ring that names it red is still on its way: its row is written after the ring was made and
    /// before the marker, and it must still count as put right since.
    #[test]
    fn a_red_put_right_while_the_ring_goes_out_rings_once_more() {
        let d = scratch("race");
        let f = d.join("lap.jsonl");
        for r in [green_to("n1", "n2"), green_to("n1", "n3"), green_to("n3", END_ROW_TO)] {
            append_row(&f, &r).unwrap();
        }
        let (p2, p4) = (prep(FAN, "B", 2), prep(FAN, "E", 4));
        let first = pass_once(&f, &p2, "B", None, Some(&red_of("n2")), &mut |t| {
            assert!(t.contains("not to land"), "control: the ring holds n2 back: {t}");
            append_row(&f, &green_to("n2", "n4")).unwrap();
            "Harmonia: Received".into()
        }, &mut |_| panic!("MAIN"));
        assert!(matches!(first, Passed::Harmonia { .. }), "{first:?}");
        let mut again = 0;
        let out = pass_once(&f, &p4, "E", None, Some(&green_to("n4", END_ROW_TO)), &mut |_| { again += 1; "Harmonia: Received".into() }, &mut |_| panic!("MAIN"));
        assert!(matches!(out, Passed::Harmonia { .. }) && again == 1, "n2's work was held back and is never rung: {out:?}");
        assert_eq!(pass_once(&f, &p4, "E", None, None, &mut |_| panic!("a third ring"), &mut |_| panic!("MAIN")), Passed::Done);
    }

    /// Stopped before its green was written, the pane hands on again. Stopped after, a second hand_on is refused, so only the chair can
    /// send what did not go out.
    #[test]
    fn a_hand_on_that_stopped_is_told_to_the_one_who_can_finish_it() {
        let (chair, text) = fell_words("h.md", "D901/n1", "a gate fell over", false);
        assert!(!chair && text.contains("Call hand_on again") && text.contains("a gate fell over"), "{text}");
        let (chair, text) = fell_words("h.md", "D901/n1", "a gate fell over", true);
        assert!(chair && !text.contains("Call hand_on again") && text.contains("D901/n1") && text.contains("may not have gone out"), "{text}");
    }

    // ── THE APP CLOSES WHILE A HAND_ON IS SENT ON ── the real fan_out, pass_once and files; the close is a panic at the moment named, and
    // what the next launch would say is asked of what is then on the disk.
    /// n1 and n2 into the join n3 (a sink).
    const JOINED: &str = r#"{"lap":"D901","base":{"C:/r":"abcdef1"},
      "nodes":[{"id":"n1","pane":"A","packet":"p1.md","handback":"handback/h1.md"},{"id":"n2","pane":"B","packet":"p2.md","handback":"handback/h2.md"},
               {"id":"n3","pane":"C","packet":"p3.md","handback":"handback/h3.md"}],
      "edges":[{"from":"n1","to":"n3","gates":["scope"]},{"from":"n2","to":"n3","gates":["scope"]}]}"#;
    struct Closing {
        d: crate::test_scratch::Scratch,
        graph: &'static str,
    }
    impl Closing {
        fn new(tag: &str, graph: &'static str) -> Self {
            let d = scratch(tag);
            std::fs::write(d.join("lap.jsonl"), "").unwrap();
            Closing { d, graph }
        }
        fn ledger(&self) -> PathBuf {
            self.d.join("lap.jsonl")
        }
        fn list(&self) -> PathBuf {
            self.d.join(crate::waiting::RUNNING_FILE)
        }
        /// `work` runs as an accepted hand_on of this node, and the app closes wherever it panics: nothing after that is done.
        fn runs(&self, letter: &str, n: u32, work: impl FnOnce(&Prepared, &str)) {
            let p = prep(self.graph, letter, n);
            let key = format!("D901/{}", p.from);
            let r = crate::waiting::Running { key: key.clone(), letter: letter.into(), handback: p.handback.clone(), sending: Vec::new() };
            note_running(&self.list(), Some(r), &key).unwrap();
            let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| work(&p, &key)));
        }
        /// The packets of a node, each noted as the app notes it. `send`: what the pane's door does.
        fn fans(&self, letter: &str, n: u32, send: &dyn Fn(&str) -> Result<String, String>) {
            self.runs(letter, n, |p, key| {
                fan_out(&self.ledger(), p, &|| 1, &mut |e, _| noting(&self.list(), key, &e.to, &|w| panic!("{w}"), || send(&e.to)));
            });
        }
        /// A sink's green and the lap's ring.
        fn rings(&self, letter: &str, n: u32, ring: &dyn Fn() -> Result<String, String>) {
            self.runs(letter, n, |p, key| {
                pass_once(
                    &self.ledger(), p, letter, None, Some(&green_to(&p.from, END_ROW_TO)),
                    &mut |_| noting(&self.list(), key, END_ROW_TO, &|w| panic!("{w}"), ring).unwrap(),
                    &mut |_| panic!("MAIN"),
                );
            });
        }
        /// What the next launch says, one for each hand_on on the list.
        fn launch(&self) -> Vec<CutOff> {
            let g = parse_graph(self.graph).unwrap();
            let reg = Registration { lap: "D901".into(), path: "graph_D901.json".into(), digest: "d1".into() };
            let facts = Ok((reg, g, read(&self.ledger())));
            let mut named = HashSet::new();
            crate::read_registry::<Vec<crate::waiting::Running>>(&self.list()).unwrap().iter().map(|r| after_a_close(r, &facts, &mut named)).collect()
        }
    }
    fn went(_: &str) -> Result<String, String> {
        Ok("delivered".into())
    }
    /// The chair's one message, its lines by what they are about.
    fn to_chair(said: &[CutOff]) -> String {
        match said {
            [CutOff::Chair(t)] => t.clone(),
            other => panic!("the chair is not told: {other:?}"),
        }
    }

    #[test]
    fn closed_before_the_gates_finish_its_pane_hands_on_again() {
        let c = Closing::new("close-gates", FAN);
        c.runs("A", 1, |_, _| panic!("closed"));
        let [CutOff::Again(t)] = &c.launch()[..] else { panic!("{:?}", c.launch()) };
        assert!(t.contains("Call hand_on again") && t.contains("handback/h1.md"), "{t}");
    }

    /// The first packet is out and on the ledger, the second had not begun: the pane's second hand_on is refused, so the chair is told
    /// which one did not go, and that the other did.
    #[test]
    fn closed_between_two_packets_the_chair_is_told_which_one_did_not_go() {
        let c = Closing::new("close-between", FAN);
        c.runs("A", 1, |p, _| {
            fan_out(&c.ledger(), p, &|| 1, &mut |e, _| if e.to == "n2" { went("") } else { panic!("closed") });
        });
        let t = to_chair(&c.launch());
        assert!(t.contains("NOT SENT: [graph:D901 n1→n3], pane C, its packet p3.md") && !t.contains("n1→n2"), "{t}");
        assert!(!t.contains("nothing more is owed"), "{t}");
    }

    /// Closed while a packet was going into its pane: it may be there. Neither a second copy nor silence: the chair looks.
    #[test]
    fn closed_while_a_packet_was_being_written_it_is_said_that_it_may_have_arrived() {
        let c = Closing::new("close-mid", FAN);
        c.fans("A", 1, &|to| if to == "n2" { went(to) } else { panic!("closed") });
        let t = to_chair(&c.launch());
        assert!(t.contains("MAY HAVE ARRIVED: [graph:D901 n1→n3], pane C") && !t.contains("NOT SENT") && !t.contains("n1→n2"), "{t}");
        // the only packet, or the first: no green is on the ledger yet, and the pane must not be told to send it all again
        let c = Closing::new("close-first", FAN);
        c.fans("A", 1, &|_| panic!("closed"));
        let t = to_chair(&c.launch());
        assert!(t.contains("MAY HAVE ARRIVED: [graph:D901 n1→n2], pane B") && t.contains("hand_on again"), "{t}");
    }

    /// A packet the door refused did not arrive: it is not one of the maybes.
    #[test]
    fn a_refused_packet_is_not_said_to_have_maybe_arrived() {
        let c = Closing::new("close-refused", FAN);
        c.fans("A", 1, &|to| if to == "n2" { went(to) } else { Err("pane C is not awake".into()) });
        let t = to_chair(&c.launch());
        assert!(t.contains("NOT SENT: [graph:D901 n1→n3]") && !t.contains("MAY HAVE"), "{t}");
    }

    /// The green row of the last in-edge is written, and the app closes before the join's packet goes.
    #[test]
    fn closed_after_the_last_green_into_a_join_the_joins_packet_is_named_once() {
        let c = Closing::new("close-join", JOINED);
        c.fans("A", 1, &|_| panic!("n3 went with one in-edge"));
        assert_eq!(c.launch(), vec![CutOff::Whole], "it waits on n2, whose hand_on sends it");
        let own = carrying(green_to("n2", "n3"), "handback/h2.md");
        c.runs("B", 2, |_, _| { append_row(&c.ledger(), &own).unwrap(); panic!("closed") });
        let said = c.launch();
        assert_eq!(said.iter().filter(|s| matches!(s, CutOff::Chair(_))).count(), 1, "both in-edges were cut off, one packet is owed: {said:?}");
        let t = said.iter().find_map(|s| match s { CutOff::Chair(t) => Some(t.clone()), _ => None }).unwrap();
        assert!(t.contains("NOT SENT") && t.contains("→n3], pane C, its packet p3.md"), "{t}");
    }

    /// The lap's last green is written and Harmonia is not rung yet; then the same with the ring under way.
    #[test]
    fn closed_before_the_laps_ring_the_chair_is_told_that_harmonia_was_not_rung() {
        for (tag, begun) in [("close-ring", false), ("close-ringing", true)] {
            let c = Closing::new(tag, FAN);
            for r in [green_to("n1", "n2"), green_to("n1", "n3"), green_to("n2", "n4"), green_to("n3", END_ROW_TO)] {
                append_row(&c.ledger(), &r).unwrap();
            }
            if begun {
                c.rings("E", 4, &|| panic!("closed"));
            } else {
                c.runs("E", 4, |_, _| { append_row(&c.ledger(), &green_to("n4", END_ROW_TO)).unwrap(); panic!("closed") });
            }
            let t = to_chair(&c.launch());
            assert!(t.contains(if begun { "MAY HAVE ARRIVED: the lap's ring to Harmonia" } else { "NOT SENT: the lap's ring to Harmonia" }), "{t}");
        }
    }

    /// Everything went, and the app closed before the node came off the list: nobody is asked to do anything.
    #[test]
    fn closed_after_everything_went_nobody_is_asked_to_send_it_again() {
        let c = Closing::new("close-whole", FAN);
        c.fans("A", 1, &went);
        assert_eq!(c.launch(), vec![CutOff::Whole]);
        let c = Closing::new("close-rung", FAN);
        for r in [green_to("n1", "n2"), green_to("n1", "n3"), green_to("n2", "n4"), green_to("n3", END_ROW_TO)] {
            append_row(&c.ledger(), &r).unwrap();
        }
        c.rings("E", 4, &|| Ok("Harmonia: Received".into()));
        assert_eq!(c.launch(), vec![CutOff::Whole]);
    }

    /// A red whose ring had not gone: its pane may hand on again, which rings. With the ring under way it may not.
    #[test]
    fn closed_after_a_red_its_pane_hands_on_again_unless_the_ring_was_under_way() {
        let rows = [green_to("n1", "n2"), green_to("n1", "n3"), green_to("n2", "n4"), green_to("n3", END_ROW_TO)];
        for begun in [false, true] {
            let c = Closing::new(if begun { "close-red2" } else { "close-red" }, FAN);
            rows.iter().for_each(|r| append_row(&c.ledger(), r).unwrap());
            c.runs("E", 4, |_, key| {
                append_row(&c.ledger(), &red_of("n4")).unwrap();
                if begun {
                    let _ = noting(&c.list(), key, END_ROW_TO, &|w| panic!("{w}"), || panic!("closed"));
                }
            });
            match &c.launch()[..] {
                [CutOff::Again(_)] if !begun => {}
                [CutOff::Chair(t)] if begun => assert!(t.contains("MAY HAVE ARRIVED: the lap's ring"), "{t}"),
                other => panic!("{other:?}"),
            }
        }
    }

    /// What went out cannot be read: that is said to the chair, and is not taken for "nothing went".
    #[test]
    fn a_launch_that_cannot_read_what_went_says_so_to_the_chair() {
        let r = crate::waiting::Running { key: "D901/n1".into(), letter: "A".into(), handback: "h.md".into(), sending: Vec::new() };
        let said = after_a_close(&r, &Err("the lap ledger could not be read".into()), &mut HashSet::new());
        let CutOff::Chair(t) = &said else { panic!("{said:?}") };
        assert!(t.contains("the lap ledger could not be read") && t.contains("D901/n1"), "{t}");
    }

    /// The app's own doors go through the note: every packet, and both of the pass's rings.
    #[test]
    fn every_send_of_a_hand_on_is_noted_first() {
        let src = crate::read_src("src/graph.rs").unwrap().replace("\r\n", "\n");
        let body = |f: &str| { let at = src.find(f).unwrap_or_else(|| panic!("no {f}")); src[at..at + src[at..].find("\n}\n").unwrap()].to_string() };
        assert!(body("\nfn finish(").contains("noted(app, letter, p, &e.to, || deliver("), "a packet");
        let s = body("\nfn settle(");
        assert!(s.contains("pane_call_librarian_exec") && s.matches("noted(app, letter, p, END_ROW_TO, ||").count() == 2, "the rings: {s}");
        assert!(body("\npub(crate) fn dropped_hand_ons_at_launch(").contains("after_a_close("), "the launch");
    }

    /// The wiring of the time: the hand_on's own call, read first, and in force while its thread works.
    #[test]
    fn a_hand_on_s_thread_works_as_of_its_call() {
        let src = crate::read_src("src/graph.rs").unwrap().replace("\r\n", "\n");
        let at = src.find("\npub(crate) fn hand_on_exec(").unwrap();
        let x = &src[at..at + src[at..].find("\n}\n").unwrap()];
        let find = |n: &str| x.find(n).unwrap_or_else(|| panic!("no {n}"));
        assert!(find("let called = now_ms();") < find("is_file()"), "read before anything that takes time");
        assert!(find("run_claimed(") < find("let _as_of = crate::AsOfHandOn::begin(called);") && find("AsOfHandOn::begin(called);") < find("finish(&a,"));
    }

    /// Whatever ends the work, a panic included, the node is off the list of running hand_ons and may be handed on again.
    #[test]
    fn a_panic_in_the_gates_gives_the_claim_up() {
        let d = scratch("panic");
        let path = d.join(crate::waiting::RUNNING_FILE);
        let running = crate::waiting::Running { key: "D996/n1".into(), letter: "B".into(), handback: "h.md".into(), sending: Vec::new() };
        note_running(&path, Some(running), "D996/n1").unwrap();
        assert!(claim("D996/n1"));
        let out = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| run_claimed(&path, "D996/n1", || panic!("a gate fell over"))));
        let free = claim("D996/n1");
        unclaim("D996/n1");
        assert!(free, "the node reads as being handed on now, until the app restarts");
        let (fell, off) = out.expect("the panic left the thread");
        assert!(fell.is_some_and(|w| w.contains("a gate fell over")) && off.is_ok());
        assert!(crate::read_registry::<Vec<crate::waiting::Running>>(&path).unwrap().is_empty());
    }

    /// A clock that stepped back must not put a lap's newest row behind an older one: every reader takes the newest by its time.
    #[test]
    fn a_row_is_never_earlier_than_the_newest_row_of_its_lap() {
        let d = scratch("clock");
        let f = d.join("lap.jsonl");
        let row = |lap: &str, at: u64| serde_json::json!({ "lap": lap, "stage": "chain", "chain": "working", "holder": "panes", "at": at });
        for (lap, at) in [("D901", 500), ("D902", 900), ("D901", 100), ("D901", 700)] {
            append_row(&f, &row(lap, at)).unwrap();
        }
        append_row(&f, &serde_json::json!({ "note": "no lap, no time" })).unwrap();
        let at: Vec<Option<u64>> = read(&f).lines().map(|l| serde_json::from_str::<serde_json::Value>(l).unwrap()["at"].as_u64()).collect();
        assert_eq!(at, vec![Some(500), Some(900), Some(500), Some(700), None], "its own lap's newest, and only when it would be earlier");
    }

    /// Registration reads past a byte-order mark, so everything after it must too.
    #[test]
    fn a_graph_file_with_a_byte_order_mark_is_read() {
        assert!(parse_graph(&format!("\u{feff}{FAN}")).is_ok());
    }

    /// A pane's gates can run for minutes after it was told "accepted", and it is free in that time: a new packet can start a turn in it.
    /// When the gates then go green the pane is started fresh, and the turn begun since it handed on must stop that. The rule asks
    /// "did a turn begin after the ring", so the ring's time has to be the hand_on's. `fresh_after_ring` takes the time of the green.
    #[test]
    fn a_green_that_arrives_late_does_not_end_the_work_begun_since_the_hand_on() {
        let (handed_on, green) = (1_797_966_000_000u64, 1_797_966_600_000u64); // ten minutes of gates
        let began = chrono::DateTime::from_timestamp_millis(handed_on as i64 + 120_000).unwrap().to_rfc3339();
        let newer = serde_json::json!({ "type": "user", "timestamp": began, "message": { "content": "[graph:D997 a→b] Your packet: p.md." } }).to_string();
        assert!(crate::cut_at_handback::later_turn_began(&newer, handed_on), "control: timed from the hand_on, the newer work is seen");
        assert!(!crate::cut_at_handback::later_turn_began(&newer, green), "control: timed from the green, it is not");
        let warm = crate::read_src("src/warm.rs").unwrap().replace("\r\n", "\n");
        let at = warm.find("\nfn fresh_after_ring(").expect("fresh_after_ring is gone");
        let body = &warm[at..at + warm[at..].find("\n}\n").unwrap()];
        assert!(!body.contains("let ring_ms = SystemTime::now()"), "the fresh start is timed from the green, so a turn begun while the gates ran is not seen and its session is ended");
    }

    /// An extension is refused while a hand_on of the lap runs its gates (`extension_ledger_problem`). A plain registration must be too:
    /// the running hand_on would go on under the old file, deliver its next packet and write its green under a digest the new one never reads.
    #[test]
    fn a_lap_is_not_registered_again_while_a_hand_on_of_it_runs() {
        let d = crate::test_scratch::root().join(format!("consonance_reregister_{}", std::process::id()));
        std::fs::create_dir_all(d.join("exo_memory/loop")).unwrap();
        let d = crate::test_scratch::Scratch::owning(d);
        let rel = "exo_memory/loop/graph_D997.json";
        let graph = serde_json::json!({ "lap": "D997", "base": { "C:/r": "abcdef1" }, "edges": [],
            "nodes": [{ "id": "n1", "pane": "B", "packet": "exo_memory/loop/p.md", "handback": "exo_memory/handback/h.md", "allow": [], "tests": [] }] });
        std::fs::write(d.join(rel), graph.to_string()).unwrap();
        let open = serde_json::json!({ "lap": "D997", "stage": "chain", "chain": "dispatched", "holder": "panes", "at": 1 }).to_string();
        let register = |at: u64, blob: &str| crate::graph_register::register_at(Some(&d), rel, Some(&open), &d, at, &mut |_: &[&str]| Ok(blob.repeat(40)));
        register(1, "a").expect("control: with no hand_on running it registers");
        assert!(claim("D997/n1"), "control: the hand_on is claimed");
        let (changed, same) = (register(2, "b"), register(3, "a"));
        unclaim("D997/n1");
        assert!(changed.as_ref().is_err_and(|e| e.contains("n1")), "a changed file was registered beside a running hand_on: {changed:?}");
        assert!(same.is_ok(), "the same file again changes nothing for the hand_on, and is how a root's packet is retried: {same:?}");
        assert!(register(4, "b").is_ok(), "once the hand_on is over it registers");
    }

    /// A packet that is queued is put down as delivered. If its pane then exits with nothing reopening it, the queue refuses it, the
    /// ledger still says delivered, and registering again sends nothing. Somebody has to be told, or the lap waits on it for ever.
    #[test]
    fn a_graph_packet_refused_after_it_was_queued_is_told_to_someone() {
        use crate::pane_exit::{refusal_recipient, Recipient};
        let n = |id: &str| Node { id: id.into(), pane: "B".into(), packet: "exo_memory/loop/p.md".into(), handback: "exo_memory/handback/h.md".into(), allow: vec![], tests: vec![] };
        assert_eq!(refusal_recipient("[chair:MAIN] go"), Recipient::Tell("M"), "control: a refused chair order is told to the chair");
        for text in [root_packet_message("D997", &n("a"), None), packet_message("D997", &n("a"), &n("b"), None)] {
            assert_ne!(refusal_recipient(&text), Recipient::Nobody, "nobody hears that this was refused: {text}");
        }
    }
}
