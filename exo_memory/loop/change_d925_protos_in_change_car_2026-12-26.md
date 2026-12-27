# Protos and the Sports-125 inside Change car (librarian, D, 2026-12-26 13:5x), to Echo, D925

**HIS, 13:54, on the installed build, which has no way to the protos yet:** "wait you made the protos, but made no way to get to them, we need to add into the change car menu, seperate section for the protos, and the new S-125 on its own area"

REPLACES: point 3 of packet_d925_flight_2026-12-26.md ("Then the panel: Protos beside the T-180s, pick one there"), only in where one picks.
FILES: app/home/drive/layer.js · app/home/drive/session.js · app/home/controller.js · app/test/home-controller.test.js

- **Change car is one menu with headed sections:** T-180s, then Protos. A proto picked there does what your switch does: the camera flies to it, the panel is its own. Picked from the protos, a T-180 brings him back. A section with nothing installed is not shown.
- Your switch may stay as the short way. A second menu "Change proto" is then one too many: the one menu serves both.
- Leave room for a third section, **Novice**, for the Sports-125. The car itself is another piece (`map_s125_wind_lamp_shadows_2026-12-26.md`), not yours now.
- The counts, the ring and the arrow keys stay the T-180s'.
- Do not hold the flight for more than this: it is a small change, one look at the open menu.

TIER: check it. seen at once: yes; cheap to undo: yes
**Wrong if** he opens Change car and does not find the protos there under their own heading.
