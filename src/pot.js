// 옹기 어항: 메다카 항아리처럼 위에서 내려다보는 어항. 옆이 비치지 않는 그릇에 물을 담고 풀을 띄운다. 큰 어항처럼 집에 하나뿐이고 베타 한 마리가 산다
// 규칙과 저장은 core.js의 "옹기 어항"에 있다. S.tanks.pot = { pot: 1, fish, items: [], skin, own: [산 그릇과 띄울 것], floats: [{ k, x, y, r }] }. x와 y는 물 가운데가 0, 물가가 1
// 베타는 fishview.js의 Above(위에서 본 모습). 옆모습이 필요한 일(거울, 진찰)은 "옆에서 보기"로 유리통에 잠깐 떠서 본다
const Pot = (() => {
  const S = () => Core.S, T = () => Core.potTank(), TAU = Math.PI * 2, R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + R() * (b - a), MOST = 8, OPEN = 15;
  // rim: 그릇 바깥 반지름에서 물이 차지하는 몫
  const SKIN = {
    onggi: { name: '갈색 옹기', cost: 0, rim: .777 },
    blue: { name: '도자기 그릇', cost: 500, rim: .724 },
    stone: { name: '돌그릇', cost: 500, rim: .716 },
  };
  // 띄울 것. size: 물 반지름에 견준 너비
  const FLOAT = {
    pad1: { name: '연잎', size: .46 }, pad2: { name: '짙은 연잎', size: .5 }, l1: { name: '흰 수련', size: .5 },
    duckweed: { name: '개구리밥', size: .44, cost: 80 }, mapleaf: { name: '단풍잎', size: .24, cost: 60 }, petal: { name: '벚꽃', size: .19, cost: 60 },
  };
  const LILIES = ['l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9'], kindOf = k => FLOAT[k] || { name: Lily.NAME[k], size: .5 };
  const kinds = () => [...Object.keys(FLOAT), ...(((S().across || {}).green && (S().lily || {}).seen) ? LILIES.filter(k => S().lily.seen[k]) : [])], owns = k => !(SKIN[k] || kindOf(k)).cost || T().own.includes(k), shade = x => /^(pad|l\d|duck)/.test(x.k);
  const holds = f => !!f && !!T() && T().fish === f.id, fish = () => T() && T().fish ? S().fish.find(f => f.id === T().fish) || null : null, on = () => !!T() || S().day >= OPEN;

  // ---------- 그림 ----------
  // 그릇 그림(Nano Banana): [파일, 물 가운데 x, y, 물 반지름]. 그림 너비를 1로 잰 값이다. 바꿀 때는 이 값과 SKIN의 rim을 새 그림에서 다시 잰다
  const ART = { onggi: ['wc-pot-onggi', .5, .502, .361], blue: ['wc-pot-blue', .5005, .5005, .326], stone: ['wc-pot-stone', .5, .5, .332], yard: ['wc-pot-yard'], float: ['wc-pot-float'] }, pics = {}, came = new Set();
  function image(k) { if (pics[k]) return pics[k]; const i = pics[k] = new Image(), tell = () => { came.forEach(f => f()); Scenes.arrive(); }; i.onload = () => { const go = () => { i.ok = 1; tell(); }; i.decode().then(go, go); }; i.onerror = () => setTimeout(() => { delete pics[k]; tell(); }, 6000); i.src = `art/flow/${ART[k][0]}.webp`; return i; }
  // 마루. 가운데에서 거울처럼 이어 붙여 어느 화면에서나 널빤지 굵기가 비슷하다(이음매는 그릇 밑)
  function yard(g, W, H) {
    g.fillStyle = '#c8a273'; g.fillRect(0, 0, W, H); const i = image('yard'); if (!i.ok) { Scenes.miss++; return; } const s = Math.max(W < 300 ? 260 : 460, Math.min(W, H) * .8); g.imageSmoothingQuality = 'high';
    for (let a = -Math.ceil(W / 2 / s); a * s < W / 2; a++) for (let b = -Math.ceil(H / 2 / s); b * s < H / 2; b++) { g.save(); g.translate(W / 2 + (a + .5) * s, H / 2 + (b + .5) * s); g.scale(a & 1 ? -1 : 1, b & 1 ? -1 : 1); g.drawImage(i, -s / 2 - .5, -s / 2 - .5, s + 1, s + 1); g.restore(); }
  }
  // 어항 방에서 처음 열 때 바로 보이게 미리 받아 둘 파일
  const files = () => on() ? ['yard', (T() || {}).skin || 'onggi', 'float'].map(k => ART[k][0].slice(3)) : [];
  const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  // 그릇 하나와 담긴 물, 마루에 지는 그늘. z: 바깥 반지름
  function bowl(g, x, y, z, skin) {
    const k = ART[skin] ? skin : 'onggi', [, ax, ay, ar] = ART[k], i = image(k), s = z * SKIN[k].rim / ar; if (!i.ok) { Scenes.miss++; return; }
    g.save(); const u = x + z * .05, v = y + z * .08, c = g.createRadialGradient(u, v, z * .86, u, v, z * 1.12); c.addColorStop(0, 'rgba(54,32,18,.55)'); c.addColorStop(1, 'rgba(54,32,18,0)'); g.fillStyle = c; disc(g, u, v, z * 1.12); g.fill();
    g.imageSmoothingQuality = 'high'; g.drawImage(i, x - ax * s, y - ay * s, s, s); g.restore();
  }
  // 바로 위에서 본 잎과 수련(wc-pot-float.webp 안의 자리). 수련 온실의 그림은 비스듬히 본 모습이라 쓰지 않는다(주리 12-31). 단풍잎과 벚꽃은 원래 납작해서 그대로 쓴다
  const TOP = { pad1: [1, 2, 300, 298], pad2: [303, 2, 300, 298], duckweed: [615, 11, 280, 279], ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ['l' + i, [6 + (i + 2) % 4 * 302, 10 + ((i + 2) / 4 | 0) * 302, 290, 281]])) };
  // 띄운 것 하나. 가운데가 x, y
  function float(g, o, x, y, r, lift = 0) {
    const a = TOP[o.k], n = kindOf(o.k).size * r, big = 1 + lift * .05, i = a && image('float'); if (a && !i.ok) { Scenes.miss++; return; }
    if (i && !i.shade) { const c = i.shade = document.createElement('canvas'), q = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight; q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#081a1a'; q.fillRect(0, 0, c.width, c.height); }   // 그늘도 잎 모양 그대로
    const put = im => { const s = n / Math.max(a[2], a[3]); g.drawImage(im, a[0], a[1], a[2], a[3], -a[2] * s / 2, -a[3] * s / 2, a[2] * s, a[3] * s); }, at = (dx, dy, f) => { g.save(); g.translate(x + dx, y + dy); g.rotate(o.r || 0); g.scale(big, big); f(); g.restore(); };
    g.imageSmoothingEnabled = true; at(n * .04 + lift * 6, n * .06 + lift * 9, () => { g.globalAlpha *= .3; if (a) put(i.shade); else { g.fillStyle = '#081a1a'; disc(g, 0, 0, n * .44); g.fill(); } }); at(0, -lift * 5, () => a ? put(i) : Pics.draw(g, o.k, n));
  }
  const dusk = () => ({ 0: 'rgba(255,226,170,.10)', 2: 'rgba(226,128,70,.18)', 3: 'rgba(18,28,74,.44)' })[S().slot];
  // 몸 길이가 len이 되는 크기
  const sizeFor = (top, len) => len / (top.nose - top.root + top.tail.R);
  // 작은 그림: 어항 방, 고르는 창. 베타는 한 번 그려 둔다
  function mini(g, W, H, t = T(), f = fish(), low = 0) {
    yard(g, W, H); const z = Math.min(W, H) * (low ? .4 : .46), x = W / 2, y = H * (low ? .42 : .5), r = z * SKIN[t.skin].rim; bowl(g, x, y, z, t.skin);
    if (f) { g.save(); disc(g, x, y, r); g.clip(); const top = new Above(f); for (let i = 0; i < 40; i++) top.swim(.03, -.5 + Math.sin(i * .12) * .25, .4); top.paint(g, x - r * .06, y + r * .06, sizeFor(top, r * 1.05), { shadow: r * .05 }); top.done(); g.restore(); }
    for (const o of t.floats) float(g, o, x + o.x * r, y + o.y * r, r); const d = dusk(); if (d) { g.fillStyle = d; g.fillRect(0, 0, W, H); }
  }
  function tile(t, w, h, low) {   // low: 아래에 이름표가 붙는 자리
    const d = Math.min(2, devicePixelRatio || 1), c = el('canvas', { width: Math.round(w * d), height: Math.round(h * d) }), draw = () => { const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingEnabled = true; mini(g, w, h, t, t.f || fish(), low); }; Scenes.late(c, () => draw()); return el('div', { class: 'tk pottile', style: `aspect-ratio:${w}/${h}` }, c);
  }

  // ---------- 들이기, 누가 살까 ----------
  function offer(after) {
    const c = el('div', { class: 'tank' }, tile({ skin: 'onggi', floats: START(), fish: '' }, 330, 210)), cost = Core.POT;
    const p = sheet('옹기 어항', [c, el('p', { class: 'center' }, '위에서 보는 어항이에요. 한 마리가 살아요.'), Easy.more('옆이 비치지 않는 그릇이라 위에서만 보여요. 송사리의 한 종류인 메다카를 이렇게 많이 키워요.', '베타를 이런 그릇에 키울 때는 물이 차가워지지 않게 하고, 뛰어나오지 않게 덮어 줘야 해요. 게임에서는 걱정하지 않아도 돼요.')],
      { foot: [btn('나중에', () => p.close(), 'sub'), btn(`들이기 · ${cost}코인`, () => { if (!Core.buyPot(START())) return toast(lackCoin(cost)); Sound.coin(); p.close(); open(after); }, S().coin < cost ? 'sub' : '')] });
  }
  const START = () => [{ k: 'pad1', x: -.48, y: -.42, r: .9 }, { k: 'pad2', x: .52, y: .36, r: 2.6 }, { k: 'l1', x: .42, y: -.5, r: .3 }];
  function choose(done) {
    const L = S().fish.filter(f => !holds(f) && !Couple.of(f) && !(Core.tankFor(f) || {}).girls); if (!L.length) return toast('옮겨 올 수 있는 베타가 없어요');
    World.pickFish('누가 옹기에 살까요', L, f => { const no = Core.move(f, T()); if (no) return toast(no === 'pair' ? '짝과 함께 사는 아이예요' : '지금은 옮길 수 없어요'); Sound.plop(); done(); });
  }
  function sideways(f) { while (sheets.length) { const x = sheets.at(-1); if (x.lock) break; x.close(); } S().cur = S().fish.indexOf(f); World.stageFull(); Home.enter(); toast('유리통에 잠깐 떠서 옆모습을 봐요', 2600); }

  // ---------- 위에서 보는 화면 ----------
  let alive = null; const test = {};
  function open(after) {
    if (!T()) return on() ? offer(after) : null; const t = T(), c = el('canvas', { class: 'dreamsea', role: 'img' }), say = el('div', { class: 'dreamsay', 'aria-live': 'polite' }), head = el('div', { class: 'pothead' }), strip = el('div', { class: 'dreampick potbar' }), box = el('div', { class: 'dreambox potbox' }, c, head, say);
    const p = sheet('옹기 어항', [box, strip], { full: true, onclose: () => { came.delete(redo); Core.save(); alive = null; if (top) top.done(); after ? after() : Home.ui(); } }); p.el.classList.add('dream'); const life = alive = {}, g = c.getContext('2d');
    let f = fish(), top = null, W = 0, H = 0, d = 1, X = 0, Y = 0, r = 1, bg = null, stale = 1, mode = '', told = 0, held = null, goal = null, near = 0, m = null, food = [], meal = null, odd = 0; const rings = [], redo = () => { stale = 1; }; came.add(redo); if (Sound.hold) Sound.hold('water', p.el);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tell = (x, n = 3) => { say.textContent = x; told = n; }, ring = (x, y, k = 1) => { if (rings.length < 24) rings.push({ x, y, k, t: 0 }); };
    function settle() { if (top) top.done(); f = fish(); top = f ? new Above(f) : null; m = { x: rnd(-.2, .2), y: rnd(-.2, .2), a: R() * TAU, v: 0, gx: 0, gy: 0, wait: 0, k: 'roam', air: rnd(6, 12), under: null }; }
    const LEN = 1.05, size = () => sizeFor(top, r * LEN), room = () => .985 - LEN * .4;
    function fit() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h || w === W && h === H) return; W = w; H = h; d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(W * d); c.height = Math.round(H * d); stale = 1; }
    const place = () => { const z = Math.min(W * .495, (H - 58) * .49); X = W / 2; Y = H / 2 + 22; r = z * SKIN[t.skin].rim; return z; };
    // ---- 헤엄: 바라보는 쪽으로만 나아가고 천천히 돈다 ----
    function next() {
      const cover = t.floats.filter(shade), q = { shy: .55, calm: .35, glut: .3, curious: .2, brave: .15 }[f.temper] || .3; m.under = null;
      if (cover.length && (S().slot === 3 || R() < q)) { const o = cover[R() * cover.length | 0], e = Math.hypot(o.x, o.y) || 1, z = Math.min(e, room()) / e; m.k = 'hide'; m.under = o; m.gx = o.x * z; m.gy = o.y * z; m.wait = rnd(4, 9) * (S().slot === 3 ? 3 : 1); return; }
      const a = R() * TAU, e = Math.sqrt(R()) * room(); m.k = 'roam'; m.gx = Math.cos(a) * e; m.gy = Math.sin(a) * e; m.wait = rnd(3, 7);
    }
    function swim(dt) {
      let gx = m.gx, gy = m.gy, v = { calm: .26, curious: .34, shy: .24, brave: .32, glut: .27 }[f.temper] || .28, turn = 2.1; const nose = LEN * .3, nx = m.x + Math.cos(m.a) * nose, ny = m.y + Math.sin(m.a) * nose;
      const bite = food.length ? food.reduce((a, b) => Math.hypot(b.x - nx, b.y - ny) < Math.hypot(a.x - nx, a.y - ny) ? b : a) : null; let stop = .1;
      if (bite) { gx = bite.x; gy = bite.y; v = .95; turn = 6.5; stop = 0; if (Math.hypot(bite.x - nx, bite.y - ny) < .11) eat(bite); }
      else if (goal) { gx = goal.x; gy = goal.y; const e = Math.hypot(gx, gy); if (e > .95) { gx *= .95 / e; gy *= .95 / e; } v = .6; turn = 4; stop = LEN * .42; near += dt; if (near > 4) { near = 0; pet(1); } }   // 손가락 바로 앞에서 멈춰, 손에 가리지 않는다
      else {
        m.wait -= dt; m.air -= dt; if (m.wait <= 0) next(); if (m.k === 'hide') stop = .07;
        if (m.air < 0) { m.air = rnd(9, 16); ring(nx, ny, .8); ring(nx, ny, .45); if (top) m.v *= .3; }   // 물 위 공기를 마시러 올라온다
      }
      const dx = gx - m.x, dy = gy - m.y, L = Math.hypot(dx, dy), want = Math.atan2(dy, dx), D = Math.atan2(Math.sin(want - m.a), Math.cos(want - m.a)), go = L > stop ? clamp((L - stop) / .22, .18, 1) : 0;
      m.w = (m.w || 0) + ((go || bite ? clamp(D * 3, -turn, turn) : Math.sin(top.t * .4) * .08) - (m.w || 0)) * Math.min(1, dt * 6); m.a += m.w * dt; const push = bite ? L < nose - .04 ? -.35 : v * Math.max(0, Math.cos(D)) ** 2 : go * v * Math.max(.12, Math.cos(D));   // 먹이가 배 밑에 있으면 뒤로 물러나 문다
      m.v += (push - m.v) * Math.min(1, dt * (bite ? 5 : 2.2));
      m.x += Math.cos(m.a) * m.v * dt; m.y += Math.sin(m.a) * m.v * dt; const e = Math.hypot(m.x, m.y), lim = bite || goal ? .985 - nose : room(); if (e > lim) { const q = Math.min(1, dt * 7); m.x += (m.x * lim / e - m.x) * q; m.y += (m.y * lim / e - m.y) * q; }
      top.swim(calm ? dt * .3 : dt, m.a, clamp(m.v / .6, .05, 1));
    }
    // ---- 띄운 것: 천천히 떠다니며 서로, 그리고 물가에 부딪힌다 ----
    function drift(dt) {
      const F = t.floats, rad = o => kindOf(o.k).size * .42; for (const o of F) { const q = o === held; o.vx = (o.vx || 0) * Math.exp(-dt * 1.1); o.vy = (o.vy || 0) * Math.exp(-dt * 1.1); if (q) continue; if (!calm) { o.vx += Math.sin(odd * .21 + o.x * 5) * .004 * dt; o.vy += Math.cos(odd * .17 + o.y * 5) * .004 * dt; } o.x += o.vx * dt; o.y += o.vy * dt; }
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j], n = (rad(a) + rad(b)) * .8, dx = b.x - a.x, dy = b.y - a.y || .001, e = Math.hypot(dx, dy); if (e < n) { const u = (n - e) / e * Math.min(1, dt * 4) * .5; if (a !== held) { a.x -= dx * u; a.y -= dy * u; } if (b !== held) { b.x += dx * u; b.y += dy * u; } } }
      for (const o of F) { const e = Math.hypot(o.x, o.y), n = Math.max(.2, 1 - rad(o)); if (e > n) { o.x *= n / e; o.y *= n / e; } }
    }
    // ---- 만지기 ----
    const at = e => { const b = c.getBoundingClientRect(); return [((e.clientX - b.left) * W / b.width - X) / r, ((e.clientY - b.top) * H / b.height - Y) / r]; };
    const over = (x, y) => [...t.floats].reverse().find(o => { const n = kindOf(o.k).size; return Math.hypot((x - o.x) / (n * .5), (y - o.y) / (n * .5)) < 1; });
    let down = null;
    c.addEventListener('pointerdown', e => {
      const [x, y] = at(e); if (Math.hypot(x, y) > 1.02) return; try { c.setPointerCapture(e.pointerId); } catch (z) {} down = { x, y, t: performance.now(), far: 0 }; if (meal) return drop(x, y);
      const o = over(x, y), on = f && Math.hypot(x - m.x, y - m.y) < .24; if (o && (mode === 'dress' || !on)) { held = o; down.o = o; down.ox = o.x - x; down.oy = o.y - y; t.floats.splice(t.floats.indexOf(o), 1); t.floats.push(o); return; } ring(x, y); Sound.drip && Sound.drip(); if (f && !on) goal = { x, y }; down.on = on;
    });
    c.addEventListener('pointermove', e => { if (!down) return; const [x, y] = at(e); down.far = Math.max(down.far, Math.hypot(x - down.x, y - down.y)); if (held) { const q = 1 / 60, ox = held.x, oy = held.y; held.x = x + down.ox; held.y = y + down.oy; held.vx = clamp((held.x - ox) / q * .12, -.4, .4); held.vy = clamp((held.y - oy) / q * .12, -.4, .4); } else if (f && !meal && (goal || down.far > .08)) goal = { x, y }; });
    const up = () => { if (!down) return; const w = down, tap = w.far < .05 && performance.now() - w.t < 350; down = null; near = 0; if (held) { if (tap && mode === 'dress') { t.floats.splice(t.floats.indexOf(held), 1); Sound.pop(); bar(); } else if (tap) { ring(w.x, w.y); Sound.drip && Sound.drip(); } held = null; Core.save(); return; } if (w.on && tap) pet(); if (goal && tap) { m.k = 'roam'; m.gx = goal.x; m.gy = goal.y; m.wait = 3; const e = Math.hypot(m.gx, m.gy), n = room(); if (e > n) { m.gx *= n / e; m.gy *= n / e; } } goal = null; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    function pet(quiet) { const h = Core.love(f, 1); Core.save(); if (!quiet) Sound.love(); hearts(h ? 5 : 2); m.wait = 0; top_(); }
    function hearts(n) { for (let i = 0; i < n; i++) { const h = el('i', { class: 'heartup', style: `left:${clamp(X + m.x * r + (i - (n - 1) / 2) * 17, 20, W - 20)}px;top:${Y + m.y * r - 22}px;animation-delay:${i * .09}s` }, icon('heart')); box.append(h); setTimeout(() => h.remove(), 1700); } }
    // ---- 먹이: 위에서 떨어뜨리면 올라와 받아먹는다. 규칙은 집 어항의 먹이 주기와 같다 ----
    function feed() {
      if (S().fedClean[0]) return Easy.tell('feed', '배불러요'); if (!Feed.any()) return FeedUI.need('pellet', () => { bar(); feed(); });
      const ill = x => Health.sick(x) && x.ill.phase === 'care' && Health.of(x.ill.id).care.includes('fast'); if (ill(f)) return Easy.tell('nofeed', `${josa(nameOfFish(f), '은', '는')} 오늘 쉬어요`, '다른 어항에서 먹이를 줘요', 3000);
      const B = Feed.box(); if (!Feed.have(B.last)) B.last = FOODS.find(x => Feed.have(x.id)).id; if (!Feed.have(B.supp)) B.supp = ''; const M = S().today.meal || { eaten: {}, full: 0 }; meal = { x: Feed.food(B.last), eaten: M.eaten, full: M.full, out: M.full, list: S().fish.filter(x => !ill(x)), G: Easy.gauge('feed', '배부른 정도') }; meal.G.set(meal.full / Feed.FULL); mode = 'feed'; bar(); top_(); tell('물 위를 톡톡 눌러 주세요', 4);
    }
    function drop(x, y) { const q = meal.x, n = q.fill * q.n; if (meal.out - meal.full > 4 || meal.out > 8) return; meal.out += n; for (let i = 0; i < q.n; i++) { const e = Math.hypot(x, y), z = e > .84 ? .84 / e : 1; food.push({ x: x * z + (q.n > 1 ? rnd(-.12, .12) : 0), y: y * z + (q.n > 1 ? rnd(-.12, .12) : 0), ph: R() * 9 }); } ring(x, y, .6); Sound.plop(); say.textContent = ''; }
    function eat(o) {
      food.splice(food.indexOf(o), 1); ring(o.x, o.y, .5); Sound.bite(1); Sound.buzz(12); m.v *= .5; if (!meal) return; const q = meal; q.eaten[q.x.id] = (q.eaten[q.x.id] || 0) + q.x.fill; q.full += q.x.fill; q.G.set(q.full / Feed.FULL); S().today.meal = { eaten: q.eaten, full: q.full }; if (q.full < Feed.FULL - .01) { if (!food.length) q.out = q.full; return; }
      const L = food.length, res = Feed.meal(q.list, q.eaten, Feed.box().supp, L).find(x => x.f === f) || {}; delete S().today.meal; meal = null; food = []; mode = ''; S().tips.fed = 1; const o2 = Core.care(0); hearts(3); toast(FeedUI.praise(res)); if (o2 && Home.pass) Home.pass(o2); bar(); top_();
    }
    // ---- 단추 ----
    function top_() { head.replaceChildren(...(meal ? [el('span', { class: 'chip' }, meal.G.box)] : f ? [el('button', { type: 'button', class: 'chip', 'aria-label': `${nameOfFish(f)} 자세히 보기`, onclick: () => { Sound.tap(); Home.detail(f); } }, sexMark(f), el('b', {}, nameOfFish(f))), el('span', { class: 'chip' }, Easy.love(f))] : [])); c.setAttribute('aria-label', f ? `위에서 본 옹기 어항. ${nameOfFish(f)}` : '빈 옹기 어항'); }
    const act = (ic, name, fn, o = {}) => el('button', { type: 'button', class: 'dreamone potact' + (o.done ? ' done' : ''), 'aria-label': o.full || name, onclick: () => { Sound.tap(); fn(); } }, typeof ic === 'string' ? pict(ic) : ic, el('span', {}, name));
    const again = () => { settle(); bar(); top_(); if (f) tell('물에 손을 대면 따라와요', 5); else tell('아래에서 살 아이를 골라 주세요', 9e9); };
    function bar() {
      const x0 = strip.scrollLeft; box.classList.toggle('dressing', mode === 'dress');
      if (mode === 'feed') strip.replaceChildren(act(icon('x'), '그만', () => { meal = null; food = []; mode = ''; Core.save(); bar(); top_(); }), ...FOODS.filter(x => Feed.have(x.id)).map(x => { const b = act(FeedUI.pic(x.id, 40), x.name, () => { Feed.box().last = x.id; meal.x = x; bar(); }); b.setAttribute('aria-pressed', String(meal.x.id === x.id)); return b; }));
      else if (mode === 'dress') strip.replaceChildren(act(icon('check'), '다 했어요', () => { mode = ''; Core.save(); bar(); }), ...kinds().map(k => pickOne(k, kindOf(k), () => add(k), c => { c.translate(36, 26); float(c, { k }, 0, 0, 48 / kindOf(k).size); })), ...Object.entries(SKIN).map(([k, x]) => { const b = pickOne(k, x, () => { t.skin = k; stale = 1; Core.save(); Sound.pop(); bar(); }, c => bowl(c, 36, 27, 25, k)); b.setAttribute('aria-pressed', String(t.skin === k)); return b; }));
      else if (!f) strip.replaceChildren(act('tank', '누가 살까요', () => choose(again)), act('plant', '꾸미기', dress));
      else strip.replaceChildren(act('feed', S().fedClean[0] ? '먹었어요' : '먹이', feed, { done: S().fedClean[0] }), act('plant', '꾸미기', dress), act('tank', '옆모습', () => sideways(f), { full: '유리통에 떠서 옆모습 보기' }), act('snap', '사진', photo), act('family', '바꾸기', change, { full: '사는 아이 바꾸기' }));
      strip.scrollLeft = mode ? x0 : 0;
    }
    function pickOne(k, x, fn, draw) {
      const e = el('canvas', { width: 144, height: 108 }), has = owns(k); Scenes.late(e, g => { g.setTransform(2, 0, 0, 2, 0, 0); draw(g); });
      return el('button', { type: 'button', class: 'dreamone', 'aria-label': has ? x.name : `${x.name}. ${x.cost}코인`, onclick: async () => { Sound.tap(); if (!owns(k)) { if (S().coin < x.cost) { Sound.no(); return toast(lackCoin(x.cost)); } if (!await ask(`${josa(x.name, '을', '를')} 살까요?`, `${x.cost}코인이에요. 지금 ${S().coin.toLocaleString()}코인이 있어요. 한 번 사면 계속 쓸 수 있어요.`, '사기', '나중에') || !Core.potBuy(k, x.cost)) return; Sound.coin(); } fn(); } }, e, el('span', {}, x.name), has ? null : el('em', { class: 'potcost' }, pict('coin'), x.cost));
    }
    function dress() { mode = 'dress'; bar(); tell('끌어서 옮기고, 톡 누르면 걷어요', 5); }
    function add(k) { if (t.floats.length >= MOST) return tell(`${MOST}개까지 띄울 수 있어요. 물 위의 것을 톡 누르면 걷어요`, 4); const a = R() * TAU, o = { k, x: Math.cos(a) * .45, y: Math.sin(a) * .45, r: R() * TAU }; t.floats.push(o); ring(o.x, o.y); Sound.plop(); Core.save(); bar(); }
    function change() {
      const q = sheet('사는 아이 바꾸기', [el('p', { class: 'center' }, `지금은 ${josa(nameOfFish(f), '이', '가')} 살아요.`)], { foot: [btn('어항으로 옮기기', () => { const to = Core.freeTanks()[0]; if (!to) return toast('빈 어항이 없어요. 다른 아이와 바꿔 주세요', 3000); Core.move(f, to); Sound.plop(); q.close(); again(); }, 'sub'), btn('다른 아이와 바꾸기', () => { q.close(); choose(again); })] });
    }
    function photo() { if (!Shots.room()) return toast('사진첩이 가득 찼어요. 도감에서 정리해 주세요'); const w = 420, o = el('canvas', { width: w, height: w }), z = r * 1.22, s = Math.min(W, H, z * 2); o.getContext('2d').drawImage(c, (X - s / 2) * d, clamp((Y - s / 2) * d, 0, Math.max(0, c.height - s * d)), s * d, s * d, 0, 0, w, w); Book.keep(o, nameOfFish(f)); }
    settle(); fit(); bar(); top_(); if (!f) tell('아래에서 살 아이를 골라 주세요', 9e9); else if (!S().tips.pot) { S().tips.pot = 1; tell('물에 손을 대면 따라와요', 6); }
    let wet = 0;
    Games.run(c, dt => {
      if (alive !== life) return; fit(); if (!W || sheets.at(-1) !== p && !stale) return; if (f !== fish()) again();
      const z = place(); if (stale) { stale = 0; Scenes.miss = 0; bg = bg || document.createElement('canvas'); bg.width = c.width; bg.height = c.height; const q = bg.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); yard(q, W, H); bowl(q, X, Y, z, t.skin); if (Scenes.miss) setTimeout(redo, 400); }
      odd += dt; if (f) swim(dt); drift(dt); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bg, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.save(); disc(g, X, Y, r - 1); g.clip(); g.imageSmoothingEnabled = true;
      if (f && !top.paint(g, X + m.x * r, Y + m.y * r, size(), { shadow: r * .05 })) { const s = View.snap(f, 220, 165, { flare: .3 }); g.save(); g.translate(X + m.x * r, Y + m.y * r); g.rotate(m.a); g.drawImage(s, -r * .5, -r * .375, r, r * .75); g.restore(); }   // 그래픽 연결을 못 여는 폰
      for (const o of food) drawFood(g, { kind: meal ? meal.x.kind : 'pellet', x: X + o.x * r, y: Y + o.y * r, ph: o.ph, vx: 1, vy: 0 }, odd, r / 190);
      if (Weather.rain() && !calm && (wet -= dt) < 0) { wet = .22; const a = R() * TAU, e = Math.sqrt(R()); ring(Math.cos(a) * e, Math.sin(a) * e, .4); }
      for (let i = rings.length; i--;) { const o = rings[i]; if ((o.t += dt * 1.1) > 1) { rings.splice(i, 1); continue; } g.globalAlpha = (1 - o.t) * .6; g.strokeStyle = '#f4fffa'; g.lineWidth = 1.6; for (const q of [1, .6]) { disc(g, X + o.x * r, Y + o.y * r, r * .3 * o.k * o.t * q); g.stroke(); } } g.globalAlpha = 1; g.restore();
      for (const o of t.floats) float(g, o, X + o.x * r, Y + o.y * r, r, o === held ? 1 : 0);
      const q = dusk(); if (q) { g.fillStyle = q; g.fillRect(0, 0, W, H); } if (told > 0 && (told -= dt) <= 0) say.textContent = '';
    });
    test.view = { get m() { return m; }, get r() { return r; }, get at() { return [X, Y]; }, feed, dress, food: () => food }; return p;
  }

  // ---------- 어항 방에서 ----------
  function card(wide, after, tidy, from, put, pick) {
    const t = T(), h = Math.round(wide * .5); if (!t) return tidy || !on() ? null : el('button', { class: 'cell spare', type: 'button', onclick: () => { Sound.tap(); offer(after); } }, el('div', { class: 'tk', style: `aspect-ratio:${wide}/${Math.round(wide * .26)}` }, el('span', {}, el('b', {}, '옹기 어항 놓기'), el('span', { class: 'cost' }, Core.POT))));
    const f = fish(); return el('button', { class: 'cell big' + (from ? from === f ? ' on' : ' target' : ''), type: 'button', 'aria-label': f ? `옹기 어항. ${nameOfFish(f)}` : '빈 옹기 어항', onclick: () => { if (tidy && from) return put(t); if (tidy) return f ? pick(f) : toast('먼저 옮길 베타를 눌러요'); Sound.tap(); open(after); } }, tile(t, wide, h, 1), el('span', { class: 'spot' }, '옹기 어항'), el('span', { class: 'plate' }, f ? [sexMark(f), nameOfFish(f)] : '누가 살까요?'));
  }
  // 옆에서 보는 동안 집 어항 화면에 뜨는 단추
  const back = f => holds(f) ? el('button', { type: 'button', class: 'round infobtn', 'aria-label': '옹기 어항으로 돌아가 위에서 보기', onclick: () => { Sound.tap(); open(() => World.room()); } }, pict('tank'), el('span', {}, '위에서')) : '';
  return { open, offer, card, tile, holds, fish, on, files, back, bowl, SKIN, FLOAT, ART, test };
})();
