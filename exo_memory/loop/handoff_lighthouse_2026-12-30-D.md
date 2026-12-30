# Handoff, D to L, 2026-12-30 (librarian; begun 10:06, grows through the day)

## L must apply
1. **The mended push and delete gates.** Main pulled first, then in the lighthouse checkout: `powershell -NoProfile -ExecutionPolicy Bypass -File dev\shell\install.ps1 -Only push-gate.js,delete-gate.js`. Until then a push or a recursive delete stands alone in its command there. What was wrong, and how to see that it holds: `handback/p-d991-landing-R_2026-12-30.md`.

## Open on both
- A command after a single `&` (`a & git push`) is still not seen by either gate.
