"""Packs every sprite and glyph into one atlas and writes the lookup for both engines."""
import sys, os, glob, json, re, zipfile
sys.path.insert(0, os.path.dirname(__file__))
from px import *
import parts, world, bake
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
import io

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
class Im:
    def __init__(s, im): s.a = np.asarray(im).copy(); s.a[s.a[..., 3] == 0] = 0; s.h, s.w = s.a.shape[:2]


KEEP = [n for n in world.S if n[:2] in ('rl', 'fF', 'fE', 'fG', 'fC', 'fM', 'fN') or n[:4] == 'coin' or n in ('star', 'o2', 'o2e', 'w', 'dot')]
SPR = {n: world.S[n] for n in KEEP}
for n, im in bake.SPR.items(): SPR[n] = Im(im)
CORE = open(ROOT + '/js/core.js', encoding='utf8').read(); SHAPES = json.loads(re.search(r'const SHAPES = (\{.*?\});\n', CORE)[1]); FAMOF = dict(re.findall(r"(?m)^    (\w+): \{ f: '(\w)'", CORE)); RAMP = dict(F=RUST, E=BLUE, G=STEEL, C=VIO, M=BRASS, N=BONE); LEGEND = set(re.findall(r"(?m)^    (\w+): \{ f: '\w', r: 4", CORE))


def mount(n, art):
    """부품 그림을 모양 판 위에 얹는다. 판은 계열 색, 빈 칸에는 관과 나사."""
    d = SHAPES[n]; cells = {tuple(c) for c in d['c']}; r = BRASS if n in LEGEND else RAMP[FAMOF[n]]; q = Px(d['w'] * 20, d['h'] * 20)
    if len(cells) * 400 == art.w * art.h: return art
    whole = art.w == d['w'] * 20 and art.h == d['h'] * 20
    own = {(x, y) for x, y in cells if d['a'][0] * 20 <= x * 20 + 9 < d['a'][0] * 20 + art.w and d['a'][1] * 20 <= y * 20 + 9 < d['a'][1] * 20 + art.h}
    for x, y in cells:
        X, Y = x * 20, y * 20; L, R, U, D = (x - 1, y) in cells, (x + 1, y) in cells, (x, y - 1) in cells, (x, y + 1) in cells
        q.rect(X, Y, 20, 20, 's1'); x0, x1, y0, y1 = X + (0 if L else 1), X + 20 - (0 if R else 1), Y + (0 if U else 1), Y + 20 - (0 if D else 1)
        for a in range(20):
            if not L: q.p(X, Y + a, 'k')
            if not R: q.p(X + 19, Y + a, 'k')
            if not U: q.p(X + a, Y, 'k')
            if not D: q.p(X + a, Y + 19, 'k')
        if not L: q.vl(X + 1, y0, y1 - y0, r[4])
        if not U: q.hl(x0, Y + 1, x1 - x0, r[5])
        if not R: q.vl(X + 18, y0, y1 - y0, r[2])
        if not D: q.hl(x0, Y + 18, x1 - x0, r[2])
    if whole:                   # 모양을 꽉 채운 그림은 칸 밖만 잘라 내고 테두리를 다시 두른다
        o = art.copy(); m = np.zeros((o.h, o.w), bool)
        for x, y in cells: m[y * 20:y * 20 + 20, x * 20:x * 20 + 20] = True
        o.a[~m] = 0; q.blit(o, 0, 0)
        for x, y in cells:
            X, Y = x * 20, y * 20
            for a in range(20):
                if (x - 1, y) not in cells: q.p(X, Y + a, 'k'); q.p(X + 1, Y + a, r[4])
                if (x + 1, y) not in cells: q.p(X + 19, Y + a, 'k'); q.p(X + 18, Y + a, r[2])
            for a in range(20):
                if (x, y - 1) not in cells: q.p(X + a, Y, 'k'); q.p(X + a, Y + 1, r[5])
                if (x, y + 1) not in cells: q.p(X + a, Y + 19, 'k'); q.p(X + a, Y + 18, r[2])
        return q
    for x, y in cells:          # 대각선으로만 닿은 칸은 쇠사슬로
        for dx in (1, -1):
            if (x + dx, y + 1) in cells and (x + dx, y) not in cells and (x, y + 1) not in cells:
                cx, cy = x * 20 + (20 if dx > 0 else 0), y * 20 + 20; q.disc(cx, cy, 4.5, 'k'); q.disc(cx, cy, 3.4, r[4]); q.disc(cx, cy, 1.4, 'k')
    for x, y in cells:          # 이웃 칸끼리 굵은 관으로 잇는다
        X, Y = x * 20 + 10, y * 20 + 10
        if (x + 1, y) in cells: q.rect(X, Y - 4, 20, 8, 'k'); q.rect(X, Y - 3, 20, 6, r[3]); q.hl(X, Y - 2, 20, r[5]); q.hl(X, Y + 2, 20, r[2])
        if (x, y + 1) in cells: q.rect(X - 4, Y, 8, 20, 'k'); q.rect(X - 3, Y, 6, 20, r[3]); q.vl(X - 2, Y, 20, r[5]); q.vl(X + 2, Y, 20, r[2])
    for x, y in cells - own:
        X, Y = x * 20 + 10, y * 20 + 10; q.disc(X, Y, 6.5, 'k'); q.disc(X, Y, 5.5, r[3]); q.ring(X, Y, 5.5, r[5], 1); q.disc(X, Y, 2.6, 'k'); q.disc(X, Y, 1.7, r[4])
        for a, b in ((-8, -8), (7, -8), (-8, 7), (7, 7)): q.p(X + a, Y + b, 's4')
    q.blit(art, int(d['a'][0] * 20), int(d['a'][1] * 20)); return q


