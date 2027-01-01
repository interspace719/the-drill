/* The DRILL - 규칙과 숫자. 화면과 소리는 모른다.
   웹(JS)과 러브(Lua) 양쪽으로 변환되므로 배열에 null 을 넣지 않고, 0 이나 빈 글자를 거짓으로 쓰지 않는다. */

/* ---------- 계열 ---------- */
interface Fam { name: string; text: string[]; }
const FKEYS: string[] = ['F', 'E', 'G', 'C', 'M', 'B'];
const FAM: { [k: string]: Fam } = {
  F: { name: '불', text: ['더하기 2배', '더하기 4배'] },
  E: { name: '전기', text: ['마지막에 ×1.5', '마지막에 ×4'] },
  G: { name: '톱니', text: ['연료를 20% 덜 씀', '연료를 45% 덜 씀'] },
  C: { name: '저주', text: ['괴물마다 연료 3% 회복', '괴물마다 연료 7% 회복'] },
  B: { name: '부스터', text: ['부스터가 1.4배 오래감', '부스터가 2배 오래감'] },
  M: { name: '금', text: ['캔 돈 1.5배', '캔 돈 2배, 100원마다 ×1.1'] }
};
const SYN_AT: number[] = [3, 6];

/* ---------- 부품 ----------
   w,h: 칸 크기. v,u: 별 1,2,3일 때 값. r: 희귀도 1~3 */
interface PartDef { f: string; r: number; w: number; h: number; name: string; v: number[]; u: number[]; d: (v: number, u: number) => string; }
const PARTS: { [k: string]: PartDef } = {
  boiler: { f: 'F', r: 1, w: 2, h: 2, name: '보일러', v: [45, 120, 340], u: [15, 40, 115], d: (v, u) => `연료 +${v}. 맞닿은 불 부품마다 +${u}` },
  tank: { f: 'F', r: 1, w: 1, h: 2, name: '연료통', v: [18, 48, 135], u: [10, 27, 75], d: (v, u) => `연료 +${v}. 맞닿은 부품마다 +${u}` },
  flame: { f: 'F', r: 2, w: 1, h: 1, name: '화염 노즐', v: [15, 40, 110], u: [12, 20, 32], d: (v, u) => `연료 +${v}. 흙과 바위를 ${u}% 쉽게 뚫음` },
  powder: { f: 'F', r: 2, w: 2, h: 1, name: '폭약고', v: [40, 105, 300], u: [25, 42, 62], d: (v, u) => `연료 +${v}. 문을 ${u}% 쉽게 부숨` },
  furnace: { f: 'F', r: 3, w: 2, h: 2, name: '용광로', v: [2, 3, 5], u: [0, 0, 0], d: (v) => `맞닿은 부품의 더하기를 ${v}배로` },

  cell: { f: 'E', r: 1, w: 1, h: 1, name: '축전기', v: [1.25, 1.5, 2.1], u: [0, 0, 0], d: (v) => `배수 ×${v}` },
  coil: { f: 'E', r: 1, w: 1, h: 2, name: '코일', v: [0.12, 0.22, 0.42], u: [0, 0, 0], d: (v) => `맞닿은 부품마다 배수 +${v}` },
  rod: { f: 'E', r: 2, w: 1, h: 3, name: '피뢰침', v: [2, 2.8, 4.5], u: [0, 0, 0], d: (v) => `맨 윗줄에 닿으면 ×${v}, 아니면 ×1.2` },
  magnet: { f: 'E', r: 2, w: 2, h: 1, name: '전자석', v: [3, 5, 8], u: [0, 0, 0], d: (v) => `배수 ×1.15. 둘레 ${v}칸 광석을 끌어옴` },
  amp: { f: 'E', r: 3, w: 1, h: 1, name: '증폭기', v: [1.6, 2.2, 3.5], u: [0, 0, 0], d: (v) => `맞닿은 부품의 배수를 ${v}배로` },

  gear: { f: 'G', r: 1, w: 1, h: 1, name: '톱니바퀴', v: [14, 38, 105], u: [16, 44, 125], d: (v, u) => `연료 +${v}. 맞닿은 톱니 부품마다 +${u}` },
  chain: { f: 'G', r: 1, w: 1, h: 2, name: '사슬', v: [0.15, 0.3, 0.6], u: [0, 0, 0], d: (v) => `발진할 때마다 배수가 ${v}씩 영원히 자람` },
  shaft: { f: 'G', r: 2, w: 3, h: 1, name: '굴대', v: [0.25, 0.45, 0.9], u: [0, 0, 0], d: (v) => `맞닿은 톱니 부품마다 배수 +${v}` },
  saw: { f: 'G', r: 2, w: 1, h: 2, name: '옆 톱날', v: [30, 80, 230], u: [1, 2, 3], d: (v, u) => `연료 +${v}. 양옆 ${u}칸을 공짜로 부숨` },
  spring: { f: 'G', r: 3, w: 2, h: 2, name: '태엽', v: [1, 2, 3], u: [0, 0, 0], d: (v) => `맞닿은 부품이 ${v}번 더 작동` },

  heart: { f: 'C', r: 1, w: 1, h: 1, name: '금 간 심장', v: [1.6, 2.1, 3.2], u: [0, 0, 0], d: (v) => `배수 ×${v}. 발진할 때마다 0.15씩 약해짐` },
  shell: { f: 'C', r: 1, w: 1, h: 1, name: '빈 껍데기', v: [0.2, 0.35, 0.65], u: [0, 0, 0], d: (v) => `맞닿은 빈칸마다 배수 +${v}` },
  leech: { f: 'C', r: 2, w: 1, h: 2, name: '거머리', v: [5, 9, 16], u: [0, 0, 0], d: (v) => `괴물을 갈 때마다 연료 ${v}% 회복` },
  rage: { f: 'C', r: 2, w: 2, h: 2, name: '폭주 기관', v: [2.3, 3.4, 5.5], u: [0, 0, 0], d: (v) => `배수 ×${v}. 대신 좌우 조종이 뒤집힘` },
  wisp: { f: 'C', r: 3, w: 1, h: 1, name: '도깨비불', v: [4, 6, 10], u: [0, 0, 0], d: (v) => `발진할 때마다 ×1에서 ×${v} 사이` },

  piggy: { f: 'M', r: 1, w: 1, h: 1, name: '저금통', v: [3, 8, 23], u: [0, 0, 0], d: (v) => `가진 돈 10원마다 연료 +${v}` },
  finder: { f: 'M', r: 1, w: 1, h: 2, name: '광맥 탐지기', v: [20, 55, 150], u: [80, 150, 280], d: (v, u) => `연료 +${v}. 광석이 ${u}% 더 나옴` },
  plate: { f: 'M', r: 2, w: 2, h: 1, name: '도금 판', v: [4, 7, 13], u: [0, 0, 0], d: (v) => `광석을 캘 때마다 연료 ${v}% 회복` },
  safe: { f: 'M', r: 2, w: 2, h: 2, name: '금고', v: [40, 90, 200], u: [25, 70, 190], d: (v, u) => `연료 +${u}. 발진마다 ${v}원을 더 벎` },
  btank: { f: 'B', r: 1, w: 1, h: 2, name: '보조 탱크', v: [0.8, 1.5, 2.8], u: [0, 0, 0], d: (v) => `부스터 +${v}초` },
  spark: { f: 'B', r: 1, w: 1, h: 1, name: '점화 플러그', v: [0.3, 0.6, 1.1], u: [14, 38, 105], d: (v, u) => `연료 +${u}. 맞닿은 부스터 부품마다 부스터 +${v}초` },
  crusher: { f: 'B', r: 2, w: 2, h: 1, name: '분쇄 롤러', v: [6, 10, 18], u: [30, 80, 230], d: (v, u) => `연료 +${u}. 바위를 부술 때마다 부스터 ${v}% 참` },
  maw: { f: 'B', r: 2, w: 1, h: 2, name: '포식 흡입구', v: [14, 24, 42], u: [30, 80, 230], d: (v, u) => `연료 +${u}. 괴물을 갈 때마다 부스터 ${v}% 참` },
  nova: { f: 'B', r: 3, w: 2, h: 2, name: '충격파 노즐', v: [2, 3, 5], u: [1, 1.8, 3.2], d: (v, u) => `부스터 +${u}초. 부스터 중에 둘레 ${v}칸을 같이 부숨` },
  engine: { f: 'M', r: 3, w: 3, h: 1, name: '황금 엔진', v: [0.14, 0.26, 0.5], u: [0, 0, 0], d: (v) => `가진 돈 100원마다 배수 +${v}` }
};
const PKEYS: string[] = ['boiler', 'tank', 'flame', 'powder', 'furnace', 'cell', 'coil', 'rod', 'magnet', 'amp', 'gear', 'chain', 'shaft', 'saw', 'spring', 'heart', 'shell', 'leech', 'rage', 'wisp', 'piggy', 'finder', 'plate', 'safe', 'engine', 'btank', 'spark', 'crusher', 'maw', 'nova'];
const COST: number[] = [0, 30, 50, 70];

