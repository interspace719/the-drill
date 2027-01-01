"""All sound effects, synthesised. Layers: a click for the attack, a body with weight, grit on top, a short room."""
import numpy as np, os
from scipy import signal as sg
from scipy.io import wavfile
SR = 32000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wav'); os.makedirs(OUT, exist_ok=True); R = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def nz(d): return R.normal(0, 1, int(d * SR))
def bp(x, lo, hi, o=2): return sg.sosfilt(sg.butter(o, [lo, min(hi, SR * .48)], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'highpass', fs=SR, output='sos'), x)
def ex(d, k): return np.exp(-T(d) * k)
def swp(d, f0, f1, k=8): t = T(d); f = f1 + (f0 - f1) * np.exp(-t * k); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def mix(*a):
    n = max(len(x) + int(o * SR) for x, o in a); y = np.zeros(n)
    for x, o in a: i = int(o * SR); y[i:i + len(x)] += x
    return y
def metal(d, f, k, ratios=(1, 2.76, 5.4, 8.93, 11.3), seed=1): t = T(d); r = np.random.default_rng(seed); return sum(np.sin(2 * np.pi * f * q * t + r.uniform(0, 6)) * np.exp(-t * k * (1 + i * .7)) / (1 + i * .6) for i, q in enumerate(ratios))
def room(x, d=.35, wet=.18, bright=3500): n = nz(d) * ex(d, 7 / d); n = lp(hp(n, 150), bright); n /= np.sqrt(np.sum(n ** 2)); return mix((x, 0), (sg.fftconvolve(x, n) * wet, .008))
def sat(x, g): return np.tanh(x * g)
def crackle(d, rate, lo, hi, k=0): n = int(d * SR); y = np.zeros(n); idx = R.integers(0, n, int(rate * d)); y[idx] = R.normal(0, 1, len(idx)); y = bp(y, lo, hi) * 8; return y * ex(d, k)
def save(name, x, peak=.9, fade=.01):
    x = np.asarray(x, float); x = hp(x, 28); f = int(fade * SR); x[-f:] *= np.linspace(1, 0, f); x = x / np.max(np.abs(x)) * peak; wavfile.write(f'{OUT}/{name}.wav', SR, (x * 32767).astype(np.int16))
def loop(name, x, peak=.8): f = int(.08 * SR); y = x[f:].copy(); y[-f:] = y[-f:] * np.linspace(1, 0, f) ** .5 + x[:f] * np.linspace(0, 1, f) ** .5; y = y / np.max(np.abs(y)) * peak; wavfile.write(f'{OUT}/{name}.wav', SR, (y * 32767).astype(np.int16))

