/* The DRILL - 발진: 뚫고 올라가기, 문 갈기, 과부하, 추락 */
interface GateAnim { t: number; }
const V = {
  P: 0, peak: 1, disp: 0, ch: 0, x: 108, tx: 108, y: -12, v: 0, rot: 0, k: 0, mode: 0, t: 0, mt: 0, spin: 0, jet: 1, boost: 0, slow: 1,
  money: 0, crates: 0, broke: 0, topY: 0, startGate: 0, oreN: 0, oreT: 0, dirt: 0, y0: 0, fallT: 1, over: '', overT: 0, beat: 0, name: '', nameT: 0, grind: 0, load: 0, hintT: 0, lastP: 0, hurt: 0, end: false, shownNeed: 0
};
let LY: Layer[] = [], BASE: number[] = [], LOW: number[] = [], PATH: number[] = [], GA: GateAnim[] = [], C0: Calc, RUN: Run, LOOK: Look;
let mLo = 0, mHi = 0;
interface Spot { x: number; y: number; r: number; t: number; m: number; c: number[]; }
let SPOTS: Spot[] = [];
const AMB: number[][] = [[0.80, 0.74, 0.76], [0.66, 0.76, 0.70], [0.68, 0.72, 0.84], [0.90, 0.83, 0.76], [0.46, 0.36, 0.40], [0.74, 0.76, 0.82]];

function addLayer(): void { const j = LY.length, L = makeLayer(j, Math.floor(Math.random() * 1e9), C0.fx.ore, j < V.startGate); BASE.push(j === 0 ? 0 : BASE[j - 1] + LY[j - 1].len + GATE_H); LY.push(L); LOW.push(0); GA.push({ t: j < V.startGate ? 9 : -1 }); }
function layerAt(y: number): number { let j = 0; while (j < LY.length - 1 && y >= BASE[j + 1]) j++; return j; }
function depthOf(y: number): number { if (y <= 0) return 0; const j = layerAt(y), a = j === 0 ? 0 : stratumOf(j - 1).to, b = stratumOf(j).to; return Math.floor(lerp(a, b, clamp((y - BASE[j]) / (LY[j].len + GATE_H), 0, 1))); }
function tipSY(): number { return Math.floor(PF.H * 0.62); }
function camOf(): number { return Math.floor(V.y - (PF.H - tipSY())); }
function toSY(y: number): number { return PF.H - (y - camOf()); }

function pathAt(y: number): number { const i = clamp(Math.floor(y / 6), 0, PATH.length - 1); return PATH.length === 0 ? 108 : PATH[i]; }
/* 새로 보이는 띠에 굴과 빈 곳을 다시 새긴다 */
function reveal(a: number, b: number): void {
  PF.band(a, b);
  if (a < 24) { PF.stamp(108, -34, 92, 62); PF.stamp(108, -8, 24, 34); }
  for (let j = 0; j < LY.length; j++) {
    if (BASE[j] > b + 80 || BASE[j] + LY[j].len + GATE_H < a - 80) continue;
    for (const c of LY[j].caves) { const y = BASE[j] + c.y; if (y > a - 80 && y < b + 80) PF.stamp(c.x, y, c.rx, c.ry); }
    const g = BASE[j] + LY[j].len + GATE_H / 2; if (GA[j].t >= 0 && g > a - 90 && g < b + 90) PF.stamp(108, g, 76, 46);
  }
  const i0 = Math.max(0, Math.floor((a - 60) / 6)), i1 = Math.min(PATH.length - 1, Math.floor((b + 60) / 6), Math.floor((V.topY - 21) / 6));
  for (let i = i0; i <= i1; i++) PF.stamp(PATH[i], i * 6, 16 + wave(i) * 2.4, 16 + wave(i) * 2.4);
}
function syncMask(): void {
  const c = camOf(), lo = c - 40, hi = c + PF.H + 110;
  if (lo > mHi || hi < mLo) { mLo = lo; mHi = lo; }
  if (hi > mHi) { reveal(mHi, hi); mHi = hi; }
  if (lo < mLo) { reveal(lo, mLo); mLo = lo; }
  if (mHi - mLo > 960) { if (V.mode === 4) mHi = mLo + 960; else mLo = mHi - 960; }
}
function carve(): void {
  const c = Math.cos(V.rot), s = Math.sin(V.rot);
  for (let i = 0; i < 6; i++) { const d = (3 + i * 7.5) * FK, r = i === 5 ? 16 : 3 + 13 * Math.pow(i / 5, 0.7); PF.stamp(V.x - s * d * 1, V.y - c * (d + r * 0.5), r, r); }
  PF.stamp(V.x - s * 38, V.y - c * 38, 16, 16); PF.stamp(V.x - s * 51, V.y - c * 51, 15, 15);
}

