### Changed

- **Track ▸ Edge apron's Slope is measured from level.** On a banked road 0° is now a level shelf on both sides, and a set slope falls that far below level on both; on a road with no bank nothing changes. Where the high side would then fall too far from the road for the underside to be built under it, it is held back: to at most 24.75° from the road over a 1.2 m underside, 31° over the default 1.5 m and 52.25° over 3 m (measured, 3° inside where the underside first fails). On a 30° bank at the default depth that leaves the high side 1° below level at any slope from 1° up. Track ▸ Edge apron and the status line say where it is held back and at what angle. A track that never sets a slope keeps the apron it had, following the road's tilt at 25°. A track saved by 0.4.41 with a slope set reads the same number from level, so on a bank its apron changes when it is exported again. On a road banked more than 30°, rolled onto its side or upside down, or climbing near vertical, the apron is turned toward level by at most 30° and eases back to the road's tilt.
- **After a grab, a nudge or a hill that reaches the end of the road, the next piece starts steady.** With every field left as
  shown, Extend brings the road's height and sideways line to rest at the end's own value within the piece's first knot span
  (at most 20 m), and holds it there. Before, it carried the slope on along the whole piece: one 2 m sideways nudge at the end
  took a 1,000 m piece 42 m sideways. The road's own turn and climb carry on as before, so a circle stays a circle. Saved
  tracks are unchanged until they are extended.

### Known issues

- **On a straight piece the road as built still re-rounds a flowing bank;** it is exact where the road turns.
- **After a grab that reaches the road's end, Extend with the fields as shown still carries a bank or cup the grab left changing there on along the new piece.** The height and sideways line now come to rest, and the ghost shows what Extend will lay.
- A track saved with a right width does not open in 0.4.40 or older; set the right width back to the width first. 0.4.40 opens a track saved with an apron slope or underside depth but ignores both, drawing and exporting 25° and 1.5 m, and drops them if it saves the track. 0.4.41 opens a track saved with an apron slope and measures that slope from the road's tilt, not from level.
