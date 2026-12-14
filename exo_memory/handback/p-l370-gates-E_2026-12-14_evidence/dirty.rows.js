// L370 piece 3 fix (dirty tree) mutants, graph_gates.rs clean_tree (pane E). Run: node consonance/tools/mutant-harness.js <this>
module.exports = {
  label: 'e-l370-dirty',
  repo: 'C:/consonance-scratch/e-l370',
  rel: 'consonance/src-tauri/src/graph_gates.rs',
  score: { cmd: 'cargo', args: ['test', '--bin', 'consonance', '--', 'graph_gates'], cwd: 'consonance/src-tauri' },
  rows: [
    ['scope skips the clean-tree check', '        clean_tree(&checkout, env)?;\n        let o = env.git(&checkout, &["-c", "core.quotePath=false", "diff",', '        let o = env.git(&checkout, &["-c", "core.quotePath=false", "diff",'],
    ['tests skips the clean-tree check', '    clean_tree(&checkout, env)?;\n    let missing', '    let missing'],
    ['a failed status passes', 'if o.code != 0 {\n        return Err(format!("git status failed', 'if o.code == 999 {\n        return Err(format!("git status failed'],
    ['a dirty tree reads as clean', 'if dirty.is_empty() {\n        return Ok(());', 'if dirty.len() < 99 {\n        return Ok(());'],
    ['untracked files count as dirt', '"--untracked-files=no"])?;', '"--untracked-files=all"])?;'],
    ['a private path is named', '.partition(|p| crate::mcp::points_into_private(p));', '.partition(|_| false);'],
  ],
};
