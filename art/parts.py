"""The 25 ship parts, 20 px per grid cell."""
from px import *
import math

C = 20
SHAPE = {}      # id -> (w, h) in cells
ART = {}


def part(w, h):
    def deco(f):
        SHAPE[f.__name__] = (w, h); q = Px(w * C, h * C); f(q); ART[f.__name__] = q; return f
    return deco


def base(q, ramp=STEEL, b=2):
    """Common mounting frame so that every part reads as one machine."""
    q.panel(1, 1, q.w - 2, q.h - 2, ramp, b)
    for x in (3, q.w - 5):
        for y in (3, q.h - 5): q.rivet(x, y)


# ---------------------------------------------------------------- fire
@part(2, 2)
def boiler(q):
    q.tubev(4, 4, 32, 33, RUST, hi=.30)
    q.tubev(3, 9, 34, 4, STEEL); q.tubev(3, 28, 34, 4, STEEL)
    q.rect(11, 2, 6, 3, 'k'); q.rect(12, 1, 4, 3, 's3'); q.rect(24, 1, 5, 4, 'k'); q.rect(25, 2, 3, 3, 's2')
    q.disc(20, 21, 7, 'k'); q.disc(20, 21, 6, 'd1'); q.disc(20, 21.6, 4.6, 'd3'); q.disc(20, 22.4, 3.2, 'y3'); q.disc(20, 23.2, 1.6, 'y4')
    for x in (16, 20, 23): q.vl(x, 15, 13, 'k')
    q.gauge(31, 16, 3, 2.2)
    for x in (6, 13, 20, 27, 33): q.p(x, 10, 's5'); q.p(x, 29, 's5')


