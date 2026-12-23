#!/bin/bash
# sheet.sh <out.jpg> <cols> <width> <pictures...>
out=$1; cols=$2; w=$3; shift 3; n=$#; in=(); f=""; lay=""; h=$((w*9/16)); i=0
for p in "$@"; do in+=(-i "$p"); f+="[$i]scale=$w:$h[v$i];"; lay+="${lay:+|}$(( (i%cols)*w ))_$(( (i/cols)*h ))"; i=$((i+1)); done
v=""; for ((k=0;k<n;k++)); do v+="[v$k]"; done
if [ $n -eq 1 ]; then ffmpeg -v error -y "${in[@]}" -vf scale=$w:$h -q:v 3 "$out"; else ffmpeg -v error -y "${in[@]}" -filter_complex "${f}${v}xstack=inputs=$n:layout=$lay:fill=black" -q:v 3 "$out"; fi
