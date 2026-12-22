# L370 piece 4 (pane C): the touched Rust modules, BelowNormal, into one output file. Arg 1: the label (red / green).
param([string]$label = "run", [string]$tree = "C:\consonance-scratch\c-l370\wt")
$env:CARGO_TARGET_DIR = "C:\consonance-scratch\.build\C"
$out = "C:\consonance-scratch\c-l370\cargo-$label.txt"
Set-Location "$tree\consonance\src-tauri"
$p = Start-Process -FilePath "C:\Users\nname\.cargo\bin\cargo.exe" -ArgumentList @("test", "--bin", "consonance", "--", "l370", "cut_at_handback", "lap_holders", "chain_state", "the_packet_is", "row5_", "fanout_collect", "retire", "harmonia") `
  -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
$null = $p.Handle
$p.PriorityClass = [System.Diagnostics.ProcessPriorityClass]::BelowNormal
$p.WaitForExit()
"exit $($p.ExitCode)" | Out-File -Append -Encoding utf8 $out
exit $p.ExitCode
