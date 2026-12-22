//! Closing the app when something in it is stuck.
//!
//! The window's X reads the seats, asks when something is still going, and then ends the app. Each of those steps can meet a part
//! that never answers: a lock held across a blocked write, a file read that hangs, a page that has crashed, a console that will not
//! close. These are the pieces that keep such a part from holding the close. None of them knows the app, so each is run for real in
//! the tests below. `main.rs` does the wiring.

use std::sync::mpsc::{channel, Receiver};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex, MutexGuard, TryLockError};
use std::time::{Duration, Instant};

/// How long one part may take to answer the close before it is named as not answering. A lock here is held for microseconds.
pub const ANSWER_LIMIT: Duration = Duration::from_millis(1500);
/// How long a whole reading may take. Longer than two `ANSWER_LIMIT`s in a row, so a part that is stuck is named by itself first.
pub const READING_LIMIT: Duration = Duration::from_secs(4);
/// How long the page has to say it is showing the question.
pub const PAGE_LIMIT: Duration = Duration::from_secs(3);
/// What the close may take beyond its own waits before the process is ended whatever is stuck.
pub const STUCK_GRACE: Duration = Duration::from_secs(10);

/// How long the close waits for the page's commands that came before it (a save behind a slow one). Shorter than `STUCK_GRACE`.
pub const COMMANDS_LIMIT: Duration = Duration::from_secs(5);

const LOOK_AGAIN: Duration = Duration::from_millis(10);

/// Take a lock, or None when it is still held at `limit`. A poisoned lock is taken as it is (`harvest_guard::recover`'s rule).
pub fn lock_within<T>(m: &Mutex<T>, limit: Duration) -> Option<MutexGuard<'_, T>> {
    let end = Instant::now() + limit;
    loop {
        match m.try_lock() {
            Ok(g) => return Some(g),
            Err(TryLockError::Poisoned(p)) => return Some(p.into_inner()),
            Err(TryLockError::WouldBlock) if Instant::now() >= end => return None,
            Err(TryLockError::WouldBlock) => std::thread::sleep(LOOK_AGAIN),
        }
    }
}

/// A reading made on its own thread, so whoever wants it can stop waiting for it.
pub struct Reading<T>(Receiver<T>);

pub fn read_apart<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> Reading<T> {
    let (tx, rx) = channel();
    // A thread that cannot be started drops `tx`, and the reading is then one that did not answer.
    let _ = std::thread::Builder::new().spawn(move || {
        let _ = tx.send(f());
    });
    Reading(rx)
}

impl<T> Reading<T> {
    /// What was read, or None when it panicked or has not answered within `limit` from now.
    pub fn within(self, limit: Duration) -> Option<T> {
        self.0.recv_timeout(limit).ok()
    }
}

/// Run `end` once `after` has passed, whatever the caller is stuck on by then.
pub fn end_by(after: Duration, end: impl FnOnce() + Send + 'static) {
    let _ = std::thread::Builder::new().spawn(move || {
        std::thread::sleep(after);
        end();
    });
}

/// Drop each item on a thread of its own: a seat's console can block while it closes, and the others must not wait for it.
pub fn drop_apart<T: Send + 'static>(items: impl IntoIterator<Item = T>) {
    for item in items {
        let _ = std::thread::Builder::new().spawn(move || drop(item));
    }
}

/// A queue with a thread of its own: `put` returns at once, and the items are run one after another, in the order they came. One that
/// panics is given to `panicked`, and the next still runs.
pub struct Line<T> {
    to: std::sync::mpsc::Sender<T>,
    left: Arc<AtomicUsize>,
}

impl<T: Send + 'static> Line<T> {
    pub fn new(run: impl Fn(T) + Send + 'static, panicked: impl Fn(String) + Send + 'static) -> Self {
        let (to, rx) = channel::<T>();
        let left = Arc::new(AtomicUsize::new(0));
        let done = left.clone();
        std::thread::spawn(move || {
            for item in rx {
                if let Err(why) = crate::harvest_guard::guarded(|| run(item)) {
                    panicked(why);
                }
                done.fetch_sub(1, Ordering::SeqCst);
            }
        });
        Line { to, left }
    }

    pub fn put(&self, item: T) {
        self.left.fetch_add(1, Ordering::SeqCst);
        let _ = self.to.send(item);
    }

    /// Wait until all that was put has been run, `limit` at most. Whether it has.
    pub fn settled(&self, limit: Duration) -> bool {
        let end = Instant::now() + limit;
        while self.left.load(Ordering::SeqCst) > 0 {
            if Instant::now() >= end {
                return false;
            }
            std::thread::sleep(LOOK_AGAIN);
        }
        true
    }
}

#[derive(Debug, PartialEq, Eq, Clone, Copy)]
pub enum Asked {
    /// The page shows the question, and its buttons answer it.
    OnPage,
    Close,
    Keep,
}

