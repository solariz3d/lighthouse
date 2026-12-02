# Packet: the overlay's car dot at speed, and the map anchored bottom-left (D, 2026-12-02 11:3x)

TIER: just do it — seen at once: yes (on his stream); cheap to undo: yes (overlay git, one restart)

**His words, 11:37, with his screenshot** (`C:\Users\nname\Pictures\Screenshots\two problems, move it down more and then the dot that is the car becomes wayy too big and luminesce at speeds to see the position it becomes too bright cant see in pic tho.png`):
"the light needs to be like, smaller when the car picks up speed, it becomes too muddy to see the real position on tight tracks, also i want it lower to be bottom left, but then see it means no tracks should clip off the screen or be off center bc of a different shape"

1. **The car at speed:** the dot and its glow stay small and crisp at every speed; the speed shows in the trail's colour and length, not
   in a bigger, brighter blob over the car. On a tight track the car's exact position must be readable at 800+ km/h.
2. **Bottom-left anchor:** in `/all`, the map's drawing hugs the bottom-left corner of its box (today it is centred, so Coast floats with
   empty space under it, his red arrows). Fit unchanged (no stretch, no crop, P's rotation and width rules), only the alignment: a wide
   track sits on the bottom edge, a tall one on the left edge, every track fully on screen.
Build, restart once, one line to the librarian. He looks on stream.

## Amended 11:4x: the page reloads itself on a new version (his 11:41: "i dont know if the new overlay is on, track seems to be same spot")
Found: the server was on d3bfe16, but his Streamlabs Browser Source kept the page code it had loaded before, because a restart only
reconnects /live. So every page checks the overlay's version (a field on /status or in the live stream) and reloads itself once when it
changes. Just do it; restart once.
