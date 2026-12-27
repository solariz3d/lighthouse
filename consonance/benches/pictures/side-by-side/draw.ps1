# draw.ps1 <ask.json>: the sheet run.js asks for. Prints its size.
param([string]$Ask)
$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName System.Drawing
$q = [System.IO.File]::ReadAllText($Ask, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$w = [int]$q.width; $gap = 6; $font = New-Object System.Drawing.Font 'Segoe UI', ([single][Math]::Max(9, $w / 80)); $cap = [int]($font.GetHeight(96) + 12)
$rows = @(); $allH = 0; $allW = 0
foreach ($r in $q.rows) {
  $pics = @(); $tall = 0; $words = $false
  foreach ($p in @($r)) { $im = [System.Drawing.Image]::FromFile($p.file); $src = New-Object System.Drawing.RectangleF ([single]($q.crop[0] * $im.Width)), ([single]($q.crop[1] * $im.Height)), ([single]($q.crop[2] * $im.Width)), ([single]($q.crop[3] * $im.Height))
    if ($q.shape) { $k = [single]$q.shape; if ($src.Width / $src.Height -gt $k) { $n = $src.Height * $k; $src.X += ($src.Width - $n) / 2; $src.Width = $n } else { $n = $src.Width / $k; $src.Y += ($src.Height - $n) / 2; $src.Height = $n } }
    $h = [int][Math]::Max(1, [Math]::Round($w * $src.Height / $src.Width)); if ($h -gt $tall) { $tall = $h }; if ($p.words) { $words = $true }; $pics += @{ im = $im; src = $src; h = $h; words = $p.words } }
  $foot = $gap; if ($words) { $foot = $cap }
  $rows += @{ pics = $pics; tall = $tall; foot = $foot }; $allH += $tall + $foot; $allW = [Math]::Max($allW, $pics.Count * ($w + $gap) - $gap)
}
$b = New-Object System.Drawing.Bitmap $allW, $allH; $g = [System.Drawing.Graphics]::FromImage($b); $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.TextRenderingHint = 'AntiAlias'; $g.Clear([System.Drawing.Color]::FromArgb(24, 24, 26))
$y = 0
foreach ($r in $rows) { $x = 0; foreach ($p in $r.pics) { $g.DrawImage($p.im, (New-Object System.Drawing.RectangleF $x, $y, $w, $p.h), $p.src, [System.Drawing.GraphicsUnit]::Pixel); if ($p.words) { $g.DrawString($p.words, $font, [System.Drawing.Brushes]::White, [single]($x + 8), [single]($y + $r.tall + 5)) }; $p.im.Dispose(); $x += $w + $gap }; $y += $r.tall + $r.foot }
$e = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }; $s = New-Object System.Drawing.Imaging.EncoderParameters 1; $s.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 91L
$b.Save($q.to, $e, $s); $g.Dispose(); $b.Dispose(); Write-Output "$allW x $allH"
