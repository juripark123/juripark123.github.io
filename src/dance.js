// 구애 춤. 짝이 헤엄쳐 간 자리로 따라가고, 마지막에 함께 지느러미를 편다. 건너뛰어도 교배는 똑같이 할 수 있다
const Dance = (() => {
  const TAU = Math.PI * 2, STEPS = 6; let spot = null;
  function play(a, b, done) {
    Home.arena(a, .4); const W = stage.W, H = stage.H, k = W / 390, px = View.style === 'px', cx = W / 2, cy = H * .5, rx = W * .22, ry = Math.min(H * .2, W * .42); let i = 0, ok = 0, left = 0, over = false, hearts = [], pose = 0, ready = .6;
    stage.me.x = W * .3; stage.other = { f: b, x: W * .72, y: cy, vx: 0, vy: 0, face: -1, near: 1, flare: 0, full: .2, ph: 4 };
    const way = [[-1, -1], [1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1.1], [0, 1.1]].sort(() => Math.random() - .5).slice(0, STEPS); let goal = null;
    const quit = () => { if (over) return; over = true; clean(); done(0); }, clean = () => { stage.on = {}; stage.other = null; stage.goal = null; stage.flaring = 0; };
    const pips = () => el('span', { class: 'dancehearts', role: 'img', 'aria-label': `하트 ${ok} / ${STEPS}` }, Array.from({ length: STEPS }, (_, j) => { const h = icon('heart'); if (j < ok) h.classList.add('on'); return h; }));
    const say = () => Home.say(pips()); Home.work(pips(), quit); Play.tip('dance', '베타를 끌어 짝을 따라가요', 'drag');
    const next = () => { const [x, y] = way[i]; goal = { x: cx + x * rx, y: cy + y * ry }; spot = [goal.x, goal.y]; left = 2.2; say(); };
    const love = n => { for (let j = 0; j < n; j++) hearts.push({ x: (stage.me.x + stage.other.x) / 2 + (Math.random() - .5) * 60 * k, y: Math.min(stage.me.y, stage.other.y) - 30 * k, v: 24 + Math.random() * 30, a: 1, s: .7 + Math.random() * .6, p: Math.random() * 6 }); };
    stage.on = { idle: false, tap: () => true,
      tick: dt => {
        if (over) return; const o = stage.other, m = stage.me; if (!o) return; if (ready > 0) { ready -= dt; if (ready <= 0) next(); }
        const tx = goal ? goal.x + (goal.x > cx ? -1 : 1) * 62 * k : W * .72, ty = goal ? goal.y : cy, dx = tx - o.x, dy = ty - o.y, L = Math.hypot(dx, dy) || 1, v = Math.min(430 * k, L * 6); o.vx += (dx / L * v - o.vx) * Math.min(1, dt * 9); o.vy += (dy / L * v - o.vy) * Math.min(1, dt * 9); o.x += o.vx * dt; o.y += o.vy * dt; if (Math.abs(o.vx) > 26 * k) o.face = Math.sign(o.vx); else o.face = m.x < o.x ? -1 : 1;
        if (pose) { pose -= dt; o.flare += (1 - o.flare) * dt * 4; stage.flaring = 1; if (Math.random() < dt * 9) love(1); if (pose <= 0) { over = true; clean(); done(ok); } return; }
        if (!goal) return; left -= dt; const p = stage.mouth(); const hit = Math.hypot(p[0] - goal.x, p[1] - goal.y) < 46 * k;
        if (hit || left <= 0) { if (hit) { ok++; love(3); Sound.love(); Sound.buzz(15); } else Sound.tap(); i++; if (i < STEPS) next(); else { goal = null; pose = Core.S.dance ? 1.2 : 2.2; stage.goal = null; say(); Sound.good(); } }
      },
      draw: (g, dt) => {
        if (goal) { const r = 27 * k, q = Math.max(0, left / 2.2); g.save(); g.beginPath(); g.arc(goal.x, goal.y, r, 0, TAU); g.fillStyle = 'rgba(255,236,190,.4)'; g.fill(); g.lineWidth = px ? 6 : 4.5; g.strokeStyle = px ? '#22303f' : 'rgba(90,60,30,.5)'; g.stroke(); g.lineWidth = px ? 3 : 3; g.strokeStyle = '#ffd966'; g.beginPath(); g.arc(goal.x, goal.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * q); g.stroke(); g.restore(); }
        for (const h of hearts) { h.y -= h.v * dt; h.x += Math.sin(stage.t * 3 + h.p) * 12 * dt; h.a -= dt * .6; if (h.a <= 0) continue; g.save(); g.globalAlpha = Math.min(1, h.a * 1.5); g.translate(h.x, h.y); g.scale(h.s * k, h.s * k); g.fillStyle = '#e0637a'; g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-16, -3, -8, -14, 0, -5); g.bezierCurveTo(8, -14, 16, -3, 0, 9); g.fill(); if (px) { g.lineWidth = 2; g.strokeStyle = '#22303f'; g.stroke(); } g.restore(); } hearts = hearts.filter(h => h.a > 0);
      } };
  }
  // 하트 넷부터 치어 떼가 커진다. 고를 수 있는 새끼 수와 유전은 그대로다
  const gain = ok => ok >= 6 ? 12 : ok >= 4 ? 8 : ok >= 2 ? 3 : 0;
  return { play, gain, STEPS, at: () => spot };
})();
