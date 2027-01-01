/* The DRILL - 화면 도구: 색, 알갱이, 떠오르는 글자, 흔들림, 소리 묶음 */
interface Platform {
  W: number; H: number;
  begin(layer: number): void; compose(shx: number, shy: number): void; end(split: number, flash: number, c: number): void;
  ground(cam: number, tipX: number, tipY: number, k0: number, k1: number, edge: number, refill: number, heat: number, t: number): void;
  band(y0: number, y1: number): void; stamp(x: number, y: number, rx: number, ry: number): void;
  ambient(r: number, g: number, b: number): void; light(x: number, y: number, r: number, cr: number, cg: number, cb: number): void; cone(x: number, y: number, s: number): void;
  spr(n: string, x: number, y: number, c: number, a: number): void; sprx(n: string, cx: number, cy: number, rot: number, sx: number, sy: number, c: number, a: number): void;
  nine(n: string, x: number, y: number, w: number, h: number, c: number, a: number): void; rect(x: number, y: number, w: number, h: number, c: number, a: number): void;
  bit(cx: number, cy: number, w: number, h: number, rot: number, c: number, a: number): void; glow(on: boolean): void; sw(n: string): number; sh(n: string): number;
  text(s: string, x: number, y: number, f: number, c: number, a: number, al: number): void; textx(s: string, cx: number, cy: number, f: number, sc: number, rot: number, c: number, a: number): void;
  clip(x: number, y: number, w: number, h: number): void; noclip(): void;
  width(s: string, f: number): number; wrap(s: string, f: number, w: number): string[];
  play(n: string, vol: number, rate: number): void; loop(n: string, vol: number, rate: number): void; mute(on: boolean): void;
  load(k: string): string; save(k: string, v: string): void;
}
declare const PF: Platform;

const WHITE = 0xffffff, INK = 0x120d16, CREAM = 0xf6ead0, DIM = 0xa8949c, GOLD = 0xf5c042, SKY = 0x7cc4f0, RED = 0xe8573c, GREEN = 0x9cd68a, ORANGE = 0xffa764, TEAL = 0x74e0cc, VIOLET = 0xd09af0;
const FCOL: { [k: string]: number } = { F: 0xffa060, E: 0x86ccf6, G: 0xc6d0d6, C: 0xd6a2f2, M: 0xf5c84c, B: 0x74e0cc };
const CHIPC: number[][] = [[0x4a2d22, 0x86543a, 0xc99567], [0x2b3d2e, 0x50694a, 0x9cb780], [0x303241, 0x55596d, 0x9aa2b0], [0x564032, 0x8a6a50, 0xc4a27e], [0x35202a, 0x85523f, 0xfcc04a], [0x37383f, 0x5f616a, 0x9d9fa4]];

