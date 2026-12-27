// 아빠 베타 돕기. 거품집에서 떨어지는 알을 입으로 받아 다시 올린다. 진짜 수컷 베타도 떨어지는 알을 입으로 물어 거품집에 넣는다(UF/IFAS FA212).
const NestGame = (() => {
  const S = () => Core.S, ALL = 14, GOOD = 10, MOUTH = 3;
  const dadOf = n => n && [n.a, n.b].map(Core.byId).find(f => f && f.sex === 'm' && S().fish.includes(f));
  const fits = n => { const d = dadOf(n); return !!(n && n.step < 1 && !Genes.mouthy(d) && d && !n.helped && !Health.sick(d)); }, brood = () => Core.broodsNow().find(fits);   // 치어장이 여럿이면 알이 있는 떼
  const can = n => n ? fits(n) : !!brood();
  function play(which) {
    const n = which && fits(which) ? which : brood(), f = dadOf(n); if (!n) return; Home.arena(f, .42);
    const W = stage.W, H = stage.H, k = Fit.wide ? Math.min(W / 390, H / 640) : W / 390, px = View.style === 'px', top = 96, NW = Fit.wide ? 170 * k : W * .36, low = top + 50 * k, eggs = [], foam = []; let safe = 0, born = 0, wait = .8, over = false, left = 26, glow = 0;
    for (let i = 0; i < 150; i++) { const a = Math.random() * Math.PI, q = Math.sqrt(Math.random()); foam.push([W / 2 + Math.cos(a) * q * NW, top + Math.sin(a) * q * 34 * k, (4.5 + Math.random() * 4.5) * k]); }
    const slots = foam.filter(p => p[1] > top + 6).slice(0, ALL);
    const quit = () => { if (over) return; over = true; stage.on = {}; stage.goal = null; Home.enter(); Nursery.open(n); };
    const tell = () => hud.set(safe, left / 26);
    const hud = Play.hud(quit, null, null, { gain: { unit: '개' } }); hud.gain.steps([{ at: GOOD, n: '1칸', ic: 'fry' }]); Play.hand('drag', '떨어지는 알을 물어 거품집에 올려요');
    function egg(g, x, y, r) { g.save(); g.translate(x, y); const art = Pics.draw(g, 'egg', r * 2.5); g.restore(); if (art) return; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fbf1d8'; g.fill(); g.lineWidth = px ? 3 : 1.4; g.strokeStyle = px ? '#22303f' : '#78604a'; g.stroke(); g.beginPath(); g.arc(x + r * .2, y + r * .1, r * .35, 0, 7); g.fillStyle = 'rgba(70,52,40,.8)'; g.fill(); }
    stage.on = { idle: false, eggs, tap: () => false,
      tick: dt => {
        if (over) return; if (stage.goal || safe) left -= dt; glow = Math.max(0, glow - dt * 1.5); wait -= dt; const m = stage.mouth();
        if (born < ALL && wait <= 0) { born++; wait = .7 + Math.random() * .5; eggs.push({ x: W / 2 + (Math.random() - .5) * NW * 1.7, y: low, ph: Math.random() * 9, held: 0 }); }
        const held = eggs.filter(e => e.held);
        for (const e of eggs) { if (e.held) continue; e.y = Math.min(H * .88, e.y + 78 * k * dt); e.x += Math.sin(stage.t * 2 + e.ph) * 10 * dt; if (held.length < MOUTH && Math.hypot(e.x - m[0], e.y - m[1]) < 36 * k) { e.held = 1; held.push(e); Sound.bite(held.length); Sound.buzz(12); if (held.length === MOUTH) glow = 1; } }
        held.forEach((e, i) => { e.x = m[0] - stage.me.face * i * 9 * k; e.y = m[1] + (i % 2 ? 7 : 0) * k; });
        if (held.length && m[1] < low + 26 * k && Math.abs(m[0] - W / 2) < NW + 24 * k) { safe += held.length; for (const e of held) eggs.splice(eggs.indexOf(e), 1); glow = 1; Sound.pop(); Sound.good(); stage.splash(m[0], low, 8); }
        tell(); if (safe >= ALL || left <= 0) finish();
      },
      draw: g => { if (!safe && eggs.some(e => e.held)) { glow = Math.max(glow, .6 + .4 * Math.sin(stage.t * 5)); const m = stage.mouth(); g.save(); g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const q = (stage.t * .9 + i / 3) % 1, y = m[1] - 34 * k - q * Math.max(0, m[1] - low - 50 * k); g.globalAlpha = Math.sin(q * Math.PI); for (const [c, w] of [['#22303f', 9], ['#ffdf7a', 5]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(m[0] - 13 * k, y + 10 * k); g.lineTo(m[0], y - 3 * k); g.lineTo(m[0] + 13 * k, y + 10 * k); g.stroke(); } } g.restore(); }
        if (glow > 0) { g.save(); g.globalAlpha = glow * .5; g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(W / 2, top + 16 * k, NW * 1.1, 46 * k, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = px ? 'rgba(236,250,252,.5)' : 'rgba(255,255,255,.62)'; g.beginPath(); g.ellipse(W / 2, top + 2, NW * 1.04, 36 * k, 0, 0, Math.PI); g.fill(); g.lineWidth = 1; for (const b of foam) { g.save(); g.translate(b[0], b[1] + Math.sin(stage.t * 1.4 + b[0]) * 1.2); const art = Pics.draw(g, 'bubble', b[2] * 2.1); g.restore(); if (!art) bubble(g, b[0], b[1], b[2], px); } slots.slice(0, safe).forEach(p => egg(g, p[0], p[1], 5 * k)); for (const e of eggs) egg(g, e.x, e.y, 7 * k); } };
    function finish() {
      over = true; stage.on = {}; stage.goal = null; const ok = safe >= GOOD; if (ok) S().nestOk = 1; if (ok && !n.helped) { n.helped = 1; n.step = Math.max(n.step, 1); Core.love(f, 2); Core.save(); } Home.enter(); ok ? Sound.big() : Sound.good();
      sheet(ok ? '알을 모두 돌봤어요' : '아빠가 이어서 돌볼게요', [el('div', { class: 'tank pop' }, View.picture(f, 330, 220)), el('p', {}, ok ? `알 ${safe}개를 거품집에 올렸어요. 덕분에 새끼들이 한 칸 빨리 깨어났어요!` : `알 ${safe}개를 올렸어요. 남은 알은 아빠 베타가 물어다 올릴 테니 걱정 마세요. 한 번 더 도와줘도 돼요.`), el('p', { class: 'muted' }, '진짜 수컷 베타도 떨어지는 알을 입으로 받아 거품집에 도로 넣어요.')], { foot: [btn('치어장 보기', () => { sheets[sheets.length - 1].close(); Nursery.open(); }, 'wide')] });
    }
  }
  // 한 번 해낸 뒤로는 하지 않고 맡겨도 똑같이 깨어난다
  const trust = n => can(n) && !!S().nestOk, leave = which => { const n = which || brood(); if (!trust(n)) return; n.helped = 1; n.step = Math.max(n.step, 1); Core.save(); Sound.good(); };
  return { can, play, trust, leave };
})();
