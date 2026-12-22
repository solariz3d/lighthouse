# powershell -NoProfile -ExecutionPolicy Bypass -File walk.ps1 <out folder>   Reads names, sizes and dates on C:, nothing else. Low CPU and disk priority.
param([string]$Out)
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Collections.Generic; using System.Threading.Tasks; using System.Runtime.InteropServices; using System.Collections.Concurrent;
public class W {
  [DllImport("kernel32.dll")] static extern bool SetPriorityClass(IntPtr h, uint c); [DllImport("kernel32.dll")] static extern IntPtr GetCurrentProcess();
  public class T { public long b, n; public DateTime newest = DateTime.MinValue; }
  static ConcurrentQueue<string> dirs = new ConcurrentQueue<string>(), files = new ConcurrentQueue<string>(), denied = new ConcurrentQueue<string>();
  static ConcurrentDictionary<string,long> days = new ConcurrentDictionary<string,long>();
  static DateTime since = DateTime.Now.Date.AddDays(-45);
  static string Area(string p){ var s=p.Split('\\'); int k = p.StartsWith(@"C:\Users\",StringComparison.OrdinalIgnoreCase) ? 6 : 3; return string.Join("\\", s, 0, Math.Min(k, s.Length)); }
  static T Go(string p, bool top) { var t = new T(); var subs = new List<string>(); string area = Area(p);
    try { foreach (var e in new DirectoryInfo(@"\\?\"+p).EnumerateFileSystemInfos()) { int a=(int)e.Attributes; string full=p.TrimEnd('\\')+"\\"+e.Name;
        if ((a & 0x400) != 0 && (a & 0x401000) == 0) { if ((a & 16) != 0) continue; }
        if ((a & 16) != 0) { if ((a & 0x400) != 0) continue; subs.Add(full); continue; }
        long b = (a & 0x401000) != 0 ? 0 : ((FileInfo)e).Length; t.b += b; t.n++; if (e.LastWriteTime > t.newest) t.newest = e.LastWriteTime;
        if (b >= 200000000) files.Enqueue(b+"\t"+e.CreationTime.ToString("yyyy-MM-dd")+"\t"+full);
        if (b > 0 && e.CreationTime >= since) days.AddOrUpdate(area+"\t"+e.CreationTime.ToString("yyyy-MM-dd"), b, (k,v)=>v+b); } }
    catch (Exception x) { denied.Enqueue(p+"\t"+x.GetType().Name); }
    Action<string> one = s => { var r = Go(s, false); lock (t) { t.b += r.b; t.n += r.n; if (r.newest > t.newest) t.newest = r.newest; } };
    if (top) Parallel.ForEach(subs, new ParallelOptions{MaxDegreeOfParallelism=4}, one); else foreach (var s in subs) one(s);
    int depth = p.Split('\\').Length; if (t.b >= 100000000 || (p.StartsWith(@"C:\consonance-scratch\",StringComparison.OrdinalIgnoreCase) && depth <= 3)) dirs.Enqueue(t.b+"\t"+t.n+"\t"+t.newest.ToString("yyyy-MM-dd")+"\t"+p);
    return t; }
  public static void Run(string o) { SetPriorityClass(GetCurrentProcess(), 0x100000); var w=System.Diagnostics.Stopwatch.StartNew(); var t=new T();
    foreach (var d in new DirectoryInfo(@"C:\").GetDirectories()) { if ((d.Attributes & FileAttributes.ReparsePoint)!=0) continue; var r=Go(d.FullName.TrimEnd('\\'), true); t.b+=r.b; t.n+=r.n; }
    File.WriteAllLines(o+@"\dirs.tsv", dirs); File.WriteAllLines(o+@"\files.tsv", files); File.WriteAllLines(o+@"\denied.tsv", denied);
    var l=new List<string>(); foreach (var k in days) l.Add(k.Value+"\t"+k.Key); File.WriteAllLines(o+@"\days.tsv", l);
    Console.WriteLine("total "+t.b/1e9+" GB, "+t.n+" files, "+denied.Count+" folders not readable, "+w.Elapsed.TotalSeconds.ToString("0")+" s"); }
}
'@
[W]::Run($Out)
