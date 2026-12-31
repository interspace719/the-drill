"""Round pixel art: every form is a lit solid in a small depth buffer, then cut to a few tones with a dark rim."""
import numpy as np, math
from PIL import Image

def hx(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
RAMP = {k: np.array([hx(c) for c in v.split()]) for k, v in dict(
    steel='#23222e #3d4252 #626b7c #8f9aa8 #c0c9cd #f1f3e6', iron='#17151f #262633 #3a3d4c #555b6b #7b8493 #aab3b8',
    must='#3f2416 #7a4a1c #b57a25 #dba53a #f2cd63 #fff0ab', rust='#2c1214 #5a231a #8f3d22 #bf6130 #e18f4c #f8c684',
    glass='#0d2430 #14505c #1f8a8c #54c4b3 #a8ecd0 #f4fff0', ember='#3a0f12 #7d1f18 #c8411f #f0802a #fcc04a #fff3b0',
    fur='#1a1219 #2e2029 #48343a #66504e #8a7166 #b39c88', pink='#4a1c28 #7f3541 #b45c5f #dc8b80 #f3b8a2 #ffe3cf',
    worm='#30141c #5c2630 #8d4440 #b96a55 #dc9a76 #f5cba0', bone='#3b2c2c #6f5748 #a38868 #cdb48b #ead9b2 #fff8df',
    grub='#4a3a2c #84694a #b79a6d #dcc496 #f1e2bd #fffbe6', chit='#1c0f12 #40191a #6e2b20 #9c4a28 #c97b3d #efb876',
    gold='#4a2a08 #8a5510 #cc8c18 #f0bb2c #ffe169 #fffbd0', blue='#101a3c #1c3a78 #2c6cc0 #58a8ea #a4defa #f4ffff',
    vio='#1c0f2c #3b1d58 #65338a #9a5bc0 #cf97e6 #f8e2ff', void='#050408 #0b0810 #140f1a #1d1724 #292130 #372d3e').items()}
KEYS = list(RAMP); RIM = hx('#120d16')
L = np.array([-.50, -.62, .60]); L /= np.linalg.norm(L)


class Z:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.z = np.full((h, w), -1e9); s.r = np.full((h, w), -1); s.l = np.zeros((h, w)); s.flat = np.zeros((h, w, 4)); s.Y, s.X = np.mgrid[0:h, 0:w] + .5
    def put(s, m, z, ramp, l):
        m = m & (z > s.z); s.z[m] = z[m]; s.l[m] = l[m]
        if isinstance(ramp, str): s.r[m] = KEYS.index(ramp)
        else: s.r[m] = ramp[m]
    def ell(s, cx, cy, rx, ry, ramp, z=0, rot=0, gain=1., bias=0., rz=None):
        c, n = math.cos(rot), math.sin(rot); X, Y = s.X - cx, s.Y - cy; u, v = (X * c + Y * n) / rx, (-X * n + Y * c) / ry; q = u * u + v * v; m = q < 1
        w = np.sqrt(np.clip(1 - q, 0, 1)); rz = rz or min(rx, ry); nx, ny = u / rx, v / ry; nx, ny = nx * c - ny * n, nx * n + ny * c; nz = w / rz
        k = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9; s.put(m, z + w * rz, ramp, (nx * L[0] + ny * L[1] + nz * L[2]) / k * gain + bias)
    def turn(s, cx, y0, y1, prof, ramp, z=0, tex=None):
        """solid of revolution, standing upright. prof(t) gives the half width"""
        t = np.clip((s.Y - y0) / (y1 - y0), 0, 1); p = prof(t); m = (s.Y >= y0) & (s.Y < y1) & (np.abs(s.X - cx) < p); u = np.clip((s.X - cx) / np.maximum(p, .01), -1, 1); w = np.sqrt(1 - u * u)
        e = .01; dp = (prof(np.clip(t + e, 0, 1)) - prof(np.clip(t - e, 0, 1))) / (2 * e * (y1 - y0)); ny = -dp; k = np.sqrt(1 + ny * ny); l = (u * L[0] + ny * L[1] + w * L[2]) / k
        r = np.full(s.X.shape, KEYS.index(ramp))
        if tex: r, l = tex(np.arcsin(u) / math.pi, t, r, l)
        s.put(m, z + w * p, r, l)
    def chain(s, pts, ramp, z=0, ring=0, bias=0, **k):
        for i, (x, y, r) in enumerate(pts): s.ell(x, y, r, r, ramp, z + i * .001, bias=bias - (.22 if ring and i % ring == 0 else 0), **k)
    def img(s, rim=True, tones=6):
        a = np.zeros((s.h, s.w, 4)); m = s.r >= 0; q = np.clip(np.floor((s.l * .5 + .42) * tones), 0, tones - 1).astype(int); R = np.array([RAMP[k] for k in KEYS])
        zz = np.where(m, s.z, -1e9); edge = np.zeros_like(m)
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): edge |= np.roll(np.roll(zz, dy, 0), dx, 1) - zz > 5.5
        q = np.where(edge & m, 0, q); a[m, :3] = R[s.r[m], q[m]]; a[m, 3] = 255
        f = s.flat[..., 3] > 0; a[f] = s.flat[f]
        if rim:
            m = a[..., 3] > 0; g = np.zeros_like(m)
            for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): g |= np.roll(np.roll(m, dy, 0), dx, 1)
            g[0] = g[-1] = False; g[:, 0] = g[:, -1] = False; g &= ~m; a[g] = (*RIM, 255)
        return Image.fromarray(a.astype(np.uint8), 'RGBA')
    def dot(s, x, y, c, w=1, h=1): s.flat[int(y):int(y) + h, int(x):int(x) + w] = (*hx(c), 255)


