# Bug, his: the hub's skin list does not drop down (librarian, D, 2026-12-26 16:0x)
**HIS, 16:01:** "skin menu is broken i think too, it doesnt do the drop down"
**What he will see:** he clicks Skin and sees the car's skins, every time; with one skin it says so in words, instead of a dead box.
TIER: check it.
Checked:
- `app/home/drive/layer.js:181`: the list is **switched off when the car has fewer than two skins**. Nothing says why, so it looks broken. The car last raced from the hub (`launch/race.ini`, 15:22) is one to look at first; its skin count stands in the librarian's note.
- It is a plain Windows-drawn list (`layer.js:59`); no style of its own for the switched-off state found.
Not known: which car he had chosen; whether the list opens at all on a car with several skins, in the INSTALLED program. Its browser runs with `--in-process-gpu` (`src-tauri/src/store.rs:25`, since 12-25), and lists that do not show are a known kind of fault in WebView2 (search summary; no page ties it to that switch). A hidden Chrome will not show this: look in the program itself, with the switch and without.
The piece: 1. try the list in a copy of the installed program on a car with two skins and one with one. 2. If it never opens: the hub's own list, as Change car has. My lean is that in any case: a row a skin with its preview picture (`previewPath` is there), dressed as the car list. 3. One skin: the skin's name in plain words, no box. The same for Layout, Weather and Track state, which are the same kind of list.
**Wrong if** he clicks and nothing happens, on any car.
