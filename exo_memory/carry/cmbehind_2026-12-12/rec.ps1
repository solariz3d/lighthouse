# E L355 (scratch): the live run's recorder. Read only on the desktop: every 100 ms, the top-level windows of Content Manager, AC and
# the hub (z-order, visible, title, class, rect, topmost), one line when the list changes; every 250 ms a frame of the primary screen at
# half size. Stops when <out>\stop exists or after -Secs.  powershell -File rec.ps1 -Out <dir> [-Secs 180]
param([string]$Out = 'C:\consonance-scratch\e-l355\live', [int]$Secs = 180)
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text; using System.Collections.Generic;
public class R {
  public delegate bool EP(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EP f, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  public struct RECT { public int L, T, R, B; }
  public static string Look() { var o = new List<string>(); int z = 0; var fg = GetForegroundWindow();
    EnumWindows((h, l) => { z++; var c = new StringBuilder(256); GetClassName(h, c, 256); var cs = c.ToString();
      bool mine = cs.StartsWith("HwndWrapper[Content Manager.exe;") || cs == "acsW" || cs.StartsWith("Tauri") || cs.StartsWith("Chrome_WidgetWin");
      if (!mine) return true; var t = new StringBuilder(256); GetWindowText(h, t, 256); var ts = t.ToString();
      if (cs.StartsWith("Chrome_WidgetWin") && ts != "T-180 Track Builder") return true; if (cs.StartsWith("Tauri") && ts != "T-180 Track Builder") return true;
      RECT r; GetWindowRect(h, out r); var ex = GetWindowLong(h, -20);
      cs = cs.StartsWith("HwndWrapper[") ? "CM-WPF" : cs;
      o.Add("z" + z + " " + (IsWindowVisible(h) ? "VIS" : "hid") + " '" + ts + "' [" + cs + "] h" + h + " " + r.L + "," + r.T + " " + (r.R - r.L) + "x" + (r.B - r.T) + ((ex & 8) != 0 ? " TOPMOST" : "") + (h == fg ? " FG" : ""));
      return true; }, IntPtr.Zero); return string.Join(" | ", o); }
}
"@
[R]::SetProcessDPIAware() | Out-Null
New-Item -ItemType Directory -Force (Join-Path $Out 'frames') | Out-Null
$log = Join-Path $Out 'windows.log'; $t0 = Get-Date; $last = ''; $n = 0; $nextShot = 0
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
Add-Type -AssemblyName System.Windows.Forms
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
"$((Get-Date).ToUniversalTime().ToString('HH:mm:ss.fff'))Z start, screen $($b.Width)x$($b.Height)" | Out-File -Append -Encoding utf8 $log
$jpg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | ? { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1; $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 70L
while ($true) {
  $ms = [int]((Get-Date) - $t0).TotalMilliseconds
  if ((Test-Path (Join-Path $Out 'stop')) -or $ms -gt $Secs * 1000) { break }
  $now = [R]::Look()
  if ($now -ne $last) { "$((Get-Date).ToUniversalTime().ToString('HH:mm:ss.fff'))Z +$ms ms  $now" | Out-File -Append -Encoding utf8 $log; $last = $now }
  if ($ms -ge $nextShot) {
    $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height; $g = [System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($b.Left, $b.Top, 0, 0, $bmp.Size)
    $half = New-Object System.Drawing.Bitmap $bmp, ([int]($b.Width / 2)), ([int]($b.Height / 2))
    $half.Save((Join-Path $Out ('frames\f{0:D5}_{1}.jpg' -f $n, $ms)), $jpg, $ep); $g.Dispose(); $bmp.Dispose(); $half.Dispose(); $n++; $nextShot = $ms + 250
  }
  Start-Sleep -Milliseconds 100
}
"$((Get-Date).ToUniversalTime().ToString('HH:mm:ss.fff'))Z end, $n frames" | Out-File -Append -Encoding utf8 $log
