"""Second art pass: round drill ship in layers, burrowing creatures, irregular stones, round doors and controls, ground textures."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import round as rd
from round import Z, RAMP, KEYS, hx, stone, mole, grub, centi, olm, worm, bez, L as LIGHT

SPR, GROUND = {}, {}


def ramp(name, cols): RAMP[name] = np.array([hx(c) for c in cols.split()]); KEYS.append(name) if name not in KEYS else None


def crop(im, keep=None):
    b = keep or im.getbbox(); return im.crop(b), b


# ------------------------------------------------------------ the ship, cut into layers around one centre (48, 60)
class ZS(Z):
    """같은 모양을 처음부터 k 배로 그린다. 다 그린 그림을 줄이면 도트가 뭉개지기 때문"""
    k = .6
    def ell(s, cx, cy, rx, ry, ramp, z=0, rot=0, gain=1., bias=0., rz=None): k = s.k; super().ell(cx * k, cy * k, max(.75, rx * k), max(.75, ry * k), ramp, z * k, rot, gain, bias, None if rz is None else rz * k)
    def turn(s, cx, y0, y1, prof, ramp, z=0, tex=None): k = s.k; super().turn(cx * k, y0 * k, y1 * k, lambda t: prof(t) * k, ramp, z * k, tex)


def layer(fn, name, w=96, h=128):
    q = Z(w, h); fn(q); im = q.img(); im, b = crop(im); SPR[name] = im; ANCH[name] = (b[0] - 48, b[1] - 60)
    q = ZS(58, 77); fn(q); im = q.img(); SMALL[name] = im.copy(); im, b = crop(im); SPR['s_' + name] = im; ANCH['s_' + name] = (b[0] - 28.8, b[1] - 36)


SMALL = {}


ANCH = {}; K = KEYS.index; cx = 48


def tipf(ridge, spin, hot):
    def tex(u, t, r, l):
        g = (u * .9 + t * 4.2 - spin) % 1.; r = np.where(g > .56, K(ridge), r); l = l * .8 + np.where(g < .14, .38, 0) + np.where((g > .42) & (g < .56), -.40, 0) + np.where(g > .56, -.16, 0)
        if hot: r = np.where(t < .30, K('ember'), r); l = l + np.where(t < .36, .30, 0)
        return r, l
    return lambda q: q.turn(cx, 8, 50, lambda t: 21.5 * np.clip(t + .012, 0, 1) ** .66 + 2.2 * np.clip(t * 3, 0, 1) * (1 - ((t * 4.2 - spin) % 1.)) ** 1.6, 'steel', 4, tex)


for i in range(6):
    layer(tipf('rust', i / 6, 0), f'tipA{i}'); layer(tipf('ember', i / 6, 1), f'tipF{i}'); layer(tipf('gold', i / 6, 0), f'tipG{i}')


def body(col, curse):
    def skin(u, t, r, l):
        r = np.where((t > .74) & (t < .86), K('iron'), r); l = l + np.where(np.abs(t - .74) < .018, -.5, 0) + np.where((np.abs(u + .30) < .012) & (t < .7), -.45, 0)
        if curse:
            c1 = np.abs(u + .16 + .07 * np.sin(t * 19) + .03 * np.sin(t * 43)) < .016; c2 = (np.abs(u - .22 - .06 * np.sin(t * 16 + 1)) < .016) & (t > .3); c3 = (np.abs(t - .62 - .05 * np.sin(u * 24)) < .022) & (u < .22); n = c1 | c2 | c3; r = np.where(n, K('vio'), r); l = l + np.where(n, .5, 0)
        return r, l
    def f(q):
        q.turn(cx, 48, 56, lambda t: 25.5 - 2.2 * (2 * t - 1) ** 2, 'iron', 4, lambda u, t, r, l: (r, l + np.where((np.abs((u * 9) % 1 - .5) < .16) & (np.abs(t - .5) < .22), .8, 0)))
        q.turn(cx, 54, 97, lambda t: 9 + 14 * np.sqrt(np.clip(1 - (2 * t - .80) ** 2 / 1.50, 0, 1)), col, 2, skin)
        for sx in (-1, 1): q.ell(cx + sx * 20, 86, 7.5, 12, 'iron', 0); q.ell(cx + sx * 20, 80, 5, 4.4, col, 8)
        q.turn(cx, 95, 104, lambda t: 9 + 3.5 * t, 'iron', 0); q.ell(cx, 72, 11.8, 11.8, 'iron', 24, rz=4)
        if col == 'gold':
            for i in range(12): a = i * math.tau / 12; q.ell(cx + math.cos(a) * 10.4, 72 + math.sin(a) * 10.4, 2.0, 2.0, 'gold', 40, bias=.25)
            for sx in (-1, 1): q.ell(cx + sx * 20, 80, 6, 5.4, 'gold', 14, bias=.2)
    return f


for nm, c, v in (('A', 'must', 0), ('C', 'must', 1), ('G', 'gold', 0), ('GC', 'gold', 1)): layer(body(c, v), 'body' + nm)
for nm, g in (('A', 'glass'), ('F', 'ember'), ('E', 'blue'), ('C', 'vio')):
    def win(q, g=g, nm=nm):
        q.ell(cx, 72, 8.4, 8.4, 'void', 28, rz=1); q.ell(cx, 72, 7.6, 7.6, g, 30, rz=5, gain=1.15, bias=-.05)
        if nm == 'C': q.ell(cx, 72, 1.8, 6.2, 'void', 38, bias=-1)
    layer(win, 'win' + nm)


def pipes(q):
    for sx in (-1, 1):
        for i in range(9): q.ell(cx + sx * (18 + 7 * math.sin(i / 8 * 1.6)), 78 + i * 2.6, 4, 4, 'iron', 9 + i * .1)
        q.ell(cx + sx * 25, 101, 5.2, 3, 'rust', 12); q.ell(cx + sx * 25, 102, 3.2, 1.8, 'ember', 14, bias=.5)


def coils(q):
    for sx in (-1, 1):
        for i in range(5): q.ell(cx + sx * 23, 64 - i * 4, 4.6 - i * .55, 1.9, 'rust' if i % 2 == 0 else 'steel', 12)
        q.ell(cx + sx * 23, 42, 4.4, 4.4, 'blue', 14, bias=.25)


layer(pipes, 'addF'); layer(coils, 'addE')
for f in range(2):
    q = Z(30, 30)
    for i in range(10): a = i * math.tau / 10 + f * math.tau / 20; q.ell(15 + math.cos(a) * 11, 15 + math.sin(a) * 11, 3.4, 2, 'steel', -9, rot=a + .7)
    q.ell(15, 15, 11, 11, 'steel', -8, rz=2.5); q.ell(15, 15, 3.4, 3.4, 'iron', -5); SPR[f'saw{f}'] = q.img()
    q = ZS(18, 18)
    for i in range(8): a = i * math.tau / 8 + f * math.tau / 16; q.ell(15 + math.cos(a) * 11, 15 + math.sin(a) * 11, 3.8, 2.6, 'steel', -9, rot=a + .7)
    q.ell(15, 15, 11, 11, 'steel', -8, rz=2.5); q.ell(15, 15, 3.8, 3.8, 'iron', -5); SPR[f's_saw{f}'] = q.img()
# 배 둘레의 밝은 테. 어느 지층에서든 배가 먼저 눈에 들어오게 한다
m = np.zeros((77 + 6, 58 + 6), bool)
for n in ['bodyA'] + [f'tipA{i}' for i in range(6)]: m[3:-3, 3:-3] |= np.asarray(SMALL[n])[..., 3] > 0
o = nd.binary_dilation(m, iterations=2) & ~nd.binary_dilation(m, iterations=1); o[69:] = False; e = np.zeros((*m.shape, 4), np.uint8); e[nd.binary_dilation(m, iterations=1)] = (18, 13, 22, 255); e[o] = (255, 226, 158, 255); im, b = crop(Image.fromarray(e, 'RGBA')); SPR['s_edge'] = im; ANCH['s_edge'] = (b[0] - 3 - 28.8, b[1] - 3 - 36)
for nm, core in (('A', 'ember'), ('E', 'blue'), ('C', 'vio')):
    for fr in range(3):
        a = np.zeros((48, 28, 4), np.uint8); Y, X = np.mgrid[0:48, 0:28] + .5
        for ws, hs, tone in ((1, 1, 2), (.80, .80, 3), (.56, .58, 4), (.32, .36, 5)):
            t = (Y - 1) / (44 * hs); p = 11 * ws * np.sin(np.clip(t * .82 + .30, 0, 1) * math.pi) ** .8 * (1 - np.clip(t, 0, 1) ** 3); m = (t >= 0) & (t < 1) & (np.abs(X - 14 - np.sin(Y * .35 + fr * 2.1) * 1.8 * np.clip(t, 0, 1)) < p); a[m] = (*RAMP[core][tone].astype(int), 255)
        SPR[f'jet{nm}{fr}'] = Image.fromarray(a, 'RGBA')

# ------------------------------------------------------------ creatures, with a few poses each. All face right
for f in range(2): SPR[f'mole{f}'] = crop(mole(f))[0]
for f in range(2): SPR[f'grub{f}'] = crop(grub(f))[0]
for f in range(4): SPR[f'centi{f}'] = crop(centi(f))[0]; SPR[f'olm{f}'] = crop(olm(f))[0]
for f in range(4):
    p = [(-14 + i * 2.6, 34 + math.sin(i * .16 + f * math.tau / 4) * 5 * (1 - i / 60)) for i in range(48)]; SPR[f'worm{f}'] = worm(p, 17, 0., 16, 140, 68)
for n in list(SPR):
    if n[:-1] in ('mole', 'grub', 'centi', 'olm', 'worm'):
        a = np.array(SPR[n]); a[a[..., 3] > 0] = (255, 255, 255, 255); SPR['W' + n] = Image.fromarray(a)

# ------------------------------------------------------------ stones and what is buried
for k, c in enumerate(('#2a1713 #4a2d22 #6f4a38 #957058 #bb967a #dcc0a2', '#171f1a #2a3a2f #465c47 #6b8262 #96a884 #c6d0ae', '#1c1e2c #33384c #535b75 #7d879e #a8b2c2 #d8dfe2', '#4a3324 #75573c #a5825a #d0b080 #ecd6a4 #fff5d2', '#1c1014 #35202a #5a3a42 #85605e #b18a7c #dcbca2', '#26272d #44464e #6a6c74 #93959b #bbbdc0 #e4e5e2')): ramp(f'st{k}', c)
ramp('hard', '#10131f #20293e #36455f #54697f #7f97a8 #b9cdd4')
for k in range(6):
    for s, r in enumerate((10, 16, 24)):
        for v in range(3): q = Z(66, 66); stone(q, 33, 33, r * 1.10, f'st{k}', 100 * k + 10 * s + v + 3, bias=.03); SPR[f'st{k}{s}{v}'] = crop(q.img())[0]
    for v in range(4): q = Z(16, 16); stone(q, 8, 8, (3, 4, 5.4, 6.6)[v], f'st{k}', 900 + k * 9 + v, n=7); SPR[f'chip{k}{v}'] = crop(q.img())[0]
for s, r in enumerate((10, 16, 24)):
    for v in range(3): q = Z(66, 66); stone(q, 33, 33, r * 1.10, 'hard', 700 + 10 * s + v, n=7, flat=.5); SPR[f'hd{s}{v}'] = crop(q.img())[0]
for v in range(4): q = Z(16, 16); stone(q, 8, 8, (3, 4, 5.4, 6.6)[v], 'hard', 950 + v, n=6); SPR[f'chiph{v}'] = crop(q.img())[0]
for v in range(3):
    q = Z(20, 20); R = np.random.default_rng(40 + v)
    for i in range(4): a = i * 1.7 + v; q.ell(10 + math.cos(a) * 3.4, 10 + math.sin(a) * 3, R.uniform(2.8, 4.6), R.uniform(2.6, 4), 'gold', R.uniform(0, 3), rot=a)
    SPR[f'ore{v}'] = crop(q.img())[0]
    q = Z(22, 22)
    for i, a in enumerate((-.55, 0, .6)): stone(q, 11 + math.sin(a) * 5, 12 - math.cos(a) * 3 + i % 2 * 2, 5.4, 'blue', 60 + v * 5 + i, i, n=6)
    SPR[f'gem{v}'] = crop(q.img())[0]
q = Z(34, 34); q.turn(17, 5, 30, lambda t: 9 + 4 * np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)), 'rust', 0, lambda u, t, r, l: (np.where((np.abs(t - .22) < .07) | (np.abs(t - .78) < .07), K('iron'), r), l)); q.ell(17, 17.5, 5.4, 5.4, 'gold', 14, rz=3); q.ell(17, 17.5, 1.6, 2.4, 'void', 20); SPR['crate'] = crop(q.img())[0]
q = Z(26, 26); q.ell(13, 14.5, 8.8, 8.8, 'iron', 0, bias=-.16); q.ell(13, 14.5, 9.2, 2.0, 'ember', 8, bias=-.1); q.ell(16.5, 6.4, 2.6, 2.2, 'steel', 5); q.ell(18.5, 3.8, 1.8, 1.8, 'ember', 8, bias=.7); SPR['bomb'] = crop(q.img())[0]


# ------------------------------------------------------------ round doors, 216 x 60, each drawn as two halves that slide apart
def disc(q, x, y, r, c, z=20, rz=None): q.ell(x, y, r, r, c, z, rz=rz or r * .4)


def bar(q, x0, x1, y0, y1, c, z=0):
    ry = (y1 - y0) / 2; v = np.clip((q.Y - (y0 + y1) / 2) / ry, -1, 1); m = (q.X >= x0) & (q.X < x1) & (q.Y >= y0) & (q.Y < y1); w = np.sqrt(1 - v * v); q.put(m, z + w * min(ry, 8), c, v * LIGHT[1] + w * LIGHT[2])


ramp('wood', '#1f1012 #43211a #6e3a24 #995a33 #c07f4c #e4ae76'); ramp('cop', '#0f2323 #1c4742 #2f7365 #55a088 #8ecaa8 #d2f0cc'); ramp('conc', '#25262b #42444b #65676e #8b8d92 #b2b4b6 #dcddda'); ramp('red', '#2c0d16 #611a24 #a02c2c #d64a3a #f0846a #ffd0b4')


def g0(q):
    for i in range(4): bar(q, 0, 216, 1 + i * 14.5, 15.5 + i * 14.5, 'wood', 0)
    for x in (24, 74, 142, 192): q.turn(x, 0, 60, lambda t: 6 + 0 * t, 'iron', 6); [disc(q, x, y, 2.2, 'steel', 14) for y in (8, 30, 52)]
def g0c(q): disc(q, 108, 30, 23, 'iron', 10); disc(q, 108, 30, 17, 'must', 16); q.ell(108, 26, 4, 4, 'void', 30); q.ell(108, 33, 2.4, 6, 'void', 30)
def g1(q):
    bar(q, 0, 216, 0, 60, 'cop', 0); bar(q, 0, 216, 9, 51, 'cop', 4)
    for i in range(13): disc(q, 9 + i * 16.5, 5, 2.4, 'rust', 14); disc(q, 9 + i * 16.5, 55, 2.4, 'rust', 14)
def g1c(q):
    disc(q, 108, 30, 27, 'cop', 10); disc(q, 108, 30, 20, 'rust', 14); disc(q, 108, 30, 14, 'cop', 19)
    for i in range(5): a = i * math.tau / 5 - .3; q.ell(108 + math.cos(a) * 10, 30 + math.sin(a) * 10, 11, 2.4, 'rust', 26, rot=a)
    disc(q, 108, 30, 5, 'rust', 32)
def g2(q):
    bar(q, 0, 216, 6, 54, 'iron', 0)
    for x, c in ((44, 'red'), (172, 'blue')):
        for i in range(60): a = math.pi + i / 59 * math.pi; q.ell(x + math.cos(a) * 21, 30 + math.sin(a) * 19, 8.5, 8.5, c, 6 + i * .001)
        for sx in (-1, 1):
            for i in range(10): q.ell(x + sx * 21, 31 + i * 2.5, 8.5, 8.5, c if i < 5 else 'steel', 6 + i * .01)
def g2c(q): disc(q, 108, 30, 18, 'steel', 8); disc(q, 108, 30, 12, 'void', 12); disc(q, 108, 30, 9, 'blue', 16)
def g3(q):
    bar(q, 0, 216, 0, 11, 'pink', 8); bar(q, 0, 216, 49, 60, 'pink', 8)
    for i in range(13):
        for y0, s, o in ((9, 1, 0), (51, -1, 8.5)):
            for j in range(14): q.ell(4 + i * 17 + o + math.sin(j * .12) * 2, y0 + s * j * 2.35, 7.2 * (1 - j / 15.) ** .7 + .8, 3, 'bone', 4 - j * .1)
def g4(q):
    bar(q, 0, 216, 0, 60, 'iron', -4); [disc(q, 18 + i * 36, 30, 16, 'iron', 0, 3) for i in range(6) if i not in (2, 3)]
    for sx in (-1, 1):
        for i in range(90): x = 108 + sx * (20 + i); q.ell(x, 30 + math.sin(i * .11) * 13, 3, 3, 'ember', 8, bias=.05 + .3 * math.sin(i * .5)); q.ell(x, 30 - math.sin(i * .11) * 13, 2.2, 2.2, 'ember', 8, bias=0)
def g4c(q): disc(q, 108, 30, 25, 'iron', 10); disc(q, 108, 30, 19, 'ember', 18); disc(q, 108, 30, 8, 'ember', 26)
def g5(q):
    bar(q, 0, 216, 0, 60, 'conc', 0)
    for x in range(-60, 230, 22):
        m = (np.abs(((q.X - x) + q.Y * .9)) < 5.5) & (q.Y > 45) & (q.Y < 55); q.put(m, np.full(q.X.shape, 20.), 'gold', np.full(q.X.shape, .25))
    for x in (30, 186): disc(q, x, 23, 12, 'conc', 8); disc(q, x, 23, 7, 'red', 12)
def g5c(q):
    disc(q, 108, 30, 29, 'conc', 10); disc(q, 108, 30, 22, 'steel', 18); disc(q, 108, 30, 15, 'conc', 24)
    for i in range(8): a = i * math.tau / 8; disc(q, 108 + math.cos(a) * 25.4, 30 + math.sin(a) * 25.4, 2, 'iron', 32)
    for i in range(3): a = i * math.tau / 3; q.ell(108 + math.cos(a) * 9, 30 + math.sin(a) * 9, 9, 3, 'red', 30, rot=a)


for i, (a, c) in enumerate(((g0, g0c), (g1, g1c), (g2, g2c), (g3, None), (g4, g4c), (g5, g5c))):
    q = Z(216, 60); a(q); 
    if c: c(q)
    SPR[f'gate{i}'] = q.img(False)
for lv in (1, 2, 3):
    im = np.zeros((60, 216, 4), np.uint8); rr = np.random.default_rng(20 + lv)
    for _ in range(4 + lv * 5):
        x, y, a = 108 + rr.normal(0, 12 + lv * 12), 60 - abs(rr.normal(0, 5 + lv * 5)), rr.uniform(3.5, 5.9)
        for _ in range(rr.integers(10, 14 + lv * 10)):
            xi, yi = int(x), int(y)
            if 1 < xi < 213 and 1 < yi < 57: im[yi:yi + 2, xi:xi + (2 if lv > 1 else 1)] = (18, 13, 22, 255); im[yi + 2, xi + 1] = np.where(im[yi + 2, xi + 1, 3] == 0, (232, 214, 186, 255), im[yi + 2, xi + 1])
            x += math.cos(a) * 1.5; y += math.sin(a) * 1.5; a += rr.normal(0, .45)
    SPR[f'crack{lv}'] = Image.fromarray(im, 'RGBA')


# ------------------------------------------------------------ controls: soft corners everywhere
def pill(name, w, h, r, fill, rim='#120d16', hi=None, lo=None, line=None):
    Y, X = np.mgrid[0:h, 0:w] + .5; dx = np.maximum(np.maximum(r - X, X - (w - r)), 0); dy = np.maximum(np.maximum(r - Y, Y - (h - r)), 0); d = np.where((dx > 0) & (dy > 0), r - np.hypot(dx, dy), np.minimum(np.minimum(X, w - X), np.minimum(Y, h - Y)))
    a = np.zeros((h, w, 4), np.uint8); a[d > 0] = (*hx(rim).astype(int), 255); a[d > 1] = (*hx(fill).astype(int), 255); ring = (d > 1) & (d <= 2.05)
    if line: a[ring] = (*hx(line).astype(int), 255)
    if hi: a[ring & (Y < h * .5)] = (*hx(hi).astype(int), 255)
    if lo: m = (d > 1) & (Y > h - 4); a[m] = (*hx(lo).astype(int), 255)
    SPR[name] = Image.fromarray(a, 'RGBA')


pill('pnl', 24, 24, 7, '#241b26', line='#4a3a48'); pill('pnl2', 24, 24, 7, '#31252f', line='#5c4857'); pill('btn', 24, 24, 7, '#f0b52c', hi='#ffe58a', lo='#b06f16'); pill('btnd', 24, 24, 7, '#d69a24', hi='#f0c65a', lo='#d69a24'); pill('btnr', 24, 24, 8, '#c8402c', hi='#f59a72', lo='#7c1d22'); pill('btng', 24, 24, 7, '#473746', hi='#75606f', lo='#2b2029'); pill('slot', 24, 24, 5, '#171119', line='#3a2d3a'); pill('cell', 20, 20, 4, '#3a2f3d', rim='#241b26', hi='#544758'); pill('ghost', 20, 20, 4, '#ffffff', rim='#ffffff')
for i, c in enumerate(('#6b5a68', '#3f8fd6', '#f0b52c')): pill(f'card{i}', 24, 24, 7, '#1d151f', line=c)
for nm, on in (('try1', 1), ('try0', 0)):       # 남은 발진: 작은 드릴선
    im = np.zeros((14, 9, 4), np.uint8); pat = ('....k....', '...ksk...', '...krk...', '..kssrk..', '..krrsk..', '.kssrrsk.', '.kkkkkkk.', '.kyyyydk.', '.kygwydk.', '.kyyyydk.', '..kkkkk..', '...kok...', '...kok...', '....k....'); col = dict(k='#120d16', s='#c0c9cd', r='#bf6130', y='#f2cd63', d='#b57a25', g='#54c4b3', w='#f4fff0', o='#f0802a')
    for y, rw in enumerate(pat):
        for x, ch in enumerate(rw):
            if ch in col: im[y, x] = (*(hx(col[ch]).astype(int) if on or ch == 'k' else (52, 42, 54)), 255)
    SPR[nm] = Image.fromarray(im, 'RGBA')
a = np.zeros((20, 20, 4), np.uint8)
for i in range(20):
    for j in range(20):
        e = min(i, j, 19 - i, 19 - j); cr = math.hypot(max(0, 4 - min(i, 19 - i)), max(0, 4 - min(j, 19 - j)))
        if e == 0 and cr < 4.6 and (i + j) % 4 < 2 or (cr > 3.4 and cr < 4.6): a[i, j] = (124, 101, 120, 255)
SPR['buycell'] = Image.fromarray(a, 'RGBA')
Y, X = np.mgrid[0:64, 0:64] + .5; d = np.hypot(X - 32, Y - 32) / 32; b4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.; v = np.clip(1 - d, 0, 1) ** 1.6; v = np.floor(v * 6 + b4[Y.astype(int) % 4, X.astype(int) % 4] * .99) / 6; g = (np.clip(v, 0, 1) * 255).astype(np.uint8); SPR['glow'] = Image.fromarray(np.dstack([g, g, g, g]), 'RGBA')
for i, r in enumerate((3, 5, 7.4)): q = Z(18, 18); q.ell(9, 9, r, r, 'dust', 0, gain=.8, bias=.1) if 'dust' in KEYS else (ramp('dust', '#2a2026 #43353a #5f4e50 #7f6b68 #a08a82 #c2ada0'), q.ell(9, 9, r, r, 'dust', 0, gain=.8, bias=.1)); SPR[f'puff{i}'] = crop(q.img(False))[0]

# ------------------------------------------------------------ ground, 216 x 256, seamless from top to bottom
GW, GH = 216, 256; Y, X = np.mgrid[0:GH, 0:GW] + .5


def pn(sx, ny, seed, oct=3):
    """smooth noise that repeats every 256 rows"""
    out = np.zeros((GH, GW)); amp, tot = 1., 0.
    for o in range(oct):
        r = np.random.default_rng(seed + o * 17); g = r.random((ny, int(GW / sx) + 4)); fx, fy = X / sx, Y / GH * ny; ix, iy = fx.astype(int), fy.astype(int); u, v = fx - ix, fy - iy; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); i1 = (iy + 1) % ny; iy %= ny
        out += amp * ((g[iy, ix] * (1 - u) + g[iy, ix + 1] * u) * (1 - v) + (g[i1, ix] * (1 - u) + g[i1, ix + 1] * u) * v); tot += amp; amp *= .5; sx, ny = sx / 2, ny * 2
    return out / tot


def cut(tone, cols): R = np.array([hx(c) for c in cols.split()]); return Image.fromarray(R[np.clip(np.floor(tone * len(R)), 0, len(R) - 1).astype(int)].astype(np.uint8)).convert('RGBA')


def earth(seed, n=10):
    a, m = pn(26, 28, seed), pn(60, 6, seed + 5); lv = (Y + 26 * m) / (GH / n); b = np.floor(lv); tb = np.random.default_rng(seed).uniform(-.13, .13, n); f = lv - b; t = .42 + tb[b.astype(int) % n] + .16 * (a - .5); t = np.where(f < .07, t - .13, np.where(f < .15, t + .10, t)); sp = np.random.default_rng(seed + 1).random((GH, GW)); return np.where(sp > .988, t + .20, np.where(sp < .014, t - .20, t))


def vor(nx, ny, seed, warp, jit=.42):
    r = np.random.default_rng(seed); sx, sy = GW / (nx - .5), GH / ny; wx, wy = X + (pn(16, 16, seed + 1) - .5) * warp, Y + (pn(16, 16, seed + 2) - .5) * warp; p = np.array([((i + .2 + r.uniform(-jit, jit)) * sx, (j + .5 + r.uniform(-jit, jit)) * sy) for i in range(-1, nx + 1) for j in range(ny)]); D = np.stack([np.hypot(wx - a, (np.abs(wy - b + GH / 2) % GH - GH / 2) * 1.0) for a, b in p]); o = np.argsort(D, 0)[:2]; d1, d2 = np.take_along_axis(D, o, 0); return o[0], d2 - d1, p, r.random((len(p), 4))


def grad(e, s):
    f = nd.gaussian_filter(e, s, mode=('wrap', 'nearest')); gy, gx = np.gradient(np.vstack([f[-1:], f, f[:1]])); gy, gx = gy[1:-1], gx[1:-1]; k = np.hypot(gx, gy) + 1e-6; return (gx * LIGHT[0] + gy * LIGHT[1]) / k


def slabs(seed, nx, ny, warp, edge, gap, amt):
    i, e, p, r = vor(nx, ny, seed, warp); dy = (Y - p[i, 1] + GH / 2) % GH - GH / 2; t = .46 + (r[i, 1] - .5) * .18 + ((X - p[i, 0]) * np.cos(r[i, 0] * 6.28) + dy * np.sin(r[i, 0] * 6.28)) * amt; g = grad(e, .9); t = np.where(e < edge, t + np.where(g > .1, .16, -.12), t); return np.where(e < gap, 0, t)


BR = ('#160c0e #20120f #2c1a14 #38221a #462c20', '#0b110e #121b15 #1a271d #233327 #2d4031', '#0d0b12 #15131c #1d1b27 #272634 #333343', '#24150f #332016 #442c1e #563a26 #694a30', '#120709 #1c0c0c #2a120f #3a1a13 #4c2418', '#101014 #18181d #212127 #2b2b32 #37373f')
SOIL = ('#2a1713 #3d221a #523022 #6a402c #86543a #a56f4c #c99567', '#131a16 #1e2b22 #2b3d2e #3b523a #50694a #6d8a5e #9cb780', '#1b1a24 #22222d #292a37 #303241 #383b4b #424657 #4e5365', '#3b2a22 #443127 #4d382c #564032 #604838 #6b513f #775b47', '#170d12 #24141a #351e22 #4a2b2a #633a32 #85523f #ad7652', '#212227 #28292e #2f3036 #37383f #404148 #4a4b52 #56575e')
g = np.random.default_rng(9).random((GH, GW)); dune = np.sin((Y + 20 * pn(70, 5, 3) + 7 * np.sin(X / 21)) * math.tau * 21 / GH)
GROUND['s0'] = cut(earth(3), SOIL[0]); GROUND['s1'] = cut(earth(17, 8), SOIL[1]); GROUND['s2'] = cut(slabs(3, 6, 6, 26, 7, 2.2, .0065), SOIL[2]); GROUND['s3'] = cut(.48 + .10 * dune + .07 * (g - .5) + .22 * (pn(40, 8, 5) - .5), SOIL[3]); GROUND['s4'] = cut(earth(11), SOIL[4]); GROUND['s5'] = cut(slabs(21, 5, 5, 10, 6, 1.8, .003) + .05 * (g - .5), SOIL[5])
GROUND['c2'] = cut(slabs(8, 11, 13, 9, 5, 2.2, .012), SOIL[2]); GROUND['c5'] = cut(slabs(28, 11, 12, 7, 5, 2.2, .011), SOIL[5]); GROUND['c3'] = cut(.72 + .16 * (g - .5), SOIL[3])
# fungus in the swamp, steel rods in the concrete
a = np.array(GROUND['s1']); rr = np.random.default_rng(2)
q = Z(GW, GH)
for _ in range(9): x, y = rr.uniform(10, 206), rr.uniform(12, 240); [q.ell(x + i * 5 - 5, y + (i % 2) * 3, 4.2 - i * .7, 3 - i * .4, 'glass', 1, bias=.05) for i in range(3)]
GROUND['s1'].alpha_composite(q.img())
q = Z(GW, GH)
ramp('rod', '#231a1c #35241f #4a3026 #5e3c2c #724a35 #845a42')
for y in (40, 168): bar(q, 0, GW, y, y + 5, 'rod')
b = np.array(q.img()); m = pn(30, 8, 77) < .50; b[m] = 0; GROUND['s5'].alpha_composite(Image.fromarray(b))
for k in range(6): GROUND[f'b{k}'] = cut(np.clip(.50 + .55 * (pn(22, 20, 60 + k) - .5) + (.10 * (g - .5) if k == 3 else 0), 0, .99), BR[k])
if __name__ == '__main__':
    im = Image.new('RGBA', (1100, 1500), (40, 28, 30, 255)); x = y = 4; h = 0
    for n, q in SPR.items():
        if x + q.width > 1096: x = 4; y += h + 4; h = 0
        im.alpha_composite(q, (x, y)); x += q.width + 4; h = max(h, q.height)
    y += h + 6; x = 0
    for n, q in GROUND.items():
        if x + 216 > 1096: x = 0; y += 262
        if y + 256 < 1500: im.alpha_composite(q, (x, y)); x += 218
    im.save('preview/bake.png'); print(len(SPR), sum(q.width * q.height for q in SPR.values()))
