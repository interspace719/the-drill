/* The DRILL - 화면 흐름: 제목, 이야기, 정산, 고르기, 끝, 등급 */
let SCR = 'title', HINTS = 0, DEMO = false, MUTED = false, TT = 0;
let RP = 0, BEST = 0, CLEARS = 0, RUNS = 0, OPENED = 0, SEEN = false;
const RANKS: string[] = ['고철', '구리', '강철', '은', '금', '백금', '지상'], RANKC: number[] = [0xa08a82, 0xd08a58, 0xaab6c4, 0xe4e8ea, 0xf5c042, 0x9ce0dc, 0xfff3b0];
const keys: { [k: string]: boolean } = {};
interface Line { s: string; v: string; c: number; }
const H0 = { lines: [] as Line[], n: 0, t: 0, picks: [] as string[], relics: 0, loot: false, crate: [] as string[], fromEnd: false, unlocked: '', dRP: 0, rp0: 0, best: false, m: 0 };

function loadSave(): void { const s = PF.load('gt1'); if (s === '') return; const a = s.split(','), g = (i: number): number => { if (i >= a.length) return 0; const v = Number(a[i]); return v === v ? v : 0; }; RP = g(0); BEST = g(1); CLEARS = g(2); RUNS = g(3); OPENED = g(4); SEEN = g(5) === 1; HINTS = g(6); MUTED = g(7) === 1; PF.mute(MUTED); }
function saveAll(): void { PF.save('gt1', [RP, BEST, CLEARS, RUNS, OPENED, SEEN ? 1 : 0, HINTS, MUTED ? 1 : 0].join(',')); }
function lockedNow(): string[] { const o: string[] = []; for (let i = OPENED; i < UNLOCKS.length; i++) o.push(UNLOCKS[i]); return o; }
function rankOf(p: number): number { return Math.min(RANKS.length - 1, Math.floor(p / 100)); }

function boot(): void { loadSave(); toTitle(); }
function toTitle(): void { const r = newRun(Math.floor(Math.random() * 1e9), []); DEMO = true; r.gateHp = 1; startFly(r, calc(r, true)); V.P = 1e15; V.peak = 1e15; const l: Look = { fire: false, volt: false, saw: false, curse: false, gold: false }; LOOK = l; SCR = 'title'; TT = 0; POPS = []; COINS = []; }
function startRun(): void { DEMO = false; RUNS++; R0 = newRun(Math.floor(Math.random() * 1e9) + RUNS, lockedNow()); RUNK = 0; POPS = []; COINS = []; H0.fromEnd = false; lookWas = ''; saveAll(); if (!SEEN) { SCR = 'intro'; TT = 0; still(); } else enterShop(); }
const STORY: string[] = ['지하 마을. 인구 43명. 하늘은 없다.', '천장 위에 뭐가 있냐고 물으면\n어른들은 밥이나 먹으라고 했다.', '밥은 먹었다.\n그래도 궁금했다.', '고철을 모아 배를 만들었다.\n앞에 드릴을 달았다.'];
let storyI = 0;

