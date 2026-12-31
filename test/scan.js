const { batch, C } = require('./sim.js');
const n = +process.argv[2] || 60;
for (const [g, h, b] of JSON.parse(process.argv[3])) {
  C.TUNE.grow = g; C.TUNE.gate = h; C.TUNE.base = b; console.log('--- grow', g, 'gate', h, 'base', b);
  batch('막 하는 사람', { random: true, skill: 0 }, n); batch('초보', { skill: 0, save: 60 }, n); batch('보통', { skill: 1, save: 100 }, n); batch('고수', { skill: 2, save: 160 }, n);
}