function startFly(s: Run, c: Calc): void {
  RUN = s; C0 = c; LOOK = lookOf(s); LY = []; BASE = []; LOW = []; PATH = []; GA = []; SPOTS = [];
  V.P = c.P; V.peak = c.P; V.disp = c.P; V.ch = c.fx.charges; V.x = 108; V.tx = 108; V.y = -12; V.v = 240; V.rot = 0; V.k = 0; V.mode = 0; V.t = 0; V.mt = 0; V.jet = 1.3; V.boost = 0.5; V.slow = 1;
  V.money = 0; V.crates = 0; V.broke = 0; V.topY = 0; V.startGate = s.gate; V.oreN = 0; V.dirt = 0; V.overT = 0; V.name = stratumOf(0).name; V.nameT = 0; V.end = false; V.hurt = 0;
  addLayer(); addLayer(); mLo = -999; mHi = -999; for (const g of GR) g.on = false; hit(7, 3, 0); dust(108, -64, 22, 140, WHITE); sfx('launch', 0.9, 1);
}
function hOf(): number { return LY[V.k].h; }
function inCave(): boolean { const L = LY[V.k], y = V.y - BASE[V.k]; if (y < 0) return true; for (const c of L.caves) { const a = (V.x - c.x) / c.rx, b = (y - 8 - c.y) / c.ry; if (a * a + b * b < 1) return true; } return y > L.len; }

function spendP(c: number): boolean { V.P -= c; if (V.P <= 0) { V.P = 0; return false; } return true; }
function earn(o: Obj, n: number, wx: number, wy: number): void { const m = Math.max(1, Math.round(n * C0.fx.gold)); V.money += m; coin(wx, toSY(wy), Math.min(6, 1 + Math.floor(m / 4)), m, PF.W - 12, 13); }

function breakObj(o: Obj, by: number, free: boolean): void {
  const y = BASE[by] + o.y; o.alive = false; const k = by % 6;
  if (o.t === O_ROCK || o.t === O_HARD) {
    const big = o.r / 24, hard = o.t === O_HARD; debris(k, o.x, y, Math.round(8 + big * 16), 110 + big * 130, hard); dust(o.x, y, 3 + Math.round(big * 5), 60, WHITE); if (hard) sparks(o.x, y, 14, 330, 0x94d2f4);
    ring(o.x, y, o.r * 1.5, hard ? 0xcfe8f4 : 0xf6ead0, 0.2); hit(1 + big * (hard ? 6 : 3), hard ? 2.4 : 0.4, 0.018 + big * (hard ? 0.05 : 0.028)); sfx(hard ? 'hard' : 'rock' + rndi(3), 0.4 + big * 0.5, rnd(0.9, 1.12) - big * 0.12);
  } else if (o.t === O_ORE || o.t === O_GEM) {
    const g = o.t === O_GEM; V.oreN = V.oreT > 0 ? V.oreN + 1 : 0; V.oreT = 0.9; sparks(o.x, y, g ? 10 : 6, 200, g ? 0x7cc4f0 : 0xffd860); earn(o, oreMoney(RUN, g), o.x, y); sfx(g ? 'gem' : 'ore', 0.5, Math.pow(2, Math.min(14, V.oreN) / 12)); if (C0.fx.plate > 0) { V.P += V.peak * C0.fx.plate; }
  } else if (o.t === O_CRATE) { V.crates++; debris(k, o.x, y, 14, 200, false); sparks(o.x, y, 16, 260, 0xffd860); ring(o.x, y, 30, GOLD, 0.35); pop('부품 상자!', clamp(o.x, 40, 176), toSY(y) - 46, 1, GOLD, 1.1, 1); hit(3, 1, 0.05); sfx('crate', 0.8, 1); }
  else if (o.t === O_BOMB) {
    ring(o.x, y, 74, 0xffc860, 0.36); ring(o.x, y, 46, 0xfff3b0, 0.22); sparks(o.x, y, 34, 520, 0xffa040); dust(o.x, y, 14, 210, WHITE); debris(k, o.x, y, 22, 320, false); hit(10, 5, 0.07); blink(0.28, 0xffd090); sfx('bomb', 1, rnd(0.92, 1.05)); SPOTS.push({ x: o.x, y, r: 130, t: 0, m: 0.5, c: [1.3, 0.8, 0.4] });
    LY[by].caves.push({ x: o.x, y: o.y, rx: 42, ry: 42 }); PF.stamp(o.x, y, 42, 42);
    for (const q of LY[by].objs) if (q.alive && q !== o) { const dx = q.x - o.x, dy = q.y - o.y; if (dx * dx + dy * dy < (46 + q.r) * (46 + q.r)) breakObj(q, by, true); }
  } else if (o.t === O_MON) {
    const m = MONS[o.m], big = m.r / 26; debris(k, o.x, y, 10, 210, false); for (let i = 0; i < 12 + big * 12; i++) { const a = rnd(0, 6.28), v = rnd(60, 270); grain(0, o.x + Math.cos(a) * m.r * 0.5, y + Math.sin(a) * m.r * 0.4, Math.cos(a) * v, Math.sin(a) * v + 60, rnd(0.35, 0.9), rnd(2, 5), MONC[o.m][rndi(3)], 620); }
    ring(o.x, y, m.r * 1.6, CREAM, 0.24); hit(3 + big * 6, 2.5, 0.05 + big * 0.045); sfx('crush' + rndi(2), 0.8, rnd(0.9, 1.1) * (o.m === 4 ? 0.75 : 1)); earn(o, m.money, o.x, y); RUN.kills++; if (C0.fx.leech > 0) { V.P += V.peak * C0.fx.leech; pop('회복', o.x, toSY(y), 0, VIOLET, 0.7, 1); }
  }
}
const MONC: number[][] = [[0xf1e2bd, 0xdcc496, 0xb79a6d], [0x66504e, 0x48343a, 0xdc8b80], [0xf3b8a2, 0xdc8b80, 0xffe3cf], [0x9c4a28, 0xc97b3d, 0xefb876], [0xb96a55, 0xdc9a76, 0x8d4440]];

