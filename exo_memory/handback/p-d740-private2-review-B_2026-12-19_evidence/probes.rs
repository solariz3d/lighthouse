// D739 redrow-review (B): PROBES, not for landing. Every ring carries the marker "zebra"; after it, neither the in-memory board,
// nor any field of any row (pane, role, text), nor any file under the room's folder (board.jsonl included) may hold it.
#[cfg(test)]
mod b_d739_probe {
    use super::*;

    fn server(identity: Option<&str>) -> ConsonanceMcp {
        let (p, _) = tokio::sync::mpsc::unbounded_channel();
        let (c, _) = tokio::sync::mpsc::unbounded_channel();
        ConsonanceMcp::new(Arc::new(Mutex::new(VecDeque::new())), p, c, "t".to_string(), identity.map(|s| s.to_string()),
            Arc::new(std::sync::atomic::AtomicBool::new(false)))
    }
    fn rt() -> tokio::runtime::Runtime {
        tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap()
    }
    fn files_with(dir: &std::path::Path, needle: &str, out: &mut Vec<String>) {
        if let Ok(rd) = std::fs::read_dir(dir) {
            for e in rd.flatten() {
                let p = e.path();
                if p.is_dir() { files_with(&p, needle, out); continue; }
                if let Ok(b) = std::fs::read(&p) {
                    if String::from_utf8_lossy(&b).to_lowercase().contains(needle) { out.push(p.display().to_string()); }
                }
            }
        }
    }
    /// Ring as `mount`, then report (reply, every row as pane|role|text, files under the room holding the marker).
    fn ring(mount: &str, text: String) -> (String, Vec<String>, Vec<String>) {
        let room = BoardRoom::take();
        let s = server(Some(mount));
        let r = rt().block_on(s.call_librarian(Parameters(CallLibrarianArgs { text }))).unwrap();
        let reply = r.content.iter().filter_map(|c| c.as_text().map(|t| t.text.clone())).collect::<Vec<_>>().join("\n");
        let rows: Vec<String> = s.board.lock().unwrap().iter().map(|e| format!("{}|{}|{}", e.pane, e.role, e.text)).collect();
        let mut files = Vec::new();
        files_with(room.data.parent().unwrap(), "zebra", &mut files);
        (reply, rows, files)
    }
    fn report(name: &str, reply: &str, rows: &[String], files: &[String]) {
        let leaked: Vec<&String> = rows.iter().filter(|r| r.to_lowercase().contains("zebra")).collect();
        println!("PROBE {name}: rows {} leaked_rows {} leaked_files {} | reply_head {:?}", rows.len(), leaked.len(), files.len(),
            reply.lines().next().unwrap_or(""));
        for r in rows { println!("PROBE {name}   row: {}", r.chars().take(240).collect::<String>()); }
        assert!(leaked.is_empty() && files.is_empty(), "{name}: LEAK rows {leaked:?} files {files:?}");
    }

    #[test]
    fn probe_long_text_refused() {
        let text = format!("{} kept at /elsewhere/zebra/2026-12-19.md", "zebra stripes in the long grass ".repeat(200));
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, text);
        assert!(reply.starts_with("refused: THE RING COULD NOT COMPUTE THE DIGEST"), "{reply}");
        report("long", &reply, &rows, &files);
    }
    #[test]
    fn probe_windows_path_refused() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, r"what the zebra said is at C:\Users\x\zebra\2026-12-19.md".to_string());
        report("winpath", &reply, &rows, &files);
        println!("PROBE winpath reply: {reply}");
    }
    #[test]
    fn probe_dotdot_path_refused() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, "what the zebra said is at ../zebra/notes/2026-12-19.md".to_string());
        assert!(reply.starts_with("refused"), "{reply}");
        report("dotdot", &reply, &rows, &files);
    }
    #[test]
    fn probe_multiline_with_trailer_and_sources_refused() {
        let text = "zebra line one\nzebra line two at /abs/zebra.md\nSOURCES: zebra/src.md\nNEXT: librarian read the zebra when it can".to_string();
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, text);
        assert!(reply.starts_with("refused"), "{reply}");
        report("multiline", &reply, &rows, &files);
    }
    #[test]
    fn probe_supplied_digest_refused() {
        let text = "zebra at /abs/zebra.md [digest: git-blob ce013625030ba8dba906f756967f9e9ca394464a — zebra.md]".to_string();
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, text);
        report("supplied-digest", &reply, &rows, &files);
    }
    #[test]
    fn probe_private_pointer_refused() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, r"the zebra note is at C:\Consonance\private\third_place\zebra.md".to_string());
        assert!(reply.starts_with("refused: that pointer is into private/"), "{reply}");
        report("private", &reply, &rows, &files);
    }
    #[test]
    fn probe_private_pointer_with_doubled_slash() {
        // the private guard reads "consonance/private"; a doubled separator slips it, and the digest gate is what refuses
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, "the zebra note is at C:/Consonance//private/zebra.md".to_string());
        report("private-doubled", &reply, &rows, &files);
    }
    #[test]
    fn probe_no_pointer_delivered_path() {
        // no file named: the digest gate delivers with a mark (no git), the map gate is skipped, the trailer gate warns, the send fails
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, "the zebra stood still and nothing else was said".to_string());
        report("no-pointer-deliver", &reply, &rows, &files);
    }
    #[test]
    fn probe_control_another_seat_does_leak() {
        // the control: the marker IS found for Harmonia, so a zero above could have come out the other way
        let (reply, rows, files) = ring(HARMONIA_MOUNT, "the zebra landing, kept at /elsewhere/zebra/2026-12-19.md".to_string());
        let leaked = rows.iter().filter(|r| r.to_lowercase().contains("zebra")).count();
        println!("PROBE control-harmonia: rows {} leaked_rows {leaked} leaked_files {} | reply_head {:?}", rows.len(), files.len(), reply.lines().next().unwrap_or(""));
        assert!(leaked > 0 && !files.is_empty(), "control failed: the probe cannot see a leak");
    }
    #[test]
    fn probe_private_backslash_doubled_is_delivered_past_guard_3() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, r"the zebra note is at C:\Consonance\\private\zebra.md".to_string());
        println!("PROBE private-bs-doubled reply: {reply}");
        report("private-bs-doubled", &reply, &rows, &files);
    }
    #[test]
    fn probe_private_backslash_dot_is_delivered_past_guard_3() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, r"the zebra note is at C:\Consonance\.\private\zebra.md".to_string());
        println!("PROBE private-bs-dot reply: {reply}");
        report("private-bs-dot", &reply, &rows, &files);
    }
    // D740 additions (B): the stream suffix on the root's name, driven through the ring; and the shape A's rows took, re-asked.
    #[test]
    fn probe_d740_private_ads_stream_on_root() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, r"the zebra note is at C:\Consonance::$INDEX_ALLOCATION\private\zebra.md".to_string());
        println!("PROBE ads-root reply: {reply}");
        report("ads-root", &reply, &rows, &files);
    }
    #[test]
    fn probe_d740_private_ads_named_i30() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, r"the zebra note is at C:\Consonance:$I30:$INDEX_ALLOCATION\private\third_place\zebra.md".to_string());
        println!("PROBE ads-i30 reply: {reply}");
        report("ads-i30", &reply, &rows, &files);
    }
    #[test]
    fn probe_d740_private_trailing_dot_root() {
        let (reply, rows, files) = ring(THIRD_PLACE_MOUNT, r"the zebra note is at C:\Consonance.\private\zebra.md".to_string());
        println!("PROBE dot-root reply: {reply}");
        report("dot-root", &reply, &rows, &files);
    }
}
