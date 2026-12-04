@echo off
rem n23-run.cmd (pane E, the N2-3 run, packet item 6; LOCAL: it reads the track id from the environment, never names it).
rem One AI car, the player parked in box 0, 1 lap, on HIS INSTALLED N2-3, which is never placed or edited: P's profile and A's pit line
rem go into the placed car's data/ as scratch lines, and the spawn gate judges them. His track folder is hashed before and after.
rem D693's cycle (d693-air.tmpl.cmd) with L's paths: the harness from the clone at d1f972f in C:\consonance-scratch\e-n23\repo, AC and
rem his Documents from roots286.js (machine L).
rem Required in the environment, or the script stops at step 0:
rem   E286_N23_ID       the track's folder name (from the local key)
rem   E286_N23_PROFILE  P's profile CSV (x, y, z columns)
rem   E286_N23_PIT      A's pit line CSV (x, y, z columns)
rem   E286_N23_CAR      B's staged car folder (its folder name is the model, b_d691_t180_ai)
rem   E286_N23_RUN      a new run folder name under C:\consonance-scratch\e-n23\runs (the snapshot refuses a used one)
rem   E286_N23_DRY=1    the DRY form: the copies of his AC settings and Documents under e-n23\dry, launch286 --dry, AC not started.
rem                     Without it this is the real run: his own AC and Documents, ONE launch. Only on the chair's relay.
set T=C:\consonance-scratch\e-n23\repo\harness
set S=C:\consonance-scratch\e-n23
set R=%S%\runs\%E286_N23_RUN%
set O=%S%\runs\%E286_N23_RUN%.out
set PLACE_REFUSED=
if not exist %S%\runs mkdir %S%\runs
echo == 0 the settings, and acs.exe and Content Manager before (either one running stops the script here) > %O%
for %%V in (E286_N23_ID E286_N23_PROFILE E286_N23_PIT E286_N23_CAR E286_N23_RUN) do if not defined %%V (echo REFUSED: %%V is not set >> %O% & goto refused)
if exist %R% (echo REFUSED: the run folder exists >> %O% & goto refused)
tasklist /fo csv /nh | findstr /i /c:"\"acs.exe\"" /c:"\"Content Manager.exe\"" >nul && (echo REFUSED: acs.exe or Content Manager runs >> %O% & goto refused)
if "%E286_N23_DRY%"=="1" goto dryroots
set ROOTS=
set DRY=
set TF=C:\Program Files (x86)\Steam\steamapps\common\assettocorsa\content\tracks\%E286_N23_ID%
goto roots
:dryroots
set ROOTS=--ac %S%\dry\ac --doc %S%\dry\doc
set DRY=--dry
set TF=%S%\dry\ac\content\tracks\%E286_N23_ID%
:roots
echo form: %DRY% %ROOTS% >> %O%
echo == 0b his track folder, hashed before >> %O%
node %T%\tools\d693\trackhash.js hash "%TF%" %S%\runs\%E286_N23_RUN%-track-before.json >> %O% 2>&1
if errorlevel 1 goto end
echo == 0c the scratch lines' hashes >> %O%
certutil -hashfile "%E286_N23_PROFILE%" SHA256 >> %O% 2>&1
certutil -hashfile "%E286_N23_PIT%" SHA256 >> %O% 2>&1
echo == 0d the app's run settings, written for this run folder (CAP_S 900: a choice for one 32 km lap, not a measurement) >> %O%
set RF=%R:\=/%
> %R%.run.ini echo [RUN]
>> %R%.run.ini echo ID=E_N23_%E286_N23_RUN%
>> %R%.run.ini echo DRIVER=E N23 AI
>> %R%.run.ini echo OUT_DIR=%RF%/rec
>> %R%.run.ini echo LAPS=1
>> %R%.run.ini echo CAP_S=900
>> %R%.run.ini echo STALL_S=30
type %R%.run.ini >> %O%
echo == 1 snapshot >> %O%
node %T%\tools\place286.js snapshot %R% %ROOTS% >> %O% 2>&1
if errorlevel 1 goto end
echo == 2 place (the spawn gate first, on the scratch lines; no track is placed) >> %O%
node %T%\tools\place286.js place %R% %ROOTS% --app %T%\harness\e_l286_harness --car "%E286_N23_CAR%" --scratch-profile "%E286_N23_PROFILE%" --scratch-pit "%E286_N23_PIT%" --run-ini %R%.run.ini --race "car1=b_d691_t180_ai,skin1=default,driver=E N23 AI,laps=1,level=90,box=0,ai=1,track=%E286_N23_ID%,layout=" --windowed 1280x720 >> %O% 2>&1
if errorlevel 1 (set PLACE_REFUSED=1& goto restore)
echo == 3 while placed (must NOT be the same) >> %O%
node %T%\tools\place286.js verify %R% %ROOTS% >> %O% 2>&1
echo == 4 launch, ONCE (the guard, the gate on the scratch lines, acs.exe, then the spawn check and the contact verdict on the record) >> %O%
node %T%\tools\launch286.js %DRY% %ROOTS% --scratch-profile "%E286_N23_PROFILE%" --scratch-pit "%E286_N23_PIT%" --spawn-check %R%\rec >> %O% 2>&1
echo launch exit %ERRORLEVEL% >> %O%
:restore
echo == 5 restore, then compare (must be the same) >> %O%
node %T%\tools\place286.js restore %R% %ROOTS% >> %O% 2>&1
echo == 6 his track folder, hashed after (must be byte-equal to before) >> %O%
node %T%\tools\d693\trackhash.js hash "%TF%" %S%\runs\%E286_N23_RUN%-track-after.json >> %O% 2>&1
node %T%\tools\d693\trackhash.js compare %S%\runs\%E286_N23_RUN%-track-before.json %S%\runs\%E286_N23_RUN%-track-after.json >> %O% 2>&1
:end
set EC=%ERRORLEVEL%
if defined PLACE_REFUSED (echo place REFUSED: nothing was launched >> %O%& set EC=5)
echo exit %EC% >> %O%
exit /b %EC%
:refused
echo exit 2 >> %O%
exit /b 2
