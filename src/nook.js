// 집 꾸미기. 일곱 자리에 일곱 테마. 가구를 더 놓지 않고 있는 자리의 모양만 바꾼다. 한 테마를 모두 걸면 방에 계절 바람이 분다
// 테마는 from째 날에 들어온다. 그 전에는 보이지 않는다. was는 n.slow가 없던 때 시작한 기록에서 들어오는 날
// S.nook = { own: { 'cherry:wall': 산 날 }, on: { wall: 'cherry' }, full: { cherry: 1 }, v: 1, old: 처음 넷을 이미 보던 저장, told: { 테마: 알린 날 }, seen: { 테마: 1 }, slow: 첫날부터 나눠 받는 기록 1, 하던 기록 0 }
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
    { id: 'lotus', from: 1e9, gift: 1, name: '연꽃', wall: [206, 230, 218], cloth: '#7fbca4', deep: '#3f7f6a', trim: '#f6bec9', text: '집들이에 온 이웃들이 하나씩 가져다줘요' },
    { id: 'rain', from: 67, was: 21, name: '수국', wall: [204, 206, 236], cloth: '#a9a4d8', deep: '#6f6cae', trim: '#e4f0fb', text: '빗방울 소리를 들으며 쉬는 수국 방' },
    { id: 'sunny', from: 76, was: 24, name: '해바라기', wall: [250, 230, 160], cloth: '#f2c94c', deep: '#a8792a', trim: '#fff3c4', text: '햇살이 가득한 해바라기 방' },
    { id: 'book', from: 97, was: 34, name: '책방', wall: [190, 206, 176], cloth: '#3f6248', deep: '#5a3c26', trim: '#d8b25a', text: '초록 담요를 덮고 책 읽는 방' },
    { id: 'mush', from: 90, was: 40, name: '버섯 숲', wall: [226, 220, 190], cloth: '#c8463c', deep: '#7a5a3a', trim: '#f7efdc', text: '빨간 버섯과 이끼가 자라는 방' },
    { id: 'cake', from: 103, was: 48, name: '과자점', wall: [200, 236, 218], cloth: '#f3a9b8', deep: '#d9788e', trim: '#fff6ea', text: '딸기 크림이 흘러내리는 달콤한 방' },
    { id: 'betta', from: 111, was: 54, name: '물빛 베타', wall: [176, 214, 236], cloth: '#4a86c8', deep: '#3a4f9a', trim: '#c9a4e4', text: '베타 지느러미로 감싼 방' }].sort((a, b) => a.from - b.from), FIRST = ['cherry', 'xmas', 'moon', 'hanok'];
  const PART = [{ id: 'wall', name: '벽지', cost: 500 }, { id: 'curtain', name: '커튼', cost: 350 }, { id: 'top', name: '창문 위 장식', cost: 250 }, { id: 'hang', name: '천장 장식', cost: 300 }, { id: 'rug', name: '깔개', cost: 300 }, { id: 'seat', name: '의자 방석', cost: 200, late: 1 }, { id: 'table', name: '탁자보', cost: 200, late: 1 }], GIFT = 300;
  // 처음 넷을 이미 고르던 저장(old)에서는 넷이 모두 그대로 보인다
  const N = () => { const s = S(), n = s.nook = s.nook || { own: {}, on: {}, full: {} }; if (!n.v) { n.v = 1; n.old = s.act >= 2 && s.day > 1 ? 1 : 0; n.told = {}; n.seen = {}; if (n.old) FIRST.forEach(id => { n.seen[id] = 1; }); } if (n.slow == null) n.slow = s.day > 1 ? 0 : 1; return n; };
  let over = null; const on = () => over || (S().nook || {}).on || {}, themeOf = id => THEME.find(t => t.id === id), owns = t => PART.some(p => N().own[t.id + ':' + p.id]), here = () => THEME.filter(t => S().day >= (N().slow ? t.from : t.was || t.from) || N().old && FIRST.includes(t.id) || owns(t));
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
  // 벽지 무늬: 테마 그림에서 하나씩 따 온 하얀 모양을 어긋나게 놓는다
  function motif(n, t, size = 26) { const im = art(), at = spotOf(t.id + '-motif'); if (!im.ok) { Scenes.miss++; return; } const k = size / Math.max(at[2], at[3]); n.drawImage(im, ...at, -at[2] * k / 2, -at[3] * k / 2, at[2] * k, at[3] * k); }
  function wall(g, t, at = { walls: WALLS, holes: HOLES, glass: GLASS, y0: 200, y1: 1220 }) {
    const c = g.canvas, W = c.width, H = c.height, p = px(), A = at.w || 780, u = at.u || 1, k = W / A, poly = (m, L) => { m.beginPath(); for (let i = 0; i < L.length; i += 2) m.lineTo(L[i], L[i + 1]); m.closePath(); m.fill(); }, y0 = Math.floor(at.y0 * k), y1 = Math.min(H, Math.ceil(at.y1 * k));
    const mc = document.createElement('canvas'); mc.width = W; mc.height = H; const m = mc.getContext('2d', { willReadFrequently: true }); m.scale(k, k); if (at.mask) m.drawImage(...at.mask, 0, 0, A, at.h || 1688); else at.walls.forEach(L => poly(m, L)); m.globalCompositeOperation = 'destination-out'; (at.holes || []).forEach(L => poly(m, L)); m.globalAlpha = .5; if (at.glass) m.fillRect(...at.glass); m.globalAlpha = 1;
    const M = m.getImageData(0, y0, W, y1 - y0).data, im = g.getImageData(0, y0, W, y1 - y0), d = im.data, R = t.wall.map((v, i) => v / CREAM[View.style][i]);
    for (let i = 0; i < d.length; i += 4) { const a = p ? (M[i + 3] > 190 ? 1 : M[i + 3] > 70 ? .5 : 0) : M[i + 3] / 255; if (!a) continue; for (let j = 0; j < 3; j++) d[i + j] *= 1 + (R[j] - 1) * a; } g.putImageData(im, 0, y0);
    const q = document.createElement('canvas'), z = p ? .5 : k; q.width = Math.round(A * z); q.height = Math.round(H / k * z); const n = q.getContext('2d'); n.scale(z, z); n.fillStyle = n.strokeStyle = '#fff'; for (let y = at.y0 + 30 * u, r = 0; y < at.y1 - 20 * u; y += 40 * u, r++) for (let x = (at.x || 0) + r % 2 * 26 * u; x < A + 10; x += 52 * u) { n.save(); n.translate(x, y); motif(n, t, 26 * u); n.restore(); }
    if (p) { const e = n.getImageData(0, 0, q.width, q.height); for (let i = 3; i < e.data.length; i += 4) e.data[i] = e.data[i] > 100 ? 255 : 0; n.putImageData(e, 0, 0); }
    m.globalCompositeOperation = 'source-in'; m.imageSmoothingEnabled = !p; m.drawImage(q, 0, 0, A, H / k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = p ? .3 : .42; g.drawImage(mc, 0, 0); g.restore();
  }
  // 테마마다 모양이 다른 커튼, 장식, 깔개, 방석, 탁자보와 벽지 무늬. Flow 그림 한 장(art/flow/{wc,px}-nook4.webp)에서의 자리 [왼쪽, 위, 너비, 높이]. 합치기/새테마/bake.py가 적는다
  const PLACE = /*PLACE*/{"wc":{"cherry-curtain":[0,0,170,450],"hanok-curtain":[172,0,170,450],"sea-curtain":[344,0,170,450],"berry-curtain":[516,0,170,450],"maple-curtain":[688,0,170,450],"moon-curtain":[860,0,170,450],"xmas-curtain":[1032,0,170,450],"lotus-curtain":[1204,0,170,450],"sunny-curtain":[1376,0,170,450],"rain-curtain":[1548,0,170,450],"cake-curtain":[1720,0,170,450],"book-curtain":[1892,0,170,450],"mush-curtain":[2064,0,170,450],"betta-curtain":[2236,0,170,450],"cherry-hang":[2408,0,152,300],"hanok-hang":[0,452,71,300],"sea-hang":[73,452,102,300],"berry-hang":[177,452,125,300],"maple-hang":[304,452,162,300],"moon-hang":[468,452,101,300],"xmas-hang":[571,452,104,300],"lotus-hang":[677,452,127,300],"sunny-hang":[806,452,142,300],"rain-hang":[950,452,182,300],"cake-hang":[1134,452,101,300],"book-hang":[1237,452,105,300],"mush-hang":[1344,452,154,300],"betta-hang":[1500,452,128,300],"berry-rug":[1630,452,400,215],"maple-rug":[2032,452,400,215],"sea-rug":[0,754,400,206],"cherry-rug":[402,754,400,205],"cherry-seat":[804,754,276,202],"hanok-seat":[1082,754,276,202],"sea-seat":[1360,754,276,202],"berry-seat":[1638,754,276,202],"maple-seat":[1916,754,276,202],"moon-seat":[2194,754,276,202],"xmas-seat":[0,962,276,202],"lotus-seat":[278,962,276,202],"sunny-seat":[556,962,276,202],"rain-seat":[834,962,276,202],"cake-seat":[1112,962,276,202],"book-seat":[1390,962,276,202],"mush-seat":[1668,962,276,202],"betta-seat":[1946,962,276,202],"cake-rug":[2224,962,400,194],"sunny-rug":[0,1166,400,189],"rain-rug":[402,1166,400,188],"lotus-rug":[804,1166,400,181],"mush-rug":[1206,1166,400,171],"sea-top":[1608,1166,300,168],"moon-rug":[1910,1166,400,164],"betta-rug":[0,1357,400,163],"hanok-top":[402,1357,300,159],"xmas-rug":[704,1357,400,144],"hanok-rug":[1106,1357,400,143],"mush-top":[1508,1357,300,142],"rain-top":[1810,1357,300,141],"cherry-top":[2112,1357,300,133],"sunny-top":[0,1522,300,132],"betta-top":[302,1522,300,128],"maple-top":[604,1522,300,125],"cake-top":[906,1522,300,123],"book-top":[1208,1522,300,122],"book-rug":[1510,1522,400,120],"berry-top":[1912,1522,300,120],"moon-top":[2214,1522,300,120],"xmas-top":[0,1656,300,119],"lotus-top":[302,1656,300,114],"betta-table":[604,1656,640,96],"maple-table":[1246,1656,640,89],"moon-table":[1888,1656,640,88],"cake-table":[0,1777,640,87],"mush-table":[642,1777,640,87],"hanok-table":[1284,1777,640,87],"rain-table":[1926,1777,640,86],"book-table":[0,1866,640,85],"lotus-table":[642,1866,640,84],"sunny-table":[1284,1866,640,82],"cherry-table":[1926,1866,640,81],"berry-table":[0,1953,640,81],"sea-table":[642,1953,640,78],"xmas-table":[1284,1953,640,73],"hanok-motif":[1926,1953,15,48],"berry-motif":[1943,1953,41,48],"moon-motif":[1986,1953,44,48],"rain-motif":[2032,1953,47,48],"cake-motif":[2081,1953,37,48],"mush-motif":[2120,1953,42,48],"cherry-motif":[2164,1953,48,47],"xmas-motif":[2214,1953,48,47],"sunny-motif":[2264,1953,48,46],"book-motif":[2314,1953,48,42],"betta-motif":[2364,1953,48,38],"lotus-motif":[2414,1953,48,32],"maple-motif":[2464,1953,48,26],"sea-motif":[2514,1953,48,25]},"px":{"cherry-curtain":[0,0,42,112],"hanok-curtain":[44,0,42,112],"sea-curtain":[88,0,42,112],"berry-curtain":[132,0,42,112],"maple-curtain":[176,0,42,112],"moon-curtain":[220,0,42,112],"xmas-curtain":[264,0,42,112],"lotus-curtain":[308,0,42,112],"sunny-curtain":[352,0,42,112],"rain-curtain":[396,0,42,112],"cake-curtain":[440,0,42,112],"book-curtain":[484,0,42,112],"mush-curtain":[528,0,42,112],"betta-curtain":[572,0,42,112],"cherry-seat":[0,114,92,67],"hanok-seat":[94,114,92,67],"sea-seat":[188,114,92,67],"berry-seat":[282,114,92,67],"maple-seat":[376,114,92,67],"moon-seat":[470,114,92,67],"xmas-seat":[564,114,92,67],"lotus-seat":[0,183,92,67],"sunny-seat":[94,183,92,67],"rain-seat":[188,183,92,67],"cake-seat":[282,183,92,67],"book-seat":[376,183,92,67],"mush-seat":[470,183,92,67],"betta-seat":[564,183,92,67],"cherry-hang":[0,252,30,60],"hanok-hang":[32,252,14,60],"sea-hang":[48,252,20,60],"berry-hang":[70,252,25,60],"maple-hang":[97,252,32,60],"moon-hang":[131,252,20,60],"xmas-hang":[153,252,21,60],"lotus-hang":[176,252,25,60],"sunny-hang":[203,252,28,60],"rain-hang":[233,252,36,60],"cake-hang":[271,252,20,60],"book-hang":[293,252,21,60],"mush-hang":[316,252,31,60],"betta-hang":[349,252,26,60],"berry-rug":[377,252,100,54],"maple-rug":[479,252,100,54],"sea-rug":[581,252,100,52],"cherry-rug":[0,314,100,51],"cake-rug":[102,314,100,48],"sunny-rug":[204,314,100,47],"rain-rug":[306,314,100,47],"lotus-rug":[408,314,100,45],"mush-rug":[510,314,100,43],"sea-top":[0,367,75,42],"moon-rug":[77,367,100,41],"betta-rug":[179,367,100,41],"hanok-top":[281,367,75,40],"hanok-rug":[358,367,100,36],"xmas-rug":[460,367,100,36],"mush-top":[562,367,75,36],"rain-top":[0,411,75,35],"cherry-top":[77,411,75,33],"sunny-top":[154,411,75,33],"betta-top":[231,411,75,32],"betta-table":[308,411,213,32],"maple-top":[523,411,75,31],"cake-top":[600,411,75,31],"book-rug":[0,448,100,30],"berry-top":[102,448,75,30],"moon-top":[179,448,75,30],"xmas-top":[256,448,75,30],"book-top":[333,448,75,30],"maple-table":[410,448,213,30],"rain-table":[0,480,213,29],"cake-table":[215,480,213,29],"mush-table":[430,480,213,29],"hanok-table":[0,511,213,29],"moon-table":[215,511,213,29],"lotus-top":[430,511,75,28],"lotus-table":[0,542,213,28],"book-table":[215,542,213,28],"sunny-table":[430,542,213,27],"cherry-table":[0,572,213,27],"berry-table":[215,572,213,27],"sea-table":[430,572,213,26],"xmas-table":[0,601,213,24],"hanok-motif":[215,601,7,24],"berry-motif":[224,601,20,24],"moon-motif":[246,601,22,24],"rain-motif":[270,601,23,24],"cake-motif":[295,601,18,24],"mush-motif":[315,601,21,24],"cherry-motif":[338,601,24,23],"xmas-motif":[364,601,24,23],"sunny-motif":[390,601,24,23],"book-motif":[416,601,24,21],"betta-motif":[442,601,24,19],"lotus-motif":[468,601,24,16],"maple-motif":[494,601,24,13],"sea-motif":[520,601,24,12]}}/*END*/, spotOf = (id, st = View.style) => PLACE[st][id];
  const sheets = {}; function art() {
    const st = View.style, key = st; if (sheets[key]) return sheets[key]; const i = sheets[key] = new Image();
    i.onload = () => { i.ok = 1; Scenes.arrive(); for (const k of ['home', 'myroom', 'kitchen']) World.arrived(k, st); }; i.onerror = () => setTimeout(() => delete sheets[key], 9000); i.src = `art/flow/${st}-nook4.webp`; return i;
  }
  // 그림 하나를 왼쪽 위 x, y에 w, h 크기로. flip이면 좌우를 뒤집는다. 아직 오지 않았으면 비워 두고, 오면 다시 그린다
  function pic(g, id, x, y, w, h, flip) {
    const im = art(); if (!im.ok) { Scenes.miss++; return; } const [a, b, c, d] = spotOf(id);
    g.save(); g.imageSmoothingEnabled = !px(); g.imageSmoothingQuality = 'high'; g.translate(x + w / 2, y); if (flip) g.scale(-1, 1); g.drawImage(im, a, b, c, d, -w / 2, 0, w, h); g.restore();
  }
  const LONG = 424;   // 창문 아래 틀
  function curtain(g, t) {
    ink(g); g.fillStyle = t.id === 'hanok' ? '#7a5638' : t.deep; g.beginPath(); g.roundRect(64, 185, 262, 6, 3); g.fill(); g.stroke(); dot(g, 64, 188, 5, t.trim, 1); dot(g, 326, 188, 5, t.trim, 1);
    const [x, y, w, h] = GLASS.map(v => v / 2); for (const back of [0, 1]) { g.save(); g.beginPath(); if (back) g.rect(x + 1, y, w - 2, h); else { g.rect(0, 0, 390, y - 13); g.rect(0, 0, x - 7, 844); g.rect(x + w + 7, 0, 390, 844); } g.clip(); if (back) g.globalAlpha = .3; for (const r of [0, 1]) pic(g, t.id + '-curtain', r ? 253 : 64, 189, 73, LONG - 189, r); g.restore(); }   // 어항 유리 너머는 옅게, 유리 테와 기둥은 비켜서
  }
  function top(g, t) { const [, , w, h] = spotOf(t.id + '-top', 'wc'); for (const x of [66, 195]) pic(g, t.id + '-top', x, 158, 129, 129 * h / w); }
  function hang(g, t) { const [, , w, h] = spotOf(t.id + '-hang', 'wc'), H = 104, W = H * w / h; for (const x of [127, 263]) pic(g, t.id + '-hang', x - W / 2, 102, W, H, x > 200); }
  function rug(g, t) { const [, , w, h] = spotOf(t.id + '-rug', 'wc'), H = 172 * Math.min(h / w, .4); pic(g, t.id + '-rug', 176, 630 - H / 2, 172, H); }
  function table(g, t) { const [, , w, h] = spotOf(t.id + '-table', 'wc'); pic(g, t.id + '-table', 83, 503, 307, 307 * h / w); }      // 어항 받침 탁자의 앞자락
  function seat(g, t) { pic(g, t.id + '-seat', 0, 0, 80, 58.6); }             // 고르는 칸에 보일 의자. 방의 의자는 world.js가 stool로 그린다
  // 지금 걸친 방석이 놓인 의자 그림. 없으면 null(맨 의자), 오는 중이면 0
  function stool() { const o = { ...on(), ...trial }; if (!o.seat) return null; const im = art(); if (!im.ok) return 0; return { im, at: spotOf(o.seat + '-seat'), wide: 276 / 204 }; }
  const ART = { wall, table, rug, hang, curtain, top, seat };
  // world.js가 방 그림을 그린 바로 뒤에 부른다
  function draw(g, w, h) {
    const o = { ...on(), ...trial }; if (o.wall) wall(g, themeOf(o.wall)); const L = ['table', 'rug', 'hang', 'curtain', 'top'].filter(k => o[k]); if (!L.length) return;
    const k = px() ? .5 : g.canvas.width / w, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const q = c.getContext('2d'); q.scale(c.width / 390, c.height / 844); for (const id of L) ART[id](q, themeOf(o[id]));
    if (px()) { const im = q.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : d[i] > 60 ? 77 : 0; q.putImageData(im, 0, 0); } g.imageSmoothingEnabled = !px(); g.drawImage(c, 0, 0, w, h);
  }
  // PC의 넓은 방: 가운데뿐 아니라 옆벽까지 같은 벽지를 바른다. 벽 자리는 art/flow/wide-wall.webp(위부터 거실, 내 방, 주방)
  let side = null; const WIDE = ['home', 'myroom', 'kitchen'];
  function wide(g, name, a) {
    const R = Annex.now(), id = { ...(R ? R.on : on()), ...trial }.wall, i = WIDE.indexOf(name); if (!id || i < 0) return; if (!side) { side = new Image(); side.onload = () => { side.ok = 1; WIDE.forEach(k => World.arrived(k, View.style)); }; side.onerror = () => setTimeout(() => { side = null; }, 9000); side.src = 'art/flow/wide-wall.webp'; } if (!side.ok) { Scenes.miss++; return; }
    const u = a.cw / 780; wall(g, themeOf(id), { mask: [side, 0, i * 384, 688, 384], w: a.w, h: a.h, u, x: a.x % (52 * u) - 52 * u, y0: 0, y1: a.h });
  }
  // 한 테마를 모두 건 방에는 꽃잎, 눈, 별, 불빛이 떠다닌다
  function air() {
    N(); const R = Annex.now(), o = { ...(R ? R.on : on()), ...trial }, id = R ? fullOf(R, o) : setOf(o); if (!id || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = $('#scene'), W = box.clientWidth, H = box.clientHeight, c = el('canvas', { class: 'air', width: W, height: H, style: `width:${W}px;height:${H}px;left:0;top:0;pointer-events:none` }), g = c.getContext('2d'), P = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, v: 9 + Math.random() * 14, p: i })); box.append(c); let t = 0;
    Games.run(c, dt => { if (sheets.length) return; t += dt; g.clearRect(0, 0, W, H); for (const p of P) { const fall = !['moon', 'hanok', 'sea', 'mush', 'betta'].includes(id); p.y += dt * p.v * (fall ? 1 : -.35); if (p.y > H) p.y = -5; if (p.y < 0) p.y = H; const x = p.x + Math.sin(t * .8 + p.p) * 16, r = 2 + p.p % 3; g.globalAlpha = fall ? .8 : .35 + .5 * Math.abs(Math.sin(t + p.p)); g.fillStyle = { cherry: '#f6b9c6', xmas: '#ffffff', moon: '#fff0ae', hanok: '#ffc873', sea: '#e6fbff', berry: '#f7b7c4', maple: '#e8682c', lotus: '#f8bccb', sunny: '#ffd65c', rain: '#cfe2ff', cake: '#ffc4d2', book: '#e0a85c', mush: '#fff0b8', betta: '#c9f2ff' }[id]; if (px()) g.fillRect(Math.round(x), Math.round(p.y), r + 1, r + 1); else { g.beginPath(); /cherry|berry|maple|lotus|sunny|book/.test(id) ? g.ellipse(x, p.y, r + 1, r * .6, t + p.p, 0, TAU) : g.arc(x, p.y, r * .8, 0, TAU); g.fill(); } } });
  }

  const CUT = { wall: [0, 150, 120, 76], curtain: [54, 180, 92, 250], top: [60, 150, 140, 76], hang: [84, 100, 86, 108], rug: [172, 592, 180, 76], seat: [-2, -2, 84, 62], table: [81, 494, 112, 46] };
  const HOME = PART;
  // ---------- 고르기: 아래 작은 줄에서 고르면 방이 보이는 채로 바로 바뀐다. 안 산 것도 먼저 걸쳐 보고 산다 ----------
  let trial = null;                                               // 사기 전에 걸쳐 본 것 { 자리: 테마 }. 창을 닫으면 사라진다
  const SPAN = { wall: [150, 470], curtain: [170, 430], top: [150, 240], hang: [100, 212], rug: [560, 660], seat: [440, 640], table: [360, 560] };   // 자리마다 꼭 보여야 하는 높이(방 그림의 세로를 844로 본 자리)
  function thumb(t, p) {
    if (p.own) return Annex.thumb(t, p, el('canvas', { width: 152, height: 116 })); const W = 152, H = 116, bg = p.id === 'wall' ? `rgb(${t.wall})` : '#f0e2c4', [x, y, w, h] = CUT[p.id], k = Math.min(W / w, H / h) * .94, c = el('canvas', { width: W, height: H });
    const back = g => { g.fillStyle = bg; g.fillRect(0, 0, W, H); }; if (p.id === 'wall') return Scenes.late(c, g => { back(g); g.globalAlpha = .62; for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { g.save(); g.translate(i * 38 + r % 2 * 19, 14 + r * 30); motif(g, t, 24); g.restore(); } });
    return Scenes.late(c, g => { back(g); g.translate(W / 2 - (x + w / 2) * k, H / 2 - (y + h / 2) * k); g.scale(k, k); if (p.id === 'curtain') ink(g); ART[p.id](g, t); });
  }
  function open(id) {
    if (window.place !== 'room') { World.stageFull(); World.room(); }
    const s = S(), n = N(), app = $('#app'), key = (t, p) => t.id + ':' + p.id, R = Annex.now(), PART = R ? R.parts : HOME, GIFT = R ? R.gift : 300, mine = R ? R.on : n.on, full = R ? R.full : n.full, wear = () => ({ ...mine, ...trial }); const T = here(); T.forEach(t => { n.seen[t.id] = 1; }); id = [id, mine.wall, n.old && Core.season() === 3 ? 'xmas' : ''].find(x => x && T.some(t => t.id === x)) || T[0].id; trial = null; let at = null;
    const tabs = el('div', { class: 'nooktabs', role: 'group', 'aria-label': '테마' }), row = el('div', { class: 'nookrow' }), bar = el('div', { class: 'nookbuy' });
    const p = sheet(R ? `${R.name} 꾸미기` : '집 꾸미기', [R ? null : Party.bar(() => p.close()), bar, row], { tabs, onclose: () => { trial = null; app.classList.remove('nooking'); settle(); } }); p.el.classList.add('nook'); const shade = p.el.previousElementSibling; if (shade && shade.classList.contains('shade')) shade.classList.add('clear'); app.classList.add('nooking');
    function slide(y) { for (const q of ['#scene', '#stage', '#front']) if ($(q)) $(q).style.translate = y ? `0 ${y}px` : ''; }
    // 창을 닫을 때: 방을 다시 그리면 사람 층(#front)이 새로 생긴다. 먼저 그린 뒤 세 층을 지금 보이는 높이에 맞춰 놓고 함께 내려야 사람만 튀지 않는다. 이름표는 방이 멈춘 뒤에 보인다
    function settle() {
      const y = Math.round(parseFloat(getComputedStyle($('#scene')).translate.split(' ')[1]) || 0); World.room();
      const L = ['#scene', '#stage', '#front'].map(q => $(q)).filter(Boolean); L.forEach(q => { q.style.transition = 'none'; }); slide(y); L.forEach(q => q.offsetWidth); L.forEach(q => { q.style.transition = ''; }); slide(0);
      if (!y || matchMedia('(prefers-reduced-motion: reduce)').matches) return; [...$('#ui').children].filter(q => !q.classList.contains('bar')).forEach(q => q.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], 480));
      if (y < 0) { const q = $('#scene').style; q.webkitBoxReflect = 'below'; setTimeout(() => { q.webkitBoxReflect = ''; }, 420); }   // 올라가 있던 방의 아래 빈 자리는 바닥을 거울처럼 이어 채운다
    }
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
  return { wide, ART, pic, get trying() { return trial; }, THEME, PART, thumb, as, draw, air, open, whole, todo, stool, here };
})();
