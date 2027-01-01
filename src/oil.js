// 화가가 그린 베타 초상화. 배경 그림 위에 자세를 잡은 베타를 붓 자국 수천 개로 다시 칠한다 (boon.js, boonplay.js)
// 한 장에 몇 초가 걸리는 일이라 아주 잘게 나누어 화면이 쉬는 틈에만 칠하고, 다 된 그림은 이 기기(IndexedDB betta-oil)에 남긴다. 방과 창에서는 그 그림만 읽는다
// 남긴 것이 없어도 저장 기록의 { f, day, bg, ps }로 똑같이 다시 칠한다. bg 배경 0~3, ps 자세(strike.js), fr 액자 0~3
const Oil = (() => {
  const VER = 1, WIDE = 744, TALL = 555, SMALL = 300, N = 4, BGS = ['물풀', '갈대밭', '밤 연못', '연꽃'], FRAMES = ['금빛 액자', '나무 액자', '조개 액자', '초록 액자'], WITH = [3, 1, 0, 2];
  const SHADE = [[52, 120, 128], [150, 92, 44], [84, 80, 140], [120, 142, 118]], LIGHT = [[214, 240, 214], [255, 232, 170], [214, 214, 250], [255, 250, 224]], GLOOM = ['#06303a', '#4a2a10', '#15122c', '#4f7466'], MEAN = /*MEAN*/[[58, 106, 101], [162, 122, 64], [75, 82, 108], [163, 161, 134]]/*MEAN*/;
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647, hash = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 2147483646; return h + 1; };
  const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };

  // ---------- 그림 파일 ----------
  const files = {}, came = () => { Scenes.arrive(); if (World.came) World.came(); };
  function image(name) { let i = files[name]; if (i) return i; i = files[name] = new Image(); i.end = new Promise(ok => { i.onload = () => { i.ok = 1; ok(i); came(); }; i.onerror = () => { ok(null); setTimeout(() => { delete files[name]; }, 9000); }; }); i.src = `art/flow/wc-${name}.webp`; return i; }
  const back = bg => image('oil' + bg), bar = (fr, up) => image(`oframe${fr}${up ? 'v' : 'h'}`);

  // ---------- 그림 한 장의 배경, 자세, 액자 ----------
  const seedOf = a => hash(`${a.f.id}|${a.day}`), pick = (L, n) => L[n % L.length];
  const poses = f => { const [top, more] = Strike.setOf(f); return [...top, ...more].slice(0, 4); };
  const posed = f => { const L = Strike.setOf(f)[0].filter(x => x !== 'dress'); return L; };   // 옆으로 긴 그림에서 꼬리를 길게 늘어뜨린 자세는 작아 보인다
  const of = a => ({ bg: (a.bg || 0) % N, ps: Strike.POSE[a.ps] ? a.ps : pick(posed(a.f), seedOf(a)), fr: a.fr != null ? a.fr % N : WITH[(a.bg || 0) % N] });
  const keyOf = (a, up) => { const o = of(a); return [VER, a.f.id, a.day, hash(JSON.stringify([a.f.g, a.f.pt])), o.bg, o.ps, up ? 1 : 0].join(':'); };
  const roomOf = (ps, up) => up ? .84 : ['profile', 'rise', 'dive'].includes(ps) ? .74 : .86, drop = (bg, h, up) => bg === 3 && !up ? h * .05 : 0;
  // 작은 베타 그림은 기억해 둔다. 고르는 창에서 배경만 바꿀 때 다시 그리지 않는다
  const figures = new Map(); function figure(a, w, h, up) { const o = of(a), k = [keyOf({ ...a, bg: 0, ps: o.ps }, up), w].join(); let c = figures.get(k); if (c) return c; c = View.posed(a.f, w / 2, h / 2, o.ps, 1, { room: roomOf(o.ps, up) }); if (c.lost) return c; figures.set(k, c); if (figures.size > 14) figures.delete(figures.keys().next().value); return c; }
  function ground(g, bg, w, h) { const W = back(bg); if (!W.ok) { Scenes.miss++; return false; } const k = Math.max(w / W.naturalWidth, h / W.naturalHeight), x = w / k, y = h / k; g.drawImage(W, (W.naturalWidth - x) / 2, (W.naturalHeight - y) / 2, x, y, 0, 0, w, h); return true; }
  // 붓질하기 전의 모습. 고르는 창과, 아직 다 칠하지 못한 그림에 쓴다
  const drafts = new Map(); function draft(a, w, h, up) { const k = keyOf(a, up) + w; let c = drafts.get(k); if (c) return c; const [q, g] = sheetOf(w, h), o = of(a); if (!ground(g, o.bg, w, h)) return null; g.drawImage(figure(a, w, h, up), 0, drop(o.bg, h, up), w, h); drafts.set(k, q); if (drafts.size > 10) drafts.delete(drafts.keys().next().value); return q; }
  // 베타 빛깔이 잘 드러나는 배경: 베타의 평균 빛깔과 밝기, 색이 가장 먼 것
  function suits(f, ps) {
    const c = figure({ f, day: 0, bg: 0, ps }, 160, 120), [q, g] = sheetOf(40, 30); g.drawImage(c, 0, 0, 40, 30); const d = g.getImageData(0, 0, 40, 30).data, m = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 170) { n++; for (let j = 0; j < 3; j++) m[j] += d[i + j]; } if (!n) return 0; for (let j = 0; j < 3; j++) m[j] /= n;
    const tone = c => { const l = c[0] * .3 + c[1] * .59 + c[2] * .11; return [l, c[0] - l, c[2] - l]; }, a = tone(m), score = MEAN.map(x => { const b = tone(x); return Math.hypot((a[0] - b[0]) * 1.1, a[1] - b[1], a[2] - b[2]); }); suits.last = score; return score.indexOf(Math.max(...score));
  }
  const auto = (f, day) => { const ps = pick(posed(f), hash(`${f.id}|${day}`)), bg = suits(f, ps); return { f, day, bg, ps, fr: WITH[bg] }; };

  // ---------- 붓 ----------
  // 붓 자국 하나: 털이 지나간 줄과 끝이 갈라진 모양
  const BL = 64, BW = 24, TIPS = 6; let tips = null;
  function brushes() {
    if (tips) return tips; tips = [];
    for (let n = 0; n < TIPS; n++) {
      const r = rnd(77 + n * 131), A = new Float32Array(BL * BW), H = new Float32Array(BL * BW), hair = Array.from({ length: BW }, () => [r(), r() * .16, 1 - r() * .3]); for (let k = 0; k < 5; k++) for (let i = 1; i < BW - 1; i++) hair[i][0] = (hair[i - 1][0] + hair[i][0] * 2 + hair[i + 1][0]) / 4; const q = hair.map(z => z[0]), a = Math.min(...q), b = Math.max(...q); hair.forEach(z => { z[0] = (z[0] - a) / (b - a); });
      const fine = Array.from({ length: BW }, () => r()); for (let y = 0; y < BW; y++) for (let x = 0; x < BL; x++) { const v = Math.abs((y + .5) / BW * 2 - 1), u = x / (BL - 1), h = hair[y], side = Math.min(1, (1 - v) * 4.5), head = Math.min(1, Math.max(0, (u - h[1] * .5) * 14)), tail = Math.min(1, Math.max(0, (1 - h[1] * 1.4 - u) * 8)), dry = u > .55 ? 1 - (u - .55) * 1.1 * (h[0] < .5 ? 1 : .2) : 1, i = y * BL + x; A[i] = side * head * tail * dry; H[i] = (h[0] * .8 + fine[y] * .2 + .35 * Math.exp(-((v - .8) ** 2) * 30) + .3 * Math.exp(-((u - .1) ** 2) * 200)) * A[i]; } tips.push([A, H]);
    } return tips;
  }
  // 아래의 function*들은 몇 줄마다 쉰다(yield). 부르는 쪽(run)이 시간을 보고 멈추거나 이어 간다
  const REST = 12;
  function* blur(src, w, h, r, ch) {
    if (r < 1) return src.slice(); const b = new Float32Array(src.length), t = new Float32Array(src.length), m = 2 * r + 1;
    for (let y = 0; y < h; y++) { if (y % REST === 0) yield; for (let c = 0; c < ch; c++) { let s = 0; const o = y * w; for (let i = -r; i <= r; i++) s += src[(o + Math.min(w - 1, Math.max(0, i))) * ch + c]; for (let x = 0; x < w; x++) { t[(o + x) * ch + c] = s / m; s += src[(o + Math.min(w - 1, x + r + 1)) * ch + c] - src[(o + Math.max(0, x - r)) * ch + c]; } } }
    // 세로는 열 하나씩이 아니라 줄 하나씩 훑는다. 메모리를 차례로 읽어 훨씬 빠르다
    const W = w * ch, s = new Float32Array(W); for (let i = -r; i <= r; i++) { const o = Math.min(h - 1, Math.max(0, i)) * W; for (let x = 0; x < W; x++) s[x] += t[o + x]; } yield;
    for (let y = 0; y < h; y++) { if (y % REST === 0) yield; const o = y * W, p = Math.min(h - 1, y + r + 1) * W, q = Math.max(0, y - r) * W; for (let x = 0; x < W; x++) { b[o + x] = s[x] / m; s[x] += t[p + x] - t[q + x]; } } return b;
  }
  // src 배경과 베타를 합친 그림, mask 베타만, on 배경만. 큰 붓에서 작은 붓 차례로, 결은 몸과 지느러미의 결을 따라간다
  function* strokes(src, mask, on, o) {
    const w = src.width, h = src.height, n = w * h, K = w / 480, pix = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, D = pix(src); yield; const M = pix(mask); yield; const B = pix(on), r = rnd(o.seed), T = brushes(), big = 1.9 / 1.8; yield;
    const C = new Float32Array(n * 3), L = new Float32Array(n), A = new Float32Array(n), out = new Float32Array(n * 3); let x0 = w, x1 = 0, y0 = h, y1 = 0, seen = 0;
    for (let y = 0; y < h; y++) { if (y % REST === 0) yield; for (let x = 0; x < w; x++) { const i = y * w + x, k = i * 3, q = i * 4; C[k] = D[q]; C[k + 1] = D[q + 1]; C[k + 2] = D[q + 2]; out[k] = B[q]; out[k + 1] = B[q + 1]; out[k + 2] = B[q + 2]; A[i] = M[q + 3] / 255; L[i] = D[q] * .3 + D[q + 1] * .59 + D[q + 2] * .11; if (A[i] > .5) { seen++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } } if (seen < 900) throw new Error('베타가 안 그려짐');
    // 위는 배경의 빛, 아래는 배경의 그늘에 물든다
    const c3 = SHADE[o.bg].map((v, j) => [v, LIGHT[o.bg][j]]); for (let y = 0; y < h; y++) { if (y % REST === 0) yield; for (let x = 0; x < w; x++) { const i = y * w + x; if (A[i] < .05) continue; const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0) * .8 + (x - x0) / (x1 - x0) * .2)), m = L[i] / 255, dk = Math.min(.5, .04 + .36 * t * t + .2 * (1 - m) * (1 - m)), lt = .17 * (1 - t) * (.3 + m); for (let j = 0; j < 3; j++) { let v = C[i * 3 + j] + (m - .5) * 60; v += (v * c3[j][0] / 118 - v) * dk; v += (c3[j][1] - v) * lt * .8; C[i * 3 + j] = v; } } }
    // 결: 밝기가 변하는 쪽과 직각
    const S = new Float32Array(n * 3), l1 = yield* blur(L, w, h, Math.round(K), 1); for (let y = 1; y < h - 1; y++) { if (y % REST === 0) yield; for (let x = 1; x < w - 1; x++) { const i = y * w + x, a = l1[i + 1] - l1[i - 1] + (A[i + 1] - A[i - 1]) * 8, b = l1[i + w] - l1[i - w] + (A[i + w] - A[i - w]) * 8; S[i * 3] = a * a; S[i * 3 + 1] = b * b; S[i * 3 + 2] = a * b; } } const G = yield* blur(yield* blur(S, w, h, Math.round(3 * K), 3), w, h, Math.round(3 * K), 3);
    const Z = new Float32Array(n), viv = new Float32Array(n), cov = new Float32Array(n), E = yield* blur(A, w, h, Math.max(1, Math.round(1.2 * K)), 1); for (let i = 0; i < n; i++) E[i] = Math.min(1, Math.max(0, (E[i] - .12) * 2.2)); yield;
    // 큰 붓에 눈동자 색이 묻어나지 않게 눈 자리를 둘레 색으로 덮은 사본을 쓴다. 눈은 마지막에 잔붓으로 그린다
    const C2 = C.slice(), eye = o.eye, toEye = (x, y) => eye ? Math.hypot(x - eye[0], y - eye[1]) / eye[2] : 1e9; yield; if (eye) { const [ex, ey, er] = eye, R2 = er * 1.7, c = [0, 0, 0]; let k = 0; const box = f => { for (let y = Math.max(0, ey - R2 | 0); y < Math.min(h, ey + R2); y++) for (let x = Math.max(0, ex - R2 | 0); x < Math.min(w, ex + R2); x++) f(y * w + x, toEye(x, y)); }; box((i, d) => { if (d > 1.25 && d < 1.7 && A[i] > .9) { k++; for (let j = 0; j < 3; j++) c[j] += C[i * 3 + j]; } }); if (k) box((i, d) => { if (d <= 1.25) for (let j = 0; j < 3; j++) C2[i * 3 + j] = c[j] / k; }); }
    // 지느러미 색을 윤곽 바깥까지 번지게 해 둔다. 밖으로 나간 붓이 배경색을 묻히지 않는다
    { const P = new Float32Array(n * 3), a1 = new Float32Array(n); for (let i = 0; i < n; i++) if (A[i] > .6) { a1[i] = 1; P[i * 3] = C2[i * 3]; P[i * 3 + 1] = C2[i * 3 + 1]; P[i * 3 + 2] = C2[i * 3 + 2]; } const R = Math.round(6 * K), pb = yield* blur(P, w, h, R, 3), ab = yield* blur(a1, w, h, R, 1); for (let i = 0; i < n; i++) if (A[i] <= .6 && ab[i] > .01) for (let j = 0; j < 3; j++) C2[i * 3 + j] = pb[i * 3 + j] / ab[i]; yield; }
    const wide = yield* blur(yield* blur(A, w, h, Math.round(4 * K), 1), w, h, Math.round(3 * K), 1), BG = out.slice(); let spill = 0, under = 0; yield;
    const dab = (cx, cy, ang, len, wid, c, op, tall) => {
      const [A1, H1] = T[(r() * TIPS) | 0], co = Math.cos(ang), si = Math.sin(ang), bend = (r() - .5) * .35, rx = Math.ceil(Math.abs(co) * len / 2 + Math.abs(si) * wid) + 1, ry = Math.ceil(Math.abs(si) * len / 2 + Math.abs(co) * wid) + 1;
      for (let y = Math.max(0, Math.floor(cy - ry)), ye = Math.min(h - 1, cy + ry); y <= ye; y++) for (let x = Math.max(0, Math.floor(cx - rx)), xe = Math.min(w - 1, cx + rx); x <= xe; x++) { const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / len + .5; if (u < 0 || u >= 1) continue; const v = (-dx * si + dy * co) / wid + .5 + bend * (u - .5) * (u - .5) * len / wid; if (v < 0 || v >= 1) continue; const t = ((v * BW) | 0) * BL + ((u * BL) | 0), i = y * w + x, a = A1[t] * op * (spill ? spill > 1 ? 1 : Math.min(1, Math.max(0, wide[i] - .06) * 4) : E[i]); if (a < .03) continue; const k = i * 3; out[k] += (c[0] - out[k]) * a; out[k + 1] += (c[1] - out[k + 1]) * a; out[k + 2] += (c[2] - out[k + 2]) * a; Z[i] += (H1[t] * tall - Z[i]) * a * .85; cov[i] += (1 - cov[i]) * a; viv[i] += ((under ? 0 : 1) - viv[i]) * a; }
    };
    // [붓 너비, 길이, 간격, 어디(1 베타, 4 베타의 덜 맞은 곳, 5 머리, 3 눈), 진하기, 두께]
    const LAY = [[24, 60, 10, 1, .95, 1.2], [15 * big, 44 * big, 7.5 * big, 1, .97, 1.5], [9 * big, 32 * big, 5.4 * big, 4, .97, 1.5], [5, 15, 2.8, 5, .95, .9], [2.6, 7, 1.5, 3, .97, .35], [1.5, 4, 1, 3, .97, .2]], OFF = { 1: 20, 4: 34, 5: 40, 3: 14 }; let laid = 0;
    for (const [W0, L0, gap, where, op, tall] of LAY) {
      if (where !== 1 && where !== 4 && !eye) continue; const W = W0 * K, LL = L0 * K, st = gap * K, ref = yield* blur(where === 3 ? C : C2, w, h, Math.round(W * .22), 3), P = [], near = where === 5 ? 3.4 : where === 3 ? 1 : 0, bx = near ? [eye[0] - eye[2] * near - st, eye[0] + eye[2] * near + st, eye[1] - eye[2] * near - st, eye[1] + eye[2] * near + st] : [x0 - st, x1 + st, y0 - st, y1 + st];
      for (let y = Math.max(st / 2, bx[2]); y < Math.min(h, bx[3]); y += st) for (let x = Math.max(st / 2, bx[0]); x < Math.min(w, bx[1]); x += st) P.push([x + (r() - .5) * st * 1.3, y + (r() - .5) * st * 1.3]); for (let i = P.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [P[i], P[j]] = [P[j], P[i]]; } yield;
      for (const [x, y] of P) {
        const i = Math.min(h - 1, Math.max(0, y | 0)) * w + Math.min(w - 1, Math.max(0, x | 0)), k = i * 3; if (A[i] < .35 || near && toEye(x, y) >= near) continue; if (Math.abs(out[k] - ref[k]) + Math.abs(out[k + 1] - ref[k + 1]) + Math.abs(out[k + 2] - ref[k + 2]) < OFF[where]) continue; if (++laid % 6 === 0) yield;
        const a = G[k], b = G[k + 1], c = G[k + 2], e = Math.hypot(a - b, 2 * c), sure = e / (a + b + 8); let ang = .5 * Math.atan2(2 * c, a - b) + Math.PI / 2; if (sure < .25) ang = (r() - .5) * .5; ang += (r() - .5) * .22; const j = (r() - .5) * 34, hue = (r() - .5) * 20, s = .8 + r() * .5;
        spill = !near && W0 < 20 && r() < .38 && toEye(x, y) >= 3 ? 1 : 0; dab(x, y, ang, LL * s * (sure < .25 ? .75 : 1), W * (.85 + r() * .3), [ref[k] + j + hue, ref[k + 1] + j, ref[k + 2] + j - hue], op, tall);
      }
    }
    // 가장자리: 배경색 붓이 군데군데 덮고, 지느러미 붓이 밖으로 나간다. 지느러미 사이의 좁은 틈에는 배경색을 얹지 않는다(구멍처럼 보인다)
    { const ref = yield* blur(BG, w, h, Math.round(1.2 * K), 3), fin = yield* blur(C2, w, h, Math.round(1.5 * K), 3), st = 6.5 * K, q0 = Math.round(3 * K), at = (x, y) => Math.min(h - 1, Math.max(0, y | 0)) * w + Math.min(w - 1, Math.max(0, x | 0)), clump = (x, y) => Math.sin(x / (23 * K) + o.seed % 97) + Math.sin(y / (17 * K) + x / (41 * K) + 2 * (o.seed % 97));
      for (let pass = 0; pass < 2; pass++) for (let y = st / 2; y < h; y += st) { yield; for (let x = st / 2; x < w; x += st) {
        const px = x + (r() - .5) * st, py = y + (r() - .5) * st, X = Math.min(w - 1 - q0, Math.max(q0, px | 0)), Y = Math.min(h - 1 - q0, Math.max(q0, py | 0)), i = Y * w + X, v = wide[i]; if (v < .08 || v > .62 || toEye(px, py) < 3.3) continue; let gx = wide[i + q0] - wide[i - q0], gy = wide[i + q0 * w] - wide[i - q0 * w]; const m = Math.hypot(gx, gy) || 1, q = clump(px, py); gx /= m; gy /= m;
        if (!pass) { if (q < -.1 || r() > .5) continue; const far = at(px - gx * 15 * K, py - gy * 15 * K), k = far * 3, j = (r() - .5) * 24; if (Math.max(wide[far], wide[at(px - gx * 24 * K, py - gy * 24 * K)], wide[at(px - gx * 34 * K, py - gy * 34 * K)]) > .1) continue; spill = 2; under = 1; dab(px - gx * 6.5 * K, py - gy * 6.5 * K, Math.atan2(gx, -gy) + (r() - .5) * .8, (26 + r() * 22) * K, (9 + r() * 5) * K, [ref[k] + j, ref[k + 1] + j, ref[k + 2] + j], .93, 1.9); }
        else { under = 0; if (q > .4 || r() > .2) continue; const k = i * 3, ang = .5 * Math.atan2(2 * G[k + 2], G[k] - G[k + 1]) + Math.PI / 2, j = (r() - .5) * 26; spill = 2; dab(px, py, ang + (r() - .5) * .3, (20 + r() * 16) * K, (6 + r() * 4) * K, [fin[k] + j, fin[k + 1] + j, fin[k + 2] + j], .9, 1.4); } } } }
    // 물감의 두께에 왼쪽 위 빛을 준다. 얇은 데서는 천의 올이 비친다
    const [c, g] = sheetOf(w, h), im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) { if (y % REST === 0) yield; for (let x = 0; x < w; x++) { const i = y * w + x, k = i * 3, q = i * 4, li = (Z[y * w + Math.min(w - 1, x + 1)] + Z[Math.min(h - 1, y + 1) * w + x] - 2 * Z[i]) * 40, weave = Math.sin(x / K * 2.1) * Math.sin(y / K * 2.1) * 2.6 * (1 - Math.min(1, Z[i] * .9)), v = (Math.max(-34, Math.min(40, li)) + weave) * cov[i], Q = 1 + .34 * viv[i], m = out[k] * .3 + out[k + 1] * .59 + out[k + 2] * .11; d[q] = m + (out[k] - m) * Q + v; d[q + 1] = m + (out[k + 1] - m) * Q + v; d[q + 2] = m + (out[k + 2] - m) * Q + v * .92; d[q + 3] = 255; } } g.putImageData(im, 0, 0); return c;
  }
  // 그림 한 장을 처음부터 끝까지. 'big'은 바로 다음 일이 베타를 그리는 일이라 나눌 수 없다는 뜻
  function* whole(a, up) {
    const o = of(a), w = up ? TALL : WIDE, h = up ? WIDE : TALL, dy = drop(o.bg, h, up), room = roomOf(o.ps, up), draw = (f, k) => View.posed(f, w / 2 / k, h / 2 / k, o.ps, 1, { room }); const [on, og] = sheetOf(w, h); if (!ground(og, o.bg, w, h)) throw new Error('배경이 아직');
    yield 'big'; const [m, mg] = sheetOf(w, h); mg.drawImage(draw(a.f, 1), 0, dy, w, h);
    // 눈의 자리: 홍채 색만 다른 작은 두 장을 견줘 달라진 곳
    const ew = Math.round(w / 2), eh = Math.round(h / 2), two = []; for (const iris of ['blue', 'gold']) { yield 'big'; const [, g] = sheetOf(ew, eh); g.drawImage(draw({ ...a.f, g: { ...a.f.g, iris: [iris, iris] } }, 2), 0, 0, ew, eh); two.push(g.getImageData(0, 0, ew, eh).data); } yield;
    let l = ew, r = 0, t = eh, b = 0; for (let i = 0; i < ew * eh; i++) { const k = i * 4; if (Math.abs(two[0][k] - two[1][k]) + Math.abs(two[0][k + 2] - two[1][k + 2]) > 90) { const x = i % ew, y = i / ew | 0; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } } const eye = r > l && Math.max(r - l, b - t) < w * .09 ? [l + r, t + b + dy, Math.max(3, Math.max(r - l, b - t) * 1.12)] : null; yield;
    const [q, qg] = sheetOf(w, h); qg.drawImage(on, 0, 0); qg.drawImage(m, 0, 0); yield; const [sh, sg] = sheetOf(w, h); sg.filter = `blur(${w / 32}px)`; sg.drawImage(m, 0, 0); sg.filter = 'none'; sg.globalCompositeOperation = 'source-in'; sg.fillStyle = GLOOM[o.bg]; sg.fillRect(0, 0, w, h); og.globalAlpha = .2; og.drawImage(sh, w * .008, h * .025); og.globalAlpha = 1; yield;
    return yield* strokes(q, m, on, { bg: o.bg, eye, seed: seedOf(a) });
  }

  // ---------- 남기기와 꺼내기 ----------
  const MOST = 80, mem = new Map(); let db = null, keys = new Set(), set = false;
  const ask = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = q.onabort = () => no(q.error); }), box = w => db.transaction('pic', w ? 'readwrite' : 'readonly').objectStore('pic');
  const ready = (async () => { const q = indexedDB.open('betta-oil', 1); q.onupgradeneeded = () => q.result.createObjectStore('pic'); db = await ask(q); db.onversionchange = () => { db.close(); db = null; }; keys = new Set(await ask(box().getAllKeys())); })().catch(e => { db = null; console.warn('초상화를 남기지 않아요', e && e.message); }).then(() => { set = true; });
  const keep = (k, c, big) => { mem.delete(k); mem.set(k, c); let n = 0; for (const x of [...mem.keys()].reverse()) if (x.endsWith(big ? 'b' : 's') && ++n > (big ? 2 : 14)) mem.delete(x); };
  const blobOf = (c, q) => new Promise(ok => c.toBlob(ok, 'image/webp', q)), mine = () => { const b = (Core.S || {}).boon || {}, L = [...(b.art || []), b.due, ...Object.values((Core.S || {}).annex || {}).map(x => x && x.hang)].filter(a => a && a.f && a.bg != null && !a.dm); return new Set(L.flatMap(a => [keyOf(a, 0), keyOf(a, 1)])); };
  async function put(k, c) {
    const up = c.height > c.width, w = up ? Math.round(SMALL * .75) : SMALL, h = up ? SMALL : Math.round(SMALL * .75), [s, g] = sheetOf(w, h); g.drawImage(c, 0, 0, w, h); keep(k + 'b', c, 1); keep(k + 's', s, 0); keys.add(k); if (!db) return;
    try { const b = await blobOf(c, .9), t = await blobOf(s, .9); if (b && t) await ask(box(1).put({ b, s: t }, k)); if (keys.size > MOST) { const own = mine(); for (const x of [...keys]) if (x !== k && !own.has(x)) { keys.delete(x); box(1).delete(x); } } } catch (e) { db = null; }
  }
  const loading = new Map(); function load(k, z) { const id = k + z; if (loading.has(id)) return loading.get(id); const p = (async () => { try { const v = db && await ask(box().get(k)); if (!v || !v[z]) throw 0; keep(id, await createImageBitmap(v[z]), z === 'b'); } catch (e) { keys.delete(k); } loading.delete(id); came(); })(); loading.set(id, p); return p; }

  // ---------- 쉬는 틈에 칠하기 ----------
  const queue = new Map(), failed = new Map(); let now = null, going = 0, hurry = 0, touched = 0; for (const t of ['pointerdown', 'pointermove', 'keydown']) addEventListener(t, () => { touched = performance.now(); }, { passive: true, capture: true });
  const idle = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 160 }) : setTimeout(() => f({ timeRemaining: () => 5 }), 60);
  function want(a, up, first) { const k = keyOf(a, up); if (keys.has(k) || (failed.get(k) || 0) > 3) return; if (!queue.has(k)) queue.set(k, { a: { ...a }, up, k }); if (first) { const j = queue.get(k); queue.delete(k); const L = [...queue]; queue.clear(); queue.set(k, j); L.forEach(([x, y]) => queue.set(x, y)); } back(of(a).bg); if (!going) { going = 1; ready.then(() => idle(tick)); } }
  // 한 번에 ms만큼만. 베타를 그리는 일(big)은 손이 화면을 떠난 지 1.2초가 지난 다음에 한다
  function run(ms, calm) {
    const t = performance.now(); while (performance.now() - t < ms) {
      if (!now) { const j = [...queue.values()].find(j => back(of(j.a).bg).ok); if (!j) return false; if (keys.has(j.k)) { queue.delete(j.k); continue; } now = { ...j, it: whole(j.a, j.up) }; }
      if (now.big && calm && performance.now() - touched < 1200) return true;
      try { const big = now.big, r = now.it.next(); now.big = r.value === 'big'; if (r.done) { const k = now.k; queue.delete(k); now = null; put(k, r.value); came(); return queue.size > 0; } if (big) return true; } catch (e) { const k = now.k; console.warn('초상화', e && e.message); failed.set(k, (failed.get(k) || 0) + 1); queue.delete(k); now = null; return queue.size > 0; }
    } return true;
  }
  function tick(d) { if (hurry) { setTimeout(() => idle(tick), 300); return; } const more = run(Math.max(6, Math.min(10, d.timeRemaining() - 1)), 1); if (more) return now && now.big ? setTimeout(() => idle(tick), 350) : idle(tick); if (queue.size) setTimeout(() => idle(tick), 600); else going = 0; }
  // 포장을 푸는 동안에는 남은 것을 바로 이어 칠한다
  async function finish(a, up) {
    await ready; const k = keyOf(a, up), other = now && now.k !== k ? now : null; if (!keys.has(k)) { hurry++; await back(of(a).bg).end; failed.delete(k); want(a, up, 1); if (other) { queue.set(other.k, other); now = null; }
      try { for (let i = 0; i < 4000 && !keys.has(k) && queue.has(k); i++) { run(28); await new Promise(ok => document.hidden ? setTimeout(ok, 16) : requestAnimationFrame(ok)); } } finally { hurry--; } }
    if (keys.has(k) && !mem.has(k + 'b')) await load(k, 'b'); return keys.has(k);
  }

  // ---------- 쓰는 곳 ----------
  // 지금 보여 줄 그림. px는 긴 쪽이 화면에서 차지하는 점의 수. 아직 없으면 준비를 시키고 붓질 전의 모습을 준다
  function get(a, up, px) {
    const k = keyOf(a, up), z = px > SMALL * 1.15 ? 'b' : 's', got = mem.get(k + z); if (got) { keep(k + z, got, z === 'b'); return got; }
    Scenes.miss++; if (!set) { ready.then(came); } else if (keys.has(k)) load(k, z); else want(a, up); const near = mem.get(k + (z === 'b' ? 's' : 'b')); if (near) return near; if (!set || keys.has(k)) return null; return up ? draft(a, 192, 256, 1) : draft(a, 256, 192, 0);
  }
  // 액자에 넣어 그린다. 가운데가 x, y이고 w는 긴 쪽
  function hang(g, x, y, w, a, up) {
    const W = up ? w * .8 : w, H = up ? w : w * .8, t = .108 * w, m = g.getTransform(), c = get(a, up, w * Math.hypot(m.a, m.b)), F = bar(of(a).fr, up); g.save(); g.translate(x - W / 2, y - H / 2); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (c) { g.drawImage(c, t * .96, t * .96, W - t * 1.92, H - t * 1.92); g.fillStyle = 'rgba(30,18,8,.28)'; g.fillRect(t, t, W - 2 * t, w * .008); g.fillRect(t, t, w * .006, H - 2 * t); } else { g.fillStyle = 'rgb(' + MEAN[of(a).bg] + ')'; g.fillRect(t, t, W - 2 * t, H - 2 * t); }
    if (F.ok) g.drawImage(F, 0, 0, W, H); else Scenes.miss++; g.restore(); return true;
  }
  // 방을 미리 칠할 때 먼저 받아 둘 것들 (annex.js의 needs)
  const needs = (a, up) => { const k = keyOf(a, up), L = [bar(of(a).fr, up)]; L.push({ end: ready.then(() => keys.has(k) && !mem.has(k + 's') ? load(k, 's') : null).then(() => null) }); return L; };
  const state = (a, up) => { const o = of(a); return [a.f.id, a.day, o.bg, o.ps, o.fr, keys.has(keyOf(a, up)) ? 1 : 0]; };
  // 같이 칠하는 밑색과 밑그림. 밑색은 큰 덩어리로만 뭉갠 색이다
  function under(a, w, h) {
    const o = of(a), [c, g] = sheetOf(w, h), [s, q] = sheetOf(w, h); if (!ground(g, o.bg, w, h)) return null; const fig = figure(a, w, h), dy = drop(o.bg, h), melt = (from, k) => { const [t, e] = sheetOf(Math.round(w / k), Math.round(h / k)); e.drawImage(from, 0, 0, t.width, t.height); return t; };
    const [f, fg] = sheetOf(w, h); fg.drawImage(fig, 0, dy, w, h); const bg = melt(c, 12), fm = melt(melt(f, 4), 11); g.drawImage(bg, 0, 0, w, h); g.globalAlpha = .96; g.drawImage(fm, 0, 0, w, h); g.drawImage(fm, 0, 0, w, h); g.globalAlpha = 1;
    q.fillStyle = '#faf4e4'; q.fillRect(0, 0, w, h); q.globalAlpha = .22; q.drawImage(back(o.bg), 0, 0, w, h); q.globalAlpha = 1; q.drawImage(f, 0, 0); const im = q.getImageData(0, 0, w, h), d = im.data, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = Math.min(1, (Math.abs(L[i] - L[y * w + Math.min(w - 1, x + 2)]) + Math.abs(L[i] - L[Math.min(h - 1, y + 2) * w + x])) / 70); d[i * 4] = 250 - 130 * e; d[i * 4 + 1] = 244 - 136 * e; d[i * 4 + 2] = 228 - 128 * e; d[i * 4 + 3] = 255; } q.putImageData(im, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = .55; g.drawImage(s, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return { full: c, sketch: s };
  }
  return { N, BGS, FRAMES, WITH, of, poses, auto, suits, draft, image, back, bar, want, finish, hang, needs, state, under, ready, keyOf, has: (a, up) => keys.has(keyOf(a, up)), get left() { return queue.size; } };
})();
