// 브리더의 자리: 쇼 창 안의 한 줄(row), 데려온 아이들(open), 맡긴 아이(mine), 온 날 아침의 소식(news). 규칙은 breeder.js
const BreederView = (() => {
  const S = () => Core.S, B = Breeder, coin = n => n.toLocaleString(), wait = make => new Promise(ok => make(ok));
  // 도장의 이름. 레드처럼 몸인지 지느러미인지 헷갈리는 것은 어디인지 붙인다
  const nameOf = key => { const x = Core.ALL_STAMPS.find(s => s.key === key); return !x ? key : /^(tail|pat|ear|size|len|iris|snout|brow|eyes)/.test(key) ? x.name : `${{ '지느러미 색': '지느러미', 색: '몸', '몸 비침': '몸' }[x.group] || x.group} ${x.name}`; };
  const news = x => x.news.filter(k => !S().stamps[k]), lineOf = x => x.line ? Genes.nameOf(x.line, Genes.LOCI[x.line].a[x.f.poss[x.line][0]][0]) : '';
  const purse = () => el('b', { class: 'won row bpurse' }, pict('coin'), coin(S().coin));
  const chips = (x, max) => { const L = news(x), c = x.card && [...BREEDS, ...PAST].find(b => b.id === x.card && !S().cards[b.id]); return el('span', { class: 'bnew' }, L.length || c ? GeneMap.isNew() : null, c ? el('span', { class: 'fchip' }, `'${c.name}' 카드`) : null, L.slice(0, max).map(k => el('span', { class: 'fchip' }, nameOf(k))), L.length > max ? el('span', { class: 'fchip' }, `+${L.length - max}`) : null, L.length || c ? null : tier(x.f)); };

  function open() {
    const h = B.held(); if (!B.here()) return h ? mine() : toast('오늘은 브리더가 오지 않았어요'); const b = B.box(), p = sheet('브리더', [], { full: true }), K = B.kindOf(b.kind);
    const draw = () => p.fill(World.portrait('breeder', `"${josa(K.name, '을', '를')} 데려왔어요. 한 마리만 보내 드려요."`), purse(), B.held() ? holdCard(() => p.close()) : null,
      el('div', { class: 'blist' }, b.L.map((x, i) => el('button', { type: 'button', class: 'bcard', 'aria-label': `${x.f.name}. ${Core.breedName(x.f)}. ${coin(x.cost)}코인`, onclick: () => { Sound.tap(); one(x, i, () => p.close()); } }, el('span', { class: 'tank' }, View.picture(x.f, 150, 112, { flare: .8 })), el('span', { class: 'bsay' }, el('small', {}, Core.breedName(x.f)), chips(x, 2), el('b', { class: 'won row' }, pict('coin'), coin(x.cost)))))));
    draw();
  }
  function one(x, i, shut) {
    const L = news(x), line = lineOf(x), dep = B.deposit(x), can = S().coin >= x.cost, full = B.held(), go = all => { const no = B.take(i, all); if (no) return toast(no); Sound.coin(); p.close(); shut(); World.ui && window.place === 'village' && World.ui(); all ? home() : toast(`${josa(x.f.name, '을', '를')} 다음 쇼까지 맡아 줄 거예요`, 3400); };
    const p = sheet(x.f.name, [el('div', { class: 'tank' }, View.picture(x.f, 330, innerHeight < 640 ? 130 : 210, { flare: 1 })), el('div', { class: 'row' }, sexMark(x.f), el('span', { class: 'grow' }, Core.breedName(x.f)), tier(x.f)),
      L.length ? el('div', { class: 'note bfound' }, el('p', { class: 'row' }, GeneMap.isNew(), '도감에 없는 모습'), el('div', { class: 'bstamps' }, L.slice(0, 4).map(k => el('span', {}, BookArt.stamp(k, false, nameOf(k), 84, 62), el('small', {}, nameOf(k))))), L.length > 4 ? el('small', {}, `그 밖에 ${L.length - 4}가지`) : null) : null,
      x.card && !S().cards[x.card] ? el('div', { class: 'bline' }, pict('card'), `새 카드 : ${[...BREEDS, ...PAST].find(b => b.id === x.card).name}`) : null, line ? el('div', { class: 'bline' }, pict('dna'), el('span', {}, el('b', {}, `숨은 유전자 : ${line}`), el('small', {}, '새끼에게서 나올 수 있어요'))) : null,
      full ? el('p', { class: 'center muted' }, '맡긴 아이를 데려온 뒤에 고를 수 있어요') : can ? null : el('div', { class: 'row', role: 'img', 'aria-label': `${x.cost}코인 가운데 ${S().coin}코인` }, pict('coin'), el('div', { class: 'grow' }, meter(S().coin, x.cost)), el('b', {}, `${coin(S().coin)} / ${coin(x.cost)}`))],
      { foot: full ? [btn('닫기', () => p.close(), 'wide')] : [btn(`맡겨 두기 · ${coin(dep)}`, () => go(false), 'sub'), btn(`데려오기 · ${coin(x.cost)}`, () => can ? go(true) : toast(`코인이 ${coin(x.cost - S().coin)}개 모자라요. 맡겨 두면 다음 쇼까지 기다려 줘요`, 3600), can ? '' : 'sub')] }); BookArt.watch(p.box);
  }
  // 맡긴 아이: 값을 마저 내거나, 다 냈으면 집으로
  function holdCard(shut) {
    const h = B.held(); if (!h) return null; const n = B.left(h), days = h.until - S().day;
    return el('div', { class: 'note bhold' }, el('span', { class: 'tank' }, View.picture(h.f, 120, 90)), el('span', { class: 'bsay' }, el('small', {}, n ? `맡긴 아이 · ${days > 0 ? days + '일 남음' : '오늘까지'}` : '집에 갈 준비가 됐어요'), btn(n ? `${coin(n)}코인 내고 데려오기` : '집으로 데려가기', () => { const no = B.pay(); if (no) return toast(`코인이 ${coin(n - S().coin)}개 모자라요`); if (n) Sound.coin(); shut && shut(); home(); })));
  }
  function mine() { if (!B.held()) return; const p = sheet('맡긴 아이', []); p.fill(purse(), holdCard(() => p.close()), B.left(B.held()) ? el('p', { class: 'center muted' }, '못 데려와도 예약금은 돌려받아요') : null); }
  // 어항에 들인다. 자리가 없어 그만두어도 값을 낸 아이는 기다린다
  function home() {
    const h = B.held(); if (!h || B.left(h)) return; const f = h.f;
    const went = Tanks.keep(f, r => { B.done(); Arrive.play(f, () => { Book.got(r); toast(`${josa(f.name, '이', '가')} 우리집 식구가 됐어요`); Home.ui(); }); });
    if (!went) toast('자리가 생길 때까지 브리더가 돌봐 줘요', 3400);
  }
  // 쇼 창에 들어가는 한 줄
  function row(shut) {
    B.come(); const h = B.held(); if (!B.here()) { if (h) return holdCard(shut); const d = B.when(), n = d - S().day; return S().act < 2 || !n ? null : el('div', { class: 'note brow bwait' }, Easy.face('breeder', 46), el('span', { class: 'bsay' }, el('b', {}, '브리더'), el('small', {}, `${Core.SEASONS[Math.floor((d - 1) % Core.YEAR / 14)]} ${(d - 1) % 14 + 1}일 쇼에 와요`)), el('b', { class: 'bdays' }, n < 2 ? '내일' : `${n}일 뒤`)); }
    const K = B.kindOf(B.box().kind);
    return el('button', { type: 'button', class: 'note brow', onclick: () => { Sound.tap(); shut(); open(); } }, Easy.face('breeder', 62), el('span', { class: 'bsay' }, el('b', {}, '브리더가 왔어요'), el('small', {}, `오늘은 ${K.name} · 오늘 하루만 있어요`)), B.box().L.some(x => news(x).length) ? GeneMap.isNew() : null);
  }
  function morning(kind) {
    if (kind === 'refund') { const n = S().today.refund; toast(`맡긴 아이가 다른 집으로 갔어요. 예약금 ${n}코인을 돌려받았어요`, 4200); return; }
    if (!B.here()) return; const L = B.box().L, x = L.find(x => news(x).length) || L[0], K = B.kindOf(B.box().kind);
    return wait(ok => { Sound.good(); let go = false; const p = sheet(`${B.WHERE}에 브리더가 왔어요`, [World.portrait('breeder', `"오늘 하루만 있어요. ${josa(K.name, '을', '를')} 데려왔답니다."`), el('div', { class: 'tank' }, View.picture(x.f, 330, 170, { flare: 1 })), chips(x, 3)], { foot: [btn('나중에', () => p.close(), 'sub'), btn('보러 가기', () => { go = true; p.close(); })], onclose: () => { ok(); if (go) setTimeout(open, 60); } }); });
  }
  // 아침 줄과 새 날 미리 보기
  const todo = () => (B.come(), B.here()) && !B.held() ? { name: '브리더 만나기', pic: Easy.face('breeder', 40), fn: open } : B.held() && (!B.left(B.held()) || S().coin >= B.left(B.held())) ? { name: '맡긴 아이 데려오기', pic: Easy.face('breeder', 40), fn: mine } : null;
  return { open, mine, row, news: morning, todo, home };
})();
