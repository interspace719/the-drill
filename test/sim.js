/* 자동 플레이. 실제 규칙 코드(core)를 그대로 불러 봇이 수백 판을 돌린다. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const names = 'PARTS PKEYS FAM FKEYS RELICS RKEYS TUNE COLS GW GH Rng newRun calc canPlace canGrow buyCell cellCostOf makeLayer drillCost oreMoney overdrive openShop reroll rollCost lootFor relicsFor priceOf sellPrice mergeAll dropPart gainPart takeRelic settle breakGate hasRelic mkPart pw ph fmt gateHpOf needOf hardOf stratumOf UNLOCKS T_AIR T_ORE T_GEM T_CRATE MON_COST'.split(' ');
const code = fs.readFileSync(path.join(__dirname, '../build/core.js'), 'utf8') + '\n;({' + names.join(',') + '})';
const C = vm.runInThisContext(code);
const { PARTS } = C;

function value(s, bias) {
  const g = C.calc(s, true), f = g.fx; let v = g.P;
  v *= (1 + f.leech * 8 + f.plate * 7) / Math.pow((f.soil + f.rock) / 2, .9) / Math.pow(f.gate, .3) * (1 + .05 * f.side) * (1 + .42 * f.over) / 1.42;
  v *= 1 + f.income / 600 + (f.ore - 1) * .05 + (f.gold - 1) * .1;
  if (bias) v *= Math.pow(1.3, g.fam[bias]);
  return v;
}
function spots(s, id, uid) { const out = [], d = PARTS[id], R = d.w === d.h ? 1 : 2; for (let rot = 0; rot < R; rot++) for (let y = 0; y < C.GH; y++) for (let x = 0; x < C.GW; x++) if (C.canPlace(s, id, rot, x, y, uid)) out.push([x, y, rot]); return out; }
/* 창고 부품을 배에서 가장 값이 오르는 자리에 넣는다 */
function insert(s, p, bias) { let b = null, bv = -1; const i = s.store.indexOf(p); s.store.splice(i, 1); s.ship.push(p); for (const [x, y, r] of spots(s, p.id, p.uid)) { p.x = x; p.y = y; p.rot = r; const v = value(s, bias); if (v > bv) { bv = v; b = [x, y, r]; } } if (!b) { s.ship.pop(); s.store.push(p); return -1; } [p.x, p.y, p.rot] = b; return bv; }
function snapshot(s) { return { ship: s.ship.map(p => [p, p.x, p.y, p.rot]), store: s.store.slice() }; }
function restore(s, q) { s.ship = q.ship.map(([p, x, y, r]) => { p.x = x; p.y = y; p.rot = r; return p; }); s.store = q.store.slice(); }
function arrange(s, bias, r, iters) {
  const fill = () => { let go = true; while (go) { go = false; const cur = value(s, bias); for (const p of s.store.slice().sort((a, b) => PARTS[b.id].w * PARTS[b.id].h - PARTS[a.id].w * PARTS[a.id].h)) { const q = snapshot(s), v = insert(s, p, bias); if (v > cur * 1.0001) { go = true; break; } restore(s, q); } } };
  fill(); let best = value(s, bias), bq = snapshot(s);
  for (let it = 0; it < iters; it++) {
    const n = Math.min(s.ship.length, 1 + r.i(3)); for (let i = 0; i < n; i++) { const p = s.ship.splice(r.i(s.ship.length), 1)[0]; s.store.push(p); }
    fill(); const v = value(s, bias); if (v > best) { best = v; bq = snapshot(s); } else restore(s, bq);
  }
  restore(s, bq); return best;
}
function trimStore(s, bias, extra) { while (s.store.length > s.storeMax - (extra || 0)) { let j = 0, bv = 1e99; s.store.forEach((p, i) => { const v = p.star * 10 + PARTS[p.id].r; if (v < bv) { bv = v; j = i; } }); s.money += C.sellPrice(s, s.store[j]); s.store.splice(j, 1); } }

