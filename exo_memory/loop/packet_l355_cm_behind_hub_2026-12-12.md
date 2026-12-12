# L355: Content Manager's launch window stays behind the hub until the game opens (machine L, 2026-12-12 ~06:0x)

Written by the librarian. His words, verbatim, 05:56: "the screen flip to the track thumbnail works good, but i wonder, do you think you could place the content manager window that opens behind hub until the main game opens so you can see it without the thing obstructing the view of the hub, you know what I mean? When you laucnh drive, a little sub window of content manager opens up to load"

Base: builder main 047b97cdedc0 (train 3). TIER: check it — seen at once: yes (his next build); cheap to undo: yes (one flag).

## What is there (read at 047b97c)
- `src-tauri/src/launch.rs:1-24`: GO starts `"Content Manager.exe" "acmanager://race/config?configFile=…"` with CREATE_NO_WINDOW (:478); "CM's own windows still show". The process is started and never waited on. `acs_running()` (:527) reads tasklist.
- No code sets the hub's window order today: no `always_on_top` call outside `src-tauri/gen/schemas`.

## The ask, as a behaviour
From GO until the game's own window is up, the hub stays in front and CM's small loading window sits behind it. Then the game takes the screen as it does now.

## The librarian's lean (the pane checks it against the real windows before building)
- **Lean A, preferred:** the hub's window goes always-on-top at GO and drops it when the game's window exists. Use Tauri's `set_always_on_top`; no Win32 enumeration of CM's windows.
  - "Exists" means acs.exe has a visible top-level window, not merely that the process has started. The process starts before its window, and dropping too early brings CM back on top.
  - A hard cap (the pane picks it from a measured launch time, with the figure) drops it regardless.
  - It drops at once on any launch failure the hub can see.
- **Lean B:** find CM's launch window by its process and send it to the bottom (SetWindowPos HWND_BOTTOM). Name it only if A fails on the real machine.

## The risk to design against, said plainly
CM can show its own dialogs: an error, a missing-content prompt, or its full window when it was closed before GO (launch.rs:17: "a call when CM is closed IS CM"). With the hub on top, he would not see them and the launch would look hung.
- The pane finds out, on the real machine, what CM shows in those cases.
- The design must surface them: drop the topmost when CM's window is not the small loading one, or when the cap hits.

## Proof
- Unit rows for the state: GO → on top; the game's window up → off; cap → off; failure → off.
- One live run on his laptop, ANNOUNCED to him by the chair before it opens (AC and CM on his screen). Back up `replay\temp` first.
- Pictures or a short screen clip of the hub staying in front while CM loads, and of AC taking the screen.
- Falsifier: if any launch leaves the game behind the hub, or hides a CM dialog that needs him, this design is wrong.