/* ---------- 발진이 끝난 뒤 ---------- */
function landed(): void {
  const s = R0; H0.lines = []; H0.n = 0; H0.t = 0; H0.crate = []; H0.relics = V.broke; H0.unlocked = ''; const d = depthOf(V.topY); s.bestM = Math.max(s.bestM, d); s.bestP = Math.max(s.bestP, C0.P); BEST = Math.max(BEST, d);
  H0.lines.push({ s: '올라간 높이', v: d + 'm', c: CREAM }); if (V.broke > 0) H0.lines.push({ s: '부순 문', v: V.broke + '개', c: GOLD }); H0.lines.push({ s: '벌어 온 돈', v: '+' + V.money, c: GOLD }); s.money += V.money;
  const it = interestOf(s), inc = settle(s, V.broke, C0.fx.income); H0.lines.push({ s: '마을 지원금', v: '+30', c: GOLD }); if (it > 0) H0.lines.push({ s: '이자', v: '+' + it, c: GOLD }); if (inc - 30 - it > 0) H0.lines.push({ s: '금고', v: '+' + (inc - 30 - it), c: GOLD }); H0.m = V.money + inc;
  while (OPENED < Math.min(UNLOCKS.length, s.gate)) { H0.unlocked = UNLOCKS[OPENED]; OPENED++; const i = s.locked.indexOf(H0.unlocked); if (i >= 0) s.locked.splice(i, 1); }
  for (let i = 0; i < V.crates; i++) { const id = lootFor(s, V.k)[0]; H0.crate.push(id); give(id); }
  RUNK = Math.min(5, s.gate) % 6; H0.loot = !s.over; SCR = 'haul'; saveAll();
}
function give(id: string): void { if (!gainPart(R0, id)) { const p = mkPart(R0, id, 1); if (!autoSpot(p)) R0.money += sellPrice(R0, p); } mergeAll(R0); }
function nextAfterHaul(): void {
  famTip = '';
  if (H0.relics > 0) { H0.relics--; H0.picks = relicsFor(R0); SCR = 'relic'; TT = 0; still(); sfx('open', 0.6, 1); return; }
  if (R0.over) { gameOver(false); return; }
  if (H0.loot) { H0.loot = false; H0.picks = lootFor(R0, V.k); SCR = 'loot'; TT = 0; still(); sfx('open', 0.6, 1.2); return; }
  enterShop();
}
function gameOver(won: boolean): void {
  const g = R0.gate, tier = rankOf(RP); H0.rp0 = RP; const base = [-14, 2, 14, 26, 40, 56, 90][Math.min(6, g)] - tier * 7 + Math.max(0, g - 6) * 15; H0.dRP = Math.max(-RP, tier === 0 ? Math.max(4, base) : base); RP += H0.dRP; if (won) CLEARS++; SCR = won ? 'end' : 'over'; TT = 0; still(); saveAll(); sfx(won ? 'open' : 'power', 0.9, 1);
}

/* ---------- 입력 ---------- */
let dnX = 0, dnY = 0, lastX = 0, down = false;
function onDown(x: number, y: number): void {
  down = true; dnX = x; dnY = y; lastX = x; const h = hotAt(x, y); press = h.substring(0, 1) === '!' ? '' : h; if (press !== '' && press !== 'cell') sfx('tick', 0.35, 1);
  if (SCR === 'shop') { if (press === '' || press === 'cell') { shopDown(x, y); if (press === '' && !D.on) { S.sel = 0; S.selShop = -1; famTip = ''; } } if (press.substring(0, 3) === 'fam') { famTip = press.substring(3); S.sel = 0; S.selShop = -1; } else famTip = ''; }
  else if (SCR === 'fly' && press === 'over') pressOver(); else if (SCR === 'ignite') IG.fast = 4;
}
function onMove(x: number, y: number): void { if (!down) return; if (SCR === 'shop') shopMove(x, y); else if (SCR === 'fly' && press !== 'over') { V.tx = clamp(V.tx + (x - lastX) * 1.4, 15, 201); if (HINTS === 2 && Math.abs(x - dnX) > 24) { HINTS = 3; saveAll(); } } lastX = x; }
function onUp(x: number, y: number): void {
  if (!down) return; down = false; const h = hotAt(x, y), id = press; press = '';
  if (SCR === 'shop' && D.on) { shopUp(x, y); return; }
  if (id !== '' && h === id) { tap(id, x, y); return; } if (id === '') tap('', x, y);
}
function onKey(k: string, dn: boolean): void { keys[k] = dn; if (!dn) return; if (k === 'space') { if (SCR === 'fly') pressOver(); else if (SCR === 'shop') shopTap('launch', 0, 0); else if (SCR === 'ignite') IG.fast = 4; else tap('', 0, 0); } if (k === 'r' && SCR === 'shop') { if (D.on && D.moved) { const d = PARTS[D.id]; if (d.w !== d.h) { D.rot = 1 - D.rot; sfx('rotate', 0.6, 1); shopMove(D.x, D.y); } } else rotateSel(); } }
function tap(id: string, x: number, y: number): void {
  if (id === 'mute') { MUTED = !MUTED; PF.mute(MUTED); saveAll(); return; }
  if (SCR === 'title') { if (TT > 0.4) { sfx('lever', 0.9, 1); startRun(); } }
  else if (SCR === 'intro') { if (id === 'skip' || storyI >= STORY.length - 1) { SEEN = true; storyI = 0; saveAll(); enterShop(); } else { storyI++; TT = 0; sfx('tick', 0.5, 0.8); } }
  else if (SCR === 'shop') shopTap(id, x, y);
  else if (SCR === 'haul') { if (H0.n < H0.lines.length) H0.n = H0.lines.length; else nextAfterHaul(); }
  else if (SCR === 'loot') { if (id === 'skip') { R0.money += 30; sfx('coin', 0.6, 1); nextAfterHaul(); } else if (id.substring(0, 4) === 'pick' && TT > 0.3) { give(H0.picks[Number(id.substring(4))]); sfx('buy', 0.8, 1); nextAfterHaul(); } }
  else if (SCR === 'relic') { if (id.substring(0, 4) === 'pick' && TT > 0.4) { takeRelic(R0, H0.picks[Number(id.substring(4))]); mergeAll(R0); sfx('relic', 0.9, 1); nextAfterHaul(); } }
  else if (SCR === 'over') { if (id === 'again') startRun(); else if (id === 'home') toTitle(); }
  else if (SCR === 'end') { if (id === 'again') startRun(); else if (id === 'go') { SCR = 'haul'; H0.fromEnd = true; H0.n = 99; R0.tries = triesOf(R0.gate); H0.loot = true; nextAfterHaul(); } }
}

