#!/bin/bash
# pane C, L279 read: C3, the export as files on both trees
cd "$(dirname "$0")"
FX=mine:flat,mine:cupturn,mine:climbturn,his:12,his:14,his:15,his:12:slope=0,his:14:slope=0,his:15:slope=25,his:3,his:5,his:6,his:7,his:8,his:9,his:10,his:11,his:13,his:16,his:4,his:3:slope=0,his:2
for t in base tip; do node exp.js /c/Users/zackn/AppData/Local/Temp/c-l279r-$t $t ./out $FX > exp_$t.jsonl 2> exp_$t.err; done
echo done
