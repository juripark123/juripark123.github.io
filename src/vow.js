// 교배의 두 장면. 투명한 컵 너머로 처음 만나고(meet), 거품집 아래에서 수컷이 몸을 휘어 암컷을 감싸면 알이 흩날린다(hug)
// 실제 베타도 암컷을 투명한 통에 담아 먼저 보여 주고, 수컷이 거품집을 지은 뒤 감싸 안아 알을 받는다(플로리다대 FA212, 번식 실험 안내서). 쫓거나 무는 모습은 넣지 않는다
// 교배는 이 장면보다 먼저 저장된다. 그래서 보다가 꺼도, 눌러서 넘겨도 잃는 것이 없다
const Vow = (() => {
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k;
  // 감싸 안은 수컷: 머리와 꼬리가 위로 모이는 둥근 몸. [그림의 가로, 휜 각]을 머리에서 꼬리 차례로 준다
  const CURL = [[500, 0], [330, .56], [150, 1.2], [-40, 1.75]], RAY = [.1, .05, 0, -.05, -.1, 10, 16, 22, -8, -12, -16, 18];
  const line = x => { if (x >= 500) return 0; for (let i = 1; i < CURL.length; i++) if (x >= CURL[i][0]) { const [a, p] = CURL[i - 1], [b, q] = CURL[i]; return mix(p, q, (a - x) / (a - b)); } return 1.75; }, curl = x => (line(x - 36) + line(x - 18) + line(x) + line(x + 18) + line(x + 36)) / 5;
  // stage.js가 그리기 직전에 부른다. 헤엄치던 결에 휘는 정도를 얹는다
  const flow = (b, k) => { if (!b || k < .002) return b; const calm = 1 - .55 * k, ray = new Float32Array(12); for (let i = 0; i < 12; i++) ray[i] = b.ray[i] * calm + RAY[i] * k; return { ...b, ray, bend: x => b.bend(x) * calm + curl(x) * k }; };
  // 장면 하나. part: 'meet' 컵 너머 첫 만남, 'hug' 감싸 안기, 'both' 둘을 이어서. quick이면 짧게
  function play(a, b, part, done, quick) {
    Home.arena(a, .4); const W = stage.W, H = stage.H, k = W / 390, px = View.style === 'px', top = 96, meet = part !== 'hug', hug = part !== 'meet', rate = quick ? 1.5 : 1, cx = W * .45, nx = W * .4, NW = W * .31;
    const m = stage.me, cup = { x: W * .74, y: top + 118 * k, w: 158 * k, h: 176 * k, a: 1 }, foam = [], eggs = [], hearts = [], MEET = meet ? 4.6 : 0, HUG = 4.6; let t = 0, over = false, puff = 0, hit = 0, last = 0;
    const base = H * .5, nestY = top + 40 * k; for (let i = 0; i < (Genes.mouthy(a) ? 0 : 110); i++) { const q = Math.sqrt(Math.random()), n = Math.random() * Math.PI; foam.push({ x: nx + Math.cos(n) * q * NW, y: top + Math.sin(n) * q * 40 * k, r: (4.5 + Math.random() * 4.5) * k, at: i / 110, s: meet ? 0 : 1 }); }
    const hugY = Math.min(H * .5, nestY + 210 * k); m.x = W * .26; m.y = meet ? base + 60 * k : hugY; m.face = 1; m.vx = m.vy = 0;
    const o = stage.other = { f: b, x: meet ? cup.x : W * .72, y: meet ? cup.y + 6 * k : hugY, vx: 0, vy: 0, face: -1, near: meet ? .5 : 1, flare: 0, full: .1, ph: 4, roll: 0 };
    const end = () => { if (over) return; over = true; clearTimeout(watch); stage.on = {}; stage.other = null; stage.flaring = 0; m.hug = 0; m.roll = 0; tags(1); stage.goal = null; done(); }, watch = setTimeout(end, (MEET + HUG) / rate * 1000 + 9000);   // 화면을 못 그리는 동안에도 다음으로 넘어간다
    const skip = () => { if (over || t < .35) return; if (meet && hug && t < MEET) { t = MEET; Sound.tap(); } else end(); };
    Home.work(meet ? '첫 만남' : '감싸 안기', end); const say = s => { const w = $('#work'); if (w && w.textContent !== s) Home.say(s); };
    const tags = a => stage.box.querySelectorAll('.who.live').forEach(e => { e.style.opacity = a >= 1 ? '' : a; });   // 감싸 안는 동안 이름표가 둘을 가리지 않게
    const love = n => { for (let i = 0; i < n; i++) hearts.push({ x: mix(m.x, o.x, Math.random()), y: Math.min(m.y, o.y) - 40 * k, v: 24 + Math.random() * 26, a: 1, s: .7 + Math.random() * .5, p: Math.random() * 6 }); };
    const to = (q, x, y, dt, r) => { const e = 1 - Math.exp(-dt * r); q.x += (x - q.x) * e; q.y += (y - q.y) * e; q.vx = q.vy = 0; };
    stage.on = { idle: false, down: () => { skip(); return true; }, tap: () => true,
      tick: dt => {
        if (over) return; dt *= rate; t += dt;
        if (t < MEET) {                                             // 컵 너머로 보고, 지느러미를 펴 보이고, 거품을 물어다 붙인다
          o.x = cup.x + Math.sin(t * 1.3) * 9 * k; o.y = cup.y + 8 * k + Math.sin(t * 1.9) * 4 * k; o.face = t > .5 && Math.sin(t * .9 + .6) < -.3 ? 1 : -1;
          if (t < 2.5) { to(m, cup.x - 172 * k + Math.sin(t * 2.6) * 12 * k, cup.y + 58 * k + Math.sin(t * 3.4) * 12 * k, dt, 2.6); m.face = 1; stage.flaring = t > .8 ? 1 : 0; if (t > 1.2 && last < 1) { last = 1; love(4); Sound.love(); Sound.buzz(12); } }
          else { stage.flaring = 0; to(m, W * .3 + Math.sin(t * 2.2) * 14 * k, top + 98 * k, dt, 3.2); m.face = t > 3 && t < 3.9 ? -1 : 1; const v = clamp((t - 2.8) / 1.5, 0, 1); for (const f of foam) if (f.at < v && !f.s) f.s = .01; puff -= dt; if (puff <= 0 && t > 2.8) { puff = .34; const p = stage.mouth(); stage.splash(p[0], p[1], 3); Sound.pop(); } }
        } else if (hug) {
          const u = t - MEET; if (meet && u < .2) say('감싸 안기'); for (const f of foam) if (!f.s) f.s = .01; cup.a = Math.max(0, cup.a - dt * 1.6); if (last < 2) { last = 2; if (meet) Sound.pop(); }
          const w = ease((u - .9) / .9) * (1 - ease((u - 3.5) / .7)), swayY = Math.sin(u * 2.1) * 4 * k; o.near += (1 - o.near) * (1 - Math.exp(-dt * 3)); o.face = u > .7 && u < 3.9 ? 1 : -1;
          to(o, cx + (u < .7 ? 78 : u < 3.6 ? 16 : 92) * k, hugY - 4 * k * w + swayY, dt, 3.4); o.roll = .1 * w; to(m, cx - (u < .8 ? 100 : 100 - 96 * w) * k, hugY + 34 * k * w + swayY, dt, 4); m.face = 1; m.hug = w; m.roll = .5 * w; tags(1 - clamp(w * 3, 0, 1)); stage.flaring = w * .6;
          if (w > .9 && hit < 1) { hit = 1; love(6); Sound.love(); Sound.good(); Sound.buzz(20); }
          if (u > 1.9 && u < 3.5 && Math.random() < dt * 17) eggs.push({ x: cx + (Math.random() - .5) * 70 * k, y: hugY + 58 * k, vx: (Math.random() - .5) * 46 * k, vy: (20 + Math.random() * 26) * k, p: Math.random() * 9, a: 0 });
        }
        for (const f of foam) if (f.s && f.s < 1) f.s = Math.min(1, f.s + dt * 4);
        for (const e of eggs) { e.x += (e.vx + Math.sin(t * 2 + e.p) * 9 * k) * dt; e.y += e.vy * dt; e.vx *= Math.exp(-dt * 1.2); e.a = Math.min(1, e.a + dt * 5); }
        if (t >= MEET + (hug ? HUG : 0)) end();
      },
      under: g => { if (meet && cup.a > 0) glass(g, 0); },
      draw: (g, dt) => {
        if (meet && cup.a > 0) glass(g, 1);
        g.lineWidth = 1; for (const f of foam) { if (!f.s) continue; const y = f.y + Math.sin(stage.t * 1.4 + f.x) * 1.2, r = f.r * f.s; g.save(); g.translate(f.x, y); const art = Pics.draw(g, 'bubble', r * 2.1); g.restore(); if (!art) bubble(g, f.x, y, r, px); }
        for (const e of eggs) { g.globalAlpha = e.a; g.save(); g.translate(e.x, e.y); const art = Pics.draw(g, 'egg', 10 * k); g.restore(); if (!art) { g.beginPath(); g.arc(e.x, e.y, 4 * k, 0, 7); g.fillStyle = '#fbf1d8'; g.fill(); } } g.globalAlpha = 1;
        for (const h of hearts) { h.y -= h.v * dt; h.x += Math.sin(stage.t * 3 + h.p) * 12 * dt; h.a -= dt * .6; if (h.a <= 0) continue; g.save(); g.globalAlpha = Math.min(1, h.a * 1.5); g.translate(h.x, h.y); g.scale(h.s * k, h.s * k); if (Pics.draw(g, 'heart2', 27)) { g.restore(); continue; } g.fillStyle = '#e0637a'; g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-16, -3, -8, -14, 0, -5); g.bezierCurveTo(8, -14, 16, -3, 0, 9); g.fill(); if (px) { g.lineWidth = 2; g.strokeStyle = '#22303f'; g.stroke(); } g.restore(); }
      } };
    // 물에 뜬 투명한 컵. 위가 조금 넓고, 안의 물은 바깥 물과 높이가 같다. front가 1이면 베타 앞의 유리빛
    function glass(g, front) {
      const x = cup.x + Math.sin(stage.t * .9) * 3 * k, y = cup.y - (1 - cup.a) * 46 * k, w = cup.w / 2, h = cup.h / 2, n = w * .84, r = 20 * k; g.save(); g.globalAlpha = cup.a; g.lineJoin = g.lineCap = 'round';
      const wall = () => { g.beginPath(); g.moveTo(x - w, y - h); g.lineTo(x - n, y + h - r); g.quadraticCurveTo(x - n, y + h, x - n + r, y + h); g.lineTo(x + n - r, y + h); g.quadraticCurveTo(x + n, y + h, x + n, y + h - r); g.lineTo(x + w, y - h); };
      const cupArt = Pics.art('cup2'); if (cupArt) { if (front) { const W = w * 2.12, H = W * cupArt.h / cupArt.w; g.drawImage(cupArt.im, cupArt.x, cupArt.y, cupArt.w, cupArt.h, x - W / 2, y + h * 1.02 - Math.min(H, h * 2.2), W, Math.min(H, h * 2.2)); } else { wall(); g.closePath(); g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); } g.restore(); return; }
      if (!front) { wall(); g.closePath(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); g.restore(); return; }
      wall(); if (px) { g.lineWidth = 6; g.strokeStyle = '#22303f'; g.stroke(); wall(); g.lineWidth = 3; g.strokeStyle = '#e8fbfd'; g.stroke(); } else { g.lineWidth = 5; g.strokeStyle = 'rgba(64,112,124,.35)'; g.stroke(); wall(); g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); }
      g.beginPath(); g.ellipse(x, y - h, w, 8 * k, 0, 0, TAU); g.lineWidth = px ? 3 : 2.4; g.strokeStyle = px ? '#22303f' : 'rgba(64,112,124,.45)'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
      g.beginPath(); g.moveTo(x - w * .72, y - h * .62); g.lineTo(x - w * .64, y + h * .35); g.lineWidth = 6 * k; g.strokeStyle = 'rgba(255,255,255,.5)'; g.stroke(); g.restore();
    }
  }
  // 교배 하나의 차례. dance: 구애 춤을 추는 함수가 있으면 두 장면 사이에 춘다. 여러 번 본 뒤에는 짧게
  const seen = () => (Core.S.broods || 0) > 3;
  return { play, flow, seen };
})();
