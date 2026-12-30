// 손맛. 놀이마다 함께 쓰는 반짝임, 퍼지는 고리, 튀어나오는 글자, 화면 떨림, 아주 짧은 멈춤, 끝나는 순간
// 좌표는 stage의 세상 좌표. 움직임을 줄이도록 해 둔 폰에서는 떨림과 멈춤이 없고, 느린 폰에서는 알갱이를 덜 뿌린다
const Juice = (() => {
  const TAU = Math.PI * 2, px = () => View.style === 'px', k = () => (stage.u || stage.w) / 390, GOLD = ['#ffe48a', '#ffd23e', '#fff6cf'], FEST = ['#ffd23e', '#ff9d7a', '#8fe0d4', '#c9b1f2', '#fff6cf'], MOST = 150;
  let bits = [], rings = [], words = [], quake = 0, still = 0, moved = false, font = '', fontOf = '';
  const clear = () => { bits = []; rings = []; words = []; quake = still = 0; calmDown(); }, calmDown = () => { if (moved) { stage.box.style.transform = ''; moved = false; } };
  // 별과 꽃가루. kind: star 네모별, dot 물방울 점, leaf 팔랑이는 꽃잎
  function burst(x, y, n = 10, { kind = 'star', col = GOLD, v = 190, up = 40, r = 7, life = .75, fall = 160 } = {}) {
    n = Math.round(n * (stage.calm ? .4 : Pace.k)); const c = Array.isArray(col) ? col : [col];
    for (let i = 0; i < n && bits.length < MOST; i++) { const a = i / n * TAU + Math.random() * .7, q = v * (.45 + Math.random() * .75) * k(); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up * k(), r: r * (.6 + Math.random() * .7) * k(), a: Math.random() * TAU, w: (Math.random() - .5) * 9, t: 1, d: life * (.7 + Math.random() * .5), fall: fall * k(), kind, c: c[Math.random() * c.length | 0] }); }
  }
  const ring = (x, y, r = 70, col = '#ffe48a', w = 6) => { if (rings.length < 10) rings.push({ x, y, r: r * k(), col, w: w * k(), t: 1 }); };
  // 톡 튀어나와 잠깐 머물다 떠오르는 글자. at: 'screen'이면 화면에 붙어 있다
  const say = (s, x, y, { z = 1, c = '#fff', t = .8, up = 40, at } = {}) => { if (words.length > 12) words.shift(); words.push({ s, x, y, z, c, t, d: t, up: up * k(), at, e: 0 }); };
  const shake = a => { if (!stage.calm) quake = Math.max(quake, Math.min(1, a)); }, stop = ms => { if (!stage.calm) still = Math.max(still, ms / 1000); };
  const cheer = n => say(['좋아요!', '멋져요!', '대단해요!', '완벽해요!'][Math.max(0, Math.min(3, n))], stage.w / 2, stage.h * .33, { z: 1.6 + n * .12, c: '#ffe48a', t: 1, up: 16, at: 'screen' });
  // 딱 맞은 순간 한 번에
  const hit = (x, y, n = 1) => { ring(x, y, 46 + n * 16); burst(x, y, 6 + n * 5, { v: 140 + n * 45 }); };
  const party = () => { for (let i = 0; i < 5; i++) burst(stage.cam[0] + stage.w * (.12 + i * .19), stage.cam[1] + stage.h * (.24 + (i % 2) * .12), 12, { kind: i % 2 ? 'star' : 'leaf', col: FEST, v: 230, up: 90, life: 1.3, r: 8 }); };
  // 멈춤: 화면의 시간만 잠깐 느려진다. 소리의 시간으로 도는 리듬 놀이는 쓰지 않는다
  const rate = dt => { if (still <= 0) return 1; still -= dt; return .08; };
  function star4(g, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * .36 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }
  function face() { const f = px() ? 'px' : 'wc'; if (f !== fontOf) { fontOf = f; font = getComputedStyle(document.querySelector('#app')).getPropertyValue('--title') || 'sans-serif'; } return font; }
  // 글자가 화면 밖으로 잘리지 않는 자리. 옆은 글자의 폭만큼, 위는 점수 줄 아래로 당긴다. 화면보다 넓은 글은 줄인다
  function inside(g, s, x, y, size, top = 84) {
    const [cx, cy] = stage.cam, room = stage.w - 16; g.font = `700 ${size}px ${face()}`; let w = g.measureText(s).width + size * .22; if (w > room) { size *= room / w; w = room; } const h = w / 2 + 8;
    return [Math.max(cx + h, Math.min(cx + stage.w - h, x)), Math.max(cy + top + size * .8, Math.min(cy + stage.h - size * .5, y)), size];
  }
  function text(g, s, x, y, size, c, a = 1) { g.globalAlpha = a; g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `700 ${size}px ${face()}`; const wide = g.measureText(s).width + size * .22, room = stage.w - 16; if (wide > room) { size *= room / wide; g.font = `700 ${size}px ${face()}`; } g.lineWidth = Math.max(4, size * .22); g.strokeStyle = 'rgba(28,58,68,.88)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
  function draw(g, dt) {
    if (quake > .01) { quake = Math.max(0, quake - dt * 3.2); const a = quake * quake * 7, t = stage.t * 60 + quake * 40; stage.box.style.transform = `translate(${(Math.sin(t * 1.3) * a).toFixed(1)}px,${(Math.cos(t * 1.7) * a).toFixed(1)}px) scale(${(1 + a * .006).toFixed(3)})`; moved = true; } else calmDown();
    if (!bits.length && !rings.length && !words.length) return; g.save(); const P = px();
    for (const q of rings) { q.t -= dt * 2.4; if (q.t <= 0) continue; const e = 1 - q.t * q.t; g.globalAlpha = q.t; g.lineWidth = Math.max(P ? 3 : 1, q.w * q.t); g.strokeStyle = q.col; g.beginPath(); g.arc(q.x, q.y, q.r * (.25 + e * .75), 0, TAU); g.stroke(); }
    for (const b of bits) {
      b.t -= dt / b.d; if (b.t <= 0) continue; const s = Math.exp(-3 * dt); b.vx *= s; b.vy = b.vy * s + b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; const r = b.r * Math.min(1, b.t * 2); g.globalAlpha = Math.min(1, b.t * 2.2); g.fillStyle = b.c;
      if (P) { const q = Math.max(2.4, Math.round(r / 2.4) * 1.2); if (b.kind === 'star') { g.fillRect(b.x - q * 1.5, b.y - q / 2, q * 3, q); g.fillRect(b.x - q / 2, b.y - q * 1.5, q, q * 3); } else g.fillRect(b.x - q, b.y - q, q * 2, q * 2); continue; }
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); if (b.kind === 'star') star4(g, r); else if (b.kind === 'leaf') { g.scale(1, .35 + Math.abs(Math.sin(b.a * 1.4)) * .6); g.beginPath(); g.ellipse(0, 0, r, r * .55, 0, 0, TAU); g.fill(); } else { g.beginPath(); g.arc(0, 0, r * .5, 0, TAU); g.fill(); } g.restore();
    }
    for (const q of words) { q.t -= dt; q.e += dt; if (q.t <= 0) continue; const u = Math.min(1, q.e / .16), z = u < 1 ? .4 + 1.0 * Math.sin(u * 1.9) : 1; q.y -= q.up * dt * (q.e > .16 ? 1 : 0); const [x, y, size] = inside(g, q.s, q.at ? stage.cam[0] + q.x : q.x, q.at ? stage.cam[1] + q.y : q.y, 23 * k() * q.z); text(g, q.s, x, y, size * Math.min(z, 1.12), q.c, Math.min(1, q.t * 4)); }
    g.restore(); bits = bits.filter(b => b.t > 0); rings = rings.filter(b => b.t > 0); words = words.filter(b => b.t > 0);
  }
  // 놀이가 끝나는 순간. 그 자리에서 한숨 보여 준 뒤 결과로 넘어간다. go: 그동안 계속 움직일 것
  function end(label, fn, { time = 1, go, good, y = .42 } = {}) {
    const on = stage.on; let t = 0, done = false; stage.goal = null; Sound.heat && Sound.heat(0); if (good) { party(); Sound.big(); } else if (Sound.finish) Sound.finish();
    stage.on = { idle: false, dry: on.dry, tap: () => true, down: () => true, ending: true, under: on.under, tick: dt => { t += dt; go && go(dt, t); if (t >= time && !done) { done = true; fn(); } },
      draw: (g, dt) => { on.draw && on.draw(g, dt); if (!label) return; const u = Math.min(1, t / .2), z = u < 1 ? .5 + .9 * Math.sin(u * 1.9) : 1; g.save(); text(g, label, stage.cam[0] + stage.w / 2, stage.cam[1] + stage.h * y, 54 * k() * z, good ? '#ffe48a' : '#fff', Math.min(1, t * 8)); g.restore(); } };
  }
  return { inside, burst, ring, say, shake, stop, cheer, hit, party, rate, draw, end, clear, text, face, FEST, GOLD, get count() { return bits.length; } };
})();
