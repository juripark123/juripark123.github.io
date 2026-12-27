// 새 장소 넷의 대표 놀이. 틀과 보상은 scenic.js의 것을 그대로 쓰고 놀이만 LIST에 더한다
// 빨래터: 빨래 방망이(박자에 톡). 물레방앗간: 물레 돌리기(빙글빙글 끌기). 옛 양어장: 물 맞추기(누르고 있다 떼기). 검은 물 숲: 등불로 찾기(비추기)
(() => {
  const R = Math.random, TAU = Math.PI * 2, px = () => View.style === 'px', pick = a => a[R() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = L => [...L].sort(() => R() - .5);
  const glow = (g, x, y, r, c) => { const s = g.createRadialGradient(x, y, 1, x, y, r); s.addColorStop(0, c); s.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const box = (g, x, y, w, h, r) => { g.beginPath(); px() ? g.rect(x, y, w, h) : g.roundRect(x, y, w, h, r); };
  const shadow = (g, x, y, a) => { g.fillStyle = 'rgba(40,50,40,.24)'; g.beginPath(); g.ellipse(x, y, a, a * .26, 0, 0, TAU); g.fill(); };

  // ---------- 빨래터: 방망이 두드리기. 줄어드는 고리가 빨래에 닿을 때 톡 ----------
  function bat(C) {
    const { W, H, k, lv, man } = C, X = W * .43, Y = H * .66, S = 250 * k, NEED = 6, COLOR = ['slabb', 'slabp', 'slabw'], beats = [], WIN = .17, SHOW = 1.05;
    let t = 0, at = 1.5, i = 0; while (at < 25) { const gap = Math.max(.5, .98 - lv * .03 - at * .012); beats.push({ at, i: i++ }); if (at > 6 && R() < .2 + lv * .03) beats.push({ at: at + gap / 2, i: i++ }), at += gap; at += gap; }
    const END = beats.at(-1).at + .5, all = beats.length; let n = 0, clean = 0, no = 0, swing = 0, squash = 0, pile = [], foam = [], slide = 0; man.x = W * .84; man.y = H * .9; man.face = -1;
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
        const a = -.12 - (1 - Math.cos(Math.min(1, swing * 1.5) * Math.PI)) / 2 * 1.32; g.save(); g.translate(W * .74, Y + 18 * k); g.rotate(a); g.translate(0, -92 * k); Pics.draw(g, 'bat', 190 * k); g.restore();
      } };
  }

  // ---------- 물레방앗간: 물레 돌리기. 손가락으로 빙글빙글 돌려 알맞은 빠르기를 지킨다 ----------
  function wheel(C) {
    const { W, H, k, lv, man } = C, X = W / 2, Y = H * .45, S = Math.min(W * .72, H * .42), TIME = 25, WIDE = Math.max(1, 1.5 - lv * .06), MAX = 11, FILL = 2.6; let t = 0, w = 0, a = 0, last = null, push = 0, idle = 0, good = 0, bag = 0, bags = 0, near = 0, told = 0, drops = []; man.x = W * .86; man.y = H * .95; man.face = -1; man.z = .9;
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
        g.save(); g.translate(X, Y); g.rotate(a); Pics.draw(g, 'wheel', S); g.restore(); g.fillStyle = px() ? '#cdeef6' : 'rgba(226,246,252,.85)'; for (let i = 0; i < 16; i++) { const u = (C.t * (.6 + w * .09) + i / 16) % 1, q = -1.1 + u * 2.6, r = S * (.5 + .02 * Math.sin(i * 7)); if (w < .6) break; const x = X + Math.sin(q) * r, y = Y - Math.cos(q) * r + u * u * 26 * k; g.globalAlpha = Math.min(1, (1 - u) * 2) * Math.min(1, w / 3); g.fillRect(x - 2 * k, y - 2 * k, 4 * k, (4 + w) * k); } g.globalAlpha = 1;
        // 빠르기 자: 초록 칸 안에 바늘을 둔다
        const L = W * .74, x0 = X - L / 2, y0 = Y + S * .5 + 26 * k, at = v => x0 + clamp(v / MAX, 0, 1) * L, m = mid(); g.fillStyle = 'rgba(24,44,52,.78)'; box(g, x0 - 5 * k, y0 - 5 * k, L + 10 * k, 26 * k, 13 * k); g.fill(); g.fillStyle = ok() ? '#8be06a' : '#5fae55'; box(g, at(m - WIDE), y0, at(m + WIDE) - at(m - WIDE), 16 * k, 8 * k); g.fill(); g.fillStyle = '#fff8e4'; g.strokeStyle = '#2b3a40'; g.lineWidth = 2 * k; box(g, at(w) - 5 * k, y0 - 9 * k, 10 * k, 34 * k, 5 * k); g.fill(); g.stroke();
        g.fillStyle = '#f2dfa8'; for (const d of drops) g.fillRect(d.x - 2.5 * k, d.y - 2.5 * k, 5 * k, 5 * k);
        const by = H * .965; shadow(g, X, by - 4 * k, 46 * k); g.save(); g.beginPath(); g.rect(0, by - 104 * k * (.32 + .68 * bag), W, H); g.globalAlpha = .38; C.pic(g, 'sack', X, by, 104 * k, { foot: 1 }); g.globalAlpha = 1; g.clip(); C.pic(g, 'sack', X, by, 104 * k, { foot: 1 }); g.restore(); for (let i = 0; i < Math.min(bags, 5); i++) C.pic(g, 'sack', W * .09 + i % 3 * 44 * k, by - (i / 3 | 0) * 40 * k, 62 * k, { foot: 1 });
        if (t < 3 && w < 2) { const q = C.t * 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 7 * k; g.lineCap = 'round'; g.beginPath(); g.arc(X, Y, S * .3, q, q + 4.2); g.stroke(); g.fillStyle = '#ffd84f'; g.beginPath(); g.arc(X + Math.cos(q + 4.2) * S * .3, Y + Math.sin(q + 4.2) * S * .3, 15 * k, 0, TAU); g.fill(); }
      } };
  }

  // ---------- 옛 양어장: 물 맞추기. 누르고 있으면 물이 차고, 줄에서 손을 뗀다 ----------
  const IN = [.115, .2, .885, .865];                               // 수조 그림에서 유리 안쪽의 자리
  function pour(C) {
    const { W, H, k, lv, man } = C, S = Math.min(W * .74, H * .42), a0 = 272 / 260, X = W * .46, Y = H * .8, w = a0 > 1 ? S : S * a0, h = w / a0, N = 6, speed = .3 + lv * .022; let no = 0, on = 0, lv0 = 0, v = 0, goal = 0, wait = 0, sum = 0, n = 0, t = 0, slide = 1, best = null, kids = []; man.x = W * .9; man.y = H * .95; man.face = -1; man.z = .9;
    const next = () => { goal = .34 + R() * .5; lv0 = v = 0; wait = 0; best = null; t = 0; slide = 1; }; next(); const star = () => sum >= 13 ? 3 : sum >= 7 ? 2 : 1, L = X - w / 2 + w * IN[0], RR = X - w / 2 + w * IN[2], T0 = Y - h + h * IN[1], B = Y - h + h * IN[3], at = u => B - (B - T0) * u;
    function stop() {
      if (wait) return; on = 0; const e = Math.abs(lv0 - goal), p = e < .035 ? 3 : e < .08 ? 2 : e < .14 ? 1 : 0; sum += p; best = p; wait = 1.05; if (p) { n++; p > 1 ? Sound.good() : Sound.pop(); Sound.buzz(p * 12); C.say(['', '아슬아슬!', '좋아요!', '딱 맞아요!'][p], X, T0 - 26 * k, p === 3 ? '#ffe48a' : '#fff', p === 3 ? 1.2 : 1); C.spark(X, at(lv0), p === 3 ? '#ffe48a' : '#dff6fb', p * 9); if (p === 3) C.hero.act('joy'); } else { Sound.no(); C.say(lv0 > goal ? '너무 많아요' : '조금 모자라요', X, T0 - 26 * k, '#ffc0ae'); }
    }
    return { star, score: () => n, go: () => (no + (wait ? 1 : 0)) / N, rise: 1, get level() { return lv0; }, get goal() { return goal; }, get busy() { return wait > 0 || slide > .05; }, get sum() { return sum; },
      down() { if (!wait && slide < .3) { on = 1; Sound.splash(); } }, up() { if (on) stop(); },
      tick(dt) {
        slide = Math.max(0, slide - dt * 3.2); if (wait) { if ((wait -= dt) <= 0) { wait = 0; if (++no >= N) { if (star() === 3) C.hero.act('joy'); return C.end(star()); } next(); } } else { t += dt; if (on) { v = Math.min(1.7, v + dt * 1.6); lv0 += speed * (.45 + v * .55) * dt; if (R() < dt * 9) Sound.drip && Sound.drip(); if (lv0 >= 1.03) stop(); } else if (t > 9) stop(); } C.set(n, 1 - no / N);
      },
      draw(g) {
        g.save(); g.translate(slide * slide * W * 1.1 - (wait && wait < .25 ? (1 - wait / .25) ** 2 * W * 1.1 : 0), 0); shadow(g, X, Y - 2 * k, w * .52); C.pic(g, 'ctank', X, Y, w, { foot: 1 }); const y = at(clamp(lv0, 0, 1.02)), P = px();
        g.fillStyle = P ? 'rgba(52,64,62,.62)' : 'rgba(66,74,70,.52)'; g.fillRect(L, T0 - h * .02, RR - L, y - T0 + h * .02);                // 아직 빈 자리는 어둡게
        if (lv0 > .01) { const q = g.createLinearGradient(0, y, 0, B); q.addColorStop(0, P ? 'rgba(110,205,225,.75)' : 'rgba(140,214,228,.7)'); q.addColorStop(1, P ? 'rgba(40,130,165,.75)' : 'rgba(62,146,172,.66)'); g.fillStyle = q; g.beginPath(); g.moveTo(L, B); for (let i = 0; i <= 14; i++) g.lineTo(L + (RR - L) * i / 14, y + Math.sin(C.t * 7 + i * .9) * (on ? 4 : 1.4) * k); g.lineTo(RR, B); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5 * k; g.beginPath(); for (let i = 0; i <= 14; i++) g.lineTo(L + (RR - L) * i / 14, y + Math.sin(C.t * 7 + i * .9) * (on ? 4 : 1.4) * k); g.stroke(); }
        const gy = at(goal), hit = best > 1; g.strokeStyle = hit ? '#ffe27a' : '#ff6a4d'; g.lineWidth = 5 * k; g.setLineDash([13 * k, 8 * k]); g.beginPath(); g.moveTo(L + 4 * k, gy); g.lineTo(RR - 4 * k, gy); g.stroke(); g.setLineDash([]); g.fillStyle = hit ? '#ffe27a' : '#ff6a4d'; for (const [x, s] of [[L - 15 * k, 1], [RR + 15 * k, -1]]) { g.beginPath(); g.moveTo(x + s * 12 * k, gy); g.lineTo(x - s * 6 * k, gy - 11 * k); g.lineTo(x - s * 6 * k, gy + 11 * k); g.fill(); }
        if (best) C.fish(g, X + Math.sin(C.t * 2) * w * .12, (y + B) / 2, w * .34, Math.cos(C.t * 2) > 0 ? 1 : -1); g.restore();
        // 꼭지와 물줄기
        const vx = X - w * .02, vy = Y - h - 74 * k; if (on) { g.fillStyle = P ? '#8fdcec' : 'rgba(176,230,240,.9)'; const x = vx + 45 * k, q = 7 * k + Math.sin(C.t * 30) * 1.5 * k; g.fillRect(x - q, vy + 40 * k, q * 2, Math.max(0, at(lv0) - vy - 40 * k)); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - q * .3, vy + 40 * k, q * .5, Math.max(0, at(lv0) - vy - 40 * k)); if (R() < .4) C.spark(x, at(lv0), '#eafaff', 1); } g.save(); g.translate(vx, vy); if (on) g.translate(Math.sin(C.t * 40) * 1, 0); Pics.draw(g, 'valve', 118 * k); g.restore();
      } };
  }

  // ---------- 검은 물 숲: 등불로 찾기. 끌어서 비추고, 숨은 베타를 잠깐 비추고 있으면 찾는다 ----------
  function seek(C) {
    const { W, H, k, lv, man } = C, TIME = 26, top = H * .24, low = H * .93, RAD = Math.max(66, 88 - lv * 2.5) * k, kin = Land.KIN.peat.filter(x => Genes.KIN.some(y => y[0] === x)), kinds = kin.length ? kin : ['br']; let t = 0, x = W / 2, y = H * .62, tx = x, ty = y, n = 0, run = 0, mask = null; man.hide = 1;
    const B = mix([['roots', 0], ['stump', 0], ['mlog', 1], ['pandan', 0], ['roots', 1], ['pandan', 1]]).map(([id, flip], i) => ({ id, flip, x: W * (.17 + (i % 2) * .62 + (R() - .5) * .16), y: H * (.42 + (i >> 1) * .21 + (R() - .5) * .05), s: (id === 'mlog' ? 118 : 138) * k }));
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
        { const q = g.createLinearGradient(0, top - 60 * k, 0, top + 30 * k), c = px() ? '92,60,34' : '104,70,42'; q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(1, `rgba(${c},.94)`); g.fillStyle = q; g.fillRect(0, 0, W, H); }   // 앞쪽은 온통 검붉은 물 g.strokeStyle = 'rgba(236,206,150,.32)'; g.lineWidth = 2 * k; for (let i = 0; i < 12; i++) { const a = (i * 97.3) % W, b = top + (i * 61.7) % (low - top), w = (22 + i % 4 * 10) * k, s = Math.sin(C.t + i) * 3 * k; g.beginPath(); g.moveTo(a - w, b + s); g.quadraticCurveTo(a, b - 5 * k + s, a + w, b + s); g.stroke(); }
        const draw = f => { const z = 84 * k, c = f.pic = f.pic || View.snap(f.f, 132, 99, { flare: .3 }); g.save(); if (f.gone) g.globalAlpha = clamp(1.1 - f.gone, 0, 1); Play.wave(g, c, f.x, f.y, z, f.face, f.p); g.restore(); if (f.lit > 0 && !f.gone) { g.strokeStyle = '#ffe27a'; g.lineWidth = 5 * k; g.lineCap = 'round'; g.beginPath(); g.arc(f.x, f.y, 44 * k, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, f.lit)); g.stroke(); } };
        for (const f of F) if (!f.gone) draw(f); for (const b of B) C.pic(g, b.id, b.x, b.y, b.s, { flip: b.flip }); for (const f of F) if (f.gone) draw(f);
        const D = 4, w = Math.ceil(W / D), h = Math.ceil(H / D); if (!mask || mask.width !== w || mask.height !== h) mask = el('canvas', { width: w, height: h }); const q = mask.getContext('2d'), r = RAD * (1.28 + .03 * Math.sin(C.t * 7)); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.fillStyle = 'rgba(14,9,6,.9)'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out'; const s = q.createRadialGradient(x / D, y / D, r / D * .35, x / D, y / D, r / D); s.addColorStop(0, '#000'); s.addColorStop(.6, 'rgba(0,0,0,.8)'); s.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = s; q.fillRect(0, 0, w, h); g.imageSmoothingEnabled = !px(); g.drawImage(mask, 0, 0, W, H);
        glow(g, x, y, r, 'rgba(255,206,110,.32)'); g.fillStyle = '#ffe9a8'; for (const f of F) if (!f.gone && f.blink < 0 && Math.hypot(f.x - x, f.y - y) > RAD) { g.globalAlpha = Math.sin(clamp(-f.blink / .5, 0, 1) * Math.PI); for (const d of [0, 11]) { g.beginPath(); g.arc(f.x + f.face * (20 - d) * k, f.y - 4 * k, 3.2 * k, 0, TAU); g.fill(); } g.globalAlpha = 1; }   // 어둠 속에서 눈이 깜빡인다
      },
      over(q) { q.save(); q.translate(x + RAD * .6, y - RAD * .62); q.rotate(Math.sin(C.t * 2) * .06); Pics.draw(q, 'lantern2', 74 * k); q.restore(); } };
  }

  Object.assign(Scenic.LIST, {
    wash: { name: '빨래 방망이', tip: '고리가 빨래에 딱 맞을 때 톡!', art: 'wash', gift: 'pot', items: ['stone', 'weed', 'stone'], make: bat },
    mill: { name: '물레 돌리기', tip: '손가락으로 빙글빙글! 초록 칸을 지켜요', art: 'mill', gift: 'windmill', items: ['straw', 'wood', 'straw'], make: wheel },
    farm: { name: '물 맞추기', tip: '누르면 물이 차요. 붉은 줄에서 손을 떼요', art: 'farm', gift: 'well', items: ['marble', 'relic', 'marble'], make: pour },
    peat: { name: '등불로 찾기', tip: '끌어서 비춰요. 숨은 베타를 잠깐 비춰요', art: 'peat', low: 1, gift: 'rootgate', items: ['wood', 'almond', 'wood'], make: seek } });
  Object.assign(Scenic.PIC, { wash: [['slabb', -.02, .16, .78], ['bat', .16, -.14, .6, .7]], mill: [['wheel', 0, 0, .82]], farm: [['ctank', 0, .1, .72], ['valve', .02, -.27, .4]], peat: [['pandan', -.12, .16, .62], ['lantern2', .16, 0, .66]] });
})();
