#!/bin/sh
# O L365 §redesign: read the export with A's reader, score it on tests 1-6 against A's 11 real layouts (scratch; A's files copied, not linked)
set -e
cd "$(dirname "$0")"
READ_PROFILE=1 node tools/read_track.cjs ../export/t180b_showroom_circuit 8595.6 33 > reads/showroom_circuit_r2.read.json 2> reads/showroom_circuit_r2.read.err
node score.cjs reads showroom_circuit_r2 C:/consonance-scratch/a-l365/wt/src/doc/corpus.json "Showroom Circuit (redesign)" scoreall.out > score_r2.out
echo done
