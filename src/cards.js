// 도감의 카드책: 할머니의 카드, 베타 카드, 환상의 카드, 내 카드. 카드 한 장의 모습과 크게 보기, 뒤집히는 장면
// 책은 담을 것이 생긴 날부터 하나씩 꽂힌다. 한 권뿐이면 표지를 거치지 않고 바로 펼친다
// 틀 그림: art/ui/wc-cards.webp (한 줄에 넷, 두 줄. 차례는 FRAME). 표지와 카드 조각: wc-covers.webp. 만드는 법: 합치기/수집카드/원본/자르기.py
// S.cards, S.diary, S.myth, S.strain, S.novelSeen, S.breedNames를 그대로 읽는다. 내가 만들고 꾸민 카드만 S.deck에 있다(cardkit.js)
const Cards = (() => {
  const S = () => Core.S, FRAME = ['t1', 't2', 't3', 't4', 'granny', 'myth', 'back', 'gback'], thaw = g => Core.dress({ ...g }, { x: g.x || { wild: [0, 0], nov: [0, 0] }, cared: S().day, name: g.name });
  const RARE = ['', '만나기 쉬운 카드', '드문 카드', '귀한 카드', '아주 귀한 카드'];
  const stars = c => c.star;                                       // 별은 카드마다 정해 둔다(data/breeds.js). 그 모습인 베타의 등급도 여기서 나온다
  const dots = n => n ? el('span', { class: 'cstars', role: 'img', 'aria-label': `별 ${n}개. ${RARE[n]}` }, Array.from({ length: n }, () => el('i', { class: 'pict p-star' }))) : null;

  // ---------- 카드 한 장 ----------
  // look: 틀 이름, pic: 창에 들어갈 그림 자리, name, text(크게 볼 때 아래 칸), star, no: 아직 못 만남, veil: 덮인 조각 번호들
  function face(x, big) {
    return el('div', { class: `ccard f-${x.look}` + (big ? ' big' : '') + (x.no ? ' no' : '') + (x.star > 2 || x.look === 'myth' ? ' holo' : ''), role: 'img', 'aria-label': [x.name, x.star ? `별 ${x.star}개` : '', x.no ? '아직 못 만난 카드' : ''].filter(Boolean).join(', ') },
      el('div', { class: 'cwin' }, x.bg, x.pic), el('i', { class: 'cframe' }), el('span', { class: 'ctop' }, big ? dots(x.star) : null), el('span', { class: 'cname' }, big ? el('b', {}, x.name) : dots(x.star)), el('span', { class: 'cfoot' }, big ? x.text : el('b', {}, x.name)),
      x.on, x.no ? null : el('i', { class: 'cglint' }), (x.veil || []).map(i => el('i', { class: `cveil v${i}` + (x.fresh && x.fresh.includes(i) ? ' off' : '') })));
  }
  // 뒷면에서 앞면으로 한 번 뒤집힌다
  const turn = x => el('div', { class: 'cturn' }, face(x, true), el('i', { class: 'cback' + (x.look === 'granny' ? ' g' : '') }));
  // 크게 본 카드는 손가락을 따라 살짝 기울고 빛이 흐른다
  function tilt(e) {
    const c = e.querySelector('.ccard'), move = v => { const r = e.getBoundingClientRect(), x = Math.max(0, Math.min(1, (v.clientX - r.x) / r.width)), y = Math.max(0, Math.min(1, (v.clientY - r.y) / r.height)); c.classList.add('held'); c.style.setProperty('--x', x.toFixed(3)); c.style.setProperty('--y', y.toFixed(3)); }, rest = () => { c.classList.remove('held'); c.style.removeProperty('--x'); c.style.removeProperty('--y'); };
    e.addEventListener('pointerdown', move); e.addEventListener('pointermove', move); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) e.addEventListener(k, rest); return e;
  }
  const hold = x => tilt(el('div', { class: 'cstage' }, face(x, true)));
  const cell = (x, fn, more = {}) => el('button', { type: 'button', class: 'ccell', 'aria-label': more.full || x.name, onclick: () => { Sound.tap(); fn(); } }, face(x), more.badge != null ? el('b', { class: 'badge' }, more.badge) : null, more.dot ? el('i', { class: 'dot' }) : null, more.say ? el('small', {}, more.say) : null, more.under);
  const rewatch = () => BookArt.watch(sheets.at(-1) ? sheets.at(-1).box : document.body);
  // page(칸)은 [카드, 아래에 둘 것들]. L이 있으면 옆 칸으로 넘겨 본다(ui.js leaf)
  function view(title, page, x, L) { const body = y => { const [c, ...under] = page(y); return [hold(c), ...under]; }, q = sheet(title, body(x), { onclose: () => { back(); rewatch(); } }), back = leaf(q, L, L ? L.indexOf(x) : -1, y => { q.fill(body(y)); BookArt.watch(q.box); }); BookArt.watch(q.box); return q; }

  // ---------- 베타 카드 ----------
  function betta(c, big) {
    const g = S().cards[c.id], f = g && thaw(g.g); return { look: 't' + stars(c), star: stars(c), no: !g, name: c.name, pic: BookArt.card(c, f || (big ? BookArt.sampleOf(c) : null), ...(big ? [330, 220] : [120, 80])), text: g ? c.text : '이런 새끼를 낳으면 얻어요' };
  }
  function bettaOpen(card, L) { view('베타 카드', c => {
    const g = S().cards[c.id], near = Easy.breed(c); near.querySelector(':scope > .tank').remove(); near.querySelector(':scope > b').remove(); if (g) near.querySelectorAll('.badge').forEach(b => b.remove());   // 그림과 이름은 카드에 있다
    return [betta(c, true), el('p', { class: 'center muted' }, RARE[stars(c)] + (g ? ` · ${g.day}일째에 만났어요` : '')), c.real ? el('p', { class: 'center muted' }, `실제 이름 : ${c.real}`) : null, near]; }, card, L);
  }

  // ---------- 할머니의 카드: 한 장이 세 조각이다 ----------
  const pieces = l => l.page.map((_, i) => i).filter(i => S().diary.pages.includes(l.id + i));
  function granny(l, big, fresh) {
    const d = S().diary, m = d.made[l.id], f = m && Core.byId(m.f), got = pieces(l), c = { id: 'legend:' + l.id, name: l.name, need: Object.fromEntries(l.look) };
    return { look: 'granny', name: !big && got.length < l.page.length ? '' : got.length || m ? l.name : '???', pic: el('div', { class: m ? '' : 'cdim' }, BookArt.card(c, f || BookArt.sampleOf(c), ...(big ? [330, 220] : [120, 80]))), text: m ? l.sub : '', veil: m ? [] : l.page.map((_, i) => i).filter(i => !got.includes(i) || fresh && fresh.includes(l.id + i)), fresh: fresh ? l.page.map((_, i) => i).filter(i => fresh.includes(l.id + i)) : [] };
  }
  function grannyOpen(card, L) { view('할머니의 카드', l => {
    const d = S().diary, m = d.made[l.id], got = pieces(l);
    return [granny(l, true), m ? el('p', { class: 'center' }, `할머니 : "${l.end}"`) : got.length === l.page.length ? el('p', { class: 'center' }, el('b', {}, '세 가지를 모두 지닌 아이를 낳아 보세요')) : null,
      el('div', { class: 'cclues' + (m ? '' : ' few') }, l.page.map((t, i) => got.includes(i) ? el('div', { class: 'row' }, el('div', { class: 'trait' }, Easy.trait(...l.look[i], 84, 62)), el('span', { class: 'grow' }, el('b', {}, l.key[i]), el('small', {}, `"${t}"`))) : el('div', { class: 'row lack' }, el('i', { class: 'pict p-piece' }), el('span', { class: 'grow' }, '아직 못 찾은 조각')))),
      got.length < l.page.length ? el('p', { class: 'muted center' }, '카드 조각은 모험, 유리 공방, 분수, 할머니의 뜰에 숨어 있어요.') : null]; }, card, L);
  }

  // ---------- 환상의 카드 ----------
  const met = id => ((S().myth || {}).met || {})[id];
  const myth = (id, big) => { const n = Genes.MYTH[id].name, on = met(id); return { look: 'myth', no: !on, name: on ? n : '???', pic: BookArt.stamp('myth:' + id, !on, n, ...(big ? [330, 220] : [120, 80])), text: on ? Myth.KIND[id].text : '아직 못 만난 아이' }; };

  // ---------- 내 카드: 내가 만든 카드, 이어 온 품종, 처음 태어난 변이, 전에 지은 이름. 꾸민 모습은 cardkit.js가 입힌다 ----------
  const bare = (id, g, name, look, text, big) => { const f = thaw(g); return { look, name, text, pic: BookArt.card({ id: 'mine:' + id, name }, { ...f, sex: '' }, ...(big ? [330, 220] : [120, 80])) }; };
  const own = (id, g, name, look, text, big) => Kit.wear(bare(id, g, name, look, text, big), Kit.of(id), thaw(g), big);
  const dress = (x, d, f) => Kit.wear(x, d, f, true);
  // 크게 보고 꾸민다. again은 책을 다시 그린다
  // 칸 하나는 [카드 값, 아래에 둘 것을 만드는 함수]
  function ownOpen(x, again, L) { const q = view('내 카드', y => { const [[id, g, name, look, text], under] = y; return [own(id, g, name, look, text, true), btn('꾸미기', () => { q.close(); Kit.edit(id, bare(id, g, name, look, text, true), thaw(g), () => { again(); ownOpen(y, again, L); }); }, 'wide'), ...under()]; }, x, L); return q; }
  const novels = () => Object.values(S().novel || {}).filter(n => (S().novelSeen || {})[n.id]);
  const strain = () => S().strain || {};

  // ---------- 카드책 ----------
  const BOOKS = {
    granny: { name: '할머니의 카드', on: () => Diary.open3(), n: () => [Object.keys((S().diary || {}).made || {}).length, Diary.LEGEND.length], dot: () => Diary.fresh() },
    betta: { name: '베타 카드', on: () => 1, n: () => [BREEDS.filter(c => S().cards[c.id]).length, BREEDS.length] },
    myth: { name: '환상의 카드', on: () => Myth.IDS.some(met), n: () => [Myth.IDS.filter(met).length, Myth.IDS.length], dot: () => (S().myth || {}).call },
    mine: { name: '내 카드', on: () => S().broods > 0 || Kit.mine().length || strain().now || (strain().done || []).length || novels().length || Object.keys(S().breedNames || {}).length, n: () => [Kit.mine().length + (strain().done || []).length + novels().length + Object.keys(S().breedNames || {}).length], dot: () => Kit.news() } };
  const list = () => Object.keys(BOOKS).filter(k => BOOKS[k].on());
  const tally = k => BOOKS[k].n().join('/');
  // 책장. go(책 이름)은 그 책을 펼친다
  const shelf = go => el('div', { class: 'cbooks' }, list().map(k => el('button', { type: 'button', class: 'cbook', 'aria-label': `${BOOKS[k].name}. ${tally(k)}장`, onclick: () => { Sound.page(); go(k); } }, el('span', { class: 'ccover b-' + k }, el('span', {}, tally(k))), BOOKS[k].dot && BOOKS[k].dot() ? el('i', { class: 'dot' }) : null, el('b', {}, BOOKS[k].name))));
  // 펼친 책. again은 다시 그리기, back이 있으면 책장으로 가는 단추를 둔다
  function pages(k, { again, back, count }) {
    const s = S(), [n, all] = BOOKS[k].n(), head = el('div', { class: 'chead' }, back ? el('button', { type: 'button', class: 'cgo', 'aria-label': '카드책 고르기', onclick: () => { Sound.page(); back(); } }, icon('left')) : null, el('h3', {}, BOOKS[k].name), all ? null : el('b', {}, `${n}장`)), grid = L => el('div', { class: 'cgrid' }, L);
    if (k === 'granny') {
      const d = Diary.look(), have = d.pages.length; return [head, el('div', { class: 'row count', role: 'img', 'aria-label': `카드 조각 ${have} / ${Diary.ALL.length}` }, el('i', { class: 'pict p-piece' }), el('div', { class: 'grow' }, meter(have, Diary.ALL.length)), el('b', {}, `${have}/${Diary.ALL.length}`)),
        grid(Diary.LEGEND.map(l => cell(granny(l, false, d.fresh), () => grannyOpen(l, Diary.LEGEND), { full: `${pieces(l).length ? l.name : '아직 모르는 카드'}. 조각 ${pieces(l).length} / 3`, badge: d.made[l.id] ? '✓' : `${pieces(l).length}/3`, say: d.made[l.id] || pieces(l).length === 3 ? null : pieces(l).length ? l.name : '???' }))), have < Diary.ALL.length ? el('p', { class: 'muted center' }, '카드 조각은 모험, 유리 공방, 분수, 할머니의 뜰에 숨어 있어요.') : null];
    }
    if (k === 'betta') return [head, count(n, all), grid(BREEDS.map(c => cell(betta(c), () => bettaOpen(c, BREEDS), { full: `${c.name}. 별 ${stars(c)}개. ${s.cards[c.id] ? '모은 카드' : '아직 못 만난 카드'}. ${Book.needText(c.need)}`, under: TraitPic.line(c.need) })))];
    if (k === 'myth') return [head, count(n, all), MythGarden.door(again), Myth.PART.flatMap(([t, say, ok]) => [el('h3', { class: 'part' }, t), el('p', { class: 'muted' }, say), grid(Myth.IDS.filter(ok).map(id => cell(myth(id), () => Myth.show(id, Myth.PART.flatMap(p => Myth.IDS.filter(p[2]))), { full: met(id) ? Genes.MYTH[id].name : `아직 못 만난 환상의 베타. 귀띔 : ${Myth.KIND[id].hint}`, say: met(id) ? null : Myth.KIND[id].hint, dot: (s.myth || {}).call === id })))])];
    const done = strain().done || [], N = novels(), names = Object.entries(s.breedNames || {}), part = (t, L) => L.length ? [el('h3', { class: 'part' }, t), grid(L)] : null;
    const row = [], one = (a, under, more = {}) => { const x = [a, under]; row.push(x); return cell(own(...a), () => ownOpen(x, again, row), { full: a[2], ...more }); }, made = Kit.mine();
    return [head, Strain.book(again), el('h3', { class: 'part' }, '내가 만든 카드'), grid([...made.map(c => one(['m' + c.id, c.g, c.name, 't1', ''], () => [el('p', { class: 'center muted' }, `${c.day}일째에 만들었어요`), btn('카드 빼기', async () => { if (!await ask(`${c.name} 카드를 뺄까요?`, '베타는 그대로 있고 카드만 없어져요.', '빼기')) return; Kit.drop(c); sheets.at(-1).close(); again(); }, 'sub wide')])),
        el('button', { type: 'button', class: 'ccell cplus', 'aria-label': '새 카드 만들기', onclick: () => { Sound.tap(); Kit.add(c => { again(); Kit.edit('m' + c.id, bare('m' + c.id, c.g, c.name, 't1', '', true), thaw(c.g), again); }); } }, el('span', {}, el('b', {}, '+'), '새 카드'))]),
      part('내 품종', done.map(y => one(['s' + y.day + y.name, y.g, y.name, 't4', `${y.gen}세대 만에 태어난 내 품종`], () => [el('div', { class: 'traits' }, Object.entries(y.need).map(([k, v]) => Easy.chip(k, v))), el('p', { class: 'center muted' }, `${y.from}일째부터 ${y.day}일째까지`)], { say: `${y.gen}세대` }))),
      part('처음 태어난 변이', N.map(v => one(['n' + v.id, s.novelSeen[v.id].g, v.name, 't3', v.dom ? '하나만 있어도 보여요' : '둘이 모이면 보여요'], () => [el('p', { class: 'center muted' }, `${v.day}일째 발견${v.from && s.novel[v.from] ? ` · ${s.novel[v.from].name}에서 발전` : ''}`)]))),
      part('내가 지은 이름', names.map(([b, v]) => one(['b' + b, v.g, v.name, 't2', b], () => [])))];
  }

  // ---------- 새 카드 ----------
  // 받은 것 한 줄. 창의 단추 바로 위(foot)에 두어 카드가 아무리 커도 내려보지 않고 보인다
  const got = L => el('div', { class: 'cgot' }, L.filter(Boolean).map(([ic, name, n]) => el('span', {}, typeof ic === 'string' ? pict(ic) : ic, name ? el('span', {}, name) : null, n ? el('b', {}, n) : null)));
  const gift = c => [Easy.decor(c.decor, 40), Core.decorOf(c.decor).name, '+1'];
  function deal(L) {                                              // 두 장까지는 한 장씩 뒤집고, 더 많으면 한 창에 모아 보여 준다
    const c = L[0]; if (!c) return; if (L.length > 2) return void many(L); Sound.big(); const p = sheet('새 카드', [el('div', { class: 'cfresh' }, el('div', { class: 'cstage' }, turn(betta(c, true))))], { tap: 1, foot: [got([['coin', null, '+100'], c.decor && gift(c)]), btn('좋아요', () => p.close(), 'wide')], onclose: () => deal(L.slice(1)) }); BookArt.watch(p.box);
  }
  function many(L) {
    Sound.big(); const D = L.filter(c => c.decor), p = sheet(`새 카드 ${L.length}장`, [el('div', { class: 'cgrid' }, L.map(c => cell(betta(c), () => bettaOpen(c, L), { under: c.decor ? got([gift(c).slice(0, 2)]) : null })))], { tap: 1, foot: [got([['coin', null, `+${(L.length * 100).toLocaleString()}`], D.length && ['plant', '장식', `+${D.length}`]]), btn('좋아요', () => p.close(), 'wide')] }); BookArt.watch(p.box);
  }
  // 이 아이의 등급과 값이 나온 까닭: 가장 가까운 카드와 별, 그 위에 값을 더해 주는 희귀 형질. 누르면 그 카드를 본다
  function near(f) {
    if (f.family || f.myth) return null; const n = Genes.near(f), far = Genes.tier(f) > n.tier; if (far && !n.extra.length && !n.clash.length) return null;   // 먼 야생 종은 카드가 아니라 종으로 등급이 정해진다
    const called = ([k, v]) => k === 'ear' ? Genes.earName(f) : k === 'met' ? '금속광' : Genes.nameOf(k, v) + (k === 'finp' || k === 'finc' ? ' 지느러미' : ''), more = [...n.extra.map(x => el('span', {}, called(x), el('b', {}, `+${x[2]}`))), ...n.clash.map(x => el('span', { class: 'cclash' }, `${called(x)}, ${called(x.slice(2))} 겹침`, el('b', {}, `-${x[4]}`)))];
    const list = more.length ? el('small', { class: 'cextra' }, more) : null; if (far || !n.card) return el('div', { class: 'note row cnear' }, pict('card'), el('span', { class: 'grow' }, far ? '희귀한 형질' : '도감에 닮은 카드가 없어요', list));
    const row = [pict('card'), el('span', { class: 'grow' }, el('b', {}, n.card.name), list), dots(n.card.star)], label = `${n.card.own ? '내 품종' : '닮은 카드'} ${n.card.name}, 별 ${n.card.star}개. ${n.extra.map(x => `${called(x)} 덤 ${x[2]}코인`).join(', ')}${n.clash.length ? `. 안 어울리게 겹쳐 ${n.clash.reduce((a, x) => a + x[4], 0)}코인 뺌` : ''}`;
    return n.card.own ? el('div', { class: 'note row cnear', 'aria-label': label }, row) : el('button', { type: 'button', class: 'note row cnear', 'aria-label': label, onclick: () => { Sound.tap(); bettaOpen(n.card); } }, row);
  }
  // 등급의 기준이 바뀐 판을 처음 열 때 한 번. 이미 키우는 아이가 채우는 새 카드도 함께 준다
  function regrade() {
    const s = S(), told = s && s.regrade; if (!s || !told && s.cardN === BREEDS.length) return; if (sheets.length) return void setTimeout(regrade, 900); delete s.regrade; s.cardN = BREEDS.length; const L = [...s.fish, ...(s.aqua ? Aqua.all() : [])].flatMap(f => Core.record(f).cards); Core.save(); if (!told) { if (L.length) { deal(L); Home.ui(); } return; }   // 카드만 늘어난 판: 안내 없이 새 카드만 건넨다
    const step = (n, i) => el('div', { class: 'row' }, el('span', { class: 'tier t' + (i + 1) }, n), dots(i + 1)), p = sheet('베타 등급이 바뀌었어요', [el('p', { class: 'center' }, el('b', {}, '카드에 가까울수록 귀한 베타예요')), el('div', { class: 'cgrades' }, Genes.TIERS.slice(1).map(step)), el('p', { class: 'center muted' }, '희귀한 형질이 있으면 값이 오르고, 안 어울리게 겹치면 내려요. 키우던 베타도 새 등급이 됐어요.')], { foot: [btn('좋아요', () => p.close(), 'wide')], onclose: () => { deal(L); Home.ui(); } });
  }
  // 책마다 펼치면 먼저 보이는 카드의 그림(book.js가 미리 그린다)
  const first = n => list().flatMap(k => k === 'betta' ? BREEDS.slice(0, n).map(c => () => betta(c).pic) : k === 'granny' ? Diary.LEGEND.map(l => () => granny(l, false).pic) : k === 'myth' ? Myth.PART.flatMap(p => Myth.IDS.filter(p[2])).slice(0, n).map(id => () => myth(id).pic) : []);
  return { first, got, near, regrade, dress, stars, face, turn, hold, betta, granny, myth, shelf, pages, list, deal, BOOKS };
})();
