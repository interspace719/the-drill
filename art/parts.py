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


if __name__ == '__main__':
    from PIL import Image
    names = list(ART); W = 330; x = y = 6; rowh = 0
    im = Image.new('RGBA', (W, 260), rgb('k2') + (255,))
    for n in names:
        q = ART[n]
        if x + q.w > W - 6: x = 6; y += rowh + 6; rowh = 0
        im.alpha_composite(q.img(), (x, y)); x += q.w + 6; rowh = max(rowh, q.h)
    im.resize((im.width * 4, im.height * 4), 0).save('preview/parts.png')
    print(len(names), 'parts')
