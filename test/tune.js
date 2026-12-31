/* 문마다 "보통" 봇이 통과하는 비율이 목표가 되도록 지층의 단단함을 맞춘다 */
const { playRun, C } = require('./sim.js');
const N = +process.argv[2] || 120, target = (process.argv[3] || '.90,.90,.90,.90,.90,.92').split(',').map(Number), bot = { skill: 1, save: 90, iters: 3 };
const h = C.TUNE.h.slice(); for (let k = 1; k < 6; k++) h[k] = Math.max(h[k], h[k - 1] * 1.5);
for (let k = 0; k < 6; k++) {
  let lo = Math.log(k ? h[k - 1] * 1.2 : .1), hi = Math.log(k ? h[k - 1] * 150 : 6), got = 0;
  for (let it = 0; it < 8; it++) {
    const m = (lo + hi) / 2; C.TUNE.h[k] = Math.exp(m); let a = 0, b = 0;
    for (let i = 0; i < N; i++) { const q = playRun(5000 + i, bot, k + 1); if (q.gate >= k) { a++; if (q.gate > k) b++; } }
    got = b / Math.max(1, a); if (got > target[k]) lo = m; else hi = m;
  }
  h[k] = C.TUNE.h[k] = +Math.exp((lo + hi) / 2).toPrecision(3); console.log('층', k + 1, 'h', h[k], '통과', got.toFixed(2));
}
console.log(JSON.stringify(h));
