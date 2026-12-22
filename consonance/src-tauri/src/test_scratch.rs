//! Test-only scratch folders that remove themselves (D299, seat A, 2026-10-11).
//!
//! The 30 `std::env::temp_dir()` uses in this crate are all inside `#[cfg(test)]` code. Most remove their folder at the end of the
//! test; four helpers did not (a leftover per run: `cfgmerge-*`, `consonance_seed_test_*`, `digest-at-ring-*`, `gates-mode-*`),
//! measured with TEMP pointed at an empty folder, 29 left behind by one `cargo test`. Those use `Scratch`, which removes the folder
//! on drop, so a passing OR failing test leaves nothing behind.
//!
//! ROOT: `CONSONANCE_SCRATCH` if set (the convention scratch.js set in D287), else the OS temp dir. There is deliberately no
//! drive-letter fallback here (D287 measured a timing difference on G:, and a literal drive is a portable-paths finding); a runner
//! that wants the fast drive sets the variable or TEMP, as js-suite does.
//!
//! A `Scratch` DEREFS TO A PATH, so a helper that used to return a `PathBuf` returns one of these and its callers keep working.
use std::path::{Path, PathBuf};

/// Where scratch folders go.
pub fn root() -> PathBuf {
    root_from(std::env::var_os("CONSONANCE_SCRATCH"))
}

fn root_from(var: Option<std::ffi::OsString>) -> PathBuf {
    match var {
        Some(v) if !v.is_empty() => {
            let p = PathBuf::from(v);
            let _ = std::fs::create_dir_all(&p);
            p
        }
        _ => std::env::temp_dir(),
    }
}

/// A path the test uses, and the folder to remove when it is dropped (the path itself, or the folder that holds it).
pub struct Scratch {
    path: PathBuf,
    remove: PathBuf,
}

impl Scratch {
    /// Own `dir`: it is removed on drop. Nothing is created here.
    pub fn owning(dir: PathBuf) -> Scratch {
        Scratch { path: dir.clone(), remove: dir }
    }
    /// Use `path`, and remove `holder` (a folder that contains it) on drop.
    pub fn inside(holder: PathBuf, path: PathBuf) -> Scratch {
        Scratch { path, remove: holder }
    }
}

impl std::ops::Deref for Scratch {
    type Target = PathBuf;
    fn deref(&self) -> &PathBuf {
        &self.path
    }
}

impl AsRef<Path> for Scratch {
    fn as_ref(&self) -> &Path {
        &self.path
    }
}

impl Drop for Scratch {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.remove);
    }
}

/// How long a test waits for one child process (git, node, cmd) before it gives up on it. These finish in well under a
/// second; the room is for a loaded machine.
pub const CHILD_LIMIT: std::time::Duration = std::time::Duration::from_secs(60);

/// A limit on the child processes tests start: `cmd.limited().output()` in place of `cmd.output()`.
///
/// A child that waits for good (a prompt nobody answers, a signing agent's window) used to stop the whole run with nothing
/// said. Past `CHILD_LIMIT` the child and whatever it started are ended, and the test fails saying which command it waited for.
pub trait Limited {
    fn limited(&mut self) -> LimitedCommand<'_>;
}

impl Limited for std::process::Command {
    fn limited(&mut self) -> LimitedCommand<'_> {
        LimitedCommand(self)
    }
}

pub struct LimitedCommand<'a>(&'a mut std::process::Command);

impl LimitedCommand<'_> {
    /// `Command::output`, with the limit.
    pub fn output(self) -> std::io::Result<std::process::Output> {
        output_within(self.0, CHILD_LIMIT)
    }
    /// `Command::status`, with the limit. The child's output is collected and dropped, not shown.
    pub fn status(self) -> std::io::Result<std::process::ExitStatus> {
        self.output().map(|o| o.status)
    }
}

/// Run `cmd` to its end and return its output, or end it and panic once `limit` has passed. Stdin is closed and both
/// streams are collected, as `Command::output` does.
pub fn output_within(cmd: &mut std::process::Command, limit: std::time::Duration) -> std::io::Result<std::process::Output> {
    use std::process::Stdio;
    let what = format!("{cmd:?}");
    let child = cmd.stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn()?;
    wait_within(child, limit, &what)
}

/// `Child::wait_with_output` with a limit, for a child the test started itself (one it writes to, say). Past the limit the
/// child's tree is told to end and the test fails naming `what`, and saying whether the tree did end.
pub fn wait_within(child: std::process::Child, limit: std::time::Duration, what: &str) -> std::io::Result<std::process::Output> {
    let pid = child.id();
    let (tx, rx) = std::sync::mpsc::channel();
    std::thread::spawn(move || {
        let _ = tx.send(child.wait_with_output());
    });
    match rx.recv_timeout(limit) {
        Ok(out) => out,
        Err(_) => {
            end_tree(pid);
            // The wait above ends when the child has exited AND nothing holds its output any more, so its return is the
            // proof that the whole tree is gone. A process the child started and left behind can still hold the output
            // after the child's own exit; the tree kill cannot reach that one, and the failure says so.
            let ended = rx.recv_timeout(END_TREE_LIMIT).is_ok();
            panic!(
                "waited {limit:?} for a child process that did not finish, and {}: {what}",
                if ended { "ended it" } else { "could not end it (a process it started still holds its output)" }
            );
        }
    }
}

/// How long ending a process tree may take before the caller goes on without it.
const END_TREE_LIMIT: std::time::Duration = std::time::Duration::from_secs(5);

