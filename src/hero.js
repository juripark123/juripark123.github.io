// 내 캐릭터(주인공). 부품 그림(art/hero)을 뼈대에 붙여 휘어 가며 움직인다.
//   Hero.load(style)                          그림을 미리 읽는다
//   const h = Hero.create({ style, look })    한 사람
//   h.act('peek')  h.act(null)                동작 시작, 멈춤. 한 번짜리 동작은 스스로 끝난다
//   집에서 하는 일: sit, hello, watch, read, note, tea, doze(의자에 앉아서), wipe(서서 어항 닦기)
//   h.update(dt, { speed, face })             speed는 키의 몇 배를 1초에 가는지, face는 1(오른쪽) 또는 -1
//   h.draw(ctx, x, y, 키)                     원점은 발밑. 못 그리면 false (그때는 예전 그림을 쓴다)
//   Hero.view({ w, h, act })                  혼자 움직이는 작은 캔버스
// look.wear: 옷 한 벌(WEAR의 이름. 없으면 조끼 차림). 옷 한 벌을 입으면 조끼, 셔츠, 스카프, 바지, 신발의 색은 쓰지 않는다
// look.cap: 모자 종류(HATS의 이름. 없으면 밀짚모자). 벗는 것은 off의 'hat'
// look = { who: 'boy'(진한 눈썹 얼굴. 없으면 동그란 눈 얼굴), cut: 'bob'|'short'|'curl'|'tail'|'braid'|'long'|'part'|'block'|'crew'|'none', hat, hair, skin, ribbon, vest, shirt, scarf, pants, boots, pack: '#색', off: ['hat','pack'] }  나중에 꾸미기 화면이 이 값만 바꾸면 된다
const Hero = (() => {
  // 부품: [그림에서 x, y, 너비, 높이, 몸에서의 x, y]. art/hero/parts.py가 만든 표
  // 머리는 민머리(bare) 하나에 머리 모양(bob, short, …)을 가발처럼 씌운다. 새 머리는 합치기/코드그림바꾸기/heads.py의 CUTS와 maker.js의 CUTS에 한 줄씩 더하면 모든 동작에 나온다
  const ART = { hat: [0, 505, 262, 133, 146, 71],
    brim: [0, 640, 262, 95, 146, 122],
    top: [408, 308, 232, 196, 158, 18],
    under: [0, 640, 232, 80, 158, 134],
    bare: [0, 960, 128, 152, 216, 96],
    e0: [600, 1116, 28, 24, 264, 172],
    e1: [0, 1232, 20, 24, 316, 172],
    bareB: [132, 960, 128, 152, 216, 96],
    b0: [24, 1232, 28, 24, 264, 172],
    b1: [56, 1232, 20, 24, 316, 172],
    bob: [436, 960, 160, 148, 196, 96],
    short: [0, 1116, 156, 112, 200, 88],
    curl: [264, 960, 168, 152, 196, 84],
    tail: [344, 752, 172, 184, 184, 96],
    braid: [180, 752, 160, 200, 196, 96],
    long: [0, 752, 176, 204, 180, 96],
    part: [312, 1116, 148, 108, 204, 88],
    block: [160, 1116, 148, 112, 204, 88],
    crew: [464, 1116, 132, 96, 212, 96],
    eye0: [532, 640, 30, 28, 263, 171],
    eye1: [564, 640, 25, 28, 314, 171],
    shut: [0, 737, 74, 15, 264, 181],
    glad: [76, 737, 74, 15, 264, 180],
    mouth: [591, 640, 34, 22, 286, 214],
    body: [433, 0, 160, 224, 199, 233],
    plain: [0, 279, 160, 224, 199, 233],
    cape: [488, 640, 42, 56, 209, 254],
    neck: [370, 640, 57, 76, 259, 202],
    cap: [315, 640, 53, 80, 209, 254],
    hips: [460, 505, 149, 99, 203, 400],
    legF: [114, 0, 109, 273, 273, 441],
    legN: [0, 0, 112, 277, 190, 440],
    sleeve: [162, 279, 79, 187, 993, 264],
    hand: [264, 640, 49, 86, 1009, 437],
    palm: [400, 228, 44, 78, 1014, 437],
    fist: [429, 640, 57, 67, 218, 304],
    pack: [225, 0, 206, 225, 132, 231] };
  // 앉기, 집에서 하는 일, 뜰채질, 만세, 손 흔들기의 팔(N 가까운 쪽, F 먼 쪽), 물건 위로 나오는 손가락(T), 손에 든 것(P), 앉은 다리(leg). Flow 그림에서 떼어 낸 것(art/hero/wc-poses.webp). 머리와 몸통은 언제나 부품이다. -zone은 색을 바꿀 자리(빨강 값 = 번호 x 20)
  // [그림에서 x, y, 너비, 높이, 원래 몸 그림에서의 왼쪽, 위, 너비, 높이]. 합치기/팔만움직이게/cut.py가 만든 표
  const BODY = {"wc":{"size":[900,605],"sitN":[141,462,94,75,71,175,94,75],"readN":[253,544,89,53,65,136,89,53],"noteN":[612,462,100,68,59,121,100,68],"teaN":[515,462,93,69,72,92,93,69],"sipN":[183,335,74,120,86,21,74,120],"helloN":[716,462,93,62,55,198,93,62],"waveN":[239,462,47,75,24,233,47,75],"wipeN":[90,462,47,76,24,254,47,76],"joyN":[345,335,84,119,0,1,84,119],"liftN":[346,544,91,48,62,230,91,48],"dipN":[360,462,80,70,105,155,80,70],"sitF":[444,462,67,70,174,167,67,70],"noteF":[479,544,58,33,167,138,58,33],"sipF":[502,335,38,113,174,17,38,113],"helloF":[433,335,65,119,211,0,65,119],"waveF":[544,335,68,112,217,1,68,112],"wipeF":[677,335,60,104,251,17,60,104],"joyF":[261,335,80,120,329,0,80,120],"liftF":[741,335,44,100,179,131,44,100],"dipF":[842,335,54,82,176,166,54,82],"readT":[441,544,34,40,226,132,34,40],"teaT":[224,544,25,57,177,92,25,57],"legN":[270,0,182,262,20,186,182,262],"legF":[456,0,170,251,96,179,170,251],"wipeT":[789,335,49,87,262,17,49,87],"liftT":[176,544,44,60,179,131,44,60],"dipT":[541,544,41,28,186,221,41,28],"readP":[0,335,179,123,102,89,179,123],"noteP":[0,544,172,61,73,154,172,61],"teaP":[0,462,86,78,126,68,86,78],"sipP":[290,462,66,71,122,2,66,71],"wipeP":[616,335,57,105,274,0,57,105],"liftP":[0,0,266,331,65,0,266,331],"dipP":[630,0,263,209,115,183,263,209]}};
  // 떼어 내기 전 몸 그림에서의 마디 자리: 가까운 쪽 [어깨, 팔꿈치, 손목, 손끝 쪽], 먼 쪽 [어깨, 팔꿈치, 손목, 손끝 쪽]
  const JOINT = {"sit":[[40,58],[38,138],[88,186],[140,225],[158,55],[180,128],[196,178],[222,222]],"read":[[38,60],[26,142],[74,166],[135,166],[156,50],[182,134],[190,144],[212,152]],"note":[[32,60],[28,140],[74,164],[130,168],[148,55],[172,125],[182,150],[205,158]],"tea":[[34,65],[30,142],[84,134],[135,112],[160,60],[195,164],[193,144],[166,122]],"sip":[[36,85],[50,165],[100,112],[138,48],[160,75],[199,164],[190,110],[196,45]],"hello":[[28,85],[30,165],[74,210],[125,232],[152,72],[196,145],[232,92],[240,40]],"wave":[[32,85],[28,160],[44,238],[52,285],[162,75],[204,145],[236,90],[248,45]],"wipe":[[30,105],[30,180],[44,258],[52,305],[164,95],[214,140],[266,95],[290,45]],"joy":[[142,190],[100,145],[66,98],[38,45],[268,185],[318,140],[346,96],[372,45]],"lift":[[34,145],[24,232],[82,248],[128,254],[168,140],[216,224],[194,198],[202,155]],"dip":[[74,50],[88,130],[126,172],[160,202],[184,55],[192,125],[196,178],[208,225]]};
  const LEG = { legN: [[40, 222], [136, 246], [128, 388], [180, 438]], legF: [[100, 215], [208, 240], [200, 371], [252, 421]] };
  const WIGS = ["bob", "short", "curl", "tail", "braid", "long", "part", "block", "crew"], boy = look => look.who === 'boy', wig = look => look.cut === 'none' ? null : WIGS.includes(look.cut) ? look.cut : boy(look) ? 'part' : 'bob';
  const SWAY = { bob: 1.6, short: .6, curl: 1, tail: 2.6, braid: 2.6, long: 2.6, part: .6, block: .8, crew: 0 };
  const TW = 640, TH = 1256, TALL = 632, GROUND = 706, CX = 275, D = Math.PI / 180, TAU = Math.PI * 2;
  const sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  // 14살쯤 어린 청소년의 몸(솔이와 견줘 맞춤). HEAD 머리, BUST 몸통과 팔의 [너비, 길이](골반을 기준으로), LEGS 다리의 너비, NIP 허리가 들어가는 만큼, CUFF 소매 끝의 굵기
  // SIZE는 다른 사람 옆이나 방과 길에 설 때의 몸집. 그리는 쪽에서 키에 곱한다
  const HEAD = .77, BUST = [.78, .87], LEGS = .82, NIP = .1, CUFF = .85, SIZE = .97;
  const VIEW = { x: -90, y: -70, w: 800, h: 800 };                  // 그리는 창(그림 단위). 뜰채와 뛰는 높이까지 들어간다

  // ---------- 옷 갈아입기 ----------
  // 옷 한 벌은 art/hero/wc-wear.webp의 한 칸(580x504, 두 칸씩)이다. 몸통, 소매, 허리, 선 다리, 앉은 다리만 바꾸고 뼈대와 움직임은 그대로 쓴다. 만드는 법은 합치기/새옷/wear.py
  const WEAR = ['rain', 'knit', 'overall', 'sailor', 'coat', 'hanbok'], CELL = { plain: [0, 0, 160, 224], sleeve: [162, 0, 79, 187], hips: [243, 0, 149, 99], legN: [0, 226, 112, 277], legF: [114, 226, 109, 273], seatN: [225, 226, 182, 262], seatF: [409, 226, 170, 251], strap: [394, 0, 160, 224] };
  const wearing = look => WEAR.indexOf(look.wear), cloth = {};
  function wardrobe(style) { return cloth[style] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { cloth[style].im = im; ok(im); }; im.onerror = () => { delete cloth[style]; no(); }; im.src = `art/hero/${style}-wear.webp`; }); }
  const cut = (g, style, i, n, x, y, w, h) => { const im = cloth[style].im, k = im.naturalWidth / 1160, c = CELL[n]; g.imageSmoothingEnabled = true; g.drawImage(im, (i % 2 * 580 + c[0]) * k, ((i >> 1) * 504 + c[1]) * k, c[2] * k, c[3] * k, x, y, w ?? c[2], h ?? c[3]); };
  function dress(g, style, i) {   // 부품 그림에서 옷 자리를 새 옷으로 바꿔 그린다
    for (const n of ['sleeve', 'hips', 'legN', 'legF', 'plain', 'body']) { const a = ART[n]; g.clearRect(a[0], a[1], a[2], a[3]); g.save(); g.beginPath(); g.rect(a[0], a[1], a[2], a[3]); g.clip(); cut(g, style, i, n === 'body' ? 'plain' : n, a[0], a[1]); if (n === 'body') cut(g, style, 0, 'strap', a[0], a[1]); g.restore(); }
    const k = ART.neck; g.clearRect(k[0] + 297 - k[4], k[1], k[2], k[3]);   // 스카프가 가려 주던 목 뒤쪽 조각
    for (const [n, from] of [['cape', 'plain'], ['cap', 'body']]) { const a = ART[n], b = ART[from]; g.save(); g.beginPath(); g.rect(a[0], a[1], a[2], a[3]); g.clip(); g.globalCompositeOperation = 'source-atop'; g.drawImage(g.canvas, b[0] + a[4] - b[4], b[1] + a[5] - b[5], a[2], a[3], a[0], a[1], a[2], a[3]); g.restore(); }
  }

  // ---------- 모자 ----------
  // 모자 하나가 그림 하나(art/hero/wc-hat-이름.webp)라서 쓴 것만 읽는다. 부품 그림의 빈 자리(top)와 밀짚모자 챙 자리(under)에 옮겨 담는다. 만드는 법은 합치기/모자여섯/hats.py
  // line: 모자 아랫단의 높이 [왼쪽 x 200, 오른쪽 x 350]. 이 위의 머리카락은 가운데로 press만큼 모으고 drop만큼 내려 모자 안에 넣는다. hat, ribbon: 원래 색
  const HATS = { rain: { line: [176, 146], press: .2, drop: 20, hat: [244, 205, 82] }, knit: { line: [190, 150], press: .24, drop: 24, hat: [213, 192, 162] }, sailor: { line: [176, 146], press: .26, drop: 26, hat: [224, 227, 230], ribbon: [66, 82, 116] },
    beret: { line: [176, 146], press: .24, drop: 24, hat: [187, 76, 94] }, bucket: { line: [176, 146], press: .2, drop: 20, hat: [206, 181, 142] }, flower: { press: 0, drop: 0, hat: [236, 170, 160] } }, caps = {};
  const capOf = look => HATS[look.cap] && !(look.off || []).includes('hat') ? look.cap : null;
  function hatPic(n) { return caps[n] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { caps[n].im = im; ok(im); }; im.onerror = () => { delete caps[n]; no(); }; im.src = `art/hero/wc-hat-${n}.webp`; }); }
  function wearHat(g, n) { const im = caps[n].im; g.clearRect(250, 307, 390, 197); g.clearRect(0, 640, 262, 95); for (const [k, y] of [['top', 0], ['under', 196]]) { const a = ART[k]; if (im.naturalHeight > y) g.drawImage(im, 0, y, a[2], a[3], a[0], a[1], a[2], a[3]); } }
  function hatZone(n, r, g, b, x, y) { if (n === 'sailor') { const u = (x - 277) / 73, band = x > 203 && y > 114 + (u < 0 ? 34 : 5) * u * u, navy = b > r + 8 && r < 150; return band ? navy ? 'ribbon' : null : navy && y > 150 ? 'ribbon' : 'hat'; } return n !== 'flower' ? 'hat' : r > 190 && g - b < 24 && r - g > 22 || r > 205 && g - b >= 24 && r - g > 8 && r - g < 62 && b > 95 ? 'hat' : null; }

  // 집 벽에 걸린 모자(art/hero/wc-hung-이름.webp). 위는 모자(너비 150), 맨 아래 왼쪽 34x34는 나무못. WIDE: 방에서의 너비(방 너비 390에 견준 값)
  const WIDE = { straw: 50, rain: 48, knit: 37, sailor: 46, beret: 42, bucket: 48, flower: 42 }, hooks = {}; let hookTint = null;
  // 벗은 모자가 있으면 { im, h(모자 높이), wide }로 then을 부른다. 이미 읽었으면 바로 부른다. 색은 쓴 모자와 같은 것으로 물들인다
  function hung(look, then) {
    if ((look.off || []).includes('hat')) return; const n = HATS[look.cap] ? look.cap : 'straw', key = [n, look.hat, look.ribbon].join(), go = im => { if (!hookTint || hookTint.key !== key) hookTint = { key, im: tintHung(im, n, look), h: im.naturalHeight - 34, wide: WIDE[n] }; then(hookTint); };
    const p = hooks[n] ||= new Promise((ok, no) => { const im = new Image(); im.src = `art/hero/wc-hung-${n}.webp`; im.decode().then(() => { hooks[n].im = im; ok(im); }, e => { delete hooks[n]; no(e); }); }); if (p.im) go(p.im); else p.then(go, () => {});
  }
  function tintHung(im, n, look) {
    const B = n === 'straw' ? BASE : HATS[n], T = { hat: look.hat && rgb(look.hat), ribbon: B.ribbon && look.ribbon && rgb(look.ribbon) }; if (!T.hat && !T.ribbon) return im;
    const c = document.createElement('canvas'), h = im.naturalHeight - 34, lum = q => q[0] * .3 + q[1] * .59 + q[2] * .11; c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const q = [p[i], p[i + 1], p[i + 2]], x = i / 4 % c.width, y = i / 4 / c.width | 0, z = n === 'straw' ? q[0] - q[1] > q[0] * .37 && Math.hypot(x - 78, y - 74) < 52 ? 'ribbon' : 'hat' : n === 'sailor' ? q[2] > q[0] + 8 && q[0] < 150 ? 'ribbon' : 'hat' : hatZone(n, ...q, 0, 0), t = T[z], b = B[z]; if (!t) continue; const l = lum(q) / lum(b);
      for (let k = 0; k < 3; k++) { const v = l < 1 ? t[k] * l : t[k] + (255 - t[k]) * Math.min(.6, (l - 1) * .55); p[i + k] = v * .75 + Math.min(255, q[k] * t[k] / b[k]) * .25; } } g.putImageData(d, 0, 0); return c;
  }

  // ---------- 색 바꾸기: 부품과 원래 색으로 자리를 알아낸다 ----------
  const BASE = { hat: [226, 192, 124], ribbon: [214, 108, 88], hair: [104, 70, 48], skin: [250, 208, 172], scarf: [214, 100, 82], vest: [128, 150, 112], shirt: [236, 224, 196], pants: [122, 86, 62], boots: [158, 108, 66], pack: [150, 112, 68] };
  function zone(n, r, g, b, y, x) {
    const red = r - g > r * .315 && g - b < 48 && r > 60, skin = r > 185 && r - b > 45 && r - b < 125;
    if (n === 'brim') return 'hat'; if (n === 'hat') return r - g > r * .25 && g - b < 52 ? 'ribbon' : 'hat'; if (WIGS.includes(n)) return 'hair'; if (n.startsWith('bare') || n === 'neck' || n === 'hand' || n === 'palm' || n === 'fist') return 'skin';
    if (n === 'body' || n === 'plain' || n === 'cap' || n === 'cape') return (n === 'body' || n === 'cap') && g < r - 8 && y > 258 && y < 412 && (x < 248 || y > 285 && x < 262 || x > 318) ? null : y < 246 && x > 252 && x < 289 && r > 150 ? 'skin' : red && y < 350 ? 'scarf' : y < 272 && r > 105 && r - g > 14 && r - b > 34 && g - b < 44 && !(r > 222 && r - b < 58) ? 'skin' : g >= r - 8 ? 'vest' : y > 402 && r < 190 ? 'pants' : r - g > 34 && g - b < 44 && y < 350 ? 'scarf' : (y > 272 || x < 245 || x > 297) && (r - g > 32 || r - b > 82) ? null : r > 190 ? (r - b > 70 && y < 290 ? 'skin' : 'shirt') : null;
    if (n === 'sleeve') return 'shirt'; if (n === 'hips') return 'pants'; if (n === 'legF' || n === 'legN') return y > 622 ? 'boots' : 'pants'; if (n === 'pack') return 'pack'; if (/^[eb][01]$|^eye/.test(n)) return r > 150 && r - b > 40 ? 'skin' : null; return null;
  }
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const ARM = { wc: { sleeve: [1.02, 1, .97], hand: [.985, .975, .965], palm: [.985, .975, .965], fist: [.985, .975, .965] } };   // 부품 소매와 손의 색을 떼어 낸 팔에 맞춘다
  const CLOTHES = new Set(['plain', 'body', 'cape', 'cap', 'sleeve', 'hips', 'legN', 'legF']);
  function dye(im, look, style) {
    const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    for (const n in ARM[style]) { const a = ART[n], d = g.getImageData(a[0], a[1], a[2], a[3]), p = d.data, t = ARM[style][n]; for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) p[i + k] *= t[k]; g.putImageData(d, a[0], a[1]); }
    const w = wearing(look); if (w >= 0) dress(g, style, w); const cap = capOf(look); if (cap) wearHat(g, cap); if (!Object.keys(BASE).some(k => look[k])) return c;
    const deep = look.skin && rgb(look.skin).reduce((x, v) => x + v) < 330, FACE = ['bare', 'bareB', 'eye0', 'eye1', 'e0', 'e1', 'b0', 'b1', 'shut', 'glad', 'mouth'];   // 짙은 피부에서는 눈, 코, 입의 선을 더 또렷하게
    for (const [n, a] of Object.entries(ART)) { if (WIGS.includes(n) && n !== wig(look) || (cap ? n === 'hat' || n === 'brim' || n === 'under' && !look.hat : n === 'top' || n === 'under')) continue; const mine = n === 'top' || n === 'under', d = g.getImageData(a[0], a[1], a[2], a[3]), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const X = a[4] + i / 4 % a[2], Y = a[5] + (i / 4 / a[2] | 0), z = w >= 0 && CLOTHES.has(n) ? (n === 'body' || n === 'plain') && Y < 268 && X > 244 && X < 300 && p[i] > 150 && p[i] - p[i + 1] > 20 && p[i] - p[i + 2] > 44 && p[i + 1] - p[i + 2] < 60 ? 'skin' : null : mine ? hatZone(cap, p[i], p[i + 1], p[i + 2], X, Y) : zone(n, p[i], p[i + 1], p[i + 2], Y, X); if (deep && FACE.includes(n)) { const m = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11); if (m < 128) { const k = n === 'mouth' && p[i] > p[i + 1] * 1.7 ? 1.12 : .3; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; if (k < 1) continue; } else if (z !== 'skin' && Math.min(p[i], p[i + 1], p[i + 2]) > 165) { p[i] = p[i + 1] = 255; p[i + 2] = 250; } } if (!z || !look[z]) continue; const t = rgb(look[z]), b = mine && HATS[cap][z] || BASE[z], lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / lum(b);
      // 밝기는 원래 그림대로 두고 색만 옮긴다. 밝은 곳은 흰색 쪽으로, 잉크 선은 어둡게 남는다
      for (let k = 0; k < 3; k++) { const v = l < 1 ? t[k] * l : t[k] + (255 - t[k]) * Math.min(.6, (l - 1) * .55), o = Math.min(255, p[i + k] * t[k] / b[k]); p[i + k] = v * .75 + Math.min(o, 255) * .25; } } g.putImageData(d, a[0], a[1]); }
    return c;
  }

  // ---------- 그림 읽기와 WebGL ----------
  const bodies = {}, pics = {}, sheets = new Map(); let gl = null, cv, prog, vb, ib, uni, dead = false;
  function load(style) { return (pics[style] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { pics[style].im = im; ok(im); }; im.onerror = () => { delete pics[style]; no(); }; im.src = `art/hero/${style}-parts2.webp`; const b = bodies[style] = { n: 0 }; for (const [k, f] of [['im', 'poses'], ['zone', 'poses-zone']]) { const i = new Image(); i.onload = () => { b[k] = i; b.n++; }; i.src = `art/hero/${style}-${f}.webp`; } })); }
  function setup() {
    if (gl || dead) return !!gl; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }); if (!gl) { dead = true; return false; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; sheets.clear(); }); 
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, `#version 300 es
in vec4 p; in float l; uniform vec4 v; out vec2 uv; out float sh, al; void main(){ uv = p.zw / vec2(${TW}., ${TH}.); float n = floor(l / 2.); sh = l - 2. * n; al = 1. - n / 64.; vec2 q = (p.xy - v.xy) / v.zw * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0, 1); }`));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float; in vec2 uv; in float sh, al; uniform sampler2D t; out vec4 o; void main(){ vec4 c = texture(t, uv); o = vec4(c.rgb * sh, c.a) * al; }`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; dead = true; return false; }
    gl.useProgram(prog); vb = gl.createBuffer(); ib = gl.createBuffer(); uni = { v: gl.getUniformLocation(prog, 'v') }; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    const p = gl.getAttribLocation(prog, 'p'), l = gl.getAttribLocation(prog, 'l'); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(l, 1, gl.FLOAT, false, 20, 16); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  }
  // 몸 그림의 색 바꾸기. 자리는 -zone 그림이 알려 준다
  function dyeBody(b, look, style) {
    const w = b.im.naturalWidth, h = b.im.naturalHeight, get = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g; }, Z = ['', 'skin', 'scarf', 'vest', 'shirt', 'pants', 'boots']; W = wearing(look); if (W >= 0) Z.length = 2; if (W < 0 && true && !Z.some(k => k && look[k])) return b.im;
    const g = get(b.im); if (W >= 0) { for (const n of ['legN', 'legF']) { const r = BODY[style][n]; g.clearRect(r[0], r[1], r[2], r[3]); cut(g, style, W, n === 'legN' ? 'seatN' : 'seatF', r[0], r[1], r[2], r[3]); } }
    const d = g.getImageData(0, 0, w, h), p = d.data, z = get(b.zone).getImageData(0, 0, w, h).data, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, C = Z.map(k => k && look[k] ? { t: rgb(look[k]), b: BASE[k], l: lum(BASE[k]) } : null);
    for (let i = 0; i < p.length; i += 4) { const n = Math.round(z[i] / 20); const q = p[i + 3] && C[n]; if (!q) continue; const l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / q.l; for (let k = 0; k < 3; k++) { const v = l < 1 ? q.t[k] * l : q.t[k] + (255 - q.t[k]) * Math.min(.6, (l - 1) * .55), o = Math.min(255, p[i + k] * q.t[k] / q.b[k]); p[i + k] = v * .75 + o * .25; } }
    g.putImageData(d, 0, 0); return g.canvas;
  }
  function sheet(style, look, body) {
    if (look.wear && !(wearing(look) >= 0 && cloth[style]?.im)) { if (wearing(look) >= 0) wardrobe(style).catch(() => {}); look = { ...look }; delete look.wear; }   // 옷 그림이 아직 안 왔으면 원래 옷으로 먼저 보인다
    if (capOf(look) ? !caps[look.cap]?.im : look.cap) { if (capOf(look)) hatPic(look.cap).catch(() => {}); look = { ...look }; delete look.cap; }   // 모자 그림이 아직 안 왔으면 모자 없이 먼저 보인다
    const k = (body ? 'body' : '') + style + JSON.stringify(look); if (sheets.has(k)) { const t = sheets.get(k); sheets.delete(k); sheets.set(k, t); return t; } const im = pics[style] && pics[style].im, own = body && bodies[style]; if (!im) { load(style).catch(() => {}); return null; } if (body && !(own && own.n > 1)) return null;
    if (sheets.size > 8) { const [o, t] = sheets.entries().next().value; gl.deleteTexture(t); sheets.delete(o); }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, own ? dyeBody(own, look, style) : dye(im, look, style)); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); sheets.set(k, t); return t;
  }

  // ---------- 자세 ----------
  // sh 어깨, el 팔꿈치, wr 손목: 앞으로 드는 쪽이 +. foot = [몸 가운데에서 앞으로, 땅에서 위로, 발끝 들기]
  const REST = { dy: 0, dx: 0, lean: 0, breath: 0, head: 0, nod: 0, nsh: -4, nel: 10, nwr: 0, fsh: 4, fel: 4, fwr: 0, nfx: 0, nfy: 0, nfr: 0, ffx: 0, ffy: 0, ffr: 0, hip: 1, prof: 0, sway: 0, gaze: 0, grip: 0, hop: 0, squat: 0, over: 0, fore: 1, bag: 1, lit: 0, bend: 0, tilt: 0, ux: 0, uy: 0, nu: 1, nf: 1, fu: 1, ff: 1, own: 0, sdx: 122, sdy: 4, seat: 0, tl: 0, fw: 1 };
  const KEYS = Object.keys(REST);
  // 동작이 바뀔 때 어깨, 팔꿈치, 손목의 차례로 조금씩 늦게 멎는다. FLOW는 움직이던 빠르기를 이어받는 것
  const LAG = { sh: .88, el: .94, wr: 1 }, FLOW = /^(dy|dx|lean|head|[nf](sh|el|wr|fx|fy|fr))$/;
  // 시간표 [[초, {자세}]...]를 부드럽게 잇는다
  function track(list, t) { let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)], k = b === a ? 1 : ease((t - a[0]) / (b[0] - a[0])), o = {}; for (const n of new Set([...Object.keys(a[1]), ...Object.keys(b[1])])) o[n] = mix(a[1][n] ?? REST[n], b[1][n] ?? REST[n], k); return o; }
  const SIT = { dy: 67, dx: -33, nfx: 76, ffx: 92, nfy: -9, ffy: -9, hip: .7, nsh: 16, nel: 30, fsh: 8, fel: 16, fwr: 26, lean: 2 };      // 의자에 앉은 자세
  // 동작마다 몸통과 다리의 자세. 팔은 JOINT에서 셈한다(posed). 새 동작을 넣으면 이 한 줄, JOINT 한 줄, 떼어 낸 그림을 더한다
  const HOLD = {
    sit: { prof: -0.02, nfr: -7.4, ffr: 5.5, nfx: 72.3, ffx: 77.1, lean: -4.6, dx: -22, dy: 62.5, nfy: -14.9, ffy: -2.4, hip: 1.04, ux: 11.5, uy: 0.8 },
    hello: { prof: 0.11, nfr: 1.6, ffr: -3.1, nfx: 75.1, ffx: 74.5, lean: -1.6, dx: -24.8, dy: 62.9, nfy: -7.6, ffy: 3.7, hip: 1.05, ux: 1.2, uy: -5.6 },
    read: { prof: -0.21, nfr: -7, ffr: 2.8, nfx: 78.7, ffx: 75, lean: 7.7, dx: -27, dy: 80.4, nfy: -14.6, ffy: -8.3, hip: 1.02, ux: -22.4, uy: 10.4 },
    note: { prof: 0.31, nfr: -17.4, ffr: -4.2, nfx: 83.6, ffx: 84, lean: 11.6, dx: -37.3, dy: 74.5, nfy: -12.9, ffy: -3, hip: 0.99, ux: -30.8, uy: 19.5 },
    tea: { prof: 0.07, nfr: -12.2, ffr: -5.5, nfx: 69.8, ffx: 65.2, lean: 0.4, dx: -23.8, dy: 66.3, nfy: -9.3, ffy: -1.3, hip: 1.04, ux: 6, uy: -9.5 },
    sip: { nfr: -11.4, ffr: -6.6, nfx: 75.1, ffx: 79.4, lean: 6.8, dx: -26.3, dy: 64.3, nfy: -10.1, ffy: 2.7, hip: 1.04, ux: -24.3, uy: 5.1 },
    wipe: { prof: -0.13, nfr: -4.9, ffr: -1.6, nfx: -7.8, ffx: -3.5, dx: 10.4, dy: -2.2, ffy: -8.3, hip: 1, ux: -4.8, uy: -8.8 },
    wave: { nfr: -8, ffr: -3.4, nfx: -9.9, ffx: -1.1, lean: -0.1, dx: 7.2, dy: -1.6, nfy: -2.9, ffy: -7.3, hip: 0.93, ux: -3.9, uy: -2.5 },
    joy: { prof: -0.38, nfr: -1.1, ffr: 0.6, nfx: -4.9, ffx: 0.1, lean: -5.1, dx: 8.3, ffy: -4.9, hip: 1, ux: 20.2, uy: -3.5 },
    lift: { prof: -0.13, nfr: 4.2, ffr: 3, nfx: -2.8, ffx: -3.4, lean: 1.7, dx: 11.1, dy: -2.1, nfy: 4.7, ffy: -4.9, hip: 1.02, ux: -11.4, uy: -2.5 },
    dip: { prof: 0.23, nfr: -14.3, ffr: 0.7, nfx: -14.7, ffx: 35.9, lean: 24.1, dx: -2.3, dy: -4.8, nfy: 4.3, ffy: 13.7, hip: 0.96, ux: -9.3, uy: 30.3 } };
  const HELD = { read: 'book', note: 'note', tea: 'cup', sip: 'cup', wipe: 'sponge', lift: 'net', dip: 'net' }, TWO = { tea: 0, sip: 1, lift: 0, dip: 1 }, LATE = { lift: .8, tea: .8, sip: .8 };   // 손에 든 것. 같은 것끼리는 든 채로 이어진다. LATE는 팔이 크게 접히는 그림이라 팔이 거의 다 왔을 때 바꾸는 것
  const SLIM = { tea: .62, sip: .72, lift: .7 };   // 몸 앞에서 접는 먼 팔의 굵기
  // 물건마다: 보이는 그림들, 붙는 손목(먼 쪽이면 1), 기울기, 넣어 둘 때 돌아가는 각도와 크기
  const PROP = { book: { b: ['read'], far: 0, tilt: [0], rot: 50, size: .5 }, note: { b: ['note'], far: 1, tilt: [0], rot: 40, size: .55 }, cup: { b: ['tea', 'sip'], far: 0, tilt: [0, -24], rot: 0, size: .75 }, sponge: { b: ['wipe'], far: 1, tilt: [0], rot: -60, size: .8 }, net: { b: ['lift', 'dip'], far: 0, tilt: [-53, 26], rot: -37, size: .5 } };
  const hyp = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), dir = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / D, UP = 86.7, LOWER = 74;
  // 동작 b의 자세 p를 뼈대의 자세로 바꾼다
  function posed(b, p, rub) {
    const H = HOLD[b], J = JOINT[b], sat = !STAND.has(b), bend = sat ? ((p.lean ?? SIT.lean) - SIT.lean) * .45 : rub * ({ dip: 7, lift: 4, wipe: 1.2 }[b] || 0), hop = p.hop || 0, sq = p.squat || 0, o = { ...H, head: p.head || 0, gaze: p.gaze || 0, hop, squat: sq, lit: 1, bag: sat ? 0 : 1, bend, lean: (H.lean || 0) + bend, tilt: bend * .55 - (H.lean || 0) * .45, dy: (H.dy || 0) + sq * 30 - hop, nfy: (H.nfy || 0) + hop, ffy: (H.ffy || 0) + hop, own: 1, sdx: J[4][0] - J[0][0], sdy: J[4][1] - J[0][1], seat: sat ? 1 : 0 };
    for (const [n, i] of [['n', 0], ['f', 4]]) { const a = dir(J[i], J[i + 1]), e = dir(J[i + 1], J[i + 2]), w = dir(J[i + 2], J[i + 3]), near = a => a - Math.round(a / 360) * 360; o[n + 'sh'] = a - (H.lean || 0) * .5; o[n + 'el'] = near(e - a); if (o[n + 'el'] < -60) o[n + 'el'] += 360; o[n + 'wr'] = near(w - e); o[n + 'u'] = hyp(J[i], J[i + 1]) / UP; o[n + 'f'] = hyp(J[i + 1], J[i + 2]) / LOWER; }
    if (b in TWO) o.tl = TWO[b]; o.fw = SLIM[b] || 1; if (b === 'wave' || b === 'hello') o.fel -= rub * 11.5; if (b === 'joy') { o.fel -= rub * 5.7; o.nel += rub * 5.7; } if (b === 'wipe') { o.fsh -= rub * 9.7; } return o;
  }
  const LOW = { dy: 62, lean: 30, head: -4, nfx: -8, ffx: 14 };
  const ACTS = {
    // 어항이나 진열대를 들여다본다. 그만두라고 할 때까지 이어진다
    peek: { loop: true, at: t => { const s = sin(t * .9), k = ease((sin(t * .55) + .55) * 2.2); return { lean: 25 + s * 2, dy: 20, dx: 8 + s * 4, head: -3 + s * 5 + k * 5, nsh: 6 + s * 2, nel: 16, nwr: -14, fsh: 8 - s, fel: 20, fwr: -14, nfx: -14, ffx: 10, gaze: 1 }; } },
    // 먹이를 집어 솔솔 뿌린다
    feed: { len: 2.6, at: t => { const on = ease(t / .45) * ease((2.6 - t) / .5), q = track([[0, {}], [.4, { fsh: 34, fel: 88, lean: 3 }], [.8, { fsh: 66, fel: 26, lean: 9, dy: 5 }], [2.05, { fsh: 66, fel: 26, lean: 9, dy: 5 }], [2.6, {}]], t), k = t > .8 && t < 2.05 ? 1 : 0; q.fwr = -(q.fsh + q.fel) * .7 * on + k * sin(t * 24) * 10; q.fel += k * sin(t * 12) * 4; q.gaze = on; q.head = 5 * on; return q; }, crumb: t => t > .85 && t < 2.05 },
    // 뜰채: 들었다가 허리를 굽혀 물을 훑고, 들어 올려 본다
    scoop: { len: 1.9, body: t => t < 1.02 ? 'dip' : 'lift', fast: 1, rub: t => t < 1.08 ? mix(1.1, -1.5, ease((t - .3) / .6)) : mix(-1.5, 0, ease((t - 1.08) / .3)), at: t => { const d = ease((t - .12) / .16) * ease((1.2 - t) / .16); return { lean: 22 * d, dy: 34 * d, nsh: 30, nel: 20, fsh: 34, fel: 20, head: mix(2, 8, d), gaze: d }; } },
    // 두 팔을 들고 폴짝폴짝
    joy: { len: 1.75, glad: true, body: 'joy', fast: 1, rub: t => sin(t * 15), at: t => { const h = q => q < 0 || q > .42 ? 0 : 4 * (q / .42) * (1 - q / .42), up = Math.max(h(t - .26), h(t - .92)), squat = Math.max(...[.17, .77, 1.42].map(c => Math.max(0, 1 - Math.abs(t - c) / .13))); return { hop: up * 74, squat, dy: squat * 30, nfy: up * 74, ffy: up * 74, head: up * 5 - squat * 3 }; } },
    // 허리를 굽혀 줍고, 손에 든 것을 본다
    pick: { len: 2.1, at: t => track([[0, {}], [.5, { ...LOW, nsh: 14, nel: 2, fsh: -14, fel: 20, gaze: 1 }], [.75, { ...LOW, dy: 66, nsh: 20, nel: 4, fsh: -14, fel: 20, gaze: 1 }], [1.2, { nsh: 40, nel: 88, head: 6, lean: 2, gaze: 1 }], [1.75, { nsh: 42, nel: 90, head: 7, gaze: 1 }], [2.1, {}]], t) },
    // 손 흔들어 인사
    wave: { len: 1.5, body: 'wave', fast: 1, rub: t => sin(t * 15), at: t => { const k = ease(t / .28) * ease((1.5 - t) / .3); return { fsh: 30 * k + 6, fel: 60 * k + 12, head: 4 * k, lean: 2 * k }; } },
    // ---- 집에서 하는 일. 의자(art/hero/wc-stool.webp)에 앉아서 하고, 그만두라고 할 때까지 이어진다 (자리는 world.js의 atHome) ----
    sit: { loop: true, sit: true, body: 'sit', at: t => ({ ...SIT, head: sin(t * .5) * 2, ffr: Math.max(0, sin(t * 3.1)) * 9 * ease(sin(t * .4) * 3) }) },
    hello: { len: 1.7, sit: true, body: 'hello', fast: 1, rub: t => sin(t * 15), at: t => { const k = ease(t / .3) * ease((1.7 - t) / .35); return { ...SIT, head: 4 * k }; } },
    // 어항 쪽으로 몸을 기울여 베타를 눈으로 따라간다. 가끔 손을 들어 가리킨다
    watch: { loop: true, sit: true, body: 'sit', at: t => { const s = sin(t * .7), k = ease(sin(t * .42 - 1) * 5 - 3.6); return { ...SIT, lean: 13 + s * 1.5, head: -13 + sin(t * .55) * 4, nsh: 20, nel: 20, fsh: mix(8, 76, k), fel: mix(14, 14, k) + sin(t * 5) * 3 * k, fwr: mix(30, -8, k), gaze: .6 }; } },
    // 책 읽기. 두 손으로 양옆을 잡고, 가끔 고개를 들어 어항을 본다
    read: { loop: true, sit: true, body: 'read', lids: .42, look: t => t % 9 > 7.2, at: t => { const u = t % 9, up = ease((u - 7) / .5) * ease((9 - u) / .5); return { ...SIT, head: mix(9, -7, up) + sin(t * .8) * 1.4, nel: 50, fel: 46, gaze: 1 - up * .5 }; } },
    // 수첩에 적기. 적다가 어항을 한 번씩 올려다본다. pen은 연필 쥔 손이 움직이는 만큼
    note: { loop: true, sit: true, body: 'note', lids: .38, look: t => t % 6.4 > 4.6, pen: t => { const u = t % 6.4; return 1 - ease((u - 4.2) / .3) * ease((6.4 - u) / .3); }, at: t => { const u = t % 6.4, up = ease((u - 4.4) / .4) * ease((6.4 - u) / .4); return { ...SIT, head: mix(12, -7, up), nel: 50, fel: 46, gaze: 1 - up * .4 }; } },
    // 차 마시기. 두 손으로 감싸 쥐고 있다가 한 모금 마신다
    tea: { loop: true, sit: true, body: t => t % 7 > 3 && t % 7 < 5.8 ? 'sip' : 'tea', steam: true, at: t => { const u = t % 7, k = ease((u - 2.6) / .6) * ease((6.2 - u) / .6); return { ...SIT, head: mix(1, 4, k) + sin(t * .7), nel: 50, fel: 46 }; }, sip: t => { const u = t % 7; return u > 3 && u < 5.8; } },
    // 꾸벅꾸벅 졸기
    doze: { loop: true, sit: true, body: 'sit', z: true, sip: t => t % 8 < 7.3, at: t => { const u = t % 8, d = ease(u / 6.6) * (1 - ease((u - 7.1) / .35)); return { ...SIT, lean: 3 + d * 11, head: 5 + d * 17 + sin(t * 1.7) * 1.2, nsh: 14 - d * 4, nel: 34, fsh: 8 - d * 4, fel: 14, fwr: 30, gaze: 1 }; } },
    // 어항 유리 닦기(서서)
    wipe: { loop: true, body: 'wipe', rub: t => sin(t * 3.4) * ease((5 - t % 6.5) / .5) * ease(t % 6.5 / .5), at: t => { const a = t * 3.4, r = ease((5 - t % 6.5) / .5) * ease(t % 6.5 / .5); return { fsh: 74 + sin(a) * 9 * r, fel: 16, head: -3 + sin(a) * 2 * r, gaze: .4 }; } },
  };
  // 걷기와 달리기. u는 한 걸음 안의 자리(0~1), 땅을 딛는 동안에는 발이 미끄러지지 않는다
  function step(u, C, duty, lift) {
    u -= Math.floor(u); const s = C * duty; if (u < duty) { const k = u / duty; return [s * (.5 - k), 0, k < .22 ? 20 * (1 - k / .22) : k > .55 ? -50 * Math.pow((k - .55) / .45, 1.4) : 0]; }
    const k = (u - duty) / (1 - duty), e = ease(k) * .8 + k * .2; return [s * (e - .5), lift * Math.pow(sin(Math.PI * Math.pow(k, .8)), 1.1), mix(-50, 20, ease(k * 1.25))];
  }
  function gait(ph, speed, flip) {
    const r = ease((speed - .75) / .75), C = mix(.60, .86, r) * TALL, duty = mix(.60, .43, r), lift = mix(38, 92, r), u = ph / TAU + (flip ? .5 : 0), n = step(u, C, duty, lift), f = step(u + .5, C, duty, lift), q = (u + (r > .5 ? -.03 : .0)) * TAU * 2, sw = cos(u * TAU);
    return { q: { dy: mix(9, 21, r) + cos(q) * mix(7, -9, r), lean: mix(2.5, 9, r) + sin(q) * 1.2, head: mix(-1, -4, r) + sin(q + 1) * 1.4, nsh: -sw * mix(19, 30, r) - mix(2, 10, r), fsh: sw * mix(17, 28, r) - mix(0, 12, r), nel: mix(10, 72, r) - sw * mix(6, 14, r), fel: mix(8, 74, r) + sw * mix(6, 14, r), nwr: mix(-6, 0, r), fwr: mix(-12, 0, r), grip: r, nfx: n[0], nfy: n[1], nfr: n[2], ffx: f[0], ffy: f[1], ffr: f[2], hip: .62, prof: .3, sway: sin(q + 2) * mix(3, 6, r) }, C: C / TALL };
  }

  // ---------- 몸 만들기: 격자를 뼈에 따라 옮긴다 ----------
  let V = new Float32Array(1 << 16), I = new Uint16Array(1 << 16), nv, ni;
  function mesh(name, cell, f, light = 1, from = 0) {
    const a = ART[name], nx = Math.max(1, Math.round(a[2] / cell)), ny = Math.max(1, Math.round(a[3] / cell)), b = nv; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = a[2] * i / nx, v = a[3] * j / ny, p = f(a[4] + u, a[5] + v), o = nv++ * 5; V[o] = p[0]; V[o + 1] = p[1]; V[o + 2] = a[0] + u; V[o + 3] = a[1] + v; V[o + 4] = light; }
    for (let j = Math.round(from * ny); j < ny; j++) for (let i = 0; i < nx; i++) { const p = b + j * (nx + 1) + i, q = p + nx + 1; I[ni++] = p; I[ni++] = p + 1; I[ni++] = q; I[ni++] = p + 1; I[ni++] = q + 1; I[ni++] = q; }
  }
  // 두 그림을 바꿀 때: 새 그림이 다 덮은 뒤에 헌 그림을 걷는다. 그래서 둘을 합친 모습은 비치지 않는다. t는 0(헌 것)에서 1(새 것), 돌려주는 것은 [헌 것, 새 것]의 짙기
  const swap = t => [clamp(2 - 2 * t, 0, 1), clamp(2 * t, 0, 1)], faint = (l, k) => l + 2 * Math.round((1 - k) * 64);
  const spin = (x, y, cx, cy, a) => { const c = cos(a), s = sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };
  // 관절에서 꺾지 않고 둥글게 휘는 팔다리. axis는 그림 속 뼈의 자리, ang는 마디마다의 각도(아래가 0, 앞이 +), soft는 휘는 길이
  function limb(axis, ang, soft, at, end, long) {
    const S = [0]; for (let i = 1; i < axis.length; i++) S.push(S[i - 1] + Math.hypot(axis[i][0] - axis[i - 1][0], axis[i][1] - axis[i - 1][1])); const L = S[S.length - 1], N = 40, P = [[...at]], T = [];
    const th = s => { let a = ang[0]; for (let i = 1; i < ang.length; i++) a += (ang[i] - ang[i - 1]) * ease((s - S[i] + soft[i - 1]) / (2 * soft[i - 1])); return a; };
    for (let i = 0; i <= N; i++) { T.push(th(L * i / N)); if (i) { const m = th(L * (i - .5) / N), p = P[i - 1]; const g = L / N * (long ? mix(long[0], long[1], ease((L * (i - .5) / N - S[S.length - 2] + 12) / 24)) : 1); P.push([p[0] + sin(m) * g, p[1] + cos(m) * g]); } }
    if (end) { const ex = end[0] - P[N][0], ey = end[1] - P[N][1]; P.forEach((p, i) => { p[0] += ex * i / N; p[1] += ey * i / N; }); }
    const f = (x, y) => { let s = 0, off = 0; for (let i = 1; i < axis.length; i++) { const A = axis[i - 1], B = axis[i], l = S[i] - S[i - 1], ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, d = (x - A[0]) * ux + (y - A[1]) * uy; if (d <= l || i === axis.length - 1) { s = S[i - 1] + d; off = (x - A[0]) * uy - (y - A[1]) * ux; break; } }
      if (long && long[2]) off *= mix(1, long[2], ease((s / S[S.length - 2] - .4) / .6)); const k = clamp(s / L * N, 0, N), i = Math.min(N - 1, k | 0), t = k - i, a = mix(T[i], T[i + 1], t), over = s < 0 ? s : s > L ? s - L : 0; return [mix(P[i][0], P[i + 1][0], t) + cos(a) * off + sin(a) * over, mix(P[i][1], P[i + 1][1], t) - sin(a) * off + cos(a) * over]; };
    f.tip = P[N]; f.ang = T[N]; return f;
  }
  // 떼어 낸 팔다리를 옮긴다. A는 그림 속 마디 넷, B는 갈 자리 넷. 마디가 제자리면 그림도 그대로다
  function skin(A, B, soft = [20, 13]) {
    const T = [0, 1, 2].map(i => { const a = A[i], b = B[i], l = hyp(a, A[i + 1]), m = hyp(b, B[i + 1]) || 1, u = [(A[i + 1][0] - a[0]) / l, (A[i + 1][1] - a[1]) / l], v = [(B[i + 1][0] - b[0]) / m, (B[i + 1][1] - b[1]) / m], k = i < 2 ? m / l : 1; return { u, f: (x, y) => { const X = x - a[0], Y = y - a[1], d = (X * u[0] + Y * u[1]) * k, o = X * u[1] - Y * u[0]; return [b[0] + v[0] * d + v[1] * o, b[1] + v[1] * d - v[0] * o]; } }; });
    const W = [1, 2].map(i => { let x = T[i - 1].u[0] + T[i].u[0], y = T[i - 1].u[1] + T[i].u[1]; const l = Math.hypot(x, y) || 1; return (X, Y) => ease(((X - A[i][0]) * x + (Y - A[i][1]) * y) / l / soft[i - 1] / 2 + .5); });
    const f = (x, y) => { const w = W[0](x, y), z = w * W[1](x, y), p = w < 1 ? T[0].f(x, y) : [0, 0], q = w && z < 1 ? T[1].f(x, y) : [0, 0], r = z ? T[2].f(x, y) : [0, 0]; return [p[0] * (1 - w) + q[0] * (w - z) + r[0] * z, p[1] * (1 - w) + q[1] * (w - z) + r[1] * z]; }; f.low = W[0]; return f;
  }
  // 두 마디 다리: 발목 자리에서 허벅지와 정강이 각도를 구한다. 무릎은 앞으로만 굽는다
  function reach(hx, hy, ax, ay, a, b) { const dx = ax - hx, dy = ay - hy, d = clamp(Math.hypot(dx, dy), 30, a + b - .5), base = Math.atan2(dx, dy), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), m = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)); return [base + k, base + k - (Math.PI - m), [hx + sin(base) * d, hy + cos(base) * d]]; }

  // 머리와 몸통은 언제나 부품 한 벌이다. 동작이 바뀔 때는 팔과 물건만 움직인다. 그리는 차례는 h.segs = [[시작, 떼어 낸 그림인지]]
  const STAND = new Set(['wipe', 'wave', 'joy', 'lift', 'dip']);
  function build(h, q, look) {
    nv = ni = 0; h.segs = [[0, 0]]; let sheetNow = 0; const art = h.bare ? null : h.art, seat = h.bare ? 0 : q.seat, use = n => { if (n !== sheetNow) { h.segs.push([ni, n]); sheetNow = n; } }, off = look.off || [], F = h.F, HF = h.HF, s = F < 0 ? -1 : 1, hs = HF < 0 ? -1 : 1, a = 1 - Math.abs(F), ha = 1 - Math.abs(HF), ya = a - q.prof, br = q.breath;
    const hipY = 468 + q.dy, out = p => [CX + (p[0] - CX) * s * BUST[0] + q.dx * s, hipY + (p[1] - hipY) * BUST[1]], step = p => [CX + (p[0] - CX) * s * LEGS + q.dx * s, p[1]], side = n => n === 'legN' || n === 'legF' ? step : out, bulge = (x, R) => { const u = clamp((x - CX) / R, -1, 1); return 1 - u * u; }, lean = q.lean * D * (1 - a * .8), waist = [CX, 446];
    // 몸통: 앞으로 숙이고, 숨을 쉬고, 정면으로 돌 때 가운데가 옮겨 온다
    const chest = (x, y) => { const k = clamp((446 - y) / 180, -.1, 1); x -= 21 * ya * bulge(x, 84); x = CX + (x - CX) * (1 - NIP * ease((y - 290) / 110)); y -= br * 3.4 * k; x += br * (x - CX) * .012 * k; const b = lean * ease((470 - y) / 90 * .9); const p = spin(x, y, waist[0], waist[1], b), m = ease((476 - y) / 230); return [p[0] + q.ux * m, p[1] + q.dy + q.uy * m]; };
    const neckAt = chest(290, 246), hr = lean * .45 + (q.head + q.tilt) * D * (1 - ha), hd = hs / s, H = (x, y, z = 1) => { let u = clamp((x - 275) / 84, -1, 1); const g = (y - 185) / 60; x -= z * 30 * (ha - q.gaze * .0) * (1 - u * u); y += q.gaze * 3 * z * (1 - u * u); const p = spin(x, y, 284, 240, hr); let X = p[0] - 284, Y = p[1] - 240; X *= HEAD / BUST[0]; Y *= HEAD / BUST[1]; X += 9 * ha; return [neckAt[0] - 6 * (1 - a) + (CX - neckAt[0]) * a + X * hd, neckAt[1] - 6 + Y]; };
    const leaf = (x, y) => { const p = H(x, y + (x - 275) * .24 * ha, .35); return [p[0], p[1] + q.sway * .5]; }, lid = capOf(look), on = lid ? !!caps[lid]?.im : !off.includes('hat'), hat = lid && HATS[lid], snug = ['none', 'crew', 'part'].includes(look.cut) || !look.cut && boy(look) ? .93 : 1, rim = (x, y) => leaf(lid ? 280 + (x - 280) * snug : x, y), under = (x, y) => { if (hat) { if (!on || !hat.press) return [x, y]; const line = hat.line[0] + (hat.line[1] - hat.line[0]) * clamp((x - 200) / 150, -.2, 1.2), c = ease((line - y) / 40); return [275 + (x - 275) * (1 - hat.press * c), y + hat.drop * c * clamp((line - y) / 70, 0, 1)]; } if (on && y < 160) { const c = ease((160 - y) / 50); x = 275 + (x - 275) * (1 - .22 * c); y += 20 * c; } return [x, y]; }, lock = (x, y) => { const y0 = y; [x, y] = under(x, y); const p = wig(look) === 'crew' ? H(x, y) : H(x, y, .55), k = clamp((y0 - 175) / 70, 0, 1); return [p[0] - q.sway * k * k * SWAY[wig(look)] * hd, p[1]]; };
    const put = (n, c, f, l, cut) => { use(0); mesh(n, c, (x, y) => side(n)(f(x, y)), l, cut); };
    const S = BODY[h.style].size, piece = (n, c, f, l = 1, ok) => { use(1); const r = BODY[h.style][n], nx = Math.max(1, Math.round(r[6] / c)), ny = Math.max(1, Math.round(r[7] / c)), b = nv, at = (i, j) => [r[4] + r[6] * i / nx, r[5] + r[7] * j / ny]; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = side(n)(f(...at(i, j))), o = nv++ * 5; V[o] = p[0]; V[o + 1] = p[1]; V[o + 2] = (r[0] + r[2] * i / nx) * TW / S[0]; V[o + 3] = (r[1] + r[3] * j / ny) * TH / S[1]; V[o + 4] = l; } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (ok && ok(...at(i + .5, j + .5)) < .5) continue; const p = b + j * (nx + 1) + i, q = p + nx + 1; I[ni++] = p; I[ni++] = p + 1; I[ni++] = q; I[ni++] = p + 1; I[ni++] = q + 1; I[ni++] = q; } };
    function head() {
      const lip = (x, y) => [x, y];
      put(boy(look) && ART.bareB ? 'bareB' : 'bare', 12, (x, y) => H(...lip(...under(x, y)))); const blink = h.blink, glad = h.glad;
      if (glad > .5) put('glad', 12, H); else if (blink > .75) put('shut', 12, H); else for (const n of boy(look) && ART.b0 ? ['b0', 'b1'] : ['e0', 'e1']) put(n, 10, (x, y) => { const k = 1 - blink * .75, e = 1, c = ART[n][4] + ART[n][2] / 2; return H(c + (x - c) * e + q.gaze * 2, 187 + (y - 187) * k * e); });
      if (glad > .5) put('mouth', 12, H);
      if (wig(look)) put(wig(look), 12, lock); if (on) put(lid ? 'top' : 'hat', 18, rim);
    }
    // 다리. 앉은 다리는 떼어 낸 그림이고, 일어서는 길의 반에서 마디가 같은 자리일 때 부품 다리와 바뀐다
    const hy = 468 + q.dy, near = CX + (239 - CX) * q.hip, far = CX + (311 - CX) * q.hip, turnFoot = 1 - .45 * a, sits = seat > .5, lk = swap((seat - .38) / .2), sk = ease(seat * 2 - 1), chair = (x, y) => [CX - 112.7 + x - q.dx, GROUND + 22 + y - 447.2 + 20 * Math.min(1, (447.2 - y) / 184)];
    const leg = (n, ax, hx, fx, fy, fr, base, l, low, on) => { const K = [[ax, 468], [ax, 560], [ax, 657]], pitch = fr * D, toe = pitch < 0 ? 1 : 0, px = toe ? 52 : -18, py = 48, c = cos(pitch), sn = sin(pitch); const ankX = hx + fx + px - (px * c + py * sn), ankY = GROUND + base - fy - (py * c - px * sn) - (GROUND - 657 - 48) , r = reach(hx, hy, ankX, ankY, 92, 97);
      if (on) { const A = LEG[n].map(p => chair(...p)), to = [[hx, hy], [hx + sin(r[0]) * 92, hy + cos(r[0]) * 92], r[2], [r[2][0] + 52 * c + 48 * sn, r[2][1] + 48 * c - 52 * sn]], f = sk < 1 && skin(A, A.map((p, i) => [mix(to[i][0], p[0], sk), mix(to[i][1], p[1], sk)]), [26, 16]); piece(n, 14, (x, y) => { const p = chair(x, y); return f ? f(...p) : p; }, l, low); return; }
      const f = limb(K, [r[0], r[1]], [34], [hx, hy], r[2]), A = r[2], shin = r[1]; put(n, 13, (x, y) => { const p = f(x, y), k = ease((y - 640) / 26), m = a ? a * (f(ax, Math.min(y, 657))[0] - hx) : 0; if (!k) return [p[0] - m, p[1]]; const o = spin(A[0] + (x - ax) * turnFoot, A[1] + y - 657, A[0], A[1], -pitch); return [mix(p[0], o[0], k) - m, mix(p[1], o[1], k)]; }, l); };
    // 팔: 어깨에서 손끝까지 마디 넷의 자리. own은 두 어깨 사이를 떼어 낸 그림에 맞추는 만큼
    const s0 = chest(212, 288), s1 = chest(334, 292), wd = [mix(s1[0] - s0[0], q.sdx, q.own) / 2, mix(s1[1] - s0[1], q.sdy, q.own) / 2], md = [(s0[0] + s1[0]) / 2, (s0[1] + s1[1]) / 2], SH = [1042, 286], CAP = [-3, -6], down = chest(212, 388), rest = Math.atan2(down[0] - s0[0], down[1] - s0[1]), cap = u => rest + (u - rest) * ease((Math.abs(u - rest) / D - 60) / 50);   // 소매의 어깨 끝은 팔을 앞으로 굽혀도 조끼에 붙어 있고, 팔을 높이 들 때만 따라 돈다
    const bones = (S, n) => { const A = [q[n + 'sh'] * D + lean * .5]; A[1] = A[0] + q[n + 'el'] * D; A[2] = A[1] + q[n + 'wr'] * D; const P = [S]; [UP * q[n + 'u'], LOWER * q[n + 'f'], 50].forEach((l, i) => P.push([P[i][0] + sin(A[i]) * l, P[i][1] + cos(A[i]) * l])); P.A = A; return P; };
    const N = bones([md[0] - wd[0], md[1] - wd[1]], 'n'), R = bones([md[0] + wd[0], md[1] + wd[1]], 'f');
    // 적는 손: 팔꿈치부터 손까지 그대로 줄을 따라 조금씩 움직인다
    if (h.pen > .01) { const u = h.t * .5 % 1, go = u < .84, A = go ? mix(-6, 6, u / .84) : mix(6, -6, ease((u - .84) / .16)), w = h.pen, X = w * (A + (go ? sin(h.t * 19) * .9 : 0)), Y = w * (-A * .28 + (go ? sin(h.t * 27) * 1.2 : -3 * sin((u - .84) / .16 * Math.PI))); for (const [i, k] of [[1, .35], [2, 1], [3, 1]]) { N[i][0] += X * k; N[i][1] += Y * k; } }
    const grip = q.grip > .5, ARTS = h.bare ? [[null, 1]] : h.was === h.art || h.mix >= 1 ? [[h.art, 1]] : swap(h.mix).map((k, i) => [i ? h.art : h.was, k]).filter(x => x[1]), arm = (P, far, L, test, low) => { const cup = far && (h.was in TWO && HELD[h.was] === 'cup' || HELD[h.art] === 'cup'); for (const [art, k] of cup && ARTS.length > 1 ? [[h.mix < .5 ? h.was : h.art, 1]] : ARTS) if (!test || test(art)) one(P, far, faint(L, k), low, art); put('sleeve', 9, limb([SH, [1039, 308], [1031, 372], [1030, 446]], [cap(P.A[0]), P.A[0], P.A[1]], [20, 30], far ? s1 : [s0[0] + CAP[0], s0[1] + CAP[1]], P[2], far ? [q.fu, q.ff, Math.min(q.fw, CUFF)] : [q.nu, q.nf, CUFF]), L, low ? .85 : 0); }, one = (P, far, l, low, art) => {
      if (art) { const b = far ? { read: 'sit', tea: 'sip' }[art] || art : art; piece(b + (far ? 'F' : 'N'), 10, skin(JOINT[b].slice(far ? 4 : 0, far ? 8 : 4), P), l); return; }
      const w = P[2], g = P.A[2]; if (grip) put('fist', 14, (x, y) => { const z = spin(x, y, 227, 356, -g + 128 * D); return [w[0] + z[0] - 227, w[1] + z[1] - 356 - 2]; }, l); else put(far ? 'palm' : 'hand', 14, (x, y) => { const X = x - 1029, Y = y - 446; return [w[0] + X * cos(g) + Y * sin(g), w[1] - X * sin(g) + Y * cos(g)]; }, l); };
    // 손에 든 것: 손목에 붙어 다니고, 안 쓸 때는 무릎 너머나 등 뒤에 있다. h.has[이름]이 0이면 넣어 둔 것, 1이면 든 것
    const things = []; h.cup = null; if (!h.bare) for (const n in PROP) { const e = h.has[n]; if (!e || e < .16 && q.seat && n !== 'net' && n !== 'sponge') continue; const P = PROP[n], two = P.b.length > 1, i = 0, hand = P.far ? R : N, m = two ? q.tl : 0, o = P.far ? 4 : 0;
      const pin = b => { const r = BODY.wc[b + 'P']; return n === 'net' ? JOINT[b][3] : [r[4] + r[6] / 2, r[5] + r[7] / 2]; }, info = b => { const c = pin(b), W = JOINT[b][o + 2]; return [c[0] - W[0], c[1] - W[1], dir(W, JOINT[b][o + 3])]; }, x = info(P.b[0]), y = info(P.b[P.b.length - 1]), g = [0, 1, 2].map(j => mix(x[j], y[j], m)), k = ease(n === 'sponge' ? e * 1.6 : e), turn = n === 'note' ? 0 : -(hand.A[2] - g[2] * D), t0 = turn * k, c = cos(t0), sn = sin(t0), W = hand[2], to = [W[0] + g[0] * c - g[1] * sn, W[1] + g[0] * sn + g[1] * c];
      const home = n === 'net' ? chest(262, 440) : n === 'sponge' ? [CX - 6, 440 + q.dy] : chair(n === 'cup' ? 172 : 158, 250), size = mix(P.size, 1, ease(e * 1.25)), lean0 = mix(P.tilt[0], P.tilt[P.tilt.length - 1], m), mk = n === 'net' ? [q.tl > .5 ? 0 : 1, q.tl > .5 ? 1 : 0] : two ? swap((q.tl - .38) / .24) : [1], at = [mix(home[0], to[0], k), mix(home[1], to[1], k) - sin(Math.PI * k) * (seat > .5 ? 58 : 0)];
      const draw = (b, i, l) => { const C = pin(b), rot = t0 + (lean0 - P.tilt[i] + (1 - k) * P.rot) * D, cr = cos(rot) * size, sr = sin(rot) * size, f = (x, y) => { const X = x - C[0], Y = y - C[1]; return [at[0] + X * cr - Y * sr, at[1] + X * sr + Y * cr]; }; piece(b + 'P', 60, f, l); if (b === 'tea' && e >= 1 && h.kk >= 1 && q.tl < .01) h.cup = out(f(159, 66)); }; things.push([k < (n === 'net' ? .5 : n === 'sponge' ? .35 : .7) ? sits ? 2 : 0 : 1, () => P.b.forEach((b, i) => mk[i] && draw(b, i, faint(1, mk[i])))]); }
    for (const t of things) if (!t[0]) t[1]();
    if (!off.includes('pack') && q.bag > .03) put('pack', 40, (x, y) => { const p = chest(mix(262, x + 42 * a, q.bag), mix(300, y, q.bag)); return [p[0], p[1] + q.sway * .6]; });
    if (on && (!lid || caps[lid].im.naturalHeight > 196)) put(lid ? 'under' : 'brim', 26, rim);
    const lit = mix(.9, 1, q.lit), hip = () => put('hips', 24, (x, y) => { const p = chest(CX + (x - CX) * mix(1, q.hip, .35), Math.max(y, 446)); return [p[0], p[1] + Math.min(0, y - 446) - sk * .45 * Math.max(0, y - 446)]; }), legs = low => { for (const on of [0, 1]) { const k = lk[on]; if (!k) continue; leg('legF', 311, far, q.ffx, q.ffy, q.ffr, 0, faint(mix(look.wear ? .95 : .88, 1, q.lit), k), low, on); if (!low && (on || !lk[1])) hip(); leg('legN', 230, near, q.nfx, q.nfy, q.nfr, 5, faint(1, k), low, on); } }; const front = h.mix < .5 ? h.was : art; if (!front) arm(R, 1, lit); legs();
    if (front) arm(R, 1, lit); put('neck', 30, (x, y) => { const k = ease((y - 215) / 45), b = chest(x, y), t = H(x, y, .5); return [mix(t[0], b[0], k), mix(t[1], b[1], k)]; });
    const bk = off.includes('pack') ? [1, 0] : swap((q.bag - .3) / .4); ['plain', 'body'].forEach((n, i) => bk[i] && put(n, 13, chest, faint(1, bk[i]))); head(); if (front === 'sip') arm(R, 1, lit, null, 1);
    for (const t of things) if (t[0]) { t[1](); if (t[0] > 1) legs((x, y) => x > 165 || y > 222 ? 1 : 0); } for (const [art, k] of ARTS) if (art && BODY.wc[art + 'T']) piece(art + 'T', 12, skin(JOINT[art].slice(4), R), faint(lit, k));
    arm(N, 0, 1); ['cape', 'cap'].forEach((n, i) => bk[i] && put(n, 14, chest, faint(1, bk[i]))); const tip = P => out([P[2][0] + sin(P.A[2]) * 62, P[2][1] + cos(P.A[2]) * 62]); h.hand = tip(N); h.far = tip(R);
  }

  // 찻잔에서 오르는 김
  function drawSteam(g, h) { const [x, y] = h.cup; g.save(); for (let i = 0; i < 2; i++) { const k = (h.t * .45 + i * .5) % 1; g.globalAlpha *= sin(k * Math.PI) * .55; g.strokeStyle = '#fffdf4'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); for (let j = 0; j <= 6; j++) g.lineTo(x - 9 + i * 18 + sin(h.t * 2 + j * .9 + i) * 5, y - 8 - k * 26 - j * 5); g.stroke(); } g.restore(); }
  // 졸 때 머리 위로 떠오르는 z
  function drawZ(g, h) {
    const s = h.F < 0 ? -1 : 1; g.save(); g.lineJoin = g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = (h.t * .28 + i / 3) % 1, r = 8 + k * 13, x = CX + s * (78 + k * 46 + sin(k * 7 + i) * 7), y = 205 - k * 120; g.globalAlpha = sin(k * Math.PI) ** .7; for (const [c, w] of [['rgba(60,44,40,.9)', 10], ['#fff6da', 4.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x - r, y + r); g.lineTo(x + r, y + r); g.stroke(); } } g.restore();
  }

  // ---------- 한 사람 ----------
  function create(o = {}) {
    const h = { style: o.style || 'wc', look: o.look || {}, F: o.face || 1, HF: o.face || 1, want: o.face || 1, ph: 0, t: Math.random() * 9, blink: 0, glad: 0, bt: 1.5, gt: 4, gl: 0, act: null, still: !!o.still, has: { book: 0, note: 0, cup: 0, sponge: 0, net: 0 }, art: null, was: null, mix: 1, goal: null, kk: 1, len: .3, look1: 0 };
    const vel = {}; let act = null, at = 0, done = null, tag = 'idle', last = null, off = null, ot = 0, q = { ...REST }, sp = 0, crumbs = []; const N = n => act && act.n === n;
    h.act = (n, fn) => { const A = n && ACTS[n]; done = fn || null; act = A ? { n, ...A } : null; at = 0; return h; }; h.doing = () => act && act.n; h.length = n => ACTS[n].len;
    h.update = (dt, m = {}) => {
      dt = Math.min(dt, .1); h.t += dt; const v = m.speed || 0; if (m.face) h.want = m.face > 0 ? 1 : -1; if (v > .05 && act) act = null;
      // 고개가 먼저, 몸이 뒤따라 돈다
      const turn = (x, r) => x + clamp(h.want - x, -r * dt, r * dt); if (h.HF !== h.want) h.gl = 0; const quick = act && act.fast ? 2 : 1; h.HF = turn(h.HF, 9.5 * quick); if (Math.abs(h.HF - h.F) > .5 || h.HF === h.want) h.F = turn(h.F, 8.5 * quick);
      sp += (v - sp) * Math.min(1, dt * 12); let to, now;
      if (v > .05) { const g = gait(h.ph, v, h.F < 0), foot = Math.floor(h.ph / Math.PI); h.ph += v * dt / g.C * TAU; if (Math.floor(h.ph / Math.PI) !== foot && !h.still) Sound.step(); to = gait(h.ph, v, h.F < 0).q; now = 'go' + (h.F < 0); }
      else {
        h.ph = 0; const b = h.t * 1.75; to = { ...REST, breath: sin(b), nsh: -4 + sin(b - .5) * 1.3, fsh: 4 - sin(b - .5) * 1.3, dy: (1 - sin(b)) * .7, head: sin(h.t * .6) * 1.1, dx: sin(h.t * .37) * 2.5, sway: sin(h.t * 1.1) * 1.2 }; now = 'idle';
        if (act && act.sit && h.F !== h.want) now = 'turn'; else if (act) { at += dt; if (act.len && at >= act.len) { act = null; const f = done; done = null; if (f) f(); } else { Object.assign(to, act.at(at)); now = act.n; to.breath = sin(b); } }
        const mv = Math.abs(h.F - h.want); if (mv > .02 && (!act || now === 'turn')) { const k = sin(clamp(1 - mv / 2, 0, 1) * Math.PI); to.nfy = 22 * k; to.dy += 7 * k; }        // 돌아설 때 발을 살짝 뗀다
      }
      // 동작이 바뀌면 지금 자세와의 차이를 빠르게 줄여 끊기지 않게 한다
      let b = act && act.body && now !== 'turn' && now !== 'idle' ? typeof act.body === 'function' ? act.body(at) : act.body : null; h.rub = act && act.rub ? act.rub(at) : 0; h.pen = mix(h.pen || 0, act && act.pen && h.goal === act.body ? act.pen(at) : 0, Math.min(1, dt * 7));
      if (h.pass) { if (!b || h.kk >= 1 && h.goal === 'sit') h.pass = false; else b = 'sit'; } else if (b && !STAND.has(b) && HELD[b] && HELD[h.goal] && HELD[b] !== HELD[h.goal]) { h.pass = true; b = 'sit'; }   // 들고 있던 것을 먼저 넣고 다음 것을 꺼낸다
      const tl = q.tl; if (b) { to = { ...REST, breath: to.breath, sway: to.sway, tl, ...posed(b, to, h.rub) }; now += b; } else to.tl = tl;
      if (now !== tag) { const sat = p => p && !STAND.has(p); h.len = sat(h.goal) && now.startsWith('go') ? .4 : sat(b) || sat(h.goal) ? HELD[b] === HELD[h.goal] ? .62 : .72 : now.startsWith('go') ? .24 : .42; off = {}; for (const k of KEYS) off[k] = [q[k] - to[k], FLOW.test(k) ? clamp((vel[k] || 0) * h.len, -70, 70) : 0]; ot = 0; if (h.mix >= .5) h.was = h.art;  tag = now; h.swap = LATE[b] || (LATE[h.goal] ? .14 : .5); h.goal = b; }
      h.kk = 1; if (off) { ot += dt; h.kk = ease(ot / h.len); if (h.kk >= 1) off = null; else for (const n of KEYS) { const s = Math.min(1, ot / h.len / (LAG[n.slice(1)] || .84)); to[n] += off[n][0] * (1 - ease(s)) + off[n][1] * s * (1 - s) * (1 - s); } }
      for (const n of KEYS) if (to[n] === undefined || Number.isNaN(to[n])) to[n] = REST[n]; for (const n of KEYS) vel[n] = dt ? (to[n] - q[n]) / dt : 0; q = to;
      h.bt -= dt; if (h.bt < 0) h.bt = Math.random() < .18 ? .28 : 2 + Math.random() * 3.4; h.blink = h.bt < .15 ? sin(h.bt / .15 * Math.PI) : 0; h.glad = act && act.glad && at > .12 && at < act.len - .15 ? 1 : 0;
      h.z = act && act.z && at > 1.5;
      // 팔 그림은 움직이는 길의 가운데서, 두 그림의 마디가 같은 자리일 때 몇 장에 걸쳐 겹쳐 가며 바뀐다
      { const w = h.swap || .5; h.mix = h.was === b ? 1 : clamp((h.kk - w + .1) / .2, 0, 1); h.art = b; if (h.kk >= 1) h.was = b; } for (const n in h.has) h.has[n] = clamp(h.has[n] + (HELD[b] === n ? dt : b ? -dt : -dt * 1.9) / h.len, 0, 1); if (act && act.lids && !(act.look && act.look(at))) h.blink = Math.max(h.blink, act.lids); if (act && act.sip && at > .6 && act.sip(at)) h.blink = 1;
      // 가만히 있으면 가끔 이쪽을 돌아본다
      if (!act && v < .05 && h.F === h.want) { h.gt -= dt; if (h.gt < 0) { h.gl = h.gl ? 0 : .34; h.gt = h.gl ? 1.3 + Math.random() : 3.5 + Math.random() * 5; } } else h.gl = 0; h.look1 = (h.look1 || 0) + (h.gl - (h.look1 || 0)) * Math.min(1, dt * 7);
      if (act && act.crumb && act.crumb(at) && h.far) for (let n = dt * 34 + Math.random(); n >= 1; n--) crumbs.push({ x: h.far[0] + (Math.random() - .5) * 12, y: h.far[1] + 4, vx: (Math.random() - .3) * 50 * Math.sign(h.F || 1), vy: 20 + Math.random() * 40, a: 1, r: 3 + Math.random() * 2.4 });
      for (const c of crumbs) { c.vy += 700 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a -= dt * 1.9; } crumbs = crumbs.filter(c => c.a > 0); return h;
    };
    h.draw = (g, x, y, tall) => {
      if (!setup()) return false; const tex = sheet(h.style, h.look); if (!tex) return false; const m = g.getTransform(), k = Math.hypot(m.a, m.b) || 1, u = tall / TALL;
      const res = clamp(u * k, .1, 1.5), W = Math.ceil(VIEW.w * res), H = Math.ceil(VIEW.h * res); if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
      const own2 = h.goal || h.art || q.seat > .4 || Object.values(h.has).some(e => e) ? sheet(h.style, h.look, 1) : null, HF = h.HF; h.bare = !own2;
      const make = () => { if (h.HF === h.want && !h.goal) h.HF = h.want * (1 - h.look1); build(h, q, h.look); h.HF = HF; gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, nv * 5), gl.STREAM_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.subarray(0, ni), gl.STREAM_DRAW); };
      gl.viewport(0, cv.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform4f(uni.v, VIEW.x, VIEW.y, W / res, H / res);
      let c = g, bx = x - CX * u, by = y - GROUND * u, s = u; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      const blit = () => c.drawImage(cv, 0, 0, W, H, bx + VIEW.x * s, by + VIEW.y * s, W / res * s, H / res * s), own = f => { c.save(); c.translate(bx, by); c.scale(s, s); f(); c.restore(); };
      make(); gl.clear(gl.COLOR_BUFFER_BIT); h.segs.forEach(([i, b], n) => { const j = n + 1 < h.segs.length ? h.segs[n + 1][0] : ni; if (j > i) { gl.bindTexture(gl.TEXTURE_2D, b ? own2 : tex); gl.drawElements(gl.TRIANGLES, j - i, gl.UNSIGNED_SHORT, i * 2); } }); blit(); if (h.cup) own(() => drawSteam(c, h));
      if (h.z) own(() => drawZ(c, h));
      if (crumbs.length) own(() => { for (const p of crumbs) { c.globalAlpha = Math.min(1, p.a * 2); c.fillStyle = '#a5552f'; const r = p.r; (c.beginPath(), c.arc(p.x, p.y, r, 0, TAU), c.fill()); } });
      g.restore(); return true;
    };
    return h;
  }

  // 창 안에 넣는 작은 화면. act를 바꾸려면 돌려받은 캔버스의 hero.act(...)
  function view({ w = 120, h = 140, act, face = 1, style, look, tall, drop = 0 } = {}) {   // drop: 발을 칸 아래로 내려 얼굴과 어깨만 보이게 한다
    const d = Math.min(3, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = w * d; c.height = h * d; c.style.cssText = `width:${w}px;height:${h}px;display:block`; const g = c.getContext('2d'), p = c.hero = create({ style, look, face }); if (act) p.act(act); let last = 0, was = false;
    const go = ms => { if (!c.isConnected) { if (was) return; } else was = true; const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; if (was) { p.update(dt, {}); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); p.draw(g, w / 2, h - 4 + drop, tall || h * .82); } requestAnimationFrame(go); }; requestAnimationFrame(go); return c;
  }
  // 고르는 단추에 넣는 옷: 그 옷을 입고 선 모습 한 장
  function outfit(wear, look, w = 76, h = 104, style = 'wc') {
    const c = document.createElement('canvas'), d = Math.min(3, window.devicePixelRatio || 1); c.width = w * d; c.height = h * d; c.style.cssText = `width:${w}px;height:${h}px;display:block`; const L = { ...look, wear, off: ['hat', 'pack'] }; if (!wear) delete L.wear;
    const p = create({ style, look: L }), g = c.getContext('2d'); let n = 0; p.update(.02, {}); const go = () => { const b = bodies[style]; if (pics[style]?.im && b && b.n > 1 && (!wear || cloth[style]?.im)) { g.setTransform(d, 0, 0, d, 0, 0); p.draw(g, w / 2 + 2, h - 3, h * .95); } else if (n++ < 200) setTimeout(go, 60); }; load(style).catch(() => {}); if (wear) wardrobe(style).catch(() => {}); go(); return c;
  }
  // 고르는 단추에 넣는 모자: 모자 그림만. 이름이 없으면 밀짚모자
  function hatIcon(n, w = 76, h = 60) {
    const c = document.createElement('canvas'), d = Math.min(3, window.devicePixelRatio || 1); c.width = w * d; c.height = h * d; c.style.cssText = `width:${w}px;height:${h}px;display:block`;
    (n ? hatPic(n) : load('wc')).then(im => im.decode().then(() => im)).then(im => { const g = c.getContext('2d'), L = n ? [['under', 0, 196], ['top', 0, 0]] : [['brim', ...ART.brim], ['hat', ...ART.hat]], x0 = n ? 166 : 146, y0 = n ? 14 : 62, W = n ? 228 : 262, k = Math.min(c.width / W, c.height / (n ? 196 : 155)); g.imageSmoothingQuality = 'high'; g.translate((c.width - W * k) / 2, (c.height - (n ? 196 : 155) * k) / 2);
      for (const [p, x, y] of L) { const a = ART[p]; if (y < im.naturalHeight) g.drawImage(im, x, y, a[2], a[3], (a[4] - x0) * k, (a[5] - y0) * k, a[2] * k, a[3] * k); } }, () => {}); return c;
  }
  // 고르는 단추에 넣는 얼굴: 그림 부품을 그대로 겹친다(색은 원래 색)
  function face(cut, who, size = 56, style = 'wc') {
    const c = document.createElement('canvas'), d = Math.min(3, window.devicePixelRatio || 1); c.width = c.height = size * d; c.style.cssText = `width:${size}px;height:${size}px;display:block`; const B = boy({ who }) && ART.bareB, n = wig({ cut, who });
    load(style).then(im => { const g = c.getContext('2d'), k = c.width / 212; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; for (const p of [B ? 'bareB' : 'bare', ...(B ? ['b0', 'b1'] : ['e0', 'e1']), n]) if (p) { const a = ART[p]; g.drawImage(im, a[0], a[1], a[2], a[3], (a[4] - 168) * k, (a[5] - 84) * k, a[2] * k, a[3] * k); } }, () => {}); return c;
  }
  return { SIZE, load, create, view, face, outfit, hatIcon, hung, WEAR, HATS, ACTS: Object.keys(ACTS), COLORS: Object.keys(BASE), get ok() { return !dead; } };
})();
