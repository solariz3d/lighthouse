# D707 L318 landing (P): byte-checked copies, before the launch, of every file of his the launch can write: AC's cfg, out and replay\temp, and CM's
# Values.data (qdassists) with his Presets\Assists folder. Copies only, into scratch; nothing of his is written here.
param([string]$Tag = 'before1')
$doc = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Assetto Corsa'
$cm = Join-Path $env:LOCALAPPDATA 'AcTools Content Manager'
$dst = "C:\consonance-scratch\p-d707\his-$Tag"
if (Test-Path $dst) { "exists: $dst"; exit 4 }
$sets = @(@{ from = (Join-Path $doc 'cfg'); to = 'cfg' }, @{ from = (Join-Path $doc 'out'); to = 'out' }, @{ from = (Join-Path $doc 'replay\temp'); to = 'replay-temp' },
          @{ from = (Join-Path $cm 'Presets\Assists'); to = 'cm-presets-assists' })
$n = 0; $bad = 0
foreach ($s in $sets) {
  $to = Join-Path $dst $s.to; New-Item -ItemType Directory -Force $to | Out-Null
  if (-not (Test-Path $s.from)) { "absent: $($s.to)"; continue }
  foreach ($f in Get-ChildItem $s.from -File -Recurse) {
    $rel = $f.FullName.Substring($s.from.Length).TrimStart('\'); $t = Join-Path $to $rel
    New-Item -ItemType Directory -Force (Split-Path $t) | Out-Null; Copy-Item $f.FullName $t
    if ((Get-FileHash $f.FullName).Hash -ne (Get-FileHash $t).Hash) { $bad++ } ; $n++
  }
}
Copy-Item (Join-Path $cm 'Values.data') (Join-Path $dst 'Values.data'); $n++
if ((Get-FileHash (Join-Path $cm 'Values.data')).Hash -ne (Get-FileHash (Join-Path $dst 'Values.data')).Hash) { $bad++ }
Get-ChildItem $dst -File -Recurse | ForEach-Object { "{0} {1}" -f (Get-FileHash $_.FullName).Hash, $_.FullName.Substring($dst.Length + 1) } | Set-Content -Encoding utf8 "$dst.sha256.txt"
"copied $n files to his-$Tag, byte-unequal $bad; Values.data sha256 $((Get-FileHash (Join-Path $dst 'Values.data')).Hash.Substring(0,16))"
