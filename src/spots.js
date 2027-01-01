// 새 장소 넷의 대표 놀이. 틀과 보상은 scenic.js의 것을 그대로 쓰고 놀이만 LIST에 더한다
// 빨래터: 빨래 방망이(박자에 톡). 물레방앗간: 물레 돌리기(빙글빙글 끌기). 옛 양어장: 물길 긋기(선 긋기). 검은 물 숲: 등불로 찾기(비추기)
(() => {
  const R = Math.random, TAU = Math.PI * 2, pick = a => a[R() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = L => [...L].sort(() => R() - .5);
  const glow = (g, x, y, r, c) => { const s = g.createRadialGradient(x, y, 1, x, y, r); s.addColorStop(0, c); s.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const shadow = (g, x, y, a) => { g.fillStyle = 'rgba(40,50,40,.24)'; g.beginPath(); g.ellipse(x, y, a, a * .26, 0, 0, TAU); g.fill(); };

  // ---------- 빨래터: 방망이 두드리기. 줄어드는 고리가 빨래에 닿을 때 톡 ----------
  function bat(C) {
    const { W, H, k, lv, man } = C, X = W * .43, Y = H * .66, S = 250 * k, NEED = 6, COLOR = ['slabb', 'slabp', 'slabw'], beats = [], WIN = .17, SHOW = 1.05;
    let t = 0, at = 1.5, i = 0; while (at < 25) { const gap = Math.max(.5, .98 - lv * .03 - at * .012); beats.push({ at, i: i++ }); if (at > 6 && R() < .2 + lv * .03) beats.push({ at: at + gap / 2, i: i++ }), at += gap; at += gap; }
    const END = beats.at(-1).at + .5, all = beats.length; let n = 0, clean = 0, no = 0, swing = 0, squash = 0, pile = [], foam = [], slide = 0; man.hide = 1;
    const star = () => n >= all * .78 ? 3 : n >= all * .5 ? 2 : 1;
    return { star, score: () => n, beats, now: () => t, WIN, rise: 1, go: () => t / END,
      down() {
        const b = beats.filter(b => !b.off && Math.abs(b.at - t) < WIN * 1.5).sort((a, b) => Math.abs(a.at - t) - Math.abs(b.at - t))[0]; swing = 1; squash = 1;
        if (!b) { Sound.bonk ? Sound.bonk() : Sound.no(); return; }
        const e = Math.abs(b.at - t); b.off = 1; if (e > WIN) { Sound.pop(); C.say('조금 더!', X, Y - 96 * k, '#ffe0c0', .8); return; }
        n++; clean++; Sound.bite(Math.min(9, 1 + clean)); Sound.buzz(14); C.say(e < WIN * .45 ? '팡!' : '톡!', X, Y - 96 * k, e < WIN * .45 ? '#ffe48a' : '#fff', e < WIN * .45 ? 1.15 : .9); C.spark(X, Y - 30 * k, '#eafaff', 12);
        for (let j = 0; j < 3; j++) foam.push({ x: X + (R() - .5) * S * .6, y: Y - 26 * k + (R() - .5) * 26 * k, r: (10 + R() * 14) * k, p: R() * 6 });
        if (clean >= NEED) { clean = 0; no++; pile.push(1); slide = 1; Sound.good(); C.hero.act('joy'); C.spark(X, Y - 40 * k, '#ffffff', 26); foam = []; C.say('깨끗해요!', X, Y - 130 * k, '#c9f3ff', 1.1); }
      },
      tick(dt) { t += dt; swing = Math.max(0, swing - dt * 5.5); squash = Math.max(0, squash - dt * 6); slide = Math.max(0, slide - dt * 2.6); for (const b of beats) if (!b.off && t > b.at + WIN * 1.5) b.off = 1; for (const f of foam) f.y -= dt * 5 * k; C.set(n, 1 - t / END); if (t >= END) { if (star() === 3) C.hero.act('joy'); C.end(star()); } },
      draw(g) {
        for (let j = 0; j < Math.min(pile.length, 4); j++) C.pic(g, 'folded', W * .15, H * .9 - j * 34 * k, 82 * k, { foot: 1 });
        shadow(g, X, Y + S * .24, S * .5); g.save(); g.translate(X + slide * slide * -W * .7, Y); g.scale(1 + squash * .035, 1 - squash * .06); Pics.draw(g, COLOR[no % 3], S); g.restore();
        for (const f of foam) C.pic(g, 'bubble', f.x + Math.sin(C.t * 2 + f.p) * 2 * k, f.y, f.r * 2);
        for (const b of beats) { const u = (b.at - t) / SHOW; if (b.off || u > 1 || u < -.2) continue; const r = (54 + Math.max(0, u) * 92) * k, hot = Math.abs(b.at - t) < WIN; g.globalAlpha = clamp((1 - u) * 3, 0, 1); g.strokeStyle = hot ? '#ffd84f' : 'rgba(255,255,255,.92)'; g.lineWidth = (hot ? 7 : 4) * k; g.beginPath(); g.ellipse(X, Y - 26 * k, r, r * .5, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
        g.strokeStyle = 'rgba(40,70,84,.55)'; g.lineWidth = 2.5 * k; g.setLineDash([6 * k, 6 * k]); g.beginPath(); g.ellipse(X, Y - 26 * k, 54 * k, 27 * k, 0, 0, TAU); g.stroke(); g.setLineDash([]);
        // 방망이: 손잡이 끝을 축으로 돌아 빨래를 친다
        const a = -.12 - (1 - Math.cos(Math.min(1, swing * 1.5) * Math.PI)) / 2 * 1.32; g.save(); g.translate(Math.min(W * .74, X + 120 * k) /* 넓은 창에서도 방망이가 빨랫돌 곁에 */, Y + 18 * k); g.rotate(a); g.translate(0, -92 * k); Pics.draw(g, 'bat', 190 * k); g.restore();
      } };
  }

  // ---------- 물레방앗간: 물레 돌리기. 손가락으로 빙글빙글 돌려 알맞은 빠르기를 지킨다 ----------
  function wheel(C) {
    const { W, H, k, lv, man } = C, X = W / 2, Y = H * .45, S = Math.min(W * .72, H * .42), TIME = 25, WIDE = Math.max(1, 1.5 - lv * .06), MAX = 11, FILL = 2.6; let t = 0, w = 0, a = 0, last = null, push = 0, idle = 0, good = 0, bag = 0, bags = 0, near = 0, told = 0, drops = []; man.hide = 1;
    const mid = () => 5 + Math.sin(t * .35 + lv) * (.5 + Math.min(1.1, lv * .16)) * Math.min(1, t / 6), ok = () => Math.abs(w - mid()) < WIDE, star = () => good >= TIME * .72 ? 3 : good >= TIME * .42 ? 2 : 1;
    return { star, score: () => bags + (good > 1.2 ? 1 : 0), rise: 1, mid, get w() { return w; }, X, Y, S,
      down(x, y) { last = Math.atan2(y - Y, x - X); push = 0; }, up() { last = null; push = 0; },
      move(x, y) { const b = Math.atan2(y - Y, x - X); if (last == null) { last = b; return; } let d = b - last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; last = b; if (Math.hypot(x - X, y - Y) > 24 * k) push += d; },
      tick(dt) {
        t += dt; const v = dt ? push / dt : 0; near += (Math.abs(v) - near) * Math.min(1, dt * 7); push = 0; w += ((last != null && near > w ? near : 0) - w) * Math.min(1, dt * (last != null && near > w ? 5 : last != null && near > 1 ? 2.2 : .8)); w = clamp(w, 0, MAX); a += w * dt * .62;
        if (ok()) { good += dt; bag += dt / FILL; told = 0; if (R() < dt * 9) drops.push({ x: X + (R() - .5) * 12 * k, y: Y + S * .5, v: 0 }); if (bag >= 1) { bag = 0; bags++; Sound.good(); Sound.buzz(20); C.hero.act('joy'); C.spark(X, H * .86, '#fff3cf', 18); C.say('한 자루!', X, Y + 8 * k, '#ffe48a', 1.2); } } else if (last != null && (told += dt) > 1.1) { told = -1.2; C.say(w < mid() ? '더 빨리' : '천천히', X, Y - S * .1, w < mid() ? '#c9efff' : '#ffc0ae'); }
        if (R() < w * dt * .5) Sound.drip && Sound.drip(); for (const d of drops) { d.v += 700 * k * dt; d.y += d.v * dt; } drops = drops.filter(d => d.y < H * .84); C.set(bags, 1 - t / TIME); if (t >= TIME) C.end(star());
      },
      draw(g) {
        g.save(); g.translate(X, Y); g.rotate(a); Pics.draw(g, 'wheel', S); g.restore(); g.fillStyle = 'rgba(226,246,252,.85)'; for (let i = 0; i < 16; i++) { const u = (C.t * (.6 + w * .09) + i / 16) % 1, q = -1.1 + u * 2.6, r = S * (.5 + .02 * Math.sin(i * 7)); if (w < .6) break; const x = X + Math.sin(q) * r, y = Y - Math.cos(q) * r + u * u * 26 * k; g.globalAlpha = Math.min(1, (1 - u) * 2) * Math.min(1, w / 3); g.fillRect(x - 2 * k, y - 2 * k, 4 * k, (4 + w) * k); } g.globalAlpha = 1;
        // 빠르기 자: 초록 칸 안에 바늘을 둔다
        const L = W * .74, x0 = X - L / 2, y0 = Y + S * .5 + 26 * k, at = v => x0 + clamp(v / MAX, 0, 1) * L, m = mid(); g.fillStyle = 'rgba(24,44,52,.78)'; box(g, x0 - 5 * k, y0 - 5 * k, L + 10 * k, 26 * k, 13 * k); g.fill(); g.fillStyle = ok() ? '#8be06a' : '#5fae55'; box(g, at(m - WIDE), y0, at(m + WIDE) - at(m - WIDE), 16 * k, 8 * k); g.fill(); g.fillStyle = '#fff8e4'; g.strokeStyle = '#2b3a40'; g.lineWidth = 2 * k; box(g, at(w) - 5 * k, y0 - 9 * k, 10 * k, 34 * k, 5 * k); g.fill(); g.stroke();
        g.fillStyle = '#f2dfa8'; for (const d of drops) { g.beginPath(); g.arc(d.x, d.y, 2.6 * k, 0, 7); g.fill(); }
        const by = H * .965; shadow(g, X, by - 4 * k, 46 * k); g.save(); g.beginPath(); g.rect(0, by - 104 * k * (.32 + .68 * bag), W, H); g.globalAlpha = .38; C.pic(g, 'sack', X, by, 104 * k, { foot: 1 }); g.globalAlpha = 1; g.clip(); C.pic(g, 'sack', X, by, 104 * k, { foot: 1 }); g.restore(); for (let i = 0; i < Math.min(bags, 5); i++) C.pic(g, 'sack', W * .09 + i % 3 * 44 * k, by - (i / 3 | 0) * 40 * k, 62 * k, { foot: 1 });
        if (t < 3 && w < 2) { const q = C.t * 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 7 * k; g.lineCap = 'round'; g.beginPath(); g.arc(X, Y, S * .3, q, q + 4.2); g.stroke(); g.fillStyle = '#ffd84f'; g.beginPath(); g.arc(X + Math.cos(q + 4.2) * S * .3, Y + Math.sin(q + 4.2) * S * .3, 15 * k, 0, TAU); g.fill(); }
      } };
  }

  // ---------- 옛 양어장: 물길 긋기. 선을 그으면 물이 그 위를 흘러 수조로 간다 ----------
  // 이끼 낀 돌 무늬: 물받이와 둑을 칠한다
  let stone = null; const slab = g => { const a = Pics.art('slab'); if (!a) return '#a9aca0'; if (!stone) { stone = el('canvas', { width: 96, height: 96 }); const q = stone.getContext('2d'); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { q.save(); q.translate(i * 96, j * 96); q.scale(i ? -1 : 1, j ? -1 : 1); q.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, 48, 48); q.restore(); } } return g.createPattern(stone, 'repeat'); };
  const mark = (g, x0, x1, y, k, c = '#ff5a3c') => { g.strokeStyle = c; g.lineWidth = 4 * k; g.setLineDash([9 * k, 6 * k]); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.setLineDash([]); };
  const tap = (g, x, y, s, flip) => { g.save(); g.translate(x - (flip ? -1 : 1) * s * .38, y - s * .34); if (flip) g.scale(-1, 1); Pics.draw(g, 'valve', s); g.restore(); };   // x, y는 물이 나오는 구멍
  // 390 x 560 칸에 적은 판. tap 물 나오는 구멍, tank 수조 가운데, S 돌[x, y, 반지름, 그림], P 기둥[x, 위 y, 너비, 아래 y(없으면 바닥)], orb 구슬, ink 짧게 그은 선의 길이
  const MAP = [
    { tap: [120, 70], tank: 262, S: [], P: [], orb: [205, 300], ink: 260 },
    { tap: [285, 70], tank: 105, S: [[196, 395, 34, 'boulder']], P: [], orb: [216, 250], ink: 300 },
    { tap: [75, 70], tank: 300, S: [], P: [[172, 290, 44]], orb: [235, 270], ink: 350 },
    { tap: [222, 70], tank: 195, S: [[195, 300, 50, 'boulder']], P: [], orb: [272, 322], ink: 250 },
    { tap: [315, 70], tank: 90, S: [[225, 250, 36, 'boulder'], [205, 440, 36, 'boulder']], P: [], orb: [122, 288], ink: 400 },
    { tap: [204, 70], tank: 88, S: [[178, 270, 42, 'boulder']], P: [], orb: [250, 300], ink: 290 },
    { tap: [70, 70], tank: 310, S: [[300, 320, 40, 'boulder']], P: [[165, 250, 44]], orb: [210, 215], ink: 380 },
    { tap: [300, 70], tank: 90, S: [[150, 200, 34, 'boulder'], [200, 330, 34, 'boulder']], P: [[215, 400, 44]], orb: [90, 290], ink: 400 },
    // 아래 열여섯은 gen.mjs로 찾은 판. 모두 풀리는 것을 확인했고 뒤로 갈수록 어렵다
    { tap: [98, 70], tank: 298, S: [[60, 227, 36, 'boulder']], P: [], orb: [221, 363], ink: 180 },
    { tap: [232, 70], tank: 268, S: [[76, 380, 33, 'boulder'], [264, 241, 45, 'boulder']], P: [], orb: [187, 274], ink: 190 },
    { tap: [295, 70], tank: 297, S: [[59, 309, 30, 'boulder'], [305, 326, 34, 'boulder'], [131, 198, 38, 'boulder']], P: [[180, 392, 44]], orb: [269, 367], ink: 170 },
    { tap: [146, 70], tank: 136, S: [[62, 337, 30, 'boulder'], [181, 338, 37, 'boulder']], P: [[300, 299, 44]], orb: [124, 270], ink: 180 },
    { tap: [191, 70], tank: 213, S: [[317, 248, 38, 'boulder'], [215, 276, 40, 'boulder']], P: [], orb: [154, 308], ink: 190 },
    { tap: [308, 70], tank: 161, S: [[132, 192, 32, 'boulder'], [184, 359, 35, 'boulder'], [317, 386, 37, 'boulder']], P: [], orb: [271, 274], ink: 170 },
    { tap: [123, 70], tank: 207, S: [[204, 313, 33, 'boulder'], [153, 231, 33, 'boulder']], P: [[99, 409, 44]], orb: [84, 295], ink: 170 },
    { tap: [68, 70], tank: 297, S: [[99, 310, 36, 'boulder'], [246, 345, 31, 'boulder']], P: [], orb: [243, 308], ink: 230 },
    { tap: [308, 70], tank: 299, S: [[321, 224, 45, 'boulder']], P: [], orb: [240, 377], ink: 140 },
    { tap: [187, 70], tank: 140, S: [[213, 209, 44, 'boulder'], [90, 196, 41, 'boulder']], P: [], orb: [124, 363], ink: 280 },
    { tap: [128, 70], tank: 104, S: [[121, 206, 30, 'boulder']], P: [[262, 363, 44]], orb: [163, 202], ink: 190 },
    { tap: [226, 70], tank: 288, S: [[243, 265, 45, 'boulder']], P: [], orb: [164, 279], ink: 240 },
    { tap: [315, 70], tank: 140, S: [[245, 248, 44, 'boulder'], [149, 333, 36, 'boulder']], P: [], orb: [222, 364], ink: 200 },
    { tap: [115, 70], tank: 104, S: [[266, 317, 44, 'boulder'], [129, 205, 36, 'boulder']], P: [], orb: [121, 328], ink: 250 },
    { tap: [129, 70], tank: 279, S: [[231, 306, 37, 'boulder']], P: [[129, 266, 44]], orb: [180, 225], ink: 330 },
    { tap: [309, 70], tank: 208, S: [[270, 260, 41, 'boulder']], P: [[95, 348, 44]], orb: [316, 283], ink: 260 }];
  // 놀이 물: 바탕과 갈리게 짙고 맑은 파랑
  const pool = (g, x0, x1, y, b, t, amp) => { const top = () => { for (let i = 0; i <= 10; i++) g.lineTo(x0 + (x1 - x0) * i / 10, y + Math.sin(t * 6 + i * .9) * amp); }; g.fillStyle = 'rgba(40,160,220,.72)'; g.beginPath(); g.moveTo(x0, b); top(); g.lineTo(x1, b); g.fill(); g.strokeStyle = '#eefaff'; g.lineWidth = 2.5; g.beginPath(); top(); g.stroke(); };
  const NP = 230, TW = 152, TH = TW * 520 / 542, FLOOR = 545, I = [.115, .2, .885, .865], RAD = 5, WALL = 4, MAXINK = 620, NEED = .72;
  function line(C) {
    const { W, H, k, lv, man } = C, s = Math.min(W / 390, (H - 268 * k) / 560), ox = (W - 390 * s) / 2, oy = H - 80 * k - 560 * s, N = 5, from = Math.min(MAP.length - N, lv * 2); man.hide = 1;
    const order = lv > 7 ? [...MAP.keys()].slice(8).sort(() => R() - .5).slice(0, N).sort((a, b) => a - b) : Array.from({ length: N }, (_, i) => from + i); /* 갈 때마다 두 판씩 새 판이 나오고, 여덟 번 뒤에는 어려운 판에서 섞어 낸다 */ let no = -1, M, path, ghost, drops, seg, level, sent, mode, wait, tries, ink, orb, score = 0, won = 0, flip, acc = 0, slide = 0, used = 0, last = '', dry = 0;
    const fx = x => flip ? 390 - x : x, wipe = () => { path = []; drops = []; level = 0; sent = 0; ink = 0; mode = 'draw'; wait = 0; orb = 0; dry = 0; };
    function next() { if (++no >= N) { if (star() === 3) C.hero.act('joy'); return C.end(star()); } const m = MAP[order[no]]; flip = no && R() < .5; M = { tap: [fx(m.tap[0]), m.tap[1]], tank: fx(m.tank), S: m.S.map(([x, ...q]) => [fx(x), ...q]), P: m.P.map(([x, ...q]) => [fx(x), ...q]), orb: [fx(m.orb[0]), m.orb[1]], ink: m.ink, turn: (m.tap[0] > 195) !== !!flip }; tries = 0; ghost = null; slide = 1; wipe(); const l = M.tank - TW / 2, y = FLOOR - TH; walls = [[l, FLOOR, l, y + 8], [l, y + 8, l + TW * I[0], y + TH * I[1]], [l + TW, FLOOR, l + TW, y + 8], [l + TW, y + 8, l + TW * I[2], y + TH * I[1]]]; }
    let walls = []; const star = () => score >= 12 ? 3 : score >= 7 ? 2 : 1;
    // 돌과 기둥 속으로는 선을 긋지 못한다
    const hit = (x, y) => M.S.some(([a, b, r]) => Math.hypot(a - x, b - y) < r + 3) || M.P.some(([a, b, w]) => Math.abs(a - x) < w / 2 + 3 && y > b - 3) || (Math.abs(x - M.tank) < TW / 2 + 4 && y > FLOOR - TH + 6);
    const at = (x, y) => [(x - ox) / s, (y - oy) / s];
    // 바탕: 풍경을 아주 작게 줄였다 키워 흐리고 크림빛을 덮는다. 수도꼭지, 수조, 돌과 섞여 보이지 않게(01-01 주리). 한 번만 만든다
    let fog = null, fogAt = 0, base = null, baseNo = -1;
    function mist() {
      if (fog && (fogAt > 2 || C.t < fogAt * .8)) return fog; fogAt++; const src = C.sc.c, a = el('canvas', { width: 40, height: Math.round(40 * H / W) }), q = a.getContext('2d'), v = C.sc.wide, e = src.width / (v ? v.aw : C.sc.w), X = v ? -v.L : -C.sc.x, Y = v ? -v.T : -C.sc.y; q.imageSmoothingQuality = 'high';
      const half = el('canvas', { width: 160, height: Math.round(160 * H / W) }), z = half.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(src, X * e, Y * e, W * e, H * e, 0, 0, half.width, half.height); q.drawImage(half, 0, 0, a.width, a.height);
      fog = el('canvas', { width: 160, height: half.height }); const o = fog.getContext('2d'); o.filter = World.dark() || 'none';   // 밤빛은 바탕에만 입힌다
      o.imageSmoothingQuality = 'high'; o.fillStyle = '#fbf3df'; o.fillRect(0, 0, 160, half.height); o.globalAlpha = .42; o.drawImage(a, 0, 0, 160, half.height); return fog;
    }
    // 판마다 움직이지 않는 것(돌, 기둥, 수조, 꼭지)은 한 장에 미리 그린다. 뒤에 옅은 그늘을 깔아 바탕에서 떠 보이게
    function still(D) {
      if (base && baseNo === no) return base; const miss = Scenes.miss, c = el('canvas', { width: Math.round(W * D), height: Math.round(H * D) }), q = c.getContext('2d'); q.setTransform(D * s, 0, 0, D * s, D * ox, D * oy);
      for (const [a, b, w] of M.P) { const h = FLOOR - b; shadow(q, a, FLOOR, w * .8); q.save(); q.fillStyle = slab(q); q.strokeStyle = 'rgba(52,54,44,.95)'; q.lineWidth = 2.5; q.beginPath(); q.roundRect(a - w / 2, b, w, h, 5); q.fill(); q.stroke(); q.restore(); Pics.fit(q, 'stonetile', a, b + 6, w * 1.24, 20); }
      for (const [a, b, r, id] of M.S) C.pic(q, id, a, b, r * 2.5); shadow(q, M.tank, FLOOR - 2, TW * .52); C.pic(q, 'ctank', M.tank, FLOOR, TW, { foot: 1 }); tap(q, ...M.tap, 112, M.turn);
      q.setTransform(1, 0, 0, 1, 0, 0); const E = .25 * D, o = el('canvas', { width: Math.round(W * .25 * D), height: Math.round(H * .25 * D) }), z = o.getContext('2d'); z.shadowColor = 'rgba(58,40,20,.6)'; z.shadowBlur = 9 * E; z.shadowOffsetY = 3 * E; z.drawImage(c, 0, 0, o.width, o.height); q.globalCompositeOperation = 'destination-over'; q.drawImage(o, 0, 0, c.width, c.height); base = c; baseNo = miss === Scenes.miss ? no : -1; return c;   // 그늘은 넷에 하나 크기로 흐려 판이 바뀔 때 멈칫하지 않게
    }
    function draw(x, y) { const a = path.at(-1); if (!a) { if (!hit(x, y)) path.push([x, y]); return; } const d = Math.hypot(x - a[0], y - a[1]); if (d < 7) return; const n = Math.ceil(d / 7); for (let i = 1; i <= n; i++) { const b = path.at(-1), p = [a[0] + (x - a[0]) * i / n, a[1] + (y - a[1]) * i / n]; if (ink >= MAXINK || hit(...p)) return; ink += Math.hypot(p[0] - b[0], p[1] - b[1]); path.push(p); } }
    function pour() { if (path.length < 3) { path = []; ink = 0; return; } mode = 'pour'; seg = [...walls]; const Q = path.filter((_, i) => i % 2 === 0 || i === path.length - 1); for (let i = 1; i < Q.length; i++) seg.push([...Q[i - 1], ...Q[i]]); seg = seg.map(([a, b, c, d]) => ({ a, b, x: c - a, y: d - b, q: (c - a) ** 2 + (d - b) ** 2 || 1, x0: Math.min(a, c) - 10, x1: Math.max(a, c) + 10, y0: Math.min(b, d) - 10, y1: Math.max(b, d) + 10 })); Sound.splash(); }
    const push = (p, nx, ny, over) => { p.x += nx * over; p.y += ny * over; const v = p.vx * nx + p.vy * ny; if (v < 0) { p.vx -= nx * v * 1.12; p.vy -= ny * v * 1.12; } p.wet = 1; };
    const inL = () => M.tank - TW / 2 + TW * I[0], inR = () => M.tank - TW / 2 + TW * I[2], rim = FLOOR - TH + TH * I[1];
    function step(h) {
      if (sent < NP) { acc += h * 110; while (acc >= 1 && sent < NP) { acc--; sent++; drops.push({ x: M.tap[0] + (R() - .5) * 1.6, y: M.tap[1], vx: (R() - .5) * 3, vy: 90, t: 0, n: sent }); } }
      for (const p of drops) {
        p.t += h; p.vy = Math.min(620, p.vy + 820 * h); p.x += p.vx * h; p.y += p.vy * h;
        for (const q of seg) { if (p.x < q.x0 || p.x > q.x1 || p.y < q.y0 || p.y > q.y1) continue; const u = clamp(((p.x - q.a) * q.x + (p.y - q.b) * q.y) / q.q, 0, 1), dx = p.x - q.a - q.x * u, dy = p.y - q.b - q.y * u, d = Math.hypot(dx, dy); if (d < RAD + WALL && d > .01) { push(p, dx / d, dy / d, RAD + WALL - d); const v = Math.hypot(p.vx, p.vy); if (v > 190) { const e = 1 - Math.min(1, h * 26) * (1 - 190 / v); p.vx *= e; p.vy *= e; } } }
        for (const [a, b, r] of M.S) { const dx = p.x - a, dy = p.y - b, d = Math.hypot(dx, dy); if (d < r + RAD && d > .01) push(p, dx / d, dy / d, r + RAD - d); }
        for (const [a, b, w] of M.P) { const e = w / 2 + RAD - Math.abs(p.x - a); if (e > 0 && p.y > b - RAD) { const up = p.y - b + RAD; if (up < e) { push(p, 0, -1, up); p.vx += (p.x < a ? -1 : 1) * 200 * h; } else push(p, p.x < a ? -1 : 1, 0, e); } }
        if (!orb && Math.hypot(p.x - M.orb[0], p.y - M.orb[1]) < 24) { orb = 1; Sound.glow(4); Sound.buzz(14); C.spark(ox + M.orb[0] * s, oy + M.orb[1] * s, '#ffe48a', 14); C.say('구슬!', ox + M.orb[0] * s, oy + M.orb[1] * s - 24 * k, '#ffe48a'); }
        if (p.x > inL() && p.x < inR() && p.y > Math.max(rim, FLOOR - TH * (1 - I[3]) - (FLOOR - TH * (1 - I[3]) - rim) * level)) { p.off = 1; level = Math.min(1, level + 1 / NP * 1.12); if (R() < .08) Sound.drip && Sound.drip(); }
        else if (p.y > 575 || p.x < -20 || p.x > 410 || p.t > 5) p.off = 1;
      }
      // 서로 조금씩 밀어 물이 한 줄로 겹치지 않게
      for (let i = 1; i < drops.length; i++) { const a = drops[i]; if (!a.wet) continue; for (let j = Math.max(0, i - 7); j < i; j++) { const b = drops[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy; if (d < 49 && d > .01) { const e = Math.sqrt(d), f = (7 - e) / e * .22; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; } } }
      let i = 0; for (const p of drops) if (!p.off) drops[i++] = p; drops.length = i;
    }
    next();
    return { star, score: () => score, go: () => clamp(no / N + (mode === 'done' ? 1 / N : 0), 0, 1), rise: 1, bare: 0, bright: 1, MAP, get st() { return { no, mode, level, tries, ink, orb, score, drops: drops.length, flip, M }; }, wet: () => drops.filter(p => p.wet).map(p => [p.x, p.y]), get drawing() { return mode === 'draw' && slide < .1; }, to: (x, y) => [ox + fx(x) * s, oy + y * s], map: () => order[no], part: n => clamp(n === 3 ? (score - 7) / 5 : score / 7, 0, 1),
      down(x, y) { if (mode === 'draw' && slide < .1) { path = []; ink = 0; draw(...at(x, y)); } }, move(x, y) { if (mode === 'draw') draw(...at(x, y)); }, up() { if (mode === 'draw') pour(); },
      tick(dt) {
        slide = Math.max(0, slide - dt * 4); const n = Math.min(6, Math.max(1, Math.round(dt * 120)));
        if (mode === 'pour' || mode === 'done') for (let i = 0; i < n; i++) step(Math.min(dt, .05) / n);
        if (mode === 'pour') { if (sent > 60 && !drops.length || (dry = sent >= NP ? dry + dt : 0) > 3.2) { mode = 'fail'; wait = .75; tries++; Sound.no(); C.say(level > .3 ? '아깝다! 조금만 더' : '물이 새요', W / 2, oy + 150 * s, '#ffc0ae', 1.1); }
          if (level >= NEED) { mode = 'done'; wait = 1.15; won++; const short = ink <= M.ink, got = 1 + (orb ? 1 : 0) + (short ? 1 : 0); used = got; score += got; last = short ? '짧은 물길!' : ''; Sound.good(); Sound.buzz(26); C.spark(ox + M.tank * s, oy + rim * s, '#ffe48a', 22); C.say(got === 3 ? '완벽해요!' : '가득!', ox + M.tank * s, oy + (rim - 46) * s, '#ffe48a', 1.35); if (short) C.say('짧은 물길!', W / 2, oy + 130 * s, '#fff', .9); } }
        else if (mode === 'done') { if ((wait -= dt) <= 0) next(); } else if (mode === 'fail' && (wait -= dt) <= 0) { ghost = path; if (tries >= 4) { C.say('다음 수조로!', W / 2, H * .4, '#fff'); next(); } else wipe(); }
        if (!C.fin) C.set(score, 1 - Math.max(0, no) / N);
      },
      draw(g) {
        if (no >= N) return; const D = g.getTransform().a || 1, soft = mist(), fix = still(D); if (soft) g.drawImage(soft, 0, 0, W, H); g.save(); g.translate(slide * slide * W, 0); g.drawImage(fix, 0, 0, W, H); g.translate(ox, oy); g.scale(s, s);
        const b = FLOOR - TH * (1 - I[3]), y = b - (b - rim) * level; if (level > .01) pool(g, inL(), inR(), y, b, C.t, mode === 'pour' ? 2.5 : 1.2); if (mode === 'done') C.fish(g, M.tank + Math.sin(C.t * 2) * 16, (y + b) / 2, TW * .42, Math.cos(C.t * 2) > 0 ? 1 : -1);
        const red = b - (b - rim) * NEED; g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 8; g.beginPath(); g.moveTo(inL() + 2, red); g.lineTo(inR() - 2, red); g.stroke(); mark(g, inL() + 2, inR() - 2, red, 1.15, mode === 'done' ? '#f2b01e' : '#e8391c');
        if (!orb) { const q = (Math.sin(C.t * 4) + 1) / 2; g.strokeStyle = `rgba(240,160,20,${.9 - q * .5})`; g.lineWidth = 3; g.beginPath(); g.arc(...M.orb, 23 + q * 5, 0, TAU); g.stroke(); C.pic(g, 'marble', ...M.orb, 38); }
        const road = (L, a, w, c) => { if (L.length < 2) return; g.globalAlpha = a; g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(...L[0]); for (let i = 1; i < L.length - 1; i++) g.quadraticCurveTo(...L[i], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); g.lineTo(...L.at(-1)); g.stroke(); g.globalAlpha = 1; };
        if (ghost && mode === 'draw') { g.setLineDash([2, 10]); road(ghost, .55, 5, '#8a5a2c'); g.setLineDash([]); } road(path, .9, 17, '#fffaf0'); road(path, 1, 12.5, '#5b3416'); road(path, 1, 8.5, '#e08a2e'); road(path, .55, 2.5, '#ffe0a0');
        // 물방울: 가까운 것끼리 이어 한 줄기로 보이게
        if (drops.length) { g.lineCap = 'round'; for (const [w, c] of [[15, '#155f8f'], [11, '#3fb4e6']]) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; let on = 0; g.beginPath(); for (let i = 0; i < drops.length; i++) { const p = drops[i], q = drops[i + 1]; if (!on) g.moveTo(p.x, p.y); on = q && q.n - p.n < 3 && Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 30; if (on) g.lineTo(q.x, q.y); else g.lineTo(p.x + .1, p.y); } g.stroke(); } g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); for (const p of drops) if (p.n % 4 === 0) { g.moveTo(p.x, p.y - 2); g.arc(p.x - 1, p.y - 2, 1.7, 0, TAU); } g.fill(); }
        // 남은 선: 노란 데까지 그으면 짧은 물길
        const bx = 95, bw = 200; g.fillStyle = 'rgba(24,44,52,.88)'; g.beginPath(); g.roundRect(bx - 4, 566, bw + 8, 16, 8); g.fill(); const u = 1 - ink / MAXINK; g.fillStyle = ink <= M.ink ? '#f0a032' : '#c9cfc9'; g.beginPath(); g.roundRect(bx, 569, Math.max(6, bw * u), 10, 5); g.fill(); g.fillStyle = '#ff5a3c'; g.fillRect(bx + bw * (1 - M.ink / MAXINK) - 1.5, 564, 3, 20); g.fillStyle = 'rgba(255,250,240,.92)'; g.beginPath(); g.roundRect(bx + bw + 7, 562, ink <= M.ink ? 79 : 62, 25, 12); g.fill(); g.font = '700 17px sans-serif'; g.textAlign = 'left'; g.fillStyle = ink <= M.ink ? '#b3560c' : '#5d5a50'; g.fillText(ink <= M.ink ? '짧은 물길' : '긴 물길', bx + bw + 12, 580);
        if (!no && !tries && mode === 'draw' && !path.length) { const e = (C.t * .55) % 1.25, a = [M.tap[0] - 26, 200], b = [M.tank - 30, 372], v = Math.min(1, e); g.setLineDash([3, 11]); road([a, [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]], .95, 7, '#c26a1c'); g.setLineDash([]); g.fillStyle = '#e08a2e'; g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, 11, 0, TAU); g.fill(); }
        g.restore();
      } };
  }

  // 미리 풀어 두기: 큰 그림 모음을 놀이를 여는 순간 풀면 멈칫하므로, 앞 화면에서 하나씩 나눠 푼다
  let warmed = 0; async function warm() {
    if (warmed) return; warmed = 1;
    const L = ['slab', 'valve', 'ctank', 'marble', 'boulder', 'stonetile'], seen = new Set(), g = el('canvas', { width: 8, height: 8 }).getContext('2d'), rest = () => new Promise(r => setTimeout(r, 30));
    for (const id of L) { let a = Pics.art(id); for (let i = 0; !a && i < 200; i++) { await new Promise(r => setTimeout(r, 50)); a = Pics.art(id); } if (!a) continue; if (!seen.has(a.im)) { seen.add(a.im); try { await a.im.decode(); } catch (e) {} } g.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, 8, 8); await rest(); } slab(g);
  }

  // ---------- 검은 물 숲: 등불로 찾기. 끌어서 비추고, 숨은 베타를 잠깐 비추고 있으면 찾는다 ----------
  function seek(C) {
    const { W, H, k, lv, man } = C, TIME = 26, top = H * .24, low = H * .93, RAD = Math.max(66, 88 - lv * 2.5) * k, kin = Land.KIN.peat.filter(x => Genes.KIN.some(y => y[0] === x)), kinds = kin.length ? kin : ['br']; let t = 0, x = W / 2, y = H * .62, tx = x, ty = y, n = 0, run = 0, mask = null; man.hide = 1;
    const reed = 'pandan', B = mix([['roots', 0], ['stump', 0], ['mlog', 1], [reed, 0], ['roots', 1], [reed, 1]]).map(([id, flip], i) => ({ id, flip, x: W * (.17 + (i % 2) * .62 + (R() - .5) * .16), y: H * (.42 + (i >> 1) * .21 + (R() - .5) * .05), s: (id === 'mlog' ? 118 : 138) * k }));
    const F = [], body = kinds.map(q => Core.wildKin(q, 'm')), free = () => { for (let i = 0; i < 40; i++) { const a = W * (.12 + R() * .76), b = top + 44 * k + R() * (low - top - 80 * k); if (Math.hypot(a - x, b - y) > RAD * 1.5 && !F.some(f => Math.hypot(f.x - a, f.y - b) < 84 * k)) return [a, b]; } return [W * R(), H * .6]; };
    const add = () => { const [a, b] = free(); F.push({ x: a, y: b, f: pick(body), face: R() < .5 ? 1 : -1, p: R() * 9, lit: 0, blink: R() * 2.5 }); }; for (let i = 0; i < 3; i++) add(); const star = () => n >= 15 ? 3 : n >= 7 ? 2 : 1;
    return { star, score: () => n, rise: 1, F, get at() { return [x, y]; }, part: s => Math.min(s > 1 ? t / TIME / (s === 3 ? .75 : .4) : 1, clamp(s === 3 ? (n - 7) / 8 : s === 2 ? n / 7 : n, 0, 1)),
      down(a, b) { tx = a; ty = b - 34 * k; }, move(a, b) { tx = a; ty = b - 34 * k; },   // 손가락에 가리지 않게 조금 위를 비춘다
      tick(dt) {
        t += dt; const e = Math.min(1, dt * 9); x += (clamp(tx, 20 * k, W - 20 * k) - x) * e; y += (clamp(ty, top, low) - y) * e;
        for (const f of F) { f.p += dt; f.blink -= dt; if (f.blink < -.5) f.blink = 1.3 + R() * 2; if (f.gone) { f.gone += dt; f.x += f.face * 260 * k * dt; f.y -= 30 * k * dt; continue; } f.x += Math.sin(f.p * .7) * (7 + lv) * k * dt; const near = Math.hypot(f.x - x, f.y - y) < RAD * .72; f.lit = clamp(f.lit + dt * (near ? 1 / .42 : -1.2), 0, 1.01); if (f.lit >= 1) { f.gone = .01; n++; Sound.glow(Math.min(9, n)); Sound.buzz(14); C.say('찾았다!', f.x, f.y - 34 * k, '#ffe48a', n % 3 ? .85 : 1.1); C.spark(f.x, f.y, '#ffe9a0', 12); } }
        for (let i = F.length; i--;) if (F[i].gone > 1.1) { F.splice(i, 1); add(); } C.set(n, 1 - t / TIME); if (t >= TIME) C.end(star());
      },
      draw(g) {
        { const q = g.createLinearGradient(0, top - 60 * k, 0, top + 30 * k), c = '104,70,42'; q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(1, `rgba(${c},.94)`); g.fillStyle = q; g.fillRect(0, 0, W, H); }   // 앞쪽은 온통 검붉은 물
        g.strokeStyle = 'rgba(236,206,150,.32)'; g.lineWidth = 2 * k; for (let i = 0; i < 12; i++) { const a = (i * 97.3) % W, b = top + (i * 61.7) % (low - top), w = (22 + i % 4 * 10) * k, s = Math.sin(C.t + i) * 3 * k; g.beginPath(); g.moveTo(a - w, b + s); g.quadraticCurveTo(a, b - 5 * k + s, a + w, b + s); g.stroke(); }
        const draw = f => { const z = 84 * k, c = f.pic = f.pic || View.snap(f.f, 132, 99, { flare: .3 }); g.save(); if (f.gone) g.globalAlpha = clamp(1.1 - f.gone, 0, 1); Play.wave(g, c, f.x, f.y, z, f.face, f.p); g.restore(); if (f.lit > 0 && !f.gone) { g.strokeStyle = '#ffe27a'; g.lineWidth = 5 * k; g.lineCap = 'round'; g.beginPath(); g.arc(f.x, f.y, 44 * k, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, f.lit)); g.stroke(); } };
        for (const f of F) if (!f.gone) draw(f); for (const b of B) C.pic(g, b.id, b.x, b.y, b.s, { flip: b.flip }); for (const f of F) if (f.gone) draw(f);
        const D = 4, w = Math.ceil(W / D), h = Math.ceil(H / D); if (!mask || mask.width !== w || mask.height !== h) mask = el('canvas', { width: w, height: h }); const q = mask.getContext('2d'), r = RAD * (1.28 + .03 * Math.sin(C.t * 7)); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.fillStyle = 'rgba(14,9,6,.9)'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out'; const s = q.createRadialGradient(x / D, y / D, r / D * .35, x / D, y / D, r / D); s.addColorStop(0, '#000'); s.addColorStop(.6, 'rgba(0,0,0,.8)'); s.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = s; q.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.drawImage(mask, 0, 0, W, H);
        glow(g, x, y, r, 'rgba(255,206,110,.32)'); g.fillStyle = '#ffe9a8'; for (const f of F) if (!f.gone && f.blink < 0 && Math.hypot(f.x - x, f.y - y) > RAD) { g.globalAlpha = Math.sin(clamp(-f.blink / .5, 0, 1) * Math.PI); for (const d of [0, 11]) { g.beginPath(); g.arc(f.x + f.face * (20 - d) * k, f.y - 4 * k, 3.2 * k, 0, TAU); g.fill(); } g.globalAlpha = 1; }   // 어둠 속에서 눈이 깜빡인다
      },
      over(q) { q.save(); q.translate(x + RAD * .6, y - RAD * .62); q.rotate(Math.sin(C.t * 2) * .06); Pics.draw(q, 'lantern2', 74 * k); q.restore(); } };
  }

  Object.assign(Scenic.LIST, {
    wash: { name: '빨래 방망이', tip: '고리가 빨래에 딱 맞을 때 톡!', art: 'wash', gift: 'pot', items: ['stone', 'weed', 'stone'], make: bat },
    mill: { name: '물레 돌리기', tip: '빙글빙글 돌려요! 초록 칸을 지켜요', art: 'mill', gift: 'windmill', items: ['straw', 'wood', 'straw'], make: wheel },
    farm: { name: '물길 긋기', tip: '선을 그어 물을 수조로 보내요', ready: warm, art: 'farm', gift: 'well', items: ['marble', 'relic', 'marble'], make: line },
    peat: { name: '등불로 찾기', tip: '끌어서 비춰요. 숨은 베타를 잠깐 비춰요', art: 'peat', low: 1, gift: 'rootgate', items: ['wood', 'almond', 'wood'], make: seek } });
  Object.assign(Scenic.PIC, { wash: [['slabb', -.02, .16, .78], ['bat', .16, -.14, .6, .7]], mill: [['wheel', 0, 0, .82]], farm: [['ctank', .14, .2, .56], ['valve', -.2, -.24, .46], ['marble', .1, -.2, .2]], peat: [['pandan', -.12, .16, .62], ['lantern2', .16, 0, .66]] });
})();