/// Ask on the page. A page that does not say within `limit` that the question is up has not asked him, so `box_answer` asks instead:
/// Some(true) closes, Some(false) keeps working, and None (the box could not be shown either) closes, because he pressed the X and
/// nothing is left to ask him with.
pub fn ask(show: impl FnOnce(), shown: impl Fn() -> bool, limit: Duration, box_answer: impl FnOnce() -> Option<bool>) -> Asked {
    show();
    let end = Instant::now() + limit;
    loop {
        if shown() {
            return Asked::OnPage;
        }
        if Instant::now() >= end {
            break;
        }
        std::thread::sleep(LOOK_AGAIN);
    }
    if box_answer().unwrap_or(true) { Asked::Close } else { Asked::Keep }
}

/// What is still going when the X is pressed.
pub struct Going {
    /// The working seats: label, and the word for its state.
    pub working: Vec<(String, &'static str)>,
    /// Seats a compaction run has to go; None when a run is going and they cannot be counted.
    pub compacting: Option<usize>,
    /// Messages waiting, by seat: label, how many. None when the list could not be read.
    pub waiting: Option<Vec<(String, usize)>>,
}

impl Going {
    /// Whether waiting messages are a reason to ask: there are some, or nobody can say.
    pub fn messages_must_ask(&self) -> bool {
        self.waiting.as_ref().map_or(true, |w| !w.is_empty())
    }

    /// The waiting messages as the page reads them: rows, or null when they could not be read.
    pub fn waiting_json(&self) -> serde_json::Value {
        match &self.waiting {
            Some(w) => w.iter().map(|(l, n)| serde_json::json!({ "label": l, "count": n })).collect(),
            None => serde_json::Value::Null,
        }
    }

