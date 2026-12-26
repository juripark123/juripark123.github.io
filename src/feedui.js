// 먹이 주기 화면과 먹이마다 다른 움직임. 규칙은 feed.js, 물속은 stage.js가 맡는다
const FeedUI = (() => {
  const TAU = Math.PI * 2, mine = { naup: 1, worm: 1, blood: 1, mosq: 1 };
  let slurp = null;                                                // 입에 물고 있는 실지렁이

  // ---------- 물속 ----------
  // 이 먹이는 여기서 움직인다. true면 stage의 원래 움직임을 건너뛴다
  function move(st, f, dt) {
    if (!mine[f.kind]) return false; const k = st.w / 390, t = st.t, a = t - f.t, lo = st.floor || st.H * .9, hi = st.H * (st.ky > 1 ? .1 : .17);
    if (f.kind === 'naup') { f.vx += Math.sin(t * 3.1 + f.ph * 7) * 60 * k * dt; f.vy += ((Math.sin(t * 7 + f.ph * 5) > .2 ? -16 : 20) * k - f.vy) * dt * 4; f.vx *= Math.exp(-1.6 * dt); }
    if (f.kind === 'worm') { f.vx = 0; f.vy = f.y < lo - 3 ? 170 * k : 0; if (f.hp == null) f.hp = 3; }
    if (f.kind === 'blood') { f.vx = Math.sin(t * 1.7 + f.ph) * 16 * k; f.vy = 24 * k; }
    if (f.kind === 'mosq') { if (f.dive > 0) { f.dive -= dt; f.vy = 58 * k; f.vx = Math.sin(t * 13 + f.ph) * 70 * k; } else { f.vy = f.y > hi ? -22 * k : 0; f.vx = f.y > hi ? Math.sin(t * 8 + f.ph) * 34 * k : 0; const o = st.mouth(); if (f.y <= hi + 2 && Math.hypot(f.x - o[0], f.y - o[1]) < 70 * k && t - (f.dove || -9) > 3) { f.dove = t; f.dive = .7; } } }
    f.x = Math.max(24, Math.min(st.W - 24, f.x + f.vx * dt)); f.y = Math.max(hi, Math.min(lo, f.y + f.vy * dt));
    if (st.me && !st.me.dash && a > .15) { const o = st.mouth(); if (Math.hypot(f.x - o[0], f.y - o[1]) < 11 * k + 4) st.bite(f); }
    return true;
  }
  // 한 번에 사라지지 않는 먹이. true면 아직 남았다
  function nibble(st, f) {
    const k = st.w / 390;
    if (f.kind === 'naup') { for (const x of st.foods) if (x !== f && x.kind === 'naup' && !x.gone && Math.hypot(x.x - f.x, x.y - f.y) < 26 * k) { x.gone = 1; st.on.eat && st.on.eat(x, 0); } return false; }
    if (f.kind !== 'worm') return false;
    slurp = { t0: st.t, ph: f.ph }; if (f.hp == null) f.hp = 3; if (--f.hp <= 0) return false;
    const m = st.me; m.dash = null; m.ate = st.t; m.combo++; m.full = Math.min(1, m.full + .1); m.vx = -m.face * 130 * k; m.vy = -70 * k;      // 물고 뒤로 당긴다
    st.splash(f.x, f.y, 4); Sound.bite(m.combo); Sound.buzz(12); st.on.eat && st.on.eat(f, m.combo); return true;
  }
  const curve = (g, n, fx, fy) => { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(fx(i / n), fy(i / n)); g.stroke(); };
  const twice = (g, ink, w, col, wide, fn) => { g.strokeStyle = ink; g.lineWidth = w; fn(); g.strokeStyle = col; g.lineWidth = wide; fn(); };
  // 원점은 이미 먹이 자리로 옮겨져 있다
  function draw(g, f, t, px) {
    if (!mine[f.kind]) return false; const ink = px ? '#3b2418' : 'rgba(90,45,35,.75)'; g.lineJoin = 'round';
    { const p = f.ph || 0, k = f.kind, up = f.dive > 0 || f.vy < 0; let ok = false; g.save();
      if (k === 'naup') ok = Pics.draw(g, 'naup', 11.5, { turn: Math.sin(t * 9 + p) * .5 });
      if (k === 'worm') { const hp = f.hp == null ? 3 : f.hp; g.translate(0, 5); g.transform(1, 0, Math.sin(t * 2.4 + p) * .16, 1, 0, 0); ok = hp > 0 ? Pics.draw(g, 'worms', 15 + hp * 5, { foot: 1 }) : true; }
      if (k === 'blood') ok = Pics.draw(g, 'blood1', 16 + Math.sin(t * 6 + p), { turn: t * 1.1 + p });
      if (k === 'mosq') { g.translate(0, 6); ok = Pics.draw(g, 'mosq1', 22, { turn: Math.sin(t * (up ? 13 : 4) + p) * (up ? .38 : .14) }); }
      g.restore(); if (ok) return true; }
    if (f.kind === 'naup') { const r = px ? 2.6 : 2.1, h = Math.sin(t * 16 + f.ph) * 1.6; g.strokeStyle = px ? '#a34a1c' : 'rgba(170,80,35,.8)'; g.lineWidth = px ? 1.6 : .8; g.beginPath(); g.moveTo(-4, -1 + h); g.lineTo(0, 0); g.lineTo(4, -1 + h); g.stroke(); g.fillStyle = '#f08a3c'; g.beginPath(); g.ellipse(0, .8, r * .8, r * 1.2, 0, 0, TAU); g.fill(); }
    if (f.kind === 'worm') { const n = [0, 5, 9, 14][f.hp == null ? 3 : f.hp]; for (let i = 0; i < n; i++) { const b = (i - (n - 1) / 2) * (n > 5 ? 1.7 : 2.4), L = 13 + (i * 7 % 5) * 2.4, w = p => b + b * p * .5 + Math.sin(t * 2.6 + i * 1.3 + p * 3.2) * 4.5 * p, y = p => 2 - L * p; if (i % 2 || px) twice(g, ink, px ? 3.6 : 2.6, ['#c8564c', '#b3423f', '#d87668'][i % 3], px ? 2.2 : 1.6, () => curve(g, 6, w, y)); else { g.strokeStyle = '#d06a5e'; g.lineWidth = 1.6; curve(g, 6, w, y); } } }
    if (f.kind === 'blood') { const a = t * 1.1 + f.ph; g.rotate(a); twice(g, ink, px ? 6 : 5, '#c22f35', px ? 3.6 : 3.4, () => curve(g, 8, p => Math.cos(p * 4 - 2) * 7 - 3, p => Math.sin(p * 4 - 2) * 7)); g.strokeStyle = '#ef8a80'; g.lineWidth = 1; curve(g, 8, p => Math.cos(p * 3 - 1.5) * 6.4 - 3, p => Math.sin(p * 3 - 1.5) * 6.4); }
    if (f.kind === 'mosq') { const s = f.dive > 0 || f.vy < 0 ? 1 : .25, X = p => Math.sin(t * 13 * s + p * 4) * 4.5 * (.2 + s) * p, Y = p => p * 15 - 1; twice(g, ink, px ? 5 : 4, '#8d7a5b', px ? 2.8 : 2.5, () => curve(g, 7, X, Y)); g.fillStyle = '#6d5a40'; g.beginPath(); g.arc(X(1), Y(1), 3.2, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -1); g.lineTo(-2, -5); g.moveTo(0, -1); g.lineTo(2, -5); g.stroke(); }
    return true;
  }
  // 후루룩: 입가에 남은 실지렁이가 짧아진다
  function trail(st, g) {
    if (!slurp) return; const p = (st.t - slurp.t0) / .75; if (p >= 1 || p < 0) { slurp = null; return; } const k = st.w / 390, o = st.mouth(), px = View.style === 'px', L = 20 * (1 - p) * k;
    g.save(); g.translate(o[0], o[1]); g.lineCap = 'round'; for (let i = 0; i < 2; i++) twice(g, px ? '#3b2418' : 'rgba(90,45,35,.7)', 3.4 * k, '#c8564c', 2 * k, () => curve(g, 5, q => (i ? 1 : -1) * q * 4 * k + Math.sin(st.t * 15 + q * 4 + i) * 3 * q * k, q => q * L)); g.restore();
  }

  // ---------- 작은 그림 ----------
  function pic(id, n = 48) {
    const c = el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px`, 'aria-hidden': 'true' }), g = c.getContext('2d'), px = View.style === 'px', x = Feed.food(id), s = Feed.supp(id); if (THINGS.wc[id] && !(Pics.load(View.style).bad)) return Scenes.late(c, g => { g.translate(n, n); Pics.draw(g, id, n * 1.9); }); g.scale(n / 24, n / 24); g.translate(24, 24);
    if (s) {
      const r = px ? 0 : 4; g.strokeStyle = px ? '#3b2418' : '#5a4636'; g.lineWidth = px ? 2.4 : 1.4; const box = (a, b, w, h, col, q = r) => { g.fillStyle = col; g.beginPath(); g.roundRect(a, b, w, h, q); g.fill(); g.stroke(); };
      box(-4, -19, 8, 9, '#6b5748', px ? 0 : 3); box(-10, -10, 20, 28, 'rgba(255,255,255,.85)'); g.fillStyle = s.color; g.fillRect(-8, -1, 16, 17); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-5, 3, 10, 7); return c;
    }
    const kind = x ? x.kind : 'dust', put = (a, b, q, o = {}) => drawFood(g, { kind, x: a, y: b, ph: a * 1.7 + b, vx: 1, vy: 0, ...o }, a, q, px);
    if (kind === 'dust') { g.fillStyle = '#b98246'; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = Math.sqrt(i) * 3.2; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, px ? 1.8 : 1.4, 0, TAU); g.fill(); } }
    else if (kind === 'naup') for (let i = 0; i < 9; i++) put(Math.cos(i * 2.4) * Math.sqrt(i) * 5.4, Math.sin(i * 2.4) * Math.sqrt(i) * 5.4, 1); else if (kind === 'worm') put(0, 9, 1.25); else if (kind === 'pellet') [[-8, 4], [7, 6], [0, -7]].forEach(p => put(...p, 1.25)); else if (kind === 'flea') [[-8, 6], [8, -4]].forEach(p => put(...p, 1.2)); else put(0, kind === 'mosq' ? -9 : 0, 1.5);
    return c;
  }

  // ---------- 먹이 주기 ----------
  // 고른 먹이와 영양제는 다음 끼니에도 이어진다. 먹는 중에도 아래에서 바꿀 수 있다
  function feed(f, { list, done, after }) {
    const B = Feed.box(), day = Core.S.today, M = day.meal = day.meal || { eaten: {}, full: 0 }, eaten = M.eaten; let full = M.full, dropped = full, over = false, last = null, saidFav = false; if (!Feed.have(B.last)) B.last = 'pellet'; if (!Feed.have(B.supp)) B.supp = '';
    const tried = { ...(f.fd ? f.fd.tried : {}) }, G = Easy.gauge('feed', '배부른 정도'), title = el('div', { class: 'chip', id: 'work' }, G.box), say = () => {}, dock = el('div', { class: 'feeddock' });
    const chip = (x, on, fn) => { const own = Feed.have(x.id), love = own && Feed.found(f) === x.id; return el('button', { type: 'button', class: own ? '' : 'far', 'aria-pressed': String(on), 'aria-label': x.name + (own ? love ? ', 가장 좋아하는 먹이' : '' : ', 아직 없어요'), onclick: () => { if (!own) { Sound.no(); return toast(Feed.where(x.id)); } Sound.tap(); fn(); Core.save(); menu(); } }, pic(x.id, 40), el('small', {}, x.name), love ? el('i', { class: 'fav' }, icon('heart')) : null); };
    let all = false; const show = L => all ? L : L.filter(x => Feed.have(x.id)), rest = [...FOODS, ...SUPPS].filter(x => !Feed.have(x.id)).length;   // 아직 없는 먹이는 접어 둔다
    const far = () => rest && !all ? el('button', { type: 'button', onclick: () => { Sound.tap(); all = true; menu(); sink(); } }, el('b', {}, '+' + rest), el('small', {}, '아직 없는 것')) : null, sink = () => { stage.floor = $('#app').clientHeight - dock.offsetHeight - 16; };
    const menu = () => { const y = [...dock.children].map(c => c.scrollLeft); dock.replaceChildren(el('div', { class: 'feedrow', role: 'group', 'aria-label': '먹이 고르기' }, show(FOODS).map(x => chip(x, B.last === x.id, () => { B.last = x.id; say(x.move); })), far()), el('div', { class: 'feedrow sup', role: 'group', 'aria-label': '영양제 고르기' }, show(SUPPS).map(x => chip(x, B.supp === x.id, () => { B.supp = B.supp === x.id ? '' : x.id; say(B.supp ? `${josa(x.name, '을', '를')} 섞어 줘요` : '영양제 없이 줘요'); })))); [...dock.children].forEach((c, i) => c.scrollLeft = y[i] || 0); };
    const end = fn => { over = true; stage.floor = 0; stage.flaring = 0; stage.brisk = 0; fn(); };
    if (full) G.set(full / Feed.FULL);
    menu(); $('#ui').replaceChildren(el('div', { class: 'top' }, title, el('button', { class: 'round', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: () => { Core.save(); end(last || done); } }, icon('x'))), window.place === 'tank' ? Home.camera() : '', dock);
    Easy.hand([.5, .13], 'tap'); sink(); const on = dock.querySelector('[aria-pressed=true]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 90;      // 바닥에 앉는 먹이가 아래 단추에 가리지 않게
    stage.hungry = 1; stage.brisk = 1; stage.rest = null; stage.goal = null; let shook = -9;
    const byKind = k => FOODS.find(x => x.kind === k);
    function drop(x, y) {
      const d = Feed.food(B.last), size = d.fill * d.n * (d.kind === 'worm' ? 3 : 1); if (over || dropped - full > 4 || dropped > 8) return true; dropped += size; Easy.hand(null);
      for (let i = 0; i < d.n; i++) stage.drop(d.kind, Math.max(24, Math.min(stage.W - 24, x + (d.n > 1 ? (Math.random() - .5) * 62 : 0))), d.kind === 'naup' ? stage.H * .18 + Math.random() * 60 : Math.min(y, stage.H * .16) + (d.n > 1 ? Math.random() * 30 : 0));
      if (B.supp) stage.splash(x, stage.H * .15, 7, Feed.supp(B.supp).color); Sound.plop(); stage.splash(x, stage.H * .1, 4);
      if (!tried[d.id]) { tried[d.id] = 1; say(d.move); if (f.temper === 'shy' && d.id !== 'pellet') { stage.hungry = 0; Easy.tell('study', '이게 뭐지?', '처음 보는 먹이를 살펴봐요'); setTimeout(() => { if (!over) stage.hungry = 1; }, 1300); } }
      return true;
    }
    const shake = (x, y) => { if (stage.t - shook > .16) { shook = stage.t; drop(x, y); } };
    stage.on = { tap: drop, down: (x, y) => { shook = stage.t; return drop(x, y); }, drag: shake, tick: dt => { if (!over && !stage.foods.length && full < Feed.FULL && stage.t - shook > 2.2) { shook = stage.t; if (!document.querySelector('#ui .hand')) Easy.hand([.5, .13], 'tap'); } if (!over && stage.hungry) Play.pull(dt, 54 * stage.w / 390, 260 * stage.w / 390); }, draw: g => trail(stage, g), eat: x => {
      if (over) return; const d = byKind(x.kind); eaten[d.id] = (eaten[d.id] || 0) + d.fill; full = M.full = full + d.fill;
      if (d.id === Feed.favorite(f) && !saidFav) { saidFav = true; stage.flaring = 1; setTimeout(() => stage.flaring = 0, 1500); for (let i = 0; i < 10; i++) stage.splash(stage.me.x, stage.me.y - 20, 1, 'rgba(226,110,110,.85)'); Sound.love(); Easy.hearts(6); }
      G.set(full / Feed.FULL);
      if (full >= Feed.FULL - .01) { over = true; stage.hungry = 0; const left = stage.foods.length; const r = Feed.meal(list, eaten, B.supp, left).find(x => x.f === f) || {}; delete day.meal; last = () => after(r); Easy.hearts(3); stage.me.look = stage.t; setTimeout(() => { if (stage.on.tap !== drop) return; stage.foods = []; const L = list.filter(x => x !== f), go = () => { if (stage.on.tap === drop) end(() => after(r)); }; L.length ? crowd(L, B.last, go) : go(); }, 650); }
    } };
  }
  // 다른 어항 아이들도 저마다의 어항에서 한꺼번에 받아먹는다. 누르면 바로 넘어간다
  function crowd(L, id, next) {
    let out = false; const go = () => { if (out) return; out = true; box.remove(); next(); }, show = L.slice(0, 6);
    const box = el('button', { type: 'button', class: 'crowd n' + Math.min(3, show.length), 'aria-label': '다른 어항 아이들도 먹어요', onclick: go }, show.map((f, i) => el('span', { class: 'tank', style: `--d:${i * .09}s` }, el('span', { class: 'gulp' }, View.picture(f, 150, 108, { flare: .8 })), [0, 1, 2].map(j => el('i', { style: `left:${34 + j * 15}%;animation-delay:${i * .09 + j * .1}s` }, pic(id, 22))))), el('span', { class: 'crowdsay' }, '다른 아이들도 함께 냠냠'), L.length > 6 ? el('b', {}, '+' + (L.length - 6)) : null);
    $('#ui').append(box); show.forEach((f, i) => setTimeout(() => { if (!out) { Sound.bite(i + 2); Sound.buzz(8); } }, 520 + i * 90)); setTimeout(go, 1350 + show.length * 60);
  }
  const praise = r => el('span', { class: 'tell' }, pict('feed'), el('b', {}, '냠냠!'), r.glowUp ? pict('shine') : null, r.vigorUp ? pict('vigor') : null, Easy.vh(r.glowUp ? '윤기가 올랐어요' : r.vigorUp ? '활력이 올랐어요' : ''));

  // ---------- 수첩, 가게, 베타 정보 ----------
  const dots = (n, label) => el('span', { class: 'fdots', role: 'img', 'aria-label': `${label} ${n} / 5` }, [0, 1, 2, 3, 4].map(i => el('i', { class: i < n ? 'on' : '' })));
  function card(f) {
    const v = Feed.found(f), one = (ic, n, name) => el('span', { class: 'fchip' }, pict(ic), dots(n, name)); return el('button', { type: 'button', class: 'note', style: 'width:100%;text-align:left', 'aria-label': '먹이 수첩', onclick: () => { Sound.tap(); book(); } }, el('div', { class: 'row' }, one('shine', Feed.level(f), '윤기'), one('vigor', Feed.power(f), '활력'), el('span', { class: 'fchip', 'aria-label': '가장 좋아하는 먹이' }, pict('breed'), v ? pic(v, 34) : el('b', {}, '?'))));
  }
  const ups = x => el('span', { class: 'fchip', style: 'display:inline-flex' }, x.glow ? pict('shine') : null, x.vigor ? pict('vigor') : null, x.love ? pict('breed') : null, x.gut ? pict('health') : null);
  // 그림을 누르면 자세한 이야기가 나온다
  const info = x => sheet(x.name, [el('div', { class: 'row', style: 'justify-content:center' }, pic(x.id, 96), ups(x)), el('p', {}, x.game), el('p', { class: 'muted' }, x.real), Feed.have(x.id) ? null : el('p', {}, Feed.where(x.id))]);
  const cell = (x, foot) => el('div', { class: 'foodcell' + (Feed.have(x.id) ? '' : ' no') }, el('button', { type: 'button', 'aria-label': x.name + ' 알아보기', onclick: () => { Sound.tap(); info(x); } }, pic(x.id, 62), el('b', {}, x.name), ups(x)), foot);
  const from = x => Feed.have(x.id) ? null : el('span', { class: 'from', title: Feed.where(x.id) }, pict(x.trip ? 'boat' : 'basket'), Easy.vh(Feed.where(x.id)));
  function book() { sheet('먹이 수첩', [el('div', { class: 'two' }, FOODS.map(x => cell(x, from(x)))), el('h3', {}, '영양제'), el('div', { class: 'two' }, SUPPS.map(x => cell(x, from(x))))], { full: true }); }
  function shop() {
    const p = sheet('먹이와 영양제', [], { full: true }), draw = () => p.fill(el('div', { class: 'two' }, [...FOODS, ...SUPPS].filter(x => x.price).map(x => { const c = cell(x, Feed.have(x.id) ? el('span', { style: 'color:var(--teal)' }, icon('check'), Easy.vh('가지고 있어요')) : btn(`${x.price}코인`, () => { const r = Feed.buy(x.id); if (r !== 'ok') return toast(r); Sound.coin(); toast(`이제 ${josa(x.name, '을', '를')} 줄 수 있어요`); draw(); Home.ui(); }, 'sub')); c.classList.remove('no'); return c; }))); draw();
  }
  const tripNote = x => x ? el('div', { class: 'row' }, pic(x.id, 60), el('b', { class: 'grow' }, `${josa(x.name, '을', '를')} 데려왔어요. 이제 먹이로 줄 수 있어요`)) : null;

  // ---------- 모습 ----------
  // 윤기: 색이 조금 진해지고 광이 돈다. 활력: 지느러미가 조금 더 펴진다
  function tint(f, lk) { const n = Feed.level(f); if (!n) return; const k = n * .075; for (const c of ['pig', 'irid', 'finc']) { const v = lk[c], l = v[0] * .3 + v[1] * .6 + v[2] * .1; lk[c] = v.map(x => Math.max(0, Math.min(1, x + (x - l) * k))); } lk.finShine = Math.min(1, lk.finShine + n * .03); }
  function shape(f, o) { const n = Feed.power(f); o.fins *= 1 + n * .032; o.spread *= 1 + n * .02; }
  return { move, nibble, draw, trail, pic, feed, praise, card, book, shop, tripNote, tint, shape };
})();
