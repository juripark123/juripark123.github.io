// 배경, 장식, 재료, 사람 그림. 이미지 파일 없이 모두 캔버스로 그린 수채화다. 쓰는 법은 맨 아래 return 위에 적었다.
const Scenes = (() => {
const TAU = Math.PI * 2, INK = '#4d3c33', PAPER = '#fbf4e4', { sin, cos, min, max, abs, floor, hypot } = Math;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

// g 그릴 곳, R 난수, after 어둠을 씌운 뒤에 그릴 불빛. 그림을 시작할 때마다 새로 정한다
// PX 픽셀 스타일인가, UNIT 픽셀 한 칸 굵기에 맞춘 선 배율
let g, R, after = null, PX = false, UNIT = 1, wet = false;
const rr = (a, b) => a + R() * (b - a), pick = a => a[floor(R() * a.length)];
const lit = f => { if (after) after.push(f); else f(); };

// ---------- 색 ----------
const HEX = {};
const hex = c => HEX[c] || (HEX[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const dark = (c, t = .3) => mix(c, '#3a2c48', t), pale = (c, t = .4) => mix(c, '#fff6e2', t);
const rgba = (c, a) => `rgba(${hex(c).join()},${a})`;
const lin = (x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
const rad = (x, y, r, ...c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };

// ---------- 종이와 물감 결 (한 번만 만든다) ----------
let TEX;
function textures() {
  if (TEX) return TEX;
  const N = 512, field = (seed, first, oct, fall) => {
    const out = new Float32Array(N * N), Q = rng(seed); let amp = 1, sum = 0;
    for (let o = 0, n = first; o < oct; o++, n *= 2, amp *= fall) {
      const v = Float32Array.from({ length: n * n }, Q), k = n / N; sum += amp;
      for (let y = 0; y < N; y++) { const fy = y * k, y0 = floor(fy), ty = (fy - y0) ** 2 * (3 - 2 * (fy - y0)), a = y0 * n, b = (y0 + 1) % n * n;
        for (let x = 0; x < N; x++) { const fx = x * k, x0 = floor(fx), x1 = (x0 + 1) % n, tx = (fx - x0) ** 2 * (3 - 2 * (fx - x0));
          const p = v[a + x0] + (v[a + x1] - v[a + x0]) * tx, q = v[b + x0] + (v[b + x1] - v[b + x0]) * tx; out[y * N + x] += (p + (q - p) * ty) * amp; } }
    }
    return out.map(v => v / sum);
  };
  const tile = (rgb, f) => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { d.data[i * 4] = rgb[0]; d.data[i * 4 + 1] = rgb[1]; d.data[i * 4 + 2] = rgb[2]; d.data[i * 4 + 3] = 255 * max(0, min(1, f(i))); } x.putImageData(d, 0, 0); return c; };
  const a = field(3, 5, 6, .62), b = field(8, 6, 6, .62), c = field(21, 256, 2, .9), Q = rng(5), st = (v, l, h) => { v = max(0, min(1, (v - l) / (h - l))); return v * v * (3 - 2 * v); };
  // 물이 고였다 마른 자리: 값이 어떤 높이를 지나는 얇은 선
  const rim = v => max(0, 1 - abs(v - .53) / .012) * .16;
  return TEX = { light: tile([255, 249, 232], i => st(a[i], .46, .78) * .42), dark: tile([72, 58, 92], i => st(b[i], .47, .8) * .24 + rim(b[i])),
    grain: tile([92, 78, 66], i => st(c[i], .5, .95) * .1 + Q() * .03), fleck: tile([255, 255, 248], i => st(1 - c[i], .55, .95) * .13) };
}
const pat = k => PX ? 'rgba(0,0,0,0)' : g.createPattern(textures()[k], 'repeat');

// ---------- 모양 ----------
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const oval = (x, y, rx, ry = rx, j = 0, n = 18, rot = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 1 + (R() - .5) * j, X = cos(a) * rx * k, Y = sin(a) * ry * k; return [x + X * cos(rot) - Y * sin(rot), y + X * sin(rot) + Y * cos(rot)]; });
// 점 몇 개를 지나는 부드러운 선
function curve(p, close = true, n = 6) {
  const L = p.length, at = i => close ? p[(i + L) % L] : p[max(0, min(L - 1, i))], out = [];
  for (let i = 0; i < (close ? L : L - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([f(0), f(1)]); } }
  if (!close) out.push(p[L - 1]); return out;
}
const trace = (p, close = true) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (close) g.closePath(); };
// 손으로 그은 잉크 선: 조금 떨리고 군데군데 끊긴다
function ink(p, w = 1, close = false, col = INK, a = .78) {
  if (PX) { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col === INK ? '#3a2a34' : col; g.globalAlpha *= min(1, a * (w < .75 ? .5 : 1.05)); g.lineWidth = max(1.5 * UNIT, w * 1.15); trace(p, close); g.stroke(); g.restore(); return; }
  const q = close ? [...p, p[0]] : p, o = [];
  for (let i = 0; i < q.length - 1; i++) { const [x, y] = q[i], [X, Y] = q[i + 1], n = max(1, Math.round(hypot(X - x, Y - y) / 13)); for (let k = 0; k < n; k++) o.push([x + (X - x) * k / n, y + (Y - y) * k / n]); }
  o.push(q[q.length - 1]);
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col;
  for (const [ww, aa, j] of [[w, a, .5], [w * .55, a * .6, 1.1]]) { g.lineWidth = ww; g.globalAlpha *= aa; if (ww > .4) g.setLineDash([rr(26, 70), rr(.5, 3), rr(12, 34), rr(1, 4)]);
    g.beginPath(); o.forEach((v, i) => { const X = v[0] + (R() - .5) * j, Y = v[1] + (R() - .5) * j; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); g.globalAlpha /= aa; }
  g.restore();
}
// 물감 한 번 칠하기. o: a 진하기, i 잉크 굵기, t 물감 결, e 가장자리 고임, sh 그늘, d 그늘 방향
function shape(p, col, o = {}) {
  let { a = .95, i = 1, t = 1, e = 1, sh = .3, d = 1 } = o; if (PX) { t = 0; sh *= 1.35; a = a > .85 ? 1 : a; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
  g.save(); trace(p); const A = g.globalAlpha; g.globalAlpha = A * a; g.fillStyle = col; g.fill();
  if (sh) { const c = dark(typeof col === 'string' && col[0] === '#' ? col : '#8a7a78', .5); g.globalAlpha = A * sh; g.fillStyle = lin(d > 0 ? x0 : x1, y0, d > 0 ? x1 : x0, y1, rgba(c, 0), rgba(c, .25), rgba(c, 1)); g.fill(); }
  if (t) { g.save(); g.translate(rr(0, 512), rr(0, 512)); g.globalAlpha = A * t; g.fillStyle = pat('light'); g.fill(); g.translate(170, 90); g.fillStyle = pat('dark'); g.fill(); g.restore(); }
  if (e) { g.clip(); g.strokeStyle = typeof col === 'string' && col[0] === '#' ? dark(col, .45) : 'rgba(80,70,90,1)'; g.lineJoin = 'round'; const m = min(1, min(x1 - x0, y1 - y0) / 24); g.globalAlpha = A * .16 * e; g.lineWidth = 9 * m; g.stroke(); g.globalAlpha = A * .3 * e; g.lineWidth = 2.6 * m; g.stroke(); }
  g.restore(); if (i) ink(p, i, true);
}
const box = (x, y, w, h, c, o) => shape(rect(x, y, w, h), c, o);
const blob = (x, y, rx, ry, c, o = {}) => shape(curve(oval(x, y, rx, ry, o.j ?? .12, o.n ?? 9, o.rot ?? 0)), c, o);
// 젖은 종이에 번진 얼룩 (테두리 없음)
function wash(x, y, rx, ry, col, a = .3, n = 5) {
  g.save(); g.fillStyle = col; const A = g.globalAlpha; if (PX) n = min(n, 3);
  for (let k = 0; k < n; k++) { g.globalAlpha = A * a / n * 1.7; trace(curve(oval(x + rr(-.08, .08) * rx, y + rr(-.1, .1) * ry, rx * rr(.72, 1.08), ry * rr(.72, 1.08), .38, 11))); g.fill(); }
  g.restore();
}
const soft = (x, y, rx, ry, col, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); g.globalAlpha *= a; g.fillStyle = rad(0, 0, 1, col, rgba(col, .55), rgba(col, 0)); g.fillRect(-1, -1, 2, 2); g.restore(); };
const glow = (x, y, r, col = '#ffc870', a = .7) => lit(() => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.fillStyle = rad(x, y, r, rgba(col, .85), rgba(col, .3), rgba(col, .08), rgba(col, 0)); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); });
const stroke = (p, w, col, a = 1) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = w; trace(p, false); g.stroke(); g.restore(); };
// 끝이 가늘어지는 줄기
function limb(p, w0, w1, col, o = {}) {
  p = curve(p, false, 5); const L = p.length, l = [], r = [];
  p.forEach((q, i) => { const a = p[max(0, i - 1)], b = p[min(L - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * i / (L - 1)) / 2, nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w; l.push([q[0] + nx, q[1] + ny]); r.unshift([q[0] - nx, q[1] - ny]); });
  shape([...l, ...r], col, o);
}
const leafPts = (x, y, l, w, a) => [[0, 0], [.25, -.8], [.55, -.85], [1, 0], [.55, .85], [.25, .8]].map(([u, v]) => [x + cos(a) * u * l - sin(a) * v * w / 2, y + sin(a) * u * l + cos(a) * v * w / 2]);
const leaf = (x, y, l, w, a, col, i = .6, o = {}) => { const p = leafPts(x, y, l, w, a), tip = p[3]; shape(curve([p[0], p[1], p[2], tip, p[4], p[5]], true, 4), col, { i, t: .5, sh: .2, ...o }); if (i) ink([[x, y], [x + (tip[0] - x) * .85, y + (tip[1] - y) * .85]], i * .7); };
// 잎을 붓으로 톡톡 찍기. 왼쪽 위가 밝다
function dabs(x, y, rx, ry, cols, n, s, a = .55) {
  g.save(); const A = g.globalAlpha;
  for (let b = 0; b < 9; b++) { const t = b % 3, c = cols[t % cols.length], ox = (t - 1) * rx * .16, oy = (t - 1) * ry * .2; g.fillStyle = t === 2 ? dark(c, .12) : c; g.globalAlpha = A * a; g.beginPath();
    for (let i = 0; i < n / 9; i++) { const q = R() * TAU, d = Math.sqrt(R()), X = x + ox + cos(q) * rx * d, Y = y + oy + sin(q) * ry * d, z = s * rr(.55, 1.3); g.moveTo(X, Y); g.ellipse(X, Y, z, z * rr(.4, .65), R() * 3, 0, TAU); } g.fill(); }
  g.restore();
}
// 나무 덩어리 한 뭉치
function clump(x, y, rx, ry, cols, o = {}) {
  const s = o.s ?? max(2, min(rx, ry) * .11); wash(x, y, rx, ry, cols[1], .75, 6); wash(x + rx * .15, y + ry * .3, rx * .75, ry * .6, dark(cols[2] || cols[1], .15), .35, 3);
  dabs(x, y, rx * .98, ry * .98, [pale(cols[0], .25), cols[0], cols[2] || cols[1]], (o.n ?? 1) * min(260, rx * ry / s / s * .9), s, .5);
  if (o.i !== 0) for (let k = 0; k < min(16, rx / 5); k++) { const a = R() * TAU, d = rr(.55, 1), X = x + cos(a) * rx * d, Y = y + sin(a) * ry * d, z = s * 1.5; ink(curve([[X - z, Y], [X - z * .4, Y - z * .7], [X, Y], [X + z * .5, Y - z * .6], [X + z, Y + z * .1]], false, 3), .6, false, INK, .5); }
}
function tuft(x, y, h, n, cols, spread = .5, w = 1.6) { for (let i = 0; i < n; i++) { const b = (i / max(1, n - 1) - .5) * 2 * spread * h + rr(-2, 2), k = h * rr(.65, 1.05); limb([[x + b * .1, y], [x + b * .35, y - k * .55], [x + b, y - k]], w, .3, pick(cols), { i: 0, t: 0, e: 0, sh: 0, a: .85 }); } }
function flowers(x, y, w, h, cols, n, s = 2.6) { for (let i = 0; i < n; i++) { const X = x + R() * w, Y = y + R() * h, c = pick(cols), z = s * rr(.7, 1.2); g.save(); g.fillStyle = c; g.globalAlpha *= .85; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; g.moveTo(X + cos(a) * z, Y + sin(a) * z); g.arc(X + cos(a) * z * .7, Y + sin(a) * z * .6, z * .55, 0, TAU); } g.fill(); g.fillStyle = '#f5d58a'; g.beginPath(); g.arc(X, Y, z * .3, 0, TAU); g.fill(); g.restore(); } }

// ---------- 계절과 시간 ----------
const SEASON = [
  { leaf: ['#b5c987', '#93b070', '#6f935c'], tree: ['#f7d3d0', '#efb3b6', '#d58f9c'], grass: ['#b8c98a', '#94b071'], hill: ['#c3d2b0', '#a9c2a4'], fl: ['#f0a8b0', '#fbe08e', '#ffffff', '#c9a6d6'], bush: ['#b5c987', '#93b070', '#6f935c'] },
  { leaf: ['#9dbb6c', '#739a55', '#4d7a4d'], tree: ['#a6c071', '#789d57', '#4f7c4c'], grass: ['#9cb86c', '#76985a'], hill: ['#a9c69c', '#86ad92'], fl: ['#7f9fd8', '#f7f3e6', '#f0c766', '#e78b80'], bush: ['#9dbb6c', '#739a55', '#4d7a4d'] },
  { leaf: ['#e2b45f', '#cc8347', '#a65a40'], tree: ['#ecb45c', '#d98045', '#b2503c'], grass: ['#d2bd7c', '#b39c60'], hill: ['#dcc39a', '#c9a184'], fl: ['#e98f4d', '#f3d27a', '#c86a5c'], bush: ['#c9b368', '#a3954f', '#7f7747'] },
  { leaf: ['#c5cdbf', '#9eaea5', '#75897f'], tree: null, grass: ['#e9ecec', '#d2dadd'], hill: ['#e3e9ec', '#c9d5dc'], fl: ['#d8524e', '#f4f2ee'], bush: ['#e8edee', '#a9bbb2', '#6f8b7c'] }];
const SKY = [['#cfe0e2', '#f3e6d2', '#fbdcc0'], ['#a9d0dc', '#d6e8e4', '#fbf1da'], ['#d9a6ac', '#f3c39c', '#fce3b6'], ['#8397c4', '#a9b6d6', '#d3d2e2']];
let S, ph, se, vit, lan;       // 이번 그림의 계절 색, 시간, 계절, 활기, 등불
const nightish = () => ph >= 2;

// 어둠이나 노을을 씌우고, 그 위에 불빛을 켠다
function grade(w, h, inside) {
  const c = inside ? [['#fff4e2', '#f4ece4'], null, ['#ffdcae', '#e9b99f'], ['#a39fc6', '#958aa8']][ph] : [['#fff0de', '#e6eeee'], null, ['#ffe4c2', '#e6b6ac'], ['#5f70b0', '#6f7bb4']][ph];
  if (c) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(0, 0, 0, h, ...c); g.fillRect(0, 0, w, h); g.restore(); }
  const l = after; after = null; l.forEach(f => f()); after = l;
}
function paper(w, h) { g.save(); g.fillStyle = pat('grain'); g.fillRect(0, 0, w, h); g.fillStyle = pat('fleck'); if (ph === 3) g.globalAlpha = .35; g.translate(1.2, 1.2); g.fillRect(0, 0, w, h); g.restore(); }

// ---------- 풍경 조각 ----------
function sky(w, h, sx, sy) {
  const c = SKY[ph]; g.fillStyle = PAPER; g.fillRect(0, 0, w, h * 3); g.fillStyle = lin(0, 0, 0, h, ...c); g.globalAlpha = .9; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = pat('light'); g.fillRect(0, 0, w, h);
  for (let i = 0; i < w / 70; i++) wash(R() * w, R() * h * .6, rr(50, 130), rr(18, 46), pick(ph === 2 ? ['#ef9f86', '#f6bd8c', '#d99aa8'] : ph === 3 ? ['#6f83b8', '#8f9bc8'] : ph === 0 ? ['#bcd3da', '#f7cdb8'] : ['#8fc0d2', '#b5d8de']), .28, 4);
  for (let i = 0; i < w / 150; i++) { const x = R() * w, y = rr(.12, .62) * h; for (let k = 0; k < 5; k++) wash(x + rr(-46, 46), y + rr(-9, 6), rr(18, 40), rr(9, 19), '#fffaf0', .5, 3); wash(x + 6, y + 14, 48, 6, ph === 2 ? '#d98f86' : '#a5b6c6', .22, 3); }
  g.restore();
  if (ph < 3) { soft(sx, sy, 120, 120, ph === 2 ? '#ffd27a' : '#fff3c4', .9); blob(sx, sy, ph === 2 ? 25 : 19, ph === 2 ? 25 : 19, ph === 2 ? '#ffe3a0' : '#fff7da', { i: 0, sh: 0, e: .4, t: .4, j: .04 }); }
  else lit(() => { const Q = rng(77); g.save(); g.fillStyle = '#fff6d8'; for (let i = 0; i < w / 6; i++) { g.globalAlpha = .25 + Q() * .6; g.beginPath(); g.arc(Q() * w, Q() * h * .62, .5 + Q() * 1.1, 0, TAU); g.fill(); } g.restore(); });
  if (ph === 3) { lit(() => { g.save(); g.globalAlpha = .95; g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(sx, sy, 20, 0, TAU); g.fill(); g.globalAlpha = .16; g.fillStyle = '#8f8fb0'; for (const [a, b, c] of [[-6, -5, 5], [6, 3, 4], [-3, 8, 3]]) { g.beginPath(); g.arc(sx + a, sy + b, c, 0, TAU); g.fill(); } g.restore(); }); glow(sx, sy, 110, '#9fb0ea', .4); }
  if (ph < 2) for (let i = 0; i < 4; i++) { const x = sx + rr(60, 200) * (sx > w / 2 ? -1 : 1), y = sy + rr(-30, 40), z = rr(3, 5); ink(curve([[x - z, y - z * .4], [x - z * .4, y - z * .6], [x, y], [x + z * .4, y - z * .6], [x + z, y - z * .4]], false, 3), .8); }
}
function hills(w, y, amp, col, seed, a = .8) {
  const p = [[-20, y + 200], [-20, y]]; for (let x = 0; x <= w + 40; x += 55) p.push([x, y - amp * (.5 + .5 * sin(x * .011 + seed) * cos(x * .0043 + seed * 2)) - R() * amp * .25]); p.push([w + 30, y + 200]);
  shape(curve(p, true, 5), col, { i: 0, a, sh: 0, e: .7 });
}
function farTrees(w, y, col, n) { for (let i = 0; i < n; i++) { const x = R() * w, r = rr(9, 24); wash(x, y - r * .6, r, r * rr(.7, 1.3), col, .6, 4); } }
function snow(p, h = 6) { if (se !== 3) return; const t = curve(p, false, 4), b = curve([...t].reverse().map(([x, y], i, a) => [x, y + h * (i % 2 ? .95 : .5) * rr(.75, 1.15) * (i && i < a.length - 1 ? 1 : .5)]), false, 4); shape([...t.map(([x, y]) => [x, y - 2]), ...b], '#f8f8f4', { i: .6, t: .3, sh: .15 }); }
function tree(x, y, h, o = {}) {
  const w = h * .075, lean = o.lean ?? 0, top = [x + lean, y - h * .62]; limb([[x, y], [x + lean * .3 + rr(-3, 3), y - h * .3], top], w * 1.7, w * .8, '#9a7a62');
  for (const [a, l] of [[-.8, .3], [.75, .28], [-.2, .34], [.35, .25]]) limb([[x + lean * .7, y - h * rr(.42, .55)], [top[0] + sin(a) * h * l * .6, top[1] - h * .02], [top[0] + sin(a) * h * l, top[1] - cos(a) * h * l]], w * .7, 1, '#94755d', { i: .8 });
  const c = o.cols || S.tree;
  if (c) for (const [u, v, r] of [[-.2, -.05, .19], [.2, -.03, .18], [-.09, -.2, .2], [.12, -.21, .18], [0, -.06, .19]]) clump(top[0] + u * h, top[1] + v * h, r * h, r * h * .72, c);
  else for (let i = 0; i < 16; i++) { const a = rr(-1.4, 1.4), r0 = rr(.12, .25) * h, r1 = r0 + rr(.08, .16) * h, X = top[0] + sin(a) * r0, Y = top[1] - cos(a) * r0 * .8, X1 = top[0] + sin(a * 1.15) * r1, Y1 = top[1] - cos(a) * r1; ink([[X, Y], [(X + X1) / 2 + rr(-3, 3), (Y + Y1) / 2], [X1, Y1]], 1.1); if (i % 2) stroke([[X, Y - 1], [X1, Y1 - 1]], 2, '#fbfaf6', .9); }
}
function willow(x, y, h, side = 1, n = 48) {
  limb([[x, y], [x - 5 * side, y - h * .4], [x + h * .1 * side, y - h * .85]], h * .11, h * .05, '#8d7360'); limb([[x - 2 * side, y - h * .55], [x + h * .22 * side, y - h * .82], [x + h * .42 * side, y - h * .8]], h * .05, 2, '#8d7360', { i: .8 });
  const c = S.leaf; if (se !== 3) clump(x + h * .08 * side, y - h * .88, h * .27, h * .13, c);
  for (let i = 0; i < n; i++) { const u = rr(-.22, .5), X = x + u * h * side, Y = y - h * (.92 - abs(u - .1) * .28), l = h * rr(.3, .68) * (se === 3 ? .75 : 1), s = rr(4, 16) * side, p = curve([[X, Y], [X + s * .6, Y + l * .4], [X + s, Y + l]], false, 9); stroke(p, .9, se === 3 ? '#8d7d6b' : c[2], .7);
    if (se !== 3) p.forEach(([a, b], k) => { if (k < 2) return; g.save(); g.fillStyle = c[(k + i) % 3]; g.globalAlpha *= .62; g.beginPath(); g.ellipse(a - 2.6, b + 3, 1.6, 5.4, .45, 0, TAU); g.ellipse(a + 2.6, b + 2, 1.6, 5.4, -.45, 0, TAU); g.fill(); g.restore(); }); }
}
// 물: 색이 고인 바탕 위에 가로 물결
function water(x, y, w, h, o = {}) {
  const c = o.cols || (ph === 2 ? ['#dcb99c', '#86b1ac', '#4f8b93'] : ph === 3 ? ['#a9c0cf', '#6f9fae', '#4a7f92'] : ['#c5ded6', '#82b9b7', '#5397a0']);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = lin(0, y, 0, y + h, ...c); g.fillRect(x, y, w, h);
  g.save(); g.translate(R() * 400, R() * 400); g.scale(1.6, .55); g.fillStyle = pat('light'); g.fillRect(-2000, -4000, 6000, 8000); g.fillStyle = pat('dark'); g.fillRect(-2000, -4000, 6000, 8000); g.restore();
  for (let i = 0; i < w * h / 1500; i++) { const t = R(), Y = y + t * h, l = rr(8, 26) * (.5 + t), X = x + R() * w, z = rr(.8, 2.2) * (.5 + t), k = R(); g.globalAlpha = rr(.2, .55); g.fillStyle = k < .4 ? '#f7fbf2' : k < .7 ? c[2] : dark(c[2], .25); g.beginPath(); g.moveTo(X - l, Y); g.quadraticCurveTo(X, Y - z * 1.6, X + l, Y); g.quadraticCurveTo(X, Y + z * .6, X - l, Y); g.fill(); }
  g.restore(); g.globalAlpha = 1;
}
const pad = (x, y, r, fl) => { const a = rr(.2, 1.2); const p = [[x, y]]; for (let i = 1; i < 18; i++) { const q = a + i / 18 * (TAU - .3); p.push([x + cos(q) * r, y + sin(q) * r * .42]); } shape(p, pick(['#8fae76', '#7a9f6c', '#a3b679']), { i: .7, sh: .25 }); if (fl) lotus(x + r * .2, y - r * .1, r * .55); };
function lotus(x, y, r, c = '#f3b9c2') { for (const a of [-2.7, -.45, -2.2, -.95, -1.57]) leaf(x, y, r * 1.25, r * .75, a, c, .6); }
function fence(x, y, w, h = 20, c = '#a98a6b') { for (let i = 0; i <= w / 26; i++) box(x + i * 26 - 2, y - h, 4.5, h, c, { i: .7 }); for (const k of [.35, .75]) box(x - 4, y - h * k - 2, w + 6, 3.5, c, { i: .7 }); }
const stone = (x, y, rx, ry, c = pick(['#bdb5a8', '#aba59d', '#c9beab', '#a7aaa6'])) => blob(x, y, rx, ry, c, { j: .3, n: 8, i: .8 });
function stones(x, y, w, h, s) { for (let r = 0, Y = y; Y < y + h - 1; r++, Y += s) for (let X = x - (r % 2) * s * .8; X < x + w;) { const l = s * rr(1.1, 2), a = max(x, X), b = min(x + w, X + l); if (b - a > 2) shape([[a + 1, Y + rr(.3, 1.6)], [b - 1, Y + rr(.3, 1.6)], [b - rr(.6, 2), Y + s - 1], [a + rr(.6, 2), Y + s - 1]], pick(['#c4bbab', '#b1aa9f', '#cfc3ae', '#a5a49e', '#bcae9c']), { i: .7, t: .6, sh: .2, e: .7 }); X += l; } }

