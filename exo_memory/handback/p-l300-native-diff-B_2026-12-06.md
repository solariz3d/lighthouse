# L300 (B): what of L299's native code D694/D695 does not cover, and the b-d697 asset

Pane B wrote this on machine L, 2026-12-06. The order is L300 (B), read only, TIER check it, BASE origin/main f43759150.
No code was changed and no test was run. Everything below was read off `git show origin/main:<path>`, saved to `<scratch>`.

## 0. Base

- checked: `git fetch origin; git rev-parse origin/main` gives f4375915049a… ("librarian (D): his catch: stopped two hours early").
- checked: `git merge-base --is-ancestor <sha> origin/main` gives NOT for ffb2e6bda, 702e12878, 2622e45c3, e34b6c8f0 and 55d7d26c9.
  - So none of L299's three branch commits are on origin/main, nor P's joint landing, nor O's dialog guard.
- checked: on origin/main, D694 lives in `consonance/src-tauri/src/native_door.rs` (567 lines) plus wiring in `main.rs`.
  - Its history: f8c6e7821 (stage 3), 4a97da74e (now after Esc), b0964f7ea (item 1, no turn wait).
  - Its token hook is `dev/shell/lib/inbox-token.js`.
  - dc7bdf699 and 191eab288 are A's landing hand-back commits; the code came in through the merges they name.
- checked: D695 is `consonance/hooks/send-gate.js` (614fd57bc, 0b9dc7ea6). It is a PreToolUse gate that closes SendMessage and ListAgents, except to a seat's own subagents and the librarian's Third Place pointer.
- checked: `git grep 'native_delivery"' origin/main -- consonance/src-tauri/src/` gives no hit (rc 1). `git grep native-inbox origin/main -- consonance/ dev/` gives no hit.
  - So my config key and my hook are not on origin/main.

Line numbers for main.rs below are from origin/main's copy; native_door.rs lines are from origin/main's file.

## 1. Each L299 behaviour against origin/main

