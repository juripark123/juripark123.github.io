// 유리 공방. 고른 베타의 몸과 지느러미 빛깔로 유리를 불어 어항 장식 열두 가지를 만든다 (예전 베타 찻집 자리. S.town.tea에 세운 날이 그대로 남는다)
// 저장: S.town.glass = { 모양 번호: { c: [몸, 지느러미, 곁 빛깔], st: 별, day, n: 베타 이름 } }, S.today.glass = 오늘 분 수. S.town.chime은 유리 풍경의 기록(chime.js)
//       S.town.regs = { 모양 번호: { day, f } }는 단골. 찻집에서 만난 단골도 같은 번호라 그대로 이어진다
// 장식 id는 gl0~gl11. 모양마다 하나이고, 새로 만들어 바꾸면 어항에 놓은 것도 새 빛깔이 된다
const Glass = (() => {
  const S = () => Core.S, T = () => S().town = S().town || {}, peek = () => (S().town || {}).glass || {}, regs = () => (S().town || {}).regs || {}, px = () => View.style === 'px';
  const TRIES = 3, FIRST = 3, COUNT = 12, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), CLEAR = ['#dfe9ea', '#cfdee2', '#f4f8f8'];
  // [이름, 단골, 단골의 말]. 번호는 찻집 단골의 번호와 같다. 여는 차례는 ORDER
  const LIST = [
    ['유리 돛단배', '은퇴한 선장', '작은 배 안에 바다가 다 들어 있구먼. 이제 그립지 않네.'], ['춤추는 초롱꽃', '무용수', '이 꽃잎을 보고 새 춤을 지었어요. 이름은 물빛 왈츠예요.'], ['유리 종', '대장장이', '쇠만 두드리던 내 귀에 이런 맑은 소리라니!'],
    ['작은 왕관', '꼬마 공주 놀이 단장', '우리 왕국 임금님은 이제 베타예요. 세금은 물벼룩이에요.'], ['초승달', '숯 굽는 할머니', '밤길에 걸어 두면 딱 좋겠구나.'], ['백조 한 쌍', '결혼을 앞둔 두 사람', '우리 결혼식 날, 식탁 한가운데에 놓기로 했어요.'],
    ['동글 귤', '감귤밭 주인', '우리 밭 귤보다 더 반짝이네요. 약이 좀 오르는데요?'], ['유리 나비', '그림책 작가', '새 책의 주인공이 정해졌어요. 물속을 나는 나비예요.'], ['통통 별', '별 보는 소년', '별자리 하나에 이름을 붙였어요. 베타자리예요.'],
    ['모래시계', '시계방 주인', '이 앞에서는 시간이 천천히 가는 것 같아요.'], ['잠든 고양이', '낮잠 자는 화가', '좋은 그림은 좋은 낮잠에서 나온다네. 이 녀석은 아는군.'], ['꼬마 고래', '탐험가', '다음 탐험의 깃발에 이 녀석을 그려 넣겠네!']];
  const ORDER = [6, 8, 4, 2, 7, 1, 10, 0, 11, 3, 9, 5], id = i => 'gl' + i, made = () => ORDER.filter(i => peek()[i]).length, left = () => Math.max(0, TRIES - (S().today.glass || 0));
  const open1 = i => !!peek()[i] || ORDER.indexOf(i) < FIRST + Math.max(made(), Object.keys(regs()).length);

  // ---------- 그림: art/flow/{wc,px}-glass.webp (합치기/유리공방/bake.py) ----------
  const PLACE = /*PLACE*/{"wc": {"gl2": [0, 0, 205, 288, 22], "gl0": [207, 0, 239, 268, 22], "gl4": [448, 0, 224, 267, 22], "gl9": [674, 0, 126, 260, 22], "gl8": [802, 0, 268, 258, 22], "gl6": [1072, 0, 238, 256, 22], "gl1": [0, 290, 278, 256, 22], "glstand": [280, 290, 218, 238, 22], "gl7": [500, 290, 292, 232, 22], "gl10": [794, 290, 281, 232, 22], "gl11": [0, 548, 292, 228, 22], "glball": [294, 548, 221, 221, 22], "gl5": [517, 548, 295, 196, 22], "glfish": [814, 548, 230, 193, 22], "gl3": [1046, 548, 244, 182, 22], "glpipe": [0, 778, 349, 36, 22]}, "px": {"glball": [0, 0, 100, 100, 22], "gl6": [102, 0, 82, 88, 22], "gl4": [186, 0, 74, 88, 22], "gl2": [262, 0, 63, 88, 22], "gl0": [0, 102, 78, 88, 22], "gl9": [80, 102, 43, 88, 22], "gl8": [125, 102, 88, 85, 22], "gl1": [215, 102, 88, 81, 22], "glstand": [305, 102, 70, 76, 22], "glfish": [0, 192, 88, 74, 22], "gl10": [90, 192, 88, 73, 22], "gl7": [180, 192, 88, 70, 22], "gl11": [270, 192, 88, 69, 22], "gl3": [0, 268, 88, 66, 22], "gl5": [90, 268, 88, 58, 22], "glpipe": [0, 336, 220, 23, 22]}}/*PLACE*/;
  for (const st of ['wc', 'px']) Object.assign(THINGS[st], PLACE[st]);
  DECOR.push(...LIST.map(([name], i) => ({ id: id(i), name, cat: 'deco', size: .28, use: 'around', price: null, craft: null, mood: ['light'], text: '유리 공방에서 내 베타의 빛깔로 불었어요.' })));
  // 색 없는 유리 그림에 빛깔을 곱한다. 몸 빛깔과 지느러미 빛깔이 물결처럼 섞이고, 밝은 빛과 가는 선은 남는다. n은 섞인 빛깔의 수(부는 동안 하나씩 는다)
  const baked = new Map(), rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const MOLT = ['#ffa23a', '#f2701e', '#ffd36a'];   // 아직 빛깔을 넣지 않은 자리는 달아오른 유리
  function tint(part, cols, st = View.style, n = 3) {
    const key = [st, part, cols, n].join(), old = baked.get(key); if (old) return old; const a = Pics.art(part, st); if (!a) return null;
    const c = document.createElement('canvas'); c.width = a.w; c.height = a.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h); const m = g.getImageData(0, 0, a.w, a.h), d = m.data, C = MOLT.map((c, j) => rgb(n > j ? cols[j] : c));
    for (let y = 0, i = 0; y < a.h; y++) for (let x = 0; x < a.w; x++, i += 4) {
      if (!d[i + 3]) continue; const u = x / a.w, v = y / a.h, L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, w = v + .16 * Math.sin(u * 5.2 + v * 3) + .05 * Math.sin(u * 13 - v * 9);
      const t = ease(.34, .66, w), s = ease(.1, .02, Math.abs(w - .5 + .06 * Math.sin(u * 8))) * .8, lit = ease(.8, .97, L), ink = 1 - ease(.16, .36, L), k = .3 + L * .95;
      for (let j = 0; j < 3; j++) { const base = (C[1][j] * (1 - t) + C[0][j] * t) * (1 - s) + C[2][j] * s, q = Math.min(255, (base * .88 + 22) * k); d[i + j] = (q * (1 - lit) + 255 * lit) * (1 - ink) + d[i + j] * ink; }
    }
    g.putImageData(m, 0, 0); if (baked.size > 60) baked.clear(); baked.set(key, c); return c;
  }
  function put(g, part, cols, x, y, size, { st = View.style, n = 3, foot = 0, turn = 0, sx = 1, sy = 1 } = {}) {
    const c = tint(part, cols, st, n); if (!c) return false; const k = size / Math.max(c.width, c.height); g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(sx, sy); g.imageSmoothingEnabled = st !== 'px'; g.imageSmoothingQuality = 'high'; g.drawImage(c, -c.width * k / 2, foot ? -c.height * k : -c.height * k / 2, c.width * k, c.height * k); g.restore(); return true;
  }
  { const old = Scenes.decor; Scenes.decor = (g, k, size, o = {}) => { if (!/^gl\d+$/.test(k)) return old(g, k, size, o); const i = +k.slice(2); put(g, k, (peek()[i] || {}).c || CLEAR, 0, 0, size, { st: o.style || 'wc', foot: 1 }); }; }
  const pic = (i, n, cols) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px;max-width:100%` }), g => { g.scale(2, 2); put(g, id(i), cols || CLEAR, n / 2, n / 2, n * .9); });
  const BIG = () => innerHeight < 640 ? 112 : 190;   // 낮은 화면에서는 말과 받은 것까지 한눈에
  const icon1 = (part, n) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px;flex:none` }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, part, n * .94); });
  // 베타의 눈에 보이는 빛깔 셋: 몸, 지느러미, 곁 빛깔. 한 빛깔뿐이면 그 빛깔의 옅은 쪽을 섞는다
  function colors(f) {
    const b = See.list(f, 'cb'), n = See.list(f, 'cf'), hex = (v, i = 0) => See.HUES[v][2][i] || See.HUES[v][2][0], a = b[0] || n[0] || 'white', L = [...n, ...b].filter((v, i, L) => v !== a && L.indexOf(v) === i); return [hex(a), L[0] ? hex(L[0]) : hex(a, 1), L[1] ? hex(L[1]) : L[0] ? hex(L[0], 1) : '#ffffff'];
  }
  const drops = c => el('span', { class: 'hues gldrops', 'aria-hidden': 'true' }, c.map(v => el('i', { class: 'hue', style: `background:${v}` })));

  // ---------- 공방 ----------
  const smith = t => { const im = el('img', { src: `art/flow/people/${View.style}-smith.webp`, alt: '유리 공방 아저씨', class: 'glsmith', draggable: 'false' }); return el('div', { class: 'row glhost' }, im, el('p', { class: 'grow' }, t)); };
  const pay = (i, st) => !regs()[i] ? 80 : (S().today.glass ? 0 : 15) + st * 5;             // 처음 만든 모양, 아니면 오늘 첫 유리의 덤과 별
  function open() {
    const p = sheet('유리 공방', [], { full: true, ic: 'glass' }); Sound.hold('shop', p.el);
    const n = left(), tile = i => {
      const w = peek()[i], ok = open1(i); return el('button', { type: 'button', class: 'tile gltile' + (w ? '' : ok ? ' next' : ' yet'), 'aria-label': w ? `${LIST[i][0]}. 별 ${w.st}개` : ok ? `${LIST[i][0]}. 아직 안 만들었어요` : '아직 안 열린 모양', onclick: () => { Sound.tap(); if (w) return look(i, p); if (!ok) return toast('하나 만들 때마다 새 모양이 하나 열려요', 3000); start(i, p); } },
        el('span', { class: 'face' }, pic(i, 84, w && w.c)), el('span', { class: 'nm' }, ok ? LIST[i][0] : '?'), w ? Easy.pips(w.st, 3, 'star') : ok && n ? el('span', { class: 'glgo' }, '만들기') : null);
    };
    p.fill(smith(n ? made() ? '오늘은 누구 빛깔로 불어 볼까?' : '자네 베타의 빛깔로 유리를 불어 보게. 모양을 하나 골라 보게나.' : '오늘 유리는 다 썼네. 내일 또 불을 피워 두지.'), Chime.bar(p), el('div', { class: 'row gltop' }, el('b', { class: 'grow' }, `모은 장식 ${made()} / ${COUNT}`), el('span', { class: 'row', role: 'img', 'aria-label': `오늘 남은 유리 ${n}개` }, '남은 유리', Array.from({ length: TRIES }, (_, i) => el('i', { class: 'glgob' + (i < n ? '' : ' no') }))) ), made() < COUNT ? el('div', { class: 'row glgoal' }, el('span', { class: 'row' }, '새 모양', pict('coin'), el('b', {}, '+80')), regs() && Object.keys(regs()).length < COUNT ? el('span', { class: 'row' }, '다 모으면', Easy.decor('pavilion', 34), el('b', {}, Core.decorOf('pavilion').name)) : null) : null, el('div', { class: 'tiles c3' }, ORDER.map(tile))); return p;
  }
  function start(i, from) {
    if (!left()) return toast('오늘 유리는 다 썼어요. 내일 또 만들어요', 3000);
    World.pickFish('누구 빛깔로 만들까요', S().fish, f => { from && from.close(); blow(i, f); }, f => drops(colors(f)));
  }
  function look(i, from) {
    const w = peek()[i], p = sheet(LIST[i][0], [el('div', { class: 'glbig' }, pic(i, BIG(), w.c), Easy.pips(w.st, 3, 'star')), el('p', { class: 'center' }, el('b', {}, w.n), '의 빛깔 ', drops(w.c)), el('p', { class: 'center' }, `${LIST[i][1]}: "${LIST[i][2]}"`)], { ic: 'glass', foot: [left() ? btn('다시 만들기', () => { p.close(); start(i, from); }, 'sub') : null, btn(homeOf(i) ? '어항에서 보기' : '어항에 놓기', () => { p.close(); place(i, from); }, left() ? '' : 'wide')] });
  }
  // 고른 베타의 어항을 꾸미는 화면으로 간다. 장식은 물속에 바로 떨어진다
  const homes = () => S().fish.filter(f => { const t = Core.tankFor(f); return t && !t.cup; }), homeOf = i => homes().find(f => Core.tankFor(f).items.some(x => x.id === id(i)));   // 이미 놓인 어항의 베타
  function place(i, from) {
    const s = S(), L = homes(), at = homeOf(i); const go = f => { from && from.close(); s.cur = Math.max(0, s.fish.indexOf(f)); Home.enter(); Decorate.open(f, null, id(i)); };
    if (at) { toast(`${nameOfFish(at)}의 어항에 있어요`, 2600); return go(at); } World.pickFish('누구 어항에 놓을까요', L, go);
  }

  // ---------- 유리 불기 ----------
  // 꾹 누르는 동안 유리가 커지고, 점선에 닿을 때 손을 떼면 된다. 세 번 불면 모양이 된다. 뒤에 여는 모양일수록 점선이 더 움직이고 알맞은 폭이 좁다. 망쳐도 별 하나짜리 장식은 남는다
  const HEAT = '255,150,50', need = m => m >= 5 ? 3 : m >= 3 ? 2 : 1;
  function blow(i, f) {
    const cols = colors(f), lv = ORDER.indexOf(i) / (COUNT - 1), GOAL = [54, 80, 108].map(v => v + (Math.random() - .5) * 12), SWAY = [0, 5 + lv * 5, 8 + lv * 8], BEST = 4.6 - lv * 1.6, GOOD = 11 - lv * 4, OVER = 26;
    const b = BoonPlay.board(LIST[i][0], null, { bg: 'glass-room', tip: '꾹 눌러 불다가 점선에 닿으면 떼요', color: '#6b4c39', ic: 'glass', sound: 'shop', at: 1 }), g = b.g; b.p.el.classList.add('glplay');
    let r = 24, to = 24, step = 0, sum = 0, hold = 0, held = 0, rest = .7, t = 0, wob = 0, flash = 0, morph = 0, mood = '', tick = 0;
    const coin = el('b', {}, ''), row = el('div', { class: 'row' }), show = () => { const st = need(sum); row.replaceChildren(Easy.pips(st, 3, 'star')); coin.textContent = `+${pay(i, st)}`; }; b.top.append(row, pict('coin'), coin); show();
    const ring = () => GOAL[step] + Math.sin(t * (1.8 + step * .5 + lv)) * SWAY[step], mid = () => [b.W / 2, Math.max(150 * b.k + 40, b.H * .4)];
    function up() {                                                 // 손을 뗐다. 점선과의 차이로 0~2점
      if (!hold) return; hold = 0; if (held < .12) { to = r; return; } const e = Math.abs(r - ring()), m = e <= BEST ? 2 : e <= GOOD ? 1 : 0, big = r > ring(), [x, y] = mid(); sum += m; to = GOAL[step]; step++; rest = 1; flash = 1; wob = 1; show();
      mood = m === 2 ? '딱 맞아요!' : m ? '좋아요!' : big ? '조금 컸어요' : '조금 작았어요'; const top = y - (GOAL[step - 1] + 34) * b.k; b.say(mood, x, top < 110 ? y + (GOAL[step - 1] + 40) * b.k : top, m === 2 ? 1.25 : 1); m === 2 ? (Sound.snap(4), Sound.buzz(24)) : m ? Sound.good() : Sound.hmm(1); b.burst(x, y, m * 13 + 4, [...cols, '#fff6d8'], 120 + m * 60);
      if (step === 3) { morph = .001; b.tip(''); } else b.tip(['', '점선이 움직여요. 닿는 순간을 노려요', '마지막이에요'][step]);
    }
    const down = () => { if (step > 2 || rest > 0 || hold) return; hold = 1; held = 0; tick = r; };
    b.down = down; b.up = up; b.p.el.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); down(); } }); b.p.el.addEventListener('keyup', e => { if (e.key === ' ') { e.preventDefault(); up(); } });
    b.test = () => ({ r, ring: step < 3 ? ring() : 0, step, rest, hold, sum }); Glass.now = b;
    b.run(dt => {
      b.back(); t += dt; rest = Math.max(0, rest - dt); flash = Math.max(0, flash - dt * 2.2); wob = Math.max(0, wob - dt * 1.3); const k = b.k, [x, y] = mid();
      if (hold) { held += dt; r += (20 + Math.min(1, held / .8) * (62 + lv * 30)) * dt; to = r; if (r - tick > 7) { tick = r; Sound.tick((r - 24) / 90); } if (r > ring() + OVER) up(); } else r += (to - r) * (1 - Math.exp(-dt * 6));
      const R = r * k, hot = step < 3 ? hold ? 1 : .55 + Math.sin(t * 3) * .08 : Math.max(0, .6 - morph), sq = 1 + Math.sin(t * (hold ? 17 : 5)) * (hold ? .012 : .006) + Math.sin(wob * 14) * wob * .07;
      // 대롱은 위에서 내려오고 유리는 그 끝에 달려 있다
      if (morph < .5) { const w = Math.max(260 * k, y + 60); g.save(); g.translate(x, y - R * .9 - w / 2); g.rotate(Math.PI / 2); Pics.draw(g, 'glpipe', w); g.restore(); }
      glow(x, y, R * 2.3, hot * .42);
      if (morph < .5) { put(g, 'glball', cols, x, y, R * 2, { n: step, sx: sq, sy: 2 - sq }); if (hot > 0) { g.save(); const q = g.createRadialGradient(x, y + R * .2, 0, x, y, R); q.addColorStop(0, `rgba(255,176,70,${hot * .42})`); q.addColorStop(1, `rgba(${HEAT},${hot * .12})`); g.fillStyle = q; g.beginPath(); g.arc(x, y, R * .97, 0, 7); g.fill(); g.restore(); } }
      if (step < 3 && !(rest > .35 && step)) { const q = ring() * k, near = Math.abs(r - ring()) <= GOOD; g.save(); g.lineWidth = px() ? 4 : 3.5; g.setLineDash([9 * k, 8 * k]); g.lineDashOffset = -t * 14; g.strokeStyle = 'rgba(48,28,18,.55)'; g.beginPath(); g.arc(x, y + 1.5, q, 0, 7); g.stroke(); g.strokeStyle = near ? '#ffe27a' : '#fffaf0'; g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); g.restore(); }
      if (flash && step < 3) { g.strokeStyle = `rgba(255,248,214,${flash})`; g.lineWidth = 6 * flash; g.beginPath(); g.arc(x, y, R * (1 + (1 - flash) * .6), 0, 7); g.stroke(); }
      if (morph) {
        const was = morph; morph += dt; const e = clamp((morph - .5) / .45, 0, 1), z = 1 + Math.sin(Math.min(1, e) * Math.PI) * .16, n = Math.min(250 * k, b.W * .7); if (was < .5 && morph >= .5) { Sound.reveal(); Sound.buzz(30); b.burst(x, y, 40, [...cols, '#ffffff'], 260); }
        if (morph >= .5) { put(g, id(i), cols, x, y, n * (.55 + .45 * e) * z, { turn: Math.sin(e * 9) * (1 - e) * .12 }); } const a = morph < .5 ? ease(.25, .5, morph) : 1 - ease(.5, .9, morph); if (a > 0) glow(x, y, n * .9, a, '255,250,232');
        if (morph > 2 && !b.over) { b.close(); result(i, f, cols, need(sum)); }
      }
    });
    function glow(x, y, R, a, c = HEAT) { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${clamp(a, 0, 1)})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  }
  // 받을 것은 바로 저장한다. 같은 모양이 이미 있을 때만 어느 것을 남길지 고른다. 고르지 않고 닫으면 전 것이 남는다
  function result(i, f, cols, st) {
    const s = S(), t = T(), old = peek()[i], fresh = !regs()[i], coin = pay(i, st), piece = { c: cols, st, day: s.day, n: nameOfFish(f) }; s.today.glass = (s.today.glass || 0) + 1; s.coin += coin; Core.love(f, 2); t.glass = t.glass || {}; let gift = null;
    if (fresh) { t.regs = t.regs || {}; t.regs[i] = { day: s.day, f: f.id }; setTimeout(() => Diary.find(1, '새 단골이 유리 상자 밑에 두고 간'), 900); if (Object.keys(t.regs).length === COUNT) { gift = 'pavilion'; s.decor[gift] = (s.decor[gift] || 0) + 1; } }
    const keep = () => { t.glass[i] = piece; s.decor[id(i)] = 1; Core.save(); Pics.came.forEach(f => f()); }; if (!old) keep(); Core.save(); Sound.win(st);
    const loot = el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${coin}`), !old ? Easy.loot(icon1('glfish', 56), '모은 장식', `${made()}/${COUNT}`, 1) : null, gift ? Easy.loot(Easy.decor(gift, 60), Core.decorOf(gift).name, '+1', 2) : null);
    const side = (w, name) => el('div', { class: 'glside' }, el('b', {}, name), pic(i, 132, w.c), Easy.pips(w.st, 3, 'star'), el('small', {}, w.n));
    const p = sheet(old ? '어느 것을 남길까요' : `${josa(LIST[i][0], '이', '가')} 됐어요`, [old ? el('div', { class: 'two' }, side(old, '전 것'), side(piece, '새 것')) : el('div', { class: 'glbig' }, pic(i, BIG(), cols), Easy.pips(st, 3, 'star')), old ? null : el('p', { class: 'center' }, `${LIST[i][1]}: "${LIST[i][2]}"`), loot], { ic: 'glass', onclose: () => World.ui(), foot: [old ? el('div', { class: 'two' }, btn('전 것 그대로', () => { p.close(); open(); }, 'sub'), btn('새 것으로', () => { keep(); p.close(); open(); })) : el('div', { class: 'two' }, btn('공방으로', () => { p.close(); open(); }, 'sub'), btn('어항에 놓기', () => { p.close(); place(i); }))] }); Sound.hold('shop', p.el);
  }
  // 마을 이름표의 점: 아직 안 만든 모양이 있고 오늘 하나도 안 만들었을 때만
  const waiting = () => !S().today.glass && made() < COUNT;
  return { LIST, ORDER, open, put, blow, look, place, colors, tint, peek, made, left, open1, waiting, pay, need, result, now: null };
})();
