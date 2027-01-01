/* 자동 플레이. 실제 규칙 코드(core)를 그대로 불러 봇이 수백 판을 돌린다. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const names = 'PARTS PKEYS FAM FKEYS RELICS RKEYS TUNE GW GH Rng newRun calc canPlace canGrow buyCell cellCostOf makeLayer soilCost objCost oreMoney BASE_V BOOST_V BOOST_GATE BOOST_HP BOOST_REFILL reachOf pathCost openShop reroll rollCost lootFor relicsFor priceOf sellPrice mergeAll dropPart gainPart takeRelic settle breakGate hasRelic mkPart pw ph fmt gateHpOf hardOf stratumOf UNLOCKS O_ROCK O_HARD O_ORE O_GEM O_CRATE O_BOMB O_MON MONS ROW DRILL_R WORLD_W'.split(' ');
const code = fs.readFileSync(path.join(__dirname, '../build/core.js'), 'utf8') + '\n;({' + names.join(',') + '})';
const C = vm.runInThisContext(code);
const { PARTS } = C;

function value(s, bias) {
  const g = C.calc(s, true), f = g.fx, k = s.gate, len = C.stratumOf(k).rows * 12, b = f.boost + (f.chgRock * 5 + f.chgMon * 2.5) * f.boost; let v = g.P;
  v *= (1 + f.leech * 5 + f.plate * 6) / Math.pow((f.soil + f.rock) / 2, .9) / Math.pow(f.gate, .4) * (1 + .05 * f.side + .02 * f.nova * b) * (1 + .33 * b);
  v *= 1 + f.income / 600 + (f.ore - 1) * .08 + (f.gold - 1) * .12;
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
  const g = C.calc(s, false), fx = g.fx, B1 = fx.boost, RR = C.DRILL_R, side = fx.side * 12, mag = fx.magnet * 12, row = 12 / C.BOOST_V; let P = g.P, peak = P, B = B1, money = 0, x = 108, broke = 0, k = s.gate, crates = 0, m = 0;
  const end = () => ({ k, broke, money: Math.round(money * fx.gold), P0: g.P, crates, income: fx.income, m });
  for (; ; k++) {
    const L = C.makeLayer(k, r.i(1e9), fx.ore, false), from = k ? C.stratumOf(k - 1).to : 0, to = C.stratumOf(k).to; let i = 0, tx = x;
    for (let y = 0; y < L.len; y += 12) {
      m = from + (to - from) * y / L.len; const dense = skill > 0 && L.objs.filter(o => o.y > y && o.y < y + 90 && o.t <= 2 | o.t === 7 && Math.abs(o.x - x) < 40).length >= 3;
      const on = B > row && (P <= 0 || (skill === 0 ? y > 60 || broke : (dense && B > B1 * .85 && (fx.chgRock || fx.chgMon)))); if (P <= 0 && !on) return end(); if (on) B -= row;
      if (skill > 0 && y % 36 === 0) { let best = 1e99; for (let nx = 18; nx <= 198; nx += 12) { let c = Math.abs(nx - x) * L.h * .05; for (let j = i; j < L.objs.length && L.objs[j].y < y + 230; j++) { const o = L.objs[j]; if (Math.abs(nx - x) > Math.max(16, (o.y - y) * 1.6) + 30) continue; const d = Math.abs(o.x - nx); if (d < o.r * .82 + 13) { c += (on ? .1 : 1) * C.objCost(o, L.h, fx); if (o.t === C.O_ORE || o.t === C.O_GEM) c -= L.h * 4; if (o.t === C.O_CRATE) c -= L.h * 90; if (o.t === C.O_MON) c -= peak * fx.leech * .5 + fx.chgMon * pk(L.h) ; if (o.t <= 2) c -= fx.chgRock * pk(L.h); } } if (c < best) { best = c; tx = nx; } } }
      const mv = on ? 11 : 20, dx = Math.max(-mv, Math.min(mv, tx - x)); x += dx; if (!on) { P -= C.soilCost(L.h, 12 + .35 * Math.abs(dx), fx); if (P < 0) P = 0; }
      while (i < L.objs.length && L.objs[i].y < y + 12) {
        const o = L.objs[i++], d = Math.abs(o.x - x) - o.r * .82, ore = o.t === C.O_ORE || o.t === C.O_GEM; if (d > 13 + Math.max(side, ore ? mag : 0, on ? fx.nova * 12 : 0)) continue;
        if (ore) { money += C.oreMoney(s, o.t === C.O_GEM); P += peak * fx.plate; } if (o.t === C.O_CRATE) crates++; if (o.t === C.O_MON) { money += C.MONS[o.m].money; P += peak * fx.leech; B = Math.min(B1, B + B1 * fx.chgMon); } if (o.t <= 2) B = Math.min(B1, B + B1 * fx.chgRock);
        if (d < 13 && !on) P = Math.max(0, P - C.objCost(o, L.h, fx));
      }
      peak = Math.max(peak, P);
    }
    m = to; if (cap !== undefined && s.gate >= cap) return end();
    const need = s.gateHp * fx.gate, rate = C.BOOST_GATE * g.P + C.BOOST_HP * C.gateHpOf(k), free = B * rate; if (P + free < need) { s.gateHp = (need - P - free) / fx.gate; return end(); }
    P -= Math.max(0, need - free); B = Math.min(B1, Math.max(0, B - need / rate) + B1 * C.BOOST_REFILL); broke++; C.breakGate(s); if (s.gate >= stopAt) return end();
  }
}
const pk = h => h * 60;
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
    const g0 = s.gate, cz = C.calc(s, true), need = C.reachOf(s, cz.P, cz.fx), f = fly(s, bot.skill, r, stopAt, bot.pace ? bot.pace[s.launches] : undefined); if (bot.pace) s.tries = 3; s.money += f.money; s.bestP = Math.max(s.bestP, f.P0);
    log.push({ need, m: f.m, ratio: need.u + need.broke, g: g0, P: f.P0, k: f.k, broke: f.broke, money: f.money, hold: s.money, n: s.ship.length, cells: s.nCells });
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
  for (const f of ['F', 'E', 'G', 'C', 'M', 'B']) batch('고집 ' + C.FAM[f].name, { skill: 1, save: 90, bias: f }, n);
  console.log(Object.entries(a.use).sort((x, y) => y[1] - x[1]).map(e => PARTS[e[0]].name + ' ' + e[1]).join(', '));
}
