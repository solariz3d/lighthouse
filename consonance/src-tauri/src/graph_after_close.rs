// A HAND_ON THE APP'S CLOSE CUT OFF (a child of graph.rs, which declares it and calls it). Each send is noted on the running list before
// it begins (`noting`), and the next launch reads that note beside the lap's ledger and says what went, what did not and what may have
// (`after_a_close`). The tests of what goes wrong in the middle of a lap are here too.
use super::*;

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
pub(super) fn after_a_close(r: &crate::waiting::Running, facts: &Result<(Registration, Graph, String), String>, named: &mut HashSet<String>) -> CutOff {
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
pub(super) fn noting(path: &Path, key: &str, to: &str, say: &dyn Fn(String), send: impl FnOnce() -> Result<String, String>) -> Result<String, String> {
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

/// What must still hold when a piece of a lap goes wrong: a packet that is not delivered, a red put right, a clock that steps back, a
/// gate that panics, a graph registered twice.
#[cfg(test)]
mod gone_wrong_tests {
    use super::*;

    /// n1 hands on to n2 and n3; n2 hands on to the sink n4; n3 is a sink.
    const FAN: &str = r#"{"lap":"D901","base":{"/r":"abcdef1"},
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
    const JOINED: &str = r#"{"lap":"D901","base":{"/r":"abcdef1"},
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
        let graph = serde_json::json!({ "lap": "D997", "base": { "/r": "abcdef1" }, "edges": [],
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
