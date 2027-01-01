// 셋째 해 이야기: 연못 꼬마네 옛 연못. 말라 버린 연못에 물길을 트고 풀과 돌을 놓으면, 놓은 것에 맞는 물가 손님이 날마다 다르게 찾아온다
// 손님은 "찰칵" 사진으로 모은다. 여러 손님이 살 만해지면 야생 베타가 스스로 돌아와 거품집을 짓는다. 집에서 키운 베타는 풀어놓지 않는다(야생과 섞이면 야생이 사라진다)
// S.marsh = { day: 물이 들어온 날, own: { grass: 1 }, on: ['grass'], pic: { strider: 별 1~3 }, g: { d: 날, day: [손님], night: [손님], shot: { id: 찍은 횟수 } }, fresh: 새 손님이 온 날, fish: 야생 베타, step: 0~3, at: 그 걸음의 날, gift: 받은 단계 }
const Marsh = (() => {
  const S = () => Core.S, M = () => S().marsh, YEAR = 3, FILM = 3;
  const KIT = [
    { id: 'grass', name: '물가 풀', art: 'bush', mats: { straw: 3 }, coin: 60 },
    { id: 'float', name: '개구리밥', art: 'duckweed', mats: { weed: 3 }, coin: 80 },
    { id: 'rock', name: '이끼 바위', art: 'boulder', mats: { stone: 3 }, coin: 100 },
    { id: 'weed', name: '물풀', art: 'hornwort', mats: { weed: 4 }, coin: 120 },
    { id: 'leaf', name: '마른 잎', art: 'leafpile', mats: { almond: 3 }, coin: 140 },
    { id: 'shrub', name: '덤불', art: 'fern', mats: { straw: 3, wood: 1 }, coin: 160 },
    { id: 'log', name: '유목', art: 'wood', mats: { wood: 4 }, coin: 180 },
    { id: 'lily', name: '수련', art: 'l2', mats: { weed: 3, shell: 2 }, coin: 220 }];
  // need: 놓여 있어야 하는 것, sea: 오는 계절, t: d 낮 n 밤, after: 먼저 찍어야 하는 손님. act: 사진 찍기 좋은 순간의 몸짓, v: 움직이는 빠르기
  const LIFE = [
    { id: 'strider', name: '소금쟁이', need: [], sea: [0, 1, 2], t: 'd', act: 'hop', v: .7, text: '긴 다리로 물 위를 미끄러져요.' },
    { id: 'treefrog', name: '청개구리', need: ['grass'], sea: [0, 1, 2], t: 'dn', act: 'puff', v: .55, text: '풀잎에 앉아 볼을 부풀려요.' },
    { id: 'tadpole', name: '올챙이', need: ['float'], sea: [0, 1], t: 'd', act: 'turn', v: .8, text: '개구리밥 그늘에 무리 지어 숨어요.' },
    { id: 'crab', name: '게', need: ['rock'], t: 'dn', act: 'puff', v: .9, text: '바위 틈에서 집게를 번쩍 들어요.' },
    { id: 'snail', name: '우렁이', need: ['weed'], t: 'dn', act: 'puff', v: .3, text: '물풀을 따라 느릿느릿 기어가요.' },
    { id: 'ricefish', name: '송사리', need: ['weed'], t: 'd', act: 'turn', v: 1.1, text: '물풀 사이를 떼 지어 다녀요.' },
    { id: 'daphnia', name: '물벼룩', need: ['leaf'], sea: [0, 1, 2], t: 'd', act: 'hop', v: .9, text: '콕콕 튀어 다녀요. 치어에게 좋은 먹이예요.' },
    { id: 'shrimp', name: '새우', need: ['leaf'], t: 'dn', act: 'dash', v: 1, text: '마른 잎 밑에서 쉬다가 톡 튀어요.' },
    { id: 'sparrow', name: '참새', need: ['shrub'], t: 'd', act: 'hop', v: 1.1, text: '덤불에 숨어 물을 마시러 내려와요.' },
    { id: 'dragonfly', name: '고추잠자리', need: ['grass'], sea: [1, 2], t: 'd', act: 'still', v: 1.5, text: '풀 끝에 앉았다가 금세 날아올라요.' },
    { id: 'bfly', name: '노랑나비', need: ['lily'], sea: [0, 1], t: 'd', act: 'still', v: 1.2, text: '수련 위를 팔랑팔랑 맴돌아요.' },
    { id: 'duck', name: '오리', need: ['grass', 'float'], t: 'd', act: 'dip', v: .8, text: '개구리밥을 훑어 먹고 물구나무를 서요.' },
    { id: 'frog', name: '큰 개구리', need: ['float', 'log'], sea: [0, 1, 2], t: 'dn', act: 'hop', v: .7, text: '유목 위에 가만히 앉아 기다려요.' },
    { id: 'squirrel', name: '다람쥐', need: ['shrub', 'log'], sea: [2], t: 'd', act: 'hop', v: 1.3, text: '유목을 타고 와서 열매를 숨겨요.' },
    { id: 'raccoon', name: '너구리', need: ['shrub', 'rock'], t: 'n', act: 'dip', v: .7, text: '밤이면 물가 바위 틈을 더듬어요.' },
    { id: 'firefly', name: '반딧불이', need: ['grass', 'weed'], sea: [1], t: 'n', after: 'snail', act: 'glow', v: .9, text: '애벌레 때는 물속에서 우렁이를 먹고 자라요.' },
    { id: 'duckling', name: '새끼 오리', need: ['grass', 'float', 'shrub'], sea: [0, 1], t: 'd', after: 'duck', act: 'hop', v: 1.2, text: '덤불 속 둥지에서 나와 처음 헤엄쳐요.' },
    { id: 'heron', name: '왜가리', need: ['rock', 'weed'], t: 'd', after: 'ricefish', act: 'dip', v: .45, text: '물고기가 많아졌다는 뜻이에요. 한참 서 있다가 콕 찍어요.' },
    { id: 'snakehead', name: '가물치', need: ['weed', 'log', 'float'], t: 'dn', after: 'ricefish', act: 'dash', v: 1.3, text: '수면에 올라와 숨을 쉬는 큰 물고기예요.' },
    { id: 'minnow', name: '빙어', need: ['rock', 'weed'], sea: [3], t: 'd', act: 'turn', v: 1.3, text: '찬물을 좋아해서 겨울에만 얕은 물로 올라와요.' },
    { id: 'betta', name: '야생 베타', need: ['grass', 'float', 'leaf'], t: 'dn', many: 10, act: 'flare', v: 1, text: '얕고 풀이 우거진 고요한 물을 좋아해요.' }];
  // 명장면: 둘이 함께 온 날에만 찍는다. 손님을 거의 모은 뒤에도 날마다 들여다볼 까닭
  const DUO = [
    { id: 'x1', name: '개구리 합창', two: ['frog', 'treefrog'] }, { id: 'x2', name: '첫 나들이', two: ['duck', 'duckling'] }, { id: 'x3', name: '숨죽인 왜가리', two: ['heron', 'ricefish'] },
    { id: 'x4', name: '밤손님', two: ['raccoon', 'crab'] }, { id: 'x5', name: '잎 밑의 이웃', two: ['betta', 'shrimp'] }, { id: 'x6', name: '물 마시는 시간', two: ['sparrow', 'squirrel'] }];
  const ROOM = [[0, 3], [4, 4], [8, 5], [13, 6]], of = id => LIFE.find(c => c.id === id) || DUO.find(c => c.id === id), kit = id => KIT.find(k => k.id === id);

  // ---------- 규칙 ----------
  const due = () => Core.year() >= YEAR && S().act >= 4, wet = () => !!M() && !!M().day, pics = () => LIFE.filter(c => M().pic[c.id]).length, stars = () => Object.values(M().pic).reduce((a, b) => a + b, 0);
  const room = () => ROOM.filter(r => pics() >= r[0]).at(-1)[1], next = () => ROOM.find(r => r[0] > pics()), night = () => peek ?? S().slot === 3; let peek = null;   // peek: 연못 창에서 고른 낮이나 밤. 다른 일로 시간을 보내지 않아도 둘 다 볼 수 있다
  function begin() { if (M() || !due()) return false; S().marsh = { day: 0, own: {}, on: [], pic: {}, g: null, fresh: 0, fish: null, step: 0, at: 0 }; Core.save(); return true; }
  function flood() { const m = M(); if (!m || m.day) return false; m.day = S().day; m.own.grass = 1; m.g = { d: S().day, day: [Core.season() === 3 ? 'duck' : 'strider'], night: [], shot: {} };   /* 소금쟁이는 겨울잠을 잔다. 겨울에는 오리가 먼저 온다 */ Core.save(); return true; }
  const lack = k => Object.entries(k.mats).filter(([i, n]) => (S().mats[i] || 0) < n), can = k => S().coin >= k.coin && !lack(k).length;
  const buyable = () => KIT.some(k => !M().own[k.id] && can(k));
  function make(id) { const k = kit(id), m = M(); if (m.own[id] || !can(k)) return false; S().coin -= k.coin; for (const [i, n] of Object.entries(k.mats)) Core.give(i, -n); m.own[id] = 1; Core.save(); return true; }
  // 지금 놓인 것과 계절, 때에 맞아 올 수 있는 손님
  const fits = (c, t, on = M().on) => c.need.every(k => on.includes(k)) && (!c.sea || c.sea.includes(Core.season())) && (!t || c.t.includes(t)) && (!c.after || !!M().pic[c.after]) && pics() >= (c.many || 0);
  const pull = (L, R) => L.splice(R() * L.length | 0, 1)[0];
  function guests(R = Math.random) {
    const m = M(), s = S(); if (m.g && m.g.d === s.day) return m.g; const g = { d: s.day, day: [], night: [], shot: {} };
    let wait = s.day - m.fresh, one = 0; for (const t of ['d', 'n']) {
      const can = LIFE.filter(c => fits(c, t) && !g.day.includes(c.id)), fresh = can.filter(c => !m.pic[c.id]), old = can.filter(c => m.pic[c.id]), out = t === 'd' ? g.day : g.night, n = Math.min(4, (t === 'd' ? 2 : 1) + Math.floor(pics() / 7));
      if (fresh.length && !one && (pics() < 8 || wait > 1 || R() < .6)) { out.push(pull(fresh, R).id); one = 1; }              // 여덟을 만날 때까지는 날마다, 그 뒤로는 적어도 이틀에 하나. 하루에 하나까지
      const duo = DUO.filter(x => !m.pic[x.id] && x.two.every(id => old.some(c => c.id === id))); if (duo.length && R() < .5) for (const id of pull(duo, R).two) { out.push(id); old.splice(old.findIndex(c => c.id === id), 1); }
      while (out.length < n && old.length) out.push(pull(old, R).id);
    }
    m.g = g; Core.save(); return g;
  }
  // 놓기와 거두기. 거두어도 잃지 않는다. 새로 놓은 것이 반가운 손님을 이틀에 한 번은 바로 부른다
  function set(id, R = Math.random) {
    const m = M(), i = m.on.indexOf(id); if (i >= 0) { m.on.splice(i, 1); Core.save(); return { off: 1 }; } if (!m.own[id] || m.on.length >= room()) return null; m.on.push(id);
    const g = guests(R), t = night() ? 'n' : 'd', L = LIFE.filter(c => c.need.includes(id) && fits(c, t) && !m.pic[c.id] && !g.day.includes(c.id) && !g.night.includes(c.id)); let who = null; if (L.length && S().day - (m.quick || 0) >= 2) { who = pull(L, R).id; g[night() ? 'night' : 'day'].push(who); m.quick = S().day; } Core.save(); return { who };
  }
  const here = () => guests()[night() ? 'night' : 'day'], scenes = () => DUO.filter(x => x.two.every(id => here().includes(id) && M().pic[id])), left = id => FILM - (guests().shot[id] || 0);
  const news1 = t => { const L = guests()[t]; return [...L, ...DUO.filter(x => x.two.every(id => L.includes(id) && M().pic[id])).map(x => x.id)].find(id => !M().pic[id] && left(id) > 0); }, fresh = () => wet() ? news1('day') || news1('night') : null;
  // 사진 한 장. 처음이면 상을 받고, 별이 늘 때마다 조금 더. 그날 처음 찍은 손님은 작은 것을 두고 간다
  const DROP = ['weed', 'stone', 'shell', 'straw', 'wood', 'almond'];
  function shot(id, n, R = Math.random) {
    const m = M(), s = S(), g = guests(R); if (left(id) < 1) return null; const was = m.pic[id] || 0, r = { stars: n, was, coin: 0, item: null, open: 0 }; if (!g.shot[id]) { r.item = DROP[R() * DROP.length | 0]; Core.give(r.item, 1); } g.shot[id] = (g.shot[id] || 0) + 1; if (n <= 0) { Core.save(); return r; }
    const cap = room(); if (!was) { r.coin += 30; s.vital += 2; m.fresh = s.day; } r.coin += Math.max(0, n - was) * 10; m.pic[id] = Math.max(was, n); s.coin += r.coin; if (room() > cap) r.open = room(); if (!was && !/^x/.test(id) && pics() === LIFE.length) { r.all = 1; s.coin += 800; s.invites++; } if (id === 'betta' && !m.step) { m.step = 1; m.at = s.day; } Core.save(); return r;
  }
  // 야생 베타 이야기: 만난 지 나흘 뒤 거품집, 그 닷새 뒤 새끼들. 놓은 것을 바꿔도 되돌아가지 않는다
  const news = () => { const m = M(); return !wet() ? 0 : m.step === 1 && S().day >= m.at + 4 ? 2 : m.step === 2 && S().day >= m.at + 5 ? 3 : 0; };
  function tell() { const n = news(), m = M(), s = S(); if (!n) return 0; m.step = n; m.at = s.day; if (n === 3) { s.coin += 500; s.vital += 20; s.invites++; s.friend.guest3 = (s.friend.guest3 || 0) + 5; } Core.save(); return n; }
  const PRIZE = [[20, 150], [40, 250], [60, 400], [LIFE.length * 3 + DUO.length * 3, 800]], prize = () => { const m = M(), p = PRIZE[m.gift || 0]; if (!p || stars() < p[0]) return 0; m.gift = (m.gift || 0) + 1; S().coin += p[1]; Core.save(); return p[1]; };
  let kept = null;                                               // 옛 연못의 야생 베타는 진짜 야생 종 스플렌덴스
  const wild = () => { const m = M(); if (!m.fish || !m.fish.kin) { m.fish = Core.slim(Core.wildKin('sp', 'm')); Core.save(); } return kept && kept.of === m.fish && kept.on === S().day ? kept : kept = Object.assign(Core.dress({ ...m.fish }, { x: m.fish.x, temper: 'calm' }), { of: m.fish, on: S().day }); };   // 날이 바뀌면 다시 만든다. 어제 것을 쓰면 돌보지 않은 베타처럼 빛깔이 바랜다

  // ---------- 그림 ----------
  const W = 360, ims = {}; let base = null;
  function image(n) { const m = /^(.*\/)?(.*)$/.exec(n), k = `${m[1] || ''}${View.style}-${m[2]}`; if (ims[k]) return ims[k]; const i = ims[k] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); }; i.onerror = () => setTimeout(() => delete ims[k], 9000); i.src = `art/flow/${k}.webp`; return i; }
  const line = H => Math.round(H * .47), D = 2;
  // 뒤의 풍경 한 장: 위는 둑과 하늘, 아래는 물속. 여름과 가을에는 꽃나무의 색을 계절에 맞추고, 겨울에는 같은 자리에서 그린 눈 풍경(field-ice의 셋째 칸)을 쓴다
  function back(H) {
    const q = Core.season(), key = [View.style, H, q].join(); if (base && base.key === key) return base; const snow = q === 3, a = image(snow ? 'field-ice' : 'field3'), b = image('water-field'); if (!a.ok || !b.ok) return null; const wl = line(H), mk = (h, f) => { const c = document.createElement('canvas'); c.width = W * D; c.height = h * D; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; f(g, c); return c; };
    const top = mk(wl, (g, c) => { const h = 780 * c.height / c.width; g.drawImage(a, snow ? 1560 : 0, 1095 - h, 780, h, 0, 0, c.width, c.height); if (!q || snow) return; const n = Math.round(c.height * .93), d = g.getImageData(0, 0, Math.round(c.width * .46), n), p = d.data, B0 = 10, cw = Math.ceil(d.width / B0), near = new Float32Array(cw * Math.ceil(d.height / B0)), ss = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; for (let i = 0; i < p.length; i += 4) if (p[i] > p[i + 1] + 14 && p[i + 2] > p[i + 1] - 12) near[(i / 4 / d.width / B0 | 0) * cw + (i / 4 % d.width / B0 | 0)] += .01;
      const ch = near.length / cw, cell = (x, y) => near[Math.max(0, Math.min(ch - 1, y)) * cw + Math.max(0, Math.min(cw - 1, x))], thick = i => { const x = i / 4 % d.width / B0 - .5, y = (i / 4 / d.width | 0) / B0 - .5, X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y; return (cell(X, Y) * (1 - u) + cell(X + 1, Y) * u) * (1 - v) + (cell(X, Y + 1) * (1 - u) + cell(X + 1, Y + 1) * u) * v; };
      // 분홍 물감을 그 짙기만큼 빼고 잎 물감을 넣는다. 한 색으로 칠하지 않아 붓 자국과 옅은 끝이 그대로 남는다
      const [ar, ag, ab, wr, wg, wb] = q === 1 ? [-2.4, -.35, -2.7, -34, -6, -48] : [-.45, -1.05, -3.4, -2, -26, -60];
      for (let i = 0; i < p.length; i += 4) { const r = p[i], G = p[i + 1], B = p[i + 2], l = (r + G + B) / 3, T = thick(i), m = Math.max(Math.max(0, Math.min(45, (r + B) / 2 - G - 1.5)), Math.max(0, Math.min(60, r - G - 9)) * .5 * ss(T, .02, .1)) * ss(l, 60, 110), k = l > 110 ? ss(T, .15, .5) * ss(r - G, -4, 4) * ss(B, 120, 190) : 0; if (m || k) { p[i] = r + m * ar + k * wr; p[i + 1] = G + m * ag + k * wg; p[i + 2] = B + m * ab + k * wb; } } g.putImageData(d, 0, 0); g.globalCompositeOperation = 'soft-light'; g.fillStyle = ['', 'rgba(120,190,90,.25)', 'rgba(232,140,40,.5)'][q]; g.fillRect(0, 0, c.width, c.height);
      if (q === 2) { const y0 = Math.round(c.height * .35), e = g.getImageData(0, y0, c.width, c.height - y0), o = e.data; for (let i = 0; i < o.length; i += 4) { const k = ss(o[i + 1] - o[i + 2], 22, 60) * ss(o[i + 1] - o[i], -14, 10); if (k) { o[i] += k * 34; o[i + 1] -= k * 6; o[i + 2] -= k * 18; } } g.putImageData(e, 0, y0); }   /* 가을 논은 누렇게 익는다 */ });
    const deep = mk(H - wl, (g, c) => { const h = Math.min(1500, 1521 * c.height / c.width); g.drawImage(b, 0, 1940 - h, 1521, h, 0, 0, c.width, c.height); if (snow) { g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(96,150,186,.42)'; g.fillRect(0, 0, c.width, c.height * .8); } });
    const mud = mk(H - wl, (g, c) => { g.drawImage(deep, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = '#9a7448'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d9b98c'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(84,56,30,.5)'; g.lineWidth = 3; for (let i = 0; i < 13; i++) { let x = i * 61 % c.width, y = c.height * (.12 + i * .37 % .8); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 16 + (i * 7 + j * 13) % 22; y += (i + j) % 2 ? 9 : -8; g.lineTo(x, y); } g.stroke(); } });
    return base = { key, top, deep, mud };
  }
  // 놓인 것의 자리 [가로, 물낯이나 바닥에서의 높이, 크기, 바닥에 붙임]
  const SPOT = { grass: [[30, 'w', 1, 84], [334, 'w', 1, 62]], float: [[112, 'w', 7, 66], [236, 'w', 8, 58], [172, 'w', 5, 46]], rock: [[288, 'w', 5, 88], [306, 'f', -6, 82]], weed: [[74, 'f', -24, 96], [262, 'f', -20, 78]], leaf: [[150, 'f', -6, 118], [226, 'f', 0, 70]], shrub: [[338, 'w', -18, 84]], log: [[196, 'w', 44, 96]], lily: [[62, 'w', 12, 64], [186, 'w', 12, 54]] };
  const FRONT = ['float', 'lily'], COLD = { bush: 'frostbush', fern: 'frostfern', l2: 'frostlily' }, put = (g, art, x, y, n, foot, o = {}) => { g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); if (o.turn) g.rotate(o.turn); if (o.sx) g.scale(o.sx, o.sy || o.sx); Pics.draw(g, art, n, { foot }); g.restore(); };
  function kits(g, H, on, front, t = 0) { const wl = line(H); for (const k of KIT) if (on.includes(k.id) && FRONT.includes(k.id) === !!front) SPOT[k.id].forEach(([x, from, dy, n], i) => put(g, Core.season() === 3 && COLD[k.art] || k.art, x, (from === 'w' ? wl : H) + dy + (front ? Math.sin(t * 1.1 + i * 2) * 1.6 : 0), n, front ? 0 : 1, { flip: i % 2 })); }
  // 손님의 자리: [가로, 물낯(w)이나 바닥(f)에서의 높이, 크기, 좌우로 다니는 폭]
  const PLACE = { strider: [146, 'w', 3, 44, 60], treefrog: [44, 'w', -22, 40, 3], tadpole: [226, 'w', 44, 44, 22], crab: [250, 'f', -34, 44, 22], snail: [84, 'f', -34, 38, 9], ricefish: [250, 'w', 98, 50, 40], daphnia: [318, 'w', 62, 36, 14], shrimp: [176, 'f', -64, 48, 22], sparrow: [322, 'w', -62, 42, 8], dragonfly: [66, 'w', -84, 50, 28], bfly: [176, 'w', -46, 36, 34], duck: [244, 'w', -18, 68, 10], frog: [196, 'w', -28, 50, 3], squirrel: [290, 'w', -40, 52, 8], raccoon: [296, 'w', -48, 78, 9], firefly: [130, 'w', -64, 32, 70], duckling: [110, 'w', -10, 40, 22], heron: [124, 'w', -66, 118, 2], snakehead: [226, 'w', 162, 136, 56], minnow: [250, 'w', 62, 58, 30], betta: [120, 'w', 98, 84, 28] };   // 함께 올 수 있는 손님끼리 겹쳐 가리지 않는 자리
  const SHOAL = [[0, 0, .62], [-.52, -.24, .46], [.5, -.3, .42], [-.34, .3, .48], [.52, .24, .44]];   // 떼 지어 다니는 물고기
  const SWIM = ['tadpole', 'ricefish', 'minnow', 'snakehead', 'shrimp'];
  // 손님 하나. k는 좋은 순간의 세기(0~1)
  function animal(g, id, x, y, n, dir, t, k = 0, act = '') {
    const s = Math.sin(t * 9); g.save(); g.translate(x, y); if (act === 'hop') g.translate(0, -n * .45 * k); if (dir < 0) g.scale(-1, 1); if (act === 'dip') g.rotate(k * .62); if (act === 'puff') g.scale(1 + k * .22, 1 + k * .16); if (act === 'turn') g.scale(Math.cos(k * Math.PI * .45), 1); if (act === 'dash') g.rotate(-k * .3);
    if (id === 'firefly') { const a = g.globalAlpha, R = n * (.6 + k * .9), q = g.createRadialGradient(0, n * .2, 0, 0, n * .2, R); q.addColorStop(0, `rgba(255,240,130,${.35 + k * .6})`); q.addColorStop(1, 'rgba(255,240,130,0)'); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2.4); g.globalAlpha = a; }
    if (id === 'betta') { const f = wild(), w = Math.round(n * 1.25), h = Math.round(w * .75), im = View.snap(f, 150, 112, { flare: k > .4 ? 1 : .5 }); g.imageSmoothingEnabled = true; g.drawImage(im, -w / 2, -h / 2, w, h); }
    else if (id === 'ricefish' || id === 'minnow') SHOAL.forEach(([x, y, k], i) => { g.save(); g.translate((x + Math.sin(t * .9 + i * 2) * .05) * n, (y + Math.cos(t * 1.1 + i * 1.7) * .04) * n); Pics.wave(g, id, n * k, t * 8 + i * 1.3, .05); g.restore(); });
    else if (SWIM.includes(id) && id !== 'shrimp' && id !== 'tadpole') Pics.wave(g, id, n, t * 8, .05);
    else if (id === 'bfly' || id === 'dragonfly') { g.scale(id === 'bfly' ? .55 + Math.abs(s) * .45 : 1, id === 'bfly' ? 1 : .9 + Math.abs(Math.sin(t * 22)) * .1); Pics.draw(g, id, n); }
    else if (id === 'duck' || id === 'duckling') { g.beginPath(); g.rect(-n, -n, n * 2, n * (id === 'duck' ? 1.3 : 1.36)); g.clip(); Pics.draw(g, id, n); }
    else if (id === 'heron' || id === 'raccoon' || id === 'frog') critter(g, id, n); else Pics.draw(g, id === 'sparrow' && k > .3 ? 'sparrowfly' : id, n);
    g.restore();
  }
  // 반딧불이가 온 밤에는 풀숲 여기저기에서 작은 빛이 깜빡인다
  function lights(g, w, y0, y1, t, n = 16, r = 12) { for (let i = 0; i < n; i++) { const k = .2 + .8 * Math.max(0, Math.sin(t * (.7 + i % 4 * .13) + i * 2.4)), x = w * ((i * .381 + .06) % 1) + Math.sin(t * .4 + i * 1.9) * 12, y = y0 + (y1 - y0) * ((i * .617 + .1) % 1) + Math.cos(t * .5 + i) * 7; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,250,190,${k * .95})`); q.addColorStop(.25, `rgba(240,240,110,${k * .6})`); q.addColorStop(1, 'rgba(220,240,110,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = `rgba(255,255,205,${k})`; g.beginPath(); g.arc(x, y, r * .14, 0, 7); g.fill(); } }
  // 큰 그림 파일이 따로 있는 셋(왜가리, 너구리, 큰 개구리)
  function critter(g, id, n) { const i = image('critters/' + id); if (!i.ok) { Scenes.miss++; return; } g.imageSmoothingEnabled = true; g.drawImage(i, -n / 2, -n / 2, n, n); }
  const WINTER = { ricefish: [246, 'f', -96, 50, 26] }, at = id => Core.season() === 3 && WINTER[id] || PLACE[id];   // 송사리는 겨울에 바닥 가까이 모여 지낸다
  const tall = (H, id) => { const [, from, dy] = at(id), k = Math.min(1, (H - line(H)) / 300); return from === 'w' ? line(H) + (dy > 0 ? dy * k : dy) : H + dy * Math.max(.7, k); };   // 낮은 화면에서는 물이 얕으니 깊이도 그만큼 줄인다
  const spotOf = (id, H, t) => { const [x, , , n, w] = at(id), c = of(id), a = t * c.v * .6 + id.length * 1.7; return { x: x + Math.sin(a) * w, y: tall(H, id) + Math.sin(a * 2.3) * (w > 20 ? 5 : 1), n, dir: Math.cos(a) >= 0 ? 1 : -1 }; };
  // 연못 전체. level은 물이 찬 정도(0~1), L은 손님
  let foggy = null;   // 배경이 오기 전의 흐린 연못. 온 뒤 서서히 걷힌다
  function paint(g, H, t, { level = 1, L = [], on = [], hide = null } = {}) {
    const wl = line(H), b = back(H); if (!b) { g.fillStyle = '#cfe0d2'; g.fillRect(0, 0, W, H); const q = Core.season(), z = Scenes.tiny(q === 3 ? 'field3-ice' : 'field3'); if (z) { const s = z.height / 1688, n = 780 * wl / W; Scenes.mist(g, 'water-field', 0, wl, W, H - wl); g.drawImage(z, 0, (1095 - n) * s, z.width, n * s, 0, 0, W, wl); if (level < 1) { g.save(); g.globalAlpha = .8 * (1 - level); g.globalCompositeOperation = 'color'; g.fillStyle = '#a8814a'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d2b27c'; g.fillRect(0, 0, W, H); g.restore(); } if (!foggy || foggy.level !== level) { foggy = Scenes.ghost(g.canvas); if (foggy) foggy.level = level; } } return; }
    if (level === 1) {                                                // 물이 다 찬 뒤에는 움직이지 않는 풍경을 한 장으로 그려 두고 쓴다
      const key = [b.key, pics(), on.join(), Object.keys(ims).filter(k => ims[k].ok).length, Pics.ready(View.style)].join('|'); if (!still || still.key !== key) { const c = document.createElement('canvas'); c.width = W * D; c.height = H * D; const q = c.getContext('2d'); q.scale(D, D); ground(q, H, 0, 1, b); kits(q, H, on, false); still = { key, c }; }
      g.imageSmoothingEnabled = true; g.drawImage(still.c, 0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, wl + Math.sin(x * .05 + t * 1.6) * 1.8); g.stroke();
    } else ground(g, H, t, level, b);
    if (foggy) { Scenes.unveil(g, 'water-field', () => { g.imageSmoothingEnabled = true; g.drawImage(foggy, 0, 0, W, H); }); }
    const draw = id => { const p = spotOf(id, H, t); if (id !== hide) animal(g, id, p.x, p.y, p.n, p.dir, t, Math.max(0, Math.sin(t * .9 + id.length) - .8) * 3, of(id).act); };
    for (const id of [...L].sort((a, b) => !!(M() && M().pic[b]) - !!(M() && M().pic[a]))) if (id !== 'strider') draw(id);   /* 아직 못 찍은 손님이 다른 손님 뒤에 숨지 않게 나중에 그린다 */ if (level === 1) kits(g, H, on, true, t);
    if (M() && M().step >= 2 && level === 1) nest(g, H, t); if (L.includes('strider')) draw('strider');   // 소금쟁이는 물 위를 걷는다. 개구리밥이나 거품집 뒤로 숨지 않게
    if (night()) { g.fillStyle = 'rgba(18,26,70,.46)'; g.fillRect(0, 0, W, H); if (L.includes('firefly')) { lights(g, W, wl - 130, wl - 12, t); draw('firefly'); } } else if (S().slot === 2) { g.fillStyle = 'rgba(226,120,50,.14)'; g.fillRect(0, 0, W, H); }
  }
  const soft = (g, a, b, c) => { const q = g.createLinearGradient(0, a, 0, b); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(.6, `rgba(${c},1)`); return q; };
  let still = null; function ground(g, H, t, level, b) {
    const wl = line(H), hp = level * Math.min(1, .45 + (wet() ? pics() : 0) / 16), y = wl + (H - wl) * (1 - level); g.imageSmoothingEnabled = true;
    g.drawImage(b.mud, 0, wl, W, H - wl); if (level > 0) { g.save(); g.beginPath(); g.moveTo(0, H); g.lineTo(0, y); for (let x = 0; x <= W; x += 12) g.lineTo(x, y + Math.sin(x * .05 + t * 1.6) * 1.8); g.lineTo(W, H); g.clip(); g.drawImage(b.deep, 0, wl, W, H - wl); g.restore(); }
    g.drawImage(b.top, 0, 0, W, wl); const pond = wl * .9; if (level < 1) { g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = 1 - level; g.fillStyle = soft(g, pond, wl, '154,116,72'); g.fillRect(0, pond, W, wl - pond); g.globalCompositeOperation = 'multiply'; g.fillStyle = soft(g, pond, wl, '217,185,140'); g.fillRect(0, pond, W, wl - pond); g.globalCompositeOperation = 'source-over'; const lip = wl * .94, q = g.createLinearGradient(0, lip, 0, wl); q.addColorStop(0, 'rgba(201,171,122,0)'); q.addColorStop(1, 'rgba(201,171,122,.97)'); g.fillStyle = q; g.fillRect(0, lip, W, wl - lip); g.restore(); }   /* 마른 흙빛이 물가까지 이어진다. 두 그림이 만나는 곳에 곧은 선이 남지 않게 */
    if (hp < 1) { g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = (1 - hp) * .8; g.fillStyle = '#b39a6c'; const y0 = Core.season() === 3 ? wl : 0; g.fillRect(0, y0, W, H - y0); g.restore(); }                       // 손님이 늘수록 풀빛이 돌아온다
    if (level > 0) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x * .05 + t * 1.6) * 1.8); g.stroke(); }
  }
  // 개구리밥 옆의 거품집. 새끼가 나오면 그 아래에서 꼬물거린다
  function nest(g, H, t) { const y = line(H) + 5, r = 3.3; [[12, 0], [11, -5], [8, -10], [4, -14]].forEach(([n, dy]) => { for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(255,255,255,.86)'; g.strokeStyle = 'rgba(90,130,140,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(112 + (i - (n - 1) / 2) * 5.6, y + dy + Math.sin(t + i + dy) * .6, r, 0, 7); g.fill(); g.stroke(); } }); if (M().step >= 3) for (let i = 0; i < 12; i++) Games.drawFry(g, 84 + i * 29 % 60 + Math.sin(t * .8 + i) * 9, y + 26 + i * 17 % 44 + Math.cos(t + i * 2) * 4, 11, Math.sin(t * .4 + i) * .6, t * 12 + i, '#cdb68e'); }

  // ---------- 화면 ----------
  const pair = (x, n) => { const s = x.two.map(id => PLACE[id][3]), m = Math.max(...s); return s.map(v => n * Math.max(.45, v / m)); }, wet1 = id => id === 'betta' || SWIM.includes(id);   // 함께 찍는 둘의 크기는 실제 크기를 따른다
  const thumb = (id, n = 78, dark) => { const x = DUO.find(d => d.id === id), c = el('canvas', { width: n * 2, height: Math.round(n * 1.6), style: `width:${n}px;height:${Math.round(n * .8)}px;display:block${dark ? ';filter:brightness(0) opacity(.3)' : ''}` }); return Scenes.late(c, g => { g.scale(2, 2); const z = x ? pair(x, n * .56) : [n * .74]; (x ? x.two : [id]).forEach((k, i) => animal(g, k, n * (x ? .32 + i * .42 : .5), n * .4 + (x ? (Math.max(...z) - z[i]) / 2 : 0), z[i], x && i ? -1 : 1, 1.8)); }); };
  const kitPic = (k, n = 62) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px;display:block` }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, k.art, n * .92); });
  const rank = (n, all = 3) => el('span', { class: 'mstars', role: 'img', 'aria-label': `별 ${n} / ${all}` }, Array.from({ length: all }, (_, i) => el('i', { class: 'pict p-star' + (i < n ? '' : ' no') })));
  const kid = t => World.portrait('guest3', t);
  let view = null;                                                 // 열려 있는 연못 창
  function open() {
    if (!M() && !begin()) return; if (view && view.p.el.isConnected) return; const p = sheet('옛 연못', [], { full: true, onclose: () => { view = null; peek = null; window.place === 'village' ? World.ui(true) : Home.ui(); } }); p.el.classList.add('marsh'); Sound.hold('field', p.el);
    const box = el('div', { class: 'marshbox' }), c = el('canvas', { role: 'img', 'aria-label': '옛 연못' }), lay = el('div', { class: 'marshlay' }), foot = el('div', { class: 'marshbar' }); p.fill(box, foot); box.append(c, lay); let H = 500, at = 0; const g = c.getContext('2d'); 
    const fitH = () => { const h = Math.max(300, Math.round(W * box.clientHeight / Math.max(1, box.clientWidth))); if (h !== H || !c.width || c.width !== W * D) { v.H = H = h; c.width = W * D; c.height = H * D; } }; const v = view = { p, H, level: wet() ? 1 : 0, rise: 0, hide: null, marks: {}, draw };
    function draw() {
      lay.replaceChildren(); foot.replaceChildren(); v.marks = {}; if (!wet()) return ditch(v, lay, foot);
      S().today.marsh = 1; const q = next(), n = pics();
      const other = night() ? 'day' : 'night'; lay.append(el('button', { type: 'button', class: 'marshsky', 'aria-label': night() ? '낮 손님 보기' : '밤 손님 보기', onclick: () => { Sound.tap(); peek = !night(); draw(); } }, pict(night() ? 'noon' : 'moon'), el('b', {}, night() ? '낮 보기' : '밤 보기'), news1(other) ? el('i', { class: 'dot' }) : null));
      lay.append(el('button', { type: 'button', class: 'marshgoal', onclick: () => toast(q ? `손님 ${q[0]}가지를 찍으면 놓을 자리가 하나 늘어요` : '손님을 모두 만나 봐요'), 'aria-label': `손님 ${n} / ${q ? q[0] : LIFE.length}` }, icon('camera'), el('b', {}, `${n}/${q ? q[0] : LIFE.length}`), q ? el('small', {}, '자리 +1') : null));
      for (const id of here()) { const fresh = !M().pic[id], done = left(id) < 1, b = el('button', { type: 'button', class: 'guest' + (fresh ? ' fresh' : '') + (done ? ' done' : ''), 'aria-label': `${of(id).name} 찍기`, onclick: e => { Sound.tap(); const k = e.detail ? nearest(v, e) : id; left(k) < 1 ? toast('오늘은 다 찍었어요') : snap(k); } }, el('span', { class: 'tagm' }, id === 'betta' ? sexMark(wild()) : null, fresh ? '새 손님' : of(id).name, done ? icon('check') : null)); v.marks[id] = b; lay.append(b); spot1(id, at); }
      if (!here().length) lay.append(el('p', { class: 'marshcalm' }, night() ? '밤에 오는 손님은 아직 없어요' : '오늘은 조용해요'));
      for (const x of scenes().filter(x => left(x.id) > 0).slice(0, 1)) lay.append(el('button', { type: 'button', class: 'btn duo', onclick: () => { Sound.tap(); snap(x.id); } }, pict('star'), el('span', {}, `명장면: ${x.name}`)));
      const f = Easy.tile(el('span', { class: 'shot mini' }, thumb(Object.keys(M().pic)[0] || 'strider', 56)), '사진첩', book, { badge: `${n}/${LIFE.length}`, full: `연못 사진첩 ${n} / ${LIFE.length}`, dot: !!PRIZE[M().gift || 0] && stars() >= PRIZE[M().gift || 0][0] }), e = Easy.tile('plant', '놓기', place, { badge: `${M().on.length}/${room()}`, full: `연못에 놓기 ${M().on.length} / ${room()}`, dot: M().on.length < room() && KIT.some(k => !M().on.includes(k.id) && (M().own[k.id] || can(k))) }); foot.append(e, f);
      if (!M().on.length && !here().some(id => !M().pic[id])) Easy.poke(e.firstChild); else if (!n) { const b = v.marks[here()[0]]; if (b) { Easy.poke(b); b.classList.add('poked'); } }
      if (news()) setTimeout(() => { if (view === v && !sheets.some(s => s !== p && sheets.indexOf(s) > sheets.indexOf(p))) event(tell()); }, 700);
    }
    Games.run(c, (dt, t) => { if (sheets.at(-1) !== p) return; fitH(); if (v.rise) { v.level = Math.min(1, v.level + dt * .42); if (v.level === 1) { v.rise = 0; draw(); Sound.big(); } } g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const L = wet() && v.level === 1 ? here() : []; paint(g, H, t, { level: v.level, L, on: wet() ? M().on : [], hide: v.hide }); Weather.draw(g, W, H * .47, dt); for (const id of L) spot1(id, t); at = t; });
    function spot1(id, t) { const k = box.clientWidth / W, b = v.marks[id]; if (b) { const q = spotOf(id, H, t); b.style.transform = `translate(${Math.round(Math.max(34, Math.min(W - 34, q.x)) * k - 34)}px,${Math.round(Math.min(q.y, H - 52) * k - 34)}px)`; b.classList.toggle('low', q.y > H - 52); } }
    draw(); return p;
  }
  // 둘이 겹쳐 있으면 손가락에 더 가까운 손님
  const nearest = (v, e) => Object.entries(v.marks).map(([id, b]) => { const r = b.getBoundingClientRect(); return [id, Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)]; }).sort((a, b) => a[1] - b[1])[0][0];
  // 물길을 막은 것 다섯을 치우면 물이 들어온다
  const JUNK = [['leafpile', .2, .5, 74], ['oldnet', .5, .56, 80], ['wood', .78, .5, 78], ['leafpile', .64, .68, 66], ['oldnet', .32, .7, 72]];
  function ditch(v, lay, foot) {
    let n = 0; foot.append(el('div', { class: 'note' }, kid('"우리 연못이 말라 버렸어. 물길이 막혔나 봐. 같이 치워 줄래?"')));
    JUNK.forEach(([art, x, y, w], i) => { const b = el('button', { type: 'button', class: 'junk', 'aria-label': '막힌 것 치우기', style: `left:${x * 100}%;top:${y * 100}%;width:${w}px;height:${w}px`, onclick: () => { if (b.classList.contains('gone')) return; b.classList.add('gone'); Sound.rustle(); if (++n < JUNK.length) return; setTimeout(() => { Sound.splash(); flood(); v.rise = 1; foot.replaceChildren(el('div', { class: 'note' }, kid('"물이다! 물이 들어온다!"'))); lay.replaceChildren(); }, 500); } }, Scenes.late(el('canvas', { width: w * 2, height: w * 2 }), g => { g.scale(2, 2); g.translate(w / 2, w / 2); Pics.draw(g, art, w * .95); })); if (!i) Easy.poke(b); lay.append(b); });
  }
  // 놓기: 누르면 놓고, 다시 누르면 거둔다
  // 자리가 꽉 찼는데 아직 못 만난 손님이 있으면, 무엇을 바꾸면 되는지 알려 준다
  const swap = () => { const m = M(); if (m.on.length < room()) return null; const L = LIFE.filter(c => !m.pic[c.id] && (!c.sea || c.sea.includes(Core.season())) && (!c.after || m.pic[c.after]) && pics() >= (c.many || 0)).map(c => c.need.filter(k => !m.on.includes(k))).filter(L => L.length).sort((a, b) => a.length - b.length)[0]; return L ? kit(L[0]) : null; };
  const tip = () => { const k = swap(); return k ? `자리가 꽉 찼어요. 하나를 거두고 ${josa(k.name, '을', '를')} 놓으면 새 손님이 올지도 몰라요` : '놓은 것에 따라 다른 손님이 와요'; };
  function place() {
    const q = sheet('무엇을 놓을까요', [], { ic: 'plant', onclose: () => view && view.draw() }), draw = () => {
      const m = M(); q.fill(el('div', { class: 'row', 'aria-label': `놓은 자리 ${m.on.length} / ${room()}` }, el('span', { class: 'pips grow' }, Array.from({ length: room() }, (_, i) => el('i', { class: 'pip' + (i < m.on.length ? ' on' : '') }))), el('b', {}, `${m.on.length}/${room()}`), purse()), el('div', { class: 'tiles c3' }, KIT.map(k => { const own = m.own[k.id], on = m.on.includes(k.id), ok = own || can(k); return Easy.tile(kitPic(k), k.name, () => own ? turn(k) : buy(k, () => turn(k)), { on: own ? on : null, off: !ok, badge: on ? '✓' : own ? null : k.coin, full: `${k.name}. ${on ? '거두기' : own ? '놓기' : `${k.coin}코인`}` }); })), el('p', { class: 'muted center' }, tip()));
    };
    const turn = k => { const r = set(k.id); if (!r) return toast('자리가 꽉 찼어요. 하나를 거두고 놓아요'); r.off ? Sound.tap() : Sound.plop(); if (r.who) { q.close(); Sound.good(); toast('풀숲이 바스락! 새 손님이 왔어요', 3000); return; } if (!r.off) toast('내일 어떤 손님이 올까요'); draw(); };
    draw(); return q;
  }
  const purse = () => el('span', { class: 'sheetcoin marshcoin' }, pict('coin'), el('b', {}, S().coin.toLocaleString()), el('span', { class: 'vh' }, '코인 있음'));   function buy(k, then) {
    const s = S(), q = sheet(k.name, [purse(), el('div', { class: 'note buyplan' }, kitPic(k, 110), el('span', { class: 'price' }, `${k.coin}코인`), el('div', { class: 'stuff' }, Object.entries(k.mats).map(([i, n]) => el('span', { class: (s.mats[i] || 0) >= n ? 'ok' : '', role: 'img', 'aria-label': `${ITEMS.find(x => x.id === i).name} ${s.mats[i] || 0}/${n}` }, World.pic(i, 34, 'item'), el('b', {}, `${s.mats[i] || 0}/${n}`)))))], { foot: [btn('가져다 놓기', () => { if (!make(k.id)) return toast(s.coin < k.coin ? `코인이 ${(k.coin - s.coin).toLocaleString()}개 더 있으면 놓을 수 있어요` : '재료가 모자라요. 모험에서 주워 와요'); q.close(); Sound.build(); then(); }, can(k) ? 'wide' : 'sub wide')] });
  }

  // ---------- 찰칵 ----------
  // 물이 돌아온 연못 한 장(밤 창에 쓴다)
  const card = (w, h, tale) => Scenes.late(el('canvas', { width: w * 2, height: h * 2, style: 'width:100%;display:block;border-radius:var(--r)', role: 'img', 'aria-label': tale ? '옛 연못의 야생 베타' : '물이 돌아온 옛 연못' }), g => { const c = document.createElement('canvas'), F = 560; c.width = W * D; c.height = F * D; const q = c.getContext('2d'); q.scale(D, D); if (!back(F)) Scenes.miss++; paint(q, F, 2, { level: 1, on: M().on, L: [tale ? 'betta' : 'strider'] }); const H = W * D * h / w; g.imageSmoothingEnabled = true; g.drawImage(c, 0, line(F) * D - H * (tale ? .18 : .62), W * D, H, 0, 0, w * 2, h * 2); });
  // 손님이 화면 안을 돌아다닌다. 틀 안에 들어왔을 때, 몸짓을 하는 순간에 누르면 별 셋
  function snap(id) {
    const x = DUO.find(d => d.id === id), two = x ? x.two : [id], c0 = of(two[0]), N = 340, sc = 2, p = sheet(x ? x.name : M().pic[id] ? c0.name : '새 손님', [], { full: true, onclose: () => { view && view.draw(); } }); p.el.classList.add('marshcam');
    const c = el('canvas', { width: N * sc, height: N * sc, role: 'img', 'aria-label': '사진기 화면' }), g = c.getContext('2d'), film = el('div', { class: 'row film' }), say = el('p', { class: 'center' }, '가운데에서 반짝일 때 찰칵!'), go = btn('찰칵', () => press(), 'wide big'); const big = el('canvas', { width: W * D, height: (view ? view.H : 520) * D }), H = big.height / D, bg = big.getContext('2d'); let ready = 0, st = null, now = 0, flash = 0, held = null, born = null;
    p.fill(el('div', { class: 'finder', onpointerdown: e => { e.preventDefault(); press(); } }, c), film, say, go); const low = x && two.every(wet1), q0 = PLACE[two[low ? 1 : 0]], cx = q0[0], cy = tall(H, two[low ? 1 : 0]), z = Math.max(1.5, Math.min(3.4, 112 / q0[3])), bx = Math.max(N / 2 / z, Math.min(W - N / 2 / z, cx)), by = Math.max(N / 2 / z, Math.min(H - N / 2 / z, cy));
    const hard = c0.v * (M().pic[id] ? 1.15 : 1), beat = 2.5 / Math.max(.6, hard), wide = N * (x ? .2 : .36), size = x ? pair(x, 124) : [Math.min(150, q0[3] * z * 1.1)], sea = N / 2 + (line(H) - by) * z;          // 둘이 함께면 덜 움직여 화면 밖으로 잘리지 않는다. 이미 찍어 본 손님은 조금 더 빠르다
    const pose = t => { const u = t % beat / beat, w = .3, k = u > 1 - w ? Math.sin((u - 1 + w) / w * Math.PI) : 0, a = t * hard * 1.05; return { x: N / 2 + Math.sin(a) * wide * (.75 + .25 * Math.sin(a * .37)), y: N / 2 + Math.sin(a * 1.7 + 1) * N * .07, dir: Math.cos(a) >= 0 ? 1 : -1, k }; };
    const reel = () => film.replaceChildren(...Array.from({ length: FILM }, (_, i) => el('i', { class: i < left(id) ? '' : 'no' }, icon('camera'))), el('span', { class: 'grow' }), rank(M().pic[id] || 0));
    function scene(o) { g.setTransform(sc, 0, 0, sc, 0, 0); g.clearRect(0, 0, N, N); g.imageSmoothingEnabled = true; g.drawImage(big, (bx - N / 2 / z) * D, (by - N / 2 / z) * D, N / z * D, N / z * D, 0, 0, N, N); const n = size[0], at = i => !x ? o.y : low ? o.y + (i ? 66 : -30) : wet1(two[i]) ? Math.max(o.y, sea + size[i] * .6) : o.y + (Math.max(...size) - size[i]) / 2; two.forEach((k, i) => animal(g, k, o.x + (x ? (i ? 60 : -56) : 0), at(i), size[i], x ? i ? -1 : 1 : o.dir, now, o.k, of(k).act)); if (night()) { g.fillStyle = 'rgba(18,26,70,.3)'; g.fillRect(0, 0, N, N); if (two.includes('firefly')) lights(g, N, 20, N * .8, now, 12, 18), animal(g, 'firefly', o.x, o.y, n, o.dir, now, o.k, 'glow'); } }
    Games.run(c, (dt, t) => {
      born = born ?? t; now = t - born; if (!ready) { bg.setTransform(D, 0, 0, D, 0, 0); if (back(H)) { paint(bg, H, 1, { level: 1, L: [], on: M().on }); if (now > 1.2) ready = 1; } }
      if (held) { if ((flash -= dt * 3) > 0) { scene(held); g.fillStyle = `rgba(255,255,255,${Math.min(1, flash)})`; g.fillRect(0, 0, N, N); } else scene(held); return; }
      st = pose(now); scene(st); const near = Math.hypot(st.x - N / 2, st.y - N / 2) < N * .15; g.lineWidth = 5; g.strokeStyle = near ? st.k > .3 ? '#ffd75a' : '#ffffff' : 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(N / 2, N / 2, N * .3, 0, 7); g.stroke();
      if (st.k > .3) { g.fillStyle = '#ffd75a'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + now, r = 74 + st.k * 10; g.beginPath(); g.arc(st.x + Math.cos(a) * r, st.y + Math.sin(a) * r * .8, 3.6, 0, 7); g.fill(); } }
    });
    const rate = o => { const d = Math.hypot(o.x - N / 2, o.y - N / 2) / N; return d < .15 ? o.k > .3 ? 3 : 2 : d < .3 ? o.k > .3 ? 2 : 1 : d < .42 ? 1 : 0; };
    function press() {
      if (held || !st || left(id) < 1) return; held = st; flash = 1.3; Sound.photo(); const n = rate(st), r = shot(id, n); reel(); go.disabled = true;
      setTimeout(() => { if (!p.el.isConnected) return; if (n && !r.was) return won(r); if (n > r.was) { Sound.good(); toast(r.coin ? `+${r.coin}코인` : '더 잘 나왔어요'); } say.replaceChildren(rank(n), n === 3 ? ' 딱 좋은 순간!' : n === 2 ? held.k > .3 ? ' 좋아요! 더 가운데로' : ' 좋아요! 반짝일 때 찍으면 별 셋' : ' 가운데에 올 때 찍어요');
        setTimeout(() => { if (left(id) < 1 || n === 3) { p.close(); if (r.open) opened(r); return; } held = null; go.disabled = false; }, n === 3 ? 1300 : 1500); }, 600);
    }
    function won(r) {
      const shotPic = el('canvas', { width: N, height: N }); shotPic.getContext('2d').drawImage(c, 0, 0, N, N); Sound.big(); const w = sheet(x ? '새 명장면을 찍었어요!' : '새 손님을 찍었어요!', [el('b', { class: 'center', style: 'font-size:18px' }, x ? x.name : c0.name), el('span', { class: 'shot solo' }, shotPic, id === 'betta' ? nameTag({ ...wild(), name: '야생 베타' }) : null), rank(r.stars), x ? null : el('p', { class: 'center' }, c0.text), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${r.coin}`), r.item ? Easy.loot(World.pic(r.item, 54, 'item'), itemName(r.item), '+1', 1) : null, r.open ? Easy.loot('plant', '놓을 자리', '+1', 2) : null)], { tap: 1, onclose: () => { p.close(); if (id === 'betta') event(1); if (r.all) event(4); } });
    }
    reel(); return p;
  }
  const opened = () => toast('놓을 자리가 하나 늘었어요', 3200), itemName = i => ITEMS.find(x => x.id === i).name;

  // ---------- 야생 베타 이야기 ----------
  function event(n) {
    if (!n) return; const H = n > 2 ? 330 : 250, pic = el('canvas', { width: W * D, height: H * D, class: 'marshpic' }); Scenes.late(pic, g => { const c = document.createElement('canvas'), F = 560; c.width = W * D; c.height = F * D; const q = c.getContext('2d'); q.scale(D, D); if (!back(F)) Scenes.miss++; paint(q, F, 2, { level: 1, on: M().on, L: n > 3 ? LIFE.filter(x => M().pic[x.id] && x.id !== 'firefly').map(x => x.id) : n > 2 ? ['treefrog', 'dragonfly', 'heron', 'ricefish', 'betta'].filter(k => M().pic[k]) : ['betta'] }); g.drawImage(c, 0, (line(F) - (n > 2 ? 150 : 60)) * D, W * D, H * D, 0, 0, W * D, H * D); });
    if (n === 1) return sheet('돌아온 야생 베타', [pic, kid('"진짜 베타다! 우리 연못에 스스로 찾아왔어!"'), World.portrait('doctor', '"집에서 키운 베타는 놓아주면 안 된다네. 야생 베타는 물길을 따라 스스로 와야지."')], { tap: 1 });
    Sound.big(); if (n === 2) return sheet('거품집이 생겼어요', [pic, kid('"물 위에 거품이 가득해! 아빠 베타가 지키고 있어."')], { tap: 1, onclose: () => view && view.draw() });
    if (n === 4) return sheet('사계절 연못', [pic, kid('"봄, 여름, 가을, 겨울 친구를 다 만났어! 우리 연못이 제일 북적북적해."'), el('div', { class: 'tiles c2 mid' }, Easy.loot('coin', null, '+800'), Easy.loot('invite', '초대장', '+1', 1))], { full: true, onclose: () => view && view.draw() });
    sheet('연못에 물빛이 돌아왔어요', [pic, kid('"아기 베타들이야! 이제 여기는 다시 우리 연못이야. 고마워!"'), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, '+500'), Easy.loot('invite', '초대장', '+1', 1), Easy.loot(Easy.face('guest3', 48), '마음', '+5', 2))], { full: true, onclose: () => view && view.draw() });
  }

  // ---------- 사진첩 ----------
  // 못 만난 손님은 그림자와, 무엇을 놓으면 오는지 그림으로
  const SEA = ['petal', 'melon', 'maple', 'snow'], tiny = (art, n = 24) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, art, n); });
  function hint(c) {
    const m = M(), lock = c.after && !m.pic[c.after] || pics() < (c.many || 0); sheet(lock ? '아직은 멀리 있어요' : '이렇게 하면 와요', [el('div', { class: 'marshhint' }, thumb(c.id, 150, 1)), el('div', { class: 'tiles c3 mid' }, c.need.map(k => Easy.loot(kitPic(kit(k)), kit(k).name, m.on.includes(k) ? '✓' : null)), c.after ? Easy.loot(thumb(c.after, 66, !m.pic[c.after]), m.pic[c.after] ? of(c.after).name : '먼저 만날 손님', m.pic[c.after] ? '✓' : null) : null, c.many ? Easy.loot(icon('camera'), '다른 손님', `${Math.min(c.many, pics())}/${c.many}`) : null, c.sea ? c.sea.map(q => Easy.loot(tiny(SEA[q], 50), Core.SEASONS[q], Core.season() === q ? '✓' : null)) : null, c.t === 'n' ? Easy.loot('moon', '밤', night() ? '✓' : null) : null)], { tap: 1 });
  }
  const book = () => Book.open('photo', 'pond', () => view && view.draw());
  function pages() {
    const m = M(), paid = prize(); const cell = (c, x) => { const n = m.pic[c.id]; return el('button', { type: 'button', class: 'tile mpic' + (n ? '' : ' unseen'), 'aria-label': n ? `${c.name} 별 ${n}` : '아직 못 만난 손님', onclick: () => { Sound.tap(); x ? n ? toast(c.name) : duo(c) : n ? page(c) : hint(c); } }, el('span', { class: 'face' }, thumb(c.id, 84, !n)), el('span', { class: 'nm' }, n ? c.name : '?'), n ? rank(n) : x ? null : el('span', { class: 'needs' }, c.need.map(k => tiny(kit(k).art, 28)), c.t === 'n' ? pict('moon') : null, c.sea && !c.sea.includes(Core.season()) ? tiny(SEA[c.sea[0]], 26) : null)); };
    if (paid) { Sound.coin(); toast(`별 선물 +${paid}코인`, 3200); } const g = PRIZE[m.gift || 0], p = [g ? el('div', { class: 'note row', 'aria-label': `별 ${stars()} / ${g[0]}. ${g[1]}코인` }, pict('star'), el('span', { class: 'grow' }, meter(stars(), g[0])), el('b', {}, `${stars()}/${g[0]}`), pict('gift'), el('span', {}, `${g[1]}코인`)) : stars() >= PRIZE.at(-1)[0] ? el('div', { class: 'note row', style: 'justify-content:center' }, pict('star'), el('b', {}, `별 ${stars()}개를 모두 모았어요!`)) : null, el('div', { class: 'tiles c3' }, LIFE.map(c => cell(c))), el('b', {}, '명장면'), el('div', { class: 'tiles c3' }, DUO.map(c => cell(c, 1)))]; return p;
  }
  const page = c => sheet(c.name, [el('div', { class: 'marshhint' }, thumb(c.id, 170)), rank(M().pic[c.id]), el('p', { class: 'center' }, c.text)], { tap: 1 });
  const duo = c => sheet('둘이 함께 오면', [el('div', { class: 'tiles c2 mid' }, c.two.map(id => Easy.loot(thumb(id, 84, !M().pic[id]), M().pic[id] ? of(id).name : '?', M().pic[id] ? '✓' : null)))], { tap: 1 });

  // "오늘" 줄: 셋째 해의 첫 소식, 새 손님이나 이야기, 그리고 하루 한 번 들여다보기(다리가 없으면 지도로 갈 수 없어서 늘 남긴다)
  function todo() {
    if (!due()) return null; if (!wet()) return { pic: Easy.face('guest3', 38), name: '말라 버린 옛 연못 살리기', fn: open, why: 'water' };
    if (fresh()) return { pic: thumb(fresh(), 42, 1), name: /^x/.test(fresh()) ? '옛 연못에 명장면이 찾아왔어요' : '옛 연못에 새 손님이 왔어요', fn: open, why: 'star' }; if (news()) return { pic: thumb('betta', 42), name: '옛 연못에 무슨 일이 있어요', fn: open, why: 'star', once: 1 };
    return S().today.marsh && Across.has('bridge') ? null : { pic: tiny('l2', 40), name: '옛 연못 들여다보기', fn: open, why: 'plant' };
  }
  // 아침 창의 한 칸
  const chip = () => !due() ? null : !wet() ? [Easy.face('guest3', 40), '마른 연못'] : S().day > M().day && (guests(), fresh()) ? [icon('camera'), /^x/.test(fresh()) ? '연못 명장면' : '연못 새 손님'] : news() ? [thumb('betta', 40), '연못 소식'] : null;
  // 물 건너 동네 지도의 연못. 물이 들기 전에는 말라 있다
  const dry = g => { if (!due() || wet()) return; g.save(); g.beginPath(); g.moveTo(770, 1370); g.lineTo(778, 1235); g.lineTo(850, 1200); g.lineTo(900, 1200); g.lineTo(900, 1455); g.lineTo(815, 1455); g.closePath(); g.clip(); g.globalCompositeOperation = 'color'; g.fillStyle = '#a07a4c'; g.fillRect(740, 1190, 160, 280); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#dcbf95'; g.fillRect(740, 1190, 160, 280); g.restore(); };
  const sign = () => due() ? el('button', { type: 'button', class: 'spot2 marshspot', style: 'left:72%;width:22%;top:74%;height:16%', 'aria-label': '옛 연못', onclick: () => { Sound.tap(); open(); } }, el('span', { class: 'acsign' }, '옛 연못', !wet() || fresh() || news() ? el('i', { class: 'dot' }) : null)) : null;
  return { pages, YEAR, KIT, LIFE, DUO, ROOM, PRIZE, due, wet, begin, flood, make, can, lack, buyable, set, guests, here, scenes, fits, shot, left, fresh, pics, stars, room, next, news, tell, prize, wild, card, dry, sign, chip, open, snap, book, place, event, todo, thumb };
})();