function touchObjs(): void {
  const c = Math.cos(V.rot), s = Math.sin(V.rot), side = C0.fx.side * 12, mag = C0.fx.magnet * 12;
  for (let by = Math.max(0, V.k - 1); by < LY.length; by++) {
    const L = LY[by], b = BASE[by]; while (LOW[by] < L.objs.length && b + L.objs[LOW[by]].y < V.y - 130) LOW[by]++;
    for (let i = LOW[by]; i < L.objs.length; i++) {
      const o = L.objs[i], oy = b + o.y; if (oy > V.y + 60) break; if (!o.alive) continue;
      const ore = o.t === O_ORE || o.t === O_GEM, dx = Math.abs(o.x - (V.x - s * 14)), dy = Math.abs(oy - (V.y - 20));
      if (ore && mag > 0 && dx < DRILL_R + mag + 8 && dy < 60) { breakObj(o, by, true); continue; }
      let h0 = false;
      for (let q = 0; q < 3; q++) { const d = q === 0 ? 5 : q === 1 ? 16 : 34, r = q === 0 ? 5 : q === 1 ? 11 : 13, ex = V.x - s * d - o.x, ey = V.y - c * d - oy, R = r + o.r * 0.82; if (ex * ex + ey * ey < R * R) { h0 = true; break; } }
      if (!h0) { if (side > 0 && dx < DRILL_R + side + o.r * 0.6 && dy < 40) breakObj(o, by, true); continue; }
      const cost = objCost(o, L.h, C0.fx); if (cost > V.P) { V.P = 0; hit(6, 2, 0.06); debris(by, o.x, oy, 8, 140, o.t === O_HARD); sfx('clang', 0.7, 0.8); if (o.t === O_ROCK || o.t === O_HARD) o.ph = 2; return; }
      if (cost > V.peak * 0.05) { V.hurt = 1; pop('-' + fmt(cost), clamp(o.x, 30, 186), toSY(oy) - 10, 0, 0xffb09a, 0.8, 1); }
      V.P -= cost; breakObj(o, by, false);
    }
  }
}
function moveMons(dt: number): void {
  for (let by = Math.max(0, V.k - 1); by < Math.min(LY.length, V.k + 2); by++) {
    const L = LY[by], b = BASE[by];
    for (const o of L.objs) {
      if (o.t !== O_MON || !o.alive) continue; const d = b + o.y - V.y; if (d > 330 || d < -200) continue;
      if (o.m === 4) { if (d < 200 && o.ph < 1.5) { const nx = o.x + o.dir * -1 * 0 + (o.dir < 0 ? -1 : 1) * 150 * dt; if (o.dir < 0 ? nx > 96 : nx < 120) o.x = nx; PF.stamp(o.x, b + o.y, 34, 24); } }
      else { const sp = o.m === 1 ? 24 : o.m === 3 ? 34 : o.m === 2 ? 16 : 5; if (o.m === 1 && d < 220 && d > 0) o.dir = V.x > o.x ? 1 : -1; o.x += o.dir * sp * dt; if (o.x < 18) o.dir = 1; if (o.x > 198) o.dir = -1; PF.stamp(o.x + o.dir * 6, b + o.y, MONS[o.m].r * 1.05, MONS[o.m].r * 0.72); }
    }
  }
}
function pressOver(): void {
  if (V.mode > 2 || V.ch <= 0 || V.t < 0.4) return;
  const o = overdrive(V.P, V.peak, C0.fx.over); V.ch--; V.P += o.gain; V.over = o.label; V.overT = 1; V.boost = o.q > 0.9 ? 1.3 : o.q > 0.5 ? 0.9 : 0.4; V.disp = V.P; if (V.mode === 2) V.mode = V.grind > 0 ? 1 : 0;
  const g = o.q > 0.9; hit(g ? 13 : 5, g ? 6 : 2, g ? 0.12 : 0.04); if (g) blink(0.4, 0xfff0b0); ring(V.x, V.y - 36, g ? 110 : 50, g ? 0xfff3b0 : 0xffa040, 0.4); sparks(V.x, V.y - 54, g ? 50 : 20, 460, 0xffc860); sfx(g ? 'overS' : o.q > 0.3 ? 'overA' : 'overB', 1, 1);
  pop(o.label, 108, PF.H * 0.33, 2, g ? GOLD : o.q > 0.3 ? CREAM : DIM, 1.2, g ? 1.5 : 1); pop('+' + fmt(o.gain), 108, PF.H * 0.33 + 24, 2, ORANGE, 1.2, 1); SPOTS.push({ x: V.x, y: V.y - 48, r: 170, t: 0, m: 0.6, c: [1.2, 0.9, 0.5] });
}
function smashGate(): void {
  const j = V.k, gy = BASE[j] + LY[j].len, bonus = breakGate(RUN); V.broke++; V.grind = 0; GA[j].t = 0; PF.stamp(108, gy + 30, 76, 46); V.money += bonus; coin(V.x, toSY(gy), 16, bonus, PF.W - 12, 13);
  hit(16, 8, 0.16); blink(0.55, 0xfff6e0); for (let i = 0; i < 5; i++) debris(j, 40 + i * 34, gy + 20, 14, 380, i % 2 === 0); sparks(V.x, gy, 60, 620, 0xffd070); dust(V.x, gy, 20, 240, WHITE); ring(V.x, gy, 150, CREAM, 0.5); V.slow = 0.2; V.mt = 0; V.boost = 1;
  sfx('gate', 1, 1); pop('돌파!', 108, PF.H * 0.26, 3, GOLD, 1.5, 1); SPOTS.push({ x: 108, y: gy + 30, r: 240, t: 0, m: 0.8, c: [1.1, 1, 0.8] }); if (RUN.gate === 6 && !DEMO) { V.mode = 6; V.mt = 0; }
}

