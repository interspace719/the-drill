"""Still pictures of the two main screens, put together from the real atlas, to check the look."""
import json, sys, random, math
from PIL import Image
import numpy as np
A = Image.open('dist/atlas.png').convert('RGBA'); D = json.loads(open('dist/atlas.js', encoding='utf8').read()[len('const ATLAS='):-2]); SP = D['spr']; F = D['fonts']
W, H = 216, 432
HEX = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


class Scr:
    def __init__(s): s.im = Image.new('RGBA', (W, H), (14, 11, 20, 255))
    def spr(s, n, x, y, rot=0, tile=None):
        a, b, w, h = SP[n]; t = A.crop((a, b, a + w, b + h))
        if tile: t = t.crop(tile)
        if rot: t = t.rotate(-90 * rot, expand=True)
        s.im.alpha_composite(t, (int(x), int(y))) if x >= 0 and y >= 0 and x + t.width <= W and y + t.height <= H else s.safe(t, int(x), int(y))
    def safe(s, t, x, y):
        l = Image.new('RGBA', (W, H)); l.paste(t, (x, y)); s.im.alpha_composite(l)
    def rect(s, x, y, w, h, c, a=255): s.im.alpha_composite(Image.new('RGBA', (int(w), int(h)), (*HEX(c), a)), (int(x), int(y)))
    def nine(s, n, x, y, w, h):
        a, b, sw, sh = SP[n]; t = A.crop((a, b, a + sw, b + sh)); e = 4
        for (sx, sx2, dx, dw) in ((0, e, x, e), (e, sw - e, x + e, w - 2 * e), (sw - e, sw, x + w - e, e)):
            for (sy, sy2, dy, dh) in ((0, e, y, e), (e, sh - e, y + e, h - 2 * e), (sh - e, sh, y + h - e, e)):
                s.safe(t.crop((sx, sy, sx2, sy2)).resize((dw, dh), 0), dx, dy)
    def width(s, t, f): return sum(F[f]['g'].get(c, [0] * 7)[6] for c in t)
    def text(s, t, x, y, c, f=0, al=0):
        if al: x -= s.width(t, f) * al / 2
        col = HEX(c)
        for ch in t:
            g = F[f]['g'].get(ch)
            if not g: continue
            if g[2]:
                q = np.asarray(A.crop((g[0], g[1], g[0] + g[2], g[1] + g[3]))).astype(float); q[..., :3] = q[..., :3] * np.array(col) / 255; s.safe(Image.fromarray(q.astype(np.uint8), 'RGBA'), int(x) + g[4], int(y) + g[5])
            x += g[6]


