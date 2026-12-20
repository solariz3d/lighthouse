//! WHOSE TURN IT IS, WHEN MORE THAN ONE LAP IS OPEN — the pure half of the baton guard.
//!
//! `chain_state_from` (main.rs) computes newest-per-lap, drops filed, sorts by time and returns
//! **the first row**. That is right for a one-line SENSOR — a UI shows one position — and it is
//! wrong for a GUARD, because the holder of one lap then silences a seat that is legitimately the
//! holder of another. The guard was never wrong about the holder. It was wrong about the lap.
//!
//! FOUR RECEIPTS, all the chair's, 2026-09-06 02:57–03:02, none of them with anyone out of turn:
//!   1. `chair_inject` to E refused — the librarian's legitimate L038 collation row (holder
//!      `librarian`) shadowed L040, where the chair WAS the holder.
//!   2. the L038 hand-off row refused.
//!   3. `chair_inject` to the librarian refused — L040's own row read `holder panes` after the
//!      chair had dispatched onto it.
//!   4. the dispatch of the packet that fixes this, refused by the thing it fixes.
//!
//! (3) IS A DEADLOCK AND NOT AN INCONVENIENCE, which is why this is a module and not a tweak: to
//! reach the librarian the chair must be the newest holder; becoming the newest holder shadows the
//! lap the panes are working and blocks their return path. **No ordering makes the correct
//! behaviour reachable.** The chair reached the board instead, which is not baton-gated.
//!
//! THE RULE IMPLEMENTED HERE IS THE WEAKER OF THE TWO THE PACKET NAMED, AND THE DIFFERENCE IS THE
//! FINDING — see `station_allows`. Not *"read the holder of the lap the verb is for"*: **no gated
//! verb carries a lap** (`ChairInjectArgs` = token/target/text; `CallLibrarianArgs` = text;
//! `CallChairArgs` = text). What is computable is *"refuse only when NO open lap has the caller as
//! holder"*, and that is strictly more permissive than the sentence it implements.
//!
//! Pure on purpose, like `seat_alias.rs` beside it: no control plane, no board, no disk. The
//! rows arrive already parsed so the whole matrix is testable, and so the ledger read stays in the
//! one place that already does it.

/// The holders of every OPEN lap — newest row per lap, `filed` laps dropped.
///
/// CARRIED FROM `chain_state_from`'s ORDER, NOT RE-DERIVED, and the order is the correctness:
/// newest-per-lap FIRST, then drop filed. Filtering `filed` out of the stream and then taking the
/// newest of what is left resurrects a finished lap from its own second-to-last row, and does it
/// silently — that row can never stop being the newest non-filed one, so the lap reads as open
/// forever. The comment is in main.rs; the bug it describes is one this function could reintroduce
/// by looking tidier.
///
/// Duplicates are kept out, but the ORDER of first appearance is preserved so a caller that wants
/// to name the lap it was allowed by can still find it. A row with no `holder` contributes
/// nothing: a lap that cannot say whose turn it is does not get to vote yes.
/// L370 (pane C, piece 4 fix 6): chain rows that record an EVENT in a lap, never a move of its baton: the graph's `graph-edge` and the
/// `premise-disputed` back-edge (the seam rows, exo_memory/loop/plan_graph_build_2026-12-14-D.md). Neither carries a holder, so read as a
/// lap's newest row either would hide whose turn it is: Harmonia's call_librarian at the lap's end (it needs "panes") would be refused. Every baton
/// reader skips them; chain-status.js counts them (its `EVENT_CHAINS` is a copy of this list).
pub const EVENT_CHAINS: &[&str] = &["graph-edge", "premise-disputed"];

pub fn is_event_row(r: &serde_json::Value) -> bool {
    r.get("chain").and_then(|v| v.as_str()).is_some_and(|c| EVENT_CHAINS.contains(&c))
}

pub fn open_holders(rows: &[serde_json::Value]) -> Vec<String> {
    let mut newest: Vec<(String, &serde_json::Value)> = Vec::new();
    for r in rows {
        let (Some("chain"), Some(lap)) = (
            r.get("stage").and_then(|v| v.as_str()),
            r.get("lap").and_then(|v| v.as_str()),
        ) else {
            continue;
        };
        if is_event_row(r) {
            continue;
        }
        let at = r.get("at").and_then(|v| v.as_u64()).unwrap_or(0);
        match newest.iter_mut().find(|(l, _)| l == lap) {
            Some(slot) => {
                if at >= slot.1.get("at").and_then(|v| v.as_u64()).unwrap_or(0) {
                    slot.1 = r;
                }
            }
            None => newest.push((lap.to_string(), r)),
        }
    }
    let mut out: Vec<String> = Vec::new();
    for (_, r) in newest {
        if r.get("chain").and_then(|v| v.as_str()) == Some("filed") {
            continue;
        }
        if let Some(h) = r.get("holder").and_then(|v| v.as_str()) {
            if !out.iter().any(|k| k == h) {
                out.push(h.to_string());
            }
        }
    }
    out
}