/* 문을 처음 부술 때마다 하나씩 풀리는 부품 */
const UNLOCKS: string[] = ['safe', 'leech', 'rage', 'spring', 'wisp', 'engine'];

/* ---------- 유물 (문 보상) ---------- */
const RELICS: { [k: string]: { name: string; d: string } } = {
  cells: { name: '용접기', d: '칸 3개를 공짜로 붙임' },
  bench: { name: '넓은 창고', d: '창고 +2칸' },
  regular: { name: '단골 도장', d: '상점마다 첫 새로고침이 공짜' },
  twin: { name: '쌍둥이 설계도', d: '별 2개짜리는 2개면 합체' },
  lamp: { name: '광부의 등', d: '광석이 50% 더 나오고 1원씩 비싸짐' },
  fuse: { name: '긴 심지', d: '부스터가 1.6배 오래감' },
  hull: { name: '가벼운 선체', d: '흙을 25% 쉽게 뚫음' },
  bridge: { name: '배전반', d: '실은 계열마다 시너지 수 +1' },
  bank: { name: '장부', d: '바로 200원. 이자 한도 두 배' },
  seal: { name: '붉은 인장', d: '맨 윗줄 부품이 한 번 더 작동' },
  start: { name: '묵직한 시동', d: '기본 연료 40이 200으로' },
  mixed: { name: '잡동사니 상자', d: '실은 계열 하나마다 ×1.2' },
  scrap: { name: '고철상 친구', d: '부품을 산 값 그대로 팜' }
};
const RKEYS: string[] = ['cells', 'bench', 'regular', 'twin', 'lamp', 'fuse', 'hull', 'bridge', 'bank', 'seal', 'start', 'mixed', 'scrap'];

