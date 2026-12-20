# O's carry from D752 gates

- delete-gate now borrows push-gate's `splitOutsideQuotes` (it is required on use, never at load, so a missing peer fails open and is recorded rather than crashing under -FailClosed). Install the two together.
- touched-tests reads main.rs's test modules in rustfmt's layout: `mod x {` in column 0 under #[cfg(test)], closed by a bare `}` in column 0. All 103 at ff275775e are test modules. Production hunks stay `whole crate`, with their lines.
- Before a mutation run, ask of each mutant whether any fixture row can tell it apart. My first fixture could not tell five of thirteen apart. Two-line rows fixed it: an indented `}`, a production line right after a module's close, a production `mod`, and a backtick span.
- mutate.js (C:/consonance-scratch/o-d752-gates-ev/) now takes a test file per row and reads both the node:test and plain FAIL/passed runners.
