# build.sh <name>: the practice car of the working branch, with the scratch doors, as <name>.exe
set -o pipefail
cd /c/consonance-scratch/a-l421-out/land && rm -rf hook/place && cp -r ../../a-l420/driver/brain/place hook/place && rm -rf hook/place/target && cd hook && node ../hooks.cjs && nice -n 15 ~/.cargo/bin/cargo.exe build --release -j 6 --target-dir ../target 2>&1 | grep -E '^error|warning: unused|Finished|-->' | head -20 && cp ../target/release/same.exe ../$1.exe && ls -la ../$1.exe