function clamp(v: number, a: number, b: number): number { return v < a ? a : v > b ? b : v; }
function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
function rnd(a: number, b: number): number { return a + Math.random() * (b - a); }
function rndi(n: number): number { return Math.min(n - 1, Math.floor(Math.random() * n)); }
function log2(x: number): number { return Math.log(x) / 0.6931471805599453; }
function easeOut(t: number): number { const u = 1 - clamp(t, 0, 1); return 1 - u * u * u; }
function back(t: number): number { const u = clamp(t, 0, 1) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
function wave(n: number): number { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }

/* ---------- 알갱이 ---------- 땅 좌표(위가 +). kind 0 조각, 1 돌 부스러기, 2 먼지, 3 불똥, 4 불꽃, 5 고리 */
interface Grain { on: boolean; k: number; x: number; y: number; vx: number; vy: number; t: number; m: number; s: number; c: number; r: number; vr: number; g: number; n: string; }
const GR: Grain[] = []; let grI = 0;
const GR_MAX = 620;
function grain(k: number, x: number, y: number, vx: number, vy: number, m: number, s: number, c: number, g: number): Grain {
  if (GR.length < GR_MAX) GR.push({ on: false, k: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, m: 1, s: 1, c: 0, r: 0, vr: 0, g: 0, n: '' });
  grI = (grI + 1) % GR.length; const p = GR[grI];
  p.on = true; p.k = k; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.t = 0; p.m = m; p.s = s; p.c = c; p.g = g; p.r = Math.random() * 6.28; p.vr = rnd(-9, 9); p.n = ''; return p;
}
function stepGrains(dt: number): void {
  for (const p of GR) { if (!p.on) continue; p.t += dt; if (p.t >= p.m) { p.on = false; continue; } p.vy -= p.g * dt; const d = p.k === 2 ? 1 - 3 * dt : 1 - 0.8 * dt; p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; }
}
function drawGrains(cam: number, lo: number, hi: number): void {
  const H = PF.H;
  for (const p of GR) {
    if (!p.on || p.k < lo || p.k > hi) continue; const y = H - (p.y - cam); if (y < -20 || y > H + 20) continue; const u = p.t / p.m;
    if (p.k === 0) { const s = Math.max(1, Math.round(p.s * (1 - u * 0.6))); PF.rect(Math.round(p.x), Math.round(y), s, s, p.c, 1); }
    else if (p.k === 1) PF.sprx(p.n, Math.round(p.x), Math.round(y), p.r, 1, 1, WHITE, 1);
    else if (p.k === 2) { const i = p.s > 1.4 ? 2 : p.s > 0.8 ? 1 : 0; PF.sprx('puff' + (u < 0.35 ? i : Math.max(0, i - 1)), Math.round(p.x), Math.round(y), 0, 1, 1, p.c, u < 0.55 ? 1 : (1 - u) * 1.8); }
    else if (p.k === 3) { const l = Math.min(12, Math.sqrt(p.vx * p.vx + p.vy * p.vy) * 0.028) + 1; PF.bit(p.x, y, l, p.s, Math.atan2(-p.vy, p.vx), u < 0.4 ? 0xfff3b0 : p.c, 1); }
    else if (p.k === 4) { const s = Math.max(1, Math.round(p.s * (1 - u))); const c = u < 0.25 ? 0xfff3b0 : u < 0.5 ? p.c : u < 0.75 ? 0xc8411f : 0x5a231a; PF.rect(Math.round(p.x - s / 2), Math.round(y - s / 2), s, s, c, 1); }
    else if (p.k === 5) { const n = 26, r = p.s * easeOut(u); for (let i = 0; i < n; i++) { const a = i / n * 6.283; PF.bit(p.x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.27, Math.max(1, 5 * (1 - u)), a + 1.571, p.c, 1); } }
  }
}
function debris(k: number, x: number, y: number, n: number, pow: number, hard: boolean): void {
  const c = CHIPC[k % 6];
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28), v = pow * rnd(0.25, 1);
    if (Math.random() < 0.4) { const p = grain(1, x + Math.cos(a) * 5, y + Math.sin(a) * 5, Math.cos(a) * v, Math.sin(a) * v + pow * 0.3, rnd(0.45, 1), 1, WHITE, 620); p.n = (hard ? 'chiph' : 'chip' + (k % 6)) + rndi(4); }
    else grain(0, x + Math.cos(a) * 5, y + Math.sin(a) * 5, Math.cos(a) * v, Math.sin(a) * v + pow * 0.3, rnd(0.3, 0.8), rnd(1, 4), hard ? 0x94b8d2 : c[rndi(3)], 620);
  }
}
function sparks(x: number, y: number, n: number, pow: number, c: number): void { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = pow * rnd(0.3, 1); grain(3, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.12, 0.42), Math.random() < 0.3 ? 2 : 1, c, 420); } }
function dust(x: number, y: number, n: number, pow: number, c: number): void { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28); grain(2, x + Math.cos(a) * 6, y + Math.sin(a) * 6, Math.cos(a) * pow * rnd(0.3, 1), Math.sin(a) * pow * rnd(0.3, 1), rnd(0.3, 0.8), rnd(0.4, 2), c, -20); } }
function ring(x: number, y: number, r: number, c: number, m: number): void { grain(5, x, y, 0, 0, m, r, c, 0); }