def ship(s, cx, top, cell, parts, cols, rows, big):
    p = 'p_' if big else 'q_'; tw = SP['TIP0' if big else 'tip0']; w = cols * cell; x0 = cx - w // 2
    s.spr('TIP0' if big else 'tip0', cx - tw[2] // 2, top - tw[3] + 2)
    s.rect(x0 - 2, top, w + 4, rows * cell + 3, '#0e0b14'); s.rect(x0 - 1, top, w + 2, rows * cell + 1, '#8b95a4'); s.rect(x0, top + 1, w, rows * cell, '#2a2836')
    for j in range(rows):
        for i in range(cols): s.spr('cell' if big else 'cellS', x0 + i * cell, top + 1 + j * cell)
    for n, i, j, r in parts: s.spr(p + n, x0 + i * cell, top + 1 + j * cell, r)
    t = ('THR' if big else 'thr') + str(cols); s.spr(t, cx - SP[t][2] // 2, top + rows * cell + 2); return x0


def flight(k=0, seed=3):
    random.seed(seed); s = Scr(); T = 12; cols = 18; rows = H // T + 1
    n = lambda x, y, q: (math.sin(x * .9 + q) + math.sin(y * .8 + q * 2) + math.sin((x + y) * .55 + q * 3)) / 3
    g = [[0] * cols for _ in range(rows)]
    for y in range(rows):
        for x in range(cols):
            a = n(x, y, seed); g[y][x] = 3 if a > .62 else 2 if a > .36 else 0 if a < -.62 else 1
    sx, sy = 104, 268
    for y in range(rows):
        for x in range(cols):
            if y * T > sy - 34 and abs(x * T + 6 - sx) < 26: g[y][x] = 0
            if y * T + 34 > sy > y * T and abs(x * T + 6 - sx) < 26 - (sy - y * T) * .55: g[y][x] = 0
    for y in range(rows):
        for x in range(cols): s.spr(f'back{k}', x * T, y * T, 0, (x % 4 * T, y % 4 * T, x % 4 * T + T, y % 4 * T + T))
    for y in range(rows):
        for x in range(cols):
            t = g[y][x]
            if t: s.spr(('soil', 'soil', 'rock', 'hard')[t] + str(k), x * T, y * T, 0, (x % 4 * T, y % 4 * T, x % 4 * T + T, y % 4 * T + T))
    for y in range(rows):
        for x in range(cols):
            if not g[y][x]: continue
            if y and not g[y - 1][x]: s.spr(f'et{k}', x * T, y * T)
            if y < rows - 1 and not g[y + 1][x]: s.spr(f'eb{k}', x * T, y * T + 8)
            if x and not g[y][x - 1]: s.spr(f'el{k}', x * T, y * T)
            if x < cols - 1 and not g[y][x + 1]: s.spr(f'er{k}', x * T + 8, y * T)
    for x, y in ((13, 9), (14, 9), (14, 10), (15, 10), (2, 14), (3, 14), (3, 15), (11, 5)): s.spr('ore', x * T, y * T)
    for x, y in ((6, 11), (7, 11)): s.spr('gem', x * T, y * T)
    s.spr('crate', 180, 176); s.spr(f'M{k}_0', 126, 178); s.spr(f'm{k}_1', 26, 118); s.spr(f'm{k}_0', 66, 150)
    s.spr(f'gate{k}', 0, 22); s.spr('crack1', 0, 22)
    ship(s, sx, sy, 10, [('boiler', 0, 0, 0), ('cell', 2, 0, 0), ('gear', 2, 1, 0), ('tank', 0, 2, 0), ('coil', 1, 2, 0), ('heart', 2, 2, 0), ('piggy', 2, 3, 0)], 3, 4, False)
    # flame, chips, sparks
    for i in range(70):
        a = random.random(); s.rect(sx - 14 + random.random() * 26, sy + 54 + a * 60, 2 + 3 * (1 - a), 2 + 3 * (1 - a), random.choice(['#f0c23a', '#ee5c3c', '#c0322f', '#fff0a0']) if a < .7 else '#3f4154')
    st = [['#3a221c', '#75503a', '#c2a386'], ['#2f3c2e', '#53674a', '#a8b48a'], ['#2d3245', '#525b75', '#a9b3c6'], ['#40242b', '#6d434a', '#ead9b4'], ['#271a1e', '#4a353a', '#ef8a45'], ['#38393d', '#5f6066', '#bcbdc0']][k]
    for i in range(60):
        a = random.uniform(-2.9, -.2); d = random.uniform(6, 60); r = random.choice((1, 2, 2, 3)); s.rect(sx + math.cos(a) * d, sy - 24 + math.sin(a) * d * .5 + d * .4, r, r, random.choice(st + ['#fff0a0']))
    for x, y in ((150, 120), (160, 132), (139, 140), (170, 118)): s.spr('coin0', x, y)
    # hud
    s.text(['-912m','','','-486m'][k], 6, 4, '#eef0e2', 2); s.text(['나무 문','','','턱뼈 문'][k], W - 6 - s.width(['나무 문','','','턱뼈 문'][k], 0), 8, '#f0c23a', 0)
    s.text(['742','','','1,284만'][k], 12, H - 46, '#f0c23a', 3)
    s.rect(12, H - 12, 128, 6, '#0e0b14'); s.rect(13, H - 11, 84, 4, '#ee5c3c'); s.rect(13, H - 11, 84, 1, '#ffa37a')
    s.nine('btnr', 150, H - 46, 60, 40); s.text('과부하', 180, H - 36, '#ffffff', 2, 1)
    return s


def shop():
    s = Scr()
    for y in range(0, H, 48):
        for x in range(0, W, 48): s.spr('back0', x, y) if y + 48 <= H and x + 48 <= W else s.safe(A.crop((SP['back0'][0], SP['back0'][1], SP['back0'][0] + 48, SP['back0'][1] + 48)), x, y)
    s.rect(0, 0, W, 20, '#0e0b14'); s.spr('coin0', 6, 6); s.text('140', 17, 4, '#f0c23a', 1)
    for i in range(3): s.spr('o2' if i < 2 else 'o2e', 150 + i * 11, 3)
    s.text('문 1', W - 28, 5, '#bcc6c9', 0)
    x0 = ship(s, 62, 96, 20, [('boiler', 0, 0, 0), ('cell', 2, 0, 0), ('gear', 2, 1, 0), ('tank', 0, 2, 0), ('coil', 1, 2, 0), ('heart', 2, 2, 0), ('piggy', 2, 3, 0)], 3, 4, True)
    s.spr('buycell', x0 + 62, 96 + 21); s.spr('buycell', x0 - 22, 96 + 41)
    s.nine('pnl', 122, 26, 90, 176)
    s.text('힘', 130, 32, '#8b95a4', 0); s.text('190', 130, 43, '#eef0e2', 2); s.text('배수', 130, 66, '#8b95a4', 0); s.text('×4.8', 130, 77, '#6cc0ee', 2)
    s.rect(130, 101, 74, 1, '#3f4154'); s.text('912', 130, 106, '#f0c23a', 3); s.text('문까지 1,100', 130, 143, '#8b95a4', 0)
    for i, (f, n, on) in enumerate((('fF', 2, 0), ('fE', 2, 0), ('fG', 1, 0), ('fC', 1, 0), ('fM', 1, 0))): s.spr(f, 130 + i * 15, 160); s.text(str(n), 132 + i * 15, 171, '#bcc6c9', 0)
    for i in range(5): s.spr('slot', 8 + i * 21, 216)
    s.spr('p_amp', 7, 215)
    s.text('상점', 8, 243, '#bcc6c9', 0)
    for i, (n, c, p) in enumerate((('furnace', 2, 70), ('chain', 0, 30), ('plate', 1, 50), ('rod', 1, 50))):
        x = 6 + i * 52; s.nine('card%d' % c, x, 256, 49, 66); w, h = SP['p_' + n][2:]; s.spr('p_' + n, x + 25 - w // 2, 256 + 30 - h // 2 + 3 if h < 60 else 258); s.nine('btng', x + 4, 326, 41, 15); s.spr('coin0', x + 8, 330); s.text(str(p), x + 19, 328, '#f0c23a', 0)
    s.nine('pnl', 6, 346, 204, 38); s.text('용광로', 13, 351, '#ffa37a', 1); s.text('맞닿은 부품의 더하기를 2배로', 13, 367, '#eef0e2', 0)
    s.nine('btng', 6, 392, 80, 32); s.text('새로고침', 46, 397, '#eef0e2', 0, 1); s.spr('coin0', 34, 411); s.text('20', 45, 409, '#f0c23a', 0)
    s.nine('btn', 92, 392, 118, 32); s.text('발진', 151, 399, '#ffffff', 2, 1)
    return s


ims = [flight(0).im, shop().im, flight(3, 5).im]
o = Image.new('RGB', (W * 3 + 16, H), (0, 0, 0))
for i, im in enumerate(ims): o.paste(im.convert('RGB'), (i * (W + 8), 0))
o.resize((o.width * 3, o.height * 3), 0).save('preview/mock.png')
for i, im in enumerate(ims): im.convert('RGB').resize((W * 4, H * 4), 0).save(f'preview/mock{i}.png')
