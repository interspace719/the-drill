"use strict";
/* The DRILL 시험판 - 규칙과 숫자. 화면과 소리는 모른다. */
const FKEYS = ['F', 'E', 'G', 'C', 'M'];
const FAM = {
    F: { name: '불', verb: '앞을 녹인다' }, E: { name: '전기', verb: '번개로 친다' }, G: { name: '톱니', verb: '드릴을 키운다' },
    C: { name: '저주', verb: '대가를 내고 크게 번다' }, M: { name: '금', verb: '광석을 끌어모은다' }, X: { name: '확장', verb: '칸을 늘린다' }, N: { name: '공용', verb: '어디에나 맞는다' }
};
const GW = 8, GH = 9;
const LVF = [1, 2.3, 5.4];           // 등급마다 연료
/* f 계열(N 은 공용, 어느 판에나 나옴), r 귀함, fuel 연료, v 등급별 효과, u 별 하나마다 더하는 값, sf 별 하나마다 연료, s 별 칸(왼쪽 위 칸 기준), st 별이 원하는 것
   inv 작을수록 좋은 값(초, 횟수). k 는 계산에 쓰는 몫: bz 부스트 구간 %, be 부스트 힘 %, sz 드릴 크기 %, pc 연료 % */
const PARTS = {
    /* ---- 공용 ---- */
    plug: { f: 'N', r: 1, w: 1, h: 1, name: '점화 플러그', fuel: 10, k: 'bz', v: [4, 7, 12], u: 1, s: [[-1, 0], [1, 0]], st: 'any', d: v => `부스트 구간 +${n1(v)}%`, sd: '구간 +1%' },
    drum: { f: 'N', r: 1, w: 1, h: 1, name: '기름통', fuel: 30, v: [0, 0, 0], u: 0, sf: 7, s: [[0, -1], [0, 1]], st: 'any', d: () => '연료를 가득 싣는다', sd: '연료 +7' },
    bit: { f: 'N', r: 1, w: 1, h: 1, name: '강철 날', fuel: 14, k: 'sz', v: [9, 15, 25], u: 2, s: [[0, 1], [-1, 0]], st: 'any', d: v => `드릴 크기 +${n0(v)}%`, sd: '크기 +2%' },
    gyro: { f: 'N', r: 1, w: 1, h: 1, name: '자이로', fuel: 20, k: 'sp', v: [6, 10, 16], u: 1.5, s: [[-1, 0], [1, 0]], st: 'any', d: v => `속도 +${n0(v)}%. 좌우 조종이 훨씬 빨라짐`, sd: '속도 +1.5%' },
    plow: { f: 'N', r: 1, w: 2, h: 1, name: '흙받이', fuel: 20, k: 'sp', v: [12, 20, 34], u: 2, s: [[0, -1], [1, -1]], st: 'any', d: v => `속도 +${n0(v)}%`, sd: '속도 +2%' },
    belt: { f: 'N', r: 1, w: 1, h: 2, name: '동력 벨트', fuel: 26, v: [45, 75, 130], u: 0, s: [[-1, 0], [1, 0], [-1, 1], [1, 1]], st: 'any', d: v => `별 칸에 닿은 부품의 연료 +${n0(v)}%`, sd: '그 연료가 늘어남' },
    rocket: { f: 'N', r: 2, w: 1, h: 2, name: '보조 로켓', fuel: 18, k: 'be', v: [25, 42, 75], u: 5, s: [[-1, 1], [1, 1]], st: 'any', d: v => `부스트 힘 +${n0(v)}%`, sd: '힘 +5%' },
    damper: { f: 'N', r: 2, w: 1, h: 1, name: '완충 스프링', fuel: 20, v: [25, 40, 65], u: 4, s: [[-1, 0], [1, 0]], st: 'any', d: v => `바위를 갈면서도 안 멈춤. 속도의 ${n0(v)}%로 나아감`, sd: '4% 더 빠르게' },
    warmer: { f: 'N', r: 2, w: 1, h: 1, name: '예열 시계', fuel: 18, v: [2.5, 3.8, 6], u: 0.3, s: [[0, -1], [0, 1]], st: 'any', d: v => `발진하고 ${n1(v)}초 동안 연료를 안 씀`, sd: '0.3초 더' },
    recycle: { f: 'N', r: 2, w: 1, h: 2, name: '재활용통', fuel: 20, v: [3, 5, 8], u: 0.6, s: [[-1, 0], [1, 1]], st: 'any', d: v => `바위 5개를 부술 때마다 연료 +${n1(v)}%`, sd: '0.6% 더' },
    link: { f: 'N', r: 2, w: 1, h: 1, name: '만능 연결기', fuel: 14, v: [0, 0, 0], u: 0, sf: 6, s: [[-1, 0], [1, 0], [0, -1], [0, 1]], st: 'any', d: () => '모든 계열로 침. 무슨 색 별이든 켠다', sd: '연료 +6' },
    twin: { f: 'N', r: 3, w: 2, h: 1, name: '쌍발 노즐', fuel: 32, v: [50, 80, 140], u: 6, s: [[0, 1], [1, 1]], st: 'any', d: v => `부스트 구간이 ${n2(1 + v / 100)}배로 넓어짐`, sd: '0.06배 더' },
    backfire: { f: 'N', r: 3, w: 1, h: 2, name: '역화관', fuel: 20, v: [28, 40, 60], u: 3, s: [[-1, 0], [1, 0]], st: 'any', d: v => `부스트 구간 +${n0(v)}%. 대신 전체 연료 -25%`, sd: '구간 +3%' },
    fork: { f: 'N', r: 2, w: 1, h: 2, name: '소리굽쇠', fuel: 58, v: [60, 90, 140], u: 0, s: [], st: 'any', d: v => `울림 수정이 자주 나오고 물결이 ${n0(v)}% 멀리 퍼짐`, sd: '' },
    /* ---- 불: 앞을 녹인다 ---- */
    boiler: { f: 'F', r: 1, w: 2, h: 2, name: '보일러', fuel: 40, v: [2.2, 1.6, 1.1], u: 0, sf: 12, inv: 0.5, s: [[-1, 0], [2, 0], [-1, 1], [2, 1]], st: 'F', d: v => `${n1(v)}초마다 앞 바위를 녹임`, sd: '연료 +12' },
    tank: { f: 'F', r: 1, w: 1, h: 2, name: '비상 연료통', fuel: 22, v: [14, 22, 36], u: 2, s: [[-1, 1], [1, 1], [0, 2]], st: 'any', d: v => `연료가 바닥나면 한 번 ${n0(v)}% 채움`, sd: '2% 더' },
    flame: { f: 'F', r: 2, w: 1, h: 1, name: '화염 노즐', fuel: 20, k: 'sp', v: [20, 33, 55], u: 4, s: [[0, 1], [-1, 0], [1, 0]], st: 'F', d: v => `불로 흙을 녹이며 달림. 속도 +${n0(v)}%`, sd: '속도 +4%' },
    powder: { f: 'F', r: 2, w: 2, h: 1, name: '폭약고', fuel: 20, v: [22, 34, 50], u: 5, s: [[0, 1], [1, 1]], st: 'F', d: v => `문에 닿으면 터져 문을 ${n0(v)}% 깎음`, sd: '5% 더 깎음' },
    ember: { f: 'F', r: 2, w: 1, h: 1, name: '불씨 항아리', fuel: 18, v: [0.7, 0.45, 0.28], u: -0.05, inv: 0.18, s: [[-1, 0], [1, 0]], st: 'F', d: v => `부스트 중 ${n2(v)}초마다 앞 바위를 녹임`, sd: '0.05초 빠르게' },
    lava: { f: 'F', r: 2, w: 1, h: 2, name: '용암 주머니', fuel: 22, v: [1, 2, 4], u: 0.5, s: [[-1, 0], [1, 0], [0, -1]], st: 'F', d: v => `바위가 녹으면 옆 바위 ${Math.round(v)}개도 녹음`, sd: '별 2개에 1개 더' },
    furnace: { f: 'F', r: 3, w: 2, h: 2, name: '용광로', fuel: 92, v: [3, 5, 8.5], u: 0.4, s: [[0, -1], [1, -1], [-1, 1], [2, 1]], st: 'F', d: v => `2초마다 바위를 녹임. 바위가 녹을 때마다 연료 +${n1(v)}%`, sd: '0.4% 더' },
    /* ---- 전기: 번개로 친다 ---- */
    cell: { f: 'E', r: 1, w: 1, h: 1, name: '축전기', fuel: 14, v: [2, 1.5, 1], u: -0.25, inv: 0.5, s: [[0, -1], [0, 1]], st: 'E', d: v => `${n1(v)}초마다 번개로 하나를 부숨`, sd: '0.25초 빠르게' },
    coil: { f: 'E', r: 1, w: 1, h: 2, name: '코일', fuel: 32, v: [2, 3, 5], u: 1, s: [[-1, 0], [1, 0]], st: 'E', d: v => `3.5초마다 번개로 ${n0(v)}개를 부숨`, sd: '1개 더' },
    rod: { f: 'E', r: 2, w: 1, h: 3, name: '피뢰침', fuel: 20, v: [95, 130, 190], u: 20, s: [[-1, 2], [1, 2], [0, 3]], st: 'E', d: () => `가까이 온 괴물을 번개로 침. 그 괴물은 돈 2배`, sd: '더 멀리 침' },
    fusebox: { f: 'E', r: 2, w: 1, h: 1, name: '과전류 차단기', fuel: 18, v: [80, 140, 260], u: 20, s: [[-1, 0], [1, 0]], st: 'E', d: v => `부스트 중 번개가 ${n0(v)}% 자주 침`, sd: '20% 더 자주' },
    dynamo: { f: 'E', r: 2, w: 2, h: 1, name: '발전기', fuel: 30, v: [2, 3.2, 5.5], u: 0.4, s: [[0, -1], [1, -1]], st: 'E', d: v => `번개가 4번 칠 때마다 연료 +${n1(v)}%`, sd: '0.4% 더' },
    amp: { f: 'E', r: 3, w: 1, h: 1, name: '증폭기', fuel: 58, v: [45, 70, 120], u: 0, s: [[-1, 0], [1, 0], [0, -1]], st: 'any', d: v => `별 칸에 닿은 부품의 효과 +${n0(v)}%`, sd: '그 부품이 세짐' },
    storm: { f: 'E', r: 3, w: 2, h: 2, name: '먹구름 상자', fuel: 94, v: [6, 5, 3], u: -1, inv: 2, s: [[-1, 0], [2, 0], [0, 2], [1, 2]], st: 'E', d: v => `1.8초마다 번개 1번. 번개가 ${Math.ceil(v)}번 치면 화면 전체에 벼락`, sd: '1번 덜 쳐도 됨' },
    /* ---- 톱니: 드릴을 키운다 ---- */
    gear: { f: 'G', r: 1, w: 1, h: 1, name: '톱니바퀴', fuel: 14, k: 'sz', v: [14, 23, 38], u: 4, s: [[-1, 0], [1, 0], [0, -1], [0, 1]], st: 'G', d: v => `드릴 크기 +${n0(v)}%`, sd: '크기 +4%' },
    chain: { f: 'G', r: 1, w: 1, h: 2, name: '사슬', fuel: 36, v: [25, 40, 65], u: 6, s: [[0, -1], [0, 2]], st: 'G', d: v => `바위를 부술 때마다 드릴이 3%씩 커짐. 최대 ${n0(v)}%`, sd: '최대 6% 더' },
    shaft: { f: 'G', r: 2, w: 3, h: 1, name: '굴대', fuel: 32, v: [40, 70, 120], u: 8, s: [[0, -1], [2, -1], [0, 1], [2, 1]], st: 'G', d: v => `바위를 ${n0(v)}% 빨리 갈아냄`, sd: '8% 더 빨리' },
    saw: { f: 'G', r: 3, w: 1, h: 2, name: '왕톱날', fuel: 96, k: 'sz', v: [50, 80, 130], u: 5, s: [[-1, 0], [1, 1]], st: 'any', d: v => `드릴 크기 +${n0(v)}%`, sd: '크기 +5%' },
    press: { f: 'G', r: 2, w: 2, h: 1, name: '압착기', fuel: 60, v: [5, 8, 13], u: 0.6, s: [[-1, 0], [2, 0]], st: 'G', d: v => `커진 드릴 크기 10%마다 연료 +${n1(v)}%`, sd: '0.6% 더' },
    whirl: { f: 'G', r: 3, w: 1, h: 1, name: '회오리 날', fuel: 20, v: [35, 55, 90], u: 6, s: [[-1, 0], [1, 0]], st: 'G', d: v => `부스트 중 드릴 크기 +${n0(v)}%`, sd: '6% 더' },
    spring: { f: 'G', r: 3, w: 2, h: 2, name: '태엽', fuel: 36, v: [100, 160, 250], u: 15, s: [[0, -1], [1, -1], [0, 2], [1, 2]], st: 'any', d: v => `6초마다 ${n0(v * 0.042)}m를 공짜로 돌진`, sd: '0.6m 더' },
    /* ---- 저주: 대가를 낸다 ---- */
    heart: { f: 'C', r: 1, w: 1, h: 1, name: '금 간 심장', fuel: 8, k: 'pc', v: [26, 45, 85], u: 7, s: [[-1, 0], [1, 0]], st: 'C', d: v => `연료 +${n0(v)}%. 대신 마을 지원금이 안 나옴`, sd: '7% 더' },
    shell: { f: 'C', r: 1, w: 1, h: 1, name: '빈 껍데기', fuel: 8, v: [9, 15, 26], u: 0, s: [[-1, 0], [1, 0], [0, -1], [0, 1]], st: 'empty', d: v => `별 칸이 비어 있어야 켜짐. 켜진 별마다 연료 +${n0(v)}%`, sd: '비워 둘 것' },
    leech: { f: 'C', r: 1, w: 1, h: 2, name: '거머리', fuel: 26, v: [4, 6.5, 11], u: 1, s: [[0, -1], [0, 2]], st: 'C', d: v => `괴물을 부술 때마다 연료 ${n1(v)}% 회복`, sd: '1% 더' },
    pact: { f: 'C', r: 2, w: 1, h: 1, name: '피의 계약서', fuel: 14, v: [2, 3.2, 5.5], u: 0.4, s: [[0, -1], [0, 1]], st: 'C', d: v => `괴물 하나마다 이번 비행 부스트 구간 +${n1(v)}%`, sd: '0.4% 더' },
    lantern: { f: 'C', r: 2, w: 1, h: 2, name: '원혼 등불', fuel: 26, v: [35, 55, 90], u: 6, s: [[-1, 0], [1, 0]], st: 'C', d: v => `연료가 절반 아래면 드릴 크기 +${n0(v)}%`, sd: '6% 더' },
    rage: { f: 'C', r: 3, w: 2, h: 2, name: '폭주 기관', fuel: 72, k: 'pc', v: [60, 100, 190], u: 10, s: [[-1, 0], [2, 0], [0, -1], [1, -1]], st: 'any', d: v => `연료 +${n0(v)}%. 대신 좌우 조종이 뒤집힘`, sd: '10% 더' },
    wisp: { f: 'C', r: 3, w: 1, h: 1, name: '도깨비불', fuel: 16, v: [34, 56, 100], u: 6, s: [[0, -1], [0, 1]], st: 'C', d: v => `부스트에 들어갈 때 연료 0~${n0(v)}%를 얻음. 운`, sd: '최대 6% 더' },
    /* ---- 금: 광석을 끌어모은다 ---- */
    piggy: { f: 'M', r: 1, w: 1, h: 1, name: '저금통', fuel: 14, v: [20, 35, 60], u: 6, s: [[-1, 0], [1, 0]], st: 'M', d: v => `비행에서 번 돈 +${n0(v)}%`, sd: '6% 더' },
    magnet: { f: 'M', r: 1, w: 2, h: 1, name: '자석', fuel: 30, v: [55, 85, 130], u: 14, s: [[0, 1], [1, 1]], st: 'M', d: () => `둘레의 광석을 끌어옴`, sd: '더 멀리서' },
    finder: { f: 'M', r: 1, w: 1, h: 2, name: '광맥 탐지기', fuel: 28, v: [1, 2, 4], u: 0.5, s: [[-1, 0], [1, 0]], st: 'M', d: v => `광맥이 더 많이 나옴. 광석마다 +${Math.round(v)}원`, sd: '별 2개에 1원 더' },
    plate: { f: 'M', r: 2, w: 2, h: 1, name: '도금 판', fuel: 26, v: [0.5, 0.8, 1.3], u: 0.15, s: [[0, -1], [1, -1]], st: 'M', d: v => `광석을 캘 때마다 연료 ${n1(v)}% 회복`, sd: '0.15% 더' },
    safe: { f: 'M', r: 2, w: 2, h: 2, name: '금고', fuel: 32, v: [45, 80, 150], u: 8, s: [[-1, 1], [2, 1]], st: 'M', d: v => `발진마다 +${n0(v)}원`, sd: '8원 더' },
    sprayer: { f: 'M', r: 2, w: 1, h: 1, name: '금가루 분사기', fuel: 18, v: [100, 170, 300], u: 20, s: [[0, -1], [0, 1]], st: 'M', d: v => `부스트 중 버는 돈 +${n0(v)}%`, sd: '20% 더' },
    ingot: { f: 'M', r: 2, w: 2, h: 1, name: '금괴', fuel: 18, v: [3, 5, 9], u: 0.5, s: [[-1, 0], [2, 0]], st: 'M', d: v => `가진 돈 40원마다 연료 +${n1(v)}%. 400원까지`, sd: '0.5% 더' },
    engine: { f: 'M', r: 3, w: 3, h: 1, name: '황금 엔진', fuel: 82, v: [6, 10, 17], u: 0.7, s: [[0, 1], [1, 1], [2, 1]], st: 'any', d: v => `비행 중 50원 벌 때마다 연료 +${n1(v)}%`, sd: '0.7% 더' },
    /* ---- 전설: 규칙을 바꾼다 ---- */
    hyper: { f: 'N', r: 4, name: '쌍두 점화기', fuel: 34, v: [20, 32, 50], st: 'any', d: v => `출발하자마자 연료 첫 ${n0(v)}%도 부스트가 됨` },
    crown: { f: 'N', r: 4, name: '만능 왕관', fuel: 24, v: [0, 0, 0], st: 'any', d: () => '맞닿은 부품의 별을 전부 켬' },
    hole: { f: 'N', r: 4, name: '꼬마 블랙홀', fuel: 54, v: [5, 3.8, 2.6], inv: 1.2, st: 'any', d: v => `${n1(v)}초마다 둘레의 모든 것을 빨아들여 부숨` },
    sun: { f: 'F', r: 4, name: '작은 태양', fuel: 76, v: [3, 2.2, 1.4], inv: 0.6, st: 'F', d: v => `${n1(v)}초마다 바위를 녹임. 녹은 바위는 옆으로 끝없이 번짐` },
    tesla: { f: 'E', r: 4, name: '메아리 번개', fuel: 24, v: [1, 2, 3], st: 'E', d: v => `번개가 칠 때마다 ${Math.round(v)}번 더 침` },
    titan: { f: 'G', r: 4, name: '거인의 턱', fuel: 52, v: [1, 1, 1], st: 'G', d: () => '제일 큰 바위만 빼고 닿는 즉시 부숨' },
    devil: { f: 'C', r: 4, name: '악마의 주사위', fuel: 30, v: [30, 45, 70], st: 'C', d: v => `연료가 바닥나면 절반 확률로 ${n0(v)}% 되살아남. 질 때까지 계속` },
    midas: { f: 'M', r: 4, name: '황금 손', fuel: 42, v: [0.6, 1, 1.7], st: 'M', d: v => `바위 돈 3배. 바위마다 연료 +${n1(v)}%` },
    /* ---- 확장 칸 ---- */
    x3: { f: 'X', r: 1, w: 1, h: 3, name: '긴 갑판', fuel: 0, c: [[0, 0], [0, 1], [0, 2]], cost: 50 },
    x3l: { f: 'X', r: 1, w: 2, h: 2, name: '꺾인 갑판', fuel: 0, c: [[0, 0], [0, 1], [1, 1]], cost: 50 },
    x4: { f: 'X', r: 2, w: 2, h: 2, name: '네모 갑판', fuel: 0, c: [[0, 0], [1, 0], [0, 1], [1, 1]], cost: 65 },
    x4t: { f: 'X', r: 2, w: 3, h: 2, name: '산 모양 갑판', fuel: 0, c: [[1, 0], [0, 1], [1, 1], [2, 1]], cost: 65 },
    x5: { f: 'X', r: 3, w: 3, h: 3, name: '십자 갑판', fuel: 0, c: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], cost: 80 }
};
function n0(v) { return Math.round(v); }
/* 부품 모양. c 칸들, a 그림이 놓이는 자리. art/build.py 도 이걸 읽는다 */
const SHAPES = {"plug":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"drum":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"bit":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"gyro":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"plow":{"w":2,"h":1,"c":[[0,0],[1,0]],"a":[0,0]},"belt":{"w":2,"h":3,"c":[[0,0],[0,1],[1,1],[1,2]],"a":[0,0]},"rocket":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"damper":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"warmer":{"w":2,"h":1,"c":[[0,0],[1,0]],"a":[0,0]},"recycle":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"link":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"twin":{"w":3,"h":2,"c":[[0,0],[1,0],[1,1],[2,1]],"a":[0,0]},"backfire":{"w":2,"h":2,"c":[[1,0],[0,1],[1,1]],"a":[1,0]},"fork":{"w":3,"h":2,"c":[[0,0],[2,0],[0,1],[1,1],[2,1]],"a":[1,0]},"boiler":{"w":2,"h":2,"c":[[0,0],[1,0],[0,1],[1,1]],"a":[0,0]},"tank":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"flame":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"powder":{"w":2,"h":1,"c":[[0,0],[1,0]],"a":[0,0]},"ember":{"w":2,"h":2,"c":[[0,0],[1,1]],"a":[0,0]},"lava":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"furnace":{"w":3,"h":3,"c":[[0,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],"a":[0,0]},"cell":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"coil":{"w":2,"h":2,"c":[[0,0],[0,1],[1,1]],"a":[0,0]},"rod":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"fusebox":{"w":2,"h":2,"c":[[1,0],[0,1]],"a":[1,0]},"dynamo":{"w":2,"h":2,"c":[[0,0],[1,0],[1,1]],"a":[0,0]},"amp":{"w":3,"h":3,"c":[[1,0],[0,1],[1,1],[2,1],[1,2]],"a":[1,1]},"storm":{"w":3,"h":3,"c":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[1,2]],"a":[0,0]},"gear":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"chain":{"w":2,"h":3,"c":[[1,0],[0,1],[1,1],[0,2]],"a":[1,0]},"shaft":{"w":3,"h":1,"c":[[0,0],[1,0],[2,0]],"a":[0,0]},"saw":{"w":3,"h":3,"c":[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]],"a":[0,0]},"press":{"w":3,"h":2,"c":[[0,0],[1,0],[2,0],[0,1],[2,1]],"a":[0.5,0]},"whirl":{"w":2,"h":2,"c":[[0,0],[1,1]],"a":[0,0]},"spring":{"w":2,"h":2,"c":[[0,0],[1,0],[0,1],[1,1]],"a":[0,0]},"heart":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"shell":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"leech":{"w":2,"h":2,"c":[[0,0],[1,0],[0,1]],"a":[0,0]},"pact":{"w":2,"h":1,"c":[[0,0],[1,0]],"a":[0,0]},"lantern":{"w":2,"h":2,"c":[[0,0],[0,1],[1,1]],"a":[0,0]},"rage":{"w":2,"h":3,"c":[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],"a":[0,0]},"wisp":{"w":2,"h":2,"c":[[1,0],[0,1]],"a":[1,0]},"piggy":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"magnet":{"w":2,"h":2,"c":[[0,0],[1,0],[0,1]],"a":[0,0]},"finder":{"w":1,"h":3,"c":[[0,0],[0,1],[0,2]],"a":[0,0]},"plate":{"w":2,"h":2,"c":[[0,0],[1,0],[0,1]],"a":[0,0]},"safe":{"w":2,"h":2,"c":[[0,0],[1,0],[0,1],[1,1]],"a":[0,0]},"sprayer":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"ingot":{"w":2,"h":1,"c":[[0,0],[1,0]],"a":[0,0]},"engine":{"w":4,"h":2,"c":[[0,0],[1,0],[2,0],[3,0],[1,1],[2,1]],"a":[0,0]},"tesla":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"crown":{"w":1,"h":1,"c":[[0,0]],"a":[0,0]},"hyper":{"w":1,"h":2,"c":[[0,0],[0,1]],"a":[0,0]},"devil":{"w":2,"h":1,"c":[[0,0],[1,0]],"a":[0,0]},"sun":{"w":3,"h":3,"c":[[1,0],[0,1],[1,1],[2,1],[1,2]],"a":[0,0]},"hole":{"w":2,"h":2,"c":[[0,0],[1,0],[0,1],[1,1]],"a":[0,0]},"titan":{"w":3,"h":2,"c":[[0,0],[1,0],[2,0],[1,1]],"a":[0,0]},"midas":{"w":2,"h":2,"c":[[0,0],[0,1],[1,1]],"a":[0,0]}};
/* 별: 배에 안 닿는 이웃 칸에서, 오목한 곳을 먼저 고르고 서로 멀리 떨어지게 */
for (const k in SHAPES) { const d = PARTS[k], q = SHAPES[k]; d.w = q.w; d.h = q.h; d.c = q.c; if (d.st === 'empty') continue; const has = (x, y) => q.c.some(c => c[0] === x && c[1] === y), cand = [];
    for (const c of q.c) for (const e of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const x = c[0] + e[0], y = c[1] + e[1]; if (!has(x, y) && !cand.some(p => p.x === x && p.y === y)) cand.push({ x, y, n: [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(g => has(x + g[0], y + g[1])).length }); }
    const want = [0, 2, 2, 3, 3, 4, 4, 5, 5][q.c.length], seed = k.length + k.charCodeAt(0), out = []; cand.sort((a, b) => b.n - a.n || ((a.x * 7 + a.y * 13 + seed) % 5) - ((b.x * 7 + b.y * 13 + seed) % 5)); out.push(cand[0]); while (out.length < want) { let b = null, bd = -1; for (const p of cand) { if (out.indexOf(p) >= 0) continue; const m = Math.min(...out.map(o => Math.abs(o.x - p.x) + Math.abs(o.y - p.y))) + p.n * 0.6; if (m > bd) { bd = m; b = p; } } out.push(b); } d.s = out.map(p => [p.x, p.y]); }
/* 별 보상: 하나마다 +20%, 전부 켜면 별 2개짜리 2배, 3개 2.5배, 4개 3배 */
const starMul = (n, all) => all > 0 && n >= all ? 1 + all * 0.5 : 1 + n * 0.2;
/* 짝 조합: 둘이 맞닿으면 새 효과 */
const DUOS = [
    { a: 'boiler', b: 'coil', name: '번개 용접', d: '번개가 친 곳 옆 바위도 녹음' }, { a: 'chain', b: 'gear', name: '맞물림', d: '사슬로 커지는 한도 2배' }, { a: 'plug', b: 'rocket', name: '직결 점화', d: '부스트 구간 +10%' }, { a: 'magnet', b: 'finder', name: '광맥 사냥', d: '광석 돈 2배' },
    { a: 'heart', b: 'leech', name: '뛰는 심장', d: '거머리 회복 2배' }, { a: 'saw', b: 'shaft', name: '제재소', d: '바위 돈 2배' }, { a: 'flame', b: 'plow', name: '불도저', d: '속도 +25%' }, { a: 'cell', b: 'fusebox', name: '합선', d: '번개가 늘 60% 자주 침' },
    { a: 'tank', b: 'backfire', name: '폭발 배기', d: '비상 연료 2배' }, { a: 'rage', b: 'wisp', name: '귀신 들린 기관', d: '조종이 안 뒤집힘' }, { a: 'piggy', b: 'safe', name: '돼지 금고', d: '착륙 지원금 3배' }, { a: 'belt', b: 'drum', name: '연료 직결', d: '기름통 연료 3배' }
];
const duoOf = id => DUOS.filter(q => q.a === id || q.b === id);
function n2(v) { return Math.round(v * 100) / 100; }
function n1(v) { return Math.round(v * 10) / 10; }
const PKEYS = Object.keys(PARTS).filter(k => PARTS[k].f !== 'X'), XKEYS = ['x3', 'x3l', 'x4', 'x4t', 'x5'];
const isX = id => PARTS[id].f === 'X';
/* 등급: 1 보통 2 고급 3 희귀 4 전설. 값은 등급과 칸 수로 정한다 */
const RNAME = ['', '보통', '고급', '희귀', '전설'], RCOL = [0, 0xd8d0cc, 0x62bcff, 0xcf86ff, 0xffcf3e];
const COST = [0, 36, 68, 105, 170];
const roleOf = id => { const n = PARTS[id].c.length; return n >= 5 ? '코어' : n >= 3 ? '일반' : '보조'; };
const START = { F: 'boiler', E: 'coil', G: 'chain', C: 'leech', M: 'magnet' };
const X_CHANCE = 0.16, X_DRY = 2;
/* ---------- 유물 (문 보상) ---------- */
const RELICS = {
    bench: { name: '넓은 창고', d: '창고 +2칸' }, regular: { name: '단골 도장', d: '새로고침을 공짜로 한 번 더' }, twin: { name: '쌍둥이 설계도', d: '상점 첫 칸에 늘 내가 가진 부품이 나옴' },
    lamp: { name: '광부의 등', d: '광석이 50% 더 나옴' }, fuse: { name: '긴 심지', d: '부스트 구간 +10%' }, hull: { name: '가벼운 선체', d: '속도 +15%' },
    bridge: { name: '배전반', d: '켜진 별마다 연료 +2%' }, bank: { name: '장부', d: '바로 250원' }, seal: { name: '붉은 인장', d: '부스트 구간이 50%를 넘으면 부스트 힘이 2배' },
    start: { name: '묵직한 시동', d: '기본 연료 50이 120으로' }, mixed: { name: '잡동사니 상자', d: '실은 계열 하나마다 연료 +7%' }, scrap: { name: '고철상 친구', d: '부품을 산 값 그대로 팜' }
};
const RKEYS = Object.keys(RELICS);
const STRATA = [
    { name: '마을 천장', to: 150 }, { name: '버섯 늪', to: 330 }, { name: '버려진 갱도', to: 560 }, { name: '뼈 지층', to: 820 }, { name: '불의 강', to: 1130 }, { name: '콘크리트', to: 1500 }
];
const GATES = ['나무 문', '구리 문', '자석 문', '턱뼈 문', '쇳물 문', '천장'];
const LEN = 2250, GOAL = 3, WORLD_W = 432, MID = 216;   // 지층 하나의 높이, 시험판 목표, 땅 폭
const TUNE = { h: [0.132, 0.66, 2.9, 7.5, 19, 46], past: 2.4, gate: [510, 800, 1250] };
const BASE_FUEL = 50, SPEED = 125, BOOST0 = 10, BOOSTK = 2, VMAX = 400;   // 부스트: 마지막 10%, 속도 두 배
const hardOf = k => k < 6 ? TUNE.h[k] : TUNE.h[5] * Math.pow(TUNE.past, k - 5);
const stratumOf = k => k < 6 ? STRATA[k] : { name: '더 큰 지하', to: 1500 + (k - 5) * 400 };
const gateName = k => k < 6 ? GATES[k] : `${k + 1}번째 문`;
const gateHpOf = k => TUNE.gate[Math.min(k, TUNE.gate.length - 1)] * hardOf(k);
const triesOf = () => 4;
const loOf = k => k === 0 ? 0 : stratumOf(k - 1).to;
/* ---------- 난수 ---------- */
class Rng {
    constructor(seed) { this.s = Math.floor(seed) % 2147483646 + 1; for (let i = 0; i < 5; i++) this.f(); }
    f() { this.s = (this.s * 16807) % 2147483647; return (this.s - 1) / 2147483646; }
    i(n) { return Math.min(n - 1, Math.floor(this.f() * n)); }
    shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = this.i(i + 1), t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
}
function newRun(seed) {
    const cells = []; for (let y = 0; y < GH; y++) { const r = []; for (let x = 0; x < GW; x++) r.push(x >= 2 && x <= 5 && y >= 2 && y <= 6); cells.push(r); }
    const r = new Rng(seed), fams = r.shuffle(FKEYS).slice(0, 3);
    fams.sort((a, b) => FKEYS.indexOf(a) - FKEYS.indexOf(b));
    const s = { r, fams, money: 130, cells, nCells: 20, ship: [], store: [], storeMax: 5, relics: [], gate: 0, tries: triesOf(0), gateHp: gateHpOf(0), launches: 0, shop: [], rolls: 0, dry: 0, uid: 1, bestM: 0, bestP: 0, kills: 0, over: false };
    const b = mkPart(s, START[fams[r.i(3)]], 1); b.x = 2; b.y = 2; s.ship.push(b); return s;
}
function mkPart(s, id, lv) { s.uid++; return { id, lv, uid: s.uid, paid: priceOf(id), x: 0, y: 0, rot: 0 }; }
const hasRelic = (s, r) => s.relics.indexOf(r) >= 0;
const priceOf = id => PARTS[id].cost || Math.round((COST[PARTS[id].r] + PARTS[id].c.length * 6) / 5) * 5;
const sellPrice = (s, p) => hasRelic(s, 'scrap') ? p.paid : Math.max(1, Math.floor(p.paid / 2));
/* ---------- 모양과 칸 ---------- */
function turn(x, y, w, h, rot) { return rot === 0 ? [x, y] : rot === 1 ? [h - 1 - y, x] : rot === 2 ? [w - 1 - x, h - 1 - y] : [y, w - 1 - x]; }
const SHC = {}, STC = {};
function cellsOf(id, rot) { const k = id + rot; if (!SHC[k]) { const d = PARTS[id], a = d.c || [], o = []; if (!d.c) for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) a.push([x, y]); for (const c of a) o.push(turn(c[0], c[1], d.w, d.h, rot)); SHC[k] = o; } return SHC[k]; }
function starsOf(id, rot) { const k = id + rot; if (!STC[k]) { const d = PARTS[id]; STC[k] = (d.s || []).map(c => turn(c[0], c[1], d.w, d.h, rot)); } return STC[k]; }
const wOf = (id, rot) => rot % 2 === 1 ? PARTS[id].h : PARTS[id].w, hOf2 = (id, rot) => rot % 2 === 1 ? PARTS[id].w : PARTS[id].h;
function rotsOf(id) { const d = PARTS[id]; if (d.w === 1 && d.h === 1 && d.st === 'empty') return 1; if (isX(id)) return isX(id) && id !== 'x3' && id !== 'x3l' && id !== 'x4t' ? 1 : id === 'x3' ? 2 : 4; return 4; }
const inGrid = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH;
/* 제자리에 못 들어간 부품(삐져나오거나 겹침)은 쉰다. 나중에 건드린 쪽이 밀린다 */
function goodParts(s) { const used = {}, out = []; for (const p of s.ship) { const c = cellsOf(p.id, p.rot).map(q => [p.x + q[0], p.y + q[1]]); p.bad = c.some(q => !inGrid(q[0], q[1]) || !s.cells[q[1]][q[0]] || used[q]); if (p.bad) continue; for (const q of c) used[q] = 1; out.push(p); } return out; }
/* 칸마다: -2 칸 없음, -1 빈칸, 0 이상은 부품 번호 */
function occMap(s) { const o = []; for (let y = 0; y < GH; y++) { const r = []; for (let x = 0; x < GW; x++) r.push(s.cells[y][x] ? -1 : -2); o.push(r); } s.ship.forEach((p, i) => { for (const c of cellsOf(p.id, p.rot)) if (inGrid(p.x + c[0], p.y + c[1])) o[p.y + c[1]][p.x + c[0]] = i; }); return o; }
/* 0 못 놓음, 1 다른 부품을 밀어내고 놓음, 2 빈자리 */
function spotOk(s, id, rot, gx, gy, uid) {
    if (isX(id)) { let touch = false; for (const c of cellsOf(id, rot)) { const x = gx + c[0], y = gy + c[1]; if (!inGrid(x, y) || s.cells[y][x]) return 0; for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inGrid(x + d[0], y + d[1]) && s.cells[y + d[1]][x + d[0]]) touch = true; } return touch ? 2 : 0; }
    for (const c of cellsOf(id, rot)) { const x = gx + c[0], y = gy + c[1]; if (!inGrid(x, y) || !s.cells[y][x]) return 0; }
    const mine = {}; for (const c of cellsOf(id, rot)) mine[(gx + c[0]) + ',' + (gy + c[1])] = 1;
    for (const p of s.ship) if (p.uid !== uid) for (const c of cellsOf(p.id, p.rot)) if (mine[(p.x + c[0]) + ',' + (p.y + c[1])]) return 1;
    return 2;
}
function addCells(s, id, rot, gx, gy) { for (const c of cellsOf(id, rot)) { s.cells[gy + c[1]][gx + c[0]] = true; s.nCells++; } }
function touching(p, q) { const a = cellsOf(p.id, p.rot), b = cellsOf(q.id, q.rot); return a.some(c => b.some(d => Math.abs(p.x + c[0] - q.x - d[0]) + Math.abs(p.y + c[1] - q.y - d[1]) === 1)); }
/* 부품마다 별 칸이 켜졌는지. 돌려주는 것: [{x, y, on, j}] */
function starState(s, p, o) {
    const st = PARTS[p.id].st, out = [], cr = p.id !== 'crown' && s.ship.some(q => q.id === 'crown' && touching(p, q));
    for (const c of starsOf(p.id, p.rot)) { const x = p.x + c[0], y = p.y + c[1]; let on = false, j = -1; if (inGrid(x, y)) { j = o[y][x]; on = st === 'empty' ? j === -1 : j >= 0 && (st === 'any' || s.ship[j].id === 'link' || PARTS[s.ship[j].id].f === st); } out.push({ x, y, on: on || cr, j, st }); }
    return out;
}
/* ---------- 연료와 부스트 계산 ---------- */
function calc(s0) {
    const s = Object.assign({}, s0, { ship: goodParts(s0) }), o = occMap(s), eq = [], fam = {}; let lit = 0; const rel = k => hasRelic(s, k);
    for (const p of s.ship) { const ss = starState(s, p, o); let n = 0; for (const q of ss) if (q.on) n++; lit += n; if (PARTS[p.id].f !== 'N') fam[PARTS[p.id].f] = 1; eq.push({ uid: p.uid, id: p.id, lv: p.lv, lit: n, ss, amp: 0, blt: 0, v: 0, fuel: 0, mul: starMul(n, PARTS[p.id].st === 'empty' ? 99 : ss.length), full: n >= ss.length }); }
    const duos = []; for (const q of DUOS) { let hit = null; s.ship.forEach((p, i) => { if (p.id === q.a && !hit) for (const c of cellsOf(p.id, p.rot)) for (const e of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + c[0] + e[0], y = p.y + c[1] + e[1]; if (inGrid(x, y) && o[y][x] >= 0 && s.ship[o[y][x]].id === q.b) hit = [p.uid, s.ship[o[y][x]].uid]; } }); if (hit) duos.push({ q, u: hit }); } const duo = n => duos.some(d => d.q.name === n);
    const near1 = (e, f) => { const seen = {}; for (const q of e.ss) if (q.on && q.j >= 0 && !seen[q.j]) { seen[q.j] = 1; f(eq[q.j]); } };
    for (const e of eq) { if (e.id === 'amp') near1(e, q => { q.amp += PARTS.amp.v[e.lv - 1] * e.mul / 100; }); }
    for (const e of eq) { const d = PARTS[e.id]; let v = d.v[e.lv - 1], k = e.mul * (1 + e.amp); if (e.id === 'shell') k = (1 + e.amp) * (e.full ? 1.5 : 1); if (d.inv) v = Math.max(d.inv, v / k); else v *= k; e.v = v; } for (const e of eq) if (e.id === 'belt') near1(e, q => { q.blt += e.v / 100; });
    const order = eq.map((e, i) => i).sort((a, b) => (s.ship[b].y + hOf2(s.ship[b].id, s.ship[b].rot)) - (s.ship[a].y + hOf2(s.ship[a].id, s.ship[a].rot)) || s.ship[a].x - s.ship[b].x), sum = k => eq.reduce((a, e) => a + (PARTS[e.id].k === k ? e.v : 0), 0), all = id => eq.filter(e => e.id === id);
    const steps = []; let P = rel('start') ? 120 : BASE_FUEL; const base = P, size = 1 + sum('sz') / 100, spd = 1 + sum('sp') / 100 + (rel('hull') ? 0.15 : 0) + (duo('불도저') ? 0.25 : 0);
    for (const i of order) { const e = eq[i], d = PARTS[e.id], g0 = d.fuel * (d.v[0] ? 1 + (e.mul - 1) * 0.4 : e.mul) * LVF[e.lv - 1] * (e.id === 'drum' && duo('연료 직결') ? 3 : 1), g = Math.round(g0 * (1 + e.blt)); e.fuel += Math.round(g0); steps.push({ uid: e.uid, kind: 'add', v: g, to: P + g }); P += g; }
    for (const e of all('belt')) near1(e, q => { const d = PARTS[q.id]; e.fuel += Math.round(d.fuel * LVF[q.lv - 1] * e.v / 100); });
    const mul = (e, pc, uid) => { if (!pc) return; const g = P * pc / 100; if (e) e.fuel += g; steps.push({ uid, kind: 'mul', v: 1 + pc / 100, to: P + g }); P += g; };
    for (const i of order) { const e = eq[i]; if (PARTS[e.id].k === 'pc') mul(e, e.v, e.uid); else if (e.id === 'shell') mul(e, e.v * e.lit, e.uid); else if (e.id === 'press') mul(e, e.v * (size - 1) * 10, e.uid); else if (e.id === 'ingot') mul(e, e.v * Math.floor(Math.min(400, s.money) / 40), e.uid); }
    if (rel('bridge')) mul(null, lit * 2, 0); if (rel('mixed')) mul(null, Object.keys(fam).length * 7, 0); for (const e of all('backfire')) { const g = P * 0.25; P -= g; steps.push({ uid: e.uid, kind: 'mul', v: 0.75, to: P }); }
    /* 부스트 구간: 더한 다음 곱한다 */
    let bz = BOOST0 + sum('bz') + (rel('fuse') ? 10 : 0) + (duo('직결 점화') ? 10 : 0), bm = 1; for (const e of all('backfire')) bz += e.v; for (const e of all('twin')) bm *= 1 + e.v / 100; const bsum = bz; bz = Math.min(100, bz * bm);
    let be = BOOSTK * (1 + sum('be') / 100); if (rel('seal') && bz > 50) be *= 2;
    return { front: Math.min(60, all('hyper').reduce((a, e) => a + e.v, 0)), duos, duo, P: Math.round(P), spd, base, eq, steps, lit, size, bz, bm, bsum, be };
}
/* 어느 부품이 한 도트를 뚫는 동안 연료로 쳐서 얼마를 아껴 주나 (예상 높이에 씀) */
const AVG = { load: 0.42, rock: 70, mon: 0.0022, ore: 0.016 };
function savePer(e, c, h) {
    const v = e.v, P = c.P, sec = 1 / SPEED, rock = AVG.rock * h, b = c.bz / 100, zapK = (1 + b * c.eq.reduce((a, q) => a + (q.id === 'fusebox' ? q.v / 100 : 0), 0)) * (1 + c.eq.reduce((a, q) => a + (q.id === 'tesla' ? q.v : 0), 0)), lavaK = 1 + c.eq.reduce((a, q) => a + (q.id === 'lava' ? q.v * 0.5 : 0), 0);
    switch (e.id) {
        case 'boiler': return rock * sec / v * lavaK; case 'furnace': return (rock + P * v / 100) * sec / 2 * lavaK; case 'sun': return rock * sec / v * 2.6; case 'hole': return rock * sec / v * 4; case 'titan': return h * AVG.load * 0.55; case 'midas': return P * v / 100 * 0.011; case 'ember': return rock * sec / v * b * 0.6 * lavaK; 
        case 'cell': return rock * sec / v * zapK; case 'coil': return rock * sec / 3.5 * v * 0.8 * zapK; case 'storm': return rock * sec / 1.8 * (1 + 5 / v) * zapK; case 'dynamo': return P * v / 100 * sec * 0.18 * zapK; case 'rod': return 50 * h * AVG.mon * Math.min(1, v / 130);
        case 'chain': return h * AVG.load * Math.min(0.5, v * 0.006); case 'whirl': return h * AVG.load * v * 0.008 * b; case 'lantern': return h * AVG.load * v * 0.004; case 'shaft': return h * AVG.load * (1 - 1 / (1 + v / 100)); case 'damper': return h * AVG.load * Math.min(80, v) / 150;
        case 'spring': return h * 1.4 * v / (6 * SPEED); case 'leech': return P * v / 100 * AVG.mon; case 'plate': return P * v / 100 * AVG.ore; case 'engine': return P * v / 100 * AVG.ore * 3 / 50; case 'recycle': return P * v / 100 * 0.011 / 8;
    } return 0;
}
/* 예상: 이번 발진이 어디까지 갈지 */
function estimate(s, c) {
    const h = hardOf(s.gate); let bz = c.bz, P = c.P, rate = h * (1 / c.spd + AVG.load / Math.pow(c.size, 1.7)), sv = 0;
    for (const e of c.eq) { sv += savePer(e, c, h); if (e.id === 'tank') P += c.P * e.v / 100; if (e.id === 'wisp') P += c.P * 0.5 * e.v / 100; if (e.id === 'devil') P += c.P * e.v / 100; if (e.id === 'pact') bz = Math.min(100, bz + e.v * 3); if (e.id === 'warmer') P += rate * SPEED * e.v; }
    rate = Math.max(rate * 0.25, rate - sv); const bq = Math.min(100, bz + c.front), cap = P * (1 - bq / 100) + P * bq / 100 * c.be, px = cap / rate; let gate = s.gateHp; for (const e of c.eq) if (e.id === 'powder') gate -= gateHpOf(s.gate) * e.v / 100;
    const left = cap - LEN * rate, lo = loOf(s.gate), hi = stratumOf(s.gate).to; let m = lo + (hi - lo) * Math.min(1, px / LEN);
    if (left >= gate) { let more = left - gate; for (let k = s.gate + 1; k < s.gate + 4 && more > 0; k++) { const r2 = rate * hardOf(k) / h, a = loOf(k), b = stratumOf(k).to; m = a + (b - a) * Math.min(1, more / r2 / LEN); more -= LEN * r2 + gateHpOf(k); } }
    return { m: Math.round(m), broke: left >= gate, gate: left > 0 ? Math.min(1, left / Math.max(1, gate)) : 0, rate, cap };
}
/* ---------- 지형 ---------- */
const O_ROCK = 1, O_HARD = 2, O_ORE = 3, O_GEM = 4, O_CRATE = 5, O_CHIME = 6, O_MON = 7;
const DRILL_R = 24, GATE_H = 60, STONE_R = [10, 16, 24, 34], STONE_M = [2, 5, 11, 26];
const MONS = [{ r: 15, cost: 40, money: 5 }, { r: 22, cost: 80, money: 8 }, { r: 20, cost: 60, money: 6 }, { r: 22, cost: 75, money: 8 }, { r: 26, cost: 190, money: 20 }];
const MON_ID = ['grub', 'mole', 'olm', 'centi', 'worm'], MON_AT = [[0, 0, 1], [0, 2, 2, 1], [1, 3, 3, 0], [3, 3, 4, 0], [3, 4, 2, 3], [3, 4, 4, 1]];
/* 땅을 가로 셋, 세로 열둘로 나눠 저마다 다른 것을 채운다. 어디로 갈지는 조종으로 고른다 */
const ZONES = ['ore', 'ore', 'ore', 'mon', 'mon', 'gem', 'chime', 'cave', 'cave', 'rock', 'rock', 'plain', 'plain'];
const WAVE = 105;   // 울림 물결이 닿는 거리
function makeLayer(k, r, ore, more, ring) {
    const L = { k, len: LEN, objs: [], caves: [], h: hardOf(k) }, a = L.objs, z = Math.min(k, 6), BH = 200, CW = 144;
    const put = (t, rad, v, m, gap, x, y) => { if (x < rad * 0.6 || x > WORLD_W - rad * 0.6 || y < 110 || y > LEN - 30) return null; for (const o of a) { const d = o.r + rad + gap; if ((o.x - x) ** 2 + (o.y - y) ** 2 < d * d) return null; } const o = { t, x, y, r: rad, v, m, alive: true, ph: r.f(), dir: r.f() < 0.5 ? -1 : 1, melt: 0 }; a.push(o); return o; };
    const some = (n, f) => { for (let i = 0; i < n; i++) for (let q = 0; q < 6; q++) if (f()) break; };
    const crateAt = 3 + r.i(6), crateCol = r.i(3);
    for (let b = 0; b < LEN / BH; b++) {
        const row = r.shuffle(more && r.f() < 0.6 ? ['ore'].concat(ZONES) : ZONES).slice(0, 3); if (ring && row.indexOf('chime') < 0 && r.f() < 0.35) row[r.i(3)] = 'chime'; if (b === crateAt) row[crateCol] = 'crate';
        for (let c = 0; c < 3; c++) {
            const x0 = c * CW, y0 = b * BH, X = () => x0 + 6 + r.f() * (CW - 12), Y = () => y0 + 6 + r.f() * (BH - 12), t = row[c], rock = (n, big) => some(n, () => { const q = r.f() + (big || 0), i = q < 0.32 ? 0 : q < 0.64 ? 1 : q < 0.92 ? 2 : 3; return put(O_ROCK, STONE_R[i], r.i(3), i, 5, X(), Y()); });
            const vein = () => { let x = X(), y = Y(), w = r.f() * 6.28; for (let n = 4 + r.i(3); n > 0; n--) { put(O_ORE, 7, r.i(3), 0, -1, x, y); w += (r.f() - 0.5) * 1.6; x += Math.cos(w) * 14; y += Math.sin(w) * 14; } };
            if (t === 'crate') { const x = x0 + CW / 2, y = y0 + BH / 2; put(O_CRATE, 13, 0, 0, 2, x, y); for (let j = 0; j < 5; j++) { const q = j / 5 * 6.28 + r.f(); put(O_ROCK, 16, r.i(3), 1, -4, x + Math.cos(q) * 37, y + Math.sin(q) * 37); } }
            else if (t === 'ore') { some(Math.round(2 * ore), () => { vein(); return true; }); if (r.f() < 0.7) rock(1); }
            else if (t === 'mon') { some(2 + (r.f() < 0.4 ? 1 : 0), () => { const ids = MON_AT[k % 6], id = ids[r.i(ids.length)], o = put(O_MON, MONS[id].r, 0, id, 10, X(), Y()); if (o) L.caves.push({ x: o.x, y: o.y, rx: MONS[id].r + 12, ry: MONS[id].r * 0.8 + 6 }); return o; }); if (r.f() < 0.4) rock(1); }
            else if (t === 'gem') { rock(2, 0.25); some(3, () => put(O_GEM, 7, r.i(3), 0, 1, X(), Y())); }
            else if (t === 'chime') { const x = x0 + 40 + r.f() * (CW - 80), y = y0 + 50 + r.f() * (BH - 100), c = put(O_CHIME, 14, 0, 0, 4, x, y); if (c) { const a0 = r.f() * 6.28; for (let j = 0; j < 5; j++) { const q = a0 + j * 1.256 + r.f() * 0.5, m = j === 0 ? 3 : 1 + r.i(2), d = STONE_R[m] + 30 + r.f() * 22; put(O_ROCK, STONE_R[m], r.i(3), m, 1, x + Math.cos(q) * d, y + Math.sin(q) * d); } } }
            else if (t === 'cave') { const x = x0 + CW / 2, y = y0 + BH / 2; if (y > 160 && y < LEN - 130) L.caves.push({ x, y, rx: 44 + r.f() * 18, ry: 62 + r.f() * 26, big: true }); else rock(1); }
            else if (t === 'rock') rock(3, 0.2); else { rock(1 + r.i(2)); if (r.f() < 0.5) vein(); }
        }
    }
    for (const c of L.caves) if (c.big) for (const o of a) if (((o.x - c.x) / c.rx) ** 2 + ((o.y - c.y) / c.ry) ** 2 < 1 && o.t !== O_MON) o.alive = false;
    for (const o of a) if (o.t === O_CHIME) for (const q of a) if (q.t === O_ROCK && Math.hypot(q.x - o.x, q.y - o.y) < WAVE + q.r * 0.5) q.ring = true;
    L.objs = a.filter(o => o.alive).sort((p, q) => p.y - q.y); return L;
}
/* 갈아서 부수는 데 걸리는 시간(초). 클수록 오래, 드릴이 클수록 금방 */
function timeOf(o, fx) { const k = Math.pow(fx.size, 2.2) * (1 + fx.rock / 100) * (fx.bo ? 3 : 1); if (o.t === O_ROCK) return 0.0023 * o.r * o.r / k; if (o.t === O_MON) return MONS[o.m].cost * 0.004 / k; if (o.t === O_CRATE) return 0.25 / k; return 0; }
/* 그 시간 동안 타는 연료 */
function objCost(o, h, fx) { return timeOf(o, fx) * h * SPEED; }
/* ---------- 상점 ---------- */
function owned(s, id) { let n = 0; for (const p of s.ship.concat(s.store)) if (p.id === id && p.lv < 3) n++; return n; }
function poolOf(s, r) { return PKEYS.filter(id => (PARTS[id].f === 'N' || s.fams.indexOf(PARTS[id].f) >= 0) && (r === 0 || PARTS[id].r === r)); }
/* 등급 뽑기. 전설은 안 나올수록 조금씩 잘 나온다 */
function rollRank(s, lucky) { const z = Math.min(s.gate, 3) / 3, k = lucky ? 1.8 : 1, o4 = (0.013 + 0.024 * z + (s.pity || 0) * 0.0012) * k, o3 = (0.07 + 0.11 * z) * k, o2 = 0.3 + 0.1 * z, x = s.r.f(), r = x < o4 ? 4 : x < o4 + o3 ? 3 : x < o4 + o3 + o2 ? 2 : 1; s.pity = r === 4 ? 0 : (s.pity || 0) + 1; return r; }
function rollPart(s, lucky) { let p = poolOf(s, rollRank(s, lucky)); const own = p.filter(id => owned(s, id) > 0); if (own.length > 0 && s.r.f() < 0.3) p = own; if (p.length === 0) p = poolOf(s, 0); return p[s.r.i(p.length)]; }
const litOf = s0 => { const s = { cells: s0.cells, ship: goodParts(s0) }; const o = occMap(s); let n = 0; for (const p of s.ship) for (const q of starState(s, p, o)) if (q.on && q.st !== 'empty') n++; return n; };
/* 이 부품을 어딘가 놓으면 별이 켜지나 */
function fits(s, id) { if (isX(id)) return false; const n0_ = litOf(s), p = { id, uid: -9, lv: 1, x: 0, y: 0, rot: 0 }; for (let rot = 0; rot < 4; rot++) for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (spotOk(s, id, rot, x, y, -9) === 2) { p.x = x; p.y = y; p.rot = rot; s.ship.push(p); const n = litOf(s); s.ship.pop(); if (n > n0_) return true; } return false; }
const freeCell = s => s.nCells < GW * GH - 3;
function fillShop(s) {
    s.shop = []; for (let i = 0; i < 3; i++) { let id = rollPart(s, false), g = 0; while (s.shop.some(o => o.id === id) && g++ < 12) id = rollPart(s, false); s.shop.push({ id, sold: false, rot: 0 }); }
    const big = s.shop.filter(o => PARTS[o.id].c.length >= 5 && PARTS[o.id].r < 4), sub = s.shop.some(o => PARTS[o.id].c.length <= 2); if (big.length > 1 || !sub) { const o = big[1] || s.shop.find(q => PARTS[q.id].r < 3), q = poolOf(s, 0).filter(id => PARTS[id].c.length <= 2 && PARTS[id].r <= 2 && !s.shop.some(x => x.id === id)); if (o && q.length > 0) o.id = q[s.r.i(q.length)]; }
    if (hasRelic(s, 'twin')) { const a = s.ship.concat(s.store).filter(p => p.lv < 3 && !isX(p.id)); if (a.length > 0) s.shop[0].id = a[s.r.i(a.length)].id; }
    let x = -1; if (freeCell(s)) { for (let i = 1; i < 3; i++) if (x < 0 && s.r.f() < X_CHANCE * 1.5) x = i; if (x < 0 && s.dry >= X_DRY) x = 2; }
    if (x >= 0) s.shop[x].id = XKEYS[s.r.i(XKEYS.length)];
    if (!s.shop.some(o => fits(s, o.id))) for (const id of s.r.shuffle(poolOf(s, 1).concat(poolOf(s, 2)))) if (fits(s, id)) { s.shop[x === 0 ? 1 : 0].id = id; break; }
    for (const o of s.shop) o.fit = fits(s, o.id); return x >= 0;
}
function openShop(s) { s.rolls = 0; const had = fillShop(s); s.dry = had ? 0 : s.dry + 1; }
const rollsLeft = s => (hasRelic(s, 'regular') ? 2 : 1) - s.rolls, rollCost = s => s.rolls === 0 && hasRelic(s, 'regular') ? 0 : 20;
function reroll(s) { const c = rollCost(s); if (rollsLeft(s) <= 0 || s.money < c) return false; s.money -= c; s.rolls++; if (fillShop(s)) s.dry = 0; return true; }
function dropPart(s, uid) { for (const a of [s.ship, s.store]) { const i = a.findIndex(p => p.uid === uid); if (i >= 0) { a.splice(i, 1); return; } } }
/* 같은 부품 2개(등급도 같아야 함)를 하나로. 배에 실린 것이 자리를 지킨다 */
function mergeAll(s) { const done = []; for (let go = true; go;) { go = false; const all = s.ship.concat(s.store); for (let i = 0; i < all.length && !go; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.id === b.id && a.lv === b.lv && a.lv < 3 && !isX(a.id)) { a.lv++; a.paid += b.paid; dropPart(s, b.uid); done.push(a); go = true; break; } } } return done; }
/* 제일 멀리 가는 자리에 단다 */
function autoSpot(s, p) { let b = -1, at = [0, 0, 0]; s.ship.push(p); for (let rot = 0; rot < 4; rot++) for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (spotOk(s, p.id, rot, x, y, p.uid) === 2) { p.x = x; p.y = y; p.rot = rot; const c = calc(s), v = score(s, c); if (v > b) { b = v; at = [x, y, rot]; } } if (b < 0) { s.ship.pop(); p.x = p.y = p.rot = 0; return false; } p.x = at[0]; p.y = at[1]; p.rot = at[2]; return true; }
function score(s, c) { const e = estimate(s, c); let m = 0; for (const q of c.eq) m += q.lit * 0.5; return c.P / e.rate + m; }
/* 부품을 하나 얻는다: 합체, 창고, 배 차례로 자리를 찾는다 */
function gain(s, id, lv) { const p = mkPart(s, id, lv || 1); if (!isX(id) && s.ship.concat(s.store).some(q => q.id === id && q.lv === p.lv && q.lv < 3)) { s.store.push(p); return p; } if (!isX(id) && autoSpot(s, p)) return p; if (s.store.length < s.storeMax) { s.store.push(p); return p; } return null; }
/* 문 보상: 코어 부품 하나, 유물 하나, 확장 칸 하나 */
function relicsFor(s) { const big = s.r.shuffle(PKEYS.filter(id => roleOf(id) === '코어' && (s.fams.indexOf(PARTS[id].f) >= 0 || PARTS[id].f === 'N') && PARTS[id].r < 4)), p = s.r.shuffle(RKEYS.filter(k => !hasRelic(s, k))).slice(0, big.length ? 1 : 2); if (big.length) p.unshift(big[0]); if (freeCell(s)) p.push(['x4', 'x4t', 'x5'][s.r.i(3)]); return p; }
function cratesFor(s) { const o = []; let g = 0; while (o.length < 2 && g++ < 40) { const id = rollPart(s, true); if (o.indexOf(id) < 0) o.push(id); } return o; }
function takeRelic(s, r) { s.relics.push(r); if (r === 'bench') s.storeMax += 2; if (r === 'bank') s.money += 250; }
function breakGate(s) { const b = 60 + (s.tries - 1) * 20; s.gate++; s.gateHp = gateHpOf(s.gate); s.tries = triesOf(s.gate); return b; }
/* ---------- 숫자 표기 ---------- */
const UNIT = ['', '만', '억', '조', '경'];
function comma(n) { return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function fmt(n) { if (n < 10000) return comma(n); let u = 0, x = n; while (x >= 10000 && u < UNIT.length - 1) { x /= 10000; u++; } return (x >= 100 ? comma(x) : String(Math.floor(x * 10) / 10)) + UNIT[u]; }
function fmtMul(m) { return String(Math.round(m * 100) / 100); }
