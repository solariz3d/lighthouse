#!/bin/bash
# r.sh: this machine's wrapper (D). Usage:
#   ./r.sh sheet N [every] [tag] [range]     small frames of part N every `every` s (default 2.0), then the contact sheet
#   ./r.sh still N T [tag]                   one 960x540 still of part N at film second T
#   ./r.sh full N [N ...]                    every frame of each part, then its clip with the voice
# Every Blender run goes through the room's lock, at below-normal priority.
cd "$(dirname "$0")"
export PATH="/c/Users/nname/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin:$PATH"
B="C:/Consonance/blender/blender-5.2.5-windows-x64/blender.exe"
PY=/c/Consonance/film-env/venv/Scripts/python.exe
LOCK="C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js"
blend() {   # label, then render.py's arguments
  local label="$1"; shift
  node "$LOCK" --run --cmd "third place film: $label" -- cmd //c start //b //belownormal //wait "" "$B" -b --factory-startup -P render.py -- "$@" 2>&1 | grep -E "RENDER|Error|Traceback|line [0-9]+|heavy-run" | head -12
}
what="$1"; shift
case "$what" in
  sheet)
    n=$1; every=${2:-2.0}; tag=${3:-sheet}; range=$4
    rm -rf "out/p$(printf %02d $n)/draft_$tag"
    blend "sheet p$n" --part $n --every $every --w 480 --h 270 --tag $tag --redo ${range:+--range $range}
    "$PY" assemble.py sheet $n --tag $tag --cols 6 ;;
  still)
    n=$1; t=$2; tag=${3:-one}
    blend "still p$n" --part $n --at $t --tag $tag --redo ;;
  fstill)   # one still in the finish pass: N T [tag] [w] [h]
    n=$1; t=$2; tag=${3:-fin}; w=${4:-1920}; h=${5:-1080}
    blend "final still p$n" --part $n --at $t --tag $tag --quality final --w $w --h $h --redo ;;
  full)
    for n in "$@"; do
      blend "full p$n" --part $n
      "$PY" assemble.py clip $n
    done ;;
esac
