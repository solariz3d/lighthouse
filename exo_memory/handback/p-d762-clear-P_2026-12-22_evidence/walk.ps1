# Read only. For each path in -List: every entry at any depth, links never followed. Reports links, size, newest file, folders some process holds open
# (a folder that is a program's working folder refuses DELETE access; nothing is deleted, the handle is only asked for and closed), CACHEDIR.TAG.
param([string]$List, [string]$Out)
Add-Type @"
using System; using System.IO; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class W {
 [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)] static extern IntPtr CreateFileW(string n, uint a, uint s, IntPtr p, uint d, uint f, IntPtr t);
 [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
 static string L(string p){ return @"\\?\" + p; }
 static int Busy(string p){ IntPtr h=CreateFileW(L(p),0x10000,7,IntPtr.Zero,3,0x02000000|0x00200000,IntPtr.Zero); if(h==new IntPtr(-1)) return Marshal.GetLastWin32Error(); CloseHandle(h); return 0; }
 public static string Walk(string root){
  long n=0,bytes=0,dirs=0; DateTime nw=DateTime.MinValue; string nf=""; var links=new List<string>(); var busy=new List<string>(); var errs=new List<string>(); var laps=new List<string>();
  var ra=File.GetAttributes(L(root)); if((ra&FileAttributes.ReparsePoint)!=0) links.Add(root);
  var st=new Stack<string>(); if(links.Count==0) st.Push(root);
  while(st.Count>0){ var d=st.Pop(); dirs++; int b=Busy(d); if(b!=0) busy.Add(d+" err"+b);
   try { foreach(var e in new DirectoryInfo(L(d)).EnumerateFileSystemInfos()){ n++; var full=d+"\\"+e.Name;
     if((e.Attributes&FileAttributes.ReparsePoint)!=0){ links.Add(full); continue; }
     if((e.Attributes&FileAttributes.Directory)!=0){ st.Push(full); continue; }
     var f=(FileInfo)e; bytes+=f.Length; if(e.Name=="LAP.json") laps.Add(full); if(f.LastWriteTimeUtc>nw){nw=f.LastWriteTimeUtc;nf=full;} } } catch(Exception x){ errs.Add(d+": "+x.Message); } }
  return string.Join("\t", new string[]{root, n.ToString(), dirs.ToString(), bytes.ToString(), nw.ToString("o"), nf, string.Join("|",links), string.Join("|",busy), string.Join("|",errs), string.Join("|",laps), File.Exists(root+"\\CACHEDIR.TAG")?"tag":"no-tag"});
 } }
"@
$rows = foreach ($p in [IO.File]::ReadAllLines($List)) { if ($p) { [W]::Walk($p.Replace('/','\')) } }
[IO.File]::WriteAllLines($Out, [string[]]$rows)
