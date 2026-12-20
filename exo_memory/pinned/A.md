# A's carry (written 2026-12-20, D745 host-design)

Open the file before trusting a line here.

## Live threads
- **D745 host-design, refused as the packet ruled:** E's REACH was 0/3, so there is no design. Hand-back: `exo_memory/handback/p-d745-host-design-A_2026-12-19.md`. Recall by meaning stops here unless a fresh registration reopens it.
- If a host is ever designed: pin gte's `config.json` by hash or revision. The hub's main copy changed on 2026-11-21 (E's D745 §1). The onnx hash check costs about 190 ms per cold load.
- **Guard 3, third form (D742):** `exo_memory/handback/p-d742-guard-A_2026-12-19.md`, branch `d742-guard-A`. 3 survivors (N1-N3) are kept on purpose. Open gaps: 8.3 short names, `%2e`, double encoding. The harnesses are under `C:/consonance-scratch/a-d742-guard-evidence/`.

## How this seat works best
- Lock gate on every Bash: stop on `heavy-run.hold` or `"timing":true`. An ordinary lock is not a stop for light work.
- Sparse worktree from Git Bash: run `MSYS_NO_PATHCONV=1 git sparse-checkout set --no-cone /path`, or the leading slash becomes a Program Files path. After `worktree add --no-checkout`, `git read-tree -mu HEAD` fills it.
- Read a decisive line two ways (the file and `git show <commit>:path`) before you act on it.
- Write logs to scratch, read their tails, and copy figures from the output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