// ===== 겨울 모험 =====
// 겨울 모험. 바깥 물가는 얼어 베타를 만나지 않고, 얼음 구멍을 들여다보고 눈더미를 파고 눈 속 보물을 찾는다
// 따뜻한 남쪽(야자 숲, 붉은 습지, 검은 물 숲)은 얼지 않아 겨울에도 야생 베타를 만난다
const Winter = (() => {
  const R = Math.random, TAU = Math.PI * 2, pick = a => a[R() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ICE = ['wash', 'lotus', 'mill', 'field', 'farm', 'forest', 'ruins', 'falls', 'lake', 'reed', 'maple'], GIFT = ['frost', 'frost', 'relic', 'marble', 'stone'];
  const frozen = id => !!Core.S && Core.season() === 3 && ICE.includes(id), key = T => frozen(T.land) ? 'snow' : T.land, gift = () => pick(GIFT);

  // ---------- 걷는 길 ----------
  // 물가에 놓였던 것과 풀숲을 눈더미로 바꾼다
  function fill(Z, more) {
    Z.o = Z.o.filter(o => !o.Q && o.k !== 'dive'); for (const o of Z.o) if (o.k === 'bush') o.k = 'dig'; for (let n = Z.o.filter(o => o.k === 'dig').length; n < 5; n++) more('dig'); for (const o of Z.o) if (o.k === 'item' && R() < .4) o.id = 'frost';
    Z.holes = []; Z.luck = 2; return Z;
  }
  const quiet = L => { const q = L.filter(k => ['trail', 'squirrel', 'sparrow', 'star', 'lamp'].includes(k)); return q.length || !L.length ? q : ['trail']; };
  // 겨울 그림이 따로 없는 곳은 물 자리에 살얼음 빛을 덮는다
  function glaze(g, w, h, M) { const c = el('canvas', { width: 48, height: 104 }), q = c.getContext('2d'); q.fillStyle = 'rgba(232,243,250,.6)'; for (const Q of M.water) { q.beginPath(); Q.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x * 48, y * 104)); q.closePath(); q.fill(); } g.save(); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, w, h); g.restore(); }
  // 얼음을 톡 누르면 하얀 서리가 걷히고 물속이 잠깐 보인다
  function peek(A, x, y, a, b) {
    const { Z, w } = A;
    // 물가에 걸치면 물 안쪽으로 조금 옮겨서 구멍이 땅에 잘리지 않게 한다
    const Q = A.M.water.find(Q => Walk.wet({ water: [Q] }, a, b)); if (Q) { const c = [0, 1].map(i => Q.reduce((s, p) => s + p[i], 0) / Q.length), r = Math.max(20, A.tall(b) * A.sc.h * .3) * 1.1, p = r / A.sc.w, q = r * .56 / A.sc.h; for (let i = 0; i < 8 && ![[p, 0], [-p, 0], [0, q], [0, -q]].every(([m, n]) => Walk.wet(A.M, a + m, b + n)); i++) { a += (c[0] - a) * .16; b += (c[1] - b) * .16; } x = A.X(a); y = A.Y(b); }
    if (Z.holes.some(h => Math.hypot(A.X(h.x) - x, A.Y(h.y) - y) < 40)) return; if (Z.holes.length > 3) Z.holes.shift(); const h = { x: a, y: b, t: 0, dir: R() < .5 ? 1 : -1, p: R() * 6 }; Z.holes.push(h); w.face = a < Z.x ? -1 : 1; w.busy = .3; w.me.hero.act('pick'); Sound.stamp ? Sound.stamp() : Sound.tap(); Sound.buzz(12); A.spark(x, y, '#ffffff', 10);
    if (Z.luck > 0 && R() < .55) { Z.luck--; setTimeout(() => { if (Walk.W !== w) return; const c = R() < .5 ? Trip.meet('mid') || Trip.meet('floor') : null; if (c) { w.pops.push({ x: A.X(a), y: A.Y(b) - 16, c: c.id, s: c.name, t: 2.2 }); Sound.good(); } else A.gain({ x: a, y: b }, 'frost'); }, 520); }
  }
  function holes(g, A, dt) {
    for (const h of A.Z.holes || []) { h.t += dt; const x = A.X(h.x), y = A.Y(h.y), r = Math.max(20, A.tall(h.y) * A.sc.h * .3) * Math.min(1, h.t * 5), rim = clamp((9 - h.t) / 2, 0, 1); if (r <= 0 || !rim) continue; g.save(); g.beginPath(); for (const Q of A.M.water) { Q.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](A.X(a), A.Y(b))); g.closePath(); } g.clip();   // 물가의 돌과 다리 위로는 번지지 않는다
      const edge = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU, z = r * (.93 + .1 * Math.sin(i * 2.6 + h.p) + .06 * Math.sin(i * 4.4 + h.p * 2)); return [x + Math.cos(a) * z, y + Math.sin(a) * z * .56]; }), ring = () => { g.beginPath(); edge.forEach((p, i) => { const n = edge[(i + 1) % 15]; g.quadraticCurveTo(...p, (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); }); g.closePath(); };
      g.globalAlpha = rim * .8; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i < 5; i++) { const a = h.p + i * 1.27, z = r * (1.3 + .25 * Math.sin(i * 3 + h.p)); g.moveTo(x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .5); g.lineTo(x + Math.cos(a + .1) * r * 1.12, y + Math.sin(a + .1) * r * .63); g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z * .56); } g.stroke();
      g.globalAlpha = rim * .88; ring(); g.save(); g.clip(); const q = g.createRadialGradient(x, y, r * .1, x, y, r); q.addColorStop(0, '#2f6b80'); q.addColorStop(.75, '#5f9db0'); q.addColorStop(1, '#cfe8f1'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = rim * .85; g.translate(x + Math.sin(h.t * .9 + h.p) * r * .8, y + Math.sin(h.t * 1.7) * r * .1); g.scale(Math.cos(h.t * .9 + h.p) < 0 ? -1 : 1, 1); Pics.draw(g, 'minnow', r * .8); g.restore(); g.globalAlpha = rim; ring(); for (const [c, w] of [['rgba(244,251,255,.42)', 6], ['rgba(255,255,255,.85)', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } g.restore(); }
    A.Z.holes = (A.Z.holes || []).filter(h => h.t < 9);
  }
  function mound(g, x, y, h) { const s = Math.max(30, h * .5); g.save(); g.translate(x, y + s * .14); const ok = Pics.draw(g, 'snowpile', s, { foot: 1 }); g.restore(); return ok; }

  // ---------- 대표 놀이: 눈 속 보물찾기. 파낸 자리의 발자국 수는 둘레 여덟 칸에 묻힌 보물 수다 ----------
  function snow(C) {
    const { W, H, k, lv, man } = C, N = 5, M = H / W > 1.5 ? 6 : 5, HAVE = 6, DIG = Math.max(12, 16 - (lv >> 1)), top = 172 * k, low = H - 20 * k, s = Math.min((W - 24 * k) / N, (low - top) / M), X0 = (W - s * N) / 2, Y0 = top + (low - top - s * M) * .8, cell = Array.from({ length: N * M }, (_, i) => ({ i, c: i % N, r: i / N | 0, x: X0 + (i % N + .5) * s, y: Y0 + ((i / N | 0) + .5) * s, j: (R() - .5) * .1 })), KIND = ['frost', 'marble', 'relic', 'stone', 'frost', 'marble'];
    const round = a => cell.filter(b => b !== a && Math.abs(a.c - b.c) < 2 && Math.abs(a.r - b.r) < 2); let left = DIG, n = 0, over = 0, set = 0; man.hide = 1;
    // 첫 삽은 언제나 빈 자리이고 둘레에 보물이 하나쯤 있다
    const bury = a => { set = 1; const safe = [a], L = cell.filter(b => !safe.includes(b)).sort(() => R() - .5); const by = L.find(b => round(a).includes(b)); by.has = KIND[0]; let q = 1; for (const b of L) if (q < HAVE && !b.has) b.has = KIND[q++]; };
    const star = () => n >= HAVE - 1 ? 3 : n >= 3 ? 2 : 1;
    return { star, score: () => n, rise: 1, cell, bare: 0, get left() { return left; }, go: () => 1, part: q => clamp(q === 3 ? (n - 3) / (HAVE - 4) : q === 2 ? n / 3 : n, 0, 1),
      down(x, y) {
        if (over) return; const a = cell.find(b => Math.abs(b.x - x) < s / 2 && Math.abs(b.y - y) < s / 2); if (!a || a.open) return; if (!set) bury(a); a.open = .01; left--; Sound.dig(); Sound.buzz(12); C.spark(a.x, a.y, '#ffffff', 12);
        if (a.has) { n++; Sound.bite(Math.min(9, n + 2)); C.spark(a.x, a.y, '#ffe48a', 14); C.say(n === HAVE ? '모두 찾았다!' : '찾았다!', a.x, a.y - s * .5, '#ffe48a', 1.1); } if (n === HAVE || !left) over = .01;
      },
      tick(dt) { for (const a of cell) if (a.open) a.open += dt; C.set(n, left / DIG); if (over && (over += dt) > 1.1 && !C.fin) { C.fin = 1; C.end(star()); } },
      draw(g) {
        const pad = 8 * k; g.fillStyle = 'rgba(150,176,194,.6)'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3 * k; g.beginPath(); g.roundRect(X0 - pad, Y0 - pad, s * N + pad * 2, s * M + pad * 2, 16 * k); g.fill(); g.stroke();
        for (const a of cell) {
          g.fillStyle = (a.c + a.r) % 2 ? 'rgba(120,98,78,.34)' : 'rgba(120,98,78,.24)'; if (a.open || over) { g.fillRect(a.x - s / 2 + 2, a.y - s / 2 + 2, s - 4, s - 4); }
          if (!a.open && !(over && a.has)) { g.save(); g.globalAlpha = over ? .55 : 1; g.translate(a.x, a.y + s * .4); g.scale(1 + a.j, 1); Pics.draw(g, 'snowpile', s * 1.02, { foot: 1 }); g.restore(); continue; }
          if (a.has) { const u = Math.min(1, (a.open || 1) * 5); g.save(); g.globalAlpha = a.open ? 1 : .6; if (a.open) { const q = g.createRadialGradient(a.x, a.y, 1, a.x, a.y, s * .55); q.addColorStop(0, 'rgba(255,236,160,.9)'); q.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = q; g.fillRect(a.x - s / 2, a.y - s / 2, s, s); } C.item(g, a.has, a.x, a.y, s * .72 * (.6 + .4 * u)); g.restore(); continue; }
          const q = set ? round(a).filter(b => b.has).length : 0; if (!q) continue; g.font = `700 ${s * .5}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5 * k; g.strokeStyle = 'rgba(40,58,70,.85)'; g.fillStyle = ['#d5f1ff', '#ffe48a', '#ffb27a', '#ff8f7a'][Math.min(3, q - 1)]; g.strokeText(q, a.x, a.y + 2 * k); g.fillText(q, a.x, a.y + 2 * k); g.textBaseline = 'alphabetic';
        }
      } };
  }
  Scenic.LIST.snow = { name: '눈 속 보물찾기', tip: '눈을 눌러 치워요. 숫자는 둘레의 보물 수예요', art: 'field1', cold: 1, items: ['frost', 'marble', 'frost'], make: snow };
  Scenic.PIC.snow = [['snowpile', 0, .14, .9], ['frost', .02, -.2, .46]];
  // 언 물가의 '길에서 생긴 일'. 떠내려가는 수건이나 꽃 속의 벌처럼 겨울과 어긋나는 이야기 대신 나온다
  const TALES = [
    { id: 'ducks', text: '얼음 위에서 오리가 미끄러졌어요.', options: [{ label: '가만히 지켜본다', text: '일어난 자리에 반짝이는 돌이 있었어요.', item: 'stone' }, { label: '손을 흔들어 준다', text: '꽥, 하고 대답하더니 의젓하게 걸어갔어요.' }] },
    { id: 'snowman', text: '누가 만들었는지 눈사람 모자가 삐뚤어요.', options: [{ label: '모자를 바로 씌운다', text: '모자 속에서 볏짚이 한 줌 떨어졌어요.', item: 'straw' }, { label: '나란히 서 본다', text: '키가 비슷했어요.' }] },
    { id: 'breath', text: '얼음 속에 하얀 방울이 층층이 쌓여 있어요.', options: [{ label: '가까이 들여다본다', text: '방울 옆에 얼음꽃이 피어 있었어요.', item: 'frost' }, { label: '숨을 호 불어 본다', text: '얼음이 뿌예졌다가 천천히 맑아졌어요.' }] },
    { id: 'steps', text: '눈 위에 작은 발자국이 이어져 있어요.', options: [{ label: '따라가 본다', text: '발자국이 끝난 곳에 유리구슬이 있었어요.', item: 'marble' }, { label: '옆에 발자국을 남긴다', text: '큰 발자국과 작은 발자국이 나란해졌어요.' }] },
    { id: 'icicle', text: '처마 끝처럼 가지에 고드름이 줄지어 달렸어요.', options: [{ label: '톡톡 두드려 본다', text: '맑은 소리가 나고 마른 나뭇가지가 하나 떨어졌어요.', item: 'wood' }, { label: '햇빛에 비춰 본다', text: '고드름마다 작은 무지개가 들었어요.' }] },
    { id: 'sled', text: '아이가 썰매 줄을 놓쳐 울상이에요.', options: [{ label: '썰매를 잡아 준다', text: '고맙다며 주머니에서 유리구슬을 꺼내 주었어요.', item: 'marble' }, { label: '함께 뛰어간다', text: '썰매는 눈더미에 폭 박혀 있었어요.' }] },
    { id: 'fire', text: '할아버지가 모닥불에 손을 녹이고 있어요.', options: [{ label: '곁에 앉는다', text: '눈을 치우다 나온 옛 물건을 보여 주셨어요. 가져가래요.', item: 'relic' }, { label: '꾸벅 인사한다', text: '"물속 아이들은 따뜻하게 해 주렴." 하셨어요.' }] }];
  return { ICE, frozen, key, fill, quiet, glaze, peek, holes, mound, gift, TALES };
})();

// ===== 가을과 겨울의 새 장소 =====
// 가을의 부들 늪과 단풍 정원 연못, 겨울의 온천과 공장 옆 따뜻한 물길의 대표 놀이. 틀과 보상은 scenic.js의 것을 그대로 쓴다
// 부들 늪: 부들 숨바꼭질(눈으로 쫓기). 단풍 연못: 단풍잎 잇기(끌어서 잇기). 온천: 온천 달걀(때 맞춰 여럿 건지기). 따뜻한 물길: 살얼음 깨기(톡톡 지키기)
(() => {
  const R = Math.random, TAU = Math.PI * 2, pick = a => a[R() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = L => [...L].sort(() => R() - .5), ease = u => u * u * (3 - 2 * u);
  // 앞쪽에 물을 채운다. 위는 풍경으로 옅게 풀린다
  function pond(g, C, top, a, b) {
    const { W, H, k } = C, q = g.createLinearGradient(0, top - 50 * k, 0, H); q.addColorStop(0, `rgba(${a},0)`); q.addColorStop(.14, `rgba(${a},.9)`); q.addColorStop(1, `rgba(${b},.96)`); g.fillStyle = q; g.fillRect(0, top - 50 * k, W, H - top + 50 * k); g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 2 * k; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < 14; i++) { const x = (i * 97.3 + C.t * 7) % (W + 80) - 40, y = top + 14 * k + (i * 61.7) % (H - top - 24 * k), w = (16 + i % 4 * 9) * k; g.moveTo(x - w, y); g.quadraticCurveTo(x, y - 5 * k, x + w, y); } g.stroke();
  }
  const ripple = (g, x, y, r, a, k) => { g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineWidth = 2 * k; g.beginPath(); g.ellipse(x, y, r, r * .3, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; };
  const steam = (g, C, x, y, r, a) => { const s = g.createRadialGradient(x, y, 1, x, y, r); s.addColorStop(0, `rgba(255,255,255,${a})`); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); };

  // ---------- 부들 늪: 숨은 부들을 끝까지 눈으로 따라간다 ----------
  function hide(C) {
    const { W, H, k, lv, man } = C, N = 7, KIND = ['cattail1', 'cattail2', 'cattail3'], kin = Land.KIN.reed.filter(x => Genes.KIN.some(y => y[0] === x)), top = H * .46, Y = H * .8, S = Math.min(190 * k, W * .4); man.hide = 1;
    let no = 0, n = 0, mode = 'show', t = 0, L = [], swaps = 0, sw = null, chose = null, f = null, pic = null;
    const many = () => lv > 2 && no > 2 || no > 4 ? 4 : 3, xOf = i => W * (many() === 3 ? [.2, .5, .8][i] : [.14, .38, .62, .86][i]), size = () => many() === 3 ? S : S * .82;
    function next() { L = mix([0, 1, 2]).concat(R() * 3 | 0).slice(0, many()).map((q, i) => ({ id: KIND[q], i, x: xOf(i), z: 0, up: 0, p: R() * 9, has: false })); pick(L).has = true; f = Core.wildKin(pick(kin), 'm'); pic = null; mode = 'show'; t = 0; chose = null; swaps = Math.round(3 + no * .7 + lv * .35); } next();
    const star = () => n >= 6 ? 3 : n >= 4 ? 2 : 1, dur = () => Math.max(.23, .52 - no * .03 - lv * .018);
    return { star, score: () => n, rise: 1, go: () => (no + (mode === 'open' ? 1 : 0)) / N, part: s => clamp(s === 3 ? (n - 4) / 2 : s === 2 ? n / 4 : n, 0, 1), get mode() { return mode; }, get L() { return L; }, Y,
      down(x, y) { if (mode !== 'pick') return; const q = [...L].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (Math.abs(q.x - x) > size() * .6 || y < top - 40 * k) return; open(q); },
      tick(dt) {
        t += dt; if (mode === 'show' && t > (no ? 1.15 : 1.7)) { mode = 'mix'; t = 0; }
        else if (mode === 'mix') { if (!sw) { if (!swaps--) { mode = 'pick'; t = 0; Sound.pop(); return; } const [a, b] = mix(L); sw = { a, b, ax: a.x, bx: b.x, u: 0 }; Sound.rustle(); } sw.u = Math.min(1, sw.u + dt / dur()); const e = ease(sw.u), h = Math.sin(sw.u * Math.PI); sw.a.x = sw.ax + (sw.bx - sw.ax) * e; sw.b.x = sw.bx + (sw.ax - sw.bx) * e; sw.a.z = h; sw.b.z = -h; if (sw.u >= 1) { sw.a.z = sw.b.z = 0; sw = null; } }
        else if (mode === 'pick' && t > 7) open(null);
        else if (mode === 'open') { for (const q of L) if (q === chose || q.has && t > .3) q.up = Math.min(1, q.up + dt * 5); if (t > 1.35) { if (++no >= N) { no = N; mode = 'end'; return C.end(star()); } next(); } }
        C.set(n, 1 - no / N);
      },
      draw(g) {
        pond(g, C, top, '206,198,152', '112,142,130'); const z = size();
        const fish = q => { if (!pic) pic = View.snap(f, 132, 99, { flare: .3 }); const lift = mode === 'show' ? clamp(1 - (t - (no ? .7 : 1.2)) / .4, 0, 1) : ease(q.up); if (lift <= 0) return; g.save(); g.globalAlpha = Math.min(1, lift * 2); Play.wave(g, pic, q.x + (mode === 'open' ? z * .1 : 0), Y - z * (.12 + .5 * lift), z * .72, 1, C.t); g.restore(); };
        for (const q of [...L].sort((a, b) => a.z - b.z)) {
          const y = Y + q.z * 40 * k; ripple(g, q.x, y, z * (.36 + .03 * Math.sin(C.t * 2 + q.p)), .55, k); g.save(); g.translate(q.x - q.up * z * .22, y + 8 * k); g.rotate(Math.sin(C.t * 1.6 + q.p) * .03 - q.up * .5); const s = z * (1 + q.z * .1); Pics.draw(g, q.id, s, { foot: 1 }); g.restore(); if (q.has && (mode === 'show' || mode === 'open' && q.up)) fish(q);
          if (mode === 'pick' && no < 2 && q === L[0]) { g.save(); g.font = `700 ${22 * k}px ${Juice.face()}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6 * k; g.strokeStyle = 'rgba(40,52,40,.85)'; g.strokeText('어디에 숨었을까요?', W / 2, top + 26 * k); g.fillStyle = '#ffe48a'; g.fillText('어디에 숨었을까요?', W / 2, top + 26 * k); g.restore(); }
          if (mode === 'pick') { const b = Math.sin(C.t * 5) * 4 * k; g.fillStyle = '#ffe48a'; g.strokeStyle = 'rgba(60,46,24,.85)'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(q.x - 12 * k, y + 24 * k + b); g.lineTo(q.x + 12 * k, y + 24 * k + b); g.lineTo(q.x, y + 10 * k + b); g.closePath(); g.stroke(); g.fill(); }
        }
      } };
    function open(q) { mode = 'open'; t = 0; chose = q; const it = L.find(a => a.has); if (q === it) { n++; Sound.good(); Sound.buzz(18); C.say(n === N ? '모두 찾았다!' : '찾았다!', it.x, Y - S * .95, '#ffe48a', 1.15); C.spark(it.x, Y - S * .5, '#ffe48a', 16); } else { Sound.no(); C.say('여기 있었네!', it.x, Y - S * .95, '#ffe0c0', .9); } }
  }

  // ---------- 단풍 정원 연못: 같은 잎을 끌어서 셋 이상 잇는다 ----------
  function link(C) {
    const { W, H, k, lv, man } = C, TIME = 28, N = 6, GOAL = 76 + lv * 3, top = 168 * k, low = H - 18 * k, M = clamp(Math.floor((low - top) / ((W - 20 * k) / N)), 5, 7), s = Math.min((W - 20 * k) / N, (low - top) / M), X0 = (W - s * N) / 2, L0 = low - top - s * M, Y0 = top + Math.max(L0 / 2, Math.min(L0 * .8, L0 - 62 * k)), IDS = ['lfred', 'ginkgo', 'lfgreen', 'oakleaf', 'lforange'].slice(0, lv > 3 ? 5 : 4); man.hide = 1;
    let t = 0, n = 0, chain = [], at = null, idle = 0, hint = null; const grid = Array.from({ length: N }, () => []), fresh = dy => ({ id: pick(IDS), dy, r: (R() - .5) * .5, p: R() * 9 });
    for (let c = 0; c < N; c++) for (let r = 0; r < M; r++) grid[c][r] = fresh(-(M - r) * .4 - 1);
    const xy = (c, r) => [X0 + (c + .5) * s, Y0 + (r + .5) * s], near = (a, b) => Math.abs(a[0] - b[0]) < 2 && Math.abs(a[1] - b[1]) < 2, id = a => grid[a[0]][a[1]].id;
    function find(min = 3) { const seen = {}; let best = null; for (let c = 0; c < N; c++) for (let r = 0; r < M; r++) { if (seen[c + ',' + r]) continue; const q = [[c, r]], G = []; seen[c + ',' + r] = 1; while (q.length) { const a = q.pop(); G.push(a); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const b = [a[0] + i, a[1] + j]; if (b[0] < 0 || b[1] < 0 || b[0] >= N || b[1] >= M || seen[b] || id(b) !== id(a)) continue; seen[b] = 1; q.push(b); } } if (G.length < min) continue; for (const a of G) { const L = walk([a]); if (!best || L.length > best.length) best = L; } } return best && best.length >= min ? best : null; }
    function walk(L) { for (;;) { const a = L.at(-1), nx = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const b = [a[0] + i, a[1] + j]; if (b[0] >= 0 && b[1] >= 0 && b[0] < N && b[1] < M && id(b) === id(a) && !L.some(z => z[0] === b[0] && z[1] === b[1])) nx.push(b); } if (!nx.length) return L; L.push(nx[0]); } }
    const sure = () => { for (let i = 0; i < 30 && !find(); i++) for (const G of grid) for (const a of G) a.id = pick(IDS); }; sure();
    const star = () => n >= GOAL ? 3 : n >= GOAL * .52 ? 2 : 1;
    function cut(L) { const by = {}; for (const [c, r] of L) (by[c] ||= []).push(r); for (const c in by) { const out = new Set(by[c]), keep = []; let gone = 0; for (let r = M - 1; r >= 0; r--) { if (out.has(r)) { gone++; continue; } const a = grid[c][r]; a.dy -= gone; keep.unshift(a); } while (keep.length < M) keep.unshift(fresh(-gone - R() * .3)); grid[c] = keep; } sure(); }
    function done() {
      const L = chain; chain = []; at = null; hint = null; idle = 0; if (L.length < 3) { if (L.length > 1) Sound.no(); return; } const [x, y] = xy(...L.at(-1)), wind = L.length >= 5; let all = L;
      if (wind) { const rest = []; for (let c = 0; c < N; c++) for (let r = 0; r < M; r++) if (!L.some(a => a[0] === c && a[1] === r)) rest.push([c, r]); all = L.concat(mix(rest).slice(0, L.length - 2)); }
      for (const a of all) C.spark(...xy(...a), { lfred: '#e2553d', ginkgo: '#f2c84b', lfgreen: '#8fb85a', oakleaf: '#a9734a', lforange: '#ef9440' }[id(a)], 5); n += all.length; cut(all); Sound.good(); Sound.buzz(wind ? 26 : 14); C.say(wind ? `바람! +${all.length}` : `+${all.length}`, x, y - s * .4, '#ffe48a', wind ? 1.3 : 1);
    }
    function touch(x, y) { const c = Math.floor((x - X0) / s), r = Math.floor((y - Y0) / s); if (c < 0 || r < 0 || c >= N || r >= M) return; const [a, b] = xy(c, r); if (chain.length && Math.hypot(a - x, b - y) > s * .44) return; const i = chain.findIndex(q => q[0] === c && q[1] === r); if (i >= 0) { if (i === chain.length - 2) { chain.pop(); Sound.tap(); } return; } if (chain.length && (!near(chain.at(-1), [c, r]) || id(chain[0]) !== grid[c][r].id)) return; chain.push([c, r]); idle = 0; hint = null; Sound.glow(Math.min(9, chain.length - 1)); Sound.buzz(6); }
    return { star, score: () => n, rise: 1, find, xy, part: q => clamp(q === 3 ? (n / GOAL - .52) / .48 : q === 2 ? n / GOAL / .52 : n / 3, 0, 1), down(x, y) { chain = []; at = [x, y]; touch(x, y); }, move(x, y) { if (!at) return; const [a, b] = at, m = Math.ceil(Math.hypot(x - a, y - b) / (s * .25)) || 1; for (let i = 1; i <= m; i++) touch(a + (x - a) * i / m, b + (y - b) * i / m); at = [x, y]; }, up: done,
      tick(dt) { t += dt; if (!at && (idle += dt) > 3.2 && !hint) hint = find(); for (const G of grid) for (const a of G) if (a.dy < 0) a.dy = Math.min(0, a.dy + dt * (5 + Math.abs(a.dy) * 5)); C.set(n, 1 - t / TIME); if (t >= TIME) { if (chain.length > 2) done(); C.end(star()); } },
      draw(g) {
        const pad = 7 * k; g.save(); g.beginPath(); g.roundRect(X0 - pad, Y0 - pad, s * N + pad * 2, s * M + pad * 2, 20 * k); const q = g.createLinearGradient(0, Y0, 0, Y0 + s * M); q.addColorStop(0, 'rgba(186,214,214,.94)'); q.addColorStop(1, 'rgba(104,150,160,.95)'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3 * k; g.stroke(); g.clip();
        for (let c = 0; c < N; c++) for (let r = 0; r < M; r++) { const a = grid[c][r], [x, y0] = xy(c, r), y = y0 + a.dy * s, on = chain.some(b => b[0] === c && b[1] === r), tip = hint && hint.slice(0, 3).some(b => b[0] === c && b[1] === r); if (y < Y0 - s) continue; if (on || tip) { g.fillStyle = on ? 'rgba(255,246,190,.85)' : `rgba(255,246,190,${.35 + .3 * Math.sin(C.t * 6)})`; g.beginPath(); g.arc(x, y, s * .46, 0, TAU); g.fill(); } g.save(); g.translate(x, y + Math.sin(C.t * 1.4 + a.p) * 1.5 * k); g.rotate(a.r + Math.sin(C.t + a.p) * .06); Pics.draw(g, a.id, s * (on ? .92 : .78)); g.restore(); }
        if (chain.length) { g.strokeStyle = '#fffaf0'; g.lineWidth = 6 * k; g.lineCap = g.lineJoin = 'round'; g.globalAlpha = .85; g.beginPath(); chain.forEach((a, i) => g[i ? 'lineTo' : 'moveTo'](...xy(...a))); if (at) g.lineTo(...at); g.stroke(); g.globalAlpha = 1; } g.restore();
        if (chain.length > 1) { const [x, y] = xy(...chain.at(-1)); g.font = `700 ${24 * k}px sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5 * k; g.strokeStyle = 'rgba(40,40,34,.85)'; g.fillStyle = chain.length > 4 ? '#ffd84f' : '#fff'; g.strokeText(chain.length, x, y - s * .56); g.fillText(chain.length, x, y - s * .56); }
      } };
  }

  // ---------- 온천: 달걀 여섯이 저마다 다른 때에 익는다. 고리가 노랗게 빛날 때 건진다 ----------
  function eggs(C) {
    const { W, H, k, lv, man } = C, TIME = 27, top = H * .36, low = H * .84, OK = Math.max(.6, .95 - lv * .045), S = Math.min(84 * k, W * .22), GOAL = 26 + lv; man.hide = 1;
    let t = 0, n = 0, run = 0; const E = Array.from({ length: 6 }, (_, i) => ({ x: W * [.235, .5, .765][i % 3], y: top + (low - top) * (i < 3 ? .2 : .68), i, t: -.3 - i * .45, need: 0, p: R() * 9, out: 0 })); const cook = e => { e.need = Math.max(1.5, 2.3 + R() * 2.4 - t * .035 - lv * .1); e.bad = 0; }; E.forEach(cook);
    const star = () => n >= GOAL ? 3 : n >= GOAL * .55 ? 2 : 1, ripe = e => e.t >= e.need && e.t < e.need + OK, away = (e, w) => { e.out = .001; e.how = w; };
    return { star, score: () => n, rise: 1, E, ripe, part: s => clamp(s === 3 ? (n / GOAL - .55) / .45 : s === 2 ? n / GOAL / .55 : n, 0, 1),
      down(x, y) {
        const e = E.filter(e => e.t > 0 && !e.out && Math.hypot(e.x - x, e.y - y) < S * .66).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!e) return; Sound.splash();
        if (ripe(e)) { n++; run++; away(e, 'good'); Sound.bite(Math.min(9, run)); Sound.buzz(14); C.say(run > 4 ? `${run}번 이어서!` : '노릇노릇!', e.x, e.y - S * .6, '#ffe48a', run > 4 ? 1.1 : .9); C.spark(e.x, e.y, '#ffe9a0', 12); }
        else { run = 0; away(e, 'raw'); Sound.no(); C.say('아직 덜 익었어요', e.x, e.y - S * .6, '#d8f1ff', .8); }
      },
      tick(dt) {
        t += dt; for (const e of E) { if (e.out) { if ((e.out += dt) > .55) { e.out = 0; e.t = -.25 - R() * .5; cook(e); } continue; } const was = ripe(e); e.t += dt; if (!was && ripe(e)) Sound.pop(); if (e.t >= e.need + OK) { run = 0; away(e, 'over'); C.say('너무 익었어요', e.x, e.y - S * .6, '#ffc0ae', .75); } }
        C.set(n, 1 - t / TIME); if (t >= TIME) C.end(star());
      },
      draw(g) {
        const cx = W / 2, cy = (top + low) / 2, a = W * .485, b = (low - top) * .56; g.save(); g.beginPath(); g.ellipse(cx, cy, a, b, 0, 0, TAU); const q = g.createLinearGradient(0, cy - b, 0, cy + b); q.addColorStop(0, 'rgba(186,228,218,.97)'); q.addColorStop(1, 'rgba(104,184,180,.97)'); g.fillStyle = q; g.fill(); g.clip(); g.lineWidth = 2 * k; for (let i = 0; i < 5; i++) ripple(g, cx + Math.sin(i * 2.4) * a * .5, cy + Math.cos(i * 1.9) * b * .6, ((C.t * 26 + i * 40) % 130) * k, .5 * (1 - ((C.t * 26 + i * 40) % 130) / 130), k); g.restore();
        const m = Math.max(12, Math.round((a + b) * 3.1 / (56 * k))); for (let i = 0; i < m; i++) { const u = i / m * TAU - Math.PI / 2; C.pic(g, 'hotrock', cx + Math.cos(u) * a, cy + Math.sin(u) * b, (58 + i * 7 % 3 * 9) * k, { flip: i % 2 }); }
        for (const e of E) {
          if (e.t < 0 && !e.out) continue; const u = e.out, up = u ? ease(Math.min(1, u / .3)) : 0, hot = ripe(e), r = S * .5, wob = hot ? Math.sin(C.t * 26) * 2.4 * k : Math.sin(C.t * 2 + e.p) * 1.5 * k, pop = Math.min(1, e.t * 5);
          g.save(); g.globalAlpha = u ? clamp((.55 - u) * 5, 0, 1) : 1; ripple(g, e.x, e.y + r * .55, r * 1.05 * pop, .6, k); const id = e.how === 'raw' && u || !hot && !u ? 'eggraw' : 'eggdone'; g.save(); g.translate(e.x + wob, e.y - (e.how === 'over' && u ? -up * 14 * k : up * 46 * k)); if (e.how === 'over' && u) g.filter = 'brightness(.55)'; Pics.draw(g, id, S * .82 * pop); g.restore();
          if (!u) { const v = clamp(e.t / e.need, 0, 1); g.lineCap = 'round'; g.lineWidth = 7 * k; g.strokeStyle = 'rgba(40,86,92,.4)'; g.beginPath(); g.arc(e.x, e.y, r * 1.12, 0, TAU); g.stroke(); g.strokeStyle = hot ? '#ffd23f' : '#ffffff'; g.lineWidth = (hot ? 9 : 6) * k; g.beginPath(); g.arc(e.x, e.y, r * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * (hot ? 1 - (e.t - e.need) / OK : v)); g.stroke(); } g.restore();
        }
        for (let i = 0; i < 9; i++) { const u = (C.t * .13 + i / 9) % 1; steam(g, C, W * (.1 + (i * .37) % .8) + Math.sin(C.t * .6 + i) * 14 * k, low - (low - top) * 1.2 * u, (34 + u * 46) * k, .3 * Math.sin(u * Math.PI)); }
        C.pic(g, 'eggbasket', W * .5, H * .985, 104 * k, { foot: 1 });
      } };
  }

  // ---------- 공장 옆 따뜻한 물길: 번져 오는 살얼음을 깨어 물길을 지킨다 ----------
  function thaw(C) {
    const { W, H, k, lv, man } = C, TIME = 27, N = 5, top = 172 * k, low = H - 116 * k, M = clamp(Math.floor((low - top) / ((W - 20 * k) / N)), 4, 6), s = Math.min((W - 20 * k) / N, (low - top) / M), X0 = (W - s * N) / 2, Y0 = top + (low - top - s * M) * .8, FULL = 12; man.hide = 1;
    const cell = Array.from({ length: N * M }, (_, i) => ({ c: i % N, r: i / N | 0, x: X0 + (i % N + .5) * s, y: Y0 + ((i / N | 0) + .5) * s, a: 0, hp: 0, p: R() * 9, j: R() * 6 })), f = Land.wild('warm', 'm'), fish = { x: W / 2, y: Y0 + s * M / 2, face: 1, tx: W / 2, ty: Y0 + s * M / 2 }, VX = W / 2, VY = H - 54 * k; let pic = null, t = 0, n = 0, next = .4, heat = 0, gush = 0, sum = 0, told = 0, mercy = 0;
    const open = () => cell.filter(a => a.a < .6).length / cell.length, keep = () => t ? sum / t : 1, star = () => n >= 20 && keep() >= .8 ? 3 : n >= 10 && keep() >= .6 ? 2 : 1, edge = a => a.c === 0 || a.r === 0 || a.c === N - 1 || a.r === M - 1;
    const grow = () => { const L = cell.filter(a => !a.hp).map(a => [a, (edge(a) ? 1 : .1) + cell.filter(b => b.hp && Math.abs(b.c - a.c) + Math.abs(b.r - a.r) === 1).length * 1.3]); let r = R() * L.reduce((q, x) => q + x[1], 0); const x = L.find(q => (r -= q[1]) < 0); if (x) { x[0].hp = 1; x[0].a = .02; x[0].age = 0; } };
    for (let i = 0; i < 4; i++) grow();
    return { star, score: () => n, rise: 1, cell, keep, get ready() { return heat >= FULL; }, V: [VX, VY], part: q => clamp(q === 3 ? Math.min(n / 20, keep() / .8) * Math.min(1, t / TIME / .75) : q === 2 ? Math.min(n / 10, keep() / .6) * Math.min(1, t / TIME / .4) : n, 0, 1),
      down(x, y) {
        if (Math.hypot(x - VX, y - VY) < 62 * k && y > Y0 + s * M) { if (heat < FULL) { Sound.tap(); C.say('얼음을 더 깨면 열려요', VX, VY - 50 * k, '#d8f1ff', .75); return; } heat = 0; gush = 1.1; let m = 0; for (const a of cell) if (a.hp) { a.hp = 0; m++; C.spark(a.x, a.y, '#eafaff', 4); } n += m; Sound.splash(); Sound.good(); Sound.buzz(40); C.say('따뜻한 물이다!', W / 2, Y0 + s, '#ffe48a', 1.25); return; }
        const a = cell.find(b => Math.abs(b.x - x) < s / 2 && Math.abs(b.y - y) < s / 2); if (!a || !a.hp) return; a.hp--; a.age = -9; Sound.stamp ? Sound.stamp() : Sound.pop(); Sound.buzz(12); C.spark(a.x, a.y, '#ffffff', a.hp ? 6 : 12); if (!a.hp) { n++; heat = Math.min(FULL, heat + 1); if (heat === FULL && told !== 1) { told = 1; Sound.good(); C.say('밸브를 눌러요!', VX, VY - 50 * k, '#ffe48a', 1); } if (heat < FULL) told = 0; }
      },
      tick(dt) {
        t += dt; sum += open() * dt; gush = Math.max(0, gush - dt); if ((next -= dt) <= 0 && !gush) { grow(); if (R() < .1 + lv * .05) grow(); next = Math.max(.24, .56 - t * .009 - lv * .016); }
        if (!mercy && heat < FULL && cell.every(a => a.hp)) { mercy = 1; heat = FULL; told = 1; Sound.good(); C.say('밸브를 눌러요!', VX, VY - 50 * k, '#ffe48a', 1.1); }   // 물이 다 얼어 버리면 한 번은 밸브가 열린다
        for (const a of cell) { if (a.hp) { a.a = Math.min(1, a.a + dt * 1.1); if (a.hp === 1 && (a.age += dt) > 4.2) { a.hp = 2; a.age = -999; } } else a.a = Math.max(0, a.a - dt * 6); }
        const d = Math.hypot(fish.tx - fish.x, fish.ty - fish.y); if (d < 8 * k || cell.some(a => a.a > .5 && Math.hypot(a.x - fish.tx, a.y - fish.ty) < s * .4)) { const L = cell.filter(a => a.a < .3), q = L.length ? pick(L) : pick(cell); fish.tx = q.x; fish.ty = q.y; } else { const v = 58 * k * dt / d; fish.x += (fish.tx - fish.x) * v; fish.y += (fish.ty - fish.y) * v; if (Math.abs(fish.tx - fish.x) > 6 * k) fish.face = Math.sign(fish.tx - fish.x); }
        C.set(n, 1 - t / TIME); if (t >= TIME) C.end(star());
      },
      draw(g) {
        const pad = 7 * k, bx = X0 - pad, by = Y0 - pad, bw = s * N + pad * 2, bh = s * M + pad * 2; g.save(); g.beginPath(); g.roundRect(bx, by, bw, bh, 22 * k); const q = g.createLinearGradient(0, by, 0, by + bh); q.addColorStop(0, 'rgba(126,184,174,.97)'); q.addColorStop(1, 'rgba(62,122,130,.97)'); g.fillStyle = q; g.fill(); g.strokeStyle = '#f4f8fb'; g.lineWidth = 5 * k; g.stroke(); g.clip();
        g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2.5 * k; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 12; i++) { const x = bx + (i * .618 % 1) * bw, y = by + (((i * .37 + C.t * .16) % 1.1) - .05) * bh, z = (14 + i % 3 * 8) * k; g.moveTo(x, y - z); g.quadraticCurveTo(x + 6 * k, y, x, y + z); } g.stroke();
        if (!pic) pic = View.snap(f, 132, 99, { flare: .3 }); Play.wave(g, pic, fish.x, fish.y, 96 * k, fish.face, C.t);
        if (gush) { const u = 1 - gush / 1.1, z = .5 * Math.sin(u * Math.PI), gy = by + bh * (1 - u * 1.6), w = g.createLinearGradient(0, gy, 0, gy + bh * 1.7); w.addColorStop(0, 'rgba(255,214,150,0)'); w.addColorStop(.3, `rgba(255,214,150,${z})`); w.addColorStop(1, `rgba(255,190,130,${z * .6})`); g.fillStyle = w; g.fillRect(bx, by, bw, bh); for (let i = 0; i < 7; i++) steam(g, C, bx + bw * (i * .618 % 1), gy + bh * (.2 + i * .37 % .3), (46 + i % 3 * 16) * k, z * .7); }
        for (const a of cell) if (a.a > .02) { g.save(); g.translate(a.x, a.y); g.globalAlpha = Math.min(1, a.a * 1.5) * (a.hp > 1 ? 1 : .88); g.scale(a.c % 2 ? -1 : 1, 1); if (a.hp > 1) g.rotate(.04); Pics.draw(g, a.age === -9 && a.hp ? 'icecrack' : 'icepane', s * (.35 + .72 * ease(a.a))); if (a.hp > 1) { g.globalAlpha = .5; Pics.draw(g, 'icepane', s * .92, { turn: .35 }); } g.restore(); }
        for (let i = 0; i < 5; i++) { const u = (C.t * .16 + i / 5) % 1; steam(g, C, bx + bw * (.15 + i * .18), by + bh * (1 - u), (26 + 40 * u) * k, .22 * Math.sin(u * Math.PI)); } g.restore();
        const go = heat / FULL; g.lineWidth = 9 * k; g.strokeStyle = 'rgba(30,56,66,.45)'; g.beginPath(); g.arc(VX, VY, 48 * k, 0, TAU); g.stroke(); g.fillStyle = go >= 1 ? 'rgba(255,226,130,.75)' : 'rgba(244,248,251,.75)'; g.fill(); g.strokeStyle = go >= 1 ? '#ffb52e' : '#ff8a5c'; g.lineCap = 'round'; if (go) { g.beginPath(); g.arc(VX, VY, 48 * k, -Math.PI / 2, -Math.PI / 2 + TAU * go); g.stroke(); } g.save(); g.translate(VX, VY); if (go >= 1) g.rotate(Math.sin(C.t * 16) * .07); Pics.draw(g, 'valve', 74 * k); g.restore();
      } };
  }

  Object.assign(Scenic.LIST, {
    reed: { name: '부들 숨바꼭질', tip: '베타가 숨은 부들을 눈으로 따라가요', art: 'reed', gift: 'hollow', items: ['straw', 'weed', 'straw'], make: hide },
    maple: { name: '단풍잎 잇기', low: 1, tip: '같은 잎을 셋 이상 끌어서 이어요', art: 'maple', gift: 'maple', items: ['almond', 'marble', 'almond'], make: link },
    spring: { name: '온천 달걀', tip: '고리가 노랗게 빛날 때 건져요', art: 'spring', gift: 'teapot', items: ['stone', 'marble', 'stone'], make: eggs },
    warm: { name: '살얼음 깨기', tip: '얼음을 톡톡 깨요. 고리가 차면 밸브를 눌러요', art: 'warm', gift: 'boot', items: ['relic', 'wood', 'relic'], make: thaw } });
  Object.assign(Scenic.PIC, { reed: [['cattail1', -.16, .06, .8], ['cattail2', .16, .1, .72]], maple: [['ginkgo', -.18, .14, .52], ['lfgreen', .2, .14, .5], ['lfred', .02, -.12, .62]], spring: [['eggbasket', 0, .06, .9]], warm: [['icepane', -.04, .12, .78], ['valve', .12, -.16, .5]] });
})();
