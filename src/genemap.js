// 유전 정보를 그림으로 보여 준다: 베타의 유전자 두 칸(보임, 숨음), 교배 창의 짝 견주기, 유전 지도, 초록 논의 야생 기록
// 규칙은 모두 genes.js의 우열과 core.js의 추리(candidates, knows)에서 읽으므로 형질이 바뀌어도 여기는 고칠 것이 없다
const GeneMap = (() => {
  const S = () => Core.S, L = Genes.LOCI, COD = Genes.COD, level = k => Core.studyLevel(Core.topicOf(k));
  ICON.lock = 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5zM12 14v3';
  const genesOf = k => Genes.order(k).filter(id => L[k].a.find(x => x[0] === id)[2] > 0);   // 우성부터. 콤테일처럼 섞여야만 나오는 모습은 유전자가 아니라 뺀다
  const pure = (k, id) => COD[k] ? id === L[k].a[0][0] ? 2 : 0 : id;                       // 그 유전자가 둘일 때의 겉모습
  const show = (k, x, y) => COD[k] ? [x, y].filter(z => z === L[k].a[0][0]).length : Genes.clue(k, x, y);
  const lookOf = (f, k) => k === 'met' && Genes.semi(f) ? 'nm' : k === 'finp' && Genes.duo(f) ? Genes.twin(k, ...f.g[k]) : Genes.traits(f)[k];
  const cell = (k, v, name, cls = '', ...more) => el('div', { class: 'trait ' + cls }, Easy.trait(k, v), more, el('span', { class: 'nm' }, name || Easy.called(k, v)));
  const isNew = () => el('b', { class: 'new' }, 'NEW');
  const stampName = key => { const x = Core.ALL_STAMPS.find(s => s.key === key); return !x ? key : /^(tail|pat|ear|size|iris|snout|brow|eyes)/.test(key) && x.name !== '보통' ? x.name : `${{ '지느러미 색': '지느러미', 색: '몸', '몸 비침': '몸', '지느러미 비침': '지느러미' }[x.group] || x.group} ${x.name}`; };
  // 도감에 아직 없는 형질. 이름은 한 줄에 들어가는 만큼만 적는다. 겉으로 보이는 것(stampsOf)만 적으니 숨은 유전자는 새지 않는다
  const newKey = f => { const L = Core.stampsOf(f).filter(k => !S().stamps[k]).map(stampName), n = L.length > 1 && (L[0] + L[1]).length < 14 ? 2 : 1; return el('p', { class: 'row newkey newtrait' }, isNew(), el('span', {}, '도감에 아직 없는 형질', el('b', {}, L.slice(0, n).join(', ') + (L.length > n ? ` 외 ${L.length - n}가지` : '')))); };
  const keys = (...L) => { L = L.filter(Boolean); return L.length ? el('div', { class: 'markkeys' }, L.map(([m, text]) => el('p', { class: 'row newkey' }, m, text))) : null; };   // 그림 표시의 뜻. [표시, 글]
  // 창 제목 옆의 작은 ?. 누르면 표시의 뜻이 나온다. 창을 다시 그릴 때마다 부르면 지금 보이는 표시에 맞춘다
  function help(p, ...L) {
    const h = p.el.querySelector('header'), old = h.querySelector('.helpq'), box = keys(...L); if (old) old.remove(); if (!box) return;
    h.insertBefore(el('button', { type: 'button', class: 'helpq', 'aria-label': '그림 표시의 뜻 보기', onclick: () => { Sound.tap(); sheet('표시의 뜻', box, { tap: 1 }); } }, el('span', {}, '?')), h.querySelector('.close'));
  }
  const plain = (k, v) => !['tail', 'pig'].includes(k) && (COD[k] ? !v : v === Genes.plain(k));

  // ---------- 유전자 두 칸 ----------
  const thumb = (k, v) => el('span', { class: 'gthumb' }, Easy.trait(k, v));   // 부모와 새끼가 같은 크기로 그려야 한 번 그린 그림을 나눠 쓴다
  const line = (...x) => el('span', { class: 'ghid' }, icon('lock'), x), both = (x, y) => el('span', { class: 'ghid' }, el('span', {}, `섞임 : ${x} + ${y}`)), veiled = (k, v) => line('숨음 :', thumb(k, v), el('span', {}, Easy.called(k, v)));
  function under(f, k) {                                          // 숨은 모습 한 줄. 모르면 ?, 겉과 같으면 없음, 섞여 보이면 그 둘
    const v = lookOf(f, k), [a, b] = L[k].a, none = () => line('숨음 : 없음');
    if (COD[k]) return v === 1 ? both(a[1], b[1]) : none();
    if (!Core.knows(f, k)) return line('숨음 :', el('b', { class: 'gq' }, '?'));
    const lead = Genes.lead(f, k), h = Core.hiddenOf(f, k); if (h === lead) return none();
    return v !== lead && k !== 'met' ? both(Genes.nameOf(k, lead), Genes.nameOf(k, h)) : veiled(k, h);
  }
  const seat = (k, v, hid, win) => el('div', { class: 'gpar' + (win ? ' win' : '') }, thumb(k, v), el('span', { class: 'gnm' }, el('span', {}, Easy.called(k, v)), win ? el('b', { class: 'dom' }, '우성') : null), hid), parent = (f, k, win) => seat(k, lookOf(f, k), under(f, k), win);

  // 숨은 유전자 알아내기. 무엇을 알아냈는지 창으로 보여 준다
  const unknown = f => Genes.KEYS.filter(k => !Core.knows(f, k));
  function test(f, after) {
    const s = S(), K = unknown(f); if (s.coin < Core.TEST) return toast(lackCoin(Core.TEST));
    s.coin -= Core.TEST; Core.reveal(f); Core.save(); Sound.good(); after && after();
    const H = K.filter(k => Core.hiddenOf(f, k) !== Genes.lead(f, k)), rest = K.length - H.length;
    const p = sheet(H.length ? `숨은 모습 ${H.length}가지를 찾았어요` : '숨긴 모습이 없어요', [el('div', { class: 'tank' }, View.picture(f, 330, 180)),
      H.length ? [el('div', { class: 'traits grid4' }, H.map(k => el('div', { class: 'trait hides' }, el('small', {}, L[k].label), Easy.trait(k, Core.hiddenOf(f, k)), el('span', { class: 'nm' }, Easy.called(k, Core.hiddenOf(f, k)))))), el('p', { class: 'center' }, '겉에는 안 보여도 새끼에게 나올 수 있어요')] : el('p', { class: 'center' }, '겉에 보이는 모습만 새끼에게 물려줘요'),
      H.length && rest ? el('p', { class: 'muted center' }, `나머지 ${rest}곳은 보이는 모습 그대로예요`) : null], { ic: 'dna', foot: [btn('좋아요', () => p.close())], onclose: after }); BookArt.watch(p.box);
  }
  const testBtn = (f, after, cls = 'wide', who) => unknown(f).length ? btn(who ? el('span', { class: 'gtest' }, el('span', {}, sexMark(f), el('b', {}, nameOfFish(f))), el('span', { class: 'row' }, `? 알아내기 · ${Core.TEST}코인`)) : el('span', { class: 'row' }, `숨은 모습 ? 알아내기 · ${Core.TEST}코인`), () => test(f, after), cls) : null;

  // 베타 정보의 유전자 탭
  function tab(f, own, redraw) {
    const box = k => el('button', { type: 'button', class: 'gpair', 'aria-label': `${L[k].label}. 우성 순서 보기`, onclick: () => { Sound.tap(); one(k, f); } }, el('small', {}, L[k].label), parent(f, k)), dull = k => plain(k, lookOf(f, k)) && !(Core.knows(f, k) && !COD[k] && Core.hiddenOf(f, k) !== Genes.lead(f, k));
    const A = Genes.KEYS.filter(k => !dull(k)), B = Genes.KEYS.filter(dull);
    return [own ? testBtn(f, redraw) : null, el('div', { class: 'gpairs' }, A.map(box)),
      Easy.fold('? 는 무엇인가요', '베타는 모습마다 유전자가 둘이에요. 하나는 겉에 보이고, 하나는 숨어 있어요. 새끼에게는 둘 중 하나가 가요. ? 는 숨은 쪽을 아직 모른다는 뜻이에요. 새끼를 낳아 보면 저절로 알게 되기도 해요.'),
      B.length ? el('details', {}, el('summary', { class: 'muted' }, `평범한 형질 ${B.length}개`), el('p', { class: 'muted' }, '눈에 띄는 점이 없어 따로 모았어요.', B.some(k => !Core.knows(f, k)) ? ' ? 에는 다른 모습이 숨어 있을 수도 있어요.' : null), el('div', { class: 'gpairs', style: 'margin-top:8px' }, B.map(box))) : null];
  }

  // ---------- 교배 창의 짝 견주기 ----------
  // 지금까지 아는 것만으로 셈한다. 숨은 쪽을 모르면 가능한 모든 경우에서 가장 적을 때와 많을 때를 함께 낸다
  // raw: 귀한 형질이 절반만 나오는 것을 빼고 우열만 볼 때
  function odds(a, b, k, raw) {
    const A = Core.awake(a), B = Core.awake(b), lows = {}, tops = {}, pairs = (f, x) => COD[k] ? [x.g[k]] : (Core.knows(f, k) ? [Core.hiddenOf(x, k)] : Core.candidates(x, k).map(i => L[k].a[i][0])).map(h => [Genes.lead(x, k), h]);
    const all = pairs(a, A).flatMap(p => pairs(b, B).map(q => { const m = {}; for (const x of p) for (const y of q) for (const [g, h, w] of raw ? [[x, y, 1]] : Genes.births(k, x, y)) { const v = show(k, g, h); m[v] = (m[v] || 0) + .25 * w; } return m; }));
    for (const v of new Set(all.flatMap(Object.keys))) { lows[v] = Math.min(...all.map(m => m[v] || 0)); tops[v] = Math.max(...all.map(m => m[v] || 0)); }
    return Object.keys(lows).map(v => ({ v: COD[k] ? +v : v, lo: lows[v], hi: tops[v] })).sort((x, y) => y.lo - x.lo || y.hi - x.hi);
  }
  // 겉에 보이는 둘 가운데 우성인 쪽. 'a', 'b', 섞이면 'mix', 같으면 ''
  function winner(a, b, k) {
    const va = lookOf(a, k), vb = lookOf(b, k); if (va === vb) return ''; if (COD[k] || k === 'met' || Genes.twin(k, Genes.lead(a, k), Genes.lead(b, k))) return 'mix';
    const x = Genes.lead(a, k), y = Genes.lead(b, k), o = Genes.over(k, x, y); if (va !== x || vb !== y || ![x, y].includes(o)) return 'mix';
    if (k === 'finp' && odds(a, b, k, 1).find(q => q.v === o).lo < .5) return '';   // 짝이 숨긴 무늬와 함께 보일 수 있어 절반이 안 된다
    return odds(a, b, k, 1).find(q => q.v === o).hi < .5 ? 'mix' : o === x ? 'a' : 'b';   // 짝이 크라운을 숨기고 있으면 우성인 꼬리도 섞여 버린다
  }
  const pc = p => Math.round(p * 100), say = o => o.lo === o.hi ? `${pc(o.lo)}%` : `${pc(o.lo)}~${pc(o.hi)}%`;
  // 새끼 네 마리. 부모의 유전자 둘씩이 만나는 경우가 넷이라 확률은 4분의 몇이고, 절반만 나오는 귀한 형질이 끼면 8분의 몇이라 여덟 마리로 그린다. 지금 아는 것만으로 꼭 나오는 만큼만 그리고 나머지는 ?로 남긴다
  const herd = (a, b, k) => odds(a, b, k).some(o => o.lo * 4 % 1) ? 8 : 4;
  function four(a, b, k, N = herd(a, b, k)) {
    const G = odds(a, b, k).filter(o => o.lo > 0).map(o => [o.v, Math.round(o.lo * N)]), left = N - G.reduce((n, g) => n + g[1], 0); if (left > 0) G.push([null, left]); return G;
  }
  // 알비노는 검은 색소를 못 만들어, 어두운 색 유전자를 받아도 옅게 보인다(Genes.traits). 이 자리만 셈한 수와 실제 모습이 달라지는 까닭을 말한다. 숨은 알비노를 아직 모르면 말하지 않는다
  const PALE = { pig: ['black', 'choco', 'violet', 'melano'], finc: ['black'], tone: ['deep'], scale: ['pine'], face: ['mask'] };
  function pale(a, b, k) {
    if (!PALE[k] || !odds(a, b, k).some(o => o.lo > 0 && PALE[k].includes(o.v))) return null; const n = Math.round((odds(a, b, 'iris').find(o => o.v === 'albino') || { lo: 0 }).lo * 4);
    return n ? el('p', { class: 'muted center gpale' }, n > 3 ? '새끼가 모두 알비노라 어두운 색은 옅게 보여요' : `넷 가운데 ${['', '하나', '둘', '셋'][n]}쯤은 알비노라 어두운 색이 옅게 보여요`) : null;
  }
  const kidName = (k, v) => v === null ? '아직 몰라요' : Easy.called(k, v);
  const kids = (k, G) => el('div', { class: 'gfour' }, G.map(([v, n]) => el('div', { class: 'gkid' + (v === null ? ' q' : ''), style: `grid-column:span ${Math.min(n, 4)};--n:${Math.min(n, 4)}` }, Array.from({ length: n }, () => v === null ? el('span', { class: 'gthumb' }, '?') : thumb(k, v)), el('span', { class: 'gnm' }, el('span', {}, kidName(k, v)), el('b', {}, `${n}마리`)))));
  const heard = (a, b, k) => `새끼 ${herd(a, b, k) > 4 ? '여덟' : '네'} 마리면 ${four(a, b, k).map(([v, n]) => `${kidName(k, v)} ${n}마리`).join(', ')}`;
  function duo(a, b, k) {                                         // 부모 둘과 새끼 네 마리
    const w = winner(a, b, k);
    return [el('div', { class: 'gparents' }, parent(a, k, w === 'a'), parent(b, k, w === 'b')), el('p', { class: 'gfourhead' }, icon('down'), `새끼 ${herd(a, b, k)}마리면 보통`, w === 'mix' ? el('small', {}, '둘이 섞여요') : null), kids(k, four(a, b, k)), scarce(a, b, k)];
  }
  // 지금 아는 것만으로 나올 것이 확실한 귀한 형질을 말한다. 숨은 것은 새지 않는다
  const half = (k, L) => L.length ? el('p', { class: 'muted center' }, `${josa(L.map(v => Easy.called(k, v)).join(', '), '은', '는')} 귀해서 절반만 나와요`) : null;
  const scarce = (a, b, k) => half(k, odds(a, b, k).filter(o => o.lo > 0 && Genes.shy(k, o.v)).map(o => o.v));
  const row = (a, b, k, small) => el('button', { type: 'button', class: 'gduo' + (small ? ' small' : ''), 'aria-label': `${L[k].label}. ${heard(a, b, k)}. 눌러서 자세히 보기`, onclick: () => { Sound.tap(); one(k, a, b); } }, el('b', { class: 'glabel' }, L[k].label, icon('right')), small ? kids(k, four(a, b, k)) : duo(a, b, k));
  // 접힌 유전 정보. 접혀 있을 때는 아직 모르는 곳의 수만 보인다. 펴 둔 것은 짝을 바꿔도 그대로다
  let spread = false;
  function fold(a, b, redraw, more) {                              // more: 펴면 맨 아래에 붙는 것
    if (!a || !b || !S().broods) return null;                     // 첫 교배는 가볍게
    const box = el('div', { class: 'gfold' }), n = rows(a, b).filter(k => !COD[k]).reduce((n, k) => n + [a, b].filter(f => !Core.knows(f, k)).length, 0);
    const show = () => box.replaceChildren(...[el('button', { type: 'button', class: 'gbrief', 'aria-expanded': String(spread), 'aria-label': `유전 정보 ${spread ? '접기' : '펴기'}${n ? `. 아직 모르는 곳 ${n}` : ''}`, onclick: () => { Sound.tap(); spread = !spread; show(); const v = box.closest('.in'); v && BookArt.watch(v); } },
      el('span', { class: 'gftop' }, pict('dna'), el('b', {}, '유전 정보'), n ? el('span', { class: 'gfq' }, el('b', {}, '?'), `${n}곳`) : null, icon('down'))), spread ? couple(a, b, redraw) : null, spread ? more : null].filter(Boolean)); show(); return box;
  }
  const rows = (a, b) => Genes.KEYS.filter(k => ['tail', 'pig'].includes(k) || [a, b].some(f => !plain(k, lookOf(f, k)) || Core.knows(f, k) && !COD[k] && Core.hiddenOf(f, k) !== Genes.lead(f, k)));   // 견줄 자리. 둘 다 보통인 것은 뺀다
  function couple(a, b, redraw) {
    const first = ['tail', 'pig'], rest = rows(a, b).filter(k => !first.includes(k)).sort((x, y) => (winner(b, a, x) ? 0 : 1) - (winner(b, a, y) ? 0 : 1));
    const who = f => el('span', {}, sexMark(f), snug(el('b', {}, nameOfFish(f))));
    const box = el('div', { class: 'gcouple' }, el('div', { class: 'gmhead' }, who(a), who(b)), first.map(k => row(a, b, k)), pale(a, b, 'pig'), first.some(k => /^[ab]$/.test(winner(a, b, k))) ? el('p', { class: 'row gsay' }, el('b', { class: 'dom' }, '우성'), '둘이 만나면 겉으로 보이는 쪽') : null,
      rest.length ? el('details', { class: 'pmore', ontoggle: () => { const v = box.closest('.in'); v && BookArt.watch(v); } }, el('summary', {}, `다른 모습 ${rest.length}가지`), [4, 8].map(N => { const R = rest.filter(k => herd(a, b, k) === N); return R.length ? [el('p', { class: 'gfourhead' }, `새끼 ${N}마리면 보통`), R.map(k => row(a, b, k, 1))] : null; })) : null, el('div', { class: 'gtests' }, [a, b].filter(f => !f.family).map(f => testBtn(f, redraw, 'sub', 1)))); return box;
  }

  // ---------- 우성 순서 ----------
  const sum = (k, x, y, note) => el('div', { class: 'gsum' }, cell(k, pure(k, x)), el('i', {}, '+'), cell(k, pure(k, y)), el('i', {}, '='), cell(k, show(k, x, y), null, 'strong'), note ? el('p', { class: 'muted center' }, note) : null);
  const locked = (n, text) => el('p', { class: 'row muted glock' }, icon('lock'), `${text} 공부 ${n}단계에서 열려요`);
  function order(k, mine) { const L = genesOf(k).filter(id => Genes.shy(k, id)); return [ranks(k, mine), half(k, L)]; }
  function ranks(k, mine = []) {
    const G = genesOf(k), [x, y] = [G[0], G[G.length - 1]];
    if (COD[k] || k === 'met') return [el('p', {}, '둘이 만나면 섞여요'), sum(k, x, y)];
    if (G.length === 2) return [el('p', {}, el('b', { class: 'dom' }, '우성'), ` ${josa(Genes.nameOf(k, x), '은', '는')} 하나만 있어도 보여요`), sum(k, x, y), el('p', {}, `${josa(Genes.nameOf(k, y), '은', '는')} 둘이 모여야 보여요`), sum(k, y, y)];
    return [el('p', {}, '둘이 만나면 작은 번호가 겉에 보여요'), k === 'tail' ? sum(k, 'veil', G[G.length - 1]) : sum(k, x, y), el('div', { class: 'traits grid4 gladder' }, G.map((id, i) => { const c = cell(k, id, null, mine.includes(id) ? 'strong' : ''); if (k === 'tail') Alike.link(c, id); c.append(el('b', { class: 'badge num' }, i + 1)); return c; })),
      k === 'tail' ? [el('p', { class: 'muted center' }, '꼬리를 누르면 비슷한 꼬리와 견줘 볼 수 있어요'), el('p', {}, '크라운테일만은 번호와 다르게 섞이기도 해요'), sum(k, 'crown', 'half'), sum(k, 'crown', 'veil')] : k === 'finp' ? [el('p', {}, '이 짝들은 한 마리에 두 무늬가 함께 보여요'), el('div', { class: 'traits' }, Genes.DUO.map(d => cell(k, d.join('+'))))] : null];
  }
  const DEMO = { tail: ['ear', 'n', 'd'], shape: ['scale', 'n', 'pine'], color: ['pig', 'red', 'yellow'], shine: ['bl', 'B', 'b'], pattern: ['pat', 'solid', 'dragon'] };
  function family(id) {                                           // 같은 것을 숨긴 부모와 새끼 넷
    const [k, x, y] = DEMO[id], v = show(k, x, y), p = () => seat(k, v, COD[k] ? both(Genes.nameOf(k, x), Genes.nameOf(k, y)) : veiled(k, y)), G = []; for (const q of [[x, x], [x, y], [y, x], [y, y]].map(q => show(k, ...q))) { const g = G.find(g => g[0] === q); g ? g[1]++ : G.push([q, 1]); }
    return [el('div', { class: 'gmhead' }, el('b', {}, '아빠'), el('b', {}, '엄마')), el('div', { class: 'gparents' }, p(), p()), el('p', { class: 'gfourhead' }, icon('down'), '새끼 4마리면 보통'), kids(k, G), el('p', { class: 'center' }, `새끼 넷 가운데 하나쯤 ${Easy.called(k, pure(k, y))} (25%)`)];
  }
  function one(k, ...F) {                                         // 자리 하나의 우성 순서. 교배 창과 유전자 탭에서 누르면 열린다
    const ok = level(k) >= 2, away = () => { sheets.slice().forEach(q => q.close()); Book.study(); }, t = STUDY.find(t => t.id === Core.topicOf(k));
    const two = F.length === 2, unk = two && four(...F, k).some(g => g[0] === null);
    const top = two ? [el('div', { class: 'gcouple' }, el('div', { class: 'gmhead' }, F.map(f => el('span', {}, sexMark(f), snug(el('b', {}, nameOfFish(f)))))), duo(...F, k)), pale(...F, k), unk ? el('p', { class: 'center' }, el('b', { class: 'gq' }, '?'), ' 부모의 숨은 모습을 알면 채워져요') : null,
      level(k) >= 3 ? el('p', { class: 'gkids' }, odds(...F, k).filter((o, i) => o.lo > 0 || i < 4).slice(0, 6).map(o => el('span', { class: 'gout' }, Easy.called(k, o.v), el('b', {}, say(o))))) : null, el('h3', {}, '우성 순서')] : null;
    const p = sheet(two ? L[k].label : `${L[k].label}의 우성 순서`, [top, ok ? order(k, F.map(f => Genes.lead(f, k))) : [locked(2, `${t.name}`), el('p', {}, '교배 창에서는 두 베타 가운데 우성인 쪽을 바로 볼 수 있어요. 공부하면 모든 모습의 순서가 열려요.')]], { ic: 'dna', foot: ok ? null : [btn('공부하러 가기', away)] }); BookArt.watch(p.box);
  }

  // ---------- 유전 지도 ----------
  const STEP = ['모습', '우성 순서', '새끼 확률', '숨은 유전자'];
  function topic(t) {
    const n = Core.studyLevel(t.id), K = Genes.KEYS.filter(k => Core.topicOf(k) === t.id);
    if (!K.length) return [side(t.id), t.levels.slice(0, n).map(x => el('p', { class: 'note' }, x))];
    return [el('div', { class: 'gsteps' }, STEP.map((x, i) => el('button', { type: 'button', class: i < n ? 'on' : '', onclick: e => { Sound.tap(); if (i >= n) return toast(`${josa(t.name, '을', '를')} 더 공부하면 열려요`); const v = e.currentTarget.closest('.in'), to = v.querySelector(['.gbox', '.gbox', '.gkidbox', '.gdone'][i]); to && v.scrollTo({ top: to.offsetTop - v.offsetTop - 8, behavior: 'smooth' }); } }, icon(i < n ? 'check' : 'lock'), x))),
      K.map(k => el('section', { class: 'gbox' }, el('h3', {}, L[k].label), n >= 2 ? order(k) : el('div', { class: 'traits grid4' }, (COD[k] ? COD[k].map((_, i) => i) : L[k].a.map(x => x[0])).sort((a, b) => Easy.called(k, a).localeCompare(Easy.called(k, b))).map(v => cell(k, v))))),
      n < 2 ? locked(2, '우성 순서는') : null, n >= 3 ? el('section', { class: 'gbox gkidbox' }, el('h3', {}, '새끼 확률'), family(t.id)) : n === 2 ? locked(3, '새끼 확률은') : null, n >= 4 ? el('p', { class: 'note row gdone' }, icon('eye'), '이제 내 베타의 숨은 유전자가 바로 보여요') : null, Easy.fold('글로 읽기', ...t.levels.slice(0, n))];
  }
  function side(id) {                                             // 유전자가 없는 주제의 그림
    if (id === 'nature') return BookArt.critter(FIELD.critters[0], false, 330, 170);
    if (id === 'mutation') return el('div', { class: 'gsum' }, cell('pig', 'red'), el('i', {}, '+'), cell('pig', 'red'), el('i', {}, '='), cell('pig', 'violet', '아주 가끔', 'strong'));
    return el('div', { class: 'tank gnight' }, BookArt.card({ id: 'gnight', name: '달빛 베타', need: { pig: 'clear', tail: 'half' } }, BookArt.sampleOf({ id: 'gnight', need: { pig: 'clear', tail: 'half' } }), 330, 190));
  }
  function map(id) {
    let at = id || (STUDY.find(t => Core.studyLevel(t.id)) || {}).id; if (!at) return; const tabs = el('div', { class: 'tabs', role: 'tablist' }), p = sheet('유전 지도', [], { full: true, tabs, ic: 'map' });
    const draw = () => {
      tabs.replaceChildren(...STUDY.map(t => { const on = Core.studyLevel(t.id) > 0; return el('button', { type: 'button', role: 'tab', class: 'fchip', 'aria-pressed': String(at === t.id), 'aria-label': on ? t.name : `${t.name}. 아직 공부하지 않았어요`, onclick: () => { Sound.tap(); if (!on) return toast(`${josa(t.name, '을', '를')} 공부하면 열려요`); at = t.id; draw(); p.box.scrollTop = 0; } }, on ? null : icon('lock'), t.name); }));
      p.fill(topic(STUDY.find(t => t.id === at))); BookArt.watch(p.box);
    }; draw(); const on = tabs.querySelector('[aria-pressed=true]'); if (on) tabs.scrollLeft += on.getBoundingClientRect().left - tabs.getBoundingClientRect().left - 16;   // 고른 칸이 옆으로 밀려 안 보이지 않게
  }

  // ---------- 모험 기록: 집 잃은 베타의 색과 무늬 ----------
  const STAMP = { pig: id => 'color:' + Genes.nameOf('pig', id), pat: id => 'pat:' + id, tail: id => 'tail:' + id + '1' };
  function wild() {
    const s = S(), G = ['pig', 'pat', 'tail'].map(k => [k, Genes.chances(k, s.wildPop[k]).map((n, i) => [L[k].a[i][0], n]).filter(([id]) => id !== 'native').sort((a, b) => b[1] - a[1])]), lack = (k, id) => !s.stamps[STAMP[k](id)];
    const count = n => n >= .01 ? `${Math.round(n * 100)}마리` : '아주 드묾';
    const p = sheet('모험 기록', [el('p', {}, '모험에서 만나는 집 잃은 베타의 색과 무늬'), el('p', { class: 'note row' }, pict('boat'), el('b', {}, '베타 100마리를 만났을 때 나오는 수')), 
      G.map(([k, A]) => [el('h3', {}, L[k].label), el('div', { class: 'traits grid4 wildpop' }, A.map(([id, n]) => el('div', { class: 'trait' }, Easy.trait(k, id), lack(k, id) ? isNew() : null, el('span', { class: 'nm' }, Easy.called(k, id)), el('b', {}, count(n)), meter(n, 1))))]), Easy.more('계절이 바뀔 때마다 만나는 베타의 색도 조금씩 변해요.')]); help(p, G.some(([k, A]) => A.some(([id]) => lack(k, id))) && [isNew(), '도감에 아직 없는 형질']); BookArt.watch(p.box);
  }
  return { tab, fold, couple, odds, winner, pale, order, one, map, wild, test, isNew, newKey, stampName, help };
})();
