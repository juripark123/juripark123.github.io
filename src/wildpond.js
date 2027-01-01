// 야생 물터: 나루터 옆, 야생 베타들이 사는 물. 종마다 암수 한 쌍씩 살고 집 어항을 차지하지 않는다. 뱃사공과 친하지 않아도 야생 베타를 한 번 만나면 누구에게나 열린다
// 베타는 core.js의 S.wildpond.home에 있다(toPond, fromPond). 모험에서 만난 아이를 바로 보낼 수 있고, 언제든 집으로 데려오거나 다시 보낸다. 하루의 시간은 쓰지 않는다
// 저장: S.wildpond = { day: 처음 온 날, home: { 종: { m: 수컷, f: 암컷 } } }. 헤엄은 환상의 정원(mythgarden.js)의 것을 함께 쓴다
const WildPond = (() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + R() * (b - a), MOST = 6, WHO = { m: '수컷', f: '암컷' };
  const kinds = () => Genes.KIN.map(x => x[0]).filter(k => Core.pondAt(k, 'm') || Core.pondAt(k, 'f')), pairs = () => kinds().filter(k => Core.pondAt(k, 'm') && Core.pondAt(k, 'f')).length, kin = f => Genes.species(f), all = () => Core.pondAll();
  const known = k => !!S().stamps['wild:' + k] || !!Core.pondAt(k, 'm') || !!Core.pondAt(k, 'f'), on = () => all().length > 0 || Genes.KIN.some(x => S().stamps['wild:' + x[0]]);
  const homely = () => S().fish.filter(f => !Core.pondNo(f));
  const sex = (k, s) => el('i', { class: 'pondsex ' + s + (Core.pondAt(k, s) ? '' : ' no'), 'aria-hidden': 'true' }, s === 'm' ? '♂' : '♀');
  const token = (n = 46) => el('span', { class: 'pondpic', style: `width:${n}px;height:${n}px`, 'aria-hidden': 'true' }, View.snap(BookArt.sample('wild:sp'), 96, 72, { flare: .5, gill: 0 }));

  // ---------- 배경 ----------
  const pics = {}, came = new Set(); function image(st = View.style) { if (pics[st]) return pics[st]; const i = pics[st] = new Image(); i.onload = () => { i.ok = 1; came.forEach(f => f()); }; i.onerror = () => setTimeout(() => { delete pics[st]; if (came.size) image(st); }, 6000); i.src = `art/flow/${st}-wildpond.webp`; return i; }
  function backdrop(g, W, H) {
    const im = image(), c = g.createLinearGradient(0, 0, 0, H); [['#e6ebc4', 0], ['#cfd3a0', .5], ['#a8a37a', 1]].forEach(([a, b]) => c.addColorStop(b, a)); g.fillStyle = c; g.fillRect(0, 0, W, H); if (!im.ok) return void Scenes.mist(g, 'wildpond', 0, 0, W, H, 0, W > H ? .8 : 1);
    const a = im.naturalWidth, b = im.naturalHeight, s = Math.max(W / a, H / b); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, (W - a * s) / 2, (H - b * s) * (W > H ? .8 : 1), a * s, b * s);
    const dim = { 2: 'rgba(226,128,70,.16)', 3: 'rgba(22,38,84,.4)' }[S().slot]; if (dim) { g.fillStyle = dim; g.fillRect(0, 0, W, H); }
  }

  // ---------- 화면 ----------
  let alive = null; const test = {};
  function open(after) {
    if (!on()) return toast('야생 베타를 만나면 갈 수 있어요'); const first = Core.pondOpen();
    const c = el('canvas', { class: 'dreamsea', role: 'img' }), goal = el('button', { type: 'button', class: 'dreamgoal', onclick: () => { Sound.page(); list(); } }), say = el('div', { class: 'dreamsay', 'aria-live': 'polite' }), pick = el('div', { class: 'dreampick' }), box = el('div', { class: 'dreambox pondbox' }, c, goal, say);
    const p = sheet('야생 물터', [box, pick], { full: true, onclose: () => { came.delete(repaint); alive = null; after ? after() : (Home.ui(), sheets.length && BookArt.watch(sheets.at(-1).box)); } }); p.el.classList.add('dream'); const life = alive = {}, Z = MythGarden.school;
    let W = 0, H = 0, d = 1, P = [], bg = null, stale = 1, told = 0, turn = 18; const g = c.getContext('2d'), rings = [], repaint = () => { stale = 1; }; came.add(repaint); image(); Sound.ambient && Sound.hold && Sound.hold('water', p.el);
    const len = f => clamp(Math.min(W * .34, H * (W > H ? .3 : .24)), 88, 210) * clamp(Math.sqrt((Genes.CM[kin(f)] || 7) / 7), .72, 1.2), live = () => P.filter(q => !q.out);
    const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h || w === W && h === H) return; const k = W ? [w / W, h / H] : [1, 1]; W = w; H = h; d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(W * d); c.height = Math.round(H * d); for (const q of P) { q.x *= k[0]; q.y *= k[1]; q.gx = q.x; q.gy = q.y; Z.measure(q, len(q.f)); } stale = 1; };
    function add(f, from) { const L = len(f), q = Z.shoal({ id: f.id, f, x: from ? (R() < .5 ? -L * .4 : W + L * .4) : rnd(L * .6, W - L * .6), y: rnd(H * .22, H * .55), face: R() < .5 ? 1 : -1 }); if (from) q.face = q.want = q.x < 0 ? 1 : -1; Z.measure(q, L); q.gx = clamp(q.x, L * .7, W - L * .7); q.wait = from ? 1.5 : 0; P.push(q); return q; }
    // 자리만큼만 나와 논다. 짝은 함께 나온다. now: 꼭 보일 아이
    function sync(now) {
      const L = all(), here = live().filter(q => L.includes(q.f)); live().filter(q => !L.includes(q.f)).forEach(q => { q.out = 1; }); if (now && !here.some(q => q.f === now)) { while (here.length >= MOST) here.shift().out = 1; add(now, 1); here.push({ f: now }); }
      const rest = L.filter(f => !here.some(q => q.f === f)).sort(() => R() - .5).sort((a, b) => here.some(q => kin(q.f) === kin(b)) - here.some(q => kin(q.f) === kin(a))); for (const f of rest) { if (live().length >= MOST) break; add(f, W && P.length); }
    }
    const tell = (t, f) => { say.replaceChildren(f ? el('button', { type: 'button', 'aria-label': `${nameOfFish(f)} 보기`, onclick: () => { Sound.tap(); say.replaceChildren(); kind(kin(f), again); } }, el('span', {}, t), icon('right')) : t); told = f ? 5 : 3; };
    const again = f => { if (alive !== life) return; sync(f); tray(); };
    c.addEventListener('pointerdown', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height, q = live().map(q => [Math.hypot((q.x - x) / (q.L * .5), (q.y - y) / (q.L * .4)), q]).sort((a, b) => a[0] - b[0])[0];
      if (q && q[0] < 1) { const o = q[1]; o.look = 3.4; o.gx = o.x; o.gy = o.y; Sound.love(); const k = Genes.kinName(kin(o.f)), n = nameOfFish(o.f); return tell(n === k ? k : `${n} · ${k}`, o.f); }
      Sound.drip && Sound.drip(); rings.push({ x, y, t: 0 }); live().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 3).forEach((o, i) => { o.look = 0; o.gx = clamp(x + [0, -1, 1][i] * o.L * .8, o.L * .5, W - o.L * .5); o.gy = clamp(y + [0, .4, -.4][i] * o.L * .7, H * .17, H * .62); o.wait = 2.6; });
    });
    function tray() {
      const L = kinds(), X = pick.scrollLeft, n = homely().length; say.dataset.none = '';
      pick.replaceChildren(...[n ? el('button', { type: 'button', class: 'dreamone pondsend', onclick: () => { Sound.tap(); send(() => again()); } }, pict('tank'), el('span', {}, '집에서 보내기')) : null, ...L.map(k => { const nm = Genes.kinName(k), f = Core.pondAt(k, 'm') || Core.pondAt(k, 'f'); return el('button', { type: 'button', class: 'dreamone', 'aria-label': `${nm}. ${['m', 'f'].filter(s => Core.pondAt(k, s)).map(s => WHO[s]).join(', ')}`, onclick: () => { Sound.tap(); sync(f); kind(k, again); } }, View.picture(f, 72, 54), el('span', {}, nm), el('em', {}, sex(k, 'm'), sex(k, 'f'))); }), !L.length ? el('p', { class: 'muted dreammore' }, n ? '집의 야생 베타를 이곳에 보낼 수 있어요' : '모험에서 만난 야생 베타가 이곳에 살아요') : null].filter(Boolean)); pick.scrollLeft = X;
      goal.replaceChildren(pict('breed'), el('b', {}, `${pairs()}/${Genes.KIN.length}쌍`)); goal.setAttribute('aria-label', `한 쌍이 모인 종 ${pairs()} / ${Genes.KIN.length}. 모두 보기`); c.setAttribute('aria-label', `야생 물터. ${all().length}마리가 살아요`);
    }
    size(); sync(); tray();
    if (first) setTimeout(() => { if (alive !== life) return; const n = homely().length, q = sheet('나루터 옆 야생 물터', [el('div', { class: 'center' }, token(92)), el('p', { class: 'center' }, '야생 베타들이 사는 물이에요. 한 종에 암수 한 마리씩 살아요.'), el('p', { class: 'muted center' }, '어항이 없어도 되고, 언제든 집으로 데려올 수 있어요.')], { foot: n ? [btn('둘러보기', () => q.close(), 'sub'), btn('집에서 보내기', () => { q.close(); send(() => again()); })] : [btn('좋아요', () => q.close(), 'wide')] }); BookArt.watch(q.box); }, 500);
    Games.run(c, dt => {
      if (alive !== life) return; size(); if (!W) return; const top = sheets.at(-1) === p; if (!top && !stale) return; 
      const T0 = performance.now(); while (Z.bake(P) && performance.now() - T0 < 7); if (stale) { stale = 0; bg = bg || document.createElement('canvas'); bg.width = c.width; bg.height = c.height; const x = bg.getContext('2d'); x.scale(d, d); backdrop(x, W, H); }
      for (const q of live()) { const was = q.wait; Z.swim(q, live(), dt, W, H, 0); if (q.wait > was && R() < .55) { const m = live().find(o => o !== q && kin(o.f) === kin(q.f)); if (m) { q.gx = clamp(m.x + (m.x < W / 2 ? 1 : -1) * q.L * .95, q.L * .5, W - q.L * .5); q.gy = clamp(m.y + rnd(-.3, .3) * q.L, H * .17, H * .62); } } } P.filter(q => q.out).forEach(q => Z.swim(q, [], dt, W, H, 0));
      P = P.filter(q => !q.out || q.a > 0 || (q.swim.concat(q.spin).forEach(i => { i.width = 0; }), false)); if (all().length > MOST && top && (turn -= dt) < 0) { turn = 18; const o = live().find(q => !(q.look > 0)); if (o) { const f = all().filter(f => !live().some(q => q.f === f)); o.out = 1; add(f[R() * f.length | 0], 1); } }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(bg, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); if (image().ok) Scenes.unveil(g, 'wildpond', () => Scenes.mist(g, 'wildpond', 0, 0, W, H, 0, W > H ? .8 : 1)); [...P].sort((a, b) => a.near - b.near || a.L - b.L).forEach(q => Z.put(g, q));
      for (let i = rings.length; i--;) { const o = rings[i]; if ((o.t += dt * 1.5) > 1) { rings.splice(i, 1); continue; } g.globalAlpha = (1 - o.t) * .8; g.strokeStyle = '#fffdf0'; g.lineWidth = 2; g.beginPath(); g.ellipse(o.x, o.y, 40 * o.t, 17 * o.t, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
      if (told > 0 && (told -= dt) <= 0) say.textContent = '';
    });
    test.view = { get P() { return P; }, get W() { return W; } }; return p;
  }

  // ---------- 한 종 ----------
  function kind(k, done) {
    const nm = Genes.kinName(k), two = ['m', 'f'].map(s => Core.pondAt(k, s)), L = two.filter(Boolean); if (!L.length) return;
    const go = X => bring(X, () => { p.close(); done && done(); }), p = sheet(nm, [el('div', { class: 'pondtwo' }, two.map((f, i) => { const s = i ? 'f' : 'm'; return el('div', { class: 'pondhalf' + (f ? '' : ' none') }, el('div', { class: 'tank' }, f ? View.picture(f, 160, 118) : BookArt.stamp('wild:' + k, true, '', 160, 120)), f ? null : el('b', {}, sex(k, s), '아직 없어요'), f ? btn('집으로', () => go([f]), 'sub') : null); }))], { foot: L.length > 1 ? [btn('둘 다 집으로', () => go(L), 'wide')] : null }); BookArt.watch(p.box); return p;
  }
  // 집으로. 짝은 한 어항에 함께 들어간다. 빈 어항이 없으면 자리를 만든다
  function bring(L, done) {
    const r = Core.fromPond(L), who = L.length > 1 ? `${Genes.kinName(kin(L[0]))} 한 쌍이` : josa(nameOfFish(L[0]), '이', '가'); if (!r) return Tanks.makeRoom(L[0], () => bring(L, done));
    Sound.plop(); toast(r === 'cup' ? `${who} 왔어요. 자기 전에 어항을 정해 주세요` : r === 'mate' ? `${who} 짝의 어항으로 왔어요` : `${who} 집에 왔어요`, 3200); done && done();
  }

  // ---------- 집에서 보내기 ----------
  // 여럿을 한꺼번에 고른다. 한 종에 암수 한 마리씩이라 같은 자리의 다른 아이를 고르면 바뀐다. 처음에는 가장 친한 아이가 골라져 있다
  function send(done) {
    const L = homely().sort((a, b) => Genes.KIN.findIndex(x => x[0] === kin(a)) - Genes.KIN.findIndex(x => x[0] === kin(b)) || (b.love || 0) - (a.love || 0)), slot = f => kin(f) + f.sex, room = Math.max(0, S().fish.length - 2), pickd = new Map(); for (const f of L) if (!pickd.has(slot(f)) && pickd.size < room) pickd.set(slot(f), f);
    const go = btn('', () => { let n = 0; for (const f of pickd.values()) if (Core.toPond(f)) n++; p.close(); if (!n) return; Sound.plop(); toast(`${n}마리가 물터로 갔어요. 살던 어항이 비었어요`, 3200); if (window.place === 'tank') Home.show(); done && done(); }, 'wide'), cards = L.map(f => { const c = fishCard(f, { pressed: false, sub: `${Genes.kinName(kin(f))} ${WHO[f.sex]}`, onclick: () => { const s = slot(f); if (pickd.get(s) === f) pickd.delete(s); else if (!pickd.has(s) && pickd.size >= room) return toast('마지막 두 마리는 곁에 두어요'); else pickd.set(s, f); draw(); } }); return [f, c]; });
    const draw = () => { cards.forEach(([f, c]) => c.setAttribute('aria-pressed', String(pickd.get(slot(f)) === f))); go.textContent = pickd.size ? `${pickd.size}마리 보내기` : '보낼 아이를 골라 주세요'; go.disabled = !pickd.size; };
    const p = sheet('누구를 물터로 보낼까요', [el('p', { class: 'muted center' }, '한 종에 암수 한 마리씩 살아요'), el('div', { class: 'two pondcards' }, cards.map(x => x[1]))], { full: true, foot: [go] }); draw(); BookArt.watch(p.box); return p;
  }
  // 베타 한 마리의 창에서 보낸다. 함께 사는 짝이 있으면 둘 다 갈지 묻고, 자리가 찼으면 바꾼다
  async function one(f, done) {
    const no = Core.pondNo(f), k = kin(f), end = (t, X, swap) => { if (!X.map(x => Core.toPond(x, swap)).some(Boolean)) return; Sound.plop(); toast(t, 3000); done(); }; if (no === 'sick') return toast('다 나으면 보낼 수 있어요'); if (no === 'last') return toast('마지막 두 마리는 곁에 두어요');
    if (no === 'full') { const o = Core.pondAt(k, f.sex); if (await ask('자리를 바꿀까요?', `물터에는 한 종에 ${WHO[f.sex]} 한 마리만 살아요. ${josa(nameOfFish(o), '이', '가')} 집으로 오고 ${josa(nameOfFish(f), '이', '가')} 물터로 가요.`, '바꾸기', '그대로')) end(`${josa(nameOfFish(o), '이', '가')} 집에 왔어요`, [f], 1); return; }
    const m = Core.withMate(f); if (m && !Core.pondNo(m) && S().fish.length > 3) { const p = sheet('짝도 함께 보낼까요?', el('p', {}, `${josa(nameOfFish(m), '과', '와')} 함께 살고 있어요.`), { foot: [btn('혼자만', () => { p.close(); end(`${josa(nameOfFish(f), '이', '가')} 물터로 갔어요`, [f]); }, 'sub'), btn('둘 다', () => { p.close(); end('한 쌍이 물터로 갔어요. 살던 어항이 비었어요', [f, m]); })] }); return; }
    end(`${josa(nameOfFish(f), '이', '가')} 물터로 갔어요`, [f]);
  }

  // ---------- 다른 화면에서 ----------
  // 모든 종 한눈에: 누가 짝을 기다리는지
  function list() { const p = sheet('물터의 야생 종', [el('p', { class: 'muted center' }, `한 쌍이 모인 종 ${pairs()}/${Genes.KIN.length}`), el('div', { class: 'tiles c3 pondkinds' }, Genes.KIN.map(([k, n]) => { const w = known(k); return el('div', { class: 'tile' + (w ? '' : ' unseen'), 'aria-label': w ? n : '아직 못 만난 종' }, el('span', { class: 'face' }, BookArt.stamp('wild:' + k, !w, w ? n : '?', 112, 84)), el('span', { class: 'nm' }, w ? n : '?'), el('em', {}, sex(k, 'm'), sex(k, 'f'))); }))], { full: true }); BookArt.watch(p.box); return p; }
  const door = after => on() ? el('button', { class: 'choice girlcard dreamdoor ponddoor', type: 'button', onclick: () => { Sound.tap(); open(after); } }, token(), el('span', { class: 'grow' }, el('b', {}, '야생 물터'), el('small', {}, all().length ? `${all().length}마리가 살아요` : '나루터 옆에 생겼어요')), S().wildpond && S().wildpond.day ? null : el('i', { class: 'dot' })) : null;
  const row = tile => on() ? tile(token(44), '야생 물터', () => open(), { full: '나루터 옆 야생 물터. 야생 베타들이 사는 곳' }) : null;
  const todo = () => on() && !(S().wildpond && S().wildpond.day) ? { pic: token(40), name: '나루터 옆 야생 물터에 가 보기', fn: () => open(), why: 'star' } : null;
  return { on, open, kind, bring, send, one, list, door, row, todo, token, kinds, pairs, test };
})();
