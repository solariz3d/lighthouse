# runs one node test file in a job that may hold no more than -MB of memory, large buffers and children included, and says the most it held
param([int]$MB, [string]$Dir, [string]$Test)
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class Cap {
  [StructLayout(LayoutKind.Sequential)] struct Basic { public long a, b; public uint Flags; public UIntPtr c, d; public uint e; public UIntPtr f; public uint g, h; }
  [StructLayout(LayoutKind.Sequential)] struct Ext { public Basic B; public ulong i1, i2, i3, i4, i5, i6; public UIntPtr ProcMem, JobMem, PeakProc, PeakJob; }
  [DllImport("kernel32", SetLastError = true)] static extern IntPtr CreateJobObject(IntPtr a, string n);
  [DllImport("kernel32", SetLastError = true)] static extern bool SetInformationJobObject(IntPtr j, int c, ref Ext e, int l);
  [DllImport("kernel32", SetLastError = true)] static extern bool QueryInformationJobObject(IntPtr j, int c, ref Ext e, int l, IntPtr r);
  [DllImport("kernel32", SetLastError = true)] static extern bool AssignProcessToJobObject(IntPtr j, IntPtr p);
  [DllImport("kernel32")] static extern IntPtr GetCurrentProcess();
  static IntPtr job;
  public static void Set(long bytes) { job = CreateJobObject(IntPtr.Zero, null); var e = new Ext(); e.B.Flags = 0x200; e.JobMem = (UIntPtr)(ulong)bytes; if (!SetInformationJobObject(job, 9, ref e, Marshal.SizeOf(e)) || !AssignProcessToJobObject(job, GetCurrentProcess())) throw new Exception("no cap: " + Marshal.GetLastWin32Error()); }
  public static long Peak() { var e = new Ext(); QueryInformationJobObject(job, 9, ref e, Marshal.SizeOf(e), IntPtr.Zero); return (long)(ulong)e.PeakJob; }
}
"@
[Cap]::Set([long]$MB * 1MB); $before = [Cap]::Peak(); Set-Location $Dir
$out = & node --test --test-reporter=spec $Test 2>$null; $code = $LASTEXITCODE
"$Test  exit $code  most held {0} MB (this shell alone {1} MB, cap $MB MB)" -f [math]::Round([Cap]::Peak()/1MB), [math]::Round($before/1MB)
$out | ForEach-Object { $_ -replace '\x1b\[[0-9;]*m','' } | Where-Object { $_ -match '^\S?\s?✖|pass \d|fail \d|not the same one|memory|Aborted' -or $_ -match 'hidden layer' } | Select-Object -Unique -First 8 | ForEach-Object { $_.Substring(0,[math]::Min(150,$_.Length)) }