// ---------- 집 조각 ----------
function pane(x, y, w, h, o = {}) {
  const wood = o.c || '#8d6b50', on = o.on ?? nightish(); shape(rect(x - 3, y - 3, w + 6, h + 6), wood, { i: 1 }); box(x, y, w, h, on ? '#e9c98c' : '#b9d0d0', { i: .6, sh: .15 });
  const bars = () => { g.fillStyle = dark(wood, .2); g.globalAlpha = .9; g.fillRect(x + w / 2 - 1, y, 2, h); g.fillRect(x, y + h * .48, w, 1.8); g.globalAlpha = 1; };
  if (!on) { stroke([[x + w * .12, y + h * .4], [x + w * .36, y + h * .1]], 2, '#ffffff', .6); bars(); }
  else { lit(() => { g.save(); g.fillStyle = lin(x, y, x, y + h, '#ffe6a0', '#ffbe66'); g.globalAlpha = ph === 3 ? .95 : .7; g.fillRect(x, y, w, h); g.restore(); bars(); }); glow(x + w / 2, y + h / 2, max(w, h) * (ph === 3 ? 1.9 : 1.3), '#ffb65c', ph === 3 ? .5 : .25); }
}
function door(x, y, w, h, c = '#a2704d', round = 1) {
  const f = k => round ? curve([[x - k, y], [x - k, y - h * .65], [x + w * .12, y - h * .94 - k], [x + w / 2, y - h - k], [x + w * .88, y - h * .94 - k], [x + w + k, y - h * .65], [x + w + k, y]], false, 5) : rect(x - k, y - h - k, w + 2 * k, h + k);
  shape(f(4), '#c0b4a2', { i: 1 }); shape(f(0), c, { i: .9 }); for (let i = 1; i < 4; i++) ink([[x + w * i / 4, y - 1], [x + w * i / 4, y - h * .9]], .6); for (const k of [.22, .72]) box(x + 1, y - h * k, w * .6, 2.6, '#6c625c', { i: .4, t: 0 }); blob(x + w * .82, y - h * .45, 1.9, 1.9, '#e0bb66', { i: .6, t: 0 });
}
// 기와지붕. a~d는 왼쪽 위, 오른쪽 위, 오른쪽 아래, 왼쪽 아래
function roof(a, b, c, d, col, s = 11) {
  const p = [a, b, c, d], y0 = min(a[1], b[1]), y1 = max(c[1], d[1]), x0 = min(a[0], d[0]), x1 = max(b[0], c[0]); shape(p, col, { i: 0, sh: 0 });
  g.save(); trace(p); g.clip(); const tones = [col, dark(col, .14), pale(col, .22), mix(col, '#d9a066', .3), mix(col, '#8e6a72', .3)];
  for (let Y = y1, r = 0; Y > y0 - s; Y -= s * .72, r++) for (let X = x0 - s + (r % 2) * s * .5; X < x1 + s; X += s) { g.globalAlpha = rr(.35, .8); g.fillStyle = pick(tones); const u = X + rr(-.5, .5), v = Y + rr(-.4, .4); g.beginPath(); g.moveTo(u, v - s * .8); g.lineTo(u, v - s * .3); g.quadraticCurveTo(u + s / 2, v + s * .22, u + s, v - s * .3); g.lineTo(u + s, v - s * .8); g.fill(); g.globalAlpha = rr(.2, .6); g.strokeStyle = INK; g.lineWidth = .7; g.beginPath(); g.moveTo(u, v - s * .35); g.quadraticCurveTo(u + s / 2, v + s * .22, u + s, v - s * .35); g.stroke(); }
  g.globalAlpha = .32; g.fillStyle = lin(x0, y0, x1, y1, 'rgba(70,45,80,0)', 'rgba(70,45,80,.2)', 'rgba(70,45,80,.9)'); g.fillRect(x0, y0, x1 - x0, y1 - y0); g.globalAlpha = .8; g.fillStyle = pat('light'); g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore();
  ink(p, 1.3, true); limb([a, [(a[0] + b[0]) / 2, a[1] - 1], b], 6, 6, dark(col, .1), { i: .9, t: .4 }); snow([[a[0] - 2, a[1] - 1], [a[0] * .7 + b[0] * .3, a[1]], [a[0] * .3 + b[0] * .7, a[1]], [b[0] + 2, b[1] - 1]], (y1 - y0) * .34);
}
function gable(x, y, w, h, col, wall) { shape([[x - w / 2, y], [x, y - h], [x + w / 2, y]], wall, { i: .8 }); box(x - 2, y - h * .8, 4, h * .8, '#93704f', { i: .5 }); ink([[x - w * .25, y], [x, y - h * .42], [x + w * .25, y]], 2.4, false, '#8a6648');
  for (const s of [-1, 1]) { limb([[x, y - h - 5], [x + s * w * .29, y - h * .46], [x + s * (w / 2 + 9), y + 5]], 9, 9, col, { i: 1 }); snow(s < 0 ? [[x - w / 2 - 8, y - 1], [x - w * .27, y - h * .52], [x, y - h - 10]] : [[x, y - h - 10], [x + w * .27, y - h * .52], [x + w / 2 + 8, y - 1]], 5); } }
function ivy(x, y, w, h, n = 1) { if (se === 3) return; clump(x, y, w, h, S.leaf, { s: 3, n: 1.2, i: 0 }); for (let i = 0; i < 6 * n; i++) { const X = x + rr(-w, w), l = rr(12, 34); stroke(curve([[X, y], [X + rr(-3, 3), y + l * .5], [X + rr(-5, 5), y + l]], false, 4), .8, S.leaf[2], .8); dabs(X, y + l * .55, 3, l * .5, S.leaf, 10, 2.3, .7); } if (vit > 1 || !after) flowers(x - w, y - h, w * 2, h * 2, S.fl, 5 * n, 2.4); }
function chimney(x, y) { box(x, y - 34, 18, 36, '#bf8f77', { i: 1 }); for (let i = 0; i < 4; i++) ink([[x + 1, y - 27 + i * 8], [x + 17, y - 27 + i * 8]], .5); box(x - 3, y - 39, 24, 6, '#a98a78'); snow([[x - 4, y - 40], [x + 9, y - 41], [x + 22, y - 40]], 4); for (let i = 0; i < 5; i++) wash(x + 9 + i * 5 + rr(-3, 3), y - 50 - i * 15, 6 + i * 3.2, 7 + i * 2, '#f3eee6', .5, 3); }
function house(x, y, w, wh, o = {}) {
  const c = o.wall || '#f3e4c6', r = o.roof || '#c67358', rh = o.rh || 86, tw = '#92704f'; shape(rect(x, y - wh, w, wh), c, { i: 1 }); wash(x + w * .3, y - 8, w * .4, 14, '#b9a98c', .4); wash(x + w * .8, y - wh * .6, w * .2, wh * .3, '#dcb992', .35);
  stones(x, y - 17, w, 17, 9); for (const k of [0, .5, 1]) if (!o.nobeam) box(x + k * (w - 7), y - wh, 7, wh - 17, tw, { i: .7 }); box(x, y - wh * .56, w, 5, tw, { i: .7 });
  if (!o.nobeam) for (const [a, b] of [[7, w * .22], [w - 7, w * .78]]) ink([[x + a, y - wh * .54], [x + b, y - wh]], 3, false, tw, .9);
  if (o.chim) chimney(x + w * o.chim, y - wh - rh + 12); roof([x + w * .1, y - wh - rh], [x + w * .9, y - wh - rh], [x + w + 15, y - wh + 9], [x - 15, y - wh + 9], r); g.save(); g.globalAlpha = .22; g.fillStyle = '#4a3454'; g.fillRect(x, y - wh + 9, w, 12); g.restore();
}
function awning(x, y, w, h, a, b) { const n = Math.round(w / 15), s = w / n; for (let i = 0; i < n; i++) shape(curve([[x + i * s + 3 * (1 - i / n * 2), y], [x + (i + 1) * s + 3 * (1 - (i + 1) / n * 2), y], [x + (i + 1) * s, y + h * .75], [x + (i + .5) * s, y + h], [x + i * s, y + h * .75]], true, 3), i % 2 ? a : b, { i: .7, t: .7 }); snow([[x, y], [x + w * .5, y - 1], [x + w, y]], 5); }
function sign(x, y, w, h, draw) { ink([[x + w * .2, y - 10], [x + w * .2, y]], 1); ink([[x + w * .8, y - 10], [x + w * .8, y]], 1); box(x, y, w, h, '#c79f70'); g.save(); g.translate(x + w / 2, y + h / 2); draw(); g.restore(); }
// 작은 물고기 그림 (간판과 유리병 속 멀리 보이는 베타)
function tiny(x, y, s, c, f = 1) { g.save(); g.translate(x, y); g.scale(f * s, s); shape(curve([[-3, 0], [-9, -8], [-15, -6], [-16, 1], [-13, 8], [-7, 6]], true, 4), c, { i: .5 / s, t: .3, a: .75 }); shape(curve([[2, 3], [-4, 9], [-6, 3]], true, 3), c, { i: 0, a: .6, t: 0 }); shape(curve([[1, -3], [-5, -9], [-6, -2]], true, 3), c, { i: 0, a: .6, t: 0 }); shape(curve([[8, 0], [3, -3.6], [-4, -2.4], [-6, 0], [-3, 2.8], [4, 3.4]], true, 4), dark(c, .15), { i: .6 / s, t: .3 }); g.fillStyle = '#2c2430'; g.beginPath(); g.arc(5, -.8, .8, 0, TAU); g.fill(); g.restore(); }
function jar(x, y, w, h, c, f = 1) { const p = curve([[x - w * .3, y - h], [x + w * .3, y - h], [x + w * .5, y - h * .72], [x + w * .48, y - h * .1], [x + w * .3, y], [x - w * .3, y], [x - w * .48, y - h * .1], [x - w * .5, y - h * .72]], true, 4); shape(p, '#dcebe6', { a: .7, i: 0, t: .3, sh: .1 }); g.save(); trace(p); g.clip(); g.fillStyle = '#9fcfce'; g.globalAlpha = .6; g.fillRect(x - w, y - h * .76, w * 2, h); g.restore(); if (c) tiny(x + w * .04, y - h * .4, w / 36, c, f); ink(p, .9, true); stroke([[x - w * .34, y - h * .66], [x - w * .36, y - h * .25]], 1.8, '#ffffff', .75); shape(oval(x, y - h, w * .32, 2.4), '#e8f0ea', { i: .7, t: 0 }); }
function lampBall(x, y, r, c = '#ffd58c', on = nightish()) { box(x - r * .4, y - r * 1.45, r * .8, r * .5, '#7d6350', { i: .6, t: 0 }); shape(curve(oval(x, y, r * .9, r * 1.1, 0, 10)), on ? c : pale(c, .5), { i: .8, sh: .2, t: .4 }); for (const k of [-.4, .4]) ink([[x - r * .85, y + k * r], [x + r * .85, y + k * r]], .5); if (on) { lit(() => { g.save(); g.fillStyle = rad(x, y, r * 1.1, pale(c, .7), c, rgba(c, .8)); g.beginPath(); g.ellipse(x, y, r * .85, r * 1.05, 0, 0, TAU); g.fill(); g.restore(); }); glow(x, y, r * (ph === 3 ? 6 : 4.4), c, ph === 3 ? .42 : .3); } }
function garland(x0, y0, x1, y1, sag, n, r = 5, cols = ['#ffd58c']) { const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; ink(Array.from({ length: 15 }, (_, i) => at(i / 14)), .9); for (let i = 1; i <= n; i++) { const [x, y] = at(i / (n + 1)); lampBall(x, y + r * 1.6, r, cols[i % cols.length]); } }
function flags(x0, y0, x1, y1, sag, n) { const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; ink(Array.from({ length: 15 }, (_, i) => at(i / 14)), .8); for (let i = 0; i < n; i++) { const [x, y] = at((i + .5) / n); shape([[x - 6, y - .5], [x + 6, y + .5], [x, y + 13]], ['#dd8477', '#ecc675', '#86b0ab', '#b69cc6'][i % 4], { i: .7, t: .5 }); } }
function potted(x, y, s = 1, c = S.leaf, fl = S.fl) { shape(curve([[x - 10 * s, y - 15 * s], [x + 10 * s, y - 15 * s], [x + 7 * s, y], [x - 7 * s, y]], true, 3), '#c98a68', { i: .9 }); clump(x, y - 23 * s, 14 * s, 11 * s, c, { s: 3 * s, n: 1.2 }); if (fl) flowers(x - 12 * s, y - 32 * s, 24 * s, 17 * s, fl, 7, 2.7 * s); }
function barrel(x, y, w = 26, h = 32) { shape(curve([[x - w * .4, y - h], [x + w * .4, y - h], [x + w * .5, y - h * .5], [x + w * .4, y], [x - w * .4, y], [x - w * .5, y - h * .5]], true, 4), '#b08a64'); for (const k of [-.2, 0, .2]) ink([[x + w * k, y - h + 1], [x + w * k * 1.2, y - h / 2], [x + w * k, y - 1]], .5); for (const k of [.2, .8]) box(x - w * .46, y - h * k - 1.5, w * .92, 3, '#7c706a', { i: .4, t: 0 }); }
function crate(x, y, w, h, c = '#c39c6c') { box(x, y - h, w, h, c); for (let i = 1; i < 3; i++) ink([[x, y - h * i / 3], [x + w, y - h * i / 3]], .6); }
function boat(x, y, s = 1, c = '#a37a57') { soft(x, y + 5 * s, 62 * s, 8 * s, '#31566a', .5); shape(curve([[x - 58 * s, y - 19 * s], [x - 30 * s, y - 10 * s], [x + 28 * s, y - 10 * s], [x + 60 * s, y - 21 * s], [x + 42 * s, y + 3 * s], [x, y + 7 * s], [x - 42 * s, y + 3 * s]], true, 5), c); shape(curve([[x - 52 * s, y - 16 * s], [x - 28 * s, y - 13 * s], [x + 28 * s, y - 13 * s], [x + 54 * s, y - 18 * s], [x + 28 * s, y - 6 * s], [x - 28 * s, y - 6 * s]], true, 4), dark(c, .35), { i: .8 }); for (const k of [-20, 12]) box(x + k * s, y - 13 * s, 9 * s, 8 * s, pale(c, .2), { i: .7 }); ink(curve([[x - 48 * s, y - 6 * s], [x, y + 1 * s], [x + 50 * s, y - 7 * s]], false), .7); }

// ---------- 배경 ----------
const HW = 390, HH = 844, VW = HH * 2.4, GY = 640;   // 세로 화면, 마을 너비, 마을 길 높이
const SEASON_LAMP = ['#ffb3c1', '#a9e08c', '#ffb257', '#a8d4ff'];
const fade = (w, y, h) => { for (let k = 0; k < 4; k++) { const p = [[-10, HH + 10], [-10, y + k * h / 5]]; for (let x = 0; x <= w + 30; x += 30) p.push([x, y + k * h / 5 + rr(-9, 9)]); p.push([w + 40, HH + 10]); g.save(); g.globalAlpha = .4; g.fillStyle = PAPER; trace(curve(p, true, 4)); g.fill(); g.restore(); } };
const planks = (x, y, w, h, c, n) => { box(x, y, w, h, c, { i: 1 }); for (let i = 1; i < n; i++) ink([[x, y + h * i / n], [x + w, y + h * i / n]], .7); for (let i = 0; i < w * n / 90; i++) { const X = x + R() * w, k = floor(R() * n); ink([[X, y + h * k / n], [X, y + h * (k + 1) / n]], .7); } };
const reflect = (x, w, y, h, c, a = .35) => { for (let i = 0; i < h / 7; i++) { const Y = y + i * 7 + rr(-2, 2), k = 1 - i * 7 / h; g.save(); g.globalAlpha = a * k; g.fillStyle = c; g.beginPath(); g.ellipse(x + w / 2 + rr(-6, 6), Y, w / 2 * rr(.7, 1.05), 2.6, 0, 0, TAU); g.fill(); g.restore(); } };

