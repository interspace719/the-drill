/* The DRILL - 조립장: 부품 칸, 창고, 상점, 끌어다 놓기, 점화 연출 */
interface Hot { id: string; x: number; y: number; w: number; h: number; on: boolean; }
let HOT: Hot[] = []; let press = '';
const CELL = 20;
const D = { on: false, id: '', star: 1, uid: 0, from: '', idx: 0, rot: 0, x: 0, y: 0, sx: 0, sy: 0, moved: false, gx: -1, gy: -1, ok: 0 };
const S = { sel: 0, selShop: -1, t: 0, dispP: 0, dispM: 0, dispA: 0, punch: 0, shakeId: '', shakeT: 0, msg: '', msgT: 0, glowUid: 0, glowT: 0, cellX: -1, cellY: -1, cellT: 9, spin: 0, moneyShown: 0, gained: false };
let CC: Calc, NEED = 0, LK: Look; let lookWas = '', lookT = 9;
const PT: { [k: string]: number } = {};   // 부품별 튕김 시각

interface Lay { gx: number; gy: number; store: number; info: number; shop: number; btn: number; rx: number; }
function lay(): Lay { const e = PF.H - 360; return { gx: 8, gy: 24 + Math.floor(e * 0.12), store: 186 + Math.floor(e * 0.30), info: 211 + Math.floor(e * 0.42), shop: 253 + Math.floor(e * 0.60), btn: 330 + Math.floor(e * 0.86), rx: 162 }; }

function refresh(): void { CC = calc(R0, true); NEED = needOf(R0, CC.fx); LK = lookOf(R0); const k = lookKey(LK); if (k !== lookWas) { if (lookWas !== '') { lookT = 0; sfx('weld', 0.6, 1.2); } lookWas = k; } }
let R0: Run;
function say(m: string): void { S.msg = m; S.msgT = 1.8; }
function deny(id: string, m: string): void { S.shakeId = id; S.shakeT = 0.3; say(m); sfx('deny', 0.6, 1); }
function button(id: string, x: number, y: number, w: number, h: number, st: string, on: boolean): number {
  const dn = press === id && on, dy = dn ? 1 : 0, dx = S.shakeId === id && S.shakeT > 0 ? Math.round(Math.sin(S.shakeT * 60) * 2) : 0; HOT.push({ id, x, y, w, h, on }); PF.nine(on ? (dn && st === 'btn' ? 'btnd' : st) : 'btng', x + dx, y + dy, w, h, WHITE, on ? 1 : 0.65); return dy;
}
function partOf(uid: number): Part | undefined { for (const p of R0.ship) if (p.uid === uid) return p; for (const p of R0.store) if (p.uid === uid) return p; return undefined; }
function popPart(uid: number): void { PT['u' + uid] = clockT; }
function popOf(uid: number): number { const t0 = PT['u' + uid]; if (t0 === undefined) return 1; const u = (clockT - t0) / 0.24; return u < 1 ? 1 + 0.4 * Math.sin(u * 3.14159) * (1 - u * 0.4) : 1; }

/* 부품 그림 하나. big: 칸 20 도트, 아니면 10 도트 */
function drawPart(id: string, star: number, rot: number, cx: number, cy: number, big: boolean, sc: number, a: number, c: number): void {
  const n = (big ? 'p_' : 'q_') + id; PF.sprx(n, cx, cy, rot === 1 ? 1.5707963 : 0, sc, sc, c, a);
  if (star > 1) { const d = PARTS[id], w = (rot === 1 ? d.h : d.w) * (big ? 10 : 5), h = (rot === 1 ? d.w : d.h) * (big ? 10 : 5); for (let i = 0; i < star; i++) PF.sprx('star', cx - w + 5 + i * 6, cy + h - 4, 0, big ? 1 : 0.7, big ? 1 : 0.7, WHITE, a); }
}
/* 상점 칸에서는 긴 부품을 세워서 보여준다 */
function cardRot(id: string): number { return PARTS[id].w > 2 ? 1 : 0; }