/* ---------- 지층과 문 ---------- */
interface Stratum { name: string; rows: number; to: number; }
const STRATA: Stratum[] = [
  { name: '마을 천장', rows: 80, to: 100 }, { name: '버섯 늪', rows: 88, to: 220 }, { name: '버려진 갱도', rows: 96, to: 370 },
  { name: '뼈 지층', rows: 104, to: 550 }, { name: '불의 강', rows: 112, to: 760 }, { name: '콘크리트', rows: 120, to: 1000 }
];
interface Gate { name: string; trait: string; text: string; }
const GATES: Gate[] = [
  { name: '나무 문', trait: '', text: '' }, { name: '구리 문', trait: '', text: '' }, { name: '자석 문', trait: '', text: '' },
  { name: '턱뼈 문', trait: 'top', text: '맨 윗줄 부품을 물어 절반만 작동' }, { name: '쇳물 문', trait: 'half', text: '더하기가 절반' }, { name: '천장', trait: 'two', text: '발진 기회가 2번뿐' }
];
/* 지층마다 흙 한 칸의 단단함. 자동 플레이로 맞춘 값 */
const TUNE = { h: [0.95, 5.1, 45, 650, 32000, 2200000], past: 9, gate: 130 };
const TRIES = 3;
const GW = 5, GH = 7;   // 배의 최대 칸

function hardOf(k: number): number { return k < 6 ? TUNE.h[k] : TUNE.h[5] * Math.pow(TUNE.past, k - 5); }
function stratumOf(k: number): Stratum { return k < 6 ? STRATA[k] : { name: '더 큰 지하', rows: 104, to: 1000 + (k - 5) * 400 }; }
function gateOf(k: number): Gate {
  if (k < 6) return GATES[k];
  const q = k % 6;
  if (q === 1) return { name: `${k + 1}번째 문`, trait: 'top', text: '맨 윗줄 부품은 절반만 작동' };
  if (q === 3) return { name: `${k + 1}번째 문`, trait: 'half', text: '더하기가 절반' };
  if (q === 5) return { name: `${k + 1}번째 문`, trait: 'two', text: '발진 기회가 2번뿐' };
  return { name: `${k + 1}번째 문`, trait: '', text: '' };
}
function gateHpOf(k: number): number { return TUNE.gate * hardOf(k) * (k >= 5 ? 1.4 : 1); }
function triesOf(k: number): number { return gateOf(k).trait === 'two' ? 2 : TRIES; }

/* ---------- 난수 ---------- */
class Rng {
  s: number;
  constructor(seed: number) { this.s = Math.floor(seed) % 2147483646 + 1; for (let i = 0; i < 5; i++) this.f(); }
  f(): number { this.s = (this.s * 16807) % 2147483647; return (this.s - 1) / 2147483646; }
  i(n: number): number { return Math.min(n - 1, Math.floor(this.f() * n)); }
}

/* ---------- 한 판 상태 ---------- */
interface Part { id: string; star: number; uid: number; t: number; paid: number; x: number; y: number; rot: number; }
interface Offer { id: string; sold: boolean; }
interface Run {
  r: Rng; money: number; cells: boolean[][]; nCells: number; bought: number; freeCells: number;
  ship: Part[]; store: Part[]; storeMax: number; relics: string[];
  gate: number; tries: number; gateHp: number; launches: number; shop: Offer[]; locked: string[]; rerolls: number; freeRoll: boolean; uid: number;
  bestM: number; bestP: number; kills: number; ores: number; over: boolean;
}
function newRun(seed: number, locked: string[]): Run {
  const cells: boolean[][] = [];
  for (let y = 0; y < GH; y++) { const row: boolean[] = []; for (let x = 0; x < GW; x++) row.push(x >= 1 && x <= 3 && y <= 3); cells.push(row); }
  const s: Run = {
    r: new Rng(seed), money: 100, cells, nCells: 12, bought: 0, freeCells: 0, ship: [], store: [], storeMax: 5, relics: [],
    gate: 0, tries: TRIES, gateHp: gateHpOf(0), launches: 0, shop: [], locked, rerolls: 0, freeRoll: false, uid: 1, bestM: 0, bestP: 0, kills: 0, ores: 0, over: false
  };
  const b = mkPart(s, 'boiler', 1); b.x = 1; b.y = 2; s.ship.push(b);
  return s;
}
function mkPart(s: Run, id: string, star: number): Part { s.uid++; return { id, star, uid: s.uid, t: 0, paid: COST[PARTS[id].r], x: 0, y: 0, rot: 0 }; }
function hasRelic(s: Run, r: string): boolean { return s.relics.indexOf(r) >= 0; }
function pv(p: Part): number { return PARTS[p.id].v[p.star - 1]; }
function pu(p: Part): number { return PARTS[p.id].u[p.star - 1]; }
function pw(p: Part): number { return p.rot === 1 ? PARTS[p.id].h : PARTS[p.id].w; }
function ph(p: Part): number { return p.rot === 1 ? PARTS[p.id].w : PARTS[p.id].h; }
function partText(p: Part): string { return PARTS[p.id].d(pv(p), pu(p)); }

