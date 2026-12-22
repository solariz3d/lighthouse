#!/bin/bash
# B D758 read2: two whole-bin runs on A's tip c704b469c, one after the other.
cd C:/Users/nname/Desktop/lighthouse || exit 9
T=C:/consonance-scratch/b-d758-read2-m
H=C:/consonance-scratch/b-d758-read-ev/mut758b.js
O=C:/consonance-scratch/b-d758-read2-ev
TOGETHER=1 node consonance/tools/heavy-run.js --run --priority belownormal --cmd "B D758 read2: whole bin, B1+B2b+B7+B8 on A's tip" -- "C:/Program Files/nodejs/node.exe" $H $T $O B1 B2b B7 B8 > $O/run1.txt 2>&1
echo "rc=$?" >> $O/run1.txt
TOGETHER=1 node consonance/tools/heavy-run.js --run --priority belownormal --cmd "B D758 read2: whole bin, B4 alone on A's tip" -- "C:/Program Files/nodejs/node.exe" $H $T $O B4 > $O/run2.txt 2>&1
echo "rc=$?" >> $O/run2.txt
