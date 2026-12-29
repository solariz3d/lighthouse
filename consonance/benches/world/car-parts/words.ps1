# words.ps1 <ask.json>: the sheet sheet.js asks for: a car after another, up to three pictures beside each other and the rest below, each picture with its words in the margins left and right of it. Prints its size.
param([string]$Ask)
$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName System.Drawing
$q = [System.IO.File]::ReadAllText($Ask, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$w = [int]$q.w; $h = [int]$q.h; $size = [single][Math]::Max(9, $h / 34); $font = New-Object System.Drawing.Font 'Segoe UI', $size, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel); $big = New-Object System.Drawing.Font 'Segoe UI', ([single]($size * 1.5)), ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$side = [int]($size * 8.6); $head = [int]($size * 2.4); $line = [int]($size * 1.5); $cell = $w + 2 * $side; $most = 0; $lines = 0; foreach ($r in $q.rows) { $n = @($r.pictures).Count; $most = [Math]::Max($most, [Math]::Min(3, $n)); $lines += [Math]::Ceiling($n / 3) }
$b = New-Object System.Drawing.Bitmap ([int]($cell * $most)), ([int](($h + $head) * $lines)), ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb); $g = [System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAlias'; $g.Clear([System.Drawing.Color]::FromArgb(46, 48, 55)); $y = 0
foreach ($r in $q.rows) {
  $g.DrawString($r.name, $big, [System.Drawing.Brushes]::White, [single]12, [single]($y + 4)); $x = $side; $top = $y + $head; $nth = 0
  foreach ($p in @($r.pictures)) {
    $im = [System.Drawing.Image]::FromFile($p.file); $g.DrawImage($im, $x, $top, $w, $h); $im.Dispose()
    foreach ($left in $true, $false) {
      $list = @($p.marks | Sort-Object x); $half = [int][Math]::Ceiling($list.Count / 2); if ($left) { $list = @($list | Select-Object -First $half) } else { $list = @($list | Select-Object -Skip $half) }; $list = @($list | Sort-Object y); if (-not $list.Count) { continue }
      $at = @(); $last = -$line; foreach ($m in $list) { $v = [Math]::Max([double]$m.y - $line / 2, $last + $line); $at += $v; $last = $v }; $over = $last + $line - $h; if ($over -gt 0) { $floor = $h - $line; for ($i = $at.Count - 1; $i -ge 0; $i--) { if ($at[$i] -gt $floor) { $at[$i] = $floor }; $floor = $at[$i] - $line } }
      for ($i = 0; $i -lt $list.Count; $i++) { $m = $list[$i]; $c = [System.Drawing.Color]::FromArgb([int]$m.colour[0], [int]$m.colour[1], [int]$m.colour[2]); if ($m.colour[0] + $m.colour[1] + $m.colour[2] -lt 260) { $c = [System.Drawing.Color]::FromArgb(150, 152, 165) }; $brush = New-Object System.Drawing.SolidBrush $c; $ty = $top + $at[$i]; $wide = $g.MeasureString($m.word, $font).Width
        if ($left) { $tx = $x - $side + 6; $from = $tx + $wide } else { $from = $x + $w + $side - 6 - $wide; $tx = $from }
        $ex = $x + [double]$m.x; $ey = $top + [double]$m.y; $dark = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(200, 0, 0, 0)), 3.5; $pen = New-Object System.Drawing.Pen $c, 1.5
        foreach ($k in $dark, $pen) { $g.DrawLine($k, [single]$from, [single]($ty + $line / 2), [single]$ex, [single]$ey) }; $g.FillEllipse([System.Drawing.Brushes]::Black, [single]($ex - 5), [single]($ey - 5), 10, 10); $g.FillEllipse($brush, [single]($ex - 3.5), [single]($ey - 3.5), 7, 7); $g.DrawString($m.word, $font, $brush, [single]$tx, [single]$ty); $brush.Dispose(); $pen.Dispose(); $dark.Dispose() }
    }
    $x += $cell; $nth++; if ($nth % 3 -eq 0 -and $nth -lt @($r.pictures).Count) { $x = $side; $top += $h + $head } }
  $y = $top + $h }
$e = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }; $s = New-Object System.Drawing.Imaging.EncoderParameters 1; $s.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 92L
$b.Save($q.to, $e, $s); $out = "$($b.Width) x $($b.Height)"; $g.Dispose(); $b.Dispose(); Write-Output $out
