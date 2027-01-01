"use strict";
const WHITE = 0xffffff, INK = 0x120d16, CREAM = 0xf6ead0, DIM = 0xa8949c, GOLD = 0xf5c042, SKY = 0x7cc4f0, RED = 0xe8573c, GREEN = 0x9cd68a, ORANGE = 0xffa764, VIOLET = 0xd09af0;
const FCOL = { F: 0xffa060, E: 0x86ccf6, G: 0xc6d0d6, C: 0xd6a2f2, M: 0xf5c84c, X: 0x9cd68a, any: 0xf6ead0, empty: 0xd6a2f2, N: 0xeadfc8 };
const CHIPC = [[0x4a2d22, 0x86543a, 0xc99567], [0x2b3d2e, 0x50694a, 0x9cb780], [0x3b3d4e, 0x757b8e, 0xc5cccf], [0xa1733f, 0xddb46a, 0xfbe8b4], [0x35202a, 0x85523f, 0xfcc04a], [0x45474f, 0x7c7e86, 0xc6c7c6]];
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function rndi(n) { return Math.min(n - 1, Math.floor(Math.random() * n)); }
function log2(x) { return Math.log(x) / 0.6931471805599453; }
function easeOut(t) { const u = 1 - clamp(t, 0, 1); return 1 - u * u * u; }
function back(t) { const u = clamp(t, 0, 1) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }
function wave(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
const GR = [];
let grI = 0;
const GR_MAX = 900;
function grain(k, x, y, vx, vy, m, s, c, g) {
    if (GR.length < GR_MAX)
        GR.push({ on: false, k: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, m: 1, s: 1, c: 0, r: 0, vr: 0, g: 0, n: '' });
    grI = (grI + 1) % GR.length;
    const p = GR[grI];
    p.on = true;
    p.k = k;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.t = 0;
    p.m = m;
    p.s = s;
    p.c = c;
    p.g = g;
    p.r = Math.random() * 6.28;
    p.vr = rnd(-9, 9);
    p.n = '';
    return p;
}
function stepGrains(dt) {
    for (const p of GR) {
        if (!p.on)
            continue;
        p.t += dt;
        if (p.t >= p.m) {
            p.on = false;
            continue;
        }
        p.vy -= p.g * dt;
        const d = p.k === 2 ? 1 - 3 * dt : 1 - 0.8 * dt;
        p.vx *= d;
        p.vy *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
    }
}
function drawGrains(cam, lo, hi) {
    const H = PF.VH;
    for (const p of GR) {
        if (!p.on || p.k < lo || p.k > hi)
            continue;
        const y = H - (p.y - cam);
        if (y < -20 || y > H + 20)
            continue;
        const u = p.t / p.m;
        if (p.k === 0) {
            const s = Math.max(1, Math.round(p.s * (1 - u * 0.6)));
            PF.rect(Math.round(p.x), Math.round(y), s, s, p.c, 1);
        }
        else if (p.k === 1)
            PF.sprx(p.n, Math.round(p.x), Math.round(y), p.r, 1, 1, WHITE, 1);
        else if (p.k === 6)
            PF.sprx(p.n, Math.round(p.x), Math.round(y), p.r, p.s, p.s, WHITE, u < 0.7 ? 1 : (1 - u) * 3.3);
        else if (p.k === 2) {
            const i = p.s > 1.4 ? 2 : p.s > 0.8 ? 1 : 0;
            PF.sprx('puff' + (u < 0.35 ? i : Math.max(0, i - 1)), Math.round(p.x), Math.round(y), 0, 1, 1, p.c, u < 0.55 ? 1 : (1 - u) * 1.8);
        }
        else if (p.k === 3) {
            const l = Math.min(12, Math.sqrt(p.vx * p.vx + p.vy * p.vy) * 0.028) + 1;
            PF.bit(p.x, y, l, p.s, Math.atan2(-p.vy, p.vx), u < 0.4 ? 0xfff3b0 : p.c, 1);
        }
        else if (p.k === 4) {
            const s = Math.max(1, Math.round(p.s * (1 - u)));
            const c = u < 0.25 ? 0xfff3b0 : u < 0.5 ? p.c : u < 0.75 ? 0xc8411f : 0x5a231a;
            PF.rect(Math.round(p.x - s / 2), Math.round(y - s / 2), s, s, c, 1);
        }
        else if (p.k === 5) {
            const n = 26, r = p.s * easeOut(u);
            for (let i = 0; i < n; i++) {
                const a = i / n * 6.283;
                PF.bit(p.x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.27, Math.max(1, 5 * (1 - u)), a + 1.571, p.c, 1);
            }
        }
    }
}
/* 큰 조각: 바위가 쩍 갈라져 덩어리로 튄다 */
function chunks(k, x, y, n, r, pow) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(-0.3, 0.3), v = pow * rnd(0.6, 1.1), p = grain(6, x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, Math.cos(a) * v, Math.sin(a) * v + pow * 0.5, rnd(0.55, 0.95), rnd(0.28, 0.5) * r / 16, WHITE, 760); p.n = 'st' + (k % 6) + '0' + rndi(3); } }
function debris(k, x, y, n, pow, hard) {
    const c = CHIPC[k % 6];
    for (let i = 0; i < n; i++) {
        const a = rnd(0, 6.28), v = pow * rnd(0.25, 1);
        if (Math.random() < 0.4) {
            const p = grain(1, x + Math.cos(a) * 5, y + Math.sin(a) * 5, Math.cos(a) * v, Math.sin(a) * v + pow * 0.3, rnd(0.45, 1), 1, WHITE, 620);
            p.n = (hard ? 'chiph' : 'chip' + (k % 6)) + rndi(4);
        }
        else
            grain(0, x + Math.cos(a) * 5, y + Math.sin(a) * 5, Math.cos(a) * v, Math.sin(a) * v + pow * 0.3, rnd(0.3, 0.8), rnd(1, 4), hard ? 0x94b8d2 : c[rndi(3)], 620);
    }
}
function sparks(x, y, n, pow, c) { for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28), v = pow * rnd(0.3, 1);
    grain(3, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.12, 0.42), Math.random() < 0.3 ? 2 : 1, c, 420);
} }
function dust(x, y, n, pow, c) { for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28);
    grain(2, x + Math.cos(a) * 6, y + Math.sin(a) * 6, Math.cos(a) * pow * rnd(0.3, 1), Math.sin(a) * pow * rnd(0.3, 1), rnd(0.3, 0.8), rnd(0.4, 2), c, -20);
} }
function ring(x, y, r, c, m) { grain(5, x, y, 0, 0, m, r, c, 0); }
let POPS = [];
function pop(s, x, y, f, c, m, sc) { POPS.push({ s, x, y, vy: -26, t: 0, m, f, c, sc }); if (POPS.length > 26)
    POPS.splice(0, 1); }
