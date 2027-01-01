
"use strict";
/* 비행: 뚫고, 멈춰서 고르고, 부품이 일하는 모습을 보여준다 */
const V = {};
let LY = [], BASE = [], LOW = [], PATH = [], PATHW = [], GA = [], C0, RUN, LOOK, G0 = 0, EQ = [], ZAPS = [], FL = [];
let mLo = 0, mHi = 0, SPOTS = [];
const AMB = [[0.80, 0.74, 0.76], [0.66, 0.76, 0.70], [0.68, 0.72, 0.84], [0.90, 0.83, 0.76], [0.46, 0.36, 0.40], [0.74, 0.76, 0.82]];
function tipSY() { return Math.floor(PF.VH * 0.44); }
function camOf() { return Math.floor(V.y - (PF.VH - tipSY())); }
/* 세계 좌표를 글자 화면 좌표로 */
function toSY(y) { return (PF.VH - (y - camOf())) / PF.Z; }
function toSX(x) { return clamp((x - PF.cx) / PF.Z, 14, 202); }
function popAt(t, x, y, f, c, m, sc) { pop(t, toSX(x), toSY(y), f, c, m, sc); }
function pathAt(y) { const i = clamp(Math.floor(y / 6), 0, PATH.length - 1); return PATH.length === 0 ? MID : PATH[i]; }
function syncMask() {
    const c = camOf(), lo = c - 40, hi = c + PF.VH + 100;
    if (lo > mHi || hi < mLo) {
        mLo = lo;
        mHi = lo;
    }
    if (hi > mHi) {
        reveal(mHi, hi);
        mHi = hi;
    }
    if (lo < mLo) {
        reveal(lo, mLo);
        mLo = lo;
    }
    if (mHi - mLo > 960) {
        if (V.mode === 4)
            mHi = mLo + 960;
        else
            mLo = mHi - 960;
    }
}
const MONC = [[0xf1e2bd, 0xdcc496, 0xb79a6d], [0x66504e, 0x48343a, 0xdc8b80], [0xf3b8a2, 0xdc8b80, 0xffe3cf], [0x9c4a28, 0xc97b3d, 0xefb876], [0xb96a55, 0xdc9a76, 0x8d4440]];
function drawPad(y0) {
    const y = Math.round(y0) + 106; PF.rect(0, y, WORLD_W, 500, 0x1a131c, 1); PF.rect(0, y, WORLD_W, 2, 0x7b6470, 1); PF.nine('btng', MID - 42, y - 4, 84, 14, WHITE, 1); for (let i = 0; i < 5; i++) PF.rect(MID - 34 + i * 16, y + 1, 8, 3, i % 2 === 0 ? 0xf0b52c : 0x2b2029, 1);
    for (const x of [MID - 86, MID + 82]) { PF.rect(x - 3, y - 92, 6, 92, 0x3a2d3a, 1); PF.rect(x - 3, y - 92, 2, 92, 0x5c4857, 1); PF.sprx('glow', x, y - 92, 0, 0.7, 0.7, 0xffc870, 1); PF.nine('btn', x - 6, y - 98, 12, 12, WHITE, 1); }
}
const ev = (id) => EQ.filter(e => e.id === id);
function bv(e) { const d = PARTS[e.id]; return d.inv ? Math.max(0.15, e.v) : e.v; }
const tipUp = () => 43 * (V.size - 1);   // 커진 드릴이 위로 더 나온 길이
function addLayer() { const k = LY.length === 0 ? G0 : LY.length; LY[k] = makeLayer(k, RUN.r, hasRelic(RUN, 'lamp') ? 1.5 : 1, EQ.some(e => e.id === 'finder'), EQ.some(e => e.id === 'fork')); BASE[k] = k === G0 ? 0 : BASE[k - 1] + LEN + GATE_H; LOW[k] = 0; GA[k] = { t: k < V.g0 ? 9 : -1, x: MID }; }
function layerAt(y) { let j = G0; while (j < LY.length - 1 && y >= BASE[j + 1]) j++; return j; }
function depthOf(y) { if (y <= 0) return loOf(G0); const j = layerAt(y); return Math.floor(lerp(loOf(j), stratumOf(j).to, clamp((y - BASE[j]) / LY[j].len, 0, 1))); }
function reveal(a, b) {
    PF.band(a, b); if (a < 24) { PF.stamp(MID, -70, 92, 78); PF.stamp(MID, -14, 34, 34); }
    for (let j = G0; j < LY.length; j++) { if (BASE[j] > b + 100 || BASE[j] + LEN + GATE_H < a - 100) continue; for (const c of LY[j].caves) { const y = BASE[j] + c.y; if (y > a - 100 && y < b + 100) PF.stamp(c.x, y, c.rx, c.ry); } const g = BASE[j] + LEN + GATE_H / 2; if (GA[j].t >= 0 && g > a - 90 && g < b + 90) PF.stamp(GA[j].x, g, 76, 46); }
    const i0 = Math.max(0, Math.floor((a - 90) / 6)), i1 = Math.min(PATH.length - 1, Math.floor((b + 90) / 6), Math.floor((V.topY - 34) / 6)); for (let i = i0; i <= i1; i++) { const w = PATHW[i]; PF.stamp(PATH[i], i * 6, 25 * w + wave(i) * 3, 25 * w + wave(i) * 3); }
}
function carve() {
    const c = Math.cos(V.rot), s = Math.sin(V.rot), S = V.size, up = tipUp();
    for (let i = 0; i < 7; i++) { const u = i / 6, d = 3 + u * 42 * S - up, r = (4 + 21 * Math.pow(u, 0.7)) * S; PF.stamp(V.x - s * d, V.y - c * (d + r * 0.4), r, r); }
    PF.stamp(V.x - s * 62, V.y - c * 62, 24, 24); PF.stamp(V.x - s * 84, V.y - c * 84, 22, 22);
}
function startFly(s, c) {
    RUN = s; C0 = c; LOOK = lookOf(s); G0 = 0; LY = []; BASE = []; LOW = []; PATH = []; PATHW = []; GA = []; SPOTS = []; ZAPS = []; FL = []; PF.view(1.5);
    EQ = c.eq.map(e => Object.assign({}, e, { cd: 0.6 + Math.random() * 0.8, n: 0, val: 0, won: 0, w: 0, fl: 0, msg: '', msgT: 0, done: false }));
    Object.assign(V, { P: c.P, peak: c.P, P0: c.P, disp: c.P, g0: s.gate, rush: s.gate > 0, rf: 0, waves: [], x: MID, tx: MID, y: -12, v: 160, rot: 0, k: G0, mode: 0, t: 0, mt: 0, spin: 0, jet: 1.3, slow: 1, money: 0, earn: 0, crates: 0, broke: 0, topY: 0, oreN: 0, oreT: 0, dirt: 0, name: '', nameT: 0, hurt: 0, dash: 0, dashT: 2, zaps: 0, zapN: 0, grind: 0, load: 0, spent: 0, size: c.size, sizeUp: 0, bo: false, boT: 0, bz: c.bz, seen: 0, free: 0, rocks: 0, cx: MID - 162 });
    for (const q of c.duos) for (const e of EQ) if (q.u.indexOf(e.uid) >= 0) { const n = q.q.name; if ((n === '맞물림' && e.id === 'chain') || (n === '뛰는 심장' && e.id === 'leech') || (n === '폭발 배기' && e.id === 'tank')) e.v *= 2; }
    V.flip = ev('rage').length % 2 === 1 && !c.duo('귀신 들린 기관'); V.ring = 1 + ev('fork').reduce((a, e) => a + e.v, 0) / 100; V.gyro = ev('gyro').length * 45; V.stall = false; V.gr = null; V.combo = 0; V.comboT = 0; V.keep = Math.min(80, ev('damper').reduce((a, e) => a + e.v, 0)) / 100; for (const e of EQ) if (PARTS[e.id].k === 'sp') e.n = 1; V.free = ev('warmer').reduce((a, e) => a + e.v, 0); for (const e of ev('warmer')) e.n = 1; PF.cx = Math.round(V.cx);
    V.fx = { rock: ev('shaft').reduce((a, e) => a + e.v, 0), size: V.size, bo: false };
    /* 누가 부스트와 드릴 크기를 키웠는지: 성적표에 나눠 준다 */
    const b = []; for (const e of EQ) { if (e.id === 'plug' || e.id === 'backfire') b.push([e, e.v / c.bsum / c.bm]); else if (e.id === 'twin') b.push([e, (1 - 1 / c.bm) * e.v / 100 / Math.max(0.01, c.bm - 1)]); else if (e.id === 'rocket') b.push([e, e.v / 100 * 0.5]); } const bt = Math.max(1, b.reduce((a, q) => a + q[1], 0.3)); V.bs = b.map(q => [q[0], q[1] / bt]);
    for (let i = 0; i < s.gate + 2; i++) addLayer(); mLo = -999; mHi = -999; V.echo = []; V.suck = []; V.front = c.front; V.cn = 0; V.ct = 0; V.cs = 0; V.ctier = 0; for (const g of GR) g.on = false; hit(7, 3, 0); punch(0.05); PF.duck(0.5); dust(MID, -60, 26, 160, WHITE); sfx('launch', 0.9, 1);
}
const hNow = () => LY[V.k].h;
/* 출발할 때마다: 켠 부품이 바뀌고 태엽이 풀린다 */
function show(e, msg) { e.fl = 1; if (msg) { e.msg = msg; e.msgT = 0.9; } }
function credit(e, c) { if (e) { e.n++; e.val += c; } }
/* 연료는 시간만큼 탄다 */
function burn(dt) { const c = hNow() * SPEED * dt * V.thrift; if (V.free > 0) { const a = ev('warmer'); for (const e of a) e.val += c / a.length; return; } V.P -= c; V.spent += c; }
/* 드릴 크기에 보탠 부품들 */
function sizers() { const o = []; for (const e of EQ) { if (PARTS[e.id].k === 'sz') o.push([e, e.v]); else if (e.id === 'chain') o.push([e, e.w]); else if (e.id === 'whirl' && V.bo) o.push([e, e.v]); else if (e.id === 'lantern' && V.P < V.P0 * 0.5) o.push([e, e.v]); } return o; }
function stepSize(dt) { const a = sizers(); let w = 0; for (const q of a) w += q[1]; w = Math.min(3.2, 1 + w / 100); V.size = lerp(V.size, w, Math.min(1, dt * 7)); V.fx.size = V.size; for (const q of a) if (q[0].id === 'lantern' && !q[0].done) { q[0].done = true; q[0].n++; show(q[0], '커진다!'); sfx('overA', 0.6, 0.7); } }
function stepBoost() {
    const z = Math.min(100, C0.bz + V.pact()); V.bz = z; const fr = V.front > 0 && V.P > V.P0 * (1 - V.front / 100); const on = (V.P <= V.P0 * z / 100 || fr) && V.P > 0; if (on === V.bo) return; if (on && fr) { const e = ev('hyper')[0]; e.n++; e.val += V.P0 * V.front / 100 * (C0.be - 1); show(e, '시동!'); } V.bo = on; V.fx.bo = on; if (!on) return; V.boT = 0; V.seen++;
    for (const e of ev('wisp')) if (!e.done) { e.done = true; const g = Math.random() * e.v; e.n++; e.won = Math.round(g); feed(e, g, V.x, V.y + 30); show(e, '+' + e.won + '%'); }
    for (const e of ev('whirl')) { e.n++; show(e, '휘잉!'); } for (const q of V.bs) { q[0].n++; show(q[0], '부스트'); } pop('부스트!', 108, PF.H * 0.24, 3, 0x9fe4ff, 1.2, 1.35); hit(13, 7, 0.13); punch(0.1); PF.duck(0.75); PF.buzz(60); blink(0.5, 0xbfe8ff); sfx('overS', 1, 1.1); sfx('thud', 1, 0.8); ring(V.x, V.y - 60, 220, 0x6cc8ff, 0.6); V.slow = 0.35; for (let i = 0; i < 40; i++) grain(4, V.x + rnd(-14, 14), V.y - 110, rnd(-260, 260), -rnd(60, 420), rnd(0.3, 0.8), rnd(6, 16), 0x58c8ff, 0); ring(V.x, V.y - 60, 130, 0xbff0ff, 0.45); sparks(V.x, V.y - 100, 50, 460, 0x9ce0ff);
}
V.pact = () => ev('pact').reduce((a, e) => a + e.n * e.v, 0);
function feed(e, pc, x, y) { const g = V.P0 * pc / 100; V.P += g; e.val += g; V.disp = V.P; V.peak = Math.max(V.peak, V.P); popAt('+' + fmt(Math.max(1, g)), x, y, 0, GREEN, 0.7, 1); }
function inCave() { const L = LY[V.k], y = V.y - BASE[V.k]; if (y < 0 || y > L.len) return true; for (const c of L.caves) { const a = (V.x - c.x) / c.rx, b = (y - 8 - c.y) / c.ry; if (a * a + b * b < 1) return true; } return false; }
function earn(n, wx, wy) {
    if (V.rush) { V.rf += n * 0.12; if (V.rf < 1) { if (Math.random() < 0.3) coin(toSX(wx), toSY(wy), 1, 0, PF.W - 12, 13); return; } n = Math.floor(V.rf); V.rf -= n; }
    if (V.bo) for (const e of ev('sprayer')) { const g = n * e.v / 100; e.n++; e.won += Math.round(g); n += g; show(e, '돈!'); } const m = Math.max(1, Math.round(n)); V.money += m; V.earn += m; V.combo = V.comboT > 0 ? V.combo + 1 : 0; V.comboT = 1.3; coin(toSX(wx), toSY(wy), Math.min(12, m), m, PF.W - 12, 13); if (m > 1) { popAt('+' + m, wx, wy + 16, m > 4 ? 2 : 1, GOLD, 0.95, m > 9 ? 1.3 : 1); sfx('coin', 0.5, tone(V.combo)); }
    for (const e of ev('engine')) { e.w += m; while (e.w >= 50) { e.w -= 50; e.n++; feed(e, bv(e), V.x, V.y + 20); show(e, '연료!'); sfx('power', 0.4, 1.5); } }
}
/* how: 어떻게 부서졌나. e: 누가 부쉈나(없으면 드릴) */
function breakObj(o, by, e, how) {
    if (!o.alive) return; const y = BASE[by] + o.y, k = by % 6, c = objCost(o, LY[by].h, V.fx); o.alive = false; if (e) credit(e, c);
    if (o.t === O_ROCK) {
        const big = o.r / 24; comboUp(o.x, y, 1 + o.m); if (o.m >= 2) { chunks(k, o.x, y, 3 + o.m * 2, o.r, 170 + o.m * 30); ring(o.x, y, o.r * 3.2, 0xffe0a0, 0.3); } debris(k, o.x, y, Math.round(14 + big * 26), 140 + big * 150, false); dust(o.x, y, 4 + Math.round(big * 8), 80, WHITE); ring(o.x, y, o.r * 1.9, 0xf6ead0, 0.24);
        if (how === 'melt') for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), v = rnd(20, 120); grain(4, o.x, y, Math.cos(a) * v, Math.sin(a) * v - 30, rnd(0.4, 0.9), rnd(3, 7), 0xf0802a, 160); }
        hit(3 + big * 7, big > 0.8 ? 3.5 : 0.6, how ? (o.m === 3 ? 0.03 : 0) : [0.012, 0.03, 0.065, 0.11][o.m]); if (o.m >= 2) { punch(how ? 0.02 : 0.02 + o.m * 0.013); sfx('thud', 0.55 + o.m * 0.15, 1.25 - o.m * 0.15); SPOTS.push({ x: o.x, y, r: 60 + o.r * 2.4, t: 0, m: 0.22, c: [1.3, 0.95, 0.55] }); } if (o.m === 3) { sfx('shatter', 1, rnd(0.92, 1.05)); blink(0.16, 0xfff0d0); PF.duck(0.45); PF.buzz(35); } sfx('rock' + rndi(3), 0.6 + big * 0.5, rnd(0.95, 1.1) - big * 0.16); if (big > 0.9) sfx('crush0', 0.7, 0.7); const md = ev('midas')[0]; earn(STONE_M[o.m] * (!how && C0.duo('제재소') ? 2 : 1) * (md ? 3 : 1), o.x, y); if (md) { md.n++; md.won += STONE_M[o.m] * 2; feed(md, bv(md), o.x, y + 14); show(md, '황금!'); sparks(o.x, y, 14, 260, 0xffd860); }
        for (const q of ev('chain')) if (q.w < q.v) { q.w = Math.min(q.v, q.w + 3); show(q, '커진다'); }
        V.rocks++; if (V.rocks % 5 === 0) for (const q of ev('recycle')) { q.n++; feed(q, bv(q), V.x, V.y + 20); show(q, '재활용'); }
        if (how === 'melt' && ev('sun').length) { const q = ev('sun')[0]; for (const p of near(330, 120, 400, p => p !== o && p.t === O_ROCK)) if (Math.hypot(p[0].x - o.x, BASE[p[1]] + p[0].y - y) < 62 + o.r + p[0].r) { p[0].melt = 0.16; p[0].by = q; p[0].chain = true; FL.push({ o: p[0], by: p[1], t: 0 }); show(q, '번진다'); } }
        if (how === 'melt') { for (const q of ev('furnace')) { feed(q, bv(q), o.x, y + 24); show(q, '연료!'); } for (const q of ev('lava')) { const a = near(190, 60, 400, p => p !== o && p.t === O_ROCK).map(p => [p, Math.hypot(p[0].x - o.x, BASE[p[1]] + p[0].y - y)]).filter(p => p[1] < 120).sort((p, r) => p[1] - r[1]).slice(0, Math.round(bv(q))); for (const p of a) { p[0][0].melt = 0.3; p[0][0].by = q; p[0][0].chain = true; FL.push({ o: p[0][0], by: p[0][1], t: 0 }); } if (a.length) show(q, '번진다'); } }
        if (!e) { /* 드릴이 직접 갈았다: 아껴 준 시간을 연료로 쳐서 나눠 적는다 */
            const h = LY[by].h, bo = V.fx.bo, c0 = objCost(o, h, { rock: 0, size: 1, bo }), c1 = objCost(o, h, { rock: V.fx.rock, size: 1, bo }), sh = ev('shaft'), sz = sizers(), tot = sz.reduce((a, q) => a + q[1], 0); for (const q of sh) { q.n++; q.val += (c0 - c1) / sh.length; } for (const q of sz) { q[0].n++; q[0].val += (c1 - c) * q[1] / tot; show(q[0], ''); } for (const q of ev('damper')) { q.n++; q.val += c * V.keep; }
        }
    }
    else if (o.t === O_ORE || o.t === O_GEM) {
        const g = o.t === O_GEM; V.oreN = V.oreT > 0 ? V.oreN + 1 : 0; V.oreT = 0.9; sparks(o.x, y, g ? 10 : 6, 200, g ? 0x7cc4f0 : 0xffd860); let m = g ? 6 : 1; if (!how && V.comboT <= 0) V.combo = 0;
        for (const q of ev('finder')) { const a = Math.round(q.v); m += a; q.won += a; q.n++; }
        if (C0.duo('광맥 사냥')) m *= 2; if (o.mag) { o.mag.n++; o.mag.won += m; } earn(m, o.x, y); ring(o.x, y, g ? 26 : 15, g ? 0x9fe0ff : 0xffe070, 0.2); sfx(g ? 'gem' : 'ore', 0.5, (g ? 1 : 0.887) * tone(V.oreN)); for (const q of ev('plate')) { q.n++; feed(q, bv(q), o.x, y); show(q, '회복'); }
    }
    else if (o.t === O_CRATE) { V.crates++; debris(k, o.x, y, 14, 200, false); sparks(o.x, y, 16, 260, 0xffd860); ring(o.x, y, 30, GOLD, 0.35); pop('부품 상자!', clamp(toSX(o.x), 40, 170), toSY(y) - 14, 1, GOLD, 1.2, 1); hit(3, 1, 0.05); sfx('crate', 0.8, 1); }
    else if (o.t === O_CHIME) { /* 울림 수정: 물결이 퍼지며 둘레 바위를 깬다 */
        const R = WAVE * V.ring, e1 = ev('fork')[0] || null; V.waves.push({ x: o.x, y: o.y, by, r: 0, R, e: e1, n: 0 }); if (e1) show(e1, '울린다'); for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), v = rnd(60, 260); grain(0, o.x, y, Math.cos(a) * v, Math.sin(a) * v + 40, rnd(0.4, 0.9), rnd(2, 4), [0x9fe8ff, 0xffffff, 0xf0b0ff][i % 3], 500); } sparks(o.x, y, 24, 360, 0xbff4ff); SPOTS.push({ x: o.x, y, r: 170, t: 0, m: 0.8, c: [0.7, 1.2, 1.5] }); blink(0.14, 0xd8f8ff); hit(4, 1, 0.03); for (const k2 of [0, 7, 12]) sfx('gem', 0.9, Math.pow(2, (k2 - 5) / 12)); sfx('glass', 1, 1); punch(0.05); PF.duck(0.5); PF.buzz(40); hit(9, 4, 0.07); ring(o.x, y, 60, WHITE, 0.25); pop('챙!', toSX(o.x), toSY(y) - 10, 1, 0xbff4ff, 0.8, 2);
    }
    else if (o.t === O_MON) {
        const m = MONS[o.m], big = m.r / 26; for (let i = 0; i < 12 + big * 12; i++) { const a = rnd(0, 6.28), v = rnd(60, 270); grain(0, o.x + Math.cos(a) * m.r * 0.5, y + Math.sin(a) * m.r * 0.4, Math.cos(a) * v, Math.sin(a) * v + 60, rnd(0.35, 0.9), rnd(2, 5), MONC[o.m][rndi(3)], 620); }
        comboUp(o.x, y, 2); ring(o.x, y, m.r * 1.6, CREAM, 0.24); ring(o.x, y, m.r * 2.6, 0xffb0a0, 0.3); punch(0.03); sfx('thud', 0.7, 1.1); hit(5 + big * 7, 3, how ? 0.03 : 0.06 + big * 0.05); sfx('crush' + rndi(2), 0.8, rnd(0.9, 1.1) * (o.m === 4 ? 0.75 : 1));
        const two = e && e.id === 'rod'; earn(m.money * (two ? 2 : 1), o.x, y); if (two) e.won += m.money; RUN.kills++; for (const q of ev('leech')) { q.n++; feed(q, bv(q), o.x, y + 10); show(q, '냠'); } for (const q of ev('pact')) { q.n++; show(q, '구간 +' + n1(q.v)); }
    }
}
function h0cost(o, h) { return objCost(o, h, { rock: 0, size: 1, bo: false }); }
const isBlock = o => o.t === O_ROCK || o.t === O_MON;
/* 배 앞뒤로 보이는 것 중에서 고른다 */
function near(up, dn, wide, f) { const out = []; for (let by = Math.max(G0, V.k - 1); by < LY.length; by++) for (let i = LOW[by]; i < LY[by].objs.length; i++) { const o = LY[by].objs[i], dy = BASE[by] + o.y - V.y; if (dy > up) break; if (dy < -dn || !o.alive || o.melt > 0 || Math.abs(o.x - V.x) > wide || !f(o)) continue; out.push([o, by, dy]); } return out; }
/* 이어서 부술수록 커지는 숫자. 3초쯤 못 부수면 끊긴다 */
const PENTA = [0, 2, 4, 7, 9]; function tone(n) { const k = Math.min(11, n); return Math.pow(2, (PENTA[k % 5] + 12 * Math.floor(k / 5)) / 12); }
const TIER = [[10, '좋아!', 0xffe070], [25, '신난다!', 0xffa850], [45, '미쳤다!', 0xff6a50], [70, '폭주!', 0xe07aff], [110, '아무도 못 막아!', 0x7fe8ff]];
function comboUp(x, y, w) { if (V.rush || DEMO) return; V.cn++; V.ct = 1.6; V.cs = 1; const t = TIER[V.ctier]; if (t && V.cn >= t[0]) { V.ctier++; pop(t[1], 108, PF.H * 0.2, 1, t[2], 1.1, 2.1); sfx(V.ctier < 3 ? 'comboA' : 'comboB', 0.9, 1); const g = V.ctier * 10; V.money += g; coin(108, PF.H * 0.22, 8 + V.ctier * 4, g, PF.W - 12, 13); blink(0.16, t[2]); punch(0.05); hit(8, 4, 0.05); ring(V.x, V.y - 20, 120 + V.ctier * 30, t[2], 0.45); PF.duck(0.4); } }
function zap(e, a, echo) { if (!echo) for (const q of ev('tesla')) for (let i = 0; i < Math.round(q.v); i++) V.echo.push({ e: q, t: 0.1 + i * 0.09 }); const o = a[0], y = BASE[a[1]] + o.y; ZAPS.push({ x0: V.x, y0: V.y - 42, x1: o.x, y1: y, t: 0 }); SPOTS.push({ x: o.x, y, r: 70, t: 0, m: 0.3, c: [0.5, 0.9, 1.5] }); sparks(o.x, y, 12, 300, 0xa8e4ff); breakObj(o, a[1], e, 'zap'); if (C0.duo('번개 용접')) { const p = near(240, 80, 400, p => p.t === O_ROCK).map(p => [p, Math.hypot(p[0].x - o.x, BASE[p[1]] + p[0].y - y)]).filter(p => p[1] < 110).sort((p, r) => p[1] - r[1])[0]; if (p) { p[0][0].melt = 0.32; p[0][0].by = ev('boiler')[0]; p[0][0].chain = true; FL.push({ o: p[0][0], by: p[0][1], t: 0 }); } } V.zaps++; V.zapN++; if (V.zapN % 4 === 0) for (const q of ev('dynamo')) { q.n++; feed(q, bv(q), V.x, V.y + 20); show(q, '발전'); } if (V.bo) for (const q of ev('fusebox')) { q.n++; } }
function zapSome(e, n) { const a = near(230, 60, 170, isBlock); if (a.length === 0) return false; a.sort((p, q) => (q[0].t === O_MON ? 200 : 0) + h0cost(q[0], 1) * 0.5 - Math.abs(q[0].x - V.x) * 2 - ((p[0].t === O_MON ? 200 : 0) + h0cost(p[0], 1) * 0.5 - Math.abs(p[0].x - V.x) * 2)); for (const q of a.slice(0, n)) zap(e, q); sfx('mul', 0.5, 1.7); hit(3, 1.5, 0); show(e, n > 1 ? `번개 ${Math.min(n, a.length)}` : '번개'); return true; }
function melt(e) { const a = near(190, 0, 30 * V.size + 20, o => o.t === O_ROCK); if (a.length === 0) return false; const o = a[0][0]; o.melt = 0.34; o.by = e; show(e, '녹임'); sfx('power', 0.35, 1.4); FL.push({ o, by: a[0][1], t: 0 }); return true; }
/* 부품들이 일하는 시간 */
function stepParts(dt) {
    const zk = (C0.duo('합선') ? 1.6 : 1) * (V.bo ? 1 + ev('fusebox').reduce((a, e) => a + e.v / 100, 0) : 1);
    for (const e of EQ) {
        const v = bv(e), ez = PARTS[e.id].f === 'E'; e.cd -= dt * (ez ? zk : 1);
        if (e.id === 'boiler' && e.cd <= 0) { if (melt(e)) e.cd = v; } else if (e.id === 'furnace' && e.cd <= 0) { if (melt(e)) e.cd = 2.5; } else if (e.id === 'ember' && V.bo && e.cd <= 0) { if (melt(e)) e.cd = v; }
        else if (e.id === 'sun' && e.cd <= 0) { if (melt(e)) { e.cd = v; sfx('whoosh', 0.5, 1.4); } }
        else if (e.id === 'hole' && e.cd <= 0) { const a = near(270, 90, 210, o => o.t !== O_CRATE); if (a.length > 2) { e.cd = v; for (const q of a) V.suck.push({ o: q[0], by: q[1], e, t: -Math.hypot(q[0].x - V.x, q[2]) * 0.0006 }); V.hole = 0.9; show(e, '삼킨다!'); sfx('whoosh', 1, 0.6); sfx('overA', 0.8, 0.6); hit(8, 5, 0.03); PF.duck(0.5); } }
        else if (e.id === 'cell' && e.cd <= 0) { if (zapSome(e, 1)) e.cd = v; } else if (e.id === 'coil' && e.cd <= 0) { if (zapSome(e, Math.round(v))) e.cd = 3.5; }
        else if (e.id === 'storm') { if (e.cd <= 0 && zapSome(e, 1)) e.cd = 1.8; if (V.zaps >= Math.max(2, Math.ceil(e.v))) { V.zaps = -999; const a = near(330, 160, 180, isBlock); for (const q of a) zap(e, q); V.zaps = 0; blink(0.4, 0xbfe8ff); hit(12, 5, 0.08); sfx('bomb', 0.9, 1.3); show(e, '벼락!'); pop('벼락!', 108, PF.H * 0.3, 1, SKY, 1, 2); } }
        else if (e.id === 'rod') { for (const q of near(v, 60, v, o => o.t === O_MON)) { zap(e, q); show(e, '돈 2배'); sfx('mul', 0.5, 1.5); } }
        else if (e.id === 'magnet') { const R = v + DRILL_R * V.size; for (const q of near(R, v, R, o => o.t === O_ORE || o.t === O_GEM)) { const o = q[0]; if (!o.mag) { o.mag = e; show(e, '당김'); } const k = Math.min(1, dt * 6); o.x += (V.x - o.x) * k; o.y += (V.y - 20 - BASE[q[1]] - o.y) * k + V.v * dt * 0.8; } }
        else if (e.id === 'spring') { if (e.cd <= 0) { e.cd = 6; e.n++; V.dash = Math.max(0, V.dash) + v; show(e, '돌진!'); sfx('overA', 0.7, 1.3); hit(5, 2, 0); } }
        else if (e.id === 'flame') { e.fl = Math.max(e.fl, 0.35); if (Math.random() < 0.9) for (let i = 0; i < 3; i++) { const a = rnd(-0.5, 0.5); grain(4, V.x + a * 20, V.y + tipUp(), a * 150, rnd(160, 290), rnd(0.15, 0.34), rnd(4, 10), 0xf0802a, 0); } }
    }
    for (const q of V.echo) { q.t -= dt; if (q.t <= 0) { const a = near(250, 90, 190, isBlock); if (a.length) { const b = a[rndi(Math.min(4, a.length))]; zap(q.e, b, true); show(q.e, '한 번 더'); sfx('mul', 0.4, 2); } } } V.echo = V.echo.filter(q => q.t > 0);
    for (const q of V.suck) { q.t += dt; const o = q.o; if (!o.alive) continue; const k = Math.min(1, dt * (3 + q.t * 26)); o.x += (V.x - o.x) * k; o.y += (V.y - 10 - BASE[q.by] - o.y) * k; if (q.t > 0.42) breakObj(o, q.by, q.e, 'hole'); } V.suck = V.suck.filter(q => q.o.alive);
    for (const f of FL) { f.t += dt; const o = f.o; if (o.alive && o.melt > 0) { o.melt -= dt; const y = BASE[f.by] + o.y; if (!o.chain) for (let i = 0; i < 2; i++) { const y0 = V.y + tipUp(), d = Math.hypot(o.x - V.x, y - y0) || 1; grain(4, V.x, y0, (o.x - V.x) / d * 480 + rnd(-30, 30), (y - y0) / d * 480, d / 480, rnd(5, 10), 0xf0802a, 0); } SPOTS.push({ x: o.x, y, r: 54, t: 0, m: 0.08, c: [1.2, 0.5, 0.15] }); if (o.melt <= 0) { o.melt = 0; breakObj(o, f.by, o.by, 'melt'); } } }
    FL = FL.filter(f => f.o.alive && f.o.melt > 0);
}
/* 드릴과 배에 닿은 것들. dt 가 0 이면 걸렸는지만 본다 */
function touchObjs(dt) {
    const c = Math.cos(V.rot), s = Math.sin(V.rot), S = V.size, dashE = V.dash > 0 ? ev('spring')[0] : null, up = tipUp(); let stall = false, top = null;
    for (let by = Math.max(G0, V.k - 1); by < LY.length; by++) {
        const L = LY[by], b = BASE[by]; while (LOW[by] < L.objs.length && b + L.objs[LOW[by]].y < V.y - 190) LOW[by]++;
        for (let i = LOW[by]; i < L.objs.length; i++) {
            const o = L.objs[i], oy = b + o.y; if (oy > V.y + up + 90) break; if (!o.alive) continue; let h0 = -1;
            for (let q = 0; q < 3; q++) { const d = q === 0 ? 43 - 35 * S : q === 1 ? 43 - 17 * S : 56, r = q === 0 ? 9 * S : q === 1 ? 20 * S : 21, ex = V.x - s * d - o.x, ey = V.y - c * d - oy, R = r + o.r * 0.82; if (ex * ex + ey * ey < R * R) { h0 = q; break; } } if (h0 < 0) continue;
            if (V.rush) { breakObj(o, by, null, 'rush'); continue; } if (dashE || DEMO) { breakObj(o, by, dashE, 'dash'); continue; } if (o.melt > 0) { breakObj(o, by, o.by, 'melt'); continue; }
            const tt = o.t === O_ROCK && o.m < 3 ? ev('titan')[0] : null; if (tt) { tt.n++; tt.val += objCost(o, L.h, V.fx); show(tt, '와작'); breakObj(o, by, null, ''); continue; } const T = timeOf(o, V.fx); if (T < 0.05) { breakObj(o, by, null, ''); continue; }
            /* 배 옆구리에 스친 것은 밀고 지나간다 */
            if (h0 === 2 && oy < V.y - 30) { o.x += Math.sign(o.x - V.x) * 2; continue; }
            if (dt > 0) { o.g = (o.g || 0) + dt / T; if (o.g >= 1) { breakObj(o, by, null, ''); continue; } } stall = true; if (!top || o.r > top.r) { top = o; V.grY = oy; }
        }
    }
    if (dt > 0) V.gr = top; return stall;
}
/* 바위를 가는 동안: 불꽃, 부스러기, 떨림, 소리 */
function grindFx(dt) { const o = V.gr; if (!o) return; const a = Math.atan2(o.x - V.x, V.grY - V.y + 30), x = lerp(V.x, o.x, 0.45), y = lerp(V.y + tipUp() * 0.6, V.grY, 0.45), k = o.g || 0; hit(1.2 + o.r * 0.05 + k * 2.6, 0.4 + k * 0.8, 0); punch(k * 0.02 * (o.r / 34)); if (k > 0.6 && Math.random() < 0.3) SPOTS.push({ x: o.x, y: V.grY, r: o.r * 3, t: 0, m: 0.06, c: [1, 0.7, 0.3] }); if (Math.random() < 0.85) sparks(x, y, 2 + Math.round(k * 3), 260 + k * 200, 0xffc860); if (Math.random() < 0.6) debris(V.k, x, y, 1 + Math.round(o.r / 14), 150, false); if (Math.random() < 0.3) dust(x, y, 1, 50, WHITE); SPOTS.push({ x, y, r: 44, t: 0, m: 0.03, c: [0.5, 0.3, 0.12] }); }
function moveMons(dt) {
    for (let by = Math.max(G0, V.k - 1); by < Math.min(LY.length, V.k + 2); by++) { const L = LY[by], b = BASE[by]; for (const o of L.objs) { if (o.t !== O_MON || !o.alive) continue; const d = b + o.y - V.y; if (d > 420 || d < -260) continue;
        if (o.m === 4) { if (d < 150 && o.ph < 1.5) { const nx = o.x + (o.dir < 0 ? -1 : 1) * 110 * dt; if (nx > 30 && nx < WORLD_W - 30) o.x = nx; else o.dir *= -1; PF.stamp(o.x, b + o.y, 34, 24); } }
        else { const sp = o.m === 1 ? 22 : o.m === 3 ? 28 : o.m === 2 ? 14 : 5; if (o.m === 1 && d < 170 && Math.abs(V.x - o.x) < 120 && d > 0) o.dir = V.x > o.x ? 1 : -1; o.x += o.dir * sp * dt; if (o.x < 18) o.dir = 1; if (o.x > WORLD_W - 18) o.dir = -1; PF.stamp(o.x + o.dir * 6, b + o.y, MONS[o.m].r * 1.05, MONS[o.m].r * 0.72); } } }
}
/* ---------- 멈춰서 고르기 ---------- */
function smashGate() {
    const j = V.k, gy = BASE[j] + LY[j].len, bonus = breakGate(RUN); V.broke++; V.grind = 0; GA[j].t = 0; GA[j].x = clamp(V.x, 80, WORLD_W - 80); PF.stamp(GA[j].x, gy + 30, 76, 46); V.money += bonus; coin(toSX(V.x), toSY(gy), 16, bonus, PF.W - 12, 13); hit(20, 10, 0.24); punch(0.12); PF.duck(0.85); PF.buzz(120); sfx('thud', 1, 0.6); sfx('shatter', 1, 0.7); sfx('comboB', 0.8, 1); blink(0.75, 0xfff6e0); for (let i = 0; i < 5; i++) chunks(j, V.x - 90 + i * 45, gy + 20, 5, 30, 380); ring(V.x, gy, 260, 0xffd070, 0.7);
    for (let i = 0; i < 5; i++) debris(j, V.x - 68 + i * 34, gy + 20, 14, 380, i % 2 === 0); sparks(V.x, gy, 60, 620, 0xffd070); dust(V.x, gy, 20, 240, WHITE); ring(V.x, gy, 150, CREAM, 0.5); V.slow = 0.14; V.mt = 0; sfx('gate', 1, 1); pop('돌파!', 108, PF.H * 0.26, 3, GOLD, 1.5, 1); if (RUN.gate < GOAL) pop('문 ' + RUN.gate + '/' + GOAL + '   발진 기회 다시 참', 108, PF.H * 0.26 + 26, 1, CREAM, 2, 1); SPOTS.push({ x: V.x, y: gy + 30, r: 240, t: 0, m: 0.8, c: [1.1, 1, 0.8] });
    if (RUN.gate === GOAL && !DEMO) { V.mode = 6; V.mt = 0; }
}
function flyStep(dt) {
    const inx = V.rush ? MID : V.flip ? WORLD_W - V.tx : V.tx, slope = V.v * dt; if (slope < 0.0001) return; const n = Math.max(1, Math.ceil(slope / 5)), dy = slope / n, side = (V.stall && V.keep <= 0 ? 9 : 1.35 * SPEED / Math.max(SPEED, V.v) * (V.bo ? 1.3 : 1)) * (1 + V.gyro / 100);
    for (let i = 0; i < n; i++) {
        const L = LY[V.k], top = BASE[V.k] + LEN, m = dy * side + 0.1, W = Math.max(24, 20 * V.size * 0.8); let dx = clamp(inx - V.x, -m, m), lo = W, hi = WORLD_W - W; const g = GA[V.k]; if (V.y > top - 60 && g.t >= 0 && V.y < top + GATE_H + 80) { lo = g.x - 46; hi = g.x + 46; }
        dx = clamp(V.x + dx, lo, hi) - V.x; if (Math.abs(clamp(V.x, lo, hi) - V.x) > m) dx = V.x < lo ? m * 1.4 : -m * 1.4;
        if (V.dash > 0) { V.dash -= dy; const e = ev('spring')[0]; e.val += L.h * dy; if (V.dash <= 0) V.v = 180; } else if (!inCave()) V.dirt += dy;
        V.x += dx; V.y += dy; V.rot = lerp(V.rot, clamp(dx / dy, -1, 1) * 0.5, Math.min(1, dy * 0.03)); if (V.y > V.topY) V.topY = V.y; while (PATH.length * 6 <= V.y) { PATH.push(V.x); PATHW.push(V.size); }
        if (touchObjs(0) && !V.stall) { V.stall = true; if (V.keep <= 0) return; }
        if (V.y + tipUp() >= top && GA[V.k].t < 0) { V.mode = 1; V.grind = 1; V.mt = 0; V.dash = 0; hit(7, 3, 0.05); sfx('clang', 1, 0.7); debris(V.k, V.x, top, 12, 200, true); for (const e of ev('powder')) { const d = Math.min(RUN.gateHp, gateHpOf(RUN.gate) * bv(e) / 100); RUN.gateHp -= d; e.n++; e.won = Math.round(Math.min(100, bv(e))); e.val += d * (V.bo ? 1 / C0.be : 1); show(e, '쾅!'); ring(V.x, top, 130, 0xffc860, 0.4); sparks(V.x, top, 50, 560, 0xffa040); hit(14, 6, 0.1); blink(0.4, 0xffd090); sfx('bomb', 1, 0.8); pop('폭약 -' + e.won + '%', 108, PF.H * 0.3, 1, ORANGE, 1.1, 2); } return; }
        if (V.y >= top + GATE_H) { V.k++; if (LY.length < V.k + 2) addLayer(); V.name = stratumOf(V.k).name; V.nameT = V.rush ? 9 : -2.2; return; }
    }
}
function powerGone() {
    V.P = 0; for (const e of ev('devil')) if (!e.done) { const win = Math.random() < 0.5 && e.n < 8; if (win) { e.n++; feed(e, Math.min(120, bv(e)), V.x, V.y + 20); V.disp = V.P; show(e, '성공!'); pop('주사위 ' + (4 + rndi(3)) + '! 부활!', 108, PF.H * 0.3, 1, 0xe8a0ff, 1.2, 2); sfx('comboB', 1, 1); sfx('thud', 1, 1); blink(0.35, 0xd090ff); punch(0.07); hit(10, 5, 0.1); ring(V.x, V.y - 60, 140, 0xd090ff, 0.5); V.mode = V.grind > 0 ? 1 : 0; return; } e.done = true; show(e, '꽝'); pop('주사위 1... 꽝', 108, PF.H * 0.36, 1, 0xa890b0, 1, 1); } for (const e of ev('tank')) if (!e.done) { e.done = true; e.n++; feed(e, Math.min(150, bv(e)), V.x, V.y + 20); show(e, '비상!'); pop('비상 연료!', 108, PF.H * 0.3, 1, ORANGE, 1, 2); sfx('overA', 0.8, 1); ring(V.x, V.y - 60, 80, 0xffa040, 0.4); V.mode = V.grind > 0 ? 1 : 0; return; } fizzle();
}
function fizzle() { V.mode = 3; V.mt = 0; V.jet = 0; sfx('out', 0.8, 1); V.bo = false; dust(V.x, V.y - 100, 12, 70, 0x9a8a90); pop('연료가 바닥났다', 108, PF.H * 0.30, 1, CREAM, 0.9, 1); }
function updateFly(rdt) {
    V.t += rdt; V.mt += rdt; V.nameT += rdt; V.overT = Math.max(0, V.overT - rdt); V.oreT -= rdt; V.cs = Math.max(0, V.cs - rdt * 5); V.hurt = Math.max(0, V.hurt - rdt * 4);
    for (const e of EQ) { e.fl = Math.max(0, e.fl - rdt * 2.2); e.msgT = Math.max(0, e.msgT - rdt); } for (const z of ZAPS) z.t += rdt; ZAPS = ZAPS.filter(z => z.t < 0.22); for (const s of SPOTS) s.t += rdt; SPOTS = SPOTS.filter(s => s.t < s.m);
    V.slow = lerp(V.slow, 1, Math.min(1, rdt * 5)); const dt = rdt * V.slow; V.boT += rdt; for (let j = G0; j < GA.length; j++) if (GA[j].t >= 0) GA[j].t += dt; if (V.mode < 4) moveMons(dt); if (V.mode < 2 && !DEMO && !V.rush) { stepBoost(); stepSize(dt); }
    if (V.mode === 0) {
        for (const w of V.waves) { const r0 = w.r; w.r = Math.min(w.R, w.r + 300 * dt); for (const o of LY[w.by].objs) if (o.alive && o.y > w.y - w.R - 40 && o.y < w.y + w.R + 40) { const d = Math.hypot(o.x - w.x, o.y - w.y) - o.r * 0.5; if (d <= w.r && d > r0 - 20) { w.n++; breakObj(o, w.by, w.e, 'ring'); } } } V.waves = V.waves.filter(w => w.r < w.R);
        if (V.rush) { /* 이미 뚫은 지층: 연료 없이 질주 */
            V.v = lerp(V.v, 1250, Math.min(1, dt * 3)); V.stall = false; V.gr = null; flyStep(dt); V.spin += rdt * 24; V.jet = 1.9; V.load = 1; V.disp = V.P; hit(2, 0.6, 0); for (let i = 0; i < 5; i++) grain(0, V.x + rnd(-160, 160), V.y + rnd(-100, 330), 0, -rnd(300, 600), rnd(0.1, 0.22), rnd(1, 3), 0xfff3c0, 0);
            if (V.y >= BASE[V.g0] + 10) { V.rush = false; V.v = 260; V.t = 0; V.tx = V.x; V.jet = 1; hit(9, 4, 0.05); blink(0.2, 0xfff0c0); sfx('gate', 0.6, 1.3); V.dirt = 0; }
        } else {
        V.free = Math.max(0, V.free - dt); V.comboT -= dt; V.hole = Math.max(0, (V.hole || 0) - dt); if (V.ct > 0 && !V.stall) { V.ct -= dt; if (V.ct <= 0) { V.cn = 0; V.ctier = 0; } } if (!DEMO) { burn(dt); if (V.P <= 0) { powerGone(); if (V.mode !== 0) { syncMask(); return; } } V.stall = touchObjs(dt); if (V.stall) grindFx(dt); else V.gr = null; }
        /* 너무 빠르면 눈이 못 따라가니, 넘치는 속도는 연료를 아끼는 쪽으로 돌린다 */
        const full = SPEED * C0.spd * (V.bo ? C0.be : 1), vm = Math.min(VMAX, full); V.thrift = V.stall ? 1 : vm / full; if (!DEMO && !V.stall) { const c = hNow() * SPEED * dt; for (const e of EQ) if (PARTS[e.id].k === 'sp') e.val += c * e.v / 100 / C0.spd; if (V.bo) for (const q of V.bs) q[0].val += c * (C0.be - 1) * q[1]; }
        const want = V.dash > 0 ? 520 : V.stall ? 2 + vm * V.keep : vm * (inCave() && V.y > 30 ? 1.6 : 1); V.v = V.stall && V.dash <= 0 ? want : lerp(V.v, want, Math.min(1, dt * (V.dash > 0 ? 14 : 5))); if (!DEMO) stepParts(dt); flyStep(dt); V.spin += rdt * (V.stall ? 15 : 6 + V.v * 0.02); V.jet = lerp(V.jet, V.dash > 0 ? 1.8 : V.bo ? 1.6 : 0.8, 0.1); V.load = clamp(V.v / 300, 0, 1);
        if (V.bo) { for (let i = 0; i < 3; i++) grain(0, V.x + rnd(-150, 150), V.y + rnd(-60, 260), 0, -rnd(260, 420), rnd(0.12, 0.28), rnd(1, 3), 0xbff0ff, 0); for (let i = 0; i < 2; i++) grain(4, V.x + rnd(-9, 9), V.y - 112, rnd(-30, 30), -rnd(160, 320), rnd(0.25, 0.5), rnd(5, 11), 0x58c8ff, 0); }
        if (V.dash > 0) for (let i = 0; i < 4; i++) grain(0, V.x + rnd(-26, 26), V.y - rnd(20, 110), 0, -rnd(200, 420), rnd(0.15, 0.3), 2, 0xfff3b0, 0);
        }
        while (V.dirt > 6) { V.dirt -= 6; const a = rnd(-1, 1); if (Math.random() < 0.8) grain(0, V.x + a * 20, V.y - Math.abs(a) * 26 + 3, a * rnd(40, 150), rnd(20, 110) + 40, rnd(0.25, 0.6), rnd(1, 4), CHIPC[V.k % 6][rndi(3)], 700); if (Math.random() < 0.25) { const p = grain(1, V.x + a * 20, V.y - 6, a * rnd(60, 190), rnd(60, 160) + 40, rnd(0.4, 0.8), 1, WHITE, 700); p.n = 'chip' + (V.k % 6) + rndi(4); } if (V.size > 1.2 && Math.random() < 0.6) for (const sx of [-1, 1]) grain(0, V.x + sx * 21 * V.size, V.y - 30, sx * rnd(20, 90), rnd(-20, 80), rnd(0.25, 0.5), rnd(1, 3), CHIPC[V.k % 6][1 + rndi(2)], 600); }
    }
    else if (V.mode === 1) {
        const top = BASE[V.k] + LEN, D = hNow() * SPEED * dt, G = Math.pow(V.size, 1.2) * (V.bo ? C0.be : 1); V.y = top - tipUp(); V.thrift = 1; burn(dt); RUN.gateHp -= D * G; if (V.bo) for (const q of V.bs) q[0].val += D * (C0.be - 1) * q[1]; for (const q of sizers()) q[0].val += D * (G - 1) * 0.3; V.spin += rdt * 16; V.jet = 1.3; V.load = 1; V.rot = lerp(V.rot, 0, 0.2); V.x += rnd(-0.6, 0.6); hit(2.4, 0.8, 0); if (Math.random() < 0.85) sparks(V.x + rnd(-14, 14), top - 2, 4, 400, 0xffc050); if (Math.random() < 0.4) debris(V.k, V.x + rnd(-16, 16), top, 1, 190, false);
        if (RUN.gateHp <= 0) { V.mode = 0; smashGate(); } else if (V.P <= 0) powerGone();
    }
    else if (V.mode === 3) { V.grind = 0; if (Math.random() < 0.3) dust(V.x, V.y - 100, 1, 30, 0x9a8a90); V.rot = lerp(V.rot, 0, 0.05); V.y -= V.mt * V.mt * 40 * rdt; if (V.mt > 0.62) { V.mode = 4; V.mt = 0; V.y0 = V.y; V.fallT = clamp(0.4 + Math.sqrt(Math.max(1, V.y)) * 0.013, 0.5, 1.7); } }
    else if (V.mode === 4) { const u = clamp(V.mt / V.fallT, 0, 1); V.y = lerp(V.y0, -12, Math.pow(u, 1.9)); V.x = lerp(V.x, V.y < 60 ? MID : pathAt(V.y - 40), 0.35); V.rot = Math.sin(V.mt * 13) * 0.06; if (Math.random() < 0.6) sparks(V.x + (Math.random() < 0.5 ? -23 : 23), V.y - rnd(30, 80), 1, 160, 0xffb050); if (u >= 1) { V.mode = 5; V.mt = 0; V.y = -12; V.rot = 0; hit(11, 3, 0.05); dust(MID, -108, 30, 190, WHITE); sfx('land', 1, 1); sfx('thud', 1, 0.7); punch(0.06); PF.duck(0.6); } }
    else if (V.mode === 6) { V.v = lerp(V.v, 560, rdt); V.y += V.v * rdt; V.jet = 1.6; V.spin += rdt * 12; V.x = lerp(V.x, GA[V.k] && GA[V.k].t >= 0 ? GA[V.k].x : V.x, 0.05); while (PATH.length * 6 <= V.y) { PATH.push(V.x); PATHW.push(V.size); } V.topY = V.y; if (LY.length < layerAt(V.y) + 2) addLayer(); }
    if (V.jet > 0.1 && V.mode !== 5) { const c = Math.cos(V.rot), s = Math.sin(V.rot), col = LOOK.curse ? 0x9a5bc0 : LOOK.volt ? 0x58a8ea : 0xf0802a; for (let i = 0; i < 1 + V.jet; i++) grain(4, V.x - s * 112 + rnd(-7, 7), V.y - c * 112, rnd(-26, 26), -rnd(60, 190), rnd(0.2, 0.5), rnd(2, 6) * V.jet, V.bo ? 0x58c8ff : col, 0); if (Math.random() < 0.25) dust(V.x - s * 130, V.y - c * 130, 1, 26, 0x8a7a80); }
    if (!DEMO && V.bo && V.mode < 2) punch(0.022 + 0.008 * Math.sin(V.t * 12.566)); if (V.mode < 3) carve(); syncMask(); V.disp = V.P > V.disp ? V.P : lerp(V.disp, V.P, Math.min(1, rdt * 14)); if (Math.abs(V.disp - V.P) < V.peak * 0.002) V.disp = V.P;
    V.cx = lerp(V.cx, clamp(V.x - PF.VW / 2, 0, WORLD_W - PF.VW), Math.min(1, rdt * 6)); PF.cx = Math.round(V.cx); if (DEMO) return;
    PF.loop('drill', V.mode < 2 ? 0.22 + V.load * 0.16 : 0, V.mode === 1 ? 0.72 + 0.1 * Math.sin(V.t * 40) : (V.bo ? 1.25 : 0.85) + V.load * 0.5); PF.loop('jet', V.mode < 2 || V.mode === 6 ? 0.2 + V.jet * 0.12 : 0, 0.8 + V.jet * 0.25); PF.loop('grind', V.mode === 1 || (V.mode === 0 && V.stall) ? 0.5 : 0, V.gr ? 0.75 + (V.gr.g || 0) * 0.7 : 0.9 + 0.15 * Math.sin(V.t * 23)); PF.loop('wind', V.mode === 4 ? 0.5 * clamp(V.mt / V.fallT, 0, 1) : 0, 1);
}
function bolt(x0, y0, x1, y1, seed, c, w) { const n = Math.max(3, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 14)); let px = x0, py = y0; for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : 12, nx = lerp(x0, x1, u) + (wave(seed + i * 7) - 0.5) * j, ny = lerp(y0, y1, u) + (wave(seed + i * 13) - 0.5) * j; PF.bit((px + nx) / 2, (py + ny) / 2, Math.hypot(nx - px, ny - py) + 1, w, Math.atan2(ny - py, nx - px), c, 1); px = nx; py = ny; } }
function drawWorld() {
    PF.view(1.5); PF.cx = Math.round(V.cx); const H = PF.VH, cam = camOf(), j0 = layerAt(Math.max(0, cam)); while (LY.length <= j0 + 1) addLayer(); const edge = BASE[j0] + LY[j0].len + GATE_H / 2, K = V.k % 6;
    PF.begin(0); PF.ground(cam, V.x, V.y, j0 % 6, (j0 + 1) % 6, edge, V.y - 200, V.mode < 3 ? 1 : 0.25, V.t); if (cam < 0) drawPad(H + cam); drawGrains(cam, 2, 2);
    for (let by = j0; by < Math.min(LY.length, j0 + 2); by++) {
        const L = LY[by], b = BASE[by], k = by % 6;
        for (const o of L.objs) { if (!o.alive) continue; const y = H - (b + o.y - cam); if (y < -50 || y > H + 50 || o.x < PF.cx - 80 || o.x > PF.cx + PF.VW + 80) continue; const x = Math.round(o.x), yy = Math.round(y);
            if (o.t === O_ROCK) { const z = Math.min(2, o.m), g = o.g || 0, me = o.melt > 0, on = V.gr === o || (g > 0 && V.stall && Math.abs(o.x - V.x) < 90), q = (me ? 0.75 + o.melt * 0.7 : 1 - g * 0.16) * (o.m === 3 ? 1.42 : 1), j = me || on ? 1 + g * 1.6 : 0, rx = x + rnd(-j, j), ry = yy + rnd(-j, j); PF.sprx('st' + k + z + o.v, rx, ry, 0, q, q, me ? 0xff8038 : WHITE, 1);
                if (me) { PF.glow(true); PF.sprx('glow', x, yy, 0, o.r / 22, o.r / 22, 0xff8030, 0.9); PF.glow(false); }
                if (o.ring && !me) { const p = 0.55 + 0.45 * Math.sin(clockT * 4 + o.ph * 9); PF.glow(true); for (let c = 0; c < 4; c++) { let a = c * 1.57 + o.ph * 6, px = rx, py = ry; for (let s = 0; s < 3; s++) { a += (wave(c * 7 + s * 3 + o.ph * 50) - 0.5) * 1.4; const l = o.r * 0.27, nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l; PF.bit((px + nx) / 2, (py + ny) / 2, l + 1, 2, a, 0x8fe8ff, p); px = nx; py = ny; } } PF.glow(false); }
                if (g > 0.08) for (let c = 0; c < Math.min(7, 2 + Math.floor(g * 7)); c++) { let a = c * 2.4 + o.ph * 6, px = rx, py = ry; const n = 3, len = o.r * (0.35 + g * 0.55) / n; for (let s = 0; s < n; s++) { a += (wave(c * 7 + s * 3 + o.ph * 50) - 0.5) * 1.3; const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; PF.bit((px + nx) / 2, (py + ny) / 2, len + 1, g > 0.5 ? 2 : 1, a, 0x1a1016, 1); px = nx; py = ny; } } }
            else if (o.t === O_ORE || o.t === O_GEM) PF.sprx((o.t === O_GEM ? 'gem' : 'ore') + o.v, x, yy, 0, 1, 1, WHITE, 1); else if (o.t === O_CRATE) PF.sprx('crate', x, yy + Math.round(Math.sin(clockT * 3)), Math.sin(clockT * 5) * 0.06, 1, 1, WHITE, 1); else if (o.t === O_CHIME) { const p = 0.5 + 0.5 * Math.sin(clockT * 4 + o.ph * 6); PF.glow(true); PF.sprx('glow', x, yy, 0, 1.3 + p * 0.3, 1.3 + p * 0.3, 0x7fdcff, 0.75); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + clockT * 0.3, R = WAVE * (V.ring || 1); PF.bit(x + Math.cos(a) * R, yy + Math.sin(a) * R, 7, 1, a + 1.571, 0x9fe8ff, 0.3 + p * 0.25); } PF.glow(false); PF.sprx('chime', x, yy, Math.sin(clockT * 3 + o.ph * 9) * 0.05, 1, 1, WHITE, 1); }
            else { const n = o.m < 2 ? 2 : 4, f = Math.floor(clockT * (o.m === 3 ? 12 : 5) + o.ph * 9) % n, off = o.m === 4 ? (o.dir < 0 ? 44 : -44) : 0; PF.sprx(MON_ID[o.m] + f, x + off, yy, 0, o.dir < 0 ? -1 : 1, 1, WHITE, 1); } }
        const gy = Math.round(H - (b + L.len + GATE_H - cam)); if (gy > -60 && gy < H) drawGate(by, gy);
    }
    drawGrains(cam, 0, 1); const sy0 = Math.round(H - (V.y - cam)), sx = V.mode === 1 ? rnd(-1, 1) : 0;
    DS = V.size; if (V.bo && V.mode < 2) { PF.glow(true); PF.sprx('glow', V.x, sy0 + 30 - tipUp() * 0.5, 0, 2 * V.size + 0.2 * Math.sin(clockT * 30), 2 * V.size, 0x58a8ff, 0.55); PF.glow(false); }
    drawShip(LOOK, Math.round(V.x) + sx, sy0, V.rot, 1, V.spin, V.mode === 5 ? 0 : V.jet, V.t); DS = 1; drawGrains(cam, 3, 5);
    PF.glow(true); for (const z of ZAPS) { const s = Math.floor(z.t * 30) * 17 + z.x1; bolt(z.x0, (H - (z.y0 - cam)), z.x1, (H - (z.y1 - cam)), s, 0x58a8ea, 4); bolt(z.x0, (H - (z.y0 - cam)), z.x1, (H - (z.y1 - cam)), s, 0xeaffff, 2); }
    if (V.hole > 0) { const u = V.hole / 0.9; for (let i = 0; i < 60; i++) { const q = (i / 60 + clockT * 1.4) % 1, a = i * 2.4 + q * 5, r = 190 * (1 - q); PF.bit(V.x + Math.cos(a) * r, sy0 + 20 + Math.sin(a) * r, 5 + r * 0.08, 2, a + 1.9, i % 3 ? 0xb070ff : 0xffd070, u * q); } }
    for (const e of ev('magnet')) if (V.mode === 0) { const R = bv(e) + 24 * V.size, u = (clockT * 1.6) % 1; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, q = R * (1 - u * 0.7); PF.bit(V.x + Math.cos(a) * q, sy0 + 26 + Math.sin(a) * q, 5, 1, a + 1.571, 0xf5c84c, 0.5 * u); } } PF.glow(false);
    PF.glow(true); for (const q of V.waves) { const yy = H - (BASE[q.by] + q.y - cam), n = 40, a1 = 1 - q.r / q.R; for (const d of [0, 9]) for (let i = 0; i < n; i++) { const a = i / n * 6.283; PF.bit(q.x + Math.cos(a) * (q.r - d), yy + Math.sin(a) * (q.r - d), q.r * 0.17 + 1, d ? 2 : 4, a + 1.571, d ? 0xf0b0ff : 0xbff4ff, 0.35 + a1 * 0.65); } } PF.glow(false);
    const A = AMB[K], sy = tipSY(); PF.ambient(A[0], A[1], A[2]); PF.cone(V.x, sy, K === 4 ? 1 : 0.42); PF.light(V.x, sy + 8, 110 * V.size, 0.5, 0.42, 0.3);
    if (V.jet > 0.1) { const f = 0.85 + 0.15 * Math.sin(V.t * 47), c = V.bo ? [0.35, 0.75, 1.3] : LOOK.curse ? [0.62, 0.36, 0.9] : LOOK.volt ? [0.3, 0.56, 0.95] : [0.95, 0.55, 0.22]; PF.light(V.x, sy + 120, 96 * V.jet, c[0] * f, c[1] * f, c[2] * f); }
    for (const s of SPOTS) { const u = 1 - s.t / s.m; PF.light(s.x, H - (s.y - cam), s.r, s.c[0] * u, s.c[1] * u, s.c[2] * u); }
}
function drawGate(j, y) {
    const n = 'gate' + (j % 6), both = (k, dx, dy, c) => { PF.spr(k, dx, y + dy, c, 1); PF.spr(k, 216 + dx, y + dy, c, 1); };
    if (GA[j].t < 0) { const f = j === RUN.gate ? RUN.gateHp / gateHpOf(j) : 1, on = V.mode === 1 && V.k === j, dx = on ? rndi(3) - 1 : 0, dy = on ? -rndi(2) : 0; both(n, dx, dy, WHITE); if (f < 0.97) both('crack' + (f < 0.3 ? 3 : f < 0.65 ? 2 : 1), dx, dy, WHITE); return; }
    const o = Math.round(74 * easeOut(GA[j].t * 3)), x = Math.round(GA[j].x); PF.clip(0, y, x - o, 60); both(n, -o, 0, 0xc8c0c4); PF.noclip(); PF.clip(x + o, y, WORLD_W - x - o, 60); both(n, o, 0, 0xc8c0c4); PF.noclip();
}
const fitQ = (id, sz) => { const d = PARTS[id]; return Math.min(1, sz / (Math.max(d.w, d.h) * 10)); };
/* 오른쪽 부품 줄: 일하는 순간 튀어나온다 */
function drawCrew() {
    const n = EQ.length, step = Math.min(19, Math.floor((PF.H - 92) / Math.max(1, n))); EQ.forEach((e, i) => { const y = 32 + i * step + step / 2, x = 205 - e.fl * 6, k = 1 + e.fl * 0.55, sz = Math.min(15, step - 2); PF.nine('slot', x - sz / 2 - 2, y - sz / 2 - 2, sz + 4, sz + 4, WHITE, 0.85); if (e.fl > 0.05) { PF.glow(true); PF.sprx('glow', x, y, 0, 0.5 + e.fl * 0.3, 0.5 + e.fl * 0.3, FCOL[PARTS[e.id].f], e.fl); PF.glow(false); } const q = fitQ(e.id, sz) * k; PF.sprx('q_' + e.id, x, y, 0, q, q, WHITE, 1); if (e.msgT > 0 && e.msg) label(e.msg, x - 13, y - 5, 0, FCOL[PARTS[e.id].f], Math.min(1, e.msgT * 4), 1); });
}
function drawHud() {
    const H = PF.H, d = depthOf(V.y); PF.text(d + 'm', 7, 5, 2, CREAM, 1, 0); label(RUN.gate < GOAL ? '문까지 ' + Math.max(0, stratumOf(RUN.gate).to - d) + 'm' : stratumOf(RUN.gate).name, 8, 25, 0, 0xd8c4c0, 1, 0); drawMap(4, 42, H - 110, d); const cs = 1 + coinPop * 0.35; PF.sprx('coin0', PF.W - 11, 13, 0, cs, cs, WHITE, 1); label('+' + V.money, PF.W - 19, 6, 1, GOLD, 1, 1); if (V.mode < 3) drawCrew();
    if (V.k === RUN.gate && GA[V.k].t < 0) { const top = BASE[V.k] + LEN; if (top - V.y < 260) { const f = clamp(RUN.gateHp / gateHpOf(V.k), 0, 1), y = clamp(toSY(top + GATE_H) - 13, 46, H); PF.nine('slot', 48, y, 120, 10, WHITE, 1); if (f > 0.04) PF.rect(51, y + 3, Math.round(114 * f), 4, 0xe8573c, 1); label('문 ' + fmt(RUN.gateHp), 108, y - 12, 0, CREAM, 1, 0.5); } }
    if (V.rush) { PF.glow(true); for (let i = 0; i < 26; i++) { const q = wave(i * 3.1 + Math.floor(clockT * 12) * 0.37), x = i % 2 ? 216 - q * 70 : q * 70; PF.rect(x, (wave(i * 7.7) * (H + 120) + clockT * 1900) % (H + 120) - 120, 1, 60 + wave(i) * 70, 0xfff0b0, 0.6 * (1 - q * 0.6)); } PF.glow(false); pnlText('뚫어 둔 길 질주', H * 0.22); }
    else if (RUN.tries === 1 && V.mode < 4) { PF.glow(true); const a = 0.13 + 0.07 * Math.sin(clockT * 5); for (let i = 0; i < 7; i++) { PF.rect(i * 3, 0, 3, H, 0xe8402a, a * (1 - i / 7)); PF.rect(213 - i * 3, 0, 3, H, 0xe8402a, a * (1 - i / 7)); } PF.glow(false); if (V.t < 2.2) PF.textx('마지막 발진!', 108, H * 0.3, 1, 2, 0, RED, Math.min(1, (2.2 - V.t) * 3)); }
    else if (V.t < 2.6 && RUN.gate < GOAL && V.mode < 3) { const a = Math.min(1, V.t * 5, (2.6 - V.t) * 3); PF.nine('pnl', 34, H * 0.25, 148, 42, WHITE, a * 0.9); PF.text((RUN.gate + 1) + '번째 문을 부숴라', 108, H * 0.25 + 7, 1, GOLD, a, 0.5); PF.text('문 ' + GOAL + '개를 다 부수면 지상', 108, H * 0.25 + 24, 0, CREAM, a, 0.5); }
    if (V.nameT > 0 && V.nameT < 1.8 && V.mode < 3 && V.k > G0) { const a = V.nameT < 0.2 ? V.nameT * 5 : V.nameT > 1.4 ? (1.8 - V.nameT) * 2.5 : 1; PF.text(V.name, 108, H * 0.17, 2, CREAM, a, 0.5); }
    if (V.bo && V.mode < 2) { PF.glow(true); for (let i = 0; i < 22; i++) { const q = wave(i * 3.1 + Math.floor(clockT * 9) * 0.37), e = i % 2 ? 1 : 0, x = e ? 216 - q * 46 : q * 46, l = 30 + wave(i) * 60; PF.rect(x, (wave(i * 7.7) * (H + 90) + clockT * 900) % (H + 90) - 90, 1, l, 0x8fd8ff, 0.5 * (1 - q * 0.7)); } const a = 0.16 + 0.08 * Math.sin(clockT * 18); for (let i = 0; i < 6; i++) { PF.rect(i * 3, 0, 3, H, 0x3a9cff, a * (1 - i / 6)); PF.rect(213 - i * 3, 0, 3, H, 0x3a9cff, a * (1 - i / 6)); } PF.glow(false); }
    if (V.cn >= 4 && V.mode < 2) { const c = V.ctier > 0 ? TIER[V.ctier - 1][2] : CREAM, x = 40, y = H * 0.66, k = (1 + Math.min(0.7, V.cn * 0.01)) * (1 + V.cs * 0.45), j = V.ctier * 0.5; PF.textx('' + V.cn, x + rnd(-j, j), y + rnd(-j, j), 3, k, V.cs * 0.12 * (V.cn % 2 ? 1 : -1), c, 1); label('연속 파괴', x, y + 20, 0, c, 1, 0.5); PF.rect(x - 20, y + 32, 40, 2, 0x120d16, 0.8); PF.rect(x - 20, y + 32, 40 * clamp(V.ct / 1.6, 0, 1), 2, c, 1); }
    if (V.mode < 4) {
        const y = H - 44, sc = 1 + (V.stall ? 0.06 * Math.abs(Math.sin(clockT * 20)) : 0) + (V.bo ? 0.05 * Math.sin(clockT * 22) : 0), t = fmt(Math.ceil(V.disp)), c = V.bo ? 0xbff0ff : GOLD, w = PF.width(t, 3), fit = Math.min(1, 120 / Math.max(1, w)), bw = 196, pk = Math.max(V.P0, V.peak), zw = Math.round(bw * Math.min(1, V.bz / 100 * V.P0 / pk)), fw = Math.round(bw * clamp(V.disp / pk, 0, 1)); PF.textx(t, 9 + w * fit * sc / 2, y + 8, 3, sc * fit, 0, c, 1);
        /* 연료 막대. 파란 부분이 부스트 구간 */
        PF.nine('slot', 7, H - 21, bw + 6, 16, WHITE, 1); PF.rect(10, H - 18, zw, 10, 0x1c3a5c, 1); PF.rect(10, H - 18, fw, 10, 0xf0802a, 1); PF.rect(10, H - 18, fw, 3, 0xffc06a, 1); const b = Math.min(fw, zw); PF.rect(10, H - 18, b, 10, V.bo && Math.floor(clockT * 14) % 2 === 0 ? 0xeaffff : 0x4fb4f0, 1); PF.rect(10, H - 18, b, 3, 0xbff0ff, 1); PF.rect(10 + zw, H - 20, 1, 14, 0xeaffff, 1); if (V.front > 0) { const a = Math.round(bw * (1 - V.front / 100) * V.P0 / pk), w2 = Math.max(0, Math.min(fw, Math.round(bw * V.P0 / pk)) - a); if (w2 > 0) { PF.rect(10 + a, H - 18, w2, 10, 0x4fb4f0, 1); PF.rect(10 + a, H - 18, w2, 3, 0xbff0ff, 1); } }
        label(V.bo ? '부스트 중! 속도 ' + n1(C0.be) + '배' : '부스트 ' + Math.round(V.bz) + '%', 207, H - 33, 0, 0xbff0ff, 1, 1); if (V.size > 1.04) label('드릴 ' + Math.round(V.size * 100) + '%', 207, H - 44, 0, 0xd6dee2, 1, 1);
    }
}


