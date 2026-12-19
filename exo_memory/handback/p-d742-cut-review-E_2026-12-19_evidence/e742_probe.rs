
// E's probe (D742 cut-review): the D740 and D741 rows unchanged, then the e742 rows. Appended to retire.rs in a detached worktree at 3e3fe9663, run, restored.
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

    // ======== D741: the e741 rows (C's head 27d84d2cf)
    /// The real `/compact` echo, verbatim from the Third Place's transcript (12-19 08:55:37).
    const COMPACT_ECHO: &str = "<command-name>/compact</command-name>\n            <command-message>compact</command-message>\n            <command-args></command-args>";
    const MODEL_ECHO: &str = "<command-name>/model</command-name>\n            <command-message>model</command-message>\n            <command-args></command-args>";
    fn plain(t: &str, text: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "message": {"role": "user", "content": text}}).to_string()
    }
    fn caveat(t: &str) -> String {
        meta(t, "<local-command-caveat>Caveat: The messages below were generated by the user while running local commands. DO NOT respond to these messages or otherwise consider them in your response unless the user explicitly asks you to.</local-command-caveat>")
    }
    fn summary(t: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "isCompactSummary": true, "timestamp": t, "message": {"role": "user", "content": "This session is being continued from a previous conversation that ran out of context."}}).to_string()
    }
    fn notice(t: &str) -> String {
        serde_json::json!({"type": "user", "isSidechain": false, "timestamp": t, "origin": {"kind": "task-notification"}, "message": {"role": "user", "content": "<task-notification>\n<task-id>b1</task-id>\n<status>completed</status>\n</task-notification>"}}).to_string()
    }
    /// A delivery's turn that started a background task and ended, then `between`, then the task's notice begins the turn that rings.
    fn notice_turn(between: Vec<String>) -> Vec<String> {
        let mut rows = vec![pasted("2026-12-19T16:00:00.400Z", RING), tool("2026-12-19T16:00:10.000Z", "Bash"), result("2026-12-19T16:00:11.000Z"), reply("2026-12-19T16:00:20.000Z")];
        rows.extend(between);
        rows.extend([notice("2026-12-19T16:09:00.000Z"), tool("2026-12-19T16:10:00.000Z", "mcp__consonance__call_chair"), result("2026-12-19T16:10:01.000Z"), reply("2026-12-19T16:10:05.000Z")]);
        rows
    }
    fn rec() -> [(u64, String); 1] {
        [(ms("2026-12-19T16:00:00.100Z"), head_line(RING))]
    }

    // ---- 1. his slash command mid-turn
    /// He types `/review the diff` while a delivery's turn works, before the ring: a queued command (enqueue, then the attachment).
    #[test]
    fn e741_his_slash_command_typed_mid_turn_keeps_the_thread() {
        let rows = [
            pasted("2026-12-19T16:00:00.400Z", RING),
            tool("2026-12-19T16:00:10.000Z", "Bash"),
            enqueue("2026-12-19T16:00:30.000Z", "/review the diff"),
            queued("2026-12-19T16:00:40.000Z", "/review the diff"),
            result("2026-12-19T16:00:41.000Z"),
            tool("2026-12-19T16:01:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:01:01.000Z"),
            reply("2026-12-19T16:01:05.000Z"),
        ];
        assert_eq!(decide(&rows, "2026-12-19T16:01:00.500Z", "2026-12-19T16:01:05.500Z", &rec()), Withdraw);
    }
    /// The same with a bare `/compact` he types mid-turn: the queued text is `/compact`, not the tag echo.
    #[test]
    fn e741_his_bare_compact_typed_mid_turn_keeps_the_thread() {
        let rows = [
            pasted("2026-12-19T16:00:00.400Z", RING),
            tool("2026-12-19T16:00:10.000Z", "Bash"),
            enqueue("2026-12-19T16:00:30.000Z", "/compact"),
            queued("2026-12-19T16:00:40.000Z", "/compact"),
            result("2026-12-19T16:00:41.000Z"),
            tool("2026-12-19T16:01:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:01:01.000Z"),
            reply("2026-12-19T16:01:05.000Z"),
        ];
        assert_eq!(decide(&rows, "2026-12-19T16:01:00.500Z", "2026-12-19T16:01:05.500Z", &rec()), Withdraw);
    }
    /// His skill echo (the message-first shape) and its meta body open the turn after a delivery's turn: talk.
    #[test]
    fn e741_his_skill_echo_with_its_meta_body_keeps_the_thread() {
        let rows = notice_turn(vec![
            plain("2026-12-19T16:05:00.000Z", "<command-message>track-equations is running…</command-message>\n<command-name>/track-equations</command-name>"),
            meta("2026-12-19T16:05:00.010Z", "Base directory for this skill: …"),
        ]);
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &rec()), Withdraw);
    }

    // ---- 2. the app's own /compact after the fix, in its real surround
    /// Delivery, a task, the app's bare /compact (caveat, echo, stdout, summary), the task's notice, the ring: the delivery's work.
    #[test]
    fn e741_the_apps_bare_compact_in_its_real_surround_still_goes_fresh() {
        let rows = notice_turn(vec![
            caveat("2026-12-19T16:05:00.000Z"),
            plain("2026-12-19T16:05:00.000Z", COMPACT_ECHO),
            plain("2026-12-19T16:05:40.000Z", "<local-command-stdout>\u{1b}[2mCompacted (ctrl+o to see full summary)\u{1b}[22m</local-command-stdout>"),
            summary("2026-12-19T16:05:39.000Z"),
        ]);
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &rec()), Fresh);
    }
    /// The same with the echo as an array of text parts (the other content shape a user row takes).
    #[test]
    fn e741_the_bare_compact_echo_as_text_parts_still_goes_fresh() {
        let parts = serde_json::json!({"type": "user", "isSidechain": false, "timestamp": "2026-12-19T16:05:00.000Z", "message": {"role": "user", "content": [{"type": "text", "text": COMPACT_ECHO}]}}).to_string();
        let rows = notice_turn(vec![parts]);
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &rec()), Fresh);
    }
    /// A local command he runs between the turns (`/model`, real shape): no words, no turn of its own, like the bare /compact.
    /// D740's code stepped over it (Fresh); C's narrowing reads it as his (Withdraw). This row asserts the delivery's work, Fresh.
    #[test]
    fn e741_his_local_model_between_turns_is_not_his_words() {
        let rows = notice_turn(vec![
            caveat("2026-12-19T16:05:00.000Z"),
            plain("2026-12-19T16:05:00.000Z", MODEL_ECHO),
            plain("2026-12-19T16:05:00.000Z", "<local-command-stdout>Set model to `Opus 5.5` and saved as your default for new sessions</local-command-stdout>"),
        ]);
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &rec()), Fresh);
    }

    // ---- 3. the stamp: slow, fast and failed submit checks, on the real landing slice (record = row - lead)
    fn landing(lead: i64) -> AfterHandOff {
        let t = tail("lib-landing-ring.jsonl");
        let d = record_of(&t, -lead);
        after_hand_off_in(&t, ms("2026-12-19T16:34:21.000Z"), Some(ms("2026-12-19T16:34:27.407Z")), true, 0, false, &d)
    }
    #[test]
    fn e741_stamp_fast_native_post_goes_fresh() {
        assert_eq!(landing(300), Fresh);
    }
    /// The paste waited its whole 1.5 s to be drawn, then every submit gap (200+300+600+1200) with retries.
    #[test]
    fn e741_stamp_slowest_paste_and_submit_goes_fresh() {
        assert_eq!(landing(1_500 + 200 + 300 + 600 + 1_200), Fresh);
    }
    /// An inbox hold puts the row 29 min after the write: inside the window.
    #[test]
    fn e741_stamp_29_min_hold_goes_fresh() {
        assert_eq!(landing(29 * 60_000), Fresh);
    }
    /// 31 min: outside the window, the safe side.
    #[test]
    fn e741_stamp_31_min_hold_withdraws() {
        assert_eq!(landing(31 * 60_000), Withdraw);
    }
    /// The clock slack: a record 1.9 s after its row still matches, 2.1 s does not.
    #[test]
    fn e741_stamp_after_the_row_within_slack_only() {
        assert_eq!(landing(-1_900), Fresh);
        assert_eq!(landing(-2_100), Withdraw);
    }
    /// A failed write (NotSubmitted or Unknown) is recorded but no row came; his own words begin the ringing turn: talk.
    #[test]
    fn e741_a_record_with_no_row_fires_nothing() {
        let rows = [
            user("2026-12-19T16:00:30.000Z", "where are we"),
            tool("2026-12-19T16:01:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:01:01.000Z"),
            reply("2026-12-19T16:01:05.000Z"),
        ];
        assert_eq!(decide(&rows, "2026-12-19T16:01:00.500Z", "2026-12-19T16:01:05.500Z", &rec()), Withdraw);
    }
    /// A NotSubmitted delivery left in the composer, his Enter on it 10 min later, unchanged: the app's words begin the turn.
    #[test]
    fn e741_a_stuck_delivery_he_submits_unchanged_is_the_delivery() {
        let rows = [
            user("2026-12-19T16:10:00.000Z", RING),
            tool("2026-12-19T16:11:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:11:01.000Z"),
            reply("2026-12-19T16:11:05.000Z"),
        ];
        assert_eq!(decide(&rows, "2026-12-19T16:11:00.500Z", "2026-12-19T16:11:05.500Z", &rec()), Fresh);
    }

    // ======== D742: the e742 rows (C's head 3e3fe9663)
    const CAV_NEW: &str = "<local-command-caveat>The command below was run directly in Claude Code, not sent to you as a message.</local-command-caveat>";
    const MODEL_OUT: &str = "<local-command-stdout>Set model to `Opus 5.5` and saved as your default for new sessions</local-command-stdout>";
    const COMPACT_OUT: &str = "<local-command-stdout>\u{1b}[2mCompacted (ctrl+o to see full summary)\u{1b}[22m</local-command-stdout>";
    const EFFORT: &str = "<command-name>/effort</command-name>\n            <command-message>effort</command-message>\n            <command-args>high</command-args>";
    const REVIEW_WORDS: &str = "<command-name>/review</command-name>\n            <command-message>review</command-message>\n            <command-args>the diff, then fix what you find</command-args>";
    fn cav(t: &str) -> String {
        meta(t, CAV_NEW)
    }
    fn nt(between: Vec<String>) -> AfterHandOff {
        decide(&notice_turn(between), "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &rec())
    }
    const T: &str = "2026-12-19T16:05:00.000Z";

    // -- a caveat frame with no stdout row
    #[test]
    fn e742_frame_with_no_stdout_then_the_notice() {
        assert_eq!(nt(vec![cav(T), plain(T, MODEL_ECHO)]), Withdraw, "no output row: the echo is his (safe side)");
    }
    #[test]
    fn e742_frame_with_stderr_in_place_of_stdout() {
        assert_eq!(nt(vec![cav(T), plain(T, MODEL_ECHO), plain(T, "<local-command-stderr>Error: unknown model</local-command-stderr>")]), Withdraw);
    }
    #[test]
    fn e742_frame_with_no_stdout_then_his_words() {
        assert_eq!(nt(vec![cav(T), plain(T, MODEL_ECHO), plain("2026-12-19T16:06:00.000Z", "and now look at the plan")]), Withdraw);
    }
    // -- two local commands back to back
    #[test]
    fn e742_two_framed_back_to_back_model_then_compact() {
        let u = "2026-12-19T16:06:00.000Z";
        assert_eq!(nt(vec![cav(T), plain(T, MODEL_ECHO), plain(T, MODEL_OUT), cav(u), plain(u, COMPACT_ECHO), plain("2026-12-19T16:06:46.000Z", COMPACT_OUT), summary("2026-12-19T16:06:45.000Z")]), Fresh);
    }
    /// The older plural caveat ("the messages below") read as one caveat over two commands: the second echo has no caveat of its own.
    #[test]
    fn e742_one_caveat_over_two_commands() {
        assert_eq!(nt(vec![caveat(T), plain(T, MODEL_ECHO), plain(T, MODEL_OUT), plain(T, EFFORT), plain(T, "<local-command-stdout>Set effort level to high</local-command-stdout>")]), Withdraw, "the second echo unframed: his (safe side)");
    }
    #[test]
    fn e742_two_echoes_then_two_outputs() {
        assert_eq!(nt(vec![cav(T), plain(T, MODEL_ECHO), plain(T, EFFORT), plain(T, MODEL_OUT), plain(T, MODEL_OUT)]), Withdraw);
    }
    // -- a caveat row whose echo is his real slash command
    /// His prompt command with words in its args, wrapped in a whole local frame (a shape not seen on disk: 0 of 10 framed echoes
    /// are prompt commands). The rule trusts the frame, not the command's name.
    #[test]
    fn e742_his_prompt_command_with_words_inside_a_whole_frame() {
        assert_eq!(nt(vec![cav(T), plain(T, REVIEW_WORDS), plain(T, "<local-command-stdout></local-command-stdout>")]), Withdraw, "his words in the args");
    }
    #[test]
    fn e742_his_prompt_command_after_a_whole_local_frame() {
        assert_eq!(nt(vec![cav(T), plain(T, MODEL_ECHO), plain(T, MODEL_OUT), plain("2026-12-19T16:06:00.000Z", REVIEW_WORDS), meta("2026-12-19T16:06:00.010Z", "the command's body")]), Withdraw);
    }
    #[test]
    fn e742_his_prompt_command_right_after_a_caveat_and_echo_with_no_stdout() {
        assert_eq!(nt(vec![cav(T), plain(T, MODEL_ECHO), plain("2026-12-19T16:06:00.000Z", REVIEW_WORDS), meta("2026-12-19T16:06:00.010Z", "the command's body")]), Withdraw);
    }
    #[test]
    fn e742_his_skill_echo_message_first_inside_a_frame() {
        let skill = "<command-message>track-equations is running…</command-message>\n<command-name>/track-equations</command-name>\n<command-args>bank angle at T3</command-args>";
        assert_eq!(nt(vec![cav(T), plain(T, skill), plain(T, MODEL_OUT)]), Withdraw, "his skill with words, framed");
    }
    /// `/compact` with his instructions, in its real frame (C allows args inside the frame; D741's bare-compact rule did not).
    #[test]
    fn e742_compact_with_his_instructions_in_its_frame() {
        let echo = COMPACT_ECHO.replace("<command-args></command-args>", "<command-args>keep the plan and the open reds</command-args>");
        assert_eq!(nt(vec![cav(T), plain(T, &echo), plain("2026-12-19T16:05:46.000Z", COMPACT_OUT), summary("2026-12-19T16:05:45.000Z")]), Fresh);
    }
    // -- the frame split across a delivery
    /// The delivery itself lands between the caveat and the echo (his turn before it; no earlier delivery).
    #[test]
    fn e742_delivery_row_between_caveat_and_echo() {
        let rows = [
            user("2026-12-19T15:50:00.000Z", "a question of his"),
            reply("2026-12-19T15:50:20.000Z"),
            cav(T),
            pasted("2026-12-19T16:05:00.100Z", RING),
            plain("2026-12-19T16:05:00.200Z", MODEL_ECHO),
            plain("2026-12-19T16:05:00.300Z", MODEL_OUT),
            notice("2026-12-19T16:09:00.000Z"),
            tool("2026-12-19T16:10:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:10:01.000Z"),
            reply("2026-12-19T16:10:05.000Z"),
        ];
        let d = [(ms("2026-12-19T16:05:00.000Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &d), Withdraw, "the echo loses its caveat: his (safe side)");
    }
    /// The delivery is queued while /compact runs (an attachment inside the frame, between echo and output): the delivery began it.
    #[test]
    fn e742_delivery_queued_inside_the_compact_frame() {
        let rows = [
            user("2026-12-19T15:50:00.000Z", "a question of his"),
            reply("2026-12-19T15:50:20.000Z"),
            cav(T),
            plain(T, COMPACT_ECHO),
            queued("2026-12-19T16:05:20.000Z", RING),
            plain("2026-12-19T16:05:46.000Z", COMPACT_OUT),
            summary("2026-12-19T16:05:45.000Z"),
            tool("2026-12-19T16:10:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:10:01.000Z"),
            reply("2026-12-19T16:10:05.000Z"),
        ];
        let d = [(ms("2026-12-19T16:05:19.000Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &d), Fresh);
    }
    /// His words queued while /compact runs, inside the frame, after a delivery's turn: his.
    #[test]
    fn e742_his_words_queued_inside_the_compact_frame() {
        assert_eq!(nt(vec![cav(T), plain(T, COMPACT_ECHO), queued("2026-12-19T16:05:20.000Z", "after this, the guard"), plain("2026-12-19T16:05:46.000Z", COMPACT_OUT), summary("2026-12-19T16:05:45.000Z")]), Withdraw);
    }
    /// The tail is cut inside a frame: the caveat falls outside it, the echo opens the tail. The delivery is the first row after it.
    #[test]
    fn e742_tail_cut_inside_a_frame() {
        let rows = [
            plain(T, MODEL_ECHO),
            plain(T, MODEL_OUT),
            pasted("2026-12-19T16:06:00.400Z", RING),
            tool("2026-12-19T16:10:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:10:01.000Z"),
            reply("2026-12-19T16:10:05.000Z"),
        ];
        let d = [(ms("2026-12-19T16:06:00.100Z"), head_line(RING))];
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &d), Fresh, "the delivery is after the echo");
    }
    // -- and around it
    /// A framed local command in his own turn's gap: no delivery before it, so stepping it over finds his question.
    #[test]
    fn e742_framed_echo_with_only_his_turn_before_it() {
        let rows = [
            user("2026-12-19T16:00:00.000Z", "a question of his"),
            tool("2026-12-19T16:00:10.000Z", "Bash"),
            result("2026-12-19T16:00:11.000Z"),
            reply("2026-12-19T16:00:20.000Z"),
            cav(T), plain(T, MODEL_ECHO), plain(T, MODEL_OUT),
            notice("2026-12-19T16:09:00.000Z"),
            tool("2026-12-19T16:10:00.000Z", "mcp__consonance__call_chair"),
            result("2026-12-19T16:10:01.000Z"),
            reply("2026-12-19T16:10:05.000Z"),
        ];
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &rec()), Withdraw);
    }
    /// He runs /model after the ring, before the decision reads the tail: someone is at the seat (spoken after), as at base.
    #[test]
    fn e742_framed_local_command_after_the_ring() {
        let mut rows = notice_turn(vec![]);
        rows.extend([cav("2026-12-19T16:10:06.000Z"), plain("2026-12-19T16:10:06.000Z", MODEL_ECHO), plain("2026-12-19T16:10:06.000Z", MODEL_OUT)]);
        assert_eq!(decide(&rows, "2026-12-19T16:10:00.500Z", "2026-12-19T16:10:05.500Z", &rec()), Withdraw);
    }
    /// The caveat with string content (not text parts), the newer wording: still a frame.
    #[test]
    fn e742_caveat_as_a_string() {
        let c = serde_json::json!({"type": "user", "isSidechain": false, "isMeta": true, "timestamp": T, "message": {"role": "user", "content": CAV_NEW}}).to_string();
        assert_eq!(nt(vec![c, plain(T, MODEL_ECHO), plain(T, MODEL_OUT)]), Fresh);
    }
}
