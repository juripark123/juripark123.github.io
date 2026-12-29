// 이웃마다 하나뿐인 특별한 보답. 사연 둘을 다 들은 이웃이 저마다 다른 일을 함께해 준다. 하루의 칸은 쓰지 않는다. 장면은 boonplay.js
// S.boon = { use: { 주민: { n: 한 번, day: 마지막 날, seen: 소개를 봄 } }, cv: [깎은 장식 { p: 모양, c: 색 }], star: 모은 별빛, pig: 저금통의 코인, bread: 남은 빵,
//            art: [초상화 { f, day, bg }], hang: 걸어 둔 초상화 번호, seat: { 물가에서 만난 동물: 1 }, want: 상인에게 부탁한 것 { id, day }, map: 찾은 보물 수 }
const Boon = (() => {
  const S = () => Core.S, NEW = () => ({ use: {}, cv: [], star: 0, pig: 0, bread: 0, art: [], hang: 0, seat: {}, want: null, map: 0 });
  const B = () => { const s = S(); return s.boon = s.boon || NEW(); }, peek = () => S().boon || NEW(), of = id => peek().use[id] || { n: 0, day: -99 };
  const CARVES = 6, JAR = 60, PIG = 50, ARTS = 12, WOOD = ['bofish', 'bosnail', 'botower'], WOODS = ['물고기', '달팽이', '작은 탑'], SEATS = ['sparrow', 'squirrel', 'duck', 'dragonfly', 'bfly', 'treefrog', 'leapfish', 'snail'];

  // ---------- 그림: art/flow/{wc,px}-boon.webp (합치기/이웃보답/bake.py) ----------
  const PLACE = /*PLACE*/{"wc": {"bolog": [0, 0, 400, 398, 21], "boeye": [402, 0, 394, 394, 21], "boprow": [0, 400, 440, 376, 21], "bowash0": [442, 400, 400, 320, 21], "bowash1": [0, 778, 400, 320, 21], "bowash2": [402, 778, 400, 320, 21], "bowash3": [0, 1100, 400, 320, 21], "boscope": [402, 1100, 159, 300, 21], "bojar": [563, 1100, 138, 291, 21], "botower": [703, 1100, 134, 280, 21], "bobrush": [839, 1100, 20, 260, 21], "boflag": [861, 1100, 300, 251, 21], "boframe": [0, 1422, 280, 230, 21], "bopig": [282, 1422, 270, 214, 21], "bobread": [554, 1422, 300, 187, 21], "bosnail": [856, 1422, 262, 186, 21], "bofish": [0, 1654, 284, 171, 21], "bohole": [286, 1654, 120, 72, 21]}, "px": {"boeye": [0, 0, 150, 150, 21], "bolog": [152, 0, 120, 119, 21], "boprow": [0, 152, 120, 102, 21], "bowash0": [122, 152, 120, 96, 21], "bowash1": [0, 256, 120, 96, 21], "bowash2": [122, 256, 120, 96, 21], "bowash3": [0, 354, 120, 96, 21], "boframe": [122, 354, 116, 95, 21], "botower": [240, 354, 40, 84, 21], "bojar": [282, 354, 40, 84, 21], "boscope": [0, 452, 45, 84, 21], "bopig": [47, 452, 104, 82, 21], "bobrush": [153, 452, 6, 76, 21], "boflag": [161, 452, 84, 70, 21], "bosnail": [247, 452, 84, 60, 21], "bobread": [0, 538, 84, 52, 21], "bofish": [86, 538, 84, 51, 21], "bohole": [172, 538, 34, 20, 21]}}/*PLACE*/;
  for (const st of ['wc', 'px']) Object.assign(THINGS[st], PLACE[st]);
  // 이웃 장식. 어디서도 사거나 만들 수 없다. 깎은 장식은 여섯 개까지 번호로 저장한다
  DECOR.push(
    { id: 'starjar', name: '별빛 유리병', cat: 'home', size: .3, use: 'glow', glow: [0, -.42], tint: '255,226,140', price: null, craft: null, mood: ['light', 'cool'], text: '뱃사공과 별못에서 모은 별빛이 들어 있어요.' },
    { id: 'starflag', name: '별표 깃발', cat: 'deco', size: .36, use: 'around', price: null, craft: null, mood: ['light', 'warm'], text: '꼬마가 보물 지도의 별표 자리에 꽂아 두던 깃발이에요.' },
    { id: 'emptyseat', name: '작은 빈 의자', cat: 'wood', size: .34, use: 'rest', pad: [.3, .92], price: null, craft: null, mood: ['warm', 'dark'], text: '할아버지가 베타 자리로 만들어 준 의자예요. 올라앉아 쉬어요.' },
    ...Array.from({ length: CARVES }, (_, i) => ({ id: 'carve' + i, name: '내 나무 조각', cat: 'wood', size: .28, use: 'around', price: null, craft: null, mood: ['warm'], text: '잡화점 오빠와 함께 깎고 내 색으로 칠했어요.' })));
  const ART = { starjar: 'bojar', starflag: 'boflag', emptyseat: 'bench' };
  // 맨 나무 그림에 색을 곱한다. 나뭇결과 그늘이 남는다
  const woods = new Map();
  function wood(part, color, st = View.style) {
    const key = [st, part, color].join(), old = woods.get(key); if (old) return old; const a = Pics.art(part, st); if (!a) return null;
    const c = document.createElement('canvas'); c.width = a.w; c.height = a.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h);
    if (color) { const m = g.getImageData(0, 0, a.w, a.h), d = m.data, C = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)); for (let i = 0; i < d.length; i += 4) { const y = Math.min(1.12, (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 178); for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * .12 + C[j] * y * .88; } g.putImageData(m, 0, 0); } if (woods.size > 60) woods.clear(); woods.set(key, c); return c;
  }
  { const old = Scenes.decor; Scenes.decor = (g, id, size, o = {}) => {
    if (ART[id]) { if (!Pics.draw(g, ART[id], size, { style: o.style || 'wc', foot: 1 })) old(g, 'pebble', size, o); return; }
    if (!/^carve\d$/.test(id)) return old(g, id, size, o); const v = peek().cv[+id.slice(5)] || { p: 0, c: '' }, c = wood(WOOD[v.p], v.c, o.style || 'wc'); if (!c) return;
    const k = size / Math.max(c.width, c.height); g.save(); g.imageSmoothingEnabled = o.style !== 'px'; g.imageSmoothingQuality = 'high'; g.drawImage(c, -c.width * k / 2, -c.height * k, c.width * k, c.height * k); g.restore();
  }; }
  // 작은 그림 한 칸
  const pic = (id, n = 56) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px;flex:none` }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, id, n * .94); });

  // ---------- 이웃마다 하나 ----------
  const brood = k => Core.broodsNow().find(n => n.step < Core.GROW && n.kids && n.kids.length > 2 && !n[k] && Core.byId(n.a) && Core.byId(n.b)) || null, week = (id, gap = 7) => Math.max(0, of(id).day + gap - S().day), later = (id, gap) => week(id, gap) ? `${week(id, gap)}일 뒤에` : '';
  const LIST = {
    granny: { name: '치어 골라 보기', perk: '바라는 모습의 새끼가 늘어요', pic: 'fry', go: '골라 보기', say: '떼가 자라거든 부르렴. 네가 바라는 모습을 내가 같이 봐 주마.', no: () => brood('eye') ? '' : '치어가 클 때' },
    boat: { name: '별못 밤배', perk: '별빛을 모아 유리병을 채워요', pic: 'bojar', go: '배 타기', say: '별이 내려앉는 못이 있다. 아무나 안 태운다. 저녁에 와라.', no: () => later('boat') || (S().slot < 2 ? '저녁부터' : '') },
    bro: { name: '나무 깎기', perk: '내 색으로 칠한 어항 장식', pic: 'bofish', go: '깎아 보기', say: '이제 너한테도 칼 쥐는 법을 알려 줄게. 색은 네가 골라!', no: () => peek().cv.length >= CARVES ? '여섯 개를 다 깎았어요' : later('bro') },
    sis: { name: '둘만의 저금통', perk: '가게에서 쓴 코인의 10분의 1이 모여요', pic: 'bopig', go: '흔들기', say: '네 저금통도 하나 만들었어. 우리 가게에서 쓰는 만큼 내가 조금씩 넣어 줄게.', no: () => pig() < PIG ? `${pig()} / ${PIG}코인` : '' },
    doctor: { name: '현미경 보기', get perk() { return scopeLeft() ? '새 변이가 나올 확률이 올라요' : '새 변이의 확률을 끝까지 올렸어요'; }, pic: 'boscope', go: '들여다보기', say: '내 현미경을 만져도 되는 사람은 자네뿐일세. 자주 볼수록 남다른 아이를 잘 알아보게 된다네!', no: () => brood('scope') ? '' : '치어가 클 때' },
    peddler: { name: '구해 주세요', perk: '바라는 물건을 다음에 구해 와요', pic: 'sack', go: '부탁하기', say: '갖고 싶은 게 있으면 말만 해요. 세상 끝에서라도 찾아올게요.', no: () => { const w = peek().want; return w && S().day < w.day + 7 ? '구하러 다니는 중' : ''; } },
    guest1: { name: '물고기빵 굽기', perk: '빵이 있으면 하루에 한 번, 시간이 그대로예요', pic: 'bobread', go: '굽기', say: '너한테만 화덕을 맡겨 보마. 노릇할 때 꺼내는 거란다.', no: () => later('guest1') },
    guest2: { name: '베타 초상화', perk: '내 베타를 그림으로 남겨요', pic: 'boframe', go: '그리기', say: '당신 베타를 그리고 싶어요. 마지막 색은 같이 칠해요.', no: () => later('guest2') },
    guest3: { name: '보물찾기', perk: '꼬마가 숨긴 보물을 찾아요', pic: 'boflag', go: '찾으러 가기', say: '내가 보물 숨겨 놨다! 지도 보여 줄 테니까 같이 찾자!', no: () => later('guest3') },
    guest4: { name: '빈 의자', perk: '함께 앉아 쉬면 베타들도 기운이 나요', pic: 'bench', go: '앉기', say: '자네 자리는 늘 비워 두지. 가만히 앉아 있으면 손님들이 온다네.', no: () => later('guest4', 4) } };
  // 현미경: 끝까지 볼 때마다 새 변이의 확률이 SCOPE만큼, SCOPES번까지 쌓인다. 본 횟수로 세므로 예전에 본 것도 친다
  const SCOPE = .005, SCOPES = 10, scoped = () => Math.min(SCOPES, of('doctor').n || 0) * SCOPE, scopeLeft = () => SCOPES - Math.min(SCOPES, of('doctor').n || 0), percent = v => `${Math.round(v * 1000) / 10}%`;
  const scopeBar = () => el('span', { class: 'meter', role: 'img', 'aria-label': `현미경 ${SCOPES - scopeLeft()} / ${SCOPES}` }, el('i', { style: `width:${(SCOPES - scopeLeft()) / SCOPES * 100}%` }));
  const on = id => !!LIST[id] && ((S().bond || {})[id] || {}).told >= 2, pig = () => of('sis').seen || of('sis').n ? peek().pig : 0, can = id => on(id) && !LIST[id].no();
  const used = id => { const u = B().use; u[id] = { ...(u[id] || {}), n: (u[id] ? u[id].n || 0 : 0) + 1, day: S().day, seen: 1 }; S().vital += 1; };
  const start = id => { if (can(id)) BoonPlay[id](); };
  const heard = id => Math.min(2, ((S().bond || {})[id] || {}).told || 0);
  // 이웃과 이야기하는 창의 한 줄. 아직이면 무엇이 기다리는지만 흐리게 보인다
  function row(id, close) {
    const x = LIST[id]; if (!x || S().act < 2) return null; const open = on(id), no = open ? x.no() : '';
    const line = open ? x.perk : '사연 둘을 들으면 함께해요', more = !open ? null : id === 'guest2' && peek().art.length ? btn('그림', () => showArt(), 'sub mini') : null;
    return el('div', { class: 'note boonrow' + (open ? '' : ' yet') }, pic(x.pic, 50), el('div', { class: 'grow' }, el('b', {}, x.name), more ? null : el('small', {}, line), id === 'boat' && open ? el('span', { class: 'meter', role: 'img', 'aria-label': `별빛 ${peek().star} / ${JAR}` }, el('i', { style: `width:${peek().star / JAR * 100}%` })) : null, id === 'doctor' && open ? [el('small', {}, `지금 ${percent(Core.novelOdds())}`), scopeBar()] : null, id === 'guest1' && peek().bread ? el('small', { class: 'row' }, pic('bobread', 22), `${peek().bread}개 남음`) : null), more,
      !open ? el('span', { class: 'told2', role: 'img', 'aria-label': `사연 ${heard(id)}/2` }, '♥'.repeat(heard(id)) + '♡'.repeat(2 - heard(id))) : no ? el('span', { class: 'wait' }, no) : btn(id === 'peddler' && peek().want ? '받기' : x.go, () => { close(); start(id); }));
  }
  // 처음 열릴 때 한 번 소개한다
  function hello(id) {
    const x = LIST[id]; if (!on(id)) return; const b = B(); if (id === 'sis' && !of('sis').seen) b.pig += PIG; b.use[id] = { n: 0, day: -99, ...(b.use[id] || {}), seen: 1 }; Core.save(); Sound.love(); const ok = can(id), no = x.no();
    const p = sheet(`${World.person(id).name}의 특별한 보답`, [World.portrait(id, `"${x.say}"`), el('div', { class: 'note boonrow' }, pic(x.pic, 64), el('div', { class: 'grow' }, el('b', {}, x.name), el('small', {}, x.perk), ok ? null : el('small', {}, no)))], { ic: 'gift', foot: [btn(ok ? x.go : '고마워요', () => { p.close(); if (ok) start(id); }, 'wide')], onclose: () => Home.ui() });
  }
  // 예전 저장에서 이미 열린 보답은 하루에 한 사람씩 오늘 줄에서 알린다
  function todo() {
    const s = S(); if (s.act < 2 || s.day < 4) return null; const yet = Bond.here().filter(id => of(id).seen && !of(id).n && can(id)), due = yet.includes('boat') ? 'boat' : Object.values(B().use).some(u => u.day === s.day) ? null : yet[0];   // "저녁에 와라"처럼 말만 듣고 아직 못 해 본 보답은 할 수 있게 된 때 다시 알린다. 하루에 하나씩, 밤배는 저녁에만 떠서 먼저
    const wait = id => on(id) && !of(id).seen && Bond.here().includes(id); if (!s.today.boon) { const id = Bond.here().find(wait); if (!id) return due ? first(due) : null; s.today.boon = id; }
    const id = s.today.boon; return wait(id) ? { id, name: `${josa(World.person(id).name, '이', '가')} 특별한 일을 함께하고 싶대요`, fn: () => hello(id) } : due ? first(due) : null;
  }
  const first = id => ({ id, name: `처음 해 보기. ${LIST[id].name}`, fn: () => start(id) });
  // 가게에서 쓴 코인의 10분의 1을 동생이 저금통에 넣어 준다
  function spend(n) { if (on('sis') && of('sis').seen) B().pig += Math.round(n / 10); }
  // 물고기빵: 하루에 한 번, 시간이 흐를 일을 하나 덜어 준다
  function nibble() { const s = S(); if (!(peek().bread > 0) || s.today.bread) return 0; s.boon.bread--; s.today.bread = 1; setTimeout(() => toast(el('span', { class: 'tell' }, pic('bobread', 34), el('b', {}, '빵 덕분에 시간이 그대로예요')), 3200), 700); return 1; }

  // ---------- 초상화 ----------
  const BG = 4;
  const portrait = () => { const b = peek(); return b.art[b.hang] || b.art[b.art.length - 1] || null; };
  // 화가가 깔아 둔 수채화 바탕 위의 베타. 액자는 따로 얹는다. 바탕 그림이 아직이면 null
  function canvasOf(a, w, h) {
    if (a.dm) { const c = document.createElement('canvas'); c.width = w; c.height = h; return Dream.paint(c.getContext('2d'), a.dm, a.f, w, h) ? c : null; }   // 내 방에서 들여다본 꿈
    if (a.bg == null) { if (!Pics.art('boframe')) return null; const c = document.createElement('canvas'), g = c.getContext('2d'), sky = (c.width = w, c.height = h, g.createLinearGradient(0, 0, 0, h)); sky.addColorStop(0, '#e4f0ec'); sky.addColorStop(1, '#a9ccd0'); g.fillStyle = View.style === 'px' ? '#bfdcdc' : sky; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = View.style !== 'px'; g.drawImage(View.snap(a.f, w * .45, h * .45, { flare: .9, gill: 0 }), w * .05, h * .05, w * .9, h * .9); return c; }   // 화가가 아니라 내가 골라 건 베타
    const W = Pics.art('bowash' + a.bg % BG); if (!W) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = View.style !== 'px'; g.imageSmoothingQuality = 'high'; const k = Math.max(w / W.w, h / W.h), x = w / k, y = h / k; g.drawImage(W.im, W.x + (W.w - x) / 2, W.y + (W.h - y) / 2, x, y, 0, 0, w, h);
    const s = View.snap(a.f, w * .9 / 2, h * .9 / 2, { flare: .9, gill: 0 }); g.drawImage(s, w * .05, h * .05, w * .9, h * .9); return c;
  }
  const done = new Map();
  function frame(g, x, y, w, a = portrait()) {
    if (!a) return false; const h = w * .8, key = [View.style, a.f.id, a.day, a.bg, a.dm].join(); let c = done.get(key); if (!c) { c = canvasOf(a, 480, 384); if (!c) return false; if (done.size > 14) done.clear(); done.set(key, c); }
    const F = Pics.art('boframe'); g.save(); g.imageSmoothingEnabled = View.style !== 'px'; g.imageSmoothingQuality = 'high'; g.drawImage(c, x - w * .43, y - h * .41, w * .86, h * .82);
    if (F) g.drawImage(F.im, F.x, F.y, F.w, F.h, x - w / 2, y - h / 2, w, h); g.restore(); return true;
  }
  const framed = (a, n) => Scenes.late(el('canvas', { width: n * 2, height: Math.round(n * 1.6), style: `width:${n}px;height:${Math.round(n * .8)}px;max-width:100%`, role: 'img', 'aria-label': `${nameOfFish(a.f)}의 초상화` }), g => { g.scale(2, 2); frame(g, n / 2, n * .4, n, a); });
  function showArt() {
    const b = B(); if (!b.art.length) return; const p = sheet('베타 초상화', [], { ic: 'gift' });
    const draw = () => { const a = portrait(); p.fill(el('div', { class: 'boonart' }, framed(a, Math.min(330, innerWidth - 60))), el('p', { class: 'center' }, el('b', {}, nameOfFish(a.f)), ` ${a.day}일째`), b.art.length > 1 ? el('div', { class: 'boonarts' }, b.art.map((x, i) => el('button', { type: 'button', 'aria-pressed': String(x === a), 'aria-label': `${nameOfFish(x.f)} ${x.day}일째`, onclick: () => { Sound.tap(); b.hang = i; Core.save(); draw(); } }, framed(x, 84)))) : null); }; draw(); return p;
  }
  function paint(f, bg) { const b = B(); b.art.push({ f: Core.slim(f), day: S().day, bg }); if (b.art.length > ARTS) b.art.shift(); b.hang = b.art.length - 1; }
  return { LIST, CARVES, JAR, PIG, WOOD, WOODS, SEATS, SCOPE, scoped, scopeLeft, percent, scopeBar, B, peek, of, on, can, used, start, row, hello, todo, spend, nibble, brood, wood, pic, canvasOf, frame, framed, portrait, showArt, paint };
})();
