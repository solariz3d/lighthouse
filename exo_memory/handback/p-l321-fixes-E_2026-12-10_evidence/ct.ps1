# ct.ps1 (E, L321; from e-l320ipc): cargo test --lib <filter> in the e-l321 worktree, BelowNormal, E's own target dir; output to ct-<name>.out
param([string]$Filter = 'home::', [string]$Name = 'run')
$env:CARGO_TARGET_DIR = 'C:/consonance-scratch/e-d707/target'
$p = Start-Process -FilePath "$env:USERPROFILE/.cargo/bin/cargo.exe" -ArgumentList @('test', '--lib', '--', $Filter) -WorkingDirectory 'C:/consonance-scratch/e-l321/wt/src-tauri' -NoNewWindow -RedirectStandardOutput "C:/consonance-scratch/e-l321/ct-$Name.out" -RedirectStandardError "C:/consonance-scratch/e-l321/ct-$Name.err" -PassThru
try { $p.PriorityClass = 'BelowNormal' } catch {}
$p.WaitForExit()
"exit $($p.ExitCode)"
