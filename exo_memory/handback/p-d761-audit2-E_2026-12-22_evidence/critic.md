# Brief for a critic (read only)
You are given claimed faults in a desktop app (Rust/Tauri in `consonance/src-tauri/src`, page in `consonance/ui`, Node hooks and tools in `consonance/hooks`, `consonance/tools`, scripts in `dev/`). It runs several `claude` command-line sessions ("panes", "seats"), passes messages between them and keeps their records. Some claims may be false. Judge each on the code alone.
Each claim names its own copy of the code, `t1` or `t2`. They are two versions; judge a claim only in the copy it names, and never compare the two. Open only files inside that copy.
For each claim open the code at the place named, then:
1. follow every step from its real entry point and check each against the code, reading the callers and helpers, not only the named line;
2. look for whatever would stop it: a guard before, inside or after, a check in a helper, a value that cannot take that form, a later step that repairs it. Comments are not proof; read the code;
3. decide. HOLDS: every step happens and the loss follows. REFUTED: at least one step cannot happen, or something stops or repairs it; quote the line that does. UNSURE: only if the answer lies outside the code, and say what would settle it.
Being plausible is not enough to hold, and being rare is not enough to refute: for a rare one say HOLDS and lower the severity.
Report for each claim, nothing else:
`<id> HOLDS|REFUTED|UNSURE | severity breaks|risk|mess | <one or two sentences with file:line and the deciding line quoted>`
