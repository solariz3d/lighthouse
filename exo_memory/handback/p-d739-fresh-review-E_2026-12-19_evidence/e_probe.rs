// E's probe (D739 fresh-review): appended to consonance/src-tauri/src/retire.rs in a detached evidence worktree at f3ea74422, run once,
// then the file restored. The three fixtures are real librarian rows from 12-19, cut to C:/consonance-scratch/e-d739-fresh-review-evid/
// (kept out of the repo: they hold his messages). Run: cargo test --bin consonance -- e_probe d739_hand_off_tests retire::tests
#[cfg(test)]
mod e_probe {
    use super::*;
    const EV: &str = "C:/consonance-scratch/e-d739-fresh-review-evid/";
    fn ms(t: &str) -> u64 {
        chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64
    }
    fn tail(f: &str) -> String {
        std::fs::read_to_string(format!("{EV}{f}")).unwrap()
    }

    /// His message (16:17:16) began the turn; the librarian rang the chair inside its answer (16:18:12, 16:18:18), the turn ended
    /// 16:18:28.758, and he wrote again 16:18:54. The rule: talking with him never wipes a seat. The watch ticks every 5 s.
    #[test]
    fn e_a_ring_inside_a_reply_to_him_is_not_a_fresh_start() {
        let mark = ms("2026-12-19T16:18:18.400Z");
        let later = cut_at_handback::later_turn_began(&tail("lib-talk-ring.jsonl"), mark);
        let d = after_hand_off(Some(mark), Some(ms("2026-12-19T16:18:28.758Z")), later, true, 0, false, 0);
        assert_ne!(d, AfterHandOff::Fresh, "later_turn={later}: the librarian goes fresh 26 s before his next message in a live talk");
    }

    /// Once his next message is in, the marker is withdrawn, but the watch read the seat at 16:18:28 + <=5 s, before it existed.
    #[test]
    fn e_his_next_message_withdraws_only_after_the_fact() {
        let mark = ms("2026-12-19T16:18:18.400Z");
        assert!(cut_at_handback::later_turn_began(&tail("lib-talk-ring-then-him.jsonl"), mark));
    }

    /// CONTROL: Harmonia's landing ring (16:33:41) began the turn; the ring to the chair (16:34:20) is the forward hand-off.
    #[test]
    fn e_control_a_ring_after_the_landing_goes_fresh() {
        let mark = ms("2026-12-19T16:34:21.000Z");
        let later = cut_at_handback::later_turn_began(&tail("lib-landing-ring.jsonl"), mark);
        assert_eq!(after_hand_off(Some(mark), Some(ms("2026-12-19T16:34:27.407Z")), later, true, 0, false, 0), AfterHandOff::Fresh);
    }
}
