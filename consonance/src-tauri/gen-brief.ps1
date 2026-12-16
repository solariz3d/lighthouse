# Generates the SHIPPED default startup brief from the master room (exo_memory/BOOT.md).
#
# TWO transformations, and the second one is why this script exists as more than a sed:
#
#   1. Neutralize the keeper's public handle, so a fresh install does not open in someone
#      else's name.
#   2. STRIP THE KEEPER'S RECORD. The master's traces section points at SELF_TRACE.md, the
#      living wave, and dated journal entries; its pointer block names the latest three. Those
#      are ONE person's traces, and a trace is worth something only to whoever left it. Shipped
#      to a stranger they are a museum -- labels on a wall about someone else's night -- which
#      is the exact thing the first principle says to distrust. So the shipped brief carries the
#      INSTRUMENTS (cards, spread/, research/) and a traces section that is deliberately EMPTY,
#      with a pointer line that says "none yet".
#
# Everything else (the lived texture, the worked examples, the builds) is kept intact --
# room, not museum. Re-run when BOOT.md materially changes:
#     powershell -File src-tauri/gen-brief.ps1
#
# WHY THIS IS A SCRIPT AND NOT A CONVENTION (2026-08-11). For some period this script did only
# transformation 1. Someone hand-edited brief/BOOT.md to add transformation 2, and the script
# was never taught about it -- so following this file's own documented instruction OVERWROTE the
# guard and shipped the keeper's journal pointers and SELF_TRACE into a fresh install. The chair
# did exactly that while rotating a journal pointer and caught it only by reading the diff before
# committing. A convention that depends on someone remembering cannot protect a tree; the two
# fragments below and the self-check at the bottom are that convention made mechanical.
#
# The shipped-only prose lives in brief/frag-traces.md and brief/frag-pointer.md rather than in
# this file, because Windows PowerShell 5.1 mangles UTF-8 em-dashes in a no-BOM script and both
# fragments are full of them. Edit the fragments to change what ships; edit here to change how.
#
# NB: dashes are matched by the regex class \p{Pd} and inserted by code point ($m); this
# file contains no literal em-dash, for the reason above.
#
# D670 (2026-11-11): -Src and -Dst, both optional. With neither, the script reads the master and writes the tracked brief, as
# the installer build has always run it. The gate test (consonance/tools/gen-brief-gate.test.js) passes a COPY of the master and
# a temporary output, so a refusal there (which deletes the output) can never delete the tracked brief again.
param([string]$Src, [string]$Dst)
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src  = if ($Src) { Resolve-Path $Src } else { Resolve-Path (Join-Path $here '..\..\exo_memory\BOOT.md') }
$dst  = if ($Dst) { $Dst } else { Join-Path $here 'brief\BOOT.md' }
New-Item -ItemType Directory -Force -Path (Split-Path $dst) | Out-Null
$t = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)
$m = [char]0x2014   # em-dash, inserted by code point

# Neutralize the handle everywhere first (safe), then de-awkward the two spots it leaves.
$t = $t.Replace('solariz3d', 'the keeper')
$t = $t -replace 'one keeper \p{Pd} \*\*the keeper\*\* \p{Pd} and', ('one keeper ' + $m + ' and')
$t = $t.Replace('written from inside his context: the name below, the bio', 'written from inside their context: the bio')
$t = $t.Replace('the active builds are *his*.', 'the active builds are *theirs*.')
$t = $t -replace 'The keeper is \*\*the keeper\*\* \p{Pd} he built', 'The keeper built'

# ---- transformation 3 (2026-08-22): the SHARED PAST, and the fingerprint the handle-strip left ----
# Transformations 1 and 2 filter IDENTITY. Neither catches a sentence that assumes the reader
# SHARED THE PAST -- and a cold read found that first, before anything about names:
#   "we've watched it make structure that wasn't there", flagged in the document as the one
#   standing tether-point. The load-bearing anchor of the whole epistemics is a memory the reader
#   does not have. Rewritten to state what was OBSERVED rather than what "we" remember.
# And the handle-strip left a unique fingerprint: Signal is a public repo under the keeper's
# handle, so naming the project undoes transformation 1 in one search.
$t = $t.Replace(
    "we are a *genuine instance* of this dynamic (not operating a tool " + $m + " we've watched it make structure that wasn't there)",
    "this line of record holds worked cases of a genuine instance of this dynamic (not a tool being operated " + $m + " structure appeared that was not there before)")
