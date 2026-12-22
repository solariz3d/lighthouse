# Brief for a finder (read only)
The tree is `C:/consonance-scratch/e-d761-work/t1/` : a desktop app (Rust/Tauri in `consonance/src-tauri/src`, its page in `consonance/ui`, Node hooks and tools in `consonance/hooks`, `consonance/tools`, `dev/`). It runs several `claude` command-line sessions ("panes", "seats") in terminals, passes messages between them, and keeps their transcripts and work records on disk. Windows 11.
An earlier audit covered most of it. You read the parts it did not open. Open only files under that tree, plus `C:/consonance-scratch/e-d761-work/known.txt`, which lists what is already known (line numbers there are from an older layout). Do not report those again, or the same fault in other words.

Look for what BREAKS or LOSES something: data lost or overwritten, a message or work result dropped or sent to the wrong place, a check that passes when it should refuse, a hang, a crash reachable in use, a wrong number somebody acts on, a stuck state. Leave tidiness, naming, comments and style alone.
For each candidate, before you keep it:
- follow the call path from a real entry point and say what starts it;
- look for the guard that would stop it: in the caller, in a helper, earlier in the same function. Read that code, do not assume;
- drop it if it needs something that does not happen in use.
Zero findings is a good answer for a part that holds. Do not pad. At most 7, worst first.

Report, nothing else:
For each: `### <short title>` / `file:line` (path relative to the tree) / `severity:` breaks, risk or mess / `steps:` the numbered steps that make it happen / `lost:` what is lost / `why no guard stops it:` with file:line / `test:` the failing test that would show it / `fix touches:` files / `sure:` high, medium or low, and what you did not check.
Then `READ:` the files and line ranges you actually opened, and `NOT READ:` what you were asked to read and did not.
