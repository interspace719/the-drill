const sim = require('./sim.js'); const { C, playRun } = sim;
const n = +process.argv[2] || 60, by = [];
for (let i = 0; i < n; i++) { const q = playRun(9000 + i, { skill: 1, save: 100 }); q.log.forEach((l, j) => { (by[j] = by[j] || []).push([l.P, l.g, l.money, l.hold, l.broke]); }); }
by.slice(0, 16).forEach((a, j) => { const p = a.map(x => x[0]).sort((x, y) => x - y), q = f => p[Math.floor((p.length - 1) * f)], avg = i => a.reduce((s, x) => s + x[i], 0) / a.length; console.log('발진', j + 1, 'n', a.length, 'P10', C.fmt(q(.1)), 'P50', C.fmt(q(.5)), 'P90', C.fmt(q(.9)), '문', (avg(1) + 1).toFixed(1), '캔 돈', avg(2).toFixed(0), '보유', avg(3).toFixed(0), '돌파', avg(4).toFixed(2)); });
