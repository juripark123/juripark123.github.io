// 집 어항: 돌보기, 헤엄, 교배, 치어장, 새끼 공개
const Home = (() => {
  let tray = false, mode = '', watching = false;                 // mode: '', feed, clean, mirror, hunt
  const S = () => Core.S, cur = () => S().fish[S().cur] || S().fish[0];
  const SHADE = ['rgba(255,226,170,.10)', '', 'rgba(232,120,70,.20)', 'rgba(18,28,74,.42)'];
  function enter() {                                              // 어항 화면으로
    World.leave(); Wide.roomy(true); World.stageFull(); window.place = 'tank'; mode = ''; stage.glass = 1; $('#app').classList.add('tanked'); watching = false; $('#scene').replaceChildren(); $('#stage').style.visibility = '';
    stage.on = {}; stage.foods = []; stage.other = null; stage.floor = 0; stage.air = 0; stage.home = null; stage.hideMe = 0; stage.flaring = 0; stage.goal = null; stage.hungry = 0; stage.zoom = .72; stage.follow = false; stage.wander = true; stage.cam = [0, 0]; if (stage.me) { stage.me.x = Math.min(stage.w * .8, stage.me.x); stage.me.y = Math.min(stage.h * .7, stage.me.y); }
    Girls.choose(null); { const m = Couple.of(cur()); if (m && Health.sick(m) && !Health.sick(cur())) S().cur = S().fish.indexOf(m); } { const m = Native.host(cur()); if (m) S().cur = S().fish.indexOf(m); } show(); if (Fit.wide && stage.me) { stage.me.x = stage.w * .46; stage.me.y = stage.h * .46; } Sound.ambient('tank');
    if (!stage.wasIn) { stage.wasIn = 1; Decorate.warm(); }
  }
  function show() {
    const s = S(), f = cur(); s.cur = Math.max(0, s.fish.indexOf(f)); if (!watching) stage.zoom = Girls.zoom(f); stage.soft = .42; stage.shade = SHADE[s.slot]; stage.items = Core.tankFor(f).items;
    if (stage.f !== f) stage.put(f); stage.stageOf = 3; stage.world(1, 1); stage.rest = s.slot === 3 ? [.5, .7] : null; stage.on = { hand: 1, swipe: d => { if (mode || stage.on.trick || Tanks.homes().length < 2) return false; Easy.hand(null); flip(d); return true; }, touch: () => petted(f), tick: near(f), tap: (x, y) => Girls.label(x, y) || Couple.pick(x, y) || Girls.pick(x, y) || toDecor(x, y) }; const a = Myth.aura(f) || Diary.aura(f); stage.on.draw = Native.glow(f, Long.glow(f, a)); Girls.friends(f); Couple.live(f); ui(); Long.hello(f);
  }
  // 장식을 톡 누르면 베타가 가서 논다
  function toDecor(x, y) { const m = stage.me; if (!m || stage.foods.length || Math.hypot(x - m.x, y - m.y) < stage.w * .2) return false; const i = Decorate.at(stage, x, y); if (!i || !Idle.play(stage, i)) return false; Sound.pop(); return true; }
  function petted(f) { Girls.choose(f); const h = Core.love(f, 1); Easy.hearts(h ? 5 : 2); Core.save(); if (Native.caught(f) || Long.caught(f)) return ui(); if (!Drill.show(f) && f.love >= 30) { stage.me.vx += stage.me.face * 260; } ui(); }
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
      S().act > 1 || S().kept ? Tanks.chip() : null, Full.back(), el('div', { class: 'chip coin' }, el('i', {}), (s.coin - Expo.hold).toLocaleString()));
  }
  const newBook = () => S().newStamp || Diary.fresh();
  const babies = () => Core.stage() === 3 || S().opened;
  function bar() {
    const b = (label, ic, fn, { on, dot } = {}) => el('button', { type: 'button', 'aria-pressed': on ? 'true' : null, onclick: () => { Sound.tap(); fn(); } }, pict(ic), label, dot ? el('i', { class: 'dot' }) : null);
    const here = window.place;
    if (here === 'tank') return el('nav', { class: 'bar' }, b('집', 'home', () => World.room()), b('돌보기', HealthView.due() ? 'health' : 'care', careTray, { on: tray, dot: !Core.cared() || HealthView.due() }), b('놀이', 'play', () => Girls.one('누구와 놀까요', playOpen)), b('교배', 'breed', breedOpen, { dot: babies() }), b('더보기', 'more', moreOpen, { dot: Mail.unread() > 0 || Diary.fresh() || Guest.due() }));
    return el('nav', { class: 'bar' }, b('집', 'home', () => World.room(), { on: here === 'room' }), b('돌보기', HealthView.due() ? 'health' : 'care', careNow, { dot: !Core.cared() || HealthView.due() }), b('마을', 'village', () => World.village(), { on: here === 'village' }), b('도감', 'book', () => Book.open(), { dot: newBook() }), b('더보기', 'more', moreOpen, { dot: Mail.unread() > 0 || Guest.due() }));
  }
  // 글 대신 손가락이 다음에 누를 곳을 가리킨다. [자리, 손짓]
  function hint() {
    const s = S(), at = q => $('#ui ' + q), bar = ic => { const p = at(`.bar .p-${ic}`); return p && p.parentNode; }; if (mode || watching) return null;
    if (!s.fedClean[0] && (s.day < 4 || !s.tips.fed)) return [at('.need'), 'tap'];
    if (s.day < 4 && s.fedClean[0] && !s.fedClean[1]) return [at('.moss.l') || [.1, .5], 'rub'];
    if (s.broods === 0 || s.opened && s.broods < 3 || Core.stage() === 3 && s.broods < 3) return [bar('breed'), 'tap'];
    if (!s.tips.swim && s.day === 1) return [[.5, .52], 'drag'];
    if (s.kept && s.day < 3 && !s.today.trip) return [bar('home'), 'tap']; return null;
  }
  function ui() {
    const s = S(), f = cur(), box = $('#ui'); if (window.place !== 'tank') return World.ui();
    if (watching) return box.replaceChildren(camera(), el('button', { class: 'round', style: 'position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top));opacity:.75', 'aria-label': '버튼 다시 보기', onclick: () => { watching = false; stage.zoom = Girls.zoom(cur()); ui(); } }, icon('x')));
    if (mode) return; if (Fit.wide) tray = true;
    const ill = Health.sick(f), hungry = !s.fedClean[0];
    box.replaceChildren(top(), camera(), Girls.together(f) ? el('button', { type: 'button', class: 'round infobtn', 'aria-label': '한 마리씩 정보 보기', onclick: () => { Sound.tap(); Girls.one('누구를 볼까요', x => detail(x)); } }, pict('note'), el('span', {}, '정보')) : Pot.back(f),
      el('div', { class: 'name' }, s.fish.length > 1 ? el('button', { class: 'round', 'aria-label': '이전 어항', onclick: () => flip(-1) }, icon('left')) : null,
        Girls.together(f) ? el('button', { class: 'chip', 'aria-label': `암컷 어항 ${Girls.list().length}마리. 식구 보기`, onclick: () => { Sound.tap(); Girls.open(() => { const t = Core.tankFor(cur()); t && !t.cup ? show() : World.room(); }); } }, el('b', {}, '암컷 어항'), el('span', { class: 'heads' }, `${Girls.list().length}마리`)) : Couple.of(f) ? Couple.chip(f) : el('button', { class: 'chip', onclick: () => detail(f) }, sexMark(f), snug(el('b', {}, nameOfFish(f)))),
        s.fish.length > 1 ? el('button', { class: 'round', 'aria-label': '다음 어항', onclick: () => flip(1) }, icon('right')) : null),
      ...(s.fedClean[1] || tray ? [] : Easy.algae(clean)),
      tray ? '' : ill && (Health.patient() !== f || HealthView.due()) ? Easy.need('health', `${nameOfFish(f)} 살펴보기`, () => HealthView.open(f)) : hungry ? Easy.need('feed', '배고파요. 먹이 주기', feed) : '',
      ...(tray ? [el('div', { class: 'tray' }, HealthView.button(), el('button', { class: s.fedClean[0] ? 'done' : '', 'aria-label': s.fedClean[0] ? '먹이 줬어요' : null, onclick: feed }, pict('feed'), '먹이', s.fedClean[0] ? tick() : null), el('button', { class: s.fedClean[1] ? 'done' : '', 'aria-label': s.fedClean[1] ? '깨끗해요' : null, onclick: () => clean() }, pict('water'), '물갈이', s.fedClean[1] ? tick() : null), el('button', { onclick: () => Girls.one('누구에게 보여 줄까요', mirror) }, pict('mirror'), '거울'), s.slot === 3 || ill ? null : el('button', { onclick: () => Girls.one('누구를 부를까요', call) }, pict('talk'), '부르기'), el('button', { onclick: () => World.decorate(f) }, pict('plant'), '꾸미기'), s.mats.almond ? Girls.some(f).filter(f => Core.dull(f) || Stress.level(f) || !Tea.deep(f)).slice(0, 1).map(f => el('button', { onclick: () => { Girls.meet(f); const tired = Core.dull(f) || Stress.level(f); Core.give('almond', -1); f.cared = s.day; const perk = Stress.leaf(f); Tea.brew(f); Core.save(); setTimeout(() => Truth.after('tea'), 3200); if (perk) Idle.next(stage, 'dart'); setTimeout(() => Easy.tell(tired ? 'shine' : 'water', perk ? '기운을 차렸어요' : tired ? '색이 또렷해졌어요' : '물이 홍차빛이 됐어요'), 2600); ui(); } }, World.pic('almond', 28, 'item'), '아몬드잎'))[0] || null : null)] : []),
      tray || ill ? '' : Show.chip(f) || HealthView.chip(f) || '', bar());
    Wide.side(box, f); Easy.oneDot(box); const go = tray ? null : hint(); if (go && go[0]) Easy.hand(...go);
  }
  const tick = () => { const i = icon('check'); i.classList.add('check'); return i; };
  function careTray() { tray = !tray; ui(); }
  function careNow() { World.stageFull(); enter(); if (!tray) careTray(); }   // 방이나 마을에서 바로 돌보기로
  const work = (title, stop) => $('#ui').replaceChildren(window.place === 'tank' ? camera() : '', el('div', { class: 'top' }, el('div', { class: 'chip', id: 'work' }, title), el('button', { class: 'round', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: stop }, icon('x'))));
  const say = t => { const w = $('#work'); if (w) w.replaceChildren(t); };
  function scene(title, stop) { mode = 'scene'; tray = false; work(title, stop); const c = $('#ui .snapper'); if (c) c.remove(); }
  function done() { mode = ''; tray = false; stage.on = {}; stage.hungry = 0; stage.foods = []; show(); }

  // 먹이: 수면을 톡톡 치면 먹이가 떨어지고 다가와 받아먹는다
  function feed() {
    if (S().fedClean[0]) return Easy.tell('feed', '배불러요'); if (!Feed.any()) return FeedUI.need('pellet', feed);
    const fast = x => Health.sick(x) && x.ill.phase === 'care' && Health.of(x.ill.id).care.includes('fast'), L = S().fish.filter(x => !fast(x));   // 먹이를 쉬기로 한 아이는 빼고 준다
    if (L.length && fast(cur())) { const n = nameOfFish(cur()); S().cur = S().fish.indexOf(L[0]); show(); Easy.tell('nofeed', `${josa(n, '은', '는')} 오늘 쉬어요`, '다른 아이들에게 먹이를 줘요', 3000); }
    mode = 'feed'; stage.soft = 0; const f = cur();
    FeedUI.feed(f, { list: L.length ? L : S().fish, done, after: r => { if (mode !== 'feed') return; S().tips.fed = 1; const o = Core.care(0); toast(FeedUI.praise(r)); done(); if (r.perk) { Idle.next(stage, 'dart'); Easy.tell('heart', '기운을 차렸어요'); } o && pass(o); Truth.after('feed'); } });
  }
  // 물갈이: 이끼를 문질러 지운다
  function clean(ev) {
    if (S().fedClean[1]) return Easy.tell('water', '맑아요'); if (!Feed.have('cond')) { const buy = () => FeedUI.need('cond', () => clean()); return ev && ev.type === 'pointerdown' ? addEventListener('pointerup', () => setTimeout(buy, 60), { once: true }) : buy(); }   // 누른 손가락을 뗀 뒤에 열어야 창이 바로 닫히지 않는다
    mode = 'clean'; let o = null, wiped = 0; const G = Easy.gauge('water', '이끼 닦기'), W = Rinse.start(stage, { ev, shine,
      progress: p => { wiped = p; Easy.hand(null); G.set(p); }, washed: () => { if (Feed.take) Feed.take('cond'); o = Core.care(1); G.set(1); },          // 다 닦은 순간 물갈이약을 쓰고 저장한다. 물이 차는 동안 나가도 그대로다
      end: ok => { stage.on = {}; done(); if (!ok) return; Easy.tell(['water', 'shine'], '반짝!', '물이 맑아지고 색이 또렷해졌어요'); o && pass(o); Truth.after('water'); Idle.next(stage, 'dart'); } });
    work(G.box, W.stop); $('#ui .snapper').remove(); stage.on = { ...stage.on, tick: W.tick }; if (!ev || ev.type !== 'pointerdown') Easy.hand([.5, .5], 'rub');
    else if (S().day < 4) setTimeout(() => { if (mode === 'clean' && !o && wiped < .3) Easy.hand([.5, .5], 'rub'); }, 1100);   // 이끼를 톡 누르기만 하고 멈춘 처음 사람에게 문지르는 손을 보여 준다
  }
  // 맑아진 물에 빛이 한 번 쓸고 지나간다
  function shine() { const e = el('div', { class: 'gleam', 'aria-hidden': 'true' }); stage.box.append(e); setTimeout(() => e.remove(), 900); for (let i = 0; i < 16; i++) stage.splash(stage.w * Math.random(), stage.h * (.2 + Math.random() * .6), 1, 'rgba(255,250,214,.95)'); }
  // 거울: 동그란 거울을 끌면 다가와 비친 제 모습을 보고 플레어링한다. 화면 가운데로 가져오면 거울이 투명해지고 나를 보며 편다. 모습은 성격마다 다르다 (flare.js)
  function mirror() {
    let want = 0, pose = 0, open = 0, ok = 0, mid = false, v = 0, side = 1, snap = false; mode = 'mirror'; stage.flaring = 0; stage.rest = null; Sound.good(); const f = cur(), k = (stage.u || stage.w) / 390, R = 62 * k, low = stage.h * .66, act = Flaunt.show(f), C = () => stage.w / 2; let mx = stage.w * .8, my = stage.h * .42, tx = mx, ty = my;
    const hold = (x, y) => { tx = Math.max(R * .8, Math.min(stage.w - R * .8, x)); ty = Math.max(stage.h * .24, Math.min(low, y)); Easy.hand(null); return true; };
    // 거울 속: 같은 베타를 거울 면에서 뒤집어 놓고 동그란 거울 안쪽만 보여 준다. 가운데에서는 옅어져 사라진다
    const glass = () => { if (v > .98) { stage.other = null; return; } const m = stage.me, o = stage.mouth(), gap = Math.max(0, (mx - o[0]) * side - R * .8 - 26 * k); stage.other = { f, x: mx + side * (Math.abs(o[0] - m.x) - R * .5 + gap * .6), y: m.y + (my - o[1]) * .6, vx: 0, vy: 0, face: -side, near: m.near, flare: m.flare, cover: m.cover, full: 0, fan: m.fan, puff: m.puff, lean: m.lean, roll: -(m.roll || 0), gape: m.gape, sweep: -(m.sweep || 0), ph: m.ph, beat: m.beat, twin: m, a: 1 - v }; stage.mateC.style.clipPath = `ellipse(${R * .8}px ${R}px at ${mx}px ${my}px)`; };
    const facing = () => stage.fish.r ? Math.abs(Math.cos(stage.fish.r.yaw(700, stage.t))) : 0;
    // 가운데: 거울이 있는 자리로 와서 나를 본다. 옆으로 도는 차례에는 오던 쪽으로 돈다
    function middle(m, dt) {
      const near = Math.hypot(m.x - mx, m.y - my) < 60 * k, p = act.tick(pose || near && (act.e > 0 || facing() < .5), m, dt); stage.goal = null; stage.rest = [mx / stage.w, my / stage.h];
      if (pose) { if (act.e < .1) act.e = .1; Object.assign(p, { front: true, fins: 1, gill: 1, cover: 1, turn: 0, roll: 0, dx: 0, dy: 0, gape: 0, lean: 0 }); act.fl += (1 - act.fl) * (1 - Math.exp(-dt * 6)); m.flare = act.fl; }
      if (p.front) m.look = stage.t; else { m.look = -9; m.face = side; }
      const q = 1 - Math.exp(-dt * 3.4), top = 300 * k * dt, go = (to, at) => Math.max(-top, Math.min(top, (to - at) * q)); m.x += go(mx + p.dx * k, m.x); m.y += go(my + (p.dy + 4 * Math.sin(stage.t * 1.7)) * k, m.y); m.vx *= .8; m.vy *= .8;
    }
    stage.on = { idle: false, down: hold, drag: hold, tap: () => true,
      tick(dt) {
        const m = stage.me; if (want) { want = 0; pose = .01; }
        if (pose && !mid) {                                          // 사진: 거울을 치우고, 활짝 편 채 가운데로 와서 찍는다
          pose += dt; mx += (stage.w + R * 3 - mx) * (1 - Math.exp(-dt * 7)); if (mx < stage.w + R) glass(); else stage.other = null; stage.strut = null; stage.flaring = 1; stage.soft = .9; stage.goal = [stage.w / 2 + m.face * Idle.snout(stage), stage.h * .46];
          if (m.flare > .92 && Math.abs(m.x - stage.w / 2) < 7 && Math.abs(m.y - stage.h * .46) < 12 && !stage.other || pose > 3.5) { Book.shoot(f); pose = 0; stage.soft = .42; tx = m.face > 0 ? stage.w * .8 : stage.w * .2; mx = m.face > 0 ? stage.w + R : -R; side = tx > C() ? 1 : -1; } return;
        }
        const q = 1 - Math.exp(-dt * 12); mx += (tx - mx) * q; my += (ty - my) * q; const off = Math.abs(mx - C()) / stage.w; if (pose) pose += dt;
        if (!pose && mid !== off < (mid ? .22 : .15)) { mid = !mid; act.e = act.nap = 0; if (!mid) { m.look = -9; stage.rest = null; } } if (!mid && off > .06) side = mx > C() ? 1 : -1; v += ((mid ? 1 : 0) - v) * (1 - Math.exp(-dt * 7)); if (v > .995) v = 1; glass(); stage.strut = act;
        if (mid) middle(m, dt);
        else { const gx = mx - side * (R * .8 + 26 * k); stage.goal = m.face === side ? [gx + side * act.dx * .5 * k, my + act.dy * .6 * k] : [m.x + side * 60 * k, my]; const o = stage.mouth(); act.tick(Math.hypot(o[0] - gx, o[1] - my) < 60 * k && m.face === side, m, dt); if (!act.lean && act.fins > .5) act.lean = .1 + .06 * Math.sin(stage.t * 2.1); act.turn = act.tail = 0; }   // 옆에서는 머리를 조금 낮추고 버틴다
        stage.flaring = act.fins > .05 ? act.fins : 0; if (m.flare > .8 && act.gill > .5) open += dt;
        if (pose && (m.flare > .95 && v > .97 && facing() < .08 && pose > .9 || pose > 3.5)) { snap = true; Book.shoot(f); snap = false; pose = 0; act.e = 1.5; }
        if (!ok && open > 1.6) { ok = 1; const s = S(); if (!s.today.mirror) { s.today.mirror = 1; Core.love(f, 1); Core.save(); } Easy.hearts(5); Sound.love(); }
      },
      // 가운데에서는 잡을 자리만 알 수 있게 아주 옅게 남긴다. 끄는 동안에는 조금 또렷하다
      draw(g) { if (snap) return; const a = 1 - v * (stage.held ? .72 : .93); if (v < .98) { g.save(); g.globalAlpha = 1 - v; g.beginPath(); g.ellipse(mx, my, R * .8, R, 0, 0, 7); g.fillStyle = 'rgba(232,248,252,.2)'; g.fill(); g.restore(); } Flaunt.frame(g, mx, my, R * .8, R, a); } };
    glass();
    $('#ui').replaceChildren(el('div', { class: 'top' }, el('div', { class: 'chip', 'aria-label': `${josa(nameOfFish(f), '이', '가')} 거울을 보고 있어요` }, pict('mirror')), el('button', { class: 'round', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: end }, icon('x'))), el('div', { class: 'tray', style: 'bottom:calc(30px + env(safe-area-inset-bottom))' }, el('button', { onclick: () => { if (!pose) want = 1; } }, icon('camera'), '사진 찍기')));
    if (!S().tips.mirror) { S().tips.mirror = 1; const st = $('#stage'), u = $('#ui'); Easy.hand(Fit.wide ? [(st.offsetLeft + st.offsetWidth * .8) / u.offsetWidth, .5] : [.8, .5], 'drag'); }
    function end() { stage.on = {}; stage.strut = null; stage.flaring = 0; stage.goal = null; stage.rest = S().slot === 3 ? [.5, .7] : null; stage.me.look = -9; stage.other = null; stage.mateC.style.clipPath = ''; done(); }
  }
  // 지금 자면 놓치는, 오늘 하루뿐인 일
  function todayOnly() {
    const s = S(), b = Birthday.today(), L = [b && !Birthday.done() && [Easy.face(b, 30), '생일 축하', () => World.talk(b)], Contest.isDay(s.day) && !s.today.show && [pict('show'), '베타 쇼', () => Show.open()], s.act >= 2 && s.day % 7 === 0 && !(s.cart && s.cart.day === s.day) && [Easy.face('peddler', 30), '떠돌이 상인', World.peddler]].filter(Boolean);
    return L.length ? el('span', { class: 'undone only' }, el('span', {}, '오늘만 있어요'), L.map(([ic, t, fn]) => el('button', { type: 'button', class: 'chip', onclick: () => { Sound.tap(); sheets.slice().forEach(p => p.close()); fn(); } }, ic, t))) : null;
  }
  // 잠자기. 안 한 돌보기가 있으면 한 번 묻는다
  async function bed() {                                          // 밤이 아니거나 돌보기가 남았으면 한 번 묻는다. 둘 다여도 창은 하나
    const s = S(), early = s.slot < 3 ? `아직 ${Core.SLOTS[s.slot]}이에요. 지금 자면 바로 내일 아침이 돼요.` : ''; const never = el('label', { style: 'display:flex;align-items:center;gap:10px;min-height:44px;margin-top:6px;cursor:pointer' }, el('input', { type: 'checkbox', style: 'width:22px;height:22px;margin:0;flex:none;accent-color:var(--coral)', onchange: e => { s.set.bedask = e.target.checked ? 0 : 1; Core.save(); } }), '다시 물어보지 않기');   // 설정의 "잠자기 확인"에서 다시 켠다
    if (s.set.bedask !== 0 && (early || !Core.cared()) && !await ask(early ? '벌써 잘까요?' : '그냥 잘까요?', [Core.cared() ? early : el('span', { class: 'undone' }, early ? el('span', {}, early) : null, el('span', {}, '아직 안 했어요'), [['feed', (s.today.meal || {}).full > 0 ? '먹이 마저 주기' : '먹이 주기', feed], ['water', '물갈이', clean]].map(([ic, t, fn], i) => s.fedClean[i] ? null : el('button', { type: 'button', class: 'chip', onclick: () => { Sound.tap(); sheets.slice().forEach(p => p.close()); if (window.place !== 'tank') { World.stageFull(); enter(); } if (!mode) fn(); } }, pict(ic), t))), early ? todayOnly() : null, never], '잘래요')) return; if (!await Tanks.tidy()) return; pass(Core.sleep()); }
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
      for (const n of [...o.news].sort((a, b) => (a === 'annex') - (b === 'annex'))) if (!['show', 'peddler', 'birth', 'fair', 'sky'].includes(n)) await World.news(n);   // 이 다섯은 하루 마무리 화면에 그림으로 나온다. 새로 지은 방은 다른 소식에 가리지 않게 맨 나중에 연다
      if (last && !o.news.includes('festival')) await Night.turn();
    } else if (window.place === 'tank' && !mode) show(); else if (o && ['room', 'village', 'shop'].includes(window.place)) World.ui(true); else ui();   // 시간이 흘렀으면 배경의 빛도 바뀐다
    await World.lit(lit); ui(); if (o && o.days) { await Album.late(); if (!o.news.some(n => /^(ill|well|worn):/.test(n))) await Invite.letter(); } Diary.check(); Rival.check();
  }
  const spend = n => pass(Core.step(n - Boon.nibble()));   // 빵집 이웃의 물고기빵을 먹은 날은 한 칸을 아낀다(boon.js)

  // 놀이 (arcade.js)
  const playOpen = () => Play.open(() => { watching = true; stage.zoom = Girls.zoom(cur()) + (Girls.together(cur()) ? 0 : .06); ui(); });
  // 코인은 하루에 종류별 첫 판만, 시간도 그때만 쓴다
  function reward(k, coin) { const s = S(); if (s.today[k]) { toast('연습이라 코인은 없어요. 잘했어요'); return enterBack(); } s.today[k] = 1; s.coin += coin; Sound.coin(); toast(`${coin}코인을 받았어요`); enterBack(); spend(1); }
  function enterBack() { if (window.place === 'tank' || window.place === 'swim') enter(); else World.ui(true); }
  // 작은 물놀이 마당: 화면 하나 크기의 빈 물속에 베타 한 마리 (tricks.js, nestgame.js)
  function arena(f, zoom) { World.leave(); World.stageFull(); $('#stage').style.visibility = ''; stage.on = {}; stage.other = null; window.place = 'swim'; mode = 'hunt'; Object.assign(stage, { floor: 0, air: 0, items: [], shade: '', zoom, rest: null, home: null, hungry: 0, flaring: 0, wander: false, foods: [], goal: null, cam: [0, 0] }); if (stage.f !== f) stage.put(f); stage.stageOf = 3; stage.world(1, 1); stage.me.x = stage.W / 2; stage.me.y = stage.H * .5; stage.me.vx = stage.me.vy = 0; Sound.ambient('water'); }
  const hunt = free => Play.hunt(free);

  // ---------- 교배 ----------
  let pickM = null, pickF = null;
  function breedOpen(lamp) {
    const s = S(), trying = lamp === 'try'; if (!trying) { if (s.opened || Core.stage() === 3) return Nursery.reveal(); if (!Core.penFree()) { Nursery.open(); return toast('지금은 치어장이 꽉 찼어요', 2600); } }   // 'try'는 치어가 있어도 짝만 맞춰 보는 창
    const folk = Birthday.guests(), pool = [...s.fish, ...Aqua.all(), ...folk].filter(f => !f.myth), ms = pool.filter(f => f.sex === 'm'), fs = pool.filter(f => f.sex === 'f'), far = f => !!f && Aqua.all().includes(f), spot = f => far(f) ? el('span', { class: 'faraway' }, pict('tank'), '수족관') : folk.includes(f) ? el('span', { class: 'faraway' }, pict('gift'), Birthday.hostName(f)) : null; const can = f => Core.ready(f) && !Health.sick(f); if (!ms.includes(pickM) || !can(pickM)) pickM = ms.find(can) || ms[0]; if (!fs.includes(pickF) || !can(pickF)) pickF = fs.find(can) || fs[0]; if (lamp === 1 && ![pickM, pickF].some(f => Core.helps(f, 'mate'))) { const w = s.fish.find(f => !f.family && can(f) && Core.helps(f, 'mate')); if (w) w.sex === 'm' ? pickM = w : pickF = w; } if (lamp && lamp.m && lamp.f && s.fish.includes(lamp.m) && s.fish.includes(lamp.f)) { pickM = lamp.m; pickF = lamp.f; } if (lamp > 1) { const b = Easy.bestPair(); if (b) { pickM = b.m; pickF = b.f; } }
    if (lamp && lamp.guest && can(lamp.guest)) { const g = lamp.guest, x = cardPairs(pool.filter(f => !f.family && can(f) && (f === g || f.sex !== g.sex)))[0]; if (x) { pickM = x.m; pickF = x.f; } else g.sex === 'm' ? pickM = g : pickF = g; }   // 마을 사람 곁에서 짝을 찾아 주러 왔다
    if (!lamp && s.wish2 && s.wish2.every(id => pool.some(f => f.id === id && can(f)))) { pickM = pool.find(f => f.id === s.wish2[0]); pickF = pool.find(f => f.id === s.wish2[1]); }   // 찜해 둔 짝
    if (!lamp && pickM && pickF && s.mated && s.mated[0] === pickM.id && s.mated[1] === pickF.id && !(s.wish2 && s.wish2[0] === pickM.id && s.wish2[1] === pickF.id)) {   // 방금 맺은 짝을 또 권하지 않는다. 새 카드가 나올 짝이 있으면 그쪽을 먼저
      const L = pool.filter(f => !f.family && can(f)), x = cardPairs(L).find(x => x.m !== pickM || x.f !== pickF), f = L.find(f => f.sex === 'f' && f !== pickF && !Genes.apart(pickM, f)), m = L.find(m => m.sex === 'm' && m !== pickM && !Genes.apart(m, pickF));
      if (x) { pickM = x.m; pickF = x.f; } else if (f) pickF = f; else if (m) pickM = m;
    }
    if (pickM && pickF && !lamp && Genes.apart(pickM, pickF)) { const f = fs.find(f => can(f) && !Genes.apart(pickM, f)), m = f ? null : ms.find(m => can(m) && !Genes.apart(m, pickF)); if (f) pickF = f; else if (m) pickM = m; }   // 처음에는 새끼가 생기는 짝을 보여 준다
    const kept = () => !!s.wish2 && pickM && pickF && s.wish2[0] === pickM.id && s.wish2[1] === pickF.id;
    const p = sheet(trying ? '짝 맞춰 보기' : '교배', [], { full: true, ic: 'breed', foot: [btn('', () => { if (!trying) return away() ? bring() : go(0); s.wish2 = kept() ? null : [pickM.id, pickF.id]; Core.save(); Sound.love(); draw(); }, 'wide')] }); p.warm = 1;   // 카드 어림을 쉬는 틈에 잰다(core.js later)
    // 가을 등불이면 새 도장 먼저, 아니면 새 품종 카드 먼저
    const news = () => { const at = pairs.find(x => x.m === pickM && x.f === pickF), cards = cardsView(Core.cardsFrom(pickM, pickF), at && at.c), gift = Easy.giftRow(pickM, pickF); const t = turner(cards); return [t, t ? null : cards, gift]; };   // 새 카드 그림은 넘겨 보는 줄 안에 함께 있다
    const pairs = S().broods ? cardPairs(pool.filter(f => !f.family && can(f))) : [], away = () => [pickM, pickF].find(far);
    // 새 카드가 나올 짝을 한 쌍씩 넘겨 본다
    function turner(cards) {
      const n = pairs.length, i = pairs.findIndex(x => x.m === pickM && x.f === pickF), to = d => { const x = pairs[i < 0 ? d > 0 ? 0 : n - 1 : (i + d + n) % n]; pickM = x.m; pickF = x.f; Sound.pop(); draw(); }; if (!n || n === 1 && !i) return null;   // 한 쌍뿐이고 그 짝이면 넘길 것이 없다. 새 카드 줄이 대신 알려 준다
      const b = (ic, t, d) => el('button', { type: 'button', class: 'round', 'aria-label': t, onclick: () => to(d) }, icon(ic));
      return el('div', { class: 'turner', role: 'group', 'aria-label': `새 카드가 나올 짝 ${n}쌍${i < 0 ? '' : ` 가운데 ${i + 1}번째`}` }, b('left', '앞의 짝', -1), el(cards ? 'button' : 'span', cards ? { type: 'button', class: 'tmid', 'aria-label': '나올 수 있는 새 카드 보기', onclick: cards.onclick } : { class: 'tmid' }, pict('book'), el('span', {}, '새 카드가 나올 짝'), el('b', {}, i < 0 ? `${n}쌍` : `${i + 1}/${n}`), cards ? cards.lastChild : null), b('right', '다음 짝', 1));
    }
    function bring() { const f = away(); Aqua.bring(f, () => { Sound.plop(); toast(`${nameOfFish(f)}, 집에 잘 왔어요`); draw(); }, [pickM, pickF]); }
    const draw = () => {
      const side = (label, list, sel, set) => {
        if (!sel) return el('div', { class: 'mate' }, el('p', { class: 'muted' }, `${label}이 없어요`), S().helpDay !== S().day ? btn('할머니께 부탁하기', () => { const x = Core.dress(Genes.random(Math.random, label === '수컷' ? 'm' : 'f')); Tanks.keep(x, () => { S().helpDay = S().day; Core.save(); p.close(); Arrive.play(x, () => { toast('할머니가 한 마리를 보내 주셨어요'); breedOpen(); }); }); }, 'sub') : null);
        const good = Easy.goodMates(list, sel.sex === 'm' ? pickF : pickM), rest = Health.sick(sel) ? 'health' : Core.ready(sel) ? '' : 'moon', many = list.length > 1;
        return el(many ? 'button' : 'div', { class: 'mate', type: many ? 'button' : null, 'aria-label': `${label} ${nameOfFish(sel)}${rest ? ', 오늘은 쉬어요' : ''}${many ? '. 눌러서 바꾸기' : ''}`, onclick: many ? () => { Sound.tap(); World.pickFish(label, list, f => { set(f); draw(); }, f => Health.sick(f) ? '쉬는 중' : Genes.apart(f, sel === pickM ? pickF : pickM) && pickM && pickF ? '종이 달라 새끼가 안 생겨요' : spot(f) || Core.breedName(f), f => Core.helps(f, 'mate') || good(f) || (Core.cardsFrom(f, sel === pickM ? pickF : pickM).length ? cardMark() : null), { key: 1 }); } : null }, el('span', { class: 'sx ' + sel.sex }, sel.sex === 'm' ? '♂' : '♀'), el('div', { class: 'tank' }, View.picture(sel, 160, 118), Core.helps(sel, 'mate') || good(sel) ? lampMark() : null), el('b', {}, nameOfFish(sel)), spot(sel), rest ? el('span', { class: 'rest' }, pict(rest)) : null, many ? el('span', { class: 'swap' }, icon('swap')) : null);
      };
      const apart = pickM && pickF ? Genes.apart(pickM, pickF) : '', ok = pickM && pickF && !apart, no = Core.whyNot(pickM, pickF);
      p.fill(trying ? null : Nursery.strip(p), el('div', { class: 'pairing' }, side('수컷', ms, pickM, f => pickM = f), pict('breed'), side('암컷', fs, pickF, f => pickF = f)), apart ? el('p', { class: 'muted', style: 'text-align:center' }, '아주 먼 사이라 새끼가 생기지 않아요') : null, ok && Genes.frail(pickF) ? el('p', { class: 'muted', style: 'text-align:center' }, '멜라노 암컷의 알은 둘쯤만 깨요. 멜라노를 숨긴 암컷이면 여덟이 나와요') : null, ok ? oddsView(Core.predict(pickM, pickF)) : null, el('div', { class: 'bchips' }, ok ? GeneMap.fold(pickM, pickF, () => { draw(); ui(); }, guessView(draw)) : null, trying ? null : Strain.line(pickM, pickF, (m, f) => { pickM = m; pickF = f; draw(); }), ok ? Rival.line(pickM, pickF, (m, f) => { pickM = m; pickF = f; draw(); }) : null, ok ? Easy.springRow(pickM, pickF) : null, ok ? news() : null, ok && !no && !trying && !away() && s.act >= 2 && s.broods ? danceChip() : null, ok ? Album.hope(pickM, pickF, (m, f) => { pickM = m; pickF = f; Sound.pop(); draw(); }) : null));
      const b = p.el.querySelector('footer .btn'); if (trying) { b.disabled = !ok; b.setAttribute('aria-pressed', String(kept())); b.replaceChildren(icon('heart'), kept() ? '찜한 짝이에요' : '이 짝 찜하기'); BookArt.watch(p.box); return; } if (away()) { b.disabled = false; b.replaceChildren(`${nameOfFish(away())} 집으로 데려오기`); BookArt.watch(p.box); return; } b.disabled = !!no; b.replaceChildren(no || (s.broods === 0 ? '첫 교배하기' : s.coin >= Core.fee() ? won(`교배하기 · ${Core.fee()}코인`) : '할머니의 도움으로 교배하기')); BookArt.watch(p.box);
    };
    const danceChip = () => Dance.chip(pickM, pickF, () => { Sound.tap(); dance(); });
    function dance() { const no = Core.whyNot(pickM, pickF); if (no) return toast(no); p.close(); Vow.play(pickM, pickF, 'meet', () => Dance.play(pickM, pickF, (ok, who) => { if (ok < 0) { const m = pickM, f = pickF; enter(); return breedOpen({ m, f }); } S().dance = Math.max(S().dance || 0, ok); go(ok, 1, who); }), Vow.seen()); }
    function go(ok, danced, who) { const no = Core.mate(pickM, pickF); if (no) { if (danced) enter(); return toast(no); } if (kept()) s.wish2 = null; p.close(); for (const f of [pickM, pickF]) if (folk.includes(f)) { const h = Birthday.hostName(f); Birthday.thank(f); toast(el('span', { class: 'tell' }, pict('breed'), el('b', {}, `${josa(h, '이', '가')} 새끼 소식에 기뻐해요`)), 3200); } const born = Core.newest; const plus = Dance.gain(Math.max(ok, S().dance || 0)), nest = S().broods > 1 ? Foam.use(pickM.sex === 'm' ? pickM : pickF) : 0; if (nest) { born.crowd += nest; Core.save(); toast(`거품집 덕분에 고를 새끼가 ${born.kids.length}마리예요`, 3600); } if (danced && ok) { Dance.bless(born, pickM, pickF, ok, who); Core.save(); } if (plus) { born.crowd += plus; Core.save(); if (!danced) toast(`익힌 춤 덕분에 치어가 ${plus}마리 더 태어나요`, 3600); } Vow.play(pickM, pickF, danced ? 'hug' : 'both', () => { enter(); Sound.big(); if (S().broods === 1) { toast('첫 새끼들은 바로 자랐어요'); Nursery.reveal(); } else { ui(); Couple.offer(pickM, () => Nursery.open(born)); } }, Vow.seen()); }
    draw();
  }
  // 새 품종 카드마다 가장 잘 나올 짝을 하나씩, 잘 나오는 차례로. 한 짝이 여러 카드의 으뜸이면 한 번만 나온다. 비슷하면 집에 있는 아이가 먼저고, 여덟 쌍이 안 되면 다른 짝도 뒤에 붙인다
  function cardPairs(L) {
    const best = new Map(), out = [], rest = [], put = b => { if (!out.some(x => x.m === b.m && x.f === b.f)) out.push(b); };
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f') for (const x of Core.cardsFrom(m, f, 1)) { const v = x.p * (x.sure ? 1 : .8) * (S().fish.includes(m) ? 1 : .9) * (S().fish.includes(f) ? 1 : .9), b = best.get(x.c); if (!b || v > b.v) best.set(x.c, { m, f, v, c: x.c }); rest.push({ m, f, v, c: x.c }); }
    const by = (a, b) => b.v - a.v, tests = { n: 3 }, real = b => !(b.c.shown) || tests.n-- > 0 && Core.cardsFrom(b.m, b.f).some(x => x.c === b.c); [...best.values()].filter(real).sort(by).forEach(put); for (const b of rest.sort(by)) { if (out.length >= 8) break; if (real(b)) put(b); } return out;
  }
  // 교배 창의 작은 줄. 그림을 조금만 보이고 누르면 다 보여 준다
  const peek = (pic, name, arts, full) => el('button', { type: 'button', class: 'bchip', 'aria-label': `${name} 자세히 보기`, onclick: () => { Sound.tap(); BookArt.watch(sheet(name, [full()]).box); } }, pict(pic), el('span', {}, name), el('span', { class: 'bthumbs' }, arts));
  function cardsView(L, first) {
    if (first) L = [...L.filter(x => x.c === first), ...L.filter(x => x.c !== first)];
    return L.length ? peek('card', '새 카드', L.slice(0, 1).map(x => BookArt.card(x.c, null, 56, 42)), () => el('div', { class: 'kids newcards' }, el('b', {}, '이 짝에게서 나올 수 있어요'), el('div', { class: 'tiles c3' + (L.length < 3 ? ' mid' : '') }, L.slice(0, 3).map(x => el('div', { class: 'tile', role: 'img', 'aria-label': `${x.c.name}. ${x.sure ? `한 배에서 ${Math.max(1, Math.round(x.p * 100))}%쯤` : '확률은 아직 몰라요'}` }, el('span', { class: 'face' }, BookArt.card(x.c, null, 112, 84), x.sure ? el('b', { class: 'badge' }, `${Math.max(1, Math.round(x.p * 100))}%`) : null), el('small', {}, x.c.name), TraitPic.line(x.c.need)))))) : null;
  }
  const oddsView = list => el('div', { class: 'kids' }, el('b', {}, '이런 새끼가 나올 수 있어요'), el('div', { class: 'tiles c3' }, ((seen = {}) => [0, 1, 2].map(i => maybe(list, i, seen)))()));   // 짝 바로 아래에 둔다. 확률은 접힌 GeneMap.fold가 보여 준다
  // i번째로 그려 본 새끼. 확실히 아는 자리는 나올 확률대로, 모르는 자리는 부모 한쪽의 겉모습을 따른다. 숨은 것을 미리 알려 주지 않는다
  function roll(list, i) {
    const need = {}; let u = 0; list.forEach((o, j) => { let r = ((j * 37 + i * 61 + 17) * 2654435761 >>> 0) % 997 / 997; const L = o.odds, x = o.sure ? L.find(x => (r -= x.p) < 0) || L[0] : L[((i >> u % 3) + u++) % L.length];   // 모르는 자리가 여럿이면 저마다 다른 때에 바뀌어 여러 모습이 나온다
      need[o.k] = Genes.COD[o.k] ? +x.id : x.id; }); return need;
  }
  function maybe(list, i, seen = {}) {   // seen: 옆 칸과 똑같아 보이는 새끼가 나란히 나오지 않게 몇 번 더 골라 본다
    let need; for (let n = 0; n < 24; n++) { need = roll(list, i + n * 3); const near = ['pig', 'tail', 'pat', 'finc'].map(k => need[k]).join(), key = near + ['finp', 'bl', 'si'].map(k => need[k]).join(); if (n < 12 ? !seen[near] : !seen[key] || n === 23) { seen[near] = seen[key] = 1; break; } }   // 앞의 열두 번은 색, 꼬리, 무늬, 지느러미 색이 다른 아이를 찾는다
    const kin = pickM && pickF ? Genes.mixKin(pickM.kin || {}, pickF.kin || {}) : null, c = { id: 'kid:' + i + JSON.stringify([need, kin]), name: '나올 수 있는 새끼', need }, kid = BookArt.sampleOf(c); return BookArt.card(c, kin ? { ...kid, kin } : kid, 112, 84);
  }
  // 가설 세우기
  function guessView(redraw) {
    const s = S(), g = s.guess; if (!Object.keys(s.study).length) return null;
    return el('button', { type: 'button', class: 'bchip', 'aria-label': g ? `맞혀 보기 ${g.name}. 바꾸기` : '무엇이 나올지 맞혀 보기', onclick: () => { Sound.tap(); const q = sheet('무엇이 나올까요', ['tail', 'size', 'pat', 'pig', 'tone', 'face', 'snout', 'brow', 'eyes', 'iris', 'scale', 'finc', 'film', 'finp', 'ear', 'dbl', 'body'].map(k => el('div', {}, el('h3', { style: 'margin-bottom:6px' }, Genes.LOCI[k].label), el('div', { class: 'traits grid4' }, (Genes.COD[k] ? Genes.COD[k].map((n, i) => [i, n]) : Genes.LOCI[k].a).map(a => Easy.chip(k, a[0], null, () => { s.guess = { k, id: a[0], name: a[1], topic: Core.topicOf(k) }; Core.save(); q.close(); redraw(); }, !!g && g.k === k && g.id === a[0]))))), { full: true }); BookArt.watch(q.box); } }, pict('study'), el('span', {}, g ? g.name : '맞혀 보기'));
  }
  // ---------- 베타 정보 ----------
  // 베타를 보내기 전에 상세 정보를 먼저 보여 준다. 아래 단추로 보내면 true, 그냥 닫으면 false. coin: 받을 값, note: 알려 줄 말
  const offer = (f, { coin = Core.price(f), note = Core.priceNote(f) } = {}) => new Promise(ok => detail(f, null, { coin, note, ok }));
  // flip: { list, end } 목록에서 열었을 때. 아래의 이전, 다음으로 옆 아이를 보고, 닫으면 마지막에 본 아이를 end에 준다
  function detail(f, first, deal, flip) {
    const s = S(), home = s.fish.includes(f), own = home && !deal, T = Genes.traits(f); let tab = !f.myth && first || 'me', turned = false; const was = f.name;
    const row = flip ? flip.list.filter(x => s.fish.includes(x)) : [], turn = n => { turned = true; const q = detail(row[(row.indexOf(f) + n + row.length) % row.length], tab, null, flip); q.el.style.animation = 'none'; p.close(); };
    const life = own && f.since != null ? [['life', '추억', 'cal']] : [], TABS = f.myth ? life.length ? [['me', '나', 'breed'], ...life] : [] : [['me', '나', 'breed'], ...life, ['gene', '유전자', 'dna'], ['kin', '가족', 'family']], tabs = el('div', { class: 'tabs' + (TABS.length > 3 ? ' four' : ''), role: 'tablist' }), p = sheet(nameOfFish(f), [], { full: true, tabs, foot: deal ? [btn('그만두기', () => p.close(), 'sub'), btn(`분양 · +${deal.coin.toLocaleString()}코인`, async () => { if (performance.now() - at < 500 || deal.busy) return; deal.busy = 1; const yes = await TraitPic.lastAsk([f]); deal.busy = 0; if (!yes) return; deal.yes = true; p.close(); }, 'dealbtn')] : row.length > 1 ? [btn('이전', () => turn(-1), 'sub flipbtn'), el('span', { class: 'flipat' }, `${row.indexOf(f) + 1}/${row.length}`), btn('다음', () => turn(1), 'sub flipbtn')] : null, onclose: () => { if (flip && !turned) flip.end(f); if (f.name !== was) { Core.save(); ui(); } if (deal) deal.ok(!!deal.yes); } }), at = performance.now();   // 이름을 바꿨으면 뒤 화면의 이름표도 바로 바꾼다
    const sell = async () => { if (s.fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요'); if (!await ask('분양할까요?', [TraitPic.lastNote([f]), f.myth ? null : Show.card(f), `${josa(nameOfFish(f), '은', '는')} 좋은 집으로 가요. 사진과 가계도는 남아요. ${Core.priceNote(f)}`], '분양하기')) return; Core.adopt(f); Sound.coin(); p.close(); if (window.place === 'tank') show(); else ui(); };
    const free = async () => { if (s.fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요'); if (await ask('놓아줄까요?', f.myth ? Myth.back(f) + ' 언젠가 다시 만날 수 있어요.' : [TraitPic.lastNote([f]), '원래 살던 물가로 돌아가요.' + Core.leaves(f)], '놓아주기')) { Core.release(f); p.close(); if (window.place === 'tank') show(); else ui(); } };
    const rows = (...L) => { const t = Easy.tiles(...L), n = t ? t.children.length : 0; if (n > 4 && n < 7) t.classList.add('c3'); return t; };   // 다섯이나 여섯이면 셋씩 놓아 하나만 떨어지지 않게
    function me() {
      const named = s.hall.some(h => h && h.id === f.id);
      return [View.sides(f, 350, 240, { col: innerHeight < 640 || innerWidth > 700 }), el('div', { class: 'row' }, f.family ? el('span', { class: 'tier' }, '우리 가족') : tier(f), oneMark(f), el('span', { class: 'grow' }, `${f.sex === 'm' ? '♂' : '♀'} ${Core.TEMPERS[f.temper]}`), home ? Easy.love(f) : null), deal && !f.myth ? Show.card(f) : null, deal && deal.note ? el('p', { class: 'note' }, deal.note) : null, own && Health.sick(f) ? btn('아파요. 돌봐 주기', () => { p.close(); HealthView.go(f); }, 'wide') : null,
        own ? el('label', { class: 'namer' }, icon('pen'), el('input', { type: 'text', maxlength: 8, value: f.name, 'aria-label': '이름', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); }, oninput: e => { f.name = e.target.value.trim(); Core.save(); p.el.querySelector('h2').textContent = nameOfFish(f); } })) : null, f.myth ? el('p', { class: 'muted' }, `${Core.breedName(f)} · 물빛이 깊은 날에 온 아이`) : TraitPic.fish(f), Cards.near(f), f.kin ? el('p', { class: 'muted' }, '야생의 피: ' + Genes.kinText(f)) : null,
        own ? rows(Genes.species(f) && !f.family ? Easy.tile(WildPond.token(44), '물터로', () => WildPond.one(f, () => { p.close(); if (window.place === 'tank') show(); else ui(); }), { full: '나루터 옆 야생 물터로 보내기' }) : null, f.love >= 10 && f === cur() && window.place === 'tank' && !mode ? Easy.tile('talk', '부르기', () => call(f), { full: '이름 부르기' }) : null, window.place === 'tank' && cur() === f ? null : Easy.tile('tank', Core.tankFor(f).cup ? '어항에 넣기' : Core.tankFor(f).girls ? '큰 어항 보기' : Pot.holds(f) ? '옹기 어항 보기' : '어항 보기', () => Tanks.visit(f), { full: Core.tankFor(f).cup ? '넣을 어항 고르기' : '이 아이가 사는 어항 보기' }), Easy.tile('snap', '사진 저장', () => Book.card(f), { full: '사진 저장. 이름이 적힌 사진을 폰에 저장하거나 보내요' }), Easy.tile('frame', named ? '액자 빼기' : '액자', () => { Book.hall(f); draw(); }, { full: named ? '액자에서 내리기' : '액자에 걸기', on: named }), f.family || f.myth ? null : Easy.tile('mail', '엽서', () => Friend.send(f), { full: '친구에게 엽서로 보내기' }), f.family || f.myth ? null : Easy.tile('adopt', `분양 ${Core.price(f)}코인`, sell, { full: `분양 · ${Core.price(f)}코인` }), !f.family && !f.myth && s.act >= 3 && Core.isWild(f) && !f.parents ? Easy.tile('water', '놓아주기', free, { full: '물가에 놓아주기' }) : null) : null,
        Long.chip(f, own ? () => { tab = 'life'; draw(); p.box.scrollTop = 0; } : null), own ? Couple.card(f, () => p.close()) : null, own ? Native.chip(f) : null, own && !f.myth ? Show.card(f) : null, own ? FeedUI.card(f) : null, Able.card(f), Strain.card(f), Diary.card(f), own ? Drill.card(f) : null];
    }
    const gene = () => { const nv = Core.shown(f, 'nov'); return [nv ? el('p', { class: 'row' }, pict('star'), s.novel[nv].name) : null, GeneMap.tab(f, home, () => { draw(); ui(); })]; };
    const kin = () => [el('p', { class: 'muted' }, `${f.gen}세대`), Book.tree(f)];
    function draw() {
      tabs.replaceChildren(...TABS.map(([k, n, ic]) => el('button', { type: 'button', role: 'tab', class: 'fchip', 'aria-pressed': String(tab === k), onclick: () => { Sound.tap(); tab = k; draw(); p.box.scrollTop = 0; } }, pict(ic), n))); p.fill({ me, gene, kin, life: () => Long.tab(f) }[tab]()); BookArt.watch(p.box); p.box.querySelectorAll('details').forEach(d => d.ontoggle = () => BookArt.watch(p.box));
    }
    draw(); return p;
  }
  function moreOpen() {
    // 자주 쓰는 것만 바로 보이고 나머지는 꾸미기와 기록에 모은다. 새로 온 것은 밖에 나와 있는다
    const s = S(); let q = null; const shut = fn => () => { q && q.close(); p.close(); fn(); }, go = (t, sub, fn) => Easy.menu(t, sub, shut(fn)), tile = (ic, t, fn, o) => Easy.tile(ic, t, shut(fn), o);
    const group = (ic, name, full, L) => { L = L.filter(Boolean); return L.length < 2 ? L[0] : Easy.tile(ic, name, () => { q = sheet(name, [Easy.tiles(L)], { ic, onclose: () => { q = null; } }); }, { full, badge: ic === 'note' && Truth.fresh().length || null }); };
    const mail = s.mail && s.mail.length ? go('안부 편지' + (Mail.unread() ? ' · 새 편지' : ''), `${s.mail.length}통 모았어요`, Mail.open) : null;
    const p = sheet('더보기', [Easy.tiles(
      s.mode === 'story' ? tile('moon', '잠자기', bed, { full: '잠자기. 오늘을 마쳐요' }) : null,
      go('어항 방', `베타 ${s.fish.length}마리 · 어항 ${s.cap}개`, listOpen), go('공부하기', STUDY.every(t => Core.studyLevel(t.id) >= 4) ? '끝까지 다 배워서 시간이 가지 않아요' : '시간이 한 칸 가고 유전 지도가 밝아져요', () => Book.study()), s.act >= 2 ? tile('book', '도감', () => Book.open(), { full: Diary.fresh() ? '도감. 새 카드 조각이 있어요' : '도감. 형질과 카드를 모아요', dot: Diary.fresh() }) : null,
      WildPond.row(tile), MythGarden.row(tile), tile(Helper.aidpic(54), '도우미', Helper.open, { full: '돌보기 도우미. 여과기와 연못 꼬마' }), tile('family', '친구', () => Friend.open(), { full: '친구 베타. 엽서로 베타를 주고받아요' }), (t => Invite.fresh() ? Easy.poke(t) : t)(tile('invite', '초대', () => Invite.open(), { full: `우리집 베타 초대하기. ${s.invites ? `초대장 ${s.invites}장` : '초대장이 필요해요'}`, badge: s.invites || null })),
      group('nook', '꾸미기', '꾸미기. 집, 내 캐릭터, 재료와 장식, 베타 상상해보기', [s.act >= 2 ? go('집 꾸미기', '벽지, 커튼, 깔개, 방석을 바꿔요', () => Nook.open()) : null, s.act >= 2 && s.day >= 8 ? go('집 증축', '내 방과 주방을 지어요', () => Annex.open()) : null, go('내 캐릭터', '머리와 옷을 바꿔요', () => Maker.open()), go('재료와 장식', '모은 것을 보고 장식을 만들어요', () => World.bag()), Imagine.row(tile)]),
      group('note', '기록', '기록. 건강 수첩, 편지, 지난 이야기', [go('건강 수첩', '베타에게 생기는 탈과 돌보는 법', HealthView.book), Mail.unread() ? null : mail, tile('lantern', '첫날', () => Opening.again(), { full: '첫날 이야기 다시 보기' }), Teach.row(tile), Truth.row(tile), Album.row(tile), Ending.row(go)]),
      go('설정과 백업', '그림 스타일, 소리, 난이도, 백업 코드', () => Book.settings()), Fit.wide ? tile('hand', '키보드', () => Keys.help(), { full: '키보드로 하기. 어떤 글쇠로 무엇을 하는지 봐요' }) : null,
      Guest.row(go), Mail.unread() ? mail : null)]);
  }
  const listOpen = () => Tanks.open();
  return { peek, enter, show, ui, clean: () => { mode = ''; tray = false; clean(); }, pass, spend, detail, offer, camera, listOpen, breedOpen, reward, top, bar, work, say, cur, enterBack, moreOpen, dayOpen, bed, playOpen, hunt, arena, scene, done, get mode() { return mode; } };
})();
