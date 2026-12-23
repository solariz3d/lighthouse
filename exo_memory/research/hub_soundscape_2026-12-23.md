# The hub's sound: speakers in a concrete hall, music from another program, a car that starts and revs (web research, 2026-12-23)

Marks: **READ (url)** = page, source file or paper text opened today. **SUMMARY** = a search tool's summary, page not opened or refused. **OWN** = my reasoning or arithmetic, not measured.
Many pages were read through a tool that extracts text; the Spotify clauses, the Web Audio spec and the test code were read as raw text. Nothing was built, run or listened to.
Builds on, and does not repeat: `loop/map_soundscape_2026-12-23-D.md`, `handback/p-d654-audio-C_2026-11-11.md`, `handback/p-d656-sound-A_2026-11-11.md`.

## Short answer
- **Echo:** our own eight-line reverb in an AudioWorklet, plus a few computed early bounces per speaker. Keep a ConvolverNode version for the comparison by ear.
- **Hearing it twice:** the copy is taken AFTER the program's own volume and mute, so muting it silences our copy too. Two ways round: send the program to an unused, muted output; or turn it down to 0.005 and multiply our copy by 200.
- **Spotify:** the developer policy forbids overlapping its music with other audio. Whether that policy reaches an app that uses none of Spotify's tools is not stated.

## 1. The room in Web Audio

**Worklet or convolver**
- Giving a playing ConvolverNode a new buffer "may glitch"; the spec advises a new node, "possibly cross-fading between the two". READ (webaudio.github.io/web-audio-api, draft of 21 Dec 2026)
- A convolver costs "Very expensive, and depending on the duration"; part of the work goes to a background thread, but bursts can occur in some browsers. READ (padenot.github.io/web-audio-perf)
- So a convolver holds one fixed room well, and each change of room means two running at once during the fade. OWN
- A delay-line reverb changes length, brightness and level smoothly while it runs, which is what walking needs. D656 already proved the method. OWN
- Its weakness is texture: it can ring or sound metallic, where a good computed room response sounds denser. OWN
- Worklet limits: 128 samples a block, 2.7 ms at 48 kHz, so no memory allocation in the loop. D656's C++ took 0.158 ms per 10 ms for a full scene; plain JavaScript may be 2 to 4 times that. OWN, to be measured.

**Panning**
- HRTF (per-ear filtering) cost is rated "Very" expensive, equal-power "Rather cheap". READ (padenot, as above). I found no figure per source for today's Chromium.
- With HRTF, position changes apply once per block, not per sample. READ (spec)
- Use HRTF for the car and the nearest two or three speakers, equal-power for the rest. HRTF helps on headphones only; over loudspeakers it colours the sound, so offer a headphones switch. OWN

**Changing rooms without clicks**
- One late reverb whose settings glide (about 0.25 s, as D656), rather than one per room. At an opening, blend by distance through it, not by a line on the floor. OWN
- Never set a gain or delay directly; always glide it. The engine player in `blackbox/ui/audioengine.js` already does so. READ (local file)

**Behind concrete**
- High frequencies are blocked more than low ones. READ (resonance-audio.github.io, concepts)
- Per source: one gain and one low-pass, glided, on the direct sound only. The echo send stays up; muffling both is what makes it sound like a filter. OWN
- The hub does not move, so "what is hidden from where" can be a small table worked out ahead. OWN

**Speakers that point**
- PannerNode has an inner angle, outer angle and outer gain. READ (spec). The cone changes level only, not tone. Real speakers lose treble first off to the side, so add a low-pass driven by the angle. OWN

**Libraries**
| library | licence | state | use here |
|---|---|---|---|
| Resonance Audio web SDK | Apache-2.0 | archived, read-only since 19 Apr 2026; last code push Mar 2022. READ (GitHub) | read for ideas, do not depend on it |
| Omnitone | Apache-2.0 | last push 8 Dec 2026, not archived. READ (GitHub API) | decodes surround fields only, no room |
| three-steam-audio, a community build of Steam Audio in WASM | Apache-2.0 | v0.1.0-beta.3, 10 Aug 2026; 7 stars. READ (GitHub API) | nearest to a ready answer, but young |
| Steam Audio itself | Apache-2.0 | active, push 2 Dec 2026. READ (GitHub API) | I found no browser build from Valve |
- three-steam-audio has HRTF, ray-traced occlusion and parametric reverb with tracing in a worker. It has no convolution reverb and no baked rooms, and a node that fails to start outputs silence. READ (github.com/kwaa/three-steam-audio)

