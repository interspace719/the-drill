"""Small pixel-drawing kit. Every sprite in the game is plotted with it, one palette, light from top left."""
import numpy as np
from PIL import Image

PAL = dict(
    # ink and steel
    k='#0e0b14', k2='#1a1622', s0='#2a2836', s1='#3f4154', s2='#5f667c', s3='#8b95a4', s4='#bcc6c9', s5='#eef0e2',
    # rust / copper
    r0='#2a0f14', r1='#53201c', r2='#87391f', r3='#b85a2a', r4='#dd8a42', r5='#f4c27a',
    # hazard yellow / brass / coin
    y0='#4a2c10', y1='#8a5a1a', y2='#c98f22', y3='#f0c23a', y4='#fff0a0',
    # red
    d0='#3b0d1a', d1='#7a1a26', d2='#c0322f', d3='#ee5c3c', d4='#ffa37a',
    # green copper / signal
    g0='#0f2524', g1='#1d4a45', g2='#33806c', g3='#6abf8a', g4='#c4f0b0',
    # electric blue
    b0='#141c40', b1='#24407c', b2='#3a78c4', b3='#6cc0ee', b4='#d2f6ff',
    # curse violet
    v0='#221032', v1='#48205c', v2='#7e3a8e', v3='#c070bc', v4='#f4c0e4',
    # bone
    n0='#4a3a34', n1='#7d6a58', n2='#b5a184', n3='#e0d2ae', n4='#fbf3d8',
)
RGB = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) for k, v in PAL.items()}
STEEL = ['k', 's0', 's1', 's2', 's3', 's4', 's5']
RUST = ['k', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5']
BRASS = ['k', 'y0', 'y1', 'y2', 'y3', 'y4', 'y4']
RED = ['k', 'd0', 'd1', 'd2', 'd3', 'd4', 'd4']
GREEN = ['k', 'g0', 'g1', 'g2', 'g3', 'g4', 'g4']
BLUE = ['k', 'b0', 'b1', 'b2', 'b3', 'b4', 'b4']
VIO = ['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'v4']
BONE = ['k', 'n0', 'n1', 'n2', 'n3', 'n4', 'n4']


def rgb(c):
    if isinstance(c, tuple): return c
    if c in RGB: return RGB[c]
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


class Px:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.a = np.zeros((h, w, 4), np.uint8)

    def p(self, x, y, c, a=255):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h: self.a[y, x] = (*rgb(c), a)

    def rect(self, x, y, w, h, c):
        x0, y0, x1, y1 = max(0, int(x)), max(0, int(y)), min(self.w, int(x + w)), min(self.h, int(y + h))
        if x1 > x0 and y1 > y0: self.a[y0:y1, x0:x1] = (*rgb(c), 255)

    def hl(self, x, y, w, c): self.rect(x, y, w, 1, c)
    def vl(self, x, y, h, c): self.rect(x, y, 1, h, c)

    def cut(self, x, y, w=1, h=1): self.a[y:y + h, x:x + w] = 0

    def line(self, x0, y0, x1, y1, c, t=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n):
            f = i / max(1, n - 1); x, y = round(x0 + (x1 - x0) * f), round(y0 + (y1 - y0) * f)
            self.rect(x - (t - 1) // 2, y - (t - 1) // 2, t, t, c)

    # -- shaded solids
    def panel(self, x, y, w, h, ramp, base=3, cham=1):
        """Flat plate: outline, light top/left edge, dark bottom/right edge."""
        self.rect(x, y, w, h, ramp[0])
        self.rect(x + 1, y + 1, w - 2, h - 2, ramp[base])
        self.hl(x + 1, y + 1, w - 2, ramp[min(6, base + 2)]); self.vl(x + 1, y + 1, h - 2, ramp[min(6, base + 1)])
        self.hl(x + 1, y + h - 2, w - 2, ramp[base - 2]); self.vl(x + w - 2, y + 2, h - 3, ramp[base - 1])
        if cham:
            for cx, cy in ((x, y), (x + w - 1, y), (x, y + h - 1), (x + w - 1, y + h - 1)): self.cut(cx, cy)

    def tubev(self, x, y, w, h, ramp, hi=.32, lo=1, top=6, line=True):
        """Upright cylinder: horizontal shading."""
        for i in range(w):
            t = (i + .5) / w
            v = 1 - abs(t - hi) / (1 - hi) if t > hi else .62 + .38 * t / hi
            q = lo + (top - lo) * max(0, v) ** 1.25
            self.vl(x + i, y, h, ramp[int(np.clip(round(q), 1, 6))])
        if line: self.vl(x, y, h, ramp[0]); self.vl(x + w - 1, y, h, ramp[0]); self.hl(x, y, w, ramp[0]); self.hl(x, y + h - 1, w, ramp[0])

    def tubeh(self, x, y, w, h, ramp, hi=.30, lo=1, top=6, line=True):
        for i in range(h):
            t = (i + .5) / h
            v = 1 - abs(t - hi) / (1 - hi) if t > hi else .62 + .38 * t / hi
            q = lo + (top - lo) * max(0, v) ** 1.25
            self.hl(x, y + i, w, ramp[int(np.clip(round(q), 1, 6))])
        if line: self.vl(x, y, h, ramp[0]); self.vl(x + w - 1, y, h, ramp[0]); self.hl(x, y, w, ramp[0]); self.hl(x, y + h - 1, w, ramp[0])

    def ball(self, cx, cy, r, ramp, lo=1, top=6, line=True, ry=None):
        ry = ry or r
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                dx, dy = (x + .5 - cx) / r, (y + .5 - cy) / ry; d = dx * dx + dy * dy
                if d <= 1:
                    z = (1 - d) ** .5; l = max(0, -.5 * dx - .6 * dy + .62 * z)
                    q = lo + (top - lo) * l ** 1.3
                    edge = line and d > (1 - 1.15 / min(r, ry)) ** 2
                    self.p(x, y, ramp[0] if edge else ramp[int(np.clip(round(q), 1, 6))])

    def disc(self, cx, cy, r, c):
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r: self.p(x, y, c)

    def ring(self, cx, cy, r, c, t=1.0):
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                d = ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2) ** .5
                if r - t < d <= r: self.p(x, y, c)

    def rivet(self, x, y, ramp=STEEL): self.p(x, y, ramp[5]); self.p(x + 1, y + 1, ramp[1])
    def lamp(self, x, y, ramp, r=2):
        self.disc(x, y, r + 1, 'k'); self.disc(x, y, r, ramp[3]); self.p(x - 1, y - 1, ramp[5])
        if r > 2: self.disc(x - .5, y - .5, r - 1.5, ramp[4]); self.p(x - 1, y - 1, ramp[6])

    def gauge(self, cx, cy, r, ang=.7, face='n4', needle='d2'):
        self.disc(cx, cy, r + 1, 'k'); self.disc(cx, cy, r, 'y2'); self.disc(cx, cy, r - 1, face)
        self.line(cx - .5, cy, cx - .5 + np.cos(ang) * (r - 1.5), cy - np.sin(ang) * (r - 1.5), needle)

    def stripes(self, x, y, w, h, a='y3', b='k', step=4):
        for j in range(h):
            for i in range(w): self.p(x + i, y + j, a if ((i + j) // step) % 2 == 0 else b)

    def vents(self, x, y, w, n, ramp=STEEL, gap=3):
        for i in range(n): self.hl(x, y + i * gap, w, ramp[0]); self.hl(x, y + i * gap + 1, w, ramp[4])

    def blit(self, o, x, y):
        for j in range(o.h):
            for i in range(o.w):
                if o.a[j, i, 3] and 0 <= x + i < self.w and 0 <= y + j < self.h: self.a[y + j, x + i] = o.a[j, i]

    def outline(self, c='k'):
        m = self.a[..., 3] > 0; o = np.zeros_like(m)
        o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]
        e = o & ~m; self.a[e] = (*rgb(c), 255); return self

    def flip(self): q = Px(self.w, self.h); q.a = self.a[:, ::-1].copy(); return q
    def vflip(self): q = Px(self.w, self.h); q.a = self.a[::-1].copy(); return q
    def rot(self): q = Px(self.h, self.w); q.a = np.rot90(self.a, -1).copy(); return q
    def copy(self): q = Px(self.w, self.h); q.a = self.a.copy(); return q

    def half(self):
        """2:1 reduction that keeps edges: darkest wins on borders, else the most common colour."""
        q = Px(self.w // 2, self.h // 2)
        for y in range(q.h):
            for x in range(q.w):
                b = self.a[y * 2:y * 2 + 2, x * 2:x * 2 + 2].reshape(-1, 4); o = b[b[:, 3] > 0]
                if len(o) < 2: continue
                l = o[:, :3].astype(int).sum(1); u, c = np.unique(o[:, :3], axis=0, return_counts=True)
                q.a[y, x] = (*(u[c.argmax()] if c.max() > 1 else o[np.argsort(l)[len(l) // 2], :3]), 255)
        return q

    def img(self): return Image.fromarray(self.a, 'RGBA')
