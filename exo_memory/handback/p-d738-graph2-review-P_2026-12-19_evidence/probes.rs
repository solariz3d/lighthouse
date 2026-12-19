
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
            .output()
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
}