/* ---------- 칸 ---------- */
function occMap(s: Run): number[][] {
  const o: number[][] = [];
  for (let y = 0; y < GH; y++) { const r: number[] = []; for (let x = 0; x < GW; x++) r.push(s.cells[y][x] ? -1 : -2); o.push(r); }
  for (let i = 0; i < s.ship.length; i++) { const p = s.ship[i], w = pw(p), h = ph(p); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[p.y + y][p.x + x] = i; }
  return o;
}
/* 놓을 수 있나. skip: 무시할 부품(지금 들고 있는 것)의 uid */
function canPlace(s: Run, id: string, rot: number, gx: number, gy: number, skip: number): boolean {
  const d = PARTS[id], w = rot === 1 ? d.h : d.w, h = rot === 1 ? d.w : d.h;
  if (gx < 0 || gy < 0 || gx + w > GW || gy + h > GH) return false;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!s.cells[gy + y][gx + x]) return false;
  for (const p of s.ship) { if (p.uid === skip) continue; if (gx < p.x + pw(p) && p.x < gx + w && gy < p.y + ph(p) && p.y < gy + h) return false; }
  return true;
}
function cellCostOf(s: Run): number { return s.freeCells > 0 ? 0 : 20 + s.bought * 6; }
function canGrow(s: Run, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= GW || y >= GH || s.cells[y][x]) return false;
  return (x > 0 && s.cells[y][x - 1]) || (x < GW - 1 && s.cells[y][x + 1]) || (y > 0 && s.cells[y - 1][x]) || (y < GH - 1 && s.cells[y + 1][x]);
}
function buyCell(s: Run, x: number, y: number): boolean {
  if (!canGrow(s, x, y)) return false;
  const c = cellCostOf(s); if (s.money < c) return false;
  if (s.freeCells > 0) s.freeCells--; else { s.money -= c; s.bought++; }
  s.cells[y][x] = true; s.nCells++; return true;
}

/* ---------- 힘 계산 ----------
   힘 = (기본 + 더하기 전부) x 곱하기 전부. steps 를 화면이 그대로 재생한다. */
interface Step { uid: number; kind: string; v: number; from: number; to: number; }
interface Fx { soil: number; rock: number; gate: number; side: number; magnet: number; leech: number; plate: number; ore: number; flip: boolean; boost: number; chgRock: number; chgMon: number; nova: number; income: number; gold: number; }
interface Calc { P: number; add: number; mul: number; steps: Step[]; fam: { [k: string]: number }; tier: { [k: string]: number }; fx: Fx; off: boolean[]; bit: boolean[]; touch: number[][]; }
const SCALE: number[] = [1, 2.7, 7.5];

