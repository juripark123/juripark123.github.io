// 재주 부리기. 고리, 구슬, 종이 이어지는 짧은 공연. 손가락으로 이끌면 되고 실패는 없다. 공연을 하면 재주가 저절로 는다.
// 익힌 재주는 베타 쇼 첫머리에서 보여 주고 점수를 받는다(showview.js). 익힌 뒤에도 연습할수록 별이 늘어 점수가 커진다.
// f.trk = { 재주: [배운 만큼, 마지막으로 배운 날] }. 재주마다 하루 한 번만 는다. NEED 2에서 익히고 별 하나, 4에서 둘, 6에서 셋. S.play.trick = { best, star }
const Tricks = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, NEED = 2, FULL = 6, PRIZE = 40, TIME = 30, MARK = { t: [350, 1000], r: [600, 1800] };
  const LIST = [
    { id: 'spin', name: '빙글 돌기', like: ['calm', 'shy'], text: '빛 구슬을 차례로 따라가며 한 바퀴 돌아요', how: '구슬을 따라가요', show: '빙글 돌았어요' },
    { id: 'hoop', name: '고리 통과', like: ['curious'], text: '물속에 뜬 고리 사이를 쏙 빠져나가요', how: '고리를 쏙!', show: '고리를 쏙 지나갔어요' },
    { id: 'bell', name: '종 울리기', like: ['brave', 'glut'], text: '물 위의 종을 코로 톡 쳐서 울려요', how: '종 아래에서 톡!', show: '종을 울렸어요' }];
  const px = () => View.style === 'px', of = id => LIST.find(t => t.id === id), at = (f, id) => (f.trk && f.trk[id] || [0, 0])[0], knows = (f, id) => at(f, id) >= NEED, known = f => LIST.filter(t => knows(f, t.id)), point = (f, id) => Math.min(3, at(f, id) >> 1), sum = f => LIST.reduce((a, t) => a + point(f, t.id), 0), best = f => Math.max(0, ...LIST.map(t => point(f, t.id)));   // 별 0~3
  // 오늘 늘 연습을 다 했는지(셋 다 최고면 하루 몫이 따로 없다)
  const spent = f => !f.family && sum(f) < 9 && LIST.every(t => at(f, t.id) >= FULL || (f.trk && f.trk[t.id] || [])[1] === S().day);
  let backC = null;
  // 고리의 뒤쪽 반은 베타 뒤에 그려야 사이로 지나가는 것처럼 보인다
  function behind() {
    if (!backC) { backC = document.createElement('canvas'); backC.className = 'fx'; stage.box.insertBefore(backC, stage.mateC); }
    const w = Math.round(stage.w), h = Math.round(stage.h); if (backC.width !== w || backC.height !== h) { backC.width = w; backC.height = h; } const g = backC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); return g;
  }
  const wipe = () => { if (backC) { backC.remove(); backC = null; } };
  function line(g, col, w, path) { g.lineCap = 'round'; g.strokeStyle = px() ? '#22303f' : 'rgba(74,52,26,.75)'; g.lineWidth = w + (px() ? 5 : 3); g.beginPath(); path(); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); path(); g.stroke(); }
  function hoop(g, o, front) { if (!Pics.ring(g, o.x, o.y, o.ry, front, .32)) line(g, front ? '#f2c14e' : '#c98f2f', 8, () => g.ellipse(o.x, o.y, o.ry * .3, o.ry, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5)); if (front && o.lit > 0) { g.save(); g.globalAlpha = o.lit; line(g, '#fff6cf', 5, () => g.ellipse(o.x, o.y, o.ry * .3, o.ry, 0, 0, TAU)); g.restore(); } }
  function bell(g, o) {
    g.save(); g.translate(o.x, o.top); line(g, '#a9825a', 3, () => { g.moveTo(0, -60); g.lineTo(0, 4); }); g.rotate(Math.sin(o.t * 11) * o.sway * .5); const r = o.r; g.save(); g.translate(0, r * .72); const art = Pics.draw(g, 'bell', r * 2.7); g.restore(); if (art) return g.restore();
    g.beginPath(); g.moveTo(-r * .32, r * .12); g.bezierCurveTo(-r * .78, r * .2, -r * .62, r * 1.05, -r, r * 1.42); g.lineTo(r, r * 1.42); g.bezierCurveTo(r * .62, r * 1.05, r * .78, r * .2, r * .32, r * .12); g.closePath(); g.fillStyle = '#efbf55'; g.fill(); g.lineWidth = px() ? 4 : 2.2; g.strokeStyle = px() ? '#22303f' : '#7b5a22'; g.stroke();
    g.fillStyle = '#c98f2f'; g.beginPath(); g.arc(Math.sin(o.t * 11 - 1) * o.sway * r * .5, r * 1.52, r * .24, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-r * .42, r * .5, r * .14, r * .6); g.restore();
  }
  function pearl(g, x, y, r, now, done) { g.save(); g.globalAlpha = now ? 1 : done ? .2 : .6; g.save(); g.translate(x, y); const art = Pics.draw(g, 'pearl', r * 2.4); g.restore(); if (!art) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = now ? '#ffdf7a' : '#fff6da'; g.fill(); g.lineWidth = px() ? 4 : 2; g.strokeStyle = px() ? '#22303f' : 'rgba(110,80,30,.7)'; g.stroke(); } if (now) { g.globalAlpha = .35 + .25 * Math.sin(stage.t * 6); g.beginPath(); g.arc(x, y, r * 1.7, 0, TAU); g.lineWidth = 3; g.strokeStyle = '#ffdf7a'; g.stroke(); } g.restore(); }

  // 공연에 나오는 것 하나. update가 해냈으면 1, 아주 잘했으면 2를 돌려준다. n: 지금까지 해낸 수(뒤로 갈수록 고리가 오르내린다)
  function make(id, n, k, HD = 0) {
    const W = stage.W, H = stage.H, me = stage.me, m = stage.mouth(), top = 122, low = H - 74 * k, far = () => { let x, i = 0; const B = Fit.wide ? Math.min(W, 620 * k) : W; do x = (W - B) / 2 + B * (.2 + Math.random() * .6); while (Math.abs(x - m[0]) < B * .3 && ++i < 20); return x; };
    if (id === 'spin') {                                          // 구슬 줄: 입 가까이에서 시작해 둥글게 돈다
      const N = 5, R = Math.min(W * .24, (low - top) * .42), cx = Math.max(R + 34 * k, Math.min(W - R - 34 * k, m[0] + (m[0] < W / 2 ? 1 : -1) * R)), cy = Math.max(top + R, Math.min(low - R, m[1])), dir = Math.random() < .5 ? 1 : -1, a0 = Math.atan2(m[1] - cy, m[0] - cx), P = Array.from({ length: N }, (_, i) => { const a = a0 + dir * (i + 1) / N * TAU * .86; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; }); let i = 0, t = 0;
      return { id, at: () => P[Math.min(i, N - 1)], update(dt) { t += dt; const o = stage.mouth(); while (i < N && Math.hypot(P[i][0] - o[0], P[i][1] - o[1]) < 42 * k) { Sound.glow ? Sound.glow(i + 2) : Sound.pop(); stage.splash(P[i][0], P[i][1], 5, 'rgba(255,223,122,.9)'); i++; } return i < N ? 0 : t < 1.7 ? 2 : 1; }, draw: g => P.forEach((p, j) => j >= i && pearl(g, p[0], p[1], 11 * k, j === i, false)) };
    }
    if (id === 'hoop') {
      const o = { x: far(), y: top + (low - top) * (.2 + Math.random() * .6), ry: 58 * (1 - .4 * HD) * k, lit: 0 }, y0 = o.y, sway = n < 6 && !HD ? 0 : Math.min(46 + 30 * HD, 16 + n + 50 * HD) * k; let last = null, t = 0;
      return { id, hoop: o, at: () => [o.x + (stage.mouth()[0] < o.x ? 1 : -1) * 34 * k, o.y], update(dt) { t += dt; o.y = Math.max(top + o.ry * .5, Math.min(low, y0 + Math.sin(t * 2) * sway)); const p = stage.mouth(), side = Math.sign(p[0] - o.x) || 1, was = last; last = side; if (was == null || side === was) return 0; const d = Math.abs(p[1] - o.y); if (d > o.ry * .95) return 0; o.lit = 1; return d < o.ry * .34 ? 2 : 1; }, draw: (g, dt) => { o.lit = Math.max(0, o.lit - dt * 2); hoop(g, o, true); } };
    }
    const o = { x: far(), top: 100, r: 25 * k, t: 0, sway: 0 };
    return { id, bell: o, at: () => [o.x, o.top + o.r], update() { const p = stage.mouth(); if (Math.hypot(p[0] - o.x, p[1] - o.top - o.r * 1.3) > 42 * k) return 0; const hard = me.vy < -230 * k; o.sway = 1; me.vy = 190 * k; Sound.bell ? Sound.bell() : Sound.lantern(); return hard ? 2 : 1; }, draw: (g, dt) => { o.t += dt; o.sway *= Math.exp(-1.6 * dt); bell(g, o); } };
  }

  // 공연: 고리, 구슬, 종이 쉬지 않고 이어진다. 끊기지 않고 이으면 점수가 불어나고 조금씩 빨라진다. 하는 동안 재주가 저절로 는다
  function perform(f, first) {
    if (Play.tired(f)) return; Home.arena(f, .4); if (Sound.glow) Sound.ambient('play'); Play.scene(Play.round('trick')); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 560), did = { spin: 0, hoop: 0, bell: 0 }, mode = Play.mode(), STAR = MARK[mode], LV = Play.level('trick', mode), HD = Play.hard(LV), TM = Math.round(TIME * (1 - .6 * HD)), was0 = Play.best('trick', mode); let hearts = 3, idle = 0, left = TM, score = 0, chain = 0, hold = 0, n = 0, bag = [], act = null, old = null, begun = false, over = false, glow = 0, peak = 1;
    const clean = () => { stage.on = {}; stage.goal = null; stage.boost = 1; stage.brisk = 0; wipe(); }, mult = () => Math.min(5, 1 + (chain / 4 | 0)), keep = () => (3.6 - mult() * .3) * (1 - .4 * HD) * (mode === 'r' ? Math.max(.6, 1 - n * .008) : 1);
    const next = id => { if (!id) { if (!bag.length) { bag = ['hoop', 'spin', 'bell'].sort(() => Math.random() - .5); if (act && bag[0] === act.id) bag.reverse(); } id = bag.shift(); } act = make(id, n, k, HD); };
    // 이번 판으로 늘 연습. 하는 동안 보이는 것과 끝나고 주는 것이 같은 식을 쓴다
    const gains = () => LIST.map(t => { const r = f.trk && f.trk[t.id] || [0, 0]; if (r[0] >= FULL || r[1] === S().day) return null; const old = r[0] >= NEED, to = Math.min(FULL, r[0] + (t.like.includes(f.temper) || old && score >= STAR[LV > 1 ? 0 : 1] ? 2 : 1)); return { t, n: did[t.id], add: to - r[0], to, coin: !old && to >= NEED ? PRIZE : 0 }; }).filter(Boolean);
    const tell = () => { const A = gains(), D = A.filter(a => a.n > 1), c = D.reduce((s, a) => s + a.coin, 0), n = A.filter(a => a.n < 2).sort((a, b) => b.n - a.n)[0]; h.gain.now(D.length ? [['show', '연습 +' + D.reduce((s, a) => s + a.add, 0)], ...(c ? [['coin', c]] : [])] : score ? Play.pity() : [], n ? { next: ['show', '+' + n.add], left: `${SAY[n.t.id]} ${2 - n.n}번`, part: n.n / 2 } : {}); }, SAY = { spin: '구슬', hoop: '고리', bell: '종' };
    const h = Play.hud(() => { if (over) return; if (!score) { over = true; clean(); Home.enter(); return; } finish(); }, null, was0 && was0.best, { lv: LV, marks: STAR, ...(mode === 'r' ? { lives: 3 } : { clock: TM }), gain: { own: 1 } }); Play.tip('tricks', '베타를 끌어 고리와 구슬을 지나가요', 'drag'); stage.brisk = 1; next(first || 'hoop');
    stage.on = { idle: false, tap: () => false, get act() { return act; },
      tick: dt => {
        if (over) return; if (stage.goal || stage.me.dash) begun = true; if (begun) { if (mode === 't') left -= dt; hold -= dt; } if (hold <= 0) { const broke = chain > 0; chain = 0; if (mode === 'r' && begun && (broke || (idle += dt) > 5)) { idle = 0; h.lives(--hearts); Sound.no(); Sound.buzz(50); Juice.shake(.4); if (hearts <= 0) return finish(); } } glow = Math.max(0, glow - dt * 2); stage.boost = 1 + (mult() - 1) * .06 + .12 * Contest.trust(f); if (old && (old.t -= dt * 2.5) <= 0) old = null;
        const g = act.hoop || old && old.hoop || backC ? behind() : null; if (g) { if (old && old.hoop) { g.globalAlpha = old.t; hoop(g, old.hoop, false); g.globalAlpha = 1; } if (act.hoop) hoop(g, act.hoop, false); }
        const ok = begun && act.update(dt); if (ok) {
          const was = mult(), at = act.at(); did[act.id]++; n++; chain++; idle = 0; hold = keep(); const up = mult() > was, v = (ok > 1 ? 15 : 10) * mult(); score += v; glow = ok > 1 ? 1 : .5; Juice.hit(at[0], at[1], ok > 1 ? 3 : 1); if (ok > 1) { Juice.stop(40); Juice.shake(.25); Sound.snap(Math.min(9, chain - 1)); } else Sound.bite(Math.min(9, chain)); Sound.buzz(ok > 1 ? 24 : 12); if (up) { Sound.good(); Sound.heat(mult() / 6); Juice.cheer(mult() - 2); if (mult() > peak) { peak = mult(); left = Math.min(TM, left + 2); } }
          Juice.say(ok > 1 ? `멋지게! +${v}` : '+' + v, at[0], at[1] - 30 * k, { z: ok > 1 ? 1.2 : 1, c: ok > 1 ? '#ffe48a' : '#fff' }); old = act; old.t = 1; next(); }
        h.set(score, mode === 'r' ? null : left / TM); tell(); if (left <= 0) finish();
      },
      draw: (g, dt) => {
        g.save(); if (old) { g.globalAlpha = Math.max(0, old.t); old.draw(g, dt); g.globalAlpha = 1; } act.draw(g, dt); const at = act.at(), m = stage.me;
        if (act.id !== 'spin') { g.globalAlpha = .4 + .3 * Math.sin(stage.t * 7); g.lineWidth = 3 * k; g.strokeStyle = '#ffe48a'; g.beginPath(); act.hoop ? g.ellipse(act.hoop.x, act.hoop.y, act.hoop.ry * .5, act.hoop.ry * 1.18, 0, 0, TAU) : g.arc(at[0], at[1], 42 * k, 0, TAU); g.stroke(); g.globalAlpha = 1; }
        g.textAlign = 'center'; if (chain > 1) { const y = Math.max(108 * k, m.y - 58 * k); g.lineCap = 'round'; g.lineWidth = 5 * k; g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(m.x, y, 13 * k, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, Math.min(1, hold / keep()))); g.stroke(); g.font = `700 ${14 * k}px ${Juice.face()}`; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(28,58,68,.8)'; g.lineWidth = 3; if (mult() > 1) { g.strokeText(mult() + '배', m.x, y + 5 * k); g.fillText(mult() + '배', m.x, y + 5 * k); } }
        g.restore();
      } };
    function finish() { if (over) return; over = true; const good = score > ((was0 || {}).best || 1e9), done = left <= 0 || hearts <= 0; Juice.end(done ? good ? '새 기록!' : '끝!' : '', leave, { time: done ? 1 : .05, good: good && done }); }
    function leave() {
      clean(); const s = S(), star = score >= STAR[1] ? 3 : score >= STAR[0] ? 2 : 1, top = Play.keep('trick', mode, score, star), high = Play.best('trick', mode).best, fresh = [], was = sum(f), was1 = LIST.map(t => point(f, t.id));
      const got = gains().filter(a => a.n > 1); f.trk = f.trk || {}; for (const a of got) { f.trk[a.t.id] = [a.to, s.day]; if (a.coin) { fresh.push(a.t.id); s.coin += PRIZE; } }
      Core.love(f, 1); Play.pay('trick', star, f); Core.save(); Home.enter(); const up = LIST.filter((t, i) => point(f, t.id) > was1[i]).map(t => t.id), pts = best(f) * Contest.TRICK; if (up.length) setTimeout(() => Sound.learn(), 500);
      const p = Play.result({ name: '재주 부리기', lv: LV, f, pic: row(f, up, t => { p.close(); show(f, t); }), star, big: score + '점', best: top, top: high, goal: [score, STAR, '점', high], coin: fresh.length * PRIZE, paid: got.length, spent: spent(f) && 'all', line: f.family ? null : el('div', { class: 'pgain' }, el('div', { class: 'row' }, el('span', { class: 'pgot1' }, pict('show'), el('b', {}, pts ? `베타 쇼에서 +${pts}점` : '재주를 익히면 베타 쇼에서 점수를 더 받아요'))), el('small', {}, got.length ? `연습 +${got.reduce((s, a) => s + a.add, 0)}` : sum(f) >= 9 ? '세 가지 모두 최고예요' : spent(f) ? '날마다 연습하면 늘어요' : '고리, 구슬, 종을 두 번씩 지나면 늘어요')), again: () => perform(f) });
    }
  }
  // 재주 셋이 얼마나 늘었는지. 익힌 것은 누르면 어항에서 보여 준다
  function row(f, fresh, see) {
    return el('div', { class: 'tiles c3 tricks', style: 'background:var(--paper)' }, LIST.map(t => { const n = at(f, t.id), ok = n >= NEED, z = point(f, t.id), b = Easy.tile(art(f, t.id), t.name, () => ok ? see(t) : Sound.tap(), { full: `${t.name}. ${ok ? `별 ${z}개. 누르면 보여 줘요` : `${n} / ${NEED}`}` }); b.append(el('span', { class: 'row' }, ok ? Easy.pips(z, 3, 'star') : el('small', { class: 'muted' }, `연습 ${n}/${NEED}`))); if (fresh.includes(t.id)) b.classList.add('pop'); return b; }));
  }
  // 재주 그림: 베타와 구슬 길, 고리, 종
  function art(f, id) {
    const W = 200, H = 150, c = el('canvas', { width: W, height: H }), g = c.getContext('2d'), fish = (x, y, w, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(View.snap(f, 180, 135), -w / 2, -w * .375, w, w * .75); g.restore(); }; g.imageSmoothingEnabled = !px();
    if (id === 'spin') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; pearl(g, W / 2 + Math.cos(a) * 80, H / 2 + Math.sin(a) * 58, 8, false, false); } fish(W / 2, H / 2, 112, -.2); }
    if (id === 'hoop') { const o = { x: W / 2 + 14, y: H / 2, ry: 58, lit: 0 }; hoop(g, o, false); fish(W / 2, H / 2, 128); hoop(g, o, true); }
    if (id === 'bell') { fish(W / 2 - 14, H * .68, 118, -.5); bell(g, { x: W / 2 + 34, top: 8, r: 24, t: .1, sway: .8 }); }
    return el('div', { class: 'tank trickart' }, c);
  }
  const open = () => perform(Home.cur()), lesson = (f, t) => perform(f, t && t.id);
  // 어항에서 쓰다듬으면 가끔 익힌 재주를 보여 준다
  // opt.stage: 쇼 무대에서 보여 줄 때. 끝나면 opt.done을 부른다
  function show(f, want, opt = {}) {
    const L = known(f); if (!L.length || (!want && Math.random() > .4) || stage.goal || stage.me.dash || S().slot === 3 && !want) return false; const at0 = opt.at || (opt.stage ? 'show' : 'tank'); const t = want || L[Math.random() * L.length | 0], keep = stage.on, W = stage.w, H = stage.h; let e = 0, o = null, rung = false;
    if (t.id === 'hoop') o = { x: W / 2, y: H * .45, ry: Math.min(W * .2, H * .3), lit: 0 }; if (t.id === 'bell') o = { x: W / 2, top: opt.stage ? H * .14 : Math.max(H * .2, 136), r: 24 * Math.min(1, H / 300) * W / 390, t: 0, sway: 0 }; const dir = stage.me.x < W / 2 ? 1 : -1;
    const stop = () => { if (stage.on.trick !== keep) return; stage.on = keep; stage.goal = null; wipe(); }, mine = stage.on = { ...keep, trick: keep,
      tick: dt => {
        if (stage.f !== f || window.place !== at0 || stage.down && !opt.stage) return stop(); e += dt; const T = t.id === 'spin' ? 2.6 : 2.4;
        if (t.id === 'spin') { const a = Math.PI * (dir > 0 ? 1 : 0) + dir * e / T * TAU; stage.goal = [W / 2 + Math.cos(a) * W * .22, H * .45 + Math.sin(a) * Math.min(W * .2, H * .3)]; }
        if (t.id === 'hoop') { hoop(behind(), o, false); stage.goal = [W / 2 + dir * W * (e < .5 ? -.34 : .4), H * .45]; if (!rung && e > .5 && (stage.mouth()[0] - o.x) * dir > 0) { rung = true; o.lit = 1; Sound.good(); } }
        if (t.id === 'bell') { stage.goal = [o.x, e < .9 ? H * .5 : e < 1.7 ? o.top + o.r : H * .5]; if (!rung && stage.mouth()[1] < o.top + o.r * 2.6 && e > .9) { rung = true; o.sway = 1; Sound.lantern(); } }
        if (e > T) { stop(); if (opt.done) return opt.done(); toast(`${josa(nameOfFish(f), '이', '가')} ${t.show}`, 1800); }
      }, draw: (g, dt) => { if (stage.on !== mine) return; if (t.id === 'hoop') { o.lit = Math.max(0, o.lit - dt); hoop(g, o, true); } if (t.id === 'bell') { o.t += dt; o.sway *= Math.exp(-1.6 * dt); bell(g, o); } } }; return true;
  }
  const line1 = f => { const L = known(f); return L.length ? el('p', { class: 'muted' }, `익힌 재주: ${L.map(t => t.name).join(', ')}`) : null; };
  return { LIST, NEED, FULL, point, sum, spent, best, art, open, lesson, show, known, knows, of, wipe, card: line1 };
})();
