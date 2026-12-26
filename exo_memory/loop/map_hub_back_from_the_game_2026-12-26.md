# Map: the hub back at once after a drive, and in sooner at the start (the librarian, 2026-12-26 11:0x)

HIS, 10:55: "well how do you think we can load faster, everything that the player can see in the immediate hub, everything else outside of the players view loads in later like a waterfall to avoid chunking, everything is drip loaded in such a way that it never hitches and loads over time, also could it be possible for when someone presses drive to play in assetto, then closes assetto, the hub has like, IDK, saved cached shit to load faster the second time or same speed, load screens for the hub being too long is not good"

**What he will see:** he closes Assetto and the hub is there, as he left it, with no load; at the start the hub sooner, and the rest coming in unseen and without a stop.
TIER, my lean: check it.

## READ FIRST
His words above; `C:/consonance-scratch/c-d799-roads-rec/exo_memory/handback/p-d900-rest-C_2026-12-26.md`; `loop/map_freeze_before_the_hub_2026-12-26.md`; `research/webgpu_loading_without_stops_2026-12-23.md`; `C:/consonance-scratch/c-d807-card/app/home/page.js:228-250`.

## A. Back from Assetto (new, the largest gain for him)
- **Checked, the cause:** the hub throws its whole world away when a race starts (`releaseWorld`, `app/home/page.js`) and builds it anew when the race ends (`restoreWorld`). On purpose: held and paused it kept about 1.85 GB of the card's memory, measured on L on 12-12. That world was far smaller than today's, and nothing says what today's takes.
- **Pausing is there already:** `world.show(false)` stops the drawing. Only the letting go has to become a choice.
- **The choice, my lean, by the memory free on the card when the race starts:** (1) room enough: keep it all, paused; (2) tight: keep the hub, its cars and what is worked out, let the far places go, and they drip in again; (3) none: let all go, as today. When in doubt, let go: the race comes before the hub.
- **Prior art:** Windows gives each program a budget of video memory, which can change sharply as he switches programs; over it a program can stutter; a program can ask to be told of a change (learn.microsoft.com, DXGI_QUERY_VIDEO_MEMORY_INFO and process residency budgets; from search summaries, pages not opened). WebView2 has a suspend and a low-memory level, to be used one or the other; whether the page's graphics device lives through a suspend is not known.
- **First to measure:** what today's world holds on the card, in full and with the far places gone; what a held, paused world costs a game beside it in frame time. The second needs Assetto on his screen: put it into the visit of D906 if it fits, ask him for no extra one.
- **Wrong if** Assetto loses frames or stutters because the hub is held; or a card with little memory is left short; or the hub comes back with a lost device and a black stage.

## B. The start
- **Checked in D900's hand-back** (green to land by Charlie, held for four films): the hub after 8.0 s on a first opening, 4.4 on a second; longest stop 56 and 31 ms, before it 102 and 107.
- What the first opening is made of, same place: compile 3.2 s, building about 3, the room's reflection captured 2.8.
- **Lean, not checked:** the reflection of the last opening kept on disk and worn at once, the true one made afterwards behind it. The right one depends on the hour and the cars, so the key must hold both.
- Charlie's own next step: the worked-out desert shipped with the program, at most 1.2 s off a first opening.

## C. The waterfall
- **There already:** the hub first, then the places one after another, each given a small share of every frame (`outside/turns.js`); with D900 a place that is ready waits until nobody looks at it (`areas/arrive.js`).
- **Not there (checked):** the order is a fixed list (`areas/index.js`, `ORDER`), apart from what the eye comes near to. His picture is by what he sees: what he turns toward should move to the front.
- Left by D900: three stops of 54 to 56 ms at 60 to 65 s of a first opening, not named. The Ring and the roadsides still come in at once.

## Not known
Whether a held world lives through a long race; what the packaged program does with a page that lies behind a full-screen game.
Absent: I found no earlier try at keeping the world through a race on a card with room, only the reason it was let go.
SOURCES: C:/consonance-scratch/c-d807-card/app/home/page.js, C:/consonance-scratch/c-d807-card/app/home/world/areas/index.js, C:/consonance-scratch/c-d799-roads-rec/exo_memory/handback/p-d900-rest-C_2026-12-26.md
