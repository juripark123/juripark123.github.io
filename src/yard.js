// 할머니의 뜰. 바구니에서 꺼낸 것을 같은 것끼리 합쳐 키우고, 이웃이 찾는 것을 건네 꽃잎을 받아, 낙엽에 묻힌 뜰 셋을 하나씩 되살린다
// 첫날부터 언제든 이어서 한다. 하루의 칸도, 횟수 제한도 없고 판이 끝나지도 않는다
// S.yard = { b: [칸마다 '' 또는 'g3'(갈래 g, 3단계) 또는 'j1'(무지개 방울)], c: [칸마다 덮인 낙엽 수], q: [부탁 { who, need, pay }], pt: 꽃잎, n: 되살린 것, m: 방울까지 합친 수, done: 들어준 부탁, top: { 갈래: 만들어 본 단계 }, gift: 다 되살린 뒤 받은 선물 }
const Yard = (() => {
  const S = () => Core.S, COLS = 6, ROWS = 7, N = COLS * ROWS, MAX = 8, FULL = 14, px = () => View.style === 'px', rnd = n => Math.random() * n | 0, pick = L => L[rnd(L.length)];
  // 갈래마다 여덟 단계. 앞의 i, d는 그림이 있는 곳(재료와 소품 모음, 어항 장식)
  const LINE = {
    g: { name: '풀', tint: '#cfe6b4', from: 0, art: ['i:weed', 'd:moss', 'd:grass', 'd:fern', 'd:anubias', 'd:redleaf', 'd:lily', 'd:bonsai'] },
    t: { name: '돌', tint: '#c3dfe6', from: 0, art: ['d:pebble', 'i:shell', 'd:shellbed', 'i:marble', 'd:glass', 'i:pearl', 'd:cairn', 'd:seiryu'] },
    w: { name: '나무', tint: '#ecd2ab', from: 2, art: ['i:straw', 'i:wood', 'd:nest', 'd:drift', 'd:stump', 'd:bridge', 'd:house', 'd:pavilion'] },
    l: { name: '불빛', tint: '#f7e3a0', from: 6, art: ['i:firefly', 'i:lamp', 'i:paper', 'd:shroom', 'd:lantern', 'i:glow', 'd:stars', 'i:moon'] } };
  const NAME = { grass: '잔디', fern: '고사리', anubias: '넓은잎 풀', redleaf: '붉은 풀', firefly: '반딧불', lamp: '등불', paper: '종이등', glow: '반딧불 풀숲', moon: '보름달', pearl: '진주', lantern: '돌등', pavilion: '정자', shroom: '푸른 버섯', boat: '나룻배', bonsai: '큰 나무', lily: '연꽃', bench: '평상', tank: '베타 자리', cart: '꽃수레', fount: '분수', plinth: '돌받침', bunting: '깃발 줄', tea: '찻상', maple: '단풍나무', bell: '풍경', bush: '풀숲' };
  // 뜰 셋. at은 바탕 그림(390x844)에서 놓이는 자리 [가로, 바닥, 크기]. 하나 놓을 때마다 낙엽이 걷히고 색이 돌아온다
  const YARDS = [
    { name: '숲속 뜰', bg: 'forest', gift: 'stars', set: [['d:grass', .73, .985, 88], ['d:cairn', .2, .72, 62], ['tank', .52, .835, 128], ['d:fern', .11, .93, 84], ['d:lantern', .8, .775, 78], ['d:stump', .87, .905, 84], ['d:bridge', .17, .62, 76], ['i:tea', .42, .955, 88], ['d:anubias', .76, .675, 56], ['d:nest', .3, .815, 50], ['d:pavilion', .5, .635, 112], ['d:stars', .5, .5, 200, 1]] },
    { name: '달빛 뜰', bg: 'lake', gift: 'boat', set: [['d:bigrock', .14, .77, 80], ['d:shroom', .84, .8, 64], ['tank', .5, .83, 128], ['i:lamp', .27, .70, 44], ['d:boat', .74, .575, 108], ['d:grass', .13, .97, 84], ['d:lantern', .8, .93, 88], ['i:paper', .15, .53, 58, 1], ['i:glow', .4, .975, 84], ['i:paper', .91, .43, 50, 1], ['d:house', .25, .645, 86], ['d:lily', .62, .665, 52]] },
    { name: '폭포 뜰', bg: 'falls', gift: 'pavilion', set: [['d:pebble', .27, .76, 60], ['d:fern', .13, .9, 88], ['tank', .5, .845, 124], ['d:arch', .52, .585, 82], ['i:fount', .84, .83, 88], ['i:cart', .8, .975, 100], ['d:redleaf', .9, .715, 58], ['i:bench', .33, .965, 96], ['d:maple', .15, .69, 84], ['d:seiryu', .88, .62, 76], ['i:bunting', .5, .47, 170, 1], ['d:bonsai', .66, .665, 92]] }];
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
  const AFTER = ['glowbox', 'chime', 'starbit', 'ring', 'minifount', 'toyball', 'pearl'];
  function build() {
    const s = S(), d = D(); if (!canBuild()) return null; d.pt -= cost(d.n); const x = PLAN[d.n];
    if (!x) { const id = AFTER[d.gift++ % AFTER.length]; s.decor[id] = (s.decor[id] || 0) + 1; return { gift: id }; }
    d.n++; s.vital = (s.vital || 0) + 1; const line = Object.keys(LINE).find(k => LINE[k].from === d.n), last = PLAN[d.n] ? PLAN[d.n].y !== x.y : true; if (!last) return { x, line }; const y = YARDS[x.y]; s.decor[y.gift] = (s.decor[y.gift] || 0) + 1; s.coin += 100; return { x, done: y };
  }

  // ---------- 그림 ----------
  const nameOf = art => { const id = art.slice(art.indexOf(':') + 1); return NAME[id] || (ITEMS.find(i => i.id === id) || Core.decorOf(id)).name; }, artOf = v => LINE[kind(v)].art[lv(v) - 1], called = id => World.person(id).name.split(' ').pop();
  // 원점은 바닥 가운데. hang이면 가운데
  function paint(g, art, size, hang) { const [k, id] = art.split(':'); if (hang) g.translate(0, k === 'd' ? size / 2 : 0); if (k === 'i') Pics.draw(g, id, size, { foot: !hang }); else Scenes.decor(g, id, size, { style: View.style }); }
  const small = (art, n, dark) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.scale(2, 2); g.save(); if (art[0] === 'i') { g.translate(n / 2, n / 2); Pics.draw(g, art.slice(2), n * .86); } else { g.translate(n / 2, n * .93); Scenes.decor(g, art.slice(2), n * .8, { style: View.style }); } g.restore(); if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7d8a83'; g.fillRect(0, 0, n, n); } });
  const petal = (n = 20) => { const c = small('i:petal', n); c.classList.add('ypetal'); return c; };
  function rainbow(n) { const c = el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g = c.getContext('2d'), r = n * .8; g.translate(n, n); ['#ff9d8a', '#ffd36b', '#a5dc86', '#7ccbe8', '#b9a0ee'].forEach((x, i) => { g.beginPath(); g.arc(0, 0, r - i * n * .1, 0, 7); g.fillStyle = x; g.fill(); }); g.beginPath(); g.arc(0, 0, r - n * .5, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); g.lineWidth = n * .05; g.strokeStyle = px() ? '#22303f' : '#7b6a9a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = n * .1; g.lineCap = 'round'; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * .78, 3.5, 4.4); g.stroke(); return c; }
  const face = (v, n) => v[0] === 'j' ? rainbow(n) : small(artOf(v), n);
  const mine = () => { const f = Home.cur(); return f && !Health.sick(f) ? f : S().fish.find(f => !Health.sick(f)) || f; };
  // 뜰 한 장. n: 그 뜰에서 되살린 수, pop: 방금 놓은 것이 솟아오르는 정도(0~1)
  function scene(g, W, H, yi, n, t, fish, pop) {
    const y = YARDS[yi], im = Across.image(y.bg), k = Math.max(W / 390, H / 700), w = 390 * k, h = 844 * k, ox = (W - w) / 2, oy = H - h * .995, all = y.set.length, dull = 1 - (n - (pop == null ? 0 : 1 - pop)) / all;
    g.save(); g.imageSmoothingEnabled = !px(); if (im.ok) g.drawImage(im, ox, oy, w, h); else { g.fillStyle = '#cdd6b8'; g.fillRect(0, 0, W, H); }
    if (dull > 0) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${dull * .85})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(196,176,140,${dull * .8})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    y.set.map((a, i) => [a, i]).sort((a, b) => a[0][2] - b[0][2]).forEach(([[art, x, by, size, hang], i]) => {
      g.save(); g.translate(ox + x * w, oy + by * h); const s = size * k;
      if (i >= n) { if (!hang) { g.globalAlpha = .95; Pics.draw(g, 'leafpile', s * .62, { foot: 1, turn: 0 }); } g.restore(); return; }
      if (pop != null && i === n - 1) { const e = pop < 1 ? 1 - Math.cos(pop * 9) * Math.exp(-pop * 4) : 1; g.scale(e, e); }
      const lit = /lantern|lamp|paper|stars|glow|shroom/.test(art); if (lit) { const r = s * .62, a = .3 + Math.sin(t * 1.7 + i * 2) * .1, cy = hang ? 0 : -s * .5, q = g.createRadialGradient(0, cy, r * .1, 0, cy, r); q.addColorStop(0, `rgba(255,226,130,${a})`); q.addColorStop(1, 'rgba(255,226,130,0)'); g.fillStyle = q; g.fillRect(-r, cy - r, r * 2, r * 2); }
      if (art === 'tank') { Pics.draw(g, 'bench', s * .95, { foot: 1 }); g.translate(0, -s * .27); Pics.draw(g, 'tank', s * .74, { foot: 1 }); if (fish) { const u = Math.sin(t * .5), z = s * .5; g.translate(u * s * .1, -s * .4 + Math.sin(t * 1.3) * 2); g.scale(Math.cos(t * .5) < 0 ? -1 : 1, 1); g.drawImage(fish, -z / 2, -z * .37, z, z * .74); } }
      else paint(g, art, s, hang);
      g.restore(); });
    if (n >= all / 2 && yi !== 1) for (let i = 0; i < 3; i++) { const a = t * .4 + i * 2.1; g.save(); g.translate(W * (.5 + Math.sin(a) * .38), H * (.52 + Math.sin(a * 1.7 + i) * .16)); g.scale(.55 + Math.abs(Math.sin(t * 7 + i)) * .45, 1); Pics.draw(g, 'bfly', 17 * k); g.restore(); }
    if (n >= all / 2 && yi === 1) for (let i = 0; i < 9; i++) { const a = t * .3 + i * 1.7, r = 5 * k; g.save(); g.translate(W * (.5 + Math.sin(a + i) * .45), H * (.6 + Math.sin(a * 1.3) * .3)); g.globalAlpha = .35 + Math.sin(t * 2 + i) * .3; const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, '#fff6b0'); q.addColorStop(1, 'rgba(255,240,140,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
    g.restore();
  }

  // ---------- 뜰 보기 ----------
  const spotOf = n => { const x = PLAN[Math.min(n, PLAN.length - 1)]; return x.y; }, inYard = (d, yi) => Math.max(0, Math.min(YARDS[yi].set.length, d.n - PLAN.findIndex(p => p.y === yi)));
  let keep = 0; const later = () => { clearTimeout(keep); keep = setTimeout(() => Core.save(), 700); }, now = () => { clearTimeout(keep); Core.save(); };
  function garden(at) {
    const d = D(), first = !d.n && !d.done && !d.m; let yi = at == null ? spotOf(d.n) : at, pop = null, busy = false; const f = mine(), fish = View.snap(f, 150, 111), c = el('canvas', { class: 'yview', role: 'img' }), foot = el('div', { class: 'yfoot' }), wrap = el('div', { class: 'ywrap' }, c), tag = nameTag(f);
    const p = sheet(YARDS[yi].name, [wrap, foot], { full: true, ic: 'plant', onclose: () => { if (!p.next) Home.ui(); } }); p.el.classList.add('ysheet'); Sound.hold('field', p.el); const go = () => { p.next = 1; p.close(); board(); };
    Games.run(c, (dt, t) => { const r = wrap.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width), H = Math.round(r.height); if (!W || !H) return; if (c.width !== Math.round(W * q) || c.height !== Math.round(H * q)) { c.width = Math.round(W * q); c.height = Math.round(H * q); } const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); if (pop != null && (pop += dt * .8) >= 1.6) pop = null; const [, tx, ty] = YARDS[yi].set.find(a => a[0] === 'tank'), k = Math.max(W / 390, H / 700); tag.style.transform = `translate(${(W - 390 * k) / 2 + tx * 390 * k}px,${H - 844 * k * (.995 - ty) + 3}px) translateX(-50%)`; scene(g, W, H, yi, inYard(d, yi), t, fish, pop == null ? null : Math.min(1, pop)); });
    function show() {
      const n = inYard(d, yi), all = YARDS[yi].set.length, x = PLAN[d.n], here = !x || x.y === yi, need = cost(d.n), last = spotOf(d.n); p.el.querySelector('h2').textContent = YARDS[yi].name; c.setAttribute('aria-label', `${YARDS[yi].name}. ${all}개 가운데 ${n}개를 되살렸어요`);
      wrap.replaceChildren(...[c, el('span', { class: 'ycount' }, `${n}/${all}`), YARDS[yi].set.findIndex(a => a[0] === 'tank') < n ? tag : null, first ? el('div', { class: 'ysay' }, World.portrait('granny', '"젊을 때 가꾸던 뜰이란다. 같이 되살려 볼까?"')) : null, yi > 0 ? el('button', { class: 'round yarrow l', 'aria-label': '앞의 뜰', onclick: () => { Sound.tap(); yi--; show(); } }, icon('left')) : null, yi < last ? el('button', { class: 'round yarrow r', 'aria-label': '다음 뜰', onclick: () => { Sound.tap(); yi++; show(); } }, icon('right')) : null].filter(Boolean));
      foot.replaceChildren(...[here ? el('div', { class: 'ynext' }, x ? x.art === 'tank' ? small('i:tank', 52) : small(x.art, 52) : pict('gift'), el('div', { class: 'grow' }, el('b', {}, x ? nameOf(x.art) : '뜰의 선물'), el('div', { class: 'ybar' }, el('i', { style: `width:${Math.min(100, d.pt / need * 100)}%` })), el('small', {}, petal(17), `${d.pt}/${need}`)), canBuild() ? btn(x ? '놓기' : '받기', put, 'ygo') : btn(first ? '시작' : '합치러 가기', go)) : btn('지금 뜰로', () => { yi = last; show(); }, 'sub wide')].filter(Boolean));
    }
    function put() {
      if (busy) return; const r = build(); if (!r) return; busy = true; now(); setTimeout(() => busy = false, 700);
      if (r.gift) { Sound.big(); sheet('뜰의 선물', [el('div', { class: 'pbig pop' }, World.pic(r.gift, 200)), el('p', { style: 'text-align:center' }, `${josa(Core.decorOf(r.gift).name, '을', '를')} 받았어요`)], { tap: 1 }); return show(); }
      yi = r.x.y; pop = 0; Sound.big(); Sound.buzz(30); show(); if (r.line) setTimeout(() => { const L = LINE[r.line]; sheet(`바구니에 ${L.name}도 담겨요`, [el('div', { class: 'yline big' }, L.art.slice(0, 3).map(a => small(a, 66)))], { tap: 1 }); }, 1300);
      if (r.done) setTimeout(() => { Sound.win(3); const q = sheet(`${r.done.name}을 되살렸어요`, [el('div', { class: 'pbig pop' }, World.pic(r.done.gift, 170)), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, '+100'), Easy.loot(Easy.decor(r.done.gift, 58), Core.decorOf(r.done.gift).name, '+1', 1)), el('p', { style: 'text-align:center' }, PLAN[d.n] ? `다음은 ${YARDS[PLAN[d.n].y].name}이에요` : '이제 꽃잎을 모으면 선물이 와요')], { foot: [btn('좋아요', () => q.close())], onclose: () => { if (PLAN[d.n]) yi = PLAN[d.n].y; show(); } }); }, 1700);
    }
    show(); return p;
  }

  // ---------- 합치는 판 ----------
  function board() {
    const d = D(), f = mine(); let sel = -1, drag = null, chain = 0, last = -9e9, dead = false, idle = 0, size = 0; const nodes = new Map();   // 칸 번호 → 놓인 그림
    const orders = el('div', { class: 'yorders' }), grid = el('div', { class: 'ygrid' }), info = el('div', { class: 'yinfo' }), dock = el('div', { class: 'ydock' }), stageBox = el('div', { class: 'yboard' }, grid);
    const p = sheet('할머니의 뜰', [orders, stageBox, info, dock], { full: true, ic: 'plant', onclose: () => { dead = true; clearInterval(idle); now(); if (!p.next) Home.ui(); } }); p.el.classList.add('ysheet', 'yplay'); p.box.style.backgroundImage = `url(art/flow/${View.style}-${YARDS[spotOf(d.n)].bg}.webp)`; Sound.hold('field', p.el);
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
    const d = S().yard, n = d ? d.n : 0, yi = spotOf(n), f = mine(), done = d ? inYard(d, yi) : 0, fish = View.snap(f, 150, 111), c = Scenes.late(el('canvas', { width: 640, height: 210 }), g => { g.imageSmoothingEnabled = !px(); if (!Across.image(YARDS[yi].bg).ok) Scenes.miss++; g.save(); g.translate(0, -612); scene(g, 640, 1149, yi, done || YARDS[yi].set.length, 1, fish); g.restore(); });
    return el('button', { type: 'button', class: 'pcard ycard', 'aria-label': `할머니의 뜰. 되살린 것 ${n}/${PLAN.length}`, onclick: () => { Sound.tap(); go(); open2(); } }, c, el('b', {}, '할머니의 뜰'), el('small', {}, `${n}/${PLAN.length}`), canBuild() ? el('i', { class: 'dot' }) : null);
  }
  // 오늘 줄: 아직 모르는 사람에게 한 번, 그 뒤에는 놓을 수 있을 때만
  function todo() { const s = S(), d = s.yard; if (!d) return s.day > 1 && s.day - (s.tips.yard = s.tips.yard || s.day) < 3 ? { name: '할머니의 뜰 구경하기', fn: open2 } : null; return canBuild() && d.n < PLAN.length ? { name: '할머니의 뜰 꾸미기', fn: open2 } : null; }
  return { LINE, YARDS, PLAN, FOLK, AFTER, MAX, N, COLS, FULL, cost, fresh, D, order, draw, fits, move, bubble, ready, give, toss, build, canBuild, free, nameOf, garden, board, open: open2, card, todo, scene };
})();
