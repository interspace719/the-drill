"""배경 음악. 가단조, 100 박, 32 마디. 어둡고 묵직하게. 통통 튀는 타악기 가락은 쓰지 않는다.
낮은 베이스 반복 가락이 중심이고, 그 위에 낮은 현 소리가 길게 깔린다. 세 겹을 같이 틀고 장면에 따라 켠다.
0 바탕(낮은 화음, 부드러운 베이스, 낮은 현)  1 달리기(묵직한 북, 거친 베이스)  2 부스트(달리는 저음 신시사이저)"""
import numpy as np, os, subprocess
from scipy import signal as sg
from scipy.io import wavfile
SR = 32000; BPM = 100; E8 = 60 / BPM / 2; BAR = E8 * 8; N = 32; L = int(round(N * BAR * SR)); R = np.random.default_rng(5)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def hz(n): return 440 * 2 ** ((KEY[n[0]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def flt(x, f, kind='lowpass', o=2): return sg.sosfilt(sg.butter(o, f, kind, fs=SR, output='sos'), x)
def saw(p): return 2 * ((p / (2 * np.pi)) % 1) - 1
def edge(d, a, r): t = T(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
class Stem:
    """끝을 넘은 소리는 앞으로 돌아와 이어진다."""
    def __init__(s): s.a = np.zeros((L, 2))
    def add(s, x, t, v=1, pan=0):
        i = (np.arange(len(x)) + int(round(t * SR))) % L; np.add.at(s.a[:, 0], i, x * v * np.cos((pan + 1) * np.pi / 4)); np.add.at(s.a[:, 1], i, x * v * np.sin((pan + 1) * np.pi / 4))
def pad(fs, d, top):            # 낮고 흐린 화음. 천천히 부풀었다 가라앉는다
    t = T(d); x = sum(saw(2 * np.pi * f * c * t + i * 1.7) for i, f in enumerate(fs) for c in (.994, 1, 1.006)); return flt(flt(x, top), top * 1.4) * edge(d, .9, 1.0) / len(fs)
def sub(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .22 * np.sin(6 * np.pi * f * t)) * edge(d, .018, .07) * np.exp(-t * .9)
def grit(f, d, top=950):        # 거친 베이스
    t = T(d); x = saw(2 * np.pi * f * .996 * t) + saw(2 * np.pi * f * 1.004 * t + 1) + .6 * np.sign(np.sin(np.pi * f * 2 * t)); lo, hi = flt(x, 260), flt(x, top); k = np.exp(-t * 7); return np.tanh((lo * (1 - k) + hi * k) * 1.1) * edge(d, .010, .05)
def cello(f, d, f0=None):       # 낮은 현: 느리게 들어오고 앞 음에서 미끄러진다
    t = T(d); g = f + ((f0 or f) - f) * np.exp(-t * 16); v = 1 + .0055 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - .25) * 2.2, 0, 1); p = 2 * np.pi * np.cumsum(g * v) / SR
    x = saw(p) + .7 * saw(p * 1.003 + 1) + .5 * np.sin(p); return flt(flt(x, 1150), 1500) * edge(d, .09, .16)
def kick(): t = T(.5); return np.tanh(np.sin(2 * np.pi * np.cumsum(42 + 95 * np.exp(-t * 30)) / SR) * np.exp(-t * 7) * 2.1)
def snare(): t = T(.45); n = R.normal(0, 1, len(t)); return flt(n, [350, 3600], 'bandpass') * np.exp(-t * 13) * .9 + np.sin(2 * np.pi * np.cumsum(150 + 60 * np.exp(-t * 40)) / SR) * np.exp(-t * 15) * .9
def tom(f): t = T(.5); return np.sin(2 * np.pi * np.cumsum(f * (1 + .6 * np.exp(-t * 22))) / SR) * np.exp(-t * 8)
def hat(k): t = T(.16); return flt(R.normal(0, 1, len(t)), [4200, 9500], 'bandpass') * np.exp(-t * k)
def clank(): t = T(.5); return flt(sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (9 + i * 5)) for i, f in enumerate((147, 311, 466, 690))), 1500)     # 멀리서 쇠문 울리는 소리
def sw(i): return i * E8 + (E8 * .12 if i % 2 else 0)
CH = dict(Am=('A1', ('A2', 'E3', 'A3', 'C4')), F=('F1', ('F2', 'C3', 'A3', 'C4')), Dm=('D2', ('D3', 'F3', 'A3')), Em=('E1', ('E2', 'B2', 'G3', 'B3')))
PROG = ['Am', 'Am', 'F', 'Em', 'Am', 'Dm', 'F', 'Em'] * 2 + ['F', 'Em', 'Dm', 'Am', 'Dm', 'Am', 'Dm', 'Em'] + ['Am', 'Am', 'F', 'Em', 'Am', 'Dm', 'F', 'Em']
# 베이스 반복 가락: 으뜸음에서 몇 반음 위인지. 두 마디가 한 묶음
RIFF = ([(0, 2, 0), (3, 1, 0), (4, 1, 3), (6, 1, 0), (7, 1, -2)], [(0, 2, 0), (3, 1, 0), (4, 1, 5), (5, 1, 3), (7, 1, 0)])
RIFM = ([(0, 2, 0), (3, 1, 0), (4, 1, 7), (6, 1, 0), (7, 1, 0)], [(0, 2, 0), (3, 1, 0), (4, 1, 7), (6, 2, 0)])      # 가단조가 아닌 마디
LOW = '''A3 - - - C4 - B3 - | E3 - - - - - . . | A3 - - - C4 - D4 - | B3 - - - - - G3 -
A3 - - - C4 - E4 - | D4 - - - F4 - E4 - | C4 - - B3 A3 - C4 - | B3 - - - - - . .'''
LIFT = '''C4 - - D4 C4 - A3 - | B3 - - - G3 - - - | A3 - - C4 F4 - E4 - | E4 - - - C4 - A3 -
F4 - - E4 D4 - C4 - | E4 - - - C4 - A3 - | A3 - C4 - D4 - F4 - | E4 - - - B3 - - -'''
REST = '''A3 - - - - - - - | E3 - - - - - - - | F3 - - - - - A3 - | G3 - - - - - - -
A3 - - - - - C4 - | D4 - - - - - - - | C4 - - - A3 - - - | B3 - - - - - - -'''
def notes(txt, bar0):
    k = [w for w in txt.split() if w != '|']; assert len(k) == 64, len(k); last = None
    for i, n in enumerate(k):
        if n in '-.': continue
        ln = 1
        while i + ln < len(k) and k[i + ln] == '-': ln += 1
        yield bar0 * BAR + i * E8, n, ln, last; last = n
