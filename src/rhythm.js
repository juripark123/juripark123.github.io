// 리듬 헤엄. 게임 음악의 가락이 방울이 되어 흘러온다. 입에 닿는 순간 톡 치면 그 음이 울린다. 놓쳐도 음악은 이어진다
// 방울은 넷: 톡(누르기), 줄(꾹 누르고 있기), 마지막 큰 방울(마구 두드리기), 메아리(올챙이가 먼저 부르면 같은 박자로 따라 하기)
// 이어서 맞히면 하트가 차고, 가득 차면 "신나는 시간"이 되어 베타가 지느러미를 펴고 점수를 더 받는다. 하면 베타와 친해지고 기운이 난다(arcade.js GAIN)
// S.rhythm = { 곡: { best: 점수, star, n, lv } }, S.play.beat = { v, off: 늘 빠르거나 늦게 누르는 만큼(초) }
const Rhythm = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', rec = () => S().rhythm = S().rhythm || {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // gap: 방울 사이의 가장 짧은 틈(초), part: 판마다 돌아가며 나오는 마디, sea: 물의 모습, hard: 어려움 1~3
  const LIST = [
    { id: 'tank', name: '우리 집 오르골', gap: .8, part: [[0, 8], [8, 16], [4, 12]], sea: 'field', hard: 1 },
    { id: 'village', name: '마을 왈츠', gap: .55, part: [[0, 16]], sea: 'forest', hard: 1 },
    { id: 'festival', name: '등불 축제의 밤', gap: .62, part: [[0, 11], [5, 16]], sea: 'lake', hard: 2 },
    { id: 'land', name: '올챙이 메아리', gap: .5, part: [[0, 12], [4, 16]], sea: 'field', hard: 2, echo: 1 },
    { id: 'play', name: '통통 물방울', gap: .5, part: [[0, 16]], sea: 'marsh', hard: 3 },
    { id: 'fair', name: '덩실덩실 잔치', gap: .4, part: [[0, 16]], sea: 'forest', hard: 3 }];
  const PERFECT = .13, GOOD = .27, STAR = [60, 90], FULL = 14, PARTY = 7, can = i => !i || !!rec()[LIST[i - 1].id];
  function open() {
    const f = Home.cur(); if (Health.sick(f)) return toast('나을 때까지는 푹 쉬어요. 다른 베타와 놀아요');
    if (!can(1)) return play(f, LIST[0]);
    const p = sheet('어떤 노래에 맞춰 헤엄칠까요', el('div', { class: 'pgrid songs' }, LIST.map((c, i) => { const r = rec()[c.id], ok = can(i); return el('button', { class: 'pcard' + (ok ? '' : ' lock'), disabled: ok ? null : '', 'aria-label': ok ? c.name : '앞 노래를 마치면 열려요', onclick: () => { Sound.tap(); p.close(); play(f, c); } }, cover(c, ok), el('b', {}, ok ? c.name : '?'), r ? Play.badge(Play.now(r), Play.chooser(me(c), '점', () => { p.close(); play(f, c); })) : el('small', {}, ok ? '새 노래' : '앞 노래를 마치면'), el('span', { class: 'hard', role: 'img', 'aria-label': `어려움 ${c.hard}` }, [1, 2, 3].map(n => el('i', { class: n <= c.hard ? 'on' : '' })))); })), { full: true });
  }
  const cover = (c, ok) => Scenes.late(el('canvas', { width: 300, height: 190 }), g => {
    g.imageSmoothingEnabled = !px(); View.water(c.sea)(g, 300, 190); if (!ok) { g.fillStyle = 'rgba(8,16,40,.6)'; g.fillRect(0, 0, 300, 190); return; }
    const T = [[40, 120], [92, 84], [148, 104], [204, 58], [258, 78]]; T.forEach(([x, y], i) => ball(g, x, y - (c.hard - 1) * 8 * (i % 2 ? 1 : -1), 21, false)); if (c.echo) tad(g, 60, 52, 66, 0);
  });
  function ball(g, x, y, r, hot, hollow) {
    if (hollow) { g.lineWidth = px() ? 4 : 3; g.strokeStyle = '#c9f7d4'; g.fillStyle = 'rgba(201,247,212,.35)'; g.beginPath(); g.arc(x, y, r * .8, 0, TAU); g.fill(); g.stroke(); return; }
    if (hot) { g.lineWidth = 5; g.strokeStyle = '#ffe48a'; g.beginPath(); g.arc(x, y, r + 3, 0, TAU); g.stroke(); } if (Pics.fit(g, 'note1', x, y, r * 2.15, r * 2.15)) return;
    const P = px(); g.beginPath(); g.arc(x, y, r, 0, TAU); if (P) g.fillStyle = hot ? '#ffe48a' : '#cdeff4'; else { const q = g.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(1, hot ? 'rgba(255,222,120,.9)' : 'rgba(176,222,236,.8)'); g.fillStyle = q; } g.fill(); g.lineWidth = P ? 3 : 1.5; g.strokeStyle = P ? '#22303f' : 'rgba(60,104,120,.8)'; g.stroke();
    const k = r / 15; g.fillStyle = P ? '#22303f' : '#3d6473'; g.beginPath(); g.ellipse(x - 2.5 * k, y + 4 * k, 4 * k, 3 * k, -.4, 0, TAU); g.fill(); g.fillRect(x + .5 * k, y - 8 * k, 1.8 * k, 12 * k);
  }
  function tad(g, x, y, s, hop) { g.save(); g.translate(x, y - hop * s * .3); g.rotate(-hop * .25); g.scale(-1, 1); try { Scenes.critter(g, 'tadpole', s, { style: View.style, px: 2 }); } catch (e) {} g.restore(); }
  function heart(g, x, y, r, fill, hot) {
    const path = () => { g.beginPath(); g.moveTo(x, y + r * .95); g.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .8, y - r * 1.15, x, y - r * .4); g.bezierCurveTo(x + r * .8, y - r * 1.15, x + r * 1.5, y - r * .1, x, y + r * .95); g.closePath(); };
    g.save(); path(); g.fillStyle = 'rgba(20,48,58,.45)'; g.fill(); g.save(); g.clip(); g.fillStyle = hot ? '#ffd23e' : '#ff8d7a'; g.fillRect(x - r * 1.5, y + r - r * 2.1 * fill, r * 3, r * 2.2); g.restore(); path(); g.lineWidth = px() ? 4 : 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore();
  }
  // 어떤 음을 꾹 누르기로, 어떤 음을 마지막 큰 방울로 만들지 정한다
  function chart(T, { hold, last, need }) {
    const N = T.notes; if (last && N.length > 3) { const z = N[N.length - 1]; z.kind = 'mash'; z.len = 2; z.need = need; z.taps = 0; }
    if (hold) for (let i = 0, k = -9; i < N.length; i++) { const n = N[i]; if (n.kind || i - k < 3) continue; const next = N[i + 1], room = next ? next.at - n.at - .34 : 9, len = Math.min(n.d * T.step - .12, room, 1.6); if (n.d >= 3 && len >= .5) { n.kind = 'hold'; n.len = len; n.held = 0; k = i; continue; }
      if (i - k > 5 && next && !next.kind) { const far = N[i + 2], L = Math.min(next.at - n.at + .3, far ? far.at - n.at - .34 : 9); if (L > next.at - n.at && L <= 1.7) { n.kind = 'hold'; n.len = L; n.held = 0; n.then = next; N.splice(i + 1, 1); k = i; } } }   // 긴 음이 없는 노래에서는 두 음을 한 줄로 잇는다. 뒤의 음은 누르고 있으면 저절로 울린다
    for (const n of N) n.max = n.kind === 'mash' ? 6 : n.kind === 'hold' ? 4 : 2; return N;
  }
  // 기록 찾기와 레벨이 오를 때 할 일
  const faster = o => { o.lv = o.top = Math.min(8, Math.max(o.top || 0, o.lv || 0) + 1); }, me = c => Object.assign(() => rec()[c.id], { unit: '점', up: faster });
  function play(f, c) {
    Home.arena(f, .4); Play.round('rhythm'); const was = rec()[c.id]; if (was && was.top == null) was.top = was.lv || 0; const LV = Play.rise(me(c), faster), back = !!(was && was.at), PB = back ? (Play.old1(was) || { best: 0 }).best : was ? was.best : 0, TOP = was ? was.top : 0, lv = back ? Math.max(-2, TOP - (was.L - LV)) : was && was.lv || 0, nth = was && was.n || 0, rate = 1.12 + lv * .07, [from, to] = c.part[nth % c.part.length], W0 = Play.record('beat') || {}, off = W0.off || 0;
    stage.world(stage.kx, stage.ky, Play.wet(c.sea)); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 600), T = Sound.track(c.id, c.gap * (nth >= c.part.length && lv > 0 ? .5 : 1), { from, to, rate, fill: 1.25, echo: c.echo }), N = chart(T, { hold: nth > 0 || c !== LIST[0], last: 1, need: 7 + Math.max(0, lv) + c.hard }), all = [...N, ...T.call], lo = Math.min(...all.map(n => n.f)), hi = Math.max(...all.map(n => n.f)), top = Math.max(158, H * .26), low = H * .72, X = W * .42, speed = W * (.34 + .03 * (c.hard - 1)), max = N.reduce((a, n) => a + n.max, 0), bits = Array.from({ length: 16 }, () => ({ x: Math.random() * W, y: H * (.15 + Math.random() * .7), v: .3 + Math.random() * .7 }));
    for (const n of all) { n.y = low - (low - top) * Math.log(n.f / lo) / Math.log(hi / lo || 2); n.r = (n.d >= 3 ? 19 : 16) * k; } for (const n of N) if (n.kind === 'mash') n.y = H * .48;
    let score = 0, bonus = 0, run = 0, over = false, glow = 0, thud = 0, beat = -1, miss = 0, perfect = 0, t = -9, love = 0, party = 0, on = null, hop = 0, spin = 0, pulse = 0, said = 0; const err = [], end = Math.max(...N.map(n => n.at + (n.len || 0))), m = stage.me; m.x = X - 60 * k; m.face = 1;
    const clean = () => { T.stop(); stage.on = {}; stage.goal = null; stage.boost = 1; m.roll = 0; m.fan = 0; m.puff = 0; m.gape = 0; }, quit = () => { if (over) return; over = true; clean(); Home.enter(); };
    const pts = () => Math.round(score / max * 100) + bonus, hud = Play.hud(quit, null, PB, { lv: LV, fill: 1, marks: STAR, gain: { k: 'rhythm', L: LV, at: [0, ...STAR], unit: '점', end: 1 } }), say = () => hud.set(pts(), clamp(t / end, 0, 1));
    Play.tip(...(c.echo ? ['echo', '올챙이가 먼저 하면 똑같이 따라 해요'] : nth || c !== LIST[0] ? ['hold', '길게 이어진 방울은 꾹 눌러요'] : ['rhythm', '방울이 입에 닿을 때 톡 눌러요']), 'tap');
    const word = (s, y, col, z = 1) => Juice.say(s, X, y - 40 * k, { c: col, z, t: .5 });
    function good(n, best) {                                       // 하나 맞힘: 이어진 수, 하트, 신나는 시간
      run++; if (party) bonus++; else if ((love += best ? 1 : .5) >= FULL) { love = 0; party = PARTY; T.kit(2); Sound.good(); Sound.buzz(40); Juice.say('신나는 시간!', W / 2, H * .3, { z: 1.9, c: '#ffe48a', t: 1.2, up: 14 }); Juice.party(); Juice.shake(.4); }
      hop = 1; spin = best ? (run % 2 ? 1 : -1) : spin; if (run % 10 === 0) { Juice.say(`${run}번 이어서!`, W / 2, H * .37, { z: 1.4, c: '#fff', t: .9, up: 14 }); Juice.burst(X, n.y, 12, { v: 210 }); } say();
    }
    function press() {
      if (over) return true; const q = t - off, mash = N.find(n => n.kind === 'mash' && !n.done && q > n.at - GOOD && q < n.at + n.len);
      if (mash) { mash.taps++; const u = Math.min(1, mash.taps / mash.need); T.pluck(mash.f * [1, 1.25, 1.5, 2][mash.taps % 4], .2); Sound.buzz(8); hop = 1; pulse = 1; Juice.burst(X, mash.y, 4, { v: 150 + u * 120 }); Juice.shake(.12 + u * .2); if (mash.taps >= mash.need) { mash.done = 2; score += mash.max; T.hit(mash); Sound.snap(6); Juice.hit(X, mash.y, 5); Juice.party(); word('펑!', mash.y, '#ffe48a', 1.8); good(mash, true); } return true; }
      const n = N.filter(n => !n.done && !n.on && n.kind !== 'mash' && Math.abs(n.at - q) < GOOD).sort((a, b) => Math.abs(a.at - q) - Math.abs(b.at - q))[0]; if (!n) { hop = Math.max(hop, .3); return true; }
      const d = q - n.at, best = Math.abs(d) < PERFECT; err.push(t - n.at); score += best ? 2 : 1; glow = 1; T.hit(n); Sound.buzz(best ? 14 : 7); thud = best ? 1 : .5; if (best) perfect++; Juice.ring(X, n.y, best ? 58 + Math.min(20, run) : 36, best ? '#ffe48a' : '#dff3f6', best ? 6 : 4); if (best) Juice.burst(X, n.y, 6 + Math.min(8, run >> 2), { v: 150, up: 10, ...(party ? { col: ['#ffd23e', '#ff9d7a', '#8fe0d4', '#c9b1f2'] } : {}) });
      word(best ? '딱!' : d < 0 ? '조금 빨라요' : '조금 늦어요', n.y, best ? '#ffe48a' : '#fff', best ? 1.1 : .85); if (n.kind === 'hold') { n.on = 1; n.from = Math.max(0, d); on = n; said = 0; } else n.done = best ? 2 : 1; good(n, best); return true;
    }
    function release(full) {                                       // 줄 방울에서 손을 뗌. 누르고 있던 만큼 점수가 된다
      const n = on; if (!n) return; on = null; const u = full ? 1 : clamp((n.held + n.from) / n.len, 0, 1), q = u > .82 ? 2 : u > .4 ? 1 : 0; score += q; n.done = q ? q : 1; if (q > 1) { Sound.snap(3); Juice.hit(X, n.y, 2); word('끝까지!', n.y, '#ffe48a', 1.1); if (party) bonus++; } else word('조금 더 길게', n.y, '#fff', .85); say();
    }
    stage.on = { idle: false, notes: N, tap: () => true, down: press, drop: () => release(), get time() { return t; }, get hold() { return on; }, get party() { return party; },
      tick: dt => {
        if (over) return; t = T.now(dt); const q = t - off; glow = Math.max(0, glow - dt * 3); thud = Math.max(0, thud - dt * 4); miss = Math.max(0, miss - dt * 2.5); hop = Math.max(0, hop - dt * 4); pulse = Math.max(0, pulse - dt * 6); spin *= Math.exp(-7 * dt);
        if (t >= -T.step) { const b = Math.floor(t / (T.step * T.beat)); if (b !== beat) { beat = b; if (!thud) thud = .35; if (party) Juice.burst(W * (.1 + .8 * Math.random()), H * (.2 + .5 * Math.random()), 5, { kind: 'leaf', col: ['#ffd23e', '#ff9d7a', '#8fe0d4', '#c9b1f2'], v: 90, life: 1.1 }); } }
        if (party && (party -= dt) <= 0) { party = 0; T.kit(1); } for (const b of bits) { b.x -= speed * (party ? 1 : .5) * b.v * dt; if (b.x < -9) { b.x = W + 9; b.y = H * (.15 + Math.random() * .7); } }
        for (const n of T.call) if (!n.done && t >= n.at) { n.done = 1; pulse = 1; Juice.ring(W * .17, H * .3, 40, '#c9f7d4', 4); }
        if (on) { on.held += dt; if (on.then && q >= on.then.at) { T.hit(on.then); on.then = null; thud = .6; } if ((said += dt) > T.step) { said = 0; Juice.burst(X, on.y, 3, { kind: 'dot', col: ['#fff', '#dff3f6'], v: 90, up: 60, fall: -80 }); } if (q >= on.at + on.len) release(true); }
        for (const n of N) if (!n.done && !n.on && q - n.at > (n.kind === 'mash' ? n.len : GOOD)) { n.done = -1; if (n.kind === 'mash') { score += Math.round(n.max * Math.min(.8, n.taps / n.need)); if (n.taps) { word('아깝다!', n.y, '#fff', 1.1); n.done = 1; } } else { if (run > 3) word('앗', n.y, '#ffc0ae'); run = 0; love = Math.max(0, love - 2); miss = 1; T.dull(); } say(); }
        const n = on || N.find(n => !n.done), y = n && n.at - t < 1.6 ? n.y : H * .5; m.face = 1; stage.boost = 1.25; stage.goal = [X, y]; m.roll = spin * .3 + (on ? Math.sin(t * 9) * .1 : 0) + Math.sin(Math.max(0, t) / (T.step * T.beat) * Math.PI) * (party ? .13 : .045); m.fan = party ? 1 : Math.min(.75, .1 + run * .03 + hop * .25); m.puff = party ? .5 : 0; m.gape = on ? .8 : hop * .7; say(); if (t > end + .7) finish();
      },
      draw: (g, dt) => {
        const P = px(), q = t - off; g.save();
        if (party) { const a = Math.min(1, party * 2) * (.16 + thud * .12), C = ['255,210,62', '255,157,122', '143,224,212', '201,177,242']; for (let i = 0; i < 4; i++) { const x = W * (.12 + i * .26) + Math.sin(t * 1.4 + i * 2) * W * .1, l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, `rgba(${C[i]},${a * 2})`); l.addColorStop(1, `rgba(${C[i]},0)`); g.fillStyle = l; g.beginPath(); g.moveTo(x - 12 * k, 0); g.lineTo(x + 12 * k, 0); g.lineTo(x + 95 * k, H); g.lineTo(x - 95 * k, H); g.fill(); } }
        if (thud) { const l = g.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .66); l.addColorStop(0, 'rgba(255,226,140,0)'); l.addColorStop(1, `rgba(255,226,140,${thud * (.12 + Math.min(.25, run * .01))})`); g.fillStyle = l; g.fillRect(0, 0, W, H); } if (miss) { g.fillStyle = `rgba(20,40,60,${miss * .22})`; g.fillRect(0, 0, W, H); }
        g.fillStyle = 'rgba(255,255,255,.35)'; for (const b of bits) P ? g.fillRect(b.x, b.y, 12 * b.v, 3) : g.fillRect(b.x, b.y, 20 * b.v, 1.5);
        const n0 = N.find(n => !n.done && !n.on), y0 = stage.mouth()[1], ringC = P ? '#ffe48a' : `rgba(255,214,110,${.75 + glow * .25})`; g.lineWidth = P ? 4 : 3; g.strokeStyle = ringC; g.beginPath(); g.arc(X, y0, (22 + glow * 9) * k, 0, TAU); g.stroke();
        if (n0) { const u = (n0.at - q) / .9; if (u > 0 && u < 1) { g.globalAlpha = .75 * (1 - u); g.lineWidth = P ? 4 : 2.5; g.beginPath(); g.arc(X, n0.y, (n0.kind === 'mash' ? 46 : 22) * k + u * 34 * k, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
        if (T.call.length) { tad(g, W * .17, H * .3, 74 * k, pulse); const c0 = T.call.find(n => !n.done), mine = N.find(n => !n.done), me = mine && (!c0 || mine.at < c0.at) && mine.at - t < 1.1; g.font = `700 ${14 * k}px ${Juice.face()}`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(20,48,58,.8)'; g.fillStyle = me ? '#ffe48a' : '#c9f7d4'; const w = me ? '이제 내 차례!' : '잘 들어 봐요'; if (!mine || mine.kind !== 'mash') { g.strokeText(w, W * .2, H * .3 + 46 * k); g.fillText(w, W * .2, H * .3 + 46 * k); } }
        for (const n of T.call) { const x = X + (n.at - q) * speed; if (n.done || x > W + 40) continue; ball(g, x, n.y, n.r, false, true); }
        for (const n of N) {
          const x = n.on && !n.done ? X : X + (n.at - q) * speed, tail = n.len ? X + (n.at + n.len - q) * speed : x; if (n.done > 0 || x > W + 60 || tail < -40) continue; const near = Math.abs(n.at - q) < PERFECT; g.globalAlpha = n.done ? .35 : 1;
          if (n.kind === 'hold' && tail > x) { g.lineCap = 'round'; for (const [col, w] of [[P ? '#22303f' : 'rgba(40,84,100,.55)', n.r * 1.35], [n.on ? '#ffe48a' : P ? '#cdeff4' : 'rgba(214,240,246,.95)', n.r * .95]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, n.y); g.lineTo(tail, n.y); g.stroke(); } }
          if (n.kind === 'mash') { const live = q > n.at - .1, xx = live ? X : x, u = Math.min(1, n.taps / n.need), r = (40 + u * 26 + pulse * 6) * k; Foam.draw(g, xx, n.y, r, 5); g.lineCap = 'round'; g.lineWidth = 6 * k; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(xx, n.y, r + 8 * k, 0, TAU); g.stroke(); g.strokeStyle = '#ffd23e'; g.beginPath(); g.arc(xx, n.y, r + 8 * k, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); g.font = `700 ${(live ? 21 : 16) * k}px ${Juice.face()}`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(20,48,58,.8)'; g.fillStyle = '#ffe48a'; const w = live ? '마구 톡톡!' : '톡톡톡'; g.strokeText(w, xx, n.y - r - 20 * k); g.fillText(w, xx, n.y - r - 20 * k); continue; }
          ball(g, x, n.y, n.r, near || n.on);
        }
        g.globalAlpha = 1; const hx = W - 30 * k, hy = H - 34 * k; heart(g, hx, hy, (17 + (party ? 3 * thud : hop * 2)) * k, party ? party / PARTY : love / FULL, party); if (run > 2) { g.font = `700 ${20 * k}px ${Juice.face()}`; g.textAlign = 'right'; g.lineWidth = 5; g.strokeStyle = 'rgba(20,48,58,.8)'; g.fillStyle = '#fff'; g.strokeText(run + '번', hx - 28 * k, hy + 7 * k); g.fillText(run + '번', hx - 28 * k, hy + 7 * k); }
        g.restore();
      } };
    function finish() { if (over) return; if (on) release(); over = true; const hit = N.filter(n => n.done > 0).length, full = hit === N.length, best = PB && pts() > PB; Juice.end(full && perfect === N.filter(n => n.kind !== 'mash').length ? '모두 딱!' : full ? '하나도 안 놓쳤어요!' : best ? '새 기록!' : '끝!', leave, { time: 1.15, good: full || best }); }
    function leave() {
      const p1 = pts(), acc = score / max * 100; clean(); const star = p1 >= STAR[1] ? 3 : p1 >= STAR[0] ? 2 : 1, old = rec()[c.id], i = LIST.indexOf(c); const high = Math.max(p1, PB || 0); if (back) { Play.again1(old, high); old.n = nth + 1; } else rec()[c.id] = { ...(old && old.L ? { L: old.L, past: old.past } : {}), top: TOP, n: nth + 1, lv: clamp(lv + (acc >= 85 ? 1 : acc < 55 ? -1 : 0), -2, TOP), best: Math.max(p1, old ? old.best : 0), star: Math.max(star, old ? old.star : 0) };
      if (err.length > 7) { const L = [...err].sort((a, b) => a - b), mid = L[L.length >> 1], R = S().play = S().play || {}; R.beat = { v: 1, off: +clamp(off + (mid - off) * .5, -.12, .16).toFixed(3) }; }   // 소리가 늦게 들리는 폰이나 이어폰: 늘 치우쳐 누르는 만큼 저절로 맞춘다
      const coin = Play.pay('rhythm', star, f, LV); Core.save(); Home.enter(); const next = !old && LIST[i + 1];
      const p = Play.result({ name: c.name, lv: LV, f, star, big: p1 + '점', best: !!PB && p1 > PB, top: high + '점', coin, goal: [p1, STAR, '점', high], line: next ? el('p', { style: 'text-align:center' }, `새 노래: ${next.name}`) : null, more: can(1) ? btn('다른 노래', () => { p.close(); open(); }, 'sub') : null, again: () => play(f, c) });
    }
  }
  return { open, play, chart, LIST };
})();
