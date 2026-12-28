// 집 증축. 코인을 모아 내 방과 주방을 차례로 짓고, 방마다 따로 꾸미고, 고른 어항 하나를 옮겨 놓는다
// 하룻밤이면 다 지어진다. 돌보기는 늘지 않는다(어항은 어항 방의 제 번호 그대로이고, 보이는 곳만 바뀐다). 벽지, 커튼, 깔개는 집 꾸미기에서 산 것을 같이 쓴다
// S.annex = { work: { id, day }, myroom: { day: 지어진 날, seen, tank: 어항 번호, on: { 자리: 테마 }, full: { 테마: 1 } }, kitchen: 같은 모양, told: 살 수 있다고 알린 날 }
const Annex = (() => {
  const S = () => Core.S, px = () => View.style === 'px', GIFT = 500, HOME = '거실';
  const shared = id => Nook.PART.find(p => p.id === id);
  // 크기는 방 그림의 가구에 맞춘다: 뒤쪽 책상이 75cm쯤이면 사람(tall)은 그 두 배 남짓이고, 앞에 놓이는 침대와 식탁은 가까운 만큼 더 크다(오른쪽 끝은 화면 밖으로 나간다)
  // 벽 한 곳은 그림을 걸 자리로 비워 둔다(사용자 12-28): 내 방은 벽걸이 오른쪽(x 304~384, y 255~400), 주방은 그릇 선반 위(x 224~300, y 165~250). 새 가구나 단추로 덮지 않는다
  // 자리는 방 그림을 390 x 844로 본 값. at: 물건 [가운데 x, 발밑 y, 너비, 가장 큰 높이](걸린 것은 위쪽 y), span: 꾸밀 때 꼭 보여야 하는 높이
  const ROOM = {
    myroom: { id: 'myroom', name: '내 방', cost: 5000, pic: 'moon', why: '이 방에서 자는 아이의 꿈을 들여다봐요', does: [['moon', '꿈 열두 장면'], ['tank', '곁에 두는 어항'], ['nook', '새 가구 셋']], chore: [['read', 'note'], ['note', 'read'], ['read', 'tea'], ['doze', 'read']], tall: .35, hero: [.17, .8], win: [22, 183, 186, 233], rug: [70, 706, 210, 62],
      own: [{ id: 'bed', name: '침대', cost: 900, own: 1, at: [284, 836, 304, 304], span: [544, 790] }, { id: 'lamp', name: '스탠드', cost: 500, own: 1, at: [346, 493, 54, 82], span: [405, 505] }, { id: 'frame', name: '벽걸이', cost: 500, own: 1, hang: 1, at: [270, 256, 60, 74], span: [240, 350] }] },
    kitchen: { id: 'kitchen', name: '주방', cost: 9000, pic: 'tea', why: '베타와 이웃에게 줄 젤리를 만들어요', does: [['jelly', '젤리 열두 가지'], ['tea', '잎물 한 번에'], ['nook', '새 가구 셋']], chore: [['tea', 'read'], ['tea', 'note'], ['tea', 'read'], ['tea', 'doze']], tall: .36, hero: [.17, .8], win: [24, 183, 194, 233], rug: [84, 716, 220, 62],
      own: [{ id: 'dine', name: '식탁', cost: 900, own: 1, at: [292, 832, 254], span: [592, 790] }, { id: 'rack', name: '그릇 선반', cost: 700, own: 1, hang: 1, at: [274, 262, 100, 86], span: [250, 350] }, { id: 'kettle', name: '주전자', cost: 500, own: 1, at: [302, 461, 58, 64], span: [395, 475] }] } }, IDS = Object.keys(ROOM);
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
  function first(id) { Sound.big(); toast(id === 'myroom' ? '내 방이에요. 어항을 놓으면 그 아이가 꿈을 꿔요' : '주방이에요. 식탁에서 젤리를 만들어요', 3600); }
  function choose(f0) {
    const id = at, now = fishOf(id), out = S().fish.filter(f => f !== now && !f.myth && !(Core.tankFor(f) || {}).cup && !(Core.tankFor(f) || {}).girls), seen = new Set(), L = out.filter(f => { const t = Core.tankFor(f); if (!t || t === tankOf(id) || seen.has(t)) return false; seen.add(t); return true; });
    const set = f => {
      const t = Core.tankFor(f), other = roomOf(t); if (!other && !S().fish.some(x => { const q = Core.tankFor(x); return q && !q.cup && q !== t && (!roomOf(q) || q === tankOf(id)); })) return toast('거실에도 한 아이는 있어야 해요');
      if (other) my(other).tank = my(id).tank || 0; my(id).tank = t.n; Core.save(); Sound.plop(); World.room(); toast('이 방에서 지내면 아침마다 더 친해져요', 3000);
    };
    if (!L.length && !now) return toast('옮길 수 있는 어항이 아직 없어요'); if (!now) return World.pickFish(`${ROOM[id].name}에 누구 어항을 놓을까요`, L, set);
    if (f0 && f0.id && L.some(f => Core.tankFor(f) === Core.tankFor(f0))) return set(f0); const p = sheet(`${ROOM[id].name}의 어항`, [el('div', { class: 'two' }, L.length ? btn('다른 어항 놓기', () => { p.close(); World.pickFish('누구 어항을 놓을까요', L, set); }) : null, btn('거실로 옮기기', () => { p.close(); my(id).tank = 0; Core.save(); Sound.plop(); World.room(); }, 'sub'))]);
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
    const s = S(), id = fresh(), play = !id && (Dream.todo() || Cook.todo()); if (play) return play; if (s.act < 2 || s.day < 8) return null; if (id) return { pic: 'home', name: `집 증축. ${josa(ROOM[id].name, '이', '가')} 다 지어졌어요`, fn: () => go(id) };
    const n = next(), a = N(); if (!n || a.work || s.coin < ROOM[n].cost) return null; a.told = a.told || {}; return s.day - (a.told[n] = a.told[n] || s.day) < 3 ? { pic: 'home', name: `집 증축. ${josa(ROOM[n].name, '을', '를')} 지을 수 있어요`, fn: open } : null;
  }

  // ---------- 그리기 ----------
  const PLACE = /*PLACE*/{"wc":{"sunny-bed":[0,0,430,421],"sea-bed":[432,0,430,420],"cherry-bed":[864,0,430,416],"xmas-bed":[1296,0,430,415],"moon-bed":[1728,0,430,414],"lotus-bed":[0,423,430,414],"berry-bed":[432,423,430,412],"maple-bed":[864,423,430,411],"hanok-bed":[1296,423,430,409],"cake-bed":[1728,423,430,399],"book-bed":[0,839,430,396],"rain-bed":[432,839,430,394],"sea-dine":[864,839,400,376],"maple-dine":[1266,839,400,376],"cake-dine":[1668,839,400,376],"book-dine":[0,1237,400,376],"cherry-dine":[402,1237,400,375],"hanok-dine":[804,1237,400,375],"berry-dine":[1206,1237,400,375],"moon-dine":[1608,1237,400,375],"lotus-dine":[0,1615,400,375],"mush-dine":[402,1615,400,374],"xmas-dine":[804,1615,400,373],"rain-dine":[1206,1615,400,371],"sunny-dine":[1608,1615,400,369],"plain-dine":[0,1992,400,363],"betta-bed":[402,1992,430,354],"mush-bed":[834,1992,430,349],"betta-dine":[1266,1992,400,347],"plain-bed":[1668,1992,430,342],"betta-rack":[0,2357,250,334],"rain-rack":[252,2357,250,318],"sunny-rack":[504,2357,250,316],"mush-rack":[756,2357,250,315],"cake-lamp":[1008,2357,150,295],"book-frame":[1160,2357,150,290],"book-lamp":[1312,2357,150,288],"book-rack":[1464,2357,250,283],"cake-rack":[1716,2357,250,279],"sunny-lamp":[1968,2357,150,259],"betta-lamp":[0,2693,150,229],"rain-frame":[152,2693,150,227],"rain-lamp":[304,2693,150,224],"mush-lamp":[456,2693,150,213],"cake-frame":[608,2693,150,211],"plain-rack":[760,2693,250,208],"cherry-rack":[1012,2693,250,207],"plain-lamp":[1264,2693,150,206],"cherry-lamp":[1416,2693,150,206],"hanok-lamp":[1568,2693,150,206],"hanok-rack":[1720,2693,250,206],"berry-lamp":[1972,2693,150,205],"maple-lamp":[0,2924,150,205],"moon-lamp":[152,2924,150,205],"xmas-lamp":[304,2924,150,205],"sea-rack":[456,2924,250,205],"sea-lamp":[708,2924,150,204],"lotus-lamp":[860,2924,150,204],"berry-rack":[1012,2924,250,204],"maple-rack":[1264,2924,250,203],"moon-rack":[1516,2924,250,201],"lotus-rack":[1768,2924,250,201],"xmas-rack":[0,3131,250,200],"sunny-frame":[252,3131,150,194],"betta-frame":[404,3131,150,179],"plain-frame":[556,3131,150,171],"hanok-frame":[708,3131,150,171],"cherry-frame":[860,3131,150,170],"sea-frame":[1012,3131,150,170],"maple-frame":[1164,3131,150,170],"berry-frame":[1316,3131,150,169],"lotus-frame":[1468,3131,150,168],"moon-frame":[1620,3131,150,167],"xmas-frame":[1772,3131,150,167],"mush-frame":[1924,3131,150,164],"moon-kettle":[0,3333,140,146],"xmas-kettle":[142,3333,140,146],"hanok-kettle":[284,3333,140,145],"sea-kettle":[426,3333,140,145],"berry-kettle":[568,3333,140,145],"maple-kettle":[710,3333,140,145],"lotus-kettle":[852,3333,140,145],"plain-kettle":[994,3333,140,144],"cherry-kettle":[1136,3333,140,144],"cake-kettle":[1278,3333,140,139],"book-kettle":[1420,3333,140,134],"mush-kettle":[1562,3333,140,124],"sunny-kettle":[1704,3333,140,108],"rain-kettle":[1846,3333,140,105],"betta-kettle":[1988,3333,140,104]},"px":{"sea-bed":[0,0,108,105],"sunny-bed":[110,0,108,105],"cherry-bed":[220,0,108,104],"xmas-bed":[0,107,108,104],"berry-bed":[110,107,108,103],"maple-bed":[220,107,108,103],"moon-bed":[0,213,108,103],"lotus-bed":[110,213,108,103],"hanok-bed":[220,213,108,102],"cake-bed":[0,318,108,100],"rain-bed":[110,318,108,99],"book-bed":[220,318,108,99],"cherry-dine":[0,420,100,94],"hanok-dine":[102,420,100,94],"sea-dine":[204,420,100,94],"berry-dine":[0,516,100,94],"maple-dine":[102,516,100,94],"moon-dine":[204,516,100,94],"lotus-dine":[0,612,100,94],"cake-dine":[102,612,100,94],"book-dine":[204,612,100,94],"xmas-dine":[0,708,100,93],"rain-dine":[102,708,100,93],"mush-dine":[204,708,100,93],"sunny-dine":[0,803,100,92],"plain-dine":[102,803,100,91],"betta-bed":[204,803,108,88],"mush-bed":[0,897,108,87],"betta-dine":[110,897,100,87],"plain-bed":[212,897,108,86],"betta-rack":[0,986,62,84],"sunny-rack":[64,986,62,79],"rain-rack":[128,986,62,79],"mush-rack":[192,986,62,79],"cake-lamp":[256,986,38,74],"book-frame":[0,1072,38,73],"book-lamp":[40,1072,38,72],"book-rack":[80,1072,62,71],"cake-rack":[144,1072,62,70],"sunny-lamp":[208,1072,38,65],"betta-lamp":[248,1072,38,57],"rain-frame":[288,1072,38,57],"rain-lamp":[0,1147,38,56],"mush-lamp":[40,1147,38,53],"cake-frame":[80,1147,38,53],"plain-rack":[120,1147,62,52],"cherry-rack":[184,1147,62,52],"hanok-rack":[248,1147,62,52],"plain-lamp":[0,1205,38,51],"cherry-lamp":[40,1205,38,51],"hanok-lamp":[80,1205,38,51],"sea-lamp":[120,1205,38,51],"berry-lamp":[160,1205,38,51],"maple-lamp":[200,1205,38,51],"moon-lamp":[240,1205,38,51],"xmas-lamp":[280,1205,38,51],"lotus-lamp":[0,1258,38,51],"sea-rack":[40,1258,62,51],"berry-rack":[104,1258,62,51],"maple-rack":[168,1258,62,51],"moon-rack":[232,1258,62,50],"xmas-rack":[0,1311,62,50],"lotus-rack":[64,1311,62,50],"sunny-frame":[128,1311,38,48],"betta-frame":[168,1311,38,45],"plain-frame":[208,1311,38,43],"hanok-frame":[248,1311,38,43],"cherry-frame":[288,1311,38,42],"sea-frame":[0,1363,38,42],"berry-frame":[40,1363,38,42],"maple-frame":[80,1363,38,42],"moon-frame":[120,1363,38,42],"xmas-frame":[160,1363,38,42],"lotus-frame":[200,1363,38,42],"mush-frame":[240,1363,38,41],"plain-kettle":[280,1363,35,36],"cherry-kettle":[0,1407,35,36],"hanok-kettle":[37,1407,35,36],"sea-kettle":[74,1407,35,36],"berry-kettle":[111,1407,35,36],"maple-kettle":[148,1407,35,36],"moon-kettle":[185,1407,35,36],"xmas-kettle":[222,1407,35,36],"lotus-kettle":[259,1407,35,36],"cake-kettle":[0,1445,35,35],"book-kettle":[37,1445,35,34],"mush-kettle":[74,1445,35,31],"sunny-kettle":[111,1445,35,27],"rain-kettle":[148,1445,35,26],"betta-kettle":[185,1445,35,26]}}/*END*/;
  const pics = {}; function art(st = View.style) { if (pics[st]) return pics[st]; const i = pics[st] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); for (const id of IDS) World.arrived(id, st); }; i.onerror = () => setTimeout(() => delete pics[st], 9000); i.src = `art/flow/${st}-annex.webp`; return i; }
  function piece(g, id, x, y, w, mid, tall) {                          // mid: 0 발밑, 1 매단 곳이 y
    const im = art(); if (!im.ok) { Scenes.miss++; return; } const c = PLACE[View.style][id]; if (!c) return; if (tall) w = Math.min(w, tall * c[2] / c[3]); const h = w * c[3] / c[2]; g.save(); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(im, ...c, x - w / 2, mid ? y : y - h, w, h); g.restore();
  }
  // 벽지를 물들일 자리는 그림 한 장(annex-wall.webp, 왼쪽이 내 방, 아래 반은 PC의 넓은 그림)으로 안다. bake.py가 만든다
  const up = (sc, q) => ({ ...q, y: Math.min(q.y, sc.H - 118) - 52 });   // 아래 이름표 바로 위. 낮은 화면에서도 겹치지 않는다
  let masks = null; const mask = (id, wide) => { if (!masks) { const i = masks = new Image(); i.onload = () => { i.ok = 1; for (const k of IDS) World.arrived(k, View.style); }; i.onerror = () => setTimeout(() => { masks = null; }, 9000); i.src = 'art/flow/annex-wall.webp'; } if (!masks.ok) { Scenes.miss++; return null; } return { mask: [masks, IDS.indexOf(id) * 390, wide ? 844 : 0, 390, 844], y0: 240, y1: 1210 }; };
  // 커튼: 창이 좁고 길어서 집 꾸미기의 커튼을 그 폭에 맞춰 건다
  function drape(q, t, [x, y, w, h]) {
    q.save(); q.lineWidth = px() ? 2 : 1.2; q.strokeStyle = px() ? '#2c2320' : 'rgba(84,58,36,.85)'; q.fillStyle = t.id === 'hanok' ? '#7a5638' : t.deep; q.beginPath(); q.roundRect(x, y, w, 6, 3); q.fill(); q.stroke(); q.fillStyle = t.trim; for (const X of [x, x + w]) { q.beginPath(); q.arc(X, y + 3, 4.5, 0, 7); q.fill(); q.stroke(); } q.restore();
    const W = 66; for (const r of [0, 1]) Nook.pic(q, t.id + '-curtain', r ? x + w - W - 3 : x + 3, y + 3, W, h - 3, r);
  }
  // 방 그림 위에 벽지, 커튼, 가구를 얹는다. look을 주면 그 차림으로
  function dress(id, look, tall) {
    const fn = (g, w, h, part) => {   // part: 1 벽지만, 2 그 위에 놓는 것만. 넓은 창에서는 가구가 방 그림의 오른쪽 끝을 넘어가서 나누어 그린다(wide.js)
      const R = ROOM[id], o = look || { ...my(id).on, ...Nook.trying }, th = k => Nook.THEME.find(t => t.id === o[k]); const where = o.wall && part !== 2 && mask(id, Fit.wide && !tall); if (where) Nook.ART.wall(g, th('wall'), where); if (part === 1) return;
      const k = px() ? .5 : part ? Math.min(2, devicePixelRatio || 1) : g.canvas.width / w, c = document.createElement('canvas'); c.width = Math.round(w * k * 1.2); c.height = Math.round(h * k); const q = c.getContext('2d'); q.scale(c.width / 468, c.height / 844);
      const box = ([x, y, a, b], [X, Y, A, B], fn) => { q.save(); q.translate(X, Y); q.scale(A / a, B / b); q.translate(-x, -y); fn(); q.restore(); };
      if (o.curtain) drape(q, th('curtain'), R.win); const up = part === 2 ? 34 : 0; if (o.rug) box([176, 607, 172, 46], [R.rug[0], R.rug[1] - up, R.rug[2], R.rug[3]], () => Nook.ART.rug(q, th('rug')));
      for (const p of [...R.own].sort((a, b) => (b.hang || 0) - (a.hang || 0) || a.at[1] - b.at[1])) { const low = p.id === 'bed' || p.id === 'dine', [x, y0, W, tall] = p.at, y = low ? y0 - up : y0; if (low) { const b = p.id === 'bed'; q.fillStyle = 'rgba(52,30,16,.2)'; q.beginPath(); q.ellipse(x - (b ? 4 : 0), y - (b ? 40 : 18), W * (b ? .46 : .4), b ? 26 : 16, 0, 0, 7); q.fill(); } if (o[p.id] || p.id !== 'frame') piece(q, `${o[p.id] || 'plain'}-${p.id}`, x, y, W, p.hang, tall); }
      if (id === 'kitchen' && !look) Cook.table(q, [[262, 640 - up, 54], [326, 652 - up, 54]]); const pic = hungOn(id); if (pic) try { if (!Boon.frame(q, ...WALL[id], pic)) wait(); } catch (e) {}
      if (px()) { const im = q.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : d[i] > 30 ? 60 : 0; q.putImageData(im, 0, 0); }
      g.save(); const s = S().slot; g.imageSmoothingEnabled = !px(); if (s > 1) g.filter = s === 3 ? 'brightness(.62) saturate(.85)' : 'brightness(.94) sepia(.12)'; g.drawImage(c, 0, 0, w * 1.2, h); g.restore();
      if (id === 'myroom' && s > 1) { const [x, y, W] = R.own[1].at, X = x / 390 * w, Y = (y - W * .95) / 844 * h, r = w * .34, e = g.createRadialGradient(X, Y, 0, X, Y, r); e.addColorStop(0, `rgba(255,206,120,${s === 3 ? .62 : .34})`); e.addColorStop(1, 'rgba(255,190,100,0)'); g.save(); g.globalCompositeOperation = px() ? 'source-over' : 'lighter'; g.globalAlpha = px() ? .5 : .75; g.fillStyle = e; g.fillRect(X - r, Y - r, r * 2, r * 2); g.restore(); }   // 저녁부터 스탠드가 켜진다
    }; return Object.assign(fn, { split: 1 });
  }
  // 벽의 액자 하나 [가운데 x, 가운데 y, 너비]. S.annex[방].hang = { f: 베타의 그때 모습, day, bg: 화가의 물감 바탕(내가 고른 베타면 없다) }, 0이면 비워 둔 것
  // 고른 적이 없으면 내 방에는 화가가 그려 준 그림(boon.js)이 걸린다
  let late = 0; const wait = () => { late ||= Pics.came.push(() => { if (at && window.place === 'room') World.redress(); }); };   // 액자 그림이 늦게 오면 그때 다시 건다
  const WALL = { myroom: [346, 370, 74], kitchen: [260, 208, 70] }, gifted = () => typeof Boon !== 'undefined' && Boon.portrait && Boon.portrait();
  const hungOn = id => { const h = (my(id) || {}).hang; return h || (h === undefined && id === 'myroom' && gifted()) || null; };
  function hangOpen() {
    const id = at, m = my(id), p = sheet('벽에 걸 그림', [], { ic: 'frame' }), same = (a, b) => a && b && a.f.id === b.f.id && a.day === b.day && a.bg === b.bg && a.dm === b.dm, done = say => { Core.save(); World.room(); toast(say); };
    const mine = () => { p.close(); World.pickFish('누구 그림을 걸까요', S().fish.slice(), f => { m.hang = { f: Core.slim(f), day: S().day }; Sound.good(); done(`${nameOfFish(f)}의 그림을 걸었어요`); }); };
    const draw = () => {
      const a = hungOn(id), L = Boon.peek().art; p.fill(a ? el('div', { class: 'boonart' }, Boon.framed(a, Math.min(300, innerWidth - 80, innerHeight * .4))) : null, el('p', { class: 'center' }, a ? [el('b', {}, nameOfFish(a.f)), ` ${a.day}일째 모습`] : '벽이 비어 있어요. 걸 그림을 골라 주세요'),
        el('div', { class: a ? 'two' : '' }, a ? btn('내리기', () => { m.hang = 0; Sound.tap(); done('벽을 비웠어요'); draw(); }, 'sub') : null, btn('내 베타 고르기', mine, a ? '' : 'wide')),
        L.length ? [el('h3', { class: 'part' }, '화가가 그려 준 그림'), el('div', { class: 'boonarts' }, L.map((x, i) => el('button', { type: 'button', 'aria-pressed': String(!!same(x, a)), 'aria-label': `${nameOfFish(x.f)} ${x.day}일째 그림 걸기`, onclick: () => { if (id === 'myroom') { Boon.B().hang = i; delete m.hang; } else m.hang = { f: x.f, day: x.day, bg: x.bg }; Sound.good(); done('벽에 걸었어요'); draw(); } }, Boon.framed(x, 84))))] : null,
        (D => D.length ? [el('h3', { class: 'part' }, '베타의 꿈'), el('div', { class: 'boonarts' }, D.map(x => el('button', { type: 'button', 'aria-pressed': String(!!same(x, a)), 'aria-label': `${nameOfFish(x.f)}의 꿈 걸기`, onclick: () => { m.hang = x; Sound.good(); done('벽에 걸었어요'); draw(); } }, Boon.framed(x, 84))))] : null)(Dream.hangs()));
    }; draw(); return p;
  }
  // 걸린 그림을 누르거나, 빈 벽의 이름표를 누르면 고르는 창이 열린다
  const wallSpot = (sc, label) => {
    const [x, y, w] = WALL[at], X = sc.x + x / 390 * sc.w, Y = sc.y + y / 844 * sc.h, W = Math.max(44, w / 390 * sc.w), H = Math.max(44, w * .8 / 844 * sc.h); d = door(sc, 1); if (!sc.wide && Y < d.y) return null;   // 키가 낮은 화면의 주방은 그 벽이 위쪽 단추 줄에 가린다
    const free = b => { if (sc.wide) b.dataset.free = 1; return b; };   // 넓은 창에서는 오늘 줄이 왼쪽에만 있어 밀려 내려가지 않아도 된다(world.js)
    if (!hungOn(at)) return free(label(sc.wide ? { x: X - 55, y: Y - 22, w: 110, h: 44 } : at === 'kitchen' ? { x: sc.W - 192, y: Y - 22, w: 110, h: 44 } : { x: sc.W - 112, y: Math.max(Y - 22, d.y + 46), w: 110, h: 44 }, '그림 걸기', hangOpen, 0, 0, 'hang'));
    return free(el('button', { class: 'spot', 'aria-label': '벽에 걸 그림 바꾸기', style: `left:${X - W / 2}px;top:${Y - H / 2}px;width:${W}px;height:${H}px`, onclick: () => { Sound.tap(); hangOpen(); } }));
  };
  // 고르는 칸의 물건 그림
  const thumb = (t, p, c) => Scenes.late(c, g => { const W = c.width, H = c.height, b = PLACE[View.style][`${t.id}-${p.id}`]; g.fillStyle = '#f0e2c4'; g.fillRect(0, 0, W, H); if (!b) return; const k = Math.min(W / b[2], H / b[3]) * .9; piece(g, `${t.id}-${p.id}`, W / 2, (H + b[3] * k) / 2, b[2] * k); });
  // 증축 창의 방 그림. 처음 지었을 때의 모습 그대로다
  const view = (id, W, H) => Scenes.late(el('canvas', { width: W, height: H, style: 'width:100%;height:auto;display:block', role: 'img', 'aria-label': `${ROOM[id].name}의 모습` }), g => { const w = W, h = w * 844 / 390; g.translate(0, H - h * .885); Scenes.paint(g, id, w, h, { ...World.look(), phase: 1, rain: false }); plainly(id)(g, w, h); });
  const plainly = id => (g, w, h) => { const c = document.createElement('canvas'), s = S(), was = s.slot; c.width = w; c.height = Math.round(h); s.slot = 1; try { dress(id, my(id) ? my(id).on : {}, 1)(c.getContext('2d'), w, h); } finally { s.slot = was; } g.drawImage(c, 0, 0, w, h); };

  // ---------- 짓기 ----------
  function open() {
    const p = sheet('집 증축', [], { full: true }), draw = () => {
      const s = S(), a = N(), n = next(); p.fill(el('p', { class: 'row' }, pict('moon'), el('span', { class: 'grow' }, '하룻밤이면 다 지어요')), el('div', { style: `display:grid;gap:12px;grid-template-columns:repeat(${Fit.wide ? 2 : 1},minmax(0,1fr))` }, IDS.map(id => {
        const R = ROOM[id], has = built(id), on = a.work && a.work.id === id, less = R.cost - s.coin; return el('div', { class: 'note annexcard' }, el('div', { class: 'tank' }, view(id, 640, Fit.wide ? 480 : 580)), el('p', { class: 'annexwhy' }, R.why), el('div', { class: 'annexdoes' }, R.does.map(([ic, t]) => el('span', {}, pict(ic), t))), el('div', { class: 'row', style: 'flex-wrap:nowrap' }, el('span', { class: 'grow' }, el('b', { style: 'display:block' }, R.name), has || on ? null : el('small', { class: 'muted' }, id !== n ? `${ROOM[n].name} 다음에 지어요` : less > 0 ? `${less.toLocaleString()}코인 모자라요` : '')),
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
  function sign(sc, label) { const s = S(); if (s.act < 2 || !built('myroom') && !(s.annex && s.annex.work) && s.day < 15 && !(s.day > 7 && s.coin >= 3000)) return null; const b = built('myroom'), e = edge(sc, 1, .695); if (!sc.wide && (sc.H < 740 || sc.W > 480)) e.y = 180 + Math.max(0, sc.H - 488) * .54; return label(e, b ? '내 방' : '증축', () => b ? go('myroom') : open(), !!fresh(), 0, b ? 'myroom' : 'annex'); }
  // 새 방의 이름표들
  function ui(sc, label, spot) {
    const R = ROOM[at], f = fishOf(at), t = spot('tank'), tag = label(t, f ? Couple.names(f) : '어항 놓기', () => { if (!f) return choose(); World.stageFull(); Home.enter(); }, f && !Core.cared(), true, f ? '' : 'tank'), to = at === 'myroom' ? 'kitchen' : '';
    if (f) { const q = tag.querySelector('span'); if (Couple.of(f)) { q.classList.add('coupleroom'); q.firstChild.replaceWith(...Couple.plates(f)); } else q.prepend(sexMark(f)); }
    return [Home.top(), tag, wallSpot(sc, label), label(door(sc, 0), at === 'myroom' ? HOME : ROOM.myroom.name, () => go(at === 'myroom' ? '' : 'myroom'), 0, 0, at === 'myroom' ? 'door' : 'myroom'), to ? label(door(sc, 1), built(to) ? ROOM[to].name : '증축', () => built(to) ? go(to) : open(), !!fresh(), 0, built(to) ? 'kitchen' : 'annex') : label(door(sc, 1), HOME, () => go(''), 0, 0, 'door'),
      f ? label(sc.wide ? edge(sc, 1, .6, 124) : { x: t.x + t.w / 2 - 66, y: t.y + t.h + 10, w: 132, h: 44 }, '어항 바꾸기', choose, 0, 0, 'tank') : null, label(edge(sc, 0, .845), '꾸미기', () => Nook.open(), 0, 0, 'nook'), at === 'myroom' ? label(up(sc, edge(sc, 1, .845, 124)), '꿈 보기', () => Dream.open(), Dream.fresh(f), 0, 'dream') : label(edge(sc, 1, .8, 124), '젤리 만들기', () => Cook.open(), 0, 0, 'jelly'), at === 'myroom' ? label(edge(sc, 1, .845), '잠자기', () => Home.dayOpen(), 0, 0, 'myroom') : label(edge(sc, 1, .54, 124), '잎물 우리기', brew, 0, 0, 'kitchen'), Daily.strip(), Home.bar()];
  }
  // 어항이 없는 방에서는 무대를 숨긴다
  const show = () => { const f = fishOf(at); if (!f) $('#stage').style.visibility = 'hidden'; stage.glass = 3; stage.world(1, 1); };
  // 집 꾸미기 창이 지금 방의 것을 다루게 한다
  const now = () => at && built(at) ? { ...ROOM[at], parts: parts(at), on: my(at).on, full: my(at).full, gift: GIFT, spans: { wall: [170, 480], curtain: [170, 420], rug: [700, 780], ...Object.fromEntries(ROOM[at].own.map(p => [p.id, p.span])) } } : null;
  return { fresh, brew, pour, pale, ROOM, GIFT, enter, leave, go, now, dress, thumb, piece, open, sign, ui, show, choose, morning, news, todo, holds, where, roomOf, built, tankOf, is: id => IDS.includes(id), set at(v) { at = v; }, get at() { return at; }, art };
})();