function flyStep(dt: number): void {
  const inx = C0.fx.flip ? 216 - V.tx : V.tx; const slope = V.v * dt;
  if (slope < 0.0001) return; const n = Math.max(1, Math.ceil(slope / 5)), dy = slope / n;
  for (let i = 0; i < n; i++) {
    const L = LY[V.k], top = BASE[V.k] + L.len; const m = dy * 1.15 + 0.12; let dx = clamp(inx - V.x, -m, m);
    let lo = 15, hi = 201; if (V.y > top - 130 && GA[V.k].t >= 0 && V.y < top + GATE_H + 60) { lo = 50; hi = 166; } dx = clamp(V.x + dx, lo, hi) - V.x; if (Math.abs(clamp(V.x, lo, hi) - V.x) > m) dx = V.x < lo ? m * 1.4 : -m * 1.4;
    if (!inCave()) { V.dirt += dy; if (!spendP(soilCost(L.h, Math.sqrt(dx * dx + dy * dy), C0.fx))) { powerGone(); return; } }
    V.x += dx; V.y += dy; V.rot = lerp(V.rot, clamp(dx / dy, -1, 1) * 0.55, Math.min(1, dy * 0.035)); if (V.y > V.topY) V.topY = V.y;
    while (PATH.length * 6 <= V.y) PATH.push(V.x);
    touchObjs(); if (V.P <= 0) { powerGone(); return; }
    if (V.y >= top && GA[V.k].t < 0) { V.y = top; V.mode = 1; V.grind = 1; V.mt = 0; hit(7, 3, 0.05); sfx('clang', 1, 0.7); debris(V.k, V.x, V.y, 12, 200, true); return; }
    if (V.y >= top + GATE_H) { V.k++; if (LY.length < V.k + 2) addLayer(); V.name = stratumOf(V.k).name; V.nameT = 0; }
  }
}
function powerGone(): void { V.P = 0; if (V.ch > 0) { V.mode = 2; V.mt = 0; } else fizzle(); }
function fizzle(): void { V.mode = 3; V.mt = 0; V.jet = 0; sfx('out', 0.8, 1); dust(V.x, V.y - 62, 8, 60, 0x9a8a90); pop('연료가 떨어졌다', 108, PF.H * 0.30, 1, CREAM, 0.9, 1); }