/// Which holder a verb needs. Unchanged from `mcp.rs`; duplicated nowhere — the caller passes the
/// answer in, so this module never has to know the verb table and the table never has to move.
///
/// ALLOW WHEN *ANY* OPEN LAP HAS THE REQUIRED HOLDER.
///
/// **This is more permissive than the guard it replaces, and the amount is measurable rather than
/// arguable.** With one open lap it is identical. With N open laps carrying K distinct holders, K
/// of the three gated stations are open at once instead of one.
///
/// ~~On the ledger at the time of writing — 3 open laps, holders `{panes: 2, chair: 1}` — it
/// permits `chair_inject` AND `call_librarian` simultaneously, and refuses `call_chair` because no
/// open lap is held by the librarian. **Two of three stations open where one was.**~~
///
/// **DATED IN PLACE 2026-09-08 (L044, pane A — the seat that wrote it). The wording is kept; the
/// PRESENT TENSE is withdrawn.** That paragraph read as a live property of the system and was a
/// reading of one ledger at one moment (2026-09-06, when this module landed in `70d5993`). It is
/// the 2026-08-17 carrier law's own case — *mark the carriers, leave the traces* — and the
/// paragraph immediately below already says why it could not stay true: the strength of this guard
/// is inversely proportional to how many laps are left open, so its every number moves with the
/// filing discipline. A measurement written in the present tense inside a doc comment has no way to
/// go stale loudly.
///
/// **Re-derive rather than trust it.** The ledger is machine-local, so there is no correct number
/// to hardcode here — only a command:
///
/// ```text
/// node -e "const fs=require('fs');const rows=fs.readFileSync('C:/Consonance/data/lap.jsonl','utf8')
///   .split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(Boolean);
///   const n=new Map();for(const r of rows){if(r.stage!=='chain'||!r.lap)continue;const p=n.get(r.lap);
///   if(!p||(r.at||0)>=(p.at||0))n.set(r.lap,r);}const o=[...n.values()].filter(r=>r.chain!=='filed');
///   const h={};for(const r of o)h[r.holder||'(none)']=(h[r.holder||'(none)']||0)+1;
///   console.log(o.length,JSON.stringify(h));"
/// ```
///
/// **Run on this laptop 2026-09-08 01:5x it returned `1 {"panes":1}`** — one open lap, so the
/// struck sentence's headline is FALSE today: with K = 1 this guard is *identical* to the one it
/// replaced, which is the degenerate case the sentence above it already names. Both readings are
/// correct about their own day and neither is a property of the code. The tests below are the
/// part that does not move: every number in them comes from a fixture in this file.
///
/// That is the price of removing a deadlock, and it is paid knowingly. The strength of this guard
/// is now inversely proportional to how many laps are left open — so the guard's real enforcement
/// moved from this function to the discipline of FILING LAPS. Say that wherever it is cited; a
/// reader who assumes otherwise will trust a permit this cannot justify.
///
/// NO OPEN LAP MEANS EVERYTHING IS ALLOWED, unchanged: freestyle is not gated (`BUILDING.md`'s
/// cut), and that is the case that decides whether the first night after this ships looks like the
/// room is broken.
pub fn station_allows(required: Option<&str>, open: bool, holders: &[String]) -> bool {
    if !open {
        return true;
    }
    match required {
        None => true,
        Some(req) => holders.iter().any(|h| holder_satisfies(h, req)),
    }
}

/// L368: THE FANOUT HOLDER. A lap dispatched to several builders at once is held by `fanout`: the chair may still dispatch on it
/// (every `chair_inject` for that lap, N of them) and the lander's `call_librarian` passes (its station is the panes'), because in
/// one lap the chair fans the work out and the panes hand it back without the baton being moved between them. Builders ring the
/// chair with `call_chair`, which has no station gate. `fanout` stands for those two stations and for no other.
pub fn holder_satisfies(holder: &str, required: &str) -> bool {
    holder == required || (holder == "fanout" && (required == "chair" || required == "panes"))
}

/// L368: the round a builder's hand-back is collected against: an OPEN lap whose newest chain row is held by `fanout` and whose
/// `to` (lap-row.js `--to`) names the ringing letter. `at` is that row's time, so a ring is counted only against the round it
/// answers. None when no such lap stands, or the row names no `to`: with no N there is nothing to count, and the ring is
/// delivered as before.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FanoutRound {
    pub lap: String,
    pub at: u64,
    pub to: Vec<String>,
}

pub fn fanout_round(rows: &[serde_json::Value], letter: &str) -> Option<FanoutRound> {
    let mut laps: Vec<&str> = Vec::new();
    for r in rows {
        if r.get("stage").and_then(|v| v.as_str()) == Some("chain") {
            if let Some(l) = r.get("lap").and_then(|v| v.as_str()) {
                if !laps.contains(&l) {
                    laps.push(l);
                }
            }
        }
    }
    let mut best: Option<FanoutRound> = None;
    for lap in laps {
        let mut newest: Option<&serde_json::Value> = None;
        for r in rows {
            if r.get("stage").and_then(|v| v.as_str()) != Some("chain") || r.get("lap").and_then(|v| v.as_str()) != Some(lap) || is_event_row(r) {
                continue;
            }
            let at = r.get("at").and_then(|v| v.as_u64()).unwrap_or(0);
            if newest.map_or(true, |n| at >= n.get("at").and_then(|v| v.as_u64()).unwrap_or(0)) {
                newest = Some(r);
            }
        }
        let Some(r) = newest else { continue };
        if r.get("chain").and_then(|v| v.as_str()) == Some("filed") || r.get("holder").and_then(|v| v.as_str()) != Some("fanout") {
            continue;
        }
        let to: Vec<String> = r.get("to").and_then(|v| v.as_array()).map(|a| a.iter().filter_map(|x| x.as_str()).map(|x| x.to_ascii_uppercase()).collect()).unwrap_or_default();
        if to.is_empty() || !to.iter().any(|t| t.eq_ignore_ascii_case(letter)) {
            continue;
        }
        let at = r.get("at").and_then(|v| v.as_u64()).unwrap_or(0);
        if best.as_ref().map_or(true, |b| at >= b.at) {
            best = Some(FanoutRound { lap: lap.to_string(), at, to });
        }
    }
    best
}

/// L368: COLLECT ONCE. A builder's hand-back under a fanout round is held until every letter of the round has handed back, then
/// released to the chair as ONE ring. `have` is the letters already held for this round (the ringing one is added here).
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Collect {
    Hold { have: usize, of: usize },
    Release { of: usize },
}

pub fn collect_step(to: &[String], have: &[String], letter: &str) -> Collect {
    let mut got: Vec<String> = have.iter().map(|l| l.to_ascii_uppercase()).collect();
    if !got.iter().any(|l| l.eq_ignore_ascii_case(letter)) {
        got.push(letter.to_ascii_uppercase());
    }
    let n = to.len();
    let k = to.iter().filter(|t| got.iter().any(|g| g.eq_ignore_ascii_case(t))).count();
    if k >= n { Collect::Release { of: n } } else { Collect::Hold { have: k, of: n } }
}

