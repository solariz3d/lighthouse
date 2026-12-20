# shared by pair.sh and serial.sh (D751 slots, O)
TREE=C:/consonance-scratch/o-d751-slots
CARGO=/c/Users/nname/.cargo/bin/cargo.exe
export CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target
cd "$TREE" || exit 1
echo "tree: $(git rev-parse HEAD) dirty=$(git status --porcelain --untracked-files=no | wc -l)"
echo "CARGO_TARGET_DIR=$CARGO_TARGET_DIR"
# step <name> <cmd...>: runs it to $EV/<name>.log, writes "<rc> <secs>" to $EV/<name>.rc
step() { local name=$1; shift; local s=$(date +%s); "$@" > "$EV/$name.log" 2>&1; local rc=$?; local d=$(( $(date +%s) - s )); echo "$rc $d" > "$EV/$name.rc"; echo "STEP $name RC $rc SECS $d ($(date +%H:%M:%S))"; }
js()    { step js-suite node consonance/tools/js-suite.js; }
cargo() { step cargo-test "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --no-fail-fast; }
finish() { echo "WALL $(( $(date +%s) - T0 ))s"; echo "tree after: dirty=$(git status --porcelain --untracked-files=no | wc -l)"; worst=0; for f in "$EV"/*.rc; do r=$(cut -d' ' -f1 "$f"); [ "$r" -gt "$worst" ] && worst=$r; done; echo "WORST $worst"; exit $worst; }
