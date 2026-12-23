# D765: a black mass on the chosen car's paint (his find; librarian, D, 13:40)
**HIS, 13:36, with a screenshot:** "when its spinning or moving around with camera, this black mass will come". He named the file "shadow bug on reflection". `C:\Users\nname\Pictures\Screenshots\shadow bug on reflection.png` (on D only; another maker's car, never committed).

**Seen in it:** a white car on its turntable by day in the installed hub (200fe70f9). A solid black patch with a ragged, blocky edge in the hollow of the flank behind the front wheel, and smaller flecks up to the cockpit. Smooth paint round it.

**First suspect, read in the code, not run:** the screen reflections on the paint. `themes/og.js:362` traces them for every pixel with clearcoat (floor tops and car paint), and `:364` lays the result over the paint at 1.2 times its strength. They only know what is on the screen, so in a hollow the ray lands on the car's own dark inside or behind its edge. That moves with car and camera, as he says; a shadow from the sun would not, since the sun's picture is taken again only every 0.1 degree of sun.
**Second:** normals of the model turned the wrong way in the hollow. Then it would show with the reflections off too.

**First test (one run, one car, several turns):** the same view with the screen reflections on and off. Gone when off: the first. Still there: the second. **Must:** no black patch on any car over a full turn, at three camera heights, day and night; the paint still shines, and the turntable's own mirror, which is a separate thing (`mirror`), is untouched.
**Lean:** leave the paint out of the screen reflections and let the room's own picture light it. Wrong if the paint looks dead beside before.
TIER: check it — seen at once: yes; cheap to undo: yes. First landing if it is ready.
