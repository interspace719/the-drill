const log = console.log; console.log = () => { }; process.argv[2] = '1'; const { run } = require('./bot.js'); console.log = log;
const N = +process.argv[3] || 400, u = {}, fam = {}, rel = {}; let w = 0;
for (let i = 0; i < N; i++) { const l = run(1, GOAL), win = R0.gate >= GOAL ? 1 : 0; w += win; for (const p of R0.ship) { const q = u[p.id] = u[p.id] || [0, 0]; q[0]++; q[1] += win; } const k = R0.fams.join(''); fam[k] = fam[k] || [0, 0]; fam[k][0]++; fam[k][1] += win; for (const r of R0.relics) { rel[r] = rel[r] || [0, 0]; rel[r][0]++; rel[r][1] += win; } }
log('전체', Math.round(w / N * 100) + '%'); const pr = (o, f) => Object.entries(o).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(([k, q]) => `${f(k)} ${Math.round(q[1] / q[0] * 100)}%(${q[0]})`).join(', ');
log(pr(u, k => PARTS[k].name)); log(pr(fam, k => k)); log(pr(rel, k => RELICS[k].name));
