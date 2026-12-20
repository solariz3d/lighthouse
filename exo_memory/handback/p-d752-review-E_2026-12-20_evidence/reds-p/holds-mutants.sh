# E's varied mutants on install.ps1's Hold branch (:669) and the DRIFT branch below it, run in E's own detached checkout of d752-reds-p-P.
# Each mutant edits the checkout's install.ps1 (mkRepo copies it), runs only the D745 row, then restores the file with git checkout.
cd C:/consonance-scratch/e-d752-chk-redsp || exit 9
F=dev/shell/install.ps1
trap 'git checkout -- $F' EXIT
run() { echo "### $1"; node --test --test-name-pattern "D745" dev/shell/install-holds.test.js 2>&1 | grep -E "^ℹ (pass|fail)|HOLD +dispatch|DRIFT +dispatch|a bare run on L|is no two-way|AssertionError" | head -6; git checkout -- $F; }
echo "control:"; run "control (unmutated)"
sed -i 's/} elseif (\$f.Hold -is \[bool\] -and \$f.Hold) {/} elseif ($f.Hold) {/' $F; git diff --stat -- $F | tail -1; run "M1 (P's): revert :669 to elseif (\$f.Hold)"
sed -i 's/} elseif (\$f.Hold -is \[bool\] -and \$f.Hold) {/} elseif ($f.Hold -is [bool] -or $f.Hold) {/' $F; git diff --stat -- $F | tail -1; run "M2: -and becomes -or at :669"
sed -i 's/} elseif (\$f.Hold -is \[bool\] -and \$f.Hold) {/} elseif ($f.Hold -is [string] -or ($f.Hold -is [bool] -and $f.Hold)) {/' $F; git diff --stat -- $F | tail -1; run "M3: a string Hold is taken as a conflict explicitly"
perl -0pi -e 's/(\$dstDir = Split-Path -Parent \$dst\n    if \(\$dstDir -and -not \(Test-Path \$dstDir\)\) \{ New-Item -ItemType Directory -Force -Path \$dstDir \| Out-Null \}\n    )Copy-Item \$src \$dst -Force/$1# M4 no copy/' $F; git diff --stat -- $F | tail -1; run "M4: the bare-run DRIFT branch (after :669) no longer copies"
perl -0pi -e 's/(\} elseif \(\$Check\) \{\n    Write-Host \("DRIFT    \{0\}" -f \$f.To\) -ForegroundColor Yellow\n)/$1    Copy-Item \$src \$dst -Force\n/' $F; git diff --stat -- $F | tail -1; run "M5: -Check's DRIFT branch writes the copy"
