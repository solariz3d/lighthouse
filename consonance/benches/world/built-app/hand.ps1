# hand.ps1 <program's file name without .exe> <file for what the eye sees>: a hand and an eye on the player's own screens, told what to do a line at a time.
#   where                     the program's window: left top right bottom full(1/0) process
#   drag x1 y1 x2 y2 ms       the real mouse: press, pull, let go
#   screens                   the whole desk: left and width, so one screen or more
#   grab <file>               a picture of the window's place on the screen
# All the while the eye writes, some fifteen times a second, how much of the window's place is white and how bright it is: ms;white %;brightness 0-255;left;top;width;height. No window: its last place.
param([string]$Name, [string]$Eye)
Add-Type -ReferencedAssemblies System.Drawing @"
using System; using System.Collections.Generic; using System.Diagnostics; using System.Drawing; using System.Drawing.Imaging; using System.IO; using System.Runtime.InteropServices; using System.Threading;
public static class Hand {
  [StructLayout(LayoutKind.Sequential)] public struct R { public int l, t, r, b; }
  delegate bool F(IntPtr h, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumWindows(F f, IntPtr p); [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h); [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h); [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r); [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out int id); [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern bool SetCursorPos(int x, int y); [DllImport("user32.dll")] static extern void mouse_event(uint f, int x, int y, uint d, IntPtr e);
  [DllImport("user32.dll")] static extern int GetSystemMetrics(int i);
  static string name; static R last; static bool full; static int proc; static volatile bool over;
  public static bool Where() {
    var ids = new HashSet<int>(); foreach (var p in Process.GetProcessesByName(name)) ids.Add(p.Id); bool found = false;
    EnumWindows((h, _) => { int id; GetWindowThreadProcessId(h, out id); R r; if (!ids.Contains(id) || !IsWindowVisible(h) || IsIconic(h) || !GetWindowRect(h, out r) || r.r - r.l < 300 || r.b - r.t < 300) return true; last = r; full = IsZoomed(h); proc = id; found = true; return false; }, IntPtr.Zero); return found; }
  static Bitmap Shot() { int w = Math.Max(1, last.r - last.l), h = Math.Max(1, last.b - last.t); var b = new Bitmap(w, h, PixelFormat.Format32bppRgb); using (var g = Graphics.FromImage(b)) g.CopyFromScreen(last.l, last.t, 0, 0, new Size(w, h)); return b; }
  static void Look(string file) { var t0 = Stopwatch.StartNew(); using (var o = new StreamWriter(file) { AutoFlush = true }) { o.WriteLine("begun;" + DateTimeOffset.UtcNow.ToUnixTimeMilliseconds());
    while (!over) { try { if (Where() || last.r > last.l) using (var b = Shot()) { int white = 0, n = 0; long sum = 0; for (int y = 60; y < b.Height - 10; y += b.Height / 24) for (int x = 10; x < b.Width - 10; x += b.Width / 40) { var c = b.GetPixel(x, y); n++; sum += (c.R + c.G + c.B) / 3; if (c.R > 240 && c.G > 240 && c.B > 240) white++; }
      o.WriteLine(t0.ElapsedMilliseconds + ";" + (100 * white / Math.Max(1, n)) + ";" + (sum / Math.Max(1, n)) + ";" + last.l + ";" + last.t + ";" + (last.r - last.l) + ";" + (last.b - last.t)); } } catch (Exception e) { o.WriteLine(t0.ElapsedMilliseconds + ";error;" + e.Message); } Thread.Sleep(40); } } }
  public static void Run(string n, string eye) { SetProcessDPIAware(); name = n; var th = new Thread(() => Look(eye)); th.Start(); string s;
    while ((s = Console.In.ReadLine()) != null) { var a = s.Split(' '); try {
      if (a[0] == "where") Console.WriteLine(Where() ? last.l + " " + last.t + " " + last.r + " " + last.b + " " + (full ? 1 : 0) + " " + proc : "none");
      else if (a[0] == "drag") { int x1 = int.Parse(a[1]), y1 = int.Parse(a[2]), x2 = int.Parse(a[3]), y2 = int.Parse(a[4]), ms = int.Parse(a[5]), steps = Math.Max(4, ms / 12); SetCursorPos(x1, y1); Thread.Sleep(80); mouse_event(2, 0, 0, 0, IntPtr.Zero); Thread.Sleep(80); try { for (int i = 1; i <= steps; i++) { SetCursorPos(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps); Thread.Sleep(12); } Thread.Sleep(120); } finally { mouse_event(4, 0, 0, 0, IntPtr.Zero); } Console.WriteLine("let go"); }
      else if (a[0] == "screens") Console.WriteLine(GetSystemMetrics(76) + " " + GetSystemMetrics(78) + " " + GetSystemMetrics(80));
      else if (a[0] == "grab") { Where(); using (var b = Shot()) b.Save(s.Substring(5), ImageFormat.Jpeg); Console.WriteLine("grabbed"); }
      else Console.WriteLine("what"); } catch (Exception e) { Console.WriteLine("error " + e.Message); } }
    over = true; th.Join(); }
}
"@
[Hand]::Run($Name, $Eye)
