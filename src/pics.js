// Flow(Nano Banana)로 그린 재료, 먹이, 물가 생물, 소품. 자리는 data/things.js, 그림은 art/flow/wc-things.webp
// 그림이 오는 중이면 비워 두고(Scenes.miss), 끝내 못 받았을 때만 코드 그림이 나온다
const Pics = (() => {
  const came = [];                                                // 두 모음 가운데 하나가 도착했을 때 부를 것
  const sheets = {}, small = new Map(), SAME = { bloodworm: 'mosq' };   // 물가의 장구벌레는 먹이의 장구벌레와 같은 그림
  function sheet(st, more) {
    if (!more && !sheets[st + 1]) sheet(st, 1); const file = st + ({ 30: '-odd', 42: '-catch', 6: '-spots', 7: '-fishbag', 8: '-school-things', 21: '-boon', 41: '-turf', 22: '-glass', 23: '-snow', 24: '-cook' }[more] || ['-things', '-more', '-place', '-sea', '-play'][more || 0]); if (more) st += more;
    if (sheets[st]) return sheets[st]; const i = sheets[st] = new Image();
    i.onload = () => { i.ok = 1; came.forEach(f => f()); Scenes.arrive(); }; i.onerror = () => { i.bad = 1; Scenes.arrive(); setTimeout(() => { delete sheets[st]; }, 20000); };
    i.src = `art/flow/${file}.webp`; return i;
  }
  const spot = (id, st) => THINGS[st][SAME[id] || id];
  // 푸른 벼: 누런 벼 그림의 색만 바꾼다. 붉은 습지의 풀숲과 눈 내린 풀숲도 같은 그림에 색만 입힌다
  const TINT = { ricegreen: ['rice', 'rgba(70,150,60,.5)'], leafgreen: ['mapleaf', 'rgba(104,152,70,.8)'], greenpile: ['leafpile', 'rgba(96,142,66,.62)'], fallbush: ['bush', 'rgba(190,112,44,.6)'], fallpad: ['pad', 'rgba(186,116,48,.62)'], redbush: ['bush', 'rgba(150,64,34,.66)'], frostbush: ['bush', 'rgba(226,236,242,.62)'], frostpandan: ['pandan', 'rgba(226,236,242,.5)'], frostfern: ['fern', 'rgba(226,236,242,.6)'], frostlily: ['l2', 'rgba(214,226,232,.55)'] };
  const bush = land => land === 'marsh' ? 'redbush' : land !== 'nipa' && land !== 'peat' && Core.S && Core.season() === 3 ? 'frostbush' : 'bush';   // 그 물가에 어울리는 풀숲
  const green = new Map(); function leafy(st, R, im, id) { let c = green.get(st + id); if (c) return c; c = document.createElement('canvas'); c.width = R[2]; c.height = R[3]; const q = c.getContext('2d'); q.drawImage(im, R[0], R[1], R[2], R[3], 0, 0, R[2], R[3]); q.globalCompositeOperation = 'source-atop'; q.fillStyle = TINT[id][1]; q.fillRect(0, 0, R[2], R[3]); green.set(st + id, c); return c; }
  // 가운데(foot이면 바닥 가운데)를 원점에 둔다. size는 긴 쪽의 길이. 그렸거나 오는 중이면 참
  function draw(g, id, size, { style = View.style, foot = 0, turn = 0 } = {}) {
    let R = spot(TINT[id] ? TINT[id][0] : id, style); if (!R) return false; if (!(size > 0)) return true; let im = sheet(style, R[4]); if (im.bad) return false; if (!im.ok) { Scenes.miss++; return true; }
    if (TINT[id]) { im = leafy(style, R, im, id); R = [0, 0, R[2], R[3]]; } const [x, y, w, h] = R, k = size / Math.max(w, h), W = w * k, H = h * k; g.save(); if (turn) g.rotate(turn);
    {                                                             // 작게 그릴 때 거칠지 않게 그 크기로 한 번 줄여 둔다
      const m = g.getTransform(), q = Math.min(w, Math.max(1, Math.ceil(W * Math.hypot(m.a, m.b) / 8) * 8)), key = id + q; let c = small.get(key);
      if (!c) { c = document.createElement('canvas'); c.width = q; c.height = Math.max(1, Math.round(q * h / w)); const z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(im, x, y, w, h, 0, 0, c.width, c.height); if (small.size > 240) small.delete(small.keys().next().value); small.set(key, c); }
      g.imageSmoothingEnabled = true; g.drawImage(c, -W / 2, foot ? -H : -H / 2, W, H);
    }
    g.restore(); return true;
  }
  // 그림 한 조각: { im, x, y, w, h }. 오는 중이면 0(miss를 센다), 못 받았으면 null
  function art(id, style = View.style) { const R = spot(id, style); if (!R) return null; const im = sheet(style, R[4]); if (im.bad) return null; if (!im.ok) { Scenes.miss++; return 0; } return { im, x: R[0], y: R[1], w: R[2], h: R[3] }; }
  // 가을의 풀밭: 초록만 골라 누렇게. 흙길, 돌, 꽃은 그대로 둔다
  const FALL = new Map(); function fall(id) {
    const a = art(id); if (!a || Core.season() !== 2) return a; let r = FALL.get(id); if (r) return r; const c = document.createElement('canvas'); c.width = a.w; c.height = a.h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h);
    try { const m = q.getImageData(0, 0, a.w, a.h), d = m.data; for (let i = 0; i < d.length; i += 4) { const R = d[i], G = d[i + 1], B = d[i + 2], k = Math.max(0, Math.min(1, (G - Math.max(R * .93, B)) / 16)) * .85; if (!k) continue; const L = R * .3 + G * .59 + B * .11, t = L / 255; d[i] += (Math.min(255, L * 1.24 + 10) - R) * k; d[i + 1] += (L * (.8 + t * .16) - G) * k; d[i + 2] += (L * (.34 + t * .36) - B) * k; } q.putImageData(m, 0, 0); } catch (e) { return a; }
    r = { im: c, x: 0, y: 0, w: a.w, h: a.h }; FALL.set(id, r); return r;
  }
  // 가로 세로를 따로 정해 가운데에 그린다. 그렸거나 오는 중이면 참
  function fit(g, id, x, y, w, h) { const a = art(id); if (a === null) return false; if (a) { g.save(); g.imageSmoothingEnabled = true; g.drawImage(a.im, a.x, a.y, a.w, a.h, x - w / 2, y - h / 2, w, h); g.restore(); } return true; }
  // 오른쪽을 보는 물고기를 세로로 잘라 꼬리부터 물결치게 그린다. len은 머리에서 꼬리까지, t는 박자, amp는 꼬리가 흔들리는 폭
  const wave = (g, id, len, t, amp = .07, n = 12) => {
    const a = art(id); if (a === null) return false; if (!a) return true; const k = len / a.w; g.save(); 
    for (let i = 0; i < n; i++) { const u = 1 - (i + .5) / n, x = i / n * a.w, w = a.w / n, m = .35; g.drawImage(a.im, a.x + x, a.y, Math.min(w + m, a.w - x), a.h, x * k - len / 2, -a.h * k / 2 + Math.sin(t - u * 1.9) * amp * len * u ** 1.5, (w + m) * k, a.h * k); } g.restore(); return true;
  };
  // 비스듬히 선 금고리의 반쪽. 뒤쪽 반은 어둡게 그려 물고기가 사이로 지나가게 한다. r은 고리의 세로 반지름
  const rings = new Map();
  function ring(g, x, y, r, front, tilt = .34) {
    const a = art('hoop'); if (a === null) return false; if (!a) return true; const D = 2, H = r * 2.3, W = r * 2.2 * tilt * 1.15, key = [View.style, Math.round(r), front ? 1 : 0, tilt].join(); let c = rings.get(key);
    if (!c) { c = document.createElement('canvas'); c.width = Math.max(4, Math.round(W * D)); c.height = Math.round(H * D); const q = c.getContext('2d'), h = c.width / 2; q.imageSmoothingQuality = 'high'; q.beginPath(); q.rect(front ? h : 0, 0, h, c.height); q.clip(); q.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, c.width, c.height); if (!front) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(110,62,14,.34)'; q.fillRect(0, 0, c.width, c.height); } if (rings.size > 40) rings.clear(); rings.set(key, c); }
    g.save(); g.imageSmoothingEnabled = true; g.drawImage(c, x - W / 2, y - r * 1.2, W, H); g.restore(); return true;
  }
  // 돌 상자. 바닥 가운데가 원점이다. open이면 같은 그림의 아래쪽 몸통에 젖혀진 뚜껑과 빈 속을 그린다. gold는 속에서 나오는 빛(0~1)
  function chest(g, size, open, gold = 0) {
    if (!open) return draw(g, 'stonechest', size, { foot: 1 }); const a = art('stonechest'); if (a === null) return false; if (!a) return true;
    const k = size / 150, P = (...L) => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }, ink = '#3a1a16', fill = (c, w, ...L) => { P(...L); g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); } };
    g.save(); g.translate(-75 * k, -143 * k); g.scale(k, k); g.lineJoin = 'round'; g.imageSmoothingEnabled = true;
    fill('#a39a7c', 5, [9, 68], [-7, 46], [-9, 22], [2, 4], [86, -22], [97, -8], [101, 16], [94, 42]);                       // 젖혀진 뚜껑의 등
    fill('#cfc4a4', 3, [9, 68], [3, 12], [87, -14], [94, 42]); fill('#5b4632', 2.5, [17, 59], [12, 19], [80, -2], [86, 38]);   // 테와 우묵한 안쪽
    g.fillStyle = '#8fa24a'; for (const [x, y, r] of [[-3, 30, 8], [40, -8, 9], [96, 4, 7]]) { g.beginPath(); g.ellipse(x, y, r, r * .5, -.3, 0, 7); g.fill(); }
    fill('#cfc4a4', 5, [9, 68], [94, 42], [143, 64], [59, 90]); fill('#33241c', 2.5, [22, 68], [92, 47], [130, 64], [60, 82]);
    if (gold > 0) { g.globalAlpha = gold; fill('#ffd966', 0, [22, 68], [92, 47], [130, 64], [60, 82]); g.globalAlpha = 1; }
    P([0, 65], [9, 68], [59, 90], [143, 64], [150, 61], [150, 143], [0, 143]); g.clip(); g.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, 150, 143); g.restore(); return true;
  }
  for (const k of ['item', 'critter']) { const old = Scenes[k]; Scenes[k] = (g, id, size, o = {}) => { if (!draw(g, id, size * .96, { style: o.style || 'wc' })) old(g, id, size, o); }; }
  return { draw, bush, chest, art, fall, fit, wave, ring, came, load: st => sheet(st), soak: k => { sheet(View.style, k).decode().catch(() => {}); }, ready: st => !!(sheets[st] && sheets[st].ok && sheets[st + 1] && sheets[st + 1].ok) };
})();
