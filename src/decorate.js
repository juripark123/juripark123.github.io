// 어항 꾸미기. 장식은 물속에서 가라앉아 바닥이나 다른 장식 위에 앉고, 아래쪽에 놓을수록 앞으로 나온다
// 저장: Core.S.tanks[베타 id] = { items: [{ id, x, y, s, flip, n, k, on }], floor, water }
//   x, y는 화면 비율(바닥 가운데), s는 화면 너비에 대한 크기. n이 없는 장식은 예전 저장이라 손대기 전까지 그 자리에 그대로 그린다
//   k는 어항 안 번호, on은 밑에 받치고 있는 장식의 번호
const Decorate = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), BACK = .79, FRONT = .955, NEAR = .885, MAX = 18;
  const plain = id => id.split('~')[0], skin = i => i.v ? i.id + '~' + i.v : i.id;   // skin: 그림 이름. 수초는 모습(v)마다 그림이 다르다
  const info = id => DECOR.find(d => d.id === plain(id)) || { id, name: id, cat: 'deco', size: .3 };
  const CATS = [['plant', '수초'], ['stone', '돌'], ['wood', '나무'], ['home', '집'], ['deco', '장식'], ['floor', '바닥'], ['water', '배경지'], ['light', '조명']];
  const LIKES = { calm: 'plant', curious: 'deco', shy: 'home', brave: 'stone', glut: 'wood' };                    // 성격마다 좋아하는 칸
  const tankOf = items => S() && (Object.values(S().tanks).find(t => t.items === items) || (typeof Birthday !== 'undefined' && Birthday.dressed(items)) || (typeof Visit !== 'undefined' && Visit.dressed(items)) || (typeof Expo !== 'undefined' && Expo.dressed(items)) || undefined);
  const by = (T, k) => T.items.find(i => i.k === k), root = (T, i) => { let n = 0; while (i.on && by(T, i.on) && n++ < 20) i = by(T, i.on); return i; }, kids = (T, i) => T.items.filter(x => x.on && x.on === i.k).flatMap(x => [x, ...kids(T, x)]);
  const depth = y => clamp((y - BACK) / (FRONT - BACK), 0, 1), px = () => View.style === 'px';
  // 화면에서의 크기. 뒤에 있으면 작고 앞에 있으면 크다
  const sizeOf = (T, i, st) => i.s * (st.u || st.w) * (i.n && !info(i.id).base ? .82 + .3 * depth(root(T, i).y) : 1);
  const used = id => Object.values(S().tanks).reduce((n, t) => n + t.items.filter(i => i.id === id).length, 0), left = id => ed && ed.X ? ed.X.left(id) : (S().decor[id] || 0) - used(id);
  const sorted = T => T.items.map((i, n) => { const r = root(T, i); let up = 0, j = i; while (j !== r && up < 20) { j = by(T, j.on); up++; } return [i, (info(r.id).base ? 0 : r.y) + up * .0005 + n * 1e-6]; }).sort((a, b) => a[1] - b[1]).map(x => x[0]);

  // ---------- 그리기 ----------
  const sprites = new Map(), BOX = [-.68, -1.28, 1.36, 1.42]; let seen = '';
  function sprite(id, size, q, tint) {                             // 장식 하나를 물빛과 어둠까지 입혀 한 번만 그린다
    size = Math.round(size / 2) * 2; const key = [View.style, id, size, q, tint].join(); let c = sprites.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(BOX[2] * size * q)); c.height = Math.max(1, Math.ceil(BOX[3] * size * q)); const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = !px(); g.setTransform(q, 0, 0, q, -BOX[0] * size * q, -BOX[1] * size * q); try { Scenes.decor(g, id, size, { style: View.style }); } catch (e) {}
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; for (const t of tint.split('/')) if (t) { g.fillStyle = t; g.fillRect(0, 0, c.width, c.height); }
    if (sprites.size > 160) sprites.delete(sprites.keys().next().value); sprites.set(key, c); return c;
  }
  // 코드로 그리는 추가 장식. 그림 파일이 생기기 전까지 쓴다
  const EXTRA = { bond(g) { if (Pics.draw(g, 'bond', 96, { foot: 1 })) return;
    const hrt = (x, y, k) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 62 * k, y - 34 * k, x - 46 * k, y - 84 * k, x - 17 * k, y - 76 * k); g.quadraticCurveTo(x - 4 * k, y - 73 * k, x, y - 58 * k); g.quadraticCurveTo(x + 5 * k, y - 75 * k, x + 20 * k, y - 76 * k); g.bezierCurveTo(x + 48 * k, y - 80 * k, x + 60 * k, y - 32 * k, x, y); g.closePath(); };
    for (const [x, y, a, b, c] of [[-26, -5, 17, 8, '#a9a49d'], [26, -5, 19, 9, '#c4bfb4'], [0, -4, 16, 7, '#8f9aa0']]) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = '#4a3a3a'; g.lineWidth = 1.6; g.stroke(); }
    hrt(0, -6, 1.05); const e = g.createRadialGradient(-20, -66, 4, 0, -44, 62); e.addColorStop(0, '#ffd9cc'); e.addColorStop(.45, '#ea8c7e'); e.addColorStop(1, '#b8545c'); g.fillStyle = e; g.fill(); g.strokeStyle = '#6b3338'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.ellipse(-24, -64, 10, 5.5, -.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
  } };
  // Flow로 그린 장식 모음. 아직 읽는 중이면 코드 그림이 나오고, 다 읽으면 다시 그린다
  const sheets = {}, sheetOf = style => { if (!sheets[style]) { const i = sheets[style] = new Image(), [st, two] = style.split('-'); const done = () => { sprites.clear(); dirty = true; if (ed) ed.redraw(); Scenes.arrive(); }; i.onload = () => { i.ok = 1; if (window.stage) for (const c of [stage.decoB, stage.decoF]) Scenes.soft(c); done(); }; i.onerror = () => { i.bad = 1; setTimeout(() => { delete sheets[style]; }, 20000); done(); }; i.src = `art/flow/${st}-decor${two || ''}.webp`; } return sheets[style] && sheets[style].ok ? sheets[style] : null; };
  const artOf = (id, style = View.style) => { const A = DECOR_ART[style] || {}; return A[id] || A[plain(id)]; }, tall = id => { const a = artOf(id); return a ? a[5] / 100 : 1; };
  // 보통 모습에 견준 너비와 높이. 위에 올릴 자리와 그늘이 따라 바뀐다
  const grown = i => { if (!i.v) return [1, 1]; const a = artOf(skin(i)), b = artOf(i.id); return a && b ? [a[4] / b[4], a[5] / b[5]] : [1, 1]; }, ledgeOf = i => { const l = info(i.id).ledge, [u, v] = grown(i); return l && [l[0] * u, l[1] * v]; };
  { const old = Scenes.decor; Scenes.decor = (g, id, size, o = {}) => {
    const A = artOf(id, o.style || 'wc'), file = (o.style || 'wc') + (A && A[6] ? '-' + A[6] : ''), im = A && sheetOf(file); if (A && !im && !(sheets[file] || {}).bad) { Scenes.miss++; if (!o.now) return; } if (im) { const k = size / 100, w = A[4] * k, h = A[5] * k; g.save(); if (o.style === 'px') g.imageSmoothingEnabled = g.canvas.width < 1e4 && Math.abs(g.getTransform().a) * w < A[2] * .8; else { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; } g.drawImage(im, A[0], A[1], A[2], A[3], -w / 2, -h + (info(id).base ? 0 : 3 * k), w, h); g.restore(); return; }
    if (!EXTRA[id] && !Scenes.DECOR.includes(id)) return; if (!EXTRA[id]) return old(g, id, size, o); const P = o.style === 'px', k = P ? .5 : Math.max(1, Math.min(3, window.devicePixelRatio || 1)), c = document.createElement('canvas'); c.width = Math.ceil(BOX[2] * size * k); c.height = Math.ceil(BOX[3] * size * k); const x = c.getContext('2d'), u = size / 100 * k; x.setTransform(u, 0, 0, u, -BOX[0] * size * k, -BOX[1] * size * k); EXTRA[id](x); if (P) { const im = x.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i + 3] > 110 ? 255 : 0; for (let n = 0; n < 3; n++) d[i + n] = Math.round(d[i + n] / 36) * 36; } x.putImageData(im, 0, 0); } g.save(); g.imageSmoothingEnabled = !P; g.drawImage(c, BOX[0] * size, BOX[1] * size, c.width / k, c.height / k); g.restore(); }; }
  const HAZE = { '': ['203,226,216', '58,148,160'], clear: ['206,230,226', '70,160,176'], dusk: ['240,205,176', '196,120,110'], deep: ['86,122,150', '28,66,110'], field: ['214,216,176', '96,150,120'], canal: ['50,74,84', '26,52,66'] };
  // 베타가 안에 들어갔을 때 베타 앞에 남는 부분. 자리는 장식 그림의 너비와 높이에 대한 비율이고, 구멍은 뺀다
  const poly = (g, p) => p.forEach(([x, y], n) => n ? g.lineTo(x, y) : g.moveTo(x, y)), hole = (g, x, y, a, b) => { g.moveTo(x + a, y); g.ellipse(x, y, a, b, 0, 0, TAU); };
  const cave = (cx, cy, a, b, tilt = 0) => g => { g.moveTo(-.1, -.1); g.lineTo(cx, -.1); g.ellipse(cx, cy, a, b, tilt, -Math.PI / 2, Math.PI / 2, true); g.lineTo(cx, 1.1); g.lineTo(-.1, 1.1); g.closePath(); };   // 오른쪽으로 난 둥근 입구의 왼쪽 몸통
  const SHELL = {
    claypot: cave(.745, .495, .2, .45, .06), cavewood: cave(.8, .63, .15, .3), mopani: cave(.77, .47, .16, .42), floatlog: cave(.83, .62, .135, .36), barrel: cave(.62, .675, .115, .25),
    mossbowl: g => { g.moveTo(-.1, .17); g.lineTo(.19, .17); g.quadraticCurveTo(.22, .33, .52, .33); g.quadraticCurveTo(.82, .33, .85, .17); g.lineTo(1.1, .17); g.lineTo(1.1, 1.1); g.lineTo(-.1, 1.1); g.closePath(); },
    pot: g => { g.moveTo(-.1, -.1); g.lineTo(.765, -.1); g.ellipse(.765, .415, .115, .315, 0, -Math.PI / 2, Math.PI / 2, true); g.lineTo(.765, 1.1); g.lineTo(-.1, 1.1); g.closePath(); },
    cup: g => { g.moveTo(-.1, .16); g.lineTo(.01, .16); g.quadraticCurveTo(.4, .36, .79, .18); g.lineTo(1.1, .12); g.lineTo(1.1, 1.1); g.lineTo(-.1, 1.1); },
    boat: g => poly(g, [[-.1, .45], [.02, .5], [.19, .6], [.52, .63], [.65, .54], [.89, .28], [1, .14], [1.1, .14], [1.1, 1.1], [-.1, 1.1]]),
    nest: g => { g.moveTo(-.1, .28); g.lineTo(.16, .28); g.quadraticCurveTo(.24, .53, .5, .53); g.quadraticCurveTo(.76, .53, .85, .28); g.lineTo(1.1, .28); g.lineTo(1.1, 1.1); g.lineTo(-.1, 1.1); g.closePath(); hole(g, .715, .67, .11, .13); },
    stump: g => { poly(g, [[-.1, .1], [.25, .06], [.31, .15], [.45, .17], [.6, .16], [.76, .06], [1.1, .1], [1.1, 1.1], [-.1, 1.1], [-.1, .1]]); hole(g, .445, .54, .1, .135); },
    pavilion: g => { g.rect(-.1, -.1, 1.2, 1.2); poly(g, [[.2, .47], [.36, .47], [.36, .74], [.2, .68]]); g.closePath(); poly(g, [[.45, .47], [.79, .47], [.79, .79], [.45, .88]]); },
    bridge: g => poly(g, [[.32, .35], [.42, .33], [.55, .2], [.7, .16], [.92, .11], [1.1, .11], [1.1, 1.1], [.32, 1.1]]),
    ring: g => g.rect(-.1, -.1, .6, 1.2),
    coco: g => { g.moveTo(-.1, -.1); g.lineTo(.68, -.1); g.lineTo(.68, .39); g.quadraticCurveTo(.54, .42, .53, 1); g.lineTo(.53, 1.1); g.lineTo(-.1, 1.1); g.closePath(); },
    gourd: g => { g.moveTo(-.1, -.1); g.lineTo(.695, -.1); g.ellipse(.695, .76, .165, .13, 0, -Math.PI / 2, Math.PI / 2, true); g.lineTo(.695, 1.1); g.lineTo(-.1, 1.1); g.closePath(); },
    hollow: g => { g.moveTo(-.1, -.1); g.lineTo(.84, -.1); g.ellipse(.84, .63, .185, .34, .12, -Math.PI / 2, Math.PI / 2, true); g.lineTo(.8, 1.1); g.lineTo(-.1, 1.1); g.closePath(); },
    well: g => { g.moveTo(-.1, .16); g.lineTo(.17, .16); g.quadraticCurveTo(.2, .29, .51, .29); g.quadraticCurveTo(.83, .29, .86, .16); g.lineTo(1.1, .16); g.lineTo(1.1, 1.1); g.lineTo(-.1, 1.1); g.closePath(); },
    boot: g => { g.moveTo(-.1, .05); g.lineTo(.03, .05); g.quadraticCurveTo(.24, .16, .44, .07); g.lineTo(.56, .03); g.lineTo(1.1, .03); g.lineTo(1.1, 1.1); g.lineTo(-.1, 1.1); g.closePath(); },
  };
  const artBox = (id, z) => { const A = artOf(id), k = z / 100, w = A ? A[4] * k : z, h = A ? A[5] * k : z; return [-w / 2, 3 * k - h, w, h]; };
  function frontOnly(g, id, z) { const [x, y, w, h] = artBox(id, z); g.save(); g.translate(x, y); g.scale(w, h); g.beginPath(); SHELL[id](g); g.restore(); g.clip('evenodd'); }
  const moves = new Map(), glad = [];                              // 떨어지는 중인 장식, 떠오르는 하트
  // 베타가 건드린 장식. kind: 없으면 흔들흔들, glint 반짝, glow 환해짐
  const felt = new Map(), touch = (st, i, dir, kind) => { felt.set(i, { t: st.t, dir, kind }); }, feel = (st, i) => { const f = felt.get(i); if (!f) return null; const e = st.t - f.t; if (e < 0 || e > (f.kind === 'glow' ? 6 : 2.6)) { felt.delete(i); return null; } return { ...f, e }; };
  let wait = 0, shown = true, dirty = true;
  // 꾸밀 때 고른 장식을 가리는 앞의 것만 잠깐 흐리게. 어항을 고르거나 만지는 동안이고, 옮기고 나면 곧 제 모습으로 돌아온다
  const CLEAR = .24, dims = new Map(); let veilC = null;
  function solid(id) { const c = sprite(id, 48, 1, '/'); if (!c.solid) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; c.solid = new Uint8Array(c.width * c.height); for (let n = 0; n < c.solid.length; n++) c.solid[n] = d[n * 4 + 3] > 60; } return c; }
  function covers(T, a, b, st) {                                   // 앞의 a가 뒤의 b를 눈에 띄게 가리는가
    const A = solid(skin(a)), B = solid(skin(b)), za = sizeOf(T, a, st), zb = sizeOf(T, b, st), w = B.width, h = B.height; let n = 0, all = 0;
    for (let v = 0; v < h; v += 2) for (let u = 0; u < w; u += 2) if (B.solid[v * w + u]) { all++; const x = b.x * st.W + (u / w * BOX[2] + BOX[0]) * zb * (b.flip ? -1 : 1), y = b.y * st.H + (v / h * BOX[3] + BOX[1]) * zb, p = Math.floor(((x - a.x * st.W) * (a.flip ? -1 : 1) / za - BOX[0]) / BOX[2] * w), q = Math.floor(((y - a.y * st.H) / za - BOX[1]) / BOX[3] * h); if (p >= 0 && q >= 0 && p < w && q < h && A.solid[q * w + p]) n++; }
    return n > all * .04;
  }
  function veil(T, L, st, dt) {                                    // 장식마다 지금 얼마나 또렷한지 dims에 적는다. 아직 바뀌는 중이면 true
    const s = ed && ed.T === T && ed.clear && ed.sel, at = s ? L.indexOf(s) : -1; if (at < 0 && !dims.size) return false; const own = at < 0 ? [] : kids(T, s), hide = new Set(at < 0 ? [] : L.filter((i, n) => n > at && !own.includes(i) && covers(T, i, s, st))), low = 1 - (1 - CLEAR) ** (1 / Math.max(1, hide.size)); let go = false;   // 여러 겹이어도 합쳐서 CLEAR만큼만 가린다
    for (const i of L) { const to = hide.has(i) ? low : 1, was = dims.get(i) ?? 1, v = st.calm ? to : was + clamp(to - was, -dt * 6, dt * 6); if (v !== to) go = true; if (v === 1) dims.delete(i); else dims.set(i, v); }
    for (const i of [...dims.keys()]) if (!L.includes(i)) dims.delete(i); return go;
  }
  Pics.came.push(() => { sprites.clear(); dirty = true; });
  // 둘째, 셋째 모습(이름~1, ~2)은 첫 모습과 다른 그림 파일에 있어, 처음 보이는 순간에 받으면 늦게 뜬다. 그 파일들을 미리 받는다
  // ids를 안 주면 가게의 "세 모습" 줄에 나오는 다섯 가지. slow면 하나씩 차례로, bare면 첫 모습만 받는다
  const LEGEND = ['crown', 'house', 'seiryu', 'bonsai', 'lily'], fetchLooks = async (st, ids = LEGEND, slow, bare) => {
    const L = [...new Set(ids.flatMap(id => bare ? [id] : [id, id + '~1', id + '~2']).map(id => DECOR_ART[st][id]).filter(Boolean).map(A => st + (A[6] ? '-' + A[6] : '')))];
    for (const k of L) { if (slow && View.style !== st) return; if (sheetOf(k) || !sheets[k]) continue; if (slow) await new Promise(ok => { sheets[k].addEventListener('load', ok); sheets[k].addEventListener('error', ok); }); }
  };
  const beds = {}, bedOf = st => { if (beds[st]) return beds[st]; const i = beds[st] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); if (window.stage && stage.backdrop && tankOf(stage.items)) stage.backdrop(); }; i.onerror = () => { i.bad = 1; }; i.src = `art/flow/${st}-floors.webp`; return i; }, BED = ['white', 'black', 'soil', 'pink', 'pebble', 'grass'];
  function paint(st, dt = 0) {                                     // stage.show가 부른다. 뒤 장식은 베타 뒤, 앞 장식은 베타 앞
    const T = tankOf(st.items), on = !!(T && T.items.length && Scenes.decor);
    if (!on) { if (shown) for (const c of [st.decoB, st.decoF]) { c.width = c.height = 1; c.style.display = 'none'; } shown = false; return; }   // 빈 화면 두 겹을 폰이 겹쳐 그리지 않게 치운다
    const busy = moves.size || (ed && ed.drag); wait -= dt; if (!busy && !dirty && shown && (st.calm || wait > 0)) return; wait = .032; if (!shown) st.decoB.style.display = st.decoF.style.display = ''; shown = true;   // 1초에 30번이면 충분하다
    const q = px() ? .5 : Math.min(2, window.devicePixelRatio || 1), w = Math.round(st.w * q), h = Math.round(st.h * q), G = [st.decoB, st.decoF].map(c => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(q, 0, 0, q, -st.cam[0] * q, -st.cam[1] * q); g.imageSmoothingEnabled = !px(); return g; });
    const t = st.calm ? 0 : st.t, hz = (HAZE[T.water || ''] || HAZE[''])[px() ? 1 : 0], night = S().slot === 3;
    const ov = st.over && st.over.a > .02 && T.items.includes(st.over.i) ? st.over : null; dirty = false; let past = false; const L = sorted(T); if (veil(T, L, st, .032)) dirty = true;                      // 베타가 뒤로 들어간 장식부터는 베타 앞에도 겹쳐 그린다
    for (const i of L) {
      const dim = dims.get(i) ?? 1, d = info(i.id), r = root(T, i), z = sizeOf(T, i, st), dep = i.n && !d.base ? depth(r.y) : .8, ahead = i.n && !d.base && r.y >= NEAR, a = moves.get(i.k), fl = feel(st, i); if (ov && (i === ov.i || r === ov.i)) past = true;
      let x = i.x * st.W, y = i.y * st.H + (st.ebb && d.base === 'top' ? st.ebb - TANK.top * st.H : 0), sq = 1; if (a && i.k) { const e = (st.t - a.t) / a.d; if (e >= 1) { sq = 1 - Math.sin(Math.min(1, (st.t - a.t - a.d) / .22) * Math.PI) * .1; if (!a.hit) { a.hit = 1; land(st, i, z); } if (st.t - a.t - a.d > .22) moves.delete(i.k); } else { y = a.y * st.H + (y - a.y * st.H) * e * e; x += Math.sin(e * 7) * 5 * (1 - e); } }
      const haze = Math.round((1 - dep) * 4) / 4 * (px() ? .32 : .18), tint = [haze ? `rgba(${hz},${haze.toFixed(3)})` : '', d.glow && night ? '' : st.shade || ''].join('/'), c = sprite(skin(i), z, q, tint);
      const cutIn = ov && ov.part && i === ov.i && SHELL[i.id];           // 들어간 장식은 앞부분만 베타 앞에 남긴다
      for (const g of cutIn && ahead ? G : ahead ? [G[1]] : past && (!d.base || cutIn) ? G : [G[0]]) { const twin = (!ahead || cutIn) && g === G[1]; g.globalAlpha = (twin ? ahead ? 1 : ov.a : 1) * dim;
      if (!twin && !d.base && i.y > BACK - .02 && !a) { g.save(); g.translate(x, y); g.scale(1, .16); g.fillStyle = px() ? 'rgba(10,26,40,.3)' : 'rgba(58,60,56,.2)'; g.beginPath(); g.arc(0, 0, z * .42 * Math.min(1.2, grown(i)[0]), 0, TAU); g.fill(); g.restore(); }
      g.save(); g.translate(x, y); g.scale(i.flip ? -1 : 1, 1); if (twin && cutIn) frontOnly(g, i.id, z); if (sq !== 1) g.scale(2 - sq, sq);
      if (fl && !fl.kind && !kids(T, i).length) { const v = d.base === 'top' ? -z * tall(skin(i)) : 0; g.translate(0, v); g.rotate(Math.sin(fl.e * 8.5) * Math.exp(-fl.e * 1.9) * .2 * (fl.dir || 1) * (i.flip ? -1 : 1)); g.translate(0, -v); }
      const bx = BOX[0] * z, bh = BOX[3] * z, by0 = BOX[1] * z, bw = BOX[2] * z;
      if (d.sway && !st.calm) {                                    // 가로로 얇게 잘라 물결처럼 민다. 베타가 지나가면 밀려난다
        const m = st.me, dx = m ? (x - m.x) / (st.w * .3) : 9, dy = m ? (y - z * .6 - m.y) / (st.w * .4) : 9, push = m && !st.hideMe ? Math.exp(-dx * dx - dy * dy) * clamp(m.vx / 60, -1, 1) * z * .13 * (i.flip ? -1 : 1) : 0, n = px() ? Math.ceil(c.height / 3) : 18, sh = c.height / n, top = d.base === 'top', V = dim < 1 ? layer(z, q) : g;   // 흐릴 때는 조각이 겹친 자리가 줄로 보이지 않게 따로 모아 한 번에 얹는다
        for (let k = 0; k < n; k++) { const v = (k + .5) / n, u = clamp(top ? v : 1 - v - .1, 0, 1); let o = (Math.sin(t * 1.15 + x * .02 - u * 2.6) * z * .045 * d.sway + push) * u ** 1.5; if (px()) o = Math.round(o * q) / q; V.drawImage(c, 0, k * sh, c.width, sh, bx + o, by0 + bh * k / n, bw, bh / n + (px() ? 0 : .4)); }
        if (V !== g) g.drawImage(veilC, bx - z * .3, by0, bw + z * .6, bh);
      } else g.drawImage(c, bx, by0, bw, bh);
      if (i.id === 'sign' && artOf('sign') && st.f) { const n = nameOfFish(st.f).slice(0, 8), h = artOf('sign')[5] / 100; g.save(); g.scale(i.flip ? -1 : 1, 1); g.translate(0, -h * .66 * z); g.rotate(i.flip ? -.05 : .05); g.font = `700 ${Math.min(z * .2, z * .74 / Math.max(2, n.length))}px ${px() ? 'Galmuri11' : "'Gowun Batang',serif"}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a2c1c'; g.fillText(n, 0, 0); g.restore(); }
      const lit = fl && fl.kind === 'glow' ? Math.sin(Math.min(1, fl.e / 6) * Math.PI) : 0; if (d.glow) { const R = z * (night ? 1.05 : .5) * (1 + Math.sin(t * 2.1 + x) * .05) * (1 + .4 * lit), [u, v] = d.glow, gr = g.createRadialGradient(u * z, v * z, 0, u * z, v * z, R), k = [.3, .22, .42, .62][S().slot] * (1 + lit * .9); c3 = d.tint || '255,204,120'; gr.addColorStop(0, `rgba(${c3},${k})`); gr.addColorStop(.35, `rgba(${c3},${k * .4})`); gr.addColorStop(1, `rgba(${c3},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(u * z - R, v * z - R, R * 2, R * 2); }
      if (fl && fl.kind === 'glint') { const q = Math.sin(Math.min(1, fl.e / 1.3) * Math.PI); if (q > 0 && fl.e < 1.3) { g.fillStyle = '#fffdf0'; g.globalAlpha *= q; for (const [u, v, k] of [[-.26, .72, 1], [.24, .8, .7], [.06, .4, .85]]) star(g, u * z, -v * z * tall(skin(i)), z * .13 * k * q); } }
      g.restore(); g.globalAlpha = 1; }
    }
  }
  function layer(z, q) { const c = veilC ||= document.createElement('canvas'); c.width = Math.ceil((BOX[2] + .6) * z * q); c.height = Math.ceil(BOX[3] * z * q); const g = c.getContext('2d'); g.imageSmoothingEnabled = !px(); g.setTransform(q, 0, 0, q, -(BOX[0] - .3) * z * q, -BOX[1] * z * q); return g; }
  function star(g, x, y, r) { if (px()) { const u = 2; r = Math.max(u * 2, Math.round(r / u) * u); g.fillRect(x - r, y - u / 2, r * 2, u); g.fillRect(x - u / 2, y - r, u, r * 2); return; } g.beginPath(); for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4, q = n % 2 ? r * .22 : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); }
  function land(st, i, z) { if (info(i.id).base) return; const c = { white: '#efe4cc', black: '#59606b', soil: '#87664a', pink: '#f0c9b8', grass: '#8fae5c' }[(tankOf(st.items) || {}).floor] || '#dccba6'; for (let n = 0; n < 9; n++) { const s = n % 2 ? 1 : -1; st.bits.push({ x: i.x * st.W + s * z * .25, y: i.y * st.H, vx: s * (20 + Math.random() * 60), vy: -12 - Math.random() * 26, r: 1.5 + Math.random() * 2.5, life: .8, k: 1.3, col: c }); } Sound.pop(); Sound.buzz(10); }

  // ---------- 유리 어항 ----------
  const RND = n => () => (n = Math.imul(n ^ n >>> 15, 1 | n), n ^= n + Math.imul(n ^ n >>> 7, 61 | n), ((n ^ n >>> 14) >>> 0) / 4294967296);
  // 어항은 앞에서 들여다본 유리 상자다. 뒤 유리는 앞 유리보다 조금 작고, 배경지는 뒤 유리에 붙는다. 배경지가 없으면 방이 흐릿하게 비친다
  const TANK = { rim: .078, top: .14, back: BACK - .012, foot: .985 };
  // 배경지: [그림 파일, 그림에서 쓸 위쪽 끝, 아래쪽 끝, 덮는 물빛, 가로로 여러 장이 붙은 그림이면 몇 장인지, 그 가운데 몇째인지(없으면 맨 왼쪽)]. 그림이 없는 것은 색 필름 [위 색, 아래 색]
  const POSTER = {
    hill: ['water-tank', .02, .8], clear: ['tank-clear', 0, .8], dusk: ['tank-dusk', 0, .8], deep: ['tank-deep', 0, .8], field: ['water-field', 0, .82], canal: ['water-canal', .12, .86],
    forest: ['forest', 0, .62, '34,70,64,.2'], lake: ['lake', .02, .62, '30,50,110,.12'], bloom: ['field3', .14, .74, '196,232,226,.24'], marsh: ['marsh', .1, .7, '244,214,180,.2'],
    rock: ['poster-rock', 0, 1, '205,222,236,.16'], root: ['poster-root', 0, 1, '240,222,192,.16'], jungle: ['poster-jungle', 0, 1], coral: ['poster-coral', 0, 1],
    paddy: ['lotus', .1, .68, '150,206,190,.26'], rice: ['field1', .2, .62], reed: ['farm', .34, .9, '', 3, 1], nipa: ['nipa', .08, .64, '150,190,140,.26'], peat: ['peat', 0, .56, '84,48,22,.36', 4], stream: ['falls', 0, .58, '60,120,104,.26'],
  };
  const FILM = { black: ['#39434b', '#12181d'], blue: ['#7cc6e4', '#1f5f9c'], clear: ['#d9f1ea', '#a9d7d2'], dusk: ['#f8cfae', '#b9758c'], deep: ['#2f6f94', '#12305a'] };
  const TINT = { '': ['214,240,235,.5', '138,200,196,.46'], black: ['120,170,180,.1', '20,40,50,.1'], deep: ['60,130,170,.12', '16,44,90,.16'], dusk: ['255,214,170,.12', '150,80,110,.14'], lake: ['110,130,210,.12', '30,40,110,.16'], forest: ['150,200,160,.12', '20,60,50,.14'] };
  const LIGHT = { warm: '255,214,140', white: '236,250,255', moon: '120,170,255', rose: '255,150,170' };
  const pics = {}, pic = name => { const k = View.style + '-' + name; if (!pics[k]) { const i = pics[k] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); if (window.stage && (stage.glass || window.place === 'room')) stage.backdrop(); if (ed) ed.redraw(); }; i.src = `art/flow/${k}.webp`; } return pics[k].ok ? pics[k] : null; };
  const rooms = {}; function room(g, x, y, w, h) {                  // 유리 너머의 우리 집. 창밖은 지금 계절이다. 작게 줄였다 늘려 흐릿하게 만든다
    const P = px(), st = View.style, se = Core.S ? Core.season() : 0, s = st + se, far = Wide.beyond(g, x, y, w, h, pic); if (far) return; if (!rooms[s]) { let im = pic('home'); if (im) im = Scenes.inSeason(im, st + '-home', se, 'home'); if (!im) { const e = g.createLinearGradient(0, y, 0, y + h); e.addColorStop(0, '#d9c19a'); e.addColorStop(1, '#b8946a'); g.fillStyle = e; g.fillRect(x, y, w, h); return; }
      const c = rooms[s] = document.createElement('canvas'); c.width = P ? 90 : 120; c.height = P ? 180 : 240; const q = c.getContext('2d'), a = document.createElement('canvas'); a.width = c.width * 2; a.height = c.height * 2; const b = a.getContext('2d'); b.imageSmoothingQuality = q.imageSmoothingQuality = 'high'; b.drawImage(im, 196, 130, 262, 524, 0, 0, a.width, a.height); b.fillStyle = 'rgba(255,250,236,.16)'; b.fillRect(0, 0, a.width, a.height); q.drawImage(a, 0, 0, c.width, c.height); if (!P) { b.drawImage(c, 0, 0, a.width / 2.4, a.height / 2.4); q.drawImage(a, 0, 0, a.width / 2.4, a.height / 2.4, 0, 0, c.width, c.height); } }
    const c = rooms[s], k = Math.max(w / c.width, h / c.height), sw = w / k, sh = h / k; g.save(); g.imageSmoothingEnabled = !P; g.imageSmoothingQuality = 'high'; g.drawImage(c, (c.width - sw) / 2, 0, sw, sh, x, y, w, h); g.restore();
  }
  function poster(g, id, x, y, w, h) {                             // 배경지 한 장. 붙였으면 true
    const A = POSTER[id], F = FILM[id]; if (!A && !F) return false; const im = A && pic(A[0]);
    if (!im) { const C = F || ['#cfe6de', '#8fbcb4'], e = g.createLinearGradient(0, y, 0, y + h); e.addColorStop(0, C[0]); e.addColorStop(1, C[1]); g.fillStyle = e; g.fillRect(x, y, w, h); return true; }
    const y0 = im.height * A[1], ih = im.height * (A[2] - A[1]), iw = im.width / (A[4] || 1), k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k; g.save(); g.imageSmoothingEnabled = !px(); g.drawImage(im, iw * (A[5] || 0) + (iw - sw) / 2, y0 + (ih - sh) * .7, sw, sh, x, y, w, h); if (A[3]) { g.fillStyle = `rgba(${A[3]})`; g.fillRect(x, y, w, h); } g.restore(); return true;
  }
  const quad = (g, ...p) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
  // 유리 상자 안: 방, 물, 배경지, 바닥. 배경지는 좌우 끝까지 꽉 찬다. 목록의 작은 어항도 같은 그림을 쓴다
  // 방에 놓인 작은 어항(glass 3, 내 방과 주방). 거실의 유리 어항과 같은 그림이고, 방 그림이 물 너머로 그대로 비친다. 왼쪽 반이 물과 바닥, 오른쪽 반이 앞 유리
  const RIM = .03, half = (g, im, n, w, h) => { const a = im.width / 2; g.imageSmoothingEnabled = !px(); g.drawImage(im, n * a, 0, a, im.height, 0, h * RIM, w, h * (1 - RIM)); };
  function small(st, g) {
    const im = pic('smalltank'), T = tankOf(st.items) || { items: [] }, W = st.W, H = st.H, id = T.water || '', wy = TANK.top * H; if (!im) return; g.save(); g.beginPath(); g.rect(W * .02, H * RIM, W * .96, H); g.clip(); half(g, im, 0, W, H);
    if (id) { g.globalAlpha = .92; poster(g, id, 0, wy, W, H * BACK - wy); g.globalAlpha = 1; } if (TINT[id]) { const e = g.createLinearGradient(0, wy, 0, H), t = id ? TINT[id] : ['206,238,236,.2', '96,184,190,.22']; e.addColorStop(0, `rgba(${t[0]})`); e.addColorStop(1, `rgba(${t[1]})`); g.fillStyle = e; g.fillRect(0, wy, W, H - wy); }
    floor(st, g); Tea.tint(g, T, W, H, wy); if (T.light) beam(g, T.light, W, H); g.restore();
  }
  function tank(st, g) {
    if (st.glass === 3) return small(st, g);
    const T = tankOf(st.items) || { items: [] }, id = T.water || '', W = st.W, H = st.H, L = TANK, back = L.rim * H + H * .018, wy = L.top * H, by = L.back * H;
    const y0 = st.glass === 1 && st.y0 || 0; if (st.glass === 2 || y0) { g.beginPath(); g.rect(0, L.rim * H - 2, W, H); g.clip(); } if (y0) { behind(st, L.rim * H + y0 + 4); seat(T, st); } room(g, 0, -y0, W, H + y0); if (poster(g, id, 0, back, W, by - L.rim * H + H * .012)) { g.fillStyle = 'rgba(40,60,60,.16)'; g.fillRect(0, back, W, (L.top - L.rim) * H - H * .006); }
    const tint = TINT[id] || ['206,238,232,.12', '110,180,180,.14'], e = g.createLinearGradient(0, wy, 0, H); e.addColorStop(0, `rgba(${tint[0]})`); e.addColorStop(1, `rgba(${tint[1]})`); g.fillStyle = e; g.fillRect(0, wy, W, H - wy);
    g.save(); floor(st, g); const sh = g.createLinearGradient(0, by - H * .01, 0, by + H * .05); sh.addColorStop(0, 'rgba(40,60,56,.3)'); sh.addColorStop(1, 'rgba(40,60,56,0)'); g.fillStyle = sh; g.fillRect(0, by - H * .01, W, H * .06); g.restore();
    Tea.tint(g, T, W, H, wy); if (T.light) beam(g, T.light, W, H);
  }
  // 어항 위쪽의 방. 어항 안에 비치는 방과 이어지게 같은 자리로 그린다
  function behind(st, h) { const s = document.querySelector('#scene'); if (!s) return; let c = s.querySelector('.tankroom'); if (!c) { c = document.createElement('canvas'); c.className = 'tankroom'; s.prepend(c); } const q = px() ? 1 : 1.5; c.width = Math.round(st.w * q); c.height = Math.round(h * q); c.style.cssText = `width:${st.w}px;height:${h}px`; const g = c.getContext('2d'); g.scale(q, q); room(g, 0, 0, st.w, st.h + st.y0); if (st.shade) { g.fillStyle = st.shade; g.fillRect(0, 0, st.w, h); } }
  // 어항의 가로세로 비가 달라지면 다른 장식 위에 앉은 것과 물에 뜬 것을 다시 맞춘다. hw: 마지막으로 맞춘 비
  function seat(T, st) { const hw = +(st.H / st.W).toFixed(3); if (T.dim || T.hw === hw || !T.items.some(i => i.on || info(i.id).base === 'top')) return; T.hw = hw; for (const i of T.items) if (i.n && info(i.id).base === 'top') i.y = settle(T, i, st).y; reseat(T, st); }
  function beam(g, id, W, H) { const c = LIGHT[id], y = TANK.rim * H; if (!c) return; g.save(); g.globalCompositeOperation = px() ? 'source-over' : 'lighter'; const e = g.createLinearGradient(0, y, 0, H * .9), k = [.3, .24, .36, .5][S() ? S().slot : 1]; e.addColorStop(0, `rgba(${c},${k})`); e.addColorStop(1, `rgba(${c},0)`); g.fillStyle = e; for (const [a, b] of [[.3, .02], [.36, .16]]) { quad(g, [W * a, y], [W * (1 - a), y], [W * (1 - b), H * .9], [W * b, H * .9]); g.fill(); } g.restore(); }
  // 앞 유리: 테두리, 물결선, 비친 빛. 베타 앞에 한 장으로 얹는다. 유리 어항이면 true
  function pane(st, plain) {
    const c = st.pane, on = !!(plain && st.glass && tankOf(st.items)); c.style.display = on ? '' : 'none'; if (!on) { if (c.width > 1) c.width = c.height = 1; return false; }
    const P = px(), q = P ? .5 : Math.min(2, window.devicePixelRatio || 1), W = st.w, H = st.h, L = TANK, T = tankOf(st.items); c.width = Math.round(W * q); c.height = Math.round(H * q); const g = c.getContext('2d'); g.scale(q, q);
    const ry = L.rim * H, wy = L.top * H, wb = wy + H * .013, u = clamp(W / 300, .45, 1), line = (y, w, s) => { w = Math.max(1, w * u); g.fillStyle = s; g.fillRect(0, Math.round(y), W, w); };
    const own = st.glass === 3 && pic('smalltank'); if (own) { half(g, own, 1, W, H); if (T.light) lampOf(); Tea.front(g, T, W, H, wb); return true; }
    if (!st.ebb) { quad(g, [0, wy], [W, wy], [W, wb], [0, wb]); const e = g.createLinearGradient(0, wy, 0, wb); e.addColorStop(0, 'rgba(255,255,255,.62)'); e.addColorStop(1, 'rgba(178,226,222,.4)'); g.fillStyle = e; g.fill(); line(wy - 1, P ? 2 : 1.6, 'rgba(255,255,255,.9)'); g.strokeStyle = 'rgba(48,112,116,.5)'; g.lineWidth = P ? 2 : 1.2; g.beginPath(); g.moveTo(0, wy + 2.5); g.lineTo(W, wy + 2.5); g.moveTo(0, wb); g.lineTo(W, wb); g.stroke(); }   // 물갈이하는 동안 물결선은 rinse.js가 그린다
    if (!st.ebb) Tea.front(g, T, W, H, wb);
    function lampOf() { const w = W * .5, x = (W - w) / 2, y = (st.glass === 3 ? H * RIM : ry) - 9 * u; g.fillStyle = P ? '#22303f' : '#4b5358'; g.beginPath(); if (P || !g.roundRect) g.rect(x, y, w, 12 * u); else g.roundRect(x, y, w, 12 * u, 5 * u); g.fill(); g.fillStyle = `rgb(${LIGHT[T.light]})`; g.fillRect(x + 8 * u, y + 9 * u, w - 16 * u, 4 * u); } if (T.light) lampOf();
    quad(g, [0, ry], [W, ry], [W, ry + H * .018], [0, ry + H * .018]); g.fillStyle = 'rgba(224,246,242,.3)'; g.fill(); line(ry - 2 * u, 5, P ? '#d9f3ee' : 'rgba(240,252,249,.92)'); line(ry + 3 * u, P ? 2 : 1.3, 'rgba(52,104,108,.75)'); line(ry - 3.2 * u, P ? 2 : 1.2, 'rgba(52,104,108,.6)');
    for (const d of [0, 1]) { const X = (x, w) => d ? W - x - w : x; g.fillStyle = 'rgba(236,251,248,.62)'; g.fillRect(X(0, 5 * u), ry, 5 * u, H - ry); g.fillStyle = 'rgba(44,96,100,.6)'; g.fillRect(X(5 * u, P ? 2 : 1.3), ry, P ? 2 : 1.3, H - ry); }
    line(H * L.foot + 1, H, 'rgba(226,244,240,.5)'); line(H * L.foot, P ? 2 : 1.4, 'rgba(44,96,100,.65)'); line(H - 3, 3, 'rgba(44,96,100,.7)');
    if (!P) for (const [a, w, k] of [[.1, .09, .16], [.22, .03, .13], [.86, .05, .09]]) { const s = g.createLinearGradient(0, ry, 0, H * .62); s.addColorStop(0, `rgba(255,255,255,${k})`); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; quad(g, [W * a + W * .1, ry + 4], [W * (a + w) + W * .1, ry + 4], [W * (a + w) - W * .06, H * .62], [W * a - W * .06, H * .62]); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,.22)'; for (let y = 0; y < 22; y++) { g.fillRect(Math.round((W * .2 - y * 2) / 2) * 2, Math.round((H * .2 + y * 6) / 2) * 2, 12, 6); g.fillRect(Math.round((W * .27 - y * 2) / 2) * 2, Math.round((H * .2 + y * 6) / 2) * 2, 4, 6); } }
    return true;
  }
  // 집 안에서 보이는 어항에도 고른 배경지와 바닥이 보인다
  function atHome(st, g) { const T = tankOf(st.items); if (!T) return; const W = st.W, H = st.H; if (T.water) { g.save(); g.globalAlpha = .9; poster(g, T.water, W * .02, H * .12, W * .96, H * .7); g.restore(); } if (T.floor) floor(st, g); Tea.home(g, T, W, H); }
  // 바닥재 한 조각의 그림
  const grit = (id, n) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px`, class: 'natgrit' }), g => { const P = px(); g.imageSmoothingEnabled = !P; g.drawImage(floorArt(id, P ? 195 : 390, P ? 422 : 844, P), 0, P ? 340 : 680, P ? 80 : 160, P ? 80 : 160, 0, 0, n * 2, n * 2); });
  const warm = () => setTimeout(() => { pic('home'); }, 1200);
  const hasPoster = id => !/^(rock|root|jungle|coral)$/.test(id) || (DECOR_ART.posters || []).includes(id);
  // 바닥재. 배경의 돌과 풀 밑동을 덮어 심긴 것처럼 보이게 한다
  const SOIL = { gray: ['#d5d8d8', '#b3b8b9', '#8d9497', '#6a7174'], night: ['#6b6f78', '#454851', '#2e3038', '#1c1d23'], lava: ['#c98a70', '#a05c46', '#743c2e', '#4c261d'], shine: ['#d2eef2', '#92cfda', '#5aa6b8', '#34707f'], '': ['#f1e3c4', '#decba3', '#bfa87c', '#94805a'], white: ['#fbf5e6', '#e9ddc3', '#cdbb99', '#a8946f'], black: ['#7b838d', '#4d545e', '#333841', '#1f2229'], soil: ['#a27c5a', '#765439', '#533a28', '#36251a'], pink: ['#fde6da', '#f3cbbb', '#dda593', '#b97b6d'], pebble: ['#e8dcc4', '#b9ab95', '#8b8a86', '#5f625f'], grass: ['#c3d383', '#8fb158', '#62863f', '#3c5a30'] };
  const lineY = (u, h) => h * (BACK - .005) + Math.sin(u * 5.1 + .6) * h * .008 + Math.sin(u * 13) * h * .003;
  // 알갱이 크기. k는 그림 띠를 줄이는 정도, dots는 고운 모래알
  const GRAIN = { gray: { k: 1, art: 'white', tint: 'rgba(120,130,138,.5)', dots: ['rgba(84,92,100,.36)', 'rgba(245,248,250,.6)', 'rgba(130,140,146,.45)'] }, night: { k: 1, art: 'white', tint: 'rgba(36,38,48,.8)', dots: ['rgba(14,15,20,.5)', 'rgba(150,156,170,.4)', 'rgba(70,74,86,.5)'] }, lava: { k: .34, art: 'black', tint: 'rgba(186,74,44,.5)' }, shine: { k: .18, art: 'pebble', tint: 'rgba(74,184,214,.5)' }, '': { k: 1, art: 'white', tint: 'rgba(206,164,92,.26)', dots: ['rgba(150,108,54,.34)', 'rgba(255,246,222,.6)', 'rgba(190,146,84,.4)'] }, white: { k: 1, dots: ['rgba(170,146,108,.28)', 'rgba(255,255,255,.7)', 'rgba(206,186,150,.4)'] }, black: { k: .34 }, soil: { k: .36 }, pink: { k: 1, art: 'white', tint: 'rgba(244,150,130,.4)', dots: ['rgba(200,104,92,.36)', 'rgba(255,240,234,.7)', 'rgba(232,140,122,.45)'] }, pebble: { k: .18 }, grass: { k: .42, step: .13 } };
  const floors = new Map(); function floorArt(id, w, h, P) { const k = [id, w, h, P].join(); let c = floors.get(k); if (!c) { c = sandArt(id, w, h, P); const b = bedOf(P ? 'px' : 'wc'); if (!b.ok && !b.bad) return c; if (floors.size > 14) floors.delete(floors.keys().next().value); floors.set(k, c); } return c; }
  function sandArt(id, w, h, P) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), bed = bedOf(P ? 'px' : 'wc');
    if (bed.ok) {                                                  // 그림 띠를 번갈아 뒤집어 이음매 없이 잇는다
      const G = GRAIN[id] || GRAIN[''], n = Math.max(0, BED.indexOf(G.art || id)), bw = bed.naturalWidth, sh = bed.naturalHeight / 6, top = Math.round(h * (BACK - .022)), H = h - top; x.imageSmoothingEnabled = !P || G.k < 1; x.imageSmoothingQuality = 'high';
      const row = (y, z, off) => { const W = Math.max(8, Math.round(bw * z)), T = Math.ceil(sh * z); for (let a = -Math.round(off * W), i = 0; a < w; a += W, i++) { if (a + W < 0) continue; x.save(); x.translate(a, y); if (i % 2) { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(bed, 0, n * sh, bw, sh, 0, 0, W, T); x.restore(); } return T; };
      if (G.k === 1) row(top, H / sh, Math.max(0, (bw * H / sh - w) / 2 / (bw * H / sh)));
      else for (let y = top, i = 0; y < h; i++) { const v = (y - top) / H, z = H / sh * G.k * (.62 + v * .76); y += Math.max(2, Math.round(row(Math.round(y), z, i * .37 % 1) * (G.step || .56))); }   // 뒤는 잘게, 앞은 조금 굵게 겹쳐 깐다
      if (G.tint) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = G.tint; x.fillRect(0, 0, w, h); }
      if (G.dots) { x.globalCompositeOperation = 'source-atop'; const R = RND(id.length * 71 + 9), u = P ? 1 : w / 390; for (let i = w * H / (P ? 26 : 34 * u * u) | 0; i--;) { const v = R(), d = P ? 1 : (.5 + v * .8) * u; x.fillStyle = G.dots[R() * G.dots.length | 0]; x.fillRect(P ? R() * w | 0 : R() * w, P ? top + v * H | 0 : top + v * H, d, d); } }
      return c;
    }
    if (!bed.bad) { Scenes.miss++; return c; }
    const R = RND(id.length * 991 + 5), C = SOIL[id], u = P ? 1 : w / 390, pick = a => a[R() * a.length | 0];
    x.beginPath(); x.moveTo(0, h); for (let a = 0; a <= w; a += P ? 1 : 4) x.lineTo(a, P ? Math.round(lineY(a / w, h)) : lineY(a / w, h)); x.lineTo(w, h); x.closePath(); x.save(); x.clip();
    const top = h * (BACK - .02), gr = x.createLinearGradient(0, top, 0, h); gr.addColorStop(0, C[1]); gr.addColorStop(.35, C[0]); gr.addColorStop(1, C[1]); x.fillStyle = gr; x.fillRect(0, top, w, h);
    const area = h - top, spot = () => { const v = R(); return [R() * w, top + v * area, .5 + v]; };
    if (!P) for (let n = 0; n < 26; n++) { const [a, b, z] = spot(), r = 40 * u * z; const e = x.createRadialGradient(a, b, 0, a, b, r); e.addColorStop(0, C[2] + '3a'); e.addColorStop(1, C[2] + '00'); x.save(); x.translate(a, b); x.scale(1, .35); x.translate(-a, -b); x.fillStyle = e; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); }
    if (id === 'pebble') { const Q = ['#d9c9ae', '#a7b4b2', '#c79b84', '#8f9aa0', '#e9e0cf', '#b7a78b', '#7f9a90', '#d8b27c'], L = Array.from({ length: P ? 190 : 330 }, spot).sort((a, b) => a[1] - b[1]); for (const [a, b, z] of L) { const r = (P ? 3 : 8.5 * u) * z * (.7 + R() * .6), k = pick(Q); x.fillStyle = P ? '#40474a' : 'rgba(70,58,50,.55)'; x.beginPath(); x.ellipse(a, b, r + (P ? 1 : .9 * u), r * .62 + (P ? 1 : .9 * u), 0, 0, TAU); x.fill(); x.fillStyle = k; x.beginPath(); x.ellipse(a, b, r, r * .62, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(a - r * .25, b - r * .22, r * .45, r * .2, -.2, 0, TAU); x.fill(); } }
    else if (id === 'grass') { const L = Array.from({ length: P ? 900 : 1900 }, spot).sort((a, b) => a[1] - b[1]); for (const [a, b, z] of L) { x.strokeStyle = pick(C); x.lineWidth = P ? 1 : 1.3 * u * z; x.globalAlpha = P ? 1 : .8; x.beginPath(); x.moveTo(a, b + 3); x.lineTo(a + (R() - .5) * 5 * u, b - (P ? 2 : 8 * u) * z); x.stroke(); } x.globalAlpha = 1; }
    else { const big = id === 'white' || id === 'pink' || !id ? 1 : 2.1; for (let n = 0; n < (big > 1 ? 1500 : 1300); n++) { const [a, b, z] = spot(); x.fillStyle = pick(C); if (P) { const e = big > 1 && R() < .4 ? 2 : 1; x.fillRect(a | 0, b | 0, e + (R() < .3), e); } else { x.globalAlpha = .35 + R() * .5; x.beginPath(); x.ellipse(a, b, big * u * z * (.6 + R()), big * u * z * .6, 0, 0, TAU); x.fill(); } } x.globalAlpha = 1;
      if (id === 'pink') for (let n = 0; n < 26; n++) { const [a, b, z] = spot(); x.fillStyle = pick(['#fffaf2', '#e88f7e', '#f7d9a8']); x.fillRect(a, b, (P ? 2 : 5 * u) * z, (P ? 1 : 2.4 * u) * z); } }
    x.restore(); x.beginPath(); for (let a = 0; a <= w; a += P ? 1 : 4) x.lineTo(a, P ? Math.round(lineY(a / w, h)) + .5 : lineY(a / w, h)); x.strokeStyle = P ? C[3] : C[3] + '88'; x.lineWidth = P ? 1 : 1.3 * u; if (id !== 'grass') x.stroke(); return c;
  }
  function floor(st, g) { const T = tankOf(st.items); dirty = true; if (!T || !SOIL[T.floor || '']) return; const P = px(), k = P ? st.fine || .5 : 1; g.imageSmoothingEnabled = !P; g.drawImage(floorArt(T.floor || '', Math.ceil(st.W * k), Math.ceil(st.H * k), P), 0, 0, st.W, st.H); }

  // 목록에 쓰는 작은 어항 그림. 어항의 아래쪽을 w x h에 맞춰 한 번 그린다. part가 'back'이면 물, 바닥, 베타 뒤 장식만, 'front'면 앞 장식만, 없으면 모두
  function mini(g, T, w, h, part) {
    const [W0, H0, u0, x0, x1] = T.dim || [390, T.hw ? 390 * T.hw : 844, 390, 0, 1], z = Math.max(w / ((x1 - x0) * W0), h / H0), W = W0 * z, H = H0 * z, st = { items: T.items, W, H, w: W, h: H, u: u0 * z, fine: 1 }; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.translate(w / 2 - (x0 + x1) / 2 * W, h - H); g.imageSmoothingEnabled = !px();
    if (part !== 'front') tank(st, g);
    for (const i of sorted(T)) { const d = info(i.id), front = !!(i.n && !d.base && root(T, i).y >= NEAR); if (part && front !== (part === 'front')) continue; g.save(); g.translate(i.x * W, i.y * H + (d.base === 'top' ? Math.max(0, H - h) : 0)); g.scale(i.flip ? -1 : 1, 1); try { Scenes.decor(g, skin(i), sizeOf(T, i, st), { style: View.style, px: 1 }); } catch (e) {} g.restore(); }
    g.restore();
  }

  // 장식이 덮은 곳을 작은 칸으로 잰다(전시회). 물 위에 뜬 것은 뺀다. x0~x1은 보는 너비
  let maskC = null; function mask(T, st, cols, rows, x0 = 0, x1 = 1) {
    const c = maskC ||= document.createElement('canvas'); c.width = cols; c.height = rows; const g = c.getContext('2d', { willReadFrequently: true }), W = (x1 - x0) * st.W; g.setTransform(cols / W, 0, 0, rows / st.H, -x0 * st.W * cols / W, 0);
    for (const i of sorted(T)) { if (info(i.id).base === 'top') continue; g.save(); g.translate(i.x * st.W, i.y * st.H); g.scale(i.flip ? -1 : 1, 1); try { Scenes.decor(g, skin(i), sizeOf(T, i, st), { style: View.style }); } catch (e) {} g.restore(); }
    const d = g.getImageData(0, 0, cols, rows).data, a = new Uint8Array(cols * rows); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return a;
  }

  // ---------- 놓기 ----------
  // 지금 자리에서 놓으면 어디에 앉을지
  function settle(T, i, st) {
    const d = info(i.id), z = i.s * (st.u || st.w), x = clamp(i.x, .05, .95);
    if (d.base === 'top') return { x, y: (st.H * .13 + z * tall(skin(i))) / st.H, on: 0 };
    if (d.base === 'side') { const r = i.x > .5; return { x: r ? 1 - z * .5 / st.W : z * .5 / st.W, y: clamp(i.y, .24, .74), on: 0, flip: r ? 1 : 0 }; }
    const own = new Set([i, ...kids(T, i)]); let best = null;
    for (const p of T.items) { const q = ledgeOf(p); if (own.has(p) || !q) continue; const pz = sizeOf(T, p, st), ly = p.y - q[1] * pz / st.H; if (Math.abs(x - p.x) * st.W < q[0] * pz + 8 && i.y < ly + .045 && (!best || ly < best.y)) best = { y: ly, on: p.k ||= next(T), x }; }
    if (best && i.y < BACK + .02) return best; if (i.y >= BACK) return { x, y: Math.min(FRONT, i.y), on: 0 }; return { x, y: .845, on: 0 };
  }
  const next = T => T.items.reduce((m, i) => Math.max(m, i.k || 0), 0) + 1;
  function drop(T, i, st) {
    const o = [i.x, i.y], t = settle(T, i, st), ks = kids(T, i); i.k ||= next(T); i.n = 1; i.x = t.x; i.y = t.y; i.on = t.on; if (t.flip != null) i.flip = t.flip; for (const c of ks) { c.x += i.x - o[0]; c.y += i.y - o[1]; }
    const far = i.y - o[1]; if (far > .01 && !st.calm) for (const c of [i, ...ks]) moves.set(c.k, { t: st.t, y: c.y - far, d: clamp(Math.sqrt(far) * .8, .12, .7), hit: c !== i }); else land(st, i, sizeOf(T, i, st));
    dirty = true;
  }
  // 크기가 바뀌면 위에 앉은 것들도 다시 앉힌다
  function reseat(T, st) { for (const i of sorted(T)) { const p = i.on && by(T, i.on); if (!i.on) continue; if (!p) { i.on = 0; i.y -= .001; drop(T, i, st); continue; } const q = ledgeOf(p), pz = sizeOf(T, p, st); i.y = p.y - (q ? q[1] : 0) * pz / st.H; i.x = clamp(i.x, p.x - q[0] * pz / st.W, p.x + q[0] * pz / st.W); } dirty = true; }

  // ---------- 풍경 ----------
  const FOUND = {
    garden: T => T.items.filter(i => info(i.id).cat === 'plant').length >= 5, valley: T => T.items.filter(i => info(i.id).cat === 'stone').length >= 3 && has(T, 'moss'), autumn: T => has(T, 'maple') && T.water === 'dusk',
    hamlet: T => has(T, 'house') && has(T, 'bridge') && has(T, 'lantern'), treasure: T => near(T, i => ['shellbed', 'glass', 'crown'].includes(i.id), (a, b) => a.id !== b.id, .3), pond: T => T.items.filter(i => i.id === 'lily').length >= 2,
    nap: T => T.items.some(h => ['pot', 'house', 'nest', 'cup', 'boat'].includes(h.id) && [-1, 1].every(s => T.items.some(p => info(p.id).cat === 'plant' && (p.x - h.x) * s > .08 && (p.x - h.x) * s < .42))),
    gate: T => T.items.some(a => a.id === 'arch' && T.items.some(p => info(p.id).cat === 'plant' && Math.abs(p.x - a.x) < .13 && p.y < a.y && !p.on)), tower: T => T.items.some(i => i.on && by(T, i.on) && by(T, i.on).on), night: T => has(T, 'lantern') && S().slot === 3,
    throne: T => T.items.some(i => i.id === 'crown' && i.on), mirror: T => T.items.some((a, n) => T.items.slice(n + 1).some(b => b.id === a.id && Math.abs(a.x + b.x - 1) < .07 && Math.abs(a.x - b.x) > .3 && Math.abs(a.y - b.y) < .035 && Math.abs(a.s / b.s - 1) < .15)),
  };
  const has = (T, id) => T.items.some(i => i.id === id), near = (T, f, ok, d) => T.items.some((a, n) => f(a) && T.items.slice(n + 1).some(b => f(b) && ok(a, b) && Math.abs(a.x - b.x) < d && Math.abs(a.y - b.y) < .12));
  const scenesOf = T => TANK_SCENES.filter(x => FOUND[x.id](T));
  // 베타가 쉬거나 구경할 자리. 대기 행동에서 쓴다: kind는 hide(들어가 쉼), weed(사이로 지나감), bed(잎 위에서 쉼), look(구경)
  function spots(items = stage.items, st = stage) { const T = tankOf(items); return !T ? [] : T.items.map(i => { const d = info(i.id), z = sizeOf(T, i, st); const high = z * tall(skin(i)), y = i.y * st.H, fx = i.flip ? -1 : 1, pad = i.v && (PLANT_PADS[i.id] || {})[i.v] || d.pad || [0, .7]; const [bx, by0, bw, bh] = artBox(DECOR_IN[i.id] ? i.id : skin(i), z); return { id: i.id, it: i, use: d.use, inn: DECOR_IN[i.id], fx, at: (u, v) => [i.x * st.W + (bx + u * bw) * fx, y + by0 + v * bh], wide: bw, nose: d.nose, up: d.base === 'top' ? 1 : 0, top: y - high, high, pad: [i.x * st.W + pad[0] * z * fx, y - pad[1] * z], kind: d.use === 'rest' ? 'bed' : d.cat === 'home' || ['arch', 'drift', 'maple', 'stump'].includes(i.id) ? 'hide' : d.cat === 'plant' ? 'weed' : 'look', x: i.x * st.W, y: i.y * st.H - z * .45, size: z, front: !!(i.n && root(T, i).y >= NEAR) }; }).sort((a, b) => (info(b.id).bed || 0) - (info(a.id).bed || 0)); }
  // 어항에서 톡 누른 장식. 베타 놀이가 있는 것만
  function at(st, x, y) { const T = tankOf(st.items); if (!T) return null; for (const i of sorted(T).reverse()) { const d = info(i.id), z = sizeOf(T, i, st), h = z * tall(skin(i)); if (d.use && Math.abs(x - i.x * st.W) < z * .48 + 6 && y < i.y * st.H + 10 && y > i.y * st.H - h - 6) return i; } return null; }

  // ---------- 놀이 표시 ----------
  // 이 장식에서 베타가 무엇을 하는지 작은 그림으로. [읽어 주는 말, 물고기 자리와 기울기 [x, y, 각도, 크기], 나머지 선]
  const USE = {
    rest: ['위에서 쉬어요', [15, 9, 0, 1], 'M3 17c7 5 18 5 25-1'], in: ['안에 쏙 들어가요', [16, 8, 0, .85], 'M4 10c0 16 24 16 24 0c-4 5-20 5-24 0z', 1], cave: ['뒤에 숨어요', [22, 13, 0, .9], 'M3 21v-8c0-11 17-11 17 0v8z', 1], gate: ['드나들어요', [16, 14, 0, .85], 'M4 22v-9c0-13 24-13 24 0v9M9 22v-8c0-7 14-7 14 0v8'],
    weave: ['풀 사이를 지나가요', [16, 12, 0, .9], 'M6 23c-3-6 3-12 0-20M26 23c-3-6 3-12 0-20M16 23c-1-2 0-4 0-5'], around: ['한 바퀴 돌아요', [22, 8, 0, .75], 'M5 8c-6 9 6 15 16 12M21 20l-4-3M21 20l-4 3'], peck: ['콕콕 쪼아요', [17, 9, .75, .95], 'M5 21h.1M10 22h.1M15 21h.1M27 21h.1M21 22h.1'],
    push: ['톡톡 밀어요', [10, 12, 0, .9], 'M27 12a4.500 4.500 0 1 0-9 0a4.500 4.500 0 1 0 9 0M29 5l2-2M30 12h1.500M29 19l2 2'], mirror: ['비친 모습을 봐요', [9, 12, 0, .85], 'M20 3v18M31 12a5 5 0 0 0-8 0a5 5 0 0 0 8 0'], glow: ['불빛을 구경해요', [9, 14, 0, .85], 'M27 12a3.500 3.500 0 1 0-7 0a3.500 3.500 0 1 0 7 0M23.500 5V3M23.500 21v-2M30 12h1.500M28.500 7l1.500-1.500M28.500 17l1.500 1.500'], shade: ['그늘 아래에서 놀아요', [15, 16, -.4, .85], 'M2 4c3 3 6 3 9 0c3 3 6 3 9 0c3 3 6 3 9 0M24 11h.1M27 15h.1'],
  };
  function useMark(d) {
    const u = USE[d.use]; if (!u) return null; const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), add = (p, a) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', p); for (const k in a) e.setAttribute(k, a[k]); s.append(e); }; s.setAttribute('viewBox', '0 0 32 25'); s.setAttribute('class', 'deco-mark'); s.setAttribute('aria-hidden', 'true');
    const [x, y, r, k] = u[1], fish = () => add('M8 0C5-5-2-5-5-1L-10-5C-9-2-9 2-10 5L-5 1C-2 5 5 5 8 0z', { transform: `translate(${x} ${y}) rotate(${r * 57}) scale(${k})`, fill: 'var(--coral)' }), rest = () => add(u[2], { fill: u[3] ? 'var(--paper2)' : 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); u[3] ? (fish(), rest()) : (rest(), fish()); return s;
  }

  // ---------- 꾸미기 화면 ----------
  let ed = null, cat = 'plant';
  // X: 전시회(expo.js)가 넘기는 것. 전시 어항, 빌려주는 장식, 점선, 별을 저쪽이 정한다
  function open(f, X, gift) {   // gift: 열자마자 물에 넣을 장식(유리 공방)
    fetchLooks(View.style, Object.keys(Core.S.decor));
    const s = S(), st = stage; if (!X && (window.place !== 'tank' || !st.glass)) { World.stageFull(); Home.enter(); }
    const T = X ? X.T : Core.tankFor ? Core.tankFor(f) : s.tanks[f.id] = s.tanks[f.id] || { items: [] }; if (!T || T.cup) return toast('먼저 어항에 자리를 마련해 주세요'); const own = s.tankOwn = s.tankOwn || {}; st.items = T.items; Native.mark(f); st.stageOf = 3; st.goal = null; const zoom = st.zoom; st.zoom = .5;
    ed = { f, T, X, sel: null, drag: null, undo: [], scenes: new Set(scenesOf(T).map(x => x.id)), likes: 0, redraw: () => { list.dataset.key = ''; draw(); } };
    const box = $('#stage'), pad = el('div', { class: 'ui deco-pad', tabindex: '0', 'aria-label': '어항. 고른 장식은 화살표로 옮길 수 있어요' }), head = el('div', { class: 'top deco-top' }), tools = el('div', { class: 'deco-tools' }), tabs = el('div', { class: 'deco-tabs', role: 'group', 'aria-label': '장식 종류' }), list = el('div', { class: 'deco-list' }), mood = el('p', { class: 'deco-mood' }), drawer = el('div', { class: 'deco-drawer' }, mood, tabs, list);
    st.box.append(pad); $('#ui').replaceChildren(head, tools, drawer); $('#app').classList.add('decorating');
    let lift = 0; const setLift = () => { const up = Fit.wide ? 0 : ed.sel && info(ed.sel.id).base ? 0 : Math.max(0, drawer.offsetHeight - ($('#app').clientHeight - st.h - (st.y0 || 0))); if (up === lift && (!up || box.style.transform)) return; lift = up; box.style.transition = st.calm ? '' : 'transform .32s cubic-bezier(.3,.8,.3,1)'; box.style.transform = `translateY(${-lift}px)`; }; const view = () => st.h - lift;
    const grow = new ResizeObserver(() => ed && setLift()); grow.observe(box);   // 다른 화면에서 바로 꾸미러 오면 어항 크기가 뒤늦게 정해지며 올린 것이 풀려 바닥이 서랍에 가렸다
    const rest = () => { st.rest = [.5, (lift + view() * .44) / st.H]; };
    const snap = () => { ed.undo.push(JSON.stringify([T.items, T.floor || '', T.water || '', T.light || ''])); if (ed.undo.length > 30) ed.undo.shift(); };
    const undo = () => { const u = ed.undo.pop(); if (!u) return; const [i, fl, w, li] = JSON.parse(u); T.light = li; T.items.splice(0, T.items.length, ...i); T.floor = fl; T.water = w; ed.sel = null; moves.clear(); st.backdrop(); changed(1); };

    function changed(quiet) { dirty = true; ease(); Core.save(); if (X) { X.changed(); return draw(); } draw(); Plants.check(T, f); Native.check(f); if (!quiet) discover(); }
    const seen = new Set(), look = () => { for (const [k, L] of [['floor', TANK_FLOORS], ['water', TANK_WATERS], ['light', TANK_LIGHTS]]) if (cat === k) L.forEach(o => seen.add(k + ':' + o.id)); for (const d of DECOR) if (d.cat === cat) seen.add(d.id); };   // 본 칸의 새것 표시는 다 꾸민 뒤에 지운다
    function discover() {
      const done = s.tankScenes = s.tankScenes || {}; for (const x of scenesOf(T)) if (!ed.scenes.has(x.id)) { ed.scenes.add(x.id); if (done[x.id]) continue; done[x.id] = s.day; s.coin += 30; Core.love(f, 2); Core.save(); Sound.big(); Sound.buzz(20); for (let n = 0; n < 6; n++) glad.push({ x: st.me.x + (Math.random() - .5) * 120, y: st.me.y - 20, t: st.t + n * .12 }); const b = el('div', { class: 'deco-found', role: 'status' }, el('small', {}, '풍경을 찾았어요'), el('b', {}, x.name), el('small', {}, '30코인을 받았어요')); $('#ui').append(b); const d = Math.max(0, (ed.late || 0) - Date.now()); ed.late = Date.now() + d + 2700; b.style.animationDelay = d + 'ms'; setTimeout(() => b.remove(), d + 2700); draw(); }
      for (const id of [...ed.scenes]) if (!FOUND[id](T)) ed.scenes.delete(id);
    }
    // 새로 놓은 것을 베타가 보러 온다
    let bye = 0; function visit(i) {
      const z = sizeOf(T, i, st), side = i.x > .5 ? -1 : 1; st.rest = [clamp(i.x + side * .3, .3, .7), clamp((i.y * st.H - z * .6) / st.H, (lift + 90) / st.H, .8)]; clearTimeout(bye); const like = LIKES[f.temper] === info(i.id).cat;
      const show = () => { if (ed && T.items.includes(i) && !ed.drag) return Idle.play(st, i, 1); }; setTimeout(show, like ? 2300 : 700);
      setTimeout(() => { if (!ed || !T.items.includes(i)) return; if (!like) { if (!st.me.demo) st.me.look = st.t; return; } for (let n = 0; n < 3; n++) glad.push({ x: st.me.x + (n - 1) * 22, y: st.me.y - 34, t: st.t + n * .16 }); Sound.love(); if (!ed.likes++ && !(s.tankLikes = s.tankLikes || {})[f.id]) { s.tankLikes[f.id] = 1; Core.love(f, 2); Core.save(); toast(`${josa(nameOfFish(f), '은', '는')} ${josa(CATS.find(c => c[0] === LIKES[f.temper])[1], '을', '를')} 좋아하나 봐요`); } draw(); }, 1300);
      const d = info(i.id), fact = TANK_FACTS.find(x => x.at === d.id) || TANK_FACTS.find(x => x.at === d.cat), told = s.tankFacts = s.tankFacts || {}; if (fact && !told[fact.at]) { told[fact.at] = 1; Truth.mark(fact.at); }
      bye = setTimeout(() => ed && rest(), 4200);
    }
    function place(id, p) {                                        // 서랍에서 꺼내기. p가 있으면 손가락 밑에서 시작한다
      if (T.items.length >= MAX) { toast(`장식은 ${MAX}개까지 놓을 수 있어요`); return null; } if (left(id) <= 0) return null; snap(); const d = info(id), i = { id, x: .5, y: .3, s: d.size, flip: 0, n: 1, k: next(T), on: 0 };
      if (p) { i.x = p[0] / st.W; i.y = p[1] / st.H; } else { let b = -1; for (let n = 0; n < 17; n++) { const e = clamp(d.size * .42, .1, .3), x = e + n * (1 - 2 * e) / 16, g = Math.min(...T.items.filter(q => !info(q.id).base === !d.base).map(q => Math.abs(q.x - x)), .4) - Math.abs(x - .5) * .05; if (g > b) { b = g; i.x = x; } } i.y = d.base === 'side' ? .5 : d.size < .33 ? .915 : d.sway && d.size > .5 ? .805 : .86; }
      T.items.push(i); ed.sel = i; return i;
    }
    function put(id) { const i = place(id); if (!i) return; const y = i.y; if (!info(id).base) { drop(T, i, st); i.y = y; if (!st.calm) moves.set(i.k, { t: st.t, y: y - .28, d: .5 }); } else drop(T, i, st); Sound.plop(); visit(i); changed(); }
    function away(i) { const ks = kids(T, i).filter(x => x.on === i.k); T.items.splice(T.items.indexOf(i), 1); if (ed.sel === i) ed.sel = null; for (const c of ks) { c.on = 0; drop(T, c, st); } }

    // 손가락
    const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, P = new Map(); let pinch = null;
    // 손가락 밑에 있는 장식을 앞의 것부터 모두. 눌린 자리에 그림이 바로 있는 것이 먼저이고, 손끝 여유(12픽셀) 안에 있는 것은 그다음
    function under(x, y) {
      const on = [], near = []; for (const i of sorted(T).reverse()) { const z = sizeOf(T, i, st), u = (x - i.x * st.W) * (i.flip ? -1 : 1), v = y - i.y * st.H; if (u < BOX[0] * z - 14 || u > (BOX[0] + BOX[2]) * z + 14 || v < BOX[1] * z - 14 || v > (BOX[1] + BOX[3]) * z + 14) continue;
        const c = sprite(skin(i), z, .5, '/'), a = Math.round((u / z - BOX[0]) / BOX[2] * c.width), b = Math.round((v / z - BOX[1]) / BOX[3] * c.height), D = c.getContext('2d').getImageData(a - 6, b - 6, 13, 13).data; let r = 9; for (let n = 0; n < 169; n++) if (D[n * 4 + 3] > 60) r = Math.min(r, Math.max(Math.abs(n % 13 - 6), Math.abs((n / 13 | 0) - 6))); if (r < 2) on.push(i); else if (r < 9) near.push(i); } return [...on, ...near];
    }
    // 고른 것을 가운데 두고 두 손가락을 벌리면, 먼저 닿은 손가락이 옆의 것을 골랐어도 고르던 것의 크기를 바꾼다
    let was = null; const regrip = () => { if (!was || !was.i || was.i === ed.sel || !T.items.includes(was.i) || ed.drag && ed.drag.go || Date.now() - was.t > 400) return; const [a, b] = [...P.values()], r = box.getBoundingClientRect(); if (under((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top).includes(was.i)) { ed.sel = was.i; ed.pile = null; draw(); } };
    // 고르기. 베타는 고른 것의 반대쪽으로 비켜 준다. pile은 그 자리에 겹쳐 있는 것들(작은 그림으로 보여 준다)
    const pick = (i, pile) => { ed.sel = i; ed.pile = pile || null; hold(); if (i) { Sound.tap(); clearTimeout(bye); st.rest = [i.x > .5 ? .26 : .74, (lift + view() * .4) / st.H]; } draw(); };
    const hold = () => { clearTimeout(ed.calm); ed.clear = true; dirty = true; }, ease = () => { const E = ed; clearTimeout(E.calm); E.calm = setTimeout(() => { if (ed !== E || E.drag || pinch) return; E.clear = false; dirty = true; }, 1400); };
    const start = (i, x, y, fresh) => { ed.drag = { i, dx: i.x * st.W - x, dy: i.y * st.H - y, x0: x, y0: y, fresh, go: !!fresh, was: JSON.stringify(T.items) }; };
    function move(e) {
      const D = ed.drag; if (!D) return; const [x, y] = at(e); if (!D.go) { if (Math.hypot(x - D.x0, y - D.y0) < 6) return; D.go = 1; ed.pile = null; snap(); D.i.on = 0; D.i.n = 1; D.i.k ||= next(T); draw(); }
      const i = D.i, nx = clamp((x + D.dx) / st.W, .02, .98), ny = clamp((y + D.dy) / st.H, .06, FRONT), ks = kids(T, i); for (const c of ks) { c.x += nx - i.x; c.y += ny - i.y; } i.x = nx; i.y = ny;
      D.out = Fit.wide ? e.clientX > drawer.getBoundingClientRect().left + 26 : e.clientY > drawer.getBoundingClientRect().top + 26; drawer.classList.toggle('drop', !!D.out); dirty = true;
    }
    function end(tap) {
      const D = ed && ed.drag; if (!D) return; ed.drag = null; drawer.classList.remove('drop'); if (!D.go) { if (tap && D.next) return pick(D.next, D.pile); return draw(); } if (D.out) { away(D.i); Sound.close(); return changed(); } drop(T, D.i, st); if (D.fresh) visit(D.i); changed();
    }
    pad.onpointerdown = e => { if (!ed) return; e.preventDefault(); pad.focus({ preventScroll: true }); Sound.wake(); P.set(e.pointerId, [e.clientX, e.clientY]); try { pad.setPointerCapture(e.pointerId); } catch (x) {} if (P.size === 2) regrip(); if (P.size === 2 && ed.sel) { const [a, b] = [...P.values()]; if (ed.drag && ed.drag.go) end(); ed.drag = null; hold(); snap(); pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: ed.sel.s }; return; } if (P.size > 1) return; was = { i: ed.sel, t: Date.now() }; const [x, y] = at(e), L = under(x, y), again = L.includes(ed.sel), i = again ? ed.sel : L[0] || null; if (!again && (i || ed.sel)) pick(i, L); if (i) { hold(); start(i, x, y); if (again && L.length > 1) Object.assign(ed.drag, { next: L[(L.indexOf(i) + 1) % L.length], pile: L }); } else { st.rest = [clamp(x / st.W, .28, .72), clamp(y / st.H, .12, .8)]; clearTimeout(bye); bye = setTimeout(() => ed && rest(), 3500); } };
    pad.onpointermove = e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (pinch && ed.sel && P.size > 1) { const [a, b] = [...P.values()]; resize(pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d); return; } move(e); };
    pad.onpointerup = pad.onpointercancel = e => { P.delete(e.pointerId); if (pinch) { if (!P.size) { pinch = null; changed(); } return; } end(e.type === 'pointerup'); };
    pad.onkeydown = e => { const i = ed.sel, k = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.012], ArrowDown: [0, .012] }[e.key]; if (!i) return; if (k) { e.preventDefault(); snap(); i.on = 0; i.x += k[0]; i.y = clamp(i.y + k[1], BACK, FRONT); drop(T, i, st); changed(); } if (e.key === 'Delete' || e.key === 'Backspace') { snap(); away(i); changed(); } };
    function resize(v) { const i = ed.sel, d = info(i.id); i.s = clamp(v, d.size * .55, Math.min(.95, d.size * 1.7)); if (d.base) Object.assign(i, settle(T, i, st)); reseat(T, st); }

    // 앞뒤 차례. 뒤로 갈수록 작고 멀어 보인다
    function shift(i, d) { if (info(i.id).base || i.on) return; const y = clamp(i.y + d, BACK + .002, FRONT), ks = kids(T, i); for (const c of ks) c.y += y - i.y; i.y = y; i.n = 1; reseat(T, st); }
    // 화면
    const tool = (n, fn) => el('button', { onclick: () => { Sound.tap(); snap(); if (X) ed.pile = null; hold(); fn(ed.sel); changed(); } }, n);
    // 장식을 고르면 단추 위에 세 모습이 나온다. 누르면 그 자리에서 바뀐다
    function looks(i) {
      return el('div', { class: 'deco-looks', role: 'group', 'aria-label': `${info(i.id).name}의 모습` }, looksOf(info(i.id)).map(([v, n]) => el('button', { type: 'button', 'aria-label': `${n} 모습`, 'aria-pressed': String(String(i.v || '') === v), onclick: () => {
        Sound.tap(); if (String(i.v || '') === v) return; snap(); hold(); if (v) i.v = +v; else delete i.v; if (info(i.id).base) Object.assign(i, settle(T, i, st)); reseat(T, st); if (!st.calm) touch(st, i, Math.random() < .5 ? -1 : 1); changed();
      } }, Easy.decor(v ? i.id + '~' + v : i.id, 52), el('small', {}, n))));
    }
    function draw() {
      if (!ed) return; const i = ed.sel, go = ed.drag && ed.drag.go, n = T.items.length && !X ? Core.stars(f) : 0, done = Object.keys(s.tankScenes || {}).length;
      if (X) head.replaceChildren(el('button', { type: 'button', class: 'round', 'aria-label': '나가기', onclick: () => { Sound.tap(); close(); X.leave(); } }, icon('x')), X.about ? el('button', { type: 'button', class: 'chip', onclick: () => { Sound.tap(); X.about(); } }, el('b', {}, X.name)) : el('span', { class: 'chip' }, el('b', {}, X.name)), el('button', { class: 'chip', disabled: !ed.undo.length, 'aria-label': '되돌리기', onclick: () => { Sound.tap(); undo(); } }, pict('restart')), el('button', { class: 'chip deco-done', onclick: () => { Sound.tap(); if (X.done()) close(); } }, '다 했어요'));
      else head.replaceChildren(el('button', { class: 'chip', disabled: !ed.undo.length, 'aria-label': '되돌리기', onclick: () => { Sound.tap(); undo(); } }, pict('restart')), el('button', { class: 'chip', 'aria-label': '알아서 꾸미기', onclick: () => { Sound.tap(); auto(); } }, pict('shine')), el('button', { class: 'chip', 'aria-label': `풍경 ${done}/${TANK_SCENES.length}`, onclick: () => { Sound.tap(); book(); } }, pict('book'), `${done}/${TANK_SCENES.length}`), el('button', { class: 'chip deco-done', onclick: () => { Sound.tap(); finish(); } }, '다 했어요'));
      const pile = !go && i && (ed.pile || []).filter(q => T.items.includes(q)); if (pile && pile.length > 1 && pile.includes(i)) { mood.style.minHeight ||= mood.offsetHeight + 'px'; mood.replaceChildren(stack(pile)); } else if (mood.style.minHeight = '', X && !go) mood.replaceChildren(X.mood()); else mood.replaceChildren(X ? '' : el('span', { class: 'deco-stars', role: 'img', 'aria-label': `어울림 별 ${n}개` }, [1, 2, 3].map(k => el('i', { class: k <= n ? 'on' : '' }))), el('span', {}, go ? Fit.wide ? '서랍으로 옮기면 넣어 둬요' : '서랍으로 내리면 넣어 둬요' : i ? el('span', { class: 'deco-use' }, useMark(info(i.id)), info(i.id).name) : Native.kin(f) ? '' : advice(f, T, n)), X || go || i || !Native.kin(f) ? '' : Native.bar(f));
      const acts = (i && !go ? [tool('뒤로', x => shift(x, -.034)), tool('앞으로', x => shift(x, .034)), tool('작게', x => resize(x.s / 1.15)), tool('크게', x => resize(x.s * 1.15)), info(i.id).base === 'side' ? null : tool('뒤집기', x => { x.flip = x.flip ? 0 : 1; }), tool('치우기', away)].filter(Boolean) : []), leafy = !!acts.length && !!looksOf(info(i.id)); tools.classList.toggle('leafy', leafy); tools.replaceChildren(...(leafy ? [looks(i), el('div', { class: 'deco-acts' }, acts)] : acts));
      if (i && !go) requestAnimationFrame(() => { if (!ed || ed.sel !== i) return; setLift(); const z = sizeOf(T, i, st), W = tools.offsetWidth, y0 = st.y0 || 0, D = info(i.id), high = z * (looksOf(D) ? Math.max(...looksOf(D).map(([v]) => tall(v ? i.id + '~' + v : i.id))) : tall(skin(i))), y = y0 - lift + (looksOf(D) && D.base === 'top' ? i.y * st.H - z * tall(skin(i)) + high + 12 : i.y * st.H - high - 12 - tools.offsetHeight); Object.assign(tools.style, { left: clamp(i.x * st.W - W / 2, 8, st.w - W - 8) + 'px', top: clamp(X && X.clear && D.base !== 'top' ? 62 : y, 62, y0 + view() - 84 - tools.offsetHeight) + 'px' }); }); else setLift();
      if (tabs.dataset.key !== cat + View.style) tabs.dataset.key = cat + View.style, tabs.replaceChildren(...CATS.map(([k, t]) => el('button', { 'aria-label': t, title: t, 'aria-pressed': String(cat === k), onclick: () => { Sound.tap(); cat = k; list.scrollLeft = 0; draw(); look(); } }, k === 'water' ? el('i', { class: 'postermark' }) : k === 'light' ? pict('lantern') : k === 'floor' ? el('i', { class: 'grit' }) : Easy.decor({ plant: 'fern', stone: 'pebble', wood: 'drift', home: 'pot', deco: 'shellbed' }[k], 34))));
      const x = list.scrollLeft, key = [cat, View.style, s.coin, JSON.stringify(own), T.floor, T.water, T.light, ...DECOR.map(d => left(d.id))].join(); if (list.dataset.key !== key) { list.dataset.key = key; list.replaceChildren(...(cat === 'floor' ? TANK_FLOORS : cat === 'light' ? TANK_LIGHTS : cat === 'water' ? TANK_WATERS.filter(w => (!w.home || Native.gave(w.home)) && (!w.act || s.act >= w.act) && hasPoster(w.id)) : null)?.filter(o => X && X.free(cat, o.id) || Stock.open(o) || own[cat + ':' + o.id] || (T[cat] || '') === o.id).sort((a, b) => X ? X.free(cat, b.id) - X.free(cat, a.id) : 0).map(swatch) || goods()); list.scrollLeft = x; }
      const h = drawer.querySelector('.hand'); if (T.items.length || go || cat === 'floor' || cat === 'water' || cat === 'light' || !list.querySelector('.deco-item:not(.off)')) h && h.remove(); else if (!h) drawer.append(el('b', { class: 'hand pict p-hand pull', 'aria-hidden': 'true' }));
    }
    // 겹친 곳에 있는 것들. 왼쪽이 앞, 오른쪽이 뒤. 서랍의 말 줄 자리에 나와서 어항도 단추도 가리지 않는다
    function stack(L) { const row = el('span', { class: 'deco-pile', role: 'group', 'aria-label': '겹쳐 있는 장식' }, el('small', {}, '앞'), el('span', {}, L.map((q, n) => el('button', { type: 'button', 'aria-label': `${info(q.id).name}. 앞에서 ${n + 1}번째`, 'aria-pressed': String(q === ed.sel), onclick: () => { pick(q, L); } }, Easy.decor(skin(q), 36)))), el('small', {}, '뒤')); requestAnimationFrame(() => { const b = row.querySelector('[aria-pressed=true]'), w = b && b.parentNode; if (w) w.scrollLeft = b.offsetLeft - w.offsetLeft - w.clientWidth / 2 + 22; }); return row; }
    function goods() {
      const L = DECOR.filter(d => d.cat === cat), have = L.filter(d => left(d.id) > 0).sort((a, b) => X ? X.lent(b.id) - X.lent(a.id) : 0), more = s.act >= 2 ? Stock.sort(L.filter(d => left(d.id) <= 0 && (d.price || d.craft) && Stock.open(d))) : [];
      const off = d => el('button', { class: 'deco-item off', 'aria-label': `${d.name} ${d.price ? '사기' : '만들기'}`, onclick: () => get(d) }, World.pic(d.id, 62), Stock.badge(d.id), useMark(d), el('small', {}, d.name), el('em', {}, d.price ? `${d.price}코인` : '만들기'));
      const shelf = cat !== 'plant' ? more.map(off) : [...more.filter(d => Stock.isNew(d.id)).map(off), ...Object.keys(Plants.JOB).flatMap(k => { const M = more.filter(d => !Stock.isNew(d.id) && Plants.job(d.id) === k); return M.length ? [el('b', { class: 'deco-sort' }, Plants.JOB[k][0].split(' ').map(w => el('span', {}, w))), ...M.map(off)] : []; })];
      const out = [...have.map(d => { const b = el('button', { class: 'deco-item', 'aria-label': `${d.name} 놓기${USE[d.use] ? '. 베타가 ' + USE[d.use][0] : ''}` }, World.pic(d.id, 62), useMark(d), el('small', {}, d.name), left(d.id) > 1 ? el('i', {}, left(d.id)) : null, X && X.lent(d.id) ? el('span', { class: 'exlend' }, '빌림') : null); grab(b, d.id); return b; }), ...shelf];
      return out.length ? out : [el('p', {}, '이 칸의 장식은 모두 놓았어요.')];
    }
    // 톡 누르면 알맞은 자리에, 위로 끌면 손가락을 따라간다
    function grab(b, id) {
      let p = null, live = false; b.onpointerdown = e => { p = [e.clientX, e.clientY]; live = false; };
      b.onpointermove = e => { if (!p) return; if (!live) { const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (Fit.wide ? Math.hypot(dx, dy) < 8 : dy > -10 || Math.abs(dx) > Math.abs(dy) * 1.2) return; const [x, y] = at(e), z = info(id).size * (st.u || st.w), i = place(id, [x, y + z * .4]); if (!i) { p = null; return; } live = true; try { b.setPointerCapture(e.pointerId); } catch (q) {} start(i, x, y, 1); Sound.plop(); } move(e); };
      const up = e => { if (live) { live = false; p = null; b.skip = e.type === 'pointerup'; setTimeout(() => b.skip = false, 60); end(); } p = null; }; b.onpointerup = up; b.onpointercancel = up; b.onclick = () => { if (!b.skip) put(id); };
    }
    async function get(d) {
      if (d.price) { if (s.coin < d.price) { Sound.no(); return toast(`${d.price - s.coin}코인이 더 필요해요`); } if (!await ask(`${d.name} 사기`, `${d.text} ${d.shop ? '수초 가게에서' : '잡화점에서'} 바로 가져다줘요. ${d.price}코인이에요.`, '살래요')) return; s.coin -= d.price; Boon.spend(d.price); Sound.coin(); }
      else { const no = Object.entries(d.craft).filter(([k, n]) => (s.mats[k] || 0) < n); if (no.length) { Sound.no(); return toast(`${no.map(([k, n]) => `${ITEMS.find(i => i.id === k).name} ${n - (s.mats[k] || 0)}개`).join(', ')}가 더 필요해요`); } if (!await ask(`${d.name} 만들기`, `${Object.entries(d.craft).map(([k, n]) => `${ITEMS.find(i => i.id === k).name} ${n}개`).join(', ')}를 써요.`, '만들래요')) return; for (const [k, n] of Object.entries(d.craft)) Core.give(k, -n); s.vital += 2; Sound.good(); }
      if (!ed) return; s.decor[d.id] = (s.decor[d.id] || 0) + 1; put(d.id);
    }
    function swatch(o) {
      const kind = cat, id = kind + ':' + o.id, ok = !o.price || own[id] || !!X && X.free(kind, o.id), c = Scenes.late(el('canvas', { width: 116, height: 116 }), g => { g.imageSmoothingEnabled = !px();
      if (kind === 'floor') g.drawImage(floorArt(o.id, px() ? 195 : 390, px() ? 422 : 844, px()), 0, px() ? 340 : 680, px() ? 80 : 160, px() ? 80 : 160, 0, 0, 116, 116);
      else if (kind === 'water') { if (!poster(g, o.id, 0, 0, 116, 116)) { room(g, 0, -96, 116, 232); g.fillStyle = 'rgba(190,230,224,.3)'; g.fillRect(0, 0, 116, 116); } }
      else { room(g, 0, 0, 116, 170); g.fillStyle = 'rgba(40,80,90,.45)'; g.fillRect(0, 0, 116, 116); if (o.id) { const e = g.createLinearGradient(0, 24, 0, 116); e.addColorStop(0, `rgba(${LIGHT[o.id]},.95)`); e.addColorStop(1, `rgba(${LIGHT[o.id]},0)`); g.fillStyle = e; quad(g, [36, 30], [80, 30], [112, 116], [4, 116]); g.fill(); g.fillStyle = '#4b5358'; g.fillRect(28, 22, 60, 9); } } });
      return el('button', { class: 'deco-item deco-swatch', 'aria-pressed': String((T[kind] || '') === o.id), 'aria-label': o.name, onclick: async () => { Sound.tap(); if ((T[kind] || '') === o.id) return; const was = T[kind] || ''; if (ok) snap(); T[kind] = o.id; st.backdrop(); if (!ok) { if (s.coin < o.price) { toast(`미리 보기예요. ${o.price - s.coin}코인이 더 필요해요`); setTimeout(() => { if (T[kind] === o.id) { T[kind] = was; st.backdrop(); draw(); } }, 1800); return; } const y = await ask(`${o.name}, 마음에 들어요?`, `${o.price}코인이에요. 한 번 사면 모든 어항에서 쓸 수 있어요.`, '살래요'); T[kind] = was; if (!y || !ed) return st.backdrop(); snap(); s.coin -= o.price; own[id] = 1; T[kind] = o.id; Sound.coin(); } else Sound.wipe(); st.backdrop(); changed(); } }, c, ok ? null : Stock.badge(id), el('small', {}, o.name), ok ? null : el('em', {}, `${o.price}코인`));
    }
    function auto() {                                               // 가진 것으로 보기 좋게: 큰 것은 한쪽에, 키 큰 수초는 뒤에, 작은 것은 앞에
      snap(); const pool = T.items.map(skin); for (const d of DECOR) for (let n = 0; n < Math.min(2, left(d.id)); n++) pool.push(n && looksOf(d) ? d.id + '~' + (Math.random() < .5 ? 1 : 2) : d.id); if (!pool.length) return toast('놓을 장식이 없어요'); T.items.length = 0; moves.clear(); ed.sel = null;
      const r = () => Math.random(), mix = pool.sort(() => r() - .5), take = (f, n) => { const o = []; for (let i = 0; i < mix.length && o.length < n; i++) if (f(info(mix[i])) && !o.includes(mix[i])) o.push(...mix.splice(i--, 1)); return o; }, sd = r() < .5 ? 1 : -1, X = v => .5 + sd * v, add = (id, x, y, k = 1) => T.items.push({ id: plain(id), ...(id.includes('~') ? { v: +id.split('~')[1] } : {}), x: clamp(x, info(id).size * k * .42, 1 - info(id).size * k * .42), y, s: info(id).size * k, flip: r() < .5 ? 1 : 0, n: 1, k: next(T), on: 0 });
      const floorOnly = f => d => !d.base && f(d); take(floorOnly(d => d.sway && d.size >= .5), 2).forEach((id, n) => add(id, X(n ? .36 : -.4), .8 + r() * .012)); take(floorOnly(d => !d.sway && d.size >= .48), 1).forEach(id => add(id, X(-.2 + r() * .06), .85)); take(floorOnly(d => !d.sway && d.size >= .36), 1).forEach(id => add(id, X(.27), .835, .9)); take(floorOnly(d => d.sway && d.size < .5), 2).forEach((id, n) => add(id, X(n ? .42 : -.02), n ? .87 : .81)); take(floorOnly(d => d.size < .36), 3).forEach((id, n) => add(id, X([.12, -.42, .34][n]), .9 + n * .012)); take(d => d.base, 1).forEach(id => { add(id, X(-.1), .2); const i = T.items[T.items.length - 1]; Object.assign(i, settle(T, i, st)); });
      if (!st.calm) T.items.forEach((i, n) => info(i.id).base || moves.set(i.k, { t: st.t + n * .07, y: i.y - .2, d: .45 })); Sound.plop(); visit(T.items[0]); ed.scenes = new Set(scenesOf(T).map(x => x.id)); changed(1);
    }
    function book() { sheet('어항 풍경', [el('p', {}, '장식을 알맞게 놓으면 풍경이 나타나요. 처음 찾을 때마다 30코인을 받아요.'), el('div', { style: 'display:grid;gap:8px' }, TANK_SCENES.map(x => el('div', { class: 'note' }, (s.tankScenes || {})[x.id] ? el('b', {}, x.name) : el('span', { class: 'muted' }, x.hint)))), Object.keys(s.tankFacts || {}).length ? el('h3', {}, '진짜 베타 이야기') : null, TANK_FACTS.filter(x => (s.tankFacts || {})[x.at]).map(x => el('p', {}, x.text + '.'))]); }
    function close() { grow.disconnect(); clearTimeout(bye); clearTimeout(ed.calm); dims.clear(); dirty = true; pad.remove(); Stock.saw([...seen]); ed = null; moves.clear(); glad.length = 0; st.rest = null; st.on = {}; st.zoom = zoom; box.style.transition = box.style.transform = ''; $('#app').classList.remove('decorating'); Core.save(); }
    // 다 꾸미면 서랍을 치우고 한 번 감상한다
    function finish() {
      ed.sel = null; const n = Core.stars(f), w = scenesOf(T).slice(-1)[0]; close(); box.style.transition = 'transform .4s'; Sound.good(); st.wander = true; let over = false; const out = () => { if (over) return; over = true; clearTimeout(tm); Home.enter(); }, tm = setTimeout(out, 5000);
      $('#ui').replaceChildren(el('div', { class: 'deco-end', onclick: e => { if (!e.target.closest('button')) out(); } }, el('div', {}, el('b', {}, `${nameOfFish(f)}의 어항`), w ? el('span', { class: 'muted' }, w.name) : null, T.items.length ? el('span', { class: 'deco-stars', role: 'img', 'aria-label': `어울림 별 ${n}개` }, [1, 2, 3].map(k => el('i', { class: k <= n ? 'on' : '' }))) : null, el('div', { class: 'two' }, btn('사진 찍기', () => { Book.shoot(f); out(); }, 'sub', 'camera'), btn('좋아요', out)))));
    }
    st.on = { draw: g => {
      if (X) X.draw(g);
      const D = ed && ed.drag, i = ed && ed.sel; if (D && D.go && !D.out) { const o = D.i, t = settle(T, o, st), z = sizeOf(T, o, st); g.save(); g.strokeStyle = '#fffdf4'; g.fillStyle = 'rgba(255,253,244,.35)'; g.lineWidth = px() ? 3 : 2; g.setLineDash([6, 5]); g.beginPath(); g.ellipse(t.x * st.W, t.y * st.H, z * .42, z * .09, 0, 0, TAU); g.fill(); g.stroke(); if (t.y - o.y > .03) { g.beginPath(); g.moveTo(o.x * st.W, o.y * st.H); g.lineTo(t.x * st.W, t.y * st.H); g.stroke(); } g.restore(); }
      else if (i && !moves.has(i.k)) { const z = sizeOf(T, i, st), a = z * .56, h = z * tall(skin(i)) * 1.02, x = i.x * st.W, y = i.y * st.H + 6, c = 12; g.save(); g.strokeStyle = '#fffdf4'; g.lineWidth = 3; g.shadowColor = 'rgba(20,50,60,.6)'; g.shadowBlur = px() ? 0 : 4; g.beginPath(); for (const [sx, sy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const X = x + sx * a, Y = y - sy * h; g.moveTo(X, Y + (sy ? c : -c)); g.lineTo(X, Y); g.lineTo(X - sx * c, Y); } g.stroke(); g.restore(); }
      for (const h of glad) { const e = (st.t - h.t) / 1.5; if (e < 0 || e > 1) continue; heart(g, h.x + Math.sin(e * 6) * 6, h.y - e * 70, 9, Math.min(1, (1 - e) * 2)); } while (glad.length && st.t - glad[0].t > 1.5) glad.shift();
    } };
    if (!s.tankGift && !X) { s.tankGift = 1; for (const id of ['vallis', 'moss', 'drift', 'pot', 'fern']) s.decor[id] = (s.decor[id] || 0) + 1; Core.save(); toast('창고에서 장식 다섯 개를 찾았어요', 3600); }
    if (gift) cat = info(gift).cat; st.backdrop(); draw(); look(); setLift(); rest(); if (gift) setTimeout(() => { if (ed && left(gift) > 0) put(gift); }, 450);
  }
  function advice(f, T, n) { const M = { warm: '따뜻한', cool: '시원한', dark: '짙은', light: '환한', green: '초록' }, m = [...Core.moodOf(f)][0]; return !T.items.length ? '' : n === 3 ? '베타와 아주 잘 어울려요' : m ? `${M[m]} 느낌의 장식이 잘 어울려요` : '마음껏 꾸며 보세요'; }
  function heart(g, x, y, r, a) { g.save(); g.globalAlpha = a; g.translate(x, y); g.fillStyle = '#e8705f'; if (px()) { for (const [u, v, w, h] of [[-3, -2, 2, 1], [1, -2, 2, 1], [-4, -1, 8, 2], [-3, 1, 6, 1], [-2, 2, 4, 1], [-1, 3, 2, 1]]) g.fillRect(u * r / 4, v * r / 4, w * r / 4, h * r / 4); } else { g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.6, 0, -r * .9, -r * 1.2, 0, -r * .4); g.bezierCurveTo(r * .9, -r * 1.2, r * 1.6, 0, 0, r); g.fill(); } g.restore(); }
  return { order: items => { const T = tankOf(items); return T ? sorted(T) : items; }, room, LIKES, sheetOf, looks: fetchLooks, mask, tall, refresh: () => ed && ed.redraw(), get dragging() { return !!(ed && ed.drag && ed.drag.go); }, open, poster, grit, pic: id => pic(POSTER[id][0]), paint, tank, pane, atHome, warm, floor, mini, spots, touch, at, TANK, get editing() { return !!ed; }, _: { settle, scenesOf, FOUND, sizeOf, by, get ed() { return ed; } } };
})();