function village() {
  const w = VW; sky(w, 520, 1250, 170);
  hills(w, 420, 130, mix(S.hill[1], '#b9c8d8', .45), 1.3, .55); hills(w, 462, 110, S.hill[1], 2.6, .6); farTrees(w, 440, mix(S.hill[1], '#6f8f78', .3), 70); hills(w, 510, 80, S.hill[0], 4.1, .8); farTrees(w, 505, mix(S.hill[1], '#6f8f78', .35), 60);
  for (const [x, s] of [[40, 1], [455, .9], [820, .8], [1130, 1], [1400, .9], [1650, .8], [1860, 1]]) { g.save(); g.globalAlpha = .5; box(x, 505 - 46 * s, 76 * s, 90 * s, '#e6d6bf', { i: .6 }); shape([[x - 8 * s, 507 - 46 * s], [x + 12 * s, 507 - 92 * s], [x + 64 * s, 507 - 92 * s], [x + 84 * s, 507 - 46 * s]], '#cf9a86', { i: .6 }); snow([[x + 10 * s, 507 - 92 * s], [x + 66 * s, 507 - 92 * s]], 7); if (nightish()) box(x + 30 * s, 480, 12 * s, 14 * s, '#ffd27a', { i: .4, t: 0, sh: 0 }); g.restore(); }
  box(-10, 545, w + 20, 100, S.grass[0], { i: 0, sh: 0 }); wash(w / 2, 560, w / 2, 14, S.grass[1], .5);
  for (let x = 10; x < w; x += 24) if (R() < .75) clump(x, 578 + rr(-6, 8), rr(16, 30), rr(12, 22), S.bush, { n: .6 });
  tree(20, GY, 330, { lean: -8 }); tree(498, GY - 4, 320, { cols: S.leaf === SEASON[3].leaf ? null : S.leaf }); tree(832, GY - 6, 345); tree(1432, GY - 4, 335, { cols: se === 3 ? null : S.leaf }); tree(1712, GY - 6, 330); tree(1880, GY - 6, 290, { cols: se === 3 ? null : S.leaf }); 
  // 길과 돌 축대
  shape([[-10, GY - 22], [w + 10, GY - 22], [w + 10, GY + 22], [-10, GY + 22]], se === 3 ? '#efeeea' : '#e2d1ae', { i: 0, sh: 0 }); for (let i = 0; i < 150; i++) stone(R() * w, rr(GY - 14, GY + 16), rr(5, 12), rr(2, 4), se === 3 ? '#dcdcd9' : pick(['#d3c3a3', '#c8b797', '#dccbae']));
  for (let x = 0; x < w; x += 15) if (R() < .5) tuft(x, GY - 18, rr(8, 16), 5, S.grass, .5);
  // 내 집
  house(70, GY - 14, 250, 150, { rh: 96, chim: .74 }); gable(135, GY - 156, 96, 74, '#b9634c', '#f3e4c6'); pane(121, GY - 196, 28, 24); door(170, GY - 14, 48, 84, '#6f9490'); pane(98, GY - 100, 42, 38); pane(248, GY - 100, 42, 38); ivy(300, GY - 150, 36, 17, 2); ivy(78, GY - 118, 13, 28);
  for (const x of [96, 246]) { box(x, GY - 58, 46, 10, '#a77d59', { i: .8 }); if (se < 3 && vit > 0) flowers(x + 2, GY - 69, 42, 10, S.fl, 5 + vit * 3, 3); } potted(232, GY - 10, .95); potted(154, GY - 10, .8); lampBall(162, GY - 104, 6.5);
  // 진열대: 물만 든 유리 어항 3칸
  for (const x of [342, 466]) box(x, GY - 118, 6, 112, '#8f6c4e', { i: .8 }); g.save(); g.globalAlpha = .3; box(346, GY - 96, 122, 48, '#6d5a63', { i: 0 }); g.restore(); box(334, GY - 46, 146, 40, '#b98d62'); for (const x of [370, 407, 444]) ink([[x, GY - 45], [x, GY - 8]], .7); box(328, GY - 52, 158, 8, '#a87c55');
  for (let i = 0; i < 3; i++) glass(341 + i * 47, GY - 90, 38, 38); awning(326, GY - 142, 162, 36, '#d98873', '#f6ead0');
  if (vit > 1) garland(330, GY - 138, 238, GY - 150, 7, 3, 4.5);
  // 분양소
  house(530, GY - 14, 272, 160, { rh: 104, roof: '#7f9a94', wall: '#f5ead2', chim: .2 }); gable(666, GY - 164, 128, 88, '#6d8a86', '#f5ead2'); pane(648, GY - 216, 36, 30); door(640, GY - 14, 54, 92, '#b06a4e'); pane(556, GY - 106, 58, 46); pane(720, GY - 106, 58, 46); for (const x of [570, 596, 734, 762]) lit(() => {}); sign(705, GY - 144, 62, 30, () => tiny(4, 0, 1.25, '#c8574e')); awning(626, GY - 128, 82, 24, '#86aaa3', '#f6ead0'); ivy(540, GY - 160, 28, 15, 2); potted(624, GY - 10, 1); potted(712, GY - 10, 1); barrel(786, GY - 8);
  // 잡화점
  house(860, GY - 14, 252, 152, { rh: 90, roof: '#c98a4e', wall: '#f0dcc0', nobeam: true }); box(874, GY - 108, 150, 62, '#7a5f50'); if (nightish()) { lit(() => { g.fillStyle = rgba('#ffc873', .32); g.fillRect(877, GY - 105, 144, 56); }); glow(950, GY - 80, 120, '#ffb65c', .4); }
  for (let i = 0; i < 9; i++) { const x = 886 + i * 15.5; i % 3 === 1 ? jar(x, GY - 47, 15, 22) : i % 3 ? blob(x, GY - 55, 6, 9, pick(['#c86f5a', '#7fa09a', '#d8a657', '#a98cae']), { i: .8 }) : potted(x, GY - 47, .55); } box(866, GY - 48, 166, 10, '#a87c55'); awning(862, GY - 142, 174, 38, '#e0b35c', '#faf0da'); door(1046, GY - 14, 48, 86, '#7a8a5c'); sign(1040, GY - 146, 60, 26, () => { blob(-12, 0, 7, 8, '#d98873', { i: .7 }); leaf(4, 5, 17, 9, -.6, '#87a368'); }); crate(872, GY - 8, 34, 26); crate(908, GY - 8, 28, 20, '#ad8558'); barrel(950, GY - 8); potted(888, GY - 34, .7); pane(960, GY - 212, 30, 26);
  plaza();
  // 연구실
  house(1470, GY - 14, 232, 168, { rh: 76, roof: '#8787a8', wall: '#ecead9' }); shape(curve([[1548, GY - 236], [1552, GY - 272], [1586, GY - 292], [1620, GY - 272], [1624, GY - 236]], true, 5), '#8fb0ae'); box(1540, GY - 246, 92, 14, '#a08467'); g.save(); g.translate(1590, GY - 278); g.rotate(-.6); box(0, -6, 48, 12, '#c9a25c'); box(44, -8, 9, 16, '#a27f47'); g.restore(); door(1560, GY - 14, 50, 90, '#5f7f97'); pane(1490, GY - 108, 46, 50); pane(1636, GY - 108, 46, 50); sign(1622, GY - 146, 56, 28, () => { shape(curve([[-4, -10], [4, -10], [4, -2], [10, 9], [-10, 9], [-4, -2]], true, 3), '#a9d4cf', { i: .9 }); }); potted(1546, GY - 10, .9, S.bush, null); jar(1640, GY - 10, 26, 28); jar(1666, GY - 10, 20, 22); ivy(1690, GY - 168, 24, 16, 2);
  // 빈 가게
  { const open = vit >= 4, x = 1722; house(x, GY - 14, 150, 138, { rh: 78, roof: open ? '#bf7f86' : '#a99a92', wall: open ? '#f2e2cb' : '#dfd6c4' }); door(x + 88, GY - 14, 44, 82, open ? '#b9715c' : '#98897b'); if (open) pane(x + 18, GY - 92, 50, 42); else { box(x + 18, GY - 92, 50, 42, '#8d8780'); for (const k of [0, 1, 2]) { g.save(); g.translate(x + 43, GY - 84 + k * 14); g.rotate((k - 1) * .13); box(-31, -4, 62, 8, '#b39a7d', { i: .8 }); g.restore(); } } 
    sign(x + 20, GY - 128, 50, 24, () => { g.fillStyle = '#54392b'; g.font = "bold 14px 'Gowun Batang','Nanum Myeongjo','Batang','Noto Serif KR','Noto Serif CJK KR',serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('임대', 0, 1); }); if (open) awning(x + 8, GY - 104, 74, 18, '#cf8b94', '#faf0da'); else tuft(x + 30, GY - 12, 24, 9, S.grass); }
  // 마을 어귀
  for (const x of [1900, 1990]) { box(x, GY - 172, 13, 160, '#96714f'); stones(x - 5, GY - 32, 23, 24, 9); } shape(curve([[1884, GY - 172], [1950, GY - 188], [2020, GY - 172], [2020, GY - 160], [1950, GY - 176], [1884, GY - 160]], true, 4), '#a87c55'); box(1892, GY - 154, 120, 7, '#a87c55'); sign(1925, GY - 140, 54, 24, () => { leaf(-14, 4, 26, 11, -.25, '#87a368'); }); lampBall(1892, GY - 128, 7); lampBall(2010, GY - 128, 7); tuft(1888, GY - 12, 20, 8, S.grass);
  // 축대와 물
  stones(0, GY + 20, w, 34, 11.5); water(0, GY + 54, w, HH - GY - 54); g.save(); g.globalAlpha = .4; g.fillStyle = '#41515f'; g.fillRect(0, GY + 54, w, 7); g.restore();
  for (const [x, l, c] of [[80, 240, '#c98d73'], [535, 262, '#8ba39c'], [865, 245, '#d3a56c'], [1475, 222, '#9a99b3'], [1725, 145, '#b9a99e']]) reflect(x, l, GY + 66, 90, c, .4);
  if (nightish()) for (const x of [110, 270, 585, 750, 950, 1512, 1660, 1892, 2010]) lit(() => { for (let i = 0; i < 9; i++) { g.save(); g.globalAlpha = (ph === 3 ? .45 : .25) * (1 - i / 9); g.fillStyle = '#ffc870'; g.beginPath(); g.ellipse(x + sin(i * 2.3 + x) * 5, GY + 64 + i * 9, 13 - i, 1.7, 0, 0, TAU); g.fill(); g.restore(); } });
  for (const [x, l] of [[300, 120], [1770, 170]]) { for (let i = 0; i <= l; i += l / 3) box(x + i - 4, GY + 26, 8, 60, '#80644c', { i: .8 }); planks(x - 10, GY + 22, l + 20, 13, '#b18c66', 2); }
  boat(1836, GY + 98, 1.05); if (vit >= 3) boat(520, GY + 118, .85, '#8c7a62'); if (vit >= 5) { boat(1120, GY + 112, .9, '#a3614f'); lampBall(1168, GY + 78, 5.5); }
  for (let i = 0; i < 26; i++) { const x = R() * w, y = rr(GY + 80, HH - 70); if (abs(x - 1836) > 90 && se !== 3) pad(x, y, rr(9, 17), se === 1 && R() < .4); }
  for (const x of [30, 210, 700, 880, 1260, 1440, 1620, 2000]) { tuft(x, GY + 84, rr(34, 62), 9, S.leaf, .28, 3); if (vit > 1 && se < 3) flowers(x - 12, GY + 36, 26, 22, S.fl, 4, 3); }
  if (vit < 2) for (let i = 0; i < 22; i++) tuft(R() * w, GY - 10, rr(9, 20), 5, ['#b9a878', '#9f9468'], .5);
  willow(1384, GY - 8, 345, 1); fade(w, HH - 44, 40);
  if (vit >= 5) { flags(320, GY - 240, 535, GY - 262, 22, 12); flags(1105, GY - 232, 1210, GY - 206, 10, 7); flags(1700, GY - 232, 1890, GY - 180, 16, 11); }
  if (lan >= 4) for (let i = 0; i < 34; i++) glow(R() * w, rr(GY + 66, HH - 50), rr(18, 46), pick(['#7ff0e6', '#9fd8ff']), .5);
}
function glass(x, y, w, h) { box(x, y, w, h, '#bfe0de', { a: .75, sh: .1, i: .9 }); g.save(); g.globalAlpha = .6; g.fillStyle = '#87bfc4'; g.fillRect(x + 1, y + h * .18, w - 2, h * .8); g.fillStyle = '#dcc79f'; g.fillRect(x + 1, y + h * .87, w - 2, h * .12); g.restore(); stroke([[x + w * .14, y + h * .28], [x + w * .14, y + h * .7]], 2, '#ffffff', .8); if (nightish()) glow(x + w / 2, y + h / 2, w, '#9fe4e0', .35); }
function plaza() {
  const x = 1145, cx = 1285, b = GY - 8;   // 계절 등불 네 개와 우물 분수
  shape(curve([[x, b - 8], [cx, b - 16], [x + 284, b - 8], [x + 284, b + 14], [cx, b + 18], [x, b + 14]], true, 5), se === 3 ? '#e9e9e6' : '#dcc9a6', { i: .7, sh: .1 });
  if (vit >= 3) { for (const s of [0]) { const X = 1158; box(X, b - 2, 60, 66, '#aca496', { i: .9 }); water(X + 6, b, 48, 62); shape(curve([[X - 12, b + 6], [X + 30, b - 16], [X + 72, b + 6], [X + 72, b + 13], [X + 30, b - 6], [X - 12, b + 13]], true, 5), '#a9684e'); for (const k of [-6, 14, 30, 46, 66]) box(X + k - 1.5, b - 30 - (k > 0 && k < 60 ? 10 : 0), 4, 26, '#a9684e', { i: .6 }); ink(curve([[X - 8, b - 29], [X + 30, b - 42], [X + 70, b - 29]], false), 3.2, false, '#a9684e', 1); } }
  // 분수
  shape(curve([[cx - 46, b - 26], [cx + 46, b - 26], [cx + 38, b + 2], [cx - 38, b + 2]], true, 4), '#bdb4a5'); shape(oval(cx, b - 26, 46, 8), '#cfc6b6'); shape(oval(cx, b - 26, 39, 5.5), vit > 1 ? '#8ec3c4' : '#a59a88', { i: .7 }); box(cx - 6, b - 62, 12, 36, '#b3aa9c'); shape(curve([[cx - 22, b - 68], [cx + 22, b - 68], [cx + 9, b - 56], [cx - 9, b - 56]], true, 4), '#c6bdad'); tiny(cx + 4, b - 78, 1.5, '#a9a7a0');
  if (vit > 1) for (const s of [-1, 1]) for (const k of [16, 21]) stroke(curve([[cx + s * k * .7, b - 66], [cx + s * k * 1.2, b - 60], [cx + s * k * 1.35, b - 29]], false), 1.6, '#e4f6f4', .9);
  // 계절 등불
  [[1226, 0], [1262, 1], [1312, 2], [1348, 3]].forEach(([X, i]) => { const y = b - 108 - (i === 1 || i === 2 ? 26 : 0), on = i < lan; box(X - 2.5, y, 5, b - y, '#7a6252', { i: .8 }); box(X - 7, b - 6, 14, 7, '#a09689', { i: .7 }); lampBall(X, y - 6, 13, on ? SEASON_LAMP[i] : '#cfc8ba', on); if (on) { glow(X, y - 6, ph >= 2 ? 90 : 46, SEASON_LAMP[i], .16); } });
  if (vit >= 2) { if (se < 3) for (const X of [1236, 1330]) { flowers(X - 22, b - 18, 48, 16, S.fl, 14 + vit * 4, 3.4); tuft(X, b, 14, 12, S.grass, .9); } potted(1205, b + 4, 1.05); potted(1366, b + 4, 1.05); garland(1118, GY - 170, 1226, b - 128, 14, 4); garland(1348, b - 128, 1470, GY - 170, 16, 4); }
  box(1378, b - 20, 42, 5, '#a87c55', { i: .8 }); for (const k of [1382, 1412]) box(k, b - 16, 4, 16, '#8f6c4e', { i: .6 });
  if (vit >= 4) flowers(1150, b - 8, 270, 10, S.fl, 40, 3);
}

// ---------- 집과 가게 안 ----------
function room(wall, floorC, y, wains) {
  g.fillStyle = PAPER; g.fillRect(0, 0, HW, HH); shape(rect(-10, -10, 410, y + 10), wall, { i: 0, e: 0, sh: .22 }); for (let i = 0; i < 7; i++) wash(R() * HW, R() * y, 80, 60, pick([pale(wall, .5), dark(wall, .12), '#e5b995']), .22);
  if (wains) { box(-6, y - 86, 402, 88, wains, { i: 1 }); for (let x = 22; x < 390; x += 28) ink([[x, y - 82], [x, y]], .7); box(-6, y - 92, 402, 8, dark(wains, .15), { i: .8 }); }
  shape(rect(-10, y, 410, HH - y + 10), floorC, { i: 1, sh: .15 }); for (let i = 1; i < 9; i++) { const Y = y + (HH - y) * (i / 9) ** 1.35; ink([[-5, Y], [395, Y]], .8); for (let k = 0; k < 3; k++) { const X = R() * 390, z = (HH - y) * (((i + 1) / 9) ** 1.35 - (i / 9) ** 1.35); ink([[X, Y], [X + (X - 195) * .06, Y + z]], .7); } }
  box(-8, -8, 406, 26, '#8f6b4d'); for (const x of [52, 330]) shape([[x, 16], [x + 14, 16], [x + 14, 40], [x + 5, 30]], '#8f6b4d', { i: .8 });
}
function view(x, y, w, h) { // 창밖
  const c = SKY[ph]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = lin(0, y, 0, y + h, ...c); g.fillRect(x, y, w, h); for (let i = 0; i < 4; i++) wash(x + R() * w, y + R() * h * .5, 26, 9, '#fffaf0', .5, 3); wash(x + w * .3, y + h, w * .5, h * .4, S.hill[1], .7); wash(x + w * .8, y + h * 1.05, w * .4, h * .45, S.hill[0], .8);
  g.globalAlpha = .8; box(x + w * .55, y + h * .6, w * .16, h * .4, '#ecd8ba', { i: .6 }); shape([[x + w * .52, y + h * .61], [x + w * .57, y + h * .44], [x + w * .69, y + h * .44], [x + w * .74, y + h * .61]], '#c77b62', { i: .6 }); g.globalAlpha = 1; if (se !== 3) clump(x + w * .1, y + h * .75, w * .16, h * .28, S.tree, { s: 3 }); else { box(x, y + h * .9, w, h * .1, '#f6f6f3', { i: 0 }); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(x + R() * w, y + R() * h, rr(.8, 1.8), 0, TAU); g.fill(); } }
  g.restore(); if (ph === 3) { lit(() => { const Q = rng(4); g.save(); g.fillStyle = '#fff6d8'; for (let i = 0; i < 22; i++) { g.globalAlpha = .3 + Q() * .6; g.beginPath(); g.arc(x + Q() * w, y + Q() * h * .5, .6 + Q() * .8, 0, TAU); g.fill(); } g.restore(); }); }
}
function window2(x, y, w, h) { view(x, y, w, h); const c = '#a47e5b'; for (const [a, b, d, e] of [[x - 8, y - 8, w + 16, 9], [x - 8, y - 2, 9, h + 6], [x + w - 1, y - 2, 9, h + 6], [x + w / 2 - 3, y, 6, h], [x, y + h * .45, w, 5]]) box(a, b, d, e, c, { i: .8 }); box(x - 14, y + h, w + 28, 11, '#b58d67'); if (ph < 3) lit(() => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .13; g.fillStyle = lin(x, y, x - 60, y + 420, ph === 2 ? '#ffc27a' : '#fff0c0', 'rgba(255,240,190,0)'); trace([[x, y], [x + w, y], [x + w - 30, y + 440], [x - 130, y + 440]]); g.fill(); g.restore(); }); }
const drape = (x, y, w, h, c, s) => { const n = 5, p = [[x, y], [x + w, y]]; for (let i = 0; i <= n; i++) p.push([x + (s > 0 ? w * (1 - i / n * .75) : w * (1 - i / n)) * (s > 0 ? 1 : 1) + (s > 0 ? 0 : w * .25 * (i / n)), y + h - (i % 2) * 5]); shape(p, c, { i: .9 }); for (let i = 1; i < 4; i++) ink([[x + w * i / 4, y + 2], [x + (s > 0 ? w * i / 5 : w * (.2 + i / 5)), y + h - 6]], .6); };
const books = (x, y, w, h) => { for (let X = x; X < x + w - 4;) { const b = rr(5, 10), k = h * rr(.68, .95); if (X + b > x + w) break; if (R() < .1) { X += b; continue; } box(X, y - k, b - .6, k, pick(['#b9665a', '#6f9490', '#d8ab62', '#8a7aa0', '#7d9264', '#d9c3a0', '#5f7f97']), { i: .7, t: .6 }); box(X + 1, y - k * .8, b - 2.6, 2, '#f0ddb0', { i: 0, t: 0, e: 0, sh: 0 }); X += b; } };
function shelf(x, y, w, h, n, fill) { box(x, y, w, h, '#8a684c'); box(x + 5, y + 5, w - 10, h - 8, '#6e5444', { i: .6 }); const s = (h - 8) / n; for (let i = 0; i < n; i++) { const Y = y + 4 + s * (i + 1); fill(x + 7, Y, w - 14, s - 8, i); box(x + 3, Y, w - 6, 5, '#a88160', { i: .7 }); } }
function hangPlant(x, y, s = 1) { ink([[x, 10], [x - 9 * s, y]], .7); ink([[x, 10], [x + 9 * s, y]], .7); shape(curve([[x - 13 * s, y], [x + 13 * s, y], [x + 8 * s, y + 14 * s], [x - 8 * s, y + 14 * s]], true, 4), '#cf9670', { i: .9 }); const L = ['#a3bd76', '#7ea061', '#5d8254']; dabs(x, y - 3, 17 * s, 9 * s, L, 60, 3.4 * s, .8); for (let i = 0; i < 6; i++) { const X = x + rr(-15, 15) * s, l = rr(18, 46) * s, p = curve([[X, y], [X + rr(-5, 5), y + l * .5], [X + rr(-7, 7), y + l]], false, 5); stroke(p, .8, L[2]); p.forEach(([a, b], k) => k % 2 || dabs(a, b, 3, 2, L, 9, 2.8 * s, .75)); } }
function table(x, y, w, h, c) { for (const k of [x + 5, x + w - 12]) box(k, y + 6, 7, h - 6, dark(c, .15), { i: .8 }); box(x + 8, y + 9, w - 16, 10, dark(c, .08), { i: .8 }); box(x, y, w, 9, c); }
const shadow = (x, y, rx, ry = 9) => { soft(x, y, rx, ry, '#4a3040', .45); };
function lampDesk(x, y, c = '#7fa09a') { ink(curve([[x, y], [x + 3, y - 20], [x - 8, y - 38]], false), 2.6, false, '#7b654f', 1); blob(x, y - 1, 9, 3.4, '#8f7358', { i: .8, t: 0 }); shape([[x - 17, y - 32], [x - 11, y - 46], [x - 2, y - 45], [x + 5, y - 30]], c); if (ph >= 2) { lit(() => { g.save(); g.fillStyle = '#fff0b8'; g.beginPath(); g.ellipse(x - 6, y - 31, 9, 2.6, .1, 0, TAU); g.fill(); g.restore(); }); glow(x - 6, y - 26, 120, '#ffb65c', .55); } }

function home() {
  const F = 600; room('#f1dcbb', '#c79c70', F, '#c3a581'); window2(108, 76, 188, 150); drape(92, 64, 40, 176, '#d99a86', 1); drape(272, 64, 40, 176, '#d99a86', -1); box(84, 58, 236, 7, '#8f6b4d', { i: .8 });
  // 달력
  ink([[30, 124], [45, 112], [60, 124]], .8); box(13, 126, 64, 92, '#fbf3de'); box(13, 126, 64, 20, ['#e8a4ab', '#8fb673', '#dc9152', '#8fb0cf'][se]); for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) box(18 + k * 11.4, 152 + r * 12, 8, 8.5, R() < .3 ? '#ecd9b4' : '#f4ead2', { i: .4, t: 0, e: 0, sh: 0 }); if (se < 3) leaf(38, 142, 15, 9, -.5, '#fff3d8', .5); else for (const a of [0, 1.05, 2.1]) ink([[45 - cos(a) * 7, 136 - sin(a) * 7], [45 + cos(a) * 7, 136 + sin(a) * 7]], 1, false, '#ffffff', 1);
  shelf(314, 78, 72, 166, 4, (x, y, w, h, i) => { if (i === 2) { books(x, y, w * .5, h); jar(x + w * .77, y, 21, 24); } else if (i === 1) { potted(x + 11, y, .62, S.bush, null); books(x + 24, y, w - 24, h); } else books(x, y, w, h); });
  hangPlant(70, 52, .8); 
  // 문
  shadow(34, F + 2, 60); door(-12, F + 2, 76, 256, '#7d9a8e'); for (const k of [.3, .62]) box(8, F - 236 * k - 40, 38, 44, '#93ada0', { i: .8 }); lampBall(70, 330, 8);
  // 어항과 받침장
  shadow(224, F + 14, 165, 12); box(84, 486, 282, 122, '#b0845d'); for (const x of [96, 230]) { box(x, 502, 124, 92, '#bd9168', { i: .9 }); box(x + 9, 511, 106, 74, '#b1855d', { i: .7 }); } blob(212, 548, 3, 3, '#e6c678', { i: .7, t: 0 }); blob(238, 548, 3, 3, '#e6c678', { i: .7, t: 0 }); box(76, 478, 298, 11, '#c49a70'); bigTank(84, 262, 282, 218); 
  wash(195, 700, 190, 60, '#c9836c', .5); shape(curve(oval(195, 690, 178, 42, .03, 16)), '#cf8f78', { sh: .1 }); ink(curve(oval(195, 690, 163, 36, .03, 16)), 1.2, true, '#f3dcb8', .9); 
  // 책상
  shadow(80, 768, 84); box(10, 670, 140, 96, '#a37a56'); box(16, 684, 60, 76, '#94704f', { i: .8 }); for (const y of [686, 712, 738]) { box(84, y, 60, 22, '#b58a62', { i: .8 }); blob(114, y + 11, 2.4, 2.4, '#e6c678', { i: .6, t: 0 }); } box(4, 660, 152, 12, '#bd9168'); lampDesk(136, 661); shape([[34, 654], [62, 650], [90, 654], [88, 662], [62, 659], [36, 662]], '#fbf3de', { i: .9 }); ink([[62, 650], [62, 659]], .7); books(10, 660, 22, 34); limb([[100, 659], [112, 641]], 2.4, .8, '#e8dcc4', { i: .6 });
  // 교배대: 가운데 막이 있는 두 칸 병
  shadow(214, 770, 58); table(162, 696, 106, 72, '#bd9168'); { glass(172, 650, 86, 46); box(212, 648, 4, 48, '#e9dcc2', { i: .7 }); for (let i = 0; i < 13; i++) { g.save(); g.globalAlpha = .9; g.strokeStyle = '#ffffff'; g.fillStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .8; g.beginPath(); g.arc(rr(176, 206), rr(654, 660), rr(1.6, 3), 0, TAU); g.fill(); g.stroke(); g.restore(); } leaf(224, 684, 26, 8, -1.3, '#8fae76'); leaf(236, 688, 30, 8, -1.7, '#7a9f6c'); } shape(curve([[215, 746], [205, 734], [209, 726], [215, 731], [221, 726], [225, 734]], true, 4), '#d9857b', { i: .9 });
  // 치어장
  shadow(330, 770, 54); table(280, 712, 102, 56, '#a9805b'); glass(286, 662, 90, 50); for (let i = 0; i < 4; i++) tuft(296 + i * 23, 706, rr(18, 30), 5, ['#8fae76', '#7a9f6c'], .25, 2.6); box(282, 657, 98, 7, '#c49a70', { i: .8 }); 
  potted(24, 822, 1.3, S.bush, null); if (nightish()) glow(224, 370, 190, '#8fdcdc', .3);
}
// 베타를 겹쳐 그릴 큰 어항. 안은 물과 바닥 모래만 있다
function bigTank(x, y, w, h) {
  box(x, y, w, h, '#cfe7e1', { i: 0, sh: 0 }); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = lin(0, y, 0, y + h, '#d8efe8', '#a5d3d1', '#7fb8bd'); g.fillRect(x, y + 14, w, h); for (let i = 0; i < 7; i++) wash(x + R() * w, y + R() * h, 60, 40, pick(['#e6f6ef', '#8cc4c6', '#bfe3de']), .3); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const X = x + R() * w; g.fillStyle = lin(0, y, 0, y + h, 'rgba(255,255,230,.09)', 'rgba(255,255,230,0)'); trace([[X, y], [X + 26, y], [X - 8, y + h], [X - 60, y + h]]); g.fill(); } g.globalCompositeOperation = 'source-over';
  const p = [[x - 5, y + h + 5]]; for (let X = x - 5; X <= x + w + 20; X += 22) p.push([X, y + h - 17 + 4 * sin(X * .05)]); p.push([x + w + 20, y + h + 5]); shape(curve(p, true, 4), '#e0cba2', { i: .7 }); for (let i = 0; i < 40; i++) blob(x + R() * w, y + h - rr(1, 13), rr(1.5, 4), rr(1, 2.4), pick(['#c9b48e', '#b9aa94', '#efe0bd']), { i: .4, t: 0 }); g.restore();
  stroke([[x + 3, y + 15], [x + w - 3, y + 15]], 2, '#ffffff', .8); ink([[x + 2, y + 17], [x + w - 2, y + 17]], .7, false, '#5a8d92'); for (const [a, b, c, d] of [[x - 4, y - 5, w + 8, 8], [x - 4, y + h - 3, w + 8, 7]]) box(a, b, c, d, '#8f6b4d', { i: .9 }); ink(rect(x, y, w, h), 1.4, true); stroke([[x + 9, y + 26], [x + 9, y + h * .6]], 3, '#ffffff', .6); stroke([[x + 16, y + 26], [x + 16, y + h * .36]], 1.6, '#ffffff', .5);
}
function counter(y, c, front) { shadow(195, 718, 205, 14); box(18, y, 354, 706 - y, c); for (let i = 0; i < 5; i++) box(28 + i * 68, y + 18, 60, 706 - y - 32, pale(c, .12), { i: .8 }); box(8, y - 9, 374, 14, pale(c, .25)); if (front) front(y - 9); }
const pendant = (x, y) => { ink([[x, 14], [x, y - 14]], 1); lampBall(x, y, 13); };

