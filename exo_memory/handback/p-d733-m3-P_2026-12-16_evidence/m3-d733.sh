#!/bin/bash
# D733 m3 (P): one new test for the tree-at-ref case. Red first under R's m3, then green on the clean tree,
# then R's other five mutants. Each mutant applied from the original; source restored on exit.
export PATH="$HOME/.cargo/bin:$PATH"
command -v cargo >/dev/null || exit 3
export CARGO_TARGET_DIR='C:\consonance-scratch\P-d732-target'
W=/c/consonance-scratch/P-d733
OUT=/c/consonance-scratch/P-d733-run
mkdir -p "$OUT" || exit 4
cd "$W" || exit 4
F=consonance/src-tauri/src/mcp.rs
cp "$F" "$OUT/mcp.rs.orig" || exit 5
trap 'cp "$OUT/mcp.rs.orig" "$W/$F"; echo "restored: $(cmp -s "$OUT/mcp.rs.orig" "$W/$F" && echo yes || echo NO)" >> "$OUT/summary.txt"' EXIT
: > "$OUT/summary.txt"
ct() { # <log> <filters...>
  local log=$1; shift
  cargo test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- "$@" > "$OUT/$log.log" 2>&1
  local rc=$?
  echo "cargo rc=$rc" >> "$OUT/$log.log"
  echo "== $log rc=$rc: $(grep 'test result' "$OUT/$log.log")" >> "$OUT/summary.txt"
  grep -E '^test .* FAILED$' "$OUT/$log.log" >> "$OUT/summary.txt"
}
mut() { # <name> <sed-expr> <grep-fixed-string-after>
  cp "$OUT/mcp.rs.orig" "$F"
  sed -i "$2" "$F"
  echo "$1 applied: $(grep -cF "$3" "$F")" >> "$OUT/summary.txt"
  ct "$1" digest_committed_tests digest_at_ring_tests
}
mut m3-no-type-check 's/            Ok(o) if o.code == 0 \&\& o.stdout.trim() == "blob" => {}/            Ok(_) => {}/' '            Ok(_) => {}'
cp "$OUT/mcp.rs.orig" "$F"
ct base digest_committed_tests digest_at_ring_tests
mut m1-head-first 's/const DIGEST_REFS: \[&str; 2\] = \["origin\/main", "HEAD"\];/const DIGEST_REFS: [\&str; 2] = ["HEAD", "origin\/main"];/' 'const DIGEST_REFS: [&str; 2] = ["HEAD", "origin/main"];'
mut m2-unfetched-trusted 's/        Ok(o) if o.code == 0 => CommittedBlob::Unfetched,/        Ok(o) if o.code == 0 => CommittedBlob::Untracked,/' 'Ok(o) if o.code == 0 => CommittedBlob::Untracked,'
mut m4-fetch-ignored 's/^    if fetched {$/    if true {/' '    if true {'
mut m5-no-refs 's/^    for rf in DIGEST_REFS {$/    for rf in DIGEST_REFS.into_iter().take(0) {/' 'for rf in DIGEST_REFS.into_iter().take(0) {'
mut m6-size-off 's/Ok(len) => CommittedBlob::At { rf, id, len },/Ok(len) => CommittedBlob::At { rf, id, len: len + 1 },/' 'CommittedBlob::At { rf, id, len: len + 1 },'
