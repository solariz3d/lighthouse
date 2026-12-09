# D707 landing (P): count Explorer's TabProxyWindows (the standing rule for every headless page run), with Shell_TrayWnd as the positive control
$src = @'
using System; using System.Text; using System.Runtime.InteropServices;
public static class TP {
  delegate bool CB(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(CB cb, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr p, CB cb, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  public static int[] Count() {
    int proxy = 0, tray = 0, top = 0;
    CB child = (h, l) => { var s = new StringBuilder(256); GetClassName(h, s, 256); if (s.ToString() == "Windows.Internal.Shell.TabProxyWindow") proxy++; return true; };
    EnumWindows((h, l) => { top++; var s = new StringBuilder(256); GetClassName(h, s, 256); var c = s.ToString();
      if (c == "Windows.Internal.Shell.TabProxyWindow") proxy++; if (c == "Shell_TrayWnd") tray++; EnumChildWindows(h, child, IntPtr.Zero); return true; }, IntPtr.Zero);
    return new[] { proxy, tray, top };
  }
}
'@
Add-Type -TypeDefinition $src
$r = [TP]::Count()
"tabproxy=$($r[0]) shell_tray=$($r[1]) toplevel=$($r[2])"