| L299 behaviour (my row) | On origin/main? | Where / how D does it |
|---|---|---|
| Native inside `inject_to_pane`, with no sibling function | **YES** | `main.rs:14478` `inject_to_pane` calls `native_door::native_first(...)`, then falls through to `deliver(`. Pinned by `inject_to_pane_tries_the_native_door_first_and_keeps_the_paste` :28047. |
| The one-door test (`every_write_into_a_pane_asks_the_inbox_first`, amended by me to count `native_send::post(` as a write site) | **YES, done differently** | `main.rs:24029` is unamended: it still counts `inject_to_pane(` sites. A separate row, `the_native_write_is_reached_only_through_inject_to_pane` :28064, asserts one `native_door::native_first(` and one `native_door::open_pipe` in live code, both inside `inject_to_pane`. It covers the same property (the native write sits behind the one door). |
| The idle-Hold skip at the door, after the exit gate and the STOP rule and before `drain_decision` | **YES, wider** | `main.rs:13877` `if native_skips_wait(pane_id, box_empty) { return None; }`, in that order. Pinned by :28136. D also skips in the drain (:14395, pinned at :28149); mine was door-only. D writes no row of its own at the door. The caller's DELIVERED row carries `submit_note`'s "[NATIVE — posted …]" (:14557, `Submit::Posted(Priority)`). Mine wrote a "NATIVE HAND-OVER" audit row when the gate was not Ready. |
| Skip only with an empty composer | **YES** | `native_door.rs:132` `skips_turn_wait(door_open, composer_empty)`. |
| A cut pending still holds the native seat at the door | **NO** | `native_skips_wait` (:13812) does not ask `cut_pending`. The drain does ask (:14367, before :14395). At the door, only `chair_inject_exec` asks `hold_for_pending_cut` (:17243), before its `gate_or_queue`. See §2.1. |
| Priority as a value the call site sets, not a baked constant | **YES, superseded** | `main.rs:14487` `let priority = native_door::priority_for(stop, stop && native_door::take_esc(pane_id));` is passed into `native_first`. The rule (`native_door.rs:62`): `now` only for a STOP/HOLD right after L295's Esc, plain otherwise. That is his ruling 1, given on D. My call site passed `Priority::Plain` "until a ruling names another", and the ruling did name another. D has only Plain and Now; mine also carried Next and Later. |
| The fallback to paste | **YES, stricter** | No token file, a malformed one, a non-local pipe, or a pipe that will not open all paste (`native_door.rs:219`). A write that breaks after the pipe opened is `Outcome::Broken` (:244), which returns an Err and is **never pasted**. Mine pasted on any post error, including a partial write, so it could deliver one message twice. D is right and mine was wrong there. |
| The fallback writes a **board row** saying so | **NO** | The Paste arm writes only `plog(&format!("native door {}: pasted instead ({why})", ...))` (:14495), the app log, with no `chair_audit`. After a fallback the board shows an ordinary paste row. Mine wrote "NATIVE NOT SENT -> {short}: {why}; pasted instead" to the board (`chair_audit` through `SHUTDOWN_APP`). See §2.2. |
| One seat chosen by **config** (`"native_delivery"` in ~/.consonance.json, P first) | **NO, done differently** | `native_door.rs:110` `pub const NATIVE_DOORS: [&str; 1] = ["B"];` is a compiled constant, B and not P. Changing the seat means a rebuild. A test pins it (`only_pane_b_is_a_native_door` :295, `NATIVE_DOORS.len() == 1`). |
| A slash command is pasted, never posted natively | **NO** | `native_first` never looks at the text. `compact_and_confirm` (:16719) writes `close_small::COMPACT` (`"/compact"`) through `inject_to_pane` (:16726). The same goes for `close_small_send` (:16656). For B these go through the pipe. See §2.3. |
| The token never leaves in an error or a Debug | **YES** | `native_door.rs` `Door`'s Debug prints `<N chars>`. Errors name lengths only. Mine was the same. |
| The token file at the seat's exit | **YES; mine lacked it** | `forget_on_exit` (:156) handles the child's exit. `inbox-token.js` removes the file at SessionEnd (:14, :83). Mine named this as not built. |
| Local pipe only | **YES; mine lacked it** | `native_door.rs:180` refuses anything but `\\.\pipe\<plain name>`. My `parse_inbox` stripped `uds:` and accepted any socket string. |
| The sender gate (registration: "native delivery cannot keep the sender gate") | **YES, D695; mine had none** | `send-gate.js` closes cross-session SendMessage. My L299 branch did not touch it. |

## 2. What is missing, in order of weight

### 2.1 The cut hold at the door (narrow)

- **On origin/main:** a ring to B whose cut is pending goes at once if B's composer reads empty. This holds for any source except the chair's dispatch: `dyad_spot` (:12650), `deliver_pull`, `keep_warm_send`, or `close_small_send`. `chair_inject_exec` asks `hold_for_pending_cut` (:17243) first, so the chair's orders are held.
- **On paste:** a pane with a cut pending is mid-compaction and not Ready, so the door held it.
- inferred: such a ring lands in B's queue during its compaction and is read after. Whether that confuses `compact_and_confirm` is not measured.
- My row `the_named_seat_with_a_cut_pending_is_still_held` would fail against origin/main.

### 2.2 No board row on the fallback

- **On origin/main:** a native door that falls back to paste says so only in the app log. Someone reading the board cannot tell that B's ring went by paste and not by pipe. That matters for the live row ("a newer order to that busy seat is read within 10 s"): a fallback reads as a native success that took longer.
- My row `the_one_write_routes_by_the_config_seat_and_falls_back_to_the_paste_with_a_row` would fail against origin/main on both halves: the seat is not read from config, and no board row is written.

### 2.3 Slash commands go native

