// 환상의 베타 열 종 더. 단풍, 먹물, 새잎, 산호, 무지개, 번개, 불씨, 노을, 청자, 수박
// 모습은 lib/genes.js의 MYTH와 lib/paint.js의 moreBody, moreFin. 여기는 언제 만나는지와 저마다 다른 만남 장면을 맡고, Myth.add로 끼운다
// 장면은 { down, move, up, tick, draw }를 돌려준다. 어느 장면도 시간 제한이나 실패가 없고, 그냥 가도 다음에 다시 기다려 준다
(() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3, se = () => Core.season(), { pic, strip, tex, under, here, tone, bit } = MythArt, at = (T, ...L) => L.includes(T.land), thaw = T => !Winter.frozen(T.land);
  // 픽셀 그림체는 작은 그림에 그린 뒤 큰 점으로 늘린다. 수채화는 그대로 그린다
  function pixel(W, H, px) {
    if (!px) return (g, f) => { g.save(); f(g); g.restore(); };
    const c = el('canvas', { width: Math.ceil(W / 4), height: Math.ceil(H / 4) }), x = c.getContext('2d');
    return (g, f) => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, c.width, c.height); x.setTransform(.25, 0, 0, .25, 0, 0); x.save(); f(x); x.restore(); g.save(); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, c.width * 4, c.height * 4); g.restore(); };
  }
  function shadow(g, x, y, s, a, face = 1, rot = 0) { if (a <= .01) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(face < 0 ? -1 : 1, 1); g.rotate(rot); g.drawImage(Trip.shade(View.snap(stage.f, 150, 112)), -s / 2, -s * .373, s, s * .747); g.restore(); }
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, line = (g, L) => { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  const glowAt = (g, x, y, r, c, a) => { const o = g.createRadialGradient(x, y, 0, x, y, r); o.addColorStop(0, `rgba(${c},${a})`); o.addColorStop(1, `rgba(${c},0)`); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const fade = (open, clear) => open ? Math.max(0, 1 - clear * 1.2) : 1;

  // 새잎: 가지의 잎눈을 톡 누르면 잎이 펴진다. 베타의 그림자가 핀 잎 밑으로 구경하러 온다
  function buds({ W, H, k, px, v, reveal }) {
    // 가지 그림의 가운데 줄(가로 t마다의 높이, 0~1)에 잎눈을 단다
    const put = pixel(W, H, px), LINE = [[0, .70], [.14, .52], [.33, .38], [.52, .56], [.71, .57], [.90, .54], [1, .62]], bw = W * 1.06, bh = bw * 129 / 1024, tilt = H * .11, P = t => { let i = 1; while (LINE[i][0] < t) i++; const [a, b] = [LINE[i - 1], LINE[i]]; return [W * -.03 + bw * t, H * .37 + (t - .5) * tilt + (mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])) - .5) * bh]; }, B = [.14, .33, .52, .71, .90].map((t, i) => { const p = P(t); return { x: p[0], y: p[1], up: i % 2 ? 1 : -1, o: 0, on: 0, z: R() * 6 }; }); let n = 0, wait = .55;
    const tip = b => [b.x + 5 * k, b.y + b.up * 24 * k];
    return {
      down(x, y) { const b = B.filter(b => !b.on).map(b => [b, Math.hypot(tip(b)[0] - x, tip(b)[1] - y)]).sort((a, c) => a[1] - c[1])[0]; if (!b || b[1] > 54 * k) return Sound.drip && Sound.drip(); b[0].on = 1; n++; Sound.glow(n * 2 - 1); Sound.buzz(14); v.wipe(b[0].x, b[0].y + b[0].up * 34 * k, 62 * k); stage.home = [clamp(b[0].x, W * .2, W * .8), b[0].y + 60 * k]; },
      tick(dt) { for (const b of B) if (b.on) b.o = Math.min(1, b.o + dt * 1.7); if (n === B.length && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 132 * k, .30 + .07 * n, stage.me.face); put(g, g => {
        for (const b of B) { const o = ease(b.o), s = b.up, sway = Math.sin(t * 1.4 + b.z) * .05; if (!b.on && !open) here(g, tip(b)[0], tip(b)[1], 27 * k, A * .8, t + b.z); if (o < 1) pic(g, 'bud2', b.x, b.y - s * 3 * k, 50 * k * (1 + .05 * Math.sin(t * 3 + b.z)), { a: A * (1 - o), ay: 1, sy: -s, rot: s * -.14 + sway }); if (o > 0) pic(g, 'sprout', b.x, b.y - s * 3 * k, 92 * k * o, { a: A, ay: 1, sy: -s, rot: sway }); }
        g.save(); g.transform(1, tilt / bw, 0, 1, 0, 0); pic(g, 'branch', W / 2, H * .37 - tilt / 2 * W / bw, bw, { a: A }); g.restore();
      }); } };
  }

  // 무지개: 비 갠 하늘의 희미한 활을 손으로 이어 긋는다. 왼쪽이든 오른쪽이든 먼저 짚은 쪽에서 시작한다
  const BOW = ['#e8505a', '#f59a40', '#ffdd55', '#5fc87a', '#4db4e6', '#5a72dc', '#9a6cd2'];
  function arch({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), r = W * .33, R1 = W * .485, y0 = H * .56; let u = 0, dir = 0, said = 0; stage.home = [cx, H * .52];
    const P = (t, r) => { const a = Math.PI * (1 + (dir < 0 ? 1 - t : t)); return [cx + Math.cos(a) * r, y0 + Math.sin(a) * r]; };
    const go = (x, y) => { const d = Math.hypot(x - cx, y - y0); if (d < r * .52 || d > r * 1.5) return; let q = y > y0 ? (x < cx ? 0 : 1) : (Math.atan2(y - y0, x - cx) + Math.PI) / Math.PI; if (!dir || u < .02) dir = q > .5 ? -1 : 1; if (dir < 0) q = 1 - q; if (q > u && q < u + .22) { u = q; const p = P(u, r); v.wipe(p[0], p[1], 58 * k); const z = u * 7 | 0; if (z > said) { said = z; Sound.glow(z + 1); Sound.buzz(8); } if (u > .96) { u = 1; reveal(); } } };
    return { down: go, move: go, tick() {},
      draw(g, dt, open, clear) { const A = fade(open, clear * .7), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 140 * k, .22 + .4 * u, stage.me.face); put(g, g => {
        const bow = a => pic(g, 'rainbow', cx, y0, R1 * 2, { a, ay: 1 }); bow(A * .20);
        if (u > 0) { g.save(); g.beginPath(); g.moveTo(cx, y0 + 2); dir < 0 ? g.arc(cx, y0 + 2, R1 * 1.2, TAU - Math.PI * u, TAU) : g.arc(cx, y0 + 2, R1 * 1.2, Math.PI, Math.PI * (1 + u)); g.clip(); bow(A * .96); g.restore(); }
        for (let i = 0; i < 14; i++) { const q = (i + .5) / 14, p = P(q, r + (h1(i) - .5) * W * .26); if (q > u) bit(g, 'bubble', p[0], p[1], (7 + h1(i + 9) * 8) * k, A * (.4 + .4 * Math.sin(t * 2.4 + i * 2))); }
        if (!open) for (const p of u > 0 ? [P(u, r)] : [P(0, r), P(1, r)]) here(g, p[0], p[1], 34 * k, A, t);
      }); } };
  }
  const h1 = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };

  // 수박: 물에 뜬 수박이 두드릴 때마다 통통 밀려난다. 다섯 번이면 쪼개지고 그 뒤에 숨은 아이가 나온다
  function slice({ W, H, k, cx, cy, px, v, reveal }) {
    const put = pixel(W, H, px), r = 74 * k, m = { x: cx, y: cy, vx: 0, vy: 0, a: 0, w: .1 }, seeds = []; let n = 0, pop = 0, ring = 0, wait = .5;
    return {
      down(x, y) { if (n >= 5) return; const d = Math.hypot(x - m.x, y - m.y); if (d > r * 1.3) { ring = 1e-3; return Sound.drip && Sound.drip(); } n++; ring = 1e-3; Sound.glow(n * 2 - 1); Sound.buzz(n === 5 ? 30 : 16); const a = d > 4 ? Math.atan2(m.y - y, m.x - x) : R() * TAU, f = 330 * k; m.vx += Math.cos(a) * f + (cx - m.x) * 1.2; m.vy += Math.sin(a) * f * .8 + (cy - m.y) * 1.2; m.w = (R() - .5) * 5;
        if (n === 5) { m.vx = m.vy = 0; Sound.splash(); for (let i = 0; i < 26; i++) { const a = R() * TAU, s = (90 + R() * 260) * k; seeds.push({ x: m.x, y: m.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90 * k, a: R() * 6, t: 1.1, red: i % 3 === 0 }); } } },
      tick(dt) { const q = Math.exp(-dt * 1.9); m.vx *= q; m.vy *= q; m.w *= q; m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.w * dt; if (m.x < r || m.x > W - r) { m.x = clamp(m.x, r, W - r); m.vx *= -.7; } if (m.y < H * .2 + r * .3 || m.y > H * .72) { m.y = clamp(m.y, H * .2 + r * .3, H * .72); m.vy *= -.7; } stage.home = [m.x, m.y + 24 * k]; if (n === 5 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (n === 5) pop += dt; put(g, g => {
        if (A > 0) { const y = m.y + Math.sin(t * 1.8) * 5 * k; if (ring) { ring += dt * 1.6; if (ring < 1) pic(g, 'ripple', m.x, y + r * .5, r * 2 * (1 + ring * .9), { a: A * (1 - ring), sy: 1.2 }); }
          under(g, m.x, y + r * .86, r * 2.1, A * .34);
          if (n < 5) { shadow(g, m.x + 66 * k * Math.sin(t * .9), y + 46 * k, 120 * k, .42 * A, Math.cos(t * .9)); g.translate(m.x, y); g.rotate(m.a + Math.sin(t * 1.3) * .06); pic(g, 'melon', 0, 0, r * 2.08, { a: A }); if (n) { g.beginPath(); if (n < 4) g.ellipse(-r * .04, -r, r * .42, r * (.35 + n * .5), 0, 0, TAU); else g.rect(-r * 2, -r * 2, r * 4, r * 4); g.clip(); pic(g, 'crack', 0, 0, r * 2.12, { a: A }); } }
          else for (const s of [-1, 1]) { const p = Math.min(1, pop); pic(g, 'half', m.x + s * ease(p) * 84 * k, y + p * 24 * k, r * 2, { a: A, sx: s, rot: s * (.9 - .55 * p) }); } }
      }); put(g, g => { for (let i = seeds.length; i--;) { const b = seeds[i]; b.t -= dt; b.vy += 380 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 5; if (b.t <= 0) { seeds.splice(i, 1); continue; } if (b.red) pic(g, 'chunk', b.x, b.y, 26 * k, { a: Math.min(1, b.t * 2), rot: b.a }); else bit(g, 'petal1', b.x, b.y, 13 * k, Math.min(1, b.t * 2), b.a, 0, '#2a1718'); } }); } };
  }

  // 번개: 먼 번개가 부드럽게 번질 때 물속의 그림자가 잠깐 보인다. 어두워진 뒤 그 자리를 누른다. 틀리면 같은 자리를 다시 보여 준다
  function storm({ W, H, k, px, v, reveal, tip }) {
    const put = pixel(W, H, px), hits = []; let n = 0, t = -.6, zig = null, p = null, near = 0;
    const place = () => { let q, i = 0; do q = [W * (.2 + R() * .6), H * (.30 + R() * .38)]; while (p && Math.hypot(q[0] - p[0], q[1] - p[1]) < W * .34 && ++i < 30); p = q; stage.home = p; near = 0; bolt(); };
    const bolt = () => { zig = [W * (.22 + R() * .56), H * (.26 + R() * .08), R() < .5 ? -1 : 1, (R() - .5) * .3]; };
    place();
    return {
      down(x, y) { if (n > 2 || t < .1) return; if (Math.hypot(x - p[0], y - p[1]) < 74 * k) { n++; Sound.glow(n * 3); Sound.buzz(20); v.wipe(p[0], p[1], 78 * k); hits.push({ x: p[0], y: p[1], t: 0 }); if (n === 3) return reveal(); place(); t = -.9; } else { near++; hits.push({ x, y, t: 0, no: 1 }); Sound.drip && Sound.drip(); if (t > .9) t = -.25; } },
      tick(dt) { t += dt; if (t > 4.4) { t = 0; bolt(); } },
      draw(g, dt, open, clear) { const A = fade(open, clear); put(g, g => { const up = clamp(t / .28, 0, 1), f = t < 0 ? 0 : up * Math.exp(-Math.max(0, t - .5) * 2.6); // 눈이 부시지 않게 천천히 밝아졌다 잦아든다
        if (!open && f > .01) { const o = g.createLinearGradient(0, 0, 0, H); o.addColorStop(0, `rgba(196,200,250,${.55 * f})`); o.addColorStop(1, `rgba(140,150,220,${.22 * f})`); g.fillStyle = o; g.fillRect(0, 0, W, H); for (const [c, a, w] of [['#ffd84a', .7, 1.05], ['#fffbe0', 1.6, 1]]) pic(g, 'bolt', zig[0], -10, zig[1] * w, { a: Math.min(1, f * a), ay: 0, sx: zig[2] * 1.15, rot: zig[3], tint: c }); shadow(g, p[0], p[1], (150 + Math.min(3, near) * 14) * k, Math.min(.9, f * 1.3), p[0] > W / 2 ? -1 : 1); }
        for (let i = hits.length; i--;) { const b = hits[i]; b.t += dt * 1.5; if (b.t > 1) { hits.splice(i, 1); continue; } if (b.no) pic(g, 'ripple', b.x, b.y, (40 + 70 * b.t) * k, { a: (1 - b.t) * .7, sy: 1.6 }); else { pic(g, 'brushring', b.x, b.y, (90 + 130 * b.t) * k, { a: 1 - b.t, tint: '#ffe45a', rot: b.t }); for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + .5, q = (40 + 46 * b.t) * k; bit(g, 'bolt', b.x + Math.cos(a) * q, b.y + Math.sin(a) * q, 34 * k, 1 - b.t, a, 0, '#ffe45a'); } } }
        if (!open) for (let i = 0; i < 3; i++) pic(g, 'dab', W / 2 + (i - 1) * 26 * k, H * .80, 17 * k, { a: A * (i < n ? 1 : .4), tint: i < n ? '#ffe45a' : '#aab4e6' }); }); } };
  }

  // 산호: 가만히 누르고 기다리면 움츠린 산호 가지가 하나씩 자란다. 손이 크게 움직이면 잠깐 멈출 뿐 닫히지는 않는다
  function reef({ W, H, k, px, v, reveal }) {
    const put = pixel(W, H, px), C = []; let f = 0, on = null, shy = 0, said = 0;
    for (let i = 0; i < 8; i++) { const u = i / 7, e = Math.abs(u - .5) * 2; C.push({ x: W * (.04 + .92 * u), y: H * (.99 - .05 * h1(i)), s: Math.min(H * .30, W * .52) * (.62 + .34 * e + .14 * h1(i + 4)), c: 1 + i * 2 % 3, f: h1(i + 2) < .5 ? -1 : 1, at: h1(i * 3 + 1), z: i }); } C.sort((a, b) => a.y - b.y); stage.home = [W * .5, H * .36];
    return {
      down(x, y) { on = [x, y]; shy = 0; }, up() { on = null; }, move(x, y) { if (!on) return; if (Math.hypot(x - on[0], y - on[1]) > 26 * k) { shy = .5; on = [x, y]; } },
      tick(dt) { if (shy > 0) shy -= dt; else if (on) { f = Math.min(1, f + dt / 3.6); const q = f * 6 | 0; if (q > said) { said = q; Sound.glow(q); Sound.buzz(7); v.wipe(W * .5 + (R() - .5) * W * .5, H * (.3 + R() * .3), 46 * k); } if (f >= 1) reveal(); } stage.home = [W * .5 + Math.sin(stage.t * .7) * W * .2, H * mix(.30, .46, f)]; },
      draw(g, dt, open, clear) { const A = open ? Math.max(.0, 1 - clear * .7) : 1, t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 140 * k, .10 + .5 * f, stage.me.face); put(g, g => {
        for (const c of C) { const o = ease(clamp((f - c.at * .8) * 5, 0, 1)), w = { ay: 1, sx: c.f, rot: Math.sin(t * .8 + c.z * 1.7) * .035 }; pic(g, 'coral' + c.c, c.x, c.y, c.s * .84 * (1 + .1 * o), { ...w, a: A * (1 - o) }); pic(g, 'open' + c.c, c.x, c.y, c.s * (.9 + .1 * o), { ...w, a: A * Math.min(1, o * 1.6) }); }
        if (on && !open) { pic(g, 'brushring', on[0], on[1], 112 * k, { a: .4 * A, tint: '#fff6e8' }); g.save(); g.beginPath(); g.moveTo(on[0], on[1]); g.arc(on[0], on[1], 80 * k, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.clip(); pic(g, 'brushring', on[0], on[1], 118 * k, { a: A, tint: shy > 0 ? '#e8a086' : '#cf4f3c' }); g.restore(); }
      }); } };
  }

  // 단풍: 물을 덮은 낙엽을 손으로 밀어 치운다. 잎은 밀린 쪽으로 미끄러져 간다
  function rake({ W, H, k, cx, cy, px, v, reveal }) {
    const put = pixel(W, H, px), ORDER = [1, 2, 3, 4, 5];
    const L = Array.from({ length: 74 }, (_, i) => ({ x: W * ((i % 8 + .5 + (R() - .5) * .9) / 8), y: H * (.17 + .62 * ((i / 8 | 0) + .5 + (R() - .5) * .9) / 9.3), r: (30 + R() * 16) * k, a: R() * 6, w: 0, vx: 0, vy: 0, c: R() * 5 | 0 })); let last = null, n0 = 0, out = 0;
    const inside = b => ((b.x - cx) / (W * .36)) ** 2 + ((b.y - cy) / (H * .20)) ** 2 < 1; n0 = L.filter(inside).length;
    const push = (x, y) => { const f = last || [x, y], dx = x - f[0], dy = y - f[1], d = Math.hypot(dx, dy), z = 62 * k; for (const b of L) { const u = d > 1 ? clamp(((b.x - f[0]) * dx + (b.y - f[1]) * dy) / (d * d), 0, 1) : 0, X = b.x - f[0] - dx * u, Y = b.y - f[1] - dy * u, e = Math.hypot(X, Y); if (e < z) { const s = (1 - e / z); b.vx += dx * 7 * s + X / (e + 1) * 190 * k * s; b.vy += dy * 7 * s + Y / (e + 1) * 190 * k * s; b.w += (R() - .5) * 5 * s; } } if (d > 6) v.wipe(x, y, 40 * k); if (R() < .16) Sound.tap(); last = [x, y]; };
    return { down(x, y) { last = null; push(x, y); }, move: push, up() { last = null; },
      tick() { if (L.filter(inside).length <= Math.max(3, n0 * .16)) { Sound.buzz(20); reveal(); } },
      draw(g, dt, open, clear) { const A = open ? Math.max(0, 1 - clear * .45) : 1, e = Math.exp(-dt * 2.6); for (const b of L) { b.vx *= e; b.vy *= e; b.w *= e; if (open) { b.vx += (b.x - cx) * dt * 2.4; b.vy += (b.y - cy) * dt * 2.4; } const s = Math.hypot(b.vx, b.vy), M = 520 * k; if (s > M) { b.vx *= M / s; b.vy *= M / s; } b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; } if (A > 0) put(g, g => { for (const b of L) { if (b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) continue; pic(g, 'maple' + ORDER[b.c], b.x, b.y + Math.sin(stage.t * 1.2 + b.a) * 2 * k, b.r * 2.3, { a: A, rot: b.a }); } }); } };
  }

  // 노을: 해를 잡아 물 쪽으로 천천히 내린다. 하늘빛이 바뀌고 해가 물에 닿으면 빛길을 따라 베타가 온다
  function sunset({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .20, y1 = H * .52, r = 44 * k; let y = y0, want = y0, grab = 0, said = 0; stage.home = [cx, H * .66];
    let evening = null; MythArt.back('duskb', f => { evening = f; }); let day = null; MythArt.back('dusk', f => { day = f; });
    return { down(x, z) { grab = y - z; want = y; }, move(x, z) { want = Math.max(want, clamp(z + grab, y0, y1 + r * .5)); },
      tick(dt) { y = Math.min(y + 150 * k * dt, Math.max(y, want)); const u = (y - y0) / (y1 - y0), q = u * 6 | 0; if (q > said) { said = q; Sound.glow(q); Sound.buzz(7); } if (u >= .98) { v.wipe(cx, H * .62, 80 * k); reveal(); } },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t, u = clamp((y - y0) / (y1 - y0), 0, 1); if (open) y += 60 * k * dt; if (A <= 0) return; put(g, g => {
        // 낮 그림 위에 저녁 그림이 짙어진다. 해는 물가의 선 아래로 가려진다
        g.globalAlpha = A; if (day) day(g, W, H); g.globalAlpha = A * ease(u); if (evening) evening(g, W, H); g.globalAlpha = 1; const sun = (y, a, sy) => { pic(g, 'sun', cx, y, r * 2.1, { a: a * (1 - u * .85), sy }); pic(g, 'sunset', cx, y, r * 2.1, { a: a * u, sy }); };
        g.save(); g.beginPath(); g.rect(0, 0, W, y1); g.clip(); glowAt(g, cx, y, r * 3.6, '255,206,120', .6 * A); sun(y, A, 1); if (!open && u < .9) here(g, cx, y, r * 1.35, A * .8, t); g.restore();
        for (let i = 0; i < 4; i++) { const q = i / 3, w = (60 + 90 * u) * k * (.6 + .5 * q) * (1 + .06 * Math.sin(t * 1.7 + i * 1.9)); if (q > .25 + u) continue; pic(g, 'glint', cx + Math.sin(t + i * 2.3) * 5 * k, y1 + (4 + i * 46) * k, w, { a: A * (.95 - q * .35), ay: 0, sy: 1.1, tint: u > .5 ? '#ffdf9c' : '#f4b45c' }); }
        if (!open) shadow(g, stage.me.x, Math.max(y1 + 40 * k, stage.me.y), 130 * k, (.12 + .5 * u) * A, stage.me.face);
      }); } };
  }

  // 불씨: 톡톡 부채질하면 물속 숯이 달아오른다. 쉬면 조금 식지만 켜진 만큼은 지킨다
  function embers({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .64, B = [], ST = Array.from({ length: 11 }, (_, i) => ({ x: cx + (i % 6 - (i > 5 ? 2 : 2.5)) * 38 * k + (h1(i) - .5) * 14 * k, y: y0 + (i > 5 ? -24 : 0) * k + h1(i + 5) * 8 * k, r: (26 + h1(i + 9) * 8) * k, z: i })).sort((a, b) => a.y - b.y); let f = 0, puff = 0, said = 0; stage.home = [cx, H * .40];
    const spark = n => { for (let i = 0; i < n; i++) B.push({ x: cx + (R() - .5) * 170 * k, y: y0 - 20 * k, vx: (R() - .5) * 60 * k, vy: -(70 + R() * 190) * k, t: .7 + R() * .8, r: (1.6 + R() * 2.6) * k }); };
    return { down(x, y) { f = Math.min(1, f + .115); puff = 1; spark(9); Sound.tap(); Sound.buzz(10); const q = f * 5 | 0; if (q > said) { said = q; Sound.glow(q * 2 - 1); v.wipe(cx + (R() - .5) * 150 * k, H * (.34 + R() * .14), 54 * k); } if (f >= 1) { spark(40); reveal(); } },
      tick(dt) { f = Math.max(said / 5, f - dt * .07); },
      draw(g, dt, open, clear) { const A = open ? Math.max(0, 1 - clear * .8) : 1, t = stage.t; puff = Math.max(0, puff - dt * 3); if (!open) shadow(g, stage.me.x, stage.me.y, 140 * k, .16 + .5 * f, stage.me.face); put(g, g => {
        if (A > 0) { glowAt(g, cx, y0, (120 + 130 * f + 20 * puff) * k, '255,140,50', (.16 + .44 * f) * A);
          for (const i of [0, 4, 1, 3, 2]) { const h = (18 + 172 * f * (1 - Math.abs(i - 2) * .2) + 26 * puff) * k * (1 + .08 * Math.sin(t * 6 + i * 2)); if (h > 20 * k) pic(g, 'blaze', cx + (i - 2) * 42 * k, y0 + 8 * k, h, { a: A * .92, ay: 1, sx: (i % 2 ? -1 : 1) * (.92 + .08 * Math.sin(t * 5 + i)), rot: Math.sin(t * 3.2 + i) * .07 }); }
          for (const s of ST) { const n = 1 + s.z % 2, q = clamp(f * 1.15 + .10 * Math.sin(t * 2.6 + s.z), 0, 1), o = { rot: s.z * 2.1 + h1(s.z), sx: s.z % 3 ? 1 : -1 }; under(g, s.x, s.y + s.r * .7, s.r * 2.3, A * .5, '#140a0c'); pic(g, 'coal' + n, s.x, s.y, s.r * 2.2, { ...o, a: A }); pic(g, 'ember' + n, s.x, s.y, s.r * 2.2, { ...o, a: A * q }); } }
        for (let i = B.length; i--;) { const b = B[i]; b.t -= dt; b.x += (b.vx + Math.sin(t * 5 + i) * 20 * k) * dt; b.y += b.vy * dt; if (b.t <= 0) { B.splice(i, 1); continue; } bit(g, 'dab', b.x, b.y, b.r * 3, Math.min(1, b.t * 2), 0, 0, b.t > .6 ? '#ffe28a' : '#ff8a2c'); }
      }); } };
  }

  // 먹물: 한지 위의 점선을 붓으로 따라 그리면 베타 그림이 된다. 순서와 방향은 상관없다
  const FISH = [[-.16,-.91],[-.25,-.90],[-.34,-.87],[-.40,-.82],[-.39,-.76],[-.34,-.70],[-.32,-.62],[-.34,-.54],[-.41,-.51],[-.50,-.52],[-.59,-.53],[-.69,-.53],[-.77,-.50],[-.84,-.44],[-.88,-.37],[-.92,-.28],[-.95,-.19],[-.98,-.11],[-.98,-.02],[-.96,.08],[-.94,.17],[-.92,.26],[-.88,.34],[-.84,.43],[-.80,.50],[-.74,.56],[-.66,.60],[-.57,.62],[-.49,.63],[-.43,.68],[-.40,.75],[-.36,.83],[-.29,.87],[-.20,.88],[-.11,.87],[-.02,.85],[.07,.82],[.15,.77],[.22,.71],[.30,.67],[.38,.66],[.45,.61],[.51,.54],[.55,.46],[.59,.37],[.62,.29],[.66,.20],[.72,.15],[.80,.11],[.88,.06],[.94,0],[.94,-.08],[.88,-.14],[.80,-.19],[.72,-.24],[.63,-.27],[.54,-.30],[.45,-.32],[.38,-.37],[.33,-.44],[.29,-.53],[.26,-.61],[.21,-.69],[.15,-.77]];   // 먹 그림의 윤곽(그림 너비의 반을 1로 본 자리)
  function brush({ W, H, k, cx, cy, px, v, reveal }) {
    const put = pixel(W, H, px), z = Math.min(W * .47, H * .26), C = FISH.map(p => ({ x: cx + p[0] * z, y: cy + p[1] * z, on: 0 })), N = 320 / z, c = el('canvas', { width: 640, height: 640 }), m = c.getContext('2d'); m.lineCap = 'round'; m.lineJoin = 'round'; m.strokeStyle = '#000';
    const o = el('canvas', { width: 640, height: 640 }), q = o.getContext('2d'); let last = null, n = 0, said = 0, wait = 0, rest = 0, wet = 1; const ST = []; stage.home = [cx, cy];
    const mark = (x, y) => { const f = last || [x, y], dx = x - f[0], dy = y - f[1], d2 = dx * dx + dy * dy; m.lineWidth = 62 * k * N; line(m, [[320 + (f[0] - cx) * N, 320 + (f[1] - cy) * N], [320 + (x - cx) * N + .1, 320 + (y - cy) * N]]); m.stroke(); wet = 1; ST.push({ x, y, t: 1, r: R() * 6 }); if (ST.length > 40) ST.shift(); last = [x, y]; let hit = 0; for (const c of C) if (!c.on) { const u = d2 > 1 ? clamp(((c.x - f[0]) * dx + (c.y - f[1]) * dy) / d2, 0, 1) : 0; if (Math.hypot(c.x - f[0] - dx * u, c.y - f[1] - dy * u) < 30 * k) { c.on = 1; n++; hit = 1; } } const q = n / C.length * 9 | 0; if (q > said) { said = q; Sound.glow(q); Sound.buzz(6); } if (hit && n >= C.length * .90 && !wait) wait = 1; };
    return { down(x, y) { last = null; mark(x, y); }, move(x, y) { if (last && Math.hypot(x - last[0], y - last[1]) > 3) mark(x, y); }, up() { last = null; }, tick(dt) { if (wait) { rest = Math.min(1, rest + dt * 2.2); if ((wait -= dt) <= 0) { wait = 1; reveal(); } } },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; if (wet) { wet = 0; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 640, 640); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; pic(q, 'inkfish', 320, 320, 640); }
        // 붓이 지나간 자리에서만 먹 그림이 드러나고, 다 그리면 안쪽까지 먹이 번져 채워진다
        put(g, g => { pic(g, 'inkfish', cx, cy, z * 2, { a: A * (.09 + .16 * n / C.length + .75 * ease(rest)) }); g.globalAlpha = A; g.drawImage(o, cx - z, cy - z, z * 2, z * 2); for (const s of ST) if ((s.t -= dt * 1.6) > 0) pic(g, 'dab', s.x, s.y, 46 * k, { a: A * s.t * .34, rot: s.r, tint: '#2a2c34' });
          for (const c of C) if (!c.on) bit(g, 'dab', c.x, c.y, 11 * k, A * (.7 + .25 * Math.sin(t * 2.4)), 0, 0, '#a4482c'); if (!open && !n) here(g, C[50].x, C[50].y, 28 * k, A, t); if (wait || open) pic(g, 'seal', W * .80, cy + z * 1.06, 50 * k, { a: A * Math.max(rest, open ? 1 : 0), rot: -.05 }); }); } };
  }

  // 청자: 물속에 흩어진 조각을 끌어다 맞춘다. 제자리 가까이 가면 저절로 붙고, 이은 자리에 금이 흐른다
  function mend({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), r = Math.min(W * .29, H * .19), y0 = H * .40, c0 = [r * .10, -r * .06], ang = [-1.75, -.35, 1.15, 2.75], jag = ang.map(() => [.3, .62].map(() => (R() - .5) * .24)), edge = i => { const a = ang[i % 4], e = [Math.cos(a) * r, Math.sin(a) * r]; return [c0, ...jag[i % 4].map((j, q) => { const t = [.34, .68][q]; return [mix(c0[0], e[0], t) - Math.sin(a) * j * r, mix(c0[1], e[1], t) + Math.cos(a) * j * r]; }), e]; };
    const spots = [null, [W * .80, H * .66], [W * .48, H * .735], [W * .18, H * .65]], P = ang.map((_, i) => { const b = ang[i] + (i < 3 ? ang[i + 1] - ang[i] : ang[0] + TAU - ang[3]) / 2, m = [Math.cos(b) * r * .6, Math.sin(b) * r * .6]; const s = spots[i]; return { i, m, dx: s ? s[0] - cx - m[0] : 0, dy: s ? s[1] - y0 - m[1] : 0, rot: s ? [0, .9, -.8, .7][i] : 0, on: !s, gl: 0 }; }); let hold = null, n = 1, wait = .8; stage.home = [cx, y0 + 20 * k];
    const path = (g, i) => { const A1 = edge(i), B1 = edge(i + 1), e = i < 3 ? ang[i + 1] : ang[0] + TAU; g.beginPath(); A1.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.arc(0, 0, r, ang[i], e); B1.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); };
    return {
      down(x, y) { const q = P.filter(p => !p.on).map(p => [p, Math.hypot(cx + p.m[0] + p.dx - x, y0 + p.m[1] + p.dy - y)]).sort((a, b) => a[1] - b[1])[0]; if (q && q[1] < 82 * k) { hold = { p: q[0], ox: q[0].dx - x, oy: q[0].dy - y }; Sound.tap(); } },
      move(x, y) { if (!hold) return; const p = hold.p; p.dx = x + hold.ox; p.dy = y + hold.oy; if (Math.hypot(p.dx, p.dy) < 34 * k) { p.on = 1; p.dx = p.dy = 0; hold = null; n++; Sound.glow(n * 2); Sound.buzz(18); v.wipe(cx + p.m[0], y0 + p.m[1], 50 * k); } }, up() { hold = null; },
      tick(dt) { if (n === 4 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; put(g, g => { g.translate(cx, y0); if (!open) { under(g, 0, r * .98, r * 2, A * .3); pic(g, 'plate', 0, 0, r * 2, { a: A * .28 }); }
        for (const p of [...P].sort((a, b) => b.on - a.on || (hold && a === hold.p) - (hold && b === hold.p))) { const d = Math.hypot(p.dx, p.dy), u = p.rot * clamp((d - 30 * k) / (200 * k), 0, 1); g.save(); g.translate(p.m[0] + p.dx, p.m[1] + p.dy + (p.on ? 0 : Math.sin(t * 1.4 + p.i * 2) * 3 * k)); g.rotate(u); g.translate(-p.m[0], -p.m[1]); if (!p.on) { g.globalAlpha = A * .28; g.fillStyle = '#05201c'; g.save(); g.translate(4 * k, 9 * k); path(g, p.i); g.fill(); g.restore(); } g.save(); path(g, p.i); g.clip(); pic(g, 'plate', 0, 0, r * 2.02, { a: A }); g.restore(); if (!p.on) { path(g, p.i); g.globalAlpha = A * .8; g.strokeStyle = '#54786a'; g.lineWidth = 1.3 * k; g.stroke(); } g.restore(); }
        g.lineJoin = 'round'; for (let i = 0; i < 4; i++) if (P[i].on && P[(i + 3) % 4].on) { P[i].gl = Math.min(1, P[i].gl + dt * 1.8); const E1 = edge(i); g.globalAlpha = A * P[i].gl; for (const [c, w] of [['#7c5a20', 7.4], [tex(g, 'gold'), 5.8]]) { g.strokeStyle = c; g.lineWidth = w * k; line(g, E1); g.stroke(); } }
      }); } };
  }

  // ---------- 떠다니는 것(만나는 물속과 어항에서 같이 쓴다). (그리개, x, y, 크기, 진하기, 픽셀인지, 저마다의 수 0~9, 시각) ----------
  // 모두 art/myth-mote.webp의 그림이다. petal, lamp, bead, leafMote는 환상의 정원도 쓴다
  const { bits, light: lamp, zap, maple: leafMote } = MythArt, petal = (cols, long = 1.9) => bits('petal1', cols, long * 2.4), bead = cols => (g, x, y, r, a, px, z) => { const c = cols[(z * 7 | 0) % cols.length]; bit(g, 'dab', x, y, r * 2.3, a * .8, z, px, c); if (!px) bit(g, 'bubble', x, y, r * 2.8, a, 0, 0); };
  const leafy = bits('leaf1', ['#8fbf5a', '#6fa048', '#c6e59a'], 5), smoke = (g, x, y, r, a, px, z, t) => bit(g, 'wisp', x, y, r * 8, a * .7, Math.sin(t * .5 + z) * .3, px, '#2a2a30', z > 4.5 ? 1 : -1), twig = bits('twig', ['#e58a6a', '#cf5a50', '#ffc2b4'], 5, .3);

  // ---------- 언제, 어디서 ----------
  // rate(n): 만날 수 있는 모험을 n번 했을 때의 확률. 한 곳에서만 만나는 아이는 조금 높다. now가 있으면 '어디로 갈까요' 창에 알린다
  const K = {
    leaf: { scene: buds, when: T => se() === 0 && S().slot === 0 && Land.trips() >= 3, rate: n => .05 + .03 * n, title: '가지 끝에 봄이 왔어요', tip: '잎눈을 톡톡 눌러요', hand: [[.33, .40], 'tap'], hint: '봄 아침의 물가', now: '봄 아침에만 만나요', text: '지느러미가 갓 돋은 잎 같아요. 배지느러미 끝은 덩굴손처럼 말려 있어요.', back: '새순이 돋는 물가로 돌아가요.',
      water: ['rgba(196,222,160,.50)', 'rgba(92,140,96,.62)', 'rgba(34,74,58,.80)'], veil: { cols: ['#d6e6bc', '#a3c596', '#64917a'], line: ['#f4fbe2', '#4f7f5e'] }, mote: leafy, fall: 1 },
    bow: { scene: arch, first: 1, when: T => S().day > 1 && Weather.of(S().day - 1) === 'rain' && !Weather.now() && S().slot < 3 && thaw(T), rate: n => .16 * (n + 1), title: '비가 갠 물 위예요', tip: '무지개를 따라 그어요', hand: [[.12, .56], 'tap'], hint: '비가 온 다음 날', now: '비가 갠 날에만 만나요', text: '꼬리에 일곱 빛깔이 둥글게 떠요. 옆구리에도 무지개가 한 줄 흘러요.', back: '비가 갠 물가로 돌아가요.',
      water: ['rgba(214,232,246,.55)', 'rgba(128,172,206,.62)', 'rgba(56,96,140,.76)'], veil: { cols: ['#dfeaf2', '#b4cddf', '#7fa3c0'], line: ['#ffffff', '#6f94b4'] }, mote: bead(BOW), fall: -1 },
    melon: { scene: slice, when: T => se() === 1 && S().slot === 1 && at(T, 'wash', 'farm', 'field', 'lotus'), rate: n => .07 + .04 * n, get title() { return se() === 1 ? '수박이 둥둥 떠 있어요' : '여름이 두고 간 수박이에요'; }, tip: '수박을 톡톡 두드려요', hand: [[.5, .44], 'tap'], hint: '여름 낮, 마을 가까운 물가', now: '여름 낮, 마을 가까운 물가에서만 만나요', text: '줄무늬 껍질을 입었고, 지느러미를 펴면 잘 익은 수박 한 조각이에요.', back: '시원한 여름 물가로 돌아가요.',
      water: ['rgba(150,222,226,.50)', 'rgba(52,150,168,.62)', 'rgba(16,84,108,.80)'], veil: { cols: ['#a4dede', '#5fb6c2', '#2f8197'], line: ['#eaffff', '#257086'] }, mote: petal(['#2a1718', '#ee5a52', '#2a1718'], 1.5), fall: -1 },
    bolt: { scene: storm, when: T => se() === 1 && at(T, 'falls', 'mill'), rate: n => .09 + .05 * n, title: '먼 하늘이 번쩍여요', tip: '번쩍할 때 보인 자리를 눌러요', hint: '여름의 폭포와 물레방앗간', get now() { return `여름, ${Land.LIST.some(l => l.id === 'falls' && Land.open(l)) ? '폭포와 ' : ''}물레방앗간에서만 만나요`; }, text: '먹구름 같은 몸에 노란 번개가 쳐요. 놀라지 마세요, 따끔하지 않아요.', back: '물살이 센 곳으로 돌아가요.',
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
