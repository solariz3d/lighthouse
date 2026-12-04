@echo off
rem n23-dry.cmd (pane E): the N2-3 cycle DRY, on COPIES: a stand-in AC folder (a copy of his settings files, his cache and the installed
rem N2-3 folder) and a copy of his Documents; the stand-in car and STAND-IN scratch lines (not P's or A's); a simulated run between place
rem and restore stands in for what AC does to his files; the launcher with --dry (the guard and the gate; acs.exe is NOT started).
rem The track id comes from the local key through E286_N23_ID; it is never written into this file.
set T=C:\consonance-scratch\e-n23\repo\harness
set S=C:\consonance-scratch\e-n23
set R=%S%\runs\n23-dry2
set AC=%S%\dry\ac
set DOC=%S%\dry\doc
set O=%S%\runs\n23-dry2.out
if "%E286_N23_ID%"=="" (echo no E286_N23_ID & exit /b 2)
if not exist %S%\runs mkdir %S%\runs
echo == 1 snapshot (the copies) > %O%
node %T%\tools\place286.js snapshot %R% --ac %AC% --doc %DOC% >> %O% 2>&1
if errorlevel 1 goto end
echo == 2 place (the spawn gate first), scratch lines into the car's data/ >> %O%
node %T%\tools\place286.js place %R% --ac %AC% --doc %DOC% --app %T%\harness\e_l286_harness --car %T%\standin\e_l286_dryrun_car --scratch-profile %S%\lines\profile_far.csv --scratch-pit %S%\lines\pit_far.csv --run-ini %S%\work\n23-dry2.run.ini --race "car1=e_l286_dryrun_car,skin1=default,driver=E N23 AI,laps=1,level=55,ai=1,box=0,track=%E286_N23_ID%,layout=" --windowed 1280x720 >> %O% 2>&1
if errorlevel 1 goto restore
echo == 3 while placed (must NOT be the same) >> %O%
node %T%\tools\place286.js verify %R% --ac %AC% --doc %DOC% >> %O% 2>&1
echo == 4 launch, DRY (the guard and the gate on the copy's race.ini; AC is not started) >> %O%
node %T%\tools\launch286.js --dry --ac %AC% --doc %DOC% --scratch-profile %AC%\content\cars\e_l286_dryrun_car\data\t180_profile_%E286_N23_ID%.csv --scratch-pit %AC%\content\cars\e_l286_dryrun_car\data\t180_pit_%E286_N23_ID%.csv --spawn-check %R%\rec >> %O% 2>&1
echo == 5 the simulated run (on the copies) >> %O%
node %S%\work\simrun.js %AC% %DOC% >> %O% 2>&1
:restore
echo == 6 restore, then compare (must be the same) >> %O%
node %T%\tools\place286.js restore %R% --ac %AC% --doc %DOC% >> %O% 2>&1
:end
echo exit %ERRORLEVEL% >> %O%
