# D707 grip launches (P): the chair's 20:04Z gate, measured. Exits 0 when Windows idle >= 1200 s and no acs.exe runs; exits 3 after $MaxMin minutes.
# Reads only: GetLastInputInfo and the process list. Writes one line per poll to gate.log.
param([int]$MaxMin = 180, [int]$NeedSec = 1200)
Add-Type -Namespace W -Name Idle -MemberDefinition @'
[StructLayout(LayoutKind.Sequential)] public struct LII { public uint cbSize; public uint dwTime; }
[DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref LII p);
'@
$log = 'C:\consonance-scratch\p-d707\gate.log'; $end = (Get-Date).AddMinutes($MaxMin)
while ((Get-Date) -lt $end) {
  $l = New-Object W.Idle+LII; $l.cbSize = 8
  if (-not [W.Idle]::GetLastInputInfo([ref]$l)) { "GetLastInputInfo failed" | Add-Content $log; exit 5 }
  $idle = [math]::Round(([Environment]::TickCount - [int]$l.dwTime) / 1000)
  $acs = @(Get-Process acs -ErrorAction SilentlyContinue).Count
  $line = "{0} idle {1} s acs {2}" -f (Get-Date).ToString('HH:mm:ss'), $idle, $acs; $line | Add-Content $log
  if ($idle -ge $NeedSec -and $acs -eq 0) { "GATE OPEN: $line"; exit 0 }
  Start-Sleep -Seconds 60
}
"GATE TIMEOUT after $MaxMin min: $(Get-Content $log -Tail 1)"; exit 3
