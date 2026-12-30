'use strict';
/* draw.js: turns sheet.js's list of shapes, one a line with tabs between, into a png. draw(ops, png). Windows' own drawing, through a script written beside the picture and taken away again: no
 * browser, no window, nothing to install. */
const fs = require('fs');
const { execFileSync } = require('child_process');

const SCRIPT = String.raw`param([string]$Ops, [string]$To)
$ErrorActionPreference = 'Stop'
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Drawing2D; using System.Drawing.Text; using System.Globalization; using System.IO; using System.Collections.Generic;
public static class Sheet {
  static float F(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }
  static Color C(string s) { var p = s.Split('@'); var c = ColorTranslator.FromHtml(p[0]); return p.Length > 1 ? Color.FromArgb((int)(255 * F(p[1])), c) : c; }
  static PointF[] P(string s) { var q = s.Split(' '); var r = new PointF[q.Length]; for (int i = 0; i < q.Length; i++) { var c = q[i].Split(','); r[i] = new PointF(F(c[0]), F(c[1])); } return r; }
  public static void Draw(string ops, string to) {
    Bitmap b = null; Graphics g = null; var fonts = new Dictionary<string, Font>();
    foreach (var line in File.ReadAllLines(ops, System.Text.Encoding.UTF8)) { var c = line.Split('\t');
      switch (c[0]) {
        case "SIZE": b = new Bitmap((int)F(c[1]), (int)F(c[2]), System.Drawing.Imaging.PixelFormat.Format24bppRgb); g = Graphics.FromImage(b); g.SmoothingMode = SmoothingMode.AntiAlias; g.PixelOffsetMode = PixelOffsetMode.HighQuality; g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit; g.Clear(C(c[3])); break;
        case "L": { var p = P(c[4]); if (p.Length < 2) break; using (var n = new Pen(C(c[1]), F(c[2]))) { n.LineJoin = LineJoin.Round; if (c[3] == "1") n.DashPattern = new float[] { 3f, 2.2f }; else { n.StartCap = LineCap.Round; n.EndCap = LineCap.Round; } g.DrawLines(n, p); } break; }
        case "P": { var p = P(c[2]); if (p.Length < 3) break; using (var n = new SolidBrush(C(c[1]))) g.FillPolygon(n, p); break; }
        case "O": { var p = P(c[3]); if (p.Length < 3) break; using (var n = new Pen(C(c[1]), F(c[2]))) { n.LineJoin = LineJoin.Round; g.DrawPolygon(n, p); } break; }
        case "C": using (var n = new SolidBrush(C(c[1]))) { float r = F(c[4]); g.FillEllipse(n, F(c[2]) - r, F(c[3]) - r, 2 * r, 2 * r); } break;
        case "CLIP": if (c.Length > 4) g.SetClip(new RectangleF(F(c[1]), F(c[2]), F(c[3]), F(c[4]))); else g.ResetClip(); break;
        case "T": { var key = c[2] + c[3]; if (!fonts.ContainsKey(key)) fonts[key] = new Font(c[3] == "1" ? "Segoe UI Semibold" : "Segoe UI", F(c[2]), FontStyle.Regular, GraphicsUnit.Pixel);
          using (var n = new SolidBrush(C(c[1]))) using (var f = new StringFormat(StringFormat.GenericTypographic)) { f.Alignment = c[4] == "r" ? StringAlignment.Far : c[4] == "c" ? StringAlignment.Center : StringAlignment.Near; g.DrawString(c[7], fonts[key], n, F(c[5]), F(c[6]), f); } break; }
      } }
    b.Save(to, System.Drawing.Imaging.ImageFormat.Png); g.Dispose(); b.Dispose();
  }
}
'@
[Sheet]::Draw($Ops, $To)
`;

function draw(ops, png) {
  const base = png.replace(/\.png$/, ''), list = base + '.ops.txt', script = base + '.draw.ps1'; fs.writeFileSync(list, ops.join('\n') + '\n'); fs.writeFileSync(script, SCRIPT);
  try { execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, list, png], { windowsHide: true }); } finally { for (const f of [list, script]) fs.rmSync(f, { force: true }); }
}
module.exports = { draw };
