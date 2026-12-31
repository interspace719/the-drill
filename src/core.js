/* 관통 - 규칙과 숫자. 화면과 소리는 모른다. 브라우저와 노드(자동 플레이 검증)가 같이 쓴다. */
(function (root) {
'use strict';

/* ---------- 계열 ---------- */
const FAM = {
  F: { name: '불',   tiers: [2, 4, 6], text: ['더하기 1.5배', '더하기 2.5배', '더하기 5배'] },
  E: { name: '전기', tiers: [2, 4, 6], text: ['마지막에 ×1.4', '마지막에 ×2.5', '마지막에 ×6'] },
  G: { name: '톱니', tiers: [2, 4, 6], text: ['맨 아래 1칸 한 번 더', '아래 3칸 한 번 더', '전부 한 번 더'] },
  C: { name: '저주', tiers: [2, 4, 6], text: ['과부하 2배', '과부하 4배', '과부하 10배'] },
  M: { name: '금',   tiers: [2, 4, 6], text: ['100원마다 ×1.05', '100원마다 ×1.12', '100원마다 ×1.25'] }
};
const FKEYS = ['F', 'E', 'G', 'C', 'M'];
const SYN = { F: [1, 1.5, 2.5, 5], E: [1, 1.4, 2.5, 6], G: [0, 1, 3, 99], C: [1, 2, 4, 10], M: [1, 1.05, 1.12, 1.25] };

/* ---------- 부품 ----------
   v: 별 1,2,3일 때 값.  r: 희귀도 1~3.  값은 아래에서 위로 차례대로 적용된다. */
const PARTS = {
  boiler:  { f: 'F', r: 1, name: '보일러',     v: [40, 110, 330],   d: v => `출력 +${v}` },
  tank:    { f: 'F', r: 1, name: '연료통',     v: [22, 60, 180],    d: v => `불 부품 하나마다 +${v}` },
  flame:   { f: 'F', r: 2, name: '화염 노즐',  v: [15, 26, 42],     d: v => `+30. 흙과 바위를 ${v}% 적은 힘으로 녹임` },
  powder:  { f: 'F', r: 2, name: '폭약고',     v: [25, 42, 62],     d: v => `+30. 문의 강도를 ${v}% 깎고 시작` },
  furnace: { f: 'F', r: 3, name: '용광로',     v: [1, 2, 4],        d: v => `지금까지 더한 만큼을 ${v}번 더 더함` },

  cell:    { f: 'E', r: 1, name: '축전기',     v: [1.4, 1.8, 2.6],  d: v => `출력 ×${v}` },
  coil:    { f: 'E', r: 1, name: '코일',       v: [.17, .3, .55],     d: v => `전기 부품 하나마다 배수 +${v}` },
  rod:     { f: 'E', r: 2, name: '피뢰침',     v: [2, 2.8, 4.5],       d: v => `맨 위에 있으면 ×${v}. 아니면 ×1.2` },
  magnet:  { f: 'E', r: 2, name: '전자석',     v: [3, 5, 8],        d: v => `×1.2. 둘레 ${v}칸의 광석을 끌어옴` },
  amp:     { f: 'E', r: 3, name: '증폭기',     v: [1.8, 2.5, 4],    d: v => `바로 위 부품의 효과 ${v}배` },

  gear:    { f: 'G', r: 1, name: '톱니바퀴',   v: [13, 36, 105],    d: v => `실린 부품 하나마다 +${v}` },
  chain:   { f: 'G', r: 1, name: '사슬',       v: [.15, .3, .6],     d: v => `발진할 때마다 배수가 ${v}씩 영원히 자람` },
  link:    { f: 'G', r: 2, name: '맞물림 축',  v: [1, 1.6, 2.6],    d: v => v > 1 ? `바로 아래 부품을 ${v}배로 한 번 더 돌림` : `바로 아래 부품을 한 번 더 돌림` },
  saw:     { f: 'G', r: 2, name: '옆 톱날',    v: [1, 2, 3],        d: v => `+30. 양옆 ${v}칸을 공짜로 부숨` },
  spring:  { f: 'G', r: 3, name: '태엽',       v: [1, 1.6, 2.6],    d: v => v > 1 ? `맨 아래 두 부품을 ${v}배로 한 번 더 돌림` : `맨 아래 두 부품을 한 번 더 돌림` },

  heart:   { f: 'C', r: 1, name: '금 간 심장', v: [2, 2.8, 4.5],    d: v => `×${v}. 발진할 때마다 0.2씩 약해짐` },
  shell:   { f: 'C', r: 1, name: '빈 껍데기',  v: [.5, .8, 1.4],    d: v => `빈칸 하나마다 배수 +${v}` },
  leech:   { f: 'C', r: 2, name: '거머리',     v: [6, 11, 20],      d: v => `괴물을 갈 때마다 힘 ${v}% 회복` },
  rage:    { f: 'C', r: 2, name: '폭주 기관',  v: [1.9, 2.6, 4],        d: v => `×${v}. 대신 좌우 조종이 뒤집힘` },
  wisp:    { f: 'C', r: 3, name: '도깨비불',   v: [4, 6, 10],       d: v => `발진마다 ×1에서 ×${v} 사이` },

  piggy:   { f: 'M', r: 1, name: '저금통',     v: [3, 8, 24],       d: v => `가진 돈 10원마다 +${v}` },
  finder:  { f: 'M', r: 1, name: '광맥 탐지기', v: [80, 150, 280],  d: v => `+30. 광석이 ${v}% 더 나옴` },
  plate:   { f: 'M', r: 2, name: '도금 날',    v: [4, 8, 15],       d: v => `광석을 캘 때마다 힘 ${v}% 회복` },
  engine:  { f: 'M', r: 3, name: '황금 엔진',  v: [.15, .3, .65],   d: v => `가진 돈 100원마다 배수 +${v}` }
};
const PKEYS = Object.keys(PARTS);
const COST = [0, 30, 50, 70];

/* ---------- 유물 (문 보상) ---------- */
const RELICS = {
  bench:   { name: '넓은 창고',     d: '창고 +2칸' },
  regular: { name: '단골 도장',     d: '상점마다 첫 새로고침 공짜' },
  twin:    { name: '쌍둥이 설계도', d: '별 2개짜리는 2개면 합체' },
  lamp:    { name: '광부의 등',     d: '광석 50% 더. 하나에 +1원' },
  fuse:    { name: '긴 심지',       d: '과부하를 두 번 쓸 수 있음' },
  hull:    { name: '가벼운 선체',   d: '흙을 25% 적은 힘으로 부숨' },
  bridge:  { name: '배전반',        d: '실은 계열마다 시너지 수 +1' },
  bank:    { name: '장부',          d: '바로 200원. 이자 한도 두 배' },
  seal:    { name: '붉은 인장',     d: '맨 위 부품을 한 번 더 돌림' },
  start:   { name: '묵직한 시동',   d: '기본 출력 4배' },
  mixed:   { name: '잡동사니 상자', d: '실은 계열 하나마다 ×1.2' },
  scrap:   { name: '고철상 친구',   d: '부품을 산 값 그대로 팜' }
};
const RKEYS = Object.keys(RELICS);

/* ---------- 지층과 문 ---------- */
const STRATA = [
  { name: '마을 천장',   rows: 24, to: 100 },
  { name: '버섯 늪',     rows: 28, to: 220 },
  { name: '버려진 갱도', rows: 32, to: 370 },
  { name: '뼈 지층',     rows: 36, to: 550 },
  { name: '불의 강',     rows: 40, to: 760 },
  { name: '콘크리트',    rows: 44, to: 1000 }
];
const GATES = [
  { name: '나무 문',   trait: null },
  { name: '구리 문',   trait: null },
  { name: '자석 문',   trait: 'top',  text: '맨 위 부품이 꺼짐' },
  { name: '턱뼈 문',   trait: null },
  { name: '쇳물 문',   trait: 'cold', text: '기본 출력이 0' },
  { name: '천장',      trait: 'two',  text: '발진 기회 2번뿐' }
];
/* 지층마다 흙 한 칸의 단단함. 뒤로 갈수록 가파르게. 자동 플레이로 맞춘 값 */
const TUNE = { h: [1.5, 12, 110, 1500, 4e4, 1.5e6], past: 45, gate: 120 };
const TRIES = 3;
const COLS = 18, DRILL_W = 4;

const hard = k => k < 6 ? TUNE.h[k] : TUNE.h[5] * Math.pow(TUNE.past, k - 5);
const stratum = k => k < 6 ? STRATA[k] : { name: '더 큰 지하', rows: 40, to: 1000 + (k - 5) * 400 };
const gate = k => k < 6 ? GATES[k] : { name: `${k + 1}번째 문`, trait: [null, 'top', null, 'cold', null, 'two'][k % 6], text: [null, '맨 위 부품이 꺼짐', null, '기본 출력이 0', null, '발진 기회 2번뿐'][k % 6] };
const gateHP = k => TUNE.gate * hard(k) * (k >= 5 ? 1.4 : 1);
const triesOf = k => gate(k).trait === 'two' ? 2 : TRIES;

/* ---------- 난수 ---------- */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* ---------- 한 판 상태 ---------- */
function newRun(seed) {
  const s = {
    seed, r: rng(seed), money: 100, slots: 4, line: [null, null, null, null], bench: [null, null, null],
    relics: [], gate: 0, tries: TRIES, gateHp: gateHP(0), launches: 0, shop: [], rerolls: 0, uid: 1,
    best: 0, bestP: 0, kills: 0, ores: 0, over: false, freeRoll: false
  };
  s.line[0] = mk(s, 'boiler');
  return s;
}
const mk = (s, id, star) => ({ id, star: star || 1, uid: s.uid++, t: 0, paid: COST[PARTS[id].r] });
const has = (s, r) => s.relics.includes(r);
const val = p => PARTS[p.id].v[p.star - 1];

function families(s) {
  const c = { F: 0, E: 0, G: 0, C: 0, M: 0 };
  for (const p of s.line) if (p) c[PARTS[p.id].f]++;
  if (has(s, 'bridge')) for (const k of FKEYS) if (c[k]) c[k]++;
  return c;
}
const tier = n => n >= 6 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0;

/* ---------- 발진 계산 ----------
   아래 칸부터 차례로 부품을 돌린다. steps 를 화면이 그대로 재생한다. */
function ignite(s, opt) {
  opt = opt || {};
  const line = s.line, n = line.length, fam = families(s), T = {};
  for (const k of FKEYS) T[k] = tier(fam[k]);
  const tr = gate(s.gate).trait;
  let P = 40 * (has(s, 'start') ? 4 : 1);
  if (tr === 'cold') P = 0;
  const steps = [], count = line.filter(Boolean).length, empty = n - count;
  let topIdx = -1; for (let i = n - 1; i >= 0; i--) if (line[i]) { topIdx = i; break; }
  let botIdx = line.findIndex(Boolean);
  const offTop = tr === 'top' ? topIdx : -1;
  let added = 0, guard = 0;
  const addMul = SYN.F[T.F];
  const base = P;

  function push(i, kind, amount, from, why) { steps.push({ i, kind, amount, from, to: P, why }); }
  function add(i, v, why, boost) { const a = Math.round(v * addMul * (boost || 1)); const f = P; P += a; added += a; push(i, 'add', a, f, why); }
  function mul(i, m, why, boost) { if (boost) m = 1 + (m - 1) * boost; m = Math.round(m * 100) / 100; const f = P; P = P * m; push(i, 'mul', m, f, why); }

  function fire(i, why, boost) {
    const p = line[i];
    if (!p || i === offTop || guard++ > 400) { if (p && i === offTop && !why) push(i, 'off', 0, P); return; }
    if (why === 'link' && (p.id === 'link' || p.id === 'spring')) return;
    const v = val(p);
    switch (p.id) {
      case 'boiler': add(i, v, why, boost); break;
      case 'tank': add(i, v * fam.F, why, boost); break;
      case 'flame': case 'powder': case 'saw': add(i, 30 * [1, 2.7, 8][p.star - 1], why, boost); break;
      case 'finder': add(i, 30 * [1, 2.7, 8][p.star - 1], why, boost); break;
      case 'furnace': { const a = Math.round(added * v * (boost || 1)); const f = P; P += a; added += a; push(i, 'add', a, f, why); break; }
      case 'cell': mul(i, v, why, boost); break;
      case 'coil': mul(i, 1 + v * fam.E, why, boost); break;
      case 'rod': mul(i, i === topIdx ? v : 1.2, why, boost); break;
      case 'magnet': mul(i, 1.2, why, boost); break;
      case 'amp': push(i, 'amp', v, P, why); break;
      case 'gear': add(i, v * count, why, boost); break;
      case 'chain': mul(i, 1 + p.t * v, why, boost); break;
      case 'heart': mul(i, Math.max(1, v - .2 * p.t), why, boost); break;
      case 'shell': mul(i, 1 + v * empty, why, boost); break;
      case 'rage': mul(i, v, why, boost); break;
      case 'leech': case 'plate': push(i, 'aux', 0, P, why); break;
      case 'wisp': { const m = opt.mean ? (1 + v) / 2 : 1 + Math.floor((opt.rand || Math.random)() * v); mul(i, m, why, boost); break; }
      case 'piggy': add(i, v * Math.floor(s.money / 10), why, boost); break;
      case 'engine': mul(i, 1 + v * Math.floor(Math.min(s.money, 2000) / 100), why, boost); break;
      case 'link': push(i, 'link', v, P, why); fire(i - 1, 'link', (boostOf(i - 1) || 1) * v); break;
      case 'spring': {
        push(i, 'link', v, P, why);
        let c = 0; for (let j = 0; j < i && c < 2; j++) if (line[j]) { c++; fire(j, 'link', (boostOf(j) || 1) * v); }
        break;
      }
    }
  }
  function boostOf(i) { const b = i > 0 && line[i - 1]; return b && b.id === 'amp' && i - 1 !== offTop ? val(b) : 0; }

  let again = SYN.G[T.G];
  for (let i = 0; i < n; i++) {
    if (!line[i]) continue;
    fire(i, null, boostOf(i));
    if (again > 0 && i !== offTop) { again--; fire(i, 'gear', boostOf(i)); }
    if (has(s, 'seal') && i === topIdx && i !== offTop) fire(i, 'seal', boostOf(i));
  }
  function tail(m, why) { m = Math.round(m * 100) / 100; if (m > 1) { const f = P; P *= m; push(-1, 'mul', m, f, why); } }
  if (T.E) tail(SYN.E[T.E], 'E');
  if (T.M) tail(Math.pow(SYN.M[T.M], Math.floor(Math.min(s.money, 1000) / 100)), 'M');
  if (has(s, 'mixed')) tail(Math.pow(1.2, FKEYS.filter(k => fam[k] > 0).length), 'mixed');
  P = Math.max(1, Math.round(P));

  /* 비행 중 효과 */
  const on = id => line.reduce((a, p, i) => p && p.id === id && i !== offTop ? a.concat(p) : a, []);
  let soften = 1; for (const p of on('flame')) soften *= 1 - val(p) / 100;
  let gateCut = 1; for (const p of on('powder')) gateCut *= 1 - val(p) / 100;
  const fx = {
    soil: soften * (has(s, 'hull') ? .75 : 1), rock: soften, gate: gateCut,
    side: on('saw').reduce((a, p) => a + val(p), 0),
    magnet: on('magnet').reduce((a, p) => Math.max(a, val(p)), 0),
    leech: on('leech').reduce((a, p) => a + val(p), 0) / 100,
    plate: on('plate').reduce((a, p) => a + val(p), 0) / 100,
    ore: 1 + s.line.reduce((a, p) => p && p.id === 'finder' ? a + val(p) / 100 : a, 0) + (has(s, 'lamp') ? .5 : 0),
    flip: on('rage').length % 2 === 1,
    over: SYN.C[T.C], charges: has(s, 'fuse') ? 2 : 1
  };
  return { P, steps, base, fam, T, fx };
}

/* 과부하: 남은 힘이 적을수록 세다 */
const OVER = [[.05, 1, '완벽!'], [.12, .72, '좋아!'], [.28, .42, '빨랐다'], [.55, .18, '너무 빨라'], [2, .06, '낭비']];
function overdrive(P, peak, fx) {
  const r = P / peak; let q = OVER[OVER.length - 1];
  for (const o of OVER) if (r <= o[0]) { q = o; break; }
  return { gain: Math.round(peak * .6 * q[1] * fx.over), q: q[1], label: q[2] };
}

/* ---------- 지형 ---------- */
const T_AIR = 0, T_SOIL = 1, T_ROCK = 2, T_HARD = 3, T_ORE = 4, T_GEM = 5, T_CRATE = 6, T_BOMB = 7;
const MULT = [0, 1, 3, 8, 1.5, 2, 4, 1];
const MON_COST = 6;
function vnoise(r) {
  const g = {}; const at = (x, y) => { const k = x * 7919 + y; return k in g ? g[k] : (g[k] = r()); };
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v; };
}
/* 한 지층. rows[0] 이 맨 아래 */
function makeStratum(k, seed, fx, old) {
  const r = rng(seed), st = stratum(k), n1 = vnoise(r), n2 = vnoise(r), n3 = vnoise(r), rows = [], mons = [];
  const R = st.rows, z = Math.min(k, 6);
  for (let y = 0; y < R; y++) {
    const row = new Uint8Array(COLS);
    for (let x = 0; x < COLS; x++) {
      const a = n1(x / 3.4, y / 3.1), b = n2(x / 2.6 + 9, y / 2.2), edge = y < 2 && k === 0;
      let t = T_SOIL;
      if (a > .66 - z * .006) t = T_ROCK;
      if (a > .80 - z * .006) t = T_HARD;
      if (b < .17 && !edge) t = T_AIR;
      row[x] = t;
    }
    rows.push(row);
  }
  const veins = Math.round((5 + R / 6) * fx.ore * (old ? .4 : 1));   // 이미 뚫은 층은 덜 나옴
  for (let i = 0; i < veins; i++) {
    let x = Math.floor(r() * COLS), y = 2 + Math.floor(r() * (R - 3)), len = 2 + Math.floor(r() * 4), gem = r() < .10 + z * .02;
    for (let j = 0; j < len; j++) {
      if (y > 0 && y < R && x >= 0 && x < COLS) rows[y][x] = gem ? T_GEM : T_ORE;
      if (r() < .5) x += r() < .5 ? 1 : -1; else y += r() < .5 ? 1 : -1;
    }
  }
  for (let i = 0; i < 1 + R / 18; i++) { const x = r() < .5 ? 1 + Math.floor(r() * 5) : COLS - 6 + Math.floor(r() * 5), y = 6 + Math.floor(r() * (R - 9)); rows[y][x] = T_CRATE; }
  for (let i = 0; i < R / 9; i++) { const x = Math.floor(r() * COLS), y = 4 + Math.floor(r() * (R - 6)); if (rows[y][x] !== T_CRATE) rows[y][x] = T_BOMB; }
  const M = Math.round(R * (.42 + z * .03));
  for (let i = 0; i < M; i++) {
    const x = Math.floor(r() * (COLS - 1)), y = 4 + Math.floor(r() * (R - 6));
    let ok = true; for (const m of mons) if (Math.abs(m.x - x) < 3 && Math.abs(m.y - y) < 3) ok = false;
    if (!ok) continue;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) rows[y + dy][x + dx] = T_AIR;
    mons.push({ x, y, kind: Math.floor(r() * 3), big: r() < .12 + z * .015 });
  }
  return { k, rows, mons, h: hard(k), n3 };
}
const oreValue = (k, gem) => gem ? 9 : 3;
const cellCost = (t, h, fx) => MULT[t] * h * (t === T_SOIL || t === T_ORE ? fx.soil : fx.rock);

