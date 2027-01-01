
"use strict";
/* 조립장 */
let HOT = [];
let press = '';
function popPart(uid) { PT['u' + uid] = clockT; }
function popOf(uid) { const t0 = PT['u' + uid]; if (t0 === undefined)
    return 1; const u = (clockT - t0) / 0.24; return u < 1 ? 1 + 0.4 * Math.sin(u * 3.14159) * (1 - u * 0.4) : 1; }
let SP = [];
function burst(x, y, n, v, c) { for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28), p = v * rnd(0.3, 1);
    SP.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p, t: 0, c });
} if (SP.length > 240)
    SP.splice(0, SP.length - 240); }
function stepUi(dt) { let j = 0; for (let i = 0; i < SP.length; i++) {
    const p = SP[i];
    p.t += dt * 2.2;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    if (p.t < 1) {
        SP[j] = p;
        j++;
    }
} if (j < SP.length)
    SP.splice(j, SP.length - j); }
function drawUiSparks() { for (const p of SP) {
    const s = p.t < 0.5 ? 2 : 1;
    PF.rect(Math.round(p.x), Math.round(p.y), s, s, p.t < 0.25 ? 0xfff8dc : p.c, 1);
} }
function hotAt(x, y) { for (let i = HOT.length - 1; i >= 0; i--) {
    const h = HOT[i];
    if (x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h)
        return h.on ? h.id : '!' + h.id;
} return ''; }
function frame(x, y, w, h, c) { PF.rect(x + 2, y, w - 4, 1, c, 1); PF.rect(x + 2, y + h - 1, w - 4, 1, c, 1); PF.rect(x, y + 2, 1, h - 4, c, 1); PF.rect(x + w - 1, y + 2, 1, h - 4, c, 1); PF.rect(x + 1, y + 1, 1, 1, c, 1); PF.rect(x + w - 2, y + 1, 1, 1, c, 1); PF.rect(x + 1, y + h - 2, 1, 1, c, 1); PF.rect(x + w - 2, y + h - 2, 1, 1, c, 1); }

const CELL = 20, LVC = [0, 0, 0x6cc0ee, 0xf5c042];
/* 좋은 등급은 뒤집힌 채로 나와서 한 박자 뜸을 들인다 */
const REV = { hush: 0 };
const revAt = (o, i) => isX(o.id) || PARTS[o.id].r < 3 ? 0.14 + i * 0.07 : PARTS[o.id].r === 3 ? 0.62 + i * 0.1 : 1.35 + i * 0.1;
function rays(x, y, r, c, a) { PF.glow(true); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283 + clockT * 0.7, l = r * (i % 2 ? 1 : 0.7); PF.bit(x + Math.cos(q) * l * 0.6, y + Math.sin(q) * l * 0.6, l, 4, q, c, a * (0.5 + 0.3 * Math.sin(clockT * 5 + i))); } PF.sprx('glow', x, y, 0, r / 26, r / 26, c, a); PF.glow(false); }
let BOOMS = [];
function rankShow(r, x, y) { const c = RCOL[r]; BOOMS.push({ x, y, t: 0, r, c }); if (r === 4) { sfx('legend', 1, 1); blink(0.7, 0xfff0b0); hit(18, 9, 0.16); punch(0.11); PF.duck(0.95); PF.buzz(150); burst(x, y, 90, 420, 0xffd860); burst(x, y, 60, 260, 0xfff6d0); coin(x, y, 14, 0, 12, 9); pop('전설!', 108, PF.H * 0.3, 1, GOLD, 2, 3); } else { sfx('rareS', 0.9, 1); blink(0.28, 0xd8a0ff); hit(9, 5, 0.07); punch(0.06); PF.duck(0.5); PF.buzz(50); burst(x, y, 46, 280, 0xd08aff); burst(x, y, 20, 180, WHITE); pop('희귀!', clamp(x, 40, 176), y - 44, 1, 0xe0b0ff, 1.3, 1.6); } }
function drawBooms() { PF.glow(true); for (const b of BOOMS) { const u = b.t / (b.r === 4 ? 1.1 : 0.7), R = (b.r === 4 ? 260 : 110) * easeOut(u); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + b.t, l = R * (i % 2 ? 1 : 0.6); PF.bit(b.x + Math.cos(a) * l * 0.5, b.y + Math.sin(a) * l * 0.5, l, (b.r === 4 ? 9 : 5) * (1 - u), a, b.c, 0.7 * (1 - u)); } for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; PF.bit(b.x + Math.cos(a) * R, b.y + Math.sin(a) * R, R * 0.17, 1 + 5 * (1 - u), a + 1.571, b.c, 1 - u); } } PF.glow(false); }
function stepReveal(dt) {
    for (const b of BOOMS) b.t += dt; BOOMS = BOOMS.filter(b => b.t < (b.r === 4 ? 1.1 : 0.7)); REV.hush = 0; if (!R0.shop) return; const y = lay().shop + 30;
    R0.shop.forEach((o, i) => { if (o.rv || o.sold) return; const r = isX(o.id) ? 1 : PARTS[o.id].r; if (r === 4) { REV.hush = 1; if (!o.rise && S.t > 0.3) { o.rise = true; sfx('rise', 0.9, 1); } hit(0.5 + S.t * 1.5, 0.3, 0); } if (S.t < revAt(o, i)) return; o.rv = true; const x = cardX(i) + 34; if (r >= 3) rankShow(r, x, y); else if (r === 2) { sfx('ore', 0.3, 0.887 * (1 + i * 0.12)); burst(x, y, 14, 130, 0x80ccff); } else sfx('pick', 0.3, 1 + i * 0.12); });
}
const D = { on: false }, S = { sel: 0, selShop: -1, rot: 0, t: 0, dispP: 0, dispM: 0, punch: 0, shakeId: '', shakeT: 0, msg: '', msgT: 0, spin: 0, moneyShown: 0, demoT: 0, demoId: '' }, PT = {};
let CC, EST, EST0 = null, LK, R0, RUNK = 0, PREV = {};
function lay() { const e = PF.H - 404; return { gx: 4, gy: 23 + Math.floor(e * 0.1), px: 169, strip: 206 + Math.floor(e * 0.2), store: 220 + Math.floor(e * 0.35), info: 246 + Math.floor(e * 0.5), shop: 311 + Math.floor(e * 0.7), btn: 376 + Math.floor(e * 0.9) }; }
function refresh() { const od = CC ? CC.duos.map(d => d.q.name) : [], of = CC ? CC.eq.filter(e => e.full).map(e => e.uid) : []; CC = calc(R0); EST = estimate(R0, CC); LK = lookOf(R0); PREV = {}; NEWD = CC.duos.filter(d => od.indexOf(d.q.name) < 0); NEWF = CC.eq.filter(e => e.full && e.ss.length > 0 && of.indexOf(e.uid) < 0); }
let NEWD = [], NEWF = [];
function say(m) { S.msg = m; S.msgT = 1.8; }
function deny(id, m) { S.shakeId = id; S.shakeT = 0.3; say(m); sfx('deny', 0.6, 1); }
function button(id, x, y, w, h, st, on) { const dn = press === id && on, dy = dn ? 1 : 0, dx = S.shakeId === id && S.shakeT > 0 ? Math.round(Math.sin(S.shakeT * 60) * 2) : 0; HOT.push({ id, x, y, w, h, on }); PF.nine(on ? (dn && st === 'btn' ? 'btnd' : st) : 'btng', x + dx, y + dy, w, h, WHITE, on ? 1 : 0.65); return dy; }
function partOf(uid) { return R0.ship.concat(R0.store).find(p => p.uid === uid); }
const onShip = uid => R0.ship.some(p => p.uid === uid);
/* 부품 그림. sz 는 한 칸의 도트(20 또는 더 작게) */
function drawPart(id, lv, rot, cx, cy, sz, sc, a, c) {
    const k = sz / 20 * sc, w = wOf(id, rot) * sz * sc, h = hOf2(id, rot) * sz * sc;
    if (isX(id)) { for (const q of cellsOf(id, rot)) { const x = cx - w / 2 + (q[0] + 0.5) * sz * sc, y = cy - h / 2 + (q[1] + 0.5) * sz * sc; PF.sprx('cell', x, y, 0, k, k, WHITE, a); PF.rect(x - 9 * k, y - 9 * k, 18 * k, 18 * k, 0x9cd68a, 0.45 * a); PF.rect(x - 5 * k, y - 1, 10 * k, 2, 0xe8ffe0, 0.8 * a); PF.rect(x - 1, y - 5 * k, 2, 10 * k, 0xe8ffe0, 0.8 * a); } return; }
    const big = k > 0.42; PF.sprx((big ? 'p_' : 'q_') + id, cx, cy, rot * 1.5707963, big ? k : k * 2, big ? k : k * 2, c, a); if (lv > 1 && big) edge(id, rot, cx - w / 2, cy - h / 2, sz * sc, LVC[lv], a, 2);
}
/* 모양을 따라 테두리를 두른다 */
function edge(id, rot, x0, y0, s, c, a, t) { const q = cellsOf(id, rot), has = (x, y) => q.some(p => p[0] === x && p[1] === y); for (const p of q) { const x = x0 + p[0] * s, y = y0 + p[1] * s; if (!has(p[0], p[1] - 1)) PF.rect(x, y, s, t, c, a); if (!has(p[0], p[1] + 1)) PF.rect(x, y + s - t, s, t, c, a); if (!has(p[0] - 1, p[1])) PF.rect(x, y, t, s, c, a); if (!has(p[0] + 1, p[1])) PF.rect(x + s - t, y, t, s, c, a); } }
/* 별 하나. on 켜짐 */
function star(x, y, st, on, a, big) { const k = (on ? 1 : 0.9) * (big || 1); if (on) { PF.glow(true); PF.sprx('glow', x, y, 0, 0.42, 0.42, FCOL[st], 0.7 * a); PF.glow(false); } PF.sprx(on ? 'star1' : 'star0', x, y, 0, k, k, FCOL[st], a); }
function still() { PF.band(0, 1000); for (const c of [[20, 230, 34, 20], [190, 330, 40, 24], [150, 470, 30, 17], [40, 560, 44, 22], [200, 600, 26, 18]]) PF.stamp(c[0], c[1], c[2], c[3]); }
function loopsOff() { for (const n of ['drill', 'jet', 'grind', 'wind']) PF.loop(n, 0, 1); }
function enterShop(keep) { SCR = 'shop'; PF.view(1); still(); S.t = 0; S.sel = 0; S.selShop = -1; refresh(); S.dispP = EST.m; S.moneyShown = R0.money; D.on = false; if (!keep) openShop(R0); RUNK = R0.gate % 6; loopsOff(); saveRun(); }
function afterChange() { const old = EST.m; refresh(); if (EST.m !== old) { S.punch = 1; const d = EST.m - old; pop((d > 0 ? '+' : '') + d + 'm', 184, lay().gy + 96, 1, d > 0 ? GREEN : RED, 1.1, 1); sfx(d > 0 ? 'tick' : 'drop', 0.4, d > 0 ? 1.3 : 0.8); } for (const o of R0.shop) if (!o.sold) o.fit = fits(R0, o.id); for (const d of NEWD) { const a = partOf(d.u[0]), b = partOf(d.u[1]); if (!a || !b) continue; const p = centerOf(a), q = centerOf(b), x = clamp((p[0] + q[0]) / 2, 60, 150), y = (p[1] + q[1]) / 2; burst(x, y, 50, 240, 0xfff0a0); BOOMS.push({ x, y, t: 0, r: 3, c: 0xffd860 }); punch(0.05); sfx('comboA', 0.8, 1); pop('짝! ' + d.q.name, x, y - 14, 1, GOLD, 1.8, 1.2); sfx('relic', 0.9, 1.2); hit(5, 2, 0.05); } for (const e of NEWF) { const a = partOf(e.uid); if (!a) continue; const p = centerOf(a); burst(p[0], p[1], 34, 200, FCOL[PARTS[a.id].f]); punch(0.03); hit(3, 1, 0); pop('별 완성! ' + n1(e.mul) + '배', clamp(p[0], 50, 150), p[1] - 4, 1, CREAM, 1.5, 1); sfx('merge', 0.6, 1.5); }
    doMerge(); saveRun(); }
