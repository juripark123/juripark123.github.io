// 밀어서 꾸미기. 상하좌우로 밀면 타일이 모두 그쪽으로 미끄러지고, 같은 것 둘이 만나면 다음 단계가 된다: 조약돌에서 돌탑, 집, 성까지
// 단계마다 칠해진 넓이가 1.25배로 커지고, 타일은 밝은 크림에서 짙은 남색으로 진해진다(12-29 주리: 모양 크기가 확실히 티가 나야 한다). 그림은 art/flow/{wc,px}-slide.webp(합치기/조약돌에서성/bake4.py)
// S.tile = { p: 모은 꾸미기 조각, got: { 처음 만들어 장식을 받은 단계: 1 }, pick: 고르는 중인 셋 }
// S.slide = { t: [[칸, 줄, 단계]…], score, top, undo, day, base } 기록 도전에서 하던 판. base는 오늘 처음 열었을 때의 점수(오늘 몫은 오늘 늘린 점수로 센다)
const Slide = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', N = 4, MARK = { t: [450, 900], r: [1500, 4000] }, SPAN = 90, LOSE = 5, UNDO = 3, NEED = 12, GIFT = { 8: 'balloon', 10: 'carousel', 12: 'castle' };
  // 단계: 이름, 그림판의 자리 [x,y,w,h], 칠해진 넓이(점)
  const STEP = [['조약돌', [0, 828, 63, 35], 1628], ['돌 두 개', [300, 828, 90, 64], 4055], ['돌탑', [600, 828, 107, 119], 8143], ['초가집', [900, 828, 143, 152], 13711], ['작은 돌집', [0, 1128, 165, 151], 17697], ['이층집', [300, 1128, 290, 250], 54921], ['탑 있는 집', [600, 1128, 187, 228], 27939], ['풍차', [900, 1128, 179, 231], 20277], ['성문', [0, 1428, 290, 188], 43596], ['작은 성', [300, 1428, 290, 229], 41484], ['큰 성', [600, 1428, 290, 203], 33885], ['하얀 성', [900, 1428, 246, 290], 35713]], TOP = STEP.length, BOARD = [0, 1728, 778, 663], TH = 269 / 300, AREA = lv => .05 * 12 ** ((lv - 1) / 11);

  // ---------- 보상 ----------
  // 8, 10, 12단계를 처음 만들면 받는 장식. 사거나 만들 수 없다
  DECOR.push({ id: 'balloon', name: '꼬마 열기구', cat: 'deco', size: .5, use: 'around', price: null, craft: null, mood: ['light', 'warm'], text: '밀어서 꾸미기에서 8단계를 처음 만든 기념이에요.' },
    { id: 'carousel', name: '회전목마', cat: 'home', size: .54, use: 'around', price: null, craft: null, mood: ['light', 'warm'], text: '밀어서 꾸미기에서 10단계를 처음 만든 기념이에요.' },
    { id: 'castle', name: '하얀 성', cat: 'home', size: .64, use: 'gate', price: null, craft: null, mood: ['light', 'cool'], text: '밀어서 꾸미기에서 12단계를 처음 만든 기념이에요. 성문으로 베타가 드나들어요.' });
  { const A = {"wc": {"balloon": [0, 0, 245, 389, 74.3, 118, 14], "carousel": [252, 0, 278, 382, 81.5, 112, 14], "castle": [536, 0, 349, 411, 95.1, 112, 14]}, "px": {"balloon": [0, 0, 62, 98, 74.3, 118, 14], "carousel": [63, 0, 70, 96, 81.5, 112, 14], "castle": [134, 0, 88, 103, 95.1, 112, 14]}}; for (const st in A) Object.assign(DECOR_ART[st], A[st]); }
  const have = () => S().tile || { p: 0, got: {} }, bag = () => S().tile = have(), add = d => { bag().p += d; };
  // 새로 받을 장식의 이름들. 지금 판에 있는 가장 높은 단계까지
  function gifts(top) { const L = Object.keys(GIFT).filter(lv => lv <= top && !have().got[lv]); for (const lv of L) { bag().got[lv] = 1; S().decor[GIFT[lv]] = (S().decor[GIFT[lv]] || 0) + 1; } return L.map(lv => GIFT[lv]); }
  // 가게에 나온 수초, 돌, 장식에서 하나씩. 없는 것부터 고르고, 고를 때까지 바뀌지 않는다
  function offer() {
    const b = bag(); if (b.pick && b.pick.length) return b.pick; const own = id => S().decor[id] || 0, all = DECOR.filter(d => d.price > 0 && Stock.open(d)), out = [];
    for (const K of [['plant'], ['stone', 'wood'], ['home', 'deco']]) { const L = all.filter(d => K.includes(d.cat) && !out.includes(d.id)), P = L.filter(d => !own(d.id)), Q = P.length ? P : L; if (Q.length) out.push(Q[Math.random() * Q.length | 0].id); }
    return b.pick = out;
  }
  function choose(done) {
    if (have().p < NEED) return; const L = offer(); Core.save(); const p = sheet('하나 골라 받기', [el('div', { class: 'tiles c3' }, L.map(id => { const d = Core.decorOf(id); return Easy.tile(Easy.decor(id, 72), d.name, () => {
      const b = bag(); if (b.p < NEED || !b.pick) return; b.p -= NEED; b.pick = null; S().decor[id] = (S().decor[id] || 0) + 1; Core.save(); Sound.good(); p.close(); done && done(); sheet(d.name, [el('div', { class: 'tiles c3 mid' }, Easy.loot(Easy.decor(id, 84), d.name, '+1')), el('p', { class: 'center' }, '어항 꾸미기에서 놓을 수 있어요')], { tap: 1 }); }, { full: d.name + ' 받기' }); }))]); return p;
  }
  // 결과 창의 줄: 모은 조각. 다 모았으면 고르는 단추
  function row(say) {
    const box = el('div', { style: 'display:grid;gap:6px;justify-items:center' }), fill = () => { const n = have().p; box.replaceChildren(...[n >= NEED ? el('button', { class: 'btn', style: 'white-space:nowrap;min-height:44px;padding:0 22px', onclick: () => choose(fill) }, '조각으로 하나 고르기') : el('div', { class: 'pnear', style: 'width:100%;grid-template-columns:auto 1fr;align-items:center;gap:10px' }, el('span', {}, '모은 조각', el('b', {}, ` ${n} / ${NEED}`)), el('i', { class: 'pbar', style: 'width:100%' }, el('i', { style: `width:${Math.max(3, n / NEED * 100)}%` }))), say && innerHeight > 700 ? el('small', { class: 'muted' }, say) : null].filter(Boolean)); }; fill(); return box;
  }
  const prize = L => sheet(L.length > 1 ? '기념 장식을 받았어요' : `${josa(Core.decorOf(L[0]).name, '을', '를')} 받았어요`, [el('div', { class: 'tiles c3 mid' }, L.map((id, i) => Easy.loot(Easy.decor(id, 84), Core.decorOf(id).name, '+1', i))), el('p', { class: 'center' }, '처음 만든 기념이에요. 어항에 놓아 보세요')], { tap: 1 });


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
  const sheets = {}, small = new Map();
  function pic(st = View.style) { if (sheets[st]) return sheets[st]; const i = sheets[st] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); }; i.onerror = () => { i.bad = 1; Scenes.arrive(); setTimeout(() => delete sheets[st], 9000); }; i.src = `art/flow/${st}-slide.webp`; return i; }
  const cut = ([x, y, w, h]) => px() ? [x / 4, y / 4, Math.ceil(w / 4), Math.ceil(h / 4)] : [x, y, w, h];
  // 그림판의 한 조각. 수채화는 쓰는 크기로 한 번 줄여 두고 쓴다
  function put(g, R, x, y, w, h) {
    const im = pic(); if (!im.ok) { Scenes.miss++; return false; } const [a, b, c, d] = cut(R); if (px()) { g.imageSmoothingEnabled = w * Math.abs(g.getTransform().a) < c; g.drawImage(im, a, b, c, d, x, y, w, h); return true; }
    const m = g.getTransform(), q = Math.min(c, Math.max(8, Math.ceil(w * Math.hypot(m.a, m.b) / 12) * 12)), key = a + '|' + b + '|' + q; let s = small.get(key); if (!s) { s = document.createElement('canvas'); s.width = q; s.height = Math.round(q * d / c); const z = s.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(im, a, b, c, d, 0, 0, s.width, s.height); if (small.size > 90) small.delete(small.keys().next().value); small.set(key, s); }
    g.imageSmoothingEnabled = true; g.drawImage(s, x, y, w, h); return true;
  }
  // 타일 하나와 그 위의 물건. (x, y)는 타일의 아래 가운데, w는 타일의 폭, lag는 밀릴 때 물건이 기우는 만큼
  function tile(g, lv, x, y, w, lag = 0) {
    const [, R, a] = STEP[lv - 1], i = lv - 1, h = w * TH, k = Math.min(w * Math.sqrt(AREA(lv) / a), w * 1.22 / R[2], w * 1.2 / R[3]), iw = R[2] * k, ih = R[3] * k, by = y - h * .5 + Math.min(h * .36, ih * .5);
    g.fillStyle = px() ? 'rgba(24,44,60,.34)' : 'rgba(50,36,24,.3)'; g.beginPath(); px() ? g.rect(x - w * .46, y - h * .5, w, h * .55) : g.roundRect(x - w * .47, y - h * .5, w, h * .55, w * .1); g.fill(); put(g, [i % 4 * 304, (i >> 2) * 276, 300, 269], x - w / 2, y - h, w, h);
    g.fillStyle = 'rgba(30,24,40,.26)'; g.beginPath(); g.ellipse(x + w * .03, by - w * .03, iw * .48, w * .07, 0, 0, TAU); g.fill(); g.save(); g.translate(x, by); g.rotate(-lag * .12); put(g, R, -iw / 2, -ih, iw, ih); g.restore();
  }
  // 단계 숫자. 늘 타일의 왼쪽 아래, 뒤의 줄에 가리지 않는 자리
  function tag(g, lv, x, y, w) { const r = w * .165, a = x - w * .5 + r * 1.02, b = y - r * 1.12, d = lv > 9 ? r * .56 : 0; g.fillStyle = '#fffaf0'; g.strokeStyle = px() ? '#22303f' : '#4a3423'; g.lineWidth = Math.max(1.2, r * .13); g.beginPath(); px() ? g.rect(a - r, b - r, r * 2 + d, r * 2) : g.roundRect(a - r, b - r, r * 2 + d, r * 2, r); g.fill(); g.stroke(); g.fillStyle = '#3a2718'; g.font = `700 ${r * 1.6}px ${Juice.face()}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lv, a + d / 2, b + r * .1); g.textBaseline = 'alphabetic'; }
  // 꾸미기 조각: 빈 타일 하나
  const chip = (n = 40) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px;flex:none` }), g => { g.scale(2, 2); [[.36, .62, 4], [.64, .9, 9]].forEach(([x, y, i]) => put(g, [i % 4 * 304, (i >> 2) * 276, 300, 269], n * (x - .3), n * (y - .54), n * .6, n * .54)); });
  // 나무 정자 뒤의 바탕. 넓은 창에서는 거울처럼 이어 붙인다
  function hall(g, W, H) { const im = Across.image('aquahall'); g.fillStyle = '#e4eee4'; g.fillRect(0, 0, W, H); if (!im.ok) { Scenes.miss++; return false; } const w0 = im.naturalWidth, h0 = im.naturalHeight, k = W > H ? Math.max(H / h0, 560 / w0) : Math.max(W / w0, H / h0), w = w0 * k, h = h0 * k, n = Math.ceil((W / w - 1) / 2); g.imageSmoothingEnabled = !px(); for (let i = -n; i <= n; i++) { g.save(); g.translate(W / 2 + i * w, H - h); if (i & 1) g.scale(-1, 1); g.drawImage(im, -w / 2 - .5, 0, w + 1, h); g.restore(); } return true; }
  const back = () => { const paint = (g, W, H) => { if (!hall(g, W, H)) setTimeout(() => stage.paint === paint && stage.backdrop(), 250); }; return paint; };

  // 판의 네 귀퉁이 칸의 가운데(그림판의 나무판에서 잰 자리)
  const P = { x0: [199, 579], y0: 138, x3: [163, 612], y3: 485, w: 126 }, pop = u => u >= 1 ? 1 : 1 + Math.sin(u * Math.PI) * .2;

  // ---------- 놀이 ----------
  function play() {
    Home.arena(Home.cur(), .3); stage.hideMe = 1; Sound.ambient('play'); Play.round('slide'); stage.world(1, 1, back()); const won = [];
    const mode = Play.mode(), long = mode === 'r', M = MARK[mode], going = long && S().slide, LV = Play.level('slide', mode, going && (!going.L || going.L === ((Play.best('slide', mode) || {}).L || 1)) && Array.isArray(going.t) && going.t.length && !stuck(going.t.map(([c, r, lv]) => ({ c, r, lv })))), HD = Play.hard(LV), SP = Math.round(SPAN * (1 - .6 * HD)), BACK = Math.max(0, UNDO + 1 - LV), MORE = LV > 1 ? Math.max(3, 10 - LV) : 0, old = Play.best('slide', mode), W = stage.W, H = stage.H, calm = stage.calm; let L = [], score = 0, top = 1, undo = BACK, past = null, left = SP, begun = false, over = false, n = 0, from = null, nudge = [0, 0], tilt = [0, 0], tv = [0, 0], fest = 0, chain = 0, sure = 0, base = 0, seen = 2, moves = 0;
    const make = (c, r, lv, wait = 0) => L.push({ c, r, lv, x: c, y: r, age: -wait, pop: 1, lag: 0, lv0: 0, lagv: 0, ph: n++ * .9 }), drop = wait => { const F = room(L); if (F.length) { const [c, r] = F[Math.random() * F.length | 0]; make(c, r, Math.random() < .9 ? 1 : 2, wait); } };
    if (long) { const s = S(), b = s.slide, A = s.slides = s.slides || {}; if (b && b.L && b.L !== LV) { A[b.L] = b; delete s.slide; } if (!s.slide && A[LV]) s.slide = A[LV]; delete A[LV]; }
    const cells = () => L.filter(t => !t.into).map(t => [t.c, t.r, t.lv]), store = () => { if (long) S().slide = { t: cells(), score, top, undo, day: S().day, base, L: LV }; };
    function fresh() { L = []; score = 0; top = 1; seen = 2; undo = BACK; past = null; base = 0; drop(0); drop(.1); store(); }
    const kept = long && S().slide; if (kept && Array.isArray(kept.t) && kept.t.length && !stuck(kept.t.map(([c, r, lv]) => ({ c, r, lv })))) { kept.t.forEach(q => make(...q)); score = kept.score; top = Math.max(...kept.t.map(q => q[2])); seen = Math.max(2, top); undo = kept.undo; won.push(...gifts(top)); base = kept.day === S().day ? kept.base : score; store(); } else fresh();
    const quit = () => { if (over) return; if (!(score - (long ? base : 0))) { over = true; clean(); Core.save(); Home.enter(); if (won.length) prize(won); return; } finish(false); }, clean = () => { stage.on = {}; stage.hideMe = 0; stage.goal = null; };
    const hud = Play.hud(quit, null, old && old.best, { lv: LV, marks: M, ...(long ? { fill: 1 } : { clock: SP }), gain: { k: 'slide', at: [1, ...M], unit: '점', own: 1 } });
    const bars = () => { hud.set(score, long ? 1 - room(L).length / (N * N) : left / SP); hud.gain.set(score - base); }, bar = el('div', { class: 'ptools' }), back1 = el('button', { class: 'round', 'aria-label': '되돌리기', 'data-n': '되돌리기' }, icon('pback'), el('em', {}, undo)), again1 = el('button', { class: 'round', 'aria-label': '새 판', 'data-n': '새 판' }, pict('restart'));
    const tools = () => { back1.classList.toggle('off', !undo || !past); back1.querySelector('em').textContent = undo; };
    back1.onclick = () => { if (!undo || !past || over) return Sound.tap(); L = []; past.t.forEach(q => { make(...q); L[L.length - 1].age = 1; }); score = past.score; top = past.top; past = null; undo--; Sound.pop(); store(); bars(); tools(); };
    again1.onclick = () => { if (over) return; if (stage.t - sure > 3 || !sure) { sure = stage.t || .01; Sound.tap(); Juice.say('한 번 더 누르면 새 판', W / 2, H * .5, { z: 1.2, t: 2.2, up: 4 }); return; } sure = 0; if (score) Play.keep('slide', 'r', score, rank(score, M)); if (rank(score, M) > 2) { over = true; clean(); bar.remove(); delete S().slide; Core.save(); return play(); } fresh(); Sound.dash(); Core.save(); bars(); tools(); };
    bar.append(back1, ...(long ? [again1] : [])); $('#ui').append(bar); bars(); tools(); if (!score) Play.tip('slide', '밀어 보세요. 같은 것 둘이 만나면 다음 단계가 돼요', 'side'); const say1 = $('#ui .psay');

    function push(dx, dy) {
      if (over) return; const was = { t: cells(), score, top }; for (const t of L) if (!t.into) { t.x = t.c; t.y = t.r; } const lv0 = new Map(L.map(t => [t, t.lv])), o = shift(L, dx, dy);
      if (!o.moved) { nudge = [dx * .4, dy * .4]; Sound.tap(); return; } begun = true; if (say1) say1.remove(); past = was; nudge = [dx, dy]; score += o.pts; Sound.dash(); drop(calm ? 0 : .13); if (MORE && (moves + 1) % MORE === 0) drop(calm ? 0 : .2); let high = 0; for (const t of o.grown) { t.lv0 = lv0.get(t); t.pop = calm ? 1 : -.12; if (calm) t.lv0 = 0; high = Math.max(high, t.lv); }
      if (high) { chain++; const h = high, c = chain; setTimeout(() => { if (stage.on.slide) { Sound.bite(Math.min(9, h + Math.min(3, c - 1))); Sound.buzz(8 + h * 3); } }, calm ? 0 : 110); if (o.grown.length > 1) Juice.say(`한 번에 ${o.grown.length}쌍!`, W / 2, B.y - 6 * B.k, { c: '#ffe48a', z: 1.1, t: .8 }); } else chain = 0;
      top = Math.max(top, high); if (high > seen) { seen = high; fest = 1; Sound.good(); Juice.say(`${high}단계 ${STEP[high - 1][0]}!`, W / 2, B.say, { c: '#ffe48a', z: 1.25, t: 1.5, up: 8 }); if (high > 6) Juice.party(); const G = gifts(high); won.push(...G); if (G.length) Core.save(); if (G.length) setTimeout(() => { if (stage.on.slide) Juice.say(`${josa(Core.decorOf(G.at(-1)).name, '을', '를')} 받았어요!`, W / 2, B.say + 34, { c: '#fff', z: 1.15, t: 2, up: 6 }); }, 1100); }
      store(); bars(); tools(); if (++moves % 12 === 0 && long) Core.save();
      if (stuck(L)) { if (long) { over = true; for (const t of L) t.lag = .6; const good = old && score > old.best; Juice.end(good ? '새 기록!' : '판이 꽉 찼어요', () => { over = false; finish(true); }, { time: 1.6, good, go: step }); }
        else { left -= LOSE; Sound.no(); Sound.buzz(60); Juice.shake(.6); Juice.say(`꽉 찼어요! -${LOSE}초`, W / 2, B.y + B.h * .5, { c: '#ffc0ae', z: 1.3, t: 1.2 }); for (const t of L.filter(t => !t.into).sort((a, b) => a.lv - b.lv).slice(0, 5)) { const [x, y] = spot(t.c, t.r); Juice.burst(x, y, 5, { kind: 'dot', col: ['#fff', '#dff3f6'], v: 130 }); L.splice(L.indexOf(t), 1); } past = null; tools(); } }   /* 시간 안에: 낮은 타일 다섯을 치워 준다 */
    }

    // ---------- 자리 ----------
    const wide = Math.min(W, 520), stripW = wide - 20, stripY = (() => { const b = stage.box.getBoundingClientRect(), low = Math.max(...['.pmid', '.pleft'].map(q => $('#ui .phud ' + q)).filter(Boolean).map(e => e.getBoundingClientRect().bottom)); return Math.max(104, Math.round((low - b.top) * W / (b.width || W)) + 7); })(),   /* 폰 위쪽 여백만큼 내려온 별과 새 기록의 아래 */
      B = (() => { const foot = 88, up = stripY + 62, k = Math.min((wide - 8) / 778, (H - foot - up - 10) / 700), w = 778 * k, h = 663 * k, y = H - foot - h - Math.max(0, Math.min(20, (H - foot - up - h) * .1)), gap = y - up; return { k, w, h, x: (W - w) / 2, y, show: gap > 140 ? Math.min(230, gap - 8) : 0, say: gap > 140 ? up + 62 : y + 30 }; })();
    function spot(c, r) { const w0 = P.x0[1] - P.x0[0], w3 = P.x3[1] - P.x3[0], t = r / 3, s = t / w3 / ((1 - t) / w0 + t / w3), a = P.x0[0] + (P.x3[0] - P.x0[0]) * s, b = P.x0[1] + (P.x3[1] - P.x0[1]) * s; return [B.x + (a + (b - a) * c / 3) * B.k, B.y + (P.y0 + (P.y3 - P.y0) * s) * B.k, (b - a) / w0 * B.k]; }

    if (say1) say1.style.top = stripY + 64 + 'px';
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
        g.save(); strip(g); if (B.show) hero(g);
        g.translate(tilt[0] * 7, tilt[1] * 6); g.fillStyle = 'rgba(60,40,24,.28)'; g.beginPath(); g.ellipse(W / 2, B.y + B.h - 6, B.w * .5, 16 * B.k * 2, 0, 0, TAU); g.fill(); put(g, BOARD, B.x, B.y, B.w, B.h);
        const tags = []; for (const q of [...L].sort((a, b) => a.y - b.y || (a.into ? -1 : 0) - (b.into ? -1 : 0))) {
          if (q.age < 0) continue; const [x, y, s] = spot(q.x, q.y), born = calm ? 1 : Math.min(1, q.age / .18), z = (born < 1 ? .3 + .7 * Math.sin(born * 1.9) / Math.sin(1.9) : 1) * (q.pop >= 0 ? pop(q.pop) : 1), lv = q.lv0 || q.lv, w = 115 * s; g.save(); g.translate(x, y); g.scale(z, z); g.translate(0, w * TH / 2 + s); tile(g, lv, 0, 0, w, q.lag); g.restore(); tags.push([lv, x, y, z, w, s]);
        }
        for (const [lv, x, y, z, w, s] of tags) { g.save(); g.translate(x, y); g.scale(z, z); g.translate(0, w * TH / 2 + s); tag(g, lv, 0, 0, w); g.restore(); } g.restore();   /* 앞줄의 큰 건물이 뒷줄 숫자를 가리지 않게 맨 나중에 */
      } };
    // 자라는 차례. 아직 못 본 단계는 물음표
    function strip(g) {
      const x0 = (W - stripW) / 2, y = stripY, q = stripW / TOP, box = (x, y, w, h, r) => { g.beginPath(); px() ? g.rect(x, y, w, h) : g.roundRect(x, y, w, h, r); }; g.fillStyle = 'rgba(255,248,232,.92)'; g.strokeStyle = px() ? '#22303f' : '#8a6342'; g.lineWidth = px() ? 3 : 1.5; box(x0, y, stripW, 54, 12); g.fill(); g.stroke(); g.textAlign = 'center';
      STEP.forEach((s, i) => { const x = x0 + q * (i + .5); if (i === top - 1) { g.fillStyle = '#ffdf8a'; box(x - q / 2 + 1, y + 3, q - 2, 48, 8); g.fill(); } g.font = `700 14px ${Juice.face()}`; g.fillStyle = '#4a3423'; g.fillText(i + 1, x, y + 48); if (i < Math.max(top, 2)) tile(g, i + 1, x, y + 33, Math.min(30, q * .92)); else { g.fillStyle = '#9a7d62'; g.fillText('?', x, y + 28); } });
    }
    // 가장 높이 간 단계를 크게
    function hero(g) { const w = Math.min(B.show * .74, 190), x = W / 2, y = B.y + 8 * B.k, z = calm || !fest ? 1 : pop(Math.min(1, (1 - fest) * 3)), q = g.createRadialGradient(x, y - w * .5, w * .2, x, y - w * .5, w * 1.05); q.addColorStop(0, fest ? 'rgba(255,226,130,.95)' : 'rgba(255,250,232,.75)'); q.addColorStop(1, 'rgba(255,250,232,0)'); g.fillStyle = q; g.fillRect(x - w * 1.1, y - w * 1.6, w * 2.2, w * 2.2); g.save(); g.translate(x, y); g.scale(z, z); tile(g, top, 0, 0, w, tilt[0] * .4); tag(g, top, 0, 0, w); g.restore(); }

    // done: 판이 끝났다. 아니면 기록 도전에서 하던 판을 그대로 두고 나왔다
    function finish(done) {
      if (over) return; over = true; clean(); const s = S(), day = score - base, star = rank(score, M), best = Play.keep('slide', mode, score, star), high = Play.best('slide', mode).best; Play.pay('slide', rank(day, M)); Core.love(Home.cur(), 1); if (long) { base = score; done ? delete s.slide : s.slide = { t: cells(), score, top, undo, day: s.day, base: s.slide.base, L: LV }; } Core.save();
      const lv = Math.max(...L.filter(t => !t.into).map(t => t.lv)), c = Scenes.late(el('canvas', { width: 660, height: 400, style: 'width:100%;display:block' }), g => { g.save(); g.translate(0, -60); hall(g, 660, 640); g.restore(); const y = innerHeight < 780 ? 314 : 370, w = innerHeight < 780 ? 190 : 270; tile(g, lv, 330, y, w); tag(g, lv, 330, y, w); });
      Home.enter(); Play.result({ name: '밀어서 꾸미기', lv: LV, open: star > 2 && (done || !long), pic: c, star, big: score + '점', best, top: high + '점', goal: [score, M, '점', high], line: row(done || !long ? '' : star > 2 ? `하던 판을 마치면 레벨 ${LV + 1}` : '하던 판은 그대로 두었어요'), again: play }); if (won.length) prize(won);
    }
  }
  // 놀이 창 카드의 그림
  function thumb(g) { [[54, 118, 3, 90], [246, 118, 7, 90], [150, 178, 12, 104]].forEach(([x, y, lv, w]) => { tile(g, lv, x, y, w); tag(g, lv, x, y, w); }); }
  return { play, shift, room, stuck, tile, thumb, chip, add, gifts, offer, choose, NEED, GIFT, STEP, rank, MARK };
})();
