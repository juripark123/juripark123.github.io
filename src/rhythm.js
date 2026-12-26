// 리듬 헤엄. 게임 음악의 가락이 방울이 되어 흘러온다. 입에 닿는 순간 톡 치면 그 음이 울린다. 놓쳐도 음악은 이어진다
// S.rhythm = { 곡: { best: 점수(0~100), star } }
const Rhythm = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', rec = () => S().rhythm = S().rhythm || {};
  const LIST = [
    { id: 'tank', name: '우리 집 오르골', text: '느긋한 가락이에요. 처음이면 여기부터', gap: .8, part: [[0, 8], [8, 16], [4, 12]] },
    { id: 'village', name: '마을 왈츠', text: '하나 둘 셋, 하나 둘 셋', gap: .55, part: [[0, 16]] },
    { id: 'festival', name: '등불 축제의 밤', text: '북소리에 맞춰 신나게', gap: .62, part: [[0, 11], [5, 16]] }];
  const PERFECT = .13, GOOD = .27, can = i => !i || !!rec()[LIST[i - 1].id];
  function open() {
    const f = Home.cur(); if (Health.sick(f)) return toast('나을 때까지는 푹 쉬어요. 다른 베타와 놀아요');
    if (!can(1)) return play(f, LIST[0]);
    const p = sheet('리듬 헤엄', el('div', { class: 'choices' }, LIST.map((c, i) => { const r = rec()[c.id]; return el('button', { class: 'choice', disabled: can(i) ? null : '', onclick: () => { Sound.tap(); p.close(); play(f, c); } }, el('b', {}, c.name), el('small', {}, r ? Play.stars(r.star) : can(i) ? '새 곡' : '')); })));
  }
  function play(f, c) {
    Home.arena(f, .4); const no = Play.round('rhythm'), was = rec()[c.id], rate = 1.12 + (was && was.lv || 0) * .07, nth = was && was.n || 0, [from, to] = c.part[nth % c.part.length]; Play.scene(no); const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 600), T = Sound.track(c.id, c.gap * (nth >= c.part.length && was.lv > 0 ? .5 : 1), { from, to, rate, fill: 1.25 }), N = T.notes, lo = Math.min(...N.map(n => n.f)), hi = Math.max(...N.map(n => n.f)), top = Math.max(150, H * .24), low = H * .7, X = W * .42, speed = W * .34, bits = Array.from({ length: 16 }, () => ({ x: Math.random() * W, y: H * (.15 + Math.random() * .7), v: .3 + Math.random() * .7 }));
    for (const n of N) { n.y = low - (low - top) * Math.log(n.f / lo) / Math.log(hi / lo || 2); n.r = (n.d >= 3 ? 19 : 15) * k; } let score = 0, run = 0, most = 0, over = false, glow = 0, thud = 0, beat = -1, perfect = 0, t = -9; stage.me.x = X - 60 * k; stage.me.face = 1;
    const quit = () => { if (over) return; over = true; T.stop(); stage.on = {}; stage.goal = null; Home.enter(); }, hud = Play.hud(quit, null, was && was.best + '점', { fill: 0 }), say = () => hud.set(run, 1 - Math.max(0, t) / T.len); Play.tip('rhythm', '방울이 입에 닿을 때 톡 눌러요', 'tap');
    const word = (s, n, col, z = 1) => Juice.say(s, X, n.y - 38 * k, { c: col, z, t: .5 });
    function tap() {
      if (over) return true; const n = N.filter(n => !n.done && Math.abs(n.at - t) < GOOD).sort((a, b) => Math.abs(a.at - t) - Math.abs(b.at - t))[0]; if (!n) return true; const d = Math.abs(n.at - t), good = d < PERFECT;
      n.done = good ? 2 : 1; score += n.done; run++; most = Math.max(most, run); glow = 1; T.hit(n); Sound.buzz(good ? 14 : 7); thud = good ? 1 : .5; if (good) perfect++; Juice.ring(X, n.y, good ? 58 + Math.min(20, run) : 36, good ? '#ffe48a' : '#dff3f6', good ? 6 : 4); if (good) Juice.burst(X, n.y, 6 + Math.min(8, run >> 2), { v: 150, up: 10 }); word(good ? '딱!' : t < n.at ? '조금 빨라요' : '조금 늦어요', n, good ? '#ffe48a' : '#fff', good ? 1.1 : .85); if (run % 8 === 0) { Juice.say(`${run}번 이어서!`, W / 2, H * .3, { z: 1.6, c: '#ffe48a', t: 1, up: 14 }); Juice.party(); } say(); return true;
    }
    stage.on = { idle: false, notes: N, tap: () => true, down: tap, get time() { return t; },
      tick: dt => {
        if (over) return; t = T.now(dt); glow = Math.max(0, glow - dt * 3); thud = Math.max(0, thud - dt * 4); if (t >= 0) { const q = t / (T.step * 2) | 0; if (q !== beat) { beat = q; if (!thud) thud = .3; } } for (const b of bits) { b.x -= speed * .5 * b.v * dt; if (b.x < -9) { b.x = W + 9; b.y = H * (.15 + Math.random() * .7); } }
        for (const n of N) if (!n.done && t - n.at > GOOD) { n.done = -1; if (run > 3) word('앗', n, '#ffc0ae'); run = 0; } const n = N.find(n => !n.done), m = stage.me, y = n && n.at - t < 1.6 ? n.y : H * .5; m.face = 1; stage.goal = [X, y]; say(); if (t > Math.min(T.len, N[N.length - 1].at + 1) + .4) finish();
      },
      draw: (g, dt) => {
        const P = px(); g.save(); if (thud) { const q = g.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .66); q.addColorStop(0, 'rgba(255,226,140,0)'); q.addColorStop(1, `rgba(255,226,140,${thud * (.12 + Math.min(.25, run * .01))})`); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.fillStyle = 'rgba(255,255,255,.35)'; for (const b of bits) P ? g.fillRect(b.x, b.y, 12 * b.v, 3) : g.fillRect(b.x, b.y, 20 * b.v, 1.5);
        const n0 = N.find(n => !n.done), y0 = stage.mouth()[1]; if (n0) { g.lineWidth = P ? 4 : 3; g.strokeStyle = P ? '#ffe48a' : `rgba(222,160,50,${.65 + glow * .35})`; g.beginPath(); g.arc(X, y0, (22 + glow * 9) * k, 0, TAU); g.stroke(); const q = (n0.at - t) / .9; if (q > 0 && q < 1) { g.globalAlpha = .75 * (1 - q); g.lineWidth = P ? 4 : 2.5; g.beginPath(); g.arc(X, n0.y, (22 + q * 34) * k, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
        for (const n of N) { const x = X + (n.at - t) * speed; if (n.done > 0 || x > W + 40 || x < -40) continue; const r = n.r, near = Math.abs(n.at - t) < PERFECT; g.globalAlpha = n.done ? .35 : 1; if (n.d >= 3) { g.fillStyle = P ? 'rgba(255,226,140,.45)' : 'rgba(255,236,180,.4)'; g.fillRect(x, n.y - 4 * k, Math.min(n.d, 6) * T.step * speed * .7, 8 * k); }
          if (near) { g.lineWidth = 5; g.strokeStyle = '#ffe48a'; g.beginPath(); g.arc(x, n.y, r + 3, 0, TAU); g.stroke(); } if (Pics.fit(g, 'note1', x, n.y, r * 2.15, r * 2.15)) continue;
          g.beginPath(); g.arc(x, n.y, r, 0, TAU); if (P) g.fillStyle = near ? '#ffe48a' : '#cdeff4'; else { const q = g.createRadialGradient(x - r * .3, n.y - r * .4, 1, x, n.y, r); q.addColorStop(0, '#fff'); q.addColorStop(1, near ? 'rgba(255,222,120,.9)' : 'rgba(176,222,236,.8)'); g.fillStyle = q; } g.fill(); g.lineWidth = P ? 3 : 1.5; g.strokeStyle = P ? '#22303f' : 'rgba(60,104,120,.8)'; g.stroke(); g.fillStyle = P ? '#22303f' : '#3d6473'; g.beginPath(); g.ellipse(x - 2.5 * k, n.y + 4 * k, 4 * k, 3 * k, -.4, 0, TAU); g.fill(); g.fillRect(x + .5 * k, n.y - 8 * k, 1.8 * k, 12 * k); }
        g.globalAlpha = 1;
        g.restore();
      } };
    function finish() { if (over) return; over = true; const hits = N.filter(n => n.done > 0).length, all = hits === N.length; Juice.end(all && perfect === N.length ? '모두 딱!' : all ? '하나도 안 놓쳤어요!' : '끝!', leave, { time: 1.15, good: all }); }
    function leave() {
      T.stop(); stage.on = {}; stage.goal = null; const s = S(), pts = Math.round(score / N.length * 50), star = pts >= 85 ? 3 : pts >= 55 ? 2 : 1, old = rec()[c.id], i = LIST.indexOf(c); rec()[c.id] = { n: nth + 1, lv: Math.max(-2, Math.min(4, (old && old.lv || 0) + (pts >= 85 ? 1 : pts < 55 ? -1 : 0))), best: Math.max(pts, old ? old.best : 0), star: Math.max(star, old ? old.star : 0) }; Core.love(f, 1); const coin = Play.pay('rhythm', star); Core.save(); Home.enter();
      Play.result({ name: c.name, f, star, big: pts + '점', best: old && pts > old.best, top: rec()[c.id].best + '점', coin, goal: [pts, [55, 85], '점', rec()[c.id].best], line: !old && LIST[i + 1] ? el('p', { style: 'text-align:center' }, `새 곡: ${LIST[i + 1].name}`) : null, again: () => play(f, c) });
    }
  }
  return { open, play, LIST };
})();
