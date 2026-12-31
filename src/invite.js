// 우리집 베타 초대하기. 사진은 이 기기 안에서 색만 읽고 어디에도 보내지 않는다
const Invite = (() => {
  const rgbOf = { pig: { red: '#b01525', black: '#231d26', orange: '#ee5c1c', yellow: '#f3b827', clear: '#f3dfd7' }, irid: ['#86a7c9', '#1b46dd', '#12b3a4'], fin: { red: '#cf1224', yellow: '#f7c93a', white: '#faf4f0', black: '#1a1720', blue: '#2a78c8' } };
  // 게임 그림에서 직접 잰 몸 색. 광택이 절반 덮인 색(half)까지 견줘야 보랏빛이나 회색빛 아이를 블랙으로 읽지 않는다
  const SEEN = { pig: { red: [179, 72, 84], black: [54, 50, 58], orange: [213, 95, 47], yellow: [219, 176, 61], clear: [220, 202, 197] }, irid: [[[147, 137, 160], [131, 154, 180], [114, 135, 160]], [[58, 82, 196], [89, 112, 194]], [[36, 166, 154], [83, 173, 156], [83, 174, 138]]], half: { red: [114, 69, 135], black: [52, 64, 122], orange: [133, 84, 117], yellow: [131, 126, 130], clear: [129, 138, 200] } };
  const readBody = c => {                                          // [바탕색, 광택 범위 0~2, 광택색 0~2]
    const L = [...Object.entries(rgbOf.pig).map(([k, v]) => [[k, 0, 1], rgb(v)]), ...rgbOf.irid.map((v, i) => [['black', 2, i], rgb(v)]), ...Object.entries(SEEN.pig).map(([k, v]) => [[k, 0, 1], v.map(x => x / 255)]), ...SEEN.irid.flatMap((a, i) => a.map(v => [['black', 2, i], v.map(x => x / 255)])), ...Object.entries(SEEN.half).map(([k, v]) => [[k, 1, 1], v.map(x => x / 255)])];
    return L.map(([k, v]) => [k, far(c, v)]).sort((a, b) => a[1] - b[1])[0][0];
  };
  const far = (a, b) => { const h = c => { const [r, g, b] = c, m = Math.max(r, g, b), n = Math.min(r, g, b), d = m - n; let q = 0; if (d) q = m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4; return [Math.cos(q * 1.047) * d * 1.3, Math.sin(q * 1.047) * d * 1.3, m]; }, x = h(a), y = h(b); return Math.hypot(...x.map((v, i) => v - y[i])); };
  const near = (c, map) => Object.entries(map).map(([k, v]) => [k, far(c, rgb(v))]).sort((a, b) => a[1] - b[1])[0];
  const SAFE = `사진은 이 ${Fit.wide ? '컴퓨터' : '폰'} 안에서만 읽어요. 저장하거나 밖으로 보내지 않아요.`;
  function open() {
    const s = Core.S; if (s.first && !s.first.saw) { s.first.saw = 1; Core.save(); } if (!s.invites) return how(); if (kit()) return photo(''); const room = Core.freeTanks(); if (!room.length) return need('빈 어항이 필요해요', '새 식구가 지낼 어항을 먼저 준비해 주세요.', '어항 방 가기', () => Tanks.open()); if (room.some(t => t.items.length)) return photo('');
    const free = DECOR.filter(d => (s.decor[d.id] || 0) - Object.values(s.tanks).reduce((n, t) => n + t.items.filter(i => i.id === d.id).length, 0) > 0); if (!free.length) return need('장식이 하나 필요해요', '새 식구의 어항에 놓을 장식을 하나 구해 오세요.', '잡화점 가기', () => World.enter('goods'));
    let sel = null; const p = sheet('새 어항에 무엇을 놓을까요', [], { full: true }), draw = () => p.fill(el('div', { class: 'grid' }, free.map(d => el('button', { class: 'fishcard', 'aria-pressed': String(sel === d.id), onclick: () => { sel = d.id; Sound.tap(); draw(); } }, World.pic(d.id, 70), el('b', {}, d.name)))), sel ? btn('사진 고르러 가기', () => { p.close(); photo(sel); }, 'wide') : null, el('p', { class: 'muted' }, SAFE)); draw();
  }
  // ---------- 첫 초대장 ----------
  const kit = () => { const s = Core.S; return !!(s.first && s.first.kit && s.invites); }, due = () => { const s = Core.S; return !!s && !s.first && s.day > 2 && s.fish.length > 0; };
  const steps = () => el('div', { class: 'invsteps' }, [[el('span', { class: 'invpic' }, icon('camera')), '사진 고르기'], [el('span', { class: 'invpic invtap' }, el('b', {}), el('b', {}), pict('hand')), '눈, 꼬리 콕콕'], [el('span', { class: 'invfish' }, copy(View.snap(Core.S.fish[0], 110, 82, { flare: .8 }))), '닮은 베타']].flatMap(([p, t], n) => [n ? el('i', { class: 'invarrow', 'aria-hidden': 'true' }, '→') : null, el('div', {}, p, el('small', {}, t))]));
  // 한 번만 준다. 창을 닫으면 끝나는 약속을 돌려준다
  function letter() {
    if (!due()) return Promise.resolve(); const s = Core.S; s.first = { day: s.day, kit: 1 }; s.invites++; Core.save(); Sound.paper();
    return new Promise(ok => {
      let now = false; const p = sheet('할머니의 초대장', [World.portrait('granny', '"집에서 진짜로 키우는 베타가 있니? 그 아이도 데려오렴."'), steps(), el('div', { class: 'tiles c2 mid' }, Easy.loot('invite', '초대장', '+1'), Easy.loot('tank', '어항도 함께', null, 1)), el('p', { class: 'muted' }, SAFE)],
        { ic: 'invite', foot: [btn('나중에', () => p.close(), 'sub'), btn('사진 고르기', () => { now = true; p.close(); })], onclose: () => { ok(); if (now) return open(); later(); } });
    });
  }
  // 나중에 하기로 하면 어디 있는지 손가락으로 가리킨다
  function later() { if (window.place === 'room') World.ui(); toast(el('span', { class: 'tell' }, pict('more'), el('b', {}, '더보기 → 초대에 넣어 뒀어요')), 3600); setTimeout(() => { const m = $('#ui .bar .p-more'); if (m && !sheets.length) Easy.hand(m.parentNode); }, 60); setTimeout(() => { if (sheets.length || !$('#ui .hand')) return; if (window.place === 'room') World.ui(); else if (window.place === 'tank') Home.ui(); }, 3900); }   // 알림이 사라지면 손가락도 원래 가리킬 것으로 돌아간다
  // 게임을 켰을 때: 다른 창이 모두 닫히고 집에 있을 때 건넨다
  function knock() { if (!due()) return; if (!sheets.length && window.place === 'room') return letter(); setTimeout(knock, 700); }
  const fresh = () => { const f = Core.S.first; return !!(f && f.kit && !f.saw && Core.S.invites); };                          // 더보기에서 초대를 가리킬까
  const todo = () => kit() && Core.S.day - Core.S.first.day < 2 ? { pic: 'invite', name: '우리집 베타 초대하기', fn: open } : null;   // 받은 날과 다음 날만 오늘 줄에
  function need(t, text, b, fn) { const q = sheet(t, [el('p', {}, text), btn(b, () => { q.close(); fn(); }, 'wide')]); }
  // 초대장이 없을 때: 무엇을 하는 곳이고 초대장은 어떻게 받는지 보여 준다
  function how() {
    const s = Core.S, lit = s.lanterns.filter(Boolean).length, f = s.fish[0], arrow = () => el('i', { class: 'invarrow', 'aria-hidden': 'true' }, '→');
    const p = sheet('우리집 베타 초대하기', [el('p', {}, '실제로 키우는 베타의 사진을 고르면, 닮은 베타가 어항에 와요.'),
      el('div', { class: 'invhow' }, el('span', { class: 'invpic' }, icon('camera')), arrow(), pict('invite'), arrow(), el('span', { class: 'invfish' }, copy(View.snap(f, 110, 82, { flare: .8 })))),
      el('div', { class: 'note' }, el('p', { class: 'center' }, el('b', {}, '초대장이 한 장 필요해요')), el('div', { class: 'tiles' }, Core.GOALS.map((g, i) => Easy.loot(s.lanterns[i] ? 'lantern' : 'lampoff', Core.SEASONS[i], s.lanterns[i] ? null : '+1', i))), el('p', { class: 'muted center' }, lit < 4 ? '마을의 계절 등불을 켤 때마다 한 장씩 받아요' : '올해의 소원을 이루면 한 장 받아요')),
      s.act >= 2 ? btn(lit < 4 ? '등불 켜는 법 보기' : '올해의 소원 보기', () => { p.close(); Home.dayOpen(); }, 'wide') : null, el('p', { class: 'muted' }, SAFE)]);
  }
  const copy = c => { const n = el('canvas', { width: c.width, height: c.height }); n.getContext('2d').drawImage(c, 0, 0); return n; };

  // ---------- 사진에서 눈과 꼬리가 시작되는 곳을 누른다. 끌면 움직이고, 막대나 두 손가락으로 키우고 돌린다 ----------
  const PW = 660, PH = 600, SPOT = [['눈', '#ef7d52'], ['꼬리 시작', '#2a78c8']];
  // 어디를 누를지 우리 베타 그림에 점으로 보여 준다
  function guide() {
    const c = el('canvas', { width: 264, height: 174, class: 'invguide', 'aria-hidden': 'true' }), f = Likeness.plain(); f.g.tail = ['hmpk', 'hmpk']; const pic = View.snap(f, 264, 174, { flare: .5, zoom: Likeness.FRAME, part: {} });
    return [c, n => { const g = c.getContext('2d'); g.clearRect(0, 0, 264, 174); g.imageSmoothingEnabled = true; g.drawImage(pic, 0, 0, 264, 174); [Likeness.EYE, Likeness.BASE].forEach(([x, y], i) => { if (n !== i && n < 2) return; g.beginPath(); g.arc(x * 2, y * 2, 15, 0, 7); g.fillStyle = SPOT[i][1]; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#33413f'; g.stroke(); }); }];
  }
  function photo(decor, was) {
    const c = el('canvas', { width: PW, height: PH, class: 'invphoto', role: 'img', 'aria-label': '고른 사진' }), g = c.getContext('2d'), msg = el('p', { class: 'invmsg', 'aria-live': 'polite' }), [pic, point] = guide(), input = el('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: e => { const f = e.target.files[0]; e.target.value = ''; load(f); } }), size = el('input', { type: 'range', min: 0, max: 100, step: .5, value: 0, 'aria-label': '사진 크기', oninput: () => zoom(lo * Math.pow(BIG, size.value / 100), PW / 2, PH / 2) }), tilt = el('input', { type: 'range', min: -45, max: 45, step: .5, value: 0, 'aria-label': '사진 기울기', oninput: () => spin(quarter() * 90 + (Math.abs(tilt.value) < 2 ? 0 : +tilt.value), PW / 2, PH / 2) });
    // ox, oy는 사진 가운데가 놓인 자리, rot은 기울기(도), flip은 좌우(-1이면 뒤집음). 표시(spot)는 원래 사진 위의 자리라 돌리고 뒤집어도 베타를 따라간다
    let img = null, spot = [], k = 1, lo = 1, ox = 0, oy = 0, rot = 0, flip = 1; const hold = new Map(); let moved = 0, from = null, two = null, grab = null;
    const BIG = 7, quarter = () => Math.round(rot / 90), dir = () => [Math.cos(rot * Math.PI / 180), Math.sin(rot * Math.PI / 180)];
    const show = m => { const [c, s] = dir(), x = (m.x - img.width / 2) * flip * k, y = (m.y - img.height / 2) * k; return [ox + x * c - y * s, oy + x * s + y * c]; };
    const under = (X, Y) => { const [c, s] = dir(), x = (X - ox) / k, y = (Y - oy) / k; return { x: (x * c + y * s) * flip + img.width / 2, y: y * c - x * s + img.height / 2 }; };
    const act = (t, fn) => btn(t, () => { if (!img) return; Sound.tap(); fn(); }, 'sub'), bar = (t, x) => el('label', {}, el('span', {}, t), x);
    const tune = el('div', { class: 'invtune' }, bar('크기', size), bar('기울기', tilt), el('div', {}, act('좌우 뒤집기', () => { flip = -flip; ox = PW - ox; rot = -rot; fit(); paint(); }), act('90도 돌리기', () => spin(rot + 90, PW / 2, PH / 2)), act('처음으로', () => home())));
    const first = btn('사진 고르기', () => input.click()), turn = () => { first.classList.toggle('sub', !!img); next.classList.toggle('sub', !img); };   // 지금 할 일이 빨간 단추
    const next = btn('닮은 베타 찾기', () => { if (!img) return toast('먼저 사진을 골라 주세요'); if (spot.length < 2) return toast(`${SPOT[spot.length][0]} 자리를 눌러 주세요`); if (Math.hypot(spot[0].x - spot[1].x, spot[0].y - spot[1].y) * k < 60) return toast('두 자리가 너무 가까워요. 사진을 키워서 다시 눌러 주세요'); p.close(); seek(decor, { img, spot, view: { k, ox, oy, rot, flip }, mirror: show(spot[0])[0] < show(spot[1])[0] ? -flip : flip }); });   // 보이는 대로 머리가 오른쪽을 보게
    const p = sheet('우리집 베타 사진', [el('div', { class: 'invask' }, pic, msg), c, tune, input, el('p', { class: 'muted' }, SAFE)], { full: true, foot: [first, next] }); if (was) { img = was.img; spot = was.spot; start(was.view); } else { say(); paint(); }
    async function load(f) {
      if (!f) return; msg.textContent = '사진을 여는 중이에요'; let i = null;
      try { i = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { const u = URL.createObjectURL(f); i = await new Promise(ok => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = u; }); setTimeout(() => URL.revokeObjectURL(u), 1000); }
      if (!i) { say(); return toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요'); }
      const W = i.naturalWidth || i.width, H = i.naturalHeight || i.height, q = Math.min(1, 2000 / Math.max(W, H)); img = el('canvas', { width: Math.round(W * q), height: Math.round(H * q) }); img.getContext('2d').drawImage(i, 0, 0, img.width, img.height); if (i.close) i.close(); spot = []; start();
    }
    function start(v) { lo = Math.min(PW, PH) / Math.max(img.width, img.height); if (v) ({ k, ox, oy, rot, flip } = v); else home(); fit(); c.classList.add('on'); say(); paint(); Likeness.load().catch(() => {}); }
    function home() { k = Math.max(PW / img.width, PH / img.height); ox = PW / 2; oy = PH / 2; rot = 0; flip = 1; fit(); paint(); }   // 찍은 표시는 그대로 둔다
    function say() { turn(); const n = spot.length; msg.replaceChildren(...(!img ? ['옆모습이 잘 나온 사진을 골라 주세요'] : n < 2 ? [el('b', {}, n ? '꼬리가 시작되는 곳' : '눈'), n ? '을 톡 눌러 주세요' : '을 톡 눌러 주세요. 끌면 사진이 움직여요'] : ['다 됐어요! 자리가 틀렸으면 표시를 끌어서 옮겨요'])); point(img ? n : 2); next.classList.toggle('dim', n < 2); }
    function fit() { k = Math.max(lo, Math.min(lo * BIG, k)); rot = ((rot + 180) % 360 + 360) % 360 - 180; const [c, s] = dir().map(Math.abs), w = (img.width * c + img.height * s) * k, h = (img.width * s + img.height * c) * k, keep = (v, n, m) => n < m ? m / 2 : Math.max(m - n / 2, Math.min(n / 2, v)); ox = keep(ox, w, PW); oy = keep(oy, h, PH); size.value = Math.log(k / lo) / Math.log(BIG) * 100; tilt.value = rot - quarter() * 90; }
    // x, y 자리에 있는 것은 그 자리에 두고 키우거나 돌린다
    function zoom(to, x, y) { if (!img) return; to = Math.max(lo, Math.min(lo * BIG, to)); ox = x - (x - ox) * to / k; oy = y - (y - oy) * to / k; k = to; fit(); paint(); }
    function spin(to, x, y) { if (!img) return; const a = (to - rot) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), u = ox - x, v = oy - y; ox = x + u * c - v * s; oy = y + u * s + v * c; rot = to; fit(); paint(); }
    function paint() {
      g.fillStyle = '#efe6d2'; g.fillRect(0, 0, PW, PH); if (img) { g.imageSmoothingQuality = 'high'; g.save(); g.translate(ox, oy); g.rotate(rot * Math.PI / 180); g.scale(k * flip, k); g.drawImage(img, -img.width / 2, -img.height / 2); g.restore(); }
      else { g.save(); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = 'rgba(60,80,85,.6)'; g.translate(0, 50); g.beginPath(); g.ellipse(400, 240, 170, 62, 0, 0, 7); g.moveTo(235, 240); g.quadraticCurveTo(90, 60, 80, 240); g.quadraticCurveTo(90, 420, 235, 240); g.stroke(); g.restore(); }
      spot.forEach((m, i) => mark(...show(m), ...SPOT[i]));
    }
    // 둘 다 고른 뒤에 누르면 가까운 쪽을 옮긴다
    function pick(x, y) { const at = under(x, y); if (at.x < 0 || at.y < 0 || at.x > img.width || at.y > img.height) return; if (spot.length < 2) spot = [...spot, at]; else { const d = spot.map(m => Math.hypot(m.x - at.x, m.y - at.y)); spot = spot.map((m, i) => i === (d[0] < d[1] ? 0 : 1) ? at : m); } Sound.pop(); say(); paint(); }
    const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * PW, (e.clientY - r.top) / r.height * PH]; };
    const pinch = () => { const [a, b] = [...hold.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }; }, less = a => ((a + 180) % 360 + 360) % 360 - 180;
    c.onpointerdown = e => {
      if (!img) return; const n = at(e); hold.set(e.pointerId, n); try { c.setPointerCapture(e.pointerId); } catch (x) {}
      if (hold.size === 1) { moved = 0; from = n; const [i, d] = spot.map((m, i) => { const q = show(m); return [i, Math.hypot(q[0] - n[0], q[1] - n[1])]; }).sort((a, b) => a[1] - b[1])[0] || [0, 99]; grab = d < 46 ? { i, x: show(spot[i])[0] - n[0], y: show(spot[i])[1] - n[1] } : null; }   // 표시를 잡았으면 사진 대신 표시가 움직인다
      if (hold.size === 2) { two = { ...pinch(), turn: 0 }; grab = null; moved = 99; }
    };
    c.onpointermove = e => {
      const o = hold.get(e.pointerId); if (!o) return; const n = at(e); hold.set(e.pointerId, n);
      if (hold.size > 1) { if (hold.size > 2) return; const q = pinch(), was = two; two = { ...q, turn: was.turn }; const a = less(q.a - was.a); ox += q.x - was.x; oy += q.y - was.y; if (was.d > 0) zoom(k * q.d / was.d, q.x, q.y); if (Math.abs(was.turn) < 8) two.turn += a; else spin(rot + a, q.x, q.y); return; }   // 벌리기만 할 때 사진이 흔들리지 않게 조금 돌린 뒤부터 돈다
      moved = Math.max(moved, Math.hypot(n[0] - from[0], n[1] - from[1])); if (moved <= 16) return;
      if (grab) { const m = under(n[0] + grab.x, n[1] + grab.y); spot = spot.map((v, i) => i === grab.i ? { x: Math.max(0, Math.min(img.width, m.x)), y: Math.max(0, Math.min(img.height, m.y)) } : v); return paint(); }
      ox += n[0] - o[0]; oy += n[1] - o[1]; fit(); paint();
    };
    c.onpointerup = c.onpointercancel = e => { const was = hold.delete(e.pointerId); if (hold.size === 2) two = { ...pinch(), turn: 0 }; if (was && e.type === 'pointerup' && !hold.size && moved <= 16) pick(...at(e)); }; c.onclick = () => { if (!img) input.click(); };
    function mark(x, y, t, col) { g.save(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = col; g.stroke(); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fillStyle = '#fff'; g.fill(); g.font = '700 30px sans-serif'; const w = g.measureText(t).width + 24, l = Math.max(6, Math.min(PW - w - 6, x - w / 2)), q = y > 90 ? y - 78 : y + 32; g.fillStyle = 'rgba(255,253,244,.94)'; g.fillRect(l, q, w, 44); g.fillStyle = '#33413f'; g.textBaseline = 'middle'; g.fillText(t, l + 12, q + 23); g.restore(); }
  }
  // ---------- 닮은 베타 넷을 먼저 보여 준다 ----------
  const side = f => { const s = View.snap(f, 264, 174, { flare: .5, zoom: Likeness.FRAME, part: {} }), c = copy(s); c.className = 'pic invside'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '닮은 베타'); return c; };   // 사진과 같은 자리, 같은 크기로 놓아 견주기 쉽게
  function seek(decor, was) {
    const spot = was.spot.map(m => [m.x, m.y]), shot = Likeness.place(was.img, ...spot, 4, was.mirror).toDataURL('image/png'), born = Core.dress(Genes.random(Math.random, 'm'), { family: 1, name: '' }), bar = el('i', {}), pics = el('div', { class: 'grid invfour' }), say = el('p', { class: 'invmsg', 'aria-live': 'polite' }, '사진을 보고 닮은 베타를 찾고 있어요'), wait = el('div', { class: 'invwait', role: 'progressbar', 'aria-label': '찾는 중' }, bar);
    let L = [], sel = 0, mine = false; const same = o => ({ ...born, g: JSON.parse(JSON.stringify(o.g)), pt: JSON.parse(JSON.stringify(o.pt)), tint: .4, fin: .5, seed: o.seed || 50, bulk: .5, ear: .5 }), go = tab => { if (!L.length) return toast('조금만 기다려 주세요'); p.close(); match(decor, same(L[sel]), shot, tab); };
    const fix = btn('조금 고치기', () => go(0), 'sub dim'), take = btn('이 아이로 하기', () => go(6), 'dim'), p = sheet('우리 아이와 닮았나요?', [el('div', { class: 'invmine' }, el('img', { src: shot, alt: '고른 사진' }), el('i', { class: 'invscan' })), say, wait, pics, btn('사진에서 다시 누르기', () => { p.close(); photo(decor, was); }, 'sub wide')], { full: true, foot: [fix, take] });
    // 넷을 바로 보여 주고, 하나씩 다듬어질 때마다 그 칸만 바꾼다. 다 끝나기 전에 골라도 된다
    const mark = () => [...pics.children].forEach((c, i) => c.setAttribute('aria-pressed', String(i === sel && L.length > 0))), put = i => pics.children[i].replaceChildren(el('span', { class: 'tank' }, side(same(L[i])))), gone = () => !p.el.isConnected;
    const lay = R => { L = R; pics.replaceChildren(...R.map((o, i) => el('button', { type: 'button', class: 'fishcard', 'aria-label': `${i + 1}번째로 닮은 베타`, onclick: () => { Sound.tap(); sel = i; mine = true; mark(); } }))); R.forEach((o, i) => put(i)); mark(); fix.classList.remove('dim'); take.classList.remove('dim'); };
    pics.replaceChildren(...[0, 1, 2, 3].map(() => el('span', { class: 'fishcard invwish' }, el('span', { class: 'tank' }, el('span', { class: 'invside' })))));
    (async () => {
      await new Promise(r => setTimeout(r, 260)); if (gone()) return; let R = [];
      try { await Likeness.load(); const P = Likeness.read(was.img, spot[0], spot[1], was.mirror); R = await Likeness.find(P, (q, four, i) => { if (gone()) throw 0; bar.style.width = Math.round(q * 100) + '%'; if (four && i == null) { lay(four); say.textContent = '더 닮게 다듬고 있어요'; } else if (four) { L = four; put(i); } }); } catch (e) { if (gone()) return; R = L.length ? L : [rough(was.img, spot, was.mirror)]; }
      if (gone()) return; wait.remove(); p.el.querySelector('.invscan').remove(); say.replaceChildren(R.length > 1 ? '가장 닮은 아이를 골라 주세요' : '색만 맞췄어요. 조금 고쳐 주세요', el('br', {}), el('small', {}, '꼬리 모양과 얼굴은 다를 수 있어요')); Sound.pop(); if (!mine) lay(R);   // 이미 골랐으면 자리를 바꾸지 않는다
    })();
  }
  // 목록을 못 받았을 때는 몸과 꼬리의 색 하나씩만 읽는다
  function rough(img, spot, mirror) {
    const { W, H } = Likeness, d = Likeness.place(img, ...spot, 1, mirror).getContext('2d').getImageData(0, 0, W, H).data, med = (x, y) => { const a = [[], [], []]; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) for (let j = 0; j < 3; j++) a[j].push(d[((y + v) * W + x + u) * 4 + j]); return a.map(q => q.sort((m, n) => m - n)[q.length >> 1] / 255); }, body = med(72, 40), fin = med(32, 42), f = Likeness.plain(), [pig, si, bl] = readBody(body);
    f.g.pig = [pig, pig]; f.g.si = [['s', 's'], ['S', 's'], ['S', 'S']][si]; f.g.bl = [['b', 'b'], ['B', 'b'], ['B', 'B']][bl]; const c = far(body, fin) < .28 ? 'match' : near(fin, rgbOf.fin)[0]; f.g.finc = [c, c]; return f;
  }
  const TIP = { 2: '꼬리 모양은 사진과 다를 수 있어요', 3: '사진에서 가슴지느러미가 크면 여기서 골라 주세요', 4: '얼굴과 눈은 사진으로 읽지 못해요' };
  function match(decor, f, shot, start) {
    // 한 갈래씩, 지금 모습에 그 특징만 바꾼 그림을 보고 고른다
    const L = Genes.LOCI, TABS = [
      ['몸 색', () => [one('pig'), dose('si', '파란 광택', [['0', '없음'], ['1', '절반'], ['2', '온몸']], [['s', 's'], ['S', 's'], ['S', 'S']]), Genes.traits(f).si ? dose('bl', '광택색', [['0', '스틸'], ['1', '로얄블루'], ['2', '터콰이즈']], [['b', 'b'], ['B', 'b'], ['B', 'B']]) : null, one('tone'), one('met')]],
      ['무늬', () => [one('pat'), Genes.traits(f).pat !== 'solid' ? btn('무늬 자리 바꾸기', () => { f.pt = { ...Genes.pattern(Math.random() * Genes.SEEDS | 0), col: f.pt.col }; draw(); }, 'sub wide') : null, ['marble', 'koi', 'dragon', 'samurai'].includes(Genes.traits(f).pat) ? btn('무늬 색 바꾸기', () => { const was = f.pt.col.join(); let n = 9; do f.pt = { ...f.pt, col: Genes.pattern(Math.random() * Genes.SEEDS | 0).col }; while (f.pt.col.join() === was && n--); draw(); }, 'sub wide') : null, one('scale'), one('body')]],
      ['꼬리', () => [one('tail'), one('dbl')]], ['지느러미', () => [one('finc'), one('film'), one('finp'), one('ear')]], ['얼굴', () => [one('face'), one('snout'), one('brow'), one('eyes'), one('iris')]],
      ['몸집', () => [one('size')]],
      ['이름', () => [el('label', { class: 'field' }, '이름', el('input', { type: 'text', maxlength: 8, value: f.name, placeholder: '우리 아이', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); }, oninput: e => f.name = e.target.value.trim() })), words('성별', [['m', '수컷'], ['f', '암컷']], 'sex'), words('성격', Object.entries(Core.TEMPERS), 'temper')]]];
    const look = new Set([2, 3, 4]); let tab = start || 0, run = 0, queue = []; const go = btn('다음', () => { if (tab < TABS.length - 1) return to(tab + 1); p.close(); meet(decor, f); }), back = btn('이전', () => to(tab - 1), 'sub'), bar = el('div', { class: 'row invtabs', role: 'tablist' }), pair = el('div', { class: 'two invpair' }), list = el('div', { class: 'invlist' }), p = sheet('닮게 맞춰 주세요', [el('div', { class: 'invtop' }, pair, bar), list], { full: true, foot: [back, go] });
    const like = g => ({ ...f, id: 'invite', g: { ...f.g, ...g } }), cell = (v, n, on, g, set) => { const c = el('canvas', { width: 200, height: 150, class: 'pic' }); queue.push([c, like(g)]); return el('button', { type: 'button', class: 'trait', 'aria-pressed': String(on), 'aria-label': n, onclick: () => { Sound.tap(); set(); draw(); } }, el('span', { class: 'tank' }, c), el('span', { class: 'nm' }, n)); };
    const box = (t, ...x) => el('div', {}, el('h3', {}, t), el('div', { class: 'traits grid4 inv3' }, x)), one = k => { const T = Genes.traits(f); return box(L[k].label, ...L[k].a.map(([v, n]) => cell(v, n, T[k] === v && !(k === 'finp' && T.finq), { [k]: [v, v] }, () => f.g[k] = [v, v])), ...(k === 'finp' ? Genes.DUO.map(d => cell(d[0], d.map(v => Genes.nameOf(k, v)).join(' + '), Genes.twin(k, ...f.g[k]) === d.join('+'), { [k]: d }, () => f.g[k] = [...d])) : [])); }, dose = (k, t, names, G) => { const T = Genes.traits(f); return box(t, ...names.map(([v, n], i) => cell(v, n, String(T[k]) === v, { [k]: G[i] }, () => f.g[k] = [...G[i]]))); };
    const words = (t, o, k) => el('div', {}, el('h3', {}, t), el('div', { class: 'row' }, o.map(([v, n]) => el('button', { type: 'button', class: 'fchip', 'aria-pressed': String(f[k] === v), onclick: () => { Sound.tap(); f[k] = v; draw(); } }, n))));
    const to = n => { tab = n; draw(); p.box.scrollTop = 0; };
    function draw() {
      queue = []; const y = p.box.scrollTop, my = ++run; look.delete(tab); pair.replaceChildren(el('img', { src: shot, alt: '고른 사진' }), el('div', { class: 'tank' }, side({ ...f, id: 'invite' }))); bar.replaceChildren(...TABS.map(([n], i) => el('button', { type: 'button', role: 'tab', class: 'fchip' + (look.has(i) ? ' invlook' : ''), 'aria-pressed': String(i === tab), onclick: () => { Sound.tap(); to(i); } }, n))); const on = bar.children[tab]; bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2 + on.offsetWidth / 2;
      list.replaceChildren(...[TIP[tab] ? el('p', { class: 'muted center' }, TIP[tab]) : null, ...TABS[tab][1]()].filter(Boolean)); p.box.scrollTop = y; back.style.display = tab ? '' : 'none'; go.textContent = tab < TABS.length - 1 ? '다음' : '만나러 가기';
      const step = () => { if (my !== run || !p.el.isConnected || !queue.length) return; const [c, x] = queue.shift(), q = View.snap(x, 200, 150, { flare: .8, part: {} }); c.width = q.width; c.height = q.height; c.getContext('2d').drawImage(q, 0, 0); requestAnimationFrame(step); }; requestAnimationFrame(step);   // 한 번에 한 장씩 그려 버벅이지 않게
    } draw();
  }
  function meet(decor, f) {
    const s = Core.S; if (!s.invites) return; if (!f.name) f.name = '우리 아이'; f.cared = s.day; Core.reveal(f); s.invites--; const own = s.first && s.first.kit ? Core.addTank() : null; if (own) { s.first.kit = 0; if (!own.rack) s.first.desk = 1; s.decor.fern = (s.decor.fern || 0) + 1; own.items.push({ id: 'fern', x: .3, y: .9, s: .32, flip: 0 }); } const home = Core.house(f, own || decor ? own || undefined : Core.freeTanks().find(t => t.items.length)); s.fish.push(f); if (decor) home.items.push({ id: decor, x: .3, y: .9, s: .32, flip: 0 }); s.cur = s.fish.length - 1; Core.save(); World.stageFull(); World.leave(); Home.enter(); stage.home = null; Arrive.play(f, () => { Sound.big(); toast(`${josa(f.name, '이', '가')} 우리 집에 왔어요`, 2300);
    setTimeout(() => sheet('봉투가 열렸어요', [el('div', { class: 'tank pop' }, View.picture(f, 330, 240, { flare: 1 })), el('p', {}, `${josa(f.name, '은', '는')} 이제 우리 가족이에요. 분양하지 않고 언제나 함께 지내요.`), el('p', { class: 'muted' }, '새끼에게는 내가 도감에서 찾은 모습만 이어져요. 아직 못 찾은 모습은 잠든 유전자로 기다리고 있어요.')]), 900); }, 1);
  }
  return { open, letter, knock, fresh, todo };
})();
