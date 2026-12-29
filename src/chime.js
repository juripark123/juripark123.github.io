// 유리 풍경: 유리 공방의 끝없는 놀이. 꾹 눌러 유리를 불고 점선에 닿을 때 떼면 구슬이 줄에 하나씩 이어진다. 다 이으면 구슬 크기가 음이 되어 울린다
// 곁의 어항에서 베타가 유리를 보러 올 때 딱 맞추면, 유리에 비친 제 모습에 지느러미를 펼친다(실제 베타도 비친 모습에 지느러미를 펼친다)
// S.town.chime = { best: 가장 많이 이은 구슬, n: 한 판 수, day: 날, got: 그날 받은 걸음 수, hue: { 빛깔: { n: 구슬, b: [[크기, 갈래], …], c: 빛깔 셋, f: 베타 번호, who: 이름, day } }, all: 열 빛깔 선물을 받음 }. 없어도 열린다
const Chime = (() => {
  // ---------- 규칙 (화면 없이도 돈다. test/chime.test.js, 합치기/유리풍경/sim.js) ----------
  // 꾹 누르면 유리가 커지고 떼면 그 크기로 굳는다. 작은 점선은 한 개, 금빛 점선은 두 개. 어긋난 만큼 숨이 줄고, 딱 맞으면 숨이 돌아온다. 숨이 다하면 끝
  const FULL = 100, R0 = 18, GAP = 5, MISS = 30, POP = 13, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // 다섯 번마다 유리의 버릇이 하나씩 바뀐다. sway 점선이 움직임, hide 누르면 점선이 숨음, melt 떼고도 조금 더 커짐, beat 커지는 빠르기가 두근거림
  const WAY = { still: '', sway: '점선이 움직여요', hide: '누르면 점선이 숨어요', melt: '떼도 조금 더 커져요', beat: '두근두근 커져요' }, ONE = ['sway', 'hide', 'beat', 'melt'];
  const LOOK = { calm: 5, curious: 3, shy: 6, brave: 4, glut: 5 };   // 몇 번마다 유리를 보러 오는지
  const best = n => Math.max(2, 4.4 - n * .045), ok = n => Math.max(5, 11 - n * .1), haste = n => 1 + Math.min(1.15, n * .023);
  function waysAt(k, rnd, was) { if (k < 1) return []; const L = ONE.filter(w => !was.includes(w)), a = k <= 4 ? ONE[k - 1] : L[rnd() * L.length | 0]; if (k < 6) return [a]; const M = ONE.filter(w => w !== a); return [a, M[rnd() * M.length | 0]]; }
  // charms: 만들어 둔 모양 [[번호, 별], …]. 구슬 열 개마다 하나씩 달리며 숨을 돌려준다
  function game({ look = 5, charms = [], rnd = Math.random } = {}) {
    const q = { n: 0, turn: 0, breath: FULL, r: R0, hold: 0, held: 0, t: 0, combo: 0, over: false, ways: [], beads: [], mirror: 0, perfect: 0, charm: 0, visit: false, ring: null, last: null };
    let left = look;
    const has = w => q.ways.includes(w), next = () => {
      if (q.turn % GAP === 0) q.ways = waysAt(q.turn / GAP, rnd, q.ways); const a = 34 + rnd() * 24, two = q.turn >= 3 && rnd() < .6;
      q.ring = { a, b: two ? a + 27 + rnd() * 11 : 0, ph: rnd() * 6 }; q.r = R0; q.held = 0; q.hold = 0; q.visit = --left <= 0; if (q.visit) left = look; };
    q.off = () => has('sway') ? Math.sin(q.t * (1.7 + Math.min(1.3, q.turn * .02)) + q.ring.ph) * (4.5 + Math.min(4, q.turn * .06)) : 0; q.marks = () => [q.ring.a + q.off(), q.ring.b ? q.ring.b + q.off() : 0];
    q.seen = () => !has('hide') || !q.hold ? 1 : clamp(1 - q.held / .3, 0, 1); q.speed = () => (26 + (q.r - R0) * .62 + Math.min(1, q.held / .5) * 26) * haste(q.turn) * (has('beat') ? 1 + .55 * Math.sin(q.held * 11) : 1); q.melt = () => has('melt') ? 6 : 0;
    q.down = () => { if (q.over || q.hold) return false; q.hold = 1; q.held = 0; return true; };
    // 손을 뗌: { kind: 2 딱, 1 좋음, 0 깨짐, gold, e: 어긋남, mirror, charm, add }
    q.up = pop => {
      if (!q.hold) return null; q.hold = 0; if (!pop && q.held < .09) { q.r = R0; return null; } q.r += pop ? 0 : q.melt(); const [a, b] = q.marks(), gold = b && Math.abs(q.r - b) < Math.abs(q.r - a), e = q.r - (gold ? b : a), d = Math.abs(e), B = best(q.turn), O = ok(q.turn), kind = pop ? 0 : d <= B ? 2 : d <= O ? 1 : 0;
      const o = { kind, gold: !!gold, e, add: 0, mirror: false, charm: -1, r: q.r }; if (kind) {
        o.add = gold ? 2 : 1; if (kind === 2) { q.perfect++; q.combo++; q.breath += 4 + Math.min(6, q.combo); if (q.visit) { o.mirror = true; q.mirror++; o.add++; q.breath += 12; } } else { q.combo = 0; q.breath -= 3 + (d - B) / (O - B) * 11; }
        const was = q.n; q.n += o.add; q.beads.push([Math.round(q.r), o.mirror ? 2 : gold ? 1 : 0]); if (charms.length && Math.floor(q.n / 10) > Math.floor(was / 10)) { const c = charms[q.charm++ % charms.length]; o.charm = c[0]; q.beads.push([44, 3 + c[0]]); q.breath += 6 + c[1] * 4; }
      } else { q.combo = 0; q.breath -= MISS; }
      q.breath = Math.min(FULL, q.breath); q.turn++; q.last = o; if (q.breath <= 0) { q.breath = 0; q.over = true; } else next(); return o;
    };
    // 시간이 흐른다. 너무 커지면 저절로 터진다
    q.step = dt => { q.t += dt; if (!q.hold || q.over) return null; q.held += dt; q.r += q.speed() * dt; const [a, b] = q.marks(); return q.r > (b || a) + POP ? q.up(true) : null; };
    next(); return q;
  }

  // ---------- 기록과 받는 것 ----------
  const S = () => Core.S, V = () => ({ best: 0, n: 0, day: 0, got: 0, hue: {}, ...((S().town || {}).chime || {}) }), px = () => View.style === 'px', TAU = Math.PI * 2, ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const GIVE = [[10, 20], [20, 30], [35, 40]], STAR = [20, 40], HUNG = 15, NEW = 50, ALL = 300, KEEP = 60, got = () => V().day === S().day ? V().got : 0;
  const huesOf = f => [...new Set([See.main(f, 'cb'), See.main(f, 'cf')])].filter(Boolean), hung = v => ((V().hue[v] || {}).n || 0) >= HUNG, count = () => See.KEYS.filter(hung).length;
  const note = r => clamp(9 - Math.round((r - 34) / 7), 0, 9), mix = (c, i) => i % 3 === 1 ? [c[1], c[0], c[2]] : i % 3 === 2 ? [c[0], c[2], c[1]] : c;

  // ---------- 그림: 구슬은 공방의 유리 그림(glball, gl0~gl11)에 베타 빛깔을 입힌 것 ----------
  function bead(g, [r, kind], i, c, f, x, y, d, turn = 0) {
    if (kind > 2) return void Glass.put(g, 'gl' + (kind - 3), mix(c, i), x, y, d * 1.12, { turn }); Glass.put(g, 'glball', mix(c, i), x, y, d, { turn });
    if (kind === 2 && f) mirror(g, f, x, y, d, .92); if (kind === 1) Glass.put(g, 'glball', mix(c, i + 1), x + d * .43, y + d * .36, d * .42);
  }
  function mirror(g, f, x, y, d, a) { const s = View.snap(f, 132, 99, { flare: 1 }), w = d * .84; g.save(); g.globalAlpha = a; g.beginPath(); g.arc(x, y, d * .44, 0, TAU); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(s, x - w / 2, y - w * .375, w, w * .75); g.restore(); }
  // 이은 구슬 모두를 나뭇가지에 걸어 보인다. 울리는 구슬은 톡 튄다
  function hang(g, W, H, beads, c, f, at = -9, t = 0) {
    const n = beads.length, top = 13; g.save(); g.translate(W / 2, top); Pics.draw(g, 'branch', W * .98); g.restore(); if (!n) return; const size = b => (b[0] + 26) * (b[1] > 2 ? 1.2 : 1), cut = rows => { const per = Math.ceil(n / rows), R = Array.from({ length: rows }, (_, j) => beads.slice(j * per, (j + 1) * per)).filter(L => L.length); return { R, k: Math.min((H - top - 14) / rows / 118, ...R.map(L => W * .93 / L.reduce((a, b) => a + size(b), 0))) }; };
    const { R, k } = [1, 2, 3, 4, 5].map(cut).reduce((a, b) => b.k > a.k ? b : a), rows = R.length; let i = 0;   // 구슬이 가장 크게 보이는 줄 수
    R.forEach((L, j) => { const w = L.reduce((a, b) => a + size(b), 0) * k; let x = (W - w) / 2; for (const b of L) { const d = size(b) * k, u = (x + d / 2 - W / 2) / (W / 2), hit = clamp(1 - Math.abs(at - i) / 1.6, 0, 1), y = top + 8 + (H - top - 12) * (j + .5) / rows + (1 - u * u) * 9 - 4 + Math.sin(t * 1.4 + i * .5) * 1.2 - hit * 7; bead(g, b, i, c, f, x + d / 2, y, d * (1 + hit * .16), Math.sin(t * 1.1 + i) * .04); x += d; i++; } });
  }
  // 누르면 처음부터 다시 울린다
  function song(rec, w = 330, h = 176, auto = 1) {
    const f = Core.byId(rec.f), cv = el('canvas', { width: w * 2, height: h * 2, class: 'chsong', role: 'button', tabindex: 0, 'aria-label': `구슬 ${rec.n}개를 이은 유리 풍경. 누르면 울려요`, style: 'width:100%;display:block' }), g = cv.getContext('2d'); let at = auto ? -5 : 1e3, last = -1, t = 0; const play = () => { at = -1; last = -1; }; cv.onclick = play; cv.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } };
    Games.run(cv, dt => { t += dt; at += dt / .15; const i = Math.floor(at); if (i !== last && i >= 0 && i < rec.b.length) { last = i; Sound.glow(note(rec.b[i][0])); } g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, w, h); hang(g, w, h, rec.b, rec.c, f, at, t); }); return cv;
  }

  // ---------- 공방 창에 들어가는 자리 ----------
  function bar(from) {
    const v = V(), hues = See.KEYS.map(k => { const r = v.hue[k], ok = hung(k); return el('button', { type: 'button', class: 'chhue' + (ok ? ' on' : ''), 'aria-label': `${See.HUES[k][0]}. ${r ? `구슬 ${r.n}개` : '아직 없어요'}`, onclick: () => { Sound.tap(); r ? look(k, from) : toast(`${See.HUES[k][1]} 베타와 유리 풍경을 이어 봐요`, 3000); } }, el('span', { class: 'chdot' }, See.dot(k), ok ? icon('check') : null), el('small', {}, See.HUES[k][0]), el('b', {}, r ? `${Math.min(r.n, 999)}` : '0')); });
    return el('section', { class: 'chbar' }, el('div', { class: 'row chhead' }, el('div', { class: 'grow' }, el('b', { class: 'chname' }, '유리 풍경'), el('small', {}, v.n ? `최고 ${v.best}개` : '유리를 불어 구슬을 이어요')), btn(v.n ? '또 잇기' : '구슬 잇기', () => { Sound.tap(); start(from); })), el('div', { class: 'row chgoal' }, el('span', { class: 'grow' }, `${HUNG}개 이은 빛깔 ${count()} / ${See.KEYS.length}`), v.all ? icon('check') : el('span', { class: 'row' }, '다 모으면', pict('coin'), el('b', {}, '+' + ALL))), el('div', { class: 'chhues' }, hues));
  }
  function look(k, from) { const r = V().hue[k]; const p = sheet(`${See.HUES[k][0]} 유리 풍경`, [el('div', { class: 'tank chshow' }, song(r)), el('p', { class: 'center' }, el('b', {}, r.who), josa(r.who, '과', '와').slice(r.who.length) + ` 이은 구슬 ${r.n}개`), r.n < HUNG ? el('p', { class: 'center muted' }, `${HUNG}개를 이으면 완성이에요`) : null], { ic: 'glass', foot: [btn('또 잇기', () => { p.close(); start(from); }, 'wide')] }); Sound.hold('shop', p.el); }
  function start(from) {
    const L = S().fish.filter(f => !Health.sick(f)); if (!L.length) return toast('아픈 베타가 나으면 함께 해요', 3000);
    World.pickFish('누구와 이을까요', L, f => { from && from.close(); play(f); }, f => el('span', { class: 'hues chpick' }, huesOf(f).map(k => { const d = See.dot(k); if (!hung(k)) d.classList.add('hit'); return d; }), huesOf(f).some(k => !hung(k)) ? el('small', {}, '새 빛깔') : null), null, { say: '베타의 빛깔이 구슬에 물들어요' });
  }

  // ---------- 놀이 ----------
  let peek = null;
  function play(f) {
    const cols = Glass.colors(f), charms = Glass.ORDER.filter(i => Glass.peek()[i]).map(i => [i, Glass.peek()[i].st || 1]), q = game({ look: LOOK[f.temper] || 5, charms }), was = V(), had = got();
    const b = BoonPlay.board('유리 풍경', null, { bg: 'glass-room', tip: '꾹 눌러 불다가 점선에 닿으면 떼요', color: '#6b4c39', ic: 'glass', sound: 'shop', at: 1 }), g = b.g, tank = {}; b.p.el.classList.add('glplay', 'chplay'); peek = { q, b };
    const num = el('b', { class: 'chnum' }, '0'), breath = el('i', {}), air = el('span', { class: 'pbar chair', role: 'img', 'aria-label': '남은 숨' }, breath), left = el('div', { class: 'chleft' }); b.top.append(el('div', { class: 'chtop' }, el('div', { class: 'row' }, num, el('small', {}, was.best ? `최고 ${was.best}` : '구슬')), el('div', { class: 'row' }, el('small', {}, '숨'), air))); b.top.parentNode.append(left);
    const gain = Reward.show({ host: left }).steps(GIVE.map(([at, n]) => ({ at, ic: 'coin', n })).slice(had)); gain.set(0, '개');
    let rest = .5, t = 0, wob = 0, flash = 0, kick = 0, shift = 0, fly = null, crack = null, tick = 0, done = 0, near = 0, wide = 0, told = 0, wayWas = '', fx = 0, rec1 = 0, tipT = 0, lost = 0; const chain = [];
    const say = (s, z = 1) => { const [x, y] = mid(); const top = y - 116 * b.k; b.say(s, x, top < 118 ? y + 122 * b.k : top, z); }, tip = (s, sec = 3.2) => { b.tip(s); tipT = sec; };
    const feet = () => { const B = b.box || [0, 0, b.W, b.H]; return Math.min(b.H - 14, B[1] + B[3] * .815); }, tw = () => Math.min(140, 124 * b.k), th = () => tw() * .82, mid = () => [b.W / 2 + Math.min(52 * b.k, b.W * .13), Math.max(60 + 100 * b.k, Math.min(b.H * .42, feet() - th() - 112 * b.k))], cx = () => mid()[0] - 152 * b.k, CH = .37, high = r => (r[1] > 2 ? 58 : r[0] * 2 * CH + 8) * b.k;
    function show() { num.textContent = q.n; breath.style.width = q.breath + '%'; breath.classList.toggle('low', q.breath < 34); gain.set(q.n, '개'); }
    function hint() { const w = q.ways.join(); if (q.turn && w !== wayWas) { wayWas = w; tip(q.ways.map(k => WAY[k]).join(', ')); Sound.tick(1); } else if (q.n && tipT <= 0 && q.visit && told < (was.n < 2 ? 2 : 1)) { told++; tip(`${josa(nameOfFish(f), '이', '가')} 봐요. 딱 맞추면 비쳐요`); } else if (q.turn === 3 && was.n < 3 || q.ring.b && !fx) { fx = 1; tip('큰 금빛 점선에 맞추면 구슬 두 개'); } }
    function after(o) {
      if (!o) return; if (!o.kind && !q.n && was.n < 2) { q.breath = 100; q.turn = 0; tip(o.e > 0 ? '너무 컸어요. 점선에 닿을 때 떼요' : '너무 작았어요. 점선까지 꾹 눌러요', 5); } else if (o.kind) b.tip(''); else if (was.n < 2 && !lost) { lost = 1; tip('어긋나면 숨이 줄어요. 다 닳으면 끝나요', 4); } const [x, y] = mid(); rest = .5; near = 0; if (o.mirror) wide = 1.5;
      if (o.kind) {
        const L = q.beads.slice(-(o.charm >= 0 ? 2 : 1)), i0 = q.beads.length - L.length; fly = L.map((r, j) => ({ b: r, i: i0 + j, t: -j * .16, x, y })); wob = 1; flash = o.kind === 2 ? 1 : .4; Sound.glow(note(o.r)); if (o.kind === 2) { Sound.snap(Math.min(8, q.combo)); Sound.buzz(o.mirror ? 34 : 18); } b.burst(x, y, o.kind === 2 ? 20 : 7, [...cols, '#fff6d8'], 130 + o.kind * 40);
        say(o.mirror ? '비쳤어요! +' + o.add : o.kind === 2 ? q.combo > 1 ? `딱 맞아요! ${q.combo}번째` : '딱 맞아요!' : o.gold ? '좋아요! +2' : Math.abs(o.e) > ok(q.turn - 1) * .7 ? o.e > 0 ? '조금 컸어요' : '조금 작았어요' : '좋아요!', o.kind === 2 ? 1.2 : .95); if (o.mirror) Sound.good();
        if (was.best && !rec1 && q.n > was.best) { rec1 = 1; Sound.big(); tip('새 기록이에요!'); }
      } else { crack = { t: 0, r: o.r, x, y, L: Array.from({ length: 9 }, (_, i) => [i / 9 * TAU + Math.random() * .5, .6 + Math.random() * .7]) }; Sound.no(); Sound.buzz(40); say(o.e > 0 ? '너무 컸어요' : '너무 작았어요', 1.05); }
      show(); if (q.over) { done = .001; Sound.finish(); b.tip(''); } else hint();
    }
    const down = () => { if (done || rest > .12) return; if (q.down()) { tick = q.r; if (!q.turn) b.tip(''); } }, up = () => { after(q.up()); };
    b.down = down; b.up = up; b.p.el.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); down(); } }); b.p.el.addEventListener('keyup', e => { if (e.key === ' ') { e.preventDefault(); up(); } });
    // 처음 두 판의 첫 구슬: 그림 손이 꾹 눌렀다가 점선에서 떼는 것을 되풀이해 보여 준다
    let hand = was.n < 2 ? el('i', { class: 'hand pict p-hand show', 'aria-hidden': 'true' }) : null, demo = 0; if (hand) b.top.parentNode.append(hand);
    let ended = 0; b.left = () => { if (ended) return; ended = 1; q.n ? finish(q, f, cols) : Glass.open(); };       // 그만두어도 이은 만큼 남는다
    show();
    b.run(dt => {
      dt = Math.max(0, dt); b.back(); t += dt; rest = Math.max(0, rest - dt); flash = Math.max(0, flash - dt * 2.4); wob = Math.max(0, wob - dt * 1.6); kick = Math.max(0, kick - dt * .8); wide = Math.max(0, wide - dt); if (tipT && (tipT -= dt) <= 0) { tipT = 0; b.tip(''); } const k = b.k, [x, y] = mid(); after(q.step(dt));
      // 곁의 어항. 보러 올 때는 앞으로 다가온다
      near += ((q.visit || wide ? 1 : 0) - near) * (1 - Math.exp(-dt * 5)); drawTank(g, f, tank, x + 12 * k, feet(), tw(), th(), t, near, wide);
      // 이어진 구슬 줄: 가지에서 내려오고, 길어지면 위로 올라간다
      const X = cx(), y0 = Math.max(88, y - 118 * k), room = feet() - 24 * k - y0; for (const o of fly || []) { o.t += dt; if (o.t >= .3 && !o.in) { o.in = 1; chain.push(o.b); kick = 1; Sound.tick(.6); if (o.b[1] > 2) b.burst(X, y0 + room * .8, 12, cols, 120); } } if (fly && fly.every(o => o.in)) fly = null;
      const total = chain.reduce((a, r) => a + high(r), 0), to = Math.min(0, room - total); shift += (to - shift) * (1 - Math.exp(-dt * 9)); let yy = y0 + 8 * k + shift; const end = yy + total;
      g.save(); g.beginPath(); g.rect(0, y0 - 2 * k, b.W, b.H); g.clip(); const base = q.beads.length - chain.length - (fly ? fly.filter(o => !o.in).length : 0); chain.forEach((r, i) => { const h = high(r), Y = yy + h / 2; yy += h; if (Y < y0 - h || Y > b.H + h) return; const deep = clamp((Y - y0) / room, 0, 1); bead(g, r, base + i, cols, f, X + Math.sin(t * 1.5 - deep * 2.4) * (1.5 + kick * 6) * deep * k, Y, h * (r[1] > 2 ? .96 : 1.06)); }); g.restore();
      g.save(); g.translate(X, y0); Pics.draw(g, 'branch', 128 * k); g.restore();
      for (const o of fly || []) if (!o.in && o.t >= 0) { const e = ease(0, .3, o.t), s0 = o.b[1] > 2 ? 90 * k : o.b[0] * 2 * k, s1 = high(o.b); bead(g, o.b, o.i, cols, f, o.x + (X - o.x) * e, o.y + (Math.min(end, y0 + room) - o.y) * e - Math.sin(e * Math.PI) * 26 * k, s0 + (s1 - s0) * e); }
      if (done) { done += dt; if (done > .9 && !b.over) b.close(); if (crack) shards(dt); return; }
      // 대롱과 유리
      if (hand && q.n) { hand.remove(); hand = null; demo = 0; } if (hand) hand.hidden = !!q.hold || rest > 0; if (hand && q.hold) demo = 0; else if (hand) { const c = t / 2.6 % 1, on = c > .16 && c < .72; demo = c < .16 ? 0 : c < .66 ? (c - .16) / .5 : c < .8 ? 1 : 0; hand.style.transform = `translate(${x + 10 * k}px,${y + (on ? 12 : -6) * k}px) scale(${on ? .9 : 1})`; }
      const R = (q.r + (q.marks()[0] - q.r) * demo) * k, hot = q.hold ? 1 : .5 + Math.sin(t * 3) * .08, born = rest > .2 ? 0 : 1 - rest / .2, sq = 1 + Math.sin(t * (q.hold ? 17 : 5)) * (q.hold ? .012 : .008) + Math.sin(wob * 14) * wob * .05, w = Math.max(230 * k, y + 60); if (crack) shards(dt);
      g.save(); g.globalAlpha = 1; g.translate(x, y - R * .9 - w / 2); g.rotate(Math.PI / 2); Pics.draw(g, 'glpipe', w); g.restore(); glow(g, x, y, R * 2.2, hot * .4);
      if (born) { Glass.put(g, 'glball', mix(cols, q.beads.length), x, y, R * 2 * born, { n: q.hold ? 2 : 1, sx: sq, sy: 2 - sq }); const h = g.createRadialGradient(x, y + R * .2, 0, x, y, R * born); h.addColorStop(0, `rgba(255,176,70,${hot * .36})`); h.addColorStop(1, 'rgba(255,150,50,.05)'); g.fillStyle = h; g.beginPath(); g.arc(x, y, R * .97 * born, 0, TAU); g.fill(); if (q.visit && R > 14) mirror(g, f, x, y, R * 2, .5); }
      if (q.hold && q.r - tick > 7) { tick = q.r; Sound.tick((q.r - 18) / 90); }
      if (rest < .3) { const [a, c] = q.marks(), see = q.seen() * (1 - rest / .3), B = ok(q.turn); if (see > 0) { g.globalAlpha = see; dots(a, Math.abs(q.r - a) <= B, 0); if (c) dots(c, Math.abs(q.r - c) <= B, 1); g.globalAlpha = 1; } }
      if (flash) { g.strokeStyle = `rgba(255,248,214,${flash})`; g.lineWidth = 6 * flash; g.beginPath(); g.arc(x, y, (44 + (1 - flash) * 74) * k, 0, TAU); g.stroke(); }
      function dots(v, on, gold) { const r = v * k; g.lineWidth = gold ? 4.5 : 3.5; g.setLineDash(gold ? [13 * k, 7 * k] : [9 * k, 8 * k]); g.lineDashOffset = (gold ? 1 : -1) * t * 14; g.strokeStyle = 'rgba(48,28,18,.6)'; g.beginPath(); g.arc(x, y + 1.5, r, 0, TAU); g.stroke(); g.strokeStyle = on ? '#ffffff' : gold ? '#ffcf45' : '#fff3dc'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.setLineDash([]); if (gold) { const n = 24 * k, u = -.72, X1 = x + Math.cos(u) * r, Y1 = y + Math.sin(u) * r; Glass.put(g, 'glball', ['#ffcf45', '#ffe79a', '#ffffff'], X1 - n * .3, Y1, n); Glass.put(g, 'glball', ['#ffcf45', '#ffe79a', '#ffffff'], X1 + n * .4, Y1 + n * .2, n * .8); } }
      function shards(dt) { crack.t += dt; const e = crack.t / .7; if (e >= 1) { crack = null; return; } g.save(); g.globalAlpha = 1 - e; for (const [a, v] of crack.L) { const d = crack.r * k * (.5 + e * v * 1.5), n = crack.r * k * .42 * v; Glass.put(g, 'glball', cols, crack.x + Math.cos(a) * d, crack.y + Math.sin(a) * d + e * e * 130 * k, n); } g.restore(); }
    });
  }
  const glow = (g, x, y, R, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(255,150,50,${clamp(a, 0, 1)})`); q.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
  const glassIm = {}; function drawTank(g, f, o, x, foot, w, h, t, near, wide) {
    const k = View.style, im = glassIm[k] || (() => { const i = glassIm[k] = new Image(); i.onload = () => { i.ok = 1; }; i.onerror = () => setTimeout(() => delete glassIm[k], 9000); i.src = `art/flow/${k}-smalltank.webp`; return i; })(); if (!im.ok) return; const l = x - w / 2, y = foot - h, a = im.width / 2; g.save(); g.imageSmoothingEnabled = !px(); g.drawImage(im, 0, 0, a, im.height, l, y, w, h);
    const s = View.snap(f, 132, 99, { flare: wide ? 1 : .35 }), z = w * (.62 + near * .22), sx = Math.sin(t * .7) * w * .13 * (1 - near) - near * w * .02, sy = Math.sin(t * 1.3) * h * .035 - near * h * .03, dir = near > .5 ? 1 : Math.cos(t * .7) > 0 ? -1 : 1;
    o.d = (o.d == null ? dir : o.d + (dir - o.d) * .12); g.imageSmoothingEnabled = true; g.save(); g.beginPath(); g.rect(l + 3, y + h * .12, w - 6, h * .84); g.clip(); g.translate(l + w / 2 + sx, y + h * .52 + sy); g.scale(dir, 1); g.drawImage(s, -z / 2, -z * .375, z, z * .75); g.restore(); g.imageSmoothingEnabled = !px(); g.drawImage(im, a, 0, a, im.height, l, y, w, h); if (near > .05) { g.globalAlpha = near * (.6 + .3 * Math.sin(t * 7)); g.lineWidth = 3; g.strokeStyle = '#ffe27a'; g.strokeRect(l - 2, y - 2, w + 4, h + 4); } g.restore();
  }

  // ---------- 끝 ----------
  function finish(q, f, cols) {
    const s = S(), v = V(), had = got(), n = q.n, T = s.town = s.town || {}, step = GIVE.filter(([at], i) => i >= had && n >= at), hues = huesOf(f), fresh = hues.filter(k => !hung(k) && n >= HUNG), rec = { n, b: q.beads.slice(0, KEEP), c: cols, f: f.id, who: nameOfFish(f), day: s.day }, hue = { ...v.hue }; let coin = step.reduce((a, x) => a + x[1], 0) + fresh.length * NEW; for (const k of hues) if (n > ((hue[k] || {}).n || 0)) hue[k] = rec;
    T.chime = { ...v, best: Math.max(v.best, n), n: v.n + 1, day: s.day, got: had + step.length, hue }; const all = !v.all && count() === See.KEYS.length; if (all) { T.chime.all = s.day; coin += ALL; } s.coin += coin; if (n >= 10) Core.love(f, 1); Core.save(); peek = null;
    const nextAt = GIVE[had + step.length], short = hues.find(k => !hung(k)), more = fresh.map((k, i) => el('span', { class: 'pgot1' }, See.dot(k), el('b', {}, `${See.HUES[k][0]} 풍경 완성 ${count() - fresh.length + i + 1}/${See.KEYS.length}`))); if (all) more.push(el('span', { class: 'pgot1' }, pict('coin'), el('b', {}, `열 빛깔을 다 모았어요 +${ALL}`))); if (q.mirror) more.push(el('span', { class: 'pgot1' }, el('b', {}, `비친 구슬 ${q.mirror}개`)));
    Play.result({ name: '유리 풍경', pic: song(rec, 330, innerHeight < 540 ? 76 : innerHeight < 640 ? 100 : 176), star: n >= STAR[1] ? 3 : n >= STAR[0] ? 2 : 1, big: `구슬 ${n}개`, best: v.best > 0 && n > v.best, top: Math.max(v.best, n) + '개', goal: [n, STAR, '개', Math.max(v.best, n)], coin, paid: 1, got: coin, spent: !nextAt && 'all', again: () => play(f), done: () => Glass.open(),
      line: !more.length && !short && !nextAt ? null : el('div', { class: 'pgain' }, more.length ? el('div', { class: 'row' }, more) : null, short ? el('small', { class: 'pmore1' }, `${HUNG}개를 이으면 ${See.HUES[short][0]} 풍경 완성`) : nextAt ? el('small', { class: 'pmore1' }, `오늘 ${nextAt[0]}개를 이으면 ${nextAt[1]}코인 더`) : null) });
  }
  return { game, best, ok, LOOK, WAY, V, GIVE, HUNG, bar, start, play, look, huesOf, count, peek: () => peek };
})();