def ship(kind=(), spin=.2, flame=1.0, seed=1):
    """One round drill ship. `kind` adds the small changes that a key item brings."""
    q = Z(96, 128); cx = 48; R = np.random.default_rng(seed); K = KEYS.index
    body = 'gold' if 'gold' in kind else 'must'; glass = 'blue' if 'volt' in kind else 'vio' if 'curse' in kind else 'ember' if 'fire' in kind else 'glass'
    ridge = 'ember' if 'fire' in kind else 'gold' if 'gold' in kind else 'rust'
    def tip(u, t, r, l):
        g = (u * .9 + t * 4.2 - spin) % 1.; r = np.where(g > .56, K(ridge), r); l = l * .8 + np.where(g < .14, .38, 0) + np.where((g > .42) & (g < .56), -.40, 0) + np.where(g > .56, -.16, 0)
        if 'fire' in kind: r = np.where(t < .30, K('ember'), r); l = l + np.where(t < .36, .30, 0)
        return r, l
    q.turn(cx, 8, 50, lambda t: 21.5 * np.clip(t + .012, 0, 1) ** .66 + 2.2 * np.clip(t * 3, 0, 1) * (1 - ((t * 4.2 - spin) % 1.)) ** 1.6, 'steel', 4, tip)
    q.turn(cx, 48, 56, lambda t: 25.5 - 2.2 * (2 * t - 1) ** 2, 'iron', 4, lambda u, t, r, l: (r, l + np.where((np.abs((u * 9) % 1 - .5) < .16) & (np.abs(t - .5) < .22), .8, 0)))
    def skin(u, t, r, l):
        r = np.where((t > .74) & (t < .86), K('iron'), r); l = l + np.where(np.abs(t - .74) < .018, -.5, 0) + np.where((np.abs(u + .30) < .012) & (t < .7), -.45, 0)
        if 'curse' in kind:
            c1 = np.abs(u + .16 + .07 * np.sin(t * 19) + .03 * np.sin(t * 43)) < .016; c2 = (np.abs(u - .22 - .06 * np.sin(t * 16 + 1)) < .016) & (t > .3); c3 = (np.abs(t - .62 - .05 * np.sin(u * 24)) < .022) & (u < .22); n = c1 | c2 | c3; r = np.where(n, K('vio'), r); l = l + np.where(n, .5, 0)
        return r, l
    q.turn(cx, 54, 97, lambda t: 9 + 14 * np.sqrt(np.clip(1 - (2 * t - .80) ** 2 / 1.50, 0, 1)), body, 2, skin)
    for sx in (-1, 1): q.ell(cx + sx * 20, 86, 7.5, 12, 'iron', 0); q.ell(cx + sx * 20, 80, 5, 4.4, body, 8)
    q.turn(cx, 95, 104, lambda t: 9 + 3.5 * t, 'iron', 0)
    q.ell(cx, 72, 11.8, 11.8, 'iron', 24, rz=4); q.ell(cx, 72, 8.4, 8.4, 'void', 28, rz=1); q.ell(cx, 72, 7.6, 7.6, glass, 30, rz=5, gain=1.15, bias=-.05)
    if 'curse' in kind: q.ell(cx, 72, 1.8, 6.2, 'void', 38, bias=-1)
    if 'saw' in kind:
        for sx in (-1, 1):
            x, y = cx + sx * 25, 70
            for i in range(10): a = i * math.tau / 10 + .2; q.ell(x + math.cos(a) * 11, y + math.sin(a) * 11, 3.4, 2, 'steel', -9, rot=a + .7)
            q.ell(x, y, 11, 11, 'steel', -8, rz=2.5); q.ell(x, y, 3.4, 3.4, 'iron', -5)
    if 'fire' in kind:
        for sx in (-1, 1):
            for i in range(9): q.ell(cx + sx * (18 + 7 * math.sin(i / 8 * 1.6)), 78 + i * 2.6, 4, 4, 'iron', 9 + i * .1)
            q.ell(cx + sx * 25, 101, 5.2, 3, 'rust', 12); q.ell(cx + sx * 25, 102, 3.2, 1.8, 'ember', 14, bias=.5)
    if 'volt' in kind:
        for sx in (-1, 1):
            for i in range(5): q.ell(cx + sx * 23, 64 - i * 4, 4.6 - i * .55, 1.9, 'rust' if i % 2 == 0 else 'steel', 12)
            q.ell(cx + sx * 23, 42, 4.4, 4.4, 'blue', 14, bias=.25)
    if 'gold' in kind:
        for i in range(12): a = i * math.tau / 12; q.ell(cx + math.cos(a) * 10.4, 72 + math.sin(a) * 10.4, 2.0, 2.0, 'gold', 40, bias=.25)
        for sx in (-1, 1): q.ell(cx + sx * 20, 80, 6, 5.4, 'gold', 14, bias=.2)
    im = Image.new('RGBA', (96, 150)); f = Z(96, 150)
    if flame:
        core = 'blue' if 'volt' in kind else 'vio' if 'curse' in kind else 'ember'
        def jet(x0, y0, w, h):
            for k, (ws, hs, tone) in enumerate(((1, 1, 2), (.80, .80, 3), (.56, .58, 4), (.32, .36, 5))):
                t = (f.Y - y0) / (h * hs); p = w * ws * np.sin(np.clip(t * .82 + .30, 0, 1) * math.pi) ** .8 * (1 - np.clip(t, 0, 1) ** 3); m = (t >= 0) & (t < 1) & (np.abs(f.X - x0 - np.sin(f.Y * .35 + seed) * 1.8 * np.clip(t, 0, 1)) < p); f.flat[m] = (*RAMP[core][tone], 255)
        jet(cx, 102, 11, 44 * flame)
        if 'fire' in kind:
            for sx in (-1, 1): jet(cx + sx * 25, 102, 4.6, 20)
        im.alpha_composite(f.img(False))
    im.alpha_composite(q.img())
    if 'volt' in kind:
        a = np.array(im)
        for s0 in (1, 2, 3):
            r = np.random.default_rng(s0 + 5); x = 25.; y = 42.
            while x < 71: a[int(y), int(x)] = (*hx('#f4ffff'), 255); a[int(y) + 1, int(x)] = (*hx('#58a8ea'), 255); x += 1; y = np.clip(y + r.integers(-1, 2) * 1.3, 32, 50)
        im = Image.fromarray(a)
    return im


