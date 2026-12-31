# Idea, his: flat out is the rest state (librarian, L, 2026-12-31)

HIS, 07:25: "i had an idea that could be stupid, but instead of driving the t-180 how it is setup now, like a normal car, if you do nothing you are off the accelerator and brake, what if it was inverted, the car is always flat out on the throttle, but then it modulates it with brakes and letting off, as well as turbining when it should"

**Where it stands today (read):** the foot is `1.2 x tanh(out)` cut to -1..1 (`driver/brain/net/src/learn.rs:232`, c-l420 1294233). The network's zero is the foot off everything. 
**What speaks for it:**
- His own lap: flat 78.4 s, part gas 2.2, off 6.8, brake 11.1. Ours, the coach it copies: flat 55.4, part 26.8, off 19.9, brake 19.8 (`research/t180_one_brain_2026-12-31/6.md:32`).
- A published driver model gives flat out half of the axis's upper side, so that it can hold 100 % as people do (https://arxiv.org/html/2412.03803, read: "a value of 0.5 maps to 100% throttle"). Ours reaches flat only at 0.83 of its range. A zero that means flat I found in no paper: two searches, not a proof that there is none.
**What it does not do by itself:** moving the zero in a network that is already taught changes nothing, for its last numbers can be moved the other way and it presses the same. It counts where the network is unsure, in the tries by chance, and in what the lesson pulls it toward.
**So, for the next round of practice (Charlie's), one change, tried beside the same lesson without it:**
1. Flat is the wide, easy part of the axis; a lift or the brake is what it must ask for. The taught version is carried over so that it presses the same at the start.
2. As the pull to the coach fades (`practise --fade`), it fades toward flat, not toward nothing. Today, once that pull was gone, Thunderhead got worse (Charlie's hand-back, item 6): something to lean on may help there, and may hurt; the trial says.
3. The override stays its own button, asked for each time: heat (his own 0.24 of the time).
**The danger:** unsure means flat out. A slide met for the first time is then met with the foot down; this morning's first drive left the road with the foot flat. So the slides come into the same lesson.
**Wrong if** at the same lesson, on the road never taught, it loses the car more often and gains no metres a second.
