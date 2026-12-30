// 어항 전시회. 이레마다 주제와 밑그림이 바뀐다. 빈 전시 어항을 밑그림 모양대로 쌓아 꾸미고, 저녁에 불빛을 비춰 손님을 맞으면 마을 사람들이 구슬로 뽑는다
// 심사하는 것은 베타가 아니라 어항이다. 장식은 가진 것과 빌려주는 것을 함께 쓰고, 집 어항의 장식은 그대로 있다. 하루의 칸은 쓰지 않는다
// 저장: S.expo = { w: 주, T: 꾸미던 전시 어항, f: 함께 갈 베타, done: 이번 주에 마친 결과, rib: { 주제: 가장 좋은 등수 }, n: 나간 횟수, win: 1등 횟수, pt: 리본 점수, gift: 받은 선물 수, ask: 이번 주 부탁, star: { 주제: 완벽한 전시 }, pick: 고를 선물, pics: [지난 전시] }
const Expo = (() => {
  // 전시회에서만 받는 장식 넷. 그림은 art/flow/{wc,px}-decor4.webp(다섯째 묶음)
  DECOR.push({ id: 'frame', expo: 1, name: '금빛 액자', cat: 'deco', size: .44, use: 'gate', price: null, craft: null, mood: ['warm', 'light'], text: '베타가 지나가면 그림이 돼요.' }, { id: 'stagelet', expo: 1, name: '작은 무대', cat: 'home', size: .6, use: 'gate', ledge: [.28, .92], price: null, craft: null, mood: ['warm'], text: '붉은 막 사이로 베타가 나와요.' }, { id: 'dome', expo: 1, name: '유리 꽃뜰', cat: 'deco', size: .46, use: 'mirror', price: null, craft: null, mood: ['light', 'green'], text: '유리에 제 모습이 비쳐요.' }, { id: 'shellseat', expo: 1, name: '조개 의자', cat: 'deco', size: .44, use: 'rest', pad: [.24, .4], price: null, craft: null, mood: ['light', 'warm'], text: '폭신한 조개에 앉아 쉬어요.' });
  { const A = {"wc":{"stagelet":[0,0,398,336,112.0,94.6,4],"dome":[400,0,304,305,107.6,108.0,4],"frame":[706,0,232,292,93.8,118.0,4],"shellseat":[0,338,269,292,99.5,108.0,4]},"px":{"stagelet":[0,0,133,113,112.0,95.2,4],"frame":[135,0,82,103,93.9,118.0,4],"dome":[219,0,99,99,108.0,108.0,4],"shellseat":[0,115,88,95,100.0,108.0,4]}}; for (const st in A) Object.assign(DECOR_ART[st] ||= {}, A[st]); }
  const S = () => Core.S, px = () => View.style === 'px', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, FROM = 12, EVERY = 7, FEW = 4, GUESTS = 6, BALLS = 12, KEEP = 12;
  // kin: 주제에 어울리는 장식, water, floor, light: 어울리는 배경지, 바닥, 조명(첫째 것은 빌려준다), lend: 빌려주는 장식
  const THEMES = [
    { id: 'forest', name: '깊은 숲', kin: 'spider dragonwood cavewood pinewood cloudwood twiggate mopani cholla floatlog fern vallis redleaf moss drift stump bonsai anubias grass mosslog hollow rootgate cabomba sprite sword carpet mossy crypt shroom nest swing foxtail corkscrew hornwort octopus lizard ribbon bolbitis pinto clover riccia downoi pipewort penny onion lace', water: ['forest', 'jungle', 'root', 'hill'], floor: ['soil', 'grass'], light: ['white', 'warm'], lend: 'vallis vallis vallis fern fern drift bonsai moss moss bigrock pot anubias' },
    { id: 'seaside', name: '바닷가', kin: 'corals whitepeb ghostwood galleon barrel helmet submarine lavaegg shellbed conch bottle tower boat chest fossil pearl coco pebble clayboat glass ribbon corkscrew', water: ['blue', 'coral', 'clear'], floor: ['white', 'pink'], light: ['white'], lend: 'tower boat conch conch shellbed shellbed coco pebble bigrock bigrock vallis vallis anubias' },
    { id: 'autumn', name: '단풍 든 물가', kin: 'pumpkins mopani dragonwood petri redrock woodrock claypot maple drift redleaf nest ludwigia crypt stump hollow gourd pot tiger redroot leafbed glowbox foxtail mermaid caltrop', water: ['dusk', 'marsh', 'root'], floor: ['soil', ''], light: ['warm', 'rose'], lend: 'maple maple redleaf redleaf redleaf redleaf stump nest pot bigrock anubias drift' },
    { id: 'town', name: '물속 마을', kin: 'pineapple barrel cabbage swans holehut house toad windmill bridge sign well lantern pavilion teapot cup tower glowbox gourd minifount clover penny lettuce', water: ['hill', 'field', 'clear'], floor: ['grass', 'pebble'], light: ['warm'], lend: 'house toad pavilion bridge lantern sign well fern vallis vallis ledges anubias' },
    { id: 'moon', name: '달밤', kin: 'swans ghostwood bolt blackpeb lantern moonlamp stars shroom starbit pearl glass crystal seiryu shellbed lotuslamp bell buce lace hyacinth', water: ['lake', 'deep', 'black'], floor: ['black', 'white'], light: ['moon'], lend: 'moonlamp shroom shroom crystal seiryu seiryu stars glass vallis vallis pot anubias' },
    { id: 'peak', name: '이끼 돌산', kin: 'ohko bolt wrinkle rustrock slate shellrock woodrock jade ribrock mossbowl lavaegg seiryu bigrock moss cairn ledges pebble turtle mossy mosslog bonsai fossil arch buce well crystal riccia downoi pinto pipewort', water: ['rock', 'black', 'root'], floor: ['pebble', 'black'], light: ['white'], lend: 'seiryu seiryu bigrock bigrock ledges cairn moss moss turtle arch pebble anubias' },
    { id: 'spring', name: '꽃 피는 봄', kin: 'lotusbed pinkpeb swans greenegg twiggate lily redleaf foxtail ludwigia tiger lotuslamp glowbox duckweed redroot bell frogbit cabomba swing grass bond hyacinth fringe lettuce clover banana mermaid lizard', water: ['bloom', 'clear', 'hill'], floor: ['pink', 'white', 'grass'], light: ['rose', 'white'], lend: 'lily lily foxtail foxtail redleaf redleaf cabomba cabomba grass bell bigrock pot' },
    { id: 'ruin', name: '잠긴 옛 도시', kin: 'columns galleon plane helmet ringrock slate ruin arch pavilion bridge boat well cairn ledges fossil minifount turtle bigrock pot clayboat crown', water: ['canal', 'deep', 'rock'], floor: ['pebble', 'black'], light: ['moon', 'warm'], lend: 'ruin arch pavilion minifount ledges ledges cairn pot fossil vallis vallis anubias' },
    { id: 'treasure', name: '보물 창고', kin: 'jade helmet greenegg submarine barrel chest crown ring glass crystal pearl chime vanity bottle starbit shellbed tower frame dome', water: ['deep', 'black', 'dusk'], floor: ['black', 'white'], light: ['warm'], lend: 'chest ring crystal crystal vanity bottle glass shellbed seiryu bigrock pot anubias' },
    { id: 'kitchen', name: '할머니의 부엌', kin: 'claypot pumpkins pipes cabbage barrel hive starden pot cup teapot gourd coco boot sign nest glowbox bell well clayboat onion banana', water: ['dusk', 'root', ''], floor: ['', 'soil'], light: ['warm'], lend: 'pot pot teapot cup cup gourd sign nest coco ledges vallis vallis anubias' }];
  // 밑그림. at(u)는 왼쪽 끝 0에서 오른쪽 끝 1까지, 장식이 닿을 높이(어항 높이에 대한 비율). flip이면 거울처럼 뒤집는다
  const hump = (u, c, w) => Math.exp(-(((u - c) / w) ** 2)), SHAPES = [
    { id: 'valley', name: '골짜기', at: u => .1 + .34 * Math.abs(2 * u - 1) ** 1.4 }, { id: 'hill', name: '섬', at: u => .09 + .35 * hump(u, .5, .24) }, { id: 'slope', name: '비탈', at: u => .09 + .37 * (1 - u) ** 1.2, side: 1 },
    { id: 'tower', name: '높은 탑', at: u => .11 + .38 * hump(u, .32, .14), side: 1 }, { id: 'twin', name: '두 봉우리', at: u => .09 + .36 * hump(u, .2, .15) + .24 * hump(u, .8, .15), side: 1 }];
  const GIFT = [[3, 'frame'], [9, 'stagelet'], [18, 'dome'], [30, 'shellseat']], RIB = ['', 'gold', 'silver', 'bronze', 'plain'], PLACE = ['', '1등', '2등', '3등', '참가'], COIN = [0, 120, 80, 50, 40], PT = [0, 3, 2, 1, 1], MORE = 6;
  const goal = n => GIFT[n] ? GIFT[n][0] : GIFT.at(-1)[0] + (n - GIFT.length + 1) * MORE;   // 다음 선물까지의 점수
  const split = s => s.split(' '), seeded = n => { n = Math.imul(n + 77, 2654435761) >>> 0; return () => (n = Math.imul(n ^ n >>> 15, 1 | n), n ^= n + Math.imul(n ^ n >>> 7, 61 | n), ((n ^ n >>> 14) >>> 0) / 4294967296); };
  const kin = (th, id) => split(th.kin).includes(id), info = id => DECOR.find(d => d.id === id) || {};

  // ---------- 이번 주 ----------
  const week = (d = S().day) => Math.floor((d - 5) / EVERY), left = () => EVERY - (S().day - 5) % EVERY, on = () => !!S() && S().act >= 2 && S().day >= FROM;
  // 철이 있는 주제는 제철에만 온다(봄, 여름, 가을에 한 번씩, 두 번의 전시회 가운데 하나). 나머지 일곱은 차례로 돌아 일곱 번 안에는 다시 오지 않는다
  const TIDE = ['spring', 'seaside', 'autumn'], PLAIN = THEMES.filter(t => !TIDE.includes(t.id)), mod = (n, m) => (n % m + m) % m;
  const tide = w => { const k = mod(w, 8) >> 1; return k < 3 && mod(w, 2) === mod(Math.floor(w / 8) + (S().seed || 0), 2) ? TIDE[k] : ''; };
  const theme = w => { const id = tide(w); if (id) return THEMES.find(t => t.id === id); const y = Math.floor(w / 8); let n = y * 5; for (let i = y * 8; i < w; i++) if (!tide(i)) n++; return PLAIN[mod(n + (S().seed || 0) % 10, 7)]; };
  const plan = w => { const e = S().expo, n = w - 1 + (S().seed || 0) % 10, old = e && e.w === w && !e.tide, r = seeded(w * 31 + 5), sh = SHAPES[(w * 2 + Math.floor(w / 5)) % SHAPES.length]; return { w, th: old ? THEMES[mod(n, 10)] : theme(w), sh, flip: sh.side && r() < .5 ? 1 : 0 }; };   // 이 규칙이 생기기 전에 시작한 전시회(e.tide 없음)는 하던 주제 그대로 마친다
  function E() { const s = S(), e = s.expo ||= { w: -1, tide: 1, T: null, done: null, rib: {}, n: 0, win: 0, pt: 0, gift: 0, pics: [] }; if (e.w !== week()) { e.w = week(); e.tide = 1; e.T = null; e.done = null; delete e.ask; } return e; }
  const now = () => plan(E().w), aim = (p, u) => p.sh.at(p.flip ? 1 - u : u);
  const book = new WeakMap(), reg = T => { if (T) book.set(T.items, T); return T; }, dressed = items => book.get(items) || null;   // decorate.js가 바닥과 배경지를 찾을 때
  const lent = (p, id) => split(p.th.lend).filter(x => x === id).length * (Fit.wide ? 2 : 1), free = (p, k, id) => !!p.th[k] && p.th[k][0] === id;
  const pals = () => S().fish.filter(f => !f.family && !Health.sick(f)), mate = () => { const e = E(), L = pals(); return L.find(f => f.id === e.f) || L.find(f => f === Home.cur()) || L[0] || null; };

  // 세 번 나간 뒤부터는 주마다 다른 손님이 부탁을 하나 한다. 들어주면 리본 점수를 하나 더 받는다. 가진 것과 빌린 것으로 할 수 있는 부탁만 온다
  const kinds = (T, f) => new Set(T.items.map(i => i.id).filter(id => f(info(id)))).size, had = (p, f) => DECOR.filter(d => f(d) && ((S().decor[d.id] || 0) + lent(p, d.id) > 0)).length, green = d => d.cat === 'plant', rocky = d => d.cat === 'stone', shine = d => !!d.glow, nest = d => !!DECOR_IN[d.id] || d.use === 'cave' || d.use === 'gate', own = (p, T) => T.items.every(i => T.items.filter(q => q.id === i.id).length <= (S().decor[i.id] || 0));
  const ASKS = [
    { id: 'few', who: 'master', say: '장식을 일곱 개까지만 써 주세요', pic: 'bigrock', ok: (p, T) => T.items.length <= 7, can: () => true },
    { id: 'green', who: 'tea', say: '수초를 네 가지 넣어 주세요', pic: 'fern', ok: (p, T) => kinds(T, green) >= 4, can: p => had(p, green) >= 4 },
    { id: 'shine', who: 'photo', say: '빛나는 장식을 두 가지 넣어 주세요', pic: 'lantern', ok: (p, T) => kinds(T, shine) >= 2, can: p => had(p, shine) >= 2 },
    { id: 'rocky', who: 'smith', say: '돌을 네 가지 넣어 주세요', pic: 'pebble', ok: (p, T) => kinds(T, rocky) >= 4, can: p => had(p, rocky) >= 4 },
    { id: 'nest', who: 'diver', say: '들어가 숨을 곳을 두 가지 넣어 주세요', pic: 'pot', ok: (p, T) => kinds(T, nest) >= 2, can: p => had(p, nest) >= 2 },
    { id: 'own', who: 'curator', say: '빌린 것 없이 내 장식으로만 꾸며 주세요', pic: 'chest', ok: own, can: p => DECOR.filter(d => kin(p.th, d.id) && (S().decor[d.id] || 0) > 0).length >= 6 }];
  function asked(p) { const e = E(); if (e.ask == null) { const L = e.n < 3 || e.done ? [] : ASKS.filter(a => a.can(p)); e.ask = L.length ? L[mod(p.w * 5 + (S().seed || 0), L.length)].id : ''; } return ASKS.find(a => a.id === e.ask) || null; }
  const askRow = (a, ok) => { const J = Show.judge(a.who); return el('div', { class: 'row note explea' }, J.pic, el('span', { class: 'grow' }, el('small', {}, `${J.name}의 부탁`), el('b', {}, a.say)), ok == null ? el('span', { class: 'explus' }, World.pic('gold', 30, 'item'), '+1') : ok ? icon('check') : el('span', { class: 'muted' }, '아직')); };
  // 완벽한 전시: 별 아홉 개를 다 채우고 손님 다섯이 좋아하면, 그 주제의 리본에 별이 붙는다
  const perfect = (j, h) => total(j) === 9 && h >= 5;

  // ---------- 보는 눈 ----------
  // 어항의 윤곽을 재서 밑그림과 견준다. st: { W, H, u }, 보는 곳은 T.dim의 왼쪽과 오른쪽
  const COLS = 48, ROWS = 96; function outline(T, st) {
    const [x0, x1] = T.dim ? T.dim.slice(3) : [0, 1], A = Decorate.mask(T, st, COLS, ROWS, x0, x1), top = Array(COLS).fill(0); let mid = 0, all = 0;
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const y = (r + .5) / ROWS, on = A[r * COLS + c] > 70; if (on && !top[c]) top[c] = Math.max(0, .9 - y); if (y > .2 && y < .62) { all++; mid += on ? 1 : 0; } }
    return { top: top.map((_, c) => Math.max(top[c], ((top[c - 1] || 0) + (top[c + 1] || 0)) / 2)), open: 1 - mid / all };   // 잎 사이의 가는 틈은 메워 본다
  }
  const near = (h, t) => clamp(1.35 - Math.abs(h - t) / .1, 0, 1), rank = (v, L) => L.filter(x => v >= x).length;
  function judge(T, p, st) {
    const o = outline(T, st), hit = o.top.map((h, c) => near(h, aim(p, (c + .5) / COLS))), fit = hit.reduce((a, b) => a + b, 0) / COLS, ids = [...new Set(T.items.map(i => i.id))], good = ids.filter(id => kin(p.th, id)), off = T.items.filter(i => !kin(p.th, i.id) && !['anubias', 'vallis', 'fern'].includes(i.id)).length;
    const mood = Math.min(6, good.length) + (p.th.water.includes(T.water || '') ? 2 : 0) + (p.th.floor.includes(T.floor || '') ? 1 : 0) + (p.th.light.includes(T.light || '') ? 1 : 0) - Math.min(2, off * .34);
    const D = T.items.map(i => info(i.id)), home = { hide: D.some(d => DECOR_IN[d.id] || d.use === 'cave' || d.use === 'gate'), rest: D.some(d => d.use === 'rest'), swim: o.open > .82 };
    return { hit, fit, mood, home, open: o.open, a: rank(fit, [.4, .58, .73]), b: rank(mood, [4, 6.5, 9]), c: Object.values(home).filter(Boolean).length };
  }
  const total = j => j.a + j.b + j.c, TALL = { W: 390, H: 844, u: 390, w: 390 }, WIDE = { W: 1012, H: 660, u: 449, w: 1012 }, std = () => Fit.wide ? WIDE : TALL, dimOf = st => [st.W, st.H, st.u, 0, 1];   // 넓은 창의 전시 어항은 옆으로 길다

  // 다른 이웃의 어항. 솜씨 q(0~1)가 좋을수록 밑그림에 가깝고 주제에 맞는다
  function build(p, q, rnd, st = std()) {
    const far = st.W / st.u > 1.4, R = st.H / st.u, T = { items: [], dim: far ? dimOf(st) : null, water: rnd() < .45 + q * .6 ? p.th.water[rnd() * Math.min(2, p.th.water.length) | 0] : '', floor: rnd() < q + .2 ? p.th.floor[0] : '', light: rnd() < q ? p.th.light[0] : '' }, pool = [...new Set([...split(p.th.lend), ...split(p.th.kin)])].map(info).filter(d => d.id && d.base !== 'side' && !d.expo), low = pool.filter(d => !d.base), used = {};
    const add = (d, x, y, s) => { used[d.id] = (used[d.id] || 0) + 1; T.items.push({ id: d.id, x, y, s, flip: rnd() < .5 ? 1 : 0, n: 1, k: T.items.length + 1, on: 0 }); }, pick = (L, f) => L.map(d => [f(d) + (used[d.id] || 0) * .5 + rnd() * .5, d]).sort((a, b) => a[0] - b[0])[0][1];
    const spots = far ? [.05, .95, .18, .82, .31, .69, .44, .57] : [.09, .91, .3, .7, .5]; for (const x of spots) { const t = aim(p, x) + (rnd() - .5) * .3 * (1 - q), d = pick(low, d => Math.abs(d.size * Decorate.tall(d.id) / R - t) * 4), s = clamp((t + .02) * R / Decorate.tall(d.id) / .9, d.size * .6, Math.min(.95, d.size * 1.6)); add(d, x, .83 + rnd() * .02, s); }
    const n = Math.round((1 + q * 3) * (far ? 1.6 : 1)); for (let i = 0; i < n; i++) { const d = pick(low.filter(d => d.size < .45), () => 0); add(d, .16 + (i + rnd() * .6) * .68 / n, .905 + rnd() * .03, d.size * .85); } if (q > .55) { const d = pool.find(d => d.base === 'top'); if (d) add(d, .3 + rnd() * .4, .13 + d.size * Decorate.tall(d.id) / R, d.size); } return T;
  }
  function rivals(p, bare) {                                            // 이번 주에 함께 거는 이웃 셋. 내가 1등을 할수록 조금씩 솜씨가 는다
    const r = seeded(p.w * 101 + 9), L = VILLAGERS.map(v => v.id).filter(id => id !== 'peddler'), lv = Math.min(6, E().win), out = []; for (let i = 0; i < 3; i++) { const id = L.splice(r() * L.length | 0, 1)[0], q = clamp(.34 + lv * .062 + [.1, 0, -.1][i] + (r() - .5) * .08, .2, .95); out.push({ id, q }); } if (bare) return out;
    for (const o of out) { let best = -1; for (let n = 0; n < 2 + o.q * 20; n++) { const T = build(p, o.q, r), v = judge(T, p, std()).fit; if (v > best) { best = v; o.T = T; } } reg(o.T); o.f = Object.assign(Genes.random(r), { id: 'ex' + o.id }); } return out;   // 여러 번 놓아 보고 밑그림에 가장 가까운 것을 건다
  }
  // 구슬 열두 개를 나눈다. 같은 수면 내가 앞선다
  function votes(me, R) { const P = [me, ...R.map(r => r.q)], w = P.map(v => Math.exp(v * 5.2)), sum = w.reduce((a, b) => a + b, 0), raw = w.map(v => v / sum * BALLS), n = raw.map(Math.floor); let rest = BALLS - n.reduce((a, b) => a + b, 0); for (const [, i] of raw.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0])) if (rest-- > 0) n[i]++; return { n, place: 1 + n.slice(1).filter(x => x > n[0]).length }; }
  const strength = (j, h) => .74 * (j.a * 2 + j.b + j.c) / 12 + .26 * h / GUESTS;   // 점선이 이 놀이의 알맹이라 두 배로 본다

  // ---------- 그림 ----------
  // 어항 한 장. 베타도 함께 그린다
  function pic(T, f, w, h, cls = '') {
    reg(T); const d = px() ? 1 : 2, c = el('canvas', { width: w * d, height: h * d, class: 'expic ' + cls, style: `width:${w}px;height:${h}px` }); return Scenes.late(c, g => { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); Decorate.mini(g, T, w, h, 'back'); if (f) { const z = Math.min(w * .5, h * .5), im = View.snap(f, 200, 150); g.imageSmoothingEnabled = !px(); g.drawImage(im, w * .5 - z / 2, h * .4 - z * .375, z, z * .75); } Decorate.mini(g, T, w, h, 'front'); });
  }
  const span = (T, h, max) => { const d = T && T.dim, k = d ? clamp(d[0] / d[1], .8, 1.6) : .8; return Math.round(Math.min(max, h * k)); };   // 어항 모양에 맞는 그림 너비
  function curve(g, p, x0, w, foot, H, hit) {                      // 밑그림 선. hit이 있으면 맞은 곳을 노랗게 채운다
    const at = u => [x0 + u * w, foot - aim(p, u) * H], n = 48, k = clamp(w / 390, .3, 1.4); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (a, b) => { g.beginPath(); for (let i = a; i <= b; i++) { const q = at(i / n); i > a ? g.lineTo(...q) : g.moveTo(...q); } };
    g.beginPath(); g.moveTo(x0, foot); for (let i = 0; i <= n; i++) g.lineTo(...at(i / n)); g.lineTo(x0 + w, foot); g.fillStyle = 'rgba(255,253,240,.13)'; g.fill();
    g.setLineDash([9 * k, 8 * k]); for (const [c, z] of [['rgba(24,60,70,.55)', 5], ['#fffdf0', 2.6]]) { line(0, n); g.strokeStyle = c; g.lineWidth = z * k; g.stroke(); } g.setLineDash([]);
    if (hit) for (let i = 0; i < n; i++) if (hit[i] > .75) { let b = i; while (b + 1 < n && hit[b + 1] > .75) b++; for (const [c, z] of [['rgba(90,56,10,.6)', 7], ['#ffd34d', 4]]) { line(i, b + 1); g.strokeStyle = c; g.lineWidth = z * k; g.stroke(); } i = b; }
    g.restore();
  }
  function sketch(p, w, h) { const T = reg({ items: [], water: p.th.water[0], floor: p.th.floor[0], light: '', dim: Fit.wide ? dimOf(WIDE) : null }), d = px() ? 1 : 2, c = el('canvas', { width: w * d, height: h * d, class: 'expic', style: `width:${w}px;height:${h}px`, role: 'img', 'aria-label': `밑그림 모양 : ${p.sh.name}` }); return Scenes.late(c, g => { g.setTransform(d, 0, 0, d, 0, 0); Decorate.mini(g, T, w, h); const D = std(), H = Math.max(h, w * D.H / D.W); { const y = h - H * .21, k = Math.min(1, (y - 46) / (H * .38)); g.translate(0, y); g.scale(1, k); g.translate(0, -y); } curve(g, p, 0, w, h - H * .1, H); }); }   // 높은 봉우리도 작은 그림 안에 다 보이게 위아래로만 줄인다
  const stars = (n, of = 3) => el('span', { class: 'deco-stars' }, Array.from({ length: of }, (_, i) => el('i', { class: i < n ? 'on' : '' })));
  const NEEDS = { hide: ['들어가 숨을 곳', 'pot'], rest: ['쉴 잎', 'anubias'], swim: ['헤엄칠 자리', ''] }, need = (k, on, n = 24) => el('span', { class: 'exneed' + (on ? ' on' : '') }, k === 'swim' ? pict('water') : Easy.decor(NEEDS[k][1], n)), ribbon = (n, z = 40) => World.pic(RIB[n], z, 'item');

  // ---------- 전시회 창 ----------
  function open() {
    if (!on()) return; const e = E(), p = now(), box = sheet('어항 전시회', [], { full: true, ic: 'tank', onclose: () => Home.ui() }), wide = Fit.wide, h = wide ? Math.min(360, innerHeight * .44) : innerHeight < 640 ? 200 : 290, w = wide ? Math.round(Math.min(540, h * 1.5, innerWidth * .36)) : Math.round(h * .8); if (e.seen !== e.w) { e.seen = e.w; S().today.expo = 1; Core.save(); }
    const go = fn => () => { box.close(); fn(); }, draw = () => {
      const f = mate(), d = e.done, R = rivals(p, 1), nx = GIFT[e.gift], a = asked(p), past = e.pics.filter(x => x.th === p.th.id && x.w !== p.w).at(-1), stars9 = Object.keys(e.star || {}).length;
      const show = d ? [el('div', { class: 'exhero' + (wide ? ' tank' : '') }, pic(d.T, f, w, h), el('span', { class: 'exrib' }, ribbon(d.place, 74))), el('p', { class: 'center' }, el('b', {}, `${PLACE[d.place]}${d.place < 4 ? '이에요!' : '했어요'}`), ` 다음 주제는 ${left()}일 뒤에 와요`)]
        : [el('div', { class: 'exhero' + (wide ? ' tank' : '') }, sketch(p, w, h), el('b', { class: 'exname' }, p.th.name), el('span', { class: 'exday' }, `${left()}일 남음`)),
          el('div', { class: 'tiles c3 exask' }, el('div', { class: 'tile' }, el('span', { class: 'face' }, shapeMark(p, 92, 58)), el('span', { class: 'nm' }, '점선까지 닿게')), el('div', { class: 'tile' }, el('span', { class: 'face' }, Easy.decor(split(p.th.lend)[0], 50)), el('span', { class: 'nm' }, '주제에 맞게')), el('div', { class: 'tile' }, el('span', { class: 'face' }, View.picture(f || S().fish[0], 66, 50)), el('span', { class: 'nm' }, '베타가 편하게')))];
      box.fill(...show, d ? null : el('div', { class: 'row exget', role: 'img', 'aria-label': `1등은 ${COIN[1]}코인, 나가기만 해도 ${COIN[4]}코인` }, ribbon(1, 30), el('b', {}, '1등'), pict('coin'), el('b', {}, `+${COIN[1]}`), el('i'), el('b', {}, '나가기만 해도'), pict('coin'), el('b', {}, `+${COIN[4]}`)), d ? null : el('div', { class: 'row exwith' }, f ? el('div', { class: 'tank' }, View.picture(f, 76, 57)) : null, el('span', { class: 'grow' }, f ? `${josa(nameOfFish(f), '이', '가')} 함께 가요` : '건강한 베타가 있어야 나갈 수 있어요'), pals().length > 1 ? btn('바꾸기', () => World.pickFish('누구와 함께 갈까요', pals(), x => { e.f = x.id; Core.save(); draw(); }), 'sub') : null),
        d || !a ? null : askRow(a),
        d || !past ? null : el('button', { type: 'button', class: 'row note expast', onclick: () => { Sound.tap(); show1(past); } }, pic(past.T, Core.byId(past.f), 58, 66), el('span', { class: 'grow' }, el('small', {}, `지난번 ${p.th.name}`), el('b', {}, `${PLACE[past.place]}${past.place < 4 ? '이었어요' : '했어요'}`), past.j ? el('span', { class: 'exwas' }, ['모양', '주제', '베타'].map((n, i) => el('small', {}, n, stars(past.j[i])))) : null), icon('right')),
        d ? null : el('div', { class: 'note' }, el('b', {}, '이번에 겨룰 이웃'), el('div', { class: 'row exriv' }, R.map(r => el('span', {}, Easy.face(r.id, 46), el('small', {}, World.person(r.id).name))))),
        el('div', { class: 'note' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, '모은 리본'), el('span', { class: 'muted' }, `${Object.keys(e.rib).length} / ${THEMES.length}`)), el('div', { class: 'exribs' }, THEMES.map(t => el('span', { class: e.rib[t.id] ? '' : 'yet' }, e.rib[t.id] ? el('span', { class: 'exwon' }, ribbon(e.rib[t.id], 38), (e.star || {})[t.id] ? pict('star') : null) : el('i', {}), el('small', {}, t.name)))), el('div', { class: 'row exnext' }, nx ? Easy.decor(nx[1], 48) : pict('gift'), el('span', { class: 'grow' }, el('small', {}, `다음 선물 : ${nx ? info(nx[1]).name : '장식 하나 골라 갖기'}`), meter(Math.min(e.pt, goal(e.gift)), goal(e.gift))), el('b', {}, `${e.pt}/${goal(e.gift)}`)), e.n ? el('div', { class: 'row exnext' }, pict('star'), el('span', { class: 'grow' }, el('small', {}, '완벽한 전시 : 별 아홉 개와 손님 다섯'), meter(stars9, THEMES.length)), el('b', {}, `${stars9}/${THEMES.length}`)) : null));
    }; draw();
    const last = e.pics.length ? btn('지난 전시', () => gallery(), 'sub') : null; box.el.append(el('footer', {}, last, e.done ? btn('좋아요', () => box.close()) : btn(e.T && e.T.items.length ? '이어서 꾸미기' : '꾸미러 가기', () => { if (!mate()) return toast('건강한 베타가 있어야 나갈 수 있어요'); go(edit)(); }))); if (e.pick) choose(); return box;
  }
  function shapeMark(p, w, h) { const c = el('canvas', { width: w * 2, height: h * 2, style: `width:${w}px;height:${h}px` }), top = u => aim(p, u) * (h - 6) * 1.9; return Scenes.late(c, g => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = !px(); for (let i = 0; i < 7; i++) { const u = (i + .5) / 7; g.save(); g.translate(3 + u * (w - 6), h - 2); g.scale(i % 2 ? -1 : 1, 1); Scenes.decor(g, 'vallis', Math.max(5, top(u)) / Decorate.tall('vallis'), { style: View.style }); g.restore(); } g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(3 + i / 24 * (w - 6), h - 3 - top(i / 24)); g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeStyle = '#4a3a30'; g.stroke(); }); }

  // ---------- 꾸미기 ----------
  let hold = 0;                                                    // 구슬을 세는 동안에는 받을 코인을 위쪽 줄에 미리 보이지 않는다
  let live = null;                                                 // 지금 전시 어항 앞에 있는가 { p, T, f }
  function enter(f, T) {
    while (sheets.length) { const q = sheets.at(-1); q.close(); if (sheets.at(-1) === q) break; }
    Home.arena(f, .72); stage.put(f); stage.glass = 1; $('#app').classList.add('tanked'); stage.items = T.items; stage.world(1, 1); stage.wander = true; Sound.ambient('tank');
  }
  // 꾸미던 창의 크기를 적어 두어 어디서 열어도 같은 모습으로 보인다
  function measure(T) { const st = stage; T.dim = [Math.round(st.W), Math.round(st.H), Math.round(st.u), 0, 1]; }
  function edit() {
    const e = E(), p = now(), f = mate(); if (!f || e.done) return; e.T ||= { items: [], water: '', floor: '', light: '' }; const T = reg(e.T); live = { p, T, f }; enter(f, T); measure(T);
    const plea = asked(p); let j = judge(T, p, stage), was = null, at = 0; const row = el('div', { class: 'exgauge' }), say = () => { j = judge(T, p, stage); row.replaceChildren(el('button', { type: 'button', 'aria-label': `모양 ${j.a} / 3`, onclick: () => { Sound.tap(); toast('장식 꼭대기가 점선에 닿으면 노랗게 바뀌어요', 3200); } }, el('b', {}, '모양'), stars(j.a)), el('button', { type: 'button', 'aria-label': `주제 ${j.b} / 3`, onclick: () => { Sound.tap(); about(p, T); } }, el('b', {}, '주제'), stars(j.b)), el('button', { type: 'button', 'aria-label': `베타 ${j.c} / 3. ${Object.keys(NEEDS).map(k => NEEDS[k][0] + (j.home[k] ? ' 있음' : ' 없음')).join(', ')}`, onclick: () => { Sound.tap(); tip(j); } }, el('b', {}, '베타'), Object.keys(NEEDS).map(k => need(k, j.home[k])))); return row; };
    const X = {
      T, name: p.th.name, clear: 1, about: () => about(p, T), left: id => (S().decor[id] || 0) + lent(p, id) - T.items.filter(i => i.id === id).length, lent: id => lent(p, id) > 0, free: (k, id) => free(p, k, id), mood: say,
      changed(sel) {                                               // 장식을 놓거나 옮길 때마다 다시 본다
        measure(T); j = judge(T, p, stage); const n = total(j), ids = new Set(T.items.map(i => i.id)); if (was) { const up = [...ids].find(id => !was.ids.has(id)), i = up && T.items.find(i => i.id === up); if (i && kin(p.th, up)) { Decorate.touch(stage, i, 0, 'glint'); Sound.good(); } if (j.a > was.a && j.a === 3) { Sound.win(1); toast('점선에 꼭 맞아요!', 1500); } } if (was && T.items.length > was.many && j.a < 2 && (S().tips.exbig || 0) < 2) { S().tips.exbig = (S().tips.exbig || 0) + 1; setTimeout(() => { const b = [...document.querySelectorAll('#ui .deco-tools button, #ui .deco-acts button')].find(b => b.textContent === '크게'); if (!b || !live) return; $('#toasts').replaceChildren(); const h = Easy.poke(b).lastChild, q = el('div', { class: 'psay exsay' }, '크게 키워 꼭대기를 점선에 맞춰요'); $('#ui').append(q); setTimeout(() => { q.remove(); h.remove(); }, 4200); }, 80); } const kept = !!plea && T.items.length >= FEW && plea.ok(p, T); if (was && kept && !was.kept) toast('부탁을 들어줬어요!', 1500); was = { ids, a: j.a, n, kept, many: T.items.length };
      },
      draw(g) { if (stage.t - at > .14 && Decorate.dragging) { at = stage.t; j = judge(T, p, stage); } const [W, H, , a, b] = T.dim; curve(g, p, a * W, (b - a) * W, H * .9, H, j.hit); },
      leave() { live = null; Core.save(); out(); open(); },
      done() { if (T.items.length < FEW) { toast(`장식을 ${FEW}개는 놓아 주세요`); return false; } sure(p, T, f, j); return true; },
    };
    Decorate.open(f, X); X.changed(); Decorate.refresh(); if (!T.items.length) toast(plea ? `${Show.judge(plea.who).name} : ${plea.say}` : '점선에 닿게 장식을 쌓아 봐요', 4200);   // 아직 하나도 안 놓았으면 올 때마다 알려 준다
  }
  const tip = j => sheet('베타가 편한 어항', Object.keys(NEEDS).map(k => el('div', { class: 'row note' }, need(k, j.home[k], 40), el('b', { class: 'grow' }, NEEDS[k][0]), j.home[k] ? icon('check') : el('span', { class: 'muted' }, { hide: '항아리, 집, 문', rest: '넓은 잎', swim: '가운데 비우기' }[k]))), { tap: 1 });
  // 주제가 바라는 것: 귀띔 한 줄과, 지금까지 놓은 것 가운데 어울리는 것. 무엇이 어울리는지는 다 말하지 않는다
  const HINT = { forest: '이끼, 나무, 푸른 풀', seaside: '조개, 산호, 바다에서 온 것', autumn: '붉은 잎, 호박, 나무 밑동', town: '집, 다리, 찻잔', moon: '달과 별, 버섯, 수정', peak: '돌과 이끼', spring: '꽃과 분홍 잎', ruin: '기둥, 성문, 가라앉은 배', treasure: '보물 상자, 수정, 유리', kitchen: '항아리, 찻잔, 채소' };
  const about = (p, T) => { const good = [...new Set(T.items.map(i => i.id))].filter(id => kin(p.th, id)), ok = k => p.th[k].includes(T[k] || ''); return sheet(p.th.name, [asked(p) ? askRow(asked(p), asked(p).ok(p, T)) : null, el('p', { class: 'center' }, `귀띔 : ${HINT[p.th.id]}`), el('div', { class: 'note' }, el('b', {}, `어울리는 장식 ${good.length}가지`), good.length ? el('div', { class: 'row' }, good.map(id => Easy.decor(id, 44))) : el('p', { class: 'muted' }, '어울리는 장식을 놓으면 반짝여요')), [['water', '배경지'], ['floor', '바닥'], ['light', '조명']].map(([k, n]) => el('div', { class: 'row note' }, el('b', { class: 'grow' }, n), ok(k) ? icon('check') : el('span', { class: 'muted' }, '바꿔 봐요')))], { tap: 1 }); };
  // 다 꾸민 뒤: 걸기 전에 한 번 본다
  function sure(p, T, f, j) {
    let went = false; const q = sheet('전시회에 내놓을까요?', [el('div', { class: 'exhero' }, pic(T, f, ...(h => [span(T, h, Fit.wide ? 420 : 300), h])(innerHeight < 640 ? 190 : 260))), el('div', { class: 'exgauge big' }, [['모양', j.a], ['주제', j.b], ['베타', j.c]].map(([n, v]) => el('span', {}, el('b', {}, n), stars(v)))), asked(p) ? askRow(asked(p), asked(p).ok(p, T)) : null], { foot: [btn('더 꾸미기', () => q.close(), 'sub'), btn('내놓기', () => { went = true; q.close(); welcome(p, T, f, j); })], onclose: () => { if (!went) edit(); } });
  }
  function out() { live = null; stage.on = {}; stage.goal = null; stage.soft = 0; stage.brisk = 0; stage.items = []; const own = S().fish[Math.max(0, S().cur)] || S().fish[0]; if (own) stage.put(own); $('#app').classList.remove('tanked', 'exnight'); World.village('plaza'); Home.ui(); }

  // ---------- 손님 맞이: 어두운 전시장에서 불빛을 비춘다 ----------
  // 손님이 보고 싶은 장식을 찾아 비춘다. 베타 그림이 함께 있으면, 베타를 불빛으로 데려와 그 장식 곁에 둔다. 베타는 불빛이 몸에 닿아 있는 동안에만 따라온다
  // 다른 장식에 거의 다 가려진 것은 손님이 찾지 않는다. 앞에 그려진 것부터 덮은 칸을 쌓아 가며 남은 칸을 센다
  function shown(L, items) {
    const over = new Uint8Array(COLS * ROWS), keep = new Set(); for (const i of Decorate.order(items).reverse()) { const A = Decorate.mask({ items: [{ ...i, on: 0 }] }, stage, COLS, ROWS); let all = 0, free = 0; for (let c = 0; c < A.length; c++) if (A[c] > 70) { all++; if (!over[c]) { free++; over[c] = 1; } } if (!all || free > all * .4) keep.add(i); }
    const seen = L.filter(q => keep.has(q.it)); return seen.length ? seen : L;
  }
  function welcome(p, T, f, j) {
    enter(f, T); live = { p, T, f }; measure(T); $('#app').classList.add('exnight'); stage.zoom = .6; stage.soft = .55; const st = stage, u = st.u || st.w, R0 = u * .2, spots = shown(Decorate.spots(T.items, st).filter(q => q.x > 10 && q.x < st.W - 10), T.items), ids = mix(VILLAGERS.map(v => v.id)).slice(0, GUESTS), L = { x: st.W * .5, y: st.H * .45, on: 0 }, hearts = [], dark = el('canvas'), t0 = st.t;
    let last = null; const used = new Map(), few = L => { const n = Math.min(...L.map(q => used.get(q) || 0)); return L.filter(q => (used.get(q) || 0) === n); };   // 같은 장식만 되풀이해 찾지 않게 덜 찾은 것부터
    const wish = ids.map((id, i) => { const rest = few(spots.length > 1 ? spots.filter(q => q !== last) : spots), mid = i % 2 ? rest.filter(q => Math.abs(q.x - st.W / 2) < st.W / 2 - u * .24) : [], pool = mid.length ? mid : rest, q = pool[Math.random() * pool.length | 0]; last = q; used.set(q, (used.get(q) || 0) + 1); const y = clamp(q.top + q.high * .5, st.H * .17, st.H * .92), pair = i % 2 === 1 && mid.length > 0 && y > st.H * .22; return { id, q, x: clamp(q.x, R0 * .3, st.W - R0 * .3), y, pair, long: (pair ? 13 : 7) * (st.W > u * 1.5 ? 1.2 : 1) }; });
    _.wish = wish; hall(document.createElement('canvas').getContext('2d'), Fit.wide ? 2 : 1, Fit.wide ? 1 : 2); Decorate.sheetOf(View.style + '-4'); let k = -1, t = 0, held = 0, gap = 1.1, got = 0, ended = false; const seen = [];
    const top = el('div', { class: 'exwish' }), row = el('div', { class: 'excrowd' }), bar = el('i');
    const say = () => { const w = wish[k]; top.replaceChildren(...(w ? [Easy.face(w.id, 46), el('span', { class: 'exbub' }, Easy.decor(w.q.id, 52), w.pair ? [el('b', {}, '+'), View.picture(f, 84, 63)] : null), el('span', { class: 'extime' }, bar)] : [])); top.classList.toggle('off', !w); row.replaceChildren(...wish.map((w, i) => el('span', { class: i === k ? 'now' : seen[i] ? 'yes' : i < k ? 'no' : '' }, Easy.face(w.id, 38), seen[i] ? icon('heart') : null))); if (w) top.setAttribute('aria-label', `${josa(World.person(w.id).name, '은', '는')} ${josa(info(w.q.id).name, '을', '를')} ${w.pair ? '베타와 함께 ' : ''}보고 싶어요`); };
    $('#ui').replaceChildren(el('div', { class: 'top exnighttop' }, el('button', { type: 'button', class: 'round', 'aria-label': '그만하기', onclick: () => { ended = true; out(); open(); } }, icon('x')), top), el('div', { class: 'tray exrow' }, row)); say(); if ((S().tips.exlight || 0) < 3) { S().tips.exlight = (S().tips.exlight || 0) + 1; Easy.hand([.5, .5], 'drag'); toast('불빛을 끌어 손님이 찾는 장식을 비춰요', 3200); }
    const next = () => { k++; t = 0; held = 0; gap = 0; if (k >= wish.length) { ended = true; top.classList.add('off'); setTimeout(() => { if (live && live.T === T) finish(p, T, f, j, got); }, 900); } else { Sound.pop(); if (wish[k].pair && !S().tips.expair) { S().tips.expair = 1; toast('베타를 비추면 따라와요. 찾는 장식까지 데려가요', 3600); } } say(); };
    const yes = w => { seen[k] = 1; got++; Pal.add(w.id, 1); for (let i = 0; i < 5; i++) hearts.push({ x: w.x + (Math.random() - .5) * R0 * 1.4, y: w.y, t: -i * .1 }); Sound.love(); Sound.buzz(16); Decorate.touch(st, w.q.it, 1, i2(w)); if (w.pair) st.me.look = st.t; gap = .9; say(); };
    const i2 = w => info(w.q.id).glow ? 'glow' : 'glint';
    const move = (x, y) => { L.x = clamp(x, 0, st.W); L.y = clamp(y, 0, st.H); L.on = 1; const h = $('#ui .hand'); h && h.remove(); };
    st.wander = true; st.rest = null; st.on = { down: (x, y) => { move(x, y); return true; }, drag: move, drop: () => {},
      tick: dt => {
        for (const h of hearts) h.t += dt; if (ended) { st.goal = null; return; }
        const m = st.me, touch = Math.hypot(m.x - L.x, m.y - L.y) < R0 * 1.7; st.soft = touch && L.on ? .15 : .55; st.brisk = touch && L.on ? 1 : 0; st.goal = L.on && touch ? [L.x - st.cam[0], L.y - st.cam[1]] : null;
        if (gap > 0) { gap -= dt; if (gap <= 0) next(); return; } const w = wish[k]; if (!w) return; t += dt; const lit = L.on && Math.hypot(w.x - L.x, w.y - L.y) < R0 * .72, ok = lit && (!w.pair || touch); held = ok ? held + dt : Math.max(0, held - dt * 1.5); bar.style.transform = `scaleX(${Math.max(0, 1 - t / w.long)})`; if (held > .75) return yes(w); if (t > w.long) { Sound.no(); gap = .5; k === wish.length || say(); }
      },
      draw: g => {
        const q = .25, W = st.w, H = st.h; if (dark.width !== Math.round(W * q)) { dark.width = Math.round(W * q); dark.height = Math.round(H * q); } const d = dark.getContext('2d'), hole = (x, y, r, a) => { const e = d.createRadialGradient(x, y, r * .35, x, y, r); e.addColorStop(0, `rgba(0,0,0,${a})`); e.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = e; d.fillRect(x - r, y - r, r * 2, r * 2); }, on = Math.min(1, (st.t - t0) * 1.4) * (ended ? Math.max(0, .5) : 1);
        d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, dark.width, dark.height); d.fillStyle = `rgba(12,18,44,${.8 * on})`; d.fillRect(0, 0, dark.width, dark.height); d.setTransform(q, 0, 0, q, -st.cam[0] * q, -st.cam[1] * q); d.globalCompositeOperation = 'destination-out'; hole(L.x, L.y, R0 * 1.35, 1); hole(st.me.x, st.me.y, R0 * .8, .28); for (const s of spots) if (info(s.id).glow) hole(s.x, s.top + s.high * .4, R0 * .6, .6);
        g.save(); g.imageSmoothingEnabled = !px(); g.drawImage(dark, st.cam[0], st.cam[1], W, H); g.globalCompositeOperation = 'lighter'; const e = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, R0 * 1.3); e.addColorStop(0, 'rgba(255,214,130,.26)'); e.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = e; g.fillRect(L.x - R0 * 1.3, L.y - R0 * 1.3, R0 * 2.6, R0 * 2.6); g.restore();
        if (held > 0) { g.strokeStyle = '#ffe08a'; g.lineWidth = 5 * u / 390; g.lineCap = 'round'; g.beginPath(); g.arc(L.x, L.y, R0 * .8, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, held / .75)); g.stroke(); }
        for (const h of hearts) { const e = h.t / 1.4; if (e < 0 || e > 1) continue; g.save(); g.globalAlpha = Math.min(1, (1 - e) * 2); g.translate(h.x + Math.sin(e * 6) * 7, h.y - e * 80 * u / 390); Pics.draw(g, 'heart2', 26 * u / 390); g.restore(); }
      } };
  }
  const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  // ---------- 뽑기 ----------
  // 결과는 구슬을 넣기 전에 정해 적어 둔다. 보다가 닫아도 잃지 않는다
  function settle(p, T, f, j, h, R = rivals(p)) {
    const s = S(), e = E(), v = votes(strength(j, h), R), copy = JSON.parse(JSON.stringify(T)), coin = COIN[v.place], old = e.rib[p.th.id], a = asked(p), plea = !!a && a.ok(p, T), full = perfect(j, h), star = full && !(e.star || {})[p.th.id]; if (star) (e.star ||= {})[p.th.id] = s.day; e.done = { place: v.place, n: v.n, h, T: copy, day: s.day }; e.n++; if (v.place === 1) e.win++; e.rib[p.th.id] = Math.min(old || 9, v.place); e.pt += PT[v.place] + (plea ? 1 : 0); e.pics.push({ w: p.w, day: s.day, th: p.th.id, place: v.place, f: f.id, name: nameOfFish(f), T: copy, j: [j.a, j.b, j.c, h] }); if (e.pics.length > KEEP) e.pics.shift(); e.T = null; s.coin += coin; s.vital += 3; Core.love(f, 2);
    let gift = null; const g = GIFT[e.gift]; if (!g && e.pt >= goal(e.gift)) { const r = seeded(p.w * 7 + 3), L = [...new Set(split(p.th.kin))].filter(id => { const d = info(id); return d.id && !d.expo && (d.price || d.craft); }); e.gift++; e.pick = Array.from({ length: Math.min(3, L.length) }, () => L.splice(r() * L.length | 0, 1)[0]); }
    if (g && e.pt >= g[0]) { e.gift++; gift = g[1]; s.decor[gift] = (s.decor[gift] || 0) + 1; } Core.save(); return { ...v, R, coin, gift, plea: plea ? a : null, full, star, T: copy };
  }
  function finish(p, T, f, j, h) {
    const r = settle(p, T, f, j, h); hold = r.coin; out(); const wide = Fit.wide, low = !wide && innerHeight < 640, W = wide ? 610 : 340, H = wide ? 448 : low ? 340 : 440, c = el('canvas', { width: W * 2, height: H * 2, class: 'exvote', style: `max-width:${Math.round((innerHeight - (low ? 130 : 210)) * W / H)}px`, role: 'img', 'aria-label': '마을 사람들이 마음에 드는 어항에 구슬을 넣어요' }), g = c.getContext('2d'); let over = false;
    const all = [r.R[0], { me: 1, T: r.T, f }, r.R[1], r.R[2]], num = [r.n[1], r.n[0], r.n[2], r.n[3]], cw = W / 4, tw = wide ? 138 : 76, th = wide ? 104 : low ? 62 : 92, y0 = wide ? 40 : low ? 12 : 34, yj = H - (low ? 116 : wide ? 138 : 146), tall = low ? 118 : wide ? 144 : 152, plate = tw - 2, y1 = y0 + th + (wide ? 5 : 0), tiles = all.map(a => pic(a.T, a.f, tw, th)), balls = [], who = mix(VILLAGERS.map(v => v.id)); let order = mix(num.flatMap((n, i) => Array(n).fill(i)));
    if (r.place === 1) { const i = order.lastIndexOf(1); order.push(...order.splice(i, 1)); } const rnd = seeded(p.w), cnt = [0, 0, 0, 0], STEP = .62; let t = -.6, fast = 1, n = 0, end = 0;
    const box = sheet('마음에 드는 어항에 구슬 하나', [el('div', { class: 'tank fairbox' }, c)], { onclose: () => { if (!over) { over = true; result(p, r, f, j, h); } } }); c.onpointerdown = () => { fast = 3; };
    Games.run(c, dt => {
      if (over) return; t += dt * fast; g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = !px(); hall(g, W, H);
      all.forEach((a, i) => { const x = cw * (i + .5), top = cnt[i] && cnt[i] === Math.max(...cnt); g.fillStyle = 'rgba(40,20,10,.35)'; g.fillRect(x - tw / 2 - 1, y0 + 3, tw + 4, th + 2); g.drawImage(tiles[i], x - tw / 2, y0, tw, th); if (a.me) { g.save(); g.shadowColor = '#ffe27a'; g.shadowBlur = 26; framed(g, x - tw / 2, y0, tw, th, wide ? 9 : 5); g.restore(); } framed(g, x - tw / 2, y0, tw, th, wide ? 9 : 5); g.font = `700 13px ${px() ? 'Galmuri11' : "'Gowun Dodum',sans-serif"}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const nm = a.me ? '내 어항' : World.person(a.id).name.split(' ').pop(); g.fillStyle = a.me ? '#ffd34d' : 'rgba(255,250,234,.94)'; g.fillRect(x - plate / 2, y1 + 5, plate, 20); g.fillStyle = '#4a2c1c'; g.fillText(nm, x, y1 + 15.5, 70); g.font = `700 ${top ? 24 : 20}px ${px() ? 'Galmuri11' : "'Gowun Dodum',sans-serif"}`; g.fillStyle = '#fff6dc'; g.strokeStyle = 'rgba(60,30,14,.8)'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeText(cnt[i], x, y1 + 41); g.fillText(cnt[i], x, y1 + 41); });
      const jh = low ? 74 : 84, jw = 56, jy = yj; all.forEach((a, i) => { const x = cw * (i + .5); g.fillStyle = 'rgba(60,30,14,.3)'; g.beginPath(); g.ellipse(x, jy + 1, jw * .5, 6, 0, 0, TAU); g.fill(); });
      while (n < order.length && t > n * STEP) { const i = order[n], from = n % 2 ? 1 : -1; balls.push({ i, id: who[n % who.length], from, t: 0, s: cnt[i] + balls.filter(b => b.i === i && !b.in).length }); n++; }
      const jars = () => all.forEach((a, i) => Pics.fit(g, 'jar', cw * (i + .5), jy - jh / 2 + 3, jw, jh)); if (px()) jars();   // 픽셀 유리병은 속이 비치지 않아 구슬을 앞에 그린다
      const slot = (i, s) => [cw * (i + .5) + ((s % 3) - 1) * 14 + (s / 3 | 0) % 2 * 3 - 1.5, jy - 9 - (s / 3 | 0) * 13.5];
      for (const b of balls) { b.t += dt * fast; const [x, y] = slot(b.i, b.s), q = clamp((b.t - .62) / .38, 0, 1); if (b.t < .62) continue; if (q >= 1 && !b.in) { b.in = 1; cnt[b.i]++; Sound.pop(); Sound.buzz(6); } const sx = cw * (b.i + .5) + b.from * 26, sy = H - tall * .67; g.save(); g.translate(sx + (x - sx) * q, q < 1 ? sy + (y - sy) * q - Math.sin(q * Math.PI) * (sy - jy + jh * .9) : y); Pics.draw(g, 'marble', 15); g.restore(); }
      if (!px()) jars();
      for (const b of balls) { const e = b.t; if (e > 1.9) continue; const goal = cw * (b.i + .5) + b.from * 26, off = b.from < 0 ? -30 : W + 30, a = Math.min(1, e / .55), z = clamp((e - 1.15) / .75, 0, 1), x = off + (goal - off) * a + (off - goal) * z; World.put(g, b.id, x, H - 8 - (e > .55 && e < .9 ? Math.sin((e - .55) / .35 * Math.PI) * 7 : 0), tall, e * 9, z ? b.from : -b.from); }
      if (n >= order.length && balls.every(b => b.t > 1.4)) { end += dt; if (end > .7) { over = true; box.close(); result(p, r, f, j, h); } }
    });
  }
  function framed(g, x, y, w, h, b) {
    const im = Decorate.sheetOf(View.style + '-4'); if (!im) return; const [X, Y, sw, sh] = DECOR_ART[View.style].frame, H = sh * .95, bx = sw * .2, by = H * .172, sx = [0, bx, sw - bx, sw], sy = [0, by, H - by, H], dx = [x - b, x + b * .6, x + w - b * .6, x + w + b], dy = [y - b, y + b * .6, y + h - b * .6, y + h + b];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) g.drawImage(im, X + sx[i], Y + sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]);
  }
  const halls = {}; function hall(g, W, H) {                         // 저녁의 천막 전시장
    const st = View.style + '-expo-hall' + (W > H ? '-wide' : ''), im = halls[st] ||= Object.assign(new Image(), { src: `art/flow/${st}.webp` }); if (im.naturalWidth) { g.imageSmoothingEnabled = !px(); const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = W / k, h = H / k; return g.drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - h) * .5, w, h, 0, 0, W, H); }
    g.fillStyle = '#5a3b34'; g.fillRect(0, 0, W, H);   // 그림을 읽는 동안의 바탕색
  }
  function result(p, r, f, j, got) { hold = 0;
    Sound.win(r.place === 1 ? 3 : r.place < 4 ? 2 : 1); const h = innerHeight < 500 ? 132 : innerHeight < 640 ? 180 : 250, w = span(r.T, h, Fit.wide ? 400 : 300); sheet(r.place < 4 ? `${PLACE[r.place]} 리본을 받았어요!` : '전시회를 마쳤어요', [el('div', { class: 'exhero' }, pic(r.T, f, w, h), el('span', { class: 'exrib pop' }, ribbon(r.place, 78))), el('p', { class: 'center' }, `손님 ${got}명이 좋아했고, 구슬 ${r.n[0]}개를 받았어요`), el('div', { class: 'exgauge big' }, [['모양', j.a], ['주제', j.b], ['베타', j.c]].map(([n, v]) => el('span', {}, el('b', {}, n), stars(v)))), r.full ? null : el('p', { class: 'center muted' }, `다음에는 : ${[[j.b, '주제에 맞는 장식을 더 놓아 봐요'], [j.a, '점선에 더 가깝게 쌓아 봐요'], [j.c, '숨을 곳, 쉴 잎, 헤엄칠 자리를 챙겨요'], [2.5, '손님이 찾는 장식을 더 빨리 비춰요']].sort((x, y) => x[0] - y[0])[0][1]}`), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${r.coin}`), r.plea ? Easy.loot(World.pic('gold', 44, 'item'), '부탁 점수', '+1') : null, r.star ? Easy.loot('star', '완벽한 전시') : null, r.gift ? Easy.loot(Easy.decor(r.gift, 58), info(r.gift).name, '선물', 1) : null)], { ic: 'tank', tap: 1, onclose: () => { World.village('plaza'); if (E().pick) choose(); } });
  }

  // 고를 선물: 닫아도 남아 있어 전시회 창을 열면 다시 고를 수 있다
  function choose() {
    const s = S(), e = E(), q = sheet('하나 골라 가져요', [el('p', { class: 'center' }, '리본 점수가 모인 선물이에요'), el('div', { class: 'tiles c3' }, e.pick.map(id => Easy.tile(Easy.decor(id, 66), info(id).name, () => { if (!e.pick) return; e.pick = null; s.decor[id] = (s.decor[id] || 0) + 1; Core.save(); Sound.win(1); q.close(); toast(`${josa(info(id).name, '을', '를')} 받았어요`); }, { full: `${info(id).name} 받기` })))]); return q;
  }

  // ---------- 지난 전시 ----------
  const show1 = x => { const f = Core.byId(x.f), th = THEMES.find(t => t.id === x.th); return sheet(th.name, [el('div', { class: 'exhero' }, pic(x.T, f, ...(h => [span(x.T, h, Fit.wide ? 480 : 316), h])(innerHeight < 640 ? 260 : x.T.dim && x.T.dim[0] > x.T.dim[1] ? 230 : 390)), el('span', { class: 'exrib' }, ribbon(x.place, 78))), el('p', { class: 'center' }, `${Contest.date(x.day)} 전시회. ${x.name}`)], { tap: 1 }); };
  const card = x => { const f = Core.byId(x.f), th = THEMES.find(t => t.id === x.th); return el('button', { type: 'button', class: 'excard', 'aria-label': `${Contest.date(x.day)} ${th.name}. ${PLACE[x.place]}`, onclick: () => { Sound.tap(); show1(x); } }, pic(x.T, f, 132, 150), el('span', { class: 'exrib' }, ribbon(x.place, 44)), el('small', {}, th.name)); };
  const pages = () => [el('p', { class: 'muted' }, `전시회에 나간 어항 ${E().n}번`), el('div', { class: 'excards' }, E().pics.slice().reverse().map(card))];
  const gallery = () => sheet('지난 전시', pages(), { full: true });
  // "오늘" 줄: 새 주제가 온 뒤 사흘, 또는 꾸미던 것이 남았을 때
  function todo() { if (!on() || !mate()) return null; const e = E(); if (e.done || e.seen === e.w && S().today.expo !== 1 && left() < EVERY && !(e.T && e.T.items.length)) return null; if (left() < EVERY - 2 && !(e.T && e.T.items.length)) return null; return { pic: World.pic('gold', 40, 'item'), name: `어항 전시회. 이번 주제는 ${now().th.name}`, fn: open, why: 'plant', fresh: left() === EVERY }; }   // fresh: 문을 연 첫날에는 매일 있는 일에 밀려나지 않는다
  const row = make => on() ? make('어항 전시회', E().done ? `다녀왔어요. 다음 주제까지 ${left()}일` : `이번 주제는 ${now().th.name}. ${left()}일 남았어요`, open) : null;
  const _ = { ASKS, asked, choose, goal, plan, now, E, judge, build, rivals, votes, strength, settle, finish, welcome, week, left, aim, total, reg, std, pic, measure };
  return { THEMES, SHAPES, GIFT, on, open, edit, todo, row, pages, dressed, count: () => ((S().expo || {}).pics || []).length, get live() { return live; }, get hold() { return hold; }, _ };
})();
