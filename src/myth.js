// 환상의 베타: 이 게임에만 있는 아이를 모험에서 만난다. 얼음 베타는 겨울 언 물 아래, 반딧불 베타는 여름 저녁의 물가, 물방울 베타는 비 오는 날, 밤하늘 베타는 맑은 저녁
// 모습은 lib/genes.js의 MYTH에 고정되어 있다. 여기는 언제 나오는지, 만나는 장면, 어항에 어리는 빛을 맡는다
// 둘째 해부터 만나는 스물한 종(모란부터 악마까지)의 장면은 mythlate.js, 할 일을 마치면 찾아오는 아이의 조건은 mythways.js에 있다
// 단풍부터 수박까지 열 종의 장면은 mythten.js가 Myth.add로 더한다. 모습은 옷 그림 한 장이다(art/myth-*.webp, paint.js의 SUIT, my)
// 새 아이를 더할 때: genes.js의 MYTH, render.js의 MYTHC, 옷 그림(인수인계/환상열종/옷), 그리고 mythten.js에 장면과 한 줄
// 얼지 않는 겨울 장소는 land.js의 그 장소에 warm: 1을 적는다. 그곳에서는 얼음 베타가 나오지 않는다
// 저장: S.myth = { met: { ice: 처음 만난 날 }, n: { ice: 만날 수 있던 모험 수 }, wait: { ice: 1 못 데려와서 다음에 꼭 나옴 } }
const Myth = (() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pick = a => a[R() * a.length | 0];
  const D = () => S().myth = S().myth || { met: {}, n: {}, wait: {} };
  const KIND = {
    ice: { when: T => Core.season() === 3 && !Land.of(T.land).warm, title: '얼음 밑에 누가 있어요', tip: '문질러서 서리를 닦아요', hint: '겨울, 언 물 아래', text: '얼음 결정 같은 꼬리로 헤엄칠 때마다 물속에 눈이 내려요.', back: '언 물 아래로 돌아가요.' },
    glow: { when: () => Core.season() === 1 && S().slot >= 2, title: '물속에서 무언가 깜빡여요', tip: '문질러서 물속을 비춰요', hint: '여름 저녁, 어두운 물가', text: '지느러미 끝이 반딧불처럼 천천히 밝아졌다 잦아들어요.', back: '여름 물가로 돌아가요.' },
    drop: { scene: rings, when: () => Weather.rain(), rate: n => .34 * (n + 1), title: '빗방울 사이에 누가 있어요', tip: '보글보글 올라오는 곳을 눌러요', hint: '비 오는 날의 물가', now: '비 오는 날에만 만나요', text: '지느러미에 빗방울이 맺혀 헤엄칠 때마다 또르르 굴러요.', back: '빗물을 따라 돌아가요.' },
    moon: { scene: moonlit, when: T => (S().slot >= 2 && !Weather.now() || T.land === 'lake') && !Winter.frozen(T.land) && Land.trips() >= 4, rate: n => .06 + .03 * n, title: '달빛 아래 누가 있어요', tip: '달을 끌어 그림자를 비춰요', hint: '맑은 저녁, 달이 비친 물가', now: '맑은 저녁에만 만나요', text: '꼬리 끝에 달빛이 번져요. 밤하늘 같은 몸에 초승달과 잔별이 떠요.', back: '달이 비친 물가로 돌아가요.' } };
  KIND.glow.now = '여름 저녁에만 만나요';
  KIND.drop.first = 1;
  const IDS = Object.keys(KIND), add = (id, K) => { KIND[id] = K; IDS.push(id); }, home = id => S().fish.some(f => f.myth === id);
  const chance = (n, id) => KIND[id] && KIND[id].rate ? KIND[id].rate(n) : .03 + .02 * n;                               // 만날 수 있는 모험을 할수록 조금씩 올라가고, 해가 바뀌어도 이어진다
  // 이 모험에서 나올 아이. 한 모험에 한 번만 정한다. 이미 함께 살면 나오지 않는다
  function due(T) {
    if (T.myth || !T.n) return ''; T.myth = 1; const d = D(), L = IDS.filter(k => !home(k) && KIND[k].when(T)).sort((a, b) => (d.wait[b] || 0) - (d.wait[a] || 0) || (d.n[b] || 0) - (d.n[a] || 0)); let hit = '';
    for (const id of L) { const n = d.n[id] || 0; if (!hit && (d.wait[id] || R() < chance(n, id))) hit = id; else d.n[id] = n + 1; } return hit;
  }
  // 오늘 이 시간에만 만날 수 있는 아이. 어디로 갈까요 창에 그림자와 한 줄로 알린다. 이미 함께 살면 알리지 않는다
  // 여럿이면 비처럼 드문 날씨의 아이를 먼저, 나머지는 날마다 돌아가며 알린다
  const now = () => { const L = IDS.filter(k => KIND[k].now && !home(k) && Land.LIST.some(l => l.id !== 'lake' && Land.open(l) && KIND[k].when({ land: l.id }))); return L.find(k => KIND[k].first) || L[S().day % L.length] || ''; };
  const rainy = () => !home('drop');
  const sign = () => { const id = now(); return id ? el('div', { class: 'row mythnow' }, BookArt.stamp('myth:' + id, !((S().myth || {}).met || {})[id], Genes.MYTH[id].name, 84, 63), el('b', {}, KIND[id].now)) : null; };

  // ---------- 만나는 장면: 가려진 물을 손으로 문지르면 그 자리만 맑아지고 베타가 드러난다 ----------
  function start(id, T, done) {
    const K = KIND[id], f = Core.dress(Genes.makeMyth(id, R)); View.dress(f); const ice = id === 'ice', px = View.style === 'px';
    const paint = (g, W, H) => { Land.water(T.land)(g, W, H); const c = g.createLinearGradient(0, 0, 0, H); (K.water || (ice ? ['rgba(196,226,242,.62)', 'rgba(74,128,170,.72)', 'rgba(22,56,96,.86)'] : id === 'drop' ? ['rgba(150,190,192,.55)', 'rgba(52,104,118,.66)', 'rgba(20,52,68,.82)'] : id === 'moon' ? ['rgba(44,54,104,.78)', 'rgba(24,30,68,.86)', 'rgba(10,12,34,.93)'] : ['rgba(14,34,52,.80)', 'rgba(10,28,42,.84)', 'rgba(5,14,24,.92)'])).forEach((x, i) => c.addColorStop(i / 2, x)); g.fillStyle = c; g.fillRect(0, 0, W, H); };
    Swim.open(f, 1, 1, paint, .5); const W = stage.w, H = stage.h, k = Math.min(W / 390, H / 620), cx = W / 2, cy = H * .44, rx = W * .4, ry = Math.min(H * .27, W * .5);
    stage.wander = true; stage.home = [cx, cy]; Object.assign(stage.me, { x: cx, y: cy, vx: 0, vy: 0 });
    const v = veil(id, W, H, px), N = 9, seen = new Set(), bits = motes(id, 26); let open = 0, over = false, last = null, clear = 0;
    const pad = el('div', { style: 'position:absolute;inset:0;touch-action:none' }), tip = el('div', { class: 'swimsay' }, K.tip), quit = el('button', { class: 'chip', style: 'margin-left:auto', onclick: () => end() }, '그냥 가기');
    $('#ui').replaceChildren(pad, el('div', { class: 'top' }, el('div', { class: 'chip' }, K.title), quit), tip); if (K.mote) K.hand && Easy.hand(...K.hand); else if (id !== 'drop') Easy.hand([.5, .44], 'drag'); if (ice || id === 'drop') Sound.good(); else Sound.ambient('field'); const way = KIND[id].scene, game = way && way({ W, H, k, cx, cy, px, v, reveal: () => reveal(), tip });
    const cells = []; for (let i = 0; i < N * N; i++) { const a = (i % N + .5) / N * 2 - 1, b = ((i / N | 0) + .5) / N * 2 - 1; if (a * a + b * b < 1) cells.push([cx + a * rx, cy + b * ry]); }
    function rub(e) {
      const q = stage.box.getBoundingClientRect(), x = (e.clientX - q.left) * W / q.width, y = (e.clientY - q.top) * H / q.height, from = last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / (12 * k))), r = 46 * k;
      for (let i = 1; i <= n; i++) { const a = from[0] + (x - from[0]) * i / n, b = from[1] + (y - from[1]) * i / n; v.wipe(a, b, r); cells.forEach((c, j) => { if (Math.hypot(c[0] - a, c[1] - b) < r) seen.add(j); }); }
      if (ice && R() < .5) bits.push({ x, y, vx: (R() - .5) * 90 * k, vy: -40 * k * R(), s: 2 + R() * 3, z: R() * 9, life: .8 }); last = [x, y]; if (n > 1 && R() < .2) Sound.tap(); if (seen.size >= cells.length * .5) reveal();
    }
    const spot = e => { const q = stage.box.getBoundingClientRect(); return [(e.clientX - q.left) * W / q.width, (e.clientY - q.top) * H / q.height]; };
    if (game) { pad.onpointerdown = e => { if (open) return; try { pad.setPointerCapture(e.pointerId); } catch (x) {} last = 1; $('#ui').querySelectorAll('.hand').forEach(h => h.remove()); game.down(...spot(e)); }; pad.onpointermove = e => { if (!open && last && e.buttons && game.move) game.move(...spot(e)); }; }
    else pad.onpointerdown = e => { if (open) return; try { pad.setPointerCapture(e.pointerId); } catch (x) {} last = null; tip.textContent = ''; $('#ui').querySelectorAll('.hand').forEach(h => h.remove()); rub(e); };
    if (!game) pad.onpointermove = e => { if (!open && last && e.buttons) rub(e); }; pad.onpointerup = pad.onpointercancel = () => { last = null; if (game && game.up) game.up(); };
    function reveal() { if (open) return; open = 1; if (game) stage.home = [cx, H * .3]; quit.remove(); tip.remove(); Sound.reveal(4); Sound.buzz(20); setTimeout(() => { if (!over) ask(); }, 1500); }
    stage.on = { eat: () => {}, idle: false, down: () => true, tap: () => true, tick: dt => { if (game && !open) game.tick(dt); if (game && open && stage.me.y > H * .32) stage.me.y -= (stage.me.y - H * .28) * Math.min(1, dt * 1.3); if (open && clear < 1.3) { clear += dt * 1.1; stage.me.flare = Math.min(1, clear * 1.4); const a = Math.min(1, clear); v.hole(cx, cy, rx * 1.3 * a, ry * 1.35 * a); } }, draw: (g, dt) => { drift(g, dt, bits, id, W, H, k, px); v.draw(g); if (game) game.draw(g, dt, open, clear); else if (!ice && !open) sparks(g, W, H, k, px); } };
    function end() { if (over) return; over = true; if (!open) D().wait[id] = 1; stage.on = {}; stage.flaring = 0; stage.home = null; stage.foods = []; Core.save(); done(); }
    // 드러난 뒤: 베타는 위에서 헤엄치고, 아래 창에서 고른다. 자리가 없으면 다음 모험에서 다시 기다려 준다
    function ask() {
      const d = D(), first = !d.met[id]; d.met[id] = d.met[id] || S().day; delete d.wait[id]; d.n[id] = 0; Core.save(); let took = false; stage.home = [cx, H * .3];
      const room = Core.freeTanks().length ? 1 : Core.cups().length < Core.CUPS ? 2 : 0; MythWay.greeted(id, room); Core.save();
      const p = sheet(`${K.name || Genes.mythName(f)}를 만났어요`, [el('div', { class: 'row' }, tier(f), el('span', {}, '물빛이 깊은 날에만 나타나요')), el('p', {}, K.text), first ? el('p', { class: 'row muted' }, pict('book'), '도감에 환상의 베타 칸이 채워졌어요') : null, room === 2 ? el('p', { class: 'row muted' }, pict('tank'), '빈 어항이 없어서 잠시 통에 둬요') : room ? null : el('p', { class: 'row muted' }, pict('tank'), el('span', { class: 'grow' }, '빈 어항이 없어요. 자리를 만들면 다시 만나요'))],
        { lock: true, onclose: () => { if (!took) { if (!room) d.wait[id] = 1; Core.save(); } end(); }, foot: [btn(room ? '인사만 하기' : '다음에 만나기', () => p.close(), room ? 'sub' : 'wide'), room ? btn('데려가기', () => { const r = Core.keep(f, room === 2); if (typeof r === 'string') return toast(r); took = true; T.kin = f; Sound.big(); toast('얼른 집으로 데려가요'); p.close(); }) : null].filter(Boolean) });
      const dim = p.el.previousElementSibling; if (dim && dim.classList.contains('shade')) dim.style.background = 'none'; stage.home = [cx, Math.max(H * .2, Math.min(H * .3, (p.el.offsetTop + 50 * k) / 2))];   // 고르는 동안 베타가 어둡게 가려지지 않는다
    }
  }

  // 비 오는 물: 빗방울 동그라미는 톡 퍼지고 사라진다. 아래에서 올라오는 거품과 그림자만 머문다. 세 번 찾으면 모습을 드러낸다. 틀려도 잃는 것은 없다
  function rings({ W, H, k, px, v, reveal, tip }) {
    const L = Array.from({ length: 26 }, () => ({ x: R(), y: R(), t: R(), r: .7 + R() * .8 })), B = []; let n = 0, at = null, wait = .5, miss = 0;
    const place = () => { let x, y, i = 0; do { x = W * (.18 + R() * .64); y = H * (.24 + R() * .46); } while (at && Math.hypot(x - at.x, y - at.y) < W * .34 && ++i < 30); return { x, y, t: 0, life: [4.2, 3.6, 3.2][n] + miss * .6, dx: (R() - .5) * 26 * k }; };
    return {
      down(x, y) {
        L.push({ x: x / W, y: y / H, t: 0, r: 1.2, once: 1 });
        if (at && at.t > .15 && Math.hypot(x - at.x - at.dx * at.t * .5, y - at.y) < 58 * k) { n++; tip.textContent = ''; Sound.glow(n * 2 + 1); Sound.buzz(18); stage.home = [at.x, at.y]; for (let i = 0; i < 12; i++) B.push({ x: at.x, y: at.y, vx: (R() - .5) * 170 * k, vy: -(60 + R() * 170) * k, r: (2 + R() * 4) * k, t: .8 }); v.wipe(at.x, at.y, 74 * k); if (n === 3) reveal(); wait = .7; const was = at; at = null; at = place(); wait = .7; at.hide = 1; at.from = was; }
        else { Sound.drip && Sound.drip(); if (n < 3) miss = Math.min(3, miss + 1); }
      },
      tick(dt) { if (!at) { if ((wait -= dt) <= 0) at = place(); return; } if (at.hide) { if ((wait -= dt) > 0) return; at.hide = 0; } at.t += dt; if (at.t > at.life) { at = place(); } },
      draw(g, dt, open) {
        g.save(); g.lineWidth = px ? 2.4 : 1.6; g.strokeStyle = '#f2fcff';
        for (let i = L.length; i--;) { const p = L[i]; if ((p.t += dt * 1.5) > 1) { if (p.once) { L.splice(i, 1); continue; } p.t = 0; p.x = R(); p.y = R(); } for (const q of [0, .28]) { const u = p.t - q; if (u <= 0) continue; g.globalAlpha = (1 - u) * .62; g.beginPath(); g.ellipse(p.x * W, p.y * H, u * 26 * p.r * k, u * 11 * p.r * k, 0, 0, TAU); g.stroke(); } }
        if (at && !at.hide && !open) { const e = clamp(Math.min(at.t * 2.2, (at.life - at.t) * 2), 0, 1), x = at.x + at.dx * at.t * .5, y = at.y, s = 118 * k; g.globalAlpha = .5 * e; const im = Trip.shade(View.snap(stage.f, 150, 112)); g.save(); g.translate(x, y + 6 * k); g.scale(at.dx < 0 ? -1 : 1, 1); g.rotate(Math.sin(at.t * 3) * .07); g.drawImage(im, -s / 2, -s * .37, s, s * .75); g.restore();
          for (let i = 0; i < 9; i++) { const u = (at.t * .8 + i * .137) % 1, a = Math.sin(i * 5.3 + at.t) * 20 * k; g.globalAlpha = e * (1 - u) * .95; g.fillStyle = 'rgba(236,252,255,.55)'; g.beginPath(); g.arc(x + a, y + 12 * k - u * 52 * k, (3 + i % 3 * 2.4) * k, 0, TAU); g.fill(); g.stroke(); } }
        for (let i = B.length; i--;) { const b = B[i]; b.t -= dt; b.vy += 420 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t <= 0) { B.splice(i, 1); continue; } g.globalAlpha = b.t; g.fillStyle = '#e6fbff'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); }
        g.globalAlpha = .55; g.lineWidth = px ? 2 : 1.3; g.beginPath(); const t = stage.t; for (let i = 0; i < 44; i++) { const y = (i * 137.5 + t * (560 + i % 5 * 60)) % (H + 40) - 20, x = ((i * 71.3 - t * 50) % (W + 40) + W + 40) % (W + 40) - 20; g.moveTo(x, y); g.lineTo(x - 2.5, y + 14); } g.stroke(); g.restore();
      } };
  }
  // 달 비친 물: 손으로 끄는 달이 물속을 비춘다. 달빛 안에 그림자가 머무는 만큼 달이 차오르고, 보름달이 되면 모습을 드러낸다. 놓쳐도 줄지 않는다
  function moonlit({ W, H, k, cx, px, v, reveal }) {
    const m = { x: cx, y: H * .30, tx: cx, ty: H * .30 }, r = 62 * k; let full = .12, turn = 0, said = 0; stage.home = [W * .7, H * .60]; Object.assign(stage.me, { x: W * .72, y: H * .62 });
    const aim = (x, y) => { m.tx = clamp(x, r * .5, W - r * .5); m.ty = clamp(y, H * .12, H * .86); }, near = () => Math.hypot(stage.me.x - m.x, stage.me.y - m.y) < r * 1.35;
    return {
      down: aim, move: aim,
      tick(dt) { const e = Math.min(1, dt * 9); m.x += (m.tx - m.x) * e; m.y += (m.ty - m.y) * e; if ((turn -= dt) <= 0) { turn = 2.1 + R() * .9; stage.home = [W * (.2 + R() * .6), H * (.28 + R() * .44)]; }
        if (near()) { full = Math.min(1, full + dt / 3.4); const q = full * 5 | 0; if (q > said) { said = q; Sound.glow(q * 2 - 1); Sound.buzz(8); } if (full >= 1) reveal(); } },
      draw(g, dt, open, clear) {
        const a = open ? Math.max(0, 1 - clear) : 1, t = stage.t; if (a <= 0) return; g.save(); const hit = near() && !open;
        // 그림자가 있는 곳은 아주 가끔 잔별처럼 반짝인다
        if (!hit) for (let i = 0; i < 3; i++) { g.globalAlpha = a * Math.max(0, Math.sin(t * 1.7 + i * 2.1)) * .8; bug(g, stage.me.x + (i - 1) * 26 * k, stage.me.y + Math.sin(i * 4) * 10 * k, 1.5 * k, g.globalAlpha, px, CREAM); }
        const o = g.createRadialGradient(m.x, m.y, r * .4, m.x, m.y, r * 2.1); o.addColorStop(0, `rgba(255,246,206,${hit ? .34 : .22})`); o.addColorStop(1, 'rgba(255,246,206,0)'); g.globalAlpha = a; g.fillStyle = o; g.fillRect(m.x - r * 2.1, m.y - r * 2.1, r * 4.2, r * 4.2);
        // 달: 어두운 바탕 위에 찬 만큼만 밝다. 가운데는 비쳐서 그 아래 베타가 보인다
        const Q = px ? 5 : 1, x0 = Math.round(m.x / Q) * Q, y0 = Math.round(m.y / Q) * Q; g.translate(x0, y0); g.globalAlpha = a * .42; g.fillStyle = '#8f97c4'; disc(g, r, Q); g.globalAlpha = a * (hit ? .62 : .80); g.fillStyle = '#fff3c4'; phase(g, r, full, Q);
        // 달빛 안에 들어온 베타는 그림자로 비친다
        { const s = 150 * k, me = stage.me, d = Math.hypot(me.x - m.x, me.y - m.y); if (d < r + s * .4 && !open) { g.save(); g.beginPath(); g.arc(0, 0, r * 1.04, 0, TAU); g.clip(); g.globalAlpha = .82; g.translate(me.x - x0, me.y - y0); g.scale(me.face < 0 ? -1 : 1, 1); g.imageSmoothingEnabled = !px; g.drawImage(Trip.shade(View.snap(stage.f, 150, 112)), -s / 2, -s * .373, s, s * .747); g.restore(); } }
        g.globalAlpha = a * .55; g.strokeStyle = '#fff8dc'; g.lineWidth = px ? 3 : 1.6; for (let i = 0; i < 3; i++) { const y = r * (1.18 + i * .2), w = r * (.8 - i * .2) * (1 + .12 * Math.sin(t * 2 + i)); g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); } g.restore();
      } };
  }
  function disc(g, r, Q) { phase(g, r, 1, Q); }
  // 오른쪽부터 차오르는 달. u 0은 그믐, 1은 보름
  function phase(g, r, u, Q) { const c = 1 - 2 * u; if (Q < 2) { g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.max(.01, Math.abs(c)) * r, r, 0, Math.PI / 2, -Math.PI / 2, c > 0); g.fill(); return; } for (let i = -Math.round(r / Q); i < Math.round(r / Q); i++) { const y = (i + .5) * Q, w = Math.sqrt(Math.max(0, r * r - y * y)), l = Math.round(w * c / Q) * Q, q = Math.round(w / Q) * Q; if (q > l) g.fillRect(l, i * Q, q - l, Q); } }

  // 가리개. 화면보다 작은 그림을 늘려 그린다. 픽셀은 큰 점으로 남긴다
  function veil(id, W, H, px) {
    const q = px ? 1 / 5 : 1, w = Math.ceil(W * q), h = Math.ceil(H * q), c = el('canvas', { width: w, height: h }), g = c.getContext('2d'); g.lineCap = 'round';
    const V = KIND[id].veil; if (V) {
      const b = g.createLinearGradient(0, 0, w * .25, h); V.cols.forEach((x, i) => b.addColorStop(i / 2, x)); g.globalAlpha = V.paper ? .97 : .94; g.fillStyle = b; g.fillRect(0, 0, w, h);
      for (let i = 0; i < (V.paper ? 90 : 26); i++) { const y = R() * h, x = R() * w, L = (V.paper ? .02 + R() * .07 : .12 + R() * .3) * w, a = V.paper ? R() * TAU : 0; g.globalAlpha = V.paper ? .5 : .14 + R() * .14; g.strokeStyle = V.line[i % 3 ? 0 : 1]; g.lineWidth = px ? 1 : V.paper ? 1 : 2 + R() * 3; g.beginPath(); if (V.paper) { g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); } else { g.moveTo(x - L, y); g.quadraticCurveTo(x, y + (R() - .5) * h * .03, x + L, y); } g.stroke(); }
    } else if (id === 'ice') {
      const b = g.createLinearGradient(0, 0, w * .4, h); [['#dcecf5', 0], ['#b4d3e6', .5], ['#8fb8d6', 1]].forEach(([x, i]) => b.addColorStop(i, x)); g.globalAlpha = .97; g.fillStyle = b; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 34; i++) { const x = R() * w, y = R() * h, r = (.08 + R() * .2) * w, a = g.createRadialGradient(x, y, 0, x, y, r); a.addColorStop(0, `rgba(${i % 3 ? '255,255,255' : '84,140,184'},${i % 3 ? .3 : .22})`); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(x - r, y - r, r * 2, r * 2); }
      // 서리 깃: 가장자리에서 안으로 뻗는 줄기와 곁가지
      const fern = (x, y, a, L, z) => { if (L < 4 * q) return; let X = x, Y = y; const n = 9; g.lineWidth = Math.max(px ? 1 : .7, z); g.strokeStyle = `rgba(255,255,255,${.5 + .4 * R()})`; for (let i = 0; i < n; i++) { const X2 = X + Math.cos(a) * L / n, Y2 = Y + Math.sin(a) * L / n; g.beginPath(); g.moveTo(X, Y); g.lineTo(X2, Y2); g.stroke(); X = X2; Y = Y2; a += (R() - .5) * .16; if (z > .6) for (const s of [-1, 1]) fern(X, Y, a + s * 1.05, L * (.34 - i * .028), z * .5); } };
      for (let i = 0; i < 26; i++) { const e = i % 4, t = R(), x = e < 2 ? t * w : e === 2 ? 0 : w, y = e === 0 ? 0 : e === 1 ? h : t * h; fern(x, y, Math.atan2(h * .5 - y, w * .5 - x) + (R() - .5) * 1.1, w * (.3 + R() * .35), px ? 1 : 2.2); }
      g.strokeStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { let x = R() * w, y = R() * h, a = R() * TAU; g.lineWidth = px ? 1 : 1.4; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { a += (R() - .5) * .9; g.lineTo(x += Math.cos(a) * w * .08, y += Math.sin(a) * w * .08); } g.stroke(); }
    } else if (id === 'drop') {
      const b = g.createLinearGradient(0, 0, w * .3, h); [['#a9c6c8', 0], ['#7ea6ad', .45], ['#547f8b', 1]].forEach(([x, i]) => b.addColorStop(i, x)); g.globalAlpha = .95; g.fillStyle = b; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const y = R() * h, x = R() * w, L = (.12 + R() * .3) * w; g.globalAlpha = .16 + R() * .14; g.strokeStyle = i % 3 ? '#e9f6f6' : '#3f6b78'; g.lineWidth = px ? 1 : 2 + R() * 3; g.beginPath(); g.moveTo(x - L, y); g.quadraticCurveTo(x, y + (R() - .5) * h * .03, x + L, y); g.stroke(); }
    } else {
      const b = g.createLinearGradient(0, 0, 0, h); (id === 'moon' ? [['#2a3262', 0], ['#191f45', .45], ['#0b0e26', 1]] : [['#1b3346', 0], ['#10222f', .45], ['#081520', 1]]).forEach(([x, i]) => b.addColorStop(i, x)); g.globalAlpha = .9; g.fillStyle = b; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
      for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(120,170,190,.10)'; g.lineWidth = px ? 1 : 3; g.beginPath(); const y = h * (.1 + R() * .8), x = R() * w; g.ellipse(x, y, w * (.1 + R() * .2), w * .02, 0, 0, TAU); g.stroke(); }
      for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, x = (s < 0 ? 0 : w) - s * R() * R() * w * .3, L = h * (.25 + R() * .4), lean = -s * w * (.02 + R() * .08); g.fillStyle = ['#0b1c22', '#0e2529', '#132e2c'][i % 3]; const z = w * .012; g.beginPath(); g.moveTo(x - z, h); g.quadraticCurveTo(x - z * .6, h - L * .6, x + lean, h - L); g.quadraticCurveTo(x + z, h - L * .6, x + z, h); g.fill(); if (i % 5 === 0) { g.fillStyle = '#2a2320'; g.beginPath(); g.ellipse(x + lean * .9, h - L * .98, w * .011, w * .045, lean / L, 0, TAU); g.fill(); } }
    }
    const rubbed = (x, y, a, b, soft, all = 1) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = all; g.translate(x * q, y * q); g.scale(a * q, b * q); if (px) g.fillStyle = '#000'; else { const o = g.createRadialGradient(0, 0, 0, 0, 0, 1); o.addColorStop(0, '#000'); o.addColorStop(soft, 'rgba(0,0,0,.9)'); o.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = o; } g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
    return { wipe: (x, y, r) => rubbed(x, y, r, r, .55), hole: (x, y, a, b) => { if (a > 1 && b > 1) rubbed(x, y, a, b, .72, px ? 1 : .16); }, draw: t => { t.save(); t.imageSmoothingEnabled = !px; t.drawImage(c, 0, 0, W, H); t.restore(); } };
  }
  // 떠다니는 것: 얼음은 눈 결정, 반딧불은 연둣빛 불빛
  const motes = (id, n) => Array.from({ length: n }, () => ({ x: R(), y: R(), s: id === 'ice' ? 1.6 + R() * 3 : 1.4 + R() * 1.8, z: R() * 9, free: 1 }));
  function flake(g, x, y, r, a, px) { if (px) { const s = Math.max(2, Math.round(r / 2)); g.fillRect(x - s / 2, y - s * 1.5, s, s * 3); g.fillRect(x - s * 1.5, y - s / 2, s * 3, s); return; } g.lineWidth = Math.max(.8, r * .22); g.beginPath(); for (let i = 0; i < 3; i++) { const b = a + i * Math.PI / 3; g.moveTo(x - Math.cos(b) * r, y - Math.sin(b) * r); g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.stroke(); }
  const CREAM = ['#e8dcae', '#fff6d0', '#fffbe6'], GREEN = ['#b8f05a', '#eaff9a', '#efffb0'];
  function drip(g, x, y, r, a, px) { g.globalAlpha = a; g.fillStyle = 'rgba(226,250,252,.42)'; g.strokeStyle = '#f0feff'; g.lineWidth = Math.max(1, r * .3); if (px) { const s = Math.max(2, Math.round(r)); g.strokeRect(x - s, y - s, s * 2, s * 2); return; } g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); }
  function bug(g, x, y, r, a, px, C = GREEN) { g.globalAlpha = a * .28; g.fillStyle = C[0]; if (px) { g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); g.globalAlpha = a; g.fillStyle = C[1]; g.fillRect(x - r, y - r, r * 2, r * 2); return; } g.beginPath(); g.arc(x, y, r * 3.6, 0, TAU); g.fill(); g.globalAlpha = a; g.fillStyle = C[2]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function drift(g, dt, L, id, W, H, k, px) {
    g.save(); g.fillStyle = g.strokeStyle = '#ffffff'; const t = stage.t;
    for (let i = L.length; i--;) { const b = L[i]; if (!b.free) { b.life -= dt; b.vy += 260 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.life <= 0) { L.splice(i, 1); continue; } g.globalAlpha = b.life; g.fillRect(b.x, b.y, b.s, b.s); continue; }
      const M = KIND[id].mote; if (M) { M(g, b.x * W + Math.sin(t * .5 + b.z) * 12 * k, ((b.y + KIND[id].fall * t * .014 * (.6 + b.z / 9)) % 1 + 1) % 1 * H, b.s * 1.4 * k, .6, px, b.z, t); continue; }
      const y = (b.y + (id === 'ice' ? t * .018 : -t * .008) * (.6 + b.z / 9) + 9) % 1, x = b.x * W + Math.sin(t * .5 + b.z) * 12 * k; if (id === 'ice') { g.globalAlpha = .4 + .3 * Math.sin(t + b.z); flake(g, x, y * H, b.s * 1.5 * k, b.z + t * .3, px); } else if (id === 'drop') drip(g, x, y * H, b.s * 1.3 * k, .5, px); else bug(g, x, y * H, b.s * .7 * k, .25 + .25 * Math.sin(t * 1.3 + b.z), px, id === 'moon' ? CREAM : GREEN); } g.restore();
  }
  // 물 위를 나는 진짜 반딧불. 물속의 깜빡임과 박자가 다르다
  function sparks(g, W, H, k, px) { const t = stage.t; g.save(); for (let i = 0; i < 9; i++) bug(g, W * (.5 + .46 * Math.sin(t * .17 + i * 2.1)), H * (.2 + .13 * Math.sin(t * .23 + i * 1.7)), 2.2 * k, clamp(.5 + .6 * Math.sin(t * 1.9 + i * 1.3), 0, 1), px); g.restore(); }

  // ---------- 어항에 어리는 빛 ----------
  function aura(f) {
    if (!f || !KIND[f.myth]) return null; const P = Array.from({ length: 12 }, () => ({ a: R() * TAU, r: .4 + R() * .6, z: R() * 9, y: R() }));
    return (g, dt) => { const m = stage.me, w = stage.w * .36, h = stage.w * .25, px = View.style === 'px', k = (stage.u || stage.w) / 390, t = stage.t; g.save(); g.fillStyle = g.strokeStyle = '#ffffff';
      const K = KIND[f.myth]; if (K.mote) { for (const p of P) { p.y += dt * .13 * K.fall; if (p.y > 1 || p.y < 0) { p.y = p.y < 0 ? 1 : 0; p.a = R() * TAU; } K.mote(g, m.x + Math.cos(p.a) * w * p.r * 1.2 + Math.sin(t * 1.2 + p.z) * 6, m.y + (p.y * 2 - 1) * h, (1.7 + p.z * .2) * k, .85 * Math.sin(p.y * Math.PI), px, p.z, t); } g.restore(); return; }
      for (const p of P) { if (f.myth === 'ice') { p.y += dt * .12; if (p.y > 1) { p.y = 0; p.a = R() * TAU; } g.globalAlpha = .85 * Math.sin(p.y * Math.PI); flake(g, m.x + Math.cos(p.a) * w * p.r * 1.2 + Math.sin(t + p.z) * 5, m.y + (p.y * 2 - .9) * h, (2.6 + p.z * .22) * k, p.z + t * .4, px); }
        else if (f.myth === 'drop') { p.y -= dt * .16; if (p.y < 0) { p.y = 1; p.a = R() * TAU; } drip(g, m.x + Math.cos(p.a) * w * p.r * 1.2 + Math.sin(t * 1.6 + p.z) * 5, m.y + (p.y * 2 - 1) * h, (1.8 + p.z * .28) * k, .8 * Math.sin(p.y * Math.PI), px); }
        else { p.a += dt * .16; bug(g, m.x + Math.cos(p.a) * w * p.r * 1.25, m.y + Math.sin(p.a * 1.4 + p.z) * h * p.r * 1.2, 1.7 * k, .15 + .7 * Math.max(0, Math.sin(t * 1.25 + p.z)), px, f.myth === 'moon' ? CREAM : GREEN); } } g.restore(); };
  }

  // ---------- 도감 ----------
  // 진짜 품종과 야생 종의 칸이 끝난 뒤에 따로 둔다. 도장 수에는 넣지 않는다
  function shelf() {
    const d = (S().myth || {}).met || {}; return [el('h3', { class: 'part' }, '환상의 베타'), el('p', { class: 'muted' }, '물빛이 깊은 날에만 나타나는 신비한 아이들이에요.'), MythGarden.door(), el('div', { class: 'tiles c3 book' }, PART.map(([t, say, ok]) => { const L = IDS.filter(ok), have = L.filter(id => d[id]), id = have.at(-1) || L[0]; return Easy.tile(BookArt.stamp('myth:' + id, !have.length, t), t, () => part(t, say, L), { full: `${t}. ${have.length} / ${L.length}`, badge: have.length === L.length ? '✓' : `${have.length}/${L.length}` }); }))];
  }
  const late = id => /째 해부터/.test(KIND[id].hint), PART = [['모험에서 만나는 아이', '모험하다가 아주 가끔 만나요.', id => !KIND[id].way && !late(id)], ['둘째 해부터 모험에서', '둘째 해가 되면 모험하다가 가끔 만나요.', id => !KIND[id].way && late(id)], ['찾아오는 아이', '귀띔에 적힌 일을 마치면 며칠 안에 집 앞 물가로 찾아와요.', id => KIND[id].way]];
  function part(t, say, L) {
    const d = (S().myth || {}).met || {}, q = sheet(t, [el('p', { class: 'muted' }, say), el('div', { class: 'tiles c3 book' }, L.map(id => { const on = d[id], n = Genes.MYTH[id].name; return Easy.tile(BookArt.stamp('myth:' + id, !on, n), on ? n : KIND[id].hint, () => show(id), { full: on ? n : `아직 못 만난 환상의 베타. 귀띔: ${KIND[id].hint}`, dot: (S().myth || {}).call === id }); }))], { full: true, onclose: () => BookArt.watch(sheets.at(-1) ? sheets.at(-1).box : document.body) }); BookArt.watch(q.box);
  }
  function show(id) { const on = ((S().myth || {}).met || {})[id], n = Genes.MYTH[id].name, q = sheet(on ? n : '아직 못 만난 아이', [BookArt.stamp('myth:' + id, !on, n, 320, 240), on ? el('p', {}, KIND[id].text) : null, el('p', { class: on ? 'muted' : '' }, on ? `${on}일째에 처음 만났어요 · ${KIND[id].hint}` : KIND[id].way ? `귀띔 : ${KIND[id].hint}` : `귀띔 : ${KIND[id].hint}에서 아주 가끔 만나요`), on ? null : MythWay.gauge(id), on ? el('p', { class: 'muted' }, '모습이 언제나 같고, 새끼는 낳지 않아요.') : null], { onclose: () => BookArt.watch(sheets.at(-1) ? sheets.at(-1).box : document.body) }); BookArt.watch(q.box); }
  return { KIND, IDS, add, kit: {}, now, sign, rainy, due, start, aura, shelf, show, chance, back: f => KIND[f.myth].back };
})();