/* 멈춘 화면 뒤에 깔 땅: 작은 굴 몇 개만 */
function still(): void { PF.band(0, 1000); const a = [[20, 230, 34, 20], [190, 330, 40, 24], [150, 470, 30, 17], [40, 560, 44, 22], [200, 600, 26, 18]]; for (const c of a) PF.stamp(c[0], c[1], c[2], c[3]); }
function enterShop(): void { SCR = 'shop'; still(); S.t = 0; S.sel = 0; S.selShop = -1; refresh(); S.dispP = 0; S.moneyShown = R0.money; D.on = false; openShop(R0); PF.loop('drill', 0, 1); PF.loop('jet', 0, 1); PF.loop('grind', 0, 1); PF.loop('wind', 0, 1); }
function afterChange(): void { const old = CC.P; refresh(); if (CC.P !== old) { S.punch = 1; sfx(CC.P > old ? 'tick' : 'drop', 0.4, CC.P > old ? 1.3 : 0.8); } doMerge(); }
function doMerge(): void { const m = mergeAll(R0); if (m.length === 0) return; for (const p of m) { popPart(p.uid); S.glowUid = p.uid; S.glowT = 1; const q = centerOf(p); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; SP.push({ x: q[0], y: q[1], vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, t: 0, c: i % 2 === 0 ? GOLD : 0xfff3b0 }); } pop('별 ' + p.star + '개!', q[0], q[1] - 16, 1, GOLD, 1.2, 1.1); } sfx('merge', 0.9, 1); hit(4, 2, 0.05); refresh(); S.punch = 1; }
interface UiSpark { x: number; y: number; vx: number; vy: number; t: number; c: number; }
let SP: UiSpark[] = [];
function burst(x: number, y: number, n: number, v: number, c: number): void { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), p = v * rnd(0.3, 1); SP.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p, t: 0, c }); } if (SP.length > 240) SP.splice(0, SP.length - 240); }
function stepUi(dt: number): void { let j = 0; for (let i = 0; i < SP.length; i++) { const p = SP[i]; p.t += dt * 2.2; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; if (p.t < 1) { SP[j] = p; j++; } } if (j < SP.length) SP.splice(j, SP.length - j); }
function drawUiSparks(): void { for (const p of SP) { const s = p.t < 0.5 ? 2 : 1; PF.rect(Math.round(p.x), Math.round(p.y), s, s, p.t < 0.25 ? 0xfff8dc : p.c, 1); } }

function centerOf(p: Part): number[] {
  const L = lay(); for (const q of R0.ship) if (q.uid === p.uid) return [L.gx + (p.x + pw(p) / 2) * CELL, L.gy + (p.y + ph(p) / 2) * CELL];
  for (let i = 0; i < R0.store.length; i++) if (R0.store[i].uid === p.uid) { const w = slotW(); return [8 + i * (w + 1) + w / 2, L.store + 11]; } return [108, 120];
}
function slotW(): number { return R0.storeMax > 5 ? Math.floor(128 / R0.storeMax) : 25; }
function autoSpot(p: Part): boolean {      // 비어 있는 자리 중 힘이 가장 오르는 곳
  let b = -1, bx = 0, by = 0, br = 0; R0.ship.push(p);
  for (let rot = 0; rot < (PARTS[p.id].w === PARTS[p.id].h ? 1 : 2); rot++) for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (canPlace(R0, p.id, rot, x, y, p.uid)) { p.x = x; p.y = y; p.rot = rot; const v = calc(R0, true).P; if (v > b) { b = v; bx = x; by = y; br = rot; } }
  if (b < 0) { R0.ship.pop(); return false; } p.x = bx; p.y = by; p.rot = br; return true;
}
function buy(i: number, gx: number, gy: number, rot: number): boolean {
  const o = R0.shop[i], c = priceOf(o.id); if (o.sold) return false; if (R0.money < c) { deny('card' + i, '돈이 모자람'); return false; }
  if (gx >= 0) { const p = mkPart(R0, o.id, 1); p.x = gx; p.y = gy; p.rot = rot; if (!evict(p)) { deny('card' + i, '창고가 꽉 참'); return false; } R0.ship.push(p); popPart(p.uid); S.sel = p.uid; }
  else if (gainPart(R0, o.id)) { const p = R0.store[R0.store.length - 1]; popPart(p.uid); S.sel = p.uid; }
  else { const p = mkPart(R0, o.id, 1); if (!autoSpot(p)) { deny('card' + i, '창고도 칸도 꽉 참'); return false; } popPart(p.uid); S.sel = p.uid; }
  R0.money -= c; o.sold = true; S.selShop = -1; sfx('buy', 0.7, 1); afterChange(); const q = partOf(S.sel); if (q !== undefined) { const e = centerOf(q); burst(e[0], e[1], 12, 110, GOLD); } return true;
}
/* p 를 놓을 자리에 있는 부품을 창고로 뺀다 */
function evict(p: Part): boolean {
  const out: number[] = []; for (const q of R0.ship) if (q.uid !== p.uid && p.x < q.x + pw(q) && q.x < p.x + pw(p) && p.y < q.y + ph(q) && q.y < p.y + ph(p)) out.push(q.uid);
  if (R0.store.length + out.length > R0.storeMax) return false;
  for (const u of out) { const q = partOf(u); if (q !== undefined) { dropPart(R0, u); q.rot = 0; R0.store.push(q); popPart(u); } } return true;
}
function cellsOk(id: string, rot: number, gx: number, gy: number): boolean { const d = PARTS[id], w = rot === 1 ? d.h : d.w, h = rot === 1 ? d.w : d.h; if (gx < 0 || gy < 0 || gx + w > GW || gy + h > GH) return false; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!R0.cells[gy + y][gx + x]) return false; return true; }
function rotateSel(): void {
  const p = partOf(S.sel); if (p === undefined) return; const d = PARTS[p.id]; if (d.w === d.h) return; let onShip = false; for (const q of R0.ship) if (q.uid === p.uid) onShip = true;
  const r = 1 - p.rot; if (!onShip) { p.rot = r; sfx('rotate', 0.6, 1); popPart(p.uid); return; }
  for (let k = 0; k < 9; k++) { const ox = [0, -1, -2, 0, 0, 1, -1, -2, 1][k], oy = [0, 0, 0, -1, -2, 0, -1, -2, -1][k]; if (canPlace(R0, p.id, r, p.x + ox, p.y + oy, p.uid)) { p.x += ox; p.y += oy; p.rot = r; popPart(p.uid); sfx('rotate', 0.6, 1); afterChange(); return; } }
  deny('rot', '돌릴 자리가 없음');
}
function sellSel(uid: number): void { const p = partOf(uid); if (p === undefined) return; if (R0.ship.length <= 1 && R0.store.length === 0) { deny('sell', '마지막 부품은 못 팖'); return; } const m = sellPrice(R0, p), q = centerOf(p); dropPart(R0, uid); R0.money += m; coin(q[0], q[1], 5, m, 12, 9); S.sel = 0; sfx('sell', 0.7, 1); afterChange(); }

