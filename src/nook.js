// 집 꾸미기. 일곱 자리에 일곱 테마. 가구를 더 놓지 않고 있는 자리의 모양만 바꾼다. 한 테마를 모두 걸면 방에 계절 바람이 분다
// 테마는 from째 날에 들어온다. 그 전에는 보이지 않는다
// S.nook = { own: { 'cherry:wall': 산 날 }, on: { wall: 'cherry' }, full: { cherry: 1 }, v: 1, old: 처음 넷을 이미 보던 저장, told: { 테마: 알린 날 }, seen: { 테마: 1 } }
const Nook = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px';
  const THEME = [
    { id: 'cherry', from: 0, name: '벚꽃', wall: [246, 206, 208], cloth: '#eeb0bb', deep: '#cf7f90', trim: '#fff3ee', text: '창가에 봄이 오래 머물러요' },
    { id: 'xmas', from: 43, name: '크리스마스', wall: [196, 214, 184], cloth: '#b9473f', deep: '#86302c', trim: '#f6efdc', text: '빨간 커튼과 초록 리스로 따뜻하게' },
    { id: 'moon', from: 37, name: '달밤', wall: [168, 178, 214], cloth: '#4b5a8c', deep: '#323d66', trim: '#f4dc92', text: '방 안에 별과 달을 걸어요' },
    { id: 'hanok', from: 10, name: '한옥', wall: [240, 232, 208], cloth: '#e9e2cf', deep: '#b7a98a', trim: '#3f6e74', text: '한지와 청사초롱으로 고즈넉하게' },
    { id: 'sea', from: 17, name: '바다', wall: [184, 218, 222], cloth: '#7ac0c8', deep: '#3f8f9c', trim: '#faeccf', text: '조개와 구슬이 찰랑이는 여름 바다' },
    { id: 'berry', from: 27, name: '산딸기', wall: [206, 222, 178], cloth: '#92b06c', deep: '#5f8048', trim: '#c43e4e', text: '산딸기가 주렁주렁 열린 숲속 방' },
    { id: 'maple', from: 30, name: '단풍', wall: [246, 216, 174], cloth: '#e0924a', deep: '#9c5426', trim: '#803e22', text: '단풍잎과 알밤으로 포근한 가을' },
    { id: 'lotus', from: 1e9, gift: 1, name: '연꽃', wall: [206, 230, 218], cloth: '#7fbca4', deep: '#3f7f6a', trim: '#f6bec9', text: '집들이에 온 이웃들이 하나씩 가져다줘요' }].sort((a, b) => a.from - b.from), FIRST = ['cherry', 'xmas', 'moon', 'hanok'];
  const PART = [{ id: 'wall', name: '벽지', cost: 500 }, { id: 'curtain', name: '커튼', cost: 350 }, { id: 'top', name: '창문 위 장식', cost: 250 }, { id: 'hang', name: '천장 장식', cost: 300 }, { id: 'rug', name: '깔개', cost: 300 }, { id: 'seat', name: '의자 방석', cost: 200, late: 1 }, { id: 'table', name: '탁자보', cost: 200, late: 1 }], GIFT = 300;
  // 처음 넷을 이미 고르던 저장(old)에서는 넷이 모두 그대로 보인다
  const N = () => { const s = S(), n = s.nook = s.nook || { own: {}, on: {}, full: {} }; if (!n.v) { n.v = 1; n.old = s.act >= 2 && s.day > 1 ? 1 : 0; n.told = {}; n.seen = {}; if (n.old) FIRST.forEach(id => { n.seen[id] = 1; }); } return n; };
  let over = null; const on = () => over || (S().nook || {}).on || {}, themeOf = id => THEME.find(t => t.id === id), owns = t => PART.some(p => N().own[t.id + ':' + p.id]), here = () => THEME.filter(t => S().day >= t.from || N().old && FIRST.includes(t.id) || owns(t));
  // 한 테마로 다 채웠는가. 방석과 탁자보가 없던 때 이미 완성한 방은 다섯 가지로도 완성이다
  const setOf = o => { const a = o.wall; return a && PART.every(p => o[p.id] === a || p.late && ((S().nook || {}).full || {})[a]) ? a : ''; }, whole = () => setOf(on());
  const fullOf = (R, o) => o.wall && R.parts.every(p => o[p.id] === o.wall) ? o.wall : '';   // 증축한 방(annex.js)이 한 테마로 다 찼는가
  // 새로 들어온 테마를 사흘 동안 오늘 줄에 알린다. 꾸미기를 열어 보면 사라진다
  function todo() { const s = S(), n = N(); if (s.act < 2 || s.day < 5) return null; const t = here().find(t => !n.seen[t.id] && s.day - (n.told[t.id] = n.told[t.id] || s.day) < 3); return t ? { name: `집 꾸미기. 새로 들어온 ${t.name} 테마`, fn: () => open(t.id) } : Party.todo(); }
  const line = () => px() ? '#2c2320' : 'rgba(84,58,36,.85)';
  const ink = (g, w = 1.3) => { g.lineWidth = px() ? 2 : w; g.strokeStyle = line(); g.lineJoin = g.lineCap = 'round'; };
  const dot = (g, x, y, r, c, l) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (l) g.stroke(); };
  const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
  const flower = (g, x, y, r, c = '#f7c3cc') => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; dot(g, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .48, c); } dot(g, x, y, r * .26, '#e58a96'); };

  // ---------- 그리기: 방 그림의 가로를 390, 세로를 844로 본 자리 ----------
  // 벽지: 방 그림에서 벽이 보이는 자리만 골라 물들인다. 그림의 원래 크기(780 x 1688)로 적은 자리이고, 빛과 그늘은 그대로 남는다
  // WALLS는 벽 조각, HOLES는 그 안의 나무, 창, 달력, 어항 받침. GLASS 안은 어항 너머라 옅게 물든다
  const WALLS = [[0, 211, 40, 251, 60, 276, 95, 319, 97, 1121, 85, 1137, 85, 702, 88, 700, 88, 675, 0, 661], [120, 319, 672, 317, 672, 408, 645, 437, 646, 451, 653, 456, 655, 650, 662, 682, 672, 684, 672, 945, 672, 1116, 122, 1116, 120, 800], [698, 317, 780, 221, 780, 350, 760, 351, 698, 393], [698, 690, 728, 668, 752, 670, 764, 682, 780, 685, 780, 1002, 728, 961, 698, 945], [698, 1063, 723, 1063, 723, 1147, 698, 1118], [759, 1031, 780, 1031, 780, 1211, 759, 1190]];
  const HOLES = [[0, 451, 30, 432, 40, 432, 54, 476, 66, 486, 67, 503, 79, 612, 65, 622, 0, 607], [84, 861, 101, 861, 104, 866, 104, 890, 84, 903], [148, 371, 632, 371, 632, 403, 625, 404, 625, 826, 634, 828, 634, 853, 147, 856, 147, 830, 157, 827, 157, 404, 148, 402], [165, 1010, 227, 950, 227, 997, 780, 997, 780, 1063, 233, 1063, 233, 1118, 197, 1118, 197, 1031, 168, 1030], [245, 1060, 274, 1060, 274, 1118, 245, 1118], [664, 1060, 697, 1060, 697, 1118, 664, 1118], [227, 575, 240, 575, 240, 1000, 227, 1000], [717, 575, 729, 575, 729, 1000, 717, 1000], [227, 944, 729, 944, 729, 1000, 227, 1000], [728, 867, 780, 892, 780, 939, 728, 903]], GLASS = [240, 600, 477, 345];
  const CREAM = { wc: [240, 226, 200], px: [232, 200, 146] };
  // 벽지 무늬: 작은 그림을 어긋나게 놓는다
  const MOTIF = {
    cherry(g) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.arc(Math.cos(a) * 5, Math.sin(a) * 5, 3.6, 0, TAU); g.fill(); } }, xmas(g) { g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 0); g.lineTo(0, 9); g.lineTo(-6, 0); g.closePath(); g.fill(); },
    moon(g) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 3.4 : 8; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }, hanok(g) { g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.moveTo(-7, 0); g.lineTo(7, 0); g.moveTo(0, -7); g.lineTo(0, 7); g.stroke(); } };
  MOTIF.lotus = MOTIF.cherry;
  function wall(g, t, at = { walls: WALLS, holes: HOLES, glass: GLASS, y0: 200, y1: 1220 }) {
    const c = g.canvas, W = c.width, H = c.height, p = px(), k = W / 780, poly = (m, L) => { m.beginPath(); for (let i = 0; i < L.length; i += 2) m.lineTo(L[i], L[i + 1]); m.closePath(); m.fill(); }, y0 = Math.floor(at.y0 * k), y1 = Math.min(H, Math.ceil(at.y1 * k));
    const mc = document.createElement('canvas'); mc.width = W; mc.height = H; const m = mc.getContext('2d', { willReadFrequently: true }); m.scale(k, k); if (at.mask) m.drawImage(...at.mask, 0, 0, 780, 1688); else at.walls.forEach(L => poly(m, L)); m.globalCompositeOperation = 'destination-out'; (at.holes || []).forEach(L => poly(m, L)); m.globalAlpha = .5; if (at.glass) m.fillRect(...at.glass); m.globalAlpha = 1;
    const M = m.getImageData(0, y0, W, y1 - y0).data, im = g.getImageData(0, y0, W, y1 - y0), d = im.data, R = t.wall.map((v, i) => v / CREAM[View.style][i]);
    for (let i = 0; i < d.length; i += 4) { const a = p ? (M[i + 3] > 190 ? 1 : M[i + 3] > 70 ? .5 : 0) : M[i + 3] / 255; if (!a) continue; for (let j = 0; j < 3; j++) d[i + j] *= 1 + (R[j] - 1) * a; } g.putImageData(im, 0, y0);
    const q = document.createElement('canvas'), z = p ? .5 : k; q.width = Math.round(780 * z); q.height = Math.round(H / k * z); const n = q.getContext('2d'); n.scale(z, z); n.fillStyle = n.strokeStyle = '#fff'; for (let y = at.y0 + 30, r = 0; y < at.y1 - 20; y += 34, r++) for (let x = r % 2 * 22; x < 790; x += 44) { n.save(); n.translate(x, y); (MOTIF[t.id] || MOTIF.moon)(n); n.restore(); }
    if (p) { const e = n.getImageData(0, 0, q.width, q.height); for (let i = 3; i < e.data.length; i += 4) e.data[i] = e.data[i] > 100 ? 255 : 0; n.putImageData(e, 0, 0); }
    m.globalCompositeOperation = 'source-in'; m.imageSmoothingEnabled = !p; m.drawImage(q, 0, 0, 780, H / k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = t.id === 'hanok' ? .3 : p ? .18 : .24; g.drawImage(mc, 0, 0); g.restore();
  }
  // Flow 그림 모음(art/flow/{wc,px}-nook.webp)에서의 자리 [왼쪽, 위, 너비, 높이]
  const PLACE = {"wc":{"xmas-rug":[0,0,340,215],"cherry-rug":[342,0,340,202],"cherry-curtain":[0,217,102,200],"xmas-curtain":[104,217,108,200],"moon-curtain":[214,217,92,200],"hanok-curtain":[308,217,104,200],"cherry-hang":[414,217,100,160],"xmas-hang":[516,217,85,160],"hanok-hang":[603,217,51,160],"moon-hang":[0,419,73,160],"moon-rug":[75,419,340,155],"hanok-rug":[0,581,340,153],"hanok-top":[342,581,260,145],"cherry-top":[0,736,260,123],"xmas-top":[262,736,340,121],"moon-top":[0,861,260,92]},"px":{"xmas-rug":[0,0,85,54],"cherry-curtain":[87,0,25,50],"cherry-rug":[114,0,85,50],"xmas-curtain":[0,56,27,50],"moon-curtain":[29,56,23,50],"hanok-curtain":[54,56,26,50],"cherry-hang":[82,56,25,40],"xmas-hang":[109,56,21,40],"hanok-hang":[132,56,13,40],"moon-hang":[147,56,18,40],"moon-rug":[0,108,85,39],"hanok-rug":[87,108,85,38],"hanok-top":[0,149,65,36],"cherry-top":[67,149,65,31],"xmas-top":[0,187,85,30],"moon-top":[87,187,65,23]}};
  // 새 테마의 커튼, 장식, 깔개와 모든 테마의 방석, 탁자보 (art/flow/{wc,px}-nook2.webp, 합치기/집꾸미기/bake.py)
  const PLACE2 = {"wc":{"sea-curtain":[0,0,102,200],"berry-curtain":[104,0,102,200],"maple-curtain":[208,0,102,200],"cherry-seat":[312,0,204,174],"xmas-seat":[518,0,204,174],"moon-seat":[724,0,204,174],"hanok-seat":[0,202,204,174],"sea-seat":[206,202,204,174],"berry-seat":[412,202,204,174],"maple-seat":[618,202,204,174],"sea-hang":[824,202,100,160],"berry-hang":[926,202,100,160],"maple-hang":[0,378,100,160],"sea-rug":[102,378,340,155],"berry-rug":[444,378,340,155],"maple-rug":[0,540,340,155],"sea-top":[342,540,260,118],"berry-top":[604,540,260,118],"maple-top":[0,697,260,118],"cherry-table":[262,697,612,58],"xmas-table":[0,817,612,58],"moon-table":[0,877,612,58],"hanok-table":[0,937,612,58],"sea-table":[0,997,612,58],"berry-table":[0,1057,612,58],"maple-table":[0,1117,612,58]},"px":{"cherry-seat":[0,0,68,58],"xmas-seat":[70,0,68,58],"moon-seat":[140,0,68,58],"hanok-seat":[210,0,68,58],"sea-seat":[280,0,68,58],"berry-seat":[350,0,68,58],"maple-seat":[0,60,68,58],"sea-curtain":[70,60,26,50],"berry-curtain":[98,60,26,50],"maple-curtain":[126,60,26,50],"sea-hang":[154,60,25,40],"berry-hang":[181,60,25,40],"maple-hang":[208,60,25,40],"sea-rug":[235,60,85,39],"berry-rug":[322,60,85,39],"maple-rug":[0,120,85,39],"sea-top":[87,120,65,30],"berry-top":[154,120,65,30],"maple-top":[221,120,65,30],"cherry-table":[0,161,204,19],"xmas-table":[206,161,204,19],"moon-table":[0,182,204,19],"hanok-table":[206,182,204,19],"sea-table":[0,203,204,19],"berry-table":[206,203,204,19],"maple-table":[0,224,204,19]}};
  // 집들이 선물 테마 (art/flow/{wc,px}-nook3.webp, 합치기/집들이/bake3.py)
  const PLACE3 = {"wc":{"lotus-curtain":[0,0,102,200],"lotus-seat":[104,0,204,174],"lotus-hang":[310,0,100,160],"lotus-rug":[0,202,340,155],"lotus-top":[342,202,260,118],"lotus-table":[0,359,612,58]},"px":{"lotus-seat":[0,0,68,58],"lotus-curtain":[70,0,26,50],"lotus-hang":[98,0,25,40],"lotus-rug":[125,0,85,39],"lotus-top":[0,60,65,30],"lotus-table":[0,92,204,19]}}, bookOf = id => PLACE.wc[id] ? '' : PLACE2.wc[id] ? 2 : 3;
  const spotOf = (id, st = View.style) => PLACE[st][id] || PLACE2[st][id] || PLACE3[st][id];
  const sheets = {}; function art(two = '') {
    const st = View.style, key = st + two; if (sheets[key]) return sheets[key]; const i = sheets[key] = new Image();
    i.onload = () => { i.ok = 1; Scenes.arrive(); for (const k of ['home', 'myroom', 'kitchen']) World.arrived(k, st); }; i.onerror = () => setTimeout(() => delete sheets[key], 9000); i.src = `art/flow/${st}-nook${two}.webp`; return i;
  }
  // 그림 하나를 왼쪽 위 x, y에 w, h 크기로. flip이면 좌우를 뒤집는다. 아직 오지 않았으면 비워 두고, 오면 다시 그린다
  function pic(g, id, x, y, w, h, flip) {
    const im = art(bookOf(id)); if (!im.ok) { Scenes.miss++; return; } const [a, b, c, d] = spotOf(id);
    g.save(); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.translate(x + w / 2, y); if (flip) g.scale(-1, 1); g.drawImage(im, a, b, c, d, -w / 2, 0, w, h); g.restore();
  }
  function curtain(g, t) {
    ink(g); g.fillStyle = t.id === 'hanok' ? '#7a5638' : t.deep; g.beginPath(); g.roundRect(64, 185, 262, 6, 3); g.fill(); g.stroke(); dot(g, 64, 188, 5, t.trim, 1); dot(g, 326, 188, 5, t.trim, 1);
    for (const r of [0, 1]) t.id === 'hanok' ? pic(g, 'hanok-curtain', r ? 265 : 82, 190, 43, 94, r) : pic(g, t.id + '-curtain', r ? 266 : 66, 187, 58, 99, r);
  }
  function top(g, t) { if (t.id === 'xmas') return pic(g, 'xmas-top', 103, 146, 184, 60); const h = { cherry: 48, moon: 42, hanok: 52, sea: 55, berry: 55, maple: 55, lotus: 55 }[t.id]; for (const x of [66, 195]) pic(g, t.id + '-top', x, 158, 129, h); }
  function hang(g, t) { const [, , w, h] = spotOf(t.id + '-hang', 'wc'), H = 80, W = H * w / h; for (const x of [127, 263]) pic(g, t.id + '-hang', x - W / 2, 102, W, H, x > 200); }
  function rug(g, t) { pic(g, t.id + '-rug', 176, 607, 172, 46); }
  function table(g, t) { pic(g, t.id + '-table', 83, 503, 307, 29); }      // 어항 받침 탁자의 앞자락
  function seat(g, t) { pic(g, t.id + '-seat', 0, 0, 68, 58); }             // 고르는 칸에 보일 의자. 방의 의자는 world.js가 stool로 그린다
  // 지금 걸친 방석이 놓인 의자 그림. 없으면 null(맨 의자), 오는 중이면 0
  function stool() { const o = { ...on(), ...trial }; if (!o.seat) return null; const im = art(bookOf(o.seat + '-seat')); if (!im.ok) return 0; return { im, at: spotOf(o.seat + '-seat') }; }
  const ART = { wall, table, rug, hang, curtain, top, seat };
  // world.js가 방 그림을 그린 바로 뒤에 부른다
  function draw(g, w, h) {
    const o = { ...on(), ...trial }; if (o.wall) wall(g, themeOf(o.wall)); const L = ['table', 'rug', 'hang', 'curtain', 'top'].filter(k => o[k]); if (!L.length) return;
    const k = px() ? .5 : g.canvas.width / w, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const q = c.getContext('2d'); q.scale(c.width / 390, c.height / 844); for (const id of L) ART[id](q, themeOf(o[id]));
    if (px()) { const im = q.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0; q.putImageData(im, 0, 0); } g.imageSmoothingEnabled = !px(); g.drawImage(c, 0, 0, w, h);
  }
  // 한 테마를 모두 건 방에는 꽃잎, 눈, 별, 불빛이 떠다닌다
  function air() {
    N(); const R = Annex.now(), o = { ...(R ? R.on : on()), ...trial }, id = R ? fullOf(R, o) : setOf(o); if (!id || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = $('#scene'), W = box.clientWidth, H = box.clientHeight, c = el('canvas', { class: 'air', width: W, height: H, style: `width:${W}px;height:${H}px;left:0;top:0;pointer-events:none` }), g = c.getContext('2d'), P = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, v: 9 + Math.random() * 14, p: i })); box.append(c); let t = 0;
    Games.run(c, dt => { if (sheets.length) return; t += dt; g.clearRect(0, 0, W, H); for (const p of P) { const fall = ['cherry', 'xmas', 'maple', 'berry', 'lotus'].includes(id); p.y += dt * p.v * (fall ? 1 : -.35); if (p.y > H) p.y = -5; if (p.y < 0) p.y = H; const x = p.x + Math.sin(t * .8 + p.p) * 16, r = 2 + p.p % 3; g.globalAlpha = fall ? .8 : .35 + .5 * Math.abs(Math.sin(t + p.p)); g.fillStyle = { cherry: '#f6b9c6', xmas: '#ffffff', moon: '#fff0ae', hanok: '#ffc873', sea: '#e6fbff', berry: '#f7b7c4', maple: '#e8682c', lotus: '#f8bccb' }[id]; if (px()) g.fillRect(Math.round(x), Math.round(p.y), r + 1, r + 1); else { g.beginPath(); /cherry|berry|maple|lotus/.test(id) ? g.ellipse(x, p.y, r + 1, r * .6, t + p.p, 0, TAU) : g.arc(x, p.y, r * .8, 0, TAU); g.fill(); } } });
  }

  const CUT = { wall: [0, 150, 120, 76], curtain: [58, 180, 120, 110], top: [60, 150, 140, 50], hang: [96, 100, 110, 78], rug: [172, 606, 180, 46], seat: [-4, -3, 76, 64], table: [81, 494, 112, 46] };
  const HOME = PART;
  // ---------- 고르기: 아래 작은 줄에서 고르면 방이 보이는 채로 바로 바뀐다. 안 산 것도 먼저 걸쳐 보고 산다 ----------
  let trial = null;                                               // 사기 전에 걸쳐 본 것 { 자리: 테마 }. 창을 닫으면 사라진다
  const SPAN = { wall: [150, 470], curtain: [150, 300], top: [130, 240], hang: [90, 200], rug: [560, 660], seat: [440, 640], table: [360, 560] };   // 자리마다 꼭 보여야 하는 높이(방 그림의 세로를 844로 본 자리)
  function thumb(t, p) {
    if (p.own) return Annex.thumb(t, p, el('canvas', { width: 152, height: 116 })); const W = 152, H = 116, bg = p.id === 'wall' ? `rgb(${t.wall})` : '#f0e2c4', [x, y, w, h] = CUT[p.id], k = Math.min(W / w, H / h) * .94, c = el('canvas', { width: W, height: H });
    const back = g => { g.fillStyle = bg; g.fillRect(0, 0, W, H); }; if (p.id === 'wall') { const g = c.getContext('2d'); back(g); g.fillStyle = g.strokeStyle = 'rgba(255,255,255,.5)'; for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { g.save(); g.translate(i * 38 + r % 2 * 19, 14 + r * 30); g.scale(1.25, 1.25); (MOTIF[t.id] || MOTIF.moon)(g); g.restore(); } return c; }
    return Scenes.late(c, g => { back(g); g.translate(W / 2 - (x + w / 2) * k, H / 2 - (y + h / 2) * k); g.scale(k, k); if (p.id === 'curtain') ink(g); ART[p.id](g, t); });
  }
  function open(id) {
    if (window.place !== 'room') { World.stageFull(); World.room(); }
    const s = S(), n = N(), app = $('#app'), key = (t, p) => t.id + ':' + p.id, R = Annex.now(), PART = R ? R.parts : HOME, GIFT = R ? R.gift : 300, mine = R ? R.on : n.on, full = R ? R.full : n.full, wear = () => ({ ...mine, ...trial }); const T = here(); T.forEach(t => { n.seen[t.id] = 1; }); id = [id, mine.wall, n.old && Core.season() === 3 ? 'xmas' : ''].find(x => x && T.some(t => t.id === x)) || T[0].id; trial = null; let at = null;
    const tabs = el('div', { class: 'nooktabs', role: 'group', 'aria-label': '테마' }), row = el('div', { class: 'nookrow' }), bar = el('div', { class: 'nookbuy' });
    const p = sheet(R ? `${R.name} 꾸미기` : '집 꾸미기', [R ? null : Party.bar(() => p.close()), bar, row], { tabs, onclose: () => { trial = null; app.classList.remove('nooking'); slide(0); World.room(); } }); p.el.classList.add('nook'); const shade = p.el.previousElementSibling; if (shade && shade.classList.contains('shade')) shade.classList.add('clear'); app.classList.add('nooking');
    function slide(y) { for (const q of ['#scene', '#stage', '#front']) if ($(q)) $(q).style.translate = y ? `0 ${y}px` : ''; }
    // 고른 자리가 창 위로 보이게 방을 위아래로 옮긴다
    function look(q) { const c = World.scene, H = p.el.offsetTop, [a, b] = (R ? R.spans : SPAN)[q.id].map(v => c.y + v / 844 * c.h), low = H - (c.y + c.h), up = -c.y; let y = b > H - 8 ? H - 8 - b : 0; if (a + y < 8) y = b - a > H - 16 ? 8 - a : Math.max(y, 8 - a); slide(Math.round(Math.max(low, Math.min(up, y)))); }
    const repaint = () => { World.redress(); };
    function tap(t, q) {
      const k = key(t, q); at = q; if (t.gift && !n.own[k] && !q.own) return toast('집들이에 온 이웃이 선물로 가져와요'); Sound.pop();
      if (n.own[k]) { const was = trial && trial[q.id]; if (was) delete trial[q.id]; mine[q.id] = mine[q.id] === t.id && !was ? '' : t.id; Core.save(); done(t); }
      else { trial = trial || {}; if (trial[q.id] === t.id) delete trial[q.id]; else trial[q.id] = t.id; }
      repaint(); draw(); look(q);
    }
    function buy(L, cost) {
      if (s.coin < cost) return toast(`코인이 ${cost - s.coin}개 더 있으면 살 수 있어요`); s.coin -= cost; for (const [t, q] of L) { n.own[key(t, q)] = s.day; mine[q.id] = t.id; delete trial[q.id]; } Sound.coin(); L.forEach(x => done(x[0])); Core.save(); repaint(); draw();
    }
    function done(t) { if ((R ? fullOf(R, mine) : whole()) === t.id && !full[t.id]) { full[t.id] = 1; s.coin += GIFT; Sound.big(); toast(`${t.name} ${R ? R.name : '방'}이 완성됐어요! 할머니가 ${GIFT}코인을 주셨어요`, 4200); } }
    function draw() {
      const t = themeOf(id), on = wear(), have = PART.filter(q => n.own[key(t, q)]).length, try1 = PART.filter(q => trial && trial[q.id]).map(q => [themeOf(trial[q.id]), q]), cost = try1.reduce((a, x) => a + x[1].cost, 0);
      tabs.replaceChildren(...T.map(x => el('button', { type: 'button', 'aria-pressed': String(x.id === id), onclick: () => { id = x.id; Sound.page(); draw(); row.scrollLeft = 0; } }, el('i', { style: `background:rgb(${x.wall});border-color:${x.cloth}` }), x.name)));
      { const b = tabs.querySelector('[aria-pressed=true]'); if (b) tabs.scrollLeft = b.offsetLeft - tabs.offsetLeft - 60; }
      bar.replaceChildren(...[el('span', { class: 'chip coin' }, el('i', {}), s.coin.toLocaleString()), try1.length ? btn(won(`${try1.length > 1 ? try1.length + '가지' : try1[0][0].name + ' ' + try1[0][1].name} 사기 · ${cost}코인`), () => buy(try1, cost)) : el('span', { class: 'set', role: 'img', 'aria-label': `${t.name} ${PART.length}가지 가운데 ${have}가지. 모두 모으면 ${GIFT}코인을 받아요` }, Easy.pips(have, PART.length), full[id] ? null : el('small', {}, R ? '다 꾸미면' : '다 모으면'), full[id] ? pict('star') : el('b', { class: 'won' }, el('i', {}), '+' + GIFT))]);
      row.replaceChildren(...PART.map(q => { const own = n.own[key(t, q)], use = on[q.id] === t.id; return el('button', { type: 'button', class: 'nookitem' + (own ? ' own' : ''), 'aria-pressed': String(use), 'aria-label': `${q.name}. ${own ? use ? '걸어 두었어요' : '가지고 있어요' : t.gift && !q.own ? '집들이 선물로 받아요' : `${q.cost}코인. ${use ? '걸쳐 보는 중' : '눌러서 걸쳐 보기'}`}`, onclick: () => tap(t, q) }, thumb(t, q), el('b', {}, q.name.replace(' 장식', '').replace('의자 ', '')), own ? el('small', {}, use ? icon('check') : '') : el('small', {}, t.gift && !q.own ? '집들이 선물' : won(`${q.cost}코인`))); }));
    }
    draw();
  }
  // 다른 차림으로 방을 그린다(집들이 사진)
  function as(look, fn) { const was = trial; over = look; trial = null; try { fn(); } finally { over = null; trial = was; } }
  return { ART, pic, get trying() { return trial; }, THEME, PART, thumb, as, draw, air, open, whole, todo, stool, here };
})();
