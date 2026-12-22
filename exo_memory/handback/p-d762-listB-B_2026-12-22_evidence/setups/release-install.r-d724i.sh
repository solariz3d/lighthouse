#!/bin/bash
# D724 install (R, D): ONE install of the built t180 main 4c023bd through scripts/install-local.ps1, then the read-back.
O=/c/consonance-scratch/r-d724i; L=$O/install.times
cd $O/wt || exit 9
n() { tasklist //FI "IMAGENAME eq $1" //NH | grep -ci "$1"; }
cm() { powershell -NoProfile -Command "@(Get-Process | Where-Object { \$_.ProcessName -like 'Content Manager*' }).Count"; }
a=$(n t180-track-builder.exe); b=$(n acs.exe); c=$(cm | tr -d '\r')
echo "before $(date -u +%FT%TZ): t180 $a acs $b CM $c" > $L
[ "$a$b$c" = "000" ] || { echo "REFUSED: one is running" >> $L; exit 3; }
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install-local.ps1 -Tag d724-4c023bd-r -Installer 'C:\consonance-scratch\r-d724i\target\release\bundle\nsis\T-180 Track Builder_0.5.0_x64-setup.exe' -Built 'C:\consonance-scratch\r-d724i\target\release\t180-track-builder.exe' -WaitSec 60 > $O/install.txt 2>&1; irc=$?
echo "install end $(date -u +%FT%TZ) rc=$irc" >> $L
echo "after: t180 $(n t180-track-builder.exe) acs $(n acs.exe) CM $(cm | tr -d '\r')" >> $L
powershell -NoProfile -Command "\$d=Join-Path \$env:LOCALAPPDATA 'T-180 Track Builder'; \$e=Join-Path \$d 't180-track-builder.exe'; \$i=Get-Item \$e; 'installed sha256 ' + (Get-FileHash \$e -Algorithm SHA256).Hash + ' len ' + \$i.Length + ' ver ' + \$i.VersionInfo.ProductVersion; \$b=Join-Path \$d 't180-track-builder.exe.before-d724-4c023bd-r'; 'backup ' + (Split-Path -Leaf \$b) + ' sha256 ' + (Get-FileHash \$b -Algorithm SHA256).Hash" >> $L 2>&1
echo done >> $L
