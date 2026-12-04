@echo off
rem ls2-run.cmd (pane E, L-S2, packet L292 items 5-6; LOCAL: it reads the track id and layout from the environment, never names them).
rem n23-run.cmd with L-S2's folder (C:\consonance-scratch\e-ls2), its layout, the cap from the environment, and the simulated run in
rem the DRY form. One AI car, the player in box 0, a RACE session (back from practice by the chair 04:38; the app ends the run at car 1's
rem first lap, the cap or a stall), on HIS INSTALLED L-S2, which is never placed or edited: P's profile and
rem A's pit line go into the placed car's data/ as scratch lines (t180_<kind>_<track>__<layout>.csv), and the spawn gate judges them.
rem His track folder is hashed before and after.
rem Required in the environment, or the script stops at step 0:
rem   E286_LS2_ID       the track's folder name (from the local key)
rem   E286_LS2_LAYOUT   the layout (from the local key)
rem   E286_LS2_PROFILE  P's profile CSV (x, y, z columns)
rem   E286_LS2_PIT      A's pit line CSV (x, y, z columns)
rem   E286_LS2_CAR      B's staged car folder (its folder name is the model, b_d691_t180_ai)
rem   E286_LS2_RUN      a new run folder name under C:\consonance-scratch\e-ls2\runs (the snapshot refuses a used one)
rem Optional:
rem   E286_LS2_CAP      CAP_S, seconds from load until the app ends the session (default 900; the check launch sets 30)
rem   E286_LS2_DRY=1    the DRY form: the copies of his AC settings and Documents under e-ls2\dry, launch286 --dry, AC not started,
rem                     then simrun.js stands in for what AC does to the copies. Without it this is a real launch: his own AC and
rem                     Documents, ONCE. Only on the chair's relay.
rem   E286_LS2_CAR0=driven  he drives car 0 during the run (L292 "Ruled 03:2x (2)"): run.ini gets CAR0=driven, so the app logs a contact
rem                     between car 0 and another car instead of ending the run on it. Unset is parked (the abort, as in every run
rem                     before); any other value stops the script at step 0. In the DRY form simrun.js also writes what a lap of his writes.
rem   E286_LS2_WINDOWED=none  his video.ini is left as it is (no --windowed); unset is the 1280x720 window of every run before; any
rem                     other value stops the script at step 0.
set T=C:\consonance-scratch\e-ls2\repo\harness
set S=C:\consonance-scratch\e-ls2
set R=%S%\runs\%E286_LS2_RUN%
set O=%S%\runs\%E286_LS2_RUN%.out
set PLACE_REFUSED=
if not exist %S%\runs mkdir %S%\runs
echo == 0 the settings, and acs.exe and Content Manager before (either one running stops the script here) > %O%
for %%V in (E286_LS2_ID E286_LS2_LAYOUT E286_LS2_PROFILE E286_LS2_PIT E286_LS2_CAR E286_LS2_RUN) do if not defined %%V (echo REFUSED: %%V is not set >> %O% & goto refused)
if exist %R% (echo REFUSED: the run folder exists >> %O% & goto refused)
tasklist /fo csv /nh | findstr /i /c:"\"acs.exe\"" /c:"\"Content Manager.exe\"" >nul && (echo REFUSED: acs.exe or Content Manager runs >> %O% & goto refused)
set CAP=900
if defined E286_LS2_CAP set CAP=%E286_LS2_CAP%
set CAR0=parked
if defined E286_LS2_CAR0 if not "%E286_LS2_CAR0%"=="driven" (echo REFUSED: E286_LS2_CAR0 is "%E286_LS2_CAR0%": only driven, or unset for parked >> %O% & goto refused)
if "%E286_LS2_CAR0%"=="driven" set CAR0=driven
set WIN=--windowed 1280x720
if defined E286_LS2_WINDOWED if not "%E286_LS2_WINDOWED%"=="none" (echo REFUSED: E286_LS2_WINDOWED is "%E286_LS2_WINDOWED%": only none, or unset for 1280x720 >> %O% & goto refused)
if "%E286_LS2_WINDOWED%"=="none" set WIN=
echo car 0: %CAR0%; window: %WIN% >> %O%
if "%E286_LS2_DRY%"=="1" goto dryroots
set ROOTS=
set DRY=
set TF=C:\Program Files (x86)\Steam\steamapps\common\assettocorsa\content\tracks\%E286_LS2_ID%
goto roots
:dryroots
set ROOTS=--ac %S%\dry\ac --doc %S%\dry\doc
set DRY=--dry
set TF=%S%\dry\ac\content\tracks\%E286_LS2_ID%
:roots
echo form: %DRY% %ROOTS% >> %O%
echo == 0b his track folder, hashed before >> %O%
node %T%\tools\d693\trackhash.js hash "%TF%" %S%\runs\%E286_LS2_RUN%-track-before.json >> %O% 2>&1
if errorlevel 1 goto end
echo == 0c the scratch lines' hashes >> %O%
certutil -hashfile "%E286_LS2_PROFILE%" SHA256 >> %O% 2>&1
certutil -hashfile "%E286_LS2_PIT%" SHA256 >> %O% 2>&1
echo == 0d the app's run settings, written for this run folder (CAP_S %CAP%: 900 for a run, a choice, not a measurement; 30 for the check launch) >> %O%
set RF=%R:\=/%
> %R%.run.ini echo [RUN]
>> %R%.run.ini echo ID=E_LS2_%E286_LS2_RUN%
>> %R%.run.ini echo DRIVER=E LS2 AI
>> %R%.run.ini echo OUT_DIR=%RF%/rec
>> %R%.run.ini echo LAPS=1
>> %R%.run.ini echo CAP_S=%CAP%
>> %R%.run.ini echo STALL_S=30
if "%CAR0%"=="driven" >> %R%.run.ini echo CAR0=driven
type %R%.run.ini >> %O%
echo == 1 snapshot >> %O%
node %T%\tools\place286.js snapshot %R% %ROOTS% >> %O% 2>&1
if errorlevel 1 goto end
echo == 2 place (the spawn gate first, on the scratch lines; no track is placed) >> %O%
node %T%\tools\place286.js place %R% %ROOTS% --app %T%\harness\e_l286_harness --car "%E286_LS2_CAR%" --scratch-profile "%E286_LS2_PROFILE%" --scratch-pit "%E286_LS2_PIT%" --run-ini %R%.run.ini --race "car1=b_d691_t180_ai,skin1=default,driver=E LS2 AI,laps=1,level=90,box=0,ai=1,session=race,track=%E286_LS2_ID%,layout=%E286_LS2_LAYOUT%" %WIN% >> %O% 2>&1
if errorlevel 1 (set PLACE_REFUSED=1& goto restore)
echo == 2b the session race.ini now holds (a race, the chair 04:38) >> %O%
node %S%\work\session.js %ROOTS% >> %O% 2>&1
echo == 3 while placed (must NOT be the same) >> %O%
node %T%\tools\place286.js verify %R% %ROOTS% >> %O% 2>&1
echo == 4 launch, ONCE (the guard, the gate on the scratch lines, acs.exe, then the spawn check and the contact verdict on the record) >> %O%
node %T%\tools\launch286.js %DRY% %ROOTS% --scratch-profile "%E286_LS2_PROFILE%" --scratch-pit "%E286_LS2_PIT%" --spawn-check %R%\rec >> %O% 2>&1
echo launch exit %ERRORLEVEL% >> %O%
if not "%E286_LS2_DRY%"=="1" goto restore
echo == 4b DRY only: the simulated run on the copies (what AC does to his files) >> %O%
node %S%\work\simrun.js %S%\dry\ac %S%\dry\doc %CAR0% >> %O% 2>&1
:restore
echo == 5 restore, then compare (must be the same) >> %O%
node %T%\tools\place286.js restore %R% %ROOTS% >> %O% 2>&1
echo == 6 his track folder, hashed after (must be byte-equal to before) >> %O%
node %T%\tools\d693\trackhash.js hash "%TF%" %S%\runs\%E286_LS2_RUN%-track-after.json >> %O% 2>&1
node %T%\tools\d693\trackhash.js compare %S%\runs\%E286_LS2_RUN%-track-before.json %S%\runs\%E286_LS2_RUN%-track-after.json >> %O% 2>&1
:end
set EC=%ERRORLEVEL%
if defined PLACE_REFUSED (echo place REFUSED: nothing was launched >> %O%& set EC=5)
echo exit %EC% >> %O%
exit /b %EC%
:refused
echo exit 2 >> %O%
exit /b 2
