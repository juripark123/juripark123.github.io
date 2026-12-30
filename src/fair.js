// 계절 마을 축제. 계절마다 여덟째 날부터 사흘 동안 열리고, 계절마다 다른 놀이를 한다. 놓쳐도 다음 계절에 또 온다
// 봄 꽃배 밀기(당겼다 놓기), 여름 물총 쏘기(누른 채 겨누기), 가을 마을 줄다리기(누르고 떼기), 겨울 눈덩이 굴리기(끌고 다니기)
// S.fair = { done: { '해-계절': 가장 좋은 점수 } }
const Fair = (() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, DAY = 8, LONG = 3, W = 340, H = 420, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LIST = [
    { name: '꽃배 축제', text: '꽃배를 밀어 연잎 한가운데로 보내요', tip: '꽃배를 아래로 당겼다 놓아요', hand: 'back', prize: ['lily', 'swans', 'pinkpeb', 'lotusbed'], play: boats },
    { name: '여름 물놀이', text: '물총으로 컵을 채우면 과일이 튀어나와요', tip: '누른 채 따라가 컵을 채워요', hand: 'drag', prize: ['boat', 'corals', 'helmet', 'submarine'], play: squirt },
    { name: '단풍 축제', text: '이웃들과 한편이 되어 줄을 당겨요', tip: '상대가 숨을 고를 때 꾹 누르고, 힘줄 때 떼요', hand: 'tap', prize: ['maple', 'pumpkins', 'barrel', 'cabbage'], play: tug },
    { name: '눈꽃 축제', text: '눈덩이를 굴려 눈사람을 만들어요', tip: '눈덩이를 끌고 다니며 키워요', hand: 'drag', prize: ['lantern', 'crystal', 'whitepeb', 'ghostwood'], play: roll }];
  const inS = d => (d - 1) % 14 + 1, on = () => S().act >= 2 && inS(S().day) >= DAY && inS(S().day) < DAY + LONG, now = () => LIST[Core.season()], key = () => Core.year() + '-' + Core.season(), best = () => ((S().fair || {}).done || {})[key()] || 0, due = () => on() && !best(), left = () => DAY + LONG - inS(S().day);
  // ---------- 그리기 도우미 ----------
  const art = (g, id, x, y, size, o) => { g.save(); g.translate(x, y); if (!Pics.draw(g, id, size, o)) { g.fillStyle = '#e8b04a'; g.beginPath(); g.arc(0, 0, size * .4, 0, TAU); g.fill(); } g.restore(); };
  const shade = (g, x, y, a, k = .22) => { g.fillStyle = `rgba(20,50,60,${k})`; g.beginPath(); g.ellipse(x, y, a, a * .32, 0, 0, TAU); g.fill(); };
  const tile = {}; function ground(g, id, top, go = 0) {              // 위에서 본 물. 천천히 흐른다
    const a = Pics.art('top-' + id), key = View.style + id; g.fillStyle = '#4f93a0'; g.fillRect(0, top, W, H - top); if (!a) return; const c = tile[key] ||= (() => { const c = el('canvas', { width: a.w, height: a.h }); c.getContext('2d').drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h); return c; })();
    const h = Math.round(c.height * W / c.width); g.save(); g.beginPath(); g.rect(0, top, W, H - top); g.clip(); for (let y = top + go % h - h; y < H; y += h) g.drawImage(c, 0, y, W, h + 1); g.restore();
  }
  function bank(g, row, h) { g.drawImage(row, 0, 0, W, h); const e = g.createLinearGradient(0, h - 14, 0, h + 14); e.addColorStop(0, 'rgba(30,60,60,0)'); e.addColorStop(.5, 'rgba(30,60,60,.4)'); e.addColorStop(1, 'rgba(30,60,60,0)'); g.fillStyle = e; g.fillRect(0, h - 14, W, 28); let ok = true; for (let i = 0; i < 3; i++) ok = Pics.fit(g, 'bunting', W * (i + .5) / 3, 16, W / 3 + 3, 40) && ok; }

  // ---------- 봄: 꽃배 밀기. 뒤로 당겼다 놓으면 미끄러진다. 배끼리 부딪쳐 밀어낼 수 있고, 가운데일수록 점수가 크다 ----------
  function boats(C) {
    const X = W / 2, Y = 188, N = 6, RING = [[20, 30], [44, 18], [70, 10], [98, 6]], HOME = [X, 372], L = [], r = 15, flow = [0, 0, 0, 1, -1, 1.5]; let left = N, now = null, pull = null, rest = 0, duck = null, end = 0;
    const worth = b => { const d = Math.hypot(b.x - X, b.y - Y); for (const [m, v] of RING) if (d < m) return v; return 0; }, sum = () => L.reduce((a, b) => a + (b.live ? worth(b) : 0), 0), wind = () => flow[Math.min(N - 1, N - left - (now ? 0 : 1))] || 0;
    const next = () => { if (!left) { now = null; end = .9; return; } now = { x: HOME[0], y: HOME[1], vx: 0, vy: 0, live: 1, a: 0, home: 1 }; if (N - left === 2) C.say('물살이 생겨요', X, 300); if (N - left === 4) { duck = { x: -20, v: 34 }; C.say('오리가 지나가요', X, 300); } left--; }; next();
    const aim = () => { const dx = HOME[0] - pull[0], dy = HOME[1] - pull[1], d = Math.min(96, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); return d < 10 ? null : { vx: Math.cos(a) * d * 6.6, vy: Math.sin(a) * d * 6.6, d, a }; };
    return { left: () => now && now.home ? left + 1 : left, unit: '척', score: sum,
      down(p) { if (now && now.home) pull = p; }, move(p) { if (pull) pull = p; },
      up() { const q = pull && aim(); pull = null; if (!q || !now || q.vy > -30) return; now.vx = q.vx; now.vy = q.vy; now.home = 0; L.push(now); now = null; rest = 0; Sound.splash(); Sound.buzz(12); },
      tick(dt) {
        if (duck) { duck.x += duck.v * dt; if (duck.x > W + 30) duck.v = -34; if (duck.x < -30) duck.v = 34; }
        const w = flow[Math.max(0, N - left - 1)] || 0, n = 4; let busy = false;
        for (let q = 0; q < n; q++) { const h = dt / n; for (const b of L) { if (!b.live) continue; const v = Math.hypot(b.vx, b.vy); if (v > 9) { busy = true; b.vx += w * 34 * h * Math.min(1, v / 150); b.a += (b.vx * .003 - b.a) * Math.min(1, h * 5); } const f = Math.exp(-2.15 * h); b.vx *= f; b.vy *= f; if (v <= 9) b.vx = b.vy = 0; b.x += b.vx * h; b.y += b.vy * h; if (b.x < -r || b.x > W + r || b.y < 82) { b.live = 0; C.say('앗, 멀리 갔어요', clamp(b.x, 60, W - 60), Math.max(110, b.y)); }
          if (duck && Math.hypot(b.x - duck.x, b.y - 292) < r + 17 && v > 20) { const a = Math.atan2(b.y - 292, b.x - duck.x); b.vx = Math.cos(a) * v * .6; b.vy = Math.sin(a) * v * .6; b.x = duck.x + Math.cos(a) * (r + 18); b.y = 292 + Math.sin(a) * (r + 18); duck.v *= -1; Sound.quack(0); } }
          for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const a = L[i], b = L[j]; if (!a.live || !b.live) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d >= r * 2) continue; const nx = dx / d, ny = dy / d, k = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, o = (r * 2 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (k > 0) { a.vx -= k * nx * .92; a.vy -= k * ny * .92; b.vx += k * nx * .92; b.vy += k * ny * .92; if (k > 40) { Sound.bonk(); Sound.buzz(10); C.spark((a.x + b.x) / 2, (a.y + b.y) / 2); } } } }
        if (!now && !busy && !end) { rest += dt; if (rest > .35) { const b = L.at(-1), v = b.live && worth(b); if (v) { C.say(v > 20 ? '한가운데!' : '+' + v, b.x, b.y - 24, v > 20); Sound.scoop(v / 5); } next(); } }
        if (end) { end -= dt; if (end <= 0) C.end(); }
      },
      draw(g) {
        ground(g, 'pond', 60, C.t * 5); bank(g, C.row, 74); const w = wind();
        for (let i = 0; i < 9; i++) { const q = (C.t * (12 + Math.abs(w) * 30) * (w < 0 ? -1 : 1) + i * 97) % (W + 60), x = (q + W + 60) % (W + 60) - 30, y = 110 + i * 53 % 250; g.strokeStyle = `rgba(255,255,255,${w ? .6 : .22})`; g.lineWidth = w ? 2.5 : 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 * (w < 0 ? -1 : 1), y); g.stroke(); }
        art(g, 'pad3', X, Y, 216); g.save(); g.lineWidth = 2; for (const [i, [m]] of RING.entries()) { g.beginPath(); g.ellipse(X, Y, m, m * .92, 0, 0, TAU); g.strokeStyle = 'rgba(255,255,255,.6)'; g.fillStyle = ['rgba(255,214,110,.55)', 'rgba(255,170,180,.35)', 'rgba(255,255,255,.14)', 'rgba(255,255,255,.05)'][i]; g.fill(); g.stroke(); } g.restore();
        if (duck) { shade(g, duck.x, 306, 17); g.save(); g.translate(duck.x, 292 + Math.sin(C.t * 4) * 2); if (duck.v < 0) g.scale(-1, 1); Pics.draw(g, 'duckling', 38); g.restore(); }
        const q = pull && aim(); if (q && q.vy < -30) { let x = HOME[0], y = HOME[1], vx = q.vx, vy = q.vy; g.fillStyle = '#fff8e4'; for (let i = 0; i < 26 && y > 90; i++) { for (let j = 0; j < 3; j++) { const f = Math.exp(-2.15 / 60); vx = (vx + w * 34 / 60 * Math.min(1, Math.hypot(vx, vy) / 150)) * f; vy *= f; x += vx / 60; y += vy / 60; } if (i > 11) break; g.globalAlpha = .95 - i * .07; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); } g.globalAlpha = 1; }
        for (const b of [...L, now].filter(b => b && b.live)) { let x = b.x, y = b.y; if (b.home && pull) { const d = Math.min(1, 40 / (Math.hypot(pull[0] - x, pull[1] - y) || 1)); x += (pull[0] - x) * d * .6; y += (pull[1] - y) * d * .6; } shade(g, x, y + 13, 17); g.save(); g.translate(x, y + Math.sin(C.t * 2.4 + b.x) * 1.4); g.rotate(b.a); Pics.draw(g, 'boat', 42); g.restore(); }
        if (now && now.home && !pull && (C.t * 1.4 | 0) % 2 === 0) { g.strokeStyle = '#ffe48a'; g.lineWidth = 3; g.beginPath(); g.arc(now.x, now.y, 26, 0, TAU); g.stroke(); }
        g.fillStyle = 'rgba(20,60,66,.6)'; for (let i = 0; i < left; i++) { g.globalAlpha = .95; art(g, 'boat', 26 + i * 24, 398, 24); } g.globalAlpha = 1;
      } };
  }

  // ---------- 여름: 물총 쏘기. 누른 채 겨누면 물이 날아간다. 컵이 차면 과일이 튀어나온다. 먼 컵일수록 점수가 크다 ----------
  function squirt(C) {
    const LANE = [[142, 46, 5], [214, 58, 4], [296, 72, 2]], GUN = [W / 2, H + 6], T = 32, CUP = [], drops = [], fly = [], ripple = []; let t = T, at = null, gun = 0, wait = 0, duck = null, dwait = 9, n = 0;
    const add = () => { const i = [0, 1, 2].sort((a, b) => CUP.filter(c => c.i === a).length - CUP.filter(c => c.i === b).length || R() - .5)[0], d = i % 2 ? -1 : 1, gold = n > 3 && R() < .16; n++; CUP.push({ i, d, x: d > 0 ? -34 : W + 34, v: (30 + (T - t) * 1.5 + R() * 14) * (1 + (2 - i) * .1) * d, w: 0, need: [13, 16, 19][i], gold, k: R() < .5 ? 'melon' : 'ball', p: R() * 6 }); };
    add(); add();
    const spot1 = c => { const [y, s] = LANE[c.i]; return [c.x, y + Math.sin(C.t * 2 + c.p) * 2, s]; }, mouth = c => { const [x, y, s] = spot1(c); return [x, y - s * .5, s * .42]; };
    return { left: () => Math.max(0, Math.ceil(t)), unit: '초', score: () => C.n, cups: CUP,
      down(p) { at = p; }, move(p) { if (at) at = p; }, up() { at = null; },
      tick(dt) {
        t -= dt; wait -= dt; dwait -= dt; if (wait <= 0 && CUP.length < 4 && t > 3) { add(); wait = Math.max(.8, 1.7 - (T - t) * .03); } if (dwait <= 0 && !duck && t > 5) { duck = { x: -30, v: 58, y: 214 + (R() < .5 ? 82 : 0) }; dwait = 8; }
        if (at) { gun -= dt; const y = Math.min(at[1], 380); while (gun <= 0) { gun += .034; drops.push({ x: GUN[0], y: GUN[1] - 30, tx: at[0] + (R() - .5) * 11, ty: y + (R() - .5) * 8, k: 0, T: .2 + (H - y) * .00075 }); } if ((C.t * 9 | 0) !== C.beat) { C.beat = C.t * 9 | 0; Sound.stroke(); } }
        for (const o of drops) { o.k += dt / o.T; if (o.k < 1) continue; o.off = 1; let hit = false; for (const c of CUP) { const [x, y, s] = mouth(c); if (c.done || Math.hypot(o.tx - x, (o.ty - y - s * .5) * .8) > s * 1.05) continue; hit = true; c.w++; if (c.w >= c.need) { c.done = 1; const v = LANE[c.i][2] * (c.gold ? 3 : 1); C.add(v, x, y - 22, c.gold); fly.push({ x, y, vy: -330, vx: (R() - .5) * 80, a: 0, k: c.k, t: 1.4 }); C.spark(x, y); Sound.pop(); Sound.scoop(Math.min(12, C.n / 8 | 0)); Sound.buzz(12); } break; }
          if (duck && !hit && !duck.wet && Math.hypot(o.tx - duck.x, o.ty - duck.y) < 24) { duck.wet = 1; duck.v = 150; C.add(-3, duck.x, duck.y - 24); Sound.quack(0); } if (!hit && ripple.length < 26) ripple.push({ x: o.tx, y: o.ty, t: 1 }); }
        for (let i = drops.length; i--;) if (drops[i].off) drops.splice(i, 1);
        for (const c of CUP) { c.x += c.v * dt * (c.done ? 2.2 : 1); if (c.x < -50 || c.x > W + 50) c.off = 1; } for (let i = CUP.length; i--;) if (CUP[i].off) CUP.splice(i, 1);
        if (duck) { duck.x += duck.v * dt; if (duck.x > W + 40) duck = null; } for (const f of fly) { f.vy += 760 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += dt * 7; f.t -= dt; } for (const q of ripple) q.t -= dt * 2.6; for (const A of [fly, ripple]) for (let i = A.length; i--;) if (A[i].t <= 0) A.splice(i, 1);
        if (t <= 0) C.end();
      },
      draw(g) {
        ground(g, 'river', 60, C.t * 9); bank(g, C.row, 86); for (const q of ripple) { g.strokeStyle = `rgba(255,255,255,${q.t * .8})`; g.lineWidth = 2; g.beginPath(); g.ellipse(q.x, q.y, 13 * (1.2 - q.t), 6 * (1.2 - q.t), 0, 0, TAU); g.stroke(); }
        if (duck) { shade(g, duck.x, duck.y + 15, 18); art(g, 'duckling', duck.x, duck.y + Math.sin(C.t * 5) * 2, 42); }
        for (const c of [...CUP].sort((a, b) => a.i - b.i)) { const [x, y, s] = spot1(c), f = Math.min(1, c.w / c.need), h = s * 1.02, top = y - h * .62; art(g, 'pad1', x, y + s * .36, s * 1.5); if (c.gold) { const q = g.createRadialGradient(x, y - s * .1, s * .2, x, y - s * .1, s * .95), a = .75 + .25 * Math.sin(C.t * 8); q.addColorStop(0, `rgba(255,222,110,${a})`); q.addColorStop(.55, `rgba(255,222,110,${a * .6})`); q.addColorStop(1, 'rgba(255,222,110,0)'); g.fillStyle = q; g.fillRect(x - s, y - s * 1.1, s * 2, s * 2); }
          g.save(); g.beginPath(); g.moveTo(x - s * .35, top); g.lineTo(x + s * .35, top); g.lineTo(x + s * .26, top + h); g.lineTo(x - s * .26, top + h); g.closePath(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill(); g.clip(); const fy = top + h - h * .86 * f; g.fillStyle = 'rgba(66,170,214,.85)'; g.fillRect(x - s, fy, s * 2, h); g.fillStyle = 'rgba(210,244,255,.9)'; g.fillRect(x - s, fy, s * 2, 3); if (!c.done) art(g, c.k, x, fy + (f > .12 ? -s * .02 : -s * .1), s * .44); g.restore(); art(g, 'cup2', x, y - h * .12, h * 1.08);
          if (c.gold) art(g, 'fallen', x + s * .36, y - s * .62, s * .36); }
        for (const f of fly) { g.save(); g.translate(f.x, f.y); g.rotate(f.a); Pics.draw(g, f.k, 36); g.restore(); }
        for (const o of drops) { const k = o.k, x = o.x + (o.tx - o.x) * k, y = o.y + (o.ty - o.y) * k - Math.sin(k * Math.PI) * 46, r = 5.4 - k * 2; g.fillStyle = 'rgba(226,248,255,.95)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
        const a = at ? Math.atan2(at[1] - GUN[1], at[0] - GUN[0]) + Math.PI / 2 : 0; g.save(); g.translate(GUN[0], GUN[1]); g.rotate(clamp(a, -1, 1)); art(g, 'squirt', 0, 6, 132); g.restore();
        if (at) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.5; g.beginPath(); g.arc(at[0], Math.min(at[1], 380), 17, 0, TAU); g.stroke(); }
      } };
  }

  // ---------- 가을: 마을 줄다리기. 상대가 숨을 고를 때 누르고, 힘줄 때 뗀다. 세 판 ----------
  function tug(C) {
    const ALL = ['guest1', 'guest2', 'guest3', 'guest4', 'bro', 'sis', 'doctor', 'boat'].sort(() => R() - .5), US = ALL.slice(0, 2), THEM = ALL.slice(2, 5), hero = Hero.create({ style: View.style, look: S().look, face: -1 }), Y = 300, WIN = 62, LIMIT = 20;
    let hold = false, pos = 0, v = 0, st = 'rest', left = 1.6, no = 0, wins = 0, total = 0, t = LIMIT, pause = 1.1, tired = 0, note = '', shakeT = 0, sly = 0; const leaf = Array.from({ length: 14 }, (_, i) => ({ x: R() * W, y: R() * H, p: i, k: ['lfred', 'lforange', 'ginkgo'][i % 3] }));
    const fast = () => 1 - no * .16, turn = () => { if (st === 'rest') { st = 'warn'; left = .42 * fast() + .1; Sound.tick(.4); } else if (st === 'warn' && no && Core.year() > 1 && !sly && R() < .3) { sly = 1; st = 'rest'; left = (1.1 + R() * .5) * fast(); C.say('앗, 속임수!', W / 2, 352); Sound.pop(); }   /* 둘째 해 가을부터 둘째 판과 셋째 판에서는 힘주는 척만 하기도 한다 */
      else if (st === 'warn') { sly = 0; st = 'pull'; left = (1 + R() * .9) * fast(); Sound.hmm(1); } else { st = 'rest'; left = (1.05 + R() * .8) * fast(); Sound.go && Sound.pop(); } };
    const done = win => { const v = win ? 30 + Math.round(Math.max(0, t) / 2) : Math.max(4, Math.round(16 - pos / WIN * 10)); total += v; if (win) wins++; C.add(v, W / 2, 200, win); win ? Sound.good() : Sound.no(); note = win ? '이겼어요!' : '졌어요'; no++; pause = 1.7; hold = false; if (win) hero.act('joy'); };
    return { left: () => pause > 0 && no < 3 ? no + 1 : Math.max(0, Math.ceil(t)), get unit() { return pause > 0 && no < 3 ? '판째' : '초'; }, score: () => C.n, wins: () => wins, foe: () => st,
      down() { hold = true; }, move() {}, up() { hold = false; },
      tick(dt) {
        hero.update(dt, {}); for (const l of leaf) { l.y += dt * (16 + l.p % 5 * 5); l.x += Math.sin(C.t + l.p) * dt * 14; if (l.y > H + 10) { l.y = -10; l.x = R() * W; } }
        if (pause > 0) { pause -= dt; if (pause <= 0) { if (no >= 3) return C.end(); pos = v = tired = 0; t = LIMIT; st = 'rest'; left = 1.5; note = ''; } return; }
        t -= dt; left -= dt; if (left <= 0) turn(); const push = st === 'pull' ? 1 : 0, f = hold ? push ? 58 + tired * 40 : -(32 - tired * 17) : push ? 13 : st === 'rest' ? -3 : 0;    /* +면 상대 쪽(오른쪽)으로 끌려간다 */
        tired = clamp(tired + (hold ? push ? .9 : .22 : -.55) * dt, 0, 1); v += (f - v) * Math.min(1, dt * 7); pos = clamp(pos + v * dt, -WIN, WIN); if (hold && push) { shakeT += dt; if (shakeT > .25) { shakeT = 0; Sound.buzz(18); Sound.bonk(); } }
        if (pos <= -WIN) done(true); else if (pos >= WIN) done(false); else if (t <= 0) done(pos < 0);
      },
      draw(g) {
        g.drawImage(C.town, 210, 40, 280, 346, 0, 0, W, H); const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, 'rgba(255,226,170,.16)'); sky.addColorStop(.62, 'rgba(196,140,80,.12)'); sky.addColorStop(1, 'rgba(120,70,30,.36)'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
        const x = W / 2 + pos, strain = pause > 0 ? 0 : 1, wob = Math.sin(C.t * 26) * (hold && strain ? 1.6 : .4), us = strain && hold ? -.2 : -.07, them = strain && st === 'pull' ? .24 : st === 'warn' ? .12 : .02;
        for (const s of [-1, 1]) { g.strokeStyle = s < 0 ? '#ffe48a' : 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(W / 2 + s * WIN * .62, Y - 8); g.lineTo(W / 2 + s * WIN * .62, Y + 34); g.stroke(); g.setLineDash([]); }
        const man = (id, X, tilt, face, i) => { shade(g, X, Y + 1, 24, .28); g.save(); g.translate(X, Y); g.rotate(tilt + wob * .01 * (i + 1)); if (id === 'hero') hero.draw(g, 0, 0, 120 * Hero.SIZE); else World.put(g, id, 0, 0, 116, C.t * (strain ? 7 : 2) + i, face); g.restore(); };
        US.forEach((id, i) => man(id, x - 84 - i * 36, us, 1, i)); THEM.slice().reverse().forEach((id, i) => man(id, x + 120 - i * 37, them, -1, i)); man('hero', x - 46, us, 1, 3);
        const ry = Y - 52, sag = hold || st === 'pull' ? 1 : 6; for (const [w, c] of [[9, '#5b3d22'], [5.5, '#d3a566']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, ry + 4 + wob); g.quadraticCurveTo(x, ry + sag * 2 + wob, W + 10, ry + 4 - wob); g.stroke(); } art(g, 'lfred', x, ry + 8, 34);
        for (const l of leaf) { g.save(); g.translate(l.x, l.y); g.rotate(Math.sin(C.t * 1.3 + l.p) * .9); g.globalAlpha = .9; Pics.draw(g, l.k, 17); g.restore(); }
        if (strain) { const b = st === 'pull' ? ['영차!', '#c8503f', '#fff'] : st === 'warn' ? ['읏…', '#f0c04e', '#4a3322'] : ['후…', '#6f9a5c', '#fff'], z = 1 + (st === 'pull' ? .08 * Math.sin(C.t * 20) : 0); g.save(); g.translate(clamp(x + 84, 50, W - 50), 146); g.scale(z, z); g.fillStyle = b[1]; g.beginPath(); g.roundRect(-42, -21, 84, 42, 19); g.fill(); g.beginPath(); g.moveTo(-8, 20); g.lineTo(8, 20); g.lineTo(0, 33); g.fill(); g.fillStyle = b[2]; g.font = `700 21px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b[0], 0, 1); g.restore(); g.textBaseline = 'alphabetic'; }
        const m = W - 60, y = 92, q = (pos + WIN) / (WIN * 2); g.fillStyle = 'rgba(58,34,20,.9)'; g.strokeStyle = '#f3e3c2'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(26, y - 11, W - 52, 22, 11); g.fill(); g.stroke(); g.fillStyle = '#b9563f'; g.fillRect(30 + m * .9, y - 7, m * .1, 14); g.fillStyle = '#ffe48a'; g.fillRect(30, y - 7, m * .1, 14); art(g, 'lfred', 30 + m * q, y, 30);
        const say = pause > 0 ? note || `${no + 1}판째` : st === 'pull' ? hold ? '손을 떼요!' : '버텨요' : st === 'rest' ? hold ? '좋아요, 당겨요!' : '지금 눌러요!' : '곧 힘을 줘요'; g.font = `700 ${pause > 0 ? 34 : 24}px ${C.font}`; g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = 'rgba(60,34,18,.88)'; g.fillStyle = st === 'pull' && hold && pause <= 0 ? '#ffb7a6' : '#fff8e4'; g.strokeText(say, W / 2, 386); g.fillText(say, W / 2, 386);
        for (let i = 0; i < 3; i++) { g.globalAlpha = i < wins ? 1 : i < no ? .3 : .75; art(g, i < wins ? 'fallen' : 'plain', W / 2 - 34 + i * 34, 56, 30); } g.globalAlpha = 1;
      } };
  }

  // ---------- 겨울: 눈덩이 굴리기. 새 눈 위를 굴러야 커지고, 커질수록 더 큰 것이 붙는다. 끝나면 눈사람이 된다 ----------
  // 눈밭과 그 아래 마른 풀. 새로 그리지 않고 이미 있는 그림(모래톱, 물가 풀밭)의 붓결을 그대로 쓴다. 그림이 아직 안 왔으면 null
  let field = null; function fields(A, B) {
    if (field) return field; const s = Pics.art('top-sand'), b = Pics.art('bankt'); if (!s || !b) return null; const mk = f => { const c = el('canvas', { width: A, height: B }), g = c.getContext('2d'); f(g); return c; };
    const snow = mk(g => { g.drawImage(s.im, s.x, s.y, s.w, s.h, 0, 0, A, B); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, A, B); g.globalCompositeOperation = 'screen'; g.fillStyle = '#8b9aa8'; g.fillRect(0, 0, A, B); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(244,249,252,.5)'; g.fillRect(0, 0, A, B); });
    const grass = mk(g => { const y = b.y + b.h * .46, h = b.h * .5, H1 = Math.round(A * h / b.w); for (let i = 0; i * H1 < B; i++) { g.save(); g.translate(0, i * H1 + (i % 2 ? H1 : 0)); g.scale(1, i % 2 ? -1 : 1); g.drawImage(b.im, b.x, y, b.w, h, 0, 0, A, H1 + 1); g.restore(); } g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(178,150,96,.62)'; g.fillRect(0, 0, A, B); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(236,228,206,.3)'; g.fillRect(0, 0, A, B); });
    return field = { snow, grass };
  }
  function roll(C) {
    const A = 760, B = 900, T = 36, THING = [['nut', 13, 1, 22, 9], ['lfred', 13, 1, 24, 8], ['berry', 17, 2, 26, 7], ['shell', 21, 3, 30, 6], ['bell', 26, 4, 36, 5], ['lamp', 33, 6, 46, 4], ['paper', 40, 8, 56, 3], ['tub', 48, 12, 72, 2]], snow = el('canvas', { width: A / 2, height: B / 2 }), sg = snow.getContext('2d', { willReadFrequently: true }), rim = el('canvas', { width: A, height: B }), rg = rim.getContext('2d'), mark = el('canvas', { width: A, height: B }), mg = mark.getContext('2d'), L = [], stuck = [], rock = [], dots = Array.from({ length: 130 }, () => [R() * A, R() * B, 1 + R() * 2.4]);
    let x = A / 2, y = B / 2, r = 11, vx = 0, vy = 0, t = T, at = null, spin = 0, dir = 0, cx = x, cy = y, zoom = 1.25, bump = 0, face = 0; let run = null, wait = 6; const free = (X, Y, q) => Math.hypot(X - x, Y - y) > 60 && [...L, ...rock].every(o => Math.hypot(o.x - X, o.y - Y) > q + o.s * .6);
    const put = (into, s, more) => { for (let i = 0; i < 60; i++) { const X = 40 + R() * (A - 80), Y = 40 + R() * (B - 80); if (free(X, Y, s)) { into.push({ x: X, y: Y, s, ...more }); return; } } };
    for (let i = 0; i < 7; i++) put(rock, 66, { k: i % 3 ? 'hotrock' : 'stump' }); for (const [k, need, v, s, n] of THING) for (let i = 0; i < n; i++) put(L, s, { k, need, v, a: (R() - .5) * .6 }); for (let i = 0; i < 9; i++) put(L, 44, { k: 'snowpile', need: 0, v: 0, grow: 2.6 });
    const thaw = (X, Y) => { const d = sg.getImageData(clamp(X / 2 | 0, 0, A / 2 - 1), clamp(Y / 2 | 0, 0, B / 2 - 1), 1, 1).data; return d[3] > 90; };
    return { left: () => Math.max(0, Math.ceil(t)), unit: '초', score: () => C.n + Math.round((r - 11) * .6), stuck: () => stuck.map(s => s.k), size: () => r,
      down(p) { at = p; }, move(p) { if (at) at = p; }, up() { at = null; },
      tick(dt) {
        t -= dt; bump = Math.max(0, bump - dt); const max = 172 - r * .7, sx = (x - cx) * zoom + W / 2, sy = (y - cy) * zoom + H / 2; let ax = 0, ay = 0; if (at) { const dx = at[0] - sx, dy = at[1] - sy, d = Math.hypot(dx, dy) || 1, q = Math.min(1, d / 46); ax = dx / d * max * q; ay = dy / d * max * q; } if (bump <= .22) { vx += (ax - vx) * Math.min(1, dt * 5.5); vy += (ay - vy) * Math.min(1, dt * 5.5); }
        const ox = x, oy = y; x = clamp(x + vx * dt, r, A - r); y = clamp(y + vy * dt, r, B - r); const go = Math.hypot(x - ox, y - oy); if (go > .05) { dir = Math.atan2(y - oy, x - ox); spin += go / r;
          let fresh = 0; for (const s of [-.6, 0, .6]) if (!thaw(x + Math.cos(dir) * r * .8 - Math.sin(dir) * r * s, y + Math.sin(dir) * r * .8 + Math.cos(dir) * r * s)) fresh++; r = Math.min(62, r + go * fresh * .0058); face += go; if (face > 26) { face = 0; Sound.step(); }
          sg.strokeStyle = 'rgba(176,190,176,.95)'; sg.lineWidth = r * .82; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(ox / 2, oy / 2); sg.lineTo(x / 2, y / 2); sg.stroke(); const F = fields(A, B); for (const [q, c, w] of [[rg, '#b9cedd', r * 1.64 + 7], [mg, F ? (C.pat = C.pat || mg.createPattern(F.grass, 'repeat')) : '#b0beb0', r * 1.64]]) { q.strokeStyle = c; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(ox, oy); q.lineTo(x, y); q.stroke(); } }
        for (const o of rock) { const d = Math.hypot(x - o.x, y - o.y), m = r + o.s * .36; if (d < m) { const a = Math.atan2(y - o.y, x - o.x); x = o.x + Math.cos(a) * m; y = o.y + Math.sin(a) * m; if (!bump) { vx = Math.cos(a) * 130; vy = Math.sin(a) * 130; bump = .4; r = Math.max(11, r - 1.5); Sound.bonk(); Sound.buzz(24); C.spark(W / 2 + (x - cx) * zoom, H / 2 + (y - cy) * zoom, '#fff'); } } }
        for (const o of L) { if (o.off) continue; const d = Math.hypot(x - o.x, y - o.y); if (d > r + o.s * .34) continue; if (r >= o.need) { o.off = 1; const X = W / 2 + (o.x - cx) * zoom, Y = H / 2 + (o.y - cy) * zoom; if (o.grow) { r = Math.min(62, r + o.grow); Sound.plop(); C.spark(X, Y, '#fff'); } else { stuck.push({ k: o.k, a: Math.atan2(o.y - y, o.x - x) - spin, s: o.s, v: o.v }); C.add(o.v, X, Y - 16, o.v > 5); Sound.scoop(stuck.length); } Sound.buzz(8); } else { const a = Math.atan2(y - o.y, x - o.x), m = r + o.s * .34; x = o.x + Math.cos(a) * m; y = o.y + Math.sin(a) * m; if (!(C.t - C.told < 1.6)) { C.told = C.t; C.say('더 커져야 해요', W / 2 + (o.x - cx) * zoom, H / 2 + (o.y - cy) * zoom - 24); Sound.tap(); } } }
        // 둘째 해부터는 꼬마가 놓친 눈덩이가 굴러온다. 부딪치면 한데 뭉쳐 훌쩍 커진다
        if (Core.year() > 1) { if (!run) { if ((wait -= dt) < 0 && t > 4) { const s = R() < .5 ? -1 : 1, hw = W / 2 / zoom; run = { x: clamp(cx + s * hw, 10, A - 10), y: clamp(cy + (R() - .5) * 240, 70, B - 70), v: -s * (84 + R() * 26), a: 0 }; Sound.pop(); if ((C.ran = (C.ran || 0) + 1) < 3) C.say('눈덩이를 잡아요!', W / 2, 74, true); } }
          else { run.x += run.v * dt; run.a += dt * 6; run.y += Math.sin(run.a * .5) * 20 * dt; if (Math.hypot(run.x - x, run.y - y) < r + 16) { r = Math.min(62, r + 4); const X = W / 2 + (run.x - cx) * zoom, Y = H / 2 + (run.y - cy) * zoom; C.add(5, X, Y - 16, true); C.spark(X, Y, '#fff'); Sound.scoop(9); Sound.buzz(16); run = null; wait = 6; } else if (run.x < 0 || run.x > A) { run = null; wait = 4; } } }
        const z = clamp(1.25 - (r - 11) * .0118, .66, 1.25); zoom += (z - zoom) * Math.min(1, dt * 2); const hw = W / 2 / zoom, hh = H / 2 / zoom; cx += (clamp(x, hw - 20, A - hw + 20) - cx) * Math.min(1, dt * 5); cy += (clamp(y, hh - 20, B - hh + 20) - cy) * Math.min(1, dt * 5); if (t <= 0) C.end();
      },
      draw(g) {
        g.fillStyle = '#cfdfe9'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-cx, -cy); g.fillStyle = '#f3f8fb'; g.beginPath(); g.roundRect(0, 0, A, B, 40); g.fill(); g.imageSmoothingEnabled = true; const F = fields(A, B); if (F) { g.save(); g.clip(); g.drawImage(F.snow, 0, 0); g.restore(); } g.drawImage(rim, 0, 0); g.drawImage(mark, 0, 0); g.fillStyle = 'rgba(255,255,255,.8)'; for (const [X, Y, q] of dots) { g.beginPath(); g.arc(X, Y, q * .7, 0, TAU); g.fill(); }
        for (let i = 0; i < 16; i++) { const e = i % 4, k = (i / 4 | 0) / 3; art(g, 'snowpile', e < 2 ? k * A : e === 2 ? 0 : A, e < 2 ? e * B : k * B, 110); }
        const low = [...L.filter(o => !o.off), ...rock].filter(o => Math.abs(o.x - cx) < W / zoom && Math.abs(o.y - cy) < H / zoom).sort((a, b) => a.y - b.y); for (const o of low) { shade(g, o.x, o.y + o.s * .36, o.s * .42, .16); const can = o.need && r >= o.need; if (can) { g.fillStyle = `rgba(255,226,130,${.35 + .2 * Math.sin(C.t * 6 + o.x)})`; g.beginPath(); g.arc(o.x, o.y, o.s * .64, 0, TAU); g.fill(); } g.save(); g.translate(o.x, o.y); g.rotate(o.a || 0); if (o.need && !can) g.globalAlpha = .62; Pics.draw(g, o.k, o.s); g.restore(); }
        if (run) { g.fillStyle = `rgba(255,226,130,${.4 + .2 * Math.sin(C.t * 6)})`; g.beginPath(); g.arc(run.x, run.y, 25, 0, TAU); g.fill(); shade(g, run.x + 2, run.y + 13, 17, .24); g.strokeStyle = 'rgba(150,186,208,.55)'; g.lineWidth = 3; g.lineCap = 'round'; for (const k of [-7, 0, 7]) { g.beginPath(); g.moveTo(run.x - Math.sign(run.v) * 24, run.y + k); g.lineTo(run.x - Math.sign(run.v) * (36 + (k ? 0 : 8)), run.y + k); g.stroke(); } g.save(); g.translate(run.x, run.y); g.rotate(run.a * Math.sign(run.v)); orb(g, 0, 0, 16); g.restore(); }
        shade(g, x + r * .14, y + r * .72, r * 1.02, .26); orb(g, x, y, r); for (const s of stuck) { const a = s.a + spin, q = Math.cos(a), X = x + Math.cos(dir) * q * r * .82 - Math.sin(dir) * Math.sin(s.s * 9 + s.a) * r * .6, Y = y + Math.sin(dir) * q * r * .82 + Math.cos(dir) * Math.sin(s.s * 9 + s.a) * r * .6; if (Math.sin(a) < -.25) continue; art(g, s.k, X, Y, Math.min(s.s, r * 1.05) * (.62 + .24 * Math.max(0, Math.sin(a)))); }
        g.restore(); if (at && t > 0) { g.strokeStyle = 'rgba(70,110,140,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(at[0], at[1], 20, 0, TAU); g.stroke(); }
      } };
  }
  function orb(g, x, y, r) { if (Pics.fit(g, 'snowball', x, y, r * 2, r * 2)) return; const s = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); s.addColorStop(0, '#ffffff'); s.addColorStop(.62, '#eaf3f9'); s.addColorStop(1, '#a9c3d6'); g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(96,126,150,.75)'; g.stroke(); }
  // 모은 것으로 꾸민 눈사람
  function snowman(size, L) {
    const w = 300, h = 236, town = World.picScene('village', .3, S().slot); return Scenes.late(el('canvas', { width: w * 2, height: h * 2, class: 'pic', style: 'width:100%', role: 'img', 'aria-label': '완성한 눈사람' }), g => {
      if (town.later) { Scenes.miss++; return; } g.scale(2, 2); g.imageSmoothingEnabled = true; g.drawImage(town, 58, 0, 584, 460, 0, 0, w, h); const s = g.createLinearGradient(0, h - 76, 0, h); s.addColorStop(0, 'rgba(245,250,253,0)'); s.addColorStop(.5, 'rgba(245,250,253,.94)'); s.addColorStop(1, '#f5fafd'); g.fillStyle = s; g.fillRect(0, h - 76, w, 76); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, R() * 190, 2.4, 2.4);
      const r = 34 + (size - 11) * .4, q = r * .66, x = w / 2, y = 206 - r, Y = y - r * 1.55, has = k => L.includes(k); shade(g, x, 202, r * 1.05); const u = r / 155, man = Pics.fit(g, 'snowman', x + 4.5 * u, y - 95 * u, 395 * u, 500 * u); if (!man) { orb(g, x, y, r); orb(g, x, Y, q); g.fillStyle = '#2f2a28'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * q * .34, Y - q * .1, 3.6, 0, TAU); g.fill(); } g.fillStyle = '#e8863a'; g.beginPath(); g.moveTo(x - 3, Y + q * .06); g.lineTo(x + q * .62, Y + q * .2); g.lineTo(x - 3, Y + q * .3); g.closePath(); g.fill(); }
      if (has('tub')) { g.save(); g.translate(x, Y - q * .92); g.scale(1, -1); Pics.draw(g, 'tub', q * 1.5); g.restore(); } else if (has('lfred')) art(g, 'lfred', x + q * .5, Y - q * .8, 34); if (has('bell')) art(g, 'bell', x, y - r * .62, 34); if (has('nut')) for (const k of [.05, .45]) art(g, 'nut', x, y + r * k, 17); if (has('berry')) art(g, 'berry', x - r * .55, y - r * .1, 26); if (has('shell')) art(g, 'shell', x + r * .55, y - r * .05, 26); if (has('lamp')) art(g, 'lamp', x + r + 26, 186, 50); if (has('paper')) art(g, 'paper', x - r - 32, 172, 60);
    });
  }

  // ---------- 함께 쓰는 틀: 창, 남은 시간, 점수, 튀어나오는 글자 ----------
  function play() {
    const f = now(), first = !best(), c = el('canvas', { width: W * 2, height: H * 2, class: 'fairplay', style: 'touch-action:none' }), g = c.getContext('2d'), msg = el('b', { class: 'grow' }), pop = [], bits = []; let over = false, go = false, hand = false;
    const got = el('b', {}, ''), show = v => { got.textContent = first ? `+${prizeOf(v)}` : `${Math.max(best(), v)}점`; }, prize = el('div', { class: 'row fairget', 'aria-label': first ? '끝나면 받는 것' : '선물은 이미 받았어요' }, el('small', {}, first ? '끝나면' : '선물은 받았어요 · 최고 기록'), first ? pict('coin') : pict('star'), got, first ? [Easy.decor(giftOf(f), 34), el('small', {}, Core.decorOf(giftOf(f)).name)] : null); show(0);
    const C = { t: 0, n: 0, row: null, town: World.picScene('village', [.06, .3, .1, .3][Core.season()], S().slot), font: getComputedStyle($('#app')).getPropertyValue('--title') || 'sans-serif', end: () => { if (over) return; over = true; const v = Math.max(0, G.score()); setTimeout(() => { p.close(); finish(v, G); }, 650); },
      say: (s, x, y, big) => pop.push({ s, x, y, t: 1.25, big }), add: (v, x, y, big) => { C.n = Math.max(0, C.n + v); pop.push({ s: (v > 0 ? '+' : '') + v, x, y, t: 1, big, bad: v < 0 }); }, spark: (x, y, col = '#ffe48a') => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R(), v = 60 + R() * 70; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .6, col }); } } };
    try { document.fonts.load(`700 20px ${C.font}`, '눈덩이를잡요!앗속임수멀리갔어요물살이생겨요오리가지나한가운데당겨손을떼버텨지금눌러곧힘줘좋아이졌판째영차읏후더커야해0123456789+-!…,').catch(() => {}); } catch (x) {}
    C.row = Scenes.late(el('canvas', { width: W * 2, height: 280 }), rg => { if (C.town.later) { Scenes.miss++; return; } rg.imageSmoothingEnabled = true; rg.drawImage(C.town, 0, 90, 700, 288, 0, 0, W * 2, 280); });
    const G = f.play(C), tip = el('div', { class: 'fairtip' + (f.play === tug ? ' high' : f.play === boats ? ' low' : ''), 'aria-hidden': 'true' }, el('b', {}, f.tip), el('i', { class: 'hand pict p-hand ' + f.hand })), p = sheet(f.name, [prize, el('div', { class: 'tank fairbox' }, c, tip), el('div', { class: 'legend' }, msg)], { onclose: () => { over = true; Home.ui(); } }); Sound.hold('fair', p.el); Games.front = c;
    const spot = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    c.onpointerdown = e => { if (over) return; if (!go) { go = true; tip.remove(); } hand = true; try { c.setPointerCapture(e.pointerId); } catch (x) {} G.down(spot(e)); }; c.onpointermove = e => { if (hand && !over) G.move(spot(e)); }; c.onpointerup = c.onpointercancel = () => { if (hand && !over) G.up(); hand = false; };
    Games.run(c, dt => {
      C.t += dt; if (go && !over) G.tick(dt); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; G.draw(g); const v = Math.max(0, G.score()); show(v); msg.textContent = `${G.left()}${G.unit}${G.unit === '척' ? ' 남음' : ''} · ${v}점`;
      for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = Math.max(0, b.t / .6); g.fillStyle = b.col; g.beginPath(); g.arc(b.x, b.y, 2.6, 0, 7); g.fill(); }
      g.textAlign = 'center'; g.lineJoin = 'round'; for (const q of pop) { q.t -= dt * 1.1; q.y -= dt * 26; g.globalAlpha = clamp(q.t * 2, 0, 1); g.font = `700 ${q.big ? 27 : 20}px ${C.font}`; g.fillStyle = q.bad ? '#ffb7a6' : q.big ? '#ffe48a' : '#fff8e4'; g.strokeStyle = 'rgba(40,58,66,.9)'; g.lineWidth = 5; const w = g.measureText(q.s).width / 2 + 8, x = clamp(q.x, w, W - w), y = Math.max(26, q.y); g.strokeText(q.s, x, y); g.fillText(q.s, x, y); } g.globalAlpha = 1; for (const A of [pop, bits]) for (let i = A.length; i--;) if (A[i].t <= 0) A.splice(i, 1);
    });
    p.fair = { C, G }; return p;
  }
  // 장식 선물은 해마다 다르다. 네 해가 지나면 처음 것부터 다시 돈다
  function giftOf(f) { return f.prize[(Core.year() - 1) % f.prize.length]; }
  const prizeOf = v => Math.min(150, 40 + v);
  function finish(score, G) {
    const s = S(), f = now(), was = best(), first = !was; s.fair = s.fair || { done: {} }; s.fair.done[key()] = Math.max(was, score, 1); let coin = 0; if (first) { coin = prizeOf(score); s.coin += coin; s.vital += 6; s.decor[giftOf(f)] = (s.decor[giftOf(f)] || 0) + 1; } Core.save(); Sound.win(first || score > was ? 3 : 2);
    const won = G && G.wins ? ['다음에는 꼭 이겨요', '한 판 이겼어요', '두 판 이겼어요!', '세 판 모두 이겼어요!'][G.wins()] : '';
    const q = sheet(G && G.stuck ? '눈사람 완성!' : won ? won : score ? `${score}점!` : '축제에 다녀왔어요', [G && G.stuck ? el('div', { class: 'tank', style: 'background:none;box-shadow:none' }, snowman(G.size(), G.stuck())) : null, first ? el('div', { class: 'tiles c2 mid' }, Easy.loot('coin', null, '+' + coin), Easy.loot(Easy.decor(giftOf(f), 56), Core.decorOf(giftOf(f)).name, '+1', 1)) : el('p', { class: won ? 'row center' : 'row' }, pict('star'), score > was ? '새 기록이에요!' : !was ? '다음에는 점수를 내 봐요' : `가장 높은 점수 ${was}점`), won && first ? el('p', { class: 'center muted' }, `${score}점`) : null], { foot: [btn('좋아요', () => q.close(), 'wide')], onclose: () => Home.ui() });
  }
  const row = make => on() ? make(now().name, `${now().text}. ${left()}일 남았어요${best() ? '' : ' · 처음 놀면 선물을 받아요'}`, play) : null;
  const morning = () => S().act >= 2 && inS(S().day) === DAY ? 'fair' : null, news = () => toast(`${now().name}가 시작됐어요! 사흘 동안 광장에서 열려요`, 4600);
  const pic = n => World.pic(ITEMS.find(i => i.season === Core.season()).id, n, 'item');   // 초롱 걸기와 헷갈리지 않게 그 계절의 꽃과 잎으로 보여 준다
  return { play, row, on, due, pic, morning, news, LIST, DAY, gift: n => giftOf(LIST[n]) };
})();
