// 어항 밀기. 상하좌우로 밀면 어항이 모두 그쪽으로 미끄러지고, 같은 어항 둘이 만나면 다음 단계로 자란다: 알에서 은빛 베타까지 열두 단계
// 숫자 대신 어항의 크기와 단계 딱지로 크고 작음을 안다. 그림은 art/flow/{wc,px}-slide.webp(합치기/어항밀기/bake.py), 안의 베타는 유전자대로 그린 그림
// S.slide = { t: [[칸, 줄, 단계]…], score, top, undo, day, base } 기록 도전에서 하던 판. base는 오늘 처음 열었을 때의 점수(오늘 몫은 오늘 늘린 점수로 센다)
const Slide = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', N = 4, MARK = { t: [450, 900], r: [1500, 4000] }, SPAN = 90, LOSE = 5, UNDO = 3;
  // 단계: 이름, 그림판의 자리 [x,y,w,h], 안에 넣을 것, 가운데(어항 폭과 높이에 대한 비율), 길이(어항 폭에 대한 비율)
  const STEP = [
    ['알', [0, 0, 201, 135], ['egg'], .47, .33, .17], ['갓 깬 치어', [224, 0, 162, 204], ['fry'], .48, .58, .56], ['헤엄치는 치어', [448, 0, 160, 192], ['young'], .49, .47, .66], ['어린 베타', [672, 0, 190, 199], ['color:옐로', 'veil', 2], .5, .5, .68],
    ['노란 베타', [0, 264, 212, 216], ['color:옐로', 'veil', 3], .42, .46, .66], ['주황 베타', [224, 264, 211, 216], ['color:오렌지', 'plakat', 3], .42, .42, .66], ['청록 베타', [448, 264, 211, 216], ['color:터콰이즈', 'crown', 3], .42, .47, .66], ['빨간 베타', [672, 264, 211, 216], ['color:레드', 'rose', 3], .42, .45, .62],
    ['보라 베타', [0, 528, 210, 216], ['color:바이올렛', 'half', 3], .42, .43, .62], ['파란 베타', [224, 528, 210, 216], ['color:로얄블루', 'half', 3], .42, .53, .62], ['꽃무늬 베타', [448, 528, 214, 225], ['pat:koi', 'half', 3], .39, .5, .6], ['은빛 베타', [672, 528, 220, 245], ['color:플래티넘', 'rose', 3], .38, .54, .6]], TOP = STEP.length, BOARD = [0, 792, 778, 663];

  // ---------- 규칙 (화면 없이도 돈다. test/slide.test.js) ----------
  // L: [{ c, r, lv }…]. 한 번 밀기. 합쳐져 사라지는 것은 into에 합쳐진 어항을 적는다. 한 어항은 한 번에 한 번만 합쳐진다
  function shift(L, dx, dy) {
    const at = (c, r) => L.find(t => !t.into && t.c === c && t.r === r), one = [0, 1, 2, 3], C = dx > 0 ? [...one].reverse() : one, R = dy > 0 ? [...one].reverse() : one, grown = []; let moved = false, pts = 0;
    for (const r of R) for (const c of C) {
      const t = at(c, r); if (!t) continue; let a = c, b = r;
      for (;;) { const x = a + dx, y = b + dy; if (x < 0 || y < 0 || x >= N || y >= N) break; const o = at(x, y); if (!o) { a = x; b = y; continue; } if (o.lv === t.lv && t.lv < TOP && !grown.includes(o)) { t.into = o; a = x; b = y; o.lv++; grown.push(o); pts += 2 ** o.lv; } break; }
      if (a !== c || b !== r) { t.c = a; t.r = b; moved = true; }
    }
    return { moved, grown, pts };
  }
  const room = L => { const o = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!L.some(t => !t.into && t.c === c && t.r === r)) o.push([c, r]); return o; }, stuck = L => { const A = L.filter(t => !t.into); return A.length >= N * N && !A.some(t => t.lv < TOP && A.some(o => o.lv === t.lv && Math.abs(o.c - t.c) + Math.abs(o.r - t.r) === 1)); };
  const rank = (p, M) => p >= M[1] ? 3 : p >= M[0] ? 2 : 1;

  // ---------- 그림 ----------
  const sheets = {}, small = new Map(), kids = {};
  function pic(st = View.style) { if (sheets[st]) return sheets[st]; const i = sheets[st] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); }; i.onerror = () => { i.bad = 1; Scenes.arrive(); setTimeout(() => delete sheets[st], 9000); }; i.src = `art/flow/${st}-slide.webp`; return i; }
  const cut = ([x, y, w, h]) => px() ? [x / 4, y / 4, Math.ceil(w / 4), Math.ceil(h / 4)] : [x, y, w, h];
  // 그림판의 한 조각. 수채화는 쓰는 크기로 한 번 줄여 두고 쓴다
  function put(g, R, x, y, w, h) {
    const im = pic(); if (!im.ok) { Scenes.miss++; return false; } const [a, b, c, d] = cut(R); if (px()) { g.imageSmoothingEnabled = w * Math.abs(g.getTransform().a) < c; g.drawImage(im, a, b, c, d, x, y, w, h); return true; }
    const m = g.getTransform(), q = Math.min(c, Math.max(8, Math.ceil(w * Math.hypot(m.a, m.b) / 12) * 12)), key = a + '|' + b + '|' + q; let s = small.get(key); if (!s) { s = document.createElement('canvas'); s.width = q; s.height = Math.round(q * d / c); const z = s.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(im, a, b, c, d, 0, 0, s.width, s.height); if (small.size > 90) small.delete(small.keys().next().value); small.set(key, s); }
    g.imageSmoothingEnabled = true; g.drawImage(s, x, y, w, h); return true;
  }
  // 단계의 베타. 늘 같은 아이이고, 물고기만 남게 둘레의 빈 곳을 잘라 둔다
  function kid(lv) {
    const st = View.style, o = kids[st] = kids[st] || {}; if (o[lv]) return o[lv]; const [key, tail, stage] = STEP[lv - 1][2], s = Core.ALL_STAMPS.find(s => s.key === key) || Core.ALL_STAMPS.find(s => s.key.startsWith('color:')), f = BookArt.sample(s.key), c = View.snap({ ...f, id: 'slide:' + lv, g: { ...f.g, tail: [tail, tail] } }, 150, 112, { stage, flare: stage < 3 ? .4 : 1, room: true }); if (c.lost) return null;
    const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let l = w, r = 0, t = h, b = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 24) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } if (r <= l) return null;
    const z = document.createElement('canvas'); z.width = r - l + 2; z.height = b - t + 2; z.getContext('2d').drawImage(c, -l, -t); return o[lv] = z;
  }
  // 합쳐지는 순간 멈칫하지 않게 하나씩 미리 그려 둔다
  const warm = () => { for (let i = 4; i <= TOP; i++) setTimeout(() => { try { kid(i); } catch (e) {} }, 60 + i * 110); };
  // 세로로 잘라 꼬리로 갈수록 크게 물결친다
  function swim(g, c, x, y, len, t, amp, m) { const w = c.width, h = c.height, k = len / w; g.imageSmoothingEnabled = !px() || Math.abs(g.getTransform().a) * len < w; for (let i = 0; i < m; i++) { const u = 1 - (i + .5) / m, q = w / m; g.drawImage(c, i * q, 0, Math.min(q + .6, w - i * q), h, x - len / 2 + i * q * k, y - h * k / 2 + Math.sin(t * 5 - u * 2.4) * amp * len * u ** 1.6, (q + .6) * k, h * k); } }
  // 어항 하나. (x, y)는 바닥 가운데, w는 네모 어항의 폭, lag는 밀릴 때 베타가 뒤처지는 만큼
  function tank(g, lv, x, y, w, t = 1, lag = 0, m = 8) {
    const [, R, [who], fx, fy, fl] = STEP[lv - 1], k = w / 212, tw = R[2] * k, th = R[3] * k, l = x - tw / 2, T = y - th; g.fillStyle = px() ? 'rgba(24,44,60,.34)' : 'rgba(38,66,66,.28)'; g.beginPath(); g.ellipse(x + w * .05, y - w * .06, tw * .5, w * .13, 0, 0, TAU); g.fill(); put(g, R, l, T, tw, th);
    const cx = l + tw * fx + Math.sin(t * .8 + lv) * w * .025 - lag * w * .14, cy = T + th * fy + Math.sin(t * 1.3 + lv * 2) * w * .018, amp = .03 + Math.min(.05, Math.abs(lag) * .12);
    if (who === 'egg') { for (const [a, b] of [[-.13, .02], [.02, -.05], [.13, .03], [-.02, .08]]) { g.save(); g.translate(cx + a * w, cy + b * w); Pics.draw(g, 'egg', w * .18); g.restore(); } return; }
    if (lv < 4) { g.save(); g.translate(cx, cy); Pics.wave(g, who, fl * tw, t * 5 + lv * 1.7, amp * 1.4, m); g.restore(); return; } const c = kid(lv); if (c) swim(g, c, cx, cy, fl * tw, t + lv * 1.7, amp, m);
  }
  const grow = lv => .5 + .52 * (lv - 1) / (TOP - 1);   // 단계가 오를수록 커진다: 알은 가장 큰 어항의 절반
  // 단계 딱지. 넷씩 색이 바뀐다: 크림, 청록, 금
  function badge(g, lv, x, y, r) { const i = (lv - 1) >> 2; g.fillStyle = ['#fff8e8', '#1f7f7a', '#f6c445'][i]; g.strokeStyle = ['#8a6342', '#fff8e8', '#6d4312'][i]; g.lineWidth = Math.max(1.2, r * .13); g.beginPath(); px() ? g.rect(x - r, y - r * .92, r * 2, r * 1.84) : g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = ['#4a3423', '#fff', '#4a2c0a'][i]; g.font = `700 ${r * 1.3}px ${Juice.face()}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lv, x, y + r * .06); g.textBaseline = 'alphabetic'; }
  const tag = (g, lv, x, y, w, r) => { const R = STEP[lv - 1][1]; badge(g, lv, x + R[2] / 212 * w * .43, y - R[3] / 212 * w + (lv > 1 ? r * .3 : 0), r); };
  // 나무 정자 뒤의 바탕. 넓은 창에서는 거울처럼 이어 붙인다
  function hall(g, W, H) { const im = Across.image('aquahall'); g.fillStyle = '#e4eee4'; g.fillRect(0, 0, W, H); if (!im.ok) { Scenes.miss++; return false; } const w0 = im.naturalWidth, h0 = im.naturalHeight, k = W > H ? Math.max(H / h0, 560 / w0) : Math.max(W / w0, H / h0), w = w0 * k, h = h0 * k, n = Math.ceil((W / w - 1) / 2); g.imageSmoothingEnabled = !px(); for (let i = -n; i <= n; i++) { g.save(); g.translate(W / 2 + i * w, H - h); if (i & 1) g.scale(-1, 1); g.drawImage(im, -w / 2 - .5, 0, w + 1, h); g.restore(); } return true; }
  const back = () => { const paint = (g, W, H) => { if (!hall(g, W, H)) setTimeout(() => stage.paint === paint && stage.backdrop(), 250); }; return paint; };

  // 판의 네 귀퉁이 칸의 가운데(그림판의 나무판에서 잰 자리)
  const P = { x0: [199, 579], y0: 138, x3: [163, 612], y3: 485, w: 126 }, pop = u => u >= 1 ? 1 : 1 + Math.sin(u * Math.PI) * .2;

  // ---------- 놀이 ----------
  function play() {
    Home.arena(Home.cur(), .3); stage.hideMe = 1; Sound.ambient('play'); Play.round('slide'); stage.world(1, 1, back()); warm();
    const mode = Play.mode(), long = mode === 'r', M = MARK[mode], old = Play.best('slide', mode), W = stage.W, H = stage.H, calm = stage.calm; let L = [], score = 0, top = 1, undo = UNDO, past = null, left = SPAN, begun = false, over = false, n = 0, from = null, nudge = [0, 0], tilt = [0, 0], tv = [0, 0], fest = 0, chain = 0, sure = 0, base = 0, seen = 2, moves = 0;
    const make = (c, r, lv, wait = 0) => L.push({ c, r, lv, x: c, y: r, age: -wait, pop: 1, lag: 0, lv0: 0, lagv: 0, ph: n++ * .9 }), drop = wait => { const F = room(L); if (F.length) { const [c, r] = F[Math.random() * F.length | 0]; make(c, r, Math.random() < .9 ? 1 : 2, wait); } };
    const cells = () => L.filter(t => !t.into).map(t => [t.c, t.r, t.lv]), store = () => { if (long) S().slide = { t: cells(), score, top, undo, day: S().day, base }; };
    function fresh() { L = []; score = 0; top = 1; seen = 2; undo = UNDO; past = null; base = 0; drop(0); drop(.1); store(); }
    const kept = long && S().slide; if (kept && Array.isArray(kept.t) && kept.t.length && !stuck(kept.t.map(([c, r, lv]) => ({ c, r, lv })))) { kept.t.forEach(q => make(...q)); score = kept.score; top = Math.max(...kept.t.map(q => q[2])); seen = Math.max(2, top); undo = kept.undo; base = kept.day === S().day ? kept.base : score; store(); } else fresh();
    const quit = () => { if (over) return; if (!(score - (long ? base : 0))) { over = true; clean(); Core.save(); Home.enter(); return; } finish(false); }, clean = () => { stage.on = {}; stage.hideMe = 0; stage.goal = null; };
    const hud = Play.hud(quit, null, old && old.best, { marks: M, ...(long ? { fill: 1 } : { clock: SPAN }), gain: { k: 'slide', at: [1, ...M], unit: '점', own: 1 } });
    const bars = () => { hud.set(score, long ? 1 - room(L).length / (N * N) : left / SPAN); hud.gain.set(score - base); }, bar = el('div', { class: 'ptools' }), back1 = el('button', { class: 'round', 'aria-label': '되돌리기', 'data-n': '되돌리기' }, icon('pback'), el('em', {}, undo)), again1 = el('button', { class: 'round', 'aria-label': '새 판', 'data-n': '새 판' }, pict('restart'));
    const tools = () => { back1.classList.toggle('off', !undo || !past); back1.querySelector('em').textContent = undo; };
    back1.onclick = () => { if (!undo || !past || over) return Sound.tap(); L = []; past.t.forEach(q => { make(...q); L[L.length - 1].age = 1; }); score = past.score; top = past.top; past = null; undo--; Sound.pop(); store(); bars(); tools(); };
    again1.onclick = () => { if (over) return; if (stage.t - sure > 3 || !sure) { sure = stage.t || .01; Sound.tap(); Juice.say('한 번 더 누르면 새 판', W / 2, H * .5, { z: 1.2, t: 2.2, up: 4 }); return; } sure = 0; if (score) Play.keep('slide', 'r', score, rank(score, M)); fresh(); Sound.dash(); Core.save(); bars(); tools(); };
    bar.append(back1, ...(long ? [again1] : [])); $('#ui').append(bar); bars(); tools(); if (!score) Play.tip('slide', '밀어 보세요. 같은 어항 둘이 만나면 자라요', 'side'); const say1 = $('#ui .psay'); if (say1) say1.style.top = '168px';

    function push(dx, dy) {
      if (over) return; const was = { t: cells(), score, top }; for (const t of L) if (!t.into) { t.x = t.c; t.y = t.r; } const lv0 = new Map(L.map(t => [t, t.lv])), o = shift(L, dx, dy);
      if (!o.moved) { nudge = [dx * .4, dy * .4]; Sound.tap(); return; } begun = true; if (say1) say1.remove(); past = was; nudge = [dx, dy]; score += o.pts; Sound.dash(); drop(calm ? 0 : .13); let high = 0; for (const t of o.grown) { t.lv0 = lv0.get(t); t.pop = calm ? 1 : -.12; if (calm) t.lv0 = 0; high = Math.max(high, t.lv); }
      if (high) { chain++; const h = high, c = chain; setTimeout(() => { if (stage.on.slide) { Sound.bite(Math.min(9, h + Math.min(3, c - 1))); Sound.buzz(8 + h * 3); } }, calm ? 0 : 110); if (o.grown.length > 1) Juice.say(`한 번에 ${o.grown.length}쌍!`, W / 2, B.y - 6 * B.k, { c: '#ffe48a', z: 1.1, t: .8 }); } else chain = 0;
      top = Math.max(top, high); if (high > seen) { seen = high; fest = 1; Sound.good(); Juice.say(`${high}단계 ${STEP[high - 1][0]}!`, W / 2, B.say, { c: '#ffe48a', z: 1.25, t: 1.5, up: 8 }); if (high > 6) Juice.party(); }
      store(); bars(); tools(); if (++moves % 12 === 0 && long) Core.save();
      if (stuck(L)) { if (long) { over = true; for (const t of L) t.lag = .6; const good = old && score > old.best; Juice.end(good ? '새 기록!' : '판이 꽉 찼어요', () => { over = false; finish(true); }, { time: 1.6, good, go: step }); }
        else { left -= LOSE; Sound.no(); Sound.buzz(60); Juice.shake(.6); Juice.say(`꽉 찼어요! -${LOSE}초`, W / 2, B.y + B.h * .5, { c: '#ffc0ae', z: 1.3, t: 1.2 }); for (const t of L.filter(t => !t.into).sort((a, b) => a.lv - b.lv).slice(0, 5)) { const [x, y] = spot(t.c, t.r); Juice.burst(x, y, 5, { kind: 'dot', col: ['#fff', '#dff3f6'], v: 130 }); L.splice(L.indexOf(t), 1); } past = null; tools(); } }   /* 시간 안에: 작은 어항 다섯을 치워 준다 */
    }

    // ---------- 자리 ----------
    const wide = Math.min(W, 520), stripW = wide - 20, stripY = 104, B = (() => { const foot = 88, up = stripY + 62, k = Math.min((wide - 8) / 778, (H - foot - up - 10) / 700), w = 778 * k, h = 663 * k, y = H - foot - h - Math.max(0, Math.min(20, (H - foot - up - h) * .1)), gap = y - up; return { k, w, h, x: (W - w) / 2, y, show: gap > 140 ? Math.min(230, gap - 8) : 0, say: gap > 140 ? up + 62 : y + 30 }; })();
    function spot(c, r) { const w0 = P.x0[1] - P.x0[0], w3 = P.x3[1] - P.x3[0], t = r / 3, s = t / w3 / ((1 - t) / w0 + t / w3), a = P.x0[0] + (P.x3[0] - P.x0[0]) * s, b = P.x0[1] + (P.x3[1] - P.x0[1]) * s; return [B.x + (a + (b - a) * c / 3) * B.k, B.y + (P.y0 + (P.y3 - P.y0) * s) * B.k, (b - a) / w0 * B.k]; }

    function step(dt) {
      for (const i of [0, 1]) { tv[i] += ((nudge[i] - tilt[i]) * 420 - tv[i] * 26) * dt; tilt[i] += tv[i] * dt; nudge[i] *= Math.exp(-14 * dt); } fest = Math.max(0, fest - dt / 1.5);
      for (const q of L) {
        q.age += dt; const a = q.c - q.x, b = q.r - q.y, go = calm ? 1 : 1 - Math.exp(-24 * dt); q.x += a * go; q.y += b * go; if (Math.abs(a) + Math.abs(b) < .01) { q.x = q.c; q.y = q.r; } const v = a * go / (dt || .016) / 14; q.lagv += ((v - q.lag) * 160 - q.lagv * 9) * dt; q.lag = Math.max(-1, Math.min(1, q.lag + q.lagv * dt));
        if (q.pop < 1) { const was = q.pop; q.pop += dt / .24; if (was < 0 && q.pop >= 0) { q.lv0 = 0; const [x, y, s] = spot(q.c, q.r); Juice.burst(x, y - 20 * s, 4 + (q.lv >> 1), { kind: 'dot', col: ['#fff', '#e9fbfc', '#ffe9a6'], v: 90 + q.lv * 8, r: 6, life: .5 }); if (q.lv > 5) Juice.ring(x, y, 34 + q.lv * 4); } }
      }
      L = L.filter(q => !(q.into && (Math.abs(q.c - q.x) + Math.abs(q.r - q.y) < .12 || !q.into.lv0)));
    }
    stage.bits = []; stage.on = { slide: 1, dry: 1, idle: false, tap: () => true, push, get board() { return cells(); }, get score() { return score; }, get left() { return left; }, get over() { return over; },
      down: (x, y) => { from = [x, y]; return true; }, drop: () => from = null, drag: (x, y) => { if (!from) return; const a = x - from[0], b = y - from[1]; if (Math.max(Math.abs(a), Math.abs(b)) < 24) return; from = null; Math.abs(a) > Math.abs(b) ? push(Math.sign(a), 0) : push(0, Math.sign(b)); },
      tick: dt => { step(Math.min(dt, .034)); if (over || long || !begun) return; left -= dt; bars(); if (left <= 0) { over = true; const good = old && score > old.best; Juice.end(good ? '새 기록!' : '끝!', () => { over = false; finish(true); }, { time: 1, good, go: step }); } },
      draw: g => {
        const t = calm ? 1 : stage.t; g.save(); strip(g); if (B.show) hero(g, t);
        g.translate(tilt[0] * 7, tilt[1] * 6); g.fillStyle = 'rgba(60,40,24,.28)'; g.beginPath(); g.ellipse(W / 2, B.y + B.h - 6, B.w * .5, 16 * B.k * 2, 0, 0, TAU); g.fill(); put(g, BOARD, B.x, B.y, B.w, B.h);
        for (const q of [...L].sort((a, b) => a.y - b.y || (a.into ? -1 : 0) - (b.into ? -1 : 0))) {
          if (q.age < 0) continue; const [x, y, s] = spot(q.x, q.y), born = calm ? 1 : Math.min(1, q.age / .18), z = (born < 1 ? .3 + .7 * Math.sin(born * 1.9) / Math.sin(1.9) : 1) * (q.pop >= 0 ? pop(q.pop) : 1), lv = q.lv0 || q.lv, k = grow(lv), w = P.w * s * k; g.save(); g.translate(x, y + (12 + 34 * k) * s); g.scale(z, z); g.rotate(Math.max(-.06, Math.min(.06, -q.lag * .1))); tank(g, lv, 0, 0, w, t + q.ph, q.lag); tag(g, lv, 0, 0, w, (px() ? 20 : 17) * s); g.restore();
        } g.restore();
      } };
    // 자라는 차례. 아직 못 본 단계는 물음표
    function strip(g) {
      const x0 = (W - stripW) / 2, y = stripY, q = stripW / TOP, box = (x, y, w, h, r) => { g.beginPath(); px() ? g.rect(x, y, w, h) : g.roundRect(x, y, w, h, r); }; g.fillStyle = 'rgba(255,248,232,.92)'; g.strokeStyle = px() ? '#22303f' : '#8a6342'; g.lineWidth = px() ? 3 : 1.5; box(x0, y, stripW, 54, 12); g.fill(); g.stroke(); g.textAlign = 'center';
      STEP.forEach((s, i) => { const x = x0 + q * (i + .5); if (i === top - 1) { g.fillStyle = '#ffdf8a'; box(x - q / 2 + 1, y + 3, q - 2, 48, 8); g.fill(); } g.font = `700 14px ${Juice.face()}`; g.fillStyle = '#4a3423'; g.fillText(i + 1, x, y + 48); if (i < Math.max(top, 2)) tank(g, i + 1, x, y + 34, q * .92 * grow(i + 1), 1, 0, 1); else { g.fillStyle = '#9a7d62'; g.fillText('?', x, y + 28); } });
    }
    // 가장 많이 자란 아이를 크게
    function hero(g, t) { const w = B.show * .84 * (.55 + .45 * (top - 1) / (TOP - 1)), x = W / 2, y = B.y + 13 * B.k, z = calm || !fest ? 1 : pop(Math.min(1, (1 - fest) * 3)), q = g.createRadialGradient(x, y - w * .5, w * .2, x, y - w * .5, w * 1.05); q.addColorStop(0, fest ? 'rgba(255,226,130,.95)' : 'rgba(255,250,232,.75)'); q.addColorStop(1, 'rgba(255,250,232,0)'); g.fillStyle = q; g.fillRect(x - w * 1.1, y - w * 1.6, w * 2.2, w * 2.2); g.save(); g.translate(x, y); g.scale(z, z); tank(g, top, 0, 0, w, t, tilt[0] * .6, 14); tag(g, top, 0, 0, w, 19); g.restore(); }

    // done: 판이 끝났다. 아니면 기록 도전에서 하던 판을 그대로 두고 나왔다
    function finish(done) {
      if (over) return; over = true; clean(); const s = S(), day = score - base, star = rank(score, M), best = Play.keep('slide', mode, score, star), high = Play.best('slide', mode).best; Play.pay('slide', rank(day, M)); Core.love(Home.cur(), 1); if (long) { base = score; done ? delete s.slide : s.slide = { t: cells(), score, top, undo, day: s.day, base: s.slide.base }; } Core.save();
      const lv = Math.max(...L.filter(t => !t.into).map(t => t.lv)), c = Scenes.late(el('canvas', { width: 660, height: 400, style: 'width:100%;display:block' }), g => { g.save(); g.translate(0, -60); hall(g, 660, 640); g.restore(); tank(g, lv, 330, 372, 270, 1.2, 0, 14); tag(g, lv, 330, 372, 270, 30); });
      Home.enter(); Play.result({ name: '어항 밀기', pic: c, star, big: score + '점', best, top: high + '점', goal: [score, M, '점', high], line: el('p', { style: 'text-align:center' }, done || !long ? `가장 많이 자란 아이는 ${lv}단계 ${STEP[lv - 1][0]}` : '하던 판은 그대로 두었어요'), again: play });
    }
  }
  // 놀이 창 카드의 그림
  function thumb(g) { [[78, 150, 6, 1.0], [226, 152, 7, 1.0], [152, 178, 12, 1.12]].forEach(([x, y, lv, z]) => { tank(g, lv, x, y, 112 * z, 1); tag(g, lv, x, y, 112 * z, 15); }); }
  return { play, shift, room, stuck, tank, thumb, STEP, rank, MARK };
})();
