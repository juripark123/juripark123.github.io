// 손주 소식: 떠나보낸 베타가 새집에서 새끼를 보면 안부 편지로 사진이 온다. 넷 가운데 한 마리를 골라 이름을 지어 주거나 우리집으로 데려온다
// 이름을 지어 준 아이는 그 집에서 대를 이어 다음 소식(증손주)을 보내온다. 기한이 없고, 안 골라도 잃는 것은 없다. 새끼는 실제 교배와 같은 유전 규칙(Core.litter)으로 태어난다
// 저장: S.grand = { q: [{ f: 부모 id, home, to, d: 몇 대째, due }], last: 마지막 소식 날 }. 편지(S.mail)에는 kids, mate, d, own(고른 아이 id), came(우리집으로 왔으면 1)이 붙는다
const Grand = (() => {
  const S = () => Core.S, R = Math.random, pick = a => a[R() * a.length | 0], WAIT = 6, MAX = 8, SHOW = 4, COIN = 20;
  const KIN = ['손주', '증손주', '고손주'], word = m => KIN[m.d] || '먼 손주';
  // 이 기능이 없던 저장은 이미 받은 편지의 아이들부터 차례로
  const D = () => S().grand = S().grand || { q: (S().mail || []).filter((m, i, a) => a.findIndex(x => x.f === m.f) === i).slice(-4).map((m, i) => ({ f: m.f, home: m.home, to: m.to, d: 0, due: S().day + 1 + i * WAIT })), last: -9 };
  const fit = f => f && !f.myth && !f.family;
  function wait(m, d = 0, f = m.f) { const q = D().q; if (!fit(Core.byId(f)) || q.some(x => x.f === f)) return; if (q.length >= MAX) { const i = q.findIndex(x => !x.d); if (i < 0) return; q.splice(i, 1); } q.push({ f, home: m.home, to: m.to, d, due: S().day + 7 + (R() * 5 | 0) }); }
  // 짝: 야생 종은 같은 종끼리만. 그 밖에는 꼬리가 다른 아이를 만나 새끼들의 모습이 갈린다
  function mateOf(f, not) {
    const sex = f.sex === 'm' ? 'f' : 'm', kin = Genes.farOf(f) || Genes.species(f); let m = null; for (let i = 0; i < 12; i++) { m = kin ? Core.wildKin(kin, sex) : Core.wildFish(sex, true); if (!Genes.apart(f, m) && (kin || Genes.traits(m).tail !== Genes.traits(f).tail)) break; }
    if (Genes.apart(f, m)) return null; m.name = pick(Core.NAMES.filter(n => !not.includes(n))); return m;
  }
  const LOOK = { tail: 3, pig: 2, si: 2, pat: 2, met: 1, bl: 1, dbl: 1, ear: 1, scale: 1, finp: 1, finc: 1 }, near = (a, b) => { const x = Genes.traits(a), y = Genes.traits(b); return Object.entries(LOOK).reduce((n, [k, v]) => n + (String(x[k]) === String(y[k]) ? v : 0), 0); };
  // 여덟 마리 가운데 우리 아이를 가장 닮은 둘과 나머지에서 둘을 찍어 보낸다
  function litter(f, mate) {
    const [a, b] = f.sex === 'm' ? [f, mate] : [mate, f], L = Core.litter(a, b, 8).sort((x, y) => near(y, f) - near(x, f)), far = L.slice(2), two = [...L.slice(0, 2)]; while (two.length < SHOW && far.length) two.push(far.splice(R() * far.length | 0, 1)[0]);
    return two.map(k => [R(), k]).sort((x, y) => x[0] - y[0]).map(([, k]) => ({ ...Core.slim(k), temper: k.temper }));
  }
  // 아침마다 mail.js가 부른다. 소식이 있으면 편지에 담을 것을 돌려준다
  function morning() {
    const s = S(), g = D(); g.q = g.q.filter(q => fit(Core.byId(q.f)) && !s.fish.some(f => f.id === q.f)); if (s.day - g.last < WAIT) return null;
    const q = g.q.filter(q => q.due <= s.day).sort((a, b) => b.d - a.d || a.due - b.due)[0]; if (!q) return null; g.q.splice(g.q.indexOf(q), 1);
    const f = Core.byId(q.f), m = mateOf(f, [f.name, ...s.fish.map(x => x.name)]); if (!m) return null; g.last = s.day; return { f: q.f, name: f.name || '', to: q.to, home: q.home, day: s.day, temper: f.temper || 'calm', a: 0, trick: '', love: 0, gift: '', read: 0, d: q.d, mate: Core.slim(m), kids: litter(f, m) };
  }
  const keep = f => { if (!Core.byId(f.id)) S().past[f.id] = { ...f, poss: {}, met: S().day }; };
  // 오래된 편지를 지울 때: 고르지 않았어도 가계도에는 한 마리가 남는다
  const file = m => { if (!m.kids || m.own) return; keep(m.mate); keep(m.kids[0]); };
  // 가계도에 보일 새끼들. 편지에만 있는 아이도 넣는다
  const all = () => (S().mail || []).flatMap(m => m.kids || []);
  const own = m => m.own && (m.kids.find(k => k.id === m.own) || Core.byId(m.own)), live = m => m.own && Core.byId(m.own) || own(m), open = m => m.kids && !m.own, face = m => live(m) || m.kids[0];
  function named(m, k, name) { k.name = name; m.own = k.id; keep(m.mate); keep(k); wait(m, m.d + 1, k.id); S().coin += COIN; S().vital += 2; Core.save(); }
  const fresh = m => { const no = [m.mate.name, (Core.byId(m.f) || {}).name]; let n = ''; for (let i = 0; i < 20 && (!n || no.includes(n)); i++) n = Core.freshName(); return n; };
  const grown = (m, k) => Core.dress({ ...k }, { name: k.name || fresh(m), gen: k.gen, x: k.x, temper: k.temper, parents: k.parents, since: S().day });
  function came(m, f) { m.own = f.id; m.came = 1; keep(m.mate); Core.save(); }

  // ---------- 화면 ----------
  const photo = (m, k, n) => Tanks.tile({ ...Visit.where(m).tank, items: [], n, f: k }, 160, 124);   // 그 집 어항의 물빛과 바닥. 장식은 아이를 가려서 뺀다
  // 엄마나 아빠와 똑같은 모습을 그림 표시로
  function like(k, m) {
    const f = Core.byId(m.f), A = Strain.looks(f).map(String), B = Strain.looks(m.mate).map(String), L = Strain.looks(k), a = L.filter(x => A.includes(String(x))), b = L.filter(x => !a.includes(x) && B.includes(String(x)));
    return [[f, a], [m.mate, b]].filter(x => x[1].length).map(([p, L]) => el('div', { class: 'gsonkin' }, el('b', {}, `${josa(p.name || '부모', '을', '를')} 닮았어요`), el('div', { class: 'traits' }, L.slice(0, 3).map(([k, v]) => Easy.chip(k, v)))));
  }
  function one(m, k, done) {
    const f = grown(m, k), p = sheet('이 아이로 할까요', [el('div', { class: 'tank' }, View.picture(f, 330, 210, { flare: .5 })), el('label', { class: 'namer' }, icon('pen'), el('input', { type: 'text', maxlength: 8, value: f.name, 'aria-label': '이름', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); }, oninput: e => { f.name = e.target.value.trim(); } })),
      el('div', { class: 'row' }, tier(f), sexMark(f), el('span', { class: 'grow' }, Core.breedName(f))), Easy.cardRow(f, '데려오면 '),
      el('div', { class: 'gsonway' }, el('p', { class: 'row' }, pict('home'), el('span', { class: 'grow' }, '데려오면 우리집 어항에서 살아요')), el('p', { class: 'row' }, pict('mail'), el('span', { class: 'grow' }, '이름을 지어 주면 그 집에 살며 다음 소식을 보내요'), pict('coin'), el('b', {}, `+${COIN}`))), like(k, m)],
      { foot: [btn('데려오기', () => { const n = f.name || k.name || Core.freshName(); f.name = n; Tanks.keep(f, r => { came(m, f); p.close(); done(true); Arrive.play(f, () => { Book.got(r); toast(`${josa(n, '이', '가')} 우리집 식구가 됐어요`); Home.ui(); }); }); }, 'sub'), btn('이름 지어 주기', () => { const n = f.name || Core.freshName(); named(m, k, n); Sound.love(); p.close(); done(); toast(`${josa(n, '이', '가')} 새 이름을 받았어요. +${COIN}코인`); })] }); BookArt.watch(p.box);
  }
  function read(m, after) {
    const f = Core.byId(m.f), n = f && f.name || m.name || '이 아이', dad = f.sex === 'm'; let p = null; if (!m.read) { m.read = 1; Core.save(); } Sound.paper();
    const who = x => el('div', { class: 'fishcard' }, el('div', { class: 'tank' }, View.picture(x, 130, 90)), el('b', {}, x.name || Core.breedName(x)));
    const draw = () => { const k = live(m); p.fill(el('div', { class: 'gsonpair' }, who(f), icon('heart'), who(m.mate)), el('p', {}, `${josa(n, '이', '가')} ${dad ? '아빠' : '엄마'}가 됐어요! `, dad ? Genes.mouthy(f) ? '알을 입에 물고 지켜 냈어요.' : '거품집 밑에서 새끼들을 돌봤어요.' : '새끼들이 벌써 다 자랐어요.'),
      el('b', { class: 'gsonwhich' }, !m.own ? '한 아이를 골라 이름을 지어 주거나 데려와요' : m.came ? `${josa(k.name, '은', '는')} 우리집으로 왔어요` : `${josa(k.name, '이', '가')} 이 집에 살며 다음 소식을 보내요`),
      el('div', { class: 'gsonkids' }, m.kids.map((k, i) => el(m.own ? 'div' : 'button', { class: 'fishcard' + (m.own === k.id ? ' gsonown' : m.own ? ' gsonoff' : ''), type: m.own ? null : 'button', 'aria-label': `${word(m)} ${i + 1}. ${Core.breedName(k)}`, onclick: m.own ? null : () => { Sound.tap(); one(m, k, gone => { if (gone) { after = null; p.close(); while (sheets.length) { const q = sheets.at(-1); q.close(); if (sheets.at(-1) === q) break; } } else draw(); }); } }, photo(m, k, i + 1), el('span', { class: 'gsonname' }, sexMark(k), m.own === k.id ? el('b', {}, live(m).name) : Core.breedName(k))))),
      m.own && !m.came ? btn(`${live(m).name} 보러 가기`, () => { after = null; p.close(); Visit.go({ ...m, f: m.own, name: live(m).name, temper: live(m).temper }); }) : !m.own ? btn(`${n} 보러 가기`, () => { after = null; p.close(); Visit.go(m); }, 'sub') : null); };
    p = sheet(`${word(m)} 소식`, [], { onclose: () => after && after() }); draw();
  }
  return { wait, morning, file, all, open, face, word, read, _: { D, mateOf, litter, named, came, grown, near, WAIT } };
})();
