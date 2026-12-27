// 물빛 수족관: 방마다 주제에 맞는 베타를 한 어항에 한 마리씩 전시한다. 전시한 베타는 집 어항을 비워 주고, 언제든 데려올 수 있다
// S.aqua = { fish: { 'tail0': 베타 }, rooms: 연 방 수, paid: 입장료를 받은 날, prize: 받은 등급 선물 수, done: 마친 특별전 수, show: { w: 주, need: [셋], got: [이름] } }
const Aqua = (() => {
  const S = () => Core.S, STAR = 3;
  const ROOMS = [
    { id: 'tail', name: '꼬리의 방', cost: 0, need: [{ tail: 'veil' }, { tail: 'plakat' }, { tail: 'delta' }, { tail: 'crown' }, { tail: 'half' }, { tail: 'sun' }] },
    { id: 'color', name: '빛깔의 방', cost: 900, need: [{ pig: 'red' }, { pig: 'black' }, { pig: 'orange' }, { pig: 'yellow' }, { pig: 'clear' }, { pig: 'choco' }] },
    { id: 'pat', name: '무늬의 방', cost: 1600, need: [{ pat: 'marble' }, { finp: 'edge' }, { finp: 'fly' }, { pat: 'koi' }, { finp: 'patch' }, { pat: 'star' }] },
    { id: 'shine', name: '반짝이는 방', cost: 2400, need: [{ si: 2, bl: 0 }, { si: 2, bl: 1 }, { si: 2, bl: 2 }, { met: 'm' }, { body: 'glass' }, { scale: 'pine' }] },
    { id: 'odd', name: '별난 방', cost: 3500, need: [{ ear: 'd' }, { dbl: '2' }, { eyes: 'big' }, { snout: 'long' }, { face: 'pie' }, { len: 'short' }] },
    { id: 'dream', name: '꿈의 방', cost: 5000, need: [{ tail: 'crown', pig: 'black' }, { tail: 'half', pig: 'clear' }, { pat: 'koi', tail: 'plakat' }, { finp: 'fly', ear: 'd' }, { pat: 'dragon' }, { tail: 'rose' }] }];
  const PRIZE = [[6, '작은 수족관', 200, 'glass'], [18, '동네 수족관', 400, 'pavilion'], [36, '이름난 수족관', 700, 'boat'], [60, '물빛 수족관', 1000, 'bonsai'], [84, '꿈의 수족관', 1500, 'stars'], [ROOMS.length * 18, '전설의 수족관', 3000, 'crown']];
  const A = () => S().aqua = S().aqua || { fish: {}, rooms: 1, paid: S().day, prize: 0, done: 0, show: null }, has = () => !!(S().across || {}).aqua;
  const stars = f => 1 + (f.parents ? 1 : 0) + (Genes.tier(f) >= 3 ? 1 : 0), all = () => Object.values(A().fish), total = () => all().reduce((n, f) => n + stars(f), 0), rate = () => 8 + 2 * total() + 6 * Pal.count(1).length;
  const free = f => !f.family && !Health.sick(f), fits = need => S().fish.filter(f => free(f) && Core.matches(f, need));
  // ---------- 규칙 ----------
  const days = () => Math.max(0, Math.min(3, S().day - A().paid));
  function pay() { const n = days(), c = n * rate(); if (!all().length || !n) { if (!all().length) A().paid = S().day; return 0; } A().paid = S().day; S().coin += c; Core.save(); return c; }
  function put(key, f) {                                          // 집에서 수족관으로. 자리에 있던 아이는 그 어항으로 돌아온다
    const s = S(), a = A(), old = a.fish[key]; if (!s.fish.includes(f) || !free(f) || !old && s.fish.length <= 2) return false; const t = Core.tankFor(f), join = old && t.girls && (old.sex === 'f' ? f.sex === 'f' && !Core.girlNo(old) : t.girls.length === 1), loose = t.girls || t.cup; if (old && loose && !join && !Core.freeTanks().length) return false;   // 큰 어항에서 온 아이와 바꾸면 어울려 살 수 있을 때만 그 자리로
    Core.part(f); a.fish[key] = f; if (old) { s.fish.push(old); if (join) t.girls.push(old.id); else Core.house(old, loose ? undefined : t); } else s.vital += 2; Core.save(); return true;
  }
  function welcome(key, f) { const s = S(), a = A(); if (a.fish[key] || !free(f) || !Core.matches(f, needOf(key))) return null; a.fish[key] = f; s.kept++; s.vital += 2; const r = Core.record(f); Core.save(); return r; }   // 새 식구를 바로 전시한다
  function home(key) { const s = S(), f = A().fish[key]; if (!f || !Core.freeTanks().length) return false; delete A().fish[key]; f.cared = s.day; s.fish.push(f); Core.house(f); Core.save(); return true; }
  const keyOf = f => Object.keys(A().fish).find(k => A().fish[k] === f), needOf = key => { const r = ROOMS.find(r => key.startsWith(r.id)); return r.need[+key.slice(r.id.length)]; };
  // 집으로 데려온다. 빈 어항이 없으면 자리를 바꾸거나 어항을 산다. stay는 함께 바꾸지 않을 아이들
  function bring(f, then, stay = []) {
    const key = keyOf(f); if (!key) return; if (home(key)) return then();
    const n = Core.nextTank(), L = fits(needOf(key)).filter(x => !stay.includes(x)), q = sheet('빈 어항이 없어요', [el('div', { class: 'tank' }, View.picture(f, 330, 180)), n && n.rack ? el('p', { class: 'row' }, pict('rack'), '축양장에 어항 둘이 딸려 와요') : null, L.length ? null : el('p', { class: 'muted' }, '집에 있는 아이와 바꾸려면 이 자리에 어울리는 아이가 있어야 해요')], { foot: [
      L.length ? btn('자리 바꾸기', () => World.pickFish('누구와 바꿀까요', L, x => { if (!put(key, x)) return toast('빈 어항이 하나 있어야 바꿀 수 있어요'); q.close(); then(); }, x => Core.tankFor(x).girls ? '큰 어항' : Core.breedName(x)), 'sub') : btn('나중에', () => q.close(), 'sub'),
      n ? btn(`어항 사기 · ${n.cost.toLocaleString()}코인`, () => { if (!Core.buyNext()) return toast('코인이 부족해요'); Sound.coin(); home(key); q.close(); then(); }) : null] });
  }
  // 어항 방에서 수족관 아이를 만난다
  function meet(f, then) {
    const key = keyOf(f); if (!key) return; const r = ROOMS.find(r => key.startsWith(r.id)), q = sheet(nameOfFish(f), [el('div', { class: 'tank' }, View.picture(f, 330, 220, { flare: 1 })), el('p', { class: 'row' }, pict('tank'), el('b', { class: 'grow' }, `물빛 수족관 ${r.name}`), el('span', {}, Core.TEMPERS[f.temper] || ''))],
      { foot: [btn('수족관 가기', () => { q.close(); at = ROOMS.indexOf(r); open(); }, 'sub'), btn('집으로 데려오기', () => bring(f, () => { q.close(); Sound.plop(); then && then(); }))] });
  }
  function buyRoom() { const a = A(), r = ROOMS[a.rooms]; if (!r || S().coin < r.cost) return false; S().coin -= r.cost; a.rooms++; S().vital += 4; Core.save(); return true; }
  function prize() { const a = A(), p = PRIZE[a.prize]; if (!p || total() < p[0]) return null; a.prize++; S().coin += p[2]; S().decor[p[3]] = (S().decor[p[3]] || 0) + 1; Core.save(); return p; }
  // 이레마다 바뀌는 특별전. 마친 수가 늘수록 귀한 모습을 찾는다
  const week = () => Math.floor((S().day - 1) / 7), left = () => 7 - (S().day - 1) % 7, PLAIN = ['match', 'solid', 'n', '1', 'ray'];
  function show() {
    const a = A(), w = week(); if (a.show && a.show.w === w) return a.show; let r = (w + 1) * 7919 + ((S().seed ||= 1 + Math.random() * 1e9 | 0) % 9973); const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const lv = Math.min(3, Math.floor(a.done / 3)), low = [.07, .035, .015, .006][lv], pool = ['tail', 'pig', 'pat', 'finc', 'finp', 'ear', 'dbl'].flatMap(k => { const P = Genes.chances(k); return Genes.LOCI[k].a.map((x, i) => ({ k, v: x[0], p: P[i] })).filter(x => !PLAIN.includes(x.v)); }), need = [], used = {};
    for (let i = 0; need.length < 3 && i < 900; i++) { const x = pool[rnd() * pool.length | 0], y = pool[rnd() * pool.length | 0], two = lv > 0 && need.length >= 3 - lv; if (two && x.k === y.k) continue; const p = two ? x.p * y.p : x.p, id = x.k + x.v; if (p < low || p > low * (i < 500 ? 7 : 99) || used[id]) continue; used[id] = 1; need.push(two ? { [x.k]: x.v, [y.k]: y.v } : { [x.k]: x.v }); }
    a.show = { w, need, got: need.map(() => ''), lv }; return a.show;
  }
  const showPay = lv => 90 + 60 * lv, over = () => show().got.every(Boolean);
  function lend(i, f) { const a = A(), q = show(); if (q.got[i] || !free(f) || !Core.matches(f, q.need[i]) || q.got.includes(f.id)) return null; q.got[i] = f.id; Core.love(f, 2); S().coin += 15; const out = { coin: 15 }; if (over()) { a.done++; out.end = 1; out.coin += showPay(q.lv); S().coin += showPay(q.lv); S().vital += 4; const m = ['marble', 'relic', 'shell'][a.done % 3]; Core.give(m, 2); out.mat = m; if (a.done % 4 === 0) { const L = DECOR.filter(d => d.price > 90); out.decor = L[a.done / 4 % L.length | 0]; S().decor[out.decor.id] = (S().decor[out.decor.id] || 0) + 1; } } Core.save(); return out; }
  // 이런 아이가 나올 만한 짝. 숨은 유전자는 알려 주지 않는다
  // 한 마리에게 그 모습이 보일 확률. 숨은 유전자를 몰라 셈할 수 없는 자리는 어림(.2)으로 두고 sure를 0으로 적는다
  function odds(m, f, need) {
    const P = Core.predict(m, f); let p = 1, sure = 1; for (const [k, x] of Object.entries(need)) { const o = P.find(o => o.k === k), hit = o.odds.filter(z => String(z.id === 'nm' ? 'n' : z.id) === String(x)); if (!o.sure) sure = 0; p *= !hit.length ? 0 : o.sure ? hit.reduce((n, z) => n + z.p, 0) : .2; } return { p, sure };
  }
  function pairFor(need) {
    const s = S(); if (!Core.penFree() || s.opened || Core.stage() === 3) return null; const L = s.fish.filter(f => !f.family && Core.ready(f) && !Health.sick(f)); let b = null;
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f') { const v = odds(m, f, need).p; if (v > 0 && (!b || v > b.v)) b = { m, f, v }; } return b;
  }
  const spots = () => ROOMS.slice(0, A().rooms).flatMap(r => r.need.map((n, i) => ({ key: r.id + i, need: n }))), lack = () => spots().filter(x => !A().fish[x.key]);
  // "오늘" 줄: 걸 수 있는 특별전, 새로 채울 수 있는 자리
  function todo() {
    if (!has()) return null; const q = show(), i = q.need.findIndex((n, i) => !q.got[i] && fits(n).some(f => !q.got.includes(f.id))); if (i >= 0) return { pic: 'show', name: '수족관 특별전에 베타 보여 주기', fn: open, why: 'tank' };
    return !Core.freeTanks().length && S().fish.length > 6 && lack().some(x => fits(x.need).length) ? { pic: 'tank', name: '수족관에 전시할 아이가 있어요', fn: open, why: 'star' } : null;
  }

  // ---------- 화면 ----------
  const short = n => Object.entries(n).filter(([k]) => !(k === 'si' && 'bl' in n)).map(([k, v]) => Genes.seen(k, v)).join(' '), tailOf = { finc: ' 지느러미', finp: ' 지느러미', pat: ' 무늬', pig: ' 몸빛', met: ' 광택', bl: ' 광택', body: ' 몸', scale: ' 비늘', dbl: '', tail: '' }, needText = n => Object.entries(n).filter(([k]) => !(k === 'si' && 'bl' in n)).map(([k, v]) => Genes.seen(k, v) + (tailOf[k] || '')).join(', '), sexed = f => [el('span', { class: 'sx', role: 'img', 'aria-label': f.sex === 'm' ? '수컷' : '암컷' }, f.sex === 'm' ? '♂' : '♀'), nameOfFish(f)];
  const wants = (n, w = 84, h = 62) => Object.entries(n).filter(([k]) => !(k === 'si' && 'bl' in n)).map(([k, v]) => Easy.trait(k, v, w, h)), pips = n => Easy.pips(n, STAR, 'star');
  let at = 0;
  function open() {
    const s = S(), got = pay(), p = sheet('물빛 수족관', [], { full: true, ic: 'tank', onclose: () => Home.ui() }); Across.back(p, 'aquahall'); Sound.hold('shop', p.el); at = Math.min(at, A().rooms - 1); if (got) { Sound.coin(); toast(el('span', { class: 'tell' }, pict('coin'), el('b', {}, `입장료 +${got}`))); }
    const gift = () => { const z = prize(); if (!z) return; Sound.big(); const q = sheet(z[1], [el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${z[2]}`), Easy.loot(Easy.decor(z[3], 58), Core.decorOf(z[3]).name, '+1', 1))], { ic: 'star', onclose: () => { draw(); gift(); } }); return q; };
    function send(key, need) {
      const old = A().fish[key], L = fits(need).sort((a, b) => stars(b) - stars(a) || Genes.tier(a) - Genes.tier(b)); if (!L.length) return miss(need);
      if (!old && s.fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요');
      World.pickFish('누구를 전시할까요', L, f => { if (!put(key, f)) return; Sound.plop(); toast(old ? `${nameOfFish(old)}, 집에 잘 왔어요` : '집에 빈 어항이 하나 생겼어요'); draw(key); gift(); }, f => pips(stars(f)));
    }
    function miss(need) {
      const b = pairFor(need), q = sheet(needText(need), [el('div', { class: 'traits aqneed' }, wants(need, 132, 98)), el('p', { class: 'center' }, '이런 아이를 기다려요')], { foot: b ? [btn('나올 짝 보기', () => { q.close(); p.close(); Across.leave(); Home.breedOpen(b); }, 'wide')] : null }); BookArt.watch(q.box);
    }
    function see(key, need) {
      const f = A().fish[key], n = stars(f), line = (ok, t) => el('div', { class: 'row aqstar' + (ok ? ' on' : '') }, pict('star'), t); const q = sheet(`${nameOfFish(f)} ${f.sex === 'm' ? '♂' : '♀'}`, [el('div', { class: 'tank' }, View.picture(f, 330, innerHeight < 640 ? 150 : 220, { flare: 1 })), el('div', { class: 'note' }, line(1, needText(need)), line(f.parents, '우리 집에서 태어난 아이'), line(Genes.tier(f) >= 3, '희귀나 전설'))],
        { foot: [btn('집으로', () => bring(f, () => { q.close(); Sound.plop(); draw(); }), 'sub'), btn('바꾸기', () => { if (!fits(need).length) return toast('집에 바꿀 만한 아이가 없어요'); q.close(); send(key, need); }, n < STAR ? '' : 'sub')] });
    }
    function special() {
      const q = show(); return el('div', { class: 'note aqshow' }, el('div', { class: 'row' }, pict('show'), el('b', { class: 'grow' }, '이번 주 특별전'), el('span', { class: 'muted' }, over() ? '끝' : `${left()}일`)), el('div', { class: 'tiles c3' }, q.need.map((n, i) => { const f = q.got[i] && Core.byId(q.got[i]), L = q.got[i] ? [] : fits(n).filter(f => !q.got.includes(f.id));
        return el('button', { type: 'button', class: 'tile' + (q.got[i] ? ' got' : ''), 'aria-label': `${needText(n)}${q.got[i] ? '. 보여 줬어요' : ''}`, onclick: () => { Sound.tap(); if (q.got[i]) return; if (!L.length) return miss(n); World.pickFish('누구를 보여 줄까요', L, f => { const r = lend(i, f); if (!r) return; Sound.good(); toast(el('span', { class: 'tell' }, pict('coin'), el('b', {}, `+${r.coin}`))); draw(); if (r.end) finish(r); }); } }, el('span', { class: 'face' }, f ? el('div', { class: 'tank' }, View.picture(f, 96, 71)) : wants(n, 96, 71)[0], !q.got[i] && L.length ? el('i', { class: 'dot' }) : null, q.got[i] ? el('b', { class: 'badge' }, icon('check')) : null), el('span', { class: 'nm' }, needText(n))); })));
    }
    function finish(r) { Sound.big(); sheet('특별전을 마쳤어요', [el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${r.coin}`), Easy.loot(World.pic(r.mat, 58, 'item'), ITEMS.find(i => i.id === r.mat).name, '+2', 1), r.decor ? Easy.loot(Easy.decor(r.decor.id, 58), r.decor.name, '+1', 2) : null), el('p', { class: 'center' }, `지금까지 ${A().done}번. 다음 주에는 새 주제가 와요`)], { tap: 1 }); }
    function draw(born) {
      const a = A(), r = ROOMS[at], z = PRIZE[a.prize], n = total(), W = Math.min(480, $('#app').clientWidth || 390), w = Math.round((W - 64) / 3), h = Math.round(w * 1.05);
      p.fill(el('div', { class: 'row aqtop', role: 'img', 'aria-label': `별 ${n}개. 하루 입장료 ${rate()}코인` }, pict('star'), el('b', {}, z ? `${n}/${z[0]}` : n), el('span', { class: 'grow' }, z ? meter(n, z[0]) : null), el('b', {}, `${rate()}코인`), el('span', { class: 'muted' }, '하루')),
        el('div', { class: 'aqtabs', role: 'tablist' }, ROOMS.map((x, i) => { const own = i < a.rooms, c = x.need.filter((_, j) => a.fish[x.id + j]).length, can = own && x.need.some((m, j) => !a.fish[x.id + j] && fits(m).length); return i > a.rooms ? null : el('button', { type: 'button', role: 'tab', class: own ? '' : 'shut', 'aria-selected': String(i === at), 'aria-label': own ? `${x.name} ${c}/6` : `${x.name} 열기`, onclick: () => { Sound.tap(); if (own) { at = i; return draw(); } unlock(x); } }, x.name.replace(/의 방| 방/, ''), el('small', {}, own ? `${c}/6` : `${x.cost.toLocaleString()}코인`), can ? el('i', { class: 'dot' }) : null); })),
        el('div', { class: 'aqwall' }, r.need.map((m, i) => { const key = r.id + i, f = a.fish[key], L = f ? [] : fits(m); return el('button', { type: 'button', class: 'cell' + (born === key ? ' pop' : '') + (f ? '' : ' wait'), 'aria-label': f ? `${nameOfFish(f)}. 별 ${stars(f)}개` : `${needText(m)} 자리`, onclick: () => { Sound.tap(); f ? see(key, m) : send(key, m); } }, f ? Tanks.tile({ n: i + at * 6, fish: f.id, items: [] }, w, h) : el('div', { class: 'tk', style: `aspect-ratio:${w}/${h}` }, el('span', { class: 'shadow' }, wants(m, 96, 71)[0])), L.length ? el('i', { class: 'dot' }) : null, el('span', { class: 'plate' }, f ? sexed(f) : short(m)), f ? pips(stars(f)) : null); })),
        special(), crowd()); BookArt.watch(p.box);
    }
    async function unlock(x) { if (S().coin < x.cost) return toast('코인이 부족해요'); if (!await ask(`${josa(x.name, '을', '를')} 열까요?`, `${x.cost.toLocaleString()}코인`, '열기')) return; if (!buyRoom()) return; Sound.build(); at = A().rooms - 1; draw(); }
    draw(); gift(); return p;
  }
  // 구경 온 사람들. 별이 늘수록 많아지고 단짝은 도우미로 서 있다
  function crowd() {
    const W = 360, H = 118, c = el('canvas', { width: W * 2, height: H * 2, class: 'aqfolk', 'aria-hidden': 'true' }), g = c.getContext('2d'), help = Pal.count(1), folk = ['guest1', 'guest2', 'guest3', 'guest4', 'peddler', 'boat'].filter((id, i) => help.includes(id) || i < 1 + total() / 6).map((id, i, L) => ({ id, x: W * (i + .5) / L.length, go: null, t: i * 1.3, d: 1, s: 0 }));
    Games.run(c, dt => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H); for (const f of folk) { f.t -= dt; if (f.t < 0) { f.t = 2 + Math.random() * 4; f.go = Math.random() < .6 ? 24 + Math.random() * (W - 48) : null; } if (f.go != null) { const d = f.go - f.x; if (Math.abs(d) < 2) { f.go = null; f.s = 0; } else { f.d = Math.sign(d); f.x += f.d * 20 * dt; f.s += dt * 6; } } World.put(g, f.id, f.x, H - 6, f.id === 'guest3' ? 78 : 98, f.s, f.d); } }); return c;
  }
  return { ROOMS, PRIZE, has, open, put, welcome, lack, home, bring, meet, pay, buyRoom, prize, show, lend, stars, total, rate, fits, odds, pairFor, todo, week, over, days, all: () => S().aqua ? all() : [] };
})();