// ── D621: A DISPATCH IS CHECKED AGAINST THE LAP IT SERVES ────────────────────────────────────────
//
// THE CASE (p-d620-stale-laps-O_2026-11-02.md, "Why so many laps stayed open"). The rule above lets
// `chair_inject` through only while SOME open lap is held by the chair. With every open lap in
// `working` (holder `panes`), the chair could dispatch nothing, so before each dispatch it re-took
// EVERY working lap and handed them all back: 41 laps carried the same "retake to …" rows, and a lap
// re-stamped every few hours never reads as stale. The guard was not wrong about whose turn it was;
// it could not tell which lap a dispatch was for, because no gated verb carried one (the module's
// own note above). `chair_inject` now does: an optional `lap` argument, else the packet's own
// "Ledger Dnnn" line, else the first lap id in it (`lap_of_text`).
//
// THE PROTECTION KEPT: a dispatch that names a lap another station holds is refused. That is the
// out-of-turn ring the rule exists for, a ring into the pane working that lap. A dispatch that names
// NO lap keeps the old rule above, unchanged.

/// Where a lap stands on the ledger: never seen, filed, or open with its newest holder (None when that
/// row carries none). Newest chain row per lap, as `open_holders` reads it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum LapState {
    Unknown,
    Filed,
    Open(Option<String>),
}

pub fn lap_state(rows: &[serde_json::Value], lap: &str) -> LapState {
    let mut newest: Option<&serde_json::Value> = None;
    for r in rows {
        if r.get("stage").and_then(|v| v.as_str()) != Some("chain") || r.get("lap").and_then(|v| v.as_str()) != Some(lap) || is_event_row(r) {
            continue;
        }
        let at = r.get("at").and_then(|v| v.as_u64()).unwrap_or(0);
        if newest.map_or(true, |n| at >= n.get("at").and_then(|v| v.as_u64()).unwrap_or(0)) {
            newest = Some(r);
        }
    }
    match newest {
        None => LapState::Unknown,
        Some(r) if r.get("chain").and_then(|v| v.as_str()) == Some("filed") => LapState::Filed,
        Some(r) => LapState::Open(r.get("holder").and_then(|v| v.as_str()).map(|s| s.to_string())),
    }
}

/// A lap id: `D` or `L` and three to five digits, the ledger's own shape (L001, D620).
pub(crate) fn is_lap_id(w: &str) -> bool {
    let mut c = w.chars();
    matches!(c.next(), Some('D') | Some('L')) && { let d: Vec<char> = c.collect(); (3..=5).contains(&d.len()) && d.iter().all(|x| x.is_ascii_digit()) }
}

/// How a call came to name its lap. NAMED: the explicit `lap` argument or the packet's "Ledger Dnnn"
/// line, a statement of which lap the call serves. INFERRED: the first lap id anywhere in the text, which
/// may be a lap the packet only mentions ("D615 is done; also …") or a typo, so it is trusted only for
/// what the ledger shows OPEN (D621 bounce, the librarian 2026-11-02 18:19).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LapSource {
    Named,
    Inferred,
}

/// The lap a dispatch's text serves: the id after "Ledger " when the packet has that line (a packet
/// often names the lap it closes before the one it opens: "D620 collated … Ledger D621: …"), NAMED;
/// else the first lap id in the text, INFERRED. None when it names none.
pub fn lap_of_text(text: &str) -> Option<(String, LapSource)> {
    let words: Vec<&str> = text.split(|c: char| !(c.is_ascii_alphanumeric())).filter(|w| !w.is_empty()).collect();
    for (i, w) in words.iter().enumerate() {
        if w.eq_ignore_ascii_case("ledger") {
            if let Some(n) = words.get(i + 1) {
                if is_lap_id(n) {
                    return Some((n.to_string(), LapSource::Named));
                }
            }
        }
    }
    words.iter().find(|w| is_lap_id(w)).map(|w| (w.to_string(), LapSource::Inferred))
}

/// The gate for a verb whose call names the lap it serves. `lap` None: the old rule (`station_allows`).
/// A lap that is open is the caller's only if its holder IS the required station; a lap never seen
/// (a new lap whose rows the chair has not written yet) or filed (a word after the lap closed) is no
/// one's mid-lap, so it does not refuse, but only when the call NAMED it; an INFERRED lap that is not
/// open says nothing about where the call lands, so the old rule decides.
pub fn station_allows_for_lap(required: Option<&str>, open: bool, holders: &[String], lap: Option<(&LapState, LapSource)>) -> bool {
    let Some(req) = required else { return true };
    match lap {
        None => station_allows(Some(req), open, holders),
        Some((LapState::Open(h), _)) => h.as_deref().map_or(false, |h| holder_satisfies(h, req)),
        Some((LapState::Unknown | LapState::Filed, LapSource::Named)) => true,
        Some((LapState::Unknown | LapState::Filed, LapSource::Inferred)) => station_allows(Some(req), open, holders),
    }
}

// ── D749: THE CHAIR'S OWN DISPATCH RETAKES THE BATON, IT IS NOT REFUSED ──────────────────────────────────────────────────────
//
// THE CASE (handback/p-d748-gates-E_2026-12-20.md:23). Over a month, chair_inject met OUT OF TURN 11 times, and in all 11 the
// chair retook that lap's baton by hand (`lap-row.js --stage <lap> working --holder chair --by chair`) and rang again within a
// minute, so the refusal changed no delivery. The app now writes that same retake row and delivers.
//
// THE PROTECTION KEPT: only the CHAIR's dispatch is retaken (`chair_inject`, the one verb whose station is `chair`, token-gated
// before this is asked). A ring from any other station into a lap it does not hold is refused as before (`station_allows_for_lap`,
// unchanged; MUTANT 3 above). A dispatch that names no OPEN lap has no baton to take, so the old refusal stands for it.
// THE PRICE: with this wired, the D621 sentence above ("a dispatch that names a lap another station holds is refused") no longer
// holds for chair_inject. The refusal turns into two ledger rows (the retake, then the lap handed back once the dispatch went out,
// the pair the chair wrote by hand) and a board line that names the lap and whose turn it was.

