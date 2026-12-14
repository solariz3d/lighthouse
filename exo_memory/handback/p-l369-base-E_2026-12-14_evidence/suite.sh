#!/usr/bin/env bash
# L369 base run (pane E): js-suite then TAP on lighthouse 4069ef434, each under heavy-run; launched at BelowNormal (children inherit).
O=C:/consonance-scratch/e-l369
cd "$O/base" || { echo "no worktree" > "$O/suite-times.txt"; exit 9; }
echo "head $(git rev-parse HEAD)" > "$O/suite-times.txt"
echo "js-suite start $(date -u +%FT%TZ)" >> "$O/suite-times.txt"
node consonance/tools/heavy-run.js --run --cmd "e-l369 base js-suite 4069ef434 (pane E)" -- node consonance/tools/js-suite.js > "$O/suite-js.out" 2>&1
echo "js-suite exit $? end $(date -u +%FT%TZ)" >> "$O/suite-times.txt"
echo "tap start $(date -u +%FT%TZ)" >> "$O/suite-times.txt"
node consonance/tools/heavy-run.js --run --cmd "e-l369 base TAP 4069ef434 (pane E)" -- node --test --test-reporter=tap consonance/tools/*.test.js consonance/hooks/*.test.js > "$O/suite.tap" 2> "$O/suite-tap.err"
echo "tap exit $? end $(date -u +%FT%TZ)" >> "$O/suite-times.txt"
