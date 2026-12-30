// 라이벌 솔이: 옆 마을에서 온 귀여운 육종가. 같은 품종 카드를 누가 먼저 만드나 겨룬다. 져도 잃는 것이 없고, 솔이가 형제 베타를 나눠 준다
// S.rival = { card, start, win, lose, next, end: '' | 'win' | 'lose', f: 솔이의 베타 }
const Rival = (() => {
  const S = () => Core.S, DAYS = 14, R = Math.random, pick = a => a[R() * a.length | 0];
  // 솔이의 네 자세(art/flow/people/wc-sol.webp 안의 자리). dare: 도전, pout: 분함, give: 베타가 든 상자를 건넴, walk: 걷기
  const POSE = { dare: [0, 0, 224, 486], pout: [230, 0, 143, 486], give: [379, 2, 213, 484], walk: [598, 7, 227, 479] }, pics = {};
  const pic = () => { const st = View.style, n = pics[st]; if (n && !n.bad) return n; const im = pics[st] = new Image(); im.onerror = () => im.bad = 1; im.src = `art/flow/people/${st}-sol.webp`; return im; };
  function sol(pose, tall) {
    const [x, y, w, h] = POSE[pose], d = Math.min(3, window.devicePixelRatio || 1), k = tall / 480, c = el('canvas', { class: 'sol' + (pose === 'walk' ? ' go' : ''), role: 'img', 'aria-label': '솔이' }), im = pic(); c.width = Math.round(w * k * d); c.height = Math.round(h * k * d); c.style.width = w * k + 'px'; c.style.height = h * k + 'px';
    const put = () => { const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h, 0, 0, c.width, c.height); }; im.complete && im.naturalWidth ? put() : im.addEventListener('load', put, { once: true }); return c;
  }
  const D = () => S().rival = S().rival || { win: 0, lose: 0, next: 0, card: '' }, d = () => S().rival || {}, card = () => [...BREEDS, ...PAST].find(b => b.id === d().card), gone = () => S().day - d().start, on = () => !!d().card;
  const STEP = ['무엇부터 할지 공책에 적는 중이래요', '알맞은 부모를 찾았대요', '첫 새끼들이 태어났대요', '거의 다 됐다고 큰소리쳐요'];
  const say = (t, act) => el('div', { class: 'row', style: 'flex-wrap:nowrap' }, el('div', { class: 'solbox' }, sol(act, innerHeight < 740 ? 120 : 152)), el('p', { class: 'grow' }, t));
  // 카드의 조건에 맞는 베타 한 마리. 형질마다 그 자리만 다시 뽑는다
  function make(b, near) {
    const f = Genes.random(R), kin = near && BookArt.sampleOf(b).g; if (kin) for (const k of Object.keys(f.g)) if (kin[k]) f.g[k] = R() < .6 ? [...kin[k]] : [pick(kin[k]), pick(f.g[k])];   // 형제이니 솔이의 아이와 몸빛과 꼬리가 닮는다
    for (const [k, v] of Object.entries(b.need)) if (Genes.LOCI[k]) for (let i = 0; i < 400 && !Core.matches(f, { [k]: v }); i++) f.g[k] = f.g[k].map(() => pick(Genes.LOCI[k].a)[0]);
    if (near) for (const k of Object.keys(b.need)) if (Genes.LOCI[k] && R() < .5) f.g[k] = [f.g[k][0], Genes.random(R).g[k][1]];   // 형제는 반쯤만 드러난다. 이어 낳아야 완성된다
    const done = Core.dress(f, { name: Core.freshName(), x: { wild: [0, 0], nov: [0, 0] } }); if (b.shown && !near) for (let i = 0; i < 12 && !Genes.fits(done, b); i++) { done.pt = Genes.random(R).pt; if (i === 3) { const g = BookArt.sampleOf(b).g; for (const k of ['pig', 'tone', 'si']) done.g[k] = [...g[k]]; } }   // 무늬를 다시 뽑아도 빛깔이 안 맞으면 카드 그림의 빛깔을 따른다
    return done;
  }
  function morning() {
    const s = S(); if (s.act < 3 || typeof BREEDS === 'undefined') return null; if (d().end === 'ask') { if (card() && !s.cards[d().card]) return 'rival'; D().card = D().end = ''; }   /* 물어보는 창이 뜬 채로 게임이 꺼졌으면 다음 날 다시 묻는다 */ if (d().card) return !d().end && (s.cards[d().card] || gone() >= DAYS) ? 'rival' : null;
    if (s.day < 18 || s.day < (d().next || 0) || d().next != null && R() > .5) return null; const L = BREEDS.filter(b => !s.cards[b.id] && Core.makeable({ need: { fish: b.need } })); if (!L.length) return null; // 숨은 유전자로만 만들 수 있는 것(숏바디 등)은 14일로 모자랄 수 있다. 필요한 모습을 우리 집 아이들이 저마다 보여 주는 품종부터 겨룬다
    const own = s.fish.filter(f => !f.family && !f.myth), near = L.filter(b => Object.entries(b.need).every(([k, v]) => own.some(f => Core.matches(f, { [k]: v })))); pic(); const r = D(); const gap = b => { const n = Easy.nearest(b.need); return n.all - n.n; }, hard = r.win >= 2 ? 1 : 0, soon = near.filter(b => gap(b) <= 1 + hard && b.star <= 2 + hard); 
    const odds = new Map(); for (const m of own) if (m.sex === 'm' && Core.ready(m)) for (const f of own) if (f.sex === 'f' && Core.ready(f)) for (const x of Core.cardsFrom(m, f, 1)) odds.set(x.c.id, Math.max(odds.get(x.c.id) || 0, x.p));   // 우리 집 짝에게서 정말 나올 수 있는 카드가 먼저다
    const able = p => L.filter(b => (odds.get(b.id) || 0) >= p && b.star <= 2 + hard), sure = able(.25), can = sure.length ? sure : able(.08), first = soon.filter(b => can.includes(b));
    const pools = [first, can, soon, L.map(b => [gap(b), b]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1])], fresh = pools.map(Q => Q.filter(b => b.id !== r.was)).find(Q => Q.length);   /* 솔이가 지난번에 만들었거나 미룬 품종은 다른 것이 있으면 다시 내지 않는다 */
    const past = r.past || [], other = [fresh || [], [...can, ...soon]].map(Q => Q.filter(b => b.id !== r.was && !past.includes(b.id))).find(Q => Q.length);   // 계절마다 두 품종만 번갈아 내지 않게, 요즘 낸 것은 만들 만한 다른 것이 있으면 쉰다
    r.card = pick(other || fresh || pools.find(Q => Q.length)).id; r.past = [...past.filter(k => k !== r.card), r.card].slice(-4); r.start = 0; r.end = 'ask'; return 'rival';
  }
  const over = () => on() && !d().end && gone() >= DAYS;
  const close = n => { const r = D(); r.card = ''; r.end = ''; r.f = null; r.next = S().day + n; Core.save(); };
  // 이긴 순간은 새끼를 들인 날에도 바로 알린다
  function check() { if (sheets.length || !on() || d().end || !S().cards[d().card]) return; news(); }
  function news() {
    const r = d(), b = card(); if (!b) return; if (r.end === 'ask') return ask1(b); if (S().cards[b.id]) return won(b); if (gone() >= DAYS) return lost(b);
  }
  const wait = make => new Promise(ok => make(ok));
  const ask1 = b => wait(ok => { let yes = false; const late = d().skip || 0, first = !d().win && !d().lose && !late, p = sheet(first ? '라이벌이 나타났어요' : '솔이가 또 왔어요', [say(first ? '"난 솔이! 이 베타, 누가 먼저 만드나 겨룰래?"' : late && b.id === d().was ? '"아직도 이 베타가 제일 탐나. 한 판 겨룰래?"' : late ? ['"바쁜 건 좀 끝났어? 이번엔 이 베타야!"', '"나 그동안 연습 많이 했어. 이 베타는 어때?"', '"심심해서 또 들렀어. 한 판 겨룰래?"'][(late - 1) % 3] : b.id === d().was ? '"저번 그 베타, 이번엔 네 차례야. 다시 겨루자!"' : (d().last || (d().win ? 'w' : 'l')) === 'w' ? '"또 왔다! 이번엔 안 져!"' : '"또 왔다! 이번에도 내가 먼저 만들걸?"', 'dare'), Easy.breed(b), el('p', { class: 'row muted' }, pict('cal'), `${DAYS}일 · 져도 잃는 것은 없어요`)], { foot: [btn('다음에 하자', () => p.close(), 'sub'), btn('좋아, 겨루자!', () => { yes = true; p.close(); })], onclose: () => { if (yes) { const r = D(); r.start = S().day; r.end = ''; r.skip = 0; Core.save(); toast('광장에서 솔이의 소식을 볼 수 있어요'); } else { D().skip = late + 1; D().was = b.id; close(late ? 16 : 8); } ok(); } }); BookArt.watch(p.box); });
  const won = b => wait(ok => { const r = D(), n = ++r.win; r.last = 'w'; const coin = 150 + Math.min(3, n) * 30; S().coin += coin; S().vital += 6; let gift = ''; if (n === 3) { gift = 'crown'; S().decor.crown = (S().decor.crown || 0) + 1; } close(6 + (R() * 5 | 0)); Sound.big(); const g = S().cards[b.id].g, p = sheet('솔이를 이겼어요!', [el('div', { class: 'tank pop' }, View.picture(Core.dress({ ...g }, { x: g.x }), 330, 200, { flare: 1 })), say(n === 3 ? '"인정! 이제 친구 하자. 이 왕관은 네 거야."' : pick(['"으으, 분하다! 그런데 진짜 예쁘다…"', '"어떻게 이렇게 빨리 만들었어? 다음엔 안 져!"']), n === 3 ? 'give' : 'pout'), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, '+' + coin), gift ? Easy.loot(Easy.decor('crown', 54), '왕관', '+1', 1) : null)], { foot: [btn('좋아요', () => p.close(), 'wide')], onclose: () => { Home.ui(); ok(); } }); });
  const lost = b => wait(ok => { const r = D(); r.lose++; r.last = 'l'; r.was = b.id; const f = Core.dress({ ...BookArt.sampleOf(b), id: 'sol' + S().day }, { name: Core.freshName(), x: { wild: [0, 0], nov: [0, 0] } }), sib = make(b, true); while (sib.name === f.name) sib.name = Core.freshName(); close(6 + (R() * 5 | 0)); Sound.good(); let take = false; const p = sheet('솔이가 먼저 만들었어요', [el('div', { class: 'tank pop' }, View.picture(f, 330, 200, { flare: 1 })), say(`"짜잔, '${b.name}'! 이 아이 형제를 한 마리 나눠 줄게."`, 'give'), el('div', { class: 'row note' }, el('div', { class: 'tank', style: 'width:112px;flex:none' }, View.picture(sib, 112, 84)), el('span', { class: 'grow' }, `${Core.breedName(sib)} · ${sib.sex === 'm' ? '수컷' : '암컷'}`))], { foot: [btn('대신 60코인 받기', () => p.close(), 'sub'), btn('데려오기', () => Tanks.keep(sib, got => { take = true; p.close(); Arrive.play(sib, () => { Book.got(got); toast(`${josa(sib.name, '이', '가')} 우리집 식구가 됐어요`); Home.ui(); ok(); }); }))], onclose: () => { const pay = () => { S().coin += 60; Core.save(); Sound.coin(); toast('솔이가 60코인을 주고 갔어요'); }; if (take) return; pay(); Home.ui(); ok(); } }); });
  // 이 카드에 가장 가까운 새끼가 나올 짝. 겉모습과 알아낸 유전자만 쓴다
  let memo = ['', null];
  function pair(b) {
    const need = Object.entries(b.need), L = S().fish.filter(f => !f.family && !f.myth && Core.ready(f) && !Health.sick(f)), key = [b.id, S().day, ...L.map(f => f.id + Object.keys(f.poss || {}).length)].join(); if (memo[0] === key) return memo[1]; let best = null;
    const has = (f, k, v) => Core.matches(f, { [k]: v });
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f' && !Genes.apart(m, f)) { const P = Core.predict(m, f); let v = 1; for (const [k, a] of need) { const o = P.find(o => o.k === k); v *= o && o.sure ? o.odds.filter(z => [].concat(a).some(y => String(y) === (z.id === 'nm' ? 'n' : String(z.id)))).reduce((s, z) => s + z.p, 0) : [.05, .45, .8][has(m, k, a) + has(f, k, a)]; } if (v > 0 && (!best || v > best.v)) best = { m, f, v }; }
    memo = [key, best]; return best;
  }
  // 교배 창의 한 줄: 솔이와 겨루는 품종이 이 짝에게서 나올 수 있는가. 아직 모르는 유전자는 모른다고만 말한다
  function line(m, f, set) {
    const b = card(); if (!b || d().end) return null; const P = Core.predict(m, f), L = Object.entries(b.need).map(([k, v]) => { const o = P.find(o => o.k === k); return !o || !o.sure ? 1 : o.odds.some(z => [].concat(v).some(y => String(y) === (z.id === 'nm' ? 'n' : String(z.id))) && z.p > 0) ? 2 : 0; }), say = L.includes(0) ? '이 짝에서는 안 나와요' : L.includes(1) ? '나올지도 몰라요' : '나올 수 있어요', t = pair(b), go = t && (t.m !== m || t.f !== f);
    return el(go ? 'button' : 'div', { type: go ? 'button' : null, class: 'bchip memo', 'aria-label': `솔이와 겨루기. ${b.name}, ${say}${go ? '. 눌러서 어울리는 짝으로 바꾸기' : ''}`, onclick: go ? () => { Sound.pop(); set(t.m, t.f); } : null }, pict('vigor'), el('i', { class: 'bthumbs' }, el('i', { class: 'tank' }, View.picture(BookArt.sampleOf(b), 56, 42))), el('span', {}, el('b', {}, b.name), ' ', say), go ? icon('swap') : null);
  }
  function open() {
    const r = d(), b = card(); if (!b || r.end) return; const busy = S().opened || Core.stage() === 3, t = busy || !Core.penFree() ? null : pair(b), go = (t, fn) => btn(t, () => { p.close(); fn(); }, 'wide'); const n = Math.min(DAYS, gone()); const c = Easy.nearest(b.need), lane = (cls, at, who, label) => el('div', { class: 'lane ' + cls, role: 'img', 'aria-label': label, style: `--at:${Math.round(at * 78)}%` }, el('i', { class: 'bar' }), who, pict('star')), p = sheet('솔이와 겨루기', [
      el('div', { class: 'race' }, lane('', c.n / c.all, c.f ? el('span', { style: 'width:66px' }, View.picture(c.f, 66, 50)) : null, `나: 형질 ${c.all}개 가운데 ${c.n}개`), lane('sol', n / DAYS, sol('walk', 50), `솔이: ${STEP[Math.min(3, n / DAYS * 4 | 0)]}`)),
      el('p', { class: 'row muted' }, pict('cal'), n < DAYS ? `${DAYS - n}일 남음` : '오늘까지', r.win || r.lose ? ` · ${r.win}승 ${r.lose}패` : ''), Easy.breed(b)], { foot: busy ? [go('새끼 만나기', () => Home.breedOpen())] : t ? [go('어울리는 짝 보기', () => Home.breedOpen(t))] : !Core.penFree() ? [go('새끼들 보러 가기', () => Nursery.open())] : [] }); BookArt.watch(p.box);
  }
  const row = make => on() && !d().end ? make('솔이와 겨루기', `'${card().name}' 먼저 만들기 · ${gone() < DAYS ? DAYS - gone() + '일 남음' : '오늘까지'}`, open) : null;
  return { over, make, on, line, morning, news, check, open, row, make, DAYS };
})();
