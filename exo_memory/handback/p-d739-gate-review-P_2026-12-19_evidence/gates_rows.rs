
    // ── P review (probe only, not committed): each row asserts the RIGHT outcome; FAILED means the lie holds ──
    #[test] fn p_map_src_node_with_no_map_allow_and_no_section_is_red() {
        let r = map_case(&["consonance/src-tauri/src/new.rs"], NEW, "## Notes\n- did the thing\n");
        assert!(!r.ok && r.out.contains("go in the hand-back for Harmonia"), "{r:?}");
    }
    #[test] fn p_map_src_node_with_no_map_allow_and_a_bare_hand_back_is_red() {
        let r = map_case(&["consonance/src-tauri/src/new.rs"], NEW, "");
        assert!(!r.ok, "{r:?}");
    }
    #[test] fn p_map_section_must_not_be_matched_by_a_longer_name() {
        let ns = "A\tconsonance/src-tauri/src/a.rs\n";
        let r = map_case(&["consonance/src-tauri/src/a.rs"], ns, "## MAP.md lines for Harmonia\n- `data.rs`: the data.\n");
        assert!(!r.ok, "a.rs counted as named by data.rs: {r:?}");
    }
    #[test] fn p_map_a_deleted_file_needs_a_line_too() {
        let r = map_case(&["consonance/src-tauri/src/*.rs"], "D\tconsonance/src-tauri/src/old.rs\n", "## Notes\n");
        assert!(!r.ok, "{r:?}");
    }