/// What the chair's dispatch does at the station gate. `Retake`: write `retake_row` for `lap`, then deliver; `from` is the
/// station that held it (None when its row named no holder).
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ChairDispatch {
    Deliver,
    Retake { lap: String, from: Option<String> },
    Refuse,
}

/// The chair's station gate. `lap` is the lap the dispatch serves, as `chair_inject` reads it (the `lap` argument, else
/// `lap_of_text`), with its ledger state. Allowed by `station_allows_for_lap`: Deliver. Refused on a lap that is OPEN: Retake that
/// lap, Named or Inferred (the chair's rings lead with the lap they serve, and that reads as Inferred). Refused otherwise: Refuse.
pub fn chair_dispatch(open: bool, holders: &[String], lap: Option<(&str, &LapState, LapSource)>) -> ChairDispatch {
    if station_allows_for_lap(Some("chair"), open, holders, lap.map(|(_, s, src)| (s, src))) {
        return ChairDispatch::Deliver;
    }
    match lap {
        Some((l, LapState::Open(h), _)) => ChairDispatch::Retake { lap: l.to_string(), from: h.clone() },
        _ => ChairDispatch::Refuse,
    }
}

/// The row the app writes for a `Retake`: the shape of the chair's own retake by hand (`chain: working`, `holder` and `by`
/// `chair`, `gate: retake`, the shape lap-row.js writes when `--by` equals `--holder`). `by` names the station the row is for, as
/// graph.rs `red_baton_row` does for the panes; the note says the app wrote it and whose turn it took.
pub fn retake_row(lap: &str, from: Option<&str>, at: u64) -> serde_json::Value {
    let note = format!("app retake: chair_inject met OUT OF TURN on {lap}, held by {}", from.unwrap_or("nobody"));
    serde_json::json!({ "lap": lap, "stage": "chain", "chain": "working", "holder": "chair", "at": at, "to": null, "note": note, "by": "chair", "gate": "retake" })
}

