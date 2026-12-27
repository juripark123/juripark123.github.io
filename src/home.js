// 집 어항: 돌보기, 헤엄, 교배, 치어장, 새끼 공개
const Home = (() => {
  let tray = false, mode = '', watching = false;                 // mode: '', feed, clean, mirror, hunt
  const S = () => Core.S, cur = () => S().fish[S().cur] || S().fish[0];
  const SHADE = ['rgba(255,226,170,.10)', '', 'rgba(232,120,70,.20)', 'rgba(18,28,74,.42)'];
  function enter() {                                              // 어항 화면으로
    World.leave(); World.stageFull(); window.place = 'tank'; mode = ''; stage.glass = 1; $('#app').classList.add('tanked'); watching = false; $('#scene').replaceChildren(); $('#stage').style.visibility = '';
    stage.on = {}; stage.foods = []; stage.other = null; stage.floor = 0; stage.air = 0; stage.home = null; stage.hideMe = 0; stage.flaring = 0; stage.goal = null; stage.hungry = 0; stage.zoom = .72; stage.follow = false; stage.wander = true; stage.cam = [0, 0]; if (stage.me) { stage.me.x = Math.min(stage.w * .8, stage.me.x); stage.me.y = Math.min(stage.h * .7, stage.me.y); }
    show(); Sound.ambient('tank');
    if (!stage.wasIn) { stage.wasIn = 1; Decorate.warm(); }
  }
  function show() {
    const s = S(), f = cur(); s.cur = Math.max(0, s.fish.indexOf(f)); if (!watching) stage.zoom = Girls.zoom(f); stage.soft = .42; stage.shade = SHADE[s.slot]; stage.items = Core.tankFor(f).items;
    if (stage.f !== f) stage.put(f); stage.stageOf = 3; stage.world(1, 1); stage.rest = s.slot === 3 ? [.5, .7] : null; stage.on = { hand: 1, touch: () => petted(f), tick: near(f), tap: toDecor }; const a = Diary.aura(f); if (a) stage.on.draw = a; Girls.friends(f); ui();
  }
  // 장식을 톡 누르면 베타가 가서 논다
  function toDecor(x, y) { const m = stage.me; if (!m || stage.foods.length || Math.hypot(x - m.x, y - m.y) < stage.w * .2) return false; const i = Decorate.at(stage, x, y); if (!i || !Idle.play(stage, i)) return false; Sound.pop(); return true; }
  function petted(f) { const h = Core.love(f, 1); Easy.hearts(h ? 5 : 2); Core.save(); if (!Tricks.show(f) && f.love >= 30) { stage.me.vx += stage.me.face * 260; } ui(); }
  // 손가락을 졸졸 따라다닌 시간도 친밀도가 된다
  function near(f) { let t = 0; return dt => { if (!stage.goal) return; t += dt; if (t > .35 && !S().tips.swim) { S().tips.swim = 1; ui(); } if (t < 4) return; t = 0; const h = Core.love(f, 1); if (h) { Easy.hearts(4); ui(); } Core.save(); }; }
  function call(f) { sheets.slice().forEach(p => p.close()); Sound.love(); toast(`${nameOfFish(f)}!`, 1200); const r = $('#stage').getBoundingClientRect(), m = stage.me, shy = f.love < 10, to = [r.width * .5, r.height * .46], from = [m.x, m.y], g = stage.goal = shy ? to.map((v, i) => from[i] + (v - from[i]) * .6) : to, wait = Math.min(3200, 700 + Math.hypot(g[0] - m.x, g[1] - m.y) * 9); tray = false; const more = Core.love(f, 1); Core.save(); ui(); setTimeout(() => { if (stage.goal !== g) return; stage.goal = null; if (window.place === 'tank' && !mode) { Idle.next(stage, 'peek'); if (!shy || more) Easy.hearts(shy ? 2 : 5); Sound.pop(); } }, wait); }
  const flip = d => Tanks.go(d);
  const camera = () => el('button', { type: 'button', class: 'round snapper', 'aria-label': '사진 찍기', onclick: () => Book.shoot(cur()) }, icon('camera'));
  // 시간과 코인
  function top() {
    const s = S();
    return el('div', { class: 'top' },
      el('button', { class: 'chip clock', onclick: dayOpen, 'aria-label': `하루 보기. ${Core.SEASONS[Core.season()]} ${(Core.yearDay() - 1) % 14 + 1}일 ${Core.SLOTS[s.slot]}${Weather.name() ? ', ' + Weather.name() : ''}` }, Easy.date(), Easy.clock(), Weather.name() ? pict(/눈/.test(Weather.name()) ? 'snow' : 'rain') : null),
      S().act > 1 || S().kept ? Tanks.chip() : null, Full.back(), el('div', { class: 'chip coin' }, el('i', {}), s.coin.toLocaleString()));
  }
  const newBook = () => S().newStamp;
  const babies = () => Core.stage() === 3 || S().opened;
  function bar() {
    const b = (label, ic, fn, { on, dot } = {}) => el('button', { type: 'button', 'aria-pressed': on ? 'true' : null, onclick: () => { Sound.tap(); fn(); } }, pict(ic), label, dot ? el('i', { class: 'dot' }) : null);
    const here = window.place;
    if (here === 'tank') return el('nav', { class: 'bar' }, b('집', 'home', () => World.room()), b('돌보기', HealthView.due() ? 'health' : 'care', careTray, { on: tray, dot: !Core.cared() || HealthView.due() }), b('놀이', 'play', playOpen), b('교배', 'breed', breedOpen, { dot: babies() }), b('더보기', 'more', moreOpen, { dot: Mail.unread() > 0 || Diary.fresh() || Guest.due() }));
    return el('nav', { class: 'bar' }, b('집', 'home', () => World.room(), { on: here === 'room' }), b('돌보기', HealthView.due() ? 'health' : 'care', careNow, { dot: !Core.cared() || HealthView.due() }), b('마을', 'village', () => World.village(), { on: here === 'village' }), b('도감', 'book', () => Book.open(), { dot: newBook() }), b('더보기', 'more', moreOpen, { dot: Mail.unread() > 0 || Diary.fresh() || Guest.due() }));
  }
  // 글 대신 손가락이 다음에 누를 곳을 가리킨다. [자리, 손짓]
  function hint() {
    const s = S(), at = q => $('#ui ' + q), bar = ic => { const p = at(`.bar .p-${ic}`); return p && p.parentNode; }; if (mode || watching) return null;
    if (!s.fedClean[0] && (s.day < 4 || !s.tips.fed)) return [at('.need'), 'tap'];
    if (s.day < 4 && s.fedClean[0] && !s.fedClean[1]) return [at('.moss.l') || [.1, .5], 'rub'];
    if (s.broods === 0 || s.opened && s.broods < 3 || Core.stage() === 3 && s.broods < 3) return [bar('breed'), 'tap'];
    if (!s.tips.swim && s.day === 1) return [[.5, .52], 'drag'];
    if (s.kept && (s.day < 3 && !s.today.trip || s.day === 1)) return [bar('home'), 'tap']; return null;
  }
  function ui() {
    const s = S(), f = cur(), box = $('#ui'); if (window.place !== 'tank') return World.ui();
    if (watching) return box.replaceChildren(camera(), el('button', { class: 'round', style: 'position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top));opacity:.75', 'aria-label': '버튼 다시 보기', onclick: () => { watching = false; stage.zoom = Girls.zoom(cur()); ui(); } }, icon('x')));
    if (mode) return;
    const ill = Health.sick(f), hungry = !s.fedClean[0];
    box.replaceChildren(top(), camera(),
      el('div', { class: 'name' }, s.fish.length > 1 ? el('button', { class: 'round', 'aria-label': '이전 어항', onclick: () => flip(-1) }, icon('left')) : null,
        el('button', { class: 'chip', onclick: () => detail(f) }, sexMark(f), el('b', {}, nameOfFish(f))),
        s.fish.length > 1 ? el('button', { class: 'round', 'aria-label': '다음 어항', onclick: () => flip(1) }, icon('right')) : null),
      ...(s.fedClean[1] || tray ? [] : Easy.algae(clean)),
      tray ? '' : ill ? Easy.need('health', `${nameOfFish(f)} 살펴보기`, () => HealthView.open(f)) : hungry ? Easy.need('feed', '배고파요. 먹이 주기', feed) : '',
      ...(tray ? [el('div', { class: 'tray' }, HealthView.button(), el('button', { class: s.fedClean[0] ? 'done' : '', 'aria-label': s.fedClean[0] ? '먹이 줬어요' : null, onclick: feed }, pict('feed'), '먹이', s.fedClean[0] ? tick() : null), el('button', { class: s.fedClean[1] ? 'done' : '', 'aria-label': s.fedClean[1] ? '깨끗해요' : null, onclick: () => clean() }, pict('water'), '물갈이', s.fedClean[1] ? tick() : null), el('button', { onclick: mirror }, pict('mirror'), '거울'), s.slot === 3 || ill ? null : el('button', { onclick: () => call(f) }, pict('talk'), '부르기'), el('button', { onclick: () => World.decorate(f) }, pict('plant'), '꾸미기'), (s.mats.almond && Core.dull(f)) ? el('button', { onclick: () => { Core.give('almond', -1); f.cared = s.day; Core.save(); Easy.tell('shine', '색이 또렷해졌어요'); ui(); } }, World.pic('almond', 28, 'item'), '아몬드잎') : null)] : []),
      tray || ill ? '' : HealthView.chip(f) || '', bar());
    Easy.oneDot(box); const go = tray ? null : hint(); if (go && go[0]) Easy.hand(...go);
  }
  const tick = () => { const i = icon('check'); i.classList.add('check'); return i; };
  function careTray() { tray = !tray; ui(); }
  function careNow() { World.stageFull(); enter(); if (!tray) careTray(); }   // 방이나 마을에서 바로 돌보기로
  const work = (title, stop) => $('#ui').replaceChildren(window.place === 'tank' ? camera() : '', el('div', { class: 'top' }, el('div', { class: 'chip', id: 'work' }, title), el('button', { class: 'round', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: stop }, icon('x'))));
  const say = t => { const w = $('#work'); if (w) w.replaceChildren(t); };
  function done() { mode = ''; tray = false; stage.on = {}; stage.hungry = 0; stage.foods = []; show(); }

  // 먹이: 수면을 톡톡 치면 먹이가 떨어지고 다가와 받아먹는다
  function feed() {
    if (S().fedClean[0]) return Easy.tell('feed', '배불러요');
    const fast = x => Health.sick(x) && x.ill.phase === 'care' && Health.of(x.ill.id).care.includes('fast'), L = S().fish.filter(x => !fast(x));   // 먹이를 쉬기로 한 아이는 빼고 준다
    if (L.length && fast(cur())) { const n = nameOfFish(cur()); S().cur = S().fish.indexOf(L[0]); show(); Easy.tell('nofeed', `${josa(n, '은', '는')} 오늘 쉬어요`, '다른 아이들에게 먹이를 줘요', 3000); }
    mode = 'feed'; stage.soft = 0; const f = cur();
    FeedUI.feed(f, { list: L.length ? L : S().fish, done, after: r => { if (mode !== 'feed') return; S().tips.fed = 1; const o = Core.care(0); toast(FeedUI.praise(r)); done(); o && pass(o); } });
  }
  // 물갈이: 이끼를 문질러 지운다
  function clean(ev) {
    if (S().fedClean[1]) return Easy.tell('water', '맑아요');
    mode = 'clean'; const G = Easy.gauge('water', '이끼 닦기'); work(G.box, stopIt); if (!ev || ev.type !== 'pointerdown') Easy.hand([.5, .5], 'rub'); const c = el('canvas', { style: 'position:absolute;inset:0;width:100%;height:100%;touch-action:none' }), w = c.width = View.style === 'px' ? 180 : 300, h = c.height = Math.round(180 * stage.h / stage.w), g = c.getContext('2d');
    const px = View.style === 'px', moss = Pics.art('algae'); g.imageSmoothingEnabled = !px; if (moss) for (let i = 0; i < 46; i++) { const r = w * (.09 + Math.random() * .13), a = (i % 6 + Math.random()) / 6 * w, b = h * (.12 + (Math.floor(i / 6) + Math.random()) / 8 * .76); g.save(); g.globalAlpha = .5 + Math.random() * .3; g.translate(a, b); g.scale(Math.random() < .5 ? -1 : 1, 1); if (!px) g.rotate(Math.random() * 6.28); g.drawImage(moss.im, moss.x, moss.y, moss.w, moss.h, -r, -r * .9, r * 2, r * 1.8); g.restore(); } else for (let i = 0; i < 190; i++) { const a = Math.random() * w, b = h * (.13 + Math.random() * .74), r = 6 + Math.random() * 15; g.fillStyle = `rgba(${70 + Math.random() * 45 | 0},${120 + Math.random() * 40 | 0},${62 + Math.random() * 20 | 0},${px ? .42 : .2})`; if (px) g.fillRect(a - r, b - r, r * 2 - r * 2 % 4, r * 2 - r * 2 % 4); else { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } }
    const sum = () => { const d = g.getImageData(0, 0, w, h).data; let n = 0; for (let i = 3; i < d.length; i += px ? 32 : 88) if (d[i] > 20) n++; return n; }, all = sum(); let last = null, tick = 0, over = false, paw = null; stage.box.append(c); stage.on = { ...stage.on, tick: dt => { if (!paw || over) return; const q = stage.goal || [stage.me.x, stage.me.y], e = 1 - Math.exp(-dt * 3); stage.goal = [q[0] + (paw[0] - q[0]) * e, q[1] + (paw[1] - q[1]) * e]; } }; /* 베타가 닦는 손을 따라다닌다 */ c.classList.add('ui');
    function stopIt() { stage.goal = null; c.remove(); done(); }
    c.onpointerdown = e => { last = null; Easy.hand(null); rub(e); c.setPointerCapture(e.pointerId); }; if (ev && ev.type === 'pointerdown') { try { c.setPointerCapture(ev.pointerId); } catch (e) {} rub(ev); } c.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') rub(e); };
    function rub(e) {
      if (over) return; const r = c.getBoundingClientRect(); paw = [e.clientX - r.left, e.clientY - r.top]; const x = (e.clientX - r.left) / r.width * w, y = (e.clientY - r.top) / r.height * h; g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = w * .322; g.beginPath(); g.moveTo(...(last || [x, y])); g.lineTo(x + .1, y); g.stroke(); last = [x, y]; if (tick++ % 4) return; if (Math.random() < .7) stage.splash(paw[0], paw[1], 2, 'rgba(255,255,255,.85)');
      Sound.wipe(); const p = 1 - sum() / all; G.set(p / .74);
      if (p > .74) { over = true; stage.goal = null; c.style.transition = 'opacity .35s'; c.style.opacity = 0; Sound.good(); Sound.buzz(30); shine(); const o = Core.care(1); setTimeout(() => { stopIt(); Easy.tell(['water', 'shine'], '반짝!', '물이 맑아지고 색이 또렷해졌어요'); o && pass(o); Idle.next(stage, 'dart'); }, 480); }
    }
  }
  // 맑아진 물에 빛이 한 번 쓸고 지나간다
  function shine() { const e = el('div', { class: 'gleam', 'aria-hidden': 'true' }); stage.box.append(e); setTimeout(() => e.remove(), 900); for (let i = 0; i < 16; i++) stage.splash(stage.w * Math.random(), stage.h * (.2 + Math.random() * .6), 1, 'rgba(255,250,214,.95)'); }
  // 거울: 손거울을 끌면 다가와 비친 제 모습을 보고 지느러미를 활짝 편다. 거울을 멀리하면 접는다. 사진 찍기 좋다
  function mirror() {
    let want = 0, pose = 0, open = 0, ok = 0, tired = 0; mode = 'mirror'; stage.flaring = 0; stage.rest = null; Sound.good(); const f = cur(), k = stage.w / 390, R = 62 * k, low = stage.h * .66; let mx = stage.w * .8, my = stage.h * .42, tx = mx, ty = my;
    const hold = (x, y) => { tx = Math.max(R * .8, Math.min(stage.w - R * .8, x)); ty = Math.max(stage.h * .24, Math.min(low, y)); Easy.hand(null); return true; };
    // 거울 속: 같은 베타를 거울 면에서 뒤집어 놓고 동그란 거울 안쪽만 보여 준다
    const glass = () => { const m = stage.me, side = mx > stage.w / 2 ? 1 : -1, o = stage.mouth(), gap = Math.max(0, (mx - o[0]) * side - R * .8 - 26 * k); stage.other = { f, x: mx + side * (Math.abs(o[0] - m.x) - R * .5 + gap * .6), y: m.y + (my - o[1]) * .6, vx: 0, vy: 0, face: -side, near: m.near, flare: m.flare, full: 0, fan: m.fan, puff: m.puff, ph: m.ph, beat: m.beat, twin: m, a: 1 }; stage.mateC.style.clipPath = `ellipse(${R * .8}px ${R}px at ${mx}px ${my}px)`; return side; };
    stage.on = { idle: false, down: hold, drag: hold, tap: () => true,
      tick(dt) {
        const m = stage.me; if (want) { want = 0; pose = .01; }
        if (pose) {                                                  // 사진: 거울을 치우고, 활짝 편 채 가운데로 와서 찍는다
          pose += dt; mx += (stage.w + R * 3 - mx) * (1 - Math.exp(-dt * 7)); if (mx < stage.w + R) glass(); else stage.other = null; stage.flaring = 1; stage.soft = .9; stage.goal = [stage.w / 2 + m.face * Idle.snout(stage), stage.h * .46];
          if (m.flare > .92 && Math.abs(m.x - stage.w / 2) < 7 && Math.abs(m.y - stage.h * .46) < 12 && !stage.other || pose > 3.5) { Book.shoot(f); pose = 0; stage.soft = .42; tx = m.face > 0 ? stage.w * .8 : stage.w * .2; mx = m.face > 0 ? stage.w + R : -R; } return;
        }
        const q = 1 - Math.exp(-dt * 12); mx += (tx - mx) * q; my += (ty - my) * q; const side = glass(), gx = mx - side * (R * .8 + 26 * k); stage.goal = m.face === side ? [gx, my] : [m.x + side * 60 * k, my]; const o = stage.mouth(), see = Math.hypot(o[0] - gx, o[1] - my) < 60 * k && m.face === side;
        if (see && !tired) { stage.flaring = 1; if (m.flare > .8) open += dt; if (open > 5.5) tired = 1.4; } else { stage.flaring = 0; if (tired && (tired -= dt) <= 0) { tired = 0; open = 0; } }      // 실컷 폈으면 잠깐 쉰다
        if (!ok && open > 1.6) { ok = 1; const s = S(); if (!s.today.mirror) { s.today.mirror = 1; Core.love(f, 1); Core.save(); } Easy.hearts(5); Sound.love(); }
      },
      draw(g) {
        const P = View.style === 'px', rx = R * .8, ink = P ? '#22303f' : 'rgba(74,52,26,.8)'; { const T = 3.62 * R; g.save(); g.beginPath(); g.ellipse(mx, my, rx, R, 0, 0, 7); g.fillStyle = 'rgba(232,248,252,.2)'; g.fill(); const art = Pics.fit(g, 'mirror', mx, my + T * .157, R * 2.27, T); if (art) { g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5 * k; g.beginPath(); g.ellipse(mx, my, rx * .74, R * .78, 0, 3.5, 4.3); g.stroke(); } g.restore(); if (art) return; } g.save(); g.lineCap = 'round'; for (const [c, w] of [[ink, 17], ['#c08a4a', 12]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(mx, my + R + 6 * k); g.lineTo(mx, my + R + 58 * k); g.stroke(); }
        g.beginPath(); g.ellipse(mx, my, rx, R, 0, 0, 7); g.fillStyle = 'rgba(232,248,252,.2)'; g.fill(); for (const [c, w] of [[ink, 13], ['#d9a75e', 8]]) { g.strokeStyle = c; g.lineWidth = w * k; g.stroke(); }
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5 * k; g.beginPath(); g.ellipse(mx, my, rx * .74, R * .78, 0, 3.5, 4.3); g.stroke(); g.restore();
      } };
    glass();
    $('#ui').replaceChildren(el('div', { class: 'top' }, el('div', { class: 'chip', 'aria-label': `${josa(nameOfFish(f), '이', '가')} 거울을 보고 있어요` }, pict('mirror')), el('button', { class: 'round', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: end }, icon('x'))), el('div', { class: 'tray', style: 'bottom:calc(30px + env(safe-area-inset-bottom))' }, el('button', { onclick: () => { want = 1; tired = 0; open = Math.min(open, 2); } }, icon('camera'), '사진 찍기')));
    if (!S().tips.mirror) { S().tips.mirror = 1; Easy.hand([.8, .5], 'drag'); }
    function end() { stage.on = {}; stage.flaring = 0; stage.goal = null; stage.other = null; stage.mateC.style.clipPath = ''; done(); }
  }
  // 잠자기. 안 한 돌보기가 있으면 한 번 묻는다
  async function bed() { const s = S(); if (!Core.cared() && !await ask('그냥 잘까요?', el('span', { class: 'undone' }, el('span', {}, '아직 안 했어요'), [['feed', (s.today.meal || {}).full > 0 ? '먹이 마저 주기' : '먹이 주기', feed], ['water', '물갈이', clean]].map(([ic, t, fn], i) => s.fedClean[i] ? null : el('button', { type: 'button', class: 'chip', onclick: () => { Sound.tap(); sheets.slice().forEach(p => p.close()); if (window.place !== 'tank') { World.stageFull(); enter(); } if (!mode) fn(); } }, pict(ic), t))), '잘래요')) return; if (!await Tanks.tidy()) return; pass(Core.sleep()); }
  // 하루
  function dayOpen() {
    const s = S(); s.tips.day = 1;
    const p = sheet(`${Core.SEASONS[Core.season()]} ${(Core.yearDay() - 1) % 14 + 1}일 ${Core.SLOTS[s.slot]}`, [Easy.clock(true), Easy.fry(), s.act >= 2 ? World.calendar() : null],
      { foot: [btn('잠자리에 들기', () => { p.close(); bed(); }, '', 'moon')] }); BookArt.watch(p.box);
  }
  // 시간이 지난 결과를 보여 준다
  async function pass(o) {
    const lit = Core.checkGoals();
    if (o && o.days) {
      const v = el('div', { class: 'shade dusk' }, pict('moon')); $('#sheets').append(v); Sound.sleep(); await new Promise(r => setTimeout(r, 750)); await Night.show(o.sold); const turn = (S().day - 1) % 14 === 0, last = turn && o.news.some(n => n === 'festival' || n === 'wish'); if (turn && !last) await Night.turn(); v.remove();
      if (window.place === 'tank') { tray = false; show(); } else World.room();
      for (const n of o.news) if (!['show', 'peddler', 'birth', 'fair', 'sky'].includes(n)) await World.news(n);   // 이 다섯은 하루 마무리 화면에 그림으로 나온다
      if (last) await Night.turn();
    } else if (window.place === 'tank' && !mode) show(); else if (o && ['room', 'village', 'shop'].includes(window.place)) World.ui(true); else ui();   // 시간이 흘렀으면 배경의 빛도 바뀐다
    await World.lit(lit); ui(); Diary.check(); Rival.check();
  }
  const spend = n => pass(Core.step(n));

  // 놀이 (arcade.js)
  const playOpen = () => Play.open(() => { watching = true; stage.zoom = Girls.zoom(cur()) + .06; ui(); });
  // 코인은 하루에 종류별 첫 판만, 시간도 그때만 쓴다
  function reward(k, coin) { const s = S(); if (s.today[k]) { toast('연습이라 코인은 없어요. 잘했어요'); return enterBack(); } s.today[k] = 1; s.coin += coin; Sound.coin(); toast(`${coin}코인을 받았어요`); enterBack(); spend(1); }
  function enterBack() { if (window.place === 'tank' || window.place === 'swim') enter(); else World.ui(true); }
  // 작은 물놀이 마당: 화면 하나 크기의 빈 물속에 베타 한 마리 (tricks.js, nestgame.js)
  function arena(f, zoom) { World.leave(); World.stageFull(); $('#stage').style.visibility = ''; stage.on = {}; stage.other = null; window.place = 'swim'; mode = 'hunt'; Object.assign(stage, { floor: 0, air: 0, items: [], shade: '', zoom, rest: null, home: null, hungry: 0, flaring: 0, wander: false, foods: [], goal: null, cam: [0, 0] }); if (stage.f !== f) stage.put(f); stage.stageOf = 3; stage.world(1, 1); stage.me.x = stage.W / 2; stage.me.y = stage.H * .5; stage.me.vx = stage.me.vy = 0; Sound.ambient('water'); }
  const hunt = free => Play.hunt(free);

  // ---------- 교배 ----------
  let pickM = null, pickF = null;
  function breedOpen(lamp) {
    const s = S(), trying = lamp === 'try'; if (!trying) { if (s.opened || Core.stage() === 3) return Nursery.reveal(); if (!Core.penFree()) return Nursery.open(); }   // 'try'는 치어가 있어도 짝만 맞춰 보는 창
    const folk = Birthday.guests(), pool = [...s.fish, ...Aqua.all(), ...folk], ms = pool.filter(f => f.sex === 'm'), fs = pool.filter(f => f.sex === 'f'), far = f => !!f && Aqua.all().includes(f), spot = f => far(f) ? el('span', { class: 'faraway' }, pict('tank'), '수족관') : folk.includes(f) ? el('span', { class: 'faraway' }, pict('gift'), Birthday.hostName(f)) : null; const can = f => Core.ready(f) && !Health.sick(f); if (!ms.includes(pickM) || !can(pickM)) pickM = ms.find(can) || ms[0]; if (!fs.includes(pickF) || !can(pickF)) pickF = fs.find(can) || fs[0]; if (lamp === 1 && ![pickM, pickF].some(f => Core.helps(f, 'mate'))) { const w = s.fish.find(f => !f.family && can(f) && Core.helps(f, 'mate')); if (w) w.sex === 'm' ? pickM = w : pickF = w; } if (lamp && lamp.m && lamp.f && s.fish.includes(lamp.m) && s.fish.includes(lamp.f)) { pickM = lamp.m; pickF = lamp.f; } if (lamp > 1) { const b = Easy.bestPair(); if (b) { pickM = b.m; pickF = b.f; } }
    if (lamp && lamp.guest && can(lamp.guest)) { const g = lamp.guest, x = cardPairs(pool.filter(f => !f.family && can(f) && (f === g || f.sex !== g.sex)))[0]; if (x) { pickM = x.m; pickF = x.f; } else g.sex === 'm' ? pickM = g : pickF = g; }   // 마을 사람 곁에서 짝을 찾아 주러 왔다
    if (!lamp && s.wish2 && s.wish2.every(id => pool.some(f => f.id === id && can(f)))) { pickM = pool.find(f => f.id === s.wish2[0]); pickF = pool.find(f => f.id === s.wish2[1]); }   // 찜해 둔 짝
    const kept = () => !!s.wish2 && pickM && pickF && s.wish2[0] === pickM.id && s.wish2[1] === pickF.id;
    const p = sheet(trying ? '짝 맞춰 보기' : '교배', [], { full: true, ic: 'breed', foot: [btn('', () => { if (!trying) return away() ? bring() : go(0); s.wish2 = kept() ? null : [pickM.id, pickF.id]; Core.save(); Sound.love(); draw(); }, 'wide')] });
    // 가을 등불이면 새 도장 먼저, 아니면 새 품종 카드 먼저
    const news = () => { const at = pairs.find(x => x.m === pickM && x.f === pickF), cards = cardsView(Core.cardsFrom(pickM, pickF), at && at.c), gift = Easy.giftRow(pickM, pickF); return [turner(), ...(Core.lampNow() === 2 ? [gift, cards] : cards ? [cards] : [gift])]; };
    const pairs = S().broods ? cardPairs(pool.filter(f => !f.family && can(f))) : [], away = () => [pickM, pickF].find(far);
    // 새 카드가 나올 짝을 한 쌍씩 넘겨 본다
    function turner() {
      const n = pairs.length, i = pairs.findIndex(x => x.m === pickM && x.f === pickF), to = d => { const x = pairs[i < 0 ? d > 0 ? 0 : n - 1 : (i + d + n) % n]; pickM = x.m; pickF = x.f; Sound.pop(); draw(); }; if (!n) return null; if (n === 1 && !i) return el('div', { class: 'turner only' }, el('span', {}, pict('book'), '지금은 새 카드가 나올 짝이 이 한 쌍이에요'));
      const b = (ic, t, d) => el('button', { type: 'button', class: 'round', 'aria-label': t, onclick: () => to(d) }, icon(ic));
      return el('div', { class: 'turner', role: 'group', 'aria-label': `새 품종 카드가 나올 짝 ${n}쌍${i < 0 ? '' : ` 가운데 ${i + 1}번째`}` }, b('left', '앞의 짝', -1), el('span', {}, pict('book'), el('span', {}, '새 카드가 나올 짝'), el('b', {}, i < 0 ? `${n}쌍` : `${i + 1}/${n}`)), b('right', '다음 짝', 1));
    }
    function bring() { const f = away(); Aqua.bring(f, () => { Sound.plop(); toast(`${nameOfFish(f)}, 집에 잘 왔어요`); draw(); }, [pickM, pickF]); }
    const draw = () => {
      const side = (label, list, sel, set) => {
        if (!sel) return el('div', { class: 'mate' }, el('p', { class: 'muted' }, `${label}이 없어요`), S().helpDay !== S().day ? btn('할머니께 부탁하기', () => { const x = Core.dress(Genes.random(Math.random, label === '수컷' ? 'm' : 'f')); Tanks.keep(x, () => { S().helpDay = S().day; Core.save(); toast('할머니가 한 마리를 보내 주셨어요'); p.close(); breedOpen(); }); }, 'sub') : null);
        const good = Easy.goodMates(list, sel.sex === 'm' ? pickF : pickM), rest = Health.sick(sel) ? 'health' : Core.ready(sel) ? '' : 'moon', many = list.length > 1;
        return el(many ? 'button' : 'div', { class: 'mate', type: many ? 'button' : null, 'aria-label': `${label} ${nameOfFish(sel)}${rest ? ', 오늘은 쉬어요' : ''}${many ? '. 눌러서 바꾸기' : ''}`, onclick: many ? () => { Sound.tap(); World.pickFish(label, list, f => { set(f); draw(); }, f => Health.sick(f) || !Core.ready(f) ? '쉬는 중' : spot(f) || Core.breedName(f), f => Core.helps(f, 'mate') || good(f) || (Core.cardsFrom(f, sel === pickM ? pickF : pickM).length ? cardMark() : null)); } : null }, el('span', { class: 'sx ' + sel.sex }, sel.sex === 'm' ? '♂' : '♀'), el('div', { class: 'tank' }, View.picture(sel, 160, 118), Core.helps(sel, 'mate') || good(sel) ? lampMark() : null), el('b', {}, nameOfFish(sel)), spot(sel), rest ? el('span', { class: 'rest' }, pict(rest)) : null, many ? el('span', { class: 'swap' }, icon('swap')) : null);
      };
      const ok = pickM && pickF, no = Core.whyNot(pickM, pickF);
      p.fill(trying ? null : Nursery.strip(p), el('div', { class: 'pairing' }, side('수컷', ms, pickM, f => pickM = f), pict('breed'), side('암컷', fs, pickF, f => pickF = f)), trying ? null : Strain.line(pickM, pickF, (m, f) => { pickM = m; pickF = f; draw(); }), ok ? Album.hope(pickM, pickF, (m, f) => { pickM = m; pickF = f; Sound.pop(); draw(); }) : null, ok ? GeneMap.brief(pickM, pickF) : null, ok ? news() : null, ok ? GeneMap.couple(pickM, pickF, () => { draw(); ui(); }) : null, ok ? oddsView(Core.predict(pickM, pickF)) : null, ok ? guessView(draw) : null, ok && !no && !trying && !away() && s.act >= 2 && s.broods ? btn(s.dance ? el('span', { class: 'row', style: 'justify-content:center' }, '구애 춤 다시 추기', el('span', { class: 'dancehearts', role: 'img', 'aria-label': `지난 기록 하트 ${s.dance} / ${Dance.STEPS}` }, Array.from({ length: Dance.STEPS }, (_, j) => { const h = icon('heart'); if (j < s.dance) h.classList.add('on'); return h; }))) : '구애 춤 추고 교배하기', dance, 'sub wide') : null);
      const b = p.el.querySelector('footer .btn'); if (trying) { b.disabled = !ok; b.setAttribute('aria-pressed', String(kept())); b.replaceChildren(icon('heart'), kept() ? '찜한 짝이에요' : '이 짝 찜하기'); BookArt.watch(p.box); return; } if (away()) { b.disabled = false; b.replaceChildren(`${nameOfFish(away())} 집으로 데려오기`); BookArt.watch(p.box); return; } b.disabled = !!no; b.replaceChildren(no || (s.broods === 0 ? '첫 교배하기' : s.coin >= Core.fee() ? won(`교배하기 · ${Core.fee()}코인`) : '할머니의 도움으로 교배하기')); BookArt.watch(p.box);
    };
    function dance() { const no = Core.whyNot(pickM, pickF); if (no) return toast(no); p.close(); Dance.play(pickM, pickF, ok => { S().dance = Math.max(S().dance || 0, ok); enter(); go(ok); }); }
    function go(ok) { const no = Core.mate(pickM, pickF); if (no) return toast(no); if (kept()) s.wish2 = null; p.close(); for (const f of [pickM, pickF]) if (folk.includes(f)) { const h = Birthday.hostName(f); Birthday.thank(f); toast(el('span', { class: 'tell' }, pict('breed'), el('b', {}, `${josa(h, '이', '가')} 새끼 소식에 기뻐해요`)), 3200); } const born = Core.newest; const plus = Dance.gain(Math.max(ok, S().dance || 0)), nest = S().broods > 1 ? Foam.use(pickM.sex === 'm' ? pickM : pickF) : 0; if (nest) { born.crowd += nest; Core.save(); toast(`미리 지은 거품집 덕분에 치어가 ${nest}마리 더 태어나요`, 3600); } if (plus) { born.crowd += plus; Core.save(); toast(`${ok ? '춤이 잘 맞아서' : '익힌 춤 덕분에'} 치어가 ${plus}마리 더 태어나요`, 3600); } Sound.big(); if (S().broods === 1) { toast('첫 새끼들은 바로 자랐어요'); Nursery.reveal(); } else { ui(); Nursery.open(born); } }
    draw();
  }
  // 새 품종 카드마다 가장 잘 나올 짝을 하나씩, 잘 나오는 차례로. 한 짝이 여러 카드의 으뜸이면 한 번만 나온다. 비슷하면 집에 있는 아이가 먼저고, 여덟 쌍이 안 되면 다른 짝도 뒤에 붙인다
  function cardPairs(L) {
    const best = new Map(), out = [], rest = [], put = b => { if (!out.some(x => x.m === b.m && x.f === b.f)) out.push(b); };
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f') for (const x of Core.cardsFrom(m, f)) { const v = x.p * (x.sure ? 1 : .5) * (S().fish.includes(m) ? 1 : .9) * (S().fish.includes(f) ? 1 : .9), b = best.get(x.c); if (!b || v > b.v) best.set(x.c, { m, f, v, c: x.c }); rest.push({ m, f, v, c: x.c }); }
    const by = (a, b) => b.v - a.v; [...best.values()].sort(by).forEach(put); for (const b of rest.sort(by)) { if (out.length >= 8) break; put(b); } return out;
  }
  function cardsView(L, first) {
    if (first) L = [...L.filter(x => x.c === first), ...L.filter(x => x.c !== first)];
    return L.length ? el('div', { class: 'kids newcards' }, el('b', {}, '새 품종 카드가 나올 수 있어요'), el('div', { class: 'tiles c3' }, L.slice(0, 3).map(x => el('div', { class: 'tile', role: 'img', 'aria-label': `${x.c.name}. ${x.sure ? `한 배에서 ${Math.max(1, Math.round(x.p * 100))}%쯤` : '확률은 아직 몰라요'}` }, el('span', { class: 'face' }, BookArt.card(x.c, null, 112, 84), x.sure ? el('b', { class: 'badge' }, `${Math.max(1, Math.round(x.p * 100))}%`) : null), el('small', {}, x.c.name))))) : null;
  }
  const oddsView = list => el('div', { class: 'kids' }, el('b', {}, '이런 새끼가 나올 수 있어요'), el('div', { class: 'tiles c3' }, [0, 1, 2].map(i => maybe(list, i))));   // 확률은 GeneMap.couple이 보여 준다
  // i번째로 그려 본 새끼. 확실히 아는 자리는 나올 확률대로, 모르는 자리는 부모 한쪽의 겉모습을 따른다. 숨은 것을 미리 알려 주지 않는다
  function maybe(list, i) {
    const need = {}; list.forEach((o, j) => { let r = ((j * 37 + i * 61 + 17) * 2654435761 >>> 0) % 997 / 997; const L = o.odds, x = o.sure ? L.find(x => (r -= x.p) < 0) || L[0] : L[(j + i) % L.length]; need[o.k] = Genes.COD[o.k] ? +x.id : x.id; });
    const c = { id: 'kid:' + i + JSON.stringify(need), name: '나올 수 있는 새끼', need }; return BookArt.card(c, BookArt.sampleOf(c), 112, 84);
  }
  // 가설 세우기
  function guessView(redraw) {
    const s = S(), g = s.guess; if (!Object.keys(s.study).length) return null;
    return el('div', { class: 'note row' }, g ? Easy.trait(g.k, g.id, 60, 44) : pict('study'), el('span', { class: 'grow' }, g ? g.name : '맞혀 보기'),
      btn(g ? '바꾸기' : '고르기', () => { const q = sheet('무엇이 나올까요', ['tail', 'size', 'len', 'pat', 'pig', 'tone', 'face', 'snout', 'brow', 'eyes', 'iris', 'scale', 'finc', 'finp', 'ear', 'dbl', 'body'].map(k => el('div', {}, el('h3', { style: 'margin-bottom:6px' }, Genes.LOCI[k].label), el('div', { class: 'traits grid4' }, (Genes.COD[k] ? Genes.COD[k].map((n, i) => [i, n]) : Genes.LOCI[k].a).map(a => Easy.chip(k, a[0], null, () => { s.guess = { k, id: a[0], name: a[1], topic: Core.topicOf(k) }; Core.save(); q.close(); redraw(); }, !!g && g.k === k && g.id === a[0]))))), { full: true }); BookArt.watch(q.box); }, 'sub'));
  }
  // ---------- 베타 정보 ----------
  function detail(f, first) {
    const s = S(), own = s.fish.includes(f), T = Genes.traits(f); let tab = first || 'me'; const was = f.name;
    const TABS = [['me', '나', 'breed'], ['gene', '유전자', 'dna'], ['kin', '가족', 'family']], tabs = el('div', { class: 'tabs', role: 'tablist' }), p = sheet(nameOfFish(f), [], { full: true, tabs, onclose: () => { if (f.name !== was) { Core.save(); ui(); } } });   // 이름을 바꿨으면 뒤 화면의 이름표도 바로 바꾼다
    const sell = async () => { if (s.fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요'); if (!await ask('떠나보낼까요?', `${josa(nameOfFish(f), '은', '는')} 좋은 집으로 가요. 사진과 가계도는 남아요. ${Core.priceNote(f)}`, '보내기')) return; Core.adopt(f); Sound.coin(); p.close(); if (window.place === 'tank') show(); else ui(); };
    const free = async () => { if (s.fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요'); if (await ask('놓아줄까요?', '넓은 물가로 돌아가요. 이 아이의 유전자가 야생에 퍼질 수 있어요.', '놓아주기')) { Core.release(f); p.close(); if (window.place === 'tank') show(); else ui(); } };
    function me() {
      const named = s.hall.some(h => h && h.id === f.id);
      return [el('div', { class: 'tank' }, View.picture(f, 350, 240)), el('div', { class: 'row' }, f.family ? el('span', { class: 'tier' }, '우리 가족') : tier(f), oneMark(f), el('span', { class: 'grow' }, `${f.sex === 'm' ? '♂' : '♀'} ${Core.TEMPERS[f.temper]}`), own ? Easy.love(f) : null), own && Health.sick(f) ? btn('아파요. 돌봐 주기', () => { p.close(); HealthView.go(f); }, 'wide') : null,
        own ? el('label', { class: 'namer' }, icon('pen'), el('input', { type: 'text', maxlength: 8, value: f.name, 'aria-label': '이름', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); }, oninput: e => { f.name = e.target.value.trim(); Core.save(); p.el.querySelector('h2').textContent = nameOfFish(f); } })) : null, el('p', { class: 'muted' }, Core.breedName(f)),
        own ? Easy.tiles(f.love >= 10 && f === cur() && window.place === 'tank' && !mode ? Easy.tile('talk', '부르기', () => call(f), { full: '이름 부르기' }) : null, Easy.tile('mirror', '카드', () => Book.card(f), { full: '베타 카드' }), Easy.tile('show', named ? '내리기' : '전당', () => { Book.hall(f); draw(); }, { full: named ? '전당에서 내리기' : '명예의 전당', on: named }), f.family ? null : Easy.tile('mail', '엽서', () => Friend.send(f), { full: '친구에게 엽서로 보내기' }), f.family ? null : Easy.tile('adopt', `${Core.price(f)}코인`, sell, { full: `분양 · ${Core.price(f)}코인` }), !f.family && s.act >= 3 ? Easy.tile('water', '놓아주기', free, { full: '물가에 놓아주기' }) : null) : null,
        own ? Show.card(f) : null, own ? FeedUI.card(f) : null, Able.card(f), Strain.card(f), Diary.card(f), own ? Tricks.card(f) : null];
    }
    const gene = () => { const w = Core.shown(f, 'wild'), nv = Core.shown(f, 'nov'); return [w ? el('p', { class: 'row' }, pict('plant'), '초록 논의 이끼빛') : null, nv ? el('p', { class: 'row' }, pict('star'), s.novel[nv].name) : null, GeneMap.tab(f, own, () => { draw(); ui(); })]; };
    const kin = () => [el('div', { class: 'grid', style: 'grid-template-columns:repeat(3,1fr)' }, [[1, '아기'], [2, '어린이'], [3, '어른']].map(([n, t]) => el('div', { class: 'fishcard' }, el('div', { class: 'tank' }, n < 3 ? Nursery.pic(n, f) : View.picture(f, 110, 84, { stage: n })), el('span', {}, t)))), el('p', { class: 'muted' }, `${f.gen}세대`), Book.tree(f)];
    function draw() {
      tabs.replaceChildren(...TABS.map(([k, n, ic]) => el('button', { type: 'button', role: 'tab', class: 'fchip', 'aria-pressed': String(tab === k), onclick: () => { Sound.tap(); tab = k; draw(); p.box.scrollTop = 0; } }, pict(ic), n))); p.fill({ me, gene, kin }[tab]()); BookArt.watch(p.box); p.box.querySelectorAll('details').forEach(d => d.ontoggle = () => BookArt.watch(p.box));
    }
    draw();
  }
  function moreOpen() {
    // 자주 쓰는 것만 바로 보이고 나머지는 꾸미기와 기록에 모은다. 새로 온 것은 밖에 나와 있는다
    const s = S(); let q = null; const shut = fn => () => { q && q.close(); p.close(); fn(); }, go = (t, sub, fn) => Easy.menu(t, sub, shut(fn)), tile = (ic, t, fn, o) => Easy.tile(ic, t, shut(fn), o);
    const group = (ic, name, full, L) => { L = L.filter(Boolean); return L.length < 2 ? L[0] : Easy.tile(ic, name, () => { q = sheet(name, [Easy.tiles(L)], { ic, onclose: () => { q = null; } }); }, { full }); };
    const diary = Diary.open3() ? go('할머니의 일지' + (Diary.fresh() ? ' · 새 쪽지' : ''), `전설의 베타를 찾는 쪽지 ${Diary.count()} / ${Diary.ALL.length}`, Diary.open) : null, mail = s.mail && s.mail.length ? go('안부 편지' + (Mail.unread() ? ' · 새 편지' : ''), `${s.mail.length}통 모았어요`, Mail.open) : null;
    const p = sheet('더보기', [Easy.tiles(
      s.mode === 'story' ? tile('moon', '잠자기', bed, { full: '잠자기. 오늘을 마쳐요' }) : null,
      go('어항 방', `베타 ${s.fish.length}마리 · 어항 ${s.cap}개`, listOpen), go('공부하기', '한 칸을 쓰고 유전 지도를 밝혀요', () => Book.study()), s.act >= 2 ? go('도감', '도장과 품종 카드를 모아요', () => Book.open()) : null,
      tile(Helper.pic(44), '도우미', Helper.open, { full: '돌보기 도우미. 여과기와 연못 꼬마' }), tile('family', '친구', () => Friend.open(), { full: '친구 베타. 엽서로 베타를 주고받아요' }), tile('invite', '초대', () => Invite.open(), { full: `우리집 베타 초대하기. ${s.invites ? `초대장 ${s.invites}장` : '초대장이 필요해요'}`, badge: s.invites || null }),
      group('nook', '꾸미기', '꾸미기. 집, 내 캐릭터, 재료와 장식', [s.act >= 2 ? go('집 꾸미기', '벽지와 커튼, 깔개를 바꿔요', () => Nook.open()) : null, go('내 캐릭터', '머리와 옷을 바꿔요', () => Maker.open()), go('재료와 장식', '모은 것을 보고 장식을 만들어요', () => World.bag())]),
      group('note', '기록', '기록. 건강 수첩, 일지, 편지, 지난 이야기', [go('건강 수첩', '베타에게 생기는 탈과 돌보는 법', HealthView.book), Diary.fresh() ? null : diary, Mail.unread() ? null : mail, Album.row(tile), Ending.row(go)]),
      go('설정과 백업', '그림 스타일, 소리, 난이도, 백업 코드', () => Book.settings()),
      Guest.row(go), Diary.fresh() ? diary : null, Mail.unread() ? mail : null)]);
  }
  const listOpen = () => Tanks.open();
  return { enter, show, ui, clean: () => { mode = ''; tray = false; clean(); }, pass, spend, detail, camera, listOpen, breedOpen, reward, top, bar, work, say, cur, enterBack, moreOpen, dayOpen, bed, playOpen, hunt, arena, get mode() { return mode; } };
})();
