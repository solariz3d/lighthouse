#!/bin/bash
# the one opening, at GO only. Each check stops it. "look": the checks alone, nothing opened
cd /c/consonance-scratch/e-l405-rec || exit 2
T=C:/Consonance/lighthouse/consonance/tools
say() { echo "$(date +%H:%M:%S) $*"; }
clear_() { tasklist //FO CSV //NH > /tmp/tl.txt; if grep -iE '^"(acs|AssettoCorsa|Content Manager|t180-track-builder)\.exe"' /tmp/tl.txt; then say "STOP: open already"; return 1; fi; }
steam_() { grep -qi '^"steam\.exe"' /tmp/tl.txt || { say "STOP: Steam is not running, and the game does not start without it"; return 1; }; }
free_() { G=$(powershell -NoProfile -Command "[math]::Floor((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)"); say "free memory: $G GB"; [ "$G" -ge 10 ] || { say "STOP: under 10 GB"; return 1; }; }
clear_ && free_ && steam_ || exit 1
if [ "$1" = look ]; then node $T/heavy-run.js --status; exit 0; fi
DOCS="C:/Users/zackn/OneDrive/Documents/Assetto Corsa"; OUT=C:/consonance-scratch/e-l412-out/opened; mkdir -p $OUT
[ -e $OUT/ONCE ] && { say "STOP: it was opened once already"; exit 1; }
node $T/heavy-run.js --run --exclusive --timing --cmd "E: the L412 trial in Assetto, one opening" -- bash C:/consonance-scratch/e-l412-out/inside.sh "$DOCS" "$OUT"
