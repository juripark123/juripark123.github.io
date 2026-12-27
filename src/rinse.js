// 물갈이 한 장면. 스펀지로 유리의 이끼를 닦는 동안 헌 물이 관으로 빠지고, 다 닦으면 맑은 새 물이 차오른다
// Rinse.start(stage, { ev, progress, washed, end }) 가 돌려주는 stop()으로 언제든 끝낸다. 그림: art/flow/{wc,px}-rinse.webp
const Rinse = (() => {
  const px = () => View.style === 'px', TOP = .14, FOOT = .985, LOW = .37, DONE = .76, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = Math.random;
  const SPOT = { wc: { sponge: [0, 0, 236, 169], jug: [238, 0, 236, 223], tube: [476, 0, 104, 270] }, px: { sponge: [0, 0, 46, 33], jug: [48, 0, 62, 59], tube: [112, 0, 27, 70] } }, sheets = {};
  const sheet = st => { if (!sheets[st]) { const i = sheets[st] = new Image(); i.onload = () => { i.ok = 1; }; i.onerror = () => { setTimeout(() => { delete sheets[st]; }, 20000); }; i.src = `art/flow/${st}-rinse.webp`; } return sheets[st]; };
  const tool = (g, id, x, y, size, turn = 0) => { const st = View.style, im = sheet(st), a = SPOT[st][id]; if (!im.ok) return; const k = size / Math.max(a[2], a[3]), w = a[2] * k, h = a[3] * k; g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.drawImage(im, ...a, -w / 2, -h / 2, w, h); g.restore(); };

  const mags = {}, magnet = () => mags[View.style] ||= Object.assign(new Image(), { src: `art/ui/${View.style}-magnet.webp` });

  // ---------- 이끼 ----------
  // 물에 번진 물감 같은 얇은 막. 베타가 비쳐 보인다. keep(x, y)는 그 자리에 얼마나 끼었는지(0~1)
  const noise = seed => { const N = 64, T = new Float32Array(N * N); let r = seed * 7919 % 2147483647; for (let i = 0; i < T.length; i++) T[i] = (r = r * 16807 % 2147483647) / 2147483647; const q = v => v * v * (3 - 2 * v), at = (x, y) => T[(y & 63) * N + (x & 63)];
    const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = q(x - i), v = q(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }; return (x, y) => one(x, y) * .56 + one(x * 2.1 + 9, y * 2.1 + 4) * .28 + one(x * 4.3 + 3, y * 4.3 + 17) * .16; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function film(c, seed, keep, thick = 1) {
    const w = c.width, h = c.height, g = c.getContext('2d'), I = g.createImageData(w, h), d = I.data, f = noise(seed), P = px(), u = 7.5 / Math.max(w, h * .8);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const q = keep(x / w, y / h); if (q <= 0) continue; const n = clamp((f(x * u, y * u) - .5) * 1.9 + .5, 0, 1), v = n * .62 + q * .38;
      if (P) { const s = v * 4 + BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5, l = clamp(Math.floor(s), 0, 3); if (q < .5 && n * q < .16) continue; const C = [[166, 186, 100, 62], [142, 170, 82, 108], [112, 148, 68, 152], [84, 122, 58, 186]][l]; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; d[i + 3] = C[3] * thick; }
      else { let rim = 0; for (const e of [.36, .56, .74]) rim = Math.max(rim, 1 - Math.abs(v - e) / .022); rim = Math.max(0, rim); const a = clamp(q * 2.2, 0, 1) * (.1 + v * .72 + rim * .09 + (R() - .5) * .05); d[i] = 164 - v * 74 - rim * 16; d[i + 1] = 182 - v * 56 - rim * 14; d[i + 2] = 104 - v * 46 - rim * 8; d[i + 3] = 255 * a * thick; }
    }
    g.putImageData(I, 0, 0); return c;
  }
  // 어항 화면 구석에 낀 이끼 한 점 (easy.js의 algae)
  const patch = (size, seed) => { const n = px() ? size / 2 : size * 1.5, c = el('canvas', { width: Math.round(n), height: Math.round(n) }), f = noise(seed + 40); return film(c, seed, (x, y) => { const e = Math.hypot(x - .5, y - .5) * 2; return clamp((1.02 - e - f(x * 3.4, y * 3.4) * .72) * 2.4, 0, 1); }, 1.1); };
  const brush = r => { const P = px(), n = Math.ceil(r * 2), c = el('canvas', { width: n, height: n }), g = c.getContext('2d'), I = g.createImageData(n, n), f = noise(5); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const e = Math.hypot(x + .5 - r, y + .5 - r) / r, v = clamp((1 - e - f(x / n * 9, y / n * 9) * .2) * (P ? 40 : 6), 0, 1); I.data[(y * n + x) * 4 + 3] = v * 255; } g.putImageData(I, 0, 0); return c; };

  function start(st, o) {
    const P = px(), W = st.w, H = st.h, k = W / 390, top = TOP * H, foot = FOOT * H, low = LOW * H, box = el('div', { class: 'rinse ui' }), fw = P ? 180 : 260, fh = Math.round(fw * (foot - top) / W);
    const moss = el('canvas', { class: 'rinse-moss', width: fw, height: fh, style: `top:${top}px;height:${foot - top}px` }), D = P ? .5 : Math.min(1.5, devicePixelRatio || 1), c = el('canvas', { class: 'rinse-top ui', width: Math.round(W * D), height: Math.round(H * D) }), g = c.getContext('2d'), m = moss.getContext('2d');
    film(moss, 1 + R() * 90 | 0, (x, y) => clamp(.24 + Math.pow(Math.abs(x - .5) * 2, 2.4) * .5 + Math.pow(1 - y, 5) * .5 + y * y * .34, 0, 1)); m.globalCompositeOperation = 'destination-out'; m.imageSmoothingEnabled = !P;
    const mag = !!(Core.S.health && Core.S.health.magnet), NEED = mag ? .4 : DONE, BR = fw * (mag ? .24 : .19), B = brush(BR), GX = 16, GY = 18, seen = new Uint8Array(GX * GY); let count = 0, hit = null, paw = null, last = null, press = 0, turn = 0, hum = 0, way = 0;
    let level = top, phase = 'wipe', t = 0, T = 0, quick = 1, murk = 1, tube = 0, jug = 0, over = false; const bits = [], rings = [], tx = W * .87, ty = H * .74, jx = W * .655;
    st.ebb = top; if (st.pane && st.glass) Decorate.pane(st, true); box.append(moss, c); st.box.append(box); sheet(View.style); if (mag) magnet();
    const share = () => count / seen.length, mark = (x, y) => { const r = BR * .86; for (let j = Math.max(0, Math.floor((y - r) / fh * GY)); j < GY && j <= (y + r) / fh * GY; j++) for (let i = Math.max(0, Math.floor((x - r) / fw * GX)); i < GX && i <= (x + r) / fw * GX; i++) { const q = j * GX + i; if (!seen[q] && Math.hypot((i + .5) / GX * fw - x, (j + .5) / GY * fh - y) < r) { seen[q] = 1; count++; } } };
    const at = e => { const r = c.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * W, 0, W), clamp((e.clientY - r.top) / r.height * H, 0, H)]; };
    function rub(e) {
      if (phase !== 'wipe') return; const p = at(e); paw = p; const x = p[0] / W * fw, y = (p[1] - top) / (foot - top) * fh, from = last || [x, y], L = Math.hypot(x - from[0], y - from[1]), n = Math.ceil(L / (BR * .3)) || 1;
      for (let i = 1; i <= n; i++) { const a = from[0] + (x - from[0]) * i / n, b = from[1] + (y - from[1]) * i / n; way += BR * .3; m.drawImage(B, Math.round(a - BR + Math.sin(way * .11) * BR * .07), Math.round(b - BR + (Math.sin(way * .13) + Math.sin(way * .053 + 2)) * BR * .11)); mark(a, b); }
      if (L > 2) { turn += (clamp((x - from[0]) / BR, -1, 1) * .22 - turn) * .3; for (let i = 0; i < Math.min(3, L / 9); i++) if (bits.length < 70) bits.push(R() < .55 ? { foam: 1, x: p[0] + (R() - .5) * 70 * k, y: p[1] + (R() - .5) * 46 * k, r: (2 + R() * 6) * k, a: 1, v: .9 + R() * .8 } : { x: p[0] + (R() - .5) * 60 * k, y: p[1] + (R() - .5) * 40 * k, vx: (R() - .5) * 50, vy: 20 + R() * 30, r: (1.4 + R() * 2.6) * k, a: 1, v: .3, s: R() * 7 }); }
      last = [x, y]; Sound.wipe(); o.progress(share() / NEED); if (share() >= NEED) washed();
    }
    function washed() { phase = 'lift'; t = 0; paw = null; st.goal = null; moss.style.opacity = 0; Sound.good(); Sound.buzz(30); o.washed(); if (st.calm) quick = 4; }
    c.onpointerdown = e => { if (phase !== 'wipe') { quick = 3; return; } last = null; press = 1; try { c.setPointerCapture(e.pointerId); } catch (_) {} rub(e); };
    c.onpointermove = e => { if (press) rub(e); }; c.onpointerup = c.onpointercancel = () => { press = 0; last = null; };
    if (o.ev && o.ev.type === 'pointerdown') { press = 1; try { c.setPointerCapture(o.ev.pointerId); } catch (e) {} rub(o.ev); }
    function tick(dt) {                                            // stage가 한 박자마다 부른다
      if (over) return; T += dt; t += dt * quick; const ease = (a, b, r) => a + (b - a) * (1 - Math.exp(-dt * r * quick));
      if (phase === 'wipe') { tube = ease(tube, 1, 5); level = ease(level, top + (low - top) * Math.min(1, share() / NEED), 2.6); if (paw) { const q = st.goal || [st.me.x, st.me.y], e = 1 - Math.exp(-dt * 3); st.goal = [q[0] + (paw[0] - q[0]) * e, q[1] + (Math.max(paw[1], level + 30 * k) - q[1]) * e]; } }   /* 베타가 닦는 손을 따라다닌다 */
      if (phase === 'lift') { tube = ease(tube, 0, 8); jug = ease(jug, 1, 9); level = ease(level, low, 9); if (t > .42) { phase = 'pour'; t = 0; hit = level; } }
      if (phase === 'pour') { const u = Math.min(1, t / 1.25), s = u * u * (3 - 2 * u); level = hit + (top - hit) * s; murk = 1 - s; hum -= dt; if (hum <= 0 && u < .9) { hum = .14; Sound.pour(); }
        const x = jx - 68 * k; if (u < .93) { for (let i = 0; i < 2; i++) if (bits.length < 90) bits.push({ foam: 1, up: 1, x: x + (R() - .5) * 34 * k, y: level + R() * 70 * k, vx: (R() - .5) * 90 * k, r: (1.6 + R() * 5) * k, a: 1, v: 1.1 + R() }); if (!rings.length || rings[rings.length - 1].p > .3) rings.push({ x, p: 0 }); }
        if (u >= 1) { phase = 'end'; t = 0; Sound.splash(); o.shine(); } }
      if (phase === 'end') { jug = ease(jug, 0, 9); if (t > .4) return finish(); }
      st.ebb = level; for (const b of bits) { b.a -= dt * b.v; if (b.foam) { b.y -= (b.up ? 46 : 10) * k * dt; b.x += (b.vx || 0) * dt; if (b.up && b.y < level) b.a = 0; } else { const dx = tx - b.x, dy = ty + 36 * k - b.y, L = Math.hypot(dx, dy) || 1, f = tube * (90 + 26000 / (L + 60)) * k; b.vx += (dx / L * f - b.vx) * dt * 2.2; b.vy += (dy / L * f - b.vy) * dt * 2.2; b.x += (b.vx + Math.sin(T * 5 + b.s) * 14) * dt; b.y += b.vy * dt; if (L < 16 * k) b.a = 0; } }
      for (let i = bits.length; i--;) if (bits[i].a <= 0) bits.splice(i, 1); for (const r of rings) r.p += dt * 1.5; while (rings[0] && rings[0].p > 1) rings.shift(); draw();
    }
    const wave = x => (Math.sin(x / W * 9 + T * 3.1) + Math.sin(x / W * 17 - T * 4.3) * .5) * (phase === 'pour' ? 3.2 : 1.3) * k;
    function draw() {
      const q = v => P ? Math.round(v / 2) * 2 : v; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const step = P ? 6 : 12, band = H * .013, side = 5 * k;
      const line = (dy, rev) => { if (rev) for (let x = W - side; x >= side - step; x -= step) g.lineTo(Math.max(side, x), q(level + dy + wave(x) * .6)); else for (let x = side; x <= W - side + step; x += step) g.lineTo(Math.min(W - side, x), q(level + dy + wave(x))); };
      if (level > top + 2) { g.fillStyle = 'rgba(255,251,238,.2)'; g.fillRect(side, top - 1, W - side * 2, level - top); g.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 11; i++) { const x = W * (.06 + i * .088), y = top + ((T * (14 + i * 7 % 9) + i * 53) % Math.max(20, level - top - 8)); g.fillRect(q(x), q(y), P ? 2 : 1.6 * k, (9 + i * 5 % 11) * k); } }      // 물이 빠진 유리에 흐르는 물방울
      const e = g.createLinearGradient(0, level, 0, foot); e.addColorStop(0, `rgba(${166 - 62 * (1 - murk) | 0},${190 + 26 * (1 - murk) | 0},${120 + 104 * (1 - murk) | 0},${(.17 + .02 * (1 - murk)) * Math.min(1, T * 4)})`); e.addColorStop(1, `rgba(${116 - 44 * (1 - murk) | 0},${148 + 40 * (1 - murk) | 0},${92 + 112 * (1 - murk) | 0},${(.22 - .06 * (1 - murk)) * Math.min(1, T * 4)})`);
      const out = phase === 'end' ? Math.max(0, 1 - t / .4) : 1; g.globalAlpha = out; g.fillStyle = e; g.beginPath(); line(0); g.lineTo(W - side, foot); g.lineTo(side, foot); g.fill(); g.globalAlpha = 1;
      g.beginPath(); line(-band * .2); line(band, true); g.closePath(); const s = g.createLinearGradient(0, level, 0, level + band); s.addColorStop(0, 'rgba(255,255,255,.7)'); s.addColorStop(1, murk > .5 ? 'rgba(206,224,170,.5)' : 'rgba(170,226,232,.5)'); g.fillStyle = s; g.fill(); g.strokeStyle = 'rgba(48,112,116,.5)'; g.lineWidth = P ? 2 : 1.2; g.beginPath(); line(band); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); line(-1); g.stroke();
      if (tube > .06) {                                              // 물 빼는 관: 위로 넘어가는 호스와 그 안을 지나는 헌 물
        const y = ty + (tube - 1) * H * 1.05, a = y - 50 * k, X = W + 12, hose = () => { g.beginPath(); g.moveTo(tx, a); g.lineTo(tx, H * .1); g.quadraticCurveTo(tx, H * .045, X, H * .05); g.stroke(); }; g.lineCap = 'butt';
        for (const [col, w] of [[P ? '#2f4a4a' : 'rgba(58,72,66,.85)', 13], ['#cfe9e6', 9.5]]) { g.strokeStyle = col; g.lineWidth = w * k; hose(); } g.strokeStyle = 'rgba(134,158,82,.8)'; g.lineWidth = 6 * k; hose(); g.strokeStyle = 'rgba(214,228,160,.95)'; g.lineWidth = 4 * k; g.setLineDash([5 * k, 17 * k]); g.lineDashOffset = T * 95 * k; hose(); g.setLineDash([]); tool(g, 'tube', tx, y, 124 * k);
      }
      for (const b of bits) { g.globalAlpha = clamp(b.a * 1.4, 0, 1); if (b.foam) { const r = b.r * (1.25 - b.a * .25); if (P) { const z = Math.max(2, Math.round(r / 2) * 2); g.fillStyle = '#f2fcfb'; g.fillRect(q(b.x - z), q(b.y - z / 2), z * 2, z); g.fillRect(q(b.x - z / 2), q(b.y - z), z, z * 2); } else { g.fillStyle = 'rgba(255,255,255,.62)'; g.strokeStyle = 'rgba(104,152,156,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x - r * .3, b.y - r * .35, r * .26, 0, 7); g.fill(); } }
        else { g.fillStyle = b.s > 3.5 ? '#6f8f44' : '#92ad5c'; if (P) g.fillRect(q(b.x), q(b.y), 4, 4); else { g.beginPath(); g.ellipse(b.x, b.y, b.r * 1.5, b.r, b.s + T, 0, 7); g.fill(); } } } g.globalAlpha = 1;
      if (jug > .02) {                                               // 새 물 주전자
        const bob = Math.sin(T * 9) * 1.5 * k, x = jx + (1 - jug) * W * .5, y = Math.max(H * .155, 82 * k) + bob, tip = [x - 68 * k, y + 21 * k]; if (phase === 'pour' && t < 1.2) { const fall = level + 4 * k, u = Math.min(1, t / .16), y1 = tip[1] + (fall - tip[1]) * u, w = 7 * k * Math.min(1, (1.25 - t) / .3); for (const [col, z, dx] of [['rgba(60,138,158,.55)', w + 1.6 * k, 0], ['#a9e2ec', w, 0], ['rgba(255,255,255,.85)', w * .3, -w * .32]]) { g.fillStyle = col; g.beginPath(); g.moveTo(q(tip[0] + dx + z * .6), tip[1]); g.quadraticCurveTo(tip[0] + dx - 9 * k + z, tip[1] + 6 * k, q(tip[0] + dx - 7 * k + z), y1); g.lineTo(q(tip[0] + dx - 7 * k - z), y1); g.quadraticCurveTo(tip[0] + dx - 10 * k - z, tip[1] + 2 * k, q(tip[0] + dx - z * .6), tip[1] - 2 * k); g.fill(); } }
        tool(g, 'jug', x, y, 140 * k, (1 - jug) * .5);
      }
      for (const r of rings) { g.strokeStyle = `rgba(255,255,255,${.85 * (1 - r.p)})`; g.lineWidth = P ? 2 : 1.8; g.beginPath(); g.ellipse(r.x, level + 3 * k, (10 + r.p * 78) * k, (2 + r.p * 5) * k, 0, 0, 7); g.stroke(); }
      if (phase === 'wipe') { const u = .5 - Math.cos(T * 4.189) / 2, p = paw || [W * .5 - 46 + u * 104, $('#ui').clientHeight * .5 - 30 * k + u * 34]; const y = p[1] + (press ? Math.sin(T * 24) * 1.2 * k : 0); if (mag && magnet().naturalWidth) { g.save(); g.translate(p[0], y); g.rotate(turn); g.imageSmoothingEnabled = !P; g.drawImage(magnet(), -46 * k, -46 * k, 92 * k, 92 * k); g.restore(); } else tool(g, 'sponge', p[0], y, 108 * k, turn); }
    }
    function finish() { if (over) return; over = true; st.ebb = 0; st.goal = null; box.remove(); if (st.pane && st.glass) Decorate.pane(st, true); o.end(phase !== 'wipe'); }
    tick(.016); return { stop: finish, tick, get phase() { return phase; } };
  }
  return { start, patch, warm: () => sheet(View.style) };
})();

