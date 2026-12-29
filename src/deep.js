// 깊은 물길: 이어진 옛 수로를 한 칸씩 내려가는 놀이. 바로 아래 세 칸 가운데 하나를 톡 누르면 베타가 헤엄쳐 간다. 시간에 쫓기지 않고, 숨이 다하면 끝
// 베타는 물 위의 공기를 입으로 마시는 물고기라, 돌 틈에 고인 공기를 찾아 숨을 이어 간다. 가물치와 물풀, 새우도 실제 물가에 함께 사는 것들이다
// S.canal = { best: 가장 깊은 칸, n: 한 판 수, day: 날, got: 그날 받은 걸음 수, rel: { 옛 물건: 찾은 날 }, top: [{ n, f: 베타 번호, who: 이름 }, …], all: 다 모은 날 }. 없어도 열린다
const Deep = (() => {
  // ---------- 규칙 (화면 없이도 돈다. test/deep.test.js, 합치기/깊은물길/sim.js) ----------
  // 칸: '' 빈 물, r 돌(못 감), a 공기(숨이 가득), f 새우(숨 +2), w 물풀(숨이 안 줄고 가물치가 못 봄), p 빛 구슬(셋이면 빛 하나), v 물살(두 칸 더 내려감), c 돌 상자
  const N = 4, FULL = 10, BITE = 3, ORB = 3, LAMPS = 3, CHEST = 8, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const PERK = { calm: { air: 1, text: '숨이 한 칸 더 길어요' }, curious: { see: 1, text: '한 칸 더 멀리 봐요' }, shy: { weed: 1, text: '물풀에서 숨 +1' }, brave: { lamp: 1, text: '빛 하나로 시작해요' }, glut: { food: 1, text: '새우를 먹으면 숨 +3' } };
  // 옛 물건과 나오기 시작하는 깊이. 그림은 모두 있던 것
  const RELIC = [['gourd', '조롱박', 8], ['clayboat', '흙배', 8], ['urn', '이끼 항아리', 10], ['wheel', '나무 바퀴', 14], ['valve', '녹슨 꼭지', 18], ['lantern2', '놋쇠 등', 22], ['hoop', '금빛 고리', 26], ['stonepost', '덩굴 기둥', 30], ['plinth', '무늬 돌', 36], ['stonelamp', '이끼 돌등', 42], ['fount', '물고기 분수', 50], ['stonefish', '돌 베타', 56]];
  const gap = r => 5 + r / 9, snaky = r => r < 6 ? 0 : Math.min(.62, .2 + r * .009), stony = r => Math.min(.62, .3 + r * .006), shrimpy = r => Math.max(.05, .17 - r * .0025);
  function game({ temper, found = {}, rnd = Math.random } = {}) {
    const k = PERK[temper] || {}, q = { r: 0, c: 1, full: FULL + (k.air || 0), orb: 0, lamp: k.lamp || 0, over: false, rows: [], relic: null, see: 3 + (k.see || 0), scared: 0, chests: 0, turn: 0 }; q.breath = q.full;
    let air = 4, chest = CHEST, last = 0; const pick = n => rnd() * n | 0;
    function make() {
      const r = q.rows.length, L = Array(N).fill(''), row = { L, snake: null }; if (r < 2) { if (r) L[pick(N)] = 'p'; q.rows.push(row); return; }
      const isAir = r === Math.round(air); if (isAir) { let c = pick(N); if (r > 8 && Math.abs(c - last) < 2) c = pick(N); last = c; L[c] = 'a'; air += gap(r) + rnd() * 1.2 - .4; } const free = () => { const F = L.map((v, i) => v ? -1 : i).filter(i => i >= 0); return F[pick(F.length)]; };
      if (r === chest) { L[free()] = 'c'; chest += 8 + pick(4); }
      if (rnd() < snaky(r)) row.snake = { c: pick(N), dir: rnd() < .5 ? -1 : 1 }; else if (rnd() < stony(r)) { L[free()] = 'r'; if (rnd() < stony(r)) { const c = L.indexOf('r'), far = L.map((v, i) => v || Math.floor(i / 2) === Math.floor(c / 2) ? -1 : i).filter(i => i >= 0); if (far.length) L[far[pick(far.length)]] = 'r'; } }   // 왼쪽 둘이나 오른쪽 둘이 함께 막히지 않아 늘 갈 길이 있다
      for (const [v, p] of [['p', .62], ['f', shrimpy(r)], ['w', Math.max(.08, .18 - r * .0015)], ['v', r > 9 ? .13 : 0]]) if (L.includes('') && rnd() < p) L[free()] = v;
      for (let j = 1; j < 3; j++) { const up = q.rows[r - j]; up && up.L.forEach((v, c) => { if (v === 'v' && (L[c] === 'r' || j === 2 && L[c] === 'v')) L[c] = ''; }); }                          // 물살이 닿는 곳에는 돌이 없다
      q.rows.push(row);
    }
    const fill = () => { while (q.rows.length < q.r + 14) make(); }; fill();
    q.at = (r, c) => q.rows[r] && q.rows[r].L[c]; q.ways = () => [q.c - 1, q.c, q.c + 1].filter(c => c >= 0 && c < N && q.at(q.r + 1, c) !== 'r');
    const step = s => { const c = s.c + s.dir; if (c < 0 || c >= N) { s.dir *= -1; return s.c + s.dir; } return c; }; q.next = s => { const c = s.c + s.dir; return c < 0 || c >= N ? s.c - s.dir : c; };
    // 한 칸 가기. 일어난 일을 차례로 돌려준다: [{ k: 갈래, r, c, … }]
    q.go = c => {
      if (q.over || !q.ways().includes(c)) return null; const out = []; q.turn++; q.r++; q.c = c; for (const row of q.rows.slice(q.r)) if (row.snake) row.snake.c = step(row.snake);
      if (q.at(q.r, c) !== 'w') q.breath--; land(out); if (q.breath <= 0) { q.breath = 0; q.over = true; } fill(); return out;
    };
    function land(out) {
      const row = q.rows[q.r], v = row.L[q.c], o = { k: v || 'go', r: q.r, c: q.c }; out.push(o); if (v && v !== 'w' && v !== 'v') row.L[q.c] = '';
      if (v === 'a') q.breath = q.full; if (v === 'f') { o.n = 2 + (k.food || 0); q.breath = Math.min(q.full, q.breath + o.n); } if (v === 'w' && k.weed) q.breath = Math.min(q.full, q.breath + k.weed);
      if (v === 'p') { q.orb++; if (q.orb >= ORB) { q.orb = 0; if (q.lamp < LAMPS) q.lamp++; o.lamp = 1; } }
      if (v === 'c') { q.chests++; const L = RELIC.filter(x => x[2] <= q.r && !found[x[0]]); if (L.length && !q.relic && rnd() < .6) { o.relic = q.relic = L[L.length - 1][0]; } else { o.lamp = 1; q.lamp = Math.min(LAMPS, q.lamp + 1); q.breath = Math.min(q.full, q.breath + 3); } }
      if (row.snake && row.snake.c === q.c && v !== 'w') { const s = row.snake; row.snake = null; if (q.lamp) { q.lamp--; q.scared++; out.push({ k: 'flee', s, r: q.r, c: q.c }); } else { q.breath -= BITE; out.push({ k: 'bite', s, r: q.r, c: q.c }); } }
      if (v === 'v') { const from = q.r; q.r += 2; while (q.rows.length <= q.r) make(); out.push({ k: 'slide', from, r: q.r, c: q.c }); land(out); }
    }
    return q;
  }

  // ---------- 기록과 받는 것 ----------
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', V = () => ({ best: 0, n: 0, day: 0, got: 0, rel: {}, top: [], ...(S().canal || {}) }), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const GIVE = [[15, 20], [30, 30], [50, 40]], STAR = [25, 50], FIND = 30, ALL = 300, TOP = 3, got = () => V().day === S().day ? V().got : 0, count = () => RELIC.filter(x => V().rel[x[0]]).length, nameOf = id => RELIC.find(x => x[0] === id)[1];
  const on = () => S().act >= 4, due = () => on() && !got();
  const relic = (id, n = 54) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.clearRect(0, 0, n * 2, n * 2); g.translate(n, n); Pics.draw(g, id, n * 1.86); });

  // ---------- 물길 창: 옛 물건 선반, 깊이 간 베타, 두 갈래 길 ----------
  function open() {
    const v = V(), p = sheet('이어진 물길', [], { ic: 'water' }), top = v.top.filter(o => o && o.n > 0), go = fn => () => { Sound.tap(); p.close(); fn(); }, left = Math.max(0, 3 - (S().today.canal || 0)), art = Object.keys(S().murals || {}).length < 4;
    const hero = Scenes.late(el('canvas', { width: 660, height: 250, class: 'pic dphero', role: 'img', 'aria-label': '깊은 물길' }), g => { g.save(); g.scale(2, 2); wallArt(g, 330, 125, 0); const f = Home.cur(), s = View.snap(f, 132, 99); g.imageSmoothingEnabled = !px(); g.drawImage(s, 28, 6, 132, 99); for (const [id, x, y, n] of [['pearl', 184, 40, 22], ['drop', 222, 72, 42], ['shrimp', 190, 98, 34], ['stonechest', 284, 78, 62]]) { g.save(); g.translate(x, y); Pics.draw(g, id, n); g.restore(); } g.restore(); });
    p.fill(hero, el('div', { class: 'row dphead' }, el('div', { class: 'grow' }, el('b', { class: 'dpname' }, '깊은 물길'), el('small', {}, v.n ? `최고 ${v.best}칸` : '숨이 닿는 데까지 내려가요')), btn(v.n ? '또 내려가기' : '내려가기', go(start))),
      top.length ? el('div', { class: 'dptop' }, top.map((o, i) => { const f = Core.byId(o.f); return el('div', { class: 'dpone' }, f ? View.picture(f, 84, 63) : el('span', { class: 'dpgone' }, pict('star')), el('span', {}, el('small', {}, `${i + 1}등`), el('b', {}, `${o.n}칸`)), el('small', { class: 'nm' }, f ? nameOfFish(f) : o.who)); })) : null,
      el('section', { class: 'dpshelf' }, el('div', { class: 'row dpgoal' }, el('b', { class: 'grow' }, `옛 물건 ${count()} / ${RELIC.length}`), v.all ? icon('check') : el('span', { class: 'row' }, '다 모으면', pict('coin'), el('b', {}, '+' + ALL))), el('div', { class: 'dprel' }, RELIC.map(([id, name, at]) => { const ok = v.rel[id]; return el('div', { class: 'dpr' + (ok ? ' on' : ''), role: 'img', 'aria-label': ok ? name : `${at}칸보다 깊은 상자에 있어요` }, relic(id, 44), el('small', {}, ok ? name : `${at}칸~`)); })), count() < RELIC.length ? el('p', { class: 'muted center' }, '금빛 상자에서 나와요') : null),
      btn(left || art ? '바깥 나들이' : '바깥 나들이 (오늘은 다 찾았어요)', go(Festival.canal), 'sub wide'));
    Sound.hold('canal', p.el); return p;
  }
  function start() {
    const L = S().fish.filter(f => !Health.sick(f)); if (!L.length) return toast('아픈 베타가 나으면 함께 가요', 3000);
    World.pickFish('누구와 내려갈까요', L, play, f => (PERK[f.temper] || {}).text || nameOfFish(f), null, { say: '성격마다 잘하는 것이 달라요' });
  }
  // 놀이 창의 카드 한 장
  function card(close) { return on() ? el('button', { class: 'pcard', 'aria-label': `깊은 물길. 최고 ${V().best}칸`, onclick: () => { Sound.tap(); close(); open(); } }, Scenes.late(el('canvas', { width: 300, height: 190 }), g => { wallArt(g, 300, 190, 0); const s = View.snap(Home.cur(), 150, 112); g.imageSmoothingEnabled = !px(); g.drawImage(s, 8, 20, 170, 127); for (const [id, x, y, n] of [['drop', 222, 58, 62], ['stonechest', 236, 140, 84], ['pearl', 172, 160, 30]]) { g.save(); g.translate(x, y); Pics.draw(g, id, n); g.restore(); } }), el('b', {}, '깊은 물길'), el('span', { class: 'pwhy' + (got() ? ' got' : '') }, pict('coin'), el('span', {}, '코인'), got() ? el('i', {}, icon('check')) : null), got() >= GIVE.length ? el('small', { class: 'pfull' }, Play.SPENT.all[0]) : null) : null; }

  // ---------- 그림 ----------
  const pics = {}; function image() { const k = View.style; if (pics[k]) return pics[k]; const i = pics[k] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); }; i.onerror = () => setTimeout(() => delete pics[k], 9000); i.src = `art/flow/${k}-water-canal.webp`; return i; }
  // 옛 수로의 돌벽. 물속 그림에서 돌 두 줄을 잘라 위아래로 잇는다. from: 맨 위가 물길의 어디쯤인지(픽셀)
  const TILE = [130, 551, 880, 469], wallC = {};
  function tileOf(W) { const im = image(); if (!im.ok) { Scenes.miss++; return null; } const d = px() ? 1 : 2, key = View.style + Math.round(W); if (wallC.key === key) return wallC.c; const c = document.createElement('canvas'), w = Math.round(W * d), h = Math.round(w * TILE[3] / TILE[2]), lap = Math.round(h * .07); c.width = w; c.height = h * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = !px(); for (const i of [0, 1]) { g.save(); if (i) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(im, ...TILE, 0, i * h, w, h); g.restore(); }
    const e = document.createElement('canvas'); e.width = w; e.height = lap; const q = e.getContext('2d'); for (const [y, i] of [[h, 0], [0, 1]]) { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, lap); q.save(); if (i) { q.translate(w, 0); q.scale(-1, 1); } q.drawImage(im, TILE[0], TILE[1] + TILE[3], TILE[2], TILE[3] * .07, 0, 0, w, lap); q.restore(); q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, 0, 0, lap); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, w, lap); g.drawImage(e, 0, y); }   // 이은 자리는 윗줄의 돌이 서서히 스며든다
    wallC.key = key; return wallC.c = c; }
  function wallArt(g, W, H, from) { const c = tileOf(Math.min(W, 640)); if (!c) { g.fillStyle = '#24404c'; g.fillRect(0, 0, W, H); return; } const w = Math.min(W, 640), h = w * c.height / c.width, n = Math.ceil(W / w); g.imageSmoothingEnabled = !px(); for (let y = -(from % h); y < H; y += h) for (let i = 0; i < n; i++) g.drawImage(c, (W - w * n) / 2 + i * w, y, w, h + .5); }
  const glow = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${clamp(a, 0, 1)})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const put = (g, id, x, y, n, o) => { g.save(); g.translate(x, y); Pics.draw(g, id, n, o); g.restore(); };
  // 깊이마다 물빛이 달라진다
  const DEEP = [[0, '20,70,84'], [20, '16,52,96'], [40, '44,34,96'], [60, '70,26,74'], [80, '12,14,34']];
  const STONES = [['boulder', 1.04], ['ruinstone', 1.06], ['stump', .92], ['roots', .9]], PLANTS = [['kelp', .84], ['hornwort', .78], ['cattail1', .84], ['moonbush', .8]], hash = (r, c) => ((r * 73856093 ^ c * 19349663) >>> 0) % 97;
  // 베타: 몸을 세로로 잘라 꼬리부터 물결치게 하고, 도는 동안에는 앞모습을 거친다
  function fish(g, f, x, y, w, { dir, turn, tilt, t, amp }) {
    const front = turn > .22 && turn < .78, s = View.snap(f, 150, 112, front ? { front: true } : {}), h = w * .747, n = 14; g.save(); g.translate(x, y); g.imageSmoothingEnabled = !px(); if (front) { g.drawImage(s, -w / 2, -h / 2, w, h); g.restore(); return; }
    g.scale(turn > 0 && turn <= .22 ? -dir : dir, 1); g.rotate(tilt); for (let i = 0; i < n; i++) { const u = 1 - (i + .5) / n, a = i / n * s.width, q = s.width / n; g.drawImage(s, a, 0, Math.min(q + .6, s.width - a), s.height, -w / 2 + i / n * w, -h / 2 + Math.sin(t * 9 - u * 2.4) * amp * w * u ** 1.6, w / n + .5, h); } g.restore();
  }

  // ---------- 놀이 ----------
  let peek = null;
  const TIP = { a: '공기를 마시면 숨이 가득 차요', s: '붉은 자리에는 가물치가 와요', w: '물풀에 숨으면 숨이 줄지 않아요', f: '새우를 먹으면 숨이 늘어요', p: '구슬 셋이면 빛 하나. 빛은 가물치를 쫓아요', v: '물살을 타면 두 칸 더 내려가요', c: '금빛 상자에 옛 물건이 있어요', r: '돌은 지나갈 수 없어요' };
  function play(f) {
    const was = V(), had = got(), q = game({ temper: f.temper, found: was.rel }), b = BoonPlay.board('깊은 물길', null, { tip: '바로 아래 칸을 톡 눌러요', color: '#17323c', ic: 'water', sound: 'canal' }), g = b.g; b.p.el.classList.add('deepplay'); image(); peek = { q, b };
    const num = el('b', { class: 'dpnum' }, '0'), lamps = el('span', { class: 'dplamps', role: 'img' }), air = el('div', { class: 'dpair', role: 'img' }, Array.from({ length: q.full }, () => el('i'))), left = el('div', { class: 'dpleft' }); b.top.append(el('div', { class: 'dpbar' }, el('div', { class: 'row' }, num, el('small', {}, '칸'), el('small', { class: 'dplt' }, '빛'), lamps), el('div', { class: 'row' }, el('small', {}, '숨'), air))); b.top.parentNode.append(left);
    const gain = Reward.show({ host: left }).steps(GIVE.map(([at, n]) => ({ at, ic: 'coin', n })).slice(had)); gain.set(0, '칸');
    // 화면의 자리. 베타는 늘 위쪽에 있고 물길이 올라온다
    const colW = () => Math.min(b.W, 460) / N, top = () => Math.max(128, b.H * .25), rowH = () => clamp((b.H - top() - 30) / (b.H < 600 ? 3.5 : 4.7), 70, 118), X = c => b.W / 2 + (c - (N - 1) / 2) * colW(), Y = r => top() + (r - cam) * rowH(), u = () => Math.min(colW(), rowH() * 1.05);
    let cam = 0, t = 0, fx = q.c, dir = 1, turn = 0, tilt = .3, mv = null, want = null, done = 0, rec1 = 0, hurt = 0, shine = 0, tipT = 0, shown = { breath: q.breath, lamp: q.lamp, orb: 0, r: 0 }; const told = {}, gone = [], flee = [], spot = new WeakMap();
    const tip = (s, sec = 3.4) => { b.tip(s); tipT = sec; }, say = (s, z = 1) => b.say(s, X(fx), top() - u() * .55, z);
    function show() { num.textContent = shown.r; lamps.replaceChildren(...Array.from({ length: LAMPS }, (_, i) => el('i', { class: i < shown.lamp ? 'on' : '' }))); lamps.setAttribute('aria-label', `빛 ${shown.lamp}개`); [...air.children].forEach((e, i) => { e.className = i < shown.breath ? 'on' : ''; }); air.classList.toggle('low', shown.breath <= 3); air.setAttribute('aria-label', `남은 숨 ${shown.breath}`); gain.set(shown.r, '칸'); }
    // 처음 몇 판은 새로운 것이 가까이 올 때 한 번씩 알려 준다
    function teach() { if (was.n > 2 || tipT > 1.4) return; for (let r = q.r + 1; r <= q.r + 2; r++) { const row = q.rows[r], k = row.snake ? 's' : row.L.find(v => v && !told[v]); if (k && !told[k]) { told[k] = 1; return tip(TIP[k], 4); } } }
    function tap(c) {
      if (done || q.over && !mv) return; if (mv) { want = c; return; } const W = q.ways(); if (!W.length) return; const at = W.reduce((a, x) => Math.abs(x - c) < Math.abs(a - c) ? x : a), before = q.rows.slice(q.r, q.r + 12).map((row, i) => [q.r + i, [...row.L]]), from = { r: q.r, x: fx }, L = q.go(at); if (!L) return;
      if (!told.go) { told.go = 1; b.tip(''); } mv = { L, t: 0, i: 0, legs: [] }; let r0 = from.r, x0 = from.x; for (const o of L) if (o.k !== 'flee' && o.k !== 'bite') { if (o.k === 'slide') mv.legs.push({ r0, x0, r: o.r, x: o.c, T: .42, slide: 1, hits: [] }); else if (!(mv.legs.length && mv.legs.at(-1).slide && mv.legs.at(-1).r === o.r)) mv.legs.push({ r0, x0, r: o.r, x: o.c, T: .23, hits: [o] }); else mv.legs.at(-1).hits.push(o); r0 = o.r; x0 = o.c; } else mv.legs.at(-1).hits.push(o);
      for (const [r, V] of before) { const now = q.rows[r].L; V.forEach((v, c) => { if (v && !now[c]) gone.push({ v, r, c, till: r }); }); } for (const o of L) if (o.s) flee.push({ s: o.s, r: o.r, c: o.c, k: o.k, t: -1 });
      const want1 = at > fx + .1 ? 1 : at < fx - .1 ? -1 : dir; if (want1 !== dir) { dir = want1; turn = .001; } Sound.pop();
    }
    function hit(o) {
      const x = X(o.c), y = top(); for (let i = gone.length; i--;) if (gone[i].r === o.r && gone[i].c === o.c && o.k !== 'flee' && o.k !== 'bite') gone.splice(i, 1);
      if (o.k === 'a') { b.burst(x, y, 18, ['#e6fbff', '#bdeaf5', '#fff'], 150); Sound.good(); Sound.buzz(14); say('숨이 가득!', 1.1); } if (o.k === 'f') { b.burst(x, y, 9, ['#ffb08a', '#ffe0c8'], 130); Sound.snap(3); say(`숨 +${o.n}`); } if (o.k === 'p') { b.burst(x, y, 8, ['#fff3c4', '#ffe48a'], 120); Sound.glow(shown.orb * 2 + 2); if (o.lamp) { if (was.n < 3 && !told.lamp) { told.lamp = 1; tip('빛 하나가 가물치를 한 번 쫓아 줘요', 4); } say('빛이 켜졌어요!', 1.05); Sound.good(); shine = 1; } } if (o.k === 'w') { Sound.tick(.6); if (PERK[f.temper] === PERK.shy) say('숨 +1', .9); }
      if (o.k === 'v') { Sound.dash(); say('슈웅!', 1.1); } if (o.k === 'c') { b.burst(x, y, 26, ['#ffe48a', '#fff6d8', '#ffc46b'], 210); Sound.big(); Sound.buzz(30); if (o.relic) { q.pop = { id: o.relic, t: 0 }; say(`${nameOf(o.relic)}!`, 1.2); } else say('빛과 숨을 얻었어요', 1); }
      if (o.k === 'flee' || o.k === 'bite') { const e = flee.find(e => e.s === o.s); if (e) e.t = 0; if (o.k === 'flee') { shine = 1; Sound.good(); Sound.buzz(20); say('빛으로 쫓았어요!', 1.05); } else { hurt = 1; Sound.bonk(); Sound.buzz(50); say(`깜짝이야! 숨 -${BITE}`, 1.1); } }
      if (was.best && !rec1 && o.r > was.best) { rec1 = 1; Sound.big(); tip('새 기록이에요!'); }
    }
    b.down = x => { tap(clamp(Math.round((x - b.W / 2) / colW() + (N - 1) / 2), 0, N - 1)); };
    b.p.el.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: 0, ' ': 0, ArrowRight: 1 }[e.key]; if (d == null || e.repeat) return; e.preventDefault(); const c = (mv ? mv.legs.at(-1).x : q.c) + d; tap(clamp(c, 0, N - 1)); });
    let hand = was.n < 2 ? el('i', { class: 'hand pict p-hand show', 'aria-hidden': 'true' }) : null; if (hand) b.top.parentNode.append(hand);   // 처음 두 판은 그림 손이 누를 칸을 짚어 준다
    let ended = 0; b.left = () => { if (ended) return; ended = 1; q.r ? finish(q, f) : open(); };                          // 그만두어도 내려간 만큼 남는다
    show(); b.p.el.tabIndex = -1; b.p.el.focus({ preventScroll: true });
    b.run(dt => {
      dt = clamp(dt, 0, .05); t += dt; hurt = Math.max(0, hurt - dt * 1.8); shine = Math.max(0, shine - dt * 1.3); if (turn && (turn += dt / .24) >= 1) turn = 0; if (tipT && (tipT -= dt) <= 0) { tipT = 0; b.tip(''); }
      if (mv) {
        const leg = mv.legs[mv.i]; mv.t += dt / leg.T; const e = leg.slide ? mv.t : ease(mv.t); cam = leg.r0 + (leg.r - leg.r0) * Math.min(1, e); fx = leg.x0 + (leg.x - leg.x0) * Math.min(1, e); tilt += ((leg.slide ? 1.05 : .62) - tilt) * (1 - Math.exp(-dt * 16));
        if (mv.t >= 1) { cam = leg.r; fx = leg.x; const last = mv.i === mv.legs.length - 1; for (const o of leg.hits) hit(o); if (last) Object.assign(shown, { breath: Math.max(0, q.breath), lamp: q.lamp, orb: q.orb, r: q.r }); else shown.r = leg.r; show(); mv.t = 0; if (last) { mv = null; if (q.over) { done = .001; want = null; Sound.finish(); say('숨이 찼어요', 1.1); b.tip(''); } else { teach(); if (want != null) { const c = want; want = null; tap(c); } } } else mv.i++; }
      } else tilt += (.2 - tilt) * (1 - Math.exp(-dt * 5));
      const W = b.W, H = b.H, rh = rowH(), z = u(), fy = top() + Math.sin(t * 2.1) * 3 - (done ? ease(done / 1.1) ** 2 * (top() + z) : 0), r0 = Math.max(0, Math.floor(cam - top() / rh) - 1), r1 = Math.ceil(cam + (H - top()) / rh) + 1, calm = !mv && !done && !q.over;
      wallArt(g, W, H, Math.max(0, cam * rh * .8)); { let i = 0; while (i < DEEP.length - 1 && cam >= DEEP[i + 1][0]) i++; const a = i < DEEP.length - 1 ? clamp((cam - DEEP[i + 1][0] + 6) / 6, 0, 1) : 0; g.fillStyle = `rgba(${DEEP[i][1]},${.36 * (1 - a) + .02})`; g.fillRect(0, 0, W, H); if (a) { g.fillStyle = `rgba(${DEEP[i + 1][1]},${.36 * a})`; g.fillRect(0, 0, W, H); } }
      // 갈 수 있는 칸
      if (hand) { if (told.go) { hand.remove(); hand = null; } else { const W1 = q.ways(), c = W1.includes(q.c) ? q.c : W1[0]; hand.style.transform = `translate(${X(c)}px,${Y(q.r + 1) + Math.max(0, Math.sin(t * 5)) * -9}px)`; } }
      const near = Y(q.r + 1); if (calm) { const W1 = q.ways(), row = q.rows[q.r + 1], bad = row.snake && q.r < 45 ? q.next(row.snake) : -1, k = .5 + .5 * Math.sin(t * 4); for (const c of W1) { const red = c === bad && row.L[c] !== 'w'; g.beginPath(); g.ellipse(X(c), near + z * .02, z * .47, z * .43, 0, 0, TAU); g.fillStyle = red ? `rgba(255,92,70,${.26 + k * .12})` : `rgba(214,250,255,${.1 + k * .07})`; g.fill(); g.lineWidth = 2.5; g.strokeStyle = red ? 'rgba(255,140,116,.95)' : `rgba(226,252,255,${.5 + k * .35})`; g.stroke(); } }
      // 물살은 아래로 흐르는 물줄기
      const cell = (v, r, c) => {
        const x = X(c), y = Y(r), h = hash(r, c), bob = Math.sin(t * 1.9 + h) * 2.4; if (y < -z || y > H + z * 1.5) return;
        if (v === 'v') { g.save(); for (let i = 0; i < 2; i++) { const k = (t * .9 + i * .5) % 1; g.globalAlpha = .7 * Math.sin(k * Math.PI); Pics.fit(g, 'plume', x, y + rh * (.75 + k * .4), z * .74, rh * 2.1); } g.restore(); g.save(); g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 2; i++) { const s = (t * 1.3 + i * .5) % 1, yy = y - z * .16 + s * rh * 1.2; g.globalAlpha = Math.sin(s * Math.PI); g.lineWidth = 5; g.strokeStyle = '#eafcff'; g.beginPath(); g.moveTo(x - z * .16, yy); g.lineTo(x, yy + z * .13); g.lineTo(x + z * .16, yy); g.stroke(); } g.restore(); }
        if (v === 'r') { const [id, k] = STONES[(h + (r / 14 | 0)) % STONES.length]; put(g, id, x, y, z * k); } if (v === 'w') { const [id, k] = PLANTS[(r / 16 | 0) % PLANTS.length]; g.save(); g.translate(x, y + z * .4); g.rotate(Math.sin(t * 1.5 + h) * .045); Pics.draw(g, id, z * k, { foot: 1 }); g.restore(); }
        if (v === 'p') { glow(g, x, y + bob, z * .42, '255,232,160', .38); put(g, 'pearl', x, y + bob, z * .32); } if (v === 'f') put(g, 'shrimp', x, y + bob, z * .56, { turn: Math.sin(t * 2.4 + h) * .12 }); if (v === 'c') { glow(g, x, y, z * .6, '255,214,120', .3); put(g, 'stonechest', x, y, z * .78); }
        if (v === 'a') { put(g, 'drop', x, y + bob, z * (.74 + Math.sin(t * 3) * .02)); put(g, 'bubble', x + z * .33, y - z * .3 + bob * 1.6, z * .17); put(g, 'bubble', x - z * .32, y - z * .22 - bob, z * .12); }
      };
      for (let r = r0; r <= r1; r++) q.rows[r] && q.rows[r].L.forEach((v, c) => { if (v === 'v') cell(v, r, c); }); for (const o of gone) if (o.v === 'v') cell('v', o.r, o.c);
      for (let r = r0; r <= r1; r++) q.rows[r] && q.rows[r].L.forEach((v, c) => { if (v && v !== 'v') cell(v, r, c); }); for (const o of gone) if (o.v !== 'v') cell(o.v, o.r, o.c);
      // 가물치
      const pike = (s, r, x, y, d, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(d, 1); Pics.wave(g, 'snakehead', z * 1.12, t * 5 + r, .05, 16); g.restore(); };
      const swim = (s, r) => { let o = spot.get(s); if (!o) spot.set(s, o = { x: s.c, d: s.dir }); const dx = s.c - o.x; if (Math.abs(dx) > .02) o.d = Math.sign(dx); else o.d = q.next(s) > s.c ? 1 : -1; o.x += clamp(dx, -dt / .2, dt / .2); return o; };
      for (let r = r0; r <= r1; r++) { const s = q.rows[r] && q.rows[r].snake; if (s) { const o = swim(s, r); pike(s, r, X(o.x), Y(r) + Math.sin(t * 2 + r) * 2, o.d); } }
      for (const e of flee) { const o = swim(e.s, e.r); if (e.t >= 0) e.t += dt; const a = Math.max(0, e.t), d = o.x < N / 2 ? -1 : 1; pike(e.s, e.r, X(o.x) + d * a * a * W * 2.4, Y(e.r) + z * .1, a ? d : o.d, clamp(1 - a * .8, 0, 1)); } for (let i = flee.length; i--;) if (flee[i].t > 1) flee.splice(i, 1);
      for (let i = gone.length; i--;) if (gone[i].r < cam - 3) gone.splice(i, 1);
      // 어둠: 베타의 빛이 닿는 데까지만 보인다. 공기와 상자는 멀리서도 희미하게 비친다
      { const lit = (q.see - (cam > 30 ? .4 : 0) + shine * 1.2) * rh, y0 = top() + lit * .72, y1 = top() + lit * 1.42, d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, 'rgba(5,16,30,0)'); d.addColorStop(1, 'rgba(5,16,30,.93)'); g.fillStyle = d; g.fillRect(0, y0, W, H - y0); const e = g.createLinearGradient(0, 0, 0, top()); e.addColorStop(0, 'rgba(5,16,30,.62)'); e.addColorStop(1, 'rgba(5,16,30,0)'); g.fillStyle = e; g.fillRect(0, 0, W, top()); }
      for (let r = Math.ceil(cam) + 1; r <= r1; r++) q.rows[r] && q.rows[r].L.forEach((v, c) => { if (v === 'a') glow(g, X(c), Y(r), z * .8, '170,236,255', .42 + Math.sin(t * 2 + c) * .06); if (v === 'c') glow(g, X(c), Y(r), z * .55, '255,206,110', .26); });
      // 베타와 곁을 도는 빛 구슬
      const x = X(fx) + (hurt ? Math.sin(t * 60) * hurt * 5 : 0); glow(g, x, fy, z * (1.15 + shine * .9), '255,240,190', .2 + shine * .35 + shown.lamp * .03); fish(g, f, x, fy, z * 1.24, { dir, turn, tilt: done ? -.7 : tilt, t: t * (mv ? 1.7 : .8), amp: mv ? .05 : .025 });
      for (let i = 0; i < shown.orb; i++) { const a = t * 1.7 + i * TAU / 2; put(g, 'pearl', x + Math.cos(a) * z * .6, fy + Math.sin(a) * z * .3, z * .17); }
      if (!done && Math.random() < dt * (shown.breath < 4 ? 3 : 1.1)) flee.bub = [...(flee.bub || []), { x: x + dir * z * .4, y: fy - z * .1, r: z * (.05 + Math.random() * .06), a: Math.random() * 6 }]; for (const o of flee.bub || []) { o.y -= dt * 70; o.a += dt * 4; put(g, 'bubble', o.x + Math.sin(o.a) * 4, o.y, o.r * 2); } flee.bub = (flee.bub || []).filter(o => o.y > -20);
      if (hurt) { g.fillStyle = `rgba(255,80,60,${hurt * .22})`; g.fillRect(0, 0, W, H); }
      if (q.pop) { q.pop.t += dt; const a = clamp(q.pop.t / .3, 0, 1), o = clamp((1.9 - q.pop.t) / .4, 0, 1); if (o) { g.save(); g.globalAlpha = o; glow(g, W / 2, H * .55, z * 1.5, '255,226,140', .75); put(g, q.pop.id, W / 2, H * .55, z * 1.5 * (.6 + ease(a) * .4)); g.restore(); } else q.pop = null; }
      if (done) { done += dt; if (done > 1.5 && !b.over) b.close(); }
    });
  }

  // ---------- 끝 ----------
  function finish(q, f) {
    const s = S(), v = V(), had = got(), n = q.r, step = GIVE.filter(([at], i) => i >= had && n >= at), top = [...v.top.filter(o => o.f !== f.id), { n: Math.max(n, ...v.top.filter(o => o.f === f.id).map(o => o.n)), f: f.id, who: nameOfFish(f) }].sort((a, b) => b.n - a.n).slice(0, TOP), rel = q.relic ? { ...v.rel, [q.relic]: s.day } : v.rel; let coin = step.reduce((a, x) => a + x[1], 0) + (q.relic ? FIND : 0);
    s.canal = { ...v, best: Math.max(v.best, n), n: v.n + 1, day: s.day, got: had + step.length, rel, top }; const all = !v.all && count() === RELIC.length; if (all) { s.canal.all = s.day; coin += ALL; } s.coin += coin; if (n >= 15) Core.love(f, 1); Core.save(); peek = null;
    const next = GIVE[had + step.length], place = top.findIndex(o => o.f === f.id), more = []; if (q.relic) more.push(el('span', { class: 'pgot1' }, relic(q.relic, 40), el('b', {}, `${nameOf(q.relic)} ${count()}/${RELIC.length}`), pict('coin'), el('b', {}, `+${FIND}`))); if (all) more.push(el('span', { class: 'pgot1' }, pict('coin'), el('b', {}, `옛 물건을 다 모았어요 +${ALL}`))); if (!q.relic && place >= 0 && top[place].n === n && v.n) more.push(el('span', { class: 'pgot1' }, pict('star'), el('b', {}, `우리 집 ${place + 1}등`)));
    Play.result({ name: '깊은 물길', f, star: n >= STAR[1] ? 3 : n >= STAR[0] ? 2 : 1, big: `${n}칸`, best: v.best > 0 && n > v.best, top: Math.max(v.best, n) + '칸', goal: [n, STAR, '칸', Math.max(v.best, n)], coin, paid: 1, got: coin, spent: !next && 'all', again: () => play(f), done: open,
      line: !more.length && !next ? null : el('div', { class: 'pgain' }, more.length ? el('div', { class: 'row' }, more) : null, next ? el('small', { class: 'pmore1' }, `오늘 ${next[0]}칸까지 가면 ${next[1]}코인 더`) : null) });
  }
  return { game, PERK, RELIC, GIVE, V, on, due, open, start, play, card, count, peek: () => peek };
})();
