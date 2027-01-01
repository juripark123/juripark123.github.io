// 환상의 정원: 환상의 베타들이 사는 꿈속 물 정원. 진짜 베타는 한 어항에 한 마리라서, 이곳에는 이 게임에만 사는 아이들만 산다
// 만난 아이는 모두 여기서 산다. 어항이 필요 없고, 한 종에 한 마리다. 베타는 core.js의 S.dream.home에 있다. 화면에는 자리만큼만 나와 논다. 하루의 시간은 쓰지 않는다
// 어울리는 둘이 함께 있으면 특별한 장면이 펼쳐지고, 그 장면의 기념품이 정원에 남는다. 서른다섯 종 모두 적어도 한 장면에 나온다
// 저장: S.dream = { day: 처음 온 날, home: { 아이: 베타 }, in: [지금 나와 노는 아이], got: { 장면: 처음 본 날 }, pet: { 아이: 마지막으로 쓰다듬은 날 }, moved: [어항에서 이사 온 아이. 알리고 나면 지운다] }
// 새 장면을 더할 때: SCENES에 한 줄, 기념품 그림(art/myth-keep-*.webp의 다음 칸), 놓일 자리(SPOT, WSPOT), 장면 그림(FX)
const MythGarden = (() => {
  const S = () => Core.S, D = () => S().dream ||= { day: 0, in: [], got: {} }, R = Math.random, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3, rnd = (a, b) => a + R() * (b - a);
  // 차례는 기념품 그림의 칸 차례와 같다. dance: 둘이 노는 모양
  const SCENES = [
    { id: 'ribbon', two: ['angel', 'devil'], name: '천사와 악마의 화해', keep: '깃털 한 쌍', dance: 'meet', hint: '하얀 깃털과 검붉은 깃털', text: '다투지 않고 코끝을 맞대었어요.' },
    { id: 'spa', two: ['ice', 'fire'], name: '얼음과 불의 온천', keep: '작은 온천', dance: 'ring', hint: '아주 찬 아이와 아주 뜨거운 아이', text: '둘이 만난 물이 꼭 알맞게 따뜻해졌어요.' },
    { id: 'bow', two: ['drop', 'bow'], name: '비 갠 뒤 무지개', keep: '작은 무지개', dance: 'side', hint: '비가 그치면 하늘에 걸려요', text: '마지막 빗방울 뒤로 무지개가 떴어요.' },
    { id: 'wish', two: ['moon', 'comet'], name: '별똥별 쏟아지는 밤', keep: '별 등', dance: 'chase', hint: '밤하늘에 긴 꼬리를 그어요', text: '밤하늘에 별똥별이 줄지어 떨어졌어요.' },
    { id: 'nectar', two: ['peony', 'honey'], name: '꽃과 꿀의 봄', keep: '모란 꿀단지', dance: 'ring', hint: '큰 꽃에서 달콤한 냄새가 나요', text: '꽃잎이 열릴 때마다 달콤한 냄새가 번졌어요.' },
    { id: 'pond', two: ['lotus', 'moss'], name: '고요한 연못', keep: '연꽃 돌그릇', dance: 'side', hint: '돌에는 초록, 물에는 분홍', text: '이끼 낀 돌 옆에서 연꽃이 피었어요.' },
    { id: 'thread', two: ['knit', 'silk'], name: '실타래 놀이', keep: '바느질 바구니', dance: 'meet', hint: '실로 만든 두 아이', text: '실 한 가닥을 주고받으며 꽃을 수놓았어요.' },
    { id: 'box', two: ['song', 'gear'], name: '정원의 오르골', keep: '오르골', dance: 'ring', hint: '태엽을 감으면 노래가 나와요', text: '톱니가 돌고, 노래가 흘러나왔어요.' },
    { id: 'fair', two: ['candy', 'melon'], name: '여름 축제', keep: '간식 수레', dance: 'side', hint: '여름 축제에서 먹는 두 가지', text: '달콤하고 시원한 여름 냄새가 나요.' },
    { id: 'boat', two: ['ink', 'fold'], name: '먹으로 그린 바다', keep: '종이배', dance: 'chase', hint: '종이와 먹이 만나면', text: '붓이 지나간 자리로 종이 물고기가 헤엄쳐요.' },
    { id: 'chest', two: ['jade', 'pearl'], name: '빛나는 보물', keep: '자개함', dance: 'meet', hint: '박물관에 있을 것 같은 두 아이', text: '오래된 보물 둘이 서로를 비추었어요.' },
    { id: 'light', two: ['glass', 'aurora'], name: '춤추는 빛', keep: '색유리 창', dance: 'side', hint: '빛을 여러 색으로 나눠요', text: '오로라가 색유리를 지나 물속에 번졌어요.' },
    { id: 'cloud', two: ['dragon', 'mist'], name: '구름 속의 용', keep: '구름 구슬', dance: 'chase', hint: '구름을 타고 다녀요', text: '안개가 구름이 되어 용을 태워 주었어요.' },
    { id: 'lamp', two: ['glow', 'lamp'], name: '불 밝힌 밤', keep: '종이 등', dance: 'ring', hint: '어두울수록 잘 보이는 두 아이', text: '등불과 반딧불이 함께 떠올랐어요.' },
    { id: 'sea', two: ['coral', 'wave'], name: '산호 바다', keep: '산호와 조개', dance: 'side', hint: '짠물 냄새가 나요', text: '정원에 파도가 밀려왔어요.' },
    { id: 'seed', two: ['leaf', 'puff'], name: '봄바람 나들이', keep: '민들레 풀밭', dance: 'chase', hint: '봄바람을 기다려요', text: '새잎이 살랑이자 홀씨가 멀리 날아갔어요.' },
    { id: 'dusk', two: ['maple', 'dusk'], name: '단풍 지는 저녁', keep: '작은 단풍나무', dance: 'side', hint: '가을 저녁은 온통 붉어요', text: '노을빛 물 위로 단풍잎이 내려앉았어요.' },
    { id: 'storm', two: ['bolt', 'drop'], name: '여름 소나기', keep: '종이우산', dance: 'chase', up: .64, hint: '우산이 있어야 해요', text: '먼 번개를 따라 소나기가 지나갔어요.' },
    { id: 'tide', two: ['moon', 'shell'], name: '달이 부른 바다', keep: '진주 조가비', dance: 'ring', up: .62, hint: '달이 차면 바닷물도 차올라요', text: '달빛이 닿자 바닷물이 찰랑 차올랐어요.' }];
  const ROOM = [[0, 3], [3, 4], [8, 5], [13, 6]], TIME = 8, at = id => SCENES.findIndex(x => x.id === id), of = id => SCENES.find(x => x.id === id);

  // ---------- 규칙 ----------
  const met = id => !!Core.mythOf(id), all = () => Myth.IDS.filter(met), got = id => !!D().got[id], count = () => SCENES.filter(x => (S().dream || { got: {} }).got[x.id]).length;
  const on = () => Core.myths().length > 0, room = () => ROOM.filter(r => count() >= r[0]).at(-1)[1], here = () => D().in.filter(met);
  const ready = () => SCENES.filter(x => !((S().dream || {}).got || {})[x.id] && x.two.every(met));                // 부르기만 하면 볼 수 있는 새 장면
  const both = x => x.two.every(id => D().in.includes(id));
  // 부르거나 쉬게 한다. 자리가 차면 가장 먼저 온 아이가 쉬러 간다. 돌려주는 값: 쉬러 간 아이
  function call(id) { const L = D().in = here(), i = L.indexOf(id); let out = ''; if (i >= 0) { L.splice(i, 1); out = id; } else { if (L.length >= room()) out = L.shift(); L.push(id); } Core.save(); return out; }
  function invite(two) { for (const id of two) if (!D().in.includes(id)) { const L = D().in = here(); if (L.length >= room()) L.splice(L.findIndex(x => !two.includes(x)), 1); L.push(id); } Core.save(); }
  function find(x) { if (got(x.id)) return false; D().got[x.id] = S().day; Core.save(); return true; }

  // ---------- 그림 ----------
  const pics = {}; function image(name) { const key = `${name}-${View.style}`; if (pics[key]) return pics[key]; const i = pics[key] = new Image(); i.onload = () => { i.ok = 1; came.forEach(f => f()); }; i.onerror = () => setTimeout(() => { delete pics[key]; }, 9000); i.src = `art/myth-${key}.webp`; return i; }
  const came = new Set(), CELL = 256;
  // 기념품 하나. 발밑 가운데가 (x, y), size는 칸의 너비
  function keepsake(g, i, x, y, size, o = {}) { const im = image('keep'); if (!im.ok) return false; const c = im.naturalWidth / 6; g.save(); g.globalAlpha *= o.a ?? 1; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(x, y); g.scale(o.sx ?? 1, o.sy ?? 1); g.drawImage(im, i % 6 * c, (i / 6 | 0) * c, c, c, -size / 2, -size * .97, size, size); g.restore(); return true; }
  const token = (i, n = 56, dark) => { const c = el('canvas', { width: n * 2, height: n * 2, class: 'dreamkeep' + (dark ? ' dark' : ''), style: `width:${n}px;height:${n}px`, 'aria-hidden': 'true' }), draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); if (keepsake(g, i, n, n * 2 * .97, n * 2)) came.delete(draw); }; came.add(draw); draw(); return c; };
  // 기념품이 놓이는 자리 [x, 발밑 y, 크기]. 뒤에서 앞으로. 세로 화면과 넓은 창이 따로다
  const SPOT = [[0.24, 0.81, 0.13], [0.15, 0.885, 0.2], [0.66, 0.765, 0.17], [0.07, 0.8, 0.16], [0.55, 0.8, 0.12], [0.36, 0.89, 0.17], [0.73, 0.955, 0.18], [0.55, 0.885, 0.15], [0.12, 0.985, 0.21], [0.36, 0.975, 0.17], [0.7, 0.845, 0.16], [0.8, 0.735, 0.16], [0.3, 0.755, 0.14], [0.92, 0.905, 0.17], [0.57, 0.99, 0.17], [0.42, 0.815, 0.14], [0.11, 0.715, 0.19], [0.9, 0.82, 0.15], [0.9, 0.985, 0.16]];
  const WSPOT = [[0.235, 0.86, 0.055], [0.32, 0.875, 0.09], [0.62, 0.765, 0.075], [0.045, 0.87, 0.07], [0.475, 0.81, 0.055], [0.43, 0.9, 0.08], [0.76, 0.955, 0.08], [0.5, 0.955, 0.07], [0.17, 0.985, 0.095], [0.36, 0.985, 0.08], [0.585, 0.862, 0.07], [0.71, 0.775, 0.07], [0.4, 0.775, 0.06], [0.87, 0.88, 0.08], [0.63, 0.985, 0.08], [0.285, 0.775, 0.06], [0.13, 0.77, 0.09], [0.8, 0.83, 0.065], [0.92, 0.975, 0.075]];
  const wideArt = (W, H) => W > H * 1.05, spots = (W, H) => wideArt(W, H) ? WSPOT : SPOT;
  // 배경 그림이 놓이는 자리. 아래쪽을 맞추고 남는 위쪽을 자른다
  function frame(W, H) { const w0 = wideArt(W, H) ? 1376 : 768, h0 = wideArt(W, H) ? 768 : 1376, s = Math.max(W / w0, H / h0); return { x: (W - w0 * s) / 2, y: H - h0 * s, w: w0 * s, h: h0 * s }; }
  const place = (i, W, H) => { const f = frame(W, H), [x, y, z] = spots(W, H)[i]; return [clamp(f.x + x * f.w, z * f.w * .42, W - z * f.w * .42), f.y + y * f.h, z * f.w]; };
  function backdrop(g, W, H, skip) {
    const im = image(wideArt(W, H) ? 'wide-garden' : 'garden'), f = frame(W, H), c = g.createLinearGradient(0, 0, 0, H); [['#34406e', 0], ['#2f7480', .5], ['#5d7f5c', 1]].forEach(([a, b]) => c.addColorStop(b, a)); g.fillStyle = c; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (im.ok) g.drawImage(im, f.x, f.y, f.w, f.h); else if (!wideArt(W, H)) Scenes.mist(g, 'myth-garden', f.x, f.y, f.w, f.h);
    SCENES.map((x, i) => [x, i, ...place(i, W, H)]).filter(([x]) => got(x.id) && x.id !== skip).sort((a, b) => a[3] - b[3]).forEach(([, i, x, y, z]) => { g.fillStyle = 'rgba(18,40,44,.28)'; g.beginPath(); g.ellipse(x, y - z * .02, z * .36, z * .07, 0, 0, TAU); g.fill(); keepsake(g, i, x, y, z); });
  }

  // 장면의 큰 소품(art/myth-fx-*). 가운데가 (x, y), w는 너비. from, to: 가로로 그만큼만 보인다(붓질과 실이 그어지는 모양)
  const FXBOX = { rainbow: [2, 2, 116, 62], flags: [122, 2, 116, 39], ink: [242, 2, 111, 44], thread: [362, 2, 116, 36], melon: [2, 72, 63, 66], orb: [122, 72, 65, 65], leaf1: [242, 72, 58, 66], leaf2: [362, 72, 58, 66], leaf3: [2, 142, 58, 66], bolt: [122, 142, 32, 66], steam: [242, 142, 56, 66], comet: [362, 142, 83, 66] };
  // 붓질: 그어지는 끝이 반듯하게 잘리지 않고 물에 번지듯 옅어진다. 다 그어지면 art와 같다
  let brushC = null;
  function brush(g, n, x, y, w, o) {
    const im = image('fx'), e = o.to; if (e >= 1) return art(g, n, x, y, w, o); if (!im.ok || e <= 0 || w < 1) return;
    const b = FXBOX[n], k = im.naturalWidth / 480, W = Math.round(b[2] * k), H = Math.round(b[3] * k), c = brushC || (brushC = document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const q = c.getContext('2d'), soft = .34, at = e * (1 + soft), z = q.createLinearGradient((at - soft) * W, 0, at * W, H * .12); q.globalCompositeOperation = 'copy'; q.drawImage(im, b[0] * k, b[1] * k, b[2] * k, b[3] * k, 0, 0, W, H);
    z.addColorStop(0, '#000'); z.addColorStop(.5, 'rgba(0,0,0,.45)'); z.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = z; q.fillRect(0, 0, W, H);
    const h = w * b[3] / b[2]; g.save(); g.globalAlpha = o.a; g.translate(x, y); if (o.flip) g.scale(-1, 1); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore();
  }
  function art(g, n, x, y, w, o = {}) { const im = image('fx'), a = o.a ?? 1, e = o.to ?? 1; if (!im.ok || a <= .01 || e <= 0 || w < 1) return; const b = FXBOX[n], k = im.naturalWidth / 480, h = w * b[3] / b[2]; g.save(); g.globalAlpha = a; g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1); g.drawImage(im, b[0] * k, b[1] * k, b[2] * k * e, b[3] * k, -w * (o.ax ?? .5), -h * (o.ay ?? .5), w * e, h); g.restore(); }

  // ---------- 헤엄 ----------
  // 헤엄치는 그림을 처음에 한 바퀴만 그려 두고 돌려 쓴다. 여섯 마리가 있어도 폰이 한 마리만큼만 일한다
  // 꼬리 물결은 2.09초에 한 바퀴다. 이음매는 마지막 몇 장을 처음 것과 섞어 없앤다
  const LOOP = TAU / 3, N = 32, SEAM = 4, TURNS = 11, SPIN = 1.45;
    function shoal(L) {
    const f = L.f || Core.mythOf(L.id), style = View.style; return { id: L.id, f, style, w: 0, h: 0, swim: [], spin: [], x: L.x, y: L.y, vx: 0, vy: 0, gx: L.x, gy: L.y, wait: 0, face: L.face || 1, want: L.face || 1, turn: 0, beat: R() * LOOP, near: 0, t: R() * 9, a: L.a ?? 0, out: 0, speak: 0 };
  }
  function measure(q, L) {
    const e = View.extent(q.f, 3), s = L * .95 / Math.max(e.r - e.l, (e.up + e.dn) * 1.18), pad = 3 + L * .1, half = Math.max(500 - e.l, e.r - 500) * s + pad, up = Math.max(e.up, e.dn) * s + pad;   // 헤엄치며 휘는 꼬리와 지느러미가 그림 가장자리에서 반듯하게 잘리지 않게 자리를 남긴다
    q.scale = s; q.L = L; q.w = Math.ceil(half * 2); q.h = Math.ceil(up * 2); q.mid = (500 - (e.l + e.r) / 2) * s; q.cut = [half - (500 - e.l) * s - pad, (e.r - e.l) * s + pad * 2]; q.swim = []; q.spin = []; q.style = View.style;
  }
  const loaded = q => !suitName(q.f) || !!suitOf(q.f);
  function shot(v, q, t, yaw) {
    const d = View.density(q.scale), r = v.ready(); v.size(q.w, q.h, d); const keep = [r.turn, r.curl]; r.turn = yaw == null ? { from: 0, to: 0, t0: -9 } : { from: 0, to: Math.PI, t0: 0 }; r.curl = 0;
    v.draw(q.f, { stage: 3, flare: .3, gill: 0, still: 1, d, scale: q.scale, x: q.w / 2, y: q.h / 2, now: yaw == null ? 100 : yaw, time: 1.9 + t }); [r.turn, r.curl] = keep;
    // 헤엄 그림은 빈 옆을 잘라 메모리를 아낀다
    const c = document.createElement('canvas'), k = v.c.width / q.w, x = yaw == null ? Math.max(0, q.cut[0] * k | 0) : 0; c.width = yaw == null ? Math.min(v.c.width - x, Math.ceil(q.cut[1] * k)) : v.c.width; c.height = v.c.height; c.getContext('2d').drawImage(v.c, -x, 0); c.at = x / k; c.wide = c.width / k; return c;
  }
  // 한 번에 조금씩 그려 멈칫하지 않게 한다. 다 그렸으면 false
  function bake(P) {
    const q = P.find(q => loaded(q) && !q.swim.length) || P.find(q => loaded(q) && q.swim.length < N) || P.find(q => loaded(q) && q.spin.length < TURNS); if (!q) return false; const v = stage.mate ||= new View.Guest(stage.mateC), i = q.swim.length;
    if (i < N) { const c = shot(v, q, i / N * LOOP), k = i - (N - SEAM) + 1; if (k > 0) { const a = shot(v, q, (i / N - 1) * LOOP), g = c.getContext('2d'); g.globalAlpha = k / (SEAM + 1); g.drawImage(a, 0, 0); g.globalAlpha = 1; } q.swim.push(c); }
    else q.spin.push(shot(v, q, 0, q.spin.length / (TURNS - 1) * SPIN)); return true;
  }
  function put(g, q) {
    if (!q.swim.length || q.a <= 0) return; const z = 1 + q.near * .2; let im, flip = q.face < 0;
    if (q.turn > 0 && q.spin.length === TURNS) im = q.spin[Math.min(TURNS - 1, (1 - q.turn) * TURNS | 0)]; else im = q.swim[q.swim.length < N ? 0 : (q.beat % LOOP) / LOOP * N | 0];
    g.save(); g.globalAlpha = q.a; g.translate(q.x, q.y + Math.sin(q.t * 1.3) * 3); g.rotate(clamp(q.vy / 260, -.3, .3) * (flip ? -1 : 1)); g.scale(flip ? -z : z, z); g.imageSmoothingEnabled = true; g.drawImage(im, -q.w / 2 + q.mid * .5 + im.at, -q.h / 2, im.wide, q.h); g.restore();
  }
  // 한 아이의 움직임. 목표를 향해 미끄러지고, 다른 아이와 겹치지 않게 비킨다
  const PACE = { calm: .75, curious: 1.2, shy: .7, brave: 1.15, glut: 1 };
  function swim(q, P, dt, W, H, look) {
    q.t += dt; q.a = clamp(q.a + (q.out ? -dt * 1.6 : dt * 1.4), 0, 1); q.near += ((q.look > 0 ? 1 : 0) - q.near) * Math.min(1, dt * 4); q.look = Math.max(0, (q.look || 0) - dt); q.speak = Math.max(0, q.speak - dt);
    const lo = H * .17, hi = H * .62, w = q.L; let v = (q.fast || 1) * (PACE[q.f.temper] || 1) * w * .5;
    if (!q.led && !(q.look > 0) && (q.wait -= dt) <= 0) { q.wait = rnd(3, 7); let best = -1; for (let i = 0; i < 7; i++) { const x = rnd(w * .5, W - w * .5), y = rnd(lo, hi), d = Math.min(9, ...P.filter(o => o !== q).map(o => Math.min(Math.hypot((x - o.x) / w, (y - o.y) / (w * .7)), Math.hypot((x - o.gx) / w, (y - o.gy) / (w * .7))))); if (d > best) { best = d; q.gx = x; q.gy = y; } } }
    if (q.look > 0 && !q.led) { q.gx = clamp(q.gx, w * .62, W - w * .62); v *= .6; }
    const dx = q.gx - q.x, dy = q.gy - q.y, n = Math.hypot(dx, dy) || 1, go = Math.min(1, n / (w * .42)) * v, e = 1 - Math.exp(-dt * (q.led ? 4 : 1.8)); q.vx += (dx / n * go - q.vx) * e; q.vy += (dy / n * go * .8 - q.vy) * e;
    if (!q.led) for (const o of P) if (o !== q) { const ax = (q.x - o.x) / (w * .95), ay = (q.y - o.y || .01) / (w * .62), d = Math.hypot(ax, ay) || 1; if (d < 1) { const u = (1 - d) / d * w * 1.5 * dt; q.vx += ax * u * .5; q.vy += ay * u; } }
    q.x += q.vx * dt; q.y = clamp(q.y + q.vy * dt, H * .1, H * .8); q.beat += dt * (.75 + Math.min(1.1, Math.hypot(q.vx, q.vy) / (w * .7)));
    if (q.turn > 0) { q.turn -= dt / (SPIN * (q.led ? .5 : .72)); if (q.turn <= 0) { q.turn = 0; q.face = q.want; } }
    else { const to = look || (Math.abs(q.vx) > w * .07 && Math.abs(dx) > w * .1 ? Math.sign(q.vx) : q.face); if (to !== q.face) { q.want = to; q.turn = 1; } }
  }
  // 둘이 노는 모양: 자리와 보는 쪽을 정한다. s는 -1과 1, u는 지난 시간
  const DANCE = {
    ring: (s, u, C) => { const a = u * 1.25 + (s > 0 ? 0 : Math.PI); return [C.x + Math.cos(a) * C.L * .68, C.y + Math.sin(a) * C.L * .44, -Math.sin(a) > 0 ? 1 : -1]; },
    meet: (s, u, C) => [C.x + s * C.L * (.47 + .04 * Math.sin(u * 2)), C.y + Math.sin(u * 1.5 + s) * C.L * .06, -s],
    side: (s, u, C) => { const w = Math.min(C.W * .5 - C.L * .5, C.L * .9), a = u * .85; return [C.x + Math.sin(a) * w - Math.sign(Math.cos(a)) * s * C.L * .12, C.y + s * C.L * .3, Math.cos(a) > 0 ? 1 : -1]; },
    chase: (s, u, C) => { const a = u * 1.05 - (s > 0 ? 1.45 : 0), w = Math.min(C.W * .5 - C.L * .68, C.L * 1.15); return [C.x + Math.sin(a) * w, C.y - Math.sin(a * 2) * C.L * .34, Math.cos(a) > 0 ? 1 : -1]; } };

  // ---------- 장면 그림. front가 거짓이면 베타 뒤, 참이면 앞에 그린다. c: { W, H, k, u 지난 시간, A 진하기, x, y 가운데, L 베타 길이 } ----------
  const kit = () => Myth.kit, P0 = (g, n, x, y, z, o) => kit().pic(g, n, x, y, z, o), h1 = i => (Math.sin(i * 127.1 + 3.7) * 43758.5453 % 1 + 1) % 1;
  const wash = (g, c, col, a) => { g.globalAlpha = c.A * a; g.fillStyle = col; g.fillRect(0, 0, c.W, c.H); g.globalAlpha = 1; };
  const glow = (g, x, y, r, col, a) => { if (a > .01) { g.globalAlpha = 1; kit().glowAt(g, x, y, r, col, a); } };
  // 떠다니는 그림들. way 1은 내려가고 -1은 올라간다. 앞뒤로 반씩 나눠 그린다
  function drift(g, c, front, n, way, speed, draw, wind = 0) { for (let i = 0; i < n; i++) { if (i % 2 === (front ? 0 : 1)) continue; const p = h1(i), y = (h1(i + 40) + c.u * speed * (.7 + p * .6)) % 1, x = ((h1(i + 80) + Math.sin(c.u * .7 + i * 2) * .04 + c.u * wind) % 1 + 1) % 1, Y = way > 0 ? y : 1 - y; draw(x * c.W, (Y * 1.2 - .1) * c.H, i, p, c.A * Math.min(1, Math.sin(y * Math.PI) * 2.2)); } }
  // 둘레를 도는 그림들
  const orbit = (g, c, front, n, r, spin, draw) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + c.u * spin; if (Math.sin(a) > 0 !== !!front) continue; draw(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * .5, i, 1 + Math.sin(a) * .15); } };
  const grow = (c, at, t = .8) => ease(clamp((c.u - at) / t, 0, 1));
  const FX = {
    tide(g, c, f) { if (!f) { wash(g, c, '#16305a', .42); const y = c.y - c.L * .92, r = c.L * .5 * grow(c, .5, 1.4); glow(g, c.x, y, c.L * 1.5, '255,246,206', .62 * c.A); MythArt.pic(g, 'fullmoon', c.x, y, r, { a: c.A }); for (let i = 0; i < 8; i++) P0(g, 'star', h1(i + 5) * c.W, (.05 + h1(i + 25) * .26) * c.H, (12 + h1(i) * 8) * c.k, { a: c.A * (.4 + .4 * Math.sin(c.u * 1.8 + i * 2)), rot: i }); } const z = c.L * (f ? 1.05 : .82), y = c.y + c.L * (f ? 1.3 : 1.12) - c.L * .32 * grow(c, 1.4, 3.4), v = f ? 22 : -15; for (let i = -1; i <= Math.ceil(c.W / (z * .72)); i++) { const x = i * z * .72 + ((c.u * v * c.k) % (z * .72) + z * .72) % (z * .72); P0(g, 'wave', x, y + Math.sin(c.u * 1.5 + i) * 7 * c.k, z, { a: c.A * grow(c, .8) * (f ? .92 : .7), sx: f ? 1 : -1 }); } drift(g, c, f, 5, -1, .08, (x, y, i, p, a) => P0(g, 'shell', x, y, (26 + p * 12) * c.k, { a, rot: Math.sin(c.u + i) * .5 })); },
    ribbon(g, c, f) { if (!f) { wash(g, c, '#ffe9d2', .16); glow(g, c.x + c.side * c.L * .5, c.y, c.L, '255,250,226', .45 * c.A); glow(g, c.x - c.side * c.L * .5, c.y, c.L, '214,66,84', .34 * c.A); P0(g, 'halo', c.x, c.y - c.L * (.62 + .03 * Math.sin(c.u * 2)), c.L * .5 * grow(c, 1.6), { a: c.A }); } drift(g, c, f, 9, 1, .10, (x, y, i, p, a) => P0(g, 'feather', x, y, (34 + p * 20) * c.k, { a, rot: Math.sin(c.u * 1.4 + i) * .8 })); if (f) for (let i = 0; i < 3; i++) { const q = (c.u * .4 + i / 3) % 1; if (c.u < 2) break; g.save(); g.globalAlpha = c.A * Math.sin(q * Math.PI); g.translate(c.x + Math.sin(q * 5 + i) * 9 * c.k, c.y - c.L * .2 - q * c.L * .6); Pics.draw(g, 'heart2', 26 * c.k); g.restore(); } },
    spa(g, c, f) { if (!f) { glow(g, c.W * .12, c.y, c.W * .7, '150,214,246', .5 * c.A); glow(g, c.W * .88, c.y, c.W * .7, '255,146,70', .5 * c.A); } drift(g, c, f, 14, -1, .13, (x, y, i, p, a) => { glow(g, x, y, (46 + p * 46) * c.k, '255,252,246', .3 * a); art(g, 'steam', x, y, (40 + p * 34) * c.k, { a: a * .72, rot: Math.sin(c.u * .8 + i) * .2, flip: i % 3 === 0 }); }); },
    bow(g, c, f) { if (!f) { const r = Math.min(c.W * .46, c.H * .3), e = grow(c, 1.8, 2.2); wash(g, c, '#eaf6ff', .13); if (e > 0) { g.save(); g.beginPath(); g.moveTo(c.x, c.y + r * .4); g.arc(c.x, c.y + r * .4, r * 1.3, Math.PI * .96, Math.PI * (.96 + 1.08 * e)); g.clip(); art(g, 'rainbow', c.x, c.y + r * .4, r * 2, { a: c.A * .8, ay: 1 }); g.restore(); } for (const s of [-1, 1]) P0(g, 'cloud', c.x + s * r * .86, c.y + r * .36, r * .62, { a: c.A * (s < 0 ? grow(c, 1.2) : grow(c, 3.2)) }); } const wet = clamp(1 - (c.u - 2.2) / 1.6, 0, 1); if (wet > 0) drift(g, c, f, 12, 1, .55, (x, y, i, p, a) => P0(g, 'drop', x, y, (17 + p * 9) * c.k, { a: a * wet })); },
    wish(g, c, f) { if (!f) { wash(g, c, '#10183f', .46); for (let i = 0; i < 9; i++) P0(g, 'star', h1(i + 5) * c.W, (.08 + h1(i + 25) * .34) * c.H, (13 + h1(i) * 9) * c.k, { a: c.A * (.45 + .4 * Math.sin(c.u * 1.8 + i * 2)), rot: i }); } for (let i = 0; i < 8; i++) { if (i % 2 === +f) continue; const q = (c.u * .42 + h1(i + 60)) % 1.6; if (q > 1) continue; const x = c.W * (1.15 - q * 1.35 + (h1(i + 90) - .5) * .5), y = c.H * (.02 + h1(i + 30) * .3 + q * .5), a = c.A * Math.sin(q * Math.PI); art(g, 'comet', x, y, (92 + h1(i + 12) * 40) * c.k, { a, ax: .18, ay: .78, rot: .66 - Math.atan2(c.H * .5, c.W * 1.35) }); } },
    nectar(g, c, f) { if (!f) { wash(g, c, '#ffdf9e', .14); [[-.95, -.42, 1.5], [.98, -.3, 2], [-.75, .62, 2.5], [.8, .66, 3], [0, -.85, 3.5]].forEach(([x, y, t], i) => P0(g, 'peony', clamp(c.x + x * c.L, 40 * c.k, c.W - 40 * c.k), c.y + y * c.L, c.L * .62 * grow(c, t, 1.1), { a: c.A, rot: Math.sin(c.u * .8 + i) * .12 })); } drift(g, c, f, 10, 1, .11, (x, y, i, p, a) => P0(g, 'petal', x, y, (20 + p * 14) * c.k, { a, rot: c.u * .8 + i })); if (f) { const d = grow(c, 2.4), s = Math.sin(c.u * 1.6) * .16; P0(g, 'comb', c.x, c.y - c.L * 1.02 + (1 - d) * -60 * c.k, c.L * .62, { a: c.A * d, rot: s, ay: .1 }); } },
    pond(g, c, f) { if (!f) { wash(g, c, '#2c6a4a', .2); for (let i = 0; i < 4; i++) { const x = c.W * (.12 + i * .25), z = g.createLinearGradient(x, 0, x + 40, c.H * .7); z.addColorStop(0, 'rgba(228,250,190,.34)'); z.addColorStop(1, 'rgba(228,250,190,0)'); g.globalAlpha = c.A * (.7 + .3 * Math.sin(c.u + i)); g.fillStyle = z; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 34 * c.k, 0); g.lineTo(x + 96 * c.k, c.H * .7); g.lineTo(x - 14 * c.k, c.H * .7); g.fill(); } } const y = c.y + c.L * .92; [[-.3, .06, 1.4, .5], [.31, .02, 2, .44], [0, .16, 2.6, .66]].forEach(([x, dy, t, z], i) => { if ((i === 2) !== f) return; const X = c.x + x * c.W, Y = y + dy * c.L + Math.sin(c.u * 1.2 + i) * 3 * c.k, e = grow(c, t, 1.3), Z = c.L * z; P0(g, 'leaf', X, Y, Z * 1.5, { a: c.A, sy: .36 }); P0(g, 'bud', X, Y, Z * .72, { a: c.A * (1 - e), ay: 1 }); P0(g, 'lotus', X, Y + 4 * c.k, Z * (.6 + .4 * e), { a: c.A * e, ay: .9 }); }); },
    thread(g, c, f) {
      const e = grow(c, 1.3, 3.4), w = c.L * 1.95, h = w * 36 / 116, X = c.x - w / 2, Y = c.y - c.L * .62 + Math.sin(c.u * .9) * 4 * c.k, K = [[0, .55], [.28, .05], [.46, 1], [.73, .12], [1, .5]], pt = t => { let i = 0; while (i < 3 && t > K[i + 1][0]) i++; const [a, b] = [K[i], K[i + 1]], q = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); return [X + w * t, Y - h / 2 + h * mix(a[1], b[1], (1 - Math.cos(q * Math.PI)) / 2)]; };
      if (!f) { wash(g, c, '#fff0dc', .12); [[2.2, .28], [3, .52], [3.8, .73]].forEach(([t, u], i) => { const p = pt(u); P0(g, 'plum', p[0], p[1] - 20 * c.k, c.L * .3 * grow(c, t), { a: c.A, rot: c.u * .3 + i }); }); return; }
      art(g, 'thread', c.x, Y, w, { a: c.A, to: e }); const p = pt(e); P0(g, 'needle', p[0], p[1], c.L * .32 * (e < 1 ? 1 : 0), { a: c.A, rot: .4 }); const q = pt(0); P0(g, 'yarn', q[0] - 8 * c.k, q[1], c.L * .34, { a: c.A, rot: -c.u * (e < 1 ? 2.4 : .2) }); },
    box(g, c, f) { if (!f) { wash(g, c, '#f3c98c', .16); [['gear1', -.62, -.42, .82, 1], ['gear2', .1, -.72, .6, -1.36], ['gear3', .68, -.3, .7, 1.17]].forEach(([n, x, y, z, v], i) => P0(g, n, c.x + x * c.L, c.y + y * c.L, c.L * z * grow(c, .8 + i * .4), { a: c.A * .85, rot: c.u * .55 * v })); return; } for (let i = 0; i < 6; i++) { const q = (c.u * .2 + i / 6) % 1; g.save(); g.globalAlpha = c.A * Math.sin(q * Math.PI); g.translate(c.x + (h1(i) - .5) * c.W * .8 + Math.sin(c.u * 1.5 + i) * 12 * c.k, c.y + c.L * .8 - q * c.L * 2); g.rotate(Math.sin(c.u * 1.3 + i) * .25); Pics.draw(g, 'note1', 32 * c.k); g.restore(); } },
    fair(g, c, f) { if (!f) { wash(g, c, '#ffe0ec', .13); { const n = Math.max(1, Math.round(c.W / (c.k * 330))), w = c.W / n; for (let r = 0; r < 2; r++) for (let i = 0; i < n + r; i++) art(g, 'flags', (i + (r ? 0 : .5)) * w, c.H * (r ? .1 : .16) , w * 1.03, { a: c.A, ay: .1, flip: r === 1, rot: Math.sin(c.u * 1.1 + i + r) * .012 }); } } orbit(g, c, f, 4, c.L * 1.05, .7, (x, y, i, z) => { if (i % 2) P0(g, 'candy', x, y, c.L * .46 * z, { a: c.A, rot: Math.sin(c.u * 1.5 + i) * .2 }); else art(g, 'melon', x, y, c.L * .4 * z, { a: c.A, rot: Math.sin(c.u * 1.3 + i) * .3 }); }); },
    boat(g, c, f) { if (!f) { wash(g, c, '#ece4d2', .32); { const w = Math.min(c.W * .74, c.L * 2.1), side = (c.W - w) / 2; for (let i = 0; i < 4; i++) brush(g, 'ink', c.x + (i % 2 ? 1 : -1) * side * .72, c.y + (i - 1.35) * c.L * .62, w, { a: c.A * .32, flip: i % 2 === 1, to: grow(c, .6 + i * .5, 1.6) }); } } for (let i = 0; i < 6; i++) { if (i % 2 === +f) continue; const q = (c.u * .13 + h1(i)) % 1; P0(g, 'paperfish', (q * 1.3 - .15) * c.W, c.y + (h1(i + 9) - .5) * c.L * 2 + Math.sin(c.u * 2 + i) * 8 * c.k, (44 + h1(i + 4) * 22) * c.k, { a: c.A, rot: Math.sin(c.u * 3 + i) * .1 }); } },
    chest(g, c, f) { if (!f) { wash(g, c, '#1d3a44', .2); ['198,240,226', '244,206,232', '206,214,252', '255,238,196'].forEach((col, i) => { const a = c.u * .6 + i * TAU / 4; glow(g, c.x + Math.cos(a) * c.L * .75, c.y + Math.sin(a) * c.L * .45, c.L * .85, col, .42 * c.A); }); P0(g, 'pearl', c.x, c.y + c.L * .86, c.L * .8 * grow(c, 1.2, 1.2), { a: c.A }); return; } orbit(g, c, 1, 6, c.L * 1.05, .5, (x, y, i, z) => P0(g, 'plum', x, y, c.L * .24 * z, { a: c.A * .95, rot: c.u * .5 + i })); },
    light(g, c, f) { if (!f) { wash(g, c, '#1a1c4a', .34); [['120,226,206', 0], ['150,170,250', 1.4], ['214,150,232', 2.8]].forEach(([col, p], j) => { for (let i = 0; i < 26; i++) { const y = c.H * (.10 + j * .07) + Math.sin(i * .32 + c.u * .8 + p) * c.H * .045, h = c.H * (.26 + .07 * Math.sin(i * .7 + c.u + p)), z = g.createLinearGradient(0, y, 0, y + h); z.addColorStop(0, `rgba(${col},0)`); z.addColorStop(.25, `rgba(${col},.38)`); z.addColorStop(1, `rgba(${col},0)`); g.globalAlpha = c.A; g.fillStyle = z; { const X = Math.round((i - .5) / 25 * c.W), Z = Math.round((i + .5) / 25 * c.W); g.fillRect(X, y, Z - X, h); }; } }); P0(g, 'window', c.x, c.y, c.L * 1.55 * grow(c, 1.2, 1.4), { a: c.A * .5, rot: c.u * .16 }); return; } [['236,84,96', 0], ['84,130,240', 2.1], ['248,190,80', 4.2]].forEach(([col, p]) => glow(g, c.x + Math.cos(c.u * .5 + p) * c.L * .95, c.y + c.L * .5 + Math.sin(c.u * .7 + p) * c.L * .3, c.L * .5, col, .32 * c.A)); },
    cloud(g, c, f) { if (!f) { wash(g, c, '#dfe8ee', .24); glow(g, c.x, c.y, c.L * .9, '255,216,120', .8 * c.A * grow(c, 1)); art(g, 'orb', c.x, c.y, c.L * .32 * grow(c, 1), { a: c.A, rot: c.u * .3 }); } for (let i = 0; i < 8; i++) { if (i % 2 === +f) continue; const q = (h1(i + 3) + c.u * .05 * (i % 4 < 2 ? 1 : -1) + 2) % 1; P0(g, 'cloud', (q * 1.5 - .25) * c.W, c.y + ((i / 7) * 2 - .9) * c.L * .95, (120 + h1(i) * 70) * c.k, { a: c.A * (f ? .62 : .85) }); } },
    lamp(g, c, f) { if (!f) wash(g, c, '#0e1c3a', .5); if (!f) for (const z of [false, true]) drift(g, c, z, 10, -1, .075, (x, y, i, p, a) => { const z = (36 + p * 24) * c.k; glow(g, x, y, z * 1.5, '255,176,84', .55 * a); P0(g, 'lampon', x, y, z, { a, rot: Math.sin(c.u + i) * .08 }); }); for (let i = 0; i < 12; i++) { if (i % 2 === +f) continue; const a = c.u * (.3 + h1(i) * .3) + i; glow(g, c.x + Math.cos(a) * c.W * .42 * (.4 + h1(i + 7) * .6), c.y + Math.sin(a * 1.3) * c.L * .95, 17 * c.k, '206,255,130', c.A * (.45 + .45 * Math.sin(c.u * 2 + i * 2))); } },
    sea(g, c, f) { if (!f) wash(g, c, '#2aa0b4', .2); const n = 4; for (let r = 0; r < 2; r++) { if (r !== +f) continue; const z = c.L * (f ? 1.05 : .8), y = c.y + c.L * (f ? 1.02 : .78), v = f ? 34 : -22; for (let i = -1; i <= Math.ceil(c.W / (z * .72)); i++) { const x = i * z * .72 + ((c.u * v * c.k) % (z * .72) + z * .72) % (z * .72); P0(g, 'wave', x, y + Math.sin(c.u * 1.8 + i) * 7 * c.k, z * grow(c, .4 + r * .5), { a: c.A * (f ? .95 : .75), sx: f ? 1 : -1 }); } } drift(g, c, f, n, -1, .12, (x, y, i, p, a) => P0(g, 'shell', x, y, 30 * c.k, { a, rot: Math.sin(c.u + i) * .5 })); },
    seed(g, c, f) { if (!f) { wash(g, c, '#e6f6b8', .17); P0(g, 'puff', c.W * .14, c.H * .8, c.L * 1.1, { a: c.A, rot: .12 + Math.sin(c.u * 1.8) * .07, ay: .98 }); P0(g, 'puff', c.W * .88, c.H * .82, c.L * .85, { a: c.A, rot: .1 + Math.sin(c.u * 1.8 + 1) * .07, ay: .98 }); } drift(g, c, f, 13, -1, .07, (x, y, i, p, a) => P0(g, 'seed', x, y, (30 + p * 18) * c.k, { a, rot: .45 + Math.sin(c.u * 1.5 + i) * .25 }), .1); },
    dusk(g, c, f) { if (!f) { const z = g.createLinearGradient(0, 0, 0, c.H); z.addColorStop(0, 'rgba(116,74,140,.5)'); z.addColorStop(.45, 'rgba(238,120,82,.48)'); z.addColorStop(.75, 'rgba(255,190,96,.3)'); z.addColorStop(1, 'rgba(255,190,96,0)'); g.globalAlpha = c.A; g.fillStyle = z; g.fillRect(0, 0, c.W, c.H); glow(g, c.x, c.y - c.L * .1, c.L * 1.3, '255,206,120', .6 * c.A); } drift(g, c, f, 15, 1, .09, (x, y, i, p, a) => art(g, 'leaf' + (i % 3 + 1), x, y, (24 + p * 16) * c.k, { a, rot: Math.sin(c.u * 1.3 + i * 1.7) * .9 + i }), .03); },
    storm(g, c, f) { if (!f) { wash(g, c, '#18233e', .5); const hit = c.u > 1.9 ? (c.u - 1.9) % 1.7 : 9, b = Math.max(0, 1 - hit / .9); if (b > 0) { const n = (c.u - 1.9) / 1.7 | 0, x0 = c.W * [.28, .7, .45][n % 3]; glow(g, x0, c.H * .3, c.L * 2, '255,244,190', .36 * b * c.A); MythArt.pic(g, 'bolt', x0, c.H * .13, c.L * 1.25, { a: c.A * Math.min(1, b * 1.6), ay: 0, sx: n % 2 ? -1 : 1, tint: '#ffe88a' }); } [[.16, .11, 210], [.52, .07, 250], [.86, .12, 220]].forEach(([x, y, z], i) => P0(g, 'cloud', c.W * x + Math.sin(c.u * .5 + i) * 10 * c.k, c.H * y, z * c.k, { a: c.A * .6 })); return; } drift(g, c, 1, 22, 1, .85, (x, y, i, p, a) => P0(g, 'drop', x, y, (15 + p * 9) * c.k, { a: a * .95, rot: .14 })); } };


  // ---------- 화면 ----------
  function open(first, after) {
    if (!on()) return toast('환상의 베타를 만나면 갈 수 있어요'); const fresh = !D().day; { const m = (D().moved || []).filter(met); delete D().moved; D().in = [...m, ...here().filter(id => !m.includes(id))].slice(0, room()); } if (fresh) { D().day = S().day; const L = [...new Set([...D().in, ...all()])]; D().in = L.length < 2 ? L : [L[0], L.find(id => id !== L[0] && !SCENES.some(x => x.two.includes(id) && x.two.includes(L[0]))) || L[1]]; } if (typeof first === 'string' && met(first) && !D().in.includes(first)) call(first); Core.save();
    const c = el('canvas', { class: 'dreamsea', role: 'img' }), goal = el('button', { type: 'button', class: 'dreamgoal', onclick: () => { Sound.page(); Book.open('photo', 'dream', () => {}); } }), snap = el('button', { type: 'button', class: 'round dreamcam', 'aria-label': '사진 찍기', onclick: () => photo() }, icon('camera')), say = el('div', { class: 'dreamsay', 'aria-live': 'polite' }), pick = el('div', { class: 'dreampick' }), box = el('div', { class: 'dreambox' }, c, goal, snap, say);
    const p = sheet('환상의 정원', [box, pick], { full: true, onclose: () => { came.delete(repaint); alive = null; after ? after() : (Home.ui(), sheets.length && BookArt.watch(sheets.at(-1).box)); } }); p.el.classList.add('dream'); const life = alive = {};
    let W = 0, H = 0, d = 1, g = c.getContext('2d'), bg = null, fx = null, P = [], run = null, rest = 3.2, drop = null, stale = 1; const repaint = () => { stale = 1; }; came.add(repaint); image('keep'); image('fx'); Sound.ambient && Sound.hold && Sound.hold('lake', p.el);
    const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h || w === W && h === H) return; const old = [W, H]; W = w; H = h; d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(W * d); c.height = Math.round(H * d); fx = kit().put; const L = len(); for (const q of P) { if (old[0]) { q.x *= W / old[0]; q.y *= H / old[1]; q.gx = q.x; q.gy = q.y; } measure(q, L); } stale = 1; };
    const len = () => clamp(Math.min(W * .36, H * (W > H ? .32 : .27)) * (room() > 4 ? .9 : 1), 96, 230), centre = () => ({ x: W / 2, y: H * .4, L: len(), W, H, k: len() / 135 });
    function paintBack() { stale = 0; bg = bg || document.createElement('canvas'); bg.width = c.width; bg.height = c.height; const x = bg.getContext('2d'); x.scale(d, d); backdrop(x, W, H, drop && drop.x.id); }
    function add(id, from) { const L = len(), q = shoal({ id, x: from ? (R() < .5 ? -L * .4 : W + L * .4) : rnd(L * .6, W - L * .6), y: rnd(H * .22, H * .55), face: R() < .5 ? 1 : -1 }); if (from) q.face = q.want = q.x < 0 ? 1 : -1; measure(q, L); q.gx = clamp(q.x, L * .7, W - L * .7); q.wait = from ? 1.5 : 0; P.push(q); return q; }
    const leave = id => { const q = P.find(q => q.id === id && !q.out); if (q) { q.out = 1; q.led = 0; } }, live = () => P.filter(q => !q.out);
    // ----- 장면 -----
    const next = () => run || drop || sheets.at(-1) !== p ? null : SCENES.find(x => !got(x.id) && both(x) && x.two.every(id => live().some(q => q.id === id && q.swim.length === N)));
    function play(x) { const two = x.two.map(id => live().find(q => q.id === id)); if (two.some(q => !q)) return; run = { x, two, u: 0, fresh: !got(x.id), snap: null, rung: 0 }; two.sort((a, b) => a.x - b.x); two.forEach((q, i) => { q.led = i ? 1 : -1; q.look = 0; }); say.textContent = ''; bubble = null; Sound.glow(1); if (x.id === 'storm') MythArt.ready('bolt'); }
    function finish() { const r = run; run = null; rest = rnd(22, 34); r.two.forEach(q => { q.led = 0; q.fast = 1; q.wait = 0; }); if (r.fresh && find(r.x)) reveal(r); }
    function reveal(r) {
      const x = r.x, i = at(x.id), n = count(), wider = ROOM.some(z => z[0] === n && n), last = n === SCENES.length; drop = { x, t: -1 }; Sound.win(2); Sound.buzz(20); goals();
      const q = sheet('새 장면을 봤어요!', [r.snap ? el('div', { class: 'dreamshot' }, r.snap) : null, el('b', { class: 'center', style: 'font-size:18px' }, x.name), el('p', { class: 'center' }, x.text), el('div', { class: 'tiles c3 mid' }, Easy.loot(token(i, 62), x.keep, '+1'), wider ? Easy.loot('family', `${room()}마리까지`, '+1', 1) : null), last ? el('p', { class: 'center' }, el('b', {}, '모든 장면을 보았어요. 정원이 다 채워졌어요!')) : null], { tap: 1, foot: [r.snap ? btn('사진첩에 넣기', () => { const pic = r.snap; q.close(); Book.keep(pic, x.name); }, 'sub') : null, btn('정원에 놓기', () => q.close(), r.snap ? '' : 'wide')].filter(Boolean), onclose: () => { drop = { x, t: 0 }; stale = 1; Sound.plop(); } });
    }
    function photo() { if (!W) return; Book.keep(crop(0, 0, W, H, Math.min(720, c.width)), '환상의 정원'); }
    function crop(x, y, w, h, to) { const o = document.createElement('canvas'), k = c.width / W; o.width = Math.round(to); o.height = Math.round(to * h / w); const a = o.getContext('2d'); a.imageSmoothingEnabled = true; a.imageSmoothingQuality = 'high'; a.drawImage(c, x * k, y * k, w * k, h * k, 0, 0, o.width, o.height); return o; }
    // ----- 말풍선: 어울리는 친구가 남아 있으면 그 장면의 기념품을 떠올린다 -----
    let bubble = null, muse = 5; const wish = id => SCENES.find(x => !got(x.id) && x.two.includes(id) && met(x.two.find(k => k !== id))) || SCENES.find(x => !got(x.id) && x.two.includes(id)), think = (q, long) => { const x = wish(q.id); bubble = { q, x, t: long || 3.6 }; return x; };
    function drawBubble(dt) {
      if (!bubble) return; const b = bubble, q = b.q; if ((b.t -= dt) <= 0 || q.out || !P.includes(q)) { bubble = null; return; } const z = 58 * clamp(W / 390, .9, 1.25), a = clamp(b.t * 3, 0, 1), high = q.y - q.h * .5 - z < 58, x = clamp(high ? q.x + (q.x < W / 2 ? 1 : -1) * (q.L * .5 + z * .6) : q.x + q.face * q.L * .3, z * .7, W - z * .7), y = high ? Math.max(58 + z * .5, q.y - z * .3) : q.y - q.h * .5 - z * .5;
      g.save(); g.globalAlpha = a; g.fillStyle = '#fffaf0'; g.strokeStyle = 'rgba(90,66,48,.55)'; g.lineWidth = 1.5; const dot = (X, Y, r) => { g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); g.stroke(); }; dot(x - z * .12, y + z * .62, z * .07); dot(x - z * .04, y + z * .5, z * .1); dot(x, y, z * .5); if (b.x) keepsake(g, at(b.x.id), x, y + z * .38, z * .8); else { g.translate(x, y); Pics.draw(g, 'heart2', z * .5); } g.restore();
    }
    // ----- 손 -----
    c.addEventListener('pointerdown', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; p.box.querySelectorAll('.hand').forEach(h => h.remove()); if (run) { run.u = Math.max(run.u, 1.2); return; }
      const q = live().map(q => [Math.hypot((q.x - x) / (q.L * .5), (q.y - y) / (q.L * .4)), q]).sort((a, b) => a[0] - b[0])[0];
      if (q && q[0] < 1) { const f = q[1]; f.look = 3.4; f.gx = f.x; f.gy = f.y; Sound.love(); { const pet = D().pet ||= {}; if (pet[f.id] !== S().day) { pet[f.id] = S().day; Core.love(f.f, 2); Core.save(); } } const w = think(f), who = f.f.name || Genes.MYTH[f.id].name, pal = w && w.two.find(k => k !== f.id); tell(w ? `${who} · ${met(pal) ? '이 친구와 놀고 싶어요' : '못 만난 친구를 기다려요'}` : `${who} · 정원이 마음에 들어요`, f.f); return; }
      const k = SCENES.map((s, i) => [s, ...place(i, W, H)]).filter(([s, X, Y, z]) => got(s.id) && Math.abs(x - X) < z * .5 && y < Y + 4 && y > Y - z).sort((a, b) => b[2] - a[2])[0];
      if (k) return again(k[0]);
      Sound.drip && Sound.drip(); rings.push({ x, y, t: 0 }); live().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).forEach((f, i) => { f.look = 0; f.gx = clamp(x + [0, -1, 1, -.6, .6, 0][i] * f.L * .8, f.L * .5, W - f.L * .5); f.gy = clamp(y + [0, .3, -.3, -.7, .7, .9][i] * f.L * .7, H * .17, H * .62); f.wait = 2.6 + i * .3; });
    });
    // 기념품을 누르면 그 장면의 둘을 불러 다시 본다
    function again(x) { Sound.tap(); if (!both(x)) { const was = [...D().in]; invite(x.two); sync(was); } tell(x.name); later = x; }
    let later = null, told = 0; const rings = [], tell = (t, f) => { say.replaceChildren(f ? el('button', { type: 'button', 'aria-label': `${nameOfFish(f)} 정보`, onclick: () => { Sound.tap(); say.replaceChildren(); info(f, () => { tray(); }); } }, el('span', {}, t), icon('pen')) : t); told = f ? 5 : 3; };
    function sync(was) { was.filter(id => !D().in.includes(id)).forEach(leave); D().in.filter(id => !live().some(q => q.id === id)).forEach(id => add(id, 1)); tray(); }
    // ----- 아래 줄: 만난 아이들 -----
    function tray() {
      const L = all(), Y = pick.scrollLeft; say.dataset.none = D().in.length ? '' : 1; pick.replaceChildren(...L.map(id => { const own = Core.mythOf(id), nm = own.name || Genes.MYTH[id].name.replace(' 베타', ''), in_ = D().in.includes(id); return el('button', { type: 'button', class: 'dreamone', 'aria-pressed': String(in_), 'aria-label': `${nm} ${in_ ? '쉬게 하기' : '부르기'}`, onclick: () => { if (run) return; const was = [...D().in], out = call(id); D().in.includes(id) ? Sound.plop() : Sound.tap(); sync(was); if (out && out !== id && !S().tips.dream) { S().tips.dream = 1; tell('먼저 온 친구는 쉬러 갔어요'); } } }, BookArt.stamp('myth:' + id, false, nm, 128, 96), el('span', {}, nm)); }), L.length < 2 ? el('p', { class: 'muted dreammore' }, '환상의 베타를 더 만나면 함께 놀 수 있어요') : ''); pick.scrollLeft = Y; BookArt.watch(p.box); goals();
      c.setAttribute('aria-label', `환상의 정원. ${D().in.map(id => Genes.MYTH[id].name).join(', ') || '아무도 없어요'}`);
    }
    function goals() { goal.replaceChildren(pict('star'), el('b', {}, `${count()}/${SCENES.length}`)); goal.setAttribute('aria-label', `정원의 장면 ${count()} / ${SCENES.length}`); }
    size(); D().in.forEach(id => add(id)); tray(); { const b = pick.querySelector('[aria-pressed=true]'); if (b) pick.scrollLeft += b.getBoundingClientRect().left - pick.getBoundingClientRect().left - 14; } const hint = () => { const x = ready()[0]; if (x && !both(x)) { tell(`귀띔 : ${x.hint}`); told = 20; return 1; } }; if (hint()) rest = 14;   // 볼 수 있는 장면이 있으면 누구를 부를지 먼저 귀띔하고, 찾을 때까지 다시 알려 준다. 본 장면은 조금 뒤에 다시 한다
    if (fresh) setTimeout(() => { if (alive === life) sheet('꿈속의 물 정원', [el('div', { class: 'row', style: 'justify-content:center' }, token(5, 72), token(2, 72), token(7, 72)), el('p', { class: 'center' }, '신비한 아이들은 모두 여기서 함께 살아요. 어울리는 둘이 놀면 특별한 장면이 펼쳐져요.'), el('p', { class: 'muted center' }, '어항 속 베타는 한 마리씩 살아요.')], { tap: 1, foot: [btn('좋아요', () => sheets.at(-1).close(), 'wide')] }); }, 500);
    Games.run(c, dt => {
      if (alive !== life) return; size(); if (!W) return; const top = sheets.at(-1) === p; if (!top && !stale) return; 
      const T0 = performance.now(); while (bake(P) && performance.now() - T0 < 7); if (stale) paintBack();
      // 장면이 흐르는 동안
      let C = null; if (run) { const r = run; r.u += dt; C = { ...centre(), side: r.two.find(q => q.id === r.x.two[0]).led, u: r.u, A: clamp(Math.min(r.u / 1.2, (TIME - r.u) / 1.1), 0, 1) }; r.two.forEach(q => { const [x, y, f] = DANCE[r.x.dance](q.led, r.u, C); q.gx = x; q.gy = y; q.fast = r.u < 1.6 ? 3.4 : 3; q.toward = r.u > 1 ? f : 0; }); for (const [t, n] of [[1.4, 3], [2.4, 5], [3.4, 8]]) if (r.u > t && r.rung < t) { r.rung = t; Sound.glow(n); } }
      let seat = 0; for (const q of P) { if (C && !q.led && !q.out) { const n = seat++, m = W > H; q.gx = n % 2 ? W - q.L * (m ? .7 : .62) : q.L * (m ? .7 : .62); q.gy = m ? H * (n > 1 ? .72 : .42) : Math.min(H * .7, C.y + q.L * 1.5) + (n > 1 ? q.L * .62 : 0); q.fast = 2; q.shy = 1; q.wait = 1; } if (!C && q.shy) { q.shy = 0; q.fast = 1; } swim(q, live(), dt, W, H, q.led ? q.toward : C && !q.led && Math.abs(q.gx - q.x) < q.L * .3 ? (q.x < W / 2 ? 1 : -1) : 0); }
      P = P.filter(q => !q.out || q.a > 0 || (q.swim.concat(q.spin).forEach(i => { i.width = 0; }), false));
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(bg, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); if (!wideArt(W, H) && image('garden').ok) { const f = frame(W, H); Scenes.unveil(g, 'myth-garden', () => Scenes.mist(g, 'myth-garden', f.x, f.y, f.w, f.h)); }
      if (C) fx(g, a => FX[run.x.id](a, C, false)); const order = [...P].sort((a, b) => (a.led ? 1 : 0) - (b.led ? 1 : 0) || a.near - b.near || a.y - b.y); order.forEach(q => put(g, q)); if (C) fx(g, a => FX[run.x.id](a, C, true));
      for (let i = rings.length; i--;) { const o = rings[i]; if ((o.t += dt * 1.5) > 1) { rings.splice(i, 1); continue; } g.globalAlpha = (1 - o.t) * .8; g.strokeStyle = '#f2fcff'; g.lineWidth = 2; g.beginPath(); g.ellipse(o.x, o.y, 40 * o.t, 17 * o.t, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
      // 새 기념품이 톡 내려앉는다
      if (drop && drop.t >= 0) { drop.t += dt; const [x, y, z] = place(at(drop.x.id), W, H), u = clamp(drop.t / .55, 0, 1), b = u < 1 ? 0 : Math.sin(Math.min(1, (drop.t - .55) / .35) * Math.PI) * .12; keepsake(g, at(drop.x.id), x, y - (1 - u * u) * H * .35, z, { a: u, sx: 1 + b, sy: 1 - b }); if (drop.t > .95) { drop = null; stale = 1; rest = 12; } }
      drawBubble(dt); if (told > 0 && (told -= dt) <= 0) say.textContent = ''; if (!run && !drop && top && !say.textContent) hint();
      if (run && !run.snap && run.u > (/chase|side/.test(run.x.dance) ? 3.7 : 5.2)) { const w = Math.min(W, C.L * 3), h = w * .78;   // 둘이 함께 가운데에 있는 때에 찍는다
        run.snap = crop(clamp(C.x - w / 2, 0, W - w), clamp(C.y - h * (run.x.up || .42), 0, H - h), w, h, 660); } if (run && run.u > TIME) finish();
      if (!run && top) {
        if (later) { if (later.two.every(id => live().some(q => q.id === id && q.a >= 1 && q.swim.length === N))) { const x = later; later = null; play(x); } }
        else { const x = next(); if (x) { if ((rest = Math.min(rest, 2.4) - dt) < 0) play(x); } else if ((rest -= dt) < 0) { rest = rnd(22, 34); const L = SCENES.filter(x => got(x.id) && both(x)); if (L.length) play(L[R() * L.length | 0]); } }
        if (!run && !bubble && (muse -= dt) < 0) { muse = rnd(9, 14); const L = live().filter(q => { const x = wish(q.id); return x && met(x.two.find(k => k !== q.id)) && !both(x); }); if (L.length) think(L[R() * L.length | 0]); }
      }
    });
    test.view = { get run() { return run; }, play: id => play(of(id)), hold: u => { if (run) run.u = u; }, get P() { return P; }, get drop() { return drop; }, again: id => again(of(id)) }; return p;
  }
  let alive = null; const test = {};

  // 한 아이의 정보: 이름 짓기, 친밀도, 함께한 날
  function info(f, after) {
    const id = f.myth, K = Myth.KIND[id], day = ((S().myth || {}).met || {})[id], was = f.name, named = () => S().hall.some(h => h && h.id === f.id);
    const p = sheet(nameOfFish(f), [], { onclose: () => { if (f.name !== was) Core.save(); after && after(); if (sheets.length) BookArt.watch(sheets.at(-1).box); } }), draw = () => { p.fill(el('div', { class: 'tank dreaminfo' }, View.picture(f, 330, 220)), el('div', { class: 'row' }, tier(f), el('span', { class: 'grow' }, Core.TEMPERS[f.temper]), Easy.love(f)),
      el('label', { class: 'namer' }, icon('pen'), el('input', { type: 'text', maxlength: 8, value: f.name || '', placeholder: Genes.mythName(f), 'aria-label': '이름', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); }, oninput: e => { f.name = e.target.value.trim(); Core.save(); p.el.querySelector('h2').textContent = nameOfFish(f); } })),
      el('p', {}, K.text), day ? el('p', { class: 'muted' }, `${Genes.mythName(f)} · ${day}일째에 처음 만났어요`) : null, Easy.tiles(Easy.tile('snap', '사진 저장', () => Book.card(f), { full: '사진 저장. 이름이 적힌 사진을 폰에 저장하거나 보내요' }), Easy.tile('frame', named() ? '액자 빼기' : '액자', () => { Book.hall(f); draw(); }, { full: named() ? '액자에서 내리기' : '액자에 걸기', on: named() }))); }; draw(); return p;
  }
  // 어항에 살던 아이들이 이사했으면 켰을 때 한 번 알린다. next: 그다음에 할 일
  function knock(next) {
    const L = ((S() || {}).dream || {}).moved || []; if (!L.length || sheets.length) return next && next(); let go = 0;
    const p = sheet('환상의 정원으로 이사했어요', [el('div', { class: 'dreammoved' }, L.slice(0, 6).map(id => BookArt.stamp('myth:' + id, false, nameOfFish(Core.mythOf(id)), 160, 120))), el('p', { class: 'center' }, '환상의 베타들은 이제 정원에서 함께 살아요.'), el('p', { class: 'muted center' }, '이름과 친밀도는 그대로예요. 살던 어항은 비었어요.')], { foot: [btn('나중에', () => p.close(), 'sub'), btn('정원에 가기', () => { go = 1; p.close(); })], onclose: () => { if (!go) delete D().moved; Core.save(); go ? open(null, next ? () => { Home.ui(); next(); } : null) : next && next(); } }); BookArt.watch(p.box);
  }

  // ---------- 다른 화면에서 ----------
  // 도감 사진 탭의 갈래
  function pages() {
    const cell = (x, i) => { const g = got(x.id); return el('button', { type: 'button', class: 'tile dreamcell' + (g ? '' : ' unseen'), 'aria-label': g ? x.name : `아직 못 본 장면. 귀띔: ${x.hint}`, onclick: () => { Sound.tap(); page(x, i); } }, el('span', { class: 'face' }, g ? x.two.map(id => BookArt.stamp('myth:' + id, false, Genes.MYTH[id].name, 128, 96)) : token(i, 58, 1), g ? token(i, 34) : null), el('span', { class: 'nm' }, g ? x.name : x.two.every(met) ? '볼 수 있어요' : '?')); };
    const L = [el('p', { class: 'row' }, pict('star'), el('b', { class: 'grow' }, `정원의 장면 ${count()}/${SCENES.length}`), alive ? null : btn('정원 가기', () => open(), 'sub')), el('div', { class: 'tiles c2 dreamcells' }, SCENES.map(cell))]; return L;
  }
  function page(x, i) { const g = got(x.id), p = sheet(g ? x.name : '아직 못 본 장면', [el('div', { class: 'dreampair' }, x.two.map(id => BookArt.stamp('myth:' + id, !g, g ? Genes.MYTH[id].name : '?', 220, 165))), el('div', { class: 'center' }, token(i, 84, !g)), el('p', { class: 'center' }, g ? x.text : `귀띔 : ${x.hint}`), g ? el('p', { class: 'muted center' }, `${D().got[x.id]}일째에 처음 봤어요`) : null], { tap: 1, onclose: () => BookArt.watch(sheets.at(-1) ? sheets.at(-1).box : document.body) }); BookArt.watch(p.box); }
  // 어항 방과 도감에 놓이는 문
  const door = after => on() ? el('button', { class: 'choice girlcard dreamdoor', type: 'button', onclick: () => { Sound.tap(); open(null, after); } }, token(5, 46), el('span', { class: 'grow' }, el('b', {}, '환상의 정원'), el('small', {}, ready().length ? '볼 수 있는 새 장면이 있어요' : `${all().length}마리가 살아요 · 장면 ${count()}/${SCENES.length}`)), ready().length ? el('i', { class: 'dot' }) : null) : null;
  const row = tile => on() ? tile(token(5, 44), '환상의 정원', () => open(), { full: '환상의 정원. 환상의 베타들이 함께 사는 곳', badge: ready().length || null }) : null;   // 더보기의 칸
  // 오늘 줄: 처음 열렸을 때와, 새 장면을 볼 수 있는 둘을 모두 만났을 때만
  const todo = () => !on() ? null : !(S().dream || {}).day ? { pic: token(5, 40), name: '환상의 정원에 놀러 가기', fn: () => open(), why: 'star' } : ready().length ? { pic: token(at(ready()[0].id), 40), name: '정원에서 새 장면 찾기', fn: () => open(), why: 'star' } : null;
  return { SCENES, on, all, count, ready, open, info, knock, pages, door, row, todo, call, room, test, school: { shoal, measure, bake, put, swim } };   // school: 야생 물터(wildpond.js)도 같은 헤엄을 쓴다
})();
