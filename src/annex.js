// 집 증축. 코인을 모아 내 방과 주방을 차례로 짓고, 방마다 따로 꾸미고, 고른 어항 하나를 옮겨 놓는다
// 하룻밤이면 다 지어진다. 돌보기는 늘지 않는다(어항은 어항 방의 제 번호 그대로이고, 보이는 곳만 바뀐다). 벽지, 커튼, 깔개는 집 꾸미기에서 산 것을 같이 쓴다
// S.annex = { work: { id, day }, myroom: { day: 지어진 날, seen, tank: 어항 번호, on: { 자리: 테마 }, full: { 테마: 1 } }, kitchen: 같은 모양, told: 살 수 있다고 알린 날 }
const Annex = (() => {
  const S = () => Core.S, px = () => View.style === 'px', GIFT = 500, HOME = '거실';
  const shared = id => Nook.PART.find(p => p.id === id);
  // 크기는 방 그림의 가구에 맞춘다: 뒤쪽 책상이 75cm쯤이면 사람(tall)은 그 두 배 남짓이고, 앞에 놓이는 침대와 식탁은 가까운 만큼 더 크다(오른쪽 끝은 화면 밖으로 나간다)
  // 자리는 방 그림을 390 x 844로 본 값. at: 물건 [가운데 x, 발밑 y, 너비](걸린 것은 위쪽 y), span: 꾸밀 때 꼭 보여야 하는 높이
  const ROOM = {
    myroom: { id: 'myroom', name: '내 방', cost: 6000, pic: 'moon', why: '어항 하나를 놓고 따로 꾸며요. 이 방에서 지내는 아이는 아침마다 더 친해져요', chore: [['read', 'note'], ['note', 'read'], ['read', 'tea'], ['doze', 'read']], tall: .35, hero: [.17, .8], win: [30, 183, 168, 150], rug: [70, 706, 210, 62],
      own: [{ id: 'bed', name: '침대', cost: 900, own: 1, at: [284, 836, 304], span: [544, 790] }, { id: 'lamp', name: '스탠드', cost: 500, own: 1, at: [346, 493, 54], span: [405, 505] }, { id: 'frame', name: '벽걸이', cost: 500, own: 1, hang: 1, at: [286, 258, 64], span: [240, 350] }] },
    kitchen: { id: 'kitchen', name: '주방', cost: 12000, pic: 'tea', why: '주전자로 잎물을 우려 모든 어항에 한 번에 나눠 줘요. 어항도 하나 더 꾸며요', chore: [['tea', 'read'], ['tea', 'note'], ['tea', 'read'], ['tea', 'doze']], tall: .36, hero: [.17, .8], win: [32, 183, 178, 146], rug: [84, 716, 220, 62],
      own: [{ id: 'dine', name: '식탁', cost: 900, own: 1, at: [292, 832, 254], span: [592, 790] }, { id: 'rack', name: '그릇 선반', cost: 700, own: 1, hang: 1, at: [268, 234, 114], span: [220, 345] }, { id: 'kettle', name: '주전자', cost: 500, own: 1, at: [302, 461, 58], span: [395, 475] }] } }, IDS = Object.keys(ROOM);
  let at = '';                                                    // 지금 있는 방. 비어 있으면 거실
  const N = () => S().annex = S().annex || {}, my = id => (S().annex || {})[id], built = id => !!my(id), parts = id => [...['wall', 'curtain', 'rug'].map(shared), ...ROOM[id].own];
  const next = () => IDS.find(id => !built(id)), working = () => (S().annex || {}).work;

  // ---------- 어항 ----------
  const tankOf = id => { const r = my(id); return r && r.tank ? Core.tankList().find(t => t.n === r.tank && !t.girls && !t.cup) || null : null; }, fishOf = id => { const t = tankOf(id); return t && t.fish ? S().fish.find(f => f.id === t.fish) || null : null; };
  const roomOf = t => IDS.find(id => tankOf(id) === t && t) || '', holds = f => !!f && !!roomOf(Core.tankFor(f)), where = t => { const id = roomOf(t); return id ? ROOM[id].name : ''; };
  // 방에 들어설 때 그 방의 아이를 본다. 거실에는 거실에 남은 아이가 나온다. 돌려주는 것은 그릴 방의 이름
  function enter() {
    if (at && !built(at)) at = ''; const s = S(), c = Home.cur(), go = f => { if (f) s.cur = s.fish.indexOf(f); };
    if (at) { const f = fishOf(at); if (f && Core.tankFor(c) !== tankOf(at)) go(f); return at; }
    if (holds(c)) go(s.fish.find(f => !holds(f) && !(Core.tankFor(f) || {}).cup)); return 'home';
  }
  const leave = () => { at = ''; };
  function go(id) { at = id && built(id) ? id : ''; Sound.page(); if (at && !my(at).seen) { my(at).seen = 1; Core.save(); setTimeout(() => window.place === 'room' && at === id && first(id), 700); } World.stageFull(); World.room(); }
  function first(id) { Sound.big(); toast(`${ROOM[id].name}이에요. 어항을 놓고 꾸며 보세요`, 3600); }
  function choose() {
    const id = at, now = fishOf(id), out = S().fish.filter(f => f !== now && !f.myth && !(Core.tankFor(f) || {}).cup && !(Core.tankFor(f) || {}).girls), seen = new Set(), L = out.filter(f => { const t = Core.tankFor(f); if (!t || t === tankOf(id) || seen.has(t)) return false; seen.add(t); return true; });
    const set = f => {
      const t = Core.tankFor(f), other = roomOf(t); if (!other && !S().fish.some(x => { const q = Core.tankFor(x); return q && !q.cup && q !== t && (!roomOf(q) || q === tankOf(id)); })) return toast('거실에도 한 아이는 있어야 해요');
      if (other) my(other).tank = my(id).tank || 0; my(id).tank = t.n; Core.save(); Sound.plop(); World.room(); toast('이 방에서 지내면 아침마다 더 친해져요', 3000);
    };
    if (!L.length && !now) return toast('옮길 수 있는 어항이 아직 없어요'); if (!now) return World.pickFish(`${ROOM[id].name}에 누구 어항을 놓을까요`, L, set);
    const p = sheet(`${ROOM[id].name}의 어항`, [el('div', { class: 'two' }, L.length ? btn('다른 어항 놓기', () => { p.close(); World.pickFish('누구 어항을 놓을까요', L, set); }) : null, btn('거실로 옮기기', () => { p.close(); my(id).tank = 0; Core.save(); Sound.plop(); World.room(); }, 'sub'))]);
  }

  // ---------- 주방의 주전자 ----------
  // 아몬드잎을 진하게 우려 어항마다 나눠 붓는다. 한 마리씩 잎을 띄우는 것(돌보기)과 같은 물이 되고, 잎은 어항 넷에 한 장만 든다. 물이 아직 진한 어항은 건너뛴다
  const LEAF = 4, tanks = () => Core.tankList().filter(t => t.fish && !t.cup), pale = () => tanks().filter(t => Tea.power(t) <= .5), leaves = n => Math.max(1, Math.ceil(n / LEAF));
  function brew() {
    const L = pale(), n = leaves(L.length), have = S().mats.almond || 0; if (!L.length) return toast('물이 아직 홍차빛이에요. 옅어지면 또 우려요', 3000);
    const p = sheet('잎물 우리기', [el('div', { class: 'brewway' }, el('span', { class: 'brewleaf' }, World.pic('almond', 58, 'item'), el('b', { class: have < n ? 'short' : '' }, `${have}/${n}`)), icon('right'), kettlePic(), icon('right'), el('span', { class: 'brewleaf' }, pict('tank'), el('b', {}, `어항 ${L.length}개`))), el('p', { class: 'center' }, '물이 홍차빛이 되고, 며칠 동안 밤마다 더 푹 쉬어요. 지친 아이는 기운을 차려요'), have < n ? el('p', { class: 'muted center' }, '아몬드잎은 모험에서 주워요') : null],
      { foot: [have < n ? btn('모험 가기', () => { p.close(); Trip.start(); }, 'wide') : btn('우리기', () => { p.close(); pour(L, n); }, 'wide')] });
  }
  function pour(L, n) {
    const s = S(); let up = 0; Core.give('almond', -n);
    for (const t of L) { t.tea = { d: s.day, x: +(.18 + Math.random() * .46).toFixed(2) }; for (const f of s.fish) if (Core.tankFor(f) === t) { f.cared = s.day; if (Stress.level(f)) { Stress.leaf(f); up++; } } }
    Core.save(); Sound.splash(); World.room(); toast(up ? `어항 ${L.length}개의 물이 홍차빛이 됐어요. 지친 아이 ${up}마리가 쉬어 가요` : `어항 ${L.length}개의 물이 홍차빛이 됐어요`, 3600);
  }
  const kettlePic = () => Scenes.late(el('canvas', { width: 160, height: 166, style: 'width:80px;height:83px' }), g => piece(g, `${my('kitchen').on.kettle || 'plain'}-kettle`, 80, 162, 150));

  // ---------- 아침 ----------
  function morning(out) {
    const a = S().annex; if (!a) return; if (a.work && S().day > a.work.day) { a[a.work.id] = { day: S().day, seen: 0, tank: 0, on: {}, full: {} }; out.news.push('annex'); a.work = null; }
    for (const id of IDS) { const t = tankOf(id); if (t) for (const f of Core.folk(t).map(i => S().fish.find(x => x.id === i))) if (f) Core.love(f, 1); }   // 곁에서 지내는 아이는 아침마다 조금 더 친해진다
  }
  const fresh = () => IDS.find(id => built(id) && !my(id).seen);
  function news() { const id = fresh(); if (!id) return; return new Promise(ok => { Sound.big(); let to = 0; const p = sheet(`${josa(ROOM[id].name, '이', '가')} 다 지어졌어요`, [el('div', { class: 'tank' }, view(id, 640, 580))], { foot: [btn('나중에', () => p.close(), 'sub'), btn('들어가기', () => { to = 1; p.close(); })], onclose: () => { if (to) go(id); ok(); } }); }); }
  function todo() {
    const s = S(), id = fresh(); if (s.act < 2 || s.day < 8) return null; if (id) return { pic: 'home', name: `집 증축. ${josa(ROOM[id].name, '이', '가')} 다 지어졌어요`, fn: () => go(id) };
    const n = next(), a = N(); if (!n || a.work || s.coin < ROOM[n].cost) return null; a.told = a.told || {}; return s.day - (a.told[n] = a.told[n] || s.day) < 3 ? { pic: 'home', name: `집 증축. ${josa(ROOM[n].name, '을', '를')} 지을 수 있어요`, fn: open } : null;
  }

  // ---------- 그리기 ----------
  const PLACE = /*PLACE*/{"wc":{"moon-bed":[0,0,375,361],"xmas-bed":[377,0,373,361],"lotus-bed":[752,0,375,361],"hanok-bed":[0,363,376,359],"berry-bed":[378,363,374,359],"sea-bed":[754,363,368,358],"maple-bed":[0,724,375,358],"plain-bed":[377,724,367,356],"cherry-bed":[746,724,367,356],"plain-dine":[0,1084,321,305],"cherry-dine":[323,1084,325,305],"hanok-dine":[650,1084,324,305],"sea-dine":[976,1084,324,305],"berry-dine":[0,1391,325,305],"maple-dine":[327,1391,325,305],"xmas-dine":[654,1391,327,305],"lotus-dine":[983,1391,325,305],"moon-dine":[0,1698,325,304],"plain-rack":[327,1698,236,196],"cherry-rack":[565,1698,236,195],"hanok-rack":[803,1698,236,194],"sea-rack":[1041,1698,236,192],"berry-rack":[0,2004,236,192],"maple-rack":[238,2004,236,192],"moon-rack":[476,2004,236,188],"xmas-rack":[714,2004,236,188],"lotus-rack":[952,2004,236,188],"plain-lamp":[1190,2004,130,179],"cherry-lamp":[0,2198,130,179],"hanok-lamp":[132,2198,130,179],"sea-lamp":[264,2198,130,177],"berry-lamp":[396,2198,130,177],"maple-lamp":[528,2198,130,177],"moon-lamp":[660,2198,130,177],"xmas-lamp":[792,2198,130,177],"lotus-lamp":[924,2198,130,177],"plain-frame":[1056,2198,140,160],"hanok-frame":[1198,2198,140,160],"sea-frame":[0,2379,140,159],"maple-frame":[142,2379,140,159],"cherry-frame":[284,2379,140,158],"berry-frame":[426,2379,140,158],"lotus-frame":[568,2379,140,157],"moon-frame":[710,2379,140,156],"xmas-frame":[852,2379,140,156],"moon-kettle":[994,2379,130,135],"xmas-kettle":[1126,2379,130,135],"cherry-kettle":[1258,2379,130,134],"hanok-kettle":[0,2540,130,134],"sea-kettle":[132,2540,130,134],"berry-kettle":[264,2540,130,134],"maple-kettle":[396,2540,130,134],"lotus-kettle":[528,2540,130,134],"plain-kettle":[660,2540,130,133]},"px":{"plain-bed":[0,0,100,97],"cherry-bed":[102,0,100,97],"sea-bed":[204,0,100,97],"xmas-bed":[0,99,100,97],"berry-bed":[102,99,100,96],"moon-bed":[204,99,100,96],"lotus-bed":[0,198,100,96],"hanok-bed":[102,198,100,95],"maple-bed":[204,198,100,95],"plain-dine":[0,296,90,85],"hanok-dine":[92,296,90,85],"sea-dine":[184,296,90,85],"cherry-dine":[0,383,90,84],"berry-dine":[92,383,90,84],"maple-dine":[184,383,90,84],"moon-dine":[0,469,90,84],"xmas-dine":[92,469,90,84],"lotus-dine":[184,469,90,84],"plain-rack":[276,469,59,49],"cherry-rack":[0,555,59,49],"hanok-rack":[61,555,59,49],"sea-rack":[122,555,59,48],"berry-rack":[183,555,59,48],"maple-rack":[244,555,59,48],"moon-rack":[0,606,59,47],"xmas-rack":[61,606,59,47],"lotus-rack":[122,606,59,47],"plain-lamp":[183,606,32,45],"cherry-lamp":[217,606,32,45],"hanok-lamp":[251,606,32,45],"sea-lamp":[285,606,32,44],"berry-lamp":[319,606,32,44],"maple-lamp":[0,655,32,44],"moon-lamp":[34,655,32,44],"xmas-lamp":[68,655,32,44],"lotus-lamp":[102,655,32,44],"plain-frame":[136,655,35,40],"cherry-frame":[173,655,35,40],"hanok-frame":[210,655,35,40],"sea-frame":[247,655,35,40],"berry-frame":[284,655,35,40],"maple-frame":[321,655,35,40],"moon-frame":[0,701,35,39],"xmas-frame":[37,701,35,39],"lotus-frame":[74,701,35,39],"cherry-kettle":[111,701,32,34],"berry-kettle":[145,701,32,34],"moon-kettle":[179,701,32,34],"xmas-kettle":[213,701,32,34],"lotus-kettle":[247,701,32,34],"plain-kettle":[281,701,32,33],"hanok-kettle":[315,701,32,33],"sea-kettle":[0,742,32,33],"maple-kettle":[34,742,32,33]}}/*END*/;
  const pics = {}; function art(st = View.style) { if (pics[st]) return pics[st]; const i = pics[st] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); for (const id of IDS) World.arrived(id, st); }; i.onerror = () => setTimeout(() => delete pics[st], 9000); i.src = `art/flow/${st}-annex.webp`; return i; }
  function piece(g, id, x, y, w, mid) {                          // mid: 0 발밑, 1 매단 곳이 y
    const im = art(); if (!im.ok) { Scenes.miss++; return; } const c = PLACE[View.style][id]; if (!c) return; const h = w * c[3] / c[2]; g.save(); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(im, ...c, x - w / 2, mid ? y : y - h, w, h); g.restore();
  }
  // 벽지를 물들일 자리는 그림 한 장(annex-wall.webp, 왼쪽이 내 방, 아래 반은 PC의 넓은 그림)으로 안다. bake.py가 만든다
  let masks = null; const mask = (id, wide) => { if (!masks) { const i = masks = new Image(); i.onload = () => { i.ok = 1; for (const k of IDS) World.arrived(k, View.style); }; i.onerror = () => setTimeout(() => { masks = null; }, 9000); i.src = 'art/flow/annex-wall.webp'; } if (!masks.ok) { Scenes.miss++; return null; } return { mask: [masks, IDS.indexOf(id) * 390, wide ? 844 : 0, 390, 844], y0: 240, y1: 1210 }; };
  // 커튼: 창이 좁고 길어서 집 꾸미기의 커튼을 그 폭에 맞춰 건다
  function drape(q, t, [x, y, w, h]) {
    q.save(); q.lineWidth = px() ? 2 : 1.2; q.strokeStyle = px() ? '#2c2320' : 'rgba(84,58,36,.85)'; q.fillStyle = t.id === 'hanok' ? '#7a5638' : t.deep; q.beginPath(); q.roundRect(x, y, w, 6, 3); q.fill(); q.stroke(); q.fillStyle = t.trim; for (const X of [x, x + w]) { q.beginPath(); q.arc(X, y + 3, 4.5, 0, 7); q.fill(); q.stroke(); } q.restore();
    const W = w * .4; for (const r of [0, 1]) Nook.pic(q, t.id + '-curtain', r ? x + w - W - 3 : x + 3, y + 3, W, h, r);
  }
  // 방 그림 위에 벽지, 커튼, 가구를 얹는다. look을 주면 그 차림으로
  function dress(id, look, tall) {
    const fn = (g, w, h, part) => {   // part: 1 벽지만, 2 그 위에 놓는 것만. 넓은 창에서는 가구가 방 그림의 오른쪽 끝을 넘어가서 나누어 그린다(wide.js)
      const R = ROOM[id], o = look || { ...my(id).on, ...Nook.trying }, th = k => Nook.THEME.find(t => t.id === o[k]); const where = o.wall && part !== 2 && mask(id, Fit.wide && !tall); if (where) Nook.ART.wall(g, th('wall'), where); if (part === 1) return;
      const k = px() ? .5 : part ? Math.min(2, devicePixelRatio || 1) : g.canvas.width / w, c = document.createElement('canvas'); c.width = Math.round(w * k * 1.2); c.height = Math.round(h * k); const q = c.getContext('2d'); q.scale(c.width / 468, c.height / 844);
      const box = ([x, y, a, b], [X, Y, A, B], fn) => { q.save(); q.translate(X, Y); q.scale(A / a, B / b); q.translate(-x, -y); fn(); q.restore(); };
      if (o.curtain) drape(q, th('curtain'), R.win); const up = part === 2 ? 34 : 0; if (o.rug) box([176, 607, 172, 46], [R.rug[0], R.rug[1] - up, R.rug[2], R.rug[3]], () => Nook.ART.rug(q, th('rug')));
      for (const p of [...R.own].sort((a, b) => (b.hang || 0) - (a.hang || 0) || a.at[1] - b.at[1])) { const low = p.id === 'bed' || p.id === 'dine', [x, y0, W] = p.at, y = low ? y0 - up : y0; if (low) { const b = p.id === 'bed'; q.fillStyle = 'rgba(52,30,16,.2)'; q.beginPath(); q.ellipse(x - (b ? 4 : 0), y - (b ? 40 : 18), W * (b ? .46 : .4), b ? 26 : 16, 0, 0, 7); q.fill(); } if (o[p.id] || p.id !== 'frame') piece(q, `${o[p.id] || 'plain'}-${p.id}`, x, y, W, p.hang); }
      if (id === 'myroom' && gifted()) try { Boon.frame(q, ...FRAME); } catch (e) {}
      if (px()) { const im = q.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : d[i] > 30 ? 60 : 0; q.putImageData(im, 0, 0); }
      g.save(); const s = S().slot; g.imageSmoothingEnabled = !px(); if (s > 1) g.filter = s === 3 ? 'brightness(.62) saturate(.85)' : 'brightness(.94) sepia(.12)'; g.drawImage(c, 0, 0, w * 1.2, h); g.restore();
      if (id === 'myroom' && s > 1) { const [x, y, W] = R.own[1].at, X = x / 390 * w, Y = (y - W * .95) / 844 * h, r = w * .34, e = g.createRadialGradient(X, Y, 0, X, Y, r); e.addColorStop(0, `rgba(255,206,120,${s === 3 ? .62 : .34})`); e.addColorStop(1, 'rgba(255,190,100,0)'); g.save(); g.globalCompositeOperation = px() ? 'source-over' : 'lighter'; g.globalAlpha = px() ? .5 : .75; g.fillStyle = e; g.fillRect(X - r, Y - r, r * 2, r * 2); g.restore(); }   // 저녁부터 스탠드가 켜진다
    }; return Object.assign(fn, { split: 1 });
  }
  // 화가가 그려 준 그림(boon.js)은 내 방 협탁 위 벽에 걸린다
  const FRAME = [352, 330, 62], gifted = () => typeof Boon !== 'undefined' && Boon.portrait && Boon.portrait();
  // 고르는 칸의 물건 그림
  const thumb = (t, p, c) => Scenes.late(c, g => { const W = c.width, H = c.height, b = PLACE[View.style][`${t.id}-${p.id}`]; g.fillStyle = '#f0e2c4'; g.fillRect(0, 0, W, H); if (!b) return; const k = Math.min(W / b[2], H / b[3]) * .9; piece(g, `${t.id}-${p.id}`, W / 2, (H + b[3] * k) / 2, b[2] * k); });
  // 증축 창의 방 그림. 처음 지었을 때의 모습 그대로다
  const view = (id, W, H) => Scenes.late(el('canvas', { width: W, height: H, style: 'width:100%;height:auto;display:block', role: 'img', 'aria-label': `${ROOM[id].name}의 모습` }), g => { const w = W, h = w * 844 / 390; g.translate(0, H - h * .885); Scenes.paint(g, id, w, h, { ...World.look(), phase: 1, rain: false }); plainly(id)(g, w, h); });
  const plainly = id => (g, w, h) => { const c = document.createElement('canvas'), s = S(), was = s.slot; c.width = w; c.height = Math.round(h); s.slot = 1; try { dress(id, my(id) ? my(id).on : {}, 1)(c.getContext('2d'), w, h); } finally { s.slot = was; } g.drawImage(c, 0, 0, w, h); };

  // ---------- 짓기 ----------
  function open() {
    const p = sheet('집 증축', [], { full: true }), draw = () => {
      const s = S(), a = N(), n = next(); p.fill(el('p', { class: 'row' }, pict('moon'), el('span', { class: 'grow' }, '하룻밤이면 다 지어요')), el('div', { style: `display:grid;gap:12px;grid-template-columns:repeat(${Fit.wide ? 2 : 1},minmax(0,1fr))` }, IDS.map(id => {
        const R = ROOM[id], has = built(id), on = a.work && a.work.id === id, less = R.cost - s.coin; return el('div', { class: 'note annexcard' }, el('div', { class: 'tank' }, view(id, 640, Fit.wide ? 480 : 580)), has ? null : el('p', { class: 'annexwhy' }, R.why), el('div', { class: 'row', style: 'flex-wrap:nowrap' }, el('span', { class: 'grow' }, el('b', { style: 'display:block' }, R.name), has || on ? null : el('small', { class: 'muted' }, id !== n ? `${ROOM[n].name} 다음에 지어요` : less > 0 ? `${less.toLocaleString()}코인 모자라요` : '')),
          has ? btn('들어가기', () => { p.close(); go(id); }) : on ? el('span', { class: 'row' }, pict('moon'), '내일 아침 완성') : btn(`짓기 · ${R.cost.toLocaleString()}코인`, () => build(id), id === n && less <= 0 && !a.work ? '' : 'sub dim')));
      })));
    };
    async function build(id) {
      const s = S(), a = N(), R = ROOM[id]; if (id !== next()) return toast(`${ROOM[next()].name}부터 지어요`); if (a.work) return toast('지금 짓는 방이 끝나면 지을 수 있어요'); if (s.coin < R.cost) return toast(`코인이 ${(R.cost - s.coin).toLocaleString()}개 더 있으면 지을 수 있어요`);
      if (!await ask(`${josa(R.name, '을', '를')} 지을까요?`, `${R.cost.toLocaleString()}코인을 써요. 자고 일어나면 다 지어져요.`, '짓기')) return; s.coin -= R.cost; a.work = { id, day: s.day }; Core.save(); Sound.coin(); draw(); Home.ui();
    }
    draw(); return p;
  }

  // ---------- 화면 ----------
  const edge = (sc, right, y, w = 92) => ({ x: right ? sc.W - w - 2 : 2, y: sc.y + y * sc.h, w, h: 44 }), door = (sc, right) => { const e = edge(sc, right, .222); if (sc.wide) e.y = sc.H * .36; else e.y = Math.max(e.y, 132); return e; };   // 넓은 창에서는 왼쪽 위의 오늘 할 일을 비켜 선다
  // 거실 오른쪽 아래의 문 하나. 짓기 전에는 증축, 지은 뒤에는 내 방. 키가 낮은 화면에서는 치어장과 겹치지 않게 도감 아래에 선다
  // 표지는 첫 여름부터. 첫 봄에는 반값을 모은 사람에게만 보인다(멀기만 한 목표가 일찍 걸리지 않게)
  function sign(sc, label) { const s = S(); if (s.act < 2 || !built('myroom') && !(s.annex && s.annex.work) && s.day < 15 && !(s.day > 7 && s.coin >= ROOM.myroom.cost / 2)) return null; const b = built('myroom'), e = edge(sc, 1, .695); if (!sc.wide && sc.H < 660) e.y = 180 + Math.max(0, sc.H - 488) * .54; return label(e, b ? '내 방' : '증축', () => b ? go('myroom') : open(), !!fresh(), 0, b ? 'myroom' : 'annex'); }
  // 새 방의 이름표들
  function ui(sc, label, spot) {
    const R = ROOM[at], f = fishOf(at), t = spot('tank'), tag = label(t, f ? Couple.names(f) : '어항 놓기', () => { if (!f) return choose(); World.stageFull(); Home.enter(); }, f && !Core.cared(), true, f ? '' : 'tank'), to = at === 'myroom' ? 'kitchen' : '';
    if (f) { const q = tag.querySelector('span'); if (Couple.of(f)) { q.classList.add('coupleroom'); q.firstChild.replaceWith(...Couple.plates(f)); } else q.prepend(sexMark(f)); }
    return [Home.top(), tag, label(door(sc, 0), at === 'myroom' ? HOME : ROOM.myroom.name, () => go(at === 'myroom' ? '' : 'myroom'), 0, 0, at === 'myroom' ? 'door' : 'myroom'), to ? label(door(sc, 1), built(to) ? ROOM[to].name : '증축', () => built(to) ? go(to) : open(), !!fresh(), 0, built(to) ? 'kitchen' : 'annex') : label(door(sc, 1), HOME, () => go(''), 0, 0, 'door'),
      f ? label(edge(sc, 1, .6, 124), '어항 바꾸기', choose, 0, 0, 'tank') : null, label(edge(sc, 0, .845), '꾸미기', () => Nook.open(), 0, 0, 'nook'), at === 'myroom' ? label(edge(sc, 1, .845), '잠자기', () => Home.dayOpen(), 0, 0, 'myroom') : label(edge(sc, 1, .54, 124), '잎물 우리기', brew, 0, 0, 'kitchen'), at === 'myroom' && gifted() ? el('button', { class: 'spot', 'aria-label': '선물받은 그림 보기', style: `left:${sc.x + (FRAME[0] - 34) / 390 * sc.w}px;top:${sc.y + (FRAME[1] - 28) / 844 * sc.h}px;width:${68 / 390 * sc.w}px;height:${56 / 844 * sc.h}px`, onclick: () => { Sound.tap(); Boon.showArt(); } }) : null, Daily.strip(), Home.bar()];
  }
  // 어항이 없는 방에서는 무대를 숨긴다
  const show = () => { const f = fishOf(at); if (!f) $('#stage').style.visibility = 'hidden'; stage.glass = 2; stage.world(1, 1); };
  // 집 꾸미기 창이 지금 방의 것을 다루게 한다
  const now = () => at && built(at) ? { ...ROOM[at], parts: parts(at), on: my(at).on, full: my(at).full, gift: GIFT, spans: { wall: [170, 480], curtain: [170, 330], rug: [700, 780], ...Object.fromEntries(ROOM[at].own.map(p => [p.id, p.span])) } } : null;
  return { fresh, brew, pour, pale, ROOM, GIFT, enter, leave, go, now, dress, thumb, piece, open, sign, ui, show, choose, morning, news, todo, holds, where, roomOf, built, tankOf, is: id => IDS.includes(id), set at(v) { at = v; }, get at() { return at; }, art };
})();
