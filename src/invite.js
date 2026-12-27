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
  const SAFE = '사진은 이 폰 안에서 색만 읽어요. 저장하거나 밖으로 보내지 않아요.';
  function open() {
    const s = Core.S; if (s.first && !s.first.saw) { s.first.saw = 1; Core.save(); } if (!s.invites) return how(); if (kit()) return photo(''); const room = Core.freeTanks(); if (!room.length) return need('빈 어항이 필요해요', '새 식구가 지낼 어항을 먼저 준비해 주세요.', '어항 방 가기', () => Tanks.open()); if (room.some(t => t.items.length)) return photo('');
    const free = DECOR.filter(d => (s.decor[d.id] || 0) - Object.values(s.tanks).reduce((n, t) => n + t.items.filter(i => i.id === d.id).length, 0) > 0); if (!free.length) return need('장식이 하나 필요해요', '새 식구의 어항에 놓을 장식을 하나 구해 오세요.', '잡화점 가기', () => World.enter('goods'));
    let sel = null; const p = sheet('새 어항에 무엇을 놓을까요', [], { full: true }), draw = () => p.fill(el('div', { class: 'grid' }, free.map(d => el('button', { class: 'fishcard', 'aria-pressed': String(sel === d.id), onclick: () => { sel = d.id; Sound.tap(); draw(); } }, World.pic(d.id, 70), el('b', {}, d.name)))), sel ? btn('사진 고르러 가기', () => { p.close(); photo(sel); }, 'wide') : null, el('p', { class: 'muted' }, SAFE)); draw();
  }
  // ---------- 첫 초대장 ----------
  const kit = () => { const s = Core.S; return !!(s.first && s.first.kit && s.invites); }, due = () => { const s = Core.S; return !!s && !s.first && s.day > 2 && s.fish.length > 0; };
  const steps = () => el('div', { class: 'invsteps' }, [[el('span', { class: 'invpic' }, icon('camera')), '사진 고르기'], [el('span', { class: 'invpic invtap' }, el('b', {}), el('b', {}), pict('hand')), '색 콕콕'], [el('span', { class: 'invfish' }, copy(View.snap(Core.S.fish[0], 110, 82, { flare: .8 }))), '닮은 베타']].flatMap(([p, t], n) => [n ? el('i', { class: 'invarrow', 'aria-hidden': 'true' }, '→') : null, el('div', {}, p, el('small', {}, t))]));
  // 한 번만 준다. 창을 닫으면 끝나는 약속을 돌려준다
  function letter() {
    if (!due()) return Promise.resolve(); const s = Core.S; s.first = { day: s.day, kit: 1 }; s.invites++; Core.save(); Sound.paper();
    return new Promise(ok => {
      let now = false; const p = sheet('할머니의 초대장', [World.portrait('granny', '"집에서 진짜로 키우는 베타가 있니? 그 아이도 데려오렴."'), steps(), el('div', { class: 'tiles c2 mid' }, Easy.loot('invite', '초대장', '+1'), Easy.loot('tank', '어항도 함께', null, 1)), el('p', { class: 'muted' }, SAFE)],
        { ic: 'invite', foot: [btn('나중에', () => p.close(), 'sub'), btn('사진 고르기', () => { now = true; p.close(); })], onclose: () => { ok(); if (now) return open(); later(); } });
    });
  }
  // 나중에 하기로 하면 어디 있는지 손가락으로 가리킨다
  function later() { if (window.place === 'room') World.ui(); toast(el('span', { class: 'tell' }, pict('more'), el('b', {}, '더보기 → 초대에 넣어 뒀어요')), 3600); setTimeout(() => { const m = $('#ui .bar .p-more'); if (m && !sheets.length) Easy.hand(m.parentNode); }, 60); }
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

  // ---------- 사진에서 몸통과 지느러미를 누른다. 끌면 움직이고, 막대나 두 손가락으로 키운다 ----------
  const PW = 660, PH = 600;
  function photo(decor) {
    const c = el('canvas', { width: PW, height: PH, class: 'invphoto', role: 'img', 'aria-label': '고른 사진' }), g = c.getContext('2d', { willReadFrequently: true }), msg = el('p', { class: 'invmsg', 'aria-live': 'polite' }, '옆모습이 잘 나온 사진을 골라 주세요'), input = el('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: e => { const f = e.target.files[0]; e.target.value = ''; load(f); } }), size = el('input', { type: 'range', min: 0, max: 100, value: 0, class: 'invsize', 'aria-label': '사진 크기', oninput: () => zoom(lo * Math.pow(6, size.value / 100), PW / 2, PH / 2) });
    let img = null, body = null, fin = null, k = 1, lo = 1, ox = 0, oy = 0; const hold = new Map(); let moved = 0, gap = 0;
    const next = btn('다음', () => { if (!body || !fin) return toast(img ? '몸통과 지느러미를 차례로 눌러 주세요' : '먼저 사진을 골라 주세요'); paint(true); const shot = c.toDataURL('image/jpeg', .85); p.close(); match(decor, body, fin, shot); });
    const p = sheet('우리집 베타 사진', [msg, c, size, input, el('p', { class: 'muted' }, SAFE)], { full: true, foot: [btn('사진 고르기', () => input.click(), 'sub'), next] }); paint();
    async function load(f) {
      if (!f) return; msg.textContent = '사진을 여는 중이에요'; let i = null;
      try { i = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { const u = URL.createObjectURL(f); i = await new Promise(ok => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = u; }); setTimeout(() => URL.revokeObjectURL(u), 1000); }
      if (!i) { say(); return toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요'); }
      const W = i.naturalWidth || i.width, H = i.naturalHeight || i.height, q = Math.min(1, 2000 / Math.max(W, H)); img = el('canvas', { width: Math.round(W * q), height: Math.round(H * q) }); img.getContext('2d').drawImage(i, 0, 0, img.width, img.height); if (i.close) i.close();
      body = fin = null; lo = Math.min(PW / img.width, PH / img.height); k = Math.max(PW / img.width, PH / img.height); ox = (PW - img.width * k) / 2; oy = (PH - img.height * k) / 2; fit(); c.classList.add('on'); say(); paint();
    }
    function say() { msg.replaceChildren(...(!img ? ['옆모습이 잘 나온 사진을 골라 주세요'] : !body ? [el('b', {}, '몸통'), '을 톡 눌러 주세요. 끌면 사진이 움직여요'] : !fin ? ['이번에는 ', el('b', {}, '지느러미'), '를 톡 눌러 주세요'] : ['색을 읽었어요. 다시 누르면 처음부터 골라요'])); next.classList.toggle('dim', !(body && fin)); }
    function fit() { k = Math.max(lo, Math.min(lo * 6, k)); const w = img.width * k, h = img.height * k; ox = w < PW ? (PW - w) / 2 : Math.max(PW - w, Math.min(0, ox)); oy = h < PH ? (PH - h) / 2 : Math.max(PH - h, Math.min(0, oy)); size.value = Math.log(k / lo) / Math.log(6) * 100; }
    function zoom(to, x, y) { if (!img) return; to = Math.max(lo, Math.min(lo * 6, to)); ox = x - (x - ox) * to / k; oy = y - (y - oy) * to / k; k = to; fit(); paint(); }
    function paint(plain) {
      g.fillStyle = '#efe6d2'; g.fillRect(0, 0, PW, PH); if (img) { g.imageSmoothingQuality = 'high'; g.drawImage(img, ox, oy, img.width * k, img.height * k); }
      else { g.save(); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = 'rgba(60,80,85,.6)'; g.translate(0, 50); g.beginPath(); g.ellipse(400, 240, 170, 62, 0, 0, 7); g.moveTo(235, 240); g.quadraticCurveTo(90, 60, 80, 240); g.quadraticCurveTo(90, 420, 235, 240); g.stroke(); g.restore(); }
      if (!plain) for (const [m, t] of [[body, '몸통'], [fin, '지느러미']]) if (m) mark(ox + m.x * k, oy + m.y * k, t, m.col);
    }
    function read(x, y) { paint(true); const n = 11, d = g.getImageData(Math.max(0, x - n), Math.max(0, y - n), n * 2, n * 2).data, a = [[], [], []]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) a[j].push(d[i + j]); return a.map(q => q.sort((m, n) => m - n)[q.length >> 1] / 255); }
    function pick(x, y) {
      const u = (x - ox) / k, v = (y - oy) / k; if (u < 0 || v < 0 || u > img.width || v > img.height) return; if (body && fin) body = fin = null; const at = { col: read(x, y), x: u, y: v }; if (!body) body = at; else fin = at; Sound.pop(); say(); paint();
    }
    const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * PW, (e.clientY - r.top) / r.height * PH]; }, span = () => { const [a, b] = [...hold.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    c.onpointerdown = e => { if (!img) return; if (!hold.size) moved = 0; hold.set(e.pointerId, at(e)); try { c.setPointerCapture(e.pointerId); } catch (x) {} if (hold.size === 2) { gap = span(); moved = 99; } };
    c.onpointermove = e => { const o = hold.get(e.pointerId); if (!o) return; const n = at(e); hold.set(e.pointerId, n); if (hold.size === 2) { const [a, b] = [...hold.values()], q = span(); if (gap > 0) zoom(k * q / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = q; return; } moved += Math.hypot(n[0] - o[0], n[1] - o[1]); if (moved > 16) { ox += n[0] - o[0]; oy += n[1] - o[1]; fit(); paint(); } };
    c.onpointerup = c.onpointercancel = e => { const was = hold.delete(e.pointerId); if (was && e.type === 'pointerup' && !hold.size && moved <= 16) pick(...at(e)); }; c.onclick = () => { if (!img) input.click(); };
    function mark(x, y, t, col) { g.save(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#33413f'; g.stroke(); g.font = '700 30px sans-serif'; const w = g.measureText(t).width + 62, l = Math.max(6, Math.min(PW - w - 6, x + (x > PW / 2 ? -34 - w : 34))), q = Math.max(6, Math.min(PH - 52, y - 23)); g.fillStyle = 'rgba(255,253,244,.94)'; g.fillRect(l, q, w, 46); g.fillStyle = `rgb(${col.map(v => Math.round(v * 255))})`; g.fillRect(l + 8, q + 8, 30, 30); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.strokeRect(l + 8, q + 8, 30, 30); g.fillStyle = '#33413f'; g.textBaseline = 'middle'; g.fillText(t, l + 48, q + 24); g.restore(); }
  }
  function match(decor, body, fin, shot) {
    const s = Core.S, f = Core.dress(Genes.random(Math.random, 'm'), { family: 1, name: '' }), set = (k, v) => f.g[k] = [v, v], [pig, si, bl] = readBody(body.col); for (const k of Genes.KEYS) set(k, Genes.plain(k)); set('pat', 'solid'); set('finp', 'solid'); set('tail', 'veil');
    set('pig', pig); f.g.si = [['s', 's'], ['S', 's'], ['S', 'S']][si]; f.g.bl = [['b', 'b'], ['B', 'b'], ['B', 'B']][bl]; const fn = near(fin.col, rgbOf.fin), same = far(body.col, fin.col) < .28; set('finc', same ? 'match' : fn[0]); f.tint = .4;
    // 한 갈래씩, 지금 모습에 그 특징만 바꾼 그림을 보고 고른다
    const L = Genes.LOCI, TABS = [
      ['몸 색', () => [one('pig'), dose('si', '파란 광택', [['0', '없음'], ['1', '절반'], ['2', '온몸']], [['s', 's'], ['S', 's'], ['S', 'S']]), Genes.traits(f).si ? dose('bl', '광택색', [['0', '스틸'], ['1', '로얄블루'], ['2', '터콰이즈']], [['b', 'b'], ['B', 'b'], ['B', 'B']]) : null, one('tone'), one('met')]],
      ['무늬', () => [one('pat'), Genes.traits(f).pat !== 'solid' ? btn('무늬 자리 바꾸기', () => { f.pt = Genes.pattern(Math.random() * Genes.SEEDS | 0); draw(); }, 'sub wide') : null, one('scale'), one('body')]],
      ['꼬리', () => [one('tail'), one('dbl')]], ['지느러미', () => [one('finc'), one('finp'), one('ear')]], ['얼굴', () => [one('face'), one('snout'), one('brow'), one('eyes'), one('iris')]],
      ['몸집', () => [dose('size', '몸 크기', Genes.COD.size.map((n, i) => [String(i), n]), [['n', 'n'], ['G', 'n'], ['G', 'G']]), one('len')]],
      ['이름', () => [el('label', { class: 'field' }, '이름', el('input', { type: 'text', maxlength: 8, value: f.name, placeholder: '우리 아이', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); }, oninput: e => f.name = e.target.value.trim() })), words('성별', [['m', '수컷'], ['f', '암컷']], 'sex'), words('성격', Object.entries(Core.TEMPERS), 'temper')]]];
    let tab = 0, run = 0, queue = []; const go = btn('다음', () => { if (tab < TABS.length - 1) return to(tab + 1); p.close(); meet(decor, f); }), back = btn('이전', () => to(tab - 1), 'sub'), bar = el('div', { class: 'row invtabs', role: 'tablist' }), pair = el('div', { class: 'two invpair' }), list = el('div', { class: 'invlist' }), p = sheet('닮게 맞춰 주세요', [el('div', { class: 'invtop' }, pair, bar), list], { full: true, foot: [back, go] });
    const like = g => ({ ...f, id: 'invite', g: { ...f.g, ...g } }), cell = (v, n, on, g, set) => { const c = el('canvas', { width: 200, height: 150, class: 'pic' }); queue.push([c, like(g)]); return el('button', { type: 'button', class: 'trait', 'aria-pressed': String(on), 'aria-label': n, onclick: () => { Sound.tap(); set(); draw(); } }, el('span', { class: 'tank' }, c), el('span', { class: 'nm' }, n)); };
    const box = (t, ...x) => el('div', {}, el('h3', {}, t), el('div', { class: 'traits grid4 inv3' }, x)), one = k => { const T = Genes.traits(f); return box(L[k].label, ...L[k].a.map(([v, n]) => cell(v, n, T[k] === v, { [k]: [v, v] }, () => f.g[k] = [v, v]))); }, dose = (k, t, names, G) => { const T = Genes.traits(f); return box(t, ...names.map(([v, n], i) => cell(v, n, String(T[k]) === v, { [k]: G[i] }, () => f.g[k] = [...G[i]]))); };
    const words = (t, o, k) => el('div', {}, el('h3', {}, t), el('div', { class: 'row' }, o.map(([v, n]) => el('button', { type: 'button', class: 'fchip', 'aria-pressed': String(f[k] === v), onclick: () => { Sound.tap(); f[k] = v; draw(); } }, n))));
    const to = n => { tab = n; draw(); p.box.scrollTop = 0; };
    function draw() {
      queue = []; const y = p.box.scrollTop, my = ++run; pair.replaceChildren(el('img', { src: shot, alt: '고른 사진' }), el('div', { class: 'tank' }, View.picture({ ...f, id: 'invite' }, 200, 182))); bar.replaceChildren(...TABS.map(([n], i) => el('button', { type: 'button', role: 'tab', class: 'fchip', 'aria-pressed': String(i === tab), onclick: () => { Sound.tap(); to(i); } }, n))); const on = bar.children[tab]; bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2 + on.offsetWidth / 2;
      list.replaceChildren(...TABS[tab][1]().filter(Boolean)); p.box.scrollTop = y; back.style.display = tab ? '' : 'none'; go.textContent = tab < TABS.length - 1 ? '다음' : '만나러 가기';
      const step = () => { if (my !== run || !p.el.isConnected || !queue.length) return; const [c, x] = queue.shift(), q = View.snap(x, 200, 150, { flare: .8, part: {} }); c.width = q.width; c.height = q.height; c.getContext('2d').drawImage(q, 0, 0); requestAnimationFrame(step); }; requestAnimationFrame(step);   // 한 번에 한 장씩 그려 버벅이지 않게
    } draw();
  }
  function meet(decor, f) {
    const s = Core.S; if (!s.invites) return; if (!f.name) f.name = '우리 아이'; f.cared = s.day; Core.reveal(f); s.invites--; const own = s.first && s.first.kit ? Core.addTank() : null; if (own) { s.first.kit = 0; if (!own.rack) s.first.desk = 1; s.decor.fern = (s.decor.fern || 0) + 1; own.items.push({ id: 'fern', x: .3, y: .9, s: .32, flip: 0 }); } const home = Core.house(f, own || decor ? own || undefined : Core.freeTanks().find(t => t.items.length)); s.fish.push(f); if (decor) home.items.push({ id: decor, x: .3, y: .9, s: .32, flip: 0 }); s.cur = s.fish.length - 1; Core.save(); World.stageFull(); World.leave(); Home.enter(); stage.home = null; Arrive.play(f, () => { Sound.big(); toast(`${josa(f.name, '이', '가')} 우리 집에 왔어요`, 2300);
    setTimeout(() => sheet('봉투가 열렸어요', [el('div', { class: 'tank pop' }, View.picture(f, 330, 240, { flare: 1 })), el('p', {}, `${josa(f.name, '은', '는')} 이제 우리 가족이에요. 분양하지 않고 언제나 함께 지내요.`), el('p', { class: 'muted' }, '새끼에게는 내가 도감에서 찾은 모습만 이어져요. 아직 못 찾은 모습은 잠든 유전자로 기다리고 있어요.')]), 900); }, 1);
  }
  return { open, letter, knock, fresh, todo };
})();