## 2. A speaker in a hall, not a filter
- The first sound gives direction; early reflections "give us an impression of the size and shape of the room"; late reverb is where separate bounces can no longer be told apart. READ (resonance-audio concepts)
- Film did this by hand: a clean track, plus two re-recordings in a real space, staggered by a couple of frames, blended to taste. READ (designingsound.org, Murch on worldizing; also lucasfilm.com)
- A game example: "worldizing them, adding random scoop/sweep EQ's, sprinkling some first reflections". READ (asoundeffect.com, The Ascent)
- I found no game team's written recipe for music from in-world speakers with settings. The recipe below is OWN, from those parts:
  1. **The box, once, before the split:** roll off below about 60-80 Hz and above about 12-14 kHz for a big hall speaker, with slight saturation. A narrow telephone band is the "filter" sound to avoid.
  2. **Direct:** distance level, angle tone, occlusion, HRTF.
  3. **Early:** 4 to 6 delayed copies per near speaker from real geometry (floor, ceiling, nearest walls or pillars), each panned to where it comes from. In a low, wide hall the floor and ceiling bounces matter most.
  4. **Late:** one shared reverb. Its level hardly falls with distance while the direct sound does. **That changing balance is what says "you are walking in a hall".**
- **Size, for scale (OWN):** about 114 m across (`loop/map_round_hub_2026-12-22-D.md`), assumed 6 m high with open sides: roughly 61,000 m³ and a 3 to 4 s decay by Sabine. The formula is poor for flat rooms, so treat it as a ceiling. Direct and echo are then equal at only about 7 to 15 m from a speaker, so beyond that the music turns to wash. Start nearer 1.5 to 2 s, with less bass in the echo.

**Several speakers, one track**
- Hollow coloration is worst when both copies come from the same direction, is "considerably reduced with a separation as small as 10°", and falls as the level difference grows. The test did not vary reverberation. READ (Moulin and Corteel, AES 152, l-acoustics.com PDF)
- Wwise can play one sound from many positions using one voice, the levels summing. SUMMARY (Audiokinetic pages refused to load)
- So: one decoder, one clock, many outlets, never separate players that drift. Pointed speakers with overlap kept small. OWN
- **Do not simulate travel time on the direct sound.** It would sweep a comb filter and bend the pitch as you walk. Beyond about 10 m of path difference (30 ms) copies start to split into echoes, so put the time differences in the early and late parts only. OWN, using the paper's 30 ms figure for speech.
- Feed the late reverb one mono sum of the music, not each speaker's copy. OWN

