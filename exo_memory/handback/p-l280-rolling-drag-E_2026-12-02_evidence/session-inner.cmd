@echo off
rem session-inner.cmd: the registered L280 session: D642 row 1 alone, 2406936 (A) and l280-rolling-drag (B) interleaved A B, 8 each
for %%i in (1 2 3 4 5 6 7 8) do (
  echo == A 2406936 %%i
  node --test --test-reporter=tap --test-name-pattern "back toward level" C:\Consonance\t180-wt-e-l280-base\app\test\core-extra-bank-drag-cost.test.js 2>&1 | findstr /R /C:"^ok" /C:"^not ok" /C:"^# rolling"
  echo == B l280 %%i
  node --test --test-reporter=tap --test-name-pattern "back toward level" C:\Consonance\t180-wt-e-l280\app\test\core-extra-bank-drag-cost.test.js 2>&1 | findstr /R /C:"^ok" /C:"^not ok" /C:"^# rolling"
)
