// 마을 가꾸기와 베타 찻집. 모은 코인으로 마을에 오래 남는 것을 세우고, 빈 가게를 찻집으로 열면 날마다 손님이 온다
const Town = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px';
  // at: 긴 마을 그림에서의 가로 자리(0~1), tall: 사람 키를 1로 본 높이
  const PLAN = [
    { id: 'cart', name: '꽃수레', cost: 300, mats: { straw: 4, wood: 3 }, at: .652, tall: .72, text: '광장에 꽃향기가 가득해져요.', perk: '세우면 마을 활기가 크게 올라요' },
    { id: 'post', name: '빨간 우체통', cost: 450, mats: { wood: 4, stone: 2 }, at: .1235, tall: .66, text: '집 앞에 편지를 기다리는 우체통을 세워요.', perk: '안부 편지에 언제나 선물이 들어 있어요' },
    { id: 'glow', name: '반딧불 풀숲', cost: 900, mats: { weed: 8, stone: 2 }, at: 0, tall: 0, text: '물가에 풀을 심어요. 낮에는 나비, 밤에는 반딧불이 찾아와요.', perk: '마을을 볼 때마다 만나요' },
    { id: 'tea', name: '베타 찻집', cost: 1500, mats: { wood: 8, straw: 6, almond: 3 }, at: .8665, tall: .6, text: '빈 가게에 불을 켜고 찻집을 열어요.', perk: '날마다 손님이 한 명 와요. 단골이 되면 이야기와 선물을 받아요' },
    { id: 'fount', name: '물고기 분수', cost: 2200, mats: { stone: 12, shell: 6 }, at: .6, tall: .95, text: '광장 한가운데에 물을 뿜는 분수를 놓아요.', perk: '하루에 한 번 동전을 던지면 재료가 나와요' },
    { id: 'statue', name: '우리 베타 동상', cost: 3300, mats: { stone: 10, marble: 4, relic: 3 }, at: .822, tall: 1.05, text: '가장 아끼는 베타의 동상을 세워요. 누구로 할지 골라요.', perk: '언제든 다른 베타로 바꿀 수 있어요' }];
  const T = () => S().town = S().town || {}, has = id => !!(S().town && S().town[id]);
  const ink = (g, w = 2) => { g.lineWidth = w; g.strokeStyle = px() ? '#22303f' : '#5f4a35'; g.lineJoin = 'round'; };
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); }, dot = (g, x, y, r, c, line) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (line) g.stroke(); };
  // 바닥 가운데가 원점, 높이 100으로 그린다
  const ART = {
    cart(g) { ink(g); box(g, -44, -44, 88, 22, '#c98f5c'); g.fillStyle = '#e9d2a6'; g.beginPath(); g.moveTo(-52, -84); g.lineTo(52, -84); g.lineTo(44, -98); g.lineTo(-44, -98); g.closePath(); g.fill(); g.stroke(); for (let i = 0; i < 6; i += 2) { g.fillStyle = '#c96a5a'; g.fillRect(-44 + i * 15, -97, 14, 12); } g.beginPath(); g.moveTo(-42, -84); g.lineTo(-42, -44); g.moveTo(42, -84); g.lineTo(42, -44); g.stroke(); for (let i = 0; i < 15; i++) dot(g, -38 + i * 5.4, -50 - (i * 7 % 13), 6, ['#e98aa0', '#f3cf6b', '#f7f1e2', '#b79ad6', '#7fa66a'][i % 5]); for (const x of [-26, 26]) { dot(g, x, -13, 13, '#a9744a', 1); dot(g, x, -13, 4, '#e9d2a6', 1); } },
    post(g) { ink(g); box(g, -5, -30, 10, 30, '#8a6a4a'); g.fillStyle = '#c8503f'; g.beginPath(); g.moveTo(-24, -30); g.lineTo(-24, -78); g.quadraticCurveTo(-24, -98, 0, -98); g.quadraticCurveTo(24, -98, 24, -78); g.lineTo(24, -30); g.closePath(); g.fill(); g.stroke(); box(g, -13, -76, 26, 6, '#5a2a24'); g.fillStyle = '#fff6df'; g.fillRect(-11, -60, 22, 15); g.strokeRect(-11, -60, 22, 15); g.beginPath(); g.moveTo(-11, -60); g.lineTo(0, -51); g.lineTo(11, -60); g.stroke(); },
    tea(g) { ink(g); box(g, -34, -44, 68, 8, '#b98457'); g.beginPath(); g.moveTo(-24, -36); g.lineTo(-28, 0); g.moveTo(24, -36); g.lineTo(28, 0); g.stroke(); for (const x of [-16, 16]) { g.fillStyle = '#fbf6ea'; g.beginPath(); g.moveTo(x - 10, -58); g.lineTo(x + 10, -58); g.quadraticCurveTo(x + 8, -44, x, -44); g.quadraticCurveTo(x - 8, -44, x - 10, -58); g.fill(); g.stroke(); } dot(g, 0, -62, 9, '#8fc4c0', 1); g.fillStyle = '#d8604e'; g.beginPath(); g.ellipse(1, -62, 5, 2.6, 0, 0, TAU); g.fill(); },
    fount(g) { ink(g); g.fillStyle = '#c9c2b2'; g.beginPath(); g.ellipse(0, -10, 52, 12, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#8fc9d0'; g.beginPath(); g.ellipse(0, -14, 44, 8, 0, 0, TAU); g.fill(); g.stroke(); box(g, -8, -52, 16, 40, '#d8d1c1'); g.fillStyle = '#c9c2b2'; g.beginPath(); g.ellipse(0, -52, 27, 7, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#d8d1c1'; g.beginPath(); g.moveTo(-4, -56); g.quadraticCurveTo(-24, -64, -13, -84); g.quadraticCurveTo(0, -97, 14, -84); g.quadraticCurveTo(24, -64, 4, -56); g.closePath(); g.fill(); g.stroke(); dot(g, 6, -79, 2.4, '#4d4a44'); },
    statue(g) { ink(g); if (!Pics.draw(g, 'plinth', 56, { foot: 1 })) { box(g, -30, -12, 60, 12, '#b7ad9c'); box(g, -23, -40, 46, 28, '#cfc6b4'); box(g, -28, -47, 56, 8, '#b7ad9c'); g.fillStyle = '#d7a93f'; g.fillRect(-12, -32, 24, 11); g.strokeRect(-12, -32, 24, 11); } const f = Core.byId(T().who) || S().fish[0]; if (f) { const im = View.snap(f, 200, 150, { flare: .8 }), c = el('canvas', { width: im.width, height: im.height }), q = c.getContext('2d'); q.filter = 'grayscale(1) contrast(1.05) brightness(1.15)'; q.drawImage(im, 0, 0); q.filter = 'none'; q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(222,164,44,.55)'; q.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = !px(); g.drawImage(c, -52, -112, 104, 78); } } };
  for (const [k, n] of [['cart', 104], ['post', 98], ['fount', 104], ['tea', 92]]) { const old = ART[k]; ART[k] = g => { if (!Pics.draw(g, k, n, { foot: 1 })) old(g); }; }
  const cache = new Map(); let key = '';
  function pic(id, h) {                                            // h는 화면에서의 높이
    const now = View.style + (T().who || '') + S().fish[0]?.id; if (now !== key) { cache.clear(); key = now; } const k = id + Math.round(h); if (cache.has(k)) return cache.get(k);
    const d = px() && id === 'statue' ? .5 : Math.min(2, devicePixelRatio || 1), s = h / 100, c = el('canvas', { width: Math.ceil(130 * s * d), height: Math.ceil(122 * s * d) }), g = c.getContext('2d'); g.scale(s * d, s * d); g.translate(65, 118); const miss = Scenes.miss; try { ART[id](g); } catch (e) {} const o = { c, w: 130 * s, h: 122 * s, oy: 118 * s }; if (Scenes.miss === miss) cache.set(k, o); return o;
  }
  function put(g, id, x, y, h) { const o = pic(id, h); g.imageSmoothingEnabled = !px(); g.drawImage(o.c, Math.round(x - o.w / 2), Math.round(y - o.oy), o.w, o.h); }
  // 마을 화면이 한 장마다 부른다. at(x, y)는 긴 그림의 자리를 화면 자리로 바꾼다
  let fly = null;
  function draw(g, at, W, H, dt, t) {
    if (!S().town) return; for (const p of PLAN) if (p.tall && has(p.id)) { const m = at(p.at, .5); if (!m) continue; const h = m.h * .135 * p.tall, y = m.foot - 1; put(g, p.id, m.x, y, h); if (p.id === 'fount') spray(g, m.x, y - h * .84, h, t); if (p.id === 'tea' && S().slot > 1) { g.save(); g.globalAlpha = .28; dot(g, m.x, y - h * .6, h * .8, '#ffd27a'); g.restore(); } }
    if (has('glow')) { const night = S().slot > 1; fly = fly || Array.from({ length: 16 }, (_, i) => ({ x: Math.random(), y: .25 + Math.random() * .6, p: i * 1.7 })); g.save(); for (const [i, q] of fly.entries()) { if (!night && i > 5) break; const x = (q.x + Math.sin(t * .13 + q.p) * .12 + 1) % 1 * W, y = (q.y + Math.sin(t * .31 + q.p * 2) * .04) * H; if (night) { const a = .35 + .55 * Math.max(0, Math.sin(t * 1.6 + q.p)); g.globalAlpha = a * .35; dot(g, x, y, 8, '#e9f59a'); g.globalAlpha = a; dot(g, x, y, 2.4, '#fbffd0'); } else { const w = Math.abs(Math.sin(t * 7 + q.p)) * 5 + 1; g.save(); g.translate(x, y); g.scale(.25 + w / 8, 1); const art = Pics.draw(g, 'bfly', 13); g.restore(); if (art) continue; ink(g, 1); g.fillStyle = ['#f3cf6b', '#f7f1e2', '#e98aa0'][i % 3]; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * w * 1.1, y - 6); g.lineTo(x + s * w * 1.2, y - 1); g.lineTo(x + s * w * .5, y + .5); g.lineTo(x + s * w * .9, y + 5); g.closePath(); g.fill(); } g.fillStyle = '#5f4a35'; g.fillRect(x - .7, y - 4, 1.4, 8); } } g.restore(); }
  }
  function spray(g, x, y, h, t) { g.save(); g.fillStyle = px() ? '#d8f2f4' : 'rgba(226,245,248,.9)'; for (let i = 0; i < 14; i++) { const k = (t * .9 + i / 14) % 1, s = i % 2 ? 1 : -1, X = x + s * k * h * .34, Y = y - h * .22 * Math.sin(k * Math.PI) + k * k * h * .5; if (px()) g.fillRect(Math.round(X), Math.round(Y), 3, 3); else dot(g, X, Y, 1.7); } g.restore(); }

  // ---------- 세우기 ----------
  const thumb = id => { const c = el('canvas', { width: 128, height: 128, style: 'width:84px;height:84px;flex:none' }), g = c.getContext('2d'); if (!Pics.load(View.style).bad) return Scenes.late(c, g => { g.scale(2, 2); if (id === 'glow') { g.translate(32, 33); Pics.draw(g, 'glow', 58); } else put(g, id, 32, 62, 54); }); g.scale(2, 2); if (id === 'glow') { ink(g, 1.5); for (let i = 0; i < 7; i++) { g.strokeStyle = '#6f9a5c'; g.beginPath(); g.moveTo(10 + i * 7, 60); g.quadraticCurveTo(12 + i * 7, 40, 8 + i * 8, 26 + i % 3 * 6); g.stroke(); } for (const [x, y] of [[16, 16], [40, 12], [52, 28], [28, 30]]) { g.globalAlpha = .35; dot(g, x, y, 7, '#e2d95a'); g.globalAlpha = 1; dot(g, x, y, 2.6, '#f6ef9a'); } } else put(g, id, 32, 62, 54); return c; };
  function choose(done) { const s = S(), L = [...s.fish, ...s.hall.map(h => Core.byId(h.id) || h)].filter((f, i, a) => a.findIndex(x => x.id === f.id) === i); World.pickFish('누구의 동상을 세울까요', L, f => { T().who = f.id; if (!Core.byId(f.id)) s.past[f.id] = Core.slim(f); Core.save(); cache.clear(); done && done(); }); }
  const GAIN = { cart: '마을 활기가 크게 올라요', post: '편지마다 선물이 와요', glow: '나비와 반딧불이 찾아와요', tea: '날마다 손님이 와요', fount: '하루 한 번 재료가 나와요', statue: '아끼는 베타로 세워요' };   // 카드에 적는 짧은 말
  const lack = x => Object.entries(x.mats).map(([k, n]) => [k, n - (S().mats[k] || 0)]).filter(e => e[1] > 0);
  function open() {
    const s = S(), p = sheet('마을 가꾸기', [], { full: true }), draw = () => p.fill(Vital.bar(), el('div', { class: 'plans' }, PLAN.map(x => { const y = has(x.id), can = s.coin >= x.cost && lack(x).length === 0; return el('button', { type: 'button', class: 'plan' + (y ? ' built' : can ? '' : ' far'), 'aria-label': `${x.name}. ${x.perk}. ${y ? '세웠어요' : x.cost + '코인'}`, onclick: () => { Sound.tap(); if (!y) return buy(x, draw); if (x.id === 'statue') return choose(draw); toast(x.perk, 3000); } }, thumb(x.id), el('b', {}, x.name), el('small', { class: 'plangain' }, x.id === 'cart' && Core.vitality() > 4 ? '광장에 꽃향기가 가득해요' : GAIN[x.id]), y ? el('span', { class: 'ok' }, icon('check')) : el('span', { class: 'price' }, `${x.cost.toLocaleString()}코인`), y ? null : el('span', { class: 'mats' }, Object.entries(x.mats).map(([k, n]) => el('span', { class: (s.mats[k] || 0) >= n ? 'ok' : '' }, World.pic(k, 26, 'item'), `${s.mats[k] || 0}/${n}`))), y ? null : can ? el('span', { class: 'gobuild' }, '세우기') : s.coin < x.cost ? [el('span', { class: 'meter' }, el('i', { style: `width:${s.coin / x.cost * 100}%` })), el('small', { class: 'short' }, `${(x.cost - s.coin).toLocaleString()}코인 더 모으면 돼요`)] : el('small', { class: 'short' }, '재료를 더 모으면 돼요')); })));
    async function buy(x, redraw) {
      if (s.coin < x.cost) return toast(`코인이 ${(x.cost - s.coin).toLocaleString()}개 더 있으면 세울 수 있어요`); const L = lack(x); if (L.length) return toast(`${L.map(([k, n]) => `${ITEMS.find(i => i.id === k).name} ${n}개`).join(', ')}가 더 필요해요`); if (!await ask(`${josa(x.name, '을', '를')} 세울까요?`, el('span', { class: 'buyplan' }, thumb(x.id), el('span', {}, x.id === 'cart' && Core.vitality() > 4 ? x.text : x.perk), el('b', {}, `${x.cost.toLocaleString()}코인`)), '세우기')) return;
      const go = () => { s.coin -= x.cost; for (const [k, n] of Object.entries(x.mats)) Core.give(k, -n); T()[x.id] = s.day; s.vital += x.id === 'cart' ? 20 : 8; Core.save(); Sound.build(); setTimeout(Vital.check, 900); toast(`${josa(x.name, '이', '가')} 생겼어요!`, 2600); redraw(); p.close(); World.village(); }; x.id === 'statue' ? choose(go) : go();
    }
    draw();
  }
  function empty() {
    const s = S(), x = PLAN.find(p => p.id === 'tea'), p = sheet('비어 있는 가게', [el('div', { class: 'note buyplan' }, thumb('tea'), el('b', {}, '여기에 찻집을 열 수 있어요'), el('span', { class: 'price' }, `${x.cost.toLocaleString()}코인`), el('div', { class: 'stuff' }, Object.entries(x.mats).map(([k, n]) => el('span', { class: (s.mats[k] || 0) >= n ? 'ok' : '', role: 'img', 'aria-label': `${ITEMS.find(i => i.id === k).name} ${s.mats[k] || 0}/${n}` }, World.pic(k, 34, 'item'), el('b', {}, `${s.mats[k] || 0}/${n}`)))), el('span', { class: 'meter' }, el('i', { style: `width:${Math.min(100, s.coin / x.cost * 100)}%` })))], { ic: 'empty', foot: [btn('마을 가꾸기 보기', () => { p.close(); open(); }, 'sub wide')] });
  }
  function wish() {
    const s = S(); if (s.today.wish) return toast('오늘은 이미 소원을 빌었어요'); if (s.coin < 5) return toast('동전이 모자라요'); s.today.wish = 1; s.coin -= 5; const m = ITEMS[Math.random() * 8 | 0]; Core.give(m.id, 1); Core.save(); setTimeout(() => Diary.find(.3, '분수 바닥에서'), 900); Sound.toss(); World.ui();
    sheet('물고기 분수', [el('div', { class: 'tiles c3 mid' }, Easy.loot(World.pic(m.id, 60, 'item'), m.name, '+1'))]);
  }

  // ---------- 베타 찻집 ----------
  // [이름, 바라는 말, 조건, 단골이 된 뒤의 이야기]
  const G = f => Genes.traits(f), GUEST = [
    ['은퇴한 선장', '바다처럼 푸른 베타를 보며 차를 마시고 싶구나.', f => See.clear(f, 'cb', 'blue') || See.clear(f, 'cf', 'blue'), '젊은 날 건너온 바다가 이 작은 어항에 다 들어 있구먼. 이제 그립지 않네.', '몸이나 지느러미가 파란'],
    ['무용수', '치맛자락처럼 길고 풍성한 꼬리를 보고 싶어요.', f => ['veil', 'half', 'rose', 'sun'].includes(G(f).tail), '저 돌아서는 모습을 보고 새 춤을 지었어요. 이름은 물빛 왈츠예요.', '베일테일, 하프문, 하프선, 로즈테일'],
    ['대장장이', '작아도 다부진 녀석이 좋지. 짧은 꼬리 없나?', f => ['plakat', 'hmpk'].includes(G(f).tail), '힘찬 녀석을 보고 나면 망치질이 가벼워진다니까.', '플라캇'],
    ['꼬마 공주 놀이 단장', '왕관 쓴 물고기가 진짜 있다면서요?', f => G(f).tail === 'crown', '제 왕국의 임금님으로 모시기로 했어요. 세금은 물벼룩이에요.', '크라운테일'],
    ['숯 굽는 할머니', '밤처럼 까만 아이가 보고 싶네.', f => See.main(f, 'cb') === 'black', '까만 것도 저리 깊으면 빛이 나는 법이야.', '몸이 검은'],
    ['결혼을 앞둔 두 사람', '새하얀 베타를 보면 오래 행복하대요.', f => See.main(f, 'cb') === 'white' && See.clear(f, 'cb', 'white'), '결혼식 날 식탁마다 흰 꽃과 작은 유리잔을 두기로 했어요. 그날 본 지느러미처럼요.', '몸이 하얀'],
    ['감귤밭 주인', '우리 밭 귤 같은 빛깔이 있을까요?', f => ['cb', 'cf'].some(k => See.clear(f, k, 'orange') || See.clear(f, k, 'yellow')), '올해 첫 귤 상자에 베타 그림을 붙였더니 다 팔렸어요!', '몸이나 지느러미가 주황이나 노랑인'],
    ['그림책 작가', '색이 이리저리 섞인 아이를 그리고 싶어요.', f => ['marble', 'koi'].includes(G(f).pat), '새 책의 주인공이 정해졌어요. 날마다 무늬가 바뀌는 물고기 이야기예요.', '마블이나 코이 무늬'],
    ['별 보는 소년', '밤하늘을 닮은 무늬가 있다고 들었어요.', f => ['star', 'dragon'].includes(G(f).pat), '별자리 하나에 이름을 붙였어요. 베타자리예요.', '갤럭시나 드래곤 무늬'],
    ['시계방 주인', '구리처럼 은은하게 빛나는 것에 약하답니다.', f => G(f).met === 'm' && G(f).si > 0 && Genes.metalOf(G(f).pig) === '코퍼', '저 빛깔로 시계 바늘을 만들었어요. 시간이 천천히 가는 것 같아요.', '코퍼 광택'],
    ['낮잠 자는 화가', '느긋한 아이 곁에서 쉬고 싶네.', f => f.temper === 'calm' || f.temper === 'shy', '좋은 그림은 좋은 낮잠에서 나온다네.', '느긋하거나 새침한 성격'],
    ['탐험가', '겁 없는 녀석과 모험 이야기를 나누고 싶군!', f => ['brave', 'curious', 'glut'].includes(f.temper), '다음 탐험의 깃발에 이 녀석을 그려 넣겠네!', '용감하거나 호기심 많거나 먹보인 성격']];
  // 손님이 보고 싶은 모습 [형질 자리, 모습]. 'mood'는 성격
  const LIKE = [[['cb', 'blue'], ['cf', 'blue']], [['tail', 'veil'], ['tail', 'half'], ['tail', 'sun'], ['tail', 'rose']], [['tail', 'plakat'], ['tail', 'hmpk']], [['tail', 'crown'], ['tail', 'comb']], [['cb', 'black']], [['cb', 'white']], [['cb', 'orange'], ['cb', 'yellow'], ['cf', 'orange'], ['cf', 'yellow']], [['pat', 'marble'], ['pat', 'koi']], [['pat', 'star'], ['pat', 'dragon']], [['met', 'm']], [['mood', 'calm'], ['mood', 'shy']], [['mood', 'brave'], ['mood', 'curious'], ['mood', 'glut']]];
  const like = (n, one) => el('div', { class: 'traits likes', role: 'group', 'aria-label': '보고 싶은 베타: ' + GUEST[n][4] }, LIKE[n].slice(0, one ? 1 : 9).map(([k, v]) => k === 'mood' ? el('b', { class: 'moodchip' }, Core.TEMPERS[v]) : Easy.chip(k, v)));
  const regs = () => T().regs = T().regs || {}, today = () => { const left = GUEST.map((_, i) => i).filter(i => !regs()[i]), L = left.length ? left : GUEST.map((_, i) => i); return L[(S().day * 7 + 3) % L.length]; };
  const guestNow = () => { const s = S(); if (!s.today.guest) s.today.guest = 1 + today(); return s.today.guest - 1; };
  function tea() {
    const s = S(), n = guestNow(), q = GUEST[n], met = Object.keys(regs()).length, done = s.today.tea, p = sheet('베타 찻집', [el('div', { class: 'note goalbox' }, el('b', {}, q[0]), done ? el('p', {}, '차 잘 마셨어요. 내일은 다른 손님이 와요') : [el('p', {}, `"${q[1]}"`), like(n)]),
      done ? null : btn('베타와 함께 손님 맞기', () => World.pickFish('누구와 함께 갈까요', s.fish.filter(f => !Health.sick(f)).sort((a, b) => !!q[2](b) - !!q[2](a)), f => { p.close(); serve(n, f); }, f => q[2](f) ? el('span', { class: 'tier t2' }, '찾는 아이') : Core.TEMPERS[f.temper]), 'wide'), el('button', { type: 'button', class: 'btn sub wide', 'aria-label': `단골 수첩 · ${met} / ${GUEST.length}`, onclick: () => { Sound.tap(); notes(); } }, el('span', { class: 'tell' }, pict('book'), `단골 ${met}/${GUEST.length}`))], { ic: 'tea' }); Sound.hold('shop', p.el); BookArt.watch(p.box);
  }
  function serve(n, f) {
    const s = S(), q = GUEST[n], hit = q[2](f), fresh = hit && !regs()[n]; s.today.tea = 1; Core.love(f, 2); let coin = 15; if (fresh) { regs()[n] = { day: s.day, f: f.id }; coin = 80; setTimeout(() => Diary.find(1, '새 단골이 찻잔 밑에 두고 간'), 900); } s.coin += coin; let deco = null; const all = Object.keys(regs()).length === GUEST.length; if (fresh && all) { deco = DECOR.find(d => d.id === 'pavilion') || DECOR.find(d => d.craft); if (deco) s.decor[deco.id] = (s.decor[deco.id] || 0) + 1; }
    Core.save(); Sound.clink(); setTimeout(hit ? Sound.good : Sound.love, 420);
    const z = sheet(fresh ? '새 단골이 생겼어요' : hit ? '단골손님이 다녀갔어요' : '손님이 다녀갔어요', [el('div', { class: 'tank' }, View.picture(f, 330, innerHeight < 640 ? 140 : 210)), el('p', { class: 'center' }, hit ? `"${q[3]}"` : '"곱네요. 다음에는 이런 아이도 보고 싶어요."'), hit ? null : like(n), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${coin}`), fresh ? Easy.loot('book', '단골', `${Object.keys(regs()).length}/${GUEST.length}`, 1) : null, deco ? Easy.loot(Easy.decor(deco.id, 60), deco.name, '+1', 2) : null)], { onclose: () => World.ui() }); Sound.hold('shop', z.el); BookArt.watch(z.box);
  }
  function notes() {
    const p = sheet('단골 수첩', el('div', { class: 'tiles c3 regs' }, GUEST.map((q, i) => { const r = regs()[i], f = r && Core.byId(r.f); return el('button', { type: 'button', class: 'tile' + (r ? '' : ' yet'), 'aria-label': r ? `${q[0]}. ${q[3]}` : `아직 만나지 못한 손님. ${q[4]}`, onclick: () => { Sound.tap(); toast(r ? `${q[0]}: "${q[3]}"` : `${q[4]} 베타를 보고 싶어 해요`, 4200); } }, f ? el('div', { class: 'tank' }, View.picture(f, 96, 71)) : like(i, 1), el('span', { class: 'nm' }, r ? q[0] : '?')); })), { full: true, ic: 'book' }); BookArt.watch(p.box);
  }
  const dot1 = () => has('tea') && !S().today.tea;
  // 지금 바로 세울 수 있는 것
  const canBuild = () => { const s = S(); return s.day < 7 ? null : PLAN.find(x => !has(x.id) && s.coin >= x.cost && !lack(x).length); };
  return { PLAN, GUEST, canBuild, thumb, has, draw, open, empty, wish, tea, waiting: dot1, ART };
})();
