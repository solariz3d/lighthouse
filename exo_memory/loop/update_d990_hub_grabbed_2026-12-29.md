# Update for Bravo, HUB D990: it happened to him again, 10:02 (librarian)
REPLACES: "4. **The real drag, on D's two screens**" gains the first try below; "What must come out" gains the cover (2 below). The rest stands.
FILES: app/home/page.js · app/test/world-lost.test.js

**HIS, 10:03:** "WOAH THE OLD INTRO IS STILL IN IT WHEN YOU ACCIDENTALLY GRAB THE WINDOW AND MOVE IT AND CVLOSE IT SAYS, THE GRAPHICS CARD STOPPED DRAGING THE HUB AND COULD NOT BE STARTED AGAIN ITS THE SAME BUG AS BEFORE"

## 1. The loss, checked in his log
Copy: `Z:/consonance/lib-land-1229/hub-lost-1003/input-late.log`, last line. 10:02:38, 2004.5 s after the start, "A valid external Instance reference no longer exists.", the same words as 12-28 23:14. The drawing was still 2560x1396 and the window already 1400x860; no new size had come to the page (`sizes` 0).
Read from that, not proven: the hub filled the screen, and taking hold of its bar made it a small window. Whether it also crossed to the other screen the log does not say.
**So try first, on one screen:** the hub filling it, taken by the bar and pulled, there and back. Then across the two screens. Both must come back by themselves. If the first alone loses the card, say so: it is then a thing every player meets, with one screen.

## 2. The old opening behind it
While the hub comes back, `coverSwitch` (`app/home/page.js`) plays the drawn opening again. He does not want to see it there. Make that cover plain dark, fading out when the hub stands; the same when the program has begun itself again (`came`): no opening, dark, then the hub.
Only the first opening of a start he made himself plays an opening. His own hub has a film there (`film:` in `T180Intro.play`); it stays as it is.
**Wrong if** any opening plays after a loss.