def mole(f=0):
    """Seen from above while it digs, nose to the right."""
    q = Z(74, 60); sw = f * .55
    q.ell(28, 30, 21, 15, 'fur', 0, bias=-.08); q.ell(44, 30, 13, 11, 'fur', 5); q.chain([(54 + i * 1.6, 30 + i * .25, 5.6 - i * .42) for i in range(8)], 'fur', 5); q.ell(67.5, 32, 3.3, 3, 'pink', 9, bias=.12)
    for sy in (-1, 1):
        q.ell(42, 30 + sy * 12, 7, 5, 'pink', 3, rot=sy * .7); q.ell(48 - sw * 9, 30 + sy * (17 + sw * 2), 6.4, 5.2, 'pink', 6, rot=sy * .3, bias=.06)
        for i in range(5): a = sy * (-.35 + i * .34 + sw * 1.2); q.ell(48 - sw * 9 + math.cos(a) * 8.4, 30 + sy * (17 + sw * 2) + math.sin(a) * 7, 4.0, 1.5, 'bone', 5, rot=a, bias=.25)
        q.ell(14, 30 + sy * 13, 5, 3, 'pink', -3, rot=-sy * .5)
    q.chain([(8 - i * .9, 30 + math.sin(i * .6) * 2, 2) for i in range(6)], 'pink', -2)
    for i in range(26): r = np.random.default_rng(i); q.dot(12 + r.integers(0, 34), 20 + r.integers(0, 20), '#66504e' if i % 2 else '#2e2029', 2)
    return q.img()


