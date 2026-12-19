
    // ── P review (probe only, not committed) ──
    const P_G: &str = concat!("exo_memory/loop/graph_D7", "39.json");

    #[test]
    fn p_lie_a_non_root_packet_that_is_a_directory_is_refused() {
        let x = Ext::new("D981");
        let g = crate::graph_register::parse(&V1.replace("LAP", "D981")).unwrap();
        std::fs::remove_file(x.repo.join("exo_memory/loop/p3.md")).unwrap();
        std::fs::create_dir_all(x.repo.join("exo_memory/loop/p3.md")).unwrap();
        let why = root_packet_problem(&x.repo, &g).or_else(|| packet_writes_problem(&x.repo, &g, None));
        assert!(why.is_some(), "non-root n3's packet is a directory and the graph registers");
    }

    fn p_live() -> PathBuf {
        PathBuf::from(std::env::var("P_LIVE_ROOT").expect("P_LIVE_ROOT names the room checkout"))
    }

    #[test]
    fn p_d739_live_graph_and_packet_pass_both_registration_checks() {
        let root = p_live();
        let g = crate::graph_register::parse(&std::fs::read_to_string(root.join(P_G)).unwrap()).unwrap();
        assert_eq!(g.nodes.len(), 7);
        assert_eq!(root_packet_problem(&root, &g), None);
        assert_eq!(packet_writes_problem(&root, &g, None), None);
    }

    #[test]
    fn p_d739_through_root_packets_here_in_this_checkout() {
        // the probe copied the lap's graph and packet into this checkout (untracked), so the register path reads them from disk
        let here = PathBuf::from(env!("CARGO_MANIFEST_DIR")).parent().unwrap().parent().unwrap().to_path_buf();
        assert!(here.join(P_G).is_file(), "copy missing: the row would pass vacuously");
        assert_eq!(root_packets_here(P_G), Ok(()));
        // varied: the same path refuses when the packet asks a write outside the gate node's allow
        let pk = here.join("exo_memory/loop/packet_d739_pass5_2026-12-19.md");
        let orig = std::fs::read_to_string(&pk).unwrap();
        let bad = orig.replace("Hand-back: `exo_memory/handback/p-d739-gate-O_2026-12-19.md`.", "Hand-back: `exo_memory/handback/p-d739-gate-O_2026-12-19.md`. Then write `exo_memory/pinned/O.md`.");
        assert_ne!(bad, orig, "the replace found its anchor");
        std::fs::write(&pk, bad).unwrap();
        let r = root_packets_here(P_G);
        std::fs::write(&pk, &orig).unwrap();
        let why = r.expect_err("a write outside gate's allow registered");
        assert!(why.contains("node gate") && why.contains("exo_memory/pinned/O.md"), "{why}");
    }

    #[test]
    fn p_scan_every_live_graph() {
        let root = p_live();
        let mut lines = Vec::new();
        for e in std::fs::read_dir(root.join("exo_memory/loop")).unwrap() {
            let name = e.unwrap().file_name().to_string_lossy().to_string();
            if !(name.starts_with("graph_") && name.ends_with(".json")) { continue; }
            let text = std::fs::read_to_string(root.join("exo_memory/loop").join(&name)).unwrap();
            let out = match crate::graph_register::parse(&text) {
                Err(e) => format!("PARSE {}", e.chars().take(80).collect::<String>()),
                Ok(g) => match root_packet_problem(&root, &g).or_else(|| packet_writes_problem(&root, &g, None)) {
                    None => "REGISTERS".to_string(),
                    Some(w) => format!("REFUSED {}", w.chars().take(400).collect::<String>()),
                },
            };
            lines.push(format!("{name}\t{out}"));
        }
        std::fs::write(std::env::var("P_SCAN_OUT").expect("P_SCAN_OUT"), lines.join("\n")).unwrap();
    }
