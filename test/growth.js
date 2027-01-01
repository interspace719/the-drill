/* 정해진 속도로 문을 통과한다고 치고, 발진마다 배의 힘이 얼마나 자라는지만 본다 */
const { playRun, C } = require('./sim.js');
const n = +process.argv[2] || 80, skill = +(process.argv[3] || 1), iters = +(process.argv[4] || 3);
const pace = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6]; C.TUNE.h = [.001, .001, .001, .001, .001, .001];
const rows = []; for (let i = 0; i < n; i++) { const q = playRun(9000 + i, { skill, save: 90, iters, pace }); q.log.forEach((l, j) => (rows[j] = rows[j] || []).push(l)); }
rows.forEach((r, j) => { const P = r.map(l => l.P).sort((a, b) => a - b), q = p => C.fmt(P[Math.floor(p * (P.length - 1))]).padStart(8), M = r.map(l => l.money).sort((a, b) => a - b); const mm = r.map(l => l.m).sort((a, b) => a - b); console.log('높이', Math.round(mm[mm.length >> 1]) + 'm', '발진', String(j + 1).padStart(2), '문', r[0].g + 1, '힘 10/25/50/75/90%', q(.1), q(.25), q(.5), q(.75), q(.9), ' 캔 돈', M[M.length >> 1], ' 부품', (r.reduce((a, l) => a + l.n, 0) / r.length).toFixed(1), ' 칸', (r.reduce((a, l) => a + l.cells, 0) / r.length).toFixed(1)); });
