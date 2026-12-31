"""실행 파일 아이콘. 둥근 흙 배경에 드릴선 하나. 크기마다 따로 그려서 작아도 뭉개지지 않게 한다."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, math
from PIL import Image
import bake
from round import hx

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ship(small):
    """불꽃까지 붙인 배 한 장"""
    p = 's_' if small else ''; c = (60, 90) if small else (100, 150); o = (30, 40) if small else (50, 64); im = Image.new('RGBA', c)
    j = bake.SPR['jetA0']; j = j.resize((int(j.width * .62), int(j.height * .50)), 0) if small else j; im.alpha_composite(j, (o[0] - j.width // 2, o[1] + (25 if small else 42)))
    for n in ('bodyA', 'tipA2', 'winA'): a = bake.ANCH[p + n]; im.alpha_composite(bake.SPR[p + n], (round(o[0] + a[0]), round(o[1] + a[1])))
    return im.crop(im.getbbox())


def icon(n):
    """n x n 도트. 안쪽 도트로 그린 뒤 정수배로만 키운다"""
    base = {16: 16, 24: 24, 32: 32, 48: 48, 64: 64, 128: 64, 256: 128}[n]; k = n // base; Y, X = np.mgrid[0:base, 0:base] + .5; r = base * .22; dx = np.maximum(np.maximum(r - X, X - (base - r)), 0); dy = np.maximum(np.maximum(r - Y, Y - (base - r)), 0); ins = np.hypot(dx, dy) < r
    g = np.asarray(bake.GROUND['s0'].convert('RGB'))[40:40 + base, 30:30 + base].astype(float); d = np.hypot(X - base * .5, Y - base * .46) / base; g = g * (1.65 - 1.5 * d)[..., None]
    u = np.abs(X - base * .5) / base; top = .40 + 2.6 * u ** 2; w = .225 + .012 * np.sin(Y / base * 21) ; low = (u < w) & (Y / base > top); g[low] = g[low] * .36; ring = (np.abs(u - w) < .9 / base) & (Y / base > top); g[ring] = np.clip(g[ring] * 1.9 + 16, 0, 235)
    edge = ins & ((dx > 0) & (dy > 0) & (np.hypot(dx, dy) > r - 1.05) | (X < 1.05) | (Y < 1.05) | (X > base - 1.05) | (Y > base - 1.05)); g[edge] = hx('#120d16'); a = np.zeros((base, base, 4), np.uint8); a[..., :3] = np.clip(g, 0, 255); a[..., 3] = ins * 255; im = Image.fromarray(a, 'RGBA')
    s = ship(False); h = 116
    if base < 128: s = s.crop((0, 0, s.width, 88 if base >= 64 else 82)); h = base - (3 if base >= 48 else 1)      # 작은 크기는 드릴과 창문만 크게
    f = h / s.height; s = s.resize((max(1, round(s.width * f)), h), Image.LANCZOS if f < .95 else 0); q = np.array(s); q[..., 3] = np.where(q[..., 3] > 110, 255, 0); s = Image.fromarray(q)
    im.alpha_composite(s, ((base - s.width) // 2, (base - s.height) // 2 if base >= 128 else base - s.height)); im2 = np.array(im); im2[~ins] = 0; im = Image.fromarray(im2); return im.resize((n, n), 0) if k > 1 else im


if __name__ == '__main__':
    S = (256, 128, 64, 48, 32, 24, 16); ims = [icon(n) for n in S]; ims[0].save(R + '/love/icon.ico', format='ICO', sizes=[(n, n) for n in S], append_images=ims[1:]); ims[0].save(R + '/love/icon.png')
    o = Image.new('RGBA', (640, 270), (40, 90, 140, 255)); x = 6
    for im in ims: o.alpha_composite(im, (x, 6)); x += im.width + 8
    o.save('preview/icon.png')
