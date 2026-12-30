// 모험 물속의 장소마다 다른 소품. 연잎과 줄기, 사원 기둥, 야자 밑동과 뿌리, 폭포 물기둥, 바위. 그림은 art/flow/wc-sea.webp
// 베타 뒤에 까는 그림판을 따로 두어 소품이 베타의 얼굴과 몸을 가리지 않는다. 그림판은 Swim.open에서 지우고 그릴 때 만든다
const Sea = (() => {
  const TAU = Math.PI * 2; let C = null, set = null; const kept = new Map();
  // 물빛 [수채화 색, 가까운 것, 먼 것에 섞는 정도]
  const WATER = { lotus: ['#a9d8bd', .1, .55], ruins: ['#7da47a', .24, .6], nipa: ['#cfc48b', .26, .62], falls: ['#7fc0c8', .26, .55], wash: ['#a9d3da', .2, .55], mill: ['#c3c791', .22, .58], farm: ['#9cc4c8', .2, .55], peat: ['#6b4a2c', .34, .68], reed: ['#c2b478', .22, .58], maple: ['#a9cbcd', .18, .54], spring: ['#a5dcd4', .2, .56], warm: ['#8fc0b8', .24, .58] };
  // 잎에서 줄기가 붙는 자리(가로, 세로), 줄기의 위 끝이 있는 자리(가로)
  const JOINT = { lily1: [.553, .69], lily2: [.537, .52], lily3: [.447, .66], lily4: [.446, .507] }, TOP = { stem1: .67, stem2: .33 };
  // 장소마다 놓는 것: [그림, 가로(W의 몫), 윗자리와 아랫자리(H의 몫), 먼 정도 0~1, 뒤집기]. 먼 것부터 그린다
  const LAY = {
    ruins: [['pillar2', .3, .5, .9, 1], ['pillar1', .78, .42, .9, 1], ['ruinstone', .62, .81, .93, .7], ['pillar1', .13, .27, .95, .4], ['pillar2', .47, .2, .95, .4, 1], ['pillar1', .93, .17, .96, .2], ['ruinstone', .28, .82, .97, .1, 1]],
    nipa: [['mangrove', .3, .52, .87, 1], ['mangrove', .64, .5, .87, 1, 1], ['palmroot', .47, .6, .9, .8, 1], ['mangrove', .88, .5, .92, .5], ['palmroot', .09, .58, .97, .3], ['mangrove', .36, .6, .97, .2, 1], ['palmroot', .71, .62, .98, .1]],
    falls: [['boulder', .34, .8, .92, .8], ['boulder', .66, .82, .92, .8, 1], ['boulder', .18, .8, .97, .2, 1], ['boulder', .5, .83, .98, .1], ['boulder', .84, .79, .97, .2]],
    wash: [['boulder', .3, .84, .93, .8], ['tub', .68, .82, .92, .8], ['boulder', .12, .84, .97, .2, 1], ['boulder', .5, .86, .98, .1], ['tub', .9, .82, .97, .2, 1]],
    mill: [['wheel', .5, .4, .9, 1], ['boulder', .24, .84, .94, .7], ['wheel', .82, .56, .96, .35], ['mlog', .4, .86, .97, .2], ['boulder', .1, .82, .97, .2, 1], ['mlog', .66, .87, .98, .1, 1]],
    farm: [['ctank', .28, .62, .9, .9], ['jars', .54, .78, .92, .8], ['ctank', .76, .62, .92, .7], ['jars', .14, .8, .97, .2], ['ctank', .46, .72, .98, .2], ['jars', .9, .82, .97, .2, 1]],
    peat: [['roots', .28, .5, .88, 1], ['stump', .62, .66, .9, .9], ['roots', .8, .48, .9, .8, 1], ['mlog', .46, .85, .95, .4], ['roots', .1, .56, .97, .2], ['stump', .92, .7, .97, .2, 1], ['mlog', .7, .87, .98, .1]],
    reed: [['cattail1', .26, .4, .9, 1], ['cattail3', .7, .44, .9, 1, 1], ['cattail2', .5, .5, .92, .8], ['mlog', .4, .86, .96, .4], ['cattail1', .08, .38, .97, .2, 1], ['cattail3', .92, .4, .97, .2], ['boulder', .68, .86, .98, .1]],
    maple: [['stonelamp', .3, .56, .9, .9], ['boulder', .56, .82, .92, .8], ['ruinstone', .78, .82, .93, .7], ['boulder', .12, .82, .97, .2, 1], ['stonelamp', .9, .56, .97, .2], ['ruinstone', .46, .85, .98, .1, 1]],
    spring: [['boulder', .3, .8, .92, .8], ['mlog', .54, .84, .92, .8], ['tub', .76, .82, .92, .8], ['boulder', .12, .8, .97, .2, 1], ['boulder', .46, .85, .98, .1, 1], ['boulder', .9, .8, .97, .2]],
    warm: [['pipe', .26, .6, .9, .9], ['boulder', .52, .82, .92, .8], ['pipe', .78, .58, .92, .7, 1], ['boulder', .12, .82, .97, .2, 1], ['boulder', .62, .86, .98, .1], ['pipe', .93, .66, .97, .2]] };
  // 물 밖에 있어야 하는 윗부분은 쓰지 않는다: 부들은 이삭 아래 줄기와 잎만, 빨래통은 거품과 빨래를 빼고 엎어진 채로
  const CUT = id => /^cattail/.test(id) ? .47 : id === 'tub' ? .5 : 0;
  // 정한 높이로 줄이고 물빛을 섞어 둔 조각. top, foot: 위와 아래가 물에 풀리는 길이
  function piece(id, h, land, far, d, top = 0, foot = 0) {
    const a = Pics.art(id); if (!a) return null; const H = Math.max(4, Math.round(h * d)), cut = CUT(id), W = Math.max(4, Math.round(H * a.w / a.h * (/^stem/.test(id) ? .55 : id === 'tub' ? 1 / (1 - cut) : 1))), dry = land === 'lotus' && Core.season() === 3, key = [View.style, id, H, land, far, dry].join(); let c = kept.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), [col, near, deep] = WATER[land]; g.imageSmoothingQuality = 'high'; g.imageSmoothingEnabled = true; if (id === 'tub') { g.save(); g.translate(0, H); g.scale(1, -1); } g.drawImage(a.im, a.x, a.y + a.h * cut, a.w, a.h * (1 - cut), 0, 0, W, H); if (id === 'tub') g.restore(); if (cut && id !== 'tub') top = .4; if (id === 'pipe') { g.clearRect(W * .7, 0, W, H * .2); g.clearRect(W * .858, 0, W, H); }   /* 물속에서는 김이 보이지 않는다 */ if (dry) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(120,84,40,.3)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'color'; const q = document.createElement('canvas'); q.width = W; q.height = H; const u = q.getContext('2d'); u.drawImage(c, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = '#9a7440'; u.fillRect(0, 0, W, H); g.globalAlpha = .85; g.drawImage(q, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }   /* 겨울 연꽃 연못의 잎과 줄기는 물 밖 그림처럼 말라서 갈색이다 */ if (id !== 'plume') { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = near + (deep - near) * far; g.fillStyle = col; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; for (const [n, y0, y1] of [[top, 0, H * top], [foot, H, H * (1 - foot)]]) if (n) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }
    if (kept.size > 60) kept.clear(); kept.set(key, c); return c;
  }
  function layer() {
    if (!C || !C.isConnected) { C = document.createElement('canvas'); C.className = 'fx'; stage.box.insertBefore(C, stage.mateC); }
    const d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(stage.w * d), h = Math.round(stage.h * d); if (C.width !== w || C.height !== h) { C.width = w; C.height = h; } const g = C.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = true; return [g, d];
  }
  // 물속 자리(x, y)에 조각을 놓는다. 화면 밖이면 건너뛴다. lean: 바닥은 두고 위쪽만 기우는 만큼
  function put(g, d, c, x, y, flip, lean = 0) {
    const X = (x - stage.cam[0]) * d, Y = (y - stage.cam[1]) * d, w = c.width, h = c.height; if (X + w + Math.abs(lean * d) < 0 || X - Math.abs(lean * d) > stage.w * d || Y + h < 0 || Y > stage.h * d) return;
    if (!lean) { g.save(); g.translate(Math.round(X) + (flip ? w : 0), Math.round(Y)); if (flip) g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); return; }
    g.save(); g.transform(1, 0, -lean * d / h, 1, X + lean * d, Y); g.drawImage(c, 0, 0); g.restore();
  }
  // 연못: 뒤쪽의 작고 흐린 잎, 앞쪽의 큰 잎. 줄기와 잎이 물결에 같이 기운다
  function pads(g, d, t, W, H, k) {
    set = set && set.W === W ? set : { W, far: Array.from({ length: 6 }, (_, i) => [W * (.1 + i * .163), H * (.077 + i % 2 * .012), [96, 78, 108][i % 3] * k, i]), near: Array.from({ length: 6 }, (_, i) => [W * (.03 + i * .187 + (i % 3) * .012), H * (.1 + (i * 2 % 3) * .011), [206, 158, 226, 176][i % 4] * k, i]) };
    for (const [L, far] of [[set.far, 1], [set.near, 0]]) for (const [x, y, w, i] of L) {
      const id = 'lily' + [1, 2, 3, 4, 3, 2][(i + far * 2) % 6], a = Pics.art(id); if (!a) return; const lean = Math.sin(t * .6 + i * 1.7 + far) * (far ? 6 : 12) * k, bob = Math.sin(t * .9 + i * 2.1) * 2.5 * k, h = w * a.h / a.w, [jx, jy] = JOINT[id], st = i % 2 ? 'stem2' : 'stem1', s = piece(st, H * (far ? .72 : .9), 'lotus', far, d, 0, .3), c = piece(id, h, 'lotus', far, d);
      if (s) put(g, d, s, x - s.width / d * TOP[st], y + bob, 0, lean || .01); if (c) put(g, d, c, x + lean - w * jx, y + bob - h * jy, 0);
    }
  }
  // 폭포: 물기둥 그림 셋이 이어 내려오며 옅어진다
  function falls(g, d, t, W, H) { const h = H * .74, c = piece('plume', h, 'falls', 0, d); if (!c) return; for (const [i, x] of [.18, .5, .82].entries()) for (let n = 0; n < 2; n++) { const u = (t * .42 + n / 2 + i * .29) % 1; g.globalAlpha = .82 * Math.sin(u * Math.PI) ** .7; put(g, d, c, W * x - c.width / d / 2, H * .02 + (u - .5) * h * .2, n); } g.globalAlpha = 1; }
  function draw(land, W, H, k) {
    if (!WATER[land]) return; const [g, d] = layer(), t = stage.calm ? 0 : stage.t; if (land === 'lotus') return pads(g, d, t, W, H, k);
    for (const [id, x, y0, y1, far, flip] of LAY[land]) { const h = H * (y1 - y0), c = piece(id, h, land, far, d, id === 'mangrove' || id === 'palmroot' || id === 'roots' ? .24 : 0, id[0] === 'p' || id === 'mangrove' ? .16 : .1); if (c) put(g, d, c, W * x - c.width / d / 2, H * y0, flip); } if (land === 'falls') falls(g, d, t, W, H);
  }
  // 물살의 결: 양 끝이 옅어지는 흰 붓자국
  let ink = null; function streak(g, x, y, len, thick, a) { let c = ink; if (!c) { c = ink = document.createElement('canvas'); c.width = 96; c.height = 8; const q = c.getContext('2d'), l = q.createLinearGradient(0, 0, c.width, 0); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.6, '#fff'); l.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = l; q.beginPath(); q.ellipse(48, 4, 48, 3.6, 0, 0, TAU); q.fill(); } g.save(); g.globalAlpha *= a; g.translate(x, y); if (len < 0) g.scale(-1, 1); g.drawImage(c, -Math.abs(len) / 2, -thick / 2, Math.abs(len), thick); g.restore(); }
  return { draw, streak, load: () => { Pics.art('lily1'); }, end: () => { if (C) C.remove(); C = null; set = null; kept.clear(); } };
})();