function adopt() {
  room('#f3e6c9', '#c9a07a', 560, '#a9bcae'); window2(134, 70, 122, 112); const C = ['#c8574e', '#4f7fae', '#d99a4e', '#7a6aa6', '#5a9a94', '#c9739a', '#e6dcc8', '#4d5566'];
  for (const x of [14, 278]) shelf(x, 96, 98, 380, 5, (a, y, w, h, i) => { for (let k = 0; k < 2; k++) jar(a + w * (.25 + k * .5), y, 36, 48, C[(i * 2 + k + (x > 99 ? 3 : 0)) % 8], k ? -1 : 1); if (nightish()) glow(a + w / 2, y - 22, 48, '#9fe4e0', .3); });
  hangPlant(132, 46, .7); hangPlant(258, 46, .7); box(150, 204, 90, 34, '#c79f70'); tiny(199, 221, 1.7, '#c8574e'); 
  counter(506, '#b98d68', y => { jar(66, y, 48, 56, '#c8574e'); jar(118, y, 38, 42, '#4f7fae'); box(262, y - 5, 54, 6, '#fbf3de', { i: .8 }); limb([[300, y - 5], [316, y - 24]], 2.4, .8, '#7d9264', { i: .6 }); potted(346, y, 1.05); });
  shape(curve(oval(195, 768, 150, 34, .03, 16)), '#a9bfa9', { sh: .1 }); ink(curve(oval(195, 768, 136, 28, .03, 16)), 1.1, true, '#f6ead0', .9); for (const x of [40, 352]) { shadow(x, 800, 30); barrel(x, 800, 42, 50); potted(x, 752, .9); }
}
function goods() {
  room('#f0d9b4', '#bd9067', 560, '#c98f63'); const T = ['#c86f5a', '#7fa09a', '#d8a657', '#a98cae', '#86a066'];
  shelf(12, 74, 112, 400, 5, (a, y, w, h, i) => { if (i === 0) books(a, y, w, h); else for (let k = 0; k < 4; k++) { const X = a + w * (k + .5) / 4; [() => jar(X, y, 21, 32), () => { blob(X, y - 13, 9, 13, T[(i + k) % 5]); box(X - 4, y - 30, 8, 6, '#a88160', { i: .6 }); }, () => potted(X, y, .72, S.bush, null), () => crate(X - 10, y, 20, 17), () => { stone(X, y - 7, 10, 8); stone(X + 3, y - 19, 6, 5); }][(i * 3 + k) % 5](); } });
  shelf(266, 74, 112, 400, 5, (a, y, w, h, i) => { for (let k = 0; k < 3; k++) { const X = a + w * (k + .5) / 3; at(X, y, 45, ['lantern', 'house', 'moss', 'shellbed', 'glass', 'stump', 'pot', 'bigrock', 'fern', 'nest', 'arch', 'bridge', 'maple', 'lily', 'pebble'][i * 3 + k]); } });
  window2(148, 74, 94, 118); box(150, 220, 90, 34, '#c79f70'); g.save(); g.translate(195, 237); blob(-16, 0, 9, 10, '#d98873'); leaf(4, 8, 24, 12, -.6, '#87a368'); g.restore(); pendant(195, 60);
  counter(508, '#a87a55', y => { box(38, y - 30, 48, 30, '#c9a25c'); box(44, y - 24, 36, 8, '#f6ead0', { i: .6 }); for (let i = 0; i < 6; i++) blob(48 + i % 3 * 13, y - 11 + floor(i / 3) * 7, 3, 2.4, '#f6ead0', { i: .4, t: 0 }); at(120, y, 46, 'pot'); at(290, y, 54, 'maple'); jar(346, y, 32, 40); });
  for (const [x, y, w, h] of [[22, 800, 62, 46], [30, 754, 44, 32], [306, 806, 66, 50]]) { shadow(x + w / 2, y, w * .6, 6); crate(x, y, w, h); } at(339, 758, 52, 'fern'); shadow(118, 806, 26); barrel(118, 806, 42, 52); for (let i = 0; i < 6; i++) limb([[108 + i * 4, 758], [102 + i * 7, 716 + rr(-10, 8)]], 5, 4, '#d8b774', { i: .7 }); shape(curve(oval(212, 768, 84, 24, .03, 14)), '#d9b06a', { sh: .1 });
}
function lab() {
  room('#dfe5d8', '#b59a80', 560, '#8fa3a8'); box(120, 74, 150, 104, '#5f7f78'); box(114, 68, 162, 8, '#a47e5b', { i: .8 }); box(114, 176, 162, 9, '#a47e5b', { i: .8 }); const ch = p => ink(p, 1.5, false, '#f3efdc', .9);
  ch(curve([[186, 112], [172, 102], [152, 104], [142, 112], [154, 121], [172, 121], [186, 112]], false)); ch(curve([[143, 112], [128, 98], [132, 114], [128, 130], [143, 113]], false)); for (let i = 0; i < 12; i++) { const y = 92 + i * 6.4, k = sin(i * .62) * 13; ch([[232 - k, y], [232 + k, y]]); } for (const s of [-1, 1]) ch(curve(Array.from({ length: 8 }, (_, i) => [232 + s * sin(i * .62 * 11 / 7) * 13, 92 + i * 6.4 * 11 / 7]), false)); ch([[130, 150], [180, 150]]); ch([[130, 160], [166, 160]]);
  shelf(12, 84, 92, 390, 5, (a, y, w, h, i) => { if (i % 2) for (let k = 0; k < 3; k++) { const X = a + w * (k + .5) / 3, c = ['#8fc3b8', '#d99a8a', '#e0c06c', '#a99bc6'][(i + k) % 4]; shape(curve([[X - 4, y - 32], [X + 4, y - 32], [X + 4, y - 20], [X + 11, y - 3], [X - 11, y - 3], [X - 4, y - 20]], true, 3), c, { a: .8 }); } else books(a, y, w, h); });
  shelf(286, 84, 92, 390, 5, (a, y, w, h, i) => { if (i % 2) books(a, y, w, h); else for (let k = 0; k < 2; k++) jar(a + w * (.25 + k * .5), y, 34, 46, i === 2 ? ['#5a9a94', '#c8574e'][k] : null); });
  window2(140, 214, 110, 96); pendant(195, 52);
  counter(508, '#8f7a6a', y => { shape([[52, y], [92, y], [90, y - 8], [54, y - 8]], '#5b6470'); limb([[82, y - 8], [92, y - 28], [78, y - 46]], 7, 6, '#5b6470'); limb([[62, y - 58], [78, y - 24]], 10, 7, '#7c8894'); box(56, y - 20, 26, 4, '#5b6470', { i: .7 }); shape(curve([[118, y - 34], [128, y - 34], [128, y - 22], [138, y - 1], [108, y - 1], [118, y - 22]], true, 4), '#8fd0c4', { a: .8 }); shape([[258, y - 5], [288, y - 9], [318, y - 5], [316, y + 1], [288, y - 2], [260, y + 1]], '#fbf3de'); jar(350, y, 36, 46, '#7a6aa6', -1); });
  shape(curve(oval(195, 768, 150, 34, .03, 16)), '#8f9fb8', { sh: .1 }); ink(curve(oval(195, 768, 136, 28, .03, 16)), 1.1, true, '#eee8d4', .9); shadow(46, 804, 44); books(14, 804, 60, 44); books(20, 764, 44, 30); shadow(346, 806, 34); at(346, 806, 78, 'fern');
}
const at = (x, y, s, id) => { g.save(); g.translate(x, y); g.scale(s / 100, s / 100); Dc[id](); g.restore(); };

// ---------- 초록 논 ----------
function rice(x, y, s) {
  const c = [['#a9c878', '#8bb364', '#c3d68d'], ['#7fae52', '#5f9447', '#a2c465'], ['#dcb552', '#c79a41', '#ecd07c'], ['#b7a57f', '#9f8d6b']][se], h = [12, 24, 23, 6][se] * s, n = [5, 7, 7, 4][se];
  for (let i = 0; i < n; i++) { const b = rr(-.45, .45) * h; g.strokeStyle = pick(c); g.lineWidth = rr(1, 2) * s ** .6; g.beginPath(); g.moveTo(x + b * .2, y); g.quadraticCurveTo(x + b * .3, y - h * .7, x + b * (se === 2 ? 1.6 : 1), y - h * rr(.6, 1)); g.stroke(); if (se === 2 && i % 2) { g.fillStyle = '#efcf74'; g.beginPath(); g.ellipse(x + b * 1.6, y - h * .72, 1.7 * s, 4 * s, b > 0 ? -.5 : .5, 0, TAU); g.fill(); } }
}
function field(n) {
  const H = [322, 300, 310, 330, 290][n - 1]; sky(HW, H + 20, [292, 90, 200, 86, 300][n - 1], 128); hills(HW, H - 12, 120, S.hill[1], n * 1.7, .6); hills(HW, H + 4, 62, S.hill[0], n * 2.9 + 1, .8); farTrees(HW, H + 6, mix(S.hill[1], '#6f8f78', .35), 26);
  const PX = [y => 195 + 70 * sin((y - H) * .011 + .4) * (1 - (y - H) / 620), y => 195 - 60 * sin((y - H) * .01), y => 90 + (y - H) * .2, y => 195 + 50 * sin((y - H) * .012 + 2) * (1 - (y - H) / 560), y => 180 + 40 * sin((y - H) * .009 + 1)][n - 1], T = y => (y - H) / (HH - H), PWd = y => 2.5 + 80 * max(0, T(y)) ** 1.05;
  water(0, H, HW, HH - H, { cols: ph === 2 ? ['#efc79d', '#c4b79a', '#7f9f8d'] : ph === 3 ? ['#a7b7cf', '#7f9bb0', '#5f8390'] : se === 3 ? ['#e6ebec', '#cfdadd', '#b3c5cb'] : ['#d6e6d8', '#a9cbb8', '#7fae9f'] });
  // 논둑: 뒤로 갈수록 좁아지는 띠
  const bunds = []; for (let k = 1; k < 7; k++) bunds.push(H + (HH - H) * (k / 7) ** 1.7);
  const wetX = (x, y) => (n === 3 && ((x - 236) / 165) ** 2 + ((y - 560) / 118) ** 2 < 1) || (n === 2 && abs(y - 545 - sin(x * .02) * 10) < 44) || (n === 4 && abs(y - 560 - sin(x * .015) * 6) < 34);
  let b = 0; g.save(); g.lineCap = 'round';
  for (let y = H + 5; y < HH + 20; y += 3 + 15 * T(y)) { const s = .28 + 1.5 * T(y);
    while (b < bunds.length && bunds[b] < y) { const Y = bunds[b++], q = 2 + 13 * T(Y); const p = []; for (let x = -10; x <= 410; x += 34) p.push([x, Y + rr(-1, 1) * q * .3]); for (let x = 410; x >= -10; x -= 34) p.push([x, Y + q + rr(-1, 1) * q * .3]); g.save(); g.beginPath(); for (let x = 0; x < HW; x += 6) if (!wetX(x, Y)) g.rect(x, Y - 30, 6.5, 70); g.clip(); shape(curve(p, true, 3), se === 3 ? '#eef0ee' : S.grass[1], { i: .8 }); for (let x = 0; x < HW; x += 9 * s) tuft(x + rr(-3, 3), Y + 2, 8 * s, 3, S.grass, .5, 1.6 * s); g.restore(); }
    for (let x = rr(-6, 6); x < HW + 8; x += 9 + 15 * s) if (abs(x - PX(y)) > PWd(y) + 5 * s && !wetX(x, y)) { g.globalAlpha = .9; rice(x + rr(-3, 3) * s, y + rr(-2, 2) * s, s * 1.15); }
  } g.restore(); g.globalAlpha = 1;
  // 길
  const l = [], r = []; for (let y = H + 6; y <= HH + 30; y += 26) { l.push([PX(y) - PWd(y) + rr(-2, 2), y]); r.unshift([PX(y) + PWd(y) + rr(-2, 2), y]); } shape(curve([...l, ...r], true, 3), se === 3 ? '#f1efea' : '#dcc698', { i: .9, sh: .12 });
  for (let i = 0; i < 26; i++) { const y = H + 20 + (HH - H - 20) * R() ** .7, s = .4 + T(y); stone(PX(y) + rr(-.7, .7) * PWd(y), y, 7 * s * rr(.5, 1.3), 3 * s, se === 3 ? '#d9d9d6' : pick(['#c9b58d', '#bfae90', '#d3c19c'])); }
  for (let y = H + 14; y < HH + 10; y += 6 + 16 * T(y)) for (const k of [-1, 1]) { const s = .3 + 1.3 * T(y); tuft(PX(y) + k * PWd(y), y + 4, 15 * s, 6, S.grass, .5, 1.8 * s); if (se < 3 && R() < .35) flowers(PX(y) + k * PWd(y) - 7 * s, y - 9 * s, 14 * s, 10 * s, S.fl, 2, 3 * s); }
  FIELD[n](H); for (const x of [6, 384]) { tuft(x, HH + 4, 92, 11, S.leaf, .32, 5); if (se < 3) flowers(x - 16, HH - 88, 34, 60, S.fl, 6, 4.4); } fade(HW, HH - 30, 26);
}
function cattail(x, y, h) { const b = rr(-8, 8); ink(curve([[x, y], [x + b * .4, y - h * .5], [x + b, y - h]], false), 1.6, false, S.leaf[2], .95); if (se !== 0) limb([[x + b * .92, y - h * .8], [x + b, y - h]], 6, 5, '#94674a', { i: .7 }); tuft(x, y, h * .85, 4, S.leaf, .22, 3.4); }
const FIELD = {
  1(H) { for (const [x, s] of [[70, .5], [112, .42], [30, .4]]) { box(x, H - 28 * s, 60 * s, 46 * s, '#eedcc0', { i: .6 }); shape([[x - 8 * s, H - 26 * s], [x + 9 * s, H - 66 * s], [x + 51 * s, H - 66 * s], [x + 68 * s, H - 26 * s]], '#c98470', { i: .6 }); } tree(356, 420, 190, { cols: se === 3 ? null : S.leaf }); fence(294, 432, 84, 20); limb([[62, 640], [60, 520]], 9, 8, '#96714f'); for (const [y, s] of [[534, 1], [562, -1]]) shape(s > 0 ? [[36, y], [94, y - 3], [108, y + 8], [94, y + 19], [36, y + 18]] : [[88, y], [30, y - 3], [16, y + 8], [30, y + 19], [88, y + 18]], '#c79f70'); tuft(62, 644, 30, 12, S.grass, .7, 2.4); },
  2(H) { const p = []; for (let x = -10; x <= 410; x += 30) p.push([x, 502 + sin(x * .02) * 10]); for (let x = 410; x >= -10; x -= 30) p.push([x, 590 + sin(x * .02) * 10]); g.save(); trace(curve(p, true, 3)); g.clip(); water(0, 480, HW, 130); g.restore(); ink(curve(p, true, 3), 1, true); for (let i = 0; i < 30; i++) stone(R() * HW, pick([503, 592]) + rr(-5, 6), rr(5, 13), rr(4, 8)); const cx = 158; for (const y of [510, 584]) for (const s of [-1, 1]) box(cx + s * (y < 550 ? 32 : 45) - 4, y - 30, 8, 42, '#8a684c', { i: .9 }); for (let i = 0; i < 9; i++) { const y = 502 + i * 11, k = 34 + i * 1.7; box(cx - k, y, k * 2, 10, pick(['#b98f68', '#ab825c', '#c49b73']), { i: .9 }); } for (const s of [-1, 1]) ink([[cx + s * 32, 482], [cx + s * 45, 556]], 3.4, false, '#a47e5b', 1); for (const x of [18, 36, 300, 322, 346, 372]) cattail(x, 500 + rr(-3, 6), rr(80, 122)); if (se !== 3) for (const [x, y] of [[262, 548], [292, 562], [330, 540], [58, 556]]) pad(x, y, 15, x === 292); willow(376, 468, 215, -1, 20); },
  3(H) { g.save(); const p = curve(oval(236, 560, 165, 118, .1, 14)); trace(p); g.clip(); water(60, 430, 350, 260); g.restore(); ink(p, 1.1, true); for (let i = 0; i < 30; i++) { const a = R() * TAU; stone(236 + cos(a) * 166, 560 + sin(a) * 119, rr(6, 15), rr(5, 10)); } if (se !== 3) for (let i = 0; i < 17; i++) { const a = R() * TAU, d = rr(.35, .85); pad(236 + cos(a) * 150 * d, 560 + sin(a) * 104 * d, rr(12, 24), se < 2 && R() < .5); } for (const x of [120, 142, 338, 362, 380]) cattail(x, 474 + abs(x - 236) * .12, rr(70, 110)); tree(40, 402, 170); for (let i = 0; i < 4; i++) shape(curve(oval(128 + i * 14, 672 + i * 9, 21, 8, .15, 10)), '#b9b1a3'); },
  4(H) { const p = []; for (let x = -10; x <= 410; x += 30) p.push([x, 526 + sin(x * .015) * 6]); for (let x = 410; x >= -10; x -= 30) p.push([x, 594 + sin(x * .015) * 6]); g.save(); trace(curve(p, true, 3)); g.clip(); water(-10, 510, 420, 100); g.restore(); ink(curve(p, true, 3), 1, true); house(256, 536, 120, 104, { rh: 72, roof: '#b98f5c' }); door(318, 536, 32, 62, '#96714f'); const cx = 250, cy = 492, r = 62; for (const q of [r, r - 11]) ink(oval(cx, cy, q, q, 0, 30), 5, true, '#8f6a4b', 1); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .1; ink([[cx, cy], [cx + cos(a) * r, cy + sin(a) * r]], 3, false, '#a47e5b', 1); g.save(); g.translate(cx + cos(a) * r, cy + sin(a) * r); g.rotate(a); box(-6, -9, 12, 18, '#b58a62', { i: .8 }); g.restore(); } blob(cx, cy, 8, 8, '#7c5c44'); for (let i = 0; i < 14; i++) wash(cx + rr(-40, 40), 552 + rr(-6, 8), rr(8, 20), 4, '#ffffff', .7, 3); const X = 172; for (const s of [-1, 1]) box(X + s * 36 - 5, 500, 10, 104, '#8a684c'); box(X - 46, 496, 92, 9, '#a47e5b'); box(X - 31, 528, 62, 56, '#b98f68'); for (const y of [541, 555, 569]) ink([[X - 30, y], [X + 30, y]], .9); for (let i = 0; i < 9; i++) { const y = 584 + i * 3; g.save(); g.globalAlpha = .7; g.fillStyle = '#f4fbf7'; g.beginPath(); g.ellipse(X + rr(-26, 26), y, rr(8, 18), 2, 0, 0, TAU); g.fill(); g.restore(); } for (const x of [24, 48, 70]) cattail(x, 530, rr(70, 105)); },
  5(H) { limb([[330, 500], [322, 400], [300, 300]], 58, 34, '#94735b'); limb([[308, 350], [240, 288], [160, 262]], 22, 6, '#94735b'); limb([[312, 340], [360, 290], [400, 270]], 20, 8, '#94735b'); for (const k of [-34, -12, 14, 36]) limb([[330 + k * .4, 480], [330 + k, 498], [330 + k * 2.1, 512]], 15, 3, '#94735b', { i: .8 }); if (se !== 3) for (const [x, y, a, b] of [[330, 140, 96, 60], [220, 180, 88, 54], [385, 205, 70, 60], [140, 230, 66, 40], [290, 232, 88, 40], [318, 286, 74, 34], [250, 110, 70, 40]]) clump(x, y, a, b, se === 2 ? S.tree : S.leaf, { s: 6.5 }); else for (let i = 0; i < 26; i++) { const a = rr(-2.5, -.5), d = rr(60, 170); ink(curve([[300, 290], [300 + cos(a) * d * .6 + rr(-14, 14), 290 + sin(a) * d * .6], [300 + cos(a) * d, 290 + sin(a) * d]], false), rr(1.4, 4), false, '#8a705c', .9); } wash(270, 520, 130, 26, '#4a5a5f', .35); ink([[262, 300], [262, 372]], .9); lampBall(262, 384, 9);
    const x = 82, y = 520; limb([[x, y], [x, y - 108]], 7, 6, '#96714f'); limb([[x - 48, y - 74], [x + 48, y - 78]], 6, 5, '#96714f'); shape(curve([[x - 44, y - 84], [x + 44, y - 87], [x + 46, y - 66], [x + 20, y - 64], [x + 23, y - 24], [x - 23, y - 24], [x - 20, y - 62], [x - 46, y - 64]], true, 3), '#7f9cb0'); box(x - 14, y - 52, 13, 12, '#d9a45c', { i: .7 }); blob(x, y - 102, 15, 15, '#ecd6a8'); shape(curve([[x - 28, y - 110], [x - 9, y - 116], [x, y - 138], [x + 9, y - 116], [x + 28, y - 111], [x, y - 105]], true, 3), '#d8b774'); for (const k of [-5, 6]) blob(x + k, y - 100, 1.6, 1.6, INK, { i: 0, t: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ink([[x + s * 45, y - 77], [x + s * 56, y - 84 + i * 5]], 1.4, false, '#d8b774', 1); } };

// ---------- 수로 ----------
function canal() {
  const W0 = 176; sky(HW, 170, 196, 58); hills(HW, 128, 40, S.hill[0], 2, .7);
  for (const [x, w, c, r] of [[-20, 96, '#f3e4c6', '#c67358'], [300, 110, '#f0dcc0', '#7f9a94']]) { box(x, 78, w, 80, c); roof([x + 10, 36], [x + w - 10, 36], [x + w + 9, 82], [x - 9, 82], r, 9); pane(x + w * .4, 98, 24, 24); } clump(100, 128, 26, 20, S.bush); clump(278, 130, 24, 18, S.tree || S.bush);
  shape(curve([[86, 156], [120, 128], [195, 112], [270, 128], [304, 156], [304, 178], [268, 160], [195, 140], [122, 160], [86, 178]], true, 5), '#bdb4a5'); for (let i = 0; i < 9; i++) ink([[112 + i * 21, 130 - 14 * sin(i / 8 * 3.14) + 8], [118 + i * 19.5, 152 - 12 * sin(i / 8 * 3.14) + 4]], .8); for (const x of [128, 262]) { box(x - 2, 84, 4, 44, '#7a6252', { i: .7 }); lampBall(x, 78, 8); } if (vit > 1) garland(128, 74, 262, 74, 12, 5, 4.4);
  stones(0, 152, 92, 26, 11); stones(298, 152, 92, 26, 11);
  const on = lan >= 4, c = on ? ['#c9f3e6', '#7fd0cc', '#4a9fb0', '#2f7690'] : ['#cfe5da', '#8fc3bf', '#5f9fa8', '#3f7a8a']; g.save(); g.beginPath(); g.rect(0, W0, HW, HH - W0); g.clip(); g.fillStyle = lin(0, W0, 0, HH, ...c); g.fillRect(0, W0, HW, HH); for (let i = 0; i < 14; i++) wash(R() * HW, rr(W0 + 40, HH), 90, 60, pick(c), .3); g.fillStyle = pat('light'); g.globalAlpha = .7; g.fillRect(0, W0, HW, HH); g.globalAlpha = 1;
  g.globalAlpha = .34; stones(40, 262, 320, 540, 26); g.globalAlpha = 1; (nightish() || on ? lit : f => f())(() => { // 뒷벽의 옛 그림. 밤이나 등불 네 개가 켜지면 빛난다
  const m = on || nightish() ? '#f6fff0' : '#47707a', A = on ? .95 : .5, d = (p, w = 2) => { ink(p, w, false, m, A); }; d(oval(195, 336, 38, 38, 0, 26).concat([[233, 336]]), 2.2); d(curve([[176, 304], [204, 322], [202, 354], [176, 369]], false), 1.6);
  for (const [x, y, f] of [[136, 452, 1], [254, 452, -1]]) { const P = p => d(curve(p.map(([a, b]) => [x + a * f, y + b]), false), 1.9); P([[38, 0], [20, -13], [-8, -10], [-18, 0], [-8, 9], [18, 12], [38, 0]]); P([[-16, 0], [-34, -30], [-56, -22], [-62, 4], [-52, 28], [-32, 24], [-16, 2]]); for (const k of [-20, -7, 7, 19]) P([[-18, 0], [-38, k * .8], [-57, k * 1.1]]); P([[10, -13], [-2, -34], [-14, -11]]); P([[10, 12], [-6, 34], [-12, 9]]); P([[27, -4], [29, -3]]); }
  for (let i = 0; i < 4; i++) d(curve(Array.from({ length: 9 }, (_, k) => [74 + k * 30, 530 + i * 13 + (k % 2 ? -5 : 5)]), false), 1.5); [0, 1, 2, 3].forEach(i => { const x = 108 + i * 58; d(oval(x, 398, 8, 10, 0, 12).concat([[x + 8, 398]]), 1.5); }); });
  for (let i = 0; i < lan; i++) glow(108 + i * 58, 398, 40, SEASON_LAMP[i], .7);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const X = rr(20, 400), z = rr(16, 46); g.fillStyle = lin(0, W0, 0, 680, 'rgba(255,255,225,.1)', 'rgba(255,255,225,0)'); trace([[X, W0], [X + z, W0], [X + z - 80, 690], [X - 80 - z, 690]]); g.fill(); } g.globalCompositeOperation = 'source-over'; g.restore();
  // 양쪽 돌벽과 바닥
  for (const s of [0, 1]) { g.save(); const p = curve(s ? [[400, 176], [372, 176], [339, 176], [339, 182], [342, 330], [330, 480], [340, 640], [318, 770], [400, 800]] : [[-10, 176], [20, 176], [51, 176], [51, 182], [47, 330], [60, 480], [50, 640], [74, 770], [-10, 800]], true, 5); trace(p); g.clip(); stones(s ? 300 : -10, 172, 110, 640, 25); g.fillStyle = lin(0, W0, 0, HH, 'rgba(60,110,120,.12)', 'rgba(38,80,100,.6)'); g.fillRect(0, W0, HW, HH); g.restore(); ink(p, 1.3, true); for (const y of [240, 372, 520, 660]) { const x = s ? 336 : 54; clump(x, y + rr(-20, 20), 15, 9, ['#a3bd76', '#7ea061', '#5d8254'], { s: 3.4 }); tuft(x, y + rr(-20, 20), rr(26, 50), 6, ['#8fae76', '#6f9a70'], .3, 3); } }
  { const p = [[-10, HH + 10], [-10, 764]]; for (let x = 10; x < 400; x += 40) p.push([x, 768 + rr(-9, 9)]); p.push([402, 764], [402, HH + 10]); shape(curve(p, true, 4), '#cdbd97', { i: .9 }); } for (let i = 0; i < 34; i++) stone(R() * HW, rr(772, 836), rr(5, 17), rr(4, 10)); for (const x of [22, 50, 92, 304, 338, 370]) { const h = rr(80, 170); for (let k = 0; k < 5; k++) { const b = rr(-22, 22); limb([[x + k * 4 - 8, 790], [x + b * .7, 790 - h * .5], [x + b * .3, 790 - h * rr(.8, 1.1)]], 6, 1.4, pick(['#8fae76', '#6f9a70', '#5a8a78']), { i: .7, t: .4, sh: .1 }); } } 
  for (let i = 0; i < 30; i++) { g.save(); g.globalAlpha = .7; g.strokeStyle = '#fff'; g.lineWidth = .9; g.beginPath(); g.arc(rr(60, 330), rr(210, 760), rr(1.5, 4.5), 0, TAU); g.stroke(); g.restore(); }
  for (let i = 0; i < 18; i++) { const x = R() * HW, l = rr(12, 34); stroke(curve([[x - l, W0 + rr(1, 8)], [x, W0 - 1 + rr(0, 7)], [x + l, W0 + rr(1, 8)]], false), rr(1, 2.4), '#ffffff', .75); } if (se !== 3) for (const x of [76, 306, 330]) pad(x, W0 + 2, 17, x === 330); if (on) for (let i = 0; i < 24; i++) glow(rr(50, 340), rr(200, 760), rr(16, 40), pick(['#8ff5e6', '#a9dcff']), .5);
}

