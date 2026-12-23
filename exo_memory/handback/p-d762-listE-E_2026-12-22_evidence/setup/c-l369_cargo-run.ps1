# L369 Harmonia (pane C): the touched Rust modules, BelowNormal, into one output file. Arg 1: the label (red / green / trial).
param([string]$label = "run", [string]$tree = "C:\consonance-scratch\c-l369\wt")
$env:CARGO_TARGET_DIR = "C:\consonance-scratch\.build\C"
$out = "C:\consonance-scratch\c-l369\cargo-$label.txt"
Set-Location "$tree\consonance\src-tauri"
$p = Start-Process -FilePath "C:\Users\nname\.cargo\bin\cargo.exe" -ArgumentList @("test", "--bin", "consonance", "--", "harmonia", "address_table", "addressable_seat", "workchain_row", "third_place", "lap_holders", "mcp::tests::", "fanout_collect", "retire") `
  -NoNewWindow -PassThru -RedirectStandardOutput $out -RedirectStandardError "$out.err"
$null = $p.Handle
$p.PriorityClass = [System.Diagnostics.ProcessPriorityClass]::BelowNormal
$p.WaitForExit()
"exit $($p.ExitCode)" | Out-File -Append -Encoding utf8 $out
exit $p.ExitCode