A, B, C = Stem(), Stem(), Stem(); K, SN = kick(), snare()
for b, c in enumerate(PROG):
    t0 = b * BAR; root, ch = CH[c]; f = hz(root); rest = b >= 24
    A.add(pad([hz(n) for n in ch], BAR + 1.0, 520), t0 - .25, .30, -.35); A.add(pad([hz(n) * 1.005 for n in ch], BAR + 1.0, 620), t0 - .2, .26, .4)
    rf = (RIFF if c == 'Am' else RIFM)[b % 2]
    for i, ln, s in (rf if not rest else [(0, 5, 0), (6, 2, 0)]): A.add(sub(f * 2 ** (s / 12), ln * E8 * .94), t0 + sw(i), .40)
    if b % 4 == 3: A.add(clank(), t0 + sw(6), .10, .6)
    for i in range(1, 8, 2): A.add(hat(60), t0 + sw(i), .018, .3)
    # 달리기: 반 박자로 느릿하고 무겁게
    for i, v in ((0, .80), (3, .50), (5, .55)) if b % 2 == 0 else ((0, .80), (2.5, .45), (5, .60), (7, .40)): B.add(K, t0 + sw(i) if i == int(i) else t0 + i * E8, v)
    B.add(SN, t0 + sw(4), .46, .04)
    for i in range(16): B.add(hat(70 if i % 4 != 2 else 24), t0 + i * E8 / 2 + (E8 * .06 if i % 2 else 0), (.07, .03, .085, .04)[i % 4], -.3)
    for i, ln, s in rf: B.add(grit(f * 2 * 2 ** (s / 12), ln * E8 * .86), t0 + sw(i), .20, 0)
    if b % 8 == 7:
        for i, q in ((5, 130), (6, 110), (6.5, 98), (7, 82), (7.5, 73)): B.add(tom(q), t0 + i * E8, .42, (i - 6) * .4)
    # 부스트: 저음이 계속 달린다
    for i in range(16): C.add(grit(f * 2 * (2 if i % 4 == 2 else 1), E8 * .46, 700 + 900 * ((b % 4) * 16 + i) / 64), t0 + i * E8 / 2, .20 if i % 4 else .10, .35 * (-1) ** i)
    for i in range(4): C.add(K, t0 + i * 2 * E8, .50); C.add(hat(22), t0 + (i * 2 + 1) * E8, .10, .25)
    if b % 4 == 3: n = R.normal(0, 1, int(BAR * SR)); u = np.linspace(0, 1, len(n)); C.add(flt(n, [600, 4500], 'bandpass') * u ** 2.5, t0, .16)