// ---------- 어항 장식: 100칸 크기, 원점은 바닥 가운데 ----------
const GR = ['#a3bd76', '#7ea061', '#5d8254'], ST = ['#bdb5a8', '#aba59d', '#c9beab'], WD = '#a57d5c';
const ribbon = (x, h, b, w, c) => limb([[x, 0], [x + b * .7, -h * .35], [x + b * .2, -h * .7], [x + b, -h]], w, 1.2, c, { i: .7, t: .5, sh: .15 });
const scallop = (x, y, r, c, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); shape(curve([[-r * .25, r * .45], [-r, -r * .1], [-r * .72, -r * .72], [0, -r], [r * .72, -r * .72], [r, -r * .1], [r * .25, r * .45]], true, 5), c, { i: 1 }); for (const k of [-.6, -.3, 0, .3, .6]) ink([[k * r * .3, r * .35], [k * r * 1.15, -r * (.9 - abs(k) * .45)]], .7); box(-r * .32, r * .35, r * .64, r * .2, c, { i: .8 }); g.restore(); };
const marble = (x, y, r, c, c2) => { soft(x, y + r * .95, r, r * .2, '#4a3040', .4); shape(oval(x, y, r, r, 0, 22), c, { a: .85, t: .6 }); shape(curve([[x - r * .6, y + r * .1], [x - r * .1, y - r * .45], [x + r * .6, y - r * .2], [x + r * .1, y + r * .15], [x - r * .2, y + r * .55]], true, 5), c2, { i: 0, a: .8, t: 0 }); shape(curve(oval(x - r * .35, y - r * .42, r * .22, r * .14, 0, 8, -.6)), '#ffffff', { i: 0, t: 0, e: 0, sh: 0 }); };
const strawPile = (x, y, w, h, n) => { for (let i = 0; i < n; i++) { const X = x + rr(-w, w) * .8, Y = y - R() * h, a = rr(-.5, .5), l = rr(12, 26); limb([[X - cos(a) * l, Y - sin(a) * l], [X + cos(a) * l, Y + sin(a) * l]], 2.6, 1.6, pick(['#e2c27c', '#cfa95f', '#eed79a', '#b98f4c']), { i: .5, t: 0, e: .5, sh: .1 }); } };
const Dc = {
  fern() { for (const [a, l] of [[-2.75, 46], [-.4, 46], [-2.45, 62], [-.7, 62], [-2.1, 78], [-1.05, 76], [-1.8, 88], [-1.35, 92]]) { const X = cos(a) * l, Y = sin(a) * l; limb([[0, -4], [X * .4, Y * .55], [X * .8, Y * .9]], 2.4, 1.4, '#6f7f50', { i: .5, t: 0 }); for (let k = 2; k < 8; k++) { const t = k / 8, x = X * (.15 * t + .75 * t * t), y = Y * (1.25 * t - .35 * t * t), z = 17 * (1.1 - t * .75); for (const s of [-1, 1]) leaf(x, y, z, z * .42, a + s * 1.05, GR[(k + (s > 0)) % 3], .5); } leaf(X * .74, Y * .88, 14, 6, a, GR[0], .5); } blob(0, -4, 17, 6, '#8d7357'); },
  vallis() { for (let i = 0; i < 13; i++) ribbon(-26 + i * 4.4, rr(62, 112), rr(-20, 20), rr(4.5, 7.5), GR[i % 3]); for (let i = 0; i < 5; i++) ribbon(-20 + i * 10, rr(26, 50), rr(-12, 12), 5, pale(GR[i % 3], .2)); },
  lily() { for (const [x, y] of [[-32, -78], [30, -92], [2, -60], [38, -52]]) limb([[x * .1, 0], [x * .7, y * .5], [x, y]], 2.6, 1.8, '#8a9a5c', { i: .6, t: 0 }); for (const [x, y, r] of [[30, -92, 24], [-32, -78, 27], [38, -52, 17], [2, -60, 21]]) { const a = rr(.3, 1), p = [[x, y]]; for (let i = 1; i < 20; i++) { const q = a + i / 20 * (TAU - .4); p.push([x + cos(q) * r, y + sin(q) * r * .4]); } shape(p, GR[floor(r) % 2], { i: 1 }); for (let i = 1; i < 6; i++) { const q = a + i / 6 * TAU; ink([[x, y], [x + cos(q) * r * .8, y + sin(q) * r * .32]], .5); } } lotus(-28, -82, 17); for (const [x, a] of [[-12, -2.4], [12, -.8], [0, -1.7]]) leaf(x, 0, 26, 11, a, GR[1], .7); },
  moss() { soft(0, -1, 38, 6, '#4a3040', .35); shape(oval(0, -33, 35, 33, .04, 30), GR[2], { i: 0 }); dabs(0, -34, 34, 32, [pale(GR[0], .2), GR[0], GR[1]], 420, 3.2, .7); for (let i = 0; i < 46; i++) { const a = R() * TAU; ink([[cos(a) * 33, -33 + sin(a) * 31], [cos(a) * 38, -33 + sin(a) * 36]], .8, false, '#5d7a4a'); } blob(24, -4, 7, 5, ST[0]); blob(-27, -3, 5, 4, ST[2]); },
  pebble() { for (const [x, y, a, b, c] of [[-34, -8, 15, 9, 0], [30, -9, 17, 10, 1], [-8, -10, 19, 12, 2], [12, -7, 12, 8, 0], [-22, -24, 15, 10, 1], [10, -26, 17, 11, 0], [-4, -40, 12, 8, 2], [44, -4, 8, 5, 2], [-46, -4, 7, 5, 1]]) blob(x, y, a, b, [...ST, '#c7a58c'][c], { j: .2 }); },
  bigrock() { shape(curve([[-46, 0], [-49, -26], [-32, -50], [-12, -72], [12, -76], [32, -52], [47, -30], [48, 0]], true, 3), '#a9a49d', { sh: .55 }); shape(curve([[-32, -48], [-12, -70], [11, -74], [2, -48], [-16, -36]], true, 3), '#cdc6b8', { i: .6, sh: 0, a: .7 }); for (const p of [[[11, -73], [3, -47], [16, -24], [10, -2]], [[32, -50], [17, -26]], [[-32, -46], [-16, -34], [-22, -10]]]) ink(p, 1); dabs(-12, -66, 18, 7, GR, 60, 3.6, .8); dabs(34, -40, 9, 6, GR, 30, 3, .8); blob(-44, -5, 11, 7, ST[2]); },
  arch() { const p = curve([[-50, 0], [-49, -34], [-34, -66], [-4, -80], [28, -70], [46, -40], [50, 0], [26, 0], [24, -28], [12, -46], [-6, -50], [-20, -38], [-25, -18], [-26, 0]], true, 4); shape(p, '#b0a99e', { sh: .5 }); for (const q of [[[-47, -30], [-24, -26]], [[-34, -64], [-18, -42]], [[-4, -78], [-5, -52]], [[27, -68], [14, -47]], [[46, -36], [25, -28]]]) ink(q, 1.1); dabs(-16, -72, 18, 6, GR, 60, 3.5, .8); dabs(38, -54, 9, 7, GR, 34, 3.2, .8); blob(-44, -5, 10, 7, ST[2]); blob(40, -5, 12, 7, ST[0]); tuft(-32, 0, 26, 6, GR, .4, 3); },
  drift(l) { limb([[-52, -4], [-26, -14], [2, -20], [26, -34], [40, -62]], 22, 5, WD); limb([[0, -20], [-14, -44], [-32, -64]], 13, 3, WD); limb([[20, -28], [44, -30], [56, -42]], 9, 2, WD); limb([[-14, -16], [-20, 0]], 12, 6, WD); limb([[12, -20], [18, 0]], 11, 6, WD); for (const p of [[[-46, -5], [-24, -14], [0, -19], [22, -32]], [[-36, -5], [-16, -10], [4, -14]], [[2, -26], [-10, -44]]]) ink(curve(p, false), .7); blob(-26, -11, 4.5, 3, '#6b4c3a', { i: .8 }); if (!l) { dabs(-32, -63, 7, 4, GR, 18, 3, .8); dabs(4, -28, 12, 4, GR, 26, 3, .8); } },
  maple() { Dc.drift(1); const lf = (x, y, s, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); shape([[0, 8], [-1, 2], [-6, 5], [-5, 1], [-10, -1], [-6, -3], [-8, -8], [-3, -6], [0, -12], [3, -6], [8, -8], [6, -3], [10, -1], [5, 1], [6, 5], [1, 2]], c, { i: .7 / s }); g.restore(); }; for (const [x, y, s, a] of [[-32, -68, 1.1, -.3], [-22, -54, .85, .7], [40, -66, 1.15, .2], [50, -46, .9, 1.1], [28, -46, .95, -.6], [8, -32, .8, .4], [-44, -54, .8, -1], [54, -60, .7, .5], [-4, -46, .75, 1.6], [-40, -4, .8, 2.2], [36, -4, .75, -2]]) lf(x, y, s, a, pick(['#d9583f', '#e58a42', '#c6443c', '#eab050'])); },
  stump() { for (const [x, k] of [[-46, 1], [46, 1], [-22, .6], [24, .6]]) limb([[x * .4, -16], [x * .75, -6], [x, 0]], 15 * k, 4, WD); shape(curve([[-30, -52], [-28, -26], [-34, 0], [34, 0], [28, -26], [30, -52]], true, 4), WD, { sh: .5 }); shape(oval(0, -53, 31, 10, .04), '#dcbd90'); for (const k of [.72, .45, .2]) ink(oval(0, -53, 31 * k, 10 * k, .06), .7, true); for (const x of [-20, -8, 20]) ink(curve([[x, -42], [x + 2, -24], [x - 2, -4]], false), .8); shape(curve(oval(5, -21, 10, 13, 0, 10)), '#4f3a35', { sh: 0 }); dabs(-25, -50, 9, 6, GR, 30, 3.2, .8); leaf(26, -52, 17, 8, -.9, GR[0]); leaf(26, -52, 14, 7, -2, GR[1]); },
  pot() { soft(0, 0, 34, 6, '#4a3040', .35); shape(curve([[-15, -62], [-14, -54], [-31, -38], [-30, -14], [-16, 0], [16, 0], [30, -14], [31, -38], [14, -54], [15, -62]], true, 5), '#c4805f', { sh: .5 }); shape(oval(0, -63, 18, 5.5), '#d39a78'); shape(oval(0, -63, 12, 3.2), '#5a3d38', { i: .7, sh: 0 }); for (const y of [-40, -34]) ink(curve([[-30, y], [0, y + 6], [30, y]], false), 1.6, false, '#f3dcb8', .9); ink([[16, -52], [10, -42], [15, -34], [9, -26]], 1.1); dabs(-22, -8, 9, 5, GR, 28, 3, .8); },
  house() { shape(rect(-27, -46, 54, 46), '#efe0c2'); stones(-27, -9, 54, 9, 8); roof([-22, -78], [22, -78], [38, -42], [-38, -42], '#c67358', 9); box(12, -88, 9, 18, '#b08a7a', { i: .8 }); shape(curve([[-9, 0], [-9, -20], [0, -30], [9, -20], [9, 0]], true, 4), '#54433f', { sh: 0 }); for (const x of [-19, 19]) { shape(oval(x, -25, 6, 6), '#7ba7ad'); ink([[x - 6, -25], [x + 6, -25]], .8); ink([[x, -31], [x, -19]], .8); } dabs(-26, -42, 9, 7, GR, 34, 3, .8); tuft(30, 0, 22, 6, GR, .4, 2.6); },
  lantern() { box(-20, -8, 40, 8, ST[1]); box(-8, -36, 16, 28, ST[0]); box(-18, -43, 36, 8, ST[1]); box(-14, -65, 28, 22, ST[2]); shape(rect(-8, -62, 16, 16), '#ffe09a', { sh: 0, i: .8 }); ink([[0, -62], [0, -46]], 1); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.fillStyle = rad(0, -54, 34, '#ffca70', 'rgba(255,190,90,.3)', 'rgba(255,190,90,0)'); g.fillRect(-34, -88, 68, 68); g.restore(); shape(curve([[-29, -66], [-14, -72], [-7, -84], [7, -84], [14, -72], [29, -66], [16, -63], [-16, -63]], true, 3), ST[1]); blob(0, -88, 5, 6, ST[0]); dabs(-19, -69, 8, 4, GR, 20, 2.8, .8); dabs(13, -6, 9, 4, GR, 22, 2.8, .8); },
  shellbed() { shape(curve([[-50, 0], [-36, -10], [0, -14], [34, -11], [50, 0]], true, 4), '#ead6aa'); scallop(-24, -26, 21, '#f0b9a4', -.3); scallop(22, -23, 18, '#cdb7d6', .35); scallop(0, -14, 13, '#f6e3bb', .05); shape(oval(-2, -36, 7, 7), '#fbf6ee'); limb([[40, -4], [30, -9], [36, -17], [46, -12]], 9, 2, '#d8a57a'); },
  glass() { for (const a of [[-20, -19, 19, '#8fc9d2', '#e58a7a'], [21, -16, 16, '#f0c98a', '#d56f5c'], [3, -44, 15, '#b4a6da', '#f3e08c'], [42, -7, 7, '#a5cf9f', '#ffffff']]) marble(...a); },
  nest() { shape(curve([[-46, -20], [-36, -4], [0, 0], [36, -4], [46, -20], [30, -30], [-30, -30]], true, 4), '#cfa95f'); shape(oval(0, -25, 35, 9), '#7d5c3c', { sh: 0 }); for (let k = 0; k < 3; k++) for (let i = 0; i < 17; i++) { const t = i / 16 * 2 - 1, x = t * (44 - k * 4), y = -6 - k * 6 - (1 - t * t) * -4 - abs(t) * 8, a = t * -.5 + rr(-.5, .5); limb([[x - cos(a) * 13, y - sin(a) * 13], [x + cos(a) * 13, y + sin(a) * 13]], 2.8, 1.5, pick(['#e2c27c', '#cfa95f', '#eed79a', '#b98f4c']), { i: .5, t: 0, e: .5, sh: .1 }); } leaf(-30, -26, 17, 8, -2.4, GR[0]); leaf(36, -20, 15, 7, -.4, GR[1]); },
  bridge() { const p = [], q = [], y = x => -14 - 26 * cos(x / 54 * 1.5); for (let x = -54; x <= 54; x += 9) { p.push([x, y(x)]); q.unshift([x * .97, y(x) + 10 + 3 * abs(x / 54)]); } for (const x of [-36, 36]) box(x - 4, y(x) + 4, 8, -y(x) - 4, '#8d5a48'); shape([...p, ...q], '#c0705a'); for (let x = -45; x <= 45; x += 9) ink([[x, y(x) + 1], [x * .97, y(x) + 10]], .8); for (let x = -50; x <= 50; x += 20) { box(x - 2.4, y(x) - 21, 4.8, 22, '#b5614c', { i: .8 }); blob(x, y(x) - 22, 3.4, 3, '#e0bb66', { i: .7, t: 0 }); } for (const k of [-17, -9]) ink(p.map(([a, b]) => [a, b + k]), 2.8, false, '#b5614c', 1); blob(-50, -4, 10, 7, ST[0]); blob(50, -4, 10, 6, ST[2]); },
  crown() { soft(0, 0, 38, 6, '#4a3040', .35); shape(curve(oval(0, -5, 38, 8)), '#b9566a'); shape([[-32, -10], [-38, -52], [-20, -32], [-13, -64], [0, -36], [13, -64], [20, -32], [38, -52], [32, -10]], '#edc45c', { sh: .4, i: 1.2 }); shape(curve([[-33, -18], [0, -13], [33, -18], [32, -8], [0, -3], [-32, -8]], true, 4), '#d9a63f'); for (const [x, y] of [[-38, -54], [-13, -67], [13, -67], [38, -54]]) blob(x, y, 4.6, 4.6, '#fff4d8', { i: .9, t: 0 }); blob(0, -40, 5, 5, '#fff4d8', { i: .9, t: 0 }); for (const [x, c] of [[-20, '#6fb3bd'], [0, '#d3545a'], [20, '#8fb673']]) shape(oval(x, -10 + (x ? -1 : 1), 5, 4), c, { i: .8, t: 0 }); stroke([[-28, -22], [-31, -40]], 2.6, '#fffbe0', .8); } };

// ---------- 재료 아이콘: 100칸, 원점은 가운데 ----------
const It = {
  straw() { g.rotate(.5); for (let i = 0; i < 17; i++) { const t = i / 16 * 2 - 1; limb([[t * 26 + rr(-3, 3), 42 + rr(-4, 4)], [t * 9, 4], [t * 30 + rr(-4, 4), -42 + rr(-6, 6)]], 5, 3, pick(['#e2c27c', '#cfa95f', '#eed79a', '#b98f4c']), { i: .7, t: 0 }); } box(-15, -2, 30, 11, '#a8684e'); ink([[-15, 3], [15, 3]], .8); },
  wood() { limb([[-42, 24], [-14, 10], [12, 4], [42, -20]], 25, 16, WD); limb([[4, 4], [-4, -18], [6, -34]], 11, 5, WD); shape(oval(42, -20, 6, 9, 0, 14, .4), '#dcbd90'); ink(oval(42, -20, 3, 5, 0, 10, .4), .8, true); for (const y of [0, 8]) ink(curve([[-32, 20 + y * .7], [-8, 5 + y], [22, -5 + y]], false), .9); blob(-14, 11, 5, 3.4, '#6b4c3a'); },
  weed() { limb([[0, 44], [-4, 10], [5, -40]], 4, 2, '#6f7f50', { i: .7 }); for (let i = 0; i < 6; i++) { const y = 28 - i * 13, z = 32 - i * 3; leaf(-2 + i, y, z, z * .42, -.55, GR[i % 3], .9); leaf(-2 + i, y, z, z * .42, Math.PI + .55, GR[(i + 1) % 3], .9); } leaf(5, -36, 15, 8, -1.45, GR[0], .9); },
  blossom() { ink([[-40, 34], [-10, 8], [18, -8], [40, -34]], 5, false, '#7a4d34'); ink([[-10, 8], [-22, -20]], 3.5, false, '#7a4d34'); for (const [x, y, s] of [[-24, -24, 1], [14, -12, 1.15], [38, -34, .9], [-8, 12, .8]]) { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - .3; blob(x + Math.cos(a) * 10 * s, y + Math.sin(a) * 10 * s, 8.5 * s, 7.5 * s, i % 2 ? '#f7bccb' : '#f3a9bd', { i: .7 }); } blob(x, y, 4.5 * s, 4.5 * s, '#f3d067', { i: .4 }); } },
  berry() { shape(curve([[-30, -26], [-8, -40], [10, -26], [-8, -16]], true, 5), '#6fa14f', { i: .9 }); shape(curve([[2, -28], [24, -42], [36, -26], [16, -18]], true, 5), '#82b35c', { i: .9 }); for (const [cx, cy] of [[-16, 10], [18, 16]]) { for (const [x, y] of [[-10, -12], [2, -15], [12, -9], [-14, 0], [-3, -3], [9, 1], [-9, 11], [3, 10], [-2, 20]]) blob(cx + x, cy + y, 7.5, 7.5, (x + y) % 2 ? '#d8433f' : '#e8605a', { i: .6 }); } },
  mapleaf() { g.rotate(.25); shape([[0, 34], [-3, 12], [-24, 20], [-20, 6], [-42, -4], [-26, -12], [-34, -34], [-13, -24], [0, -48], [13, -24], [34, -34], [26, -12], [42, -4], [20, 6], [24, 20], [3, 12]], '#d9573a', { i: 1.3 }); for (const [x, y] of [[0, -36], [-26, -24], [26, -24], [-30, -3], [30, -3]]) ink([[0, 10], [x, y]], 1.3, false, '#8c2f24'); ink([[0, 10], [2, 46]], 3, false, '#8c2f24'); },
  frost() { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); shape([[0, -4], [-7, -22], [0, -46], [7, -22]], i % 2 ? '#cfe9f5' : '#b5dcee', { i: .9 }); g.restore(); } blob(0, 0, 9, 9, '#f4fbff', { i: .6 }); wash(-8, -14, 8, 6, '#ffffff', .8); },
  almond() { g.rotate(-.7); shape(curve([[-44, 0], [-16, -20], [16, -25], [38, -10], [46, 0], [38, 11], [16, 25], [-16, 19]], true, 5), '#b8683f', { i: 1.3 }); wash(14, 4, 18, 11, '#e0a050', .5); ink([[-58, 0], [44, 0]], 2, false, '#7a4632'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) ink([[-26 + i * 13, 0], [-14 + i * 13, s * (12 + (i === 2 || i === 3 ? 7 : 2))]], .9, false, '#7a4632'); },
  stone() { blob(0, 12, 42, 28, '#a9a6ac', { j: .2 }); const c = ['#a8e0e2', '#d6f3ee', '#84c4d2', '#c9b9ea']; [[[-20, 8], [-28, -22], [-15, -38], [-4, -20], [-6, 10]], [[-6, 12], [-4, -28], [9, -48], [20, -26], [16, 12]], [[16, 12], [21, -14], [32, -25], [36, -8], [30, 12]]].forEach((p, i) => { shape(p, c[i === 1 ? 0 : i], { i: 1.1 }); ink([p[2], [p[2][0] + 1, p[0][1] - 2]], .8); }); blob(-24, 24, 13, 9, '#c4bfc0', { i: .8 }); for (const [x, y, s] of [[32, -40, 9], [-34, -34, 7]]) shape([[x, y - s], [x + s * .22, y - s * .22], [x + s, y], [x + s * .22, y + s * .22], [x, y + s], [x - s * .22, y + s * .22], [x - s, y], [x - s * .22, y - s * .22]], '#fff6c8', { i: .6, t: 0, sh: 0 }); },
  shell() { scallop(0, 6, 42, '#f0b9a4', -.15); },
  marble() { marble(0, 0, 40, '#8fc9d2', '#e58a7a'); },
  relic() { shape(oval(0, -6, 32, 32, 0, 28), '#8fa88f', { i: 1.3 }); ink(oval(0, -6, 26, 26, 0, 24), 1, true); shape(oval(0, -6, 19, 19, 0, 22), '#c9d3bf', { i: .9 }); limb([[0, 25], [0, 46]], 10, 13, '#8a7a5c', { i: 1.2 }); tiny(3, -6, 1.25, '#7a8f7a'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; blob(cos(a) * 28, -6 + sin(a) * 28, 1.8, 1.8, '#d9b566', { i: .5, t: 0 }); } dabs(-20, 12, 8, 6, ['#b98f5c', '#a57d4a'], 22, 3, .6); } };