function calc(s: Run, mean: boolean): Calc {
  const n = s.ship.length, o = occMap(s), trait = gateOf(s.gate).trait;
  const fam: { [k: string]: number } = { F: 0, E: 0, G: 0, C: 0, M: 0 }, tier: { [k: string]: number } = { F: 0, E: 0, G: 0, C: 0, M: 0 };
  for (const p of s.ship) fam[PARTS[p.id].f]++;
  for (const k of FKEYS) { if (fam[k] > 0 && hasRelic(s, 'bridge')) fam[k]++; tier[k] = fam[k] >= SYN_AT[1] ? 2 : fam[k] >= SYN_AT[0] ? 1 : 0; }
  let topRow = 0; while (topRow < GH - 1 && !rowHas(s, topRow)) topRow++;
  const off: boolean[] = [], touch: number[][] = [], empties: number[] = [], top: boolean[] = [], half0: boolean[] = [];
  for (let i = 0; i < n; i++) {
    const p = s.ship[i], w = pw(p), h = ph(p), t: number[] = []; let e = 0;
    for (let x = 0; x < w; x++) { e += see(o, p.x + x, p.y - 1, t); e += see(o, p.x + x, p.y + h, t); }
    for (let y = 0; y < h; y++) { e += see(o, p.x - 1, p.y + y, t); e += see(o, p.x + w, p.y + y, t); }
    touch.push(t); empties.push(e); top.push(p.y === topRow); off.push(false); half0.push(trait === 'top' && p.y === topRow);
  }
  /* 화면에서 켜지는 순서: 아래에서 위, 왼쪽에서 오른쪽 */
  const order: number[] = []; for (let i = 0; i < n; i++) order.push(i);
  order.sort((a, b) => { const A = s.ship[a], B = s.ship[b]; const d = (B.y + ph(B)) - (A.y + ph(A)); return d !== 0 ? d : A.x !== B.x ? A.x - B.x : a - b; });

  const addSyn = tier.F === 2 ? 4 : tier.F === 1 ? 2 : 1, half = trait === 'half' ? 0.5 : 1;
  const base = hasRelic(s, 'start') ? 200 : 40;
  let sum = base, mul = 1; const steps: Step[] = [];
  const times: number[] = [], bAdd: number[] = [], bMul: number[] = [];
  for (let i = 0; i < n; i++) {
    let t = 1, a = 1, m = 1;
    for (const j of touch[i]) { if (off[j]) continue; const q = s.ship[j]; if (q.id === 'spring') t += pv(q); if (q.id === 'furnace') a *= pv(q); if (q.id === 'amp') m *= pv(q); }
    if (top[i] && hasRelic(s, 'seal')) t++;
    if (half0[i]) { a *= 0.5; m *= 0.5; }
    times.push(t); bAdd.push(a); bMul.push(m);
  }
  for (const i of order) {
    if (off[i]) continue;
    const p = s.ship[i], v = pv(p), u = pu(p); let a = 0;
    if (p.id === 'boiler') a = v + u * countFam(s, touch[i], off, 'F');
    else if (p.id === 'tank') a = v + u * touch[i].length;
    else if (p.id === 'gear') a = v + u * countFam(s, touch[i], off, 'G');
    else if (p.id === 'flame' || p.id === 'powder' || p.id === 'saw' || p.id === 'finder') a = v;
    else if (p.id === 'safe' || p.id === 'spark' || p.id === 'crusher' || p.id === 'maw') a = u;
    else if (p.id === 'piggy') a = v * Math.floor(s.money / 10);
    if (a > 0) for (let q = 0; q < times[i]; q++) { const g = Math.max(1, Math.round(a * bAdd[i] * addSyn * half)), f = sum; sum += g; steps.push({ uid: p.uid, kind: 'add', v: g, from: f, to: sum }); }
  }
  let P = sum;
  for (const i of order) {
    if (off[i]) continue;
    const p = s.ship[i], v = pv(p); let m = 1;
    if (p.id === 'cell' || p.id === 'rage') m = v;
    else if (p.id === 'coil') m = 1 + v * touch[i].length;
    else if (p.id === 'rod') m = top[i] ? v : 1.2;
    else if (p.id === 'magnet') m = 1.15;
    else if (p.id === 'chain') m = 1 + v * p.t;
    else if (p.id === 'shaft') m = 1 + v * countFam(s, touch[i], off, 'G');
    else if (p.id === 'heart') m = Math.max(1, v - 0.15 * p.t);
    else if (p.id === 'shell') m = 1 + v * empties[i];
    else if (p.id === 'wisp') m = mean ? (1 + v) / 2 : 1 + Math.floor(Math.random() * v);
    else if (p.id === 'engine') m = 1 + v * Math.floor(Math.min(s.money, 2000) / 100);
    if (m > 1) { m = Math.round((1 + (m - 1) * bMul[i]) * 100) / 100; for (let q = 0; q < times[i]; q++) { const f = P; P *= m; mul *= m; steps.push({ uid: p.uid, kind: 'mul', v: m, from: f, to: P }); } }
  }
  const tail = (m0: number, why: string) => { const m = Math.round(m0 * 100) / 100; if (m > 1) { const f = P; P *= m; mul *= m; steps.push({ uid: 0, kind: why, v: m, from: f, to: P }); } };
  if (tier.E > 0) tail(tier.E === 2 ? 4 : 1.5, 'E');
  if (tier.M === 2) tail(Math.pow(1.1, Math.floor(Math.min(s.money, 1500) / 100)), 'M');
  if (hasRelic(s, 'mixed')) { let c = 0; for (const k of FKEYS) if (fam[k] > 0) c++; tail(Math.pow(1.2, c), 'mixed'); }
  P = Math.max(1, Math.round(P));

  let soft = tier.G === 2 ? 0.55 : tier.G === 1 ? 0.8 : 1, gcut = tier.G === 2 ? 0.55 : tier.G === 1 ? 0.8 : 1;
  const fx: Fx = { soil: 1, rock: 1, gate: 1, side: 0, magnet: 0, leech: tier.C === 2 ? 0.07 : tier.C === 1 ? 0.03 : 0, plate: 0, ore: hasRelic(s, 'lamp') ? 1.5 : 1, flip: false, boost: BOOST_S, chgRock: 0, chgMon: 0, nova: 0, income: 0, gold: tier.M === 2 ? 2 : tier.M === 1 ? 1.5 : 1 };
  let flips = 0;
  for (let i = 0; i < n; i++) {
    if (off[i]) continue; const p = s.ship[i], v = pv(p), u = pu(p), t = times[i];
    if (p.id === 'flame') soft *= Math.pow(1 - u / 100, t);
    else if (p.id === 'powder') gcut *= Math.pow(1 - u / 100, t);
    else if (p.id === 'saw') fx.side += u;
    else if (p.id === 'magnet') fx.magnet = Math.max(fx.magnet, v);
    else if (p.id === 'leech') fx.leech += v * t / 100;
    else if (p.id === 'plate') fx.plate += v * t / 100;
    else if (p.id === 'finder') fx.ore += u / 100;
    else if (p.id === 'safe') fx.income += v * t;
    else if (p.id === 'rage') flips++;
    else if (p.id === 'btank') fx.boost += v * t;
    else if (p.id === 'spark') fx.boost += v * t * countFam(s, touch[i], off, 'B');
    else if (p.id === 'crusher') fx.chgRock += v * t / 100;
    else if (p.id === 'maw') fx.chgMon += v * t / 100;
    else if (p.id === 'nova') { fx.boost += u * t; fx.nova = Math.max(fx.nova, v); }
  }
  fx.soil = soft * (hasRelic(s, 'hull') ? 0.75 : 1); fx.rock = soft; fx.gate = gcut; fx.flip = flips % 2 === 1; fx.side = Math.min(6, fx.side);
  fx.boost = Math.round(fx.boost * (tier.B === 2 ? 2 : tier.B === 1 ? 1.4 : 1) * (hasRelic(s, 'fuse') ? 1.6 : 1) * 10) / 10;
  return { P, add: sum, mul, steps, fam, tier, fx, off, bit: half0, touch };
}
function rowHas(s: Run, y: number): boolean { for (let x = 0; x < GW; x++) if (s.cells[y][x]) return true; return false; }
function see(o: number[][], x: number, y: number, t: number[]): number {
  if (x < 0 || y < 0 || x >= GW || y >= GH) return 0; const v = o[y][x];
  if (v === -1) return 1; if (v >= 0 && t.indexOf(v) < 0) t.push(v); return 0;
}
function countFam(s: Run, t: number[], off: boolean[], f: string): number { let c = 0; for (const j of t) if (!off[j] && PARTS[s.ship[j].id].f === f) c++; return c; }

/* 부스터: 발진마다 가득 찬 한 통. 쓰는 동안 빨라지고, 뭐든 뚫고, 연료를 쓰지 않는다 */
const BASE_V = 85, BOOST_V = 210;         // 초당 도트. 평소 속도와 부스터 속도
const BOOST_S = 1.8;                      // 부품이 없을 때 부스터 한 통(초)
const BOOST_GATE = 0.24, BOOST_HP = 0.07; // 문에 대고 쓰면 1초에 처음 연료의 24% + 문 단단함의 7% 를 공짜로 깎는다
const BOOST_REFILL = 0.5;                 // 문을 부수면 이만큼 다시 찬다

