"use strict";
const KEYLOOK = { furnace: 'fire', flame: 'fire', powder: 'fire', coil: 'volt', rod: 'volt', amp: 'volt', storm: 'volt', cell: 'volt', fusebox: 'volt', dynamo: 'volt', ember: 'fire', lava: 'fire', press: 'saw', pact: 'curse', lantern: 'curse', sprayer: 'gold', ingot: 'gold', shaft: 'saw', spring: 'saw', heart: 'curse', rage: 'curse', wisp: 'curse', leech: 'curse', engine: 'gold', plate: 'gold', safe: 'gold', piggy: 'gold', sun: 'fire', tesla: 'volt', titan: 'saw', devil: 'curse', hole: 'curse', midas: 'gold' };
function lookOf(s) {
    const l = { fire: false, volt: false, saw: false, curse: false, gold: false };
    for (const p of s.ship) {
        const k = KEYLOOK[p.id];
        if (k === 'fire' || (p.id === 'boiler' && p.lv >= 2))
            l.fire = true;
        if (k === 'volt')
            l.volt = true;
        if (k === 'saw')
            l.saw = true;
        if (k === 'curse')
            l.curse = true;
        if (k === 'gold')
            l.gold = true;
    }
    return l;
}
function lookKey(l) { return (l.fire ? 'F' : '-') + (l.volt ? 'E' : '-') + (l.saw ? 'S' : '-') + (l.curse ? 'C' : '-') + (l.gold ? 'G' : '-'); }
/* (tx,ty)는 드릴 끝. rot 은 기울기(라디안), jet 0~2 는 불꽃 세기 */
let DS = 1;   // 드릴 크기. 드릴만 아래를 붙들고 커진다
function shipPart(n, tx, ty, rot, sc, a) {
    const an = ANCH[n], k = n.startsWith('tip') ? DS : 1, h = PF.sh(n), ox = (an[0] + PF.sw(n) / 2) * sc, oy = (an[1] + 52 + h - h / 2 * k) * sc, c = Math.cos(rot), s = Math.sin(rot);
    PF.sprx(n, tx + ox * c - oy * s, ty + ox * s + oy * c, rot, sc * k, sc * k, WHITE, a);
}
function drawShip(l, tx, ty, rot, sc, spin, jet, t) {
    const c = Math.cos(rot), s = Math.sin(rot), at = (ox, oy) => [tx + (ox * c - oy * s) * sc, ty + (ox * s + oy * c) * sc];
    const f = Math.floor(t * 16) % 3, col = l.curse ? 'C' : l.volt ? 'E' : 'A';
    if (jet > 0.02) {
        const w = (0.8 + 0.25 * Math.min(jet, 1.4)) * sc, h = (0.35 + 0.65 * jet) * sc, q = at(0, 95 + 22 * h / sc);
        PF.sprx('jet' + col + f, q[0], q[1], rot, w, h, WHITE, 1);
        if (l.fire)
            for (const sx of [-25, 25]) {
                const e = at(sx, 94 + 10 * jet);
                PF.sprx('jet' + (l.curse ? 'C' : 'A') + (f + 1) % 3, e[0], e[1], rot, 0.45 * sc, 0.42 * jet * sc + 0.05, WHITE, 1);
            }
    }
    if (l.saw)
        for (const sx of [-25, 25]) {
            const e = at(sx, 62);
            PF.sprx('saw' + Math.floor(spin * 9) % 2, e[0], e[1], spin * 2 * (sx > 0 ? 1 : -1), sc, sc, WHITE, 1);
        }
    shipPart('body' + (l.gold ? (l.curse ? 'GC' : 'G') : l.curse ? 'C' : 'A'), tx, ty, rot, sc, 1);
    shipPart('tip' + (l.fire ? 'F' : l.gold ? 'G' : 'A') + (Math.floor(spin * 6) % 6), tx, ty, rot, sc, 1);
    shipPart('win' + (l.curse ? 'C' : l.volt ? 'E' : l.fire ? 'F' : 'A'), tx, ty, rot, sc, 1);
    if (l.fire)
        shipPart('addF', tx, ty, rot, sc, 1);
    if (l.volt) {
        shipPart('addE', tx, ty, rot, sc, 1);
        const n = Math.floor(t * 20);
        for (let b = 0; b < 2; b++) {
            let y0 = 34 + b * 4;
            for (let i = 0; i < 8; i++) {
                const y1 = 34 + (wave(n * 1.3 + i * 7 + b * 31) - 0.5) * 12, p = at(-21 + i * 5.4 + 2.7, (y0 + y1) / 2);
                PF.bit(p[0], p[1], Math.sqrt(29 + (y1 - y0) * (y1 - y0)) * sc, 1, rot + Math.atan2(y1 - y0, 5.4), b === 0 ? 0xf4ffff : 0x58a8ea, 1);
                y0 = y1;
            }
        }
    }
}
