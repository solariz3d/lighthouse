#!/bin/bash
# bash build.sh <area> <script>: one build at a time in this worktree
L=C:/consonance-scratch/o-d760-power-ev/build.lock
for i in $(seq 1 180); do mkdir "$L" 2>/dev/null && break; sleep 1; [ $i = 180 ] && { echo "still waiting for another build after 3 minutes"; exit 1; }; done
trap 'rmdir "$L"' EXIT
bash C:/consonance-scratch/o-d760-power-ev/clear.sh || exit 1
cd C:/consonance-scratch/o-d760-power && HUB_DOWNLOADS=G:/consonance-temp/d760/power/dl node tools/hub-assets.cjs "$1" "$2"