/* ---------- 지형 ----------
   땅은 매끈한 곡선으로 파인다. 바위와 광석은 칸이 아니라 모양이 제각각인 덩어리. 단위는 도트(px), 위가 + */
const O_ROCK = 1, O_HARD = 2, O_ORE = 3, O_GEM = 4, O_CRATE = 5, O_BOMB = 6, O_MON = 7;
const WORLD_W = 216, ROW = 12, DRILL_R = 15, GATE_H = 60;
const STONE_R: number[] = [10, 16, 24];
/* 괴물: 몸집, 갈 때 드는 힘(흙 몇 칸어치), 떨구는 돈 */
interface MonDef { id: string; r: number; cost: number; money: number; }
const MONS: MonDef[] = [
  { id: 'grub', r: 15, cost: 7, money: 3 }, { id: 'mole', r: 22, cost: 15, money: 6 }, { id: 'olm', r: 20, cost: 10, money: 4 },
  { id: 'centi', r: 22, cost: 14, money: 6 }, { id: 'worm', r: 26, cost: 42, money: 20 }
];
const MON_AT: number[][] = [[0, 0, 0, 1], [0, 2, 2, 1], [1, 3, 3, 0], [3, 3, 4, 0], [3, 4, 2, 3], [3, 4, 4, 1]];
interface Obj { t: number; x: number; y: number; r: number; v: number; m: number; alive: boolean; ph: number; dir: number; }
interface Cave { x: number; y: number; rx: number; ry: number; }
interface Layer { k: number; len: number; objs: Obj[]; caves: Cave[]; h: number; safe: number[]; rich: number[]; }

/* 갈림길. 220 도트마다 한쪽은 빈 길(safe), 반대쪽은 광석과 바위가 몰린 길(rich)이 된다 */
const SEG = 220;
function laneAt(a: number[], y: number): number { const u = clampN(y / SEG - 0.5, 0, a.length - 1), i = Math.min(a.length - 2, Math.floor(u)), f = clampN((u - i - 0.2) / 0.6, 0, 1), s = f * f * (3 - 2 * f); return a[i] * (1 - s) + a[i + 1] * s; }
function clampN(v: number, a: number, b: number): number { return v < a ? a : v > b ? b : v; }
/* lane 0: 어디든, 1: 빈 길을 막지 않게, 2: 몰린 길 안쪽 */
function placeObj(L: Layer, r: Rng, t: number, rad: number, v: number, m: number, gap: number, y0: number, lane: number): Obj | undefined {
  for (let q = 0; q < 14; q++) {
    let x = 6 + r.f() * (WORLD_W - 12); const y = y0 + r.f() * (L.len - y0 - 34); let ok = true;
    if (lane === 2) x = clampN(laneAt(L.rich, y) + (r.f() - 0.5) * 30, 18, WORLD_W - 18);
    if (lane === 1) { const d = Math.abs(x - laneAt(L.safe, y)); if (d < rad * 0.85 + 21) continue; if (Math.abs(x - laneAt(L.rich, y)) > 46 && r.f() < 0.45) continue; }
    for (const o of L.objs) { const dx = o.x - x, dy = o.y - y, d = o.r + rad + gap; if (dx * dx + dy * dy < d * d) { ok = false; break; } }
    if (ok) { const o: Obj = { t, x, y, r: rad, v, m, alive: true, ph: r.f(), dir: r.f() < 0.5 ? -1 : 1 }; L.objs.push(o); return o; }
  }
  return undefined;
}
/* 한 지층. y=0 이 맨 아래. old: 이미 문을 부순 지층이면 광석이 덜 나온다 */
function makeLayer(k: number, seed: number, ore: number, old: boolean): Layer {
  const r = new Rng(seed), len = stratumOf(k).rows * ROW, z = Math.min(k, 6), L: Layer = { k, len, objs: [], caves: [], h: hardOf(k), safe: [], rich: [] };
  let sx = 50 + r.f() * 116;
  for (let i = 0; i <= Math.ceil(len / SEG) + 1; i++) { L.safe.push(sx); L.rich.push(clampN(sx < 108 ? sx + 74 + r.f() * 34 : sx - 74 - r.f() * 34, 28, 188)); const d = 46 + r.f() * 62; const e = r.f() < 0.5 ? -d : d; sx = sx + e >= 36 && sx + e <= 180 ? sx + e : sx - e >= 36 && sx - e <= 180 ? sx - e : clampN(sx + e, 36, 180); }
  if (old) return L;      // 이미 뚫은 층은 빈 굴. 멈추지 않고 지나간다
  if (!old) { const c = 1 + Math.floor(len / 900); for (let i = 0; i < c; i++) placeObj(L, r, O_CRATE, 13, 0, 0, 8, 140 + i * 300, 2); }
  const mons = MON_AT[k % 6], nm = Math.round(len / 118 * (1 + z * 0.04));
  for (let i = 0; i < nm; i++) { const id = mons[r.i(mons.length)], o = placeObj(L, r, O_MON, MONS[id].r, 0, id, 24, 110, 1); if (o !== undefined) { if (id === 4) o.x = o.dir < 0 ? WORLD_W - 26 : 26; L.caves.push({ x: o.x, y: o.y, rx: MONS[id].r + 12, ry: MONS[id].r * 0.8 + 6 }); } }
  const nr = Math.round(len / 37);
  for (let i = 0; i < nr; i++) { const q = r.f(), s = q < 0.42 ? 0 : q < 0.8 ? 1 : 2, hard = r.f() < 0.16 + z * 0.02; placeObj(L, r, hard ? O_HARD : O_ROCK, STONE_R[s], r.i(3), 0, 4, 60, 1); }
  for (let i = 0; i < Math.floor(len / 260); i++) placeObj(L, r, O_BOMB, 9, 0, 0, 5, 90, 1);
  const veins = Math.round(len / 100 * ore * (old ? 0.3 : 1));
  for (let i = 0; i < veins; i++) {
    const good = r.f() < 0.80, y0 = 50 + r.f() * (len - 100); let y = y0, x = clampN((good ? laneAt(L.rich, y0) : laneAt(L.safe, y0)) + (r.f() - 0.5) * (good ? 44 : 24), 14, WORLD_W - 14), a = r.f() * 6.28; const gem = good && r.f() < 0.20 + z * 0.03, n = good ? 4 + r.i(4) : 2 + r.i(2);
    for (let j = 0; j < n; j++) {
      let ok = x > 6 && x < WORLD_W - 6 && y > 20 && y < len - 30; if (ok) for (const o of L.objs) { const dx = o.x - x, dy = o.y - y, d = o.r + 6; if (dx * dx + dy * dy < d * d) { ok = false; break; } }
      if (ok) L.objs.push({ t: gem ? O_GEM : O_ORE, x, y, r: 7, v: r.i(3), m: 0, alive: true, ph: r.f(), dir: 1 });
      a += (r.f() - 0.5) * 1.6; x += Math.cos(a) * 14; y += Math.sin(a) * 14;
    }
  }
  const nc = Math.floor(len / 240); for (let i = 0; i < nc; i++) L.caves.push({ x: r.f() * WORLD_W, y: 80 + r.f() * (len - 160), rx: 14 + r.f() * 22, ry: 10 + r.f() * 13 });
  L.objs.sort((a, b) => a.y - b.y); return L;
}
/* 흙을 dist 만큼 뚫는 데 드는 힘 */
function soilCost(h: number, dist: number, fx: Fx): number { return h * 4 * dist / ROW * fx.soil; }
/* 덩어리 하나를 부수는 데 드는 힘 */
function objCost(o: Obj, h: number, fx: Fx): number {
  if (o.t === O_ROCK) return h * 2.2 * o.r * o.r * 0.0218 * fx.rock;
  if (o.t === O_HARD) return h * 5.5 * o.r * o.r * 0.0218 * fx.rock;
  if (o.t === O_MON) return h * MONS[o.m].cost * fx.rock;
  if (o.t === O_CRATE) return h * 4 * fx.rock;
  return 0;
}
function oreMoney(s: Run, gem: boolean): number { return (gem ? 10 : 3) + (hasRelic(s, 'lamp') ? 1 : 0); }

