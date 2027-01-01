"""배경 음악. 가단조, 120 박, 32 마디가 끊김 없이 돈다. 세 겹을 같이 틀고 장면에 따라 켜고 끈다.
0 바탕(베이스, 화음, 마림바 가락)  1 달리기(북, 가락 덧칠)  2 부스트(빠른 아르페지오, 심벌)"""
import numpy as np, os, subprocess, sys
from scipy import signal as sg
from scipy.io import wavfile
SR = 32000; BPM = 120; E8 = 60 / BPM / 2; BAR = E8 * 8; N = 32; L = int(round(N * BAR * SR)); R = np.random.default_rng(11)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def hz(n): return 440 * 2 ** ((KEY[n[0]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def flt(x, f, kind='lowpass', o=2): return sg.sosfilt(sg.butter(o, f, kind, fs=SR, output='sos'), x)
class Stem:
    """끝을 넘은 소리는 앞으로 돌아와 이어진다."""
    def __init__(s): s.a = np.zeros((L, 2))
    def add(s, x, t, v=1, pan=0):
        i = np.arange(len(x)) + int(round(t * SR)); i %= L; np.add.at(s.a[:, 0], i, x * v * np.cos((pan + 1) * np.pi / 4)); np.add.at(s.a[:, 1], i, x * v * np.sin((pan + 1) * np.pi / 4))
def env(d, a, k): t = T(d); return np.minimum(1, t / a) * np.exp(-t * k) * np.minimum(1, (d - t) / .02)
def marimba(f, d=.7): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .32 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22) + .10 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 50)) * np.minimum(1, t / .003)
def pluck(f, d=.34): t = T(d); return flt(sg.square(2 * np.pi * f * t, .30) * .5 + .5 * sg.sawtooth(2 * np.pi * f * 1.003 * t, .5), min(5200, f * 5)) * env(d, .004, 9)
def whistle(f, d): t = T(d); vib = 1 + .005 * np.sin(2 * np.pi * 5.3 * t) * np.minimum(1, t * 4); p = 2 * np.pi * np.cumsum(f * vib) / SR; return (np.sin(p) + .18 * np.sin(2 * p) + .05 * np.sin(3 * p)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .07)
def bass(f, d): t = T(d); return np.tanh((np.sin(2 * np.pi * f * t) + .45 * sg.sawtooth(2 * np.pi * f * t, .5) + .18 * np.sin(4 * np.pi * f * t)) * 1.3) * np.minimum(1, t / .006) * np.exp(-t * 2.6) * np.minimum(1, (d - t) / .03)
def bell(f, d=1.4): t = T(d); return sum(np.sin(2 * np.pi * f * q * t) * np.exp(-t * k) * v for q, k, v in ((1, 3, 1), (2.0, 5, .35), (3.01, 8, .18))) * np.minimum(1, t / .004)
def pad(fs, d):
    t = T(d); x = sum(sg.sawtooth(2 * np.pi * f * c * t + i, .5) for i, f in enumerate(fs) for c in (.997, 1.003)); return flt(x, 900) * np.minimum(1, t / .25) * np.minimum(1, (d - t) / .3) / len(fs)
def kick(): t = T(.30); return np.tanh(np.sin(2 * np.pi * np.cumsum(46 + 110 * np.exp(-t * 34)) / SR) * np.exp(-t * 11) * 1.6) + flt(R.normal(0, 1, len(t)), 2500, 'highpass') * np.exp(-t * 300) * .12
def snare(): t = T(.2); return flt(R.normal(0, 1, len(t)), [900, 6500], 'bandpass') * np.exp(-t * 24) * .9 + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 26) * .55
def hat(k=70): t = T(.12); return flt(R.normal(0, 1, len(t)), 6500, 'highpass') * np.exp(-t * k)
def pick(): t = T(.14); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((1318, 34), (2093, 46), (3520, 60))) * .5      # 곡괭이 소리
def crash(): t = T(1.8); return flt(R.normal(0, 1, len(t)), 3800, 'highpass') * np.exp(-t * 2.6)
def sw(i): return i * E8 + (E8 * .10 if i % 2 else 0)      # 살짝 튕기는 박