// ---------- 물속 생물: 100칸, 원점은 가운데 ----------
const Cr = {
  daphnia() { limb([[8, -26], [26, -42], [44, -40]], 5, 1.5, '#d9a67c', { i: .8, t: 0 }); limb([[4, -28], [10, -48], [26, -56]], 5, 1.5, '#d9a67c', { i: .8, t: 0 }); shape(curve([[10, -34], [-14, -28], [-30, -4], [-24, 22], [-4, 36], [-14, 54], [6, 38], [22, 16], [24, -10], [22, -28]], true, 5), '#f0c79c', { a: .85, i: 1.1 }); shape(curve([[2, -14], [-14, 0], [-12, 20], [2, 26], [10, 8]], true, 4), '#dc9468', { i: .5, a: .6 }); for (const [x, y] of [[-14, 6], [-8, 18], [-16, 18], [-4, 8]]) blob(x, y, 4.6, 4.6, '#b9c677', { i: .6, t: 0 }); blob(14, -22, 6, 6, '#3a2a34', { i: 0, t: 0, sh: 0 }); blob(12, -24, 1.8, 1.8, '#ffffff', { i: 0, t: 0, sh: 0, e: 0 }); for (const y of [2, 10, 18]) ink([[16, y - 4], [4, y]], .7); },
  strider() { soft(0, 26, 50, 8, '#4f8f9c', .5); for (const [x, y] of [[-46, 22], [46, 22], [-34, 6], [38, 6]]) { ink(oval(x, y, 9, 3), .8, true, '#4f8f9c'); } for (const p of [[[-8, 0], [-26, -26], [-46, 22]], [[8, 0], [28, -26], [46, 22]], [[-14, 2], [-28, -12], [-34, 6]], [[16, 0], [30, -10], [38, 6]], [[22, -2], [32, 0], [36, 10]]]) ink(p, 2, false, '#4a3830', 1); shape(curve([[-32, 0], [-14, -8], [14, -9], [30, -5], [30, 2], [12, 7], [-14, 6]], true, 5), '#80644e', { i: 1.1 }); ink([[-28, 0], [16, -2]], .8); blob(30, -4, 6, 5, '#6b5140'); blob(33, -6, 2.4, 2.4, '#2b1f1f', { i: 0, t: 0, sh: 0 }); },
  duckweed() { for (const [x, y] of [[-24, 0], [20, 6], [0, -14], [2, 18]]) ink(curve([[x, y], [x + 3, y + 16], [x - 2, y + 32]], false), .9, false, '#93a56b'); for (const [x, y, r, c] of [[-4, -20, 17, 0], [16, -16, 14, 1], [-34, -4, 18, 1], [-18, 6, 14, 0], [18, 6, 19, 0], [40, 0, 13, 1], [0, 18, 13, 1], [-42, 14, 10, 0]]) { blob(x, y, r, r * .62, GR[c], { j: .08 }); ink([[x - r * .6, y], [x + r * .5, y - 1]], .5); blob(x - r * .35, y - r * .22, r * .24, r * .1, '#e4efc0', { i: 0, t: 0, e: 0, sh: 0 }); } },
  tadpole() { for (const [x, y, s, c] of [[10, -14, 1, '#5b5148'], [-14, 24, .68, '#72655a'], [36, 28, .5, '#72655a']]) { g.save(); g.translate(x, y); g.scale(s, s); shape(curve([[-4, -8], [-26, -14], [-44, -6], [-60, -12], [-46, 6], [-28, 8], [-4, 10]], true, 5), pale(c, .35), { a: .8, i: .8 }); limb([[-2, 2], [-24, -2], [-52, -6]], 13, 2, c, { i: 0 }); blob(10, 0, 23, 18, c, { j: .05, i: 1.1 }); blob(18, -6, 5, 5, '#fff4d8', { i: .5, t: 0, sh: 0 }); blob(19, -6, 3, 3, '#221a1c', { i: 0, t: 0, sh: 0 }); ink([[27, 5], [32, 3]], 1); g.restore(); } },
  ricefish() { shape(curve([[-28, 0], [-52, -15], [-46, 2], [-51, 17]], true, 4), '#e8c98e', { a: .85 }); shape(curve([[-24, 8], [-20, 24], [2, 20], [6, 10]], true, 4), '#e8c98e', { a: .8, i: .8 }); shape(curve([[-24, -8], [-26, -20], [-12, -11]], true, 4), '#e8c98e', { a: .8, i: .8 }); shape(curve([[50, -5], [34, -14], [6, -13], [-30, -6], [-30, 5], [2, 13], [30, 11], [47, 3]], true, 6), '#f0b069', { i: 1.1 }); shape(curve([[40, 5], [18, 10], [-6, 11], [-24, 5], [6, 4]], true, 5), '#fbeccb', { i: 0, a: .8, sh: 0 }); ink([[-28, -1], [22, -3]], .8, false, '#a8703c'); blob(35, -4, 8, 8, '#cfe6ea', { i: 1, j: .03, t: 0, sh: 0 }); blob(36, -4, 4.6, 4.6, '#221a1c', { i: 0, t: 0, sh: 0 }); blob(34, -6, 1.7, 1.7, '#ffffff', { i: 0, t: 0, sh: 0, e: 0 }); leaf(18, 4, 15, 8, 2.7, '#f6d8a4', .7); },
  hornwort() { for (const [x, b, h] of [[-20, -14, 78], [16, 14, 94]]) { const at = t => [x + b * t * t, 50 - h * t]; ink(curve([at(0), at(.5), at(1)], false), 2, false, '#6f7f50', 1); for (let i = 1; i < 11; i++) { const [X, Y] = at(i / 10.4), r = 21 - i * 1.15; for (const a of [-3, -2.6, -2.15, -1, -.55, -.12]) ink(curve([[X, Y], [X + cos(a) * r * .6, Y + sin(a) * r * .3], [X + cos(a) * r, Y + sin(a) * r * .8 - 2]], false, 3), 1.7, false, GR[(i + (a > -1.5)) % 3], 1); } } },
  shrimp() { for (let i = 0; i < 5; i++) ink([[16 - i * 8, 10], [12 - i * 9, 26]], 1.3, false, '#b9705c', 1); ink(curve([[40, -12], [54, -30], [34, -50]], false), 1.1, false, '#b9705c', 1); ink(curve([[40, -8], [58, -12], [58, 12]], false), 1.1, false, '#b9705c', 1); shape(curve([[-38, 20], [-56, 22], [-50, 36], [-34, 32]], true, 4), '#ee9f86', { i: .9 }); shape(curve([[46, -10], [26, -21], [2, -22], [-24, -14], [-42, 8], [-42, 26], [-28, 26], [-20, 12], [2, 10], [24, 10], [38, 2]], true, 5), '#f4b7a0', { i: 1.1, a: .92 }); for (const p of [[[6, -21], [10, 9]], [[-8, -19], [-4, 9]], [[-22, -14], [-14, 9]], [[-34, -2], [-22, 13]], [[-42, 14], [-28, 21]]]) ink(p, .9, false, '#b9705c'); shape([[44, -12], [60, -20], [40, -18]], '#ee9f86', { i: .8 }); blob(35, -11, 4, 4, '#2b1f24', { i: 0, t: 0, sh: 0 }); },
  snail() { soft(0, 34, 46, 7, '#4a3040', .3); shape(curve([[-44, 34], [-30, 22], [10, 20], [30, 6], [46, 6], [50, 18], [42, 34]], true, 5), '#d8bd96', { i: 1.1 }); ink([[42, 8], [50, -10]], 1.6); ink([[36, 8], [38, -12]], 1.6); blob(50, -11, 2.6, 2.6, '#2b1f24', { i: 0, t: 0, sh: 0 }); blob(38, -13, 2.6, 2.6, '#2b1f24', { i: 0, t: 0, sh: 0 }); shape(curve([[-40, 16], [-36, -14], [-18, -34], [-6, -46], [8, -30], [24, -8], [22, 18], [-4, 30], [-28, 28]], true, 5), '#8f7a4e', { i: 1.2, sh: .45 }); ink(curve([[20, 12], [0, 20], [-20, 10], [-20, -10], [-4, -16], [8, -4], [0, 6], [-8, 0]], false), 1.3); ink(curve([[-34, -12], [-10, -26], [12, -20]], false), .9); ink(curve([[-20, -32], [-6, -36], [4, -34]], false), .8); },
  bloodworm() { for (const [x, y, s, c, f] of [[0, -20, 1, '#cf4f45', 1], [-8, 6, .9, '#dc6a55', -1], [6, 30, .8, '#c14340', 1]]) { const p = Array.from({ length: 9 }, (_, i) => [x + (i - 4) * 11 * s, y + sin(i * 1.15 * f) * 9 * s]), q = curve(p, false, 5); limb(p, 9 * s, 5 * s, c, { i: 1 }); for (let i = 5; i < q.length - 3; i += 5) ink([[q[i][0], q[i][1] - 3.4 * s], [q[i][0] + 1, q[i][1] + 3.4 * s]], .7, false, '#7f2430'); blob(...p[0], 6 * s, 5.4 * s, dark(c, .25), { i: .9 }); } },
  treefrog() { leaf(-56, 34, 116, 26, -.12, GR[1], 1); shape(curve([[-34, 18], [-46, 2], [-30, -8], [-12, 4], [-10, 20]], true, 5), '#7fae4c', { i: 1 }); shape(curve([[-32, 20], [-26, -6], [-4, -26], [16, -36], [36, -28], [42, -14], [28, 0], [16, 20]], true, 5), '#93c456', { i: 1.2 }); shape(curve([[40, -12], [26, -8], [18, 8], [20, 20], [30, 6]], true, 5), '#f3efcf', { i: 0, a: .9, sh: 0 }); blob(33, -5, 11, 9, '#f6f2d8', { i: .9 }); limb([[14, 6], [24, 14], [22, 24]], 9, 5, '#8abb50', { i: 1 }); limb([[-30, 16], [-20, 20], [-8, 24]], 8, 5, '#7fae4c', { i: 1 }); for (const [x, y] of [[20, 25], [27, 24], [-6, 25], [1, 24]]) blob(x, y, 3.4, 2.6, '#d8cf8a', { i: .7, t: 0 }); limb([[42, -20], [22, -20], [-4, -10]], 3.4, 1.4, '#5a4a38', { i: 0, t: 0 }); blob(24, -30, 8, 8, '#e3b84c', { i: 1, j: .04, t: 0 }); blob(25, -30, 5, 3, '#221a1c', { i: 0, t: 0, sh: 0 }); },
  dragonfly() { for (const [a, l, w] of [[-2.35, 50, 15], [-.95, 50, 15], [-2.85, 44, 15], [-.42, 44, 15]]) { leaf(0, -14, l, w, a, '#cfe6ea', .8, { a: .72, sh: .08 }); ink([[cos(a) * l * .8, -14 + sin(a) * l * .8], [cos(a) * l * .9, -14 + sin(a) * l * .9]], 2.4, false, '#6b5140', 1); } limb([[0, -8], [2, 18], [-2, 52]], 9, 6, '#d8613f', { i: 1.1 }); for (let y = 8; y < 50; y += 8) ink([[-3, y], [4, y]], .8); shape(curve(oval(0, -14, 9, 13)), '#c9643f', { i: 1.1 }); blob(-6, -31, 7, 7, '#8a3f33', { i: 1, j: .04 }); blob(6, -31, 7, 7, '#8a3f33', { i: 1, j: .04 }); blob(-8, -33, 1.8, 1.8, '#ffffff', { i: 0, t: 0, sh: 0, e: 0 }); blob(4, -33, 1.8, 1.8, '#ffffff', { i: 0, t: 0, sh: 0, e: 0 }); },
  firefly() { const G = (r, a) => { g.save(); g.globalAlpha = a; g.fillStyle = PX ? '#e6e277' : rad(-6, 26, r, '#f6f08a', 'rgba(240,232,120,.55)', 'rgba(240,232,120,0)'); g.beginPath(); g.arc(-6, 26, PX ? r * .62 : r, 0, TAU); g.fill(); g.restore(); }; G(38, 1); leaf(-2, -16, 46, 20, 2.75, '#d5dcc8', .7, { a: .75 }); leaf(2, -16, 46, 20, .4, '#d5dcc8', .7, { a: .75 }); for (const s of [-1, 1]) for (const y of [-14, -4, 4]) ink([[s * 8, y], [s * 20, y + 8]], 1.4, false, '#3f3436', 1); shape(curve([[-10, 8], [10, 8], [8, 28], [0, 38], [-9, 28]], true, 5), '#eee36a', { i: 1.1, sh: .1 }); ink([[-9, 17], [9, 17]], .8); ink([[-8, 26], [8, 26]], .8); shape(curve([[0, -22], [14, -16], [15, 4], [8, 18], [0, 12], [-8, 18], [-15, 4], [-14, -16]], true, 5), '#4c4346', { i: 1.1 }); ink([[0, -18], [0, 12]], .9, false, '#8c8078'); shape(curve(oval(0, -25, 13, 9)), '#e07a58', { i: 1.1 }); blob(0, -35, 7, 5, '#3f3436'); ink(curve([[-3, -38], [-8, -48], [-17, -52]], false), 1.2, false, '#3f3436', 1); ink(curve([[3, -38], [8, -48], [17, -52]], false), 1.2, false, '#3f3436', 1); } };

// ---------- 사람: 키 100칸, 원점은 발밑, 오른쪽을 본다 ----------
const SKIN = '#f6d3b3', FOLK = {
  hero: { h: 100, hair: '#7a5240', cut: 'bob', hat: 'straw', top: '#f4ead2', vest: '#7f9a6c', leg: '#8d7357', shoe: '#6b4c3a', pack: '#b5764f', scarf: '#d3695a' },
  granny: { h: 88, hair: '#e6e2dc', cut: 'bun', top: '#b99ac0', skirt: '#8c7a98', shawl: '#e6d3b0', shoe: '#6b5560', cane: 1, old: 1, stoop: 5 },
  bro: { h: 92, hair: '#5a3f38', cut: 'short', hat: 'cap', capc: '#d8a24e', top: '#e8d9b8', leg: '#5f7f97', shoe: '#5b4538', apron: '#c96f57' },
  sis: { h: 90, hair: '#8d5a40', cut: 'tails', top: '#f0d9a4', skirt: '#6f9490', shoe: '#7a4f3e', apron: '#f4ead2', ribbon: '#d3695a' },
  doctor: { h: 106, hair: '#8a8f98', cut: 'wild', top: '#8fb0b8', coat: '#f7f3e8', leg: '#6d6a78', shoe: '#4d4448', glasses: 1, book: '#4f7f8f' },
  boat: { h: 108, hair: '#6b6058', cut: 'short', hat: 'cone', top: '#6f8fa8', leg: '#a89070', shoe: '#7a5c44', beard: '#8a7d72', oar: 1, sash: '#d8a24e' },
  peddler: { h: 98, hair: '#4d3b3a', cut: 'bob', hat: 'wrap', capc: '#8a6aa0', top: '#d99a5c', leg: '#6f7f5c', shoe: '#5b4538', bundle: 1, scarf: '#5f9a94' },
  guest1: { h: 68, hair: '#b8743f', cut: 'tails', top: '#f3c1b4', skirt: '#e08f7e', shoe: '#a8564a', ribbon: '#7fa9c0', bucket: 1, kid: 1 },
  guest2: { h: 96, hair: '#d8d2c8', cut: 'short', hat: 'cap', capc: '#7d8a76', top: '#a88f70', leg: '#6b665c', shoe: '#4f423b', beard: '#eeeae2', old: 1, cane: 1, stoop: 3 },
  guest3: { h: 98, hair: '#3f3436', cut: 'long', top: '#f2efe2', skirt: '#7b9ac0', shoe: '#5f4a48', basket: 1, scarf: '#e6b566' },
  guest4: { h: 100, hair: '#a56a3c', cut: 'bob', hat: 'beret', capc: '#b9566a', top: '#e9e2d0', leg: '#5a5f78', shoe: '#4d3f3b', palette: 1, scarf: '#6f94b5' } };
function folk(id, st) {
  const f = FOLK[id], hd = f.kid ? 1.22 : 1, sw = sin(st), walk = st !== 0, bob = walk ? abs(cos(st)) * 1.6 : 0, z = f.stoop || 0, legs = !f.skirt;
  soft(0, 0, 21, 4, '#4a3040', .45);
  const foot = s => { const a = walk ? s * sw : s * .32, up = walk ? max(0, s * cos(st)) * 4.5 : 0, x = a * 11; if (legs) limb([[s * 3.4, -32 - bob], [s * 3 + a * 6.5 + (up ? 1.6 : 0), -16 - up * .5], [x, -4 - up]], 9.6, 7.4, s < 0 ? dark(f.leg, .16) : f.leg, { i: .9 }); else limb([[s * 3, -14], [x * .8, -4 - up]], 5, 4.4, SKIN, { i: .7 }); shape(curve([[x - 5, -7 - up], [x + 2, -7.5 - up], [x + 8.5, -2.6 - up], [x + 7, .2 - up], [x - 5, .2 - up]], true, 4), f.shoe, { i: .8, t: .4 }); };
  const arm = (s, hand) => { const a = walk ? -s * sw * .75 : 0, sx = s * 8.5 - 1 + z * .5, h = hand || [sx + s * 3 + a * 12, -33 - abs(a) * 3]; limb([[sx, -53], [(sx + h[0]) / 2 + s * 2.4, (-52 + h[1]) / 2 + 1], h], 7.6, 6, s < 0 ? dark(f.coat || f.top, .14) : f.coat || f.top, { i: .9, t: .6 }); blob(h[0], h[1] + 1, 3.3, 3.3, SKIN, { i: .8, t: 0 }); };
  g.save(); g.translate(0, 0); foot(-1); g.save(); g.translate(0, -bob);
  if (f.bundle) { blob(-17, -56, 17, 20, '#c9a06a'); blob(-15, -78, 12, 9, '#8fa88c'); ink([[-31, -56], [-4, -58]], 1.4, false, '#7d5a40'); ink([[-17, -75], [-17, -37]], 1.4, false, '#7d5a40'); limb([[-28, -84], [-4, -88]], 5, 5, '#b9566a', { i: .8 }); lampBall(-31, -38, 4.4, '#ffd58c', true); }
  if (f.pack) { shape(curve([[-20, -58], [-8, -60], [-6, -34], [-19, -33], [-22, -44]], true, 4), f.pack); box(-21, -47, 12, 9, dark(f.pack, .12), { i: .8 }); limb([[-20, -61], [-7, -62]], 6, 6, '#e6d3b0', { i: .8 }); }
  arm(-1, f.palette ? [-13, -41] : null); g.restore(); foot(1); g.translate(0, -bob);
  // 몸통
  if (f.skirt) shape(curve([[-8, -42], [9, -42], [15 + sw * 1.5, -13], [8, -10.5], [0, -12], [-8, -10.5], [-15 + sw * 1.5, -13]], true, 4), f.skirt);
  shape(curve([[-7 + z * .6, -58], [7 + z * .6, -58], [10.5, -46], [9.5, -30], [-9.5, -30], [-10.5, -46]], true, 4), f.top); if (f.vest) for (const p of [[[-8, -57], [-2, -56], [-2, -32], [-10, -32], [-10, -46]], [[8, -57], [5, -56], [4, -32], [10, -32], [10.5, -46]]]) shape(curve(p, true, 3), f.vest, { i: .8 });
  if (f.coat) for (const p of [[[-9, -58], [-1, -56], [-3, -36], [-4, -15], [-14, -16], [-11, -44]], [[9, -58], [5, -56], [5, -36], [6, -15], [14, -17], [11, -44]]]) shape(curve(p, true, 3), f.coat, { i: .9 }); if (f.apron) { shape(curve([[-4, -53], [7, -53], [10.5, -40], [11, -18], [-7, -18], [-7, -40]], true, 3), f.apron, { i: .9 }); box(-1, -33, 8, 7, pale(f.apron, .15), { i: .6, t: 0 }); }
  if (f.sash) box(-10.5, -36, 21, 5, f.sash, { i: .8 }); if (f.shawl) shape(curve([[-10, -59], [12, -59], [15, -45], [4, -37], [-13, -45]], true, 4), f.shawl);
  if (f.oar) { limb([[17, 0], [21, -104]], 3, 3, '#a47e5b', { i: .8 }); shape(curve([[17, -122], [24, -122], [25, -100], [18, -100]], true, 4), '#b98f68'); }
  if (f.cane) ink(curve([[17, 0], [18, -34], [15, -39], [11, -36]], false), 2.6, false, '#8a644a', 1);
  if (f.basket) { shape(curve([[8, -34], [26, -34], [23, -22], [11, -22]], true, 3), '#c79a5c'); flowers(9, -41, 16, 6, SEASON[0].fl, 7, 3); ink(curve([[9, -34], [17, -46], [25, -34]], false), 1.4, false, '#94704f'); }
  if (f.bucket) { const x = 14 - sw * 6; shape([[x - 7, -28], [x + 7, -28], [x + 5, -15], [x - 5, -15]], '#8fb6c4'); ink(curve([[x - 7, -28], [x, -36], [x + 7, -28]], false), 1); tiny(x + 2, -21, .42, '#d3695a'); }
  if (f.palette) { blob(-16, -40, 10, 7, '#dcbd90'); for (const [x, y, c] of [[-21, -42, '#d3695a'], [-16, -44, '#e6b566'], [-11, -42, '#6f94b5'], [-18, -37, '#86a066']]) blob(x, y, 1.8, 1.5, c, { i: 0, t: 0 }); }
  if (f.book) { g.save(); g.translate(13, -40); g.rotate(-.15); box(-7, -9, 14, 18, f.book); box(-4, -5, 8, 3, '#f0ddb0', { i: 0, t: 0 }); g.restore(); }
  arm(1, f.oar ? [18.5, -44] : f.cane ? [15, -37] : f.basket ? [14, -43] : f.bucket ? [14 - sw * 6, -36] : f.book ? [15, -35] : null);
  // 머리
  g.translate(1 + z, -74 + (f.kid ? -3 : 0) + z * .5); g.scale(hd, hd); const H = f.hair, hs = (p, c = H) => shape(curve(p, true, 5), c, { i: .9, t: .7 });
  if (f.cut === 'bun') { hs(oval(-13, -13, 7, 7, 0, 9)); hs([[-16, -8], [-8, -19], [8, -18], [10, 0], [-6, 13], [-15, 6]]); } else if (f.cut === 'bob') hs([[-16, -6], [-8, -18], [9, -17], [14, -4], [8, 11], [-6, 15], [-17, 11]]); else if (f.cut === 'long') hs([[-15, -8], [-7, -18], [9, -17], [13, -3], [4, 12], [-4, 32], [-17, 30], [-18, 8]]); else if (f.cut === 'tails') { hs([[-15, -6], [-8, -18], [8, -17], [12, -4], [-4, 12], [-14, 8]]); for (const [x, s] of [[-15, -1], [13, .5]]) { hs([[x, 1], [x + s * 7, 9], [x + s * 6, 22], [x + s * 1, 20], [x - s * 3, 8]]); blob(x + s, 2, 3.2, 2.6, f.ribbon, { i: .7, t: 0 }); } } else if (f.cut === 'wild') hs([[-17, 3], [-22, -5], [-16, -10], [-17, -19], [-6, -18], [0, -25], [6, -18], [15, -19], [13, -9], [17, -3], [6, 6], [-10, 10]]); else hs([[-15, 3], [-15, -9], [-6, -18], [8, -17], [14, -6], [6, 4], [-10, 9]]);
  shape(curve([[-10, -8], [0, -14], [11, -9], [13.5, 1], [10, 10], [2, 14], [-7, 11], [-11, 2]], true, 5), SKIN, { i: .9, t: .5, sh: .12 }); shape(curve(oval(-11, 2, 2.8, 3.8, 0, 9)), SKIN, { i: .8, t: 0 });
  g.save(); g.globalAlpha = .5; for (const x of [-2.5, 11]) { g.fillStyle = '#e88f7e'; g.beginPath(); g.ellipse(x, 6, 2.7, 1.8, 0, 0, TAU); g.fill(); } g.restore(); g.fillStyle = '#33262b'; if (f.old) for (const x of [1, 9.5]) ink(curve([[x - 2, 1.4], [x, 0], [x + 2, 1.4]], false), 1.3, false, '#33262b', 1); else for (const x of [1, 9.5]) { g.beginPath(); g.ellipse(x, 1, 1.5, 2.2, 0, 0, TAU); g.fill(); g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + .5, .1, .55, 0, TAU); g.fill(); g.restore(); }
  for (const x of [1, 9.5]) ink([[x - 2, -4], [x + 2, -4.4]], .9, false, f.old ? '#b5aca6' : dark(H, .3)); ink([[6.3, 3.4], [7.2, 5]], .8, false, '#b87a62'); if (!f.beard) ink(curve([[3.4, 8], [5.6, 9.3], [8, 8]], false), 1, false, '#9a5548', 1); else hs([[-6, 6], [4, 6.6], [12.5, 5], [10, 15], [4, id === 'guest2' ? 22 : 16], [-4, 14]], f.beard);
  if (f.glasses) for (const x of [1, 9.8]) ink(oval(x, 1.2, 4, 4, 0, 14), 1, true, '#5b4a40', 1);
  if (f.cut === 'wild') hs([[-12, -4], [-10, -16], [0, -13], [8, -17], [13, -8], [7, -8], [3, -5], [-4, -9]]); else if (f.cut === 'bun') hs([[-12, 0], [-11, -12], [0, -17], [10, -13], [12, -5], [4, -9], [-4, -6]]); else hs([[-13, 2], [-12, -11], [0, -17], [11, -12], [13.5, -3], [9, -7], [5, -4], [1, -8], [-4, -4], [-8, -6]]);
  if (f.hat === 'straw') { shape(curve([[-24, -7], [-8, -13], [12, -14], [25, -9], [12, -5], [-8, -4]], true, 5), '#e3c182', { i: 1 }); shape(curve([[-11, -10], [-9, -22], [2, -26], [12, -22], [13, -11], [2, -8]], true, 5), '#ecd098'); shape(curve([[-11, -11], [2, -8.6], [13, -12], [13, -15.5], [2, -12.5], [-11, -15]], true, 3), '#c4604f', { i: .7 }); } if (f.hat === 'cap') { shape(curve([[-15, -7], [-13, -18], [0, -22], [12, -18], [14, -8], [0, -10]], true, 5), f.capc); shape(curve([[4, -11], [14, -11], [22, -6], [12, -7]], true, 4), dark(f.capc, .12), { i: .9 }); } if (f.hat === 'cone') { shape(curve([[-27, -4], [-4, -20], [1, -25], [6, -20], [28, -5], [12, -4], [-10, -3]], true, 4), '#d9bd84'); for (const x of [-18, -8, 3, 12, 20]) ink([[1, -24], [x, -4]], .6); } if (f.hat === 'beret') { shape(curve([[-18, -10], [-12, -20], [4, -23], [15, -16], [13, -10], [-4, -10]], true, 5), f.capc); ink([[1, -22], [2, -26]], 1.8, false, f.capc, 1); } if (f.hat === 'wrap') { shape(curve([[-15, -4], [-14, -17], [0, -22], [12, -17], [14, -7], [0, -11]], true, 5), f.capc); shape(curve([[-13, -5], [-20, 3], [-17, 9], [-11, 0]], true, 4), f.capc, { i: .9 }); for (const [x, y] of [[-7, -14], [2, -17], [8, -13]]) blob(x, y, 1.5, 1.5, '#f3d27a', { i: 0, t: 0 }); }
  if (f.scarf) { g.scale(1 / hd, 1 / hd); shape(curve([[-9, 12], [2, 16], [11, 12], [10, 19], [0, 21], [-9, 18]], true, 4), f.scarf, { i: .9 }); limb([[-6, 17], [-11, 24], [-9, 30]], 5, 5, f.scarf, { i: .8 }); }
  g.restore();
}