function doMerge() { const m = mergeAll(R0); if (m.length === 0) return; for (const p of m) { popPart(p.uid); const q = centerOf(p); burst(q[0], q[1], 22, 150, GOLD); pop('합체 +' + (p.lv - 1), q[0], q[1] - 16, 1, LVC[p.lv], 1.3, 1.1); } sfx('merge', 1, 1); sfx('thud', 0.8, 1); hit(8, 4, 0.08); punch(0.05); blink(0.18, 0xffe0a0); PF.duck(0.4); refresh(); S.punch = 1; }
function slotW() { return R0.storeMax > 5 ? Math.floor(130 / R0.storeMax) : 25; }
function centerOf(p) { const L = lay(); if (onShip(p.uid)) return [L.gx + (p.x + wOf(p.id, p.rot) / 2) * CELL, L.gy + (p.y + hOf2(p.id, p.rot) / 2) * CELL]; const i = R0.store.findIndex(q => q.uid === p.uid), w = slotW(); return [6 + Math.max(0, i) * (w + 1) + w / 2, L.store + 11]; }
/* (id,rot)를 (gx,gy)에 놓으면 밀려나는 부품들을 창고로 */
function putCells(id, rot, gx, gy) { addCells(R0, id, rot, gx, gy); const L = lay(); for (const c of cellsOf(id, rot)) burst(L.gx + (gx + c[0]) * CELL + 10, L.gy + (gy + c[1]) * CELL + 10, 10, 130, 0x9cd68a); sfx('weld', 0.8, 1); hit(3, 1, 0); }
function buy(i, gx, gy, rot) {
    if (!R0.shop[i]) return;
    const o = R0.shop[i], c = priceOf(o.id); if (o.sold) return; if (R0.money < c) { deny('card' + i, '돈이 모자람'); return; }
    if (gx > -50) { if (isX(o.id)) putCells(o.id, rot, gx, gy); else { const p = mkPart(R0, o.id, 1); p.x = gx; p.y = gy; p.rot = rot; R0.ship.push(p); popPart(p.uid); S.sel = p.uid; } }
    else { const p = gain(R0, o.id); if (!p) { deny('card' + i, '놓을 자리가 없음'); return; } p.paid = c; popPart(p.uid); S.sel = p.uid; if (isX(o.id)) say('창고에서 끌어다 붙이기'); }
    R0.money -= c; o.sold = true; S.selShop = -1; HINTS = Math.max(HINTS, 1); sfx('buy', 0.7, 1); if (!isX(o.id) && PARTS[o.id].r >= 3) { sfx('comboB', 0.7, 1); punch(0.04); hit(6, 3, 0.04); } afterChange(); const q = partOf(S.sel); if (q) { const e = centerOf(q); burst(e[0], e[1], 12, 110, GOLD); }
}
function rotateSel() {
    if (S.selShop >= 0) { const o = R0.shop[S.selShop]; o.rot = (o.rot + 1) % rotsOf(o.id); sfx('rotate', 0.6, 1); return; } const p = partOf(S.sel); if (!p) return; if (!onShip(p.uid)) { p.rot = (p.rot + 1) % rotsOf(p.id); sfx('rotate', 0.6, 1); popPart(p.uid); return; }
    /* 어디든 제자리에서 돈다. 삐져나오면 표시만 하고 발진을 막는다 */
    const r = (p.rot + 1) % 4, off = (k, f) => Math.floor((f(p.id, 0) - f(p.id, k)) / 2), x = p.x - off(p.rot, wOf) + off(r, wOf), y = p.y - off(p.rot, hOf2) + off(r, hOf2); p.rot = r; p.x = clamp(x, 1 - wOf(p.id, r), GW - 1); p.y = clamp(y, 1 - hOf2(p.id, r), GH - 1); toTop(p); popPart(p.uid); sfx('rotate', 0.6, 1); afterChange();
}
function toTop(p) { const i = R0.ship.indexOf(p); if (i >= 0) { R0.ship.splice(i, 1); R0.ship.push(p); } }
const messy = () => R0.ship.some(p => p.bad);
function sellSel(uid) { const p = partOf(uid); if (!p) return; if (R0.ship.length <= 1 && onShip(uid)) { deny('sell', '마지막 부품은 못 팖'); return; } const m = sellPrice(R0, p), q = centerOf(p); dropPart(R0, uid); R0.money += m; coin(q[0], q[1], 5, m, 12, 9); S.sel = 0; sfx('sell', 0.7, 1); afterChange(); }
/* ---------- 손가락 ---------- */
const cardX = i => 5 + i * 69;
function shopDown(x, y) {
    const L = lay(), gx = Math.floor((x - L.gx) / CELL), gy = Math.floor((y - L.gy) / CELL); Object.assign(D, { on: false, sx: x, sy: y, x, y, moved: false, gx: -99, gy: -1, ok: 0 }); const take = (p, from) => Object.assign(D, { on: true, from, uid: p.uid, id: p.id, lv: p.lv, rot: p.rot });
    if (y < L.store - 2) for (let i = R0.ship.length - 1; i >= 0; i--) { const p = R0.ship[i]; if (cellsOf(p.id, p.rot).some(c => p.x + c[0] === gx && p.y + c[1] === gy)) { take(p, 'ship'); return; } } const w = slotW(); if (y >= L.store && y < L.store + 23 && x >= 6) { const i = Math.floor((x - 6) / (w + 1)); if (i < R0.store.length) { take(R0.store[i], 'store'); return; } }
    if (y >= L.shop && y < L.shop + 64) { const i = Math.floor((x - 5) / 69); if (i >= 0 && i < 3 && !R0.shop[i].sold && !R0.shop[i].rv) { S.t = Math.max(S.t, 1.6); return; } if (i >= 0 && i < 3 && !R0.shop[i].sold) Object.assign(D, { on: true, from: 'shop', idx: i, uid: -5, id: R0.shop[i].id, lv: 1, rot: R0.shop[i].rot }); }
}
function aim(x, y) { const L = lay(), w = wOf(D.id, D.rot), h = hOf2(D.id, D.rot), gx = Math.round((x - w * CELL / 2 - L.gx) / CELL), gy = Math.round((y - 18 - h * CELL / 2 - L.gy) / CELL); if (y > L.store + 4 || x > L.px + 6) return [gx, gy, 0]; const ok = spotOk(R0, D.id, D.rot, gx, gy, D.uid); if (ok === 2) return [gx, gy, 2]; if (isX(D.id)) return [gx, gy, 0]; return [gx, gy, cellsOf(D.id, D.rot).some(c => inGrid(gx + c[0], gy + c[1]) && R0.cells[gy + c[1]][gx + c[0]]) ? 1 : 0]; }
function shopMove(x, y) {
    D.x = x; D.y = y; if (!D.on) return; if (!D.moved && Math.abs(x - D.sx) + Math.abs(y - D.sy) > 5) { D.moved = true; sfx('pick', 0.5, 1); S.sel = D.uid > 0 ? D.uid : 0; S.selShop = D.from === 'shop' ? D.idx : -1; } if (!D.moved) return;
    const a = aim(x, y); if (a[2] > 0 && (a[0] !== D.gx || a[1] !== D.gy)) sfx('tick', 0.16, 1.6); D.ok = a[2]; D.gx = a[2] > 0 ? a[0] : -99; D.gy = a[1];
}
/* 지금 들고 있거나 고른 부품을 달면 어디까지 갈지 */
function trial(id, lv, uid, rot, gx, gy) {
    const key = [id, lv, uid, rot, gx, gy].join(); if (PREV[key] !== undefined) return PREV[key]; let r = null;
    if (!isX(id)) { const keep = R0.ship.slice(), p = { id, lv, uid: uid > 0 ? uid : -7, paid: 0, x: gx, y: gy, rot }; R0.ship = keep.filter(q => q.uid !== uid); if (gx > -50) R0.ship.push(p); else { const old = R0.ship.find(q => q.id === id && q.lv === lv && lv < 3); if (old) R0.ship = R0.ship.map(q => q === old ? Object.assign({}, q, { lv: q.lv + 1 }) : q); else if (!autoSpot(R0, p)) { R0.ship = keep; goodParts(R0); PREV[key] = null; return null; } } const c = calc(R0); r = estimate(R0, c); r.c = c; R0.ship = keep; goodParts(R0); } PREV[key] = r; return r;
}
function shopUp(x, y) {
    if (!D.on) return; D.on = false; const L = lay();
    if (!D.moved) { S.demoT = 0; if (D.from === 'shop') { if (S.selShop === D.idx) buy(D.idx, -99, 0, 0); else { S.selShop = D.idx; S.sel = 0; sfx('tick', 0.4, 1); } } else if (S.sel === D.uid) rotateSel(); else { S.sel = D.uid; S.selShop = -1; popPart(D.uid); sfx('tick', 0.4, 1); } return; }
    if (D.from === 'shop') { if (D.gx > -50) buy(D.idx, D.gx, D.gy, D.rot); else if (y >= L.store - 4 && y < L.store + 26) { if (R0.store.length < R0.storeMax && R0.money >= priceOf(D.id)) { const p = mkPart(R0, D.id, 1); R0.store.push(p); R0.money -= p.paid; R0.shop[D.idx].sold = true; S.selShop = -1; S.sel = p.uid; popPart(p.uid); sfx('buy', 0.7, 1); afterChange(); } else deny('card' + D.idx, R0.money < priceOf(D.id) ? '돈이 모자람' : '창고가 꽉 참'); } return; }
    const p = partOf(D.uid); if (!p) return; if (y > L.info + 8) { sellSel(D.uid); return; }
    if (D.gx > -50) { if (isX(p.id)) { dropPart(R0, p.uid); S.sel = 0; putCells(p.id, D.rot, D.gx, D.gy); afterChange(); return; } const was = onShip(p.uid); { p.x = D.gx; p.y = D.gy; p.rot = D.rot; if (!was) { dropPart(R0, p.uid); R0.ship.push(p); } else toTop(p); popPart(p.uid); sfx('drop', 0.7, 1); const c = centerOf(p); burst(c[0], c[1], 6 + PARTS[p.id].c.length * 3, 100, CREAM); if (PARTS[p.id].c.length >= 5) { sfx('thud', 0.8, 1.1); hit(4, 1, 0.02); punch(0.02); } afterChange(); } return; }
    if (D.from === 'ship' && y >= L.store - 4 && y < L.store + 24) { if (R0.store.length >= R0.storeMax) { deny('', '창고가 꽉 참'); return; } if (R0.ship.length <= 1) { deny('', '배가 텅 비면 못 날음'); return; } dropPart(R0, p.uid); R0.store.push(p); popPart(p.uid); sfx('drop', 0.6, 0.9); afterChange(); }
}
function shopTap(id) {
    if (id === 'music' || id === 'mute') { if (id === 'music') MUSOFF = !MUSOFF; else { MUTED = !MUTED; PF.mute(MUTED); } saveAll(); return; }
    if (id === 'launch') { if (R0.ship.length === 0) deny('launch', '부품을 하나는 실어야 함'); else if (messy()) { deny('launch', '빗금 친 부품부터 제자리에'); for (const p of R0.ship) if (p.bad) popPart(p.uid); } else startIgnite(); }
    else if (id === 'roll') { if (rollsLeft(R0) <= 0) deny('roll', '새로고침은 상점마다 한 번'); else if (reroll(R0)) { sfx('roll', 0.7, 1); S.selShop = -1; S.t = 0; PREV = {}; saveRun(); } else deny('roll', '돈이 모자람'); }
    else if (id === 'rot') rotateSel(); else if (id === 'sell') sellSel(S.sel); else if (id === 'buy') buy(S.selShop, -99, 0, 0);
}
/* ---------- 그리기 ---------- */
function drawGrid(L) { PF.nine('pnl', L.gx - 4, L.gy - 4, GW * CELL + 8, GH * CELL + 8, WHITE, 1); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const px = L.gx + x * CELL, py = L.gy + y * CELL; if (R0.cells[y][x]) { PF.spr('cell', px, py, WHITE, 1); PF.rect(px + 2, py + 2, 16, 16, 0x9a86a8, 0.16); } else PF.rect(px + 9, py + 9, 2, 2, 0x4a3a48, 1); } }
/* 들고 있는 부품을 반영한 가짜 배로 별을 센다 */
function starView() { const drag = D.on && D.moved; if (!drag || isX(D.id)) return { s: { cells: R0.cells, ship: goodParts(R0) }, hot: drag ? 0 : S.sel, drag }; const ship = R0.ship.filter(p => p.uid !== D.uid); if (D.gx > -50) ship.push({ id: D.id, lv: D.lv, uid: -7, x: D.gx, y: D.gy, rot: D.rot }); const s = { cells: R0.cells, ship: goodParts({ cells: R0.cells, ship }) }; goodParts(R0); return { s, hot: D.gx > -50 ? -7 : -99, drag }; }
function drawStars(L) {
    const q = starView(), o = occMap(q.s), want = q.drag && !isX(D.id) ? D.id : S.selShop >= 0 && !isX(R0.shop[S.selShop].id) ? R0.shop[S.selShop].id : ''; const bl = 0.55 + 0.45 * Math.sin(S.t * 7);
    for (const p of q.s.ship) for (const c of starState(q.s, p, o)) {
        const cx = L.gx + c.x * CELL + 10, cy = L.gy + c.y * CELL + 10, hot = p.uid === q.hot, mx = L.gx + (p.x + wOf(p.id, p.rot) / 2) * CELL, my = L.gy + (p.y + hOf2(p.id, p.rot) / 2) * CELL, ax = Math.sign(Math.round((mx - cx) / 11)), ay = Math.sign(Math.round((my - cy) / 11)), inside = c.x >= 0 && c.y >= 0 && c.x < GW && c.y < GH; if (!inside) continue;
        /* 별은 주인 쪽으로 조금 붙여서 누구 별인지 보이게 */
        const ex = c.x < p.x ? 5 : c.x >= p.x + wOf(p.id, p.rot) ? -5 : 0, ey = c.y < p.y ? 5 : c.y >= p.y + hOf2(p.id, p.rot) ? -5 : 0, x = cx + ex, y = cy + ey;
        const match = want !== ''  && p.uid !== q.hot && !c.on && R0.cells[c.y][c.x] && c.j === -1 && (c.st === 'any' || PARTS[want].f === c.st);
        if (c.on) star(x, y, c.st, true, 1, hot ? 1.15 : 0.95); else if (match) star(x, y, c.st, false, 1, 0.9 + bl * 0.4); else star(x, y, c.st, false, hot ? 1 : q.drag || S.sel > 0 || want !== '' ? 0.22 : 0.55, hot ? 1.1 : 0.85);
    }
}
function drawParts(L, lit) {
    for (const e of CC.eq) if (e.full && e.ss.length) { const q = partOf(e.uid); if (!q || (D.on && D.moved && D.uid === q.uid)) continue; const c = centerOf(q), u = 0.55 + 0.35 * Math.sin(S.t * 5 + e.uid); PF.glow(true); for (const k of cellsOf(q.id, q.rot)) PF.sprx('glow', L.gx + (q.x + k[0]) * CELL + 10, L.gy + (q.y + k[1]) * CELL + 10, 0, 0.62, 0.62, FCOL[PARTS[q.id].f], u); PF.glow(false); }
    for (const p of R0.ship.slice().sort((a, b) => (a.bad ? 1 : 0) - (b.bad ? 1 : 0))) { if (D.on && D.moved && D.uid === p.uid) continue; const c = centerOf(p), w = wOf(p.id, p.rot) * CELL, h = hOf2(p.id, p.rot) * CELL;  drawPart(p.id, p.lv, p.rot, c[0], c[1], 20, popOf(p.uid), 1, WHITE); const g = lit['u' + p.uid]; if (g > 0) { PF.glow(true); drawPart(p.id, 1, p.rot, c[0], c[1], 20, popOf(p.uid), g, WHITE); PF.sprx('glow', c[0], c[1], 0, w / 40, h / 40, FCOL[PARTS[p.id].f], g * 0.8); PF.glow(false); } const x0 = c[0] - w / 2, y0 = c[1] - h / 2; if (p.bad) { const u = 0.45 + 0.25 * Math.sin(S.t * 7); for (const k of cellsOf(p.id, p.rot)) { const x = x0 + k[0] * CELL, y = y0 + k[1] * CELL; PF.rect(x, y, CELL, CELL, 0x2a0c10, 0.45); for (let i = 0; i < 4; i++) PF.bit(x + 2.5 + i * 5, y + 10, 24, 1, -1.1, 0xff6a50, u); } edge(p.id, p.rot, x0, y0, CELL, 0xff6a50, 1, 1); } else if (PARTS[p.id].r === 4 && S.sel !== p.uid) { const u = 0.5 + 0.4 * Math.sin(S.t * 4); edge(p.id, p.rot, x0, y0, CELL, 0xffe070, u, 1); } else if (S.sel === p.uid) edge(p.id, p.rot, x0, y0, CELL, CREAM, 1, 1); }
    /* 짝 조합은 빛줄기로 잇는다 */
    PF.glow(true); for (const d of CC.duos) { const a = partOf(d.u[0]), b = partOf(d.u[1]); if (!a || !b || (D.on && D.moved && (D.uid === a.uid || D.uid === b.uid))) continue; const p = centerOf(a), q = centerOf(b); bolt(p[0], p[1], q[0], q[1], Math.floor(S.t * 10), 0xffd060, 3); bolt(p[0], p[1], q[0], q[1], Math.floor(S.t * 10), 0xfffbe0, 1); } PF.glow(false);
}
function topBar() { PF.nine('pnl', -6, -10, 228, 28, WHITE, 1); const cs = 1 + coinPop * 0.35; PF.sprx('coin0', 12, 9, 0, cs, cs, WHITE, 1); PF.text(comma(Math.round(S.moneyShown)), 20, 2, 1, GOLD, 1, 0); const n = triesOf(R0.gate); PF.text('남은 발진', 68, 4, 0, R0.tries === 1 ? RED : DIM, 1, 0); for (let i = 0; i < n; i++) PF.spr(i < R0.tries ? 'o2' : 'o2e', 113 + i * 11, 2, WHITE, 1); R0.fams.forEach((f, i) => PF.spr('f' + f, 180 + i * 11, 4, WHITE, 1)); }
/* 오른쪽: 고른 부품이 비행 중에 하는 일을 작은 배가 직접 보여준다 */
function drawSide(L) {
    const x = L.px, y = L.gy - 4, w = 45, h = 82; let id = '', lv = 1, t = null, rot = 0; const drag = D.on && D.moved;
    if (drag) { id = D.id; lv = D.lv; if (D.gx > -50) t = trial(id, lv, D.uid, D.rot, D.gx, D.gy); } else if (S.selShop >= 0 && !R0.shop[S.selShop].sold) { id = R0.shop[S.selShop].id; t = trial(id, 1, -5, 0, -99, 0); } else { const p = partOf(S.sel); if (p) { id = p.id; lv = p.lv; if (!onShip(p.uid)) t = trial(id, lv, p.uid, 0, -99, 0); } }
    if (id !== S.demoId) { S.demoId = id; S.demoT = 0; } PF.nine('slot', x, y, w, h, WHITE, 1); drawDemo(id, x + 3, y + 3, w - 6, h - 6, S.demoT);
    const e = t || EST, y2 = y + h + 5, up = t ? t.m - EST.m : 0, hi = stratumOf(R0.gate).to, lo = loOf(R0.gate), cx = x + w / 2; PF.nine('pnl', x, y2, w, 84, WHITE, 1); PF.text(t ? '달면' : '예상', cx, y2 + 5, 0, DIM, 1, 0.5); const m = (t ? t.m : Math.round(S.dispP)) + 'm', f = Math.min(1, 40 / PF.width(m, 2)); PF.textx(m, cx, y2 + 25, 2, f * (1 + S.punch * 0.2), 0, e.broke ? GOLD : up > 0 ? GREEN : up < 0 ? 0xff8a70 : CREAM, 1);
    PF.text(t && up > 0 ? '+' + up + 'm' : t && up < 0 ? up + 'm' : e.broke ? '문 부숨!' : t ? '그대로' : Math.max(0, hi - e.m) + 'm 남음', cx, y2 + 36, 0, t && up > 0 ? GREEN : up < 0 ? 0xff8a70 : e.broke ? GOLD : DIM, 1, 0.5);
    const c = t ? t.c : CC, full = q => q.eq.filter(z => z.full && z.ss.length).length; PF.rect(x + 5, y2 + 49, w - 10, 1, 0x6b5a68, 1); star(x + 8, y2 + 60, 'any', true, 1, 0.75); PF.text('완성' + (full(c) > 9 ? '' : ' ') + full(c), x + 13, y2 + 55, 0, full(c) > full(CC) ? GREEN : full(c) < full(CC) ? 0xff8a70 : CREAM, 1, 0); PF.text('짝 ' + c.duos.length, cx, y2 + 69, 0, c.duos.length > CC.duos.length ? GREEN : c.duos.length < CC.duos.length ? 0xff8a70 : c.duos.length ? GOLD : DIM, 1, 0.5);
    /* 능력치 한 줄 */
    const cell1 = (k, v, v0, s, col, i) => { const X = [4, 59, 107, 158][i]; PF.text(k, X, L.strip, 0, DIM, 1, 0); PF.text(s, X + PF.width(k, 0) + 2, L.strip, 0, v > v0 + 0.004 ? GREEN : v < v0 - 0.004 ? 0xff8a70 : col, 1, 0); }; cell1('연료', c.P, CC.P, fmt(c.P), ORANGE, 0); cell1('속도', c.spd, CC.spd, Math.round(c.spd * 100) + '%', 0xffe9a0, 1); cell1('드릴', c.size, CC.size, Math.round(c.size * 100) + '%', 0xd6dee2, 2); cell1('부스트', c.bz, CC.bz, Math.round(c.bz) + '%', 0x8fd8ff, 3);
}
/* 미리보기: 부품마다 하는 일이 다르다 */
const DEMOAS = { sun: 'lava', tesla: 'storm', titan: 'saw', devil: 'tank', midas: 'engine', hyper: 'twin', crown: 'link', hole: 'magnet' };
function drawDemo(id, x, y, w, h, t) {
    id = DEMOAS[id] || id;
    PF.rect(x, y, w, h, 0x3a2430, 1); PF.clip(x, y, w, h); const cx = x + w / 2, ty = y + h * 0.5, k = id === '' ? 9 : Math.floor(t / 2.4), u = (t % 2.4) / 2.4, sc = 0.42; for (let i = 0; i < 14; i++) { const q = (wave(i * 3.3) * h + t * 26) % h; PF.rect(x + wave(i * 7.7) * w, y + q, 2, 1, 0x5a3a40, 1); }
    let bw = 11, dx = 0; const big = { gear: 0.35, bit: 0.3, saw: 0.7, chain: 0.1 + u * 0.7, whirl: 0.8, lantern: 0.7, press: 0.4 }[id] || 0, boo = ['plug', 'rocket', 'twin', 'backfire', 'wisp', 'ember', 'fusebox', 'whirl', 'sprayer', 'pact'].indexOf(id) >= 0 && u > 0.4, dsz = 1 + big * (id === 'chain' ? 1 : Math.min(1, u * 2.5)); bw = 11 * dsz; PF.rect(cx - bw, ty + 8, bw * 2, h, 0x241620, 1); PF.rect(cx - 10, ty, 20, h, 0x241620, 1);
    const rock = (rx, ry, a, n, c) => PF.sprx(n || 'st010', x + rx, y + ry, 0, 0.5 * a, 0.5 * a, c || WHITE, 1), at = (q) => -14 + (t * 26 + q) % (h + 24);
    if (id !== '' && isX(id)) { PF.noclip(); const d = PARTS[id]; drawPart(id, 1, S.selShop >= 0 ? R0.shop[S.selShop].rot : (D.on ? D.rot : 0), cx, y + h / 2, 14, 1, 1, WHITE); PF.text('칸 ' + d.c.length + '개', cx, y + h - 13, 0, GREEN, 1, 0.5); return; }
    const ease = Math.min(1, u * 2.2); let hitNow = false;
    if (id === 'boiler' || id === 'furnace' || id === 'ember' || id === 'lava') { if (id === 'lava') for (const q of [8, w - 8]) if (u < 0.8) rock(q, 22 + u * 12, 0.7, 'st000', u > 0.5 ? 0xff8038 : WHITE); if (u < 0.55) { rock(w / 2, 14 + u * 12, 1 - Math.max(0, u - 0.3) * 2, 'st010', u > 0.2 ? 0xff8038 : WHITE); if (u > 0.2) for (let i = 0; i < 7; i++) { const q = (t * 3 + i / 7) % 1; PF.rect(cx - 2 + Math.sin(i * 9 + t * 20) * 3, lerp(ty - 2, y + 20, q), 4, 4, i % 2 ? 0xf0802a : 0xfff3b0, 1); } } else { hitNow = true; for (let i = 0; i < 8; i++) PF.rect(cx + Math.cos(i) * (u - 0.5) * 50, y + 22 + Math.sin(i) * (u - 0.5) * 40, 2, 2, 0xf0802a, 1); if (id === 'furnace') PF.text('+연료', cx, y + 4, 0, GREEN, 1, 0.5); } }
    else if (id === 'flame' || id === 'plow' || id === 'gyro') { for (let i = 0; i < 9; i++) PF.rect(x + wave(i) * w, y + (wave(i * 3) * h + t * 170) % h, 1, 9, 0xffe9a0, 0.6); PF.text('속도 업', cx, y + 3, 0, 0xffe9a0, 1, 0.5); if (id === 'gyro') dx = Math.sin(t * 4.5) * 12; else if (id === 'plow') for (let i = 0; i < 10; i++) { const q = (t * 2 + i / 10) % 1, sd = i % 2 ? 1 : -1; PF.rect(cx + sd * (4 + q * 22), ty + 2 - q * 6 + q * q * 20, 3, 3, i % 3 ? 0x86543a : 0xc99567, 1); } else for (let i = 0; i < 12; i++) { const q = (t * 2.6 + i / 12) % 1; PF.rect(cx + (i - 6) * q * 3, ty - q * 30, 4 - q * 2, 4 - q * 2, q < 0.4 ? 0xfff3b0 : 0xf0802a, 1); } }
    else if (id === 'powder') { const g = y + 6; PF.rect(x, g, w, 9, 0x86543a, 1); PF.rect(x, g + 8, w, 1, 0xc99567, 1); if (u > 0.5) { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28, r = (u - 0.5) * 60; PF.rect(cx + Math.cos(a) * r, ty - 16 + Math.sin(a) * r, 3, 3, i % 2 ? 0xffa040 : 0xfff3b0, 1); } PF.rect(cx - 12, g, 24, 9, 0x241620, 1); } }
    else if (['plug', 'rocket', 'twin', 'backfire'].indexOf(id) >= 0) { PF.rect(x + 2, y + 2, 9, h - 4, 0x120d16, 1); const z = 0.12 + Math.min(1, u * 2.5) * (id === 'rocket' ? 0 : id === 'plug' ? 0.14 : id === 'twin' ? 0.28 : 0.42), fh = h - 8, full = 1 - u * 0.9; PF.rect(x + 3, y + 4 + fh * (1 - full), 7, fh * full, 0xf0802a, 1); PF.rect(x + 3, y + 4 + fh * (1 - Math.min(z, full)), 7, fh * Math.min(z, full), 0x4fb4f0, 1); PF.text(id === 'rocket' ? '더 세게' : '넓게', cx + 5, y + 3, 0, 0xbff0ff, 1, 0.5); if (boo) for (let i = 0; i < 7; i++) PF.rect(x + 12 + wave(i) * (w - 12), y + 14 + (wave(i * 3) * h + t * 200) % (h - 14), 1, 10, 0xbff0ff, 0.7); }
    else if (id === 'drum' || id === 'belt' || id === 'link' || id === 'ingot' || id === 'press' || id === 'warmer' || id === 'recycle' || id === 'dynamo' || id === 'pact' || id === 'tank' || id === 'leech' || id === 'heart' || id === 'rage' || id === 'shell' || id === 'wisp' || id === 'plate' || id === 'engine' || id === 'amp') {
        const fv = PARTS[id].v[0], full = id === 'tank' ? (u < 0.5 ? 1 - u * 2 : Math.min(0.45, (u - 0.5) * 3)) : id === 'wisp' ? (u < 0.4 ? 0.4 - u : Math.min(1, (u - 0.4) * 5)) : id === 'warmer' ? 0.95 : id === 'leech' || id === 'plate' || id === 'engine' || id === 'recycle' || id === 'dynamo' ? (u < 0.5 ? 0.6 - u * 0.5 : 0.35 + Math.min(0.35, (u - 0.5) * 2)) : 0.45 + 0.5 * Math.min(1, Math.max(0, u - 0.3) * 3);
        if (id === 'recycle' && u < 0.5) rock(w / 2 + 3, 8 + u * 46, 0.8); if ((id === 'leech' || id === 'pact') && u < 0.5) PF.sprx('grub' + Math.floor(t * 5) % 2, cx, y + 8 + u * 46, 0, 0.6, 0.6, WHITE, 1); if (id === 'plate' || id === 'engine') for (let i = 0; i < 3; i++) if (u < 0.5) PF.sprx('ore' + i, cx + (i - 1) * 6, y + 4 + u * 50 - i * 7, 0, 0.6, 0.6, WHITE, 1);
        if (id === 'rage') dx = Math.sin(t * 5) * 8; PF.rect(x + 2, y + 2, 7, h - 4, 0x120d16, 1); const fh = Math.round((h - 8) * full); PF.rect(x + 3, y + h - 4 - fh, 5, fh, full > 0.6 ? 0xf5c042 : 0xf0802a, 1); if (u > 0.5) PF.text(id === 'engine' || id === 'plate' || id === 'leech' || id === 'tank' ? '+연료' : id === 'wisp' ? '부스트!' : id === 'warmer' ? '공짜!' : id === 'pact' ? '구간 +' : id === 'recycle' || id === 'dynamo' ? '+연료' : '연료 업', cx + 4, y + 3, 0, GREEN, 1, 0.5);
    }
    else if (id === 'cell' || id === 'fusebox' || id === 'coil' || id === 'rod' || id === 'storm') {
        const ps = id === 'cell' ? [[10, 20]] : id === 'fusebox' ? [[10, 14], [w - 10, 24], [w / 2, 10]] : id === 'coil' ? [[9, 20], [w - 10, 30]] : id === 'rod' ? [[w - 13, 24]] : [[8, 14], [w / 2, 12], [w - 9, 18], [10, 48], [w - 10, 50]], z = u > 0.45 && u < 0.62; for (const q of ps) { if (u < 0.5) { if (id === 'rod' || (id === 'storm' && q[0] === w / 2)) PF.sprx('grub' + Math.floor(t * 5) % 2, x + q[0], y + q[1], 0, 0.6, 0.6, WHITE, 1); else rock(q[0], q[1], 0.9); } else if (u < 0.8) for (let i = 0; i < 6; i++) PF.rect(x + q[0] + Math.cos(i) * (u - 0.45) * 50, y + q[1] + Math.sin(i) * (u - 0.45) * 50, 2, 2, 0xbfe8ff, 1); if (z) { PF.glow(true); bolt(cx, ty + 12, x + q[0], y + q[1], Math.floor(t * 30), 0x58a8ea, 3); bolt(cx, ty + 12, x + q[0], y + q[1], Math.floor(t * 30), 0xeaffff, 1); PF.glow(false); } } if (id === 'rod' && u > 0.55) PF.text('돈 2배', cx, y + 3, 0, GOLD, 1, 0.5);
    }
    else if (id === 'gear' || id === 'bit' || id === 'saw' || id === 'chain' || id === 'shaft' || id === 'damper' || id === 'whirl' || id === 'lantern') { const blue = id === 'shaft'; for (let i = 0; i < 4; i++) { const ry = at(i * 26), rx = blue || id === 'damper' ? w / 2 : w / 2 + (i % 2 ? 9 : -9) * dsz, lim = ty - 8 * dsz; if (ry + y < lim) rock(rx, ry, 0.75, 'st010'); else if (ry + y < lim + 16) for (let j = 0; j < 6; j++) PF.rect(x + rx + Math.cos(j * 2) * (ry + y - lim + 3), y + ry - j, 2, 2, 0xc99567, 1); } }
    else if (id === 'gyro') { dx = Math.sin(t * 4.5) * 14; for (let i = 0; i < 3; i++) PF.rect(cx + dx - Math.cos(t * 4.5) * (12 + i * 5), ty + 12 + i * 6, 6, 1, 0xbff0ff, 0.7); }
    else if (id === 'spring') { const d = u < 0.35 ? 0 : 1; if (d) for (let i = 0; i < 9; i++) PF.rect(x + wave(i) * w, y + (wave(i * 3) * h + t * 260) % h, 1, 12, 0xfff3b0, 0.8); else PF.text('꾹...', cx, y + 4, 0, DIM, 1, 0.5); if (d) rock(w / 2, (t * 90) % (h * 0.5), 0.7); }
    else if (id === 'magnet' || id === 'piggy' || id === 'safe' || id === 'finder' || id === 'sprayer') { if (id === 'magnet') for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.4, r = 30 * (1 - ease); if (r > 3) PF.sprx('ore' + i % 3, cx + Math.cos(a) * r, ty + 8 + Math.sin(a) * r, 0, 0.6, 0.6, WHITE, 1); } else if (id === 'finder') for (let i = 0; i < 6; i++) PF.sprx('ore' + i % 3, x + 7 + wave(i) * (w - 14), y + (wave(i * 5) * h + t * 26) % (h * 0.5), 0, 0.6, 0.6, WHITE, 1); else { for (let i = 0; i < 4; i++) PF.sprx('coin' + Math.floor(t * 8 + i) % 4, cx + (i - 1.5) * 9, y + 14 - Math.abs(Math.sin(t * 4 + i)) * 7, 0, 1, 1, WHITE, 1); PF.text('돈 더!', cx, y + 20, 0, GOLD, 1, 0.5); } }
    else { rock(12, at(0), 0.7, 'st001'); rock(w - 12, at(44), 0.7, 'st002'); }
    DS = dsz; if (boo) { PF.glow(true); PF.sprx('glow', cx, ty + 30, 0, 0.8, 1.1, 0x58a8ff, 0.6); PF.glow(false); } drawShip(LK, cx + dx, ty, dx * 0.02, sc, S.t * 1.4, (id === 'spring' && u > 0.35) || boo ? 1.6 : 0.8, S.t); DS = 1; PF.noclip();
}
function drawShop() {
    const L = lay(), ig = SCR === 'ignite'; backdrop(); drawGrid(L); drawParts(L, IG.lit); if (!ig || IG.phase === 0) drawStars(L); if (ig) return; topBar(); drawSide(L); const w = slotW();
    for (let i = 0; i < R0.storeMax; i++) { const x = 6 + i * (w + 1); PF.nine('slot', x, L.store, w, 22, WHITE, 1); const p = R0.store[i]; if (!p || (D.on && D.moved && D.uid === p.uid)) continue; const sz = Math.min(18 / Math.max(PARTS[p.id].w, PARTS[p.id].h), (w - 4) / Math.max(PARTS[p.id].w, PARTS[p.id].h), 14); drawPart(p.id, p.lv, p.rot, x + w / 2, L.store + 11, sz, popOf(p.uid), 1, WHITE); if (p.lv > 1) PF.rect(x + 4, L.store + 18, w - 8, 2, LVC[p.lv], 1); if (S.sel === p.uid) frame(x, L.store, w, 22, CREAM); }
    if (R0.store.length === 0) PF.text('창고', 6 + (w + 1) * R0.storeMax / 2, L.store + 6, 0, 0x6b5a68, 1, 0.5);
    const rl = rollsLeft(R0), dyr = button('roll', 139, L.store, 73, 22, 'btng', rl > 0); PF.text(rl > 0 ? '새로고침 ' + (rollCost(R0) === 0 ? '공짜' : rollCost(R0)) : '새로고침 끝', 175, L.store + 6 + dyr, 0, rl > 0 ? CREAM : DIM, 1, 0.5); drawInfo(L);
    if (D.on && D.moved && D.from !== 'shop') { const p = partOf(D.uid); PF.nine(D.y > L.info + 8 ? 'btnr' : 'btng', 5, L.shop, 206, 64, WHITE, 1); PF.text('여기에 놓으면 팔기', 108, L.shop + 15, 1, CREAM, 1, 0.5); if (p) PF.text('+' + sellPrice(R0, p) + '원', 108, L.shop + 33, 1, GOLD, 1, 0.5); } else for (let i = 0; i < 3; i++) drawCard(i, cardX(i), L.shop);
    const dy = button('launch', 5, L.btn, 206, 27, messy() ? 'btng' : 'btn', true); if (messy()) PF.text('삐져나온 부품이 있음', 108, L.btn + 7 + dy, 1, 0xff9a80, 1, 0.5); else PF.text('발진', 108, L.btn + 4 + dy, 2, WHITE, 1, 0.5); if (D.on && D.moved) drawDrag(L);
    if (S.msgT > 0) { const mw = PF.width(S.msg, 1) + 18, a = Math.min(1, S.msgT * 4); PF.nine('pnl2', 108 - mw / 2, L.info - 26, mw, 20, WHITE, a); PF.text(S.msg, 108, L.info - 23, 1, 0xffb09a, a, 0.5); } drawBooms(); drawUiSparks(); drawCoins(); drawPops(); hintShop(L);
}
function drawCard(i, x, y) {
    const o = R0.shop[i], c = priceOf(o.id), d = PARTS[o.id], sel = S.selShop === i, drag = D.on && D.moved && D.from === 'shop' && D.idx === i, dx = S.shakeId === 'card' + i && S.shakeT > 0 ? Math.round(Math.sin(S.shakeT * 60) * 2) : 0, yy = y + Math.round((1 - back(clamp((S.t - i * 0.06) / 0.22, 0, 1))) * 26); PF.nine('card' + (isX(o.id) ? 1 : Math.max(0, Math.min(2, d.r - 2))), x + dx, yy, 68, 64, isX(o.id) ? 0xc8ffc0 : WHITE, o.sold ? 0.35 : 1); if (o.sold) return;
    if (!o.rv && !isX(o.id) && d.r >= 3) { const q = clamp(S.t / revAt(o, i), 0, 1), j = q * (d.r === 4 ? 2.4 : 1.2), rc = RCOL[d.r]; rays(x + 34, yy + 32, 20 + q * (d.r === 4 ? 46 : 26), rc, q * 0.7); PF.nine('card2', x + rnd(-j, j), yy + rnd(-j, j), 68, 64, d.r === 4 ? 0xffe9a0 : 0xe0b8ff, 1); PF.textx('?', x + 34 + rnd(-j, j), yy + 32, 2, 1.6 + q * 0.6, Math.sin(S.t * 30) * 0.1 * q, rc, 1); return; }
    if (!isX(o.id)) { const rc = RCOL[d.r]; if (d.r >= 3) { PF.clip(x + 2, yy + 2, 64, 60); rays(x + 34, yy + 28, 34, rc, d.r === 4 ? 0.5 : 0.28); PF.noclip(); } if (d.r >= 2) frame(x + dx, yy, 68, 64, rc); if (d.r === 4) for (let k = 0; k < 3; k++) { const q = (S.t * 0.5 + k / 3) % 1, a = wave(k * 7 + Math.floor(S.t * 0.5 + k / 3)); PF.rect(x + 6 + a * 56, yy + 56 - q * 50, 2, 2, 0xfff3b0, Math.sin(q * 3.14)); } if (d.r === 2) { const q = (S.t * 0.45 + i * 0.2) % 1.6; if (q < 1) { PF.clip(x + 2, yy + 2, 64, 60); PF.glow(true); PF.bit(x - 10 + q * 90, yy + 32, 90, 6, 1.1, 0xa8dcff, 0.16); PF.glow(false); PF.noclip(); } } } if (sel) frame(x, yy, 68, 64, CREAM);
    let rot = o.rot, sz = Math.min(20, 41 / hOf2(o.id, rot), 58 / wOf(o.id, rot)); const mate = duoOf(o.id).some(q => R0.ship.concat(R0.store).some(p => p.id === (q.a === o.id ? q.b : q.a))); if (!drag) drawPart(o.id, 1, rot, x + 34 + dx, yy + 28, sz, sel ? 1 + 0.03 * Math.sin(S.t * 6) : 1, 1, WHITE);
    const have = owned(R0, o.id) > 0 && !isX(o.id); if (o.fit || have || mate) { const s = have ? '합체' : mate ? '짝!' : '맞음', g = have ? GOLD : mate ? 0xffe070 : GREEN; PF.nine('pnl2', x + 38, yy - 5, 30, 14, WHITE, 1); PF.text(s, x + 53, yy - 3, 0, g, 1, 0.5); } if (!isX(o.id)) PF.spr('f' + d.f, x + 5, yy + 17, WHITE, 1); PF.text(isX(o.id) ? '칸 늘리기' : d.name, x + 34 + dx, yy + 50, 0, isX(o.id) ? FCOL.X : RCOL[d.r], 1, 0.5); PF.spr('coin0', x + 5 + dx, yy + 5, WHITE, 1); label('' + c, x + 15 + dx, yy + 4, 0, R0.money >= c ? GOLD : 0xe0705c, 1, 0);
}
function drawInfo(L) {
    const y = L.info; PF.nine('pnl', 5, y, 206, 60, WHITE, 1); let id = '', lv = 1, act = '', v = 0; const p = S.sel > 0 ? partOf(S.sel) : undefined; if (p) { id = p.id; lv = p.lv; act = 'own'; const e = CC.eq.find(q => q.uid === p.uid); if (e) v = e.v; } else if (S.selShop >= 0 && !R0.shop[S.selShop].sold) { id = R0.shop[S.selShop].id; act = 'shop'; }
    if (id === '') { PF.text(R0.gate < GOAL ? '목표: 문 ' + GOAL + '개 부수고 지상으로' : '더 깊이 도전 중', 13, y + 5, 1, GOLD, 1, 0); PF.text((R0.gate + 1) + '번째 문까지 발진 ' + R0.tries + '번. 다 쓰면 끝', 13, y + 22, 0, R0.tries === 1 ? 0xff8a70 : CREAM, 1, 0); star(18, y + 39, 'any', true, 1, 0.8); PF.text('별을 전부 켜면 효과 2~3.5배', 27, y + 35, 0, CREAM, 1, 0); PF.text('짝이 맞는 부품은 붙이면 조합', 27, y + 46, 0, GOLD, 1, 0); { const dy = button('music', 172, y + 32, 34, 13, 'btng', true); PF.text('음악', 189, y + 34 + dy, 0, MUSOFF ? 0x6b5a68 : CREAM, 1, 0.5); const d2 = button('mute', 172, y + 45, 34, 13, 'btng', true); PF.text('소리', 189, y + 47 + d2, 0, MUTED ? 0x6b5a68 : CREAM, 1, 0.5); } return; }
    const d = PARTS[id]; if (!isX(id)) PF.spr('f' + d.f, 12, y + 7, WHITE, 1); PF.text(d.name, isX(id) ? 13 : 25, y + 5, 1, isX(id) ? FCOL.X : RCOL[d.r], 1, 0); if (!isX(id)) { const t = RNAME[d.r] + ' ' + roleOf(id), w = PF.width(t, 0) + 12; PF.nine('pnl2', 9, y - 9, w, 14, WHITE, 1); PF.text(t, 15, y - 7, 0, RCOL[d.r], 1, 0); } if (lv > 1) PF.text('+' + (lv - 1), 30 + PF.width(d.name, 1), y + 7, 0, LVC[lv], 1, 0);
    if (isX(id)) { PF.text('배 옆에 끌어다 붙이면 칸이 늘어남', 13, y + 21, 0, CREAM, 1, 0); PF.text('한 번 붙이면 못 뗌', 13, y + 34, 0, DIM, 1, 0); }
    else { const ls = PF.wrap(d.d(v || d.v[lv - 1]), 0, 192), dd = duoOf(id)[0]; for (let i = 0; i < Math.min(2, ls.length); i++) PF.text(ls[i], 13, y + 18 + i * 10, 0, CREAM, 1, 0); { const ft = '연료 ' + Math.round(d.fuel * LVF[lv - 1]), fx = 30 + PF.width(d.name, 1) + (lv > 1 ? 18 : 0), room = rotsOf(id) > 1 ? 124 : 162; if (fx + PF.width(ft, 0) <= room) PF.text(ft, fx, y + 7, 0, DIM, 1, 0); else if (fx + PF.width(ft.slice(3), 0) <= room) PF.text(ft.slice(3), fx, y + 7, 0, ORANGE, 1, 0); } const ns = d.s.length, who = d.st === 'any' ? '아무 부품' : d.st === 'empty' ? '빈칸' : FAM[d.st].name + ' 부품', y3 = y + (ls.length > 1 ? 38 : 33); star(18, y3 + 5, d.st, true, 1, 0.8); PF.text(d.st === 'empty' ? '빈칸이라야 켜짐. 다 켜면 1.5배' : who + ' +20%씩, ' + ns + '개 다 켜면 ' + n1(starMul(ns, ns)) + '배', 27, y3, 0, FCOL[d.st], 1, 0);
        if (dd) { const ot = dd.a === id ? dd.b : dd.a, on = CC.duos.some(q => q.q === dd); PF.text('짝 ' + PARTS[ot].name + ': ' + dd.d, 13, y3 + (ls.length > 1 ? 10 : 12), 0, on ? GOLD : 0xb09a5a, 1, 0); } }
    if (rotsOf(id) > 1) { const dy = button('rot', 126, y + 3, 36, 15, 'btng', true); PF.text('돌리기', 144, y + 5 + dy, 0, CREAM, 1, 0.5); } if (act === 'own') { const dy = button('sell', 164, y + 3, 43, 15, 'btng', true); PF.text('팔기 ' + sellPrice(R0, p), 185, y + 5 + dy, 0, GOLD, 1, 0.5); } else { const ok = R0.money >= priceOf(id), dy = button('buy', 164, y + 3, 43, 15, ok ? 'btn' : 'btng', true); PF.text('사기 ' + priceOf(id), 185, y + 5 + dy, 0, ok ? INK : DIM, 1, 0.5); }
}
function drawDrag(L) { if (D.gx > -50) for (const c of cellsOf(D.id, D.rot)) PF.spr('ghost', L.gx + (D.gx + c[0]) * CELL, L.gy + (D.gy + c[1]) * CELL, D.ok === 2 ? 0x9cd68a : 0xff6a50, 0.55); if (D.gx > -50) { const x = L.gx + (D.gx + wOf(D.id, D.rot) / 2) * CELL, y = L.gy + (D.gy + hOf2(D.id, D.rot) / 2) * CELL; drawPart(D.id, D.lv, D.rot, x, y - 2, 20, 1.04, 1, WHITE); drawStars(L); } else drawPart(D.id, D.lv, D.rot, Math.round(D.x), Math.round(D.y) - 18, 20, 1.08, 1, WHITE); }
function hintShop(L) { if (HINTS >= 2 || D.on || SCR !== 'shop') return; const b = Math.round(Math.sin(S.t * 5) * 2); if (HINTS === 0 && S.selShop < 0) { if (S.sel > 0) return; PF.nine('btn', 10, L.store - 24 + b, 136, 18, WHITE, 1); PF.text('아래 카드를 눌러 보기', 78, L.store - 20 + b, 0, INK, 1, 0.5); } else if (HINTS === 0) { PF.nine('btn', 30, L.store - 24 + b, 112, 18, WHITE, 1); PF.text('한 번 더 누르면 사기', 86, L.store - 20 + b, 0, INK, 1, 0.5); } else if (R0.money < 60) { PF.nine('btn', 52, L.btn - 20 + b, 112, 18, WHITE, 1); PF.text('다 됐으면 발진', 108, L.btn - 16 + b, 0, INK, 1, 0.5); } }
function backdrop() { PF.view(1); PF.begin(0); PF.ground(200, 108, 9999, RUNK, RUNK, 99999, -9999, 0, 0); PF.ambient(0.34, 0.29, 0.33); PF.light(162, 60, 150, 0.62, 0.5, 0.34); PF.light(40, 40, 120, 0.2, 0.16, 0.14); compose(); }
function stepShop(dt) { S.t += dt; stepReveal(dt); S.demoT += dt; S.spin += dt * 0.35; S.shakeT -= dt; S.msgT -= dt; S.punch = Math.max(0, S.punch - dt * 5); S.dispP = Math.abs(S.dispP - EST.m) < 0.6 ? EST.m : lerp(S.dispP, EST.m, Math.min(1, dt * 13)); S.moneyShown = Math.abs(S.moneyShown - R0.money) < 1 ? R0.money : lerp(S.moneyShown, R0.money, Math.min(1, dt * 12)); stepUi(dt); stepCoins(dt); stepPops(dt); }
/* ---------- 점화: 부품이 하나씩 켜지고 연료가 자란다 ---------- */
const IG = { i: 0, t: 0, wait: 0, P: 0, lit: {}, phase: 0, y: 0, vy: 0, fast: 1, big: 1 }; let IC;
function startIgnite() { IC = calc(R0); SCR = 'ignite'; Object.assign(IG, { i: 0, t: 0, wait: 0.3, P: IC.base, lit: {}, phase: 0, y: 0, vy: 0, fast: 1, big: 1 }); S.sel = 0; S.selShop = -1; HINTS = Math.max(HINTS, 2); sfx('lever', 0.9, 1); hit(3, 1, 0); }
function stepIgnite(rdt) {
    const dt = rdt * IG.fast; S.t += rdt; S.spin += dt * (0.5 + IG.i * 0.3 + IG.phase * 8); IG.t += dt; IG.big = lerp(IG.big, 1, Math.min(1, rdt * 9)); for (const k in IG.lit) IG.lit[k] = Math.max(0.12, IG.lit[k] - rdt * 2.4); stepUi(rdt); stepPops(rdt);
    if (IG.phase === 0) { IG.wait -= dt; if (IG.wait > 0) return; if (IG.i >= IC.steps.length) { IG.phase = 1; IG.t = 0; IG.P = IC.P; IG.big = 1.7; hit(6, 4, 0.05); blink(0.2, 0xffd890); sfx('slam', 1, 0.7); sfx('thud', 1, 0.7); punch(0.07); PF.duck(0.6); return; }
        const s = IC.steps[IG.i], n = IG.i, p = partOf(s.uid); let x = 108, y = 90, c = CREAM; IG.P = s.to; if (p) { const q = centerOf(p); x = q[0]; y = q[1]; c = FCOL[PARTS[p.id].f]; IG.lit['u' + p.uid] = 1; popPart(p.uid); }
        if (s.kind === 'add') { IG.big = 1.15; pop('+' + fmt(s.v), x, y - 8, 1, c, 0.7, 1.1); burst(x, y, 5, 90, c); sfx('add', 0.55, Math.pow(2, Math.min(24, n) / 12)); hit(0.8, 0, 0); IG.wait = Math.max(0.05, 0.17 * Math.pow(0.93, n)); } else { const b = clamp(log2(s.v) + 0.3, 0.3, 3); IG.big = 1.25 + b * 0.2; pop('×' + fmtMul(s.v), x, y - 8, 2, c, 0.62, 1 + b * 0.18); burst(x, y, 10 + Math.round(b * 8), 150 + b * 60, c); sfx('mul', 0.6 + b * 0.13, 0.85 + Math.min(1, n * 0.03)); hit(2 + b * 2, 0.5 + b * 0.5, 0.02); IG.wait = Math.max(0.09, 0.27 * Math.pow(0.95, n)); } IG.i++; }
    else if (IG.phase === 1) { hit(1 + IG.t * 5, 0, 0); if (IG.t > 0.5) { IG.phase = 2; IG.t = 0; sfx('launch', 0.9, 1.1); hit(9, 4, 0); blink(0.3, 0xffc070); } } else { IG.vy += 2600 * dt; IG.y += IG.vy * dt; if (IG.y > PF.H + 60) { SCR = 'fly'; startFly(R0, IC); } }
}
function drawIgnite() {
    drawShop(); const L = lay(), x = 182 + (IG.phase > 0 ? rnd(-1.5, 1.5) : 0), y = L.gy + 20 - IG.y, H = PF.H, j = IG.phase === 0 ? Math.min(0.5, IG.i * 0.05) : IG.phase === 1 ? 0.6 + IG.t : 1.7; drawShip(LK, Math.round(x), Math.round(y), 0, 0.9, S.spin, j, S.t);
    const yy = L.store + Math.floor((H - L.store) * 0.42), t = fmt(Math.round(IG.P)), w = PF.width(t, 3), f = Math.min(1.7, 176 / Math.max(1, w)); PF.nine('pnl', 8, yy - 48, 200, 96, WHITE, 1); PF.text('연료', 108, yy - 38, 1, DIM, 1, 0.5); PF.textx(t, 108, yy + 6, 3, f * IG.big, IG.big > 1.1 ? (IG.big - 1) * 0.08 * (IG.i % 2 === 0 ? 1 : -1) : 0, GOLD, 1); drawUiSparks(); drawPops();
}
