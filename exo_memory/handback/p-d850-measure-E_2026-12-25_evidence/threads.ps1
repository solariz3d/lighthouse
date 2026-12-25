param([int]$Times = 6, [int]$Every = 20, [string]$Out)
Add-Type -TypeDefinition @'
using System; using System.Runtime.InteropServices;
public static class TN { [DllImport("kernel32.dll")] static extern IntPtr OpenThread(uint a, bool b, uint id); [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h); [DllImport("kernel32.dll", CharSet=CharSet.Unicode)] static extern int GetThreadDescription(IntPtr h, out IntPtr s); [DllImport("kernel32.dll")] static extern IntPtr LocalFree(IntPtr p);
 public static string Of(uint id) { IntPtr h = OpenThread(0x0800, false, id); if (h == IntPtr.Zero) return "?"; IntPtr s; string r = "?"; if (GetThreadDescription(h, out s) >= 0) { r = Marshal.PtrToStringUni(s); LocalFree(s); } CloseHandle(h); return r; } }
'@
for ($k = 0; $k -lt $Times; $k++) {
  Start-Sleep $Every
  $all = Get-CimInstance Win32_Process -Filter "Name='chrome.exe'"; $heads = @($all | ? { $_.CommandLine -match '--headless' -and $_.CommandLine -notmatch '--type=' } | % ProcessId)
  foreach ($g in @($all | ? { $_.CommandLine -match '--type=(gpu-process|renderer)' -and $heads -contains $_.ParentProcessId })) {
    $kind = if ($g.CommandLine -match 'gpu-process') { 'drawing' } else { 'page' }
    try { $p = Get-Process -Id $g.ProcessId -ErrorAction Stop; $a = @{}; $t0 = [DateTime]::UtcNow; foreach ($t in $p.Threads) { try { $a[$t.Id] = $t.TotalProcessorTime.TotalMilliseconds } catch {} }
      Start-Sleep 3; $p = Get-Process -Id $g.ProcessId -ErrorAction Stop; $dt = ([DateTime]::UtcNow - $t0).TotalMilliseconds
      $rows = foreach ($t in $p.Threads) { try { $d = $t.TotalProcessorTime.TotalMilliseconds - $a[$t.Id]; if ($d / $dt -gt 0.01) { [pscustomobject]@{ n = [TN]::Of($t.Id); s = $d / $dt } } } catch {} }
      ("{0} {1} busy: " -f (Get-Date -Format HH:mm:ss), $kind) + (($rows | sort s -Descending | % { '{0} {1:p0}' -f $_.n, $_.s }) -join ', ') | Out-File $Out -Append -Encoding utf8 } catch { "$(Get-Date -Format HH:mm:ss) $kind : $($_.Exception.Message)" | Out-File $Out -Append -Encoding utf8 }
  }
}