**Under the engine**
- One team moved from plain volume ducking to ducking by frequency because volume-only sounded cluttered. SUMMARY (Audiokinetic, Baldur's Gate 3)
- Here: as revs rise, dip the music about 3 to 6 dB, mostly 80-500 Hz, 50 ms down and 600 ms back. Duck the direct more than the echo, or the hall seems to shrink. OWN

## 3. Taking one program's sound on Windows

**Before or after its volume and mute? After. The two sources first disagreed, and the later one corrected itself.**
- Measured on `windows-2022`: session muted or at volume 0 gives digital silence; volume 0.5 gives exactly -6 dB; changes follow within 0.5 s. READ (github.com/spytify/spytify/pull/641)
- A second project claimed the opposite on 9 Nov 2026 (peresmeshnik PR 12). Its test, changed 10 Nov, now says the loopback is taken "AFTER the session volume (at 0 it is silence)"; the first test had measured leftover buffer. READ (its `tests/test_windows_audio.py`, `capture_windows.py`). Its runner was build 26100.
- **The output DEVICE's mute and volume do not touch the copy:** levels stayed put with the device muted. READ (github.com/milkman-wang/EarPair/pull/3; ALVR pull 3432 says the same)
- None of this was tried on our build (26300) or with the real Spotify program. Microsoft's page does not say either way. READ (learn.microsoft.com, ApplicationLoopback sample)

**Not hearing it twice**
| way | good | bad |
|---|---|---|
| **A. Send the program to an unused output and mute that output** | full quality, no driver, nothing of the program's volume changed | needs a spare output (a monitor's HDMI, say); if the hub closes, music stays silent until switched back |
| **B. Turn the program down to 0.005, multiply our copy by 200** | works with one output | a faint -46 dB original remains; needs careful give-back |
| **C. A virtual sound cable** | the usual tool | a driver to install; VB-Cable is donationware with its own distribution terms. READ (vb-audio.com) |
| **D. Mute the program** | - | **does not work: our copy is silent too** |
- For A: Spotify's Windows program has its own "Audio output" list. READ (support.spotify.com, exclusive mode). For other programs, EarTrumpet sets the output per program with `SetPersistedDefaultAudioEndpoint`. READ (its source). That interface is undocumented and has separate variants by Windows version, so it can break; asking the user to choose in Windows' Volume mixer is safer. A as a whole is two proven facts joined: OWN, untested.
- For B: the project's automated test demands at least 40 dB between signal and error at every level from 0.01 to 0.002, and level within 0.5 dB. READ (same test file)
- **B's traps:** Windows remembers a program's volume and mute after it quits or crashes, so a crash of ours leaves the user's Spotify almost silent. READ (spytify 641). Save the old level to disk first and restore at next start. If the user raises the volume while we multiply by 200, it blasts: drop the gain at once when a block is too loud to be ducked, and put a limiter last. New sessions must be ducked as they appear. READ (`capture_windows.py` does all three but the limiter)
- Exclusive mode in Spotify takes sole control of the device. READ (support.spotify.com). It must be off. OWN

**Delay:** Windows' shared buffer is 10 ms by default. READ (learn.microsoft.com, low-latency audio). I found no measured figure for process loopback itself. Plan 50 to 150 ms in all: 10-20 capture, 30-100 safety buffer to the page, 10-30 out. OWN. For music nobody can tell; for a video's sound the lips would be off.
- The two clocks can drift: let the buffer steer a tiny resample, or it clicks every few minutes. OWN
- `capture_audio.rs` gives mono analysis windows with a 1 s buffer, so its opening code can be reused but the stream must become stereo float. READ (local file, lines 110, 174)

**Minimum Windows:** Microsoft says build 20348. READ (sample page, and AUDIOCLIENT_PROCESS_LOOPBACK_PARAMS). In practice two projects allow Windows 10 version 2004 (19041). READ (peresmeshnik `main.cpp`; ALVR 3432). Try to open it and handle failure; promise Windows 11 only. OWN

## 4. What Spotify's pages say (facts only)
**Developer Policy.** The page is headed "Effective as of 7 January, 2027"; until then the version "Effective as of 15 May, 2025" applies, and it holds the same three lines. READ (developer.spotify.com/policy, and its archived copy of 5 Dec 2026)
- "Do not permit any device or system to segue, mix, re-mix, or overlap any Spotify Content with any other audio content (including other Spotify Content)."
- "Do not synchronize any sound recordings with any visual media, including any advertising, film, television program, slideshow, video, or similar content."
- "Do not create a game, including trivia quizzes."

**Developer Terms,** "Last Updated: December 8, 2026". READ (developer.spotify.com/terms)
- An SDA is "any application, website or service that accesses the Spotify Service or Spotify Content through, or which incorporates, the Spotify Platform". The Platform is "our developer tools and materials (e.g. APIs, SDKs, Widgets...)".
- Not allowed: "facilitating "stream ripping" or other functionalities that make it easier for users to capture or otherwise make permanent copies of Spotify Content."

**Terms of Use (users),** "Last Updated: September 4, 2026". READ (spotify.com/us/legal/end-user-agreement)
- "limited, non-exclusive, revocable permission to make personal, non-commercial use of the Spotify Service and the Content"

