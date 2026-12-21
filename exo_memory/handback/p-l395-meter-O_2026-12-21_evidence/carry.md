# O's carry (L395 meter, 2026-12-21)

What I would want to wake on next time:

- **The meter is `consonance/tools/job-context.js <transcript>`.** A seat that went fresh has its whole thread in `~/.claude/consonance-attic/<project>/<session>.<local stamp>.jsonl`; the live file restarts. For a whole job, read the attic.
- **Transcript shapes (checked 12-21, Claude Code 2.1.x):** every row of one message id carries the same usage; attachments sent to the model have `rendered[]`, and the rest (hook_success, snapshots, records) do not; most row types (api-request, data-flow-records, file-history) are the app's record, not context.
- **Write a format-string regex, then count it on the live board before trusting it.** The format string had `{}→{to}`; the live rows showed `to` is a list on a fan-out.
- **No python on L.** Edit with the Edit tool or node.
- **Test the over-512 MB read with a stub at the fs boundary** (readFileSync throws ERR_STRING_TOO_LONG), and run once on the real 645 MB third-place transcript under heavy-run, with a one-row ledger to limit the run to that seat.
- **Still open from earlier carries:** delete-gate.js:77 quote-blind split; the D739 items (packet check at delivery, mcp.rs register_graph description, BUILDING.md "Writing a graph").