function updateFly(rdt: number): void {
  V.t += rdt; V.mt += rdt; V.nameT += rdt; V.overT = Math.max(0, V.overT - rdt); V.oreT -= rdt; V.hurt = Math.max(0, V.hurt - rdt * 4); const r = V.P / V.peak;
  let ts = 1; if (V.mode === 2) ts = 0.12; else if (V.ch > 0 && r < 0.17 && V.mode < 2) ts = r < 0.07 ? 0.34 : 0.55; V.slow = lerp(V.slow, ts, Math.min(1, rdt * (ts < V.slow ? 16 : 5))); const dt = rdt * V.slow; V.boost = Math.max(0, V.boost - rdt);
  for (const g of GA) if (g.t >= 0) g.t += dt; { let j = 0; for (let i = 0; i < SPOTS.length; i++) { SPOTS[i].t += rdt; if (SPOTS[i].t < SPOTS[i].m) { SPOTS[j] = SPOTS[i]; j++; } } if (j < SPOTS.length) SPOTS.splice(j, SPOTS.length - j); }
  if (V.mode < 4) moveMons(dt);
  if (V.mode === 0) {
    const q = V.P / (4 * hOf()), want = (62 + 42 * log2(1 + q / 8)) * (1 + V.boost * 0.7); V.v = lerp(V.v, DEMO ? 130 : Math.min(680, want), Math.min(1, dt * 4)); flyStep(dt); V.spin += rdt * (6 + V.v * 0.02); V.jet = lerp(V.jet, 0.55 + clamp(V.v / 420, 0, 0.8) + V.boost * 0.4, 0.1); V.load = clamp(V.v / 500, 0, 1);
    while (V.dirt > 7) { V.dirt -= 7; const a = rnd(-1, 1); if (Math.random() < 0.75) grain(0, V.x + a * 13, V.y - Math.abs(a) * 16 + 2, a * rnd(40, 150), rnd(20, 110) + V.v * 0.35, rnd(0.25, 0.6), rnd(1, 4), CHIPC[V.k % 6][rndi(3)], 700); if (Math.random() < 0.18) { const p = grain(1, V.x + a * 13, V.y - 4, a * rnd(60, 190), rnd(60, 160) + V.v * 0.35, rnd(0.4, 0.8), 1, WHITE, 700); p.n = 'chip' + (V.k % 6) + rndi(4); } if (V.k % 6 === 3 || Math.random() < 0.12) for (const sx of [-1, 1]) grain(0, V.x + sx * rnd(13, 18), V.y - rnd(12, 42), sx * rnd(-14, 4), rnd(-120, -20), rnd(0.4, 0.9), 1, CHIPC[V.k % 6][1 + rndi(2)], 500); if ((V.k % 6 === 4 || V.k % 6 === 2 || V.k % 6 === 5) && Math.random() < 0.5) sparks(V.x + a * 12, V.y - 6, 2, 260, 0xffb050); }
  } else if (V.mode === 1) {
    const f = C0.fx.gate, need = RUN.gateHp * f, dmg = Math.min(V.P, (V.P * 1.9 + V.peak * 0.11) * dt); V.spin += rdt * 14; V.jet = 1.2; V.load = 1; V.rot = lerp(V.rot, 0, 0.2); V.x += rnd(-0.6, 0.6); hit(2.2, 0.8, 0);
    if (Math.random() < 0.8) sparks(V.x + rnd(-10, 10), V.y - 2, 3, 380, 0xffc050); if (Math.random() < 0.3) debris(V.k, V.x + rnd(-16, 16), V.y, 1, 190, false);
    if (dmg >= need) { V.P -= need; V.mode = 0; smashGate(); } else { RUN.gateHp -= dmg / f; V.P -= dmg; if (V.P <= V.peak * 0.0004) { V.P = 0; powerGone(); } }
  } else if (V.mode === 2) { V.spin += rdt * 3; V.jet = 0.15; if (V.mt > 0.42) { V.ch = 0; fizzle(); } }
  else if (V.mode === 3) { V.grind = 0; if (Math.random() < 0.3) dust(V.x, V.y - 62, 1, 26, 0x9a8a90); V.rot = lerp(V.rot, 0, 0.05); V.y -= V.mt * V.mt * 40 * rdt; if (V.mt > 0.62) { V.mode = 4; V.mt = 0; V.y0 = V.y; V.fallT = clamp(0.4 + Math.sqrt(Math.max(1, V.y)) * 0.013, 0.5, 1.4); } }
  else if (V.mode === 4) { const u = clamp(V.mt / V.fallT, 0, 1); V.y = lerp(V.y0, -12, Math.pow(u, 1.9)); V.x = lerp(V.x, V.y < 60 ? 108 : pathAt(V.y - 40), 0.35); V.rot = Math.sin(V.mt * 13) * 0.06; if (Math.random() < 0.6) sparks(V.x + (Math.random() < 0.5 ? -14 : 14), V.y - rnd(18, 48), 1, 160, 0xffb050); if (u >= 1) { V.mode = 5; V.mt = 0; V.y = -12; V.rot = 0; hit(13, 4, 0.06); dust(108, -70, 24, 170, WHITE); debris(0, 108, -66, 20, 220, true); sfx('land', 1, 1); } }
  else if (V.mode === 6) { V.v = lerp(V.v, 560, rdt); V.y += V.v * rdt; V.jet = 1.6; V.spin += rdt * 12; V.x = lerp(V.x, 108, 0.05); while (PATH.length * 6 <= V.y) PATH.push(V.x); V.topY = V.y; }
  if (V.jet > 0.1 && V.mode !== 5) { const c = Math.cos(V.rot), s = Math.sin(V.rot), col = LOOK.curse ? 0x9a5bc0 : LOOK.volt ? 0x58a8ea : 0xf0802a; for (let i = 0; i < 1 + V.jet; i++) grain(4, V.x - s * 68 + rnd(-4, 4), V.y - c * 68, rnd(-18, 18), -rnd(50, 150), rnd(0.18, 0.42), rnd(1.5, 4) * V.jet, col, 0); if (Math.random() < 0.25) dust(V.x - s * 80, V.y - c * 80, 1, 20, 0x8a7a80); }
  if (V.mode < 3) carve(); syncMask(); V.disp = V.P > V.disp ? V.P : lerp(V.disp, V.P, Math.min(1, rdt * 14)); if (Math.abs(V.disp - V.P) < V.peak * 0.002) V.disp = V.P;
  if (V.ch > 0 && r < 0.17 && V.mode < 3) { V.beat -= rdt; if (V.beat <= 0) { V.beat = 0.34; sfx('heart', 0.9, 1); } } else V.beat = 0;
  if (DEMO) return; const on = V.mode < 2; PF.loop('drill', on ? 0.22 + V.load * 0.16 : 0, V.mode === 1 ? 0.72 + 0.1 * Math.sin(V.t * 40) : 0.8 + V.load * 0.6); PF.loop('jet', V.mode < 2 || V.mode === 6 ? 0.2 + V.jet * 0.12 : 0, 0.8 + V.jet * 0.25); PF.loop('grind', V.mode === 1 ? 0.45 : 0, 0.9 + 0.15 * Math.sin(V.t * 23)); PF.loop('wind', V.mode === 4 ? 0.5 * clamp(V.mt / V.fallT, 0, 1) : 0, 0.8 + clamp(V.mt / V.fallT, 0, 1) * 0.7);
}

