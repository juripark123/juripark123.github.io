// 베타의 대기 행동. 손가락을 떼고 있을 때 스스로 하는 일과 입의 움직임을 정한다. 그리기와 이동은 stage.js가 한다
// 행동은 실제 베타가 하는 것에서 골랐다: 수면에서 숨쉬기, 잎에 기대 쉬기, 거품집, 바닥 쪼기, 제자리 헤엄, 하품과 기지개
const Idle = (() => {
  const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const bump = (t, a, b) => t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI);            // a에서 b까지 올라갔다 내려온다
  // 성격마다 [행동 사이 쉬는 시간, 헤엄 세기]
  const PACE = { calm: [1.35, .75], curious: [.7, 1.2], shy: [1.1, .8], brave: [.85, 1.15], glut: [.95, 1] };
  // 행동마다 나오는 비율. base 기본, 성격 이름은 곱하는 값, slot은 [아침, 낮, 저녁, 밤]에 곱하는 값
  const MIX = {
    hover:  { base: 1.2, calm: 1.8, shy: 1.3, curious: .6, slot: [1, 1, 1.3, 1] },                     // 제자리에 떠서 쉬기
    stretch: { base: .8, calm: 1.3, slot: [2.6, .7, 1, 1] },                                            // 하품하고 지느러미 기지개
    forage: { base: 1, glut: 2.2, curious: 1.4, slot: [1.2, 1.2, .8, .4] },                             // 바닥을 톡톡 쪼기
    explore: { base: 1, curious: 2, brave: 1.4, calm: .6, shy: .8, slot: [1, 1.2, .9, .4] },            // 장식과 구석 둘러보기
    peek:   { base: 2.2, curious: 1.5, glut: 1.2, brave: 1.2, slot: [1, 1, 1, .5] },                    // 나를 바라보기. 하는 모습은 성격마다 다르다 (GAZE)
    bubble: { base: .7, curious: 2.2, brave: 1.1, calm: .5, slot: [1, 1.2, 1, .4] },                    // 떠오르는 방울을 쫓아 톡 터뜨리기
    dart:   { base: .45, brave: 2.4, glut: 1.3, calm: .2, shy: .4, slot: [1.2, 1.2, .8, .2] },          // 신나서 짧게 내달리기
    parade: { base: .4, brave: 2.6, shy: .1, calm: .6, slot: [1, 1, 1, .2] },                           // 지느러미를 펴고 뽐내기
    hide:   { base: .15, shy: 14, calm: 1.5, brave: .1, slot: [1, .8, 1.2, 1] },                         // 낮은 곳에 숨었다가 빼꼼
    beg:    { base: .25, glut: 6, curious: 1.2, slot: [1.4, 1, 1.4, .1] },                              // 수면 아래에서 먹이를 조르기
    nest:   { base: .9, calm: 1.2, slot: [1.2, 1, 1.4, .3] },                                           // 수컷만: 거품집 짓기
    nap:    { base: .3, calm: 3, glut: 1.3, curious: .4, slot: [.3, 1.3, 1, 3] },                       // 낮잠. 잎 침대가 있으면 자주 잔다
    play:   { base: 10, slot: [1, 1.1, 1.1, .3] },                                                       // 꾸민 장식에서 놀기. 하는 일은 장식마다 다르다 (TOYS)
    snug:   { base: 0, calm: 1.3, slot: [.8, 1, 1.3, 1.3] },                                            // 좋아하는 장식 곁에서 편히 쉬기. 지치면 더 자주
    rub:    { base: 0, slot: [1, 1, 1, 1] },                                                            // 아플 때만: 장식이나 바닥에 살짝 스치기
    habit:  { base: 0, slot: [1, 1, 1, .4] },                                                           // 오래 함께 살면 생기는 그 아이만의 버릇 (long.js)
    dance:  { base: 0, slot: [1, 1, 1, .3] },                                                           // 친해지면(30부터) 물결 춤
  };
  const C = { x: 0, y: 0, pull: .3, stop: 24, face: 0, front: false };                                 // 매번 새로 만들지 않고 돌려쓴다
  // 꾸민 장식 자리 [{kind, x, y, size}]. 꾸미기(Decorate)가 있으면 거기서, 없으면 어항에 놓인 것으로 만든다
  // 아픈 정도 { slow, low, top, tilt, rub ... }. 건강하거나 병을 꺼 두면 null (health.js)
  const illOf = f => typeof Health !== 'undefined' && Health.look ? Health.look(f) : null, /* hush: 지쳐서 숨고 싶은 정도(stress.js) */ of = (h, k) => h && h[k] ? clamp(h[k], 0, 1) : 0;
  const spots = (st, kind, first) => { let a; try { a = !wild(st) && typeof Decorate !== 'undefined' && Decorate.spots ? Decorate.spots() : null; } catch (e) {} a = a || st.items.map(i => ({ kind: /pot|house|arch|drift|maple|stump/.test(i.id) ? 'hide' : /fern|vallis|lily/.test(i.id) ? 'weed' : 'look', x: i.x * st.W, y: (i.y - i.s * .22) * st.H })); a = kind ? a.filter(i => kind.includes(i.kind)) : a; return a.length ? a[first ? 0 : Math.random() * a.length | 0] : null; };
  // 밤에 잘 자리: 꾸민 잎 침대, 없으면 집이나 풀 옆. 아무것도 없으면 null(물속에 가만히 떠서 잔다). 1초에 한 번만 찾는다
  const bulk = st => (snout(st), st.me.big * st.scaleOf());                                      // 몸 크기까지 곱한 배율
  function madeBed(st) {
    const m = st.me;
    if (m.bedAt == null || st.t - m.bedAt > 1 || st.t < m.bedAt) {
      m.bedAt = st.t; m.made = null; m.pad = 0;
      const b = st.limits(), s = bulk(st); let d = wild(st) ? null : spots(st, ['bed'], 1);
      if (d) { m.pad = 1; m.made = padOf(st, d); }
      else if (!wild(st) && (d = spots(st, ['hide'], 1) || spots(st, ['weed'], 1))) m.made = [clamp(d.x + (d.x > st.W / 2 ? -1 : 1) * ((d.size || 100) * .3 + 110 * s), b.l, b.r), clamp(ground(st) - st.h * .16, b.t, b.b)];
    }
    return m.made;
  }
  const bedOf = st => madeBed(st) || [st.rest[0] * st.W, (st.rest[1] - .08) * st.H];
  const nests = new Map();                                                                              // 베타마다 이번에 켠 동안 지은 거품집
  let force = '';
  const wild = st => st.ky > 1, surface = st => st.H * (wild(st) ? .1 : st.glass ? .148 : .165), ground = st => st.floor || st.H * .9, slotOf = () => (typeof Core !== 'undefined' && Core.S ? Core.S.slot : 1);

  // 몸 가운데에서 입 끝까지. 꼬리가 길수록 그림이 앞으로 밀려 있다 (stage.show와 같은 식)
  function snout(st) { const m = st.me; if (m.snoutOf !== st.f || m.snoutS !== st.stageOf) { const e = View.extent(st.f, st.stageOf); m.snoutOf = st.f; m.snoutS = st.stageOf; m.big = View.shape(st.f, st.stageOf).size; m.snout = (typeof snoutLen === 'function' ? snoutLen(shortOf(st.f), { long: 1, stub: -1 }[Genes.traits(st.f).snout] || 0) : 238) * m.big + (500 - (e.l + e.r) / 2) * .55; } return m.snout * st.scaleOf(); }
  // 입을 (x, y)에 두려면 몸 가운데가 어디 있어야 하는지. lean은 고개 각도(아래가 +)
  function aimMouth(st, x, y, lean, face) { const s = st.scaleOf(); const n = snout(st); C.x = x - face * n * Math.cos(lean); C.y = y - n * Math.sin(lean) - 8 * s; C.face = face; }
  const reach = m => Math.hypot(C.x - m.x, C.y - m.y);
  const lips = (st, m) => { const s = st.scaleOf(), l = (m.lean || 0) + clamp(m.vy / 330, -.5, .5), h = Math.cos(st.fish.r ? st.fish.r.yaw(MID, st.t) : 0); n = snout(st) * m.near; return [m.x + h * n * Math.cos(l), m.y + 8 * s + n * Math.sin(l)]; };
  const puff = (st, x, y, n, r = 2.5) => { for (let i = 0; i < n; i++) st.bits.push({ x: x + rand(-4, 4), y: y + rand(-3, 3), vx: 0, vy: rand(-46, -26), r: rand(r * .6, r * 1.3), life: 1, k: .3, up: 1 }); };
  const ring = (st, x) => { (st.rings = st.rings || []).push({ x, t: st.t }); };
  const free = (st, m, d) => { const b = st.limits(); return clamp(m.x + d, b.l, b.r); };               // 몸이 갈 수 있는 가로 자리

  // 성격마다 나를 바라보는 법. glance는 옆으로 선 채 머리만 돌리는 정도, turn은 정면에서 머리를 돌리는 정도, near는 다가온 정도
  const GAZE = {
    // 호기심: 유리 바로 앞까지 와서 이쪽저쪽으로 갸웃갸웃
    curious: { y: .44, pull: .8, time: 5.6, act(st, m, a, e) { C.front = e < 5.1; a.near = 1.5; const q = ease((e - 1.2) / .3) - ease((e - 2.4) / .4) * 2 + ease((e - 3.7) / .35); a.roll = .2 * a.side * q; a.turn = -.28 * a.side * q; a.gape = .5 * Math.max(bump(e, 1.7, 2), bump(e, 2.95, 3.25)); a.pace = 1.2; } },
    // 새침: 멀찍이 옆으로 서서 곁눈질하다, 눈이 마주치면 모른 척하고, 한 번 더 보고 돌아선다
    shy: { y: .5, pull: .4, time: 6.4, stay: 1, act(st, m, a, e) { C.face = e < 4.7 ? a.f : -a.f; a.glance = 1 * ease((e - .3) / .55) * (1 - ease((e - 1.5) / .22)) + 1.3 * ease((e - 2.5) / .7) * (1 - ease((e - 4.2) / .25)); a.pace = .75; a.lean = e > 1.5 && e < 2.4 ? -.07 : 0; a.fan = .35 * bump(e, 4.6, 5.8); } },
    // 용감: 곧장 다가와 지느러미를 활짝 펴고 유리를 톡 건드린다
    brave: { y: .42, pull: .95, time: 4.8, act(st, m, a, e) { C.front = e < 4.2; a.fan = ease((e - .9) / .4) * (1 - ease((e - 3.7) / .6)); a.puff = a.fan; a.near = 1.3 + .3 * Math.max(bump(e, 1.7, 2.2), bump(e, 2.5, 3)); a.pace = 1.35; a.roll = .04 * Math.sin(e * 5); } },
    // 먹보: 위쪽으로 와서 뻐끔뻐끔 조르고, 수면을 힐끗 봤다가 또 조른다
    glut: { y: .33, pull: .8, time: 6, act(st, m, a, e) { const up = e > 2.7 && e < 4; C.front = !up && e < 5.6; a.near = 1.32; a.gape = up ? 0 : .8 * Math.max(0, Math.sin(e * TAU * 1.55)) * ease((e - .9) / .3); a.lean = up ? -.35 : 0; a.glance = up ? .3 : 0; a.roll = up ? 0 : .06 * Math.sin(e * 6.2); a.pace = 1.45; } },
    // 느긋함: 천천히 돌아서 오래 바라보며 느리게 흔들리고, 가끔 작게 하품한다
    calm: { y: .48, pull: .5, time: 7.4, act(st, m, a, e) { C.front = e < 6.8; a.near = 1.18; a.roll = .06 * Math.sin(e * 1.15); a.turn = .22 * Math.sin(e * .8) * a.side; a.gape = .75 * ease((e - 3.6) / .8) * (1 - ease((e - 5) / .4)); a.fan = .3 * a.gape; a.pace = .55; } },
  };
  // ---------- 장식마다 다른 놀이 ----------
  // 장식의 use(data/decor.js)가 놀이를 정한다: rest 잎 위에서 쉬기, cave 뒤에 숨었다 빼꼼, gate 드나들기, weave 풀 사이로 지나기, around 한 바퀴 돌기,
  // peck 바닥 쪼기, push 코로 톡 밀기, mirror 비친 모습 보고 뽐내기, glow 불빛 구경, shade 물풀 그늘 아래 거품 짓기
  const FOND = { calm: { rest: 3, in: 1.5, weave: 1.5, glow: 1.5 }, curious: { in: 2, push: 2.5, mirror: 1.5, around: 1.5, glow: 2 }, shy: { cave: 3, in: 4, weave: 2, shade: 1.5 }, brave: { gate: 2.5, mirror: 2.5, around: 1.5 }, glut: { peck: 3, push: 1.5 } };
  const toys = st => { if (wild(st) || typeof Decorate === 'undefined' || !Decorate.spots) return []; const L = Decorate.spots(st.items, st); return L.filter(d => d.use); };
  // 성격이 좋아하는 장식(decorate.js LIKES)
  const dear = st => { if (wild(st) || typeof Decorate === 'undefined' || !Decorate.spots || !Decorate.LIKES) return []; const k = Decorate.LIKES[st.f.temper]; return Decorate.spots(st.items, st).filter(d => Core.decorOf(d.id).cat === k); };
  const hasBed = st => toys(st).some(d => d.use === 'rest');
  function pickToy(st, m) {
    let L = toys(st); if (m.want2) { const d = L.find(d => d.it === m.want2); m.want2 = null; if (d) return d; } if (L.length > 1) L = L.filter(d => d.it !== m.toy); if (!L.length) return null;
    const love = FOND[st.f.temper] || {}, slot = slotOf(), big = typeof Stress !== 'undefined' && Stress.heavy(st.f) >= 1.1, w = L.map(d => (big && d.use === 'rest' ? 2.5 : 1) * (love[d.use] || 1) * (d.use === 'glow' && slot > 1 ? 3 : 1)); let r = Math.random() * w.reduce((a, b) => a + b, 0); return L[Math.max(0, w.findIndex(v => (r -= v) <= 0))];
  }
  // 장식 앞에 입이 오게 설 방향. 몸이 화면 안에 들어가는 쪽을 고른다
  function side(st, px) { const n = snout(st), b = st.limits(), over = f => { const x = px - f * n; return Math.max(0, b.l - x, x - b.r); }; const p = over(1), q = over(-1); return Math.abs(p - q) < 8 ? (st.me.x < px ? 1 : -1) : p < q ? 1 : -1; }
  // 장식을 사이에 두고 오갈 양쪽 자리
  function ends(st, x) { const b = st.limits(), g = st.w * .2; let l = clamp(x - g, b.l, b.r), r = clamp(x + g, b.l, b.r); if (r - l < g * 1.5) { l = clamp(r - g * 1.7, b.l, b.r); r = clamp(l + g * 1.7, b.l, b.r); } return [l, r]; }
  const glide = (a, m) => { const e = a.t - a.at; return reach(m) < 26 || e > 5; }, next2 = a => { a.n++; a.at = a.t; };
  const TOYS = {
    rest: { begin(st, m, a, d) { [a.x, a.y] = padOf(st, d); }, step(st, m, a, d, dt) { C.x = a.x; C.y = a.y; C.pull = .6; C.stop = 5; if (!a.go) { if (reach(m) < 10 && Math.hypot(m.vx, m.vy) < 45 || a.t > 14) a.go = a.t; return; } const e = a.t - a.go; a.sleep = e > 2 ? 1 : 0; doze(m, a, e, dt); a.glance = .7 * bump(e, .6, 2.2); return e > a.end; } },
    // 뒤로 쏙 들어갔다가 머리만 내밀고 나를 본 다음 나온다
    cave: {
      begin(st, m, a, d) { const b = st.limits(); a.y = clamp(d.top + d.high * .5, b.t, b.b); a.x = clamp(d.x, b.l, b.r); a.f = d.x > st.W / 2 ? -1 : 1; a.out = clamp(d.x + a.f * d.size * .34, b.l, b.r); },
      step(st, m, a) {
        C.y = a.y; C.stop = 6; a.behind = reach2(m, a.x, a.y) < 130 * (st.u || st.w) / 390 || a.n ? 1 : 0; if (!a.n) { C.x = a.x; C.pull = .7; if (glide(a, m)) next2(a); return; } const e = a.t - a.at; a.pace = .65;
        if (a.n === 1) { C.x = a.x; C.pull = .25; C.face = a.f; if (e > 1.6) next2(a); return; }
        if (a.n === 2) { C.x = a.out; C.pull = .3; C.face = a.f; a.glance = 1.1 * ease((e - .8) / .5) * (1 - ease((e - 2.6) / .3)); a.gape = .45 * bump(e, 1.6, 1.95); if (e > 3) { next2(a); a.w = rand(.3, .9); } return; }
        if (a.n === 3) { C.x = a.x; C.pull = .5; C.face = a.f; if (e > 1.1 + a.w) next2(a); return; }                 // 다시 쏙
        C.x = clamp(a.out + a.f * st.w * .22, 0, st.W); C.pull = .75; a.behind = e < .55 ? 1 : 0; return e > 1.7;
      },
    },
    // 안으로 들어간다. 물속 깊이 들어가는 만큼 조금 멀어 보이고, 장식의 앞부분이 베타를 가린다
    in: {
      begin(st, m, a, d) { const I = a.I = d.inn; a.D = d.fx; a.dp = clamp(I.deep * Math.min(1.25, d.size / (st.w * .42)) * (I.bowl ? 1.05 : 1), .4, .85); if (I.mouth) a.M = d.at(...I.mouth), a.S = d.at(I.seat, I.mouth[1] + .06); else a.M = d.at(...I.bowl); a.w = rand(4.5, 7.5); a.times = 1 + (Math.random() < .5 ? 1 : 0); },
      step(st, m, a, d, dt) { return a.I.mouth ? den(st, m, a) : bowl(st, m, a, dt); },
    },
    // 문 뒤로 지나갔다가 돌아서 앞으로 나온다
    gate: { begin(st, m, a, d) { pass(st, m, a, d, d.inn ? d.at(.5, d.inn.through)[1] : d.top + d.high * .62); a.laps = 3; if (d.inn) { a.dp = clamp(d.inn.deep * d.size / (st.w * .5), .45, .85); a.thru = 1; } }, step: lap },
    around: { begin(st, m, a, d) { pass(st, m, a, d, d.top + d.high * .4); a.laps = 2; }, step: lap },
    weave: { begin(st, m, a, d) { pass(st, m, a, d, d.top + d.high * .45); a.laps = 2; a.mid = d.x; }, step: lap },
    peck: {
      begin(st, m, a, d) { a.px = d.x; a.f = side(st, d.x); a.py = d.top + d.high * .25; a.times = 3 + (Math.random() * 2 | 0); },
      step(st, m, a, d) {
        const b = st.limits(), s = (st.u || st.w) / 390, go = a.go ? a.t - a.go : 0, i = Math.floor(go / 1), q = go % 1; aimMouth(st, a.px + (a.go ? ((i % 3) - 1) * d.size * .16 : 0), a.py, .5, a.f); C.x = clamp(C.x, b.l, b.r); C.y = clamp(C.y, b.t, b.b); C.pull = .55; C.stop = 6;
        if (!a.go) { a.lean = .5 * ease(1 - reach(m) / (100 * s)); if (reach(m) < 16 * s || a.t > 8) a.go = a.t; return; }
        a.lean = .42 + .16 * bump(q, .05, .4); a.gape = Math.max(bump(q, .1, .32), .7 * bump(q, .36, .55)); C.y -= 6 * bump(q, .5, 1); if (q > .24 && a.hit === i) { a.hit++; const p = lips(st, m); st.splash(p[0], p[1], 3, View.style === 'px' ? 'rgba(196,164,112,.9)' : 'rgba(170,140,95,.5)'); if (i === a.times - 1) Decorate.touch(st, d.it, a.f * .5); } return i >= a.times;
      },
    },
    // 뒤로 살짝 물러났다가 코로 톡. 장식이 흔들리면 신나서 지느러미를 편다
    push: {
      begin(st, m, a, d) { const [ox, oy] = d.nose || [.4, .5]; a.f = side(st, d.x); a.px = d.x - a.f * ox * d.size; a.py = d.top + d.high * oy; a.times = 2 + (Math.random() * 2 | 0); },
      step(st, m, a, d) {
        const b = st.limits(), s = (st.u || st.w) / 390, T = 1.9, go = a.go ? a.t - a.go : 0, i = Math.floor(go / T), q = go % T, back = 34 * s; aimMouth(st, a.px, a.py, 0, a.f); C.y = clamp(C.y, b.t, b.b); const near = clamp(C.x, b.l, b.r); C.x = clamp(near - a.f * back, b.l - back, b.r + back); C.stop = 4; C.pull = .6;
        if (!a.go) { if (reach(m) < 16 * s || a.t > 8) a.go = a.t; return; }
        if (i >= a.times) return true; if (q > .35 && q < .8) { C.x = near + a.f * 6 * s; C.pull = 1; m.vx += a.f * 520 * s * .033 * (q < .6 ? 1 : 0); a.gape = .3; } if (q > .62 && a.hit === i) { a.hit++; m.vx *= -.35; Decorate.touch(st, d.it, a.f); const p = lips(st, m); st.splash(p[0], p[1], 5); }
        a.fan = .55 * bump(q, .8, 1.8); a.lean = -.1 * bump(q, .8, 1.6); a.pace = 1.25; if (i === a.times - 1) a.glance = .9 * bump(q, .8, 1.9);
      },
    },
    mirror: {
      begin(st, m, a, d) { a.f = side(st, d.x); a.px = d.x - a.f * (d.size * .4 + 14 * (st.u || st.w) / 390); a.py = d.top + d.high * .4; },
      step(st, m, a, d) {
        const b = st.limits(), s = (st.u || st.w) / 390; aimMouth(st, a.px, a.py, .1, a.f); C.x = clamp(C.x, b.l, b.r); C.y = clamp(C.y, b.t, b.b); C.pull = .6; C.stop = 6; if (!a.go) { if (reach(m) < 18 * s || a.t > 8) a.go = a.t; return; }
        const e = a.t - a.go; a.lean = .12 * bump(e, 0, 1.2); a.fan = ease((e - 1) / .5) * (1 - ease((e - 3.8) / .6)); a.puff = a.fan; a.pace = 1.2; a.roll = .04 * Math.sin(e * 6) * a.fan; if (e > .8 && a.hit < 1) { a.hit = 1; Decorate.touch(st, d.it, 0, 'glint'); } if (e > 2.4 && a.hit < 2) { a.hit = 2; Decorate.touch(st, d.it, 0, 'glint'); } return e > 5;
      },
    },
    glow: {
      begin(st, m, a, d) { a.f = side(st, d.x); a.px = d.x - a.f * (d.size * .34 + 12 * (st.u || st.w) / 390); a.py = d.top + d.high * .45 + (d.up ? d.size * .3 : 0); },
      step(st, m, a, d) {
        const b = st.limits(), s = (st.u || st.w) / 390, tip = d.up ? -.3 : 0; aimMouth(st, a.px, a.py, tip, a.f); C.x = clamp(C.x, b.l, b.r); C.y = clamp(C.y + Math.sin(a.t * 1.2) * 4, b.t, b.b); C.pull = .5; C.stop = 6; if (!a.go) { if (reach(m) < 18 * s || a.t > 8) a.go = a.t; return; }
        const e = a.t - a.go; a.lean = tip; a.pace = .7; a.glance = .9 * bump(e, 3.4, 5.4); a.gape = .3 * bump(e, 1.4, 1.8); if (!a.hit) { a.hit = 1; Decorate.touch(st, d.it, 0, 'glow'); } return e > 6;
      },
    },
    // 물풀 그늘: 수컷은 거품을 붙이고, 암컷은 뿌리를 톡톡 건드린다
    shade: {
      begin(st, m, a, d) { a.f = side(st, d.x); a.px = d.x; a.py = d.y + 4; if (st.f.sex === 'm' && st.stageOf >= 3) a.nest = nestOf(st, d.x / st.W); },
      step(st, m, a, d) {
        const b = st.limits(), s = (st.u || st.w) / 390; aimMouth(st, a.px, a.nest ? surface(st) + 5 : a.py, -.45, a.f); C.x = clamp(C.x, b.l, b.r); C.y = Math.max(C.y, b.t); C.pull = .6; C.stop = 5; if (!a.go) { a.lean = -.45 * ease(1 - reach(m) / 90); if (reach(m) < 16 * s || a.t > 9) a.go = a.t; return; }
        const e = a.t - a.go, i = Math.floor(e / 1.1), q = e % 1.1; a.lean = -.38 - .1 * bump(q, .1, .6); C.y += 6 * bump(q, .6, 1.1); a.gape = .6 * bump(q, .15, .5); if (q > .35 && a.hit === i) { a.hit++; if (a.nest) blow(a.nest, 2); else { const p = lips(st, m); ring(st, p[0]); } } return i >= 4;
      },
    },
  };
  const reach2 = (m, x, y) => Math.hypot(m.x - x, m.y - y);
  function pass(st, m, a, d, y) { const b = st.limits(); a.y = clamp(y, b.t, b.b); a.e = ends(st, d.x); a.s = Math.abs(m.x - a.e[0]) < Math.abs(m.x - a.e[1]) ? 0 : 1; }
  // 한쪽 끝에 서서, 뒤로 지나가고, 돌아서 앞으로 나온다. 풀 사이에서는 가운데에서 잠깐 멈춰 내다본다
  function lap(st, m, a) {
    const s = (st.u || st.w) / 390, to = (a.s + a.n) % 2; C.x = a.e[to]; C.pull = .6; C.stop = 8; C.y = a.y + (a.n % 2 ? -10 : 12) * s;
    if (a.mid != null && a.n === 1) { const e = a.t - a.at; if (!a.look && Math.abs(m.x - clamp(a.mid, a.e[0] + 20, a.e[1] - 20)) < 24 * s) a.look = a.t; if (a.look && a.t - a.look < 2.4) { const q = a.t - a.look; C.x = m.x; C.pull = .1; C.face = m.face; m.vx *= .93; a.glance = 1 * bump(q, .3, 2.3); a.pace = .7; a.at = a.t - Math.min(e, 2); } }
    a.behind = a.n % 2; if (a.thru) { a.deep = a.behind ? a.dp : a.dp + .15; a.in = a.behind; } if (Math.abs(m.x - C.x) < 24 * s && !(a.look && a.t - a.look < 2.4) || a.t - a.at > 6) { if (a.n >= a.laps) return true; next2(a); }
  }
  // 항아리: 입구 앞에서 머리를 돌려 안으로 들어가고, 안에서 돌아 머리만 내밀었다가 나온다. clip은 몸이 항아리 뒤로 삐져나오지 않게 자르는 자리
  function den(st, m, a) {
    const k = (st.u || st.w) / 390, D = a.D, [mx, my] = a.M, e = a.t - a.at, n = snout(st) * a.dp, hid = a.S[0]; C.y = my + 4 * k; C.stop = 4; a.pace = .8; a.deep = a.dp; a.clip = [hid - D * n * .55, D];
    if (a.n === 0) { const b = st.limits(), X = clamp(mx + D * n * 1.15, b.l, b.r); a.loose = 1; C.x = X; C.pull = .7; C.face = Math.abs(m.x - X) < 50 * k ? -D : 0; if (a.t < .1) a.at = a.t; a.clip = null; if (reach(m) < 22 * k && m.near < a.dp + .1 && m.face === -D && e > .8 || e > 4) next2(a); return; }
    a.in = 1; a.loose = 1;
    if (a.n === 1) { C.x = hid; C.face = -D; C.pull = .5; if ((m.x - hid) * D < 8 * k || e > 3) next2(a); return; }
    if (a.n === 2) { C.x = hid; C.face = e > .5 ? D : -D; C.pull = .3; a.pace = .6; if (e > 1.6) next2(a); return; }
    if (a.n === 3) { C.x = mx - D * n * .3; C.face = D; C.pull = .3; a.glance = 1.1 * ease((e - .9) / .5) * (1 - ease((e - 3.2) / .4)); a.gape = .45 * bump(e, 2, 2.35); a.lean = .05 * Math.sin(e * 1.4); if (e > 4) { if (--a.times > 0) { a.n = 1; a.at = a.t; a.back = 1; C.face = D; } else next2(a); } return; }
    C.x = mx + D * n * 1.3; C.face = D; C.pull = .8; a.deep = a.dp + .15 * ease(e); if ((m.x - (mx + D * n * .7)) * D > 0 || e > 1.8) { a.in = 0; return true; }
  }
  // 찻잔, 나룻배, 둥지, 그루터기: 위에서 내려와 폭 앉아 나를 본다
  function bowl(st, m, a, dt) {
    const k = (st.u || st.w) / 390, I = a.I, [x, y] = a.M, e = a.t - a.at, up = y - 150 * k * a.dp; a.deep = a.dp; a.loose = 1; C.x = x; C.stop = 4;
    if (a.n === 0) { C.y = up; C.pull = .7; if (a.t < .1) a.at = a.t; if (reach(m) < 20 * k && m.near < a.dp + .12 || e > 6) next2(a); return; }
    C.front = !I.side; if (I.side) C.face = a.D; C.pull = .35; a.pace = .75; const sink = v => { const q = 1 - Math.exp(-dt * v); m.x += (C.x - m.x) * q; m.y += (C.y - m.y) * q; m.vx *= 1 - q; m.vy *= 1 - q; };   // 앞을 본 채로 스르르 내려앉는다
    if (a.n === 1) { C.y = y; if (e > .5) sink(1.9); a.in = e > .25 ? 1 : 0; if (Math.abs(m.y - y) < 6 * k && e > .8 || e > 4) next2(a); return; }
    if (a.n === 2) { a.in = 1; C.y = y + Math.sin(e * 1.5) * 2.5 * k; a.pace = .6; a.roll = I.side ? 0 : .13 * Math.sin(e * 1.3) * bump(e, .4, a.w - .4); a.turn = I.side ? 0 : .3 * Math.sin(e * .9); a.glance = I.side ? .9 * bump(e, .8, a.w - 1) : 0; a.gape = .5 * Math.max(bump(e, 1.4, 1.75), bump(e, 3, 3.35)); sink(2.5); if (e > a.w) next2(a); return; }
    C.y = up - 14 * k; C.pull = .8; C.front = !I.side && e < .9; if (C.front) sink(2.2); a.in = m.y > y - 55 * k * a.dp ? 1 : 0; return !a.in && Math.abs(m.y - C.y) < 40 * k || e > 2.5;
  }
  // 잎마다 몸을 얹을 자리
  function padOf(st, d) { const b = st.limits(), s = bulk(st); return [clamp(d.pad[0], b.l, b.r), clamp(d.pad[1] - 125 * s, b.t, b.b)]; }
  const nestOf = (st, x) => { let n = nests.get(st.f.id); if (!n) nests.set(st.f.id, n = { x: Math.random() < .5 ? .24 : .76, list: [] }); if (x == null && !n.list.length) { const d = toys(st).find(d => d.use === 'shade'); if (d) x = d.x / st.W; } if (x != null) n.x = clamp(x, .12, .88); return n; };
  const blow = (n, k) => { for (; k-- > 0 && n.list.length < 44;) { const j = n.list.length, w = 12 + Math.sqrt(j) * 6; n.list.push([(Math.random() + Math.random() - 1) * w * 1.5, (Math.random() - .75) * (1.5 + j / 7) * 3.4, rand(3.4, 6.2)]); } };

  // 행동 하나는 begin에서 할 일을 정하고 step에서 C(갈 곳)와 a.lean, a.gape, a.fan을 적는다. true를 돌려주면 끝
  const ACTS = {
    // 숨쉬기: 올라가서 수면에 입을 대고 두 번 뻐끔, 내려오며 방울을 흘린다
    breathe: {
      begin(st, m, a) { a.home = m.y; a.x = free(st, m, m.face * 40); a.go = 0; },
      step(st, m, a) {
        const b = st.limits(), y = surface(st);
        if (!a.go) { aimMouth(st, a.x + m.face * snout(st), y, -.5, m.face); C.y = Math.max(C.y, b.t); C.pull = .75; C.stop = 5; a.lean = -.16; if (Math.abs(m.y - C.y) < 9 || a.t > 9) { a.go = a.t; a.keep = C.y; } return; }
        const e = a.t - a.go; if (e < 1.7) { C.x = m.x; C.y = a.keep; C.pull = .6; C.stop = 3; a.lean = -.5 * ease(e / .35); a.gape = Math.max(bump(e, .35, .8), bump(e, .85, 1.3)); if (e > .5 && !a.rip) { a.rip = 1; const p = lips(st, m); ring(st, p[0]); st.splash(p[0], y + 2, 3); } if (e > 1 && a.rip < 2) { a.rip = 2; ring(st, lips(st, m)[0]); } return; }
        C.x = m.x + m.face * 20; C.y = clamp(a.home, b.t + (b.b - b.t) * .25, b.b); C.pull = .4; C.stop = 24; a.lean = .12; if (e > a.next || !a.next) { a.next = e + .28; if (e < 3) { const p = lips(st, m); puff(st, p[0] - m.face * 40 * st.scaleOf(), p[1], 1, 2); } }
        return e > 4 || Math.abs(m.y - C.y) < 26;
      },
    },
    hover: { begin(st, m, a) { a.x = m.x; a.y = m.y; a.end = rand(4, 7); }, step(st, m, a) { C.x = a.x; C.y = a.y + Math.sin(a.t * 1.3) * 5; C.pull = .22; C.stop = 3; C.face = m.face; a.lean = Math.sin(a.t * 1.3) * .04; a.pace = .7; a.gape = .13 * Math.max(0, Math.sin(a.t * 3)); a.glance = .85 * ease((a.t - 1) / .6) * (1 - ease((a.t - 2.9) / .5)); return a.t > a.end; } },
    stretch: {
      begin(st, m, a) { a.x = m.x; a.y = m.y; a.front = Math.random() < .3; },
      step(st, m, a) { C.x = a.x; C.y = a.y; C.pull = .2; C.stop = 4; C.face = m.face; C.front = a.front; const e = a.t - (a.front ? 1.2 : .3); a.gape = ease((e - .1) / .7) * (1 - ease((e - 1.25) / .35)); a.fan = ease(e / .7) * (1 - ease((e - 2) / .8)); a.lean = -.16 * a.gape; a.pace = .6; return e > 3; },
    },
    forage: {
      begin(st, m, a) { const b = st.limits(); a.x = free(st, m, rand(-.5, .5) * st.w); a.f = a.x > m.x ? 1 : -1; if (a.f > 0 ? a.x > b.r - 20 : a.x < b.l + 20) a.f *= -1; a.n = 2 + (Math.random() * 3 | 0); a.go = 0; a.hit = 0; },
      step(st, m, a) {
        const b = st.limits(), low = st.floor || st.H * (wild(st) ? .93 : .83); a.lean = .5; aimMouth(st, a.x + a.f * snout(st) * .88, low, .5, a.f); C.y = Math.min(C.y, b.b); C.pull = .55; C.stop = 8;
        if (!a.go) { a.lean = .5 * ease(1 - reach(m) / (90 * (st.u || st.w) / 390)); if (reach(m) < 20 || a.t > 8) a.go = a.t; return; }
        const e = a.t - a.go, i = Math.floor(e / 1.05), q = e % 1.05; a.gape = Math.max(bump(q, .1, .32), .7 * bump(q, .36, .55)); a.lean = .42 + .16 * bump(q, .05, .4); C.y -= 5 * bump(q, .5, 1);
        if (q > .24 && a.hit === i) { a.hit++; const p = lips(st, m); st.splash(p[0], p[1], 3, View.style === 'px' ? 'rgba(196,164,112,.9)' : 'rgba(170,140,95,.5)'); a.x = free(st, m, m.x === a.x ? 0 : a.f * 9); }
        return i >= a.n;
      },
    },
    explore: {
      begin(st, m, a) { const b = st.limits(), it = spots(st); if (it) { a.x = clamp(it.x, b.l, b.r); a.y = clamp(it.y, b.t, b.b); a.see = it.x; if (it.kind === 'weed') { a.x = clamp(it.x + (it.x > m.x ? 90 : -90), b.l, b.r); a.see = a.x * 2 - it.x; } } else { a.x = free(st, m, rand(.3, .8) * st.w * (Math.random() < .5 ? -1 : 1)); a.y = clamp(m.y + rand(-.25, .3) * st.h, b.t + 30, b.b - 10); a.see = a.x + (a.x - m.x); } a.go = 0; },
      step(st, m, a) { C.x = a.x; C.y = a.y; C.pull = .5; C.stop = 20; if (!a.go) { if (reach(m) < 34 || a.t > 9) a.go = a.t; return; } const e = a.t - a.go; C.pull = .25; if (Math.abs(a.see - m.x) > 12) C.face = Math.sign(a.see - m.x); a.lean = .22 * Math.sin(e * 1.7); a.gape = .4 * Math.max(bump(e, 1, 1.3), bump(e, 1.5, 1.8)); a.glance = .8 * bump(e, 1.9, 3.1); return e > 3.2; },
    },
    // 나를 바라보기. 성격마다 다른 GAZE를 한다. 친해지면(10부터) 끝에 몸을 살랑살랑 흔든다
    peek: {
      begin(st, m, a) { const G = a.G = GAZE[st.f.temper] || GAZE.calm, b = st.limits(), c = st.cam, y = c[1] + st.h * G.y + rand(-.03, .03) * st.h; m.seen = 0; a.x = clamp(c[0] + st.w * rand(.44, .56), b.l, b.r); a.y = clamp(y, b.t, b.b); if (G.stay) { a.x = free(st, m, m.face * 20); a.y = clamp(m.y, b.t + 60, b.b - 60); } a.go = 0; a.side = Math.random() < .5 ? -1 : 1; a.f = m.face; a.wag = (st.f.love || 0) >= 10 && !G.stay ? 1 : 0; },
      step(st, m, a) {
        C.x = a.x; C.y = a.y; C.pull = a.G.pull; C.stop = 8; m.seen = 0; if (!a.go) { a.glance = a.G.stay ? 0 : .35; if (reach(m) < 36 || a.t > 6) a.go = a.t; return; }
        const e = a.t - a.go, end = a.G.time; C.pull = .3; a.G.act(st, m, a, e); if (a.wag && !a.G.stay) { const w = bump(e, end - 1.5, end - .2); a.pace += w * .8; a.roll += Math.sin(e * 7.5) * .08 * w; } return e > end;
      },
    },
    bubble: {
      begin(st, m, a) { const b = st.limits(); a.b = null; a.x = free(st, m, m.face * rand(60, 130)); a.b = { x: clamp(a.x + m.face * snout(st), 30, st.W - 30), y: Math.min(m.y + st.h * .16, b.b), vx: 0, vy: -24, r: 6.5 * (st.u || st.w) / 390, life: 1, k: .02, up: 1 }; st.bits.push(a.b); a.f = Math.sign(a.b.x - m.x) || 1; },
      step(st, m, a) {
        if (a.pop) { C.x = m.x; C.y = m.y; a.fan = .5 * (1 - ease((a.t - a.pop) / .8)); a.lean = -.12; return a.t - a.pop > .9; }
        const b = a.b, box = st.limits(); if (b.y < box.t + 12 || a.t > 8) { b.k = 1; return true; } aimMouth(st, b.x, b.y - 8, 0, a.f); C.x = clamp(C.x, box.l, box.r); C.pull = .85; C.stop = 5; const p = lips(st, m), d = Math.hypot(p[0] - b.x, p[1] - b.y); a.gape = d < 46 * (st.u || st.w) / 390 ? .75 : 0; a.lean = clamp((b.y - m.y) / 220, -.3, .3);
        if (d < 20 * (st.u || st.w) / 390) { b.life = 0; a.pop = a.t; st.splash(b.x, b.y, 7); m.vx -= a.f * 40; }
      },
    },
    dart: { begin(st, m, a) { a.i = -1; a.n = 2 + (Math.random() * 2 | 0); a.d = m.x < st.W / 2 ? 1 : -1; }, step(st, m, a) { const i = Math.floor(a.t / 1.5), b = st.limits(); if (i !== a.i) { a.i = i; if (i >= a.n) return true; a.d = i ? -a.d : a.d; a.x = clamp(m.x + a.d * st.w * .6, b.l, b.r); a.y = clamp(m.y + rand(-.14, .14) * st.h, b.t + 20, b.b - 20); } C.x = a.x; C.y = a.y; C.pull = 1; C.stop = 30; a.pace = 1.4; a.fan = .3 * bump(a.t % 1.5, 1, 1.5); } },
    parade: { begin(st, m, a) { a.x = m.x; a.y = m.y; a.f = m.face; }, step(st, m, a) { const p = Flaunt.at(st.f, a.t, a.p = a.p || {}), k = (st.u || st.w) / 390; C.x = a.x + p.dx * k; C.y = a.y + p.dy * k; C.pull = .3; C.stop = 6; C.face = a.f; C.front = p.front && !p.done; a.fan = p.fins; a.puff = p.gill; a.lean = p.lean; a.roll = p.roll; a.turn = p.turn; a.glance = p.glance; a.sweep = p.sweep; a.tail = p.tail; a.gape = p.gape; a.pace = p.pace; return p.done; } },
    hide: {
      begin(st, m, a) { const b = st.limits(), it = spots(st, ['hide', 'weed']); a.x = it ? clamp(it.x, b.l, b.r) : m.x < st.W / 2 ? free(st, m, -st.w * .4) : free(st, m, st.w * .4); a.y = b.b - st.h * .05; a.go = 0; },
      step(st, m, a) { C.x = a.x; C.y = a.y; C.pull = .7; if (!a.go) { if (reach(m) < 30 || a.t > 6) a.go = a.t; return; } const e = a.t - a.go; a.pace = .6; C.pull = .25; C.stop = 6; if (e < 2.5) { C.face = a.x < st.W / 2 ? -1 : 1; } else { C.front = e < 5; C.y = a.y - st.h * .045; } return e > 5.6; },
    },
    beg: { begin(st, m, a) { a.x = free(st, m, 0); a.go = 0; }, step(st, m, a) { const b = st.limits(), s = st.scaleOf(); C.x = a.x; C.y = Math.max(b.t, surface(st) + 150 * s); C.pull = .7; C.stop = 6; C.face = m.face; if (!a.go) { if (Math.abs(m.y - C.y) < 14 || a.t > 7) a.go = a.t; return; } const e = a.t - a.go; a.lean = -.3; a.pace = 1.5; a.roll = .05 * Math.sin(e * 8); a.gape = .8 * Math.max(0, Math.sin(e * TAU * 1.5)); if (e > 2.2) { a.lean = 0; C.front = e < 4; } return e > 4.4; } },
    // 거품집: 수면에 입을 대고 방울을 하나씩 붙인다
    nest: {
      begin(st, m, a) { const n = a.nest = nestOf(st); a.f = n.x < .5 ? -1 : 1; a.x = clamp(n.x * st.W, 30, st.W - 30); a.go = 0; a.hit = 0; },
      step(st, m, a) {
        const b = st.limits(), y = surface(st); aimMouth(st, a.x, y + 5, -.45, a.f); C.x = clamp(C.x, b.l, b.r); C.y = Math.max(C.y, b.t); C.pull = .6; C.stop = 5; if (!a.go) { a.lean = -.45 * ease(1 - reach(m) / 90); if (reach(m) < 14 || a.t > 10) a.go = a.t; return; }
        const e = a.t - a.go, i = Math.floor(e / 1.1), q = e % 1.1; a.lean = -.38 - .1 * bump(q, .1, .6); C.y += 6 * bump(q, .6, 1.1); a.gape = .6 * bump(q, .15, .5); if (q > .35 && a.hit === i) { a.hit++; blow(a.nest, 2); }
        return i >= 6;
      },
    },
    // 잠: 꾸며 둔 잎 위나 풀 옆에서 천천히 숨쉰다. 몸은 바로 서 있고 지느러미는 계속 조금씩 움직인다
    nap: { begin(st, m, a) { const b = st.limits(); a.x = free(st, m, m.face * 30); a.y = clamp(m.y + st.h * .16, ground(st) - st.h * (wild(st) ? .2 : .34), ground(st) - st.h * .16); const d = madeBed(st); if (d) [a.x, a.y] = d; a.end = rand(12, 18); a.go = 0; }, step(st, m, a, dt) { C.x = a.x; C.y = a.y; C.pull = .6; C.stop = 5; if (!a.go) { if (reach(m) < 10 && Math.hypot(m.vx, m.vy) < 45 || a.t > 16) a.go = a.t; return; } a.sleep = 1; doze(m, a, a.t - a.go, dt); return a.t - a.go > a.end; } },
    play: { begin(st, m, a) { a.deep = a.in = a.loose = 0; a.clip = null; const d = a.toy = pickToy(st, m); a.go = a.n = a.at = a.hit = 0; a.end = rand(7, 11); if (!d) return; m.toy = d.it; TOYS[d.use].begin(st, m, a, d); }, step(st, m, a, dt) { a.behind = a.in = 0; return !a.toy || !st.items.includes(a.toy.it) || a.t > 34 || TOYS[a.toy.use].step(st, m, a, a.toy, dt); } },
    snug: {
      begin(st, m, a) { const b = st.limits(), L = dear(st), d = L[Math.random() * L.length | 0]; a.end = rand(8, 13); a.go = 0; if (!d) { a.x = m.x; a.y = m.y; return; } const g = d.size * .3 + 34 * (st.u || st.w) / 390, l = clamp(d.x - g, b.l, b.r), r = clamp(d.x + g, b.l, b.r), q = Math.abs(d.x - l) > Math.abs(d.x - r) + 12 ? -1 : Math.abs(d.x - r) > Math.abs(d.x - l) + 12 ? 1 : m.x < d.x ? -1 : 1; a.x = q < 0 ? l : r; a.f = -q; a.y = clamp(d.y, b.t, b.b); },
      step(st, m, a, dt) { C.x = a.x; C.y = a.y; C.pull = .5; C.stop = 5; if (!a.go) { if (reach(m) < 12 || a.t > 12) a.go = a.t; return; } const e = a.t - a.go; if (a.f) m.face = a.f; doze(m, a, e, dt); a.gape *= .5; a.glance = .8 * bump(e, 2, 4.4); return e > a.end; },
    },
    rub: {
      begin(st, m, a) { const b = st.limits(), it = spots(st, ['hide', 'look']), s = m.x < st.W / 2 ? 1 : -1; a.y = it ? clamp(it.y, b.t, b.b) : ground(st) - st.h * .1; a.x = it ? clamp(it.x - s * 50, b.l, b.r) : m.x; a.f = s; a.to = clamp(a.x + s * st.w * .3, b.l, b.r); a.go = 0; },
      step(st, m, a) { C.y = a.y; if (!a.go) { C.x = a.x; C.pull = .6; if (reach(m) < 22 || a.t > 8) a.go = a.t; return; } const e = a.t - a.go; C.x = a.to; C.face = a.f; C.pull = .7; a.roll = .24 * bump(e, .1, 1.3) * a.f; if (e > .5 && !a.dust) { a.dust = 1; puff(st, m.x, m.y + 60 * st.scaleOf(), 2, 2); } return e > 1.7; },
    },
    habit: { begin(st, m, a) { Long.begin(st, m, a); }, step(st, m, a) { return Long.step(KIT, st, m, a); } },
    native: { begin(st, m, a) { Native.begin(KIT, st, m, a); }, step(st, m, a, dt) { return Native.step(KIT, st, m, a, dt); } },   // 고향에서 하던 모습 (homeland.js)
    dance: { begin(st, m, a) { const b = st.limits(); a.x = clamp(m.x, b.l + 20, b.r - 20); a.y = clamp(m.y, b.t + 40, b.b - 40); a.r = Math.min(st.w * .2, (b.r - b.l) / 2); }, step(st, m, a) { const q = a.t * 1.5; C.x = a.x + Math.sin(q) * a.r; C.y = a.y + Math.sin(q * 2) * st.h * .05; C.pull = .9; C.stop = 4; a.fan = .8 * Math.min(1, a.t) * (1 - ease((a.t - 7) / 1)); a.pace = 1.4; return a.t > 8.2; } },
  };
  function doze(m, a, e, dt) { C.y += Math.sin(e * 1.1) * 2.5; const q = Math.min(1, dt * 1.6); m.x += (C.x - m.x) * q; m.y += (C.y - m.y) * q; m.vx *= 1 - q; m.vy *= 1 - q;   // 잎에 살며시 내려앉는다
    C.pull = .2; C.stop = 2; C.face = m.face; a.lean = .05 + Math.sin(e * 1.1) * .025; a.pace = .32; a.gape = .16 * Math.max(0, Math.sin(e * 1.1)); }

  const KIT = { C, clamp, ease, bump, reach, lips, ring, surface, aimMouth, TOYS, ACTS };
  const LIVELY = /dart|parade|dance|bubble|beg|nest|explore|play/;                                            // 아프면 덜 하는 일
  function choose(st) {
    if (Long.due(st)) return 'habit';
    const h = st.me.ill, weak = h ? Math.max(of(h, 'slow'), of(h, 'low'), of(h, 'tilt'), of(h, 'top') * .6) : 0;
    const f = st.f, slot = slotOf(), last = st.me.lastAct, love = f.love || 0; let sum = 0; const list = [], fun = st.stageOf >= 3 && toys(st).length, cozy = fun && hasBed(st);
    for (const [k, w] of Object.entries(MIX)) {
      if (k === last || (k === 'nest' && (f.sex !== 'm' || wild(st))) || (k === 'nap' && st.rest) || (st.stageOf < 3 && /nest|parade|dance/.test(k))) continue;
      let v = (k === 'dance' ? (love >= 30 ? .8 : 0) : w.base) * (w[f.temper] || 1) * w.slot[slot]; if (k === 'peek' && love >= 10) v *= 1.8; if (k === 'play' && !fun) v = 0; if (fun && /explore|hide/.test(k)) v *= .3; if (k === 'nap' && !cozy) v *= .4; if (weak) v *= LIVELY.test(k) ? (1 - weak) ** 2 : /hover|nap/.test(k) ? 1 + weak * 2 : 1; if (k === 'rub') v = 5 * of(h, 'rub'); if (k === 'habit') v = Long.want(st, f) * w.slot[slot]; if (k === 'snug') v = st.stageOf >= 3 && dear(st).length ? (3 + 6 * of(h, 'hush')) * (w[f.temper] || 1) * w.slot[slot] : 0; if (!(v > 0)) continue; if (h && h.hush) { if (k === 'hide') v += 6 * h.hush; if (/nest|parade|dance|dart|bubble/.test(k)) v *= 1 - h.hush; } if (v > 0) { list.push([k, v]); sum += v; }
    }
    let r = Math.random() * sum; for (const [k, v] of list) if ((r -= v) <= 0) return k; return 'hover';
  }
  const SURF = /breathe|beg|nest|bubble/;
  function start(st, m, k) { m.down = 0; const a = { k, t: 0, lean: 0, gape: 0, fan: 0, pace: 1, roll: 0, glance: 0, turn: 0, near: 0 }; m.lastAct = k; m.act = a; ACTS[k].begin(st, m, a); }
  function stop(m) { m.down = 0; if (m.act) { m.act = null; m.rested = 0; } }

  // 손가락도 먹이도 없을 때 stage.move가 매번 부른다. 갈 곳을 돌려주거나, 할 일이 없으면 null
  function step(st, dt) {
    const m = st.me; m.air = (m.air == null ? rand(12, 30) : m.air) - dt;                                // 다음 숨까지 남은 시간
    if (m.actOf !== st.f) { m.actOf = st.f; m.act = null; m.rested = 0; m.wait = rand(2, 4); m.seen = 99; }
    const now = performance.now(); if (now - (m.last || 0) > 1500) m.seen = 99; m.last = now; m.seen = (m.seen || 0) + dt;      // 어항을 막 열었으면 먼저 나를 알아본다
    const home = Native.due(st), busy = st.flaring || st.other && !home || st.hungry || st.on.idle === false || (typeof Decorate !== 'undefined' && Decorate.editing && !m.demo); if (busy || (st.calm && !st.rest)) { stop(m); return null; }
    const ill = m.ill = illOf(st.f);
    C.front = false; C.face = 0; C.pull = .3; C.stop = 24;
    if (!m.act) {
      m.rested = (m.rested || 0) + dt; const wait = (m.wait == null ? 2.5 : m.wait) * (PACE[st.f.temper] || PACE.glut)[0];
      if (force && m.rested > .2) start(st, m, force); else if (m.want) { const k = m.want; m.want = ''; start(st, m, k); }
      else if (home) { if (m.rested > .4) start(st, m, 'native'); }
      else if (st.calm) {} else if (m.air <= 0 && m.rested > .8) { m.air = (st.rest ? rand(70, 120) : rand(38, 70)) * (1 - .65 * of(ill, 'top')); start(st, m, 'breathe'); }
      else if (!st.rest && !wild(st) && (m.seen > 90 ? m.rested > .5 : m.seen > (toys(st).length ? 36 : 24) && m.rested > .8)) start(st, m, 'peek');
      else if (!st.rest && m.rested > wait) start(st, m, choose(st));
      if (!m.act) {
        if (!st.rest && ill && of(ill, 'slow') + of(ill, 'low') + of(ill, 'top') + of(ill, 'tilt') > .1) { const z = m.illAct = m.illAct || { k: 'weak', lean: 0, gape: 0, fan: 0, pace: 1, roll: 0 }; C.x = m.x; C.y = m.y; C.stop = 8; C.face = m.face; z.roll = 0; z.pace = 1; m.now = z; return ail(st, m, z, dt); }
        if (!st.rest) return null;                                                                       // 밤: 잠자리에서 잔다. 숨 쉬러 갈 때만 일어난다
        [C.x, C.y] = bedOf(st); C.pull = .4; C.stop = 5; const z = m.bedAct = m.bedAct || { k: 'sleep', lean: 0, gape: 0, fan: 0, pace: 1, roll: 0 }; z.sleep = 0; z.lean = z.gape = 0; z.pace = 1; if (reach(m) < 10 && Math.hypot(m.vx, m.vy) < 45 || m.down) { m.down = 1; z.sleep = 1; doze(m, z, st.t, dt); if (m.seen > 90) { m.seen = 0; m.hi = st.t; } z.glance = .8 * bump(st.t - (m.hi == null ? -9 : m.hi), .4, 3.4); } m.now = z; return arrive(st, m, dt);
      }
    }
    const a = m.act; a.t += dt; a.lean = a.gape = a.fan = a.roll = a.glance = a.turn = a.near = 0; a.pace = 1; C.x = m.x; C.y = m.y; C.pull = .3 * (PACE[st.f.temper] || PACE.glut)[1]; m.now = a;
    if (ACTS[a.k].step(st, m, a, dt)) { m.act = null; m.rested = 0; m.wait = rand(1.6, 4.2); if (m.demo) m.demo = 0; }
    if (window.place === 'tank' && st.ky === 1 && !st.floor && !SURF.test(a.k)) C.y = Math.max(C.y, st.limits().t);
    return ill ? ail(st, m, a, dt) : arrive(st, m, dt);
  }

  // 아픈 만큼 느리게, 낮게 또는 높게, 조금 기울게. 뒤집히거나 가라앉지는 않는다
  function ail(st, m, a, dt) {
    const h = m.ill, b = st.limits(), slow = of(h, 'slow'), low = of(h, 'low'), top = of(h, 'top'), tip = of(h, 'tilt');
    if (!/breathe|beg|nest|nap|rub/.test(a.k)) { C.y += (b.b - (b.b - b.t) * .14 - C.y) * low * .85; if (top > low) C.y += (surface(st) + 95 * st.scaleOf() + 30 - C.y) * top * .7; }
    C.pull *= 1 - .45 * slow; a.pace *= 1 - .4 * slow; if (tip) { a.roll += tip * (.1 + .09 * Math.sin(st.t * 1.1)); C.y += Math.sin(st.t * .9) * 9 * tip; } return arrive(st, m, dt);
  }
  // 닿을 곳이 가까우면 속도를 줄여 지나치지 않게 한다
  function arrive(st, m, dt) { const d = reach(m), R = 80 * (st.u || st.w) / 390; if (C.pull < .82 && d < R) { const q = 1 - Math.min(1, dt * 3 * (1 - d / R)); m.vx *= q; m.vy *= q; } return C; }

  // 다음에 할 일을 정해 준다. 이름을 불렀을 때 next(stage, 'peek')처럼 쓴다
  // 놓은 장식 하나에서 놀게 한다. 방금 놓았거나 톡 눌렀을 때. 못 하면 false
  const play = (st, it, demo) => { const m = st.me; if (!m || !demo && (st.calm || st.rest || st.hungry || st.other || st.flaring) || st.calm || !toys(st).some(d => d.it === it)) return false; stop(m); m.look = -9; m.want2 = it; m.want = 'play'; m.demo = demo ? 1 : 0; m.actOf = st.f; m.last = performance.now(); return true; };
  const next = (st, k) => { if (st.me && ACTS[k]) { st.me.want = k; st.me.act = null; } };

  // 먹이를 향해 빠르게 갈 때 뻐끔뻐끔, 덥석 물 때 크게, 먹고 나서 오물오물
  function chase(st, m) {
    const k = (st.u || st.w) / 390, t = st.t; if (m.dash) { const e = t - m.dash.t0; return e < .13 ? .25 : 1; }
    const e = t - (m.ate == null ? -9 : m.ate); if (e < .75) return e < .1 ? 0 : .45 * Math.max(0, Math.sin((e - .1) * TAU * 3.1));
    const v = Math.hypot(m.vx, m.vy); if (!st.foods.length || v < 45 * k || !(st.goal || st.hungry)) return 0;
    const o = st.mouth(); let near = 1e9; for (const f of st.foods) { const dx = f.x - o[0], dy = f.y - o[1], d = Math.hypot(dx, dy); if (d < near && dx * m.vx + dy * m.vy > .35 * d * v) near = d; }
    if (near > 210 * k) return 0; const big = near < 60 * k ? 1 : .8; return big * Math.max(0, Math.sin(t * TAU * 3.3) * .75 + .25);
  }
  // 이번 장면에 그릴 입, 고개, 지느러미. stage.move 끝에서 한 번 부른다
  function pose(st, dt, on) {
    const m = st.me, a = on ? m.now : st.strut || null, q = (x, r) => 1 - Math.exp(-dt * r); if (!on) m.now = null;
    const eat = chase(st, m), want = Math.max(eat, a ? a.gape : 0);
    m.gape = (m.gape || 0) + (want - (m.gape || 0)) * q(0, 26); if (m.gape < .012) m.gape = 0;
    m.lean = (m.lean || 0) + ((a ? a.lean : 0) - (m.lean || 0)) * q(0, 5); m.roll = (m.roll || 0) + ((a ? a.roll : 0) - (m.roll || 0)) * q(0, 14); m.fan = (m.fan || 0) + ((a ? a.fan : 0) - (m.fan || 0)) * q(0, 6); m.puff = (m.puff || 0) + ((a && a.puff || 0) - (m.puff || 0)) * q(0, 6);
    m.sweep = (m.sweep || 0) + ((a && a.sweep || 0) - (a && a.tail && st.fish.r ? a.tail * st.fish.r.curl * Math.abs(Math.sin(st.fish.r.yaw(MID, st.t))) : 0) - (m.sweep || 0)) * q(0, 6); if (Math.abs(m.sweep) < .004) m.sweep = 0; m.cover = a && a.cover != null ? a.cover : 1;
    m.pace = (m.pace == null ? 1 : m.pace) + ((a ? a.pace : 1) - (m.pace == null ? 1 : m.pace)) * q(0, 3); m.sleep = (m.sleep || 0) + ((a && a.sleep ? 1 : 0) - (m.sleep || 0)) * q(0, 1.4);
    if (a && a.near && C.front) m.near += Math.max(0, a.near - 1.22) * .3 * dt * 2.5;                  // 다가와도 조금만 커진다. 갑자기 커지면 어색하다
    const rr = st.fish.r; if (rr) { const c = Math.cos(rr.yaw(MID, st.t) - (rr.glance || 0) * .18), g = a ? (a.glance || 0) * Math.sign(c) * Math.min(1, Math.abs(c) * 1.4) + (a.turn || 0) * (1 - Math.abs(c)) : 0; m.gl = (m.gl || 0) + (g - (m.gl || 0)) * q(0, 7); rr.glance = Math.abs(m.gl) < .004 ? 0 : m.gl; }
    const to = a && (a.behind || a.in) ? 1 : 0; if (to && (!st.over || st.over.i !== a.toy.it)) st.over = { i: a.toy.it, a: 0 }; const v = st.over; if (to) { v.part = a.in ? 1 : 0; v.clip = a.clip || null; } if (a && a.deep) m.near += (a.deep - 1) * dt * 2.5; if (v) { v.a += (to - v.a) * q(0, 11); if (!to && v.a < .02) st.over = null; else if (!(a && a.deep)) m.near -= .13 * v.a * dt * 2.5; }   // 장식 뒤에 있으면 조금 작아진다
  }

  // 거품집, 물결, 잎, 잠방울. 먹이와 같은 층에 그린다
  function draw(st, g, px) {
    const m = st.me, k = (st.u || st.w) / 390, y = surface(st), t = st.t, ink = px ? 'rgba(40,74,92,.75)' : 'rgba(70,120,125,.6)';
    const n = !wild(st) && window.place !== 'show' && nests.get(st.f.id); if (n && n.list.length) {   // 쇼장 어항은 잠깐 빌린 물이라 집에서 지은 거품집이 없다
      const x = clamp(n.x * st.W, 30, st.W - 30); g.lineWidth = .9; g.strokeStyle = ink;
      for (const [dx, dy, r] of n.list) { const X = x + dx * k, Y = y + dy * k + Math.sin(t * 1.2 + dx * .1) * 1.2, R = r * k; if (px) { const q = Math.max(1, Math.round(R / 2.4)) * 2.4; g.fillStyle = '#5b93a8'; g.fillRect(X - q, Y - q, q * 2, q * 2); g.fillStyle = '#d9f3f6'; g.fillRect(X - q, Y - q, q * 2 - 2.4, q * 2 - 2.4); } else { g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = 'rgba(246,252,252,.8)'; g.fill(); g.stroke(); } }
    }
    if (st.rings && st.rings.length) { g.lineWidth = px ? 2.4 : 1.4; g.strokeStyle = '#fff'; for (const r of st.rings) { const e = (t - r.t) / 1.5; g.globalAlpha = Math.max(0, 1 - e) * .8; g.beginPath(); g.ellipse(r.x, y, (8 + e * 44) * k, (2 + e * 7) * k, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; st.rings = st.rings.filter(r => t - r.t < 1.5); }
    if (m.sleep > .5 && !st.calm) { const p = lips(st, m), e = t * 1.1, r = (2 + 5.5 * (.5 + .5 * Math.sin(e - 1.2))) * k; g.globalAlpha = (m.sleep - .5) * 1.8; const X = p[0] + m.face * (r + 1), Y = p[1] - r * .2; if (px) { const u = 2.4, q = Math.max(2, Math.round(r / u)) * u; g.fillStyle = 'rgba(40,74,92,.8)'; g.fillRect(X - q, Y - q + u, q * 2, q * 2 - u * 2); g.fillRect(X - q + u, Y - q, q * 2 - u * 2, q * 2); g.fillStyle = '#dff6f8'; g.fillRect(X - q + u, Y - q + u, q * 2 - u * 2, q * 2 - u * 2); } else bubble(g, X, Y, r, px); g.globalAlpha = 1; }
  }
  return { step, pose, draw, stop, next, play, surface, TOYS, snout, lips, ACTS, MIX, choose, get force() { return force; }, set force(k) { force = k; } };
})();
