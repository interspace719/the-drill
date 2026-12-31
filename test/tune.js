const sim = require('./sim.js'); const { C, playRun } = sim;
const target = +process.argv[2] || .88, n = +process.argv[3] || 80, bot = { skill: 1, save: 100 };
const h = C.TUNE.h; h[0] = 1.5;
for (let k = 0; k < 6; k++) {
  let lo = k ? h[k - 1] * 2 : .8, hi = k ? h[k - 1] * 400 : 6; sim.stopAt = k + 1;
  for (let it = 0; it < 7; it++) {
    const mid = Math.sqrt(lo * hi); h[k] = mid; let reach = 0, pass = 0, L = 0;
    for (let i = 0; i < n; i++) { const q = playRun(5000 + i, bot); if (q.gate >= k) reach++; if (q.gate > k) { pass++; L += q.launches; } }
    const p = pass / Math.max(1, reach); if (p > target) lo = mid; else hi = mid;
    if (it === 6) console.log('문', k + 1, 'h', mid.toPrecision(3), '통과율', p.toFixed(2), '평균 발진', (L / pass).toFixed(1));
  }
  h[k] = Math.sqrt(lo * hi);
}
console.log(JSON.stringify(h.map(x => +x.toPrecision(3))));