    /// The question in plain words, for the box.
    pub fn words(&self) -> String {
        let mut rows: Vec<String> = self.working.iter().map(|(l, g)| format!("{l}: {g}")).collect();
        match self.compacting {
            Some(0) => {}
            Some(n) => rows.push(format!("Compacting is still running ({n} {} to go)", if n == 1 { "seat" } else { "seats" })),
            None => rows.push("Compacting is still running (how many seats are left could not be read)".into()),
        }
        match &self.waiting {
            Some(w) => rows.extend(w.iter().map(|(l, n)| format!("{l}: {n} {} waiting", if *n == 1 { "message" } else { "messages" }))),
            None => rows.push("Whether messages are waiting could not be read".into()),
        }
        format!("Still going:\n\n{}\n\nClose Consonance anyway?", rows.join("\n"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::AtomicBool;

    const SHORT: Duration = Duration::from_millis(80);
    /// Far past any limit used here, and far short of for ever.
    const LONG: Duration = Duration::from_secs(20);

    fn never() {
        std::thread::sleep(LONG);
    }

    #[test]
    fn a_lock_that_is_never_released_is_given_up_at_the_limit() {
        let m = Arc::new(Mutex::new(1));
        let (held, is_held) = channel();
        let m2 = m.clone();
        std::thread::spawn(move || {
            let _g = m2.lock().unwrap();
            held.send(()).unwrap();
            never();
        });
        is_held.recv().unwrap();
        let t = Instant::now();
        assert!(lock_within(&m, SHORT).is_none());
        assert!(t.elapsed() < LONG / 4);
    }

    #[test]
    fn a_lock_released_in_time_is_taken() {
        let m = Arc::new(Mutex::new(7));
        let (held, is_held) = channel();
        let m2 = m.clone();
        std::thread::spawn(move || {
            let _g = m2.lock().unwrap();
            held.send(()).unwrap();
            std::thread::sleep(SHORT);
        });
        is_held.recv().unwrap();
        assert_eq!(lock_within(&m, LONG).map(|g| *g), Some(7));
    }

    #[test]
    fn a_poisoned_lock_still_gives_what_it_holds() {
        let m = Arc::new(Mutex::new(vec!["C"]));
        let m2 = m.clone();
        let _ = std::thread::spawn(move || {
            let _g = m2.lock().unwrap();
            panic!("poison it");
        })
        .join();
        assert!(m.is_poisoned());
        assert_eq!(lock_within(&m, SHORT).map(|g| g.clone()), Some(vec!["C"]));
    }

    #[test]
    fn a_reading_that_hangs_is_none_at_the_limit() {
        let t = Instant::now();
        assert_eq!(read_apart(|| { never(); 1 }).within(SHORT), None);
        assert!(t.elapsed() < LONG / 4);
    }

    #[test]
    fn a_reading_that_panics_is_none_and_one_that_answers_is_its_answer() {
        assert_eq!(read_apart(|| -> i32 { panic!("no") }).within(LONG), None);
        assert_eq!(read_apart(|| 5).within(LONG), Some(5));
    }

    #[test]
    fn the_end_comes_while_the_caller_is_stuck() {
        let (tx, rx) = channel();
        std::thread::spawn(move || {
            end_by(SHORT, move || { let _ = tx.send(()); });
            never();
        });
        assert!(rx.recv_timeout(LONG / 4).is_ok());
    }

    #[test]
    fn the_end_does_not_come_before_its_time() {
        let (tx, rx) = channel();
        end_by(LONG, move || { let _ = tx.send(()); });
        assert!(rx.recv_timeout(SHORT).is_err());
    }

    #[test]
    fn one_item_that_blocks_while_it_is_dropped_holds_up_neither_the_caller_nor_the_others() {
        struct Seat(bool, std::sync::mpsc::Sender<()>);
        impl Drop for Seat {
            fn drop(&mut self) {
                if self.0 {
                    never();
                }
                let _ = self.1.send(());
            }
        }
        let (tx, rx) = channel();
        let t = Instant::now();
        drop_apart([Seat(true, tx.clone()), Seat(false, tx)]);
        assert!(rx.recv_timeout(LONG / 4).is_ok(), "the seat behind the stuck one was never dropped");
        assert!(t.elapsed() < LONG / 4);
    }

    #[test]
    fn a_command_that_hangs_does_not_hold_whoever_put_it() {
        let line = Line::new(|_: u8| never(), |_| ());
        let t = Instant::now();
        line.put(1);
        line.put(2);
        assert!(t.elapsed() < LONG / 4);
    }

    #[test]
    fn commands_run_in_the_order_they_came_and_a_panic_does_not_end_the_line() {
        let (tx, rx) = channel();
        let said = tx.clone();
        let line = Line::new(move |n: u8| { if n == 2 { panic!("two") } let _ = tx.send(n.to_string()); }, move |why| { let _ = said.send(why); });
        (1..=4).for_each(|n| line.put(n));
        let got: Vec<String> = (0..4).map(|_| rx.recv_timeout(LONG).expect("the line ended")).collect();
        assert_eq!(got, ["1", "two", "3", "4"]);
    }

    #[test]
    fn the_close_waits_for_commands_already_put_a_panicking_one_included() {
        let ran = Arc::new(AtomicUsize::new(0));
        let seen = ran.clone();
        let line = Line::new(move |n: u8| { std::thread::sleep(SHORT); seen.fetch_add(1, Ordering::SeqCst); if n == 1 { panic!("one") } }, |_| ());
        assert!(line.settled(SHORT), "nothing was put");
        line.put(1);
        line.put(2);
        assert!(line.settled(LONG));
        assert_eq!(ran.load(Ordering::SeqCst), 2);
    }

    #[test]
    fn the_close_waits_for_a_stuck_command_only_so_long() {
        let line = Line::new(|_: u8| never(), |_| ());
        line.put(1);
        let t = Instant::now();
        assert!(!line.settled(SHORT));
        assert!(t.elapsed() < LONG / 4);
        assert!(COMMANDS_LIMIT < STUCK_GRACE, "the deadline would end the process during an ordinary wait");
    }

    #[test]
    fn a_page_that_shows_the_question_is_left_to_ask_it() {
        let up = AtomicBool::new(false);
        let r = ask(|| up.store(true, Ordering::SeqCst), || up.load(Ordering::SeqCst), LONG, || panic!("the box must not open"));
        assert_eq!(r, Asked::OnPage);
    }

    #[test]
    fn a_page_that_never_answers_is_replaced_by_the_box_and_the_box_decides() {
        assert_eq!(ask(|| (), || false, SHORT, || Some(true)), Asked::Close);
        assert_eq!(ask(|| (), || false, SHORT, || Some(false)), Asked::Keep);
    }

    #[test]
    fn with_no_page_and_no_box_the_x_closes() {
        assert_eq!(ask(|| (), || false, SHORT, || None), Asked::Close);
    }

    fn going(waiting: Option<Vec<(String, usize)>>) -> Going {
        Going { working: vec![], compacting: Some(0), waiting }
    }

    #[test]
    fn messages_ask_when_some_wait_or_when_nobody_can_say() {
        assert!(!going(Some(vec![])).messages_must_ask());
        assert!(going(Some(vec![("C".into(), 1)])).messages_must_ask());
        assert!(going(None).messages_must_ask());
    }

    #[test]
    fn the_page_gets_each_seat_and_its_count_and_null_when_unread() {
        assert_eq!(going(Some(vec![("C".into(), 2)])).waiting_json(), serde_json::json!([{ "label": "C", "count": 2 }]));
        assert_eq!(going(Some(vec![])).waiting_json(), serde_json::json!([]));
        assert!(going(None).waiting_json().is_null());
    }

    #[test]
    fn the_box_names_every_seat_what_it_does_and_what_waits_for_it() {
        let g = Going { working: vec![("A".into(), "working")], compacting: Some(1), waiting: Some(vec![("C".into(), 2), ("Main".into(), 1)]) };
        assert_eq!(
            g.words(),
            "Still going:\n\nA: working\nCompacting is still running (1 seat to go)\nC: 2 messages waiting\nMain: 1 message waiting\n\nClose Consonance anyway?"
        );
    }

    #[test]
    fn the_box_says_what_could_not_be_read() {
        let w = Going { working: vec![], compacting: None, waiting: None }.words();
        assert!(w.contains("how many seats are left could not be read") && w.contains("Whether messages are waiting could not be read"), "{w}");
    }
}
