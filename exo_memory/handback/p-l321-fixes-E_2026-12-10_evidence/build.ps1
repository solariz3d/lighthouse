# build.ps1 (E, L321): cargo build --release in the worktree named by -Tree (wt or base), BelowNormal, E's own target dir; the exe copied to <Tree>.exe
param([string]$Tree = 'wt')
$env:CARGO_TARGET_DIR = 'C:/consonance-scratch/e-d707/target'
$p = Start-Process -FilePath "$env:USERPROFILE/.cargo/bin/cargo.exe" -ArgumentList @('build', '--release') -WorkingDirectory "C:/consonance-scratch/e-l321/$Tree/src-tauri" -NoNewWindow -RedirectStandardOutput "C:/consonance-scratch/e-l321/build-$Tree.out" -RedirectStandardError "C:/consonance-scratch/e-l321/build-$Tree.err" -PassThru
$null = $p.Handle   # cached, so ExitCode is read after the wait (else it is empty)
try { $p.PriorityClass = 'BelowNormal' } catch {}
$p.WaitForExit()
if ($p.ExitCode -eq 0) { Copy-Item 'C:/consonance-scratch/e-d707/target/release/t180-track-builder.exe' "C:/consonance-scratch/e-l321/$Tree.exe" -Force }
"exit $($p.ExitCode)"
exit $p.ExitCode