function fly(s, skill, r, stopAt, cap) {
  const g = C.calc(s, false), fx = g.fx; let P = g.P, peak = P, ch = fx.charges, money = 0, x = 7, broke = 0, start = s.gate, k = 0, rows = 0, crates = 0;
  const over = () => { if (ch > 0) { ch--; const q = [[.3, .55], [.72, .85], [.9, 1]][skill]; if (skill === 0 && r.f() < .25) return false; P += Math.round(peak * .6 * (q[0] + (q[1] - q[0]) * r.f()) * fx.over); return true; } return false; };
  const spend = c => { P -= c; if (P <= 0) { P = 0; return over(); } return true; };
  const end = () => ({ k, broke, money: Math.round(money * fx.gold), P0: g.P, rows, crates, income: fx.income });
  for (; ; k++) {
    const L = C.makeLayer(k, r.i(1e9), fx.ore, k < start), mon = {}; L.mons.forEach(m => (mon[m.y] = mon[m.y] || []).push(m));
    for (let y = 0; y < L.rows.length; y++) {
      rows++;
      if (skill > 0) { let bx = x, bc = 1e99; for (const nx of [x - 1, x, x + 1]) { if (nx < 0 || nx > C.COLS - 4) continue; let c = nx === x ? 0 : L.h * 1.5; for (let q = 0; q < 6 && y + q < L.rows.length; q++) for (let d = 0; d < 4; d++) { const t = L.rows[y + q][nx + d]; c += C.drillCost(t, L.h, fx); if (t === C.T_ORE || t === C.T_GEM) c -= L.h * 2.5; if (t === C.T_CRATE) c -= L.h * 20; } if (c < bc) { bc = c; bx = nx; } } x = bx; }
      for (let d = -Math.max(fx.side, fx.magnet); d < 4 + Math.max(fx.side, fx.magnet); d++) {
        const cx = x + d; if (cx < 0 || cx >= C.COLS) continue; const t = L.rows[y][cx], front = d >= 0 && d < 4, side = d >= -fx.side && d < 4 + fx.side, mag = d >= -fx.magnet && d < 4 + fx.magnet;
        if (t === 0) continue; const ore = t === C.T_ORE || t === C.T_GEM;
        if (ore && (side || mag)) { money += C.oreMoney(s, t === C.T_GEM); P += peak * fx.plate; } if (t === C.T_CRATE && side) crates++;
        if (front && !spend(C.drillCost(t, L.h, fx))) return end();
      }
      for (const m of mon[y] || []) { if (m.x + 1 >= x - fx.side && m.x <= x + 3 + fx.side) { const free = m.x + 1 < x || m.x > x + 3; money += m.big ? 6 : 2; P += peak * fx.leech * (m.big ? 2 : 1); if (!free && !spend(C.MON_COST * L.h * (m.big ? 3 : 1) * fx.rock)) return end(); } }
      peak = Math.max(peak, P);
    }
    if (k === s.gate) {
      if (cap !== undefined && s.gate >= cap) return end();
      let need = s.gateHp * fx.gate; while (P < need) { need -= P; s.gateHp = need / fx.gate; P = 0; if (!over()) return end(); }
      P -= need; broke++; C.breakGate(s); if (s.gate >= stopAt) return end();
    }
  }
}
function playRun(seed, bot, stopAt) {
  stopAt = stopAt || 6; const s = C.newRun(seed, bot.locked || []), r = new C.Rng(seed * 31 + 7), log = [], it = bot.iters || 5;
  while (!s.over && s.gate < stopAt) {
    C.openShop(s); let guard = 0;
    while (guard++ < 16) {
      if (bot.random) { const i = r.i(4), o = s.shop[i]; if (!o.sold && s.money >= C.priceOf(o.id) && C.gainPart(s, o.id)) { s.money -= C.priceOf(o.id); o.sold = true; C.mergeAll(s); for (const p of s.store.slice()) { const q = spots(s, p.id, p.uid); if (q.length) { s.store.splice(s.store.indexOf(p), 1); s.ship.push(p); [p.x, p.y, p.rot] = q[r.i(q.length)]; } } } if (r.f() < .15 && s.money > 80) for (let y = 0; y < C.GH; y++) for (let xx = 0; xx < C.GW; xx++) if (r.f() < .1) C.buyCell(s, xx, y); continue; }
      const cur = arrange(s, bot.bias, r, 1); let bi = -1, bv = cur * 1.03;
      for (let i = 0; i < 4; i++) { const o = s.shop[i]; if (o.sold || s.money < C.priceOf(o.id)) continue; const q = snapshot(s), m0 = s.money, stars = s.ship.concat(s.store).map(p => [p, p.star, p.t, p.paid]); const own = s.ship.concat(s.store).filter(p => p.id === o.id && p.star < 3).length; s.store.push(C.mkPart(s, o.id, 1)); C.mergeAll(s); const v = arrange(s, bot.bias, r, 1) * (1 + own * .10); stars.forEach(([p, a, b, c]) => { p.star = a; p.t = b; p.paid = c; }); restore(s, q); s.money = m0; if (v > bv) { bv = v; bi = i; } }
      if (bi >= 0) { trimStore(s, bot.bias, 1); const o = s.shop[bi]; if (C.gainPart(s, o.id)) { s.money -= C.priceOf(o.id); o.sold = true; C.mergeAll(s); continue; } }
      if ((s.freeCells > 0 || s.money > (bot.save || 100) * .7 + C.cellCostOf(s)) && s.nCells < 35 && s.store.length > 0) { let bc = null, bestv = cur; for (let y = 0; y < C.GH; y++) for (let xx = 0; xx < C.GW; xx++) if (C.canGrow(s, xx, y)) { s.cells[y][xx] = true; const q = snapshot(s); const v = arrange(s, bot.bias, r, 0) + 1e-6 * (10 - y); restore(s, q); s.cells[y][xx] = false; if (v > bestv || !bc) { bestv = v; bc = [xx, y]; } } if (bc && C.buyCell(s, bc[0], bc[1])) continue; }
      if (s.money >= (bot.save || 100) + C.rollCost(s) && s.rerolls < 4) { C.reroll(s); continue; }
      break;
    }
    if (!bot.random) arrange(s, bot.bias, r, it);
    const g0 = s.gate, cz = C.calc(s, true), need = C.needOf(s, cz.fx), f = fly(s, bot.skill, r, stopAt, bot.pace ? bot.pace[s.launches] : undefined); if (bot.pace) s.tries = 3; s.money += f.money; s.bestP = Math.max(s.bestP, f.P0);
    log.push({ need, ratio: f.P0 / need, g: g0, P: f.P0, k: f.k, broke: f.broke, money: f.money, hold: s.money, rows: f.rows, n: s.ship.length, cells: s.nCells });
    for (let q = 0; q < f.broke; q++) { const ch = C.relicsFor(s); C.takeRelic(s, bot.random ? ch[r.i(ch.length)] : ch.sort((a, b) => W[b] - W[a])[0]); C.mergeAll(s); }
    C.settle(s, f.broke, f.income); if (s.over || s.gate >= stopAt) break;
    for (let q = 0; q < f.crates; q++) { trimStore(s, bot.bias, 1); if (C.gainPart(s, C.lootFor(s, f.k)[0])) C.mergeAll(s); }
    const L = C.lootFor(s, f.k); trimStore(s, bot.bias, 1); let b = L[0], bv = -1; if (!bot.random) for (const id of L) { const q = snapshot(s), stars = s.ship.concat(s.store).map(p => [p, p.star, p.t, p.paid]); const own = s.ship.concat(s.store).filter(p => p.id === id && p.star < 3).length; s.store.push(C.mkPart(s, id, 1)); C.mergeAll(s); const v = arrange(s, bot.bias, r, 0) * (1 + own * .1); stars.forEach(([p, a, d, c]) => { p.star = a; p.t = d; p.paid = c; }); restore(s, q); if (v > bv) { bv = v; b = id; } } if (C.gainPart(s, b)) C.mergeAll(s);
  }
  return { gate: s.gate, won: s.gate >= stopAt, launches: s.launches, bestP: s.bestP, log, s };
}
const W = { fuse: 9, seal: 8, start: 5, cells: 8, mixed: 9, bridge: 8, twin: 6, bank: 5, hull: 6, lamp: 4, regular: 4, bench: 1, scrap: 2 };
function batch(name, bot, n, quiet) {
  let w = 0, L = 0; const gates = Array(7).fill(0), P = [], use = {};
  for (let i = 0; i < n; i++) { const q = playRun(1000 + i, bot); gates[Math.min(6, q.gate)]++; P.push(q.bestP); if (q.won) { w++; L += q.launches; } for (const p of q.s.ship) use[p.id] = (use[p.id] || 0) + 1; }
  P.sort((a, b) => a - b); if (!quiet) console.log(name.padEnd(14), '성공', String(Math.round(w / n * 100)).padStart(3) + '%', '평균 발진', (L / Math.max(1, w)).toFixed(1), '죽은 문', gates.slice(0, 6).join('/'), '최고힘 중간', C.fmt(P[n >> 1]), '상위5%', C.fmt(P[Math.floor(n * .95)]), '최대', C.fmt(P[n - 1]));
  return { use, w };
}
module.exports = { playRun, batch, C };
if (require.main === module) {
  const n = +process.argv[2] || 60;
  batch('막 하는 사람', { random: true, skill: 0 }, n); batch('초보', { skill: 0, save: 60, iters: 1 }, n); const a = batch('보통', { skill: 1, save: 90 }, n); batch('고수', { skill: 2, save: 120, iters: 12 }, n);
  for (const f of ['F', 'E', 'G', 'C', 'M']) batch('고집 ' + C.FAM[f].name, { skill: 1, save: 90, bias: f }, n);
  console.log(Object.entries(a.use).sort((x, y) => y[1] - x[1]).map(e => PARTS[e[0]].name + ' ' + e[1]).join(', '));
}