function pnlText(t, y) { const w = PF.width(t, 1) + 24; PF.nine('pnl', 108 - w / 2, y, w, 24, WHITE, 0.9); PF.text(t, 108, y + 5, 1, GOLD, 1, 0.5); }
/* 세로 지도: 마을에서 지상까지 */
function drawMap(x, y, h, d) {
    const top = stratumOf(GOAL - 1).to, Y = m => Math.round(y + 12 + (h - 12) * (1 - clamp(m / top, 0, 1))); PF.nine('slot', x, y + 8, 9, h - 4, WHITE, 0.9); PF.rect(x + 3, Y(d), 3, Math.max(0, y + h - Y(d)), 0xf0802a, 1); PF.glow(true); PF.sprx('glow', x + 4, y + 4, 0, 0.5, 0.5, 0xffe070, 0.9); PF.glow(false); PF.rect(x + 1, y + 1, 7, 7, 0xffe070, 1); PF.rect(x + 2, y, 5, 9, 0xffe070, 1); label('지상', x + 12, y, 0, 0xffe9a0, 1, 0);
    for (let k = 0; k < GOAL; k++) { const gy = Y(stratumOf(k).to), br = k < RUN.gate; if (br) { PF.rect(x - 1, gy, 3, 3, 0x6b5a68, 1); PF.rect(x + 7, gy, 3, 3, 0x6b5a68, 1); } else { PF.rect(x - 1, gy - 1, 11, 5, 0x120d16, 1); PF.rect(x, gy, 9, 3, k === RUN.gate ? 0xf5c042 : 0xa0763a, 1); } if (k < GOAL - 1) label('문 ' + (k + 1), x + 12, gy - 4, 0, br ? 0x7a6a78 : k === RUN.gate ? GOLD : 0xb8a8a0, 1, 0); }
    if (BEST > 0 && BEST < top && BEST > d) PF.rect(x - 1, Y(BEST), 11, 1, 0x8fd8ff, 1); PF.rect(x - 1, Y(d) - 2, 11, 5, 0x120d16, 1); PF.rect(x, Y(d) - 1, 9, 3, WHITE, 1);
}
/* 멈춤 화면: 어디로 갈지, 뭘 켤지 */
