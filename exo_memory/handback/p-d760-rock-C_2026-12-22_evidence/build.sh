#!/bin/bash
# build.sh <area> <script> ... : one area's files, only when no timing hold stands (waits for it)
H=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js
until node $H --status >/dev/null 2>&1; do sleep 10; done
cd C:/consonance-scratch/c-d760-rock && HUB_DOWNLOADS=G:/consonance-temp/d760/rock/dl node tools/hub-assets.cjs "$@" 2>&1 | tail -8
