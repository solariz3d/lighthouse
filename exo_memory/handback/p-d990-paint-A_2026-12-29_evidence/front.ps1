# front.ps1 -Until <file> -Log <file> [-Minutes 30] : while a visit runs, his game's window is put in front whenever another one is, or its times say nothing.
# It touches no other window, presses no key, and ends when the file <Until> is there or the minutes are over.
param([Parameter(Mandatory)][string]$Until, [Parameter(Mandatory)][string]$Log, [double]$Minutes = 30)
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Front {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool AttachThreadInput(uint a, uint b, bool on);
  [DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();
  public static bool Put(IntPtr h) {
    uint pid, me = GetCurrentThreadId(), other = GetWindowThreadProcessId(GetForegroundWindow(), out pid);
    bool tied = other != 0 && other != me && AttachThreadInput(me, other, true);
    try { BringWindowToTop(h); SetForegroundWindow(h); } finally { if (tied) AttachThreadInput(me, other, false); }
    return GetForegroundWindow() == h;
  }
}
'@
$end = (Get-Date).AddMinutes($Minutes); $was = ''
while ((Get-Date) -lt $end -and -not (Test-Path -LiteralPath $Until)) {
  $game = Get-Process -Name acs -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
  if ($game) {
    if ([Front]::GetForegroundWindow() -eq $game.MainWindowHandle) { $now = "in front ($($game.Id))" }
    elseif ([Front]::Put($game.MainWindowHandle)) { $now = "put in front ($($game.Id))" } else { $now = "NOT in front, and Windows did not let it ($($game.Id))" }
  } else { $now = 'no game' }
  if ($now -ne $was) { Add-Content -LiteralPath $Log -Encoding utf8 -Value ('{0:HH:mm:ss} {1}' -f (Get-Date), $now); $was = $now }
  Start-Sleep -Milliseconds 1000
}
