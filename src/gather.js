// 오늘의 모임: 물 건너 동네에 날마다 다른 이웃이 자리를 마련한다. 말풍선 속 바람대로 모두를 앉히면 사진과 이야기 한 조각이 남는다
// 못 해도 벌이 없고, 하루를 걸러도 그대로다. 베타를 달라거나 보내 달라는 일은 없다
// S.gather = { lv: 끝낸 판 수, got: { 'aqua:granny': 사진 }, prize: 받은 선물 수, now: { day, place, host, ...판, done }, crowd: 북적북적 모임 기록(crowd.js) }
// 판 = { cols, who: [이웃], items: [[종류, id]], wish: [['n', 누가, 누구 옆], ['f', 누가, 누구와 떨어져], ['s', 누가, 몇째 줄 앞], ['r', 누가, 앞줄 0 뒷줄 1], ['e', 누가, 양 끝 1 가운데 0]], seat: [자리마다 who의 번호 또는 -1] }
const Gather = (() => {
  const S = () => Core.S, ROWS = 2, FOLK = ['granny', 'bro', 'sis', 'doctor', 'boat', 'peddler', 'guest1', 'guest2', 'guest3', 'guest4'], PLACE = { aqua: ['수족관 나들이', 'aquahall'], green: ['온실 꽃구경', 'green'], gazebo: ['정자 다과회', 'lotus'] };
  // 끝낸 판 수에 따라 [이만큼부터, 자리 줄, 사람, 답이 이 수 아래가 될 때까지 바람을 더한다]. 앞줄과 뒷줄을 통째로 바꾼 것도 답이라 가장 어려워도 둘이다
  const STEP = [[0, 3, 3, 12], [1, 3, 4, 10], [3, 3, 5, 6], [6, 3, 6, 4], [10, 3, 6, 2], [16, 4, 7, 4], [24, 4, 8, 2]], PRIZE = [[5, 'boat'], [10, 'maple'], [20, 'pavilion'], [30, 'stars']];
  const TALE = {
    granny: ['유리 앞에 앉으니 젊을 때 논둑에서 물속을 들여다보던 버릇이 나오는구나. 그때도 해 지는 줄 몰랐지.', '이 온실 냄새, 비 온 다음 날 우리 집 마당 같구나. 네 할아버지가 꼭 그런 날 꽃을 심었단다.', '혼자 마시는 차는 금방 식고, 여럿이 마시는 차는 식어도 맛있단다.'],
    bro: ['나 사실 여기 기둥에 못 하나 거꾸로 박았어. 어디인지는 안 알려 줄래.', '화분 받침이 다 내 솜씨야. 하나만 삐뚤한 거 보이지? 그건 동생 거야.', '이 의자에서 삐걱 소리가 나면 말해 줘. 일부러 남겨 둔 소리가 하나 있거든.'],
    sis: ['입장권 뒷면에 날마다 짧은 글을 써. 어제 건 "넘어지지 마세요"였어.', '꽃잎이 몇 장인지 세다가 잠들었어. 서른까지는 확실해.', '과자 개수가 안 맞아. 범인은 오빠야. 장부에 적어 둘 거야.'],
    doctor: ['나는 이 방에서만은 공책을 덮는다네. 보기만 하는 날도 있어야지.', '수련은 저녁이면 오므리지. 나도 저녁이면 오므리고 싶다네.', '젊을 때는 답을 찾으러 다녔네. 요즘은 같이 차 마실 사람을 찾지.'],
    boat: ['물 위에만 있다가 물속을 옆에서 보니 이상하군. 나쁘지 않다.', '아내가 수련을 좋아했다. 한 송이 그려서 편지에 넣을 거다.', '여기서는 배가 잘 보인다. 배에서도 여기가 잘 보인다. 그래서 자주 본다.'],
    peddler: ['수레에 손님 이름을 적은 종이를 붙여 뒀어요. 이 마을 줄이 제일 길답니다.', '먼 마을에도 온실이 있지만 문이 늘 잠겨 있었어요. 여기는 문이 열려 있네요.', '길에서는 차를 서서 마셔요. 앉아서 마시니까 맛이 다르네요.'],
    guest1: ['저 꼬리 물결을 보니 반죽 접는 순서가 떠오르네. 내일 해 봐야겠다!', '온실이 화덕 옆만큼 따뜻하구나. 빵 반죽도 여기서는 잘 부풀겠어.', '빵 바구니가 비었을 때가 제일 기쁘단다. 다들 맛있었다는 뜻이잖니.'],
    guest2: ['어항마다 물빛이 조금씩 달라요. 그걸 다 칠하려면 파랑이 열 개는 있어야 해요.', '꽃을 그릴 땐 꽃 말고 사이의 빈 곳을 먼저 봐요. 비밀인데 알려 드릴게요.', '오늘은 아무것도 안 그렸어요. 그런 날이 나중에 제일 많이 그려지더라고요.'],
    guest3: ['유리에 코 자국 난 거 나 아니야! 음, 두 개는 나야.', '개구리가 연잎에 앉았다가 나랑 눈 마주쳤어. 우리 이제 아는 사이야.', '어른들은 차 마시면서 왜 자꾸 "좋다"만 해? 근데 나도 좋아.'],
    guest4: ['여기 물고기들은 나를 보고도 도망가지 않는구먼. 낚싯대를 놓길 잘했지.', '꽃 피는 걸 기다리는 건 낚시와 닮았네. 빈손으로 가도 좋다는 점이 말일세.', '의자를 하나만 들고 온 날은 처음일세. 자리가 다 차 있을 줄 알았거든.'] };
  const D = () => S().gather = S().gather || { lv: 0, got: {}, prize: 0, now: null }, dice = s => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d); s = Math.imul(s ^ s >>> 13, 0x297a2d39); s = ((s ^ s >>> 16) >>> 0) % 2147483646 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r(); return r; };
  const mix = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const open3 = () => Object.keys(PLACE).filter(Across.has), key = (p, h) => p + ':' + h, count = () => Object.keys((S().gather || {}).got || {}).length;

  // ---------- 판 만들기 ----------
  const near = (a, b, cols) => { const x = Math.abs(a % cols - b % cols), y = Math.abs((a / cols | 0) - (b / cols | 0)); return x + y === 1; };
  const edge = (a, cols) => a % cols === 0 || a % cols === cols - 1 ? 1 : 0, SPOT = 'sre', EXTRA = { green: 'e', gazebo: 'r' };   // 온실은 양 끝(창가)이냐 가운데냐, 정자는 앞줄이냐 뒷줄이냐를 바라는 사람이 섞인다
  // pos: 사람마다 앉은 자리. 아직 안 앉은 사람이 끼면 이루어지지 않은 것으로 본다
  const met = (w, pos, cols) => { const a = pos[w[1]]; if (a == null || a < 0) return false; if (w[0] === 's') return a % cols === w[2]; if (w[0] === 'r') return (a / cols | 0) === w[2]; if (w[0] === 'e') return edge(a, cols) === w[2]; const b = pos[w[2]]; return b != null && b >= 0 && near(a, b, cols) === (w[0] === 'n'); };
  function ways(n, seats) { const out = [], pos = [], used = []; (function go(i) { if (i === n) { out.push([...pos]); return; } for (let s = 0; s < seats; s++) if (!used[s]) { used[s] = 1; pos[i] = s; go(i + 1); used[s] = 0; } })(0); return out; }
  function deal(lv, r, where) {
    const [, cols, n, goal] = STEP.filter(x => lv >= x[0]).pop(), seats = cols * ROWS, all = ways(n, seats), ans = all[r() * all.length | 0], can = [], more = lv > 0 && EXTRA[where];
    for (let a = 0; a < n; a++) { can.push(['s', a, ans[a] % cols]); if (more) can.push([more, a, more === 'r' ? ans[a] / cols | 0 : edge(ans[a], cols)]); for (let b = 0; b < n; b++) if (a !== b) can.push([near(ans[a], ans[b], cols) ? 'n' : 'f', a, b]); }
    // 바람마다 답이 얼마나 줄어드는지 보며 하나씩 더한다. 한 사람에 둘까지, 같은 두 사람을 두 번 말하지 않고, "앞자리" 바람은 절반까지만
    let left = all, wish = [], front = 0, extra = 0; const said = Array(n).fill(0), pair = {}, pk = w => SPOT.includes(w[0]) ? 's' + w[1] : Math.min(w[1], w[2]) + '-' + Math.max(w[1], w[2]);
    for (const w of mix(can, r).map(w => [w, w[0] === 'f' ? .3 + r() : w[0] === more ? r() * .45 : r()]).sort((x, y) => x[1] - y[1]).map(x => x[0])) {
      if (left.length <= goal && said.every(Boolean)) break; if (said[w[1]] >= (said.some(x => !x) ? 1 : 2) || pair[pk(w)] || w[0] === 's' && front >= Math.ceil(n / 2) || w[0] === more && extra >= Math.ceil(n / 3)) continue;
      const now = left.filter(p => met(w, p, cols)); if (now.length === left.length) continue; left = now; wish.push(w); said[w[1]]++; pair[pk(w)] = 1; if (w[0] === 's') front++; if (w[0] === more) extra++;
    }
    for (const w of mix(can, r)) { if (left.length <= goal) break; if (said[w[1]] >= 2 || pair[pk(w)]) continue; const now = left.filter(p => met(w, p, cols)); if (now.length === left.length) continue; left = now; wish.push(w); said[w[1]]++; pair[pk(w)] = 1; }
    return { cols, n, wish, left: left.length };
  }
  // 자리 앞에 놓이는 것: 수족관은 우리 베타, 온실은 피워 본 수련, 정자는 다과상
  function things(place, cols, r) {
    const pad = { aqua: ['hornwort', 'snail', 'shell', 'shrimp'], green: ['lotusbud', 'treefrog', 'bfly', 'snail'], gazebo: ['tea', 'lamp', 'bell', 'berry', 'duckling', 'lotusbud'] }[place]; let L = [];
    if (place === 'aqua') { const seen = new Set(); for (const f of [...mix(Aqua.all(), r), ...mix(S().fish.filter(f => !f.family && !Health.sick(f)), r)]) { const c = Genes.traits(f).pig, n = f.name || f.id; if (!seen.has(c) && !seen.has(n)) { seen.add(c); seen.add(n); L.push(['fish', f.id]); } } }   // 작은 그림으로도 가려지게 바탕색과 이름이 서로 다른 아이만
    if (place === 'green') L = mix(Lily.IDS.filter(id => Lily.L().seen[id]), r).map(id => ['lily', id]);
    return [...L, ...mix(pad, r).map(id => ['art', id])].slice(0, cols);
  }
  function make(place, host, seed) { const r = dice(seed), g = deal(D().lv, r, place); return { place, host, cols: g.cols, who: mix([host, ...mix(FOLK.filter(x => x !== host), r).slice(0, g.n - 1)], r), items: things(place, g.cols, r), wish: g.wish, seat: Array(g.cols * ROWS).fill(-1) }; }
  const seedOf = n => ((S().seed ||= 1 + Math.random() * 1e9 | 0) + n * 7919) % 2147483000;
  // 오늘의 판. 아직 이야기를 듣지 못한 이웃이 먼저 온다
  function today() {
    const s = S(), d = D(), P = open3(); if (!P.length) return null; if (d.now && d.now.day === s.day) return d.now; const r = dice(seedOf(s.day)), fresh = P.filter(p => FOLK.some(h => !d.got[key(p, h)])), Q = fresh.length ? fresh : P, last = d.now && d.now.place, was = d.now && d.now.host, place = (Q.length > 1 ? Q.filter(p => p !== last) : Q)[r() * (Q.length > 1 && Q.includes(last) ? Q.length - 1 : Q.length) | 0], H0 = FOLK.filter(h => !d.got[key(place, h)]), H1 = H0.filter(h => h !== was), H = H1.length ? H1 : H0.length ? H0 : FOLK.filter(h => h !== was), host = H[r() * H.length | 0];   // 어제 모인 이웃이 오늘 또 부르지 않게
    d.now = { ...make(place, host, seedOf(s.day * 31 + 7)), day: s.day }; Core.save(); return d.now;
  }
  const posOf = q => q.who.map((_, i) => q.seat.indexOf(i)), solved = q => { const pos = posOf(q); return pos.every(x => x >= 0) && q.wish.every(w => met(w, pos, q.cols)); };
  function finish(q) {
    const s = S(), d = D(); if (!solved(q) || q.done) return null; q.done = 1; d.lv++; if (q.free) { Core.save(); return {}; }
    const k = key(q.place, q.host), fresh = !d.got[k], coin = fresh ? 40 : 25; if (fresh) d.got[k] = { day: s.day, cols: q.cols, who: q.who, items: q.items, seat: [...q.seat] }; s.coin += coin; s.vital += 2; Pal.add(q.host, 2); const z = PRIZE[d.prize]; let gift = null; if (z && count() >= z[0]) { d.prize++; gift = Core.decorOf(z[1]); s.decor[z[1]] = (s.decor[z[1]] || 0) + 1; } Core.save(); return { coin, fresh, gift };
  }

  // ---------- 화면 ----------
  const tale = q => TALE[q.host][['aqua', 'green', 'gazebo'].indexOf(q.place)], called = id => World.person(id).name.split(' ').pop(), fishOf = id => [...S().fish, ...Aqua.all()].find(f => f.id === id) || Core.byId(id);
  // 말풍선 속 작은 얼굴. 온몸 그림인 사람은 머리만 크게 보여 준다
  const head = id => el('span', { class: 'ghead' + (id.startsWith('guest') ? ' tall' : '') }, Easy.face(id, 34));
  const art = (id, n) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.translate(n, n); Pics.draw(g, id, n * 1.8); });
  function thing([k, id], n, big) { if (k === 'lily') return Lily.pic(id, n); if (k === 'art') return art(id, Math.round(n * .8)); const f = fishOf(id); if (!f) return art('tank', Math.round(n * .8)); const c = View.picture(f, n, Math.round(n * .74)); return big ? el('div', { class: 'tank' }, c) : c; }
  const nameOf = ([k, id]) => k === 'lily' ? Lily.NAME[id] : k === 'fish' ? nameOfFish(fishOf(id) || { name: '베타' }) : (ITEMS.find(i => i.id === id) || { name: { tea: '찻잔', lamp: '호롱', bell: '종', duckling: '새끼 오리', lotusbud: '연꽃 봉오리', hornwort: '물풀', snail: '달팽이', shrimp: '새우', treefrog: '청개구리', bfly: '나비' }[id] || '장식' }).name;
  // 바라는 자리를 칠한 작은 자리표: 앞줄, 뒷줄, 양 끝, 가운데
  const plan = (k, v, cols) => el('span', { class: 'gplan', style: `--n:${cols}` }, Array.from({ length: cols * ROWS }, (_, i) => el('i', { class: (k === 'r' ? (i / cols | 0) === v : edge(i, cols) === v) ? 'on' : '' })));
  // 모인 사람들의 사진. 자리 그대로 서 있다
  function photo(q) {
    const W = 340, H = 250, c = el('canvas', { width: W * 2, height: H * 2, class: 'gphoto', role: 'img', 'aria-label': `${PLACE[q.place][0]} 사진. ${q.who.map(called).join(', ')}` }), g = c.getContext('2d'), th = q.items.map(([k, id]) => k === 'fish' && fishOf(id) ? View.snap(fishOf(id), 150, 111) : null);
    Games.run(c, (dt, t) => {
      g.setTransform(2, 0, 0, 2, 0, 0); const im = Across.image(PLACE[q.place][1]), px = View.style === 'px'; if (im.ok) { const w = im.naturalWidth, h = w * H / W, y = Math.max(0, Math.min(im.naturalHeight - h, im.naturalHeight * { aqua: .5, green: .27, gazebo: .56 }[q.place])); g.imageSmoothingEnabled = !px; g.drawImage(im, 0, y, w, h, 0, 0, W, H); } else { g.fillStyle = '#dfe6cf'; g.fillRect(0, 0, W, H); }
      const X = i => W * (i + .5) / q.cols; q.items.forEach(([k, id], i) => { const y = 40 + Math.sin(t * 1.1 + i * 2) * 2; if (th[i]) g.drawImage(th[i], X(i) - 38, y - 28, 76, 56); else if (k === 'lily') Across.draw(g, id, X(i), y, 58); else { g.save(); g.translate(X(i), y); Pics.draw(g, k === 'art' ? id : 'tank', 46); g.restore(); } });
      q.seat.forEach((n, i) => { if (n < 0) return; const row = i / q.cols | 0, id = q.who[n]; World.put(g, id, X(i % q.cols) + (row ? 12 : -8), H - 44 + row * 38, id === 'guest3' ? 92 : 116, Math.sin(t * 1.4 + i) * .5, i % q.cols < q.cols / 2 ? 1 : -1); });
    }); return c;
  }
  let map = null; const KEYS = [['n', '옆이나 앞뒤'], ['f', '떨어져서'], ['s', '이 그림 줄'], ['r', '칠한 줄'], ['e', '칠한 자리']];
  function open(q = today()) {
    if (!q) return; if (q.done && !q.free) return after(q); const [title, bg] = PLACE[q.place], p = sheet(title, [], { full: true, ic: 'tea', onclose: () => { if (!q.done) back(); } }); Across.back(p, bg); Sound.hold('field', p.el); let hold = -1, drag = null, over = 0;
    const card = i => {
      const pos = posOf(q), id = q.who[i], L = q.wish.filter(w => w[1] === i), ok = L.length && pos[i] >= 0 && L.every(w => met(w, pos, q.cols)), say = L.map(w => w[0] === 'r' ? (w[2] ? '뒷줄' : '앞줄') : w[0] === 'e' ? (w[2] ? '양 끝 자리' : '가운데 자리') : w[0] === 's' ? `${nameOf(q.items[w[2]])} 줄` : (w[0] === 'n' ? `${called(q.who[w[2]])} 바로 옆이나 앞뒤` : `${josa(called(q.who[w[2]]), '과', '와')} 떨어져서`)).join(', ');
      return el('button', { type: 'button', class: 'gman' + (hold === i ? ' on' : '') + (ok ? ' ok' : ''), 'data-man': i, 'aria-pressed': String(hold === i), 'aria-label': `${called(id)}. ${say || '아무 데나 좋아요'}${ok ? '. 마음에 들어요' : ''}`, onpointerdown: e => grab(e, i), onclick: e => { if (over) return; tapMan(i); } }, el('span', { class: 'gface' }, Easy.face(id, innerHeight >= 820 ? 62 : 50)), el('span', { class: 'gwish' }, L.length ? null : el('small', { class: 'gany' }, '아무 데나'), L.map(w => el('span', { class: 'gw ' + w[0] + (met(w, pos, q.cols) ? ' met' : '') }, w[0] === 'r' || w[0] === 'e' ? plan(w[0], w[2], q.cols) : w[0] === 's' ? thing(q.items[w[2]], 34) : [head(q.who[w[2]]), icon(w[0] === 'n' ? 'heart' : 'x')]))));
    };
    function place(i, s) { const from = q.seat.indexOf(i), old = s >= 0 ? q.seat[s] : -1; if (from === s) { hold = -1; return draw(); } if (from >= 0) q.seat[from] = s >= 0 ? old : -1; if (s >= 0) q.seat[s] = i; hold = -1; Core.save(); const pos = posOf(q), L = q.wish.filter(w => w[1] === i); L.length && L.every(w => met(w, pos, q.cols)) ? Sound.love() : Sound.pop(); draw(); if (solved(q)) done(); }
    const tapMan = i => { Sound.tap(); if (hold >= 0 && hold !== i && q.seat.includes(i)) return place(hold, q.seat.indexOf(i)); hold = hold === i ? -1 : i; draw(); };
    // 끌어다 놓기. 조금이라도 움직이면 얼굴이 손가락을 따라온다
    function grab(e, i) {
      if (q.done || e.button || drag) return; const x0 = e.clientX, y0 = e.clientY, id = e.pointerId; drag = { ghost: null };
      const move = e => { if (e.pointerId !== id) return; if (!drag.ghost) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 9) return; drag.ghost = el('span', { class: 'gghost' }, Easy.face(q.who[i], 62)); document.body.append(drag.ghost); } drag.ghost.style.transform = `translate(${e.clientX - 31}px,${e.clientY - 60}px)`; };
      const stop = e => { if (e.pointerId !== id) return; removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); const g = drag.ghost; drag = null; if (!g) return; g.remove(); over = 1; setTimeout(() => over = 0, 60); if (e.type !== 'pointerup' || !p.el.isConnected) return; const at = document.elementFromPoint(e.clientX, e.clientY), s = at && at.closest('[data-seat]'); if (s) place(i, +s.dataset.seat); else if (at && at.closest('.gtray')) place(i, -1); };
      addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
    }
    function draw() {
      const wait = q.who.map((_, i) => i).filter(i => !q.seat.includes(i)), pos = posOf(q), n = q.wish.filter(w => met(w, pos, q.cols)).length;
      p.fill(el('div', { class: 'row gtop' }, Easy.face(q.host, 38), el('b', { class: 'grow' }, '바라는 자리에 앉혀 주세요'), el('span', { role: 'img', 'aria-label': `바람 ${q.wish.length}개 가운데 ${n}개를 들어줬어요`, class: 'row' }, icon('heart'), el('b', {}, `${n}/${q.wish.length}`))),
        el('div', { class: 'gseats', style: `--n:${q.cols}` }, q.items.map(x => el('div', { class: 'gthing', role: 'img', 'aria-label': nameOf(x) }, thing(x, q.cols > 3 ? 72 : 92, 1))), q.seat.map((i, s) => el('div', { class: 'gseat' + (i < 0 ? ' empty' : '') + (hold >= 0 && i < 0 ? ' glow' : ''), 'data-seat': s }, i < 0 ? el('button', { type: 'button', 'aria-label': `${nameOf(q.items[s % q.cols])} 줄 ${s < q.cols ? '앞' : '뒤'}자리`, onclick: () => { if (over) return; if (hold < 0) return toast('앉힐 사람을 먼저 눌러요'); place(hold, s); } }) : card(i)))),
        el('div', { class: 'gtray', style: `--n:${q.cols}` }, wait.length ? q.who.map((_, i) => wait.includes(i) ? card(i) : el('span', { class: 'gman', style: 'visibility:hidden', 'aria-hidden': 'true' })) : null),
        el('div', { class: 'row gkey', role: 'note' }, KEYS.filter(k => q.wish.some(w => w[0] === k[0])).map(([k, t]) => el('span', { class: 'row' }, k === 'n' || k === 'f' ? el('span', { class: 'gmark ' + k }, icon(k === 'n' ? 'heart' : 'x')) : k === 's' ? el('span', { class: 'gsee' }, thing(q.items[0], 30)) : plan(k, k === 'e' ? 1 : 0, q.cols), t))));
      if (D().lv === 0 && hold < 0 && wait.length === q.who.length) Easy.poke(p.box.querySelector('.gtray .gman'));
    }
    function done() { const r = finish(q); if (!r) return; Sound.big(); p.box.classList.add('gdone'); setTimeout(() => { if (p.el.isConnected) p.close(); after(q, r); }, window.Pace && Pace.lock ? 60 : 900); }
    draw(); return p;
  }
  const back = () => { if (map) map(); Home.ui(); };
  function again() { const P = open3(), r = dice(seedOf(D().lv * 131 + S().day)); open({ ...make(P[r() * P.length | 0], FOLK[r() * FOLK.length | 0], seedOf(D().lv * 977 + 3)), free: 1 }); }
  function after(q, r) {
    const n = count(), z = PRIZE[D().prize], p = sheet(q.free ? '모두 마음에 들어 해요' : PLACE[q.place][0], [photo(q), r && r.coin ? el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${r.coin}`), Easy.loot(el('span', { class: 'gheart' }, icon('heart')), '마음', '+2', 1), r.gift ? Easy.loot(Easy.decor(r.gift.id, 58), r.gift.name, '+1', 2) : null) : null, q.free ? null : World.portrait(q.host, `"${tale(q)}"`),
      el('button', { type: 'button', class: 'note row galbum', 'aria-label': `사진첩 ${n}/30`, onclick: () => { Sound.tap(); Book.open('photo', 'meet', () => {}); } }, pict('book'), el('span', { class: 'grow' }, meter(n, z ? z[0] : 30)), el('b', {}, `${n}/${z ? z[0] : 30}`), z ? el('span', { class: 'gnext' }, Easy.decor(z[1], 34)) : null, icon('right'))], { foot: [Crowd.on() ? btn('북적북적 모임', () => { p.close(); Crowd.play(() => Across.open()); }, 'sub') : btn('한 판 더', () => { p.close(); again(); }, 'sub'), btn('좋아요', () => p.close())], onclose: back }); return p;
  }
  const album = () => Book.open('photo', 'meet');
  function pages() {
    const d = D(), p = Object.keys(PLACE).filter(k => Across.has(k) || FOLK.some(h => d.got[key(k, h)])).map(k => el('div', { class: 'note gbook' }, el('b', {}, PLACE[k][0]), el('div', { class: 'gfaces' }, FOLK.map(h => { const x = d.got[key(k, h)]; return el('button', { type: 'button', class: x ? '' : 'yet', disabled: !x, 'aria-label': x ? `${called(h)}. ${x.day}일째` : `${called(h)}. 아직이에요`, onclick: () => { Sound.tap(); const q = { ...x, place: k, host: h }; sheet(`${x.day}일째`, [photo(q), World.portrait(h, `"${tale(q)}"`)], { tap: 1 }); } }, Easy.face(h, 50)); })))); if (Crowd.on()) p.push(Crowd.album()); return p;
  }
  // 물 건너 지도에서 모임이 열린 건물 위에 뜨는 얼굴. redraw는 지도를 다시 그리는 함수
  function badge(redraw) { map = redraw; const q = today(); if (!q) return null; const x = Across.PLAN.find(x => x.id === q.place).at; return el('button', { type: 'button', class: 'gbadge' + (q.done ? ' done' : ''), style: `left:${(x[0] + x[2] * (x[0] > .6 ? -.5 : .52)) * 100}%;top:${x[1] * 100 - 10}%`, 'aria-label': `${called(q.host)}의 ${PLACE[q.place][0]}${q.done ? '. 마쳤어요' : ''}`, onclick: () => { Sound.tap(); open(); } }, Easy.face(q.host, 44), q.done ? el('b', { class: 'badge' }, icon('check')) : el('i', { class: 'dot' })); }
  const forget = () => { map = null; }, todo = () => { const q = today(); return q && !q.done ? { pic: 'tea', name: `${called(q.host)}의 ${PLACE[q.place][0]}`, fn: () => open(), why: 'talk' } : null; };
  return { STEP, PRIZE, TALE, FOLK, deal, dice, met, near, ways, make, today, posOf, solved, finish, open, album, pages, again, badge, forget, todo, count };
})();