function drawWorld(): void {
  const H = PF.H, cam = camOf(), j0 = layerAt(Math.max(0, cam)), edge = BASE[j0] + LY[j0].len + GATE_H / 2, K = V.k % 6; if (LY.length <= j0 + 1) addLayer();
  PF.begin(0); PF.ground(cam, V.x, V.y, j0 % 6, (j0 + 1) % 6, edge, V.y - 120, V.mode < 3 ? 1 : 0.25, V.t);
  if (cam < 0) drawPad(H + cam);
  drawGrains(cam, 2, 2);
  for (let by = j0; by < Math.min(LY.length, j0 + 2); by++) {
    const L = LY[by], b = BASE[by], k = by % 6;
    for (const o of L.objs) {
      if (!o.alive) continue; const y = H - (b + o.y - cam); if (y < -50 || y > H + 50) continue; const x = Math.round(o.x), yy = Math.round(y);
      if (o.t === O_ROCK || o.t === O_HARD) { const z = o.r === 10 ? 0 : o.r === 16 ? 1 : 2; PF.sprx((o.t === O_HARD ? 'hd' : 'st' + k) + z + o.v, x + (o.ph >= 2 ? rnd(-1, 1) : 0), yy, 0, 1, 1, WHITE, 1); }
      else if (o.t === O_ORE || o.t === O_GEM) PF.sprx((o.t === O_GEM ? 'gem' : 'ore') + o.v, x, yy, 0, 1, 1, WHITE, 1);
      else if (o.t === O_CRATE) PF.sprx('crate', x, yy + Math.round(Math.sin(clockT * 3) * 1), Math.sin(clockT * 5) * 0.06, 1, 1, WHITE, 1);
      else if (o.t === O_BOMB) PF.sprx('bomb', x, yy, 0, 1, 1, Math.floor(clockT * 5) % 2 === 0 ? WHITE : 0xffb0a0, 1);
      else { const m = MONS[o.m].id, n = o.m < 2 ? 2 : 4, f = (Math.floor(clockT * (o.m === 3 ? 12 : 5) + o.ph * 9) % n), off = o.m === 4 ? (o.dir < 0 ? 44 : -44) : 0; PF.sprx(m + f, x + off, yy, 0, o.dir < 0 ? -1 : 1, 1, WHITE, 1); }
    }
    const gy = Math.round(H - (b + L.len + GATE_H - cam)); if (gy > -60 && gy < H) drawGate(by, gy);
  }
  drawGrains(cam, 5, 5); drawGrains(cam, 0, 1);
  const sx = V.mode === 1 ? rnd(-1, 1) : 0; drawShip(LOOK, Math.round(V.x) + sx, Math.round(H - (V.y - cam)) + (V.mode === 5 ? Math.round(3 * Math.max(0, 0.2 - V.mt) * 5) : 0), V.rot, FK, V.spin, V.mode === 5 ? 0 : V.jet, V.t);
  drawGrains(cam, 3, 4);
  const A = AMB[K], sy = tipSY(); PF.ambient(A[0], A[1], A[2]); PF.cone(V.x, sy, K === 4 ? 1 : 0.42); PF.light(V.x, sy + 4, 60, 0.30, 0.26, 0.18); PF.light(V.x, sy + 34, 44, 0.20, 0.19, 0.17); if (V.jet > 0.1) { const f = 0.85 + 0.15 * Math.sin(V.t * 47); if (LOOK.curse) PF.light(V.x, sy + 78, 72 * V.jet, 0.62 * f, 0.36 * f, 0.9 * f); else if (LOOK.volt) PF.light(V.x, sy + 78, 72 * V.jet, 0.3 * f, 0.56 * f, 0.95 * f); else PF.light(V.x, sy + 78, 72 * V.jet, 0.95 * f, 0.55 * f, 0.22 * f); }
  for (const s of SPOTS) { const u = 1 - s.t / s.m; PF.light(s.x, H - (s.y - cam), s.r, s.c[0] * u, s.c[1] * u, s.c[2] * u); }
}
function drawGate(j: number, y: number): void {
  const n = 'gate' + (j % 6);
  if (GA[j].t < 0) { const f = j === RUN.gate ? RUN.gateHp / gateHpOf(j) : 1, on = V.mode === 1 && V.k === j, dx = on ? rndi(3) - 1 : 0, dy = on ? -rndi(2) : 0; PF.spr(n, dx, y + dy, WHITE, 1); if (f < 0.97) PF.spr('crack' + (f < 0.3 ? 3 : f < 0.65 ? 2 : 1), dx, y + dy, WHITE, 1); return; }
  const o = Math.round(74 * easeOut(GA[j].t * 3)); if (o < 108) { PF.clip(0, y, 108 - o, 60); PF.spr(n, -o, y, 0xc8c0c4, 1); PF.clip(108 + o, y, 108 - o, 60); PF.spr(n, o, y, 0xc8c0c4, 1); PF.noclip(); }
}
/* 발사장: 배가 서는 바닥 */
function drawPad(y0: number): void {
  const y = Math.round(y0) + 68; PF.rect(0, y, 216, 400, 0x1a131c, 1); PF.rect(0, y, 216, 2, 0x7b6470, 1); PF.nine('btng', 66, y - 4, 84, 14, WHITE, 1); for (let i = 0; i < 5; i++) PF.rect(74 + i * 16, y + 1, 8, 3, i % 2 === 0 ? 0xf0b52c : 0x2b2029, 1);
  for (const x of [22, 190]) { PF.rect(x - 3, y - 92, 6, 92, 0x3a2d3a, 1); PF.rect(x - 3, y - 92, 2, 92, 0x5c4857, 1); PF.sprx('glow', x, y - 92, 0, 0.7, 0.7, 0xffc870, 1); PF.nine('btn', x - 6, y - 98, 12, 12, WHITE, 1); }
}
function drawHud(): void {
  const H = PF.H, d = depthOf(V.y), r = V.P / V.peak; PF.text(d + 'm', 7, 5, 2, CREAM, 1, 0); label(gateOf(RUN.gate).name + '까지', 8, 25, 0, 0xd8c4c0, 1, 0);
  const cs = 1 + coinPop * 0.35; PF.sprx('coin0', PF.W - 11, 13, 0, cs, cs, WHITE, 1); label('+' + V.money, PF.W - 19, 6, 1, GOLD, 1, 1);
  if (V.k === RUN.gate || V.mode === 1) { const top = BASE[V.k] + LY[V.k].len, near = top - V.y; if (near < PF.H && GA[V.k].t < 0) { const f = clamp(RUN.gateHp / gateHpOf(V.k), 0, 1), y = clamp(toSY(top + GATE_H) - 13, 36, H); PF.nine('slot', 48, y, 120, 10, WHITE, 1); if (f > 0.04) PF.rect(51, y + 3, Math.round(114 * f), 4, 0xe8573c, 1); label(fmt(RUN.gateHp * C0.fx.gate), 108, y - 12, 0, CREAM, 1, 0.5); } }
  if (V.nameT < 1.8 && V.mode < 3) { const a = V.nameT < 0.2 ? V.nameT * 5 : V.nameT > 1.4 ? (1.8 - V.nameT) * 2.5 : 1; PF.text(V.name, 108, H * 0.15, 2, CREAM, a, 0.5); }
  if (V.mode < 4 || V.mode === 6) {
    const y = H - 50, low = V.ch > 0 && r < 0.17, sc = 1 + V.hurt * 0.12 + (low ? 0.06 * Math.sin(clockT * 22) : 0), t = fmt(Math.ceil(V.disp)), c = r < 0.07 ? RED : V.boost > 0 && V.overT > 0 ? 0xfff3b0 : GOLD, w = PF.width(t, 3), fit = Math.min(1, 124 / Math.max(1, w)); PF.textx(t, 9 + w * fit * sc / 2, y + 15, 3, sc * fit, 0, c, 1);
    PF.nine('slot', 7, H - 17, 132, 12, WHITE, 1); PF.rect(10, H - 14, 8, 6, V.ch > 0 ? 0x8a5510 : 0x3a2d3a, 1); const bw = Math.round(126 * clamp(V.disp / V.peak, 0, 1)); PF.rect(10, H - 14, bw, 6, low ? (Math.floor(clockT * 12) % 2 === 0 ? 0xfff0a0 : RED) : 0xf0802a, 1); PF.rect(10, H - 14, bw, 2, 0xffc06a, 1); PF.rect(18, H - 16, 1, 10, GOLD, 1);
    const on = V.ch > 0, hot = on && r < 0.07 || V.mode === 2, by = H - 54 + (hot ? Math.round(Math.sin(clockT * 30)) : 0); PF.nine(on ? (hot ? 'btn' : 'btnr') : 'btng', 146, by, 64, 48, WHITE, on ? 1 : 0.6); PF.text(hot ? '지금!' : '과부하', 178, by + (V.ch > 1 ? 9 : 14), 2, WHITE, on ? 1 : 0.4, 0.5); if (V.ch > 1) PF.text(V.ch + '번', 178, by + 29, 0, CREAM, 1, 0.5);
    if (hot) { PF.glow(true); PF.sprx('glow', 178, by + 24, 0, 2, 1.6, 0xffb040, 0.7); PF.glow(false); }
  }
}
