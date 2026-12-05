# T-180 AI driver handoff, 2026-12-05, machine L → next session

The track builder is PAUSED (his 05:44: "pause all track builder and do the build we should have done first"). Everything below is parked on disk, and nothing is lost. The brief is `briefs/t180_export_ai_line.md`, his words to 05:34.

## Where it stands (lap times on L-S2, label key `C:/consonance-scratch/lib-local/track-key-L.md`)
- His record: 1:28.5. AI best: run 11 (car11), laps 3-6 at 99.5-99.8 s, on the head's physics.
- On his v0.12.0 physics with the rate part off (car15), the 11 sections before the jump match run 11 to within 0.1-0.6 s (`handback/p-l296-instruments-P_2026-12-05.md` §12). His physics costs almost no pace.
- **The landing is the open problem.** Without the override the car lands 50-65 m long, nose-down about 22°, and tumbles (car15, E §6). With his override pressed in flight it lands about 22 m past the top (car14+fit, E §5). His touchdown is 3.5 m. His cause, his words 05:12: "the turbine override still isnt modulating the pitch sliding down to land into the lip of the downward climb of the landing".

## Parked builds, in the order to run them (E runs; P scores)
1. **car16** (B, `handback/p-l296-landing-B_2026-12-05.md` §19; car16.sha ef0504b4): the override aim is code in the car. Each frame it predicts the flight, and holds the override while the CG would cross the face top above 0.43 m + 2.0(T−0.4)². Registered rows are in §19.7.
2. **car17** (C, `handback/p-l297-intercept-C_2026-12-05.md` §8): look-ahead steering with K_S = V/(2.6 g), from P's fit. It must carry the override: rebase on car16 if car16 lands, else add `t180_fit_air.txt` to its sha.
3. **inp1** (O, `handback/p-l296-inp1-O_2026-12-05.md`): his real v0.12.0 car driven by inputs (his 05:21 vision). 10/10 offline. C's controller hook (§4 there) is not agreed yet. First on the oval (B §18.5, rows P1-P6), then on L-S2.
4. **Lines and difficulty:** the plan is `loop/plan_t180_lines_difficulty_2026-12-05.md` (A). Step 0 is done: his lateral spread A_s, in P sections §8. Pick SD or half-range, then T1.

## Rules carried
- E's step 2a now checks that the override file or aim is in the car's sha list before AC starts (car15 ran without it).
- Install into AC only with acs.exe at 0 and `RUN-IN-PROGRESS.txt` absent. CAR0=parked.
- His frame: the override places the touchdown. A pane's newest lever does not replace his cause.

## Open for him
- His LB recording (the override timing he flies) is not made yet.
- The difficulty slider and the "third line" between cars (brief 04:45, 04:47).
- When ohyeah's new release lands: revise classic, then the modern controller (his 04:34).
