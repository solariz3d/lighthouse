//! What stays on the shelf's index when it is windowed, on a room of the test's own: the live room is read by the rows in
//! `intake.rs`, which can only show today's sizes. And the stamp's branch when git does not answer.
use super::*;

struct Room { root: PathBuf, _g: DirsGuard<'static> }
impl Drop for Room { fn drop(&mut self) { let _ = fs::remove_dir_all(&self.root); } }

/// A room with `long` files of research and record beside a small map/, journal/ and loop/.
fn room(tag: &str, long: usize) -> Room {
    let g = DirsGuard::take();
    let root = std::env::temp_dir().join(format!("consonance_order_{tag}_{}", std::process::id()));
    let _ = fs::remove_dir_all(&root);
    let put = |rel: String, body: String| {
        let p = root.join(rel);
        fs::create_dir_all(p.parent().unwrap()).unwrap();
        fs::write(p, body).unwrap();
    };
    put("BOOT.md".into(), "# boot\n".into());
    *DIRS.lock().unwrap() = Some(Dirs {
        room: root.join("BOOT.md").display().to_string(),
        instances: root.join("instances").display().to_string(),
        data: root.join("data").display().to_string(),
    });
    for i in 0..long {
        let dir = if i % 5 == 0 { "record" } else { "research" };
        put(format!("{dir}/a_long_study_of_one_thing_{i:04}_2026-12-01.md"), format!("# What was found about thing number {i} and why it matters\n"));
    }
    for c in ["A", "B", "C", "M"] { put(format!("map/{c}.md"), format!("# Map {c}\n")); }
    for d in 1..=9 { put(format!("journal/2026-08-0{d}.md"), format!("# Night {d}\n")); }
    for n in ["PROTOCOL", "ESCALATIONS"] { put(format!("loop/{n}.md"), format!("# {n}\n")); }
    for d in 10..30 { put(format!("loop/packet_x_2026-11-{d}.md"), format!("# Packet {d}\n")); }
    Room { root, _g: g }
}
fn listed(shelf: &str, dir: &str) -> usize { shelf.lines().filter(|l| l.starts_with(&format!("- {dir}/"))).count() }

#[test]
fn however_large_the_long_form_grows_the_map_the_journal_and_the_standing_files_are_listed() {
    for long in [0, 143, 1200] {
        let _r = room(&format!("grow{long}"), long);
        let shelf = corpus_shelf_at_with_index(0, LIBRARIAN_INDEX_BUDGET);
        assert_eq!((listed(&shelf, "map"), listed(&shelf, "journal")), (4, 9), "with {long} long files the map or the journal lost lines");
        for n in ["PROTOCOL", "ESCALATIONS"] { assert!(shelf.contains(&format!("- loop/{n}.md")), "with {long} long files {n} is not listed"); }
    }
}

#[test]
fn what_the_long_form_costs_is_dropped_out_loud() {
    let _r = room("said", 1200);
    let shelf = corpus_shelf_at_with_index(0, LIBRARIAN_INDEX_BUDGET);
    assert!(listed(&shelf, "research") + listed(&shelf, "record") < 1200, "the fixture does not fill the window");
    assert!(shelf.contains("dropped by the index window"), "lines were dropped and the shelf does not say so");
}

fn checkout(tag: &str) -> crate::test_scratch::Scratch {
    let root = crate::test_scratch::root().join(format!("stamp-{tag}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&root);
    fs::create_dir_all(&root).unwrap();
    let s = crate::test_scratch::Scratch::owning(root.clone());
    for a in [&["init", "-q", "-b", "main"][..], &["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "one"][..]] {
        git_out(&root, a, STAMP_GIT_BOUND).expect("the fixture checkout");
    }
    s
}
fn stamp_of(b: &BuiltFrom) -> String { shelf_stamp_line("2026-12-23 17:00:00", "T", b, "") }

#[test]
fn a_git_too_slow_to_name_the_branch_reads_not_known_and_never_detached() {
    let root = crate::test_scratch::root().join(format!("stamp-slow-{}", std::process::id()));
    let _s = checkout("slow");
    let slow = |args: &[&str]| if args[0] == "symbolic-ref" { Err("git symbolic-ref did not answer within 5 s".to_string()) } else { git_out(&root, args, STAMP_GIT_BOUND) };
    let line = stamp_of(&built_from_by(&root, false, &slow));
    assert!(!line.contains("detached"), "a slow git was read as a detached HEAD: {line}");
    assert!(line.contains("(branch not known)") && line.contains("did not answer within 5 s"), "the stamp does not say what is not known, and why: {line}");
}

#[test]
fn a_head_that_is_detached_is_still_said_to_be() {
    let root = crate::test_scratch::root().join(format!("stamp-off-{}", std::process::id()));
    let _s = checkout("off");
    git_out(&root, &["checkout", "-q", "--detach"], STAMP_GIT_BOUND).expect("detach");
    let line = stamp_of(&shelf_built_from_at(&root, false));
    assert!(line.contains("(detached)") && line.contains("HEAD is detached"), "{line}");
}
