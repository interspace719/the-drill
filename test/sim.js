/* 자동 플레이: 여러 성향의 봇이 수백 판을 돌려 밸런스를 본다. */
const C = require('../src/core.js');
const { PARTS, PKEYS } = C;

/* 지형을 실제로 만들어 한 줄씩 뚫는다. skill: 옆길 선택과 과부하 타이밍 */
function fly(s, skill, r) {
  const ig = C.ignite(s, { rand: r }), fx = ig.fx;
  let P = ig.P, peak = P, charges = fx.charges, money = 0, x = 7, broke = 0, startGate = s.gate, k = 0, kills = 0, ores = 0, crates = 0, timeRows = 0;
  const useOver = () => { if (charges > 0) { charges--; const f = [[.35, .72, 1][skill], .72][r() < .6 ? 0 : 1]; const q = skill === 0 && r() < .3 ? 0 : f; P += Math.round(peak * .6 * q * fx.over); return P > 0; } return false; };
  const spend = c => { P -= c; if (P <= 0) { P = 0; return useOver(); } return true; };
  for (; ; k++) {
    const st = C.makeStratum(k, Math.floor(r() * 1e9), fx, k < startGate), h = st.h;
    const mon = {}; st.mons.forEach(m => { (mon[m.y] = mon[m.y] || []).push(m); });
    for (let y = 0; y < st.rows.length; y++) {
      timeRows++;
      if (skill > 0) { // 앞 6줄을 보고 싼 쪽으로 한 칸 이동
        let bestx = x, bc = 1e18;
        for (const nx of [x - 1, x, x + 1]) { if (nx < 0 || nx > C.COLS - 4) continue; let c = nx === x ? 0 : h * 1.5; for (let q = 0; q < 6 && y + q < st.rows.length; q++) for (let d = 0; d < 4; d++) { const t = st.rows[y + q][nx + d]; c += C.cellCost(t, h, fx); if (t === C.T_ORE || t === C.T_GEM) c -= h * (skill > 1 ? 3 : 2); if (t === C.T_CRATE) c -= h * 14; } if (c < bc) { bc = c; bestx = nx; } }
        x = bestx;
      }
      for (let d = -fx.side; d < 4 + fx.side; d++) {
        const cx = x + d; if (cx < 0 || cx >= C.COLS) continue; const t = st.rows[y][cx], free = d < 0 || d >= 4;
        if (t === 0) continue;
        if (t === C.T_ORE || t === C.T_GEM) { money += oreMoney(s, k, t); ores++; P += peak * fx.plate; }
        if (t === C.T_CRATE) crates++;
        if (!free && !spend(C.cellCost(t, h, fx))) return end();
      }
      if (fx.magnet) for (let d = -fx.magnet; d < 4 + fx.magnet; d++) { const cx = x + d; if (cx >= 0 && cx < C.COLS && (d < -fx.side || d >= 4 + fx.side)) { const t = st.rows[y][cx]; if (t === C.T_ORE || t === C.T_GEM) { money += oreMoney(s, k, t); ores++; P += peak * fx.plate; } } }
      for (const m of mon[y] || []) { const inL = m.x + 1 >= x - fx.side && m.x <= x + 3 + fx.side; if (inL) { const free = m.x + 1 < x || m.x > x + 3; kills++; money += (m.big ? 8 : 2); P += peak * fx.leech * (m.big ? 2 : 1); if (!free && !spend(C.MON_COST * h * (m.big ? 3 : 1) * fx.rock)) return end(); } }
      peak = Math.max(peak, P);
    }
    if (k === s.gate) { // 문
      let need = s.gateHp * fx.gate;
      while (P < need) { need -= P; s.gateHp = need / fx.gate; P = 0; if (!useOver()) return end(); }
      P -= need; broke++; s.kills += 0; pending.push(C.breakGate(s));
      if (s.gate >= (module.exports.stopAt || 6) && !endless) { won = true; return end(); }
      if (s.gate > 40) { won = true; return end(); }
    }
  }
  function end() { return { k, broke, money: Math.round(money), kills, ores, crates, P0: ig.P, rows: timeRows }; }
}
let pending = [], won = false, endless = false;
const oreMoney = (s, k, t) => (C.oreValue(k, t === C.T_GEM) + (C.has(s, 'lamp') ? 1 : 0));

/* 조립: 지금 가진 부품으로 예상 출력이 가장 큰 배치를 찾는다 */
function power(s, bias) { const g = C.ignite(s, { mean: true }), f = g.fx; let v = g.P; v *= 1 + f.leech * 7 + f.plate * 6 + (1 - f.soil) * .8 + (1 - f.gate) * .35 + f.side * .08 + .6 * f.over * .7; if (bias) { v *= Math.pow(1.35, g.fam[bias]); } return v; }
function arrange(s, tries, bias, r) {
  let best = power(s, bias);
  const spots = []; s.line.forEach((_, i) => spots.push(['line', i])); s.bench.forEach((_, i) => spots.push(['bench', i]));
  for (let pass = 0; pass < tries; pass++) {
    let imp = false;
    for (let a = 0; a < spots.length; a++) for (let b = a + 1; b < spots.length; b++) {
      if (spots[a][0] === 'bench' && spots[b][0] === 'bench') continue;
      C.swap(s, spots[a][0], spots[a][1], spots[b][0], spots[b][1]); const p = power(s, bias);
      if (p > best * 1.0001) { best = p; imp = true; } else C.swap(s, spots[a][0], spots[a][1], spots[b][0], spots[b][1]);
    }
    if (!imp) break;
  }
  return best;
}
const clone = s => { const c = Object.assign({}, s); c.line = s.line.map(p => p && Object.assign({}, p)); c.bench = s.bench.map(p => p && Object.assign({}, p)); c.relics = s.relics.slice(); c.shop = s.shop.slice(); return c; };
function tryBuyValue(s, id, bias, r) { const c = clone(s); if (!C.place(c, id)) return -1; const own = s.line.concat(s.bench).filter(p => p && p.id === id && p.star < 3).length; const v = arrange(c, 2, bias, r); return v * (1 + own * .12); }

