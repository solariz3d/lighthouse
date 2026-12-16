#!/bin/bash
# Runs every test file that spawns install.ps1, one at a time, from the tree given as $1; prints pass/fail per file.
cd "$1" || exit 2
for f in consonance/tools/install-only.test.js consonance/tools/landed-live.test.js consonance/tools/launch-hookcheck.test.js consonance/tools/universe-print.test.js consonance/hooks/jev-flags.test.js dev/shell/install-failclosed.test.js dev/shell/install-fresh-home.test.js dev/shell/install-holds.test.js dev/shell/install-pulse-machine.test.js; do
  out=$(node --test --test-concurrency=1 "$f" 2>&1 | sed 's/\x1b\[[0-9;]*m//g')
  code=$?
  p=$(echo "$out" | grep -aoE "^ℹ pass [0-9]+" | grep -oE "[0-9]+"); fl=$(echo "$out" | grep -aoE "^ℹ fail [0-9]+" | grep -oE "[0-9]+")
  [ -z "$p" ] && { p=$(echo "$out" | grep -aoE "^[0-9]+ passed, [0-9]+ failed" | tail -1); }
  echo "FILE $f :: pass=${p} fail=${fl}"
  echo "$out" | grep -aE "^✖|FAIL " | head -8
done