/* ---------- 손가락 ---------- */
function hotAt(x: number, y: number): string { for (let i = HOT.length - 1; i >= 0; i--) { const h = HOT[i]; if (x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h) return h.on ? h.id : '!' + h.id; } return ''; }
function shopDown(x: number, y: number): void {
  const L = lay(), gx = Math.floor((x - L.gx) / CELL), gy = Math.floor((y - L.gy) / CELL);
  D.on = false; D.sx = x; D.sy = y; D.x = x; D.y = y; D.moved = false; D.gx = -1;
  if (gx >= 0 && gy >= 0 && gx < GW && gy < GH) for (const p of R0.ship) if (gx >= p.x && gy >= p.y && gx < p.x + pw(p) && gy < p.y + ph(p)) { D.on = true; D.from = 'ship'; D.uid = p.uid; D.id = p.id; D.star = p.star; D.rot = p.rot; return; }
  const w = slotW(); if (y >= L.store && y < L.store + 23 && x >= 8) { const i = Math.floor((x - 8) / (w + 1)); if (i < R0.store.length) { const p = R0.store[i]; D.on = true; D.from = 'store'; D.uid = p.uid; D.id = p.id; D.star = p.star; D.rot = p.rot; return; } }
  if (y >= L.shop && y < L.shop + 74) { const i = Math.floor((x - 5) / 52); if (i >= 0 && i < 4 && !R0.shop[i].sold) { D.on = true; D.from = 'shop'; D.idx = i; D.uid = -5; D.id = R0.shop[i].id; D.star = 1; D.rot = 0; } }
}
function shopMove(x: number, y: number): void {
  D.x = x; D.y = y; if (!D.on) return;
  if (!D.moved && Math.abs(x - D.sx) + Math.abs(y - D.sy) > 5) { D.moved = true; sfx('pick', 0.5, 1); S.sel = D.uid > 0 ? D.uid : 0; S.selShop = D.from === 'shop' ? D.idx : -1; }
  if (!D.moved) return;
  const L = lay(), d = PARTS[D.id], w = D.rot === 1 ? d.h : d.w, h = D.rot === 1 ? d.w : d.h, px = x - w * CELL / 2, py = y - 16 - h * CELL / 2, gx = Math.round((px - L.gx) / CELL), gy = Math.round((py - L.gy) / CELL);
  const near = Math.abs(px - L.gx - gx * CELL) < 14 && py > L.gy - 16 && y < L.store + 4; const ok = near && cellsOk(D.id, D.rot, gx, gy) ? (canPlace(R0, D.id, D.rot, gx, gy, D.uid) ? 2 : 1) : 0;
  if (ok > 0 && (gx !== D.gx || gy !== D.gy)) sfx('tick', 0.16, 1.6); D.ok = ok; D.gx = ok > 0 ? gx : -1; D.gy = gy;
}
function shopUp(x: number, y: number): void {
  if (!D.on) return; D.on = false; const L = lay();
  if (!D.moved) {
    if (D.from === 'shop') { if (S.selShop === D.idx) buy(D.idx, -1, 0, 0); else { S.selShop = D.idx; S.sel = 0; sfx('tick', 0.4, 1); } }
    else if (S.sel === D.uid) rotateSel(); else { S.sel = D.uid; S.selShop = -1; popPart(D.uid); sfx('tick', 0.4, 1); } return;
  }
  if (D.from === 'shop') { if (D.gx >= 0) buy(D.idx, D.gx, D.gy, D.rot); else if (y >= L.store - 4 && y < L.store + 30) buy(D.idx, -1, 0, 0); return; }
  const p = partOf(D.uid); if (p === undefined) return;
  if (y > L.info + 8) { sellSel(D.uid); return; }
  if (D.gx >= 0) { const ox = p.x, oy = p.y; p.x = D.gx; p.y = D.gy; p.rot = D.rot; let was = false; for (const q of R0.ship) if (q.uid === p.uid) was = true; if (evict(p)) { if (!was) { dropPart(R0, p.uid); R0.ship.push(p); } popPart(p.uid); sfx('drop', 0.7, 1); const c = centerOf(p); burst(c[0], c[1], 8, 90, CREAM); afterChange(); } else { p.x = ox; p.y = oy; deny('', '창고가 꽉 참'); } return; }
  if (D.from === 'ship' && y >= L.store - 4 && y < L.store + 28) { if (R0.store.length >= R0.storeMax) { deny('', '창고가 꽉 참'); return; } if (R0.ship.length <= 1) { deny('', '배가 텅 비면 못 날음'); return; } dropPart(R0, p.uid); p.rot = 0; R0.store.push(p); popPart(p.uid); sfx('drop', 0.6, 0.9); afterChange(); }
}
function shopTap(id: string, x: number, y: number): void {
  if (id === 'launch') { if (R0.ship.length === 0) deny('launch', '부품을 하나는 실어야 함'); else startIgnite(); }
  else if (id === 'roll') { if (reroll(R0)) { sfx('roll', 0.7, 1); S.selShop = -1; S.t = 0; } else deny('roll', '돈이 모자람'); }
  else if (id === 'rot') rotateSel(); else if (id === 'sell') sellSel(S.sel); else if (id === 'buy') buy(S.selShop, -1, 0, 0);
  else if (id === 'cell') { const L = lay(), cx = Math.floor((x - L.gx) / CELL), cy = Math.floor((y - L.gy) / CELL); if (buyCell(R0, cx, cy)) { S.cellX = cx; S.cellY = cy; S.cellT = 0; sfx('weld', 0.7, 1); burst(L.gx + cx * CELL + 10, L.gy + cy * CELL + 10, 18, 130, 0xffc860); afterChange(); } else deny('cell', '돈이 모자람'); }
}

