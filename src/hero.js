// 내 캐릭터(주인공). 부품 그림(art/hero)을 뼈대에 붙여 휘어 가며 움직인다.
//   Hero.load(style)                          그림을 미리 읽는다
//   const h = Hero.create({ style, look })    한 사람
//   h.act('peek')  h.act(null)                동작 시작, 멈춤. 한 번짜리 동작은 스스로 끝난다
//   집에서 하는 일: sit, hello, watch, read, note, tea, doze(의자에 앉아서), wipe(서서 어항 닦기)
//   h.update(dt, { speed, face })             speed는 키의 몇 배를 1초에 가는지, face는 1(오른쪽) 또는 -1
//   h.draw(ctx, x, y, 키)                     원점은 발밑. 못 그리면 false (그때는 예전 그림을 쓴다)
//   Hero.view({ w, h, act })                  혼자 움직이는 작은 캔버스
// look = { cut: 'bob'|'long'|'short'|'tail', hat, hair, skin, ribbon, vest, shirt, scarf, pants, boots, pack: '#색', off: ['hat','pack'] }  나중에 꾸미기 화면이 이 값만 바꾸면 된다
const Hero = (() => {
  // 부품: [그림에서 x, y, 너비, 높이, 몸에서의 x, y]. art/hero/parts.py가 만든 표
  const ART = { hat: [0, 505, 262, 133, 146, 71],
    brim: [0, 640, 262, 95, 146, 122],
    face: [264, 505, 98, 124, 244, 127],
    hair: [243, 279, 172, 159, 193, 87],
    lock: [364, 505, 94, 122, 136, 141],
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
  const TW = 640, TH = 752, TALL = 632, GROUND = 706, CX = 275, D = Math.PI / 180, TAU = Math.PI * 2;
  const sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const VIEW = { x: -90, y: -70, w: 800, h: 800 };                  // 그리는 창(그림 단위). 뜰채와 뛰는 높이까지 들어간다

  // ---------- 색 바꾸기: 부품과 원래 색으로 자리를 알아낸다 ----------
  const BASE = { hat: [226, 192, 124], ribbon: [214, 108, 88], hair: [104, 70, 48], skin: [250, 208, 172], scarf: [214, 100, 82], vest: [128, 150, 112], shirt: [236, 224, 196], pants: [122, 86, 62], boots: [158, 108, 66], pack: [150, 112, 68] };
  function zone(n, r, g, b, y, x) {
    const red = r - g > r * .315 && g - b < 48 && r > 60, skin = r > 185 && r - b > 45 && r - b < 125;
    if (n === 'brim') return 'hat'; if (n === 'hat') return r - g > r * .25 && g - b < 52 ? 'ribbon' : 'hat'; if (n === 'lock') return red && r - g > r * .44 ? 'scarf' : 'hair'; if (n === 'hair') return r > 165 && r - b > 45 && r - b < 125 && g > 112 && y > 172 && x > 215 && x < 265 ? 'skin' : 'hair'; if (n === 'face' || n === 'neck' || n === 'hand' || n === 'fist') return 'skin';
    if (n === 'body' || n === 'plain' || n === 'cap' || n === 'cape') return red && y < 350 ? 'scarf' : y < 272 && r > 105 && r - g > 14 && r - b > 34 && g - b < 44 && !(r > 222 && r - b < 58) ? 'skin' : g >= r - 8 ? 'vest' : y > 402 && r < 190 ? 'pants' : r > 190 ? (r - b > 70 && y < 290 ? 'skin' : 'shirt') : null;
    if (n === 'sleeve') return 'shirt'; if (n === 'hips') return 'pants'; if (n === 'legF' || n === 'legN') return y > 622 ? 'boots' : 'pants'; if (n === 'pack') return 'pack'; if (n === 'eye0' || n === 'eye1') return r > 150 && r - b > 40 ? 'skin' : null; return null;
  }
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  function dye(im, look) {
    const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    if (!Object.keys(BASE).some(k => look[k])) return c;
    const deep = look.skin && rgb(look.skin).reduce((x, v) => x + v) < 330, FACE = ['face', 'eye0', 'eye1', 'shut', 'glad', 'mouth'];   // 짙은 피부에서는 눈, 코, 입의 선을 더 또렷하게
    for (const [n, a] of Object.entries(ART)) { const d = g.getImageData(a[0], a[1], a[2], a[3]), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const z = zone(n, p[i], p[i + 1], p[i + 2], a[5] + (i / 4 / a[2] | 0), a[4] + i / 4 % a[2]); if (deep && FACE.includes(n)) { const m = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11); if (m < 128) { const k = n === 'mouth' && p[i] > p[i + 1] * 1.7 ? 1.12 : .3; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; if (k < 1) continue; } else if (z !== 'skin' && Math.min(p[i], p[i + 1], p[i + 2]) > 165) { p[i] = p[i + 1] = 255; p[i + 2] = 250; } } if (!z || !look[z]) continue; const t = rgb(look[z]), b = BASE[z], lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / lum(b);
      // 밝기는 원래 그림대로 두고 색만 옮긴다. 밝은 곳은 흰색 쪽으로, 잉크 선은 어둡게 남는다
      for (let k = 0; k < 3; k++) { const v = l < 1 ? t[k] * l : t[k] + (255 - t[k]) * Math.min(.6, (l - 1) * .55), o = Math.min(255, p[i + k] * t[k] / b[k]); p[i + k] = v * .75 + Math.min(o, 255) * .25; } } g.putImageData(d, a[0], a[1]); }
    return c;
  }

  // ---------- 그림 읽기와 WebGL ----------
  const pics = {}, sheets = new Map(); let gl = null, cv, prog, vb, ib, uni, dead = false;
  function load(style) { return (pics[style] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { pics[style].im = im; ok(im); }; im.onerror = () => { delete pics[style]; no(); }; im.src = `art/hero/${style}-parts.webp`; })); }
  function setup() {
    if (gl || dead) return !!gl; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }); if (!gl) { dead = true; return false; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; sheets.clear(); }); 
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, `#version 300 es
in vec4 p; in float l; uniform vec4 v; out vec2 uv; out float sh; void main(){ uv = p.zw / vec2(${TW}., ${TH}.); sh = l; vec2 q = (p.xy - v.xy) / v.zw * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0, 1); }`));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float; in vec2 uv; in float sh; uniform sampler2D t; uniform float px; out vec4 o; void main(){ vec4 c = texture(t, uv); if (px > .5) { if (c.a < .5) discard; c = vec4(c.rgb / c.a, 1.); } o = vec4(c.rgb * sh, c.a); }`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; dead = true; return false; }
    gl.useProgram(prog); vb = gl.createBuffer(); ib = gl.createBuffer(); uni = { v: gl.getUniformLocation(prog, 'v'), px: gl.getUniformLocation(prog, 'px') }; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    const p = gl.getAttribLocation(prog, 'p'), l = gl.getAttribLocation(prog, 'l'); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(l, 1, gl.FLOAT, false, 20, 16); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  }
  function sheet(style, look) {
    const k = style + JSON.stringify(look); if (sheets.has(k)) return sheets.get(k); const im = pics[style] && pics[style].im; if (!im) { load(style).catch(() => {}); return null; }
    if (sheets.size > 5) { const [o, t] = sheets.entries().next().value; gl.deleteTexture(t); sheets.delete(o); }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dye(im, look)); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, style === 'px' ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, style === 'px' ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); sheets.set(k, t); return t;
  }

  // ---------- 자세 ----------
  // sh 어깨, el 팔꿈치, wr 손목: 앞으로 드는 쪽이 +. foot = [몸 가운데에서 앞으로, 땅에서 위로, 발끝 들기]
  const REST = { dy: 0, dx: 0, lean: 0, breath: 0, head: 0, nod: 0, nsh: -4, nel: 10, nwr: 0, fsh: 6, fel: 12, fwr: 0, nfx: 0, nfy: 0, nfr: 0, ffx: 0, ffy: 0, ffr: 0, hip: 1, prof: 0, sway: 0, gaze: 0, tool: 0, grip: 0 };
  const KEYS = Object.keys(REST);
  // 시간표 [[초, {자세}]...]를 부드럽게 잇는다
  function track(list, t) { let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)], k = b === a ? 1 : ease((t - a[0]) / (b[0] - a[0])), o = {}; for (const n of new Set([...Object.keys(a[1]), ...Object.keys(b[1])])) o[n] = mix(a[1][n] ?? REST[n], b[1][n] ?? REST[n], k); return o; }
  const SIT = { dy: 84, nfx: 76, ffx: 92, hip: .7, nsh: 16, nel: 30, fsh: 8, fel: 16, fwr: 26, lean: 2 };      // 의자에 앉은 자세
  const LOW = { dy: 62, lean: 30, head: -4, nfx: -8, ffx: 14 };
  const ACTS = {
    // 어항이나 진열대를 들여다본다. 그만두라고 할 때까지 이어진다
    peek: { loop: true, at: t => { const s = sin(t * .9), k = ease((sin(t * .55) + .55) * 2.2); return { lean: 25 + s * 2, dy: 20, dx: 8 + s * 4, head: -3 + s * 5 + k * 5, nsh: 6 + s * 2, nel: 16, nwr: -14, fsh: 8 - s, fel: 20, fwr: -14, nfx: -14, ffx: 10, gaze: 1 }; } },
    // 먹이를 집어 솔솔 뿌린다
    feed: { len: 2.6, at: t => { const on = ease(t / .45) * ease((2.6 - t) / .5), q = track([[0, {}], [.4, { fsh: 34, fel: 88, lean: 3 }], [.8, { fsh: 66, fel: 26, lean: 9, dy: 5 }], [2.05, { fsh: 66, fel: 26, lean: 9, dy: 5 }], [2.6, {}]], t), k = t > .8 && t < 2.05 ? 1 : 0; q.fwr = -(q.fsh + q.fel) * .7 * on + k * sin(t * 24) * 10; q.fel += k * sin(t * 12) * 4; q.gaze = on; q.head = 5 * on; return q; }, crumb: t => t > .85 && t < 2.05 },
    // 뜰채: 뒤로 뺐다가 물을 훑어 들어 올린다
    scoop: { len: 1.9, tool: true, at: t => track([[0, { nsh: 38, nel: 50, fsh: 30, fel: 50, tool: 20 }], [.4, { nsh: -30, nel: 40, fsh: 2, fel: 40, lean: -5, dy: 10, nfx: -20, ffx: 16, tool: -18, head: 4 }], [.72, { nsh: 34, nel: 6, fsh: 40, fel: 10, lean: 27, dy: 46, nfx: -26, ffx: 34, tool: 16, head: -5, gaze: 1 }], [.95, { nsh: 62, nel: 4, fsh: 60, fel: 10, lean: 25, dy: 42, nfx: -26, ffx: 34, tool: 26, head: -3, gaze: 1 }], [1.35, { nsh: 74, nel: 30, fsh: 58, fel: 38, lean: 2, dy: 6, nfx: -14, ffx: 16, tool: 28, head: 3 }], [1.9, { nsh: 66, nel: 34, fsh: 52, fel: 40, tool: 26, head: 2 }]], t) },
    // 두 팔을 들고 폴짝폴짝
    joy: { len: 1.75, glad: true, at: t => { const h = q => q < 0 || q > .42 ? 0 : 4 * (q / .42) * (1 - q / .42), up = Math.max(h(t - .26), h(t - .92)), squat = Math.max(...[.17, .77, 1.42].map(c => Math.max(0, 1 - Math.abs(t - c) / .13))), arm = ease(t / .3) * ease((1.75 - t) / .32), w = sin(t * 15) * 7 * arm;
      return { dy: squat * 34 - up * 74, nsh: mix(-4, -148, arm) + w, nel: mix(10, -16, arm), fsh: mix(6, 148, arm) - w, fel: mix(12, 16, arm), nfy: up * 74, ffy: up * 74, nfr: -up * 26, ffr: -up * 26, nfx: -up * 12, ffx: up * 6, head: up * 5 - squat * 3, lean: squat * 6 }; } },
    // 허리를 굽혀 줍고, 손에 든 것을 본다
    pick: { len: 2.1, at: t => track([[0, {}], [.5, { ...LOW, nsh: 14, nel: 2, fsh: -14, fel: 20, gaze: 1 }], [.75, { ...LOW, dy: 66, nsh: 20, nel: 4, fsh: -14, fel: 20, gaze: 1 }], [1.2, { nsh: 40, nel: 88, head: 6, lean: 2, gaze: 1 }], [1.75, { nsh: 42, nel: 90, head: 7, gaze: 1 }], [2.1, {}]], t) },
    // 손 흔들어 인사
    wave: { len: 1.5, at: t => { const k = ease(t / .28) * ease((1.5 - t) / .3); return { fsh: mix(6, 132, k), fel: mix(12, 26 + sin(t * 15) * 22, k), fwr: sin(t * 15 - .7) * 14 * k, head: 4 * k, lean: 2 * k }; } },
    // ---- 집에서 하는 일. 의자(art/hero/{wc,px}-stool.webp)에 앉아서 하고, 그만두라고 할 때까지 이어진다 (자리는 world.js의 atHome) ----
    sit: { loop: true, sit: true, at: t => ({ ...SIT, head: sin(t * .5) * 2, ffr: Math.max(0, sin(t * 3.1)) * 9 * ease(sin(t * .4) * 3) }) },
    hello: { len: 1.7, sit: true, at: t => { const k = ease(t / .3) * ease((1.7 - t) / .35); return { ...SIT, fsh: mix(SIT.fsh, 126, k), fel: mix(SIT.fel, 26 + sin(t * 15) * 22, k), fwr: sin(t * 15 - .7) * 14 * k, head: 4 * k }; } },
    // 어항 쪽으로 몸을 기울여 베타를 눈으로 따라간다. 가끔 손을 들어 가리킨다
    watch: { loop: true, sit: true, at: t => { const s = sin(t * .7), k = ease(sin(t * .42 - 1) * 5 - 3.6); return { ...SIT, lean: 13 + s * 1.5, head: -13 + sin(t * .55) * 4, nsh: 20, nel: 20, fsh: mix(8, 76, k), fel: mix(14, 14, k) + sin(t * 5) * 3 * k, fwr: mix(30, -8, k), gaze: .6 }; } },
    // 책 읽기. 여섯 숨에 한 번쯤 책장을 넘긴다
    read: { loop: true, sit: true, prop: 'book', lids: .42, page: t => (t % 7.5 - 6) / .7, at: t => { const u = t % 7.5, k = ease((u - 5.7) / .4) * ease((7.1 - u) / .4); return { ...SIT, lean: 3, head: 9 + sin(t * .8) * 1.4, nsh: 18 + k * 10, nel: 66 + k * 14 + sin(t * .9), fsh: 20, fel: 64 + sin(t * .9), gaze: 1, grip: 1 }; } },
    // 수첩에 적기. 적다가 어항을 한 번씩 올려다본다
    note: { loop: true, sit: true, prop: 'note', lids: .38, look: t => t % 6.4 > 4.6, at: t => { const u = t % 6.4, up = ease((u - 4.4) / .4) * ease((6.4 - u) / .4), w = 1 - up; return { ...SIT, lean: 7 - up * 4, head: mix(12, -9, up), nsh: 16 + sin(t * 2.3) * 3 * w, nel: 54 + sin(t * 13) * 3 * w, fsh: 14, fel: 62, gaze: 1 - up * .4, grip: 1 }; } },
    // 차 마시기
    tea: { loop: true, sit: true, prop: 'cup', at: t => { const u = t % 7, k = ease((u - 2.6) / .8) * ease((6.2 - u) / .8); return { ...SIT, nsh: mix(20, 44, k), nel: mix(62, 104, k), fsh: 8, fel: 16, fwr: 20, head: mix(1, 7, k), lean: 2 - k * 3, grip: 1 }; }, sip: t => { const u = t % 7; return u > 3.4 && u < 5.4; } },
    // 꾸벅꾸벅 졸기
    doze: { loop: true, sit: true, z: true, sip: t => t % 8 < 7.3, at: t => { const u = t % 8, d = ease(u / 6.6) * (1 - ease((u - 7.1) / .35)); return { ...SIT, lean: 3 + d * 11, head: 5 + d * 17 + sin(t * 1.7) * 1.2, nsh: 14 - d * 4, nel: 34, fsh: 8 - d * 4, fel: 14, fwr: 30, gaze: 1 }; } },
    // 어항 유리 닦기(서서)
    wipe: { loop: true, prop: 'cloth', at: t => { const a = t * 3.4, r = t % 6.5 > 5 ? 0 : 1; return { lean: 8 + sin(a) * 2 * r, dy: 5, nfx: -16, ffx: 16, nsh: 66 + sin(a) * 15 * r, nel: 26 + cos(a) * 13 * r, nwr: 4, fsh: 6, fel: 22, head: -4 + sin(a) * 2 * r, gaze: .4, grip: 1 }; } },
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
  function mesh(name, cell, f, light = 1) {
    const a = ART[name], nx = Math.max(1, Math.round(a[2] / cell)), ny = Math.max(1, Math.round(a[3] / cell)), b = nv; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = a[2] * i / nx, v = a[3] * j / ny, p = f(a[4] + u, a[5] + v), o = nv++ * 5; V[o] = p[0]; V[o + 1] = p[1]; V[o + 2] = a[0] + u; V[o + 3] = a[1] + v; V[o + 4] = light; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = b + j * (nx + 1) + i, q = p + nx + 1; I[ni++] = p; I[ni++] = p + 1; I[ni++] = q; I[ni++] = p + 1; I[ni++] = q + 1; I[ni++] = q; }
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

  function build(h, q, look) {
    nv = ni = 0; const off = look.off || [], F = h.F, HF = h.HF, s = F < 0 ? -1 : 1, hs = HF < 0 ? -1 : 1, a = 1 - Math.abs(F), ha = 1 - Math.abs(HF), ya = a - q.prof, br = q.breath;
    const out = p => [CX + (p[0] - CX) * s + q.dx * s, p[1]], bulge = (x, R) => { const u = clamp((x - CX) / R, -1, 1); return 1 - u * u; }, lean = q.lean * D * (1 - a * .8), waist = [CX, 446];
    // 몸통: 앞으로 숙이고, 숨을 쉬고, 정면으로 돌 때 가운데가 옮겨 온다
    const chest = (x, y) => { const k = clamp((446 - y) / 180, -.1, 1); x -= 21 * ya * bulge(x, 84); y -= br * 3.4 * k; x += br * (x - CX) * .012 * k; const b = lean * ease((470 - y) / 90 * .9); const p = spin(x, y, waist[0], waist[1], b); return [p[0], p[1] + q.dy]; };
    const neckAt = chest(290, 246), hr = lean * .45 + q.head * D * (1 - ha), hd = hs / s, H = (x, y, z = 1) => { let u = clamp((x - 275) / 84, -1, 1); const g = (y - 185) / 60; x -= z * 30 * (ha - q.gaze * .0) * (1 - u * u); y += q.gaze * 3 * z * (1 - u * u); const p = spin(x, y, 284, 240, hr); let X = p[0] - 284, Y = p[1] - 240; X -= 9 * ha; return [neckAt[0] - 6 * a + X * hd, neckAt[1] - 6 + Y]; };
    const leaf = (x, y) => { const p = H(x, y + (x - 275) * .24 * ha, .35); return [p[0], p[1] + q.sway * .5]; }, lock = (x, y) => { if (!off.includes('hat') && y < 160) { const c = ease((160 - y) / 50); x = 275 + (x - 275) * (1 - .2 * c); y += 14 * c; } const cut = look.cut, y0 = y; if (cut === 'long' && y > 200) { const d = y - 200; y = 200 + d * 2.5; x += (x < 275 ? -1 : 1) * Math.min(d, 16) * .3; } if (cut === 'short' || cut === 'tail') { if (y > 205) y = 205 + (y - 205) * .32; if (y > 196) x += (275 - x) * .07 * ease((y - 196) / 14); } const p = H(x, y, .55), k = clamp((y0 - 175) / 70, 0, 1); return [p[0] - q.sway * k * k * (cut === 'long' ? 3 : 1.6) * hd, p[1]]; };
    const tail = (x, y) => { const v = clamp((y - 165) / 90, 0, 1), p = H(x + ha * 40, y, .3); return [p[0] - q.sway * v * v * 5 * hd, p[1] + Math.abs(q.sway) * v * .6]; };   // 묶은 머리는 걸을 때 끝이 흔들린다
    const put = (n, c, f, l) => mesh(n, c, (x, y) => out(f(x, y)), l);
    // 다리
    const hy = 468 + q.dy, near = CX + (239 - CX) * q.hip, far = CX + (311 - CX) * q.hip, turnFoot = 1 - .45 * a;
    const leg = (n, ax, hx, fx, fy, fr, base, l) => { const K = [[ax, 468], [ax, 560], [ax, 657]], pitch = fr * D, toe = pitch < 0 ? 1 : 0, px = toe ? 52 : -18, py = 48, c = cos(pitch), sn = sin(pitch); const ankX = hx + fx + px - (px * c + py * sn), ankY = GROUND + base - fy - (py * c - px * sn) - (GROUND - 657 - 48) , r = reach(hx, hy, ankX, ankY, 92, 97);
      const f = limb(K, [r[0], r[1]], [34], [hx, hy], r[2]), A = r[2], shin = r[1]; put(n, 13, (x, y) => { const p = f(x, y), k = ease((y - 640) / 26); if (!k) return p; const o = spin(A[0] + (x - ax) * turnFoot, A[1] + y - 657, A[0], A[1], -pitch); return [mix(p[0], o[0], k), mix(p[1], o[1], k)]; }, l); };
    // 팔
    const SH = [1042, 286], arm = (sx, sy, a1, a2, a3, fist, l, tool) => { const p = chest(sx, sy), t = -lean, A = [a1 * D - t * .5, (a1 + a2) * D - t * .5]; const f = limb([SH, [1031, 372], [1030, 446]], A, [30], p), w = f.tip, ha2 = A[1] + a3 * D;
      if (tool) net(w, tool.ang); if (fist) mesh('fist', 14, (x, y) => { const z = spin(x, y, 227, 356, -ha2 + 128 * D); return out([w[0] + (z[0] - 227) * 1, w[1] + z[1] - 356 - 2]); }, l); else mesh('hand', 14, (x, y) => { const X = x - 1029, Y = y - 446; return out([w[0] + X * cos(ha2) + Y * sin(ha2), w[1] - X * sin(ha2) + Y * cos(ha2)]); }, l);
      mesh('sleeve', 13, (x, y) => out(f(x, y)), l); return [w[0] + sin(ha2) * 62, w[1] + cos(ha2) * 62]; };
    h.tools = []; const net = (w, ang) => { h.tools.push({ at: out([w[0] + sin(ang) * 30, w[1] + cos(ang) * 30 - 2]), ang: ang * s, i: ni }); };
    const grip = q.grip > .5, tool = q.tool ? { ang: (q.nsh + q.nel + q.tool) * D + lean * .5 } : null;
    if (!off.includes('pack')) put('pack', 40, (x, y) => { const p = chest(x + 42 * a, y); return [p[0], p[1] + q.sway * .6]; });
    if (!off.includes('hat')) put('brim', 26, leaf); if (look.cut === 'tail') put('lock', 11, tail);
    const f2 = arm(334, 292, q.fsh, q.fel, q.fwr, grip || !!tool, .9); leg('legF', 311, far, q.ffx, q.ffy, q.ffr, 0, .88); put('hips', 24, (x, y) => { const p = chest(CX + (x - CX) * mix(1, q.hip, .35), Math.max(y, 446)); return [p[0], p[1] + Math.min(0, y - 446)]; }); leg('legN', 230, near, q.nfx, q.nfy, q.nfr, 5, 1);
    put('neck', 30, (x, y) => { const k = ease((y - 215) / 45), b = chest(x, y), t = H(x, y, .5); return [mix(t[0], b[0], k), mix(t[1], b[1], k)]; });
    const bare = off.includes('pack'); put(bare ? 'plain' : 'body', 13, chest);
    put('face', 12, H); const blink = h.blink, glad = h.glad;
    if (glad > .5) put('glad', 12, H); else if (blink > .75) put('shut', 12, H); else for (const n of ['eye0', 'eye1']) put(n, 10, (x, y) => { const k = 1 - blink * .75; return H(x + q.gaze * 2, 187 + (y - 187) * k); });
    if (glad > .5) put('mouth', 12, H);
    put('hair', 14, lock); if (!off.includes('hat')) put('hat', 18, leaf);
    h.cut = ni; const p = arm(212, 288, q.nsh, q.nel, q.nwr, grip || !!tool, 1, tool); put(bare ? 'cape' : 'cap', 14, chest); h.hand = out(p); h.far = out(f2);
  }

  // 뜰채: 손 뒤에 그리는 나무 자루와 그물. 그림 단위로 그린다
  function drawNet(g, t, px) {
    g.save(); g.translate(t.at[0], t.at[1]); g.rotate(-t.ang); const ink = px ? '#26180f' : '#3a2418', W = px ? 5 : 4; g.lineCap = 'round'; g.lineJoin = 'round';
    const pole = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, -62); g.lineTo(0, 128); g.stroke(); }; pole(15, ink); pole(15 - W * 1.5, '#b98a52'); g.strokeStyle = '#d9b27a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-1.5, -58); g.lineTo(-1.5, 122); g.stroke();
    // 그물 주머니는 늘 땅 쪽으로 처진다
    const gx = sin(-t.ang) * 78, gy = cos(-t.ang) * 78, C = 170, tip = [gx, C + gy], nx = cos(t.ang), ny = sin(t.ang), rim = u => { const e = 1 / Math.hypot(nx * u / 46, ny * u / 38) ; return [nx * u * e * .97, C + ny * u * e * .97]; }, A = rim(-1), B = rim(1), bag = () => { g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(A[0] * .9 + gx * .75, C + (A[1] - C) * .9 + gy * .75, ...tip); g.quadraticCurveTo(B[0] * .9 + gx * .75, C + (B[1] - C) * .9 + gy * .75, ...B); g.closePath(); };
    bag(); g.fillStyle = 'rgba(243,239,222,.86)'; g.fill(); g.strokeStyle = 'rgba(110,92,70,.55)'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { const k = i / 5, a = [mix(A[0], B[0], k), mix(A[1], B[1], k)]; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(a[0] + gx * .7, a[1] + gy * .7, ...tip); g.stroke(); } for (const k of [.32, .6]) { const w = 1 - k * k; g.beginPath(); g.moveTo(A[0] * w + gx * k, C + (A[1] - C) * w + gy * k); g.lineTo(B[0] * w + gx * k, C + (B[1] - C) * w + gy * k); g.stroke(); }
    bag(); g.strokeStyle = ink; g.lineWidth = W * .8; g.stroke(); g.fillStyle = 'rgba(214,206,182,.9)'; g.beginPath(); g.ellipse(0, C, 46, 38, 0, 0, TAU); g.fill();
    const ring = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, C, 47, 39, 0, 0, TAU); g.stroke(); }; ring(11, ink); ring(11 - W * 1.4, '#c39a62'); g.restore();
  }

  // 손에 드는 것: 책, 수첩, 찻잔, 걸레. 가까운 쪽 손 뒤에 그린다. 그림 단위이고 원점은 두 손의 가운데(책, 수첩)나 가까운 손
  function drawProp(g, h, px) {
    const p = h.prop, s = h.F < 0 ? -1 : 1, a = h.hand, b = h.far, two = p === 'book' || p === 'note', x = two ? (a[0] + b[0]) / 2 : a[0], y = two ? (a[1] + b[1]) / 2 : a[1], ink = px ? '#26180f' : '#4a2f20', W = px ? 5 : 3.4, T = h.t, PX = px ? 5 : 2;
    g.save(); g.translate(x, y); g.scale(s, 1); g.lineJoin = g.lineCap = 'round'; const fill = (c, w = W) => { g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); } }, poly = (...q) => { g.beginPath(); q.forEach(v => g.lineTo(...v)); g.closePath(); }, bar = (x0, y0, x1, y1, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    if (p === 'book') {                                              // 표지가 이쪽으로 비스듬히 보이는 펼친 책
      g.translate(-14, -14); g.rotate(-.12); poly([-52, -30], [0, -20], [54, -36], [58, 26], [2, 42], [-50, 32]); fill('#a6443a'); poly([-46, -37], [-2, -27], [-2, -16], [-46, -26]); fill('#f7eed6', W * .7); poly([2, -27], [48, -43], [50, -32], [2, -16]); fill('#efe2c2', W * .7);
      const f = h.page || 0; if (f > 0 && f < 1) { const u = cos(f * Math.PI); poly([0, -26], [46 * u, -40 - sin(f * Math.PI) * 26], [46 * u, -30 - sin(f * Math.PI) * 26], [0, -16]); fill('#fff8e6', W * .7); }
      bar(1, -14, 2, 38, ink, W * .8); bar(-40, -14, -12, -8, '#e0b35c', PX + 1); bar(-39, 18, -11, 25, '#e0b35c', PX + 1);
    } else if (p === 'note') {                                       // 무릎 위 수첩과 연필
      g.translate(-6, 10); poly([-46, 0], [32, -14], [54, 6], [-26, 22]); fill('#5f7f8c'); poly([-42, -5], [30, -18], [48, 1], [-25, 15]); fill('#f7eed6', W * .7); bar(-26, -2, 12, -9, '#b9a788', PX); bar(-18, 5, 22, -2, '#b9a788', PX);
      g.translate(a[0] === x ? 0 : (a[0] - x) * s - 18, a[1] - y - 14); bar(6, 18, 26, -26, ink, px ? 17 : 11); bar(7, 15, 25, -24, '#e3ab45', px ? 9 : 11 - W * 1.4);
    } else if (p === 'cup') {                                        // 김이 나는 찻잔
      g.translate(4, -8); g.beginPath(); g.ellipse(25, 2, 13, 13, 0, 0, TAU); g.strokeStyle = ink; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#eef3ee'; g.lineWidth = 12 - W * 1.7; g.stroke(); g.beginPath(); g.moveTo(-25, -22); g.lineTo(-20, 18); g.quadraticCurveTo(0, 30, 20, 18); g.lineTo(25, -22); g.closePath(); fill('#eef3ee'); bar(-20, -1, 20, -1, '#6f9fae', px ? 5 : 6); g.beginPath(); g.ellipse(0, -22, 25, 7, 0, 0, TAU); fill('#a86a36', W * .8);
      for (let i = 0; i < 2; i++) { const k = (T * .45 + i * .5) % 1; g.globalAlpha = sin(k * Math.PI) * (px ? .85 : .7); g.strokeStyle = '#fffdf4'; g.lineWidth = px ? 5 : 6; g.beginPath(); for (let j = 0; j <= 6; j++) g.lineTo(-9 + i * 18 + sin(T * 2 + j * .9 + i) * 5, -36 - k * 30 - j * 5); g.stroke(); } g.globalAlpha = 1;
    } else if (p === 'cloth') {                                      // 어항을 닦는 걸레
      g.translate(-8, 0); const w = sin(T * 5) * 4; g.beginPath(); g.moveTo(-14, -30); g.quadraticCurveTo(10, -38, 22, -28); g.quadraticCurveTo(16, 2, 22 + w, 34); g.quadraticCurveTo(4, 28, -16 + w, 38); g.quadraticCurveTo(-8, 4, -14, -30); g.closePath(); fill('#f3d9a0'); bar(-9, 20, 16 + w * .6, 17, '#cf7f62', px ? 5 : 4); 
    }
    g.restore();
  }
  // 졸 때 머리 위로 떠오르는 z
  function drawZ(g, h, px) {
    const s = h.F < 0 ? -1 : 1; g.save(); g.lineJoin = g.lineCap = px ? 'butt' : 'round'; for (let i = 0; i < 3; i++) { const k = (h.t * .28 + i / 3) % 1, r = 8 + k * 13, x = CX + s * (78 + k * 46 + sin(k * 7 + i) * 7), y = 205 - k * 120; g.globalAlpha = px ? (k < .88 ? 1 : 0) : sin(k * Math.PI) ** .7; for (const [c, w] of [['rgba(60,44,40,.9)', px ? 13 : 10], ['#fff6da', px ? 5 : 4.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x - r, y + r); g.lineTo(x + r, y + r); g.stroke(); } } g.restore();
  }

  // ---------- 한 사람 ----------
  let tmp = null;
  function create(o = {}) {
    const h = { style: o.style || 'wc', look: o.look || {}, F: o.face || 1, HF: o.face || 1, want: o.face || 1, ph: 0, t: Math.random() * 9, blink: 0, glad: 0, bt: 1.5, gt: 4, gl: 0, act: null, still: !!o.still };
    let act = null, at = 0, done = null, tag = 'idle', last = null, off = null, ot = 0, q = { ...REST }, sp = 0, crumbs = []; const N = n => act && act.n === n;
    h.act = (n, fn) => { const A = n && ACTS[n]; done = fn || null; act = A ? { n, ...A } : null; at = 0; return h; }; h.doing = () => act && act.n; h.length = n => ACTS[n].len;
    h.update = (dt, m = {}) => {
      dt = Math.min(dt, .1); h.t += dt; const v = m.speed || 0; if (m.face) h.want = m.face > 0 ? 1 : -1; if (v > .05 && act) act = null;
      // 고개가 먼저, 몸이 뒤따라 돈다
      const turn = (x, r) => x + clamp(h.want - x, -r * dt, r * dt); if (h.HF !== h.want) h.gl = 0; h.HF = turn(h.HF, 9.5); if (Math.abs(h.HF - h.F) > .5 || h.HF === h.want) h.F = turn(h.F, 8.5);
      sp += (v - sp) * Math.min(1, dt * 12); let to, now;
      if (v > .05) { const g = gait(h.ph, v, h.F < 0), foot = Math.floor(h.ph / Math.PI); h.ph += v * dt / g.C * TAU; if (Math.floor(h.ph / Math.PI) !== foot && !h.still) Sound.step(); to = gait(h.ph, v, h.F < 0).q; now = 'go' + (h.F < 0); }
      else {
        h.ph = 0; const b = h.t * 1.75; to = { ...REST, breath: sin(b), nsh: -4 + sin(b - .5) * 1.3, fsh: 6 - sin(b - .5) * 1.3, dy: (1 - sin(b)) * .7, head: sin(h.t * .6) * 1.1, dx: sin(h.t * .37) * 2.5, sway: sin(h.t * 1.1) * 1.2 }; now = 'idle';
        if (act) { at += dt; if (act.len && at >= act.len) { act = null; const f = done; done = null; if (f) f(); } else { Object.assign(to, act.at(at)); now = act.n; to.breath = sin(b); } }
        const mv = Math.abs(h.F - h.want); if (mv > .02 && !act) { const k = sin(clamp(1 - mv / 2, 0, 1) * Math.PI); to.nfy = 22 * k; to.dy += 7 * k; }        // 돌아설 때 발을 살짝 뗀다
      }
      // 동작이 바뀌면 지금 자세와의 차이를 빠르게 줄여 끊기지 않게 한다
      if (now !== tag) { h.sat = tag !== 'idle' && !tag.startsWith('go') && ACTS[tag].sit; off = {}; for (const k of KEYS) off[k] = q[k] - to[k]; ot = 0; tag = now; } if (off) { ot += dt; const k = 1 - ease(ot / (now.startsWith('go') ? .16 : h.sat || act && act.sit ? .5 : .24)); if (k <= 0) off = null; else for (const n of KEYS) to[n] += off[n] * k; }
      for (const n of KEYS) if (to[n] === undefined || Number.isNaN(to[n])) to[n] = REST[n]; q = to;
      h.bt -= dt; if (h.bt < 0) h.bt = Math.random() < .18 ? .28 : 2 + Math.random() * 3.4; h.blink = h.bt < .15 ? sin(h.bt / .15 * Math.PI) : 0; h.glad = act && act.glad && at > .12 && at < act.len - .15 ? 1 : 0;
      h.prop = act && act.prop && at > .3 ? act.prop : null; h.z = act && act.z && at > 1.5; h.page = act && act.page ? act.page(at) : 0; if (act && act.lids && !(act.look && act.look(at))) h.blink = Math.max(h.blink, act.lids); if (act && act.sip && at > .6 && act.sip(at)) h.blink = 1;
      // 가만히 있으면 가끔 이쪽을 돌아본다
      if (!act && v < .05 && h.F === h.want) { h.gt -= dt; if (h.gt < 0) { h.gl = h.gl ? 0 : .34; h.gt = h.gl ? 1.3 + Math.random() : 3.5 + Math.random() * 5; } } else h.gl = 0; h.look1 = (h.look1 || 0) + (h.gl - (h.look1 || 0)) * Math.min(1, dt * 7);
      if (act && act.crumb && act.crumb(at) && h.far) for (let n = dt * 34 + Math.random(); n >= 1; n--) crumbs.push({ x: h.far[0] + (Math.random() - .5) * 12, y: h.far[1] + 4, vx: (Math.random() - .3) * 50 * Math.sign(h.F || 1), vy: 20 + Math.random() * 40, a: 1, r: 3 + Math.random() * 2.4 });
      for (const c of crumbs) { c.vy += 700 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a -= dt * 1.9; } crumbs = crumbs.filter(c => c.a > 0); return h;
    };
    h.draw = (g, x, y, tall) => {
      if (!setup()) return false; const tex = sheet(h.style, h.look); if (!tex) return false; const px = h.style === 'px', m = g.getTransform(), k = Math.hypot(m.a, m.b) || 1, u = tall / TALL;
      // 픽셀은 원래 그림의 점 크기로 작게 그린 뒤 키운다
      const res = px ? 1 / PIX : clamp(u * k, .1, 1.5), W = Math.ceil(VIEW.w * res), H = Math.ceil(VIEW.h * res); if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
      const HF = h.HF; if (h.HF === h.want) h.HF = h.want * (1 - h.look1); build(h, q, h.look); h.HF = HF;
      gl.viewport(0, cv.height - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform4f(uni.v, VIEW.x, VIEW.y, W / res, H / res); gl.uniform1f(uni.px, px ? 1 : 0);
      gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, nv * 5), gl.STREAM_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.subarray(0, ni), gl.STREAM_DRAW);
      const pass = (a, b) => { gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_SHORT, a * 2); };
      // 뜰채가 있으면 몸, 뜰채, 앞쪽 손 순서로 나눠 그린다
      let c = g, bx = x - CX * u, by = y - GROUND * u, s = u; if (px) { tmp ||= document.createElement('canvas'); if (tmp.width !== W || tmp.height !== H) { tmp.width = W; tmp.height = H; } c = tmp.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; s = res; bx = -VIEW.x * res; by = -VIEW.y * res; } else { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
      const blit = () => px ? c.drawImage(cv, 0, 0, W, H, 0, 0, W, H) : c.drawImage(cv, 0, 0, W, H, bx + VIEW.x * s, by + VIEW.y * s, W / res * s, H / res * s), own = f => { c.save(); c.translate(bx, by); c.scale(s, s); f(); c.restore(); };
      if (h.tools.length) { pass(0, h.cut); blit(); own(() => drawNet(c, h.tools[0], px)); pass(h.cut, ni); blit(); } else if (h.prop) { pass(0, h.cut); blit(); own(() => drawProp(c, h, px)); pass(h.cut, ni); blit(); } else { pass(0, ni); blit(); }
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
  return { load, create, view, ACTS: Object.keys(ACTS), COLORS: Object.keys(BASE), get ok() { return !dead; } };
})();
