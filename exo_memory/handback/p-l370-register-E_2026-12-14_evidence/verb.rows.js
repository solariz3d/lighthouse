// L370 piece 1 mutants, mcp.rs register_graph's own lines (pane E).
module.exports = {
  label: 'e-l370-verb',
  repo: 'C:/consonance-scratch/e-l370',
  rel: 'consonance/src-tauri/src/mcp.rs',
  score: { cmd: 'cargo', args: ['test', '--bin', 'consonance', '--', 'register_graph_tests'], cwd: 'consonance/src-tauri' },
  rows: [
    ['the token gate is off', 'if !self.auth_chair(&token, "register_graph") {', 'if self.auth_chair(&token, "register_graph") && false {'],
    ['a private reason is echoed', 'Err(why) if points_into_private(&why) =>', 'Err(why) if why.is_empty() =>'],
    ['the board line is on the chair\'s name', '            pane: "graph".to_string(),', '            pane: "chair".to_string(),'],
    ['a registration is not on the board', 'Ok(line) => (line.clone(), line),', 'Ok(line) => (String::new(), line),'],
    ['a refusal is told as a success', 'Err(why) => (format!("register_graph REFUSED: {why}"), format!("refused: {why}")),', 'Err(why) => (format!("register_graph REFUSED: {why}"), why),'],
  ],
};