/* 한 지층을 다 뚫는 데 드는 연료의 어림값 */
function pathCost(k: number, fx: Fx): number { return stratumOf(k).rows * 4 * hardOf(k) * (0.98 * fx.soil + 0.22 * fx.rock); }
/* 이 연료로 어디까지 가나. m 높이, broke 부술 문 수, u 다음 문까지의 진행(0~1, 0.7 부터는 문을 갈고 있는 만큼) */
interface Reach { m: number; broke: number; u: number; }
function reachOf(s: Run, P: number, fx: Fx): Reach {
  let k = s.gate, p = P, b = fx.boost * BOOST_V;
  for (let g = 0; g < 40; g++) {
    const len = stratumOf(k).rows * ROW, cost = pathCost(k, fx), free = Math.min(1, b / len), from = k === 0 ? 0 : stratumOf(k - 1).to, to = stratumOf(k).to, need = cost * (1 - free);
    if (p < need) { const f = Math.min(1, p / cost + free); return { m: from + (to - from) * f * 0.97, broke: k - s.gate, u: f * 0.7 }; }
    p -= need; b = Math.max(0, b - len); const hp = (k === s.gate ? s.gateHp : gateHpOf(k)) * fx.gate - (b / BOOST_V) * (BOOST_GATE * P + BOOST_HP * gateHpOf(k));
    if (p < hp) return { m: to, broke: k - s.gate, u: 0.7 + 0.3 * Math.max(0, p / hp) };
    p -= Math.max(0, hp); b = fx.boost * BOOST_V * BOOST_REFILL; k++;
  }
  return { m: stratumOf(k).to, broke: k - s.gate, u: 1 };
}

