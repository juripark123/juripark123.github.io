// 집 안, 걸어 다니는 마을, 가게 안, 진열대, 달력, 막이 바뀌는 순간
const World = (() => {
  const S = () => Core.S, TAU = Math.PI * 2;
  let scene = null, walk = null, inside = null;
  const person = id => VILLAGERS.find(v => v.id === id) || { id, name: '', lines: [], season: [] };
  const look = () => ({ phase: S().slot, season: Core.season(), vitality: Core.vitality(), lanterns: S().lanterns.filter(Boolean).length, style: View.style, rain: Weather.rain() });
  const dress = n => n === 'home' ? Nook.draw : Annex.is(n) ? Annex.dress(n) : null;   // 방마다 벽지와 가구를 얹는 법
  // 배경을 화면에 맞춰 잘라 그린다. 마을은 mapdrop이 그린다
  function backdrop(name) {
    const box = $('#scene'); scene = plan(name); const c = scene.c = painted(scene); box.replaceChildren(c); return scene;
  }
  // 장면의 크기와 자리
  function plan(name) {
    Wide.roomy(Wide.has(name)); const box = $('#scene'), W = box.clientWidth, H = box.clientHeight, big = Wide.frame(name, W, H), d = Math.min(2, devicePixelRatio || 1), art = name.replace(/2$/, ''); if (big) return { name, art, x: big.x, y: big.y, w: big.w, h: big.h, W, H, wide: big, d };   // PC의 넓은 창: 양옆을 이어 그린 그림까지 한 장에 그린다(wide.js)
    const w = Math.max(W, H * 390 / 844), h = w * 844 / 390, x = (W - w) / 2, y = (H - h) * (W > H * .72 && /^(goods|adopt|lab|tea|plants)/.test(name) ? .34 : .5); return { name, art, x, y, w, h, W, H, d };   // 넓적한 화면에서는 가게 사람의 얼굴이 보이게 위쪽을 남긴다
  }
  // 꾸민 방은 벽, 천장, 가구를 겹겹이 칠해 한 번에 오래 걸린다. 칠한 그림판을 방 셋까지 기억해 두었다가, 차림과 시간과 창 크기가 그대로면 다시 쓴다
  const kept = new Map(), KEEP = 3, tiny = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); tiny.canvas.width = tiny.canvas.height = 1;
  const keyOf = p => [p.name, p.W, p.H, p.d, JSON.stringify(look()), p.name === 'home' ? Nook.key('home') : Annex.key(p.name)].join('|');
  const alive = c => { const g = c.getContext('2d'); if (g.isContextLost && g.isContextLost()) return false; tiny.clearRect(0, 0, 1, 1); tiny.drawImage(c, c.width / 2, c.height / 2, 1, 1, 0, 0, 1, 1); return tiny.getImageData(0, 0, 1, 1).data[3] > 0; };   // 메모리가 모자란 폰이 그림판을 비웠으면 다시 칠한다
  function painted(p) {
    const on = dress(p.name), key = on && keyOf(p), was = on && kept.get(key); if (was) { kept.delete(key); if (alive(was)) { kept.set(key, was); p.miss = 0; return was; } }
    const f = p.wide, n = Scenes.miss, L = { ...look(), over: on && Nook.furOver(p.name) }, [x, y, w, h] = f ? [f.L, f.T, f.aw, f.ah] : [p.x, p.y, p.w, p.h], c = el('canvas', { width: Math.round(w * p.d), height: Math.round(h * p.d), style: `width:${w}px;height:${h}px;left:${x}px;top:${y}px` }), g = c.getContext('2d'); g.imageSmoothingEnabled = true;
    if (f) Wide.paint(g, f, p.name, L, p.d, on); else { g.scale(p.d, p.d); Scenes.paint(g, p.name, w, h, L); if (on) on(g, w, h); }
    p.miss = Scenes.miss !== n; if (on && !p.miss && Nook.still) { kept.set(key, c); if (kept.size > KEEP) kept.delete(kept.keys().next().value); } return c;
  }
  // 방 안의 것을 바꾸면 사람과 베타는 그대로 두고 배경만 다시 그린다
  function redress() { if (!scene || !dress(scene.name)) return; const c = painted(scene); if (c !== scene.c) { const o = !c.hazy && Scenes.veiled(scene.c); scene.c.replaceWith(c); scene.c = c; if (o) Scenes.melt(c, o); } const a = $('#scene .air'); if (a) a.remove(); Nook.air(); if (reseat) reseat(); }
  // 꾸미기 그림이 도착했다. 지금 방에 빠진 것이 있을 때만, 같은 순간에 온 것들은 모아서 한 번 다시 칠한다
  let coming1 = 0; function came() { if (coming1) return; coming1 = setTimeout(() => { coming1 = 0; if (window.place === 'room' && scene && scene.miss) redress(); }, 40); }
  // 집에서 쉬는 틈(Core.warm)에 다른 방의 그림을 받아 풀고, 미리 칠해 둔다. 문을 누르면 바로 열린다
  function rooms(later) {
    if (!S().annex && !Object.keys((S().nook || {}).on || {}).length) return; const here = scene && scene.name;
    for (const n of ['home', ...Annex.IDS.filter(Annex.built)]) if (n !== here) later(() => {
      if (window.place !== 'room' || kept.has(keyOf(plan(n)))) return; const base = (Fit.wide ? [n, 'wide-' + n] : [n]).map(k => Scenes.soak(k, look()));
      Promise.all([...base, ...(n === 'home' ? Nook.needs(n) : Annex.needs(n)).map(i => i.end.then(x => x && x.decode()).catch(() => {}))]).then(() => later(() => { if (window.place === 'room' && scene && scene.name !== n && Nook.still) { const p = plan(n); if (!kept.has(keyOf(p))) painted(p); } }, 1));
    }, 1);
  }
  const spot = n => { const [x, y, w, h] = Scenes.SPOTS[scene.name][n]; return { x: scene.x + x * scene.w, y: scene.y + y * scene.h, w: w * scene.w, h: h * scene.h }; };
  const dark = () => ['', '', 'brightness(.92) sepia(.15)', 'brightness(.62) saturate(.85)'][S().slot];

  // 주인공이 들어가는 작은 캔버스. draw는 그림이 아직 없으면 false
  function heroBox(tall, off) {
    const sole = Math.max(6, Math.ceil(tall * .05));   // 발밑 여백. 앉은 자세의 앞쪽 신발은 발 자리보다 아래로 내려온다
    tall *= Hero.SIZE;
    const d = Math.min(2, devicePixelRatio || 1), w = Math.ceil(tall * 1.5), h = Math.ceil(tall * 1.32) + sole - 6, c = el('canvas', { width: Math.round(w * d), height: Math.round(h * d), style: `width:${w}px;height:${h}px;left:0;top:0;pointer-events:none;filter:${dark()}` }), g = c.getContext('2d'), hero = Hero.create({ style: View.style, look: { ...(S().look || {}), ...(off ? { off } : {}) } });
    let rest = 0, shown = false; return { c, hero, draw(dt, x, y, m) { hero.update(dt, m && m.speed ? { ...m, speed: m.speed / Hero.SIZE } : m); c.style.transform = `translate3d(${Math.round((x - w / 2) * d) / d}px,${Math.round((y - h + sole) * d) / d}px,0)`; rest += dt; const lag = Games.slow, still = !(m && m.speed > .05) && !(hero.kk < 1); if (shown && rest < (lag ? still ? .075 : .045 : still ? .031 : 0)) return true; rest = 0; const e = lag ? Math.min(d, 1.2) : d, cw = Math.round(w * e); if (c.width !== cw) { c.width = cw; c.height = Math.round(h * e); } g.setTransform(e, 0, 0, e, 0, 0); g.clearRect(0, 0, w, h); return shown = hero.draw(g, w / 2, h - sole, tall); } };
  }
  // 집에서는 모자와 배낭을 벗고 의자에 앉아 쉬거나, 책을 읽거나, 어항을 닦는다. 하는 일은 시간대마다 다르고, 방을 다시 그려도 이어서 한다
  const TALL = [.34, .15, .745];   // 거실에 있는 사람의 키, 앉는 자리, 발밑. 뒤쪽 탁자(75cm쯤)와 견준 크기다
  const stools = {}, CHORE = [['tea', 'wipe', 'note'], ['read', 'watch', 'wipe'], ['watch', 'tea', 'note'], ['read', 'doze']]; let busyAt = null, reseat = null;
  function stool() { const st = View.style; if (stools[st]) return stools[st]; const i = stools[st] = new Image(); i.onload = () => { i.ok = 1; }; i.onerror = () => setTimeout(() => delete stools[st], 9000); i.src = `art/hero/${st}-stool.webp`; return i; }
  // 벗은 모자를 거는 나무못의 자리(방 그림 390x844의 x, y). wide: PC 넓은 화면의 자리. 배경에 칠하지 않고 따로 얹어서 모자가 바뀌어도 방을 다시 그리지 않는다
  const PEG = { home: { at: [58, 287], wide: [-59, 372], small: .92 } };   // 거실에만 건다(주리 1-1)
  function hangHat(sc) {
    const P = PEG[sc.name.replace(/2$/, '')]; if (!P) return; const [x, y] = sc.wide && P.wide || P.at;
    Hero.hung(S().look || {}, ({ im, h, wide }) => { if (scene !== sc || window.place !== 'room') return; const u = sc.w / 390, k = wide * (!sc.wide && P.small || 1) * u / 150, d = Math.min(2, devicePixelRatio || 1), up = 13, pad = 8, W = 150 + pad * 2, H = h + up + pad * 2, c = el('canvas', { class: 'hung', 'aria-hidden': 'true', width: Math.ceil(W * k * d), height: Math.ceil(H * k * d), style: `position:absolute;width:${W * k}px;height:${H * k}px;left:${sc.x + x * u - W * k / 2}px;top:${sc.y + y * u - (pad + 17) * k}px;pointer-events:none;filter:${dark()}` }), g = c.getContext('2d');
      g.scale(k * d, k * d); g.imageSmoothingQuality = 'high'; g.shadowColor = 'rgba(62,38,20,.38)'; g.shadowOffsetX = 2 * k * d; g.shadowOffsetY = 4 * k * d; g.shadowBlur = 5 * k * d; g.drawImage(im, 0, h, 34, 34, pad + 58, pad, 34, 34); g.drawImage(im, 0, 0, 150, h, pad, pad + up, 150, h); $('#scene .hung')?.remove(); $('#scene').append(c); });
  }
  function atHome(again, slow) {
    const sc = scene, R = Annex.ROOM[sc.name], full = scene.h * (R ? R.tall : TALL[0]), tall = full * Hero.SIZE, me = heroBox(full, ['hat', 'pack']), u = tall / 632, slot = S().slot, L = S().fish.some(f => Health.sick(f)) ? ['watch', 'note'] : (R ? R.chore : CHORE)[slot], X = { sit: sc.x + sc.w * (R ? R.hero[0] : TALL[1]), wipe: sc.x + sc.w * .2 }, Y = sc.y + sc.h * (R ? R.hero[1] : TALL[2]), d = Math.min(2, devicePixelRatio || 1);
    if (!busyAt || !L.includes(busyAt.n) || busyAt.slot !== slot) busyAt = { n: L[(S().day + slot) % L.length], slot, t: 0 }; let hi = !again, x = X[busyAt.n] || X.sit, seat = null;
    // 의자는 몸 뒤에 한 번만 그린다. 바닥 그림자까지
    const W = Math.ceil(300 * u), H = Math.ceil(220 * u), c = el('canvas', { width: Math.round(W * d), height: Math.round(H * d), style: `width:${W}px;height:${H}px;left:${Math.round(X.sit - 8 * u - W / 2)}px;top:${Math.round(Y - H + 30 * u)}px;pointer-events:none;filter:${dark()}` });
    reseat = () => { if (scene === sc) seat = null; };
    const put = (im, at) => { const g = c.getContext('2d'), k = d * u; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = 'rgba(52,30,16,.26)'; g.beginPath(); g.ellipse(166, 188, R && R.bed ? 74 : 112, R && R.bed ? 12 : 16, 0, 0, Math.PI * 2); g.fill(); if (R && R.bed) return; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (at) { g.drawImage(im, ...at, 17.4, 1, 265.2, 195); } else g.drawImage(im, 52, 28, 196, 168); };
    $('#scene').append(c); if (R && R.bed) c.style.translate = -64 * u + 'px 0'; hangHat(sc); const front = el('div', { id: 'front', 'aria-hidden': 'true' }, me.c); $('#front')?.remove(); $('#stage').after(front); front.style.translate = $('#stage').style.translate;
    if (slow) front.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 1200, fill: 'backwards' });   // 큰 어항이 제자리로 줄어드는 동안에는 가리지 않는다
    me.hero.act(X[busyAt.n] ? null : 'sit'); for (let i = 0; i < 7; i++) me.hero.update(.1, {});   // 처음부터 앉아 있게
    Games.run(me.c, dt => {
      if (scene !== sc || window.place !== 'room') return void front.remove(); if (Games.busy || sheets.some(q => q.el.classList.contains('full'))) return; if (!seat) { const own = Nook.stool(), im = stool(); if (im.ok) { put(...(own ? [own.im, own.at] : [im])); if (own !== 0) seat = im; } else return; }
      const n = busyAt.n, to = X[n] || X.sit, gap = to - x, go = Math.abs(gap) > .5; busyAt.t += dt;
      if (go) { if (me.hero.doing()) me.hero.act(null); x += Math.sign(gap) * Math.min(Math.abs(gap), dt * full * .32); return void me.draw(dt, x, Y, { speed: .32, face: gap }); }
      const now = me.hero.doing(); if (hi && !X[n]) { hi = false; me.hero.act('hello', () => me.hero.act(n)); } else if (now !== n && now !== 'hello') me.hero.act(n);
      if (busyAt.t > 26 && L.length > 1) busyAt = { n: L[(L.indexOf(n) + 1) % L.length], slot, t: 0 };
      me.draw(dt, x, Y, { face: R && R.bed ? -1 : 1 });
    });
  }

  // ---------- 집 안 ----------
  function stageAt(r, slow) {
    stage.glass = stage.soft = 0; $('#app').classList.remove('tanked');
    const b = $('#stage'); b.style.transition = slow ? 'all 1.7s cubic-bezier(.5,0,.2,1)' : ''; b.style.inset = 'auto'; Object.assign(b.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', pointerEvents: 'none' });
  }
  function stageFull() { const b = $('#stage'); b.style.cssText = ''; stage.glass = stage.soft = 0; $('#app').classList.remove('tanked'); }
  function room(slow) {
    const again = window.place === 'room'; leave(); window.place = 'room'; backdrop(Annex.enter()); atHome(again, slow); Nook.air(); const t = spot('tank'), s = S(), f = Home.cur();
    if (slow) Object.assign($('#stage').style, { inset: 'auto', left: 0, top: 0, width: scene.W + 'px', height: scene.H + 'px' }), $('#stage').offsetWidth;
    $('#stage').style.visibility = ''; stage.on = {}; stage.foods = []; stage.other = null; stage.goal = null; stage.hungry = 0; stage.flaring = 0; stage.zoom = .62; stage.shade = ''; stage.rest = null; stage.wander = true; stage.home = null; stage.air = 0; stage.items = Core.tankFor(f).items; if (stage.f !== f) stage.put(f); stage.stageOf = 3; if (Couple.of(f)) stage.zoom = Couple.zoom('room'); Couple.live(f); stageAt({ x: t.x + t.w * .02, y: t.y + t.h * .1, w: t.w * .96, h: t.h * .88 }, slow); Annex.at ? Annex.show() : stage.world(1, 1, g => Decorate.atHome(stage, g)); Sound.ambient('tank'); ui(); setTimeout(() => window.place === 'room' && Core.warm(), 1200);
  }
  function label(r, text, fn, dot, low, k) { const l = Math.max(8, r.x), b = Math.min(r.y + r.h, scene.H - 88), edge = r.x < 24 ? 'flex-start' : r.x + r.w > scene.W - 24 ? 'flex-end' : 'center'; r = { x: l, y: r.y, w: Math.min(r.x + r.w, scene.W - 8) - l, h: Math.max(30, b - r.y) }; return el('button', { class: 'spot', style: `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;align-items:${low < 0 ? 'flex-start' : low ? 'flex-end' : 'center'};justify-content:${edge}`, 'aria-label': text, onclick: () => { Sound.tap(); k && Easy.learned('r' + k); fn(); } }, k ? Easy.sign(k, text, dot, 'r' + k) : el('span', {}, text, dot ? el('i', { class: 'dot' }) : null)); }
  function ui(repaint) {
    const box = $('#ui'), s = S(), p = window.place; if (p === 'tank') return Home.ui(); if (p === 'room' && stage.f !== Home.cur()) return room(); if (repaint) { if (p === 'room') return room(); if (p === 'village') return village(walk && walk.at); if (p === 'shop') return enter(inside); }
    if (p === 'room' && Annex.at) box.replaceChildren(...[el('button', { class: 'spot', 'aria-label': '방 꾸미기', style: `left:${scene.x + .01 * scene.w}px;top:${scene.y + .55 * scene.h}px;width:${.33 * scene.w}px;height:${.25 * scene.h}px`, onclick: () => { Sound.tap(); Nook.open(); } }), ...Annex.ui(scene, label, spot)].filter(Boolean));
    else if (p === 'room') box.replaceChildren(...[Home.top(), (b => { const q = b.querySelector('span'); if (Couple.of(Home.cur())) { q.classList.add('coupleroom'); q.firstChild.replaceWith(...Couple.plates(Home.cur())); } else q.prepend(sexMark(Home.cur())); return b; })(label(spot('tank'), Girls.together(Home.cur()) ? '암컷 어항' : Couple.names(Home.cur()), () => { stageFull(); Home.enter(); }, !Core.cared(), true)), Wide.shelves(scene, x => { S().cur = S().fish.indexOf(x); room(); }), s.cap > 1 && !scene.wide ? Tanks.shelf({ x: scene.x + .336 * scene.w, y: scene.y + .618 * scene.h, w: .515 * scene.w, h: .074 * scene.h, top: scene.y + .569 * scene.h + 22, end: scene.H - 120 }) : null, label(spot('breed'), '교배', Home.breedOpen, 0, true, 'breed'), label(spot('fry'), '치어장', Home.breedOpen, s.opened || Core.stage() === 3, true, 'fry'), label(spot('book'), '도감', () => Book.open(), s.newStamp || Diary.fresh(), true, 'book'), label(spot('calendar'), '달력', Home.dayOpen, 0, 0, 'calendar'), label((r => ({ ...r, y: Math.max(r.y, 160) }))(spot('door')), '마을로', () => village(), 0, -1, 'door'), s.act >= 2 ? el('button', { class: 'spot', 'aria-label': '집 꾸미기', style: `left:${scene.x + .08 * scene.w}px;top:${scene.y + .5 * scene.h}px;width:${.24 * scene.w}px;height:${.23 * scene.h}px`, onclick: () => { Sound.tap(); Nook.open(); } }) : null, label(spot('desk'), '공부', () => Book.study(), 0, true, 'desk'), Annex.sign(scene, label), Daily.strip(), Home.bar()].filter(Boolean));
    if (p === 'room') { const st = box.querySelector('.today'), end = box.querySelector('.bar').offsetTop - 8; const head = st.childElementCount ? st.offsetTop + Math.max(st.offsetHeight, st.scrollHeight) + 4 : box.querySelector('.top').offsetHeight + 8; for (const b of box.querySelectorAll('.spot:not([data-free])')) { const y0 = b.offsetTop, y1 = Math.min(end, y0 + b.offsetHeight), y = Math.max(head, Math.min(y0, end - 44)); if (y !== y0 || y1 < y0 + b.offsetHeight) { b.style.top = y + 'px'; b.style.height = Math.max(44, y1 - y) + 'px'; } } const t = box.querySelector('.spot'), un = box.querySelector('.under'); if (un && t.offsetTop + t.offsetHeight > un.offsetTop - 4) t.style.height = Math.max(44, un.offsetTop - 4 - t.offsetTop) + 'px';   // 태블릿처럼 낮고 넓은 화면에서 작은 어항 줄이 이름표를 덮지 않게
      const todo = box.querySelector('.today .todo:not(.bed)'), to = s.day > 3 ? null : !Core.cared() ? t : s.broods === 0 || (s.opened || Core.stage() === 3) && s.broods < 3 ? box.querySelector(`.spot[aria-label="${s.broods ? '치어장' : '교배'}"]`).firstChild : s.day < 3 && !s.today.trip || s.day === 1 && s.slot < 3 && todo && todo.querySelector('.dot') ? todo : s.slot > 2 ? box.querySelector('.todo.bed') || box.querySelector('.clock') : null; if (to) Easy.hand(to); }   // 아래 줄, 위 줄에 가리지 않게
    const lamp = p === 'village' ? Easy.lampBtn() : null; if (p === 'village') { const low = scene && scene.sky, n0 = Fit.wide ? 6 : (s.slot > 2 ? 3 : 4) - (lamp ? 1 : 0), n = n0 + (Daily.rest(n0, lamp) === 1), strip = Daily.strip(lamp, n); box.replaceChildren(...[Home.top(), el('div', { class: 'tray few', style: 'bottom:calc(84px + env(safe-area-inset-bottom));justify-content:flex-end;align-items:center' }, low ? null : strip, Daily.more(n, lamp), lamp, el('button', { onclick: questList }, pict('note'), el('b', {}, s.quests.length), el('small', { class: 'tag2' }, '부탁'))), low ? strip : null, Home.bar()].filter(Boolean)); }
    if (p === 'shop') shopUi();
  }
  const paint = ui; ui = r => { paint(r); if (['room', 'village'].includes(window.place)) { Easy.oneDot($('#app')); } else if (window.place === 'shop') $('#ui').querySelectorAll('.bar .dot').forEach(d => d.remove()); };
  // 배경 그림이 뒤늦게 도착하면 지금 보이는 장면만 다시 그린다
  function arrived(name, style) {
    if (!scene || ![name, name.replace(/^wide-/, '')].some(n => (scene.art || scene.name) === n.replace(/-ice$/, '').replace(/2$/, '')) || style !== View.style || !scene.c.isConnected) return;
    const old = Scenes.veiled(scene.c);   // 흐린 그림이었으면 천천히 또렷해진다
    if (window.place === 'trip') Trip.redraw(); else if (window.place === 'village') village(walk && walk.at); else if (['room', 'shop'].includes(window.place)) ui(true); if (old && scene && !scene.c.hazy) Scenes.melt(scene.c, old); if (!Scenes.tiny(name)) Scenes.soft($('#scene'));
  }
  function leave() { Wide.roomy(false); walk = null; inside = null; $('#front')?.remove(); $('#scene').replaceChildren(); $('#stage').style.transition = ''; }

  // ---------- 마을 ----------
  const DOORS = { home: '우리 집', stand: '진열대', adopt: '분양소', goods: '잡화점', plaza: '광장', lab: '연구실', empty: '빈 가게', gate: '마을 어귀', plants: '수초 가게' };
  // 마을 전체가 한 장에 보이는 지도 둘. 긴 화면은 map, 짧은 화면은 square. 자리는 모두 그림에 대한 비율이다
  // at: 가게마다 [누를 자리 x, y, 너비, 높이, 사람이 설 x, 발밑 y], town: 마을 가꾸기로 세우는 것의 [x, 발밑 y], jars: 진열대 유리병 [x, 바닥 y, 너비], lamps: 계절 등불
  const MAPS = {
    'village-map': { asp: 2752 / 1536, top: .075, foot: .93, jars: [[.17, .702, .066], [.245, .69, .066], [.32, .685, .06]], lamps: [[.36, .515], [.4, .595], [.655, .595], [.7, .515]],
      at: { home: [.04, .08, .38, .2, .42, .288], adopt: [.65, .105, .35, .2, .7, .325], goods: [0, .305, .36, .18, .23, .482], plaza: [.36, .36, .34, .23, .5, .62], lab: [.76, .35, .24, .19, .72, .56], stand: [.11, .61, .24, .145, .4, .748], empty: [.7, .575, .3, .21, .66, .77], gate: [.53, .79, .25, .14, .64, .93], plants: [.03, .765, .27, .155, .33, .915] }, shop: [.165, .925, .27],
      go: { home: [.33, .47], adopt: [.55, .8], goods: [.15, .28], plaza: [.4, .58], lab: [.67, .82], stand: [.32, .52], empty: [.54, .8], gate: [.58, .72], plants: [.31, .42] },
      folk: { guest1: [.52, .625, .47, .57], guest2: [.23, .482, .17, .275], guest3: [.62, .77, .55, .72], guest4: [.76, .33, .6, .8], boat: [.39, .915], peddler: [.43, .625] },
      town: { cart: [.34, .61], post: [.1, .3], tea: [.93, .8], fount: [.62, .635], statue: [.86, .335] } },
    'village-square': { asp: 1, top: .09, foot: .88, jars: [[.165, .846, .058], [.215, .832, .058], [.263, .816, .054]], lamps: [[.405, .5], [.43, .6], [.58, .6], [.605, .5]],
      at: { home: [.03, .095, .32, .235, .29, .33], adopt: [.4, .075, .3, .225, .55, .318], lab: [.76, .075, .17, .26, .73, .35], goods: [.06, .375, .28, .22, .32, .575], plaza: [.41, .335, .2, .27, .5, .665], empty: [.72, .39, .24, .21, .7, .615], stand: [.1, .685, .19, .19, .34, .865], gate: [.71, .695, .15, .18, .72, .885], plants: [.25, .52, .19, .19, .42, .72] }, shop: [.342, .715, .175],
      go: { home: [.25, .39], adopt: [.42, .63], goods: [.25, .4], plaza: [.42, .55], lab: [.66, .78], stand: [.28, .37], empty: [.62, .77], gate: [.64, .8], plants: [.4, .5] },
      folk: { guest1: [.51, .665, .47, .55], guest2: [.33, .575, .27, .39], guest3: [.68, .6, .63, .76], guest4: [.58, .318, .53, .62], boat: [.785, .89], peddler: [.64, .55] },
      town: { cart: [.41, .645], post: [.235, .335], tea: [.765, .615], fount: [.6, .665], statue: [.62, .35] } } };
  MAPS['wide-village'] = Wide.VILLAGE;
  const PATH = .752, TOWN = { .652: 'cart', .1235: 'post', .8665: 'tea', .6: 'fount', .822: 'statue' };
  function mapdrop(top, foot) {
    const box = $('#scene'), W = box.clientWidth, H = box.clientHeight, d = Math.min(2, devicePixelRatio || 1), id = Fit.wide ? 'wide-village' : Scenes.FLOW['village-map'].when() ? 'village-map' : 'village-square', M = MAPS[id];
    // 지붕이 위 단추에 닿지 않고 어귀가 아래 단추에 가리지 않게. 모자라거나 남으면 세로로 조금만 줄이고 늘린다
    if (Fit.wide) top -= 30; foot -= Fit.wide ? 0 : 14; const full = W * M.asp, room = foot - top - 24, k = Math.max(Fit.wide ? .76 : .84, Math.min(1.12, room / ((M.foot - M.top) * full))), h = Math.round(full * k), y = Math.round(top + 24 - M.top * h + Math.max(0, room - (M.foot - M.top) * h) / 2);
    const all = el('canvas', { width: Math.round(W * d), height: Math.round(h * d) }), a = all.getContext('2d'); a.imageSmoothingQuality = 'high'; Scenes.paint(a, id, all.width, all.height, look());
    const c = el('canvas', { width: Math.round(W * d), height: Math.round(H * d), style: `width:${W}px;height:${H}px;left:0;top:0` }), g = c.getContext('2d'); g.scale(d, d);
    if (y > 0) {   // 위쪽 빈 하늘: 그림 맨 윗줄의 빛깔을 부드럽게 풀어 깔고, 그림의 윗가장자리는 하늘로 스며들게 한다
      const q = el('canvas', { width: 5, height: 1 }), n = q.getContext('2d'); n.imageSmoothingQuality = 'high'; n.drawImage(all, 0, 0, all.width, 4, 0, 0, 5, 1); g.imageSmoothingEnabled = true; g.drawImage(q, .5, 0, 4, 1, 0, 0, W, y + h * .06);
      const e = a.createLinearGradient(0, 0, 0, all.height * .045); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'destination-out'; a.fillStyle = e; a.fillRect(0, 0, all.width, all.height * .045);
    }
    g.drawImage(all, 0, y, W, h); const end = y + h; if (end < H) { g.save(); g.translate(0, end * 2 - 1); g.scale(1, -1); g.drawImage(all, 0, y, W, h); g.restore(); }   // 아래는 풀밭을 거울처럼 잇는다
    scene = { name: 'village', art: id, c, x: 0, y: 0, w: W, h: H, W, H, u: W * (M.unit || 1), map: { ...M, y, h } }; Plants.build(g, scene, dark(), Core.season() === 3); bloom(g); c.hazy = all.hazy; box.replaceChildren(c); all.width = 0; return scene;
  }
  // 사람과 소품은 아직 긴 마을 그림의 가로 자리(0~1)로 말한다. 그것을 지도 위의 자리로 바꾼다. s와 h는 작은 사람에게 맞춘 옛 그림의 크기
  function onMap(x, y) {
    const { map: M, W, u } = scene, h = 250 * u / 390, s = h * 2.4, P = Scenes.SPOTS.village, mid = k => P[k][0] + P[k][2] / 2, own = M.town[TOWN[x]], k = Object.keys(DOORS).reduce((a, b) => Math.abs(mid(b) - x) < Math.abs(mid(a) - x) ? b : a), p = own || M.at[k].slice(4);
    const X = p[0] * W, foot = Math.round(M.y + p[1] * M.h); return { x: X + (own ? 0 : (x - mid(k)) * s), y: foot + (y - PATH) * h, s, h, foot, lo: M.go[k][0] * W, hi: M.go[k][1] * W };
  }
  // 가게를 누를 자리
  const plot = k => { const { map: M, W } = scene, [x, y, w, h, , f] = M.at[k]; return { x: x * W, y: M.y + y * M.h, w: w * W, foot: M.y + Math.max(y + h, Math.min(f, y + h + .03)) * M.h }; };
  // 광장을 둘러싼 계절 등불 넷. 켠 것은 불빛이 돈다
  const lampPic = {}; function lamps(g, lit) {
    const { map: M, W, u } = scene, n = u * .062; M.lamps.forEach(([x, y], i) => { const key = `${View.style}-${lit[i] ? 'lantern' : 'lampoff'}`, im = lampPic[key] ||= Object.assign(new Image(), { src: `art/ui/${key}.webp` }); if (!im.naturalWidth) return; const X = x * W, Y = M.y + y * M.h;
      if (lit[i]) { const r = n * 1.5, q = g.createRadialGradient(X, Y - n * .5, 0, X, Y - n * .5, r); q.addColorStop(0, 'rgba(255,214,120,.6)'); q.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = q; g.fillRect(X - r, Y - n * .5 - r, r * 2, r * 2); } g.drawImage(im, X - n / 2, Y - n, n, n * im.naturalHeight / im.naturalWidth); });
  }
  // 활기가 오르면 지도에 하나씩 늘어나는 장식. [그림, x, 발밑 y, 너비, 나타나는 활기 단계]. 자리는 그림에 대한 비율. bunting은 위쪽 끝이 y다
  const BLOOM_AT = {
    'village-map': [['pot', .355, .238, .05, 2], ['pot', .8, .292, .05, 2], ['pot', .27, .472, .055, 2], ['flowers', .55, .315, .08, 2], ['flowers', .14, .545, .08, 2], ['flowers', .6, .725, .08, 2],
      ['barrel', .785, .552, .06, 3], ['barrel', .83, .768, .065, 3], ['flowers', .27, .8, .09, 3], ['flowers', .44, .715, .07, 3], ['flowers', .86, .415, .07, 3],
      ['bunting', .165, .335, .27, 4], ['bunting', .85, .19, .26, 4], ['bench', .4, .66, .1, 4], ['koi', .47, .345, .07, 5], ['koi', .4, .83, .07, 5], ['boat', .075, .66, .13, 5], ['arch', .485, .705, .12, 5]],
    'village-square': [['pot', .275, .295, .045, 2], ['pot', .49, .302, .045, 2], ['pot', .255, .578, .045, 2], ['flowers', .4, .318, .07, 2], ['flowers', .68, .335, .06, 2], ['flowers', .13, .645, .07, 2],
      ['barrel', .84, .35, .05, 3], ['barrel', .76, .585, .05, 3], ['flowers', .565, .85, .07, 3], ['flowers', .44, .765, .06, 3], ['flowers', .35, .52, .06, 3],
      ['bunting', .235, .46, .16, 4], ['bunting', .54, .2, .2, 4], ['bench', .43, .7, .085, 4], ['koi', .37, .335, .06, 5], ['koi', .66, .8, .06, 5], ['boat', .87, .665, .11, 5], ['arch', .61, .73, .1, 5]] };
  BLOOM_AT['wide-village'] = Wide.BLOOMS;
  // 배경 그림판에 한 번만 그려 둔다. 밤에는 dark()로 함께 어두워진다
  const BLOOM = {"wc":{"pot":[0,0,91,100],"flowers":[93,0,100,68],"bunting":[195,0,200,133],"koi":[397,0,90,130],"barrel":[489,0,91,100],"bench":[582,0,100,94],"boat":[684,0,130,80],"arch":[816,0,110,130]}}, bloomPic = {}; function bloom(g) {
    const { art, map: M, W } = scene, v = Core.vitality(), st = View.style; if (v < 2) return;
    const im = bloomPic[st] ||= Object.assign(new Image(), { onload: () => { if (scene) World.arrived(scene.art, st); }, src: `art/flow/${st}-bloom.webp` }); if (!im.naturalWidth) return;
    const cold = Core.season() === 3; g.save(); g.filter = dark() || 'none'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (const [id, x, y, wide, need] of BLOOM_AT[art]) { if (v < need || cold && !['bunting', 'koi', 'boat', 'bench'].includes(id)) continue;   // 겨울에는 꽃이 쉰다
      const [a, b, c, d] = BLOOM[st][id], w = wide * W, h = w * d / c * (id === 'bunting' ? .62 : 1); g.drawImage(im, a, b, c, d, x * W - w / 2, M.y + y * M.h - (id === 'bunting' ? 0 : h), w, h); }
    g.restore();
  }
  // 마을 활기로 놓인 벤치의 자리. 놀러 온 사람이 벤치를 밟고 서지 않게
  const benches = () => Core.vitality() < 2 ? [] : BLOOM_AT[scene.art].filter(q => q[0] === 'bench' && Core.vitality() >= q[4]).map(([, x, y, w]) => [(x - w / 2) * scene.W, (x + w / 2) * scene.W, scene.map.y + y * scene.map.h - w * scene.W * .94, scene.map.y + y * scene.map.h]);
  function village(at) {
    Annex.leave(); leave(); Wide.roomy(true); stageFull(); $('#stage').style.visibility = 'hidden'; window.place = 'village'; Sound.ambient('village'); stage.other = null; ui(); const head = $('#ui .top'), bar = $('#ui .bar'); mapdrop((head ? head.offsetTop + head.offsetHeight : 56) + 4, (bar ? bar.offsetTop : innerHeight - 78) - 46);
    const signs = [], low = (head ? head.offsetTop + head.offsetHeight : 56) + 4, s = S(), P = Scenes.SPOTS.village, mid = k => onMap(P[k][0] + P[k][2] / 2, .5), fine = Games.slow ? 1 : Math.min(2, devicePixelRatio || 1), act = el('canvas', { width: Math.round(scene.W * fine), height: Math.round(scene.H * fine), style: `width:${scene.W}px;height:${scene.H}px;filter:${dark()}` }), lay = el('div', { class: 'walk' }), size = m => m.h * .135;
    at = DOORS[at] ? at : 'home'; const spot = mid(at), me = heroBox(size(spot)); $('#scene').append(act, me.c, lay); const W = walk = { at, hero: me.hero, face: 1 }, g = act.getContext('2d'); g.scale(fine, fine);
    const folk = [['guest1', 'plaza', -.1], ['guest2', 'goods', .3], ['guest3', 'empty', -.2], ['guest4', 'adopt', .32]].slice(0, Math.min(4, Core.vitality() + s.lanterns.filter(Boolean).length)).map(([id, k, o], i) => ({ id, k, o, t: i * 2, dir: 1, step: 0 }));
    folk.push({ id: 'boat', k: 'gate', o: -.55, still: 1, dir: -1, t: 0, step: 0 }); if (s.day % 7 === 0) folk.push({ id: 'peddler', k: 'plaza', o: .42, still: 1, dir: -1, t: 0, step: 0 });
    const show = s.stand.map(x => x && Core.byId(x.id) && s.fish.includes(Core.byId(x.id)) ? View.snap(Core.byId(x.id), 60, 45) : null);
    for (const [k, n] of Object.entries(DOORS)) { if (k === 'plants' && !Plants.on()) continue; const m = plot(k), wide = m.w, left = m.x, dot = k === 'plaza' && (Fair.due() || Bond.news()) ? true : k === 'adopt' ? Core.giftDue() || s.order && !s.order.done : k === 'gate' ? !s.today.trip : k === 'stand' ? Keep.can() && Keep.shown().length > 0 : k === 'empty' ? Town.waiting() : k === 'goods' ? Stock.news('goods', Stock.lately) : k === 'plants' ? Stock.news('plant', Stock.lately) || Plants.ready() : k === 'plaza' ? Contest.isDay(s.day) && !s.today.show : 0;
      const b = el('button', { class: 'spot', style: `left:${left}px;top:${m.y}px;width:${wide}px;height:${m.foot - m.y}px;align-items:flex-start`, 'aria-label': k === 'empty' && Town.has('tea') ? '유리 공방' : k === 'stand' ? Keep.name() : n, onclick: () => { Sound.tap(); W.at = k; Easy.learned('v' + k); door(k); } }, Easy.sign(k === 'empty' && Town.has('tea') ? 'tea' : k, k === 'empty' && Town.has('tea') ? '유리 공방' : k === 'stand' ? Keep.name() : n, dot, 'v' + k)); lay.append(b); if (k === 'goods' && Stock.news('goods', Stock.lately)) b.firstChild.append(el('b', { class: 'new' }, 'NEW')); const t = b.firstChild, half = t.offsetWidth / 2, c = left + wide / 2, over = Math.max(0, 6 - (c - half)) - Math.max(0, c + half - (scene.W - 6)); let y1 = Math.max(m.y - 14, low); const x1 = c - half + over, x2 = x1 + half * 2, tall = t.offsetHeight; for (const q of signs) if (x1 < q[1] + 3 && x2 > q[0] - 3 && y1 < q[3] + 3 && y1 + tall > q[2] - 3) y1 = q[3] + 4;   // 이름표가 위 줄이나 서로에게 가리지 않게
      signs.push([x1, x2, y1, y1 + tall]); t.style.transform = `translate(${over}px,${y1 - m.y}px)`; }
    Across.sign(lay, scene, signs);
    scene.sky = Math.min(...signs.map(q => q[2])) - low > 56; { const t = $('#ui .tray .today'); if (scene.sky && t) $('#ui .bar').before(t); }
    if (scene.sky) { const q = $('#ui .tray'), L = q ? [...q.children] : [], x0 = L.length ? Math.min(...L.map(e => e.offsetLeft)) + q.offsetLeft : 0; if (L.length && signs.some(v => v[3] > q.offsetTop && v[1] > x0)) q.style.justifyContent = 'flex-start'; }   // 아래 단추가 이름표를 덮으면 왼쪽으로
    for (const f of folk) { const m0 = mid(f.k), [x, y, lo, hi] = scene.map.folk[f.id], m = f.m = { ...m0, foot: Math.round(scene.map.y + y * scene.map.h), lo: (lo ?? x) * scene.W, hi: (hi ?? x) * scene.W }; f.tall = size(m); f.x = f.home = x * scene.W; { const hit = (x, y) => signs.find(q => x + f.tall * .24 > q[0] && x - f.tall * .24 < q[1] && y - f.tall < q[3] && y - f.tall * .3 > q[2]), q = hit(f.x, m.foot); if (q) { const y = q[2] - 4, X = [36, 24, 48, 12, 0, -12, -24, -36, -48].map(o => f.x + o).find(x => !signs.some(s => x + f.tall * .24 > s[0] && x - f.tall * .24 < s[1] && y - f.tall < s[3] && y > s[2])); if (X) { f.x = f.home = X; m.foot = Math.round(y); m.lo = X - 8; m.hi = X + 8; } } }   /* 이름표가 얼굴을 가리면 이름표 위쪽 길로 비켜 선다 */ f.b = el('button', { class: 'spot', 'aria-label': josa(person(f.id).name, '과', '와') + ' 이야기하기', style: `width:36px;height:${f.tall}px;top:${m.foot - f.tall}px`, onclick: () => { Sound.tap(); f.stop = 1; me.hero.act('wave'); talk(f.id, f.id === 'peddler' ? [btn('물건 보기', peddler, 'sub')] : []); } }); lay.append(f.b); }
    // 줍는 물건은 사람 얼굴, 등불, 먼저 놓인 물건도 덮지 않는다
    const full0 = [...folk.map(f => [f.x - f.tall * .3, f.x + f.tall * .3, f.m.foot - f.tall, f.m.foot]), ...scene.map.lamps.map(([x, y]) => { const n = scene.u * .062, X = x * scene.W, Y = scene.map.y + y * scene.map.h; return [X - n / 2, X + n / 2, Y - n, Y]; }), [Math.max(spot.lo + 16, spot.x - P[at][2] * spot.s * .2)].map(x => [x - size(spot) * .3, x + size(spot) * .3, spot.foot - size(spot), spot.foot + 5])[0]];   // 끝의 것은 내가 선 자리
    const finds = Daily.drops().map((d, i) => { const m = mid(d.k), n = Math.max(26, size(m) * .62), low1 = (bar ? bar.offsetTop : scene.H - 78) - 112, y0 = Math.min(m.foot - 34, low1), at = o => Math.max(m.lo + 6, Math.min(m.hi - 6, m.x + d.o * P[d.k][2] * m.s + o)), free = (x, y) => !signs.some(q => x + 21 > q[0] && x - 21 < q[1] && y + 44 > q[2] && y < q[3]) && !full0.some(q => x + 15 > q[0] && x - 15 < q[1] && y + 42 > q[2] && y + 8 < q[3]), [x, y] = [0, 18, -18, 36, -36, 56, -56, 999].map(v => v > 99 ? y0 : Math.max(low, Math.min(low1, y0 + v))).flatMap((y, j) => [0, 24, -24, 48, -48, 72, -72, 96, -96, 130, -130, 170, -170].map(o => [j < 7 ? at(o) : Math.max(24, Math.min(scene.W - 24, at(0) + o)), y])).find(q => free(...q)) || Array.from({ length: 400 }, (_, i) => [24 + i % 20 * (scene.W - 48) / 19, low + (i / 20 | 0) * (low1 - low) / 19]).filter(q => free(...q)).sort((p, q) => Math.hypot(p[0] - at(0), p[1] - y0) - Math.hypot(q[0] - at(0), q[1] - y0))[0] || [at(0), y0], took = full0.push([x - 15, x + 15, y + 8, y + 42]),   /* 가게 이름표를 가리지 않는 가까운 자리. 옆이 다 막히면 위아래로 옮긴다 */ c = Daily.icon(d.id, n); c.style.cssText += ';position:absolute;left:50%;bottom:4px;transform:translateX(-50%);filter:drop-shadow(0 0 5px #fff3b0) drop-shadow(0 2px 1px rgba(40,40,30,.45))'; const b = el('button', { class: 'spot find', 'aria-label': '줍기', style: `width:46px;height:46px;left:${x - 23}px;top:${y}px`, onclick: () => { const t = Daily.take(d); W.hero.act('joy'); b.replaceChildren(el('b', { class: 'gain' }, t)); b.style.pointerEvents = 'none'; setTimeout(() => b.remove(), 900); if (d.id === 'coin') { const q = $('#ui .coin'); if (q) q.lastChild.textContent = s.coin.toLocaleString(); } if (d.id === 'photo') setTimeout(() => walk === W && !sheets.length && ui(), 950); } }, c); return b; }); lay.append(...finds); Easy.oneDot($('#app'));
    // 놀러 온 외지인(far.js): 이름표, 아래 단추, 주민, 주인공, 떨어진 물건을 비켜 선다
    const tall = size(spot), rect = e => { const r = e.getBoundingClientRect(), o = $('#app').getBoundingClientRect(); return [r.left - o.left, r.right - o.left, r.top - o.top, r.bottom - o.top]; }, hx = Math.max(spot.lo + 16, spot.x - P[at][2] * spot.s * .2);
    const far = Far.arrive(lay, scene, tall, [...signs, ...[...$('#ui').querySelectorAll('.top>*, .tray button, .bar')].map(rect), ...[...lay.querySelectorAll('.spot>span, .spot>.sign')].map(rect), ...finds.map(rect), ...benches(), ...folk.map(f => [f.x - f.tall * .3, f.x + f.tall * .3, f.m.foot - f.tall, f.m.foot]), [hx - tall * .3, hx + tall * .3, spot.foot - tall, spot.foot + 5]], () => me.hero.act('wave'));
    setTimeout(() => { if (walk === W && !sheets.length) Vital.check(); }, 900);
    let T = 0; Games.run(act, dt => {
      if (walk !== W || sheets.some(q => q.el.classList.contains('full'))) return; g.clearRect(0, 0, scene.W, scene.H); g.imageSmoothingEnabled = true;
      show.forEach((c, i) => { if (c) { const [x, y, w] = scene.map.jars[i]; jar(g, c, Math.round(x * scene.W), Math.round(scene.map.y + y * scene.map.h), w * scene.W); } });
      T += dt; lamps(g, s.lanterns); { const q = i => [scene.map.lamps[i][0] * scene.W, scene.map.y + scene.map.lamps[i][1] * scene.map.h - scene.u * .062]; const a = q(0), b = q(3); Parade.string(g, a, b, Math.min(scene.u * .036, (b[0] - a[0]) * .115), T); } Town.draw(g, onMap, scene.W, scene.H, dt, T);
      Far.draw(g, far, dt);
      for (const f of folk) { if (!f.still && !f.stop) { f.t -= dt; if (f.t < 0) { f.t = 2 + Math.random() * 5; f.go = Math.random() < .55 ? Math.max(f.m.lo, Math.min(f.m.hi, f.home + (Math.random() - .5) * 60)) : null; } if (f.go != null) { const d = f.go - f.x; if (Math.abs(d) < 2) { f.go = null; f.step = 0; } else { f.dir = Math.sign(d); f.x += f.dir * 18 * dt; f.step += dt * 6; } } } f.b.style.left = f.x - 18 + 'px'; put(g, f.id, f.x, f.m.foot + 2, f.tall, f.step, f.dir); }
      const x = Math.max(spot.lo + 16, spot.x - P[at][2] * spot.s * .2); if (!me.draw(dt, x, spot.foot + 5, { speed: 0, face: 1 })) put(g, 'hero', x, spot.foot + 5, size(spot), 0, 1);
      Weather.draw(g, scene.W, scene.H, dt);
    });
  }
  // 진열대의 유리병. x는 가운데, y는 바닥
  function jar(g, c, x, y, w) {
    const h = Math.round(w * .92), l = Math.round(x - w / 2), t = Math.round(y - h); w = Math.round(w); g.save(); g.beginPath(); g.roundRect ? g.roundRect(l, t, w, h, w * .22) : g.rect(l, t, w, h);
    g.fillStyle = 'rgba(228,243,239,.93)'; g.fill(); g.drawImage(c, l + w * .04, t + h * .2, w * .92, w * .69); g.lineWidth = 1.4; g.strokeStyle = '#5d5146'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(Math.round(l + w * .12), Math.round(t + h * .14), 2, Math.round(h * .3)); g.restore();
  }
  // 사람의 키. h는 키 480짜리 그림의 높이이고, 그림마다 제 높이만큼 나온다. 장면에서 누구만 따로 줄이지 않는다
  const GROW = { guest3: 1.046 }, high = (id, im) => im.naturalHeight / 480 * (GROW[id] || 1);   // 연못 꼬마는 122cm(잡화점 오빠가 175cm일 때)
  function put(g, id, x, y, h, step, face) { const im = full(id); if (!im && coming(id, true)) return; g.save(); g.translate(x, y); if (im) g.globalAlpha = Math.min(1, (performance.now() - im.at) / 250);   // 그림이 오는 중이면 비워 두고, 오면 서서히 나타난다
    if (!im) Scenes.person(g, id, h, { step, face, style: View.style });
    else { const H = h * high(id, im), w = H * im.naturalWidth / im.naturalHeight, st = step || 0; g.rotate(Math.sin(st) * .025); if (face === -1) g.scale(-1, 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -H - Math.abs(Math.sin(st)) * h * .025, w, H); }
    g.restore(); }
  function door(k) {
    if (k === 'home') return room(); if (k === 'stand') return stand(); if (k === 'plaza') return plaza(); if (k === 'gate') return Trip.start();
    if (k === 'empty') return Town.has('tea') ? Glass.open() : Town.empty(); enter(k);
  }
  // 사람 얼굴과 말 한 줄
  function portrait(id, t) {
    const c = el('canvas', { width: 180, height: 200, style: 'width:90px;height:100px;flex:none' }); Scenes.late(c, g => { const im = face(id); if (!im && coming(id)) { Scenes.miss++; return; } if (im) { const w = im.naturalWidth; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, w / .9, 0, 0, 180, 200); return; } const fu = full(id); if (!fu && coming(id, true)) { Scenes.miss++; return; } if (fu) { const w = Math.min(176, 320 * fu.naturalWidth / fu.naturalHeight), h = w * fu.naturalHeight / fu.naturalWidth;   // 얼굴 그림이 없는 사람도 다른 이웃처럼 허리까지 보인다
         g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(fu, 90 - w / 2, 4, w, h); return; } g.imageSmoothingEnabled = false; g.translate(90, 192); try { Scenes.person(g, id, 165, { style: View.style }); } catch (e) {} });
    return el('div', { class: 'row', style: 'flex-wrap:nowrap' }, c, el('p', { class: 'grow' }, t));
  }
  // 말을 건다. 처음 만났는지, 등불, 밤, 계절에 따라 다른 말을 한다
  function talk(id, extra = [], line) {
    const s = S(), v = person(id), met = s.friend['met' + id]; let t = line; if (!t) { if (!met && Core.year() < 2 && !s.friend[id]) t = v.first; else { const n = (s.friend['n' + id] = (s.friend['n' + id] || 0) + 1), lit = s.lanterns.some(Boolean); t = Truth.say(id) || (s.slot === 3 && n % 3 === 0 ? v.night : lit && n % 5 === 0 ? v.lantern : n % 4 === 0 ? v.season[Core.season()] : v.lines[(n * 3 + s.day) % v.lines.length]); } } s.friend['met' + id] = 1; Core.save();
    const q = s.quests.map(x => QUESTS.find(y => y.id === x)).filter(x => x && x.who === id); if (q.length && !line && met) t = q[0].ask; const bday = Birthday.today() === id && !Birthday.done(); if (bday && !line) t = Birthday.HI[id] || t; const p = sheet(v.name, [portrait(id, t), Birthday.row(id, () => p.close()), bday && q.length ? el('b', { class: 'row' }, pict('note'), '이건 부탁이에요') : null, q.map(x => questCard(x, () => p.close(), 1)), extra, bday && !Bond.ready(id) ? null : Bond.row(id, () => p.close(), line => talk(id, [], line)), Boon.row(id, () => p.close())], { onclose: () => alone(null) }); alone(id); return p;
  }
  // 사람 그림(art/flow/people). 있으면 쓰고, 없거나 아직 안 왔으면 코드로 그린 사람이 나온다
  const DRAWN = ['granny', 'bro', 'sis', 'doctor', 'boat', 'peddler', 'breeder'], FULL = ['hero', 'boat', 'peddler', 'granny', 'doctor', 'bro', 'sis', 'guest1', 'guest2', 'guest3', 'guest4', ...Far.IDS], faces = {};
  const LOOKS = { guest1: 'guest3', guest2: 'guest4', guest3: 'guest1', guest4: 'guest2' };   // 그림 번호와 주민 번호가 다르다
  const full = (id, late) => FULL.includes(id) ? art((LOOKS[id] || id) + '-full', late) : null;
  const face = (id, late) => DRAWN.includes(id) ? art(id, late) : null;
  function art(id, late) {
    const key = View.style + '-' + id, f = faces[key]; if (f) { if (f.ok) return f.im; if (late && !f.bad) f.wait.push(late); return null; }
    const im = new Image(), n = faces[key] = { im, ok: false, wait: [late] }; const end = () => { n.wait.splice(0).forEach(w => w && w()); Scenes.arrive(); }; n.end = new Promise(ok => { im.onload = () => { n.ok = true; im.at = performance.now(); end(); ok(); }; im.onerror = () => { n.bad = 1; setTimeout(() => { delete faces[key]; }, 20000); end(); ok(); }; }); im.src = `art/flow/people/${key}.webp`; return null;
  }
  // 그림이 오는 중인가. 못 받았거나 원래 그림이 없는 사람만 코드로 그린다
  const coming = (id, whole) => { if (!(whole ? FULL : DRAWN).includes(id)) return false; const n = faces[View.style + '-' + (whole ? (LOOKS[id] || id) + '-full' : id)]; return !n || !n.ok && !n.bad; };
  // 작은 아이콘(.p-이름)은 처음 보이는 순간에야 파일을 부르므로 창마다 늦게 떴다. 미리 넷씩 받아 둔다
  const held = {}; async function icons(st) {
    if (held[st]) return; const got = held[st] = [], L = new Map(), rank = (sel, u) => /-card(frames|backs|stick)\./.test(u) ? 4 : /\.p-/.test(sel) ? 0 : /-(trait|panel|button)\./.test(u) ? 1 : /-(covers|cards)\./.test(u) ? 2 : 3;   // 작은 아이콘, 형질 아이콘 모음, 카드책, 나머지, 내 카드 꾸미기 차례
     for (const s of document.styleSheets) { let R = []; try { R = s.cssRules; } catch (e) {} for (const r of R) if (r.style && /art\/ui\/|img\/tanks\//.test(r.cssText)) for (const m of r.cssText.matchAll(/url\("?((?!data:)[^")]+\.webp)"?\)/g)) if (/art\/ui\/|img\/tanks\//.test(m[1]) && m[1].includes('/' + st + '-')) { const u = new URL(m[1], s.href || location.href).href; L.set(u, Math.min(L.get(u) ?? 9, rank(r.selectorText || '', u))); } }
    const Q = [...L].sort((a, b) => a[1] - b[1]).map(x => x[0]), one = async () => { let u; while (View.style === st && (u = Q.shift())) await new Promise(ok => { const i = new Image(); got.push(i); i.onload = i.onerror = ok; i.src = u; }); }; await Promise.all([one(), one(), one(), one()]); if (Q.length) delete held[st];
  }
  // 창과 놀이의 배경은 처음 여는 순간에야 받아서 0.3~1.5초 비어 있었다. 이미 열린 것만, 맨 나중에 하나씩 받아 둔다. 데이터 아끼기를 켠 폰은 받지 않는다
  // first: 배경(1)은 장식과 사람보다 먼저, 나머지(0)는 맨 나중에
  const spare = {}; async function rest(st, first) {
    const at = st + first; if (spare[at] || !S() || (navigator.connection || {}).saveData) return; const got = spare[at] = [], s = S(), ok = f => { try { return !!f(); } catch (e) { return false; } }, F = 'art/flow/' + st + '-';
    const B = [[() => 1, [F + 'tankroom', F + 'yard-forest', F + 'yard-forest0']], [() => Across.on(), [F + 'across']], [() => Across.has('aqua'), [F + 'aquahall']], [() => Across.has('green'), [F + 'green']], [() => s.act >= 2, [F + 'glass-room']], [() => School.on(), [F + 'school', F + 'school0']], [() => WildPond.on(), [F + 'wildpond']],
      [() => Object.keys(Boon.LIST).some(Boon.on), ['isle', 'boon-studio', 'boon-counter', 'boon-oven', 'boon-map', 'boon-seat'].map(k => F + k)], [() => Annex.built('kitchen'), [F + 'cook-table']], [() => MythGarden.on(), ['art/myth-garden-' + st]], [() => 1, [F + 'sky1', F + 'sky2', F + 'sky3', F + 'sky4']], [() => Expo.on(), [F + 'expo-hall']], [() => s.day > 14, [F + 'yard-falls', F + 'yard-falls0', F + 'yard-lake', F + 'yard-lake0']]];
    const L = first ? B : [[() => 1, ['img/tanks/' + st + '-post', F + 'bloom', F + 'odd', 'art/flow/people/' + st + '-sol', F + 'slide']], [() => 1, Nook.here().map(t => F + 'nk-' + t.id)], [() => Annex.IDS.some(Annex.built), [F + 'nk-plain']],
      [() => s.act >= 2, [F + 'aquahall', F + 'glass', F + 'smalltank', 'art/flow/people/' + st + '-smith', F + 'sea']], [() => Expo.on(), [F + 'decor4']], [() => Pot.on(), Pot.files().map(k => F + k)],
      [() => Object.keys(Boon.LIST).some(Boon.on), [F + 'boon']], [() => Annex.built('myroom'), [F + 'dream']], [() => Annex.built('kitchen'), [F + 'cook']], [() => School.on(), [F + 'school-things']],
      [() => s.act >= 4, ['art/flow/murals']], [() => Object.keys((s.myth || {}).met || {}).length, ['art/myth-mote', 'art/myth-prop', 'art/myth-scene']], [() => MythGarden.on(), ['keep', 'fx'].map(k => `art/myth-${k}-${st}`)]];
    const Q = L.filter(x => ok(x[0])).flatMap(x => x[1]), one = async () => { let u; while (View.style === st && (u = Q.shift())) await new Promise(ok => { const i = new Image(); got.push(i); i.onload = i.onerror = ok; i.src = u + '.webp'; }); }; await Promise.all(first ? [one(), one()] : [one()]);
  }
  // 첫 화면이 뜬 뒤 장식과 사람 그림을 한 장씩 뒤에서 받아 둔다. 그림체가 바뀌면 그만둔다
  async function ahead() {
    const st = View.style; Decorate.sheetOf(st); await icons(st); await rest(st, 1); await Decorate.looks(st, undefined, 1); if (S()) await Decorate.looks(st, DECOR.filter(d => (d.price || d.craft) && Stock.open(d)).map(d => d.id), 1, 1); for (const id of [...DRAWN, ...FULL.filter(k => !Far.IDS.includes(k) || Far.fame() && Far.today().some(w => w.id === k)).map(k => (LOOKS[k] || k) + '-full')]) { if (View.style !== st) return; art(id); const n = faces[st + '-' + id]; if (n) await n.end; }
    if (S()) await Decorate.looks(st, Object.keys(S().decor), 1);   // 가진 장식의 세 모습: 꾸미기에서 쓴다
    await rest(st, 0);
  }
  // ---------- 부탁 ----------
  const ready = q => Core.canDo(q) && !(q.sell && !S().fish.some(f => Core.wanted(f, q) && Core.price(f) <= Core.questPay(q))), MOOD = { calm: '느긋한', curious: '호기심 많은', shy: '새침한', brave: '용감한', glut: '먹보' };
  const needOf = q => q.need.mix ? q.need.mix.map(([k, n]) => `${ITEMS.find(i => i.id === k).name} ${n}개`).join(', ') : q.need.play ? '오늘 베타와 놀기' : q.need.look ? `${See.HUES[q.need.look[1]][0]} 베타` : q.need.temper ? `${MOOD[q.need.temper]} 베타` : q.need.bond ? '친한 베타' : q.need.born ? '집에서 태어난 베타' : q.need.item ? `${ITEMS.find(i => i.id === q.need.item).name} ${q.need.n}개 (${S().mats[q.need.item] || 0}개 있어요)` : fishNeed(q.need.fish);
  const fishNeed = need => Object.entries(need).map(([k, v]) => `${Genes.LOCI[k].label} ${[].concat(v).map(x => Genes.seen(k, x)).join(' 또는 ')}`).join(', ');
  const own = (k, n) => { const h = S().mats[k] || 0, B = Across.PLAN[0], b = Across.on() && !Across.has('bridge') && B.mats[k] || 0; return h < n ? `${h}/${n}` : [`${n}개`, el('small', { class: 'ownn' }, `가진 것 ${h}`), b && h - n < b ? el('small', { class: 'ownn' }, `다리에도 ${b}개`) : null]; };   // 넉넉할 때 67/2처럼 보이면 무엇이 필요한 개수인지 알기 어렵다
  function questCard(q, after, bare) {
    const s = S(), v = person(q.who), okItem = !Core.isShow(q) && Core.canDo(q), fish = Core.isShow(q) ? s.fish.filter(f => Core.wanted(f, q)) : [], word = (pic, t) => el('span', { class: 'wantword' }, pic, el('b', {}, t));
    const fin = f => { const c = Core.doQuest(q.id, f); if (!c) return toast('마지막 두 마리는 곁에 두어요'); after && after(); const t = Core.thank(q.who); Sound.coin(); s.today.thanks = (s.today.thanks || 0) + 1; Core.save(); const met = f && !q.sell; if (s.today.thanks > 1 && !t.decor && !met) { toast(`${q.thanks} +${c}코인`, 3600); if (walk && walk.hero) walk.hero.act('joy'); lit(Core.checkGoals()).then(() => ui()); return; } const z = sheet(v.name, [met ? Meet.scene(q.who, f) : null, met ? el('p', { class: 'center' }, `"${q.thanks}"`) : portrait(q.who, q.thanks), t.card ? el('b', { class: 'row', style: 'justify-content:center' }, pict('coin'), `+${c}`) : el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${c}`), t.decor ? Easy.loot(Easy.decor(t.decor, 56), Core.decorOf(t.decor).name, '+1', 1) : null), t.card ? Easy.wish(t.card) : null], { tap: 1, onclose: () => { if (walk && walk.hero) walk.hero.act('joy'); lit(Core.checkGoals()).then(() => ui()); } }); BookArt.watch(z.box); };
    const face = portrait(q.who, '').firstChild, want = q.need.mix ? el('span', { class: 'mixes' }, q.need.mix.map(([k, n]) => el('span', { class: 'fchip' }, pic(k, 34, 'item'), el('b', {}, own(k, n))))) : q.need.play ? word(pict('play'), '베타와 놀고 오기') : q.need.look ? word(See.dot(q.need.look[1]), `${See.PART[q.need.look[0]]}에 ${See.HUES[q.need.look[1]][1]}`) : q.need.temper ? word(pict('talk'), `${MOOD[q.need.temper]} 아이`) : q.need.bond ? word(pict('star'), '친한 아이') : q.need.born ? word(pict('fry'), '우리 집 새끼') : q.need.item ? el('span', { class: 'fchip' }, pic(q.need.item, 48, 'item'), el('b', {}, el('small', { style: 'display:block;font-weight:400;font-size:14px' }, ITEMS.find(i => i.id === q.need.item).name), own(q.need.item, q.need.n))) : el('div', {}, Easy.wants(q.need.fish), el('b', { style: 'display:block;font-size:14px;text-align:center' }, q.sell ? '사 갈게요' : '보고 싶어요'));
    setTimeout(() => { const v = card.closest('.in'); v && BookArt.watch(v); });
    const card = el('div', { class: 'note ask' + (bare ? ' bare' : '') }, bare ? null : el('button', { type: 'button', class: 'asker', 'aria-label': `${v.name}. ${q.ask}`, onclick: () => { Sound.tap(); talk(q.who, [], q.ask); } }, face), el('div', { class: 'what', 'aria-label': needOf(q) }, want), el('div', { class: 'acts' }, el('span', {}, `${Core.questPay(q)}코인`), !okItem && !fish.length && !s.today.swap && after ? el('button', { type: 'button', class: 'mini', 'aria-label': '다른 부탁으로 바꾸기', onclick: () => { const id = Core.swapQuest(q.id); if (!id) return toast('지금은 바꿀 부탁이 없어요'); Sound.pop(); after(); questList(); } }, pict('restart'), el('small', {}, '바꾸기')) : null, okItem ? btn(q.need.play ? '이야기해 주기' : '건네주기', () => fin()) : fish.length && !q.sell ? btn('보여주기', () => fish.length === 1 ? fin(fish[0]) : pickFish('누구를 보여 줄까요', fish, f => fin(f), null, null, { say: `${v.name}의 부탁 : ${needOf(q)}` })) : fish.length ? btn('팔기', () => pickFish('누구를 팔까요', fish, f => fin(f), null, null, { deal: f => ({ coin: Core.questPay(q), note: [Core.price(f) > Core.questPay(q) ? `분양소에서는 ${Core.price(f).toLocaleString()}코인을 받아요.` : '', Core.priceNote(f)].join(' ').trim() }) })) : null)); return card;
  }
  function askOne(q) { const p = sheet(`${person(q.who).name}의 부탁`, [portrait(q.who, q.ask), questCard(q, () => p.close(), 1)], { ic: 'note' }); BookArt.watch(p.box); }   // 부탁 하나만. 선물과 사연은 여기 섞지 않는다
  const questList = () => { const s = S(), L = s.quests.map(x => QUESTS.find(y => y.id === x)).filter(Boolean), p = sheet('주민들의 부탁', [L.length ? L.map(q => questCard(q, () => p.close())) : el('p', {}, '내일 또 와요')], { ic: 'note' }); };
  function pickFish(title, list, fn, sub, lamp, o = {}) {          // o: 정렬에 더할 순서(sift.js), key: 그림 표시의 뜻을 제목 옆 ?에 넣는다
    const p = sheet(title, [], { full: true }), lit = new Map(lamp ? list.map(f => [f, lamp(f)]) : []), card = f => fishCard(f, { lamp: lit.get(f) || (o.deal && Core.helps(f, 'mate')), sub: sub ? See.late(() => sub(f)) : list.length > 6 ? nameOfFish(f) : Core.breedName(f), onclick: async () => { if (o.deal && !await Home.offer(f, o.deal(f))) return; p.close(); fn(f); } });   // o.deal: 보낼 아이를 고르는 창. 상세 정보를 먼저 보고, 그만두면 고르던 창으로 돌아온다
    const marks = [...lit.values()];
    if (o.key) GeneMap.help(p, marks.includes(true) && [lampMark(), '등불에 보탬이 되는 짝'], marks.some(m => m && m !== true) && [cardMark(), '새 카드가 나올 짝']);
    p.fill(o.say ? el('p', { class: 'center' }, o.say) : null, list.length ? Sift.grid(list, card, lamp ? { ...o, sorts: [[o.best || '좋은 짝 먼저', f => lit.get(f) ? 1 : 0], ...(o.sorts || [])] } : o) : el('p', {}, '알맞은 베타가 없어요.'));
  }

  // ---------- 가게 안 ----------
  const KEEPER = { adopt: ['granny'], get goods() { return Plants.on() ? ['bro'] : ['bro', 'sis']; }, lab: ['doctor'], plants: ['sis'] };   // 수초 가게가 열리면 동생은 그리로 간다
  const SINK = { granny: .27, bro: .31, sis: .29, doctor: .29 };   // 그림 키 가운데 계산대 뒤에 가려지는 몫
  // 둘이 지키는 가게에서 한 사람과 이야기하는 동안 다른 사람은 자리를 비운다. 서로 비밀로 하는 말이 많다
  let solo = null, keepers = null;
  // 선물한 베타의 어항 자리. top: 계산대 윗면의 뒤와 어항을 놓을 줄, board: 오른쪽 책장 널의 높이(배경 그림에 대한 비율), aside: 사람이 비켜 설 수 있는 폭(화면 너비에 대한 비율)
  const NEST = { goods: { top: [.557, .583], board: [.2, .283, .368, .45], aside: .2 }, adopt: { top: [.568, .598], board: [.298, .385, .475], aside: 0 }, lab: { top: [.617, .655], board: [.34, .43], aside: .1 }, plants: { top: [.683, .712], board: [.42, .475, .535], aside: .1 } };
  let nest = null; const standX = (r, two, i) => r.x + r.w * (two ? .22 + i * .56 : .5) - (nest ? nest.move : 0);   // 가게 사람이 서는 가운데
  function nestle(k) {
    const ids = Birthday.inShop(k), n = ids.length; if (!n) return null; const N = NEST[k], r = spot('who'), two = KEEPER[k].length > 1, half = r.w * (two ? .56 : .35), mid = r.x + r.w / 2, W = scene.W, tray = $('#ui .tray.shop').offsetTop, at = v => scene.y + v * scene.h;
    const y = Math.min(at(N.top[1]), tray - 6), on = y >= at(N.top[0]) + 3, w = on ? Math.min(176, W * (n > 1 ? .28 : k === 'adopt' ? .37 : .41)) : Math.min(124, W * .33), h = Math.round(w * .84);
    const base = on ? y : N.board.map(at).filter(b => b - h > 62 && b + 42 < tray).pop() || 66 + h, right = Math.min(W - w - 8, mid + half + 6), left = Math.max(8, mid - half - 6 - w), give = v => Math.max(0, Math.min(v, W * N.aside)), bro = two && ids[0] === 'bro';   // 남매가 같이 있으면 오빠 베타는 늘 왼쪽, 동생 베타는 늘 오른쪽
    return { on, w, h, top: Math.round(base - h), left: n > 1 ? [left, right] : [bro ? left : right], base, over: tray - base < 29 || on && n > 1 && W < 500 /* 이름표가 단추나 사람 이름표에 닿으면 어항 위에 단다 */, move: n > 1 ? 0 : bro ? -give(left + w + 2 - mid + half) : give(mid + half + 2 - right) };
  }
  function alone(id) { solo = id; if (keepers && window.place === 'shop') { keepers(); clerks(); } }
  // 서 있는 사람을 누르면 그 사람과 이야기한다. 이름표의 그림: 생일이면 선물, 부탁이 있으면 쪽지, 아니면 말풍선
  const tall = two => scene.h * (two ? .33 : .37), calls = id => Birthday.today() === id && !Birthday.done() ? ['gift', '오늘 생일이에요'] : S().quests.some(x => (QUESTS.find(y => y.id === x) || {}).who === id) ? ['note', '부탁이 있어요'] : ['talk', ''], short = id => person(id).name.split(' ').pop();
  function clerks() {
    const ids = KEEPER[inside], two = ids.length > 1, r = spot('who'), bot = r.y + r.h, tray = $('#ui .tray.shop'), wide = r.w * (two ? .56 : .7), old = $('#scene .clerks');
    const box = el('div', { class: 'clerks' }, ids.map((id, i) => { if (solo && ids.includes(solo) && id !== solo) return null; const h = tall(two) * (1 - (SINK[id] || 0)), x = standX(r, two, i), [ic, why] = calls(id), tag = Math.min(nest && nest.on && nest.left.length > 1 ? nest.base + 5 : bot + 6, (tray ? tray.offsetTop : scene.H) - 30) - (bot - h);   // 낮은 화면에서는 이름표가 아래 단추에 가리지 않게 올린다
      return el('button', { type: 'button', class: 'clerk', 'aria-label': `${josa(person(id).name, '과', '와')} 이야기하기${why ? '. ' + why : ''}`, style: `left:${x - wide / 2}px;top:${bot - h}px;width:${wide}px;height:${Math.max(h, tag + 28)}px`, onclick: () => { Sound.tap(); talk(id); } }, el('span', { style: `top:${tag}px;left:${!two && nest && !nest.move ? 36 : 50}%` }, pict(ic), short(id))); }));
    if (old) old.replaceWith(box); else $('#scene').append(box);
  }
  // 가게에 둘이 있으면 누구와 이야기할지 고른다
  function whom() {
    const ids = KEEPER[inside]; if (ids.length < 2) return talk(ids[0]);
    const p = sheet('누구와 이야기할까요', el('div', { class: 'folk pair' }, ids.map(id => { const c = portrait(id, '').firstChild, [ic, why] = calls(id); c.style.cssText = 'width:76px;height:84px;display:block'; return el('button', { type: 'button', class: 'tile', onclick: () => { Sound.tap(); p.close(); talk(id); } }, el('span', { class: 'face' }, c), el('b', {}, short(id)), why ? el('small', { class: 'row' }, pict(ic), why) : null); })), { ic: 'talk' });
  }
  function enter(k) {
    solo = nest = null; leave(); window.place = 'shop'; Sound.ambient('shop'); inside = k; stageFull(); $('#stage').style.visibility = 'hidden'; backdrop(k); const r = spot('who'), fine = Math.min(3, devicePixelRatio || 1), c = el('canvas', { width: Math.round(scene.W * fine), height: Math.round(scene.H * fine), style: `width:${scene.W}px;height:${scene.H}px` }), g = c.getContext('2d'), bot = r.y + r.h; g.scale(fine, fine); g.beginPath(); g.rect(0, 0, scene.W, bot); g.clip(); $('#scene').append(c); const ids = KEEPER[k]; const st = View.style, draw = () => { if (View.style !== st || !c.isConnected) return; g.clearRect(0, 0, scene.W, scene.H); ids.forEach((id, i) => { if (solo && ids.includes(solo) && id !== solo) return; const im = face(id, () => c.isConnected && draw()), two = ids.length > 1, x = standX(r, two, i); if (!im) return coming(id) || put(g, id, x, bot + scene.h * .055, scene.h * .28, 0, i ? -1 : 1); g.globalAlpha = 1; if (!im.met) { im.met = 1; if (performance.now() - im.at < 80) Scenes.soft(c); } const h = tall(two) * (id === 'sis' ? .96 : 1), w = h * im.naturalWidth / im.naturalHeight; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, x - w / 2, bot - h * (1 - (SINK[id] || 0)), w, h); }); }; if (S().slot > 1) c.style.filter = 'brightness(.93) sepia(.14)'; draw(); keepers = draw; ui(); if ((nest = nestle(k))) { draw(); clerks(); lodger(k); } if (k === 'plants') Plants.hello();
  }
  // 생일에 선물한 베타가 계산대 위 어항에서 산다
  function lodger(k) {
    const L = Birthday.inShop(k), { w, h, top, over, on } = nest;
    L.forEach((id, i) => { const f = Birthday.at(id).f, whose = KEEPER[k].length > 1 ? short(id) + '네 ' : '', left = nest.left[i], box = el('button', { class: 'lodge' + (on ? ' on' : ''), 'aria-label': whose + (f.name || '선물한 베타'), style: `left:${left}px;top:${top}px;width:${w}px;height:${h}px`, onclick: () => { Sound.love(); talk(id); } }, el('span', over ? { style: 'bottom:calc(100% + 7px)' } : {}, sexMark(f), el('i', {}, whose + (f.name || (whose ? '베타' : '선물한 베타'))))); $('#scene').append(box);
      if (i === (S().day % L.length)) { $('#stage').style.visibility = ''; stage.on = {}; stage.foods = []; stage.other = null; stage.goal = null; stage.hungry = 0; stage.flaring = 0; stage.zoom = .62; stage.shade = ''; stage.rest = null; stage.wander = true; stage.home = null; stage.air = 0; stage.items = Birthday.DRESS[id].items; stage.put(f); stage.stageOf = 3; stageAt({ x: left, y: top, w, h }); stage.glass = 2; stage.world(1, 1); } else { box.prepend(Tanks.tile(Birthday.tank(id), Math.round(w), h)); } });
  }
  function shopUi() {
    const s = S(), k = inside, b = (n, fn, dot) => { const r = Easy.SHORT.find(x => x[0] === n) || [n, 'star', n]; return el('button', { 'aria-label': n, onclick: () => { Sound.tap(); fn(); } }, pict(r[1]), r[2], dot ? el('i', { class: 'dot' }) : null); };
    const acts = { adopt: [b('분양하기', () => pickFish('누구를 분양할까요', s.fish.filter(f => !f.family && !f.myth), f => { { const c = Core.adopt(f); if (!c) return toast('마지막 두 마리는 곁에 두어요'); Sound.coin(); toast(`${c}코인을 받았어요`); ui(); } }, f => `${Core.price(f)}코인`, null, Tanks.SALE)), Core.giftDue() ? b('새 식구 맞이하기', newcomer, true) : null, b('상인의 주문', order, s.order && !s.order.done)], goods: [b('돌봄 용품', HealthView.shop, k === 'goods' && Stock.news('goods', d => !d.cat)), b('먹이와 영양제', FeedUI.shop), b('장식 사기', () => shop(false), k === 'goods' && Stock.news('goods', d => d.cat && d.price)), b('장식 만들기', () => shop(true), k === 'goods' && Stock.news('goods', d => d.cat && d.craft)), Kit.ready ? b('카드 재료', Kit.shop, k === 'goods' && Kit.news()) : null, b('남는 물건 팔기', Rare.sell), b('어항과 축양장', Home.listOpen)], lab: [b('유전자 검사', () => pickFish('누구를 검사할까요', s.fish, f => Home.detail(f, 'gene'), f => { const n = Genes.KEYS.filter(k => !Core.knows(f, k)).length; return n ? `모르는 곳 ${n}` : el('span', { class: 'row' }, icon('check'), '다 알아요'); })), b('공부하기', () => Book.study()), b('모험 기록', GeneMap.wild)], plants: [b('수초 사기', Plants.shop, k === 'plants' && Stock.news('plant')), b('포기 나누기', Plants.divide, k === 'plants' && Plants.ready()), b('푹 쉬는 어항', Plants.board)] }[k];
    $('#ui').replaceChildren(Home.top(), el('div', { class: 'tray shop', style: 'bottom:calc(92px + env(safe-area-inset-bottom))' }, acts, b('이야기하기', whom), b('나가기', () => village(k))), Home.bar()); clerks();
  }
  function newcomer() {
    const r = Core.gift(); if (!r) return; if (typeof r === 'string') return Tanks.roomFor(newcomer); Sound.good(); const was = r.f.name = r.f.name || Core.freshName();
    const p = sheet('할머니가 맡긴 아이', [portrait('granny', S().fish.some(f => f.parents) ? '"새끼까지 잘 키웠구나. 이 아이도 부탁하마."' : '"두 아이를 잘 돌봤구나. 이 아이도 부탁하마."'), el('div', { class: 'tank pop' }, View.picture(r.f, 330, innerHeight < 640 ? 110 : 160)),
      el('label', { class: 'field' }, '이름을 지어 주세요', el('input', { type: 'text', maxlength: 8, value: r.f.name, 'aria-label': '이름', oninput: e => { r.f.name = e.target.value.trim() || was; const tag = p.box.querySelector('.tank .who b'); if (tag) tag.textContent = r.f.name; } })),
      el('div', { class: 'fromher' }, Easy.chip('tail', Genes.traits(r.f).tail), r.tank ? Easy.loot('tank', '어항도 하나', '+1', 3) : null)], { foot: [btn('함께 살기', () => p.close(), 'wide')], onclose: () => { const s = S(); Core.save(); s.cur = Math.max(0, s.fish.indexOf(r.f)); Arrive.play(r.f, () => { if (window.place !== 'room') { Home.enter(); room(); } Book.got(r.got); Truth.after('bag'); }); } }); BookArt.watch(p.box);   // 새 식구가 있는 집으로 간다
  }
  function order() {
    const s = S(), o = s.order; if (!o || o.done) return sheet('떠돌이 상인의 주문', el('p', {}, o ? '오늘 주문을 마쳤어요. 고마워요.' : '오늘은 주문이 없어요.')); const L = s.fish.filter(f => !f.family && Core.fits(f, o));
    const p = sheet('떠돌이 상인의 주문', [el('div', { class: 'note deal' }, el('div', { class: 'trait' }, Easy.trait(o.k, o.id), el('span', { class: 'nm' }, o.text), See.PART[o.k] ? See.dot(o.id) : null), el('div', { class: 'center' }, el('b', { class: 'won' }, pict('coin'), '분양가의 두 배'), Easy.vh(`${o.text} 베타를 찾아요. 분양가의 두 배를 받아요`), el('p', { class: 'muted' }, '오늘까지'))), L.length ? Sift.grid(L, f => fishCard(f, { sub: el('span', { style: 'display:grid;justify-items:center;gap:2px' }, See.PART[o.k] ? See.dots(f, o.k, o.id) : null, `${Core.price(f) * 2}코인`), onclick: async () => { if (!await Home.offer(f, { coin: Core.price(f) * 2 })) return; const c = Core.fillOrder(f); if (!c) return toast('마지막 두 마리는 곁에 두어요'); p.close(); Sound.coin(); toast(`${c}코인을 받았어요`); ui(); } }), { cls: 'two', ...Tanks.PRICE }) : el('p', { class: 'muted center' }, '아직 알맞은 베타가 없어요')]); BookArt.watch(p.box);
  }
  const pic = (id, n = 76, kind = 'decor', now) => { const c = el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }); return Scenes.late(c, g => { g.scale(2, 2); g.imageSmoothingEnabled = true; g.translate(n / 2, kind === 'item' ? n / 2 : n * .92); try { Scenes[kind](g, id, n * .72, { style: View.style, now }); } catch (e) {} }); };   // now: 놀이의 바위처럼 꼭 보여야 하는 것은 기다리지 않는다
  function shop(make) {
    const s = S(), can = d => make ? Object.entries(d.craft).every(([k, n]) => (s.mats[k] || 0) >= n) : s.coin >= d.price, L = DECOR.filter(d => (make ? d.craft : d.price) && !d.shop && Stock.open(d)).map((d, i) => [d, i, Stock.isNew(d.id) ? -1 : can(d) ? 0 : 1]).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(x => x[0]);
    Decorate.looks(View.style); let kind = ''; const kinds = [['', '모두'], ['plant', '수초'], ['stone', '돌'], ['wood', '나무'], ['home', '집'], ['deco', '장식']].filter(([k]) => !k || L.some(d => d.cat === k)), tabs = () => L.length < 9 ? null : el('div', { class: 'stocktabs', role: 'group', 'aria-label': '장식 종류' }, kinds.map(([k, t]) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(kind === k), onclick: () => { Sound.tap(); kind = k; draw(); } }, t)));
    const p = sheet(make ? '장식 만들기' : '장식 사기', [], { full: true, onclose: () => { Stock.saw(L.map(d => d.id)); ui(); } }), draw = () => p.fill(Stock.hint('goods'), tabs(), kind === 'plant' ? Plants.legend() : null, el('p', { class: 'lookline' }, make ? '하나를 만들면 ' : '하나를 사면 ', el('b', {}, '세 가지 모습'), '으로 놓을 수\u00a0있어요'), el('div', { class: 'two' }, L.filter(d => !kind || d.cat === kind).map(d => { const ok = can(d), A = [make ? '만들기' : `사기 · ${d.price}코인`, () => { if (!can(d)) return toast(make ? '재료가 모자라요' : lackCoin(d.price)); if (make) for (const [k, n] of Object.entries(d.craft)) Core.give(k, -n); else { s.coin -= d.price; Boon.spend(d.price); } s.decor[d.id] = (s.decor[d.id] || 0) + 1; if (make) s.vital += 2; Core.save(); Sound.good(); toast(`${josa(d.name, '이', '가')} 생겼어요`); draw(); ui(); return 1; }, ok && make ? '' : 'sub']; return el('div', { class: 'fishcard good' + (ok ? '' : ' far'), 'aria-label': `${d.name}. ${d.text}`, ...Easy.peeks(d, Plants.chip(d.id), A) }, Stock.badge(d.id), Easy.goods(d, 76), el('b', {}, d.name, s.decor[d.id] ? el('small', {}, ` ×${s.decor[d.id]}`) : null), Plants.chip(d.id),
      make ? el('div', { class: 'stuff' }, Object.entries(d.craft).map(([k, n]) => { const it = ITEMS.find(i => i.id === k), have = s.mats[k] || 0; return el('span', { class: have >= n ? 'ok' : '', role: 'img', 'aria-label': `${it.name} ${have}/${n}` }, pic(k, 34, 'item'), el('b', {}, `${have}/${n}`)); })) : null,
      btn(...A)); }))); draw();
  }
  const peddler = () => Rare.open();

  // ---------- 진열대 ----------
  function stand() {
    const s = S(), p = sheet('집 앞 진열대', [], { full: true, onclose: () => { if (quiet) return; lit(Core.checkGoals()).then(() => window.place === 'village' && village(walk && walk.at)); } });
    let quiet = 0; const put = i => pickFish('누구를 놓을까요', s.fish.filter(y => !s.stand.some(z => z && z.id === y.id)), y => { s.stand[i] = { id: y.id, sell: 0 }; Core.save(); Sound.pop(); draw(); }, f => { const t = s.act < 2 || Keep.fresh(f) ? null : `새 얼굴까지 ${Keep.again7(f)}일`, rest = others(i); return spring() ? Easy.springTag(f, rest, t) : t || nameOfFish(f); }, ...lampPick(i));
    const others = i => s.stand.map((x, j) => j !== i && x && Core.byId(x.id)).filter(f => f && s.fish.includes(f));
    // 고르는 창: 놓으면 등불에 보탬이 되는 아이에게 등불 표시. 이 자리만으로 안 되면 누구를 바꿀지 말한다
    const lampPick = i => { if (!spring()) return []; const fit = Core.springFit(others(i)), any = s.fish.some(f => !s.stand.some(z => z && z.id === f.id) && fit(f)), go = any ? null : Easy.springMove(); return [fit, { best: '등불에 맞는 아이 먼저', say: any ? el('span', { class: 'lampsay lamppick' }, pict('lantern'), '표시가 있는 아이를 놓아 주세요') : go ? go.say : null }]; };
    // 봄 등불을 켤 차례면 얼마나 찼는지 보여 주고, 더 나은 자리가 있으면 한 번에 놓는다
    // 등불과 상관없을 때는 빈자리를 귀한 아이부터 채운다
    const fillRow = () => { const L = s.fish.filter(f => !f.family && !s.stand.some(x => x && x.id === f.id)).sort((a, b) => !!Keep.fresh(b) - !!Keep.fresh(a) || Genes.tier(b) - Genes.tier(a) || Core.stars(b) - Core.stars(a)); return L.length && s.stand.some(x => !x || !s.fish.some(f => f.id === x.id)) ? btn('빈자리 채우기', () => { s.stand = s.stand.map(x => x && s.fish.some(f => f.id === x.id) ? x : L.length ? { id: L.shift().id, sell: 0 } : null); Core.save(); Sound.good(); draw(); }, 'sub wide') : null; };
    const spring = () => Core.springOpen(), lampRow = () => {
      if (!spring()) return fillRow(); const g = Core.GOALS[0], go = g.at() >= g.n ? null : Easy.springMove();
      return el('div', { class: 'note goalbox lampbox' }, el('b', { class: 'row' }, pict(go || g.at() < g.n ? 'lampoff' : 'lantern'), g.name), Easy.springCheck(), el('p', {}, Easy.springSay(g)), g.at() >= g.n ? btn('봄 등불 켜기', () => p.close(), 'wide') : go ? btn('등불 자리 채우기', () => {
        const at = f => s.stand.findIndex(x => x && x.id === f.id), out = [...go.out]; for (const f of go.inn) { let i = s.stand.findIndex(x => !x || !s.fish.some(y => y.id === x.id)); if (i < 0) i = at(out.shift()); s.stand[i] = { id: f.id, sell: 0 }; } Core.save(); Sound.good(); draw(); }, 'wide') : null); };
    // 등불을 켜기 전에는 등불과 베타를 붙여 두고, 가게 일은 따로 아래에 둔다. 다 모인 채로 손님을 맞으면 등불부터 켠다
    const shopCard = () => Keep.card(() => { const ready = spring() && Core.GOALS[0].at() >= 3; quiet = 1; p.close(); if (ready) { lit(Core.checkGoals()).then(Keep.open); return false; } }, draw);
    const draw = () => p.fill(spring() ? null : shopCard(), lampRow(), el('div', { class: 'shelf' }, s.stand.map((x, i) => { const f = x && Core.byId(x.id), ok = f && s.fish.includes(f), n = ok ? Core.stars(f) : 0; if (!ok) return el('button', { type: 'button', class: 'slot', 'aria-label': '베타 놓기', onclick: () => { Sound.tap(); put(i); } }, el('b', {}, '+'));
      return el('div', { class: 'slot on' }, el('div', { class: 'tank' }, View.picture(f, 160, 112), el('button', { type: 'button', class: 'off', 'aria-label': `${nameOfFish(f)} 내리기`, onclick: () => { Sound.tap(); s.stand[i] = null; Core.save(); draw(); } }, icon('x')), Keep.fresh(f) ? el('span', { class: 'newface', role: 'img', 'aria-label': `새 얼굴. ${Keep.fresh(f)}번 남음` }, '새 얼굴', el('i', {}, '●'.repeat(Keep.fresh(f)))) : null), el('b', {}, nameOfFish(f)), spring() ? Easy.springTag(f, s.stand.slice(0, i).map(x => x && Core.byId(x.id))) : null, el('div', { class: 'row' }, tier(f), n ? Easy.pips(n, n, 'star') : null), f.family || f.myth ? null : el('button', { type: 'button', class: 'tag', 'aria-pressed': String(!!x.sell), onclick: async () => { Sound.tap(); if (!x.sell && !await Home.offer(f, { coin: Core.nightPrice(f), note: `오늘 밤 손님이 ${josa(nameOfFish(f), '을', '를')} 데려가요. 내일 아침이면 집에 없어요` })) return; x.sell = x.sell ? 0 : 1; Core.save(); draw(); } }, x.sell ? '파는 중' : '팔려고 내놓기')); })), spring() ? shopCard() : null); draw();
  }
  // ---------- 광장 ----------
  function plaza() {
    const s = S(), row = (n, t, fn) => Easy.menu(n, t, () => { p.close(); fn(); }); const p = sheet('광장', [Vital.bar(), Easy.tiles(Parade.row(row), Fair.row(row), Rival.row(row), Expo.row(row), row('베타 쇼', Contest.isDay(s.day) ? s.today.show ? '오늘은 다녀왔어요. 연습할 수 있어요' : '오늘 열려요! 키운 베타와 함께 나가 봐요' : `다음 베타 쇼까지 ${Contest.next(s.day)}일. 연습할 수 있어요`, Show.open), s.day >= 5 ? row('마을 사람들', Bond.news() ? '들려줄 이야기가 있는 사람이 있어요' : '선물을 드리고 사연을 들어요', Bond.open) : null, s.day >= 7 || Object.keys(s.town || {}).length ? row('마을 가꾸기', `꽃수레, 분수, 유리 공방을 세워요. ${Town.PLAN.filter(x => Town.has(x.id)).length} / ${Town.PLAN.length}`, Town.open) : null, Town.has('fount') ? row('분수에 동전 던지기', s.today.wish ? '오늘은 이미 던졌어요' : '5코인을 던지고 소원을 빌어요', Town.wish) : null, Vital.level() < 5 ? row('재료 기부하기', '마을 활기가 올라요', Vital.give) : null)], { ic: 'plaza' });
  }

  // 재료 하나: 어디서 나는지(가 본 곳만), 어디에 쓰는지
  function about(i) {
    const at = i.season != null ? `${Core.SEASONS[i.season]} 모험에서` : Land.LIST.filter(L => L.item && L.item.includes(i.id) && Land.open(L)).map(L => L.name).join(', '), n = S().mats[i.id] || 0;
    sheet(i.name, [el('div', { class: 'row', style: 'justify-content:center' }, pic(i.id, 84, 'item'), el('b', {}, `${n}개`)), el('p', {}, i.text), at ? el('p', { class: 'row' }, pict('boat'), el('span', { class: 'grow' }, at)) : null, el('p', { class: 'row' }, pict('gift'), el('span', { class: 'grow' }, i.season != null ? '이웃에게 주는 선물' : '부탁, 장식 만들기, 이웃 선물')), el('p', { class: 'row' }, pict('basket'), el('span', { class: 'grow' }, `잡화점에 팔면 하나에 ${Rare.pay(i.id)}코인`))], { tap: 1 });
  }

  function bag() { const s = S(), own = ITEMS.filter(i => s.mats[i.id]), none = ITEMS.filter(i => !s.mats[i.id]), D = DECOR.filter(d => s.decor[d.id]); sheet('가방', [own.length ? el('div', { class: 'tiles' }, own.map(i => Easy.tile(pic(i.id, 54, 'item'), i.name, () => about(i), { badge: s.mats[i.id], full: `${i.name} ${s.mats[i.id]}개. 알아보기` }))) : null, none.length ? el('div', { class: 'bagnone' }, none.map(i => el('button', { type: 'button', 'aria-label': `${i.name}. 아직 없어요. 알아보기`, onclick: () => { Sound.tap(); about(i); } }, pic(i.id, 34, 'item')))) : null, D.length ? el('h3', { class: 'row' }, pict('plant'), '장식') : null, D.length ? el('div', { class: 'tiles' }, D.map((d, k) => Easy.loot(Easy.decor(d.id, 58), d.name, s.decor[d.id], k))) : null], { full: true }); }

  // ---------- 달력과 목표 ----------
  function calendar() {
    return Easy.lanterns();
  }
  const wait = p => new Promise(ok => p(ok));
  async function lit(r) {                                          // 등불이 켜지는 순간
    if (!r) return; while (r.lit.length && document.querySelector('.sheet .cstage')) await new Promise(ok => setTimeout(ok, 150));   // 새 카드를 다 본 다음에
    for (const i of r.lit) { Sound.lantern(); const lamp = Math.min(3, S().lanterns.filter(Boolean).length - 1), x0 = Math.max(0, Math.min(.616, LAMP[Math.max(0, lamp)] - .19)), who = 'guest' + Math.max(1, Math.min(4, Core.vitality() + lamp + 1)), get = [[Easy.face(who, 62), '새 이웃'], ['water', '깊은 잠수'], [Easy.decor('shellbed', 60), '조개 장식'], [Easy.decor('crown', 60), '축제 왕관']][i], now = Core.lampNow(), next = now >= 0 ? now : [1, 2, 3].find(j => !S().lanterns[j] && j > i); setTimeout(() => sheets.length && BookArt.watch(sheets[sheets.length - 1].box), 60); if (i === 2) S().decor.shellbed = (S().decor.shellbed || 0) + 1; if (i === 3) S().decor.crown = (S().decor.crown || 0) + 1; Core.save(); await wait(ok => sheet(`${Core.GOALS[i].name}이 켜졌어요`, [el('div', { class: 'lampon' }, picScene('village', x0), el('i', { style: `left:${(LAMP[Math.max(0, lamp)] - x0) * 260.6}%` })), el('div', { class: 'tiles c3 mid' }, Easy.loot(get[0], get[1], null, 4), Easy.loot('invite', '초대장', '+1', 6)), el('p', { class: 'muted center' }, '초대장으로 실제 우리집 베타를 데려올 수 있어요. 더보기의 초대를 눌러요'), next ? !Core.opens(next) && Aim.card() || Easy.lampCard(next, Core.opens(next) ? '' : `${josa(Core.SEASONS[next], '이', '가')} 오면 켜요`) : Parade.card()], { foot: [btn('좋아요', () => sheets[sheets.length - 1].close(), 'wide')], onclose: ok })); }
    if (r.wish) { Sound.big(); await wait(ok => sheet('올해의 소원을 이루었어요', [el('p', { class: 'center' }, r.wish.name), el('div', { class: 'tiles c3 mid' }, Easy.loot('lantern', '기념 등불', null), Easy.loot('invite', '초대장', '+1', 1), Easy.loot('coin', null, '+200', 2))], { onclose: ok })); await Festival.wish(); } if (r.lit.length && window.place !== 'tank' && window.place !== 'swim') ui(true);
  }
  const LAMP = [.15, .389, .566, .684];                           // 마을 그림에서 네 계절 등불의 가로 자리(art/scenes.js villageExtra). 늘 켜진 가로등이 아니다
  const lampScene = () => picScene('village', Math.max(0, Math.min(.616, LAMP[Math.min(3, Math.max(0, S().lanterns.filter(Boolean).length - 1))] - .19)));   // 마지막에 켠 등불이 가운데 오는 밤 풍경
  function panorama() { const H = 600, c = el('canvas', { width: H * 2.4, height: 363 }); Scenes.late(c, g => { g.translate(0, -H * .34); Scenes.paint(g, 'village', H * 2.4, H, { ...look(), phase: 3 }); }); return el('div', { class: 'pano' }, c); }   // 축제: 네 등불을 모두 천천히 비춘다
  function picScene(name = 'village', x0 = .5, phase = 3) { const c = el('canvas', { width: 700, height: 460, style: 'width:100%;display:block;border-radius:var(--r)' }), H = 760; return Scenes.late(c, g => { if (name !== 'village') { const h = 700 * 844 / 390; g.translate(0, -h * .34); return Scenes.paint(g, name, 700, h, { ...look(), phase: 0 }); } g.translate(-H * 2.4 * x0, -H * .34); Scenes.paint(g, name, H * 2.4, H, { ...look(), phase }); }); }   // phase: 하루의 때. 말하지 않으면 밤
  async function news(n) {
    if (/^(ill|well|worn):/.test(n)) return HealthView.news(n);
    const say = (t, body, b = '좋아요') => wait(ok => { const p = sheet(t, body, { foot: [btn(b, () => p.close(), 'wide')], onclose: ok }); });
    if (n === 'mail') return Mail.news(); if (n === 'annex') return Annex.news(); if (n === 'art') return Boon.arrive(); if (n === 'myth') return MythWay.news(); if (n === 'guest') return Guest.news(); if (n === 'plants') return Plants.news(); if (n === 'road') return Land.news(); if (n === 'breeder' || n === 'refund') return BreederView.news(n); if (n === 'fair') return Fair.news(); if (n === 'rival') return Rival.news(); if (n === 'sky') return Weather.news();
    if (n === 'show') Show.news(); if (n === 'peddler') toast('떠돌이 상인이 광장에 장식 수레를 폈어요', 3400); if (n === 'birth') toast(`오늘은 ${person(Birthday.today()).name}의 생일이에요`, 3400);
    if (n === 'soon') return wait(ok => { const i = Core.season(), step = Easy.wildStep(), p = sheet(`${Core.GOALS[i].name}까지 이틀`, [portrait('granny', '얘야, 늦어도 괜찮단다.'), Easy.lampCard(i)], { ic: 'lampoff', foot: i === 0 && Core.bestStand(S().fish).n > Core.GOALS[0].at() ? [btn('나중에', () => p.close(), 'sub'), btn('진열대로', () => { p.close(); toStand(); })] : step ? [btn('나중에', () => p.close(), 'sub'), btn(step.say, () => { p.close(); step.fn(); })] : [btn('좋아요', () => p.close(), 'wide')], onclose: ok }); BookArt.watch(p.box); });
    if (n === 'marble' && Core.turned && apart(Core.turned.old, Core.turned.f) > .08) {   // 마블의 무늬가 바뀐 아침: 어제와 오늘을 나란히. 눈으로 알아보기 힘들 만큼 조금 바뀐 날은 창을 띄우지 않는다
      const { f, old } = Core.turned, one = (x, t) => { const c = View.picture(x, 270, 202); c.who = null; Object.assign(c.style, { position: 'absolute', width: '180%', left: '-68%', top: '-38%' }); return el('div', { style: 'flex:1;min-width:0;text-align:center' }, el('div', { class: 'tank', style: 'position:relative;overflow:hidden;aspect-ratio:1.15' }, c), el('small', {}, t)); };   // 바뀌는 곳은 몸이라 몸을 크게 보여 준다
      await say(`${f.name || '마블 베타'}의 무늬가 바뀌었어요`, [el('div', { style: 'display:flex;gap:10px;align-items:center' }, one(old, '어제'), one(f, '오늘')), el('p', {}, '얼룩무늬는 자라면서 넓어지거나 줄어들어요.')]);
    }
    if (n === 'festival') await Festival.play(); if (n === 'wish') await Ending.show();
  }
  // 두 모습이 얼마나 다른가: 작게 그려 색이 눈에 띄게 달라진 점의 비율
  function apart(a, b) {
    const [p, q] = [a, b].map(x => { const g = el('canvas', { width: 90, height: 67 }).getContext('2d', { willReadFrequently: true }); g.drawImage(View.snap(x, 270, 202), 0, 0, 90, 67); return g.getImageData(0, 0, 90, 67).data; }); let n = 0, all = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 120 && q[i + 3] > 120) { all++; if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 60) n++; } return all ? n / all : 0;
  }
  const toStand = () => { village('stand'); stand(); };
  return { alone, came, rooms, redress, shop, ahead, stand, toStand, arrived, full, coming, portrait, enter, newcomer, peddler, ready, room: r => { room(r === true); }, village, ui, calendar, decorate: f => Decorate.open(f), bag, news, lit, stageFull, talk, person, askOne, asks: () => questList(), BLOOM, put, high, heroBox, backdrop, spot, pic, pickFish, picScene, panorama, lampScene, look, leave, dark, get scene() { return scene; } };
})();
