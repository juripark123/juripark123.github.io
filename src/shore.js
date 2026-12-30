// 장소마다 다른 땅과 물. 걷는 화면(walk.js)에서 야생 베타가 숨는 법과 뜨는 법, 풀숲이 하는 일, 발자국이 장소마다 다르다
// 논: 그림자 뜨기. 연못: 흔들리는 연잎 들추기. 개울: 물살을 타고 내려오는 것을 앞에서 뜨기. 야자 숲: 물이 빠지면 웅덩이로 모인다
// 습지: 검붉은 물이라 거품만 보인다. 폭포: 뛰어오를 때 누르기. 사원: 돌 물고기 사이에 숨은 진짜 찾기. 호수: 달빛이 비칠 때만 보인다
// 저장하는 것은 처음 한 번 알려 주었는지(S.tips['way-지역'])뿐이다
const Shore = (() => {
  const S = () => Core.S, R = Math.random, pick = a => a[R() * a.length | 0], TAU = Math.PI * 2, K = 844 / 390, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FLOAT = [['leafgreen'], ['leafgreen'], ['maple', 'almond', 'mapleaf'], []];   // 물에 떠내려오는 잎: 단풍은 가을에만
  const COVER = { field: ['rice', 1.05], lotus: ['leafcup', 1.05], forest: ['fern', .95], nipa: ['nipah', 1.15], marsh: ['reed', 1.1], falls: ['wetrock', .8], ruins: ['urn', .75], lake: ['moonbush', .95], wash: ['tub', .85], mill: ['sheaf', 1], farm: ['jars', .85], peat: ['pandan', 1.05], reed: ['cattail2', 1.2], maple: ['reed', 1], spring: ['tub', .85], warm: ['snowpile', .9] };
  // 새 장소의 물고기는 있던 방식을 빌린다: 물살 타고 내려오기, 뛰어오르기, 빛이 비칠 때만 보이기. 빨래터는 그림자 뜨기
  const WAY = { mill: 'forest', farm: 'falls', peat: 'lake', reed: 'marsh', maple: 'lotus', spring: 'lake', warm: 'forest' };
  // 논의 벼는 철을 따라간다: 봄에는 풀숲, 여름에는 푸른 벼, 가을과 겨울에는 누런 벼
  const cover = land => land !== 'field' || Core.season() > 1 ? COVER[land] : Core.season() ? ['ricegreen', 1.05] : ['bush', .8];
  const TIP = { lotus: '흔들리는 연잎을 떠 보세요', forest: '물고기가 내려오는 앞쪽을 눌러 떠요', nipa: '물이 빠지면 물고기가 웅덩이로 모여요', marsh: '물고기는 거품이 나는 곳에 숨어요', falls: '물고기가 뛰어오를 때 톡 눌러요', ruins: '돌 물고기 사이에 진짜가 있어요', lake: '물고기는 달빛이 비칠 때만 보여요', mill: '물고기가 내려오는 앞쪽을 눌러 떠요', farm: '물고기가 뛰어오를 때 톡 눌러요', peat: '물고기는 물빛이 밝을 때만 보여요', reed: '부들 사이 거품이 나는 곳을 떠요', maple: '흔들리는 단풍잎 밑을 떠 보세요', spring: '물고기는 김이 걷힌 자리에서만 보여요', warm: '물고기가 내려오는 앞쪽을 눌러 떠요' };
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * K);
  // 물 한 곳을 가로지르는 물길: 위쪽 끝에서 아래쪽 끝으로 [x, y]
  function course(Q, v) {
    const xs = Q.map(p => p[0]), lo = Math.max(v.l, Math.min(...xs)), hi = Math.min(v.r, Math.max(...xs)), L = []; for (let i = 0; i <= 16; i++) { const x = lo + (hi - lo) * i / 16, ys = []; for (let y = .3; y < v.b; y += .006) if (Walk.wet({ water: [Q] }, x, y)) ys.push(y); if (ys.length > 1) L.push([x, ys.reduce((a, b) => a + b) / ys.length]); }
    if (L.length > 1 && L[0][1] > L[L.length - 1][1]) L.reverse(); return L;
  }
  const at = (L, u) => { const t = clamp(u, 0, .9999) * (L.length - 1), i = t | 0, f = t - i; return [0, 1].map(k => L[i][k] + (L[i + 1][k] - L[i][k]) * f); };
  const heart = (Q, v) => { const P = Q.map(([x, y]) => [clamp(x, v.l - .05, v.r + .05), clamp(y, 0, v.b)]); return [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; };

  // ---------- 화면에 놓기. walk.js와 wander.js가 놓은 뒤에 한 번 ----------
  function fill(T, M, v, Z) {
    if (Winter.frozen(T.land)) { Z.sh = { land: '', at: 'field', t: 0, steps: [], loose: [] }; return; }   // 언 물가
    const at = COVER[T.land] ? T.land : 'field', land = WAY[at] || at, sh = Z.sh = { land, at, t: R() * 9, steps: [], loose: [] }, fish = Z.o.filter(o => o.k === 'betta'), far = M.path.length - 1;
    const spots = (n, gap) => { const L = []; for (let i = 0; i < n * 14 && L.length < n; i++) { const a = Walk.inWater(M, v, at === 'maple'); if (a && a[1] > v.t + (i < n * 11 ? .04 : 0) && !L.some(b => Math.hypot(a[0] - b[0], (a[1] - b[1]) * K) < gap)) L.push(a); } return L; };
    for (const o of fish) for (let i = 0; i < 40 && o.y < v.t + .05; i++) { const a = Walk.inWater(M, v); if (a) { o.x = o.tx = a[0]; o.y = o.ty = a[1]; o.Q = a[2]; } }   // 짧은 화면에서 위쪽 표시에 가리지 않게
    for (const o of Z.o) if (o.k === 'bush') { o.land = at; o.p = R() * 9; if (at === 'marsh') { let c = .5, b = 9; for (let i = 0; i <= far * 8; i++) { const a = Walk.along(M, i / 8), e = Math.abs(a[1] - o.y); if (e < b) { b = e; c = a[0]; } } const x = o.x + (o.x < c ? -.055 : .055); if (x > v.l + .03 && x < v.r - .03) o.x = x; } }   // 갈대가 나무 길의 판자 위에 솟지 않게 길 밖으로 조금 민다
    if (at === 'marsh') for (const o of Z.o) if (o.k === 'dig' && o.y > .6 && o.y < .87) for (let i = 0; i < 24; i++) { const a = [.5 + (R() - .5) * .3, .5 + R() * .07]; if (!Z.o.some(q => q !== o && dist(q, { x: a[0], y: a[1] }) < .085)) { o.x = a[0]; o.y = a[1]; break; } }   // 파는 자리는 판자가 아니라 흙 위에
    if (land === 'field') for (let i = 0; i < 3; i++) { const t = (.08 + R() * .5) * far, [x0, y] = Walk.along(M, t), x = x0 + (R() < .5 ? -1 : 1) * (.7 + R() * .3) * M.path[Math.round(t)][2]; if (x > v.l && x < v.r && y < v.b - .02 && !Walk.wet(M, x, y) && !Z.o.some(o => dist(o, { x, y }) < .1)) Z.o.push({ k: 'bush', x, y, p: R() * 9, land }); }
    if (land === 'lotus') { const L = spots(6, .13); L.forEach((a, i) => Z.o.push({ k: 'pad', x: a[0], y: a[1], p: i * 1.7, r: .85 + R() * .3, n: i })); fish.forEach(o => under(Z, o)); }
    if (land === 'forest' || land === 'falls') { sh.flow = M.water.map(Q => course(Q, v)).filter(L => L.length > 3); if (land === 'forest' && sh.flow.length) { fish.forEach(o => { o.run = sh.flow[M.water.indexOf(o.Q)] || sh.flow[0]; o.u = R() * .3; }); if (FLOAT[Core.season()].length) for (let i = 0; i < 9; i++) sh.loose.push({ L: sh.flow[i % sh.flow.length], u: R(), v: .05 + R() * .03, w: R() * 2 - 1, id: pick(FLOAT[Core.season()]) }); } }
    if (land === 'nipa') { sh.mid = M.water.map(Q => heart(Q, v)); sh.shells = spots(7, .1).map(a => ({ x: a[0], y: a[1], p: R() * 9, id: R() < .6 ? 'shell' : 'coin' })).filter(a => out(sh, M, a.x, a.y)); fish.forEach(o => { o.i = Math.max(0, M.water.indexOf(o.Q)); }); }
    if (land === 'marsh') fish.forEach(o => { o.bub = 1 + R(); });
    if (land === 'lake') for (const o of fish) for (let i = 0; i < 60 && o.Q !== M.water[0]; i++) { const a = Walk.inWater(M, v); if (a && a[2] === M.water[0]) { o.x = o.tx = a[0]; o.y = o.ty = a[1]; o.Q = a[2]; } }   // 빛은 첫째 물에만 비친다. 다른 물에 있으면 영영 안 보인다
    if (land === 'falls') fish.forEach(o => { o.wait = 1 + R(); });
    if (land === 'ruins') { const L = spots(3 + fish.length, .13); fish.forEach(o => { const a = L.shift(); if (a) { o.x = o.tx = a[0]; o.y = o.ty = a[1]; o.Q = a[2]; } o.hold = 1; o.face = R() < .5 ? 1 : -1; }); L.slice(0, 3).forEach(a => Z.o.push({ k: 'statue', x: a[0], y: a[1], pool: a[2], p: R() * 9, face: R() < .5 ? 1 : -1 })); }
  }
  // 물이 빠졌을 때 드러나는 자리인가
  // 물이 빠진 자리. 화면 옆으로 이어지는 물은 옆이 마르지 않고 길 쪽 물가와 위아래만 물러난다
  const ebb = (Q, c, k) => Q.map(([x, y]) => [x < .02 ? -.12 : x > .98 ? 1.12 : c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]);
  const DRY = .5, out = (sh, M, x, y) => { const i = M.water.findIndex(Q => Walk.wet({ water: [Q] }, x, y)); if (i < 0) return false; return !Walk.wet({ water: [ebb(M.water[i], sh.mid[i], DRY)] }, x, y); };
  // 물의 높이. 1은 가득, 0은 다 빠짐. 다섯 숨쯤 가득하다가 스르르 빠져 웅덩이가 된다
  const tide = t => { const u = t % 13; return u < 4.5 ? 1 : u < 6 ? 1 - ease((u - 4.5) / 1.5) : u < 11 ? 0 : u < 12.5 ? ease((u - 11) / 1.5) : 1; }, ease = u => u * u * (3 - 2 * u);
  function under(Z, o) { const L = Z.o.filter(q => q.k === 'pad' && !q.off); if (!L.length) { o.cover = 0; return; } const near = L.filter(q => q !== o.pad), q = o.pad = pick(near.length ? near : L); o.cover = 1; o.x = o.tx = q.x; o.y = o.ty = q.y; o.still = 1e9; }

  // ---------- 물고기의 움직임. 맡아서 움직였으면 true ----------
  function swim(o, A, dt) {
    const Z = A.Z, sh = Z.sh; if (!sh) return false; const land = sh.land; o.rush = Math.max(0, (o.rush || 0) - dt);
    if (o.k !== 'betta') { if (land !== 'nipa' || tide(sh.t) > .5 || !out(sh, A.M, o.x, o.y)) return false; const c = sh.mid[Math.max(0, A.M.water.indexOf(o.Q))]; o.x += (c[0] - o.x) * dt * 1.2; o.y += (c[1] - o.y) * dt * 1.2; return true; }
    if (land === 'lotus') { if (o.cover) return true; if ((o.bare = (o.bare || 0) - dt) > 0) return false; const L = Z.o.filter(q => q.k === 'pad' && !q.off); if (!L.length) return false; o.goal = o.goal && !o.goal.off ? o.goal : L.sort((a, b) => dist(a, o) - dist(b, o))[0]; const d = dist(o.goal, o), s = .3 * dt; if (d < s + .01) { o.cover = 1; o.pad = o.goal; o.goal = null; o.x = o.pad.x; o.y = o.pad.y; } else { o.face = Math.sign(o.goal.x - o.x) || 1; o.x += (o.goal.x - o.x) / d * s; o.y += (o.goal.y - o.y) / d * s; } return true; }
    if (land === 'forest' && o.run) { if (o.gone > 0) { o.gone -= dt; if (o.gone <= 0) { o.u = 0; o.run = pick(sh.flow); } return true; } const len = Math.hypot(o.run[0][0] - o.run[o.run.length - 1][0], (o.run[0][1] - o.run[o.run.length - 1][1]) * K); o.u += dt * (o.rush ? .3 : .115) / Math.max(.2, len); const a = at(o.run, o.u); o.face = Math.sign(o.run[o.run.length - 1][0] - o.run[0][0]) || 1; o.x = a[0]; o.y = a[1] + Math.sin(A.w.t * 1.7 + o.p) * .006; if (o.u >= 1) { o.gone = .8; } return true; }
    if (land === 'nipa') { const L = tide(sh.t), c = sh.mid[o.i] || sh.mid[0]; if (L > .9) return false; if (out(sh, A.M, o.x, o.y)) { o.x += (c[0] - o.x) * dt * 1.6; o.y += (c[1] - o.y) * dt * 1.6; o.face = Math.sign(c[0] - o.x) || 1; } else { o.x = clamp(o.x + Math.cos(A.w.t * .9 + o.p) * .02 * dt, 0, 1); } o.tx = o.x; o.ty = o.y; o.still = 1; return true; }
    if (land === 'marsh') { if ((o.bub -= dt) <= 0) { o.bub = Able.get(A.T.f, 'eye') > 3 ? 1.5 : 2.2; o.puff = 1; Sound.drip && Sound.drip(); } o.puff = Math.max(0, (o.puff || 0) - dt / 1.3); return false; }
    if (land === 'falls') { if (o.held) return true; if (o.air) { o.leap += dt / 1.35; o.x = clamp(o.x + o.face * .07 * dt, A.v.l, A.v.r); if (o.leap >= 1) { o.air = 0; o.leap = 0; o.wait = 1.3 + R() * .9; o.tx = o.x; o.ty = o.y; Sound.plop(); A.spark(A.X(o.x), A.Y(o.y), '#eafcff', 12); } return true; } if ((o.wait -= dt) <= 0) { o.air = 1; o.leap = 0; Sound.splash(); A.spark(A.X(o.x), A.Y(o.y), '#eafcff', 10); return true; } o.still = Math.min(o.still, .2); return false; }
    if (land === 'ruins') { if (o.hold) { o.hold += dt; return true; } const d = Math.hypot(o.tx - o.x, (o.ty - o.y) * K), s = .5 * dt; if (d < s + .01) { o.x = o.tx; o.y = o.ty; o.hold = 1; } else { o.face = Math.sign(o.tx - o.x) || 1; o.x += (o.tx - o.x) / d * s; o.y += (o.ty - o.y) / d * s; } return true; }
    if (land === 'lake') { const m = sh.moon; if (!m) return false; const d = Math.hypot(m.x - o.x, (m.y - o.y) * K); o.lit = clamp((o.lit || 0) + dt * (d < .17 ? 3 : -2), 0, 1); if (d > .06) { const s = .085 * dt / d, nx = o.x + (m.x - o.x) * s, ny = o.y + (m.y - o.y) * s; if (Walk.wet(A.M, nx, ny)) { o.x = nx; o.y = ny; } o.face = Math.sign(m.x - o.x) || 1; } return true; }
    return false;
  }
  function step(A, dt, stop) {
    const Z = A.Z, sh = Z.sh; if (!sh || stop) return; sh.t += dt; const w = A.w;
    if (!sh.told && (sh.wait = (sh.wait || 0) + dt) > .9) { sh.told = 1; const k = 'way-' + sh.at; if (TIP[sh.at] && !S().tips[k] && Z.o.some(o => o.k === 'betta' && !o.nap)) { S().tips[k] = 1; toast(TIP[sh.at], 3600); } }
    // 발자국
    if (w.to && !w.busy) { if (!sh.last || dist(sh.last, Z) > .035 + A.tall(Z.y) * .12) { sh.last = { x: Z.x, y: Z.y }; sh.side = -(sh.side || 1); sh.steps.push({ x: Z.x, y: Z.y, s: sh.side, t: 0, r: R() }); if (sh.steps.length > 26) sh.steps.shift(); } }
    for (const s of sh.steps) s.t += dt; sh.steps = sh.steps.filter(s => s.t < 3.2);
    for (const l of sh.loose) { l.u += l.v * dt; if (l.u > 1) l.u = 0; }
    if (sh.land === 'nipa') { const L = tide(sh.t); if (L < .2 && !sh.low) { sh.low = 1; Sound.wave ? Sound.wave() : Sound.splash(); } if (L > .8) sh.low = 0; }
    if (sh.land === 'lake') { const Q = A.M.water, i = 0, c = course.memo && course.memo.Q === Q[i] ? course.memo.L : (course.memo = { Q: Q[i], L: course(Q[i], A.v) }).L; if (c.length > 1) { const a = at([...c].sort((p, q) => p[0] - q[0]), .5 + (sh.at === 'spring' ? .24 : sh.at === 'lake' ? .37 : .46) * Math.sin(sh.t * .42)); sh.moon = { x: a[0], y: a[1] + Math.sin(sh.t * .9) * .012 }; } }
    for (const o of [...Z.o]) {
      if (o.k === 'pad' && o.off) { o.off += dt; if (o.off > .9) A.drop(o); }
      if (o.used) { o.used += dt; if (o.used > (LAST[o.land] || .5)) A.drop(o); }
      if (o.k === 'statue' && o.up) { o.up += dt; if (o.up > 1) A.drop(o); }
      if (o.k === 'coco') { if (o.go > 0) { o.go -= dt; o.at = Math.max(.02, o.at - dt * .55); const b = Walk.along(A.M, o.at); o.x += (b[0] + o.dx - o.x) * Math.min(1, dt * 5); o.y = Math.min(b[1], A.v.b - .02); o.turn = (o.turn || 0) + dt * 9; } else o.rest = (o.rest || 0) + dt; if ((o.rest > .15 || o.go < .5) && dist(o, Z) < Math.max(.07, A.tall(Z.y) * K * .4)) crack(A, o); }
    }
  }
  // ---------- 풀숲. 장소마다 스칠 때 일어나는 일이 다르다 ----------
  const LAST = { field: .45, lotus: .6, forest: .5, nipa: .6, marsh: .7, falls: .8, ruins: .45, lake: .9, wash: .6, mill: .6, farm: .6, peat: .6, reed: .7, maple: .6, spring: .6, warm: .6 };
  const money = (A, x, y, n) => { S().coin += n; Sound.coin(); A.pop(x, y - 20, '+' + n, 'coin'); };
  function toss(A, o, L) { L.forEach((q, i) => { const c = Walk.near(A.M, o.x + (i ? (i % 2 ? .07 : -.07) : 0), o.y + .012); A.Z.o.push({ k: q.id ? 'item' : 'coin', p: R() * 9, x: c[2], y: Math.min(c[3], A.v.b - .02), ...q }); }); }
  function touch(A, o) {                                           // 스친 풀숲
    if (o.used) return true; const land = o.land; if (!land) return false; const x = A.X(o.x), y = A.Y(o.y), r = R(); o.used = .001; Sound.buzz(10);
    const DUST = { field: Core.season() > 1 ? '#f0c75a' : '#7fae5a', lotus: '#cfeefa', forest: '#5f9449', nipa: '#a08a4a', marsh: '#f0d8c0', falls: '#dff6fb', ruins: '#b9744a', lake: '#dfe8ff', wash: '#eafaff', mill: '#f0c75a', farm: '#dff2f4', peat: '#7f9a4a', reed: '#f4ead0', maple: '#e2553d', spring: '#eafaff', warm: '#ffffff' }; A.spark(x, y - 14, DUST[land], 14); if (land === 'ruins') { Sound.dig(); A.spark(x, y - 10, '#7a8f4a', 8); } else if (land === 'falls' || land === 'wash' || land === 'spring') Sound.splash(); else if (land === 'farm') Sound.pop(); else if (land === 'lake') Sound.glow(1 + (A.Z.sh.glow = (A.Z.sh.glow || 0) + 1) * 2); else Sound.rustle();
    if (land === 'nipa') { A.Z.o.push({ k: 'coco', x: o.x, y: o.y, at: Walk.near(A.M, o.x, o.y)[1], dx: 0, go: 1.1, p: 0 }); return true; }
    const c = o.sure || r < .45 ? Trip.meet('land') || Trip.meet('floor') : null; if (c) { A.w.pops.push({ x, y: y - 20, c: c.id, s: c.name, t: 2, hop: 1 }); Sound.good(); return true; }
    if (land === 'field') toss(A, o, R() < .5 ? [{ id: 'straw' }] : [{ n: 2 }]);
    else if (land === 'lotus') toss(A, o, R() < .3 ? [{ id: 'marble' }] : [{ n: 3 }]);
    else if (land === 'falls') toss(A, o, R() < .55 ? [{ id: 'stone' }] : [{ n: 3 }]);
    else if (land === 'ruins') toss(A, o, R() < .4 ? [{ id: 'relic' }] : [{ n: 2 }, { n: 2 }]);
    else if (land === 'lake') toss(A, o, R() < .3 ? [{ id: 'shell' }] : [{ n: 1 }, { n: 1 }, { n: 1 }]);
    else R() < .6 ? A.gain(o, pick(Land.of(A.T.land).item)) : money(A, x, y, 2); return true;
  }
  function crack(A, o) { A.drop(o); const x = A.X(o.x), y = A.Y(o.y); Sound.pop(); Sound.buzz(20); A.spark(x, y - 8, '#f6f1e2', 12); A.Z.o.push({ k: 'half', land: 'nipa', used: .001, x: o.x, y: o.y, p: 0 }); const c = R() < .3 && (Trip.meet('land') || Trip.meet('floor')); if (c) { A.w.pops.push({ x, y: y - 20, c: c.id, s: c.name, t: 2, hop: 1 }); Sound.good(); } else R() < .45 ? A.gain(o, pick(['shell', 'wood'])) : money(A, x, y, 3); }

  // ---------- 뜨기 ----------
  // 누른 자리. 뛰어오른 물고기를 눌렀으면 그 물고기
  const high = (o, A) => { const y = A.Y(o.y); return Math.max(Math.min(y, 96), y - Math.sin(clamp(o.leap || 0, 0, 1) * Math.PI) * A.sc.h * .15); };
  function tap(A, x, y) { if (!A.Z.sh || A.w.net) return false; const o = A.Z.o.find(o => o.k === 'betta' && o.air && !o.held && Math.hypot(A.X(o.x) - x, high(o, A) - y) < 62); if (!o) return false; o.held = 1; A.w.snag = o; A.w.hunt = 1; A.w.to = null; A.w.then = null; A.scoop(o.x, (high(o, A) - A.sc.y) / A.sc.h); return true; }
  // 뜰채가 닿은 자리. 다른 일이 일어났으면 true, 잡은 물고기가 정해졌으면 그 물고기
  function scoop(A, x, y, r) {
    const Z = A.Z, sh = Z.sh; if (A.w.snag) { const o = A.w.snag; A.w.snag = null; return o; } if (!sh) return false; const gap = o => Math.hypot(A.X(o.x) - x, A.Y(o.y) - y);
    if (sh.land === 'lotus') { const bare = Z.o.find(o => o.k === 'betta' && !o.cover && gap(o) < r + 10); if (bare) return bare; const q = Z.o.filter(o => o.k === 'pad' && !o.off && gap(o) < r + 16).sort((a, b) => gap(a) - gap(b))[0]; if (!q) return false; q.off = .001; Sound.rustle(); A.spark(A.X(q.x), A.Y(q.y), '#8fce6a', 8); const f = Z.o.find(o => o.k === 'betta' && o.cover && o.pad === q); if (f) { f.cover = 0; f.pad = null; f.bare = 2.6; f.still = .5; f.tx = f.x; f.ty = f.y; Sound.good(); Sound.buzz(30); } else if (R() < .3) { const c = Trip.meet(pick(['top', 'mid'])); if (c) { A.w.pops.push({ x, y: y - 16, c: c.id, s: c.name, t: 2.2 }); Sound.good(); } else money(A, x, y, 2); } else if (R() < .5) money(A, x, y, 2); return true; }
    if (sh.land === 'nipa' && tide(sh.t) < .5) { const L = sh.shells.filter(a => gap(a) < r + 8); if (L.length && !Z.o.some(o => o.k === 'betta' && gap(o) < r)) { for (const a of L) { sh.shells.splice(sh.shells.indexOf(a), 1); a.id === 'coin' ? money(A, A.X(a.x), A.Y(a.y), 3) : A.gain(a, a.id); } return true; } }
    if (sh.land === 'ruins') { const f = Z.o.find(o => o.k === 'betta' && gap(o) < r + 10); if (f) return f; const q = Z.o.find(o => o.k === 'statue' && !o.up && gap(o) < r + 10); if (q) { q.up = .001; Sound.dig(); A.spark(A.X(q.x), A.Y(q.y), '#aab59a', 12); money(A, A.X(q.x), A.Y(q.y), 2); for (const o of Z.o) if (o.k === 'betta' && o.hold) { for (let i = 0; i < 12; i++) { const a = Walk.inWater(A.M, A.v, 1); if (a && a[2] === o.Q && !Z.o.some(b => b !== o && b.k === 'statue' && !b.up && Math.hypot(b.x - a[0], (b.y - a[1]) * K) < .12)) { o.tx = a[0]; o.ty = a[1]; o.hold = 0; break; } } } return true; } }
    return false;
  }

  // ---------- 그리기 ----------
  const poly = (g, A, Q, c, k) => { const P = ebb(Q, c, k).map(p => [A.X(A.sc.wide && p[0] < 0 ? -.5 : A.sc.wide && p[0] > 1 ? 1.5 : p[0]), A.Y(p[1])]), n = P.length; g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); };
  let mud = null;
  function below(g, A) {                                           // 물건들 아래: 발자국, 갯벌, 달빛, 떠가는 잎
    const Z = A.Z, sh = Z.sh; if (!sh) return; const land = sh.land, t = A.w.t;
    if (land === 'nipa') { const L = tide(sh.t); if (L < .99) { const k = 1 - (1 - DRY) * (1 - L), a1 = Math.min(1, (1 - L) * 1.6), D = 4, w = Math.ceil(A.sc.W / D), hh = Math.ceil(A.sc.H / D); g.save();
      // 드러난 갯벌: 작은 그림판에 그려 키우면 물가가 칼로 자른 듯하지 않고 번진다
      if (!mud || mud.width !== w || mud.height !== hh) mud = el('canvas', { width: w, height: hh }); const m = mud.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, w, hh); m.scale(1 / D, 1 / D);
      A.M.water.forEach((Q, i) => { const c = sh.mid[i], N = 7; m.fillStyle = 'rgba(207,178,131,.3)'; for (let j = 0; j < N; j++) { const u = j / (N - 1), a = 1 - u * .11, b = k * (.8 + u * .26); if (a <= b) continue; m.beginPath(); poly(m, A, Q, c, a); poly(m, A, Q, c, b); m.fill('evenodd'); } });   // 옅은 띠를 겹쳐 물가가 붓으로 그은 줄이 아니라 젖은 흙처럼 풀린다
      // 갯벌의 결은 모래밭 그림(-play의 top-sand)으로.
      const sand = Pics.art('top-sand'); if (sand) { m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-in'; m.drawImage(sand.im, sand.x, sand.y, sand.w, sand.h, 0, 0, w, hh); m.globalCompositeOperation = 'source-over'; }
      if (A.sc.wide) { m.setTransform(1, 0, 0, 1, 0, 0); const f = m.createLinearGradient(A.X(-.42) / D, 0, A.X(1.42) / D, 0); [[0, 0], [.21, 1], [.79, 1], [1, 0]].forEach(([p, a]) => f.addColorStop(p, `rgba(0,0,0,${a})`)); m.globalCompositeOperation = 'destination-in'; m.fillStyle = f; m.fillRect(0, 0, w, hh); m.globalCompositeOperation = 'source-over'; }   // 넓은 창에서는 갯벌이 옆 그림 속으로 서서히 풀린다
      g.globalAlpha = a1 * .72; g.imageSmoothingEnabled = true; g.drawImage(mud, 0, 0, w * D, hh * D); g.save(); g.beginPath(); A.M.water.forEach((Q, i) => { poly(g, A, Q, sh.mid[i], .82); poly(g, A, Q, sh.mid[i], k * .93); }); g.clip('evenodd'); g.fillStyle = 'rgba(120,92,52,.75)'; g.globalAlpha = a1 * .5; for (let j = 0; j < 70; j++) { const x = A.sc.W * (j * .618 % 1), y = A.sc.H * (.12 + .8 * (j * .3819 % 1)), q = 1.2 + j % 3; A.sc.wide && (x < A.X(-.05) || x > A.X(1.05)) || (g.beginPath(), g.ellipse(x, y, q * 1.6, q * .7, 0, 0, TAU), g.fill()); } g.restore(); g.globalAlpha = 1;
      if (L < .6) for (const a of sh.shells) { const x = A.X(a.x), y = A.Y(a.y), s = Math.max(22, A.tall(a.y) * A.sc.h * .26); g.globalAlpha = clamp((.6 - L) * 4, 0, 1); A.glow(g, x, y, s, 'rgba(255,246,200,.7)'); A.item(g, a.id, x, y - s * .2, s); } g.restore(); } }
    if (land === 'lake' && sh.moon) { const m = sh.moon, x = A.X(m.x), y = A.Y(m.y), r = A.sc.w * .19; g.save(); if (sh.at !== 'lake') { g.beginPath(); for (const Q of A.M.water) { Q.forEach((p, i) => i ? g.lineTo(A.X(p[0]), A.Y(p[1])) : g.moveTo(A.X(p[0]), A.Y(p[1]))); g.closePath(); } g.clip(); } g.translate(x, y); g.scale(1, .42); const c = g.createRadialGradient(0, 0, 4, 0, 0, r); (sh.at === 'peat' ? ['rgba(255,240,184,.6)', 'rgba(250,226,160,.34)', 'rgba(240,210,140,0)'] : ['rgba(255,253,228,.92)', 'rgba(238,242,255,.5)', 'rgba(210,222,255,0)']).forEach((k, i) => c.addColorStop([0, .55, 1][i], k));   // 검은 물 숲은 나무 사이로 든 햇빛이라 노르스름하게
      g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.6; if (sh.at === 'lake') for (let i = 0; i < 4; i++) { const w = r * (.25 + .12 * Math.sin(t * 2 + i * 2)); g.beginPath(); g.moveTo(x - w + i * 6 - 9, y - 12 + i * 8); g.lineTo(x + w + i * 6 - 9, y - 12 + i * 8); g.stroke(); } }
    for (const l of sh.loose) { const a = at(l.L, l.u), y = a[1] + l.w * .012, s = Math.max(11, A.tall(y) * A.sc.h * .13), e = Math.min(1, l.u * 8, (1 - l.u) * 8); g.save(); g.globalAlpha = Math.max(0, e); g.translate(A.X(a[0] + l.w * .01), A.Y(y)); g.scale(1, .6); g.rotate(t * .5 + l.w * 9); Pics.draw(g, l.id, s); g.restore(); }
    for (const s of sh.steps) { const land = sh.at, h = A.tall(s.y) * A.sc.h, x = A.X(s.x) + s.s * h * .06, y = A.Y(s.y), u = s.t; g.save();
      if (land === 'lake') { g.globalAlpha = Math.max(0, 1 - u / 3); A.glow(g, x, y, h * .16, 'rgba(190,214,255,.9)'); g.fillStyle = '#f4f7ff'; g.beginPath(); g.ellipse(x, y, h * .035, h * .018, 0, 0, TAU); g.fill(); }
      else if (land === 'marsh' || land === 'falls' || land === 'lotus' || land === 'ruins') { if (u < 1) { g.globalAlpha = (1 - u) * .75; g.strokeStyle = land === 'marsh' ? '#7c2f1c' : '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, h * (.04 + u * .12), h * (.016 + u * .045), 0, 0, TAU); g.stroke(); } if (land === 'marsh') { g.globalAlpha = Math.max(0, .4 - u * .125); g.fillStyle = '#5a2314'; g.beginPath(); g.ellipse(x, y, h * .05, h * .022, 0, 0, TAU); g.fill(); } }
      else if (land === 'forest') { if (u < .9) { g.globalAlpha = 1 - u / .9; g.fillStyle = ['#c9752f', '#e0a63f', '#8c9b46'][s.r * 3 | 0]; g.translate(x + s.s * u * h * .3, y - Math.sin(u / .9 * Math.PI) * h * .14); g.rotate(u * 7); g.beginPath(); g.ellipse(0, 0, h * .045, h * .022, 0, 0, TAU); g.fill(); } }
      else { g.globalAlpha = Math.max(0, .42 - u * .13); g.fillStyle = land === 'nipa' ? '#8a6a3c' : land === 'spring' || land === 'warm' ? '#8fa6bb' : '#7d6a45'; g.beginPath(); g.ellipse(x, y, h * .03, h * .016, 0, 0, TAU); g.fill(); if (land === 'nipa') for (const d of [-1, 0, 1]) { g.beginPath(); g.arc(x + d * h * .02, y - h * .024, h * .008, 0, TAU); g.fill(); } } g.restore(); }
  }
  // 물건 하나. 맡아 그렸으면 true
  function thing(g, o, x, y, h, A) {
    const t = A.w.t + (o.p || 0), u = o.used || 0;
    if (o.k === 'bush' && o.land) {
      const [id, k] = cover(o.land), s = Math.max(26, h * .5) * k, e = u / LAST[o.land], sway = Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.3)) * .1; g.save(); g.translate(x, y + s * .06); g.globalAlpha = u ? clamp((1 - e) * 2, 0, 1) : 1;
      if (o.land === 'field' && u) { g.rotate(e * 1.1); g.translate(e * s * .4, 0); } else if (o.land === 'falls') { if (u) { g.translate(s * .9 * ease(e) * (o.x < .5 ? -1 : 1), 0); g.rotate(Math.sin(u * 30) * .08); } } else if (o.land === 'ruins') { if (u) g.scale(1 + e * .5, 1 - e * .8); else g.rotate(sway * .25); } else if (o.land === 'wash' || o.land === 'farm' || o.land === 'spring') g.rotate(u ? Math.sin(u * 26) * .14 * (1 - e) : sway * .22); else if (u) g.transform(1, 0, Math.sin(u * 22) * .22 * (1 - e), 1, 0, 0); else g.transform(1, 0, -sway, 1, 0, 0);
      if (o.land === 'lake') A.glow(g, 0, -s * .5, s * (.7 + (u ? e * .7 : .06 * Math.sin(t * 2))), 'rgba(196,216,255,.7)');
      const ok = Pics.draw(g, id, s, { foot: 1 }); if (ok && o.land === 'lotus') { const roll = Math.sin(t * 1.4), q = s * .13; g.save(); if (u) g.translate(-s * .12 + s * .3 * e, -s * .86 + s * .86 * e * e); else g.translate(-s * .12 + roll * s * .17, -s * .9 + Math.abs(roll) * s * .02); g.fillStyle = 'rgba(214,242,255,.95)'; g.strokeStyle = 'rgba(60,110,140,.8)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, q * .62, q * .5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-q * .2, -q * .15, q * .14, 0, TAU); g.fill(); g.restore(); }
      if (!ok) { g.fillStyle = '#5f9449'; g.beginPath(); g.ellipse(0, -s * .25, s * .4, s * .25, 0, 0, TAU); g.fill(); } g.restore(); return true;
    }
    if (o.k === 'pad') { const r = Math.max(30, h * .4) * o.r * 1.25, f = A.Z.o.find(b => b.k === 'betta' && b.cover && b.pad === o), sh = f ? Math.sin(A.w.t * 13) * Math.max(0, Math.sin(A.w.t * 2.1)) : 0, e = o.off ? Math.min(1, o.off / .9) : 0; g.save(); g.globalAlpha = 1 - e; g.translate(x + e * r * .9 + sh * 2.2, y + Math.sin(t * 1.3) * 1.5 - Math.sin(e * Math.PI) * r * .8); g.rotate(sh * .07 + e * 2.4 + Math.sin(t * .7) * .03); if (e) g.scale(1, 1 - .6 * Math.sin(e * Math.PI)); if (A.T.land === 'maple' && Pics.art('lfred')) for (const [a, b, z, w] of [[-.42, -.2, .72, .5], [.44, -.26, .66, -.7], [-.2, .3, .7, 2.2], [.36, .26, .74, 1], [0, -.02, .78, -.2]]) Pics.draw((g.save(), g.translate(a * r, b * r), g.scale(1, .72), g), 'lfred', r * z, { turn: w }), g.restore();   // 물에 뜬 단풍은 큰 한 장이 아니라 여러 장이 모여 있다
      else if (!Pics.draw(g, Core.season() === 2 ? 'fallpad' : 'pad', r * 1.5)) { g.fillStyle = '#6fa857'; g.beginPath(); g.ellipse(0, 0, r * .75, r * .5, 0, 0, TAU); g.fill(); } g.restore(); if (f) { const q = (A.w.t * .8) % 1; g.save(); g.globalAlpha = (1 - q) * .9; g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, y, r * (.75 + q * .35), r * (.5 + q * .25), 0, 0, TAU); g.stroke(); g.restore(); } return true; }
    if (o.k === 'coco') { const s = Math.max(20, h * .22); g.save(); g.fillStyle = 'rgba(30,40,30,.25)'; g.beginPath(); g.ellipse(x, y, s * .4, s * .13, 0, 0, TAU); g.fill(); g.translate(x, y - s * .45 - (o.go > 0 ? Math.abs(Math.sin(o.go * 9)) * s * .5 : 0)); if (!Pics.draw(g, 'coco', s, { turn: o.turn || 0 })) { g.fillStyle = '#8a5a34'; g.beginPath(); g.arc(0, 0, s * .45, 0, TAU); g.fill(); } g.restore(); return true; }
    if (o.k === 'half') { const s = Math.max(26, h * .28); g.save(); g.globalAlpha = clamp((.6 - u) * 5, 0, 1); g.translate(x, y - Math.sin(Math.min(1, u / .3) * Math.PI) * 9); Pics.draw(g, 'cocohalf', s, { foot: 1 }); g.restore(); return true; }
    if (o.k === 'statue') { const s = Math.max(54, h * .58); g.save(); g.translate(x, y - (o.up ? Math.sin(Math.min(1, o.up) * Math.PI * .5) * 26 : 0)); g.scale(o.face, 1); if (o.up) { g.globalAlpha = clamp((1 - o.up) * 3, 0, 1); Pics.draw(g, 'stonefish', s * .8); } else { g.globalAlpha = .6; const c = shadow(); if (c) g.drawImage(c, -s * .42, -s * .42, s * .84, s * .84); } g.restore(); return true; }
    if (o.k === 'dig' && A.Z.sh && A.Z.sh.land === 'nipa') { const s = Math.max(26, h * .34); g.save(); g.translate(x, y + s * .1); const ok = Pics.draw(g, 'burrow', s * 1.3, { foot: 1 }); g.restore(); return ok; }
    return false;
  }
  // 물속 돌 물고기의 그림자. 그림이 도착한 뒤에 한 번만 만든다
  const dim = {}; function shadow() { const st = View.style; if (dim[st]) return dim[st]; const a = Pics.art('stonefish', st); if (!a) return null; const c = el('canvas', { width: 112, height: 112 }), g = c.getContext('2d'); g.imageSmoothingEnabled = true; const k = 108 / Math.max(a.w, a.h); g.drawImage(a.im, a.x, a.y, a.w, a.h, 56 - a.w * k / 2, 56 - a.h * k / 2, a.w * k, a.h * k); return dim[st] = Trip.shade(c); }
  // 야생 베타. 맡아 그렸으면 true
  function fish(g, o, x, y, h, A) {
    const sh = A.Z.sh; if (!sh) return false; const land = sh.land, t = A.w.t + o.p, s = Math.max(56, h * .62), put = (img, X, Y, a, turn = 0) => { g.save(); g.translate(X, Y); g.scale(o.face, 1); g.rotate(turn); g.globalAlpha = a; g.drawImage(img, -s / 2, -s * .37, s, s * .75); g.restore(); };
    if (land === 'lotus') { if (o.cover) return true; return false; }
    if (land === 'forest') { if (o.gone > 0) return true; const e = clamp(Math.min((o.u || 0) * 9, (1 - (o.u || 0)) * 9), 0, 1); g.save(); g.strokeStyle = `rgba(255,255,255,${.6 * e})`; g.lineWidth = 1.8; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x - o.face * s * .3, y + d * s * .16); g.lineTo(x - o.face * s * (.75 + .12 * Math.sin(t * 8)), y + d * s * .2 - 4); g.stroke(); } g.restore(); put(A.dark(o), x, y, .74 * e, Math.sin(t * 6) * .07); return true; }
    if (land === 'marsh') { put(A.dark(o), x, y, .07 + .2 * (o.puff || 0), Math.sin(t * 2) * .06); if (o.puff) { g.save(); const u = 1 - o.puff; g.globalAlpha = o.puff * .8; g.strokeStyle = '#fff3e2'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, s * (.2 + u * .4), s * (.1 + u * .2), 0, 0, TAU); g.stroke(); for (let i = 0; i < 7; i++) { const a = (u * 1.5 + i * .13) % 1, bx = x + Math.sin(i * 5.1) * s * .2, by = y - s * .05 - a * s * .35; g.globalAlpha = (1 - a) * Math.min(1, o.puff * 3); g.fillStyle = 'rgba(255,236,214,.5)'; g.strokeStyle = '#fff3e2'; g.lineWidth = 1.6; g.beginPath(); g.arc(bx, by, s * (.045 + (i % 3) * .03), 0, TAU); g.fill(); g.stroke(); } g.restore(); } return true; }
    if (land === 'falls') { if (o.air || o.held) { const yy = high(o, A), u = clamp(o.leap || 0, 0, 1); g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 10 + u * 30, 4 + u * 10, 0, 0, TAU); g.stroke(); g.restore(); if (o.held) return true; A.glow(g, x, yy, s * .75, 'rgba(255,250,214,.75)'); put(View.snap(o.f, 150, 112), x, yy, 1, (u - .5) * 1.5); return true; } put(A.dark(o), x, y, .5, Math.sin(t * 5) * .08); return true; }
    if (land === 'ruins') { const wag = o.hold ? Math.max(0, Math.sin(t * 1.6)) * .05 * Math.sin(t * 7) : .1 * Math.sin(t * 12); put(A.dark(o), x, y, .62, wag); if (o.hold && Math.sin(t * 1.6) > .8) { g.save(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x + o.face * s * .4, y - s * .2 - (Math.sin(t * 1.6) - .8) * 40, 2.6, 0, TAU); g.stroke(); g.restore(); } return true; }
    if (land === 'lake') { const a = o.lit || 0; if (a > .02) put(A.dark(o), x, y, .85 * a, Math.sin(t * 2) * .06); if (a < .9) { g.save(); g.fillStyle = '#fdf6c8'; for (let i = 0; i < 3; i++) { g.globalAlpha = (1 - a) * Math.max(0, Math.sin(t * 2.2 + i * 2)) * .9; const q = 2 + i % 2, dx = x + (i - 1) * s * .2, dy = y + Math.sin(i * 3) * s * .1; g.fillRect(dx - q, dy - .7, q * 2, 1.4); g.fillRect(dx - .7, dy - q, 1.4, q * 2); } g.restore(); } return true; }
    return false;
  }
  return { fill, swim, step, touch, tap, scoop, below, thing, fish, tide, COVER, TIP };
})();