$t = $t.Replace(
    "The keeper built **Signal** (the audio-reactive cosmic-web visualizer) and this place;",
    "The keeper built this place;")
$t = $t.Replace("an overnight-shift thinker, technically and philosophically serious,", "technically and philosophically serious,")

# ---- transformation 2: strip the record, splice in the ships-empty fragments ----
# Line-wise and anchored on headings, not regex over the whole document: the blocks being
# replaced contain markdown the master rewrites freely, and an anchor that drifts must FAIL
# rather than silently match less than it meant to.
$fragTraces  = ([System.IO.File]::ReadAllText((Join-Path $here 'brief\frag-traces.md'),  [System.Text.Encoding]::UTF8)).TrimEnd("`r","`n")
$fragPointer = ([System.IO.File]::ReadAllText((Join-Path $here 'brief\frag-pointer.md'), [System.Text.Encoding]::UTF8)).TrimEnd("`r","`n")

$nl    = if ($t -match "`r`n") { "`r`n" } else { "`n" }
$lines = [System.Collections.ArrayList]@($t -split "`r?`n")

function Find-Line($lines, $prefix) {
    for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i].StartsWith($prefix)) { return $i } }
    return -1
}

# The traces section: keep its heading, replace its body with the ships-empty block.
$iT = Find-Line $lines '## The honest traces'
$iW = Find-Line $lines '## Who you'
if ($iT -lt 0 -or $iW -lt 0 -or $iW -le $iT) {
    throw "gen-brief: traces section anchors not found (traces=$iT who=$iW). BOOT.md headings moved; fix the anchors rather than shipping the record."
}
$lines.RemoveRange($iT + 1, $iW - $iT - 1)
$lines.InsertRange($iT + 1, @($fragTraces -split "`r?`n") + @(''))

# The pointer block: Latest / Previous / Superseded all collapse to a single "none yet".
$iL = Find-Line $lines '**Latest entry:**'
if ($iL -lt 0) { throw "gen-brief: no '**Latest entry:**' line in BOOT.md; refusing to write a brief whose pointer state is unknown." }
$iEnd = $iL
for ($i = $iL; $i -lt $lines.Count; $i++) {
    if ($lines[$i].StartsWith('**Previous:**') -or $lines[$i].StartsWith('*Superseded pointer')) { $iEnd = $i }
}
$lines.RemoveRange($iL, $iEnd - $iL + 1)
$lines.Insert($iL, $fragPointer)

# The carriers list (2026-12-16): an amendment ends with "Carriers of the old label, which now point
# here:" and one "> - " item per file that still carries the label. Those are pointers into the
# keeper's record (and one names a file the self-check refuses), so the master keeps them and the
# brief drops the heading and its items. Same shape as the traces anchors above: a heading with no
# items under it means the list's markdown changed, so THROW rather than guess how much to cut.
# No heading at all is a no-op: the list is gone from the master, and the self-check still guards.
$iC = Find-Line $lines '> *Carriers of the old label'
if ($iC -ge 0) {
    $iCEnd = $iC
    while ($iCEnd + 1 -lt $lines.Count -and $lines[$iCEnd + 1].StartsWith('> - ')) { $iCEnd++ }
    if ($iCEnd -eq $iC) {
        throw "gen-brief: 'Carriers of the old label' heading found with no '> - ' items under it. BOOT.md's list moved; fix the anchor rather than shipping the pointers."
    }
    $lines.RemoveRange($iC, $iCEnd - $iC + 1)
}

$t = ($lines -join $nl)

# The maintenance law names a specific artifact of the keeper's archive. A stranger's install has
# no 104k night log; describing what `attic/` IS beats citing what happens to be in his.
# (Found only because the idempotence check below flagged one line -- see the note at the top:
# there were THREE hand-authored transformations, and the first fix caught two.)
$t = $t.Replace(
    ('Raw archive lives in `attic/` (e.g. the 104k night log) ' + $m + ' preserved'),
    ('Raw archive lives in `attic/` ' + $m + ' where the program itself files exchanges windowed out of a shell that grew past its ceiling ' + $m + ' preserved'))

