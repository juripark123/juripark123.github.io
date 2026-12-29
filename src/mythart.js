// 환상의 베타를 만나는 장면의 그림. 배경, 물건, 떠다니는 것 모두 Google Flow(Nano Banana)로 그린 그림이다. 코드로는 움직임과 빛만 만든다
// art/myth-bg-0~8.webp 배경 네 장씩, art/myth-scene.webp 물건, art/myth-mote.webp 떠다니는 작은 것. 원본과 자르는 법은 합치기/환상장면그림
// 새 장면을 더할 때: 배경은 BG 차례에 이름을, 물건은 pack.py에 더하고 여기 BOX를 바꾼다. 도형으로 그려 넣지 않는다
const MythArt = (() => {
  const TAU = Math.PI * 2, PATH = 'art/myth-', IM = {};
  const BOX = {"inkfish":[0,0,620,571],"scarf":[624,0,159,498],"aurora":[0,575,620,463],"rainbow":[0,1042,820,433],"plate":[824,1042,267,268],"blaze":[1095,1042,166,256],"brushring":[0,1479,248,256],"bolt":[252,1479,164,256],"bud2":[420,1479,79,253],"crack":[503,1479,256,253],"melon":[763,1479,247,249],"coral1":[1014,1479,224,246],"coral2":[0,1739,225,246],"coral3":[229,1739,224,246],"socket":[457,1739,244,244],"stalk":[705,1739,49,239],"sprout":[758,1739,231,237],"open1":[993,1739,256,237],"open2":[0,1989,256,236],"open3":[260,1989,256,236],"fullmoon":[520,1989,235,236],"bubble":[759,1989,234,236],"sunset":[997,1989,233,232],"sun":[0,2229,229,228],"coal1":[233,2229,206,218],"flame":[443,2229,108,209],"ember1":[555,2229,230,205],"puff1":[789,2229,210,200],"smoke":[1003,2229,230,199],"honeydrop":[0,2461,124,198],"half":[128,2461,256,197],"pour":[388,2461,114,185],"dab":[506,2461,180,179],"coal2":[690,2461,256,175],"ember2":[950,2461,256,175],"chevron":[0,2663,177,160],"t-gold":[181,2663,160,160],"t-honey":[345,2663,160,160],"t-yarntex":[509,2663,160,160],"t-indigo":[673,2663,160,160],"t-silk":[837,2663,160,160],"t-iron":[1001,2663,160,160],"seal":[1165,2663,157,158],"maple1":[0,2827,127,150],"maple2":[131,2827,127,150],"maple3":[262,2827,127,150],"maple4":[393,2827,127,150],"maple5":[524,2827,126,150],"chunk":[654,2827,201,134],"splash":[859,2827,244,122],"pin":[1107,2827,120,120],"glint":[0,2981,256,116],"branch":[260,2981,900,113],"water":[1164,2981,57,96],"knot":[1225,2981,93,96],"note1":[0,3101,75,96],"note0":[79,3101,75,96],"wisp":[158,3101,256,95],"ripple":[418,3101,256,82],"stroke":[678,3101,231,78],"comet":[913,3101,256,72]}
    , BIT = {"flake":[0,0,62,72],"bubble":[66,0,71,72],"twig":[141,0,34,72],"leaf1":[179,0,17,72],"shard":[200,0,51,72],"dab":[0,76,72,72],"bolt":[76,76,52,72],"drop":[132,76,43,72],"seed":[179,76,50,72],"maple1":[233,76,61,72],"maple2":[0,152,61,72],"maple3":[65,152,61,72],"bloom":[130,152,72,71],"petal1":[206,152,72,40],"strand":[0,228,72,29],"wisp":[76,228,72,27]}
    , BG = 'ice glow drop moon leaf bow melon bolt coral maple dusk duskb fire ink jade peony lotus moss candy honey knit puff pearl glass fold silk lamp song gear wave mist aurora comet dragon angel devil shell'.split(' ');
  const get = n => { let im = IM[n]; if (!im) { im = IM[n] = new Image(); im.src = PATH + n + '.webp'; } return im; }, ok = im => im.complete && im.naturalWidth > 0;
  const cut = {}, sheet = n => el('canvas', { width: n[0], height: n[1] });
  // 색을 입힌 조각. 흰 그림(alpha만 있는 것)은 그 색이 되고, 붓 자국의 짙고 옅음은 그대로 남는다
  function tinted(file, B, name, col) { const im = get(file), key = file + name + col; if (cut[key]) return cut[key]; if (!ok(im)) return null; const b = B[name], c = sheet([b[2], b[3]]), g = c.getContext('2d'); g.drawImage(im, ...b, 0, 0, b[2], b[3]); if (col) { g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, b[2], b[3]); } return cut[key] = c; }
  // 물건 하나: 이름, (x, y), 긴 쪽의 길이. o: a 진하기, rot 기울기, sx sy 늘리기, ax ay 그림의 어디를 (x, y)에 둘지, tint 색
  function pic(g, name, x, y, size, o = {}) {
    const a = o.a ?? 1, b = BOX[name], im = o.tint ? tinted('scene', BOX, name, o.tint) : get('scene'); if (a <= .01 || size <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(o.rot || 0);
    if (!im || !im.width || !o.tint && !ok(im)) { g.globalAlpha *= .3; g.fillStyle = o.tint || '#fff'; g.beginPath(); g.arc(0, 0, size * .3, 0, TAU); g.fill(); g.restore(); return; }   // 그림이 아직 안 왔을 때도 어디를 만질지는 보인다
    const s = size / Math.max(b[2], b[3]), w = b[2] * s, h = b[3] * s; g.scale(o.sx ?? 1, o.sy ?? 1); g.drawImage(im, ...(o.tint ? [0, 0, b[2], b[3]] : b), -w * (o.ax ?? .5), -h * (o.ay ?? .5), w, h); g.restore();
  }
  // 두 점 사이에 가로로 긴 그림을 늘려 놓는다(줄, 빛 자국)
  const strip = (g, name, x0, y0, x1, y1, w, o = {}) => { const b = BOX[name], d = Math.hypot(x1 - x0, y1 - y0); if (d > 1) pic(g, name, (x0 + x1) / 2, (y0 + y1) / 2, d, { ...o, rot: Math.atan2(y1 - y0, x1 - x0), sy: w / (d * b[3] / b[2]) }); };
  // 붓질로 메운 무늬(금, 꿀, 털실, 남색 종이, 비단실, 쇠). 선이나 면의 색으로 쓴다. 못 받으면 비슷한 색
  const TEX = { gold: '#c8942c', honey: '#f0a030', yarntex: '#b0453a', indigo: '#33457c', silk: '#efe0bc', iron: '#463f3a' }, pat = {};
  const tex = (g, n) => { if (pat[n]) return pat[n]; const c = tinted('scene', BOX, 't-' + n, ''); return c ? pat[n] = g.createPattern(c, 'repeat') : TEX[n]; };
  // 물 위에 드리운 그늘
  const under = (g, x, y, w, a, col = '#0c3a44') => pic(g, 'dab', x, y, w, { a, tint: col, sy: .28 });
  // 오로라 한 폭: 붓으로 내려 그은 빛의 결에서 세로로 한 조각을 잘라 드리운다. 위는 보랏빛, 아래는 옥빛
  let silk = null; function curtain(g, u, du, x, y, w, h, a) { if (!silk) { const c = tinted('scene', BOX, 'aurora', '#fff'); if (!c) return; silk = sheet([c.width, c.height]); const q = silk.getContext('2d'), o = q.createLinearGradient(0, 0, 0, c.height); [[0, '#a86fe0'], [.45, '#9a86ea'], [.72, '#5fd2d4'], [1, '#a8f7d4']].forEach(p => o.addColorStop(...p)); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = o; q.fillRect(0, 0, c.width, c.height); }
    g.save(); g.globalAlpha = Math.min(1, a); g.drawImage(silk, u * silk.width, 0, Math.min(du * 1.5, 1 - u) * silk.width, silk.height, x, y, w, h); g.restore(); }
  // 위에서 아래로 내려오는 색 빛줄기: 같은 붓결을 뒤집어 쓴다
  function beam(g, x, y, w, h, lean, col, a) { const c = tinted('scene', BOX, 'aurora', col); if (!c || a <= .01) return; g.save(); g.globalAlpha = Math.min(1, a); g.transform(1, 0, lean / h, 1, x, y); g.scale(1, -1); g.drawImage(c, c.width * .28, 0, c.width * .3, c.height * .80, -w / 2, -h, w, h); g.restore(); }
  // 여기를 만지라는 붓 동그라미. 밝은 배경에서는 짙은 색으로 그린다
  const PALE = 'ice drop leaf bow melon coral dusk ink jade peony lotus candy honey knit puff fold silk song wave mist dragon angel shell'.split(' '); let pale = false;
  const tone = (light = '#fff3c4', dark = '#b5641e') => pale ? dark : light;
  const here = (g, x, y, r, a, t) => pic(g, 'brushring', x, y, r * (2.1 + .16 * Math.sin(t * 3)), { a: a * (.72 + .2 * Math.sin(t * 3)), rot: t * .25, tint: tone() });

  // ---------- 배경: 그림의 어느 높이(앞)를 화면의 어느 높이(뒤)에 둘지. 물가의 선이 놀이와 맞아야 하는 장면만 적는다 ----------
  const AT = { bow: [.625, .565], dusk: [.517, .52], duskb: [.605, .52], wave: [.37, .40] };
  const file = id => 'bg-' + (BG.indexOf(id) / 4 | 0);
  // 그림이 도착하면 fn(그리는 함수). 이미 있으면 바로 부른다
  function back(id, fn) { const im = get(file(id)); pale = PALE.includes(id); const go = () => fn((g, W, H) => scene(g, id, W, H)); if (ok(im)) go(); else im.addEventListener('load', go, { once: true }); }
  function scene(g, id, W, H) { const im = get(file(id)); if (!ok(im)) return false; const N = im.naturalWidth > im.naturalHeight ? 4 : 1, iw = im.naturalWidth / N, ih = im.naturalHeight, [p, q] = AT[id] || [.5, .5], s = Math.max(W / iw, H * q / (p * ih), H * (1 - q) / ((1 - p) * ih)), w = W / s, h = H / s; g.drawImage(im, BG.indexOf(id) % N * iw + (iw - w) / 2, p * ih - q * h, w, h, 0, 0, W, H); return true; }
  // 가려진 물속. 밝은 배경은 물빛으로 깊게, 어두운 배경은 조금 밝게 물들인다
  const DEEP = { drop: '#7fb2b6', leaf: '#8dbb8b', bow: '#8fb4d2', melon: '#6fb9c4', coral: '#5fb3b8', maple: '#a07a5c', ink: '#b3ab9c', jade: '#6ba898', peony: '#c98a9c', lotus: '#83b3a2', candy: '#a5a8dc', honey: '#d3a05c', knit: '#b58f86', puff: '#8fb7bb', fold: '#8497b8', silk: '#84b3a4', song: '#c9a878', wave: '#5ba5bd', mist: '#93a5b4', dragon: '#6fb0a8', angel: '#a9bfd6', shell: '#7fbcb6' }, LIT = { glow: '#28505a', moon: '#3a4688', bolt: '#454e8e', dusk: '#6a3a62', fire: '#6b3226', moss: '#33583f', pearl: '#3f4474', glass: '#3d4470', lamp: '#4a3f80', gear: '#54381f', aurora: '#1f5a68', comet: '#343f86', devil: '#6d2630' };
  function below(g, id, W, H, px) {
    const from = id === 'dusk' ? 'duskb' : id; if (!ok(get(file(from)))) return false; const z = px ? 1 / 4 : 1, c = sheet([Math.ceil(W * z), Math.ceil(H * z)]), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; scene(q, from, c.width, c.height);
    q.globalCompositeOperation = DEEP[id] ? 'multiply' : 'screen'; const o = q.createLinearGradient(0, 0, 0, c.height), col = DEEP[id] || LIT[id]; q.globalAlpha = .82; o.addColorStop(0, col + (DEEP[id] ? 'b0' : 'e0')); o.addColorStop(1, col); q.fillStyle = o; q.fillRect(0, 0, c.width, c.height);
    g.save(); g.imageSmoothingEnabled = !px; g.drawImage(c, 0, 0, W, H); g.restore(); return true;
  }
  // 가리개 지우기: 물감이 번진 가장자리로 지운다. 그림이 아직 없으면 false
  let blot = null; function wash(g, x, y, a, b, all) {
    if (!blot) { const c = tinted('scene', BOX, 'dab', '#000'); if (!c) return false; blot = sheet([256, 256]); const q = blot.getContext('2d'); for (let i = 0; i < 5; i++) q.drawImage(c, 0, 0, 256, 256); }
    g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = all; g.translate(x, y); g.drawImage(blot, -a * 1.04, -b * 1.04, a * 2.08, b * 2.08); g.restore(); return true;
  }
  // 만날 아이가 정해지면 미리 받아 둔다
  const ready = id => { get('scene'); get('mote'); get(file(id)); if (id === 'dusk') get(file('duskb')); if (Myth.kit.load) Myth.kit.load(); };

  // ---------- 떠다니는 작은 것(만나는 물속, 어항, 환상의 정원에서 같이 쓴다) ----------
  // 픽셀은 아주 작게 줄인 뒤 큰 점으로 늘린다
  const PX = 3; const tiny = (name, col, n) => { const key = 'px' + name + col + n; if (cut[key]) return cut[key]; const c0 = tinted('mote', BIT, name, col); if (!c0) return null; const s = n / Math.max(c0.width, c0.height), w = Math.max(2, Math.round(c0.width * s)), h = Math.max(2, Math.round(c0.height * s)), c = sheet([w, h]), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c0, 0, 0, w, h); const d = g.getImageData(0, 0, w, h); let top = 0; for (let i = 3; i < d.data.length; i += 4) top = Math.max(top, d.data[i]); for (let i = 3; i < d.data.length; i += 4) { const x = Math.abs((i >> 2) % w - (w - 1) / 2), y = Math.abs((i >> 2) / w | 0) - (h - 1) / 2; d.data[i] = d.data[i] > top * .42 && (name !== 'flake' || x < 1 || Math.abs(y) < 1 || x === Math.abs(y)) ? 255 : 0; } g.putImageData(d, 0, 0); return cut[key] = c; };
  const THIN = ['flake', 'twig', 'seed', 'strand', 'bolt'];
  function bit(g, name, x, y, size, a, rot = 0, px = 0, col = '', sx = 1) {
    if (a <= .01) return; if (px) { const c = tiny(name, col, Math.max(name === 'flake' ? 7 : THIN.includes(name) ? 5 : 3, Math.min(12, Math.round(size / PX)))); if (!c) return; g.save(); g.globalAlpha = Math.min(1, a); g.imageSmoothingEnabled = false; g.drawImage(c, Math.round((x - c.width * PX / 2) / PX) * PX, Math.round((y - c.height * PX / 2) / PX) * PX, c.width * PX, c.height * PX); g.restore(); return; }
    const c = tinted('mote', BIT, name, col); if (!c) { g.save(); g.globalAlpha = Math.min(1, a) * .6; g.fillStyle = col || '#fff'; g.beginPath(); g.arc(x, y, size * .3, 0, TAU); g.fill(); g.restore(); return; } const s = size / Math.max(c.width, c.height); g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.scale(sx, 1); g.drawImage(c, -c.width * s / 2, -c.height * s / 2, c.width * s, c.height * s); g.restore();
  }
  const one = (L, z) => L[(z * 7 | 0) % L.length];
  // (그리개, x, y, 크기, 진하기, 픽셀인지, 저마다의 수 0~9, 시각)을 받는 그리개를 만든다
  const bits = (name, cols, k = 4, turn = .5) => (g, x, y, r, a, px, z, t) => bit(g, name, x, y, r * k, a, z + t * turn, px, one(cols, z), name === 'petal1' || name === 'leaf1' ? .45 + .55 * Math.abs(Math.sin(t * 1.2 + z)) : 1);
  const light = (c, core) => (g, x, y, r, a, px, z, t) => { a *= .55 + .45 * Math.sin(t * 2 + z * 2); if (px) return bit(g, 'dab', x, y, r * 3, a, 0, px, core); bit(g, 'bloom', x, y, r * 8, a * .5, 0, 0, c); bit(g, 'dab', x, y, r * 2.6, a, z, 0, core); };
  const zap = (g, x, y, r, a, px, z, t) => bit(g, 'bolt', x, y, r * 8, a * Math.max(0, Math.sin(t * 1.6 + z * 3)), 0, px, '#ffe45a');
  const maple = (g, x, y, r, a, px, z, t) => bit(g, 'maple' + (1 + (z * 7 | 0) % 3), x, y, r * 6, a, z + Math.sin(t + z) * .6, px);
  const flake = (g, x, y, r, a, px, rot = 0) => bit(g, 'flake', x, y, r * 2.6, a, rot, px, '#ffffff');
  return { BOX, BG, pic, curtain, beam, strip, tex, under, here, tone, back, scene, below, wash, ready, bit, bits, light, zap, maple, flake };
})();