/* ---------- 떠오르는 글자 ---------- 화면 좌표 */
interface Pop { s: string; x: number; y: number; vy: number; t: number; m: number; f: number; c: number; sc: number; }
let POPS: Pop[] = [];
function pop(s: string, x: number, y: number, f: number, c: number, m: number, sc: number): void { POPS.push({ s, x, y, vy: -26, t: 0, m, f, c, sc }); if (POPS.length > 26) POPS.splice(0, 1); }
function stepPops(dt: number): void { let j = 0; for (let i = 0; i < POPS.length; i++) { const p = POPS[i]; p.t += dt; p.y += p.vy * dt; p.vy *= 1 - 3 * dt; if (p.t < p.m) { POPS[j] = p; j++; } } if (j < POPS.length) POPS.splice(j, POPS.length - j); }
function drawPops(): void { for (const p of POPS) { const u = p.t / p.m, s = p.sc * (p.t < 0.14 ? 0.4 + 0.9 * easeOut(p.t / 0.14) : p.t < 0.22 ? lerp(1.3, 1, (p.t - 0.14) / 0.08) : 1); const a = u > 0.75 ? (1 - u) * 4 : 1; if (p.f < 2) shadowx(p.s, Math.round(p.x), Math.round(p.y), p.f, s, a); PF.textx(p.s, Math.round(p.x), Math.round(p.y), p.f, s, 0, p.c, a); } }
function shadowx(s: string, x: number, y: number, f: number, sc: number, a: number): void { for (let i = 0; i < 4; i++) PF.textx(s, x + (i === 0 ? -1 : i === 1 ? 1 : 0), y + (i === 2 ? -1 : i === 3 ? 1 : 0), f, sc, 0, INK, a); }
/* 땅 위에 얹는 작은 글자: 어두운 테두리를 둘러 읽히게 한다 */
function label(s: string, x: number, y: number, f: number, c: number, a: number, al: number): void { for (let i = 0; i < 8; i++) PF.text(s, x + [-1, 1, 0, 0, -1, 1, -1, 1][i], y + [0, 0, -1, 1, -1, -1, 1, 1][i], f, INK, a, al); PF.text(s, x, y, f, c, a, al); }

/* ---------- 돈이 날아가는 동전 ---------- 화면 좌표 */
interface Coin { x: number; y: number; vx: number; vy: number; t: number; v: number; tx: number; ty: number; }
let COINS: Coin[] = [];
let coinPop = 0;
function coin(x: number, y: number, n: number, v: number, tx: number, ty: number): void { for (let i = 0; i < n && COINS.length < 60; i++) { const a = rnd(0, 6.28), p = rnd(40, 150); COINS.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - 40, t: -rnd(0, 0.12), v: i === 0 ? v : 0, tx, ty }); } }
function stepCoins(dt: number): void {
  let j = 0;
  for (let i = 0; i < COINS.length; i++) {
    const c = COINS[i]; c.t += dt; const k = clamp(c.t * 3, 0, 1); c.vx = lerp(c.vx, (c.tx - c.x) * 9, k * Math.min(1, dt * 14)); c.vy = lerp(c.vy, (c.ty - c.y) * 9, k * Math.min(1, dt * 14)); c.x += c.vx * dt; c.y += c.vy * dt;
    if (c.t > 0.2 && Math.abs(c.x - c.tx) + Math.abs(c.y - c.ty) < 12 || c.t > 1.4) { coinPop = 1; if (c.v > 0) sfx('coin', 0.28, rnd(0.95, 1.1)); } else { COINS[j] = c; j++; }
  }
  if (j < COINS.length) COINS.splice(j, COINS.length - j); coinPop = Math.max(0, coinPop - dt * 7);
}
function drawCoins(): void { for (const c of COINS) PF.sprx('coin' + (Math.floor(c.t * 18 + c.x) % 4 + 4) % 4, Math.round(c.x), Math.round(c.y), 0, 1, 1, WHITE, 1); }

/* ---------- 화면 흔들림, 번쩍임, 멈칫 ---------- */
let shake = 0, split = 0, flash = 0, flashC = WHITE, freeze = 0, clockT = 0;
function hit(sh: number, sp: number, fz: number): void { shake = Math.max(shake, sh); split = Math.max(split, sp * 0.45); freeze = Math.max(freeze, fz); }
function blink(a: number, c: number): void { flash = Math.max(flash, a); flashC = c; }
function stepFeel(dt: number): void { shake = Math.max(0, shake - dt * (8 + shake * 5)); split = Math.max(0, split - dt * (3 + split * 5)); flash = Math.max(0, flash - dt * 3.4); }
const lastPlay: { [k: string]: number } = {};
function sfx(n: string, v: number, r: number): void { if (DEMO) return; const l = lastPlay[n]; if (l !== undefined && clockT - l < 0.028) return; lastPlay[n] = clockT; PF.play(n, v, r); }
