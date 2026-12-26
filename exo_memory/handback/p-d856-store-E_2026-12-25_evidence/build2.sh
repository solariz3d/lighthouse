O=C:/consonance-scratch/e-d856-out; cd C:/consonance-scratch/e-d812-whole
rm -rf $O/src2 && mkdir -p $O/src2 && git ls-files -c -o --exclude-standard | tar -cf - -T - | tar -xf - -C $O/src2
mkdir -p $O/src2/src-tauri/dist && echo x > $O/src2/src-tauri/dist/index.html; cd $O/src2; export CARGO_TARGET_DIR=$O/target
"$HOME/.cargo/bin/cargo.exe" tauri build --no-bundle --ci --config $O/trial.conf.json || exit 1
cp $O/target/release/t180-track-builder.exe $O/exe/new.exe; sha256sum $O/exe/*.exe
cd src-tauri && "$HOME/.cargo/bin/cargo.exe" test --release --lib store:: 
