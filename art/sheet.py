"""One page with the ship, what key items do to it, and the creatures."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from round import *
from PIL import ImageDraw, ImageFont
F = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../fonts/Galmuri11.ttf'), 12); FB = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../fonts/Galmuri11-Bold.ttf'), 12)
W, H = 320, 560; im = Image.new('RGBA', (W, H), (36, 25, 25, 255)); d = ImageDraw.Draw(im); d.fontmode = '1'
def t(s, x, y, f=F, c=(214, 196, 176, 255)): d.text((x - f.getlength(s) / 2, y), s, c, font=f)
t('배는 하나, 핵심 아이템마다 조금씩 변함', W / 2, 10, FB, (255, 240, 171, 255))
for i, (k, n) in enumerate((((), '기본'), (('fire',), '보일러'), (('volt',), '코일'), (('saw',), '옆 톱날'), (('curse',), '금 간 심장'), (('gold',), '황금 엔진'), (('saw', 'volt'), '톱날 + 코일'), (('fire', 'curse'), '보일러 + 심장'))):
    x, y = i % 4 * 78 + 4 - 8, 30 + i // 4 * 160; im.alpha_composite(ship(k, .3), (max(0, x), y)) if x >= 0 else im.alpha_composite(ship(k, .3).crop((-x, 0, 96, 150)), (0, y)); t(n, x + 48, y + 146)
t('땅속에 진짜 있을 법한 것들', W / 2, 356, FB, (255, 240, 171, 255))
for q, n, x, y in ((mole(), '두더지', 14, 376), (grub(), '굼벵이', 134, 384), (centi(), '지네', 208, 384), (olm(), '동굴도롱뇽', 14, 470)): im.alpha_composite(q, (x, y)); t(n, x + q.width / 2, 438 if y < 400 else 514)
w = worm(bez(((196, 100), (150, 96), (110, 10), (34, 52)), 60), 20, math.pi * .93, 16, 196, 100); im.alpha_composite(w, (124, 452)); t('데스웜', 154, 534)
im.resize((W * 4, H * 4), 0).convert('RGB').save('/home/claude/out/새 그림체 배와 괴물.png')
