// 치어장과 새끼 공개. 알 → 막 깬 새끼 → 치어 → 유어로 떼가 함께 자라고, 다 컸을 때 한꺼번에 색이 드러난다.
// 고를 수 있는 새끼는 S.nursery.kids(최대 8)이고, 떼의 나머지는 kids와 닮은 형제다. 형제는 저장하지 않고 번호로 언제나 똑같이 다시 만든다.
const Nursery = (() => {
  const W = 340, S = () => Core.S, rnd = (a, b) => a + Math.random() * (b - a);
  const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tapAt = (c, H, e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  function board(H, label) {
    const d = Math.min(2, window.devicePixelRatio || 1), c = el('canvas', { width: W * d, height: H * d, role: 'img', 'aria-label': label, style: 'width:100%;display:block;touch-action:manipulation' }), g = c.getContext('2d'); g.scale(d, d); return { c, g, d };
  }
  // 폰 브라우저의 위아래 막대 때문에 화면이 짧을 때 수조를 줄여, 고르는 단추가 넘기지 않아도 보이게 한다
  const fit = (used, side, lo, hi) => { const a = $('#app'); return Math.round(Math.max(lo, Math.min(hi, (a.clientHeight - used) * W / (a.clientWidth - side)))); };
  const short = () => $('#app').clientHeight < 640;
  function layer(H, d, paint) { const c = document.createElement('canvas'); c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d); paint(g); return c; }

  // ---------- 어린 모습 ----------
  // 다 크기 전에는 어떤 색인지 알 수 없다. 그래서 유전자를 보지 않고 모두 같은 색으로 그린다
  const LOOK = {
    larva: { fill: 'rgba(238,226,200,.85)', yolk: 1, thick: .1, fin: 0, band: 0, eye: .06 },
    fry: { fill: 'rgba(233,218,188,.88)', thick: .13, fin: .05, band: 0, eye: .06, gut: 1 },
    young: { fill: 'rgba(214,194,156,.96)', thick: .17, fin: .14, band: .75, eye: .045 },
    teen: { fill: 'rgba(196,174,140,.98)', thick: .19, fin: .24, band: .38, eye: .038 } };
  const BODY = { larva: ['larva', .95, .1], fry: ['fry', 1, .09], young: ['young', 1.12, .08], teen: ['teenm', 1.16, .075] };   // 그림, 몸길이의 몇 배로 그릴지, 꼬리가 흔들리는 폭
  function drawYoung(g, s, kind, t, px, long = 1) {               // 원점이 몸 가운데, 머리가 오른쪽
    { const [a, k, amp] = BODY[kind], id = a === 'teenm' && long < 1 ? 'teenf' : a, L = s * (id === 'teenf' ? 1.04 : k); g.save(); g.translate(s * .5 - L / 2, 0); const ok = Pics.wave(g, id, L, t, amp); g.restore(); if (ok) return; }
    const o = LOOK[kind], h = o.thick * s, w = Math.sin(t) * .07 * s, fin = o.fin * s * long, ink = px ? '#4a3a2c' : 'rgba(74,58,44,.75)';
    g.lineJoin = 'round'; g.lineWidth = px ? Math.max(1.5, s * .035) : Math.max(.6, s * .018); g.strokeStyle = ink;
    if (fin) {
      g.fillStyle = 'rgba(224,206,170,.62)';
      g.beginPath(); g.moveTo(-.3 * s, w * .5 - h * .45); g.quadraticCurveTo(-.42 * s - fin * .4, w - h * .7 - fin * .5, -.42 * s - fin * 1.05, w * 1.9 - fin * .35); g.quadraticCurveTo(-.45 * s - fin * 1.2, w * 1.9, -.42 * s - fin * 1.05, w * 1.9 + fin * .4); g.quadraticCurveTo(-.42 * s - fin * .4, w + h * .7 + fin * .5, -.3 * s, w * .5 + h * .45); g.fill(); g.stroke();
      if (kind !== 'fry') { g.beginPath(); g.moveTo(.02 * s, -h * .7); g.quadraticCurveTo(-.1 * s, -h - fin * .8, -.24 * s, -h * .6 - fin * .55 + w * .3); g.lineTo(-.2 * s, -h * .45); g.fill(); g.stroke(); g.beginPath(); g.moveTo(.1 * s, h * .75); g.quadraticCurveTo(-.08 * s, h + fin * .75, -.3 * s, h * .5 + fin * .8 + w * .4); g.lineTo(-.3 * s, h * .3); g.fill(); g.stroke(); }
    }
    g.fillStyle = o.fill; g.beginPath(); g.moveTo(.5 * s, 0); g.bezierCurveTo(.42 * s, -h * .95, .12 * s, -h * 1.1, -.08 * s, -h * .75 + w * .1); g.quadraticCurveTo(-.26 * s, -h * .5 + w * .4, -.42 * s, -h * .22 + w); g.lineTo(-.42 * s, h * .22 + w); g.quadraticCurveTo(-.26 * s, h * .5 + w * .4, -.08 * s, h * .8 + w * .1); g.bezierCurveTo(.12 * s, h * 1.15, .42 * s, h * .95, .5 * s, 0); g.fill(); g.stroke();
    if (o.band) { g.strokeStyle = `rgba(82,62,46,${o.band})`; g.lineWidth = Math.max(px ? 1.6 : .8, h * .2); for (const y of [-.38, .3]) { g.beginPath(); g.moveTo(.33 * s, y * h * .7); g.quadraticCurveTo(-.05 * s, y * h * 1.1, -.38 * s, y * h * .5 + w * .9); g.stroke(); } }
    if (o.yolk) { g.fillStyle = 'rgba(233,180,86,.92)'; g.beginPath(); g.ellipse(.2 * s, h * .95, .16 * s, .12 * s, 0, 0, 7); g.fill(); g.stroke(); }
    if (o.gut) { g.fillStyle = 'rgba(210,140,86,.7)'; g.beginPath(); g.ellipse(.16 * s, h * .32, .12 * s, h * .4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#1c2026'; g.beginPath(); g.arc(.35 * s, -h * .12, o.eye * s + .4, 0, 7); g.fill();
  }
  function drawFront(g, s, kind, px) {                            // 돌 때 잠깐 보이는 앞모습
    if (px) g.imageSmoothingEnabled = true; { const a = Pics.art('front'); if (a) { const h = s * { larva: .34, fry: .4, young: .5, teen: .58 }[kind], w = h * a.w / a.h; return g.drawImage(a.im, a.x, a.y, a.w, a.h, -w / 2, -h / 2, w, h); } if (a === 0) return; }
    const o = LOOK[kind], h = o.thick * s * 1.15; g.fillStyle = o.fill; g.strokeStyle = px ? '#4a3a2c' : 'rgba(74,58,44,.75)'; g.lineWidth = px ? 1.6 : .8;
    if (o.fin) { g.beginPath(); g.moveTo(0, -h * .8); g.lineTo(0, -h - o.fin * s * .7); g.moveTo(0, h * .8); g.lineTo(0, h + o.fin * s * .7); g.stroke(); }
    g.beginPath(); g.ellipse(0, 0, h * .68, h, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1c2026'; for (const x of [-.56, .56]) { g.beginPath(); g.arc(x * h, -h * .15, o.eye * s + .3, 0, 7); g.fill(); }
  }
  const sprites = new Map(), BEAT = 8;
  function young(kind, s, d, long = 1) {                          // 한 번 그려 두고 떼 전체가 같이 쓴다
    const px = View.style === 'px', key = [View.style, kind, s, d, long].join(); if (sprites.has(key)) return sprites.get(key);
    const k = px ? .5 : d, w = s * 1.7, h = s * 1.2, mk = f => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(w * .55, h / 2); f(g); if (px) Pics.hard(c); return c; }, was = Scenes.miss;
    const o = { w, h, beat: Array.from({ length: BEAT }, (_, i) => mk(g => drawYoung(g, s, kind, i / BEAT * Math.PI * 2, px, long))), front: mk(g => drawFront(g, s, kind, px)) };
    if (sprites.size > 24) sprites.clear(); if (Scenes.miss === was) sprites.set(key, o); return o;
  }
  // 베타 정보의 "자란 모습"에 쓰는 그림
  function pic(n, f) { const c = el('canvas', { width: 220, height: 168, class: 'pic', style: 'width:100%', role: 'img', 'aria-label': n === 1 ? '치어 때 모습' : '어릴 때 모습' }); return Scenes.late(c, g => { g.imageSmoothingEnabled = View.style !== 'px'; g.scale(2, 2); g.translate(58, 42); drawYoung(g, n === 1 ? 46 : 74, n === 1 ? 'fry' : 'teen', .8, View.style === 'px', f && f.sex === 'f' ? .75 : 1); }); }

  // ---------- 떼 ----------
  function put(g, im, p, w, h, ox = .5) { g.save(); g.translate(p.x, p.y); if (p.a) g.rotate(p.a); g.scale((p.dir < 0 ? -1 : 1) * p.z, p.z); g.drawImage(im, -w * ox, -h / 2, w, h); g.restore(); }
  function swim(P, dt, t, H, { v = 18, top = 60, foods = [], pull = .5, edge = 20, room = 22 } = {}) {
    const cx = W * (.5 + .26 * Math.sin(t * .23)), cy = top + (H - top) * (.48 + .2 * Math.sin(t * .31 + 1));
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {   // 서로 겹치지 않게 살짝 밀어낸다
      const a = P[i], b = P[j], dx = (a.x - b.x) * .7, dy = a.y - b.y, n = dx * dx + dy * dy; if (n > room * room) continue; const k = (room - Math.sqrt(n)) / room * v * 5 * dt, m = Math.sqrt(n) + .1; a.vx += dx / m * k; b.vx -= dx / m * k; a.vy += dy / m * k; b.vy -= dy / m * k;
    }
    for (const p of P) {
      p.t += dt * (7 + Math.hypot(p.vx, p.vy) * .22); p.turn = Math.max(0, p.turn - dt);
      p.h += rnd(-1, 1) * dt * 7; let ax = Math.cos(p.h) * v * 1.3 + (cx - p.x) * .16 * pull, ay = Math.sin(p.h) * v * .7 + (cy - p.y) * .2 * pull;
      const f = p.keen ? foods.reduce((a, q) => { const n = Math.hypot(q.x - p.x, q.y - p.y); return n < (a ? a.n : 170) ? { q, n } : a; }, null) : null;
      if (f) { ax += (f.q.x - p.x) / (f.n + 1) * v * 5; ay += (f.q.y - p.y) / (f.n + 1) * v * 5; if (f.n < 9) { f.q.eaten = 1; p.full = t; } }
      if (p.scare > 0) { p.scare -= dt; ax += p.sx * v * 14; ay += p.sy * v * 14; }
      if (p.x < edge) ax += (edge - p.x) * 5; if (p.x > W - edge) ax -= (p.x - W + edge) * 5; if (p.y < top) ay += (top - p.y) * 5; if (p.y > H - edge) ay -= (p.y - H + edge) * 5;
      p.vx += (ax - p.vx) * Math.min(1, dt * 2.4); p.vy += (ay - p.vy) * Math.min(1, dt * 2.4);
      p.x = Math.max(6, Math.min(W - 6, p.x + p.vx * dt)); p.y = Math.max(8, Math.min(H - 8, p.y + p.vy * dt));
      if (Math.abs(p.vx) > 5 && Math.sign(p.vx) !== p.dir && !p.turn) { p.dir = Math.sign(p.vx); p.turn = .16; }
      p.a = Math.max(-.5, Math.min(.5, p.vy / 45)) * p.dir;
    }
  }
  const one = (H, top) => ({ x: rnd(30, W - 30), y: rnd(top, H - 24), vx: rnd(-15, 15), vy: 0, h: rnd(0, 6.3), a: 0, t: rnd(0, 6), z: rnd(.8, 1.12), dir: Math.random() < .5 ? -1 : 1, turn: 0, scare: 0, keen: true });
  function scatter(P, x, y) { for (const p of P) { const n = Math.hypot(p.x - x, p.y - y); if (n < 95) { p.scare = .35; p.sx = (p.x - x) / (n + 1); p.sy = (p.y - y) / (n + 1); } } }
  const back = (H, d) => layer(H, d, g => { View.water('tank')(g, W, H); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, W, H); });
  // 거품집. 알이나 갓 깬 새끼가 매달릴 자리도 함께 정한다
  function nest(d, seed, eggs) {
    const px = View.style === 'px', spots = [], NH = 90, c = Scenes.late(layer(NH, d, () => {}), g => {
      const r = dice(seed); spots.length = 0; g.scale(d, d); g.imageSmoothingEnabled = !px;
      for (let i = 0; i < 230; i++) { const a = r() * Math.PI * 2, q = Math.sqrt(r()), x = W / 2 + Math.cos(a) * q * 118, y = 10 + Math.abs(Math.sin(a)) * q * 46 * (1 - Math.abs(x - W / 2) / 260); g.save(); g.translate(x, y); const R = 4 + r() * 3.4; if (!Pics.draw(g, 'bubble', R * 2.15)) bubble(g, x, y, R, px); g.restore(); if (y > 14 && spots.length < 170) spots.push([x, y]); }
      if (eggs) for (const [x, y] of spots) { g.save(); g.translate(x, y); const art = Pics.draw(g, 'egg', 7.4); g.restore(); if (art) continue; g.fillStyle = 'rgba(250,240,214,.96)'; g.strokeStyle = 'rgba(120,96,70,.75)'; g.lineWidth = .8; if (px) { g.fillRect(x - 2.5, y - 2.5, 5, 5); g.fillStyle = '#6b5440'; g.fillRect(x - 1, y - 1, 2, 2); } else { g.beginPath(); g.arc(x, y, 2.7, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(70,52,40,.8)'; g.beginPath(); g.arc(x + .6, y + .3, 1, 0, 7); g.fill(); } }
    }); return { c, NH, spots };
  }

  // ---------- 자라는 모습 ----------
  // [그림, 크기, 이름, 보이는 것, 진짜 베타 이야기]. 근거는 치어자료.md
  const GROWING = [
    ['', 0, '알', '거품집에 알이 가득해요. 수컷이 떨어진 알을 물어다 다시 올려요.', '진짜 베타 알은 하루 남짓이면 깨어나요.'],
    ['larva', 15, '막 깨어난 새끼', '갓 깨어난 새끼들이 거품집 아래에 매달려 있어요. 배에 노란 도시락을 달고 있어요.', '진짜 새끼도 사흘쯤은 배에 든 노른자로 자라요.'],
    ['fry', 21, '헤엄치는 치어', '이제 다 같이 헤엄쳐요. 몸이 비쳐서 어떤 색이 될지는 몰라요.', '진짜 치어는 살아서 움직이는 먹이를 가장 잘 알아봐요.'],
    ['young', 29, '아직 작은 베타', '몸에 줄무늬가 생겼어요. 다 큰 색은 아직 비밀이에요.', '진짜 베타는 한 달쯤 지나야 어른과 닮은 몸이 돼요.'],
    ['young', 34, '어린 베타', '지느러미가 돋아나요. 아직은 모두 비슷하게 생겼어요.', '어릴 때는 한곳에서 여럿이 지내도 괜찮아요.'],
    ['teen', 40, '다 커 가는 베타', '지느러미가 길어졌어요. 조금만 더 기다리면 숨은 색이 드러나요.', '진짜 베타는 서너 달쯤 수컷이 뚜렷해지고, 그때부터 따로 지내요.']];
  const crowdOf = n => n.crowd || 48;
  // 마크로스토마처럼 거품집을 짓지 않고 아빠가 입에 알을 무는 종. 날수는 저마다 다르다(compare/야생일곱/결정.md)
  const HOLD = { ma: '이 주에서 다섯 주까지', ch: '열흘에서 스무하루쯤', di: '열흘에서 이 주쯤', an: '이 주에서 삼 주쯤', rb: '열흘에서 열이레쯤', md: '여드레에서 이 주쯤', fo: '여드레에서 이 주쯤', st: '열이틀에서 열이레쯤', al: '열흘에서 스무하루쯤', pa: '열이틀에서 열이레쯤', mm: '이 주에서 삼 주쯤', un: '열흘에서 이 주쯤' };
  const mouthy = n => !!n && Genes.mouthy(n.kids[0]), MOUTH = k => [['', 0, '알', '거품집이 없어요. 아빠가 알을 모두 입에 물고 지켜요.', HOLD[k] ? `진짜 ${Genes.kinName(k)} 아빠는 ${HOLD[k]} 알을 물고 지내요.` : '입에 알을 무는 베타 아빠는 한두 주 넘게 알을 물고 지내요.'], ['larva', 15, '막 깨어난 새끼', '깨어난 새끼들이 아직 아빠 입안에 있어요. 다 자라면 밖으로 나와요.', '아빠는 새끼를 뱉을 때까지 거의 먹지 않아요.']];
  const growing = n => mouthy(n) && n.step < 2 ? MOUTH(Genes.farOf(n.kids[0]))[n.step] : GROWING[Math.min(5, n.step)];
  function open(which) {
    const n = Core.broodsNow().includes(which) && which.step < Core.GROW ? which : S().nursery; if (!n) return Home.breedOpen(); if (n.step >= Core.GROW) return reveal();
    const H = fit($('#app').clientHeight * .12 + 284 + (mumdad(n) ? 78 : 0), 48, 130, mumdad(n) ? 220 : 280), G = growing(n), px = View.style === 'px', { c, g, d } = board(H, '치어장: ' + G[2]), bg = back(H, d), seed = parseInt(n.kids[0].id.slice(0, 6), 36) | 0, st = Math.min(5, n.step), calf = mouthy(n) && st < 2, hasNest = st < 2 && !calf, N = hasNest ? nest(d, seed, st === 0) : null, foods = [];
    const long = i => st === 5 && i % 2 ? .7 : 1, P = Array.from({ length: st && !calf ? crowdOf(n) : 0 }, (_, i) => Object.assign(one(H, 40), { i, long: long(i) }));
    if (st === 1) P.forEach((p, i) => { const q = N.spots[i * 3 % N.spots.length]; p.hx = q[0]; p.hy = q[1] + 14; p.x = p.hx; p.y = p.hy; });
    const dad = st < 2 && [n.a, n.b].map(Core.byId).find(f => f && f.sex === 'm'), D = { x: W * .4, y: Math.min(170, H - 50), dir: 1, a: 0, z: 1, egg: 0, t: 0 }, pop = dad && View.snap(dad, 104, 78), popF = dad && View.snap(dad, 104, 78, { front: true }); let egg = null, wait = 1.4;
    Games.run(c, (dt, t) => {
      g.imageSmoothingEnabled = !px; g.drawImage(bg, 0, 0, W, H);
      const bob = Math.sin(t * 1.3) * 1.3; if (N) g.drawImage(N.c, 0, bob, W, N.NH);
      if (dad) {                                                  // 떨어진 알(새끼)을 물어다 다시 올리는 수컷
        if (!egg && !calf && (wait -= dt) < 0) egg = { x: rnd(W * .3, W * .7), y: 52, held: 0 };
        const tx = egg ? egg.held ? egg.hx : egg.x : W / 2 + Math.sin(t * .5) * 70, ty = egg ? egg.held ? 82 : egg.y : Math.min(150, H - 56) + Math.sin(t * .8) * 12, mx = D.x + D.dir * 40, dx = tx - mx, dy = ty - D.y, k = Math.min(1, dt * (egg ? 1.9 : .8));
        if (egg && !egg.held) { egg.y = Math.min(H - 26, egg.y + dt * 13); if (Math.hypot(dx, dy) < 9) { egg.held = 1; egg.hx = rnd(W * .35, W * .65); } } else if (egg && Math.hypot(dx, dy) < 11) { egg = null; wait = rnd(2, 4.5); }
        D.turn = Math.max(0, (D.turn || 0) - dt); if (Math.abs(tx - D.x) > 16 && Math.sign(tx - D.x) !== D.dir && !D.turn) { D.dir = Math.sign(tx - D.x); D.turn = .22; }
        D.x = Math.max(46, Math.min(W - 46, D.x + dx * k)); D.y += dy * k; D.a = Math.max(-.45, Math.min(.45, dy * .008)) * D.dir;
        put(g, D.turn ? popF : pop, D, 104, 78); if (egg) { if (egg.held) { egg.x = D.x + D.dir * 42; egg.y = D.y; } if (st) { g.save(); g.translate(egg.x, egg.y); g.rotate(-1.2); drawYoung(g, 15, 'larva', t * 16, px); g.restore(); } else { g.save(); g.translate(egg.x, egg.y); Pics.draw(g, 'egg', 9); g.restore(); } }
      }
      if (!st) return;
      if (st === 1) for (const p of P) { p.t += dt * 6; const jig = Math.max(0, Math.sin(t * .7 + p.i * 2.4) - .93) * 60; p.x = p.hx + Math.sin(p.t * .3) * .8; p.y = p.hy + bob + jig * 3; p.a = -Math.PI / 2 + Math.sin(p.t * .5 + p.i) * .15; p.dir = 1; }
      else swim(P, dt, t, H, { v: st === 2 ? 17 : 22, top: 26, foods, room: 14 + st * 4 });
      for (const f of foods) { f.y += dt * f.sink; f.x += f.live ? Math.sin(t * 9 + f.x) * 26 * dt : 0; { g.save(); g.translate(f.x, f.y); const art = Pics.draw(g, f.live ? 'naup' : 'pellet1', f.live ? 8.5 : 4.5, { turn: f.live ? Math.sin(t * 9 + f.x) * .5 : 0 }); g.restore(); if (art) continue; } g.fillStyle = f.live ? '#e8763c' : '#a9825a'; if (px) g.fillRect(f.x - 1.5, f.y - 1.5, 3, 3); else { g.beginPath(); g.arc(f.x, f.y, f.live ? 1.7 : 1.4, 0, 7); g.fill(); } }
      for (let i = foods.length; i--;) if (foods[i].eaten || foods[i].y > H - 8) foods.splice(i, 1);
      for (const p of P) { const o = young(G[0], G[1], d, p.long); put(g, p.turn ? o.front : o.beat[(p.t / 6.283 * BEAT | 0) % BEAT], p, o.w, o.h, .55); }
    });
    c.onpointerdown = e => { if (st > 1) scatter(P, ...tapAt(c, H, e)); };
    const p = sheet('치어장', []);
    if (!n.diet && S().fryFood) n.diet = S().fryFood;             // 지난번에 고른 먹이를 기억해 다시 묻지 않는다
    function serve(id) {
      n.diet = S().fryFood = id; Core.broodsNow().sort((a, b) => (b === n) - (a === n)).forEach(x => { x.diet = id; Feed.fry(x); });   // 먹이는 치어장마다 따로 묻지 않는다
      Core.save(); Sound.plop(); const live = id === 'brine';
      if (st > 1) { const keen = live ? .95 : .6; for (const q of P) q.keen = Math.random() < keen; for (let i = 0; i < 70; i++) foods.push({ x: rnd(30, W - 30), y: rnd(6, 34), sink: live ? rnd(5, 13) : rnd(12, 24), live }); }
      draw('');
    }
    function food(say) {
      if (typeof Feed === 'undefined') return null;
      const now = n.diet || 'fryfood', all = !n.crowd || (S().diff && S().diff.fry === 0), enough = n.fed || all || Feed.count('brine') >= Feed.FRYUSE;
      const card = (id, name, live) => {                          // 고른 먹이는 테두리와 글로 함께 알린다
        const own = !live || enough, on = now === id;
        return el('button', { class: 'fishcard', type: 'button', 'aria-pressed': String(on), style: 'padding:8px;gap:3px', onclick: () => { Sound.tap(); own ? serve(id) : buy(); } },
          el('div', { style: 'display:flex;align-items:center;gap:6px;min-height:34px' }, FeedUI.pic(id, 32), el('b', { style: 'line-height:1.2' }, name)), el('span', { class: 'dots10', role: 'img', 'aria-label': all ? '모두 끝까지 자라요' : live ? '10마리 중 9마리 성장' : '10마리 중 6~7마리 성장' }, Array.from({ length: 10 }, (_, i) => el('i', { class: all || i < (live ? 9 : 6) ? '' : 'no' }))), el('small', { class: 'muted', style: 'text-align:center' }, all ? '모두 자라요' : live ? '열에 아홉이 자라요' : '열에 여섯쯤 자라요'),
          el('b', { style: `color:var(--${on ? 'teal' : own || S().coin >= Feed.cost('brine') ? 'ink' : 'coral'});align-self:center` }, on ? '먹는 중' : own ? '바꾸기' : `${Feed.cost('brine')}코인`), live && !all ? el('small', { class: 'muted', style: 'text-align:center' }, n.fed ? '이 떼 몫은 다 줬어요' : `한 떼에 ${Feed.FRYUSE}번 먹여요${Feed.count('brine') ? ` · ${Feed.count('brine')}번치 있음` : ''}`) : null);
      };
      return el('div', { class: 'fryfood' }, el('div', { class: 'two', style: 'gap:8px' }, card('fryfood', '치어용 사료'), card('brine', '브라인쉬림프', 1)));
    }
    const buy = () => FeedUI.buyer('brine', () => serve('brine'));   // 잡화점까지 가지 않고 여기서 바로 산다
    function draw(say) {
      p.fill(el('div', { class: 'tank' }, c), mumdad(n), strip(p, n), Album.wait(), NestGame.can(n) ? el('div', { class: NestGame.trust(n) ? 'two' : '' }, NestGame.trust(n) ? btn('아빠에게 맡기기', () => { NestGame.leave(n); p.close(); open(n); }, 'wide') : null, btn('아빠 베타 돕기', () => { p.close(); NestGame.play(n); }, 'sub wide')) : null, food(say), el('div', { class: 'row' }, pict('fry'), el('b', { class: 'grow' }, G[2] + (st ? ` · ${crowdOf(n)}마리` : '')), S().jar ? pict('gift') : null), el('div', { class: 'growth' }, el('small', {}, '알'), Easy.pips(n.step, Core.GROW), el('small', {}, '다 자람')), Core.penFree() ? null : btn('다음 짝 맞춰 보기', () => { p.close(); Home.breedOpen('try'); }, 'sub wide'), el('details', {}, el('summary', { class: 'muted' }, '실제로는?'), el('p', { class: 'muted' }, `${G[3]} ${G[4]}`)));
    }
    draw();
    if (st > 1 || !mouthy(n)) Truth.after(st < 2 ? 'mate' : 'swim', p.box);
  }

  // ---------- 새끼 공개 ----------
  const isNew = k => !!k.novel || (k.muts || []).length > 0, special = k => isNew(k) || Genes.tier(k) >= 4;   // 부모에게 없던 것이 겉에 나타난 아이. 전설도 따로 만난다
  const moonKid = k => S().broods === 1 && Genes.traits(k).tail === 'half' && !(k.muts || []).includes('tail') && !(S().opened && [S().opened.a, S().opened.b].some(id => { const p = Core.byId(id); return p && Genes.traits(p).tail === 'half'; }));   // 첫 배에서 숨은 하프문이 드러난 아이
  const surprise = k => special(k) || moonKid(k);
  function twin(k, j) {                                           // j번째 닮은 형제. 유전자는 같고 무늬 자리, 지느러미 길이, 색조가 다르다
    if (!j) return k; const r = dice((parseInt(k.id.slice(0, 7), 36) | 0) + j * 7919), near = (x, a) => Math.max(0, Math.min(1, x + (r() - .5) * a));
    return { ...k, id: k.id + '.' + j, name: '', temper: Object.keys(Core.TEMPERS)[r() * 5 | 0], seed: r() * 100, fin: near(k.fin, .5), tint: near(k.tint, .5), pt: { ...k.pt, seed: Math.floor(r() * Genes.SEEDS), v: k.pt.v.map(x => near(x, .16)) } };
  }
  function families(o) {                                          // 떼를 닮은 무리로 나눈다. 특별한 아이는 언제나 한 마리뿐이다
    const total = o.grown || o.crowd || 48, r = dice(parseInt((o.kids[0].base || o.kids[0].id).slice(0, 6), 36) | 0), plain = o.kids.filter(k => !surprise(k)), w = plain.map(() => .7 + r() * .6), sum = w.reduce((a, b) => a + b, 0), rest = Math.max(plain.length, total - (o.kids.length - plain.length));
    const n = plain.map((k, i) => Math.max(1, Math.floor(rest * w[i] / sum))); for (let i = 0, left = rest - n.reduce((a, b) => a + b, 0); left > 0 && n.length; left--, i++) n[i % n.length]++;
    return new Map(o.kids.map(k => [k.id, plain.includes(k) ? n[plain.indexOf(k)] : 1]));
  }
  function reveal() {
    const s = S(); if (!s.opened) { const i = Core.open(); Object.assign(s.opened, { info: { guess: i.guess, found: i.found.map(x => ({ id: x.f.id, k: x.k, a: x.id })) }, st: {}, seen: {} }); Strain.born(s.opened); Core.save(); }
    const o = s.opened, ST = o.st || (o.st = {}), SEEN = o.seen || (o.seen = {});
    if (!o.many) { const m = families(o); o.many = o.kids.map(k => m.get(k.id)); Core.save(); }
    if (!o.lit && o.kids.some(k => SEEN[k.id])) { o.lit = 1; o.kids.forEach(k => { if (!surprise(k)) SEEN[k.id] = 1; }); }   // 예전 방식으로 몇 마리만 열어 둔 저장
    const total = o.many.reduce((a, b) => a + b, 0), H = fit(mumdad(o) ? 292 : 230, 40, 200, 330), px = View.style === 'px', { c, g, d } = board(H, `다 자란 새끼 ${total}마리`), bg = back(H, d), FW = 72, FH = 54;
    const p = sheet('새끼 만나기', [], { full: true, onclose: () => { Home.ui(); World.lit(Core.checkGoals()); if (S().opened) setTimeout(() => Rival.check(), 500); } });
    const P = o.kids.flatMap((k, i) => Array.from({ length: o.many[i] }, (_, j) => Object.assign(one(H, 40), { i, j: j % 3, own: j < 3, f: j < 3 ? twin(k, j) : k, on: !!SEEN[k.id], im: null, star: surprise(k), long: k.sex === 'f' ? .7 : 1 })));
    const fronts = o.kids.map(() => null), pops = []; let wave = null, next = 0, brought = 0;
    const first = o.kids.map((k, i) => P.findIndex(q => q.i === i)), kid = q => o.kids[q.i], gone = q => ST[kid(q).id];
    Games.run(c, (dt, t) => {
      if (stageHidden()) return; g.imageSmoothingEnabled = !px; g.drawImage(bg, 0, 0, W, H);
      if (wave) { wave.r += dt * (s.broods > 1 ? 480 : 210); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.beginPath(); g.arc(wave.x, wave.y, wave.r, 0, 7); g.stroke(); let done = true; for (const q of P) if (!q.on && !q.star) { if (Math.hypot(q.x - wave.x, q.y - wave.y) < wave.r) { q.on = true; pops.push({ x: q.x, y: q.y, t: 0 }); } else done = false; } if (done) { wave = null; Sound.good(); draw(); } }
      if (t > next) {                                             // 무리마다 세 가지 모습을 돌려 쓴다. 갈색 떼가 헤엄치는 동안 한 마리씩 미리 그려 두어 색이 번질 때 멈칫하지 않게 한다
        next = t + .07; const i = fronts.indexOf(null), q = P.find(q => q.own && !q.im && !q.j) || (i < 0 ? P.find(q => q.own && !q.im) : null);
        if (q) q.im = View.snap(q.f, FW, FH); else if (i >= 0) fronts[i] = View.snap(o.kids[i], FW, FH, { front: true });
      }
      const L = P.filter(q => !q.left); swim(L, dt, t, H, { v: 22, top: 34, pull: .2, edge: 32, room: 40 });
      for (const q of L) {
        if (gone(q)) { q.y -= dt * 160; q.z *= 1 - dt * .8; if (q.y < 12) q.left = 1; }
        if (q.star && !q.on) { const a = 19 + Math.sin(t * 3 + q.i) * 2.5; g.fillStyle = 'rgba(255,232,150,.4)'; g.strokeStyle = 'rgba(255,214,96,.95)'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, a + 5, 0, 7); g.fill(); g.stroke(); }
        const im = P[first[q.i] + q.j].im || P[first[q.i]].im; if (q.on && im) put(g, q.turn && fronts[q.i] ? fronts[q.i] : im, q, FW, FH); else { const y = young('teen', 40, d, q.long); put(g, q.turn ? y.front : y.beat[(q.t / 6.283 * BEAT | 0) % BEAT], q, y.w, y.h, .55); }
        if (q.star && !q.on) for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.1, x = q.x + Math.cos(a) * 25, y = q.y + Math.sin(a) * 21; g.fillStyle = '#fff6cf'; g.fillRect(x - 1.5, y - 4, 3, 8); g.fillRect(x - 4, y - 1.5, 8, 3); }
      }
      for (const b of pops) { b.t += dt; g.strokeStyle = `rgba(255,255,255,${Math.max(0, .8 - b.t * 2)})`; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, 8 + b.t * 55, 0, 7); g.stroke(); } while (pops.length && pops[0].t > .45) pops.shift();
    });
    const stageHidden = () => sheets.length && sheets[sheets.length - 1] !== p && sheets[sheets.length - 1].el.classList.contains('full');
    c.onpointerdown = e => {
      const [x, y] = tapAt(c, H, e); if (!o.lit) return light(x, y); const L = P.filter(q => !q.left && !gone(q) && (q.on || q.star)), q = L.map(q => [Math.hypot((q.x - x) * .8, q.y - y) - (q.star && !q.on ? 12 : 0), q]).sort((a, b) => a[0] - b[0])[0];
      if (!q || q[0] > 32) return scatter(P, x, y); q[1].on ? choose(kid(q[1]), q[1].j) : peek(q[1]);
    };
    function light(x = W / 2, y = H / 2) { if (o.lit) return; o.lit = 1; for (const k of o.kids) if (!surprise(k)) SEEN[k.id] = 1; Core.save(); wave = { x, y, r: 4 }; Sound.reveal(2); Sound.buzz(20); draw(); }
    const stars = () => P.filter(q => q.star && !q.on && !gone(q)), left = () => o.kids.filter(k => !ST[k.id]);
    const look = {};                                              // 한 마리를 정하고 돌아와도 고른 순서와 거른 것이 남는다
    let met = 0; function peek(q) { met = 1; const k = kid(q); q.on = true; SEEN[k.id] = 1; pops.push({ x: q.x, y: q.y, t: 0 }); Core.save(); Sound.reveal(k.novel || (k.muts || []).length ? 5 : Genes.tier(k)); Sound.buzz(12); show(k); draw(); }
    // 이름을 지어 줄 새 변이만 빼고 한 번에 만난다
    const plainStars = () => stars().filter(q => !kid(q).novel);
    function meetAll() { const L = plainStars(); if (!L.length) return; for (const q of L) { q.on = true; SEEN[kid(q).id] = 1; pops.push({ x: q.x, y: q.y, t: 0 }); } Core.save(); Sound.reveal(4); Sound.buzz(20); draw(); }
    // 간직하면 새 품종 카드가 나오는 아이. 어느 아이가 그 카드의 아이인지 고르기 전에 알 수 있게 따로 적는다
    const cardOf = k => typeof BREEDS === 'undefined' ? null : BREEDS.find(b => !s.cards[b.id] && Genes.fits(k, b)), namesOf = k => BREEDS.filter(b => !s.cards[b.id] && Genes.fits(k, b)).map(b => `'${b.name}'`), cardMark = () => el('b', { class: 'new' }, '새 카드'), rival = b => Rival.on() && (s.rival || {}).card === b.id;
    const fresh = k => Core.stampsOf(k).some(x => !s.stamps[x]);
    // 등불에 보탬이 되던 아이를 적어 둔다. 한 마리를 간직해서 자리가 채워지면 등불을 지우지 않고 흐리게 남겨 까닭을 알린다. 등불이 바뀌면 새로 적는다
    const lamps = () => { const i = Core.lampNow(), L = left().filter(k => Core.helps(k)).map(k => k.id); if (!o.lamps || o.lamps.i !== i) o.lamps = { i, L }; else for (const id of L) if (!o.lamps.L.includes(id)) o.lamps.L.push(id); };
    const filled = k => !ST[k.id] && !!o.lamps && o.lamps.i === Core.lampNow() && o.lamps.L.includes(k.id) && !Core.helps(k);
    function show(k) {
      const nov = k.novel && s.novel[k.novel], mut = (k.muts || []).length, first = moonKid(k);
      sheet(nov ? '세상에 없던 변이예요' : first ? '숨은 꼬리가 나타났어요' : mut ? '돌연변이가 태어났어요' : `${Genes.TIERS[Genes.tier(k)]} 베타예요`, [el('div', { class: 'tank pop' }, View.picture(k, 330, 240, { flare: 1 })), mumdad(o),
        nov ? el('label', { class: 'field' }, '처음 발견했으니 이름을 지어 주세요', el('input', { type: 'text', maxlength: 10, value: nov.name, oninput: e => { nov.name = e.target.value.trim() || nov.name; Core.save(); } })) : null, nov ? el('p', { class: 'muted' }, nov.dom ? '엄마나 아빠 한쪽만 물려줘도 새끼에게 보여요.' : '엄마와 아빠가 모두 물려줘야 새끼에게 보여요.') : first ? el('p', { class: 'muted' }, '부모에게 숨어 있던 꼬리예요') : mut ? el('p', { class: 'muted' }, `부모에게 없던 유전자예요: ${k.muts.map(m => { const L = Genes.LOCI[m], usual = L.a.slice().sort((x, y) => y[2] - x[2])[0][0], t = Genes.traits(k)[m]; return L.label + (t === usual ? ' (겉으로는 안 보이고 숨어 있어요)' : ''); }).join(', ')}`) : null], { foot: [btn('반가워!', () => sheets.at(-1).close(), 'wide')], onclose: draw });
    }
    function choose(k, j = 0) {                                   // 닮은 형제 가운데 마음에 드는 한 마리를 고른다
      if (ST[k.id]) return; const i = o.kids.indexOf(k), n = Math.min(6, o.many[i]), from = Math.max(0, Math.min(j, o.many[i]) - n + 1), L = Array.from({ length: n }, (_, m) => twin(k, from + m)); let f = L[j - from], name = k.name || Core.freshName();
      const q = sheet(Core.breedName(k), [], { foot: [btn(`${o.many[i] > 1 ? '무리 ' : ''}분양 · +${Core.price(k)}코인`, async () => { if (!s.kept && left().length < 2) return toast('한 마리는 간직해 주세요'); const c = cardOf(k); if (c && !await ask('새 카드의 아이예요', `분양하면 '${c.name}' 카드를 얻지 못해요. ${rival(c) ? '간직하면 솔이도 이겨요. ' : ''}그래도 분양할까요?`, '분양하기')) return; if (ST[k.id]) return; Core.adopt(k); ST[k.id] = 'go'; Core.save(); Sound.coin(); q.close(); }, 'sub'), btn('간직하기', () => {
        f.name = name; const ok = r => { if (typeof r === 'string') return toast(r); if (f !== k) { f.base = o.kids[i].base || k.id; o.kids[i] = f; SEEN[f.id] = 1; } ST[f.id] = 'keep'; Debut.kept(f); Core.save(); q.close(); Book.got(r); };
        typeof Tanks !== 'undefined' && Tanks.keep ? Tanks.keep(f, ok, Core.priceAll(left().filter(x => x !== k))) : ok(Core.keep(f));
      })], onclose: draw });
      const bare = c => { const b = !f.name && c.querySelector('.who b'); if (b) b.remove(); return c; };   // 이름이 없을 때는 창 제목과 같은 긴 이름표가 지느러미를 가리지 않게 암수만
      const paint = () => q.fill(bare(el('div', { class: 'tank' }, View.picture(f, 330, short() || fresh(k) || cardOf(k) ? 150 : 176))), mumdad(o), n > 1 ? el('div', {}, el('div', { class: 'grid', style: `grid-template-columns:repeat(${Math.min(n, 6)},1fr);gap:6px` }, L.map((x, m) => el('button', { class: 'fishcard', type: 'button', style: 'padding:3px;min-height:44px', 'aria-pressed': String(x === f), 'aria-label': `${m + 1}번째 형제`, onclick: () => { Sound.tap(); f = x; paint(); } }, View.picture(x, 72, 54))))) : null,
        Core.helps(k) ? el('div', { class: 'row' }, pict('lantern'), el('b', {}, '등불에 보탬이 돼요')) : filled(k) ? el('div', { class: 'row muted' }, lampMark(true), LAMP_FULL) : null, cardOf(k) ? el('p', { class: 'row newkey' }, cardMark(), rival(cardOf(k)) ? `'${cardOf(k).name}'. 간직하면 솔이를 이겨요!` : (L => L.length > 2 ? `${L[0]} 말고도 카드 ${L.length - 1}장을 더 얻어요` : `${L.length > 1 ? '' : '간직하면 '}${L.join(', ')} 카드를 얻어요`)(namesOf(k))) : fresh(k) ? GeneMap.newKey(k) : null, Album.like(k) ? btn('옛 사진처럼 찍기', () => { q.close(); Album.pose(k, () => { Home.ui(); draw(); choose(k); }); }, 'wide') : null, el('div', { class: 'row' }, tier(f), el('span', {}, `${f.sex === 'm' ? '수컷' : '암컷'} · ${Core.TEMPERS[f.temper]}`)), btn([pict('note'), '자세히 보기'], () => Home.detail(f), 'sub wide dealbtn'), el('label', { class: 'field' }, '이름', el('input', { type: 'text', maxlength: 8, value: name, oninput: e => name = e.target.value.trim() }))); paint();
    }
    async function sellAll() {
      if (!s.kept) return toast('먼저 한 마리를 간직해 주세요'); // 까닭이 여럿이어도 한 번만 묻는다
      const L = left(), card = L.map(cardOf).find(Boolean), rare = L.some(k => k.novel || Genes.tier(k) >= 3), nt = Core.nextTank(), room = !card && !rare && (Core.freeTanks().length || nt && s.coin >= nt.cost), lamp = room && L.some(k => Core.helps(k));
      const why = [L.some(Album.like) && '옛 사진과 닮은 새끼', card && `'${card.name}' 카드의 아이`, rare && '희귀한 아이나 새 변이', lamp && '등불에 보탬이 되는 아이', room && !lamp && L.some(fresh) && '도감에 아직 없는 형질을 가진 아이'].filter(Boolean);
      if (why.length && !await ask('특별한 아이가 있어요', `${josa(why.join(', '), '이', '가')} 섞여 있어요. ${card && rival(card) ? '간직하면 솔이를 이겨요. ' : card ? '간직하면 새 카드를 얻어요. ' : ''}모두 분양할까요?`, '모두 분양하기')) return;
      if (!why.length && !Object.values(ST).includes('keep') && !await ask('모두 분양할까요?', '아직 아무도 간직하지 않았어요. 새끼들이 모두 좋은 집으로 가요.', '모두 분양하기')) return;   // 한 번 잘못 눌러 온 무리를 보내지 않게
      let coin = 0; for (const k of left()) { coin += Core.adopt(k); ST[k.id] = 'go'; } Sound.coin(); toast(`${coin}코인을 받았어요`); finish();
    }
    function finish() { s.opened = null; Core.save(); p.close(); if (window.place === 'tank') Home.show(); setTimeout(() => { Strain.check(); Diary.check(); Rival.check(); }, 500); }
    function learned() {
      const i = o.info; if (!i) return null; const out = [], known = i.found.map(x => ({ ...x, f: Core.byId(x.id) })).filter(x => x.f);
      if (i.guess) out.push(el('p', { class: 'row' }, pict(i.guess.hit ? 'star' : 'study'), i.guess.hit ? `${i.guess.name}, 맞혔어요!` : `${josa(i.guess.name, '은', '는')} 안 나왔어요`));
      if (known.length) out.push(el('b', {}, '부모가 숨기고 있던 것'), el('div', { class: 'traits' }, known.map(x => el('div', { class: 'hid2', role: 'img', 'aria-label': `${nameOfFish(x.f)}: ${Genes.nameOf(x.k, x.a)}` }, el('div', { class: 'tank' }, View.picture(x.f, 72, 54)), icon('right'), Genes.COD[x.k] ? el('b', {}, Genes.nameOf(x.k, x.a)) : Easy.chip(x.k, x.a))))); return out.length ? el('div', { class: 'note learned' }, out) : null;
    }
    function draw() {
      if (!p.el.isConnected) return; lamps(); const star = stars().length, all = o.lit && !wave && !star, full = o.grown && o.crowd ? o.grown < o.crowd ? `${o.crowd}마리 중 ${o.grown}마리가 끝까지 자랐어요.` : `${o.grown}마리가 모두 자랐어요.` : `${total}마리가 자랐어요.`;
      const kept = Object.values(ST).includes('keep'), L0 = left(), same = L0.length > 1 && (L0.every(k => Core.helps(k)) ? [el('span', { class: 'lampall' }, pict('lantern')), '누구를 골라도 등불에 보탬이 돼요'] : L0.every(filled) ? [el('span', { class: 'lampall' }, pict('lantern')), '등불 자리는 간직한 아이가 채웠어요'] : null), rest = btn(`${kept ? '나머지 ' : ''}모두 분양하기 · +${Core.priceAll(left()).toLocaleString()}코인`, sellAll, kept ? 'wide' : 'sub wide');
      if (all) GeneMap.help(p, !same && left().some(k => Core.helps(k)) && [lampMark(), '등불에 보탬이 되는 아이'], !same && left().some(filled) && [lampMark(true), LAMP_FULL], left().some(cardOf) && [cardMark(), '간직하면 새 품종 카드를 얻는 아이'], left().some(k => !cardOf(k) && !k.novel && !(k.muts || []).length && fresh(k)) && [GeneMap.isNew(), '도감에 아직 없는 형질을 가진 아이']);
      p.fill(el('div', { class: 'tank' }, c), mumdad(o), el('p', {}, !o.lit ? full : wave ? '색이 번져 가요!' : star ? `반짝이는 아이 ${star}마리` : left().length ? '누구와 함께 살까요?' : '모두 자기 자리를 찾았어요'),
        !o.lit ? s.broods > 1 ? null : btn('색 보기', () => light(), 'wide') : star && !wave ? btn('반짝이는 아이 만나기', () => { const q = stars()[0]; q && peek(q); }, 'wide') : null, !wave && o.lit && (s.broods > 1 || met) && plainStars().length > 1 ? btn('한꺼번에 만나기', meetAll, 'sub wide') : null,
        all && (kept || s.kept) && left().length ? rest : null, all && left().some(Album.like) ? Album.wait(left()) : null, all && same ? el('p', { class: 'row lampsay' }, same) : null, all ? Sift.grid(o.kids.slice(), k => { const i = o.kids.indexOf(k);   // 그림, 닮은 형제 수, 새로운 모습 표시
          const st = ST[k.id], odd = k.novel || (k.muts || []).length, t = Genes.tier(k), what = [Core.breedName(k), Genes.TIERS[t], st ? st === 'keep' ? '간직했어요' : '좋은 집으로 갔어요' : null, o.many[i] > 1 ? `닮은 형제 ${o.many[i]}마리` : null, !st && fresh(k) ? '도감에 아직 없는 형질이 있어요' : null, !st && Core.helps(k) ? '등불에 보탬이 돼요' : filled(k) ? LAMP_FULL : null, odd ? '변이예요' : null, !st && Album.like(k) ? '옛 사진과 닮았어요' : null].filter(Boolean).join('. ');
          return el('button', { type: 'button', class: 'tile' + (st ? ' gone' : ''), 'aria-label': what, disabled: !!st, onclick: () => { Sound.tap(); choose(k); } }, el('span', { class: 'face' }, el('div', { class: 'tank' }, View.picture(k, 160, 118, { later: 1 })), same ? null : !st && Core.helps(k) ? lampMark() : filled(k) ? lampMark(true) : null, st ? null : Strain.mark(k, o), st ? null : Album.mark(k), st ? el('b', { class: 'badge' }, st === 'keep' ? icon('heart') : icon('check')) : o.many[i] > 1 ? el('b', { class: 'badge' }, `×${o.many[i]}`) : null, !st && cardOf(k) ? cardMark() : !st && (odd || fresh(k)) ? el('b', { class: 'new' }, odd ? pict('dna') : 'NEW') : null), tier(k), Dance.mark(o, k));
        }, { few: 9, cls: 'tiles c3 brood', first: '태어난 순', sorts: [['새 형질 먼저', k => ST[k.id] ? 0 : cardOf(k) ? 2 : k.novel || (k.muts || []).length || fresh(k) ? 1 : 0]], keep: look, after: () => BookArt.watch(p.box) }) : null,
        all ? Strain.result(o) : null, all && left().length && !left().some(Album.like) ? Album.wait(left()) : null, all ? learned() : null, all && left().some(Core.priceNote) ? el('p', { class: 'muted center' }, left().map(Core.priceNote).find(Boolean)) : null, all && !left().length ? btn('치어장 정리하기', finish, 'wide') : null); BookArt.watch(p.box);
      if (all) Teach.into(p, 'keep');
      if (all && !s.kept) { const h = p.box.querySelector('.brood .tile'); h && Easy.poke(h); }
      if (all && kept && left().length) p.box.scrollTo({ top: rest.offsetTop - p.box.offsetTop - 12, behavior: 'smooth' });
      if (all && !brought) { brought = 1; const b = p.box.querySelector('.mumdad') || (rest.isConnected ? rest : p.box.querySelector('.brood')); b && p.box.scrollTo({ top: b.offsetTop - p.box.offsetTop - 12, behavior: 'smooth' }); }
    }
    draw(); if (s.broods > 1 && !o.lit) setTimeout(() => { if (p.el.isConnected) light(); }, 900);   // 두 번째 배부터는 색이 저절로 번진다
  }
  // 어항 방에 놓이는 치어장. 진짜 떼가 자란 만큼의 모습으로 보인다. n이 없으면 빈 치어장, n.many면 다 자라 고르기를 기다리는 떼
  const STAGE = ['알', '갓 깬 새끼', '치어', '치어', '어린 베타', '어린 베타'];
  function tile(n, w, h) {
    const px = View.style === 'px', d = px ? 1 : Math.min(2, window.devicePixelRatio || 1), grown = n && (n.many || n.step >= Core.GROW), st = n ? Math.min(5, n.step || 0) : 0, open = grown && n.lit, box = el('div', { class: 'tk', style: `aspect-ratio:${w}/${h}` }), r = dice(n ? parseInt(n.kids[0].id.slice(0, 6), 36) | 0 : 7);
    const lay = (cls, fn, late) => { const c = el('canvas', { class: cls, width: Math.round(w * d), height: Math.round(h * d) }), g = c.getContext('2d'), go = g => { g.imageSmoothingEnabled = !px; fn(g); }; if (late) Scenes.late(c, g => { g.save(); g.scale(d, d); go(g); g.restore(); }); else { g.scale(d, d); go(g); } box.append(c); return c; };
    lay('', g => { View.water('tank')(g, w, h); g.fillStyle = S().slot === 3 ? 'rgba(18,28,74,.3)' : 'rgba(255,255,255,.12)'; g.fillRect(0, 0, w, h); }); if (!n) return box;
    if (!grown && st < 2 && mouthy(n)) lay('', g => { const d = [n.a, n.b].map(Core.byId).find(f => f && f.sex === 'm') || Genes.wildKin(Genes.farOf(n.kids[0]), () => .42, 'm'), z = Math.min(w * .7, h * 1.3); g.drawImage(View.snap(d, z, z * .74), (w - z) / 2, (h - z * .74) / 2, z, z * .74); }, 1);   // 알을 문 아빠
    else if (!grown && st < 2) lay('', g => {                     // 거품집과 알, 매달린 새끼
      const wide = Math.min(w * .8, 200), top = h * .06; for (let i = 0; i < wide * .7; i++) { const x = w / 2 + (r() - .5) * wide, y = top + r() * h * .2 * (1.1 - Math.abs(x - w / 2) / wide * 1.6), R = 2.6 + r() * 2.4; g.save(); g.translate(x, y); if (!Pics.draw(g, 'bubble', R * 2.15)) bubble(g, 0, 0, R, px); g.restore(); }
      for (let i = 0, N = Math.round(wide / 7); i < N; i++) { const x = w / 2 + (i / (N - 1) - .5) * wide * .8, y = top + h * (.2 + r() * .09); g.save(); g.translate(x, y); if (st) { g.rotate(-1.4); drawYoung(g, 13, 'larva', i, px); } else if (!Pics.draw(g, 'egg', 7)) { g.fillStyle = '#f6ecd2'; g.beginPath(); g.arc(0, 0, 2.8, 0, 7); g.fill(); } g.restore(); }
    }, 1);
    else {                                                        // 헤엄치는 떼. 세 겹이 따로 움직인다
      const G = growing(n), size = grown ? 34 : Math.min(G[1] * .8, 30), N = Math.max(6, Math.min(26, Math.round(w * h / (size * size * (open ? 2.6 : 2.1))))), kids = open ? n.kids.filter(k => !(n.st || {})[k.id]) : [], pics = kids.map(k => View.snap(k, 46, 35));
      for (let j = 0; j < 3; j++) { const P = Array.from({ length: Math.ceil(N / 3) }, (_, i) => [w * (.1 + .8 * ((i + r()) / Math.ceil(N / 3))), h * (.14 + .54 * ((j * 1.3 + i * 1.7 + r()) % 3) / 3), r() < .5 ? -1 : 1, r() * BEAT | 0]);
        const c = lay('shoal', g => { const o = open ? null : young(grown ? 'teen' : G[0], size, d); P.forEach(([x, y, f, b], i) => { if (open && !pics.length) return; g.save(); g.translate(x, y); g.scale(f, 1); if (open) g.drawImage(pics[(i * 3 + j) % pics.length], -23, -17, 46, 35); else g.drawImage(o.beat[b], -o.w * .55, -o.h / 2, o.w, o.h); g.restore(); }); }, !open); c.style.cssText = `animation-duration:${6 + j * 1.6}s;animation-delay:-${j * 2.3}s`; }
    }
    return box;
  }
  function shelf(w, close) {                                       // 어항 방의 치어장 줄. w는 놓을 수 있는 너비
    const s = S(), L = [...(s.opened ? [s.opened] : []), ...Core.broodsNow()], free = Math.max(0, Core.pools() - Core.broodsNow().length); if (!L.length && !s.broods) return null;
    const all = [...L, ...Array(free).fill(null)], cols = all.length > 3 ? 2 : all.length, cw = Math.round((w - 8 * (cols - 1)) / cols), h = Math.round(Math.max(92, Math.min(cw * 1.02, 112))), go = fn => () => { Sound.tap(); close(); fn(); };
    return el('div', { class: 'cells', style: `grid-template-columns:repeat(${cols},1fr)` }, all.map(n => {
      const ripe = n && (n === s.opened || n.step >= Core.GROW), name = !n ? '빈 치어장' : ripe ? (cols > 2 ? '다 컸어요!' : '다 자랐어요!') : STAGE[Math.min(5, n.step)] + (n.step && cols < 3 ? ` ${crowdOf(n)}마리` : '');
      return el('button', { class: 'cell pencell' + (ripe ? ' ripe' : ''), type: 'button', 'aria-label': n ? `치어장. ${name}` : '빈 치어장. 교배하기', onclick: go(!n ? () => Home.breedOpen() : ripe ? reveal : () => open(n)) }, tile(n, cw, h), el('span', { class: 'spot' }, '치어장'), n && !ripe ? el('span', { class: 'penbar', role: 'img', 'aria-label': `자란 만큼 ${n.step} / ${Core.GROW}` }, el('i', { style: `width:${Math.round(n.step / Core.GROW * 100)}%` })) : null, el('span', { class: 'plate' }, name));
    }));
  }
  // 치어장 줄: 떼마다 한 칸, 빈 치어장, 늘리기. 교배 창과 치어장 창에 같이 나온다. on은 지금 보는 떼
  // 이 떼의 아빠와 엄마. 분양했거나 선물했거나 수족관에 있어도 찾는다. 둘 다 모르는 예전 저장이면 보이지 않는다
  const kinOf = id => id && (Core.byId(id) || (typeof Aqua !== 'undefined' && Aqua.all().find(f => f.id === id))) || null;
  function mumdad(n) {
    const L = [n.a, n.b].map(kinOf), dad = L.find(f => f && f.sex === 'm'), mum = L.find(f => f && f.sex === 'f'); if (!dad && !mum) return null;
    const name = f => f.name || Core.breedName(f), one = (f, who) => f
      ? el('button', { type: 'button', class: 'parent', 'aria-label': `${who} ${name(f)} 크게 보기`, onclick: () => { Sound.tap(); sheet(`${who} ${name(f)}`, [el('div', { class: 'tank' }, View.picture(f, 330, short() ? 170 : 230)), el('div', { class: 'row' }, tier(f), el('span', {}, Core.breedName(f)))]); } }, el('div', { class: 'tank' }, View.picture(f, 120, 90)), el('span', {}, el('small', {}, sexMark(f), who), el('b', {}, name(f).replace(/^야생 /, ''))))
      : el('div', { class: 'parent' }, el('div', { class: 'tank lost' }, '?'), el('span', {}, el('small', {}, who), '몰라요'));
    return el('div', { class: 'mumdad', role: 'group', 'aria-label': '부모' }, one(dad, '아빠'), pict('breed'), one(mum, '엄마'));
  }
  function strip(p, on) {
    const s = S(), L = Core.broodsNow(), all = Core.pools(), cost = Core.poolCost(); if (s.broods < 2 && !L.length) return null;
    const hop = fn => () => { Sound.tap(); p.close(); fn(); };
    return el('div', { class: 'pens', role: 'group', 'aria-label': `치어장 ${L.length} / ${all}` },
      L.map((n, i) => el('button', { type: 'button', class: 'pen', 'aria-pressed': String(n === on), 'aria-label': `${i + 1}번 치어장. ${growing(n)[2]}`, onclick: n === on ? null : hop(() => n.step >= Core.GROW ? reveal() : open(n)) }, pict('fry'), el('span', { class: 'penbar' }, el('i', { style: `width:${Math.round(n.step / Core.GROW * 100)}%` })))),
      Array.from({ length: all - L.length }, (_, i) => el('button', { type: 'button', class: 'pen empty', 'aria-pressed': String(!on && !i), 'aria-label': '빈 치어장. 교배하기', onclick: on ? hop(() => Home.breedOpen()) : null }, pict('breed'), el('small', {}, '비었어요'))),
      cost ? el('button', { type: 'button', class: 'pen more', 'aria-label': `치어장 늘리기 ${cost}코인`, onclick: async () => {
        Sound.tap(); if (s.coin < cost) return toast(`치어장을 늘리려면 ${cost - s.coin}코인이 더 필요해요`);
        if (!await ask('치어장을 늘릴까요?', `${cost}코인이에요. 새끼 ${all + 1}떼를 함께 키울 수 있어요.`, '늘리기') || !Core.buyPool()) return; Sound.coin(); p.close(); on ? open(on) : Home.breedOpen();
      } }, el('b', {}, '+'), el('small', {}, `${cost}코인`)) : null);
  }
  return { strip, shelf, open, reveal, pic, drawYoung, twin, families, GROWING };
})();