# --- ground
for i in range(3): save(f'rock{i}', room(mix((sat(bp(nz(.16), 250 + i * 60, 2600) * ex(.16, 30), 1.6), 0), (swp(.16, 210 - i * 25, 62, 30) * ex(.16, 22) * 1.1, 0), (crackle(.24, 260, 900, 7000, 12) * .55, .015), (hp(nz(.01), 2500) * .8, 0)), .2, .12))
save('hard', room(mix((sat(bp(nz(.2), 180, 3400) * ex(.2, 20), 2), 0), (swp(.3, 170, 44, 18) * ex(.3, 12) * 1.4, 0), (metal(.4, 410, 13) * .30, 0), (crackle(.35, 320, 1200, 9000, 9) * .5, .02)), .35, .2))
save('bomb', room(mix((sat(lp(nz(.7), 900) * ex(.7, 6), 3) * 1.1, 0), (swp(.7, 150, 28, 9) * ex(.7, 5) * 1.6, 0), (crackle(.7, 420, 600, 7000, 5) * .5, .05), (hp(nz(.02), 1800), 0)), .6, .22, 2500))
for i in range(2): save(f'crush{i}', room(mix((sat(bp(nz(.13), 350, 1900) * ex(.13, 26), 2.2), 0), (bp(nz(.18), 120, 700) * ex(.18, 20) * (1 + .7 * np.sin(2 * np.pi * (46 + i * 9) * T(.18))), .012), (swp(.16, 260, 70, 26) * ex(.16, 18), 0), (crackle(.2, 480, 1500, 6500, 16) * .7, .01)), .18, .1))
# --- treasure
save('ore', room(mix((metal(.42, 1180, 11, (1, 1.51, 2.42, 3.9)) * .7, 0), (np.sin(2 * np.pi * 1760 * T(.3)) * ex(.3, 14) * .5, .03), (hp(nz(.012), 3500) * .5, 0)), .25, .12, 8000), .7)
save('gem', room(mix((metal(.6, 1568, 7, (1, 1.5, 2.0, 3.01)) * .6, 0), (np.sin(2 * np.pi * 2349 * T(.5)) * ex(.5, 8) * .5, .06), (np.sin(2 * np.pi * 3136 * T(.4)) * ex(.4, 9) * .35, .12)), .4, .2, 9000), .7)
save('coin', mix((metal(.16, 2093, 26, (1, 1.5, 2.7)), 0), (np.sin(2 * np.pi * 3136 * T(.14)) * ex(.14, 26) * .6, .035)), .6)
save('crate', room(mix((bp(nz(.12), 300, 2200) * ex(.12, 26) * 1.4, 0), (metal(.5, 523, 7, (1, 1.5, 2, 3)) * .5, .06), (metal(.5, 784, 7, (1, 1.5, 2)) * .5, .14), (metal(.6, 1047, 6, (1, 1.5, 2)) * .5, .22)), .35, .16, 7000))
# --- doors
save('clang', room(mix((metal(.7, 196, 7) * .9, 0), (metal(.5, 311, 10, seed=4) * .5, 0), (sat(bp(nz(.06), 300, 5000) * ex(.06, 50), 2), 0), (swp(.22, 160, 52, 20) * ex(.22, 14), 0)), .5, .25, 4500))
g = mix((sat(lp(nz(1.5), 1400) * ex(1.5, 3.2), 3), 0), (swp(1.4, 130, 24, 5) * ex(1.4, 2.8) * 1.9, 0), (metal(1.5, 98, 3.2) * .55, 0), (metal(1.1, 233, 5, seed=9) * .35, .05), (crackle(1.3, 520, 500, 8000, 2.6) * .7, .06), (hp(nz(.03), 1500) * 1.2, 0), (bp(nz(.8), 700, 2600) * ex(.8, 5) * np.sin(2 * np.pi * 31 * T(.8)) * .6, .12)); save('gate', room(sat(g * .6, 1.4), 1.1, .3, 3200), .98, .1)
t = T(1.28); a = nz(1.28); loop('grind', sat((bp(a, 900, 3800) * .7 + bp(a, 200, 700)) * (1 + .7 * sg.sawtooth(2 * np.pi * 31.25 * t)) * .7 + .35 * sg.sawtooth(2 * np.pi * 93.75 * t) * (1 + .4 * np.sin(2 * np.pi * 12.5 * t)), 1.5))
# --- ship
a = nz(1.28); loop('drill', sat((bp(a, 160, 1300) * .9) * (1 + .55 * np.sin(2 * np.pi * 43.75 * t)) + .5 * lp(sg.sawtooth(2 * np.pi * 62.5 * t) + .6 * sg.sawtooth(2 * np.pi * 93.75 * t), 620), 1.2))
loop('jet', lp(nz(1.28), 480, 3) * (1 + .25 * np.sin(2 * np.pi * 15.625 * t)) + .25 * bp(nz(1.28), 900, 2600)); loop('wind', bp(nz(1.28), 260, 1100) * (1 + .3 * np.sin(2 * np.pi * 3.125 * t)))
d = 1.3; save('launch', room(mix((sat(lp(nz(d), 1100) * np.minimum(1, T(d) * 14) * ex(d, 2.6), 2.4), 0), (swp(d, 90, 34, 2.5) * ex(d, 2.6) * 1.5, 0), (bp(nz(d), 1200, 5200) * np.minimum(1, T(d) * 5) * ex(d, 4) * .5, 0)), .7, .16, 3000), .95, .1)
save('overS', room(mix((sat(lp(nz(1.1), 1700) * ex(1.1, 3.6), 3), .03), (swp(1.0, 210, 32, 6) * ex(1.0, 3.6) * 1.9, .03), (swp(.5, 330, 1320, 6) * ex(.5, 5) * .35, 0), (metal(1.0, 392, 4, (1, 1.5, 2, 3, 4)) * .55, .03), (metal(.9, 587, 4, (1, 1.5, 2, 3)) * .4, .10), (hp(nz(.02), 1500) * 1.3, .03)), .8, .24, 5000), .98, .1)
save('overA', room(mix((sat(lp(nz(.7), 1300) * ex(.7, 6), 2.6), 0), (swp(.6, 180, 40, 9) * ex(.6, 6) * 1.5, 0), (metal(.5, 392, 8, (1, 1.5, 2)) * .35, 0)), .45, .18)); save('overB', mix((bp(nz(.35), 200, 900) * ex(.35, 9), 0), (swp(.4, 190, 60, 6) * ex(.4, 7), 0), (bp(nz(.3), 1500, 4000) * ex(.3, 14) * .4, .05)), .7)
save('heart', mix((swp(.18, 95, 44, 24) * ex(.18, 16), 0), (swp(.18, 80, 40, 24) * ex(.18, 18) * .75, .14)), .95)
d = .7; save('out', mix((sum(bp(nz(.09), 200, 1300) * ex(.09, 34) for _ in range(1)), 0), (bp(nz(.09), 180, 1000) * ex(.09, 34) * .8, .13), (bp(nz(.09), 150, 800) * ex(.09, 34) * .55, .28), (lp(sg.sawtooth(2 * np.pi * np.cumsum(120 * np.exp(-T(d) * 3)) / SR), 500) * ex(d, 4) * .7, 0)), .8)
save('land', room(mix((sat(lp(nz(.5), 700) * ex(.5, 9), 3), 0), (swp(.5, 120, 30, 13) * ex(.5, 7) * 1.9, 0), (metal(.6, 147, 8) * .5, .01), (crackle(.6, 260, 500, 5000, 6) * .5, .05)), .5, .2, 2500))
# --- workshop
save('tick', mix((bp(nz(.02), 1500, 6000) * ex(.02, 240), 0), (np.sin(2 * np.pi * 1400 * T(.035)) * ex(.035, 120) * .6, 0)), .6); save('pick', mix((bp(nz(.03), 700, 4000) * ex(.03, 130), 0), (swp(.07, 420, 760, 40) * ex(.07, 45) * .6, 0)), .6); save('drop', mix((bp(nz(.05), 250, 2400) * ex(.05, 80), 0), (swp(.1, 260, 110, 40) * ex(.1, 34), 0), (metal(.16, 640, 34) * .3, 0)), .8)
save('rotate', mix(*[(bp(nz(.014), 1800, 5200) * ex(.014, 300), i * .026) for i in range(4)]), .55); save('buy', room(mix((bp(nz(.05), 300, 2800) * ex(.05, 70), 0), (metal(.3, 1319, 16, (1, 1.5, 2.6)) * .5, .02), (metal(.3, 1760, 16, (1, 1.5, 2.6)) * .5, .08)), .2, .1, 7000), .75); save('sell', mix((metal(.2, 1760, 20, (1, 1.5, 2.6)), 0), (metal(.2, 1319, 20, (1, 1.5, 2.6)), .06), (metal(.22, 988, 18, (1, 1.5, 2.6)), .12)), .65)
save('deny', mix((lp(sg.square(2 * np.pi * 128 * T(.09)), 900) * ex(.09, 14), 0), (lp(sg.square(2 * np.pi * 102 * T(.13)), 800) * ex(.13, 14), .1)), .55); save('roll', mix(*[(bp(nz(.03), 500 + i * 220, 3200 + i * 300) * ex(.03, 110), i * .032) for i in range(7)]), .65); save('weld', room(mix((bp(nz(.32), 2200, 9000) * ex(.32, 9) * (R.random(int(.32 * SR)) > .55), 0), (metal(.3, 520, 14) * .5, .02), (swp(.12, 200, 90, 30) * ex(.12, 24), 0)), .2, .1, 7000), .7)
save('lever', room(mix((sat(bp(nz(.05), 200, 3000) * ex(.05, 70), 2), 0), (metal(.4, 165, 12) * .7, .01), (swp(.2, 150, 55, 24) * ex(.2, 15), .01), (bp(nz(.04), 900, 4000) * ex(.04, 90) * .7, .09)), .3, .16)); save('merge', room(mix((swp(.25, 200, 900, 7) * ex(.25, 4) * .3, 0), *[(metal(.55, f, 6, (1, 1.5, 2, 3)) * .5, .12 + i * .055) for i, f in enumerate((523, 659, 784, 1047))], (sat(bp(nz(.09), 200, 2500) * ex(.09, 36), 2), .12), (swp(.2, 170, 55, 22) * ex(.2, 14) * 1.2, .12)), .4, .18, 7000))
save('add', mix((metal(.16, 523, 24, (1, 2, 3.01, 5.2)) * .9, 0), (bp(nz(.016), 900, 5000) * ex(.016, 200) * .8, 0), (swp(.05, 190, 100, 50) * ex(.05, 50) * .7, 0)), .75); save('mul', room(mix((sat(bp(nz(.09), 130, 2600) * ex(.09, 34), 2.6), 0), (swp(.35, 170, 42, 18) * ex(.35, 10) * 1.7, 0), (metal(.55, 262, 8) * .55, 0), (metal(.4, 392, 10, (1, 1.5, 2)) * .3, 0)), .4, .2, 4000)); save('slam', room(mix((sat(lp(nz(.4), 1500) * ex(.4, 11), 3), 0), (swp(.7, 150, 32, 12) * ex(.7, 5) * 2, 0), (metal(.9, 131, 5) * .7, 0), (metal(.7, 196, 6, (1, 1.5, 2, 3)) * .5, 0)), .7, .26, 3500), .97, .05)
save('open', room(mix((bp(nz(.3), 200, 1200) * np.minimum(1, T(.3) * 10) * ex(.3, 9), 0), (metal(.5, 330, 9) * .4, .16), (sat(bp(nz(.05), 200, 2000) * ex(.05, 60), 2) * .8, .16)), .4, .2)); save('relic', room(mix(*[(metal(.9, f, 4, (1, 1.5, 2, 3)) * .5, i * .07) for i, f in enumerate((392, 523, 659, 784, 1047))], (swp(.3, 140, 50, 18) * ex(.3, 10), 0)), .7, .26, 6000)); save('power', mix((lp(sg.sawtooth(2 * np.pi * np.cumsum(210 * np.exp(-T(1.0) * 2.4) + 28) / SR), 700) * ex(1.0, 2.6), 0), (sat(bp(nz(.05), 200, 2200) * ex(.05, 60), 2), 0)), .8)
# --- 타격감: 저음 쿵, 큰 바위 쩍, 수정 챙, 등급 등장, 연속 콤보
save('thud', mix((sat(swp(.42, 130, 34, 16) * ex(.42, 8), 2.2), 0), (sat(lp(nz(.08), 700) * ex(.08, 40), 2) * .5, 0)), .98)
save('shatter', room(mix((sat(bp(nz(.5), 200, 3200) * ex(.5, 9), 2.6), 0), (swp(.45, 190, 36, 14) * ex(.45, 7) * 1.7, 0), (crackle(.6, 520, 900, 8000, 6) * .9, .03), (hp(nz(.016), 2000) * 1.3, 0), (metal(.3, 330, 14) * .25, .01)), .4, .2, 4500), .98)
save('glass', room(mix(*[(metal(.9, f, 5, (1, 2.01, 3.9, 5.1)) * .45, i * .035) for i, f in enumerate((1047, 1319, 1568, 2093, 2637))], (crackle(.5, 300, 3000, 12000, 8) * .5, .02), (swp(.3, 150, 48, 16) * ex(.3, 10) * .9, 0)), .7, .28, 9000), .85)
save('comboA', room(mix(*[(metal(.5, f, 8, (1, 1.5, 2, 3)) * .5, i * .05) for i, f in enumerate((659, 880, 1319))], (sat(bp(nz(.06), 300, 3000) * ex(.06, 50), 2) * .6, 0)), .35, .18, 8000), .8)
save('comboB', room(mix(*[(metal(.8, f, 5, (1, 1.5, 2, 3)) * .5, i * .055) for i, f in enumerate((523, 659, 880, 1047, 1319, 1760))], (swp(.5, 160, 40, 12) * ex(.5, 7) * 1.5, 0), (hp(nz(.3), 4000) * ex(.3, 9) * .4, .2)), .6, .24, 8000), .9)
save('rareS', room(mix((bp(nz(.35), 800, 5000) * np.linspace(0, 1, int(.35 * SR)) ** 2 * .5, 0), *[(metal(1.0, f, 4, (1, 1.5, 2, 3)) * .5, .33 + i * .06) for i, f in enumerate((440, 659, 880, 1319))], (swp(.4, 150, 45, 14) * ex(.4, 8) * 1.3, .33)), .8, .26, 7000), .92)
d = .95; save('rise', mix((bp(nz(d), 400, 6000) * np.linspace(0, 1, int(d * SR)) ** 2, 0), (np.sin(2 * np.pi * np.cumsum(np.linspace(110, 440, int(d * SR))) / SR) * np.linspace(0, 1, int(d * SR)) ** 1.5 * .7, 0), *[(lp(nz(.05), 500) * ex(.05, 60) * (.3 + i * .05), i * .07) for i in range(13)]), .7)
save('legend', room(mix((sat(lp(nz(.9), 1700) * ex(.9, 4.5), 3), 0), (swp(1.1, 170, 30, 7) * ex(1.1, 3.4) * 2.2, 0), *[(metal(2.0, f, 2.4, (1, 1.5, 2, 3, 4)) * .55, i * .075) for i, f in enumerate((440, 523, 659, 880, 1047, 1319, 1760))], *[(metal(1.6, f, 2.6, (1, 2, 3)) * .5, .62) for f in (440, 659, 880, 1319)], (hp(nz(1.6), 5000) * ex(1.6, 2.6) * .3, .05)), 1.1, .3, 8000), .98, .1)
save('whoosh', mix((bp(nz(.5), 300, 3000) * np.sin(np.pi * np.linspace(0, 1, int(.5 * SR))) ** 2, 0), (swp(.5, 90, 300, 4) * np.sin(np.pi * np.linspace(0, 1, int(.5 * SR))) * .3, 0)), .8)
print(len(os.listdir(OUT)), sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) // 1024, 'KB')
