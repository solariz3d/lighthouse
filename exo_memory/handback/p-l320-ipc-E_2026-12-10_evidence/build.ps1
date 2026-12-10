# build.ps1 (E, L320 ipc): cargo build --release in the e-l320ipc worktree, BelowNormal, E's own target dir; output to build.out / build.err
$env:CARGO_TARGET_DIR = 'C:/consonance-scratch/e-d707/target'
$p = Start-Process -FilePath "$env:USERPROFILE/.cargo/bin/cargo.exe" -ArgumentList @('build', '--release') -WorkingDirectory 'C:/consonance-scratch/e-l320ipc/wt/src-tauri' -NoNewWindow -RedirectStandardOutput 'C:/consonance-scratch/e-l320ipc/build.out' -RedirectStandardError 'C:/consonance-scratch/e-l320ipc/build.err' -PassThru
try { $p.PriorityClass = 'BelowNormal' } catch {}
$p.WaitForExit()
"exit $($p.ExitCode)"
exit $p.ExitCode
