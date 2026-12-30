// 베타 쇼의 마지막 심사: 부문마다 다른 놀이 여덟. 자유와 야생 부문은 예전 놀이 그대로다(showview.js, wildshow.js)
// 놀이는 모두 평균 v(0~1)를 내고 Contest.flare가 점수로 바꾼다. lv(0~2)는 그 부문에서 받은 금 리본만큼 오른다. 처음은 아주 쉽게 시작한다
const DivShow = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wait = ms => new Promise(r => setTimeout(r, ms)), px = () => View.style === 'px', avg = L => L.reduce((a, x) => a + x, 0) / L.length, k = () => (stage.u || stage.w) / 390, pick = L => L[Math.random() * L.length | 0];
  let K = null;                                                    // showview.js가 빌려주는 것
  // ---------- 함께 쓰는 것 ----------
  const lap = () => K.gone(K.G) || K.paused(), kind = g => g.pep * .03 + .06 * Contest.trust(g.f);   // kind: 오늘 돌본 만큼, 친한 만큼 너그럽다
  const calm = () => { stage.goal = null; stage.wander = false; stage.rest = null; stage.boost = 1; stage.flaring = 0; };
  // 낮은 화면과 넓은 화면에서도 꼬리와 표시가 어항 안에 들어오게 크기를 맞춘다
  const size = (z, most) => { stage.zoom = z; const s = stage.scaleOf(), q = most(View.extent(stage.f, 3)); if (s > q) stage.zoom = z * q / s; };
  const ahead = () => { stage.me.face = 1; stage.fish.ready().turn = { from: 0, to: 0, t0: -9 }; };
  const settle = (dt, x, y, r = 6) => { const m = stage.me, q = Math.min(1, dt * r); m.vx = m.vy = 0; m.x += (stage.w * x - m.x) * q; m.y += (stage.h * y - m.y) * q; };
  // 꼬리 뿌리의 화면 자리와 꼬리 길이
  const root = () => { const m = stage.me, e = View.extent(stage.f, 3), s = stage.scaleOf(); return [m.x + (500 - (e.l + e.r) / 2) * s * .55 - 172 * s, m.y, (328 - e.l) * s * .97]; };
  const dots = n => { const L = Array.from({ length: n }, () => el('i', {})), e = el('div', { class: 'dvdots', role: 'img', 'aria-label': '지금까지의 성적' }, L); return { e, set(i, v) { L[i].className = v > .9 ? 'a' : v > .5 ? 'b' : 'c'; } }; };
  const looks = (g, txt, cls = 'soon', i = 1) => { const j = g.judges[i]; j.e.classList.toggle('up', !!txt); j.say.className = txt ? 'gaze ' + cls : 'gaze'; j.say.textContent = txt; };
  const say = (g, t) => { g.msg.firstChild.textContent = t; };
  const ding = v => { if (v > .9) { Sound.good(); Sound.buzz(18); } else v > .5 ? Sound.pop() : Sound.no(); };
  // 꾹 누르거나 톡 누르는 단추. on(1) 누를 때, on(0) 뗄 때. 손이 단추 밖으로 미끄러져도 뗀 것을 안다
  function key(label, on, name) {
    const b = el('button', { class: 'btn hold dvbtn', type: 'button', 'aria-label': name || null }, el('span', {}, label)); let down = false;
    const set = v => { if (down === v) return; down = v; b.classList.toggle('on', v); on(v ? 1 : 0); };
    b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} set(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = () => set(false); b.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) set(true); } }; b.onkeyup = () => set(false); b.set = set; return b;
  }
  // PC: 화살표가 단추 노릇을 한다. keys.js보다 먼저 듣는다
  function arrows(map) {
    const f = e => { const b = map[e.code]; if (!b || e.ctrlKey || e.metaKey || e.altKey || K.paused()) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'keyup') b.set(false); else if (!e.repeat) b.set(true); };
    for (const t of ['keydown', 'keyup']) addEventListener(t, f, true); return () => { for (const t of ['keydown', 'keyup']) removeEventListener(t, f, true); };
  }
  // 놀이 하나를 연다: 제목, 안내, 단추. 끝나거나 그만두면 clean이 베타를 제 모습으로 돌린다
  function begin(g, text, body, off) {
    g.step = 2; g.msg = el('p', {}, el('b', {}, text)); K.hud(NAME[g.play], g.msg, ...body); crowd(g); calm(); stage.me.vx = stage.me.vy = 0;
    g.clean = () => { const m = stage.me, r = stage.fish && stage.fish.r; if (off) off(); if (m) { m.wide = 0; m.bow = null; m.sweep = 0; m.strike = null; m.near = 1; } if (r) r.quick = 0; stage.other = null; stage.hideMe = 0; g.clean = null; };
  }
  // 관객의 환호: 잘한 순간마다 별이 차고, 실수하면 조금 준다. 넷이 다 차면 끝에 환호 무대가 열린다. 점수에는 넣지 않는다
  const MOST = 4;
  function crowd(g) {
    const L = Array.from({ length: MOST }, () => el('i', {}, el('u', {}))), e = el('div', { class: 'chip dvcheer', role: 'img', 'aria-label': '관객의 환호' }, el('small', {}, '환호'), L), top = $('#ui .top'); top.insertBefore(e, top.lastChild); let n = 0;
    g.cheer = d => { const was = n; if (n >= MOST) return; n = clamp(n + d, 0, MOST); L.forEach((q, i) => { q.firstChild.style.width = clamp(n - i, 0, 1) * 100 + '%'; }); if (n >= MOST && was < MOST) { e.classList.add('full'); Sound.big(); Juice.party(); } }; g.loud = () => n >= MOST;
  }
  async function encore(g) {
    const f = g.f, m = stage.me, id = Strike.deck(f)[0]; let t = 0; stage.zoom = .6; ahead(); g.studio = 1; K.drape(g.cloth); g.best = { id, v: 1 }; $('.showbox').replaceChildren(el('p', { class: 'dvencore' }, el('b', {}, '환호 무대!'), el('span', {}, Strike.POSE[id].name))); looks(g, '브라보!'); Sound.photo();
    g.clean = () => { m.strike = null; m.near = 1; g.clean = null; };
    stage.on = { idle: false, down: () => true, tick: dt => { t += dt; const z = Strike.ready(Math.min(1, t * 1.5)), s = stage.scaleOf(), [l, u, r, d] = View.poseBox(f, id), e = View.extent(f, 3), near = clamp(Math.min(stage.w * .9 / ((r - l) * s), stage.h * .88 / ((d - u) * s)), .6, 1.35), q = Math.min(1, dt * 9); m.face = 1; m.vx = m.vy = 0; m.flare = Math.min(1, t * 1.5); m.near = 1 + (near - 1) * z; m.strike = { id, k: z }; m.x += (stage.w * .5 - (500 - (e.l + e.r) / 2) * s * .55 * z - (l + r) / 2 * s * near * z - m.x) * q; m.y += (stage.h * (.52 - .02 * z) - (u + d) / 2 * s * near * z - m.y) * q; if (Math.random() < dt * 5) Juice.burst(Math.random() * stage.w, Math.random() * stage.h * .5, 3, { kind: 'leaf', col: Juice.FEST, v: 60, life: 1.4 }); } };
    await wait(700); if (K.gone(g)) return; Juice.party(); await wait(2900); if (K.gone(g)) return; looks(g, ''); if (g.clean) g.clean();
  }
  async function over(g, L) {
    if (g.over) return; g.over = 1; g.avg = L; stage.on = { idle: false }; g.marks.flare = Contest.flare(avg(L)); looks(g, ''); await wait(500); if (K.gone(g)) return; if (g.clean) g.clean(); if (!await K.verdict(2, 'flare')) return;
    if (g.loud()) { await encore(g); if (K.gone(g)) return; } stage.on = {}; stage.wander = true; stage.zoom = .6; K.result();
  }
  // 그림 위의 표시는 짙은 테두리 위에 밝은 선을 겹쳐, 어떤 천에서도 보인다
  const line = (q, path, w, col) => { q.lineCap = 'round'; q.lineJoin = 'round'; q.strokeStyle = 'rgba(60,40,20,.5)'; q.lineWidth = w + 3.5; q.beginPath(); path(); q.stroke(); q.strokeStyle = col; q.lineWidth = w; q.stroke(); };
  const GOLD = '#ffd23e', PALE = '#fff6cf', RED = '#ff8d70';
  const orb = (q, x, y, r, col, a = 1) => { q.save(); q.globalAlpha = a; const l = q.createRadialGradient(x, y, 0, x, y, r * 2.4); l.addColorStop(0, 'rgba(255,240,180,.85)'); l.addColorStop(1, 'rgba(255,240,180,0)'); q.fillStyle = l; q.beginPath(); q.arc(x, y, r * 2.4, 0, TAU); q.fill(); q.beginPath(); q.arc(x, y, r, 0, TAU); q.fillStyle = col; q.fill(); q.lineWidth = 2; q.strokeStyle = 'rgba(60,40,20,.6)'; q.stroke(); q.restore(); };
  const arrow = (q, x, y, r, dir, a) => { if (a <= 0) return; q.save(); q.globalAlpha = Math.min(1, a); q.translate(x, y); q.rotate(dir === 'u' ? -Math.PI / 2 : dir === 'l' ? Math.PI : 0); line(q, () => { q.moveTo(-r, 0); q.lineTo(r, 0); q.moveTo(r * .25, -r * .7); q.lineTo(r, 0); q.lineTo(r * .25, r * .7); }, r * .32, GOLD); q.restore(); };

  // ---------- 활짝 꼬리: 꾹 누르면 꼬리가 벌어진다. 반달(180도)에서 뗀다. 더 벌어져도 더 좋은 것이 아니다 ----------
  function half(g) {
    const N = 5, D = dots(N), m = stage.me, ease = 1 + kind(g), LIM = [[10, 18, 30], [8, 15, 26], [6, 12, 22]][g.lv].map(x => x * ease), RATE = [[[.5, 0], [.6, 0], [.75, 0], [.55, .7], [.85, 0]], [[.6, 0], [.85, 0], [.55, 1], [1.1, 0], [.5, 1.7]], [[.7, 0], [1.05, 0], [.6, 1.2], [1.4, 0], [.5, 2.4]]][g.lv];   // [빠르기, 갈수록 빨라지는 정도]
    let v = .25, on = false, n = 0, st = 'ready', t = 0, res = [], glow = 0;
    const press = q => { if (q && st === 'ready' && !g.over && !lap()) { on = true; st = 'open'; Sound.tap(); } if (!q && on) { on = false; if (st === 'open') judge(); } }, b = key('꾹', press);
    const judge = () => { const off = Math.abs(v - 1) * 90, s = off < LIM[0] ? 1 : off < LIM[1] ? .8 : off < LIM[2] ? .55 : .2; st = 'show'; t = 1.15; res.push(s); D.set(n++, s); g.cheer(s === 1 ? 1 : s > .7 ? .75 : -.5); looks(g, s === 1 ? '반달이에요!' : v < 1 ? '조금 더 펴 봐요' : '너무 벌어졌어요', s > .7 ? 'soon' : 'look'); say(g, `${Math.round(v * 180)}도`); ding(s); if (s === 1) { glow = 1; const [x, y, r] = root(); Juice.burst(x - r * .6, y, 14); } };
    begin(g, '꾹 눌러 꼬리를 펴고, 반달이 꽉 차면 떼요', [D.e, b]); size(.74, e => stage.h * .43 / ((328 - e.l) * 1.05)); ahead(); g.sig = () => ({ v, st, n, res });
    const arc = q => { const [x, y, r] = root(); q.save(); q.translate(x, y); return r * 1.08; };
    stage.on = { idle: false, down: () => { press(true); return true; }, drop: () => press(false), tick: dt => {
      if (K.gone(g)) return; settle(dt, .53, .53); m.face = 1; glow = Math.max(0, glow - dt * 1.4); if (g.over || K.paused()) return;
      if (st === 'open') { const [a, c] = RATE[n]; v += a * (1 + c * Math.max(0, v - .45) * 2) * dt; if (v > 1.45) { v = 1.45; press(false); } }
      if (st === 'show' && (t -= dt) < .35) { v += (.25 - v) * Math.min(1, dt * 9); if (t <= 0) { if (n >= N) return over(g, res); v = .25; st = 'ready'; looks(g, ''); say(g, '한 번 더! 꾹 누르고, 반달에서 떼요'); } }
      m.flare = clamp(.35 + v * .65, 0, 1); m.wide = v < 1 ? .32 + v * .68 : 1 + (v - 1) * .75; },
      under: q => { const r = arc(q); q.fillStyle = `rgba(255,236,170,${.2 + glow * .5})`; q.beginPath(); q.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); q.closePath(); q.fill(); q.restore(); },
      draw: q => { const r = arc(q), a = Math.min(1.5, v) * Math.PI / 2; q.setLineDash([2, 9]); q.lineCap = 'round'; q.lineWidth = 4; q.strokeStyle = GOLD; q.beginPath(); q.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); q.closePath(); q.stroke(); q.setLineDash([]); line(q, () => q.arc(0, 0, r, Math.PI - a, Math.PI + a), 4.5, v > 1.08 ? RED : PALE); for (const s of [-1, 1]) { q.fillStyle = v > 1.08 ? RED : PALE; q.beginPath(); q.arc(Math.cos(Math.PI + s * a) * r, Math.sin(Math.PI + s * a) * r, 7, 0, TAU); q.fill(); q.lineWidth = 2; q.strokeStyle = 'rgba(60,40,20,.6)'; q.stroke(); } q.restore(); } };
  }

  // ---------- 큰 귀: 톡톡 누르면 귀를 펄럭여 떠오른다. 빛 방울 안에 머문다 ----------
  function ear(g) {
    const T = [13, 15, 17][g.lv], wide = [.66, .58, .52][g.lv] * (1 + kind(g)), sway = [.7, .85, 1][g.lv], m = stage.me, fill = el('i', { style: 'width:0' }), clock = el('i', { style: 'width:100%' }); let on = false, y = .5, vy = 0, t = 0, inn = 0, was = false, flap = 0;
    const at = t => .5 + sway * (.15 * Math.sin(t * .95) * Math.min(1, t / 3) + .11 * Math.sin(t * 2.1 + 1) * Math.min(1, t / 6)), R = () => stage.h * .25;
    const tap = d => { if (!d || g.over || lap()) return; on = true; vy = Math.max(Math.min(vy, .06) - .34, -.46); flap = 1; Sound.tap(); Sound.buzz(8); const r = stage.fish.r; if (r && r.ears) r.ears.forEach(s => { s[1] -= 15; }); }, b = key('톡', tap);
    begin(g, '톡톡 눌러 귀를 펄럭여요. 빛 속에 머물러요', [el('div', { class: 'row', style: 'flex-wrap:nowrap' }, pict('star'), el('div', { class: 'meter grow' }, fill)), el('div', { class: 'meter thin' }, clock), b]); size(.7, e => stage.h * .25 * 3.5 / (e.r - e.l)); ahead(); g.sig = () => ({ y, vy, to: at(t), t, v: inn / T });
    stage.on = { idle: false, down: () => { tap(1); return true; }, tick: dt => {
      if (K.gone(g)) return; const H = stage.h; m.face = 1; m.vx = 0; m.x += (stage.w * .5 - m.x) * Math.min(1, dt * 5); m.flare = .12; flap = Math.max(0, flap - dt * 3); if (K.paused()) return;
      if (on && !g.over) { t += dt; vy += .74 * dt; y += vy * dt; if (y > .84) { y = .84; vy = Math.min(0, vy); } if (y < .16) { y = .16; vy = Math.max(0, vy); } const ok = Math.abs(y - at(t)) * H < R() * wide; if (ok) { inn += dt; g.cheer(dt / 2.6); } else g.cheer(-dt / 6); if (ok !== was) { was = ok; looks(g, ok ? '둥실둥실!' : y < at(t) ? '조금 쉬어요' : '톡톡!', ok ? 'soon' : 'look'); } fill.style.width = clamp(inn / T, 0, 1) * 100 + '%'; clock.style.width = clamp(1 - t / T, 0, 1) * 100 + '%'; if (ok && Math.random() < dt * 3) Juice.burst(m.x + (Math.random() - .5) * R(), m.y + (Math.random() - .5) * R(), 1, { v: 40, r: 5 }); if (t >= T) over(g, [Math.min(1, inn / T * 1.04)]); }
      m.vy = on ? vy * H * .25 : 0; m.y += (y * H - m.y) * Math.min(1, dt * 14); },
      under: q => { const x = stage.w * .5, cy = at(t) * stage.h, r = R(), l = q.createRadialGradient(x, cy, r * .1, x, cy, r * 1.25); l.addColorStop(0, `rgba(255,246,200,${was ? .5 : .3})`); l.addColorStop(.75, `rgba(255,236,160,${was ? .3 : .16})`); l.addColorStop(1, 'rgba(255,236,160,0)'); q.fillStyle = l; q.beginPath(); q.ellipse(x, cy, r * 1.7, r * 1.02, 0, 0, TAU); q.fill(); },
      draw: q => { const cy = at(t) * stage.h, r = R(); q.save(); line(q, () => q.ellipse(stage.w * .5, cy, r * 1.7, r, 0, 0, TAU), 4, was ? GOLD : PALE); if (flap > 0) { q.globalAlpha = flap * .7; q.strokeStyle = '#fff'; q.lineWidth = 3; for (const s of [-1, 1]) { q.beginPath(); q.arc(m.x + stage.w * .1 + s * 12 * k(), m.y + (26 + (1 - flap) * 26) * k(), 9 * k(), .4, 2.7); q.stroke(); } } q.restore(); } };
  }

  // ---------- 무늬, 단색: 우리 아이를 기억했다가, 닮은 아이들 사이에서 찾는다. 단색은 색만 조금 다르다 ----------
  const kin = (f, i) => ({ ...f, id: f.id + '닮음' + i, pt: { ...f.pt, seed: (f.pt.seed * 7 + 131 * (i + 1)) % 997 }, seed: f.seed + i * 13.7 });
  function find(g) {
    const N = 5, solid = g.play === 'solid', D = dots(N), HOW = [[3, 3, 3, 4, 4], [3, 3, 4, 4, 6], [3, 4, 4, 6, 6]][g.lv], LIMIT = [10, 8, 7][g.lv] * (1 + kind(g)), name = nameOfFish(g.f), clock = el('i', { style: 'width:100%' }), hold = el('div', { class: 'meter thin', style: 'visibility:hidden' }, clock), go = btn('다 봤어요', () => { go.disabled = true; next(); }, 'wide');
    const top = $('#stage').getBoundingClientRect(), app = $('#app').getBoundingClientRect(), box = el('div', { class: 'dvpat', style: `left:${top.left - app.left}px;top:${top.top - app.top}px;width:${top.width}px;height:${top.height}px` }, el('div', { class: 'one' }, View.picture(g.f, Math.min(330, top.width * .9), Math.min(200, top.height * .74), { flare: .7 }), el('b', {}, name)));
    begin(g, `${josa(name, '이', '가')} 어떤 ${solid ? '색' : '무늬'}인지 잘 봐요`, [D.e, hold, go], () => box.remove()); stage.hideMe = 1; $('#ui').append(box); let n = 0, left = 0, live = false, res = [], serial = 1; g.sig = () => ({ live, n, res });
    // 단색: 색깔과 밝기를 함께 조금 바꾼다. 색을 가려 보기 어려운 사람도 밝기로 찾는다
    const tint = (i, r) => { const a = [34, 26, 19][g.lv] * (1 - r * .08), s = i % 2 ? 1 : -1, q = 1 + (i >> 1) * .55; return `hue-rotate(${s * a * q}deg) brightness(${i % 2 ? 1 + .2 * q * (1 - g.lv * .2) : 1 - .17 * q * (1 - g.lv * .2)})`; };
    async function next() {
      if (K.gone(g)) return; if (n >= N) return over(g, res); const M = HOW[n]; box.classList.add('shut'); go.style.display = 'none'; say(g, `${josa(name, '을', '를')} 찾아 눌러요`); looks(g, ''); await wait(330); if (K.gone(g)) return;
      const L = Array.from({ length: M }, (_, i) => i).sort(() => Math.random() - .5), cols = top.width > top.height * 2 ? Math.min(M, M === 4 ? 4 : 3) : 2, rows = Math.ceil(M / cols), w = top.width / cols, h = top.height / rows;
      box.replaceChildren(el('div', { class: 'dvmany', style: `grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)` }, L.map((v, i) => { const pic = View.picture(v && !solid ? kin(g.f, serial++) : g.f, Math.round(w - 8), Math.round(h - 6), { flare: .7 }), b = el('button', { type: 'button', 'aria-label': `${i + 1}번째 베타`, style: `--d:${-i * .7}s${cols === 2 && M % 2 && i === M - 1 ? `;grid-column:1/-1;justify-self:center;width:${w}px` : ''}` }, pic); if (v && solid) pic.style.filter = tint(v - 1, n); if (!v) b.dataset.me = 1; b.onclick = () => choose(b, !v); return b; })));
      await wait(60); box.classList.remove('shut'); left = LIMIT; hold.style.visibility = ''; await wait(260); live = !K.gone(g);
    }
    async function choose(b, ok) { if (!live || lap()) return; live = false; hold.style.visibility = 'hidden'; res.push(ok ? 1 : 0); D.set(n++, ok ? 1 : 0); g.cheer(ok ? 1 : -.5); ding(ok ? 1 : 0); if (!ok && b) b.classList.add('no'); const me = box.querySelector('[data-me]'); if (me) me.classList.add('yes'); looks(g, ok ? '맞아요!' : '이 아이예요', ok ? 'soon' : 'look'); await wait(ok ? 750 : 1500); next(); }
    stage.on = { idle: false, down: () => true, tick: dt => { if (!live || g.over || lap()) return; left -= dt; clock.style.width = clamp(left / LIMIT, 0, 1) * 100 + '%'; if (left <= 0) choose(null, false); } };
  }

  // ---------- 베일테일: 아래 판을 위아래로 밀면 베타가 오르내리고, 긴 꼬리가 빛길을 따라 리본을 그린다 ----------
  function ribbon(g) {
    const T = [14, 16, 18][g.lv], m = stage.me, A = [.12, .15, .17][g.lv], F = [.62, .78, .95][g.lv], fill = el('i', { style: 'width:0' }), near = [.17, .145, .125][g.lv] * (1 + kind(g)), pad = el('div', { class: 'dvpad', role: 'img', 'aria-label': '위아래로 밀어요' }, el('i', {}, icon('right')), el('b', {}, '위아래로 밀어요'), el('i', {}, icon('right')));
    let y = .5, to = .5, t = 0, on = false, inn = 0, was = false, last = null, path = []; const X = () => stage.w * .6, V = () => stage.w * .3, at = u => .5 + (u < 1 ? 0 : A * Math.sin((u - 1) * F * 1.6) + A * .55 * Math.sin((u - 1) * F * 2.7 + .6) * Math.min(1, (u - 1) / 3) );
    const slide = (cy, first) => { if (first) { last = cy; on = true; return; } if (last == null || lap()) return; to = clamp(to + (cy - last) / stage.h * 1.35, .14, .86); last = cy; };   // 손가락이 움직인 만큼만 옮긴다. 어디를 짚어도 된다
    pad.onpointerdown = e => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (_) {} pad.classList.add('on'); slide(e.clientY, 1); }; pad.onpointermove = e => { if (last != null) slide(e.clientY); }; pad.onpointerup = pad.onpointercancel = () => { last = null; pad.classList.remove('on'); };
    begin(g, '꼬리로 빛길을 따라 리본을 그려요', [el('div', { class: 'row', style: 'flex-wrap:nowrap' }, pict('star'), el('div', { class: 'meter grow' }, fill)), pad]); size(.62, e => Math.min(stage.w * .5 / (e.r - e.l), stage.h * .5 / (e.up + e.dn))); ahead(); g.sig = () => ({ y, to, at: at(t), ahead: at(t + .15), t, T });
    stage.on = { idle: false, down: (x, cy) => { slide(cy, 1); return true; }, drag: (x, cy) => slide(cy), drop: () => { last = null; }, set: v => { to = v; on = true; }, tick: dt => {
      if (K.gone(g)) return; const H = stage.h; m.face = 1; m.vx = on ? 60 * k() : 0; m.flare = .5; m.x += (X() - m.x) * Math.min(1, dt * 5); if (K.paused()) return; const y0 = y; y += (to - y) * Math.min(1, dt * 11); m.y += (y * H - m.y) * Math.min(1, dt * 16); m.vy = clamp((y - y0) / dt * H * .4, -90, 90);
      if (!on || g.over) return; t += dt; const ok = Math.abs(y - at(t)) < near; if (t > 1) { if (ok) { inn += dt; g.cheer(dt / 2.6); } else g.cheer(-dt / 6); path.push([t, y, ok]); if (path.length > 400) path.shift(); if (ok !== was) { was = ok; looks(g, ok ? '리본이 고와요!' : y > at(t) ? '위로!' : '아래로!', ok ? 'soon' : 'look'); } } fill.style.width = clamp(inn / (T - 1), 0, 1) * 100 + '%'; if (t >= T) over(g, [Math.min(1, inn / (T - 1) * 1.05)]); },
      under: q => { const H = stage.h, w = near * H, tail = root()[0] - root()[2] * .55, S = u => X() + (u - t) * V(); q.save(); q.lineCap = 'round'; q.lineJoin = 'round';   // 앞으로 갈 길
        const way = (c, W) => { q.strokeStyle = c; q.lineWidth = W; q.beginPath(); for (let x = X() - stage.w * .1; x <= stage.w + 20; x += 8) q.lineTo(x, at(t + (x - X()) / V()) * H); q.stroke(); }; way('rgba(255,240,180,.27)', w * 2); way('rgba(255,250,220,.9)', 4);
        for (let i = 1, a, b; i < path.length; i++) { a = path[i - 1]; b = path[i]; if (S(b[0]) < -20 || S(b[0]) > tail) continue; q.strokeStyle = b[2] ? GOLD : 'rgba(255,255,255,.4)'; q.lineWidth = b[2] ? 11 : 5; q.beginPath(); q.moveTo(S(a[0]), a[1] * H); q.lineTo(S(b[0]) + 1, b[1] * H); q.stroke(); } q.restore(); },
      draw: q => { q.save(); for (let i = Math.ceil(t / 1.1); i * 1.1 < t + 2 && i * 1.1 < T; i++) { const u = i * 1.1; if (u > 1) orb(q, X() + (u - t) * V(), at(u) * stage.h, 6 * k(), GOLD); } if (!on) { const a = .5 + .5 * Math.sin(stage.t * 4); arrow(q, stage.w * .2, stage.h * .2, 15 * k(), 'u', a); q.save(); q.translate(0, stage.h); q.scale(1, -1); arrow(q, stage.w * .2, stage.h * .2, 15 * k(), 'u', a); q.restore(); } q.restore(); } };
  }

  // ---------- 크라운테일: 빛이 왕관의 살 끝을 오르내린다. 금빛 살에 올 때 톡 누르면 불이 켜진다 ----------
  function crown(g) {
    const M = 7, N = 6, D = dots(N), m = stage.me, fast = [2.9, 3.8, 5][g.lv], lim = 1 + kind(g), lit = Array(M).fill(0); let p = 0, dir = 1, n = 0, aim = 3, t = .8, st = 'ready', res = [], flash = 0;
    const tap = d => { if (!d || st !== 'run' || g.over || lap()) return; const off = Math.abs(p - aim) / lim, s = off < .55 ? 1 : off < 1 ? .8 : off < 1.7 ? .5 : .15; st = 'show'; t = .85; res.push(s); D.set(n++, s); g.cheer(s === 1 ? 1 : s > .7 ? .7 : -.5); ding(s); if (s > .7) { lit[aim] = 1; const [x, y] = tip(aim); Juice.burst(x, y, 12); } flash = 1; looks(g, s === 1 ? '반짝!' : s > .7 ? '켜졌어요!' : (p - aim) * dir < 0 ? '조금 일찍 눌렀어요' : '조금 늦었어요', s > .7 ? 'soon' : 'look'); }, b = key('톡', tap);
    const tip = i => { const [x, y, r] = root(), a = Math.PI - (1 - 2 * i / (M - 1)) * 1.36; return [x + Math.cos(a) * r * 1.13, y + Math.sin(a) * r * 1.13]; };
    begin(g, '빛이 금빛 살에 올 때 톡 눌러요', [D.e, b]); size(.74, e => stage.h * .4 / ((328 - e.l) * 1.12)); ahead(); g.sig = () => ({ st, p, dir, aim, fast, n });
    stage.on = { idle: false, down: () => { tap(1); return true; }, tick: dt => {
      if (K.gone(g)) return; settle(dt, .53, .53); m.face = 1; m.flare += ((st === 'show' ? 1 : .93) - m.flare) * Math.min(1, dt * 6); flash = Math.max(0, flash - dt * 1.6); if (g.over || K.paused()) return; t -= dt;
      if (st === 'run') { p += dir * fast * (1 + n * .05) * dt; if (p > M - 1) { p = 2 * (M - 1) - p; dir = -1; } if (p < 0) { p = -p; dir = 1; } }
      else if (t <= 0) { if (st === 'show') { if (n >= N) return over(g, res); const far = i => { const d = (i - p) * dir; return d > 0 ? d : dir > 0 ? 2 * (M - 1) - p - i : p + i; }, Z = lit.map((v, i) => i).filter(i => !lit[i] && i !== aim).sort((a, b) => far(a) - far(b)), Y = Z.filter(i => far(i) / fast > .9); aim = Y.length ? pick(Y.slice(0, 2)) : Z.length ? Z.at(-1) : (aim + 3) % M; } st = 'run'; looks(g, ''); } },
      under: () => {}, draw: q => { q.save(); const P = lit.map((_, i) => tip(i)); q.setLineDash([2, 8]); q.lineCap = 'round'; q.lineWidth = 3; q.strokeStyle = 'rgba(255,246,207,.7)'; q.beginPath(); P.forEach(z => q.lineTo(...z)); q.stroke(); q.setLineDash([]); P.forEach(([x, y], i) => { const want = i === aim && st !== 'show'; if (lit[i]) orb(q, x, y, 9 * k(), GOLD); else { q.beginPath(); q.arc(x, y, (want ? 11 : 6) * k(), 0, TAU); q.fillStyle = want ? GOLD : 'rgba(255,250,230,.85)'; q.fill(); q.lineWidth = want ? 3 : 2; q.strokeStyle = 'rgba(60,40,20,.65)'; q.stroke(); if (want) line(q, () => { const r = (17 + 2.5 * Math.sin(stage.t * 6)) * k(); q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); }, 3, GOLD); } });
        const i = clamp(Math.floor(p), 0, M - 2), f = p - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, y = P[i][1] + (P[i + 1][1] - P[i][1]) * f; orb(q, x, y, (10 + flash * 5) * k(), '#fff'); q.restore(); } };
  }

  // ---------- 더블테일: 위 갈래와 아래 갈래를 따로 펴서 금빛 금에 맞춘다 ----------
  function twin(g) {
    const N = 4, D = dots(N), m = stage.me, WANT = [.7, 1, .55, .85].sort(() => Math.random() - .5), rate = [.45, .6, .8][g.lv], LIM = [[.09, .17, .28], [.075, .14, .24], [.06, .115, .2]][g.lv].map(x => x * (1 + kind(g))), LONG = [9, 7.5, 6][g.lv], v = [.12, .12], hold = [0, 0], did = [0, 0], clock = el('i', { style: 'width:100%' });
    let n = 0, st = 'open', t = 0, left = LONG, quiet = 0, res = [], begun = false, glow = 0; const press = i => d => { if (d && (st !== 'open' || g.over || lap())) return; hold[i] = d; if (d) { begun = true; did[i] = 1; Sound.tap(); } }, up = key('위', press(0), '위 갈래 펴기'), dn = key('아래', press(1), '아래 갈래 펴기'), off = arrows({ ArrowUp: up, ArrowDown: dn });
    const mark = i => { const e = Math.abs(v[i] - WANT[n]); return e < LIM[0] ? 1 : e < LIM[1] ? .8 : e < LIM[2] ? .5 : .15; };
    const judge = () => { const s = (mark(0) + mark(1)) / 2; hold[0] = hold[1] = 0; st = 'show'; t = 1.2; res.push(s); D.set(n, s); g.cheer(s > .9 ? 1.1 : s > .7 ? .8 : -.4); ding(s); if (s > .9) { glow = 1; const [x, y, r] = root(); Juice.burst(x - r * .5, y - r * .5, 8); Juice.burst(x - r * .5, y + r * .5, 8); } looks(g, s > .9 ? '똑같아요!' : s > .7 ? '거의 맞았어요' : v[0] > WANT[n] + LIM[1] || v[1] > WANT[n] + LIM[1] ? '너무 폈어요' : '조금 더 펴요', s > .7 ? 'soon' : 'look'); };
    begin(g, '두 단추를 눌러, 두 갈래를 금빛 선까지 펴요', [D.e, el('div', { class: 'meter thin' }, clock), el('div', { class: 'dvtwo' }, up, dn)], off); size(.74, e => stage.h * .42 / ((328 - e.l) * 1.05)); ahead(); g.sig = () => ({ v: [...v], want: WANT[n], st, n, press: (i, d) => press(i)(d) });
    const A = u => .16 + u * 1.3;   // 갈래의 바깥 가장자리가 가운데에서 벌어진 각
    stage.on = { idle: false, down: (x, y) => { press(y < m.y ? 0 : 1)(1); return true; }, drop: () => { press(0)(0); press(1)(0); }, tick: dt => {
      if (K.gone(g)) return; settle(dt, .53, .53); m.face = 1; m.flare = .95; glow = Math.max(0, glow - dt); for (const i of [0, 1]) if (hold[i]) v[i] = Math.min(1.2, v[i] + rate * dt * (K.paused() ? 0 : 1));
      m.bow = m.bow || new Float32Array(12); const c = v.map(x => 1 - Math.min(1.08, x)); m.bow[0] = c[0] * 1.15; m.bow[1] = c[0] * .62; m.bow[2] = 0; m.bow[4] = -c[1] * 1.15; m.bow[3] = -c[1] * .62; if (g.over || K.paused()) return;
      if (st === 'open') { if (begun) left -= dt; clock.style.width = clamp(left / LONG, 0, 1) * 100 + '%'; quiet = hold[0] || hold[1] || !did[0] || !did[1] || Math.min(v[0], v[1]) < WANT[n] - LIM[1] ? 0 : quiet + dt; if (quiet > .55 || left <= 0) judge(); }
      else if ((t -= dt) < .4) { for (const i of [0, 1]) v[i] += (.12 - v[i]) * Math.min(1, dt * 10); if (t <= 0) { n++; if (n >= N) return over(g, res); v[0] = v[1] = .12; did[0] = did[1] = 0; left = LONG; quiet = 0; st = 'open'; begun = false; looks(g, ''); say(g, '이번에는 다른 크기예요. 금빛 선까지 펴요'); } } },
      draw: q => { const [x, y, r0] = root(), r = r0 * 1.06, w = A(WANT[Math.min(n, N - 1)]); q.save(); q.translate(x, y); for (const s of [-1, 1]) { const u = v[s < 0 ? 0 : 1], a = A(u), ok = Math.abs(u - WANT[Math.min(n, N - 1)]) < LIM[0], ray = (a, b) => [Math.cos(Math.PI - s * a) * r * b, Math.sin(Math.PI - s * a) * r * b]; q.beginPath(); q.moveTo(0, 0); for (let i = 0; i <= 12; i++) q.lineTo(...ray(.06 + (a - .06) * i / 12, 1)); q.closePath(); q.fillStyle = ok ? 'rgba(255,214,90,.42)' : u > WANT[Math.min(n, N - 1)] ? 'rgba(255,141,112,.35)' : 'rgba(255,250,225,.26)'; q.fill(); line(q, () => { q.moveTo(...ray(a, .3)); q.lineTo(...ray(a, 1)); }, 4, ok ? GOLD : u > WANT[Math.min(n, N - 1)] ? RED : PALE); q.setLineDash([3, 8]); line(q, () => { q.moveTo(...ray(w, .45)); q.lineTo(...ray(w, 1.2)); }, 5, GOLD); q.setLineDash([]); } q.restore(); } };
  }

  // ---------- 플라캇: 번쩍이는 쪽으로 재빨리 돈다. 암컷: 친구가 보여 준 차례를 외워 그대로 돈다 ----------
  const DX = { l: -1, r: 1, u: 0 }, WORD = { l: '왼쪽', r: '오른쪽', u: '위' };
  const dart = (m, d, z = 1) => { m.jx = DX[d] * 26 * z; m.jy = d === 'u' ? -30 * z : 0; if (DX[d]) m.face = DX[d]; };
  const drift = (m, dt, x, y) => { m.jx = (m.jx || 0) * Math.exp(-dt * 5); m.jy = (m.jy || 0) * Math.exp(-dt * 5); const q = Math.min(1, dt * 14); m.vx = m.vy = 0; m.x += (x + m.jx * k() - m.x) * q; m.y += (y + m.jy * k() - m.y) * q; };
  const pads = (g, L, on) => { const B = {}; for (const d of L) B[d] = key(el('i', { class: 'dvarr ' + d }, icon('right')), v => { if (v) on(d); }, WORD[d]); const off = arrows({ ArrowLeft: B.l, ArrowRight: B.r, ...(B.u ? { ArrowUp: B.u } : null) }); return { B, off, e: el('div', { class: 'dvtwo' }, L.map(d => B[d])) }; };
  function bolt(g) {
    const N = 12, D = dots(N), m = stage.me, lim = i => [1.35, 1.1, .88][g.lv] * (1 - .2 * i / N) * (1 + kind(g)); let n = 0, st = 'gap', t = 1.1, want = 'l', res = [], run = 0, flash = 0, side = 'l';
    const mark = (s, txt) => { st = 'gap'; t = (s ? .3 : .7) + Math.random() * .5; res.push(s); D.set(n++, s); g.cheer(s > .9 ? .5 : s ? .35 : -.5); ding(s); looks(g, txt, s ? 'soon' : 'look'); };
    const hit = d => { if (g.over || lap()) return; dart(m, d); if (st !== 'go') return; const ok = d === want, quick = 1 - t / lim(n) < .6 || lim(n) - t < .55; if (ok) { flash = 1; side = d; Juice.burst(d === 'l' ? stage.w * .1 : stage.w * .9, stage.h * .5, 8); } mark(ok ? quick ? 1 : .75 : 0, ok ? quick ? '번쩍!' : '잘 돌았어요' : '반대쪽이에요'); }, P = pads(g, ['l', 'r'], hit);
    begin(g, '번쩍이는 쪽 단추를 재빨리 눌러요', [D.e, P.e], P.off); size(.62, e => stage.w * .5 / (e.r - e.l)); ahead(); stage.fish.ready().quick = 2.4; D.e.classList.add('many'); g.sig = () => ({ st, want, t, lim: lim(Math.min(n, N - 1)), n, hit });
    stage.on = { idle: false, down: x => { hit(x < stage.w / 2 ? 'l' : 'r'); return true; }, tick: dt => {
      if (K.gone(g)) return; drift(m, dt, stage.w * .5, stage.h * .52); m.flare += ((st === 'go' ? .3 : .75) - m.flare) * Math.min(1, dt * 8); flash = Math.max(0, flash - dt * 2.6); if (g.over || K.paused()) return; t -= dt; if (t > 0) return;
      if (st === 'gap') { if (n >= N) return over(g, res); const w = Math.random() < .5 ? 'l' : 'r'; run = w === want ? run + 1 : 0; want = run > 2 ? (run = 0, w === 'l' ? 'r' : 'l') : w; st = 'go'; t = lim(n); looks(g, ''); Sound.tap(); } else mark(0, '조금 더 빨리!'); },
      draw: q => { const w = stage.w, h = stage.h, show = (d, a, c) => { if (a <= 0) return; const s = d === 'l' ? 0 : w, l = q.createLinearGradient(s, 0, d === 'l' ? w * .4 : w * .6, 0); q.save(); q.globalAlpha = a; l.addColorStop(0, c); l.addColorStop(1, 'rgba(255,220,90,0)'); q.fillStyle = l; q.fillRect(d === 'l' ? 0 : w * .6, 0, w * .4, h); /* 번쩍이는 빛 */ const z = Math.min(h * .6, w * .32) * (1 + .1 * Math.sin(stage.t * 16)), g0 = q.createRadialGradient(s, h * .5, 0, s, h * .5, z); g0.addColorStop(0, '#fffef2'); g0.addColorStop(.45, 'rgba(255,240,150,.95)'); g0.addColorStop(1, 'rgba(255,214,70,0)'); q.fillStyle = g0; q.fillRect(d === 'l' ? 0 : w - z, 0, z, h); const g1 = q.createRadialGradient(s, h * .5, 0, s, h * .5, z * 1.3); g1.addColorStop(0, 'rgba(255,252,215,.9)'); g1.addColorStop(1, 'rgba(255,240,160,0)'); q.fillStyle = g1; for (let i = -3; i <= 3; i++) { const a = i * .4 + .06 * Math.sin(stage.t * 11 + i), r = z * (i % 2 ? .95 : 1.3), c = d === 'l' ? 1 : -1; q.beginPath(); q.moveTo(s, h * .5); q.lineTo(s + c * Math.cos(a - .07) * r, h * .5 + Math.sin(a - .07) * r); q.lineTo(s + c * Math.cos(a + .07) * r, h * .5 + Math.sin(a + .07) * r); q.fill(); } q.restore(); }; if (st === 'go') show(want, 1, 'rgba(255,226,110,.85)'); show(side, flash * .8, 'rgba(255,255,255,.9)'); } };
  }
  function dance(g) {
    const N = 4, D = dots(N), m = stage.me, WAY = g.lv > 1 ? ['l', 'u', 'r'] : ['l', 'r'], LEN = [[2, 3, 3, 4], [3, 3, 4, 4], [3, 4, 4, 5]][g.lv], beat = [.85, .72, .6][g.lv], pal = Contest.betta('sis', Contest.div('girl'), Core.S.day); let n = 0, st = 'gap', t = 1, i = 0, seq = [], res = [], miss = 0, shown = null, mine = null, a = 0, b = 0, idle = 0; const steps = el('div', { class: 'dvsteps' });
    const deal = () => { const L = []; while (L.length < LEN[n]) { const d = pick(WAY); if (L.length > 1 && L.at(-1) === d && L.at(-2) === d) continue; L.push(d); } if (new Set(L).size < 2) L[L.length - 1] = L[0] === 'l' ? 'r' : 'l'; return L; };
    const row = () => steps.replaceChildren(...seq.map((d, j) => el('i', { class: st === 'show' ? j < i ? 'on' : '' : j < i ? 'ok' : '' })));
    const hit = d => { if (g.over || lap()) return; if (st !== 'mine') return; dart(m, d, .8); mine = d; b = 1; idle = 0; if (d === seq[i]) { i++; Sound.bite(i); Sound.buzz(8); row(); if (i >= seq.length) done(miss ? .6 : 1); } else { miss++; Sound.no(); looks(g, miss > 1 ? '다음엔 꼭!' : '한 번 더 생각해요', 'look'); if (miss > 1) done(.15 + .3 * i / seq.length); } }, P = pads(g, WAY, hit);
    const done = s => { st = 'gap'; t = 1.15; res.push(s); D.set(n++, s); g.cheer(s > .9 ? 1.1 : s > .5 ? .5 : -.5); if (s > .5) { ding(s); looks(g, s > .9 ? '똑같이 췄어요!' : '잘 따라 했어요'); Juice.burst(m.x, m.y - 20 * k(), 12); m.flare = 1; } };
    begin(g, '친구가 도는 차례를 잘 봐요', [D.e, steps, P.e], P.off); size(.4, e => stage.w * .4 / (e.r - e.l)); ahead(); stage.fish.ready().quick = 2.4; m.x = stage.w * .73; const o = stage.other = { f: pal, x: stage.w * .27, y: stage.h * .5, vx: 0, vy: 0, face: 1, near: 1, flare: .2, full: .2, ph: 3 }; P.e.classList.add('off'); g.sig = () => ({ st, i, seq, n, hit });
    stage.on = { idle: false, down: () => true, tick: dt => {
      if (K.gone(g)) return; drift(m, dt, stage.w * .73, stage.h * .54); drift(o, dt, stage.w * .27, stage.h * .54); if (stage.mate) stage.mate.ready().quick = 2.4; m.flare += (.35 - m.flare) * Math.min(1, dt * 2); o.flare += (.35 - o.flare) * Math.min(1, dt * 2); a = Math.max(0, a - dt / beat * 1.15); b = Math.max(0, b - dt * 2.2); if (g.over || K.paused()) return; t -= dt;
      if (st === 'mine') { idle += dt; if (idle > 12) { looks(g, '다음엔 꼭!', 'look'); Sound.no(); done(.15); } return; } if (t > 0) return;
      if (st === 'gap') { if (n >= N) return over(g, res); seq = deal(); i = 0; miss = 0; st = 'show'; t = .35; looks(g, ''); say(g, '친구가 도는 차례를 잘 봐요'); P.e.classList.add('off'); row(); }
      else if (i < seq.length) { shown = seq[i++]; dart(o, shown, .8); a = 1; o.flare = .8; Sound.glow ? Sound.glow(i) : Sound.tap(); row(); t = beat; }
      else { st = 'mine'; i = 0; idle = 0; say(g, '이제 똑같이 돌아요!'); P.e.classList.remove('off'); row(); } },
      draw: q => { if (shown) arrow(q, stage.w * .27, stage.h * .19, 19 * k(), shown, a * 1.6); if (mine) arrow(q, stage.w * .73, stage.h * .19, 19 * k(), mine, b * 1.4); } };
  }

  // ---------- 자이언트: 꾹 눌러 힘을 모았다 떼면 큰 물결이 퍼진다. 물결이 종에 딱 닿으면 울린다 ----------
  function wave(g) {
    const BIG = 1.24, N = 5, D = dots(N), m = stage.me, rate = [.42, .56, .74][g.lv], LIM = [[.085, .16, .27], [.07, .13, .22], [.055, .105, .18]][g.lv].map(x => x * (1 + kind(g))), move = [0, .05, .09][g.lv], FAR = [.5, .85, .35, 1, .65].map((x, i, L) => L[(i + (g.f.seed * 10 | 0)) % L.length]);
    let u = 0, dir = 1, on = false, st = 'ready', n = 0, t = 0, res = [], go = null, ring = 0, tilt = 0, el0 = 0; const O = () => { const o = stage.mouth(); return [Math.min(stage.w * .5, o[0] + 4), o[1]]; }, L = () => stage.w * .93 - O()[0] - 14 * k(), far = () => FAR[Math.min(n, N - 1)] * .93 + move * Math.sin(el0 * 1.7), at = d => (.12 + d * .88) * L(), ANG = [-.3, .22, -.05, .1, -.2];
    const press = d => { if (d) { if (st !== 'ready' || g.over || lap()) return; on = true; u = 0; dir = 1; st = 'hold'; Sound.tap(); } else if (on) { on = false; if (st === 'hold') send(); } }, b = key('꾹', press);
    const send = () => { const e = u - far(), a = Math.abs(e), s = a < LIM[0] ? 1 : a < LIM[1] ? .8 : a < LIM[2] ? .5 : .15; st = 'wave'; go = { d: u, r: 0, s, e }; tilt = 1; m.jx = 22; stage.splash(...O(), 6); Sound.pop(); };
    const land = () => { const { s, e } = go; st = 'show'; t = 1.05; res.push(s); D.set(n, s); g.cheer(s === 1 ? 1 : s > .7 ? .75 : -.5); if (s > .7) { ring = s; Sound.lantern(); Sound.buzz(22); const [x, y] = bell(); Juice.burst(x, y, 12); } else Sound.no(); looks(g, s === 1 ? '댕! 딱 맞았어요' : s > .7 ? '댕! 울렸어요' : e < 0 ? '조금 더 세게' : '너무 셌어요', s > .7 ? 'soon' : 'look'); };
    const bell = () => { const [x, y] = O(), a = ANG[Math.min(n, N - 1)], r = at(far()); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
    begin(g, '꾹 눌러 물결을 모으고, 종에 닿을 때 떼요', [D.e, b]); size(.62, e => Math.min(stage.w * .53 / (e.r - e.l), stage.h * .92 / (e.up + e.dn)) / BIG); ahead(); g.sig = () => ({ u, dir, far: far(), st, n, rate });
    const wall = (q, d, w, c, al = 1) => { const [x, y] = O(), r = at(d); q.save(); q.globalAlpha = al; line(q, () => { for (let i = -12; i <= 12; i++) { const a = i / 12 * 1.02, z = r + Math.sin(i * .9 + stage.t * 5) * 1.6; q.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } }, w, c); q.restore(); };
    stage.on = { idle: false, down: () => { press(1); return true; }, drop: () => press(0), tick: dt => {
      if (K.gone(g)) return; m.face = 1; m.jx = (m.jx || 0) * Math.exp(-dt * 4); const e = View.extent(g.f, 3), s = stage.scaleOf(); settle(dt, (8 + ((500 - e.l) * BIG * 1.05 - (500 - (e.l + e.r) / 2) * .55) * s + m.jx * k() - (st === 'hold' ? u * 10 : 0)) / stage.w, .52, 9); tilt = Math.max(0, tilt - dt * 1.4); m.sweep = Math.sin(tilt * 9) * tilt * .9; m.flare += ((st === 'hold' ? .35 + u * .6 : .3) - m.flare) * Math.min(1, dt * 7); ring = Math.max(0, ring - dt * .7); if (g.over || K.paused()) return; el0 += dt;
      if (st === 'hold') { u += dir * rate * dt; if (u >= 1.12) { u = 1.12; dir = -1; } if (u <= 0 && dir < 0) { u = 0; dir = 1; } }
      if (st === 'wave') { go.r += dt * 1.9; if (go.r >= go.d) { go.r = go.d; land(); } }
      if (st === 'show' && (t -= dt) <= 0) { n++; if (n >= N) return over(g, res); go = null; st = 'ready'; looks(g, ''); say(g, '이번 종까지 물결을 보내요'); } },
      under: () => {}, draw: q => { const [x, y] = bell(), z = 40 * clamp(k(), .9, 1.2); q.save(); wall(q, far(), 3, 'rgba(255,220,110,.55)', st === 'ready' || st === 'hold' ? .75 : .25); orb(q, x, y, 5, 'rgba(255,240,180,0)', ring); q.translate(x, y); q.rotate(Math.sin(stage.t * 22) * ring * .4); Pics.draw(q, 'bell', z); q.restore(); if (st === 'hold') { wall(q, u, 7, Math.abs(u - far()) < LIM[0] ? GOLD : '#dff6ff'); wall(q, u * .72, 4, '#dff6ff', .5); wall(q, u * .44, 3, '#dff6ff', .35); } if (go) { const a = st === 'wave' ? 1 : Math.max(0, t); wall(q, go.r, 8, '#fff', a); wall(q, Math.max(0, go.r - .13), 5, '#dff6ff', a * .7); wall(q, Math.max(0, go.r - .25), 3, '#dff6ff', a * .5); } } };
  }

  // ---------- 부문과 놀이 ----------
  const PLAY = { long: half, ear, pat: find, solid: find, veil: ribbon, crown, dbl: twin, short: bolt, girl: dance, giant: wave };
  const NAME = { long: '반달 펴기', ear: '둥실둥실', pat: '우리 아이 찾기', solid: '우리 아이 찾기', veil: '리본 그리기', crown: '왕관 켜기', dbl: '두 갈래 맞추기', short: '번개 돌기', girl: '따라 돌기', giant: '큰 물결' }, PART = { long: '꼬리', ear: '큰 귀', pat: '무늬', solid: '단색', veil: '꼬리', crown: '왕관', dbl: '두 갈래', short: '날쌤', girl: '춤', giant: '힘' };
  const TIP = { long: '반달이 꽉 차는 순간에 떼요', ear: '세게 말고 가볍게 톡톡 눌러요', pat: '큰 얼룩 하나를 골라 외워 두면 쉬워요', solid: '밝기도 함께 견줘 봐요', veil: '앞의 빛길을 보며 천천히 밀어요', crown: '빛이 금빛 살에 오기를 기다려요', dbl: '짧게 나눠 눌러도 돼요', short: '어항 양쪽 끝을 함께 봐요', girl: '왼쪽, 오른쪽을 입으로 따라 해 봐요', giant: '물결이 종에 닿을 때 떼요' };
  // 부문마다 무대 천 둘. 베타가 더 또렷하게 보이는 쪽을 건다
  const CLOTH = { long: ['#33588a', '#a9cfdc'], ear: ['#e2a07e', '#5a4668'], pat: ['#6c8553', '#efe3c6'], solid: ['#efe3c6', '#4c5663'], veil: ['#74486a', '#e7c3cf'], crown: ['#7c3540', '#d3dbe6'], dbl: ['#2f7174', '#bfe0d2'], short: ['#414b63', '#bfd6e0'], girl: ['#d98f9c', '#456277'], giant: ['#285a78', '#b9d8e0'] };
  // 올해의 베타는 그 아이가 올해 리본을 딴 부문의 놀이로 겨룬다. 금 리본을 먼저, 같으면 가까운 날을 본다
  const of = (d, f) => { if (!d) return ''; if (d.id !== 'grand') return PLAY[d.id] ? d.id : ''; const D = Contest.data(), y = Contest.yearOf(Core.S.day), x = f && D.log.filter(x => x.id === f.id && PLAY[x.div] && x.rank < 2 && Contest.yearOf(x.day) === y).sort((a, b) => a.rank - b.rank || b.day - a.day)[0]; return x ? x.div : ''; };
  function play(kit) { K = kit; const g = K.G, v = K.contrast(g.f); g.play = of(g.d, g.f); K.drape(CLOTH[g.play].slice().sort((a, b) => v(b) - v(a))[0]); PLAY[g.play](g); }
  return { of, play, NAME, PART, TIP, CLOTH, IDS: Object.keys(PLAY) };
})();