CH = dict(Am=('A2', ('A3', 'C4', 'E4', 'G4')), F=('F2', ('A3', 'C4', 'F4')), C=('C3', ('G3', 'C4', 'E4')), G=('G2', ('G3', 'B3', 'D4')), Em=('E2', ('G3', 'B3', 'E4')))
PROG = ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'Am'] * 2 + ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'Em'] + ['Am', 'Am', 'F', 'F', 'C', 'G', 'Am', 'Em']
# 가락: 8분음표 여덟 개씩. '-' 는 이어짐, '.' 은 쉼
HOOK = '''A4 C5 E5 . D5 C5 . A4 | C5 . A4 . C5 D5 . . | E5 . G5 . E5 D5 C5 . | D5 . B4 . G4 . . .
A4 C5 E5 . D5 C5 . A4 | C5 . A4 . C5 F5 . E5 | D5 . D5 E5 D5 . B4 . | A4 . . . . . . .'''
LIFT = '''A5 - - G5 F5 - E5 - | D5 - - E5 D5 - B4 - | G5 - - E5 D5 - B4 - | C5 - D5 - E5 - - -
A5 - - G5 F5 - E5 - | D5 - E5 - G5 - - - | E5 - D5 C5 G4 - C5 - | B4 - D5 - E5 - - -'''
REST = '''A4 C5 E5 . . . . . | . . . . D5 C5 . A4 | A4 C5 F5 . . . . . | . . . . E5 D5 . C5
E5 . G5 . . . . . | D5 . B4 . . . . . | A4 C5 E5 . D5 C5 . A4 | B4 . D5 . E5 . . .'''
def notes(txt, bar0):
    k = [w for w in txt.split() if w != '|']; assert len(k) % 8 == 0, len(k)
    for i, n in enumerate(k):
        if n in '-.': continue
        ln = 1
        while i + ln < len(k) and k[i + ln] == '-': ln += 1
        yield bar0 * BAR + sw(i), n, ln
up = lambda n, o=1: n[:-1] + str(int(n[-1]) + o)
A, B, C = Stem(), Stem(), Stem(); K, SN, PK = kick(), snare(), pick()
for b, c in enumerate(PROG):
    t0 = b * BAR; root, ch = CH[c]; f = hz(root); rest = b >= 24; lift = 16 <= b < 24
    for i, ln, m in ((0, 2, 1), (3, 1, 1), (4, 1, 2), (6, 2, 1.5 if c != 'Em' else 1)) if not rest else ((0, 3, 1), (4, 2, 1.5)): A.add(bass(f * m / (1 if f < 120 else 2), ln * E8 * .95), t0 + sw(i), .40)
    A.add(pad([hz(n) for n in ch], BAR + .25), t0, .15, -.25); A.add(pad([hz(n) * 1.004 for n in ch], BAR + .25), t0, .13, .3)
    for i in (2, 5): A.add(sum(marimba(hz(n), .3) for n in ch), t0 + sw(i), .055, .4)                       # 엇박 화음
    for i in range(8): A.add(hat(110), t0 + sw(i), .035 if i % 2 else .055, .35)
    if b % 2: A.add(PK, t0 + sw(7), .10, -.5)
    A.add(PK, t0 + sw(3), .07, .5)
    # 달리기
    for i in (0, 4): B.add(K, t0 + sw(i), .62)
    if b % 2: B.add(K, t0 + sw(7), .42)
    else: B.add(K, t0 + sw(3), .40)
    for i in (2, 6): B.add(SN, t0 + sw(i), .30, .05)
    if b % 8 == 7:
        for i, v in ((5, .14), (6.5, .18), (7, .22), (7.5, .28)): B.add(SN, t0 + i * E8, v, -.1)
    for i in range(16): B.add(hat(95 if i % 4 != 2 else 32), t0 + i * E8 / 2, (.10, .045, .13, .05)[i % 4], -.3)
    for i in range(8): B.add(bass(f * (2 if i % 2 else 1) / (1 if f < 120 else 2), E8 * .7), t0 + sw(i), .17)
    # 부스트
    ar = [hz(n) * 2 for n in ch]; ar = ar + [ar[0] * 2] + ar[1:][::-1]
    for i in range(16): C.add(pluck(ar[i % len(ar)], .22), t0 + i * E8 / 2, .15 if i % 4 else .2, .55 * np.sin(i * 1.1))
    for i in range(4): C.add(K, t0 + sw(i * 2), .34); C.add(hat(26), t0 + sw(i * 2 + 1), .16, .25)
    if b % 4 == 0: C.add(crash(), t0, .15, .2)
