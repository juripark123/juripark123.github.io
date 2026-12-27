// 환상의 베타 열 종 더. 단풍, 먹물, 새잎, 산호, 무지개, 번개, 불씨, 노을, 청자, 수박
// 모습은 lib/genes.js의 MYTH와 lib/paint.js의 moreBody, moreFin. 여기는 언제 만나는지와 저마다 다른 만남 장면을 맡고, Myth.add로 끼운다
// 장면은 { down, move, up, tick, draw }를 돌려준다. 어느 장면도 시간 제한이나 실패가 없고, 그냥 가도 다음에 다시 기다려 준다
(() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3, se = () => Core.season(), at = (T, ...L) => L.includes(T.land), thaw = T => !Winter.frozen(T.land);
  // 픽셀 그림체는 작은 그림에 그린 뒤 큰 점으로 늘린다. 수채화는 그대로 그린다
  function pixel(W, H, px) {
    if (!px) return (g, f) => { g.save(); f(g); g.restore(); };
    const c = el('canvas', { width: Math.ceil(W / 4), height: Math.ceil(H / 4) }), x = c.getContext('2d');
    return (g, f) => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height); x.setTransform(.25, 0, 0, .25, 0, 0); x.save(); f(x); x.restore(); g.save(); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, c.width * 4, c.height * 4); g.restore(); };
  }
  function shadow(g, x, y, s, a, face = 1, rot = 0) { if (a <= .01) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(face < 0 ? -1 : 1, 1); g.rotate(rot); g.drawImage(Trip.shade(View.snap(stage.f, 150, 112)), -s / 2, -s * .373, s, s * .747); g.restore(); }
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, line = (g, L) => { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  const glowAt = (g, x, y, r, c, a) => { const o = g.createRadialGradient(x, y, 0, x, y, r); o.addColorStop(0, `rgba(${c},${a})`); o.addColorStop(1, `rgba(${c},0)`); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // 단풍잎 하나: 뾰족한 갈래 다섯
  function maple(g, r) { g.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i - 2.5) * .92 + .46 - (i === 5 ? 0 : 0), z = [.72, .92, 1, .92, .72][i]; if (z) { const b = a; g[i ? 'lineTo' : 'moveTo'](Math.cos(b - .24) * r * z * .62, Math.sin(b - .24) * r * z * .62); g.lineTo(Math.cos(b) * r * z, Math.sin(b) * r * z); g.lineTo(Math.cos(b + .24) * r * z * .62, Math.sin(b + .24) * r * z * .62); if (i < 4) g.lineTo(Math.cos(b + .46) * r * .36, Math.sin(b + .46) * r * .36); } } g.lineTo(r * .05, r * .30); g.lineTo(r * .05, r * .80); g.lineTo(-r * .05, r * .80); g.lineTo(-r * .05, r * .30); g.closePath(); g.fill(); }
  function blade(g, L, w) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -L * .30, w * .8, -L * .78, 0, -L); g.bezierCurveTo(-w * .8, -L * .78, -w, -L * .30, 0, 0); g.fill(); }
  const fade = (open, clear) => open ? Math.max(0, 1 - clear * 1.2) : 1;

  // 새잎: 가지의 잎눈을 톡 누르면 잎이 펴진다. 베타의 그림자가 핀 잎 밑으로 구경하러 온다
  function buds({ W, H, k, px, v, reveal }) {
    const put = pixel(W, H, px), P = t => [mix(-.04, .98, t) * W, H * (.33 + .20 * t + .045 * Math.sin(t * 5.5))], B = [.14, .33, .52, .71, .90].map((t, i) => { const p = P(t); return { x: p[0], y: p[1], up: i % 2 ? 1 : -1, o: 0, on: 0, z: R() * 6 }; }); let n = 0, wait = .55;
    const tip = b => [b.x + 5 * k, b.y + b.up * 24 * k];
    return {
      down(x, y) { const b = B.filter(b => !b.on).map(b => [b, Math.hypot(tip(b)[0] - x, tip(b)[1] - y)]).sort((a, c) => a[1] - c[1])[0]; if (!b || b[1] > 54 * k) return Sound.drip && Sound.drip(); b[0].on = 1; n++; Sound.glow(n * 2 - 1); Sound.buzz(14); v.wipe(b[0].x, b[0].y + b[0].up * 34 * k, 62 * k); stage.home = [clamp(b[0].x, W * .2, W * .8), b[0].y + 60 * k]; },
      tick(dt) { for (const b of B) if (b.on) b.o = Math.min(1, b.o + dt * 1.7); if (n === B.length && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 132 * k, .30 + .07 * n, stage.me.face); put(g, g => {
        g.lineCap = 'round'; g.globalAlpha = A; for (const [w, c] of [[11, '#5c4436'], [6, '#80604a']]) { g.strokeStyle = c; g.lineWidth = w * k; line(g, Array.from({ length: 30 }, (_, i) => P(i / 29))); g.stroke(); }
        for (const b of B) { const o = ease(b.o), s = b.up; g.save(); g.translate(b.x, b.y); if (s > 0) g.scale(1, -1);
          if (o > 0) for (const [a, L, c] of [[-.85, 62, '#63a945'], [.85, 60, '#7fbf55'], [0, 78, '#9bd468']]) { g.save(); g.rotate(a * o + Math.sin(t * 1.4 + b.z) * .04); g.globalAlpha = A; g.fillStyle = c; blade(g, L * k * o, 20 * k * o); g.strokeStyle = '#dcf2b0'; g.lineWidth = 1.6 * k; line(g, [[0, -4 * k], [0, -L * k * o * .86]]); g.stroke(); g.restore(); }
          if (o < 1) { const p = 1 + .07 * Math.sin(t * 3 + b.z); if (!b.on) { g.globalAlpha = A * (.35 + .25 * Math.sin(t * 3 + b.z)); g.fillStyle = '#f3ffd0'; dot(g, 5 * k, -24 * k, 25 * k * p); } g.globalAlpha = A * (1 - o); g.rotate(.2); g.fillStyle = '#9ccc5c'; blade(g, 42 * k * p, 15 * k); g.fillStyle = '#c98a72'; blade(g, 25 * k * p, 14 * k); g.fillStyle = '#a9604f'; blade(g, 12 * k * p, 11 * k); } g.restore(); }
      }); } };
  }

  // 무지개: 비 갠 하늘의 희미한 활을 손으로 이어 긋는다. 왼쪽이든 오른쪽이든 먼저 짚은 쪽에서 시작한다
  const BOW = ['#e8505a', '#f59a40', '#ffdd55', '#5fc87a', '#4db4e6', '#5a72dc', '#9a6cd2'];
  function arch({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), r = W * .40, y0 = H * .56, w = 8 * k; let u = 0, dir = 0, said = 0; stage.home = [cx, H * .52];
    const P = (t, r) => { const a = Math.PI * (1 + (dir < 0 ? 1 - t : t)); return [cx + Math.cos(a) * r, y0 + Math.sin(a) * r]; };
    const go = (x, y) => { const d = Math.hypot(x - cx, y - y0); if (d < r * .52 || d > r * 1.5) return; let q = y > y0 ? (x < cx ? 0 : 1) : (Math.atan2(y - y0, x - cx) + Math.PI) / Math.PI; if (!dir || u < .02) dir = q > .5 ? -1 : 1; if (dir < 0) q = 1 - q; if (q > u && q < u + .22) { u = q; const p = P(u, r); v.wipe(p[0], p[1], 44 * k); const z = u * 7 | 0; if (z > said) { said = z; Sound.glow(z + 1); Sound.buzz(8); } if (u > .96) { u = 1; reveal(); } } };
    return { down: go, move: go, tick() {},
      draw(g, dt, open, clear) { const A = fade(open, clear * .7), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 140 * k, .22 + .4 * u, stage.me.face); put(g, g => {
        g.lineCap = 'butt'; for (let j = 0; j < 7; j++) { g.strokeStyle = BOW[j]; g.lineWidth = w; g.globalAlpha = A * .20; g.beginPath(); g.arc(cx, y0, r + (3 - j) * w, Math.PI, TAU); g.stroke(); if (u > 0) { g.globalAlpha = A * .92; g.beginPath(); dir < 0 ? g.arc(cx, y0, r + (3 - j) * w, TAU - Math.PI * u, TAU) : g.arc(cx, y0, r + (3 - j) * w, Math.PI, Math.PI * (1 + u)); g.stroke(); } }
        g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) { const p = P((i + .5) / 20, r + (h1(i) - .5) * w * 6); if ((i + .5) / 20 < u) continue; g.globalAlpha = A * (.35 + .45 * Math.sin(t * 2.4 + i * 2)); dot(g, p[0], p[1], (2 + h1(i + 9) * 2) * k); }
        if (!open) for (const p of u > 0 ? [P(u, r)] : [P(0, r), P(1, r)]) { glowAt(g, p[0], p[1], 46 * k, '255,250,214', .75 * A); g.globalAlpha = A; g.fillStyle = '#fffbe2'; dot(g, p[0], p[1], (10 + 2 * Math.sin(t * 5)) * k); }
      }); } };
  }
  const h1 = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };

  // 수박: 물에 뜬 수박이 두드릴 때마다 통통 밀려난다. 다섯 번이면 쪼개지고 그 뒤에 숨은 아이가 나온다
  function slice({ W, H, k, cx, cy, px, v, reveal }) {
    const put = pixel(W, H, px), r = 74 * k, m = { x: cx, y: cy, vx: 0, vy: 0, a: 0, w: .1 }, seeds = [], crack = Array.from({ length: 5 }, (_, i) => { const a = -1.2 + i * .62 + R() * .2, L = [[0, -r * .1]]; for (let j = 1; j < 6; j++) { const q = r * j / 5.4; L.push([Math.cos(a) * q + (R() - .5) * 16 * k, Math.sin(a) * q + (R() - .5) * 16 * k]); } return L; }); let n = 0, pop = 0, ring = 0, wait = .5;
    const stripes = (g, r) => { g.fillStyle = '#8cc65a'; dot(g, 0, 0, r); g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.strokeStyle = '#23602f'; for (let i = -3; i <= 3; i++) { g.lineWidth = (11 - Math.abs(i) * 1.6) * r / 74; const x = Math.sin(i * .47) * r * 1.02; g.beginPath(); for (let j = 0; j <= 14; j++) { const y = -r + j * r / 7, b = x * Math.sqrt(Math.max(0, 1 - (y / r) ** 2)) + (j % 2 ? 1 : -1) * r * .035; j ? g.lineTo(b, y) : g.moveTo(b, y); } g.stroke(); } const o = g.createRadialGradient(-r * .35, -r * .45, r * .1, 0, 0, r); o.addColorStop(0, 'rgba(255,255,230,.45)'); o.addColorStop(.5, 'rgba(255,255,230,0)'); o.addColorStop(1, 'rgba(10,50,40,.34)'); g.fillStyle = o; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
    const half = (g, r) => { for (const [c, z] of [['#23602f', 1], ['#a9d873', .95], ['#f6efcf', .90], ['#ee4b4e', .83]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * z, 0, Math.PI); g.fill(); } g.fillStyle = '#2a1718'; for (let i = 0; i < 11; i++) { const a = .3 + (i % 6) * .5 + (i > 5 ? .24 : 0), q = r * (i > 5 ? .36 : .62); if (a < 3) { g.beginPath(); g.ellipse(Math.cos(a) * q, Math.sin(a) * q, 3 * r / 74, 5.4 * r / 74, a - Math.PI / 2, 0, TAU); g.fill(); } } };
    return {
      down(x, y) { if (n >= 5) return; const d = Math.hypot(x - m.x, y - m.y); if (d > r * 1.3) { ring = 1e-3; return Sound.drip && Sound.drip(); } n++; ring = 1e-3; Sound.glow(n * 2 - 1); Sound.buzz(n === 5 ? 30 : 16); const a = d > 4 ? Math.atan2(m.y - y, m.x - x) : R() * TAU, f = 330 * k; m.vx += Math.cos(a) * f + (cx - m.x) * 1.2; m.vy += Math.sin(a) * f * .8 + (cy - m.y) * 1.2; m.w = (R() - .5) * 5; v.wipe(m.x, m.y, 40 * k);
        if (n === 5) { m.vx = m.vy = 0; Sound.splash(); for (let i = 0; i < 26; i++) { const a = R() * TAU, s = (90 + R() * 260) * k; seeds.push({ x: m.x, y: m.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90 * k, a: R() * 6, t: 1.1, red: i % 3 === 0 }); } } },
      tick(dt) { const q = Math.exp(-dt * 1.9); m.vx *= q; m.vy *= q; m.w *= q; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.w * dt; if (m.x < r || m.x > W - r) { m.x = clamp(m.x, r, W - r); m.vx *= -.7; } if (m.y < H * .2 + r * .3 || m.y > H * .72) { m.y = clamp(m.y, H * .2 + r * .3, H * .72); m.vy *= -.7; } stage.home = [m.x, m.y + 24 * k]; if (n === 5 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (n === 5) pop += dt; put(g, g => {
        if (A > 0) { const y = m.y + Math.sin(t * 1.8) * 5 * k; if (ring) { ring += dt * 1.6; if (ring < 1) { g.globalAlpha = A * (1 - ring) * .7; g.strokeStyle = '#fff'; g.lineWidth = 3 * k; g.beginPath(); g.ellipse(m.x, y + r * .5, r * (1 + ring * .9), r * (.36 + ring * .34), 0, 0, TAU); g.stroke(); } }
          g.globalAlpha = A * .30; g.fillStyle = '#0c4652'; g.beginPath(); g.ellipse(m.x, y + r * .86, r * .95, r * .26, 0, 0, TAU); g.fill();
          if (n < 5) { shadow(g, m.x + 66 * k * Math.sin(t * .9), y + 46 * k, 120 * k, .42 * A, Math.cos(t * .9)); g.globalAlpha = A; g.translate(m.x, y); g.rotate(m.a + Math.sin(t * 1.3) * .06); stripes(g, r); g.lineJoin = 'round'; for (let i = 0; i < n; i++) { g.strokeStyle = '#f7f0d2'; g.lineWidth = 7 * k; line(g, crack[i]); g.stroke(); g.strokeStyle = '#e2433f'; g.lineWidth = 3.4 * k; line(g, crack[i]); g.stroke(); } }
          else for (const s of [-1, 1]) { g.save(); g.globalAlpha = A; g.translate(m.x + s * ease(Math.min(1, pop)) * 96 * k, y + Math.min(1, pop) * 26 * k); g.rotate(s * (-Math.PI / 2 + .5 * Math.min(1, pop))); half(g, r); g.restore(); } }
      }); put(g, g => { for (let i = seeds.length; i--;) { const b = seeds[i]; b.t -= dt; b.vy += 380 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 5; if (b.t <= 0) { seeds.splice(i, 1); continue; } g.globalAlpha = Math.min(1, b.t * 2); g.fillStyle = b.red ? '#f0585a' : '#2a1718'; g.beginPath(); g.ellipse(b.x, b.y, (b.red ? 6 : 3.4) * k, 6 * k, b.a, 0, TAU); g.fill(); } }); } };
  }

  // 번개: 먼 번개가 부드럽게 번질 때 물속의 그림자가 잠깐 보인다. 어두워진 뒤 그 자리를 누른다. 틀리면 같은 자리를 다시 보여 준다
  function storm({ W, H, k, px, v, reveal, tip }) {
    const put = pixel(W, H, px), hits = []; let n = 0, t = -.6, zig = [], p = null, near = 0;
    const place = () => { let q, i = 0; do q = [W * (.2 + R() * .6), H * (.30 + R() * .38)]; while (p && Math.hypot(q[0] - p[0], q[1] - p[1]) < W * .34 && ++i < 30); p = q; stage.home = p; near = 0; bolt(); };
    const bolt = () => { const x = W * (.2 + R() * .6); zig = [[x, -8]]; for (let y = 0; y < H * .2;) { y += (14 + R() * 20) * k; zig.push([zig.at(-1)[0] + (R() - .5) * 46 * k, y]); } };
    place();
    return {
      down(x, y) { if (n > 2 || t < .1) return; if (Math.hypot(x - p[0], y - p[1]) < 74 * k) { n++; Sound.glow(n * 3); Sound.buzz(20); v.wipe(p[0], p[1], 78 * k); hits.push({ x: p[0], y: p[1], t: 0 }); if (n === 3) return reveal(); place(); t = -.9; } else { near++; hits.push({ x, y, t: 0, no: 1 }); Sound.drip && Sound.drip(); if (t > .9) t = -.25; } },
      tick(dt) { t += dt; if (t > 4.4) { t = 0; bolt(); } },
      draw(g, dt, open, clear) { const A = fade(open, clear); put(g, g => { const up = clamp(t / .28, 0, 1), f = t < 0 ? 0 : up * Math.exp(-Math.max(0, t - .5) * 2.6); // 눈이 부시지 않게 천천히 밝아졌다 잦아든다
        if (!open && f > .01) { const o = g.createLinearGradient(0, 0, 0, H); o.addColorStop(0, `rgba(196,200,250,${.55 * f})`); o.addColorStop(1, `rgba(140,150,220,${.22 * f})`); g.fillStyle = o; g.fillRect(0, 0, W, H); g.lineJoin = 'miter'; for (const [w, c, a] of [[9, '#ffe45a', .35], [3.4, '#fffbe0', 1]]) { g.globalAlpha = f * a; g.strokeStyle = c; g.lineWidth = w * k; line(g, zig); g.stroke(); } shadow(g, p[0], p[1], (150 + Math.min(3, near) * 14) * k, Math.min(.9, f * 1.3), p[0] > W / 2 ? -1 : 1); }
        for (let i = hits.length; i--;) { const b = hits[i]; b.t += dt * 1.5; if (b.t > 1) { hits.splice(i, 1); continue; } g.globalAlpha = (1 - b.t) * (b.no ? .4 : .95); g.strokeStyle = b.no ? '#c6cff2' : '#ffe45a'; g.lineWidth = (b.no ? 2 : 4) * k; if (b.no) { g.beginPath(); g.arc(b.x, b.y, (14 + 30 * b.t) * k, 0, TAU); g.stroke(); } else for (let j = 0; j < 8; j++) { const a = j * TAU / 8, q = (24 + 50 * b.t) * k; line(g, [[b.x + Math.cos(a) * q, b.y + Math.sin(a) * q], [b.x + Math.cos(a + .14) * q * 1.25, b.y + Math.sin(a + .14) * q * 1.25], [b.x + Math.cos(a) * q * 1.6, b.y + Math.sin(a) * q * 1.6]]); g.stroke(); } }
        if (!open) for (let i = 0; i < 3; i++) { g.globalAlpha = A * (i < n ? .95 : .35); g.fillStyle = i < n ? '#ffe45a' : '#aab4e6'; dot(g, W / 2 + (i - 1) * 24 * k, H * .80, 6 * k); } }); } };
  }

  // 산호: 가만히 누르고 기다리면 움츠린 산호 가지가 하나씩 자란다. 손이 크게 움직이면 잠깐 멈출 뿐 닫히지는 않는다
  function reef({ W, H, k, px, v, reveal }) {
    const put = pixel(W, H, px), C = []; let f = 0, on = null, shy = 0, said = 0;
    for (let i = 0; i < 9; i++) { const side = i / 8, base = [W * (.02 + side * .96), H * (.93 - .05 * h1(i))], tall = H * (.20 + .17 * Math.abs(side - .5) * 2 + .06 * h1(i + 4)); const grow = (x, y, a, L, z) => { const X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; C.push({ a: [x, y], b: [X, Y], z, c: i % 3, end: z < 2 }); if (z > 1) for (const s of [-1, 1]) grow(X, Y, a + s * (.34 + .22 * h1(i * 7 + z + s)), L * .70, z - 1); }; grow(base[0], base[1], -Math.PI / 2 + (.5 - side) * .3, tall * .44, 3); }
    const E = C.filter(c => c.end), K = [['#cf5a50', '#ffd6c6'], ['#e58a6a', '#fff0dc'], ['#b85a80', '#ffd8ea']]; E.forEach((c, i) => c.at = h1(i * 3 + 1)); stage.home = [W * .5, H * .36];
    return {
      down(x, y) { on = [x, y]; shy = 0; }, up() { on = null; }, move(x, y) { if (!on) return; if (Math.hypot(x - on[0], y - on[1]) > 26 * k) { shy = .5; on = [x, y]; } },
      tick(dt) { if (shy > 0) shy -= dt; else if (on) { f = Math.min(1, f + dt / 3.6); const q = f * 6 | 0; if (q > said) { said = q; Sound.glow(q); Sound.buzz(7); v.wipe(W * .5 + (R() - .5) * W * .5, H * (.3 + R() * .3), 46 * k); } if (f >= 1) reveal(); } stage.home = [W * .5 + Math.sin(stage.t * .7) * W * .2, H * mix(.30, .46, f)]; },
      draw(g, dt, open, clear) { const A = open ? Math.max(.0, 1 - clear * .7) : 1, t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 140 * k, .10 + .5 * f, stage.me.face); put(g, g => {
        g.lineCap = 'round'; for (const c of C) { const w = Math.sin(t * .8 + c.a[0] * .02) * (4 - c.z) * 1.6 * k; g.globalAlpha = A; g.strokeStyle = K[c.c][0]; g.lineWidth = (5 + c.z * 4) * k; line(g, [[c.a[0] + w * .6, c.a[1]], [c.b[0] + w, c.b[1]]]); g.stroke(); }
        for (const c of E) { const o = ease(clamp((f - c.at * .8) * 5, 0, 1)), w = Math.sin(t * .8 + c.a[0] * .02) * 4.8 * k, x = c.b[0] + w, y = c.b[1]; g.globalAlpha = A; g.fillStyle = K[c.c][0]; dot(g, x, y, 7 * k); if (o > 0) { g.strokeStyle = K[c.c][1]; g.lineWidth = 6.5 * k; for (const q of [-.55, .55]) { const a = -Math.PI / 2 + q + Math.sin(t * .9 + c.at * 9) * .12; line(g, [[x, y], [x + Math.cos(a) * 24 * k * o, y + Math.sin(a) * 24 * k * o]]); g.stroke(); } } }
        if (on && !open) { g.globalAlpha = .30 * A; g.strokeStyle = '#fff'; g.lineWidth = 7 * k; g.beginPath(); g.arc(on[0], on[1], 52 * k, 0, TAU); g.stroke(); g.globalAlpha = .95 * A; g.strokeStyle = shy > 0 ? '#ffc9b4' : '#fff6e8'; g.beginPath(); g.arc(on[0], on[1], 52 * k, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.stroke(); }
      }); } };
  }

  // 단풍: 물을 덮은 낙엽을 손으로 밀어 치운다. 잎은 밀린 쪽으로 미끄러져 간다
  function rake({ W, H, k, cx, cy, px, v, reveal }) {
    const put = pixel(W, H, px), COL = ['#c8321f', '#e0682a', '#f0a02c', '#a8261e', '#ffc648'], q = 64, art = COL.map(c => { const o = el('canvas', { width: q * 2, height: q * 2 }), g = o.getContext('2d'); g.translate(q, q); g.fillStyle = 'rgba(60,16,10,.28)'; g.save(); g.translate(3, 5); maple(g, q * .92); g.restore(); g.fillStyle = c; maple(g, q * .92); g.strokeStyle = 'rgba(255,226,160,.7)'; g.lineWidth = 2.4; for (let i = -2; i <= 2; i++) { line(g, [[0, q * .28], [Math.sin(i * .92) * q * .62, -Math.cos(i * .92) * q * .62]]); g.stroke(); } return o; });
    const L = Array.from({ length: 74 }, (_, i) => ({ x: W * ((i % 8 + .5 + (R() - .5) * .9) / 8), y: H * (.17 + .62 * ((i / 8 | 0) + .5 + (R() - .5) * .9) / 9.3), r: (30 + R() * 16) * k, a: R() * 6, w: 0, vx: 0, vy: 0, c: R() * 5 | 0 })); let last = null, n0 = 0, out = 0;
    const inside = b => ((b.x - cx) / (W * .36)) ** 2 + ((b.y - cy) / (H * .20)) ** 2 < 1; n0 = L.filter(inside).length;
    const push = (x, y) => { const f = last || [x, y], dx = x - f[0], dy = y - f[1], d = Math.hypot(dx, dy), z = 62 * k; for (const b of L) { const u = d > 1 ? clamp(((b.x - f[0]) * dx + (b.y - f[1]) * dy) / (d * d), 0, 1) : 0, X = b.x - f[0] - dx * u, Y = b.y - f[1] - dy * u, e = Math.hypot(X, Y); if (e < z) { const s = (1 - e / z); b.vx += dx * 7 * s + X / (e + 1) * 190 * k * s; b.vy += dy * 7 * s + Y / (e + 1) * 190 * k * s; b.w += (R() - .5) * 5 * s; } } if (d > 6) v.wipe(x, y, 40 * k); if (R() < .16) Sound.tap(); last = [x, y]; };
    return { down(x, y) { last = null; push(x, y); }, move: push, up() { last = null; },
      tick() { if (L.filter(inside).length <= Math.max(3, n0 * .16)) { Sound.buzz(20); reveal(); } },
      draw(g, dt, open, clear) { const A = open ? Math.max(0, 1 - clear * .45) : 1, e = Math.exp(-dt * 2.6); for (const b of L) { b.vx *= e; b.vy *= e; b.w *= e; if (open) { b.vx += (b.x - cx) * dt * 2.4; b.vy += (b.y - cy) * dt * 2.4; } const s = Math.hypot(b.vx, b.vy), M = 520 * k; if (s > M) { b.vx *= M / s; b.vy *= M / s; } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; } if (A > 0) put(g, g => { for (const b of L) { if (b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) continue; g.save(); g.globalAlpha = A; g.translate(b.x, b.y + Math.sin(stage.t * 1.2 + b.a) * 2 * k); g.rotate(b.a); g.drawImage(art[b.c], -b.r, -b.r, b.r * 2, b.r * 2); g.restore(); } }); } };
  }

  // 노을: 해를 잡아 물 쪽으로 천천히 내린다. 하늘빛이 바뀌고 해가 물에 닿으면 빛길을 따라 베타가 온다
  function sunset({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .20, y1 = H * .52, r = 44 * k; let y = y0, want = y0, grab = 0, said = 0; stage.home = [cx, H * .66];
    const K = [['#f6d99a', '#f7c178', '#f0a860'], ['#c56a8c', '#ee8660', '#ffb860'], ['#2b2a62', '#8a4a92', '#ee7a62']], hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), at3 = (i, u) => { const a = u < .5 ? 0 : 1, t = u * 2 - a, p = hex(K[a][i]), q = hex(K[a + 1][i]); return p.map((x, j) => Math.round(mix(x, q[j], t))).join(','); };
    const S0 = Array.from({ length: 24 }, (_, i) => [h1(i) * W, h1(i + 40) * y1 * .62, 1 + h1(i + 80) * 1.6]);
    return { down(x, z) { grab = y - z; want = y; }, move(x, z) { want = Math.max(want, clamp(z + grab, y0, y1 + r * .5)); },
      tick(dt) { y = Math.min(y + 150 * k * dt, Math.max(y, want)); const u = (y - y0) / (y1 - y0), q = u * 6 | 0; if (q > said) { said = q; Sound.glow(q); Sound.buzz(7); } if (u >= .98) { v.wipe(cx, H * .62, 80 * k); reveal(); } },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t, u = clamp((y - y0) / (y1 - y0), 0, 1); if (open) y += 60 * k * dt; if (A <= 0) return; put(g, g => {
        const o = g.createLinearGradient(0, 0, 0, y1); for (let i = 0; i < 3; i++) o.addColorStop(i / 2, `rgb(${at3(i, u)})`); g.globalAlpha = A; g.fillStyle = o; g.fillRect(0, 0, W, y1); g.fillStyle = '#fff'; for (const s of S0) { g.globalAlpha = A * clamp(u * 3 - 2, 0, 1) * (.6 + .4 * Math.sin(t * 2 + s[0])); dot(g, s[0], s[1], s[2] * k); }
        for (let i = 0; i < 6; i++) { g.globalAlpha = A * .35; g.fillStyle = u > .5 ? '#ffb9a0' : '#fff3d6'; g.beginPath(); g.ellipse((h1(i) * W * 1.3 + t * 5) % (W * 1.3) - W * .15, y1 * (.24 + .1 * i), W * (.16 + .1 * h1(i + 3)), 7 * k, 0, 0, TAU); g.fill(); }
        g.save(); g.beginPath(); g.rect(0, 0, W, y1); g.clip(); glowAt(g, cx, y, r * 3.4, '255,214,130', .55 * A); g.globalAlpha = A; g.fillStyle = u > .5 ? '#ffd98a' : '#fff0b8'; dot(g, cx, y, r); if (!open && u < .9) { g.globalAlpha = A * .5; g.strokeStyle = '#fff8dc'; g.lineWidth = 3 * k; g.beginPath(); g.arc(cx, y, r + (8 + 4 * Math.sin(t * 3)) * k, 0, TAU); g.stroke(); } g.restore();
        const w2 = g.createLinearGradient(0, y1, 0, H); w2.addColorStop(0, `rgba(${at3(2, u)},.92)`); w2.addColorStop(1, `rgba(${at3(0, u)},.88)`); g.globalAlpha = A; g.fillStyle = w2; g.fillRect(0, y1, W, H - y1);
        for (let i = 0; i < 13; i++) { const q = i / 12, len = (14 + 70 * u + 26 * Math.sin(t * 1.7 + i * 1.9)) * k * (.5 + q); if (q > .25 + u) continue; g.globalAlpha = A * (.75 - q * .45); g.strokeStyle = '#ffeab0'; g.lineWidth = (3 + q * 4) * k; const z = y1 + 10 * k + q * H * .34, e = Math.sin(t + i * 2.3) * 8 * k; line(g, [[cx - len / 2 + e, z], [cx + len / 2 + e, z]]); g.stroke(); }
        if (!open) shadow(g, stage.me.x, Math.max(y1 + 40 * k, stage.me.y), 130 * k, (.12 + .5 * u) * A, stage.me.face);
      }); } };
  }

  // 불씨: 톡톡 부채질하면 물속 숯이 달아오른다. 쉬면 조금 식지만 켜진 만큼은 지킨다
  function embers({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .64, B = [], ST = Array.from({ length: 11 }, (_, i) => ({ x: cx + (i % 6 - (i > 5 ? 2 : 2.5)) * 38 * k + (h1(i) - .5) * 14 * k, y: y0 + (i > 5 ? -24 : 0) * k + h1(i + 5) * 8 * k, r: (22 + h1(i + 9) * 8) * k, z: i })); let f = 0, puff = 0, said = 0; stage.home = [cx, H * .40];
    const spark = n => { for (let i = 0; i < n; i++) B.push({ x: cx + (R() - .5) * 170 * k, y: y0 - 20 * k, vx: (R() - .5) * 60 * k, vy: -(70 + R() * 190) * k, t: .7 + R() * .8, r: (1.6 + R() * 2.6) * k }); };
    return { down(x, y) { f = Math.min(1, f + .115); puff = 1; spark(9); Sound.tap(); Sound.buzz(10); const q = f * 5 | 0; if (q > said) { said = q; Sound.glow(q * 2 - 1); v.wipe(cx + (R() - .5) * 150 * k, H * (.34 + R() * .14), 54 * k); } if (f >= 1) { spark(40); reveal(); } },
      tick(dt) { f = Math.max(said / 5, f - dt * .07); },
      draw(g, dt, open, clear) { const A = open ? Math.max(0, 1 - clear * .8) : 1, t = stage.t; puff = Math.max(0, puff - dt * 3); if (!open) shadow(g, stage.me.x, stage.me.y, 140 * k, .16 + .5 * f, stage.me.face); put(g, g => {
        if (A > 0) { glowAt(g, cx, y0, (120 + 130 * f + 20 * puff) * k, '255,140,50', (.16 + .44 * f) * A);
          for (const [c, z] of [['#c2381a', 1], ['#ff7a22', .72], ['#ffd45a', .42]]) for (let i = 0; i < 7; i++) { const h = (12 + 150 * f * (1 - Math.abs(i - 3) * .17) + 24 * puff) * k * z * (1 + .14 * Math.sin(t * 6 + i * 2)), x = cx + (i - 3) * 30 * k, b = Math.sin(t * 3.2 + i) * 12 * k * z; if (h < 14 * k) continue; g.globalAlpha = A * .85; g.fillStyle = c; g.beginPath(); g.moveTo(x - 20 * k * z, y0); g.quadraticCurveTo(x - 24 * k * z, y0 - h * .5, x + b, y0 - h); g.quadraticCurveTo(x + 24 * k * z, y0 - h * .5, x + 20 * k * z, y0); g.fill(); }
          for (const s of ST) { g.globalAlpha = A; g.fillStyle = '#2b201f'; g.beginPath(); g.ellipse(s.x, s.y, s.r, s.r * .74, h1(s.z) - .5, 0, TAU); g.fill(); g.globalAlpha = A * clamp(.25 + f + .12 * Math.sin(t * 2.6 + s.z), 0, 1); g.strokeStyle = f > .55 ? '#ffc04a' : '#e2581e'; g.lineWidth = 3.4 * k; line(g, [[s.x - s.r * .6, s.y - s.r * .1], [s.x - s.r * .1, s.y + s.r * .16], [s.x + s.r * .15, s.y - s.r * .3], [s.x + s.r * .62, s.y + s.r * .06]]); g.stroke(); } }
        for (let i = B.length; i--;) { const b = B[i]; b.t -= dt; b.x += (b.vx + Math.sin(t * 5 + i) * 20 * k) * dt; b.y += b.vy * dt; if (b.t <= 0) { B.splice(i, 1); continue; } g.globalAlpha = Math.min(1, b.t * 2); g.fillStyle = b.t > .6 ? '#ffe28a' : '#ff8a2c'; dot(g, b.x, b.y, b.r); }
      }); } };
  }

  // 먹물: 한지 위의 점선을 붓으로 따라 그리면 베타 그림이 된다. 순서와 방향은 상관없다
  const FISH = [[.98, .02], [.72, -.20], [.40, -.29], [.10, -.27], [-.02, -.66], [-.36, -.70], [-.28, -.19], [-.50, -.12], [-.78, -.46], [-1.02, -.14], [-1.0, .28], [-.76, .46], [-.50, .13], [-.28, .19], [-.34, .66], [.04, .60], [.14, .28], [.46, .30], [.76, .20]];
  function brush({ W, H, k, cx, cy, px, v, reveal }) {
    const put = pixel(W, H, px), z = W * .37, C = []; FISH.forEach((p, i) => { const N = FISH.length, a = FISH[(i + N - 1) % N], b = FISH[(i + 1) % N], c = FISH[(i + 2) % N]; for (let j = 0; j < 4; j++) { const t = j / 4, q = d => .5 * (2 * p[d] + (b[d] - a[d]) * t + (2 * a[d] - 5 * p[d] + 4 * b[d] - c[d]) * t * t + (3 * p[d] - a[d] - 3 * b[d] + c[d]) * t ** 3); C.push({ x: cx + q(0) * z, y: cy + q(1) * z, on: 0 }); } });
    const ST = []; let last = null, n = 0, said = 0, wait = 0; stage.home = [cx, cy];
    const mark = (x, y) => { const f = last || [x, y], dx = x - f[0], dy = y - f[1], d2 = dx * dx + dy * dy, s = ST.at(-1), sp = Math.sqrt(d2), w = clamp(17 - sp * .34 / k, 7, 17) * k, p = s.at(-1); s.push([x, y, p ? mix(p[2], w, .35) : w * .7]); last = [x, y]; let hit = 0; for (const c of C) if (!c.on) { const u = d2 > 1 ? clamp(((c.x - f[0]) * dx + (c.y - f[1]) * dy) / d2, 0, 1) : 0; if (Math.hypot(c.x - f[0] - dx * u, c.y - f[1] - dy * u) < 25 * k) { c.on = 1; n++; hit = 1; } } const q = n / C.length * 9 | 0; if (q > said) { said = q; Sound.glow(q); Sound.buzz(6); } if (hit && n >= C.length * .93 && !wait) wait = .5; };
    return { down(x, y) { ST.push([]); last = null; mark(x, y); }, move(x, y) { if (last && Math.hypot(x - last[0], y - last[1]) > 3) mark(x, y); }, up() { last = null; }, tick(dt) { if (wait && (wait -= dt) <= 0) { wait = 1; reveal(); } },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; put(g, g => { g.lineCap = 'round'; g.fillStyle = '#6d6a64'; for (const c of C) if (!c.on) { g.globalAlpha = A * (.55 + .25 * Math.sin(t * 2.4)); dot(g, c.x, c.y, 3.2 * k); } if (!open && !ST.length) { glowAt(g, C[0].x, C[0].y, 32 * k, '200,60,40', .45); }
        for (const s of ST) for (let i = 0; i < s.length; i++) { const p = s[i], q = s[i ? i - 1 : 0]; g.globalAlpha = A * .16; g.strokeStyle = '#3c3e46'; g.lineWidth = p[2] * 1.9; line(g, [q, p]); g.lineTo(p[0] + .1, p[1]); g.stroke(); g.globalAlpha = A * .94; g.strokeStyle = '#17181d'; g.lineWidth = p[2]; line(g, [q, p]); g.lineTo(p[0] + .1, p[1]); g.stroke(); }
        if (n > C.length * .5) { g.globalAlpha = A * .9; g.fillStyle = '#17181d'; dot(g, cx + z * .74, cy - z * .03, 7 * k); } if (wait || open) { g.globalAlpha = A * .95; g.fillStyle = '#c9352a'; g.fillRect(W * .76, cy + z * .62, 26 * k, 26 * k); g.fillStyle = '#f7efe2'; g.fillRect(W * .76 + 6 * k, cy + z * .62 + 11 * k, 14 * k, 3.4 * k); g.fillRect(W * .76 + 11 * k, cy + z * .62 + 5 * k, 3.4 * k, 16 * k); } }); } };
  }

  // 청자: 물속에 흩어진 조각을 끌어다 맞춘다. 제자리 가까이 가면 저절로 붙고, 이은 자리에 금이 흐른다
  function mend({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), r = Math.min(W * .29, H * .19), y0 = H * .40, c0 = [r * .10, -r * .06], ang = [-1.75, -.35, 1.15, 2.75], jag = ang.map(() => [.3, .62].map(() => (R() - .5) * .24)), edge = i => { const a = ang[i % 4], e = [Math.cos(a) * r, Math.sin(a) * r]; return [c0, ...jag[i % 4].map((j, q) => { const t = [.34, .68][q]; return [mix(c0[0], e[0], t) - Math.sin(a) * j * r, mix(c0[1], e[1], t) + Math.cos(a) * j * r]; }), e]; };
    const art = el('canvas', { width: 400, height: 400 }), a = art.getContext('2d'); { a.translate(200, 200); const o = a.createRadialGradient(-50, -60, 10, 0, 0, 200); o.addColorStop(0, '#cfe8d8'); o.addColorStop(.6, '#9cc6ae'); o.addColorStop(1, '#6d9f88'); a.fillStyle = o; dot(a, 0, 0, 200); a.strokeStyle = 'rgba(246,252,246,.9)'; for (const [q, w] of [[186, 5], [150, 3], [70, 4]]) { a.lineWidth = w; a.beginPath(); a.arc(0, 0, q, 0, TAU); a.stroke(); } for (let i = 0; i < 12; i++) { const b = i * TAU / 12; a.fillStyle = 'rgba(248,252,246,.92)'; a.save(); a.rotate(b); a.translate(0, -112); for (let j = 0; j < 5; j++) { a.rotate(TAU / 5); a.beginPath(); a.ellipse(0, -9, 6, 9, 0, 0, TAU); a.fill(); } a.fillStyle = '#4e7565'; dot(a, 0, 0, 5); a.restore(); } for (let i = 0; i < 6; i++) { a.save(); a.rotate(i * TAU / 6); a.fillStyle = '#fbfdf8'; a.beginPath(); a.ellipse(0, -30, 15, 26, 0, 0, TAU); a.fill(); a.restore(); } a.fillStyle = '#e0b445'; dot(a, 0, 0, 14); }
    const spots = [null, [W * .80, H * .66], [W * .48, H * .735], [W * .18, H * .65]], P = ang.map((_, i) => { const b = ang[i] + (i < 3 ? ang[i + 1] - ang[i] : ang[0] + TAU - ang[3]) / 2, m = [Math.cos(b) * r * .6, Math.sin(b) * r * .6]; const s = spots[i]; return { i, m, dx: s ? s[0] - cx - m[0] : 0, dy: s ? s[1] - y0 - m[1] : 0, rot: s ? [0, .9, -.8, .7][i] : 0, on: !s, gl: 0 }; }); let hold = null, n = 1, wait = .8; stage.home = [cx, y0 + 20 * k];
    const path = (g, i) => { const A1 = edge(i), B1 = edge(i + 1), e = i < 3 ? ang[i + 1] : ang[0] + TAU; g.beginPath(); A1.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.arc(0, 0, r, ang[i], e); B1.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); };
    return {
      down(x, y) { const q = P.filter(p => !p.on).map(p => [p, Math.hypot(cx + p.m[0] + p.dx - x, y0 + p.m[1] + p.dy - y)]).sort((a, b) => a[1] - b[1])[0]; if (q && q[1] < 82 * k) { hold = { p: q[0], ox: q[0].dx - x, oy: q[0].dy - y }; Sound.tap(); } },
      move(x, y) { if (!hold) return; const p = hold.p; p.dx = x + hold.ox; p.dy = y + hold.oy; if (Math.hypot(p.dx, p.dy) < 34 * k) { p.on = 1; p.dx = p.dy = 0; hold = null; n++; Sound.glow(n * 2); Sound.buzz(18); v.wipe(cx + p.m[0], y0 + p.m[1], 50 * k); } }, up() { hold = null; },
      tick(dt) { if (n === 4 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; put(g, g => { g.translate(cx, y0); if (!open) { g.globalAlpha = A * .5; g.strokeStyle = '#cfe8d8'; g.lineWidth = 2 * k; g.setLineDash([6 * k, 7 * k]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.setLineDash([]); }
        for (const p of [...P].sort((a, b) => b.on - a.on || (hold && a === hold.p) - (hold && b === hold.p))) { const d = Math.hypot(p.dx, p.dy), u = p.rot * clamp((d - 30 * k) / (200 * k), 0, 1); g.save(); g.translate(p.m[0] + p.dx, p.m[1] + p.dy + (p.on ? 0 : Math.sin(t * 1.4 + p.i * 2) * 3 * k)); g.rotate(u); g.translate(-p.m[0], -p.m[1]); if (!p.on) { g.globalAlpha = A * .28; g.fillStyle = '#05201c'; g.save(); g.translate(4 * k, 9 * k); path(g, p.i); g.fill(); g.restore(); } g.globalAlpha = A; g.save(); path(g, p.i); g.clip(); g.drawImage(art, -r, -r, r * 2, r * 2); g.restore(); if (!p.on) { path(g, p.i); g.strokeStyle = '#e9f6ec'; g.lineWidth = 2.4 * k; g.stroke(); } g.restore(); }
        g.lineJoin = 'round'; for (let i = 0; i < 4; i++) if (P[i].on && P[(i + 3) % 4].on) { P[i].gl = Math.min(1, P[i].gl + dt * 1.8); const E1 = edge(i); g.globalAlpha = A * P[i].gl; for (const [c, w] of [['rgba(255,214,110,.45)', 11], ['#c8942c', 5.6], ['#ffe08a', 2.4]]) { g.strokeStyle = c; g.lineWidth = w * k; line(g, E1); g.stroke(); } }
      }); } };
  }

  // ---------- 떠다니는 것(만나는 물속과 어항에서 같이 쓴다). (그리개, x, y, 크기, 진하기, 픽셀인지, 저마다의 수 0~9, 시각) ----------
  const sq = (g, x, y, s) => { s = Math.max(2, Math.round(s)); g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); };
  const petal = (cols, long = 1.9) => (g, x, y, r, a, px, z, t) => { g.globalAlpha = a; g.fillStyle = cols[(z * 7 | 0) % cols.length]; if (px) { sq(g, x, y, r * 1.6); sq(g, x + r * .8, y - r * .8, r * 1.2); return; } g.beginPath(); g.ellipse(x, y, r * long, r * (.35 + .5 * Math.abs(Math.sin(t * 1.2 + z))), z + t * .5, 0, TAU); g.fill(); };
  const lamp = (c, core) => (g, x, y, r, a, px, z, t) => { a *= .55 + .45 * Math.sin(t * 2 + z * 2); g.fillStyle = c; if (px) { g.globalAlpha = a * .35; sq(g, x, y, r * 4); g.globalAlpha = a; g.fillStyle = core; sq(g, x, y, r * 2); return; } g.globalAlpha = a * .3; dot(g, x, y, r * 3); g.globalAlpha = a; g.fillStyle = core; dot(g, x, y, r); };
  const bead = cols => (g, x, y, r, a, px, z) => { const c = cols[(z * 7 | 0) % cols.length]; g.globalAlpha = a * .75; g.fillStyle = c; if (px) return sq(g, x, y, r * 2); dot(g, x, y, r); g.globalAlpha = a; g.fillStyle = '#fff'; dot(g, x - r * .3, y - r * .35, r * .3); };
  const leafMote = (g, x, y, r, a, px, z, t) => { g.globalAlpha = a; g.fillStyle = ['#c8321f', '#e0682a', '#f0a02c'][(z * 7 | 0) % 3]; if (px) { sq(g, x, y, r * 2.2); sq(g, x - r * 1.5, y - r, r); sq(g, x + r * 1.5, y - r, r); sq(g, x, y - r * 1.9, r); return; } g.save(); g.translate(x, y); g.rotate(z + Math.sin(t + z) * .6); maple(g, r * 3); g.restore(); };
  const smoke = (g, x, y, r, a, px, z, t) => { g.globalAlpha = a * .42; g.strokeStyle = '#2a2a30'; g.lineCap = 'round'; g.lineWidth = px ? 4 : r * 1.1; const w = r * 3.2, s = Math.sin(t * .7 + z) * r * 1.6; line(g, [[x - w, y], [x - w * .3, y - s], [x + w * .4, y + s * .6], [x + w, y - s * .3]]); g.stroke(); };   // 물에 풀리는 먹 한 줄기
  const zap = (g, x, y, r, a, px, z, t) => { a *= Math.max(0, Math.sin(t * 1.6 + z * 3)); g.globalAlpha = a; g.strokeStyle = '#ffe45a'; g.lineWidth = px ? 2 : 1.6; const s = r * 1.7; line(g, [[x + s * .5, y - s * 1.6], [x - s * .5, y], [x + s * .5, y], [x - s * .5, y + s * 1.6]]); g.stroke(); };
  const twig = (g, x, y, r, a, px, z, t) => { g.globalAlpha = a; g.strokeStyle = ['#ffd6c6', '#fff0dc', '#ffc2b4'][(z * 7 | 0) % 3]; g.lineWidth = px ? 3 : r * .9; const b = z + Math.sin(t * .6 + z) * .4, X = x + Math.cos(b) * r * 1.8, Y = y + Math.sin(b) * r * 1.8; for (const q of [-.6, .6]) { line(g, [[x, y], [X, Y], [X + Math.cos(b + q) * r * 1.6, Y + Math.sin(b + q) * r * 1.6]]); g.stroke(); } };

  // ---------- 언제, 어디서 ----------
  // rate(n): 만날 수 있는 모험을 n번 했을 때의 확률. 한 곳에서만 만나는 아이는 조금 높다. now가 있으면 '어디로 갈까요' 창에 알린다
  const K = {
    leaf: { scene: buds, when: T => se() === 0 && S().slot === 0 && Land.trips() >= 3, rate: n => .05 + .03 * n, title: '가지 끝에 봄이 왔어요', tip: '잎눈을 톡톡 눌러요', hand: [[.33, .40], 'tap'], hint: '봄 아침의 물가', now: '봄 아침에만 만나요', text: '지느러미가 갓 돋은 잎 같아요. 배지느러미 끝은 덩굴손처럼 말려 있어요.', back: '새순이 돋는 물가로 돌아가요.',
      water: ['rgba(196,222,160,.50)', 'rgba(92,140,96,.62)', 'rgba(34,74,58,.80)'], veil: { cols: ['#d6e6bc', '#a3c596', '#64917a'], line: ['#f4fbe2', '#4f7f5e'] }, mote: petal(['#ffffff', '#fdf0f4', '#c6e59a']), fall: 1 },
    bow: { scene: arch, first: 1, when: T => S().day > 1 && Weather.of(S().day - 1) === 'rain' && !Weather.now() && S().slot < 3 && thaw(T), rate: n => .16 * (n + 1), title: '비가 갠 물 위예요', tip: '무지개를 따라 그어요', hand: [[.12, .56], 'tap'], hint: '비가 온 다음 날', now: '비가 갠 날에만 만나요', text: '꼬리에 일곱 빛깔이 둥글게 떠요. 옆구리에도 무지개가 한 줄 흘러요.', back: '비가 갠 물가로 돌아가요.',
      water: ['rgba(214,232,246,.55)', 'rgba(128,172,206,.62)', 'rgba(56,96,140,.76)'], veil: { cols: ['#dfeaf2', '#b4cddf', '#7fa3c0'], line: ['#ffffff', '#6f94b4'] }, mote: bead(BOW), fall: -1 },
    melon: { scene: slice, when: T => se() === 1 && S().slot === 1 && at(T, 'wash', 'farm', 'field', 'lotus'), rate: n => .07 + .04 * n, title: '수박이 둥둥 떠 있어요', tip: '수박을 톡톡 두드려요', hand: [[.5, .44], 'tap'], hint: '여름 낮, 마을 가까운 물가', now: '여름 낮, 마을 가까운 물가에서만 만나요', text: '줄무늬 껍질을 입었고, 지느러미를 펴면 잘 익은 수박 한 조각이에요.', back: '시원한 여름 물가로 돌아가요.',
      water: ['rgba(150,222,226,.50)', 'rgba(52,150,168,.62)', 'rgba(16,84,108,.80)'], veil: { cols: ['#a4dede', '#5fb6c2', '#2f8197'], line: ['#eaffff', '#257086'] }, mote: petal(['#2a1718', '#ee5a52', '#2a1718'], 1.5), fall: -1 },
    bolt: { scene: storm, when: T => se() === 1 && at(T, 'falls', 'mill'), rate: n => .09 + .05 * n, title: '먼 하늘이 번쩍여요', tip: '번쩍할 때 보인 자리를 눌러요', hint: '여름의 폭포와 물레방앗간', now: '여름, 폭포와 물레방앗간에서만 만나요', text: '먹구름 같은 몸에 노란 번개가 쳐요. 놀라지 마세요, 따끔하지 않아요.', back: '물살이 센 곳으로 돌아가요.',
      water: ['rgba(40,46,92,.76)', 'rgba(24,28,64,.86)', 'rgba(10,12,34,.93)'], veil: { cols: ['#3a4270', '#23294f', '#11142e'], line: ['#8d9ad6', '#0c0f26'] }, mote: zap, fall: 1 },
    coral: { scene: reef, when: T => at(T, 'nipa'), rate: n => .08 + .05 * n, title: '산호가 움츠리고 있어요', tip: '한곳을 꾹 누르고 기다려요', hand: [[.5, .50], 'tap'], hint: '바닷가 야자 숲', text: '지느러미가 산호 가지처럼 갈라졌어요. 가만히 기다려 주는 사람을 좋아해요.', back: '바닷가 야자 숲으로 돌아가요.',
      water: ['rgba(140,214,214,.50)', 'rgba(38,132,150,.66)', 'rgba(12,64,92,.84)'], veil: { cols: ['#8ed0cf', '#3f9aa8', '#1b5f78'], line: ['#e2fbf6', '#154e66'] }, mote: twig, fall: -1 },
    maple: { scene: rake, when: T => se() === 2 && S().slot === 1 && thaw(T), rate: n => .05 + .035 * n, title: '물이 낙엽으로 덮였어요', tip: '낙엽을 밀어서 치워요', hand: [[.5, .44], 'rub'], hint: '가을 낮의 물가', now: '가을 낮에만 만나요', text: '꼬리가 커다란 단풍잎이에요. 헤엄치면 잎이 한 장 떨어진 것 같아요.', back: '낙엽이 뜬 물가로 돌아가요.',
      water: ['rgba(226,178,110,.48)', 'rgba(132,82,46,.66)', 'rgba(58,32,26,.84)'], veil: { cols: ['#b98a55', '#7d5334', '#472a22'], line: ['#f1cf94', '#3c221b'] }, mote: leafMote, fall: 1 },
    dusk: { scene: sunset, when: T => se() === 2 && S().slot === 2 && !Weather.now(), rate: n => .06 + .04 * n, title: '해가 지고 있어요', tip: '해를 물까지 끌어 내려요', hand: [[.5, .22], 'tap'], hint: '맑은 가을 저녁', now: '맑은 가을 저녁에만 만나요', text: '온몸에 저녁 하늘이 담겼어요. 비늘마다 금빛에서 보랏빛으로 천천히 물들어요.', back: '노을 지는 물가로 돌아가요.',
      water: ['rgba(248,186,120,.50)', 'rgba(186,84,104,.62)', 'rgba(60,38,92,.84)'], veil: { cols: ['#f0b07a', '#b86484', '#4d3a78'], line: ['#ffe6b8', '#3c2c62'] }, mote: lamp('#ff9d5a', '#ffe6a8'), fall: -1 },
    fire: { scene: embers, when: T => se() === 3 && at(T, 'spring', 'warm'), rate: n => .08 + .05 * n, title: '물 밑이 따뜻해요', tip: '톡톡 눌러 불씨를 살려요', hand: [[.5, .62], 'tap'], hint: '겨울의 온천과 공장 옆 물길', now: '겨울, 따뜻한 물에서만 만나요', text: '식은 숯 같은 몸 틈으로 불빛이 새어 나와요. 곁에 있으면 물이 포근해요.', back: '따뜻한 물로 돌아가요.',
      water: ['rgba(96,60,56,.66)', 'rgba(56,30,34,.82)', 'rgba(24,12,18,.93)'], veil: { cols: ['#6f4e4c', '#432a30', '#1f1319'], line: ['#c8a096', '#180d12'] }, mote: lamp('#ff7a22', '#ffe28a'), fall: -1 },
    ink: { scene: brush, when: T => at(T, 'peat'), rate: n => .08 + .05 * n, title: '물 위에 그림이 비쳐요', tip: '붓으로 점선을 따라 그려요', hint: '검은 물 숲', text: '한 번에 쓱 그은 그림 같아요. 꼬리 끝에서 먹이 천천히 번져요.', back: '먹빛 물로 돌아가요.',
      water: ['rgba(226,220,204,.55)', 'rgba(120,118,112,.66)', 'rgba(44,44,48,.84)'], veil: { cols: ['#f1ead9', '#eae1cc', '#e0d5bc'], line: ['#fbf7ec', '#cfc2a4'], paper: 1 }, mote: smoke, fall: 1 },
    jade: { scene: mend, when: T => at(T, 'ruins') && thaw(T), rate: n => .07 + .045 * n, title: '물속에 깨진 접시가 있어요', tip: '조각을 끌어다 맞춰요', hand: [[.48, .735], 'tap'], hint: '잠긴 옛 사원', text: '비췻빛 몸에 흰 꽃이 새겨져 있어요. 금이 간 자리를 금으로 이어 더 고와요.', back: '옛 사원의 물로 돌아가요.',
      water: ['rgba(120,172,154,.55)', 'rgba(44,96,90,.70)', 'rgba(14,46,50,.88)'], veil: { cols: ['#5f9484', '#2f6660', '#15393c'], line: ['#cfe8d8', '#0f2e31'] }, mote: lamp('#d9a93a', '#fff0b4'), fall: -1 } };
  Object.assign(Myth.kit, { pixel, shadow, dot, line, glowAt, fade, petal, lamp, bead, leafMote, at, thaw, se });   // mythlate.js가 같이 쓴다
  for (const id in K) Myth.add(id, K[id]);
})();
