// 내 품종: 모습 두세 가지를 골라 이름을 짓고 세대를 이어 간다. 셋째 세대부터 한 배가 모두 그 모습이면 내 품종이 된다
// 실제 브리더가 배마다 닮은 새끼의 비율을 적으며 계통을 굳히는 일을 줄인 것이다. 늦거나 섞여도 잃는 것은 없고, 다른 집 아이와 이어도 된다
// 여섯째 배부터는 한 마리, 아홉째부터는 두 마리, 열두째부터는 세 마리가 달라도 된다. 앞 세대와 다시 이으면 세대가 늘지 않아서 배로 센다(파랑과 보라처럼 이어도 갈라지는 빛깔이 있다)
// S.strain = { now: { name, need, day, m: { 베타 id: 세대 }, v: { 베타 id: 빛깔이 맞는지 }, gens: [[세대, 닮은 수, 새끼 수]], n: 지금까지 태어난 배 }, done: [{ name, need, from, day, gen, g, m, new, gold }] }. m은 그 핏줄의 아이들, gold는 쇼에서 금 리본을 받은 날
const Strain = (() => {
  const S = () => Core.S, D = () => S().strain = S().strain || { now: null, done: [] }, now = () => (S().strain || {}).now, FROM = 3, MIN = 4;
  // 고를 수 있는 모습. 흔한 "보통"과, 세대를 이어도 배마다 달라지는 마블, 코이, 갤럭시, 반쯤 섞인 광택은 뺀다
  const KEYS = ['tail', 'finp', 'pat', 'dbl', 'ear', 'scale', 'len', 'eyes'], SKIP = ['match', 'solid', 'n', '1', 'ray', 'marble', 'koi', 'star'];
  const looks = f => { const t = Genes.traits(f); return ['cb', 'cf'].flatMap(k => { const v = See.main(f, k); return v && See.clear(f, k, v) ? [[k, v]] : []; }).concat(KEYS.filter(k => !SKIP.includes(t[k])).map(k => [k, t[k]])); };
  // 빛깔은 유전자가 아니라 눈에 보이는 색으로 본다(see.js). 그림을 재는 일이라 한 아이에 한 번만 하고 적어 둔다
  const hue = k => k === 'cb' || k === 'cf', seen = (f, k, v, x) => { if (!x) return See.has(f, k, v); const id = root(f.id) + k; if (x.v[id] == null) x.v[id] = See.has(f, k, v) ? 1 : 0; return !!x.v[id]; };
  const fits = (f, need, x) => { const t = Genes.traits(f), L = Object.entries(need); return L.every(([k, v]) => hue(k) || Genes.shows(t, k, v)) && L.every(([k, v]) => !hue(k) || seen(f, k, v, x)); };
  const slack = n => n < 6 ? 0 : n < 9 ? 1 : n < 12 ? 2 : 3;                    // 여러 배를 이었으면 몇 마리는 달라도 된다. 끝없이 막히지 않게
  const root = id => String(id).split('.')[0], genOf = (f, x = now()) => { if (!x || !f) return -1; const g = x.m[root(f.id)]; return g == null ? -1 : g; }, home = () => [...S().fish, ...(S().aqua ? Aqua.all() : [])], kin = () => home().filter(f => genOf(f) >= 0);
  const free = f => !f.family && !Health.sick(f), able = () => S().fish.filter(f => !f.family);
  function start(f, keys, name) { const L = looks(f), need = Object.fromEntries(keys.map(k => L.find(x => x[0] === k))); if (now() || keys.length < 2 || keys.length > 3 || !name.trim()) return false; D().now = { name: name.trim().slice(0, 10), need, day: S().day, m: {}, v: {}, gens: [] }; for (const x of home()) if (!x.family && fits(x, need, now())) now().m[root(x.id)] = 0; Core.save(); return true; }   // 이미 그 모습인 아이는 모두 첫 세대다
  // 완성한 내 품종은 카드처럼 등급을 준다: 별 둘, 쇼에서 금 리본을 받은 품종은 별 셋(genes.js의 near). 부모가 둘 다 그 핏줄이고 모습이 닮은 새끼도 이어받는다
  const doneOf = f => ((S() && S().strain || {}).done || []).find(y => y.m.includes(root(f.id)));
  Genes.ownBreed(f => { const y = f.id && doneOf(f); return y ? { own: 1, name: y.name, star: y.gold ? 3 : 2, need: y.need } : null; });
  function win(f) { const y = doneOf(f); if (!y || y.gold) return ''; y.gold = S().day; return y.name; }   // 처음 금 리본을 받은 때만 이름을 돌려준다
  function heirs(o) {
    if (!o) return; for (const y of (S().strain || {}).done || []) {
      if (![o.a, o.b].every(id => y.m.includes(root(id)))) continue; const live = new Set([...home().map(f => root(f.id)), ...Core.broodsNow().flatMap(n => [root(n.a), root(n.b)])]);
      y.m = [...new Set([...y.m.filter(id => live.has(id)), ...o.kids.filter(k => fits(k, y.need)).map(k => root(k.id))])];
    }
  }
  // 새끼들이 다 자라 색이 보일 때 한 번. 부모 가운데 하나라도 이 줄기면 다음 세대로 센다
  function born(o) {
    heirs(o); const x = now(); if (!x || !o || o.line) return null; const g = Math.max(...[o.a, o.b].map(id => genOf({ id }))); if (g < 0) return null;
    const hit = o.kids.filter(k => fits(k, x.need, x)), gen = g + 1; o.line = [gen, hit.length, o.kids.length]; x.n = (x.n || x.gens.length) + 1; x.gens.push(o.line); if (x.gens.length > 12) x.gens.shift();
    const live = new Set([...home().map(f => root(f.id)), ...Core.broodsNow().flatMap(n => [root(n.a), root(n.b)])]); x.m = Object.fromEntries(Object.entries(x.m).filter(([id]) => live.has(id))); x.v = Object.fromEntries(Object.entries(x.v).filter(([id]) => live.has(id.slice(0, -2)) || o.kids.some(k => root(k.id) === id.slice(0, -2)))); for (const k of o.kids) x.m[root(k.id)] = gen; o.like = hit.map(k => root(k.id));
    if (gen >= FROM && o.kids.length >= MIN && hit.length >= o.kids.length - slack(x.n)) { const pay = 300 + 200 * (Object.keys(x.need).length - 1); D().done.unshift({ name: x.name, need: x.need, from: x.day, day: S().day, gen, g: Core.slim(hit[0]), m: hit.map(k => root(k.id)), pay, new: 1 }); D().now = null; S().coin += pay; S().vital += 10; } Core.save(); return o.line;
  }
  // 다음 세대로 이을 만한 짝. 겉모습과 알아낸 유전자만 쓴다
  let memo = ['', null];
  function pair() {
    const x = now(); if (!x) return null; const L = S().fish.filter(f => free(f) && Core.ready(f)), key = [S().day, x.day, x.gens.length, ...L.map(f => f.id + Object.keys(f.poss).length)].join(); if (memo[0] === key) return memo[1]; let b = null;
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f') { const g = Math.max(genOf(m), genOf(f)); if (g < 0) continue; const v = chance(m, f) + Math.min(g, FROM) * .04 + (genOf(m) >= 0 && genOf(f) >= 0 ? .03 : 0); if (chance(m, f) > 0 && (!b || v > b.v)) b = { m, f, v, gen: g + 1 }; } memo = [key, b]; return b;
  }
  function chance(m, f) { const need = now().need, P = Core.predict(m, f), T = [m, f].map(Genes.traits), x = now(); let v = 1; for (const [k, a] of Object.entries(need)) { const o = P.find(o => o.k === k), n = [m, f].filter((f, i) => hue(k) ? seen(f, k, a, x) : T[i][k] === a).length; v *= o && o.sure ? o.odds.filter(z => String(z.id) === String(a)).reduce((s, z) => s + z.p, 0) : [.1, .45, .8][n]; } return v; }

  // ---------- 화면 ----------
  const thaw = g => Core.dress({ ...g }, { x: g.x || { wild: [0, 0], nov: [0, 0] }, name: g.name }), wants = (need, w = 84, h = 62) => Object.entries(need).map(([k, v]) => Easy.chip(k, v));
  // 세대 한 줄: 몇 세대인지와 닮은 새끼 수
  const row = ([g, hit, of]) => el('div', { class: 'row stgen' + (hit === of ? ' all' : ''), role: 'img', 'aria-label': `${g}세대. ${of}마리 가운데 ${hit}마리가 닮았어요` }, el('b', {}, `${g}세대`), el('span', { class: 'grow stfry' }, Array.from({ length: of }, (_, i) => el('i', { class: 'pict p-fry' + (i < hit ? '' : ' no') }))), el('b', {}, `${hit}/${of}`));
  const goal = (n = 0) => el('p', { class: 'muted center' }, slack(n) ? `이제 ${['', '한', '두', '세'][slack(n)]} 마리는 달라도 완성이에요` : `${FROM}세대부터, 함께 태어난 새끼가 모두 닮으면 완성이에요`);
  // 완성한 내 품종들. 도감의 내 품종 탭에도 놓인다
  const shelf = () => { const d = (S().strain || {}).done || []; return d.length ? el('div', { class: 'two' }, d.map(y => el('button', { type: 'button', class: 'fishcard stdone', 'aria-label': `${y.name}. ${y.gen}세대 만에 완성`, onclick: () => { Sound.tap(); show(y); } }, el('div', { class: 'tank' }, View.picture(thaw(y.g), 160, 118, { flare: .8 })), el('b', {}, y.name), el('span', { class: 'muted' }, `${y.gen}세대 · ${y.day - y.from + 1}일`)))) : null; };
  function open(after) {
    const p = sheet('내 품종', [], { full: true, ic: 'breed', onclose: () => after ? after() : Home.ui() });
    function draw() {
      const x = now(), b = x && Core.penFree() ? pair() : null, busy = !!S().opened || Core.stage() === 3;
      p.fill(x ? el('div', { class: 'note stnow' }, el('div', { class: 'row' }, el('b', { class: 'grow stname' }, x.name), el('span', { class: 'muted' }, `${S().day - x.day + 1}일째`)), el('div', { class: 'traits' }, wants(x.need)), x.gens.length ? el('div', { class: 'stgens' }, x.gens.slice(-5).map(row)) : null, goal((x.n || x.gens.length) + 1),
        busy ? btn('새끼 만나기', () => { p.close(); Home.breedOpen(); }, 'wide') : b ? btn(`${b.gen}세대 이어 가기`, () => { p.close(); Home.breedOpen(b); }, 'wide') : el('p', { class: 'center' }, !Core.penFree() ? '치어가 자라는 중이에요' : kin().length ? '지금은 이을 짝이 없어요' : '이 줄기의 아이가 집에 없어요'),
        btn('그만두기', async () => { if (!await ask(`${x.name}, 그만둘까요?`, '베타는 그대로 있고 세대 기록만 지워져요.', '그만두기')) return; D().now = null; Core.save(); draw(); }, 'sub wide')) :
        el('div', { class: 'note stnow' }, el('p', { class: 'center' }, '마음에 드는 모습을 골라 세대를 이어 가요'), el('div', { class: 'row stpath', 'aria-hidden': 'true' }, pict('tank'), icon('right'), pict('fry'), icon('right'), pict('fry'), icon('right'), pict('star')), goal(), btn('시작할 아이 고르기', () => { World.pickFish('누구를 닮은 품종을 만들까요', able(), choose); }, 'wide')),
        shelf()); BookArt.watch(p.box);
    }
    function choose(f) {
      const L = looks(f); if (L.length < 2) return toast('뚜렷한 모습이 두 가지는 있어야 해요'); const on = new Set(L.slice(0, 2).map(x => x[0])); let name = '';
      const q = sheet('어떤 모습을 이을까요', [], { foot: [btn('시작하기', () => { if (on.size < 2) return toast('두 가지는 골라 주세요'); if (!name.trim()) { q.box.querySelector('input').focus(); return toast('품종 이름을 지어 주세요'); } if (!start(f, [...on], name)) return; Sound.big(); q.close(); draw(); }, 'wide')] });
      const input = el('input', { type: 'text', maxlength: 10, placeholder: '예: 노을 왕관', 'aria-label': '품종 이름', oninput: e => name = e.target.value }), paint = () => { q.fill(el('div', { class: 'tank' }, View.picture(f, 330, innerHeight < 700 ? 140 : 200, { flare: 1 })), el('p', { class: 'center' }, '둘이나 셋을 골라요. 셋이면 더 어려워요'), el('div', { class: 'traits' }, L.map(([k, v]) => Easy.chip(k, v, on.has(k) ? icon('check') : null, () => { if (on.has(k)) on.delete(k); else if (on.size > 2) return toast('셋까지 고를 수 있어요'); else on.add(k); paint(); }, on.has(k)))), el('label', { class: 'field' }, '품종 이름', input)); BookArt.watch(q.box); }; paint();
    }
    draw(); return p;
  }
  const show = (y, fresh) => { const p = sheet(fresh ? '내 품종이 태어났어요' : y.name, [fresh ? el('b', { class: 'center stname' }, y.name) : null, el('div', { class: 'tank' + (fresh ? ' pop' : '') }, View.picture(thaw(y.g), 330, innerHeight < 700 ? 170 : 230, { flare: 1 })), el('div', { class: 'traits' }, wants(y.need)), fresh ? el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${y.pay}`), Easy.loot('star', '내 품종', `${D().done.length}`, 1)) : el('p', { class: 'center' }, `${y.gen}세대 · ${y.from}일째부터 ${y.day}일째까지`)], fresh ? { foot: [btn('좋아요', () => p.close(), 'wide')], onclose: () => Home.ui() } : { tap: 1 }); BookArt.watch(p.box); return p; };
  // 새끼 정리가 끝난 뒤 완성을 알린다. 다른 창이 떠 있으면 닫힐 때까지 기다린다
  function check() { const y = S().strain && D().done.find(y => y.new); if (!y) return; if (sheets.length) return void setTimeout(check, 900); delete y.new; Core.save(); Sound.big(); show(y, 1); }
  // 교배 창의 한 줄. use(수컷, 암컷)는 그 짝으로 바꾼다
  function line(m, f, use) {
    const x = now(); if (!x) return S().broods > 2 && S().day > 7 ? el('button', { type: 'button', class: 'bchip', 'aria-label': '내 품종 만들기', onclick: () => { Sound.tap(); open(); } }, pict('star'), el('span', {}, '내 품종')) : null; const g = m && f ? Math.max(genOf(m), genOf(f)) : -1, b = pair(), same = b && b.m === m && b.f === f;
    return el('div', { class: 'note row stline' }, el('button', { type: 'button', class: 'grow', 'aria-label': `내 품종 ${x.name} 보기`, onclick: () => { Sound.tap(); open(); } }, el('b', {}, x.name), el('span', { class: 'muted' }, g >= 0 ? `${g + 1}세대가 태어나요` : '이 짝은 이어지지 않아요')), b && !same ? btn('이을 짝', () => { Sound.pop(); use(b.m, b.f); }, 'sub') : same ? icon('check') : null);
  }
  const result = o => { if (!o || !o.line) return null; const y = now() || D().done[0]; return el('div', { class: 'note stnow' }, el('b', {}, y ? y.name : '내 품종'), row(o.line)); };
  const mark = (k, o) => { const y = o && o.line && (now() || D().done[0]); return y && (o.like || []).includes(root(k.id)) ? el('span', { class: 'lampy stmark', role: 'img', 'aria-label': `${y.name}의 모습이에요` }, pict('star')) : null; };
  const card = f => { const g = genOf(f), y = doneOf(f); return y ? el('p', { class: 'row' }, pict('star'), el('b', {}, `내 품종 ${y.name}`)) : g >= 0 ? el('p', { class: 'row' }, pict('breed'), `${now().name} · ${g ? g + '세대' : '첫 세대'}`) : null; };
  const book = after => el('button', { type: 'button', class: 'note row galbumlike', onclick: () => { Sound.tap(); open(after); } }, pict('breed'), el('b', { class: 'grow' }, now() ? now().name : '내 품종 만들기'), D().done.length ? el('span', { class: 'row' }, pict('star'), el('b', {}, D().done.length)) : null, icon('right'));
  const todo = () => { const x = now(); if (!x || S().opened || Core.stage() === 3 || !Core.penFree() || S().coin < Core.fee()) return null; const b = pair(); return b ? { pic: 'breed', name: `${x.name} ${b.gen}세대 이어 가기`, fn: () => Home.breedOpen(b), why: 'star' } : null; };
  return { looks, start, born, win, pair, chance, genOf, open, check, line, result, mark, card, book, shelf, todo, kin };
})();