@part(1, 2)
def tank(q):
    q.tubev(3, 6, 14, 30, RED, hi=.30)
    for i, (y, w) in enumerate(((5, 12), (4, 10), (3, 6))): q.hl(10 - w // 2, y, w, 'k' if i == 2 else 'd3'); q.p(10 - w // 2, y, 'k'); q.p(10 + w // 2 - 1, y, 'k')
    q.rect(8, 0, 4, 4, 'k'); q.rect(9, 1, 2, 2, 's4')
    q.rect(3, 14, 14, 9, 'n4'); q.hl(3, 13, 14, 'k'); q.hl(3, 23, 14, 'k'); q.vl(16, 14, 9, 'n2'); q.vl(3, 14, 9, 'k'); q.vl(16, 14, 9, 'k')
    # flame mark
    for x, y, h in ((7, 18, 3), (8, 16, 5), (9, 15, 7), (10, 17, 5), (11, 16, 6), (12, 18, 3)): q.vl(x, y, h, 'd2')
    q.vl(9, 19, 3, 'y3'); q.vl(10, 19, 3, 'y3')
    q.rect(4, 36, 12, 3, 'k'); q.hl(5, 37, 10, 's2')


@part(1, 1)
def flame(q):
    base(q, STEEL, 2)
    for i in range(3):
        x = 5 + i * 4
        q.rect(x - 1, 9, 4, 8, 'k'); q.rect(x, 10, 2, 6, 's3'); q.vl(x, 10, 6, 's5')
        q.vl(x, 5, 4, 'd3'); q.vl(x + 1, 3 + (i % 2), 6, 'y3'); q.p(x, 4, 'd2'); q.p(x + 1, 8, 'y4')


@part(2, 1)
def powder(q):
    q.panel(1, 3, 38, 15, RUST, 3)
    q.rect(1, 8, 38, 1, 'r1'); q.rect(1, 13, 38, 1, 'r1')
    for x in (5, 33): q.panel(x - 2, 2, 6, 17, STEEL, 2); q.rivet(x, 4); q.rivet(x, 15)
    q.disc(20, 10.5, 6.5, 'k'); q.disc(20, 10.5, 5.5, 'n4')
    q.disc(20, 10, 3, 'k'); q.rect(18, 13, 1, 2, 'k'); q.rect(20, 13, 1, 2, 'k'); q.p(18, 9, 'n4'); q.p(21, 9, 'n4')
    q.line(36, 3, 38, 0, 'n2'); q.p(38, 0, 'y4')


@part(2, 2)
def furnace(q):
    q.panel(1, 1, 38, 38, STEEL, 2)
    q.panel(4, 4, 32, 24, RUST, 2, 0)
    for y in range(6, 27):
        for x in range(6, 34):
            t = (y - 6) / 21 + .13 * math.sin(x * .8) + .08 * math.sin(x * 2.1 + 1)
            q.p(x, y, 'd0' if t < .22 else 'd1' if t < .40 else 'd2' if t < .56 else 'd3' if t < .72 else 'y3' if t < .92 else 'y4')
    for x in range(6, 34, 5): q.vl(x, 5, 23, 'k'); q.vl(x + 1, 6, 21, 's1')
    q.hl(6, 5, 28, 'k'); q.hl(6, 27, 28, 'k')
    q.stripes(4, 31, 32, 5, 'y3', 'k', 3); q.hl(4, 30, 32, 'k'); q.hl(4, 36, 32, 'k')


# ---------------------------------------------------------------- electric
@part(1, 1)
def cell(q):
    q.tubev(4, 4, 12, 15, BLUE, hi=.3); q.rect(6, 1, 3, 4, 'k'); q.rect(7, 2, 1, 2, 'y3'); q.rect(11, 1, 3, 4, 'k'); q.rect(12, 2, 1, 2, 'y3')
    q.hl(4, 7, 12, 'k'); q.hl(5, 8, 10, 's4')
    for x, y in ((11, 9), (10, 10), (9, 11), (8, 12), (9, 12), (10, 12), (11, 12), (10, 13), (9, 14), (8, 15), (8, 16)): q.p(x, y, 'y4')


@part(1, 2)
def coil(q):
    q.panel(2, 1, 16, 6, STEEL, 3); q.panel(2, 33, 16, 6, STEEL, 3)
    q.rect(8, 6, 4, 28, 's1')
    for y in range(8, 32, 3):
        q.rect(4, y, 12, 3, 'k'); q.hl(5, y, 10, 'r5'); q.hl(4, y + 1, 12, 'r3'); q.p(5, y, 'y4'); q.p(14, y + 1, 'r1')
    q.lamp(10, 4, BLUE, 1); q.lamp(10, 36, BLUE, 1)


@part(1, 3)
def rod(q):
    q.panel(4, 48, 12, 11, STEEL, 3); q.rivet(6, 50); q.rivet(12, 55)
    q.tubev(8, 14, 5, 36, STEEL, hi=.3)
    for y, w in ((20, 13), (28, 15), (36, 17)): q.tubeh(10 - w // 2, y, w, 5, BONE, hi=.25)
    q.ball(10.5, 9, 7, BLUE); q.vl(10, 0, 4, 's4'); q.p(8, 6, 'b4'); q.p(9, 5, 'b4')


@part(2, 1)
def magnet(q):
    for x in range(40):
        for y in range(20):
            dx, dy = x + .5 - 13, y + .5 - 10; d = (dx * dx + dy * dy) ** .5
            on = (dx < 0 and 4 < d <= 10) or (dx >= 0 and x < 37 and 4 < abs(dy) <= 10)
            if not on: continue
            tip = x >= 28; r = STEEL if tip else RED
            l = (4 if dy < -7 else 3 if dy < -4.5 else 2 if dy > 7 else 3)
            q.p(x, y, r[l + (1 if tip else 0)])
    q.outline(); q.hl(8, 2, 18, 'd4'); q.vl(28, 1, 5, 'k'); q.vl(28, 14, 5, 'k')
    for x, y in ((33, 9), (35, 11), (32, 11), (37, 9)): q.p(x, y, 'b3')


@part(1, 1)
def amp(q):
    base(q, BLUE, 2)
    q.disc(10, 10, 6, 'k'); q.disc(10, 10, 5, 'b1'); q.disc(10, 10, 3.2, 'b2'); q.disc(10, 10, 1.6, 'b4')
    for a in range(0, 360, 60): q.p(10 + math.cos(math.radians(a)) * 5 - .5, 10 + math.sin(math.radians(a)) * 5 - .5, 'y3')


# ---------------------------------------------------------------- gears
def cog(q, cx, cy, r, teeth, ramp=STEEL, hub='y3', ph=0.0):
    for y in range(int(cy - r - 3), int(cy + r + 4)):
        for x in range(int(cx - r - 3), int(cx + r + 4)):
            dx, dy = x + .5 - cx, y + .5 - cy; d = (dx * dx + dy * dy) ** .5; a = math.atan2(dy, dx) + ph
            rr = r + (1.6 if math.cos(a * teeth) > 0 else -.9) * min(1, r / 6)
            if d <= rr:
                l = 3 + (1 if (-dx - dy) / (d + .1) > .6 else 0) - (1 if (-dx - dy) / (d + .1) < -.7 else 0)
                if d > rr - 1.6: l += 1 if dy < 0 else -1
                q.p(x, y, ramp[int(np.clip(l, 1, 6))])
    if r > 5: q.ring(cx, cy, r * .66, ramp[1], 1.1)
    q.disc(cx, cy, max(1.6, r * .28) + 1, 'k'); q.disc(cx, cy, max(1.6, r * .28), hub)



@part(2, 2)
def storm(q):
    q.panel(1, 20, 38, 19, STEEL, 2); q.hl(3, 26, 34, 's0')
    for x in (4, 34): q.rivet(x, 22); q.rivet(x, 35)
    for cx, cy, r in ((11, 14, 8), (29, 14, 8), (20, 10, 9)): q.disc(cx, cy, r + 1, 'k')
    for cx, cy, r in ((11, 14, 8), (29, 14, 8), (20, 10, 9)): q.disc(cx, cy, r, 's2'); q.disc(cx - 1, cy - 2, r - 3, 's3')
    q.disc(18, 6, 3, 's4'); q.rect(6, 17, 28, 5, 's1'); q.hl(6, 22, 28, 'k')
    for pts in (((14, 20), (10, 27), (15, 27), (11, 35)), ((28, 20), (24, 27), (29, 27), (25, 35))):
        for a, b in zip(pts, pts[1:]): q.line(a[0], a[1], b[0], b[1], 'b3', 3)
        for a, b in zip(pts, pts[1:]): q.line(a[0], a[1], b[0], b[1], 'b4', 1)


@part(1, 1)
def gear(q): cog(q, 10, 10, 7.6, 8); q.outline()


@part(1, 2)
def chain(q):
    for i, y in enumerate(range(0, 40, 9)):
        if i % 2 == 0:
            q.rect(5, y, 10, 12, 'k'); q.rect(6, y + 1, 8, 10, 's3'); q.vl(6, y + 1, 10, 's5'); q.vl(13, y + 1, 10, 's1'); q.rect(8, y + 3, 4, 6, 'k')
        else:
            q.rect(8, y, 4, 12, 'k'); q.vl(9, y + 1, 10, 's4'); q.vl(10, y + 1, 10, 's2')


@part(3, 1)
def shaft(q):
    q.tubeh(6, 6, 48, 8, STEEL, hi=.3)
    for x in (16, 28, 40): q.rect(x, 5, 4, 10, 'k'); q.rect(x + 1, 6, 2, 8, 'y2'); q.vl(x + 1, 6, 4, 'y4')
    a = Px(20, 20); cog(a, 10, 10, 6.6, 7); a.outline(); q.blit(a, -1, 0); q.blit(a, 41, 0)


@part(1, 2)
def saw(q):
    q.panel(9, 2, 10, 36, STEEL, 2); q.rivet(14, 5); q.rivet(14, 33)
    a = Px(26, 26); cog(a, 13, 13, 9.4, 14, ['k', 's1', 's2', 's3', 's4', 's5', 's5'], 'd2'); a.outline(); q.blit(a, -4, 7)
    q.lamp(14, 35, RED, 1)


@part(2, 2)
def spring(q):
    q.panel(1, 1, 38, 38, BRASS, 2)
    q.disc(20, 20, 15.5, 'k'); q.disc(20, 20, 14.5, 'y0')
    for t in range(0, 1240, 3):
        a = math.radians(t); r = 2.5 + t / 1240 * 11
        q.p(20 + math.cos(a) * r, 20 + math.sin(a) * r, 'y4' if math.sin(a - .8) < -.2 else 'y3' if math.sin(a - .8) < .5 else 'y2')
    a = Px(14, 14); cog(a, 7, 7, 4, 6); a.outline(); q.blit(a, 1, 1); q.blit(a, 25, 25)
    q.disc(20, 20, 2.6, 'k'); q.disc(20, 20, 1.6, 's4')


# ---------------------------------------------------------------- curse
@part(1, 1)
def heart(q):
    for y in range(20):
        for x in range(20):
            u, v = (x + .5 - 10) / 8.4, (10.8 - y - .5) / 8.2
            f = (u * u + v * v - .62) ** 3 - u * u * v ** 3 * .95
            if f <= 0: q.p(x, y, VIO[4 if u + -v < -.75 else 3 if u - v < .35 else 2])
    q.outline()
    for x, y in ((10, 3), (10, 4), (9, 5), (9, 6), (10, 7), (11, 8), (11, 9), (10, 10), (9, 11), (9, 12), (10, 13), (10, 14)): q.p(x, y, 'k')
    for x, y in ((8, 6), (12, 8), (13, 8), (7, 11), (8, 12)): q.p(x, y, 'k')
    q.p(6, 6, 'v4'); q.p(5, 7, 'v4'); q.p(6, 5, 'v4')


@part(1, 1)
def shell(q):
    for x, y, w, h in ((2, 2, 16, 3), (2, 15, 16, 3), (2, 2, 3, 16), (15, 2, 3, 16)): q.rect(x, y, w, h, 'v1')
    q.hl(2, 2, 16, 'v3'); q.vl(2, 2, 16, 'v3'); q.hl(4, 15, 12, 'v2'); q.vl(15, 4, 11, 'v2'); q.outline()
    for x, y in ((6, 6), (13, 6), (6, 13), (13, 13)): q.p(x, y, 'v2')
    q.p(9, 9, 'v3'); q.p(10, 10, 'v3'); q.p(10, 9, 'v1'); q.p(9, 10, 'v1')


@part(1, 2)
def leech(q):
    pts = [(10 + 4.2 * math.sin(t * .62), 4 + t * 2.3) for t in range(15)]
    for i, (x, y) in enumerate(pts): q.ball(x, y, 5.4 - abs(i - 6) * .24, VIO, line=False)
    q.outline()
    for i, (x, y) in enumerate(pts):
        if i % 2: q.hl(x - 3, y, 6, 'v1')
    q.disc(10, 4.4, 3.4, 'k'); q.disc(10, 4.4, 2.2, 'd1')
    for x, y in ((8, 2), (11, 2), (7, 5), (12, 5), (9, 7), (11, 7)): q.p(x, y, 'n4')


@part(2, 2)
def rage(q):
    q.panel(1, 1, 38, 38, VIO, 1)
    for x in (3, 29):
        q.tubev(x, 3, 8, 34, STEEL, hi=.3); q.rect(x + 1, 7, 6, 2, 'k'); q.rect(x + 1, 31, 6, 2, 'k'); q.hl(x + 1, 19, 6, 'y3'); q.hl(x + 1, 20, 6, 'y1')
    q.disc(20, 20, 10, 'k'); q.disc(20, 20, 9, 's2'); q.ring(20, 20, 9, 's4', 1.2); q.disc(20, 20, 6.8, 'k'); q.disc(20, 20, 6, 'd1'); q.disc(20, 20, 4.4, 'd2'); q.disc(19.4, 19.4, 2.6, 'd3')
    q.rect(19, 15, 2, 10, 'k'); q.p(17, 17, 'd4'); q.p(16, 18, 'd4')
    for a in range(0, 360, 45): q.p(20 + math.cos(math.radians(a + 22)) * 8 - .5, 20 + math.sin(math.radians(a + 22)) * 8 - .5, 'k')
    q.stripes(12, 34, 16, 3, 'y3', 'k', 2); q.stripes(12, 3, 16, 3, 'y3', 'k', 2)


@part(1, 1)
def wisp(q):
    rows = ['....a.....', '...aa.....', '...ab..a..', '..abb.aa..', '..abbbab..', '.abbcbbba.', '.abccccba.', 'abbcddcbba', 'abcddddcba', 'abcdkdkcba', 'abcddddcba', '.abcddcba.', '.aabccbaa.', '..aabbaa..']
    m = dict(a='b2', b='b3', c='g4', d='n4', k='k')
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in m: q.p(5 + x, 3 + y, m[ch])
    q.outline('b0')


# ---------------------------------------------------------------- money
@part(1, 1)
def piggy(q):
    rows = ['.......kkkk.....', '.......kyyk.....', '....kkkkYykkk...', '..kk44kkkk33kk..', '.k4455444333k3k.', '.k454444433333kk', 'k445444k43333322', 'k4444444k33334k4', 'k44444444333344k', 'k33444444333334k', '.k3333333333322k', '.k222333333222k.', '..k2222222222k..', '..k22kkkkk22kk..', '..k22k...k22k...', '..kkkk...kkkk...']
    m = {'k': 'k', 'y': 'y3', 'Y': 'y4', '5': 'n4', '4': 'r5', '3': 'r4', '2': 'r3'}
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in m: q.p(2 + x, 2 + y, m[ch])


@part(1, 2)
def finder(q):
    q.panel(2, 20, 16, 19, BRASS, 2); q.gauge(10, 28, 5, 1.1); q.rect(5, 35, 10, 2, 'k'); q.hl(6, 35, 4, 'g3')
    q.tubev(8, 10, 4, 11, STEEL, hi=.3)
    for y in range(12):
        w = int(8 - (y / 11) ** 2 * 5.5)
        q.hl(10 - w, y, w * 2, 's3' if y > 1 else 's5'); q.p(10 - w, y, 'k'); q.p(9 + w, y, 'k')
    q.hl(3, 0, 14, 'k'); q.disc(10, 4, 2.2, 'g3'); q.p(9, 3, 'g4')


@part(2, 1)
def plate(q):
    q.panel(1, 2, 38, 16, BRASS, 3)
    q.hl(3, 4, 30, 'y4'); q.line(9, 15, 17, 4, 'y4', 2); q.line(20, 15, 28, 4, 'y4')
    for x in (4, 34):
        for y in (5, 14): q.p(x, y, 'k'); q.p(x - 1, y - 1, 'y4')


@part(2, 2)
def safe(q):
    q.panel(1, 1, 38, 38, STEEL, 2); q.panel(4, 4, 32, 32, STEEL, 3)
    q.disc(20, 20, 10.5, 'k'); q.disc(20, 20, 9.5, 's2'); q.ring(20, 20, 9.5, 's4', 1.4)
    for a in range(0, 360, 60): x, y = 20 + math.cos(math.radians(a + 30)) * 9, 20 + math.sin(math.radians(a + 30)) * 9; q.line(20, 20, x, y, 'k', 3)
    for a in range(0, 360, 60): x, y = 20 + math.cos(math.radians(a + 30)) * 8, 20 + math.sin(math.radians(a + 30)) * 8; q.line(20, 20, x, y, 'y3', 1); q.disc(x, y, 1.6, 'y4')
    q.disc(20, 20, 3.6, 'k'); q.disc(20, 20, 2.6, 'y3'); q.p(19, 19, 'y4')
    q.rect(5, 11, 2, 6, 'k'); q.rect(5, 24, 2, 6, 'k')


@part(3, 1)
def engine(q):
    q.tubeh(8, 2, 40, 16, BRASS, hi=.28)
    for x in range(12, 46, 6): q.vl(x, 2, 16, 'k'); q.vl(x + 1, 3, 14, 'y4')
    q.panel(1, 4, 9, 13, STEEL, 3); q.tubeh(47, 5, 12, 10, STEEL, hi=.3); q.rect(55, 6, 4, 8, 'k'); q.rect(56, 7, 3, 6, 'd3'); q.rect(57, 8, 2, 4, 'y4')
    q.lamp(5, 10, GREEN, 1)



# ---------------------------------------------------------------- 시험판 2: 공용 부품과 새 계열 부품
def cog(q, cx, cy, r, ramp, n=8, hole=2):
    for i in range(n):
        a = i / n * 2 * math.pi; x, y = cx + math.cos(a) * r, cy + math.sin(a) * r; q.disc(x, y, 2.6, 'k')
    for i in range(n):
        a = i / n * 2 * math.pi; x, y = cx + math.cos(a) * r, cy + math.sin(a) * r; q.disc(x, y, 1.7, ramp[4])
    q.disc(cx, cy, r + .5, 'k'); q.disc(cx, cy, r - .5, ramp[3]); q.ring(cx, cy, r - 1, ramp[5], 1); q.disc(cx, cy, hole + 1, 'k'); q.disc(cx, cy, hole, ramp[1])


@part(1, 1)
def plug(q):
    q.tubev(7, 1, 6, 6, STEEL, hi=.3); q.tubev(5, 6, 10, 5, BONE, hi=.3); q.tubev(6, 11, 8, 4, BRASS, hi=.3); q.rect(9, 15, 2, 3, 'k'); q.p(9, 15, 's4')
    for x, y in ((6, 17), (13, 17), (8, 18), (12, 19), (10, 18)): q.p(x, y, 'b4')
    q.hl(7, 16, 2, 'b3'); q.hl(11, 16, 2, 'b3')


@part(1, 1)
def drum(q):
    q.tubev(3, 2, 14, 16, GREEN, hi=.3); q.hl(3, 6, 14, 'k'); q.hl(4, 7, 12, 'g4'); q.hl(3, 13, 14, 'k'); q.hl(4, 14, 12, 'g1'); q.disc(10, 10, 2.4, 'k'); q.disc(10, 10.5, 1.6, 'y3'); q.p(9, 8, 'y3')


@part(1, 2)
def belt(q):
    q.panel(2, 2, 16, 36, STEEL, 1)
    for y in (9, 30): cog(q, 10, y, 5, BRASS, 8, 1.5)
    for x in (4, 15): q.vl(x, 9, 22, 'k'); q.vl(x - 1 if x == 4 else x + 1, 9, 22, 'k')
    for y in range(9, 31, 3): q.p(4, y, 'r4'); q.p(15, y + 1, 'r4')


@part(1, 1)
def bit(q):
    for i, (y, w) in enumerate(((2, 2), (4, 4), (6, 6), (8, 8), (10, 10), (12, 12), (14, 12))):
        q.rect(10 - w // 2 - 1, y, w + 2, 2, 'k'); q.rect(10 - w // 2, y, w, 2, 's3' if i % 2 else 's4'); q.p(10 - w // 2, y, 's5'); q.p(10 + w // 2 - 1, y + 1, 's2')
    q.panel(4, 15, 12, 4, BRASS, 3)


@part(1, 2)
def rocket(q):
    q.tubev(5, 8, 10, 22, BONE, hi=.3); q.rect(5, 17, 10, 4, 'd2'); q.hl(5, 17, 10, 'k'); q.hl(5, 21, 10, 'k')
    for i, w in enumerate((2, 4, 6, 8)): q.rect(10 - w // 2 - 1, 1 + i * 2, w + 2, 2, 'k'); q.rect(10 - w // 2, 1 + i * 2, w, 2, 'd3' if i % 2 else 'd2'); q.p(10 - w // 2, 1 + i * 2, 'd4')
    for x in (2, 15): q.rect(x, 24, 3, 7, 'k'); q.rect(x + (0 if x > 9 else 1), 25, 2, 5, 'd2')
    q.rect(7, 30, 6, 2, 'k'); q.rect(7, 32, 6, 4, 'b3'); q.rect(8, 32, 4, 6, 'b4'); q.rect(9, 36, 2, 3, 'b3')


@part(2, 1)
def twin(q):
    q.panel(2, 2, 36, 7, STEEL, 2)
    for x in (4, 24): q.tubev(x, 7, 12, 7, BRASS, hi=.3); q.rect(x + 1, 13, 10, 2, 'k'); q.rect(x + 2, 15, 8, 2, 'b3'); q.rect(x + 3, 15, 6, 4, 'b4'); q.rect(x + 5, 18, 2, 2, 'b3')
    q.lamp(20, 5, BLUE, 2)


@part(1, 2)
def backfire(q):
    q.tubev(4, 14, 12, 24, RUST, hi=.3); q.rect(6, 6, 8, 9, 'k'); q.rect(7, 7, 6, 8, 'r2')
    for y in (19, 25, 31): q.rect(4, y, 12, 2, 'k'); q.hl(5, y, 10, 'r5')
    for x, y, h, c in ((6, 3, 5, 'd2'), (8, 1, 7, 'd3'), (10, 0, 8, 'y3'), (12, 2, 6, 'd3'), (13, 4, 4, 'd2')): q.vl(x, y, h, c)
    q.vl(10, 3, 5, 'y4'); q.stripes(5, 34, 10, 3, 'y3', 'k', 3)


@part(1, 1)
def gyro(q):
    q.disc(10, 10, 9, 'k'); q.disc(10, 10, 8, 'b1'); q.ring(10, 10, 8, 's4', 1.2); q.ring(10, 10, 5, 'y3', 1.2); q.line(2, 10, 17, 10, 's3'); q.disc(10, 10, 2.4, 'k'); q.disc(10, 10, 1.6, 'd3'); q.p(3, 9, 'b4'); q.p(16, 9, 'b4')


@part(2, 1)
def plow(q):
    for i in range(12): q.rect(2 + i, 3 + i // 2, 36 - i * 2, 1, 'k')
    for i in range(6): q.rect(3 + i * 2, 3 + i, 34 - i * 4, 1, 's5' if i < 1 else 's4' if i < 3 else 's3')
    q.panel(6, 9, 28, 9, BRASS, 3); q.stripes(8, 12, 24, 3, 'k', 'y3', 3); q.rivet(8, 10); q.rivet(30, 10)


@part(1, 1)
def damper(q):
    q.panel(3, 1, 14, 4, STEEL, 3); q.panel(3, 15, 14, 4, STEEL, 3)
    for i, y in enumerate(range(5, 15, 2)): q.line(5, y, 14, y + 1, 'k', 2); q.line(5, y, 14, y + 1, 'd3' if i % 2 else 'd2')
    q.vl(10, 5, 10, 's5')


@part(1, 1)
def warmer(q):
    q.disc(10, 11, 8, 'k'); q.disc(10, 11, 7, 'n4'); q.ring(10, 11, 7, 'd2', 1.4); q.line(10, 11, 10, 6, 'k'); q.line(10, 11, 14, 13, 'd2'); q.rect(8, 0, 4, 3, 'k'); q.hl(9, 1, 2, 'y3')
    for a in range(0, 360, 90): q.p(10 + math.cos(math.radians(a)) * 5.4, 11 + math.sin(math.radians(a)) * 5.4, 'k')


@part(1, 2)
def recycle(q):
    q.panel(2, 8, 16, 30, GREEN, 2); q.panel(1, 4, 18, 6, GREEN, 3); q.rect(7, 1, 6, 3, 'k'); q.hl(8, 2, 4, 'g4')
    for a in (0, 1, 2):
        t = a * 2.094 - 1.57; x, y = 10 + math.cos(t) * 5, 23 + math.sin(t) * 5; x2, y2 = 10 + math.cos(t + 1.5) * 5, 23 + math.sin(t + 1.5) * 5; q.line(x, y, x2, y2, 'g4', 2); q.disc(x2, y2, 1.6, 'n4')
    for x in (5, 10, 15): q.vl(x - 1, 32, 4, 'g1')


@part(1, 1)
def link(q):
    q.disc(10, 10, 9, 'k')
    for i, c in enumerate(('d3', 'b3', 's4', 'v3', 'y3')):
        for k in range(16): a = (i + k / 16) / 5 * 2 * math.pi - 1.57; [q.p(10 + math.cos(a) * r, 10 + math.sin(a) * r, c) for r in (5, 5.7, 6.4, 7.1, 7.8)]
    q.disc(10, 10, 4, 'k'); q.disc(10, 10, 3, 'n4'); q.p(9, 8, '#ffffff')


@part(1, 1)
def ember(q):
    q.ball(10, 13, 6.5, RUST); q.rect(5, 6, 10, 3, 'k'); q.rect(6, 7, 8, 1, 'r4')
    for x, y, h, c in ((7, 3, 4, 'd2'), (9, 0, 7, 'd3'), (10, 1, 6, 'y3'), (12, 3, 4, 'd3')): q.vl(x, y, h, c)
    q.p(8, 13, 'y3'); q.p(11, 15, 'd3'); q.p(12, 12, 'y3')


@part(1, 2)
def lava(q):
    q.tubev(3, 6, 14, 32, STEEL, hi=.3); q.rect(5, 10, 10, 24, 'k')
    for y in range(11, 33):
        for x in range(6, 14): t = math.sin(x * .9 + y * .5) + math.sin(y * .35 - x * .4); q.p(x, y, 'y3' if t > 1 else 'd3' if t > 0 else 'd2' if t > -.9 else 'd1')
    q.rect(7, 2, 6, 5, 'k'); q.rect(8, 3, 4, 3, 's3'); q.vl(6, 11, 21, 'd4')


@part(1, 1)
def fusebox(q):
    q.panel(2, 2, 16, 16, BLUE, 2); q.rect(5, 5, 10, 10, 'k'); q.rect(6, 6, 8, 8, 'b0')
    for a, b in (((11, 5), (8, 10)), ((8, 10), (12, 10)), ((12, 10), (9, 15))): q.line(a[0], a[1], b[0], b[1], 'y3', 2)
    for x, y in ((3, 3), (15, 3), (3, 15), (15, 15)): q.rivet(x, y)


@part(2, 1)
def dynamo(q):
    q.tubeh(6, 3, 26, 14, BLUE, hi=.3)
    for x in range(10, 30, 4): q.vl(x, 4, 12, 'b1'); q.vl(x + 1, 4, 12, 'r4')
    q.disc(7, 10, 5.5, 'k'); q.disc(7, 10, 4.5, 's3'); q.disc(7, 10, 1.6, 'k'); q.rect(32, 8, 6, 4, 'k'); q.rect(32, 9, 5, 2, 's4')


@part(2, 1)
def press(q):
    q.panel(1, 2, 8, 16, STEEL, 3); q.panel(31, 2, 8, 16, STEEL, 3); q.rect(9, 8, 6, 4, 'k'); q.rect(9, 9, 6, 2, 's4'); q.rect(25, 8, 6, 4, 'k'); q.rect(25, 9, 6, 2, 's4')
    q.ball(20, 10, 5, RUST); q.line(18, 7, 21, 12, 'k'); q.stripes(2, 14, 6, 3, 'y3', 'k', 3); q.stripes(32, 14, 6, 3, 'y3', 'k', 3)


@part(1, 1)
def whirl(q):
    for i in range(3):
        for k in range(22): a = i * 2.094 + k * .11; r = 1.5 + k * .34; q.disc(10 + math.cos(a) * r, 10 + math.sin(a) * r, 1.9, 'k')
    for i in range(3):
        for k in range(22): a = i * 2.094 + k * .11; r = 1.5 + k * .34; q.disc(10 + math.cos(a) * r, 10 + math.sin(a) * r, 1.1, 's5' if k > 12 else 's3')
    q.disc(10, 10, 2.5, 'k'); q.disc(10, 10, 1.5, 'd3')


@part(1, 1)
def pact(q):
    q.panel(3, 1, 14, 18, BONE, 4); q.rect(3, 1, 14, 3, 'n2'); q.hl(3, 1, 14, 'k')
    for y, w in ((6, 9), (8, 7), (10, 9)): q.hl(6, y, w, 'n1')
    q.disc(12, 14, 3, 'k'); q.disc(12, 14, 2.2, 'd2'); q.p(11, 13, 'd4'); q.vl(8, 14, 4, 'd2')


@part(1, 2)
def lantern(q):
    q.ring(10, 5, 4, 'k', 3); q.ring(10, 5, 3.4, 's3', 1.4); q.panel(4, 9, 12, 4, VIO, 2); q.rect(4, 13, 12, 18, 'k'); q.rect(5, 13, 10, 18, 'v0')
    for y in range(14, 30):
        for x in range(6, 14): d = ((x - 9.5) / 3.6) ** 2 + ((y - 24) / (6.5 if y > 24 else 9)) ** 2; (q.p(x, y, 'v4' if d < .25 else 'v3' if d < .6 else 'v2') if d < 1 else None)
    q.p(8, 24, 'k'); q.p(11, 24, 'k'); q.panel(3, 31, 14, 6, VIO, 2); q.vl(4, 13, 18, 's2'); q.vl(15, 13, 18, 's1')


@part(1, 1)
def sprayer(q):
    q.tubev(4, 7, 12, 12, BRASS, hi=.3); q.rect(8, 3, 4, 4, 'k'); q.rect(9, 4, 2, 3, 's4'); q.rect(6, 2, 8, 2, 'k'); q.hl(7, 2, 6, 's3')
    for x, y in ((2, 1), (4, 3), (16, 2), (17, 5), (1, 5), (14, 0), (6, 0)): q.p(x, y, 'y3'); q.p(x + 1, y, 'y4')
    q.disc(10, 13, 3, 'y1'); q.p(9, 12, 'y4')


@part(2, 1)
def ingot(q):
    for x, y in ((2, 10), (20, 10), (11, 2)):
        q.rect(x, y, 18, 8, 'k'); q.rect(x + 1, y + 1, 16, 6, 'y3'); q.hl(x + 2, y + 1, 14, 'y4'); q.hl(x + 1, y + 6, 16, 'y1'); q.rect(x + 5, y + 3, 8, 2, 'y2')



@part(1, 2)
def fork(q):
    for x in (4, 13): q.rect(x, 1, 4, 20, 'k'); q.rect(x + 1, 2, 2, 18, 's4'); q.vl(x + 1, 2, 18, 's5')
    q.rect(4, 19, 13, 5, 'k'); q.rect(5, 20, 11, 3, 's3'); q.rect(8, 23, 5, 14, 'k'); q.rect(9, 23, 3, 13, 'y3'); q.vl(9, 23, 13, 'y4')
    for x, y in ((1, 4), (1, 9), (19, 4), (19, 9), (9, 6), (11, 10)): q.p(x, y, 'b4'); q.p(x, y + 1, 'b3')


# ---------------------------------------------------------------- 코어: 모양 전체를 채우는 큰 그림
def teeth(q, cx, cy, r, n, ramp, t=3.0, ph=0.0):
    """톱니 테두리. 가운데는 비운다."""
    for y in range(q.h):
        for x in range(q.w):
            dx, dy = x + .5 - cx, y + .5 - cy; d = (dx * dx + dy * dy) ** .5; a = (math.atan2(dy, dx) + ph) / (2 * math.pi) * n % 1
            rr = r + (t * (1 - a) if t > 0 else 0)
            if d <= rr and d > r - 99: q.p(x, y, ramp[4 if -dx - dy > 0 else 3] if d < rr - 1.2 else 'k')


@part(3, 3)
def furnace(q):
    q.tubev(4, 1, 12, 20, STEEL, hi=.3); q.rect(3, 3, 14, 4, 'k'); q.hl(4, 4, 12, 'r5'); q.hl(4, 5, 12, 'r3')
    q.panel(1, 20, 58, 39, STEEL, 2); q.panel(4, 24, 52, 26, RUST, 2, 0)
    for y in range(26, 49):
        for x in range(6, 54):
            t = (y - 26) / 23 + .15 * math.sin(x * .55) + .09 * math.sin(x * 1.7 + 1) + .05 * math.sin(x * 3.1)
            q.p(x, y, 'd0' if t < .2 else 'd1' if t < .36 else 'd2' if t < .52 else 'd3' if t < .70 else 'y3' if t < .92 else 'y4')
    for x in range(6, 54, 8): q.vl(x, 25, 24, 'k'); q.vl(x + 1, 25, 24, 's2'); q.vl(x + 2, 25, 24, 'k')
    q.hl(5, 25, 50, 'k'); q.hl(5, 49, 50, 'k'); q.stripes(5, 52, 50, 5, 'y3', 'k', 4)
    for x in (22, 32, 42): q.gauge(x + 4, 22, 3, 2.1) if x == 32 else q.rivet(x + 4, 21)


@part(3, 3)
def storm(q):
    q.panel(1, 22, 58, 17, STEEL, 2); q.tubev(25, 38, 10, 20, STEEL, hi=.3)
    for y in (42, 47, 52): q.tubeh(22, y, 16, 4, BONE, hi=.25)
    b = ((12, 17, 10), (48, 17, 10), (30, 12, 11), (20, 11, 8), (41, 11, 8), (30, 20, 10))
    for x, y, r in b: q.disc(x, y, r + 1, 'k')
    for x, y, r in b: q.disc(x, y, r, 's2')
    for x, y, r in b: q.disc(x - 1, y - 2, r - 3, 's3')
    for x, y in ((28, 7), (16, 8), (38, 7), (9, 13)): q.disc(x, y, 3, 's4')
    q.rect(4, 24, 52, 4, 's1'); q.hl(3, 28, 54, 'k')
    for pts in (((12, 22), (8, 29), (14, 29), (9, 37)), ((30, 21), (26, 29), (33, 29), (28, 38)), ((47, 22), (43, 29), (50, 29), (45, 37))):
        for a, c in zip(pts, pts[1:]): q.line(a[0], a[1], c[0], c[1], 'b2', 4)
        for a, c in zip(pts, pts[1:]): q.line(a[0], a[1], c[0], c[1], 'b4', 2)
    for x in (3, 55): q.rivet(x, 34)


@part(3, 3)
def saw(q):
    for y in range(60):
        for x in range(60):
            dx, dy = x + .5 - 30, y + .5 - 30; d = (dx * dx + dy * dy) ** .5; a = math.atan2(dy, dx) / (2 * math.pi) * 18 % 1; rr = 24.5 + 4.6 * (1 - a)
            if d > rr: continue
            l = 5 if -dx - dy > d * .9 else 4 if -dx - dy > 0 else 3
            c = 'k' if d > rr - 1.3 else STEEL[l + 1 if d > 22 else l]
            if 19 < d < 20.2: c = 's1'
            q.p(x, y, c)
    for i in range(6):
        t = i * math.pi / 3 + .3; x, y = 30 + math.cos(t) * 16.6, 30 + math.sin(t) * 16.6; q.disc(x, y, 3.2, 'k'); q.disc(x, y, 2.2, 'd2'); q.p(x - 1, y - 1, 'd4')


@part(2, 3)
def rage(q):
    q.panel(1, 1, 38, 58, VIO, 1)
    for x in (3, 29):
        q.tubev(x, 3, 8, 54, STEEL, hi=.3)
        for y in (8, 24, 40, 50): q.rect(x + 1, y, 6, 3, 'k'); q.hl(x + 1, y + 1, 6, 'y3')
    for cy, r in ((17, 9), (42, 9)):
        q.disc(20, cy, r + 1, 'k'); q.disc(20, cy, r, 's2'); q.ring(20, cy, r, 's4', 1.2); q.disc(20, cy, r - 2, 'k'); q.disc(20, cy, r - 3, 'd1'); q.disc(20, cy, r - 4.6, 'd2'); q.disc(19, cy - 1, 2.4, 'd3'); q.rect(19, cy - 5, 2, 10, 'k'); q.p(17, cy - 3, 'd4')
    q.stripes(12, 28, 16, 4, 'y3', 'k', 2); q.stripes(12, 54, 16, 3, 'y3', 'k', 2); q.stripes(12, 3, 16, 3, 'y3', 'k', 2)


@part(4, 2)
def engine(q):
    q.tubeh(6, 2, 66, 17, BRASS, hi=.28)
    for x in range(12, 68, 7): q.vl(x, 2, 17, 'k'); q.vl(x + 1, 3, 15, 'y4')
    q.panel(1, 3, 10, 15, STEEL, 3); q.rivet(3, 5); q.rivet(7, 14); q.tubeh(68, 4, 11, 13, STEEL, hi=.3); q.rect(75, 6, 4, 9, 'k'); q.rect(76, 7, 3, 7, 'd3'); q.rect(77, 8, 2, 5, 'y4')
    q.panel(21, 20, 38, 19, BRASS, 2)
    for x in (30, 40, 50): q.disc(x, 29, 5.4, 'k'); q.disc(x, 29, 4.4, 'y1'); q.ring(x, 29, 4.4, 'y4', 1); q.disc(x, 29, 2, 'n4')
    q.stripes(23, 35, 34, 3, 'd2', 'y3', 3)


@part(3, 2)
def press(q):
    q.panel(1, 1, 58, 18, STEEL, 2); q.tubeh(6, 5, 48, 9, RUST, hi=.3)
    for x in (16, 30, 44): q.rect(x - 2, 4, 4, 11, 'k'); q.rect(x - 1, 5, 2, 9, 'y3')
    for x in (1, 41):
        q.panel(x, 18, 18, 21, STEEL, 3); q.stripes(x + 2, 32, 14, 5, 'y3', 'k', 3); q.tubev(x + 5, 18, 8, 11, STEEL, hi=.3); q.rect(x + 2, 28, 14, 3, 'k'); q.hl(x + 3, 29, 12, 's5')


@part(1, 2)
def rod(q):
    q.panel(4, 31, 12, 8, STEEL, 3); q.tubev(8, 12, 5, 20, STEEL, hi=.3)
    for y, w in ((17, 13), (24, 15)): q.tubeh(10 - w // 2, y, w, 5, BONE, hi=.25)
    q.ball(10.5, 8, 6.4, BLUE); q.vl(10, 0, 4, 's4'); q.p(8, 5, 'b4'); q.p(9, 4, 'b4')


# ---------------------------------------------------------------- 전설
@part(1, 2)
def hyper(q):
    q.tubev(4, 8, 12, 24, BRASS, hi=.3); q.rect(4, 17, 12, 6, 'k'); q.rect(5, 18, 10, 4, 'b2'); q.hl(5, 18, 10, 'b4')
    for y, d in ((0, 1), (39, -1)):
        for i, (w, c) in enumerate(((2, 'b4'), (4, 'b4'), (6, 'b3'), (8, 'b3'), (8, 'b4'), (6, 'y4'), (6, 'y3'), (8, 'y2'))): q.hl(10 - w // 2, y + i * d, w, c)
    for y in (11, 27): q.hl(4, y, 12, 'k'); q.hl(5, y + 1, 10, 'y4')


@part(1, 1)
def crown(q):
    for x0, h in ((2, 9), (6, 6), (10, 12), (14, 6), (18, 9)):
        for i in range(h): w = max(0, int(i * .34)); q.hl(x0 - w - 0, 15 - h + i, w * 2 + 1, 'y3' if i > 2 else 'y4')
    q.rect(2, 13, 17, 5, 'y3'); q.hl(2, 13, 17, 'y4'); q.hl(2, 17, 17, 'y1'); q.outline()
    for x, c in ((5, 'd2'), (10, 'b3'), (15, 'd2')): q.disc(x + .5, 15.5, 1.7, c); q.p(x, 14, '#ffffff')
    q.p(10, 2, '#ffffff'); q.p(2, 5, '#ffffff'); q.p(18, 5, '#ffffff')


@part(2, 2)
def hole(q):
    q.panel(1, 1, 38, 38, BRASS, 1); q.disc(20, 20, 17, 'k')
    for y in range(40):
        for x in range(40):
            dx, dy = x + .5 - 20, y + .5 - 20; d = (dx * dx + dy * dy) ** .5
            if 5.5 < d < 16: w = math.sin(math.atan2(dy, dx) * 3 + d * .62); q.p(x, y, 'v4' if w > .75 else 'v3' if w > .3 else 'v2' if w > -.3 else 'v1' if w > -.75 else 'v0')
    q.disc(20, 20, 6.4, 'k'); q.ring(20, 20, 7.2, 'y4', 1.2)
    for x, y in ((3, 3), (34, 3), (3, 34), (34, 34)): q.disc(x + 1.5, y + 1.5, 2, 'y4')


@part(3, 3)
def sun(q):
    q.rect(0, 0, 60, 60, 'r1')
    for i in range(16):
        a = i * math.pi / 8
        for k in range(18, 30): q.disc(30 + math.cos(a) * k, 30 + math.sin(a) * k, max(.8, (30 - k) * .3), 'd3' if i % 2 else 'y3')
    for r, c in ((19, 'k'), (18, 'd2'), (16, 'd3'), (13.5, 'y2'), (11, 'y3'), (7.5, 'y4'), (4, '#ffffff')): q.disc(30, 30, r, c)
    for i in range(9): a = i * 2.4; q.disc(30 + math.cos(a) * 14, 30 + math.sin(a) * 14, 1.6, 'y4')


@part(1, 1)
def tesla(q):
    q.panel(3, 14, 14, 5, BRASS, 3); q.tubev(8, 8, 4, 7, RUST, hi=.3); q.ball(10, 6, 5, BLUE)
    for pts in (((5, 6), (2, 9), (4, 11), (1, 14)), ((15, 6), (18, 9), (16, 11), (19, 14))):
        for a, b in zip(pts, pts[1:]): q.line(a[0], a[1], b[0], b[1], 'b4')
    q.p(8, 4, '#ffffff'); q.p(9, 3, '#ffffff')


@part(3, 2)
def titan(q):
    q.panel(1, 1, 58, 20, STEEL, 2); q.panel(20, 18, 20, 21, STEEL, 2); q.rect(5, 6, 50, 12, 'k'); q.rect(6, 7, 48, 10, 'd1')
    for i in range(7):
        x = 6 + i * 7
        for k in range(7): q.hl(x + k // 2, 7 + k, 7 - k // 2 * 2, 'n4' if k < 3 else 'n3')
    for i in range(6):
        x = 9 + i * 7
        for k in range(5): q.hl(x + k // 2, 16 - k, 7 - k // 2 * 2, 'n3')
    for x in (26, 34): q.tubev(x - 3, 21, 6, 15, BRASS, hi=.3)
    for x in (3, 55): q.rivet(x, 3); q.rivet(x, 17)


@part(2, 1)
def devil(q):
    for x0, pips, c in ((1, ((5, 5), (13, 5), (9, 9), (5, 13), (13, 13)), 'd2'), (20, ((5, 4), (13, 4), (5, 9), (13, 9), (5, 14), (13, 14)), 'v2')):
        q.panel(x0, 1, 19, 18, RED if x0 == 1 else VIO, 2)
        for x, y in pips: q.disc(x0 + x + .5, y + .5, 2, 'k'); q.disc(x0 + x + .3, y + .3, 1.5, 'y4')


@part(2, 2)
def midas(q):
    q.panel(1, 1, 18, 38, BRASS, 1); q.panel(18, 21, 21, 18, BRASS, 1, 0); q.rect(4, 26, 30, 11, 'k'); q.rect(5, 27, 28, 9, 'y3'); q.hl(5, 27, 28, 'y4')
    for i, h in enumerate((16, 21, 20, 15)): x = 3 + i * 4; q.rect(x, 28 - h, 4, h, 'k'); q.rect(x + 1, 29 - h, 2, h, 'y3'); q.vl(x + 1, 29 - h, h - 1, 'y4')
    q.rect(22, 23, 12, 6, 'k'); q.rect(22, 24, 11, 4, 'y3'); q.hl(22, 24, 11, 'y4'); q.disc(29, 32, 2.6, 'd2'); q.p(28, 31, 'd4')