/* ---------- 상점과 전리품 ---------- */
function odds(k) { const z = Math.min(k, 6) / 6; return [.74 - .40 * z, .23 + .17 * z, .03 + .23 * z]; }
function roll(s, k, lucky) {
  const o = odds(k), x = s.r() * (lucky ? .72 : 1), r = x < o[2] ? 3 : x < o[2] + o[1] ? 2 : 1;
  const pool = PKEYS.filter(id => PARTS[id].r === r);
  /* 이미 실은 부품이 조금 더 잘 나온다: 주는 대로 가도 길이 이어지게 */
  const own = pool.filter(id => s.line.concat(s.bench).some(p => p && p.id === id && p.star < 3));
  if (own.length && s.r() < .30) return own[Math.floor(s.r() * own.length)];
  return pool[Math.floor(s.r() * pool.length)];
}
function fillShop(s) { s.shop = []; for (let i = 0; i < 4; i++) s.shop.push(roll(s, s.gate)); }
function openShop(s) { s.rerolls = 0; s.freeRoll = has(s, 'regular'); fillShop(s); }
const rollCost = s => s.freeRoll ? 0 : 20 + s.rerolls * 10;
function reroll(s) { const c = rollCost(s); if (s.money < c) return false; s.money -= c; if (s.freeRoll) s.freeRoll = false; else s.rerolls++; fillShop(s); return true; }
function lootChoices(s, depthK) { const out = []; let g = 0; while (out.length < 3 && g++ < 40) { const id = roll(s, depthK + 1, true); if (!out.includes(id)) out.push(id); } return out; }
function relicChoices(s) { const p = RKEYS.filter(k => !has(s, k)); const out = []; while (out.length < 3 && p.length) out.push(p.splice(Math.floor(s.r() * p.length), 1)[0]); return out; }
const price = id => COST[PARTS[id].r];
function sellPrice(s, p) { const full = p.paid; return has(s, 'scrap') ? full : Math.max(1, Math.floor(full / 2)); }

