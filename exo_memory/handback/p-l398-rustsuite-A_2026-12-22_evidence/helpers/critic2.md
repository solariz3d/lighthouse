# Critic of 5ea0a7b77 (line numbers are the commit's; paths under consonance/src-tauri/src)

No cargo, rustc or test binary was run. "Measured" = a Node or PowerShell stand-in on this machine. "Read" = from the source.

## Must fix
**1. The way out of a hang can itself hang: `end_tree` waits on taskkill with no limit.** test_scratch.rs:123-129 (`.status()`), called at main.rs:435 BEFORE `exit(124)`, and at test_scratch.rs:112 BEFORE the panic.
Case: taskkill does not return (it queries processes through WMI: the binary contains `root\cimv2` and `Win32_Process`; a stuck WMI service is the likely cause, that link is inferred). The watch prints its line and the run never ends; a timed-out child wait never panics, so the test is never named. Before this commit the watch called `exit(124)` directly, so for the watch this is a regression. Unlikely, but it breaks "no test can hang the run".
Fix: spawn taskkill, poll `try_wait` for about 10 s, then go on regardless. In `output_within`, print or build the message independent of it.

## Should fix
**2. The run exits 1, not 124.** main.rs:435-436. taskkill /T /F on its own parent ends the parent while it is waiting, so `exit(124)` is never reached. Measured with a Node stand-in (live ping child, stderr line, taskkill on self, then exit 124): 5 of 5 exits were 1, and the line after taskkill never printed. The message written first did arrive, 5 of 5. Cargo would report "exit code: 1" (inferred). To keep 124: end the children only, not the process itself, then exit.

**3. "Ended it" is untrue when the direct child has exited and a grandchild holds the pipe.** test_scratch.rs:107-113. `wait_with_output` waits for the pipes, so this times out; but taskkill on an exited pid reaches nothing. Measured twice (cmd `start /b ping`, one time with the process handle still held as Rust holds it): "process not found", code 128, and the ping kept the pipe open until it finished by itself. The test fails by name, but the panic says the child was ended, the helper thread stays, and the survivor can keep a piped cargo run's output open after the end (inferred, from inherited handles), which is the case main.rs:434 says it guards against.
Case: git leaves a background helper running. Fix: a job object would need more code; at least say in the message whether taskkill succeeded.

**4. The test named "is ended" does not check the ending.** test_scratch.rs:198-208. Delete `end_tree(pid)` at line 112: `recv_timeout` still panics at 400 ms with the same words, and the 20 s check passes (read, not run). Fix: assert the child is gone, for example `output_within` a child that would write a file after 3 s and check it never appears, or check the pid.

**5. A git wait was missed: `blob_of`, mcp.rs:4686-4690**, `wait_with_output()` with no limit, in `digest_committed_tests`, a module that did get `.limited()` elsewhere. `limited()` cannot serve it as written, since it forces stdin to null and this child needs stdin. The commit message says the tests' git, node and cmd children run behind the limit.

## Notes
**6. Shutdown row, main.rs:29915-29918.** The row's test was run in JS over edited copies of `block_shutdown`.
Red as it should be: zero deleted from the literal.
Stays GREEN with the zero lost: `.filter(|c| *c != 0)` or `.take(20)` after the literal; new string with the old line left in a trailing comment.
Goes RED though safe: `.chain(std::iter::once(0))` (the form `warn_second_instance` uses at 9867), `w!("...")`, a rustfmt line break before `.encode_utf16()`.
It covers the likely slip. It pins one spelling, not the zero; accepting the chain form too would remove the likeliest false red.

**7. Dialog row, main.rs:9897-9902.** Assertions are identical to base; only the comment changed. That comment claims an emptied body is caught: true. But removing just the `MessageBoxW` call while still fetching the message stays green (JS run), so "shows the dialog" is more than it checks. Adding `body.contains("MessageBoxW(")` closes it. Same weakness at base.

**8. Lock row, main.rs:7708-7729.** Can be fooled by dropping the mark: `let (_, lock) = dirs_serial();` holds the lock with the mark already gone, and the row and the watch see nothing. No caller does it today: all 41 bind the whole pair to a name. False reds: a reformat of any of the three lines, or a string or trailing comment on a code line that names the lock. Rare, and the message says where to look. src/bin is not read, but those are separate programs and cannot reach the lock.

**9. Priority row, priority.rs:358-362.** Base demanded that the very next sweep set 0; this accepts two zeroes running anywhere in ten. A sweep that re-sets a correct process every third time passes now and failed or not by luck at base. Reasonable price for not going red on neighbours. False red needs births of cmd/ping spread over nearly all ten sweeps. The `failed` prefixes match what sweep_once writes (`table: `, `{pid}: `).

**10. `.status()` at graph_register.rs:934** now drops git's stderr, and the assert says only "git init", so a failure no longer shows git's reason. Use `.output()` and print stderr as the neighbours do.

**11. taskkill /T follows parent pids.** If it does not compare start times (not checked), a process whose dead parent had a reused pid could be ended too. The app's own git_out already does the same.

## Child waits in test code still without a limit
| where | could it wait for good? |
|---|---|
| mcp.rs:4690 `blob_of`, git hash-object --stdin | only if git itself stalls; no commit, so no signing or prompt. Bound it (finding 5) |
| pane_exit.rs:391, `cmd /C exit 3` | practically no; inherits stdin but reads none |
| priority.rs:364 and 413, after `kill()` | practically no; the ping ends by itself in about 19 s |
| native_door.rs:636, after `kill()` | practically no; its reads have 20 s limits |
| test_scratch.rs:129, taskkill | yes, finding 1 |

App code that tests call is bounded by its own limits (`git_out` main.rs:11666, `run_bounded` mcp.rs:3238), except that after a normal exit both join their pipe readers with no limit (main.rs:11695-11696, mcp.rs:3273): a grandchild holding the pipe would hang there. That is app code, unchanged by this commit. The app's unbounded waits (main.rs:9737, 9743, 13417, 14037, 19349) have no direct test caller by name search; indirect callers were not traced further.

## Tried, nothing found
- output() vs limited().output(): none of the 20 sites sets its own stdin, stdout or stderr, so nothing is overridden; cwd, env and creation flags are kept because the same Command is spawned; a program that cannot start returns Err through `?`; both pipes are drained by wait_with_output, so no full-pipe deadlock; a late send to a gone receiver is ignored.
- 60 s: all 20 are local git, one node script, mklink or `set`, against small fixtures or `git show`; clones are of local fixtures. Enough by reading; not timed under load.
- The panic text carries program and arguments, enough to name the wait. It does not carry the working directory.
- The watch: hold numbers are unique and u64, taken with the lock held; the mark is cleared before the lock is released; None to first hold counts 0; many short holds reset it. It fires at about 301 s or later, never earlier. A hang that does not hold the lock is outside it, as before.
- mcp.rs:6861-6864 named threads: same closure, same joins, same assertion; only names added.
- Comment rules: no lap id, room path or attributed quote in this commit's added lines.
