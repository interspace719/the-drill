
"use strict";
/* 화면 흐름: 제목, 이야기, 이번 판 재료, 성적표, 고르기, 끝 */
let SCR = 'title', HINTS = 0, DEMO = false, MUTED = false, MUSOFF = false, TT = 0, BEST = 0, CLEARS = 0, RUNS = 0, SEEN = false, SAVED = '', storyI = 0;
const keys = {};
const STORY = ['지하 마을. 인구 43명. 하늘은 없다.', '천장 위에 뭐가 있냐고 물으면\n어른들은 밥이나 먹으라고 했다.', '밥은 먹었다.\n그래도 궁금했다.', '고철을 모아 배를 만들었다.\n앞에 드릴을 달았다.'];
const QUIP = ['천장은 생각보다 두꺼웠다.', '마을에서는 저녁이 식고 있었다.', '위에서 뭔가 떨어졌다. 나였다.', '바닥이 제일 익숙하다.', '드릴은 멀쩡하다. 자존심이 문제다.', '어른들은 그럴 줄 알았다고 했다.'];
const GQ = ['문이 있다는 건\n누가 잠갔다는 뜻이다.', '이 문도 밖에서 잠겨 있었다.', '자석은 고철을 좋아한다.\n우리 배도 고철이다.', '안쪽에 손톱자국이 있다.', '위에서 잠갔다.\n확실하다.', '빛이 샌다.'];
function compose() { const a = Math.min(9, shake); PF.compose(a > 0.3 ? Math.round(rnd(-a, a)) : 0, a > 0.3 ? Math.round(rnd(-a, a)) : 0); PF.begin(1); HOT = []; }
function bigBtn(id, x, y, w, s, st) { const dy = button(id, x, y, w, 30, st, true); PF.text(s, x + w / 2, y + 5 + dy, 2, WHITE, 1, 0.5); }
function musBtn(x, y) { const dy = button('music', x, y, 43, 16, 'btng', true); PF.text(MUSOFF ? '음악 끔' : '음악 켬', x + 22, y + 3 + dy, 0, MUSOFF ? DIM : CREAM, 1, 0.5); }
/* 장면마다 음악의 겹을 고른다 */
function bgm() {
    if (MUSOFF) { PF.music(0, 0, 0, 9000); return; } const k = 0.58;
    if (SCR === 'fly') { if (V.mode < 2) PF.music(0.62 * k, 0.72 * k, V.bo || V.rush ? 0.95 * k : 0, 12000); else if (V.mode === 6) PF.music(0.8 * k, 0.7 * k, 0.8 * k, 12000); else PF.music(0.6 * k, 0, 0, 500); }
    else if (SCR === 'ignite') PF.music(0.5 * k, 0.5 * k, 0, 2600); else if (SCR === 'over') PF.music(0.6 * k, 0, 0, 600); else if (SCR === 'end') PF.music(0.85 * k, 0.5 * k, 0, 12000); else if (SCR === 'shop' && REV.hush > 0) PF.music(0.35 * k, 0, 0, 350); else PF.music(0.85 * k, 0, 0, SCR === 'title' || SCR === 'intro' ? 2400 : 8000);
}
function muteBtn() { musBtn(PF.W - 48, 24); const dy = button('mute', PF.W - 48, 5, 43, 16, 'btng', true); PF.text(MUTED ? '소리 끔' : '소리 켬', PF.W - 26, 8 + dy, 0, MUTED ? DIM : CREAM, 1, 0.5); }
function cavern(dim) { PF.view(1); PF.begin(0); PF.ground(200, 108, 9999, 0, 0, 99999, -9999, 0, 0); PF.ambient(dim, dim * 0.9, dim * 0.95); }
function village(y0) {
    for (let i = 0; i < 9; i++) {
        const w = 18 + Math.floor(wave(i * 3) * 14), h = 26 + Math.floor(wave(i * 5 + 1) * 46), x = -6 + i * 25, y = y0 - h;
        PF.nine('pnl', x, y, w, h + 12, WHITE, 1);
        for (let a = 0; a < Math.floor(h / 14); a++)
            for (let b = 0; b < Math.floor(w / 11); b++)
                if (wave(i * 11 + a * 7 + b * 3) > 0.42) {
                    PF.rect(x + 5 + b * 10, y + 6 + a * 13, 4, 6, wave(i + a + b * 5) > 0.3 ? 0xf5c86a : 0xe89a4a, 1);
                    PF.light(x + 7 + b * 10, y + 9 + a * 13, 22, 0.5, 0.34, 0.14);
                }
    }
    PF.rect(0, y0, 216, PF.H, 0x120d16, 1);
}
function drawIntro() {
    const H = PF.H, y0 = Math.floor(H * 0.62);
    cavern(0.42);
    village(y0);
    if (storyI >= 3) {
        const l = { fire: false, volt: false, saw: false, curse: false, gold: false };
        drawShip(l, 108, y0 - 104, 0, 1, TT * 0.4, 0, TT);
        PF.light(108, y0 - 70, 90, 0.9, 0.75, 0.5);
    }
    compose();
    const ls = STORY[storyI].split('\n');
    for (let i = 0; i < ls.length; i++)
        PF.text(ls[i], 108, y0 + 34 + i * 19, 1, CREAM, clamp(TT * 2.5 - i * 0.7, 0, 1), 0.5);
    PF.text('눌러서 계속', 108, H - 24, 0, DIM, 0.6 + 0.4 * Math.sin(clockT * 4), 0.5);
    const dy = button('skip', 160, 6, 50, 17, 'btng', true);
    PF.text('건너뛰기', 185, 9 + dy, 0, CREAM, 1, 0.5);
}

