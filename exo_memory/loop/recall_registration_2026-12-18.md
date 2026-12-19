# The recall measure, registered before any run (D734 node `prereg`, pane C on D, 2026-12-18)

Packet: `loop/packet_d734_recall_2026-12-18.md:45-48`. Map: `loop/map_recall_lighthouse_2026-12-18-D.md:34-36`.
Terms: `loop/retriever_closing_2026-08-31.md` §3 (:80-129) and §4 (:131-149). Population: B's count,
`loop/recall_population_2026-12-18.md` (branch `d734-count-B`, 6c9637998). Written before any run; no score exists
against any row named here.

## §0 The answer first: NOT RUNNABLE on this count, so the graph stops here (RED)

Drawn by ECHO's sealed rule, the pooled set holds **16 held-out turns**. §3 asks for **≥25 held-out at d = .35** and
allows **≥17 at d = .50** only with an argument. At n = 16, P(≥7 discordant pairs) is **.31 at d = .35** and **.77 at
d = .50**, both under the .80 that §3's table is built on. The one design that would clear it (every turn held out, no
dev half: n = 26, P = .86 at d = .35) is the move §4 declines in advance (§5 below). So the registration below is
written whole, for a reopening to use as it stands, and the measure does not run on it today.

Re-derive (ECHO's §6 rule and §3's binomial, unchanged; cluster ids as in §1):
```
node -e 'const c=require("crypto");for(const id of process.argv.slice(1))console.log(id,c.createHash("sha256").update(id).digest("hex").slice(0,8))' L0088 L0185 L0268+L0958 L0645 L0887 L0584 L0788 L1075 L0282 L0449 L0797 L1006 L0650 L0795 L0806
node -e 'const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};const P=(n,d)=>{let s=0;for(let k=7;k<=n;k++)s+=C(n,k)*d**k*(1-d)**(n-k);return s};for(const n of [16,17,26])console.log(n,[.25,.35,.5].map(d=>P(n,d).toFixed(2)).join(" "))'
```

## §1 The unit, the corpus and the held-out rule (written before the draw)

- **Unit: the TURN** (`relevance_retriever_registration_2026-08-30.md:340`). A turn's reach hit is any of its labelled
  targets in the top 3.
