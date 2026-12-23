//! Tests of five places where the app said too little (D774): a registration with a pane closed, a fresh start called off, Harmonia's
//! refused ring, a reader that crashed, a git that did not answer.
use super::*;
use crate::graph_register::{roots_asleep, with_the_asleep};
use crate::mcp::{refusal_for, LoopMarks, HARMONIA_MOUNT};
use crate::test_scratch::Scratch;

fn scratch(name: &str) -> Scratch {
    let dir = crate::test_scratch::root().join(format!("second-read-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    Scratch::owning(dir)
}

/// The app's source of one top-level function.
fn body(header: &str) -> String {
    let s = read_app_src().expect("own source").replace("\r\n", "\n");
    let f = s.split(&format!("\n{header}")).nth(1).unwrap_or_else(|| panic!("{header} moved"));
    f.split("\n}\n").next().unwrap().to_string()
}

// ── a graph registered while a root's pane is closed ──

const DIGEST: &str = "d1";

/// Two roots, a (pane A) and b (pane B), and c (pane C) after a.
fn graph() -> graph::Graph {
    let node = |id: &str, pane: &str| {
        serde_json::json!({ "id": id, "pane": pane, "packet": format!("exo_memory/loop/{id}.md"),
            "handback": format!("exo_memory/handback/{id}.md"), "allow": [], "tests": [] })
    };
    let g = serde_json::json!({ "lap": "D901", "base": { "room": "abcdef1" }, "nodes": [node("a", "A"), node("b", "B"), node("c", "C")],
        "edges": [{ "from": "a", "to": "c", "gates": ["digest"] }] });
    graph::parse_graph(&g.to_string()).expect("the fixture is a graph")
}

fn reply() -> String {
    "root delivery D901: 2 root(s), a (pane A), b (pane B)".to_string()
}

#[test]
fn a_root_whose_pane_is_closed_is_named() {
    assert_eq!(roots_asleep(&graph(), "", DIGEST, &|l| l == "A"), ["b (pane B)"]);
}

#[test]
fn a_later_node_whose_pane_is_closed_is_not_named_at_registration() {
    assert!(roots_asleep(&graph(), "", DIGEST, &|l| l != "C").is_empty());
}

#[test]
fn a_root_that_had_its_packet_is_not_named_when_its_pane_closes_later() {
    let ledger = format!("{}\n", graph::root_marker_row("D901", "b", 1, DIGEST));
    assert!(roots_asleep(&graph(), &ledger, DIGEST, &|l| l == "A").is_empty());
    assert_eq!(roots_asleep(&graph(), &ledger, "d2", &|l| l == "A"), ["b (pane B)"], "another registration's delivery is not this one's");
}

#[test]
fn the_reply_names_the_closed_pane_and_what_to_do() {
    let said = with_the_asleep(reply(), &["b (pane B)".to_string()]);
    assert!(said.starts_with(&reply()), "the reply lost what it said before: {said}");
    assert!(said.contains("b (pane B)") && said.contains("register the same graph again"), "{said}");
}

#[test]
fn a_reply_with_every_pane_awake_is_unchanged() {
    assert_eq!(with_the_asleep(reply(), &[]), reply());
}

/// Marked, the chair would start fresh with the packet still to send.
#[test]
fn a_registration_with_a_closed_pane_does_not_mark_the_chair_as_done() {
    assert!(dispatched(&reply(), "D901"), "control");
    assert!(!dispatched(&with_the_asleep(reply(), &["b (pane B)".to_string()]), "D901"));
}

/// Wiring, read from the source: the arm runs on the app's own window handle.
#[test]
fn the_registrations_reply_passes_through_the_naming() {
    let s = read_app_src().expect("own source").replace("\r\n", "\n");
    let arm = s.split("mcp::ChairCmd::RootDeliver { lap, reply } => {").nth(1).expect("the arm").split("mcp::ChairCmd::").next().unwrap();
    assert!(arm.contains("graph_register::naming_the_asleep(&chair_handle, &lap, graph::deliver_roots_exec(&chair_handle, &lap))"), "{arm}");
}

// ── a fresh start that is called off ──

const CALLED_OFF: &str = "left running as it was";

/// Every refusal before the session is ended says the pane was left running, and none after it does: the marker is taken back by it.
#[test]
fn only_a_start_called_off_before_the_session_ends_says_it_was_left_running() {
    let b = body("fn builder_respawn_fresh(");
    let (before, after) = b.split_once("end_session(app, pane);").expect("the line that ends the session");
    let refusals = before.matches("Err(").count() + before.matches(".map_err(").count();
    assert!(refusals >= 3, "control: {refusals}");
    assert_eq!(before.matches(CALLED_OFF).count(), refusals, "a refusal before the end does not say so:\n{before}");
    assert!(!after.contains(CALLED_OFF), "the session was ended, and the text says it runs on:\n{after}");
}

#[test]
fn a_fresh_start_that_is_called_off_takes_its_marker_away() {
    let b = body("fn fresh_after_ring(");
    let arm = b.split("match builder_respawn_fresh(").nth(1).expect("the start").split("Err(e) => {").nth(1).expect("its error arm");
    let arm = arm.split("return;").next().unwrap();
    assert!(arm.contains(&format!("if e.starts_with(\"{CALLED_OFF}\") {{ fresh_start::unmark(&data_dir(), &pane) }}")), "{arm}");
}

// ── Harmonia, refused as out of turn ──

#[test]
fn harmonia_refused_out_of_turn_is_given_the_command_and_not_told_to_wait() {
    let said = refusal_for(HARMONIA_MOUNT, Some(100), false, &LoopMarks::default(), "D901");
    assert!(said.starts_with("refused: OUT OF TURN"), "{said}");
    assert!(said.contains("node consonance/tools/lap-row.js --stage D901 working --holder panes --by panes"), "{said}");
    assert!(!said.contains("comes back to you"), "{said}");
}

#[test]
fn a_pane_refused_out_of_turn_reads_what_it_read_before() {
    let said = refusal_for("committee", Some(100), false, &LoopMarks::default(), "D901");
    assert!(said.contains("The loop comes back to you"), "{said}");
}

/// The app gives that lap back by itself within seconds.
#[test]
fn harmonia_refused_while_the_app_holds_the_lap_is_told_to_wait() {
    let said = refusal_for(HARMONIA_MOUNT, Some(100), true, &LoopMarks::default(), "D901");
    assert!(said.contains("The loop comes back to you") && !said.contains("lap-row.js"), "{said}");
}

#[test]
fn harmonia_in_the_return_leg_trap_is_told_of_the_trap() {
    let mut rung = LoopMarks::default();
    rung.rung_at = 101;
    let said = refusal_for(HARMONIA_MOUNT, Some(100), false, &rung, "D901");
    assert_eq!(said, refusal_for("committee", Some(100), false, &rung, "D901"));
    assert!(said.contains("RETURN-LEG TRAP"), "{said}");
}

// ── a reader that crashed ──

/// A checkout whose reader is `js`, asked one question.
fn read_with(name: &str, js: &str) -> String {
    let root = scratch(name);
    let tools = root.join("consonance").join("tools");
    fs::create_dir_all(&tools).unwrap();
    fs::write(tools.join("haiku-reader.js"), js).unwrap();
    mcp::haiku_read_run(&root, "a.md", "what?")
}

#[test]
fn a_reader_that_crashes_with_nothing_printed_is_said_with_its_exit_code() {
    let said = read_with("crash", "process.exit(7)");
    assert!(said.contains("exit code 7") && said.contains("nothing about the file"), "{said}");
}

#[test]
fn what_the_reader_printed_comes_back_unchanged_whatever_its_exit_code() {
    assert_eq!(read_with("answer", "process.stdout.write('3: a line\\n')"), "3: a line\n");
    assert_eq!(read_with("refusal", "process.stdout.write('refused: no key\\n'); process.exitCode = 1"), "refused: no key\n");
}

// ── a git that did not answer ──

fn stamp(from: &BuiltFrom) -> String {
    shelf_stamp_line("t", "D", from, "p")
}

#[test]
fn a_folder_that_is_no_repository_is_not_a_checkout() {
    let d = scratch("no-repo");
    assert_eq!(stamp(&shelf_built_from_at(&d, false)), "Built t on D: not a checkout. p\n\n");
}

/// A repository with no commit: git fails, and not because there is no repository.
#[test]
fn a_git_failure_in_a_repository_is_not_checked_with_gits_words() {
    let d = scratch("no-head");
    assert!(Command::new("git").arg("-C").arg(&*d).args(["init", "-q"]).status().unwrap().success());
    let said = stamp(&shelf_built_from_at(&d, false));
    assert!(said.starts_with("Built t on D: HEAD and origin not checked: git rev-parse exited 128: "), "{said}");
    assert!(!said.contains("not a checkout"), "{said}");
}

#[test]
fn a_git_that_is_too_slow_is_not_checked_and_the_stamp_stays_one_line() {
    let said = stamp(&BuiltFrom::NotChecked("git rev-parse did not answer within 5 s".into()));
    assert_eq!(said, "Built t on D: HEAD and origin not checked: git rev-parse did not answer within 5 s. p\n\n");
}
