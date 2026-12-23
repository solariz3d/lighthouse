#!/bin/bash
# bash s.sh <tag> <shots> [clock]   stills of the plant alone, 3 cars; stand-ins for shapes not made yet
cd C:/consonance-scratch/o-d760-power-ev && STANDIN=1 ONLY=nuclear node look.cjs C:/consonance-scratch/o-d760-power G:/consonance-temp/d760/power/stills/$1 $2 --clock ${3:-noon} --cars 3 --scale 1 2>&1 | grep -vE 'powerPreference|iridescence' | cut -c1-900