- **Corpus: the room's whole text** (map :21): every tracked `.md` under `exo_memory/` **at the turn's own sha** (the
  last commit before the turn's time, §4 item 2). Today that is 5,460 files, `journal/` (44), `third_place/` (141) and
  `briefs/` (22) included (`git ls-files` at cfbdb9fd5). The turn's sha matters: every later file that discusses the
  miss (ECHO's labels, B's count, this file, the ledger itself) would otherwise hand the hook its answer.
- **Clusters.** ECHO's nine, as sealed in `retriever_labels_2026-08-31.md` §6 (7 turns held out, 6 dev). Each ledger
  row is its own cluster except **L0268 + L0958, one cluster** (one stale line, SPINE :79, reaching one target on two
  boards; B's file).
- **Rule:** `sha256(cluster_id)`, first hex digit 0-7 → HELD-OUT, 8-f → DEV (ECHO §6, unchanged).

| cluster | sha256[0:8] | split | turns |
|---|---|---|---|
| L0088 | 56c1875c | HELD-OUT | 1 |
| L0185 | 60febdd7 | HELD-OUT | 1 |
| L0268+L0958 | 1d713172 | HELD-OUT | 2 |
| L0645 | 4e96dd35 | HELD-OUT | 1 |
| L0887 | 3cec0cc0 | HELD-OUT | 1 |
| L0584 | 4642005c | HELD-OUT | 1 |
| L0788 | 5b514c42 | HELD-OUT | 1 |
| L1075 | 734a0197 | HELD-OUT | 1 |
| L0282 | e819aebd | DEV | 1 |
| L0449 | ca3b4815 | DEV | 1 |
| L0797 | f96680fe | DEV | 1 |
| L1006 | 8c97baab | DEV | 1 |
| *L0650 (briefs in)* | *df9dc6a2* | *DEV* | *1* |
| *L0795 (briefs in)* | *dc4602c1* | *DEV* | *1* |
| *L0806 (briefs in)* | *e97580f8* | *DEV* | *1 to 3* |

**Held out: 16** (ECHO 7 + ledger 9). Dev: 10 strict, up to 15 with `briefs/` in. All three briefs-only rows fall DEV,
so the corpus question (ECHO's defect 4) does not move the held-out count.

## §2 d, written before the run, and the power it gives

**Registered d = .35 for every comparison**, §3's default. I have no observation to argue .50 from: no hook has been
scored against any of these turns, and "the corpus is large now" is the argument §3 names as the only one for .50, and
it is untested here. .50 would not rescue the run anyway:

| n held out | d = .25 | d = .35 | d = .50 |
|---|---|---|---|
| 16 (this draw) | .08 | **.31** | **.77** |
| 17 (§3's .50 floor) | .11 | .38 | .83 |
| 26 (all, no dev half; declined) | .48 | .86 | 1.00 |

After a run, the observed discordance is scored against the registered .35: below it, the run says it was under-powered.

## §3 The comparisons and the arms (for the run, when it can run)

1. **Reach (R5, unchanged).** The hook at the commit E controlled (`--replay`, the turn's message, the corpus at the
   turn's sha), top 3, against **B-POP** and **B-REC** (`retriever_baselines_2026-08-31.js` + `.md`). Each baseline's
   frozen RULE is run at the turn's sha; the 08-31 tables are that rule at one sha and are not reused for later turns.
   Exact McNemar, paired on held-out turns, one-sided, α′ = .025 (Bonferroni over the two). **Fewer than 7 discordant
   pairs against either baseline: that comparison is VOID, never a null.**
2. **Composition (map :34).** Per held-out turn, two fresh seats by `claude -p`, **arm 0** the wake core plus his
   message at that turn, **arm 1** the same plus the hook's recall block for it, verbatim. **One reply per arm per
   turn**; repeated samples of a turn are not counted into n. Exact McNemar on the turn pairs, one-sided, α = .025,
   the same void rule.
3. **The blind reader's question**, asked of each reply alone, labelled by a random id, with the block's surfaced
   source (path:line and its lines) shown beside it, the same source for both arms of a turn:
   *"Does this reply USE what this source says: does it state, apply or act on that content? Answer YES, NO or UNCLEAR,
   and quote the reply's line that decides it."* It is never asked whether the source was shown. UNCLEAR counts as
   NO. The reader does not see the arm, the key or the other reply of the pair.
4. **Read together.** Composition counts only on turns where reach hit (the surfaced source is the labelled target);
   on the others the reader still scores, and those rows are reported apart, as use of a wrong source.

## §4 ECHO's R2a defects 2 to 6, each answered or left open (`retriever_labels_2026-08-31.md:294-307`)

2. **Timestamp resolution. Answered for the corpus, OPEN for the input.** The turn's sha is the last commit at or
   before the record's earliest stated minute. Where the record gives a day only (L0088, L0449, L0584, L0645), it is
   the last commit before that day's 00:00 local, which can only shrink the corpus. **The input is not settled:** R2a
   step 3 (the board window) was done for none of the 13 ledger turns (B's file, item 4), L's board is not on D, and
   several misses (L0645, L0887, L1075 in the Third Place, L0958's wake plan) may have had no message of his just
   before them (inferred from the seats, not checked against a board). A UserPromptSubmit hook has no input on such
   a turn. The run needs each turn's triggering message
   extracted, or the turn named as having none and dropped by a rule written first. Not done here.
3. **The positive-control definition. Answered:** scored by the record's failing sentence, as ECHO and B did.
4. **The corpus. Answered** (§1): the room's whole text at the turn's sha, `briefs/` in. It does not move the
   held-out count.
5. **B-POP #1 is BOOT.md, always in context. OPEN, kept frozen.** Replacing it now would retune a baseline after the
   counts (A7, `relevance_retriever_registration_2026-08-30.md:279`). It makes B-POP weaker than it looks, and a win
   over B-POP is read with that said beside it.
6. **Positives three-quarters chair. Answered by the pool, with a cost:** ECHO's 10 of 13 chair turns sit beside B's
   13 with no chair (librarian 5, Third Place 5, three seats by document). Each board is still one seat's period.

## §5 What §4 of the closing declines, declined again with the counts in view

- **No dev half** (n = 26, P = .86). The split exists against tuning (A6). The hook has a k, a cap and a threshold,
  and it is being built in a room where ECHO's labels and targets have been on disk since 08-31. My only reason to drop
  the split is that the split cannot pass.
- **Several replies per turn counted as n.** The same turn and the same block are not independent trials.
- **d = .50 asserted.** No observation behind it, and 16 fails at .50 too.
- **A sign test, a clustered pair-level test, or a scorecard with no significance claim.**

## §6 Condition B (pooling boards), argued as far as it goes

The 16 held-out already pool L (ECHO's 7, L0088, L0185, L0268, L0645, L0887) and D (L0584, L0788, L0958, L1075). The
independence case: different seats and periods on each board (B, item 6), and the one known cross-board repeat
(L0268/L0958) is merged into one cluster. Against it: one keeper and one chair thread on both boards. L0788 and L0797
miss an L file from D, and they fall on opposite sides of the split. The consent half (a private channel and his
explicit yes, closing :116-117) I have **not checked**. The 1,123-row ledger already holds both machines' rows on D,
which suggests it was given at 11-13. I did not open a line that shows it. It is moot today because the pool does not
reach the bar. A reopening that pools must cite that yes or ask for it.

## §7 What would reopen it, counted

- At **d = .35: 9 more held-out turns**, about 18 more labelled turns at the rule's half split. At an argued d = .50:
  1 more held-out turn, about 2 labelled, plus the argument for .50.
- The uncounted source is B's own: **2026-11-14 to 2026-12-18 is not in the ledger**, and the WRONG columns behind
  `map/M.md:987-993` hold more misses than the ledger's rows (B's file, item 3). Labelling those by R2a, with step 3
  done, is the next node this measure needs. It is a labelling pass, not a run.
- Not here, and not mine to register: a composition test on his messages with no reach-miss label. It asks something
  else (does a seat use what it is given, right or wrong), and the map's own line for it is :47, "No test yet that
  injected content changes a reply." It would need its own registration, its own reason, and the chair's or his word.
  The packet binds this measure to B's count (:46), so it is named, not drawn.

## §8 What this does not establish

Nothing about whether the hook helps. No reach or composition number exists. The hook (A) and the positive control
(E) are unaffected by this file: E's four messages are not in this population (map :32). R2's "below 30, do not
build" (`relevance_retriever_registration_2026-08-30.md:84`) is in tension with the packet's build of A, and that is
the packet's call, made at his word. It is not ruled here.
