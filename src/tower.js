// 어항 쌓기. 좌우로 오가는 어항을 톡 치면 내려앉는다. 딱 맞으면 안의 베타가 지느러미를 활짝 펴고, 다섯 번 이어 맞으면 물방울이 하나 돌아온다
// 높아질수록 빨라지고, 어항이 작아지고, 탑이 흔들린다. 빗나간 아이는 물방울을 타고 둥실 떠간다(다치지 않는다). 세 번 빗나가면 끝
// S.play.tower = { best: 층, star }
const Tower = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', MARK = { t: [15, 30], r: [12, 28] }, SPAN = 60, LOSE = 3, LIVES = 3, KEEP = 5, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, u) => a.map((x, i) => Math.round(x + (b[i] - x) * u)), mix = (L, u) => { u = clamp(u, 0, 1) * (L.length - 1); const i = Math.min(L.length - 2, u | 0); return `rgb(${lerp(L[i], L[i + 1], u - i)})`; };
  const HIGH = [[191, 220, 224], [150, 196, 222], [238, 178, 150], [98, 92, 150], [30, 38, 84], [16, 20, 52]], LOW = [[246, 236, 208], [214, 232, 232], [252, 218, 170], [214, 140, 150], [66, 74, 130], [34, 40, 88]];   // 낮, 노을, 밤

  // 어항 하나. x는 가운데, y는 바닥
  function jar(g, j, x, y, t, k) {
    const P = px(), w = j.w, h = j.h, l = x - w / 2, top = y - h, fill = top + h * .17, wob = Math.exp(-(t - j.t) * 2.4) * 7 * k * Math.min(1, Math.max(0, t - j.t) * 9), ink = P ? '#22303f' : 'rgba(58,92,104,.85)';
    const wave = u => fill + Math.sin(u * 5 + t * 5) * wob + Math.sin(u * 7 + t * 1.7) * 1.2 * k;
    const own = Pics.art('tank' + (j.kind || 1)), T = own === null ? Pics.art('tank') : own, glaze = () => { g.save(); g.globalAlpha *= .16; g.fillStyle = j.tint[1]; g.fillRect(l + w * .05, top + h * .2, w * .9, h * .62); g.restore(); };
    if (T) { g.imageSmoothingEnabled = !P; if (own) g.drawImage(T.im, T.x, T.y, T.w, T.h, l, top, w, h); else { const e = T.w * .3, d = Math.min(w * .4, e * h / T.h); g.drawImage(T.im, T.x, T.y, e, T.h, l, top, d, h); g.drawImage(T.im, T.x + e, T.y, T.w - 2 * e, T.h, l + d - .5, top, w - 2 * d + 1, h); g.drawImage(T.im, T.x + T.w - e, T.y, e, T.h, l + w - d, top, d, h); } glaze(); } else {
    g.fillStyle = P ? '#d9eef0' : 'rgba(240,250,250,.5)'; g.fillRect(l, top, w, h); g.beginPath(); g.moveTo(l, y); for (let i = 0; i <= 10; i++) g.lineTo(l + w * i / 10, wave(i / 10)); g.lineTo(l + w, y); g.closePath();
    if (P) g.fillStyle = j.tint[1]; else { const q = g.createLinearGradient(0, fill, 0, y); q.addColorStop(0, j.tint[0]); q.addColorStop(1, j.tint[1]); g.fillStyle = q; } g.fill();
    g.fillStyle = P ? '#c9a66b' : 'rgba(212,184,132,.95)'; g.beginPath(); g.moveTo(l, y); g.lineTo(l, y - 7 * k); g.quadraticCurveTo(x, y - 12 * k, l + w, y - 6 * k); g.lineTo(l + w, y); g.fill();
    g.strokeStyle = P ? '#3f7d4d' : '#6b9a5b'; g.lineWidth = 3 * k; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = j.leaf > 0 ? l + (9 + i * 6) * k : l + w - (9 + i * 6) * k; g.beginPath(); g.moveTo(a, y - 6 * k); g.quadraticCurveTo(a + Math.sin(t * 1.6 + i) * 5 * k, y - h * .28, a + Math.sin(t * 1.6 + i + 1) * 6 * k, y - h * (.36 + i * .07)); g.stroke(); } }
    const open = clamp((j.happy - t) * 3, 0, 1), im = open > .01 ? j.open() : j.pic(), z = Math.min(w * .84, h * 1.18) * (1 + open * .1); Play.wave(g, im, x + Math.sin(t * .8 + j.ph) * Math.max(0, w - z) * .4, y - h * .43 + Math.sin(t * 1.5 + j.ph) * 2 * k, z, Math.cos(t * .8 + j.ph) > 0 || open > .01 ? 1 : -1, t + j.ph);
    if (j.star && Math.sin(t * 3 + j.ph) > 0) { g.fillStyle = '#fff3b0'; const a = l + w * (.2 + .6 * ((j.ph * 7 + Math.floor((t * 3 + j.ph) / TAU) * .37) % 1)), b = top + h * .35, r = 5 * k * Math.sin(t * 3 + j.ph); g.beginPath(); g.moveTo(a, b - r); g.lineTo(a + r * .3, b - r * .3); g.lineTo(a + r, b); g.lineTo(a + r * .3, b + r * .3); g.lineTo(a, b + r); g.lineTo(a - r * .3, b + r * .3); g.lineTo(a - r, b); g.lineTo(a - r * .3, b - r * .3); g.fill(); }
    if (T) return; g.strokeStyle = ink; g.lineWidth = P ? 4 : 2.4 * k; g.lineJoin = 'round'; g.strokeRect(l, top, w, h); g.lineWidth = P ? 6 : 4 * k; g.strokeStyle = P ? '#4d7484' : 'rgba(150,190,198,.95)'; g.beginPath(); g.moveTo(l - 2 * k, top); g.lineTo(l + w + 2 * k, top); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(l + 8 * k, top + h * .28); g.lineTo(l + 8 * k, top + h * .62); g.stroke();
  }

  // 어항에 들어갈 아이들: 내가 키운 아이가 먼저, 그 사이에 처음 보는 아이
  function crowd() {
    const mine = S().fish.filter(f => !Health.sick(f)).sort(() => Math.random() - .5), all = [...Core.ALL_STAMPS].filter(s => /^(color|tail|pat|finp|ear)/.test(s.key)).sort(() => Math.random() - .5).slice(0, 9), L = [], lazy = f => { let a, b; return { f, pic: () => a = a || View.snap(f, 132, 99, { flare: .5 }), open: () => b = b || View.snap(f, 132, 99, { flare: 1 }) }; };
    all.forEach((s, i) => { if (mine.length && i % 2 === 0) L.push({ ...lazy(mine[(i / 2) % mine.length]), mine: 1 }); const f = BookArt.sample(s.key); L.push({ ...lazy(f), star: Genes.tier(f) >= 3 }); }); return L;
  }

  function play() {
    Home.arena(Home.cur(), .3); stage.hideMe = 1; Sound.ambient('play'); Play.round('tower'); stage.world(1, 1, (g, W, H) => { g.fillStyle = px() ? '#bfdce0' : '#e9ecdc'; g.fillRect(0, 0, W, H); });
    const W = stage.W, H = stage.H, k = Math.min(W / 390, H / 600), jh = 66 * k, wide = 152 * k, L = [], air = [], kids = crowd(), land = new Image(), mode = Play.mode(), STAR = MARK[mode], LV = Play.level('tower', mode), HD = Play.hard(LV), UP = Math.round(70 * HD), SP = Math.round(SPAN * (1 - .5 * HD)), top0 = Play.best('tower', mode), old = top0 ? top0.best : 0, clouds = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), y: 380 + i * 150 + Math.random() * 90, z: .6 + Math.random() * .8, v: .006 + Math.random() * .012 })), stars = Array.from({ length: 60 }, () => [Math.random(), Math.random(), Math.random()]);
    let ground0 = null, slips = 0; land.onload = () => { const c = document.createElement('canvas'), h = Math.round(land.naturalHeight * .73), sn = Core.season(), miss = Scenes.miss; c.width = land.naturalWidth; c.height = h; const g = c.getContext('2d'); if (sn) { g.save(); g.translate(0, -land.naturalHeight * .27); Scenes.paint(g, 'field1', land.naturalWidth, land.naturalHeight, { phase: 1, season: sn, style: View.style }); g.restore(); if (Scenes.miss !== miss) return setTimeout(land.onload, 200); } else g.drawImage(land, 0, -land.naturalHeight * .27); g.globalCompositeOperation = 'destination-out'; const e = g.createLinearGradient(0, 0, 0, h * .16); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, c.width, h * .16); ground0 = c; }; land.src = `art/flow/${View.style}-field1.webp`;
    const skies = [1, 2, 3, 4].map(i => { const m = new Image(); m.src = `art/flow/${View.style}-sky${i}.webp`; return m; }), has = m => m.complete && m.naturalWidth; let cur = null, fall = null, lives = LIVES, run = 0, cam = 0, over = 0, done = false, ph = 0, passed = false, held = 0, hitAt = -9, far = 0, left = SP, begun = false;
    const TINT = [['rgba(196,230,234,.8)', 'rgba(130,190,200,.9)'], ['rgba(206,234,220,.8)', 'rgba(142,196,172,.9)'], ['rgba(208,222,244,.8)', 'rgba(146,172,214,.9)']], P2 = ['#8fcbd6', '#93cdb4', '#9db8e0'], tint = i => px() ? [P2[i], P2[i]] : TINT[i];
    const drops = el('div', { class: 'tdrops', 'aria-label': '남은 물방울' }), show = () => drops.replaceChildren(...Array.from({ length: LIVES }, (_, i) => el('i', { class: i < lives ? 'on' : '' })));
    const stop = () => { if (done) return; if (!L.length) { done = true; clean(); Home.enter(); return; } finish(); }, clean = () => { stage.on = {}; stage.hideMe = 0; stage.goal = null; };
    const hud = Play.hud(stop, mode === 'r' ? drops : null, old || undefined, { lv: LV, marks: STAR, ...(mode === 'r' ? { fill: 1 } : { clock: SP }), gain: { k: 'tower', at: [1, ...STAR], unit: '층' } }); show(); Play.tip('tower', '딱 맞는 자리에서 톡 눌러 쌓아요', 'tap');
    const n = () => L.length, up = () => L.length + UP, high = () => L.length ? L[L.length - 1].top : 0, ground = H - 58 * k;
    // 탑의 흔들림: 높이 올라갈수록, 삐뚤게 쌓을수록 크다
    const lean = () => L.length ? Math.abs(L[L.length - 1].x) : 0, amp = () => clamp((up() - 7) * 1.5, 0, 30 + 14 * HD) * k + Math.min(12 * k, lean() * .12), bend = h => high() ? amp() * Math.sin(stage.t * (1.05 + Math.min(.5, up() * .008))) * Math.min(1, h / Math.max(high(), 1)) ** 1.6 : 0;
    const at = j => W / 2 + j.x + bend(j.base), topX = () => L.length ? W / 2 + L[L.length - 1].x + bend(high()) : W / 2, topW = () => L.length ? L[L.length - 1].w : wide * 1.5;
    function next() {
      const i = n() + (LIVES - lives) + slips, c = kids[i % kids.length], rest = (n() + 1) % 10 === 0, w = rest ? wide * 1.12 : Math.max(90 * k, wide * (1 - Math.min(.3, up() * .007)) * (n() < 4 ? 1 : [1, .88, .78][Math.random() * 3 | 0])); c.pic();
      cur = { ...c, kind: rest ? 5 : 1 + i % 4, w, h: jh * (rest ? 1.12 : w < 110 * k ? .92 : 1), tint: tint(i % 3), ph: Math.random() * 6, leaf: Math.random() - .5, happy: 0, t: -9 }; ph = Math.random() < .5 ? -Math.PI / 2 : Math.PI / 2; setTimeout(() => { if (!done) c.open(); }, 260);
    }
    // 빠르기: 조금씩 오르되, 열 층마다 넓은 어항이 와서 한숨 돌린다. 열다섯 층부터는 가끔 멈칫하거나 서두른다
    const speed = () => (1.7 + Math.min(2.6, up() * .034)) * (n() > 14 && Math.sin(n() * 5.3) > .45 ? 1.22 : 1), curX = () => W / 2 + Math.sin(ph) * ((Fit.wide ? Math.min(W, 460 * k) : W) / 2 - Math.min(cur.w * .42, 60 * k));
    const bar = () => mode === 'r' ? (run % KEEP) / KEEP : left / SP;
    function drop() { begun = true; if (!cur || fall || over || done) return true; if (held > stage.t) return true; fall = { ...cur, x: curX(), y: 104 * k + cur.h, vy: 260 * k, rot: 0 }; cur = null; Sound.dash(); return true; }
    function settle(dx) {
      const j = fall, fine = Math.max(5, 9.5 - up() * .09) * k, hit = Math.abs(dx) < fine, y = ground - high() + cam; fall = null;
      const prev = L[L.length - 1], base = high(); L.push({ ...j, x: hit ? (prev ? prev.x * .8 : 0) : (prev ? prev.x : 0) + dx, base, top: base + j.h, t: stage.t, happy: hit ? stage.t + 1.5 : 0 }); held = stage.t + .1; hitAt = stage.t; const X = topX(), over2 = Math.abs(dx) / (prev ? prev.w : wide * 1.5);
      if (hit) { run++; Sound.snap(Math.min(9, run - 1)); Sound.buzz(22); Sound.heat(Math.min(1, run / 8)); Juice.stop(45 + Math.min(4, run) * 10); Juice.shake(.32 + Math.min(5, run) * .06); for (const s of [-1, 1]) Juice.burst(X + s * j.w * .46, y, 5 + Math.min(6, run), { v: 150 + run * 14, up: 60 }); Juice.ring(X, y - j.h / 2, 80 + run * 8); Juice.say(run > 1 ? `딱! ×${run}` : '딱!', X, y - j.h - 12 * k, { c: '#ffe48a', z: 1.1 + Math.min(6, run) * .07 }); if (run % KEEP === 0) { Juice.cheer(run / KEEP - 1); Juice.party(); for (const q of L) q.happy = stage.t + 1.8; Sound.good(); if (mode === 't') { left = Math.min(SP, left + 4 - Math.round(3 * HD)); Juice.say(`+${4 - Math.round(3 * HD)}초`, W / 2, H * .5, { c: '#c9f7d4', t: 1, at: 'screen' }); } else if (lives < LIVES) { lives++; show(); } L.forEach((q, i) => { q.x *= .5; }); } }
      else { run = 0; Sound.heat(0); Juice.shake(.25 + Math.min(.35, Math.abs(dx) / (90 * k))); Sound.bonk(); Sound.buzz(10); Juice.burst(X, y, 6, { kind: 'dot', col: ['#fff', '#dff3f6'], v: 110, r: 5, life: .5 }); if (over2 > .36) Juice.say('아슬아슬!', X, y - j.h - 12 * k, { c: '#ffc0ae', z: 1.1 }); }
      if (n() % 10 === 0) { Juice.say(n() + '층', W / 2, H * .4, { z: 2.4, c: '#ffe48a', t: 1.2, up: 10, at: 'screen' }); Sound.good(); } if (old && !passed && n() > old) { passed = true; Juice.party(); }
      hud.set(n(), bar()); next();
    }
    function miss() { const j = fall; fall = null; run = 0; if (mode === 'r') { lives--; show(); } else { left -= LOSE; slips++; Juice.say(`-${LOSE}초`, W / 2, H * .5, { c: '#ffc0ae', z: 1.3, at: 'screen' }); } Sound.bonk(); Sound.buzz(50); air.push({ ...j, t0: stage.t, vx: (j.x < topX() ? -1 : 1) * 70 * k }); Juice.shake(.8); hud.set(n(), mode === 'r' ? 0 : bar()); if (lives <= 0) { Sound.no(); Juice.stop(120); bow(); } else next(); }
    // 끝나면 카메라가 물러나 쌓은 탑을 땅에서 꼭대기까지 한눈에 보여 준다
    const wideZ = () => Math.min(1, H * .6 / (high() + jh));
    function bow() { over = 1; cur = null; const good = n() > (old || 1e9), c0 = cam, tall = n() > 5, T = tall ? 2.5 : 1.1; if (tall) for (const q of L) q.happy = stage.t + 9; Juice.end(good ? '새 기록!' : n() + '층!', finish, { time: T, good, y: tall ? .2 : .42, go: (dt, t) => { const u = tall ? clamp((t - .35) / 1.2, 0, 1) : 0, e = u * u * (3 - 2 * u); far = e; cam = c0 * (1 - e); for (const a of air) { a.x += a.vx * dt; a.y -= 95 * k * dt; } } }); }
    next(); hud.set(0, mode === 'r' ? 0 : 1);
    stage.bits = []; stage.on = { dry: 1, idle: false, tap: () => true, down: drop, get gap() { return cur ? curX() - topX() : null; }, get floor() { return n(); },
      tick: dt => {
        if (done) return; if (mode === 't' && begun && !over) { left -= dt; hud.set(n(), bar()); if (left <= 0 && !fall) { if (!n()) { done = true; clean(); Home.enter(); return; } Sound.good(); bow(); } } if (cur) ph += speed() * dt; const want = Math.max(0, high() - (ground - H * .66)); cam += (want - cam) * (1 - Math.exp(-dt * 6));
        if (fall) { fall.vy += 3000 * k * dt; fall.y += fall.vy * dt; const y = ground - high() + cam; if (fall.y >= y && !fall.gone) { const dx = fall.x - topX(); if (Math.abs(dx) < topW() * .5 + (L.length ? 2 * k : 0)) { fall.y = y; settle(dx); } else fall.gone = 1; } else if (fall.gone) { fall.rot += dt * 2.4 * Math.sign(fall.x - topX()); if (fall.y > y + jh * 1.1) miss(); } }
        for (const a of air) { a.x += a.vx * dt; a.y -= 95 * k * dt; } while (air.length && stage.t - air[0].t0 > 7) air.shift();
      },
      under: g => {
        const P = px(), up = cam / (jh * 46), dark = clamp((up - .5) * 2.6, 0, 1), q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, mix(HIGH, up)); q.addColorStop(1, mix(LOW, up)); g.fillStyle = q; g.fillRect(0, 0, W, H);
        if (dark && !has(skies[2])) for (const [a, b, c] of stars) { g.globalAlpha = dark * (.45 + .55 * Math.abs(Math.sin(stage.t * (.6 + c) + c * 9))); g.fillStyle = '#fff6d8'; const r = (P ? 2.4 : 1 + c * 1.6); g.fillRect(a * W, (b * H + cam * .05) % H, r, r); } g.globalAlpha = 1;
        if (up > .85 && !has(skies[3])) { const y = H * .3 + (1.25 - up) * -H * .5, r = 54 * k, art = Pics.fit(g, 'moon', W * .76, y, r * 2.1, r * 2.1); if (!art) { g.fillStyle = '#fdf0c4'; g.beginPath(); g.arc(W * .76, y, r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(222,200,150,.5)'; if (!art) for (const [a, b, c] of [[-.3, -.2, .2], [.25, .3, .26], [.1, -.45, .13]]) { g.beginPath(); g.arc(W * .76 + a * r, y + b * r, c * r, 0, TAU); g.fill(); } }
        if (skies.some(has)) { const at = clamp((up - .02) / .3, 0, 3), i = Math.min(3, at | 0), put = (m, a, n) => { if (!has(m) || a <= 0) return; const z = Math.max(W / m.naturalWidth, H * 1.2 / m.naturalHeight), w = m.naturalWidth * z, h = m.naturalHeight * z, go = clamp((at - n + 1) / 2, 0, 1); g.globalAlpha = a; g.imageSmoothingEnabled = !P; g.drawImage(m, (W - w) / 2, -(h - H) * (1 - go), w, h); g.globalAlpha = 1; }; put(skies[i], 1, i); if (i < 3) put(skies[i + 1], clamp((at - i - .55) / .45, 0, 1), i + 1); }
        if (ground0) { if (Fit.wide) { Wide.tile(g, ground0, land, W, H, cam, P); } else { const lh = land.naturalHeight * W / land.naturalWidth, y = H - lh + cam * .8 + lh * .27; if (y < H) { g.imageSmoothingEnabled = !P; g.drawImage(ground0, 0, y, W, lh * .73); } } }
        for (const c of clouds) { const y = H * .5 - c.y * k + cam * .55, x = ((c.x + stage.t * c.v) % 1.4 - .2) * W; if (y < -60 || y > H + 60) continue; g.save(); g.globalAlpha = .92 - dark * .5; const art = Pics.fit(g, 'cloud', x, y, 104 * c.z * k, 65 * c.z * k); g.restore(); if (art) continue; g.fillStyle = `rgba(255,253,246,${.72 - dark * .5})`; for (const [a, b, r] of [[-30, 4, 16], [-10, -6, 23], [16, -2, 19], [36, 6, 13]]) { g.beginPath(); g.arc(x + a * c.z * k, y + b * c.z * k, r * c.z * k, 0, TAU); g.fill(); } }
      },
      draw: (g, dt) => {
        const P = px(), t = stage.t; g.save(); const y0 = ground + cam; if (far) { const z = 1 + (wideZ() - 1) * far; g.translate(W / 2, ground); g.scale(z, z); g.translate(-W / 2, -ground); }
        if (y0 < H + 40 * k && !Pics.fit(g, 'bench', W / 2, y0 + 22 * k, wide * 1.75, 68 * k)) { g.fillStyle = P ? '#7a5433' : '#a97c4f'; g.strokeStyle = P ? '#22303f' : '#6d4a2b'; g.lineWidth = P ? 4 : 2.4 * k; const w = wide * 1.55; g.fillRect(W / 2 - w / 2, y0, w, 13 * k); g.strokeRect(W / 2 - w / 2, y0, w, 13 * k); for (const s of [-1, 1]) { g.fillRect(W / 2 + s * w * .4 - 6 * k, y0 + 13 * k, 12 * k, 44 * k); g.strokeRect(W / 2 + s * w * .4 - 6 * k, y0 + 13 * k, 12 * k, 44 * k); } }
        // 내 최고 높이에 줄을 그어 둔다. 조금만 더 가면 닿는 것이 보인다
        if (old > 2) { const y = y0 - old * jh * .98; if (y > -20 && y < H) { g.setLineDash([8 * k, 7 * k]); g.lineWidth = 3 * k; g.strokeStyle = passed ? '#ffe48a' : 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]); g.font = `700 ${15 * k}px ${Juice.face()}`; g.textAlign = 'left'; g.lineWidth = 4; g.strokeStyle = 'rgba(28,58,68,.8)'; g.strokeText('최고 ' + old, 10 * k, y - 7 * k); g.fillStyle = '#ffe48a'; g.fillText('최고 ' + old, 10 * k, y - 7 * k); } }
        for (let i = L.length - 1; i >= 0; i--) { const j = L[i], y = y0 - j.base; if (!far && (y < -10 || y - j.h > H + 10)) continue; /* 내려앉은 힘이 아래 어항으로 차례로 전해져 출렁인다 */ const e = t - hitAt - (L.length - 1 - i) * .045, sq = e > 0 && e < .5 ? Math.sin(e / .5 * TAU * 1.2) * Math.exp(-e * 7) * .16 / (1 + (L.length - 1 - i) * .55) : 0; g.save(); g.translate(at(j), y); g.scale(1 + sq, 1 - sq); jar(g, j, 0, 0, t, k); g.restore(); }
        if (cur) { const x = curX(), y = 104 * k + cur.h; g.strokeStyle = P ? '#22303f' : '#8a6b45'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y - cur.h - 22 * k); g.moveTo(x - cur.w * .46, y - cur.h); g.lineTo(x, y - cur.h - 22 * k); g.lineTo(x + cur.w * .46, y - cur.h); g.stroke(); jar(g, cur, x, y, t, k); }
        if (fall && !fall.gone) { g.strokeStyle = P ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.42)'; g.lineWidth = 3 * k; for (const s of [-.36, 0, .36]) { const a = fall.x + s * fall.w, len = Math.min(70 * k, fall.vy * .05); g.beginPath(); g.moveTo(a, fall.y - fall.h - 6 * k); g.lineTo(a, fall.y - fall.h - 6 * k - len); g.stroke(); } }
        if (fall) { g.save(); g.translate(fall.x, fall.y - fall.h / 2); g.rotate(fall.rot); jar(g, fall, 0, fall.h / 2, t, k); g.restore(); }
        for (const a of air) { const r = 40 * k * Math.min(1, (t - a.t0) * 5); Play.wave(g, a.pic(), a.x, a.y, r * 1.5, a.vx > 0 ? 1 : -1, t); Foam.draw(g, a.x, a.y, r, 1); }
        g.restore();
      } };
    function finish() {
      if (done) return; done = true; clean(); const N = n(), star = N >= STAR[1] ? 3 : N >= STAR[0] ? 2 : 1, best = Play.keep('tower', mode, N, star), high = Play.best('tower', mode).best, coin = Play.pay('tower', star); Core.love(Home.cur(), 1); Core.save();
      const c = el('canvas', { width: 660, height: 380, style: 'width:100%;display:block' }), g = c.getContext('2d'), last = L.slice(-4), s = 660 / W, q = g.createLinearGradient(0, 0, 0, 380), up = cam / (jh * 46); q.addColorStop(0, mix(HIGH, up)); q.addColorStop(1, mix(LOW, up)); g.fillStyle = q; g.fillRect(0, 0, 660, 380); g.scale(s, s); if (last.length) { const mid = last.reduce((a, j) => a + j.x, 0) / last.length; let y = 384 / s; for (const j of last) { jar(g, { ...j, happy: 1e9, t: -9 }, W / 2 + j.x - mid, y, stage.t, k); y -= j.h; } }
      Home.enter(); Play.result({ lv: LV, name: '어항 쌓기', pic: c, star, big: N + '층', best, top: high + '층', coin, goal: [N, STAR, '층', high], again: play });
    }
  }
  return { play };
})();
