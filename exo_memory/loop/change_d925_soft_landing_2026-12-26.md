# The flight lands softly, both ways (librarian, D, 2026-12-26 14:0x), to Echo

**HIS, 14:00:** "yeah the flight is good". **14:01:** "but the way the camera comes to a rest each way forth and back its sort of jarring, want the landing to like slowly come smoothly to a stop not just 100 to 0"

REPLACES: in change_d925_quick_and_seamless_2026-12-26.md only what it says of the end of the movement ("no slow start, no stop") and the 5 s at most. The way, the crossing and its speed stay: he likes them.
FILES: app/home/world/areas/protos/flight.js · app/test/protos-flight.test.js

**Cause, checked** in `flight.js` `made()` and in the path of `sweep.json`:
- `span(u)` is the hub's half cosine. Its braking is hardest at the very last moment and then gone at once. Half a second before each end the camera still goes 20 m/s; it loses some 37 m/s every second right up to the stop, there (5.77 s) and at home (12.38 s) alike.
- In the hub that curve moves 28 m; here it moves some 200, so the same end is far harder.

**What must come out**
- The braking fades out as well: it begins earlier, is strongest in the middle of the slowing, and is nothing at the end. The last 1.5 to 2 s are a glide that dies away into the turn round the plate, and at home into rest.
- **Each way has its own soft end.** Back is flown today by the same curve with its time turned round, so a tail made for one end would become a slow start on the other way. The start stays as quick as it is.
- The look and the lens come to rest with the eye, not before it and not after.
- Turning back on the way still goes on from the speed it has.
- It may take about a second more. The crossing is not made slower for it.
- One film, both ways, 60 frames a second, to him at once.

TIER: check it. seen at once: yes; cheap to undo: yes
**Wrong if** he still feels it stop; or he says it drags; or the start of either way has become slow.
