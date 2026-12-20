#!/usr/bin/env bash
# E's mutants on d752-reds-a-A, run in a detached checkout; each restores from git and the tree must read clean at the end.
set -u
WT=C:/consonance-scratch/e-d752-chk-redsa; EV=C:/consonance-scratch/e-d752-redsa-ev
cd "$WT" || exit 2
[ -z "$(git status --porcelain)" ] || { echo "tree not clean at start"; exit 2; }
strip(){ sed 's/\x1b\[[0-9;]*m//g'; }
G='if (process.env.CONSONANCE_DREAM) process.exit(0);'

echo "== A's M1: drop the harmonia row (gen-consumer.js)"
sed -i "/^  'harmonia': /d" consonance/tools/gen-consumer.js; echo "  diff: $(git diff --numstat)"
node --test consonance/tools/gen-consumer.fixture-scope.test.js > $EV/M1-fixture-scope.tap 2>&1; echo "  fixture-scope exit=$? $(strip < $EV/M1-fixture-scope.tap | grep -E '^ℹ (pass|fail) ' | tr '\n' ' ')"
git checkout -q -- consonance/tools/gen-consumer.js

echo "== A's M2: drop the note from ch4_corpus.files"
sed -i '\#^      "exo_memory/research/claude_code_best_practices_2026-12-19.md",$#d' consonance/tools/carrier-drift.registry.json; echo "  diff: $(git diff --numstat)"
node --test --test-name-pattern="frozen CH-4 list still matches" consonance/tools/carrier-drift.test.js > $EV/M2-carrier-drift.tap 2>&1; echo "  exit=$? $(strip < $EV/M2-carrier-drift.tap | grep -E '^ℹ (pass|fail) ' | tr '\n' ' ')"
git checkout -q -- consonance/tools/carrier-drift.registry.json

echo "== E-M4 (varies M2: an addition on disk, not a removal from the list): an untracked note in exo_memory/research"
printf '# probe\n' > exo_memory/research/zz_e_probe_2026-12-20.md
node --test --test-name-pattern="frozen CH-4 list still matches" consonance/tools/carrier-drift.test.js > $EV/M4-carrier-drift-added.tap 2>&1; echo "  exit=$? $(strip < $EV/M4-carrier-drift-added.tap | grep -E '^ℹ (pass|fail) |zz_e_probe' | head -3 | tr '\n' ' ')"
rm exo_memory/research/zz_e_probe_2026-12-20.md

echo "== V: guard as first statement after 'use strict' (temporary)"
sed -i "0,/'use strict';/s//'use strict';\n$G/" consonance/hooks/log-trim.js; echo "  diff: $(git diff --numstat)"
node consonance/hooks/dream-gate.test.js > $EV/V-dream-gate.txt 2>&1; echo "  exit=$? $(grep -E 'passed' $EV/V-dream-gate.txt | tail -1)"; grep FAIL $EV/V-dream-gate.txt | head -3
git checkout -q -- consonance/hooks/log-trim.js

echo "== E-M5 (varies the order check): guard put AFTER the call site, at the file's end"
printf '\n%s\n' "$G" >> consonance/hooks/log-trim.js; echo "  diff: $(git diff --numstat)"
node consonance/hooks/dream-gate.test.js > $EV/M5-dream-gate-late-guard.txt 2>&1; echo "  exit=$? $(grep -E 'passed' $EV/M5-dream-gate-late-guard.txt | tail -1)"; grep FAIL $EV/M5-dream-gate-late-guard.txt | grep log-trim | head -3
git checkout -q -- consonance/hooks/log-trim.js

echo "== E-M6 (varies the row): guard in, ENTRY marker misspelt to one not in log-trim.js"
sed -i "0,/'use strict';/s//'use strict';\n$G/" consonance/hooks/log-trim.js
sed -i "s/^  'log-trim.js': 'try { main(); }',\$/  'log-trim.js': 'try { mainX(); }',/" consonance/hooks/dream-gate.test.js; echo "  diff: $(git diff --numstat | tr '\n' ' ')"
node consonance/hooks/dream-gate.test.js > $EV/M6-dream-gate-bad-marker.txt 2>&1; echo "  exit=$? $(grep -E 'passed' $EV/M6-dream-gate-bad-marker.txt | tail -1)"; grep FAIL $EV/M6-dream-gate-bad-marker.txt | grep log-trim | head -3
git checkout -q -- consonance/hooks/log-trim.js consonance/hooks/dream-gate.test.js

echo "== tree after: $(git status --porcelain | wc -l) changed (must be 0); HEAD $(git rev-parse --short HEAD)"
