# The desert in the builder is ours, not in the release (librarian, L, 2026-12-25 04:46)

**HIS, 04:42, whole:** "that will be cool, there will be our desert world, but i dont think others should be able to build with it, because my plan is to make my track, then you augment it in ways, building around the track i made to mesh it into the world more, like supports for the track suspended in the air in the right spots, a starting area where the track starts and ends on the ground, and infrastructure just like the circuit we already made, but you will be augmenting the build i make for the t-180 track in the world, u know what i mean? I place the raw track into the world, and you build the extra props around it to make it feel right, but others might not have claude to help with that, so other users on the real release only get the builder for now."

## 1. For Bravo, now, inside the list of environments
- **On his machines:** as drawn. The list, Desert Hub first, Empty last.
- **In the release:** no Desert Hub row. With one environment left there is nothing to choose, so no list is shown: Build opens the builder as it always has.
- **Off unless switched on.** The same exe is copied between L and D and is the one released, so a build flag does not fit well. My lean: a small mark in the app's own data folder, set on L and D only; missing or unreadable means off. The Engineer may choose better. It is a shut door, not a lock: the source is public, and somebody who digs can find it. That is fine.
- **A track drawn in the desert, opened where the desert is off:** it opens on plain ground and says so in one line; its `world` stays in the file, so it is not lost on saving.
- Only the building in it is held back. The desert round the hub stays for everyone.
- **Checked:** neither v0.5.0 nor v0.4.43 names "Build in the desert" (`git grep` on both tags), so nothing is taken from anyone. But `CHANGELOG.md:21` and `:216` at a7851c1d announce it: both lines come out before the next release.

**Wrong if** a fresh install with nothing set shows the desert in the builder; or his own does not.

## 2. How a track of his gets into the world (kept for when he has drawn one; nothing to build yet)
**HIS, 04:43, putting my wording right** (I had said to him that we "build the world around it"): "i think you are misinterpreting me, the world already exists when i make the track within it, but then you make even more props and shit to hold the track up or make it connect more to the world"

0. The desert stands, whole, before he draws. It is where he builds, and it stays as it is; what we make afterwards is added to it.
1. He lays the raw track in the desert and saves it.
2. We read that file, in place, and never move his line.
3. Round it we build: supports under what hangs in the air, standing where the ground and the roads allow; a start area where the track begins and ends on the ground; then the things a circuit has, as on the one that stands.
4. A picture for him before each of these is built, as with everything else.

**Wrong if** a support stands on a road or in the river; or his line is anywhere but where he put it; or it looks like props set beside a track and not a place the track belongs to.
