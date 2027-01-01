//! What the Home view shows: where the baton last went, and what each builder is on. Read only, from what the room already writes:
//! the ledger's hand-over rows, the live graphs, and the first line of each builder's newest packet. Nothing is kept here.
use crate::graph::{Graph, Registration, END_ROW_TO};
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::path::Path;

/// A packet's first line as an objective: `# Packet L1, the gate's hinge: pane A: NOTE` gives `the gate's hinge`.
/// A first line in another shape is given whole, without its `#`, so an odd title is shown and never hidden.
pub fn objective(first_line: &str) -> String {
    let t = first_line.trim_start_matches('\u{feff}').trim().trim_start_matches('#').trim();
    let body = match t.split_once(',') {
        Some((head, rest)) if head.to_ascii_lowercase().starts_with("packet") => rest.trim(),
        _ => t,
    };
    let cut = body.to_ascii_lowercase().rfind(": pane ").filter(|i| body.is_char_boundary(*i));
    cut.map_or(body, |i| &body[..i]).trim().to_string()
}

/// The view from the ledger's rows and the live graphs. `title` reads a packet's first line (None: it could not be read).
pub fn view(rows: &[Value], live: &[(Registration, Graph)], title: &dyn Fn(&str) -> Option<String>) -> Value {
    let mut seats: BTreeMap<String, Value> = BTreeMap::new();
    let (mut to, mut from, mut at) = (Value::Null, Value::Null, 0u64);
    for r in rows {
        let s = |k: &str| r.get(k).and_then(|v| v.as_str());
        if s("stage") != Some("chain") {
            continue;
        }
        let t = r.get("at").and_then(|v| v.as_u64()).unwrap_or(0);
        if s("chain") != Some("graph-edge") {
            if let Some(h) = s("holder") {
                (to, from, at) = (json!(h), Value::Null, t);
            }
            continue;
        }
        if r.get("ok").and_then(|v| v.as_bool()) != Some(true) {
            continue;
        }
        let Some((_, g)) = live.iter().find(|(reg, _)| s("lap") == Some(reg.lap.as_str())) else { continue };
        let pane = |id: &str| g.nodes.iter().find(|n| n.id == id).map(|n| n.pane.clone());
        if let Some(p) = s("from").and_then(pane) {
            // handed back: only the piece it is on can be finished by it
            if let Some(v) = seats.get_mut(&p).filter(|v| v["node"].as_str() == s("from")) {
                v["done"] = json!(true);
            }
            from = json!(p);
        } else {
            from = json!(END_ROW_TO);
        }
        match s("to") {
            Some(END_ROW_TO) => (to, at) = (json!(END_ROW_TO), t),
            Some(id) => {
                // a join's in-edges each name the node before it is delivered; the delivery is the row from the reserved id
                let delivered = s("from") == Some(END_ROW_TO) || g.edges.iter().filter(|e| e.to == id).count() == 1;
                if let (true, Some(n)) = (delivered, g.nodes.iter().find(|n| n.id == id)) {
                    let objective = title(&n.packet).map(|l| objective(&l)).unwrap_or_else(|| n.id.clone());
                    seats.insert(n.pane.clone(), json!({ "node": n.id, "objective": objective, "at": t, "done": false }));
                    (to, at) = (json!(n.pane), t);
                }
            }
            None => {} // a graph made longer moves no baton
        }
    }
    json!({ "lap": live.first().map(|(r, _)| r.lap.clone()), "seats": seats, "baton": { "to": to, "from": from, "at": at } })
}

/// The rows of the last megabyte of the ledger: every open piece is well inside it, and the file only grows.
fn recent_rows(path: &Path) -> Result<Vec<Value>, String> {
    use std::io::{Read, Seek, SeekFrom};
    let mut f = std::fs::File::open(path).map_err(|e| format!("the ledger could not be opened ({e})"))?;
    let len = f.metadata().map_err(|e| e.to_string())?.len();
    f.seek(SeekFrom::Start(len.saturating_sub(1 << 20))).map_err(|e| e.to_string())?;
    let mut b = Vec::new();
    f.read_to_end(&mut b).map_err(|e| format!("the ledger could not be read ({e})"))?;
    Ok(String::from_utf8_lossy(&b).lines().filter_map(|l| serde_json::from_str(l).ok()).collect())
}

#[tauri::command]
pub async fn home_state() -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let root = crate::repo_root().ok_or("no repository root")?;
        let rows = recent_rows(&crate::data_dir().join("lap.jsonl"))?;
        let (live, _) = crate::graph::live_graphs();
        let title = |p: &str| {
            let at = if Path::new(p).is_absolute() { p.into() } else { root.join(p) };
            std::fs::read_to_string(at).ok().and_then(|t| t.lines().next().map(str::to_string))
        };
        Ok(view(&rows, &live, &title))
    })
    .await
    .map_err(|e| format!("the home view could not be read ({e})"))?
}

#[cfg(test)]
mod tests {
    use super::*;

    fn live() -> Vec<(Registration, Graph)> {
        let node = |id: &str, pane: &str| json!({ "id": id, "pane": pane, "packet": format!("{id}.md"), "handback": "h.md" });
        let g = json!({ "lap": "L1", "nodes": [node("one", "A"), node("two", "B"), node("three", "C")],
            "edges": [{ "from": "one", "to": "three" }, { "from": "two", "to": "three" }] });
        vec![(Registration { lap: "L1".into(), path: "g.json".into(), digest: "d".into() }, crate::graph::parse_graph(&g.to_string()).unwrap())]
    }
    fn edge(from: &str, to: Option<&str>, at: u64) -> Value {
        crate::graph::edge_row("L1", from, to, &[], true, at, "d")
    }
    fn title(p: &str) -> Option<String> {
        Some(format!("# Packet L1, the piece {p}: pane A: NOTE"))
    }

    #[test]
    fn an_objective_is_the_packets_first_line_without_its_label_and_pane() {
        assert_eq!(objective("# Packet L1, the seat read, rule by rule: pane B: NOTE"), "the seat read, rule by rule");
        assert_eq!(objective("# Something else"), "Something else");
        assert_eq!(objective(""), "");
    }

    #[test]
    fn a_builder_shows_its_newest_piece_and_shows_it_done_once_handed_back() {
        let v = view(&[edge("harmonia", Some("one"), 1), edge("harmonia", Some("two"), 2), edge("one", Some("three"), 3)], &live(), &title);
        assert_eq!(v["seats"]["A"]["objective"], "the piece one.md");
        assert_eq!(v["seats"]["A"]["done"], true);
        assert_eq!(v["seats"]["B"]["done"], false);
        assert!(v["seats"].get("C").is_none(), "a join still waiting for its other half is not on its builder yet: {v}");
        assert_eq!(v["baton"]["to"], "B");
    }

    #[test]
    fn the_baton_follows_the_newest_hand_over_and_a_longer_graph_moves_nothing() {
        let chair = json!({ "stage": "chain", "chain": "working", "holder": "chair", "lap": "L1", "at": 1 });
        let v = view(&[chair.clone(), edge("harmonia", Some("one"), 2), edge("one", Some("harmonia"), 3), edge("harmonia", None, 4)], &live(), &title);
        assert_eq!((v["baton"]["to"].as_str(), v["baton"]["at"].as_u64()), (Some("harmonia"), Some(3)));
        assert_eq!(view(&[chair], &live(), &title)["baton"]["to"], "chair");
        assert_eq!(view(&[], &[], &title)["baton"]["to"], Value::Null);
    }
}