const H0 = { rows: [], n: 0, t: 0, gates: 0, picks: [], crates: 0, kind: '' };
function loadSave() { const a = PF.load('drill5').split(',').map(Number), g = i => a[i] > 0 ? a[i] : 0; BEST = g(0); CLEARS = g(1); RUNS = g(2); SEEN = g(3) === 1; HINTS = g(4); MUTED = g(5) === 1; MUSOFF = g(6) === 1; PF.mute(MUTED); SAVED = PF.load('drill6run'); }
function saveAll() { PF.save('drill5', [BEST, CLEARS, RUNS, SEEN ? 1 : 0, HINTS, MUTED ? 1 : 0, MUSOFF ? 1 : 0].join(',')); }
/* 조립장에 있을 때마다 판을 저장한다 */
function saveRun() { PF.save('drill6run', JSON.stringify(Object.assign({}, R0, { r: R0.r.s }))); saveAll(); }
function dropRun() { SAVED = ''; PF.save('drill6run', ''); }
function resume() { try { const s = JSON.parse(SAVED), r = new Rng(1); r.s = s.r; s.r = r; if (!s.ship.every(p => PARTS[p.id])) throw new Error('old'); DEMO = false; R0 = s; POPS = []; COINS = []; enterShop(true); } catch (e) { dropRun(); startRun(); } }
function boot() { loadSave(); toTitle(); }
function toTitle() { const r = newRun(Math.floor(Math.random() * 1e9)); r.ship = []; r.relics = []; DEMO = true; r.gateHp = 1; R0 = r; refresh(); startFly(r, CC); V.P = V.P0 = V.peak = 1e15; LOOK = { fire: false, volt: false, saw: false, curse: false, gold: false }; SCR = 'title'; TT = 0; POPS = []; COINS = []; SAVED = PF.load('drill6run'); }
function startRun() { DEMO = false; RUNS++; R0 = newRun(Math.floor(Math.random() * 1e9) + RUNS); POPS = []; COINS = []; saveAll(); still(); TT = 0; SCR = SEEN ? 'plan' : 'intro'; }
/* ---------- 발진이 끝난 뒤: 부품별 성적표 ---------- */
const WORD = {
    boiler: e => `바위 ${e.n}개 녹임`, furnace: e => `바위 ${e.n}개 녹임`, ember: e => `부스트 중 ${e.n}개 녹임`, lava: e => `번져서 ${e.n}개 녹임`, tank: () => '비상 연료 씀', flame: () => '속도를 올림', plow: () => '속도를 올림', powder: e => `문을 ${e.won}% 깎음`, cell: e => `번개로 ${e.n}개 부숨`, coil: e => `번개로 ${e.n}개 부숨`, storm: e => `번개로 ${e.n}개 부숨`, rod: e => `괴물 ${e.n}마리 감전`, fusebox: e => `부스트 번개 ${e.n}번`, dynamo: e => `${e.n}번 발전`,
    gear: e => `큰 드릴로 바위 ${e.n}개`, saw: e => `큰 드릴로 바위 ${e.n}개`, bit: e => `큰 드릴로 바위 ${e.n}개`, chain: e => `드릴 +${Math.round(e.w)}%까지 키움`, whirl: () => '부스트 드릴을 키움', lantern: () => '반부터 드릴을 키움', shaft: e => `바위 ${e.n}개 빨리 갈음`, damper: e => `바위 ${e.n}개 안 멈추고`, fork: e => `물결로 ${e.n}개 깸`, hyper: () => '처음부터 부스트', hole: e => `${e.n}개 삼킴`, sun: e => `번져서 ${e.n}개 녹임`, tesla: e => `메아리 번개 ${e.n}번`, titan: e => `바위 ${e.n}개 와작`, devil: e => `${e.n}번 되살아남`, midas: e => `바위 ${e.n}개를 금으로`, spring: e => `${e.n}번 돌진`, gyro: () => '속도와 조종을 올림', warmer: () => '첫 몇 초 공짜', recycle: e => `${e.n}번 재활용`,
    plug: () => '부스트를 넓힘', twin: () => '부스트를 몇 배로', backfire: () => '부스트를 크게 넓힘', rocket: () => '부스트를 세게', leech: e => `괴물 ${e.n}마리 먹음`, pact: e => `구간 +${Math.round(e.n * e.v)}% (괴물 ${e.n})`, wisp: e => `연료 +${e.won}% 뽑음`, plate: e => `광석 ${e.n}개로 회복`, magnet: e => `광석 ${e.n}개 끌어옴`, finder: e => `광석 ${e.n}개 더 비싸게`, engine: e => `돈으로 ${e.n}번 충전`, sprayer: e => `부스트 돈벌이 ${e.n}번`
};
const ALWAYS = { heart: '연료를 키움', rage: '연료를 키움', shell: '연료를 키움', press: '연료를 키움', ingot: '연료를 키움', drum: '연료를 실음', link: '별을 켬', crown: '옆 별을 다 켬', belt: '옆 연료를 키움', amp: '옆 부품을 키움', piggy: '번 돈을 불림', safe: '돈을 벌어 옴' };
function landed() {
    PF.duck(0.3); const s = R0, d = depthOf(V.topY), lo = loOf(V.g0), climbed = Math.max(4, d - lo), used = clamp(V.spent / Math.max(1, V.spent + V.P), 0, 1), work = C0.base * used + EQ.reduce((a, e) => a + e.val + e.fuel * used, 0) + 1e-6; s.bestM = Math.max(s.bestM, d); s.bestP = Math.max(s.bestP, V.P0); BEST = Math.max(BEST, d); let got = V.money;
    for (const e of ev('piggy')) { const q = Math.round(V.money * e.v / 100); e.won = q; got += q; } const sad = ev('heart').length > 0; let inc = sad ? 0 : C0.duo('돼지 금고') ? 150 : 50; for (const e of ev('safe')) { const q = Math.round(e.v); e.won = q; inc += q; }
    H0.rows = EQ.map(e => { const m = Math.round(climbed * (e.val + e.fuel * used) / work), lazy = e.n === 0 && !ALWAYS[e.id]; return { id: e.id, lv: e.lv, s: lazy ? '연료만 보탬' : ALWAYS[e.id] || WORD[e.id](e), lazy, m, won: e.won, k: m + e.won * 0.5 }; }).sort((a, b) => b.k - a.k);
    H0.top = { d, got, inc, sad, broke: V.broke }; s.money += got + inc; s.launches++; if (V.broke === 0) s.tries--; if (s.tries <= 0) s.over = true; H0.gates = V.broke; H0.crates = V.crates; H0.n = 0; H0.t = 0; RUNK = s.gate % 6; SCR = 'haul'; TT = 0; if (s.over) dropRun(); saveAll(); loopsOff();
}
function nextAfterHaul() {
    TT = 0; still(); if (R0.over) { gameOver(false); return; }
    if (H0.gates > 0) { H0.gates--; H0.picks = relicsFor(R0); SCR = 'relic'; H0.rv = false; sfx('open', 0.6, 1); return; } if (H0.crates > 0) { H0.crates--; H0.picks = cratesFor(R0); SCR = 'loot'; H0.rv = false; sfx('open', 0.6, 1.2); return; } enterShop();
}
function give(id) { refresh(); const p = gain(R0, id); if (!p) R0.money += Math.floor(priceOf(id) / 2); mergeAll(R0); }
function gameOver(won) { if (won) CLEARS++; SCR = won ? 'end' : 'over'; TT = 0; still(); saveAll(); sfx(won ? 'open' : 'power', 0.9, 1); }
/* ---------- 입력 ---------- */
let dnX = 0, lastX = 0, down = false;
function onDown(x, y) { down = true; dnX = x; lastX = x; const h = hotAt(x, y); press = h[0] === '!' ? '' : h; if (press !== '' && !press.startsWith('p_')) sfx('tick', 0.35, 1); if (SCR === 'shop') { if (press === '') { if (h[0] === '!') { shopTap(h.slice(1)); return; } shopDown(x, y); if (!D.on) { S.sel = 0; S.selShop = -1; } } } else if (SCR === 'ignite') IG.fast = 4; }
function onMove(x, y) { if (!down) return; if (SCR === 'shop') shopMove(x, y); else if (SCR === 'fly' && V.mode < 3) { V.tx = clamp(V.tx + (x - lastX) * 2.3, 24, WORLD_W - 24); if (HINTS < 4 && Math.abs(x - dnX) > 24) { HINTS = 4; saveAll(); } } lastX = x; }
function onUp(x, y) { if (!down) return; down = false; const h = hotAt(x, y), id = press; press = ''; if (SCR === 'shop' && D.on) { shopUp(x, y); return; } if (id === '' || h === id) tap(id); }
function onKey(k, dn) {
    keys[k] = dn; if (!dn) return;
    if (k === 'space') { if (SCR === 'fly') return; else if (SCR === 'shop') shopTap('launch'); else if (SCR === 'ignite') IG.fast = 4; else tap(''); } if (k === 'r' && SCR === 'shop') { if (D.on && D.moved) { D.rot = (D.rot + 1) % rotsOf(D.id); sfx('rotate', 0.6, 1); shopMove(D.x, D.y); } else rotateSel(); }
}
function tap(id) {
    if (id === 'music') { MUSOFF = !MUSOFF; saveAll(); return; }
    if (id === 'mute') { MUTED = !MUTED; PF.mute(MUTED); saveAll(); return; }
    if (SCR === 'title') { if (TT > 0.4) { if (id === 'cont') resume(); else if (id === 'new' || SAVED === '') { dropRun(); sfx('lever', 0.9, 1); startRun(); } } }
    else if (SCR === 'intro') { if (id === 'skip' || storyI >= STORY.length - 1) { SEEN = true; storyI = 0; saveAll(); SCR = 'plan'; TT = 0; still(); } else { storyI++; TT = 0; sfx('tick', 0.5, 0.8); } }
    else if (SCR === 'plan') { if (TT > 0.4) enterShop(); } else if (SCR === 'shop') shopTap(id);
    else if (SCR === 'haul') { if (H0.n < H0.rows.length + 1) H0.n = 99; else nextAfterHaul(); }
    else if ((SCR === 'loot' || SCR === 'relic') && id.startsWith('pick') && TT > 0.35) { const p = H0.picks[+id[4]]; if (PARTS[p]) give(p); else takeRelic(R0, p); sfx(SCR === 'relic' ? 'relic' : 'buy', 0.9, 1); nextAfterHaul(); }
    else if (SCR === 'over') { if (id === 'again') startRun(); else if (id === 'home') toTitle(); }
    else if (SCR === 'end') { if (id === 'again') { dropRun(); startRun(); } else if (id === 'go') { still(); nextAfterHaul(); } }
}
/* ---------- 한 박자 ---------- */
function tick(dt0) {
    const dt = Math.min(0.05, dt0); clockT += dt; TT += dt; bgm(); stepFeel(dt); if (freeze > 0) { freeze -= dt; return; }
    if (SCR === 'title') { V.tx = MID + 40 * Math.sin(TT * 0.6); V.P = 1e15; updateFly(dt); shake = split = flash = freeze = zoom = 0; stepGrains(dt); POPS = []; COINS = []; if (V.y > 9000) toTitle(); }
    else if (SCR === 'intro' || SCR === 'plan') { stepPops(dt); S.spin += dt; } else if (SCR === 'shop') stepShop(dt); else if (SCR === 'ignite') stepIgnite(dt);
    else if (SCR === 'fly') {
        if (V.mode < 2) { if (keys.left) V.tx = clamp((V.flip ? WORLD_W - V.x : V.x) - 90, 24, WORLD_W - 24); if (keys.right) V.tx = clamp((V.flip ? WORLD_W - V.x : V.x) + 90, 24, WORLD_W - 24); } updateFly(dt); stepGrains(dt * V.slow); stepPops(dt); stepCoins(dt); if (V.mode === 5 && V.mt > 0.5) landed();
        if (V.mode === 6 && V.mt > 1.5) { landed(); H0.rows = []; gameOver(true); }
    }
    else if (SCR === 'haul') { H0.t += dt; stepGrains(dt); stepPops(dt); stepCoins(dt); if (H0.n < H0.rows.length + 1 && H0.t > 0.16) { H0.t = 0; H0.n++; sfx('add', 0.5, Math.pow(2, H0.n / 6)); } }
}
function draw() {
    if (SCR === 'title') { drawWorld(); compose(); drawTitle(); } else if (SCR === 'intro') drawIntro(); else if (SCR === 'plan') drawPlan(); else if (SCR === 'shop') drawShop(); else if (SCR === 'ignite') drawIgnite();
    else if (SCR === 'fly') { drawWorld(); compose(); drawHud(); drawCoins(); drawPops(); hintFly(); if (V.mode === 6) PF.rect(0, 0, 216, PF.H, 0xfffbe8, clamp(V.mt / 1.3, 0, 1)); }
    else if (SCR === 'haul') { drawWorld(); compose(); drawHaul(); } else if (SCR === 'loot' || SCR === 'relic') drawPick(); else if (SCR === 'over') drawOver(); else if (SCR === 'end') drawEnd(); PF.end(split, flash, flashC, zoom);
}
function hintFly() {
    const b = Math.round(Math.sin(clockT * 6) * 2); if (HINTS < 4 && !V.rush && V.t > 0.3 && V.mode === 0 && !V.bo) { PF.nine('btn', 36 + b * 2, PF.H * 0.74, 144, 20, WHITE, 1); PF.text('좌우로 끌어서 조종', 108 + b * 2, PF.H * 0.74 + 4, 0, INK, 1, 0.5); }
    if (BEST === 0 && V.gr && !V.bo && HINTS >= 4) { PF.nine('btn', 24, PF.H * 0.74, 168, 20, WHITE, 1); PF.text('큰 바위는 오래 갈린다. 대신 큰돈!', 108, PF.H * 0.74 + 4, 0, INK, 1, 0.5); }
    if (BEST === 0 && V.bo && V.boT < 2.5) { PF.nine('btn', 22, PF.H * 0.74, 172, 20, 0xbfe8ff, 1); PF.text('파란 구간부터 속도 두 배!', 108, PF.H * 0.74 + 4, 0, INK, 1, 0.5); }
}
function drawTitle() {
    const H = PF.H, y = Math.floor(H * 0.40) + 42, s = Math.sin(clockT * 30) * 0.6; PF.sprx('logo0', 47 + s, y, 0, 1, 1, WHITE, 1); PF.sprx('logo1', 168 - s, y, 0, 1, 1, WHITE, 1); PF.sprx('logo2', 32, y - 40, 0, 1, 1, WHITE, 1); PF.nine('pnl', 58, y + 33, 100, 18, WHITE, 0.92); PF.text('개조 시험판', 108, y + 36, 0, GREEN, 1, 0.5);
    if (SAVED !== '') { bigBtn('cont', 33, H * 0.74, 150, '이어서 파기', 'btn'); const dy = button('new', 58, H * 0.74 + 38, 100, 22, 'btng', true); PF.text('처음부터', 108, H * 0.74 + 43 + dy, 0, CREAM, 1, 0.5); } else { PF.nine('pnl', 33, H * 0.77, 150, 26, WHITE, 0.92); PF.text('눌러서 시작', 108, H * 0.77 + 5, 1, Math.floor(clockT * 2) % 2 === 0 ? GOLD : CREAM, 1, 0.5); }
    if (BEST > 0) { PF.nine('pnl', 6, 5, 92, 16, WHITE, 0.92); PF.text('최고 ' + BEST + 'm', 13, 8, 0, CREAM, 1, 0); } muteBtn();
}
/* 이번 판에 나오는 세 계열 */
function drawPlan() {
    const H = PF.H, y = Math.floor(H * 0.09); backdrop(); PF.text('이번 판 재료', 108, y, 2, CREAM, 1, 0.5); PF.text('이 세 계열과 공용 부품이 나옴', 108, y + 23, 0, DIM, 1, 0.5); const show1 = { F: 'boiler', E: 'coil', G: 'gear', C: 'leech', M: 'magnet' };
    R0.fams.forEach((f, i) => { const u = back(clamp((TT - i * 0.12) / 0.3, 0, 1)), yy = y + 44 + i * 70, x = 10 + Math.round((1 - u) * -210); PF.nine('card' + i % 3, x, yy, 196, 64, WHITE, 1); PF.rect(x + 8, yy + 7, 50, 50, FCOL[f], 0.14); PF.sprx('p_' + show1[f], x + 33, yy + 32, 0, 1, 1, WHITE, 1); PF.spr('f' + f, x + 68, yy + 15, WHITE, 1); PF.textx(FAM[f].name, x + 82 + PF.width(FAM[f].name, 1), yy + 20, 1, 2, 0, FCOL[f], 1); PF.text(FAM[f].verb, x + 68, yy + 39, 1, CREAM, 1, 0); });
    PF.text('눌러서 조립장으로', 108, H - 34, 1, Math.floor(clockT * 2) % 2 === 0 ? GOLD : CREAM, 1, 0.5);
}
function drawHaul() {
    const H = PF.H, q = H0.top, max = Math.floor((H - 180) / 17), rows = H0.rows.slice(0, max), h = 86 + Math.max(1, rows.length) * 17 + (H0.rows.length > max ? 12 : 0), y = Math.max(10, Math.floor((H - h - 56) / 2)); PF.rect(0, 0, 216, H, 0x0b080d, 0.45); PF.nine('pnl', 8, y, 200, h, WHITE, 1);
    PF.text(q.d + 'm', 20, y + 8, 2, CREAM, 1, 0); PF.text(q.broke > 0 ? '문을 부쉈다!' : '연료가 다해 떨어짐', 196, y + 12, 0, q.broke > 0 ? GOLD : 0xff9a8a, 1, 1);
    PF.text('번 돈 +' + q.got, 20, y + 31, 0, GOLD, 1, 0); PF.text(q.sad ? '지원금 없음' : '지원금 +' + q.inc, 110, y + 31, 0, q.sad ? 0xff8a70 : GOLD, 1, 0); PF.text('부스트 구간 ' + Math.round(V.bz) + '%   드릴 ' + Math.round(C0.size * 100) + '%', 20, y + 43, 0, 0x8fd8ff, 1, 0); PF.rect(18, y + 57, 180, 1, 0x6b5a68, 1); PF.text('부품이 한 일', 20, y + 61, 0, DIM, 1, 0); PF.text('벌어 준 높이', 196, y + 61, 0, DIM, 1, 1);
    rows.forEach((r, i) => { if (i >= H0.n) return; const yy = y + 76 + i * 17, k = fitQ(r.id, 14) * (PARTS[r.id].w === 1 && PARTS[r.id].h === 1 ? 1.3 : 1); PF.sprx('q_' + r.id, 27, yy + 5, 0, k, k, r.lazy ? 0x8a7a86 : WHITE, 1); PF.text(r.s, 39, yy, 0, r.lazy ? 0xff9a8a : i === 0 ? GOLD : CREAM, 1, 0); if (r.won > 0 && (r.id === 'rod' || r.id === 'sprayer' || r.id === 'magnet' || r.id === 'piggy' || r.id === 'safe' || r.id === 'finder' || r.id === 'midas')) PF.text('+' + r.won + '원', 160, yy, 0, GOLD, 1, 1); PF.text('+' + r.m + 'm', 196, yy, 0, r.lazy ? DIM : GREEN, 1, 1); });
    if (H0.rows.length > max) PF.text('그 밖에 ' + (H0.rows.length - max) + '개', 108, y + h - 17, 0, DIM, 1, 0.5);
    if (H0.n > H0.rows.length) { const y1 = y + h + 6, n = triesOf(R0.gate), left = R0.tries; if (q.broke > 0) { label(R0.gate < GOAL ? '문 ' + R0.gate + '/' + GOAL + ' 돌파! 발진 기회 다시 참' : '돌파!', 108, y1, 1, GOLD, 1, 0.5); } else label(R0.over ? '발진 기회를 다 썼다' : '남은 발진 ' + left + '번', 108, y1, 1, left <= 1 ? RED : CREAM, 1, 0.5);
        for (let i = 0; i < n; i++) { const lost = q.broke === 0 && i === left, u = clamp((TT - 1.2) / 0.5, 0, 1), px = 108 + (i - (n - 1) / 2) * 13; PF.sprx(i < left || (lost && u < 1) ? 'o2' : 'o2e', px + (lost && u < 1 ? rnd(-1, 1) * u * 2 : 0), y1 + 25, 0, 1, 1, lost && u < 1 ? RED : WHITE, 1); }
        label(q.broke > 0 || R0.over ? '눌러서 계속' : '문까지 ' + Math.max(1, stratumOf(R0.gate).to - q.d) + 'm 모자랐다', 108, y1 + 36, 0, 0xd8c4c0, 1, 0.5); } drawCoins();
}
function drawPick() {
    const H = PF.H, rel = SCR === 'relic', n = H0.picks.length, y = Math.floor(H * 0.10), ch = Math.min(82, Math.floor((H - y - 60) / 3) - 8); if (!H0.rv && TT > 0.32) { H0.rv = true; const m = Math.max(0, ...H0.picks.map(q => PARTS[q] && !isX(q) ? PARTS[q].r : 0)), q = H0.picks.findIndex(z => PARTS[z] && PARTS[z].r === m); if (m >= 3) rankShow(m, 44, y + 42 + q * (ch + 8) + ch / 2); } backdrop(); PF.text(rel ? '문 뒤에서 나온 것' : '상자 속 부품', 108, y, 2, GOLD, 1, 0.5); PF.text('하나만 고르기', 108, y + 22, 0, DIM, 1, 0.5);
    H0.picks.forEach((id, i) => {
        const u = back(clamp((TT - i * 0.09) / 0.28, 0, 1)), yy = y + 42 + i * (ch + 8) + Math.round((1 - u) * 80), part = PARTS[id], dy = button('pick' + i, 10, yy, 196, ch, rel && !part ? 'card2' : 'card' + (part ? Math.min(2, Math.max(0, part.r - 2)) : 2), true), cy = yy + ch / 2 + dy; let name, text, c;
        if (part) { const sz = Math.min(20, 48 / Math.max(part.w, part.h)); drawPart(id, 1, 0, 44, cy, sz, 1, 1, WHITE); name = part.name; c = isX(id) ? FCOL.X : RCOL[part.r]; if (!isX(id)) { if (part.r >= 3) rays(44, cy, 30, RCOL[part.r], 0.5); drawPart(id, 1, 0, 44, cy, sz, 1, 1, WHITE); frame(10, yy + dy, 196, ch, RCOL[part.r]); PF.text(RNAME[part.r], 198, yy + ch - 15 + dy, 0, RCOL[part.r], 1, 1); } text = isX(id) ? `칸 ${part.c.length}개. 창고에서 끌어다 배에 붙이기` : part.d(part.v[0]); if (!isX(id)) { PF.spr('f' + part.f, 78, yy + 13 + dy, WHITE, 1); } } else { const r = RELICS[id]; PF.glow(true); PF.sprx('glow', 44, cy, 0, 1, 1, 0xc88a30, 0.5 + 0.2 * Math.sin(TT * 4 + i)); PF.glow(false); PF.sprx('rl_' + id, 44, cy, 0, 2, 2, WHITE, u); name = r.name; text = r.d; c = GOLD; }
        PF.text(name, part && !isX(id) ? 91 : 78, yy + 11 + dy, 1, c, 1, 0); const ls = PF.wrap(text, 0, 116); for (let j = 0; j < ls.length; j++) PF.text(ls[j], 78, yy + 30 + j * 11 + dy, 0, CREAM, 1, 0); if (part && !isX(id) && owned(R0, id) > 0) PF.text('합체', 198, yy + 13 + dy, 0, GOLD, 1, 1);
    });
}
function statRows(y) { const s = R0; [['가장 높이', s.bestM + 'm'], ['부순 문', s.gate + '개'], ['가장 많은 연료', fmt(s.bestP)], ['발진', s.launches + '번'], ['부순 괴물', s.kills + '마리']].forEach((a, i) => { PF.text(a[0], 32, y + i * 15, 0, CREAM, 1, 0); PF.text(a[1], 184, y - 2 + i * 15, 1, GOLD, 1, 1); }); }
function drawOver() { const H = PF.H, y0 = Math.floor(H * 0.16); cavern(clamp(0.5 - TT * 0.5, 0.12, 0.5)); PF.light(108, y0 + 20, 120, 0.4, 0.2, 0.2); compose(); PF.text('발진 기회를 다 썼다', 108, y0, 1, RED, clamp(TT * 3, 0, 1), 0.5); PF.text((R0.gate + 1) + '번째 문을 못 부쉈다. 문 ' + R0.gate + '/' + GOAL, 108, y0 + 24, 0, CREAM, clamp(TT * 3 - 1, 0, 1), 0.5); PF.nine('pnl', 18, y0 + 46, 180, 88, WHITE, 1); statRows(y0 + 56); if (TT > 0.5) { bigBtn('again', 18, H - 92, 180, '다시 파기', 'btn'); const dy = button('home', 68, H - 48, 80, 20, 'btng', true); PF.text('처음으로', 108, H - 44 + dy, 0, CREAM, 1, 0.5); } }
/* 지상: 처음 보는 하늘 */
function drawEnd() {
    const H = PF.H, hz = Math.floor(H * 0.52), sky = [0x3f8fd8, 0x54a2e2, 0x6cb4ea, 0x8cc8f0, 0xaedaf4, 0xd2ecf6, 0xf6f0d8]; PF.view(1); PF.begin(0); PF.ambient(1, 1, 1); sky.forEach((c, i) => PF.rect(0, Math.floor(hz * i / 7), 216, Math.ceil(hz / 7) + 1, c, 1));
    const sy = 62; PF.glow(true); PF.sprx('glow', 160, sy, 0, 3.4 + Math.sin(TT * 2) * 0.2, 3.4 + Math.sin(TT * 2) * 0.2, 0xffe9a0, 0.8); PF.glow(false); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + TT * 0.15; PF.bit(160 + Math.cos(a) * 30, sy + Math.sin(a) * 30, 10, 3, a, 0xfff3b0, 0.9); } for (let y = -18; y <= 18; y++) { const w = Math.floor(Math.sqrt(18 * 18 - y * y)); PF.rect(160 - w, sy + y, w * 2, 1, y < -4 ? 0xfffbe0 : 0xffe070, 1); }
    for (let c = 0; c < 3; c++) { const x = (wave(c * 9) * 260 + TT * (4 + c * 2)) % 270 - 30, y = 92 + c * 24; for (const q of [[0, 0, 26, 8], [6, -5, 14, 6], [-8, 3, 16, 5]]) PF.rect(x + q[0], y + q[1], q[2], q[3], 0xffffff, 0.92); }
    for (let x = 0; x < 216; x += 2) { const h = 8 + Math.sin(x * 0.03 + 1) * 6 + Math.sin(x * 0.071) * 4; PF.rect(x, hz - h, 2, h + 4, 0x7cc080, 1); } PF.rect(0, hz, 216, H, 0x4f9a4a, 1); for (let i = 0; i < 90; i++) { const x = wave(i * 3) * 216, y = hz + 2 + wave(i * 5) * 46; PF.rect(x, y, 1, 3, i % 3 ? 0x7cc060 : 0xa8e080, 1); if (i % 11 === 0) PF.rect(x - 1, y - 1, 3, 2, i % 2 ? 0xffe070 : 0xf8a0b0, 1); }
    PF.rect(0, hz + 52, 216, H, 0x6a4430, 1); for (let i = 0; i < 9; i++) PF.rect(76 + i * 7, hz + 4 - (i % 2) * 4, 8, 9, i % 2 ? 0x86543a : 0x6a4430, 1); const u = easeOut(TT * 0.9), ty = Math.round(lerp(hz + 30, hz - 104, u) + Math.sin(TT * 2) * 2 * u); drawShip(LK, 108, ty, 0, 0.95, TT, 0.9, TT); compose();
    PF.nine('pnl', 34, 14, 148, 46, WHITE, 0.92); PF.textx('지상 도착!', 108, 31, 1, 2, 0, GOLD, 1); PF.text('문 3개를 다 부쉈다. 클리어!', 108, 44, 0, CREAM, 1, 0.5); PF.nine('pnl', 18, H - 178, 180, 86, WHITE, 1); statRows(H - 169); if (TT > 0.8) { bigBtn('again', 18, H - 86, 180, '다시 파기', 'btn'); const dy = button('go', 38, H - 48, 140, 22, 'btng', true); PF.text('이 배로 더 도전하기 (덤)', 108, H - 43 + dy, 0, CREAM, 1, 0.5); }
}
