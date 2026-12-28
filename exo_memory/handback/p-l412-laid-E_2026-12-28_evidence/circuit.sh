#!/bin/bash
# the race circuit alone, written with its shapes once, laid in, and held against the old world. An error ends it and is said
set -o pipefail; L=C:/consonance-scratch/e-l412-out/laid; O=$L/circuit; cd C:/consonance-scratch/e-l412-laid
[ -f C:/consonance-scratch/STOP ] && { echo STOP; exit 9; }
rm -rf $L/circuit; NEED=${NEED:-6} node --no-warnings --max-old-space-size=6000 $L/try.cjs $O place_circuit '{}' '' > $L/circuit_write.txt 2>&1; c=$?; echo "write ended $c"; tail -3 $L/circuit_write.txt | cut -c1-900; [ $c -eq 0 ] || exit $c
mkdir -p $O/extension; printf '[A]\r\n' > $O/extension/ext_config.ini; node tools/world-shapes.cjs $O || exit 7
exec bash $L/circuit2.sh
