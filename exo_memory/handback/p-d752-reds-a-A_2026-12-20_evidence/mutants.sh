#!/usr/bin/env bash
# D752 reds-a mutants. Each mutant edits one file in the worktree, runs the named rows, and puts the file back byte for byte
# from a backup taken first. The tree must read clean at the end.
set -u
WT=C:/consonance-scratch/a-d752-reds-a
EV=C:/consonance-scratch/a-d752-evidence/mutants
mkdir -p "$EV"
cd "$WT" || exit 2
[ -z "$(git status --porcelain)" ] || { echo "tree not clean at start"; exit 2; }
strip(){ sed 's/\x1b\[[0-9;]*m//g'; }

mutate(){ # file, sed-expression
  cp "$1" "$EV/backup.tmp"
  sed -i "$2" "$1"
  echo "  diff: $(git diff --numstat -- "$1")"
}
restore(){ cp "$EV/backup.tmp" "$1"; }

echo "== M1: drop the harmonia row from STAYS_PRIVATE (gen-consumer.js)"
mutate consonance/tools/gen-consumer.js "/^  'harmonia': /d"
node --test --test-name-pattern="every exo_memory/ entry is in exactly one column" consonance/tools/gen-consumer.test.js > "$EV/M1-gen-consumer.tap" 2>&1; echo "  gen-consumer L038 column row exit=$?"; strip < "$EV/M1-gen-consumer.tap" | grep -E '^ℹ (tests|pass|fail)|neither column' | head -4
node --test consonance/tools/gen-consumer.fixture-scope.test.js > "$EV/M1-fixture-scope.tap" 2>&1; echo "  fixture-scope exit=$?"; strip < "$EV/M1-fixture-scope.tap" | grep -E '^ℹ (pass|fail)|the generator refused' | head -3
restore consonance/tools/gen-consumer.js

echo "== M2: drop the re-frozen note from ch4_corpus.files (carrier-drift.registry.json)"
mutate consonance/tools/carrier-drift.registry.json '\#^      "exo_memory/research/claude_code_best_practices_2026-12-19.md",$#d'
node --test --test-name-pattern="frozen CH-4 list still matches" consonance/tools/carrier-drift.test.js > "$EV/M2-carrier-drift.tap" 2>&1; echo "  carrier-drift CH-4 row exit=$?"; strip < "$EV/M2-carrier-drift.tap" | grep -E '^ℹ (tests|pass|fail)|claude_code_best_practices' | head -4
restore consonance/tools/carrier-drift.registry.json

echo "== V: a guard put into a TEMPORARY copy of log-trim.js (out of this node's allow; never committed)"
mutate consonance/hooks/log-trim.js "1a if (process.env.CONSONANCE_DREAM) process.exit(0);"
node consonance/hooks/dream-gate.test.js > "$EV/V-dream-gate.txt" 2>&1; echo "  dream-gate with the guard exit=$?"; grep -E 'passed|FAIL' "$EV/V-dream-gate.txt" | head -4
cp consonance/hooks/log-trim.js "$EV/log-trim.guarded.tmp"; restore consonance/hooks/log-trim.js

echo "== M3: with that guard in place, drop log-trim's ENTRY row (dream-gate.test.js)"
cp consonance/hooks/log-trim.js "$EV/log-trim.orig.tmp"; cp "$EV/log-trim.guarded.tmp" consonance/hooks/log-trim.js
mutate consonance/hooks/dream-gate.test.js "/^  'log-trim.js': 'try { main(); }',\$/d"
node consonance/hooks/dream-gate.test.js > "$EV/M3-dream-gate.txt" 2>&1; echo "  dream-gate, guard in, row dropped exit=$?"; grep -E 'passed|FAIL' "$EV/M3-dream-gate.txt" | head -4
restore consonance/hooks/dream-gate.test.js
cp "$EV/log-trim.orig.tmp" consonance/hooks/log-trim.js

echo "== tree after: $(git status --porcelain | wc -l) changed (must be 0); HEAD $(git rev-parse --short HEAD)"
