#!/bin/bash
# pairs.sh: before beside after, and day beside night, each half 1280 wide with a white line between
cd /c/consonance-scratch/c-l405-out/gooseneck && mkdir -p pairs
pair() { ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "[0]scale=1280:-2,pad=iw+12:ih:0:0:white[a];[1]scale=1280:-2[b];[a][b]hstack" -q:v 3 "pairs/$3.jpg" && echo "$3"; }
for n in 0_above 1_bend 2_gate; do pair before/${n}_day.jpg now/${n}_day.jpg $n & done; for n in 2_gate 3_boat 5_plane; do pair now/${n}_day.jpg now/${n}_night.jpg ${n}_day_night & done; wait