// ---------- 픽셀 스타일: 같은 그림을 작게 그리고 색 수를 줄인다 ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pixelate(c, n, cut, sat = 1.3) {
  const w = c.width, h = c.height, x = c.getContext('2d'), im = x.getImageData(0, 0, w, h), d = im.data, N = w * h, m = new Map();
  for (let i = 0; i < N * 4; i += 4) { if (cut) { d[i + 3] = d[i + 3] > 105 ? 255 : 0; if (!d[i + 3]) continue; } const L = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; for (let k = 0; k < 3; k++) { let v = L + (d[i + k] - L) * sat; v = (v / 255); v = v + (v * v * (3 - 2 * v) - v) * .55; d[i + k] = max(0, min(255, v * 255 - 3)); } const q = d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4; m.set(q, (m.get(q) || 0) + 1); }
  // 자주 나오면서 서로 다른 색을 고르고, 가까운 색끼리 평균 낸다
  const cs = [...m].map(([q, k]) => [(q >> 8) * 17, (q >> 4 & 15) * 17, (q & 15) * 17, k]).sort((a, b) => b[3] - a[3]), far = new Float32Array(cs.length).fill(1e9), P = [cs[0] || [0, 0, 0, 1]]; const D = (a, b) => (a[0] - b[0]) ** 2 * .7 + (a[1] - b[1]) ** 2 * 1.2 + (a[2] - b[2]) ** 2 * .6;
  while (P.length < min(n, cs.length)) { let b = 0, s = -1; const l = P[P.length - 1]; cs.forEach((v, i) => { far[i] = min(far[i], D(v, l)); const k = far[i] * v[3] ** .55; if (k > s) { s = k; b = i; } }); P.push(cs[b]); }
  const near = v => { let b = 0, s = 1e9; for (let i = 0; i < P.length; i++) { const k = D(v, P[i]); if (k < s) { s = k; b = i; } } return b; };
  for (let r = 0; r < 3; r++) { const a = P.map(() => [0, 0, 0, 0]); for (const v of cs) { const t = a[near(v)]; for (let k = 0; k < 3; k++) t[k] += v[k] * v[3]; t[3] += v[3]; } a.forEach((t, i) => { if (t[3]) P[i] = [t[0] / t[3], t[1] / t[3], t[2] / t[3]]; }); }
  const lut = new Int16Array(32768).fill(-1), amp = cut ? 0 : 7;
  for (let y = 0, i = 0; y < h; y++) for (let X = 0; X < w; X++, i += 4) { if (cut && !d[i + 3]) continue; const o = (BAYER[(y & 3) * 4 + (X & 3)] / 15 - .5) * amp, v = [0, 1, 2].map(k => max(0, min(255, d[i + k] + o))), q = v[0] >> 3 << 10 | v[1] >> 3 << 5 | v[2] >> 3; if (lut[q] < 0) lut[q] = near(v); const p = P[lut[q]]; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; }
  // 조각 그림에는 한 칸짜리 어두운 테두리를 두른다
  if (cut) { const a = new Uint8Array(N); for (let i = 0; i < N; i++) a[i] = d[i * 4 + 3] ? 1 : 0; for (let y = 1; y < h - 1; y++) for (let X = 1; X < w - 1; X++) { const i = y * w + X; if (!a[i]) { const k = a[i - 1] ? i - 1 : a[i + 1] ? i + 1 : a[i - w] ? i - w : a[i + w] ? i + w : -1; if (k >= 0) { d[i * 4] = d[k * 4] * .22 + 26; d[i * 4 + 1] = d[k * 4 + 1] * .2 + 18; d[i * 4 + 2] = d[k * 4 + 2] * .22 + 30; d[i * 4 + 3] = 255; } } } }
  x.putImageData(im, 0, 0); return c;
}

// ---------- 밖에서 쓰는 함수 ----------
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, Math.round(w)); c.height = max(1, Math.round(h)); return c; };
const DRAW = { home, myroom: home, kitchen: home, village, adopt, goods, lab, plants: () => goods(), canal, field1: () => field(1), field2: () => field(2), field3: () => field(3), field4: () => field(4), field5: () => field(5), lotus: () => field(3), nipa: () => field(5), falls: () => field(2), ruins: () => field(4), wash: () => field(1), mill: () => field(2), farm: () => field(3), peat: () => field(4), reed: () => field(4), maple: () => field(3), spring: () => field(1), warm: () => field(2), forest: () => field(2), marsh: () => field(4), lake: () => field(3), 'village-map': village, 'village-square': village }, INSIDE = { home: 1, myroom: 1, kitchen: 1, adopt: 1, goods: 1, lab: 1, plants: 1 };
// 그리는 동안만 공통 값을 바꾸고 끝나면 되돌린다
function using(ctx, seed, o, f) { const old = [g, R, after, S, ph, se, vit, lan, PX, UNIT, wet]; wet = !!o.rain; g = ctx; R = rng(seed); after = null; ph = o.phase ?? 1; se = o.season ?? 0; vit = o.vitality ?? 1; lan = o.lanterns ?? 0; S = SEASON[se] || SEASON[se = 0]; PX = o.style === 'px'; UNIT = o.unit || 1; g.save(); try { f(); } finally { g.restore(); [g, R, after, S, ph, se, vit, lan, PX, UNIT, wet] = old; } }

// Google Flow 그림. 장면마다 flow/wc-이름.webp와 flow/px-이름.webp가 있고 구도가 같을 때만 여기에 적는다. 자리는 모두 화면에 대한 비율이다.
// spots 누를 자리, lamps 코드로 매다는 등, glows 밤에 빛날 곳 [x, y, 반지름, 색], views 창밖이 보이는 유리, panes 밤에 불이 켜질 창, moon 달 자리, extra 겹쳐 그릴 것
const FLOW = {
  home: { spots: { tank: [.295, .344, .635, .247], calendar: [0, .255, .1, .112], book: [.83, .21, .17, .195], door: [0, .4, .11, .33], desk: [0, .775, .4, .15], breed: [.41, .77, .25, .15], fry: [.68, .8, .32, .12] },
    lamps: [[.5, .165]], glows: [[.61, .47, 170, '#7fd0d0'], [.2, .8, 90, '#ffb65c']], views: [[.252, .252, .5, .091], [.252, .343, .042, .137]], // glass: 창의 유리 칸과 그 앞의 어항. 그림의 원래 크기(780 x 1688)로 적은 자리다
    glass: { cols: [[198, 284], [289, 378], [404, 492], [498, 582]], rows: [[426, 549], [554, 680], [684, 812]], tank: [228, 580], water: 632 } },
  adopt: { spots: { who: [.3, .33, .4, .24], counter: [0, .57, 1, .25] }, lamps: [[.5, .125]], glows: [[.07, .53, 60, '#8fe0e0'], [.93, .53, 60, '#8fe0e0']], views: [[.282, .163, .425, .17]], bloom: [[.29, .24, .39, .33], [.612, .288, .705, .33]] },
  goods: { spots: { who: [.3, .35, .4, .207], counter: [0, .557, 1, .23] }, lamps: [[.5, .115]], glows: [[.085, .42, 70, '#ffb65c'], [.925, .42, 70, '#ffb65c']], views: [[.325, .16, .35, .155]], bloom: [[.5, .16, .675, .225], [.325, .195, .425, .262], [.325, .29, .425, .315], [.58, .28, .675, .315]] },
  plants: { spots: { who: [.3, .44, .4, .246], counter: [0, .672, 1, .16] }, lamps: [[.5, .115]], glows: [[.06, .5, 60, '#8fe0e0'], [.94, .5, 60, '#8fe0e0']], views: [[0, .02, 1, .235], [.125, .255, .8, .055]] },
  lab: { spots: { who: [.32, .37, .36, .247], counter: [0, .617, 1, .24] }, lamps: [[.5, .15]] },
  myroom: { spots: {}, views: [[.18, .253, .228, .227]], when: () => typeof Core !== 'undefined' && Core.S && Core.S.annex && !!Core.S.annex.myroom },
  kitchen: { spots: {}, views: [[.177, .253, .275, .227]], when: () => typeof Core !== 'undefined' && Core.S && Core.S.annex && !!Core.S.annex.kitchen, glows: [[.87, .608, 90, '#ff9a4c']] },
  village: { ground: .752, spots: { home: [.025, .36, .135, .37], stand: [.16, .535, .083, .195], adopt: [.243, .325, .157, .405], goods: [.413, .365, .148, .37], plaza: [.563, .27, .127, .46], lab: [.693, .28, .13, .45], empty: [.825, .415, .105, .315], gate: [.932, .465, .068, .265] },
    glows: [[.0185, .503, 60], [.404, .503, 60], [.682, .525, 34], [.9615, .525, 60]], moon: [.62, .14], extra: villageExtra,
    panes: [[.0835, .438, .016, .05], [.051, .584, .0145, .054], [.1155, .584, .0145, .054], [.2685, .574, .055, .086], [.43, .565, .034, .1], [.475, .58, .0225, .08], [.507, .565, .038, .1], [.726, .422, .014, .037], [.7855, .418, .012, .036], [.784, .51, .017, .042], [.781, .617, .016, .047]] },
  canal: { spots: { mural: [.25, .4, .5, .1], water: [.1, .33, .8, .5] }, below: .3, glows: [[.265, .142, 26], [.85, .145, 26]], moon: [.5, .06], extra() {
    if (nightish() || lan >= 4) { glow(195, 372, 120, '#9fe8e0', .3); glow(140, 382, 50, '#d8fff0', .35); glow(250, 382, 50, '#d8fff0', .35); }
    for (let i = 0; i < lan; i++) { const x = 126 + i * 46, y = 452; lit(() => { g.save(); g.fillStyle = pale(SEASON_LAMP[i], .4); g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.restore(); }); glow(x, y, 34, SEASON_LAMP[i], .6); }
    if (lan >= 4) for (let i = 0; i < 24; i++) glow(rr(50, 340), rr(290, 710), rr(14, 36), pick(['#8ff5e6', '#a9dcff']), .5); } },
  field1: { spots: { who: [.32, .62, .36, .28], left: [.02, .5, .28, .18], right: [.6, .43, .38, .14] }, moon: [.7, .1] },
  field2: { spots: { who: [.36, .72, .34, .2], left: [.02, .62, .36, .15], right: [.76, .58, .24, .14] }, moon: [.3, .1] },
  field3: { spots: { who: [.38, .81, .36, .16], left: [0, .57, .19, .14], right: [.28, .64, .5, .15] }, moon: [.7, .1], pink: 1, bloom: [[0, .2, .48, .57]] },
  field4: { spots: { who: [.32, .68, .36, .24], left: [0, .6, .24, .18], right: [.62, .43, .38, .27] }, moon: [.3, .1] },
  field5: { spots: { who: [.38, .7, .38, .24], left: [0, .5, .32, .24], right: [.72, .43, .28, .22] }, moon: [.25, .12], glows: [[.685, .48, 80]] },
  // 지역마다 따로 그린 풍경. always는 그림 안의 때가 정해져 있어 낮과 밤을 덧칠하지 않는다. 이름 뒤에 2를 붙이면 좌우를 뒤집어 그린다
  forest: { spots: {}, moon: [.5, .06] }, marsh: { spots: {}, moon: [.3, .1] }, lake: { spots: {}, always: 1 },
  lotus: { spots: {}, moon: [.3, .08], pink: 1 }, nipa: { spots: {}, moon: [.6, .06] }, falls: { spots: {}, moon: [.2, .05] }, ruins: { spots: {}, moon: [.4, .07] },
  wash: { spots: {}, moon: [.7, .07] }, mill: { spots: {}, moon: [.2, .07] }, farm: { spots: {}, moon: [.7, .07] }, peat: { spots: {}, moon: [.5, .05] },
  // own: 이 철에 맞게 그린 그림이라 그 철에는 색을 바꾸지 않는다
  reed: { spots: {}, moon: [.3, .06], own: 2, when: () => Core.S && Core.S.day >= 29 }, maple: { spots: {}, moon: [.6, .06], own: 2, when: () => Core.S && Core.S.day >= 29 },
  spring: { spots: {}, moon: [.4, .05], own: 3, when: () => Core.S && Core.season() === 3 }, warm: { spots: {}, moon: [.3, .06], own: 3, when: () => Core.S && Core.season() === 3 },
  // 한눈에 보는 마을. 긴 화면은 map, 짧은 화면은 square. fill은 자르지 않고 그림 전체를 쓴다. when은 미리 받아 둘 화면
  'village-map': { spots: {}, fill: 1, when: () => innerHeight >= innerWidth * 1.72, glows: [[.3, .24, 34], [.82, .27, 40], [.2, .43, 40], [.9, .5, 34], [.52, .56, 44], [.22, .68, 40, '#8fe0e0'], [.65, .87, 34]] },
  'village-square': { spots: {}, fill: 1, when: () => innerHeight < innerWidth * 1.72, glows: [[.23, .25, 34], [.54, .24, 46], [.8, .28, 30], [.22, .54, 40], [.5, .56, 46], [.8, .54, 34], [.21, .82, 40, '#8fe0e0'], [.78, .81, 30]] } };
// 물이 언 겨울 그림이 따로 있는 곳. 모두 art/flow/{wc,px}-lands-ice.webp 한 장에 이 차례로 나란히(한 칸 780 x 1688) 있고, 겨울에 갈 때만 읽어 그 칸만 떼어 둔다
const ICED = ['wash', 'mill', 'lotus', 'forest', 'falls', 'ruins', 'lake'];
// 나중에 그린 언 그림 [파일, 칸]. {wc,px}-{파일}-ice.webp
const ICED2 = { farm: ['farm', 0], reed: ['farm', 1], maple: ['farm', 2], field1: ['field', 0], field2: ['field', 1], field3: ['field', 2], field4: ['field', 3], field5: ['field', 4] }, iced = n => ICED.includes(n) || !!ICED2[n];
// 한 파일에 나란히 있는 풍경 [파일, 칸]. 게임 링크의 파일 수를 아끼려고 두 장에 셋씩 담았다
const SIDE = { farm: ['farm', 0], reed: ['farm', 1], maple: ['farm', 2], peat: ['peat', 0], spring: ['peat', 1], warm: ['peat', 2] };
// 떼어 낸 칸은 그래픽 메모리가 아니라 보통 메모리에 둔다. 폰이 그래픽 연결을 끊으면 그래픽 메모리의 칸은 비워져 하늘빛만 남는다
const MEMO = { willReadFrequently: true }, blankTile = c => { const x = c.getContext('2d', MEMO); return [.2, .5, .8].every(k => !x.getImageData(c.width * k | 0, c.height * k | 0, 1, 1).data[3]); }, RETRY = {};
const sideTile = (i, name) => { const c = document.createElement('canvas'); c.width = 780; c.height = 1688; c.getContext('2d', MEMO).drawImage(i, SIDE[name][1] * 780, 0, 780, 1688, 0, 0, 780, 1688); return c; };
// PC의 넓은 그림은 세로로 쌓아 담았다 [파일, 칸]. 한 칸 1376 x 768
const WTILE = Object.fromEntries(Object.entries({ shops: ['goods', 'plants', 'adopt', 'lab'], fields: ['field1', 'field2', 'field3', 'field4', 'field5'], a: ['wash', 'lotus', 'mill', 'farm'], b: ['forest', 'ruins', 'nipa', 'falls'], c: ['reed', 'maple', 'lake', 'peat'], d: ['marsh', 'spring', 'warm'], ice: ICED.map(n => n + '-ice'), ice2: Object.keys(ICED2).map(n => n + '-ice') }).flatMap(([f, L]) => L.map((n, i) => [n, [f, i]])));
const wideCut = name => name.startsWith('wide-') && WTILE[name.slice(5)], wideTile = (i, t) => { const c = document.createElement('canvas'); c.width = 1376; c.height = 768; c.getContext('2d', MEMO).drawImage(i, 0, t[1] * 768, 1376, 768, 0, 0, 1376, 768); return c; };
const iceTile = (i, name) => { const c = document.createElement('canvas'); c.width = 780; c.height = 1688; c.getContext('2d', MEMO).drawImage(i, (ICED2[name.slice(0, -4)] ? ICED2[name.slice(0, -4)][1] : ICED.indexOf(name.slice(0, -4))) * 780, 0, 780, 1688, 0, 0, 780, 1688); return c; };
// 그림이 오는 중이면 코드 그림을 대신 보이지 않고 비워 두었다가, 도착하면 부드럽게 나타낸다. 끝내 못 받은 그림(BAD)만 코드 그림이 나온다
const BAD = {}, LATE = new Set();
// 한 번 그려 두는 그림판. draw가 아직 안 온 그림을 만나면(api.miss가 늘면) 도착한 뒤 스스로 다시 그린다
function late(c, draw) {
  const x = c.getContext('2d'); let first = true;
  const go = () => { const n = api.miss; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.save(); try { draw(x); } finally { x.restore(); } c.later = api.miss !== n; if (c.later) LATE.add(go); else { LATE.delete(go); if (!first) fadeIn(c); } first = false; };
  go(); return c;
}
const fadeIn = c => { if (c.isConnected && c.animate) c.animate([{ opacity: 0 }, { opacity: 1 }], 220); };
const arrive = () => { for (const f of [...LATE]) f(); };
const IMG = {}, WAIT = {}, BASE = (document.currentScript?.src || '').replace(/[^/]*$/, '');
// 원래 파일 대신 쓰는 고친 그림
const FIXED = { 'px-village': 'px-village-day' };   // 노란 낮 하늘을 푸르게 바꾼 것
// 누를 자리와 발밑 높이를 지금 그리는 그림에 맞춘다. 그림이 없으면 코드 그림의 값으로 되돌린다
let CODE;
function fit(name, art) { CODE ||= JSON.parse(JSON.stringify([SPOTS, GROUND])); Object.assign(SPOTS[name], CODE[0][name], art && FLOW[name].spots); if (GROUND[name]) GROUND[name] = art && FLOW[name].ground || CODE[1][name]; }
// 그림 한 장 읽기. 이미 읽는 중이면 그것을 기다리고, 실패했으면 다음에 다시 시도한다
const fetchArt = (style, name) => { const key = style + '-' + name; return WAIT[key] ||= new Promise(ok => { const i = new Image(); const ice = name.endsWith('-ice'), cut = wideCut(name); i.onload = () => { IMG[key] = cut || ice || SIDE[name] ? { cut: () => cut ? wideTile(i, cut) : ice ? iceTile(i, name) : sideTile(i, name), raw: i } : i; delete BAD[key]; ok(true); arrive(); if (api.onart) api.onart(name, style); }; i.onerror = () => { delete WAIT[key]; const again = BAD[key]; BAD[key] = 1; ok(false); arrive(); if (!again && api.onart) api.onart(name, style); }; i.src = `${BASE}flow/${cut ? style + '-wide-' + cut[0] : ice ? style + '-' + (ICED2[name.slice(0, -4)] || ['lands'])[0] + '-ice' : SIDE[name] ? style + '-' + SIDE[name][0] : FIXED[key] || key}.webp`; }); };
// 지금 그릴 그림. 여러 칸짜리는 이때 떼어 내고 마지막에 쓴 두 칸만 들고 있는다(한 칸이 약 5MB). 메모리가 모자라 빈칸으로 떼어졌으면 조금 뒤 다시 한다
const TILES = new Map();
// 곧 그릴 그림을 미리 받아 풀어 둔다. 안 하면 처음 그리는 순간에 큰 파일을 푸느라 화면이 멈춘다
const soak = (name, o) => { const st = o.style === 'px' ? 'px' : 'wc', key = `${st}-${o.season === 3 && iced(name) && !BAD[`${st}-${name}-ice`] ? name + '-ice' : name}`; if (!TILES.has(key)) fetchArt(st, key.slice(3)).then(() => { const im = IMG[key]; return im && (im.raw || im).decode(); }).catch(() => {}); };
function ready(key) {
  const im = IMG[key]; if (!im || !im.cut) return im; let c = TILES.get(key); TILES.delete(key);
  if (!c) { c = im.cut(); if (blankTile(c) && (RETRY[key] = (RETRY[key] || 0) + 1) < 4) setTimeout(() => { TILES.delete(key); arrive(); if (api.onart) api.onart(key.slice(3), key.slice(0, 2)); }, 400 * RETRY[key]); else RETRY[key] = 0; }
  TILES.set(key, c); if (TILES.size > 2) TILES.delete(TILES.keys().next().value); return c;
}
// load(스타일, 지금 장면)은 그 한 장이 준비되면 끝나고, 나머지는 집과 마을부터 뒤에서 읽는다. 장면을 안 적으면 집이다. 값 없이 부르면 모두 기다린다
let turn = 0;
async function load(style, now = 'home') {
  const mine = ++turn;
  const names = Object.keys(FLOW).sort((a, b) => (b === 'home') - (a === 'home') || b.startsWith('village') - a.startsWith('village'));
  if (!style) { await Promise.all(names.flatMap(n => [fetchArt('wc', n), fetchArt('px', n)])); for (const n of names) fit(n, IMG['wc-' + n] && IMG['px-' + n]); return; }
  if (!FLOW[now]) now = 'home'; await Promise.all([fetchArt(style, now), Fit.wide && FLOW['wide-' + now] && fetchArt(style, 'wide-' + now)]); fit(now, IMG[style + '-' + now]);
  (async () => { for (const n of names) { if (turn !== mine) return; if (!FLOW[n].when || FLOW[n].when()) await fetchArt(style, n); } })();   // 그사이 스타일이 바뀌면 그만 읽는다
}

