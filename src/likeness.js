// 사진 닮은꼴. 사진에서 베타를 읽고, 게임 그림으로 그려 견주면서 가장 닮은 유전자를 찾는다. 모두 이 기기 안에서 한다
//   Likeness.read(img, eye, base)     눈과 꼬리가 시작되는 곳을 맞춰 게임 그림과 같은 틀에 놓고, 배경에서 베타를 뗀다
//   Likeness.find(photo, onstep)      닮은 차례로 [{ g, pt, seed, d }]. onstep(얼마나, 지금까지의 넷, 방금 다듬은 것)
const Likeness = (() => {
  // 틀: 게임 그림의 자리(500이 몸 가운데)를 .15배로. 머리는 오른쪽
  const W = 132, H = 87, K = .15, TOP = 15, FRAME = { l: 0, r: 880, up: 290, dn: 290, same: 1 }, EYE = [102.6, 44.1], BASE = [44.6, 41.4], N = W * H;
  const POLY = [[140, 192], [175, 184], [240, 168], [340, 168], [385, 180], [430, 200], [468, 220], [486, 238], [468, 254], [430, 278], [405, 287], [320, 289], [260, 273], [200, 266], [150, 248], [140, 220]].map(([x, y]) => [(120 + x * 1.2667) * K, y * 1.2667 * K]);
  const inside = (x, y) => { let c = false; for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) { const [a, b] = POLY[i], [d, e] = POLY[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
  // 자리: 1 머리, 2 몸 앞, 3 몸 뒤 / 4 등지느러미 쪽, 5 꼬리 쪽, 6 배지느러미와 뒷지느러미 쪽
  const HEADX = 91, MIDX = 68, ZONE = new Uint8Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ZONE[y * W + x] = inside(x + .5, y + .5) ? x > HEADX ? 1 : x > MIDX ? 2 : 3 : x < 45 - Math.abs(y - 41) * .12 ? 5 : y < 40 ? 4 : 6;
  const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; lin[i] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }
  const cb = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + .1379;
  function lab(d, i) { const r = lin[d[i]], g = lin[d[i + 1]], b = lin[d[i + 2]], x = cb((.4124 * r + .3576 * g + .1805 * b) / .9505), y = cb(.2126 * r + .7152 * g + .0722 * b), z = cb((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // 사진을 틀에 놓는다. 머리가 왼쪽이면 좌우를 바꾼다
  // mirror: 좌우를 바꿀지(-1) 말지(1). 없으면 사진 그대로에서 머리가 어느 쪽인지로 정한다
  function place(img, eye, base, k = 1, mirror = 0) {
    let src = img, s = 1; const len = Math.hypot(eye[0] - base[0], eye[1] - base[1]), to = Math.hypot(EYE[0] - BASE[0], EYE[1] - BASE[1]) * k;
    while (len * s > to * 2) { const n = canvas(Math.max(1, src.width >> 1), Math.max(1, src.height >> 1)); n.getContext('2d').drawImage(src, 0, 0, n.width, n.height); src = n; s /= 2; }   // 반씩 줄여야 잔무늬가 깨지지 않는다
    const m = mirror || (eye[0] < base[0] ? -1 : 1), a = Math.atan2(EYE[1] - BASE[1], EYE[0] - BASE[0]) - Math.atan2(eye[1] - base[1], (eye[0] - base[0]) * m), z = to / (len * s), c = canvas(W * k, H * k), g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.translate(BASE[0] * k, BASE[1] * k); g.rotate(a); g.scale(z * m, z); g.translate(-base[0] * s, -base[1] * s); g.drawImage(src, 0, 0); return c;
  }
  const labs = d => { const L = new Float32Array(N * 3), a = new Float32Array(N); for (let i = 0; i < N; i++) { const q = lab(d, i * 4); L[i * 3] = q[0]; L[i * 3 + 1] = q[1]; L[i * 3 + 2] = q[2]; a[i] = d[i * 4 + 3] / 255; } return { L, a }; };
  // 색 무리 여럿으로 나누기. 씨앗을 쓰지 않고 멀리 떨어진 것부터 고른다
  function groups(L, idx, k) {
    const C = [], step = Math.max(1, idx.length / 700 | 0), P = idx.filter((_, i) => i % step === 0); if (!P.length) return []; const d2 = (i, c) => (L[i * 3] - c[0]) ** 2 * .5 + (L[i * 3 + 1] - c[1]) ** 2 + (L[i * 3 + 2] - c[2]) ** 2;
    const at = i => [L[i * 3], L[i * 3 + 1], L[i * 3 + 2]]; C.push(at(P[P.length >> 1])); while (C.length < k) { let b = 0, w = -1; const D = P.map(i => Math.min(...C.map(c => d2(i, c)))), o = [...D].sort((x, y) => x - y)[D.length * .95 | 0]; D.forEach((v, i) => { if (v <= o && v > w) { w = v; b = P[i]; } }); C.push(at(b)); }
    let who; for (let t = 0; t < 7; t++) { const S = C.map(() => [0, 0, 0, 0]); who = P.map(i => { let b = 0, w = 1e9; C.forEach((c, j) => { const v = d2(i, c); if (v < w) { w = v; b = j; } }); const s = S[b]; s[0] += L[i * 3]; s[1] += L[i * 3 + 1]; s[2] += L[i * 3 + 2]; s[3]++; return b; }); S.forEach((s, j) => { if (s[3]) C[j] = [s[0] / s[3], s[1] / s[3], s[2] / s[3], s[3] / P.length]; }); }
    return C.map((c, j) => { let v = 0, n = 0; P.forEach((i, t) => { if (who[t] === j) { v += d2(i, c); n++; } }); return { c, w: n / P.length, v: Math.max(30, n ? v / n / 2.5 : 30) }; }).filter(x => x.w > .01);
  }
  const like = (L, i, G) => { let s = 1e-9; for (const q of G) { const c = q.c, d = (L[i * 3] - c[0]) ** 2 * .5 + (L[i * 3 + 1] - c[1]) ** 2 + (L[i * 3 + 2] - c[2]) ** 2; s += q.w * Math.exp(-d / (2 * q.v)) / q.v ** 1.5; } return s; };
  // 베타가 있을 만한 자리: 짧은 꼬리와 긴 꼬리, 접은 것과 편 것을 겹쳐 본다
  // 꼬리 여섯 가지의 모양(접은 것, 편 것). 목록에 넣어 둔 것을 쓰고, 재는 도구에서만 그린다
  const TAILS6 = ['plakat', 'hmpk', 'veil', 'delta', 'half', 'crown'], OUTS = [], drawn = n => { const f = plain(), t = TAILS6[n >> 1]; f.g.tail = [t, t]; return shot(f, n % 2 ? .8 : .1).a.map(v => v > .4 ? 1 : 0); };
  function outline(n) { if (OUTS[n]) return OUTS[n]; if (typeof LIKESHELF === 'undefined' || !LIKESHELF[2]) return OUTS[n] = drawn(n); const b = atob(LIKESHELF[2]), o = new Float32Array(N), at = n * N; for (let i = 0; i < N; i++) o[i] = b.charCodeAt(at + i >> 3) >> (at + i & 7) & 1; return OUTS[n] = o; }
  let prior = null;
  function hope() {
    if (prior) return prior; prior = new Float32Array(N); let w = 0; for (const [t, k, flare] of [['plakat', 2, 0], ['hmpk', 2, 1], ['veil', 1, 0], ['half', 1, 1], ['hmpk', 1, 0]]) { const a = outline(TAILS6.indexOf(t) * 2 + flare); w += k; for (let i = 0; i < N; i++) prior[i] += a[i] * k; } for (let i = 0; i < N; i++) prior[i] /= w;
    for (let t = 0; t < 3; t++) prior = blur1(prior, 2); return prior;
  }
  function blur1(a, r) { const t = new Float32Array(N), o = new Float32Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) if (x + k >= 0 && x + k < W) { s += a[y * W + x + k]; n++; } t[y * W + x] = s / n; } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let k = -r; k <= r; k++) if (y + k >= 0 && y + k < H) { s += t[(y + k) * W + x]; n++; } o[y * W + x] = s / n; } return o; }
  function read(img, eye, base, mirror) {
    const c = place(img, eye, base, 1, mirror), { L, a } = labs(c.getContext('2d').getImageData(0, 0, W, H).data), P = hope(); let m = new Float32Array(N), core = [], out = [];
    for (let i = 0; i < N; i++) { const z = ZONE[i] < 4; m[i] = a[i] < .5 ? 0 : z ? .97 : Math.min(.75, P[i]); if (a[i] < .5) continue; if (z) core.push(i); else if (P[i] < .06) out.push(i); }
    for (let t = 0; t < 6; t++) {
      const fg = [], bg = []; for (let i = 0; i < N; i++) { if (a[i] < .5) continue; if (m[i] > .62) fg.push(i); else if (m[i] < .3) bg.push(i); }
      const F = groups(L, fg, 7), B = groups(L, bg.length > 50 ? bg : out, 8), u = new Float32Array(N);
      for (let i = 0; i < N; i++) { if (a[i] < .5) continue; const p = ZONE[i] < 4 ? .93 : Math.max(.02, Math.min(.72, P[i] * .9 + .02)); u[i] = Math.log(like(L, i, F) / like(L, i, B)) * .8 + Math.log(p / (1 - p)); }
      let q = u.map(v => 1 / (1 + Math.exp(-v)));
      for (let r = 0; r < 8; r++) { const n = new Float32Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (a[i] < .5) continue; let s = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X, e = Math.abs(L[i * 3] - L[j * 3]) + Math.abs(L[i * 3 + 1] - L[j * 3 + 1]) + Math.abs(L[i * 3 + 2] - L[j * 3 + 2]); s += (q[j] * 2 - 1) * (.25 + 1.5 * Math.exp(-e / 12)); } n[i] = 1 / (1 + Math.exp(-(u[i] + s))); } q = n; }
      m = q;
    }
    // 몸과 이어진 것만 남긴다
    const on = new Uint8Array(N), Q = []; for (let i = 0; i < N; i++) if (ZONE[i] < 4 && m[i] > .5) { on[i] = 1; Q.push(i); } while (Q.length) { const i = Q.pop(), x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !on[j] && m[j] > .5 && a[j] > .5) { on[j] = 1; Q.push(j); } }
    for (let i = 0; i < N; i++) m[i] = on[i] ? ZONE[i] < 4 ? 1 : m[i] : 0;
    return { c, L: light(c, m), m };
  }
  const plain = () => { const f = Core.dress(Genes.random(Math.random, 'm'), {}); for (const k of Genes.KEYS) f.g[k] = [Genes.plain(k), Genes.plain(k)]; f.g.si = ['s', 's']; f.tint = .4; f.fin = .5; f.seed = 50; f.ear = f.bulk = .5; f.id = 'like'; return f; };
  const shot = (f, flare = .5) => { let s; try { PaintedBetta.oneSide = 1; s = View.snap(f, W, H, { flare, gill: 0, zoom: FRAME, part: {} }); } finally { PaintedBetta.oneSide = 0; } let c = s; if (s.width !== W || s.height !== H) { c = canvas(W, H); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, W, H); } return labs(c.getContext('2d').getImageData(0, 0, W, H).data); };
  // ---------- 견주기 ----------
  const DIRS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, .7, .7], [0, .7, -.7], [.6, .6, -.5]], Q = 8, FAIR = [.62, 1, 1];   // 밝기는 사진마다 달라 조금 덜 본다
  const spread = (V, idx) => { const out = new Float32Array(DIRS.length * Q), n = idx.length, t = new Float32Array(n); DIRS.forEach((d, k) => { for (let i = 0; i < n; i++) { const j = idx[i] * 3; t[i] = V[j] * d[0] * FAIR[0] + V[j + 1] * d[1] + V[j + 2] * d[2]; } t.sort(); for (let q = 0; q < Q; q++) out[k * Q + q] = t[Math.min(n - 1, (q + .5) / Q * n | 0)]; }); return out; };
  const apart = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
  const CELL = 8, CW = Math.ceil(W / CELL), CH = Math.ceil(H / CELL);
  // 사람이 부르는 빛깔로 나누기: 섞인 평균색이 아니라 "살빛 반, 검정 셋"처럼 견준다
  const KIND = ['black', 'gray', 'white', 'flesh', 'red', 'orange', 'yellow', 'brown', 'blue', 'teal', 'ice', 'violet'], KN = KIND.length;
  function kind(l, a, b) {
    const c = Math.hypot(a, b), h = (Math.atan2(b, a) * 57.296 + 360) % 360; if (l < 18 || l < 26 && c < 22 || l < 38 && c < 17 || l < 46 && c > 9 && c < l * .6 && (h > 295 || h < 14)) return 0; if (c < 9) return l > 66 ? 2 : l > 34 ? 1 : 0;
    if (h > 312 || h < 38) return l > 60 && c < 42 || l > 48 && c < 34 || l > 50 && c < 43 && (h > 330 || h < 8) ? 3 : h > 312 && h < 345 ? l > 45 && c < 40 ? 3 : 11 : 4; if (h < 66) return l > 62 && c < 50 || l > 50 && c < 32 ? 3 : l < 44 || c < 24 ? 7 : 5; if (h < 110) return c < 24 ? l > 66 ? 2 : l > 45 ? 1 : 7 : l > 60 ? 6 : 7;
    if (h < 235) return l > 72 && c < 26 ? 10 : c < 13 ? 1 : 9; if (h < 296) return c > 27 ? 8 : l > 60 ? 10 : c < 14 ? 1 : 8; return l > 72 ? 10 : 11;
  }
  const NEAR = {}; for (const [a, b, d] of [['flesh', 'white', .4], ['flesh', 'orange', .65], ['flesh', 'red', .9], ['red', 'orange', .45], ['orange', 'yellow', .45], ['red', 'brown', .5], ['orange', 'brown', .5], ['black', 'brown', .55], ['black', 'gray', .4], ['gray', 'white', .5], ['gray', 'ice', .4], ['white', 'ice', .35], ['blue', 'ice', .5], ['blue', 'teal', .6], ['teal', 'ice', .45], ['blue', 'violet', .4], ['ice', 'violet', .5], ['flesh', 'violet', .85], ['red', 'violet', .6], ['black', 'blue', .7], ['yellow', 'flesh', .6], ['yellow', 'white', .7], ['gray', 'brown', .5], ['gray', 'teal', .6], ['gray', 'violet', .5], ['gray', 'blue', .6], ['black', 'teal', .8]]) { const i = KIND.indexOf(a), j = KIND.indexOf(b); (NEAR[d] = NEAR[d] || []).push([i, j], [j, i]); }
  const RUNG = Object.keys(NEAR).map(Number).sort((a, b) => a - b);
  function move(p, q) { const a = [...p], b = [...q]; let s = 0, left = 0; for (let i = 0; i < KN; i++) { const m = Math.min(a[i], b[i]); a[i] -= m; b[i] -= m; } for (const d of RUNG) for (const [i, j] of NEAR[d]) { const m = Math.min(a[i], b[j]); if (m > 0) { a[i] -= m; b[j] -= m; s += m * d; } } for (const v of a) left += v; return s + left; }   // 빛깔을 옮기는 품. 0이면 같고 1이면 아주 다르다
  // 사진에 없는 진한 색(빨강, 주황, 노랑, 파랑, 청록, 보라)이 몸에 끼면 눈에 확 띄므로 따로 벌점을 준다. 비슷한 색이 있으면 봐준다
  const VIVID = ['red', 'orange', 'yellow', 'blue', 'teal', 'violet'].map(n => { const i = KIND.indexOf(n); return [i, RUNG.filter(d => d < .56).flatMap(d => NEAR[d].filter(x => x[0] === i).map(x => x[1]))]; }), ODD = 9;
  const odd = (p, r, scale = 1) => { let s = 0; for (const [i, by] of VIVID) { let have = p[i]; for (const j of by) have += p[j] * .6; s += Math.max(0, (r[i] - have) / scale - .05); } return s * ODD; };
  const kinds = (V, idx) => { const o = new Float32Array(KN); for (const i of idx) o[kind(V[i * 3], V[i * 3 + 1], V[i * 3 + 2])] += 1 / idx.length; return o; };
  // 자리마다 색이 퍼진 모양, 흐리게 본 색(큰 얼룩인가 잔무늬인가), 칸마다의 색
  // 짙은 색끼리는 얼마나 진한지보다 무슨 빛깔인지를 본다. 사진은 물과 조명 때문에 게임 그림보다 탁하다
  const calm = L => { const o = new Float32Array(L.length); for (let i = 0; i < L.length; i += 3) { const c = Math.hypot(L[i + 1], L[i + 2]), k = c > .5 ? 45 * (1 - Math.exp(-c / 38)) / c : 1.18; o[i] = L[i]; o[i + 1] = L[i + 1] * k; o[i + 2] = L[i + 2] * k; } return o; };
  // 어두운 사진은 베타의 가장 밝은 곳이 밝아지도록 조금 밝힌다
  function light(c, m) { const d = c.getContext('2d').getImageData(0, 0, W, H).data, Y = []; for (let i = 0; i < N; i++) if (m[i] > .5) Y.push(.2126 * lin[d[i * 4]] + .7152 * lin[d[i * 4 + 1]] + .0722 * lin[d[i * 4 + 2]]); Y.sort((a, b) => a - b); const k = Math.min(1.7, Math.max(1, .7 / (Y[Y.length * .96 | 0] || .7))); if (k > 1) for (let i = 0; i < N * 4; i++) if (i % 4 < 3) { const v = Math.min(1, lin[d[i]] * k); d[i] = 255 * (v <= .0031 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055); } return labs(d).L; }
  function sum(L, m, all = true) {
    const raw = L; L = calm(L);
    const Z = [[], [], [], [], [], [], []], seen = i => m[i] > .5; for (let i = 0; i < N; i++) if (seen(i) && ZONE[i]) Z[ZONE[i]].push(i);
    const lim = (A, n) => A.length > n ? A.filter((_, i) => i * n % A.length < n) : A, o = { n: Z.map(z => z.length), z: [], k: [], soft: [], cell: new Float32Array(CW * CH * 4) };
    for (let k = 1; k < (all ? 7 : 4); k++) if (Z[k].length > 25) { o.z[k] = spread(L, lim(Z[k], 220)); o.k[k] = kinds(raw, Z[k]); }
    const S = new Float32Array(N * 3), R = new Float32Array(N * 3); for (const k of [2, 3]) for (const i of Z[k]) { const x = i % W, y = i / W | 0; let a = 0, b = 0, c = 0, n = 0, d = 0, e = 0, g = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const j = (y + v) * W + x + u; if (seen(j) && (ZONE[j] === 2 || ZONE[j] === 3)) { a += L[j * 3]; b += L[j * 3 + 1]; c += L[j * 3 + 2]; d += raw[j * 3]; e += raw[j * 3 + 1]; g += raw[j * 3 + 2]; n++; } } R[i * 3] = d / n; R[i * 3 + 1] = e / n; R[i * 3 + 2] = g / n; S[i * 3] = a / n; S[i * 3 + 1] = b / n; S[i * 3 + 2] = c / n; }
    const body = [...Z[2], ...Z[3]]; if (body.length > 25) { o.soft = spread(S, lim(body, 220)); o.k[0] = kinds(R, body); }
    for (let i = 0; i < N; i++) if (seen(i) && (all || ZONE[i] < 4)) { const j = ((i / W | 0) / CELL | 0) * CW + (i % W / CELL | 0); for (let k = 0; k < 3; k++) o.cell[j * 4 + k] += L[i * 3 + k]; o.cell[j * 4 + 3]++; } return o;
  }
  const HUED = [.36, 15], MISS = 11, BLOT = .22, span = (V, at = 0) => V[at + Q - 1] - V[at];   // 안 보이는 지느러미의 벌점, 얼룩의 크기와 세기를 보는 무게
  function gap(p, r, part) {                                          // part: body, fins, 없으면 모두
    let s = 0, w = 0; const add = (v, k) => { s += v * k; w += k; };
    for (let k = 1; k < 7; k++) { if (part === 'body' && k > 3 || part === 'fins' && k < 4 || !p.z[k]) continue; if (!r.z[k]) { if (k > 3) add(MISS, .9 * Math.min(1, p.n[k] / 250)); continue; } add(apart(p.z[k], r.z[k]) * HUED[0] + move(p.k[k], r.k[k]) * HUED[1], k < 4 ? [0, .6, 1.4, 1.4][k] : .9 * Math.min(1, p.n[k] / 250)); }
    if (part !== 'fins' && p.soft.length && r.soft.length) add(apart(p.soft, r.soft) * HUED[0] + move(p.k[0], r.k[0]) * HUED[1], 1.4);
    let c = 0, n = 0; for (let j = 0; j < CW * CH; j++) { const a = p.cell[j * 4 + 3], b = r.cell[j * 4 + 3]; if (a < 14 || b < 14) continue; const y = j / CW | 0, x = j % CW, z = ZONE[Math.min(H - 1, y * CELL + 4) * W + Math.min(W - 1, x * CELL + 4)] < 4; if (part === 'body' && !z || part === 'fins' && z) continue; c += (Math.abs(p.cell[j * 4] / a - r.cell[j * 4] / b) * .62 + Math.abs(p.cell[j * 4 + 1] / a - r.cell[j * 4 + 1] / b) + Math.abs(p.cell[j * 4 + 2] / a - r.cell[j * 4 + 2] / b)) / 3; n++; } if (n) add(c / n * .6, 1.2);
    return s / w + (part !== 'fins' && p.soft.length && r.soft.length ? odd(p.k[0], r.k[0]) + Math.abs(span(p.soft) - span(r.soft)) * BLOT : 0);
  }
  const outlineGap = (m, a) => { let x = 0, o = 0; for (let i = 0; i < N; i++) { if (ZONE[i] < 5 && ZONE[i] !== 5) continue; const p = m[i] > .5, q = a[i] > .4; x += p && q; o += p || q; } return 1 - x / Math.max(1, o); };

  // ---------- 찾기 ----------
  // 드물거나 눈으로 가리기 어려운 특징은 뚜렷하게 더 닮을 때만 고른다
  const COST = { tone: .7, met: .8, face: .5, scale: .8, body: 1.2 }, PATCOST = { solid: 0, marble: 1.3, koi: 1.1, star: 1, dragon: 1.1, samurai: 1.4, tancho: 1.2, native: 2, grizzle: 2.7 }, FINCOST = { solid: 0, edge: .6, fly: .5, tint: .7, ray: .6, patch: .6, dalm: .7, flag: .9, clear: .7, stail: .6, low: .7, bars: .9 };
  const dup = f => ({ ...f, g: { ...f.g }, pt: { ...f.pt, v: [...f.pt.v], col: [...f.pt.col] } }), set = (f, o) => { const n = dup(f); for (const [k, v] of Object.entries(o)) n.g[k] = Array.isArray(v) ? v : [v, v]; return n; };
  const SI = [['s', 's'], ['S', 's'], ['S', 'S']], BL = [['b', 'b'], ['B', 'b'], ['B', 'B']];
  const make = o => { const f = plain(); f.g.tail = ['hmpk', 'hmpk']; for (const k of ['pat', 'pig', 'tone', 'finc', 'finp']) if (o[k]) f.g[k] = [o[k], o[k]]; f.g.si = SI[o.si || 0]; f.g.bl = BL[o.bl ?? 1]; f.pt = { ...Genes.pattern(o.seed || 5), col: o.col || [-1, -1, -1] }; if (o.fs) f.seed = o.fs; return f; };
  // 미리 그려 재어 둔 목록(likeshelf.js)의 차례. 재는 도구와 게임이 이 함수를 함께 쓴다. 바꾸면 다시 잰다: 인수인계/닮은꼴도구
  function shelf() {
    const B = [], F = [], pig = ['red', 'black', 'orange', 'yellow', 'clear', 'choco', 'violet', 'melano'], S = n => Array.from({ length: n }, (_, i) => 1 + i * 7919);
    for (const p of pig) for (const tone of ['n', 'milk', 'pale', 'deep']) for (const [si, bl] of [[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]]) B.push({ pat: 'solid', pig: p, tone, si, bl });
    const koi = []; for (const a of [0, 1]) for (const c of [-1, 2]) { for (const b of [-1, 1, 2]) koi.push(['clear', [a, b, c]]); koi.push(['red', [a, -1, c]]); koi.push(['orange', [a, -1, c]]); } for (const b of [-1, 0]) for (const c of [-1, 2]) koi.push(['yellow', [-1, b, c]]); koi.push(['choco', [0, -1, -1]], ['choco', [1, -1, -1]]);
    koi.push(['clear', [14, 2, -1]], ['clear', [14, 2, -1]], ['clear', [14, -1, -1]], ['clear', [14, 1, -1]]);   // 살구빛 바탕
    koi.forEach(([p, col], n) => { for (const seed of S(12)) B.push({ pat: 'koi', pig: p, col, seed: n && koi[n - 1][1].join() === col.join() && koi[n - 1][0] === p ? seed + 500009 : seed }); });
    for (const p of pig) { for (const c of [-1, 0, 2, 3]) for (const seed of S(4)) B.push({ pat: 'marble', pig: p, col: [-1, c, c === 3 ? 0 : -1], seed }); for (const c of [-1, 1, 3]) for (const seed of S(3)) B.push({ pat: 'dragon', pig: p, col: [-1, c, -1], seed }); for (const bl of [0, 1, 2]) { for (const seed of S(3)) B.push({ pat: 'star', pig: p, bl, col: [-1, -1, 1], seed }); for (const si of [0, 1]) B.push({ pat: 'grizzle', pig: p, bl, si }); } }
    for (const p of ['red', 'black']) for (const bl of [0, 1, 2]) for (const c of [-1, 0, 2]) for (const seed of S(5)) B.push({ pat: 'marble', pig: p, si: 2, bl, col: [-1, c, -1], seed });
    for (const bl of [0, 1, 2]) for (const c of [-1, 1]) B.push({ pat: 'samurai', pig: 'black', bl, col: [-1, c, -1] }); for (const p of ['red', 'orange']) for (const seed of S(6)) B.push({ pat: 'tancho', pig: p, seed }); for (const bl of [0, 1, 2]) B.push({ pat: 'native', pig: 'choco', bl });
    for (const finc of ['blue', 'red', 'orange', 'yellow', 'white', 'black', 'cello']) for (const finp of ['solid', 'edge', 'fly', 'tint', 'ray', 'patch', 'dalm', 'flag', 'clear', 'stail', 'low', 'bars']) for (const bl of [0, 1, 2]) for (const si of finc === 'blue' ? [1] : [0, 2]) F.push({ pig: 'black', finc, finp, si, bl });
    for (const fs of [66, 59, 3, 50, 12, 91]) for (const bl of [0, 1, 2]) F.push({ pig: 'black', finc: 'black', finp: 'patch', col: [-1, -1, 14], bl, fs });   // 까만 지느러미에 흰 조각과 푸른 조각
    return { B, F };
  }
  // 재어 둔 값 하나: 자리 넷(또는 셋)의 색 퍼짐과 칸마다의 색. 한 바이트씩
  const CELLS = [[], []]; for (let j = 0; j < CW * CH; j++) { const z = ZONE[Math.min(H - 1, (j / CW | 0) * CELL + 4) * W + Math.min(W - 1, j % CW * CELL + 4)]; if (z) CELLS[z < 4 ? 0 : 1].push(j); }
  const DQ = DIRS.length * Q, AT = [(DQ + KN) * 4, (DQ + KN) * 3], SIZE = [AT[0] + CELLS[0].length * 3, AT[1] + CELLS[1].length * 3], NONE = -128;
  function pack(q, k) { const o = new Int8Array(SIZE[k]).fill(NONE), put = (V, at) => { if (V) for (let i = 0; i < V.length; i++) o[at + i] = Math.max(-127, Math.min(127, Math.round(V[i]))); }; (k ? [4, 5, 6] : [1, 2, 3]).forEach((z, i) => { put(q.z[z], i * DQ); put(q.k[z] && q.k[z].map(v => v * 100), AT[k] - (k ? 3 : 4) * KN + i * KN); }); if (!k && q.k[0]) { put(q.soft, 3 * DQ); put(q.k[0].map(v => v * 100), AT[0] - KN); } CELLS[k].forEach((j, i) => { const n = q.cell[j * 4 + 3]; if (n >= 14) for (let c = 0; c < 3; c++) o[AT[k] + i * 3 + c] = Math.round(q.cell[j * 4 + c] / n); }); return o; }
  function near(P, A, at, k, wide) {                               // gap과 같은 셈을 재어 둔 값으로
    let s = 0, w = 0; const add = (v, n) => { s += v * n; w += n; }, cmp = off => { let d = 0; for (let i = 0; i < DQ; i++) d += Math.abs(P[off + i] - A[at + off + i]); return d / DQ; }, hue = z => { const o = AT[k] - (k ? 3 : 4) * KN + z * KN; return move(P.subarray(o, o + KN), A.subarray(at + o, at + o + KN)) * HUED[1] / 100; };
    for (let z = 0; z < (k ? 3 : 4); z++) if (P[z * DQ] !== NONE && A[at + z * DQ] !== NONE) add(cmp(z * DQ) * HUED[0] + hue(z), k ? .9 * Math.min(1, wide[z + 4] / 250) : [.6, 1.4, 1.4, 1.4][z]); else if (k && P[z * DQ] !== NONE) add(MISS, .9 * Math.min(1, wide[z + 4] / 250));
    let c = 0, n = 0; for (let i = AT[k]; i < SIZE[k]; i += 3) if (P[i + 1] !== NONE && A[at + i + 1] !== NONE) { c += (Math.abs(P[i] - A[at + i]) * .62 + Math.abs(P[i + 1] - A[at + i + 1]) + Math.abs(P[i + 2] - A[at + i + 2])) / 3; n++; } if (n) add(c / n * .6, 1.2); return w ? s / w + (k ? 0 : odd(P.subarray(AT[0] - KN, AT[0]), A.subarray(at + AT[0] - KN, at + AT[0]), 100) + Math.abs(span(P, 3 * DQ) - span(A, at + 3 * DQ)) * BLOT) : 99;
  }
  // 재어 둔 목록은 커서 사진을 고를 때 받는다
  let come = null; const load = () => typeof LIKESHELF !== 'undefined' ? Promise.resolve() : come = come || new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'src/likeshelf.js'; e.onload = ok; e.onerror = () => { come = null; no(new Error('likeshelf')); }; document.head.append(e); });
  let data = null; const bytes = t => { const b = atob(t), o = new Int8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i) << 24 >> 24; return o; };
  const costB = f => Object.keys(COST).reduce((n, k) => n + (f.g[k][0] === Genes.plain(k) ? 0 : COST[k]), PATCOST[f.g.pat[0]]), costF = f => (f.pt.col[2] === 14 && f.g.finp[0] === 'patch' ? .2 : FINCOST[f.g.finp[0]]) + (f.g.finc[0] === 'match' ? 0 : .2);
  const ranked = (P, list, k) => { data = data || [bytes(LIKESHELF[0]), bytes(LIKESHELF[1])]; const q = pack(P, k); return list.map((o, i) => { const f = make(o); return { f, d: near(q, data[k], i * SIZE[k], k, P.n) + (k ? costF(f) : costB(f)) }; }).sort((a, b) => a.d - b.d); };
  async function find(photo, step = () => {}, want = 4, limit = 7000) {
    const S = shelf(), P = sum(photo.L, photo.m); const t0 = performance.now(), late = k => performance.now() - t0 > limit * k; let count = 0, last = t0; const rest = async part => { step(part); if (performance.now() - last > 40) { await new Promise(r => setTimeout(r)); last = performance.now(); } };
    const body = f => { count++; const r = shot(f); return gap(P, sum(r.L, r.a, false), 'body') + costB(f); }, fins = f => { count++; const r = shot(f); return gap(P, sum(r.L, r.a), 'fins') + costF(f); };
    const rank = (list, k) => ranked(P, list, k);
    // 1. 재어 둔 몸 천여 가지에서 앞선 것을 고른다. 한 무늬에서 둘까지, 색이 서로 다른 것으로
    const top = [], tag = f => f.g.pat[0] + (f.g.pat[0] === 'solid' ? f.g.pig[0] : '') + (f.g.pat[0] === 'solid' ? '' : look(f).coat.map(v => Math.round(v * 6)).join()); for (const x of rank(S.B, 0)) { if (top.some(y => tag(y.f) === tag(x.f)) || top.filter(y => y.f.g.pat[0] === x.f.g.pat[0]).length > 1) continue; top.push(x); if (top.length === want) break; } await rest(.05);
    // 2. 꼬리: 뗀 모양과 겹쳐 본다. 접은 지느러미는 모두 비슷해서 자신 있는 답이 아니다. 큰 가슴지느러미는 재 보니 맞히지 못해서 사람이 고른다
    const tails = TAILS6.map((t, n) => [t, Math.min(outlineGap(photo.m, outline(n * 2)), outlineGap(photo.m, outline(n * 2 + 1)))]).sort((a, b) => a[1] - b[1]);
    const now = x => ({ g: set(x.f, { tail: tails[0][0] }).g, pt: x.f.pt, seed: x.f.seed, d: x.all, body: x.d, fins: x.e }); step(.06, top.map(now));   // 다듬기 전의 넷을 먼저 보여 준다
    // 3. 진짜로 그려 견주며 다듬는다. 느린 폰에서도 네 마리가 시간을 고르게 나눠 쓴다
    const R = rank(S.F, 1).slice(0, 24), seen = new Set(), own = R.filter(x => { const k = x.f.g.finc[0] + x.f.g.finp[0] + (x.f.pt.col[2] === 14 ? x.f.seed : ''); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
    for (const [i, x] of top.entries()) {
      x.d = body(x.f); const at = q => rest(.05 + .93 * (i + q) / top.length), tryOne = f => { if (late((i + .5) / top.length)) return; const d = body(f); if (d < x.d - .02) { x.f = f; x.d = d; } };
      if (x.f.g.pat[0] !== 'solid') for (const [j, v] of [[3, .15], [3, .5], [3, .85], [5, .15], [5, .85]]) { const f = dup(x.f); f.pt.v[j] = v; tryOne(f); await at(.1 + j * .04); }
      for (const [k, v] of [['tone', 'pale'], ['tone', 'deep'], ['tone', 'milk'], ['face', 'mask'], ['face', 'pie']]) { if (x.f.g[k][0] !== v && !(k === 'tone' && x.f.g.pat[0] === 'solid')) tryOne(set(x.f, { [k]: v })); await at(.5); }   // 단색의 발색은 목록에 다 있다
      // 지느러미: 목록에서 앞선 것과, 몸 색 그대로인 것
      const was = x.f; x.e = fins(was); const fin = f => { if (late((i + 1) / top.length)) return; const e = fins(f); if (e < x.e - .02) { x.f = f; x.e = e; } };
      for (const o of own) { const f = set(was, { finc: o.f.g.finc[0], finp: o.f.g.finp[0] }); if (o.f.pt.col[2] === 14) { f.pt.col[2] = 14; f.seed = o.f.seed; } fin(f); await at(.7); }
      for (const p of ['edge', 'fly', 'patch', 'ray', 'tint', 'stail', 'low', 'bars']) { fin(set(was, { finp: p })); await at(.9); } x.all = x.d + x.e * .75; step(.05 + .93 * (i + 1) / top.length, top.map(now), i);
    }
    top.sort((a, b) => a.all - b.all); step(1); return Object.assign(top.map(now), { count, tails, P });
  }
  const score = (P, f) => { const r = shot(f), q = sum(r.L, r.a); return [gap(P, q, 'body'), gap(P, q, 'fins')]; };
  return { rank: ranked, drawn, TAILS6, KIND, FRAME, load, shelf, make, pack, sum, SIZE, read, find, score, place, plain, shot, ZONE, W, H, EYE, BASE };
})();