function playRun(seed, bot) {
  const s = C.newRun(seed), r = C.rng(seed * 7 + 13); won = false; endless = bot.endless;
  const log = [];
  while (!s.over && !won) {
    C.openShop(s);
    let guard = 0;
    while (guard++ < 14) {
      const cur = arrange(s, 3, bot.bias, r); let bi = -1, bv = cur * (bot.random ? 0 : 1.04);
      for (let i = 0; i < 4; i++) { const id = s.shop[i]; if (!id || s.money < C.price(id)) continue; const v = bot.random ? r() : tryBuyValue(s, id, bot.bias, r); if (v > bv) { bv = v; bi = i; } }
      if (bi >= 0) {
        let ok = C.buy(s, bi);
        if (!ok) { // 자리 없음: 창고에서 가장 쓸모없는 것 팔기
          const j = s.bench.findIndex(Boolean); if (j < 0) break; C.sell(s, 'bench', j); ok = C.buy(s, bi); if (!ok) break;
        }
        continue;
      }
      if (s.money >= (bot.save || 120) + C.rollCost(s) && s.rerolls < 3) { C.reroll(s); continue; }
      break;
    }
    arrange(s, 4, bot.bias, r);
    if (bot.random) { for (let i = 0; i < 4; i++) { const a = Math.floor(r() * s.line.length), b = Math.floor(r() * s.line.length); C.swap(s, 'line', a, 'line', b); } }
    pending = [];
    const need = s.gateHp, g0 = s.gate;
    const f = fly(s, bot.skill, r);
    s.money += f.money;
    log.push({ g: g0, P: f.P0, k: f.k, broke: f.broke, money: f.money, rows: f.rows, hold: s.money });
    s.bestP = Math.max(s.bestP, f.P0);
    for (let q = 0; q < f.broke; q++) { const ch = C.relicChoices(s); if (ch.length) { let b = ch[0], bv = -1; for (const c of ch) { const t = clone(s); C.takeRelic(t, c); const v = arrange(t, 2, bot.bias, r) * ({ twin: 1.5, bench: 1.02, regular: 1.03, bank: 1.12, lamp: 1.08, hull: 1.15, fuse: 1.25, scrap: 1.02 }[c] || 1); if (v > bv) { bv = v; b = c; } } C.takeRelic(s, bot.random ? ch[Math.floor(r() * ch.length)] : b); } }
    C.settle(s, f.broke);
    // 전리품
    const ch = C.lootChoices(s, f.k); let b = null, bv = arrange(s, 2, bot.bias, r);
    for (const id of ch) { const v = bot.random ? r() * 1e99 : tryBuyValue(s, id, bot.bias, r); if (v > bv) { bv = v; b = id; } }
    if (b) { if (!C.place(s, b)) { const j = s.bench.findIndex(Boolean); if (j >= 0) { C.sell(s, 'bench', j); C.place(s, b); } } } else s.money += 30;
  }
  return { gate: s.gate, launches: s.launches, won, bestP: s.bestP, log, s };
}

function batch(name, bot, n) {
  let w = 0, gates = Array(8).fill(0), L = 0, P = [], fam = { F: 0, E: 0, G: 0, C: 0, M: 0 }, use = {}, relWin = {}, winUse = {};
  for (let i = 0; i < n; i++) {
    const q = playRun(1000 + i, bot); if (q.won) { w++; L += q.launches; } gates[Math.min(7, q.gate)]++; P.push(q.bestP);
    for (const p of q.s.line) if (p) { fam[PARTS[p.id].f]++; use[p.id] = (use[p.id] || 0) + 1; if (q.won) winUse[p.id] = (winUse[p.id] || 0) + 1; }
  }
  P.sort((a, b) => a - b);
  console.log(name.padEnd(18), 'clear', (w / n * 100).toFixed(0).padStart(3) + '%', 'avgLaunch', (L / Math.max(1, w)).toFixed(1), 'diedAt', gates.slice(0, 6).join('/'), 'P50', C.fmt(P[n >> 1]), 'P95', C.fmt(P[Math.floor(n * .95)]), 'max', C.fmt(P[n - 1]));
  return { use, winUse, w };
}
module.exports = { playRun, batch, C };
if (require.main === module) {
  const n = +process.argv[2] || 200;
  batch('막 하는 사람', { random: true, skill: 0 }, n);
  batch('초보', { skill: 0, save: 60 }, n);
  const a = batch('보통', { skill: 1, save: 100 }, n);
  batch('고수', { skill: 2, save: 160 }, n);
  for (const f of ['F', 'E', 'G', 'C', 'M']) batch('고집: ' + C.FAM[f].name, { skill: 1, save: 100, bias: f }, n);
  console.log('보통이 마지막에 실은 부품', Object.entries(a.use).sort((x, y) => y[1] - x[1]).map(e => PARTS[e[0]].name + ' ' + e[1]).join(', '));
  const q = playRun(1007, { skill: 1, save: 100 }); console.log(q.log.map(l => `문${l.g + 1} 출력${C.fmt(l.P)}${l.broke ? ' 돌파' + l.broke : ''} 돈${l.hold}`).join(' | '));
}