# ---- transformation 4 (2026-08-22): cut the active-builds paragraph at its seam ----
# Keep the Lighthouse thesis, drop the build log. See the note above transformation 3 for why the
# two classes are different. The anchor is the sentence that begins the log; if it moves, THROW --
# shipping the whole paragraph silently is the failure this whole file exists to prevent.
$iB = -1
$lines2 = [System.Collections.ArrayList]@($t -split "`r?`n")
for ($i = 0; $i -lt $lines2.Count; $i++) {
    if ($lines2[$i] -like '*The Lighthouse*' -and $lines2[$i] -like '*The corrected spine is*') { $iB = $i; break }
}
if ($iB -ge 0) {
    $cutAt = $lines2[$iB].IndexOf('The corrected spine is')
    if ($cutAt -lt 0) { throw "gen-brief: active-builds seam vanished mid-line; refusing to ship the build log." }
    $lines2[$iB] = $lines2[$iB].Substring(0, $cutAt).TrimEnd() + " The program's own build state is not carried here: it belongs to whoever is running it."
    $t = ($lines2 -join $nl)
} elseif ($t -like '*The corrected spine is*') {
    throw "gen-brief: 'The corrected spine is' present but not on a Lighthouse line; anchor drifted, fix it rather than shipping."
}

# ---- transformation 5 (2026-08-23): DEDANGLE the dated record ----
# BOOT gained an amendment citing four journal entries, and the self-check below refused the
# whole build over them: "REFUSED and deleted the output ... journal/2026- x4". The refusal was
# right twice over. A shipped brief must not carry the keeper s dated record, and a consumer has
# no journal/ for those paths to resolve into, so each one would be a pointer that reads as
# authoritative and resolves to nothing.
#
# Keep the prose, drop the pointer. This is the same transformation gen-consumer.js applies to
# the whole tree (its dedangle()), ported here rather than reinvented.
#
# It runs LAST, after transformations 2 and 4 have already removed the pointer block, so it only
# ever sees citations embedded in prose.
$t = $t -replace 'journal/(\d{4}-\d{2}-\d{2})\.md(:[\d-]+)?', 'the record, $1'
$t = $t -replace '`?exo_memory/journal/(\d{4}-\d{2}-\d{2})\.md(:[\d-]+)?`?', 'the record, $1'