/* ---------- 그리기 ---------- */
function drawGrid(L: Lay, dim: boolean): void {
  const cost = cellCostOf(R0), o = PF; let top = 0; while (top < GH - 1 && !rowHas(R0, top)) top++;
  o.nine('pnl', L.gx - 5, L.gy - 5, GW * CELL + 10, GH * CELL + 10, WHITE, 1);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const px = L.gx + x * CELL, py = L.gy + y * CELL;
    if (R0.cells[y][x]) { const n = S.cellX === x && S.cellY === y && S.cellT < 0.4; o.spr('cell', px, py, n ? 0xffe0a0 : gateOf(R0.gate).trait === 'top' && y === top ? 0xffa0a0 : WHITE, 1); }
    else if (!dim && canGrow(R0, x, y)) { const af = R0.money >= cost; o.spr('buycell', px, py, WHITE, af ? 1 : 0.45); o.text(cost === 0 ? '공짜' : '' + cost, px + 10, py + 5, 0, cost === 0 ? GREEN : af ? GOLD : DIM, af ? 0.95 : 0.4, 0.5); HOT.push({ id: 'cell', x: px, y: py, w: CELL, h: CELL, on: true }); }
  }
}
function drawParts(L: Lay, lit: { [k: string]: number }): void {
  for (let i = 0; i < R0.ship.length; i++) {
    const p = R0.ship[i]; if (D.on && D.moved && D.uid === p.uid) continue; const cx = L.gx + (p.x + pw(p) / 2) * CELL, cy = L.gy + (p.y + ph(p) / 2) * CELL, w = pw(p) * CELL, h = ph(p) * CELL;
    PF.rect(cx - w / 2 + 1, cy - h / 2 + 1, w - 2, h - 2, FCOL[PARTS[p.id].f], S.sel === p.uid ? 0.34 : 0.10);
    drawPart(p.id, p.star, p.rot, cx, cy, true, popOf(p.uid), 1, WHITE);
    const g = lit['u' + p.uid]; if (g !== undefined && g > 0) { PF.glow(true); drawPart(p.id, 1, p.rot, cx, cy, true, popOf(p.uid), g, WHITE); PF.sprx('glow', cx, cy, 0, w / 40, h / 40, FCOL[PARTS[p.id].f], g * 0.8); PF.glow(false); }
    if (S.sel === p.uid) frame(cx - w / 2, cy - h / 2, w, h, CREAM);
  }
  /* 고른 부품과 맞닿은 부품을 이어 준다 */
  if (S.sel > 0 && !(D.on && D.moved)) for (let i = 0; i < R0.ship.length; i++) if (R0.ship[i].uid === S.sel && i < CC.touch.length) for (const j of CC.touch[i]) { const q = R0.ship[j], a = centerOf(R0.ship[i]), b = centerOf(q), n = 5; for (let k = 1; k < n; k++) { const u = (k + (S.t * 3) % 1) / n; if (u < 0.95) PF.rect(Math.round(lerp(a[0], b[0], u)), Math.round(lerp(a[1], b[1], u)), 2, 2, 0xfff3b0, 1); } }
}
function frame(x: number, y: number, w: number, h: number, c: number): void { PF.rect(x + 2, y, w - 4, 1, c, 1); PF.rect(x + 2, y + h - 1, w - 4, 1, c, 1); PF.rect(x, y + 2, 1, h - 4, c, 1); PF.rect(x + w - 1, y + 2, 1, h - 4, c, 1); PF.rect(x + 1, y + 1, 1, 1, c, 1); PF.rect(x + w - 2, y + 1, 1, 1, c, 1); PF.rect(x + 1, y + h - 2, 1, 1, c, 1); PF.rect(x + w - 2, y + h - 2, 1, 1, c, 1); }
function topBar(): void {
  PF.nine('pnl', -6, -10, 228, 28, WHITE, 1); const cs = 1 + coinPop * 0.35; PF.sprx('coin0', 12, 9, 0, cs, cs, WHITE, 1); PF.text(comma(Math.round(S.moneyShown)), 20, 2, 1, GOLD, 1, 0);
  const n = triesOf(R0.gate); for (let i = 0; i < n; i++) PF.spr(i < R0.tries ? 'try1' : 'try0', 128 + i * 11 - (n - 3) * 0, 2, WHITE, 1); PF.text(gateOf(R0.gate).name, 209, 4, 0, CREAM, 1, 1); PF.text('남은 발진', 124, 4, 0, DIM, 1, 1);
}
function numbers(L: Lay, P: number, add: number, mul: number, sc: number): void {
  const e = Math.floor((PF.H - 360) * 0.22), y = 118 + e; PF.text('연료 ' + fmt(add) + '  ×' + fmtMul(mul), L.rx, y, 0, DIM, 1, 0.5);
  const t = fmt(P), w = PF.width(t, 3), f = Math.min(1, 100 / Math.max(1, w)); const ok = P >= NEED; PF.textx(t, L.rx, y + 27, 3, f * sc, 0, ok ? GOLD : CREAM, 1);
  PF.nine('slot', L.rx - 48, y + 45, 96, 9, WHITE, 1); const u = clamp(P / Math.max(1, NEED), 0, 1); PF.rect(L.rx - 45, y + 48, Math.max(1, Math.round(90 * u)), 3, ok ? GOLD : 0xf0802a, 1); PF.text(ok ? '문 뚫을 만함!' : '문까지 약 ' + fmt(NEED), L.rx, y + 55, 0, ok ? GOLD : DIM, 1, 0.5);
}
function drawShop(): void {
  const L = lay(), ig = SCR === 'ignite'; backdrop();
  drawGrid(L, ig); drawParts(L, IG.lit);
  const j = (Math.sin(S.t * 2) + 1) * 0.7, lk = lookT < 0.5 ? 1 + 0.12 * Math.sin(lookT * 6.28) : 1; if (!ig) { drawShip(LK, L.rx, Math.round(20 + (L.gy - 24) + j), 0, lk * 0.9, S.spin, 0, S.t); if (lookT < 0.3) { PF.glow(true); PF.sprx('glow', L.rx, 70, 0, 3, 3, 0xffe0a0, 1 - lookT / 0.3); PF.glow(false); } numbers(L, S.dispP, CC.add, CC.mul, 1 + S.punch * 0.22); }
  if (ig) return;
  topBar(); const w = slotW(); for (let i = 0; i < R0.storeMax; i++) { const x = 8 + i * (w + 1); PF.nine('slot', x, L.store, w, 22, WHITE, 1); if (i < R0.store.length) { const p = R0.store[i]; if (D.on && D.moved && D.uid === p.uid) continue; const d = PARTS[p.id], long = d.h > 2; drawPart(p.id, p.star, long ? 1 : 0, x + w / 2, L.store + 11, false, popOf(p.uid) * (d.w > 2 || long ? 0.8 : 1), 1, WHITE); if (S.sel === p.uid) frame(x, L.store, w, 22, CREAM); } }
  if (R0.store.length === 0) PF.text('창고', 8 + (w + 1) * R0.storeMax / 2, L.store + 6, 0, 0x6b5a68, 1, 0.5);
  for (let i = 0; i < 5; i++) { const k = FKEYS[i], n = CC.fam[k], x = 146 + i * 14; PF.spr('f' + k, x, L.store, WHITE, n > 0 ? 1 : 0.28); PF.text('' + n, x + 5, L.store + 11, 0, CC.tier[k] > 0 ? GOLD : n > 0 ? CREAM : 0x6b5a68, 1, 0.5); if (CC.tier[k] > 0) { PF.glow(true); PF.sprx('glow', x + 4, L.store + 4, 0, 0.45, 0.45, FCOL[k], 0.5 + 0.2 * Math.sin(S.t * 5)); PF.glow(false); } HOT.push({ id: 'fam' + k, x: x - 2, y: L.store - 2, w: 14, h: 26, on: true }); }
  drawInfo(L);
  const own = D.on && D.moved && D.from !== 'shop';
  if (own) { const over = D.y > L.info + 8; const p = partOf(D.uid); PF.nine(over ? 'btnr' : 'btng', 5, L.shop, 206, 74, WHITE, 1); PF.text('여기에 놓으면 팔기', 108, L.shop + 22, 1, CREAM, 1, 0.5); if (p !== undefined) PF.text('+' + sellPrice(R0, p) + '원', 108, L.shop + 40, 1, GOLD, 1, 0.5); }
  else for (let i = 0; i < 4; i++) drawCard(i, 5 + i * 52, L.shop);
  const rc = rollCost(R0); let dy = button('roll', 5, L.btn, 66, 26, 'btng', true); PF.text('새로고침', 38, L.btn + 3 + dy, 0, CREAM, 1, 0.5); PF.text(rc === 0 ? '공짜' : rc + '원', 38, L.btn + 13 + dy, 0, rc === 0 ? GREEN : R0.money >= rc ? GOLD : DIM, 1, 0.5);
  dy = button('launch', 76, L.btn, 135, 26, 'btn', true); PF.text('발진', 143, L.btn + 3 + dy, 2, WHITE, 1, 0.5);
  if (D.on && D.moved) drawDrag(L);
  if (S.msgT > 0) { const mw = PF.width(S.msg, 1) + 18, a = Math.min(1, S.msgT * 4); PF.nine('pnl2', 108 - mw / 2, L.info - 26, mw, 20, WHITE, a); PF.text(S.msg, 108, L.info - 23, 1, 0xffb09a, a, 0.5); }
  drawUiSparks(); drawCoins(); drawPops(); hintShop(L);
}
function drawCard(i: number, x: number, y: number): void {
  const o = R0.shop[i], c = priceOf(o.id), d = PARTS[o.id], sel = S.selShop === i, drag = D.on && D.moved && D.from === 'shop' && D.idx === i, dx = S.shakeId === 'card' + i && S.shakeT > 0 ? Math.round(Math.sin(S.shakeT * 60) * 2) : 0;
  const u = clamp((S.t - i * 0.05) / 0.2, 0, 1), yy = y + Math.round((1 - back(u)) * 26); PF.nine('card' + (d.r - 1), x + dx, yy, 50, 74, WHITE, o.sold ? 0.35 : 1); if (o.sold) return;
  if (sel) frame(x, yy, 50, 74, CREAM); if (!drag) drawPart(o.id, 1, cardRot(o.id), x + 25 + dx, yy + 30, true, sel ? 1 + 0.03 * Math.sin(S.t * 6) : 1, 1, WHITE);
  let n = 0; for (const p of R0.ship) if (p.id === o.id && p.star < 3) n++; for (const p of R0.store) if (p.id === o.id && p.star < 3) n++; if (n > 0) for (let k = 0; k < Math.min(3, n); k++) PF.rect(x + 5 + k * 5, yy + 5, 3, 3, GOLD, 1);
  PF.spr('f' + d.f, x + 6, yy + 61, WHITE, 1); PF.text(c + '', x + 43 + dx, yy + 60, 0, R0.money >= c ? GOLD : 0xc05a4c, 1, 1); PF.spr('coin0', x + 21 + dx, yy + 61, WHITE, 1);
}
function drawInfo(L: Lay): void {
  PF.nine('pnl', 5, L.info, 206, 40, WHITE, 1); const y = L.info; let id = '', star = 1, act = '';
  const p = S.sel > 0 ? partOf(S.sel) : undefined; if (p !== undefined) { id = p.id; star = p.star; act = 'own'; } else if (S.selShop >= 0 && !R0.shop[S.selShop].sold) { id = R0.shop[S.selShop].id; act = 'shop'; }
  if (id === '') { const g = gateOf(R0.gate); if (famTip !== '') { PF.text(FAM[famTip].name + ' 부품을 모으면', 13, y + 5, 1, FCOL[famTip], 1, 0); PF.text('3개: ' + FAM[famTip].text[0], 13, y + 19, 0, CREAM, 1, 0); PF.text('6개: ' + FAM[famTip].text[1], 13, y + 29, 0, CREAM, 1, 0); return; } PF.text(g.name + '까지 발진 ' + R0.tries + '번 남음', 13, y + 6, 1, CREAM, 1, 0); PF.text(g.text === '' ? '부품은 옆에 뭐가 닿느냐로 세짐' : g.text, 13, y + 23, 0, g.text === '' ? DIM : 0xff9a8a, 1, 0); return; }
  const d = PARTS[id]; PF.spr('f' + d.f, 13, y + 6, WHITE, 1); PF.text(d.name, 26, y + 4, 1, FCOL[d.f], 1, 0); for (let i = 0; i < star; i++) PF.spr('star', 32 + PF.width(d.name, 1) + i * 9, y + 6, WHITE, 1);
  const ls = PF.wrap(d.d(d.v[star - 1], d.u[star - 1]), 0, 190); for (let i = 0; i < Math.min(2, ls.length); i++) PF.text(ls[i], 13, y + 18 + i * 10, 0, CREAM, 1, 0);
  if (act === 'own' && p !== undefined) { if (d.w !== d.h) { const dy = button('rot', 126, y + 3, 36, 14, 'btng', true); PF.text('돌리기', 144, y + 5 + dy, 0, CREAM, 1, 0.5); } const dy = button('sell', 165, y + 3, 42, 14, 'btng', true); PF.text('팔기 ' + sellPrice(R0, p), 186, y + 5 + dy, 0, GOLD, 1, 0.5); }
  else if (act === 'shop') { const ok = R0.money >= priceOf(id), dy = button('buy', 159, y + 3, 48, 14, ok ? 'btn' : 'btng', true); PF.text('사기 ' + priceOf(id), 183, y + 5 + dy, 0, ok ? INK : DIM, 1, 0.5); }
}
let famTip = '';
function drawDrag(L: Lay): void {
  const d = PARTS[D.id], w = D.rot === 1 ? d.h : d.w, h = D.rot === 1 ? d.w : d.h; if (D.gx >= 0) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) PF.spr('ghost', L.gx + (D.gx + x) * CELL, L.gy + (D.gy + y) * CELL, D.ok === 2 ? 0x9cd68a : 0xf5c042, 0.45);
  const x = Math.round(D.x), y = Math.round(D.y) - 16; PF.rect(x - w * 10 + 2, y - h * 10 + 4, w * CELL, h * CELL, INK, 0.35); drawPart(D.id, D.star, D.rot, x, y, true, 1.08, 1, WHITE);
}
function hintShop(L: Lay): void {
  if (HINTS >= 2 || D.on || SCR !== 'shop') return; const b = Math.round(Math.sin(S.t * 5) * 2);
  if (HINTS === 0) { PF.nine('btn', L.gx + 3, L.gy + 108 + b, 94, 30, WHITE, 1); PF.text('부품을 끌어서', L.gx + 50, L.gy + 113 + b, 0, INK, 1, 0.5); PF.text('칸에 놓기', L.gx + 50, L.gy + 124 + b, 0, INK, 1, 0.5); if (R0.ship.length > 1) HINTS = 1;
    if (S.t > 0.8) { let i = 0; while (i < 3 && R0.shop[i].sold) i++; const u = easeOut(clamp(((S.t * 0.6) % 1) * 1.5, 0, 1)), id = R0.shop[i].id, x = lerp(30 + i * 52, L.gx + 50, u), y = lerp(L.shop + 30, L.gy + 24, u); drawPart(id, 1, cardRot(id), x, y, true, 1, 0.75, WHITE); PF.sprx('puff2', x + 6, y + 12, 0, 1, 1, 0xffffff, 0.9); } }
  else if (R0.money < 30) { PF.nine('btn', 88, L.btn - 22 + b, 112, 18, WHITE, 1); PF.text('다 됐으면 발진', 144, L.btn - 18 + b, 0, INK, 1, 0.5); }
}
/* 조립장 배경: 땅 단면과 작업등 */
function backdrop(): void {
  PF.begin(0); const k = R0 === undefined ? 0 : RUNK; PF.ground(200, 108, 9999, k, k, 99999, -9999, 0, 0); PF.ambient(0.34, 0.29, 0.33); PF.light(162, 60, 150, 0.62, 0.5, 0.34); PF.light(40, 40, 120, 0.2, 0.16, 0.14); compose();
}
let RUNK = 0;
function stepShop(dt: number): void {
  S.t += dt; S.spin += dt * 0.35; S.shakeT -= dt; S.msgT -= dt; S.glowT -= dt; S.cellT += dt; lookT += dt; S.punch = Math.max(0, S.punch - dt * 5); S.dispP = Math.abs(S.dispP - CC.P) < Math.max(1, CC.P * 0.004) ? CC.P : lerp(S.dispP, CC.P, Math.min(1, dt * 13)); S.moneyShown = Math.abs(S.moneyShown - R0.money) < 1 ? R0.money : lerp(S.moneyShown, R0.money, Math.min(1, dt * 12)); stepUi(dt); stepCoins(dt); stepPops(dt);
}

