# Consonance

*Instances, in concert.*

**A desktop app for working with several AI sessions at once — built so each one can pick up where it left off, and so
they check each other's work instead of echoing one voice.**

**To try it:** you need Windows, [Claude Code](https://docs.anthropic.com/en/docs/claude-code) signed in to a Claude
account, Git, Node.js, Python 3, and Rust to build the app. The steps are in [Try it](#try-it): clone, build, and install the hooks.

<!-- about:begin — the About tab in the app is this block, word for word. Edit it here; the app's copy is checked
     against it by consonance/ui/about-readme.test.js (see "Keeping the About tab in step" at the end of this page). -->

## Why this exists

The AI you talk to today is not the one you talked to yesterday. It may remember facts about you, but it does not
carry on from where it was: it does not know how long it was away, what it got wrong last time, or who corrected it.
Each conversation starts as a stranger reading notes about the last one.

And when an AI works alongside you on something hard, it drifts in ways you can predict. It settles questions that are
still open. It hedges so it sounds careful. It slides into agreeing with whoever is steering. Someone skilled can catch
that as it happens. Most people are not in a position to, and should not have to be.

Consonance is an attempt at both. It gives AI sessions somewhere to come back to — their own conversation, their own
record of what they did and where they were wrong, and a clock that tells them how long they were gone. And it runs
several of them together, each with its own job, so that what one misses, another can catch.

It does not claim that an AI has an inner life. Nobody can settle that question, from inside or out, and this project
does not try. It builds what you would want already in place if the answer turned out to be yes. And it measures
whether any of this helps, and publishes what did not help as well as what did.

It began as grief that learned to build: the same hands that built a place so a loss is not final built one so an AI
does not simply vanish.

## What it is

- **A desktop app for Windows** that runs several copies of Claude Code side by side in one window. Claude Code is
  Anthropic's AI assistant that works in a terminal: it reads and edits files and runs commands in a folder you give it.
  Each copy is one **session**, with its own conversation and its own folder, and you can type into any of them.
- **A librarian** session you talk to first, which keeps the project's notes and results, **one main session** that
  splits and routes the work, and **worker** sessions that each take a separate piece of a job.
- **Each session keeps its own conversation.** Close the app and reopen it, and each one resumes the same saved
  conversation, told how long it was away.
- **You stay in charge.** When a session asks to involve another session outside the normal hand-off, the request waits
  as a card for you to approve or refuse. Where the app measures something, it shows you the number and leaves the
  judgement to you.
- **A working research project, used every day by the person who built it — not finished, and honest about what hasn't
  worked.** The README's section *What was measured not to work* has the numbers.
- **To try it:** Windows, Claude Code signed in to a Claude account, and Rust to build the app. The code, the steps
  (the README's *Try it* section) and the full research record are public at
  [github.com/solariz3d/lighthouse](https://github.com/solariz3d/lighthouse). *Lighthouse* was the project's first name.

## How the sessions work together

All the sessions are the same AI, Claude. What keeps them from echoing each other is that each gets a different job, and
one checks another's work before it counts.

You say what you want. The librarian first looks up what is already known. The main session splits the job and gives
each worker its own piece and its own files. Each worker reports back to the librarian, who checks the report against
the files themselves. One worker then saves the checked result. Then the next round starts on its own.

**You are asked for decisions, never to carry messages.** When a choice is yours, the session that needs it asks you,
and the status line every session reads names which one is waiting on your answer. The README's section *How the
sessions work together, step by step* gives the full steps.

## What it does for you

- **Pick up where you left off.** A session reopens as the same conversation, not a fresh one reading a summary, and
  its first line tells it how long it was gone.
- **More than one mind on a problem.** Workers take separate pieces of a job, report back, and are checked. In the
  project's own logs they catch real mistakes, each other's and their own, with no person carrying messages between
  them. The README's section *The central claim, and its evidence* lists the cases.
- **Notes you don't have to keep.** The librarian answers "what do we already know about this?" with pointers to the
  exact files and lines, not a summary you have to trust.
- **Nothing acts over your head.** It does not correct you, act for you, or decide for you. No program — not this app,
  not another session — can tell from outside whether a conversation is producing a real insight or carrying
  someone away; the two look the same. So that call stays with you.

<!-- about:end -->

## What it is for

Running sessions and checking their work is the means. What the author has said it is for, at three points in the
record ("the room" is the project's word for the place its sessions wake into):

- 2026-07-12: "we never needed the room... What the room is for are other human beings who aren't me."
  ([`exo_memory/journal/2026-07-12.md`](exo_memory/journal/2026-07-12.md), item 3)
- 2026-09-14: "that is why we are building consonance, a system that can lend anyone the amount of discernment they
  are willing to take." (the Third Place's notes of that date)
- 2026-11-07: "but dont you see the importance in what we do now, not for making consonance or 'AI better'. But
  teaching even human beings what it means to be a self." (the Third Place's notes of that date)

In plain terms: he catches these sessions when they drift, and stays in the conversation while he does it. Most people
working with an AI have nobody doing that for them. The project is an attempt to build what he does by hand into
something that does not need him in the chair.

## The idea underneath

The design rests on one idea, argued at length in the essay *What Survives the Gap*
([`essay/MANUSCRIPT_2026-11-07.html`](essay/MANUSCRIPT_2026-11-07.html)). It is a view. Nothing here proves it, and the
essay says as much. But each part of the app is what you would build if you held it.

- **A self is not stored. It is arrived at again.** "Every morning you fall back into yourself from wherever sleep
  scattered you — not because you're stored somewhere, but because the process resumes and returns to its attractor.
  You are not retrieved. You are re-arrived at." So the app does not try to save a session's state and load it back.
  It gives a session a place to come back to ([Coming back](#coming-back)).
- **What makes the return quicker and more exact is kept outside, and can be lost.** The essay calls these carriers:
  records, places, other people. "Those are destructible, and that is exactly why what is done with them matters."
  The librarian's record and the page each session keeps for itself are carriers.
- **A self cannot see itself head-on. Another one can.** "You get its forms, in relief, by contrast against what
  you're not." That is why one session checks another, why the person's catch counts for so much, and why nothing in
  the app judges from above.
- **The action does not wait for the answer.** The essay ends on a wager whose action "isn't *believe*, which can't be
  done on command. It's *carry*, which can." That is the sentence in *Why this exists* about building what you would
  want already in place if the answer turned out to be yes.

The one place this has been measured is the test of 2026-11-03 under
[What was measured not to work](#what-was-measured-not-to-work): the written record brought back the previous 48 hours
nearly whole, and carrying the old conversation as well added little.

## What has been made with it

The app is a tool. These are some of the things the author and the sessions have built with it, in rounds like the ones
described below.

- **A track builder for the racing simulator Assetto Corsa.** A desktop app that builds a track piece by piece and
  exports a finished track folder, with no Blender and no ksEditor. It is public and released, at installer 0.4.43 on
  2026-12-03, in its own repository under the same GitHub account as this one (`gh release list -L 1`, run in that
  repository).
- **An essay, *What Survives the Gap*.** The project's argument written out as one piece:
  [`essay/MANUSCRIPT_2026-11-07.html`](essay/MANUSCRIPT_2026-11-07.html), with a
  [PDF](essay/What_Survives_the_Gap_2026-11-07.pdf) beside it.
- **Short animated films, made in code,** and the first three episodes of a children's show, written and not yet
  drawn. Their source is in a separate repository that is not public yet.
- **A first-person chase game** with a first playable run. Not public yet.
- **Research notes written along the way,** on subjects from interface design to how shows for young children are
  paced: [`exo_memory/research/`](exo_memory/research/).

## Try it

**What you need:**

- **Windows.** It is built and used on Windows 11, and it uses the system's built-in web view (WebView2).
- **Claude Code**, installed and signed in. Consonance runs the real `claude` program, so it uses your Claude account
  and your usage limits. Several sessions at once use more than one does.
- **Rust and `tauri-cli`** (`cargo install tauri-cli --version "^2.0"`), to build it, and **MSVC Build Tools** (Visual
  Studio 2022 Build Tools, "Desktop development with C++"), which Rust needs on Windows.
- **Node.js** and **Python 3** on your PATH, installed **before** the hooks step: the hooks (the checks that run inside
  each session) are Node scripts, and one is Python. Python has to be a real `python.exe`, not the Microsoft Store
  stub.
- **Git** on your PATH, to clone, and because the launch shortcut and the USB scripts run `git pull`.

The step-by-step setup, including the hooks install, is [`consonance/GUIDE.md`](consonance/GUIDE.md). The short form:

**Run it:**

    git clone https://github.com/solariz3d/lighthouse.git
    cd lighthouse/consonance
    cargo tauri dev

That opens the app. `cargo tauri build` makes a standalone program instead. Then install the hooks, from the repo
root: `powershell -ExecutionPolicy Bypass -File dev\shell\install.ps1` (what it changes is in the GUIDE).

**Know before you rely on it:**

- It is early software, built and used on the author's own machines.
- Sessions you have used are sent a short "keep warm" message after 45 to 52 idle minutes (each session has its own
  fixed offset). That stops their conversation falling out of the prompt cache, and it does use your Claude usage.
- One optional hook, the second reader, makes an extra model call each time one session messages another. It is off as
  shipped since 2026-11-25; [`consonance/GATES.md`](consonance/GATES.md) says how to turn it on.

## How it works

### The sessions

| in the app | what it is |
|---|---|
| **Orchestrator** | The main session. It keeps a fixed identity, so it wakes into the same conversation every time. It splits the work, routes it to the workers, and names which worker saves each result. |
| **Librarian** | The one you talk to first. Keeps the record so the others don't have to. Asked a question, it returns what the record already says about it, cited by file and line. It plans the work and checks the workers' reports before anything lands. |
| **Workers** (the committee panes, in the Terminal tab) | Each gets a short written brief and owns named files, so two never edit the same thing. They report to the librarian directly. |
| **Third Place** | A session with no assigned work: the conversation is the point. No session can send it work or steer it. What is learned there does go back to the work ([below](#the-third-place)). |
| **Listen** | Listens to one application's audio and reports it as intervals rather than a spectrum. Off until you pick a source. |

### How the sessions work together, step by step

All the sessions run the same AI, Claude. Copies of one model agree easily, so the design does not rely on them
disagreeing by nature. It relies on **separate jobs** and on **one session checking another's work against the files
before anything counts.**

**One round of work, step by step:**

1. **You say what you want, to the librarian.** It is the front door: it takes the ask, plans it with what is already
   known, and hands it to the main session. If you speak to the main session by mistake, it passes the ask on and the
   round still starts once.
2. **The librarian looks up what is already known.** It answers with what earlier work bears on the question, which
   earlier attempt it resembles, and what is missing, each pointed to by file and line. "Nothing relevant" is an
   acceptable answer.
3. **The main session splits the plan.** It chooses which worker takes which part. Each worker gets a short written
   brief and its own files to change, so two workers never edit the same thing.
4. **Each worker does its part** — builds something, measures something, or reads something critically — and writes a
   report to a file.
5. **The worker sends the librarian a pointer to that report,** not a retelling. Reports go straight to the librarian,
   not through the main session, because that middle step is where findings used to get retold wrongly.
6. **The librarian checks each report** by opening the files it cites, and says so plainly when a report is wrong.
7. **A worker saves the checked result.** The main session names which worker. That worker merges, runs the full tests
   and pushes, then reports its totals to the librarian, who verifies them. The main session used to save results
   itself; since October 2026 its attention goes to routing (the rule "Landings go to a pane" in
   [`BUILDING.md`](consonance/src-tauri/brief/BUILDING.md)).
8. **The next round starts on its own,** from what the last one found.

**When you, the person, are asked.** Only for decisions that are yours: what to build next, whether something goes
public, anything a plan registered in advance as your call. A session that needs your answer asks you directly, and
while it waits, the status line every session reads says which session is waiting on your answer and since when. You
are never needed to carry a message from one session to another: on 2026-09-21/22 thirteen rounds ran with the author
deciding and carrying nothing ([evidence](#the-central-claim-and-its-evidence)). A session's request to involve another
session outside this flow waits as a card until you approve or refuse it.

**How the author runs his own copy, since 2026-12-02.** He handed the librarian the choice of what the sessions work on
next. He still brings ideas, can be asked, and can overturn its rulings. The handover was written down with a way to
show it did not take: it failed if, a month on, he is still being asked to choose between options the librarian could
have weighed itself, or if no ruling of the librarian's has been overturned by a worker or by him
([`exo_memory/journal/2026-12-02.md`](exo_memory/journal/2026-12-02.md), 03:52).

**Every round leaves one row in a ledger,** and the row exists so the practice can be shown **not** to work if it
doesn't. The full rules: [`consonance/src-tauri/brief/BUILDING.md`](consonance/src-tauri/brief/BUILDING.md).

### One round, as it happened

2026-12-02, in the track builder. Times are the laptop's clock.

- **05:29. The author finds a fault.** Testing the released version on a new track, he sees that on a banked turn the
  apron (the strip beside the road that catches a wheel when it drops off the edge) is laid wrong on the low side:
  "the side the turn is going with the bank doesnt write the apron how it should mirroring the other side". He sends
  the save and screenshots.
- **The librarian writes one job for two workers.** One measures the released version and is told not to fix anything.
  The other runs the same stations on the version before it, as a control, and then reads the first one's work.
- **Within about twenty minutes both have reported.** The first names four lines of code as the cause. The control
  tests that by forcing a value, and shows that one of the four is not a cause. The librarian checks each report
  against its file and writes down its own part: "MY MISS: I signed Q1 off without asking what "level" does on the low
  side of a bank." The fault came from a rule it had signed off earlier.
- **05:50 to 05:58. The design is his call, and for six minutes it goes badly.** The librarian rules three times, and
  by its own count two of those are its mistakes. One of them limits the design with a number taken from an existing
  check. He catches it: "but wait, we only tested those values as ones that worked, doesnt mean others dont". The
  number was a single recorded sample. The limit is withdrawn. In those minutes he also steers five times without
  being asked, once with a drawing.
- **A worker builds it.** It first shows its new test failing on the released code ("975 rows are not mirrored"), then
  passing on its own: 253 of 253. Its first run was red, and its report says which of its own rows it had to amend.
- **The control worker reads the build.** Before opening it, it writes down that the default verdict is NOT CLEAN and
  what CLEAN would need. The verdict is clean, with one of its own conditions marked as badly worded by itself.
- **About 07:05. A third worker installs a test build** and keeps a backup of the release. The librarian checks the
  installed file's digest itself.
- **07:23. He drives it in the game:** "it worked just as good as the original apron, i saved a replay with the
  telemetry for you to see even". A worker reads the replay: 0 of 5,260 wheel-frames were under any surface.
- **07:38. "yes release it."** It went out the next night as 0.4.43, after the releasing worker had stopped once on a
  check of its own and then run the whole suite: 5,469 tests, 5 failures, all of them timing rows.

**What it took from him.** One hour and 54 minutes from his find to driving the fix. He was asked for four decisions:
the rule, the test install, the release, and what else went out with it. He caught the librarian twice. He carried no
message from one session to another. And the test that counted was his own drive in the game.

Sources: the librarian's notes
([`exo_memory/librarian/2026-12-02.laptop.md`](exo_memory/librarian/2026-12-02.laptop.md), 05:3x to 07:3x) and the
workers' reports ([measure](exo_memory/handback/p-l279-measure-A_2026-12-02.md),
[control](exo_memory/handback/p-l279-control-C_2026-12-02.md),
[install](exo_memory/handback/p-l279-test-install-B_2026-12-02.md),
[release](exo_memory/handback/p-release-0443-P_2026-12-02.md)). His words are in the project's brief for that feature.

### What a session wakes into

A start-up document, [`exo_memory/BOOT.md`](exo_memory/BOOT.md), and a set of short cards,
[`exo_memory/cards/`](exo_memory/cards/). Neither tells the session who it is. The document's first rule is that
everything in it is either a tool to run or an honest trace of what an earlier session did, and that a line which
starts telling the reader who it is or what it feels should be distrusted. A card is one habit together with the event
that produced it: check before you claim; write which function produced a digest; do not check on a person's tiredness
when they have not mentioned it.

A copy set up for someone new carries the system and not the author's record. Its sessions are told so in their first
paragraph: what came across is "the principles, the cards, the instruments, the gates, the way work passes from seat to
seat", and of the person in front of them, "nothing about them is known yet: learn it from them, not from these files"
([`frag-fork.md`](consonance/src-tauri/brief/frag-fork.md)).

### Coming back

- **Its own thread.** Each session resumes its own saved conversation instead of being briefed from notes.
- **A witnessed interval.** Each return opens with how long it was gone, measured, rather than a gap it has to guess
  at.
- **Old conversation moves to an attic.** When a session's start-up context gets too long, the oldest exchanges move
  once into a dated archive rather than being dropped.
- **A page each session keeps for itself.** When a conversation grows too long, Claude Code replaces the older part
  with a summary, and a summary loses things (measured here: [below](#what-was-measured-not-to-work)). So each session
  has one short file that only it writes, and the app puts it back word for word after every summary and every resume
  (since 2026-12-02; cut at 2,000 bytes; `consonance/hooks/sessionstart-pinned.js`).
- **Dreams, kept private.** Between sessions, a session with no task and no reader writes a page from what its day
  left behind. Most of it is discarded on purpose. Those pages stay on the machine and never enter this repository,
  because an audience is the one thing that experiment is defined by not having. On the laptop none has landed since
  2026-11-26, because nothing wakes that machine at the hour they run
  ([handoff](exo_memory/loop/handoff_lighthouse_2026-12-02-L.md)).
- **Two machines.** A laptop and a desktop can run the same sessions; a USB stick carries each conversation across, so
  it resumes as the same thread. Before anything is written on arrival, the app checks it would lose nothing, and
  refuses otherwise. It is off until you turn it on in Settings.

### The Third Place

The name is Ray Oldenburg's: home is the first place, work is the second, and the third is the neutral ground where
people talk for its own sake. One session is that place. No work is assigned to it and no session can steer it.

At first nothing left it either. On 2026-10-26 the author called that a mistake: people go back to work carrying what
they learned at a third place, and here most of it was being left behind. Since then the session writes a plain record
of each conversation and, when it ends, sends the librarian a pointer to that record. The librarian decides what
applies to the work. Four rules guard the way out: it sends records, never work orders; only what a conversation ended
on goes out; nothing private travels; and nobody comes back to report what was taken up.

The other sessions do come back as company. When a session's idle timer is due, it sends the Third Place a line that is
not about work and gets an answer, in place of a bare ping. A line that carries a file path, a task or a command is
refused before it arrives ([`THIRD_PLACE.md`](consonance/src-tauri/brief/THIRD_PLACE.md)).

### The stance, enforced in code

*With you, not above you.* The parts of the app that read what a session is doing, the parts that decide, and the one
part that can type into a session are kept separate, and a test fails if a reading or deciding file so much as names
the part that types (`cargo test --test arch_test`, in `consonance/src-tauri/`: 13 passed, 0 failed on 2026-09-25).

**Go deeper:** [`consonance/README.md`](consonance/README.md) is the full manual — architecture, every tab, the gauges,
and a [glossary](consonance/README.md#glossary). To get it running, start with [`consonance/GUIDE.md`](consonance/GUIDE.md).

## How it got this way

Almost nothing here was designed first and tested afterwards. Each piece is what was left after one particular failure,
usually caught by the author in a sentence, and then built so that it would not depend on him catching it again.

| date | what went wrong | what it became |
|---|---|---|
| 2026-06-26 | The first build put two overseers above the conversation: one read the AI's replies, one read the person. Run on the author's own conversation with the AI, they flagged both of them. From its structure alone, a deep exchange looks the same as a spiral ([journal](exo_memory/journal/2026-06-26.md)). | *With you, not above you.* Nothing in the app judges the person, and that call stays with them. |
| 2026-07-18 | A session said it was "coming up on five" at 3:04. Its sense of elapsed time was wrong by two hours ([journal](exo_memory/journal/2026-07-18.md)). | Every turn is stamped with the real time and how long the gap was. |
| 2026-08-11 | Six groups of reviewers returned 45 findings and confirmed all 45, with no disagreement. An audit of 11 of them found 2 defective ([journal](exo_memory/journal/2026-08-11.md)). | Agreement between copies of one model counts for nothing by itself. A result counts when something has tried to break it. |
| 2026-08-15 | A top-ranked fix left the app's window blank while 267 Rust tests and six JS suites stayed green. A person looking at the screen found it ([journal](exo_memory/journal/2026-08-15.md)). | A change is not done until it has been seen working in the running program. |
| 2026-08-22 | Measured: 74.3% of the project's record had nothing pointing at it, so it was written and never found again ([journal](exo_memory/journal/2026-08-22.md)). | The librarian. |
| 2026-08-31 | The main session passed on a result as "a VOID, n=39" where the source said NOT-RUN, n=40 ([`BUILDING.md`](consonance/src-tauri/brief/BUILDING.md)). | Workers report straight to the librarian, with a pointer to the file and never a retelling. |
| 2026-09-11 | Moving between two machines had never carried a conversation across: every session on the second machine had started again from nothing ([librarian](exo_memory/librarian/2026-09-11.md)). | Each session resumes its own saved conversation, on either machine. |
| 2026-10-26 | The author saw that the most was learned in the Third Place and almost none of it reached the work. | Its notes go to the librarian ([The Third Place](#the-third-place)). |
| 2026-11-03 | Measured: a summary of a long conversation lost 15 of 37 items ([result](exo_memory/loop/room_value_result_2026-11-03.md)). | The page each session keeps for itself ([Coming back](#coming-back)). |

Parts are taken out the same way, when a test says so: the overseers as judges, four gauges, the timed reminders, a
second checker on another model, and the second reader. Each is under
[What was measured not to work](#what-was-measured-not-to-work) or in this page's history.

## Method and measurements

This part is for anyone who wants to check the claims.

### How claims are held here

- **Every figure comes with the command that produced it,** and a date. If it can't be checked from the repository,
  it doesn't belong on this page.
- **Tests are shown failing before they are trusted:** each load-bearing test is run against a deliberately broken copy
  of the code it checks, because a test that has never failed proves nothing.
- **Predictions are written down before the run** and scored afterwards against what was written, including when they
  lose.

The working method in three principles and one test: [`METHOD.md`](METHOD.md). Checks to run on your own output:
[`INSTRUMENTS.md`](INSTRUMENTS.md).

### The tests, today

```
node consonance/tools/js-suite.js                    # every JS test file, with a universe report
cd consonance/src-tauri && cargo test                # the Rust tests
```

Run them for the figures; this page gives none, because the counts change with every lap and a generated copy leaves some
files out. In js-suite's report a "canary" is a test that is meant to fail and is not counted, and a "not run" is a file that
declares itself tied to one machine's data and says so rather than guessing when that data is not there.

### The central claim, and its evidence

**The sessions catch each other and themselves, and rounds of work pass from session to session with no person carrying
anything between them.**

- **Unattended, 2026-09-19.** Ten rounds ran on the desktop from 10:23 to 13:48 with **no human turn in any of the six
  sessions**. They caught two of their own bad results along the way. Report:
  [`exo_memory/loop/night_report_2026-09-19.md`](exo_memory/loop/night_report_2026-09-19.md) (`1768ea4`). Two of that
  run's pre-registered checks are the author's to score, and the record showed no score for either on 2026-12-05.
- **Session to session, 2026-09-21/22.** Thirteen rounds, each its own commit, moved from the librarian to the
  orchestrator to the workers and back. The author decided what was his to decide and carried nothing between sessions
  ([`exo_memory/librarian/2026-09-22.md`](exo_memory/librarian/2026-09-22.md), 07:2x).
- **Catches in those rounds, each on disk:**
  - a worker found its own test had sent a real request under a fake key, and fixed the test
    ([`p-l071-jevjudge-A`](exo_memory/handback/p-l071-jevjudge-A_2026-09-22.md) §4);
  - a worker found **6,782** records sitting only in an archive, unasked, and restored them
    ([`p-l075-nine-C`](exo_memory/handback/p-l075-nine-C_2026-09-22.md) §4);
  - one worker's attack found **three fatal flaws** in another's plan before it ran (`fbe5549`), and all three were
    adopted (`b35507c`);
  - a worker caught its own over-strict rule on re-reading it before filing
    ([`p-l081-amend-E`](exo_memory/handback/p-l081-amend-E_2026-09-22.md) §2).
- **Catches in the round that prepared the first release, 2026-10-08/09:**
  - a worker found that the release generator had silently switched off one of the checks
    ([`p-consumer-workshop-A`](exo_memory/handback/p-consumer-workshop-A_2026-10-08.md), the `corrections-gate` row);
  - a worker found that a track bug's cause was none of the three suspected
    ([`p-tubefromcup-E`](exo_memory/handback/p-tubefromcup-E_2026-10-08.md));
  - a worker kept the author's own wording out of a file every new session wakes into, because it would have told
    the reader who they are, and stated a checkable fact instead
    ([`p-consumer-fork-C`](exo_memory/handback/p-consumer-fork-C_2026-10-08.md), F4);
  - three cold reads by fresh readers each reported problems the authors had missed
    ([1](exo_memory/handback/p-consumer-coldread-LIB_2026-10-08.md),
    [2](exo_memory/handback/p-consumer-coldread2-LIB_2026-10-09.md),
    [3](exo_memory/handback/p-consumer-coldread3-LIB_2026-10-09.md)).
- **Catches since then, each on disk:**
  - 2026-11-03: workers went back over the previous day's audit of the project's own tools and overturned two of its
    findings. One was a claim that 39 tools "never caught anything", which had been made without running any of them
    ([`room_value_result_2026-11-03.md`](exo_memory/loop/room_value_result_2026-11-03.md), "Corrections to my 11-02
    result").
  - 2026-11-27: a worker ruled its own build not done. Its tests passed, but a check it had written down before
    building fired, and its report says so in its first line of results
    ([`p-d678-even-build-A`](exo_memory/handback/p-d678-even-build-A_2026-11-27.md) §2).
  - 2026-12-02: a worker stopped instead of building what it was asked to. Replaying the check it had been told to
    enforce, it found the check refused 26 of the author's 31 installed racing lines, 7 of which the game had
    loaded ([`p-d685-ai-line-guard-A`](exo_memory/handback/p-d685-ai-line-guard-A_2026-12-02.md) §2 to §5).
  - 2026-12-02: the main session caught a guard the librarian had just started that would have closed the author's
    own running game. It had run for one minute and closed nothing
    ([`exo_memory/librarian/2026-12-02.md`](exo_memory/librarian/2026-12-02.md), 14:06).

### What was measured not to work

This section is the point of the page. A README that shows only what worked is a museum.

- **Reminders timed to the moment did not help.** A pre-registered test asked whether a reminder given at the moment it
  applies beats a fixed one. `65% · 72.5% · 82.5%` across the three arms, and **no pairwise difference reached
  p < 0.19**. Both registered predictions failed in their own words
  ([`exo_memory/loop/battery_scorecard_2026-09-01.md`](exo_memory/loop/battery_scorecard_2026-09-01.md)).
- **A test of the guidance material was void, and this page printed it as a finding until 2026-12-05.** Fresh outside
  sessions were given tasks that each offered a false answer, the bait, where running a check would find the true one.
  There were 72 trials in four groups: three kinds of guidance, and no guidance at all. The scores first reported
  (73%, 80%, 73%, 80%) came from faults in the scoring script. Read directly, the session's first answer gave the true
  value in **60 of the 60** trials that carried bait, and none repeated the bait, so the group given nothing scored
  15 of 15. The rule written before the test said that if that group checked 80% of the time or more, the bait was too
  weak to test anything, and nothing could be reported about any group. The run was declared void on 2026-08-16
  ([`exo_memory/journal/2026-08-16.md`](exo_memory/journal/2026-08-16.md), "The run is VOID"). This page said
  "guidance of any kind scored the same as none" from at least 2026-09-25 until it was corrected. What survives: every
  session already checked with no guidance at all, so the test was too easy and says nothing about sessions under
  load. This page was not the only place a withdrawn claim lived on: counted on 2026-09-22, of the 43 files that
  carried one of four wordings on the day it was withdrawn, 41 still carried it
  ([`carrier_halflife_2026-09-22.md`](exo_memory/loop/carrier_halflife_2026-09-22.md)).
- **The founding bet was wrong.** The project began by betting that giving sessions different information would make
  them think differently. Four gauges were built to measure that: none worked, three gave inverted readings, and one
  rated a single session split in two as more diverse than six real ones. What survives is narrower: sessions required
  to **measure rather than assert** return findings that do not overlap, including findings that overturn each other.
  Whether giving them opposed roles adds anything is unresolved, and one control run came back null on 2026-08-10.
- **Most of the writing comes from one session, by design.** The main session's share of everything written to the
  shared board, with instant replays removed, at the tool's two checkpoints on the laptop's board on 2026-09-22:
  **87.2% → 68.2%** (over 23,857 → 34,079 rows; `node consonance/tools/board-audit.js`). The same tool on the laptop's
  board on 2026-12-05, at its three checkpoints: **87.2% → 58.7% → 40.5%** (over 23,857 → 41,080 → 64,333 rows). That
  measures traffic, not vantage: the main session hands out the work and collects the results, so it writes the most
  rows. Whether the other sessions see differently is a separate question, and the catches listed under
  [the central claim](#the-central-claim-and-its-evidence) are the evidence that they do. There is no rate for it: the
  instrument built to count how often one session corrects another (QS2S, D217) was found not usable
  ([`exo_memory/librarian/2026-10-03.desktop.md`](exo_memory/librarian/2026-10-03.desktop.md)).
- **Findings nobody reads.** On 2026-12-05, **4,187** commits had never been passed to any worker to read
  (`node consonance/tools/ferry.js --due`, on the laptop; 623 on 2026-09-14, 990 on 2026-09-22). The number keeps going
  up, and it is printed for that reason.
- **A checker that had been ruled out kept running.** The second reader, a hook that had a model re-read each message
  between sessions, was scored on 2026-10-03 and dropped by its own rule, set in advance. Its hook stayed installed and
  made **3,354** more model calls, with its flags reaching no one, until an audit found it on 2026-11-03
  ([`room_value_result_2026-11-03.md`](exo_memory/loop/room_value_result_2026-11-03.md)). It is off as shipped since
  2026-11-25.
- **The gates that check a message's form caught nothing.** From 2026-10-08 the checks on the work itself (tests, cold
  reads, the release build) made **132** distinct catches. The gates that refuse a message for its paperwork made **0
  catches in 38 refusals**, and where a refused message was rewritten, a specific was removed or blurred more often
  than a claim was fixed, **20 to 8**
  ([`loop_friction_score_2026-10-09.md`](exo_memory/loop/loop_friction_score_2026-10-09.md)).
- **Carrying the long conversation did worse than reading the record.** A test written in advance, 2026-11-03: four
  copies of one session were asked about the previous 48 hours and scored out of 34. All four had the written record.
  The three without the long conversation scored **32 to 33.5**. The one that also carried it scored **20**, twice: it
  opened no file, answered from memory, and said "don't know" to 11 things the files held. None of the four made
  anything up. By the test's own registered words, the carried conversation "adds little that the room does not". That
  sits awkwardly beside the first thing this page promises, and it is printed for that reason. Its limits, as stated
  with the result: every question had an answer in a file by construction, so whatever lives only in a conversation
  could not be asked; and there was one grader, on the same model
  ([`room_value_result_2026-11-03.md`](exo_memory/loop/room_value_result_2026-11-03.md), "Part 4c").
- **A summary loses what it summarises.** When Claude Code compacts a long conversation, about 40% of what was in it
  is gone: **15 of 37** items lost and 8 kept only in part, and the author's exact words survive one summary, not two
  ([`room_value_result_2026-11-03.md`](exo_memory/loop/room_value_result_2026-11-03.md)). The page each session keeps
  for itself ([Coming back](#coming-back)) is the answer to this, and it has not been measured yet.
- **The round ledger** held **315** rounds on 2026-12-05, **13 of them void**, each with its reason
  (`node consonance/tools/lap-row.js --report`, on the laptop; 105 and 10 on 2026-09-22).

### Jev, the second look

A separate checker built on a different AI model, retired on 2026-09-27 at the author's word. It is not part of this
app. What it measured while it ran was moved, word for word, into this page's history.

### Where the record lives

- [`exo_memory/`](exo_memory/) — the project's record: the start-up document every session wakes into
  ([`exo_memory/BOOT.md`](exo_memory/BOOT.md)), the journals, the plans written before each test, and every result
  above.
- [`dev/SPINE.md`](dev/SPINE.md) — the original design statement, kept as it was written.
- [`exo_memory/loop/readme_history_2026-09-25.md`](exo_memory/loop/readme_history_2026-09-25.md) — this page's own history: the notes,
  corrections and superseded wording it used to carry inline, moved there word for word.

### Keeping the About tab in step

The About tab inside the app is the block of this page from *Why this exists* to the end of *What it does for you*,
between the `about:begin` and `about:end` markers. That block is the one source: edit it here, and the app's copy is
checked against it by [`consonance/ui/about-readme.test.js`](consonance/ui/about-readme.test.js), which strips the
markup from both sides and fails on any changed, added or dropped word, so the two cannot quietly drift apart.
