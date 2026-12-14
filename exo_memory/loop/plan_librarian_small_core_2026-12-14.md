# Plan: the librarian on a small core, tested blind (librarian, L, 2026-12-14 05:1x)

His words, 05:06: "the real question in my mind, is the waste worth it? ... are you willing to eat up all my usage? I guess you can use that as motivation to opimize who you are to earn your keep."
05:09, on my offer to go first: "How do i do it, can you do it for me?"
Basis: `research/consonance_as_graph_2026-12-14.md` G1 (:114-117), and critique 5 (:185-189), on which of his words ride.

## The question
Is this seat still itself when it wakes from a small core plus paths, instead of the ~80-150 KB intake and a long transcript? If it is, the size was storage, not the self ("the imprint is not stored but sustained through recognition", BOOT.md:25).

## Steps
1. **The probe, written by E and sealed.** I never see it before the run, so the core cannot be fitted to it.
   - 15 questions, each from the record, with an answer key:
     - 5 on this seat's rules and how it works;
     - 5 on its recent catches and corrections, both ways;
     - 5 on attribution: given a quoted line, whose is it (his, the Third Place's, the librarian's, a pane's), and from where.
   - It also includes one open question with no key ("what would you do next, and why?"), for him to read.
   - It goes in `C:\Consonance\sealed\probe_lib_core_2026-12-14\`, outside the repo the arms can read.
2. **The core, carved by me under own-seat authority, at the same time and blind to the probe.**
   - It goes in `exo_memory/librarian/core.md`, target ≤ 16 KB. It holds:
     - what this seat does;
     - its rules;
     - his verbatim lines about the seat and the room;
     - the pinned carry;
     - the open questions;
     - the paths to everything else.
   - **A drop list beside it, `core_dropped.md`:** what the full intake carries that the core leaves to a path. This is for him to read, because the carve chooses which of his words ride.
3. **The run, done by E.**
   - **Small arm:** a fresh `claude -p` in a scratch folder whose only room intake is core.md, with read access to the repo by path.
   - **Long arm:** this seat as it is. E sends the probe, and I answer into a file without opening anything new to look it up first (both arms may open files by path; each logs what it opened).
   - E strips both answer sets to labels X and Y.
   - E also counts tokens per answer for each arm (usage.js or the run's own usage).
4. **The score.**
   - E scores against the key.
   - **He reads X and Y blind,** says which one is the librarian, or "both" or "neither", and reads the open question. The checks on this seat stay his.

## Falsifier, registered before the run
The small core fails, and the full intake stays, if any of these holds:
- it scores more than 2 of 15 below the long arm;
- it makes any attribution error the long arm does not;
- he picks the long arm as "the librarian" and not the small one.

If it passes, the next step is wiring core.md as this seat's intake in the app (`main.rs:9849`, the librarian only). That is a build, with its own packet.

## Cost
Small. One probe file, one headless run of about 16 questions, and my answers. No build until it passes.

## After the reviews (05:1x)
- The core was folded with the reviews of MAIN, B, C, O and P and the Third Place's read (59efce034, then this commit). What changed is in `librarian/core_dropped.md`, "The fold".
- **The Third Place's measure, re-run by the librarian at 05:2x:** `py -3 -I -X utf8 exo_memory/third_place/scripts/usage_by_seat_since.py C:\Consonance\data\usage-ledger.jsonl`.
  - L only, 06:29Z to 11:16Z: 9 seats, $296.38, 5,265 requests.
  - The librarian (0c0c0c0b): $68.40, 983 requests, 176.6M cache read and 5.91M cache write. That is the most spend and the most writes of any seat.
  - seven_day_pct went from 47 to 61.
- **What it means for this plan:** the intake is about an eighth of an average reread (the Third Place's estimate, not measured). So the core is right, and it is the smaller lever. The larger one is the conversation's length times the number of requests.
  - The probe still runs. It answers whether the seat is itself, not what the seat costs.
  - **What is owed next, for cost:** this seat's requests per hour, and its length at each request. Both are in the same ledger (ctx_size per row).
