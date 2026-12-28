#!/bin/bash
# real.sh <out> <steps>: join.exe on a hidden desktop, with the stand-in game. Not while his builder or the game is open
Z=Z:/consonance/c-d985; mkdir -p $1
his=$(powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='t180-track-builder.exe' or Name='acs.exe'\" | Where-Object { -not (\$_.ExecutablePath -like 'C:\consonance-scratch\*') -and -not (\$_.ExecutablePath -like 'Z:\consonance\*') } | ForEach-Object { \$_.Name }") || { echo "could not look"; exit 5; }
[ -n "$his" ] && { echo "HIS IS OPEN: $his: not started"; exit 5; }
powershell -NoProfile -ExecutionPolicy Bypass -File C:/consonance-scratch/o-d904-out/hidden.ps1 440 "\"C:\\Program Files\\nodejs\\node.exe\" $Z/real.cjs $Z/join.exe $1 $2 fresh" > $1/hidden.log 2>&1; r=$?
echo "exit $r"; tail -3 $1/hidden.log; cut -c1-330 $1/log.txt; exit $r