/* 자리를 찾아 넣는다. 합체까지 처리. 넣지 못하면 null */
function place(s, id, where) {
  const p = mk(s, id), need = 3;
  const all = [].concat(s.line, s.bench).filter(q => q && q.id === id && q.star === 1);
  const spot = where || (s.bench.includes(null) ? ['bench', s.bench.indexOf(null)] : s.line.includes(null) ? ['line', s.line.indexOf(null)] : null);
  if (!spot || s[spot[0]][spot[1]]) { if (all.length < need - 1) return null; s._hold = p; }
  else s[spot[0]][spot[1]] = p;
  return { part: p, merges: merge(s) };
}
function merge(s) {
  const done = [];
  for (let again = true; again;) {
    again = false;
    const at = [];
    s.line.forEach((p, i) => p && at.push([p, 'line', i])); s.bench.forEach((p, i) => p && at.push([p, 'bench', i])); if (s._hold) at.push([s._hold, '_', 0]);
    for (const [p] of at) {
      if (p.star >= 3) continue;
      const need = has(s, 'twin') && p.star === 2 ? 2 : 3;
      const g = at.filter(a => a[0].id === p.id && a[0].star === p.star);
      if (g.length >= need) {
        const use = g.slice(0, need), keep = use[0];
        for (const u of use.slice(1)) { keep[0].paid += u[0].paid; keep[0].t = p.id === 'heart' ? 0 : Math.max(keep[0].t, u[0].t); if (u[1] === '_') s._hold = null; else s[u[1]][u[2]] = null; }
        if (keep[1] === '_') { s._hold = null; }
        keep[0].star++; if (p.id === 'heart') keep[0].t = 0;
        done.push({ part: keep[0], at: [keep[1], keep[2]] }); again = true; break;
      }
    }
  }
  s._hold = null;
  return done;
}
function buy(s, i, where) {
  const id = s.shop[i]; if (!id) return null; const c = price(id); if (s.money < c) return null;
  const res = place(s, id, where); if (!res) return null;
  s.money -= c; s.shop[i] = null; return res;
}
function sell(s, zone, i) { const p = s[zone][i]; if (!p) return 0; const m = sellPrice(s, p); s[zone][i] = null; s.money += m; return m; }
function swap(s, a, ai, b, bi) { const t = s[a][ai]; s[a][ai] = s[b][bi]; s[b][bi] = t; }