// 봄 그림의 풀과 나뭇잎(초록)을 골라 다른 계절 색으로 바꾼다. 최근에 쓴 세 장만 기억한다
const RAMP = { 1: ['#24452f', '#5f9446', '#bcd688'], 2: ['#5c3a24', '#c98a3a', '#f3d68c'], 22: ['#5a2a24', '#c8602f', '#f2b765'], 3: ['#5b7080', '#c2d1d9', '#fcfdfc'] };
const seasoned = new Map();
function recolor(im, key, name, own, band) {   // band: [위, 아래] 이 높이만 칠한다. 조금만 보이는 작은 칸에 쓰고 기억하지 않는다
  if (!se || key.endsWith('-ice') || (FLOW[name] || {}).own === se || se === 3 && /^(wide-)?(nipa|marsh|peat)$/.test(name)) return im;   /* 따뜻한 남쪽은 겨울에도 얼지 않아 서리 빛을 입히지 않는다 */ const id = key + se; if (seasoned.has(id)) return seasoned.get(id);
  const f = own || FLOW[name], w = im.width, h = im.height, c = canvas(w, h), x = c.getContext('2d', { willReadFrequently: true }), all = !INSIDE[name], bloom = f.bloom || [], areas = f.views && f.glass ? [...f.views, ...behindTank(f.glass)] : f.views || (all ? [[0, 0, 1, f.below || 1]] : []); x.drawImage(im, 0, 0);
  const snow = se === 3 && /^(home|myroom|kitchen|goods|adopt|plants)$/.test(name);   // 겨울 창밖: 옅은 나뭇잎까지 희게, 지붕과 벽에도 눈빛
  const lut = k => { const [a, b, d] = RAMP[k].map(hex); return Array.from({ length: 256 }, (_, i) => { const t = i / 127.5; return [0, 1, 2].map(n => t < 1 ? a[n] + (b[n] - a[n]) * t : b[n] + (d[n] - b[n]) * (t - 1)); }); }, A = lut(se), B = se === 2 ? lut(22) : A, st = (v, a, b) => { v = (v - a) / (b - a); return v < 0 ? 0 : v > 1 ? 1 : v; };
  try { for (const [ax, ay, aw, ah, thin = 1] of areas) { const X0 = Math.round(ax * w), top = Math.round(ay * h), Y0 = band ? max(top, band[0] * h | 0) : top, W1 = Math.round(aw * w), H1 = (band ? min(top + Math.round(ah * h), Math.ceil(band[1] * h)) : top + Math.round(ah * h)) - Y0; if (H1 < 1) continue; const m = x.getImageData(X0, Y0, W1, H1), d = m.data;
    // dim: 어두운 곳은 그림 파일이 색을 네모난 칸으로 뭉쳐 적어서 초록 잎이 칸마다 남거나 나무줄기가 칸마다 물들었다. 가을에는 잎을 넉넉히, 줄기를 까다롭게 고르고 어두운 잎은 어두운 채로 물들인다
    for (let y = 0, i = 0; y < H1; y++) { const v = (y + Y0) / h, path = se === 3 && all && !f.below && (name === 'village' ? v > .725 && v < .8 : v > .4);
      for (let u = 0; u < W1; u++, i += 4) { const r = d[i], G = d[i + 1], b = d[i + 2], M = max(r, G, b), n = min(r, G, b), D = M - n; if (D < 12) continue;
        const hue = 60 * (M === r ? (G - b) / D : M === G ? 2 + (b - r) / D : 4 + (r - G) / D), s = D / M; const dim = all && se === 2 ? 1 - st(M, 60, 135) : 0; let k = st(hue, 46 + 14 * dim, 62 + 16 * dim) * (1 - st(hue, 140 + 30 * dim, 165 + 40 * dim)) * (snow ? st(s, .08, .17) : st(s, .1 + .08 * dim, .26 + .1 * dim)); if (snow && hue > 5 && hue < 62) k = max(k, st(r * .3 + G * .59 + b * .11, 95, 165) * st(s, .1, .2) * .62);
        if ((f.pink || !all) && (hue < 8 || hue > 320) && n > 95) k = max(k, st(s, .08, .2)); if ((hue < 25 || hue > 300) && n > 140 && bloom.some(([a, b, c, e]) => (u + X0) / w > a && (u + X0) / w < c && v > b && v < e)) k = max(k, st(s, .03, .08)); if (path && hue > 18 && hue < 50) k = max(k, st(r * .3 + G * .59 + b * .11, 120, 175) * .75 * (name === 'village' ? 1 : st(v, .4, .52))); if (k <= 0) continue;
        const L = min(255, r * .3 + G * .59 + b * .11 + (se === 3 ? 42 : 0)) | 0, q = se === 2 ? .5 + .5 * sin((u + X0) / w * 9 + sin(v * 13) * 2) : 0, p = A[L], o = B[L]; k *= thin * (se === 1 && hue > 40 && hue < 170 ? .6 : .92);
        const mixed = z => p[z] + (o[z] - p[z]) * q, low = dim ? 1 - (1 - st(L, 30, 105)) * (1 - min(1, (L + 6) / (mixed(0) * .3 + mixed(1) * .59 + mixed(2) * .11))) : 1;
        for (let z = 0; z < 3; z++) d[i + z] += (mixed(z) * low - d[i + z]) * k; } }
    x.putImageData(m, X0, Y0); } } catch (e) { return im; }   // 파일을 바로 연 경우처럼 그림을 읽을 수 없으면 색조만 바꾼다
  if (band) return c; if (seasoned.size > 2) seasoned.delete(seasoned.keys().next().value); seasoned.set(id, c); return c;
}
// 그림 위에 겹치는 조각. 픽셀 스타일에서는 작게 그려 픽셀로 바꾼다
function overlay(W, o, f) {
  if (!PX) return f(); const c = canvas(W / 1.5, HH / 1.5), x = c.getContext('2d', { willReadFrequently: true }), A = after; x.scale(c.width / W, c.height / HH);
  using(x, 7, { ...o, unit: 1 }, () => { after = A; f(); after = null; }); pixelate(c, 48, true, 1.15); g.save(); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, W, HH); g.restore();
}
// 창밖의 저녁과 밤 빛. 유리 칸만 물들이고 창틀은 둔다. 어항은 창 앞에 있으므로 어항 너머의 칸은 옅게, 물속은 더 옅게 비친다
function behindTank({ cols, rows, tank: [left, rim] }) { return cols.flatMap(([l, r]) => rows.filter(([, b]) => b > rim).map(([t, b]) => { const x = max(l, left + 12), y = max(t, rim + 8); return [x / 780, y / 1688, (r - x) / 780, (b - y) / 1688, .8]; })); }
// 비 오는 날 유리에 흐르는 빗줄기. 어항 앞쪽에는 그리지 않는다
function windowRain({ cols, rows, tank: [left, rim] }, W) {
  const kx = W / 780, ky = HH / 1688; g.save(); g.beginPath();
  for (const [l, r] of cols) for (const [t, b] of rows) { if (t < rim) g.rect(l * kx, t * ky, (r - l) * kx, (min(b, rim) - t) * ky); if (l < left && b > rim) g.rect(l * kx, max(t, rim) * ky, (min(r, left) - l) * kx, (b - max(t, rim)) * ky); }
  g.clip(); g.strokeStyle = PX ? 'rgba(226,240,248,.8)' : 'rgba(244,250,253,.75)'; g.lineWidth = max(1, (PX ? 3 : 2.2) * kx); g.beginPath(); const x0 = cols[0][0], x1 = cols.at(-1)[1], y0 = rows[0][0], y1 = rows.at(-1)[1];
  for (let i = 0; i < 90; i++) { const x = x0 + (i * 71.3 % (x1 - x0)), y = y0 + (i * 137.5 % (y1 - y0)); g.moveTo(x * kx, y * ky); g.lineTo((x - (PX ? 0 : 5)) * kx, (y + 20 + i % 3 * 7) * ky); } g.stroke(); g.restore();
}
function windowLight({ cols, rows, tank: [left, rim], water }, out, W) {
  const kx = W / 780, ky = HH / 1688, y0 = rows[0][0], y1 = rows.at(-1)[1], night = ph === 3, soft = PX ? 1 : 4;
  const part = (l, t, r, b, a) => { if (r <= l || b <= t) return; g.globalAlpha = a / soft; for (let i = 0; i < soft; i++) g.fillRect((l + i) * kx, (t + i) * ky, (r - l - i * 2) * kx, (b - t - i * 2) * ky); };
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(0, y0 * ky, 0, y1 * ky, ...out);
  for (const [l, r] of cols) for (const [t, b] of rows) {
    part(l, t, r, min(b, rim), 1); part(l, max(t, rim), min(r, left), b, 1);
    const x = max(l, left + 12); part(x, max(t, rim + 8), r, min(b, water), night ? .8 : .6); part(x, max(t, water), r, b, night ? .6 : .32);
  }
  g.restore();
}
function flowArt(src, key, name, W, o) {
  const f = FLOW[name], im = recolor(src, key, name, null, o.band), k = max(W / im.width, HH / im.height), ox = (W - im.width * k) / 2, oy = (HH - im.height * k) / 2, put = () => f.fill ? g.drawImage(im, 0, 0, W, HH) : g.drawImage(im, ox, oy, im.width * k, im.height * k);
  put(); const tint = [null, null, '#fff3e4', '#eef2f9'][se]; if (tint && f.own !== se) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, W, HH); g.restore(); }
  // 저녁 하늘: 푸른 하늘 위쪽을 노을빛으로 덮는다
  if (ph === 2 && !INSIDE[name] && !f.fill) { const y = HH * (f.below ? .16 : .36); g.save(); g.fillStyle = lin(0, 0, 0, y, 'rgba(240,150,128,.68)', 'rgba(250,178,120,.5)', 'rgba(255,205,140,0)'); g.fillRect(0, 0, W, y); g.restore(); }
  const out = [null, null, ['#ffc48c', '#f0a58c'], ['#56659f', '#6473a8']][ph] || (wet ? ['#b3c2cd', '#c8d2d3'] : null); if (out) for (const [x, y, w, h] of f.glass ? [] : f.views || []) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(0, y * HH, 0, (y + h) * HH, ...out); g.fillRect(x * W, y * HH, w * W, h * HH); g.restore(); }
  if (out && f.glass) windowLight(f.glass, out, W); if (wet && f.glass) windowRain(f.glass, W);
  if (f.moon && ph === 3) { const [mx, my] = [f.moon[0] * W, f.moon[1] * HH]; glow(mx, my, 100, '#9fb0ea', .4); lit(() => { const Q = rng(77); g.save(); g.fillStyle = '#fff6d8'; for (let i = 0; i < W / 6; i++) { g.globalAlpha = .25 + Q() * .6; g.beginPath(); g.arc(Q() * W, Q() * HH * (name === 'canal' ? .05 : .2), .5 + Q(), 0, TAU); g.fill(); } g.globalAlpha = .95; g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(mx, my, name === 'canal' ? 12 : 19, 0, TAU); g.fill(); g.restore(); }); }
  // 불 켜진 창: 어둡게 하기 전 그림을 그 자리에 다시 놓고 노란빛을 더한다
  if (nightish()) for (const [x, y, w, h] of f.panes || []) { lit(() => { g.save(); g.beginPath(); g.rect(x * W, y * HH, w * W, h * HH); g.clip(); g.globalAlpha = ph === 3 ? .85 : .5; put(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = ph === 3 ? .62 : .42; g.fillStyle = '#d99a3c'; g.fillRect(x * W, y * HH, w * W, h * HH); g.restore(); }); glow((x + w / 2) * W, (y + h / 2) * HH, max(w * W, h * HH) * 1.7, '#ffb65c', ph === 3 ? .4 : .22); }
  for (const [x, y] of f.lamps || []) { lit(() => { g.save(); g.translate(x * W, y * HH); sprite(g, 'l:' + nightish(), 100, o, [-20, -34, 40, 52], () => { after = []; ink([[0, -32], [0, -12]], 1.2); lampBall(0, 0, 11); }); g.restore(); }); if (nightish()) glow(x * W, y * HH, ph === 3 ? 130 : 90, '#ffc16a', ph === 3 ? .4 : .25); }
  if (nightish()) for (const [x, y, r, c = '#ffc16a'] of f.glows || []) { glow(x * W, y * HH, r, c, ph === 3 ? .45 : .22); if (r < 70 && all1(name)) glow(x * W, y * HH, 9, '#fff0b8', .9); }
  if (f.extra) overlay(W, o, f.extra);
}
const all1 = name => !INSIDE[name];
// PC의 넓은 그림(wide.js). vw는 높이를 844로 볼 때의 너비라서 등불 빛이 옆으로 퍼지지 않는다. 달과 등불은 가운데 세로 그림의 자리를 옮겨 적는다
for (const [n, o] of Object.entries({ home: {}, myroom: {}, kitchen: {}, goods: {}, plants: {}, adopt: {}, lab: {}, village: { fill: 1 }, ...Object.fromEntries(Object.keys(WTILE).filter(k => FLOW[k] && !INSIDE[k]).map(k => [k, 0])) })) { const k = 'wide-' + n, a = FLOW[n], X = x => (511 + 354 * x) / 1376, t = o || Object.fromEntries(['always', 'own', 'pink'].filter(q => a[q]).map(q => [q, a[q]])); if (!o) { if (a.moon) t.moon = [X(a.moon[0]), a.moon[1]]; if (a.glows) t.glows = a.glows.map(([x, ...r]) => [X(x), ...r]); if (a.bloom) t.bloom = [[0, .05, .55, .6]]; } FLOW[k] = { spots: {}, vw: HH * 1376 / 768, when: () => Fit.wide && (!a.when || n === 'village' || a.when()), ...t }; if (INSIDE[n]) INSIDE[k] = 1; DRAW[k] = () => {}; }
FLOW['wide-village'].glows = [[.145, .24, 34], [.46, .22, 46], [.822, .3, 32], [.235, .54, 40], [.5, .58, 46], [.755, .56, 34], [.34, .81, 40, '#8fe0e0'], [.675, .87, 30]];
// 마을 그림에 활기, 계절 등불, 눈을 더한다. 좌표는 그림을 1000 x 844로 본 것
function villageExtra() {
  const X = v => v / 1000 * VW, base = 652;
  if (se === 3) for (const [p, h] of [[[[27, 447], [58, 372], [87, 303]], 9], [[[87, 303], [112, 316], [138, 327]], 13], [[[137, 304], [150, 302], [161, 304]], 6], [[[163, 453], [198, 451], [235, 453]], 9], [[[232, 402], [263, 336], [294, 276]], 9], [[[298, 276], [337, 341], [376, 408]], 9], [[[334, 292], [343, 291], [353, 293]], 6], [[[429, 309], [487, 313], [546, 311]], 16], [[[696, 408], [711, 346], [727, 289]], 8], [[[727, 289], [763, 298], [799, 300]], 13], [[[812, 351], [860, 355], [908, 354]], 15], [[[415, 423], [487, 424], [559, 423]], 6]]) snow(p.map(([a, b]) => [X(a), b]), h);
  if (vit >= 2) { garland(X(20), 398, X(163), 448, 26, 9, 4.4); garland(X(404), 398, X(561), 398, 26, 9, 4.4); garland(X(561), 398, X(697), 402, 40, 8, 4.4); for (const x of [225, 393, 412, 668]) potted(X(x), 622, .85); }
  if (vit >= 3) { const x = X(630); const arch = (k, y) => curve([[x - k, y], [x - k, 708 - k * .1], [x - k * .6, 716 - k], [x, 710 - k], [x + k * .6, 716 - k], [x + k, 708 - k * .1], [x + k, y]], true, 4); shape(arch(34, 744), '#b7ad9c', { i: 1.1 }); shape(arch(26, 744), '#4b5a60', { sh: 0 }); shape([[x - 25, 716], [x + 25, 716], [x + 27, 748], [x - 27, 748]], '#a9d3d6', { i: 0, sh: .1 }); for (let i = 0; i < 7; i++) stroke([[x - 21 + i * 7, 718 + rr(0, 6)], [x - 22 + i * 7.4, 746]], rr(1.4, 2.6), '#f1faf8', .75); for (let i = 0; i < 9; i++) blob(x - 32 + i * 8, 749 + rr(-2, 3), rr(5, 9), 3, '#f4fbf7', { i: 0, t: 0, e: .4, sh: 0 }); potted(X(655), 622, .9); potted(X(577), 624, .9); if (se < 3) for (const a of [250, 345, 460, 540, 720]) { clump(X(a), 684, 25, 9, S.bush, { s: 3 }); flowers(X(a) - 22, 676, 46, 14, S.fl, 9, 3); } }
  if (vit >= 4) { pane(X(843), 486, X(872) - X(843), 72, { c: '#8a6446' }); awning(X(836), 460, X(871) - X(836), 24, '#cf8b94', '#faf0da'); potted(X(884), 612, .8); potted(X(921), 612, .8); }
  if (vit >= 5) { flags(X(150), 306, X(236), 392, 20, 10); flags(X(376), 400, X(430), 312, 12, 7); flags(X(560), 330, X(712), 340, 26, 16); boat(X(330), 806, .95, '#a3614f'); lampBall(X(330) + 46, 770, 5.5); }
  [150, 389, 566, 684].forEach((a, i) => { const x = X(a), y = 548, on = i < lan, c = SEASON_LAMP[i]; box(x - 3, y, 6, base - y, '#7a6252', { i: .9 }); box(x - 9, base - 8, 18, 9, '#a09689', { i: .9 }); box(x - 11, y - 1, 22, 5, '#7a6252', { i: .8 }); lampBall(x, y - 16, 14, on ? c : '#cfc8ba', on); if (on) { glow(x, y - 16, ph >= 2 ? 84 : 40, c, .25); lit(() => { for (let k = 0; k < 9; k++) { g.save(); g.globalAlpha = (ph >= 2 ? .5 : .3) * (1 - k / 9); g.fillStyle = c; g.beginPath(); g.ellipse(x + sin(k * 2.3 + a) * 5, 756 + k * 9, 15 - k, 1.8, 0, 0, TAU); g.fill(); g.restore(); } }); } });
  if (lan >= 4) for (let i = 0; i < 34; i++) glow(R() * VW, rr(760, 830), rr(16, 42), pick(['#7ff0e6', '#9fd8ff']), .5);
}

function paint(ctx, name, w, h, o = {}) {
  const same = name.slice(0, -1); if (name.endsWith('2') && FLOW[same]) { ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1); paint(ctx, same, w, h, o); return ctx.restore(); }
  if (FLOW[name]?.always) o = { ...o, phase: 1 };
  const px = o.style === 'px', W = FLOW[name]?.vw || (name === 'village' ? VW : HW), st = px ? 'px' : 'wc', art = o.season === 3 && iced(name.replace('wide-', '')) && !BAD[`${st}-${name}-ice`] ? name + '-ice' : name, key = st + '-' + art, im = ready(key); if (!im && !BAD[key]) { fetchArt(st, art); api.miss++; fit(name, true); ctx.save(); ctx.fillStyle = INSIDE[name] ? '#e9dcc4' : px ? '#cfe0cf' : '#e9ecd9'; ctx.fillRect(0, 0, w, h); ctx.restore(); return; } fit(name, im);
  const all = c => using(c, hash(name), o, () => { after = [];
    if (im) flowArt(im, key, name, W, o); else DRAW[name]();
    grade(W, HH, INSIDE[name]); if (!px && !im) paper(W, HH); });
  if (px && !im) { const c = canvas(W / 2, HH / 2), x = c.getContext('2d', { willReadFrequently: true }); x.scale(c.width / W, c.height / HH); all(x); pixelate(c, name === 'village' ? 72 : 60); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, w, h); ctx.restore(); }
  else { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); ctx.scale(w / W, h / HH); all(ctx); ctx.restore(); }
}

// 조각 그림은 한 번 그려 두고 다시 쓴다
const cache = new Map();
function sprite(ctx, key, size, o, [bx, by, bw, bh], f) {
  const m = ctx.getTransform(), px = o.style === 'px', q = px ? 1 / (o.px || max(1, min(2, size / 40))) : max(.5, min(4, Math.ceil(hypot(m.a, m.b) * 4) / 4)), k = size / 100, id = key + '|' + size.toFixed(1) + '|' + q + (px ? 'p' : '');
  let c = cache.get(id); if (!c) { c = canvas(bw * k * q + 2, bh * k * q + 2); const x = c.getContext('2d', px ? { willReadFrequently: true } : undefined); x.setTransform(k * q, 0, 0, k * q, 1 - bx * k * q, 1 - by * k * q); using(x, hash(key.split('@')[0]), { style: o.style, unit: min(3, .62 / (k * q)) }, f); if (px) pixelate(c, 22, true); if (cache.size > 400) cache.delete(cache.keys().next().value); } else cache.delete(id); cache.set(id, c);
  ctx.save(); if (px) ctx.imageSmoothingEnabled = false; ctx.drawImage(c, bx * k - 1 / q, by * k - 1 / q, c.width / q, c.height / q); ctx.restore();
}
const decor = (ctx, id, size, o = {}) => sprite(ctx, 'd:' + id, size, o, [-68, -128, 136, 142], Dc[id]);
const item = (ctx, id, size, o = {}) => sprite(ctx, 'i:' + id, size, o, [-62, -62, 124, 124], It[id]);
const critter = (ctx, id, size, o = {}) => sprite(ctx, 'c:' + id, size, o, [-62, -62, 124, 124], Cr[id]);
function person(ctx, id, size, o = {}) {
  const st = o.step || 0, n = st ? (Math.round(st / TAU * 12) % 12 + 12) % 12 : -1, k = FOLK[id].h / 100;
  ctx.save(); if (o.face === -1) ctx.scale(-1, 1); sprite(ctx, 'p:' + id + '@' + n, size * k, o, [-50, -130, 100, 138], () => folk(id, n < 0 ? 0 : (n + .02) / 12 * TAU)); ctx.restore();
}

// 누를 자리 [왼쪽, 위, 너비, 높이], 화면에 대한 비율. 두 스타일이 같다
const SPOTS = {
  home: { tank: [.215, .31, .723, .259], breed: [.415, .765, .272, .15], fry: [.718, .775, .262, .14], book: [.805, .092, .185, .197], desk: [.01, .725, .4, .185], calendar: [.03, .147, .17, .113], door: [0, .4, .175, .315] }, myroom: { tank: [.255, .417, .43, .165] }, kitchen: { tank: [.25, .383, .43, .165] },
  village: { home: [.0345, .43, .124, .312], stand: [.161, .588, .08, .154], adopt: [.2615, .41, .1345, .332], goods: [.4245, .455, .1245, .287], plaza: [.565, .56, .14, .205], lab: [.7255, .405, .1145, .337], empty: [.85, .475, .074, .267], gate: [.932, .53, .066, .24], plants: [1.3, .5, 0, .2] },
  plants: { who: [.3, .33, .4, .26], counter: [.02, .585, .96, .255] }, adopt: { who: [.36, .33, .28, .26], counter: [.02, .585, .96, .255] }, goods: { who: [.34, .33, .32, .26], counter: [.02, .585, .96, .255] }, lab: { who: [.36, .37, .28, .22], counter: [.02, .585, .96, .255] },
  field1: { who: [.31, .6, .3, .26], left: [.1, .42, .25, .15], right: [.6, .42, .25, .15] }, field2: { who: [.3, .72, .3, .2], left: [.02, .58, .28, .16], right: [.62, .58, .34, .16] }, field3: { who: [.3, .8, .3, .16], left: [.12, .74, .22, .12], right: [.42, .56, .4, .2] }, field4: { who: [.36, .74, .3, .2], left: [.05, .58, .25, .14], right: [.62, .48, .32, .16] }, field5: { who: [.27, .66, .3, .24], left: [.05, .44, .34, .2], right: [.68, .44, .3, .18] },
  canal: { mural: [.17, .34, .66, .34], water: [.14, .22, .72, .68] }, forest: {}, marsh: {}, lake: {}, lotus: {}, nipa: {}, falls: {}, ruins: {}, wash: {}, mill: {}, farm: {}, peat: {}, reed: {}, maple: {}, spring: {}, warm: {}, 'village-map': {}, 'village-square': {} };
for (const k in FLOW) SPOTS[k] ||= {};

// 사람 발밑이 놓일 높이. 그림이 바뀌면 함께 바뀐다
const GROUND = { village: .764 };

/* 쓰는 법
   Scenes.paint(ctx, 'home', w, h, { phase, season, vitality, lanterns, style })   움직이지 않는 배경. 한 번 그려 두고 쓴다
   Scenes.decor(ctx, 'fern', 크기, { style })     원점은 바닥 가운데. 크기 100이면 너비와 높이가 100쯤
   Scenes.item(ctx, 'straw', 크기, { style })     원점은 가운데
   Scenes.person(ctx, 'hero', 키, { step, face, style })   원점은 발밑. 키는 주인공 기준이고 아이는 더 작게 나온다
   style은 'wc' 수채화(기본), 'px' 픽셀
   Scenes.load(style, 장면)   Flow 그림 읽기. 아직 오지 않은 장면은 코드 그림이 나온다
   Scenes.onart = (장면, 스타일) => {}   그림이 하나 도착할 때마다 불린다. 지금 보이는 장면이면 paint를 다시 부른다
   SPOTS와 GROUND는 paint를 부를 때 그 그림에 맞게 바뀌므로, paint 뒤에 읽는다 */
// 마을 말고 다른 지도 그림도 같은 계절 빛깔로. 봄이면 그대로 돌려준다
// name을 주면 그 장면의 창밖만, 없으면 그림 전체를 그 계절 색으로
const inSeason = (im, key, season, name, own) => { const o = se; se = season; try { return name ? recolor(im, key, name, own) : recolor(im, key, 'across', { below: 1 }); } finally { se = o; } };
const api = { miss: 0, inSeason, late, arrive, soak, soft: fadeIn, iced: n => iced(n) || iced(n.replace(/2$/, '')), paint, decor, item, critter, person, load, SPOTS, GROUND, FLOW, SCENES: Object.keys(DRAW), DECOR: Object.keys(Dc), ITEMS: Object.keys(It), PEOPLE: Object.keys(FOLK), WIDE: { village: 2.4 } };
return api;
})();
