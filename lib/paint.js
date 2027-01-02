// 그림 두 장(옆, 앞) -> 부위 마스크로 굽기 -> 유전자에 맞게 색과 모양 바꾸기 -> 휘는 입체에 입히기
const STYLES = {
  wc: { tailZone: [[0, 0], [284, 0], [288, 78], [295, 96], [290, 101], [277, 102], [288, 112], [295, 122], [298, 134], [296, 147], [290, 151], [278, 152], [296, 162], [311, 170], [322, 181], [327, 191], [338, 203], [352, 213], [350, 222], [332, 227], [319, 231], [308, 243], [303, 264], [308, 288], [322, 298], [336, 302], [342, 309], [339, 320], [331, 333], [318, 344], [314, 360], [306, 400], [290, 433], [280, 452], [262, 470], [0, 470]],
    bare: [6, 9, 10], name: '수채화', pupil: 1.25, soft: .35, eye: [685, 279, 19], jaw: [714, 299, 735, 279], pal: [[600, 300], [592, 330], [575, 350], [545, 363], [525, 351], [517, 325], [516, 295], [529, 277], [550, 271], [576, 281], [593, 297]],
    top: [[300, 226], [340, 222], [400, 216], [480, 196], [560, 196], [640, 222], [700, 250], [760, 280]], bot: [[300, 300], [340, 306], [400, 330], [480, 345], [560, 358], [640, 352], [700, 325], [760, 290]] },
};
// jaw: 입꼬리 x, y와 다문 입술 끝 x, y. 입을 벌리면 입꼬리를 축으로 아래턱이 내려간다 (GAPE: 아래턱, 윗입술이 도는 각)
const GAPE = [.6, .32];
// 앞모습 그림. 무섭지 않게 고친 값: flat 처진 입꼬리 펴기, small 입 크기, calm 주름과 명암의 세기, big 앞을 볼 때 눈 크기, sink 눈을 안으로 넣는 정도, ring 눈 테두리
// eyes: 지울 눈 [왼쪽 x, 오른쪽 x, y, 가로 반지름, 세로 반지름]. 눈은 옆모습의 눈을 입체로 붙여 쓴다
// map: 앞모습 그림의 높이 -> 옆모습 그림의 높이. 입술과 입꼬리가 옆모습과 같은 높이에 오게 한다
const FACES = {
  wc: { eyes: [95, 257, 180, 33, 42], map: [[186, 270], [214, 284], [250, 301]], lip: 58, flat: 38, calm: .48, small: .7, ring: -2, big: 1.03, sink: 9 },
};

const at = (line, x) => {
  for (let i = 1; i < line.length; i++) if (x <= line[i][0] || i === line.length - 1) {
    const [a, b] = [line[i - 1], line[i]], k = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
    return a[1] + (b[1] - a[1]) * k;
  }
};
const step01 = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// 타원 안을 둘레의 값으로 부드럽게 메운다. 그림에서 눈을 지울 때 쓴다
function heal(v, W, cx, cy, rx, ry) {
  const inn = [];
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) inn.push(y * W + x);
  for (let k = 0; k < 400; k++) { if (k % 2) inn.reverse(); for (const i of inn) v[i] += ((v[i - 1] + v[i + 1] + v[i - W] + v[i + W]) / 4 - v[i]) * 1.7; }
}

// 가장자리에 그려진 어두운 선을 지운다. 가장자리에서 wide 안쪽의 명암을 더 안쪽 값으로 바깥까지 이어 칠한다. far: 가장자리까지 거리
function unline(lum, far, W, wide, last) {
  const list = []; for (let i = 0; i < far.length; i++) if (far[i] > 0 && far[i] < wide) list.push(i);
  list.sort((a, b) => far[b] - far[a]);
  for (const i of list) {
    let sum = 0, w = 0; for (const [d, k] of [[-1, 1], [1, 1], [-W, 1], [W, 1], [-W - 1, .7], [-W + 1, .7], [W - 1, .7], [W + 1, .7]]) { const g = far[i + d] - far[i]; if (g > .05) { const q = k * (g * g); sum += lum[i + d] * q; w += q; } }
    lum[i] = w ? Math.max(sum / w, last) : Math.max(lum[i], last);                          // 뾰족한 끝처럼 안쪽이 없는 곳은 너무 어둡지만 않게
  }
}

// 바깥(0)까지의 거리를 두 번 훑어 잰다
function reach2(dist, W, H) {
  const relax = (i, j, d) => { if (dist[j] + d < dist[i]) dist[i] = dist[j] + d; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; relax(i, i - 1, 1); relax(i, i - W, 1); relax(i, i - W - 1, 1.41); relax(i, i - W + 1, 1.41); }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; relax(i, i + 1, 1); relax(i, i + W, 1); relax(i, i + W + 1, 1.41); relax(i, i + W - 1, 1.41); }
}
// 빨강=지느러미, 파랑=몸, 초록=배경인 옆모습을 [지느러미, 명암, 가장자리까지 거리, 투명도]로 바꾼다
function bake(img, S) {
  const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const src = g.getImageData(0, 0, W, H).data, n = W * H;
  const alpha = new Float32Array(n), fin = new Float32Array(n), lum = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let r = src[i * 4], gr = src[i * 4 + 1], b = src[i * 4 + 2];
    const a = 1 - step01(12, 150, gr - Math.max(r, b));
    if (a > .05) { r = Math.min(255, r / a); b = Math.min(255, b / a); gr = Math.max(0, (gr - 255 * (1 - a)) / a); }
    gr = Math.min(gr, Math.max(r, b));
    alpha[i] = a; lum[i] = (r * .3 + gr * .6 + b * .1) / 255;
    const x = i % W, y = i / W | 0;
    let f = step01(-10, 30, r - b);
    if (S.top) f = Math.max(f, step01(6, -4, y - at(S.top, x)), step01(-6, 4, y - at(S.bot, x)), step01(312, 288, x));
    fin[i] = f;
  }
  const keep = new Uint8Array(n), stack = [270 * W + 480];                // 물고기와 이어진 부분만 남긴다
  while (stack.length) {
    const i = stack.pop();
    if (i < 0 || i >= n || keep[i] || alpha[i] < .08) continue;
    keep[i] = 1; stack.push(i - 1, i + 1, i - W, i + W);
  }
  let sf = 0, nf = 0, sb = 0, nb = 0;
  const dist = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (!keep[i]) alpha[i] = 0;
    if (alpha[i] > .95) { if (fin[i] > .7) { sf += lum[i]; nf++; } else if (fin[i] < .3) { sb += lum[i]; nb++; } }
    dist[i] = alpha[i] > .5 ? 1e4 : 0;
  }
  const relax = (i, j, d) => { if (dist[j] + d < dist[i]) dist[i] = dist[j] + d; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; relax(i, i - 1, 1); relax(i, i - W, 1); relax(i, i - W - 1, 1.41); relax(i, i - W + 1, 1.41); }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; relax(i, i + 1, 1); relax(i, i + W, 1); relax(i, i + W + 1, 1.41); relax(i, i + W - 1, 1.41); }
  const out = new Uint8Array(n * 4), mf = sf / nf, mb = sb / nb;
  for (let i = 0; i < n; i++) {
    const s = alpha[i] > .1 ? lum[i] / (mb + (mf - mb) * fin[i]) : 1;
    out[i * 4] = fin[i] * 255; out[i * 4 + 1] = Math.min(255, s * 127); out[i * 4 + 2] = Math.min(255, dist[i]); out[i * 4 + 3] = alpha[i] * 255;
  }
  { const v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = out[i * 4 + 1]; unline(v, dist, W, S.bare[0], 96); for (let i = 0; i < n; i++) if (alpha[i] > 0) out[i * 4 + 1] = dist[i] > 0 ? v[i] : 118; }
  const art = out.slice(), top = S.top || S.solidTop, bot = S.bot || S.solidBot;            // art: 가슴지느러미가 있는 원래 그림
  g.clearRect(0, 0, W, H); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineJoin = 'round'; g.filter = 'blur(2px)';
  g.beginPath(); S.pal.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke(); g.filter = 'none';
  const hide = g.getImageData(490, 240, 120, 135).data;
  for (let j = 0; j < 135; j++) for (let i = 0; i < 120; i++) {
    let w = hide[(j * 120 + i) * 4 + 3] / 255; const x = 490 + i, y = 240 + j, o = (y * W + x) * 4; 
    if (!w || !out[o + 3]) continue;
    const X = x - 88, t = (y - at(top, x)) / (at(bot, x) - at(top, x)), Y = Math.round(at(top, X) + Math.max(.08, Math.min(.92, t)) * (at(bot, X) - at(top, X))), q = (Y * W + X) * 4;
    out[o] += (0 - out[o]) * w; out[o + 1] += (art[q + 1] - out[o + 1]) * w;
  }
  const dir = Math.sign(S.pal.reduce((t, a, i) => { const b = S.pal[(i + 1) % S.pal.length]; return t - a[0] * b[1] + b[0] * a[1]; }, 0));   // 다각형 바깥쪽
  const [ex, ey, er] = S.eye, R = er + 4, N = R * 2 + 1, eye = new Uint8Array(N * N * 4);   // 눈만 따로 떼어 앞과 옆에서 같이 쓴다
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = Math.hypot(i - R, j - R) / er, k = 1 / (1 + (S.pupil - 1) * step01(1, .45, d)), I = Math.round(R + (i - R) * k), J = Math.round(R + (j - R) * k);   // 눈동자를 조금 키운다
    const v = (out[((ey - R + J) * W + ex - R + I) * 4 + 1] / 127) ** 2 * .62 * 255 * (1 - S.soft * step01(.5, .8, d)), o = (j * N + i) * 4;                    // 밝은 고리는 어둡게
    const w = 235 * (step01(4.6, 2.2, Math.hypot(i - R - 3, j - R + 5)));                     // 눈의 반짝임
    if (w > v) { eye[o] = eye[o + 1] = eye[o + 2] = w; eye[o + 3] = 255; continue; }
    eye[o] = Math.min(255, v); eye[o + 1] = Math.min(255, v * .93); eye[o + 2] = Math.min(255, v * .8); eye[o + 3] = 255;
  }
  const lid = new Float32Array(n); for (let i = 0; i < n; i++) lid[i] = out[i * 4 + 1];
  heal(lid, W, ex, ey, er + 3, er + 3);
  for (let y = ey - R; y <= ey + R; y++) for (let x = ex - R; x <= ex + R; x++) out[(y * W + x) * 4 + 1] = lid[y * W + x];
  g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.filter = 'blur(1.5px)';
  g.beginPath(); S.pal.forEach((a, i) => {                                                 // 겉선이 없어도 살 끝마다 볼록볼록한 가장자리가 보이게
    const b = S.pal[(i + 1) % S.pal.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 9)), k = 3.2 / l; if (!i) g.moveTo(a[0], a[1]);
    for (let j = 1; j <= m; j++) g.quadraticCurveTo(a[0] + (b[0] - a[0]) * (j - .5) / m - (b[1] - a[1]) * k * dir, a[1] + (b[1] - a[1]) * (j - .5) / m + (b[0] - a[0]) * k * dir, a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m);
  }); g.fill();
  const p = g.getImageData(0, 0, W, H).data, pal = new Uint8Array(n);
  for (let i = 0; i < n; i++) pal[i] = p[i * 4 + 3];
  g.clearRect(0, 0, W, H); g.beginPath(); S.tailZone.forEach(q => g.lineTo(q[0], q[1])); g.fill();
  const z = g.getImageData(0, 0, W, H).data, zone = new Uint8Array(n * 2);                 // [꼬리 자리, 그림이 있는 자리]
  for (let i = 0; i < n; i++) { zone[i * 2] = z[i * 4 + 3]; zone[i * 2 + 1] = out[i * 4 + 3] ? 255 : 0; }
  // 안쪽에 있는 겉선: 가슴지느러미 둘레와, 꼬리 위에 겹친 등지느러미와 뒷지느러미의 가장자리
  const along = (pic, on, wide, both, x0, y0, x1, y1) => {
    const v = new Float32Array(n), far = new Float32Array(n), near = []; for (let i = 0; i < n; i++) v[i] = pic[i * 4 + 1];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x; if (on[i] > 100 && (on[i - 1] <= 100 || on[i + 1] <= 100 || on[i - W] <= 100 || on[i + W] <= 100)) near.push([x, y]); }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x; if (!both && on[i] <= 100) continue; far[i] = 99; }
    const R = Math.ceil(wide); for (const [X, Y] of near) for (let y = Math.max(y0, Y - R); y <= Math.min(y1 - 1, Y + R); y++) for (let x = Math.max(x0, X - R); x <= Math.min(x1 - 1, X + R); x++) { const i = y * W + x; if (far[i]) far[i] = Math.min(far[i], Math.hypot(X - x, Y - y) + 1); }
    unline(v, far, W, wide, 96); for (let y = y0 + 1; y < y1 - 1; y++) for (let x = x0 + 1; x < x1 - 1; x++) { const i = y * W + x; if (far[i] > 0 && far[i] < wide) pic[i * 4 + 1] = v[i]; }
  };
  const rim = pal.slice(), tail = new Uint8Array(n); for (let i = 0; i < n; i++) tail[i] = z[i * 4 + 3];
  along(art, rim, S.bare[1], true, 495, 240, 615, 385);
  for (const pic of [out, art]) { along(pic, tail, S.bare[2], true, 262, 70, 340, 214); along(pic, tail, S.bare[2], true, 255, 296, 345, 480);
    { const v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = pic[i * 4 + 1]; heal(v, W, 288, 150, 14, 14); for (let y = 134; y < 167; y++) for (let x = 272; x < 305; x++) pic[(y * W + x) * 4 + 1] = v[y * W + x]; } }
  return { W, H, out, art, pal, zone, eye, eyeN: N };
}

// 앞모습 그림을 입체의 앞면에 맞춰 편다. [빈칸, 명암, 앞뒤 깊이]를 담고, 가로는 입체의 좌우(z), 세로는 높이(y)다
const FACE = { w: 120, d: 3 };
// 앞모습 그림에 그어진 입 선을 둘레 살의 명암으로 덮는다. 입은 셰이더의 calm()이 작은 틈으로 그린다. 명암만 고쳐서 무늬는 그대로다
function wipe(out, w, h, y0) {
  const D = FACE.d, up = 27 * D, dn = 33 * D, wide = 28 * D, old = new Float32Array(w * h), mid = w / 2;
  for (let i = 0; i < w * h; i++) old[i] = out[i * 4 + 1];
  const band = (x, y) => { let a = 0, n = 0; for (let v = -4 * D; v <= 4 * D; v += D) for (let u = -wide; u <= wide; u += 6) { const q = Math.max(0, Math.min(w - 1, x + u)), t = y + v; if (t >= 0 && t < h) { a += old[t * w + q]; n++; } } return a / n; };
  for (let x = 0; x < w; x++) {
    const side = step01(50 * D, 36 * D, Math.abs(x - mid)); if (!side) continue;
    const a = band(x, y0 - up), b = band(x, y0 + dn);
    for (let y = Math.max(0, y0 - up); y < Math.min(h, y0 + dn); y++) { const t = (y - y0 + up) / (up + dn), k = side * step01(0, .16, t) * step01(1, .84, t) * .92, i = y * w + x; out[i * 4 + 1] = old[i] + (a + (b - a) * t - old[i]) * k; }
  }
}
// 앞 그림의 밝기를 높이마다 바로 옆에 이어지는 옆 그림의 밝기에 맞춘다. 두 그림이 한 장의 피부로 이어진다
function seam(out, w, h, top, m, side) {
  const D = FACE.d, A = [], B = [], mid = w / 2;
  for (let j = 0; j < h; j++) {
    const y = top + (j + .5) / D; let a = 0, b = 0, n = 0, k = 0;
    for (let x = 640; x < m.nose - 2; x++) { const z = m.depth(x, y); if (z > 12 && z < 30) { a += side.out[(Math.round(y) * side.W + x) * 4 + 1]; n++; } }
    for (let i = Math.round(mid - 16 * D); i < mid + 16 * D; i += 2) { b += out[(j * w + i) * 4 + 1]; k++; }
    A[j] = n ? a / n : null; B[j] = b / k;
  }
  const soft = L => L.map((_, j) => { let a = 0, n = 0; for (let k = -12 * D; k <= 12 * D; k += 2) { const v = L[j + k]; if (v != null) { const q = 1 - Math.abs(k) / (13 * D); a += v * q; n += q; } } return n ? a / n : null; }), a = soft(A), b = soft(B);
  for (let j = 0; j < h; j++) if (a[j] != null) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4 + 1; out[o] = Math.max(0, Math.min(255, out[o] + (a[j] - b[j]) * .85)); }
}
function bakeFace(img, key, m, side) {
  const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const s = g.getImageData(0, 0, W, H).data, mid = W >> 1, { eyes: [el, er, ey, rx, ry], map, lip, flat, calm, small } = FACES[key];
  const inside = (x, y) => { const i = (y * W + x) * 4; return s[i + 1] - Math.max(s[i], s[i + 2]) < 80; };
  const V = new Float32Array(W * H), rows = []; let y0 = -1, y1 = 0;
  for (let y = 20; y < H; y++) if (inside(mid, y)) {
    if (y0 < 0) y0 = y;
    y1 = y;
    let l = mid, r = mid;
    while (l > 0 && inside(l - 1, y)) l--;
    while (r < W - 1 && inside(r + 1, y)) r++;
    rows[y] = [l, r];
    for (let x = 0; x < W; x++) { const i = (y * W + Math.max(l + 3, Math.min(r - 3, x))) * 4; V[y * W + x] = (s[i] * .3 + Math.min(s[i + 1], Math.max(s[i], s[i + 2])) * .6 + s[i + 2] * .1) / 255; }
  } else if (y0 >= 0) break;
  for (const x of [el, er]) heal(V, W, x, ey, rx, ry);
  // 명암의 세기를 옆모습 머리와 같게 맞춘다
  const spread = (list) => { const a = list.reduce((x, y) => x + y, 0) / list.length; return [a, Math.sqrt(list.reduce((x, y) => x + (y - a) ** 2, 0) / list.length)]; };
  const A = [], B = [];
  for (let y = y0 + 8; y < y1 - 8; y += 2) for (let x = rows[y][0] + 8; x < rows[y][1] - 8; x += 2) A.push(V[y * W + x]);
  for (let y = 225; y < 335; y += 2) for (let x = 630; x < 725; x += 2) if (m.depth(x, y) > 14) B.push(side.out[(y * side.W + x) * 4 + 1] / 127);
  const [mean, sd] = spread(A), [mean2, sd2] = spread(B), gain = m.S.suit ? .8 * calm : Math.min(2.6, sd2 / (sd / mean)) * calm;
  const lum = (x, y) => V[Math.max(y0 + 2, Math.min(y1 - 2, y)) * W + Math.max(0, Math.min(W - 1, x))];
  const zm = y => { let z = 0; for (let x = 560; x < m.nose; x += 2) z = Math.max(z, m.depth(x, y)); return z; };
  let a = 279, b = 279;
  while (zm(a - 1) > 1) a--;
  while (zm(b + 1) > 1) b++;
  const line = [[a, y0], ...map.map(([v, y]) => [y, v]), [b, y1]];
  const top = a - 4, tall = b - a + 8, w = FACE.w * FACE.d, h = tall * FACE.d, out = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) {
    const y = top + (j + .5) / FACE.d, v0 = Math.max(y0 + 2, Math.min(y1 - 2, at(line, y))), row = rows[Math.round(v0)], half = Math.max(1, zm(Math.max(a, Math.min(b, y))));
    const deep = []; for (let q = m.nose; q > 558; q -= 2) deep.push(m.depth(q, y));
    for (let i = 0; i < w; i++) {
      const z = (i + .5) / FACE.d - FACE.w / 2, r = Math.max(-1, Math.min(1, z / half));
      let x = mid + (r < 0 ? r * (mid - row[0] - 1) : r * (row[1] - mid - 1)), v = v0;
      const near = step01(176, 190, v0) * step01(322, 246, v0), q = Math.min(1, Math.abs(x - mid) / lip);             // 입 둘레만 고친다
      x += (x - mid) * (1 / small - 1) * near * step01(lip * 1.6, lip * .9, Math.abs(x - mid)); v += flat * q * q * near * step01(lip * 2.1, lip * .9, Math.abs(x - mid));   // 입 크기, 처진 입꼬리 펴기
      const fx = Math.floor(x), fy = Math.floor(v), u = x - fx, t = v - fy;
      const L = (lum(fx, fy) * (1 - u) + lum(fx + 1, fy) * u) * (1 - t) + (lum(fx, fy + 1) * (1 - u) + lum(fx + 1, fy + 1) * u) * t;
      let sx = m.nose, k = 0; while (sx > 560 && deep[k] < Math.abs(z)) { sx -= 2; k++; }
      const o = (j * w + i) * 4;
      out[o + 1] = Math.max(0, Math.min(255, (mean2 + (L / mean - 1) * gain) * 127)); out[o + 2] = (sx - 500) / 300 * 255; out[o + 3] = 255;
    }
  }
  wipe(out, w, h, Math.round((map[1][1] - top) * FACE.d));
  if (!m.S.suit) seam(out, w, h, top, m, side);
  return { w, h, top, tall, out };
}

const FS = `#version 300 es
precision highp float;
out vec4 o; uniform float stalk; uniform float split;   // split: 0 한 장에, 1 꼬리만, 2 꼬리 빼고. 겹친 지느러미도 저마다 움직이게 두 장으로 나눈다
uniform sampler2D quill, tex, ptex, raw, zt, ftex, coat, coatF, zone;
uniform vec2 size, pos, view; uniform vec3 eye;
uniform float upper, scale, dir, ang, T, seed, shine, finShine, metal, L, reach, S, F, droop, cut, dbl, dumbo, showRaw, side, cello, glass, faceTop;
uniform vec3 q1, q2, qe; uniform int finq;   // 둘째 지느러미 무늬와 그 색
uniform int pat, finp, sty, face, kinFar, myth; uniform float ownFin, fine; uniform vec3 kinSpot; uniform vec4 kin;   // kin: 야생 종의 피, 꼬리 끝의 붉은 초승달, 살 옆의 검은 점, 아가미 비늘판
uniform vec3 pig, irid, finc, edgec, ink1, ink2, off; uniform vec4 pa, pb, cs[3]; uniform float neat; uniform vec4 fold; uniform float softly, gape, belly, eggs, spade, rose, arc, rays, pine, beat, wave; uniform vec4 ray[3];   // ray: 지느러미살 열둘이 휜 정도 (sway.js의 RAY 차례)
   // fold: 꼬리 접힘, 꼬리 처짐(라디안), 등과 배 지느러미 눕힘, 플레어
 uniform int mask; uniform vec4 jaw; uniform vec3 ill; uniform vec2 girl; uniform float vent, ramp, ribs; uniform vec3 ore[7], hiA, hiB;
uniform float suit; uniform vec4 dors, anal, pelv; uniform vec3 dye; uniform float far0;   // far0: 꼬리의 길이. 옷 한 벌(야생 종). pelv: 배지느러미 뿌리, 꼬리 반쪽의 각, 산란관의 높이. dye: 아이마다 조금씩 다른 색조, 채도, 밝기
vec4 dyed(vec4 c){ float l=dot(c.rgb,vec3(.3,.59,.11)), s=sin(dye.x), k=cos(dye.x); vec3 d=c.rgb-l; d=d*k+cross(vec3(.57735),d)*s; return vec4(clamp((l+d*dye.y)*dye.z,0.,c.a),c.a); }
#define ARMOR (pat==3||pat==5)
#define HX (ARMOR||pat==4||pat==9||mask==2&&shine>.7?742.:656.)                          // 비늘을 한 장씩 그리는 끝. 메탈 비늘은 아가미와 뺨을 지나 눈 둘레까지 이어진다
                      // ill: 흰 점, 금빛 가루, 해진 지느러미
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),u=fract(p); u=u*u*(3.-2.*u);
  return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ return n(p)*.6+n(p*2.1+7.)*.28+n(p*4.3+3.)*.12; }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),u=fract(p); u=u*u*(3.-2.*u); vec2 e=vec2(0,1);
  return mix(mix(mix(h3(i),h3(i+e.yxx),u.x),mix(h3(i+e.xyx),h3(i+e.yyx),u.x),u.y),
             mix(mix(h3(i+e.xxy),h3(i+e.yxy),u.x),mix(h3(i+e.xyy),h3(i+e.yyy),u.x),u.y),u.z); }
float fbm3(vec3 p){ return n3(p)*.6+n3(p*2.1+7.)*.28+n3(p*4.3+3.)*.12; }

// 로즈테일의 주름. 지느러미 살을 따라 접힌 정도(-1~1)
float ruff(vec2 s,bool tail){ float r=tail?atan(s.y-264.,345.-s.x)*13.:s.y<270.?atan(s.x-470.,420.-s.y)*17.:atan(s.x-520.,s.y-130.)*17.; return sin(r+1.3*sin(r*.37+seed)); }
bool inside(vec2 s){ return s.x>2.&&s.y>2.&&s.x<size.x-2.&&s.y<size.y-2.; }                    // 그림 안쪽인지. 바깥은 언제나 비운다
// 화면 위치 -> 원래 그림 위치. 여기서 모양이 바뀐다 (모핑)
// 꼬리(part 1)와 몸, 등, 배 지느러미(part 0)는 따로 움직인다
float backAt(float x){ return mix(215.,195.,clamp((x-400.)/80.,0.,1.)); }   // 등의 선
// 등지느러미의 뒤 끝: 그림에서는 꼬리에 가려 곧게 끊겨 있다. 위 모서리는 앞으로 당기고 가운데는 뒤로 늘여 둥글게 만든다
float rear(vec2 p){ if(cut>.6||p.x>430.||p.y>212.) return p.x; float g=mix(30.,-28.,smoothstep(50.,135.,p.y))*(1.-smoothstep(180.,212.,p.y)); return 430.-(430.-p.x)*132./(132.-g); }
uniform vec4 tip[3], hem3[3], ply; uniform vec2 reachy; float outer=0., last=0.;                       // tip: 살의 끝이 가운데보다 처진 정도. ply: [박자, 꼬리 물결의 크기, 등과 뒷지느러미 물결의 크기, 시간으로 도는 옛 물결을 줄이는 정도]. hem3: 끝자락. outer: 지금 자리가 끝에 가까운 정도. 짧은 지느러미는 크기가 0이라 예전 그림 그대로다
float rayN(int i){ return ray[i>>2][i&3]+tip[i>>2][i&3]*outer+hem3[i>>2][i&3]*last; }
float bow(int o,int n,float t){ t=clamp(t,0.,1.)*float(n-1); int i=min(int(t),n-2); float f=t-float(i); f=f*f*(3.-2.*f); return mix(rayN(o+i),rayN(o+i+1),f); }   // o번부터 n개의 살 사이를 막처럼 잇는다
// 그림에서 다른 지느러미에 가리지 않은 꼬리 살의 끝 각(라디안). r은 꼬리 뿌리에서 떨어진 거리
float brim(bool top,float r){ return top?mix(1.14,1.22,smoothstep(115.,185.,r)):mix(1.45,1.25,smoothstep(105.,195.,r)); }
// 꼬리의 각과 거리 -> 그림 위치. 갈라진 꼬리는 그림 속 살이 모이는 점(345)을 축으로 읽어야 살이 곧다
vec2 fan(float R,float t){ float k=ribs>.5&&dbl<.5?23.*smoothstep(2.,40.,R):cut>0.||arc<-.2?25.*R*R/(R*R+2000.):0.; return vec2(322.+k-(R+k)*cos(t),264.+(R+k)*sin(t)); }
float lobeD=0.;                                                // 갈래 가장자리까지 남은 거리. 바깥이면 0보다 작다
float keen=1.;   // 새로 편 지느러미의 뒤 가장자리. 바깥이면 0
float backLine(float x){ return mix(214.,197.,smoothstep(385.,470.,x)); }
float bellyLine(float x){ float t=clamp((x-345.)/175.,0.,1.); return 308.+42.*t*(1.55-.55*t); }
// 짧은 등, 뒷지느러미. 옮겼으면 true. 뿌리의 자리와 살의 기울기로 몇 번째 살인지 바로 구한다
bool shortFin(inout vec2 p){
  float up=backLine(p.x)-p.y, dn=p.y-bellyLine(p.x);
  if(up>0.&&p.x<512.){ float b=mix(.16,.40,fold.w), l=(.42+.35*fold.z)*up, u=(494.-l-p.x)/(109.-(.42-b)*up), w=clamp(u,-.3,1.), x=494.-82.*w; if(up>230.){ keen=0.; return true; }
    keen=smoothstep(-.9,.9,(1.-u)*109.); float w3=max(w,0.); w3*=w3*w3; up=up/(F*1.28*(1.-.25*fold.z))*(.90+.16*max(w,0.)+.75*w3*w3*max(w,0.)); p=vec2(x-up*(.2+.67*w),backLine(x)+2.-up); return true; }
  if(dn>0.&&p.x+(p.y-360.)*.4<541.){ float l=(.35+.3*fold.z)*dn, u=(520.-l-p.x)/(165.-.08*min(dn,500.)), w=clamp(u,-.3,1.), x=520.-165.*w;
    keen=smoothstep(-.9,.9,(1.-u)*165.); float w3=max(w,0.); w3*=w3*w3; dn=dn/(F*1.12*(1.-.2*fold.z))*(1.+.16*w3*w3*w3); p=vec2(x-dn*(.33+.13*w),bellyLine(x)-2.+dn); return true; }
  return false;
}
vec2 warp(vec2 p, out float hole, int part){                     // part 2는 더블테일의 윗갈래. 이때 1은 아랫갈래다
  hole=1.; float veil=smoothstep(.1,.2,droop), sweep=min(1.,cut*1.6)+1.5*veil, limp=cut>0.?.2:arc<-.2?.3:1.-.65*veil;
  float b=clamp((740.-p.x)/640.,0.,1.6);
  p.y-=sin(beat*3.+p.x*.011)*8.*b*b*wave;
  float m=smoothstep(200.,330.,p.x), f=mix(1.,F,m);
  float up=max(0.,205.-p.y), dn=max(0.,p.y-345.);
  limp*=1.-ply.w; p.x+=limp*sin(T*2.2+p.y*.026)*.05*(up+dn)*m;
  if(part==0&&sweep>0.){                                       // 배지느러미는 따로 늘어진 살이라 눕히지 않는다
    float u=up*up*.0016*(1.-.45*fold.z), v=dn*dn*.0011*min(1.,fold.w), x=p.x+dn/f*.4; if(x+v*sweep<541.) p.x+=sweep*(u+v); else if(up<=0.&&x<541.+18.*smoothstep(40.,60.,dn)*min(1.,fold.w)) hole=0.; else p.x+=sweep*u;
  }
  if(part==0){                                                 // 등지느러미는 뒤로 눕고 배지느러미는 뒤로 쓸린다
    if(up>0.){ outer=reachy.y*smoothstep(10.,85.,up); last=reachy.y*smoothstep(70.,135.,up); p.x+=bow(5,3,(500.-p.x-up*.3)/190.)*min(1.6,up*up/14400.);
      if(ply.z>0.){ float e=min(1.3,up*up/12100.); p.x+=ply.z*e*(11.*sin(up*.038-ply.x+p.x*.012+1.)+5.*sin(up*.060-ply.x*1.35-p.x*.03)); up/=1.+ply.z*.07*min(1.,up/80.)*sin(p.x*.036+ply.x*.9); } }                    // 등: 앞, 가운데, 뒤의 살
    if(dn>0.){ outer=reachy.y*smoothstep(10.,85.,dn); last=reachy.y*smoothstep(70.,135.,dn); float leg=smoothstep(524.,560.,p.x+(p.y-360.)*.4); p.x+=mix(bow(8,3,(541.-p.x-dn*.3)/210.),rayN(11),leg)*min(1.6,dn*dn/14400.);
      if(ply.z>0.){ float e=min(1.3,dn*dn/12100.); p.x+=ply.z*e*mix(11.*sin(dn*.036-ply.x*.93+p.x*.011+4.)+5.*sin(dn*.055-ply.x*1.25-p.x*.028+1.),7.*sin(dn*.040-ply.x*1.17+3.),leg); dn/=1.+ply.z*.07*(1.-leg)*min(1.,dn/80.)*sin(p.x*.034-ply.x*.8+2.); } }   // 뒷지느러미의 살 셋과 배지느러미
    if(neat>.5&&shortFin(p)) return p;
    if(up>0.){ float k=1.-.4*fold.z; p.x+=up*(.62*fold.z-.05*fold.w); up/=k; p.y=205.-up/F; }
    if(dbl>.5){ float d=backAt(p.x)-p.y, x=310.+(p.x-310.)*(p.x>310.?.82:1.); if(d>0.&&x<491.) p=vec2(x,backAt(x)-d*.9); }     // 더블테일은 등지느러미가 앞쪽까지 넓게 붙는다
    if(dn>0.&&vent!=1.){ float y=345.+dn/(f*vent); if(p.x+(y-360.)*.4>541.) dn/=mix(1.,vent,smoothstep(4.,40.,dn)); else if(p.x+(dn/f-15.)*.4>541.&&dn>12.) hole=0.; }     // 배지느러미만 따로 길거나 짧게
    if(dn>0.){ float k=1.-.22*fold.z, w=smoothstep(560.,480.,p.x); p.x+=dn*(.3*fold.z*mix(1.3,1.,w)-.05*fold.w*w); dn/=k; p.y=345.+dn/f; }
    p.x=rear(p);
    return p;
  }
  float d=max(0.,305.-p.x);
  vec2 c=p-vec2(322.,264.); float r=length(c), far=smoothstep(12.,75.,r), a=atan(c.y,-c.x), k=mix(1.,1.-fold.x,far);   // 부채를 접듯 살 사이의 각을 좁힌다
  outer=reachy.x*smoothstep(45.,165.,r); last=reachy.x*smoothstep(130.,235.,r);
  a-=(dbl<.5?bow(0,5,a/2.5+.5):part==2?bow(0,2,a/1.3+1.):bow(3,2,a/1.3))*far*min(1.5,r*r/32000.);                    // 꼬리: 위에서 아래로 살 다섯. 더블테일은 윗갈래와 아랫갈래가 다른 살을 쓴다. 끝으로 갈수록 크게 휜다
  if(ply.y>0.){ float e=min(1.35,pow(r/215.,1.6)); a-=ply.y*e*mix(1.,.4,smoothstep(.7,1.3,abs(a)))*(.068*sin(r*.027-ply.x+a*2.3)+.042*sin(r*.041-ply.x*1.4-a*3.7+2.)); r/=1.+ply.y*e*.055*sin(a*5.5+ply.x*.8+r*.006); }   // 천의 물결: 뿌리에서 끝으로 흐르고, 끝자락은 앞뒤로 일렁여 들쭉날쭉해진다
  // 꼬리의 위아래 끝 살. 끝에서 .35라디안 안쪽까지만 모양을 정하고, 그 바깥은 같은 모양을 끝 살까지 이어 간다. 그래서 꼬리가 짧거나 접혀도 끝이 곧고 깨끗하다
  a=(a-(fold.y-.05*fold.w)*far)/k; a/=1.-(cut>.6?.07:.03)*sweep*(1.-veil)*min(1.4,r*r/48000.);
  r/=1.+(reach-1.)*smoothstep(6.,70.,r);                       // 아이마다 다른 꼬리 길이. 뿌리에서 모든 살이 같은 비율로 길어진다
  if(veil>.5&&dbl<.5){                                         // 베일테일: 살이 뿌리에서 나와 가운데에서 넓어졌다가 긴 끝에 다시 모이는 잎 모양. u는 잎의 가운데(0)에서 가장자리(1)까지
    float x=max(0.,r*cos(a)), t=x/(234.*L), y=r*sin(a)-62.*t*t-sin(T*2.1-x*.019)*6.*(1.-ply.w)*t, H=(mix(27.,3.,min(t,1.))+78.*pow(max(0.,sin(3.1416*pow(min(t,1.),.70+.16*clamp(S/.64-1.,0.,1.)))),1.15))*S/.64, u=y/H, e=(1.-abs(u))*H-(7.*abs(fract((x-abs(y)*.9)/15.)-.5)*smoothstep(.35,.7,t));
    if(r*cos(a)<-6.||t>1.02) hole=0.; else hole=smoothstep(-.7,.9,e);
    return fan(8.+205.*t,clamp(u,-1.,1.)*1.12);
  }
  // 콤테일과 하프선도 같은 부채다. 가로로만 늘이면 가운데 살이 위아래 살보다 길어져 달걀처럼 보인다. brimT는 살과 살 사이에서 끝나는 각
  bool comb=cut>0.&&cut<.6; if((arc<-.2||comb)&&dbl<.5){       // 오버하프문: 어느 살이나 길이가 같은 동그란 부채. rim은 그림 속 꼬리의 끝까지 거리라서, 그림의 끝이 늘 원 위에 온다
    float E=1.53-.35*max(0.,1.-S)+.55*clamp(S-1.,0.,.14)-arc, x=(a+sin(T*2.1-r*.019)*.035*(1.-ply.w)*min(1.,r/200.))/E, w=min(abs(x),1.), brimT=!comb?1.12:a<0.?1.038:1.115, t=w*brimT, rim=217.-26.*w*w*w;
    if(abs(x)>1.&&r>30.){ float e=(abs(x)-1.)*E*r*k; hole=smoothstep(1.4,0.,e); }
    return fan(r/((comb?202.:228.)*L*(1.-.07*smoothstep(.88,1.,w)))*rim,sign(x)*mix(min(abs(a),brimT),t,smoothstep(8.,60.,r)));
  }
  if(ribs>.5){                                                 // 곧은 살: 가로로만 줄이면 살이 뿌리를 지나 꺾여 휜다. 살의 각은 그대로 두고 살마다 길이만 줄여, 겉모양은 같고 줄기는 뿌리에서 끝까지 곧다
    float E=1.53-.35*max(0.,1.-S)+.55*clamp(S-1.,0.,.14)-arc, x=(a+sin(T*2.1-r*.019)*.035*(1.-ply.w)*(1.-.85*clamp(fold.w,0.,1.))*min(1.,r/200.))/E, w=min(abs(x),1.), t=w*1.12, rim=217.-26.*w*w*w;
    vec2 q=vec2(cos(w*E)/(17.+200.*L),sin(w*E)/(200.*mix(1.,S,.85))); float R=1./length(q); if(spade<0.) R*=mix(1.,(1.+.09*smoothstep(.35,.9,w))*(.52+.48*sqrt(max(0.,1.-w*w*w))),min(1.,-spade));
    if(abs(x)>1.&&r>30.){ float e=(abs(x)-1.)*E*r*k; hole=smoothstep(1.4,0.,e); }
    float Q=r<17.?r:17.+(r-17.)*(rim-17.)/max(R-17.,20.); return fan(Q,sign(x)*mix(min(abs(a),1.12),t,smoothstep(8.,40.,Q)));
  }
  float l=L; if(dbl>.5&&spade<=0.){ r/=mix(1.,L,smoothstep(6.,70.,r)); l=1.; }       // 더블테일은 살마다 같은 비율로 길고 짧다. 가로로만 줄이면 짧은 꼬리의 끝이 칼로 자른 듯 곧다
  float E=1.53-.35*max(0.,1.-S)+.55*clamp(S-1.,0.,.14)-arc, A=min(abs(a),E-.35), over=(abs(a)-A)/.35, way=sign(a); if(abs(a)>E&&r>42.){ float e=(abs(a)-E)*r*k; hole=smoothstep(1.4,0.,e); }
  a=way*A; p=vec2(322.,264.)+r*vec2(-cos(a),sin(a)); d=max(0.,305.-p.x);
  if(d>0.){
    p.y-=limp*sin(T*2.1+p.x*.019)*13.*smoothstep(0.,230.,d)+droop*d*d/330.;
    p.y+=limp*sin(T*1.6+p.y*.035+p.x*.01)*4.*smoothstep(20.,200.,d);
    float q=d/l; p.x=305.-q;
    float dy=p.y-264.;
    float w=mix(1.,S,smoothstep(0.,l<.7?min(ramp,24.):ramp,q));                      // ramp: 짧은 꼬리는 일찍 오므려 끝이 뿔처럼 솟지 않게 한다
    if(spade>0.) w*=mix(1.,mix(.98,.05,pow(smoothstep(58.,214.,q),.85)),spade);                  // 스페이드: 끝으로 갈수록 한 점에 모인다
    if(rose>0.) { float r=ruff(vec2(p.x,264.+dy),true); p.x-=rose*(8.+17.*r)*smoothstep(60.,190.,q); dy+=rose*sin(r*2.6)*9.*smoothstep(60.,170.,q); }                      // 로즈: 꽃잎처럼 끝이 겹쳐 물결친다
    p.y=264.+dy/w;
  }
  { vec2 v=vec2(322.-p.x,p.y-264.); float R=length(v), t=abs(atan(v.y,v.x)); t+=over*max(.04,E-t); if(dbl<.5){ float to=arc<-.2?(way<0.?1.09:1.22):brim(way<0.,R); if(cut>0.) to=cut>.6?(way<0.?.923:1.077):way<0.?1.038:1.115;   // 크라운의 살은 2/13라디안마다, 콤테일과 하프선은 1/13라디안마다 하나다. 살과 살 사이에서 끝나 반쪽짜리 살이 안 남는다
     t=mix(t,cut>0.||arc<-.2?t*to/E:t<.5?t:.5+(t-.5)*(to-.5)/(E-.5),smoothstep(8.,60.,R)); } p=fan(R,way*t); }
  if(d>0.||dbl>.5&&r>34.){
    if(spade<0.){ vec2 v=vec2(322.-p.x,p.y-264.); float t=min(1.,abs(atan(v.y,v.x))/1.5); p=vec2(322.,264.)+vec2(-v.x,v.y)/mix(1.,.52+.48*sqrt(1.-t*t*t),smoothstep(15.,90.,length(v))); }   // 라운드: 위아래 모서리로 갈수록 살이 짧아 끝이 둥글다
    if(dbl>.5){                                                  // 갈래마다 제 살을 가진 둥근 부채. lap이 0보다 크면 가운데가 겹친다
      float up=part==2?-1.:1., lap=dbl-2., inner=lap<0.?-lap:(part==2)==(upper>.5)?-.08*lap:-lap, h=(1.43-inner)*.5, mid=(1.43+inner)*.5; vec2 v=vec2(322.-p.x,p.y-264.); float R=length(v), th=atan(v.y,v.x), u=(up*th-mid)/h, t=min(abs(u),1.), far=smoothstep(15.,75.,R);
      lobeD=(1.-abs(u))*h*R; hole*=smoothstep(-.8,.8,lobeD);
      th=mix(th,up*(part==2?.33+.87*u:.45+.91*u),far); R/=mix(1.,.5+.5*sqrt(1.-t*t*t),far); if(cut>0.) th*=mix(1.,.84,far); p=fan(R,th); }
  }
  return p;
}
// 옷 한 벌. 꼬리, 등지느러미, 뒷지느러미, 배지느러미, 몸을 저마다 따로 움직인 자리에서 읽어 겹친다. 밑동은 움직이지 않아 틈이 안 생긴다
float hem(vec4 l,float x){ return l.y+(l.w-l.y)*clamp((x-l.x)/(l.z-l.x),-.25,1.25); }
vec4 cloth(vec2 s,int part,vec2 gx,vec2 gy){
  if(!inside(s)) return vec4(0.); vec4 z=textureLod(zone,s/size,0.); if(part==0) return textureGrad(coat,s/size,gx,gy)*(1.-textureLod(tex,s/size,0.).r);
  float leg=smoothstep(-2.,2.,s.x-pelv.x+16.+(s.y-pelv.y)*.55), m=part==1?z.r:part==2?z.g*smoothstep(16.,6.,s.x-dors.z):part==3?z.b*(1.-leg):z.b*leg; return m<.004?vec4(0.):textureGrad(coat,s/size,gx,gy)*m;
}
vec2 rooted(vec2 p){ if(stalk<.5) return p; float y=abs(p.y-264.); return vec2(p.x-(11.+19.*exp(-max(y-38.,0.)/9.)*smoothstep(14.,38.,y))*clamp((p.x-150.)/160.,0.,1.),p.y); }
float rim2(vec2 p){ float h=max(abs(p.y-264.)-38.,0.); return stalk<.5?1.:smoothstep(1.,-1.,p.x-332.-20.*exp(-h/7.)-1.5*max(h-26.,0.)); }   // 활짝 편 꼬리도 등지느러미 앞의 빈틈을 밑그림만큼 남긴다
vec4 suited(vec2 p,vec2 gx,vec2 gy,out vec2 at){
  float b=clamp((740.-p.x)/640.,0.,1.6); p.y-=sin(beat*3.+p.x*.011)*8.*b*b*wave; at=p; vec4 o=vec4(0.), c; vec2 s;
  if(split<2.&&p.x<430.){                                      // 꼬리: 뿌리를 축으로 살 사이를 좁히고, 살마다 따로 휜다
    vec2 v=p-vec2(322.,264.); float r=length(v), far=smoothstep(12.,75.,r), a=atan(v.y,-v.x), E=pelv.z; a-=bow(0,5,a/(2.*E)+.5)*far*min(1.5,r*r/(far0*far0*.66)); a=(a-(fold.y-.05*fold.w)*far)/(mix(1.,1.-fold.x,far)*mix(1.,S,far)); r/=1.+(reach*L-1.)*smoothstep(6.,70.,r);
    if(abs(a)<2.4||r<40.){ s=vec2(322.,264.)+r*vec2(-cos(a),sin(a)); float d=max(0.,305.-s.x); s.y-=.7*(sin(T*2.1+s.x*.019)*9.*smoothstep(0.,230.,d)-sin(T*1.6+s.y*.035+s.x*.01)*4.*smoothstep(20.,200.,d)); s.x+=.6*sin(T*2.2+s.y*.026)*.05*min(d,200.);
      o=cloth(s,1,gx*(1.+.4*fold.x),gy*(1.+.4*fold.x)); o.rgb*=1.-.11*fold.x*sin(a*17.); at=s; } }
  if(split!=1.){
    float y0=hem(anal,p.x), dn=max(0.,p.y-y0);                  // 뒷지느러미
    s=p; s.x+=bow(8,3,(anal.z-p.x-dn*.3)/max(60.,anal.z-anal.x))*min(1.6,dn*dn/14400.)+.03*sin(T*2.2+p.y*.026)*dn+dn*(.30*fold.z-.05*fold.w); s.y=dn>0.?hem(anal,s.x)+dn/((1.-.22*fold.z)*F):p.y; c=cloth(s,3,gx,gy); if(c.a>.5) at=s; o=c+o*(1.-c.a);
    float up=max(0.,hem(dors,p.x)-p.y);                         // 등지느러미
    s=p; s.x+=bow(5,3,(dors.z-p.x-up*.3)/max(60.,dors.z-dors.x))*min(1.6,up*up/14400.)+.03*sin(T*2.2+p.y*.026)*up+up*(.55*fold.z-.05*fold.w); s.y=up>0.?hem(dors,s.x)-up/((1.-.34*fold.z)*F):p.y; c=cloth(s,2,gx,gy); if(c.a>.5) at=s; o=c+o*(1.-c.a);
    vec2 k=p-pelv.xy; float q=max(0.,k.y), w=.42*fold.z-.10*fold.w+.05*sin(T*1.7+q*.02); k.x+=rayN(11)*min(1.6,q*q/14400.); k=mat2(cos(w),sin(w),-sin(w),cos(w))*k; s=pelv.xy+vec2(k.x,k.y/mix(1.,F*vent,smoothstep(0.,30.,k.y))); c=cloth(s,4,gx,gy); if(c.a>.5) at=s; o=c+o*(1.-c.a);   // 배지느러미는 뿌리를 축으로 젓는다
    c=cloth(p,0,gx,gy); if(c.a>.5) at=p; o=c+o*(1.-c.a);
  }
  return dyed(o);
}
// 옆모습의 입. 입꼬리를 축으로 턱을 돌린다. x: 입안(1), 빈 물(2), 그 밖(0)
float mouth(inout vec2 p){
  if(gape<.01||p.x<650.) return 0.;
  p.x-=3.*gape*smoothstep(680.,722.,p.x);                      // 입이 앞으로 조금 나온다
  vec2 c=p-jaw.xy, l=jaw.zw-jaw.xy; float R=length(l), r0=length(c), r=r0/(1.+.5*gape*smoothstep(75.,30.,r0)), a=mod(atan(c.y,c.x)-atan(l.y,l.x)+3.1416,6.2832)-3.1416, dn=gape*GAPE_DN, up=gape*GAPE_UP;
  if(r>R*1.6&&a>-.6&&a<1.) return 2.;
  if(a<dn&&a>-up){ float k=(a+up)/(dn+up)*2.-1.; return r<R*(.86+.1*k*k)?1.:2.; }    // 입 끝은 살짝 오목하다
  a+= a>0.? -dn*(1.-smoothstep(dn+.6,2.8,a)) : up*(1.-smoothstep(up,1.7,-a));
  a+=atan(l.y,l.x); p=jaw.xy+r*vec2(cos(a),sin(a)); return 0.;
}
float swell(float x){ return belly*26.*smoothstep(415.,520.,x)*smoothstep(655.,560.,x)+eggs*smoothstep(375.,460.,x)*smoothstep(572.,505.,x); }                          // 볼록한 배
float waist(float x){ return girl.x*6.5*smoothstep(190.,300.,x)*smoothstep(500.,380.,x); }                           // 암컷의 가는 꼬리자루
// 산란관: 배지느러미와 뒷지느러미 사이의 작고 흰 돌기
vec4 papilla(vec4 c,vec2 p){
  if(girl.y<.5) return c; vec2 k=p-vec2(540.,suit>.5?pelv.w:361.); 
  k=vec2(k.x+k.y*.35,k.y); float d=length(k/vec2(5.4,10.)); vec4 w=vec4(mix(vec3(.99,.97,.93),vec3(.86,.78,.72),smoothstep(.35,1.,d+k.x*.05)),1.)*smoothstep(1.12,.88,d); return w+c*(1.-w.a);
}
// 아픈 모습: 소금알 같은 흰 점, 고운 금빛 가루, 조금 해진 지느러미 끝
vec4 ail(vec4 c,vec2 s){
  if(ill.x+ill.y+ill.z<.01||c.a<.01) return c;
  vec4 m=textureLod(tex,s/size,max(0.,-log2(scale)));
  if(ill.z>0.&&m.r>.45){ float cut=ill.z*(17.*smoothstep(.35,.8,n(s*.05+3.))+7.*n(s*.16+9.)), e=1.6; c*=smoothstep(cut-e,cut+e,m.b*255.+.5); }
  if(ill.y>0.){ float g=smoothstep(.62,.8,h(floor(s/2.2)))*smoothstep(.3,.62,n(s*.028+20.)+ill.y*.25); c.rgb=mix(c.rgb,vec3(.93,.76,.36)*c.a,g*ill.y*.6*(1.-.55*m.r)); }
  if(ill.x>0.){ vec2 q=s/21., i=floor(q); vec2 o=vec2(h(i+.7),h(i+5.3)); float on=step(1.-ill.x*.62,h(i+11.1)), d=length((fract(q)-.2-.6*o)*21.);
    float w=smoothstep(3.1,1.7,d); c.rgb=mix(c.rgb,vec3(.98,.97,.94)*c.a,on*w*.92); }
  return c;
}
vec3 gullet(float k){ return mix(vec3(.25,.10,.13),vec3(.62,.30,.32),k); }        // 입안. k가 1이면 혀 쪽
float vivid(vec3 c){ return smoothstep(.3,.6,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))); }
vec3 deep(vec3 c,float u){ return mix(c,mix(c*c*.62,c,smoothstep(.15,1.1,u)),vivid(c)); }   // 버터플라이의 빛깔 있는 끝은 바깥으로 갈수록 짙다. 희거나 까만 끝은 그대로
float soot(vec3 c){ float hi=max(pig.r,max(pig.g,pig.b)); if(edgec.r<.1&&pig.r>.5) return .8*smoothstep(.26,.10,dot(c,vec3(.3,.6,.1))); return smoothstep(.34,.05,hi)*smoothstep(.13,.08,hi-min(pig.r,min(pig.g,pig.b)))*smoothstep(.36,.10,dot(c,vec3(.3,.6,.1))); }   // 검은 색소가 얼마나 짙은가. 블랙은 절반쯤, 멜라노는 1. 초콜릿 같은 색과 밝은 무늬, 광택 자리는 0
vec3 tone(vec3 c,float s){                                   // 원래 그림의 명암과 붓자국을 새 색에 입힌다
  float l=dot(c,vec3(.3,.6,.1)), k=soot(c);                    // 짙은 검정은 밝은 붓자국과 물 번짐을 덜 받아 잿빛으로 뜨지 않는다
  vec3 d=c*pow(max(s,.02),1.25);
  if(s>1.) d=mix(c,vec3(1.),clamp((s-1.)*(sty==0?.85:.7),0.,.75)*(1.-.84*k));
  return d+(1.-l)*.12*max(0.,s-.75)*(1.-.45*k);
}
// 가까운 점까지의 거리, 두 번째 거리, 점마다 다른 번호 둘
vec4 cell(vec3 p){
  vec3 g=floor(p-.5); vec4 r=vec4(9.,9.,0.,0.);
  for(int i=0;i<8;i++){ vec3 c=g+vec3(i&1,(i>>1)&1,i>>2); vec3 o=vec3(h3(c+.31),h3(c+7.77),h3(c+19.13));
    float d=length(c+.5+(o-.5)*.75-p); if(d<r.x) r=vec4(d,r.x,o.x,h3(c+41.7)); else r.y=min(r.y,d); }
  return r;
}
// 비늘. 몸의 자리를 그 비늘의 가운데로 옮겨, 색이 비늘 한 장씩 바뀌게 한다. rim은 비늘 가장자리(0~1)
// scd: 비늘 가운데가 0, 가장자리가 1. scl: 비늘 안의 자리. 한 점에서 여러 번 부르므로 마지막 답을 기억해 둔다
float scd=0., memR=0.; vec2 scl=vec2(0.); vec3 memP=vec3(-1e5), memC=vec3(0.);
vec2 scaleSize(){ return vec2(12.,16.); }
vec3 scaleAt(vec3 P,out float rim){
  if(P==memP){ rim=memR; return memC; }
  vec2 w=scaleSize(), k=(P.xy-vec2(0.,275.))/w, c=vec2(0.); float row=floor(k.y), best=9.;   // 줄마다 반 칸 어긋난, 위아래가 뾰족한 잎 모양
  for(int i=-1;i<2;i++){ float y=row+float(i), o=.5*mod(y,2.), x=floor(k.x-o)+.5+o; for(int j=-1;j<2;j++){ vec2 q=vec2(x+float(j),y+.5), f=abs(k-q)*vec2(1.,.6); float d=f.x*sqrt(f.x)+f.y*sqrt(f.y); if(d<best){ best=d; c=q; } } }
  scd=pow(best,.667)*2.; scl=k-c; rim=smoothstep(HX+12.,HX-16.,P.x)*smoothstep(.66,1.02,scd);
  memP=P; memR=rim; memC=P.x>HX?P:vec3(c*w+vec2(0.,275.),P.z); return memC;
}
// 반짝이층: 무리 안쪽은 비늘을 꽉 채우고, 끝으로 갈수록 한 장 안의 반짝이는 자리가 작아져 별 같은 점이 된다. x는 켜진 세기(0보다 작으면 꺼짐), far는 꽉 차는 세기
float spark(float x,float far){ if(memP.x>HX) return smoothstep(0.,far*.5,x); float z=.40+.85*smoothstep(0.,far,x); return step(0.,x)*smoothstep(z+.10,z-.10,scd); }
// 지느러미살이 모이는 점(xy), 살의 촘촘함(z), 그 점에서 지느러미 뿌리까지의 거리(w). 꼬리, 등, 배 지느러미가 다르다
vec4 rootAt(vec2 s){ if(s.x>512.&&s.y>262.&&s.y<350.) return vec4(606.,300.,9.,12.); if(s.y>270.&&s.x>545.-(s.y-355.)*.4) return vec4(650.,245.,34.,120.); return s.x<332.&&textureLod(zone,s/size,0.).r>.5?vec4(345.,264.,13.,30.):s.y<270.?vec4(470.,250.,14.,45.):vec4(700.,-450.,110.,835.); }
// 지느러미살. x는 살의 번호, y는 뿌리에서 떨어진 거리
vec2 rayAt(vec2 s){ vec4 k=rootAt(s); vec2 c=s-k.xy; float a=k.w<40.?atan(-c.y,-c.x):k.w<60.?atan(c.x,-c.y):atan(c.x,c.y); return vec2(a*k.z+(k.w<40.?100.:k.w<60.?200.:400.),length(c)-k.w); }
// 크라운테일: 살과 살 사이의 막이 끝에서부터 파인다. 뿌리 쪽 막은 이어져 있다. 돌려주는 값은 파인 가장자리까지의 거리(0보다 작으면 빈 물)
float notch(float q,float deep,float R,float y,float wide){          // 살 사이의 파임 하나. q는 살 가운데가 0, 막 가운데가 1
  float at=R-deep*(1.-pow(1.-q,2.2)), side=(1.-pow(clamp(1.-(R-y)/max(deep,1.),0.,1.),.4545)-q)*wide;   // 살 옆 가장자리까지
  return y<R-deep?max(at-y,side):min(side+.7,(R-y)*.5+.7);
}
vec3 shard=vec3(0.);                                           // 얼음 기둥 안의 자리: 좌우(-1~1), 뿌리에서 끝(0~1), 번호
float under=0.;                                                // 크로스 레이에서 위에 겹친 살의 그늘
float lastRay(vec2 s){ vec4 k=rootAt(s); vec2 r=rayAt(s); return k.z>60.?(r.x-354.)*(r.y+k.w)/k.z:99.; }   // 뒷지느러미의 온전한 맨 뒤 살까지. 그 뒤는 그림에서 꼬리에 가려 반쪽만 남은 살이라 그리지 않는다(0보다 작다)
float crown(vec2 s){
  if(s.x>306.&&s.x<345.&&textureLod(zone,s/size,0.).r>.5&&(cut>.6?abs(s.y-264.)>mix(46.,28.,smoothstep(306.,340.,s.x)):s.x>326.&&s.y>299.)) return -9.;   // 몸 밑으로 들어가는 꼬리 뿌리의 모서리. 꼬리가 길면 몸 밖으로 네모나게 비어져 나왔다
  if(s.y>270.&&s.x>545.-(s.y-355.)*.4) return 99.;               // 배 앞의 긴 지느러미는 그대로
  if(s.y<270.&&s.x>502.||s.x>296.&&s.y>221.&&s.y<312.) return s.y>285.&&s.x>328.&&textureLod(zone,s/size,0.).r<.5&&lastRay(s)<0.?-9.:99.;
  float end=lastRay(s); if(end<=0.) return -9.;
  float seam=s.x<340.&&(s.y<206.||s.y>325.)?textureLod(zone,s/size,2.6).r:0.; if(seam>.02&&seam<.98) return -9.;   // 꼬리와 등지느러미가 맞닿은 자리의 선은 지운다
  vec4 k=rootAt(s); vec2 r=rayAt(s), d=normalize(s-k.xy); float left=0., tail=k.w<40.?1.:0.;
  for(int i=1;i<52;i++){ vec2 p=s+d*float(i)*5.; if(p.x<1.||p.y<1.||p.x>size.x-1.||p.y>size.y-1.) break; if(textureLod(tex,p/size,0.).a>.5&&abs(textureLod(zone,p/size,0.).r-tail)<.5) left=float(i)*5.; }   // 이 살의 끝까지 남은 길이
  if(rays>.5) for(int i=0;i<4;i++){ vec2 p=s+d*(left+1.); if(textureLod(tex,p/size,0.).a>.5&&abs(textureLod(zone,p/size,0.).r-tail)<.5) left+=1.; }   // 비스듬한 살의 가장자리가 톱니처럼 되지 않게 한 칸씩 마저 잰다
  float miss=0.; for(int i=1;i<40;i++){ float b=r.y-float(i)*5.; if(b<(tail>.5?45.:0.)) break; vec2 p=s-d*float(i)*5.; miss+=textureLod(tex,p/size,0.).a>.5&&abs(textureLod(zone,p/size,0.).r-tail)<.5?0.:1.; } if(miss>1.5) return -9.;   // 뿌리와 이어지지 않은 조각은 지운다
  bool fine=cut<.6&&k.z<60.; float id=fine?r.x+.5:r.x*.5, q=abs(fract(id)-.5)*2., R=max(r.y+left,20.);
  if(tail>.5&&cut>9.) R=min(R,mix(215.,4.,smoothstep(.90,1.05,(r.x-100.)/k.z)));     // 꼬리 맨 위의 살은 등지느러미 뒤로 짧아진다
  
  float deep=cut*R*(cut<.6?.48+.05*(h(vec2(floor(id),seed))-.5):.56+.12*(h(vec2(floor(id+.5),seed))-.5)), wide=(r.y+k.w)/k.z*(fine?.5:1.);
  if(myth==1){                                                 // 얼음 결정: 곧고 뾰족한 삼각 기둥. 긴 것과 짧은 것이 번갈아 난다
    float i=floor(id), tall=mod(i,2.)<.5?1.:.80+.06*h(vec2(i,seed)), Q=R*tall, d1=Q*(tail>.5?.50:.42), e=clamp((r.y-Q+d1)/d1,0.,1.), w=(1.-e)*1.02; w+=.10*smoothstep(.06,.0,abs(e-.34))*(1.-e)+.09*smoothstep(.05,.0,abs(e-.58));
    shard=vec3((fract(id)-.5)*2.,clamp(r.y/Q,0.,1.),i); return r.y<Q-d1?max(Q-d1-r.y,(w-q)*wide):min((w-q)*wide,(Q-r.y)*.5+.4); }
  if(rays>.5&&tail>.5){                                        // 더블과 크로스는 이웃한 살 둘이 한 쌍이다. x는 쌍의 가운데에서 떨어진 정도, e는 막이 끝난 곳(0)에서 살 끝(1)까지
    float n=3.25, i=clamp((112.-r.x)/n,.02,7.98), x=(fract(i)-.5)*2., on; wide*=n*.5; deep=cut*R*((rays>1.5?.55:.56)+.08*(h(vec2(floor(i),seed))-.5)); float e=clamp((r.y-R+deep)/deep,0.,1.);
    if(rays>1.5){                                              // 크로스 레이: 막에서 나온 두 살이 서로를 향해 휘어, 사이에 물방울 같은 틈을 남기고 끝에서 엇갈린다
      float c=.5*cos(2.5*pow(e,1.2)), w=mix(.52,.215,1.-pow(1.-min(1.,e/.5),2.2))*(1.-pow(e,2.6)), a=(w-abs(x-c))*wide, b=(w-abs(x+c))*wide; on=max(a,b); under=b>0.&&e>.3?smoothstep(-4.5,-.5,a)*step(a,0.):0.;
    } else {                                                   // 더블 레이: 두 살이 나란히 붙어 막 밖으로 길게 나오고, 끝에서만 제비 꼬리처럼 갈라진다
      float p=smoothstep(.62,1.,e), c=mix(.17,.33,p), w=.17*(1.-p)+.02, out1=max(c+w,1.-.66*(1.-pow(1.-min(1.,e/.5),2.5))); on=min(out1-abs(x),e>.62?abs(x)-c+w:9.)*wide;
    }
    return r.y<R-deep?max(R-deep-r.y,on):min(on+.4,(R-r.y)*.5+.7);
  }
  return min(end,notch(q,deep,R,r.y,wide));
}
// 지느러미 그림에서 읽은 [명암, 테두리 안(1)]. x가 0보다 작으면 그림이 없는 자리. 뿌리에서 끝까지를 0~1로 보고 읽어서 길이가 달라져도 그림이 잘리지 않는다
vec2 plume(vec2 s){
  vec4 k=rootAt(s); if(k.z>30.&&k.z<40.||k.z<10.) return vec2(-1.); vec2 r=rayAt(s), d=normalize(s-k.xy); float left=0., tail=k.w<40.?1.:0.; if(rays>3.5&&tail<.5) return vec2(-1.);
  for(int i=1;i<52;i++){ vec2 p=s+d*float(i)*5.; if(p.x<1.||p.y<1.||p.x>size.x-1.||p.y>size.y-1.) break; if(textureLod(tex,p/size,0.).a>.5&&abs(textureLod(zone,p/size,0.).r-tail)<.5) left=float(i)*5.; }
  for(int i=0;i<4;i++){ vec2 p=s+d*(left+1.); if(textureLod(tex,p/size,0.).a>.5&&abs(textureLod(zone,p/size,0.).r-tail)<.5) left+=1.; }
  float b=tail>.5?30.:k.w<60.?45.:30., R=max(r.y+left+b,60.), t=(r.y+b)/R, u;
  float row=tail>.5?(rays>3.5?3.:0.):k.w<60.?1.:2.; if(tail<.5||rays>3.5) t=clamp(r.y/max(r.y+left,1.),0.,1.);
  if(tail>.5) u=.5-(r.x-100.)/13./(rays>3.5?2.5:2.62); else if(k.w<60.) u=clamp(((r.x-200.)/14.+1.4)/1.95,0.,1.); else u=clamp((r.x-344.)/37.,0.,1.);
  vec4 q=textureLod(quill,vec2(clamp(u,.004,.996),(row+clamp(t*.985,.008,.99))/4.),.7); return vec2(q.r,tail>.5&&r.y<34.?1.:q.a);
}
float streak(vec2 s,float many,float len,float k){
  vec2 r=rayAt(s); float id=floor(r.x), one=h(vec2(id,seed+k)), two=h(vec2(id,seed+k+5.)), fan=fbm(vec2(id*.17+seed+k,k)), ext=len*(.45+.75*two), t=clamp(r.y/ext,0.,1.), wide=.5*(1.-t*t)+.04, x=abs(fract(r.x)-.5);
  return step(1.-many,fan*.75+one*.5-.12)*step(r.y,ext)*smoothstep(wide+.03,wide-.09,x);
}
// 무늬. x는 첫째 색, y는 둘째 색이 덮는 정도. 실제 베타처럼 몸에서는 비늘 한 장씩, 지느러미에서는 살을 따라 색이 갈린다
// pa: 크기, 방향, 늘어남, 넓이 / pb: 휘어짐, 둘째 색의 양, 나타나는 곳, 지느러미
vec2 saddle(vec3 P,float one){ float mid=mix(425.,600.,pa.y), wide=mix(46.,92.,pa.w)*mix(.80,1.12,smoothstep(330.,215.,P.y)), w=(n3(P*vec3(.022,.022,.015)+seed)-.5)*64.+12.*(one-.5); return vec2(smoothstep(6.,-6.,abs(P.x-mid)-wide+w),0.); }
vec2 marks(vec3 P,float fin,out float rim){
  rim=0.; float e=.02, two=pb.y, a=0., b=0.;
  #define S(t,x) smoothstep((t)-e,(t)+e,x)
  if(pat==7&&fin>.5) return vec2(0);                             // 야생형의 지느러미는 살을 따라 푸른 줄기만 뻗는다
  if(pat==8){                                                    // 그리즐: 붓으로 턴 듯 곱고 짧은 얼룩. 비늘 경계와 상관없이 몸 길이로 스친다. 지느러미에서는 살을 따라 끊긴다
    vec3 c=fin>.5?vec3(0.):scaleAt(P,rim); float k, k2, w=.07;
    if(fin>.5){                                                  // 지느러미에서는 점이 아니라 살을 따라 긴 붓 자국으로 물들고, 옆 살과도 이어져 구름처럼 짙고 옅다
      vec2 r=rayAt(P.xy); float id=floor(r.x*2.), hair=h(vec2(id,seed+5.)), low=fbm(vec2(id*.08+seed,r.y*.008)), low2=fbm(vec2(id*.07+seed+30.,r.y*.007+7.)), run=n(vec2(id*7.3+seed,r.y*.022+hair*9.)); w=.20;
      k=low*.62+run*.26+hair*.12; k2=low2*.66+run*.20+(1.-hair)*.14; }
    else { k=n3(vec3(c.x*.026,c.y*.04,c.z*.04+seed))*.46+h3(floor(c*.37)+seed)*.30+n3(vec3(P.x*.12,P.y*.34,P.z*.14+seed+9.))*.24; k2=n3(vec3(c.x*.03,c.y*.045,c.z*.045+seed+40.))*.56+h3(floor(c*.41)+seed+19.)*.40; w=.17; }   // 몸: 비늘 한 장씩 옅고 짙은 가루를 뿌린 듯. 군데군데 모이고 등이 더 짙다
    float wide=mix(.55,.45,pa.w); b=smoothstep(wide-w,wide+w,k+(fin>.5?-.02:.06*smoothstep(330.,215.,P.y)))*(fin>.5?.62:mix(1.,.45,smoothstep(655.,690.,P.x))); a=smoothstep(.60-w,.60+w,k2)*.8; return vec2(a,b);
  }
  if(fin>.5){
    if(fine>3.5){ float w=rootAt(P.xy).w; vec3 q0=vec3(rayAt(P.xy).x*14.,0.,0.); return w<40.||w>100.&&w<200.?vec2(0.):vec2(smoothstep(8.,-8.,abs(P.x-mix(425.,600.,pa.y)+(w<60.?26.:0.))-mix(52.,96.,pa.w)+(n3(q0*.05+seed)-.5)*40.),0.); }
    if(fine>1.5&&fine<2.5){ float w=rootAt(P.xy).w; return vec2(0.,w>40.&&w<60.?.97:0.); }   // 색 자리가 우연히 등지느러미에만 몰린 아이
    bool gather=cello>3.5&&pat<3; if(pb.w<(gather?.06:.18)) return vec2(0);   // 셀로판 다섯에 셋은 색 조각이 뿌리 쪽에 모이고 바깥이 맑다. 나머지는 끝까지 흩어진다
    vec2 r=rayAt(P.xy); float id=floor(r.x), one=h(vec2(id,seed)), part=mix(.5,1.6,pa.x), g=fbm(vec2(id*.15*part+seed,r.y*.007+one*.25+off.x)), g2=fbm(vec2(id*.18*part+seed+40.,r.y*.008+one*.3+off.y)), e=.05;
    if(pat==3) return pb.w<.5?vec2(0):vec2(streak(P.xy,.55+.35*pa.w,115.+75.*pb.y,11.)*.95,0.);     // 드래곤: 은빛이 뿌리에서 살을 따라 줄기로 뻗고 막과 끝은 제 색
    if(pat==5) return vec2(0.,streak(P.xy,.30+.35*pa.w,125.,11.)*.95);   // 사무라이: 갑옷의 은빛이 지느러미 뿌리에서 줄기로 뻗는다
    if(pat>4) return vec2(0);                                    // 단정은 지느러미에 무늬가 없다
    if(pat==4&&fine>.5&&fine<1.5){ float y=r.y/9.+one*3., k=h(vec2(id*1.7+floor(y)*3.1,seed+13.)), z=mix(.20,.44,h(vec2(id+floor(y)*5.3,seed+17.))); vec2 o=vec2(fract(r.x)-.5,fract(y)-.5); return vec2(0.,step(.42,k)*smoothstep(z+.10,z-.08,length(o))*.95); }   // 네뷸라의 지느러미는 줄기 대신 잔 별이 살을 따라 흩어진다
    if(pat==4){ a=0.; b=streak(P.xy,.5+.3*pa.w,175.,11.)*.95; return vec2(a,b); }
    float out1=0.; if(gather){ float far=textureLod(tex,P.xy/size,0.).b*255., t=clamp(r.y/max(r.y+far,1.),0.,1.); out1=.30*smoothstep(.42,.82,t+.14*(one-.5))-.15*smoothstep(.55,.25,t); }
    a=S(mix(.56,.44,pa.w)+out1,g+.2*(one-.5)); b=S(mix(.62,.46,two)+out1,g2+.2*(h(vec2(id,seed+3.))-.5)); return vec2(a,b);
  }
  vec3 c=scaleAt(P,rim); if(glass>1.5&&(pat==1||pat==2)){ e=.075; c=mix(c,P,.6); } vec3 q=(c-vec3(500.,270.,0.))*vec3(1.25,.85,1.4)*.0128/mix(.6,1.35,pa.x)+off; float one=h3(floor(c*.37)+seed);
  q+=(vec3(n3(q*1.3+11.),n3(q*1.3+23.),n3(q*1.3+37.))-.5)*pb.x; float back=smoothstep(330.,215.,P.y);
  if(pat==1){ a=S(mix(.58,.44,pa.w),fbm3(q*1.15)+.07*(one-.5)); b=S(mix(.72,.56,two),fbm3(q*1.6+50.)+.1*(one-.5)); }
  if(pat==2&&fine>3.5) return saddle(P,one);
  if(pat==2){ vec3 u=(P-vec3(500.,270.,0.))*vec3(1.25,.85,1.4)*.0128/mix(.6,1.35,pa.x)+off; u+=(vec3(n3(u*1.3+11.),n3(u*1.3+23.),n3(u*1.3+37.))-.5)*pb.x; a=smoothstep(-e*2.5,e*2.5,fbm3(u*1.1)+.05*(one-.5)-mix(.60,.47,pa.w));   // 붉은 색소는 비늘 경계를 넘어 번진다
    b=S(mix(.66,.53,two),fbm3(q*1.3+30.)+.12*(one-.5));
    if(h(vec2(seed,8.3))<.45) b=S(mix(.71,.60,two),n3(q*3.4+30.)*.8+.2*one+.08*back); }   // 까만 도트 코이: 비늘 몇 장씩 모인 작은 점이 등에 흩어진다
  if(pat==4){ float g=smoothstep(.42,.78,n3(q*1.7+5.)+.16*back+.12*smoothstep(560.,380.,P.x)); b=spark(one-1.+mix(.05,.12,pa.w)+g*mix(.32,.66,pa.w),.42); a=S(.93,h3(floor(c*.41)+seed+9.))*step(.4,two);
    if(fine>.5&&fine<1.5&&P.x<656.){ float k=h3(floor(c*.43)+seed+21.), z=mix(.26,.50,h3(floor(c*.47)+seed+5.)); b=max(b*step(.80,h3(floor(c*.39)+seed+31.)),step(.16,k)*smoothstep(z+.10,z-.08,scd)*.95); } }   // 네뷸라: 큰 칩은 몇 장뿐이고, 거의 모든 비늘에 잔 칩이 고르게 박힌다
  if(pat==9){ float g=smoothstep(.44,.72,n3(q*2.1+5.)+.20*back+.12*smoothstep(600.,660.,c.x)-.10*smoothstep(600.,420.,c.x)); b=spark(one-1.+mix(.04,.08,pa.w)+g*mix(.30,.52,pa.w),.42)*smoothstep(6.,-6.,c.x-728.+.9*max(0.,c.y-296.)); }   // 블랙맘바: 흰 비늘이 등과 머리에 작은 점으로 흩어진다. 사무라이처럼 한 덩어리로 덮이지 않는다
  if(pat==3){ a=smoothstep(4.,-4.,c.x+34.*(n3(q*1.6)-.5)+18.*(one-.5)-(mask==1?752.:mix(688.,722.,pa.z))+.9*max(0.,c.y-292.));   // 뺨을 지나 눈 둘레에서 한 장씩 드문드문해지고 입과 턱은 제 색
    a*=1.-S(mix(.80,.66,two),fbm3(q*1.4+50.)+.1*(one-.5)); }
  if(pat==5){ float line=c.x<500.?mix(222.,252.,smoothstep(320.,500.,c.x)):mix(252.,mix(286.,322.,smoothstep(628.,650.,c.x)),smoothstep(500.,640.,c.x)), d=.1;   // 사무라이: 갑옷 비늘이 머리와 등에만 덮인다
    a=smoothstep(-d,d,line+14.*(pa.w-.5)-c.y+44.*(n3(q*1.5)-.5)+20.*(one-.5))*smoothstep(4.,-4.,c.x+16.*(one-.5)-722.+.9*max(0.,c.y-296.)); }
  if(pat==6){ vec3 k=(P-vec3(636.+10.*(pa.y-.5),222.,0.))/vec3(52.,62.,46.); float d=.09; a=smoothstep(d,-d,length(k)-mix(.92,1.2,pa.w)-.42*(n3(P*.05+off)-.5)); }   // 단정: 정수리의 붉은 점 하나
  if(pat==7){                                                    // 야생형: 비늘마다 청록 점이 하나씩 줄지어 있고, 아가미 덮개에는 점 대신 붉은 세로줄 둘
    float z=(mix(.42,.80,.55*pa.w+.45*one)+kinSpot.x)*smoothstep(338.,300.,P.y)*smoothstep(636.,600.,P.x); if(P.x<640.&&h3(floor(c*.41)+seed+9.)>.07) b=smoothstep(z+.10,z-.10,scd);
    float bow=.0035*(P.y-290.)*(P.y-290.), y=smoothstep(256.,264.,P.y)*smoothstep(326.,316.,P.y), x1=abs(P.x-650.+bow), x2=abs(P.x-634.+bow); float x3=abs(P.x-628.+bow); if(kin.x>0.) a=y*max(smoothstep(4.6,2.4,x1)*smoothstep(.18,.34,n(vec2(P.y*.16,seed))),smoothstep(9.5,6.,x3))*.97; else a=y*smoothstep(5.2,2.6,min(x1,x2))*.92;   // 야생 종은 앞줄이 가늘고 끊기며, 덮개 뒤쪽 줄이 넓다
    if(kin.w>0.){ vec2 g=(P.xy-vec2(604.,250.))/vec2(11.,10.); g.x+=.5*mod(floor(g.y),2.); vec2 k=abs(fract(g)-.5)*2.; float d=pow(k.x*k.x*k.x+k.y*k.y*k.y,.3333), on=smoothstep(250.,257.,P.y)*smoothstep(331.,324.,P.y)*smoothstep(612.,618.,P.x)*smoothstep(664.,657.,P.x+bow); a=mix(a,on*smoothstep(1.02,.78,d)*.95,kin.w); }   // 스마라그디나: 줄이 아니라 비늘판이 덮개를 덮는다
    b*=1.-a;
    if(kinFar>0){ a=0.; b=0.; if(kinFar==1){ vec2 k=(P.xy-vec2(452.,272.))/vec2(27.,25.); float r=length(k)+.16*(one-.5); b=smoothstep(1.05,.88,r)*smoothstep(.95,.62,scd); }
      float male=kin.y, body=smoothstep(306.,318.,P.x)*smoothstep(640.,612.,P.x), bow=.0035*(P.y-290.)*(P.y-290.), up=smoothstep(256.,262.,P.y)*smoothstep(324.,316.,P.y);
      if(kinFar==8||kinFar==11||kinFar==12){ float w=6.5, x1=abs(P.x-655.+bow), x2=abs(P.x-630.+bow); a=up*smoothstep(w+1.5,w-1.5,min(x1,x2))*.95; }          // 헨드라: 뺨의 붉은 줄 둘
      if(kinFar==8){ float z=mix(.40,.74,male)+.10*one; b=body*smoothstep(z+.10,z-.12,scd); }                                                                   // 헨드라: 옆구리 비늘이 모두 청록으로 빛난다
      if(kinFar==9){ float z=.50; b=body*step(.62,one)*smoothstep(z+.12,z-.12,scd)*.55; }                                                                       // 페르세포네: 까만 몸에 푸른 비늘이 드문드문
      if(kinFar==7){ float z=mix(.55,1.0,male)+.12*one-.30*smoothstep(245.,215.,P.y); b=smoothstep(306.,318.,P.x)*step(P.x,656.)*smoothstep(z+.12,z-.12,scd); }   // 안투타: 온몸이 청록 비늘로 덮인다
      if(kinFar==12){ float z=mix(.34,.50,male)*smoothstep(226.,268.,P.y)+.10*one; b=body*smoothstep(z+.12,z-.10,scd); }                                     // 포이르스키: 옆구리 아래쪽이 초록으로 빛난다
      if(kinFar==16||kinFar==17){ vec2 k=(P.xy-vec2(kinFar==16?478.:452.,272.))/(kinFar==16?vec2(82.,17.):vec2(44.,20.)); float r=length(k)+.22*(one-.5); b=mix(.35,1.,male)*(smoothstep(1.08,.84,r)*smoothstep(.95,.62,scd)); }   // 코키나: 길게 뻗은 푸른 비늘 무리, 우베리스: 초록 비늘 무리
      if(kinFar==18){ float z=mix(.36,.58,male)*smoothstep(205.,275.,P.y)+.12*one; b=body*smoothstep(z+.12,z-.12,scd); }   // 벨리카: 배로 갈수록 풀빛 비늘
      if(kinFar==21){ float z=mix(.26,.48,male)*smoothstep(590.,470.,P.x)+.08*one; b=body*smoothstep(z+.10,z-.12,scd)*.85; }                                   // 제이드: 몸 뒤쪽의 푸른 비늘
      if(kinFar==13||kinFar==23){ float z=kinFar==13?.48:mix(.50,.74,male); b=smoothstep(306.,318.,P.x)*step(P.x,656.)*step(kinFar==13?.45:.30,one)*smoothstep(z+.12,z-.12,scd)*(kinFar==13?.7:.9); }   // 스트로히: 옅은 푸른 비늘, 미다스: 금빛 비늘
      if(kinFar==26){ vec2 k=(P.xy-vec2(470.,272.))/vec2(26.,14.); float r=length(k)+.22*(one-.5); b=mix(.35,.95,male)*(smoothstep(1.08,.84,r)*smoothstep(.95,.62,scd)); }   // 리비다: 옆구리의 작은 초록 점
      if(kinFar==27){ float z=mix(.26,.42,male)+.12*one; b=smoothstep(306.,318.,P.x)*step(P.x,656.)*smoothstep(z+.10,z-.12,scd); }                                                                                                        // 시모룸: 짙은 몸의 비늘마다 초록 점
      if(kinFar==24){ float z=mix(.30,.46,male)*smoothstep(210.,250.,P.y)+.08*one; b=body*smoothstep(z+.10,z-.12,scd)*.8; }                                                                                                                 // 우니마쿨라타: 옅은 푸른 비늘
      if(kinFar==25) b=male>.8?step(.70,one)*step(430.,P.x)*step(P.x,640.)*smoothstep(.65,.42,scd)*.9:0.;                                                                                                                               // 와세리: 수컷 앞몸에 금빛 비늘 몇 개
      b*=1.-a; } }   // 브라우노룸: 몸 가운데의 초록 비늘 한 무더기
  if(pat<3){                                                     // 등이나 뒤쪽에만 나오거나 머리만 비는 아이도 있다
    float r=pb.z, k=(n3(q*1.7+70.)-.5)*60.+20.*(one-.5), m=1., d=5.;
    if(r>.86) m=smoothstep(d,-d,P.x-650.+k); else if(r>.74) m=smoothstep(d,-d,P.x-570.+k); else if(r>.62) m=smoothstep(d,-d,P.y-290.+k);
    if(fine>1.5&&fine<2.5){ m=smoothstep(d,-d,P.y-226.+k); a*=m; }   // 등지느러미에만 몰린 아이는 몸에도 등에만 몇 점
    if(pat==2) b*=m; else { a*=m; b*=m; } }
  return vec2(a,b);
}
vec3 afar(vec3 c,vec3 P){                                          // 먼 종의 몸: 브라우노룸은 초록 점 둘레가 어둡고, 마크로스토마는 뺨의 주홍 무늬를 검정이 두른다
  float e=.14, w=(n3(P*.06+seed)-.5)*.22;
  if(kinFar==1){ float r=length((P.xy-vec2(452.,272.))/vec2(27.,25.)); return mix(c,c*.30,smoothstep(1.12+e,1.12-e,r+w)*.9); }
  if(kinFar==3){ float y=abs(P.y-(258.+.02*(P.x-450.))), y2=abs(P.y-292.); return mix(c,c*.62,smoothstep(9.,3.,min(y,y2))*smoothstep(330.,370.,P.x)*.75); }
  if(kinFar>3){ float male=kin.y, back=smoothstep(262.,226.,P.y+30.*w), head=smoothstep(640.,690.,P.x+60.*w), cut=e*1.2;
    if(kinFar==4){ c=mix(c,vec3(.42,.27,.12),max(back*.6,head*.85)); vec2 k=(P.xy-vec2(612.,300.))/vec2(23.,34.); return mix(c,vec3(.07,.05,.05),smoothstep(1.+cut,1.-cut,length(k)+w)*mix(.0,.96,smoothstep(.55,1.,male))); }      // 칸노이데스: 올리브빛 머리, 아가미 뒤의 검은 얼룩
    if(kinFar==5){ float y0=abs(P.y-(252.+.02*(P.x-450.))), y1=abs(P.y-(276.+.02*(P.x-450.))), y=min(y0,y1), k=smoothstep(9.,4.,y); c=mix(c,vec3(.70,.48,.24),smoothstep(17.,11.,y1)*.35); c=mix(c,vec3(.20,.10,.06),k*.80); return mix(c,vec3(.80,.58,.22),smoothstep(300.,315.,P.y)*smoothstep(612.,630.,P.x)*smoothstep(690.,670.,P.x)*.55); }   // 디미디아타: 길게 뻗은 어두운 줄 둘, 금빛 뺨
    if(kinFar==6) return mix(c,c*vec3(.72,.62,.6),back*.45);
    if(kinFar==7){ c=mix(c,vec3(.24,.20,.13),back*.5); return mix(c,irid*.92,smoothstep(604.,660.,P.x+70.*w)*mix(.15,.80,male)*(1.-back*.6)); }                                                                      // 안투타: 얼굴도 청록 가면
    if(kinFar==8) return mix(c,vec3(.36,.13,.12),head*.6);
    if(kinFar==10){ float q=fract((P.x+6.*sin(P.y*.05))/44.), bar=smoothstep(.30,.18,abs(q-.5)), on=smoothstep(335.,350.,P.x)*smoothstep(610.,590.,P.x)*smoothstep(228.,244.,P.y)*smoothstep(336.,318.,P.y);
      c=mix(c,vec3(.27,.14,.08),max(back*.75,head*.8)); c=mix(c,mix(vec3(.30,.16,.10),vec3(.80,.12,.07),male*(1.-bar)),on*mix(.55,.88,male)*max(bar,male*.8)); vec2 k=(P.xy-vec2(636.,290.))/vec2(13.,32.); return mix(c,vec3(.08,.06,.05),smoothstep(1.+cut,1.-cut,length(k)+w)*.92); }                         // 루브라: 붉고 어두운 가로줄, 뺨의 검은 막대
    if(kinFar==12) return mix(c,vec3(.36,.22,.11),max(back,head)*.5);
    if(kinFar==26) c=mix(c,vec3(.20,.06,.08),back*.5);
    if(kinFar==13||kinFar==26){ float bow=.0035*(P.y-290.)*(P.y-290.), q=min(abs(P.x-655.+bow),abs(P.x-630.+bow)); return mix(c,vec3(.95,.74,.22),smoothstep(8.,5.,q)*smoothstep(256.,262.,P.y)*smoothstep(324.,316.,P.y)*mix(.7,.95,male)); }   // 스트로히와 리비다: 뺨의 줄이 금빛
    if(kinFar==14) return mix(c,vec3(.50,.12,.09),back*.4);
    if(kinFar==15){ c=mix(c,vec3(.22,.12,.08),max(back*.55,head*.9)); vec2 k=(P.xy-vec2(618.,296.))/vec2(36.,44.); return mix(c,vec3(.06,.04,.05),smoothstep(1.+cut,1.-cut,length(k)+w)*.96*smoothstep(.55,1.,male)); }      // 알비마르기나타: 어두운 머리와 큰 검은 얼룩
    if(kinFar==16) return mix(c,vec3(.42,.30,.26),back*.5);
    if(kinFar==18) return mix(c,vec3(.27,.18,.09),max(back,head*.7)*.6);
    if(kinFar==19){ float q=fract((P.x+5.*sin(P.y*.06))/25.), bar=smoothstep(.30,.18,abs(q-.5)), on=smoothstep(325.,340.,P.x)*smoothstep(625.,605.,P.x)*smoothstep(246.,262.,P.y);
      c=mix(c,vec3(.34,.24,.15),back*.6); c=mix(c,kin.z>.5?c*.66:vec3(.13,.09,.08),bar*on*(kin.z>1.5?.30:mix(.35,.85,male))); return mix(c,irid,smoothstep(1.+cut,1.-cut,length((P.xy-vec2(640.,300.))/vec2(34.,30.))+w)*mix(.2,.72,male)); }                    // 파토티: 몸 아래쪽의 어두운 가로줄 열 남짓, 푸른 뺨
    if(kinFar==20){ c=mix(c,vec3(.56,.44,.66),smoothstep(620.,480.,P.x+60.*w)*.6); return mix(c,irid*1.1,max(smoothstep(1.+cut,1.-cut,length((P.xy-vec2(622.,296.))/vec2(20.,30.))+w),smoothstep(1.+cut,1.-cut,length((P.xy-vec2(664.,312.))/vec2(17.,9.))+w))*mix(.35,.92,male)); }   // 미니마하캄: 분홍빛 몸, 뺨의 하늘빛 조각
    if(kinFar==21) return mix(c,vec3(.09,.08,.13),smoothstep(620.,500.,P.x+70.*w)*mix(.45,.88,male));
    if(kinFar==23){ float y=abs(P.y-(286.-.10*(P.x-660.))); return mix(c,vec3(.08,.06,.05),smoothstep(9.,5.,y)*smoothstep(612.,622.,P.x)*.9); }                                                                    // 미다스: 입에서 눈을 지나 아가미까지의 검은 줄
    if(kinFar==24){ c=mix(c,vec3(.26,.20,.15),back*.5); float q=smoothstep(.62,.40,length(fract(vec2(P.x/13.+.5*mod(floor(P.y/9.),2.),P.y/9.))-.5));
      float on=smoothstep(604.,622.,P.x)*smoothstep(694.,676.,P.x)*smoothstep(246.,262.,P.y); c=mix(c,mix(irid,vec3(.92,1.,1.),.35),q*on*mix(.35,.95,male)); return mix(c,vec3(.08,.07,.07),smoothstep(1.+cut,1.-cut,length((P.xy-vec2(334.,270.))/vec2(11.,15.))+w)*.8); }                                    // 우니마쿨라타: 뺨과 아가미의 푸르고 흰 비늘, 꼬리 자루의 어두운 점
    if(kinFar==25){ c=mix(c,vec3(.24,.19,.09),back*.55); c=mix(c,vec3(.48,.22,.08),smoothstep(268.,300.,P.y)*smoothstep(600.,560.,P.x)*.55); float y=abs(P.y-274.); c=mix(c,vec3(.22,.14,.08),smoothstep(15.,5.,y)*smoothstep(330.,360.,P.x)*mix(.55,.28,male));
      return mix(c,vec3(.07,.06,.05),smoothstep(1.+cut,1.-cut,length((P.xy-vec2(664.,330.))/vec2(14.,6.))+w)*.6); }                                                                       // 와세리: 몸 가운데의 갈색 띠, 턱 밑의 검은 무늬
    if(kinFar==27) return mix(c,vec3(.14,.10,.07),max(back,head*.6)*.5);
    return c; }
  c=mix(c,vec3(.36,.31,.17),smoothstep(268.,232.,P.y+30.*w)*.8);     // 등은 올리브빛
  float cheek=length((P.xy-vec2(640.,297.))/vec2(20.,27.))+w, band=length((P.xy-vec2(642.,300.))/vec2(36.,40.))+w, chin=(P.x-664.)/14.+(P.y-300.)/18.;
  c=mix(c,vec3(.10,.09,.10),max(smoothstep(1.+e,1.-e,band),smoothstep(.6-e*2.,.6+e*2.,chin)*smoothstep(268.,280.,P.y))*.93);
  return mix(c,vec3(.93,.33,.12),smoothstep(.95+e,.95-e,cheek)*.95); }
vec3 dress(vec3 base,vec3 P,float fin,out float ink){             // 바탕 위에 무늬 색 두 가지를 얹는다
  float rim; vec2 m=marks(P,fin,rim); ink=max(m.x,m.y);
  vec3 g=(cs[0].w>.5||(fin>.5&&(ownFin>.5||pat==7||(pb.w<.18&&pat<5))))?base:cs[0].rgb, c=mix(g,cs[1].rgb,m.x);
  if(pat==7&&kinSpot.y>0.&&P.x>640.) c=mix(c,vec3(.93,.60,.24),m.x*smoothstep(.3,.9,kinSpot.y)*.85);   // 스플렌덴스의 앞줄은 금빛, 뒷줄은 붉다
  if(ARMOR) c=mix(c,g*.45+c*.3,rim*m.x*.6);                     // 두꺼운 비늘 사이로 몸 색이 비친다
  vec3 d=cs[2].rgb; if(pat==2) d=mix(mix(c,d,.74),d,rim);           // 코이의 검은 얼룩은 비늘 가장자리부터 짙다
  if(fin<.5&&P.x<HX){ float r2; vec3 q=scaleAt(P,r2); float v=h3(floor(q*.37)+seed+3.)-.5, v2=h3(floor(q*.41)+seed+13.)-.5; c*=1.+.20*v; d=mix(d*(1.+.42*v),mix(d,irid,.5),step(.28,v2)*.5); }   // 비늘 한 장마다 밝기와 색이 다르다
  if(pat==7&&kinFar>0&&fin<.5) c=afar(c,P);
  c=mix(c,d,m.y);
  if(pat==2&&fin>.5&&ownFin<.5&&cs[0].b>.6&&h(vec2(seed,6.1))<.6){                                   // 말간 지느러미의 코이: 물빛이 도는 흰 막에 몸의 붉은 색이 뿌리와 군데군데만 번진다
    float t=clamp(rayAt(P.xy).y/150.,0.,1.); c=mix(mix(vec3(.95,.93,.92),vec3(.74,.88,.94),.75*streak(P.xy,.6,150.,11.)),cs[1].rgb,m.x*mix(.85,.30,t)); ink*=.4; return mix(c,d,m.y*.18); }
  if(fin>.5&&pat<3&&fine<3.5&&pb.w>.18&&h(vec2(seed,3.7))<.8){ float k=streak(P.xy,.62,155.,21.), t=clamp(rayAt(P.xy).y/150.,0.,1.); c=mix(c,mix(mix(irid,vec3(.9,.97,1.),.5),irid,smoothstep(0.,.6,t)),k*.9); }   // 여러 색 지느러미에는 반짝이는 줄기가 뿌리에서 부챗살로 뻗는다
  return c;
}
// 몸 색과 무늬. 그림이 아니라 몸의 입체 위치로 정한다. 그래서 어느 쪽에서 봐도 늘어나지 않고 좌우가 다르다
float chip=0.;                                                   // 무늬 비늘이 덮은 정도. 반투명한 몸에서도 그 비늘은 비치지 않는다
// 반투명 몸: 살은 살색으로 비치고, 색소는 비늘마다 가장자리부터 얇게 물들며, 등 쪽 비늘 가운데에는 비치지 않는 흰 점이 박힌다
vec3 sway3(vec3 P){ return P+vec3(n3(P*.018+seed+71.)-.5,n3(P*.018+seed+83.)-.5,0.)*vec3(9.,8.,0.)+vec3(n3(P*.09+seed+91.)-.5,n3(P*.09+seed+97.)-.5,0.)*vec3(1.3,1.3,0.); }   // 비늘 줄은 가지런하게 두고 아주 완만하게만 휜다. 세게 흔들면 찌글찌글해 보인다. 비늘마다 다른 것은 짙기로 낸다
vec3 clearScale(vec3 b,vec3 P,out float opq){
  vec3 W=sway3(P); float tn=fract(glass+.001); bool milk=tn>.05&&tn<.15, thin=tn>.15&&tn<.25, rich=tn>.35; if(rich) b=min(b*1.75,vec3(1.));   // 발색: 비늘에 든 색소의 양. 짙은빛은 살이 덜 비치고, 연한빛과 우윳빛은 더 비친다
  float rm; vec3 c=scaleAt(W,rm); bool sc=P.x<HX; vec2 l=scl; float one=h3(floor(c*.37)+seed+21.), two=h3(floor(c*.41)+seed+27.), tri=h3(floor(c*.43)+seed+35.), L=dot(b,vec3(.3,.6,.1)), y=P.y+30.*(n3(P*.022+seed+33.)-.5);
  float near=1.-smoothstep(572.,650.,P.x+34.*(n3(P*.05+seed+3.)-.5)-10.*smoothstep(270.,225.,P.y)); if(!sc) near=0.;
  vec3 flesh=mix(mix(vec3(.90,.67,.48),vec3(.94,.67,.57),smoothstep(480.,640.,P.x)),vec3(.97,.80,.67),.55*smoothstep(290.,335.,P.y)); flesh*=.92+.16*n3(P*.04+seed);
  float dark=smoothstep(.34,.14,L), v=n3(P*.024+seed+5.)*.58+n3(P*.066+seed+15.)*.30+.12*n3(P*.17+seed+25.)+.10*(one-.5);
  float T=smoothstep(mix(.28,.36,dark),mix(.52,.60,dark),v+.08*smoothstep(560.,380.,P.x)+.14*dark*smoothstep(275.,225.,y)*smoothstep(610.,520.,P.x)); if(pat==0) T=mix(.66,.90,smoothstep(330.,235.,P.y))+.14*(n3(P*.05+seed+5.)-.5); T=max(T,chip*.92);   // 단색은 얼룩 없이 온몸에 고르게 물든다. 얼룩은 마블과 코이의 몫이다
  //   // 색소 얼룩의 끝은 부드럽게 옅어진다
  float edge=sc?smoothstep(mix(.10,.45,two),mix(.95,1.25,two),scd)*mix(.45,1.,one)*mix(.65,1.15,n3(P*.09+seed+41.)):0.;                                                    // 가장자리의 짙기와 넓이가 비늘마다 다르다
  vec3 ink1=mix(flesh*b*1.35,b,.45)*mix(1.,.26,dark); float amt=T*(sc?mix(.45,1.,near):1.)*(sc?mix(mix(.66,.50,dark),.97,clamp(edge,0.,1.))*mix(.80,1.06,tri):mix(.40,.22,dark)*smoothstep(712.,650.,P.x));
  bool tri3=pat==1||pat==2; if(tri3&&sc){ float ed=smoothstep(.25,.85,scd+.25*(two-.5)); amt=mix(amt,smoothstep(.25,.60,n3(P*.034+seed+5.)*.62+n3(P*.085+seed+15.)*.38+.16*(one-.5)-.13+.22*smoothstep(590.,430.,P.x)*smoothstep(330.,250.,y))*mix(.70,1.,ed)*near,dark); ink1=mix(ink1,mix(vec3(.24,.14,.09),vec3(.0,.0,.01),ed),dark); }   // 마블과 코이의 검은 비늘: 가운데로 살이 비치고 비늘 가장자리는 까만 그물
  amt=rich?min(amt*1.35+.12*near,.95):thin?amt*.60:milk?amt*.42:amt;
  vec3 o1=mix(flesh,ink1,clamp(amt,0.,1.)*smoothstep(.95,.75,L)); o1=mix(o1,vec3(.99,.93,.89),.42*smoothstep(.75,.95,L));
  o1=mix(o1,mix(o1,irid,.62),(1.-min(metal*2.,1.))*smoothstep(.08,.95,shine)*near*smoothstep(332.,232.,y)*(sc?mix(.95,.55,scd):.6)*mix(.7,1.05,one));   // 보통 광택(스틸, 블루, 터콰이즈)은 살 위에 얇게 비치는 빛이다. 비늘을 가리지 않는다
  if(milk) o1=mix(o1,vec3(.97,.95,.94),.38*(sc?1.:.6));   // 우윳빛: 뿌연 막이 한 겹
  opq=0.; if(metal<.1||!sc) return o1;
  // 메탈릭과 코퍼: 금속 비늘이 무늬처럼 박힌 자리만 비치지 않는다. 무리 안쪽은 꽉 차고 끝은 비늘 가운데의 점이 된다
  float k=n3(P*.021+seed+61.)*.62+n3(P*.060+seed+44.)*.26+.26*(one-.5)+.24*smoothstep(318.,226.,y), x=k-mix(.70,.44,shine); vec2 q=(l-vec2(two-.5,tri-.5)*.07)*vec2(1.,mix(.66,.86,tri)); float r=length(q)+.03*(n3(P*.26+seed+51.)-.5), z=mix(.16,.80,smoothstep(0.,.22,x))+.10*(two-.5);
  opq=step(0.,x)*smoothstep(z+.12,z-.12,r)*smoothstep(0.,.03,x)*near;
  if(tri3){ float kk=n3(P*.017+seed+61.)*.66+n3(P*.055+seed+44.)*.20+.14*(one-.5), up=smoothstep(322.,238.,y); x=kk-mix(.62,.30,shine)+.34*(up-.62); x+=.17*smoothstep(505.,550.,P.x+40.*(n3(P*.03+seed+77.)-.5))-.07; z=mix(.18,.46,smoothstep(-.02,.25,x))+.80*smoothstep(.31,.41,x)+.10*(two-.5); opq=smoothstep(-.02,.03,x)*smoothstep(z+.12,z-.12,r)*near; }   // 무늬 있는 몸: 등의 비늘마다 가운데에 금속 점이 박히고, 많이 모인 자리는 이어져 통째로 덮인다
  vec3 mc=irid; if(tri3&&metal<.5) mc=mix(irid,vec3(.95,.97,1.),mix(.58,.86,smoothstep(.20,.40,x))); if(metal>.5){ float g=clamp((P.y-192.)/135.+(two-.5)*.26,0.,1.); vec3 o2=g<.40?mix(ore[1],ore[2],g/.40):g<.62?mix(ore[2],ore[3],(g-.40)/.22):mix(ore[3],ore[4],(g-.62)/.38); mc=mix(o2,irid,irid.r-irid.b>.15?.45:.9); }
  mc*=mix(.74,1.10,tri)*mix(1.05,.72,smoothstep(.0,.55,l.y)); mc=mix(mc,mix(hiA,hiB,smoothstep(236.,275.,P.y)),smoothstep(.42,.05,length(l-vec2(.06,-.16)))*mix(.30,.75,one)*(tri3&&metal<.5?.25:1.)*(metal>.5&&irid.r-irid.b>.15?.5:1.)*smoothstep(300.,236.,P.y));
  return mix(o1,clamp(mc,0.,1.),opq);
}
vec3 mythBody(vec3 P);
//                                                   // 무늬 비늘이 덮은 정도. 반투명한 몸에서도 그 비늘은 비치지 않는다
vec3 bodyCol(vec3 P){
  vec3 q=vec3(P.xy,P.z*1.6);
  float cover=shine*mix(.80,1.,smoothstep(690.,600.,P.x+(n3(P*.05+seed)-.5)*46.))*(.72+.5*n3(q*.02+seed));
  if(shine>.1){ float rm; vec3 c=scaleAt(P,rm); float g=fbm3(vec3(c.xy,P.z)*.026+seed)+(P.x<HX?.16*(h3(floor(c*.37)+seed)-.5):0.), t=mix(.60,.29,shine)-(1.-shine)*(.42*smoothstep(610.,400.,P.x)-.16);   // 광택은 비늘 한 장씩 덮인다
    cover=mix(cover*.3,min(1.,cover+.3*(1.-shine)),spark(g-t,.10))*(1.-.30*rm); }
  cover*=1.-smoothstep(.10,.05,max(pig.r,max(pig.g,pig.b)))*smoothstep(626.,664.,P.x+16.*(n3(P*.06+seed)-.5))*.9;   // 새까만 베타는 얼굴까지 검다. 광택이 아가미에서 뚝 끊겨 보이지 않는다
  if(pat!=7&&mask!=1){ float lt=dot(pig,vec3(.3,.6,.1)), bare=mix(.45,1.,smoothstep(.10,.55,h(vec2(seed,9.3))))*(lt>.55?(metal>.5?.35:.75):1.);   // 광택은 머리에서 옅어져 바탕색이 드러난다. 얼굴까지 덮이는 것은 풀마스크 유전자의 몫이고, 드물게 반쯤 덮인 아이가 있다
    cover*=1.-bare*smoothstep(606.,652.,P.x+26.*(n3(P*.055+seed+5.)-.5)-.12*abs(P.y-275.)); }
  if(pat==4&&metal<.6) cover*=.22;                             // 갤럭시: 몸은 제 색으로 남고 흩어진 비늘만 빛난다
  if(myth>0) return mythBody(P); if(glass>1.5) cover=0.;
  vec3 b=mix(pig,irid,clamp(cover,0.,1.));
  if(P.x<656.){ float r2; vec3 c=scaleAt(P,r2); b*=1.+(h3(floor(c*.37)+seed+3.)-.5)*(.10+.16*shine); }
  if(glass>.5&&glass<1.5) b=mix(b,vec3(1.,.85,.8),mix(.4,.12,smoothstep(.15,.5,max(pig.r,max(pig.g,pig.b))-min(pig.r,min(pig.g,pig.b))))*smoothstep(.02,.45,dot(pig,vec3(.3,.6,.1))));   // 색소가 있으면 제 색이 맑게 남는다
  float ink=0.; if(pat>0) b=dress(b,glass>1.5?sway3(P):P,0.,ink); chip=ink;
  // 금속 비늘: 코퍼가 가장 세고, 드래곤의 두꺼운 비늘, 푸른 광택 차례다. 레드, 블랙, 옐로 같은 색소 색은 번쩍이지 않는다
  float met=clamp(cover,0.,1.)*(metal>.5?1.:.42)*(1.-ink); if(pat==5) met*=.35; if(pat==6) met*=.5; if(pat==7){ met*=.25; met=max(met,.5*ink*step(P.x,630.)); } if(pat==8) met=max(met*.5,.42*ink); if(ARMOR||pat==9) met=max(met,.72*ink);  if(pat==4&&dot(cs[2].rgb,vec3(.3,.6,.1))>.35) met=max(met,.55*ink);
  if(met>.04){ float rm; vec3 c=scaleAt(P,rm); vec2 l=scl; float on=P.x<656.?1.:0., v=h3(floor(c*.37)+seed+31.), v2=h3(floor(c*.41)+seed+47.);
    float glow=exp(-pow((P.y-(238.-.05*(P.x-500.)))/26.,2.)), spot=on*smoothstep(.34,.04,length((l-vec2(.06,-.12))*vec2(1.2,.8)));
    if(metal>.5){ float t=clamp((P.y-192.)/135.+(v2-.5)*.26,0.,1.);     // 코퍼: 등에서 배로 가며 금빛, 구릿빛, 자줏빛으로 옮겨 간다. 비늘마다 기울기가 조금씩 다르다
      vec3 k=t<.18?mix(ore[0],ore[1],t/.18):t<.40?mix(ore[1],ore[2],(t-.18)/.22):t<.62?mix(ore[2],ore[3],(t-.40)/.22):mix(ore[3],ore[4],(t-.62)/.38);
      k=mix(k,k*mix(vec3(1.),hiA,.9),smoothstep(.45,.15,t)); b=mix(b,mix(k,irid*(.55+.9*dot(k,vec3(.3,.6,.1))),.30),met*.85); }
    b*=1.+met*(on*((v-.5)*.42-(scl.x*.35+scl.y*.40)*.75)-.55*rm); vec3 hi=metal>.1?mix(b,mix(hiA,hiB,smoothstep(236.,275.,P.y)),.88):mix(b,vec3(.86,.97,1.),.72);
    b=mix(b,hi,clamp(met*(spot*(.16+.34*v+.36*glow)+glow*.10*(1.-rm)),0.,.92)); }
  float gem=P.x<HX?max(pat==4||pat==9||ARMOR?chip:0.,metal>.5?met*.55:0.):0.;
  if(gem>.04){ float rm; vec3 c=scaleAt(P,rm); vec2 l=scl; float v=h3(floor(c*.37)+seed+61.), v2=h3(floor(c*.41)+seed+67.);   // 비단벌레 빛: 비늘마다 제 색에서 바로 옆 색까지만 옮겨 가고(여러 색이 섞이면 무지개처럼 보인다. 사용자 12-28), 비늘 한 장 안에서도 거울처럼 밝고 어두운 곳이 갈린다
    float ph=(P.y-262.)/58.+(v-.5)*1.1+l.x*.35; float lum=dot(b,vec3(.3,.6,.1)), a1=clamp(ph,-1.2,1.2)*mix(.16,.34,smoothstep(0.,.12,b.b-b.r)), cs1=cos(a1), sn=sin(a1); vec3 g3=vec3(.57735), r=b*cs1+cross(g3,b)*sn+g3*dot(g3,b)*(1.-cs1);
    float grey=1.-smoothstep(.06,.28,max(b.r,max(b.g,b.b))-min(b.r,min(b.g,b.b)));   // 은빛 비늘은 색이 돌지 않고 밝고 어두움으로만 빛난다
    r=mix(vec3(dot(r,vec3(.3,.6,.1))),r,1.22); r=mix(r,vec3(lum)*vec3(.95,1.,1.06),grey*.55);
    float lit=smoothstep(.10,-.30,l.y+.25*l.x)*smoothstep(-.85,-.45,l.y), dark=smoothstep(.05,.55,l.y);
    r=r*mix(1.,.56,dark*(.6+.4*v2)); r=mix(r,min(vec3(1.),metal>.1&&!ARMOR?r*1.25+mix(hiA,hiB,smoothstep(236.,275.,P.y))*.22:r*1.45+.24),lit*(.45+.55*v2)); b=mix(b,clamp(r,0.,1.),gem*.92); }
  float head=smoothstep(612.,650.,P.x+(14.*(n3(P*.045+seed)-.5)));
  if(mask==1&&!ARMOR) b=mix(b,irid,head*max(.62,shine*.95)*(.8+.3*n3(q*.02+seed)));                      // 풀마스크: 얼굴까지 광택이 덮인다. 드래곤과 사무라이는 제 은빛 비늘이 얼굴까지 덮으므로 덧칠하지 않는다
  if(mask==2) b=mix(b,vec3(.97,.90,.86),.93*smoothstep(598.,626.,P.x+42.*(n3(P*.03+seed)-.5)));
  if(mask==2&&shine>.7){ float rm; scaleAt(P,rm); b*=1.-.26*rm*smoothstep(598.,626.,P.x); }   // 몬스터: 하얀 얼굴에도 비늘이 한 장씩 보인다   // 흰얼굴
  if(pine>0.){                                                   // 파인애플: 비늘마다 가장자리가 진하다
    float r5; scaleAt(P,r5); float on=smoothstep(330.,380.,P.x)*smoothstep(655.,620.,P.x);
    float e=smoothstep(.50,.84,scd), dim=1.-smoothstep(.12,.30,dot(b,vec3(.3,.6,.1))); b=mix(b,b*b*.30+b*.10,on*e*.94); b=mix(b,mix(b*1.9+.03,vec3(.62,.60,.62),.38),on*(1.-e)*dim); b+=on*(1.-e)*.05;   // 어두운 몸은 테가 묻히므로 비늘 가운데를 밝힌다
  }
  if(glass>1.5){ float op, keep=glass>2.5||ARMOR||pat==4||pat==9||pat==6?chip:pat==8?chip*.8:0.; vec3 b1=b; if(glass<2.5&&pat==1&&dot(pig,vec3(.3,.6,.1))<.3&&dot(b,vec3(.3,.6,.1))>.42&&max(b.r,max(b.g,b.b))-min(b.r,min(b.g,b.b))<.45) b1=pig; vec3 k=clearScale(b1,P,op); b=mix(k,b,keep); chip=max(op,keep); }
  return b;
}
// ---------- 환상의 베타(게임에만 있다). myth 1 얼음, 2 반딧불, 3 물방울, 4 달빛 ----------
// 물방울 하나: 칸마다 자리와 크기가 다르다. (방울 안의 자리 xy, 가운데에서의 거리 0~1, 있으면 1)
vec4 bead(vec2 s,float g,float many){
  vec2 q=s/g, i=floor(q); float r=.22+.20*h(i+seed+3.); vec2 o=vec2(.5)+(vec2(h(i+seed),h(i+seed+17.))-.5)*(1.-2.*r), d=(q-i-o)/r; 
  return vec4(d,length(d),step(h(i+seed+29.),many));
}
vec3 beaded(vec3 c,vec4 b){                                      // 가장자리는 짙고, 아래가 밝고, 왼쪽 위에 흰 빛이 맺힌다
  float on=b.w*smoothstep(1.04,.92,b.z); vec3 d=mix(vec3(.50,.84,.86),vec3(.90,1.,.98),smoothstep(-.5,.8,b.y)); d=mix(d,vec3(.12,.44,.52),smoothstep(.62,1.,b.z)*.75);
  d=mix(d,vec3(1.),smoothstep(.40,.18,length(b.xy-vec2(-.34,-.36)))); return mix(c,d,on);
}
vec3 mythBody(vec3 P){
  float e=.08, rm; vec3 c=scaleAt(P,rm); float one=h3(floor(c*.37)+seed), back=smoothstep(318.,205.,P.y), on=P.x<656.?1.:0.;
  if(myth==1){
    float deep=fbm3(P*vec3(.016,.03,.03)+seed); vec3 b=mix(vec3(.30,.56,.80),vec3(.56,.80,.94),smoothstep(.32,.66,deep)); b=mix(b,vec3(.80,.94,.99),smoothstep(300.,352.,P.y)*.6);
    b*=1.+on*((one-.5)*.20-(scl.x*.30+scl.y*.34)*.55); b=mix(b,vec3(.90,.98,1.),on*(1.-rm)*(smoothstep(.62,.80,one)*smoothstep(.95,.35,scd))*.85);   // 비늘마다 깎인 얼음처럼 빛을 받는다
    float vein=abs(n3(P*vec3(.045,.075,.05)+seed+9.)-.5), frost=smoothstep(.62-e,.62+e,back*.95+.40*(n3(P*.07+seed+3.)-.5)+.22*smoothstep(.10,.0,vein)+.35*smoothstep(640.,720.,P.x));    // 등과 이마에 앉은 서리. 성에처럼 가지를 친다
    float snow=n3(P*vec3(.10,.16,.12)+seed+21.); b=mix(b,mix(vec3(.74,.88,.97),vec3(.96,.99,1.),smoothstep(.25,.62,snow+.25*(one-.5))),frost*.88); b*=1.-on*rm*frost*.10; float crack=smoothstep(.022,.004,vein); return mix(b,vec3(.88,.97,1.),crack*(1.-frost)*.55); }
  if(myth==3){                                                 // 물방울: 맑은 물빛 몸에 물그물 무늬가 일렁이고, 등에 빗방울이 맺혀 있다
    vec3 b=mix(vec3(.80,.95,.93),vec3(.18,.56,.64),smoothstep(345.,205.,P.y+26.*(n3(P*.03+seed)-.5))); b*=1.+on*((one-.5)*.12-(scl.x*.30+scl.y*.34)*.30);
    float w=abs(n3(P*vec3(.030,.046,.03)+seed+4.)-.5), net=smoothstep(.060,.010,w); b=mix(b,vec3(.84,.98,.96),net*.38);
    return beaded(b,bead(P.xy,30.,.50*smoothstep(330.,250.,P.y)*on)); }
  if(myth==4){                                                 // 달빛: 밤하늘 같은 남빛 몸에 잔별이 뜨고, 배는 달빛을 받아 은빛이다
    vec3 b=mix(vec3(.050,.065,.17),vec3(.125,.155,.33),smoothstep(.30,.70,fbm3(P*.018+seed))); b=mix(b,vec3(.70,.74,.90),smoothstep(262.,326.,P.y+18.*(n3(P*.05+seed)-.5))*.85); b*=1.+on*((one-.5)*.26-(scl.x*.35+scl.y*.40)*.45);
    float star=on*(1.-rm)*step(.90,one)*smoothstep(.80,.15,scd); return mix(b,vec3(1.,.95,.74),star*.92); }
  vec3 b=mix(vec3(.030,.040,.062),vec3(.055,.095,.12),fbm3(P*.02+seed)); b*=1.+on*((one-.5)*.5-(scl.x+scl.y)*.3); b=mix(b,vec3(.10,.23,.24),on*(1.-rm)*step(.80,one)*.7);
  // 옆구리의 등불 한 줄: 머리에서 꼬리로 갈수록 작아지는 연둣빛 점
  float x=(P.x-338.)/43., i=floor(x), y=262.+7.*sin(P.x*.012)-.03*(P.x-500.), r=mix(4.6,8.6,clamp(i/6.,0.,1.)), d=length(vec2((fract(x)-.5)*43.,P.y-y)), in1=step(0.,i)*step(i,6.5);
  b=mix(b,vec3(.30,.46,.08),in1*(smoothstep(r*2.7,r*.6,d)*.75)); return mix(b,vec3(.90,1.,.42),in1*smoothstep(r+.8,r-1.6,d));
}
vec3 mythFin(vec2 s,float asFin,float edge,inout float a){
  vec4 k=rootAt(s); vec2 r=rayAt(s); float t=clamp(r.y/max(r.y+edge,1.),0.,1.), x=abs(fract(r.x)-.5)*2., one=h(vec2(floor(r.x),seed+5.)); if(asFin>.5){ vec2 q=s-eye.xy-vec2(-92.,26.); t=clamp(length(q)/78.,0.,1.); x=abs(fract(atan(q.y,q.x)*3.2)-.5)*2.; one=.5; }
  if(myth==1){ bool gem=asFin<.5&&shard.y>0.; if(gem) t=shard.y; 
    vec3 c=mix(vec3(.26,.52,.80),vec3(.55,.82,.95),smoothstep(.05,.55,t)); c=mix(c,vec3(.95,.99,1.),smoothstep(.52,.98,t));
    if(gem){ float side=shard.x, face=smoothstep(-.10,.10,side); c*=mix(1.10,.80,face*(1.-.45*t)); c=mix(c,vec3(1.),smoothstep(.16,.02,abs(side))*.75*smoothstep(.10,.4,t)); }   // 기둥의 한 면은 밝고 한 면은 그늘지고, 모서리가 희게 빛난다
    else c=mix(c,vec3(.93,.99,1.),smoothstep(.75,1.,x)*.5);
    a*=mix(1.,.86,smoothstep(.25,.7,t)*(1.-smoothstep(.85,1.,t))); return c; }
  if(myth==3){                                                 // 흘러내리는 물: 뿌리는 짙고 끝은 맑고, 끝으로 갈수록 방울이 굵고 많다
    float u=t; vec3 c=mix(vec3(.16,.54,.62),vec3(.72,.94,.93),smoothstep(.0,.85,u)); c=mix(c,vec3(.92,1.,.99),smoothstep(.70,1.,x)*.45); c=mix(c,vec3(.95,1.,1.),smoothstep(.90,1.,t)*.7);
    vec4 b1=bead(s,34.,.72*smoothstep(.30,.72,t)), b2=bead(s+vec2(9.,21.),19.,.45*smoothstep(.12,.45,t)); float on=max(b1.w*step(b1.z,1.),b2.w*step(b2.z,1.)); a*=mix(mix(1.,.66,smoothstep(.1,.8,t)),1.,on); return beaded(beaded(c,b2),b1); }
  if(myth==4){                                                 // 꼬리는 둥근 달이다. 다른 지느러미는 밤빛에서 은빛 끝으로 옅어진다
    float tail=asFin<.5&&k.w<40.?1.:0., u=t; vec3 c=mix(vec3(.10,.125,.27),vec3(.33,.38,.62),smoothstep(.1,.8,u)); c=mix(c,vec3(.93,.93,.98),smoothstep(.74,.98,u)*.9); c*=1.-.16*x*(1.-u);
    if(tail>.5){ float sea=fbm3(vec3(s*.017,seed)), pit=0.; vec2 q=s/46., i=floor(q); vec2 o=(q-i-.3-.4*vec2(h(i+seed),h(i+seed+7.)))/(.13+.14*h(i+seed+11.)); pit=smoothstep(1.1,.8,length(o))*.6; pit*=step(h(i+seed+13.),.7);
      vec3 m=mix(vec3(1.,.965,.80),vec3(.80,.78,.72),smoothstep(.44,.60,sea)*.75); m=mix(m,vec3(.72,.70,.68),pit*.6); m*=.95+.05*(1.-x); c=mix(c,m,smoothstep(.14,.32,t)); }
    return c; }
  float w=.60+.20*(one-.5)+.10*sin(r.x*.9+seed), g=clamp((t-w)/(1.02-w),0.,1.); vec3 c=mix(vec3(.030,.045,.070),vec3(.05,.11,.13),(1.-x)*t);      // 까만 막의 끝에서 연둣빛이 배어난다
  c=mix(c,vec3(.10,.27,.13),smoothstep(0.,.35,g)); c=mix(c,vec3(.36,.62,.12),smoothstep(.22,.62,g)*(.55+.45*x)); c=mix(c,vec3(.76,.96,.26),smoothstep(.50,.92,g)*(.62+.38*x)); return mix(c,vec3(.95,1.,.62),smoothstep(.86,1.,g)*.75);
}
float bodyA(float x){ return mix(1.,mix(.80,.92,max(smoothstep(580.,690.,x),smoothstep(385.,345.,x)*1.4)),min(glass,1.)); }   // 꼬리자루는 덜 비친다. 몸 밑으로 들어간 꼬리 뿌리가 동그란 테로 보였다
float sheenOn(vec3 c){ vec3 a=c-min(c.r,min(c.g,c.b)), b=irid-min(irid.r,min(irid.g,irid.b)); return smoothstep(.1,.9,shine+.05)*smoothstep(.55,.9,dot(a,b)/(length(a)*length(b)+.004)); }   // 광택이 덮인 비늘인지. 노랑이나 빨강이 드러난 자리에는 하이라이트 색이 번지지 않는다
vec3 gloss(float sh){ if(metal>.1&&!ARMOR) return hiA*hiA*(.5*shine+.35*metal)*max(0.,sh-1.); return irid*max(shine,ARMOR?.7:0.)*max(0.,sh-1.)*.5+ore[6]*metal*max(0.,sh-1.)*.35; }
vec3 wash(vec3 c,vec3 P,vec2 s,float sh,float fin){           // 수채화: 물 번짐과 물감 알갱이
  float g=fbm3(P*.021+seed+60.), k=n(s*.55)*.5+n(s*.23)*.5;
  c=mix(c,mix(vec3(.98,.965,.92),hiA,metal>.1?(1.-fin)*(metal>.5?exp(-pow((s.y-236.+.05*(s.x-500.))/24.,2.)):sheenOn(c)):0.),(.1+.34*smoothstep(.42,.75,g))*smoothstep(.45,.95,sh)*(.55+.45*fin)*(1.-.97*sqrt(soot(c))));
  return c*(.94+.12*k);
}
vec4 paint(vec2 s,float asFin){
  if(s.x<1.||s.y<1.||s.x>size.x-1.||s.y>size.y-1.) return vec4(0);
  vec4 m=textureLod(tex,s/size,0.);                               // 앞에 return이 있어서 texture()를 쓰면 안 된다. 폰에서 가장자리에 얼룩이 생긴다
  if(suit<.5&&s.x<345.&&s.x>280.&&abs(s.y-264.)<66.){ vec2 e=(s-vec2(345.,264.))/vec2(42.,50.); m.r=mix(smoothstep(.95,1.05,length(e)),m.r,smoothstep(341.,345.,s.x)); } float fin=max(m.r,asFin), sh=m.g*2.008, dist=m.b*255., a=m.a;
  if(a<.004) return vec4(0);
  float gap=99.; if(cut>0.&&fin>.4&&asFin<.5){ gap=crown(s); dist=max(0.,min(dist,gap)); }
  vec2 quillAt=vec2(-1.); if(rays>2.5&&fin>.4&&asFin<.5){ quillAt=plume(s); if(quillAt.x>=0.){ float near=smoothstep(20.,75.,length(s-vec2(345.,264.))), v=quillAt.x; sh=mix(sh,mix(.42,1.34,v),near*(rays>3.5?.80:.86)); } }
  float soft=.035, free=1.-asFin, band=0.;
  vec3 P=vec3(s,side*textureLod(zt,s/size,0.).r*63.75*free), b=bodyCol(P);
  // 지느러미
  vec3 f=mix(finc,irid,clamp(finShine*(.35+.9*smoothstep(.8,1.3,sh)),0.,1.));
  if(finShine>.1&&fin>.01&&asFin<.5) f=mix(f,mix(irid,vec3(.92,.98,1.),.22),streak(s,.55+.35*finShine,120.+70.*finShine,7.)*min(1.,.6+finShine)*.88);   // 뿌리에서 뻗는 광택 줄기
  float ink=0.; if(pat>0&&fin>.01) f=dress(f,vec3(s,0.),1.,ink);
  if(pat==7&&kin.x>0.&&fin>.01&&asFin<.5&&ownFin<.5){            // 야생 종의 지느러미: 살은 어둡고 살 사이의 막이 푸르게 빛난다
    vec4 k=rootAt(s); vec2 r=rayAt(s); r.x*=.85; float id=floor(r.x), x=abs(fract(r.x)-.5), far=m.b*255., one=h(vec2(id,seed+71.)), e=.07, tail=k.w<40.?1.:0., back=k.w>40.&&k.w<60.?1.:0., thigh=k.x>640.&&k.x<660.?1.:0., t=clamp(r.y/max(r.y+far,1.),0.,1.); vec3 g=finc, glow=mix(irid,vec3(.85,1.,.96),.18+.2*one), hot=vec3(.80,.10,.09);
    float wide=(back>.5?.42:kin.z>2.5&&kinFar==0?.30:mix(mix(.34,.19,kinSpot.y),mix(.25,.10,kinSpot.y),smoothstep(.5,1.,t)))*smoothstep(0.,.10,t), on=smoothstep(wide+e,wide-e,x);
    float bar=smoothstep(.26-e,.26+e,abs(fract((r.y+7.*one)/(back>.5?17.:15.))-.5)*(back>.5?1.:1.25)); on*=back>.5?mix(1.,bar,.85*smoothstep(.95,.6,t)):tail>.5?kin.z>2.5?1.:kin.z>1.5?smoothstep(.16-e,.16+e,abs(fract((r.y+5.*one)/9.)-.5)):mix(1.,bar,kin.z*.8*smoothstep(.85,.6,t)):1.;   // 등지느러미의 검은 가로줄은 모두에게, 꼬리의 점은 마하차이엔시스와 스마라그디나에게만
    g=mix(g,glow,on*.95);
    if(thigh>.5) g=mix(mix(mix(finc,irid,.35*smoothstep(.4,.1,x)),hot,kinSpot.z*.9),vec3(.95,.97,.97),smoothstep(446.,454.,s.y+8.*one));
    else if(tail>.5){ float a0=abs(r.x/.85-100.)/k.z, c=kin.y*smoothstep(1.35,.9,a0)*smoothstep(.45,.6,t)*smoothstep(50.,80.,r.y), w=(27.+10.*one)*c+.01; g=mix(g,hot,c*smoothstep(w+5.,w-3.,far)); g=mix(g,vec3(.06,.05,.06),kin.y*smoothstep(.45,.6,t)*smoothstep(50.,80.,r.y)*smoothstep(7.,4.,far)); }
    else if(back<.5){ float c=kin.y*smoothstep(440.,370.,s.x)*smoothstep(365.,395.,s.y); g=mix(g,hot,c*smoothstep(52.,34.,far+8.*one)); }
    if(kinFar==1){ g=mix(finc*1.12,finc*.62,smoothstep(.22-e,.22+e,x)); g=mix(g,vec3(.14,.05,.07),.6*smoothstep(16.,3.,far)); if(thigh>.5) g=mix(g,vec3(.95,.93,.90),smoothstep(446.,456.,s.y+8.*one)); }
    if(kinFar>3){ float male=kin.y, ray=smoothstep(.24-e,.24+e,x), show=mix(.35,1.,smoothstep(.55,1.,male)), rim=1.5; vec3 white=vec3(.96,.95,.90), blk=vec3(.07,.06,.07), blue=mix(irid,vec3(.8,.95,1.),.15*one);
      g=mix(finc*1.12,finc*.66,ray);
      if(kinFar==4){ if(back<.5&&thigh<.5){ float w1=(tail>.5?30.:24.)*rim*.8+6.*one; g=mix(g,blk,smoothstep(w1+3.,w1-3.,far)*show); g=mix(g,white,smoothstep(10.,7.,far)*show); } else if(back>.5) g=mix(g,white,smoothstep(6.,3.,far)*show); }          // 칸노이데스: 꼬리와 뒷지느러미의 검은 띠와 흰 테
      if(kinFar==5){ if(thigh<.5&&tail<.5&&back<.5){ g=mix(g,blue,(1.-ray*.55)*smoothstep(.12,.4,t)*mix(.35,.95,male)); g=mix(g,blk,smoothstep(10.,6.,far)*show*.8); } if(tail>.5) g=mix(g,blue,smoothstep(12.,7.,far)*mix(.3,.85,male)); if(back>.5) g=mix(g,blue,smoothstep(10.,5.,far)*.7*male); }   // 디미디아타: 뒷지느러미의 푸른 띠
      if(kinFar==7){ g=mix(g,blue*.95,(1.-ray)*smoothstep(0.,.25,t)*mix(.30,.78,male)); if(thigh<.5) g=mix(g,vec3(.62,.72,.45),smoothstep(9.,4.,far)*.6); }
      if(kinFar==8||kinFar==9){ vec3 hue=kinFar==8?mix(irid,vec3(.25,.45,.95),smoothstep(.15,.8,t)):blue; float k=kinFar==9?1.:.92; g=mix(finc,hue,(1.-ray)*smoothstep(0.,.18,t)*k*mix(.4,1.,male)); if(kinFar==9&&back>.5) g=mix(g,finc,step(.62,h(vec2(id,floor(r.y/11.))))*.7); g=mix(g,blk,smoothstep(8.,3.,far)*(kinFar==9?.3:.85)); if(thigh>.5) g=kinFar==8?vec3(.40,.10,.13):finc; }   // 푸른 막과 어두운 살
      if(kinFar==10){ g=mix(g,irid,(1.-ray)*smoothstep(.35,.9,t)*(tail>.5?.75:.35)*male); if(thigh<.5) g=mix(g,vec3(.90,.88,.55),smoothstep(7.,3.,far)*show); }
      vec3 ice=vec3(.74,.88,.95);
      if(kinFar==11||kinFar==13||kinFar==12&&tail<.5&&back<.5){ g=mix(finc,blue,(1.-ray)*smoothstep(0.,.18,t)*(kinFar==11?.8:.72)*mix(.4,1.,male)); g=mix(g,blk,smoothstep(8.,3.,far)*.8); if(thigh>.5) g=finc; }
      if(kinFar==12&&thigh<.5&&(tail>.5||back>.5)){ g=mix(g,vec3(.10,.05,.05),.5*ray); g=mix(g,vec3(.92,.52,.20),smoothstep(13.,5.,far)*step(.35,fract(r.x*.5+one))*mix(.4,.9,male)); }                                       // 포이르스키: 꼬리 테의 주홍 점
      if((kinFar==14||kinFar==21)&&thigh<.5){ if(kinFar==21&&tail<.5&&back<.5) g=mix(g,vec3(.10,.07,.12),smoothstep(330.,440.,s.x)*mix(.4,.85,male)); else g=mix(g,ice,smoothstep(9.,5.,far)*mix(.3,.95,male)); }              // 아피아피와 제이드: 푸른 기가 도는 흰 테
      if(kinFar==15&&thigh<.5){ float wide=(back>.5?26.:44.)*rim*.8+7.*one, top=(back>.5?11.:18.)*rim*.8; g=mix(g,blk,smoothstep(wide+3.,wide-3.,far)*show); g=mix(g,white,smoothstep(top+2.,top-2.,far)*show); }             // 알비마르기나타: 칸노이데스보다 넓은 흰 띠와 검은 띠
      if(kinFar==16&&thigh<.5) g=mix(g,ice,(1.-ray)*smoothstep(.04,.14,t)*smoothstep(.72,.42,t)*mix(.25,.9,male));                                                                                                             // 코키나: 지느러미 뿌리의 푸르고 흰 줄기
      if(kinFar==17&&thigh<.5) g=mix(g,irid,(1.-ray)*step(.35,h(vec2(id,floor(r.y/12.))))*smoothstep(.08,.2,t)*mix(.25,.8,male));                                                                                              // 우베리스: 막마다 초록 조각
      if(kinFar==22&&thigh<.5&&tail<.5) g=mix(g,irid,(1.-ray*.6)*smoothstep(.62,.46,t)*mix(.35,.95,male));                                                                                                                     // 부르디갈라: 등과 뒷지느러미의 안쪽만 초록
      if(kinFar==26){ if(thigh>.5) g=mix(g,irid,smoothstep(420.,436.,s.y+8.*one)*mix(.5,1.,male)); else if(back<.5) g=mix(g,vec3(.62,.88,.95),(1.-ray)*smoothstep(.06,.14,t)*smoothstep(tail>.5?.80:.66,tail>.5?.55:.40,t)*mix(.2,.95,male)); }       // 리비다: 꼬리와 뒷지느러미의 하늘색 줄, 초록 배지느러미 끝
      if(kinFar==24){ if(thigh>.5) g=mix(g,vec3(.62,.84,.92),.7*male); else { float bar=step(.5,fract((r.y+4.*one)/16.)); g=mix(g,irid,(1.-ray)*mix(.25,.75,male)); if(tail>.5||back>.5) g=mix(g,vec3(.10,.10,.12),bar*.6); } }                       // 우니마쿨라타: 푸른 막에 어두운 가로줄
      if(kinFar==25){ g=mix(g,vec3(.44,.58,.30),(1.-ray)*mix(.30,.65,male)); g=mix(g,vec3(.18,.16,.08),smoothstep(9.,3.,far)*.6); }
      if(kinFar==27){ g=mix(g,irid,(1.-ray)*smoothstep(0.,.2,t)*mix(.25,.55,male)); g=mix(g,vec3(.12,.09,.06),smoothstep(9.,3.,far)*.7); }
      if(kinFar==18){ g=mix(g,irid,(1.-ray)*smoothstep(0.,.2,t)*mix(.30,.62,male)); if(back>.5) g=mix(g,vec3(.35,.18,.08),step(.5,h(vec2(id,floor(r.y/9.))))*.75); g=mix(g,vec3(.30,.18,.08),smoothstep(8.,3.,far)*.7); }
      if(kinFar==19&&thigh<.5){ if(back>.5||tail>.5) g=mix(g,vec3(.22,.13,.10),step(.55,fract((r.y+5.*one)/17.))*.65); g=mix(g,vec3(.90,.84,.70),smoothstep(6.,3.,far)*.8*male); }
      if(kinFar==20){ g=mix(g,irid,(1.-ray)*.22*male); if(tail<.5&&back<.5&&thigh<.5) g=mix(g,vec3(.20,.22,.34),step(.52,h(vec2(id,floor(r.y/8.))))*.7); }                                                                    // 미니마하캄: 뒷지느러미의 잔점
      if(kinFar==23&&thigh<.5){ if(tail>.5||back>.5) g=mix(g,vec3(.24,.14,.08),step(.5,fract((r.y+4.*one)/18.))*.75); g=mix(g,irid,(1.-ray)*.25*male); }                                                                      // 미다스: 꼬리의 어두운 가로줄
      if(thigh>.5&&kinFar!=9&&kinFar!=7&&(kinFar<18||kinFar==21||kinFar==22)) g=mix(g,white,smoothstep(446.,456.,s.y+8.*one)); }
    else if(kinFar>1){ float ray=smoothstep(.24-e,.24+e,x), q=t+.05*(one-.5); vec3 red=vec3(.80,.25,.14), blk=vec3(.09,.08,.09), cream=vec3(.95,.88,.66), clear=vec3(.62,.58,.55);
      if(kinFar==3){ g=mix(finc*1.12,finc*.66,ray); }
      else if(tail>.5){ g=q<.24?finc:q<.33?cream:q<.56?blk:q<.63?cream:q<.80?mix(red,blk,ray*.7):q<.95?mix(clear,blk,ray*.8):vec3(.92,.90,.86); if(q>.24&&q<.33) g=mix(g,red,.35*ray); }                       // 꼬리: 크림, 검정, 크림, 붉은 띠가 차례로 두른다
      else if(back>.5){ float bar=fract((r.y+5.*one)/19.); g=mix(clear*1.15,blk,step(bar,.42)); g=mix(g,red,step(.72,one)*step(.42,bar)*.8); float o=length((s-vec2(414.,178.))/vec2(17.,17.)); g=o<.62?blk:o<.95?vec3(.93,.45,.20):o<1.18?cream:g; g=mix(g,vec3(.93,.91,.87),smoothstep(9.,4.,far)); }   // 등지느러미: 검은 줄무늬와 눈알 점
      else if(thigh>.5) g=mix(red*.7,vec3(.95,.93,.90),smoothstep(446.,456.,s.y+8.*one));
      else { g=mix(red*.95,red*.6,ray); g=mix(g,blk,smoothstep(13.,6.,far)); g=mix(g,cream,smoothstep(5.,2.,far)); } }
    f=mix(f,g,kin.x); }
  if(asFin>.5&&dumbo>.5&&(finp==1||finp==2||finp==5||finp==6||finp>7&&finp<11||finq==1||finq==2||finq==6||finq==10)){ vec2 k=s-eye.xy-vec2(-92.,26.); float rim0=finp==1&&cello>.5?16.:0.; f=mix(f,finq==1||finq==2?qe:finq==6||finq==10?q1:finp==8?ink2:finp>4?ink1:edgec,smoothstep(24.+rim0,40.+rim0*.6,length(k)+12.*(n(vec2(atan(k.y,k.x)*7.,seed))-.5))); }   // 덤보: 뿌리만 제 색이고 끝은 하얗다
  float zn=0., zm=0.;                                            // 셀로판에서 무늬가 차지한 자리. 세 빛깔 띠는 zm이 바깥 띠
  float dots=0., end2=0., jag=(finp==1||finp==2||finq==1||finq==2)&&fin>.01?h(vec2(floor(rayAt(s).x),seed+51.)):.5, teeth=finp==1||finp==2||finq==1||finq==2?max(1.-2.*abs(fract(rayAt(s).x)-.5),0.):.5, wideRim=smoothstep(.40,.95,softly), flyW=0., edgeW=6.+12.*jag+wideRim*(4.+5.*jag+4.*teeth);   // 테두리는 무슨 색이든 가는 선, 버터플라이는 넓은 띠. 넓이는 무늬가, 색은 색 번호가 정한다
  if(finp==2||finq==2){ flyW=40.+32.*clamp(softly,0.,1.); vec2 fr=rayAt(s); float inward=clamp(fr.y/max(fr.y+m.b*255.,1.),0.,1.); float b=free*(1.-max(1.-smoothstep(.10,.40,inward),smoothstep(-4.-soft*60.,4.+soft*60.,dist-(flyW+6.*(jag-.5)+(5.+9.*jag)*(teeth-.5)+8.*(n(s*.02+seed)-.5))))); if(finq==2) end2=b; else band=b; }
  if(finq==1){ float w1=edgeW; end2=free*(1.-smoothstep(w1-soft*90.,w1+soft*90.,dist)); }
  if(finp==3&&fin>.01){                                          // 달마시안: 지느러미에 흩어진 점
    vec2 r=rayAt(s); vec4 k=rootAt(s); float gap=(r.y+k.w)/k.z, col=floor(r.x/1.7), dot1=0.; r.y+=9.*(h(vec2(floor(r.x*2.),seed+71.))-.5);   // 점은 둥글지 않고 살이 뻗는 쪽으로 길쭉하다. 살마다 끝이 조금씩 어긋난다
    for(int i=-1;i<2;i++){ float c=col+float(i), y=r.y/64.+h(vec2(c,seed+73.)), row=floor(y); for(int j=-1;j<2;j++){ vec2 q=vec2(c,row+float(j)+17.); float a1=h(q+seed), b1=h(q+seed+7.), c1=h(q+seed+13.); if(a1<.36) continue;
      vec2 e=vec2((r.x-(c+.5+.5*(b1-.5))*1.7)*gap,(y-(row+float(j)+.5+.5*(c1-.5)))*64.)/vec2(mix(3.6,min(9.,gap*1.1),b1),mix(9.,40.,c1*c1)); float l=length(e), d=.16; dot1=max(dot1,1.-smoothstep(1.-d,1.+d,l)); } }
    dot1*=free; dots=dot1; f=mix(f,edgec,dot1); if(cello>.5) band=max(band,dot1);   // 셀로판의 점은 비치지 않는다
  }
  if((finp>3||finq>3)&&fin>.01&&asFin<.5){                                 // 살을 따라가는 무늬. 등, 꼬리, 배마다 조금씩 다르게 나온다
    vec2 r=rayAt(s); float few=1.; r.x*=few; float id=floor(r.x), ib=id/few, far=m.b*255., t=clamp(r.y/max(r.y+far,1.),0.,1.), w=rootAt(s).w*.013, one=h(vec2(id,seed+61.)), two=h(vec2(id,seed+67.)), wide=fbm(vec2(ib*.19+seed,w+3.)), e=.05, x=abs(fract(r.x)-.5);
    if(finp==11||finq==11){                                      // 아래만 다른 색: 뒷지느러미와 배지느러미가 붉거나 노랗고, 꼬리와 등은 푸르거나 까맣다
      vec4 q=rootAt(s); float under=q.w>60.?1.:0.; vec3 lo=finq==11?q1:ink1, up=finq==11?q2:ink2; float dark=step(h(vec2(seed,107.)),.45), tip=smoothstep(34.+26.*wide,8.+10.*one,far)*dark;
      up*=.86+.30*one; if(finq!=11||finp!=12) f=mix(f,up,.92*(1.-under)*(1.-.7*ink)); vec3 g=mix(lo*(.90+.18*one),lo*.62,smoothstep(.30,.48,x)*.45); g=mix(g,vec3(.09,.07,.10),tip*.85*smoothstep(.02,.2,dot(lo,vec3(.3,.6,.1)))); f=mix(f,g,.97*under); zn=under; band=max(band,under*.8); }
    if(finp==12){                                                // 가로줄: 밝은 막을 짧고 어두운 토막이 가로지른다. 꼬리는 살마다 어긋난 토막, 등은 비스듬한 줄, 뒷지느러미는 살을 따라 긴 줄
      vec4 q=rootAt(s); float tail=q.w<40.?1.:0., back=q.w>40.&&q.w<60.?1.:0., thigh=q.x>640.&&q.x<660.?1.:0., len=mix(17.,27.,clamp(softly,0.,1.)), e2=.09, k=0.; vec3 lo=ink2; float rx=r.x*.80, id2=floor(rx); x=abs(fract(rx)-.5); one=h(vec2(id2,seed+61.)); two=h(vec2(id2,seed+67.)); vec3 hi=ink1*(.84+.28*one);
      if(tail>.5){ float row=r.y/len+.5*mod(id2,2.)+.40*(two-.5), bar=abs(fract(row)-.5), thick=mix(.10,.24,h(vec2(id2,floor(row)+seed))); k=max(smoothstep(thick+e2,thick-e2,bar),smoothstep(.38,.48,x)*.80); k=max(k,smoothstep(.80,1.02,t+.10*(one-.5))*.65); }
      else if(back>.5){ float row=r.y/(len*1.15)+.42*(rx-160.)+.16*(two-.5), bar=abs(fract(row)-.5); k=max(smoothstep(.26+e2,.26-e2,bar),smoothstep(.42,.49,x)*.5); }
      else if(thigh<.5){ float gapAt=step(.80,h(vec2(id2,floor(r.y/len)+seed))); k=smoothstep(.24-e2*.5,.24+e2*.5,x)*(1.-.75*gapAt); k=max(k,smoothstep(.86,1.,t)*.6); }
      else k=mix(.92,.25,smoothstep(.36,.12,x));
      f=mix(f,mix(hi,lo,k*.94),finq==11?tail+back:1.); zn=1.-k; band=max(band,.6); }
    if(finp==5){                                                 // 물들임: 뿌리 색이 끝으로 가며 다른 색으로 번진다
      float k=smoothstep(.34,.86,t+.16*(one-.5)+.22*(wide-.5)); vec3 g=mix(ink2,ink1,clamp(k,0.,1.)); f=mix(g,f,ink*.75); zn=k; }
    if(finp==7){                                                 // 색 조각: 살 여러 개를 묶은 큰 조각이 두세 색으로 갈린다
      float g=fbm(vec2(ib*.16+seed+w*7.,r.y*.0062+one*.16)), g2=fbm(vec2(ib*.15+seed+40.+w*9.,r.y*.0055+two*.18)), u=smoothstep(.50-e*.4,.50+e*.4,g), v=smoothstep(.57-e*.4,.57+e*.4,g2); f=mix(f,ink1,u*.95); f=mix(f,ink2,v*.93); zn=max(u,v); band=max(band,zn*.9);
      float k=step(.80,two)*step(t,.45+.5*one)*smoothstep(.36,.18,x); f=mix(f,mix(irid,vec3(.92,.98,1.),.55),k*.85); }
    if(finp==8){                                                 // 세 빛깔 띠: 뿌리 색, 흰색, 끝 색이 살을 따라 뾰족하게 물린다
      float c1=.44+.20*(one-.5)+.10*(wide-.5), c2=.70+.24*(two-.5)+.10*(wide-.5), u=smoothstep(c1-e*.6,c1+e*.6,t), v=smoothstep(c2-e*.6,c2+e*.6,t); f=mix(f,edgec,step(.02,distance(edgec,finc))*(1.-u)); f=mix(mix(f,ink1,u*.97),ink2,v*.95); zn=u; zm=v; band=max(band,u); }
    if(finp==4||finq==4){                                                 // 부챗살: 밝은 줄기가 뿌리에서 끝까지 뻗는다
      float len=cello>.5?.38+.45*one:.50+.62*one, on=step(cello>.5?.44:.30,wide*.7+two*.42), thin=(.50-.30*smoothstep(0.,len,t))*(cello>.5?1.2:1.)*on, k=step(t,len)*smoothstep(thin+.05,thin-.09,x); f=mix(f,finq==4?mix(q1,q2,.35*t):mix(ink1,ink2,.35*t),k*.94); band=max(band,k*.6); }
    if(finp==6||finq==6){                                                 // 맑은 끝: 바깥 막은 희고 비치며 살만 남는다
      float k=smoothstep((finq==6?.46:.36)-e,(finq==6?.72:.66)+e,t+.20*(one-.5)+.20*(wide-.5)), ray=smoothstep(.20,.05,x); k*=1.-dots; zn=max(zn,k); f=mix(f,mix(finq==6?q1:ink1,f,ray*.75),k*.92); a*=1.-.52*k*(1.-ray)*fin; }
    if(finp==10||finq==10){ vec3 i1=finq==10?q1:ink1, i2=finq==10?q2:ink2;                                               // 별꼬리: 몸 둘레에서 흰 살 아홉이 곧게 뻗는다. 끝은 바늘처럼 가늘다. softly(pt.v[8])가 살의 길이라 새끼가 부모를 닮는다
      vec4 q=rootAt(s); float tail=q.w<40.?1.:0., back=q.w>40.&&q.w<60.?1.:0., thigh=q.x>640.&&q.x<660.?1.:0., fat=h(vec2(seed,95.)), far1=clamp(softly,0.,1.), teal=step(h(vec2(seed,97.)),.15), black=step(h(vec2(seed,91.)),.4), kind=h(vec2(seed,101.)), full=smoothstep(.55,.82,pb.y); vec2 ry=rayAt(s); if(finq<10) f=mix(f,mix(finc,irid,smoothstep(.45,.9,finShine)),.9);
      float side=tail>.5?abs(ry.x-100.)/14.6:back>.5?clamp((s.x-300.)/150.,0.,1.):clamp((s.x-345.)/70.,0.,1.);        // 꼬리: 가운데 0, 위아래 끝 1. 등: 뒤 0, 앞 1. 뒷지느러미: 꼬리 쪽 0
      float y=tail>.5?t:back>.5?max(backAt(s.x)-s.y-2.,0.)/115.:max(ry.y,0.)/125.;
      float reach1=tail>.5?mix(mix(.68,.90,far1),mix(.74,.92,far1),full):back>.5?(kind<.2?0.:mix(.36,.72,side)*mix(.76,1.08,far1)):kind>.4?mix(.56,.20,side):0., s0=tail>.5?mix(.05,.0,far1):.0, per=tail>.5?3.3:back>.5?2.9:3.3, ph=tail>.5?.5-100./3.3+.16*(h(vec2(seed,81.))-.5):h(vec2(seed,81.)), u=ry.x/per+ph, k=0., zz=0., mid=0.;
      float R=max(ry.y+q.w,1.), up=tail>.5?max(R-q.w,0.)/max(y,.02):back>.5?115./max((q.y-s.y)/R,.4):125., R0=R-y*up;            // up: 살을 따라 잰 y 1의 길이, R0: 살이 몸에서 나오는 곳. 부채꼴은 바깥으로 갈수록 벌어지니 그만큼 나누어 살의 진짜 폭이 끝에서 모이게 한다
      for(int j=-1;j<2;j++){ float i=floor(u)+float(j), o1=h(vec2(i,seed+83.+q.w)), o2=h(vec2(i,seed+87.+q.w)), c=i+.5+.08*(o2-.5), hi=tail>.5?smoothstep(.55,.85,((c-ph)*per-100.)/14.6):0., len=mix(reach1,max(reach1,.93),hi)*mix(.95,1.04,o1), z=(y-s0)/max(len-s0,.02), v=clamp(z,0.,1.), m=mix(mix(.42,.66,hi),mix(.50,.66,hi),full);          // hi: 등지느러미 뒤로 올라가는 꼬리 맨 위의 살. 가린 만큼 길고 바깥에서 굵어 끝까지 보인다

        float x1=(v-m)/(1.-m), petal=v<m?mix(.30,1.,sin(1.5708*v/m)):pow(max(1.-x1,0.),1.05)*(1.+.55*x1*(1.-x1)), leaf=v<m?mix(.50,1.,sin(1.5708*v/m)):pow(max(1.-x1,0.),.92)*(1.+.60*x1*(1.-x1)), Rm=R0+up*mix(s0,len,m);               // 실제 사진처럼: 뿌리에서 좁게 나와 앞쪽 삼분의 일에서 가장 굵고, 가장자리로 갈수록 길게 가늘어져 바늘처럼 끝난다
        float w=mix(mix(.42,.49,fat)*min(petal*Rm/R,mix(.66,1.,smoothstep(0.,m,v))),.43*leaf,full)*mix(.95,1.05,o2)*(tail+back<.5?.8:1.), d=abs(u-c), e=min(.04,.9/(R*per/q.z)), on=smoothstep(w+e,w-e,d)*step(z,1.)*smoothstep(-.05,.02,z)*step(.03,reach1);
        if(on>k){ k=on; zz=v; mid=1.-d/max(w,.02); } }
      if(tail>.5&&s.y<264.) k*=smoothstep(.90,.995,textureLod(zone,s/size,2.6).r);          // 등지느러미와 맞닿은 선에서는 살을 거둔다(등지느러미 끝에 흰 고리가 생겼다)
      if(thigh>.5||side>1.04&&tail>.5||tail+back<.5&&side>.97) k=0.;
      float core=teal*smoothstep(.30,.72,zz)*(1.-.75*(1.-smoothstep(.0,.30,mid)))*step(back+tail,1.); 
      vec3 cool=mix(i1,mix(vec3(.80,.86,1.),vec3(.90,.84,1.),h(vec2(seed,103.))),.75*step(.45,h(vec2(seed,105.)))*smoothstep(.15,.95,zz+.2*(1.-mid))), g=mix(cool,i2,core);          // 순백이거나, 끝으로 갈수록 옅은 하늘빛과 연보라
      g*=1.-full*.16*smoothstep(.34,.48,x)*smoothstep(.02,.2,zz);          // 넓은 꽃잎 안에는 지느러미 줄기가 옅게 비친다
      g*=1.-.10*smoothstep(.5,1.,sin(y*(tail>.5?150.:95.)))*smoothstep(.45,.05,y); g*=1.08+.45*ink; f=mix(f,g,k*mix(.97,.80,smoothstep(.6,1.,zz))); zn=max(zn,k);
      if(black>.5&&finq!=2){ float rx=ry.x, rr=rx*1.7, ri=floor(rr), rh=h(vec2(ri,seed+93.)), e1=dist-(7.+12.*wide+(8.+34.*rh*rh)*pow(max(1.-2.*abs(fract(rr)-.5),0.),.8)), rim=free*(1.-smoothstep(-4.,4.,e1)); f=mix(f,finq==10?vec3(.09,.07,.10):edgec,rim*(1.-.85*k)); zn=max(zn,rim); }
      if(finq==2){ float rr=ry.x*1.7, rh=h(vec2(floor(rr),seed+93.)), e1=dist-(26.+14.*wide+(10.+46.*rh*rh)*pow(max(1.-2.*abs(fract(rr)-.5),0.),.8)), rim=free*(1.-smoothstep(-4.,4.,e1)); f=mix(f,qe,rim*(1.-.85*k)); zn=max(zn,rim); end2=0.; }   // 별꼬리 + 버터플라이: 넓은 까만 끝이 살을 따라 뾰족뾰족 파고든다
      band=max(band,zn); }
    if(finp==9){                                                 // 블루림: 바깥 3분의 1쯤이 푸르고, 안쪽으로 살을 따라 옅게 번진다
      float c0=.60+.13*(one-.5)+.12*(wide-.5), k=smoothstep(c0-.17,c0+.17,t), tip=smoothstep(c0,c0+.30,t); f=mix(f,mix(ink2,ink1,tip),k*.95); band=max(band,k); }
  }
  if(pat>0&&pat<3&&fin>.01&&asFin<.5&&pb.w>.18&&finp==0){ float k=h(vec2(seed,8.3)), w=h(vec2(floor(rayAt(s).x),seed+33.)), e=5., rim=1.-smoothstep(-e,e,dist-10.-26.*w*w); if(k<.4){ if(kinFar>=0) f=mix(f,vec3(.10,.09,.13),rim*.92); } else if(k>.62){ f=mix(f,mix(f,vec3(.93,.95,.96),.6),rim); a*=1.-.42*rim*fin; } }
  if(finp==1) band=free*(1.-smoothstep(edgeW-soft*90.,edgeW+soft*90.,dist));
  if(finp<4) band*=smoothstep(55.,95.,length((s-vec2(318.,262.))*vec2(1.,.8)));                  // 꼬리 뿌리 틈에는 테두리를 넣지 않는다
  if(finq==11&&finp<3&&fin>.01&&asFin<.5) band*=mix(1.,smoothstep(26.,10.,dist+14.*(jag-.5)),step(60.,rootAt(s).w));   // 아래만 다른 색: 끝에만 좁게 두른다
  if(finp<4) f=mix(f,finp==2?deep(edgec,dist/flyW):edgec,band); if(finp==2) a=mix(a,min(1.,a*1.3),band*vivid(edgec)); if(finp==1||finp==2) zn=band;
  if(end2>0.&&asFin<.5){ end2*=smoothstep(55.,95.,length((s-vec2(318.,262.))*vec2(1.,.8))); f=mix(f,finq==2?deep(qe,dist/flyW):qe,end2); if(finq==2) a=mix(a,min(1.,a*1.3),end2*vivid(qe)); zn=max(zn,end2); zm=max(zm,end2); band=max(band,end2); }
  if(asFin>.5&&dumbo>.5&&cello>.5&&(finp==1||finp==2||finp==5||finp==6||finp==8)){ vec2 k=s-eye.xy-vec2(-92.,26.); float r=length(k)+12.*(n(vec2(atan(k.y,k.x)*7.,seed))-.5); zn=finp==1?smoothstep(40.,49.6,r):smoothstep(24.,40.,r); if(finp==8) zm=smoothstep(38.,50.,r); else if(finp<3) band=zn; }   // 큰 가슴지느러미도 다른 지느러미와 같은 영역이 비친다
  if(cello>6.5&&fin>.01){                                        // 셀로판(색과 따로): 지느러미 색은 그대로 두고 막만 비친다
    vec2 r=rayAt(s); float far=m.b*255., t=clamp(r.y/max(r.y+far,1.),0.,1.), wr=rootAt(s).w*.013, id=floor(r.x), x=abs(fract(r.x)-.5), one=h(vec2(id,seed+161.)), two=h(vec2(id,seed+167.)), fan=fbm(vec2(id*.15+seed+9.,wr+5.));
    float zone1=finp==1||finp==2?zn:finp==5||finp==6?zn:finp==8?zm:finp==7||finp==11||finp==12||finp==10?1.-zn:1.; if(finq==1||finq==2) zone1=max(finp==4?0.:0.,end2); else if(finp==4) zone1=1.-band*1.5; if(finp==3) zone1=1.-dots; zone1=clamp(zone1*(1.-.95*ink),0.,1.);
    if(asFin>.5) zone1=1.-.5*ink;
    float L=dot(f,vec3(.3,.6,.1)), hiC=max(f.r,max(f.g,f.b)), loC=min(f.r,min(f.g,f.b)), none=step(7.95,cello), deg=clamp((cello-7.)/.9,0.,1.), dk=smoothstep(.24,.10,L)*(1.-none), wh=smoothstep(.55,.75,L)*smoothstep(.30,.15,hiC-loC)*(1.-none);
    float line=smoothstep(.13,.02,x), hair=smoothstep(.16,.03,abs(fract(r.x*2.+.25)-.5)), rim=1.-smoothstep(1.5,6.,dist);
    vec3 col=mix(f*1.06,f*.72,line*.6); float al=.44+.26*line+.10*hair+.15*rim;                                   // 색이 든 막
    float bunch=smoothstep(.52,.66,fan+.10*(one-.5)); col=mix(col,mix(vec3(.33,.28,.25),vec3(.09,.07,.08),max(bunch*.85,line*.55)),dk); al=mix(al,.40+.17*line+.10*hair+.42*bunch+.22*rim,dk);   // 검은 물이 옅게 든 막. 살 몇 개는 짙게 뭉친다
    al=clamp(al*mix(.50,.62,deg)+.26*deg,0.,.80); col*=mix(1.12,.98,deg);                                              // 비치는 정도는 아이마다 다르다. 옅으면 물이 살짝 든 막, 짙으면 뒤가 겨우 비친다
    vec3 cl=mix(vec3(.84,.82,.76),vec3(.62,.56,.48),line*.6); float ca=.15+.20*line+.10*hair+.12*rim; col=mix(col,vec3(.93,.95,.96),wh*(1.-line)*.6); al=mix(al,.16+.42*line+.30*rim,wh); if(finp==1||finp==2||finq==1||finq==2){ vec3 ec=finq==1||finq==2?qe:edgec; zone1=mix(zone1,(1.-max(end2,band))*(1.-.95*ink),smoothstep(.5,.7,min(ec.r,min(ec.g,ec.b)))); }   // 하얀 셀로판에는 줄무늬가 없다. 버터플라이와 테두리의 끝이 희면 흰 끝은 그대로 두고 안쪽 색이 비친다
    col=mix(col,cl,none); al=mix(al,ca,none);
    float firm=clamp(.36*line+.10*hair+.46*(1.-smoothstep(1.,5.,dist)),0.,.6)*mix(1.,.7,max(wh,none)); al+=(1.-al)*firm; col=mix(col,col*.86,firm*(1.-wh));   // 살과 끝 테두리는 막보다 살짝 덜 비친다
    float tip=smoothstep(46.,4.,far+14.*(fan-.5)); tip*=mix(1.,.35,max(wh,none)); al+=(1.-al)*tip*mix(.30,.46,dk); col=mix(col,col*mix(.80,.42,dk),tip*(1.-wh));   // 끝으로 갈수록 색이 모여 진해진다(레인보우 팬시 사진)
    f=mix(f,col,zone1); a*=mix(1.,min(al,1.),zone1*fin);
  } else if(cello>.5){                                                  // 셀로판: 막은 비치고 살과 가장자리만 보인다
    float ray=smoothstep(.05,.3,abs(sh-1.)), rim=1.-smoothstep(2.,8.,dist);
    float cz=mod(cello-1.,3.), opq=max(band*.96,ink*.95);       // 비치지 않는 자리. 무늬가 나눈 영역 가운데 어디가 셀로판인지는 아이마다 다르다(render.js의 celloOf)
    if(cz>.5){ opq=finp==5?(cz>1.5?zn:1.-zn):finp==8?(cz>1.5?1.-zm:1.-zn*(1.-zm)):finp==0?1.-ink:1.-zn; if(finp>0) opq=max(opq,ink*.95); }
    vec3 rc=mix(finc*.62,irid,.05+.9*finShine), film=mix(vec3(.93,.95,.96),finc,cz>.5?.18:.45); f=mix(f,rc,ray*(cz>.5?.5:.6)*(1.-opq)); f=mix(f,film,(1.-ray)*(1.-opq)*(cz>.5?.9:.6));   // 살에는 몸 색이 남고 막은 맑다
    a*=mix(1.,min(1.,max(.16+.42*ray+.3*rim,opq)),fin);
  }
  if(glass>1.5&&asFin<.5&&fin<.99){                               // 새 반투명 몸: 색은 clearScale이 정했다. 아가미의 핏빛과 비침만 더한다
    float gill=smoothstep(1.,.35,length((s-vec2(638.,288.))/vec2(26.,30.))+.22*(fbm(s*.06+seed)-.5)), lid=smoothstep(1.,.72,length((s-vec2(632.,290.))/vec2(56.,62.)));
    b=mix(b,vec3(.78,.18,.17),gill*.55*(1.-chip)); b=mix(b,vec3(.90,.45,.40),smoothstep(.95,.35,sh)*lid*.5); sh=mix(sh,max(sh,.86+.12*sh),lid);
    a*=mix(mix(.84,.97,smoothstep(.35,.9,chip+.4*smoothstep(385.,345.,s.x)+.3*gill)),1.,fin);
  } else if(glass>.5&&asFin<.5&&fin<.99){                                // 반투명 몸: 옆구리는 살구색 속살이 비치고, 비늘이 비스듬히 겹쳐 보이는 등과 가장자리는 뿌옇다
    float pale=smoothstep(.42,.80,dot(pig,vec3(.3,.6,.1)))*mix(1.,.45,smoothstep(.2,.6,max(pig.r,max(pig.g,pig.b))-min(pig.r,min(pig.g,pig.b)))), thin1=mix(.70,1.,pale)*(1.-.35*shine)*(1.-chip), rm;   // 색소가 옅은 몸일수록 속이 더 비치지만, 짙은 몸도 보통과 한눈에 구별될 만큼은 비친다
    vec3 cell=scaleAt(P,rm); vec2 up=vec2(0.,4.); float slope=(textureLod(zt,(s+up)/size,0.).r-textureLod(zt,(s-up)/size,0.).r)*63.75/(2.*up.y);   // 겉면이 카메라에서 돌아선 정도
    float haze=clamp(smoothstep(.18,1.0,slope)+.7*smoothstep(.75,1.6,-slope),0.,1.)*smoothstep(700.,650.,s.x), one=h3(floor(cell*.37)+seed+11.);
    haze=clamp(haze+.16*(one-.5)*step(.05,haze),0.,1.);
    float meat=.70+.30*fbm(s*.020+seed), gill=smoothstep(1.,.35,length((s-vec2(638.,288.))/vec2(30.,30.))+.22*(fbm(s*.06+seed)-.5));
    b=mix(b,mix(vec3(.98,.62,.52),pig,.22),meat*(1.-haze)*.72*thin1*mix(smoothstep(205.,250.,s.y),1.,pale));   // 짙은 몸은 등에 제 색이 남고 배로 갈수록 살이 비친다
    b=mix(b,mix(vec3(.97,.95,.94),pig,.12)*(1.-.13*rm),haze*mix(.62,.88,pale)*thin1);                  // 겹친 비늘의 우윳빛. 비늘 테가 보인다
    b=mix(b,vec3(.74,.13,.17),gill*.72*thin1);                                           // 아가미의 핏빛
    float lid=thin1*smoothstep(1.,.72,length((s-vec2(632.,290.))/vec2(56.,62.))), shade=smoothstep(.95,.35,sh)*lid;   // 맑은 살에서는 아가미 둘레의 먹선과 그늘이 검지 않고 붉다
    b=mix(b,vec3(.90,.42,.42),shade*.6); sh=mix(sh,max(sh,.86+.12*sh),lid);
    if(h(vec2(seed,27.3))<.4&&s.x>612.&&s.x<668.){ float on=step(.42,one)*smoothstep(1.,.8,length((s-vec2(640.,288.))/vec2(27.,30.)))*(1.-.8*rm); b=mix(b,mix(irid,vec3(.85,.95,1.),.35*one),on*.62*thin1); }   // 몇몇 아이는 아가미 덮개의 비늘만 푸르게 반짝인다
    a*=mix(mix(.95,min(1.,bodyA(s.x)+.24*haze+.2*gill),thin1),1.,max(fin,chip*.95));
  }
  if(rose>0.&&fin>.4) { float r=ruff(s,s.x<332.&&textureLod(zone,s/size,0.).r>.5); sh*=1.+rose*(.27*r-.10*smoothstep(-.5,-1.,r))*smoothstep(170.,30.,dist)*smoothstep(80.,170.,length(s-vec2(430.,270.))); }
  f*=1.-.42*under; if(myth>0&&fin>.01) f=mythFin(s,asFin,m.b*255.,a);
  vec3 c=tone(mix(b,f,fin),sh)+(1.-fin)*gloss(sh)+(1.-fin)*min(glass,1.)*.07;
  if(myth==1) c=mix(c,vec3(.42,.66,.88)*(.55+.6*dot(c,vec3(.3,.6,.1))),.62*smoothstep(.62,.18,dot(c,vec3(.3,.6,.1))));   // 얼음의 그늘은 잿빛이 아니라 푸르다
  if(myth==3) c=mix(c,mix(b,f,fin),.45); if(myth==4) c=mix(c,mix(b,f,fin),.70*smoothstep(.45,.8,mix(b,f,fin).r));   // 맑은 물과 달은 그늘에 잿빛이 되지 않는다
  if(myth==2) c=mix(c,mix(b,f,fin),.75*smoothstep(.15,.55,mix(b,f,fin).g));   // 빛나는 자리는 붓자국의 그늘에 묻히지 않는다
  if(sty==0){ c=wash(c,P,s,sh,fin); a*=mix(1.,.9,fin*smoothstep(.5,.75,fbm(s*.021+seed+60.))); }
  if(quillAt.x>=0.) a*=smoothstep(.12,.7,quillAt.y);
  if(gap<98.){ a*=smoothstep(-.9,.9,gap); }
  return vec4(clamp(c,0.,1.)*a,a);
}
#ifdef BAKE
void main(){                                                     // 무늬와 색은 베타가 바뀔 때 한 번만 굽는다
  if(face>1){ o=paint(gl_FragCoord.xy,face==3?1.:0.); return; }
  if(face==1&&suit>.5){                                          // 옷을 입은 앞얼굴: 옆 그림의 색이 그대로 앞까지 이어진다
    vec2 g=vec2(gl_FragCoord.x,view.y-gl_FragCoord.y); vec4 m=textureLod(ftex,g/view,0.); vec2 s=vec2(500.+m.b*300.-7.,faceTop+g.y/scale); float a=0.; vec4 c=vec4(0.);
    for(int i=0;i<12;i++){ c=textureLod(coat,s/size,0.); if(c.a>.97) break; s+=vec2(-3.,s.y<279.?1.2:-1.2); } c.rgb/=max(c.a,.05); float w=.7; c.rgb=mix(c.rgb,(textureLod(coat,(s+vec2(-9.,-4.))/size,3.).rgb+textureLod(coat,(s+vec2(-9.,4.))/size,3.).rgb)*.5,w); o=dyed(vec4(clamp(c.rgb*pow(max(m.g*2.008,.02),1.1),0.,1.),1.)); return; }
  if(face==1){                                                   // 앞얼굴. 옆모습과 같은 입체 무늬를 쓴다
    vec2 g=vec2(gl_FragCoord.x,view.y-gl_FragCoord.y);
    vec4 m=textureLod(ftex,g/view,0.); float sh=m.g*2.008;
    vec3 P=vec3(500.+m.b*300.,faceTop+g.y/scale,g.x/scale-60.), bc=bodyCol(P); if(glass>.5&&glass<1.5){ float l0=smoothstep(.42,.80,dot(pig,vec3(.3,.6,.1))), up=smoothstep(262.,226.,P.y); bc=mix(bc,mix(mix(vec3(.98,.62,.52),pig,.22),mix(vec3(.97,.95,.94),pig,.12),up*mix(.75,1.,l0)),.55*(1.-l0)*(1.-.35*shine)*(1.-chip)); }   // 짙은 몸의 앞얼굴도 옆모습처럼 비친다. 가운데에 짙은 줄이 남았다
    vec3 c=tone(bc,sh)+gloss(sh);
    if(sty==0) c=wash(c,P,P.zy,sh,0.);
    float a=bodyA(P.x); o=vec4(clamp(c,0.,1.)*a,a); return;
  }
}
#else
void main(){
  vec2 q=(vec2(gl_FragCoord.x,view.y-gl_FragCoord.y)-pos)/scale;
  float ca=cos(ang),sa=sin(ang); q=mat2(ca,-sa,sa,ca)*q; q.x/=dir;
  vec2 p=q+vec2(455.,275.), gx=dFdx(p)/size, gy=dFdy(p)/size;
  
  if(showRaw>.5){ if(p.x<0.||p.y<0.||p.x>size.x||p.y>size.y) discard; vec2 u=p/size; o=vec4(texture(raw,u).rgb,1.)*texture(tex,u).a; return; }
  float in1=mouth(p); if(in1>1.5) discard;
  if(in1>.5){ vec2 c=p-jaw.xy, l=jaw.zw-jaw.xy; float a=mod(atan(c.y,c.x)-atan(l.y,l.x)+3.1416,6.2832)-3.1416, k=(a/gape+GAPE_UP)/(GAPE_DN+GAPE_UP); o=vec4(gullet(smoothstep(.45,1.,k)),1.); return; }
  if(belly+eggs>0.){ float w=swell(p.x); p.y-=w*clamp((p.y-275.)/(75.+w),0.,1.); }
  if(girl.x>0.) p.y+=waist(p.x)*clamp((p.y-265.)/36.,-1.,1.);
  if(suit>.5){ vec2 at; vec4 c=suited(p,gx,gy,at); o=papilla(ail(c,at),p); return; }
  float hole, hole2; vec2 s=p; if(split==1.) hole=0.; else s=warp(p,hole,0); float edge=keen; vec2 s2=s; float soft=2.6, z2=0.; vec2 on=textureLod(zone,s/size,soft).rg; float z=split==1.?1.:on.r; if(p.x<430.&&split<2.){ s2=warp(rooted(p),hole2,1); hole2*=rim2(p); vec2 o2=textureLod(zone,s2/size,soft).rg; z2=o2.g*hole2>0.?max(o2.r,length((s2-vec2(350.,264.))/vec2(80.,34.))<1.?1.:0.):0.; }   // 꼬리 뿌리는 몸 밑으로 이어진다
  if(on.g==0.) z=1.;                                             // 빈 자리에서는 색을 읽지 않는다   // 수채화는 두 겹이 조금 겹치게 해서 사이가 갈라지지 않는다
  if(!inside(s)||hole<.5) z=1.; if(!inside(s2)) z2=0.;
  float cover=1.; if(stalk>0.&&split!=1.&&s.x<352.&&s.x>280.&&abs(s.y-264.)<66.&&hole>.5){ float tz=textureLod(zone,s/size,0.).r; cover=mix(1.,smoothstep(1.06,.86,length((s-vec2(342.,264.))/vec2(51.,62.))),smoothstep(.2,.6,tz))*mix(1.,smoothstep(54.,49.,abs(s.y-264.)),max(smoothstep(.2,.6,tz),step(.5,neat)*step(s.y,264.)*smoothstep(345.,335.,s.x))); if(cover>0.&&on.g>0.) z=0.; }
  vec4 c=vec4(0.); if(z<.96) c=cover*textureGrad(coat,s/size,gx,gy)*smoothstep(.96,.8,z)*(split==1.?1.:edge);
  vec4 tl=vec4(0.); if(z2>.02){ vec4 t=textureGrad(coat,s2/size,gx*(1.+.5*fold.x),gy*(1.+.5*fold.x))*hole2*smoothstep(.04,.2,z2); t.rgb*=1.-.13*fold.x*sin(atan(s2.y-264.,322.-s2.x)*17.); tl=t; }
  if(dbl>.5&&p.x<430.&&split<2.){ float hole3, d1=lobeD, d3; vec2 s3=warp(rooted(p),hole3,2); hole3*=rim2(p); d3=lobeD; vec4 t3=vec4(0.); if(inside(s3)){ vec2 o3=textureLod(zone,s3/size,soft).rg; float z3=o3.g*hole3>0.?o3.r:0.;
      if(z3>.02){ t3=textureGrad(coat,s3/size,gx*(1.+.5*fold.x),gy*(1.+.5*fold.x))*hole3*smoothstep(.04,.2,z3); t3.rgb*=1.-.13*fold.x*sin(atan(s3.y-264.,322.-s3.x)*17.); } }
    bool swap=upper>.5; vec4 a=swap?t3:tl, b=swap?tl:t3; float d=swap?d3:d1; b.rgb*=1.-(.15*smoothstep(-26.,0.,d))*smoothstep(330.,250.,p.x); if(b.a>a.a){ if(!swap) s2=s3; } else if(swap) s2=s3; a=mix(a,a*.7+b*.3,step(.5,b.a)*step(.5,a.a)*step(.0,dbl-2.)); tl=a+b*(1.-a.a); }   // 앞 갈래 밑의 뒷갈래에는 옅은 그늘이 진다
  
  if(false&&c.a>0.&&textureLod(tex,s/size,0.).r>.5){   // 오버하프문: 꼬리가 등과 뒷지느러미를 앞에서 덮고, 덮인 지느러미에는 꼬리의 옅은 그늘이 진다
    float h4, under=0.; for(int i=1;i<4;i++){ vec2 q=warp(p-vec2(float(i)*5.,0.),h4,1); if(h4>.5&&inside(q)&&textureLod(zone,q/size,0.).r>.5&&textureLod(tex,q/size,0.).a>.5) under+=.34; }
    c.rgb*=1.-.30*under; if(tl.a>0.){ c=tl+c*(1.-tl.a); s=s2; tl=vec4(0.); }
  }
  if(stalk>0.&&split!=1.&&c.a>0.&&s.x<352.&&s.x>290.&&abs(s.y-264.)>38.5&&abs(s.y-264.)<56.){ float bl=s.y<264.?39.4:38.5+8.*smoothstep(312.,345.,s.x), wing=smoothstep(bl,bl+2.5,abs(s.y-264.))*smoothstep(352.,349.,s.x)*max(textureLod(zone,s/size,0.).r,step(.5,neat)*step(s.y,264.));
    if(wing>0.){ float w=tl.a; if(split>1.){ float h1=0., h2=0.; vec2 q=warp(rooted(p),h1,1); h1*=inside(q)?textureLod(tex,q/size,0.).a:0.; if(dbl>.5){ q=warp(rooted(p),h2,2); h2*=inside(q)?textureLod(tex,q/size,0.).a:0.; } w=max(h1,h2)*rim2(p); } c*=mix(1.,w,wing); } }
  if(tl.a>0.){ if(c.a<.5) s=s2; c+=tl*(1.-c.a); }   // 접힌 꼬리에는 주름이 진다
  if(dumbo>.01&&split!=1.){                                               // 덤보: 가슴지느러미만 따로 크게 겹친다
    float sw=sin(T*5.)*.16-.12; vec2 base=eye.xy+vec2(-92.,26.), k=p-base; k.y-=sin(T*3.+p.x*.011)*1.5;
    k=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*k/vec2(1.95,1.8)+base;
    float lv=max(0.,-log2(scale*1.9)), w=textureLod(ptex,k/size,lv).r*dumbo; if(w>.01&&k.x>2.&&k.y>2.&&k.x<size.x-2.&&k.y<size.y-2.){ vec4 e=textureLod(coatF,k/size,lv)*w; c=e+c*(1.-e.a); }
  }
  o=papilla(ail(c,s),p); 
}
#endif`.replace(/GAPE_DN/g, GAPE[0].toFixed(2)).replace(/GAPE_UP/g, GAPE[1].toFixed(2));

// 꼬리 길이, 펼침, 등과 뒷지느러미, 처짐, 살 사이 파임, 끝이 모이는 정도(스페이드. -1은 둥근 라운드), 꽃잎 주름(로즈), 꼬리각을 좁히는 정도(위아래로 저마다 이 라디안. 0이면 반달)
const TAILS = { veil: [1.62, .64, .95, .26, 0, .82], plakat: [.5, .74, .48, 0, 0, -1, 0, .32], delta: [1, .8, .82, .04, 0, 0, 0, .40], crown: [1.12, .98, 1.02, 0, 1], half: [1, 1, 1, 0, 0], sun: [1.24, 1.06, 1.12, 0, .42, 0, 0, -.11], spade: [1.12, .94, .8, .04, 0, 1, 0], rose: [1.06, 1.1, 1.14, 0, 0, 0, 1], hmpk: [.64, .82, .6, 0, 0, 0, 0, -.09], comb: [1.08, .86, .92, .08, .36, 0, 0, .25], round: [.8, .9, .74, .02, 0, -1, 0] };
// 꼬리 길이(f.fin, 0~1)에 따라 살이 길어지는 폭. 꼬리각이 큰 꼬리일수록 더 길어져 등, 뒷지느러미와 이어져 보인다. 짧은 끝은 모두 .88배
const GROW = { veil: .28, plakat: .24, delta: .34, crown: .5, half: .54, sun: .46, spade: .34, rose: .52, hmpk: .34, comb: .38, round: .32 }, reachOf = (tail, fin) => .88 + fin * (GROW[tail] || .24);
// 금속빛의 띠: 등에서 배로 가며 다섯 색, 반짝이는 색, 밝은 곳의 색
const ORE = { copper: [.66, .60, .70, .88, .75, .58, .90, .64, .38, .71, .44, .30, .50, .29, .47, 1, .90, .66, 1, .8, .55], plat: [.76, .79, .85, .93, .94, .97, .97, .96, .95, .85, .87, .92, .74, .76, .88, 1, 1, 1, .9, .95, 1], gold: [.78, .62, .34, .98, .87, .55, .97, .77, .31, .87, .60, .20, .70, .43, .22, 1, .96, .74, 1, .85, .45] };
// 더블테일은 갈래마다 제 부채라서 꼬리 전체가 한 갈래보다 넓다: 길이, 펼침, 꼬리각을 좁히는 정도. 없는 꼬리는 TAILS 그대로. DFOLD는 평소에 접는 정도(한 갈래의 몇 배)
const TWIN = { plakat: [.68, 1, .06], hmpk: [.78, 1.02, -.06], round: [.86, 1.02, 0], delta: [1, .98, .16], comb: [1.08, 1, .08], half: [1, 1.06, 0], sun: [1.12, 1.08, -.08], crown: [1.08, 1.06, 0], rose: [1.06, 1.12, 0], spade: [1.12, 1, 0], veil: [1.62, .7, 0] }, DFOLD = .5;
const tailOf = (tail, dbl) => { const T = TAILS[tail], W = dbl && TWIN[tail]; return W ? [W[0], W[1], ...T.slice(2, 7), W[2]].map(v => v || 0) : T; };
// 더블테일의 두 갈래가 겹치는 각(라디안). 꼬리각이 큰 꼬리는 겹치고, 좁은 꼬리는 벌어진다. 겹치는 정도는 아이마다 다르다
const lapOf = (lk, s) => TAILS[lk.t.tail][1] < .95 && lk.t.tail !== 'hmpk' ? -.02 - .08 * (lk.seed * 3 % 1) : -.03 + .45 * (lk.seed * 3 % 1);
// 숏바디: 그림은 그대로 두고 몸통 기둥 사이를 좁힌다. 그래서 입, 눈, 지느러미가 함께 따라오고 어느 쪽에서 봐도 틈이 없다
// 얼굴 모양: snout은 긴 주둥이(1)와 짧은 주둥이(-1), brow는 볼록이마(1)와 오목이마(-1). 0이면 원래 그림 그대로다
// 그림이 아니라 입체를 고치므로 옆, 도는 중간, 앞이 모두 같은 얼굴이다. mold는 VS3 안에도 똑같이 있다
const REACH = [.36, .4], WIDE = .1, MOLD = [.16, .2, 19, 12], MOUTH = 283,                // 길이가 느는 정도, 주는 정도 / 코끝 좁히기, 뭉툭하게, 이마 높이, 눌린 깊이. WIDE는 앞에서 본 얼굴 폭
  mold = (x, y, snout, brow) => (MOUTH - y) * snout * (snout > 0 ? MOLD[0] : MOLD[1]) * step01(640, 735, x) - brow * (brow > 0 ? MOLD[2] * step01(585, 668, x) * step01(735, 690, x) : MOLD[3] * step01(618, 672, x) * step01(728, 684, x)) * Math.min(1, Math.max(0, (272 - y) / 30));
// 등선: back[0]은 둥근 정도(-1 곧은 등 ~ 1 둥근 등), back[1]은 가장 높은 자리(-1 등지느러미 쪽 ~ 1 머리 뒤 어깨), back[2]는 원래 그림의 등에 있던 모서리(x 560)를 둥글리는 정도. 등지느러미도 등을 따라 함께 오르내리고 배는 그대로다. ridge는 VS3 안에도 똑같이 있다
const RIDGE = [12, 7, 3], ridge = (x, y, back) => { const t = Math.min(1, Math.max(0, (x - 320) / 395)); const c = Math.min(1, Math.max(0, (x - 495) / 130)); return (RIDGE[2] * back[2] * (.5 - .5 * Math.cos(6.2832 * c)) - (.5 - .5 * Math.cos(6.2832 * t)) * (back[0] * RIDGE[0] + back[1] * RIDGE[1] * 3.2 * (2 * t - 1))) * step01(275, 225, y); };
const PLUMP = 15, SHORT = .46, squeeze = (x, short, snout = 0) => (1 - short * SHORT * step01(312, 385, x) * step01(682, 590, x)) * (1 + snout * (snout > 0 ? REACH[0] : REACH[1]) * step01(676, 704, x)), hump = x => step01(310, 480, x) * step01(730, 560, x);
// 몸 가운데(MID)에서 코끝까지의 길이. 먹이를 무는 자리를 셀 때 쓴다
const snoutLen = (short, snout = 0) => { let d = 0; for (let x = 500; x < 738; x += 2) d += 2 * squeeze(x + 1, short, snout); return d; },
  tailLen = short => { let d = 0; for (let x = 305; x < 500; x += 3) d += 3 * squeeze(x + 1.5, short); return d; };   // 가운데에서 꼬리 뿌리까지

// 야생 종의 옷 한 벌. 종마다 따로 그린 옆모습 그림을 색까지 그대로 입힌다. 자리 값은 843x560 그림 위의 자리다 (합치기/야생그림/cut.py가 잰다)
// n 모음 그림의 칸, eye 눈, jaw 입꼬리와 입 끝, top과 bot 몸의 등선과 배선(x 300부터 8마다), tail 꼬리 자리, dors와 anal 지느러미 밑동(뒤, 앞), pelv 배지느러미 뿌리, fan 꼬리 반쪽의 각, box 그림이 있는 자리
const SUIT = {"im":{"n":0,"paw":"#54706c","grow":1,"eye":[685.9,274.2,15.5],"jaw":[709.2,297.0,735.0,279.0],"top":[224,224,224,224,224,225,227,228,228,228,227,226,226,224,222,220,218,216,214,212,210,209,207,206,205,205,205,205,205,205,205,205,206,207,208,209,210,211,213,215,218,220,223,226,229,232,236,240,244,248,252,256,261,266,271],"bot":[311,311,311,311,309,305,306,306,307,308,309,310,311,312,313,314,314,315,316,317,318,319,320,321,322,323,324,325,327,328,329,330,331,332,332,333,333,333,333,333,332,331,329,327,326,325,323,321,319,316,311,307,302,296,288],"tail":[246,149,233,153,216,162,192,185,175,216,167,245,166,256,173,292,182,316,189,328,214,355,238,367,261,370,285,363,296,357,314,339,332,316,332,312,335,310,335,223,337,221,315,183,301,167,275,151],"dors":[412.2,222.4,483.7,206.9],"anal":[336.5,305.5,560.4,330.1],"pelv":[598.8,332.8],"gill":[660.0,287.9],"pec":[611.1,300.1],"fan":1.46,"box":[170,120,737,475]},"ma":{"n":1,"paw":"#c55c4c","grow":1,"eye":[681.0,265.7,14.9],"jaw":[707.5,283.9,735.0,279.0],"top":[229,229,229,229,231,232,232,232,232,231,231,230,229,228,227,225,223,221,220,218,217,216,216,216,216,216,216,216,216,217,217,218,218,219,220,221,222,223,225,226,228,230,232,234,236,239,241,244,246,248,252,255,260,267,276],"bot":[298,298,298,299,298,298,299,300,301,303,304,306,307,308,309,311,312,313,315,316,317,318,319,320,321,322,323,324,324,325,325,326,326,326,326,326,327,326,326,325,324,323,323,323,321,320,318,316,314,311,308,304,299,294,286],"tail":[252,186,231,193,208,215,199,231,195,243,193,270,204,306,212,317,228,333,249,342,269,342,292,332,328,301,335,300,335,229,325,227,303,207,279,192,265,187],"dors":[400.5,228.6,478.3,215.7],"anal":[337.3,297.3,513.9,323.7],"pelv":[566.0,326.0],"gill":[631.5,276.9],"pec":[609.6,288.4],"fan":1.21,"box":[197,163,736,396]},"di":{"n":2,"paw":"#aa8b75","grow":1,"eye":[684.6,269.5,18.0],"jaw":[709.2,288.3,735.0,279.0],"top":[228,228,228,228,231,234,234,235,234,234,234,234,233,233,232,231,230,228,227,225,224,223,222,221,219,219,220,219,220,220,220,220,221,221,222,223,224,225,227,228,230,231,234,236,239,241,243,247,250,252,256,260,263,267,274],"bot":[298,298,298,300,300,298,298,299,300,301,302,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,321,322,322,323,323,323,324,324,324,324,324,322,321,320,318,317,316,314,312,310,307,304,300,296,291,285],"tail":[335,302,335,230,312,219,272,206,260,205,223,209,210,216,196,219,179,231,166,235,152,244,131,249,125,254,85,258,79,263,85,268,120,270,126,272,130,276,140,277,155,282,167,288,181,299,195,305,211,318,225,321,241,328,279,328,311,315,330,303],"dors":[422.6,230.3,495.7,220.0],"anal":[341.1,297.4,552.6,322.8],"pelv":[594.0,323.8],"gill":[625.2,282.1],"pec":[599.0,294.8],"fan":1.1,"box":[82,100,736,460]},"mh":{"n":3,"paw":"#437677","grow":1,"eye":[688.8,270.5,14.4],"jaw":[712.3,288.1,735.0,279.0],"top":[224,224,224,224,224,224,226,227,227,227,226,225,225,224,222,221,219,216,214,212,210,209,207,206,205,204,203,203,203,203,204,204,204,205,206,207,208,210,212,214,216,219,221,224,228,231,234,239,243,247,252,256,260,265,272],"bot":[305,305,305,305,306,306,306,308,309,310,311,312,312,313,314,315,316,317,318,319,320,321,322,322,323,324,325,325,326,326,327,327,328,328,328,328,328,328,328,328,327,326,325,323,321,320,319,317,315,312,308,304,299,294,287],"tail":[274,157,257,158,239,163,211,183,194,205,183,228,178,248,179,266,184,288,197,317,207,329,223,343,240,353,253,356,279,356,292,351,308,340,336,310,335,226,342,220,320,186,307,171,294,164],"dors":[410.5,222.3,496.3,204.4],"anal":[338.7,305.7,559.0,327.8],"pelv":[605.9,327.5],"gill":[637.3,283.1],"pec":[614.7,295.5],"fan":1.54,"box":[182,117,737,456]},"sm":{"n":4,"paw":"#6c615d","grow":1,"eye":[685.8,272.9,14.2],"jaw":[709.6,290.9,735.0,279.0],"top":[222,222,222,222,222,222,225,228,229,229,229,228,227,226,224,223,221,219,217,216,214,213,212,211,210,210,210,210,210,210,210,210,211,212,213,214,215,216,218,220,222,224,226,229,232,236,239,242,245,249,254,257,261,266,271],"bot":[308,308,308,308,310,309,310,311,312,312,313,314,314,315,316,317,318,318,319,320,320,321,321,322,322,323,324,324,325,325,326,326,327,327,328,328,328,328,328,328,328,327,325,323,322,322,319,317,315,311,307,303,298,294,286],"tail":[285,168,260,169,239,178,225,188,206,209,194,232,193,241,189,251,189,261,193,277,200,296,209,312,231,336,259,349,293,346,318,330,335,312,335,224,341,223,345,219,325,193,311,179],"dors":[401.8,226.2,494.3,210.4],"anal":[337.0,308.7,559.9,326.9],"pelv":[606.2,327.9],"gill":[634.6,283.9],"pec":[611.9,295.4],"fan":1.57,"box":[193,128,737,456]},"sm1":{"n":5,"paw":"#9b7b5d","grow":1,"eye":[691.5,273.3,14.2],"jaw":[713.0,292.2,735.0,279.0],"top":[223,223,223,223,223,223,226,228,230,230,230,230,229,228,227,225,224,222,220,218,217,215,213,212,211,210,210,210,210,210,210,210,210,211,212,213,214,216,217,219,221,223,225,228,231,235,238,241,245,249,253,257,261,266,273],"bot":[306,306,306,306,306,307,307,308,309,310,311,312,313,314,315,316,316,317,318,319,320,321,322,322,323,324,324,325,326,326,327,327,327,327,328,328,328,328,328,328,328,327,325,323,323,322,319,317,314,312,308,303,299,293,287],"tail":[280,146,262,147,244,152,222,166,205,183,188,212,176,245,182,276,190,302,204,327,227,349,242,358,251,359,260,363,284,361,305,350,322,333,334,316,336,310,339,309,335,305,335,225,342,225,346,220,330,186,315,165,303,154,295,153],"dors":[411.0,226.5,498.8,210.7],"anal":[340.4,306.6,557.4,327.4],"pelv":[603.3,327.8],"gill":[636.1,287.4],"pec":[611.8,301.0],"fan":1.61,"box":[180,112,736,453]},"sm2":{"n":6,"paw":"#966157","grow":1,"eye":[684.5,273.6,15.8],"jaw":[709.2,291.5,735.0,279.0],"top":[226,226,226,226,226,226,228,229,229,229,228,228,227,225,224,222,220,218,216,214,212,211,210,208,208,208,208,208,208,208,208,208,209,210,211,212,213,214,216,218,220,222,225,229,232,235,238,242,246,250,254,258,262,266,272],"bot":[303,303,303,304,304,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,323,324,325,326,326,327,327,328,328,328,329,329,329,329,328,329,328,326,325,325,322,320,317,315,313,308,304,299,294,286],"tail":[265,159,243,163,219,179,205,193,181,232,161,252,179,271,198,312,222,340,248,354,278,355,303,344,333,312,335,307,335,228,340,227,344,223,323,189,305,171,296,165,290,165,276,159],"dors":[403.5,225.6,490.8,208.2],"anal":[338.5,303.5,553.5,327.6],"pelv":[602.2,328.3],"gill":[632.2,285.7],"pec":[609.1,297.7],"fan":1.55,"box":[165,110,736,481]},"br":{"n":7,"paw":"#9e393f","grow":1,"eye":[689.0,275.3,16.3],"jaw":[711.2,292.1,735.0,279.0],"top":[228,228,228,228,228,226,229,231,231,230,230,228,228,227,226,225,223,221,219,218,216,214,213,212,212,212,212,212,212,213,213,213,214,214,215,216,217,218,220,222,224,226,229,231,234,237,240,243,246,250,254,258,262,266,272],"bot":[302,302,302,303,305,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,318,320,321,322,322,323,324,324,325,326,326,327,328,328,328,327,327,327,326,326,324,322,320,320,319,317,315,313,310,307,302,298,293,286],"tail":[254,184,244,187,233,195,224,198,205,219,201,231,195,239,191,263,195,270,198,289,214,314,237,333,249,339,278,341,305,331,335,307,335,229,341,224,304,192,296,191,279,183],"dors":[416.4,225.1,495.3,211.7],"anal":[338.5,302.5,558.5,327.0],"pelv":[601.4,326.8],"gill":[634.8,286.0],"pec":[610.8,297.1],"fan":1.47,"box":[195,122,736,423]},"ap":{"n":8,"paw":"#86383c","grow":1,"eye":[690.6,273.6,14.6],"jaw":[712.2,291.9,735.0,279.0],"top":[229,229,229,229,227,228,230,230,231,230,230,230,229,228,228,227,226,224,223,221,220,218,218,216,215,216,216,216,216,216,216,216,217,217,218,219,220,221,223,225,226,229,231,233,236,239,242,244,248,251,255,259,263,267,273],"bot":[301,301,301,302,302,302,303,304,305,306,306,307,308,309,310,310,311,311,312,313,314,314,315,316,316,317,318,318,319,319,320,320,321,322,322,322,322,322,322,322,322,321,320,319,319,318,316,314,312,310,306,302,297,292,286],"tail":[271,184,247,186,220,200,209,211,199,226,193,239,191,252,191,274,193,283,208,313,233,335,263,345,275,345,304,334,335,305,335,226,337,224,306,197],"dors":[424.3,226.2,492.9,216.1],"anal":[338.6,301.7,559.7,321.0],"pelv":[602.9,322.1],"gill":[635.8,285.0],"pec":[611.5,296.8],"fan":1.44,"box":[194,122,736,448]},"ja":{"n":9,"paw":"#8b4042","grow":1,"eye":[689.9,274.0,13.0],"jaw":[712.2,289.7,735.0,279.0],"top":[233,233,233,233,231,233,234,235,235,234,234,233,232,231,230,229,228,226,225,224,222,221,220,219,218,218,218,218,218,218,218,219,219,220,220,221,222,224,225,227,229,230,233,235,238,240,242,245,248,252,255,259,262,266,271],"bot":[298,298,298,298,298,299,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,318,319,320,321,321,322,322,322,323,323,323,323,323,323,322,321,320,318,317,316,314,312,310,308,305,301,296,292,285],"tail":[245,186,225,196,201,219,191,239,186,262,196,294,217,322,229,332,243,339,272,342,297,334,335,301,336,228,326,217,300,195,276,185],"dors":[418.4,229.6,492.6,218.8],"anal":[337.9,298.2,548.9,321.7],"pelv":[601.7,322.4],"gill":[638.9,284.3],"pec":[616.3,294.7],"fan":1.36,"box":[190,127,737,430]},"ru":{"n":10,"paw":"#d55049","grow":1,"eye":[689.9,276.0,13.7],"jaw":[712.1,294.4,735.0,279.0],"top":[233,233,233,233,231,234,235,235,235,235,234,234,233,233,232,231,231,230,228,227,225,224,223,222,220,220,221,221,221,222,222,222,223,224,224,225,226,228,229,230,232,233,236,238,240,242,245,247,250,253,257,260,263,267,273],"bot":[297,297,297,300,299,297,297,298,299,300,301,302,304,305,306,307,309,310,311,312,313,314,315,316,318,318,319,320,321,321,322,323,326,324,324,324,324,324,325,325,325,324,322,321,320,319,317,316,315,312,308,304,299,294,287],"tail":[249,191,242,194,236,194,230,199,220,203,201,224,197,239,194,242,191,251,193,253,191,267,199,295,205,302,205,306,222,323,237,333,242,333,247,336,269,337,296,328,331,301,335,300,335,230,293,198,288,198,268,190],"dors":[427.3,230.6,498.3,220.7],"anal":[339.3,296.0,542.2,322.3],"pelv":[595.2,324.4],"gill":[636.2,288.4],"pec":[612.6,300.7],"fan":1.25,"box":[194,126,736,425]},"co":{"n":11,"paw":"#de6c5a","grow":1,"eye":[688.7,272.9,12.0],"jaw":[711.6,291.2,735.0,279.0],"top":[225,225,225,225,224,224,226,227,227,227,226,226,225,224,223,222,220,218,216,214,212,210,208,207,206,205,206,206,206,206,206,207,208,208,210,210,212,213,215,217,220,222,225,227,230,234,237,241,245,248,252,257,261,266,271],"bot":[304,304,304,305,306,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,322,323,324,325,325,326,327,328,328,329,329,330,330,330,330,330,330,330,330,328,327,325,325,323,321,319,317,314,310,305,300,295,287],"tail":[269,165,242,171,235,177,231,178,209,200,203,215,196,225,192,263,195,270,197,290,203,299,209,315,232,339,252,350,263,349,276,351,299,340,311,332,335,308,335,226,340,221,319,194,308,183,279,167],"dors":[404.6,224.2,497.3,206.2],"anal":[336.4,305.5,555.5,329.2],"pelv":[602.0,330.0],"gill":[639.1,283.7],"pec":[617.0,295.2],"fan":1.5,"box":[195,130,737,464]},"bu":{"n":12,"paw":"#924953","grow":1,"eye":[691.5,273.0,15.5],"jaw":[712.9,289.4,735.0,279.0],"top":[232,232,232,231,230,233,234,234,234,233,232,232,231,230,230,229,228,226,225,224,223,222,221,220,219,218,219,219,219,219,219,220,220,221,222,223,224,225,226,227,229,231,233,235,238,240,242,245,249,252,256,259,262,267,273],"bot":[297,297,297,298,300,298,298,299,300,302,303,304,305,306,307,308,310,311,312,313,314,315,316,317,318,319,319,320,321,322,322,323,323,324,324,324,324,324,324,324,324,323,321,320,319,319,316,314,313,310,307,303,298,292,286],"tail":[261,189,233,193,216,202,195,223,190,237,184,244,181,261,183,276,188,287,188,294,194,304,207,319,223,333,247,342,273,340,291,335,335,301,335,228,296,200],"dors":[415.9,229.4,502.7,218.7],"anal":[338.5,297.4,553.6,323.3],"pelv":[599.4,324.3],"gill":[640.4,284.4],"pec":[617.9,295.7],"fan":1.27,"box":[185,127,736,424]},"li":{"n":13,"paw":"#885d5d","grow":1,"eye":[689.8,273.5,14.2],"jaw":[711.6,290.6,735.0,279.0],"top":[231,231,231,231,229,231,232,233,233,233,232,232,231,230,229,227,226,224,222,221,219,218,217,216,215,216,216,216,216,216,217,217,217,218,218,219,220,222,224,225,227,229,232,234,237,239,242,245,249,252,256,259,262,266,271],"bot":[299,299,299,299,300,300,301,302,303,304,305,306,307,308,309,310,311,311,312,313,314,315,316,316,317,318,319,319,320,320,321,322,322,323,323,323,323,324,324,324,324,322,321,320,319,318,316,314,312,309,306,302,297,293,285],"tail":[270,179,241,183,218,197,198,222,187,254,191,268,192,282,203,304,212,313,217,322,242,339,261,343,285,340,302,333,316,322,335,302,336,225,303,192],"dors":[414.5,228.5,492.9,215.5],"anal":[338.2,300.0,553.0,322.2],"pelv":[599.5,323.6],"gill":[636.3,284.0],"pec":[612.6,295.0],"fan":1.43,"box":[191,119,737,462]},"pe":{"n":14,"paw":"#9b9690","grow":1,"eye":[686.5,273.4,14.0],"jaw":[710.1,291.1,735.0,279.0],"top":[227,227,227,227,225,228,229,229,229,228,228,227,226,225,223,222,220,218,216,214,212,210,209,208,206,207,207,207,207,207,207,207,208,209,210,211,212,214,216,218,220,223,226,228,232,235,238,241,244,248,252,257,261,265,272],"bot":[302,302,302,302,302,303,304,305,306,307,309,310,311,313,314,315,317,318,319,321,322,323,324,325,327,328,329,330,331,332,332,333,333,334,334,334,334,334,333,333,332,330,328,326,326,325,322,320,318,315,312,307,302,296,288],"tail":[254,181,241,185,230,191,208,214,201,229,195,249,195,263,200,288,216,316,238,337,251,343,272,346,288,342,304,334,335,305,335,223,333,223,306,197,276,182,267,183],"dors":[404.4,224.9,493.9,207.2],"anal":[337.5,302.2,554.3,333.2],"pelv":[598.2,333.7],"gill":[636.1,284.8],"pec":[613.8,296.4],"fan":1.43,"box":[198,139,736,438]},"he":{"n":15,"paw":"#4e6072","grow":1,"eye":[687.5,270.3,14.1],"jaw":[711.4,287.3,735.0,279.0],"top":[226,226,226,226,226,225,228,228,228,228,228,227,226,225,223,221,219,217,215,213,212,210,208,208,207,207,207,207,207,207,207,207,208,208,209,210,212,214,215,217,219,222,224,227,230,233,236,240,244,248,252,256,261,265,271],"bot":[304,304,304,304,305,305,306,307,308,308,309,310,311,312,312,313,314,315,316,316,317,318,318,319,320,320,321,321,322,322,323,324,324,324,325,325,325,325,324,324,324,323,321,320,319,318,316,314,312,310,305,302,297,292,285],"tail":[256,174,233,183,223,190,209,205,193,236,190,252,191,275,197,294,207,308,209,314,226,331,241,342,273,349,293,343,307,336,334,310,335,228,341,223,306,186,281,174],"dors":[403.7,225.0,495.4,206.8],"anal":[337.5,304.7,560.9,324.1],"pelv":[602.7,324.3],"gill":[636.9,281.3],"pec":[614.5,292.5],"fan":1.52,"box":[194,128,737,448]},"ch":{"n":16,"paw":"#d95750","grow":1,"eye":[682.8,269.1,15.3],"jaw":[708.4,286.4,735.0,279.0],"top":[225,225,225,225,223,226,228,228,227,227,226,225,224,223,222,220,219,217,215,213,211,210,208,207,207,207,207,207,207,207,207,208,208,209,210,211,212,213,215,217,219,221,223,226,229,232,234,238,241,245,249,253,258,263,271],"bot":[303,303,303,303,304,304,305,306,307,308,309,310,311,312,313,314,315,316,318,319,320,321,322,322,323,324,324,325,326,326,327,328,328,328,328,328,328,328,328,328,327,326,324,323,322,321,319,317,315,312,308,304,300,294,287],"tail":[251,182,225,193,199,224,194,238,191,255,194,284,204,307,211,317,232,337,259,348,279,347,289,344,301,337,336,306,335,222,307,198,290,189,269,182],"dors":[412.7,222.1,488.4,207.0],"anal":[337.7,303.8,546.4,327.5],"pelv":[594.2,327.9],"gill":[632.1,280.4],"pec":[609.7,291.8],"fan":1.42,"box":[195,148,737,440]},"al":{"n":17,"paw":"#ca7b56","grow":1,"eye":[692.1,273.0,12.9],"jaw":[713.5,291.0,735.0,279.0],"top":[230,230,230,230,228,230,231,231,231,231,230,229,228,228,227,226,224,223,221,219,217,216,215,214,214,214,214,214,214,215,215,215,215,216,216,218,219,220,221,223,224,226,228,231,234,236,238,242,245,250,253,257,260,265,272],"bot":[299,299,299,299,299,300,300,301,302,303,304,305,306,307,308,309,310,310,311,312,312,313,314,315,316,316,317,317,318,318,319,319,320,320,321,321,321,321,322,322,322,321,320,318,318,317,316,314,312,310,307,303,298,293,287],"tail":[256,182,244,185,228,194,207,218,198,237,193,266,205,303,212,315,226,330,249,344,277,347,294,340,307,332,330,311,336,301,336,225,313,202,285,185,273,182],"dors":[420.3,226.0,484.5,214.0],"anal":[339.0,299.6,556.1,319.9],"pelv":[602.0,321.5],"gill":[639.6,285.5],"pec":[616.4,297.9],"fan":1.45,"box":[197,156,736,412]},"un":{"n":18,"paw":"#74a497","grow":1,"eye":[685.3,270.1,14.4],"jaw":[710.2,286.7,735.0,279.0],"top":[235,235,235,235,236,236,236,236,236,235,234,234,233,232,231,230,228,226,224,223,221,220,219,218,218,218,218,218,218,218,218,218,219,219,220,221,222,223,224,226,227,229,231,233,235,238,241,243,246,249,252,256,260,264,272],"bot":[300,300,300,298,295,295,296,297,298,299,300,301,303,304,305,307,308,309,310,312,313,314,315,316,317,318,320,320,321,322,323,323,324,324,324,324,324,324,323,323,322,321,320,318,317,316,315,313,311,308,305,301,297,292,286],"tail":[335,234,323,232,295,217,275,211,246,211,226,218,206,236,194,260,193,267,207,295,225,313,233,315,242,322,251,322,256,325,284,322,312,309,325,300,335,298],"dors":[415.6,230.3,483.1,218.8],"anal":[338.3,294.3,543.1,323.0],"pelv":[590.6,323.5],"gill":[633.5,280.8],"pec":[610.6,291.7],"fan":1.03,"box":[197,143,736,417]},"an":{"n":19,"paw":"#47666a","grow":1,"eye":[687.5,269.0,16.0],"jaw":[710.8,285.9,735.0,279.0],"top":[233,233,233,233,234,235,235,235,235,234,233,232,231,230,229,227,225,223,221,220,218,217,216,216,216,216,216,215,215,215,216,216,217,217,218,218,219,220,222,223,225,227,229,231,233,236,239,242,245,248,252,255,259,264,270],"bot":[297,297,297,300,298,298,298,299,300,301,302,303,304,305,306,307,308,308,309,310,311,312,312,313,314,315,316,316,317,318,318,319,319,320,320,320,320,320,320,320,320,319,318,317,316,316,314,313,311,309,306,301,297,293,286],"tail":[233,214,220,223,210,234,202,247,200,266,206,284,214,299,229,316,246,326,272,329,294,324,323,307,329,301,335,300,335,232,326,231,320,226,295,214,269,208,258,207],"dors":[413.4,228.7,481.4,215.8],"anal":[338.0,296.8,554.5,319.3],"pelv":[598.0,320.7],"gill":[634.5,279.0],"pec":[610.9,289.7],"fan":1.14,"box":[204,136,737,418]},"pa":{"n":20,"paw":"#9d886c","grow":1,"eye":[686.5,269.5,14.9],"jaw":[710.2,286.7,735.0,279.0],"top":[227,227,227,227,231,233,233,233,233,232,232,231,231,230,229,228,227,225,224,222,220,219,217,217,218,218,218,218,218,218,218,219,219,220,220,221,222,223,225,226,227,229,230,232,234,237,239,241,245,248,251,255,259,264,272],"bot":[296,296,296,298,298,297,298,299,300,302,303,304,306,307,308,309,311,312,313,315,316,317,318,319,321,322,323,324,324,325,326,327,327,328,328,328,328,328,328,328,327,326,324,323,323,322,320,318,316,313,310,306,301,295,287],"tail":[243,200,230,206,214,221,203,242,201,250,204,283,207,287,208,294,216,302,219,308,229,318,242,327,254,331,273,331,285,329,313,315,331,301,335,301,335,229,326,226,305,210,278,200,259,197],"dors":[422.0,227.9,480.7,218.1],"anal":[337.3,296.7,549.0,326.7],"pelv":[592.1,327.8],"gill":[636.9,280.3],"pec":[615.0,291.3],"fan":1.23,"box":[204,141,736,427]},"pa1":{"n":21,"paw":"#bd6c59","grow":1,"eye":[686.9,270.6,14.0],"jaw":[710.4,288.3,735.0,279.0],"top":[228,228,228,228,230,231,232,232,232,231,230,230,229,228,227,225,224,222,220,219,218,217,216,216,217,217,217,217,217,217,218,218,218,219,220,221,222,223,225,227,228,230,232,234,236,238,241,244,247,251,254,257,261,265,271],"bot":[298,298,298,301,299,298,299,300,301,302,304,305,306,307,308,309,311,312,313,314,315,316,318,319,320,320,321,322,323,324,324,326,325,326,326,326,326,326,326,326,325,324,323,322,321,320,318,317,315,313,310,305,300,295,287],"tail":[251,198,228,208,211,226,204,237,203,246,197,259,197,265,206,292,219,311,227,319,237,326,251,332,279,333,308,319,322,309,328,302,335,301,335,228,326,226,307,211,276,198],"dors":[411.6,227.3,474.1,216.1],"anal":[337.6,297.6,543.8,324.4],"pelv":[590.4,325.6],"gill":[636.6,281.8],"pec":[614.4,293.3],"fan":1.24,"box":[200,145,736,435]},"pa2":{"n":22,"paw":"#f4dbac","grow":1,"eye":[689.4,275.1,13.9],"jaw":[712.1,294.2,735.0,279.0],"top":[226,226,226,226,231,233,233,233,233,232,232,230,230,229,228,228,226,225,224,222,220,219,217,218,218,218,218,218,218,219,219,220,220,220,221,222,223,224,225,227,229,230,232,234,237,239,242,245,248,251,254,258,262,266,272],"bot":[296,296,296,297,299,297,298,300,301,302,303,304,305,306,308,309,310,311,312,314,314,316,316,318,319,320,321,322,322,323,324,324,325,326,326,326,326,326,326,326,325,324,323,321,320,318,317,315,313,311,307,303,298,293,286],"tail":[247,199,230,207,211,227,202,247,200,258,201,274,210,297,217,307,231,321,244,330,267,334,283,332,308,320,332,301,335,301,335,229,327,226,310,212,276,198],"dors":[421.9,227.3,478.8,218.5],"anal":[338.4,297.2,554.8,325.0],"pelv":[598.5,326.2],"gill":[637.1,287.2],"pec":[614.0,299.6],"fan":1.26,"box":[204,151,736,446]},"mm":{"n":23,"paw":"#b1a2b6","grow":1,"eye":[689.3,274.5,14.0],"jaw":[712.1,289.9,735.0,279.0],"top":[234,234,234,234,236,236,237,237,237,236,236,235,234,234,233,232,230,228,227,225,223,222,221,220,220,221,221,221,221,221,221,222,222,223,224,225,226,227,228,230,231,233,235,237,239,241,244,247,250,253,257,260,263,266,272],"bot":[295,295,295,297,296,295,296,297,298,298,299,300,302,303,304,305,306,308,309,310,311,312,313,314,315,316,317,318,318,319,320,322,321,321,322,321,321,321,321,322,322,320,319,318,317,316,314,313,311,309,306,302,297,292,286],"tail":[243,209,232,215,228,215,211,229,200,248,199,259,195,266,195,270,209,300,221,313,233,322,244,327,272,330,286,327,297,322,315,311,330,298,335,298,334,233,325,232,320,227,289,212,266,207],"dors":[414.2,232.7,482.6,220.5],"anal":[338.3,294.3,541.6,319.7],"pelv":[599.5,321.4],"gill":[639.1,285.3],"pec":[616.9,295.9],"fan":1.12,"box":[198,158,737,402]},"md":{"n":24,"paw":"#3d626c","grow":1,"eye":[688.6,272.0,15.5],"jaw":[711.6,289.3,735.0,279.0],"top":[227,227,227,227,226,226,228,229,230,229,228,228,227,226,225,224,223,221,220,218,216,215,214,212,212,212,212,212,212,212,212,212,213,214,215,216,217,219,220,222,224,226,228,231,234,237,240,243,246,250,254,257,261,265,272],"bot":[303,303,303,303,303,304,304,305,306,307,309,310,310,311,312,313,314,316,317,318,319,320,321,322,322,323,324,325,326,326,327,327,328,328,328,329,328,328,327,327,326,325,324,322,323,322,318,316,314,312,308,303,298,293,287],"tail":[259,167,227,181,208,200,194,224,188,259,191,278,196,293,203,308,215,323,226,334,242,344,252,348,267,350,281,348,296,342,315,328,335,306,335,228,341,223,322,197,307,183,280,169,273,167],"dors":[417.8,224.8,487.0,212.6],"anal":[337.9,302.9,553.8,327.6],"pelv":[599.8,327.4],"gill":[637.3,283.3],"pec":[614.6,294.9],"fan":1.52,"box":[192,86,737,468]},"fo":{"n":25,"paw":"#5b6561","grow":1,"eye":[685.1,271.8,13.5],"jaw":[709.5,288.5,735.0,279.0],"top":[231,231,231,231,233,234,234,234,234,233,233,232,231,231,230,229,227,226,224,222,221,220,217,217,218,218,218,218,218,218,218,218,219,220,220,221,222,224,225,226,228,230,232,234,236,239,242,245,248,252,255,258,262,266,271],"bot":[297,297,297,298,298,297,298,299,300,302,303,304,305,307,308,309,310,312,313,315,316,317,318,320,321,322,323,324,324,325,326,327,327,327,327,327,326,326,327,326,324,323,322,320,319,318,316,314,311,309,305,301,297,292,286],"tail":[190,250,190,258,187,268,191,275,194,291,215,315,238,328,247,330,275,329,296,322,322,306,327,301,335,300,335,231,324,229,317,223,297,213,265,205,236,207,213,218,199,233],"dors":[415.9,229.5,481.4,218.3],"anal":[337.9,296.4,544.2,325.9],"pelv":[589.5,326.4],"gill":[634.4,282.5],"pec":[612.0,293.5],"fan":1.12,"box":[191,150,736,427]},"st":{"n":26,"paw":"#5d656c","grow":1,"eye":[686.8,273.4,15.5],"jaw":[710.9,290.7,735.0,279.0],"top":[226,226,226,226,225,224,227,228,229,228,228,227,226,225,224,223,221,219,218,216,215,214,212,211,210,210,210,210,210,210,211,211,212,212,213,214,216,217,218,220,223,225,228,231,234,237,240,244,248,251,255,259,263,266,272],"bot":[303,303,303,304,304,304,305,306,308,309,309,310,311,312,313,314,315,316,317,318,318,319,320,320,321,322,323,323,324,325,325,326,326,327,327,327,327,327,327,327,327,325,324,323,323,320,319,317,315,312,308,304,299,294,287],"tail":[262,170,237,177,226,183,206,203,192,228,189,242,184,252,184,263,191,277,194,292,205,314,228,338,250,349,275,351,298,344,317,329,331,314,335,307,335,227,341,222,325,201,301,180,271,170],"dors":[422.6,222.4,493.0,210.5],"anal":[337.7,304.2,557.0,326.3],"pelv":[600.5,327.2],"gill":[635.5,284.6],"pec":[612.9,296.0],"fan":1.53,"box":[187,107,737,466]},"rb":{"n":27,"paw":"#bf6051","grow":1,"eye":[687.4,271.1,13.8],"jaw":[711.5,287.3,735.0,279.0],"top":[226,226,226,227,230,230,231,231,230,229,228,227,226,225,224,222,220,218,216,214,212,211,209,209,207,207,207,207,207,207,207,208,208,208,210,211,212,214,216,217,220,222,224,227,230,233,237,240,244,248,252,256,260,265,272],"bot":[299,299,299,300,301,300,300,301,302,303,304,306,307,308,309,311,312,313,314,316,317,318,319,320,322,323,323,324,325,326,327,327,328,328,328,328,328,328,328,328,328,327,325,323,322,322,318,316,314,312,308,303,298,293,286],"tail":[248,198,227,208,209,229,201,249,198,265,203,276,208,297,217,310,233,327,238,328,253,337,279,338,301,329,332,303,335,303,335,228,326,225,304,208,295,206,272,196],"dors":[406.3,224.6,495.0,207.2],"anal":[337.9,298.9,560.4,328.0],"pelv":[607.6,328.0],"gill":[638.1,282.5],"pec":[616.4,293.6],"fan":1.3,"box":[202,148,737,460]},"be":{"n":28,"paw":"#86a08b","grow":1,"eye":[688.0,271.9,14.4],"jaw":[711.4,291.6,735.0,279.0],"top":[228,228,228,228,226,229,230,231,231,231,230,230,229,228,226,225,223,221,220,218,216,214,213,212,211,211,211,211,211,212,212,212,212,213,214,216,217,218,219,221,223,225,227,230,233,236,239,243,246,250,254,258,261,265,272],"bot":[300,300,300,301,302,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,320,321,322,323,324,324,325,326,326,326,326,327,327,326,326,325,324,322,321,320,318,316,315,313,310,307,302,298,293,286],"tail":[254,184,241,188,219,200,199,222,194,234,181,250,170,256,166,261,181,273,200,298,205,311,226,332,244,343,267,348,292,342,310,329,335,304,335,225,315,206,290,189,266,184],"dors":[405.8,227.7,494.1,211.6],"anal":[338.8,300.1,556.1,325.4],"pelv":[600.0,326.0],"gill":[633.9,284.3],"pec":[609.9,297.1],"fan":1.39,"box":[170,151,736,488]},"so":{"n":29,"paw":"#576157","grow":1,"eye":[688.8,274.8,14.6],"jaw":[711.1,292.9,735.0,279.0],"top":[225,225,225,225,229,231,232,233,232,232,232,232,231,230,229,228,226,224,223,221,220,218,218,217,216,216,217,217,217,217,218,218,219,220,220,221,222,223,225,226,228,230,232,234,237,240,243,246,250,253,257,260,263,267,272],"bot":[298,298,298,299,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,314,315,316,316,317,318,319,320,321,321,322,322,323,324,324,324,324,324,324,324,324,323,321,320,319,318,315,314,311,309,306,301,297,292,286],"tail":[253,188,242,190,232,196,223,198,208,209,193,227,186,240,171,253,167,263,182,277,198,302,224,327,248,339,272,341,285,336,296,335,318,319,331,304,335,302,335,227,327,224,318,213,298,199,278,190,261,190],"dors":[403.8,229.9,495.0,216.4],"anal":[337.5,299.7,555.4,322.8],"pelv":[597.9,323.9],"gill":[636.3,285.2],"pec":[612.9,296.5],"fan":1.34,"box":[170,149,736,511]},"wa":{"n":30,"paw":"#9d8d5c","grow":1,"eye":[681.9,272.5,15.4],"jaw":[708.3,291.8,735.0,279.0],"top":[224,224,224,224,220,223,225,225,225,224,224,223,222,221,220,218,217,215,212,210,208,206,204,202,202,202,202,202,203,202,203,203,204,204,205,207,208,210,212,214,216,218,221,225,228,231,235,238,242,247,252,256,260,264,271],"bot":[304,304,304,305,307,305,306,307,309,310,311,313,314,316,318,319,321,323,325,326,328,329,330,332,333,334,336,337,338,339,340,341,341,342,342,342,342,341,341,340,339,337,335,334,333,331,328,327,324,320,316,310,305,298,290],"tail":[242,174,223,182,198,208,192,219,183,244,183,270,189,289,201,312,216,329,233,342,246,348,279,348,299,339,335,309,336,217,300,185,266,172],"dors":[419.2,218.8,492.0,202.1],"anal":[338.0,304.3,550.6,340.8],"pelv":[596.7,341.0],"gill":[631.0,285.3],"pec":[608.6,298.2],"fan":1.45,"box":[185,111,736,474]},"mi":{"n":31,"paw":"#eed5a7","grow":1,"eye":[685.3,273.9,15.1],"jaw":[709.7,292.1,735.0,279.0],"top":[232,232,232,231,230,233,233,234,234,234,234,233,232,232,231,229,228,226,224,222,220,219,218,218,218,218,218,218,218,218,218,218,219,220,221,222,223,224,226,227,228,230,233,235,238,240,243,246,249,252,256,259,263,266,273],"bot":[298,298,298,300,300,298,298,299,300,302,303,304,305,306,308,309,310,312,313,314,315,316,318,319,320,321,322,322,323,324,325,326,326,326,326,326,326,326,326,326,325,324,323,322,321,320,317,316,314,311,307,303,298,293,286],"tail":[335,301,335,228,303,206,275,196,253,197,238,202,218,214,183,243,160,253,152,254,147,259,153,264,174,270,184,276,227,317,232,319,239,326,252,328,257,331,284,330,315,315,331,302],"dors":[413.1,230.5,486.4,217.8],"anal":[339.6,297.0,543.9,325.0],"pelv":[597.3,325.6],"gill":[631.4,286.7],"pec":[607.7,299.2],"fan":1.26,"box":[151,116,737,440]},"ub":{"n":32,"paw":"#c25a58","grow":1,"eye":[692.1,273.8,13.5],"jaw":[713.5,292.9,735.0,279.0],"top":[221,221,221,221,225,228,229,229,229,229,229,228,228,227,226,224,223,221,220,218,217,215,214,214,214,213,213,214,214,215,215,215,216,216,216,217,218,220,222,223,225,227,229,231,234,237,240,243,246,250,254,258,262,266,273],"bot":[301,301,301,301,303,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,320,321,322,322,323,324,324,325,325,326,326,326,326,326,326,326,325,324,323,321,321,319,317,315,313,310,305,300,295,288],"tail":[266,187,242,191,224,202,210,216,207,225,201,233,194,264,201,287,214,313,236,333,256,340,271,341,285,338,296,333,335,305,335,224,326,220,304,201,273,188],"dors":[407.2,226.5,506.2,213.5],"anal":[339.1,300.7,554.4,324.7],"pelv":[601.5,325.8],"gill":[639.6,287.3],"pec":[616.5,300.6],"fan":1.36,"box":[198,117,736,436]},"sp":{"n":33,"paw":"#815050","grow":1,"eye":[688.1,274.0,14.0],"jaw":[712.0,291.1,735.0,279.0],"top":[228,228,228,228,227,228,230,231,231,231,230,229,229,228,226,225,224,222,220,218,217,215,214,213,212,212,212,212,212,212,213,213,214,214,215,216,218,219,220,222,224,227,229,232,235,238,241,244,248,251,255,258,262,267,272],"bot":[301,301,301,302,304,302,302,303,304,305,306,307,308,309,310,311,312,314,315,316,317,318,319,320,321,322,322,323,324,324,325,325,326,326,326,326,326,326,326,326,326,325,323,322,320,319,317,315,313,310,306,301,297,292,286],"tail":[276,177,261,178,249,183,244,183,229,193,214,208,208,217,198,238,196,267,202,289,218,317,228,327,248,341,264,343,266,345,275,345,302,334,314,326,335,305,335,229,340,224,310,192],"dors":[411.1,226.9,498.4,212.3],"anal":[339.2,301.0,550.6,325.6],"pelv":[601.0,326.2],"gill":[636.1,286.6],"pec":[613.3,298.8],"fan":1.5,"box":[200,142,736,455]},"si":{"n":34,"paw":"#445a71","grow":1,"eye":[686.7,275.5,14.3],"jaw":[710.8,292.3,735.0,279.0],"top":[221,221,221,221,222,222,226,230,231,231,231,230,229,228,227,226,224,223,221,220,218,217,215,214,213,212,212,212,212,212,212,212,213,214,214,215,217,218,220,222,224,226,229,231,235,238,241,244,248,252,256,259,263,267,273],"bot":[308,308,308,309,310,310,310,311,312,312,312,313,314,314,315,315,315,316,316,317,317,318,318,318,319,319,320,320,320,321,321,322,322,322,323,323,323,323,323,323,323,322,321,319,319,318,316,315,312,310,306,302,297,292,286],"tail":[282,158,262,158,254,160,236,168,219,180,196,206,183,236,181,246,182,270,186,286,195,308,208,325,224,341,241,352,250,353,262,358,269,358,299,351,327,325,335,314,335,224,342,224,346,220,329,188,316,174,295,161],"dors":[405.1,228.1,495.9,213.1],"anal":[337.4,309.2,558.4,322.0],"pelv":[603.0,322.9],"gill":[635.4,286.4],"pec":[612.8,297.5],"fan":1.59,"box":[184,134,736,455]},"imF":{"n":35,"paw":"#d9dfd0","grow":1,"eye":[688.9,270.6,14.4],"jaw":[712.1,288.1,735.0,279.0],"top":[230,230,230,230,227,229,231,231,231,231,230,230,229,228,227,226,224,223,221,219,218,216,215,214,212,212,213,212,213,213,213,213,213,214,215,216,217,218,220,222,224,226,228,230,233,236,239,242,245,249,252,256,260,264,271],"bot":[300,300,300,300,302,300,301,302,303,304,305,306,308,308,310,311,312,313,314,315,316,318,319,320,321,322,322,323,324,325,326,326,327,327,327,327,327,327,326,326,326,324,322,321,319,318,316,314,312,309,306,302,298,292,286],"tail":[261,187,237,194,231,198,211,220,202,248,203,275,208,293,214,304,236,327,252,335,267,337,282,336,314,319,335,304,335,225,324,215,297,197],"dors":[417.4,226.2,493.7,213.0],"anal":[338.5,299.5,551.8,326.3],"pelv":[602.3,326.5],"gill":[637.3,282.5],"pec":[614.5,294.4],"fan":1.38,"box":[205,156,737,407]},"maF":{"n":36,"paw":"#b9ae98","grow":1,"eye":[682.6,268.4,15.4],"jaw":[708.9,285.9,735.0,279.0],"top":[233,233,233,233,234,235,234,234,233,232,232,231,230,229,227,226,224,222,220,219,218,217,216,217,217,217,217,217,217,217,218,218,219,220,221,222,223,224,226,227,229,231,233,235,238,240,243,246,249,251,254,257,261,265,272],"bot":[299,299,299,298,296,296,297,298,299,301,302,304,305,307,308,310,312,313,315,316,318,319,321,322,323,324,325,326,327,329,328,328,329,329,329,329,329,329,328,327,326,325,323,322,322,320,318,315,313,310,307,303,298,292,286],"tail":[246,195,231,199,215,209,198,230,191,254,191,275,199,301,224,328,241,336,256,337,268,335,282,329,302,317,324,300,335,298,335,232,324,231,305,219,292,207,282,205,263,196],"dors":[402.1,229.0,474.5,216.5],"anal":[338.1,295.3,526.1,326.7],"pelv":[575.1,328.9],"gill":[631.7,279.7],"pec":[609.1,291.2],"fan":1.07,"box":[194,168,736,388]},"diF":{"n":37,"paw":"#b79982","grow":1,"eye":[690.1,272.4,16.0],"jaw":[712.0,290.4,735.0,279.0],"top":[231,231,231,232,235,236,236,236,236,235,234,234,233,232,232,230,229,228,226,225,223,222,221,220,220,220,220,220,220,220,221,221,221,222,222,223,224,225,226,227,229,231,233,235,238,240,242,245,248,251,254,257,261,265,272],"bot":[301,301,301,300,296,295,296,297,298,299,300,301,302,303,304,305,306,308,309,310,311,312,313,314,315,316,316,317,318,319,319,320,321,321,321,321,321,321,321,321,320,320,319,317,316,315,314,312,310,307,305,301,296,292,285],"tail":[209,245,207,253,207,269,217,296,240,317,253,323,285,323,308,313,324,302,335,298,335,233,324,229,320,225,294,211,270,206,257,206,245,209,230,217,218,229],"dors":[415.6,230.8,489.5,219.9],"anal":[338.9,294.3,552.0,320.2],"pelv":[594.5,320.9],"gill":[637.1,284.3],"pec":[613.7,296.3],"fan":1.12,"box":[210,167,737,383]},"mhF":{"n":38,"paw":"#d5c9aa","grow":1,"eye":[689.7,273.8,15.7],"jaw":[712.4,291.4,735.0,279.0],"top":[225,225,225,225,229,231,231,231,231,230,229,228,227,226,226,224,223,221,219,217,216,214,213,212,211,211,211,211,211,211,211,212,212,212,213,215,216,217,218,220,222,224,226,229,232,235,238,241,245,249,253,257,261,266,271],"bot":[299,299,299,300,302,300,301,302,304,305,306,307,308,310,311,312,314,315,316,318,319,320,321,322,324,325,326,327,328,328,329,330,330,331,331,331,330,330,330,330,329,328,326,324,322,320,319,317,315,312,308,304,299,293,286],"tail":[266,193,247,195,231,203,222,211,207,232,200,257,202,281,207,295,218,313,239,332,251,338,261,340,285,338,307,326,335,303,335,227,326,224,319,217,295,201],"dors":[412.1,225.4,489.5,211.8],"anal":[338.5,299.8,549.2,329.9],"pelv":[598.8,330.2],"gill":[637.7,285.6],"pec":[614.8,297.5],"fan":1.32,"box":[203,156,736,414]},"smF":{"n":39,"paw":"#d8a799","grow":1,"eye":[686.3,271.3,15.7],"jaw":[710.6,289.3,735.0,279.0],"top":[224,224,224,224,227,230,231,231,231,230,230,230,229,228,227,226,224,222,221,219,217,216,214,213,212,213,213,213,213,213,213,213,214,215,216,216,218,219,221,222,224,226,228,231,234,237,240,243,246,250,253,257,261,266,271],"bot":[299,299,299,301,302,300,301,302,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,320,321,322,323,324,324,325,326,326,326,327,327,326,326,326,325,324,323,321,319,318,317,315,312,310,306,301,297,293,286],"tail":[243,202,237,205,220,220,209,239,205,253,207,278,221,306,243,327,266,334,283,334,294,331,304,326,335,304,335,226,327,223,316,214,283,200,258,198],"dors":[419.3,225.9,493.7,213.3],"anal":[337.9,299.9,556.1,325.5],"pelv":[602.6,325.8],"gill":[634.3,282.4],"pec":[611.2,294.0],"fan":1.35,"box":[208,154,736,428]},"heF":{"n":40,"paw":"#ac876b","grow":1,"eye":[687.0,270.7,14.9],"jaw":[710.9,287.5,735.0,279.0],"top":[234,234,234,234,235,235,235,236,235,234,234,233,232,231,229,228,226,224,223,221,220,219,217,217,217,217,217,217,217,217,218,218,218,219,220,221,222,223,224,226,227,229,231,233,236,238,241,244,247,251,254,257,262,266,271],"bot":[295,295,295,297,296,296,296,297,298,299,300,301,303,304,305,306,308,309,310,311,312,313,314,315,316,317,318,319,319,320,321,321,322,322,322,322,322,322,322,322,321,320,319,317,316,315,314,312,310,308,304,301,297,292,285],"tail":[243,209,228,216,211,234,202,261,204,279,207,288,213,299,231,318,244,326,274,330,298,323,330,298,335,298,335,233,323,231,291,213,281,212,267,207],"dors":[409.2,230.1,479.8,218.1],"anal":[337.8,294.9,543.3,321.0],"pelv":[589.8,321.8],"gill":[637.6,281.9],"pec":[615.9,293.2],"fan":1.14,"box":[206,173,736,390]},"chF":{"n":41,"paw":"#aea597","grow":1,"eye":[684.4,264.8,14.0],"jaw":[710.1,281.9,735.0,279.0],"top":[232,232,232,232,232,233,233,233,232,231,230,229,228,227,225,223,221,219,217,215,213,212,211,212,212,212,211,211,212,211,212,212,212,213,214,215,216,217,218,220,221,223,225,228,230,232,236,238,241,244,248,252,257,263,272],"bot":[302,302,302,300,297,297,298,299,300,301,302,304,305,307,308,309,311,312,314,315,316,318,319,320,321,322,323,324,324,325,325,326,326,326,326,326,326,326,325,324,323,322,320,318,317,316,315,313,311,309,306,303,299,294,287],"tail":[244,200,226,207,203,229,192,254,193,273,201,299,209,310,225,325,244,334,276,333,307,317,325,302,335,300,335,230,323,229,310,219,277,203],"dors":[404.9,227.1,474.6,211.7],"anal":[338.3,296.4,526.8,324.5],"pelv":[583.6,326.0],"gill":[634.2,276.5],"pec":[612.1,288.2],"fan":1.13,"box":[196,171,737,392]},"alF":{"n":42,"paw":"#9c9182","grow":1,"eye":[686.2,271.6,15.3],"jaw":[710.0,289.1,735.0,279.0],"top":[230,230,230,230,233,234,234,234,234,233,233,232,231,230,229,228,226,225,223,221,219,218,217,217,218,218,218,219,219,219,219,220,220,221,222,223,224,225,226,228,229,231,233,235,238,240,242,244,247,250,253,257,261,265,272],"bot":[297,297,297,299,297,297,298,299,301,302,303,305,306,307,309,310,312,313,314,316,317,319,320,321,322,323,324,325,326,326,327,328,328,328,328,328,328,328,327,326,325,324,322,321,319,318,316,314,312,310,307,302,298,293,286],"tail":[274,206,250,207,235,214,224,224,216,235,209,254,210,277,219,299,231,313,242,321,262,327,288,324,324,306,329,300,335,300,335,231,327,229,309,218],"dors":[415.7,229.1,483.2,217.3],"anal":[337.8,296.4,529.9,326.2],"pelv":[580.6,327.7],"gill":[635.3,282.6],"pec":[612.8,294.0],"fan":1.16,"box":[212,175,736,371]},"unF":{"n":43,"paw":"#d5b896","grow":1,"eye":[685.9,273.4,15.0],"jaw":[709.8,290.5,735.0,279.0],"top":[230,230,230,230,232,233,233,232,232,232,231,230,230,229,228,228,227,225,224,222,220,219,218,217,218,218,218,218,218,218,219,219,220,220,221,222,223,224,225,226,228,230,232,234,236,238,241,243,246,250,253,257,261,265,270],"bot":[303,303,303,301,298,299,300,301,302,303,305,306,307,309,310,312,313,314,316,317,318,320,321,322,323,324,325,326,327,328,329,330,330,330,330,330,329,329,329,329,328,326,325,324,323,322,321,319,317,314,310,306,301,295,287],"tail":[213,230,204,251,204,275,208,287,218,304,231,317,246,325,258,328,275,328,302,317,325,303,335,301,335,230,324,228,320,224,295,211,270,203,251,203,241,207,226,216],"dors":[420.2,227.7,485.1,217.5],"anal":[337.5,297.9,539.1,328.8],"pelv":[591.2,329.7],"gill":[636.0,284.4],"pec":[614.0,295.6],"fan":1.13,"box":[207,162,737,414]},"paF":{"n":44,"paw":"#dcb9a4","grow":1,"eye":[688.1,273.8,14.7],"jaw":[711.6,290.4,735.0,279.0],"top":[229,229,229,229,232,233,233,233,233,232,232,231,230,229,228,226,224,223,221,219,218,217,216,216,216,216,216,216,216,216,217,217,218,219,219,220,221,222,224,225,227,229,231,233,235,238,240,243,246,250,253,257,261,265,272],"bot":[298,298,298,300,298,297,298,299,301,302,303,304,306,307,308,310,311,312,314,315,316,317,318,319,320,321,322,323,324,325,326,326,326,327,326,326,326,326,326,326,324,323,322,320,318,317,316,314,312,310,306,303,299,293,286],"tail":[262,199,251,201,240,206,222,223,211,248,210,272,217,294,226,308,242,322,257,329,279,330,311,316,321,309,328,301,335,300,335,230,325,227,301,208,274,199],"dors":[409.4,228.2,479.1,216.0],"anal":[337.4,297.1,536.5,325.3],"pelv":[590.3,326.5],"gill":[639.4,284.8],"pec":[617.9,295.9],"fan":1.23,"box":[213,169,736,398]},"mdF":{"n":45,"paw":"#906f5d","grow":1,"eye":[685.2,274.9,14.9],"jaw":[709.8,292.2,735.0,279.0],"top":[228,228,228,228,231,232,233,233,233,232,232,231,231,230,230,229,228,226,224,223,221,219,218,217,217,217,217,218,218,218,218,218,218,219,220,221,222,223,225,226,228,229,231,234,236,238,241,244,247,251,254,258,261,266,271],"bot":[299,299,299,301,299,299,300,301,302,303,305,306,307,308,310,311,312,314,315,316,317,319,320,321,322,323,324,324,325,326,327,328,329,329,329,329,328,328,328,327,326,325,324,322,322,321,319,316,315,312,308,304,299,294,286],"tail":[271,202,244,204,229,212,214,229,205,251,206,280,215,300,232,319,242,326,256,331,274,331,289,327,314,314,328,303,335,302,335,229,326,226,321,221,308,215],"dors":[419.2,229.2,484.2,217.7],"anal":[336.9,298.3,546.1,327.5],"pelv":[593.7,328.1],"gill":[635.7,285.2],"pec":[613.7,296.1],"fan":1.21,"box":[208,159,737,421]},"foF":{"n":46,"paw":"#baaf9f","grow":1,"eye":[688.6,272.1,15.3],"jaw":[711.1,289.6,735.0,279.0],"top":[235,235,235,235,236,236,235,235,234,234,233,232,231,230,229,228,226,225,223,221,219,218,216,216,216,216,217,217,217,217,218,218,218,219,220,221,222,223,225,226,228,230,232,234,236,239,242,245,247,250,253,256,261,265,272],"bot":[298,298,298,297,296,296,297,299,300,302,303,304,306,308,309,310,312,313,315,316,318,319,320,322,323,324,325,326,327,328,328,329,329,329,329,329,329,329,328,327,326,325,324,322,320,319,318,316,313,310,307,304,299,293,286],"tail":[198,242,193,261,193,268,201,289,218,309,240,321,270,323,292,316,325,299,335,298,335,233,324,233,321,230,313,228,294,218,275,214,264,209,245,209,223,217,215,222],"dors":[412.2,229.4,481.5,216.8],"anal":[337.7,295.9,527.5,326.8],"pelv":[578.7,329.1],"gill":[637.7,282.9],"pec":[615.2,294.1],"fan":0.97,"box":[197,171,736,384]},"rbF":{"n":47,"paw":"#dfbbad","grow":1,"eye":[687.7,272.3,15.0],"jaw":[711.0,289.4,735.0,279.0],"top":[236,236,236,236,236,236,237,237,236,235,234,233,232,232,231,229,228,226,224,223,221,220,219,219,219,219,219,219,219,219,219,220,220,221,222,223,224,225,226,227,229,231,233,235,237,240,242,245,248,251,254,258,261,266,271],"bot":[294,294,294,296,294,294,295,297,298,299,301,302,303,305,306,307,309,310,311,312,314,315,316,318,319,320,321,322,322,323,324,324,325,325,326,326,325,325,325,325,324,322,321,319,317,316,315,313,311,308,305,301,297,292,285],"tail":[246,207,237,214,231,216,222,225,214,236,207,260,209,275,213,289,222,303,234,315,249,324,260,327,280,327,289,324,306,314,328,297,335,297,335,234,324,233,304,219,277,207,266,205],"dors":[412.1,230.8,475.3,219.5],"anal":[337.6,294.2,540.4,324.1],"pelv":[591.3,325.0],"gill":[637.8,283.1],"pec":[615.7,294.3],"fan":1.09,"box":[211,170,736,390]},"liF":{"n":48,"paw":"#ba7565","grow":1,"eye":[688.1,272.9,15.6],"jaw":[711.0,290.8,735.0,279.0],"top":[229,229,229,229,231,233,233,232,232,232,231,230,229,229,228,226,224,223,221,219,218,217,216,215,214,215,215,215,215,216,216,217,217,218,219,220,220,222,223,225,227,229,231,233,235,238,241,244,246,250,253,256,260,265,271],"bot":[298,298,298,300,298,298,299,300,301,302,304,305,306,308,309,310,312,313,314,316,317,318,319,320,322,323,324,325,326,326,327,328,329,329,329,329,329,329,328,328,327,326,324,323,321,319,318,316,314,311,307,303,298,293,286],"tail":[240,199,227,205,207,224,199,242,196,264,198,278,207,300,227,322,239,329,268,333,289,327,311,315,327,302,335,301,335,229,326,227,321,222,298,208,266,197],"dors":[411.4,227.7,493.1,214.8],"anal":[337.8,297.2,547.4,327.8],"pelv":[595.6,328.4],"gill":[636.1,283.7],"pec":[613.0,295.1],"fan":1.18,"box":[200,156,737,420]},"coF":{"n":49,"paw":"#b98c7d","grow":1,"eye":[688.7,273.3,15.9],"jaw":[711.2,291.6,735.0,279.0],"top":[231,231,231,231,233,234,235,235,234,234,233,232,231,231,230,229,227,226,224,222,220,219,218,217,216,217,216,216,217,217,217,217,218,219,220,220,222,223,224,226,228,230,232,234,236,239,241,244,247,250,254,257,261,265,272],"bot":[296,296,296,297,298,297,298,300,301,302,303,305,306,307,308,309,310,312,313,314,315,316,317,318,319,320,321,322,323,323,324,325,326,326,326,326,326,326,326,326,325,324,322,321,320,318,317,315,313,310,307,303,298,293,286],"tail":[245,205,226,215,216,225,203,252,202,271,206,281,206,287,215,305,243,331,258,336,283,335,306,323,332,301,335,301,335,231,325,229,320,224,295,210,285,209,267,203],"dors":[417.4,229.4,489.8,216.9],"anal":[338.0,297.1,542.0,324.6],"pelv":[593.3,326.0],"gill":[636.0,284.2],"pec":[612.5,295.7],"fan":1.24,"box":[206,161,736,439]},"soF":{"n":50,"paw":"#9b9671","grow":1,"eye":[683.1,271.2,15.4],"jaw":[709.0,288.4,735.0,279.0],"top":[228,228,228,228,232,234,235,234,234,234,233,232,231,230,228,226,224,223,221,219,218,217,216,215,215,215,215,216,216,216,216,217,218,219,220,221,222,223,224,226,228,229,231,234,236,239,242,245,248,251,255,258,262,266,272],"bot":[297,297,297,299,297,297,298,299,300,302,302,304,305,306,308,309,310,311,312,314,315,316,317,318,320,320,321,322,323,324,324,325,325,325,325,325,325,325,325,324,323,322,321,319,318,316,314,312,310,306,304,300,296,291,286],"tail":[274,197,250,198,231,207,212,225,196,253,184,262,198,275,210,301,224,317,242,330,264,335,289,329,312,316,330,300,335,300,335,231,326,227,320,220,305,210,285,200],"dors":[393.2,231.2,500.3,215.3],"anal":[338.4,296.8,541.9,324.5],"pelv":[590.4,325.1],"gill":[632.3,283.0],"pec":[610.0,294.7],"fan":1.23,"box":[188,164,736,427]}};
// 환상의 베타의 옷(my). 그림 모음은 art/myth-*.webp이고 번호를 따로 0부터 센다. 모습이 고정이라 아이마다 색을 흔들지 않는다
Object.assign(SUIT, {"ice":{"n":0,"paw":"#c4e0ee","grow":1,"eye":[672.4,277.8,17.1],"jaw":[703.8,295.3,735.0,279.0],"top":[223,223,223,224,225,226,225,225,224,223,221,219,217,214,212,210,208,206,204,202,200,199,198,198,198,198,198,198,198,199,199,199,200,201,202,204,206,209,211,214,216,219,222,225,229,233,236,240,244,248,251,255,259,262,271],"bot":[309,309,309,308,307,309,311,314,317,320,323,325,327,329,331,333,334,335,336,336,337,337,338,339,341,343,345,348,349,352,354,354,351,349,349,348,348,349,350,349,347,344,343,342,339,336,334,332,327,322,316,311,305,299,288],"tail":[207,122,205,122,201,128,210,146,216,153,215,155,199,143,177,138,169,138,165,142,165,146,174,164,189,179,188,180,171,172,139,171,134,176,149,200,155,206,167,212,157,212,152,217,157,224,164,228,144,229,123,237,116,243,122,250,141,264,158,266,142,268,120,281,115,286,121,293,143,303,166,303,151,311,135,326,135,328,140,333,166,334,182,328,185,329,166,340,157,349,144,373,149,378,177,374,190,366,191,368,180,382,180,385,186,389,201,381,202,382,192,410,192,413,197,418,220,408,229,398,236,406,272,380,285,365,312,319,326,310,335,310,335,223,309,216,262,154,252,144,234,133,231,133,227,137],"dors":[386.5,219.2,475.2,198.4],"anal":[329.7,306.8,525.0,348.8],"pelv":[593.9,348.5],"gill":[616.5,293.1],"pec":[592.2,307.3],"fan":1.17,"box":[119,62,737,515],"my":1},"glow":{"n":1,"paw":"#7f9f98","grow":1,"eye":[676.6,272.7,15.8],"jaw":[706.5,292.0,735.0,279.0],"top":[216,216,216,216,219,220,221,220,219,218,216,215,213,211,209,207,205,203,202,200,199,198,197,196,196,196,196,196,196,197,198,198,199,200,202,203,205,207,210,212,214,218,221,225,228,232,236,241,245,249,252,256,261,263,272],"bot":[313,313,313,313,311,310,310,311,312,314,317,319,322,324,326,328,329,330,332,333,334,336,337,338,339,340,342,343,344,346,347,352,356,353,350,350,351,351,351,350,347,344,341,341,337,334,332,329,326,321,316,310,304,299,287],"tail":[170,84,162,94,157,96,145,96,134,106,130,113,112,122,101,133,95,146,95,151,86,163,85,181,79,199,63,223,60,244,70,260,72,268,70,277,72,293,67,301,71,312,71,329,79,341,93,354,92,364,100,373,110,380,118,410,131,421,135,430,143,439,147,441,164,441,178,453,193,453,205,451,227,436,243,429,279,391,306,340,316,328,322,316,335,314,335,217,324,214,317,209,316,205,310,199,303,185,299,181,301,179,299,177,296,178,282,157,273,149,263,136,265,134,261,132,245,115,233,113,195,89,182,85],"dors":[390.5,213.9,480.2,196.9],"anal":[338.1,310.8,547.7,347.9],"pelv":[595.6,351.0],"gill":[615.5,289.2],"pec":[588.9,304.7],"fan":1.22,"box":[64,21,736,539],"my":1},"drop":{"n":2,"paw":"#a9dcd8","grow":1,"eye":[682.2,276.0,15.3],"jaw":[708.7,293.7,735.0,279.0],"top":[223,223,223,223,224,224,224,223,222,221,219,218,216,214,212,210,208,206,204,202,200,200,198,198,198,198,198,198,198,198,199,200,201,202,203,205,207,209,211,213,216,219,223,226,230,234,238,241,246,251,254,258,262,264,273],"bot":[308,308,308,307,306,307,309,311,313,315,318,320,322,324,327,329,330,331,332,332,333,333,333,334,335,337,339,341,343,345,347,348,349,348,346,346,346,345,344,344,343,340,337,335,335,332,329,327,324,320,315,310,303,298,287],"tail":[214,133,206,138,188,138,180,141,163,161,154,165,146,173,135,205,125,219,126,232,117,249,116,260,119,270,127,279,127,285,124,290,124,301,127,307,139,319,142,342,162,361,167,375,175,383,193,388,205,401,220,403,238,396,250,395,259,390,287,361,315,318,324,310,335,309,335,222,323,221,310,214,269,163,252,147,236,143,219,133],"dors":[393.9,216.0,475.7,198.5],"anal":[335.2,306.7,543.1,347.0],"pelv":[599.6,344.6],"gill":[625.6,291.6],"pec":[601.0,306.1],"fan":1.17,"box":[119,80,736,524],"my":1},"moon":{"n":3,"paw":"#8d9cc0","grow":1,"eye":[676.4,275.4,19.4],"jaw":[705.5,296.2,735.0,279.0],"top":[221,221,221,221,222,222,221,220,220,221,220,218,217,215,213,211,209,206,204,202,201,199,196,193,192,192,192,192,192,192,192,193,194,195,197,199,201,204,206,208,212,215,218,222,227,232,235,239,243,248,253,256,260,266,274],"bot":[307,307,307,306,305,306,308,311,314,317,320,323,325,326,327,329,330,331,333,334,335,337,338,340,341,343,344,345,347,348,349,349,349,348,348,347,346,345,345,344,341,338,338,336,334,332,330,326,323,319,315,309,304,296,286],"tail":[166,109,149,117,126,121,114,126,79,151,63,169,50,187,43,205,37,228,35,254,32,265,32,281,42,311,44,329,50,345,55,353,73,370,75,375,81,381,87,382,95,394,105,404,118,409,136,420,155,421,162,427,177,427,183,433,188,433,217,425,253,403,277,377,314,313,319,311,319,309,335,308,335,219,323,219,314,215,317,218,315,220,309,216,293,197,278,166,254,144,247,131,251,130,247,126,243,126,239,129,227,121,204,111,195,114,187,111],"dors":[394.6,217.0,492.5,193.8],"anal":[328.1,305.0,540.9,348.5],"pelv":[588.0,346.4],"gill":[612.3,291.1],"pec":[584.2,306.6],"fan":1.12,"box":[35,42,737,527],"my":1},"maple":{"n":4,"paw":"#f0b45c","grow":1,"eye":[679.6,271.5,15.0],"jaw":[708.2,291.7,735.0,279.0],"top":[230,230,230,229,227,229,229,228,226,224,223,221,219,217,214,212,210,207,205,204,202,200,199,197,196,195,195,195,195,194,194,195,196,197,198,200,201,203,206,208,211,214,218,222,226,229,233,237,242,247,251,255,259,264,273],"bot":[296,296,296,296,299,304,303,305,312,315,317,319,320,322,324,326,327,329,330,332,334,335,337,338,340,341,342,343,344,345,345,346,346,345,345,344,344,343,342,342,340,338,336,334,334,331,328,326,323,319,313,301,293,287,282],"tail":[266,104,260,108,253,139,248,150,238,149,232,146,228,140,217,129,210,125,193,106,187,110,187,126,185,130,178,130,157,119,154,119,148,125,128,120,113,112,106,112,102,117,127,152,132,166,131,169,122,171,116,177,122,183,154,204,158,208,163,219,152,222,140,222,95,216,91,222,101,233,102,238,107,245,98,249,80,252,76,256,81,262,79,265,46,275,38,282,45,288,69,291,86,296,88,298,84,305,90,310,115,311,116,318,114,324,106,337,111,342,139,332,151,332,172,326,181,326,183,328,181,340,166,359,149,376,153,382,164,381,167,383,161,397,165,402,165,405,148,442,153,449,156,449,176,431,195,420,200,426,202,426,224,406,228,407,234,425,241,430,245,426,252,408,260,398,275,370,285,385,289,401,295,405,300,400,310,365,313,368,320,360,320,339,324,318,331,310,335,309,340,304,335,299,335,225,326,219,315,199,301,147,296,142,291,147,279,133,272,111],"dors":[398.8,218.6,500.0,195.7],"anal":[358.6,311.0,547.2,345.3],"pelv":[595.8,343.1],"gill":[619.0,288.7],"pec":[592.7,304.4],"fan":1.38,"box":[42,77,737,516],"my":1},"ink":{"n":5,"paw":"#8d8d8a","grow":1,"eye":[676.0,273.5,17.5],"jaw":[705.8,294.5,735.0,279.0],"top":[218,218,218,218,219,219,219,218,217,216,215,213,211,209,207,205,203,201,199,197,196,194,193,192,191,191,191,192,192,193,194,194,195,196,197,199,201,203,205,208,211,215,218,221,226,230,234,239,244,247,251,255,259,262,271],"bot":[309,309,309,309,310,310,312,314,317,321,323,326,327,329,331,333,335,336,338,340,342,344,346,348,350,351,353,355,357,358,358,358,358,357,356,356,354,354,353,351,348,345,342,341,338,335,333,330,327,322,317,310,304,299,287],"tail":[148,76,143,76,137,83,108,80,104,84,106,87,96,88,90,94,88,98,89,100,83,103,76,112,66,118,61,118,56,123,58,128,56,132,61,137,57,147,57,155,59,158,57,167,34,175,29,180,31,187,26,194,30,200,27,203,27,211,33,217,51,217,44,224,22,231,13,242,15,250,19,254,14,263,19,268,26,271,26,276,32,286,21,318,21,323,26,328,24,339,29,346,28,353,31,356,32,363,36,367,50,366,59,362,59,365,64,370,58,385,50,390,45,396,49,400,59,401,62,408,62,416,73,425,73,429,81,441,84,442,103,433,107,433,100,444,100,449,106,456,105,462,109,466,122,465,136,460,136,466,127,473,131,478,145,476,163,468,175,465,198,450,208,447,213,442,220,439,243,415,269,382,290,343,300,329,319,315,318,312,335,312,335,216,323,216,304,206,285,185,287,184,295,188,297,186,292,180,296,179,292,175,283,175,280,177,266,157,271,156,277,159,280,157,273,151,277,150,272,146,265,146,261,149,241,127,206,101,192,93],"dors":[399.7,209.9,493.2,191.4],"anal":[332.1,309.5,534.2,358.1],"pelv":[582.2,355.0],"gill":[610.7,289.9],"pec":[582.1,305.8],"fan":1.07,"box":[17,19,737,559],"my":1},"leaf":{"n":6,"paw":"#cfe0a0","grow":1,"eye":[675.6,274.2,15.1],"jaw":[705.7,293.5,735.0,279.0],"top":[223,223,223,223,224,223,222,221,219,218,216,215,210,208,206,205,205,201,199,198,197,196,195,195,194,194,194,194,194,194,195,196,197,198,199,201,203,206,208,211,214,217,221,224,227,231,235,240,244,249,252,256,260,264,272],"bot":[306,306,306,306,307,307,308,313,316,318,320,322,327,329,331,333,334,336,339,341,342,344,344,347,349,350,351,352,353,354,357,358,358,357,356,356,356,355,354,350,347,345,343,342,340,336,333,330,326,321,316,310,304,298,287],"tail":[184,70,178,74,178,77,200,118,205,134,221,162,220,164,190,145,172,138,142,130,121,119,115,118,111,124,131,144,158,181,175,198,198,214,196,215,170,205,152,201,129,199,98,200,76,197,70,202,80,211,99,220,137,247,169,258,135,266,100,283,71,291,64,298,68,303,105,306,135,312,184,310,159,327,132,357,106,377,101,385,107,390,114,389,136,380,186,370,210,356,214,356,197,378,174,420,155,444,155,447,159,451,180,438,187,437,221,422,238,411,270,374,279,359,291,330,301,317,314,310,335,309,335,221,323,221,310,214,304,202,295,169,286,149,277,136,252,112,215,92],"dors":[384.2,216.3,480.7,195.1],"anal":[338.2,306.2,522.7,352.4],"pelv":[596.7,354.3],"gill":[614.4,290.9],"pec":[587.7,306.4],"fan":1.18,"box":[68,74,736,525],"my":1},"coral":{"n":7,"paw":"#f2a88e","grow":1,"eye":[681.5,274.9,15.1],"jaw":[712.5,291.0,735.0,279.0],"top":[226,226,226,226,222,223,225,227,228,228,228,226,225,224,224,222,217,212,209,207,206,205,203,202,204,203,202,201,201,201,201,202,202,204,205,206,207,208,210,213,215,218,221,224,227,230,234,239,244,249,253,257,261,265,271],"bot":[299,299,299,300,301,306,304,303,305,308,315,315,317,320,322,323,325,328,330,331,332,333,335,336,340,340,340,341,342,344,348,349,349,349,348,347,347,347,347,347,345,342,340,338,338,334,331,329,325,322,317,312,305,299,289],"tail":[243,112,236,117,236,121,250,142,255,153,254,155,236,139,209,127,202,127,196,133,196,136,203,144,238,165,252,180,267,202,293,227,291,228,272,219,255,207,244,197,233,179,211,153,199,144,190,140,185,140,178,148,196,166,181,167,168,165,164,166,156,175,167,185,194,187,211,193,233,214,207,214,192,210,167,198,153,187,149,187,144,192,144,198,150,207,141,211,135,217,135,221,143,228,168,225,197,231,200,233,192,240,200,249,216,256,199,263,169,243,152,235,144,234,138,239,138,242,146,250,160,257,177,269,159,272,136,268,128,274,128,277,135,285,148,291,135,303,141,310,147,312,155,310,175,296,199,284,228,295,221,301,206,308,181,316,165,317,155,320,145,329,146,332,154,338,164,338,153,355,153,359,159,365,166,363,186,342,188,343,183,355,174,367,174,372,182,378,190,374,199,365,213,334,220,326,237,314,250,308,255,308,250,318,243,326,221,338,214,346,214,348,220,353,229,353,242,347,244,348,225,361,204,368,197,375,196,379,202,386,212,387,229,380,239,373,240,376,232,393,232,398,240,404,243,403,256,388,261,376,263,359,286,347,287,349,280,365,267,381,266,385,272,391,275,391,288,383,300,366,309,343,324,319,341,307,335,302,335,223,338,220,320,201,310,176,306,157,299,145,285,132,279,131,273,136,273,140,285,156,288,163,287,166,282,165,278,168,276,165,275,153,265,129,251,115],"dors":[399.1,227.7,503.3,202.5],"anal":[350.2,300.4,542.7,344.5],"pelv":[592.6,346.2],"gill":[623.7,289.2],"pec":[591.6,303.7],"fan":1.46,"box":[131,55,737,494],"my":1},"bow":{"n":8,"paw":"#f3d2c4","grow":1,"eye":[677.8,275.1,19.2],"jaw":[707.3,294.7,735.0,279.0],"top":[216,216,216,217,223,224,224,224,222,222,220,218,216,214,212,210,208,206,205,203,201,200,198,198,197,196,196,196,196,196,196,196,197,198,199,201,202,204,206,209,212,216,219,222,225,229,233,237,242,247,251,256,260,263,272],"bot":[320,320,320,319,314,314,314,315,317,319,321,323,325,326,327,328,329,330,331,332,334,335,336,337,339,340,341,342,344,346,347,348,349,350,348,346,346,345,344,343,343,340,337,335,334,332,329,326,323,319,315,310,305,297,286],"tail":[258,44,253,49,253,53,267,67,267,73,265,75,241,52,234,51,228,47,219,50,205,48,196,57,178,60,165,71,157,71,149,74,132,96,120,101,102,117,97,133,80,148,73,169,59,187,59,202,56,210,48,220,47,230,51,240,51,248,44,261,42,270,43,277,48,283,46,299,48,321,63,339,71,378,85,393,92,413,104,424,118,430,125,446,135,455,142,456,150,461,165,475,173,478,186,478,200,489,224,493,248,491,261,483,274,470,274,476,266,490,268,492,271,489,279,487,289,456,300,386,304,380,309,351,322,324,327,319,335,316,335,221,331,220,324,214,317,196,314,196,312,193,308,173,311,163,305,141,284,87,258,48,262,48],"dors":[397.2,216.2,493.0,196.6],"anal":[338.2,313.4,538.5,347.1],"pelv":[601.9,344.4],"gill":[615.2,292.6],"pec":[587.9,308.7],"fan":1.36,"box":[46,21,736,559],"my":1},"bolt":{"n":9,"paw":"#8f93ad","grow":1,"eye":[676.1,273.2,16.2],"jaw":[705.3,292.7,735.0,279.0],"top":[220,220,220,220,221,221,221,220,220,219,218,217,215,213,211,209,207,204,202,200,198,197,195,194,192,193,193,193,194,194,195,196,197,198,200,202,204,205,207,209,212,216,220,223,227,230,233,237,242,246,250,254,258,261,270],"bot":[314,314,314,312,309,310,313,316,319,320,321,323,324,325,326,327,328,329,330,332,333,334,335,336,338,339,340,342,343,344,345,346,348,348,345,344,344,344,343,343,342,339,337,338,334,331,329,326,323,319,314,308,303,297,286],"tail":[194,101,189,107,178,104,174,108,175,112,167,110,162,115,160,122,166,129,166,133,147,126,140,131,166,165,129,160,124,165,126,170,116,177,120,181,105,193,112,201,120,206,104,209,100,213,103,217,97,222,104,229,95,231,91,235,91,238,110,253,109,258,105,262,113,269,110,276,96,291,100,297,105,298,99,305,99,309,106,314,100,320,108,326,104,330,103,336,112,347,144,341,153,342,133,362,133,370,136,375,129,392,133,396,141,392,142,395,140,401,146,405,177,389,176,395,172,400,165,417,171,421,180,415,181,417,177,429,182,434,190,430,195,432,206,423,209,423,211,425,209,436,214,441,242,423,249,421,282,392,300,360,316,325,324,315,335,312,335,219,323,218,311,209,302,197,298,195,299,193,285,172,275,163,277,162,265,143,251,127,243,123,227,110,222,115,206,104],"dors":[386.7,216.9,485.5,193.7],"anal":[330.8,308.2,545.1,344.7],"pelv":[596.7,343.8],"gill":[615.7,288.6],"pec":[589.2,303.4],"fan":1.24,"box":[94,44,737,536],"my":1},"fire":{"n":10,"paw":"#e08a4a","grow":1,"eye":[678.6,270.5,18.4],"jaw":[706.9,289.4,735.0,279.0],"top":[222,222,222,222,224,225,225,224,223,221,220,218,216,214,212,210,208,206,204,202,201,199,198,196,194,194,194,194,194,194,194,195,195,198,200,200,201,203,205,207,210,213,217,221,225,230,234,237,241,246,251,255,259,265,274],"bot":[309,309,309,309,308,309,311,313,316,319,321,323,324,325,326,327,328,329,330,331,332,334,336,338,340,341,342,343,344,346,346,345,345,346,345,345,344,344,343,342,341,339,336,337,335,332,329,327,324,320,315,309,303,298,288],"tail":[161,109,152,111,146,116,151,122,158,122,158,124,133,129,105,148,87,169,82,185,83,200,86,208,95,218,105,223,111,223,116,218,104,207,102,201,104,189,108,183,116,177,128,173,139,174,128,180,119,189,112,200,112,203,116,207,128,200,143,199,151,202,136,212,128,220,109,251,104,253,95,252,77,234,69,234,65,236,61,242,65,246,73,249,76,263,88,277,101,282,119,280,120,281,116,286,126,293,146,293,167,282,179,282,179,286,176,289,161,295,139,300,121,300,104,295,93,289,77,272,72,276,72,282,81,302,99,321,111,327,125,328,143,339,160,341,151,346,134,350,120,356,106,369,102,376,99,389,104,404,112,410,116,406,115,394,122,378,132,372,140,371,141,372,136,377,134,384,135,394,138,401,145,408,154,413,178,417,162,419,158,425,162,429,170,431,198,432,216,429,230,424,255,408,274,386,283,371,294,345,306,327,323,311,335,311,335,222,324,220,312,213,297,197,264,148,241,128,225,120,183,109],"dors":[393.0,216.7,488.7,196.0],"anal":[339.6,308.9,541.6,346.3],"pelv":[596.9,343.7],"gill":[618.3,287.2],"pec":[592.0,302.6],"fan":1.15,"box":[64,43,737,529],"my":1},"dusk":{"n":11,"paw":"#f0b48c","grow":1,"eye":[677.6,276.7,18.1],"jaw":[706.3,295.9,735.0,279.0],"top":[221,221,221,221,222,222,221,219,218,216,214,212,210,208,205,203,201,199,198,196,195,193,192,192,191,191,192,192,192,192,193,194,194,195,197,198,200,202,204,208,211,215,218,221,225,230,234,239,244,248,251,255,260,264,273],"bot":[315,315,315,314,309,308,309,312,315,318,322,324,326,328,330,331,333,334,335,337,338,340,341,342,344,345,346,347,349,352,354,355,353,350,350,351,351,353,352,350,347,344,342,342,339,336,333,330,326,321,316,311,305,298,286],"tail":[210,80,203,85,201,91,188,87,178,87,165,100,163,112,158,118,138,124,121,140,121,152,114,155,106,163,103,169,103,182,106,191,105,198,100,207,85,223,81,230,80,239,81,247,92,267,91,277,85,288,85,293,80,305,85,320,84,332,88,340,100,353,109,356,112,359,110,387,113,395,123,404,140,407,146,414,150,428,156,434,165,438,182,438,194,452,208,453,233,437,244,435,269,413,283,392,312,329,324,316,335,311,335,219,323,219,303,205,287,179,278,157,262,128,233,94],"dors":[385.9,212.2,488.8,191.3],"anal":[338.4,307.8,528.9,348.9],"pelv":[584.6,350.8],"gill":[618.0,292.0],"pec":[591.9,306.6],"fan":1.21,"box":[84,44,737,520],"my":1},"jade":{"n":12,"paw":"#cfe0d2","grow":1,"eye":[685.6,276.4,15.3],"jaw":[710.4,293.5,735.0,279.0],"top":[224,224,224,224,222,224,226,226,224,224,223,221,220,218,216,214,212,210,207,205,203,202,200,199,198,198,197,198,198,198,198,199,199,200,201,203,205,207,209,212,214,217,221,224,228,231,235,239,243,247,252,256,261,264,271],"bot":[305,305,305,305,306,306,306,307,308,310,311,313,315,316,318,320,321,323,325,327,329,330,332,334,335,337,338,339,340,341,342,342,343,343,344,344,343,343,343,342,341,339,336,334,334,331,328,326,323,319,314,309,303,296,288],"tail":[260,157,244,161,237,167,222,175,211,185,203,203,191,219,188,230,189,237,182,256,186,284,194,307,199,312,202,325,207,333,218,343,228,356,237,359,242,364,251,367,255,371,278,367,292,358,319,332,335,309,335,220,324,209,307,186,288,167],"dors":[395.2,220.2,491.4,198.5],"anal":[338.7,305.1,556.1,343.3],"pelv":[601.9,342.5],"gill":[635.4,289.2],"pec":[613.4,301.4],"fan":1.45,"box":[185,113,736,507],"my":1},"melon":{"n":13,"paw":"#ef8f86","grow":1,"eye":[680.5,273.8,17.1],"jaw":[707.8,293.5,735.0,279.0],"top":[217,217,217,217,218,219,218,217,216,214,213,211,209,208,206,204,202,200,198,197,196,194,193,193,192,192,192,192,192,193,194,194,195,196,197,199,201,203,206,208,211,214,218,221,225,228,232,237,242,246,251,255,259,263,272],"bot":[316,316,316,315,311,312,313,316,319,321,323,325,327,329,330,332,333,335,336,337,338,339,340,342,343,344,346,348,350,350,351,351,352,351,350,349,349,348,347,346,345,342,339,337,336,333,330,327,324,320,316,310,304,298,286],"tail":[253,55,218,62,167,85,138,106,115,129,95,155,76,192,67,226,62,264,65,300,77,344,90,372,104,395,116,410,134,428,170,455,199,468,220,475,241,479,248,479,253,473,264,438,266,422,271,405,295,349,317,321,332,313,335,314,335,216,325,215,317,209,305,195,292,165,278,109,267,77,260,61],"dors":[384.2,211.8,484.6,192.1],"anal":[329.2,310.0,542.0,350.8],"pelv":[597.8,347.5],"gill":[619.4,289.1],"pec":[592.6,304.0],"fan":1.23,"box":[66,46,736,521],"my":1}});
// 후반의 스물한 종과 새로 그린 밤하늘, 노을. 번호는 18부터(3번 장부터)
Object.assign(SUIT, {"peony":{"n":18,"paw":"#f0c9c4","grow":1,"eye":[679.7,280.1,18.1],"jaw":[707.6,298.5,735.0,279.0],"top":[225,225,225,226,228,229,228,228,228,227,226,224,222,220,219,216,214,212,210,208,207,206,205,203,203,203,203,203,203,203,203,204,204,205,206,207,209,211,213,215,218,220,223,227,230,233,236,240,245,249,253,257,261,265,274],"bot":[306,306,306,306,310,311,313,315,318,320,322,323,325,327,328,330,331,332,334,335,336,337,338,340,342,343,345,346,348,349,350,351,353,351,350,350,349,349,348,347,346,344,341,338,337,334,331,329,326,322,317,311,306,298,287],"tail":[197,89,182,101,182,109,179,112,177,119,174,119,170,115,164,115,155,124,153,132,138,132,126,142,118,152,117,169,106,174,99,182,99,186,107,193,93,204,92,209,94,215,87,219,79,228,80,234,86,240,83,244,85,249,80,256,87,264,97,268,96,276,87,287,90,293,84,299,84,326,90,334,101,336,106,341,106,344,98,352,98,361,106,370,105,378,107,383,118,397,121,399,127,399,130,397,138,399,137,421,139,425,146,431,152,430,159,435,159,442,165,448,171,449,178,454,185,455,201,447,203,449,205,461,213,472,217,474,224,473,232,480,238,480,255,473,281,445,285,437,279,444,278,442,296,408,313,358,312,353,319,331,324,323,335,313,335,226,321,223,304,204,300,204,289,187,292,185,282,159,268,137,262,121,252,112,247,102,236,91,230,90,225,98,221,98,211,91],"dors":[391.4,223.3,479.5,204.0],"anal":[339.5,310.5,544.5,349.7],"pelv":[607.0,346.9],"gill":[620.7,296.7],"pec":[595.1,312.0],"fan":1.34,"box":[83,70,736,524],"my":1},"lotus":{"n":19,"paw":"#f6d3da","grow":1,"eye":[677.4,276.0,16.1],"jaw":[706.7,294.5,735.0,279.0],"top":[221,221,221,223,229,231,232,232,230,229,228,226,224,222,216,217,215,209,208,209,207,205,204,202,202,201,200,200,201,201,201,202,202,204,206,208,210,212,214,216,219,221,225,229,233,237,240,243,247,250,254,258,261,264,272],"bot":[311,311,311,312,313,312,312,313,314,316,319,320,322,324,325,327,328,330,331,332,333,334,335,336,337,339,340,342,343,344,347,346,346,345,345,345,344,344,343,343,341,339,338,337,335,332,330,327,324,320,314,309,302,297,286],"tail":[214,79,210,83,216,145,196,137,161,132,146,125,142,125,138,129,138,132,145,143,150,161,161,187,140,187,126,191,104,193,99,198,112,211,120,223,140,243,111,260,94,266,89,273,96,280,140,303,127,315,101,346,106,351,119,351,157,358,168,357,160,383,143,416,148,421,152,421,175,412,199,409,212,405,209,425,210,462,214,466,217,466,231,453,269,432,280,423,299,402,300,411,302,413,299,417,302,420,308,378,317,357,321,330,330,316,335,315,335,227,332,227,325,221,316,170,308,150,297,135,269,111,243,99],"dors":[393.2,225.3,471.5,204.8],"anal":[351.3,312.2,518.8,342.2],"pelv":[595.6,343.5],"gill":[618.0,292.5],"pec":[592.2,307.7],"fan":1.41,"box":[93,72,737,521],"my":1},"moss":{"n":20,"paw":"#9db57a","grow":1,"eye":[668.8,270.0,17.9],"jaw":[701.9,289.4,735.0,279.0],"top":[222,222,222,222,222,221,220,219,218,217,216,215,213,211,210,208,207,205,203,201,199,197,195,194,192,189,187,187,189,190,190,192,192,192,195,195,195,198,201,206,210,212,217,221,224,227,231,236,241,245,250,255,259,262,270],"bot":[311,311,311,310,309,311,313,316,318,320,322,323,325,327,328,330,332,334,336,338,340,342,343,345,346,348,350,351,351,352,353,354,353,352,351,351,351,350,349,349,347,344,342,342,339,334,332,330,327,322,316,311,305,298,288],"tail":[199,108,194,113,193,117,184,111,173,112,169,116,170,122,165,123,155,134,149,134,144,139,144,148,139,147,133,152,134,155,122,166,123,174,120,175,110,187,117,196,128,203,112,204,102,213,106,219,111,220,104,225,99,225,94,230,102,237,104,244,115,255,123,259,108,266,98,276,98,282,103,287,98,293,99,298,107,309,108,318,116,325,111,332,118,337,112,345,116,349,125,349,129,351,139,350,123,365,123,367,131,373,131,378,135,382,145,382,155,386,154,391,156,396,153,401,157,405,164,405,161,412,166,417,172,417,171,421,175,425,193,422,204,414,205,417,200,426,206,430,231,415,248,398,253,402,259,398,273,379,279,364,281,362,284,365,289,360,292,345,298,332,311,317,321,315,325,312,335,312,335,219,323,220,309,214,296,205,289,195,282,173,276,167,272,170,259,147,251,139,247,140,233,126,206,108],"dors":[380.8,215.9,491.8,191.2],"anal":[332.8,309.2,527.6,351.3],"pelv":[596.5,350.2],"gill":[609.8,284.5],"pec":[583.8,298.7],"fan":1.11,"box":[98,37,737,529],"my":1},"candy":{"n":21,"paw":"#e3b9ea","grow":1,"eye":[671.2,275.6,17.4],"jaw":[704.3,294.4,735.0,279.0],"top":[210,210,210,212,220,224,225,224,224,223,222,220,218,217,215,212,210,208,205,202,200,198,195,193,191,190,189,188,187,188,189,189,189,191,192,196,196,193,197,204,208,212,217,221,223,225,231,235,239,245,251,255,259,264,273],"bot":[320,320,320,320,321,321,323,325,328,331,334,338,341,343,345,347,348,350,350,352,353,354,356,357,358,359,360,360,360,362,365,363,363,361,359,358,357,356,355,355,356,352,350,349,347,342,340,337,333,327,321,315,308,301,288],"tail":[215,65,191,66,181,69,177,73,181,77,188,77,188,79,174,80,158,84,147,93,148,96,135,99,119,106,96,122,84,134,90,139,113,126,122,124,134,125,128,133,112,136,96,144,78,160,82,164,89,163,80,172,74,183,78,187,85,181,86,183,82,190,67,203,70,207,66,211,73,217,92,214,93,217,81,219,69,230,58,227,54,231,54,234,60,240,54,245,58,249,67,253,74,261,73,263,63,263,56,270,60,274,66,274,73,285,73,288,69,292,65,301,65,311,69,321,82,337,80,338,63,329,57,333,70,344,67,349,73,359,94,379,90,384,90,390,79,384,73,384,68,390,72,394,84,398,98,420,116,436,126,439,142,439,130,446,112,463,105,474,106,484,112,489,116,485,116,478,120,471,134,460,144,466,139,467,135,471,139,475,147,478,161,479,197,472,202,476,193,482,181,495,186,499,192,493,205,486,206,487,194,498,198,503,250,476,273,455,272,452,290,419,312,385,314,371,321,349,327,336,337,324,335,322,335,219,325,211,314,184,312,183,305,148,306,147,308,150,309,147,304,141,301,141,300,135,302,132,294,102,295,99,290,104,289,112,266,88,253,79,232,69],"dors":[403.3,217.4,527.8,187.6],"anal":[350.8,324.0,536.9,360.8],"pelv":[595.0,356.4],"gill":[609.8,294.0],"pec":[583.2,310.3],"fan":1.39,"box":[57,36,737,553],"my":1,"crest":540},"honey":{"n":22,"paw":"#eda75a","grow":1,"eye":[680.5,273.5,14.8],"jaw":[708.6,292.1,735.0,279.0],"top":[223,223,223,223,224,224,224,223,221,221,219,217,215,213,211,209,207,204,202,200,198,197,196,195,195,196,196,195,196,196,197,197,198,199,200,202,203,205,207,210,213,216,220,223,227,230,233,237,242,247,252,256,259,262,271],"bot":[313,313,313,312,308,309,310,312,315,317,319,321,322,323,324,326,326,328,329,330,331,332,333,335,336,337,339,340,342,344,346,347,348,347,346,346,346,345,344,344,343,340,338,338,337,333,330,328,325,321,316,311,305,300,288],"tail":[160,119,153,129,138,131,125,139,117,147,112,156,111,174,109,178,84,204,84,211,79,218,84,223,79,229,79,232,86,244,86,255,75,272,75,281,91,298,89,314,83,332,83,343,88,359,90,375,88,416,89,419,100,429,108,429,114,423,116,419,116,407,113,398,113,386,117,384,122,390,125,407,133,415,141,415,144,425,163,444,173,447,180,455,185,467,185,481,181,497,183,513,191,522,198,525,204,525,209,523,216,516,219,508,219,497,214,479,215,462,219,454,223,450,231,448,249,434,264,419,274,405,306,335,323,315,335,311,335,221,317,220,316,224,311,224,304,216,305,214,308,215,292,201,293,199,289,198,285,192,285,188,281,189,254,159,219,133,200,129,178,120],"dors":[388.6,217.5,477.8,195.9],"anal":[343.2,309.1,547.1,345.9],"pelv":[603.4,344.4],"gill":[620.8,290.3],"pec":[594.8,305.7],"fan":1.18,"box":[78,45,737,559],"my":1},"knit":{"n":23,"paw":"#e3b39c","grow":1,"eye":[672.9,277.3,18.9],"jaw":[703.9,296.9,735.0,279.0],"top":[220,220,220,221,222,223,222,221,220,218,216,214,212,210,207,205,202,200,198,196,195,193,192,191,189,189,189,189,190,190,190,191,192,193,195,197,198,200,203,205,208,211,215,220,224,227,231,235,239,244,249,254,258,262,270],"bot":[310,310,310,312,314,313,313,315,317,319,321,323,324,326,328,330,332,333,334,335,337,338,340,341,342,343,344,346,347,349,350,352,352,351,351,351,351,350,349,348,346,343,340,339,337,334,332,329,326,321,316,310,304,298,288],"tail":[197,88,183,101,172,102,159,114,160,118,158,120,156,119,151,124,152,133,148,137,144,136,140,140,141,143,137,144,129,154,130,158,126,162,126,166,132,175,127,177,123,181,124,184,114,191,117,196,110,204,108,211,111,214,105,220,111,226,107,227,102,232,106,236,102,241,107,247,102,254,118,267,117,276,107,286,105,294,109,298,106,302,109,307,106,314,110,318,108,320,114,326,110,331,123,340,118,347,126,353,122,357,122,360,127,368,129,376,145,387,140,393,145,398,153,398,155,402,153,408,162,416,173,415,167,426,171,430,177,429,177,432,185,441,197,442,194,445,198,449,203,451,208,447,215,452,220,449,221,452,227,456,233,450,240,433,248,421,269,403,290,380,322,325,332,316,335,316,335,220,325,219,310,209,279,156,266,140,243,117,230,110,204,90],"dors":[380.6,216.1,493.4,189.8],"anal":[346.8,312.9,538.5,350.2],"pelv":[600.2,349.5],"gill":[611.1,293.8],"pec":[584.0,309.3],"fan":1.26,"box":[105,56,736,552],"my":1},"puff":{"n":24,"paw":"#f3e4c8","grow":1,"eye":[678.4,275.1,15.3],"jaw":[707.3,294.9,735.0,279.0],"top":[226,226,226,227,228,230,230,230,229,228,226,224,222,220,218,217,215,213,211,209,207,206,204,202,200,199,199,199,199,199,199,200,201,202,203,205,207,209,211,214,216,219,222,226,230,233,237,241,246,250,254,258,262,265,273],"bot":[311,311,311,310,307,307,307,308,311,313,316,319,321,324,326,328,330,332,334,336,338,339,341,343,344,346,347,349,352,352,352,353,354,353,352,352,351,350,349,348,346,343,340,340,338,335,332,329,326,321,316,310,305,298,287],"tail":[254,73,250,77,250,90,247,93,240,80,232,72,228,76,238,95,238,103,219,86,214,90,213,95,201,81,196,86,191,81,186,85,180,81,176,86,182,96,178,100,175,98,166,98,161,103,160,112,157,109,152,115,142,105,138,109,139,112,136,115,142,126,140,127,135,122,133,124,130,123,126,127,136,138,135,140,114,132,111,132,107,136,111,141,116,143,107,143,103,147,105,150,99,158,104,164,100,168,101,171,97,175,94,173,90,177,101,188,94,189,86,186,76,194,82,200,78,204,94,222,82,222,78,226,81,229,77,233,78,235,76,238,80,242,72,252,75,256,73,258,78,263,87,265,82,270,85,274,80,279,84,283,92,283,96,285,93,289,78,292,72,298,76,302,84,302,80,306,83,310,75,317,84,325,93,327,89,331,93,336,100,336,103,338,97,340,92,345,94,347,88,352,96,357,94,359,96,362,91,368,95,372,110,370,118,365,122,368,116,373,100,380,95,385,99,389,108,388,108,391,112,395,122,392,129,398,125,403,131,408,130,411,134,415,143,407,145,409,140,415,145,420,141,424,145,429,148,427,152,430,157,428,159,434,163,438,169,432,176,429,177,434,170,442,174,447,177,447,190,435,191,439,188,456,192,460,198,454,203,454,224,440,226,441,224,451,228,455,233,450,236,441,239,439,243,441,243,448,247,452,251,448,256,452,260,448,258,421,269,407,270,403,266,408,265,405,278,376,291,356,293,356,292,361,297,354,303,338,311,324,324,313,335,310,335,226,324,224,312,212,302,197,303,195,305,197,309,192,306,193,304,191,305,188,301,192,294,179,298,179,301,176,298,175,297,172,299,170,294,164,295,161,298,162,294,158,290,158,287,161,278,145,265,128,273,108,275,95,271,91,268,94,267,90,262,85,259,85,258,77],"dors":[395.5,223.1,487.0,202.1],"anal":[350.6,307.0,517.7,348.6],"pelv":[594.3,350.3],"gill":[616.2,291.7],"pec":[589.0,307.3],"fan":1.19,"box":[75,53,736,520],"my":1},"pearl":{"n":25,"paw":"#6f646e","grow":1,"eye":[686.1,269.1,16.4],"jaw":[711.5,285.5,735.0,279.0],"top":[219,219,219,221,229,234,235,235,234,233,232,230,229,227,225,223,221,219,216,214,212,211,209,208,206,206,205,205,205,205,205,205,205,206,208,209,210,212,214,217,220,223,226,229,232,236,240,244,249,253,257,261,264,270,277],"bot":[312,312,312,312,317,320,321,323,325,328,330,331,332,334,335,336,337,338,339,339,340,341,342,343,344,345,346,347,348,349,350,351,351,352,351,350,349,348,347,346,344,342,339,336,336,334,328,325,322,318,313,306,300,293,284],"tail":[250,122,225,123,214,126,205,133,188,139,164,161,155,180,155,185,149,201,132,230,128,244,131,255,131,265,125,282,126,295,138,322,145,349,163,371,165,379,174,393,184,404,192,409,233,426,244,426,267,418,280,411,299,394,313,371,328,335,340,321,335,316,335,228,325,220,326,218,318,204,310,181,290,149,278,137],"dors":[412.8,224.4,483.8,208.0],"anal":[360.6,324.4,543.6,350.3],"pelv":[597.1,348.5],"gill":[632.8,284.7],"pec":[609.7,298.7],"fan":1.42,"box":[129,76,736,500],"my":1},"glass":{"n":26,"paw":"#9fb0dc","grow":1,"eye":[679.6,273.2,18.2],"jaw":[706.9,292.5,735.0,279.0],"top":[218,218,218,218,219,218,217,216,190,112,64,62,66,74,92,107,122,137,152,166,177,185,190,191,191,190,190,190,190,191,191,192,193,194,196,197,199,202,204,207,210,214,218,221,225,229,234,238,243,248,252,256,261,265,273],"bot":[311,311,311,311,312,313,314,316,318,319,321,322,324,325,326,328,329,330,332,333,335,337,339,340,342,343,345,346,347,349,349,349,349,350,350,351,357,369,383,391,387,356,340,340,339,334,330,328,324,321,316,310,304,297,286],"tail":[196,94,159,117,137,133,120,149,105,188,86,222,85,238,87,241,90,266,90,304,112,346,121,369,135,383,156,398,177,421,190,423,212,430,219,430,226,427,247,430,282,406,282,425,285,428,325,319,328,314,335,315,335,216,325,216,319,209,317,211,313,206,305,183,301,149,285,123,285,116,281,115,258,95,245,96,238,93],"dors":[400.9,74.6,471.0,187.3],"anal":[338.1,312.6,529.2,348.2],"pelv":[598.4,373.3],"gill":[619.7,288.2],"pec":[593.4,302.8],"fan":1.37,"box":[88,48,736,528],"my":1},"fold":{"n":27,"paw":"#8a9ac4","grow":1,"eye":[667.3,266.7,17.4],"jaw":[701.6,285.4,735.0,279.0],"top":[214,214,214,214,213,210,208,206,205,203,201,198,196,194,191,188,185,182,180,177,175,173,172,170,169,169,170,170,171,171,172,173,173,173,174,177,181,185,189,193,196,200,204,210,214,219,224,229,234,239,244,249,255,261,271],"bot":[316,316,316,316,317,319,320,322,324,326,328,330,332,334,336,338,339,341,343,346,347,349,351,354,356,359,362,365,367,370,370,367,364,362,360,359,357,356,353,350,348,346,344,342,338,334,330,327,323,317,311,306,300,295,286],"tail":[225,100,212,98,195,113,172,121,167,126,158,147,136,165,129,194,114,214,115,242,107,265,107,270,116,292,114,320,128,337,134,364,154,381,161,397,170,404,187,409,203,425,229,420,255,420,262,413,285,378,318,323,322,319,335,321,335,209,324,211,297,168,263,108,256,101],"dors":[382.1,200.3,485.6,170.4],"anal":[330.6,316.9,533.7,367.8],"pelv":[587.6,357.1],"gill":[609.9,281.2],"pec":[584.7,295.2],"fan":1.28,"box":[110,22,736,529],"my":1},"silk":{"n":28,"paw":"#b5ddda","grow":1,"eye":[677.5,273.4,15.6],"jaw":[706.5,294.0,735.0,279.0],"top":[221,221,221,221,222,222,221,221,220,219,218,216,214,212,211,208,206,204,202,201,199,197,196,196,195,194,195,195,195,195,196,196,196,198,198,200,202,204,206,209,211,215,218,222,226,229,234,238,243,248,252,256,260,286,292],"bot":[308,308,308,308,310,311,312,314,316,318,320,322,324,326,328,329,331,332,334,336,337,338,340,341,342,343,344,345,346,347,348,348,349,349,348,348,348,347,346,346,344,341,339,338,337,333,331,329,325,321,316,310,304,297,288],"tail":[205,80,194,88,182,84,170,84,159,94,149,111,145,113,134,112,126,114,108,129,97,145,96,170,93,180,79,189,69,199,66,205,65,213,70,225,70,231,60,239,55,248,55,257,64,276,63,285,56,302,56,312,58,316,76,333,77,337,76,343,65,357,65,364,70,374,73,395,77,404,89,415,112,417,113,428,118,433,124,435,125,448,133,456,141,459,165,462,170,466,175,477,185,486,192,489,206,489,221,481,233,481,242,477,247,472,250,473,308,365,307,362,321,332,338,313,335,310,335,219,321,218,298,202,274,178,280,178,283,175,281,175,276,169,278,166,276,164,270,169,267,167,237,110,212,83],"dors":[390.4,215.6,486.2,195.1],"anal":[346.5,311.7,534.7,347.5],"pelv":[597.9,346.6],"gill":[613.8,289.2],"pec":[585.9,304.6],"fan":1.29,"box":[58,45,736,548],"my":1},"lamp":{"n":29,"paw":"#f2b592","grow":1,"eye":[669.1,278.4,18.9],"jaw":[702.0,298.5,735.0,279.0],"top":[219,219,219,219,219,219,218,217,216,214,213,212,210,208,206,204,202,200,197,196,194,192,191,190,189,188,188,189,190,190,191,192,192,194,195,197,199,201,204,207,211,214,217,221,225,228,234,239,243,247,252,256,259,263,273],"bot":[311,311,311,311,312,314,317,320,322,325,328,330,332,334,336,338,340,342,344,346,348,350,351,353,354,356,357,358,360,362,361,360,359,358,357,356,355,354,353,351,348,346,345,344,341,337,335,332,328,323,318,312,307,300,287],"tail":[233,141,221,141,202,132,198,132,192,140,176,138,170,144,169,149,163,150,154,158,153,170,150,172,144,172,136,179,135,184,137,189,126,195,119,201,102,222,92,227,78,230,74,234,80,240,68,241,64,245,71,252,87,253,70,272,63,290,63,306,69,310,73,316,56,334,61,339,68,335,83,320,84,321,81,329,60,347,64,351,70,351,83,345,98,328,111,302,120,292,122,293,115,304,115,308,125,317,122,326,106,344,111,349,121,345,125,345,126,347,110,354,88,371,79,382,74,396,76,404,82,410,90,407,86,414,83,427,86,439,93,445,100,445,107,440,108,441,105,448,90,461,94,465,101,467,113,464,117,461,119,462,113,467,98,474,94,478,98,483,105,483,116,479,129,469,138,459,148,442,155,408,166,389,164,408,170,415,186,409,187,410,181,416,188,422,196,417,210,413,222,416,240,402,255,387,290,337,304,323,322,314,335,315,335,217,323,217,307,208,288,192,256,155,246,147],"dors":[388.8,212.2,489.0,189.7],"anal":[335.2,313.1,533.9,360.0],"pelv":[588.5,355.2],"gill":[606.9,294.1],"pec":[579.6,309.4],"fan":1.09,"box":[60,51,736,558],"my":1},"song":{"n":30,"paw":"#efe4cd","grow":1,"eye":[679.5,277.5,18.4],"jaw":[707.8,296.2,735.0,279.0],"top":[223,223,223,223,224,224,224,224,223,222,220,218,217,214,212,209,207,205,203,200,198,197,195,194,194,194,194,194,194,194,194,195,196,197,198,199,201,203,206,209,211,215,218,221,225,229,233,238,243,247,252,256,260,263,272],"bot":[306,306,306,307,310,310,310,312,315,317,320,323,325,327,329,330,332,333,333,334,334,335,336,336,336,337,338,338,338,338,340,341,342,344,343,342,342,342,341,341,341,339,337,335,334,332,329,327,324,320,315,310,304,298,288],"tail":[167,110,159,117,158,124,148,128,138,128,131,135,130,142,125,151,107,155,100,162,90,178,95,198,103,208,98,219,85,223,76,231,76,237,84,245,73,255,72,259,73,263,86,274,86,283,80,290,80,296,74,302,73,315,79,326,88,335,90,343,89,356,94,361,111,362,106,369,110,373,116,375,116,386,113,399,117,409,124,415,124,417,128,421,144,428,158,427,160,430,159,443,166,452,180,454,190,451,193,454,196,464,206,473,216,473,230,465,236,465,243,468,247,467,279,438,279,443,271,458,275,462,282,458,283,464,277,479,266,493,270,502,253,516,259,523,274,520,302,506,320,502,322,508,329,515,338,514,351,505,347,505,347,313,351,313,347,309,335,310,335,222,324,221,306,209,296,197,288,182,262,146,231,120,221,115,200,117,180,110],"dors":[404.5,213.8,489.2,194.1],"anal":[344.7,310.0,535.6,339.0],"pelv":[599.2,341.5],"gill":[619.5,294.4],"pec":[593.4,309.9],"fan":1.7,"box":[76,82,737,519],"my":1},"gear":{"n":31,"paw":"#d99a6a","grow":1,"eye":[674.7,274.1,17.2],"jaw":[704.6,292.4,735.0,279.0],"top":[220,220,220,220,219,218,217,215,213,211,209,206,204,201,199,196,194,191,189,187,186,185,184,184,183,183,184,184,182,182,185,183,188,190,192,194,196,199,202,205,208,212,216,220,224,228,232,238,244,248,251,256,261,264,271],"bot":[309,309,309,310,312,314,316,318,320,323,326,328,331,334,335,337,339,340,342,344,345,346,347,349,350,351,352,354,354,355,356,356,355,355,354,354,352,351,350,348,345,342,342,341,338,335,333,330,326,322,316,310,304,299,288],"tail":[214,102,209,104,202,103,196,108,176,108,164,118,159,126,153,128,147,134,147,140,142,148,135,151,127,160,127,173,119,176,113,182,108,200,109,209,104,215,105,218,96,227,94,232,102,249,101,258,103,263,98,269,100,279,94,287,94,292,100,302,101,323,121,351,122,365,132,375,132,389,145,402,156,404,166,417,173,420,189,417,202,424,210,423,248,406,262,393,269,384,293,336,307,318,322,312,335,316,335,216,323,217,305,209,290,188,275,153,258,127,240,110,236,108,232,111],"dors":[377.5,209.8,568.3,190.2],"anal":[335.3,313.0,532.6,355.1],"pelv":[588.8,352.6],"gill":[618.1,288.6],"pec":[593.3,302.5],"fan":1.11,"box":[97,46,736,525],"my":1,"crest":580},"wave":{"n":32,"paw":"#7fb9cc","grow":1,"eye":[673.5,275.8,16.0],"jaw":[705.1,293.7,735.0,279.0],"top":[226,226,226,226,226,225,224,223,222,220,218,217,215,213,212,210,208,207,205,204,202,201,199,198,195,192,193,194,194,194,195,196,196,198,199,201,203,205,207,210,213,217,220,224,227,231,235,239,245,249,252,256,260,264,273],"bot":[302,302,302,303,305,308,310,312,315,318,320,323,326,329,331,333,335,337,338,340,341,343,344,345,346,348,353,353,351,350,351,350,350,351,370,408,420,362,352,349,347,344,342,340,339,336,334,331,328,323,318,312,306,299,287],"tail":[269,49,245,47,223,56,199,57,185,61,164,74,134,101,121,119,100,170,86,192,80,211,79,244,88,274,100,302,115,328,143,357,155,364,192,372,207,372,226,368,261,348,279,328,299,310,312,305,325,305,335,308,335,223,323,224,321,222,307,222,283,210,263,181,259,167,261,144,268,132,275,139,282,140,292,131,297,137,290,145,289,152,296,159,307,157,318,143,323,145,331,137,333,129,332,121,326,106,322,102,331,96,332,90,326,79,317,71,293,64,282,55],"dors":[407.7,212.7,554.6,196.9],"anal":[340.2,307.6,514.6,349.3],"pelv":[563.2,349.7],"gill":[614.8,293.4],"pec":[589.5,309.0],"fan":1.48,"box":[82,50,736,537],"my":1,"crest":567},"mist":{"n":33,"paw":"#c9d3da","grow":1,"eye":[682.3,274.5,15.0],"jaw":[708.5,294.0,735.0,279.0],"top":[223,223,223,223,225,226,225,223,222,220,218,217,216,214,211,209,208,206,204,202,200,199,198,197,196,196,196,196,196,196,196,197,198,199,201,202,204,206,208,211,214,217,221,225,228,232,236,240,245,249,254,258,262,265,273],"bot":[311,311,311,310,308,309,310,312,314,317,319,322,324,327,328,330,331,333,334,336,337,338,339,340,341,342,343,344,345,345,346,346,346,346,345,345,345,345,344,344,342,339,337,336,335,331,329,326,323,319,314,309,304,298,287],"tail":[194,92,189,92,181,102,170,98,163,99,153,109,147,121,123,131,113,140,109,148,109,157,101,166,102,175,96,181,92,189,96,199,88,208,82,210,76,216,76,223,82,231,72,239,72,252,84,270,82,288,77,298,78,310,75,319,76,329,88,341,92,361,97,366,111,372,116,377,115,389,120,395,120,405,124,409,134,412,142,422,154,422,161,435,171,444,181,444,189,440,197,440,200,442,211,441,245,422,284,377,294,357,299,342,311,325,325,312,335,311,335,223,325,221,310,208,297,189,276,150,253,123,241,119,218,102],"dors":[394.4,216.3,490.0,196.5],"anal":[339.3,308.2,535.8,345.5],"pelv":[593.2,344.9],"gill":[621.2,290.8],"pec":[594.4,306.1],"fan":1.17,"box":[75,57,736,511],"my":1},"aurora":{"n":34,"paw":"#9fa4e0","grow":1,"eye":[676.2,275.0,18.5],"jaw":[705.1,295.4,735.0,279.0],"top":[220,220,220,220,220,220,220,219,218,216,214,212,210,208,206,203,201,199,197,195,193,192,191,190,190,190,190,190,191,191,191,192,193,194,195,197,198,201,203,206,209,213,217,220,223,227,232,238,242,247,253,257,277,290,285],"bot":[309,309,309,311,312,313,316,318,320,322,324,326,327,329,330,332,333,334,336,337,339,340,341,342,344,344,346,347,348,349,350,351,355,356,353,351,351,350,350,350,347,344,341,340,338,333,331,328,325,321,316,310,304,298,286],"tail":[192,78,184,87,173,84,166,85,159,92,156,100,143,99,131,113,130,128,125,135,125,140,121,143,107,145,94,161,102,174,100,176,92,177,86,184,86,190,93,201,88,203,82,209,85,218,79,224,81,231,80,240,70,244,64,251,64,257,71,265,65,271,65,274,80,288,79,301,66,321,65,325,68,331,68,337,64,342,64,347,77,362,91,365,90,373,84,381,84,388,90,395,100,397,96,401,98,414,95,421,103,429,127,431,132,436,127,447,139,456,154,455,156,460,155,467,162,475,172,476,183,473,189,478,197,477,205,485,213,486,222,483,232,475,239,476,247,474,265,456,268,456,276,446,270,452,269,451,278,434,292,390,303,369,306,353,313,335,330,314,335,315,335,218,317,217,316,221,310,220,286,198,288,197,291,199,288,194,268,173,270,171,264,163,267,162,269,164,265,160,261,163,257,160,227,112,203,85],"dors":[396.4,209.7,483.1,190.3],"anal":[347.8,315.9,540.1,349.7],"pelv":[588.6,350.8],"gill":[614.8,289.0],"pec":[587.6,303.2],"fan":1.28,"box":[67,40,736,545],"my":1},"comet":{"n":35,"paw":"#f2dfa8","grow":1,"eye":[670.0,279.0,20.7],"jaw":[704.1,304.5,735.0,279.0],"top":[225,225,225,226,227,227,227,228,228,227,226,226,224,222,221,219,217,215,214,212,210,208,206,205,203,201,200,201,201,201,202,203,203,204,205,206,208,210,212,215,218,220,224,227,230,234,238,242,246,249,254,258,260,264,273],"bot":[310,310,310,309,306,306,307,309,310,312,314,317,320,322,324,326,328,330,332,334,335,338,340,342,344,345,346,347,349,353,353,350,349,348,347,347,347,347,348,346,344,342,341,340,338,335,333,330,327,322,317,312,306,299,287],"tail":[335,224,326,224,319,219,302,214,284,205,241,166,228,159,203,159,172,172,125,218,108,231,112,236,108,241,85,258,90,264,95,263,106,257,118,246,119,247,100,275,90,285,57,308,61,313,94,294,95,295,90,309,71,340,59,354,32,378,36,383,59,368,75,349,76,350,71,360,48,383,54,388,49,396,53,400,56,398,57,400,53,404,50,404,33,422,39,426,43,423,47,423,64,409,64,413,30,442,34,446,12,453,7,458,16,464,29,465,18,476,7,492,4,499,8,503,7,505,11,509,22,496,42,482,47,488,58,483,69,489,112,490,106,493,80,497,75,502,78,502,79,506,109,503,139,489,145,488,146,489,126,509,127,511,129,510,129,513,131,514,149,498,171,489,206,465,212,464,222,457,240,438,287,343,301,327,318,318,326,311,335,308],"dors":[387.1,225.7,491.1,204.0],"anal":[377.3,313.8,506.0,345.9],"pelv":[589.8,347.0],"gill":[586.8,304.1],"pec":[550.9,326.3],"fan":1.09,"box":[7,87,736,534],"my":1},"dragon":{"n":36,"paw":"#d8b06a","grow":1,"eye":[669.0,270.2,18.7],"jaw":[702.2,289.1,735.0,279.0],"top":[224,224,224,224,225,225,224,222,222,220,219,219,218,216,215,212,211,209,206,205,203,201,199,198,196,196,194,193,194,194,195,195,196,197,199,200,202,204,206,208,211,214,216,218,221,225,227,232,236,240,246,251,256,261,271],"bot":[308,308,308,308,308,309,312,313,315,317,318,320,321,323,324,326,327,328,329,330,332,333,335,336,338,339,340,341,342,345,346,344,344,342,342,341,339,338,338,339,337,336,333,333,332,328,326,324,321,318,313,308,303,298,287],"tail":[217,113,202,112,184,114,165,106,143,105,126,110,109,121,101,129,105,136,97,144,89,165,89,173,94,183,89,188,86,199,88,208,93,215,81,220,70,230,65,237,60,250,60,268,75,285,78,291,79,301,66,308,58,317,53,336,48,342,48,351,53,360,61,367,65,368,71,378,79,386,93,391,93,401,79,406,65,421,64,429,66,437,61,453,61,464,67,479,77,489,93,497,102,499,110,498,117,494,127,482,131,464,120,456,117,456,113,460,117,467,115,474,106,476,101,473,101,462,105,455,121,448,130,446,139,447,160,466,184,472,203,468,215,460,251,442,267,427,279,408,285,390,290,355,301,330,312,317,323,310,335,311,335,222,324,222,309,214,298,205,285,189,272,161,251,134,235,120],"dors":[395.8,217.4,676.6,231.2],"anal":[342.5,310.1,504.7,339.7],"pelv":[587.5,339.2],"gill":[607.9,287.7],"pec":[581.4,303.6],"fan":1.17,"box":[51,23,736,545],"my":1,"crest":689},"angel":{"n":37,"paw":"#f4ebe0","grow":1,"eye":[674.4,274.7,16.0],"jaw":[704.5,294.6,735.0,279.0],"top":[224,224,224,224,228,231,231,232,231,230,228,227,226,224,222,219,216,214,211,209,206,204,203,202,201,201,201,201,201,201,202,203,204,205,206,208,209,211,214,216,218,220,220,221,227,235,238,241,245,250,254,258,262,265,271],"bot":[306,306,306,306,309,313,313,314,317,320,323,325,327,329,331,333,334,336,337,338,339,340,342,343,344,345,347,348,349,350,353,353,353,352,352,352,351,350,350,348,346,343,340,339,336,334,332,329,325,320,315,310,304,298,288],"tail":[94,73,88,79,88,86,104,115,103,117,67,93,62,92,57,97,57,101,71,134,80,144,88,149,87,151,93,157,91,158,81,152,68,148,62,153,62,158,68,176,74,181,74,185,80,191,88,205,100,215,118,221,131,230,125,231,86,227,81,235,86,244,113,270,121,275,131,278,131,284,139,292,150,299,161,301,163,303,156,309,161,316,180,321,156,340,106,392,91,402,81,414,86,420,92,422,118,419,130,415,131,416,114,432,112,437,120,443,128,443,144,439,145,440,137,449,147,457,165,455,195,443,196,447,201,452,215,450,248,434,279,404,294,384,319,339,325,331,342,316,335,309,335,226,327,223,314,212,286,180,260,155,251,150,245,154,222,138,199,127,171,117,129,96,111,85,100,75],"dors":[408.5,222.7,708.9,257.4],"anal":[348.6,311.8,529.1,349.8],"pelv":[590.8,351.0],"gill":[612.4,290.7],"pec":[585.2,306.0],"fan":1.31,"box":[61,45,737,556],"my":1,"crest":743},"devil":{"n":38,"paw":"#8c3038","grow":1,"eye":[668.4,274.7,18.5],"jaw":[702.4,293.9,735.0,279.0],"top":[228,228,228,229,231,232,232,231,229,228,226,224,222,219,216,214,211,209,206,204,202,200,199,198,198,198,198,198,198,198,198,199,200,201,202,204,206,208,211,213,215,220,224,227,227,233,238,242,245,249,253,258,262,266,274],"bot":[308,308,308,307,305,307,309,311,313,315,317,319,321,322,323,324,325,326,328,329,332,334,336,339,341,343,344,346,348,350,352,352,351,351,351,350,349,348,346,344,342,339,336,335,332,331,328,326,322,317,312,306,301,295,285],"tail":[146,117,141,122,147,128,165,134,175,153,174,169,169,180,148,193,137,193,132,198,136,202,146,206,153,216,155,222,153,249,138,265,127,253,113,254,94,267,76,273,72,277,72,280,78,285,83,285,96,290,117,303,125,303,129,301,138,289,143,292,155,306,160,316,160,326,156,340,151,349,135,361,140,366,159,366,173,373,179,383,179,395,175,404,165,416,150,421,143,428,147,432,153,432,175,427,232,402,260,380,308,321,324,309,335,308,335,229,326,227,310,218,291,200,273,178,247,152,239,147,182,123],"dors":[402.8,219.8,685.8,243.8],"anal":[345.1,307.9,529.7,348.6],"pelv":[590.2,349.1],"gill":[607.8,291.1],"pec":[581.3,306.4],"fan":1.1,"box":[75,69,736,490],"my":1,"crest":698},"dusk":{"n":39,"paw":"#f0b48c","grow":1,"eye":[683.4,274.4,14.2],"jaw":[709.3,292.9,735.0,279.0],"top":[220,220,220,220,222,222,222,220,218,217,215,214,212,210,208,206,205,203,201,199,198,196,196,194,193,193,193,193,192,193,194,194,196,197,198,200,202,204,206,209,212,215,219,223,227,231,235,238,243,249,253,257,261,264,270],"bot":[309,309,309,309,311,312,313,315,316,318,319,321,322,324,326,328,330,331,333,334,336,337,338,339,341,342,344,345,346,348,348,349,349,349,349,349,349,348,347,345,343,340,338,337,334,331,329,326,323,319,315,310,304,298,289],"tail":[216,114,211,118,195,116,183,128,165,132,155,143,145,149,137,157,132,176,116,189,113,196,112,207,114,220,102,232,99,239,102,246,99,260,104,272,100,284,98,308,102,320,108,326,112,340,112,352,115,359,126,370,132,372,143,385,149,405,161,416,173,418,177,426,184,433,190,435,200,433,207,439,221,442,231,437,246,433,265,419,279,405,282,406,293,387,319,330,333,313,335,314,335,219,328,219,318,215,306,203,293,185,284,167,264,142,233,120],"dors":[385.3,214.3,483.8,194.5],"anal":[342.5,312.3,531.0,347.0],"pelv":[598.6,347.8],"gill":[625.6,289.2],"pec":[600.3,303.5],"fan":1.3,"box":[102,59,736,507],"my":1},"moon":{"n":40,"paw":"#8d9cc0","grow":1,"eye":[672.9,270.3,19.1],"jaw":[704.1,290.6,735.0,279.0],"top":[220,220,220,220,222,222,222,222,221,220,218,217,216,214,212,209,207,205,202,200,197,196,194,192,191,190,190,190,191,191,191,191,192,193,194,196,198,200,203,205,208,211,214,218,222,227,232,237,241,244,249,255,260,263,272],"bot":[310,310,310,312,313,312,314,316,317,319,320,322,324,326,327,329,330,332,333,335,337,339,341,342,344,346,348,350,351,353,354,354,354,353,352,352,351,350,349,348,347,344,341,340,340,334,331,328,325,322,316,310,304,298,287],"tail":[144,76,137,82,134,90,117,93,106,104,96,108,86,117,73,142,73,159,70,168,52,184,37,201,40,214,27,228,37,238,31,247,31,251,45,269,45,278,32,312,32,320,43,342,41,365,45,374,54,384,65,387,70,391,73,400,73,419,89,434,100,437,105,442,105,452,110,459,110,465,117,472,128,478,144,478,162,493,174,495,200,485,240,457,252,445,272,417,282,396,294,362,304,342,316,327,331,315,335,315,335,220,324,218,301,202,293,194,252,137,223,108,184,86,168,80],"dors":[398.2,215.7,490.7,191.7],"anal":[340.8,312.3,534.8,352.7],"pelv":[597.5,349.9],"gill":[610.0,286.5],"pec":[582.4,302.0],"fan":1.19,"box":[31,52,736,556],"my":1}});
// 물길 끝 섬의 조가비. 마지막 빈칸(41번)에 넣었다. 다음 아이부터는 새 장이 있어야 한다
Object.assign(SUIT, {"shell":{"n":41,"paw":"#f0cdaa","grow":1,"eye":[685.4,274.7,15.5],"jaw":[708.2,301.8,735.0,279.0],"top":[220,220,220,220,223,224,224,222,219,216,216,215,213,210,208,205,203,201,200,198,197,196,193,190,187,184,182,182,182,182,183,184,184,186,187,189,191,193,196,199,202,206,210,214,218,222,226,232,238,243,248,253,259,264,271],"bot":[308,308,308,307,304,305,308,310,312,314,316,318,321,323,325,327,329,330,332,334,337,340,342,344,346,347,349,351,354,357,356,357,358,358,358,357,357,356,355,354,353,351,349,346,343,341,339,337,333,328,324,319,314,306,294],"tail":[216,107,210,107,200,112,192,112,188,110,176,112,161,126,150,128,141,133,132,142,128,155,123,160,117,162,104,177,102,182,101,199,90,211,85,224,89,250,82,265,83,281,93,298,90,312,92,324,95,330,107,342,108,357,111,364,123,376,135,381,138,393,148,403,154,406,170,407,179,418,186,421,192,421,203,417,220,420,228,417,235,410,251,403,273,378,291,345,304,326,323,310,335,307,335,221,325,218,311,205,299,188,276,147,263,132,252,123,246,120,237,120,224,110],"dors":[394.4,213.2,501.4,184.2],"anal":[348.7,308.6,527.0,353.1],"pelv":[593.2,353.5],"gill":[610.1,294.5],"pec":[585.0,308.7],"fan":1.16,"box":[86,78,739,481],"my":1}});
// 그림 모음. 여섯 종씩 한 장
const suitSheet = id => (SUIT[id].my ? 'm' : '') + (SUIT[id].n / 6 | 0), suitArt = (id, key) => PaintedBetta.wild && PaintedBetta.wild[key] && PaintedBetta.wild[key][suitSheet(id)];
function bakeSuit(id, img) {
  const q = SUIT[id], W = 843, H = 560, n = W * H, w = W, h = H, c = document.createElement('canvas'), N = 47; c.width = w; c.height = h;
  let g = c.getContext('2d', { willReadFrequently: true }); const cell = q.n % 6; g.drawImage(img, cell % 2 * w, (cell >> 1) * h, w, h, 0, 0, w, h); const eye = new Uint8Array(g.getImageData(w - N, 0, N, N).data); g.clearRect(w - N, 0, N, N); const src = g.getImageData(0, 0, w, h).data;
  const coat = new Uint8Array(n * 4), out = new Uint8Array(n * 4), dist = new Float32Array(n);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, i = o, a = src[i + 3] / 255; for (let k = 0; k < 3; k++) coat[o + k] = src[i + k] * a; coat[o + 3] = src[i + 3]; dist[o >> 2] = a > .5 ? 1e4 : 0; }
  reach2(dist, W, H);
  const draw = (f, soft) => { g.clearRect(0, 0, W, H); g.filter = !soft ? 'none' : `blur(${soft}px)`; g.fillStyle = '#fff'; g.beginPath(); f(); g.closePath(); g.fill(); g.filter = 'none'; return g.getImageData(0, 0, W, H).data; }, line = (L, d) => L.map((y, i) => [300 + i * 8, y + d]);
  c.width = W; c.height = H; g = c.getContext('2d', { willReadFrequently: true });
  const to = L => L.forEach(p => g.lineTo(p[0], p[1])), body = draw(() => { to([[q.root || 312, q.top[0] - 1]]); to(line(q.top, -.5).slice(1)); to([[737, 279]]); to(line(q.bot, .5).slice(1).reverse()); to([[q.root || 312, q.bot[0] + 1]]); }, 1.2);
  const zone = new Uint8Array(n * 4), T = draw(() => { for (let i = 0; i < q.tail.length; i += 2) g.lineTo(q.tail[i], q.tail[i + 1]); }, 1); const up = draw(() => { to([[-9, -9], [-9, q.top[0] + 7]]); to(line(q.top, 7)); to([[760, 279], [760, -9]]); }, 1), dn = draw(() => { to([[-9, H + 9], [-9, q.bot[0] - 7]]); to(line(q.bot, -7)); to([[760, 279], [760, H + 9]]); }, 1);
  for (let i = 0; i < n; i++) { const o = i * 4, t = T[o + 3] / 255; zone[o] = T[o + 3]; zone[o + 1] = up[o + 3] * (1 - t); zone[o + 2] = dn[o + 3] * (1 - t); zone[o + 3] = coat[o + 3] ? 255 : 0; out[o] = 255 - body[o + 3]; out[o + 1] = 127; out[o + 2] = Math.min(255, dist[i]); out[o + 3] = coat[o + 3]; }
  return { W, H, out, coat, zone, eye, eyeN: N };
}
// 옆모습 그림을 두께 있는 몸에 입힌다. 기둥(col)마다 바라보는 각이 달라서 머리부터 휘어 돈다.
const FAR = 7000;                                                      // 원근. 작을수록 다가온 머리가 커진다. 돌 때 머리가 부풀어 보여 약하게 둔다
const BOX = { x: -300, y: -150, w: 1120, h: 850 }, NX = 100, NY = 64, MID = 500;
const TAIL_X = -220, FIN_X = 60;   // 꼬리와 등, 뒷지느러미가 닿는 가장 뒤. 재 보니 -57과 206이라 여유를 두었다. 이보다 뒤는 그리지 않는다
const VS3 = `#version 300 es
in vec4 v0; in float side; in vec2 ab0; uniform vec4 col[${NX + 1}]; uniform vec2 view, pos, fbox; uniform float wide, scale, tilt, nose, gape, belly, eggs, plump, thin;   // eggs: 난소. 밥 먹은 배와 달리 항문 뒤쪽이 부푼다. thin: 야생 베타의 날씬한 몸
 uniform vec3 hems; uniform float crest; uniform vec2 form; uniform vec3 back; uniform vec4 jaw; uniform float girl; uniform float layer; uniform vec4 silk, bend[${NX / 2 + 1}], lay[3];   // layer: 1 꼬리, 2 나머지. silk: 박자, 천의 결 세기, 그늘 세기. bend: 기둥마다 [높이, 기운 각] 둘씩. lay: 지느러미살이 옆으로 휜 정도
uniform vec4 trail[3], hang[3], ply; uniform vec2 reachy; float outer=0., last=0.;                      // 위의 FS와 같은 물결을 입체에도 준다. 비스듬히 볼 때 끝자락이 접혔다 펴진다
uniform float curl[21];   // 돌 때 살 일곱(등 셋, 뒷지느러미 셋, 배지느러미)이 1/3, 2/3, 끝에서 옆으로 기운 각
vec3 lean(int i){ return vec3(curl[i*3],curl[i*3+1],curl[i*3+2]); }
vec3 leans(int o,float t){ t=clamp(t,0.,1.)*2.; float f=smoothstep(0.,1.,t<1.?t:t-1.); return t<1.?mix(lean(o),lean(o+1),f):mix(lean(o+1),lean(o+2),f); }
float low=0.;   // 말려서 낮아진 높이. 그림을 읽을 때는 빼서 무늬가 살에 붙어 있게 한다
float layN(int i){ return lay[i>>2][i&3]+trail[i>>2][i&3]*outer+hang[i>>2][i&3]*last; }
vec2 bow(int o,int n,float t){ t=clamp(t,0.,1.)*float(n-1); int i=min(int(t),n-2); float f=t-float(i), a=layN(o+i), b=layN(o+i+1); return vec2(mix(a,b,f*f*(3.-2.*f)),(b-a)*6.*f*(1.-f)); }   // [휨, 옆 살과의 차이]
// 수면에 닿은 지느러미. roof: [수면의 높이, 꼬리살 길이, 등지느러미살 길이, 켜짐], knot: 꼬리 뿌리의 자리와 꼬리가 뻗은 각
uniform vec4 roof, knot;
// 뿌리 K에서 뻗은 살을 수면 아래에 담는다. 선 살일수록 조금 눕고(부채가 오므라들듯), 그래도 수면을 넘는 자락은 둥글게 꺾여 앞으로 늘어진다. w에 꺾인 정도(0~1)를 돌려준다
const float LAP=.78;   // 꺾여 늘어진 자락이 보이는 길이
vec4 under(vec3 p,vec3 K,float th,float len){
  vec3 bk=vec3(-cos(th),0.,-sin(th)), d=p-K, own=vec3(d.x,0.,d.z); if(layer<1.5) bk=normalize(mix(bk,own/max(1.,length(own)),smoothstep(10.,60.,dot(own,bk)))); float b=dot(d,bk), up=-d.y; if(up<=0.) return vec4(p,0.);
  float q=max(16.,K.y-roof.x-7.)/len, E=(q<1.?asin(q):1.5708+(q-1.)*9.)/.72+1.1, e=atan(up,b), on=1.-smoothstep(2.5,2.9,e), f=e/E, e1=e/pow(1.+f*f*f,.3333), a=1.-e1/e, k=min(.85,1.4*a); on*=smoothstep(.004,.02,k); k=max(k,.004);
  float r=length(vec2(b,up)), m=len/(e1*k), e2=e1*(1.-k*min(1.,r/len)), over=clamp(r-len,0.,len*.35);
  p=mix(p,K+(d-bk*b-vec3(0.,d.y,0.))+bk*(m*(sin(e1)-sin(e2))+over*cos(e2))-vec3(0.,m*(cos(e2)-cos(e1))+over*sin(e2),0.),on);
  float w=roof.x+7.+5.*sin(e*8.+b*.02), u=w-p.y, h=max(u,0.); p.y=w+.5*(LAP-1.)*u+.5*(LAP+1.)*sqrt(u*u+36.)-3.; h=45.*(1.-exp(-h/45.)); p+=bk*h*.5+vec3(-sin(th),0.,cos(th))*clamp(cos(th)*4.,-1.,1.)*h*.3; return vec4(p,smoothstep(-4.,16.,u)*(1.+.25*smoothstep(10.,90.,u)));
}
out float fold; out vec2 uv, fuv; out float sd, lit, fw, turn, fringe, near; out vec2 over;
float swell(float x){ return belly*26.*smoothstep(415.,520.,x)*smoothstep(655.,560.,x)+eggs*smoothstep(375.,460.,x)*smoothstep(572.,505.,x); }
float ridge(vec2 p){ float t=clamp((p.x-320.)/395.,0.,1.); return (R2*back.z*(.5-.5*cos(6.2832*clamp((p.x-495.)/130.,0.,1.)))-(.5-.5*cos(6.2832*t))*(back.x*R0+back.y*R1*3.2*(2.*t-1.)))*(1.-smoothstep(225.,275.,p.y)); }
float mold(vec2 p){ return (MOUTHY-p.y)*form.x*(form.x>0.?M0:M1)*smoothstep(640.,735.,p.x)-form.y*(form.y>0.?M2*smoothstep(585.,668.,p.x)*(1.-smoothstep(690.,735.,p.x)):M3*smoothstep(618.,672.,p.x)*(1.-smoothstep(684.,728.,p.x)))*clamp((272.-p.y)/30.,0.,1.); }
void main(){
  float drop=gape*.8*clamp(v0.x-jaw.x+12.,0.,34.), fall=drop*clamp((v0.y-ab0.x)/(ab0.y-ab0.x)*2.-1.,0.,1.);   // 벌린 턱만큼 입체도 내린다
  fall-=girl*6.5*smoothstep(190.,300.,v0.x)*smoothstep(500.,380.,v0.x)*clamp((v0.y-265.)/42.,-1.,1.);
  float sw=swell(v0.x); fall+=sw*clamp((v0.y-275.)/75.,0.,1.); drop+=sw;
  vec4 v=vec4(v0.x,v0.y+fall,v0.zw); vec2 ab=vec2(ab0.x,ab0.y+drop);
  vec4 c=col[int(v.z+.5)]; float s=sign(side), th=c.z, dep=v.w*s*(1.+sw*.007*smoothstep(250.,320.,v0.y)), hy=max(0.,abs(v.y-275.)-60.)/170.; float hp=(plump-thin)*smoothstep(310.,480.,v0.x)*smoothstep(730.,560.,v0.x), z=dep*(1.+.16*hp)*(1.-WIDE*form.x*smoothstep(560.,680.,v0.x))+(v.w>0.?0.:c.w*46.*hy*hy);   // hp: 숏바디의 통통한 몸통
  // 지느러미는 물결이 뒤로 흘러가는 얇은 천이다. 볼록한 데와 오목한 데의 밝기가 조금 다르다
  float off=v.w>0.||abs(side)>1.5?0.:hy*step(v0.x,640.), run=smoothstep(330.,60.,v0.x), sway=silk.x*2.3+v0.x*mix(.034,.024,run)+abs(v.y-275.)*.012*(v.y<275.?1.:-1.)+layer*1.9, wf=layer<1.5?run*.9*step(v0.x,330.)*step(v.w,.001):min(1.,off*1.8);
  z+=silk.y*sin(sway)*7.*wf; fold=silk.z*silk.y*cos(sway+.6)*wf*.6;
  if(silk.y>0.&&abs(side)<1.5){ float o=layer<1.5?run:smoothstep(10.,120.,max(hems.x-v.y,v.y-hems.y)), z1=layer<1.5?reachy.x:reachy.y; outer=z1*smoothstep(0.,.7,o); last=z1*smoothstep(.5,1.,o); vec2 T=layer>1.5?vec2(0.):bow(0,5,(v.y-120.)/300.)*run*run, U=layer<1.5?vec2(0.):v.y<hems.x?bow(5,3,(500.-v0.x)/190.):v.y>hems.y?mix(bow(8,3,(541.-v0.x)/210.),vec2(layN(11),0.),smoothstep(530.,560.,v0.x)):vec2(0.);
    float rise=max(hems.x-v.y,v.y-hems.y); vec2 q=T+U*smoothstep(0.,120.,rise);
    if(layer>1.5&&rise>0.){ bool top=v.y<hems.x; vec3 A=top?leans(0,(500.-v0.x)/190.):mix(leans(3,(541.-v0.x)/210.),lean(6),smoothstep(530.,560.,v0.x));
      float d=rise/6., up=0., part=top?47.:54.; for(int i=0;i<6;i++){ float t=(float(i)+.5)*d/part; float a=t<1.?A.x*t:t<2.?mix(A.x,A.y,t-1.):mix(A.y,A.z,min(1.,t-2.)); q.x+=sin(a)*d; up+=cos(a)*d; }
      low=(top?1.:-1.)*(rise-up); v.y+=low; }   // 살을 따라 조금씩 기울며 쌓아 올린다. 그래서 길이는 그대로인 채 둥글게 말린다
    z+=q.x;   // 옆으로 누운 만큼 낮아져서 살의 길이가 늘어나지 않는다
    fold+=silk.z*clamp(q.y/(26.+abs(q.x)*.5),-.8,.8);
    if(layer<1.5){ if(ply.y>0.&&v0.x<330.&&v.w<.001){ vec2 c=v.xy-vec2(322.,264.); float r=length(c), a=atan(c.y,-c.x), e=min(1.35,pow(r/215.,1.6))*ply.y, s=a*5.5+ply.x*.8+r*.006, t=r*.027-ply.x+a*2.3; z+=e*(17.*sin(s)+15.*sin(t)); fold+=silk.z*e*(.55*cos(s)+.40*cos(t)); } }
    else if(ply.z>0.&&off>0.){ float s=v.y<275.?v.x*.036+ply.x*.9:v.x*.034-ply.x*.8+2., e=ply.z*min(1.2,hy)*step(v0.x,520.); z+=e*14.*sin(s); fold+=silk.z*e*.5*cos(s); } }   // 이웃한 살이 다르게 휘면 그 사이의 막에 결이 진다
  int ci=int(v.z+.5); vec2 bn=(ci&1)==0?bend[ci>>1].xy:bend[ci>>1].zw;
  vec3 p=vec3(c.x-sin(th)*z, v.y-275.+hp*PLUMP*clamp((v.y-275.)/75.,-1.,1.)+mold(v.xy)+ridge(v.xy), c.y+cos(th)*z);
  { float y=p.y; p.x-=y*sin(bn.y); p.y=y*cos(bn.y)+bn.x; }                      // 척추가 위아래로 휜 만큼 그 자리의 몸과 지느러미도 함께 기운다
  mat2 lie=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt)); p.xy=lie*p.xy;
  if(roof.w>0.&&(layer<1.5||(v.w<=0.&&abs(side)<1.5&&v0.y<ab0.x&&v0.x<535.))){ vec3 K=knot.xyz; float t0=knot.w, e=atan(knot.y-p.y,abs(p.x-knot.x)+20.);
    if(layer>1.5){ t0=th; float y=ab.x-275., back=max(.3*(ab0.x-v0.y),330.-v0.x); K=vec3(lie*vec2(c.x-y*sin(bn.y),y*cos(bn.y)+bn.x),c.y)+vec3(cos(th),0.,sin(th))*back; e=v0.x*.012; }
    vec4 n=under(p,K,t0,layer<1.5?roof.y:roof.z); p=n.xyz; fold+=silk.z*n.w*(.7*sin(e*15.)-1.5); }   // 꺾여 늘어진 자락은 뒷면이라 조금 어둡고 주름이 진다
  float k=scale*(1.+p.z/${FAR}.); vec2 r=p.xy*k+pos;
  gl_Position=vec4(r.x/view.x*2.-1., 1.-r.y/view.y*2., -p.z/1400., 1.);
  turn=smoothstep(.12,.5,sin(th)); sd=side; lit=mix(mix(.8,1.,abs(cos(th))),1.,smoothstep(560.,640.,v0.x));
  // 그림에 있던 외곽선은 옆에서 볼 때만 윤곽이라 쓰지 않고 그 선 안쪽의 색을 쓴다. 옆모습부터 정면까지 몸을 조금 부풀린 뒷면(hull)이 같은 선을 둘러 준다
  vec2 w=vec2(v.x,v.y-low); float on=step(1.5,abs(side))*smoothstep(470.,520.,v.x), open=min(1.,gape*5.)*smoothstep(.8,.1,turn), lips=open*smoothstep(jaw.x-46.,jaw.x+10.,v0.x); on*=1.-lips;   // lips: 옆에서 입을 벌리면 입술은 그림 그대로 둔다
  float r1=min(14.,(ab.y-ab.x)*.16); w.y+=on*.5*r1*(smoothstep(ab.x+r1,ab.x,v.y)-smoothstep(ab.y-r1,ab.y,v.y)); w.x-=on*4.*smoothstep(nose-10.,nose,v.x);
  uv=vec2((w.x-(${BOX.x}.))/${BOX.w}., 1.-(w.y-(${BOX.y}.))/${BOX.h}.);
  near=cos(th);
  over=vec2(max(max(ab0.x-v0.y,v0.y-ab0.y),v0.x-nose),open*(9.*clamp((v0.x-jaw.x+84.)/84.,0.,1.)+60.*smoothstep(jaw.x-14.,jaw.x+16.,v0.x)));                   // 몸 밖으로 나온 거리, 입술 둘레에서 그림을 보여 줄 거리
  fringe=abs(side)<1.5&&(v.x>hems.z||(v.x>max(505.+wide*27.,crest)&&v.y<275.))?1.:0.;
  // 앞얼굴은 코끝과 이마, 턱의 가운데 띠에만 쓴다. 띠의 자리는 몸 위에 붙어 있어서 돌아도 그림이 바뀌지 않는다
  fuv=vec2(dep/${FACE.w}.+.5, 1.-(v.y-fbox.x)/fbox.y); fw=smoothstep(mix(27.,18.,smoothstep(670.,712.,v.x)),mix(11.,10.,smoothstep(670.,712.,v.x)),abs(dep))*smoothstep(548.,590.,v.x)*smoothstep(.04,.34,sin(th));
  fw*=1.-min(1.,gape*6.)*smoothstep(665.,700.,v.x);                 // 옆에서 턱을 벌린 동안 코끝은 옆 그림만 쓴다
}`.replace(/PLUMP/g, PLUMP.toFixed(1)).replace(/\bR([012])\b/g, (_, i) => RIDGE[i].toFixed(1)).replace(/MOUTHY/g, MOUTH.toFixed(1)).replace(/WIDE/g, WIDE.toFixed(2)).replace(/\bM(\d)\b/g, (_, i) => MOLD[i].toFixed(3));
const FS3 = `#version 300 es
precision highp float; uniform float crop; in float fold; in vec2 uv, fuv; in float sd, lit, fw, turn, fringe, near; in vec2 over; out vec4 o; uniform sampler2D skinR, skinL, face; uniform float gape, open, lipY, dark, vivid, ember; uniform vec3 lip; uniform vec2 ill; uniform vec2 fbox; uniform vec4 gleam; uniform float gleamY;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
// 앞모습의 입. 다문 입술 선이 동그랗게 벌어진다

// 다문 입. 선으로 긋지 않고, 살짝 벌어진 작은 틈으로 안쪽이 보이게 한다(사용자가 키운 베타 사진 기준)
const float UP=6.;   // 정면 입을 옆모습의 입 끝 높이로 올린다
vec4 calm(vec2 fuv){
  vec2 p=vec2((fuv.x-.5)*FACE_W,(1.-fuv.y)*fbox.y+fbox.x-(lipY-UP)); vec4 c=textureLod(face,fuv,0.);
  float t=abs(p.x)/13., y=p.y-3.*t*t, ink=smoothstep(1.,.45,t)*smoothstep(2.1,.5,abs(y));
  c.rgb*=1.+.035*smoothstep(1.,.3,length(vec2(p.x/19.,(p.y-1.)/7.)))-.06*smoothstep(1.,0.,abs(y-4.)/3.)*smoothstep(1.,.4,t);   // 아랫입술 밑의 옅은 그늘
  c.rgb*=mix(vec3(1.),vec3(.60,.54,.54),ink*.85*(1.-min(1.,open*6.))); return c;
}
// 앞에서 벌린 입. 둘레의 얼굴은 건드리지 않고 다문 입 자리에 틈만 그린다. 살짝 벌리면 작은 분홍 틈, 크게 벌리면 안쪽이 어둡다
vec4 mouth(vec4 c,vec2 fuv){
  vec2 p=vec2((fuv.x-.5)*FACE_W,(1.-fuv.y)*fbox.y+fbox.x-(lipY-UP)); float s0=min(1.,open*6.), wide=smoothstep(.2,.55,open), hw=mix(10.,13.5,s0);
  float up=max(4.4*s0,6.*open), dn=max(3.*s0,18.5*open), q=p.x*p.x/(hw*hw); p.y-=mix(2.8,4.,wide)*min(1.4,q);
  float e=sqrt(max(0.,1.-q)), d=p.y<0.?-p.y/(up*e+.01):p.y/(dn*e+.01), l=length(p/vec2(hw+4.5,(p.y<0.?up:dn)+4.5)), k=clamp((p.y+up)/(up+dn),0.,1.);
  vec4 deep=vec4(mix(vec3(.25,.10,.13),vec3(.62,.30,.32),smoothstep(.45,1.,k)),1.), soft=c; soft.rgb*=mix(vec3(.62,.45,.41),vec3(.80,.62,.57),k);
  c.rgb*=1.-.13*s0*smoothstep(1.,.72,l);                                                        // 입술 두께
  float in1=q<1.?smoothstep(1.18,.82,d):0.; return mix(c,mix(soft,deep,wide),in1*s0);
}
void main(){
  if(fringe>.01&&over.x>over.y) discard;                                          // 머리 밖에 그려진 옆모습 테두리. 윤곽선이 그 자리에 있다
  vec2 at=vec2(uv.x*crop,uv.y); vec4 c=(sd>0.?textureLod(skinR,at,0.):textureLod(skinL,at,0.)); if(crop>1.&&c.a<.004) discard;   // crop: 꼬리 그림은 폭이 좁아 그만큼 늘려 읽는다
  float w=abs(sd)>1.98?fw:0.;
  bool snout=abs(sd)>1.98&&uv.x*${BOX.w}.+${BOX.x}.>640.;                    // 몸통에도 두께가 얇은 곳이 있어서 주둥이에만 그린다
  if(snout){                                       // 입꼬리 주름. 자리는 그대로이고 앞을 볼수록 옅어지기만 한다
    float ax=abs((fuv.x-.5)*FACE_W), my=(1.-fuv.y)*fbox.y+fbox.x-lipY, e=lip.x, m=smoothstep(e*.30,e*.60,ax)*smoothstep(e*1.75,e*1.35,ax)*smoothstep(-22.,-13.,my)*smoothstep(lip.y+19.,lip.y+10.,my);
    w=max(w,m*.72*smoothstep(8.,86.,degrees(acos(min(1.,abs(near)))))*(1.-min(1.,gape*7.))); }
  
  if(w>0.){ vec4 f=calm(fuv); vec2 z=fuv*vec2(FACE_W,fbox.y);
    if(ill.y>0.) f.rgb=mix(f.rgb,vec3(.93,.76,.36),ill.y*.5*smoothstep(.6,.8,h(floor(z/2.2))));
    if(ill.x>0.){ vec2 q=z/21., i=floor(q), o=vec2(h(i+.7),h(i+5.3)), e=abs(fract(q)-.2-.6*o)*21.; float d=smoothstep(3.1,1.7,length(e)); f.rgb=mix(f.rgb,vec3(.98,.97,.94),step(1.-ill.x*.62,h(i+11.1))*d*.92); }
    c=mix(c,f,w); }
  if(open>.004&&snout&&abs(fuv.x-.5)*FACE_W<20.) c=mouth(c,fuv);
  if(c.a<.004) discard;
  o=vec4(c.rgb*mix(lit,1.,w),c.a); if(fold!=0.&&w<=0.){ float q=fold; o.rgb=min(o.rgb*(1.+q*(q>0.?.13:.17)),vec3(c.a)); } if(dark>0.) o.rgb=mix(o.rgb,vec3(dot(o.rgb,vec3(.3,.6,.1))),dark*.25)*(1.-dark*.3);
  if(gleam.w>0.){ vec2 p=vec2(uv.x*${BOX.w}.+${BOX.x}.,(1.-uv.y)*${BOX.h}.+${BOX.y}.); float y=(p.y-gleamY+.05*(p.x-500.))/gleam.w, m=smoothstep(345.,395.,p.x)*smoothstep(690.,630.,p.x)*exp(-y*y), l=dot(c.rgb,vec3(.3,.6,.1));
    o.rgb=min(o.rgb+gleam.rgb*m*l*(1.-w)*(1.-dark),vec3(c.a)); }
  if(ember>0.){ float m=smoothstep(.10,.42,o.g-o.b); vec3 rest=vec3(.05,.21,.15)*(.45+.75*dot(o.rgb,vec3(.3,.6,.1)))*o.a; o.rgb=min(mix(mix(o.rgb,rest,m),o.rgb*(1.+.08*m)+vec3(.04,.06,.01)*m,ember),vec3(o.a)); }   // 반딧불: 연둣빛 자리만 천천히 어두워졌다 밝아진다
  if(vivid>0.) o.rgb=clamp(mix(vec3(dot(o.rgb,vec3(.3,.6,.1))),o.rgb,1.+.32*vivid)*(1.-.07*vivid),0.,o.a);
}`.replace(/FACE_W/g, FACE.w + '.');
// 눈과 가슴지느러미. 몸에 붙은 작은 입체라서 어느 쪽에서 봐도 같은 그림이다
const VSP = `#version 300 es
uniform vec3 at; uniform vec4 form; uniform vec2 view, pos; uniform float scale, tilt, yaw, side, bias, swing, flex, brim; uniform vec4 drape; out vec2 k; out float nz;   // drape: 덤보의 천 물결 [크기, 박자, 끝이 처지는 각, 끝이 밀리는 정도]
void main(){                                                       // form: 가로 반, 세로 반, 볼록함, 가로로 민 거리
  int i=gl_VertexID/6, j=gl_VertexID%6; vec2 g=(vec2(i%8,i/8)+vec2(j==1||j==2||j==4?1:0,j==2||j==4||j==5?1:0))/8.; k=g*2.-1.;
  float b=form.z*(1.-min(1.,dot(k,k)))*side, u=k.x*form.x+form.w, v=k.y*form.y; vec3 n=normalize(vec3(2.*form.z*k/form.xy,1.));
  float far=u/(form.x*2.); b+=side*flex*far*far*form.x*(1.+.35*k.y); float turn=swing, dim=1.;
  if(drape.x>0.){ float f=max(0.,-far)*(1.-.35*k.y*k.y), g=f*sqrt(f), s=f*4.2-drape.y+k.y*1.3, w=k.y*3.4+drape.y*1.15-f*1.6; b+=side*form.x*(drape.w*f*f*f+drape.x*g*(.30*sin(s)+.17*sin(w)+.10)); u*=1.+drape.x*.10*f*sin(k.y*4.6+drape.y*.9); v*=1.+drape.x*.07*f*sin(s*.8+1.); turn+=f*f*drape.z+drape.x*g*.16*sin(s-.9); dim=1.-drape.x*f*(.34+.34*cos(s)+.22*cos(w)); }
  vec2 t=vec2(cos(turn)*u-sin(turn)*v,sin(turn)*u+cos(turn)*v);   // 뿌리를 축으로 젓고, 끝은 물에 밀려 휜다
  vec3 p=at+vec3(cos(yaw)*t.x-sin(yaw)*b,t.y,sin(yaw)*t.x+cos(yaw)*b); nz=(side*cos(yaw)*n.z+sin(yaw)*n.x)*dim;
  float m=scale*(1.+p.z/${FAR}.); vec2 q=p.xy*m, r=vec2(q.x*cos(tilt)-q.y*sin(tilt), q.x*sin(tilt)+q.y*cos(tilt))+pos;
  { float M=24.*scale, h=brim+M-r.y; if(brim>-9e3&&h>0.) r.y=brim+M*exp(-h/M); }   // 치켜든 덤보 귀의 끝도 수면 밑에서 숙는다
  gl_Position=vec4(r.x/view.x*2.-1., 1.-r.y/view.y*2., -(p.z+bias)/1400., 1.);
}`;
const FSP = `#version 300 es
precision highp float; in vec2 k; in float nz; out vec4 o; uniform sampler2D tex, mask; uniform vec4 src; uniform float eyeR, alpha, dark, ember; uniform int iris; uniform vec4 irisC; uniform vec3 beard, beard2; uniform vec3 beardK;
// 눈 무늬. 5 보통 눈: 눈동자 둘레가 호박색이다, 1 단추눈: 홍채까지 까맣다, 2 반지눈: 눈동자 둘레 홍채가 밝다, 3 얼룩눈: 까만 홍채에 밝은 조각(irisC)이 1~3개 놓인다. k는 눈 가운데가 0, 가장자리가 1
float irisR(float n){ return fract(sin(irisC.w*127.1+n*31.7)*4375.85); }
float irisP(float an,float d,float c,float wide,float r0,float r1,float w,float wob){   // 부채꼴 조각 하나
  float a=abs(mod(an-c+3.14159,6.28318)-3.14159)+wob, e=.07; return smoothstep(wide+e,wide-e,a)*smoothstep(r0-w,r0+w,d+wob*.4)*smoothstep(r1+w,r1-w,d); }
float speck(vec2 k,float d,float w){
  float an=atan(k.y,k.x), wob=.03*sin(an*5.+irisC.w*40.)+.02*sin(an*11.+irisC.w*23.), b=1.5708+(irisR(1.)-.5)*2.2, t=irisR(9.), z=irisR(2.);
  if(t<.36) return irisP(an,d,b,.55+.35*z,.46,.95,w,wob);                                              // 한 조각
  if(t<.60) return irisP(an,d,b-.5,1.35+.4*z,.46,.95,w,wob);                                           // 반쪽
  if(t<.80) return max(irisP(an,d,b+2.2,.5+.2*z,.46,.95,w,wob),irisP(an,d,b+.7,.16,.5,.72,w,wob));     // 조각과 점
  float m=0.; for(int i=0;i<3;i++){ float n=float(i); m=max(m,irisP(an,d,b+n*2.09+irisR(n+4.)*.5,.42+.42*irisR(n+7.),.42,.70,w,wob)); } return m;   // 끊긴 고리
}
vec3 irisOf(vec3 t,vec2 k){
  float l=dot(t,vec3(.3,.6,.1)), d=length(k), w=.05;
  // 그림으로 그린 야생 종의 눈에 홍채 색만 입힌다. 6 벨리카: 푸른 광택, 7 와세리: 붉은 홍채의 안팎에 노란 테
  if(iris>=6){ float r0=iris==7?.44:.50, z=smoothstep(r0-w,r0+w,d)*smoothstep(.97,.93-w,d)*(1.-.8*smoothstep(.86,.96,l)); vec3 q=irisC.rgb; if(iris==7) q=mix(q,vec3(.95,.80,.30),1.-smoothstep(.56-w,.56+w,d)*smoothstep(.84+w,.84-w,d)); return mix(t,q*(.55+.6*l),z*(iris==7?.86:.78)); }
  if(l>.62) return t;           // 반짝이는 점은 그대로 둔다
  vec3 dk=vec3(.055,.05,.065); if(iris==5) return mix(dk,mix(vec3(.66,.43,.15),irisC.rgb,.12)*(.84+.3*smoothstep(.95,.6,d)-.18*k.y),smoothstep(.64-w,.64+w,d)*smoothstep(.99,.93-w,d)); if(iris==1) return mix(dk,vec3(.15,.14,.17),smoothstep(.72,.98,d)*.8);
  if(iris==4) return mix(mix(vec3(.60,.03,.09),vec3(.90,.16,.20),smoothstep(.15,.55,d)),vec3(.97,.62,.62),smoothstep(.60-w,.60+w,d))*(.9+.14*smoothstep(.95,.4,d));   // 알비노: 핏빛이 비치는 붉은 눈
  float an=atan(k.y,k.x), in1=smoothstep(.60-w,.60+w,d)*smoothstep(.97,.90-w,d); vec3 c=irisC.rgb*(.80+.28*smoothstep(.95,.6,d)-.14*k.y);
  if(iris==3) return mix(dk,irisC.rgb*(.86+.18*smoothstep(.95,.5,d)),speck(k,d,w));
  return mix(dk,c,in1);
}
void main(){
  vec2 u=src.xy+k*src.zw; vec4 c, tc=texture(tex,u); float mc=texture(mask,u).r;
  if(eyeR<-.5){                                                    // -1 아가미 덮개(앞쪽 k.x=1이 붙은 자리), -2 그 뒤의 수염 막(턱 밑까지 둥글게 이어진다)
    vec2 q=eyeR<-1.5?vec2(.15-.85*k.x,k.y):vec2((1.-k.x)*.5,k.y); if(eyeR<-1.5&&q.y<0.) q.y*=1.5; if(q.x<0.) q.x/=.55; float r=length(q), an=atan(q.y,q.x), e=.03;
    if(eyeR<-1.5){ float ray=abs(fract(an*3.5)-.5)*2., rim=1.-.07*ray; float s=beardK.z, m=.5+.25*sin(an*2.3+s*6.3+r*2.)+.25*sin(an*5.1-r*7.+s*17.), t=1.-beardK.x;       // 둘째 색이 얼룩으로 섞인다
      vec3 b=mix(beard,beard2,beardK.x<=0.?0.:smoothstep(t-.07,t+.07,m));
      c=vec4(b*mix(beardK.y>.7?.86:.5,1.08,smoothstep(.3,1.,r))*(.84+.24*ray),1.)*smoothstep(rim+e,rim-e,r)*(1.-beardK.y*smoothstep(.45,.95,r)*(1.-.5*ray));  }
    else { c=vec4(tc.rgb/max(tc.a,.5),1.)*smoothstep(1.+e,1.-e,r)*smoothstep(0.,.22,q.x); c.rgb*=mix(1.02,.92,q.x)*(1.-.18*smoothstep(.6,1.,r)); }
    c*=alpha; if(c.a<.05) discard; o=c; return; }
  if(eyeR>0.){ float d=length(k), a=smoothstep(eyeR+.07,eyeR-.07,d); vec3 g=tc.rgb; if(iris>0) g=irisOf(g,k/eyeR); c=vec4(g,1.)*a; if(nz<0.) discard; }
  else { c=tc*smoothstep(.4,.8,mc)*alpha; c.rgb*=mix(.8,1.04,abs(nz)); if(eyeR==0.&&alpha<.6){ vec2 q=k-vec2(.95,-.1); float ray=abs(fract(atan(q.y,-q.x)*3.2)-.5)*2.; c*=mix(1.35,.16,smoothstep(.35,1.75,length(q)-.22*ray))*(.82+.3*ray); } }   // 보통 가슴지느러미는 뿌리만 진하고 끝으로 갈수록 몸이 비친다. 큰 덤보는 살이 부채꼴로 보인다. 가슴지느러미. 비스듬할수록 조금 어둡다
  if(c.a<.01) discard; o=c; if(ember>0.&&eyeR<=0.){ float m=smoothstep(.10,.42,o.g-o.b); o.rgb=mix(mix(o.rgb,vec3(.05,.21,.15)*o.a,m),o.rgb,ember); } if(eyeR<=0.) o.rgb=mix(o.rgb,vec3(dot(o.rgb,vec3(.3,.6,.1))),dark*.25)*(1.-dark*.3);
}`;
// 평소에 접는 정도: [꼬리 살 사이를 좁힘, 꼬리 처짐, 등과 배 지느러미 눕힘]. 힘없이 붙이지는 않는다(아픈 모습은 ill.clamp)
// 기준 그림에 맞춘 세 꼬리: [평상시에 살을 더 모음, 평상시에 짧게, 플레어링 때 길게, 플레어링 때 넓게, 플레어링 때 끝이 둥근 정도]
const MODEL = { plakat: [0, .02, .14, .14, .8], hmpk: [.18, .10, .06, 0, .35], half: [.12, 0, .1, 0, .35] };
const FOLD = { veil: [.24, .10, .5], plakat: [.36, .12, .6], delta: [.28, .14, .52], crown: [.26, .16, .52], half: [.36, .17, .55], sun: [.35, .17, .55], spade: [.28, .13, .52], rose: [.33, .16, .52], hmpk: [.38, .14, .6], comb: [.27, .14, .52], round: [.3, .13, .54] };
const NONE = new Float32Array(12);                               // 헤엄의 결을 안 받으면 휘지 않은 지느러미
const FLAT = new Float32Array(21);
const TURN = 1.05, LAG = .3;                                    // 도는 시간, 꼬리가 늦게 따라오는 시간

// 아가미 뒤 막(수염)의 색. 무늬 번호로 정하므로 같은 베타는 늘 같은 색이다. lk의 색은 발색(우윳빛, 짙은빛)이 이미 들어간 값이다
function gillColor(lk) {
  const d = [1, 2, 3].map(k => { const x = Math.sin((lk.pt.seed % 9973) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); });
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), lum = c => c[0] * .3 + c[1] * .6 + c[2] * .1;
  const byFin = lk.t.finc !== 'match' && d[0] < .6;                                        // 지느러미색이 따로 있으면 열에 여섯은 그 색을 따른다
  let main = byFin ? lk.finc : lk.pig, second = main, amount = 0;
  if (!byFin && d[1] < .5) {                                                               // 푸른 광택은 막까지 덮이기도 하고, 속의 붉은색이나 검은색이 드러나기도 한다
    if (lum(lk.pig) < .2 || lum(lk.pig) > .6) main = mix(main, lk.irid, lk.shine * .55); else { second = lk.irid; amount = lk.shine * .45; }
  }
  if (!byFin && lum(lk.pig) < .2 && d[1] >= .7) main = mix(lk.pig, [.55, .05, .09], .75);  // 검은 바탕에는 검붉은 막도 있다
  if (lk.pat === 7) { if (!byFin) main = [.42, .10, .09]; second = [.16, .09, .08]; amount = .3; if (lk.kin && !byFin) main = mix(main, [.09, .08, .08], lk.kin[0] * (1 - lk.kinSpot[2])); }   // 야생형은 검붉은 막
  else if (lk.pat === 5 || lk.pat === 6) { if (!byFin) main = lk.coat.slice(0, 3); second = main; amount = 0; }   // 사무라이는 까만 막, 단정은 흰 막
  else if (lk.pat > 0 && lk.pat !== 9 && lk.t.pat !== 'dragon') {                                               // 무늬 베타는 무늬색이 막에도 얼룩진다
    const c = [0, 4, 8].map(i => lk.coat.slice(i, i + 3)); if (!byFin) main = c[0];
    second = c[d[2] < .6 ? 1 : 2]; amount = .3 + .3 * d[1];
  } else if (lum(main) > .6 && d[2] < .25) { second = [.13, .11, .15]; amount = .38; }     // 밝은 베타 가운데 일부는 검은 얼룩
  const light = Math.max(0, lum(main) - .55), skin = c => mix(c, [.86, .42, .42], .5 * Math.max(0, lum(c) - .6)).map(x => .05 + x * .8);   // 밝은 막은 속살이 비쳐 분홍빛이 돈다
  if (lk.glass || lk.cello) return { main: mix(skin(main), [.95, .84, .83], lk.glass ? .5 : .35), second: mix(skin(second), [.82, .30, .32], .5), k: [Math.max(.3, amount), .8, d[2]] };   // 맑은 베타는 펼친 막도 셀로판처럼 비치고 뿌리에 핏빛이 돈다
  return { main: skin(main), second: skin(second), k: [amount, Math.min(.45, light), d[2]] };
}
const LIP = [16, 5];                                            // 앞모습 그림에서 입꼬리의 좌우 거리와 처진 정도
const PEC = [593 - 46, 60, 64];                                  // 가슴지느러미 그림의 왼쪽 끝, 위아래 절반, 넉넉히 더 굽는 폭(줄여 볼 때 옆 점이 섞인다)
const BAKED = {};                                               // 그림마다 한 번만 굽고 여러 베타가 나눠 쓴다
const PROGRAMS = () => ({ skin: ['#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(p,0.,1.); }', FS], bake: ['#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(p,0.,1.); }', FS.replace('precision highp float;', 'precision highp float;\n#define BAKE')], body: [VS3, FS3], part: [VSP, FSP] });
const sendProgram = (gl, vs, fs) => { const pr = gl.createProgram(), sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); return h; }); gl.linkProgram(pr); return { pr, sh, vs, fs }; };
class PaintedBetta {
  // 그림을 받는 동안 셰이더를 먼저 보내고, 다 된 것부터 하나씩 아주 작게 그려 둔다. 틈틈이 나눠 하고, 베타를 만들기 시작하면 남은 것은 만들 때 이어서 한다
  static ember(now) { return .08 + .92 * step01(-.8, .65, Math.cos((now - 100) * 1.25)); }   // 반딧불 베타의 빛(0~1). 5초에 한 번 천천히 잦아들었다 돌아온다
  static early(canvas, names) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl || canvas.early) return;
    const P = PROGRAMS(), L = canvas.early = names.map(n => sendProgram(gl, ...P[n])), wait = [...L], ext = gl.getExtension('KHR_parallel_shader_compile');
    const next = () => {
      if (canvas.early !== L || !wait.length || gl.isContextLost()) return; const i = ext ? wait.findIndex(p => gl.getProgramParameter(p.pr, ext.COMPLETION_STATUS_KHR)) : 0; if (i < 0) return void setTimeout(next, 30);
      const p = wait.splice(i, 1)[0], t = gl.createTexture(), f = gl.createFramebuffer(), v = gl.createVertexArray();
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 4, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(v); gl.viewport(0, 0, 4, 4);
      gl.useProgram(p.pr); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush();
      gl.useProgram(null); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(t); gl.deleteVertexArray(v); setTimeout(next, 30);
    }; setTimeout(next, 30);
  }
  // baker: 색 굽기를 맡아 줄 다른 PaintedBetta를 돌려주는 함수. 굽는 셰이더는 처음 쓸 때 오래 걸려 한 곳에서만 준비한다. 없으면 스스로 굽는다
  constructor(canvas, key, img, faceImg, baker) {
    const S = this.S = STYLES[key], gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) throw new Error('이 브라우저는 WebGL2를 지원하지 않아요');
    this.canvas = canvas; this.key = key; this.faceImg = faceImg; this.sty = key === 'wc' ? 0 : 2; this.look = FACES[key];
    const E = canvas.early || []; canvas.early = null;             // 먼저 보내 둔 셰이더
    const program = this.program = (vs, fs) => {
      const k = E.findIndex(e => e.vs === vs && e.fs === fs && gl.isProgram(e.pr)), { pr, sh } = k < 0 ? sendProgram(gl, vs, fs) : E.splice(k, 1)[0];
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(sh.map(h => gl.getShaderInfoLog(h)).filter(Boolean).join('\n') || gl.getProgramInfoLog(pr) || '그림 준비를 못 했어요');
      return { pr, u: new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(pr, k) }) };
    };
    this.skinPr = program('#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(p,0.,1.); }', FS);
    this.baker = baker || null; this.bakeUnits = {}; if (!baker) this.ownBake();
    this.bodyPr = program(VS3, FS3); this.partPr = program(VSP, FSP);
    const kept = BAKED[key] || (BAKED[key] = {}), b = this.b = kept.b || (kept.b = bake(img, S)), filt = gl.LINEAR;
    this.mesh();
    const A = this.faceArt = kept.face || (kept.face = bakeFace(faceImg, key, this, b)), fresh = !kept.deep, deep = kept.deep || (kept.deep = new Uint8Array(b.W * b.H));
    if (fresh) for (let y = 0; y < b.H; y++) for (let x = 301; x < this.nose; x++) deep[y * b.W + x] = Math.min(255, this.depth(x, y) * 4);

    gl.useProgram(this.skinPr.pr); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const texture = (unit, min, mag) => {
      const t = (this.tx ??= {})[unit] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
      for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
      return t;
    };
    const art = (name, unit, inner, fmt, w, h, data, smooth) => {
      texture(unit, smooth ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST, smooth ? gl.LINEAR : gl.NEAREST);
      if (data) gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, gl.UNSIGNED_BYTE, data);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
      if (smooth) gl.generateMipmap(gl.TEXTURE_2D);
      this.bakeUnits[name] = unit; for (const p of [this.skinPr, this.bakePr]) if (p) { gl.useProgram(p.pr); gl.uniform1i(p.u[name], unit); }
    };
    art('tex', 0, gl.RGBA8, gl.RGBA, b.W, b.H, b.out, true);
    art('ptex', 1, gl.R8, gl.RED, b.W, b.H, b.pal, true);
    art('raw', 2, 0, 0, 0, 0, null, true);
    // 굽는 데만 쓰는 그림 셋은 스스로 구울 때 올린다. 구운 색을 빌려 쓰는 화면(내 베타, 짝)은 그래픽 메모리를 그만큼 덜 쓴다
    this.bakeArt = () => { art('finTex', 13, gl.RGBA8, gl.RGBA, b.W, b.H, b.art, true); art('zt', 6, gl.R8, gl.RED, b.W, b.H, deep, true); art('ftex', 7, gl.RGBA8, gl.RGBA, A.w, A.h, A.out, true); }; if (this.bakePr) { this.bakeArt(); this.bakeArt = null; }
    art('zone', 12, gl.RG8, gl.RG, b.W, b.H, b.zone, true);
    art('eyeTex', 11, gl.RGBA8, gl.RGBA, b.eyeN, b.eyeN, b.eye, true);
    this.skins = [3, 4, 5].map(unit => ({ unit, t: texture(unit, filt, filt), w: 0, h: 0 }));   // 오른쪽 옆모습, 왼쪽 옆모습, 앞얼굴
    this.tails = [14, 15].map(unit => ({ unit, t: texture(unit, filt, filt), w: 0, h: 0 }));                          // 꼬리만 따로: 오른쪽, 왼쪽
    this.coats = [8, 9, 10].map(unit => ({ unit, t: texture(unit, gl.LINEAR_MIPMAP_LINEAR, filt), w: 0, h: 0 }));   // 구운 색: 오른쪽, 왼쪽, 덤보 지느러미
    this.fbo = gl.createFramebuffer(); this.col = new Float32Array((NX + 1) * 4); this.bend = new Float32Array((NX / 2 + 1) * 4);
    this.turn = { from: 0, to: 0, t0: -9 }; this.curl = 0;
  }
  // 야생 종의 옷으로 갈아입는다. 그림, 눈, 몸의 입체가 함께 바뀐다. id가 없으면 원래 베타. 옷은 네 벌까지만 들고 있는다
  wear(id) {
    id = id || ''; if (this.worn === id) return; const { gl, key } = this, keep = ['S', 'b', 'nose', 'depth', 'xs', 'vao', 'n', 'nTail', 'iBody', 'tailLow', 'flapTail', 'flapFin', 'faceArt', 'bufs'], pack = tx => Object.assign(Object.fromEntries(keep.map(k => [k, this[k]])), { tx });
    const kits = this.kits ??= new Map([['', pack(Object.fromEntries([0, 7, 8, 9, 11, 12].map(u => [u, this.tx[u]])))]]); let k = kits.get(id);
    if (!k) {
      const base = kits.get(''), all = BAKED[key].suits ??= new Map(), q = SUIT[id]; let a = all.get(id); if (!a) { if (all.size > 5) all.delete(all.keys().next().value); all.set(id, a = { b: bakeSuit(id, suitArt(id, key)) }); }
      this.S = { ...base.S, suit: q, eye: q.eye, jaw: q.jaw, top: q.top.map((y, i) => [300 + i * 8, y]), bot: q.bot.map((y, i) => [300 + i * 8, y]) }; this.b = a.b; this.mesh(); this.faceArt = a.face ??= bakeFace(this.faceImg, key, this, a.b);
      const smooth = true, tx = {}, make = (units, inner, fmt, w, h, data) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + units[0]); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, gl.UNSIGNED_BYTE, data); if (smooth) gl.generateMipmap(gl.TEXTURE_2D); for (const u of units) tx[u] = t; };
      const { W, H, eyeN: N } = a.b, A = this.faceArt; make([0], gl.RGBA8, gl.RGBA, W, H, a.b.out); make([7], gl.RGBA8, gl.RGBA, A.w, A.h, A.out); make([8, 9], gl.RGBA8, gl.RGBA, W, H, a.b.coat); make([11], gl.RGBA8, gl.RGBA, N, N, a.b.eye); make([12], gl.RGBA8, gl.RGBA, W, H, a.b.zone);
      kits.set(id, k = pack(tx)); if (kits.size > 5) { const [old, v] = [...kits][1]; if (old !== id) { new Set(Object.values(v.tx)).forEach(t => gl.deleteTexture(t)); v.bufs.forEach(x => gl.deleteBuffer(x)); gl.deleteVertexArray(v.vao); kits.delete(old); } }
    } else if (id) { kits.delete(id); kits.set(id, k); }
    for (const f of keep) this[f] = k[f]; for (const u in k.tx) { gl.activeTexture(gl.TEXTURE0 + +u); gl.bindTexture(gl.TEXTURE_2D, k.tx[u]); }
    this.worn = id; this.baked = this.took = null;
  }
  mesh() {
    const { gl, S, b: art } = this, top = S.top || S.solidTop, bot = S.bot || S.solidBot;
    const D = [], I = [], row = NY + 1, half = (NX + 1) * row, solid = (x, y) => art.out[(Math.round(y) * art.W + Math.round(x)) * 4 + 3] > 200;
    // 머리는 그림의 실제 윤곽을 따라간다. 그래야 돌 때 틈이 생기지 않는다
    const edge = (x, down) => {
      const guess = at(down ? bot : top, x); if (S.suit) return x > 736 ? null : guess;
      if (x < (down ? 655 : 600)) return guess + (down ? -2 : 2);
      for (let k = 0; k < 90; k++) { const y = down ? guess + 25 - k : guess - 25 + k; if (solid(x, y)) return y + (down ? -1 : 1); }
      return null;
    };
    let nose = 800; while (nose > 650 && edge(nose, false) === null) nose--;
    nose -= 2; this.nose = nose;
    const memo = {}, sec = x => memo[x] ??= (() => {                    // 몸의 단면: 위, 아래, 두께
      const a = edge(x, false) ?? at(top, x);
      return [a, Math.max(a + 1, edge(x, true) ?? at(bot, x)), x > 300 && x < nose - .5 ? (S.suit ? S.suit.wide || 46 : 50) * step01(300, 540, x) * Math.sqrt(Math.max(0, 1 - Math.max(0, (x - 580) / (nose - 580)) ** 2.4)) : 0];
    })();
    const [ex, ey] = S.eye;
    this.depth = (x, y) => {                                            // 옆모습의 한 점이 몸 가운데에서 얼마나 튀어나왔는지
      const [a, b, wide] = sec(x), t = (y - (a + b) / 2) / ((b - a) / 2);
      return Math.abs(t) >= 1 ? 0 : wide * Math.sqrt(1 - t * t) + 8 * Math.exp(-((x - ex) ** 2 + (y - ey) ** 2) / 300) * Math.min(1, wide / 20) * Math.min(1, (1 - Math.abs(t)) * 5);
    };
    const xs = this.xs = Array.from({ length: NX + 1 }, (_, i) => BOX.x + BOX.w * i / NX), near = xs.findIndex(x => x > nose);
    [2, 7, 15, 25].forEach((d, k) => { xs[near - 1 - k] = nose - d + 2; });
    const normal = (x, y) => {                                          // 겉면이 향하는 쪽 [앞, 아래, 옆]
      const [a0, b0, w0] = sec(Math.max(301, x - 12)), [a1, b1, w1] = sec(Math.min(nose - 1, x + 12)), [a, b, w] = sec(Math.min(x, nose - 1)), d = Math.max(4, Math.min(nose - 1, x + 12) - Math.max(301, x - 12));
      const h = (b - a) / 2, W = Math.max(3, w), t = Math.max(-1, Math.min(1, (y - (a + b) / 2) / h)), c = Math.sqrt(1 - t * t);
      const v = [-(t * ((a1 + b1 - a0 - b0) / 2 + t * (b1 - a1 - b0 + a0) / 2) / h + c * c * (w1 - w0) / W) / d, t / h, c / W], l = Math.hypot(...v);
      return v.map(q => q / l);
    };
    for (const side of [1, -1]) for (let i = 0; i <= NX; i++) {
      const x = xs[i], [a, b] = sec(Math.min(x, nose));
      for (let j = 0; j <= NY; j++) {
        const k = j / NY, y = k < .25 ? BOX.y + (a - BOX.y) * k * 4 : k > .75 ? b + (BOX.y + BOX.h - b) * (k - .75) * 4 : a + (b - a) * (.5 - .5 * Math.cos((k - .25) * 2 * Math.PI));
        const skin = x <= nose && k >= .25 && k <= .75;
        const n = skin ? normal(x, y) : [0, 0, 1];
        D.push(x, y, i, x < nose ? this.depth(x, y) : 0, side * (skin ? 2 : 1), ...n, a, b);   // 2 = 앞얼굴을 입힐 수 있는 몸 표면
      }
    }
    const put = (L, o, i, j) => { const a = o + i * row + j, b = a + row; o ? L.push(a, b, a + 1, b, b + 1, a + 1) : L.push(a, a + 1, b, b, a + 1, b + 1); };   // 양쪽 겉면을 같은 방향으로 감는다
    for (let i = 0; i < NX; i++) for (const o of [0, half]) for (let j = 0; j < NY; j++) {   // 꼬리부터 머리 순서로 그린다
      put(I, o, i, j);
    }
    this.n = I.length;                                                                       // 그 뒤에는 꼬리만 입힐 성긴 그물
    for (let i = xs.findIndex(x => x > TAIL_X); xs[i] < 440; i++) for (const o of [0, half]) for (let j = 0; j < NY; j += 2) { const a = o + i * row + j, b = a + row; o ? I.push(a, b, a + 2, b, b + 2, a + 2) : I.push(a, a + 2, b, b, a + 2, b + 2); }
    this.nTail = I.length - this.n; this.iBody = xs.findIndex(x => x > FIN_X) * 2 * NY * 6;
    const flap = (x0, x1, top, low = 0) => { const at = I.length; for (let i = xs.findIndex(x => x > x0); xs[i] < x1; i++) for (const o of [0, half]) for (let j = top - 1; j >= low; j--) put(I, o, i, j); return [at * 2, I.length - at]; }; this.tailLow = flap(TAIL_X, 440, NY, NY / 2); this.flapTail = flap(TAIL_X, 440, NY / 2); this.flapFin = flap(FIN_X, 535, NY / 4);   // 수면에서 꺾인 자락은 맨 나중에 앞에 덧그린다
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.bufs = [gl.createBuffer(), gl.createBuffer()]; gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bufs[1]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
    [['v0', 4, 0], ['side', 1, 16], ['ab0', 2, 32]].forEach(([n, c, off]) => { const l = gl.getAttribLocation(this.bodyPr.pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 40, off); });
    gl.bindVertexArray(null);
  }
  // face: 1 오른쪽, -1 왼쪽, 0 앞. 앞서 돌던 동작이 끝나야 다음 회전을 시작한다
  steer(face, now) {
    const T = this.turn, front = Math.PI / 2, to = face > 0 ? 0 : face < 0 ? Math.PI : front;
    if (to === T.to || now - T.t0 <= (TURN + LAG) / (T.k || 1)) return;
    if (to === front) this.curl = T.to === 0 ? -1 : 1;                  // 앞을 볼 때 꼬리는 오던 쪽에 남겨 둔다
    this.turn = { from: T.to, to, t0: now, k: this.quick || 1 };           // quick: 손가락으로 몰 때는 빨리 돈다
  }
  yaw(x, now) {
    const T = this.turn, front = Math.PI / 2, late = Math.min(1.25, Math.max(0, (760 - x) / 700)) * LAG, k = step01(0, TURN, (now - T.t0) * (T.k || 1) - late);
    const bend = (T.to === front ? k : 0) + (T.from === front ? 1 - k : 0);
    return T.from + (T.to - T.from) * k + this.curl * bend * 1.05 * step01(600, 300, x) + (this.glance || 0) * step01(430, 690, x);   // glance: 머리만 살짝 돌리는 곁눈질
  }
  spine(now, time) {
    const W = this.flow, c = this.col, xs = this.xs, m = xs.findIndex(x => x >= MID), th = xs.map(x => {
      const b = Math.min(1.3, Math.max(0, (700 - x) / 600));
      return this.yaw(x, now) + (W ? W.side(x) : Math.sin(time * 3 + x * .011) * .34 * b * b);                // 헤엄칠 때 몸이 좌우로 물결친다
    });
    c[m * 4] = c[m * 4 + 1] = 0; const B = this.bend; B[m * 2] = B[m * 2 + 1] = 0; if (W) for (let i = 0; i < m; i++) B[i * 2 + 1] = W.bend(xs[i]) * Math.cos(th[i]); else if (B[1]) B.fill(0);
    const put = (i, from) => { const a = (th[i] + th[from]) / 2, d = (xs[i] - xs[from]) * squeeze((xs[i] + xs[from]) / 2, this.short || 0, this.snout || 0); const e = W && i < m ? (B[i * 2 + 1] + B[from * 2 + 1]) / 2 : 0; c[i * 4] = c[from * 4] + Math.cos(a) * d * Math.cos(e); c[i * 4 + 1] = c[from * 4 + 1] + Math.sin(a) * d; if (W && i < m) B[i * 2] = B[from * 2] + Math.cos(a) * d * Math.sin(e); };
    for (let i = m + 1; i <= NX; i++) put(i, i - 1);
    for (let i = m - 1; i >= 0; i--) put(i, i + 1);
    for (let i = 0; i <= NX; i++) {
      const x = xs[i];
      c[i * 4 + 2] = th[i]; c[i * 4 + 3] = W ? 0 : (this.yaw(x, now + .03) - this.yaw(x, now - .03)) / .06 * Math.max(-.4, Math.min(1, (MID + 60 - x) / 160));   // 지느러미 끝은 물에 밀려 늦게 따라온다
    }
  }
  // 지느러미가 수면(top, 몸 가운데에서 잰 그림 단위)에 닿는지 보고, 닿으면 셰이더에 수면과 꼬리 뿌리의 자리를 넘긴다
  reachUp(top, tilt, tail, fin, u) {
    const { gl, xs, col: c, bend: B } = this, i = xs.findIndex(x => x >= 322), j = xs.findIndex(x => x >= 180), n = Math.sin(tilt), m = Math.cos(tilt), X = c[i * 4], Y = B[i * 2] - 11, x = X * m - Y * n, y = X * n + Y * m;
    const on = Math.min(y - tail, -70 - fin + Math.min(0, X * n)) < top + 30; gl.uniform4f(u.roof, top, tail, fin, on ? 1 : 0); if (on) gl.uniform4f(u.knot, x, y, c[i * 4 + 1], this.knotAt = Math.atan2(c[i * 4 + 1] - c[j * 4 + 1], X - c[j * 4])); return on;
  }
  target(s, w, h) {
    const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + s.unit); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    if (s.w !== w || s.h !== h) { s.w = w; s.h = h; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  // 그리는 도중에만 쓰는 그림판(펼친 옆모습과 꼬리)을 비워 그래픽 메모리를 돌려준다. 다음에 그릴 때 제 크기로 돌아온다
  slim() { const { gl } = this; for (const s of [this.skins[0], this.skins[1], ...this.tails]) if (s.w > 4) this.target(s, 4, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  // 셰이더 하나를 아주 작게 한 번 그려 준비시킨다
  touch(i) {
    const { gl } = this; gl.useProgram([this.skinPr, this.bodyPr, this.partPr][i].pr); this.target(this.skins[0], 4, 4); gl.disable(gl.BLEND);
    if (i === 1) { gl.bindVertexArray(this.vao); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); } else gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.flush();
  }
  ownBake() {
    if (this.bakePr) return; const { gl } = this, p = this.bakePr = this.program('#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(p,0.,1.); }', FS.replace('precision highp float;', 'precision highp float;\n#define BAKE'));
    if (this.bakeArt) {                                             // 빌려 쓰다가 스스로 굽게 됐을 때. 옷을 입고 있으면 그 옷의 얼굴 그림을 되돌려 놓는다
      const worn = this.worn && this.tx[7]; this.bakeArt(); this.bakeArt = null; const base = this.kits && this.kits.get(''); if (base) base.tx[7] = this.tx[7];
      const k = this.worn && this.kits.get(this.worn); if (k) { gl.activeTexture(gl.TEXTURE0 + 7); gl.bindTexture(gl.TEXTURE_2D, k.tx[7]); }
    }
    gl.useProgram(p.pr); for (const n in this.bakeUnits) gl.uniform1i(p.u[n], this.bakeUnits[n]);
  }
  // 다른 곳에서 구운 색을 그대로 옮겨 온다. 옮길 수 없으면 false
  borrow(lk, fz, raw, cut) {
    let B; try { B = this.baker(); } catch (e) { return false; } if (!B || B === this || B.sty !== this.sty || B.gl.isContextLost()) return false;
    B.wear(lk.suit); const g = B.gl, gl = this.gl; g.disable(g.BLEND); if (B.baked !== lk || B.rawFace !== raw || Math.abs(B.faceScale - fz) > .01) { B.paintCoat(lk, fz, raw, cut); B.baked = lk; B.rawFace = raw; B.faceScale = fz; } else if (B.lacks()) B.paintCoat(lk, fz, raw, cut);   // 작은 그림을 그리느라 한쪽만 구워 두었으면 나머지도 굽는다
    const same = this.took === lk && this.tookRaw === raw, own = lk.suit ? 2 : 0, from = same ? [B.skins[2]] : [...B.coats.slice(own), B.skins[2]], to = same ? [this.skins[2]] : [...this.coats.slice(own), this.skins[2]], got = [];   // 크기만 달라졌으면 얼굴만 옮긴다
   
    g.bindFramebuffer(g.FRAMEBUFFER, B.fbo); for (const s of from) { const a = new Uint8Array(s.w * s.h * 4); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, s.t, 0); g.readPixels(0, 0, s.w, s.h, g.RGBA, g.UNSIGNED_BYTE, a); got.push(a); } g.bindFramebuffer(g.FRAMEBUFFER, null); if (g.isContextLost() || g.getError()) return false;
    from.forEach((s, i) => { const t = to[i]; t.w = s.w; t.h = s.h; gl.activeTexture(gl.TEXTURE0 + t.unit); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, s.w, s.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, got[i]); if (t !== this.skins[2]) gl.generateMipmap(gl.TEXTURE_2D); }); this.took = lk; this.tookRaw = raw; return true;
  }
  // 아직 굽지 않은 쪽이 있는가. sides: 있어야 하는 쪽 [오른쪽, 왼쪽, 가슴지느러미]. 옷은 몸 그림이 따로 있다
  lacks(sides = [1, 1, 1]) { return !this.has || this.has.of !== this.baked || sides.some((v, i) => v && !this.has[i] && !(this.worn && i < 2)); }
  // 옆모습 i(0 오른쪽, 1 왼쪽)가 보이는가. 보이면 [1, 이쪽 겉면이 조금이라도 보일 수 있는 가장 뒤]
  facing(i) {
    const side = i ? -1 : 1; let seen = 0, from = 500;
    for (let k = NX; k >= 0; k--) { const c = Math.cos(this.col[k * 4 + 2]) * side, nosy = this.xs[k] > 560; if (c > (nosy ? -.985 : -.35)) seen = 1; if (!nosy && c > -.97) from = Math.min(from, this.xs[k] - 50); }   // 코끝은 조금만 돌아도 반대쪽이 보인다. 돌기 시작할 때 저쪽은 머리만 그리고 몸과 꼬리는 건너뛴다
    return [seen, from];
  }
  // 유전자와 무늬 번호로 색을 한 번만 굽는다. sides: 구울 쪽. 이미 구운 쪽은 건너뛴다
  paintCoat(lk, fz, raw, cut, sides = [1, 1, 1]) {
    if (this.baker && !this.bakePr) { if (this.borrow(lk, fz, raw, cut)) return; this.ownBake(); }
    const { gl, b, S, faceArt: A } = this, u = this.bakePr.u, pt = lk.pt; gl.useProgram(this.bakePr.pr);
    const feather = lk.rays > 2 && PaintedBetta.quill;               // 깃털 그림은 페더테일을 처음 만날 때 한 번만 올린다. 자리(15)는 꼬리 그림판에게 잠깐 빌리고 다 구우면 돌려준다
    if (feather) { gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, this.quill || null); }
    if (feather && !this.quill) {
      this.quill = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.quill); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, PaintedBetta.quill); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    }
    gl.uniform1i(u.quill, 15); gl.uniform1f(u.suit, +!!lk.suit); gl.uniform1i(u.coat, lk.suit ? 8 : 0); gl.uniform3fv(u.dye, lk.dye || [0, 1, 1]);
    const one = { seed: lk.seed, shine: lk.shine, finShine: lk.finShine, metal: lk.metal, cut, rays: lk.rays > 2 && !PaintedBetta.quill ? 0 : lk.rays || 0, cello: +lk.cello, glass: +lk.glass, pine: lk.pine || 0, rose: lk.rays === 3 ? 0 : TAILS[lk.t.tail][6] || 0, faceTop: A.top, softly: pt.v[8], scale: fz, fine: lk.fine || 0 };
    for (const k in one) gl.uniform1f(u[k], one[k]);
    for (const k of ['pig', 'irid', 'finc', 'edgec']) gl.uniform3fv(u[k], lk[k]); for (const k of ['ink1', 'ink2']) gl.uniform3fv(u[k], lk[k] || lk.finc);
    gl.uniform3fv(u.off, [12.9, 78.2, 37.7].map(k => 12 + ((pt.seed * k / 1e4) % 1) * 40 + (pt.seed % 997) / 40));
    gl.uniform3fv(u['ore[0]'], ORE[lk.ore] || ORE.copper); gl.uniform3fv(u.hiA, lk.hiA || [1, 1, 1]); gl.uniform3fv(u.hiB, lk.hiB || [1, 1, 1]);
    gl.uniform4fv(u.pa, pt.v.slice(0, 4)); gl.uniform4fv(u.pb, pt.v.slice(4, 8)); gl.uniform4fv(u.cs, lk.coat);
    gl.uniform4fv(u.kin, lk.kin || [0, 0, 0, 0]); gl.uniform3fv(u.kinSpot, lk.kinSpot || [0, 0, 0]); gl.uniform1i(u.pat, lk.pat); gl.uniform1i(u.kinFar, lk.kinFar || 0); gl.uniform1i(u.myth, lk.myth || 0); gl.uniform1i(u.zone, 12); gl.uniform1f(u.ownFin, +(lk.t.finc !== 'match')); gl.uniform1f(u.dumbo, +lk.dumbo); gl.uniform1i(u.mask, lk.face || 0); gl.uniform1i(u.finp, lk.finp); gl.uniform1i(u.finq, lk.finq || 0); for (const k of ['q1', 'q2', 'qe']) gl.uniform3fv(u[k], lk[k] || lk.finc); if (lk.finp === 3) gl.uniform3fv(u.edgec, lk.dots); gl.uniform1i(u.sty, this.sty); gl.uniform3fv(u.eye, S.eye); gl.uniform2f(u.size, b.W, b.H);
    const has = this.has && this.has.of === lk && this.baked === lk && this.rawFace === raw ? this.has : this.has = Object.assign([0, 0, 0], { of: lk }), again = has.fz === fz;
    this.coats.forEach((c, i) => {
      if (lk.suit && i < 2 || has[i] || !sides[i]) return; if (i && PaintedBetta.oneSide) return;                    // likeness.js가 견줘 볼 때. 다 견주면 끈다
      has[i] = 1; this.target(c, b.W, b.H); if (i === 2) { gl.enable(gl.SCISSOR_TEST); gl.scissor(PEC[0] - PEC[2], STYLES[this.key].eye[1] + 26 - PEC[1] - PEC[2], (46 + PEC[2]) * 2, (PEC[1] + PEC[2]) * 2); }   // 가슴지느러미가 있는 자리만
      gl.uniform1f(u.side, i ? -1 : 1); gl.uniform1i(u.tex, i === 2 ? 13 : 0); gl.uniform1i(u.face, i === 2 ? 3 : 2); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
      gl.generateMipmap(gl.TEXTURE_2D);
    });
    if (!again) { has.fz = fz;
    if (raw) { gl.uniform3f(u.pig, .5, .72, .92); gl.uniform1i(u.pat, 0); for (const k of ['shine', 'metal', 'glass', 'pine']) gl.uniform1f(u[k], 0); gl.uniform1i(u.mask, 0); }
    const w = Math.round(FACE.w * fz), h = Math.round(A.tall * fz);
    this.target(this.skins[2], w, h); gl.uniform1i(u.face, 1); gl.uniform2f(u.view, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (feather) { gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, this.tails[1].t); }
  }
  // near: 화면 가까이 다가온 정도, gape: 입을 벌린 정도(0~1)
  // ill: 아픈 모습 { white, gold, ragged, belly, dark, clamp } 저마다 0~1. 건강하면 null
  draw(lk, { x, y, scale, near = 1, tilt, now, time, len = 1, reach = 1, spread = 1, fins = 1, gape = 0, flare = 1, gill = 0, beard = 1, ill = null, flow = null, water = null, raw = false, girl = 0, soft = 1, eggs = 0, vent = 1, ramp = lk.t.tail === 'hmpk' ? 55 : 110 }) {
    this.wear(lk.suit); const { gl, canvas: c, b, S, faceArt: A } = this, Q = S.suit, [L, s, F, droop, cut, spade = 0, rose = 0, arc = 0] = Q ? [1, 1, 1, 0, 0] : TAILS[lk.t.tail];
    // girl: 암컷의 몸(0~1). 산란관은 다 자랐을 때만 보인다. vent: 배지느러미만의 길이
    const I = k => Math.max(k === 'belly' ? girl * .3 * soft : 0, ill && ill[k] ? Math.min(1, Math.max(0, ill[k])) : 0); if (ill) { spread *= 1 - .34 * I('clamp'); fins *= 1 - .36 * I('clamp'); }
    // flare: 지느러미를 편 정도, gill: 아가미 덮개를 연 정도(0~1), beard: 수염 크기(암컷은 작게). 등과 배가 먼저, 꼬리가 나중에 펴진다
    // stub: 꼬리가 짧은 정도(0~1). 플라캇이나 암컷처럼 짧으면 접어도 쭈글쭈글하기만 해서 거의 편 채로 둔다
    const stub = Q ? 0 : 1 - step01(.7, .86, L * len * reach), [kTail, kDrop, kFin] = Q ? Q.fold || [.27, .10, .5] : FOLD[lk.t.tail] || FOLD.half, tailOpen = step01(.2, 1, flare), finOpen = step01(0, .7, flare), fold = [kTail * (lk.dbl ? DFOLD : 1) * (1 - .72 * stub) * (1 - tailOpen), kDrop * (1 - .5 * stub) * (1 - tailOpen), kFin * (1 - .6 * stub) * (1 - finOpen), Math.max(0, flare) * Math.min(1, gill * 2)];
    // 기준 그림의 세 꼬리(더블은 빼고). trim: 짧은 지느러미를 세우고 다듬는 정도, calm: 평상시일수록 1. 하프문 수컷은 예전 모양 그대로다(주리 01-02 08:19)
    const model = !Q && !lk.dbl && !(lk.t.tail === 'half' && girl < .5) && MODEL[lk.t.tail], trim = model ? lk.t.tail === 'half' ? stub : 1 : 0, calm = 1 - tailOpen;
    if (trim) { const c = trim * calm, o = trim * tailOpen; fold[2] *= 1 - .5 * trim; fold[0] += model[0] * c; len *= 1 - model[1] * c + model[2] * o; spread *= 1 + model[3] * o; fins *= 1 - .16 * trim * (1 - finOpen) + .16 * trim * finOpen; }
    this.flow = flow; if (flow) { const p = Math.max(0, flow.pull) * (1 - .75 * tailOpen) * (1 - .5 * stub), q = Math.max(0, -flow.pull) * (1 - tailOpen); fold[0] = fold[0] * (1 - .62 * q) + .15 * p; fold[1] *= 1 - .7 * p; fold[2] = fold[2] * (1 - .6 * q) + .3 * p; len *= 1 + .05 * p; }   // 달리면 쓸리고 멈추면 부푼다
    tilt += Math.sin(time * 19) * .014 * gill; spread *= 1 + .1 * fold[3]; fins *= 1 + .14 * fold[3]; len *= 1 + .05 * fold[3]; if (lk.t.tail === 'veil') { spread *= 1 + .42 * tailOpen; len *= 1 - .06 * tailOpen; }   // 베일테일은 펴면 길이보다 위아래로 벌어진다
    const fs = Math.min(1.4, scale * 1.1), fw = Math.round(BOX.w * fs), fh = Math.round(BOX.h * fs);
    if (Q) this.short = this.thin = this.snout = this.brow = 0; else this.short = lk.short || 0, this.thin = lk.thin || 0, this.snout = lk.snout || 0, this.brow = (lk.brow || 0) * (lk.brow < 0 && lk.snout > 0 ? .6 : 1); this.back = !Q && lk.back || [0, 0, 0]; this.spine(now, time); gl.disable(gl.BLEND);
    const faceScale = Math.min(2.4, scale * 1.6);
    // 스스로 굽는 화면(목록과 카드의 작은 그림)은 보이는 쪽만 굽는다. 옆모습은 한쪽이면 된다
    const show = [this.facing(0), this.facing(1)], need = this.bakePr ? [show[0][0] || gill > .02, show[1][0] || gill > .02, 1] : undefined;
    if (this.baked !== lk || this.rawFace !== raw || Math.abs(this.faceScale - faceScale) > .01) { this.paintCoat(lk, faceScale, raw, cut, need); this.baked = lk; this.rawFace = raw; this.faceScale = faceScale; }
    else if (need && this.lacks(need) && !PaintedBetta.oneSide) this.paintCoat(lk, this.faceScale, raw, cut, need);

    const head = this.pose(S.eye[0])[3], open = step01(.35, .85, Math.sin(head));            // 앞으로 돌수록 가슴지느러미를 옆으로 편다
    const ahead = Math.sin(head), openF = gape * step01(.22, .68, ahead); gape *= 1 - step01(.3, .8, ahead);   // 옆의 벌린 입에서 앞의 벌린 입으로
    const pecs = this.paddle(x / scale, now, time, head, gill, I('clamp'), step01(.05, 1, Math.sin(head)));
    let u = this.skinPr.u; gl.useProgram(this.skinPr.pr);                                // 1. 구운 옆모습의 모양을 바꾸고 물결치게 하기
    const [L2, s2, arc2] = lk.dbl && !S.suit ? TWIN[lk.t.tail] : [L, s, arc];
    const one = { scale: fs, dir: 1, ang: 0, T: time, L: L2 * len, reach, S: s2 * spread * (lk.over ? 1.12 : 1), F: F * fins, droop, cut, dbl: lk.dbl ? 2 + lapOf(lk, s) : 0, dumbo: 0, gape, belly: I('belly'), eggs, spade: spade || trim && -(calm + model[4]), rose: lk.rays === 3 ? 0 : rose, arc: lk.over ? -.25 : arc2, ribs: +(!Q && !lk.dbl && !lk.over && ['plakat', 'hmpk', 'round', 'delta', 'half'].includes(lk.t.tail)), seed: lk.seed, showRaw: +raw };
    // 천처럼 물결치는 정도. 길이로 정해서 짧은 꼬리와 지느러미(플라캇, 암컷, 어린 아이)는 0이다. 활짝 펴서 힘을 준 동안은 팽팽하다
    const lush = flow && flow.lush ? flow.lush * (1 - .8 * I('clamp')) : 0, cloth = [flow ? flow.wave || 0 : 0, Q ? 0 : lush * step01(.72, 1, L2 * len * reach) * (droop > .1 ? .62 : 1) * (1 - .5 * tailOpen), Q ? 0 : lush * step01(.66, 1, F * fins) * (1 - .5 * finOpen), flow && flow.stir != null ? .8 - .55 * flow.stir : 0];
    const slack = lush ? 1 - .8 * I('clamp') : 0, hold = [Q ? 0 : slack * step01(.72, 1, L2 * len * reach) * (droop > .1 ? .7 : 1), Q ? 0 : slack * step01(.66, 1, F * fins)];   // 끝이 늦게 따라오는 정도
    gl.uniform4fv(u.tip, lush ? flow.tip : NONE); gl.uniform4fv(u.hem3, lush && flow.hem || NONE); gl.uniform2fv(u.reachy, hold); gl.uniform4fv(u.ply, cloth);
    for (const k in one) gl.uniform1f(u[k], one[k]);
    gl.uniform1f(u.suit, +!!Q); if (Q) { gl.uniform4fv(u.dors, Q.dors); gl.uniform4fv(u.anal, Q.anal); gl.uniform4f(u.pelv, Q.pelv[0], Q.pelv[1], Q.fan, at(S.bot, 540) + 8); gl.uniform1f(u.far0, 322 - Q.box[0]); gl.uniform1f(u.far0, 322 - Q.box[0]); gl.uniform3fv(u.dye, lk.dye || [0, 1, 1]); }
    gl.uniform1f(u.beat, flow ? flow.body : time); gl.uniform1f(u.wave, flow ? flow.amp : 1); gl.uniform4fv(u.ray, flow ? flow.ray : NONE);
    gl.uniform1f(u.stalk, Q ? 0 : 1); gl.uniform2f(u.girl, girl * soft, girl > .9 ? 1 : 0); gl.uniform1f(u.vent, vent); gl.uniform1f(u.ramp, ramp); gl.uniform1f(u.neat, trim); gl.uniform4fv(u.fold, fold); gl.uniform3fv(u.eye, S.eye); gl.uniform4fv(u.jaw, S.jaw); gl.uniform3f(u.ill, I('white'), I('gold'), I('ragged')); gl.uniform2f(u.size, b.W, b.H); gl.uniform2f(u.pos, (455 - BOX.x) * fs, (275 - BOX.y) * fs); gl.uniform2f(u.view, fw, fh); gl.uniform1i(u.coatF, 10);
    const tw = Math.min(fw, Math.ceil((440 - BOX.x) * fs));                                  // 꼬리 그림은 꼬리가 닿는 데까지만
    // 지느러미가 닿을 수 있는 곳만 그린다. 짧은 꼬리와 지느러미는 그릴 자리가 훨씬 작다. 넉넉히 잡은 값이고, 합치기/가볍게그리기/reach.mjs가 넘치는지 잰다
    const wag = 24 * (flow ? flow.amp : 1) + 14, Rx = 236 * reach * (1 + .06 * cloth[1]), Lx = one.L, Ry = Rx * Math.max(1, Lx) * Math.max(1, one.S), Fy = F * fins * (1 + .08 * cloth[2]);
    const room = Q ? [[TAIL_X, -140, 690], [FIN_X, -110, 640]] : [[Math.max(TAIL_X, 322 - Rx * Math.max(Lx, .4) - 40), Math.max(-140, 264 - Ry - wag), Math.min(690, 264 + Ry + wag + droop * (Rx * Lx) ** 2 / 330)], [FIN_X + 10, Math.max(-110, 205 - 240 * Fy - wag), Math.min(640, 345 + 230 * Fy * Math.max(1, vent) + wag + 50)]];
    if (PaintedBetta.probe) PaintedBetta.probe(room, this, one);
    [1, -1].forEach((side, i) => {
      let [seen, from] = show[i];
      if (!seen) return; if (PaintedBetta.probe) from = BOX.x;
      gl.uniform1i(u.coat, 8 + i); gl.uniform1f(u.upper, +((lk.seed * 7 % 1 > .5) === (i > 0)));
      const lay = (s, w, split, [x, top, low]) => {
        this.target(s, w, fh); const l = Math.max(0, Math.floor((Math.max(x, from) - BOX.x) * fs)), r = w; if (r <= l) return;
        gl.enable(gl.SCISSOR_TEST); gl.scissor(l, Math.floor((BOX.y + BOX.h - low) * fs), r - l, Math.ceil((low - top) * fs)); gl.uniform1f(u.split, split); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
      };
      if (flow) { lay(this.tails[i], tw, 1, room[0]); lay(this.skins[i], fw, 2, room[1]); } else lay(this.skins[i], fw, 0, [0, 1, 2].map(k => k > 1 ? Math.max(room[0][2], room[1][2]) : Math.min(room[0][k], room[1][k])));   // 작은 그림도 꼬리와 지느러미가 닿는 곳만
    });

    u = this.bodyPr.u; gl.useProgram(this.bodyPr.pr);                                    // 2. 휘어지는 입체에 입혀 그리기
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4f(u.silk, time, flow ? 1 - cloth[3] : 0, flow ? 1 - .45 * fold[3] : 0, 0); gl.uniform4fv(u.lay, flow ? flow.lay : NONE); gl.uniform4fv(u.trail, lush ? flow.trail : NONE); gl.uniform4fv(u.hang, lush && flow.hang || NONE); gl.uniform1fv(u.curl || u['curl[0]'], flow && flow.curl || FLAT); gl.uniform2fv(u.reachy, hold); gl.uniform4fv(u.ply, cloth); gl.uniform4fv(u.bend, this.bend); gl.uniform4fv(u.col, this.col); gl.uniform1f(u.wide, +!!lk.dbl); gl.uniform1i(u.skinR, 3); gl.uniform1i(u.skinL, 4); gl.uniform1i(u.face, 5);
    gl.uniform3f(u.hems, Q ? (Q.dors[1] + Q.dors[3]) / 2 : 205, Q ? (Q.anal[1] + Q.anal[3]) / 2 : 345, Q ? Q.crest > 730 ? 718 : 700 : 618); gl.uniform1f(u.crest, Q && Q.crest || 0); gl.uniform2f(u.fbox, A.top, A.tall); gl.uniform2f(u.view, c.width, c.height); gl.uniform2f(u.pos, x, y);
    gl.uniform1f(u.scale, scale * near); gl.uniform1f(u.tilt, tilt); gl.uniform1f(u.nose, this.nose); gl.uniform1f(u.gape, gape); gl.uniform1f(u.belly, I('belly')); gl.uniform1f(u.eggs, eggs); gl.uniform1f(u.girl, girl * soft); gl.uniform1f(u.plump, this.short); gl.uniform1f(u.thin, this.thin); gl.uniform3fv(u.back, this.back); gl.uniform2f(u.form, this.snout, this.brow); gl.uniform1f(u.ember, lk.ember ? .72 + .28 * PaintedBetta.ember(now) : lk.myth === 2 ? PaintedBetta.ember(now) : 0); gl.uniform1f(u.dark, I('dark')); gl.uniform1f(u.vivid, fold[3] * (1 + 1.6 * (lk.flush || 0))); { const k = raw ? 0 : lk.metal > .5 ? .40 * lk.shine : lk.pat === 3 || lk.pat === 5 ? .22 : .18 * lk.shine, h = lk.hiA && lk.metal > .1 ? lk.hiA.map(x => x * x * 1.5) : lk.metal > .5 ? { plat: [.95, .97, 1], gold: [1, .9, .55] }[lk.ore] || [1, .88, .62] : [.86, .97, 1]; gl.uniform4f(u.gleam, h[0] * k, h[1] * k, h[2] * k, k > .04 ? (lk.metal > .5 ? 13 : 22) : 0); gl.uniform1f(u.gleamY, 236 + 46 * Math.sin(head) + 60 * tilt + (lk.hiA && lk.metal > .1 ? 0 : 7 * Math.sin(time * .7 + lk.seed))); } gl.uniform2f(u.ill, I('white'), I('gold')); gl.uniform4fv(u.jaw, S.jaw); gl.uniform1f(u.lipY, this.look.map[1][1]);
    const jx = S.jaw[0], jy = S.jaw[1]; gl.uniform1f(u.open, openF); gl.uniform3f(u.lip, Math.max(14, this.depth(jx, jy)), jy - this.look.map[1][1] - LIP[1], LIP[0]);
    const dip = this.dip = flow && water != null ? this.reachUp((water - y) / (scale * near), tilt, 240 * one.L * reach * Math.max(1, one.S * .9), Q ? Q.anal[1] - Q.dors[1] > 0 ? 275 - Q.box[1] - 60 : 120 : 175 * F * fins, u) : (gl.uniform4f(u.roof, 0, 0, 0, 0), 0);   // 수면에 닿을 때만
    gl.bindVertexArray(this.vao); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    const from = i => show[i][0] ? show[i][1] : 1e4, skR = dip && from(0) > from(1) + 8 ? 1 : 0, skL = dip && from(1) > from(0) + 8 ? 0 : 1;   // 접혀 뒤집힌 자락이 굽지 않은 쪽 그림을 읽지 않게, 꼬리 쪽을 덜 구운 쪽은 더 구운 쪽 그림을 함께 쓴다
    if (flow) { gl.uniform1i(u.skinR, 14 + skR); gl.uniform1i(u.skinL, 14 + skL); gl.uniform1f(u.layer, 1); gl.uniform1f(u.crop, fw / tw); if (dip) { gl.drawElements(gl.TRIANGLES, this.tailLow[1], gl.UNSIGNED_SHORT, this.tailLow[0]); gl.drawElements(gl.TRIANGLES, this.flapTail[1], gl.UNSIGNED_SHORT, this.flapTail[0]); } else gl.drawElements(gl.TRIANGLES, this.nTail, gl.UNSIGNED_SHORT, this.n * 2); gl.uniform1i(u.skinR, 3 + skR); gl.uniform1i(u.skinL, 3 + skL); }   // 꼬리 먼저, 그 위에 몸과 다른 지느러미
    gl.uniform1f(u.layer, flow ? 2 : 0); gl.uniform1f(u.crop, 1); { const from = flow ? this.iBody : 0; gl.drawElements(gl.TRIANGLES, this.n - from, gl.UNSIGNED_SHORT, from * 2); if (dip && Math.abs(Math.cos(this.knotAt)) > .35) gl.drawElements(gl.TRIANGLES, this.flapFin[1], gl.UNSIGNED_SHORT, this.flapFin[0]); }
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(null);

    u = this.partPr.u; gl.useProgram(this.partPr.pr); gl.depthFunc(gl.LEQUAL);           // 3. 눈과 가슴지느러미 붙이기
    gl.uniform2f(u.view, c.width, c.height); gl.uniform2f(u.pos, x, y); gl.uniform1f(u.scale, scale * near); gl.uniform1f(u.tilt, tilt); gl.uniform1i(u.mask, 1); gl.uniform1f(u.dark, I('dark')); gl.uniform1f(u.ember, lk.ember ? .72 + .28 * PaintedBetta.ember(now) : lk.myth === 2 ? PaintedBetta.ember(now) : 0);
    const part = (px, py, pz, side, turn, form, src, tex, eyeR, alpha, bias) => {
      const [cx, cz, , th] = this.pose(px), hp = (this.short - this.thin) * hump(px); pz *= (1 + .16 * hp) * (1 - WIDE * this.snout * step01(560, 680, px)); py += hp * PLUMP * Math.max(-1, Math.min(1, (py - 275) / 75)) + mold(px, py, this.snout, this.brow) + ridge(px, py, this.back); gl.uniform3f(u.at, cx - Math.sin(th) * pz * side, py - 275, cz + Math.cos(th) * pz * side);
      gl.uniform1f(u.yaw, th - side * turn); gl.uniform1f(u.side, side); gl.uniform4fv(u.form, form); gl.uniform4fv(u.src, src); gl.uniform1i(u.tex, tex); gl.uniform1f(u.eyeR, eyeR); gl.uniform1f(u.alpha, alpha); gl.uniform1f(u.bias, bias);
      gl.drawArrays(gl.TRIANGLES, 0, 384);
      if (tex === 10) { gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, 384); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }   // 다른 지느러미 뒤에 가린 가슴지느러미는 그 아래에 깔아, 반투명한 가장자리로 배경이 비치지 않게 한다
    };
    const [ex, ey, er] = S.eye, R = er + 4.5, sides = Math.cos(head) > 0 ? [-1, 1] : [1, -1], go = step01(.2, 1, Math.sin(head));
    gl.uniform1f(u.brim, dip ? water : -1e4);
    for (const side of sides) {
      if (!raw) {
        const big = lk.dumbo ? lk.ear || 1.9 : (Q ? .68 : 1) * (1 + .1 * open), [hx, hy] = Q ? Q.pec : [593, S.eye[1] + 26], [sx, sy] = [593, (Q ? STYLES[this.key] : S).eye[1] + 26], half = 46, tall = 60, thick = Q ? .66 : lk.dumbo ? 1 : .58, ear = lk.dumbo ? this.earOut[side > 0 ? 0 : 1] : null, [phi0, swing0, flex, curl, drag0] = pecs[side > 0 ? 0 : 1], phi = ear ? ear[0] : phi0, drag = ear ? ear[1] : drag0, ample = lk.dumbo ? slack * step01(1.1, 2.3, big) : 0, airy = ample * Math.min(.9, .3 + lush) * (1 - .6 * step01(.5, .95, phi)), lift = lk.dumbo && big > 2 ? 1 : 0, swing = lift ? .5 + swing0 * .7 : swing0;   // 덤보는 뒤로 치켜든 부채꼴이다. 두 쪽을 늘 같은 높이로 든다
        gl.uniform1f(u.swing, swing); gl.uniform1f(u.flex, flex); gl.uniform4f(u.drape, airy, this.pec.beat + (side < 0 ? 2.75 : 0) - 1.2, ample * (curl - .10), ample * drag);
        part(hx, hy, this.depth(hx, hy) - 2 - 10 * open, side, ear ? phi : Math.min(1.2, phi + open * .53), [half * big, tall * big * (1 - .08 * lift), 0, -half * big], [(sx - half) / b.W, sy / b.H, half / b.W, tall / b.H], 10, -.2 * lift, thick, 14 - 8 * open);
        gl.uniform1f(u.swing, 0); gl.uniform1f(u.flex, 0); gl.uniform4f(u.drape, 0, 0, 0, 0);
      }
    }
    gl.uniform1f(u.brim, -1e4);
    if (gill > .02 && !raw) {                                                            // 아가미 덮개가 열리며 뒤의 막이 드러난다
      const G = lk.gillc || (lk.gillc = gillColor(lk)); gl.uniform3fv(u.beard, G.main); gl.uniform3fv(u.beard2, G.second); gl.uniform3fv(u.beardK, G.k); gl.uniform1i(u.mask, 1);
      const [hx, hy] = Q ? Q.gill : [654, S.eye[1] + 16], z = this.depth(hx, hy) - 7, big = (.55 + .45 * beard) * (Q ? Math.min(1, (at(S.bot, hx) - at(S.top, hx)) / 118) : 1), high = Q ? 50 * Math.min(1, (at(S.bot, hx) - at(S.top, hx)) / 118) : 50;
      for (const side of sides) {
        const far = side === sides[0] ? step01(.7, .95, Math.sin(head)) : 1, m = 38 * big * (.7 + .3 * gill), v = 76 * big * (.55 + .45 * gill);
        part(hx - 4, hy + 14 * beard * gill, z - 3, side, gill * .86, [m * 1.7, v, 0, -m * .3], [.5, .5, .5, .5], 1, -2, Math.min(1, gill * 4) * far, 2);
        part(hx, hy, z, side, gill * .98, [27, high, 0, -27], [(hx - 27) / b.W, hy / b.H, 27 / b.W, high / b.H], side > 0 ? 8 : 9, -1, Math.min(1, gill * 4), 5);
      }
    }
    const wildEye = Q && { be: [6, [.36, .70, 1]], wa: [7, [.74, .27, .18]] }[lk.suit], tone = (n, c) => { gl.uniform1i(u.iris, n); gl.uniform4f(u.irisC, ...(c || [.70, .74, .75]), lk.pt.seed % 997 / 997); };
    if (wildEye) tone(...wildEye); else tone(Q ? 0 : lk.iris || 5, lk.eyec);
    const F2 = this.look, E = R * (1 + (F2.big - 1) * go) * (lk.eyeBig || 1);
    for (const side of sides) { if (lk.eye2 && !Q) side < 0 ? tone(...lk.eye2) : tone(lk.iris, lk.eyec); part(ex, ey, this.depth(ex, ey) - 6 - (F2.sink - 6) * go - (side === sides[0] ? 24 * step01(.985, .84, Math.sin(head)) : 0), side, go * .72, [E, E, 8, 0], [.5, .5, .5, .5], 11, Q ? .86 : (er + .5 + F2.ring) / R, 1, 4 + go * 8 + 26 * step01(.9, 1, Math.sin(head)) - (side === sides[0] && this.snout < 0 ? 30 * step01(.985, .94, Math.sin(head)) : 0)); }
    gl.disable(gl.DEPTH_TEST);
  }
  // 가슴지느러미. [벌린 각, 젓는 각, 휨]을 오른쪽, 왼쪽 차례로 준다. 실제 물고기처럼 멈춰 있을 때는 좌우를 번갈아 젓고,
  // 빨리 헤엄치면 몸에 붙이고, 멈출 때는 둘을 함께 활짝 펴고, 돌 때는 바깥쪽을 먼저 편다
  paddle(x, now, time, head, gill, weak, wide = 0) {
    const P = this.pec ??= { beat: .7, v: 0, slow: 0, spin: 0, x, now, time, head, out: null }, dt = now - P.now, on = dt > 0 && dt < .2, near = k => 1 - Math.exp(-dt * k);
    if (on) {
      const v = this.flow ? Math.min(900, this.flow.v) : Math.min(900, Math.abs(x - P.x) / dt); P.v += (v - P.v) * near(9); P.slow += (P.v - P.slow) * near(2.2); P.spin += ((head - P.head) / dt - P.spin) * near(9);
    } else if (dt) P.v = P.slow = P.spin = 0;                              // 오래 쉬었거나 다른 그림이면 처음부터
    const fast = step01(90, 330, P.v), brake = step01(35, 170, P.slow - P.v), spin = Math.max(-1, Math.min(1, P.spin / 2.2)), tick = time - P.time;
    if (tick > 0 && tick < .2) P.beat += tick * 6.283 * (1.25 + .9 * step01(10, 90, P.v) + .5 * gill) * (1 - .4 * weak);
    Object.assign(P, { x, now, time, head });
    const want = [1, -1].map(side => {
      const p = P.beat + (side < 0 ? 2.75 : 0) * (1 - brake), a = (1 - .8 * fast) * (1 - .6 * brake) * (1 - .6 * weak), outer = Math.max(0, -spin * side), inner = Math.max(0, spin * side);
      const mix = (h, f, b) => (h + (f - h) * fast) * (1 - brake) + b * brake;
      return [mix(.44 - .24 * weak, .15, .98) + .27 * a * Math.sin(p) + .42 * outer + .14 * inner + .2 * gill, mix(-.2, .02, .06) + .22 * a * Math.sin(p - 1.3) - .1 * outer, mix(0, 0, .5) - .34 * a * Math.cos(p)];
    });
    const O = P.out = on && P.out ? P.out.map((q, i) => q.map((v, k) => v + (want[i][k] - v) * near(16))) : want;
    // 큰 가슴지느러미의 끝은 뿌리를 늦게 따라온다. [벌린 각, 빠르기, 젓는 각, 빠르기]
    const T = P.tips = on && P.tips ? P.tips : O.map(q => [q[0], 0, q[1], 0]), n = on ? Math.ceil(dt / .012) : 0, h = n ? dt / n : 0;
    T.forEach((s, i) => { for (let j = 0; j < n; j++) for (const k of [0, 2]) { s[k + 1] += ((O[i][k / 2] - s[k]) * 36 - 4.2 * s[k + 1]) * h; s[k] += s[k + 1] * h; } });
    // 덤보의 귀: 크고 무거워서 벌리는 각이 한 번에 바뀌지 않고 서서히 따라간다. 움직이는 동안 끝은 뒤에 남는다. [벌린 각, 빠르기]
    const spread = i => Math.min(1.15, Math.max(.08, .42 + (O[i][0] - .42) * .6 + wide * .6)), E = P.ears = on && P.ears ? P.ears : O.map((q, i) => [spread(i), 0]);
    E.forEach((s, i) => { for (let j = 0; j < n; j++) { s[1] += ((spread(i) - s[0]) * 64 - 14 * s[1]) * h; s[0] += s[1] * h; } });
    this.earOut = E.map((s, i) => [s[0], Math.max(-.35, Math.min(.35, -.11 * s[1] + (T[i][0] - O[i][0]) * .4))]); if (this.wing) this.earOut = [this.wing, this.wing];   // 큰 귀 부문의 춤: 귀를 박자에 맞춰 친다 (divshow.js)
    return O.map((q, i) => [Math.max(.08, q[0]), q[1], q[2], Math.max(-.5, Math.min(.5, (T[i][2] - q[1]) * 1.4)), Math.max(-.4, Math.min(.4, (T[i][0] - q[0]) * .9))]);
  }
  pose(x) {                                                        // 몸의 한 자리가 지금 화면 어디에 있고 어디를 보는지
    const c = this.col, xs = this.xs, i = Math.max(1, xs.findIndex(v => v >= x)), k = (x - xs[i - 1]) / (xs[i] - xs[i - 1]), g = n => c[i * 4 - 4 + n] + (c[i * 4 + n] - c[i * 4 - 4 + n]) * k;
    return [g(0), g(1), 0, g(2)];
  }
}
