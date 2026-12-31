const { playRun, C } = require('./sim.js');
const orig = C.ignite;
for (const seed of [1007, 1011, 1023]) {
  const seen = [];
  const f = C.settle; 
  C.settle = (s, b) => { const g = orig(s, { mean: true }); seen.push(`L${s.launches + 1} 문${s.gate + 1} [${s.line.map(p => p ? C.PARTS[p.id].name + p.star : '-').join(' ')}] ${C.fmt(g.P)} 유물:${s.relics.map(r => C.RELICS[r].name).join(',')} 돈${s.money}`); return f(s, b); };
  playRun(seed, { skill: 1, save: 100 }); C.settle = f; console.log(seen.join('\n') + '\n');
}
