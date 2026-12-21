#!/usr/bin/env bash
# Mutants for D752 logtrim. Run from anywhere; edits the worktree's log-trim.js in place,
# runs the named checks, and restores the file from a byte backup after each mutant.
set -u
WT=C:/consonance-scratch/a-d752-logtrim
E=C:/consonance-scratch/a-d752-logtrim-evidence
F=$WT/consonance/hooks/log-trim.js
cp -p "$F" "$E/mutants/log-trim.guarded.tmp"

mutate() {  # $1 = name, $2 = node transform (src -> src)
  node -e "
    const fs = require('fs'); const f = process.argv[1];
    const src = fs.readFileSync(f, 'utf8');
    const out = ($2)(src);
    if (out === src) { console.error('MUTANT $1 made no change'); process.exit(2); }
    fs.writeFileSync(f, out);
  " "$F" || exit 2
  echo "== mutant $1: numstat"; (cd "$WT" && git diff --numstat -- consonance/hooks/log-trim.js)
  (cd "$WT" && node consonance/hooks/dream-gate.test.js > "$E/mutants/$1.dream-gate.txt" 2>&1); echo "dream-gate exit $?"
  grep -E "^dream-gate:|FAIL  log-trim" "$E/mutants/$1.dream-gate.txt" | grep -v "^  FAIL" | sed 's/^/  /'
  grep -E "^  FAIL  log-trim" "$E/mutants/$1.dream-gate.txt" | sed 's/^/  /'
  node "$E/dream-probe.js" "$F" "probe($1)"; echo "probe exit $?"
  cp -p "$E/mutants/log-trim.guarded.tmp" "$F"
  (cd "$WT" && echo "restored: porcelain lines $(git status --porcelain | wc -l)")
}

GUARD_LINE='if (process.env.CONSONANCE_DREAM) process.exit(0);'
# V: the guard moved below the entry point (after the require.main block, above module.exports).
mutate V "(s) => { const g = '$GUARD_LINE\n'; if (!s.includes(g)) return s; s = s.replace(g, ''); return s.replace('module.exports =', g + '\nmodule.exports ='); }"
# W: the guard checks a different variable, so the dream's variable never reaches it.
mutate W "(s) => s.replace('if (process.env.CONSONANCE_DREAM) process.exit(0);', 'if (process.env.CONSONANCE_DREAMS) process.exit(0);')"