- **On origin/main:** B's `/compact` from the cut, and any other slash text, is posted into B's pipe. It arrives as "Another Claude session sent a message: /compact …".
- inferred, not probed: Claude Code treats a native message as text, not as a command. If so, B's cut never compacts B. `compact_and_confirm` then times out or reports a failed confirm.
- My `route` sent a leading `/` to Paste. My row `..._still_held_when_its_post_could_fall_back_onto_text_or_has_no_inbox` covered the hold side of this. It would fail against origin/main on the slash half. The no-inbox half is covered by `door_open`.
- This is the one gap I would put in front of a person before B's next cut. Its check: one cut of B with the native door open; does the context fall?

### 2.4 Things D does differently, where D is better and nothing needs carrying over

- The partial-write rule (Broken, never paste).
- Local pipe only.
- Token deletion at exit.
- The `now`-after-Esc ruling.
- The drain skip as well as the door skip.
- The send gate.

My branch had none of these, or had them weaker.

## 3. My rows against origin/main

All of my L299 test code (`native_send.rs`, `mod native_branch_tests`, `native-inbox.test.js`) is absent, so none of it compiles there. Judged by the behaviour each row pins:

- **Hold on origin/main:**
  - `the_named_seat_busy_is_handed_over_with_no_idle_hold`. The row text differs: D has no "NATIVE HAND-OVER" row.
  - `any_other_seat_busy_is_still_held`.
  - `the_door_asks_the_skip_after_the_exit_gate_and_the_stop_rule_and_before_the_idle_gate`.
  - The token-hiding and real-pipe rows.
- **Fail on origin/main:**
  - `the_named_seat_with_a_cut_pending_is_still_held` (§2.1).
  - `the_named_seat_is_still_held_when_its_post_could_fall_back_onto_text_or_has_no_inbox`, on the slash half (§2.3).
  - `the_one_write_routes_by_the_config_seat_and_falls_back_to_the_paste_with_a_row` (§2.2, and the constant in place of the config key).
- **Superseded rather than failed:** `the_call_site_sends_plain_until_a_ruling_names_another`. Its condition was met by ruling 1.
- **Mine was wrong where D differs:** my fallback pasted after a partial write.

Who picks up §2.1-§2.3 is the chair's call. Each is a small change inside `native_skips_wait` or `inject_to_pane`.

## 4. The asset: b-d697

- checked: the order's `gh release download d697-transfer-2026-12-05 … -p d697-b-d697.tar.xz`, with `-D C:/consonance-scratch`.
  - The tarball is 126,848 bytes, sha256 d0f69a63ccce7cd1….
  - It went to `<scratch>`, not OneDrive and not G:.
- checked: `tar -tJf` lists 290 entries. Every one is under `b-d697/`; none has `..` or a leading `/`. Unpacked with `tar -xJf` into `C:\consonance-scratch\b-d697\`.
- checked: in b-d697, `sha256sum MANIFEST.txt` gives sha256 e8e52b1cfde9174e808f…. That matches §1 of `p-d697-handoff-L-B_2026-12-05.md` (e8e52b1cfde9174e, the set after the locate fix), not the older 298f8df8de159238.
- checked: `sha256sum -c MANIFEST.txt` exits 0, with **249 OK / 0 FAILED** (the output is in `<scratch>`). There are 250 files on disk: 249 listed, plus the manifest.
- checked: `sha256sum follow/t180_inp_controller.lua follow/t180_hubsteer.lua` gives sha256 51e718f63f76254b… (v5e) and sha256 bd6d347599dda609… (hub v3). Both match the handoff's table.
- Nothing in it was run. It stays in scratch and goes in no repo.

## 5. Corrections

- I first read dc7bdf699 and 191eab288 as the D694/D695 code commits. They are A's landing hand-back commits. The code is in f8c6e7821, 4a97da74e and b0964f7ea (native_door.rs) and in 614fd57bc and 0b9dc7ea6 (send-gate.js).
- I first read the cut gap as covering every ring to B. `chair_inject_exec` asks `hold_for_pending_cut` (:17243), so the gap is only the non-chair writes (§2.1).
