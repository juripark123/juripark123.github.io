// 내 캐릭터(주인공). 부품 그림(art/hero)을 뼈대에 붙여 휘어 가며 움직인다.
//   Hero.load(style)                          그림을 미리 읽는다
//   const h = Hero.create({ style, look })    한 사람
//   h.act('peek')  h.act(null)                동작 시작, 멈춤. 한 번짜리 동작은 스스로 끝난다
//   집에서 하는 일: sit, hello, watch, read, note, tea, doze(의자에 앉아서), wipe(서서 어항 닦기)
//   h.update(dt, { speed, face })             speed는 키의 몇 배를 1초에 가는지, face는 1(오른쪽) 또는 -1
//   h.draw(ctx, x, y, 키)                     원점은 발밑. 못 그리면 false (그때는 예전 그림을 쓴다)
//   Hero.view({ w, h, act })                  혼자 움직이는 작은 캔버스
// look = { who: 'boy'(없으면 여자), cut: 'bob'|'short'|'curl'|'tail'|'braid'|'long'|'part'|'block'|'crew'|'none', hat, hair, skin, ribbon, vest, shirt, scarf, pants, boots, pack: '#색', off: ['hat','pack'] }  나중에 꾸미기 화면이 이 값만 바꾸면 된다
const Hero = (() => {
  // 부품: [그림에서 x, y, 너비, 높이, 몸에서의 x, y]. art/hero/parts.py가 만든 표
  // 머리는 민머리(bare) 하나에 머리 모양(bob, short, …)을 가발처럼 씌운다. 새 머리는 합치기/코드그림바꾸기/heads.py의 CUTS와 maker.js의 CUTS에 한 줄씩 더하면 모든 동작에 나온다
  const ART = { hat: [0, 505, 262, 133, 146, 71],
    brim: [0, 640, 262, 95, 146, 122],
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
    fist: [429, 640, 57, 67, 218, 304],
    pack: [225, 0, 206, 225, 132, 231] };
  // 앉기, 집에서 하는 일, 뜰채질, 만세, 손 흔들기의 몸: 물건을 든 손, 소매, 옷까지 한 장으로 그린 Flow 그림(art/hero/{wc,px}-poses.webp). 머리만 부품을 얹는다. -zone은 색을 바꿀 자리(빨강 값 = 번호 x 20)
  // [그림에서 x, y, 너비, 높이, 턱 끝에서 왼쪽 끝까지, 땅에서 위쪽 끝까지, 땅에서 턱 끝까지, 놓는 너비, 높이]. 합치기/코드그림바꾸기/poses.py가 만든 표
  const BODY = {"wc":{"size":[1220,1744],"joy":[0,0,410,620,-226.1,-618.8,-464.4,410.0,620.0],"lift":[413,0,331,565,-127.0,-563.5,-465.1,331.0,565.0],"wipe":[747,0,331,529,-125.0,-528.0,-472.0,331.0,529.0],"wave":[0,623,285,508,-126.4,-506.8,-465.1,285.0,508.0],"hello":[288,623,280,472,-119.6,-470.6,-440.1,280.0,472.0],"sip":[571,623,273,464,-113.8,-462.8,-424.4,273.0,464.0],"tea":[847,623,266,448,-128.7,-447.2,-440.1,266.0,448.0],"sit":[0,1134,272,444,-119.6,-442.6,-434.2,272.0,444.0],"dip":[275,1134,378,440,-175.5,-438.2,-410.0,378.0,440.0],"read":[656,1134,281,427,-134.6,-425.8,-403.0,281.0,427.0],"note":[940,1134,268,418,-128.7,-416.6,-394.6,268.0,418.0],"dipS":[0,1581,133,163,-128.0,-424.1,-410.0,133.0,163.0],"waveS":[136,1581,135,157,-88.8,-456.9,-465.1,135.0,157.0],"joyS":[274,1581,122,157,-72.4,-456.2,-464.4,122.0,157.0],"liftS":[399,1581,137,157,-88.1,-456.9,-465.1,137.0,157.0],"wipeS":[539,1581,138,154,-91.5,-464.4,-472.0,138.0,154.0],"sipF":[680,1581,126,136,-24.7,-462.2,-424.4,126.0,136.0],"noteH":[812,1584,100,67,-68.7,-294.6,-394.6,100.0,67.0]},"px":{"size":[306,506],"joy":[0,0,103,155,-226.1,-618.8,-464.4,412.0,620.0],"lift":[106,0,83,141,-127.0,-563.5,-465.1,332.0,564.0],"wipe":[192,0,83,132,-125.0,-528.0,-472.0,332.0,528.0],"wave":[0,158,71,127,-126.4,-506.8,-465.1,284.0,508.0],"hello":[74,158,70,118,-119.6,-470.6,-440.1,280.0,472.0],"sip":[147,158,68,116,-113.8,-462.8,-424.4,272.0,464.0],"tea":[218,158,66,112,-128.7,-447.2,-440.1,264.0,448.0],"sit":[0,288,68,111,-119.6,-442.6,-434.2,272.0,444.0],"dip":[71,288,94,110,-175.5,-438.2,-410.0,376.0,440.0],"read":[168,288,70,107,-134.6,-425.8,-403.0,280.0,428.0],"note":[0,402,67,104,-128.7,-416.6,-394.6,268.0,416.0],"dipS":[70,402,33,41,-128.0,-424.1,-410.0,132.0,164.0],"waveS":[106,402,34,39,-88.8,-456.9,-465.1,136.0,156.0],"joyS":[143,402,31,39,-72.4,-456.2,-464.4,124.0,156.0],"liftS":[177,402,34,39,-88.1,-456.9,-465.1,136.0,156.0],"wipeS":[214,402,34,38,-91.5,-464.4,-472.0,136.0,152.0],"sipF":[251,402,32,34,-24.7,-462.2,-424.4,128.0,136.0],"noteH":[204,470,24,16,-68.7,-292.6,-394.6,96.0,64.0]}};
  const WIGS = ["bob", "short", "curl", "tail", "braid", "long", "part", "block", "crew"], boy = look => look.who === 'boy', wig = look => look.cut === 'none' ? null : WIGS.includes(look.cut) ? look.cut : boy(look) ? 'part' : 'bob';
  const SWAY = { bob: 1.6, short: .6, curl: 1, tail: 2.6, braid: 2.6, long: 2.6, part: .6, block: .8, crew: 0 };
  const TW = 640, TH = 1256, TALL = 632, GROUND = 706, CX = 275, D = Math.PI / 180, TAU = Math.PI * 2;
  const sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const VIEW = { x: -90, y: -70, w: 800, h: 800 };                  // 그리는 창(그림 단위). 뜰채와 뛰는 높이까지 들어간다

  // ---------- 색 바꾸기: 부품과 원래 색으로 자리를 알아낸다 ----------
  const BASE = { hat: [226, 192, 124], ribbon: [214, 108, 88], hair: [104, 70, 48], skin: [250, 208, 172], scarf: [214, 100, 82], vest: [128, 150, 112], shirt: [236, 224, 196], pants: [122, 86, 62], boots: [158, 108, 66], pack: [150, 112, 68] };
  function zone(n, r, g, b, y, x) {
    const red = r - g > r * .315 && g - b < 48 && r > 60, skin = r > 185 && r - b > 45 && r - b < 125;
    if (n === 'brim') return 'hat'; if (n === 'hat') return r - g > r * .25 && g - b < 52 ? 'ribbon' : 'hat'; if (WIGS.includes(n)) return 'hair'; if (n.startsWith('bare') || n === 'neck' || n === 'hand' || n === 'fist') return 'skin';
    if (n === 'body' || n === 'plain' || n === 'cap' || n === 'cape') return red && y < 350 ? 'scarf' : y < 272 && r > 105 && r - g > 14 && r - b > 34 && g - b < 44 && !(r > 222 && r - b < 58) ? 'skin' : g >= r - 8 ? 'vest' : y > 402 && r < 190 ? 'pants' : r > 190 ? (r - b > 70 && y < 290 ? 'skin' : 'shirt') : null;
    if (n === 'sleeve') return 'shirt'; if (n === 'hips') return 'pants'; if (n === 'legF' || n === 'legN') return y > 622 ? 'boots' : 'pants'; if (n === 'pack') return 'pack'; if (/^[eb][01]$|^eye/.test(n)) return r > 150 && r - b > 40 ? 'skin' : null; return null;
  }
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  function dye(im, look) {
    const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    if (!Object.keys(BASE).some(k => look[k])) return c;
    const deep = look.skin && rgb(look.skin).reduce((x, v) => x + v) < 330, FACE = ['bare', 'bareB', 'eye0', 'eye1', 'e0', 'e1', 'b0', 'b1', 'shut', 'glad', 'mouth'];   // 짙은 피부에서는 눈, 코, 입의 선을 더 또렷하게
    for (const [n, a] of Object.entries(ART)) { if (WIGS.includes(n) && n !== wig(look)) continue; const d = g.getImageData(a[0], a[1], a[2], a[3]), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const z = zone(n, p[i], p[i + 1], p[i + 2], a[5] + (i / 4 / a[2] | 0), a[4] + i / 4 % a[2]); if (deep && FACE.includes(n)) { const m = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11); if (m < 128) { const k = n === 'mouth' && p[i] > p[i + 1] * 1.7 ? 1.12 : .3; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; if (k < 1) continue; } else if (z !== 'skin' && Math.min(p[i], p[i + 1], p[i + 2]) > 165) { p[i] = p[i + 1] = 255; p[i + 2] = 250; } } if (!z || !look[z]) continue; const t = rgb(look[z]), b = BASE[z], lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / lum(b);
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
in vec4 p; in float l; uniform vec4 v; out vec2 uv; out float sh; void main(){ uv = p.zw / vec2(${TW}., ${TH}.); sh = l; vec2 q = (p.xy - v.xy) / v.zw * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0, 1); }`));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float; in vec2 uv; in float sh; uniform sampler2D t; uniform float px, keep; uniform sampler2D zone; out vec4 o; void main(){ if (keep > .5) { float n = texture(zone, uv).r * 255.; if (keep < 1.5 ? n > 3.5 || textureLod(t, uv, 0.).a < .3 : n < 90.) discard; } vec4 c = texture(t, uv); if (px > .5) { if (c.a < .5) discard; c = vec4(c.rgb / c.a, 1.); } o = vec4(c.rgb * sh, c.a); }`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; dead = true; return false; }
    gl.useProgram(prog); vb = gl.createBuffer(); ib = gl.createBuffer(); uni = { v: gl.getUniformLocation(prog, 'v'), px: gl.getUniformLocation(prog, 'px'), keep: gl.getUniformLocation(prog, 'keep') }; gl.uniform1i(gl.getUniformLocation(prog, 'zone'), 1); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    const p = gl.getAttribLocation(prog, 'p'), l = gl.getAttribLocation(prog, 'l'); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(l, 1, gl.FLOAT, false, 20, 16); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  }
  const TONE = { 3: [.93, .99, 1.06], 5: [.9, .97, 1.03], 6: [.99, 1.08, 1.18] };   // 픽셀 몸 그림의 조끼, 바지, 신발을 걷는 몸의 색에 맞춘다
  // 몸 그림의 색 바꾸기. 자리는 -zone 그림이 알려 준다
  function dyeBody(b, look, tone) {
    const w = b.im.naturalWidth, h = b.im.naturalHeight, get = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g; }, Z = ['', 'skin', 'scarf', 'vest', 'shirt', 'pants', 'boots']; if (!tone && !Z.some(k => k && look[k])) return b.im;
    const g = get(b.im), d = g.getImageData(0, 0, w, h), p = d.data, z = get(b.zone).getImageData(0, 0, w, h).data, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, C = Z.map(k => k && look[k] ? { t: rgb(look[k]), b: BASE[k], l: lum(BASE[k]) } : null);
    for (let i = 0; i < p.length; i += 4) { const n = Math.round(z[i] / 20), e = tone && p[i + 3] && tone[n]; if (e) for (let k = 0; k < 3; k++) p[i + k] *= e[k]; const q = p[i + 3] && C[n]; if (!q) continue; const l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / q.l; for (let k = 0; k < 3; k++) { const v = l < 1 ? q.t[k] * l : q.t[k] + (255 - q.t[k]) * Math.min(.6, (l - 1) * .55), o = Math.min(255, p[i + k] * q.t[k] / q.b[k]); p[i + k] = v * .75 + o * .25; } }
    g.putImageData(d, 0, 0); return g.canvas;
  }
  // 몸 그림의 자리 번호를 그대로 올린 그림. 손에 든 것만, 다리만 그릴 때 셰이더가 본다(keep)
  function zones(style) {
    const k = 'zone' + style; if (!sheets.has(k)) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, bodies[style].zone); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_MIN_FILTER, style === 'px' ? gl.NEAREST : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); sheets.set(k, t); }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sheets.get(k)); gl.activeTexture(gl.TEXTURE0);
  }
  function sheet(style, look, body) {
    const k = (body ? 'body' : '') + style + JSON.stringify(look); if (sheets.has(k)) return sheets.get(k); const im = pics[style] && pics[style].im, own = body && bodies[style]; if (!im) { load(style).catch(() => {}); return null; } if (body && !(own && own.n > 1)) return null;
    if (sheets.size > 8) { const [o, t] = sheets.entries().next().value; gl.deleteTexture(t); sheets.delete(o); }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, own ? dyeBody(own, look, style === 'px' && TONE) : dye(im, look)); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, style === 'px' ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, style === 'px' ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); sheets.set(k, t); return t;
  }

  // ---------- 자세 ----------
  // sh 어깨, el 팔꿈치, wr 손목: 앞으로 드는 쪽이 +. foot = [몸 가운데에서 앞으로, 땅에서 위로, 발끝 들기]
  const REST = { dy: 0, dx: 0, lean: 0, breath: 0, head: 0, nod: 0, nsh: -4, nel: 10, nwr: 0, fsh: 6, fel: 12, fwr: 0, nfx: 0, nfy: 0, nfr: 0, ffx: 0, ffy: 0, ffr: 0, hip: 1, prof: 0, sway: 0, gaze: 0, grip: 0, hop: 0, squat: 0, over: 0, fore: 1, bag: 1, lit: 0, bend: 0, tilt: 0, ux: 0, uy: 0 };
  const KEYS = Object.keys(REST);
  // 시간표 [[초, {자세}]...]를 부드럽게 잇는다
  function track(list, t) { let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)], k = b === a ? 1 : ease((t - a[0]) / (b[0] - a[0])), o = {}; for (const n of new Set([...Object.keys(a[1]), ...Object.keys(b[1])])) o[n] = mix(a[1][n] ?? REST[n], b[1][n] ?? REST[n], k); return o; }
  const SIT = { dy: 67, dx: -33, nfx: 76, ffx: 92, nfy: -9, ffy: -9, hip: .7, nsh: 16, nel: 30, fsh: 8, fel: 16, fwr: 26, lean: 2 };      // 의자에 앉은 자세
  // 몸 그림(BODY)마다, 뼈대가 그 그림과 똑같은 모양이 되는 자세. 동작이 바뀔 때 팔다리가 여기까지 움직인 뒤에 그림으로 바뀐다
  // 새 몸 그림을 넣으면 합치기/몸으로이어지게/fit.mjs가 이 줄을 구해 준다. over는 먼 쪽 팔이 몸 앞(1), 얼굴 앞(2)에 오는지, fore는 소매의 어디부터 앞에 오는지
  const HOLD = {
    sit: { prof: -0.02, nfr: -7.4, ffr: 5.5, nwr: 39.6, fwr: 44.1, nfx: 72.3, ffx: 77.1, lean: -4.6, dx: -22, dy: 62.5, nfy: -14.9, ffy: -2.4, hip: 1.04, nsh: 13.1, nel: 21.6, fsh: 11.3, fel: 8.7, over: 1, fore: 0.75 },
    hello: { prof: 0.11, nfr: 1.6, ffr: -3.1, nwr: 7.1, fwr: -2, nfx: 75.1, ffx: 74.5, lean: -1.6, dx: -24.8, dy: 62.9, nfy: -7.6, ffy: 3.7, hip: 1.05, nsh: -2.4, nel: 48.3, fsh: 19.2, fel: 137.6 },
    read: { prof: -0.21, nfr: -7, ffr: 2.8, nwr: -3.8, fwr: 33.4, nfx: 78.7, ffx: 75, lean: 7.7, dx: -27, dy: 80.4, nfy: -14.6, ffy: -8.3, hip: 1.02, nsh: -22, nel: 90.9, fsh: -19.3, fel: 118.2, over: 1, fore: 0.45 },
    note: { prof: 0.31, nfr: -17.4, ffr: -4.2, nwr: 19.8, fwr: 44, nfx: 83.6, ffx: 84, lean: 11.6, dx: -37.3, dy: 74.5, nfy: -12.9, ffy: -3, hip: 0.99, nsh: -8.3, nel: 61.8, fsh: -32, fel: 91.8, over: 1, fore: 0.45 },
    tea: { prof: 0.07, nfr: -12.2, ffr: -5.5, nwr: 37.2, fwr: 44, nfx: 69.8, ffx: 65.2, lean: 0.4, dx: -23.8, dy: 66.3, nfy: -9.3, ffy: -1.3, hip: 1.04, nsh: -12.4, nel: 97.4, fsh: -34.2, fel: 158.5, over: 1, fore: 0.45 },
    sip: { nfr: -11.4, ffr: -6.6, nwr: -19.7, fwr: 14.5, nfx: 75.1, ffx: 79.4, lean: 6.8, dx: -26.3, dy: 64.3, nfy: -10.1, ffy: 2.7, hip: 1.04, nsh: 5.4, nel: 131.6, fsh: -0.4, fel: 155, over: 2, fore: 0.45 },
    wipe: { prof: -0.13, nfr: -4.9, ffr: -1.6, nwr: 16.3, fwr: 44.9, nfx: -7.8, ffx: -3.5, dx: 10.4, dy: -2.2, ffy: -8.3, hip: 1, nsh: 0.3, nel: -0.3, fsh: 56.1, fel: 74.8 },
    wave: { nfr: -8, ffr: -3.4, nwr: 30.2, fwr: -22.4, nfx: -9.9, ffx: -1.1, lean: -0.1, dx: 7.2, dy: -1.6, nfy: -2.9, ffy: -7.3, hip: 0.93, nsh: 1.9, nel: -5.7, fsh: 27.8, fel: 142.2 },
    joy: { prof: -0.38, nfr: -1.1, ffr: 0.6, nwr: 35.7, fwr: -11.4, nfx: -4.9, ffx: 0.1, lean: -5.1, dx: 8.3, ffy: -4.9, hip: 1, nsh: -132.5, nel: -32.8, fsh: 135, fel: 20.1 },
    lift: { prof: -0.13, nfr: 4.2, ffr: 3, nwr: 12, fwr: 11.1, nfx: -2.8, ffx: -3.4, lean: 1.7, dx: 11.1, dy: -2.1, nfy: 4.7, ffy: -4.9, hip: 1.02, nsh: -15.7, nel: 85.8, fsh: -35.6, fel: 160.1, over: 1, fore: 0.6 },
    dip: { prof: 0.23, nfr: -14.3, ffr: 0.7, nwr: 14.4, fwr: 27.5, nfx: -14.7, ffx: 35.9, lean: 24.1, dx: -2.3, dy: -4.8, nfy: 4.3, ffy: 13.7, hip: 0.96, nsh: -3.9, nel: 29.9, fsh: -35, fel: 55, over: 1, fore: 0.6 } };
  const HELD = { read: ['book', 0], note: ['note', 0], tea: ['cup', 0], sip: ['cup', -24], wipe: ['sponge', 0, 1], lift: ['net', -53], dip: ['net', 26] };   // 손에 든 것: [무엇, 기울기, 먼 쪽 손인지]. 같은 것끼리는 들고 있는 채로 이어진다
  // 몸 그림 b를 보여 줄 때의 자세 p를 뼈대의 자세로 바꾼다
  function posed(b, p, rub) {
    const H = HOLD[b], sat = !STAND.has(b), bend = sat ? ((p.lean ?? SIT.lean) - SIT.lean) * .45 : rub * ({ dip: 7, lift: 4, wipe: 1.2 }[b] || 0), hop = p.hop || 0, sq = p.squat || 0, o = { ...H, head: p.head || 0, gaze: p.gaze || 0, hop, squat: sq, lit: 1, bag: sat ? 0 : 1, bend, lean: (H.lean || 0) + bend, tilt: bend * .55 - (H.lean || 0) * .45, dy: (H.dy || 0) + sq * 30 - hop, nfy: (H.nfy || 0) + hop, ffy: (H.ffy || 0) + hop };
    if (b === 'wave' || b === 'hello') o.fel -= rub * 11.5; if (b === 'joy') { o.fel -= rub * 5.7; o.nel -= rub * 5.7; } if (b === 'wipe') o.fsh -= rub * 9.7; return o;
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
    // ---- 집에서 하는 일. 의자(art/hero/{wc,px}-stool.webp)에 앉아서 하고, 그만두라고 할 때까지 이어진다 (자리는 world.js의 atHome) ----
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
  let V = new Float32Array(1 << 15), I = new Uint16Array(1 << 14), nv, ni;
  function mesh(name, cell, f, light = 1, from = 0) {
    const a = ART[name], nx = Math.max(1, Math.round(a[2] / cell)), ny = Math.max(1, Math.round(a[3] / cell)), b = nv; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = a[2] * i / nx, v = a[3] * j / ny, p = f(a[4] + u, a[5] + v), o = nv++ * 5; V[o] = p[0]; V[o + 1] = p[1]; V[o + 2] = a[0] + u; V[o + 3] = a[1] + v; V[o + 4] = light; }
    for (let j = Math.round(from * ny); j < ny; j++) for (let i = 0; i < nx; i++) { const p = b + j * (nx + 1) + i, q = p + nx + 1; I[ni++] = p; I[ni++] = p + 1; I[ni++] = q; I[ni++] = p + 1; I[ni++] = q + 1; I[ni++] = q; }
  }
  const spin = (x, y, cx, cy, a) => { const c = cos(a), s = sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };
  // 관절에서 꺾지 않고 둥글게 휘는 팔다리. axis는 그림 속 뼈의 자리, ang는 마디마다의 각도(아래가 0, 앞이 +), soft는 휘는 길이
  function limb(axis, ang, soft, at, end) {
    const S = [0]; for (let i = 1; i < axis.length; i++) S.push(S[i - 1] + Math.hypot(axis[i][0] - axis[i - 1][0], axis[i][1] - axis[i - 1][1])); const L = S[S.length - 1], N = 40, P = [[...at]], T = [];
    const th = s => { let a = ang[0]; for (let i = 1; i < ang.length; i++) a += (ang[i] - ang[i - 1]) * ease((s - S[i] + soft[i - 1]) / (2 * soft[i - 1])); return a; };
    for (let i = 0; i <= N; i++) { T.push(th(L * i / N)); if (i) { const m = th(L * (i - .5) / N), p = P[i - 1]; P.push([p[0] + sin(m) * L / N, p[1] + cos(m) * L / N]); } }
    if (end) { const ex = end[0] - P[N][0], ey = end[1] - P[N][1]; P.forEach((p, i) => { p[0] += ex * i / N; p[1] += ey * i / N; }); }
    const f = (x, y) => { let s = 0, off = 0; for (let i = 1; i < axis.length; i++) { const A = axis[i - 1], B = axis[i], l = S[i] - S[i - 1], ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, d = (x - A[0]) * ux + (y - A[1]) * uy; if (d <= l || i === axis.length - 1) { s = S[i - 1] + d; off = (x - A[0]) * uy - (y - A[1]) * ux; break; } }
      const k = clamp(s / L * N, 0, N), i = Math.min(N - 1, k | 0), t = k - i, a = mix(T[i], T[i + 1], t), over = s < 0 ? s : s > L ? s - L : 0; return [mix(P[i][0], P[i + 1][0], t) + cos(a) * off + sin(a) * over, mix(P[i][1], P[i + 1][1], t) - sin(a) * off + cos(a) * over]; };
    f.tip = P[N]; f.ang = T[N]; return f;
  }
  // 두 마디 다리: 발목 자리에서 허벅지와 정강이 각도를 구한다. 무릎은 앞으로만 굽는다
  function reach(hx, hy, ax, ay, a, b) { const dx = ax - hx, dy = ay - hy, d = clamp(Math.hypot(dx, dy), 30, a + b - .5), base = Math.atan2(dx, dy), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), m = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)); return [base + k, base + k - (Math.PI - m), [hx + sin(base) * d, hy + cos(base) * d]]; }

  // body가 있으면 머리만 부품으로 만들고 목 아래는 몸 그림을 놓는다. 그리는 차례는 h.segs = [[시작, 끝, 몸 그림인지]]
  const STAND = new Set(['wipe', 'wave', 'joy', 'lift', 'dip']), FOOT = { tea: 12, note: 5 };   // FOOT: 앉은 그림의 신발이 'sit' 그림과 같은 자리에 오도록 옆으로 옮기는 만큼
  function build(h, q, look, body) {
    nv = ni = 0; const R = body && BODY[h.style][body], sat = !STAND.has(body), foot = GROUND + (sat ? 22 : 6), bx = CX + (sat ? 4 + (FOOT[body] || 0) : body === 'dip' ? 104 : 34), chin = R && [bx, foot + R[6]], bend = q.bend * D;
    const warp = (x, y) => {                                         // x, y는 턱 끝에서, 땅에서
      const hip = sat ? -236 : -262, k = clamp((hip - y) / 170, 0, 1); let X = x, Y = y - q.breath * 2.6 * k; if (sat) Y += 20 * Math.min(1, -y / 184);   // 의자 높이에 맞춰 정강이만 조금 줄인다
      X += q.breath * (x + 30) * .008 * k;
      if (body === 'wipe') { const w = ease((x - 40) / 52) * ease((R[6] + 150 - y) / 40); if (w) { const p = spin(X, Y, 30, R[6] + 42, h.rub * .17 * w); X = p[0]; Y = p[1]; } }
      if (body === 'wave' || body === 'hello') { const e = R[6] + 116, w = ease((e - y) / 70) * ease((x - 58) / 24); if (w) { const p = spin(X, Y, sat ? 96 : 78, e, h.rub * .2 * w); X = p[0]; Y = p[1]; } }
      if (body === 'joy') { const s = x < 0 ? -1 : 1, w = ease((Math.abs(x) - 84) / 60) * ease((R[6] + 70 - y) / 50); if (w) { const p = spin(X, Y, s * 86, R[6] + 50, s * h.rub * .1 * w); X = p[0]; Y = p[1]; } }
      if (!sat) { X *= 1 + q.squat * .03; Y = Y * (1 - q.squat * .07) - q.hop; }
      const p = spin(X, Y, sat ? -62 : -20, hip, bend * ease((hip + 20 - y) / 110)); return [bx + p[0], foot + p[1]]; }; const off = look.off || [], F = h.F, HF = h.HF, s = F < 0 ? -1 : 1, hs = HF < 0 ? -1 : 1, a = 1 - Math.abs(F), ha = 1 - Math.abs(HF), ya = a - q.prof, br = q.breath;
    const out = p => [CX + (p[0] - CX) * s + (R ? 0 : q.dx * s), p[1]], bulge = (x, R) => { const u = clamp((x - CX) / R, -1, 1); return 1 - u * u; }, lean = q.lean * D * (1 - a * .8), waist = [CX, 446];
    // 몸통: 앞으로 숙이고, 숨을 쉬고, 정면으로 돌 때 가운데가 옮겨 온다
    const chest = (x, y) => { const k = clamp((446 - y) / 180, -.1, 1); x -= 21 * ya * bulge(x, 84); y -= br * 3.4 * k; x += br * (x - CX) * .012 * k; const b = lean * ease((470 - y) / 90 * .9); const p = spin(x, y, waist[0], waist[1], b), m = ease((476 - y) / 230); return [p[0] + q.ux * m, p[1] + q.dy + q.uy * m]; };
    { const c = R ? warp(0, R[6]) : chest(290, 246), n = R ? [c[0] - 16, c[1] - 5] : [c[0] + q.dx, c[1]]; if (h.probe) return n; }
    const top = R && warp(0, R[6]), neckAt = R ? [top[0] - 16, top[1] - 5] : chest(290, 246), hr = R ? bend + q.head * D : lean * .45 + (q.head + q.tilt) * D * (1 - ha), hd = hs / s, H = (x, y, z = 1) => { let u = clamp((x - 275) / 84, -1, 1); const g = (y - 185) / 60; x -= z * 30 * (ha - q.gaze * .0) * (1 - u * u); y += q.gaze * 3 * z * (1 - u * u); const p = spin(x, y, 284, 240, hr); let X = p[0] - 284, Y = p[1] - 240; X += 9 * ha; return [neckAt[0] - 6 * (1 - a) + (CX - neckAt[0]) * a + X * hd, neckAt[1] - 6 + Y]; };
    const leaf = (x, y) => { const p = H(x, y + (x - 275) * .24 * ha, .35); return [p[0], p[1] + q.sway * .5]; }, under = (x, y) => { if (!off.includes('hat') && y < 160) { const c = ease((160 - y) / 50); x = 275 + (x - 275) * (1 - .22 * c); y += 20 * c; } return [x, y]; }, lock = (x, y) => { const y0 = y; [x, y] = under(x, y); const p = wig(look) === 'crew' ? H(x, y) : H(x, y, .55), k = clamp((y0 - 175) / 70, 0, 1); return [p[0] - q.sway * k * k * SWAY[wig(look)] * hd, p[1]]; };
    const put = (n, c, f, l) => mesh(n, c, (x, y) => out(f(x, y)), l);
    function head() {
      put(boy(look) && ART.bareB ? 'bareB' : 'bare', 12, (x, y) => H(...under(x, y))); const blink = h.blink, glad = h.glad;
      if (glad > .5) put('glad', 12, H); else if (blink > .75) put('shut', 12, H); else for (const n of h.style === 'px' ? ['eye0', 'eye1'] : boy(look) && ART.b0 ? ['b0', 'b1'] : ['e0', 'e1']) put(n, 10, (x, y) => { const k = 1 - blink * .75; return H(x + q.gaze * 2, 187 + (y - 187) * k); });
      if (glad > .5) put('mouth', 12, H);
      if (wig(look)) put(wig(look), 12, lock); if (!off.includes('hat')) put('hat', 18, leaf);
    }
    // 적는 손: 손목만 따라 휘고 손과 연필은 모양 그대로 줄을 따라 간다(-H 그림. 합치기/몸으로이어지게/pen.py)
    const pen = (x, y) => { const u = h.t * .5 % 1, go = u < .84, a = go ? mix(-5, 5, u / .84) : mix(5, -5, ease((u - .84) / .16)), w = h.pen * ease((x - BODY[h.style].noteH[4]) / 30); return [x + w * (a + (go ? sin(h.t * 19) * .9 : 0)), y + w * (-a * .28 + (go ? sin(h.t * 27) * 1.2 : -2.5 * sin((u - .84) / .16 * Math.PI)))]; };
    if (R) {
      const flat = (x, y) => [neckAt[0] + x - 290, neckAt[1] + y - 246], S = BODY[h.style].size, part = (n, shift) => { const r = BODY[h.style][n], nx = Math.round(r[7] / 12), ny = Math.round(r[8] / 12), b = nv; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, at = [r[4] + r[7] * u, r[5] + r[8] * v], p = out(warp(...shift ? shift(...at) : at)), o = nv++ * 5; V[o] = p[0]; V[o + 1] = p[1]; V[o + 2] = (r[0] + r[2] * u) * TW / S[0]; V[o + 3] = (r[1] + r[3] * v) * TH / S[1]; V[o + 4] = 1; } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = b + j * (nx + 1) + i, q = p + nx + 1; I[ni++] = p; I[ni++] = p + 1; I[ni++] = q; I[ni++] = p + 1; I[ni++] = q + 1; I[ni++] = q; } };
      const bag = !sat && !off.includes('pack'); if (bag) { const w = body === 'dip' ? 24 * D : 0; put('pack', 40, (x, y) => spin(...flat(x - 4, y + 4 + q.sway * .6), neckAt[0], neckAt[1], w + bend)); }
      if (!off.includes('hat')) put('brim', 26, leaf); put('neck', 30, (x, y) => { const k = ease((y - 215) / 45), b = flat(x, y), t = H(x, y, .5); return [mix(t[0], b[0], k), mix(t[1], b[1], k)]; }); const a1 = ni; part(body); if (body === 'note') part('noteH', pen); if (bag) part(body + 'S'); const a2 = ni; head(); const a3 = ni; if (BODY[h.style][body + 'F']) part(body + 'F'); h.segs = [[0, a1, 0], [a1, a2, 1], [a2, a3, 0], [a3, ni, 1]];
      const c = body === 'tea' ? out(warp(31, R[6] + 66)) : null; h.cup = c; return;
    }
    // 다리
    const lap = h.lap && !h.probe; if (!lap) h.segs = [[0, 0, 0]];
    const hy = 468 + q.dy, near = CX + (239 - CX) * q.hip, far = CX + (311 - CX) * q.hip, turnFoot = 1 - .45 * a;
    const leg = (n, ax, hx, fx, fy, fr, base, l) => { const K = [[ax, 468], [ax, 560], [ax, 657]], pitch = fr * D, toe = pitch < 0 ? 1 : 0, px = toe ? 52 : -18, py = 48, c = cos(pitch), sn = sin(pitch); const ankX = hx + fx + px - (px * c + py * sn), ankY = GROUND + base - fy - (py * c - px * sn) - (GROUND - 657 - 48) , r = reach(hx, hy, ankX, ankY, 92, 97);
      const f = limb(K, [r[0], r[1]], [34], [hx, hy], r[2]), A = r[2], shin = r[1]; put(n, 13, (x, y) => { const p = f(x, y), k = ease((y - 640) / 26), m = a ? a * (f(ax, Math.min(y, 657))[0] - hx) : 0; if (!k) return [p[0] - m, p[1]]; const o = spin(A[0] + (x - ax) * turnFoot, A[1] + y - 657, A[0], A[1], -pitch); return [mix(p[0], o[0], k) - m, mix(p[1], o[1], k)]; }, l); };
    // 팔
    const SH = [1042, 286], arm = (sx, sy, a1, a2, a3, fist, l, cut) => { const p = chest(sx, sy), t = -lean, A = [a1 * D - t * .5, (a1 + a2) * D - t * .5]; const f = limb([SH, [1031, 372], [1030, 446]], A, [30], p), w = f.tip, ha2 = A[1] + a3 * D;
      if (fist) mesh('fist', 14, (x, y) => { const z = spin(x, y, 227, 356, -ha2 + 128 * D); return out([w[0] + (z[0] - 227) * 1, w[1] + z[1] - 356 - 2]); }, l); else mesh('hand', 14, (x, y) => { const X = x - 1029, Y = y - 446; return out([w[0] + X * cos(ha2) + Y * sin(ha2), w[1] - X * sin(ha2) + Y * cos(ha2)]); }, l);
      mesh('sleeve', 13, (x, y) => out(f(x, y)), l, cut); return [w[0] + sin(ha2) * 62, w[1] + cos(ha2) * 62]; };
    const grip = q.grip > .5;
    if (!off.includes('pack') && q.bag > .03) put('pack', 40, (x, y) => { const p = chest(mix(262, x + 42 * a, q.bag), mix(300, y, q.bag)); return [p[0], p[1] + q.sway * .6]; });
    if (!off.includes('hat')) put('brim', 26, leaf);
    let f2; const back = cut => { f2 = arm(334, 292, q.fsh, q.fel, q.fwr, grip, mix(.9, 1, q.lit), cut); }; back(); if (lap) { const r = BODY[h.style].tea, S = BODY[h.style].size, b = nv, n = 14; h.segs = [[0, ni, 0]]; for (let j = 0; j <= n; j++) for (let i = 0; i < 2; i++) { const v = .4 + .6 * j / n, Y = r[5] + r[8] * v, o = nv++ * 5, p = out([CX + 4 + FOOT.tea + r[4] + r[7] * i - q.dx, GROUND + 22 + Y + 20 * Math.min(1, -Y / 184)]); V[o] = p[0]; V[o + 1] = p[1]; V[o + 2] = (r[0] + r[2] * i) * TW / S[0]; V[o + 3] = (r[1] + r[3] * v) * TH / S[1]; V[o + 4] = 1; } for (let j = 0; j < n; j++) { const p = b + j * 2; for (const k of [0, 1, 2, 1, 3, 2]) I[ni++] = p + k; } h.segs.push([h.segs[0][1], ni, 1], [ni, 0, 0]); } else leg('legF', 311, far, q.ffx, q.ffy, q.ffr, 0, mix(.88, 1, q.lit)); if (!lap) put('hips', 24, (x, y) => { const p = chest(CX + (x - CX) * mix(1, q.hip, .35), Math.max(y, 446)); return [p[0], p[1] + Math.min(0, y - 446)]; }); if (!lap) leg('legN', 230, near, q.nfx, q.nfy, q.nfr, 5, 1);
    put('neck', 30, (x, y) => { const k = ease((y - 215) / 45), b = chest(x, y), t = H(x, y, .5); return [mix(t[0], b[0], k), mix(t[1], b[1], k)]; });
    const bare = off.includes('pack') || q.bag < .5; put(bare ? 'plain' : 'body', 13, chest);
    if (q.over >= .5 && q.over < 1.5) back(q.fore); head(); if (q.over >= 1.5) back(q.fore);
    const p = arm(212, 288, q.nsh, q.nel, q.nwr, grip, 1); put(bare ? 'cape' : 'cap', 14, chest); if (lap) h.segs[2][1] = ni; h.hand = out(p); h.far = out(f2);
  }

  // 찻잔에서 오르는 김
  function drawSteam(g, h, px) { const [x, y] = h.cup; g.save(); for (let i = 0; i < 2; i++) { const k = (h.t * .45 + i * .5) % 1; g.globalAlpha *= sin(k * Math.PI) * (px ? .85 : .55); g.strokeStyle = '#fffdf4'; g.lineCap = 'round'; g.lineWidth = px ? 5 : 6; g.beginPath(); for (let j = 0; j <= 6; j++) g.lineTo(x - 9 + i * 18 + sin(h.t * 2 + j * .9 + i) * 5, y - 8 - k * 26 - j * 5); g.stroke(); } g.restore(); }
  // 졸 때 머리 위로 떠오르는 z
  function drawZ(g, h, px) {
    const s = h.F < 0 ? -1 : 1; g.save(); g.lineJoin = g.lineCap = px ? 'butt' : 'round'; for (let i = 0; i < 3; i++) { const k = (h.t * .28 + i / 3) % 1, r = 8 + k * 13, x = CX + s * (78 + k * 46 + sin(k * 7 + i) * 7), y = 205 - k * 120; g.globalAlpha = px ? (k < .88 ? 1 : 0) : sin(k * Math.PI) ** .7; for (const [c, w] of [['rgba(60,44,40,.9)', px ? 13 : 10], ['#fff6da', px ? 5 : 4.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x - r, y + r); g.lineTo(x + r, y + r); g.stroke(); } } g.restore();
  }

  // ---------- 한 사람 ----------
  let tmp = null; const grips = {};
  function create(o = {}) {
    const h = { style: o.style || 'wc', look: o.look || {}, F: o.face || 1, HF: o.face || 1, want: o.face || 1, ph: 0, t: Math.random() * 9, blink: 0, glad: 0, bt: 1.5, gt: 4, gl: 0, act: null, still: !!o.still };
    let act = null, at = 0, done = null, tag = 'idle', last = null, off = null, ot = 0, q = { ...REST }, sp = 0, crumbs = []; const N = n => act && act.n === n;
    h.act = (n, fn) => { const A = n && ACTS[n]; done = fn || null; act = A ? { n, ...A } : null; at = 0; return h; }; h.doing = () => act && act.n; h.length = n => ACTS[n].len;
    const neck = (q, body) => { h.probe = 1; const n = build(h, q, h.look, body); h.probe = 0; return n; };
    h.fit = (q, b) => { const n = neck(q, b), m = neck(q); q.ux = n[0] - m[0]; q.uy = n[1] - m[1]; return q; };
    h.update = (dt, m = {}) => {
      dt = Math.min(dt, .1); h.t += dt; const v = m.speed || 0; if (m.face) h.want = m.face > 0 ? 1 : -1; if (v > .05 && act) act = null;
      // 고개가 먼저, 몸이 뒤따라 돈다
      const turn = (x, r) => x + clamp(h.want - x, -r * dt, r * dt); if (h.HF !== h.want) h.gl = 0; const quick = act && act.fast ? 2 : 1; h.HF = turn(h.HF, 9.5 * quick); if (Math.abs(h.HF - h.F) > .5 || h.HF === h.want) h.F = turn(h.F, 8.5 * quick);
      sp += (v - sp) * Math.min(1, dt * 12); let to, now;
      if (v > .05) { const g = gait(h.ph, v, h.F < 0), foot = Math.floor(h.ph / Math.PI); h.ph += v * dt / g.C * TAU; if (Math.floor(h.ph / Math.PI) !== foot && !h.still) Sound.step(); to = gait(h.ph, v, h.F < 0).q; now = 'go' + (h.F < 0); }
      else {
        h.ph = 0; const b = h.t * 1.75; to = { ...REST, breath: sin(b), nsh: -4 + sin(b - .5) * 1.3, fsh: 6 - sin(b - .5) * 1.3, dy: (1 - sin(b)) * .7, head: sin(h.t * .6) * 1.1, dx: sin(h.t * .37) * 2.5, sway: sin(h.t * 1.1) * 1.2 }; now = 'idle';
        if (act && act.sit && h.F !== h.want) now = 'turn'; else if (act) { at += dt; if (act.len && at >= act.len) { act = null; const f = done; done = null; if (f) f(); } else { Object.assign(to, act.at(at)); now = act.n; to.breath = sin(b); } }
        const mv = Math.abs(h.F - h.want); if (mv > .02 && (!act || now === 'turn')) { const k = sin(clamp(1 - mv / 2, 0, 1) * Math.PI); to.nfy = 22 * k; to.dy += 7 * k; }        // 돌아설 때 발을 살짝 뗀다
      }
      // 동작이 바뀌면 지금 자세와의 차이를 빠르게 줄여 끊기지 않게 한다
      const b = act && act.body && now !== 'turn' && now !== 'idle' ? typeof act.body === 'function' ? act.body(at) : act.body : null; h.rub = act && act.rub ? act.rub(at) : 0; h.pen = act && act.pen ? act.pen(at) : 0;
      if (b) { to = { ...REST, breath: to.breath, sway: to.sway, ...posed(b, to, h.rub) }; h.fit(to, b); now += b; }
      if (now !== tag) { const sat = p => p && !STAND.has(p); h.len = sat(b) || sat(h.goal) ? .46 : now.startsWith('go') ? .18 : .26; off = {}; for (const k of KEYS) off[k] = q[k] - to[k]; ot = 0; tag = now; h.from = h.goal || null; h.held = h.now || (h.kk > .5 ? h.goal : h.kk ? h.held : null); h.goal = b; }
      h.kk = 1; if (off) { ot += dt; h.kk = ease(ot / h.len); if (h.kk >= 1) off = null; else for (const n of KEYS) to[n] += off[n] * (1 - h.kk); }
      for (const n of KEYS) if (to[n] === undefined || Number.isNaN(to[n])) to[n] = REST[n]; q = to;
      h.bt -= dt; if (h.bt < 0) h.bt = Math.random() < .18 ? .28 : 2 + Math.random() * 3.4; h.blink = h.bt < .15 ? sin(h.bt / .15 * Math.PI) : 0; h.glad = act && act.glad && at > .12 && at < act.len - .15 ? 1 : 0;
      h.z = act && act.z && at > 1.5;
      // 몸 그림은 뼈대가 그 모양에 다 온 뒤에 갈아 끼운다. 겹쳐서 흐려지게 하지 않는다
      h.now = b && !off && h.F === h.want ? b : null; if (act && act.lids && !(act.look && act.look(at))) h.blink = Math.max(h.blink, act.lids); if (act && act.sip && at > .6 && act.sip(at)) h.blink = 1;
      // 가만히 있으면 가끔 이쪽을 돌아본다
      if (!act && v < .05 && h.F === h.want) { h.gt -= dt; if (h.gt < 0) { h.gl = h.gl ? 0 : .34; h.gt = h.gl ? 1.3 + Math.random() : 3.5 + Math.random() * 5; } } else h.gl = 0; h.look1 = (h.look1 || 0) + (h.gl - (h.look1 || 0)) * Math.min(1, dt * 7);
      if (act && act.crumb && act.crumb(at) && h.far) for (let n = dt * 34 + Math.random(); n >= 1; n--) crumbs.push({ x: h.far[0] + (Math.random() - .5) * 12, y: h.far[1] + 4, vx: (Math.random() - .3) * 50 * Math.sign(h.F || 1), vy: 20 + Math.random() * 40, a: 1, r: 3 + Math.random() * 2.4 });
      for (const c of crumbs) { c.vy += 700 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a -= dt * 1.9; } crumbs = crumbs.filter(c => c.a > 0); return h;
    };
    h.draw = (g, x, y, tall) => {
      if (!setup()) return false; const tex = sheet(h.style, h.look); if (!tex) return false; const px = h.style === 'px', m = g.getTransform(), k = Math.hypot(m.a, m.b) || 1, u = tall / TALL;
      // 픽셀은 원래 그림의 점 크기로 작게 그린 뒤 키운다
      const res = px ? 1 / PIX : clamp(u * k, .1, 1.5), W = Math.ceil(VIEW.w * res), H = Math.ceil(VIEW.h * res); if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
      const own2 = h.goal || h.held ? sheet(h.style, h.look, 1) : null, HF = h.HF;
      const make = body => { if (h.HF === h.want && !body) h.HF = h.want * (1 - h.look1); build(h, q, h.look, body); h.HF = HF; gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, nv * 5), gl.STREAM_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.subarray(0, ni), gl.STREAM_DRAW); };
      gl.viewport(0, cv.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform4f(uni.v, VIEW.x, VIEW.y, W / res, H / res); gl.uniform1f(uni.px, px ? 1 : 0);
      const pass = (a, b) => { gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_SHORT, a * 2); };
      // 뜰채가 있으면 몸, 뜰채, 앞쪽 손 순서로 나눠 그린다
      let c = g, bx = x - CX * u, by = y - GROUND * u, s = u; if (px) { tmp ||= document.createElement('canvas'); if (tmp.width !== W || tmp.height !== H) { tmp.width = W; tmp.height = H; } c = tmp.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; s = res; bx = -VIEW.x * res; by = -VIEW.y * res; } else { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
      const blit = () => px ? c.drawImage(cv, 0, 0, W, H, 0, 0, W, H) : c.drawImage(cv, 0, 0, W, H, bx + VIEW.x * s, by + VIEW.y * s, W / res * s, H / res * s), own = f => { c.save(); c.translate(bx, by); c.scale(s, s); f(); c.restore(); };
      // 자세가 바뀌는 동안 손에 든 것: 손을 따라 움직이고, 꺼낼 때 커지고 넣을 때 작아진다
      const held = () => {
        const A = HELD[h.held], B = HELD[h.goal], k = h.kk, one = A && B && A[0] === B[0], b = one ? k < .5 ? h.held : h.goal : k < .5 ? h.held : h.goal, P = HELD[b]; if (!P) return; const size = one ? 1 : ease(Math.abs(k - .5) * 2.6 - .1); if (size < .05) return;
        const tilt = one ? mix(A[1], B[1], k) - P[1] : (b === h.goal ? 1 - k : k) * -30, key = h.style + b, at = P[2] ? h.far : h.hand, F = h.F; if (!grips[key]) { const [a, c, f] = [h.hand, h.far, h.F]; h.F = 1; build(h, h.fit({ ...REST, ...posed(b, {}, 0) }, b), h.look); grips[key] = P[2] ? h.far : h.hand; h.hand = a; h.far = c; h.F = f; }
        const g0 = grips[key], s = F < 0 ? -1 : 1, t = tilt * D, S = BODY[h.style].size, sat = !STAND.has(b), ox = CX + (sat ? 4 + (FOOT[b] || 0) : b === 'dip' ? 104 : 34), oy = GROUND + (sat ? 22 : 6); nv = ni = 0;
        for (const R of [BODY[h.style][b], BODY[h.style][b + 'H']]) { if (!R) continue; const p = nv; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = ox + R[4] + R[7] * u - g0[0], y = oy + R[5] + R[8] * v - g0[1], o = nv++ * 5; V[o] = at[0] + s * size * (x * cos(t) - y * sin(t)); V[o + 1] = at[1] + size * (x * sin(t) + y * cos(t)); V[o + 2] = (R[0] + R[2] * u) * TW / S[0]; V[o + 3] = (R[1] + R[3] * v) * TH / S[1]; V[o + 4] = 1; } for (const i of [0, 1, 2, 1, 3, 2]) I[ni++] = p + i; }
        gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, nv * 5), gl.STREAM_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.subarray(0, ni), gl.STREAM_DRAW); zones(h.style); gl.bindTexture(gl.TEXTURE_2D, own2); gl.uniform1f(uni.keep, 1); gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0); gl.uniform1f(uni.keep, 0); gl.bindTexture(gl.TEXTURE_2D, tex);
      };
      if (own2 && h.now) { make(h.now); gl.clear(gl.COLOR_BUFFER_BIT); for (const [i, j, b] of h.segs) if (j > i) { gl.bindTexture(gl.TEXTURE_2D, b ? own2 : tex); gl.drawElements(gl.TRIANGLES, j - i, gl.UNSIGNED_SHORT, i * 2); } gl.bindTexture(gl.TEXTURE_2D, tex); blit(); if (h.cup) own(() => drawSteam(c, h, px)); h.cup = null; }
      else { h.lap = !!(own2 && h.goal && h.held && !STAND.has(h.goal) && !STAND.has(h.held) && h.F === h.want); make(); if (h.lap) { zones(h.style); gl.clear(gl.COLOR_BUFFER_BIT); for (const [i, j, b] of h.segs) { gl.bindTexture(gl.TEXTURE_2D, b ? own2 : tex); gl.uniform1f(uni.keep, b ? 2 : 0); gl.drawElements(gl.TRIANGLES, j - i, gl.UNSIGNED_SHORT, i * 2); } gl.uniform1f(uni.keep, 0); } else pass(0, ni); h.lap = false; if (own2) held(); blit(); }
      if (h.z) own(() => drawZ(c, h, px));
      if (crumbs.length) own(() => { for (const p of crumbs) { c.globalAlpha = px ? 1 : Math.min(1, p.a * 2); c.fillStyle = '#a5552f'; const r = px ? PIX / 2 : p.r; px ? c.fillRect(Math.round(p.x / PIX) * PIX, Math.round(p.y / PIX) * PIX, PIX, PIX) : (c.beginPath(), c.arc(p.x, p.y, r, 0, TAU), c.fill()); } });
      if (px) { g.save(); const near = u * k * PIX; g.imageSmoothingEnabled = near < 1.9; g.imageSmoothingQuality = 'high'; g.drawImage(tmp, x + (VIEW.x - CX) * u, y + (VIEW.y - GROUND) * u, W / res * u, H / res * u); } g.restore(); return true;
    };
    return h;
  }
  const PIX = 4;

  // 창 안에 넣는 작은 화면. act를 바꾸려면 돌려받은 캔버스의 hero.act(...)
  function view({ w = 120, h = 140, act, face = 1, style, look, tall } = {}) {
    const d = Math.min(3, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = w * d; c.height = h * d; c.style.cssText = `width:${w}px;height:${h}px;display:block`; const g = c.getContext('2d'), p = c.hero = create({ style, look, face }); if (act) p.act(act); let last = 0, was = false;
    const go = ms => { if (!c.isConnected) { if (was) return; } else was = true; const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; if (was) { p.update(dt, {}); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); p.draw(g, w / 2, h - 4, tall || h * .82); } requestAnimationFrame(go); }; requestAnimationFrame(go); return c;
  }
  // 고르는 단추에 넣는 얼굴: 그림 부품을 그대로 겹친다(색은 원래 색)
  function face(cut, who, size = 56, style = 'wc') {
    const c = document.createElement('canvas'), d = Math.min(3, window.devicePixelRatio || 1); c.width = c.height = size * d; c.style.cssText = `width:${size}px;height:${size}px;display:block`; const B = boy({ who }) && ART.bareB, n = wig({ cut, who });
    load(style).then(im => { const g = c.getContext('2d'), k = c.width / 212; g.imageSmoothingEnabled = style !== 'px'; g.imageSmoothingQuality = 'high'; for (const p of [B ? 'bareB' : 'bare', ...(style === 'px' ? ['eye0', 'eye1'] : B ? ['b0', 'b1'] : ['e0', 'e1']), n]) if (p) { const a = ART[p]; g.drawImage(im, a[0], a[1], a[2], a[3], (a[4] - 168) * k, (a[5] - 84) * k, a[2] * k, a[3] * k); } }, () => {}); return c;
  }
  return { load, create, view, face, ACTS: Object.keys(ACTS), COLORS: Object.keys(BASE), get ok() { return !dead; } };
})();