/* ---------- 한 박자 ---------- */
function tick(dt0: number): void {
  const dt = Math.min(0.05, dt0); clockT += dt; TT += dt; stepFeel(dt); if (freeze > 0) { freeze -= dt; return; }
  if (SCR === 'title') { V.tx = 108 + 2 * Math.sin(TT * 0.9); V.P = 1e15; updateFly(dt); shake = 0; split = 0; flash = 0; freeze = 0; stepGrains(dt); POPS = []; COINS = []; if (V.y > 9000) toTitle(); }
  else if (SCR === 'intro') { stepPops(dt); }
  else if (SCR === 'shop') stepShop(dt); else if (SCR === 'ignite') stepIgnite(dt);
  else if (SCR === 'fly') { if (keys['left']) V.tx = clamp(V.x - 60, 15, 201); if (keys['right']) V.tx = clamp(V.x + 60, 15, 201); if (C0.fx.flip && (keys['left'] || keys['right'])) V.tx = 216 - V.x + (keys['left'] ? -50 : 50); updateFly(dt); stepGrains(dt * V.slow); stepPops(dt); stepCoins(dt); if (V.mode === 5 && V.mt > 0.6) landed(); if (V.mode === 6 && V.mt > 1.5) { const d = depthOf(V.topY); R0.bestM = Math.max(R0.bestM, 1000); BEST = Math.max(BEST, d, 1000); R0.money += V.money; for (let i = 0; i < V.crates; i++) give(lootFor(R0, 5)[0]); H0.relics = V.broke; while (OPENED < UNLOCKS.length) OPENED++; RUNK = 5; loopsOff(); gameOver(true); } }
  else if (SCR === 'haul') { H0.t += dt; stepGrains(dt); stepPops(dt); stepCoins(dt); if (H0.n < H0.lines.length && H0.t > 0.2) { H0.t = 0; H0.n++; sfx('add', 0.5, Math.pow(2, H0.n / 6)); } }
}
function loopsOff(): void { for (const n of ['drill', 'jet', 'grind', 'wind']) PF.loop(n, 0, 1); }
function compose(): void { const a = Math.min(9, shake); PF.compose(a > 0.3 ? Math.round(rnd(-a, a)) : 0, a > 0.3 ? Math.round(rnd(-a, a)) : 0); PF.begin(1); HOT = []; }

