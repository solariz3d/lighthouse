#!/bin/bash
# the one timing, alone: the new build with the ways by turns and a profile, then the old build once
[ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] || { echo "PART no hold"; exit 1; }
S=C:/consonance-scratch; O=$S/e-d962-out; B=$S/e-d797-seams-rec/consonance/benches/world/frame-times/slowwhat.js; AC=G:/SteamLibrary/steamapps/common/assettocorsa
export CONSONANCE_PUPPETEER=$S/.tools/node_modules/puppeteer-core NO_COLOR=1; unset FORCE_COLOR
quiet() { node $S/r-d864-out/quiet.cjs --ask > /dev/null || { echo "PART VOID $(date +%T): one of the keeper's programs is open"; exit 3; }; }
[ "$(git -C $S/r-d934-join rev-parse --short=8 HEAD)" = 5e250af5 ] && [ "$(git -C $S/r-d902-t180 rev-parse --short=8 HEAD)" = 7ed27776 ] || { echo "PART another tree"; exit 1; }
V="hub;up the drive, through the Ring;along the long pool"
quiet; echo "BEGIN $(date +%T)"; timeout 330 node $B --hub $S/r-d934-join --out $O --cars-from $AC --name new --profile yes --only "$V" --ways "16;23;none;off;16" --end 320; echo "PART new rc $? $(date +%T)"
quiet; timeout 190 node $B --hub $S/r-d902-t180 --out $O --cars-from $AC --name old --only "$V" --ways "checkout;checkout" --end 180; echo "PART old rc $? $(date +%T)"