for txt, b0, v in ((LOW, 8, .17), (LIFT, 16, .18), (REST, 24, .15)):
    for t, n, ln, z in notes(txt, b0): d = ln * E8 + .1; A.add(cello(hz(n), d, hz(z) if z else None), t, v, -.15); A.add(cello(hz(n) / 2, d, hz(z) / 2 if z else None), t + .01, v * .55, .2)
for txt, b0, v in ((LOW, 0, .10), (LOW, 8, .12), (LIFT, 16, .14), (LOW, 24, .12)):
    for t, n, ln, z in notes(txt, b0): C.add(cello(hz(n), ln * E8 + .05, hz(z) if z else None), t, v, .3); C.add(grit(hz(n), ln * E8 * .9, 1500), t, v * .5, -.3)

def finish(x, g, top):
    w = np.vstack([x[-2 * SR:], x, x[:SR]]); y = np.stack([flt(flt(w[:, i], 32, 'highpass'), top) for i in (0, 1)], 1)
    n = R.normal(0, 1, (int(1.6 * SR), 2)) * np.exp(-T(1.6) * 3.4)[:, None]; n = np.stack([flt(flt(n[:, i], 1700), 160, 'highpass') for i in (0, 1)], 1); n /= np.sqrt((n ** 2).sum(0))      # 동굴 울림
    y = y + .17 * np.stack([sg.fftconvolve(y[:, i], n[:, i])[:len(y)] for i in (0, 1)], 1); return np.tanh(y[2 * SR:-SR] * g)
st = [finish(A.a, 1, 3600), finish(B.a, 1, 8000), finish(C.a, 1, 6500)]; S2 = SR // 2; os.makedirs(ROOT + '/audio/music', exist_ok=True)
for i, (x, want) in enumerate(zip(st, (.155, .135, .10))):
    x = x * want / np.sqrt((x ** 2).mean()); x = np.where(np.abs(x) > .7, np.sign(x) * (.7 + .28 * np.tanh((np.abs(x) - .7) / .28)), x); st[i] = x; y = np.vstack([x[-S2:], x, x[:SR]])            # 앞 0.5초, 뒤 1초를 덧대서 mp3 여백과 상관없이 이어진다
    wavfile.write(f'/tmp/m{i}.wav', SR, (np.clip(y, -1, 1) * 32000).astype(np.int16)); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/tmp/m{i}.wav', '-c:a', 'libmp3lame', '-b:a', '80k', '-joint_stereo', '1', f'{ROOT}/audio/music/m{i}.mp3'], check=True)
    print(i, 'rms', round(float(np.sqrt((x ** 2).mean())), 3), 'peak', round(float(np.abs(x).max()), 2), os.path.getsize(f'{ROOT}/audio/music/m{i}.mp3') // 1024, 'KB')
open(ROOT + '/audio/music/len.txt', 'w').write(str(L / SR)); print('길이', L / SR)
