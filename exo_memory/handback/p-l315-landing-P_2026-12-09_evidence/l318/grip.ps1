# D707 L318 landing (P): read AC's surfaceGrip from its shared memory, read only. surfaceGrip is SPageFileGraphic's float at 280 (pack 4:
# packetId 0, status 4, session 8, four wchar[15] times 12-131, completedLaps 132 ... numberOfLaps 172, tyreCompound wchar[33] 176-241, pad to 244,
# replayTimeMultiplier 244, normalizedCarPosition 248, carCoordinates 252-263, penaltyTime 264, flag 268, idealLineOn 272, isInPitLane 276, surfaceGrip 280).
# The offsets are checked by what must agree: status 2 (live), and SPageFilePhysics airTemp 288 / roadTemp 292 against the race's own temperatures.
param([int]$Samples = 10, [int]$EveryMs = 500)
Add-Type -AssemblyName System.Core
function Open-Page($name) { try { [System.IO.MemoryMappedFiles.MemoryMappedFile]::OpenExisting($name, [System.IO.MemoryMappedFiles.MemoryMappedFileRights]::Read) } catch { $null } }
$g = Open-Page 'Local\acpmf_graphics'; $p = Open-Page 'Local\acpmf_physics'
if (-not $g -or -not $p) { "no AC shared memory (graphics=$([bool]$g) physics=$([bool]$p))"; exit 3 }
$gv = $g.CreateViewAccessor(0, 0, [System.IO.MemoryMappedFiles.MemoryMappedFileAccess]::Read)
$pv = $p.CreateViewAccessor(0, 0, [System.IO.MemoryMappedFiles.MemoryMappedFileAccess]::Read)
for ($i = 0; $i -lt $Samples; $i++) {
  $t = (Get-Date).ToUniversalTime().ToString('HH:mm:ss.fff')
  "{0} status={1} session={2} laps={3} surfaceGrip={4:R} airTemp={5:R} roadTemp={6:R} speedKmh={7:R}" -f $t, $gv.ReadInt32(4), $gv.ReadInt32(8), $gv.ReadInt32(132), $gv.ReadSingle(280), $pv.ReadSingle(288), $pv.ReadSingle(292), $pv.ReadSingle(28)
  Start-Sleep -Milliseconds $EveryMs
}
$gv.Dispose(); $pv.Dispose(); $g.Dispose(); $p.Dispose()
