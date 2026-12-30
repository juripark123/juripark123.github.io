// 오프닝: 새 게임을 시작할 때 나오는 여덟 장면. 이야기는 짧게, 장면마다 손으로 한 가지를 한다
//   Opening.play({ style })      새 게임. 꾸미기(Maker)와 두 마리 뽑기(Starter), 이름 짓기를 사이에 끼운다
//   Opening.again()              더보기에서 다시 보기. 고르는 장면은 건너뛰고 기록은 바꾸지 않는다
// 순서: 빛나던 밤 → 꺼진 빛 → 편지 → 물에 비친 나 → 다시 켠 불 → 첫 두 마리와 이름 → 첫 먹이 → 물빛 마을
const Opening = (() => {
  const S = () => Core.S, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, px = () => View.style === 'px';
  const wait = (ms, live) => new Promise(ok => setTimeout(() => live() && ok(), ms));
  const WATER = .57;                                              // 마을 장면에서 물이 시작되는 높이
  const LIT = [[.058, .615], [.119, .615], [.091, .47], [.296, .61]];   // 불이 켜지는 창: 우리 집 셋과 할머니 집
  let run = 0, box = null, fresh = false;

  // ---------- 그림 ----------
  const pics = {}, image = (name, dir = '') => { const src = `art/flow/${dir}${View.style}-${name}.webp`; return pics[src] = pics[src] || new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[src]; ok(null); }; i.src = src; }); };
  function paper(fn) { const W = box.clientWidth, H = box.clientHeight, d = Math.min(2, devicePixelRatio || 1), c = el('canvas', { width: Math.round(W * d), height: Math.round(H * d), 'aria-hidden': 'true' }), g = c.getContext('2d'); g.scale(d, d); g.imageSmoothingEnabled = !px(); fn(g, W, H); return c; }
  const cover = (g, im, W, H, zoom = 1, y = .5) => { if (!im) return; const k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom, w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, (W - w) / 2, (H - h) * y, w, h); };
  const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // 가운데가 비치는 빛무리. 베타의 색을 덮지 않는다
  const halo = (g, x, y, r, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a * .12})`); q.addColorStop(.42, `rgba(${rgb},${a * .3})`); q.addColorStop(.66, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // 밤의 마을. lamp: 창에 불이 켜진 정도, dim: 어두운 정도
  function night(im, { lamp = 1, dim = 0 } = {}) {
    return paper((g, W, H) => {
      const vh = Math.max(H * .64, W / 2.4), vw = vh * 2.4, top = H * WATER - vh * .865; g.fillStyle = '#f3f1e6'; g.fillRect(0, 0, W, H); if (im) g.drawImage(im, -vw * .005, top, vw, vh);
      g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(0, 0, 0, H * WATER); q.addColorStop(0, '#15275e'); q.addColorStop(1, '#4a6aa8'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
      if (dim) { g.fillStyle = `rgba(14,18,30,${dim})`; g.fillRect(0, 0, W, H); }
      if (lamp) { g.globalCompositeOperation = 'lighter'; for (const [x, y] of LIT) { glow(g, x * vw, top + y * vh, vh * .085, `rgba(255,190,84,${.8 * lamp})`); } g.globalCompositeOperation = 'source-over'; }
    });
  }
  const layer = (c, cls = '') => { c.className = 'oplayer ' + cls; $('#scene').append(c); return c; };
  // 물속. top은 물이 시작되는 높이(0이면 화면 전부)
  function water(top, shade) {
    const b = $('#stage'); World.stageFull(); Object.assign(b.style, { inset: 'auto', left: 0, top: top * 100 + '%', width: '100%', height: (1 - top) * 100 + '%', visibility: '' });
    Object.assign(stage, { on: {}, foods: [], bits: [], other: null, goal: null, hungry: 0, flaring: 0, floor: 0, air: 0, items: [], shade: '', rest: null, home: null, follow: false, wander: true, hideMe: 0, cam: [0, 0], paused: false, stageOf: 3 });
    stage.world(1, 1, (g, W, H) => { const im = View.art.water.tank; if (im) { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, (W - w) / 2, H - h, w, h); } const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, shade[0]); q.addColorStop(1, shade[1]); g.fillStyle = q; g.fillRect(0, 0, W, H); });
  }
  const stay = () => { const m = stage.me; m.x = stage.W * .4; m.y = stage.H * .5; m.vx = m.vy = 0; };

  // ---------- 화면 도구 ----------
  function clear() { World.leave(); if (window.stage) Object.assign(stage, { on: {}, foods: [], other: null, goal: null, hideMe: 0 }); $('#stage').style.visibility = 'hidden'; $('#stage').classList.remove('opfade'); box = el('div', { class: 'opening' }); $('#ui').replaceChildren(box); return box; }
  const say = (t, cls = '') => { const p = el('p', { class: 'opsay ' + cls, role: 'status' }, t.split('\n').flatMap((x, i) => i ? [el('br'), x] : [x])); box.querySelectorAll('.opsay').forEach(x => x.remove()); box.append(p); return p; };
  const lamps = on => el('div', { class: 'oplamps', 'aria-hidden': 'true' }, [0, 1, 2, 3].map(i => el('span', { class: i < on ? 'on' : '' }, pict('lampoff'), pict('lantern'))));
  const hand = (x, y, kind) => { const h = el('i', { class: 'hand pict p-hand ' + kind, 'aria-hidden': 'true', style: `left:${x}%;top:${y}%` }); box.append(h); return h; };
  const next = (label, fn, cls = '') => { const b = btn(label, fn, 'wide opnext ' + cls); box.append(b); return b; };
  const skip = to => box.append(el('button', { class: 'chip opskip', type: 'button', onclick: () => { Sound.tap(); to(); } }, '건너뛰기'));
  const granny = t => el('div', { class: 'opgranny' }, World.portrait('granny', t));

  // 물을 문지르면 빛이 번진다. 돌려주는 함수가 0~1로 얼마나 빛났는지 알려 준다
  function sparks(power) {
    let L = [], full = 0, was = null; const k = () => (stage.u || stage.w) / 390;
    const add = (x, y, n = 3) => { for (let i = 0; i < n && L.length < 110; i++) { const a = Math.random() * 6.28, v = 10 + Math.random() * 46; L.push({ x: x + (Math.random() - .5) * 26 * k(), y: y + (Math.random() - .5) * 26 * k(), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 12, r: 2 + Math.random() * 4, t: 1, s: .35 + Math.random() * .5 }); } };
    stage.on.tick = dt => { const g = stage.goal; if (g) { if (was) { const d = Math.hypot(g[0] - was[0], g[1] - was[1]); if (d > 5 * k()) { full = Math.min(1, full + d / (900 * k())); if (power) add(g[0], g[1], 2); else if (Math.random() < .3) stage.splash(g[0], g[1], 1, 'rgba(170,190,215,.35)'); was = [...g]; } } else was = [...g]; } else was = null; const o = stage.other; if (o && o.wander) { const t = stage.t, x = stage.W * (.62 + .22 * Math.sin(t * .42)), y = stage.H * (.68 + .1 * Math.sin(t * .7)); o.vx += ((x - o.x) * 1.4 - o.vx) * dt * 2; o.vy += ((y - o.y) * 1.4 - o.vy) * dt * 2; o.x += o.vx * dt; o.y += o.vy * dt; if (Math.abs(o.vx) > 9) o.face = Math.sign(o.vx); } };
    stage.on.draw = (g, dt) => {
      g.save(); g.globalCompositeOperation = 'lighter'; const r = (70 + 60 * full) * k();
      if (power) for (const q of [stage.me, stage.other]) if (q && !stage.hideMe) halo(g, q.x, q.y, r * 1.5, '70,220,210', (.2 + .22 * full) * power);
      for (const p of L) { p.t -= dt * p.s; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy *= .985; if (p.t <= 0) continue; const a = Math.min(1, p.t * 1.7) * power; if (px()) { g.fillStyle = `rgba(190,255,240,${a})`; const s = Math.max(3, Math.round(p.r)); g.fillRect(p.x - s / 2, p.y - s / 2, s, s); } else { g.fillStyle = `rgba(120,240,225,${a * .3})`; g.beginPath(); g.arc(p.x, p.y, p.r * 3, 0, 7); g.fill(); g.fillStyle = `rgba(235,255,250,${a})`; g.beginPath(); g.arc(p.x, p.y, p.r * .8, 0, 7); g.fill(); } }
      g.restore(); L = L.filter(p => p.t > 0); if (power && !calm() && Math.random() < dt * 9) add(Math.random() * stage.W, stage.H * (.15 + Math.random() * .8), 1);
    };
    return { get full() { return full; }, add, burst: (x, y) => { for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, q = (90 + Math.random() * 60) * k(); add(x + Math.cos(a) * q, y + Math.sin(a) * q * .7, 1); } }, set power(v) { power = v; } };
  }

  // ---------- 장면 ----------
  // 1과 2. 빛나던 밤, 그리고 꺼진 빛
  async function glowing() {
    const me = ++run, live = () => me === run; clear(); box.classList.add('hush'); skip(letter); Sound.ambient('festival'); const im = await image('village'); if (!live()) return;
    const lit = layer(night(im)); const dark = layer(night(im, { lamp: 0, dim: .62 }), 'gone'); const pair = Starter.roll().pair;
    water(WATER, ['rgba(8,74,130,.62)', 'rgba(6,42,100,.8)']); stage.zoom = .46; stage.put(pair[0]); stay(); stage.other = { f: pair[1], x: stage.W * .7, y: stage.H * .7, vx: 0, vy: 0, face: -1, near: .92, flare: .1, full: 0, ph: 4, a: 1, wander: 1 };
    const sp = sparks(1), row = lamps(4); box.append(row); say('옛날, 이 마을은\n밤마다 물이 빛났어요'); const h = hand(50, 76, 'rub'); let done = false;
    const off = async () => {                                    // 등불이 하나씩 꺼지고 베타가 떠난다
      if (done || !live()) return; done = true; h.remove(); box.querySelector('.opnext')?.remove(); Sound.ambient('night');
      for (let i = 3; i >= 0; i--) { row.children[i].classList.remove('on'); Sound.tick(); if (i === 3) { dark.classList.remove('gone'); $('#stage').classList.add('opfade'); } await wait(430, live); }
      stage.other = null; stage.hideMe = 1; lit.remove(); say('물길이 막히고,\n빛이 꺼졌어요'); sparks(0); await wait(1300, live); next('다음', letter);
    };
    const t0 = performance.now(), watch = setInterval(() => { if (!live() || done) return clearInterval(watch); if (sp.full > .12) h.remove(); if (sp.full >= 1) { clearInterval(watch); Sound.glow(); setTimeout(off, 900); } else if (performance.now() - t0 > 3200 && !box.querySelector('.opnext')) next('다음', off); }, 120);
  }
  // 편지 봉투와 열쇠는 둘레의 그림과 결이 같게 손으로 그린 듯 그린다: 번진 물감과 흔들리는 먹선. 픽셀에서는 작게 그려 크게 늘린다
  const craft = (cls, w, h, draw) => { const d = px() ? .5 : 2, c = el('canvas', { class: cls, width: Math.round(w * d), height: Math.round(h * d), 'aria-hidden': 'true' }), g = c.getContext('2d'); g.scale(d, d); g.lineJoin = g.lineCap = 'round'; draw(g); return c; };
  const dice = n => () => { n = n * 16807 % 2147483647; return n / 2147483647; }, trace = (g, L) => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
  function ink(g, L, shut) {                                      // 굵기와 자리가 조금씩 흔들리는 선
    const R = dice(77 + L.length), P = shut ? [...L, L[0]] : L, soft = px();
    for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = soft ? 1 : Math.max(2, Math.hypot(c - a, d - b) / 16 | 0); let x = a, y = b; for (let k = 1; k <= n; k++) { const j = soft || k === n ? 0 : 1.1, u = a + (c - a) * k / n + (R() - .5) * j, v = b + (d - b) * k / n + (R() - .5) * j; g.strokeStyle = `rgba(92,62,34,${soft ? 1 : .62 + R() * .3})`; g.lineWidth = soft ? 2.4 : 1.3 + R() * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); x = u; y = v; } }
  }
  function sheetOf(g, color, L, seed) {                           // 종이 한 장: 바탕, 물감 얼룩, 가장자리에 고인 색, 먹선
    const R = dice(seed * 991), xs = L.map(p => p[0]), ys = L.map(p => p[1]), W = Math.max(...xs), H = Math.max(...ys); g.save(); trace(g, L); g.closePath(); g.fillStyle = color; g.fill(); g.clip();
    for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, r = 16 + R() * 58, dark = R() < .55, a = px() ? .1 : .16; glow(g, x, y, r, dark ? `rgba(150,98,48,${a})` : `rgba(255,244,214,${a * 1.5})`); }
    if (!px()) for (let i = 0; i < 260; i++) { g.fillStyle = R() < .5 ? 'rgba(110,72,36,.12)' : 'rgba(255,250,232,.2)'; g.fillRect(R() * W, R() * H, .6 + R() * 1.6, .6 + R()); }
    trace(g, L); g.closePath(); for (const [w, a] of [[16, .07], [8, .1], [4, .12]]) { g.strokeStyle = `rgba(122,76,34,${a})`; g.lineWidth = w; g.stroke(); } g.restore(); ink(g, L, 1);
  }
  function seal(g) {                                              // 밀랍 봉인. 가운데에 물방울을 찍었다
    const R = dice(5), P = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, r = 18.5 + R() * 3; return [24 + Math.cos(a) * r, 24 + Math.sin(a) * r]; }), blob = () => { g.beginPath(); P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % 18]; i ? g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2) : g.moveTo((x + u) / 2, (y + v) / 2); }); g.quadraticCurveTo(P[0][0], P[0][1], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2); };
    blob(); g.fillStyle = '#a8432f'; g.fill(); g.save(); g.clip(); glow(g, 16, 14, 18, 'rgba(240,150,120,.6)'); glow(g, 33, 36, 20, 'rgba(84,22,14,.5)'); g.restore(); blob(); g.strokeStyle = '#5e2016'; g.lineWidth = px() ? 2.4 : 1.6; g.stroke();
    g.beginPath(); g.arc(24, 24, 12.5, 0, 7); g.strokeStyle = 'rgba(94,32,22,.7)'; g.lineWidth = px() ? 2 : 1.4; g.stroke(); g.beginPath(); g.moveTo(24, 15); g.quadraticCurveTo(33, 26, 24, 31); g.quadraticCurveTo(15, 26, 24, 15); g.fillStyle = 'rgba(94,32,22,.6)'; g.fill(); g.strokeStyle = 'rgba(248,178,150,.55)'; g.lineWidth = 1; g.stroke();
  }
  function key(g) {
    const body = () => { g.beginPath(); g.arc(34, 28, 19, 0, 7); g.moveTo(34, 48); g.lineTo(34, 136); g.moveTo(34, 112); g.lineTo(54, 112); g.moveTo(34, 132); g.lineTo(60, 132); g.stroke(); };
    g.strokeStyle = '#5a3a14'; g.lineWidth = 12; body(); const q = g.createLinearGradient(20, 0, 56, 130); q.addColorStop(0, '#f0ca72'); q.addColorStop(.5, '#d39a38'); q.addColorStop(1, '#a86f22'); g.strokeStyle = q; g.lineWidth = 7.5; body(); g.save(); g.translate(-1.6, -1.2); g.strokeStyle = 'rgba(255,244,200,.6)'; g.lineWidth = 1.6; g.beginPath(); g.arc(34, 28, 19, 3.3, 4.9); g.moveTo(34, 54); g.lineTo(34, 104); g.stroke(); g.restore();
  }
  // 3. 할머니의 편지와 열쇠
  async function letter() {
    const me = ++run, live = () => me === run, on = fresh ? mirror : home; clear(); skip(on); Sound.ambient('shop'); const im = await image('home'); if (!live()) return;
    layer(paper((g, W, H) => { cover(g, im, W, H, 1.9, 1); g.fillStyle = 'rgba(43,26,12,.52)'; g.fillRect(0, 0, W, H); }));
    const env = el('button', { class: 'openv', type: 'button', 'aria-label': '편지 열기', onclick: async () => {
      if (env.classList.contains('open')) return; env.classList.add('open'); env.setAttribute('aria-label', '편지'); h.remove(); Sound.paper(); await wait(calm() ? 100 : 900, live); Sound.clink(); next('불을 켜러 갈게요', on);
    } });
    env.append(craft('opback', 340, 200, g => sheetOf(g, '#c9a873', [[2, 2], [338, 2], [338, 198], [2, 198]], 1)),
      el('span', { class: 'opletter' }, el('span', {}, '우리 손주에게'), el('span', {}, '할아버지가 베타를 키우던 집이', el('br'), '스무 해째 비어 있단다.', el('br'), '와서 불을 켜 주겠니?'), el('small', {}, '물빛 마을에서 할머니가')),
      craft('opfront', 340, 200, g => { sheetOf(g, '#e2c596', [[2, 3], [170, 106], [338, 3], [338, 198], [2, 198]], 2); ink(g, [[2, 198], [138, 87]]); ink(g, [[338, 198], [202, 87]]); }),
      craft('opflap', 340, 116, g => sheetOf(g, '#ecd3a8', [[2, 2], [338, 2], [178, 109], [170, 112], [162, 109]], 3)), craft('opseal', 48, 48, seal), craft('opkey', 80, 150, key));
    box.append(env); const h = hand(52, 60, 'tap');
  }
  // 4. 배를 타고 가며 물에 비친 내 모습을 꾸민다
  function mirror() {
    run++; clear(); Sound.ambient('water');
    const p = Maker.open({ first: true, done: home }); p.el.classList.add('inwater'); p.el.querySelector('h2').textContent = '물에 비친 나'; p.el.setAttribute('aria-label', '물에 비친 나'); p.el.querySelector('footer .btn').textContent = '이 모습으로 갈래요';
  }
  const skipless = () => box.querySelectorAll('.opskip').forEach(x => x.remove());
  // 방 그림을 어디에 놓을지와 사람이 설 바닥. 바닥은 방 그림 안의 자리(FLOOR, 탁자 앞 마룻바닥)로 정한다. 화면 아래에서 재면 화면 모양에 따라 발이 뜬다
  const FLOOR = .765, UNDER = 92;                                 // UNDER: 맨 아래 단추가 차지하는 높이. 발은 늘 그 위에 보인다
  function standing(im, W, H) {
    const f = Wide.frame('home', W, H); if (f) return { x: f.L, y: f.T, w: f.aw, h: f.ah, foot: Math.min(H - UNDER, f.y + f.h * FLOOR) };
    const k = im ? Math.max(W / im.naturalWidth, H / im.naturalHeight) : 1, w = im ? im.naturalWidth * k : W, h = im ? im.naturalHeight * k : H, y = Math.max(H - h, Math.min(0, Math.min(H - UNDER, (H - h) / 2 + h * FLOOR) - h * FLOOR));
    return { x: (W - w) / 2, y, w, h, foot: y + h * FLOOR };
  }
  // 5. 비어 있던 집에 다시 불을 켠다
  async function home() {
    const me = ++run, live = () => me === run, on = fresh ? pair : feed; clear(); skip(on); Sound.ambient('night'); const [im, her] = await Promise.all([image(Fit.wide ? 'wide-home' : 'home'), image('granny-full', 'people/')]); if (!live()) return;
    const H = box.clientHeight, low = H < 640, lampY = low ? 64 : Math.max(96, H * .2), at = standing(im, box.clientWidth, H), room = g => { if (im) g.drawImage(im, at.x, at.y, at.w, at.h); }; layer(paper((g, W, H) => { room(g); g.globalCompositeOperation = 'lighter'; glow(g, W / 2, lampY, H * .5, 'rgba(255,176,66,.34)'); }));
    const dark = layer(paper((g, W, H) => { room(g); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#2b3358'; g.fillRect(0, 0, W, H); }));
    const tall = H * .34, me2 = Hero.view({ w: Math.round(tall * 1.05), h: Math.round(tall * 1.04), tall: tall * .94, style: View.style, look: S().look, act: null }), folk = el('div', { class: 'opfolk', 'aria-hidden': 'true', style: `bottom:${H - at.foot}px;--t:${tall}px` }, el('span', {}, me2)); box.append(folk);
    if (her) { her.className = ''; her.style.height = tall * 1.02 + 'px'; her.alt = ''; folk.append(el('span', { class: 'opher' }, her)); }
    const lamp = el('button', { class: 'oplamp', type: 'button', 'aria-label': '등 켜기', style: `top:${lampY}px`, onclick: async () => {
      if (lamp.classList.contains('on')) return; lamp.classList.add('on'); lamp.setAttribute('aria-label', '켜진 등'); h.remove(); box.querySelector('.opsay')?.remove(); Sound.lantern(); Sound.buzz(20); dark.classList.add('gone'); me2.hero.act('joy');
      await wait(calm() ? 200 : 1300, live); folk.classList.add('met'); Sound.good(); const talk = granny('우리 손주 왔구나. 할아버지 집에 다시 불이 켜지니 내 마음이 다 환해지네.'); talk.classList.add('over'); talk.style.bottom = H - at.foot + tall * 1.02 + 10 + 'px'; box.append(talk); await wait(700, live); next('할머니!', on);
    } }, pict('lampoff'), pict('lantern'));
    box.append(lamp); say('할아버지의 빈집', 'low foot'); const h = hand(52, 0, 'tap'); h.style.top = lampY + 44 + 'px';
  }
  // 6. 할머니가 데려온 두 마리. 주사위로 다시 뽑고 이름을 짓는다
  async function pair() {
    const me = ++run, live = () => me === run; clear(); Sound.ambient('shop'); const roomy = box.clientHeight >= 740, [im, her] = await Promise.all([image('adopt'), roomy ? image('granny', 'people/') : null]); if (!live()) return; layer(paper((g, W, H) => { cover(g, im, W, H, 1, 0); if (her) { const h = H * (Fit.wide ? .8 : .56), w = h * her.naturalWidth / her.naturalHeight; Fit.wide ? g.drawImage(her, Math.max(8, (W / 2 - 280 - w) / 2), H - h, w, h) : g.drawImage(her, (W - w) / 2, H * .125, w, h); } }));
    const t = '이 아이들과 함께 지내 보렴.'; box.append(her || box.clientHeight < 620 ? el('div', { class: 'opgranny word' }, el('p', {}, t)) : granny(t)); box.classList.add('high');
    const p = Starter.open({ done: () => { if (live()) names(); } }); p.el.querySelector('h2').textContent = '할머니가 데려온 두 마리'; p.el.setAttribute('aria-label', '할머니가 데려온 두 마리'); $('#stage').style.visibility = 'hidden';
  }
  function names() {
    const [a, b] = S().fish, n = [...Core.NAMES].sort(() => Math.random() - .5); a.name = n[0]; b.name = n[1]; $('#stage').style.visibility = 'hidden';
    const row = (f, was) => el('div', { class: 'fishcard' }, el('div', { class: 'tank' }, View.picture(f, 160, 120)), el('input', { type: 'text', maxlength: 8, value: f.name, 'aria-label': (f.sex === 'm' ? '수컷' : '암컷') + ' 이름', oninput: e => { f.name = e.target.value.trim() || was; } }));
    const p = sheet('이름을 지어 주세요', [el('div', { class: 'two' }, row(a, n[0]), row(b, n[1]))], { lock: true, foot: [btn('함께 살기', () => { p.close(); feed(); }, 'wide')] });
  }
  // 7. 첫 먹이. 받아먹는 순간 물이 잠깐 빛난다
  async function feed() {
    const me = ++run, live = () => me === run; clear(); skip(title); Sound.ambient('tank'); water(0, ['rgba(16,78,112,.34)', 'rgba(8,44,84,.56)']); const f = S().fish[0]; stage.zoom = .74; stage.put(f); stay(); stage.me.y = stage.H * .52; stage.wander = true; stage.home = [stage.W / 2, stage.H * .5];
    const sp = sparks(0); let given = 0, lit = 0; say(`${josa(f.name || Core.breedName(f), '이', '가')} 배고픈가 봐요\n물을 톡 눌러 먹이를 주세요`, 'low'); const h = hand(50, 24, 'tap'); let ring = 0; const draw = stage.on.draw, tick = stage.on.tick;
    stage.on.tick = dt => { tick(dt); if (lit) ring += dt; };
    stage.on.under = g => { if (!lit) return; const m = stage.me, a = Math.max(0, 1 - ring / 3.2), k = (stage.u || stage.w) / 390; g.save(); g.globalCompositeOperation = 'lighter'; halo(g, m.x, m.y, (170 + 260 * Math.min(1, ring)) * k, '90,235,220', .5 * a); g.strokeStyle = `rgba(225,255,248,${.8 * a})`; g.lineWidth = (px() ? 5 : 2.5) * k; for (let i = 0; i < 3; i++) { const r = (ring * 150 - i * 46) * k; if (r > 8) { g.beginPath(); g.arc(m.x, m.y, r, 0, 7); g.stroke(); } } g.restore(); };
    stage.on.tap = (x, y) => { if (lit) return true; h.remove(); given++; stage.hungry = 1; Sound.plop(); if (fresh) S().today.meal = { eaten: { pellet: 1 }, full: 1 }; const top = Math.max(stage.H * .14, Math.min(stage.H * .5, y)); for (let i = 0; i < 3; i++) stage.drop('pellet', Math.max(40, Math.min(stage.W - 40, x + (i - 1) * 22)), top + i * 5); return true; };
    stage.on.eat = async () => { if (lit) return; lit = 1; sp.power = 1; sp.burst(stage.me.x, stage.me.y); Sound.glow(); Sound.buzz([20, 60, 40]); skipless(); box.classList.add('hush'); say('방금, 물이\n빛난 것 같아요', 'low'); await wait(2600, live); stage.on.tap = null; next('다음', title); };
  }
  // 8. 제목과 등불 넷. 어떻게 지낼지 고르고 첫날을 시작한다
  async function title() {
    const me = ++run, live = () => me === run; clear(); Sound.ambient('festival'); const im = await image('village'); if (!live()) return; layer(night(im, { lamp: 1, dim: .12 })); water(WATER, ['rgba(12,52,100,.72)', 'rgba(5,24,58,.9)']); stage.zoom = .46; stage.put(S().fish[0]); stay(); sparks(.45); stage.hideMe = 1;
    box.append(lamps(0), el('h1', {}, '물빛 마을')); const low = el('div', { class: 'opend' }, granny('겨울 마지막 밤에 등불 네 개가 켜지면 물빛이 돌아온다더구나.' + (fresh ? ' 어떻게 지내 보겠니?' : ''))); box.append(low);
    if (!fresh) return low.append(btn('돌아가기', leave, 'wide'));
    const d = { ill: 1, rate: 'mid', lantern: 1, fry: 1 }, way = (m, t, s, ic) => el('button', { type: 'button', class: 'opway', 'aria-label': `${t}. ${s}`, onclick: () => { Sound.tap(); finish(m, d); } }, pict(ic), el('b', {}, t), el('small', {}, s));
    low.append(el('div', { class: 'opways' }, way('story', '한 해 안에', '1년, 등불 넷', 'lantern'), way('free', '느긋하게', '기한 없음', 'tank')), el('button', { type: 'button', class: 'opdiff', onclick: () => { Sound.tap(); const p = sheet('난이도 조절', []), draw = () => p.fill(HealthView.controls(d, (k, v) => { d[k] = v; draw(); })); draw(); } }, pict('gear'), '난이도 조절'));
  }
  function finish(mode, diff) { const s = S(); s.mode = mode; s.diff = diff; s.friend.metgranny = 1; Teach.start(); delete s.raw; run++; Core.save(); Sound.big(); Home.enter(); World.room(true); }
  function leave() { run++; Home.enter(); World.room(); }

  function play({ style }) { fresh = true; const s = Core.fresh('story'); s.set.style = style; s.raw = 1; window.place = ''; glowing(); }
  function again() { fresh = false; window.place = ''; glowing(); }
  return { play, again, get on() { return !!(box && box.isConnected); } };
})();
