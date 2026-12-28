// 환상의 베타 스물한 종. 둘째 해부터 만난다. 아홉은 모험에서(여기 when), 열둘은 할 일을 마치면 찾아온다(mythways.js). 용은 다른 아이 스무 종을 만난 뒤
// 모습은 lib/genes.js의 MYTH와 옷 그림(art/myth-wc-3~6.webp), 소품은 art/myth-prop.webp. 여기는 언제 만나는지와 만남 장면을 맡는다
// 장면은 mythten.js와 같은 꼴 { down, move, up, tick, draw }. 시간 제한이나 실패가 없고, 틀려도 잃는 것이 없다
(() => {
  const { pixel, shadow, dot, line, glowAt, fade, petal, lamp, bead, leafMote, at, thaw, se } = Myth.kit;
  const { pic: art, strip, tex, under, tone, bit, bits } = MythArt;   // art/myth-scene.webp의 그림
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3, hyp = Math.hypot;
  // ---------- 소품 ----------
  const PROP = {"comb":[0,0,108,411],"puff":[112,0,218,400],"feather":[334,0,112,293],"imp":[450,0,120,292],"hoop":[574,0,250,271],"needle":[828,0,210,261],"harp":[1042,0,179,261],"window":[0,415,255,255],"gear1":[259,415,252,252],"reeds":[515,415,202,252],"candy":[721,415,174,250],"bud":[899,415,99,243],"star":[1002,415,248,237],"paperfish":[0,674,251,236],"rock":[255,674,156,236],"plum":[415,674,239,233],"peony":[658,674,242,231],"gear2":[904,674,230,231],"drop":[1138,674,144,230],"pearl":[0,914,214,229],"leaf":[218,914,249,226],"jar":[471,914,165,226],"needles":[640,914,209,224],"petal":[853,914,216,219],"paper":[1073,914,207,218],"seed":[0,1147,143,206],"lampoff":[147,1147,227,206],"lampon":[378,1147,228,206],"cloud":[610,1147,323,200],"lotus":[937,1147,247,198],"yarn":[0,1357,191,194],"shell":[195,1357,207,189],"gear3":[406,1357,185,185],"stone":[595,1357,236,183],"wave":[835,1357,263,178],"key":[1102,1357,169,174],"halo":[0,1555,272,130],"ledge":[276,1555,284,99]};
  let sheet0 = null; const load = () => { if (!sheet0) { sheet0 = new Image(); sheet0.src = 'art/myth-prop.webp'; } return sheet0; };
  // 이름, 가운데 x y, 긴 쪽의 길이. o: a 진하기, rot 기울기, sx sy 늘리기, ax ay 그림의 어디를 (x, y)에 둘지(0~1)
  function pic(g, name, x, y, size, o = {}) { const im = load(), b = PROP[name]; if (!im.complete || !im.naturalWidth || (o.a ?? 1) <= .01) return; const s = size / Math.max(b[2], b[3]), w = b[2] * s, h = b[3] * s; g.save(); g.globalAlpha = o.a ?? 1; g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.sx ?? 1, o.sy ?? 1); g.drawImage(im, ...b, -w * (o.ax ?? .5), -h * (o.ay ?? .5), w, h); g.restore(); }
  Myth.kit.pic = pic; Myth.kit.load = load;   // 환상의 정원(mythgarden.js)이 같은 소품을 쓴다
  const ring = (g, x, y, r, c, w, a) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
  const note = i => { Sound.glow(i); Sound.buzz(12); };
  // 여기를 만지라는 은은한 빛과 붓 동그라미
  const here = (g, x, y, r, A, t, c = '255,250,214') => { glowAt(g, x, y, r * (1.5 + .2 * Math.sin(t * 3)), c, .45 * A); MythArt.here(g, x, y, r, A * .8, t); };

  // 모란: 겹겹이 오므린 꽃잎을 한 장씩 바깥으로 밀어 연다
  function petals({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .45, L = []; for (let i = 0; i < 9; i++) { const inn = i > 4, a = inn ? (i - 5) * TAU / 4 + .5 : i * TAU / 5 - .3; L.push({ a, r: (inn ? 30 : 58) * k, s: (inn ? 128 : 158) * k, dx: 0, dy: 0, off: 0, vx: 0, vy: 0 }); } let hold = null, n = 0, wait = .4;
    const mid = p => [cx + Math.cos(p.a) * (p.r + p.s * .36) + p.dx, y0 + Math.sin(p.a) * (p.r + p.s * .36) + p.dy];
    return {
      down(x, y) { const q = L.filter(p => !p.off).map(p => [p, hyp(mid(p)[0] - x, mid(p)[1] - y)]).sort((a, b) => a[1] - b[1])[0]; if (q && q[1] < 96 * k) { hold = { p: q[0], x, y }; Sound.tap(); } },
      move(x, y) { if (!hold) return; const p = hold.p; p.dx = x - hold.x; p.dy = y - hold.y; if (hyp(p.dx, p.dy) > 62 * k) { const m = mid(p); p.off = 1; p.vx = p.dx * 3; p.vy = p.dy * 3; hold = null; n++; note(n); v.wipe(m[0], m[1], 56 * k); } }, up() { hold = null; },
      tick(dt) { for (const p of L) if (p.off) { p.off += dt; p.dx += p.vx * dt; p.dy += p.vy * dt; } else if (!hold || hold.p !== p) { p.dx *= Math.exp(-dt * 9); p.dy *= Math.exp(-dt * 9); } if (n === L.length && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (!open) shadow(g, cx, y0, 130 * k, .75 * Math.min(1, n / 5)); if (A > 0) put(g, g => { for (const p of L) { const a = p.off ? Math.max(0, 1.7 - p.off) : 1; pic(g, 'petal', cx + Math.cos(p.a) * p.r + p.dx, y0 + Math.sin(p.a) * p.r + p.dy, p.s * (1 + .02 * Math.sin(t * 1.6 + p.a * 3)), { a: A * Math.min(1, a), rot: p.a + Math.PI / 2 + (p.off ? (p.off - 1) * 1.4 : 0), ay: .86 }); } }); } };
  }

  // 연꽃: 연잎을 좌우로 옮겨 떨어지는 이슬을 받는다. 다섯 방울이면 꽃이 핀다. 놓친 이슬은 그냥 물에 떨어진다
  function dew({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .64, w = 176 * k, D = [], pop = []; let x = cx, want = cx, n = 0, next = .3, wait = 1, shine = 0; stage.home = [cx, H * .74];
    return { down(a) { want = clamp(a, w * .4, W - w * .4); }, move(a) { want = clamp(a, w * .4, W - w * .4); },
      tick(dt) { x += (want - x) * Math.min(1, dt * 10); shine = Math.max(0, shine - dt * 2); if (n < 5) { if ((next -= dt) < 0 && D.length < 2) { next = 1.5; D.push({ x: clamp(x + (R() - .5) * W * .75, W * .16, W * .84), y: H * .16, vy: 30 * k }); } } else if ((wait -= dt) < 0) reveal();
        for (let i = D.length; i--;) { const d = D[i]; d.vy = Math.min(d.vy + 120 * k * dt, 190 * k); d.y += d.vy * dt; if (d.y > y0 - 8 * k && d.y < y0 + 30 * k && Math.abs(d.x - x) < w * .52) { D.splice(i, 1); n++; shine = 1; note(n * 2 - 1); v.wipe(x, y0 - 40 * k, (40 + n * 14) * k); } else if (d.y > H * .78) { pop.push({ x: d.x, y: d.y, t: 0 }); D.splice(i, 1); Sound.drip && Sound.drip(); } } },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; if (!open) shadow(g, x, y0 + 46 * k, 120 * k, .2 + .08 * n); put(g, g => {
        const sway = Math.sin(t * 1.4) * 3 * k; under(g, x, y0 + 22 * k, (w * .52) * 2.2, A * .34, '#0c4652'); pic(g, 'leaf', x, y0 + sway, w, { a: A, sy: .42 });
        if (shine) glowAt(g, x, y0 - 30 * k, 90 * k, '255,240,214', .6 * shine * A); const o = n >= 5 ? ease(clamp((1 - wait) * 1.6, 0, 1)) : 0; pic(g, 'bud', x, y0 + sway + 4 * k, (84 + n * 15) * k, { a: A * (1 - o), ay: 1, rot: Math.sin(t * 1.2) * .04 }); if (o) pic(g, 'lotus', x, y0 + sway + 8 * k, (110 + 70 * o) * k, { a: A * o, ay: .92 });
        for (const d of D) pic(g, 'drop', d.x, d.y, 40 * k, { a: A }); for (let i = pop.length; i--;) { const p = pop[i]; if ((p.t += dt * 1.6) > 1) { pop.splice(i, 1); continue; } art(g, 'ripple', p.x, p.y, 74 * k * p.t, { a: A * (1 - p.t), sy: 1.3, tint: '#6fa59a' }); }
      }); } };
  }

  // 이끼: 바위 뒤에 숨은 아이의 꼬리가 보인다. 꼬리가 보이는 바위를 누른다. 세 번이면 나온다
  function peek({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), K = [['rock', .24, .40, 150], ['stone', .72, .36, 142], ['stone', .30, .68, 150], ['rock', .76, .66, 156]].map(([n, x, y, s]) => ({ n, x: x * W, y: y * H, s: s * k, w: 0 })); let c = 0, n = 0, side = 1, u = 0, run = null; stage.home = [cx, H * .52];
    const place = () => { const p = c; do c = R() * 4 | 0; while (c === p); side = K[c].x < cx ? 1 : -1; u = 0; }; place();
    return { down(x, y) { if (n > 2 || run) return; const i = K.findIndex(q => hyp(q.x - x, q.y - y) < q.s * .56), tail = hyp(K[c].x + side * K[c].s * .5 - x, K[c].y - y) < 60 * k; if (tail || i === c) { n++; note(n * 3); K[c].w = 1; v.wipe(K[c].x, K[c].y, 90 * k); const f = [K[c].x, K[c].y]; if (n === 3) { run = { f, t: 0, end: 1, to: [cx, H * .44] }; return; } place(); run = { f, t: 0, to: [K[c].x, K[c].y] }; } else if (i >= 0) { K[i].w = .6; Sound.tap(); } else Sound.drip && Sound.drip(); },
      tick(dt) { for (const q of K) q.w = Math.max(0, q.w - dt * 1.6); u += dt; if (run && (run.t += dt * 1.5) >= 1) { const e = run.end; run = null; u = 0; if (e) reveal(); } },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; const q = K[c]; if (!open) { if (run) { const e = run.t, x = mix(run.f[0], run.to[0], e), y = mix(run.f[1], run.to[1], e) - Math.sin(e * Math.PI) * 30 * k; shadow(g, x, y, 132 * k, .85, run.to[0] - run.f[0]); } else if (n < 3) { const o = ease(clamp(u * 1.4, 0, 1)); shadow(g, q.x + side * (q.s * .20 + 26 * k * o + Math.sin(t * 2.2) * 4 * k), q.y + 8 * k, 132 * k, .85 * o, -side, Math.sin(t * 2.6) * .05); } }
        put(g, g => { for (const r of K) { under(g, r.x, r.y + r.s * .42, (r.s * .52) * 2.2, A * .34, '#0a2a26'); pic(g, r.n, r.x + Math.sin(r.w * 22) * r.w * 7 * k, r.y, r.s, { a: A, rot: Math.sin(r.w * 18) * r.w * .05 }); } }); } };
  }

  // 솜사탕: 손가락으로 둥글게 저으면 솜사탕이 감긴다. 어느 쪽으로 돌려도 된다
  function swirl({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .44, T = []; let u = 0, a0 = null, spin = 0, said = 0; stage.home = [cx, y0];
    const go = (x, y) => { const a = Math.atan2(y - y0, x - cx); if (a0 != null && hyp(x - cx, y - y0) > 16 * k) { let d = a - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.6) { u = Math.min(1, u + Math.abs(d) / (TAU * 4.2)); spin += d; } } a0 = a; T.push({ x, y, t: 1 }); if (T.length > 26) T.shift(); const q = u * 7 | 0; if (q > said) { said = q; note(q); v.wipe(cx, y0, (40 + q * 12) * k); } if (u >= 1) reveal(); };
    return { down(x, y) { a0 = null; go(x, y); }, move: go, up() { a0 = null; }, tick() {},
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; for (const p of T) p.t = Math.max(0, p.t - dt * 1.3); if (A <= 0) return; put(g, g => {
        g.lineCap = 'round'; if (!open) for (let i = 0; i < 3; i++) art(g, 'brushring', cx, y0, (232 + i * 34) * k, { a: A * (.5 + .12 * Math.sin(t * 2 + i)), rot: t * .7 + i * 2.1, tint: ['#f0a6cf', '#8fc6ee', '#c3a4ea'][i] });
        for (let i = 1; i < T.length; i++) art(g, 'puff1', T[i].x, T[i].y, (26 + 30 * T[i].t) * k, { a: A * T[i].t, rot: i * 1.7, tint: i % 2 ? '#f3a9d2' : '#93cdf2' });
        pic(g, 'candy', cx - 6 * k, y0 + 8 * k, (70 + 190 * ease(u)) * k, { a: A, rot: Math.sin(spin) * .10 }); }); if (!open) shadow(g, cx, y0 - 14 * k, 120 * k, .5 * u); } };
  }

  // 꿀: 막대에 묻은 꿀을 손으로 죽 끌어내려 병에 담는다. 세 번이면 병이 찬다. 놓치면 꿀이 도로 올라간다
  function pour({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), a = [cx, H * .37], j = [cx, H * .66], s = 190 * k, mouth = j[1] - s * .34; let f = null, back = null, n = 0, fill = 0, wait = .9; stage.home = [cx, H * .68];
    return { down(x, y) { if (n < 3 && hyp(x - a[0], y - H * .27) < 110 * k) { f = [x, y]; Sound.tap(); } }, move(x, y) { if (!f) return; f = [x, y]; if (y > mouth && Math.abs(x - j[0]) < s * .42) { f = null; n++; note(n * 3 - 1); v.wipe(j[0], j[1], (54 + n * 16) * k); } }, up() { if (f) { back = [...f, 1]; f = null; } },
      tick(dt) { fill += (n / 3 - fill) * Math.min(1, dt * 3); if (back && (back[2] -= dt * 3) <= 0) back = null; if (n === 3 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; put(g, g => {
        pic(g, 'jar', ...j, s, { a: A * .92 }); const w = s * .60, h = s * .56, y1 = j[1] + s * .43; g.save(); g.beginPath(); g.roundRect(j[0] - w / 2, y1 - h, w, h, 16 * k); g.clip(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = A * .95; g.fillStyle = tex(g, 'honey'); const y = y1 - h * fill; g.beginPath(); g.moveTo(j[0] - w, y1 + 9); for (let i = 0; i <= 8; i++) g.lineTo(j[0] - w / 2 + w * i / 8, y + Math.sin(t * 2 + i) * 3 * k); g.lineTo(j[0] + w, y1 + 9); g.fill(); g.restore();
        const q = f || (back && [mix(a[0], back[0], back[2]), mix(a[1], back[1], back[2])]), sag = Math.sin(t * 2); if (q) { const y = a[1] - 26 * k, d = Math.max(20 * k, hyp(q[0] - a[0], q[1] - y)); art(g, 'pour', a[0], y, d, { a: A, ay: .02, rot: Math.atan2(a[0] - q[0], q[1] - y), sx: clamp(150 * k / d, .28, 1.1) }); art(g, 'honeydrop', q[0], q[1] + 4 * k, 44 * k, { a: A, ay: .6 }); }
        else if (n < 3 && !open) { here(g, a[0], a[1] + 14 * k, 34 * k, A, t); art(g, 'honeydrop', a[0], a[1] - 12 * k, (46 + 5 * sag) * k, { a: A, ay: .06 }); } pic(g, 'comb', cx, H * .385, 214 * k, { a: A, ay: 1, rot: Math.sin(t * .9) * .03 });
      }); if (!open) shadow(g, j[0], j[1] + 18 * k, 92 * k, .55 * fill); } };
  }

  // 뜨개: 왼쪽 오른쪽을 번갈아 눌러 목도리를 뜬다. 같은 쪽을 또 눌러도 풀리지 않는다
  function knit({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .32, w = 168 * k, h = 25 * k; let n = 0, side = 0, u = 1, wait = .5; stage.home = [cx, H * .62];
    return { down(x) { const s = x < cx ? 0 : 1; if (n > 9) return; if (s !== side) return Sound.tap(); side = 1 - side; n++; u = 0; note(n % 2 ? n : n - 1); v.wipe(cx, y0 + n * h, 66 * k); }, tick(dt) { u = Math.min(1, u + dt * 6); if (n === 10 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; put(g, g => {
        // 목도리 그림을 아래쪽부터 한 단씩 드러낸다. 술은 늘 맨 아래에 있다
        if (n) { const b = MythArt.BOX.scarf, s = w / b[2], body = b[3] * .80, len = (n - 1 + u) * h; g.save(); g.translate(cx + Math.sin(t * 1.5) * 2 * k, y0 - h * .4); g.beginPath(); g.rect(-w, 0, w * 2, H); g.clip(); art(g, 'scarf', 0, len - body * s, b[3] * s, { a: A, ay: 0 }); g.restore(); }
        g.globalAlpha = A; g.lineCap = 'round'; g.strokeStyle = tex(g, 'yarntex'); g.lineWidth = 5.5 * k; g.beginPath(); g.moveTo(cx + w * .4, y0); g.bezierCurveTo(W * .95, H * .36, W * .98, H * .6, W * .84, H * .68); g.stroke(); pic(g, 'yarn', W * .82, H * .70, (112 - n * 5) * k, { a: A, rot: n * .5 + (1 - u) * -.5 });
        pic(g, 'needles', cx, y0 - 26 * k, 176 * k, { a: A, rot: (side ? 1 : -1) * .10 * Math.sin(u * Math.PI) }); if (!open) here(g, cx + (side ? 1 : -1) * 96 * k, y0 - 14 * k, 42 * k, A, t); }); if (!open) shadow(g, cx, H * .66, 120 * k, .05 * n, Math.cos(t)); } };
  }

  // 민들레: 꽃씨를 쓸어 날린다. 날아간 씨앗이 물에 내려앉는다
  function blow({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), P = [[.20, .66, 200], [.52, .58, 236], [.80, .68, 192]].map(([x, y, s]) => ({ x: x * W, y: y * H, s: s * k, on: 1 })), B = []; let last = null, n = 0, wait = 1.1; stage.home = [cx, H * .60]; const head = p => [p.x, p.y - p.s * .78];
    return { down(x, y) { last = [x, y]; }, up() { last = null; }, move(x, y) { if (!last) return; const dx = x - last[0], dy = y - last[1], d = hyp(dx, dy); if (d < 14 * k) return; for (const p of P) { const h = head(p); if (!p.on || hyp(h[0] - (x + last[0]) / 2, h[1] - (y + last[1]) / 2) > 66 * k) continue; p.on = 0; n++; note(n * 3 - 1); v.wipe(h[0], h[1], 80 * k); for (let i = 0; i < 13; i++) B.push({ x: h[0] + (R() - .5) * 60 * k, y: h[1] + (R() - .5) * 60 * k, vx: dx / d * (60 + R() * 120) * k, vy: dy / d * 60 * k - (20 + R() * 60) * k, z: R() * 6, t: 3.4, s: (34 + R() * 16) * k }); } last = [x, y]; },
      tick(dt) { if (n === 3 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .7), t = stage.t; if (!open) shadow(g, stage.me.x, stage.me.y, 130 * k, .12 + .2 * n, stage.me.face); put(g, g => { if (A > 0) for (const p of P) { const r = Math.sin(t * 1.3 + p.x) * .04; if (p.on) pic(g, 'puff', p.x, p.y, p.s, { a: A, ax: .51, ay: 1, rot: r }); else art(g, 'stalk', p.x, p.y, p.s * .84, { a: A, ay: 1, rot: r }); }
        for (let i = B.length; i--;) { const b = B[i]; b.t -= dt; b.vx *= Math.exp(-dt * .7); b.vy += (26 * k - b.vy) * dt * .7; b.x += (b.vx + Math.sin(t * 2 + b.z) * 14 * k) * dt; b.y += b.vy * dt; if (b.t <= 0) { B.splice(i, 1); continue; } pic(g, 'seed', b.x, b.y, b.s, { a: Math.min(1, b.t) * (open ? A : 1), rot: Math.sin(t * 1.4 + b.z) * .35 }); } }); } };
  }

  // 자개: 조개 하나에 그림자가 숨는다. 조개들이 자리를 바꾼 뒤 어디에 있는지 맞힌다. 틀리면 천천히 다시 보여 준다
  function shells({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), P = [[cx - W * .29, H * .40], [cx + W * .29, H * .40], [cx, H * .64]], L = [0, 1, 2].map(i => ({ p: i, x: P[i][0], y: P[i][1], o: 0, w: 0 })); let c = R() * 3 | 0, n = 0, st = 'show', u = 0, left = 3, slow = 1, sw = null, wait = 0; stage.home = [cx, H * .5];
    const mixUp = () => { const a = R() * 3 | 0, b = (a + 1 + (R() * 2 | 0)) % 3; sw = { a: L.find(q => q.p === a), b: L.find(q => q.p === b), pa: P[a], pb: P[b], ia: a, ib: b, t: 0 }; Sound.tap(); };
    return { down(x, y) { if (st !== 'ask') return; const i = L.findIndex(q => hyp(q.x - x, q.y - y) < 74 * k); if (i < 0) return; if (i === c) { n++; note(n * 4); v.wipe(L[i].x, L[i].y, 96 * k); st = n === 2 ? 'end' : 'show'; u = 0; left = 4; slow = 1; if (n < 2) c = i; } else { L[i].w = 1; Sound.drip && Sound.drip(); st = 'show'; u = 0; left = 2; slow = 1.5; } },
      tick(dt) { u += dt; for (const q of L) q.w = Math.max(0, q.w - dt * 1.6); const op = st === 'end' || st === 'show' && u < 1.5; L.forEach((q, i) => q.o = clamp(q.o + (op && i === c ? 1 : -1) * dt * 3.4, 0, 1)); if (st === 'show' && u > 2) { st = 'mix'; mixUp(); } else if (st === 'mix' && sw) { sw.t += dt / (.62 * slow); const e = Math.min(1, sw.t), z = e * e * (3 - 2 * e), f = (q, A, B, s) => { q.x = mix(A[0], B[0], z) + Math.sin(z * Math.PI) * s * (B[1] - A[1]) * .3; q.y = mix(A[1], B[1], z) + Math.sin(z * Math.PI) * s * 44 * k; }; f(sw.a, sw.pa, sw.pb, 1); f(sw.b, sw.pb, sw.pa, -1); if (e >= 1) { sw.a.p = sw.ib; sw.b.p = sw.ia; sw = null; if (--left > 0) mixUp(); else st = 'ask'; } } else if (st === 'end' && u > .8) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; put(g, g => { L.forEach((q, i) => { const s = 138 * k, x = q.x + Math.sin(q.w * 20) * q.w * 8 * k; under(g, x, q.y + s * .45, (s * .5) * 2.2, A * .34, '#20202c'); if (st === 'ask') here(g, x, q.y + 4 * k, 82 * k, A, t); if (q.o > .02) { glowAt(g, x, q.y, s * .8, '226,240,255', .5 * A * q.o); pic(g, 'pearl', x, q.y + s * .5, s * 1.06, { a: A * Math.min(1, q.o * 2), ay: 1, sy: .75 + .25 * q.o }); } if (q.o < .98) pic(g, 'shell', x, q.y + s * .5, s, { a: A * (1 - q.o), ay: 1 }); }); }); if (!open) { const q = L[c]; shadow(g, q.x, q.y - 22 * k, 96 * k, .85 * q.o * A); } } };
  }

  // 색유리: 어긋난 둥근 창을 돌려 맞춘다. 납선이 이어지면 빛이 물속까지 내려온다
  function rose({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .42, r = Math.min(150 * k, W * .40), Q = [{ a: .42, r0: .57, r1: 1.02 }, { a: -.36, r0: .27, r1: .57 }]; let hold = null, n = 0, wait = 1; stage.home = [cx, H * .70]; const off = q => { const s = TAU / 8; return q.a - Math.round(q.a / s) * s; };
    return { down(x, y) { const d = hyp(x - cx, y - y0) / r; if (d > 1.35 || d < .1) return; const i = d > .57 ? 0 : 1, q = Q[Q[i].ok ? 1 - i : i]; if (q.ok) return; hold = { q, a: Math.atan2(y - y0, x - cx) }; Sound.tap(); },
      move(x, y) { if (!hold) return; const a = Math.atan2(y - y0, x - cx), d = Math.atan2(Math.sin(a - hold.a), Math.cos(a - hold.a)); hold.q.a += d; hold.a = a; }, up() { if (hold && Math.abs(off(hold.q)) < .13) { hold.q.a -= off(hold.q); hold.q.ok = 1; n++; note(n * 4); v.wipe(cx, H * .70, (70 + 30 * n) * k); } hold = null; },
      tick(dt) { if (n === 2 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t, li = (n + (n < 2 ? .5 * (1 - Math.min(1, Math.abs(off(Q.find(q => !q.ok))) / .39)) : 0)) / 2; if (A <= 0) return; put(g, g => {
        ['#e0454a', '#f2b23c', '#4a78d8'].forEach((c, i) => { const x = cx + (i - 1) * r * .5, b = cx + (i - 1) * r * 1.0; MythArt.beam(g, x, y0 + r * .55, r * .72, H * .92 - y0 - r * .55, (b - x) * 1.1, c, A * li * (.95 + .08 * Math.sin(t * 1.4 + i))); });
        glowAt(g, cx, y0, r * 1.5, '255,240,200', (.15 + .4 * li) * A); const b = PROP.window, im = load(); if (!im.naturalWidth) return; const ringOf = (a, r0, r1) => { g.save(); g.translate(cx, y0); g.beginPath(); g.arc(0, 0, r * r1, 0, TAU); g.arc(0, 0, Math.max(.1, r * r0), 0, TAU, true); g.clip(); g.rotate(a); g.globalAlpha = A; g.drawImage(im, ...b, -r, -r, r * 2, r * 2); g.restore(); }; ringOf(0, 0, .28); for (const q of Q) ringOf(q.a, q.r0, q.r1);
        for (const z of [.57, .27]) ring(g, cx, y0, r * z, tex(g, 'iron'), 6 * k, A); const q0 = hold ? hold.q : n < 2 && !open && Q.find(q => !q.ok); if (q0) art(g, 'brushring', cx, y0, r * 2.16 * (q0.r1 > .9 ? 1.02 : .60), { a: A * (hold ? .95 : .45 + .3 * Math.sin(t * 3)), rot: q0.a, tint: '#fff0b8' });
      }); if (!open) shadow(g, stage.me.x, Math.max(H * .66, stage.me.y), 124 * k, .15 + .6 * li, stage.me.face); } };
  }

  // 종이접기: 네 모서리를 가운데로 끌어 접는다. 다 접으면 종이 물고기가 된다
  function fold({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .45, s = Math.min(W * .37, 145 * k), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(d => ({ d, t: 0, ok: 0 })); let hold = null, n = 0, wait = 1.2;
    return { down(x, y) { const q = C.filter(c => !c.ok).map(c => [c, hyp(cx + c.d[0] * s * (1 - c.t) - x, y0 + c.d[1] * s * (1 - c.t) - y)]).sort((a, b) => a[1] - b[1])[0]; if (q && q[1] < 80 * k) { hold = q[0]; Sound.tap(); } },
      move(x, y) { if (!hold) return; const c = hold; c.t = clamp(1 - ((x - cx) * c.d[0] + (y - y0) * c.d[1]) / (2 * s), 0, 1); if (c.t > .84) { c.t = 1; c.ok = 1; hold = null; n++; note(n * 2); v.wipe(cx + c.d[0] * s * .7, y0 + c.d[1] * s * .7, 66 * k); } }, up() { hold = null; },
      tick(dt) { for (const c of C) if (!c.ok && c !== hold) c.t = Math.max(0, c.t - dt * 2.4); if (n === 4 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t, e = n === 4 ? ease(clamp((1.2 - wait - .15) * 1.9, 0, 1)) : 0; if (A <= 0) return; if (!open) shadow(g, cx, y0 + 10 * k, 120 * k, .10 * n); put(g, g => { g.translate(cx, y0 + Math.sin(t * 1.5) * 3 * k); if (e < 1) { g.save(); const z = 1 - .55 * e; g.scale(z, z); g.rotate(e * .8);
          const poly = i => { const c = C[i], [a, b] = c.d, u = s * c.t; return [[a * (s - u), b * s], [a * s, b * (s - u)]]; };
          const O = C.flatMap((c, i) => i % 2 ? poly(i) : poly(i).reverse());
          g.globalAlpha = A * .3 * (1 - e); g.fillStyle = '#1c2438'; g.beginPath(); O.forEach((p, i) => i ? g.lineTo(p[0] + 5 * k, p[1] + 9 * k) : g.moveTo(p[0] + 5 * k, p[1] + 9 * k)); g.fill();
          g.save(); g.beginPath(); O.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.clip(); pic(g, 'paper', 0, 0, s * 2.2, { a: A * (1 - e) }); g.restore();
          C.forEach((c, i) => { if (c.t < .02) return; const [p, q] = poly(i), m = [c.d[0] * s * (1 - c.t), c.d[1] * s * (1 - c.t)]; g.globalAlpha = A * (1 - e); g.fillStyle = tex(g, 'indigo'); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.lineTo(...m); g.fill(); g.strokeStyle = tex(g, 'silk'); g.lineWidth = 3 * k; g.beginPath(); g.moveTo(...p.map((x, j) => mix(x, m[j], .75))); g.lineTo(...q.map((x, j) => mix(x, m[j], .75))); g.stroke(); g.strokeStyle = '#2a2430'; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(...p); g.lineTo(...m); g.lineTo(...q); g.closePath(); g.stroke(); });
          if (!open) for (const c of C) if (!c.ok && c !== hold) { here(g, c.d[0] * s * .92, c.d[1] * s * .92, 26 * k, A * .9, t); const q = .66 - .3 * (t * .6 % 1); art(g, 'chevron', c.d[0] * s * q, c.d[1] * s * q, 26 * k, { a: A * .8 * Math.sin((t * .6 % 1) * Math.PI), rot: Math.atan2(-c.d[1], -c.d[0]) + Math.PI / 2, tint: '#a5622e' }); } g.restore(); }
        if (e) pic(g, 'paperfish', 0, 0, (110 + 90 * e) * k, { a: A * e, rot: Math.sin(t * 2.4) * .06 }); }); } };
  }

  // 자수: 빛나는 자리를 차례로 눌러 매화를 수놓는다
  function stitch({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .43, r = Math.min(158 * k, W * .42), P = Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? .24 : .62; return [cx + Math.cos(a) * r * q, y0 + r * .05 + Math.sin(a) * r * q]; }), nd = { x: P[0][0] + 30 * k, y: P[0][1] - 20 * k }; let n = 0, wait = 1; stage.home = [cx, H * .70];
    return { down(x, y) { if (n > 10) return; const p = P[n]; if (hyp(p[0] - x, p[1] - y) < 50 * k) { n++; note(n - 1); v.wipe(p[0], p[1], 44 * k); } else Sound.tap(); }, tick(dt) { const p = P[Math.max(0, Math.min(10, n - 1))], e = Math.min(1, dt * 11); if (n) { nd.x += (p[0] - nd.x) * e; nd.y += (p[1] - nd.y) * e; } if (n === 11 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .9), t = stage.t, e = n > 10 ? ease(clamp((1 - wait) * 1.7, 0, 1)) : 0; if (A <= 0) return; put(g, g => { pic(g, 'hoop', cx, y0, r * 2.24, { a: A }); g.lineCap = g.lineJoin = 'round'; if (e < 1) for (let i = Math.max(0, n - 1); i < 10; i++) for (let j = 1; j < 5; j++) bit(g, 'dab', mix(P[i][0], P[i + 1][0], j / 5), mix(P[i][1], P[i + 1][1], j / 5), 6 * k, A * .6 * (1 - e), 0, 0, '#4f8a86');
        if (n > 1) for (const [c, w] of [['#a8783a', 8.6], [tex(g, 'silk'), 7]]) { g.globalAlpha = A * (1 - e); g.strokeStyle = c; g.lineWidth = w * k; line(g, P.slice(0, n)); g.stroke(); } if (e) pic(g, 'plum', cx, y0 + r * .05, r * 1.46 * (.8 + .2 * e), { a: A * e });
        if (n < 11 && !open) { here(g, ...P[n], 26 * k, A, t); art(g, 'knot', ...P[n], (22 + 3 * Math.sin(t * 4)) * k, { a: A }); } if (e < .5) pic(g, 'needle', nd.x, nd.y, 130 * k, { a: A * (1 - e * 2), ax: .01, ay: .99 }); }); if (!open) shadow(g, stage.me.x, Math.max(H * .70, stage.me.y), 120 * k, .05 * n, stage.me.face); } };
  }

  // 등불: 켜진 등에서 불을 옮겨 물 위의 등을 모두 밝힌다. 꺼지는 등은 없다
  function lights({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), L = [[.50, .70], [.20, .58], [.80, .55], [.33, .37], [.70, .32]].map(([x, y], i) => ({ x: x * W, y: y * H, on: i ? 0 : 1, u: i ? 0 : 1, z: i * 1.7 })); let f = null, n = 1, wait = .8; stage.home = [cx, H * .5]; const pos = l => [l.x + Math.sin(stage.t * .6 + l.z) * 8 * k, l.y + Math.sin(stage.t * 1.3 + l.z) * 4 * k];
    return { down(x, y) { if (L.some(l => l.on && hyp(pos(l)[0] - x, pos(l)[1] - y) < 62 * k)) { f = [x, y]; Sound.tap(); } }, move(x, y) { if (!f) return; f = [x, y]; for (const l of L) if (!l.on && hyp(pos(l)[0] - x, pos(l)[1] - y) < 48 * k) { l.on = 1; n++; note(n * 2 - 2); v.wipe(l.x, l.y, 80 * k); } }, up() { f = null; },
      tick(dt) { for (const l of L) if (l.on) l.u = Math.min(1, l.u + dt * 2.4); if (n === 5 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .7), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 130 * k, .10 + .14 * (n - 1), stage.me.face); put(g, g => { for (const l of [...L].sort((a, b) => a.y - b.y)) { const [x, y] = pos(l), s = (92 + 34 * (l.y / H)) * k; if (l.u) { glowAt(g, x, y - s * .1, s * 1.15, '255,176,84', .55 * l.u * A * (1 + .08 * Math.sin(t * 5 + l.z))); art(g, 'glint', x + Math.sin(t * 1.6 + l.z) * 3 * k, y + s * .42, s * .86, { a: A * .7 * l.u, ay: 0, tint: '#ffb765' }); } pic(g, 'lampoff', x, y, s, { a: A * (1 - l.u) }); pic(g, 'lampon', x, y, s, { a: A * l.u }); }
        const q = f || (n < 5 && !open ? pos(L[0]) : null); if (q && f) { glowAt(g, ...q, 60 * k, '255,214,120', .8 * A); art(g, 'flame', q[0], q[1] - 6 * k, 60 * k * (1 + .06 * Math.sin(t * 11)), { a: A, ay: 1, rot: Math.sin(t * 5) * .06 }); } else if (q) here(g, ...q, 46 * k, A * .6, t); }); } };
  }

  // 악보: 하프가 들려주는 가락을 따라 줄을 뜯는다. 틀리면 다음 줄이 빛나며 알려 준다
  function harp({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), s = Math.min(330 * k, H * .56, W * 1.02), b = PROP.harp, hw = s * b[2] / b[3], x0 = cx - hw / 2, y0 = H * .45 - s / 2, N = [.27, .385, .50, .615, .73].map((f, i) => ({ x: x0 + f * hw, a: y0 + [.135, .18, .225, .235, .20][i] * s, b: y0 + [.92, .84, .70, .56, .42][i] * s, w: 0 })), M = [0, 2, 1, 3, 4, 2].map((q, i) => i && R() < .4 ? (q + 1 + (R() * 3 | 0)) % 5 : q); let at = -1, t0 = .9, n = 0, help = 0, wait = .7; stage.home = [cx, H * .70]; const pluck = i => { N[i].w = 1; Sound.glow([0, 2, 4, 5, 7][i]); };
    return { down(x, y) { if (at < M.length || n >= M.length || y < y0 || y > y0 + s) return; let i = 0; N.forEach((q, j) => { if (Math.abs(q.x - x) < Math.abs(N[i].x - x)) i = j; }); if (Math.abs(N[i].x - x) > 40 * k) return; pluck(i); if (i === M[n]) { n++; help = 0; Sound.buzz(10); v.wipe(N[i].x, H * .46, 54 * k); } else help = 1; },
      tick(dt) { for (const q of N) q.w = Math.max(0, q.w - dt * 1.5); if (at < M.length && (t0 -= dt) < 0) { t0 = .5; if (++at < M.length) pluck(M[at]); } if (n === M.length && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 126 * k, .10 + .10 * n, stage.me.face); put(g, g => { g.lineCap = 'round'; const mine = at >= M.length && !open; N.forEach((q, i) => { const lit = mine && n < M.length && M[n] === i && (help || n === 0 && t % 2 < 2), y = (q.a + q.b) / 2, z = q.w * Math.sin(t * 60) * 7 * k; if (q.w > .05) glowAt(g, q.x, y, 60 * k, '255,226,140', .7 * q.w * A); else if (lit) here(g, q.x, y, 34 * k, A, t); g.globalAlpha = A; for (const [c, w] of [['#7a5a34', 5], [q.w > .05 || lit ? '#ffe79a' : tex(g, 'silk'), 3.4]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(q.x, q.a); g.quadraticCurveTo(q.x + z, y, q.x, q.b); g.stroke(); } }); pic(g, 'harp', cx, y0 + s / 2, s, { a: A });
        for (let i = 0; i < M.length; i++) art(g, i < n ? 'note1' : 'note0', cx + (i - 2.5) * 30 * k, y0 + s + (20 + (i < n ? 3 * Math.sin(t * 3 + i) : 0)) * k, 27 * k, { a: A * (i < n ? 1 : .5) }); }); } };
  }

  // 태엽: 빠진 톱니바퀴를 맞는 자리에 끼운다. 맞물리면 다 함께 돈다
  function gears({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), q = Math.min(k, W / 400), Z = [['gear1', 12, 78], ['gear2', 12, 71], ['gear3', 8, 55]], P = [[cx - 78 * q, H * .34], [cx + 58 * q, H * .38], [cx - 10 * q, H * .53]], G = Z.map(([n, t, r], i) => ({ n, t, r: r * q, x: 0, y: 0, on: 0, i })); [[.80, .70], [.20, .69], [.50, .72]].forEach(([x, y], i) => { G[i].x = G[i].hx = x * W; G[i].y = G[i].hy = y * H; }); let hold = null, n = 0, a = 0, sp = 0, wait = 1.4; stage.home = [cx, H * .6];
    return { down(x, y) { const c = G.filter(o => !o.on).map(o => [o, hyp(o.x - x, o.y - y)]).sort((a, b) => a[1] - b[1])[0]; if (c && c[1] < 74 * k) { hold = { o: c[0], dx: c[0].x - x, dy: c[0].y - y }; Sound.tap(); } }, move(x, y) { if (!hold) return; const o = hold.o; o.x = x + hold.dx; o.y = y + hold.dy; if (hyp(o.x - P[o.i][0], o.y - P[o.i][1]) < 34 * k) { [o.x, o.y] = P[o.i]; o.on = 1; hold = null; n++; note(n * 3 - 1); v.wipe(o.x, o.y, 72 * k); } }, up() { hold = null; },
      tick(dt) { for (const o of G) if (!o.on && !(hold && hold.o === o)) { o.x += (o.hx - o.x) * Math.min(1, dt * 7); o.y += (o.hy - o.y) * Math.min(1, dt * 7); } sp += ((n === 3 ? 1.5 : 0) - sp) * Math.min(1, dt * 2); a += sp * dt; if (n === 3 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, stage.me.y, 130 * k, .12 + .2 * n, stage.me.face); put(g, g => { P.forEach((p, i) => { if (G[i].on) return; art(g, 'brushring', ...p, G[i].r * 2.1, { a: A * .8, rot: i + t * .15, tint: '#ffe0a4' }); art(g, 'socket', ...p, G[i].r * .95, { a: A }); });
        for (const o of [...G].sort((a, b) => (hold && a === hold.o) - (hold && b === hold.o))) { const s = o.r * 2.06, r = o.on ? [a, -a + .13, a * 1.5 + .2][o.i] : Math.sin(t * 1.4 + o.i) * .08; art(g, 'dab', o.x + 4 * k, o.y + (o.on ? 5 : 11) * k, o.r * 2.1, { a: A * .4, tint: '#17110e' }); pic(g, o.n, o.x, o.y, s, { a: A, rot: r }); if (o.on) art(g, 'pin', o.x, o.y, o.r * .56, { a: A, rot: r }); } }); } };
  }

  // 파도: 파도가 동그라미에 닿을 때 톡 눌러 올라탄다. 놓쳐도 다음 파도가 온다
  function surf({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), y0 = H * .52, L = []; let next = 0, n = 0, ride = null, wait = 0, hop = 0; stage.home = [cx, y0 + 60 * k];
    return { down() { if (n > 2 || ride) return; const w = L.find(w => !w.hit && Math.abs(w.x - cx) < 72 * k); hop = 1; if (!w) return Sound.drip && Sound.drip(); w.hit = 1; n++; ride = { w, t: 0 }; note(n * 3); Sound.splash(); v.wipe(cx, y0 - 10 * k, (70 + n * 14) * k); },
      tick(dt) { hop = Math.max(0, hop - dt * 3); if ((next -= dt) < 0) { next = 2.5; L.push({ x: -130 * k, s: (170 + R() * 30) * k, hit: 0 }); } for (let i = L.length; i--;) { L[i].x += 132 * k * dt; if (L[i].x > W + 160 * k) L.splice(i, 1); } if (ride && (ride.t += dt) > 1.1) { ride = null; if (n === 3) wait = .01; } if (wait) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; put(g, g => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const L = W * .52, x = ((i * L * .8 + j * L * .37 + t * (16 + j * 5) * k) % (L * 3.2)) - L * .6; art(g, 'stroke', x, y0 + (64 + j * 34) * k + Math.sin(x * .02 + t * 1.5 + j) * 6 * k, L, { a: A * .42, sy: .34, tint: ['#ffffff', '#8fcfdc', '#5fb0c6', '#3d8ba4'][j] }); }
        for (const w of L) pic(g, 'wave', w.x, y0 + 62 * k + Math.sin(t * 2 + w.s) * 4 * k, w.s * (w.hit ? 1.12 : 1), { a: A, ay: .92 }); if (!open && n < 3) { const near = L.some(w => !w.hit && Math.abs(w.x - cx) < 72 * k); art(g, 'brushring', cx, y0 - 14 * k, (136 + (near ? 18 : 0) - hop * 16) * k, { a: A * (near ? 1 : .55), rot: t * .3, tint: near ? '#e07a2c' : '#4d93ab' }); for (let i = 0; i < 3; i++) pic(g, 'wave', cx + (i - 1) * 36 * k, H * .80, 32 * k, { a: A * (i < n ? 1 : .3) }); } });
        if (!open) { if (ride) shadow(g, ride.w.x + 14 * k, y0 - (30 + 40 * Math.sin(Math.min(1, ride.t) * Math.PI)) * k, 124 * k, .85, 1, -.5 + ride.t * .8); else shadow(g, cx + Math.sin(t * .8) * 40 * k, y0 + 78 * k, 124 * k, .34, Math.cos(t * .8)); } } };
  }

  // 안개: 겹겹이 드리운 안개를 위로 걷어 올린다. 한 겹 걷을 때마다 아침빛이 들어온다
  function lift({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), L = [0, 1, 2, 3].map(i => ({ y: 0, off: 0, z: i * 1.9 })); let hold = null, n = 0, wait = .7; stage.home = [cx, H * .54]; const top = () => [...L].reverse().find(l => !l.off);
    return { down(x, y) { const l = top(); if (l) hold = { l, y, b: l.y }; }, move(x, y) { if (!hold) return; hold.l.y = Math.min(0, hold.b + y - hold.y); if (hold.l.y < -92 * k) { hold.l.off = .01; hold = null; n++; note(n * 2); v.wipe(cx + (R() - .5) * W * .3, H * .5, (70 + n * 14) * k); } }, up() { hold = null; },
      tick(dt) { for (const l of L) if (l.off) { l.off += dt; l.y -= 260 * k * dt; } else if (!hold || hold.l !== l) l.y += (0 - l.y) * Math.min(1, dt * 4); if (n === 4 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; put(g, g => { glowAt(g, W * .70, H * .24, 150 * k, '255,226,204', (.12 + .16 * n) * A); pic(g, 'reeds', W * .10, H * .76, 170 * k, { a: A * .9, ay: 1, rot: Math.sin(t) * .02 }); pic(g, 'reeds', W * .92, H * .78, 190 * k, { a: A * .9, ay: 1, sx: -1, rot: Math.sin(t + 1) * .02 }); });
        if (!open) shadow(g, stage.me.x, stage.me.y, 132 * k, .08 + .19 * n, stage.me.face); put(g, g => { for (const l of L) { const a = l.off ? Math.max(0, 1 - l.off * 1.4) : 1; if (!a) continue; for (let j = 0; j < 6; j++) { const x = W * [.18, .80, .50, .10, .90, .46][j] + Math.sin(t * .4 + l.z + j) * 16 * k, y = H * [.32, .36, .46, .58, .62, .70][j] + l.y * (1 + j * .06) + Math.sin(l.z * 3 + j) * 14 * k; pic(g, 'cloud', x, y, 280 * k, { a: A * a * .62, sx: j % 2 ? -1 : 1 }); } } if (!open && n < 4) { const u = t * .7 % 1; art(g, 'chevron', cx, H * .60 - u * 60 * k, 52 * k, { a: A * Math.sin(u * Math.PI), tint: '#54707f' }); } }); } };
  }

  // 오로라: 하늘을 손으로 쓸면 빛의 띠가 드리운다. 끝에서 끝까지 이으면 물빛이 물든다
  function veilOfLight({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), N = 30, Y = Array(N).fill(0), U = Array(N).fill(0); let last = null, n = 0, said = 0, wait = .5; stage.home = [cx, H * .66];
    const go = (x, y) => { y = clamp(y, H * .20, H * .52); const f = last || [x, y], m = Math.max(1, Math.ceil(Math.abs(x - f[0]) / (W / N / 2))); for (let i = 0; i <= m; i++) { const a = mix(f[0], x, i / m), b = mix(f[1], y, i / m), c = clamp(a / W * N | 0, 0, N - 1); if (!Y[c]) n++; Y[c] = Y[c] ? mix(Y[c], b, .4) : b; } last = [x, y]; const q = n / N * 7 | 0; if (q > said) { said = q; note(q); v.wipe(x, H * .62, 64 * k); } };
    return { down(x, y) { last = null; go(x, y); }, move: go, up() { last = null; }, tick(dt) { for (let i = 0; i < N; i++) if (Y[i]) U[i] = Math.min(1, U[i] + dt * 1.8); if (n >= N * .93 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .6), t = stage.t; if (A <= 0) return; put(g, g => { if (!open) for (let i = 0; i < N; i++) if (!Y[i]) if (i % 2) bit(g, 'dab', (i + .5) * W / N, H * (.36 + .05 * Math.sin(i * .45)), 12 * k, A * (.34 + .16 * Math.sin(t * 2 + i * .5)), i, 0, '#bfe8ea');
        const w = W / N; for (let i = 0; i < N; i++) { if (!U[i]) continue; const x = i * w + Math.sin(t * .9 + i * .35) * 7 * k, y = (Y[i] + (Y[i - 1] || Y[i]) + (Y[i + 1] || Y[i])) / 3 + Math.sin(t * 1.1 + i * .5) * 8 * k, h = (210 + 34 * Math.sin(i * .8 + t * .7)) * k * ease(U[i]); MythArt.curtain(g, i / N, 1 / N, x - w * .25, y - h * .74, w * 1.5, h, A * (.8 + .2 * Math.sin(i * 1.3 + t * 1.6))); } });
        if (!open) shadow(g, stage.me.x, Math.max(H * .60, stage.me.y), 130 * k, .08 + .6 * n / N, stage.me.face); } };
  }

  // 별똥별: 떨어지는 별을 톡 건드려 물에 담는다. 다섯이면 된다. 놓친 별 대신 또 떨어진다
  function wishes({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), L = [], IN = []; let next = .2, n = 0, wait = .9; stage.home = [cx, H * .66];
    return { down(x, y) { const i = L.findIndex(s => hyp(s.x - x, s.y - y) < 62 * k); if (i < 0 || n > 4) return; const s = L.splice(i, 1)[0]; IN.push({ x: s.x, y: s.y, tx: cx + (n - 2) * 46 * k, ty: H * (.72 + .02 * Math.abs(n - 2)), t: 0 }); n++; note(n * 2 - 1); v.wipe(cx + (n - 3) * 46 * k, H * .62, 62 * k); },
      tick(dt) { if (n < 5 && (next -= dt) < 0 && L.length < 3) { next = 1; const l = R() < .5; L.push({ x: W * (l ? R() * .5 : .5 + R() * .5), y: H * .10, vx: (l ? 1 : -1) * (40 + R() * 30) * k, vy: (92 + R() * 34) * k, z: R() * 6, tr: [] }); } for (let i = L.length; i--;) { const s = L[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.tr.push([s.x, s.y]); if (s.tr.length > 26) s.tr.shift(); if (s.y > H * .60) L.splice(i, 1); } for (const s of IN) s.t = Math.min(1, s.t + dt * 1.7); if (n === 5 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; put(g, g => { g.lineCap = 'round'; for (const s of L) { const a = A * clamp((H * .60 - s.y) / (50 * k), 0, 1); art(g, 'comet', s.x, s.y, 150 * k * Math.min(1, s.tr.length / 20), { a: a * .95, ax: .90, rot: Math.atan2(s.vy, s.vx), tint: '#ffe49a', sy: 1.2 }); glowAt(g, s.x, s.y, 54 * k, '255,236,170', .5 * a); pic(g, 'star', s.x, s.y, 58 * k, { a, rot: s.z + t * .8 }); }
        for (const s of IN) { const e = ease(s.t), x = mix(s.x, s.tx, e), y = mix(s.y, s.ty, e) - Math.sin(e * Math.PI) * 40 * k; glowAt(g, x, y, 48 * k, '255,236,170', .5 * A); pic(g, 'star', x, y + Math.sin(t * 1.6 + s.tx) * 3 * k, (56 - 14 * e) * k, { a: A, rot: Math.sin(t + s.tx) * .2 }); } }); if (!open) shadow(g, stage.me.x, clamp(stage.me.y, H * .56, H * .68), 130 * k, .08 + .13 * n, stage.me.face); } };
  }

  // 용: 폭포를 거슬러 오르는 아이를 위로 쓸어 응원한다. 네 단을 오르면 용이 된다. 떨어지지는 않는다
  function leap({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), P = [[.30, .74], [.68, .62], [.32, .49], [.66, .36], [.50, .22]].map(([x, y]) => [x * W, y * H]), B = []; let n = 0, j = 0, sy = null, puff = 0; stage.home = P[0];
    const go = () => { if (j || n > 3) return; j = .001; note(n * 2 + 1); Sound.splash(); for (let i = 0; i < 14; i++) B.push({ x: P[n][0], y: P[n][1], vx: (R() - .5) * 190 * k, vy: -(60 + R() * 170) * k, t: .8, r: (2 + R() * 4) * k }); };
    return { down(x, y) { sy = y; }, move(x, y) { if (sy == null) return; if (sy - y > 42 * k) { sy = null; go(); } else if (y > sy) sy = y; }, up() { sy = null; },
      tick(dt) { if (j && (j += dt * 1.35) >= 1) { j = 0; n++; v.wipe(...P[n], 80 * k); if (n === 4) reveal(); } },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A > 0) put(g, g => { const w = W * .56; for (let i = 0; i < 12; i++) { const x = cx - w / 2 + (i + .5) * w / 12, u = (t * (.42 + i % 4 * .05) + i * .37) % 1; art(g, 'stroke', x, H * (-.05 + u * .95), H * .26, { a: A * .55 * Math.sin(u * Math.PI), rot: Math.PI / 2, sy: .34, tint: i % 2 ? '#ffffff' : '#9fd3cf' }); }
          P.slice(0, 4).forEach((p, i) => { pic(g, 'ledge', p[0], p[1] + 40 * k, 172 * k, { a: A, sx: i % 2 ? -1 : 1 }); for (let q = 0; q < 4; q++) art(g, 'puff1', p[0] + (q - 1.5) * 38 * k + Math.sin(t * 3 + q + i) * 5 * k, p[1] + 27 * k, (44 + 8 * Math.sin(t * 4 + q * 2)) * k, { a: A * .8, rot: q * 1.4 + i, sy: .6 }); }); glowAt(g, P[4][0], P[4][1], 80 * k, '255,226,150', (.25 + .12 * n) * A);
          if (!open && !j && n < 4) { const u = t * .8 % 1, x = mix(P[n][0], P[n + 1][0], .5), y = P[n][1] - 20 * k - u * 50 * k; art(g, 'chevron', x, y, 54 * k, { a: A * Math.sin(u * Math.PI), tint: '#d9822b' }); } });
        if (!open) { const a = P[n], b = P[Math.min(4, n + 1)], e = j ? j : 0, x = mix(a[0], b[0], e), y = mix(a[1], b[1], e) - Math.sin(e * Math.PI) * 46 * k + (j ? 0 : Math.sin(t * 2.4) * 4 * k), f = b[0] > a[0] ? 1 : -1; shadow(g, x, y, (112 + n * 8) * k, .9, f, j ? -.75 + e * .9 : -.06); }
        put(g, g => { for (let i = B.length; i--;) { const b = B[i]; b.t -= dt; b.vy += 420 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t <= 0) { B.splice(i, 1); continue; } art(g, 'water', b.x, b.y, b.r * 3.6, { a: Math.min(1, b.t * 1.6), rot: Math.atan2(b.vx, -b.vy) }); } }); } };
  }

  // 천사: 가라앉는 깃털을 톡 쳐서 위로 올려 보낸다. 넷이 고리의 빛에 닿으면 모습을 드러낸다. 가라앉아도 바닥에서 기다린다
  function lift4({ W, H, k, cx, px, v, reveal }) {
    const put = pixel(W, H, px), yh = H * .24, F = [.18, .40, .62, .83].map((x, i) => ({ x: x * W, y: H * (.40 + .09 * (i % 3)), vy: 0, vx: 0, on: 0, u: 0, z: i * 1.9 })); let n = 0, wait = .9; stage.home = [cx, H * .60];
    return { down(x, y) { const q = F.filter(f => !f.on).map(f => [f, hyp(f.x - x, f.y - y)]).sort((a, b) => a[1] - b[1])[0]; if (!q || q[1] > 74 * k) return; const f = q[0]; f.vy = -330 * k; f.vx = (cx - f.x) * .9; Sound.tap(); Sound.buzz(8); },
      tick(dt) { for (const f of F) { if (f.on) { f.u = Math.min(1, f.u + dt * 1.5); continue; } f.vy += (26 * k - f.vy) * Math.min(1, dt * 1.15); f.vx *= Math.exp(-dt * 1.4); f.x += (f.vx + Math.sin(stage.t * 1.3 + f.z) * 16 * k) * dt; f.y = Math.min(H * .70, f.y + f.vy * dt); if (f.y < yh + 58 * k) { f.on = 1; f.x0 = f.x; f.y0 = f.y; n++; note(n * 2 + 1); v.wipe(cx, H * .46, (46 + n * 18) * k); } } if (n === 4 && (wait -= dt) < 0) reveal(); },
      draw(g, dt, open, clear) { const A = fade(open, clear * .8), t = stage.t; if (A <= 0) return; if (!open) shadow(g, stage.me.x, Math.max(H * .52, stage.me.y), 130 * k, .08 + .17 * n, stage.me.face); put(g, g => {
        glowAt(g, cx, yh, (110 + 26 * n) * k, '255,240,196', (.22 + .14 * n) * A); pic(g, 'halo', cx, yh + Math.sin(t * 1.2) * 4 * k, (120 + 8 * n) * k, { a: A * (.55 + .11 * n) });
        for (const f of F) { const e = ease(f.u), x = f.on ? mix(f.x0, cx, e) : f.x, y = f.on ? mix(f.y0, yh, e) : f.y, w = f.on ? 0 : Math.sin(t * 1.3 + f.z) * .45; if (f.u >= 1) continue; if (!f.on && !open) here(g, x, y, 40 * k, A * .45, t + f.z); pic(g, 'feather', x, y, 104 * k * (1 - .6 * e), { a: A * (1 - e * e), rot: w + (f.vy < 0 ? -.1 : .35) }); }
      }); } };
  }

  // 악마: 장난꾸러기가 꼬리를 살랑이며 달아난다. 손끝으로 따라가 세 번 잡는다. 오래 달아나면 지쳐서 느려진다
  function chase({ W, H, k, cx, px, v, reveal, tip }) {
    const put = pixel(W, H, px), p = { x: W * .72, y: H * .58, vx: 0, vy: 0, f: 1 }, B = []; let q = null, n = 0, tired = 0, hide = 0, wait = .7, turn = 0, go = [W * .3, H * .4]; stage.home = [cx, H * .5];
    const spots = [[.24, .32], [.76, .34], [.25, .66], [.75, .66]], far = () => spots.map(([x, y]) => [x * W, y * H]).sort((a, b) => hyp(b[0] - p.x, b[1] - p.y) - hyp(a[0] - p.x, a[1] - p.y))[0];
    const seek = (x, y) => { q = [x, y]; if (hide || n > 2 || hyp(p.x - x, p.y - y) > 50 * k) return; n++; note(n * 3 - 1); if (tip) tip.textContent = ['', '잡았어요! 두 번 더', '잡았어요! 한 번 더', '다 잡았어요!'][n]; v.wipe(p.x, p.y, 84 * k); for (let i = 0; i < 12; i++) B.push({ x: p.x, y: p.y, vx: (R() - .5) * 200 * k, vy: (R() - .6) * 170 * k, r: (4 + R() * 7) * k, t: .8 }); hide = .55; tired = 0; const s = far(); p.x = s[0]; p.y = s[1]; p.vx = p.vy = 0; };
    return { down: seek, move: seek, up() { q = null; },
      tick(dt) { if (n > 2) { if ((wait -= dt) < 0) reveal(); return; } if (hide) { hide = Math.max(0, hide - dt); return; } const d = q ? hyp(p.x - q[0], p.y - q[1]) : 1e9; let ax, ay, s; if (d < 150 * k) { tired = Math.min(1, tired + dt * .5); s = (250 - 175 * tired) * k; const e = q; ax = (p.x - e[0]) / d; ay = (p.y - e[1]) / d; ax += (cx - p.x) / W * 1.3; ay += (H * .48 - p.y) / H * 1.8; const z = hyp(ax, ay) || 1; ax /= z; ay /= z; } else { tired = Math.max(0, tired - dt * .25); if ((turn -= dt) < 0) { turn = 1.6 + R(); go = [W * (.2 + R() * .6), H * (.30 + R() * .38)]; } const z = hyp(go[0] - p.x, go[1] - p.y) || 1; ax = (go[0] - p.x) / z; ay = (go[1] - p.y) / z; s = Math.min(70 * k, z); }
        const e = Math.min(1, dt * 7); p.vx += (ax * s - p.vx) * e; p.vy += (ay * s - p.vy) * e; p.x = clamp(p.x + p.vx * dt, 46 * k, W - 46 * k); p.y = clamp(p.y + p.vy * dt, H * .24, H * .74); if (Math.abs(p.vx) > 8 * k) p.f = p.vx > 0 ? 1 : -1; },
      draw(g, dt, open, clear) { const A = fade(open, clear), t = stage.t; if (A <= 0) return; const a = n > 2 ? Math.max(0, wait / .7) : 1 - hide / .55; put(g, g => { glowAt(g, p.x, p.y, 96 * k, '240,96,70', .30 * a * A); pic(g, 'imp', p.x - p.f * 44 * k, p.y + 16 * k, 92 * k, { a: A * a, sx: -p.f, rot: p.f * (-.5 + Math.sin(t * 4.2) * .16), ay: .9 }); }); if (!open) shadow(g, p.x, p.y, 118 * k, .92 * a, p.f, clamp(p.vy / (400 * k), -.4, .4) * p.f);
        put(g, g => { for (let i = B.length; i--;) { const b = B[i]; b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t <= 0) { B.splice(i, 1); continue; } art(g, 'smoke', b.x, b.y, b.r * (6.4 - b.t * 3), { a: A * Math.min(1, b.t * 1.3), rot: i * 1.3 }); } }); } };
  }

  // ---------- 언제, 어디서 ----------
  const yr = () => Core.year(), met = () => Object.keys((S().myth || {}).met || {}).length, fine = () => !Weather.now(), r1 = n => .06 + .04 * n, r2 = n => .09 + .05 * n;
  const seedMote = (g, x, y, r, a, px, z, t) => bit(g, 'seed', x, y, r * 7, a, Math.sin(t * .9 + z) * .4, px), wisp = (g, x, y, r, a, px, z, t) => bit(g, 'wisp', x, y, r * 11, a * .6, Math.sin(t * .5 + z) * .25, px, '#ffffff', z > 4.5 ? 1 : -1);
  const pane = bits('shard', ['#e0565a', '#f2b23c', '#5a88dc'], 4.4), paper = bits('shard', ['#33457c', '#c9b48a', '#c9392f'], 4), wool = bits('strand', ['#d9c39a', '#b9463a', '#dba63c'], 6.5);
  const K = {
    // 둘째 해
    peony: { scene: petals, when: T => yr() > 1 && se() === 0 && S().slot === 1 && fine() && thaw(T), rate: r1, title: '물 위에 꽃이 떠 있어요', tip: '꽃잎을 바깥으로 밀어요', hand: [[.5, .30], 'rub'], hint: '둘째 해부터, 맑은 봄 낮', now: '맑은 봄 낮에만 만나요', text: '겹겹의 꽃잎을 두른 아이예요. 헤엄칠 때마다 꽃이 피었다 오므라들어요.', back: '꽃잎이 떠가는 물로 돌아가요.',
      water: ['rgba(244,206,206,.50)', 'rgba(176,98,118,.62)', 'rgba(84,34,58,.84)'], veil: { cols: ['#e2b3b2', '#b06d80', '#6a3450'], line: ['#fff0ea', '#582a42'] }, mote: petal(['#f4d4cc', '#d98a96', '#a23a52']), fall: 1 },
    lotus: { scene: dew, title: '연잎에 이슬이 떨어져요', tip: '연잎을 옮겨 이슬을 받아요', hand: [[.5, .64], 'tap'], text: '진흙에서도 맑게 피는 연꽃을 닮았어요. 꽃잎 끝이 분홍으로 물들었어요.', back: '연잎 그늘로 돌아가요.',
      water: ['rgba(204,226,200,.50)', 'rgba(86,142,130,.62)', 'rgba(26,68,78,.84)'], veil: { cols: ['#bcd6c2', '#6fa596', '#2f6468'], line: ['#f2fbea', '#28585c'] }, mote: petal(['#fbe3ea', '#f0a9c0', '#fff6ee']), fall: 1 },
    moss: { scene: peek, when: T => yr() > 1 && at(T, 'forest', 'falls') && thaw(T), rate: n => .05 + .035 * n, title: '바위 뒤에 누가 숨었어요', tip: '꼬리가 보이는 바위를 눌러요', hint: '둘째 해부터, 숲속 개울과 폭포 골짜기', text: '오래된 돌에 이끼가 폭신하게 앉은 아이예요. 가만히 있으면 바위인 줄 알아요.', back: '이끼 낀 바위틈으로 돌아가요.',
      water: ['rgba(174,204,166,.50)', 'rgba(70,112,88,.66)', 'rgba(20,48,46,.86)'], veil: { cols: ['#8fb394', '#4f7d68', '#1f4540'], line: ['#dff2d6', '#1a3a36'] }, mote: bits('leaf1', ['#8fbf5a', '#c8dc94', '#5f8f45'], 4.6), fall: 1 },
    candy: { scene: swirl, when: T => yr() > 1 && se() === 1 && S().slot === 1 && fine() && at(T, 'wash', 'mill', 'farm', 'field', 'lotus'), rate: r2, title: '달콤한 구름이 떠 있어요', tip: '손가락으로 둥글게 저어요', hand: [[.76, .44], 'rub'], hint: '둘째 해부터, 맑은 여름 낮, 마을 가까운 물가', now: '맑은 여름 낮, 마을 가까운 물가에서만 만나요', text: '분홍과 하늘빛 솜사탕 같은 아이예요. 물에 녹지 않으니 걱정 마세요.', back: '달콤한 구름 속으로 돌아가요.',
      water: ['rgba(250,214,236,.50)', 'rgba(150,170,226,.58)', 'rgba(82,86,160,.80)'], veil: { cols: ['#f4c8e2', '#b8b4e6', '#6f82c4'], line: ['#fff4fb', '#6a70b4'] }, mote: bead(['#ffc9e6', '#bfe6ff', '#e2cdfa']), fall: -1 },
    honey: { scene: pour, title: '꿀이 똑똑 떨어져요', tip: '꿀을 끌어내려 병에 담아요', hand: [[.5, .40], 'tap'], text: '지느러미가 꿀처럼 느릿하게 흘러내려요. 햇빛이 들면 온몸이 금빛이에요.', back: '햇살 드는 물로 돌아가요.',
      water: ['rgba(252,218,146,.50)', 'rgba(196,122,48,.62)', 'rgba(88,46,24,.84)'], veil: { cols: ['#edc278', '#bd7f38', '#6b4020'], line: ['#fff0c8', '#58331a'] }, mote: lamp('#f0a030', '#ffe9ae'), fall: 1 },
    knit: { scene: knit, title: '누가 뜨개질을 하다 갔어요', tip: '왼쪽 오른쪽을 번갈아 눌러요', text: '털실로 짠 옷을 입은 것 같은 아이예요. 보고만 있어도 손끝이 따뜻해져요.', back: '포근한 자리로 돌아가요.',
      water: ['rgba(236,222,206,.50)', 'rgba(150,104,96,.62)', 'rgba(68,44,56,.84)'], veil: { cols: ['#dcc8b4', '#a5807a', '#5d4450'], line: ['#fff6e6', '#4d3844'] }, mote: wool, fall: 1 },
    puff: { scene: blow, title: '하얀 꽃씨가 흔들려요', tip: '옆으로 쓸어 꽃씨를 날려요', hand: [[.53, .36], 'rub'], text: '노란 꽃이 하얀 꽃씨가 되는 민들레를 닮았어요. 꼬리가 바람에 흩날려요.', back: '바람 부는 물가로 돌아가요.',
      water: ['rgba(226,236,214,.50)', 'rgba(118,158,166,.60)', 'rgba(44,82,104,.82)'], veil: { cols: ['#d2e2cc', '#8db2b2', '#476f86'], line: ['#ffffff', '#3d6076'] }, mote: seedMote, fall: -1 },
    // 셋째 해
    pearl: { scene: shells, title: '조개가 살짝 입을 벌렸어요', tip: '그림자가 숨은 조개를 찾아요', text: '검은 옻칠에 자개 조각을 하나하나 박은 것 같은 비늘이에요. 조각마다 빛깔이 달라요.', back: '조개가 사는 물로 돌아가요.',
      water: ['rgba(206,212,232,.50)', 'rgba(82,90,130,.64)', 'rgba(26,26,48,.88)'], veil: { cols: ['#aab6d0', '#5f6890', '#2a2c4c'], line: ['#f4f2ff', '#20223c'] }, mote: bead(['#f3dce8', '#d2ece8', '#e4dcf4']), fall: -1 },
    glass: { scene: rose, title: '물속에 색색의 빛이 비쳐요', tip: '둥근 창을 돌려 맞춰요', hand: [[.76, .42], 'rub'], text: '오래된 창의 색유리를 이은 아이예요. 지나간 자리에 색 그림자가 남아요.', back: '빛이 드는 사원으로 돌아가요.',
      water: ['rgba(214,196,214,.46)', 'rgba(92,84,138,.64)', 'rgba(28,26,62,.88)'], veil: { cols: ['#8f86b0', '#565088', '#26244c'], line: ['#f0e6ff', '#1d1b3c'] }, mote: pane, fall: 1 },
    fold: { scene: fold, when: T => yr() > 1 && se() === 2 && S().slot === 0 && thaw(T), rate: r1, title: '종이 한 장이 떠 있어요', tip: '모서리를 가운데로 접어요', hand: [[.18, .28], 'tap'], hint: '둘째 해부터, 가을 아침', now: '가을 아침에만 만나요', text: '반듯하게 접은 종이 같은 아이예요. 지느러미를 착착 폈다 접어요. 물에 젖어도 괜찮아요.', back: '잔잔한 물로 돌아가요.',
      water: ['rgba(234,226,204,.50)', 'rgba(108,120,156,.62)', 'rgba(36,46,84,.86)'], veil: { cols: ['#d6cfba', '#8890a8', '#3d4a74'], line: ['#fffdf2', '#323e64'] }, mote: paper, fall: 1 },
    silk: { scene: stitch, title: '비단이 물에 드리웠어요', tip: '빛나는 자리를 차례로 눌러요', text: '비단에 매화를 수놓은 것 같은 아이예요. 지느러미가 사르르 흘러요.', back: '맑은 빨래터로 돌아가요.',
      water: ['rgba(196,232,226,.50)', 'rgba(84,150,154,.62)', 'rgba(24,72,86,.84)'], veil: { cols: ['#b0d8d2', '#6aa6a8', '#2d6470'], line: ['#fdfff6', '#265562'] }, mote: petal(['#ffffff', '#fdf0e2', '#e6d49a'], 1.3), fall: 1 },
    lamp: { scene: lights, title: '꺼진 등이 떠내려와요', tip: '켜진 등의 불을 옮겨 주세요', hand: [[.5, .69], 'tap'], text: '은은하게 불 켜진 종이 등 같은 아이예요. 어두운 물을 앞장서서 밝혀요.', back: '등불이 떠가는 물로 돌아가요.',
      water: ['rgba(70,66,112,.72)', 'rgba(40,36,76,.84)', 'rgba(16,14,40,.93)'], veil: { cols: ['#4d4a7c', '#2e2b56', '#161432'], line: ['#a8a0d8', '#100f28'] }, mote: lamp('#ff9a3c', '#ffe2a0'), fall: -1 },
    song: { scene: harp, title: '부들 사이로 노래가 들려요', tip: '들은 대로 줄을 뜯어요', text: '옆구리를 따라 악보의 줄이 물결처럼 흘러요. 헤엄치면 어디선가 노래가 들려요.', back: '노래가 들리는 늪으로 돌아가요.',
      water: ['rgba(230,216,184,.50)', 'rgba(130,110,92,.64)', 'rgba(52,42,48,.86)'], veil: { cols: ['#cdbc98', '#8d7a68', '#483c40'], line: ['#fff8e4', '#3b3034'] }, mote: petal(['#fff4cf', '#d8b56a', '#f3e2b8'], 1.2), fall: -1 },
    gear: { scene: gears, title: '물레가 멈춰 있어요', tip: '톱니바퀴를 맞는 자리에 끼워요', hand: [[.80, .68], 'tap'], text: '태엽을 감아 움직이는 장난감 같은 아이예요. 귀를 대면 째깍째깍 소리가 나요.', back: '물레가 도는 물로 돌아가요.',
      water: ['rgba(226,196,156,.50)', 'rgba(134,92,64,.64)', 'rgba(50,34,34,.86)'], veil: { cols: ['#c3a178', '#8a6449', '#463030'], line: ['#ffeccb', '#382626'] }, mote: lamp('#d99a4a', '#ffe6b4'), fall: -1 },
    wave: { scene: surf, when: T => yr() > 2 && at(T, 'nipa'), rate: r2, title: '파도가 밀려와요', tip: '파도가 동그라미에 오면 눌러요', hand: [[.5, .50], 'tap'], hint: '셋째 해부터, 바닷가 야자 숲', text: '부서지는 파도를 두른 아이예요. 지느러미 끝에 하얀 물거품이 일어요.', back: '파도치는 물로 돌아가요.',
      water: ['rgba(152,210,222,.50)', 'rgba(38,110,148,.66)', 'rgba(12,44,84,.86)'], veil: { cols: ['#8cc6d4', '#3f86a6', '#1a466e'], line: ['#f2fdff', '#153a5c'] }, mote: bead(['#e8fbff', '#bfe9f2', '#ffffff']), fall: -1 },
    mist: { scene: lift, when: T => yr() > 2 && S().slot === 0 && at(T, 'peat', 'lotus', 'forest') && thaw(T), rate: r2, title: '안개가 자욱해요', tip: '안개를 위로 걷어 올려요', hand: [[.5, .60], 'rub'], hint: '셋째 해부터, 아침의 숲과 연못', now: '아침의 숲과 연못에서만 만나요', text: '새벽안개가 모인 아이예요. 지느러미 끝이 어디까지인지 알 수 없어요.', back: '안개 속으로 돌아가요.',
      water: ['rgba(222,230,234,.58)', 'rgba(130,152,164,.66)', 'rgba(56,78,96,.84)'], veil: { cols: ['#cfdadf', '#9fb3be', '#64808f'], line: ['#ffffff', '#5a7584'] }, mote: wisp, fall: -1 },
    aurora: { scene: veilOfLight, when: T => yr() > 2 && se() === 3 && S().slot === 2 && fine(), rate: r1, title: '밤하늘이 일렁여요', tip: '하늘을 끝에서 끝까지 쓸어요', hand: [[.14, .36], 'rub'], hint: '셋째 해부터, 맑은 겨울 저녁', now: '맑은 겨울 저녁에만 만나요', text: '겨울 하늘의 오로라를 두른 아이예요. 지느러미의 빛이 천천히 바뀌며 흘러요.', back: '추운 밤하늘 아래로 돌아가요.',
      water: ['rgba(40,54,104,.74)', 'rgba(22,28,72,.86)', 'rgba(8,10,34,.94)'], veil: { cols: ['#27325e', '#191f48', '#0b0e28'], line: ['#8fd8d8', '#080a20'] }, mote: lamp('#74d8d0', '#dcc6ff'), fall: -1 },
    comet: { scene: wishes, when: T => yr() > 2 && se() !== 3 && S().slot === 2 && fine() && thaw(T), rate: n => .04 + .03 * n, title: '별똥별이 떨어져요', tip: '떨어지는 별을 눌러 담아요', hint: '셋째 해부터, 맑은 저녁', now: '맑은 저녁에만 만나요', text: '소원을 싣고 떨어진 별 같은 아이예요. 지나간 자리에 긴 금빛 꼬리가 남아요.', back: '별이 비친 물로 돌아가요.',
      water: ['rgba(48,54,108,.74)', 'rgba(26,28,70,.86)', 'rgba(10,10,34,.94)'], veil: { cols: ['#30386c', '#1d2250', '#0d102c'], line: ['#ffe9a6', '#0a0c22'] }, mote: lamp('#f2c04c', '#fff8d8'), fall: 1 },
    dragon: { scene: leap, when: T => yr() > 2 && met() >= 20 && at(T, 'falls') && thaw(T), rate: n => .20 + .15 * n, first: 1, title: '누가 폭포를 거슬러 올라요', tip: '위로 쓸어 응원해요', hand: [[.30, .70], 'rub'], hint: '셋째 해부터, 환상의 베타 스무 종을 만난 뒤 폭포 골짜기', now: '폭포 골짜기에서 누가 기다려요', text: '폭포를 다 거슬러 오른 물고기는 용이 된대요. 이 아이는 정말로 올랐어요.', back: '구름 걸린 폭포로 돌아가요.',
      water: ['rgba(150,204,196,.50)', 'rgba(46,104,112,.68)', 'rgba(12,40,56,.88)'], veil: { cols: ['#6faea8', '#37747c', '#15394a'], line: ['#eafffa', '#102e3c'] }, mote: lamp('#e0a53a', '#fff2c0'), fall: -1 },
    angel: { scene: lift4, title: '하얀 깃털이 내려와요', tip: '깃털을 톡 쳐서 고리까지 올려요', hand: [[.40, .49], 'tap'], text: '깃털 같은 지느러미에 금빛 고리를 이고 다녀요. 지친 아이 곁에 가만히 머물러요.', back: '하얀 빛을 따라 돌아가요.',
      water: ['rgba(240,240,236,.52)', 'rgba(158,184,206,.60)', 'rgba(76,102,142,.80)'], veil: { cols: ['#e6ebec', '#b4c8d8', '#7590b2'], line: ['#ffffff', '#6883a6'] }, mote: petal(['#ffffff', '#f6efe0', '#e8d6a4'], 1.6), fall: 1 },
    devil: { scene: chase, title: '누가 꼬리를 흔들고 달아나요', tip: '손끝으로 따라가 세 번 잡아요', hand: [[.62, .56], 'rub'], text: '작은 뿔이 둘 난 장난꾸러기예요. 반짝이는 것을 보면 꼬리 끝을 살랑살랑 흔들어요.', back: '어스름한 물로 돌아가며 꼬리를 한 번 흔들어요.',
      water: ['rgba(112,52,72,.60)', 'rgba(58,28,52,.78)', 'rgba(22,12,30,.92)'], veil: { cols: ['#7a3f55', '#45243e', '#1d1024'], line: ['#e8a090', '#160b1c'] }, mote: lamp('#c23a34', '#ffb27a'), fall: -1 } };
  for (const id in K) { const f = K[id].scene; K[id].scene = o => { load(); return f(o); }; Myth.add(id, K[id]); }
})();
