O=C:/consonance-scratch/e-d856-out; T="node $O/trial.cjs --exe $O/exe/new.exe"
for k in off on on off on off; do $T --name open_$k --folder $O/run-$k --store $k --places no; done
for k in on off; do $T --name lost_$k --folder $O/run-$k --store $k --places no --lose desert; done
