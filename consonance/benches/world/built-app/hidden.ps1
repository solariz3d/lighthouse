# hidden.ps1 <seconds at most> <command line...>: runs a program, and whatever it starts, on a Windows desktop of its own: no window of it is ever on the screen, and none can take the focus.
param([int]$Most, [string]$Line)
Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text;
public static class Hidden {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct SI { public int cb; public string r, desk, title; public int x, y, w, h, cw, ch, fill, flags; public short show, n; public IntPtr p, i, o, e; }
  [StructLayout(LayoutKind.Sequential)] struct PI { public IntPtr proc, thread; public int pid, tid; }
  [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr CreateDesktop(string n, IntPtr a, IntPtr b, int f, uint access, IntPtr s);
  [DllImport("user32.dll")] static extern bool CloseDesktop(IntPtr d);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern bool CreateProcess(string app, StringBuilder cmd, IntPtr a, IntPtr b, bool inherit, uint flags, IntPtr env, string dir, ref SI si, out PI pi);
  [DllImport("kernel32.dll")] static extern uint WaitForSingleObject(IntPtr h, uint ms);
  [DllImport("kernel32.dll")] static extern bool GetExitCodeProcess(IntPtr h, out int code);
  public static int Run(string line, int seconds) {
    string name = "zz-own-" + System.Diagnostics.Process.GetCurrentProcess().Id; IntPtr d = CreateDesktop(name, IntPtr.Zero, IntPtr.Zero, 0, 0x10000000, IntPtr.Zero); if (d == IntPtr.Zero) throw new Exception("no desktop: " + Marshal.GetLastWin32Error());
    SI si = new SI(); si.cb = Marshal.SizeOf(typeof(SI)); si.desk = "WinSta0\\" + name; PI pi;
    if (!CreateProcess(null, new StringBuilder(line), IntPtr.Zero, IntPtr.Zero, false, 0x08004000, IntPtr.Zero, null, ref si, out pi)) throw new Exception("not started: " + Marshal.GetLastWin32Error()); // no console window, below normal
    int code = -1; if (WaitForSingleObject(pi.proc, (uint)seconds * 1000) == 0) GetExitCodeProcess(pi.proc, out code); else { var k = System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo("taskkill", "/PID " + pi.pid + " /T /F") { UseShellExecute = false, CreateNoWindow = true }); k.WaitForExit(); code = 124; }
    CloseDesktop(d); return code; }
}
"@
exit [Hidden]::Run($Line, $Most)
