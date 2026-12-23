const B='consonance/benches/bench.js',T='consonance/benches/lib/tree.js',X='consonance/benches/lib/fixture.js';
const tt='consonance/benches/lib/tree.test.js',bt='consonance/benches/bench.test.js';
const R=(node,name,file,from,to)=>({name,file,from,to,node});
module.exports=[
R(tt,'G1 git calls get the caller\'s variables',T,"env: ownEnv(), maxBuffer","maxBuffer"),
R(tt,'G2 test runs get them',T,"{ ...ownEnv(), ...tempEnv","{ ...process.env, ...tempEnv"),
R(tt,'G3 small letters pass',T,"k.toUpperCase()","k"),
R(tt,'G4 a linked tree is used',T,"if (isLink(tree)) throw","if (false) throw"),
R(tt,'G5 reset asks the wrong repository',B,"'--git-common-dir'], { encoding: 'utf8', env: ownEnv(),","'--git-common-dir'], { encoding: 'utf8',"),
R(tt,'G6 reset removes with the caller\'s variables',B,"'/')], { env: ownEnv(), windowsHide","'/')], { windowsHide"),
R(bt,'G7 check passes them on',B,"const env = ownEnv(); delete","const env = { ...process.env }; delete"),
R(bt,'G8 report passes them on',B,"...args], { encoding: 'utf8', env: ownEnv(),","...args], { encoding: 'utf8',"),
R(bt,'G9 any past job will do',B,"v && v.job && !real(v.job)","false"),
R(bt,'G10 show leaves out the two settings',B,"...set, ...both, ''","...set, ''"),
];
