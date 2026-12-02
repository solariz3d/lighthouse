@echo off
for %%i in (1 2) do (
  echo == base %%i
  node --test --test-reporter=tap --test-name-pattern "row 3:|row 8:" C:\Consonance\t180-wt-e-l280-base\app\test\drag-frame.test.js 2>&1 | findstr /R /C:"^ok" /C:"^not ok" /C:"error:" /C:"p95"
  echo == branch %%i
  node --test --test-reporter=tap --test-name-pattern "row 3:|row 8:" C:\Consonance\t180-wt-e-l280\app\test\drag-frame.test.js 2>&1 | findstr /R /C:"^ok" /C:"^not ok" /C:"error:" /C:"p95"
)