for n, q in parts.ART.items(): q = mount(n, q); SPR['p_' + n] = q; SPR['q_' + n] = q.half()
def star_px(full):
    q = Px(13, 13); import math
    pts = [(6.5 + math.cos(-math.pi / 2 + i * math.pi / 5) * (6.1 if i % 2 == 0 else 2.9), 6.7 + math.sin(-math.pi / 2 + i * math.pi / 5) * (6.1 if i % 2 == 0 else 2.9)) for i in range(10)]
    im = Image.new('L', (13 * 8, 13 * 8), 0); ImageDraw.Draw(im).polygon([(x * 8, y * 8) for x, y in pts], fill=255); m = np.asarray(im.resize((13, 13), Image.BOX)) > 110
    dil = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1); ero = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    q.a[dil] = (14, 11, 20, 255); q.a[m] = (255, 255, 255, 255)
    if full: q.a[ero] = (255, 255, 255, 255); q.a[m & ~ero & np.roll(m, -1, 0) == False] = q.a[m & ~ero & np.roll(m, -1, 0) == False]
    else: q.a[ero] = (34, 26, 38, 255)
    return q


def chime():
    q = Px(36, 38)
    for cx, by, w, h, lean in ((8, 33, 8, 16, -5), (28, 33, 8, 18, 5), (18, 35, 12, 33, 0), (13, 36, 7, 13, -3), (24, 36, 7, 12, 3)):
        for y in range(h):
            t = y / h; hw = w / 2 * (1 if t < .62 else (1 - t) / .38); x = cx + lean * t
            for i in range(-int(hw) - 1, int(hw) + 2):
                e = abs(i) > hw - .5; q.p(x + i, by - y, 'k' if e else 'b4' if i < -hw * .25 else 'b3' if i < hw * .35 else 'v3')
        q.vl(cx + lean * .3 - w * .2, by - h * .6, h * .4, '#ffffff')
    for x, y in ((18, 8), (9, 20), (28, 19)): q.p(x, y, '#ffffff'); q.p(x - 1, y, '#ffffff'); q.p(x + 1, y, '#ffffff'); q.p(x, y - 1, '#ffffff'); q.p(x, y + 1, '#ffffff')
    return q


