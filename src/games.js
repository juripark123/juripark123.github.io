// 치어 그리기와 화면 돌리기. 놀이는 arcade.js
const Games = (() => {
  const css = (c, a = 1) => `rgba(${c.map(x => Math.round(x * 255)).join()},${a})`;
  function drawFry(g, x, y, s, a, t, col, px) {                    // 치어 한 마리. s는 몸길이
    { g.save(); g.translate(x, y); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); const ok = Pics.wave(g, s > 40 ? 'fry' : 'larva', s, t, .09); g.restore(); if (ok) return; }
    g.save(); g.translate(x, y); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); const w = Math.sin(t) * .35; g.fillStyle = col; g.strokeStyle = px ? '#24323e' : 'rgba(50,60,60,.55)'; g.lineWidth = px ? 2 : .9;
    g.beginPath(); g.moveTo(s * .5, 0); g.quadraticCurveTo(s * .3, -s * .2, 0, -s * .14); g.quadraticCurveTo(-s * .25, -s * .05, -s * .42, w * s * .22); g.lineTo(-s * .72, w * s * .5 - s * .13); g.lineTo(-s * .7, w * s * .5 + s * .13); g.lineTo(-s * .42, w * s * .22 + s * .03); g.quadraticCurveTo(-s * .2, s * .1, 0, s * .15); g.quadraticCurveTo(s * .3, s * .19, s * .5, 0); g.fill(); g.stroke();
    g.fillStyle = '#1c2026'; g.beginPath(); g.arc(s * .3, -s * .035, s * .075, 0, 7); g.fill(); g.restore();
  }
  const pale = (f, k) => css(mix3(View.lookOf(f, 2).pig, [.93, .87, .76], k));
  function fryPic(f) { const c = el('canvas', { width: 110, height: 84, class: 'pic', style: 'width:100%' }); drawFry(c.getContext('2d'), 58, 42, 52, 0, .8, pale(f, .65), View.style === 'px'); return c; }
  // 화면에 붙어 있는 동안만 움직인다
  let beat = 1 / 60;                                               // 요즘 한 장에 걸리는 시간. 1초에 40장보다 느리면 slow
  function run(c, f) { let last = 0; const go = ms => { if (!c.isConnected) return; const dt = Math.min(.05, (ms - last) / 1000 || 0); if (last && ms > last) beat += (dt - beat) * .03; last = ms; f(dt, ms / 1000); requestAnimationFrame(go); }; requestAnimationFrame(go); }
  function fry(c, kids, st) {
    const g = c.getContext('2d'), W = c.width, H = c.height, px = View.style === 'px'; const P = kids.map((k, i) => ({ k, x: W * (.15 + Math.random() * .7), y: H * (.3 + Math.random() * .55), a: Math.random() * 6, v: 14 + Math.random() * 16, t: i, p: st === 2 ? View.snap(k, 92, 70, { stage: 2 }) : null, dir: 1 }));
    run(c, (dt, t) => {
      g.clearRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const a = W * .3 + (i % 9) * 15 + (i % 2) * 6, b = 12 + (i / 9 | 0) * 11 + Math.sin(t + i) * 1.2; bubble(g, a, b, 6.5, px); if (st === 0 && i < 8) { g.fillStyle = '#5a463c'; g.beginPath(); g.arc(W * .3 + i * 17 + 5, 20 + (i % 3) * 9 + Math.sin(t + i) * 1.2, 2.6, 0, 7); g.fill(); } } if (st === 0) return;
      for (const p of P) { p.a += (Math.random() - .5) * dt * 7; p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * .5 * dt; if (p.x < 40 || p.x > W - 40) { p.a = Math.PI - p.a; p.x = Math.max(40, Math.min(W - 40, p.x)); } if (p.y < 50 || p.y > H - 26) { p.a = -p.a; p.y = Math.max(50, Math.min(H - 26, p.y)); } p.t += dt * 13;
        if (p.p) { g.save(); g.imageSmoothingEnabled = !px; g.translate(p.x, p.y); const want = Math.cos(p.a) < 0 ? -1 : 1; p.dir = want; g.scale(p.dir, 1); g.drawImage(p.p, -32, -24, 64, 49); g.restore(); } else drawFry(g, p.x, p.y, 20, p.a, p.t, pale(p.k, .75), px); }
    });
  }
  return { front: null, get slow() { return beat > 1 / 40; }, get busy() { return !!this.front && this.front.isConnected; }, fry, fryPic, run, drawFry };
})();