def worm(pts, r0, mouth, teeth=14, w=216, h=320, ramp='worm'):
    """pts: list of (x, y) from tail to head. mouth: direction the mouth faces, radians"""
    q = Z(w, h); n = len(pts)
    for i, (x, y) in enumerate(pts):
        t = i / (n - 1); r = r0 * (.62 + .38 * min(1, t * 3)) * (1 - .10 * (t > .93)); q.ell(x, y, r, r, ramp, i * .35, bias=-.34 if i % 4 == 0 else (.06 if i % 4 == 2 else 0))
    x, y = pts[-1]; dx, dy = math.cos(mouth), math.sin(mouth); z = n * .35 + r0; x += dx * r0 * .35; y += dy * r0 * .35; sq = .62
    q.ell(x, y, r0 * 1.16, r0 * 1.16 * sq, ramp, z, rot=mouth + math.pi / 2, bias=.10, rz=3)
    q.ell(x + dx, y + dy, r0 * .92, r0 * .92 * sq, 'pink', z + 3, rot=mouth + math.pi / 2, bias=-.35, rz=2); q.ell(x + dx * 1.5, y + dy * 1.5, r0 * .66, r0 * .66 * sq, 'void', z + 6, rot=mouth + math.pi / 2, rz=1, bias=-.4)
    ax, ay = -dy, dx
    for ring, k, sz in ((.93, teeth, .24), (.66, teeth - 4, .17)):
        for i in range(k):
            a = i * math.tau / k; c, s = math.cos(a), math.sin(a); px, py = x + ax * c * r0 * ring + dx * s * r0 * ring * sq, y + ay * c * r0 * ring + dy * s * r0 * ring * sq
            q.ell(px + (x - px) * .16, py + (y - py) * .16, r0 * sz, r0 * sz * .42, 'bone', z + 12, rot=math.atan2(y - py, x - px), bias=.22)
    return q.img()