/* ---------- 상점과 전리품 ---------- */
function rollPart(s: Run, k: number, lucky: boolean): string {
  const z = Math.min(k, 6) / 6, o2 = 0.23 + 0.17 * z, o3 = 0.03 + 0.21 * z, x = s.r.f() * (lucky ? 0.75 : 1), r = x < o3 ? 3 : x < o3 + o2 ? 2 : 1;
  const pool: string[] = [], own: string[] = [];
  for (const id of PKEYS) if (PARTS[id].r === r && s.locked.indexOf(id) < 0) { pool.push(id); let has = false; for (const p of s.ship) if (p.id === id && p.star < 3) has = true; for (const p of s.store) if (p.id === id && p.star < 3) has = true; if (has) own.push(id); }
  /* 이미 실은 부품이 조금 더 잘 나온다: 주는 대로 가도 길이 이어지게 */
  if (own.length > 0 && s.r.f() < 0.3) return own[s.r.i(own.length)];
  return pool[s.r.i(pool.length)];
}
function fillShop(s: Run): void { s.shop = []; for (let i = 0; i < 4; i++) s.shop.push({ id: rollPart(s, s.gate, false), sold: false }); }
function openShop(s: Run): void { s.rerolls = 0; s.freeRoll = hasRelic(s, 'regular'); fillShop(s); if (s.launches === 0) { const a = ['tank', 'gear', 'boiler', 'coil'], i = s.r.i(4); s.shop[0].id = a[i]; s.shop[1].id = a[(i + 1 + s.r.i(3)) % 4]; } }
function rollCost(s: Run): number { return s.freeRoll ? 0 : 20 + s.rerolls * 10; }
function reroll(s: Run): boolean { const c = rollCost(s); if (s.money < c) return false; s.money -= c; if (s.freeRoll) s.freeRoll = false; else s.rerolls++; fillShop(s); return true; }
function lootFor(s: Run, k: number): string[] { const out: string[] = []; let g = 0; while (out.length < 3 && g < 60) { g++; const id = rollPart(s, k + 1, true); if (out.indexOf(id) < 0) out.push(id); } return out; }
function relicsFor(s: Run): string[] { const p: string[] = []; for (const k of RKEYS) if (!hasRelic(s, k) || k === 'cells') p.push(k); const out: string[] = []; while (out.length < 3 && p.length > 0) { const i = s.r.i(p.length); out.push(p[i]); p.splice(i, 1); } return out; }
function priceOf(id: string): number { return COST[PARTS[id].r]; }
function sellPrice(s: Run, p: Part): number { return hasRelic(s, 'scrap') ? p.paid : Math.max(1, Math.floor(p.paid / 2)); }

/* 같은 부품 3개(별이 같아야 함)를 하나로. 배에 실린 것이 자리를 지킨다 */
function mergeAll(s: Run): Part[] {
  const done: Part[] = []; let again = true;
  while (again) {
    again = false;
    const all: Part[] = []; for (const p of s.ship) all.push(p); for (const p of s.store) all.push(p);
    for (const p of all) {
      if (p.star >= 3) continue;
      const g: Part[] = []; for (const q of all) if (q.id === p.id && q.star === p.star) g.push(q);
      const need = hasRelic(s, 'twin') && p.star === 2 ? 2 : 3;
      if (g.length >= need) {
        const keep = g[0]; for (let i = 1; i < need; i++) { keep.paid += g[i].paid; keep.t = Math.max(keep.t, g[i].t); dropPart(s, g[i].uid); }
        keep.star++; if (keep.id === 'heart') keep.t = 0; done.push(keep); again = true; break;
      }
    }
  }
  return done;
}
function dropPart(s: Run, uid: number): void {
  for (let i = 0; i < s.ship.length; i++) if (s.ship[i].uid === uid) { s.ship.splice(i, 1); return; }
  for (let i = 0; i < s.store.length; i++) if (s.store[i].uid === uid) { s.store.splice(i, 1); return; }
}
/* 부품을 하나 얻는다. 창고가 차 있어도 합체로 자리가 나면 받는다 */
function gainPart(s: Run, id: string): boolean {
  if (s.store.length >= s.storeMax) { let c = 0; for (const p of s.ship) if (p.id === id && p.star === 1) c++; for (const p of s.store) if (p.id === id && p.star === 1) c++; if (c < 2) return false; }
  s.store.push(mkPart(s, id, 1)); return true;
}
function interestOf(s: Run): number { return Math.min(hasRelic(s, 'bank') ? 100 : 50, Math.floor(s.money / 50) * 10); }
function takeRelic(s: Run, r: string): void {
  s.relics.push(r); if (r === 'bench') s.storeMax += 2; if (r === 'bank') s.money += 200; if (r === 'cells') s.freeCells += 3;
}
/* 발진이 끝난 뒤 정산. broke: 이번에 부순 문 수 */
function settle(s: Run, broke: number, income: number): number {
  s.launches++; for (const p of s.ship) if (p.id === 'chain' || p.id === 'heart') p.t++;
  if (broke === 0) s.tries--;
  const inc = 30 + interestOf(s) + income; s.money += inc; if (s.tries <= 0) s.over = true; return inc;
}
function breakGate(s: Run): number { const b = 80 + (s.tries - 1) * 30; s.money += b; s.gate++; s.gateHp = gateHpOf(s.gate); s.tries = triesOf(s.gate); return b; }

/* ---------- 숫자 표기 ---------- */
const UNIT: string[] = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극'];
function comma(n: number): string { let t = Math.floor(n), out = ''; if (t === 0) return '0'; while (t > 0) { const q = t % 1000; t = Math.floor(t / 1000); out = (t > 0 ? (q < 10 ? '00' : q < 100 ? '0' : '') : '') + q.toFixed(0) + (out === '' ? '' : ',' + out); } return out; }
function fmt(n: number): string {
  if (n < 10000) return comma(n);
  let u = 0, x = n; while (x >= 10000 && u < UNIT.length - 1) { x /= 10000; u++; }
  if (x >= 100) return comma(x) + UNIT[u];
  if (x >= 10) { const a = Math.floor(x * 10), b = a % 10; return Math.floor(a / 10).toFixed(0) + (b > 0 ? '.' + b.toFixed(0) : '') + UNIT[u]; }
  const a = Math.floor(x * 100), b = a % 100; return Math.floor(a / 100).toFixed(0) + (b > 0 ? '.' + (b % 10 === 0 ? (b / 10).toFixed(0) : (b < 10 ? '0' : '') + b.toFixed(0)) : '') + UNIT[u];
}
function fmtMul(m: number): string { if (m >= 1000) return fmt(m); const a = Math.round(m * 100), i = Math.floor(a / 100), b = a % 100; return comma(i) + (b > 0 ? '.' + (b % 10 === 0 ? (b / 10).toFixed(0) : (b < 10 ? '0' : '') + b.toFixed(0)) : ''); }
