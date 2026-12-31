#!/bin/bash
# go1.sh <drive>: the looks before a drive, then its launcher, once
cd C:/consonance-scratch/e-l420-out
[ $(date +%H%M) -le 0630 ] || { echo "NOT STARTED: past 06:30"; exit 1; }
test ! -e /c/Consonance/data/heavy-run.hold || { echo "NOT STARTED: hold"; exit 1; }
tasklist | grep -iE '^(acs|AssettoCorsa|Content Manager|acmanager)' && { echo "NOT STARTED: the game or its manager is open"; exit 1; }
date; bash drive$1.go.sh 2>&1 | tail -8; date
cat drive$1/runs/*/done.json | head -c 1500
