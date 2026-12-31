"""Six different ways the ground can give way. Same ship, same tunnel, only the digging changes."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from round import *
from PIL import ImageDraw, ImageFont
from scipy import ndimage as nd
W, H, TX, TY = 216, 336, 104, 128
Y, X = np.mgrid[0:H, 0:W] + .5


def noise(sx, sy, seed, oct=3):
    out = np.zeros((H, W)); amp = 1.; tot = 0
    for o in range(oct):
        r = np.random.default_rng(seed + o * 17); gx, gy = int(W / sx) + 4, int(H / sy) + 4; g = r.random((gy, gx)); fx, fy = X / sx, Y / sy; ix, iy = fx.astype(int), fy.astype(int); u, v = fx - ix, fy - iy; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
        out += amp * ((g[iy, ix] * (1 - u) + g[iy, ix + 1] * u) * (1 - v) + (g[iy + 1, ix] * (1 - u) + g[iy + 1, ix + 1] * u) * v); tot += amp; amp *= .5; sx, sy = sx / 2, sy / 2
    return out / tot


def path(y): return TX + 34 * math.sin(max(0, y - TY - 78) / 62) * min(1, max(0, y - TY - 78) / 50)


def hole(caves=(), extra=0, wob=2.2, seed=9):
    """signed distance to the open space: negative inside"""
    d = np.full((H, W), 1e9)
    for y in np.arange(TY + 1, H + 40, 3.):
        t = (y - TY) / 42; r = (21.5 * t ** .66 if t < 1 else 25.5) + 2.5 + extra; k = r * .8; d = np.minimum(d, np.hypot(X - path(y), Y - y - k * .55) - r)
    for cx, cy, rx, ry in caves: q = np.hypot((X - cx) / rx, (Y - cy) / ry); d = np.minimum(d, (q - 1) * min(rx, ry))
    return d + (noise(22, 22, seed, 2) - .5) * wob * 4


def shade(tone, ramp): R = np.array([hx(c) for c in ramp.split()]); return R[np.clip(np.floor(tone * len(R)), 0, len(R) - 1).astype(int)]


def normals(d): f = nd.gaussian_filter(d, 1.6); gy, gx = np.gradient(f); k = np.hypot(gx, gy) + 1e-6; return gx / k, gy / k


def stones(spots, ramp, seed=1, **k):
    q = Z(W, H)
    for i, (x, y, r) in enumerate(spots): stone(q, x, y, r, ramp, seed * 100 + i, i * .01, **k)
    return q


def compose(base, layers):
    im = Image.fromarray(np.dstack([np.clip(base, 0, 255), np.full((H, W), 255)]).astype(np.uint8), 'RGBA')
    for l, (x, y) in layers: t = Image.new('RGBA', (W, H)); t.paste(l, (int(x), int(y))); im.alpha_composite(t)
    return im


def putship(im, kind=(), spin=.3): t = Image.new('RGBA', (W, H)); t.paste(ship(kind, spin), (TX - 48, TY - 6)); im.alpha_composite(t)


def chips(im, ramp, n, seed, lo=2, hi=6, spread=1.0, cx=TX, cy=TY + 14, hot=0):
    q = Z(W, H); R = np.random.default_rng(seed)
    for i in range(n):
        a = R.uniform(-3.25, .10); k = R.uniform(0, 1) ** .7; x = cx + math.cos(a) * (18 + 62 * k) * spread; y = cy + math.sin(a) * (12 + 44 * k) * spread + 34 * k * k; stone(q, x, y, R.uniform(lo, hi) * (1.15 - .6 * k), ramp, seed * 77 + i, 50, rot=R.uniform(0, 6))
    im.alpha_composite(q.img())
    a = np.array(im)
    for i in range(hot):
        an = R.uniform(-3.1, 0.); k = R.uniform(.1, 1); x, y = cx + math.cos(an) * 74 * k, cy + math.sin(an) * 46 * k + 26 * k * k; c = hx('#fff3b0' if R.random() < .5 else '#fcc04a')
        for j in range(R.integers(1, 5)):
            px, py = int(x + math.cos(an) * j), int(y + math.sin(an) * j)
            if 0 <= px < W and 0 <= py < H: a[py, px, :3] = c
    im.paste(Image.fromarray(a))


def puffs(im, spots, cols=('#6b5548', '#8d7462', '#b79c84')):
    a = np.array(im).astype(float); n = noise(9, 9, 71, 2)
    for x, y, r in spots:
        d = np.hypot(X - x, (Y - y) * 1.15) / r + (n - .5) * .7; by = ((X.astype(int) + Y.astype(int)) % 2 == 0)
        m = (d < 1) & ((d < .78) | by); lit = ((X - x) * L[0] + (Y - y) * L[1]) / r; c = np.array([hx(k) for k in cols])[np.clip(((lit + .7) * 2.1).astype(int), 0, 2)]; a[m, :3] = c[m]
    im.paste(Image.fromarray(a.astype(np.uint8)))


def back(d, ramp, grooves=True):
    """the far wall of the tunnel, with the curved scratches a drill leaves"""
    cx = np.array([[path(y)] for y in np.arange(H) + .5]); u = (X - cx) / 27.; g = ((Y + 9 * u * u - (X - cx) * .16) / 7.) % 1.
    t = .34 + .16 * (noise(30, 20, 33) - .5); t = np.where(g < .16, t + .22, t); t = np.where((g > .8), t - .16, t) if grooves else t
    nx, ny = normals(d); near = np.clip(1 + d / 9, 0, 1); t = t - near * np.where(-(nx * L[0] + ny * L[1]) > -.2, .42, .02); return shade(np.clip(t, 0, .99), ramp)


def earth(d, ramp, seed, bands=True, layer=26):
    n = noise(26, 9, seed); m = noise(60, 40, seed + 5); lv = (Y + 26 * m) / layer; b = np.floor(lv); tone = .40 + .13 * np.sin(b * 2.4 + seed) * bands + .16 * (n - .5); f = lv - b; tone = np.where((f < .07) & bands, tone - .13, np.where((f < .15) & bands, tone + .10, tone))
    r = np.random.default_rng(seed); sp = r.random((H, W)); tone = np.where(sp > .988, tone + .20, np.where(sp < .014, tone - .20, tone)); return tone


def lip(d, tone, w=(1.3, 4.2, 9.), up=.34, down=.20):
    """soft rounded edge of the cut"""
    nx, ny = normals(d); lit = -(nx * L[0] + ny * L[1])
    tone = np.where((d < w[2]) & (d >= w[1]), tone - .07, tone); tone = np.where(d < w[1], tone + np.where(lit > -.15, up, -down * .4), tone); return np.where(d < w[0], 0, tone)


def tag(im, n, t):
    f = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../fonts/Galmuri11-Bold.ttf'), 12); d = ImageDraw.Draw(im); d.fontmode = '1'; s = f'{n}. {t}'; w = int(f.getlength(s)); d.rounded_rectangle((5, 5, w + 17, 24), 6, (18, 13, 22, 255)); d.text((11, 8), s, (255, 240, 171, 255), font=f)


ROCKS = [(38, 62, 20), (62, 84, 10), (170, 78, 24), (196, 112, 12), (30, 196, 17), (182, 214, 21), (16, 262, 12), (196, 292, 16), (118, 58, 11), (146, 40, 8), (52, 288, 9)]


def s1():
    RAMP['dirt'] = np.array([hx(c) for c in '#2a1713 #4a2d22 #6f4a38 #957058 #bb967a #dcc0a2'.split()]); KEYS.append('dirt'); d = hole([(34, 158, 40, 27)]); br = '#160c0e #20120f #2c1a14 #38221a #462c20 #573828'; sr = '#2a1713 #3d221a #523022 #6a402c #86543a #a56f4c #c99567'
    out = shade(np.clip(lip(d, earth(d, sr, 3)), 0, .99), sr); base = np.where((d > 0)[..., None], out, back(d, br))
    im = compose(base, []); q = stones([r for r in ROCKS if r[0] != 30], 'dirt', 4, bias=.02); a = np.array(q.img()); a[d < 1.5] = 0; im.alpha_composite(Image.fromarray(a)); im.alpha_composite(mole().rotate(8, resample=0), (-4, 128)); putship(im)
    chips(im, 'dirt', 24, 4, 2, 6.5); tag(im, 1, '매끈한 굴'); return im


def s2():
    """ground made of round clods, which pop out whole"""
    d = hole([(176, 176, 26, 20)], extra=-1, wob=1.); R = np.random.default_rng(6); P = []; cell = {}
    for tr in range(26000):
        r = (12.5 if tr < 500 else 9 if tr < 2500 else 6.4 if tr < 9000 else 4.2) * R.uniform(.85, 1.1); x, y = R.uniform(-6, W + 6), R.uniform(-6, H + 6)
        if any((x - a) ** 2 + (y - b) ** 2 < (r * .93 + c * .93) ** 2 for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b, c in cell.get((int(x // 28) + i, int(y // 28) + j), ())): continue
        cell.setdefault((int(x // 28), int(y // 28)), []).append((x, y, r)); P.append((x, y, r))
    RAMP['clod'] = np.array([hx(c) for c in '#1d1413 #3a2620 #553829 #755038 #97704d #c39a6c'.split()]); RAMP['clod2'] = np.array([hx(c) for c in '#1b1517 #332a2a #4c4240 #6b5f59 #8d8076 #b8ab9c'.split()]); KEYS.extend(['clod', 'clod2'])
    q = Z(W, H)
    for i, (x, y, r) in enumerate(P):
        xi, yi = int(np.clip(x, 0, W - 1)), int(np.clip(y, 0, H - 1)); dd = d[yi, xi]
        if dd < r * .25: continue
        push = max(0, 9 - dd) * .25; nx, ny = x - path(max(y, TY + 20)), min(0, y - TY - 20); k = math.hypot(nx, ny) + 1e-6; q.ell(x + nx / k * push, y + ny / k * push, r * 1.08, r * R.uniform(.88, 1.04), 'clod2' if noise0[yi, xi] > .60 else 'clod', R.uniform(0, 1.5), rot=R.uniform(-.5, .5), bias=-.10 + .12 * (noise0[yi, xi] - .5))
    im = compose(np.where((d > -30)[..., None], back(d, '#0f0a0c #171012 #20171a #2b2022 #35282a', False), hx('#120d10')), []); im.alpha_composite(q.img()); im.alpha_composite(grub().rotate(20, resample=0), (152, 155)); putship(im)
    f = Z(W, H)
    for i in range(22): a = R.uniform(-3.2, .05); k = R.uniform(0, 1); f.ell(TX + math.cos(a) * (24 + 60 * k), TY + 12 + math.sin(a) * (16 + 44 * k) + 36 * k * k, R.uniform(3, 7.5) * (1.1 - .45 * k), R.uniform(3, 6.5) * (1.1 - .45 * k), 'clod', 60, rot=R.uniform(0, 3), bias=.08)
    im.alpha_composite(f.img()); tag(im, 2, '흙덩이가 통째로 튐'); return im


def s3():
    """loose sand: it pours, and the tunnel closes again behind the ship"""
    d = hole([(38, 238, 30, 20)], extra=2, wob=2.6, seed=12); R = np.random.default_rng(2); g = R.random((H, W)); dune = np.sin((Y + 22 * noise(70, 40, 3) + 8 * np.sin(X / 21)) * .52); sr = '#5b3a22 #7d5430 #a1733f #c39452 #ddb46a #f0d18b #fbe8b4'
    tone = .52 + .10 * dune + .20 * (g - .5) + .14 * (noise(40, 30, 5) - .5); pour = np.exp(-((X - TX) / 46) ** 2) * np.clip(1 - np.abs(Y - TY + 40) / 70, 0, 1); streak = R.random((1, W)).repeat(H, 0); streak = nd.gaussian_filter(streak + .5 * g, (5, 0)); tone = tone + pour * (streak - .75) * 1.1
    fill = Y - (TY + 158 + np.abs(X - path(TY + 160)) * -.55 + 5 * noise(12, 12, 8)); refill = (fill > 0) & (d < 0) & (np.abs(X - 38) > 32); tone2 = .66 + .30 * (g - .5) + np.where(fill < 3, .2, 0)
    tone = np.where(refill, tone2, lip(d, tone, (0., 2.4, 7.), .22, .1)); solid = (d + (g - .5) * 2.4 > 0) | refill; bk = shade(np.clip(.42 + .12 * dune + .28 * (g - .5), 0, .99), '#2c1a14 #3a2419 #4a2f1f #5c3c26 #6d4a2f'); base = np.where(solid[..., None], shade(np.clip(tone, 0, .99), sr), bk); im = compose(base, [])
    im.alpha_composite(worm(bez(((250, 300), (214, 262), (206, 214), (168, 226)), 52), 17, math.pi * .93, 16, W, H)); a = np.array(im); m = (np.hypot((X - 214) / 20, (Y - 284) / 26) + (g - .5) * .5 < 1); a[m, :3] = shade(np.clip(.62 + .4 * (g - .5), 0, .99), sr)[m]; im = Image.fromarray(a); putship(im); a = np.array(im); R2 = np.random.default_rng(5)
    for sx in (-1, 1):       # sand running down both sides of the ship
        for i in range(620): y = R2.uniform(TY + 6, TY + 165); x = path(y) + sx * (25 + R2.normal(0, 2.4) - 9 * max(0, (y - TY - 70) / 90)); L_ = R2.integers(1, 6); c = hx(R2.choice(['#a1733f', '#ddb46a', '#f0d18b', '#fbe8b4'])); yy, xx = int(y), int(x); a[yy:yy + L_, min(W - 1, max(0, xx)), :3] = c
    for i in range(420): an = R2.uniform(-3.3, .15); k = R2.uniform(0, 1) ** 1.6; x, y = TX + math.cos(an) * (16 + 74 * k), TY + 12 + math.sin(an) * (10 + 50 * k) + 40 * k * k; z = 1 + (R2.random() < .3); a[int(y):int(y) + z, int(np.clip(x, 0, W - 2)):int(np.clip(x, 0, W - 2)) + z, :3] = hx(R2.choice(['#c39452', '#ddb46a', '#fbe8b4']))
    im = Image.fromarray(a); tag(im, 3, '모래가 쏟아짐'); return im


def vor(sz, seed, warp=0., jit=.42):
    r = np.random.default_rng(seed); wx, wy = X + (noise(16, 16, seed + 1) - .5) * warp, Y + (noise(16, 16, seed + 2) - .5) * warp; nx, ny = int(W / sz) + 4, int(H / sz) + 4; p = np.array([((i - 1.5 + r.uniform(-jit, jit)) * sz, (j - 1.5 + r.uniform(-jit, jit)) * sz) for i in range(nx) for j in range(ny)]); D = np.stack([np.hypot(wx - a, (wy - b) * 1.12) for a, b in p]); o = np.argsort(D, 0)[:2]; d1, d2 = np.take_along_axis(D, o, 0); return o[0], d2 - d1, p, r.random((len(p), 4))


def s4():
    """solid rock: cracks run ahead of the drill and whole slabs come loose"""
    d = hole([(182, 156, 30, 22)], extra=1, wob=1.4, seed=4); i1, e1, p1, r1 = vor(44, 3, 26); i2, e2, p2, r2 = vor(15, 8, 9); near = np.clip(1 - np.hypot(X - TX, (Y - TY - 12) * 1.05) / 74, 0, 1); sr = '#15131c #262633 #3b3d4e #55596d #757b8e #9aa2b0 #c5cccf'
    def facet(i, r, p, amt): ax, ay = np.cos(r[i, 0] * 6.28), np.sin(r[i, 0] * 6.28); return .46 + (r[i, 1] - .5) * .18 + ((X - p[i, 0]) * ax + (Y - p[i, 1]) * ay) * amt
    big = facet(i1, r1, p1, .0065); gx, gy = np.gradient(nd.gaussian_filter(e1, 1))[::-1]; k = np.hypot(gx, gy) + 1e-6; bl = -(gx * L[0] + gy * L[1]) / k * -1; tone = np.where(e1 < 7, big + np.where(bl > .1, .20, -.15), big); tone = np.where(e1 < 2.2, .02, tone)
    sm = facet(i2, r2, p2, .017); gx, gy = np.gradient(nd.gaussian_filter(e2, .8))[::-1]; k = np.hypot(gx, gy) + 1e-6; b2 = (gx * L[0] + gy * L[1]) / k; sm = np.where(e2 < 4 + near * 5, sm + np.where(b2 > .1, .24, -.16), sm); gap = near * 6.5; sm = np.where(e2 < gap, .0, sm); tone = np.where((near > .16) & (e1 >= 2.2) | (near > .3), np.where(near > .16, sm, tone), tone)
    R = np.random.default_rng(1); hair = np.zeros((H, W), bool)
    for c in range(9):      # hairline cracks running out ahead
        a = -math.pi * (.06 + .88 * c / 8) + R.uniform(-.1, .1); x, y = TX + math.cos(a) * 44, TY + 12 + math.sin(a) * 42
        for j in range(R.integers(26, 62)):
            if 1 <= int(x) < W - 1 and 1 <= int(y) < H - 1: hair[int(y), int(x)] = True
            x += math.cos(a) * 1.0; y += math.sin(a) * 1.0; a += R.normal(0, .30); a = np.clip(a, -3.3, .2)
    tone = np.where(hair, 0, tone); tone = np.where(nd.shift(hair, (1, 0)) & ~hair, tone + .24, tone); tone = np.where((d < 3.6) & (d > 0), tone + .10, tone); tone = np.where((d < 1.2), 0, tone)
    im = compose(np.where((d > 0)[..., None], shade(np.clip(tone, 0, .99), sr), back(d, '#0d0b12 #15131c #1d1b27 #272634 #333343')), []); im.alpha_composite(centi().transpose(0).rotate(16, resample=0), (128, 130)); a = np.array(im); putship(im); chips(im, 'iron', 20, 9, 3, 9, 1.05, hot=46); tag(im, 4, '바위가 쪼개짐'); return im


def s5():
    """no light but your own: the cut glows where the drill has just been"""
    d = hole([(40, 206, 34, 22)], seed=21, wob=1.8); sr = '#08060c #110c14 #1f1519 #33211f #4f3227 #744a34 #a37049 #d9a56c'; t = earth(d, sr, 11) + .16; q = stones([(60, 66, 19), (158, 58, 23), (184, 122, 14), (30, 120, 15), (128, 30, 10), (180, 246, 20), (96, 82, 8)], 'bone', 6); st = q.r >= 0; t = np.where(st, .42 + q.l * .42, t); t = lip(d, t, (0, 3.2, 8.), .16, .1)
    ang = np.arctan2(X - TX, TY + 14 - Y); dist = np.hypot(X - TX, Y - TY - 14); cone = np.clip(1.25 - np.abs(ang) / .62, 0, 1) ** .7 * np.clip(1.15 - dist / 190, 0, 1); glow = np.clip(1 - np.hypot(X - TX, (Y - TY - 22) * .9) / 66, 0, 1) ** 1.3; fl = np.clip(1 - np.hypot(X - TX, (Y - TY - 112) * .8) / 70, 0, 1) ** 1.4; b4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.; by = b4[Y.astype(int) % 4, X.astype(int) % 4]
    lig = .26 + cone * .80 + glow * .9 + fl * .75; lig = np.floor(lig * 7 + by * .9) / 7; base = shade(np.clip(t * lig * 1.35, 0, .99), sr); bk = shade(np.clip((.42 + .2 * (noise(20, 14, 6) - .5)) * (fl * 1.5 + glow * .7 + .05), 0, .99), '#060409 #0d080d #1a0f10 #2f1914 #4d2718 #6f391e'); base = np.where((d > 0)[..., None], base, bk)
    age = np.clip((Y - TY) / 150, 0, 1); heat = np.clip(1 - np.abs(d - 1.2) / (4.6 - 3.2 * age), 0, 1) * (1 - age) ** 1.15 * (Y > TY - 3) * (np.abs(X - TX) < 90) * (np.hypot((X - 40) / 40, (Y - 206) / 28) > 1); hot = np.array([hx(c) for c in '#3a0f12 #7d1f18 #c8411f #f0802a #fcc04a #fff3b0'.split()]); h = np.clip(heat * 1.5 * 6 + by * .8 - .4, 0, 5.9).astype(int); base = np.where((heat > .10)[..., None] & (d > -1.5)[..., None], hot[h], base); im = compose(base, [])
    w = worm(bez(((-20, 236), (20, 236), (30, 200), (58, 204)), 40), 12, .1, 12, W, H); a = np.array(w).astype(float); a[..., :3] *= (np.floor((.34 + fl * 1.2) * 6 + by * .5) / 6).clip(0, 1)[..., None]; im.alpha_composite(Image.fromarray(a.astype(np.uint8))); putship(im); chips(im, 'ember', 12, 3, 1, 3.4, hot=80); a = np.array(im); R = np.random.default_rng(3)
    for i in range(70): y = R.uniform(TY + 90, H - 2); x = path(y) + R.normal(0, 13); a[int(y), int(np.clip(x, 0, W - 1)), :3] = hx(R.choice(['#c8411f', '#f0802a', '#fcc04a']))
    im = Image.fromarray(a); tag(im, 5, '깎인 자리가 달아오름'); return im


def s6():
    """wet clay: nothing breaks, it is squeezed aside and piles up in folds"""
    d = hole([], extra=-1, wob=1.2, seed=30); lob = 3.6 * np.abs(np.sin((Y + 3 * np.sin(X / 9)) / 9.5)) ** .7; near = np.clip(1 - np.abs(d) / 26, 0, 1); d = d + 2 - lob * near; e = d + 7 * (noise(26, 26, 9) - .5) * np.clip(d / 20, 0, 1); f = (e / (8.5 + e * .055)); b = np.floor(f); u = f - b; nx, ny = normals(d); lit = -(nx * L[0] + ny * L[1]); sr = '#24100f #431c18 #652c22 #87402d #a9583b #c97a55 #e8a67c #fbd3ab'
    tone = .44 - .012 * b + .10 * np.sin(b * 1.9) + .22 * (np.sin(np.clip(u, 0, 1) * math.pi) - .55) + .09 * nd.gaussian_filter(lit, 5); tone = np.where((u < .15), tone - .22, tone); tone = np.where((u > .28) & (u < .44) & (noise(14, 14, 2) > .56), tone + .24, tone); tone = np.where(d < 1.3, 0, tone); base = np.where((d > 0)[..., None], shade(np.clip(tone, 0, .99), sr), back(d, '#1b0b0c #28110f #371915 #47221b #5a2e23', False)); cx = np.array([[path(y)] for y in np.arange(H) + .5]); sm = np.sin((X - cx) * 1.1 + 2 * noise(12, 60, 4)); m = (d < -3) & (sm > .82); base[m] = hx('#3c1d17'); im = compose(base, []); RAMP['clay0'] = np.array([hx(c) for c in '#33181a #5d3a35 #876058 #b08a7c #d3b4a0 #f0dcc6'.split()]); KEYS.append('clay0')
    q = stones([(34, 78, 15), (176, 58, 19), (190, 208, 15), (24, 226, 13), (160, 300, 11)], 'clay0', 12, bias=.05); a = np.array(q.img()); a[d < 2] = 0; im.alpha_composite(Image.fromarray(a)); im.alpha_composite(olm().transpose(0).rotate(18, resample=0, expand=True), (132, 104)); putship(im); f = Z(W, H); R = np.random.default_rng(8); RAMP['clay'] = np.array([hx(c) for c in '#431c18 #652c22 #a9583b #c97a55 #e8a67c #fbd3ab'.split()]); KEYS.append('clay')
    for i in range(15): a = R.uniform(-3.1, -.05); k = R.uniform(.1, 1); x, y = TX + math.cos(a) * (22 + 52 * k), TY + 14 + math.sin(a) * (14 + 38 * k) + 30 * k * k; r = R.uniform(2, 5); f.ell(x, y, r, r * .8, 'clay', 60, rot=a); f.ell(x + math.cos(a) * r, y + math.sin(a) * r, r * .5, r * .4, 'clay', 60, rot=a)
    im.alpha_composite(f.img()); tag(im, 6, '진흙이 밀려남'); return im


noise0 = noise(46, 34, 14)
if __name__ == '__main__':
    fs = [s1, s2, s3, s4, s5, s6]; pick = [int(a) for a in sys.argv[1:]] or range(1, 7); ims = []
    for i in pick: im = fs[i - 1](); im.save(f'preview/dig{i}.png'); ims.append(im)
    n = len(ims); c = min(3, n); o = Image.new('RGB', (c * (W + 6), -(-n // c) * (H + 6)))
    for i, im in enumerate(ims): o.paste(im.convert('RGB'), (i % c * (W + 6), i // c * (H + 6)))
    o.resize((o.width * 3, o.height * 3), 0).save('preview/dig.png')
