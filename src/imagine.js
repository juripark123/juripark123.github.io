// 베타 상상해보기: 형질을 마음대로 골라 만든 베타가 헤엄치는 어항. 만드는 창은 craft.js
// 재미로 해 보는 곳이다. 목표도 보상도 없고, 시간도 가지 않고, 도감이나 키우는 베타와 섞이지 않는다
// 저장: S.imagine = [{ id, name, fish }]. 처음 담을 때 생긴다. 헤엄은 환상의 정원(mythgarden.js)의 것을 함께 쓴다
const Imagine = (() => {
  const S = () => Core.S, list = () => S().imagine || [], R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + R() * (b - a), ROOM = 12, MOST = 6, NAME = '베타 상상해보기';
  const body = o => Craft.wake(o.fish, 'imagine' + o.id);
  let alive = null, draft = null;                                  // draft: 담지 않고 닫은 베타. 다음에 이어서 만든다(껐다 켜면 사라진다)
  // 만들기와 고치기. o가 있으면 그 베타를 고친다
  function make(o, then) {
    Craft.open({ one: { from: o ? body(o) : draft, save: q => {
      const L = S().imagine ||= []; if (o) Object.assign(o, q); else { if (L.length >= ROOM) { toast(`${ROOM}마리까지 담을 수 있어요. 하나를 빼면 더 담을 수 있어요`); return false; } o = { id: 'm' + Date.now().toString(36), ...q }; L.push(o); draft = null; }
      Core.save(); Sound.plop(); then(o); return true; } }, done: f => { if (f && !o) draft = f; } });
  }
  function info(o, then) {
    const f = body(o), card = Genes.near(f).card, me = Craft.show(() => sheets.at(-1) === p), p = sheet(o.name, [me.box, el('div', { class: 'row imwhat' }, tier(f), card ? el('span', {}, card.name + ' 카드') : null)], { foot: [
      btn('빼기', async () => { if (!await ask('이 베타를 뺄까요?', o.name, '빼기')) return; S().imagine = list().filter(x => x !== o); Core.save(); p.close(); then(); }, 'sub'), btn('고치기', () => { p.close(); make(o, then); })], onclose: me.stop }); me.set(f); return p;
  }
  function open() {
    const c = el('canvas', { class: 'dreamsea', role: 'img' }), say = el('div', { class: 'dreamsay', 'aria-live': 'polite' }), none = el('div', { class: 'imnone' }, el('b', {}, '어떤 베타를 상상하나요?'), el('span', {}, '만들면 이 어항에서 헤엄쳐요')), pick = el('div', { class: 'dreampick' });
    const shot = el('button', { type: 'button', class: 'dreamgoal', onclick: () => { const o = document.createElement('canvas'), k = Math.min(1, 720 / c.width); o.width = c.width * k; o.height = c.height * k; const x = o.getContext('2d'); x.imageSmoothingEnabled = !px; x.drawImage(c, 0, 0, o.width, o.height); Book.keep(o, '상상한 베타'); } }, icon('camera'), el('b', {}, '사진')), box = el('div', { class: 'dreambox' }, c, shot, none, say);
    const p = sheet(NAME, [box, pick], { full: true, foot: [btn('베타 만들기', () => make(null, again), 'wide')], onclose: () => { alive = null; P.forEach(free); if (!sheets.length) Home.ui(); } }); p.el.classList.add('dream', 'imagine'); const life = alive = {}, Z = MythGarden.school, px = View.style === 'px', g = c.getContext('2d');
    let W = 0, H = 0, d = 1, P = [], bg = null, stale = 1, told = 0, turn = 18;
    const len = () => clamp(Math.min(W * .4, H * (W > H ? .34 : .28)), 84, 230), live = () => P.filter(q => !q.out), free = q => q.swim.concat(q.spin).forEach(i => { i.width = 0; });
    const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h || w === W && h === H) return; const k = W ? [w / W, h / H] : [1, 1]; W = w; H = h; d = px ? 1 : Math.min(2, devicePixelRatio || 1); c.width = Math.round(W * d); c.height = Math.round(H * d); for (const q of P) { q.x *= k[0]; q.y *= k[1]; q.gx = q.x; q.gy = q.y; Z.measure(q, len()); } stale = 1; };
    function add(o, from) { const L = len(), f = body(o), q = Z.shoal({ id: f.id, f, x: from ? (R() < .5 ? -L * .4 : W + L * .4) : rnd(L * .6, W - L * .6), y: rnd(H * .22, H * .55), face: R() < .5 ? 1 : -1 }); q.o = o; q.was = JSON.stringify(o.fish); if (from) q.face = q.want = q.x < 0 ? 1 : -1; Z.measure(q, L); q.gx = clamp(q.x, L * .7, W - L * .7); q.wait = from ? 1.5 : 0; P.push(q); return q; }
    // now: 꼭 보일 아이. 방금 만들거나 고친 아이가 헤엄쳐 들어온다
    function sync(now) {
      const L = list(); live().filter(q => !L.includes(q.o) || q.was !== JSON.stringify(q.o.fish)).forEach(q => { q.out = 1; }); if (now && !live().some(q => q.o === now)) { while (live().length >= MOST) live()[0].out = 1; add(now, 1); }
      for (const o of L.filter(o => !live().some(q => q.o === o)).sort(() => R() - .5)) { if (live().length >= MOST) break; add(o, W && P.length); }
    }
    const again = o => { if (alive !== life) return; sync(o); tray(); if (o) { say.textContent = `${josa(o.name, '이', '가')} 들어왔어요`; told = 3; } };
    c.addEventListener('pointerdown', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height, q = live().map(q => [Math.hypot((q.x - x) / (q.L * .5), (q.y - y) / (q.L * .4)), q]).sort((a, b) => a[0] - b[0])[0];
      if (q && q[0] < 1) { const o = q[1]; o.look = 3.4; o.gx = o.x; o.gy = o.y; Sound.love(); say.replaceChildren(el('button', { type: 'button', 'aria-label': o.o.name + ' 보기', onclick: () => { Sound.tap(); say.replaceChildren(); info(o.o, again); } }, el('span', {}, o.o.name), icon('right'))); told = 5; return; }
      Sound.drip && Sound.drip(); live().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 3).forEach((o, i) => { o.look = 0; o.gx = clamp(x + [0, -1, 1][i] * o.L * .8, o.L * .5, W - o.L * .5); o.gy = clamp(y + [0, .4, -.4][i] * o.L * .7, H * .17, H * .62); o.wait = 2.6; });
    });
    function tray() {
      const L = list(), X = pick.scrollLeft; pick.hidden = shot.hidden = !L.length; none.hidden = !!L.length; c.setAttribute('aria-label', `상상한 베타 ${L.length}마리가 헤엄쳐요`);
      pick.replaceChildren(...L.map(o => el('button', { type: 'button', class: 'dreamone', 'aria-label': o.name + ' 보기', onclick: () => { Sound.tap(); if (!live().some(q => q.o === o)) sync(o); info(o, again); } }, View.picture(body(o), 88, 66, { later: 1 })))); pick.scrollLeft = X;
    }
    size(); sync(); tray();
    Games.run(c, dt => {
      if (alive !== life) return; size(); if (!W) return; if (sheets.at(-1) !== p && !stale) return; if (px !== (View.style === 'px')) return p.close();
      const T0 = performance.now(); while (Z.bake(P) && performance.now() - T0 < 7); if (stale) { stale = 0; bg = bg || document.createElement('canvas'); bg.width = c.width; bg.height = c.height; View.water('tank')(bg.getContext('2d'), c.width, c.height); }
      live().forEach(q => Z.swim(q, live(), dt, W, H, 0)); P.filter(q => q.out).forEach(q => Z.swim(q, [], dt, W, H, 0)); P = P.filter(q => !q.out || q.a > 0 || (free(q), false));
      if (list().length > MOST && (turn -= dt) < 0) { turn = 18; const o = live().find(q => !(q.look > 0)); if (o) { const L = list().filter(x => !live().some(q => q.o === x)); o.out = 1; add(L[R() * L.length | 0], 1); } }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = !px; g.drawImage(bg, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); [...P].sort((a, b) => a.near - b.near || a.L - b.L).forEach(q => Z.put(g, q, px));
      if (told > 0 && (told -= dt) <= 0) say.textContent = '';
    });
    return p;
  }
  let face = null; const row = tile => { if (!face) { face = Craft.start(); face.id = 'imagine'; } return tile(el('span', { class: 'pondpic', style: 'width:44px;height:44px', 'aria-hidden': 'true' }, View.snap(face, 96, 72, { flare: .5, gill: 0 })), '베타 상상', () => open(), { full: NAME + '. 꼬리, 색, 무늬를 골라 상상한 베타를 만들어요' }); };
  return { open, make, row, list };
})();