for txt, b0, v in ((HOOK, 0, .36), (HOOK, 8, .36), (LIFT, 16, .22), (REST, 24, .34)):
    for t, n, ln in notes(txt, b0): A.add(marimba(hz(n)), t, v, -.12); A.add(marimba(hz(up(n)), .4), t + .004, v * .18, .2)
for t, n, ln in notes(LIFT, 16): A.add(whistle(hz(n), ln * E8 * .96), t, .10, .15); A.add(whistle(hz(n), ln * E8 * .9), t + E8 * 1.5, .028, -.5)
for t, n, ln in notes(HOOK, 8): B.add(pluck(hz(n), .26), t, .17, .3); B.add(pluck(hz(n), .22), t + E8 * 1.5, .05, -.5)
for t, n, ln in notes(LIFT, 16): B.add(pluck(hz(n), .3), t, .14, -.3)
for t, n, ln in notes(HOOK, 0): B.add(pluck(hz(n, ), .2), t, .09, .3)
for b in range(24, 32, 2): A.add(bell(hz(('E5', 'C5', 'G5', 'B4')[(b - 24) // 2]) * 2), b * BAR + sw(4), .07, .45); A.add(bell(hz(('G5', 'A5', 'D5', 'E5')[(b - 24) // 2]) * 2), b * BAR + sw(6), .05, -.45)
for t, n, ln in list(notes(HOOK, 0)) + list(notes(HOOK, 8)) + list(notes(LIFT, 16)) + list(notes(REST, 24)): C.add(pluck(hz(up(n)), .24), t, .11, -.15)

def finish(x, peak, top):
    w = np.vstack([x[-SR:], x, x[:SR]]); y = np.stack([flt(flt(w[:, i], 34, 'highpass'), top) for i in (0, 1)], 1)
    n = R.normal(0, 1, (int(.5 * SR), 2)) * np.exp(-T(.5) * 11)[:, None]; n = np.stack([flt(n[:, i], 2600) for i in (0, 1)], 1); n /= np.sqrt((n ** 2).sum(0)); y = y + .10 * np.stack([sg.fftconvolve(y[:, i], n[:, i])[:len(y)] for i in (0, 1)], 1)
    return np.tanh(y[SR:-SR] * peak)
os.makedirs(ROOT + '/audio/music', exist_ok=True); st = [finish(A.a, 1.15, 7000), finish(B.a, 1.0, 9500), finish(C.a, .95, 10000)]; S2 = SR // 2
for i, x in enumerate(st):
    y = np.vstack([x[-S2:], x, x[:SR]])            # 앞 0.5초, 뒤 1초를 덧대서 mp3 여백과 상관없이 이어진다
    wavfile.write(f'/tmp/m{i}.wav', SR, (np.clip(y, -1, 1) * 32000).astype(np.int16)); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/tmp/m{i}.wav', '-c:a', 'libmp3lame', '-b:a', '80k', '-joint_stereo', '1', f'{ROOT}/audio/music/m{i}.mp3'], check=True)
    print(i, 'rms', round(float(np.sqrt((x ** 2).mean())), 3), 'peak', round(float(np.abs(x).max()), 2), os.path.getsize(f'{ROOT}/audio/music/m{i}.mp3') // 1024, 'KB')
a = st[0] * .9 + st[1] * .8 + st[2] * .7; print('길이', L / SR, '합친 최고', np.abs(a).max())
wavfile.write('/tmp/mix.wav', SR, (np.clip(np.vstack([st[0], st[0] * .9 + st[1] * .8, a]) * .7, -1, 1) * 32000).astype(np.int16))
