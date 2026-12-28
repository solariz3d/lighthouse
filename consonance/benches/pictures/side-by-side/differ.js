'use strict';
/* where two pictures differ: the text of a Windows drawing script, laid beside the results while it runs and taken away after (run.js addDiffer) */
module.exports = String.raw`# differ.ps1 <ask.json>: for each pair { a, b, to } a picture of where the two differ (black: not at all; white: 40 of 255 and more), and a line of figures: the mean, and the share of the dots that differ by more than 10, 30 and 60 of 255.
param([string]$Ask)
$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Globalization; using System.Runtime.InteropServices;
public static class Differ {
  static byte[] Read(string file, out int w, out int h) {
    using (var f = new Bitmap(file)) { w = f.Width; h = f.Height; var d = f.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb); var o = new byte[4 * w * h]; for (int y = 0; y < h; y++) Marshal.Copy(new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), o, 4 * w * y, 4 * w); f.UnlockBits(d); return o; } }
  public static string Pair(string a, string b, string to) {
    int w, h, w2, h2; byte[] A = Read(a, out w, out h), B = Read(b, out w2, out h2); if (w != w2 || h != h2) throw new Exception("not of one size: " + a + " is " + w + " x " + h + ", " + b + " is " + w2 + " x " + h2);
    long sum = 0, k10 = 0, k30 = 0, k60 = 0; var o = new byte[A.Length]; for (int i = 0; i < A.Length; i += 4) { int m = 0; for (int c = 0; c < 3; c++) m = Math.Max(m, Math.Abs(A[i + c] - B[i + c])); sum += m; if (m > 10) k10++; if (m > 30) k30++; if (m > 60) k60++; byte v = (byte)Math.Min(255, m * 32 / 5); o[i] = v; o[i + 1] = v; o[i + 2] = v; o[i + 3] = 255; }
    using (var f = new Bitmap(w, h, PixelFormat.Format32bppArgb)) { var d = f.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb); for (int y = 0; y < h; y++) Marshal.Copy(o, 4 * w * y, new IntPtr(d.Scan0.ToInt64() + (long)y * d.Stride), 4 * w); f.UnlockBits(d); f.Save(to, ImageFormat.Png); }
    double n = w * (double)h; return string.Format(CultureInfo.InvariantCulture, "mean {0:0.00} of 255; over 10: {1:0.0}%, over 30: {2:0.00}%, over 60: {3:0.000}%", sum / n, 100 * k10 / n, 100 * k30 / n, 100 * k60 / n); }
}
'@
foreach ($p in @([System.IO.File]::ReadAllText($Ask, [System.Text.Encoding]::UTF8) | ConvertFrom-Json)) { foreach ($q in $p) { Write-Output ([Differ]::Pair($q.a, $q.b, $q.to)) } }
`;
