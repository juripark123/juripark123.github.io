// 이웃마다 하나뿐인 특별한 보답. 사연 둘을 다 들은 이웃이 저마다 다른 일을 함께해 준다. 하루의 칸은 쓰지 않는다. 장면은 boonplay.js
// S.boon = { use: { 주민: { n: 한 번, day: 마지막 날, seen: 소개를 봄 } }, cv: [깎은 장식 { p: 모양, c: 색 }], star: 모은 별빛, pig: 저금통의 코인, bread: 남은 빵,
//            art: [초상화 { f, day, bg, ps: 자세, fr: 액자 }] (그림은 oil.js), due: 화가가 그리는 중인 초상화. 다음 날부터 받는다, hang: 걸어 둔 초상화 번호, seat: { 물가에서 만난 동물: 1 }, want: 상인에게 부탁한 것 { id, day }, map: 찾은 보물 수 }
const Boon = (() => {
  const S = () => Core.S, NEW = () => ({ use: {}, cv: [], star: 0, pig: 0, bread: 0, art: [], hang: 0, seat: {}, want: null, map: 0 });
  const B = () => { const s = S(); return s.boon = s.boon || NEW(); }, peek = () => S().boon || NEW(), of = id => peek().use[id] || { n: 0, day: -99 };
  const CARVES = 6, JAR = 60, PIG = 50, ARTS = 12, WOOD = ['bofish', 'bosnail', 'botower'], WOODS = ['물고기', '달팽이', '작은 탑'], SEATS = ['sparrow', 'squirrel', 'duck', 'dragonfly', 'bfly', 'treefrog', 'leapfish', 'snail'];

  // ---------- 그림: art/flow/wc-boon.webp (합치기/이웃보답/bake.py) ----------
  const PLACE = /*PLACE*/{"wc": {"bolog": [0, 0, 400, 398, 21], "boeye": [402, 0, 394, 394, 21], "boprow": [0, 400, 440, 376, 21], "bowash0": [442, 400, 400, 320, 21], "bowash1": [0, 778, 400, 320, 21], "bowash2": [402, 778, 400, 320, 21], "bowash3": [0, 1100, 400, 320, 21], "boscope": [402, 1100, 159, 300, 21], "bojar": [563, 1100, 138, 291, 21], "botower": [703, 1100, 134, 280, 21], "bobrush": [839, 1100, 20, 260, 21], "boflag": [861, 1100, 300, 251, 21], "boframe": [0, 1422, 280, 230, 21], "bopig": [282, 1422, 270, 214, 21], "bobread": [554, 1422, 300, 187, 21], "bosnail": [856, 1422, 262, 186, 21], "bofish": [0, 1654, 284, 171, 21], "bohole": [286, 1654, 120, 72, 21]}}/*PLACE*/;
  for (const st of ['wc']) Object.assign(THINGS[st], PLACE[st]);
  // 이웃 장식. 어디서도 사거나 만들 수 없다. 깎은 장식은 여섯 개까지 번호로 저장한다
  DECOR.push(
    { id: 'starjar', name: '별빛 유리병', cat: 'home', size: .3, use: 'glow', glow: [0, -.42], tint: '255,226,140', price: null, craft: null, mood: ['light', 'cool'], text: '뱃사공이 밤 물에서 건진 별빛이 들어 있어요.' },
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
    const k = size / Math.max(c.width, c.height); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, -c.width * k / 2, -c.height * k, c.width * k, c.height * k); g.restore();
  }; }
  // 작은 그림 한 칸
  const pic = (id, n = 56) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px;flex:none` }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, id, n * .94); });

  // ---------- 이웃마다 하나 ----------
  const brood = k => Core.broodsNow().find(n => n.step < Core.GROW && n.kids && n.kids.length > 2 && !n[k] && Core.byId(n.a) && Core.byId(n.b)) || null, week = (id, gap = 7) => Math.max(0, of(id).day + gap - S().day), later = (id, gap) => week(id, gap) ? `${week(id, gap)}일 뒤에` : '';
  const LIST = {
    granny: { name: '치어 골라 보기', perk: '바라는 모습의 새끼가 늘어요', pic: 'fry', go: '골라 보기', say: '떼가 자라거든 부르렴. 네가 바라는 모습을 내가 같이 봐 주마.', no: () => brood('eye') ? '' : '치어가 자라는 동안' },
    boat: { name: '물길 끝 섬', perk: '야생 베타 한 쌍을 만나러 가요', pic: 'boat', go: '배 타기', say: '물길 끝에 섬이 하나 있다. 야생 베타들이 모이는 곳이다. 아무나 안 태운다.', no: () => later('boat', 3) },
    bro: { name: '나무 깎기', perk: '내 색으로 칠한 어항 장식', pic: 'bofish', go: '깎아 보기', say: '이제 너한테도 칼 쥐는 법을 알려 줄게. 색은 네가 골라!', no: () => peek().cv.length >= CARVES ? '여섯 개를 다 깎았어요' : later('bro') },
    sis: { name: '둘만의 저금통', perk: '가게에서 쓴 코인의 10분의 1이 모여요', pic: 'bopig', go: '흔들기', say: '네 저금통도 하나 만들었어. 우리 가게에서 쓰는 만큼 내가 조금씩 넣어 줄게.', no: () => pig() < PIG ? `${pig()} / ${PIG}코인` : '' },
    doctor: { name: '현미경 보기', get perk() { return scopeLeft() ? '새 변이가 나올 확률이 올라요' : '새 변이의 확률을 끝까지 올렸어요'; }, pic: 'boscope', go: '들여다보기', say: '내 현미경을 만져도 되는 사람은 자네뿐일세. 자주 볼수록 남다른 아이를 잘 알아보게 된다네!', no: () => brood('scope') ? '' : '치어가 자라는 동안' },
    peddler: { name: '구해 주세요', perk: '바라는 물건을 다음에 구해 와요', pic: 'sack', go: '부탁하기', say: '갖고 싶은 게 있으면 말만 해요. 세상 끝에서라도 찾아올게요.', no: () => { const w = peek().want; return w && S().day < w.day + 7 ? '구하러 다니는 중' : ''; } },
    guest1: { name: '물고기빵 굽기', perk: '빵이 있으면 하루에 한 번, 시간이 그대로예요', pic: 'bobread', go: '굽기', say: '너한테만 화덕을 맡겨 보마. 노릇할 때 꺼내는 거란다.', no: () => later('guest1') },
    guest2: { name: '베타 초상화', perk: '내 베타를 그림으로 남겨요', pic: 'boframe', go: '그리기', say: '당신 베타를 그리고 싶어요. 밑색은 같이 칠하고, 다 그리면 집으로 보내 드릴게요.', no: () => peek().due ? come() ? '그림이 도착했어요' : '내일 아침에 도착해요' : later('guest2') },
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
    return el('div', { class: 'note boonrow' + (open ? '' : ' yet') }, pic(x.pic, 50), el('div', { class: 'grow' }, el('b', {}, x.name), more ? null : el('small', {}, line), id === 'doctor' && open ? [el('small', {}, `지금 ${percent(Core.novelOdds())}`), scopeBar()] : null, id === 'guest1' && peek().bread ? el('small', { class: 'row' }, pic('bobread', 22), `${peek().bread}개 남음`) : null), more,
      !open ? el('span', { class: 'told2', role: 'img', 'aria-label': `사연 ${heard(id)}/2` }, '♥'.repeat(heard(id)) + '♡'.repeat(2 - heard(id))) : no ? el('span', { class: 'wait' }, no) : btn(id === 'peddler' && peek().want ? '받기' : x.go, () => { close(); start(id); }));
  }
  // 처음 열릴 때 한 번 소개한다
  function hello(id) {
    const x = LIST[id]; if (!on(id)) return; const b = B(); if (id === 'sis' && !of('sis').seen) b.pig += PIG; b.use[id] = { n: 0, day: -99, ...(b.use[id] || {}), seen: 1 }; const more = id === 'boat' ? Isle.gift() : []; Core.save(); Sound.love(); const ok = can(id), no = x.no();
    const p = sheet(`${World.person(id).name}의 특별한 보답`, [World.portrait(id, `"${x.say}"`), el('div', { class: 'note boonrow' }, pic(x.pic, 64), el('div', { class: 'grow' }, el('b', {}, x.name), el('small', {}, x.perk), ok ? null : el('small', {}, no))), more.length ? el('div', { class: 'tiles c3 mid' }, more) : null], { ic: 'gift', foot: [btn(ok ? x.go : '고마워요', () => { p.close(); if (ok) start(id); }, 'wide')], onclose: () => Home.ui() });
  }
  // 예전 저장에서 이미 열린 보답은 하루에 한 사람씩 오늘 줄에서 알린다
  function todo() {
    const s = S(); if (s.act < 2 || s.day < 4) return null; if (come()) return { id: 'guest2', name: '화가의 그림이 도착했어요', fn: arrive }; Isle.shift(); const yet = Bond.here().filter(id => of(id).seen && !of(id).n && can(id)), due = yet.includes('boat') ? 'boat' : Object.values(B().use).some(u => u.day === s.day) ? null : yet[0];   // "저녁에 와라"처럼 말만 듣고 아직 못 해 본 보답은 할 수 있게 된 때 다시 알린다. 하루에 하나씩, 배는 먼저
    const wait = id => on(id) && !of(id).seen && Bond.here().includes(id); if (!s.today.boon) { const id = Bond.here().find(wait); if (!id) return due ? first(due) : null; s.today.boon = id; }
    const id = s.today.boon; return wait(id) ? { id, name: `${josa(World.person(id).name, '이', '가')} 특별한 일을 함께하고 싶대요`, fn: () => hello(id) } : due ? first(due) : null;
  }
  const first = id => ({ id, name: `처음 해 보기. ${LIST[id].name}`, fn: () => start(id) });
  // 가게에서 쓴 코인의 10분의 1을 동생이 저금통에 넣어 준다
  function spend(n) { if (on('sis') && of('sis').seen) B().pig += Math.round(n / 10); }
  // 물고기빵: 하루에 한 번, 시간이 흐를 일을 하나 덜어 준다
  function nibble() { const s = S(); if (!(peek().bread > 0) || s.today.bread) return 0; s.boon.bread--; s.today.bread = 1; setTimeout(() => toast(el('span', { class: 'tell' }, pic('bobread', 34), el('b', {}, '빵 덕분에 시간이 그대로예요')), 3200), 700); return 1; }

  // ---------- 초상화 ----------
  const portrait = () => { const b = peek(); return b.art[b.hang] || b.art[b.art.length - 1] || null; };
  // 내가 골라 건 베타와 꿈 그림. 화가의 그림은 oil.js가 그린다. 액자는 따로 얹는다. 그림이 아직이면 null
  function canvasOf(a, w, h) {
    if (a.dm) { const c = document.createElement('canvas'); c.width = w; c.height = h; return Dream.paint(c.getContext('2d'), a.dm, a.f, w, h) ? c : null; }   // 내 방에서 들여다본 꿈
    if (!Pics.art('boframe')) return null; const c = document.createElement('canvas'), g = c.getContext('2d'), sky = (c.width = w, c.height = h, g.createLinearGradient(0, 0, 0, h)); sky.addColorStop(0, '#e4f0ec'); sky.addColorStop(1, '#a9ccd0'); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; const z = h > w ? 1.04 : .9; g.drawImage(View.snap(a.f, w * .45, h * .45, { flare: .9, gill: 0 }), w * (1 - z) / 2, h * (1 - z) / 2, w * z, h * z); return c;   // 세로 그림에서는 꼬리 끝이 틀에 닿지 않을 만큼만 크게
  }
  const done = new Map();
  function frame(g, x, y, w, a = portrait(), up) {   // w는 긴 쪽의 길이. up이면 세로로: 나무 틀만 돌리고 그림은 바로 선 채 세로로 넓게 그린다
    if (!a) return false; if (a.bg != null && !a.dm) return Oil.hang(g, x, y, w, a, up); const h = w * .8, key = [View.style, a.f.id, a.day, a.bg, a.dm, up ? 1 : 0].join(); let c = done.get(key); if (!c) { c = up ? canvasOf(a, 384, 480) : canvasOf(a, 480, 384); if (!c) return false; if (done.size > 14) done.clear(); done.set(key, c); }
    const F = Pics.art('boframe'); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; up ? g.drawImage(c, x - h * .41, y - w * .43, h * .82, w * .86) : g.drawImage(c, x - w * .43, y - h * .41, w * .86, h * .82);
    if (up) { g.translate(x, y); g.rotate(-Math.PI / 2); x = y = 0; } if (F) g.drawImage(F.im, F.x, F.y, F.w, F.h, x - w / 2, y - h / 2, w, h); g.restore(); return true;
  }
  const framed = (a, n, up) => Scenes.late(el('canvas', { width: Math.round(n * (up ? 1.6 : 2)), height: Math.round(n * (up ? 2 : 1.6)), style: `width:${Math.round(n * (up ? .8 : 1))}px;height:${Math.round(n * (up ? 1 : .8))}px;max-width:100%`, role: 'img', 'aria-label': `${nameOfFish(a.f)}의 초상화` }), g => { g.scale(2, 2); if (up) frame(g, n * .4, n / 2, n, a, 1); else frame(g, n / 2, n * .4, n, a); });
  // 액자 고르기. 화가의 그림에만 있다. on(번호)은 바꾼 다음에 부른다
  const frames = (a, on) => el('div', { class: 'boonframes', role: 'group', 'aria-label': '액자' }, Oil.FRAMES.map((n, i) => el('button', { type: 'button', 'aria-pressed': String(Oil.of(a).fr === i), 'aria-label': n, onclick: () => { if (Oil.of(a).fr === i) return; a.fr = i; Sound.tap(); Core.save(); on(i); } }, el('img', { src: `art/flow/wc-oframe${i}h.webp`, alt: '', width: 60, height: 48 }))));
  // ---------- 화가에게 맡긴 그림: 밑색을 같이 칠한 다음 날부터 받는다 ----------
  const come = () => { const d = peek().due; return d && d.day < S().day ? d : null; };
  function order(a) { B().due = { f: Core.slim(a.f), day: S().day, bg: a.bg, ps: a.ps, fr: a.fr }; used('guest2'); Core.save(); ahead(); }
  const ahead = () => { const d = peek().due; if (d) { Oil.want(d, 0); Oil.want(d, 1); } };   // 쉬는 틈에 칠해 둔다. 세로로 걸 그림까지
  function arrive() {
    const a = come(); if (!a) return Promise.resolve(); return new Promise(ok => {
      let open = 0; const foot = el('div', { class: 'two one' }), p = sheet('화가가 보낸 그림', [], { ic: 'gift', foot: [foot], onclose: () => { Home.ui(); ok(); } }), n = Math.min(340, innerWidth - 60, innerHeight * .46 / .8), pack = el('img', { class: 'boonpack', src: 'art/flow/wc-oparcel.webp', alt: '포장한 그림', style: `width:${n}px` }), go = btn('풀어 보기', unwrap, 'wide'); Oil.bar(Oil.of(a).fr, 0);
      const wall = () => typeof Annex !== 'undefined' && Annex.built('myroom');
      async function unwrap() {
        if (open) return; open = 1; go.disabled = true; Sound.pop(); pack.classList.add('shake'); const slow = setTimeout(() => { go.textContent = '조심조심 푸는 중'; }, 500); await Promise.all([Oil.finish(a, 0), new Promise(r => setTimeout(r, 650))]); clearTimeout(slow); if (peek().due !== a) return;
        const b = B(), was = b.hang, had = b.art.length; delete b.due; b.art.push(a); if (b.art.length > ARTS) b.art.shift(); if (!had) b.hang = 0; Core.save(); Oil.want(a, 1); Sound.big(); if (!p.el.isConnected) return;
        const draw = first => { p.fill(el('div', { class: 'boonart' + (first ? ' fresh' : '') }, framed(a, n)), el('p', { class: 'center' }, el('b', {}, nameOfFish(a.f)), ` ${a.day}일째`), el('h3', { class: 'part' }, '액자'), frames(a, () => draw())); }; draw(1);
        const hang = () => { b.hang = b.art.indexOf(a); const m = S().annex && S().annex.myroom; if (m) delete m.hang; Core.save(); Sound.good(); toast('내 방 벽에 걸었어요'); if (window.place === 'room') World.redress(); p.close(); }; foot.className = wall() ? 'two' : 'two one'; foot.replaceChildren(...[btn(wall() ? '나중에' : '고마워요', () => p.close(), wall() ? 'sub' : ''), wall() ? btn('벽에 걸기', hang) : null].filter(Boolean));
      }
      p.fill(el('div', { class: 'boonart' }, pack), el('p', { class: 'center' }, el('b', {}, nameOfFish(a.f)), '의 그림이 다 됐어요')); foot.append(go);
    });
  }
  function showArt() {
    const b = B(); if (!b.art.length) return; const p = sheet('베타 초상화', [], { ic: 'gift' });
    const draw = () => { const a = portrait(); p.fill(el('div', { class: 'boonart' }, framed(a, Math.min(330, innerWidth - 60))), el('p', { class: 'center' }, el('b', {}, nameOfFish(a.f)), ` ${a.day}일째`), frames(a, () => { World.redress(); draw(); }), b.art.length > 1 ? el('div', { class: 'boonarts' }, b.art.map((x, i) => el('button', { type: 'button', 'aria-pressed': String(x === a), 'aria-label': `${nameOfFish(x.f)} ${x.day}일째`, onclick: () => { Sound.tap(); b.hang = i; Core.save(); draw(); } }, framed(x, 84)))) : null); }; draw(); return p;
  }
  return { LIST, CARVES, JAR, PIG, WOOD, WOODS, SEATS, SCOPE, scoped, scopeLeft, percent, scopeBar, B, peek, of, on, can, used, start, row, hello, todo, spend, nibble, brood, wood, pic, canvasOf, frame, framed, frames, portrait, showArt, order, come, ahead, arrive };
})();
