// 집 꾸미기. 벽지, 커튼, 창문 위, 천장, 깔개 다섯 자리에 네 가지 테마. 한 테마를 모두 걸면 방에 계절 바람이 분다
// S.nook = { own: { 'cherry:wall': 산 날 }, on: { wall: 'cherry' }, full: { cherry: 1 } }
const Nook = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px';
  const THEME = [
    { id: 'cherry', name: '벚꽃', wall: [246, 206, 208], cloth: '#eeb0bb', deep: '#cf7f90', trim: '#fff3ee', text: '창가에 봄이 오래 머물러요' },
    { id: 'xmas', name: '크리스마스', wall: [196, 214, 184], cloth: '#b9473f', deep: '#86302c', trim: '#f6efdc', text: '빨간 커튼과 초록 리스로 따뜻하게' },
    { id: 'moon', name: '달밤', wall: [168, 178, 214], cloth: '#4b5a8c', deep: '#323d66', trim: '#f4dc92', text: '방 안에 별과 달을 걸어요' },
    { id: 'hanok', name: '한옥', wall: [240, 232, 208], cloth: '#e9e2cf', deep: '#b7a98a', trim: '#3f6e74', text: '한지와 청사초롱으로 고즈넉하게' }];
  const PART = [{ id: 'wall', name: '벽지', cost: 500 }, { id: 'curtain', name: '커튼', cost: 350 }, { id: 'top', name: '창문 위 장식', cost: 250 }, { id: 'hang', name: '천장 장식', cost: 300 }, { id: 'rug', name: '깔개', cost: 300 }], GIFT = 300;
  const N = () => S().nook = S().nook || { own: {}, on: {}, full: {} }, on = () => (S().nook || {}).on || {}, themeOf = id => THEME.find(t => t.id === id), whole = () => { const o = on(), a = o.wall; return a && PART.every(p => o[p.id] === a) ? a : ''; };
  const line = () => px() ? '#2c2320' : 'rgba(84,58,36,.85)';
  const ink = (g, w = 1.3) => { g.lineWidth = px() ? 2 : w; g.strokeStyle = line(); g.lineJoin = g.lineCap = 'round'; };
  const dot = (g, x, y, r, c, l) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (l) g.stroke(); };
  const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
  const flower = (g, x, y, r, c = '#f7c3cc') => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; dot(g, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .48, c); } dot(g, x, y, r * .26, '#e58a96'); };

  // ---------- 그리기: 방 그림의 가로를 390, 세로를 844로 본 자리 ----------
  // 벽지: 벽의 크림색 자리만 골라 색을 물들인다. 나무, 창밖, 어항은 그대로 남는다
  function wall(g, t) {
    const c = g.canvas, W = c.width, H = c.height, y0 = Math.round(H * .07), y1 = Math.round(H * .6), im = g.getImageData(0, y0, W, y1 - y0), d = im.data, [R, G, B] = t.wall, p = px();
    for (let y = 0; y < y1 - y0; y++) { const v = (y + y0) / H * 844; for (let x = 0; x < W; x++) { const u = x / W * 390; if (u > 70 && u < 320 && v > 186 || u > 110 && v > 286 || u > 316 && v > 215 && v < 380) continue; const i = (y * W + x) * 4, r = d[i], q = d[i + 1], b = d[i + 2]; const lo = p ? 164 : 182, side = u < 62 || u > 332, fade = Math.min(1, (v - (side ? 62 : 144)) / (side ? 70 : 14)); if (r < lo || fade <= 0 || (p ? q / r < .76 : b < 112 || r - b > 92)) continue;
      const k = Math.min(1, (r - lo) / 26) * (p ? Math.min(1, (q / r - .76) / .05) : Math.min(1, (92 - (r - b)) / 16)) * .92 * fade, l = (r * .4 + q * .4 + b * .2) / (p ? 212 : 228), f = t.id === 'hanok' ? 1 : (Math.floor(u / 11) + Math.floor(v / 11)) % 2 ? 1 : .965; d[i] = r + (Math.min(255, R * l * f) - r) * k; d[i + 1] = q + (Math.min(255, G * l * f) - q) * k; d[i + 2] = b + (Math.min(255, B * l * f) - b) * k; } }
    g.putImageData(im, 0, y0);
  }
  // Flow 그림 모음(art/flow/{wc,px}-nook.webp)에서의 자리 [왼쪽, 위, 너비, 높이]
  const PLACE = {"wc":{"xmas-rug":[0,0,340,215],"cherry-rug":[342,0,340,202],"cherry-curtain":[0,217,102,200],"xmas-curtain":[104,217,108,200],"moon-curtain":[214,217,92,200],"hanok-curtain":[308,217,104,200],"cherry-hang":[414,217,100,160],"xmas-hang":[516,217,85,160],"hanok-hang":[603,217,51,160],"moon-hang":[0,419,73,160],"moon-rug":[75,419,340,155],"hanok-rug":[0,581,340,153],"hanok-top":[342,581,260,145],"cherry-top":[0,736,260,123],"xmas-top":[262,736,340,121],"moon-top":[0,861,260,92]},"px":{"xmas-rug":[0,0,85,54],"cherry-curtain":[87,0,25,50],"cherry-rug":[114,0,85,50],"xmas-curtain":[0,56,27,50],"moon-curtain":[29,56,23,50],"hanok-curtain":[54,56,26,50],"cherry-hang":[82,56,25,40],"xmas-hang":[109,56,21,40],"hanok-hang":[132,56,13,40],"moon-hang":[147,56,18,40],"moon-rug":[0,108,85,39],"hanok-rug":[87,108,85,38],"hanok-top":[0,149,65,36],"cherry-top":[67,149,65,31],"xmas-top":[0,187,85,30],"moon-top":[87,187,65,23]}};
  const sheets = {}; function art() {
    const st = View.style; if (sheets[st]) return sheets[st]; const i = sheets[st] = new Image();
    i.onload = () => { i.ok = 1; Scenes.arrive(); World.arrived('home', st); }; i.onerror = () => setTimeout(() => delete sheets[st], 9000); i.src = `art/flow/${st}-nook.webp`; return i;
  }
  // 그림 하나를 왼쪽 위 x, y에 w, h 크기로. flip이면 좌우를 뒤집는다. 아직 오지 않았으면 비워 두고, 오면 다시 그린다
  function pic(g, id, x, y, w, h, flip) {
    const im = art(); if (!im.ok) { Scenes.miss++; return; } const [a, b, c, d] = PLACE[View.style][id];
    g.save(); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.translate(x + w / 2, y); if (flip) g.scale(-1, 1); g.drawImage(im, a, b, c, d, -w / 2, 0, w, h); g.restore();
  }
  function curtain(g, t) {
    ink(g); g.fillStyle = t.id === 'hanok' ? '#7a5638' : t.deep; g.beginPath(); g.roundRect(64, 185, 262, 6, 3); g.fill(); g.stroke(); dot(g, 64, 188, 5, t.trim, 1); dot(g, 326, 188, 5, t.trim, 1);
    for (const r of [0, 1]) t.id === 'hanok' ? pic(g, 'hanok-curtain', r ? 265 : 82, 190, 43, 94, r) : pic(g, t.id + '-curtain', r ? 266 : 66, 187, 58, 99, r);
  }
  function top(g, t) { if (t.id === 'xmas') return pic(g, 'xmas-top', 103, 146, 184, 60); const h = { cherry: 48, moon: 42, hanok: 52 }[t.id]; for (const x of [66, 195]) pic(g, t.id + '-top', x, 158, 129, h); }
  function hang(g, t) { const [, , w, h] = PLACE.wc[t.id + '-hang'], H = 80, W = H * w / h; for (const x of [127, 263]) pic(g, t.id + '-hang', x - W / 2, 102, W, H, x > 200); }
  function rug(g, t) { pic(g, t.id + '-rug', 176, 607, 172, 46); }
  const ART = { wall, rug, hang, curtain, top };
  // world.js가 방 그림을 그린 바로 뒤에 부른다
  function draw(g, w, h) {
    const o = on(); if (o.wall) wall(g, themeOf(o.wall)); const L = ['rug', 'hang', 'curtain', 'top'].filter(k => o[k]); if (!L.length) return;
    const k = px() ? .5 : g.canvas.width / w, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const q = c.getContext('2d'); q.scale(c.width / 390, c.height / 844); for (const id of L) ART[id](q, themeOf(o[id]));
    if (px()) { const im = q.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0; q.putImageData(im, 0, 0); } g.imageSmoothingEnabled = !px(); g.drawImage(c, 0, 0, w, h);
  }
  // 한 테마를 모두 건 방에는 꽃잎, 눈, 별, 불빛이 떠다닌다
  function air() {
    const id = whole(); if (!id || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = $('#scene'), W = box.clientWidth, H = box.clientHeight, c = el('canvas', { width: W, height: H, style: `width:${W}px;height:${H}px;left:0;top:0;pointer-events:none` }), g = c.getContext('2d'), P = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, v: 9 + Math.random() * 14, p: i })); box.append(c); let t = 0;
    Games.run(c, dt => { if (sheets.length) return; t += dt; g.clearRect(0, 0, W, H); for (const p of P) { const fall = id === 'cherry' || id === 'xmas'; p.y += dt * p.v * (fall ? 1 : -.35); if (p.y > H) p.y = -5; if (p.y < 0) p.y = H; const x = p.x + Math.sin(t * .8 + p.p) * 16, r = 2 + p.p % 3; g.globalAlpha = fall ? .8 : .35 + .5 * Math.abs(Math.sin(t + p.p)); g.fillStyle = { cherry: '#f6b9c6', xmas: '#ffffff', moon: '#fff0ae', hanok: '#ffc873' }[id]; if (px()) g.fillRect(Math.round(x), Math.round(p.y), r + 1, r + 1); else { g.beginPath(); id === 'cherry' ? g.ellipse(x, p.y, r + 1, r * .6, t + p.p, 0, TAU) : g.arc(x, p.y, r * .8, 0, TAU); g.fill(); } } });
  }

  // ---------- 고르기 ----------
  const CUT = { wall: [0, 150, 120, 76], curtain: [58, 180, 120, 110], top: [60, 150, 140, 50], hang: [96, 100, 110, 78], rug: [172, 606, 180, 46] };
  function thumb(t, p) { const c = el('canvas', { width: 136, height: 88, style: 'width:68px;height:44px;border-radius:8px;flex:none' }), g = c.getContext('2d'), [x, y, w, h] = CUT[p.id], k = Math.min(136 / w, 88 / h); g.fillStyle = p.id === 'wall' ? `rgb(${t.wall})` : '#f0e2c4'; g.fillRect(0, 0, 136, 88); if (p.id === 'wall') { g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) for (let j = i % 2; j < 6; j += 2) g.fillRect(i * 16, j * 16, 16, 16); return c; } g.translate(68 - (x + w / 2) * k, 44 - (y + h / 2) * k); g.scale(k, k); if (p.id === 'curtain') ink(g); return Scenes.late(c, q => { q.fillStyle = '#f0e2c4'; q.fillRect(0, 0, 136, 88); q.translate(68 - (x + w / 2) * k, 44 - (y + h / 2) * k); q.scale(k, k); ART[p.id](q, t); }); }
  function open(id = on().wall || (Core.season() === 3 ? 'xmas' : 'cherry')) {
    const s = S(), n = N(), key = (t, p) => t.id + ':' + p.id, tabs = el('div', { class: 'tabs' }, THEME.map(t => el('button', { 'aria-pressed': String(t.id === id), onclick: e => { id = t.id; [...tabs.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.page(); draw(); } }, t.name))), p = sheet('집 꾸미기', [], { tabs, onclose: () => { if (window.place === 'room') World.room(); else Home.ui(); } });
    const show = () => { if (window.place === 'room') World.room(); draw(); };
    function tap(t, q) { const k = key(t, q); if (n.own[k]) { n.on[q.id] = n.on[q.id] === t.id ? '' : t.id; Sound.pop(); } else { if (s.coin < q.cost) return toast(`코인이 ${q.cost - s.coin}개 더 있으면 살 수 있어요`); s.coin -= q.cost; n.own[k] = s.day; n.on[q.id] = t.id; Sound.coin(); }
      if (whole() === t.id && !n.full[t.id]) { n.full[t.id] = 1; s.coin += GIFT; Sound.big(); toast(`${t.name} 방이 완성됐어요! 할머니가 ${GIFT}코인을 주셨어요`, 4200); } Core.save(); show(); }
    function draw() { const t = themeOf(id), have = PART.filter(q => n.own[key(t, q)]).length; p.fill(el('div', { class: 'nookhead' }, Easy.pips(have, PART.length), n.full[id] ? pict('star') : el('b', { class: 'won' }, el('i', {}), '+' + GIFT), Easy.vh(`${t.text}. ${PART.length}가지를 모두 모으면 ${GIFT}코인을 받아요`)), el('div', { class: 'tiles c3' }, PART.map(q => { const own = n.own[key(t, q)], use = n.on[q.id] === t.id, c = thumb(t, q); c.style.cssText = 'width:88%;height:auto;border-radius:8px'; const b = Easy.tile(c, q.name.replace(' 장식', ''), () => tap(t, q), { full: `${q.name}. ${use ? '걸어 두었어요' : own ? '가지고 있어요' : q.cost + '코인'}`, on: use }); if (!own) b.append(el('small', {}, `${q.cost}코인`)); return b; }))); }
    draw();
  }
  return { THEME, PART, draw, air, open, whole };
})();
