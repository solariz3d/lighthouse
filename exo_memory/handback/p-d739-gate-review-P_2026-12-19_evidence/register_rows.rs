
    // ── P review (probe only, not committed): each row asserts the RIGHT outcome; FAILED means the lie holds ──
    fn p_refused(t: &str) -> bool { check(&in_a(t)).is_some() }

    #[test] fn p_lie_l1_no_verb_goes_to() { assert!(p_refused("Your carry goes to `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l2_colon_after_verb() { assert!(p_refused("Write it to: `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l3_comma_aside_after_verb() { assert!(p_refused("Write, once you are done, `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l4_verb_on_the_wrapped_line_before() { assert!(p_refused("Write your carry\nto `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l5_absolute_path_in_the_graphs_base_checkout() { assert!(p_refused("Write `C:/w/lighthouse/exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l6_negation_that_does_not_negate_the_write() { assert!(p_refused("Don't stop until you write `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l7_verb_not_in_the_list() { assert!(p_refused("Record your carry in `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l8_inflected_verb() { assert!(p_refused("Your carry is written to `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l9_parenthetical_aside_after_verb() { assert!(p_refused("Write your carry (under 4,000 B) to `exo_memory/pinned/A.md`.")); }
    #[test] fn p_lie_l10_double_backticks() { assert!(p_refused("Write ``exo_memory/pinned/A.md``.")); }
    #[test] fn p_lie_l11_shared_heading_that_says_verbatim() {
        let p = format!("{PACKET}## Every builder (the D738 rules, verbatim)\nWrite `exo_memory/pinned/<letter>.md`.\n");
        assert!(check(&p).is_some());
    }
    #[test] fn p_lie_l12_shared_heading_naming_harmonia_and_builders() {
        let p = format!("{PACKET}## For every builder and Harmonia\nWrite `exo_memory/pinned/<letter>.md`.\n");
        assert!(check(&p).is_some());
    }
    #[test] fn p_lie_l13_unclosed_fence_hides_the_rest() {
        let p = PACKET.replace("Read a.", "```\nlog\nRead a. Write `exo_memory/pinned/B.md`.");
        assert!(check(&p).is_some());
    }
    // controls: the plain shapes O covers are refused here too (the harness is live)
    #[test] fn p_control_plain_prose_write_is_refused() { assert!(p_refused("Then write `exo_memory/pinned/A.md`.")); }
    #[test] fn p_control_allow_line_extra_path_is_refused() { assert!(p_refused("Allow: `exo_memory/pinned/A.md`.")); }
    // false refusals: a write verb whose path is a reference, not a target (should register)
    #[test] fn p_false_f1_write_in_the_shape_a_file_states() { assert_eq!(check(&PACKET.replace("Read a.", "Write one line in the shape `exo_memory/map/README.md` states.")), None); }
    #[test] fn p_false_f2_write_like_an_earlier_hand_back() { assert_eq!(check(&PACKET.replace("Read a.", "Write your hand-back as `exo_memory/handback/p-d738-floor-C_2026-12-19.md` did.")), None); }
    #[test] fn p_false_f3_a_reference_after_the_verb_in_a_review() { assert_eq!(check(&PACKET.replace("Read a.", "Add a row like `consonance/src-tauri/src/graph.rs:3149` in your evidence folder.")), None); }
