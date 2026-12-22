# L370 piece 5 (pane C): the premise mutants, BelowNormal (the harness takes its own heavy-run hold), into one output file.
$out = "C:\consonance-scratch\c-l370\mut-premise.txt"
Set-Location "C:\Users\nname\Desktop\lighthouse"
$p = Start-Process -FilePath "node" -ArgumentList @("consonance/tools/mutant-harness.js", "C:/consonance-scratch/c-l370/premise.mutants.js") `
  -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
$null = $p.Handle
$p.PriorityClass = [System.Diagnostics.ProcessPriorityClass]::BelowNormal
$p.WaitForExit()
"exit $($p.ExitCode)" | Out-File -Append -Encoding utf8 $out
exit $p.ExitCode