SPR['chime'] = chime(); SPR['star0'] = star_px(False); SPR['star1'] = star_px(True)
os.makedirs(ROOT + '/dist', exist_ok=True)
gr = Image.new('RGB', (1080, 768)); ORDER = ['s0', 's1', 's2', 's3', 's4', 's5', 'c2', 'c5', 'c3', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5']
for i, n in enumerate(ORDER): gr.paste(bake.GROUND[n].convert('RGB'), (i % 5 * 216, i // 5 * 256))
gr.quantize(192, dither=0).save(ROOT + '/dist/ground.png', optimize=True)
open(ROOT + '/src/anch.ts', 'w').write('/* 배 조각이 붙는 자리. art/build.py 가 만든다 */\nconst ANCH: { [k: string]: number[] } = ' + json.dumps({k: list(v) for k, v in bake.ANCH.items()}) + ';\n')

# ---- which characters are needed
src = ''
for f in glob.glob(ROOT + '/js/*.js'): src += open(f, encoding='utf8').read()
extra = open(HERE + '/chars.txt', encoding='utf8').read() if os.path.exists(HERE + '/chars.txt') else ''
chars = sorted(set(c for c in src + extra if ord(c) > 127 and not (0x2500 <= ord(c) < 0x2600)) | set(chr(i) for i in range(32, 127)))
DISPLAY = "부스트벼락0123456789,.×+-=%/만억조경해자양구간정재극무한원m!?" + "관통발진과부하완벽좋아빨랐다너무낭비쾅돌파신기록지상막혔다꽝문번째산소끝출구일이삼사오육칠팔구십더큰지하계속처음부터합체별상자사기팔기열림닫힘힘배수층마을천장도착실패성공부품유물칸 "

glyphs = []     # (font index, char, Px, ox, oy, advance)


def bitmap_font(idx, path, size, base):
    f = ImageFont.truetype(path, size)
    for ch in chars:
        im = Image.new('L', (size * 3, size * 3), 0); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((size, size), ch, 255, font=f)
        adv = round(f.getlength(ch)); bb = im.getbbox()
        if not bb: glyphs.append((idx, ch, None, 0, 0, adv)); continue
        a = np.asarray(im)[bb[1]:bb[3], bb[0]:bb[2]]; q = Px(a.shape[1], a.shape[0]); q.a[a > 127] = 255
        glyphs.append((idx, ch, q, bb[0] - size, bb[1] - size, adv))


bitmap_font(0, ROOT + '/fonts/Galmuri9.ttf', 10, 9)
bitmap_font(1, ROOT + '/fonts/Galmuri11.ttf', 12, 11)

BHS = {}
FZ = zipfile.ZipFile(ROOT + '/fonts/BlackHanSans-woff2.zip')
for p in FZ.namelist():
    t = TTFont(io.BytesIO(FZ.read(p))); cm = t.getBestCmap(); t.flavor = None; b = io.BytesIO(); t.save(b)
    for c in cm:
        if chr(c) in DISPLAY or chr(c) in chars: BHS.setdefault(chr(c), b)


def display_font(idx, size, out, want=None):
    """Heavy signage letters cut to pixels: lit top, shaded foot, dark rim. Grey so that they can be tinted."""
    cache = {}
    for ch in sorted(set(want or DISPLAY)):
        if ch not in BHS:
            print('no glyph', ch); continue
        key = id(BHS[ch]); f = cache.setdefault(key, ImageFont.truetype(io.BytesIO(BHS[ch].getvalue()), size))
        im = Image.new('L', (size * 3, size * 3), 0); ImageDraw.Draw(im).text((size, size), ch, 255, font=f)
        adv = round(f.getlength(ch)) + (1 if ch != ' ' else -2); thin = size < 20 and '가' <= ch <= '힣' and ((ord(ch) - 0xAC00) // 588 == 5 or (ord(ch) - 0xAC00) % 28 in (8, 9, 10, 11, 12, 13, 14, 15) or (ord(ch) - 0xAC00) // 588 in (1, 4, 8, 10, 13))
        a = np.asarray(im) > (168 if ch in '억책벽역' and size > 20 else 128)
        ys, xs = np.where(a)
        if len(ys) == 0: glyphs.append((idx, ch, None, 0, 0, adv)); continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; m = a[y0:y1, x0:x1]; h, w = m.shape; o = out
        q = Px(w + o * 2, h + o * 2 + (1 if o > 1 else 0)); pad = np.zeros((q.h, q.w), bool); pad[o:o + h, o:o + w] = m
        rim = np.zeros_like(pad)
        for dy in range(-o, o + 1):
            for dx in range(-o, o + 1):
                if abs(dx) + abs(dy) <= o + (o > 1): rim |= np.roll(np.roll(pad, dy, 0), dx, 1)
        if o > 1: rim |= np.roll(rim, 1, 0)
        q.a[rim] = (14, 11, 20, 255)
        top0, top1 = size + size * .10, size + size * 1.05
        for y in range(h):
            t = (y + y0 - top0) / (top1 - top0)
            for x in range(w):
                if not m[y, x]: continue
                v = 255 if t < .42 else 226 if t < .62 else 192
                if y == 0 or not m[y - 1, x]: v = 255
                if y == h - 1 or not m[y + 1, x]: v = 140
                q.a[y + o, x + o] = (v, v, v, 255)
        glyphs.append((idx, ch, q, x0 - size - o, y0 - size - o, adv))


def logo(ch, name, size=84):
    """One huge sign letter, cut from plate metal and lit from above."""
    f = ImageFont.truetype(io.BytesIO(BHS[ch[0]].getvalue()), size); im = Image.new('L', (size * 4, size * 2), 0); ImageDraw.Draw(im).text((size // 2, size // 4), ch, 255, font=f); m0 = np.asarray(im) > 118; ys, xs = np.where(m0); m = np.pad(m0[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 7); h, w = m.shape; q = Px(w, h + 3)
    ero = lambda a, n: a if n == 0 else ero(a & np.roll(a, 1, 0) & np.roll(a, -1, 0) & np.roll(a, 1, 1) & np.roll(a, -1, 1), n - 1)
    dil = lambda a, n: a if n == 0 else dil(a | np.roll(a, 1, 0) | np.roll(a, -1, 0) | np.roll(a, 1, 1) | np.roll(a, -1, 1), n - 1)
    rim = dil(m, 3); q.a[3:][rim] = (18, 13, 22, 255); q.a[:h][rim] = (18, 13, 22, 255); d = dil(m, 1); q.a[1:h + 1][d] = (122, 44, 26, 255); q.a[2:h + 2][m] = np.where(True, (90, 28, 22, 255), 0)
    r = np.random.default_rng(3); body = np.array([(255, 240, 171), (246, 206, 92), (240, 176, 48), (222, 138, 36), (190, 100, 34)])
    for y in range(h):
        t = (y - 7) / (h - 14)
        for x in range(w):
            if m[y, x]: c = body[int(np.clip(t * 4.2 + ((x + y) % 2) * .35, 0, 4))]; q.a[y, x] = (*c, 255)
    e1 = ero(m, 1); q.a[:h][m & ~np.roll(m, 1, 0)] = (255, 252, 226, 255); q.a[:h][m & ~e1 & np.roll(m, 1, 0) & ~np.roll(m, -1, 0)] = (138, 62, 26, 255)
    for _ in range(34):
        x, y = r.integers(8, w - 8), r.integers(8, h - 8); n = r.integers(2, 6)
        for i in range(n):
            if e1[min(h - 1, y + i // 2), min(w - 1, x + i)]: q.a[min(h - 1, y + i // 2), min(w - 1, x + i)] = (168, 88, 30, 255)
    SPR[name] = q


logo('DR', 'logo0', 56); logo('LL', 'logo1', 56); logo('The', 'logo2', 24)
display_font(2, 17, 1, DISPLAY + ''.join(c for c in chars if '가' <= c <= '힣'))
display_font(3, 30, 2)

# ---- pack
items = [('s', n, q) for n, q in SPR.items()] + [('g', i, g[2]) for i, g in enumerate(glyphs) if g[2]]
items.sort(key=lambda t: (-t[2].h, -t[2].w)); W = 1024; H = 1024; atlas = np.zeros((2048, W, 4), np.uint8); x = y = 1; rh = 0; pos = {}
for kind, key, q in items:
    if x + q.w + 1 > W: x = 1; y += rh + 1; rh = 0
    atlas[y:y + q.h, x:x + q.w] = q.a; pos[(kind, key)] = (x, y); x += q.w + 1; rh = max(rh, q.h)
used = y + rh + 1; H = 512 if used <= 512 else 1024 if used <= 1024 else 2048
os.makedirs(ROOT + '/dist', exist_ok=True)
Image.fromarray(atlas[:H], 'RGBA').save(ROOT + '/dist/atlas.png', optimize=True)
spr = {n: [*pos[('s', n)], q.w, q.h] for n, q in SPR.items()}
fonts = [dict(h=h, g={}) for h in (12, 15, 19, 34)]
for i, (f, ch, q, ox, oy, adv) in enumerate(glyphs):
    fonts[f]['g'][ch] = [*(pos[('g', i)] if q else (0, 0)), q.w if q else 0, q.h if q else 0, int(ox), int(oy), int(adv)]
js = 'const ATLAS=' + json.dumps(dict(w=W, h=H, spr=spr, fonts=fonts), ensure_ascii=False, separators=(',', ':')) + ';\n'
open(ROOT + '/dist/atlas.js', 'w', encoding='utf8').write(js)


def lua(v):
    if isinstance(v, dict): return '{' + ','.join('[' + json.dumps(k, ensure_ascii=False) + ']=' + lua(x) for k, x in v.items()) + '}'
    if isinstance(v, (list, tuple)): return '{' + ','.join(lua(x) for x in v) + '}'
    return json.dumps(v, ensure_ascii=False)


open(ROOT + '/dist/atlas.lua', 'w', encoding='utf8').write('return ' + lua(dict(w=W, h=H, spr=spr, fonts=fonts)) + '\n')
if __name__ == '__main__': print('sprites', len(spr), 'glyphs', len(glyphs), 'used', used, 'png', os.path.getsize(ROOT + '/dist/atlas.png'))