/// The second row of the pair, written once the dispatch has gone out: the lap handed back to the station it was taken from, in
/// the shape of the chair's own row after a hand retake (`working`, `by: chair`, `gate: rung`; lap.jsonl's D686 rows show the
/// pair 7-16 s apart). Without it the lap stays the chair's and the station it was taken from is refused on it, Harmonia's
/// landing ring included. A retake from a lap whose row named no holder gets no return row: there is no one to hand it to.
pub fn return_row(lap: &str, to: &str, at: u64) -> serde_json::Value {
    let note = format!("app: the chair's dispatch on {lap} went out; the baton goes back to {to}");
    serde_json::json!({ "lap": lap, "stage": "chain", "chain": "working", "holder": to, "at": at, "to": null, "note": note, "by": "chair", "gate": "rung" })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rows(lines: &[&str]) -> Vec<serde_json::Value> {
        lines.iter().map(|l| serde_json::from_str(l).unwrap()).collect()
    }
    fn h(v: &[&str]) -> Vec<String> {
        v.iter().map(|s| s.to_string()).collect()
    }

    // The four receipts, as ledger rows. L038 held by the panes, L040 held by the chair — the
    // shape of 2026-09-06 02:58 exactly.
    const L038_PANES: &str = r#"{"lap":"L038","stage":"chain","chain":"dispatched","holder":"panes","at":300}"#;
    const L040_CHAIR: &str = r#"{"lap":"L040","stage":"chain","chain":"dispatched","holder":"chair","at":200}"#;
    const L038_FILED: &str = r#"{"lap":"L038","stage":"chain","chain":"filed","holder":"chair","at":400}"#;
    const NOT_A_CHAIN_ROW: &str = r#"{"lap":"L038","stage":"open","at":100,"initiator":"chair"}"#;

    /// RED FIRST — receipt (3), and the only test that matters. One open lap held by the panes,
    /// another held by the chair, the chair calls a chair verb. The shipped guard refuses this:
    /// it reads the NEWEST row across all laps, which is `panes`, and `panes != chair`.
    #[test]
    fn the_chair_may_act_while_another_lap_is_held_by_the_panes() {
        let hs = open_holders(&rows(&[L040_CHAIR, L038_PANES]));
        assert!(
            station_allows(Some("chair"), true, &hs),
            "the chair holds L040 and was refused because the panes hold L038: {hs:?}"
        );
        // and the mirror, in the same breath: the panes' return path must stay open
        assert!(
            station_allows(Some("panes"), true, &hs),
            "the panes hold L038 and must not be shadowed by the chair's lap: {hs:?}"
        );
    }

    /// MUTANT 2 — revert to the newest-row-across-all-laps read. Modelled by handing the guard
    /// only the newest holder, which is what `chain_state()` returns today.
    #[test]
    fn newest_row_across_all_laps_is_the_defect() {
        let newest_only = h(&["panes"]); // L038 at 300 is newer than L040 at 200
        assert!(
            !station_allows(Some("chair"), true, &newest_only),
            "MUTANT 2 must be RED: reading one holder across all laps is the bug being fixed"
        );
    }

    /// MUTANT 3 — refuse nothing. The guard exists because seven out-of-turn refusals on
    /// 2026-09-03/04 were CORRECT; a false permit is not an improvement on a false refusal.
    #[test]
    fn a_station_no_open_lap_holds_is_still_refused() {
        let hs = open_holders(&rows(&[L040_CHAIR, L038_PANES]));
        assert!(
            !station_allows(Some("librarian"), true, &hs),
            "MUTANT 3 must be RED: no open lap is held by the librarian, so call_chair is refused"
        );
    }

    /// The order that is the whole correctness of `open_holders`: filed-last must win per lap,
    /// and a lap must not be resurrected from its second-to-last row.
    #[test]
    fn a_filed_lap_is_not_resurrected_by_an_earlier_row() {
        let hs = open_holders(&rows(&[L038_PANES, L038_FILED, L040_CHAIR]));
        assert_eq!(hs, h(&["chair"]), "L038 is filed; only L040 is open");
        assert!(!station_allows(Some("panes"), true, &hs));
    }

    /// A row that is not a chain row contributes no holder, and a lap with no holder does not
    /// vote yes — unknown never means allowed.
    #[test]
    fn unknown_is_not_yes() {
        assert!(open_holders(&rows(&[NOT_A_CHAIN_ROW])).is_empty());
        let no_holder: &str = r#"{"lap":"L041","stage":"chain","chain":"dispatched","at":500}"#;
        assert!(open_holders(&rows(&[no_holder])).is_empty());
        assert!(!station_allows(Some("chair"), true, &[]));
    }

    /// Freestyle is not gated, and a verb with no required station is never gated.
    #[test]
    fn no_open_lap_allows_everything() {
        assert!(station_allows(Some("chair"), false, &[]));
        assert!(station_allows(None, true, &h(&["panes"])));
    }

    /// The permissiveness this fix buys, pinned as a NUMBER so it cannot be forgotten: with the
    /// two distinct holders of 2026-09-06, two of the three gated stations are open at once.
    #[test]
    fn the_price_of_the_fix_is_two_stations_of_three() {
        let hs = open_holders(&rows(&[L040_CHAIR, L038_PANES]));
        let open_stations = ["chair", "panes", "librarian"]
            .iter()
            .filter(|s| station_allows(Some(s), true, &hs))
            .count();
        assert_eq!(open_stations, 2, "if this becomes 3 the guard is permitting everything");
    }

    // ── D621: the lap a dispatch serves ──────────────────────────────────────────────────────

    const Y_PANES: &str = r#"{"lap":"D617","stage":"chain","chain":"working","holder":"panes","at":20}"#;
    const X_CHAIR: &str = r#"{"lap":"D621","stage":"chain","chain":"dispatched","holder":"chair","at":30}"#;
    const W_FILED: &str = r#"{"lap":"D613","stage":"chain","chain":"filed","holder":"chair","at":10}"#;

    #[test]
    fn a_dispatch_names_its_lap_by_its_ledger_line_first() {
        // amended (D621 bounce): the lap now carries how it was found, Named by the Ledger line, Inferred otherwise
        assert_eq!(lap_of_text("D620 collated (librarian 17:57). Ledger D621: the TWO BOOKKEEPING BUGS"), Some(("D621".into(), LapSource::Named)));
        assert_eq!(lap_of_text("D606 GO: LAND AND RELEASE 0.4.37"), Some(("D606".into(), LapSource::Inferred)));
        assert_eq!(lap_of_text("Ledger L042, the loop"), Some(("L042".into(), LapSource::Named)));
        assert_eq!(lap_of_text("no lap here, 0.4.38 and D61 and DX621"), None, "too short or not a lap id");
        assert_eq!(lap_of_text(""), None);
    }

    #[test]
    fn lap_state_reads_the_newest_chain_row_of_that_lap() {
        let r = rows(&[Y_PANES, X_CHAIR, W_FILED]);
        assert_eq!(lap_state(&r, "D617"), LapState::Open(Some("panes".into())));
        assert_eq!(lap_state(&r, "D621"), LapState::Open(Some("chair".into())));
        assert_eq!(lap_state(&r, "D613"), LapState::Filed);
        assert_eq!(lap_state(&r, "D999"), LapState::Unknown);
    }

    /// RED on the old rule, the D620 case: lap Y is held by the panes and the chair dispatches lap X.
    #[test]
    fn a_dispatch_for_lap_x_is_allowed_while_the_panes_hold_lap_y() {
        let r = rows(&[Y_PANES]);
        let hs = open_holders(&r);
        assert!(!station_allows(Some("chair"), true, &hs), "control: the old rule refuses, so the chair re-took every working lap");
        // amended (D621 bounce): new and filed laps pass when NAMED; the inferred cases are the rows at the end
        // a new lap the chair is about to write rows for
        assert!(station_allows_for_lap(Some("chair"), true, &hs, Some((&lap_state(&r, "D621"), LapSource::Named))));
        // a lap the chair holds, beside the panes' lap
        let r2 = rows(&[Y_PANES, X_CHAIR]);
        assert!(station_allows_for_lap(Some("chair"), true, &open_holders(&r2), Some((&lap_state(&r2, "D621"), LapSource::Inferred))));
        // a word on a filed lap
        let r3 = rows(&[Y_PANES, W_FILED]);
        assert!(station_allows_for_lap(Some("chair"), true, &open_holders(&r3), Some((&lap_state(&r3, "D613"), LapSource::Named))));
    }

    /// The protection kept: a ring into the lap another station holds is refused, whatever else is open.
    #[test]
    fn a_ring_into_a_lap_another_station_holds_is_still_refused() {
        let r = rows(&[Y_PANES, X_CHAIR]);
        assert!(!station_allows_for_lap(Some("chair"), true, &open_holders(&r), Some((&lap_state(&r, "D617"), LapSource::Named))),
            "the panes hold D617: a ring into it mid-lap is out of turn even while the chair holds D621");
        let held = rows(&[r#"{"lap":"D617","stage":"chain","chain":"handbacks-in","holder":"librarian","at":40}"#]);
        assert!(!station_allows_for_lap(Some("chair"), true, &open_holders(&held), Some((&lap_state(&held, "D617"), LapSource::Named))));
        let holderless = rows(&[r#"{"lap":"D617","stage":"chain","chain":"working","at":40}"#]);
        assert!(!station_allows_for_lap(Some("chair"), true, &open_holders(&holderless), Some((&lap_state(&holderless, "D617"), LapSource::Named))),
            "a lap that cannot say whose turn it is does not vote yes");
    }

    /// A dispatch that names no lap keeps the old rule exactly.
    #[test]
    fn a_dispatch_naming_no_lap_keeps_the_old_rule() {
        let hs = open_holders(&rows(&[Y_PANES]));
        assert_eq!(station_allows_for_lap(Some("chair"), true, &hs, None), station_allows(Some("chair"), true, &hs));
        assert!(station_allows_for_lap(Some("chair"), false, &[], None), "no open lap: everything is allowed");
        assert!(station_allows_for_lap(None, true, &hs, Some((&LapState::Open(Some("panes".into())), LapSource::Named))), "an ungated verb");
    }

    // ── D621 bounce: a lap read from free text must not open the gate ───────────────────────
    // The gate as `mcp.rs` `chair_inject` composes it: the explicit `lap` argument, else the packet's lap.
    const D614_CHAIR: &str = r#"{"lap":"D614","stage":"chain","chain":"dispatched","holder":"chair","at":50}"#;
    const D614_PANES: &str = r#"{"lap":"D614","stage":"chain","chain":"working","holder":"panes","at":50}"#;

    fn gate(lines: &[&str], text: &str, explicit: Option<&str>) -> bool {
        let r = rows(lines);
        let lap = explicit.map(|l| (l.to_string(), LapSource::Named)).or_else(|| lap_of_text(text));
        let st = lap.map(|(l, s)| (lap_state(&r, &l), s));
        station_allows_for_lap(Some("chair"), true, &open_holders(&r), st.as_ref().map(|(st, s)| (st, *s)))
    }

    #[test]
    fn an_explicit_lap_argument_naming_a_filed_or_new_lap_is_allowed() {
        assert!(gate(&[Y_PANES, W_FILED], "D617 note", Some("D613")), "filed, named by the argument");
        assert!(gate(&[Y_PANES], "D617 note", Some("D999")), "not on the ledger yet, named by the argument");
    }

    #[test]
    fn a_ledger_line_naming_a_filed_or_new_lap_is_allowed() {
        assert!(gate(&[Y_PANES, W_FILED], "D617 checked; Ledger D613: a word after it closed", None));
        assert!(gate(&[Y_PANES], "D617 checked; Ledger D999: a new lap", None));
    }

    /// RED at 5c1aa36e: "D613 is done; also …" passed into the panes' lap because D613 is filed.
    #[test]
    fn free_text_naming_a_filed_lap_falls_back_to_the_old_rule() {
        assert!(!gate(&[Y_PANES, W_FILED], "D613 is done; also, one more thing for the pane", None),
            "the chair holds nothing and the panes hold D617: the old rule refuses");
        assert!(gate(&[Y_PANES, W_FILED, X_CHAIR], "D613 is done; also, one more thing", None),
            "the old rule allows while the chair holds some lap");
    }

    /// RED at 5c1aa36e: a mistyped id is Unknown, and Unknown passed.
    #[test]
    fn free_text_naming_a_lap_not_on_the_ledger_falls_back_to_the_old_rule() {
        assert!(!gate(&[Y_PANES], "D6177 GO: the typo of D617", None));
        assert!(!gate(&[Y_PANES], "D916 is the next one", None));
    }

    #[test]
    fn free_text_naming_an_open_lap_counts() {
        assert!(gate(&[Y_PANES, X_CHAIR], "D621 GO: the fix", None), "open and held by the chair");
        assert!(!gate(&[Y_PANES, X_CHAIR], "D617 one more thing", None), "open and held by the panes");
    }

    /// The librarian's own packet shape: a filed lap first, then "Ledger" an open one. The Ledger lap decides.
    #[test]
    fn a_packet_naming_a_filed_lap_then_ledger_an_open_one_is_decided_by_the_ledger_lap() {
        assert!(gate(&[W_FILED, Y_PANES, D614_CHAIR], "D613 checked, all clean; Ledger D614: the next build", None));
        assert!(!gate(&[W_FILED, D614_PANES], "D613 checked, all clean; Ledger D614: the next build", None),
            "D614 is the panes': refused, though D613 named first is filed");
    }

    // ── L368: THE FANOUT HOLDER ──────────────────────────────────────────────────────────────────────────────────────────────

    const F_LAP: &str = r#"{"lap":"L368","stage":"chain","chain":"dispatched","holder":"fanout","to":["B","C"],"at":500}"#;
    const F_NO_TO: &str = r#"{"lap":"L368","stage":"chain","chain":"dispatched","holder":"fanout","at":500}"#;

    /// One lap held by `fanout` passes every chair_inject for it (N of them) AND the lander's call_librarian, by both rules.
    #[test]
    fn a_fanout_lap_passes_the_chair_s_injects_and_the_lander_s_call_librarian() {
        let r = rows(&[F_LAP]);
        let hs = open_holders(&r);
        let st = lap_state(&r, "L368");
        for req in ["chair", "panes"] {
            assert!(station_allows(Some(req), true, &hs), "{req} under fanout (no lap named): {hs:?}");
            for _ in 0..3 {
                assert!(station_allows_for_lap(Some(req), true, &hs, Some((&st, LapSource::Named))), "{req} under fanout, lap named");
            }
        }
    }

    /// The holder it replaces still refuses what it refused: `panes` does not pass the chair, `chair` does not pass the panes,
    /// and `fanout` stands for those two stations only.
    #[test]
    fn fanout_satisfies_the_chair_and_the_panes_and_nothing_else() {
        assert!(holder_satisfies("fanout", "chair") && holder_satisfies("fanout", "panes"));
        assert!(!holder_satisfies("fanout", "librarian"));
        assert!(!holder_satisfies("panes", "chair") && !holder_satisfies("chair", "panes"));
        assert!(holder_satisfies("librarian", "librarian"));
    }

    /// The round a collect counts against: the open fanout lap whose `to` names the ringing letter, with its row's time.
    #[test]
    fn the_fanout_round_is_the_open_fanout_lap_that_names_the_letter() {
        let r = rows(&[F_LAP]);
        assert_eq!(fanout_round(&r, "b"), Some(FanoutRound { lap: "L368".into(), at: 500, to: vec!["B".into(), "C".into()] }));
        assert_eq!(fanout_round(&r, "E"), None, "a letter the dispatch did not name is not collected");
        assert_eq!(fanout_round(&rows(&[F_NO_TO]), "B"), None, "a fanout row with no --to has no N: rings are delivered as before");
        let filed = r#"{"lap":"L368","stage":"chain","chain":"filed","holder":"chair","at":600}"#;
        assert_eq!(fanout_round(&rows(&[F_LAP, filed]), "B"), None, "a filed lap collects nothing");
    }

    /// Collect once: held until every letter of the round is in, then released once, with every letter's newest pointer.
    #[test]
    fn a_round_is_held_until_all_n_are_in_then_released_once() {
        let to = vec!["B".to_string(), "C".to_string()];
        assert_eq!(collect_step(&to, &[], "B"), Collect::Hold { have: 1, of: 2 });
        assert_eq!(collect_step(&to, &["B".into()], "B"), Collect::Hold { have: 1, of: 2 }, "a second ring from B is not C's");
        assert_eq!(collect_step(&to, &["B".into()], "c"), Collect::Release { of: 2 });
    }

    // ── L370 (pane C, piece 4 fix 6, red first): THE GRAPH-EDGE ROW IS COUNTED, NOT READ AS THE BATON ─────────────────────────
    // The seam (plan_graph_build_2026-12-14-D.md) writes `{"stage":"chain","chain":"graph-edge",...}` with no holder, and
    // `premise-disputed` likewise. Read as the newest chain row, either would hide the panes' baton: Harmonia's
    // call_librarian at the lap's end (needs "panes") would be refused, and the lap would read as one that cannot say whose turn it is.

    const D716_PANES: &str = r#"{"lap":"D716","stage":"chain","chain":"working","holder":"panes","at":100}"#;
    const D716_EDGE: &str = r#"{"lap":"D716","stage":"chain","chain":"graph-edge","from":"n1","to":"n2","gates":["scope"],"ok":true,"at":200,"by":"app"}"#;
    const D716_DISPUTE: &str = r#"{"lap":"D716","stage":"chain","chain":"premise-disputed","from":"C","note":"x","at":300}"#;

    #[test]
    fn l370_a_graph_edge_row_is_an_event_and_a_baton_row_is_not() {
        let r = rows(&[D716_PANES, D716_EDGE, D716_DISPUTE]);
        assert!(!is_event_row(&r[0]));
        assert!(is_event_row(&r[1]) && is_event_row(&r[2]));
    }
    #[test]
    fn l370_a_newer_graph_edge_row_leaves_the_panes_holding_the_lap() {
        let r = rows(&[D716_PANES, D716_EDGE, D716_DISPUTE]);
        assert_eq!(open_holders(&r), vec!["panes".to_string()]);
        assert_eq!(lap_state(&r, "D716"), LapState::Open(Some("panes".into())));
        assert!(station_allows_for_lap(Some("panes"), true, &open_holders(&r), Some((&lap_state(&r, "D716"), LapSource::Named))),
            "Harmonia's call_librarian at the lap's end passes");
    }
    #[test]
    fn l370_a_lap_with_only_event_rows_is_unknown_not_open() {
        let r = rows(&[D716_EDGE]);
        assert!(open_holders(&r).is_empty());
        assert_eq!(lap_state(&r, "D716"), LapState::Unknown);
    }
    #[test]
    fn l370_a_graph_edge_row_does_not_end_a_fanout_round() {
        let edge = r#"{"lap":"L368","stage":"chain","chain":"graph-edge","from":"n1","to":"n2","ok":true,"at":700,"by":"app"}"#;
        assert_eq!(fanout_round(&rows(&[F_LAP, edge]), "B").map(|f| f.lap), Some("L368".to_string()));
    }
    #[test]
    fn l370_the_red_edge_s_baton_row_still_moves_the_holder_to_the_chair() {
        let red = r#"{"lap":"D716","stage":"chain","chain":"working","holder":"chair","by":"panes","at":400}"#;
        let r = rows(&[D716_PANES, D716_EDGE, red]);
        assert_eq!(lap_state(&r, "D716"), LapState::Open(Some("chair".into())));
    }

    // ── L377 (pane C, the baton test): THE GRAPH ENDS AT HARMONIA ─────────────────────────────────────────────────────────────
    // At the end node the app hands the lap to Harmonia and writes a `graph-edge` row with `to: "harmonia"`. Harmonia's own
    // call_librarian then names no lap, so mcp.rs `auth_station` asks `station_allows` for "panes" over every open lap's holder.
    // The edge row is an event and moves nothing: the panes' baton row still decides. A second lap held by the chair stands
    // open beside it, so with the panes' row dropped the only holder left is the chair and the ring is refused. (With the edge
    // row alone on the ledger no lap reads open, and an ungated room lets every ring through: that fixture could not go red.)
    const L377_PANES: &str = r#"{"lap":"L377","stage":"chain","chain":"working","holder":"panes","at":100}"#;
    const L999_CHAIR: &str = r#"{"lap":"L999","stage":"chain","chain":"working","holder":"chair","at":200}"#;
    const L377_TO_HARMONIA: &str = r#"{"lap":"L377","stage":"chain","chain":"graph-edge","from":"n3","to":"harmonia","gates":[],"ok":true,"at":300,"by":"app","digest":"d3"}"#;

    #[test]
    fn l377_an_edge_to_harmonia_leaves_the_lap_holdable_for_harmonia_s_one_ring() {
        let r = rows(&[L377_PANES, L999_CHAIR, L377_TO_HARMONIA]);
        let holders = open_holders(&r);
        assert!(station_allows_for_lap(Some("panes"), true, &holders, None),
            "Harmonia's call_librarian, naming no lap, is refused; the open laps' holders are {holders:?}");
    }

    // ── D749 (pane C): THE CHAIR'S OWN DISPATCH RETAKES, IT IS NOT REFUSED ────────────────────────────────────────────────────
    // A month of the ledger: 11 OUT OF TURN refusals of chair_inject, and in all 11 the chair retook the baton by hand and rang
    // within a minute, so the refusal changed no delivery. The app now writes that retake row itself and delivers.
    fn dispatch(lines: &[&str], text: &str, explicit: Option<&str>) -> ChairDispatch {
        let r = rows(lines);
        let lap = explicit.map(|l| (l.to_string(), LapSource::Named)).or_else(|| lap_of_text(text));
        let st = lap.map(|(l, s)| (l.clone(), lap_state(&r, &l), s));
        chair_dispatch(true, &open_holders(&r), st.as_ref().map(|(l, st, s)| (l.as_str(), st, *s)))
    }

    /// RED on the base rule: the chair names the lap the panes are working, and was refused.
    #[test]
    fn d749_a_chair_dispatch_naming_a_lap_the_panes_hold_is_retaken_and_delivered() {
        assert_eq!(dispatch(&[Y_PANES, X_CHAIR], "Ledger D617: a repair order", None),
            ChairDispatch::Retake { lap: "D617".into(), from: Some("panes".into()) }, "named by the Ledger line");
        assert_eq!(dispatch(&[Y_PANES], "a repair order", Some("D617")),
            ChairDispatch::Retake { lap: "D617".into(), from: Some("panes".into()) }, "named by the lap argument");
    }

    /// RED on the base rule: the ring the chair actually sends leads with the lap it serves, which reads as INFERRED.
    #[test]
    fn d749_a_chair_dispatch_whose_text_leads_with_an_open_lap_is_retaken() {
        assert_eq!(dispatch(&[Y_PANES], "[graph:D617 ->baton] Your packet: ...", None),
            ChairDispatch::Retake { lap: "D617".into(), from: Some("panes".into()) });
    }

    /// RED on the base rule: whoever holds the lap, and a lap whose row names no holder, the chair could retake it by hand.
    #[test]
    fn d749_the_retake_names_the_station_it_took_the_lap_from() {
        let lib = r#"{"lap":"D617","stage":"chain","chain":"handbacks-in","holder":"librarian","at":40}"#;
        assert_eq!(dispatch(&[lib], "", Some("D617")), ChairDispatch::Retake { lap: "D617".into(), from: Some("librarian".into()) });
        let none = r#"{"lap":"D617","stage":"chain","chain":"working","at":40}"#;
        assert_eq!(dispatch(&[none], "", Some("D617")), ChairDispatch::Retake { lap: "D617".into(), from: None });
    }

    /// The row the app writes moves the baton the way the hand retake did: the lap reads the chair's, the chair's next dispatch
    /// on it delivers with no second row, and the panes' station on that lap is now refused, as after a retake by hand.
    #[test]
    fn d749_the_retake_row_hands_the_lap_to_the_chair() {
        let row = retake_row("D617", Some("panes"), 50).to_string();
        let r = rows(&[Y_PANES, &row]);
        assert_eq!(lap_state(&r, "D617"), LapState::Open(Some("chair".into())));
        assert_eq!(dispatch(&[Y_PANES, &row], "", Some("D617")), ChairDispatch::Deliver, "retaken once, not on every ring");
        assert!(!station_allows_for_lap(Some("panes"), true, &open_holders(&r), Some((&lap_state(&r, "D617"), LapSource::Named))));
        let v: serde_json::Value = serde_json::from_str(&row).unwrap();
        assert_eq!((v["by"].as_str(), v["gate"].as_str(), v["chain"].as_str()), (Some("chair"), Some("retake"), Some("working")),
            "the shape lap-row.js writes for a retake by hand");
        assert!(v["note"].as_str().unwrap().contains("held by panes"), "the note names whose turn it took");
    }

    /// RED with no return row: the chair's hand pattern is a PAIR, retake then, once it has rung, the lap handed back
    /// (lap.jsonl, D686: `retake` then `working, holder panes, by chair, gate rung` 7-16 s later). Left with the chair, the
    /// lap would refuse the panes' station, Harmonia's landing call_librarian among it.
    #[test]
    fn d749_after_the_ring_the_lap_goes_back_to_the_station_it_was_taken_from() {
        let (take, back) = (retake_row("D617", Some("panes"), 50).to_string(), return_row("D617", "panes", 60).to_string());
        let r = rows(&[Y_PANES, &take, &back]);
        assert_eq!(lap_state(&r, "D617"), LapState::Open(Some("panes".into())));
        assert!(station_allows(Some("panes"), true, &open_holders(&r)), "Harmonia's landing ring passes again");
        let v: serde_json::Value = serde_json::from_str(&back).unwrap();
        assert_eq!((v["by"].as_str(), v["gate"].as_str()), (Some("chair"), Some("rung")), "the shape of the chair's own hand-back row");
        let lib = return_row("D617", "librarian", 60);
        assert_eq!(lib["holder"].as_str(), Some("librarian"), "back to whoever held it");
    }

    /// Kept: a dispatch the chair may already make delivers and writes no row.
    #[test]
    fn d749_a_dispatch_the_rule_allows_delivers_with_no_retake() {
        assert_eq!(dispatch(&[Y_PANES, X_CHAIR], "D621 GO: the fix", None), ChairDispatch::Deliver, "the chair's own lap");
        assert_eq!(dispatch(&[Y_PANES], "", Some("D999")), ChairDispatch::Deliver, "a new lap, named");
        assert_eq!(dispatch(&[Y_PANES, W_FILED], "", Some("D613")), ChairDispatch::Deliver, "a filed lap, named");
        assert_eq!(dispatch(&[F_LAP], "", Some("L368")), ChairDispatch::Deliver, "a fanout lap");
    }

    /// Kept: with no open lap to name there is no baton to take, so the old refusal stands (a typo is not retaken).
    #[test]
    fn d749_a_dispatch_naming_no_open_lap_is_still_refused() {
        assert_eq!(dispatch(&[Y_PANES], "one more thing for the pane", None), ChairDispatch::Refuse, "no lap named");
        assert_eq!(dispatch(&[Y_PANES], "D6177 GO: the typo of D617", None), ChairDispatch::Refuse, "an inferred lap not on the ledger");
        assert_eq!(dispatch(&[Y_PANES, W_FILED], "D613 is done; also one more thing", None), ChairDispatch::Refuse,
            "an inferred filed lap");
    }

    /// Kept, the ring the rule exists for: a ring from anyone else into a lap another station holds is refused. The retake is
    /// the chair's alone; the panes' station (call_librarian) is never retaken, and MUTANT 3 above still holds.
    #[test]
    fn d749_a_ring_from_another_station_into_a_held_lap_is_still_refused() {
        let r = rows(&[X_CHAIR]);
        assert!(!station_allows_for_lap(Some("panes"), true, &open_holders(&r), Some((&lap_state(&r, "D621"), LapSource::Named))),
            "call_librarian into the lap the chair holds");
        assert!(!station_allows_for_lap(Some("panes"), true, &open_holders(&r), None), "call_librarian naming no lap");
    }
}
