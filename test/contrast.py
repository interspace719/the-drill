"""배가 눈에 띄는지 재기. 지층마다 땅 무늬의 복잡함과, 배와 땅의 색 차이를 숫자로 보여 준다."""
import os, numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = np.asarray(Image.open(R + '/dist/ground.png').convert('RGB')).astype(float)
AMB = [[.80, .74, .76], [.66, .76, .70], [.68, .72, .84], [.90, .83, .76], [.46, .36, .40], [.74, .76, .82]]
import re
s = open(R + '/src/fly.ts', encoding='utf8').read(); m = re.search(r'const AMB: number\[\]\[\] = (\[\[.*?\]\]);', s)
if m: AMB = eval(m.group(1))
N = ['마을 천장', '버섯 늪', '버려진 갱도', '뼈 지층', '불의 강', '콘크리트']; tile = lambda i: G[i // 5 * 256:i // 5 * 256 + 256, i % 5 * 216:i % 5 * 216 + 216]
lum = lambda a: a @ [.299, .587, .114]
ship = np.array([[242, 205, 99], [219, 165, 58], [192, 201, 205], [98, 107, 124], [84, 196, 179], [191, 97, 48]], float)      # 몸통, 드릴, 창문
def lab(c):
    c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92) @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / [.9505, 1, 1.089]; f = np.where(c > .008856, np.cbrt(c), 7.787 * c + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
if __name__ == '__main__':
    print('지층          밝기  무늬 복잡함  배와 색 차이')
    for k in range(6):
        t = tile(k) * np.array(AMB[k]); l = lum(t); gy, gx = np.gradient(l); e = np.hypot(gx, gy).mean(); d = np.linalg.norm(lab(ship)[:, None] - lab(t.reshape(-1, 3)[::37])[None], axis=-1).mean()
        extra = ''
        if k in (2, 5): c = lum(tile(6 if k == 2 else 7) * np.array(AMB[k])); gy, gx = np.gradient(c); extra = f'   (금 간 자리 {np.hypot(gx, gy).mean():.1f})'
        print(f'{N[k]:<8}\t{l.mean():5.0f}\t{e:6.1f}\t{d:8.0f}{extra}')