function draw(): void {
  if (SCR === 'title') { drawWorld(); compose(); drawTitle(); }
  else if (SCR === 'intro') drawIntro();
  else if (SCR === 'shop') drawShop(); else if (SCR === 'ignite') drawIgnite();
  else if (SCR === 'fly') { drawWorld(); compose(); drawHud(); HOT.push({ id: 'over', x: 138, y: PF.H - 64, w: 78, h: 64, on: true }); drawCoins(); drawPops(); hintFly(); if (V.mode === 6) PF.rect(0, 0, 216, PF.H, 0xfffbe8, clamp(V.mt / 1.3, 0, 1)); }
  else if (SCR === 'haul') { drawWorld(); compose(); drawHaul(); }
  else if (SCR === 'loot') drawLoot(); else if (SCR === 'relic') drawRelic(); else if (SCR === 'over') drawOver(); else if (SCR === 'end') drawEnd();
  PF.end(split, flash, flashC);
}
function hintFly(): void {
  const b = Math.round(Math.sin(clockT * 6) * 2);
  if (HINTS === 2 && V.t > 0.3 && V.mode === 0 && V.P / V.peak >= 0.4) { PF.nine('btn', 38 + b * 2, PF.H * 0.74, 140, 20, WHITE, 1); PF.text('좌우로 끌어서 조종', 108 + b * 2, PF.H * 0.74 + 4, 0, INK, 1, 0.5); }
  if ((HINTS === 3 || HINTS === 2) && V.ch > 0 && V.P / V.peak < 0.4 && V.mode < 3) { const now = V.P / V.peak < 0.07; PF.nine('btn', 54, PF.H - 82 + b, 158, 20, WHITE, 1); PF.text(now ? '지금 누르기!' : '연료가 바닥날 때 누르기', 133, PF.H - 78 + b, 0, INK, 1, 0.5); }
  if ((HINTS === 3 || HINTS === 2) && V.overT > 0) { HINTS = 4; saveAll(); }
}
function bigBtn(id: string, x: number, y: number, w: number, s: string, st: string): void { const dy = button(id, x, y, w, 30, st, true); PF.text(s, x + w / 2, y + 5 + dy, 2, WHITE, 1, 0.5); }
function muteBtn(): void { const dy = button('mute', PF.W - 48, 5, 43, 16, 'btng', true); PF.text(MUTED ? '소리 끔' : '소리 켬', PF.W - 26, 8 + dy, 0, MUTED ? DIM : CREAM, 1, 0.5); }
function drawTitle(): void {
  const H = PF.H, y = Math.floor(H * 0.40) + 42, s = Math.sin(clockT * 30) * 0.6; PF.sprx('logo0', 47 + s, y, 0, 1, 1, WHITE, 1); PF.sprx('logo1', 168 - s, y, 0, 1, 1, WHITE, 1); PF.sprx('logo2', 32, y - 40, 0, 1, 1, WHITE, 1);
  PF.nine('pnl', 33, H * 0.77, 150, 26, WHITE, 0.92); PF.text('눌러서 시작', 108, H * 0.77 + 5, 1, Math.floor(clockT * 2) % 2 === 0 ? GOLD : CREAM, 1, 0.5);
  if (RUNS > 0) { const r = rankOf(RP); PF.nine('pnl', 6, 5, 118, 16, WHITE, 0.92); PF.text(RANKS[r], 13, 8, 0, RANKC[r], 1, 0); PF.text('최고 ' + BEST + 'm', 118, 8, 0, CREAM, 1, 1); } muteBtn(); PF.text('미리보기 판', 108, H - 14, 0, 0xc8b4b0, 0.8, 0.5);
}
function cavern(dim: number): void { PF.begin(0); PF.ground(200, 108, 9999, 0, 0, 99999, -9999, 0, 0); PF.ambient(dim, dim * 0.9, dim * 0.95); }
/* 마을: 사람은 없고 창문 불빛만 */
function village(y0: number): void {
  for (let i = 0; i < 9; i++) { const w = 18 + Math.floor(wave(i * 3) * 14), h = 26 + Math.floor(wave(i * 5 + 1) * 46), x = -6 + i * 25, y = y0 - h; PF.nine('pnl', x, y, w, h + 12, WHITE, 1); for (let a = 0; a < Math.floor(h / 14); a++) for (let b = 0; b < Math.floor(w / 11); b++) if (wave(i * 11 + a * 7 + b * 3) > 0.42) { PF.rect(x + 5 + b * 10, y + 6 + a * 13, 4, 6, wave(i + a + b * 5) > 0.3 ? 0xf5c86a : 0xe89a4a, 1); PF.light(x + 7 + b * 10, y + 9 + a * 13, 22, 0.5, 0.34, 0.14); } }
  PF.rect(0, y0, 216, PF.H, 0x120d16, 1);
}
function drawIntro(): void {
  const H = PF.H, y0 = Math.floor(H * 0.62); cavern(0.42); village(y0); if (storyI >= 3) { const l: Look = { fire: false, volt: false, saw: false, curse: false, gold: false }; drawShip(l, 108, y0 - 104, 0, 1, TT * 0.4, 0, TT); PF.light(108, y0 - 70, 90, 0.9, 0.75, 0.5); } compose();
  const ls = STORY[storyI].split('\n'); for (let i = 0; i < ls.length; i++) PF.text(ls[i], 108, y0 + 34 + i * 19, 1, CREAM, clamp(TT * 2.5 - i * 0.7, 0, 1), 0.5); PF.text('눌러서 계속', 108, H - 24, 0, DIM, 0.6 + 0.4 * Math.sin(clockT * 4), 0.5); const dy = button('skip', 160, 6, 50, 17, 'btng', true); PF.text('건너뛰기', 185, 9 + dy, 0, CREAM, 1, 0.5);
}
const QUIP: string[] = ['천장은 생각보다 두꺼웠다.', '마을에서는 저녁이 식고 있었다.', '위에서 뭔가 떨어졌다. 나였다.', '바닥이 제일 익숙하다.', '드릴은 멀쩡하다. 자존심이 문제다.', '어른들은 그럴 줄 알았다고 했다.'];
const GQ: string[] = ['문이 있다는 건\n누가 잠갔다는 뜻이다.', '이 문도 밖에서 잠겨 있었다.', '자석은 고철을 좋아한다.\n우리 배도 고철이다.', '안쪽에 손톱자국이 있다.', '위에서 잠갔다.\n확실하다.', '빛이 샌다.'];
function drawHaul(): void {
  const H = PF.H, n = H0.lines.length, extra = (H0.unlocked !== '' ? 30 : 0) + (H0.crate.length > 0 ? 4 + H0.crate.length * 14 : 0), h = 50 + n * 15 + extra, y = Math.max(16, Math.floor(H * 0.36 - h / 2)); PF.nine('pnl', 18, y, 180, h, WHITE, 1);
  const q = V.broke > 0 ? GQ[Math.min(5, R0.gate - 1)].split('\n') : [QUIP[(R0.launches * 7 + RUNS) % QUIP.length]]; for (let i = 0; i < q.length; i++) PF.text(q[i], 108, y + 9 + i * 12, 0, V.broke > 0 ? 0xffd9a0 : DIM, 1, 0.5); const y1 = y + 16 + q.length * 12;
  for (let i = 0; i < Math.min(n, H0.n); i++) { const l = H0.lines[i]; PF.text(l.s, 32, y1 + i * 15, 0, CREAM, 1, 0); PF.text(l.v, 184, y1 - 2 + i * 15, 1, l.c, 1, 1); }
  let yy = y1 + n * 15 + 2; if (H0.n >= n) { if (H0.crate.length > 0) { PF.text('상자에서', 32, yy + 2, 0, CREAM, 1, 0); for (let i = 0; i < H0.crate.length; i++) PF.text(PARTS[H0.crate[i]].name, 184, yy + i * 14, 1, FCOL[PARTS[H0.crate[i]].f], 1, 1); yy += 4 + H0.crate.length * 14; } if (H0.unlocked !== '') { PF.text('새 부품이 상점에 나옴', 32, yy + 4, 0, SKY, 1, 0); PF.text(PARTS[H0.unlocked].name, 184, yy + 16, 1, FCOL[PARTS[H0.unlocked].f], 1, 1); }
    const by = Math.max(y + h + 10, Math.floor(H * 0.80)); label(R0.over ? '남은 발진이 없다' : '남은 발진 ' + R0.tries + '번', 108, by, 1, R0.over ? RED : CREAM, 1, 0.5); label('눌러서 계속', 108, by + 19, 0, 0xd8c4c0, 0.6 + 0.4 * Math.sin(clockT * 5), 0.5); } drawCoins();
}
function drawLoot(): void {
  const H = PF.H; backdrop(); const y = Math.floor(H * 0.12); PF.text('잔해에서 건진 것', 108, y, 2, CREAM, 1, 0.5); PF.text('하나만 가져가기', 108, y + 22, 0, DIM, 1, 0.5); const ch = Math.min(84, Math.floor((H - y - 90) / 3) - 6);
  for (let i = 0; i < H0.picks.length; i++) { const id = H0.picks[i], d = PARTS[id], u = back(clamp((TT - i * 0.07) / 0.25, 0, 1)), x = 10 + Math.round((1 - u) * -120), yy = y + 40 + i * (ch + 6), dy = button('pick' + i, x, yy, 196, ch, 'card' + (d.r - 1), true); drawPart(id, 1, d.h > 2 ? 1 : 0, x + 36, yy + ch / 2 + dy, true, 1, 1, WHITE); PF.spr('f' + d.f, x + 74, yy + 9 + dy, WHITE, 1); PF.text(d.name, x + 87, yy + 7 + dy, 1, FCOL[d.f], 1, 0); const ls = PF.wrap(d.d(d.v[0], d.u[0]), 0, 112); for (let j = 0; j < ls.length; j++) PF.text(ls[j], x + 74, yy + 25 + j * 11 + dy, 0, CREAM, 1, 0); let own = 0; for (const p of R0.ship) if (p.id === id && p.star < 3) own++; for (const p of R0.store) if (p.id === id && p.star < 3) own++; if (own > 0) PF.text('보유 ' + own, x + 188, yy + 8 + dy, 0, GOLD, 1, 1); }
  const dy = button('skip', 58, H - 36, 100, 24, 'btng', true); PF.text('안 받고 30원', 108, H - 30 + dy, 0, GOLD, 1, 0.5);
}
function drawRelic(): void {
  const H = PF.H; backdrop(); const y = Math.floor(H * 0.12); PF.text('문 뒤에서 나온 것', 108, y, 2, GOLD, 1, 0.5); PF.text('이번 판 내내 갖고 감', 108, y + 22, 0, DIM, 1, 0.5); const ch = Math.min(78, Math.floor((H - y - 60) / 3) - 8);
  for (let i = 0; i < H0.picks.length; i++) { const id = H0.picks[i], r = RELICS[id], u = back(clamp((TT - i * 0.09) / 0.28, 0, 1)), x = 10, yy = y + 42 + i * (ch + 8) + Math.round((1 - u) * 80), dy = button('pick' + i, x, yy, 196, ch, 'card2', true); PF.glow(true); PF.sprx('glow', x + 34, yy + ch / 2 + dy, 0, 1, 1, 0xc88a30, 0.5 + 0.2 * Math.sin(TT * 4 + i)); PF.glow(false); PF.sprx('rl_' + id, x + 34, yy + ch / 2 + dy, 0, 2, 2, WHITE, u); PF.text(r.name, x + 66, yy + 14 + dy, 1, GOLD, 1, 0); const ls = PF.wrap(r.d, 0, 120); for (let j = 0; j < ls.length; j++) PF.text(ls[j], x + 66, yy + 33 + j * 11 + dy, 0, CREAM, 1, 0); }
}
function rankBox(y: number): void {
  const u = easeOut(clamp((TT - 0.8) / 1.1, 0, 1)), p = H0.rp0 + H0.dRP * u, r = rankOf(p), r0 = rankOf(H0.rp0); PF.nine('pnl2', 18, y, 180, 46, WHITE, 1); PF.textx(RANKS[r], 50, y + 22, 2, r !== r0 && u < 1 ? 1.2 : 1, 0, RANKC[r], 1); PF.text((H0.dRP >= 0 ? '+' : '') + H0.dRP + '점', 186, y + 8, 1, H0.dRP >= 0 ? GREEN : RED, 1, 1);
  PF.nine('slot', 82, y + 26, 106, 11, WHITE, 1); PF.rect(85, y + 29, Math.max(1, Math.round(100 * clamp((p - r * 100) / 100, 0, 1))), 5, RANKC[r], 1);
}
function statRows(y: number): void { const s = R0, a: string[][] = [['가장 높이', s.bestM + 'm'], ['부순 문', s.gate + '개'], ['가장 많은 연료', fmt(s.bestP)], ['발진', s.launches + '번'], ['갈아 버린 괴물', s.kills + '마리']]; for (let i = 0; i < a.length; i++) { PF.text(a[i][0], 32, y + i * 15, 0, CREAM, 1, 0); PF.text(a[i][1], 184, y - 2 + i * 15, 1, GOLD, 1, 1); } }
function drawOver(): void {
  const H = PF.H, y0 = Math.floor(H * 0.12); cavern(clamp(0.5 - TT * 0.5, 0.12, 0.5)); PF.light(108, y0 + 20, 120, 0.4, 0.2, 0.2); compose(); PF.text('남은 발진이 없다', 108, y0, 2, RED, clamp(TT * 3, 0, 1), 0.5); PF.text(R0.gate >= 3 ? '그래도 꽤 가까웠다.' : '마을 사람들은 놀라지 않았다.', 108, y0 + 24, 0, DIM, clamp(TT * 3 - 1, 0, 1), 0.5);
  PF.nine('pnl', 18, y0 + 44, 180, 88, WHITE, 1); statRows(y0 + 54); rankBox(y0 + 140); if (TT > 0.5) { bigBtn('again', 18, H - 84, 180, '다시 파기', 'btn'); const dy = button('home', 68, H - 44, 80, 20, 'btng', true); PF.text('처음으로', 108, H - 40 + dy, 0, CREAM, 1, 0.5); }
}
/* 가짜 탈출: 빛인 줄 알았는데 더 큰 지하의 조명 */
function drawEnd(): void {
  const H = PF.H, t = TT, open = clamp((t - 2.2) / 1.2, 0, 1); cavern(0.2 + 0.2 * (1 - open)); const ly = Math.floor(H * 0.16);
  for (let i = 0; i < 5; i++) { const x = 20 + i * 44, y = ly + (i % 2) * 10; PF.rect(x - 1, 0, 3, y - 10, 0x3a2d3a, 1); PF.nine('btng', x - 17, y - 13, 34, 26, WHITE, 1); PF.sprx('glow', x, y, 0, 0.75, 0.62, 0xfff6d8, 1); PF.nine('ghost', x - 11, y - 8, 22, 16, 0xfffbe8, 1); PF.light(x, y + 10, 110, 0.55, 0.5, 0.36); }
  const vy = Math.floor(H * 0.60) + Math.round((1 - open) * 80); village(vy); const l = LK, sy = Math.floor(lerp(H * 0.36, H * 0.24, clamp(t / 5, 0, 1))); drawShip(l, 108, sy, 0.05 * Math.sin(t * 2), 0.6, t * 0.5, 0.4, t); compose(); PF.rect(0, 0, 216, H, 0xfffbe8, 1 - open);
  if (t > 0.5 && t < 2.6) PF.text('빛이다.', 108, H * 0.44, 2, 0x5a4a3a, clamp((t - 0.5) * 3, 0, 1) * clamp((2.6 - t) * 3, 0, 1), 0.5); if (t > 3.2 && t < 5.2) PF.text('조명이었다.', 108, H * 0.52, 2, CREAM, clamp((t - 3.2) * 3, 0, 1) * clamp((5.2 - t) * 3, 0, 1), 0.5);
  if (t > 5.2) { const a = clamp((t - 5.2) * 2, 0, 1), y0 = Math.floor(H * 0.40); PF.text('여기도 지하다.', 108, y0, 2, CREAM, a, 0.5); if (t > 6) { PF.nine('pnl', 18, y0 + 28, 180, 86, WHITE, 1); statRows(y0 + 37); bigBtn('go', 18, H - 78, 180, '계속 뚫기', 'btn'); const dy = button('again', 58, H - 42, 100, 22, 'btng', true); PF.text('처음부터 다시', 108, H - 37 + dy, 0, CREAM, 1, 0.5); PF.text('난이도 1 끝. 다음 난이도는 미리보기에 없음', 108, H - 14, 0, DIM, 1, 0.5); if (y0 + 118 < H - 130) rankBox(y0 + 118); } }
}