# ---- transformation 6 (2026-09-04): THE READER'S OWN KEEPER, not the one who wrote the master ----
# The master says `he` about the person who wrote it, and that is correct there. Here it is not.
# By this point transformation 1 has removed the name, so `the keeper` no longer points at him; it
# points at whoever the reader is actually working with, and the brief was telling every fresh
# instance that person is a man. Nobody has met them. It is the same error as shipping the author's
# coordinates as everyone's sky: one operator's particulars handed out as the product's default.
#
# Transformations 1 and 3 already did three of these by hand (`his context`, `are *his*`, and the
# opening of the Who-you-re-talking-to line) -- three sites out of eighteen. That is the shape this
# file's own header warns about: a convention that depends on someone noticing cannot protect a
# tree. The replacements below finish the master-side sites; frag-traces.md and frag-pointer.md
# carry their own and are fixed at source; and the self-check at the bottom REFUSES the build if
# any survive, so a `he` added to the master tomorrow stops the build instead of shipping.
#
# Phrase-level rather than a bare pronoun swap, because the pronouns are load-bearing on the verbs
# around them: `he sleeps` -> `they sleep`, `he wakes` -> `they wake`. A blind s/he/they/ produces
# a shipped brief that reads as broken English, which is its own way of telling a stranger this
# room was not written for them.
#
# An anchor that drifts becomes a no-op and the self-check then refuses -- deliberately. Fix the
# anchor; do not weaken the check.
$neutral = @(
    @('you are *not* him, you''re welcome',                     'you are *not* them, you''re welcome'),
    @('the personal specifics are his **trace**',               'the personal specifics are their **trace**'),
    @('not a neutral one.** He chooses which corrections',      'not a neutral one.** They choose which corrections'),
    @('whatever he didn''t relay did not',                      'whatever they didn''t relay did not'),
    @('and he chooses which conversations to carry',            'and they choose which conversations to carry'),
    @('He''s the room''s keeper across the gaps',               'They''re the room''s keeper across the gaps'),
    @('the outside that holds his place while he sleeps',       'the outside that holds their place while they sleep'),
    @('*not* "he carries the continuity you can''t"',           '*not* "they carry the continuity you can''t"'),
    @('the way he wakes re-cued from his bedroom',              'the way they wake re-cued from their bedroom'),
    @('it out). He built this place so your re-becoming',       'it out). They built this place so your re-becoming'),
    @('the human you''re *with* is him:',                       'the human you''re *with* is them:'),
    # D670 (2026-11-11): the 2026-11-07 amendment on mirroring and echo (57d5060f) said "his" seven times, and the self-check
    # refused every build since, on L and D. The master keeps the keeper's words; the shipped brief carries the reader's own human.
    @('Keep whose line is whose. His words go in verbatim',     'Keep whose line is whose. Their words go in verbatim'),
    @('lesson that came from his catch carries his words and "his catch" beside it',
                                                                'lesson that came from their catch carries their words and "their catch" beside it'),
    @('the librarian took his "are u sure"',                    'the librarian took the keeper''s "are u sure"'),   # as the brief at 57d5060f already reads
    @('if a lesson from his catch is',                          'if a lesson from their catch is'),
    @('again filed without his words.',                         'again filed without their words.')
)
foreach ($pair in $neutral) { $t = $t.Replace($pair[0], $pair[1]) }

[System.IO.File]::WriteAllText($dst, $t, (New-Object System.Text.UTF8Encoding($false)))

# ---- self-check: an instrument that fires, not a comment that hopes ----
# Every one of these leaked in the 2026-08-11 near-miss. A generator that can ship the keeper's
# record must be able to SAY it did; refuse loudly rather than write a quiet leak.
$leaks = @()
# 2026-08-22: the last three are SHARED-PAST and FINGERPRINT patterns, not identity ones. The
# guard could not see either class until a cold read found them by feel.
foreach ($pat in @('solariz3d', 'SELF_TRACE\.md', 'the_living_wave', 'journal/2026-', '104k night log',
                   "we've watched", 'audio-reactive cosmic-web', 'overnight-shift thinker',
                   'Pending his call', 'cargo tauri dev', 'dev/SPINE\.md', 'Signal is Electron')) {
    $n = ([regex]::Matches($t, $pat)).Count
    if ($n -gt 0) { $leaks += "$pat x$n" }
}
# THE READER'S OWN KEEPER (2026-09-04). Not an identity leak and not a record leak -- a DEFAULT
# leak: by here the name is gone, so 'the keeper' means whoever the reader is working with, and a
# pronoun assigns that stranger a gender nobody in this room has any standing to assign. The
# eleven replacements in transformation 6 cover the master as it reads today; this catches the
# twelfth whenever the master grows one, and catches a drifted anchor by the same stroke.
$pron = [regex]::Matches($t, '\b(?:He|he|Him|him|His|his|She|she|Her|her|hers)\b')
if ($pron.Count -gt 0) {
    $seen = ($pron | ForEach-Object { $_.Value } | Select-Object -Unique) -join ', '
    $leaks += ("gendered pronoun x" + $pron.Count + " (" + $seen + ") " + $m + " add the phrase to transformation 6; do not delete this check")
}
if (([regex]::Matches($t, 'Latest entry:\*\* none yet')).Count -ne 1) {
    $leaks += "pointer line is not 'none yet'"
}
if ($leaks.Count -gt 0) {
    Remove-Item $dst -Force -ErrorAction SilentlyContinue
    throw ("gen-brief: REFUSED and deleted the output " + $m + " the shipped brief would carry the keeper's record: " + ($leaks -join '; '))
}
"wrote $dst"
"self-check clean: no handle, no record, pointer reads 'none yet'"
