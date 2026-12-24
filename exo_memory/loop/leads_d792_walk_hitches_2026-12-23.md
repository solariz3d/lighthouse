# Leads, D792: my guesses at the hitches (librarian, 22:4x, written before opening the chair's)
1. **The beat, not the long frames** (most likely part of it): 4 to 5 ms frames on a 2.78 ms screen take two steps, then one, then two. Dead if the recorder shows over 95 % of frames on the same step count.
2. **The near car's pictures:** the read handed to the page in the app (67 MB in one piece) plus the send. Dead if the longest frames do not fall within 0.5 s of a car's asking.
3. **Garbage:** each frame on foot makes small arrays (`walkCars` filters and sorts all slots, `walk.frame` new Sets), and dropped 67 MB buffers. Dead if long gaps with short script are not there.
4. **Places still coming in:** he opened at 22:38:26 and spoke at 22:40. Dead if they come after the places are all in.
