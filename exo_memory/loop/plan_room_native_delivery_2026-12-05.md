# Plan: native cross-session delivery, re-checked against tonight (pane A, machine L, 2026-12-05)

The chair's L299 order, 11:43:51Z. TIER: check it. BASE: room main 098a847f9. Paper, plus one probe on scratch sessions. No setting of the live room was changed.

**His words:** `exo_memory/briefs/lighthouse_the_room.md`:662 (05:39). He believed the 12-02 switch to native messaging was built. It was approved, then ruled against and not built (:662, citing `handback/p-l277-native-A_2026-12-02.md`).

The answer is §6. This section, §5 (the probe as registered), was written and committed before the probe ran.

## 5. The probe, registered before it runs

**Where:** `C:\consonance-scratch\a-l299\`, run by `probe.js`.

**The receiver, R:** each case starts its own `claude -p` with:
- `--dangerously-skip-permissions`, so R is in the bypass class like every room seat;
- `--setting-sources project,local`, so the keeper's user settings and hooks are not loaded;
- `--settings`: a scratch file of its own, holding a SessionStart hook that writes R's socket path and token to R's scratch folder, plus the case's `crossSessionInbound` value;
- `--model claude-haiku-5-5`.

**The parent, `probe.js`:** it starts R as its child, exactly as the app starts a seat. When R's stream shows step two's tool call, it posts one message to R's named pipe: the auth line, then one `user` line. That is the binary's own recipe (`claude.exe` 2.1.337, the `[uds-messaging] Inject messages` help string).

**R's task:** four Bash calls, `sleep 10 && echo <n>`. After each, R says what arrived since the last step.

**The peer, S** (only in P5 and P6): a second scratch `claude -p` with bypass, told to `SendMessage` to R's unique name and to nothing else.

**Cleanup:** every process is ended at the end of its case. The token file is deleted. The token's value is never printed.

| case | R's `crossSessionInbound` | sender | predicted |
|---|---|---|---|
| P1 | unset | the parent, with R's token | delivered. It reaches R between tool calls: after step 2's result and before step 3. Step 2's sleep is not cut. Seen within 15 s of the post. |
| P2 | unset | the parent, with `priority: "now"` on the line | the same as P1. inferred from the binary: a `now` priority is stripped for this origin, so it neither cuts the tool nor ends the turn. |
| P3 | `refuse` | the parent, with R's token | dropped. The own-child pass applies only "when no value applies" (docs). R runs all four steps without it. |
| P4 | `hold` | the parent, with R's token | held, not delivered: in `-p`, a notice on stderr. R runs all four steps without it. |
| P5 | unset | S, by `SendMessage` | delivered, because both are bypass. This is the side door: seat to seat, past the room's gates. |
| P6 | `refuse` | S, by `SendMessage` | dropped. S's result says it was not delivered. |

**The decision rule, registered:**
- **Partly switch** (native carries only delivery; the app stays the only sender) **if and only if** P1 delivers mid-turn **and** some setting lets the parent through while it stops S (P3 delivers while P6 drops, or P4 against S the same way).
- **Otherwise keep paste.** If every value that stops S also stops the parent, inbound is per receiver only, and the app cannot be the only sender.
- **Switch whole:** never on this probe alone. The gates live in the app's MCP tools, and native has no per-sender control in the docs.

**Unwelcome outcome, named:** "P1 reaches R only at a tool boundary, the same as a paste written mid-turn does today (L295 probe (i)). So native buys no speed for the 262 s case, whose cause was the app's own gate holding the message, not the paste. And P3 drops the parent too, so the only setting that closes the side door also closes the app."

**Not a faithful stand-in, named before the run:**
- R is `claude -p`, not an interactive pane.
- An interactive seat shows an approval dialog where `-p` writes stderr.
- A `-p` turn ends when the task ends.
- The docs say `-p` binds its socket "like an interactive one". The dialog case is not probed.

**Amended before P7 runs (after P1-P6, 12:03Z).** The docs' "Turn off cross-session messaging" section names the sending-side control: "add permission deny rules naming `SendMessage` and `ListAgents`". I had probed only receiver settings.
- **P7:** R unset. S is bypass with `--settings {"permissions":{"deny":["SendMessage","ListAgents"]}}`, told to send to R.
- **Predicted:** S's `SendMessage` is denied even under bypass, and R runs all four steps with no message.
- **Unwelcome:** "bypass ignores the deny rule and the message reaches R". Then no setting stops a bypass seat from sending, and the rule above gives keep paste.
