# Hand-back: D745 host-design (pane A, 2026-12-20)

VERDICT: GREEN
REFUSAL: E's line 4 reads "REACH: 0/3", so per the packet's host-design node (`exo_memory/loop/packet_d745_encoder_probe_2026-12-19.md:37`) I write no design. The map says recall stops there.

Packet: `exo_memory/loop/packet_d745_encoder_probe_2026-12-19.md`, node host-design. Tier: check it. No code, and no model calls.

## What I checked
- checked: `sed -n 4p` of E's hand-back in E's worktree → `REACH: 0/3`.
- checked: `git show 59b048a27:<same path> | sed -n 4p` → `REACH: 0/3`. That is the committed copy, read a second way, so the line I'm refusing on is the one that lands.
- checked: packet :37 → "If `REACH` is 0/3: do not design; hand on `VERDICT: GREEN` with one refusal line quoting E's line 4."
- checked: E's line 7 → `COLD: median 842 ms max 930 ms`. I read it as the packet asks, but it decides nothing here: the design was conditional on reach.

## Left out, and why
- **The whole design** (where node_modules and the model live, the install.ps1 path, per-message process or resident host, keeping the index current). The packet's branch rules it out on 0/3.
- I did not open `recall.js` on `d743-recall-P` or `install.ps1`. Both reads were for the design.
- **For whoever designs a host later, if recall reopens on a fresh registration:** E's §1 shows the hub's `config.json` on main changed on 2026-11-21 (commit 892d11dc7320, `model_type` "gte"). The loader hash-checks only the onnx. So any install has to pin `config.json` by hash or by revision (a829fd0e…), not fetch it from main. E's figures also give the cost of a hash check per load: about 190 ms of the 842 ms median. I'm recording this as a pointer, not a design.

## Corrections, mine
- My first sparse-checkout pattern `/exo_memory/map/A.md` was rewritten by Git Bash into `C:/Program Files/Git/exo_memory/map/A.md`. Nothing was checked out until I set it again with `MSYS_NO_PATHCONV=1`. Nothing was written in the wrong place.

## On disk
- Worktree `C:/consonance-scratch/a-d745-host-design`, branch `d745-host-design-A`, sparse (my map and `p-d745-*` hand-backs only). It holds this hand-back, its carry and my map line.
- I started nothing, so nothing is left running. I did not touch E's scratch install and index.

Peak context: 57,053 tokens. checked: `node C:/consonance-scratch/c-d738-floor-ev/peak.js <this session's transcript 6fe15f0a-….jsonl>` → requests 21, peak context 57053.

BASE: C:/consonance-scratch/a-d745-host-design b9c2f607da0a5d865264b9e94d83a22dce6d5570
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d745_encoder_probe_2026-12-19.md; C:/consonance-scratch/e-d745-encoder-probe/exo_memory/handback/p-d745-encoder-probe-E_2026-12-19.md (and its line 4 at 59b048a27); exo_memory/map/README.md :29-56
NEXT: Harmonia land D745 when probe-review and host-design are handed on
