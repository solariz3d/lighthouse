#!/bin/bash
# inside the hold: look once more, then open it once
DOCS="$1"; OUT="$2"; cd /c/consonance-scratch/e-l405-rec || exit 2
tasklist //FO CSV //NH > /tmp/tl2.txt; if grep -iE '^"(acs|AssettoCorsa|Content Manager|t180-track-builder)\.exe"' /tmp/tl2.txt; then echo "STOP: he has opened something meanwhile"; exit 1; fi
[ -n "$DRY" ] || grep -qi '^"steam\.exe"' /tmp/tl2.txt || { echo "STOP: no Steam"; exit 1; }
G=$(powershell -NoProfile -Command "[math]::Floor((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1MB)"); echo "free memory inside the hold: $G GB"; [ "$G" -ge 10 ] || [ -n "$DRY" ] || { echo "STOP: under 10 GB"; exit 1; }
sums() { ( cd "$DOCS/cfg" && find . -type f -print0 | sort -z | xargs -0 sha1sum ); }
[ -n "$DRY" ] || date > "$OUT/ONCE"; sums > "$OUT/cfg_before.txt"
node C:/consonance-scratch/e-l412-out/maker/watch.js ${DRY:-1200} "$OUT/logtimes.json" & W=$!
${DRY:+echo} node consonance/benches/bench.js use in-assetto --seat E --list C:/consonance-scratch/e-l412-out/visit.json --documents "$DOCS" --visit-limit 20 --out "$OUT/visit" > "$OUT/visit.log" 2>&1; R=$?
touch "$OUT/logtimes.json.stop"; wait $W; sums > "$OUT/cfg_after.txt"; cmp "$OUT/cfg_before.txt" "$OUT/cfg_after.txt" && echo "his settings: the same as before, $(wc -l < "$OUT/cfg_after.txt") files"; tail -40 "$OUT/visit.log"; exit $R
