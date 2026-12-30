// 큰 어항: 성격이 맞는 암컷 네다섯 마리가 함께 살거나, 수컷 한 마리가 넓게 혼자 산다. 규칙과 저장은 core.js의 "큰 어항"에 있다
// 저장: S.tanks.girls = { n: 0, girls: [베타 id. 수컷이면 하나뿐], day: 마지막으로 식구가 는 날, fish: '', items, floor, water }
// 다치거나 죽지 않는다. 처음 이틀은 서로 쫓다가 차례가 정해지고, 숨을 곳이 모자라면 새침한 아이가 숨는다고 알려 준다
const Girls = (() => {
  const S = () => Core.S, T = () => Core.girlTank(), list = () => T() ? T().girls.map(id => S().fish.find(f => f.id === id)).filter(Boolean) : [], { min: MIN, max: MAX, cost: COST, hide: HIDE } = Core.GIRLS;
  const WHY = { pair: '짝과 함께 살고 있어요', sick: '다 나으면 함께 살 수 있어요', brave: '대장이 되고 싶어 해서 혼자가 편해요', shy: `숨을 장식 ${HIDE}개가 있어야 해요` };
  const MOOD = { few: ['family', `${MIN}마리는 되어야 편안해요`], hide: ['plant', '새침한 아이가 숨을 곳을 찾아요'], meet: ['talk', '서로 알아 가는 중이에요'], good: ['breed', '사이좋게 지내요'], solo: ['star', '넓어서 신이 났어요'] };
  const CUPPED = '빈 어항이 없어서 잠시 빼 뒀어요. 자기 전에 넣어 주세요';
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- 떼 헤엄 ----------
  // 그림은 옆모습과 앞모습을 한 번씩만 그려 둔다. 돌 때는 앞모습을 잠깐 보여 준다
  const mate = (f, W, H) => ({ f, x: rnd(W * .2, W * .8), y: rnd(H * .25, H * .7), vx: 0, vy: 0, gx: 0, gy: 0, wait: 0, dir: Math.random() < .5 ? -1 : 1, turn: 0, a: 0, t: rnd(0, 6), lead: null, side: null, front: null, wide: null });
  function ready(P, w, h, all) {                                  // 한 번에 하나씩 그려 멈칫하지 않게 한다
    for (const [k, o] of [['side', { flare: .15 }], ['front', { front: true, flare: .1 }], ...(all ? [['wide', { flare: .9, gill: 0 }]] : [])]) { const p = P.find(p => !p[k]); if (p) { p[k] = View.snap(p.f, Math.round(p.w || w), Math.round(p.h || h), p.zoom ? { ...o, zoom: p.zoom } : o); return; } }
  }
  // 갈 곳은 몇 군데를 떠올려 다른 아이와 가장 먼 데로 고른다
  function spot(p, P, W, w, h, lo, hi, me) {
    let best = null, far = -1; for (let i = 0; i < 7; i++) { const x = rnd(w * .5, W - w * .5), y = rnd(lo, hi); let d = 9; for (const o of me ? [...P, me] : P) if (o !== p) d = Math.min(d, Math.hypot((x - o.x) / w, (y - o.y) / h), o === me ? 9 : Math.hypot((x - o.gx) / w, (y - o.gy) / h)); if (d > far) { far = d; best = [x, y]; } } [p.gx, p.gy] = best;
  }
  function spread(P, W, w, h, lo, hi, me) { const Q = []; for (const p of P) { if (!p.kept) { spot(p, Q, W, w, h, lo, hi, me); p.x = p.gx; p.y = p.gy; } else { p.gx = p.x; p.gy = p.y; } Q.push(p); } return P; }   // 처음부터 흩어져 있게 놓는다
  function swim(P, dt, W, H, w, calm, me, h = w * .76, lo = H * .16, hi = H * .8) {   // calm: 쫓지 않는다. me: 비켜 가야 하는, 지금 돌보는 아이. lo, hi: 오르내리는 폭
    if (!calm && P.length > 1 && !P.some(p => p.lead) && Math.random() < dt * .35) { const a = P[Math.random() * P.length | 0], L = P.filter(p => p !== a), b = L[Math.random() * L.length | 0]; a.lead = b; a.chase = 1.7; }
    for (const p of P) {
      p.t += dt; p.turn = Math.max(0, p.turn - dt); p.wait -= dt; let v = W * .075;
      if (p.lead) { p.chase -= dt; const b = p.lead; p.gx = b.x - Math.sign(b.x - p.x || 1) * w * .7; p.gy = b.y; b.gx = b.x + Math.sign(b.x - p.x || 1) * W * .3; b.gy = b.y + (b.y > H / 2 ? -1 : 1) * H * .1; b.wait = .8; b.flee = .5; v *= 2.3; if (p.chase <= 0) { p.lead = null; p.wait = 0; } }
      else if (p.wait <= 0) { p.wait = rnd(2.5, 6); spot(p, P, W, w, h, lo, hi, me); }
      if (p.flee > 0) { p.flee -= dt; v *= 2.5; }
      p.gx = Math.max(w * .45, Math.min(W - w * .45, p.gx)); p.gy = Math.max(lo, Math.min(hi, p.gy));
      const dx = p.gx - p.x, dy = p.gy - p.y, n = Math.hypot(dx, dy) || 1, go = Math.min(1, n / (w * .5)) * v, q = Math.min(1, dt * 2.2); p.vx += (dx / n * go - p.vx) * q; p.vy += (dy / n * go * .7 - p.vy) * q;
      for (const o of me ? [...P, me] : P) if (o !== p && o !== p.lead) { const ax = (p.x - o.x) / w, ay = (p.y - o.y || .01) / (h + 12), d = Math.hypot(ax, ay) || 1; if (d < 1) { const u = (1 - d) / d * W * .4 * dt; p.vx += ax * u * .6; p.vy += ay * u; } }
      const edge = Math.min(W / 2, (p.w || w) * .5 + 5); p.x = Math.max(edge, Math.min(W - edge, p.x + p.vx * dt)); p.y = Math.max(lo, Math.min(hi, p.y + p.vy * dt)); if (Math.abs(p.vx) > W * .02 && Math.sign(p.vx) !== p.dir && !p.turn) { p.dir = Math.sign(p.vx); p.turn = .24; }
      p.a = Math.max(-.3, Math.min(.3, p.vy / (W * .2))) * p.dir + Math.sin(p.t * 2.1) * .025;
    }
  }
  function put(g, p, w, h) { w = p.w || w; h = p.h || h; const im = p.turn && p.front ? p.front : p.lead && p.wide ? p.wide : p.side; if (!im) return; g.save(); g.translate(p.x, p.y + Math.sin(p.t * 1.3) * h * .03); g.rotate(p.a); if (p.dir < 0) g.scale(-1, 1); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }

  // 베타마다 아래에 ♀ 이름. 그림판에 바로 그려서 떼와 함께 움직인다
  function names(g, P, w, h, W, H) {
    const css = getComputedStyle($('#ui')), v = k => css.getPropertyValue(k).trim(), px = View.style === 'px', font = `700 12px ${v('--body') || 'sans-serif'}`; g.save(); g.textBaseline = 'middle'; g.textAlign = 'left';
    for (const p of P) {
      if (!p.side) continue; const t = nameOfFish(p.f); if (p.tw == null || p.tn !== t + font) { g.font = font; p.tw = g.measureText(t).width; p.tn = t + font; }
      const n = p.tw + 25, x = Math.max(3, Math.min(W - n - 3, p.x - n / 2)), y = Math.max(3, Math.min(H - 21, p.y + (p.low || h * .36))); p.tag = [x, y, n]; g.globalAlpha = .9; g.fillStyle = v('--paper'); g.beginPath(); px ? g.rect(x, y, n, 18) : g.roundRect(x, y, n, 18, 9); g.fill(); if (p.on) { g.strokeStyle = v('--teal'); g.lineWidth = 1.5; g.stroke(); } else if (px) { g.strokeStyle = v('--ink'); g.lineWidth = 1; g.strokeRect(x, y, n, 18); }
      g.globalAlpha = 1; const boy = p.f.sex === 'm'; g.fillStyle = boy ? '#2f6f95' : '#b8405c'; g.font = '700 13px sans-serif'; g.fillText(boy ? '♂' : '♀', x + 5, y + 9.5); g.fillStyle = v('--ink'); g.font = font; g.fillText(t, x + 18, y + 9.5);
    }
    g.restore();
  }

  // ---------- 암컷 어항 창 ----------
  function open(after) {
    if (!T()) return offer(after); const W = 340, H = Math.round(Math.max(180, Math.min(290, $('#app').clientHeight * .38))), d = Math.min(2, devicePixelRatio || 1), px = View.style === 'px', solo = () => Core.bigSolo(), w = solo() ? 190 : 104, h = solo() ? 144 : 79;
    const mk = () => { const c = document.createElement('canvas'); c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d); return [c, g]; }, c = el('canvas', { width: W * d, height: H * d, role: 'img', style: 'width:100%;display:block;touch-action:manipulation' }), g = c.getContext('2d'); g.scale(d, d);
    const [back, gb] = mk(), [fore, gf] = mk(), scene = () => { gb.clearRect(0, 0, W, H); gf.clearRect(0, 0, W, H); Decorate.mini(gb, T(), W, H, 'back'); Decorate.mini(gf, T(), W, H, 'front'); }; let P = spread(list().map(f => mate(f, W, H)), W, w, h, H * .16, H * .8), late = .6;
    const p = sheet(called(), [], { full: true, onclose: () => { after ? after() : Home.ui(); } });
    Games.run(c, dt => { if (sheets[sheets.length - 1] !== p) return; if (late > 0 && (late -= dt) <= 0) scene(); ready(P, w, h, 1); g.imageSmoothingEnabled = !px; g.drawImage(back, 0, 0, W, H); swim(P, dt, W, H, w, Core.girlMood() !== 'meet'); [...P].sort((a, b) => a.y - b.y).forEach(q => put(g, q, w, h)); g.drawImage(fore, 0, 0, W, H); names(g, P, w, h, W, H); });
    c.onclick = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, q = P.map(q => [Math.hypot(q.x - x, q.y - y), q]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 52) who(q[1].f); };
    const visit = f => { S().cur = S().fish.indexOf(f); while (sheets.length) { const x = sheets[sheets.length - 1]; if (x.lock) break; x.close(); } World.stageFull(); Home.enter(); if (together(f)) { chosen = f.id; Home.ui(); } };
    function who(f) {
      Sound.tap(); const q = sheet(nameOfFish(f), [el('div', { class: 'tank' }, View.picture(f, 330, 200)), el('div', { class: 'row' }, el('span', { class: 'grow' }, `${f.sex === 'm' ? '♂' : '♀'} ${Core.TEMPERS[f.temper]}`), Easy.love(f)), btn('자세히 보기', () => { q.close(); Home.detail(f); }, 'sub wide')], { foot: [btn('따로 살기', async () => {
        const cup = !Core.freeTanks().length; if (cup && Core.cups().length >= Core.CUPS) return toast('옮겨 갈 빈 어항이 없어요'); if (T().girls.length === MIN && !await ask('따로 살까요?', `남은 아이들이 ${MIN}마리보다 적어지면 다시 어색해할 수 있어요.`, '옮기기')) return; if (!(cup ? Core.takeOut(f) : Core.girlOut(f))) return; if (cup) toast(CUPPED, 3200); Sound.plop(); q.close(); P = P.filter(x => x.f !== f); draw();
      }, 'sub'), btn('만나러 가기', () => visit(f))] });
    }
    function draw() {
      const L = list(), m = MOOD[Core.girlMood()], n = Core.girlHide(), one = solo(), deco = btn('꾸미기', () => { const f = L[0]; visit(f); World.decorate(f); }, 'sub'); c.setAttribute('aria-label', L.length ? `큰 어항. ${L.map(nameOfFish).join(', ')}` : '빈 큰 어항');
      if (!L.length) return p.fill(el('div', { class: 'tank' }, c), el('p', { class: 'center' }, '누가 살까요?'), el('div', { class: 'tiles c2 mid' }, Easy.tile('family', '암컷 여럿', pick, { full: `암컷 ${MIN}~${MAX}마리가 함께 살기` }), Easy.tile('star', '수컷 한 마리', alone, { full: '수컷 한 마리가 넓게 살기' })));
      if (one) return p.fill(el('div', { class: 'tank' }, c), el('p', { class: 'row girlmood' }, pict(m[0]), el('b', { class: 'grow' }, m[1]), Easy.love(one)), btn('만나러 가기', () => visit(one), 'wide'), el('div', { class: 'two' }, deco, btn('다른 수컷으로', alone, 'sub')), btn('어항 비우기', clear, 'sub wide'));
      p.fill(el('div', { class: 'tank' }, c), L.length ? el('p', { class: 'row girlmood' }, pict(m[0]), el('b', { class: 'grow' }, m[1]), el('span', {}, `${L.length}/${MAX}`)) : el('p', { class: 'center' }, `성격이 맞는 암컷 ${MIN}마리부터 함께 살아요`),
        el('div', { class: 'row', role: 'img', 'aria-label': `숨을 곳 ${n}개` }, el('span', { class: 'grow' }, '숨을 곳'), Easy.pips(Math.min(HIDE, n), HIDE, 'plant')),
        el('div', { class: L.length && L.length < MAX ? 'two' : '' }, L.length < MAX ? btn(L.length ? '식구 늘리기' : '식구 고르기', pick, L.length ? '' : 'wide') : null, L.length ? deco : null), btn('어항 비우기', clear, 'sub wide'),
        Easy.more('실제로는 암컷끼리도 싸울 수 있어서, 넓은 어항에 숨을 곳을 많이 두고 한꺼번에 넣어요. 사이가 나쁘면 바로 나눌 어항도 준비해요.', '누가 함께 살 수 있는지 성격으로 나눈 것은 게임 규칙이에요.'));
    }
    async function clear() {
      const n = list().length, less = n - Core.freeTanks().length; if (less > Core.CUPS - Core.cups().length) return toast(`빈 어항이 ${less - Core.CUPS + Core.cups().length}개 더 있어야 해요`, 3200);
      if (n > 1 && !await ask('어항을 비울까요?', less > 0 ? `모두 따로 살아요. 어항이 모자라는 ${less}마리는 잠시 빼 둬요.` : '모두 빈 어항으로 가서 따로 살아요.', '비우기') || !Core.bigEmpty()) return; if (less > 0) toast(CUPPED, 3200); Sound.plop(); again();
    }
    const again = () => { p.close(); open(after); };                // 사는 아이가 바뀌면 크기도 달라지므로 새로 연다
    function alone() { const L = S().fish.filter(f => f.sex === 'm' && f !== solo() && !Couple.of(f)); L.length ? World.pickFish('누가 넓게 살까요', L, f => { if (Core.move(f, T())) return; Sound.plop(); again(); }) : toast('다른 수컷이 없어요'); }
    function pick() {                                             // 한꺼번에 고른다
      const L = list(), room = MAX - L.length, need = Math.max(1, MIN - L.length), on = new Set(), F = S().fish.filter(f => f.sex === 'f' && !T().girls.includes(f.id)).sort((a, b) => !!Core.girlNo(a) - !!Core.girlNo(b));
      const q = sheet('누가 함께 살까요', [], { full: true, foot: [btn('', () => { const X = [...on]; if (!Core.girlsIn(X)) return; Sound.plop(); q.close(); P.push(...X.map(f => mate(f, W, H))); draw(); toast('서로 알아 가려면 이틀쯤 걸려요'); }, 'wide')] });
      const cards = F.map(f => { const no = Core.girlNo(f), k = fishCard(f, { sub: Core.TEMPERS[f.temper], pressed: false, onclick: () => { if (no) return toast(WHY[no], 3200); if (on.has(f)) on.delete(f); else if (on.size < room) on.add(f); else return toast(`${MAX}마리까지 살 수 있어요`); k.setAttribute('aria-pressed', String(on.has(f))); foot(); } }); if (no) k.classList.add('notyet'); return k; });
      const foot = () => { const b = q.el.querySelector('footer .btn'); b.disabled = on.size < need; b.replaceChildren(on.size < need ? `${need - on.size}마리 더 골라 주세요` : `${on.size}마리 함께 넣기`); };
      const fit = F.filter(f => !Core.girlNo(f)).length; q.fill(fit < need ? el('p', { class: 'note' }, `함께 살 수 있는 암컷이 ${need - fit}마리 더 있어야 해요`) : null, F.length ? Sift.grid(F, f => cards[F.indexOf(f)], { cls: 'two many', first: '함께 살 수 있는 순' }) : null); foot();
    }
    scene(); draw();
  }
  function offer(after) {
    const p = sheet('큰 어항', [el('p', { class: 'row' }, pict('family'), el('b', {}, `암컷 ${MIN}~${MAX}마리가 함께`)), el('p', { class: 'row' }, pict('star'), el('b', {}, '또는 수컷 한 마리가 넓게')), Easy.more('느긋한 아이, 호기심 많은 아이, 먹보는 금세 어울려요. 새침한 아이는 숨을 곳이 필요하고, 용감한 아이는 혼자가 편해요.')],
      { foot: [btn('나중에', () => p.close(), 'sub'), btn(`들이기 · ${COST}코인`, () => { if (!Core.buyGirls()) return toast(lackCoin(COST)); Sound.coin(); p.close(); open(after); }, Core.S.coin < COST ? 'sub' : '')] });
  }
  // 어항 방에 놓이는 큰 어항. 사는 아이가 모두 이름과 함께 보인다. w, h는 어항의 크기
  function tile(w, h, tap) {
    const t = T(), L = list(), k = Core.girlMood(), m = L.length ? MOOD[k] : null, one = Core.bigSolo(), rows = L.length > 3 ? 2 : 1, cols = Math.ceil(L.length / rows), fw = one ? Math.min(w * .56, h * 1.12) : Math.min(w / Math.max(cols, 3) * .98, (h - 24) / rows * 1.02), fh = fw * .76, box = Tanks.tile({ n: 0, items: t.items, floor: t.floor, water: t.water, light: t.light, wide: 1 }, w, h);
    const front = box.querySelector('.fore'); L.forEach((f, i) => { const r = i / cols | 0, c = i % cols, n = r ? L.length - cols : cols, s = View.snap(f, Math.round(fw), Math.round(fh), { flare: one ? .4 : .15 }), im = el('canvas', { width: s.width, height: s.height }); im.getContext('2d').drawImage(s, 0, 0); if ((i * 7 + 1) % 3 === 0) im.style.transform = 'scaleX(-1)';
      box.insertBefore(el('span', { class: 'mover', style: `width:${fw / w * 100}%;left:${((c + .5) / n * 100 - fw / w * 50).toFixed(1)}%;top:${((22 + (h - 26) * (r + .5) / rows - (fh + 11) / 2 + (i % 2 ? 2 : -2)) / h * 100).toFixed(1)}%;animation-duration:${5 + i * 1.7 % 3}s;animation-delay:-${i * 1.3 % 5}s` }, im, el('span', { class: 'plate' }, sexMark(f), nameOfFish(f))), null); });
    return el('button', { class: 'cell big', type: 'button', 'aria-label': L.length ? `큰 어항. ${m[1]}. ${L.map(nameOfFish).join(', ')}` : '빈 큰 어항', onclick: tap }, box, el('span', { class: 'spot' }, called(), L.length && !one ? ` ${L.length}/${MAX}` : null), m && ['few', 'hide', 'meet'].includes(k) ? el('span', { class: 'spot r' }, pict(m[0]), { few: '아직 어색해요', hide: '숨을 곳이 필요해요', meet: '알아 가는 중' }[k]) : null, L.length ? null : el('span', { class: 'plate' }, '누가 살까요?'));
  }

  // ---------- 집 어항에서 뒤로 지나가는 친구들 ----------
  // 여럿이 사는 어항에는 주인공이 따로 없다. 누른 아이만 고른 아이(chosen)가 되고, 고르지 않았으면 할 일을 누를 때 묻는다
  let layer = null, tags = null, chosen = '', crew = null;
  const called = () => list().length && !Core.bigSolo() ? '암컷 어항' : '큰 어항';
  const near = () => { const W = stage.w, H = stage.h, k = W / 384; return Math.max(.36, Math.min(.5, .5 * Math.sqrt(.45 * W * H * .56 / (Math.max(2, list().length) * 20600 * k * k)))); };   // 마릿수와 어항 크기에 맞춰 덜 겹치게 물러서 본다
  const together = f => { const L = list(); return L.length > 1 && L.includes(f); }, zoom = f => together(f) ? near() : Core.bigSolo() === f ? .56 : Couple.of(f) ? Couple.zoom('tank') : .72;   // 여럿이 사는 어항은 조금 멀리서 본다
  // 돌보는 아이는 stage가, 친구들은 여기서 그린다. 같은 자(stage.scaleOf)로 재야 한 마리만 커 보이지 않는다
  function measure(p, W) {
    const e = View.extent(p.f, 3), wide = e.r - e.l, s = W * near() / Math.max(560, Math.min(760, wide)), big = View.bigOf(p.f), m = 14; p.zoom = { l: e.l - m, r: e.r + m, up: e.up + m, dn: e.dn + m };
    p.w = (wide + m * 2) * s * big; p.h = (e.up + e.dn + m * 2) * s * big; p.low = p.h / 2 - m * s; p.mid = (e.dn - e.up) / 2 * s * big; return p;
  }
  // 물에서 다른 아이를 누르면 그 아이가 고른 아이가 된다. 헤엄치던 자리는 그대로
  function pick(x, y) {
    if (!layer || !crew) return false; const m = stage.me, far = q => Math.hypot((q.x - x) / (q.w * .5), (q.y - y) / (q.h * .5)), q = crew.P.slice().sort((a, b) => far(a) - far(b))[0]; if (!q || far(q) > 1 || Math.hypot(m.x - x, m.y - y) < Math.hypot(q.x - x, q.y - y)) return false;
    crew.me = { f: stage.f, x: m.x, y: m.y, dir: m.face }; Object.assign(m, { x: q.x, y: q.y - q.mid, vx: 0, vy: 0, face: q.dir }); chosen = q.f.id; S().cur = S().fish.indexOf(q.f); Sound.pop(); Home.show(); return true;
  }
  // 물속의 이름표를 누르면 그 아이의 정보가 열린다
  function label(x, y) {
    if (!layer || !crew || Decorate.editing) return false; x -= stage.cam[0]; y -= stage.cam[1]; const off = ([a, b, n]) => Math.hypot(Math.max(a - x, 0, x - a - n), Math.max(b - y, 0, y - b - 18)), q = [...crew.P, crew.mine].filter(p => p && p.tag).sort((a, b) => off(a.tag) - off(b.tag))[0];
    if (!q || off(q.tag) > 9) return false; Sound.tap(); meet(q.f); Home.ui(); Home.detail(q.f); return true;
  }
  const choose = f => { chosen = f && together(f) ? f.id : ''; }, open1 = f => together(f) && chosen !== f.id;   // open1: 아직 아무도 고르지 않았다
  function meet(f) { choose(f); if (Home.cur() === f) return; S().cur = S().fish.indexOf(f); Home.show(); }
  const one = (title, fn) => { const f = Home.cur(); if (!open1(f)) return fn(f); World.pickFish(title, list(), x => { meet(x); fn(x); }, x => Core.TEMPERS[x.temper]); };
  const some = f => open1(f) ? [f, ...list().filter(x => x !== f)] : [f];
  function friends(f) {
    const L = list(); if (layer) { layer.remove(); tags.remove(); layer = null; } if (!together(f)) { crew = null; chosen = ''; return; }
    const c = layer = el('canvas', { class: 'fx girls', 'aria-hidden': 'true' }); stage.box.insertBefore(c, stage.mateC); const n = tags = el('canvas', { class: 'fx girls', 'aria-hidden': 'true' }); stage.box.append(n); const W = stage.w, H = stage.h, d = View.style === 'px' ? 1 : Math.min(1.5, devicePixelRatio || 1), was = crew, look = x => [x.id, View.style, S().day, x.ill ? x.ill.id + x.ill.phase : '', Core.dull(x)].join(), P = L.filter(x => x !== f).map(x => {
      const p = measure(mate(x, W, H), W), o = was && (was.P.find(o => o.f === x) || was.me && was.me.f === x && was.me); p.look = look(x); if (!o) return p; p.kept = 1; p.x = o.x * W / was.W; p.y = o.y * H / was.H + (o === was.me ? p.mid : 0); p.dir = o.dir; if (o.look === p.look && Math.abs(o.w - p.w) < 1) { p.side = o.side; p.front = o.front; } return p; }), w = P.reduce((a, p) => a + p.w, 0) / P.length, h = w * .76; c.width = n.width = W * d; c.height = n.height = H * d; const gn = n.getContext('2d'); gn.scale(d, d);
    const g = c.getContext('2d'); g.scale(d, d); g.imageSmoothingEnabled = View.style !== 'px'; let odd = 0, sum = 0, late = 0; crew = { P, W, H }; const lo = Math.min(H * .4, 112 + h * .42), hi = H * .8, mine = { f, side: 1 }; crew.mine = mine; spread(P, W, w, h, lo, hi, stage.me);
    Games.run(c, dt => { if (layer !== c || window.place !== 'tank' || stage.f !== f) { c.remove(); n.remove(); if (layer === c) layer = null; return; } if (stage.w !== W || stage.h !== H) { if ((late += dt) > .3 && !stage.on.drop) { stage.zoom = zoom(f); friends(f); } return; } sum += dt; if ((odd ^= 1) || stage.paused) return; const hush = Decorate.editing || Home.mode === 'mirror'; ready(P, w, h); if (!stage.calm) swim(P, sum, W, H, w, true, stage.me, h, lo, hi); sum = 0; g.clearRect(0, 0, W, H); gn.clearRect(0, 0, W, H); if (!hush) { P.forEach(q => put(g, q, w, h)); const m = stage.me; Object.assign(mine, { x: m.x - stage.cam[0], y: m.y - stage.cam[1], low: View.extent(f, 3).dn * stage.scaleOf() * View.bigOf(f), on: chosen === f.id }); names(gn, stage.hideMe || m.strike ? P : [...P, mine], w, h, W, H); } });
  }
  return { open, tile, friends, list, zoom, WHY, called, together, pick, label, choose, meet, one, some };
})();

