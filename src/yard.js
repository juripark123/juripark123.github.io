// 할머니의 뜰. 바구니에서 꺼낸 것을 같은 것끼리 합쳐 키우고, 이웃이 찾는 것을 건네 꽃잎을 받아, 낙엽에 묻힌 뜰 셋을 하나씩 되살린다
// 첫날부터 언제든 이어서 한다. 하루의 칸도, 횟수 제한도 없고 판이 끝나지도 않는다
// S.yard = { b: [칸마다 '' 또는 'g3'(갈래 g, 3단계) 또는 'j1'(무지개 방울)], c: [칸마다 덮인 낙엽 수], q: [부탁 { who, need, pay }], pt: 꽃잎, n: 되살린 것, m: 방울까지 합친 수, done: 들어준 부탁, top: { 갈래: 만들어 본 단계 }, gift: 다 되살린 뒤 받은 선물, hint: 쪽지나 단서를 받은 뜰 수, clue: { 모험 장소: 1 } 야생 베타가 와 있는 곳 }
const Yard = (() => {
  const S = () => Core.S, COLS = 6, ROWS = 7, N = COLS * ROWS, MAX = 8, FULL = 14, px = () => View.style === 'px', rnd = n => Math.random() * n | 0, pick = L => L[rnd(L.length)];
  // 갈래마다 여덟 단계. 앞의 i, d는 그림이 있는 곳(재료와 소품 모음, 어항 장식)
  const LINE = {
    g: { name: '풀', tint: '#cfe6b4', from: 0, art: ['i:weed', 'd:moss', 'd:grass', 'd:fern', 'd:anubias', 'd:redleaf', 'd:lily', 'd:bonsai'] },
    t: { name: '돌', tint: '#c3dfe6', from: 0, art: ['d:pebble', 'i:shell', 'd:shellbed', 'i:marble', 'd:glass', 'i:pearl', 'd:cairn', 'd:seiryu'] },
    w: { name: '나무', tint: '#ecd2ab', from: 2, art: ['i:straw', 'i:wood', 'd:nest', 'd:drift', 'd:stump', 'd:bridge', 'd:house', 'd:pavilion'] },
    l: { name: '불빛', tint: '#f7e3a0', from: 6, art: ['i:firefly', 'i:lamp', 'i:paper', 'd:shroom', 'd:lantern', 'i:glow', 'd:stars', 'i:moon'] } };
  const NAME = { grass: '잔디', fern: '고사리', anubias: '넓은잎 풀', redleaf: '붉은 풀', firefly: '반딧불', lamp: '호롱', paper: '종이등', glow: '반딧불 풀숲', moon: '보름달', pearl: '진주', lantern: '돌등', pavilion: '정자', shroom: '푸른 버섯', boat: '나룻배', bonsai: '큰 나무', lily: '연꽃', bench: '평상', tank: '베타 자리', cart: '꽃수레', fount: '분수', plinth: '돌받침', bunting: '깃발 줄', tea: '찻상', maple: '단풍나무', bell: '풍경', bush: '풀숲' };
  // 뜰 셋. 그림은 art/flow/{wc,px}-yard-이름(되살린 뜰)과 이름0(묵은 뜰) 한 쌍이고 구도가 같다. set은 [무엇, 그림(752x1340)에서 차지하는 자리 왼쪽, 위, 오른쪽, 아래]. 자리의 모양은 yard-map.png에 있다(합치기/뜰그림/yards.py)
  // bg는 닮은 모험 장소, tank는 베타가 헤엄치는 곳 [가운데 x, y, 헤엄치는 폭, 이름표 y], lit은 불빛 [몇 번째 것, x, y, 크기]
  const YARDS = [
    { name: '숲속 뜰', bg: 'forest', gift: 'stars', tank: [378, 838, 46, 1012], lit: [[4, 526, 657, 74], ...[[145, 197], [188, 151], [232, 168], [281, 180], [328, 189], [378, 190], [430, 187], [481, 180], [526, 167], [569, 150]].map(a => [11, ...a, 26])], set: [['d:grass', 470, 1090, 752, 1340], ['d:cairn', 35, 640, 215, 845], ['tank', 220, 740, 535, 1000], ['d:fern', 0, 865, 215, 1115], ['d:lantern', 465, 530, 583, 770], ['d:stump', 485, 880, 752, 1100], ['d:bridge', 100, 480, 355, 615], ['i:tea', 170, 1105, 380, 1310], ['d:anubias', 540, 370, 752, 640], ['d:nest', 190, 627, 345, 760], ['d:pavilion', 300, 224, 665, 515], ['d:stars', 270, 110, 490, 230]] },
    { name: '달빛 뜰', bg: 'lake', gift: 'boat', tank: [408, 772, 44, 990], lit: [[1, 700, 770, 60], [3, 204, 660, 70], [4, 657, 522, 40], [6, 652, 1010, 80], [7, 166, 178, 100], [9, 652, 303, 100], [10, 100, 416, 40], [10, 212, 412, 34]], set: [['d:bigrock', 0, 670, 178, 815], ['d:shroom', 635, 720, 752, 830], ['tank', 245, 655, 625, 1000], ['i:lamp', 160, 625, 258, 740], ['d:boat', 480, 480, 710, 650], ['d:grass', 0, 1040, 210, 1220], ['d:lantern', 560, 880, 740, 1190], ['i:paper', 100, 75, 235, 240], ['i:glow', 330, 1010, 583, 1310], ['i:paper', 585, 220, 720, 370], ['d:house', 45, 295, 275, 500], ['d:lily', 245, 475, 465, 608]] },
    { name: '폭포 뜰', bg: 'falls', gift: 'pavilion', tank: [378, 866, 42, 1034], lit: [], set: [['d:pebble', 30, 765, 225, 890], ['d:fern', 0, 980, 215, 1185], ['tank', 232, 770, 525, 1030], ['d:arch', 290, 490, 460, 655], ['i:fount', 555, 840, 720, 990], ['i:cart', 500, 1030, 752, 1260], ['d:redleaf', 605, 665, 752, 860], ['i:bench', 120, 1150, 378, 1275], ['d:maple', 0, 435, 268, 745], ['d:seiryu', 585, 325, 745, 560], ['i:bunting', 240, 370, 420, 480], ['d:bonsai', 410, 535, 662, 770]] }];
  const PLAN = YARDS.flatMap((y, yi) => y.set.map((a, i) => ({ y: yi, i, art: a[0], at: a.slice(1) }))), cost = n => n < PLAN.length ? Math.round(9 * 1.15 ** n) : 400;
  const FOLK = ['granny', 'bro', 'sis', 'doctor', 'boat', 'guest1', 'guest2', 'guest3', 'guest4'];

  // ---------- 규칙 (화면 없이도 돈다) ----------
  // 처음에는 가운데 열여섯 칸만 비어 있고, 낙엽 밑에는 가끔 무언가 숨어 있다. 바깥 구석은 두 번 쓸어야 한다
  function fresh() {
    const b = Array(N).fill(''), c = Array(N).fill(0); for (let i = 0; i < N; i++) { const x = i % COLS, y = i / COLS | 0, out = Math.max(x < 1 ? 1 - x : x > 4 ? x - 4 : 0, y < 2 ? 2 - y : y > 5 ? y - 5 : 0); if (!out) continue; c[i] = out > 1 || (x < 1 || x > 4) && (y < 2 || y > 5) ? 2 : 1; if ((i * 7 + 3) % 5 < 2) b[i] = 'gt'[i % 2] + (c[i] + 1); }
    b[14] = b[15] = 'g1'; return { b, c, q: [], pt: 0, n: 0, m: 0, done: 0, top: {}, gift: 0 };
  }
  const D = () => { const s = S(); if (!s.yard) s.yard = fresh(); while (s.yard.q.length < 3) s.yard.q.push(order()); return s.yard; };
  const kind = v => v[0], lv = v => +v[1], open = () => Object.keys(LINE).filter(k => S().yard.n >= LINE[k].from), worth = v => v[0] === 'j' ? 0 : 2 ** (lv(v) - 1);
  // 부탁: 들어준 수에 따라 단계가 오른다. 셋 가운데 하나는 늘 쉽다
  function order() {
    const d = S().yard, top = Math.min(MAX, 2 + [2, 6, 14, 28, 50, 90].filter(n => d.done >= n).length), hard = Math.max(0, ...d.q.map(o => Math.max(...o.need.map(lv)))), L = open(), has = new Set(d.q.flatMap(o => o.need)); let need, t = 0;
    do { const a = Math.max(2, Math.min(MAX, hard >= top ? top - 1 - rnd(2) : top - rnd(2))), k = pick(L); need = [k + (t > 12 ? a + 1 : a)]; if (d.done > 3 && a < top && Math.random() < .45) need.push(pick(L) + Math.max(2, a - rnd(2))); } while ((need.some(v => has.has(v)) || new Set(need).size < need.length) && ++t < 40);
    const who = pick(FOLK.filter(p => !d.q.some(o => o.who === p))), sum = need.reduce((n, v) => n + worth(v), 0); return { who, need, pay: Math.max(3, Math.round(sum * (1.1 + Math.max(...need.map(lv)) * .05))) };
  }
  const free = () => { const d = D(); return d.b.map((v, i) => i).filter(i => !d.b[i] && !d.c[i]); };
  // 되살린 것이 늘면 바구니에서도 자란 것이 나온다
  function grade(n) { const r = Math.random(); return n >= 26 && r < .12 ? 4 : n >= 14 && r < .28 ? 3 : n >= 5 && r < (n >= 14 ? .68 : .35) ? 2 : 1; }
  function draw() {
    const d = D(), F = free(); if (!F.length) return -1; const mid = 32.5, at = F.sort((a, b) => Math.hypot(a % COLS - 2.5, (a / COLS | 0) - 5) - Math.hypot(b % COLS - 2.5, (b / COLS | 0) - 5))[rnd(Math.min(3, F.length))], want = d.q.flatMap(o => o.need).filter(v => !d.b.includes(v)).map(kind);
    d.b[at] = (want.length && Math.random() < .5 ? pick(want) : pick(open())) + grade(d.n); return at;
  }
  const fits = (a, b) => !!a && !!b && !(a[0] === 'j' && b[0] === 'j') && (a[0] === 'j' ? lv(b) < MAX : b[0] === 'j' ? lv(a) < MAX : a === b && lv(a) < MAX);
  // a칸의 것을 b칸으로. 돌려주는 값: null(안 됨), { move }, { swap }, { merge: 새것, swept: [낙엽이 걷힌 칸], first: 처음 만든 단계, bubble }
  function move(a, b) {
    const d = D(), v = d.b[a], u = d.b[b]; if (a === b || !v || d.c[a] || d.c[b]) return null; if (!u) { d.b[b] = v; d.b[a] = ''; return { move: 1 }; } if (!fits(v, u)) { d.b[a] = u; d.b[b] = v; return { swap: 1 }; }
    const base = v[0] === 'j' ? u : v, up = kind(base) + (lv(base) + 1); d.b[a] = ''; d.b[b] = up; const first = lv(up) > (d.top[kind(up)] || 1); if (first) d.top[kind(up)] = lv(up);
    const swept = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => [b % COLS + x, (b / COLS | 0) + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < COLS && y < ROWS).map(([x, y]) => y * COLS + x).filter(i => d.c[i]); for (const i of swept) d.c[i]--;
    d.m = Math.min(FULL, d.m + 1); return { merge: up, swept, first };
  }
  // 베타가 불어 주는 무지개 방울. 무엇과 합쳐도 한 단계 자란다
  function bubble() { const d = D(), F = free(); if (d.m < FULL || !F.length) return -1; d.m = 0; const i = pick(F); d.b[i] = 'j1'; return i; }
  // 부탁한 것이 다 있으면 그 칸들, 모자라면 null
  function ready(o) { const d = D(), used = []; for (const v of o.need) { const i = d.b.findIndex((x, i) => x === v && !d.c[i] && !used.includes(i)); if (i < 0) return null; used.push(i); } return used; }
  function give(i) {
    const s = S(), d = D(), o = d.q[i], L = o && ready(o); if (!L) return null; for (const j of L) d.b[j] = ''; d.pt += o.pay; d.done++; const n = s.today.yard = (s.today.yard || 0) + 1, coin = n <= 3 ? 8 : 0; s.coin += coin; d.q.splice(i, 1); const next = order(); d.q.splice(i, 0, next); return { pay: o.pay, coin, cells: L };
  }
  const toss = i => { const d = D(), v = d.b[i]; if (!v || d.c[i]) return -1; const n = worth(v) >> 1; d.b[i] = ''; d.pt += n; return n; };
  const canBuild = () => { const d = S().yard; return !!d && d.pt >= cost(d.n); };
  // 다음 것을 놓는다. 뜰 하나가 끝나면 장식과 코인, 셋이 다 끝난 뒤에는 꽃잎으로 선물을 받는다
  // 되살린 뜰마다 하나: 할머니의 카드 조각, 없으면 그 뜰의 바탕이 된 모험 장소에 야생 베타가 꼭 온다. 예전에 되살린 뜰도 다음에 열 때 받는다
  function hints() {
    const d = D(), out = []; for (let y = d.hint || 0; y < YARDS.length && PLAN.filter(p => p.y <= y).length <= d.n; y++) { d.hint = y + 1; const page = typeof Diary !== 'undefined' && Diary.gain(); if (page) out.push({ page }); else { (d.clue ||= {})[YARDS[y].bg] = 1; out.push({ land: YARDS[y].bg }); } } return out;
  }
  const clue = id => !!((S().yard || {}).clue || {})[id], met = id => { if (clue(id)) delete S().yard.clue[id]; };
  const AFTER = ['glowbox', 'chime', 'starbit', 'ring', 'minifount', 'toyball', 'pearl'];
  function build() {
    const s = S(), d = D(); if (!canBuild()) return null; d.pt -= cost(d.n); const x = PLAN[d.n];
    if (!x) { const id = AFTER[d.gift++ % AFTER.length]; s.decor[id] = (s.decor[id] || 0) + 1; return { gift: id }; }
    d.n++; s.vital = (s.vital || 0) + 1; const line = Object.keys(LINE).find(k => LINE[k].from === d.n), last = PLAN[d.n] ? PLAN[d.n].y !== x.y : true; if (!last) return { x, line }; const y = YARDS[x.y]; s.decor[y.gift] = (s.decor[y.gift] || 0) + 1; s.coin += 100; return { x, done: y, hint: hints() };
  }

  // ---------- 그림 ----------
  const nameOf = art => { const id = art.slice(art.indexOf(':') + 1); return NAME[id] || (ITEMS.find(i => i.id === id) || Core.decorOf(id)).name; }, artOf = v => LINE[kind(v)].art[lv(v) - 1], called = id => World.person(id).name.split(' ').pop();
  const small = (art, n, dark) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.scale(2, 2); g.save(); if (art[0] === 'i') { g.translate(n / 2, n / 2); Pics.draw(g, art.slice(2), n * .86); } else { g.translate(n / 2, n * .93); Scenes.decor(g, art.slice(2), n * .8, { style: View.style }); } g.restore(); if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7d8a83'; g.fillRect(0, 0, n, n); } });
  const petal = (n = 20) => { const c = small('i:petal', n); c.classList.add('ypetal'); return c; };
  function rainbow(n) { const c = el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g = c.getContext('2d'), r = n * .8; g.translate(n, n); ['#ff9d8a', '#ffd36b', '#a5dc86', '#7ccbe8', '#b9a0ee'].forEach((x, i) => { g.beginPath(); g.arc(0, 0, r - i * n * .1, 0, 7); g.fillStyle = x; g.fill(); }); g.beginPath(); g.arc(0, 0, r - n * .5, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); g.lineWidth = n * .05; g.strokeStyle = px() ? '#22303f' : '#7b6a9a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = n * .1; g.lineCap = 'round'; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * .78, 3.5, 4.4); g.stroke(); return c; }
  const face = (v, n) => v[0] === 'j' ? rainbow(n) : small(artOf(v), n);
  const mine = () => { const f = Home.cur(); return f && !Health.sick(f) ? f : S().fish.find(f => !Health.sick(f)) || f; };
  // ---------- 뜰 그림 ----------
  const BW = 752, BH = 1340, MW = 188, MH = 335, MID = ([, a, b, c, d]) => [(a + c) / 2, (b + d) / 2], tankAt = yi => YARDS[yi].set.findIndex(a => a[0] === 'tank'), board2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let map = null, cells = null; const made = new Map();
  function mapped() { if (cells) return 1; if (!map) { map = new Image(); map.onload = () => { const c = board2d(MW, MH), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(map, 0, 0); cells = g.getImageData(0, 0, MW, MH).data; Scenes.arrive(); }; map.onerror = () => setTimeout(() => map = null, 9000); map.src = 'art/flow/yard-map.png'; } return 0; }
  // 되살린 그림에서 보일 곳. 하늘과 먼 나무(0번)는 되살린 만큼 서서히 밝아진다. 수채화는 경계를 번지게 한다
  function mask(yi, n) {
    const c = board2d(MW, MH), g = c.getContext('2d'), im = g.createImageData(MW, MH), all = YARDS[yi].set.length; let a = new Float32Array(MW * MH); for (let i = 0; i < a.length; i++) { const v = Math.round(cells[i * 4 + yi] / 20); a[i] = v ? v <= n ? 1 : 0 : n / all; }
    if (!px()) for (let k = 0; k < 2; k++) for (const [d, w] of [[1, MW], [MW, MH]]) { const b = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { const p = d === 1 ? i % MW : i / MW | 0; b[i] = (a[p ? i - d : i] + a[i] + a[p < w - 1 ? i + d : i]) / 3; } a = b; }
    for (let i = 0; i < a.length; i++) im.data[i * 4 + 3] = Math.round(a[i] * 255); g.putImageData(im, 0, 0); return c;
  }
  // n개를 되살린 뜰 한 장(752x1340). 그림이 오는 중이면 null
  function painted(yi, n) {
    const all = YARDS[yi].set.length, name = 'yard-' + YARDS[yi].bg, neu = Across.image(name); if (n >= all && neu.ok) return neu; const old = Across.image(name + '0'); if (!neu.ok || !old.ok || !mapped()) return null;
    if (!n) return old; const key = View.style + yi + '-' + n; let c = made.get(key); if (c) return c;
    c = board2d(BW, BH); const g = c.getContext('2d'), t = board2d(BW, BH), q = t.getContext('2d'); q.drawImage(neu, 0, 0, BW, BH); q.globalCompositeOperation = 'destination-in'; q.imageSmoothingEnabled = !px(); q.drawImage(mask(yi, n), 0, 0, BW, BH); g.drawImage(old, 0, 0, BW, BH); g.drawImage(t, 0, 0); if (made.size > 3) made.delete(made.keys().next().value); made.set(key, c); return c;
  }
  // 화면을 꽉 채운다. 넘치는 쪽은 볼 곳(그림의 y)이 가운데 오게 자른다
  const frame = (W, H, y) => { const k = Math.max(W / BW, H / BH); return { k, x: (W - BW * k) / 2, y: Math.max(H - BH * k, Math.min(0, H / 2 - y * k)) }; };
  // 되살릴 것의 그림. 되살린 뜰에서 그 자리를 오려 낸다
  const spotPic = (x, n) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, class: 'yspot', style: `width:${n}px;height:${n}px` }), g => { const im = Across.image('yard-' + YARDS[x.y].bg); if (!im.ok) { Scenes.miss++; return; } const [a, b, c, d] = x.at, z = Math.min(BW, Math.max(c - a, d - b)), at = (p, q, m) => Math.max(0, Math.min(m - z, (p + q - z) / 2)); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(im, at(a, c, BW), at(b, d, BH), z, z, 0, 0, n * 2, n * 2); });
  const spark = (g, x, y, r, a) => { g.globalAlpha = a; g.fillStyle = '#fff3b0'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, z = i % 2 ? r * .3 : r; g.lineTo(x + Math.sin(q) * z, y - Math.cos(q) * z); } g.fill(); };
  // 뜰 한 장. n: 그 뜰에서 되살린 수, pop: 방금 되살린 자리가 번져 가는 정도(0~1), look: 볼 곳(그림의 y), next: 다음 자리를 반짝인다
  function scene(g, W, H, yi, n, t, fish, pop, look, next) {
    const y = YARDS[yi], all = y.set.length, last = MID(y.set[Math.max(0, n - 1)]), im = painted(yi, n), was = pop != null && pop < 1 && n ? painted(yi, n - 1) : null, v = frame(W, H, look == null ? BH / 2 : look), k = v.k;
    g.save(); if (!im) { Scenes.miss++; g.fillStyle = yi === 1 ? '#4a5a72' : '#cdd6b8'; g.fillRect(0, 0, W, H); g.restore(); return v; }
    g.translate(v.x, v.y); g.scale(k, k); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(was || im, 0, 0, BW, BH);
    if (was) { g.save(); g.beginPath(); g.arc(last[0], last[1], 30 + (1 - (1 - pop) ** 2) * BH, 0, 7); g.clip(); g.globalAlpha = Math.min(1, pop * 3); g.drawImage(im, 0, 0, BW, BH); g.restore(); }
    y.lit.forEach(([i, x, b, r], j) => { if (i >= n) return; const a = (yi === 1 ? .34 : .26) + Math.sin(t * 1.7 + j * 2.3) * .13, q = g.createRadialGradient(x, b, 0, x, b, r); q.addColorStop(0, i === 1 ? `rgba(130,215,255,${a})` : `rgba(255,232,150,${a})`); q.addColorStop(1, i === 1 ? 'rgba(130,215,255,0)' : 'rgba(255,226,130,0)'); g.fillStyle = q; g.fillRect(x - r, b - r, r * 2, r * 2); });
    if (fish && tankAt(yi) < n && !(was && tankAt(yi) === n - 1 && pop < .35)) { const [x, b, far] = y.tank, u = Math.sin(t * .5), z = 112; g.save(); g.translate(x + u * far, b + Math.sin(t * 1.3) * 5); g.scale(Math.cos(t * .5) < 0 ? -1 : 1, 1); g.drawImage(fish, -z / 2, -z * .37, z, z * .74); g.restore(); }
    if (n >= all / 2 && yi !== 1) for (let i = 0; i < 3; i++) { const a = t * .4 + i * 2.1; g.save(); g.translate(BW * (.5 + Math.sin(a) * .38), BH * (.55 + Math.sin(a * 1.7 + i) * .2)); g.scale(.55 + Math.abs(Math.sin(t * 7 + i)) * .45, 1); Pics.draw(g, 'bfly', 32); g.restore(); }
    if (n >= all / 2 && yi === 1) for (let i = 0; i < 9; i++) { const a = t * .3 + i * 1.7, r = 10; g.save(); g.translate(BW * (.5 + Math.sin(a + i) * .45), BH * (.66 + Math.sin(a * 1.3) * .28)); g.globalAlpha = .4 + Math.sin(t * 2 + i) * .3; const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, '#fff6b0'); q.addColorStop(1, 'rgba(255,240,140,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
    if (was) for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 40 + pop * (90 + i % 4 * 45); spark(g, last[0] + Math.sin(a) * r, last[1] - Math.cos(a) * r, 13 + i % 3 * 6, 1 - pop); }
    if (next && n < all && pop == null) { const [x, b] = MID(y.set[n]); [[-34, 10, 0], [30, -22, 2], [12, 34, 4]].forEach(([p, q, o]) => { const a = Math.max(0, Math.sin(t * 2.2 + o)); spark(g, x + p, b + q, 9 + a * 13, a * .9); }); }
    g.restore(); return v;
  }

  // ---------- 뜰 보기 ----------
  const hintView = H => H.map(h => h.page ? el('div', { class: 'note row' }, pict('piece'), el('p', { class: 'grow' }, `낙엽 밑에서 할머니의 카드 조각을 찾았어요 (${Diary.count()}/${Diary.ALL.length})`)) : el('div', { class: 'note row' }, pict('net'), el('p', { class: 'grow' }, `${Land.of(h.land).name}에 ${Land.KIN[h.land] ? '야생' : '화려한'} 베타가 와 있대요. ${Land.open(Land.of(h.land)) ? '다음에 가면' : '길이 열려서 가면'} 꼭 만나요`)));
  const spotOf = n => { const x = PLAN[Math.min(n, PLAN.length - 1)]; return x.y; }, inYard = (d, yi) => Math.max(0, Math.min(YARDS[yi].set.length, d.n - PLAN.findIndex(p => p.y === yi)));
  let keep = 0; const later = () => { clearTimeout(keep); keep = setTimeout(() => Core.save(), 700); }, now = () => { clearTimeout(keep); Core.save(); };
  function garden(at) {
    const d = D(), first = !d.n && !d.done && !d.m; let yi = at == null ? spotOf(d.n) : at, pop = null, busy = false, eye = null; const f = mine(), fish = View.snap(f, 150, 111), c = el('canvas', { class: 'yview', role: 'img' }), foot = el('div', { class: 'yfoot' }), wrap = el('div', { class: 'ywrap' }, c), tag = nameTag(f);
    const p = sheet(YARDS[yi].name, [wrap, foot], { full: true, ic: 'plant', onclose: () => { if (!p.next) Home.ui(); } }); p.el.classList.add('ysheet'); Sound.hold('field', p.el); const go = () => { p.next = 1; p.close(); board(); };
    Games.run(c, (dt, t) => { const r = wrap.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width), H = Math.round(r.height); if (!W || !H) return; if (c.width !== Math.round(W * q) || c.height !== Math.round(H * q)) { c.width = Math.round(W * q); c.height = Math.round(H * q); } const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); if (pop != null && (pop += dt * .8) >= 1.6) pop = null; const n = inYard(d, yi), Yd = YARDS[yi], to = MID(Yd.set[pop != null ? n - 1 : Math.min(n, Yd.set.length - 1)])[1]; eye = eye == null ? to : eye + (to - eye) * Math.min(1, dt * 4); const v = scene(g, W, H, yi, n, t, fish, pop == null ? null : Math.min(1, pop), eye, PLAN[d.n] && PLAN[d.n].y === yi); tag.style.transform = `translate(${v.x + Yd.tank[0] * v.k}px,${v.y + Yd.tank[3] * v.k}px) translateX(-50%)`; });
    function show() {
      const n = inYard(d, yi), all = YARDS[yi].set.length, x = PLAN[d.n], here = !x || x.y === yi, need = cost(d.n), last = spotOf(d.n); p.el.querySelector('h2').textContent = YARDS[yi].name; c.setAttribute('aria-label', `${YARDS[yi].name}. ${all}개 가운데 ${n}개를 되살렸어요`);
      wrap.replaceChildren(...[c, el('span', { class: 'ycount' }, `${n}/${all}`), YARDS[yi].set.findIndex(a => a[0] === 'tank') < n ? tag : null, first ? el('div', { class: 'ysay' }, World.portrait('granny', '"젊을 때 가꾸던 뜰이란다. 같이 되살려 볼까?"')) : null, yi > 0 ? el('button', { class: 'round yarrow l', 'aria-label': '앞의 뜰', onclick: () => { Sound.tap(); yi--; show(); } }, icon('left')) : null, yi < last ? el('button', { class: 'round yarrow r', 'aria-label': '다음 뜰', onclick: () => { Sound.tap(); yi++; show(); } }, icon('right')) : null].filter(Boolean));
      foot.replaceChildren(...[here ? el('div', { class: 'ynext' }, x ? spotPic(x, 64) : pict('gift'), el('div', { class: 'grow' }, el('b', {}, x ? nameOf(x.art) : '뜰의 선물'), el('div', { class: 'ybar' }, el('i', { style: `width:${Math.min(100, d.pt / need * 100)}%` })), el('small', {}, petal(17), `${d.pt}/${need}`)), canBuild() ? btn(x ? '놓기' : '받기', put, 'ygo') : btn(first ? '시작' : '합치러 가기', go)) : btn('지금 뜰로', () => { yi = last; show(); }, 'sub wide')].filter(Boolean));
    }
    function put() {
      if (busy) return; const r = build(); if (!r) return; busy = true; now(); setTimeout(() => busy = false, 700);
      if (r.gift) { Sound.big(); sheet('뜰의 선물', [el('div', { class: 'pbig pop' }, World.pic(r.gift, 200)), el('p', { style: 'text-align:center' }, `${josa(Core.decorOf(r.gift).name, '을', '를')} 받았어요`)], { tap: 1 }); return show(); }
      yi = r.x.y; pop = 0; Sound.big(); Sound.buzz(30); show(); if (r.line) setTimeout(() => { const L = LINE[r.line]; sheet(`바구니에 ${L.name}도 담겨요`, [el('div', { class: 'yline big' }, L.art.slice(0, 3).map(a => small(a, 66)))], { tap: 1 }); }, 1300);
      if (r.done) setTimeout(() => { Sound.win(3); const q = sheet(`${r.done.name}을 되살렸어요`, [el('div', { class: 'pbig pop' }, World.pic(r.done.gift, 170)), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, '+100'), Easy.loot(Easy.decor(r.done.gift, 58), Core.decorOf(r.done.gift).name, '+1', 1)), hintView(r.hint), el('p', { style: 'text-align:center' }, PLAN[d.n] ? `다음은 ${YARDS[PLAN[d.n].y].name}이에요` : '이제 꽃잎을 모으면 선물이 와요')], { foot: [btn('좋아요', () => q.close())], onclose: () => { if (PLAN[d.n]) yi = PLAN[d.n].y; show(); } }); }, 1700);
    }
    show(); const late = hints(); if (late.length) { now(); setTimeout(() => sheet('뜰에서 찾은 것', hintView(late), { tap: 1 }), 700); } return p;
  }

  // ---------- 합치는 판 ----------
  function board() {
    const d = D(), f = mine(); let sel = -1, drag = null, chain = 0, last = -9e9, dead = false, idle = 0, size = 0; const nodes = new Map();   // 칸 번호 → 놓인 그림
    const orders = el('div', { class: 'yorders' }), grid = el('div', { class: 'ygrid' }), info = el('div', { class: 'yinfo' }), dock = el('div', { class: 'ydock' }), stageBox = el('div', { class: 'yboard' }, grid);
    const p = sheet('할머니의 뜰', [orders, stageBox, info, dock], { full: true, ic: 'plant', onclose: () => { dead = true; clearInterval(idle); now(); if (!p.next) Home.ui(); } }); p.el.classList.add('ysheet', 'yplay'); p.box.style.backgroundImage = `url(art/flow/${View.style}-yard-${YARDS[spotOf(d.n)].bg}.webp)`; Sound.hold('field', p.el);
    const view = el('button', { type: 'button', class: 'yview2', onclick: () => { Sound.tap(); toGarden(); } }); p.el.querySelector('h2').after(view);
    const toGarden = () => { p.next = 1; p.close(); garden(); };
    const cells = Array.from({ length: N }, (_, i) => el('div', { class: 'ycell', 'data-i': i, style: `grid-area:${(i / COLS | 0) + 1}/${i % COLS + 1}` })); grid.append(...cells);
    const xy = i => [i % COLS * size, (i / COLS | 0) * size], say = i => { const v = d.b[i]; return d.c[i] ? '낙엽 더미' : v ? v[0] === 'j' ? '무지개 방울' : `${nameOf(artOf(v))} ${lv(v)}단계` : '빈 칸'; };
    function fit() { const r = stageBox.getBoundingClientRect(), s = Math.floor(Math.min(r.width / COLS, r.height / ROWS, 78)); if (s < 20 || s === size) return; size = s; grid.style.cssText = `width:${s * COLS}px;height:${s * ROWS}px;--c:${s}px`; for (const n of nodes.values()) n.remove(); nodes.clear(); sync(); }
    // 칸의 그림을 저장된 판과 맞춘다. from이 있으면 그 칸에서 미끄러져 온다
    function sync(o = {}) {
      for (let i = 0; i < N; i++) {
        const v = d.b[i], k = d.c[i] ? 'c' + d.c[i] : v; let n = nodes.get(i); cells[i].classList.toggle('sel', sel === i && !!v && !d.c[i]); if (n && n.k === k) continue; if (n) { n.remove(); nodes.delete(i); } if (!k) continue;
        n = el('div', { class: 'ypiece' + (d.c[i] ? ' yleaf' : ''), 'data-i': i, role: 'button', 'aria-label': say(i) }, d.c[i] ? small('i:leafpile', Math.round(size * .9)) : face(v, Math.round(size * .84))); if (d.c[i] > 1) n.append(small('i:leafpile', Math.round(size * .74))); if (!d.c[i] && v[0] !== 'j') { n.style.setProperty('--t', LINE[kind(v)].tint); if (lv(v) >= MAX) n.classList.add('max'); }
        n.k = k; const [x, y] = xy(i); n.style.transform = `translate(${x}px,${y}px)`; if (o.pop === i) n.classList.add('ypop'); if (o.born === i) n.classList.add('yborn'); if (o.free && o.free.includes(i)) n.classList.add('yborn'); grid.append(n); nodes.set(i, n);
      }
      const need = new Set(d.q.flatMap(o => o.need)); for (const [i, n] of nodes) n.classList.toggle('want', !d.c[i] && need.has(d.b[i]));
    }
    function sparks(i, n, text) { const [x, y] = xy(i), q = el('div', { class: 'yspark', style: `left:${x + size / 2}px;top:${y + size / 2}px` }, Array.from({ length: n }, (_, j) => el('i', { style: `--a:${j / n * 360}deg;--d:${size * (.5 + Math.random() * .4)}px` })), text ? el('b', {}, text) : null); grid.append(q); setTimeout(() => q.remove(), 800); }
    function tops() { const ok = canBuild(), need = cost(d.n); view.replaceChildren(petal(20), el('span', { class: 'ybar' }, el('i', { style: `width:${Math.min(100, d.pt / need * 100)}%` })), ...(ok ? [el('b', {}, '뜰 꾸미기')] : [el('small', {}, `${d.pt}/${need}`)])); view.classList.toggle('ok', ok); view.setAttribute('aria-label', ok ? '뜰 꾸미기. 꽃잎이 다 모였어요' : `뜰 보기. 꽃잎 ${d.pt}/${need}`); }
    function asks(fresh) {
      orders.replaceChildren(...d.q.map((o, i) => { const L = ready(o), used = []; return el('button', { type: 'button', class: 'yorder' + (L ? ' ok' : '') + (fresh === i ? ' new' : ''), 'aria-label': `${called(o.who)}의 부탁. ${o.need.map(v => nameOf(artOf(v))).join(', ')}. 꽃잎 ${o.pay}장${L ? '. 건네기' : ''}`, onclick: () => hand(i) }, el('span', { class: 'ywho' }, Easy.face(o.who, 34)), el('span', { class: 'yneed' }, o.need.map(v => { const j = d.b.findIndex((x, j) => x === v && !d.c[j] && !used.includes(j)); if (j >= 0) used.push(j); return el('span', { class: j >= 0 ? 'got' : '' }, small(artOf(v), 42), j >= 0 ? icon('check') : null); })), el('span', { class: 'ypay' }, L ? el('b', {}, '건네기') : [petal(15), String(o.pay)])); }));
    }
    function hand(i) {
      const o = d.q[i]; if (!ready(o)) { Sound.tap(); const v = o.need.find(v => !d.b.some((x, j) => x === v && !d.c[j])) || o.need[0]; return line(v); }
      const r = give(i); sel = -1; r.cells.forEach(j => sparks(j, 6)); sync(); Sound.good(); Sound.buzz(25); toast(el('span', { class: 'tell' }, petal(22), el('b', {}, `+${r.pay}`), r.coin ? el('span', { class: 'won' }, el('i', {}), `+${r.coin}`) : null), 1300); asks(i); tops(); tell(); later(); if (canBuild()) Sound.love(); hint();
    }
    // 아래 줄: 고른 것의 이름과 자라는 차례. 아직 못 만든 단계는 그림자
    function line(v) { const k = kind(v), top = Math.max(d.top[k] || 1, lv(v)); info.replaceChildren(el('div', { class: 'yline', role: 'img', 'aria-label': `${LINE[k].name} 갈래. ${nameOf(artOf(v))}` }, LINE[k].art.map((a, i) => el('span', { class: i + 1 === lv(v) ? 'on' : '' }, small(a, 32, i + 1 > top))))); }
    function tell() {
      const v = sel >= 0 && !d.c[sel] ? d.b[sel] : ''; if (!v) { info.replaceChildren(el('p', {}, d.done + d.n < 3 ? '같은 것 둘을 합치면 자라요' : '')); return; }
      if (v[0] === 'j') { info.replaceChildren(el('p', {}, '무엇과 합쳐도 한 단계 자라요')); return; } line(v); info.append(el('button', { type: 'button', class: 'ytoss', 'aria-label': `${nameOf(artOf(v))} 치우기`, onclick: () => { const i = sel, n = toss(i); if (n < 0) return; sel = -1; Sound.close(); sparks(i, 5, n ? `+${n}` : ''); refresh(); } }, icon('x'), '치우기'));
    }
    const refresh = o => { sync(o); asks(); tops(); tell(); gauge(); later(); };
    // 베타 어항. 합칠 때마다 물방울이 차고, 다 차면 무지개 방울을 불어 준다
    const pet = el('button', { type: 'button', class: 'ypet' }), basket = el('button', { type: 'button', class: 'ybasket', 'aria-label': '바구니에서 꺼내기' }, pict('basket'), el('b', {}, '꺼내기')), pic = View.picture(f, 76, 56); let ring = null;
    pet.append(el('span', { class: 'tank' }, pic), ring = el('span', { class: 'yfill' }, el('i', {}))); dock.append(pet, basket, el('button', { type: 'button', class: 'yroom', 'aria-label': '뜰 보기', onclick: () => { Sound.tap(); toGarden(); } }, pict('home'), el('b', {}, '뜰')));
    const gauge = () => { ring.firstChild.style.width = d.m / FULL * 100 + '%'; const ok = d.m >= FULL; pet.classList.toggle('ok', ok); pet.setAttribute('aria-label', ok ? '무지개 방울 받기' : `${nameOfFish(f)}. 방울 ${d.m}/${FULL}`); };
    pet.onclick = () => { pic.classList.remove('yhop'); void pic.offsetWidth; pic.classList.add('yhop'); if (d.m < FULL) { Sound.pop(); return; } const i = bubble(); if (i < 0) return full(); Sound.love(); Core.love(f, 1); refresh({ born: i }); sparks(i, 8); };
    const full = () => { Sound.no(); basket.classList.remove('yno'); void basket.offsetWidth; basket.classList.add('yno'); toast(anyPair() ? '칸이 꽉 찼어요. 같은 것끼리 합쳐요' : '칸이 꽉 찼어요. 하나 골라 치워요', 1800); hint(1); };
    function take() { const i = draw(); if (i < 0) { stop(); return full(); } Sound.pop(); Sound.buzz(6); sync({ born: i }); const n = nodes.get(i), [x, y] = xy(i); n.animate([{ transform: `translate(${size * 2.5}px,${size * ROWS + 20}px) scale(.3)` }, { transform: `translate(${x}px,${y}px) scale(1)` }], { duration: 210, easing: 'cubic-bezier(.2,.8,.4,1)' }); asks(); later(); rest(); }
    // 누르고 있으면 이어서 나온다
    let rep = 0; const stop = () => { clearTimeout(rep); rep = 0; }; const loop = () => { rep = setTimeout(() => { if (dead || !rep) return; take(); if (rep) loop(); }, 170); };
    basket.addEventListener('pointerdown', e => { if (e.button) return; Sound.wake && Sound.wake(); take(); basket.held = 1; stop(); rep = setTimeout(loop, 330); try { basket.setPointerCapture(e.pointerId); } catch (x) {} }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) basket.addEventListener(k, stop); basket.onclick = () => { if (basket.held) { basket.held = 0; return; } take(); };   // 글쇠로 누를 때
    // 옮기기: 끌거나, 하나를 누르고 같은 것을 누른다
    function act(a, b) {
      const r = move(a, b); if (!r) { sel = -1; Sound.no(); return refresh(); } rest(); if (!r.merge) { sel = r.move ? b : -1; Sound.pop(); return refresh(); }
      const t = performance.now(); chain = t - last < 2200 ? chain + 1 : 0; last = t; sel = b; refresh({ pop: b, free: r.swept }); Sound.bite(Math.min(9, lv(r.merge) + Math.min(4, chain))); Sound.buzz(8 + lv(r.merge) * 4); sparks(b, 5 + lv(r.merge), chain > 1 ? `${chain + 1}번 이어서` : ''); r.swept.forEach(i => sparks(i, 4)); if (d.m >= FULL) Sound.glow && Sound.glow(); if (r.first && lv(r.merge) > 2) { Sound.good(); fresh(r.merge); }
    }
    function fresh(v) { const q = el('div', { class: 'yfresh' }, face(v, 92), el('b', {}, nameOf(artOf(v)))); stageBox.append(q); setTimeout(() => q.remove(), 1250); }
    const cellAt = (x, y) => { const r = grid.getBoundingClientRect(), k = r.width / (size * COLS) || 1, i = Math.floor((x - r.left) / size / k), j = Math.floor((y - r.top) / size / k); return i < 0 || j < 0 || i >= COLS || j >= ROWS ? -1 : j * COLS + i; };
    grid.addEventListener('pointerdown', e => {
      if (drag || e.button) return; const i = cellAt(e.clientX, e.clientY); if (i < 0) return; if (d.c[i]) { Sound.tap(); sel = -1; refresh(); if (!S().tips.yleaf) { S().tips.yleaf = 1; toast('바로 옆에서 합치면 낙엽이 걷혀요', 2200); } return; }
      if (!d.b[i]) { sel = -1; return refresh(); } drag = { i, x: e.clientX, y: e.clientY, id: e.pointerId, on: 0, n: nodes.get(i) }; try { grid.setPointerCapture(e.pointerId); } catch (x) {} });
    grid.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on) { if (Math.hypot(dx, dy) < 7) return; drag.on = 1; drag.n.classList.add('lift'); sel = drag.i; } const [x, y] = xy(drag.i); drag.n.style.transform = `translate(${x + dx}px,${y + dy - size * .22}px) scale(1.14)`; const to = cellAt(e.clientX, e.clientY); if (to !== drag.to) { if (drag.to >= 0) cells[drag.to].classList.remove('hot'); drag.to = to; if (to >= 0 && to !== drag.i && !d.c[to] && (!d.b[to] || fits(d.b[drag.i], d.b[to]))) cells[to].classList.add('hot'); } });
    const drop = e => { if (!drag || e.pointerId !== drag.id) return; const q = drag; drag = null; if (q.to >= 0) cells[q.to].classList.remove('hot'); if (q.on) { q.n.classList.remove('lift'); q.n.k = null; const to = e.type === 'pointerup' ? cellAt(e.clientX, e.clientY) : -1; if (to >= 0 && to !== q.i && !d.c[to]) return act(q.i, to); sel = q.i; Sound.tap(); return refresh(); }
      if (sel >= 0 && sel !== q.i && fits(d.b[sel], d.b[q.i])) return act(sel, q.i); sel = q.i; Sound.tap(); refresh(); }; grid.addEventListener('pointerup', drop); grid.addEventListener('pointercancel', drop);
    // 한동안 가만히 있으면 합칠 수 있는 둘이 살랑거린다
    function anyPair() { for (let i = 0; i < N; i++) if (d.b[i] && !d.c[i]) for (let j = i + 1; j < N; j++) if (!d.c[j] && fits(d.b[i], d.b[j])) return [i, j]; return null; }
    let still = 0; const rest = () => { still = 0; for (const n of nodes.values()) n.classList.remove('nudge'); for (const x of [orders, basket, view, grid]) x.querySelectorAll && x.querySelectorAll('.hand').forEach(h => h.remove()); };
    function hint(soon) {
      if (dead) return; const n = d.q.findIndex(ready), newbie = d.done + d.n < 2; rest(); if (canBuild()) { if (d.n < 3) Easy.poke(view); return; } if (n >= 0) { if (newbie || !soon) { if (newbie) Easy.poke(orders.children[n]); } return; } const q = anyPair(); if (q) { q.forEach(i => nodes.get(i) && nodes.get(i).classList.add('nudge')); if (newbie) { const h = pict('hand'), [a, b] = q.map(xy), at = (p, z) => ({ transform: `translate(${p[0] + size * .35}px,${p[1] + size * .4}px) scale(${z})` }); h.classList.add('hand', 'yhand'); grid.append(h); h.animate([at(a, 1.1), at(a, .92), at(b, .92), at(b, 1.1)], { duration: 1500, iterations: 9 }).onfinish = () => h.remove(); } } else if (newbie) Easy.poke(basket); }
    idle = setInterval(() => { if (!dead && !drag && ++still === 3) hint(); }, 1000);
    const see = new ResizeObserver(fit); see.observe(stageBox); fit(); asks(); tops(); tell(); gauge(); setTimeout(() => { if (!dead && d.done + d.n < 1) hint(); }, 500); return p;
  }
  const open2 = () => { const d = S().yard; !d || canBuild() || !d.n && !d.done && !d.m ? garden() : board(); };
  // 놀이 창의 맨 위 그림
  function card(go) {
    const d = S().yard, n = d ? d.n : 0, yi = spotOf(n), f = mine(), done = d ? inYard(d, yi) : 0, fish = View.snap(f, 150, 111), c = Scenes.late(el('canvas', { width: 640, height: 210 }), g => { g.imageSmoothingEnabled = !px(); scene(g, 640, 210, yi, done || YARDS[yi].set.length, 1, fish, null, MID(YARDS[yi].set[done ? done - 1 : tankAt(yi)])[1]); });
    return el('button', { type: 'button', class: 'pcard ycard', 'aria-label': `할머니의 뜰. 되살린 것 ${n}/${PLAN.length}`, onclick: () => { Sound.tap(); go(); open2(); } }, c, el('b', {}, '할머니의 뜰'), el('small', {}, `${n}/${PLAN.length}`), canBuild() ? el('i', { class: 'dot' }) : null);
  }
  // 오늘 줄: 아직 모르는 사람에게 한 번, 그 뒤에는 놓을 수 있을 때만
  function todo() { const s = S(), d = s.yard; if (!d) return s.day > 1 && s.day - (s.tips.yard = s.tips.yard || s.day) < 3 ? { name: '할머니의 뜰 구경하기', fn: open2 } : null; return canBuild() && d.n < PLAN.length ? { name: '할머니의 뜰 꾸미기', fn: open2 } : null; }
  // 오늘 줄의 그림: 빗자루질한 뜰의 돌등. 수초 가게의 풀 그림과 헷갈리지 않게
  const pic = n => World.pic('lantern', n);
  return { pic, LINE, YARDS, PLAN, FOLK, AFTER, MAX, N, COLS, FULL, cost, fresh, D, order, draw, fits, move, bubble, ready, give, toss, build, canBuild, free, nameOf, garden, board, open: open2, card, todo, scene, hints, clue, met };
})();