**User Guidelines,** no date shown on the page. READ (spotify.com/us/legal/user-guidelines). Listed as not permitted:
- "copying, reproducing, redistributing, "ripping," recording, transferring, performing, framing, linking to or displaying to the public, broadcasting, or making available to the public, or any other use which is not expressly permitted under the Agreements or applicable law"

**Unclear:** whether an app that only takes Windows' copy, with no Spotify tool, is an SDA at all; whether passing sound through live, storing nothing, is "recording" or "capture"; whether adding echo is "modifying". The pages do not address live re-routing. Using their player tools in the page would clearly bring the overlap and game lines into play.

## 5. The engine
- What blackbox learned still leads: play every layer the car's own bank authored, with its own trigger ranges, curves and pitch roots; 6 to 15 sound at once, not two. READ (`blackbox/ui/audioengine.js`, header)
- Usual practice: loops about every 500 rpm, every 250 below 2500; stretched further they sound wrong; crossfades half the spacing; full-throttle loops 1-2 s, idle 3-5 s. READ (boomlibrary.com, engine primer)
- The real rpm of a loop is not its label ("4000" may be 4013), so two loops beat against each other in a crossfade. READ (same). Blackbox found the same in our banks.
- Crossfading unsynchronised loops cancels in the middle and goes hollow; pitch beyond about ±10% shifts the engine's body tones too. READ (arcellasound.com, a studio's blog, one opinion)
- On-throttle and off-throttle are different sounds at the same revs. READ (both pages)
- **What gives the loop away (OWN):** steady idle with no wander; revs moving in straight lines; load following revs; all layers starting at sample 0. So: a small rev model with inertia (fast up, slower down, overshoot into idle), throttle leading revs, idle wander of 1-2%, random loop starts, one-shot start and shut-off under a fade.
- Starter samples are known for one car only (the map). A car without one needs a decision, not a guess.
- In the hub, let the hall supply the echo; do not add any to the engine itself. OWN

## 6. The build, in steps
Costs are seat work, OWN guesses, not measured. Each step stops if its check fails.

| step | what | size | check |
|---|---|---|---|
| 1 | Worklet reverb with gliding settings, early bounces, box tone, written against an offline context | medium | sound files: decay matches the setting; ring, spiral and outside differ; no step while walking; steady tone no louder in a long room |
| 2 | **His listening page:** one car, two speakers, one track, a walk; our reverb and a convolver version, level-matched and unnamed | small | the test below |
| 3 | Engine: blackbox's player moved over, rev model, start and stop | medium | pitch follows revs; no click at start, stop or crossfades |
| 4 | His own files: decode once, feed all speakers | small | speakers stay sample-locked for 30 minutes |
| 5 | Another program: quiet-tone test on our build first (muted, 0.005, device muted), then stereo capture, way A, then B with save and restore | medium to large, the riskiest | kill our app mid-play: the program's volume comes back at next start |
| 6 | Into the hub: speaker objects, slider, off when hidden or a game starts | medium | page work under 0.2 ms a frame; no dropouts while the scene is heavy |

- Running cost to expect: under 5% of one core for the reverb, 3 to 5 HRTF sources and the engine's layers. OWN; measure in step 1.
- Keep Spotify out of anything others download until section 4's unclear points have an answer. His own files have no such question. OWN

**The listening test that would sink it**
Headphones, levels matched, order hidden. The same 30 s walk: beside a speaker, 40 m away, behind concrete, out to the desert.
1. Eyes shut, can he point to the speaker, and say near or far? If not, the direct and early part is wrong.
2. Switch to dry music with a low-pass at the same loudness. **If ours is not plainly "a speaker in a big hall" against that, stop.**
3. Stand between two speakers and turn, then walk. Any swirl, hollowness or flutter sinks the several-speaker plan: go to one speaker heard at a time.
4. Idle for 60 s, then three revs. If he can hear the idle repeat, the engine fails.

**Weakest point:** whether an eight-line reverb sounds like concrete or like an effect. Nothing I read settles that; only step 2 does. Next weakest: way A and way B are untested with Spotify on our Windows build.