function stepPops(dt) { let j = 0; for (let i = 0; i < POPS.length; i++) {
    const p = POPS[i];
    p.t += dt;
    p.y += p.vy * dt;
    p.vy *= 1 - 3 * dt;
    if (p.t < p.m) {
        POPS[j] = p;
        j++;
    }
} if (j < POPS.length)
    POPS.splice(j, POPS.length - j); }
function drawPops() { for (const p of POPS) {
    const u = p.t / p.m, s = p.sc * (p.t < 0.14 ? 0.4 + 0.9 * easeOut(p.t / 0.14) : p.t < 0.22 ? lerp(1.3, 1, (p.t - 0.14) / 0.08) : 1);
    const a = u > 0.75 ? (1 - u) * 4 : 1;
    if (p.f < 2)
        shadowx(p.s, Math.round(p.x), Math.round(p.y), p.f, s, a);
    PF.textx(p.s, Math.round(p.x), Math.round(p.y), p.f, s, 0, p.c, a);
} }
function shadowx(s, x, y, f, sc, a) { for (let i = 0; i < 4; i++)
    PF.textx(s, x + (i === 0 ? -1 : i === 1 ? 1 : 0), y + (i === 2 ? -1 : i === 3 ? 1 : 0), f, sc, 0, INK, a); }
/* 땅 위에 얹는 작은 글자: 어두운 테두리를 둘러 읽히게 한다 */
function label(s, x, y, f, c, a, al) { for (let i = 0; i < 8; i++)
    PF.text(s, x + [-1, 1, 0, 0, -1, 1, -1, 1][i], y + [0, 0, -1, 1, -1, -1, 1, 1][i], f, INK, a, al); PF.text(s, x, y, f, c, a, al); }
let COINS = [];
let coinPop = 0;
function coin(x, y, n, v, tx, ty) { for (let i = 0; i < n && COINS.length < 60; i++) {
    const a = rnd(0, 6.28), p = rnd(40, 150);
    COINS.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - 40, t: -rnd(0, 0.12), v: i === 0 ? v : 0, tx, ty });
} }
function stepCoins(dt) {
    let j = 0;
    for (let i = 0; i < COINS.length; i++) {
        const c = COINS[i];
        c.t += dt;
        const k = clamp(c.t * 3, 0, 1);
        c.vx = lerp(c.vx, (c.tx - c.x) * 9, k * Math.min(1, dt * 14));
        c.vy = lerp(c.vy, (c.ty - c.y) * 9, k * Math.min(1, dt * 14));
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.t > 0.2 && Math.abs(c.x - c.tx) + Math.abs(c.y - c.ty) < 12 || c.t > 1.4) {
            coinPop = 1;
            if (c.v > 0)
                sfx('coin', 0.28, rnd(0.95, 1.1));
        }
        else {
            COINS[j] = c;
            j++;
        }
    }
    if (j < COINS.length)
        COINS.splice(j, COINS.length - j);
    coinPop = Math.max(0, coinPop - dt * 7);
}
function drawCoins() { for (const c of COINS)
    PF.sprx('coin' + (Math.floor(c.t * 18 + c.x) % 4 + 4) % 4, Math.round(c.x), Math.round(c.y), 0, 1, 1, WHITE, 1); }
/* ---------- 화면 흔들림, 번쩍임, 멈칫 ---------- */
let zoom = 0, shake = 0, split = 0, flash = 0, flashC = WHITE, freeze = 0, clockT = 0;
function hit(sh, sp, fz) { shake = Math.max(shake, sh); split = Math.max(split, sp * 0.45); freeze = Math.max(freeze, fz); }
function blink(a, c) { flash = Math.max(flash, a); flashC = c; }
function punch(z) { zoom = Math.max(zoom, z); }
function stepFeel(dt) { zoom = Math.max(0, zoom - dt * (0.05 + zoom * 7)); shake = Math.max(0, shake - dt * (8 + shake * 5)); split = Math.max(0, split - dt * (3 + split * 5)); flash = Math.max(0, flash - dt * 3.4); }
const lastPlay = {};
function sfx(n, v, r) { if (DEMO)
    return; const l = lastPlay[n]; if (l !== undefined && clockT - l < 0.028)
    return; lastPlay[n] = clockT; PF.play(n, v, r); }