def bez(p, n): t = np.linspace(0, 1, n)[:, None]; a, b, c, d = [np.array(x, float) for x in p]; return [tuple(v) for v in (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d]


def centi(f=0):
    q = Z(98, 44); ph = f * math.tau / 4; P = [(8 + i * 5.2, 22 + math.sin(i * .62 + ph) * 6) for i in range(14)]
    for i, (x, y) in enumerate(P):
        for sy in (-1, 1):
            for j in range(6): q.ell(x - j * .7 + math.sin(i * 1.1 + ph) * j * .35, y + sy * (4 + j * 1.5), 1.1, 1.1, 'must' if j > 2 else 'chit', -4)
        q.ell(x, y, 4.2, 5.2, 'chit', i * .3, bias=.04)
    x, y = P[-1]; q.ell(x + 5, y, 5.4, 5.6, 'rust', 8)
    for sy in (-1, 1):
        q.chain([(x + 9 + j * .9, y + sy * (3.8 - j * .55), 1.5 - j * .12) for j in range(5)], 'bone', 9)
        q.chain([(x + 7 + j * 1.0, y + sy * (3 + j * .9), .9) for j in range(8)], 'rust', 4)
    return q.img()


def grub(f=0):
    q = Z(48, 42); n = 9
    for i in range(n): a = 2.5 + i * (.47 - f * .07); q.ell(24 + math.cos(a) * 11, 23 + math.sin(a) * 10, 8.6 - abs(i - 3) * .45, 8.6 - abs(i - 3) * .45, 'grub', i * 1.2, bias=-.02)
    a = 2.5 + n * (.47 - f * .07); x, y = 24 + math.cos(a) * 11, 23 + math.sin(a) * 10; q.ell(x, y, 5.4, 5.2, 'chit', 14); q.ell(x - 1, y + 5, 2.6, 1.4, 'void', 20, rot=.5)
    for i in range(3): q.chain([(27 - i * 4 + j * .5, 22 + i * 1.6 + j * 1.2, 1.1) for j in range(4)], 'chit', 16)
    return q.img()


def olm(f=0):
    q = Z(96, 40); P = [(8 + i * 1.9, 20 + math.sin(i * .16 + f * math.tau / 4) * 6 * (1 - i / 60)) for i in range(36)]
    for i, (x, y) in enumerate(P): t = i / 35; q.ell(x, y, 1.6 + 4.6 * math.sin(min(1, t * 1.5) * 1.57), 1.6 + 4.6 * math.sin(min(1, t * 1.5) * 1.57), 'pink', i * .1, bias=.16)
    x, y = P[-1]; q.ell(x + 6, y, 10, 6.6, 'pink', 6, bias=.2)
    for sy in (-1, 1):
        for i in range(3): q.chain([(x - 1 - j * 1.1 - i, y + sy * (5 + j * 1.15 + i * .3), 1.5) for j in range(5)], 'ember', 9 - i, bias=-.05)
        for i0 in (12, 27): q.chain([(P[i0][0] + j * .7, P[i0][1] + sy * (4 + j * 1.2), 1.4) for j in range(5)], 'pink', -2)
    return q.img()


def stone(q, cx, cy, r, ramp, seed, z=0, rot=0., n=9, flat=.62, bias=0.):
    """An irregular stone: a lump cut by random planes, so no two share an outline."""
    R = np.random.default_rng(seed); X, Y = q.X - cx, q.Y - cy; best = np.full(X.shape, 1e9); lit = np.zeros(X.shape); sq = R.uniform(.68, 1.0); tw = R.uniform(0, 3)
    for i in range(n):
        a = rot + i * math.tau / n + R.uniform(-.30, .30); o = r * R.uniform(.70, 1.06); dx, dy = math.cos(a), math.sin(a); o *= math.hypot(math.cos(a - tw), math.sin(a - tw) * sq)
        d = (o - (X * dx + Y * dy)) * R.uniform(.9, 1.7); m = d < best; best = np.where(m, d, best); nz = .72; k = math.sqrt(1 + nz * nz); lit = np.where(m, (dx * L[0] + dy * L[1] + nz * L[2]) / k, lit)
    a = R.uniform(0, 6.28); top = r * flat + (X * math.cos(a) + Y * math.sin(a)) * .22; m = top < best; best = np.where(m, top, best); lit = np.where(m, .28 + .10 * math.cos(a + 2.2), lit)
    wob = .7 * np.sin(X * .9 + seed) + .7 * np.sin(Y * .8 + seed * 2); q.put(best + wob * .5 > 0, z + best, ramp, lit + bias)


if __name__ == '__main__':
    S = 4; im = Image.new('RGBA', (300, 330), (*hx('#2a1d1c').astype(int), 255))
    for i, k in enumerate(((), ('fire',), ('volt',), ('saw',), ('curse',), ('gold',), ('saw', 'volt'), ('fire', 'curse'))): im.alpha_composite(ship(k, spin=.1 * i), (i % 4 * 72 - 8, i // 4 * 116 - 8))
    im.alpha_composite(mole(), (2, 246)); im.alpha_composite(centi(), (80, 240)); im.alpha_composite(grub(), (170, 240)); im.alpha_composite(olm(), (90, 288)); 
    im.alpha_composite(worm(bez(((95, 90), (70, 80), (60, 20), (20, 30)), 44), 13, math.pi * .9, w=100, h=88), (206, 238))
    im.resize((im.width * S, im.height * S), 0).save('preview/round.png')
