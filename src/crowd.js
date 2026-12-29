// 북적북적 모임: 물빛 수족관의 큰 유리 앞에 손님을 한 사람씩 앉히는 끝없는 놀이. 한 줄이 꽉 차고 그 줄 모두가 마음에 들어 하면 사진을 찍고 자리가 빈다
// 손님마다 바라는 자리가 다르고, 사진이 늘수록 까다로워진다. 앉을 자리가 없으면 끝. 우리 베타가 유리 앞에서 보고 있는 줄에 앉혀 찍으면 베타도 함께 찍힌다
// S.gather.crowd = { best: 한 판에 가장 많이 찍은 장 수, n: 한 판 수, day: 날, got: 그날 받은 걸음, found: { 이름난 사진: { day, who, fish } } }. 없어도 열린다
const Crowd = (() => {
  const S = () => Core.S, V = () => ({ best: 0, n: 0, day: 0, got: 0, found: {}, ...((S().gather || {}).crowd || {}) });
  const CALL = { granny: '할머니', bro: '오빠', sis: '동생', doctor: '박사님', boat: '뱃사공', peddler: '상인', guest1: '빵집 아주머니', guest2: '화가', guest3: '꼬마', guest4: '낚시 할아버지', far1: '사진사', far2: '온천 부인', far3: '악사', far4: '엄마와 아이', far5: '노부부', far6: '학생', far7: '산지기', far8: '선원' }, FOLK = Object.keys(CALL);
  // 베타가 유리 앞에서 노니는 버릇: 손님이 앉을 때마다 다음 줄로. 성격마다 다르다
  const SWIM = { calm: [0, 1, 2, 3, 2, 1], curious: [0, 2, 1, 3], shy: [0, 0, 1, 1, 0, 0, 2, 2], brave: [3, 2, 1, 0], glut: [1, 1, 1, 2, 2, 2] };
  const GIVE = [[4, 20], [10, 30], [18, 40]], STAR = [8, 18], PERK = [[5, '찻주전자 2개로 시작'], [10, '찻주전자 3개로 시작'], [15, '300코인']], NAMED = 40;
  // ---------- 규칙 (화면 없이도 돈다) ----------
  const N = 4, SEATS = N * N, QUEUE = 3;
  const around = Array.from({ length: SEATS }, (_, s) => [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => [s % N + a, (s / N | 0) + b]).filter(([x, y]) => x >= 0 && x < N && y >= 0 && y < N).map(([x, y]) => y * N + x));
  const LINES = [...[0, 1, 2, 3].map(y => [0, 1, 2, 3].map(x => y * N + x)), ...[0, 1, 2, 3].map(x => [0, 1, 2, 3].map(y => y * N + x))];
  // 이름난 사진: 이 두 사람이 바로 곁에 앉아 찍히면 남는다. 뒤의 넷은 사람 대신 찍는 법이 정해져 있다(HOW)
  const PAIR = [['kin', '사이좋은 남매', 'bro', 'sis'], ['nap', '할머니와 꼬마', 'granny', 'guest3'], ['shore', '물가의 두 사람', 'boat', 'guest4'], ['basket', '빵과 보따리', 'guest1', 'peddler'], ['frame', '그림과 사진', 'guest2', 'far1'], ['book', '박사님과 학생', 'doctor', 'far6'], ['old', '오래된 이야기', 'granny', 'far5'], ['port', '강배와 바닷배', 'boat', 'far8'], ['song', '노래 한 곡', 'far3', 'guest3'], ['snow', '온천과 눈', 'far2', 'far7'], ['treat', '따끈한 간식', 'guest1', 'far4'], ['town', '우리 마을 넷'], ['road', '멀리서 온 넷'], ['both', '한 번에 두 장'], ['many', '서른 번째 사진']];
  const HOW = { town: '우리 마을 사람 넷을 한 줄에 앉혀요', road: '멀리서 온 손님 넷을 한 줄에 앉혀요', both: '두 줄이 한 번에 차게 찍어요', many: '한 판에 사진 서른 장을 찍어요' }, afar = id => id.startsWith('far');
  // 바람: 자리 s에 앉은 손님 m이 마음에 들어 하나. seat는 자리마다 손님 또는 null
  const WISH = {
    none: () => true, any: c => c.n >= 1, many: c => c.n >= 2, quiet: c => c.n <= 1, gap: c => c.n < c.all,
    side: c => c.s % N === 0 || c.s % N === N - 1, front: c => c.s < N, back: c => c.s >= SEATS - N,
    with: c => c.near.includes(c.m.of), away: c => !c.near.includes(c.m.of) };
  function glad(seat, s, m = seat[s]) { if (!m) return false; if (m.tea) return true; const near = around[s].map(i => seat[i]).filter(Boolean).map(o => o.who); return WISH[m.wish]({ s, m, n: near.length, all: around[s].length, near }); }
  // 모두가 마음에 들어 하는 꽉 찬 줄
  const lines = seat => LINES.filter(L => L.every(s => glad(seat, s)));
  // 찍은 사진 수에 따라 섞여 나오는 바람의 무게
  const MIX = [[0, { none: 2, any: 5, side: 3 }], [2, { any: 4, side: 3, with: 3 }], [4, { any: 3, side: 2, with: 3, away: 2, many: 2 }], [7, { any: 2, side: 2, with: 3, away: 1, many: 2, front: 2, gap: 2 }], [11, { any: 1, side: 2, with: 3, away: 1, many: 2, front: 2, back: 2, gap: 2, quiet: 2 }], [16, { side: 2, with: 4, many: 2, front: 2, back: 2, gap: 2, quiet: 2.5 }], [24, { side: 1, with: 5, many: 2, front: 2.5, back: 2.5, gap: 2, quiet: 3 }]];
  const KEEN = { granny: 'any', bro: 'with', sis: 'with', doctor: 'quiet', boat: 'side', peddler: 'back', guest1: 'many', guest2: 'gap', guest3: 'many', guest4: 'front', far3: 'many', far6: 'front', far7: 'quiet' }, MATE = PAIR.reduce((o, [, , a, b]) => { if (!a) return o; (o[a] = o[a] || []).push(b); (o[b] = o[b] || []).push(a); return o; }, {});
  const POTMAX = 4, SNAPS = 3;
  function game({ folk, R = Math.random, swim = [0, 1, 2, 3, 2, 1], pots = 1 }) {
    const q = { seat: Array(SEATS).fill(null), next: [], keep: null, shots: 0, placed: 0, pots, snap: 0, at: 0, over: false }, pick = L => L[R() * L.length | 0];
    const here = () => new Set([...q.seat, ...q.next, q.keep].filter(Boolean).map(m => m.who));
    function draw() {
      const W = Object.entries(MIX.filter(x => q.shots >= x[0]).pop()[1]), t = W.reduce((a, x) => a + x[1], 0); let r = R() * t, wish = W[0][0]; for (const [k, n] of W) if ((r -= n) < 0) { wish = k; break; } if (!q.placed && !q.next.length) wish = 'none';
      const on = here(), free = folk.filter(x => !on.has(x)), sat = q.seat.filter(m => m).map(m => m.who); if (/with|away/.test(wish) && !sat.length) wish = 'any';
      const keen = free.filter(x => KEEN[x] === wish), who = keen.length && R() < .6 ? pick(keen) : pick(free), m = { who, wish };
      if (wish === 'with' || wish === 'away') { const mate = (MATE[who] || []).filter(x => sat.includes(x)); m.of = wish === 'with' && mate.length && R() < .15 ? pick(mate) : pick(wish === 'away' ? sat.filter(x => !mate.includes(x)).length ? sat.filter(x => !mate.includes(x)) : sat : sat); } return m;
    }
    // 찾던 사람이 먼저 떠나면 누구 옆이든 좋다
    const settle = () => { const on = new Set(q.seat.filter(Boolean).map(m => m.who)); for (const m of [...q.seat, ...q.next, q.keep]) if (m && m.of && !on.has(m.of)) { m.wish = m.wish === 'with' ? 'any' : 'none'; delete m.of; } };
    const fill = () => { while (q.next.length < QUEUE && here().size < folk.length) q.next.push(draw()); };
    q.fish = () => swim[q.at % swim.length]; q.now = () => q.next[0];
    const stuck = () => q.seat.every(Boolean) && !q.pots;
    // 다 찬 줄을 찍는다. col: 베타가 보고 있는 줄. 막 앉은 자리가 그 줄이면 베타도 함께 찍힌다
    function shoot(col) {
      const L = lines(q.seat); if (!L.length) return []; const out = L.map(l => ({ line: l, who: l.map(s => q.seat[s].who), fish: false, names: [] }));
      if (q.last % N === col) { out[0].fish = true; if (++q.snap % SNAPS === 0 && q.pots < POTMAX) { q.pots++; out[0].pot = 1; } }
      out.forEach((o, i) => { o.names = PAIR.filter(([k, , a, b]) => a ? Math.abs(o.who.indexOf(a) - o.who.indexOf(b)) === 1 && o.who.includes(a) && o.who.includes(b) : k === 'town' ? !o.who.some(afar) : k === 'road' ? o.who.every(afar) : k === 'both' ? L.length > 1 && !i : q.shots + i + 1 === 30).map(p => p[0]); });
      new Set(L.flat()).forEach(s => q.seat[s] = null); q.shots += L.length; settle(); return out;
    }
    // 다음 손님을 자리 s에. 돌려주는 것은 찍힌 사진들
    q.put = s => { if (q.over || q.seat[s] || !q.next.length) return null; q.seat[s] = q.next.shift(); q.last = s; q.placed++; const out = shoot(q.fish()); fill(); q.at++; if (stuck()) q.over = true; return out; };
    q.hold = () => { if (q.over || q.held === q.placed || q.next.length < 2 && !q.keep) return false; const a = q.next.shift(); if (q.keep) q.next.unshift(q.keep); q.keep = a; q.held = q.placed; fill(); return true; };
    q.pour = s => { if (q.over || !q.pots || !q.seat[s] || q.seat[s].tea) return null; q.pots--; q.seat[s].tea = 1; q.last = s; const out = shoot(q.fish()); if (stuck()) q.over = true; return out; };
    fill(); return q;
  }

  // ---------- 화면 ----------
  const px = () => View.style === 'px', on = () => Across.has('aqua'), count = () => Object.keys(V().found).length, pots = () => 1 + (count() >= PERK[0][0]) + (count() >= PERK[1][0]), got = () => V().day === S().day ? V().got : 0;
  const art = (id, w, h = w) => Scenes.late(el('canvas', { width: w * 2, height: h * 2, style: `width:${w}px;height:${h}px;display:block` }), g => { g.scale(2, 2); Pics.fit(g, id, w / 2, h / 2, w, h); });
  const save = o => { const d = S().gather = S().gather || { lv: 0, got: {}, prize: 0, now: null }; d.crowd = { ...V(), ...o }; Core.save(); };
  const say = m => m.tea ? '차 한 잔에 어디든 좋아요' : { none: '아무 데나 좋아요', any: '누구 옆이든 좋아요', many: '곁에 둘은 있어야 좋아요', quiet: '곁에 한 명까지만 좋아요', gap: '곁에 빈자리가 있으면 좋아요', side: '양쪽 끝 줄이 좋아요', front: '유리 바로 앞줄이 좋아요', back: '맨 뒷줄이 좋아요', with: `${CALL[m.of]} 곁이 좋아요`, away: `${josa(CALL[m.of] || '', '과', '와')} 떨어질래요` }[m.wish];
  // 바람 그림: 자리표(칠한 줄), 사람 수, 빈 의자, 얼굴
  const plan = f => el('span', { class: 'cdplan' }, Array.from({ length: SEATS }, (_, s) => el('i', { class: f(s) ? 'on' : '' })));
  const head = id => el('span', { class: 'cdhead' + (/^(guest|far)/.test(id) ? ' tall' : '') }, Easy.face(id, 34));
  function chip(m) {
    if (m.tea) return art('tea', 30); const w = m.wish; if (w === 'side' || w === 'front' || w === 'back') return plan(s => WISH[w]({ s })); if (w === 'gap') return art('bench', 32, 20);
    if (w === 'with' || w === 'away') return [head(m.of), el('span', { class: 'cdmark ' + w }, icon(w === 'with' ? 'heart' : 'x'))]; return el('b', {}, { none: '어디든', any: '1명 이상', many: '2명 이상', quiet: '1명까지' }[w]);
  }
  // 수족관 큰 유리와 마룻바닥. 그림의 유리 아래쪽만 크게 쓰고, G가 유리와 마루의 경계
  function hall(g, W, H, G) {
    const im = Across.image('aquahall'); if (!im.ok) { g.fillStyle = '#dfe6cf'; g.fillRect(0, 0, W, H); return false; }
    const w = im.naturalWidth, h = im.naturalHeight, tall = W < H * .8, x = tall ? w * .125 : 0, sw = w - x * 2, k = W / sw, cut = h * .708, up = Math.min(cut, G / k); g.imageSmoothingEnabled = !px(); g.drawImage(im, x, cut - up, sw, up, 0, G - up * k, W, up * k); if (up * k < G) g.drawImage(im, x, 0, sw, 4, 0, 0, W, G - up * k); g.drawImage(im, x, cut, sw, h - cut, 0, G, W, H - G); return true;
  }
  // 네 사람의 사진. shot = { who: [넷], fish: 함께 찍힌 베타의 id 또는 '' }
  function photo(shot, W = 300, H = 190) {
    const f = shot.fish && [...S().fish, ...Aqua.all()].find(f => f.id === shot.fish), c = el('canvas', { width: W * 2, height: H * 2, class: 'cdphoto', role: 'img', 'aria-label': `${shot.who.map(id => CALL[id]).join(', ')}${f ? `. ${josa(nameOfFish(f), '도', '도')} 함께` : ''}` });
    return Scenes.late(c, g => { g.setTransform(2, 0, 0, 2, 0, 0); if (!hall(g, W, H, H * .78)) Scenes.miss++; if (f) g.drawImage(View.snap(f, 132, 99), W * .5 - 50, 2, 100, 75); shot.who.forEach((id, i) => { if (!World.full(id)) { if (World.coming(id)) Scenes.miss++; return; } World.put(g, id, W * (i + .5) / 4, H - 6 + (i % 2) * 3, id === 'guest3' ? H * .62 : H * .76, 0, i < 2 ? 1 : -1); }); });
  }

  let peek = null;
  function play(back) {
    sheets.slice().forEach(s => s.close()); const f = [Home.cur(), ...S().fish].find(f => f && !f.family && !Health.sick(f)) || Home.cur(); Home.arena(f, stage.h < 640 ? .22 : .34); Sound.ambient('play'); Juice.clear();
    const was = V().best, had = got(), q = game({ folk: FOLK, swim: SWIM[f.temper] || SWIM.calm, pots: pots() }), low = stage.h < 640, G = Math.round(low ? stage.h * .2 : Math.min(210, stage.h * .235)), shots = [], fresh = [], node = new Map(); let pouring = false, over = false, look = null, first = V().n < 2;
    const paint = (g, W, H) => { if (!hall(g, W, H, G)) setTimeout(() => { if (stage.paint === paint) stage.backdrop(); }, 300); }; stage.world(1, 1, paint); stage.wander = false;
    const left = el('div', { class: 'pleft' }), num = el('b', { class: 'pscore' }, '0'), line = el('p', { class: 'cdsay', 'aria-live': 'polite' }), grid = el('div', { class: 'cdseats' }), tray = el('div', { class: 'cdtray' }), wrap = el('div', { class: 'cdwrap', style: `top:${G - (low ? 4 : 10)}px` }, grid, line, tray);
    $('#ui').replaceChildren(el('div', { class: 'phud' }, left, el('div', { class: 'pmid', role: 'status' }, num, el('div', { class: 'prow' }, el('small', { class: 'ptop' }, was ? `최고 ${was}장` : '찍은 사진'))), el('button', { class: 'round', 'aria-label': '그만하기', onclick: () => { if (!over) { over = true; finish(); } } }, icon('x'))), wrap);
    const gain = Reward.show({ host: left }).steps(GIVE.slice(had).map(([at, n]) => ({ at, ic: 'coin', n }))); gain.set(0, '장');
    const seats = q.seat.map((_, s) => { const b = el('button', { type: 'button', class: 'cdseat', onclick: () => tap(s) }, art('bench', low ? 58 : 74, low ? 26 : 34)); grid.append(b); return b; });
    const man = (m, big) => el('span', { class: 'cdman' + (big ? ' big' : '') }, Easy.face(m.who, big ? 74 : low ? 50 : 66), el('span', { class: 'cdwish' }, chip(m)));
    // 물가의 우리 베타가 지금 보고 있는 줄 위로 헤엄쳐 간다
    function swim() { const a = seats[q.fish()].getBoundingClientRect(), r = stage.box.getBoundingClientRect(); stage.rest = [Math.max(.16, Math.min(.84, (a.left + a.width / 2 - r.left) / r.width)), G * (low ? .5 : .54) / stage.H]; seats.forEach((b, s) => b.classList.toggle('seen', s % N === q.fish())); }
    // 처음 하는 사람에게 권하는 한 줄: 많이 찼고, 앉은 이가 마음에 들고, 지금 손님도 좋아할 줄
    function goal() { const now = q.now(), v = L => L.reduce((n, s) => n + (q.seat[s] ? glad(q.seat, s) ? 3 : -4 : 0), 0) + (now && L.some(s => !q.seat[s] && glad(q.seat, s, now)) ? 2 : 0); return LINES.slice().sort((a, b) => v(b) - v(a))[0]; }
    function draw() {
      const now = q.now(), ask = look != null && q.seat[look] ? q.seat[look] : now;
      seats.forEach((b, s) => {
        const m = q.seat[s]; let e = node.get(m); if (m && (!e || e.tea !== m.tea || e.wish !== m.wish)) { if (e) e.el.remove(); e = { el: man(m), tea: m.tea, wish: m.wish }; node.set(m, e); b.append(e.el); }
        const ok = m && glad(q.seat, s), like = !m && now && !over && glad(q.seat, s, now); b.classList.toggle('full', !!m); b.classList.toggle('ok', !!ok); b.classList.toggle('like', !!like && !pouring); b.classList.toggle('pour', pouring && !!m && !m.tea);
        b.setAttribute('aria-label', m ? `${CALL[m.who]}. ${say(m)}${ok ? '. 마음에 들어요' : ''}` : `${(s / N | 0) + 1}째 줄 ${s % N + 1}번 자리${like ? '. 좋아할 자리예요' : ''}`);
      });
      if (first) { grid.querySelectorAll('.hand').forEach(e => e.remove()); const L = over || q.shots ? null : goal(); seats.forEach((b, s) => b.classList.toggle('cdgoal', !!L && L.includes(s))); if (L && !pouring && now) { const s = L.find(s => !q.seat[s] && glad(q.seat, s, now)); if (s != null) Easy.poke(seats[s]); } }
      const pot = el('button', { type: 'button', class: 'cdpot' + (pouring ? ' on' : '') + (q.pots && q.seat.every(Boolean) ? ' call' : ''), disabled: !q.pots, 'aria-pressed': String(pouring), 'aria-label': `찻주전자 ${q.pots}개. 차를 받은 손님은 어디든 좋아해요. 베타와 함께 ${SNAPS - q.snap % SNAPS}번 더 찍으면 하나 더`, onclick: () => { if (over) return; Sound.tap(); pouring = !pouring; look = null; draw(); } }, art('tea', 46), el('b', { class: 'badge' }, q.pots), el('span', { class: 'cddots' }, [0, 1, 2].map(i => el('i', { class: i < q.snap % SNAPS ? 'on' : '' }))));
      const keep = el('button', { type: 'button', class: 'cdkeep', 'aria-label': q.keep ? `${CALL[q.keep.who]}와 바꾸기` : '지금 손님을 잠깐 기다리게 하기', onclick: () => { if (over) return; look = null; pouring = false; if (q.hold()) { Sound.pop(); draw(); } else { Sound.no(); toast('한 손님에 한 번만 바꿀 수 있어요'); } } }, q.keep ? man(q.keep) : art('bench', 50, 24), el('small', {}, icon('swap'), '기다리기'));
      tray.replaceChildren(keep, now ? el('div', { class: 'cdnow' }, man(now, 1)) : el('div', { class: 'cdnow' }), el('div', { class: 'cdnext' }, q.next[1] ? man(q.next[1]) : null, el('small', {}, '다음')), pot);
      line.replaceChildren(...(pouring ? [el('span', {}, '차를 받으면 어디든 좋아해요. 누구에게 줄까요?')] : !now || q.seat.every(Boolean) ? [el('span', {}, q.pots ? '자리가 꽉 찼어요. 차를 따라 봐요' : '자리가 꽉 찼어요')] : [el('b', {}, CALL[ask.who]), el('span', {}, say(ask))])); swim();
    }
    function tap(s) {
      if (over) return; grid.querySelectorAll('.hand').forEach(e => e.remove()); const m = q.seat[s]; if (pouring) { if (!m) return; const r = q.pour(s); if (!r) return toast('이미 차를 마셨어요'); pouring = false; Sound.clink(); Sound.love(); return after(r, s); }
      if (m) { Sound.tap(); look = look === s ? null : s; return draw(); } look = null; const r = q.put(s); if (!r) return; Sound.buzz(8); r.length || glad(q.seat, s) ? Sound.pop() : Sound.plop(); after(r, s);
    }
    function after(r, s) {
      if (r.length) {
        const mid = r.flatMap(x => x.line); r.forEach((x, i) => { const p = { who: x.who, fish: x.fish ? f.id : '', names: x.names }; shots.push(p); for (const k of x.names) if (!V().found[k]) { fresh.push(k); save({ found: { ...V().found, [k]: { day: S().day, who: x.who, fish: p.fish } } }); S().coin += NAMED; Core.save(); } });
        const leave = [...node].filter(([m]) => !q.seat.includes(m)); if (!node.size || !leave.some(([, e]) => e.el.parentNode === seats[s])) { const g = man({ who: (r.find(x => x.line.includes(s)) || r[0]).who[(r.find(x => x.line.includes(s)) || r[0]).line.indexOf(s)] || 'granny', wish: 'none' }); seats[s].append(g); leave.push([{}, { el: g }]); }
        leave.forEach(([m, e]) => { node.delete(m); e.el.classList.add('bye'); setTimeout(() => e.el.remove(), 620); }); [...new Set(mid)].forEach(i => { seats[i].classList.remove('cdsnap'); void seats[i].offsetWidth; seats[i].classList.add('cdsnap'); });
        num.textContent = q.shots; num.classList.remove('hop'); void num.offsetWidth; num.classList.add('hop'); gain.set(q.shots, '장'); Sound.snap(Math.min(6, q.shots % 7)); Sound.buzz(20); if (r.length > 1) Sound.big(); else Sound.good();
        const p = shots[shots.length - 1], named = r.flatMap(x => x.names), nw = named.filter(k => fresh.includes(k)), pop = el('div', { class: 'cdpop', 'aria-hidden': 'true' }, photo(p, 240, 152), named.length ? el('b', {}, PAIR.find(x => x[0] === (nw[0] || named[0]))[1], nw.length ? el('i', { class: 'tier t4' }, '새 사진') : null) : null); $('#ui').querySelectorAll('.cdpop').forEach(e => e.remove()); $('#ui').append(pop); setTimeout(() => pop.remove(), nw.length ? 2100 : 1250);
        if (r.some(x => x.fish)) { stage.me.look = stage.t; Juice.burst(stage.me.x, stage.me.y, 10); } if (r.some(x => x.pot)) toast('베타와 세 번 찍어 찻주전자가 하나 늘었어요'); if (was && q.shots > was && q.shots - r.length <= was) toast('새 기록이에요!');
      }
      draw(); if (first && !q.shots && q.placed < 4 && !q.over) line.replaceChildren(el('span', {}, q.placed % 2 ? '한 줄 네 명이 모두 초록이면 찰칵!' : '초록 테두리가 좋아할 자리예요')); if (q.over) { over = true; const good = was > 0 && q.shots > was; wrap.classList.add('end'); Juice.end(good ? '새 기록!' : '끝!', finish, { time: 1.2, good, y: G * .66 / stage.h }); }
    }
    function finish() {
      stage.on = {}; stage.rest = null; if (!q.placed) return home(); const n = GIVE.filter(([at], i) => i >= had && q.shots >= at), v = V(), c0 = count() - fresh.length, end = c0 < PERK[2][0] && count() >= PERK[2][0] ? 300 : 0, coin = n.reduce((a, x) => a + x[1], 0) + fresh.length * NAMED + end;
      S().coin += coin - fresh.length * NAMED; if (q.shots) { S().vital += 1; Core.love(f, 1); } save({ best: Math.max(v.best, q.shots), n: v.n + 1, day: S().day, got: had + n.length }); const star = q.shots >= STAR[1] ? 3 : q.shots >= STAR[0] ? 2 : 1, nextAt = GIVE[had + n.length], top = [...shots].sort((a, b) => b.names.some(k => fresh.includes(k)) - a.names.some(k => fresh.includes(k)) || b.names.length - a.names.length || !!b.fish - !!a.fish)[0], perk = PERK.slice(0, 2).find(x => c0 < x[0] && count() >= x[0]);
      Home.enter(); Play.result({ name: '북적북적 모임', pic: top ? photo(top, 330, 200) : Scenes.late(el('canvas', { width: 660, height: 400, style: 'width:100%;display:block' }), g => { g.scale(2, 2); if (!hall(g, 330, 200, 150)) Scenes.miss++; }), star, big: `${q.shots}장`, best: was > 0 && q.shots > was, top: Math.max(was, q.shots) + '장', goal: [q.shots, STAR, '장', Math.max(was, q.shots)], coin, paid: coin, spent: !nextAt && 'all', again: () => play(back), done: home,
        line: !fresh.length && !perk && !nextAt ? null : el('div', { class: 'pgain' }, fresh.length ? el('div', { class: 'row' }, fresh.map(k => el('span', { class: 'pgot1' }, icon('camera'), el('b', {}, PAIR.find(x => x[0] === k)[1])))) : null, perk ? el('small', { class: 'pmore1' }, `이제 ${josa(perk[1], '으로', '로').replace(/시작(으로|로)$/, '시작해요')}`) : null, nextAt ? el('small', { class: 'pmore1' }, `오늘 ${nextAt[0]}장을 찍으면 ${nextAt[1]}코인 더`) : null) });
    }
    const home = () => { if (window.place === 'swim') Home.enter(); if (back) back(); else { Across.open(); Aqua.open(); } };
    stage.on = { idle: false, dry: 1, tap: () => true, down: () => true }; draw(); stage.me.x = stage.rest[0] * stage.W; stage.me.y = stage.rest[1] * stage.H; if (first) line.replaceChildren(el('span', {}, '한 줄에 네 명을 앉혀 사진을 찍어요')); peek = () => ({ q, over, glad: s => glad(q.seat, s, q.now()) });
  }

  // ---------- 이름난 사진 ----------
  const tile = ([k, name, a, b]) => { const x = V().found[k]; return el('button', { type: 'button', class: 'cdtile' + (x ? '' : ' yet'), 'aria-label': x ? `${name}. ${x.day}일째` : `${a ? `${josa(CALL[a], '과', '와')} ${CALL[b]}` : HOW[k]}. 아직이에요`, onclick: () => { Sound.tap(); if (!x) return toast(a ? `${josa(CALL[a], '과', '와')} ${josa(CALL[b], '을', '를')} 바로 곁에 앉혀 찍어요` : HOW[k], 3000); sheet(name, [photo(x, 330, 210), el('p', { class: 'center muted' }, `${x.day}일째`)], { tap: 1 }); } }, x ? photo(x, 100, 66) : el('span', { class: 'cdduo' }, a ? [Easy.face(a, 42), Easy.face(b, 42)] : pict({ town: 'village', road: 'map', both: 'cards', many: 'star' }[k])), el('b', {}, x ? name : '?')); };
  function album() { const n = count(), z = PERK.find(x => n < x[0]); return el('div', { class: 'note cdbook' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, '북적북적 모임'), el('b', {}, `${n}/${PAIR.length}`)), z ? el('small', { class: 'muted' }, `${z[0]}장 : ${z[1]}`) : null, el('div', { class: 'cdtiles' }, PAIR.map(tile))); }
  const bar = back => { if (!on()) return null; const v = V(); return el('div', { class: 'note cdbar' }, el('button', { type: 'button', class: 'btn wide', onclick: () => { Sound.tap(); play(back); } }, icon('camera'), '북적북적 모임', v.best ? el('small', {}, `최고 ${v.best}장`) : null), v.best ? null : el('small', { class: 'center' }, '한 줄에 네 명을 앉히면 사진과 코인을 받아요'), el('button', { type: 'button', class: 'row cdmore', onclick: () => { Sound.tap(); sheet('이름난 사진', [album()], { full: true }); } }, el('span', { class: 'grow' }, '이름난 사진'), el('b', {}, `${count()}/${PAIR.length}`), icon('right'))); };
  return { CALL, FOLK, PAIR, HOW, SWIM, PERK, GIVE, game, glad, lines, on, play, bar, album, count, V, peek: () => peek && peek() };
})();