// 야생 베타 한 쌍: 같은 야생 종의 암수가 교배해 짝이 되면 한 어항에서 함께 산다. 쇼베타와 집 잃은 베타는 한 어항에 한 마리 그대로다
// 규칙과 저장은 core.js의 "야생 한 쌍"에 있다. 저장: 베타의 mate(짝의 id. 서로 가리켜야 짝이다), 어항의 mate(함께 사는 둘째 아이)
// 물속의 짝은 stage.other로 살아 있게 그린다. 여기서는 짝이 어떻게 헤엄칠지만 정한다
const Couple = (() => {
  const S = () => Core.S, of = f => f ? Core.withMate(f) : null, both = f => { const m = of(f); return m ? f.sex === 'm' ? [f, m] : [m, f] : [f]; };
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), kin = f => Genes.kinName(Genes.species(f));
  const ZOOM = { tank: .52, room: .46 }, zoom = where => ZOOM[where];

  // ---------- 물속 ----------
  // 짝이 하는 일. side 나란히, tail 뒤따르기, face 마주 보기, ring 빙글 돌기, roam 따로 노닐기, look 나를 보기. 값은 고르는 비율
  const MIX = { calm: { side: 4, tail: 1, face: 1.5, ring: 1, roam: 1, look: .6 }, curious: { side: 2, tail: 1, face: 1.5, ring: 2, roam: 2.5, look: 1.2 }, shy: { side: 3.5, tail: 3, face: 1, ring: .7, roam: .6, look: .3 }, brave: { side: 2, tail: .7, face: 2.2, ring: 1.6, roam: 2, look: 1 }, glut: { side: 2.5, tail: 2.5, face: 1.2, ring: 1, roam: 1.5, look: .8 } };
  const TIME = { side: [5, 9], tail: [3, 6], face: [2.6, 4], ring: [4.5, 6.5], roam: [4, 7], look: [1.8, 2.8] };
  let kept = null;                                                 // 창을 닫거나 먹이를 준 뒤에도 헤엄치던 자리에서 잇는다
  function live(f) {
    if (!['tank', 'room'].includes(window.place)) return;
    const m = of(f), old = stage.other; if (!m) { if (old && old.couple) stage.other = null; kept = null; return; } if (old && !old.couple) return;
    if (old && old.f === m) return; const same = kept && kept.f === m; stage.other = same ? kept : kept = { couple: 1, f: m, x: 0, y: 0, vx: 0, vy: 0, face: stage.me.face, near: 1, flare: 0, full: 0, ph: Math.random() * 9, W: stage.W, H: stage.H, k: 'side', until: 0, up: 1, side: 1, turned: -9 }; if (!same) beside();
  }
  // 짝을 지금 돌보는 아이 곁에 둔다
  function beside() { const o = stage.other, m = stage.me; if (!o || !o.couple) return; const b = room(o); o.up = m.y > stage.H * .48 ? -1 : 1; o.x = clamp(m.x - m.face * 24, b.l, b.r); o.y = clamp(m.y + o.up * b.h * .85, b.t, b.b); o.vx = o.vy = 0; o.k = 'side'; o.until = stage.t + 3; }
  // 몸의 크기와 갈 수 있는 곳
  function room(o) {
    const s = stage.scaleOf(), e = View.extent(o.f, 3), big = View.bigOf(o.f), w = (e.r - e.l) * s * big, h = (e.up + e.dn) * s * big, half = Math.min(stage.W * .46, w * .5 + 4), top = stage.glass ? Math.max(stage.H * .185, stage.ebb ? stage.ebb + 46 * (stage.u || stage.w) / 390 : Math.min(stage.H * .4, (stage.y0 ? stage.H * .15 : 112) + e.up * s * .75)) : stage.H * .2;
    return { w, h: Math.min(h, stage.H * .3), l: half, r: stage.W - half, t: top, b: Math.max(top + 10, (stage.floor || stage.H * (stage.glass ? .8 : .64)) - e.dn * s * .4) };
  }
  function choose(o) {
    const M = { ...(MIX[o.f.temper] || MIX.calm) }; if (S().slot === 3) M.ring = M.roam = M.look = 0; delete M[o.k === 'side' ? '' : o.k]; let r = Math.random() * Object.values(M).reduce((a, b) => a + b, 0), k = 'side'; for (const x in M) if ((r -= M[x]) < 0) { k = x; break; }
    set(o, k);
  }
  function set(o, k) { const b = room(o); o.k = k; o.until = stage.t + rnd(...TIME[k]); o.a0 = Math.atan2(o.y - stage.me.y, o.x - stage.me.x); o.t0 = stage.t; o.spin = Math.random() < .5 ? -1 : 1; o.side = o.x < stage.me.x ? -1 : 1; o.up = o.y < stage.me.y ? -1 : 1; o.gx = rnd(b.l, b.r); o.gy = rnd(b.t, b.b); o.hug = 0; o.love = 0; }
  function tick(dt) {
    const o = stage.other, m = stage.me; if (!['tank', 'room'].includes(window.place)) { stage.other = null; return; } if (of(stage.f) !== o.f) return;
    if (o.W !== stage.W || o.H !== stage.H) { if (o.W) { o.x *= stage.W / o.W; o.y *= stage.H / o.H; } o.W = stage.W; o.H = stage.H; }   // 어항에서 방으로 가면 물의 크기가 바뀐다
    const b = room(o), t = stage.t, k = (stage.u || stage.w) / 390, hide = Decorate.editing && window.place === 'tank'; o.a = clamp((o.a == null ? 1 : o.a) + (hide ? -dt * 5 : dt * 4), 0, 1); if (stage.calm) return;
    const food = stage.hungry && !o.until0 && stage.foods.length ? stage.foods.filter(f => f.kind !== 'worm' && !(m.dash && m.dash.food === f)).sort((x, y) => Math.hypot(x.x - o.x, x.y - o.y) - Math.hypot(y.x - o.x, y.y - o.y))[0] : null;
    if (t > o.until || stage.goal && !['side', 'tail'].includes(o.k)) stage.goal ? set(o, 'side') : choose(o);
    let gx, gy, face = 0, v = 78 * k, front = false; const dx = b.w * .5, lip = b.w * .4;
    if (food) { const d = Math.abs(food.x - o.x) > 14 * k ? Math.sign(food.x - o.x) : o.face; face = d; gx = food.x - d * lip; gy = food.y; v = 250 * k; if (Math.hypot(o.x + o.face * lip - food.x, o.y - food.y) < 17 * k) return eat(o, food); }
    else if (o.k === 'side') { const low = b.b - b.t < b.h * .9; gx = m.x - m.face * b.w * (low ? .72 : .16); gy = m.y + o.up * (low ? b.h * .3 : b.h * .8 + 18 * k);   /* 방의 작은 어항처럼 얕으면 앞뒤로 */ face = m.face; v = 110 * k; }
    else if (o.k === 'tail') { gx = m.x - m.face * b.w * .95; gy = m.y + o.up * b.h * .3; face = m.face; v = 105 * k; }
    else if (o.k === 'face') {                                      // 마주 보기: 앞으로 가서 코끝을 맞대고 하트 하나
      const d = m.x + m.face * b.w * 1.02, ok = d > b.l - 4 && d < b.r + 4; if (!ok) return set(o, 'side'); gx = d; gy = m.y + 4 * k * Math.sin(t * 1.6); face = Math.sign(m.x - o.x) || 1; v = 125 * k;
      if (!o.love && ok && Math.hypot(gx - o.x, gy - o.y) < 20 * k) { o.love = 1; if (window.place === 'tank' && !sheets.length && !Home.mode) heart((m.x + o.x) / 2, Math.min(m.y, o.y) - 30 * k); }
    }
    else if (o.k === 'ring') { const a = o.a0 + o.spin * (t - o.t0) * 1.25; gx = m.x + Math.cos(a) * b.w * .8; gy = m.y + Math.sin(a) * b.h * .95; v = 140 * k; }
    else if (o.k === 'look') { gx = o.x; gy = o.y + 5 * k * Math.sin(t * 2); front = true; }
    else { gx = o.gx; gy = o.gy; if (Math.hypot(gx - o.x, gy - o.y) < 16 * k) { o.gx = rnd(b.l, b.r); o.gy = rnd(b.t, b.b); } }
    if (o.k !== 'ring' && !food) gy = clamp(gy, b.t, b.b), Math.abs(gy - m.y) < b.h * .45 && o.k === 'side' && b.b - b.t >= b.h * .9 && (o.up = -o.up);   // 벽에 막혀 겹치게 되면 반대쪽으로
    gx = clamp(gx, food ? 10 : b.l, food ? stage.W - 10 : b.r); gy = clamp(gy, food ? 10 : b.t, food ? stage.H : b.b);
    const ex = gx - o.x, ey = gy - o.y, L = Math.hypot(ex, ey) || 1, go = Math.min(1, L / (46 * k)) * v, q = 1 - Math.exp(-dt * (food ? 5 : 2.4)); o.vx += (ex / L * go - o.vx) * q; o.vy += (ey / L * go * .8 - o.vy) * q;
    if (!food) { const ax = (o.x - m.x) / (b.w * .95), ay = (o.y - m.y || .5) / (b.h * .72), d = Math.hypot(ax, ay) || 1; if (d < 1) { const u = (1 - d) / d * 260 * k * dt; o.vx += ax * u * .5; o.vy += ay * u; } }   // 몸이 포개지지 않게 비켜 준다
    o.x += o.vx * dt; o.y = clamp(o.y + o.vy * dt, food ? 10 : Math.min(o.y, b.t), food ? stage.H : Math.max(o.y, b.b));
    const want = L > 26 * k && Math.abs(o.vx) > 16 * k ? Math.sign(o.vx) : face; if (want && want !== o.face && t - o.turned > (food ? .3 : .9)) { o.face = want; o.turned = t; }
    o.front = front; const proud = o.k === 'face' && L < 30 * k ? o.f.sex === 'm' ? .55 : .25 : 0; o.fan = (o.fan || 0) + (proud - (o.fan || 0)) * (1 - Math.exp(-dt * 3));
  }
  // 먹이 주기: 짝도 떨어진 먹이를 받아먹는다
  function eat(o, f) { if (f.gone) return; f.gone = 1; stage.foods = stage.foods.filter(x => x !== f); o.vx *= .4; o.vy *= .4; o.full = Math.min(1, (o.full || 0) + .16); stage.splash(f.x, f.y, 6); Sound.bite(1); if (stage.on.eat) stage.on.eat(f, 0); }
  function heart(x, y) { const h = el('i', { class: 'heartup', style: `left:${clamp(x - stage.cam[0], 24, stage.w - 24)}px;top:${y - stage.cam[1] + (stage.y0 || 0)}px` }, icon('heart')); $('#toasts').parentNode.append(h); setTimeout(() => h.remove(), 1700); }
  // 물에서 짝을 누르면 그 아이를 돌본다. 헤엄치던 자리와 몸의 방향은 그대로 이어진다
  function pick(x, y) {
    const o = stage.other, m = stage.me; if (!o || !o.couple || Decorate.editing) return false; const b = room(o), far = q => Math.hypot((q.x - x) / (b.w * .55), (q.y - y) / (b.h * .6)); if (far(o) > 1 || far(m) < far(o)) return false;
    swap(o.f); Sound.love(); if (stage.on.touch) stage.on.touch(); return true;
  }
  const KEEP = ['x', 'y', 'vx', 'vy', 'face', 'ph', 'beat'];
  function swap(f) {
    const o = stage.other, m = stage.me, A = {}, B = {}, a = stage.fish.r, b = stage.mate && stage.mate.r; for (const k of KEEP) { A[k] = m[k]; B[k] = o[k]; } if (a && b) { [a.turn, b.turn] = [b.turn, a.turn]; [a.curl, b.curl] = [b.curl, a.curl]; }
    S().cur = S().fish.indexOf(f); kept = null; stage.other = null; Home.show(); Object.assign(stage.me, B); if (stage.other) { Object.assign(stage.other, A); set(stage.other, 'side'); }
  }

  // ---------- 화면 ----------
  const names = f => both(f).map(nameOfFish).join(', ');
  const plates = f => both(f).map(x => el('span', { class: 'cpl' }, sexMark(x), snug(el('span', { class: 'cutname' }, nameOfFish(x)))));
  const chip = f => el('button', { class: 'chip', type: 'button', 'aria-label': `${kin(f)} 한 쌍. ${names(f)}. 둘 다 보기`, onclick: () => { Sound.tap(); open(f); } }, icon('heart'), el('b', {}, `${kin(f)} 한 쌍`));
  const duet = (f, m, w = 330, h = 190) => Tanks.tile({ n: 1, f, with: m, items: (Core.tankFor(f) || {}).items || [], floor: (Core.tankFor(f) || {}).floor, water: (Core.tankFor(f) || {}).water }, w, h);
  function open(f) {
    const p = sheet('한 쌍', [], { ic: 'breed', foot: [btn('따로 살기', () => part(f, () => p.close()), 'sub'), btn('좋아요', () => p.close())] });
    const card = x => el('button', { type: 'button', class: 'fishcard', 'aria-label': `${nameOfFish(x)} 자세히 보기`, onclick: () => { Sound.tap(); p.close(); if (stage.other && stage.other.couple && stage.f !== x) swap(x); Home.detail(x); } }, el('div', { class: 'tank' }, View.picture(x, 160, 118)), el('b', { class: 'row', style: 'justify-content:center;gap:4px' }, sexMark(x), nameOfFish(x)), el('span', { class: 'muted' }, Core.TEMPERS[x.temper] || ''), Easy.love(x));
    p.fill(el('p', { class: 'center' }, `야생 ${kin(f)}. 함께 살아서 날마다 조금씩 더 친해져요`), el('div', { class: 'two' }, both(f).map(card)), more());
  }
  const more = () => Easy.more('실제로 마크로스토마는 한 쌍으로 키우기를 권해요. 아무 암수나 한 어항에 넣으면 싸울 수 있지만, 짝이 된 뒤에는 대체로 순하대요.', '다른 야생 종도 짝끼리 함께 사는 것과, 교배하면 짝이 되는 것은 게임 규칙이에요.');
  function part(f, then) {
    const m = of(f), x = f.sex === 'f' ? f : m, r = Core.split(x); if (!r) return toast('옮겨 갈 빈 어항이 없어요'); Sound.plop(); then && then(); toast(r === 'cup' ? '빈 어항이 없어서 잠시 빼 뒀어요. 자기 전에 넣어 주세요' : `${josa(nameOfFish(x), '이', '가')} 옆 어항으로 옮겼어요. 다시 함께 살 수 있어요`, 3400); again();
  }
  function join(f, then) { if (!Core.moveIn(f)) return toast('빈 어항이 하나 있어야 해요'); Sound.love(); Truth.after('couple'); then && then(); toast('이제 한 어항에서 함께 살아요', 2600); again(); }
  const again = () => { if (window.place === 'tank') { if (!Home.mode) Home.show(); } else if (window.place === 'room') World.room(); else Home.ui(); };
  // 막 짝이 됐을 때, 또는 따로 사는 짝이 있을 때 한 번 권한다. 싫다고 하면 다시 묻지 않고 베타 정보에서만 고를 수 있다
  function offer(f, then) {
    const m = Core.mateOf(f); if (!m || of(f)) return then && then(); const [a, b] = f.sex === 'm' ? [f, m] : [m, f]; let yes = false;
    const p = sheet('짝이 됐어요', [el('div', { class: 'coupletile' }, duet(a, b)), el('p', { class: 'row couplenames' }, sexMark(a), el('b', {}, nameOfFish(a)), icon('heart'), sexMark(b), el('b', {}, nameOfFish(b))), el('p', { class: 'center' }, '야생 베타는 짝이 되면 한 어항에서 함께 살 수 있어요. 어항도 하나 비어요'), more()],
      { ic: 'breed', foot: [btn('따로 살기', () => p.close(), 'sub'), btn('함께 살기', () => { yes = true; p.close(); })], onclose: () => { if (yes) join(a); else { a.alone = b.alone = 1; Core.save(); } then && then(); } });
  }
  // 오늘 줄: 짝인데 따로 사는 아이들. 한 번 답하면 사라진다
  const todo = () => { const f = S().fish.find(f => f.sex === 'm' && !f.alone && Core.mateOf(f) && !of(f)); return f ? { name: '함께 살 수 있는 짝', fn: () => offer(f) } : null; };
  // 베타 정보의 한 줄
  function card(f, done) {
    if (!S().fish.includes(f) || !Genes.species(f) || f.family) return null; const m = Core.mateOf(f), w = of(f), x = w || m;
    if (!x) return el('div', { class: 'note row coupleline' }, pict('breed'), el('span', { class: 'grow' }, `같은 ${kin(f)}와 교배하면 짝이 돼요`.replace(`${kin(f)}와`, josa(kin(f), '과', '와'))));
    return el('div', { class: 'note row coupleline' }, el('div', { class: 'tank' }, View.picture(x, 72, 54)), el('span', { class: 'grow' }, el('small', {}, w ? '함께 사는 짝' : '짝'), el('b', {}, sexMark(x), nameOfFish(x))), w ? btn('따로 살기', () => part(f, done), 'sub') : btn('함께 살기', () => join(f, done), 'sub'));
  }
  const tag = f => { const m = S().fish.includes(f) && Core.mateOf(f); return m ? el('span', { class: 'tier coupletag' }, icon('heart'), nameOfFish(m)) : null; };
  return { of, both, zoom, live, beside, tick, pick, swap, names, plates, chip, open, offer, todo, card, tag, set: k => stage.other && stage.other.couple && set(stage.other, k) };
})();