// ===== 추운 날 어항 따뜻하게 =====
// 겨울에 추위가 찾아오는 사흘에만 오늘 줄에 나온다. 안 해도 나빠지는 것은 없다. 히터를 밀어 물이 알맞게 따뜻한 칸(24~27도)에 머물게 하면 웅크린 베타가 기운을 차린다
// 물은 천천히 데워지고 창으로 찬바람이 들어온다. S.warm = 이날 아침까지 밤 물이 식지 않는다, S.today.warm = 오늘 데웠음
const Warm = (() => {
  const S = () => Core.S, SNAP = [45, 50, 54], KEEP = 3, OK = [24, 27], LOW = 17, HIGH = 34, NEED = 5.5, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cold = d => { const y = (d - 1) % Core.YEAR + 1; return SNAP.includes(y) && d > 6; }, on = () => cold(S().day), safe = () => (S().warm || 0) >= S().day;
  let live = null;
  // 데우는 동안 베타의 모습: 차가울수록 지느러미를 접고 바닥에 가라앉아 느리다. 병과 지친 모습에 쓰는 값과 같다
  const look = f => { if (!live || live.f !== f || live.ended) return null; const c = clamp((23.5 - live.T) / 5, 0, 1); return { clamp: .85 * c, slow: .6 * c, low: .8 * c, hush: 0 }; };
  const well = () => { const c = Home.cur(); return Health.sick(c) ? S().fish.find(f => !Health.sick(f)) : c; };   // 보던 아이가 아프면 건강한 아이의 어항에서 한다
  function start() {
    if (!on() || S().today.warm) return; const w = well(); if (!w) return; if (w !== Home.cur()) { S().cur = S().fish.indexOf(w); window.place = ''; } if (window.place !== 'tank') { World.stageFull(); Home.enter(); }
    const f = stage.f, G = Easy.gauge('heater', '알맞게 따뜻한 시간'), my = live = { f, T: 18, heat: 0, ok: 0, t: 0, ended: 0 }; let gust = 0, next = 4.5, said = 0, was = 0; stage.rest = [.5, .6];
    const at = T => clamp((T - LOW) / (HIGH - LOW), 0, 1) * 100, fill = el('i', { class: 'wtnow' }), num = el('b', { class: 'wtnum' }), glass = el('div', { class: 'wtglass' }, el('i', { class: 'wtok', style: `left:${at(OK[0])}%;width:${at(OK[1]) - at(OK[0])}%` }), fill), say = el('p', { class: 'wtsay' }, '히터를 밀어 초록 칸에 머물게 해요');
    const knob = el('input', { type: 'range', min: 0, max: 100, value: 0, step: 1, class: 'wtheat', 'aria-label': '히터 세기', oninput: () => { my.heat = knob.value / 100; Easy.hand(null); } }), box = el('div', { class: 'wtbox ui' }, say, el('div', { class: 'row' }, num, glass), el('div', { class: 'row' }, pict('snow'), knob, pict('heater')));
    const frost = el('div', { class: 'wtfrost', 'aria-hidden': 'true' }); stage.box.append(frost); const stop = done => { if (my.ended) return; my.ended = 1; live = null; frost.remove(); stage.rest = null; Home.done(); if (done) { Easy.hearts(6); Easy.tell('heater', '따뜻해졌어요', '사흘 동안 밤에도 물이 식지 않아요'); } };
    Home.scene(G.box, () => stop()); $('#ui').append(box); { const u = $('#ui').getBoundingClientRect(), r = knob.getBoundingClientRect(); Easy.hand([(r.left - u.left + 14) / u.width, (r.top - u.top + r.height * .55) / u.height], 'slide'); } if (stage.me) stage.me.y = Math.max(stage.me.y, stage.h * .66);   // 손가락은 히터 손잡이를 가리킨다. 찬물의 베타는 처음부터 아래에 있다
   
    my.tick = dt => {
      if (my.ended) return; my.t += dt; next -= dt; if (next <= 0) { gust = 1.5; next = 4.8 + Math.random() * 1.6; Sound.wave ? Sound.wave() : Sound.splash(); for (let i = 0; i < 12; i++) stage.splash(stage.w * Math.random(), stage.h * (.16 + Math.random() * .3), 1, 'rgba(236,246,255,.95)'); } gust = Math.max(0, gust - dt);
      const goal = 16 + my.heat * 18; my.T += (goal - my.T) * (1 - Math.exp(-dt * .62)) - (gust ? 2.3 * dt : 0); my.T = clamp(my.T, 15, HIGH); const good = my.T >= OK[0] && my.T <= OK[1]; if (good) { my.ok += dt; if (!was) { Sound.pop(); Easy.hearts(2); } } was = good;
      const st = good ? 'ok' : my.T > OK[1] ? 'hot' : 'cool', c = clamp((23.5 - my.T) / 6, 0, 1); G.set(my.ok / NEED); fill.style.width = at(my.T) + '%'; num.textContent = (good ? Math.round(Math.max(OK[0], Math.min(OK[1], my.T))) : my.T < OK[0] ? Math.min(OK[0] - 1, Math.round(my.T)) : Math.max(OK[1] + 1, Math.round(my.T))) + '도'; box.dataset.at = st; frost.style.opacity = Math.max(c, gust * .5); const w = gust ? 'gust' : st; if (w !== said) { said = w; say.textContent = { gust: '찬바람이 들어와요', ok: '딱 좋아요', hot: '조금 뜨거워요. 살짝 줄여요', cool: my.t > 1.2 ? '아직 차가워요. 히터를 올려요' : '히터를 밀어 초록 칸에 머물게 해요' }[w]; }
      stage.rest = [.5, good ? .42 : my.T > OK[1] ? .3 : .74]; if (my.ok >= NEED) { finish(); stop(1); }
    };
    stage.on = { ...stage.on, tick: my.tick }; my.knob = v => { knob.value = v * 100; my.heat = v; };
  }
  function finish() {
    const s = S(); s.today.warm = 1; s.warm = s.day + KEEP; for (const f of s.fish) { Stress.calm(f, 14); Core.love(f, f === Home.cur() ? 2 : 1); } Core.save(); Sound.win(3);
  }
  const todo = () => on() && !S().today.warm && well() ? { pic: 'heater', name: '추운 날, 어항 따뜻하게 하기', fn: start, why: 'snow' } : null;
  return { on, cold, safe, look, todo, start, SNAP, get live() { return live; } };
})();
