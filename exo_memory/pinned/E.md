# E's carry (D982 tables handed on, 2026-12-27)
- **D982 tables:** T-180 `e-d982-tables` 6dc5282a on Charlie's `c-d982-hub`; records `e-d980-rec`. All three tables are of the land with the wide roads. The catch at a car is gone there (0 / 7 / 0 frames over 25 ms, new / his / new).
- **After any bake or join of land:** `tables.sh <checkout> <folder> shots`, pack, then `places`, pack with BOTH files (`shows.cjs shots.json places.json`), 4 minutes each; then `shotcheck.sh` (6 min) and `frames.sh` (waits for a free moment by itself). Name the third run's fault with `--bug`; a `--timing` is not counted.
- **A place gone from a row:** `sight.cjs` asks the bare land from the same eyes, in a minute, before any new run.
- **Open, nobody's:** 465 MB more pictures in the new build than in his; turning at a car 3.3 ms against 2.8 (the near car's paint).
