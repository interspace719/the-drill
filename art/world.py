"""Ground, creatures, doors, the drill itself and the interface pieces."""
from px import *
from PIL import ImageDraw, ImageFont
import math

R = np.random.default_rng(5)
T = 12
S = {}          # name -> Px


def lerp(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


# ------------------------------------------------------------ strata colours: always earth, only the mood shifts
STR = [
    dict(air='#1b1013', soil=('#3a221c', '#4b2e23', '#5d3b2b', '#75503a'), rock=('#4d3830', '#76594a', '#9a7a63', '#c2a386'), hard=('#2f2a33', '#4e4754', '#7a7180', '#b3a9b0')),
    dict(air='#0f1613', soil=('#222d25', '#2f3c2e', '#3d4d38', '#53674a'), rock=('#3c4838', '#5c6b50', '#7d8c69', '#a8b48a'), hard=('#23302f', '#3a5250', '#5d7f79', '#98bdb2')),
    dict(air='#10121b', soil=('#212535', '#2d3245', '#3a4157', '#525b75'), rock=('#3d4358', '#5b647c', '#7c869e', '#a9b3c6'), hard=('#232233', '#403c58', '#66608a', '#a39cc4')),
    dict(air='#180d13', soil=('#30191f', '#40242b', '#523038', '#6d434a'), rock=('#6a5648', '#97816a', '#c4b08e', '#ead9b4'), hard=('#33232c', '#574049', '#86686f', '#bd9d9c')),
    dict(air='#1a0a09', soil=('#1b1215', '#271a1e', '#34242a', '#4a353a'), rock=('#33292f', '#4e4047', '#6c5a60', '#94807f'), hard=('#3a1310', '#74241a', '#b8452a', '#ef8a45')),
    dict(air='#111113', soil=('#2b2b2f', '#38393d', '#47484d', '#5f6066'), rock=('#54555a', '#74757a', '#94959a', '#bcbdc0'), hard=('#2a2f3a', '#444c5c', '#6a7487', '#a4afbf')),
]


def tileable_blobs(w, h, n, rmin, rmax, seed):
    r = np.random.default_rng(seed); return [(r.uniform(0, w), r.uniform(0, h), r.uniform(rmin, rmax)) for _ in range(n)]


def soil(st, seed, dark=False):
    """48x48 seamless dirt: packed clods, each with a lit top edge."""
    c = [rgb(x) for x in st['soil']]; W = H = 48; q = Px(W, H)
    if dark: a = rgb(st['air']); c = [lerp(a, x, t) for x, t in zip(c, (.05, .16, .28, .34))]
    q.rect(0, 0, W, H, c[1])
    r = np.random.default_rng(seed)
    for bx, by, br in tileable_blobs(W, H, 26, 2.6, 6.2, seed):
        tone = r.random()
        for y in range(int(by - br - 1), int(by + br + 2)):
            for x in range(int(bx - br - 1), int(bx + br + 2)):
                dx, dy = (x - bx) / br, (y - by) / (br * .72); d = dx * dx + dy * dy
                if d <= 1:
                    col = c[2] if tone > .35 else c[1]
                    if dy < -.45 and d > .45: col = c[3] if tone > .55 else c[2]
                    if dy > .5 and d > .5: col = c[0]
                    q.a[y % H, x % W] = (*col, 255)
    for _ in range(26):
        x, y = r.integers(0, W), r.integers(0, H); q.a[y, x] = (*c[0], 255)
        if r.random() < .4: q.a[y - 1, x] = (*c[3], 255)
    return q


def rock(cols, seed, cell=11, jag=.35):
    """48x48 seamless broken stone (cellular), bevelled."""
    c = [rgb(x) for x in cols]; W = H = 48; r = np.random.default_rng(seed)
    pts = [((i + .5 + r.uniform(-jag, jag)) * cell, (j + .5 + r.uniform(-jag, jag)) * cell) for i in range(round(W / cell)) for j in range(round(H / cell))]
    sx, sy = W / round(W / cell) / cell, H / round(H / cell) / cell; pts = [(a * sx, b * sy) for a, b in pts]
    tone = r.random(len(pts)); idx = np.zeros((H, W), int)
    for y in range(H):
        for x in range(W):
            best = min(range(len(pts)), key=lambda i: (min(abs(x - pts[i][0]), W - abs(x - pts[i][0]))) ** 2 + (min(abs(y - pts[i][1]), H - abs(y - pts[i][1])) * 1.15) ** 2); idx[y, x] = best
    q = Px(W, H)
    for y in range(H):
        for x in range(W):
            i = idx[y, x]; col = c[2] if tone[i] > .5 else c[1]
            up, lf, dn, rt = idx[y - 1, x] != i, idx[y, x - 1] != i, idx[(y + 1) % H, x] != i, idx[y, (x + 1) % W] != i
            up2 = idx[y - 2, x] != i
            if dn or rt: col = c[0]
            elif up or lf: col = c[3]
            elif up2 and tone[i] > .3: col = c[2]
            q.a[y, x] = (*col, 255)
    return q


for k, st in enumerate(STR):
    S[f'soil{k}'] = soil(st, 100 + k); S[f'back{k}'] = soil(st, 200 + k, True)
    S[f'rock{k}'] = rock(st['rock'], 300 + k, 12); S[f'hard{k}'] = rock(st['hard'], 400 + k, 8, .45)

# stratum 5 embers, stratum 6 rebar and paint, stratum 4 fossils, stratum 2 fungus
r = np.random.default_rng(3)
q = S['soil4']
for _ in range(7):
    x, y = r.integers(0, 48), r.integers(0, 48)
    for i in range(r.integers(5, 12)):
        q.a[y % 48, x % 48] = (*rgb('d3' if r.random() < .6 else 'y3'), 255); q.a[(y + 1) % 48, x % 48] = (*rgb('d1'), 255); x += r.integers(0, 2); y += r.integers(-1, 2)
q = S['soil5']
for y in (9, 33):
    for x in range(48): q.a[y, x] = (*rgb('r3' if x % 5 else 'r1'), 255); q.a[y + 1, x] = (*rgb('r1'), 255)
q = S['soil1']
for x, y in ((6, 9), (30, 20), (17, 38), (41, 42)):
    q.rect(x, y, 5, 2, 'g3'); q.hl(x + 1, y - 1, 3, 'g4'); q.rect(x + 2, y + 2, 1, 3, 'n2')
q = S['soil3']
for x, y in ((8, 12), (32, 34)):
    q.rect(x, y, 7, 1, 'n3'); q.p(x - 1, y - 1, 'n3'); q.p(x - 1, y + 1, 'n3'); q.p(x + 7, y - 1, 'n3'); q.p(x + 7, y + 1, 'n3')
q = S['back2']
for x in (6, 36): q.rect(x, 0, 5, 48, '#241a1c'); q.vl(x, 0, 48, '#36282a')
q.rect(0, 20, 48, 5, '#241a1c'); q.hl(0, 20, 48, '#36282a')
q = S['back5']
for y in (11, 35): q.rect(0, y, 48, 3, '#1f2024'); q.hl(0, y, 48, '#303238')

# ragged edges, drawn on filled cells that touch the open
for k, st in enumerate(STR):
    hi, lo = rgb(st['soil'][3]), lerp(rgb(st['air']), (0, 0, 0), .45)
    q = Px(12, 4)      # top edge
    for x in range(12):
        d = [0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0][x]
        for y in range(d): q.a[y, x] = (*lo, 255)
        q.a[d, x] = (*hi, 255)
    S[f'et{k}'] = q
    q = Px(12, 4)      # bottom edge
    for x in range(12):
        d = [1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1][x]
        for y in range(4 - d, 4): q.a[y, x] = (*lo, 255)
        q.a[3 - d, x] = (*rgb(st['soil'][0]), 255)
    S[f'eb{k}'] = q
    for nm, src in (('el', [0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0]), ('er', [1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1])):
        q = Px(4, 12)
        for y in range(12):
            d = src[y]
            for i in range(d): q.a[y, i if nm == 'el' else 3 - i] = (*lo, 255)
            q.a[y, d if nm == 'el' else 3 - d] = (*(hi if nm == 'el' else rgb(st['soil'][0])), 255)
        S[f'{nm}{k}'] = q

# things buried in the ground (12x12, transparent around)
q = Px(12, 12)
for cx, cy, rr in ((4, 4, 2.7), (8, 7, 2.9), (3, 9, 1.8), (9, 2, 1.5)): q.ball(cx, cy, rr, BRASS, 2, 6)
S['ore'] = q
q = Px(12, 12)
for x, y, h, w in ((2, 3, 8, 3), (5, 1, 10, 4), (9, 4, 7, 2)):
    q.rect(x, y + 1, w, h - 1, 'b2'); q.vl(x, y + 1, h - 1, 'b4'); q.hl(x + 1, y, w - 1, 'b3'); q.vl(x + w - 1, y + 2, h - 2, 'b1')
S['gem'] = q.outline()
q = Px(24, 24); q.panel(1, 4, 22, 19, RUST, 3); q.rect(1, 10, 22, 2, 'k'); q.hl(2, 10, 20, 'y2')
for x in (4, 17): q.rect(x, 4, 3, 19, 'k'); q.vl(x + 1, 5, 17, 's3')
q.panel(9, 8, 6, 8, BRASS, 3); q.rect(11, 11, 2, 3, 'k'); S['crate'] = q
q = Px(12, 12); q.ball(6, 7, 4.6, RED); q.rect(5, 1, 2, 2, 's3'); q.p(7, 0, 'y4'); q.p(8, 1, 'y3'); q.hl(3, 7, 6, 'y3'); S['bomb'] = q


# ------------------------------------------------------------ creatures. s = size factor, f = frame 0/1
def eye(q, x, y, r, iris='d2', lid=None):
    q.disc(x, y, r + .9, 'k'); q.disc(x, y, r, 'n4'); q.disc(x, y + r * .15, r * .58, iris); q.disc(x, y + r * .15, r * .30, 'k'); q.p(x - r * .4 - .5, y - r * .4 - .5, 's5')


def grub(s, f):
    w, h = int(24 * s), int(20 * s); q = Px(w, h); n = 5
    for i in range(n):
        x = w * (.80 - i * .145); y = h * (.62 + (.06 if (i + f) % 2 else -.05)); q.ball(x, y, h * (.24 + .02 * (n - i)), ['k', 'r1', 'r2', 'r3', 'r4', 'r5', 'n4'], line=False)
    q.outline(); eye(q, w * .24, h * .50, h * .17); q.rect(w * .10, h * .76, w * .16, 2, 'k'); return q


def cap(s, f):
    w, h = int(24 * s), int(22 * s); q = Px(w, h)
    for i in range(5):
        x = w * (.24 + i * .13)
        for j in range(int(h * .42)): q.rect(x + math.sin(j * .7 + i + f * 1.6) * 1.4, h * .52 + j, 1 + (s > 1.2), 1, 'g3' if j % 3 else 'g4')
    q.ball(w * .5, h * .40, w * .42, GREEN, ry=h * .36)
    q.rect(0, h * .56, w, h * .02 + 1, 'k'); q.a[int(h * .58):int(h * .60), :] = q.a[int(h * .58):int(h * .60), :]
    for x, y in ((.34, .22), (.62, .18), (.50, .36), (.74, .36), (.24, .38)): q.disc(w * x, h * y, 1.2 * s, 'g4')
    q.outline(); eye(q, w * .5, h * .50, h * .12, 'v2'); return q


def beetle(s, f):
    w, h = int(24 * s), int(20 * s); q = Px(w, h)
    for i in range(3):
        x = w * (.26 + i * .24); d = 2 if (i + f) % 2 else -1
        q.line(x, h * .6, x - 3 * s + d, h * .95, 'k', 2); q.line(x, h * .6, x + 3 * s + d, h * .95, 'k', 2)
    q.ball(w * .54, h * .46, w * .40, ['k', 'b0', 'b1', 's1', 's2', 's3', 's5'], ry=h * .38); q.line(w * .54, h * .10, w * .58, h * .78, 'k')
    q.ball(w * .17, h * .56, h * .20, STEEL); q.disc(w * .13, h * .54, h * .12, 'y3'); q.disc(w * .12, h * .52, h * .06, 'y4'); q.outline(); return q


def skull(s, f):
    w, h = int(26 * s), int(22 * s); q = Px(w, h)
    for sx in (-1, 1):
        for i in range(3):
            a = (.15 + i * .30) + (.10 if (i + f) % 2 else 0); x0, y0 = w * .5 + sx * w * .16, h * .5
            mx, my = x0 + sx * w * .22, y0 - h * (.34 - i * .16) + a * 2; q.line(x0, y0, mx, my, 'n2', 2); q.line(mx, my, x0 + sx * w * .33, h * (.62 + i * .15), 'n3', 1 + (s > 1.2))
    q.outline(); q.ball(w * .5, h * .42, h * .30, BONE); q.panel(int(w * .36), int(h * .58), int(w * .28), int(h * .22), BONE, 4, 0)
    for x in range(int(w * .38), int(w * .62), 3): q.vl(x, h * .62, h * .16, 'k')
    for sx in (.40, .60): q.disc(w * sx, h * .43, h * .085, 'k'); q.p(w * sx - .5, h * .43, 'd3')
    q.rect(w * .5 - 1, h * .53, 2, 2, 'k'); return q


def magma(s, f):
    w, h = int(24 * s), int(20 * s); q = Px(w, h)
    q.ball(w * .5, h * (.60 - .03 * f), w * (.40 + .02 * f), ['k', 'd1', 'd2', 'd3', 'y3', 'y4', 'y4'], ry=h * (.38 - .02 * f))
    r2 = np.random.default_rng(int(s * 10))
    for i in range(int(9 * s)):
        a, d = r2.uniform(0, 6.28), r2.uniform(.2, .95); x, y = w * .5 + math.cos(a) * w * .36 * d, h * .58 + math.sin(a) * h * .32 * d
        if y < h * .52 or r2.random() < .35: q.disc(x, y, 1.7 * s, 'r0'); q.p(x - 1, y - 1, 's1')
    q.outline(); q.rect(w * .30, h * .52, w * .12, h * .10, 'k'); q.rect(w * .58, h * .52, w * .12, h * .10, 'k'); q.rect(w * .36, h * .74, w * .28, 1 + (s > 1.2), 'k'); return q


def camera(s, f):
    w, h = int(24 * s), int(22 * s); q = Px(w, h)
    q.rect(w * .44, 0, w * .12, h * .22, 'k'); q.vl(w * .5, 0, h * .2, 's3'); q.panel(int(w * .12), int(h * .18), int(w * .76), int(h * .50), STEEL, 3)
    q.disc(w * .5, h * .44, h * .20, 'k'); q.disc(w * .5, h * .44, h * .16, 'd1'); q.disc(w * .5, h * .44, h * .10, 'd3' if f else 'd2'); q.p(w * .46, h * .38, 'n4')
    q.lamp(int(w * .24), int(h * .30), RED if f else GREEN, 1); q.stripes(int(w * .16), int(h * .60), int(w * .68), 2, 'y3', 'k', 2)
    for sx in (-1, 1): q.line(w * .5 + sx * w * .24, h * .68, w * .5 + sx * w * (.34 + .04 * f), h * .95, 'k', 3); q.line(w * .5 + sx * w * .24, h * .68, w * .5 + sx * w * (.34 + .04 * f), h * .93, 's3', 1)
    return q


for k, fn in enumerate((grub, cap, beetle, skull, magma, camera)):
    for f in (0, 1): S[f'm{k}_{f}'] = fn(1.0, f); S[f'M{k}_{f}'] = fn(1.75, f)


# ------------------------------------------------------------ doors (216 x 60)
def bolts(q, y, step=18, ramp=STEEL):
    for x in range(8, 212, step): q.disc(x, y, 2.4, 'k'); q.disc(x, y, 1.5, ramp[4]); q.p(x - 1, y - 1, ramp[6])


def door0():
    q = Px(216, 60); q.rect(0, 0, 216, 60, 'k')
    for i in range(9):
        x = i * 24; q.panel(x, 3, 24, 54, ['k', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5'], 3, 0)
        for j in range(5): q.line(x + 4 + j * 4, 6, x + 4 + j * 4 + (1 if (i + j) % 3 else -1), 54, 'r1' if j % 2 else 'r3')
    for y in (8, 42): q.panel(0, y, 216, 11, STEEL, 2, 0); bolts(q, y + 5.5)
    q.panel(92, 14, 32, 34, BRASS, 3); q.rect(100, 5, 16, 11, 'k'); q.rect(102, 7, 12, 9, 's3'); q.rect(105, 10, 6, 6, 'k'); q.disc(108, 28, 4, 'k'); q.rect(106, 29, 4, 10, 'k'); return q


def door1():
    q = Px(216, 60); q.rect(0, 0, 216, 60, 'k')
    for x in (0, 108): q.panel(x, 2, 108, 56, GREEN, 3, 0); q.panel(x + 8, 10, 92, 40, GREEN, 2, 0)
    rr = np.random.default_rng(8)
    for _ in range(46):
        x, y = rr.integers(2, 210), rr.integers(4, 54); q.rect(x, y, rr.integers(2, 7), rr.integers(1, 3), 'r3' if rr.random() < .6 else 'r4')
    q.disc(108, 30, 21, 'k'); q.ring(108, 30, 20, 'r4', 4); q.ring(108, 30, 20, 'r5', 1)
    for a in range(0, 360, 60): q.line(108, 30, 108 + math.cos(math.radians(a)) * 17, 30 + math.sin(math.radians(a)) * 17, 'k', 5); q.line(108, 30, 108 + math.cos(math.radians(a)) * 17, 30 + math.sin(math.radians(a)) * 17, 'r3', 3)
    q.ball(108, 30, 6, RUST); bolts(q, 6, 18, GREEN); bolts(q, 54, 18, GREEN); return q


def door2():
    q = Px(216, 60); q.rect(0, 0, 216, 60, 'k'); q.panel(0, 6, 216, 48, STEEL, 2, 0)
    for x, ramp in ((14, RED), (146, BLUE)):
        q.panel(x, 0, 56, 60, ramp, 3); q.rect(x + 14, 16, 28, 44, 'k'); q.panel(x, 42, 14, 18, STEEL, 4, 0); q.panel(x + 42, 42, 14, 18, STEEL, 4, 0)
        for y in range(20, 58, 5): q.rect(x + 15, y, 26, 3, 'r3'); q.hl(x + 15, y, 26, 'r5')
    for i, (x, y) in enumerate(((74, 20), (84, 30), (96, 22), (108, 34), (120, 24), (132, 34), (142, 26))):
        if i: q.line(px0, py0, x, y, 'b4', 2)
        px0, py0 = x, y
    q.stripes(72, 48, 72, 5, 'y3', 'k', 4); return q


def door3():
    q = Px(216, 60); q.rect(0, 0, 216, 60, '#1c1016')
    for i in range(12):
        x = i * 18 + 1; q.rect(x, 0, 16, 9, 'k'); q.rect(x + 1, 0, 14, 8, 'n2'); q.hl(x + 1, 6, 14, 'n1')
        for y in range(30):
            w = int(14 * (1 - y / 30) ** .8)
            if w > 0: q.hl(x + 8 - w // 2, 8 + y, w, 'n3'); q.p(x + 8 - w // 2, 8 + y, 'n4'); q.p(x + 7 + w // 2, 8 + y, 'n1')
        x2 = x - 9
        for y in range(30):
            w = int(14 * (1 - y / 30) ** .8)
            if w > 0: q.hl(x2 + 8 - w // 2, 51 - y, w, 'n3'); q.p(x2 + 8 - w // 2, 51 - y, 'n4'); q.p(x2 + 7 + w // 2, 51 - y, 'n1')
    q.panel(-2, 0, 220, 8, BONE, 3, 0); q.panel(-2, 51, 220, 9, BONE, 3, 0)
    for x in range(4, 216, 18): q.vl(x + 5, 1, 6, 'n1'); q.vl(x + 5, 52, 7, 'n1')
    return q


def door4():
    q = Px(216, 60); q.rect(0, 0, 216, 60, 'k')
    for i in range(6): q.panel(i * 36, 2, 36, 56, ['k', 'k2', 's0', 's0', 's1', 's2', 's3'], 3, 0)
    def ch(pts):
        for (a, b), (c, d) in zip(pts, pts[1:]): q.line(a, b, c, d, 'k', 6)
        for (a, b), (c, d) in zip(pts, pts[1:]): q.line(a, b, c, d, 'd2', 4)
        for (a, b), (c, d) in zip(pts, pts[1:]): q.line(a, b, c, d, 'y3', 2)
        for (a, b), (c, d) in zip(pts, pts[1:]): q.line(a, b, c, d, 'y4', 1)
    ch([(0, 14), (40, 14), (56, 30), (92, 30)]); ch([(216, 14), (176, 14), (160, 30), (124, 30)]); ch([(0, 46), (40, 46), (56, 30)]); ch([(216, 46), (176, 46), (160, 30)])
    q.disc(108, 30, 18, 'k'); q.disc(108, 30, 16, 'd1'); q.disc(108, 30, 13, 'd3'); q.disc(108, 30, 9, 'y3'); q.disc(107, 29, 5, 'y4')
    for x in range(96, 122, 6): q.vl(x, 13, 34, 'k')
    return q


def door5():
    q = Px(216, 60); q.rect(0, 0, 216, 60, 'k'); c = ['k', '#3a3a3e', '#55565b', '#74757a', '#94959a', '#b4b5b8', '#d4d5d6']
    q.panel(0, 2, 107, 56, c, 3, 0); q.panel(109, 2, 107, 56, c, 3, 0); q.rect(107, 0, 2, 60, 'n4')
    q.stripes(0, 44, 107, 9, 'y3', 'k', 7); q.stripes(109, 44, 107, 9, 'y3', 'k', 7); q.hl(0, 43, 216, 'k'); q.hl(0, 53, 216, 'k')
    rr = np.random.default_rng(4)
    for _ in range(30): q.rect(rr.integers(0, 214), rr.integers(4, 42), 1, rr.integers(1, 5), '#55565b')
    q.panel(70, 9, 76, 26, GREEN, 2, 0); q.rect(72, 11, 72, 22, 'g1')
    return q


for i, d in enumerate((door0, door1, door2, door3, door4, door5)): S[f'gate{i}'] = d()
q = Px(216, 60); q.rect(0, 0, 216, 60, 'k')
for i in range(3): q.panel(i * 72, 2, 72, 56, STEEL, 2, 0); q.panel(i * 72 + 8, 10, 56, 40, STEEL, 3, 0); q.lamp(i * 72 + 36, 30, RED, 5)
bolts(q, 6); bolts(q, 54); S['gate6'] = q
for lv in (1, 2, 3):
    q = Px(216, 60); rr = np.random.default_rng(20 + lv)
    for _ in range(4 + lv * 6):
        x, y, a = 108 + rr.normal(0, 14 + lv * 16), 60 - abs(rr.normal(0, 6 + lv * 5)), rr.uniform(3.6, 5.8)
        for _ in range(rr.integers(8, 14 + lv * 9)):
            q.rect(x, y, 2 if lv > 1 else 1, 2, 'k'); q.p(x + 1, y + 2, 's4'); x += math.cos(a) * 1.6; y += math.sin(a) * 1.6; a += rr.normal(0, .5)
    S[f'crack{lv}'] = q


# ------------------------------------------------------------ the drill
def tip(w, h, ph):
    """Spiral cone seen from the side, light from the left."""
    q = Px(w, h)
    for y in range(h):
        t = (y + .5) / h; half = w / 2 * (.05 + .95 * t ** .82)
        if t > .86: half = w / 2
        for x in range(w):
            u = (x + .5 - w / 2) / half
            if abs(u) > 1: continue
            th = math.asin(u); g = (th / math.pi * 1.0 + t * 3.1 - ph) % 1.0
            l = 1.0 - abs(u + .38) * .62
            if t > .86:
                q.p(x, y, STEEL[int(np.clip(1 + l * 4.2, 1, 5))]); continue
            if g < .50: c = STEEL[int(np.clip(2 + l * 4.2, 1, 6))]
            elif g < .60: c = 's5' if l > .5 else 's3'
            else: c = RUST[int(np.clip(1 + l * 2.6, 1, 4))]
            q.p(x, y, c)
    q.outline(); y0 = int(h * .86); q.hl(1, y0, w - 2, 'k'); q.hl(1, h - 1, w - 2, 'k')
    for x in range(3, w - 3, max(4, w // 9)): q.p(x, (y0 + h) // 2, 'y3')
    return q


for i in range(6): S[f'tip{i}'] = tip(46, 38, i / 6); S[f'TIP{i}'] = tip(92, 66, i / 6)


def thruster(w, h, n):
    q = Px(w, h); q.panel(0, 0, w, int(h * .42), STEEL, 2); q.hl(2, 2, w - 4, 'r3')
    nw = (w - 4) // n
    for i in range(n):
        x = 2 + i * nw + (w - 4 - nw * n) // 2
        for y in range(int(h * .42), h):
            e = (y - h * .42) / (h * .58) * nw * .10; q.tubev(int(x + 1 - e), y, int(nw - 2 + 2 * e), 1, STEEL, line=False)
            q.p(x + 1 - e, y, 'k'); q.p(x + nw - 2 + e, y, 'k')
        q.hl(x, h - 1, nw - 1, 'd3')
    return q


for n in (3, 4, 5): S[f'thr{n}'] = thruster(n * 10 + 2, 13, n); S[f'THR{n}'] = thruster(n * 20 + 4, 22, n)

# hull plates
q = Px(20, 20); q.rect(0, 0, 20, 20, 's0'); q.rect(1, 1, 18, 18, 'k2'); q.hl(1, 1, 18, 'k'); q.vl(1, 1, 18, 'k'); q.hl(2, 18, 17, 's0')
for x, y in ((3, 3), (16, 3), (3, 16), (16, 16)): q.p(x, y, 's1')
S['cell'] = q; S['cellS'] = Px(10, 10); S['cellS'].rect(0, 0, 10, 10, 's0'); S['cellS'].rect(1, 1, 8, 8, 'k2')
q = Px(20, 20)
for i in range(0, 20, 4): q.hl(i, 0, 2, 's2'); q.hl(i, 19, 2, 's2'); q.vl(0, i, 2, 's2'); q.vl(19, i, 2, 's2')
q.rect(9, 6, 2, 8, 'y3'); q.rect(6, 9, 8, 2, 'y3'); S['buycell'] = q

# coins, chunks, smoke
for i, w in enumerate((8, 6, 2, 6)):
    q = Px(8, 8)
    for y in range(8):
        for x in range(8):
            dx, dy = (x + .5 - 4) / (w / 2), (y + .5 - 4) / 4
            if dx * dx + dy * dy <= 1: q.p(x, y, 'y3' if dx + dy > -.5 else 'y4')
    q.outline(); 
    if w > 4: q.vl(4, 2, 4, 'y1')
    S[f'coin{i}'] = q
for i, rr in enumerate((3, 5, 7, 6)):
    q = Px(16, 16); q.ball(8, 8, rr, ['k', 's0', 's1', 's1', 's2', 's3', 's3'], line=False); S[f'smoke{i}'] = q
q = Px(9, 9)
for i in range(9): q.p(i, 4, 'n4'); q.p(4, i, 'n4')
for i in (3, 5): q.p(i, 3, 'y3'); q.p(i, 5, 'y3')
S['spark'] = q
q = Px(1, 1); q.p(0, 0, '#ffffff'); S['w'] = q


# ------------------------------------------------------------ interface
def slice9(ramp, b, name, w=18, h=18):
    q = Px(w, h); q.panel(0, 0, w, h, ramp, b); S[name] = q


slice9(['k', 'k2', 'k2', 's0', 's1', 's1', 's2'], 3, 'pnl')
slice9(STEEL, 2, 'pnl2')
slice9(['k', 'y0', 'y1', 'y3', 'y3', 'y4', 'y4'], 3, 'btn')
slice9(['k', 'd0', 'd1', 'd2', 'd3', 'd3', 'd4'], 3, 'btnr')
slice9(['k', 's0', 's0', 's1', 's2', 's2', 's3'], 3, 'btng')
q = Px(18, 18); q.rect(0, 0, 18, 18, 'k'); q.rect(1, 1, 16, 16, 'k2'); q.hl(1, 1, 16, 'k'); q.hl(2, 16, 15, 's1'); q.vl(16, 2, 15, 's1'); S['slot'] = q
for i, ramp in enumerate((STEEL, BLUE, BRASS)):       # card back by rarity
    q = Px(18, 18); q.rect(0, 0, 18, 18, 'k'); q.rect(1, 1, 16, 16, ramp[2]); q.rect(2, 2, 14, 14, 'k2'); q.hl(1, 1, 16, ramp[4]); q.vl(1, 1, 16, ramp[4])
    for x, y in ((0, 0), (17, 0), (0, 17), (17, 17)): q.cut(x, y)
    S[f'card{i}'] = q
q = Px(9, 9)
for y, rw in enumerate(('....a....', '...aba...', 'aaaabaaaa', '.abbbbba.', '..abbba..', '..abbba..', '.abbabba.', '.aba.aba.', 'aa.....aa')):
    for x, ch in enumerate(rw):
        if ch == 'a': q.p(x, y, 'y2')
        if ch == 'b': q.p(x, y, 'y4')
S['star'] = q
def miniship(on):
    q = Px(9, 14)
    for i, w in enumerate((1, 3, 3, 5, 5, 7)): q.rect(4 - w // 2, i + 1, w, 1, ('r4' if i % 2 else 'n4') if on else 's0')
    q.rect(1, 7, 7, 5, 'y3' if on else 's0'); q.rect(3, 8, 3, 3, 'b3' if on else 'k2'); q.rect(2, 12, 2, 1, 's2' if on else 's0'); q.rect(5, 12, 2, 1, 's2' if on else 's0')
    return q.outline('k' if on else 's1')


S['o2'] = miniship(True)
S['o2e'] = miniship(False)


def icon(rows, m, name):
    q = Px(len(rows[0]), len(rows))
    for y, rw in enumerate(rows):
        for x, ch in enumerate(rw):
            if ch in m: q.p(x, y, m[ch])
    S[name] = q


icon(['....a....', '...aa..a.', '..aab.aa.', '.aabbaaa.', '.abbbbba.', 'aabbcbbaa', 'aabccbbaa', '.abcccba.', '..aaaaa..'], dict(a='d2', b='d3', c='y3'), 'fF')
icon(['....aab..', '...aab...', '..aab....', '.aabbbbb.', '...aabb..', '...abb...', '..abb....', '..ab.....', '.a.......'], dict(a='b2', b='b4'), 'fE')
icon(['...aaa...', '.a.aba.a.', '..abbba..', 'aabb.bbaa', 'abb...bba', 'aabb.bbaa', '..abbba..', '.a.aba.a.', '...aaa...'], dict(a='s2', b='s4'), 'fG')
icon(['..aaaaa..', '.abbbbba.', 'abbbbbbba', 'abkkbkkba', 'abkkbkkba', 'abbbkbbba', '.abbbbba.', '.akbkbka.', '..aaaaa..'], dict(a='v2', b='v4', k='k'), 'fC')
icon(['..aaaaa..', '.abbbbba.', 'abbcccbba', 'abbcbbbba', 'abbcccbba', 'abbbbcbba', 'abbcccbba', '.abbbbba.', '..aaaaa..'], dict(a='y1', b='y3', c='y0'), 'fM')
icon(['..a..', '.aba.', 'abbba', '.aba.', '..a..'], dict(a='y2', b='y4'), 'dot')


icon(['..aaaaa..', '.abbbbba.', 'abbcccbba', 'abca.acba', 'abc...cba', 'abca.acba', 'abbcccbba', '.abbbbba.', '..aaaaa..'], dict(a='n0', b='n3', c='n1'), 'fN')
def relic(fn, name): q = Px(22, 22); fn(q); S['rl_' + name] = q


def _bench(q): q.panel(2, 5, 18, 14, RUST, 3); q.rect(2, 11, 18, 1, 'k'); q.rect(9, 7, 4, 2, 'k'); q.rect(9, 14, 4, 2, 'k')
def _regular(q): q.disc(11, 11, 9.4, 'k'); q.disc(11, 11, 8.4, 'n3'); q.ring(11, 11, 7.4, 'd2', 1.4); [q.p(x, y, 'd2') for x, y in ((8, 11), (9, 12), (10, 13), (11, 12), (12, 11), (13, 10), (14, 9))]; [q.p(x, y + 1, 'd2') for x, y in ((8, 11), (9, 12), (10, 13), (11, 12), (12, 11), (13, 10), (14, 9))]
def _twin(q): q.panel(2, 2, 13, 13, BLUE, 2); q.panel(7, 7, 13, 13, BLUE, 3); q.line(10, 14, 16, 14, 'b4'); q.line(13, 10, 13, 17, 'b4')
def _lamp(q): q.panel(6, 7, 10, 12, BRASS, 2); q.rect(8, 9, 6, 7, 'y4'); q.rect(8, 9, 2, 7, 's5'); q.rect(7, 4, 8, 3, 'k'); q.hl(8, 5, 6, 'y3'); q.ring(11, 4, 3.4, 's3', 1)
def _fuse(q): q.tubeh(2, 9, 13, 8, RED); q.line(15, 12, 18, 7, 'n2'); q.line(18, 7, 17, 3, 'n2'); q.disc(17, 3, 2, 'y3'); q.p(17, 2, 'y4'); q.p(16, 2, 'y4')
def _hull(q): q.panel(3, 2, 16, 15, STEEL, 4); [q.hl(4 + i, 16 + i, 14 - 2 * i, 's3') for i in range(5)]; q.vl(11, 4, 13, 's1'); q.outline()
def _bridge(q): q.panel(2, 2, 18, 18, STEEL, 2); [q.lamp(6 + i * 5, 6, r_, 1) for i, r_ in enumerate((RED, GREEN, BLUE))]; [q.rect(5 + i * 5, 11, 2, 6, 'k') for i in range(3)]; [q.rect(5 + i * 5, 11 + (i % 2) * 3, 2, 3, 'y3') for i in range(3)]
def _bank(q): q.panel(3, 2, 16, 18, RED, 2); q.rect(6, 5, 10, 4, 'n4'); q.hl(7, 6, 8, 'n1'); q.vl(5, 3, 16, 'd4'); q.rect(6, 12, 10, 1, 'y3'); q.rect(6, 15, 10, 1, 'y3')
def _seal(q): q.disc(11, 12, 8, 'k'); q.disc(11, 12, 7, 'd2'); q.disc(10, 11, 4.6, 'd3'); q.rect(9, 9, 4, 6, 'd1'); q.p(8, 8, 'd4'); q.p(7, 9, 'd4')
def _start(q): q.tubeh(1, 7, 14, 10, STEEL); q.rect(15, 9, 5, 6, 'k'); q.rect(15, 10, 4, 4, 's2'); q.rect(4, 4, 7, 3, 'k'); q.rect(5, 5, 5, 2, 'y3'); q.hl(3, 12, 10, 'd2')
def _mixed(q): q.panel(2, 8, 18, 12, RUST, 2); [q.blit(S['f' + c], x, y) for c, x, y in (('F', 1, 1), ('E', 7, 0), ('M', 12, 2))]; q.panel(2, 11, 18, 9, RUST, 3)
def _scrap(q): q.rect(3, 12, 16, 7, 's1'); [q.panel(x, y, w, h, STEEL, 3) for x, y, w, h in ((2, 11, 9, 8), (10, 13, 10, 7), (6, 5, 9, 8))]; q.disc(15, 10, 2.4, 'y3')
def _cells(q): [q.panel(2 + i * 6, 2 + j * 6, 7, 7, STEEL, 3) for i in range(3) for j in range(3) if (i, j) != (2, 0)]; q.rect(16, 3, 2, 6, 'y3'); q.rect(14, 5, 6, 2, 'y3')


for n in ('bench', 'regular', 'twin', 'lamp', 'fuse', 'hull', 'bridge', 'bank', 'seal', 'start', 'mixed', 'scrap', 'cells'): relic(globals()['_' + n], n)

if __name__ == '__main__':
    im = Image.new('RGBA', (900, 640), rgb('k2') + (255,)); x = y = 4; rh = 0
    for n, q in S.items():
        if x + q.w > 896: x = 4; y += rh + 4; rh = 0
        im.alpha_composite(q.img(), (x, y)); x += q.w + 4; rh = max(rh, q.h)
    im.crop((0, 0, 900, min(640, y + rh + 4))).resize((1800, 2 * min(640, y + rh + 4)), 0).save('preview/world.png'); print(len(S), y + rh)