/// End a process and everything it started. Used on a child past its limit, and by the lock watch on the test process itself.
/// It gives the system's own tool `END_TREE_LIMIT` and no longer: both callers are on their way to failing by name, and
/// neither may wait for good on this.
pub fn end_tree(pid: u32) {
    use std::os::windows::process::CommandExt;
    use std::process::Stdio;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;
    let Ok(mut kill) = std::process::Command::new("taskkill")
        .args(["/PID", &pid.to_string(), "/T", "/F"])
        .creation_flags(CREATE_NO_WINDOW)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
    else {
        return;
    };
    let give_up = std::time::Instant::now() + END_TREE_LIMIT;
    while std::time::Instant::now() < give_up {
        if !matches!(kill.try_wait(), Ok(None)) {
            return;
        }
        std::thread::sleep(std::time::Duration::from_millis(25));
    }
    let _ = kill.kill();
}

#[cfg(test)]
mod tests {
    use super::*;

    fn unique(tag: &str) -> PathBuf {
        std::env::temp_dir().join(format!("test-scratch-{tag}-{}", std::process::id()))
    }

    #[test]
    fn dropping_removes_the_folder_and_what_is_in_it() {
        let d = unique("drop");
        {
            let s = Scratch::owning(d.clone());
            std::fs::create_dir_all(s.join("a/b")).unwrap();
            std::fs::write(s.join("a/b/f.txt"), "x").unwrap();
            assert!(d.exists(), "control: the folder exists while the guard lives");
        }
        assert!(!d.exists(), "the folder survived the drop");
    }

    #[test]
    fn a_panicking_test_still_cleans_up() {
        let d = unique("panic");
        let d2 = d.clone();
        let r = std::panic::catch_unwind(move || {
            let s = Scratch::owning(d2);
            std::fs::create_dir_all(&*s).unwrap();
            panic!("the test failed");
        });
        assert!(r.is_err(), "control: it did panic");
        assert!(!d.exists(), "a failing test left its folder");
    }

    #[test]
    fn inside_removes_the_holder_not_only_the_file() {
        let holder = unique("inside");
        std::fs::create_dir_all(&holder).unwrap();
        let file = holder.join(".consonance.json");
        std::fs::write(&file, "{}").unwrap();
        {
            let s = Scratch::inside(holder.clone(), file.clone());
            assert_eq!(&*s, &file, "it derefs to the file");
            assert!(s.exists());
        }
        assert!(!holder.exists(), "the holder folder was left behind");
    }

    #[test]
    fn it_derefs_to_a_path_so_old_callers_keep_working() {
        let s = Scratch::owning(unique("deref"));
        fn takes_path(p: &Path) -> bool { p.is_absolute() }
        assert!(takes_path(&s));
        assert_eq!(s.join("x"), unique("deref").join("x"));
    }

    #[test]
    fn a_child_that_finishes_gives_what_output_and_status_give() {
        use std::process::Command;
        let o = Command::new("cmd").args(["/C", "echo hello& exit 3"]).limited().output().expect("cmd starts");
        assert_eq!(String::from_utf8_lossy(&o.stdout).trim(), "hello");
        assert_eq!(o.status.code(), Some(3));
        assert_eq!(Command::new("cmd").args(["/C", "exit 5"]).limited().status().expect("cmd starts").code(), Some(5));
        assert!(Command::new("no-such-program-zz").limited().output().is_err(), "a program that cannot start is an error, as it was, not a panic");
    }

    #[test]
    fn a_child_past_its_limit_is_ended_and_the_test_fails_naming_the_command() {
        use std::process::Command;
        let started = std::time::Instant::now();
        let r = std::panic::catch_unwind(|| {
            output_within(Command::new("cmd").args(["/C", "ping -n 30 127.0.0.1 >nul"]), std::time::Duration::from_millis(400))
        });
        let said = r.expect_err("a child past its limit must fail the test");
        let said = said.downcast_ref::<String>().cloned().unwrap_or_default();
        assert!(said.contains("did not finish") && said.contains("ping -n 30"), "the failure does not name the command: {said:?}");
        // "ended it" is said only once the child's output has closed, which the ping (it holds that output for 30 s) allows
        // only by being gone: the tree was ended, not just given up on
        assert!(said.contains("and ended it:"), "the child's tree was not ended: {said:?}");
        assert!(started.elapsed() < std::time::Duration::from_secs(20), "the wait was not cut at its limit: {:?}", started.elapsed());
    }

    #[test]
    fn a_child_the_test_feeds_is_waited_for_with_the_same_limit() {
        use std::io::Write;
        use std::process::{Command, Stdio};
        // findstr with the pattern "start of line" prints every line it is fed, and ends when its input does
        let mut child = Command::new("findstr").arg("^").stdin(Stdio::piped()).stdout(Stdio::piped()).spawn().expect("findstr starts");
        child.stdin.take().expect("its stdin").write_all(b"fed\r\n").expect("write to the child");
        let o = wait_within(child, CHILD_LIMIT, "findstr ^").expect("the child finishes");
        assert_eq!(String::from_utf8_lossy(&o.stdout).trim(), "fed");
    }

    #[test]
    fn root_honours_the_env_var_and_ignores_an_empty_one() {
        let base = unique("root");
        let r = root_from(Some(base.as_os_str().to_owned()));
        assert_eq!(r, base);
        assert!(base.exists(), "the configured root is created");
        let _ = std::fs::remove_dir_all(&base);
        assert_eq!(root_from(None), std::env::temp_dir());
        assert_eq!(root_from(Some(std::ffi::OsString::new())), std::env::temp_dir());
    }
}
