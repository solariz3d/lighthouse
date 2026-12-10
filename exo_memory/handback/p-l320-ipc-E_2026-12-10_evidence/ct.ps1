# ct.ps1 (E, L320 ipc; from e-l320): cargo test --lib <filter> in the e-l320ipc worktree, BelowNormal, E's own target dir; output to ct-<name>.out
param([string]$Filter = 'home::', [string]$Name = 'run')
$env:CARGO_TARGET_DIR = 'C:/consonance-scratch/e-d707/target'
$p = Start-Process -FilePath "$env:USERPROFILE/.cargo/bin/cargo.exe" -ArgumentList @('test', '--lib', '--', $Filter) -WorkingDirectory 'C:/consonance-scratch/e-l320ipc/wt/src-tauri' -NoNewWindow -RedirectStandardOutput "C:/consonance-scratch/e-l320ipc/ct-$Name.out" -RedirectStandardError "C:/consonance-scratch/e-l320ipc/ct-$Name.err" -PassThru
try { $p.PriorityClass = 'BelowNormal' } catch {}
$p.WaitForExit()
"exit $($p.ExitCode)"
