
// E's probe (D740 fresh2-review): appended to consonance/src-tauri/src/retire.rs in the detached evidence worktree at 4fdb238ee,
// run once, then the file restored. Real fixtures: C:/consonance-scratch/e-d739-fresh-review-evid/ (librarian rows, 12-19).
#[cfg(test)]
mod e740_probe {
    use super::*;
    use crate::cut_at_handback::head_line;
    use AfterHandOff::{Fresh, Withdraw};
    const EV: &str = "C:/consonance-scratch/e-d739-fresh-review-evid/";
    fn ms(t: &str) -> u64 {
        chrono::DateTime::parse_from_rfc3339(t).unwrap().timestamp_millis() as u64
    }
    fn tail(f: &str) -> String {
        std::fs::read_to_string(format!("{EV}{f}")).unwrap()
    }
    /// Every labelled prompt row in a real tail, as the record would hold it: write = row + `lag` ms (the record is taken after
    /// `deliver` returns, i.e. after the submit check's reading that decided).
    fn record_of(t: &str, lag: i64) -> Vec<(u64, String)> {
        let mut out = vec![];
        for l in t.lines() {
            let Ok(v) = serde_json::from_str::<serde_json::Value>(l) else { continue };
            if v.get("type").and_then(|x| x.as_str()) != Some("user") || v.get("isMeta").and_then(|x| x.as_bool()) == Some(true) {
                continue;
            }
            let Some(s) = v.pointer("/message/content").and_then(|c| c.as_str()) else { continue };
            if !crate::cut_at_handback::opens_with_delivery_label(s) {
                continue;
            }
            let at = ms(v.get("timestamp").unwrap().as_str().unwrap()) as i64;
            out.push(((at + lag) as u64, head_line(s)));
        }
        out
    }
    fn user(t: &str, text: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "origin": {"kind": "human"}, "promptSource": "typed", "message": {"role": "user", "content": text}}).to_string()
    }
    fn pasted(t: &str, text: &str) -> String {
        user(t, &format!("<pasted_content id=\"f5af\">\n{text}\n</pasted_content id=\"f5af\">"))
    }
    fn meta(t: &str, text: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "isMeta": true, "timestamp": t, "message": {"role": "user", "content": [{"type": "text", "text": text}]}}).to_string()
    }
    fn interrupted(t: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "message": {"role": "user", "content": [{"type": "text", "text": "[Request interrupted by user]"}]}}).to_string()
    }
    fn enqueue(t: &str, text: &str) -> String {
        serde_json::json!({"type": "queue-operation", "operation": "enqueue", "timestamp": t, "sessionId": "x", "content": text}).to_string()
    }
    fn remove(t: &str, text: &str) -> String {
        serde_json::json!({"type": "queue-operation", "operation": "remove", "timestamp": t, "sessionId": "x", "content": text}).to_string()
    }
    fn queued(t: &str, text: &str) -> String {
        serde_json::json!({"type": "attachment", "isSidechain": false, "timestamp": t, "attachment": {"type": "queued_command", "prompt": text, "source_uuid": "u", "delivery_id": "d", "commandMode": "prompt", "origin": {"kind": "human"}, "timestamp": t, "humanTurn": true}}).to_string()
    }
    fn tool(t: &str, name: &str) -> String {
        serde_json::json!({"type": "assistant", "isSidechain": false, "timestamp": t, "message": {"role": "assistant", "content": [{"type": "tool_use", "id": "x", "name": name, "input": {}}]}}).to_string()
    }
    fn result(t: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "message": {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "x", "content": "ok"}]}}).to_string()
    }
    fn reply(t: &str) -> String {
        serde_json::json!({"type": "assistant", "isSidechain": false, "timestamp": t, "message": {"role": "assistant", "content": [{"type": "text", "text": "the reply"}]}}).to_string()
    }
    fn decide(rows: &[String], marked: &str, ended: &str, d: &[(u64, String)]) -> AfterHandOff {
        after_hand_off_in(&rows.join("\n"), ms(marked), Some(ms(ended)), true, 0, false, d)
    }
    const RING: &str = "[pane:A] question: which base?\n[sent 2026-12-19T16:00:00Z · Dec 19, 10:00 AM local]";
    const LIB: &str = "[librarian:LIB] the scan is in: exo_memory/loop/scan.md\n[sent 2026-12-19T17:10:00Z · Dec 19, 11:10 AM local]";

    // ---- 1. D739's probes, re-run on the real rows through C's whole decision
    #[test]
    fn e740_real_talk_ring_withdraws_even_with_every_delivery_recorded() {
        let t = tail("lib-talk-ring.jsonl");
        let d = record_of(&t, 200);
        assert_eq!(after_hand_off_in(&t, ms("2026-12-19T16:18:18.400Z"), Some(ms("2026-12-19T16:18:28.758Z")), true, 0, false, &d), Withdraw, "record {}", d.len());
    }
    #[test]
    fn e740_real_talk_then_his_next_message_withdraws() {
        let t = tail("lib-talk-ring-then-him.jsonl");
        let d = record_of(&t, 200);
        assert_eq!(after_hand_off_in(&t, ms("2026-12-19T16:18:18.400Z"), Some(ms("2026-12-19T16:18:28.758Z")), true, 0, false, &d), Withdraw);
    }
    #[test]
    fn e740_real_landing_control_goes_fresh() {
        let t = tail("lib-landing-ring.jsonl");
        let d = record_of(&t, 200);
        assert!(!d.is_empty(), "the landing row is in the slice");
        assert_eq!(after_hand_off_in(&t, ms("2026-12-19T16:34:21.000Z"), Some(ms("2026-12-19T16:34:27.407Z")), true, 0, false, &d), Fresh);
    }
    /// The record is stamped after `deliver` returns; its submit check reads at +200, +500, +1100, +2300 ms after the Enter.
    /// A delivery decided on the last reading (or Unknown) is stamped >2 s after its row.
    #[test]
    fn e740_real_landing_recorded_after_a_slow_submit_check_still_matches() {
        let t = tail("lib-landing-ring.jsonl");
        let d = record_of(&t, 2_300);
        assert_eq!(after_hand_off_in(&t, ms("2026-12-19T16:34:21.000Z"), Some(ms("2026-12-19T16:34:27.407Z")), true, 0, false, &d), Fresh);
    }

    // ---- 2. make it lie
    /// His slash command (a skill) begins the turn; a delivery's turn ended minutes before without a ring.
    #[test]
    fn e740_his_slash_command_begins_the_turn_keeps_the_thread() {
        let rows = [
            pasted("2026-12-19T16:00:00.400Z", RING),
            reply("2026-12-19T16:00:20.000Z"),
            user("2026-12-19T16:05:00.000Z", "<command-message>morning is running…</command-message>\n<command-name>/morning</command-name>"),
            meta("2026-12-19T16:05:00.010Z", "the skill's body"),
            tool("2026-12-19T16:06:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:06:01.000Z"),
            reply("2026-12-19T16:06:05.000Z"),
        ];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:06:00.500Z", "2026-12-19T16:06:05.500Z", &d), Withdraw);
    }
    /// The same with a local command's shape (`/model` written as the third place's transcript writes it).
    #[test]
    fn e740_his_local_command_shape_begins_the_turn_keeps_the_thread() {
        let rows = [
            pasted("2026-12-19T16:00:00.400Z", RING),
            reply("2026-12-19T16:00:20.000Z"),
            user("2026-12-19T16:05:00.000Z", "<command-name>/review</command-name>\n            <command-message>review</command-message>\n            <command-args></command-args>"),
            tool("2026-12-19T16:06:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:06:01.000Z"),
            reply("2026-12-19T16:06:05.000Z"),
        ];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:06:00.500Z", "2026-12-19T16:06:05.500Z", &d), Withdraw);
    }
    /// A delivery header he types by hand, no matching write: talk.
    #[test]
    fn e740_a_header_he_types_by_hand_is_talk() {
        let rows = [user("2026-12-19T16:05:00.000Z", "[pane:A] my own words, in the label shape"), tool("2026-12-19T16:06:00.000Z", "mcp__consonance__call_chair"), result("2026-12-19T16:06:01.000Z"), reply("2026-12-19T16:06:05.000Z")];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:06:00.500Z", "2026-12-19T16:06:05.500Z", &d), Withdraw, "a label with words the app never wrote");
    }
    /// …but the exact first line of a delivery written 5 min before, retyped: C's named gap.
    #[test]
    fn e740_a_delivery_first_line_he_retypes_within_the_window_is_talk() {
        let rows = [user("2026-12-19T16:05:00.000Z", "[pane:A] question: which base?\nmy own words below it"), tool("2026-12-19T16:06:00.000Z", "mcp__consonance__call_chair"), result("2026-12-19T16:06:01.000Z"), reply("2026-12-19T16:06:05.000Z")];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:06:00.500Z", "2026-12-19T16:06:05.500Z", &d), Withdraw);
    }
    /// His Enter while a delivery's turn works, before the ring, seen only as the enqueue row (the attachment comes after the ring).
    #[test]
    fn e740_his_enqueue_before_the_ring_keeps_the_thread() {
        let rows = [
            pasted("2026-12-19T16:00:00.400Z", RING),
            enqueue("2026-12-19T16:00:30.000Z", "wait, one thing"),
            tool("2026-12-19T16:00:40.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:00:41.000Z"),
            queued("2026-12-19T16:00:41.200Z", "wait, one thing"),
            reply("2026-12-19T16:00:50.000Z"),
        ];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:00:40.500Z", "2026-12-19T16:00:50.500Z", &d), Withdraw);
    }
    /// His message between a delivery's turn and the ring's turn: the delivery's turn ended, he spoke, the seat answered with the ring.
    #[test]
    fn e740_his_message_between_the_delivery_and_the_ring_keeps_the_thread() {
        let rows = [
            pasted("2026-12-19T16:00:00.400Z", RING),
            reply("2026-12-19T16:00:20.000Z"),
            user("2026-12-19T16:01:00.000Z", "ok send it"),
            tool("2026-12-19T16:01:10.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:01:11.000Z"),
            reply("2026-12-19T16:01:15.000Z"),
        ];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:01:10.500Z", "2026-12-19T16:01:15.500Z", &d), Withdraw);
    }
    /// He presses Esc on a delivery's turn and types: his words begin the next turn, whose ring is talk.
    #[test]
    fn e740_his_interrupt_then_words_keep_the_thread() {
        let rows = [
            pasted("2026-12-19T16:00:00.400Z", RING),
            interrupted("2026-12-19T16:00:10.000Z"),
            user("2026-12-19T16:00:20.000Z", "not that, this"),
            tool("2026-12-19T16:00:40.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:00:41.000Z"),
            reply("2026-12-19T16:00:50.000Z"),
        ];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:00:40.500Z", "2026-12-19T16:00:50.500Z", &d), Withdraw);
    }
    /// He presses Esc on the delivery's turn after its ring and says nothing: the interrupt row is after the hand-off.
    #[test]
    fn e740_his_interrupt_after_the_ring_keeps_the_thread() {
        let rows = [pasted("2026-12-19T16:00:00.400Z", RING), tool("2026-12-19T16:00:40.000Z", "mcp__consonance__call_chair"), result("2026-12-19T16:00:41.000Z"), interrupted("2026-12-19T16:00:45.000Z")];
        let d = [(ms("2026-12-19T16:00:00.600Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:00:40.500Z", "2026-12-19T16:00:45.500Z", &d), Withdraw);
    }
    /// The chair: a librarian's ring began a turn that asked him; his "go" (pasted) began the dispatching turn.
    #[test]
    fn e740_the_chairs_dispatch_on_his_go_after_a_ring_keeps_its_thread() {
        let rows = [
            pasted("2026-12-19T17:10:00.400Z", LIB),
            reply("2026-12-19T17:10:30.000Z"),
            pasted("2026-12-19T17:12:00.000Z", "go"),
            tool("2026-12-19T17:12:30.000Z", "mcp__consonance__register_graph"),
            result("2026-12-19T17:12:31.500Z"),
            reply("2026-12-19T17:12:40.000Z"),
        ];
        let d = [(ms("2026-12-19T17:10:00.600Z"), head_line(LIB))];
        assert_eq!(decide(&rows, "2026-12-19T17:12:31.100Z", "2026-12-19T17:12:40.500Z", &d), Withdraw);
    }
    /// The chair: the ring began the turn and the dispatch is in it, his "go" typed mid-turn after the dispatch.
    #[test]
    fn e740_the_chairs_dispatch_with_his_word_typed_after_it_keeps_its_thread() {
        let rows = [
            pasted("2026-12-19T17:10:00.400Z", LIB),
            tool("2026-12-19T17:10:30.000Z", "mcp__consonance__register_graph"),
            result("2026-12-19T17:10:31.500Z"),
            enqueue("2026-12-19T17:10:33.000Z", "go"),
            queued("2026-12-19T17:10:35.000Z", "go"),
            reply("2026-12-19T17:10:40.000Z"),
        ];
        let d = [(ms("2026-12-19T17:10:00.600Z"), head_line(LIB))];
        assert_eq!(decide(&rows, "2026-12-19T17:10:31.100Z", "2026-12-19T17:10:40.500Z", &d), Withdraw);
    }
    /// A delivery queued mid-turn by Claude Code (an app write the gate forced into a working seat) shows as a queued_command
    /// attachment; its turn was begun by him. The rule's letter: his message began the turn, so Withdraw.
    #[test]
    fn e740_a_delivery_queued_into_his_turn_is_still_his_turn() {
        let rows = [
            user("2026-12-19T16:00:00.000Z", "a question of his"),
            enqueue("2026-12-19T16:00:05.000Z", RING),
            queued("2026-12-19T16:00:06.000Z", RING),
            tool("2026-12-19T16:00:20.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:00:21.000Z"),
            reply("2026-12-19T16:00:30.000Z"),
        ];
        let d = [(ms("2026-12-19T16:00:05.000Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:00:20.500Z", "2026-12-19T16:00:30.500Z", &d), Withdraw);
    }
}
