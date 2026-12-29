// 오래 함께한 베타. 함께한 날이 쌓이면 몸이 조금씩 커지고 굵어지고, 그 아이만의 버릇이 셋까지 생기고, 함께 겪은 일이 추억으로 남는다
// 늙거나 약해지지 않는다. 안 해도 잃는 것이 없고 할 일도 늘지 않는다. 자라는 정도와 버릇은 게임 규칙이다
// 저장: 베타의 since(온 날. est: 1이면 예전 저장이라 어림한 날), life = { m: { 추억: 날(0은 언제인지 모름) }, h: [[버릇, 알아챈 날(0은 아직), 본 횟수]], said: 축하한 마디 }. S.long: 어림을 마쳤다
const Long = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, FULL = 112, BIG = .1, STOUT = .7, OPEN = [7, 28, 56], MANY = 4;   // 두 해(112일) 동안 자란다. 몸집 +10%까지. 버릇은 7, 28, 56일째에 하나씩. 네 번 보면 누르지 않아도 알아챈다
  const days = f => f && f.since != null && S() ? Math.max(0, S().day - f.since) : 0, about = f => f.est ? '쯤' : '';
  const grown = f => { const d = Math.min(1, days(f) / FULL); return 1 - (1 - d) ** 1.6; };   // 처음에 빠르게, 뒤로 갈수록 천천히
  const size = f => 1 + BIG * grown(f), stout = f => STOUT * grown(f), stamp = f => Math.round(grown(f) * 100);
  const hash = (f, n) => { let h = 2166136261 ^ n * 7919; for (const c of String(f.id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; };   // 같은 버릇도 아이마다 좋아하는 쪽, 높이, 횟수가 다르다

  // ---------- 버릇 여덟. step은 behavior.js의 연장(K)으로 갈 곳(K.C)과 몸짓(a)을 적고, 끝나면 true ----------
  const HABIT = {
    greet: { name: '마중 나오기', like: ['curious', 'glut'], line: 'M10 34q9-20 18 0t18 0', step(K, st, m, a) { const { C, b, k } = K, n = 3 + (a.r[1] > .5), i = Math.floor(a.t / 1.05); if (i < n) { C.x = K.clamp(st.cam[0] + st.w * (.5 + (i % 2 ? -1 : 1) * a.s * .24), b.l, b.r); C.y = K.clamp(st.cam[1] + st.h * .45, b.t, b.b); C.pull = 1; C.stop = 3; a.pace = 1.7; a.fan = .25; return; } const e = a.t - n * 1.05; C.x = m.x; C.y = m.y; C.front = e < 2.4; a.near = 1.35; a.roll = .1 * Math.sin(e * 8) * K.bump(e, .3, 2.3); a.pace = 1.6; return e > 2.7; } },
    corner: { name: '늘 그 자리', like: ['shy', 'calm'], line: 'M12 12v30h34M18 34a4 4 0 1 0 .1 0', step(K, st, m, a) { const { C, b } = K; C.x = a.s > 0 ? b.r - st.w * .02 : b.l + st.w * .02; C.y = b.t + (b.b - b.t) * (a.r[1] > .45 ? .8 : .12); C.pull = .55; C.stop = 5; if (!a.go) { if (K.reach(m) < 20 * K.k || a.t > 8) a.go = a.t; return; } const e = a.t - a.go; C.y += Math.sin(e * 1.2) * 4; C.face = -a.s; C.pull = .25; a.pace = .6; a.glance = 1 * K.bump(e, 1.4, 4.4); return e > 5.6; } },
    stroll: { name: '유리 산책', like: ['brave', 'curious'], line: 'M10 18h34l-7-6M46 36H12l7 6', step(K, st, m, a) { const { C, b } = K, n = 3 + (a.r[1] > .6); a.i ||= 0; const to = (a.i % 2 ? -1 : 1) * a.s > 0 ? b.r : b.l; C.x = to; C.y = b.t + (b.b - b.t) * (.3 + .4 * a.r[2]) + Math.sin(a.t * 1.6) * 5; C.pull = .7; C.stop = 6; a.pace = 1.1; if (Math.abs(m.x - to) < 24 * K.k || a.t - (a.at || 0) > 5) { a.i++; a.at = a.t; } return a.i >= n; } },
    back: { name: '뒷걸음', like: ['shy', 'calm'], line: 'M46 28H14l9-9M14 28l9 9', step(K, st, m, a) { const { C, b, k } = K; if (!a.f) { a.f = m.x > st.W / 2 ? 1 : -1; a.x = m.x; a.y = m.y; } const e = a.t, far = st.w * .24; C.face = a.f; C.y = a.y; C.stop = 2; a.pace = 1.35; if (e < 3.2) { C.x = a.x; const q = K.ease(e / 3.2); m.x += (K.clamp(a.x - a.f * far * q, b.l, b.r) - m.x) * .12; m.vx *= .8; a.lean = -.07 * K.bump(e, 0, 3.2); a.glance = .7 * K.bump(e, .5, 3); return; } C.x = K.clamp(a.x + a.f * 30 * k, b.l, b.r); C.pull = 1; a.fan = .35 * K.bump(e, 3.2, 4.4); return e > 4.8; } },
    bubbles: { name: '방울 놀이', like: ['glut', 'calm'], line: 'M16 40a4 4 0 1 0 .1 0M28 24a6 6 0 1 0 .1 0M42 6a8 8 0 1 0 .1 0', step(K, st, m, a) { const { C, k } = K, n = 3 + (a.r[1] > .5), i = Math.floor((a.t - .5) / .95), q = (a.t - .5) % .95; if (!a.x) { a.x = m.x; a.y = m.y; a.hit = 0; } C.x = a.x; C.y = a.y; C.face = m.face; C.stop = 4; a.pace = .7; a.lean = -.12; if (a.t > .5 && i < n) { a.gape = .75 * K.bump(q, .1, .5); if (q > .3 && a.hit === i) { a.hit++; const p = K.lips(st, m); st.bits.push({ x: p[0], y: p[1] - 4, vx: 0, vy: -30 - i * 3, r: (4 + i * 2.2) * k, life: 1, k: .24, up: 1 }); } } else if (i >= n) a.lean = -.28 * K.bump(a.t, .5 + n * .95, 2.3 + n * .95); return a.t > 2.4 + n * .95; } },
    twirl: { name: '자리 돌기', like: ['curious', 'calm'], line: 'M42 28a14 12 0 1 1-6-10l1-8M36 18l-9 0', step(K, st, m, a) { const { C, b, k } = K, R = st.w * .13, H = Math.min(st.h * .075, (b.b - b.t) * .3), n = a.r[1] > .6 ? 3 : 2; if (!a.R) { a.R = 1; a.x = K.clamp(m.x, b.l + R, b.r - R); a.y = K.clamp(m.y, b.t + H, b.b - H); a.q = m.x > a.x ? 0 : Math.PI; } const e = a.t / 1.9; if (e < n) { const q = a.q + a.s * e * TAU; C.x = K.clamp(a.x + Math.cos(q) * R, b.l, b.r); C.y = a.y + Math.sin(q) * H; C.pull = 1; C.stop = 2; a.pace = 1.4; return; } const z = a.t - n * 1.9; C.x = a.x; C.y = a.y; C.pull = .3; C.stop = 8; a.pace = .7; a.fan = .3 * K.bump(z, .6, 2); a.glance = .7 * K.bump(z, .8, 2.4); return z > 2.6; } },
    lift: { name: '오르락내리락', like: ['brave', 'glut'], line: 'M18 44V12l-7 8M18 12l7 8M40 12v32l-7-8M40 44l7-8', step(K, st, m, a) { const { C, b } = K, n = 4; a.i ||= 0; if (!a.x) a.x = m.x; const y = (a.i % 2 ? -1 : 1) * a.s > 0 ? b.t + (b.b - b.t) * .04 : b.b - (b.b - b.t) * .16; C.x = a.x; C.y = y; C.face = m.face; C.pull = .95; C.stop = 5; a.pace = 1.3; if (Math.abs(m.y - y) < 14 * K.k || a.t - (a.at || 0) > 3) { a.i++; a.at = a.t; } return a.i >= n; } },
    salute: { name: '까딱 인사', like: ['brave', 'shy'], line: 'M12 14l16 11 16-11M12 31l16 11 16-11', step(K, st, m, a) { const { C } = K; if (!a.x) { a.x = m.x; a.y = m.y; } C.x = a.x; C.y = a.y; C.stop = 4; C.face = m.face; C.pull = .25; a.glance = .9 * K.ease(a.t / .5) * (1 - K.ease((a.t - 3.6) / .4)); const n = 2 + (a.r[1] > .5), i = Math.floor((a.t - .7) / .95), q = (a.t - .7) % .95; if (a.t > .7 && i < n) { a.fan = q < .5 ? 1 : 0; a.lean = .22 * K.bump(q, 0, .6); } return a.t > 4.2; } },
  };
  // 그 아이의 버릇 셋. 성격에 맞는 것이 조금 더 잘 나온다. 생긴 버릇은 저장해서 나중에 목록이 바뀌어도 그대로다
  const taste = f => Object.keys(HABIT).map((id, i) => [id, hash(f, i + 1) + (HABIT[id].like.includes(f.temper) ? .45 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const life = f => f.life = f.life || { m: {}, h: [], said: 0 }, habits = f => f.life ? f.life.h : [], found = f => habits(f).filter(h => h[1]).length, quiet = f => typeof Health !== 'undefined' && Health.sick(f);

  // ---------- 날과 추억을 적는다. 저장할 때마다 부른다 ----------
  // 예전 저장의 온 날: 품종 카드나 간직한 날에 적힌 것이 있으면 그날, 없으면 친밀도로 어림한다(먹이만 줘도 하루에 1씩 오른다). 새끼보다 늦게 온 부모는 없다
  function guess() {
    const s = S(), at = {}; for (const c of [...Object.values(s.cards || {}), ...Object.values(s.novelSeen || {})]) if (c && c.g && c.g.id && c.day) at[c.g.id] = Math.min(at[c.g.id] || 1e9, c.day);
    for (const f of s.fish) if (f.since == null) { const d = at[f.id] || f.bud; f.since = Math.min(s.day, d || Math.max(1, s.day - Math.min(s.day - 1, f.love || 0))); if (!d && f.since < s.day) f.est = 1; for (const k of ['went', 'well', 'first']) if (f[k] && f[k] < f.since) f.since = f[k]; }
    for (let i = 0; i < 6; i++) for (const c of s.fish) for (const id of c.parents || []) { const p = s.fish.find(f => f.id === id); if (p && p.est && p.since > c.since - 2) p.since = Math.max(1, c.since - 2); }
  }
  function mark() {
    const s = S(); if (!s || !s.fish) return; const old = !s.long; if (old) guess(); s.long = 1;
    const kin = new Set([...s.fish, ...Object.values(s.past || {})].flatMap(c => c.parents || [])), log = (s.show || {}).log || [];
    for (const f of s.fish) {
      if (f.since == null) f.since = s.day; const L = life(f), m = L.m, now = old && f.since < s.day ? 0 : s.day, put = (k, ok, day = now) => { if (ok && m[k] == null) m[k] = day; };
      put('first', f.first, f.first); put('call', f.love >= 10); put('hand', typeof Hand !== 'undefined' && Hand.trust(f) >= .95); put('trip', f.went); put('trick', typeof Tricks !== 'undefined' && Tricks.known(f).length); put('well', f.well, f.well); put('mate', f.mate); put('baby', kin.has(f.id)); const w = log.filter(x => x.id === f.id && x.rank < 3).pop(); put('show', w, w && w.day);
      const n = OPEN.filter(d => days(f) >= d).length; if (L.h.length < n) for (const id of taste(f)) if (L.h.length < n && !L.h.some(h => h[0] === id)) L.h.push([id, 0, 0]);
      if (old) L.said = steps(f).length;
    }
  }
  // 함께한 마디: 한 계절(14일), 한 해(56일), 그 뒤로 해마다
  const steps = f => { const d = days(f), L = d >= 14 ? [14] : []; for (let y = 56; y <= d; y += 56) L.push(y); return L; }, YEAR = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], stepName = d => d < 56 ? '한 계절' : `${YEAR[d / 56] || d / 56} 해`;

  // ---------- 어항에서 ----------
  const home = st => window.place === 'tank' && st === window.stage && st.stageOf >= 3 && !Home.mode, mine = f => S().fish.includes(f);
  // 행동을 고를 때 이만큼 끼어든다(behavior.js choose). 아직 모르는 버릇이 있으면 더 자주
  const want = (st, f) => !habits(f).length || quiet(f) || st.stageOf < 3 || !(home(st) || window.place === 'room') ? 0 : habits(f).some(h => !h[1]) ? 7 : 2.4;
  const due = st => { const f = st.f, m = st.me; if (!home(st) || m.met === f || quiet(f) || !habits(f).some(h => !h[1])) return false; m.met = f; return true; };   // 어항을 열면 모르는 버릇부터 한 번 보여 준다
  function begin(st, m, a) { const f = st.f, L = habits(f), un = L.filter(h => !h[1]), ask = m.wish; m.wish = ''; const h = L.find(h => h[0] === ask) || (un.length && home(st) ? un : L)[Math.random() * (un.length && home(st) ? un : L).length | 0]; a.h = h ? h[0] : 'salute'; a.i0 = Object.keys(HABIT).indexOf(a.h) + 11; a.r = [0, 1, 2].map(i => hash(f, a.i0 * 5 + i)); a.s = a.r[0] < .5 ? -1 : 1; a.ask = !!ask; }
  function step(K, st, m, a) {
    K.b = st.limits(); K.k = (st.u || st.w) / 390; m.hab = { id: a.h, t: st.t }; const end = HABIT[a.h].step(K, st, m, a); if (!end) return false;
    if (home(st) && !sheets.length) { const h = habits(st.f).find(h => h[0] === a.h); if (h && !h[1] && ++h[2] >= MANY) find(st.f, h); } return true;
  }
  function find(f, h) { h[1] = S().day; Core.love(f, 2); Core.save(); Sound.good(); Sound.buzz(20); Easy.hearts(5); toast(el('span', { class: 'tell longfound' }, sign(h[0], 34), el('b', {}, `${nameOfFish(f)}의 새 버릇을 알았어요`, el('br'), HABIT[h[0]].name)), 3600); }
  // 버릇을 하는 동안 베타를 누르면 알아챈다
  function caught(f) { const q = stage.me && stage.me.hab, h = q && stage.t - q.t < 2.2 && habits(f).find(h => h[0] === q.id); if (!h || h[1]) return false; find(f, h); return true; }
  // 아직 모르는 버릇을 하는 동안 머리 위에 반짝이는 말풍선. 다른 그리기(전설의 빛)가 있으면 이어서 그린다
  function glow(f, also) {
    let on = 0; return (g, dt) => {
      also && also(g, dt); const m = stage.me, a = m && m.act, h = a && a.k === 'habit' && !sheets.length && habits(f).find(h => h[0] === a.h); on += ((h && !h[1] ? 1 : 0) - on) * Math.min(1, dt * 6); if (on < .03) return; star(g, f, on);
    };
  }
  function star(g, f, on) {
    const m = stage.me, k = (stage.u || stage.w) / 390, P = View.style === 'px', R = 17 * k * on, t = stage.t, x = Math.max(stage.cam[0] + 26 * k, Math.min(stage.cam[0] + stage.w - 26 * k, m.x + m.face * 34 * k)), y = Math.max(stage.cam[1] + 130, m.y - Math.min(150, View.extent(f, 3).up) * stage.scaleOf() * View.bigOf(f) - 24 * k) + Math.sin(t * 4) * 3 * k; g.save(); g.globalAlpha = on;
    g.fillStyle = P ? '#f4ecd2' : '#fffaf0'; g.strokeStyle = P ? '#22303f' : 'rgba(90,80,60,.55)'; g.lineWidth = P ? 3 : 1.4; if (P) { g.fillRect(x - R, y - R, R * 2, R * 2); g.strokeRect(x - R, y - R, R * 2, R * 2); } else { g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.stroke(); }
    const s = R * (.62 + .1 * Math.sin(t * 7)); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU - TAU / 4, r = i % 2 ? s * .34 : s; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * r, y + Math.sin(q) * r); } g.closePath(); g.fillStyle = '#e9a92f'; g.fill(); g.restore();
  }
  // 어항을 열었을 때: 함께한 마디를 지났으면 한 번 축하한다. 한 번에 하나, 다른 일이 없을 때만
  let wait = 0; function hello(f) {
    clearTimeout(wait); if (!mine(f) || !f.life || f.life.said >= steps(f).length) return; wait = setTimeout(() => {
      if (window.place !== 'tank' || Home.mode || sheets.length || stage.f !== f || quiet(f)) return; const L = steps(f), d = L[L.length - 1]; if (f.life.said >= L.length) return; f.life.said = L.length; Core.love(f, 3); Core.save(); Sound.love(); Easy.hearts(5); if (!stage.rest) Idle.next(stage, 'peek'); Easy.tell('cal', `${josa(nameOfFish(f), '과', '와')} 함께 ${stepName(d)}`, '', 3200);
    }, 1600);
  }
  function play(f, id) { sheets.slice().forEach(p => p.close()); if (window.place !== 'tank' || Home.cur() !== f) Tanks.visit(f); if (stage.f !== f) return; setTimeout(() => { if (stage.f === f && window.place === 'tank') { stage.me.wish = id; Idle.next(stage, 'habit'); } }, 500); }

  // ---------- 화면 ----------
  const sign = (id, w = 40) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '4 0 48 54'); s.setAttribute('class', 'habsign'); s.setAttribute('width', w); s.setAttribute('height', w); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', HABIT[id].line); s.append(p); return s; };
  // 베타 정보의 한 줄. 누르면 추억이 열린다
  const chip = (f, go) => { if (f.since == null || !mine(f)) return null; const n = habits(f).length, L = [pict('cal'), el('b', { class: 'grow' }, `함께한 지 ${days(f) + 1}일${about(f)}`), n ? el('span', { class: 'muted' }, `버릇 ${found(f)}/${n}`) : null]; return go ? el('button', { type: 'button', class: 'note row longchip', onclick: () => { Sound.tap(); go(); } }, L, icon('right')) : el('p', { class: 'note row longchip' }, L); };
  const MEM = { call: ['talk', '이름을 알아들음'], hand: ['hand', '손끝까지 옴'], first: ['family', '첫인사'], trip: ['boat', '첫 모험'], trick: ['play', '첫 재주'], show: ['show', '첫 리본'], mate: ['breed', '짝을 만남'], baby: ['fry', '새끼를 봄'], well: ['health', '아팠다 나음'] };
  const NTH = ['', '첫', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째'], when = d => `${d > Core.YEAR ? (y => (NTH[y] || y) + ' 해 ')(Math.ceil(d / Core.YEAR)) : ''}${Core.SEASONS[Math.floor((d - 1) % Core.YEAR / 14)]} ${(d - 1) % 14 + 1}일`;
  function memories(f) {
    const L = []; for (const [k, d] of Object.entries(f.life.m)) if (MEM[k]) L.push({ d, ic: MEM[k][0], t: MEM[k][1] }); for (const h of f.life.h) if (h[1]) L.push({ d: h[1], sign: h[0], t: HABIT[h[0]].name }); for (const n of steps(f)) L.push({ d: f.since + n, ic: 'cal', t: stepName(n), est: f.est });
    return [{ d: f.since, ic: 'home', t: '처음 온 날', est: f.est }, ...L.sort((a, b) => a.d - b.d)];   // 언제인지 모르는 것은 온 날 바로 다음에
  }
  // 온 날과 지금을 같은 자로 나란히. 굵어진 몸이 한눈에 보인다
  function pair(f) {
    const young = { ...f, since: S().day, id: f.id }, e = View.extent(f, 3), b = View.bigOf(f), m = (e.r - e.l) * b * .04, half = (e.r - e.l) * b / 2 + m, tall = (e.up + e.dn) * b / 2 + m / 2, off = (500 - (e.l + e.r) / 2) * b, low = (e.dn - e.up) / 2 * b, box = B => ({ l: 500 - off / B - half, r: 500 - off / B + half, up: tall - low / B, dn: tall + low / B, same: 1 }), up = Math.round((b / View.bigOf(young) - 1) * 100);
    const one = (x, t, sub) => { const s = View.snap(x, 238, 168, { zoom: box(View.bigOf(x)) }), c = el('canvas', { width: s.width, height: s.height, class: 'pic', role: 'img', 'aria-label': t }); c.getContext('2d').drawImage(s, 0, 0); return el('div', { class: 'longone' }, el('div', { class: 'longbox' }, c), el('b', {}, t), sub ? el('span', { class: 'muted' }, sub) : null); };
    return el('div', { class: 'two longpair' }, one(young, '온 날', f.est ? when(f.since) + about(f) : when(f.since)), one(f, '지금', up ? `몸집 +${up}%` : '이제 자라요'));
  }
  function tab(f) {
    mark(); const d = days(f), H = f.life.h, slot = i => { const h = H[i]; if (!h) return el('div', { class: 'tile off' }, el('span', { class: 'face' }, pict('timer')), el('span', { class: 'nm' }, `${OPEN[i] - d}일 뒤`)); if (!h[1]) return Easy.tile(el('b', { class: 'habq' }, '?'), '찾아보기', () => play(f, h[0]), { full: '어항에서 버릇 찾아보기' }); return Easy.tile(sign(h[0], 46), HABIT[h[0]].name, () => play(f, h[0]), { full: `${HABIT[h[0]].name}. 어항에서 보기` }); };
    return [pair(f), el('h3', {}, '이 아이만의 버릇'), el('div', { class: 'tiles c3' }, OPEN.map((_, i) => slot(i))), H.some(h => !h[1]) ? el('p', { class: 'muted center' }, '어항에서 반짝일 때 톡 눌러요') : null,
      el('h3', {}, '함께한 추억'), el('ol', { class: 'longmem' }, memories(f).map(x => el('li', {}, x.sign ? sign(x.sign, 30) : pict(x.ic), el('b', {}, x.t), el('span', { class: 'muted' }, x.d ? when(x.d) + (x.est ? '쯤' : '') : '예전에')))), Easy.more('함께 지낸 지 두 해가 될 때까지 몸이 조금씩 커지고 굵어져요. 자라는 정도와 버릇은 게임에서 정한 것이에요.')];
  }
  return { HABIT, OPEN, days, grown, size, stout, stamp, mark, habits, want, due, begin, step, caught, glow, star, hello, play, chip, tab, steps, taste };
})();
if (typeof module !== 'undefined') module.exports = Long;
