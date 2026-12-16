#!/bin/bash
# Two hand-mutants of the D732 digest fix; each must turn a named test red. The source is restored on exit.
F=/c/consonance-scratch/P-d732/consonance/src-tauri/src/mcp.rs
B=/c/consonance-scratch/P-d732-run/mcp.rs.mutant-backup
cp "$F" "$B" || exit 5
trap 'cp "$B" "$F"' EXIT
out=/c/consonance-scratch/P-d732-run/mutants.txt; : > "$out"
run() { bash /c/consonance-scratch/P-d732-run/cargo.sh "$1" >/dev/null 2>&1; echo "== $1: $(grep 'test result' /c/consonance-scratch/P-d732-run/$1.log)" >> "$out"; grep -E '^test .* FAILED$' /c/consonance-scratch/P-d732-run/$1.log >> "$out"; }
sed -i 's/const DIGEST_REFS: \[&str; 2\] = \["origin\/main", "HEAD"\];/const DIGEST_REFS: [\&str; 2] = ["HEAD", "origin\/main"];/' "$F"
echo "m1 applied: $(grep -c 'DIGEST_REFS: \[&str; 2\] = \["HEAD"' "$F")" >> "$out"
run m1-head-first
cp "$B" "$F"
sed -i 's/        Ok(o) if o.code == 0 => CommittedBlob::Unfetched,/        Ok(o) if o.code == 0 => CommittedBlob::Untracked,/' "$F"
echo "m2 applied: $(grep -c 'Ok(o) if o.code == 0 => CommittedBlob::Untracked,' "$F")" >> "$out"
run m2-unfetched-trusted
cp "$B" "$F"
echo "restored: $(cmp -s "$B" "$F" && echo yes || echo NO)" >> "$out"
