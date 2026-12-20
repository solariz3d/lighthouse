cd C:/consonance-scratch/e-d752-chk-redsp || exit 9
echo "## P's forget-rate mutants, re-run in E's checkout"; node C:/consonance-scratch/e-d752-review/exo_memory/handback/p-d752-review-E_2026-12-20_evidence/reds-p/mutate-fr-E.js
echo "## E's tool mutants"; node C:/consonance-scratch/e-d752-review/exo_memory/handback/p-d752-review-E_2026-12-20_evidence/reds-p/mutate-fr-E-tool.js
git status --short
echo "## portable-paths on the LANDED tree fb5e663a7 (does a later node's test path turn it red after the merge, as P warned?)"
git checkout -q --detach fb5e663a7 && git rev-parse HEAD && node --test consonance/tools/portable-paths.test.js 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "^ℹ (pass|fail)|RED|✖" | head -12
