// 베타 쇼의 야생 부문. 화려함이 아니라 살던 물가의 빛, 몸가짐, 건강한 모습을 본다. 무대와 심사는 showview.js, 규칙은 show.js
const WildShow = (() => {
  const S = () => Core.S, KIN = Land.KIN, home = f => Land.homeId(Genes.species(f)) || 'field';
  const kin = f => '야생 ' + Genes.kinName(Genes.species(f)), owned = () => S().fish.some(f => Genes.species(f)), met = () => Object.keys(S().stamps).some(k => k.startsWith('wild:') && k !== 'wild:moss');
  // 어항 뒤에 비치는 물가. 가장자리는 물빛으로 조금 어둡게 눌러 베타가 또렷하다
  const water = id => (g, W, H) => { Land.water(id)(g, W, H); const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, 'rgba(255,255,255,.12)'); l.addColorStop(1, 'rgba(10,40,50,.3)'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.strokeStyle = View.style === 'px' ? '#22303f' : '#6f9a99'; g.lineWidth = 5; g.strokeRect(0, 0, W, H); };

  // ---------- 짝 ----------
  // 같은 종의 다른 성별 가운데 함께 나갈 수 있는 아이들
  const mates = (f, d, practice) => S().fish.filter(x => x !== f && x.sex !== f.sex && Genes.species(x) === Genes.species(f) && Contest.can(x, d) && (practice || Contest.close(x, d))).sort((a, b) => (Core.mateOf(f) === b) - (Core.mateOf(f) === a) || b.love - a.love);
  function ask(f, L, go) {
    const m = L[0], tile = (name, more, fn, ...F) => el('button', { type: 'button', class: 'fishcard wpair', 'aria-label': name, onclick: () => { Sound.tap(); p.close(); fn(); } }, el('div', { class: 'tank' }, F.map(x => View.picture(x, F.length > 1 ? 110 : 150, F.length > 1 ? 82 : 112, { flare: .5 }))), el('b', {}, name), el('small', {}, more)), p = sheet('누가 나갈까요', [el('div', { class: 'two' }, tile('혼자', nameOfFish(f), () => go(null), f), tile('짝과 함께', `짝 점수 +${Contest.PAIR}`, () => go(m), f, m)), el('p', { class: 'center muted' }, `${nameOfFish(f)} · ${nameOfFish(m)}`)]);
  }

  // ---------- 1. 살던 물가 ----------
  function place(k) {
    const g = k.G, own = home(g.f), rest = Object.keys(KIN).filter(x => x !== own).sort(() => Math.random() - .5).slice(0, 2), L = [own, ...rest].sort(() => Math.random() - .5); let on = L[0];
    const show = id => { on = id; g.nature = id; stage.world(1, 1, water(id)); row.querySelectorAll('.swatch').forEach((b, i) => b.setAttribute('aria-pressed', String(L[i] === id))); };
    const thumb = id => { const c = el('canvas', { width: 132, height: 88 }); Land.water(id)(c.getContext('2d'), 132, 88); return c; };
    const row = el('div', { class: 'swatches wplace' }, L.map(id => el('button', { class: 'swatch', type: 'button', 'aria-label': Land.of(id).name, onclick: () => { Sound.tap(); show(id); } }, thumb(id), Land.of(id).name))), done = btn('이 물가로', async () => { if (g.over) return; const miss = on !== own; g.marks.color = miss ? 5 : 0; row.inert = done.inert = true; if (!miss) k.say(`${kin(g.f)}의 물가예요!`); else { show(own); k.say(`${Land.of(own).name}에서 왔어요`); } await new Promise(r => setTimeout(r, 900)); if (!k.gone(g) && await k.verdict(0, 'color', miss)) k.posture(); }, 'wide');
    g.step = 0; g.msg = el('p', {}, el('b', {}, `${kin(g.f)}, 어디에서 왔을까요?`)); k.hud('색', g.msg, row, done); show(on);
  }

  // ---------- 3. 건강한 모습: 심사위원이 보고 싶은 곳을 짚어 준다 ----------
  const PART = { eye: ['눈이 맑은지 볼까요?', '눈'], back: ['등지느러미를 볼까요?', '등지느러미'], tail: ['꼬리를 볼까요?', '꼬리'], scale: ['비늘이 고른지 볼까요?', '비늘'], under: ['배 아래 지느러미를 볼까요?', '배 아래 지느러미'] };
  // 지금 화면에서 그 부위가 있는 자리. 그림의 한가운데(500)를 기준으로 셈한다
  function spots(st) {
    const m = st.me, e = View.extent(st.f, st.stageOf), s = st.scaleOf(), h = Math.cos(st.fish.r ? st.fish.r.yaw(MID, st.t) : 0), z = s * m.near, x0 = m.x + (500 - (e.l + e.r) / 2) * s * h * .55, at = (u, v) => [x0 + (u - 500) * z * h, m.y + v * z], nose = e.r - 500;
    return { eye: at(500 + nose * .74, -8), back: at(455, -e.up * .62), tail: at(e.l + (500 - e.l) * .3, 0), scale: at(530, 12), under: at(440, e.dn * .55) };
  }
  function check(k) {
    const g = k.G, T = [3.6, 3, 2.5][g.lv], Q = Object.keys(PART).sort(() => Math.random() - .5), film = Q.map(() => el('i')), bar = el('i', { style: 'width:100%' }), J = g.judges[2], m = stage.me, z = (stage.u || stage.w) / 390, got = []; let n = -1, left = 0, rest = .8, slip = 0, pop = [], to = null, over = 0;
    g.step = 2; g.msg = el('p', {}, el('b', {}, '보고 싶은 곳을 콕 짚어 줘요')); k.hud('건강', g.msg, el('div', { class: 'wcheck', role: 'img', 'aria-label': '다섯 곳' }, film), el('div', { class: 'meter' }, bar)); stage.goal = null; stage.wander = false; stage.rest = null; stage.flaring = 0; g.spots = () => spots(stage); g.asked = () => rest > 0 || over ? null : Q[n];
    const speak = t => { J.e.classList.toggle('up', !!t); J.say.className = 'gaze' + (t ? ' talk' : ''); J.say.textContent = t; };
    const go = () => { const b = stage.limits(1); to = [m.x > stage.w / 2 ? b.l + stage.w * .06 : b.r - stage.w * .06, stage.h * (.4 + Math.random() * .22)]; }; go();
    const next = v => { got.push(v); film[n].className = v > .9 ? 'on' : v > 0 ? 'half' : 'no'; rest = .75; speak(''); if (n >= Q.length - 1) end(); };
    const end = async () => { over = 1; g.avg = got; g.marks.flare = Contest.flare(got.reduce((a, x) => a + x, 0) / got.length); await new Promise(r => setTimeout(r, 500)); if (!k.gone(g) && await k.verdict(2, 'flare')) { stage.on = {}; stage.wander = true; k.result(); } };
    const press = (x, y) => {
      if (over || rest > 0 || k.paused()) return; const P = spots(stage), near = Object.keys(P).map(id => [id, Math.hypot(P[id][0] - x, P[id][1] - y)]).sort((a, b) => a[1] - b[1]), want = Q[n], d = near.find(q => q[0] === want)[1];
      if (near[0][0] === want && d < 78 * z || d < 26 * z) { pop.push({ x: P[want][0], y: P[want][1], a: 1 }); stage.splash(...P[want], 7); Sound.good(); Sound.buzz(12); g.msg.replaceChildren(el('b', {}, slip ? '잘 찾았어요' : left / T > .3 ? '바로 찾았어요!' : '잘 찾았어요')); return next(slip ? .6 : left / T > .3 ? 1 : .8); }
      if (near[0][1] > 95 * z) return; slip = 1; Sound.no(); g.msg.replaceChildren(el('b', {}, `거기는 ${PART[near[0][0]][1]}예요`.replace('눈예요', '눈이에요').replace('비늘예요', '비늘이에요')));
    };
    stage.on = { idle: false, down: (x, y) => { press(x, y); return true; }, tick: dt => {
      if (k.gone(g) || k.paused()) return; const dx = to[0] - m.x, dy = to[1] - m.y, L = Math.hypot(dx, dy) || 1, v = Math.min([34, 46, 60][g.lv] * z, L * 2), q = Math.min(1, dt * 3); m.vx += (dx / L * v - m.vx) * q; m.vy += (dy / L * v - m.vy) * q; if (Math.abs(dx) > 14) m.face = Math.sign(dx); if (L < 14 * z) go();
      if (over) return; if (rest > 0) { rest -= dt; if (rest <= 0) { n++; slip = 0; left = T; speak(PART[Q[n]][1] + '?'); g.msg.replaceChildren(el('b', {}, PART[Q[n]][0])); Sound.tap(); } return; }
      if (stage.fish.r && Math.abs(Math.cos(stage.fish.r.yaw(MID, stage.t))) < .6) return;   // 돌아서는 동안에는 짚을 곳이 가려져서 시간을 멈춘다
      left -= dt; bar.style.width = Math.max(0, left / T) * 100 + '%'; if (left <= 0) { Sound.pop(); g.msg.replaceChildren(el('b', {}, '여기예요')); pop.push({ x: 0, y: 0, a: 1.4, id: Q[n] }); next(0); }
    }, draw: (c, dt) => { for (const p of pop) { p.a -= dt * 1.7; if (p.a > 0) { const q = p.id ? spots(stage)[p.id] : [p.x, p.y]; k.halo(c, q[0], q[1], stage.w * .07 * (1.7 - Math.min(1, p.a) * .7), Math.min(1, p.a)); } } pop = pop.filter(p => p.a > 0); } };
  }
  const TIP = { color: '모험에서 만난 물가를 떠올려요', swim: '시간 안에 고리를 더 많이 지나가요', flare: '심사위원이 말한 곳을 바로 짚어요' };
  return { home, kin, owned, met, water, mates, ask, place, check, spots, TIP };
})();
