// PC의 넓은 창. 세로로 그린 그림(가운데)은 그대로 두고, 양옆을 이어 그린 넓은 그림을 뒤에 깐다. 그래서 누를 자리와 걷는 길은 폰과 같은 값을 쓴다
// 켜지는 때는 fit.js의 Fit.wide가 정한다(마우스가 있고 옆으로 넓은 창). 폰에서는 이 파일이 아무 일도 하지 않는다
const Wide = (() => {
  const root = document.documentElement;
  // 넓은 그림의 크기 w x h, 그 안에서 원래 세로 그림이 놓인 자리: 왼쪽 x, 너비 cw, 세로 그림의 몇 부분부터(sy) 몇 부분만큼(sh) 보이나
  const LAND = { over: 1.025, w: 1376, h: 768, x: 511, cw: 354, sy: 0, sh: 1 };
  const ART = { home: { w: 1376, h: 768, x: 415, cw: 546, sy: .25, sh: .65 }, goods: { w: 1376, h: 768, x: 434, cw: 507, sy: .13, sh: .7 } };
  ART.myroom = ART.kitchen = { over: 1.32, w: 1376, h: 768, x: 537.6, cw: 355, sy: 0, sh: 1 }; ART.adopt = ART.goods; ART.lab = { ...ART.goods, sy: .17 }; ART.plants = { ...ART.goods, sy: .2 }; for (const n of ['field1', 'field2', 'field3', 'field4', 'field5', 'wash', 'lotus', 'mill', 'farm', 'forest', 'ruins', 'nipa', 'falls', 'reed', 'maple', 'lake', 'peat', 'marsh', 'spring', 'warm']) ART[n] = LAND;
  const base = n => ART[n] ? n : n.replace(/2$/, ''), has = n => Fit.wide && !!ART[base(n)];
  const roomy = () => root.classList.toggle('roomy', Fit.wide);   // 넓은 창에서는 모든 화면이 좌우 끝까지 쓴다
  // 어느 장면을 어디에 얼마나 크게 놓을지. 창을 빈틈없이 덮고 남는 쪽을 자른다
  function frame(name, W, H) {
    roomy(has(name)); if (!has(name)) return null; const a = ART[base(name)], flip = base(name) !== name, s = Math.max(W / a.w, H / a.h) * (a.over || 1), w = a.cw * s, h = w * 844 / 390, L = (W - a.w * s) / 2, T = (H - a.h * s) * (a === LAND ? .7 : .6);
    return { w, h, x: L + (flip ? a.w - a.x - a.cw : a.x) * s, y: T - a.sy * h, L, T, aw: a.w * s, ah: a.h * s };
  }
  // 논 다섯의 픽셀 그림은 수채화와 따로 그린 것이라 빛깔이 달라서, 넓은 그림만 쓴다(자리는 같다)
  // 넓은 그림을 깔고, 원래 그림을 가장자리만 흐리게 하여 얹는다. 끝나면 g의 원점은 원래 그림의 왼쪽 위다
  function paint(g, f, name, look, d, more) {
    g.setTransform(d, 0, 0, d, 0, 0); Scenes.paint(g, 'wide-' + name, f.aw, f.ah, look); if (more) Nook.wide(g, name, ART[name]); if (look.style === 'px' && /^field/.test(name)) { g.translate(f.x - f.L, f.y - f.T); return; } const c = document.createElement('canvas'), q = look.style === 'px' ? 1 : d; c.width = Math.round(f.w * q); c.height = Math.round(f.h * q); const x = c.getContext('2d'); x.scale(q, q); x.imageSmoothingEnabled = look.style !== 'px';
    Scenes.paint(x, name, f.w, f.h, look); if (more) more(x, f.w, f.h, more.split); const e = Math.min(26, f.w * .05) / f.w, m = x.createLinearGradient(0, 0, f.w, 0); m.addColorStop(0, '#0000'); m.addColorStop(e, '#000'); m.addColorStop(1 - e, '#000'); m.addColorStop(1, '#0000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = m; x.fillRect(0, 0, f.w, f.h);
    g.translate(f.x - f.L, f.y - f.T); g.drawImage(c, 0, 0, f.w, f.h); if (more && more.split) more(g, f.w, f.h, 2);
  }
  // 풍경 전체에 빛깔을 입힐 때: 원점을 넓은 그림의 왼쪽 위로 잠깐 옮긴다
  function over(g, sc, fn) { const f = sc.wide; if (!f) return fn(g, sc.w, sc.h); g.save(); g.translate(f.L - f.x, f.T - f.y); fn(g, f.aw, f.ah); g.restore(); }
  // 마을: PC용으로 건물을 좌우 끝까지 펼쳐 새로 그린 지도(1376 x 768). 자리 값의 뜻은 world.js의 MAPS와 같다. unit은 사람과 소품의 크기를 재는 너비
  const VILLAGE = { asp: 768 / 1376, unit: .6, top: .06, foot: .935, jars: [[.334, .868, .025], [.357, .851, .025], [.38, .834, .025]], lamps: [[.413, .5], [.425, .66], [.58, .66], [.59, .5]],
    at: { home: [.035, .07, .2, .285, .185, .335], adopt: [.4, .06, .185, .26, .455, .345], lab: [.79, .05, .12, .31, .795, .385], goods: [.125, .385, .18, .26, .265, .645], plaza: [.44, .335, .12, .3, .5, .69], empty: [.71, .4, .15, .245, .725, .645], stand: [.275, .69, .125, .225, .425, .9], gate: [.62, .72, .11, .225, .6, .925], plants: [.025, .65, .15, .25, .2, .925] }, shop: [.1, .905, .135],
    go: { home: [.17, .24], adopt: [.42, .52], goods: [.23, .32], plaza: [.42, .58], lab: [.755, .83], stand: [.41, .45], empty: [.7, .78], gate: [.56, .69], plants: [.17, .25] },
    folk: { guest1: [.52, .71, .46, .56], guest2: [.28, .645, .23, .33], guest3: [.75, .65, .7, .79], guest4: [.49, .345, .43, .52], boat: [.88, .885], peddler: [.6, .6] },
    town: { cart: [.395, .625], post: [.255, .345], tea: [.89, .68], fount: [.475, .78], statue: [.6, .345] }, across: [.89, .935] };
  const BLOOMS = [['pot', .155, .3, .027, 2], ['pot', .43, .325, .027, 2], ['pot', .235, .625, .027, 2], ['flowers', .335, .3, .04, 2], ['flowers', .62, .4, .035, 2], ['flowers', .07, .5, .04, 2], ['flowers', .93, .36, .04, 2],
    ['barrel', .905, .35, .028, 3], ['barrel', .862, .62, .028, 3], ['flowers', .47, .9, .04, 3], ['flowers', .33, .62, .035, 3], ['flowers', .745, .82, .035, 3],
    ['bunting', .22, .49, .095, 4], ['bunting', .495, .2, .11, 4], ['bench', .43, .75, .05, 4], ['koi', .03, .5, .035, 5], ['koi', .54, .86, .032, 5], ['boat', .945, .74, .07, 5], ['arch', .545, .74, .06, 5]];
  // 베타와 장식의 크기를 재는 너비. 넓은 어항에서는 물고기가 창만큼 커지지 않는다
  const unit = (w, h) => Fit.wide && root.classList.contains('roomy') && w > innerWidth * .45 ? Math.min(w, window.place === 'show' ? h * 1.3 : h * .68) : w;

  // 물속 세상의 너비(창의 몇 배): 창이 이미 넓으니 그만큼 줄인다. 끝에서 끝까지 헤엄치는 시간이 폰과 크게 다르지 않게
  const span = kx => { if (!Fit.wide) return kx; const a = document.getElementById('stage'), w = a.clientWidth || innerWidth, h = a.clientHeight || innerHeight; return Math.max(1.3, kx * 1.5 * unit(w, h) / w); };
  // 쇼 어항: 가운데에 두고 베타가 크게 보이는 너비까지만
  const showtank = (W, H) => { if (!Fit.wide) return null; const h = Math.round(H * .345), w = Math.round(Math.min(W * .91, h * 3.3)); return { x: Math.round((W - w) / 2), y: Math.round(H * .385), w, h }; };
  // 어항 쌓기의 땅: 세로 그림을 늘리지 않고 거울처럼 옆으로 잇는다
  function tile(g, im, land, W, H, cam, P) { const w = Math.round(H * .62), lh = land.naturalHeight * w / land.naturalWidth, y = H - lh + cam * .8 + lh * .27; if (y >= H) return; g.imageSmoothingEnabled = !P; const n = Math.ceil((W / w - 1) / 2); for (let i = -n; i <= n; i++) { g.save(); g.translate(Math.round(W / 2 + i * w), y); if (i % 2) g.scale(-1, 1); g.drawImage(im, -w / 2 - .5, 0, w + 1, lh * .73); g.restore(); } }
  // 셋 모으기의 뜰
  function yard(g, id, W, H) { const miss = Scenes.miss, s = Math.max(W / 1376, H / 768), w = 1376 * s, h = 768 * s; g.save(); g.translate((W - w) / 2, (H - h) * .7); Scenes.paint(g, 'wide-' + id, w, h, World.look()); g.restore(); g.fillStyle = 'rgba(24,44,38,.3)'; g.fillRect(0, 0, W, H); if (Scenes.miss !== miss) { const was = stage.paint; Scenes.load(View.style, id).then(() => { if (stage.paint === was) stage.backdrop(); }).catch(() => {}); } }

  // 넓은 어항의 유리 너머: 이어 그린 방의 왼쪽(화분과 문)을 작게 줄였다 늘려 흐릿하게
  const soft = {}; function beyond(g, x, y, w, h, pic) {
    if (!Fit.wide || w < h * 1.15 || w < innerWidth * .45) return false; const st = View.style, im = pic('wide-home'); if (!im) return false; const P = st === 'px';
    if (!soft[st]) { const c = soft[st] = document.createElement('canvas'); c.width = P ? 150 : 200; c.height = P ? 100 : 133; const b = c.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(im, 60, 70, 500, 333, 0, 0, c.width, c.height); b.fillStyle = 'rgba(255,250,236,.2)'; b.fillRect(0, 0, c.width, c.height); }
    const c = soft[st], k = Math.max(w / c.width, h / c.height), sw = w / k, sh = h / k; g.save(); g.imageSmoothingEnabled = !P; g.imageSmoothingQuality = 'high'; g.drawImage(c, (c.width - sw) / 2, 0, sw, sh, x, y, w, h); g.restore(); return true;
  }

  // 어항 화면의 오른쪽 칸: 지금 보는 아이, 돌보기, 다른 어항
  function side(ui, f) {
    if (!Fit.wide) return; const tray = ui.querySelector('.tray'), L = Tanks.homes(), cam = ui.querySelector('.snapper'), box = el('aside', { class: 'pcside', 'aria-label': '어항 정보' });
    box.append(el('header', {}, el('div', {}, el('h2', {}, sexMark(f), nameOfFish(f)), el('p', { class: 'muted' }, `${Core.breedName(f)} · ${Core.TEMPERS[f.temper]}`)), Easy.love(f) || '', cam || ''), tray || '');
    const info = [btn('자세히 보기', () => Home.detail(f), 'sub', 'eye')]; box.append(el('div', { class: 'wcards' }, ...[Long.chip(f, () => Home.detail(f, 'life')), Able.card(f), Tricks.card(f), Show.card(f)].filter(Boolean)), ...info);
    if (L.length > 1) box.append(el('h3', {}, `다른 어항 ${L.length - 1}`), el('div', { class: 'wtanks' }, L.filter(x => x !== f).map(x => el('button', { type: 'button', 'aria-label': `${nameOfFish(x)}의 어항 보기`, onclick: () => { Sound.tap(); Tanks.visit(x); } }, Tanks.tile(Core.tankFor(x), 108, 92), nameTag(x)))));
    ui.append(box);
  }
  // 집: 오른쪽 벽 선반 세 칸에 다른 어항이 산다. 자리는 넓은 그림의 원래 크기로 적었다
  const SHELF = [[1054, 1330, 142, 220], [1054, 1330, 236, 310], [1054, 1330, 330, 406]];
  function shelves(sc, go) {
    const f = sc.wide; if (!f) return null; const me = Home.cur(), L = Tanks.homes().filter(x => x !== me && !Annex.holds(x)), s = f.aw / 1376, box = el('div', { class: 'wshelf' }); let n = 0; const T = f.T + 142 * s, up = Math.max(0, 66 - T);   // 낮은 창에서는 그림 위쪽이 잘려 맨 위 칸이 어항 수와 코인 표시 밑으로 들어간다. 가린 만큼 어항을 줄여 선반에 붙여 놓는다
    for (const [x0, x1, y0, y1] of SHELF) { const cut = y0 === 142 ? up : 0, h = (y1 - y0) * s - cut, w = h * 1.12, gap = 6 * s, fit = Math.floor((x1 - x0) * s / (w + gap)); for (let i = 0; i < fit; i++) { const x = L[n++]; if (!x) break; const left = f.L + x0 * s + ((x1 - x0) * s - fit * (w + gap) + gap) / 2 + i * (w + gap); if (left + w > sc.W - 6) continue; box.append(el('button', { type: 'button', style: `left:${left}px;top:${f.T + y0 * s + cut}px;width:${w}px;height:${h}px`, 'aria-label': `${nameOfFish(x)}의 어항 앞으로`, onclick: () => { Sound.tap(); go(x); } }, Tanks.tile(Core.tankFor(x), Math.round(w), Math.round(h)), nameTag(x))); } }
    return box;
  }
  // 창을 줄이거나 늘려 폰 모양과 가로 모양이 바뀌면 어항 화면을 새로 놓는다(집, 마을, 길은 resize에서 스스로 다시 그린다)
  let was = Fit.wide; addEventListener('resize', () => { if (was === Fit.wide) return; was = Fit.wide; roomy(); if (window.place === 'tank' && !Home.mode && !Decorate.editing) Home.enter(); });
  roomy();
  return { ART, has, roomy, frame, paint, over, beyond, VILLAGE, BLOOMS, unit, span, showtank, tile, yard, side, shelves };
})();
