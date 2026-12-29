# E's carry (D989 opens handed on, 2026-12-28)
- **Hub branch `e-d989-hub` 688c0748**, base fb1b9457. A hub whose browser has no graphics card starts itself again (`store.rs` `open_again`, `app/home/card.js`), twice at most, the second time with the drawing in its own process; then a message and a button.
- **The cause:** drawing inside the browser (`--in-process-gpu`, for the large shader store); its page drawing fails to resize (`ResizeBuffers failed`), the card is lost for that whole browser. A reload, a second page, a new page process: all refused. 7 of 54 openings; 0 of 12 with its own process.
- **Do not use `--disable-skia-graphite`:** 18 of 18 came up, but the browser then says webgpu `enabled_readback`, each frame through main memory.
- **Not run on a build:** 688c0748's one line (the intro off the message), and the dozen: 1 of 12, the bench fell over at its own folder.
- **Bench:** `built-app --starts 12 --stores large,small --until card|world --lose yes`, `--args` for the browser's switches.
- **Still open from D988:** the first minute even at 2.77 ms; next idea one allowance a frame for all, by what the drawing left. Openings of the same code differ by 15 frames in 100: never tell frame shares from one pair.
- **Timings stand in heavy-run's own line**, never in a loop of my own. A check-it piece has two runs: count the build as one before spending them on the cause. `cargo` is not on Git Bash's path: `~/.cargo/bin`.
