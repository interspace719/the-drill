/* 첫 발진에서 얼마나 올라가는지, 발진마다 높이가 어떻게 늘어나는지 */
const { playRun, C } = require('./sim.js'); const n = 200;
for (const [nm, b] of [['초보', { skill: 0, save: 60, iters: 1 }], ['보통', { skill: 1, save: 90, iters: 3 }]]) { const R = []; for (let i = 0; i < n; i++) playRun(300 + i, b).log.forEach((l, j) => (R[j] = R[j] || []).push(l)); console.log(nm, R.slice(0, 9).map((r, j) => `${j + 1}번째 ${Math.round(r.map(l => l.m).sort((a, b) => a - b)[r.length >> 1])}m(문 ${Math.round(r.filter(l => l.broke).length / r.length * 100)}%)`).join('  ')); }
