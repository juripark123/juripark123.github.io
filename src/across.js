// 물 건너 동네: 마을을 거의 다 가꾼 뒤 다리를 놓고 건너가는 새 땅. 수족관, 수련 온실, 정자를 세운다
// S.across = { bridge: 놓은 날, aqua, green, gazebo: 세운 날 }, S.today.picnic = 오늘 정자에서 차를 마셨음
const Across = (() => {
  const S = () => Core.S, FROM = 15;
  const PLAN = [
    { id: 'bridge', name: '물 건너는 다리', cost: 500, mats: { wood: 4, stone: 3 }, perk: '물 건너 새 동네로 가요' },
    { id: 'aqua', name: '물빛 수족관', cost: 1200, mats: { stone: 6, wood: 4, shell: 3 }, perk: '베타를 전시해요. 옮긴 만큼 집 어항에 자리가 나고, 날마다 입장료가 모여요', at: [.755, .478, .4], lot: [55.8, 31.4, 39.6, 17.8] },
    { id: 'green', name: '수련 온실', cost: 900, mats: { wood: 6, weed: 8 }, perk: '수련을 섞어 새 꽃을 피워요', at: [.247, .736, .38], lot: [4.8, 56.4, 39.6, 18.6] },
    { id: 'gazebo', name: '물가 정자', cost: 700, mats: { wood: 8, straw: 8 }, perk: '이웃과 차를 마시며 더 가까워져요', at: [.283, .2, .27], lot: [5.4, 3.6, 45, 17.2] }];
  const has = id => !!(S().across || {})[id], built = () => PLAN.filter(p => has(p.id)).length, on = () => S().act >= 2 && (has('bridge') || S().day >= FROM || Town.PLAN.filter(p => Town.has(p.id)).length >= 3);
  const lack = x => Object.entries(x.mats).filter(([k, n]) => (S().mats[k] || 0) < n), can = x => S().coin >= x.cost && !lack(x).length;
  function build(id) { const x = PLAN.find(p => p.id === id), s = S(); if (has(id) || !can(x) || id !== 'bridge' && !has('bridge')) return false; s.coin -= x.cost; for (const [k, n] of Object.entries(x.mats)) Core.give(k, -n); (s.across = s.across || {})[id] = s.day; s.vital += 10; Core.save(); return true; }

  // ---------- 그림 ----------
  const pics = {};
  function image(name) { const st = View.style, k = st + '-' + name; if (pics[k]) return pics[k]; const i = pics[k] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); }; i.onerror = () => { i.bad = 1; setTimeout(() => delete pics[k], 9000); }; i.src = `art/flow/${k}.webp`; return i; }
  // 건물과 수련 한 장. (x, y)는 가운데(foot이면 바닥 가운데), n은 너비. 그림은 소품 모음(새그림셋.py)에 있다
  const spot = id => THINGS[View.style][id === 'green' ? 'greenh' : id];
  function draw(g, id, x, y, n, foot) { const [, , w, h] = spot(id), H = n * h / w; g.imageSmoothingQuality = 'high'; Pics.fit(g, id === 'green' ? 'greenh' : id, x, foot ? y - H / 2 : y, n, H); }
  const back = (p, name) => { p.el.classList.add('scenic'); p.box.style.background = Scenes.veil(`art/flow/${View.style}-${name}.webp`, name) + ' #dfe6cf'; };
  const thumb = (id, n = 84) => id === 'bridge' ? Easy.decor('bridge', n) : Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.scale(2, 2); const [, , w, h] = spot(id); draw(g, id, n / 2, n / 2, n * Math.min(1, w / h)); });

  // 세운 날 밤 창에 거는 그림: 동네 지도에서 그 자리만 크게
  function card(id, w, h) {
    const x = PLAN.find(p => p.id === id), at = x.at || [.55, .955, .36], cw = Math.min(900, at[2] * 900 * 1.8), ch = cw * h / w, cx = Math.max(0, Math.min(900 - cw, at[0] * 900 - cw / 2)), cy = Math.max(0, Math.min(1600 - ch, at[1] * 1600 - ch * .82));
    return Scenes.late(el('canvas', { width: w * 2, height: h * 2, style: `width:${w}px;display:block;max-width:100%;height:auto;aspect-ratio:${w}/${h}` }), g => { const im = image('across'); if (!im.ok) { Scenes.miss++; return; } const z = w * 2 / cw; g.scale(z, z); g.translate(-cx, -cy); g.imageSmoothingEnabled = true; g.drawImage(Scenes.inSeason(im, View.style + '-across', Core.season()), 0, 0, 900, 1600); for (const p of PLAN) if (p.at && has(p.id)) draw(g, p.id, p.at[0] * 900, p.at[1] * 1600, p.at[2] * 900, 1); });
  }

  // ---------- 세우기 ----------
  function plan(x, done) {
    const s = S(), q = sheet(x.name, [el('div', { class: 'note buyplan' }, thumb(x.id, 130), el('b', {}, x.perk), el('span', { class: 'price' }, `${x.cost.toLocaleString()}코인`), el('div', { class: 'stuff' }, Object.entries(x.mats).map(([k, n]) => el('span', { class: (s.mats[k] || 0) >= n ? 'ok' : '', role: 'img', 'aria-label': `${ITEMS.find(i => i.id === k).name} ${s.mats[k] || 0}/${n}` }, World.pic(k, 34, 'item'), el('b', {}, `${s.mats[k] || 0}/${n}`)))), Object.entries(x.mats).filter(([k, n]) => (s.mats[k] || 0) < n && Land.where(k)).map(([k]) => el('small', { class: 'muted center' }, `${ITEMS.find(i => i.id === k).name} 줍는 곳 : ${Land.where(k)}`)), s.coin >= x.cost ? null : el('span', { class: 'row', style: 'flex-wrap:nowrap;width:100%' }, pict('coin'), el('span', { class: 'meter grow' }, el('i', { style: `width:${Math.min(100, s.coin / x.cost * 100)}%` }))))],
      { foot: [btn(x.id === 'bridge' ? '다리 놓기' : '세우기', () => { if (!build(x.id)) return toast(s.coin < x.cost ? `코인이 ${(x.cost - s.coin).toLocaleString()}개 더 있으면 지을 수 있어요` : '재료가 모자라요. 모험에서 주워 와요'); q.close(); Sound.build(); done(); }, can(x) ? 'wide' : 'sub wide')] }); return q;
  }
  let map = null; const leave = () => { if (map && map.el.isConnected) map.close(); map = null; };
  function open() {
    if (!has('bridge')) return plan(PLAN[0], () => { Home.ui(); open(); }); const p = map = sheet('물 건너 동네', [], { full: true, onclose: () => { map = null; Gather.forget(); Home.ui(); if (window.place === 'village') World.ui(true); } }); p.el.classList.add('scenic', 'acrossmap'); Sound.hold('field', p.el);
    const go = { aqua: Aqua.open, green: Lily.open, gazebo }, mark = { aqua: () => !!Aqua.todo() || Aqua.days() > 0 && Aqua.all().length > 0, green: Lily.dot, gazebo: () => !!Pal.waiting() || !S().today.picnic && Lily.has() && Lily.stock().length > 0 };
    function draw_(born) {
      const c = el('canvas', { width: 900, height: 1600 }); Scenes.late(c, g => { const im = image('across'); if (!im.ok) { Scenes.miss++; if (!Scenes.mist(g, 'across', 0, 0, 900, 1600)) return; Scenes.mists++; } else { g.imageSmoothingEnabled = true; g.drawImage(Scenes.inSeason(im, View.style + '-across', Core.season()), 0, 0, 900, 1600); } for (const x of PLAN) if (x.at && has(x.id)) draw(g, x.id, x.at[0] * 900, x.at[1] * 1600, x.at[2] * 900, 1); Marsh.dry(g); School.house(g); if (S().slot > 1) { g.fillStyle = S().slot === 3 ? 'rgba(20,28,72,.42)' : 'rgba(190,90,40,.16)'; g.fillRect(0, 0, 900, 1600); } });
      const cw = p.box.clientWidth, wide = Math.round(Math.max(cw, Math.min(cw * 1.22, p.box.clientHeight * 9 / 16))); p.fill(el('div', { class: 'acmap', style: `width:${wide}px;margin-left:${Math.round((cw - wide) / 2)}px` }, c, PLAN.filter(x => x.at).map(x => { const y = has(x.id), w = x.at[2] * 100, [bl, bt, bw, bh] = y ? [x.at[0] * 100 - w / 2, x.at[1] * 100 - 20, w, 21] : x.lot; return el('button', { type: 'button', class: 'spot2' + (y ? '' : ' lot') + (born === x.id ? ' pop' : ''), style: `left:${bl}%;width:${bw}%;top:${bt}%;height:${bh}%`, 'aria-label': y ? x.name : `${x.name} 세우기`, onclick: () => { Sound.tap(); y ? go[x.id]() : plan(x, () => draw_(x.id)); } }, el('span', { class: 'acsign' }, y ? null : el('b', { class: 'plus' }, '+'), x.name.split(' ')[1], y && mark[x.id]() || !y && can(x) ? el('i', { class: 'dot' }) : null)); }), Marsh.sign(), School.sign(), Gather.badge(() => { if (p.el.isConnected) draw_(); })));
    }
    draw_(); p.redraw = () => draw_(); return p;
  }

  // ---------- 정자 ----------
  // 이웃마다 좋아하는 수련
  const LIKE = { granny: 'l1', bro: 'l7', sis: 'l3', doctor: 'l6', boat: 'l9', peddler: 'l8', guest1: 'l2', guest2: 'l5', guest3: 'l4', guest4: 'l1' };
  function tea(who, id) { const l = Lily.L(), s = S(); if (s.today.picnic || !(l.own[id] > 0)) return 0; l.own[id]--; s.today.picnic = 1; const n = LIKE[who] === id ? 5 : 2; Pal.add(who, n); if (n > 2) (s.across.like = s.across.like || {})[who] = 1; s.vital += 1; Core.save(); return n; }
  function gazebo() {
    const p = sheet('물가 정자', [], { full: true, ic: 'tea', onclose: () => { if (map && map.redraw) map.redraw(); } }), folk = () => Object.keys(LIKE).filter(id => Bond.WHO[id]);
    const tale = id => { Bond.hear(id); draw(); };   // 들려줄 이야기가 있는 이웃은 차보다 이야기가 먼저다
    function sit(who) {
      if (Pal.full(who)) return toast('이미 평생 친구예요'); if (S().today.picnic) return toast('내일 또 차를 마셔요'); const L = Lily.has() ? Lily.stock() : []; if (!L.length) return toast(Lily.has() ? '함께 볼 수련이 없어요. 온실에서 피워 와요' : '온실을 세우고 수련을 가져와요', 3200); const known = (S().across.like || {})[who];
      const q = sheet('어떤 꽃을 띄울까요', el('div', { class: 'tiles c3' }, L.map(id => Easy.tile(Lily.pic(id, 88), Lily.NAME[id].replace(' 수련', ''), () => { const n = tea(who, id); if (!n) return; q.close(); Sound.clink(); setTimeout(n > 2 ? Sound.love : Sound.good, 380); sheet('차 한 잔', [World.portrait(who, n > 2 ? '"내가 가장 좋아하는 꽃이에요!"' : '"꽃이 참 곱네요."'), el('div', { class: 'teacup' }, Lily.pic(id, 150)), el('div', { class: 'tiles c3 mid' }, Easy.loot(icon('heart'), '마음', `+${n}`))], { tap: 1 }); draw(); }, { badge: known && LIKE[who] === id ? '♥' : Lily.L().own[id] }))));
    }
    function draw() {
      const w = Pal.waiting(); p.fill(w ? el('button', { type: 'button', class: 'note row parcel', onclick: () => { Sound.tap(); Pal.parcel(draw); } }, pict('gift'), el('b', { class: 'grow' }, '소포가 와 있어요'), el('i', { class: 'dot' })) : null, el('p', { class: 'center' }, S().today.picnic ? '오늘은 차를 마셨어요' : '누구와 차를 마실까요'),
        el('div', { class: 'folk' }, folk().map(id => { const on = Pal.on(id), v = on ? Pal.pct(id) : Bond.ready(id) ? 100 : Math.round(Bond.points(id) / [4, 10][Math.min(1, ((S().bond || {})[id] || {}).told || 0)] * 100); return el('button', { type: 'button', class: 'tile', 'aria-label': `${World.person(id).name}. 마음 ${Bond.points(id)}${Bond.ready(id) ? '. 들려줄 이야기가 있어요' : ''}`, onclick: () => { Sound.tap(); Bond.ready(id) ? tale(id) : sit(id); } }, el('span', { class: 'face' }, Easy.face(id, 64), Bond.ready(id) ? el('span', { class: 'why' }, pict('talk')) : (S().across.like || {})[id] ? el('span', { class: 'why' }, Lily.pic(LIKE[id], 24)) : null), el('span', { class: 'nm' }, World.person(id).name.split(' ').pop()), el('span', { class: 'heartbar', style: `--v:${Math.min(100, v)}%` }), on ? Pal.pips(id) : null); })));
    }
    draw(); return p;
  }

  // 마을 지도의 표지. 다른 이름표와 겹치지 않는 아래쪽 빈 풀밭에 선다
  function sign(lay, scene, signs) {
    if (!on()) return; const tall = scene.art === 'village-map', A = scene.map.across, x = (A ? A[0] : tall ? Plants.on() ? .4 : .24 : .5) * scene.W, tray = $('#ui .tray'), y = Math.min(scene.map.y + (A ? A[1] : tall ? Plants.on() ? .862 : .845 : .885) * scene.map.h, tray ? tray.offsetTop - 28 : 1e4), dot = !has('bridge') ? can(PLAN[0]) : !!todo() || PLAN.some(p => !has(p.id) && can(p)), b = el('button', { class: 'spot', 'aria-label': '물 건너 동네', style: `left:${x - 55}px;top:${y - 22}px;width:110px;height:44px;align-items:center`, onclick: () => { Sound.tap(); open(); } }, el('span', { class: 'sign' }, (c => { c.style.cssText += ';position:static;flex:none'; return c; })(Easy.decor('bridge', 26)), el('em', {}, '물 건너'), dot ? el('i', { class: 'dot' }) : null)); lay.append(b); signs.push([x - 55, x + 55, y - 22, y + 22]);
  }
  // "오늘" 줄에 한 가지만
  function todo() { if (!has('bridge')) return null; return Gather.todo() || Lily.todo() || (has('gazebo') && Pal.waiting() ? { pic: 'gift', name: '정자에 소포가 왔어요', fn: gazebo, why: 'tea' } : null) || Aqua.todo(); }
  // 처음 다리를 놓을 수 있게 된 이틀은 알린다
  function news() { const s = S(); if (!on() || has('bridge')) return null; s.canBridge = s.canBridge || s.day; return s.day - s.canBridge < 3 || can(PLAN[0]) ? { pic: 'bridge', name: '물 건너 새 동네로 가는 다리 놓기', fn: open, why: 'star' } : null; }
  return { PLAN, LIKE, has, on, built, build, can, open, leave, draw, image, back, card, thumb, gazebo, tea, sign, todo, news };
})();