const interest = s => Math.min(has(s, 'bank') ? 100 : 50, Math.floor(s.money / 50) * 10);
function takeRelic(s, r) {
  s.relics.push(r);
  if (r === 'bench') s.bench.push(null, null);
  if (r === 'bank') s.money += 200;
  if (r === 'twin') return merge(s);
  return [];
}
/* 발진이 끝난 뒤. broke: 이번에 부순 문 수 */
function settle(s, broke) {
  s.launches++;
  for (const p of s.line) if (p && (p.id === 'chain' || p.id === 'heart')) p.t++;
  const inc = 30 + interest(s); let left = 0;
  if (!broke) s.tries--;
  s.money += inc;
  if (s.tries <= 0) s.over = true;
  return { inc, left };
}
function breakGate(s) {
  const bonus = 80 + (s.tries - 1) * 30;
  s.money += bonus; s.gate++; s.gateHp = gateHP(s.gate); s.tries = triesOf(s.gate);
  if (s.slots < 8) { s.slots++; s.line.push(null); }
  return bonus;
}

/* ---------- 숫자 표기 ---------- */
const UNIT = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극'];
function fmt(n) {
  if (!isFinite(n)) return '무한';
  n = Math.floor(n); if (n < 10000) return n.toLocaleString('en-US');
  let u = 0, x = n; while (x >= 10000 && u < UNIT.length - 1) { x /= 10000; u++; }
  const s = x >= 1000 ? Math.floor(x).toLocaleString('en-US') : x >= 100 ? String(Math.floor(x)) : x >= 10 ? (Math.floor(x * 10) / 10).toString() : (Math.floor(x * 100) / 100).toString();
  return s + UNIT[u];
}

const api = { FAM, FKEYS, SYN, PARTS, PKEYS, COST, RELICS, RKEYS, STRATA, GATES, TUNE, TRIES, COLS, DRILL_W, hard, stratum, gate, gateHP, triesOf, rng, newRun, mk, has, val, families, tier, ignite, overdrive, OVER,
  T_AIR, T_SOIL, T_ROCK, T_HARD, T_ORE, T_GEM, T_CRATE, T_BOMB, MULT, MON_COST, makeStratum, oreValue, cellCost, odds, fillShop, openShop, rollCost, reroll, lootChoices, relicChoices, price, sellPrice, place, merge, buy, sell, swap,
  interest, takeRelic, settle, breakGate, fmt };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Core = api;
})(typeof window !== 'undefined' ? window : globalThis);