/* ---------- 점화 ---------- 부품이 하나씩 켜지고 숫자가 자란다 */
const IG = { i: 0, t: 0, wait: 0, P: 0, mul: 1, add: 0, lit: {} as { [k: string]: number }, c: 0, phase: 0, y: 0, vy: 0, fast: 1, big: 1, last: '', lastC: 0, lastT: 9 };
let IC: Calc;
function startIgnite(): void { IC = calc(R0, false); SCR = 'ignite'; IG.i = 0; IG.t = 0; IG.wait = 0.32; IG.P = hasRelic(R0, 'start') ? 200 : 40; IG.add = IG.P; IG.mul = 1; IG.lit = {}; IG.phase = 0; IG.y = 0; IG.vy = 0; IG.fast = 1; IG.big = 1; IG.lastT = 9; S.sel = 0; S.selShop = -1; famTip = ''; if (HINTS < 2) HINTS = 2; sfx('lever', 0.9, 1); hit(3, 1, 0); }
function stepIgnite(rdt: number): void {
  const dt = rdt * IG.fast; S.t += rdt; S.spin += dt * (0.5 + IG.i * 0.3 + IG.phase * 8); IG.t += dt; IG.lastT += rdt; IG.big = lerp(IG.big, 1, Math.min(1, rdt * 9)); for (const p of R0.ship) { const g = IG.lit['u' + p.uid]; if (g !== undefined) IG.lit['u' + p.uid] = Math.max(0.12, g - rdt * 2.4); } stepUi(rdt); stepPops(rdt);
  if (IG.phase === 0) {
    IG.wait -= dt; if (IG.wait > 0) return;
    if (IG.i >= IC.steps.length) { IG.phase = 1; IG.t = 0; IG.P = IC.P; IG.big = 1.7; hit(6, 4, 0.05); blink(0.2, 0xffd890); sfx('slam', 1, 0.7); return; }
    const s = IC.steps[IG.i], n = IG.i, L = lay(); IG.P = s.to; let x = 162, y = 80, c = CREAM; const p = s.uid > 0 ? partOf(s.uid) : undefined;
    if (p !== undefined) { const q = centerOf(p); x = q[0]; y = q[1]; c = FCOL[PARTS[p.id].f]; IG.lit['u' + p.uid] = 1; popPart(p.uid); } else { c = s.kind === 'mixed' ? CREAM : FCOL[s.kind]; pop(s.kind === 'mixed' ? '잡동사니' : FAM[s.kind].name + ' 시너지', L.rx, 78, 1, c, 0.9, 1); }
    if (s.kind === 'add') { IG.add = s.to; IG.big = 1.15; pop('+' + fmt(s.v), x, y - 8, 1, c, 0.7, 1.1); burst(x, y, 5, 90, c); sfx('add', 0.55, Math.pow(2, Math.min(24, n) / 12)); hit(0.8, 0, 0); IG.wait = Math.max(0.05, 0.17 * Math.pow(0.93, n)); }
    else { IG.mul *= s.v; const b = clamp(log2(s.v), 0.3, 3); IG.big = 1.25 + b * 0.2; pop('×' + fmtMul(s.v), x, y - 8, 2, c, 0.62, 1 + b * 0.18); burst(x, y, 10 + Math.round(b * 8), 150 + b * 60, c); sfx('mul', 0.6 + b * 0.13, 0.85 + Math.min(1, n * 0.03)); hit(2 + b * 2, 0.5 + b * 0.5, 0.02); IG.wait = Math.max(0.09, 0.27 * Math.pow(0.95, n)); }
    IG.i++;
  } else if (IG.phase === 1) { hit(1 + IG.t * 5, 0, 0); if (IG.t > 0.55) { IG.phase = 2; IG.t = 0; sfx('launch', 0.9, 1.1); hit(9, 4, 0); blink(0.3, 0xffc070); } }
  else { IG.vy += 2600 * dt; IG.y += IG.vy * dt; if (IG.y > PF.H + 60) { SCR = 'fly'; startFly(R0, IC); } }
}
function drawIgnite(): void {
  drawShop(); const L = lay(), x = L.rx + (IG.phase > 0 ? rnd(-1.5, 1.5) : 0), y = 20 + (L.gy - 24) - IG.y, H = PF.H, j = IG.phase === 0 ? Math.min(0.5, IG.i * 0.05) : IG.phase === 1 ? 0.6 + IG.t : 1.7;
  drawShip(LK, Math.round(x), Math.round(y), 0, 0.9, S.spin, j, S.t); if (IG.phase > 0) { PF.glow(true); PF.sprx('glow', x, y + 118, 0, 2.4, 2.8, LK.curse ? 0x9a5bc0 : LK.volt ? 0x58a8ea : 0xff9040, 0.8); PF.glow(false); }
  const yy = L.store + Math.floor((H - L.store) * 0.42), t = fmt(Math.round(IG.P)), w = PF.width(t, 3), f = Math.min(1.7, 176 / Math.max(1, w)); PF.nine('pnl', 8, yy - 52, 200, 104, WHITE, 1);
  PF.text(IG.mul > 1 ? '연료 ' + fmt(IG.add) + '  ×' + fmtMul(IG.mul) : '연료', 108, yy - 42, 1, DIM, 1, 0.5); PF.textx(t, 108, yy + 4, 3, f * IG.big, IG.big > 1.1 ? (IG.big - 1) * 0.08 * (IG.i % 2 === 0 ? 1 : -1) : 0, IG.P >= NEED ? GOLD : CREAM, 1); PF.nine('slot', 24, yy + 34, 168, 10, WHITE, 1); PF.rect(27, yy + 37, Math.max(1, Math.round(162 * clamp(IG.P / Math.max(1, NEED), 0, 1))), 4, IG.P >= NEED ? GOLD : 0xf0802a, 1);
  drawUiSparks(); drawPops();
}
