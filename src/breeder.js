// 쇼장에 아주 가끔 자리를 펴는 브리더. 올 때마다 전문이 다른 쇼베타 셋을 데려오고, 그 가운데 한 마리를 데려올 수 있다. 꽤 비싸다
// 도감에 없는 형질을 겉모습으로 하나 이상 가진 아이를 꼭 데려온다. 도감을 다 채운 뒤에는 못 찾은 품종 카드, 그다음에는 귀한 조합
// 쇼에 나가지 않아도 구경하고 살 수 있다. 코인이 모자라면 예약금을 내고 다음 쇼까지 맡길 수 있고, 값을 다 낸 아이는 어항이 생길 때까지 기다려 준다
// S.breeder = { next: 다음에 오는 날, day: 온 날, kind, L: [{ f, cost, news: [도장], card, line }], was: [지난 전문], n: 온 횟수, hold: { f, cost, paid, until } }
const Breeder = (() => {
  // ---------- 나오는 자리와 날. 자리를 옮기려면 isDay와, row를 부르는 곳(showview.js의 open)만 바꾼다 ----------
  const isDay = d => Contest.isDay(d), nextDay = d => { do d++; while (!isDay(d)); return d; }, WHERE = '베타 쇼장', FIRST = 18, GAP = [2, 4];   // 처음은 여름 4일째, 그 뒤로는 쇼 두 번에서 네 번에 한 번
  const COST = [700, 800, 1000, 1300, 1800], HOLD = .2;            // 희귀도마다의 값과 예약금
  const S = () => Core.S, R = () => (Core.rnd || Math.random)(), pick = a => a[R() * a.length | 0], shuffle = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const box = () => S().breeder || (S().breeder = { next: FIRST, day: 0, L: [], was: [], n: 0, hold: null });
  const two = id => [id, id];
  // 전문. set은 셋 모두가 지닌 겉모습
  const KINDS = [
    { id: 'crown', name: '크라운테일', set: { tail: 'crown', dbl: '1' } }, { id: 'koi', name: '코이', set: { pat: 'koi' } }, { id: 'dumbo', name: '덤보', set: { ear: 'd' }, ear: 1 }, { id: 'half', name: '하프문', set: { tail: 'half', dbl: '1' } },
    { id: 'dragon', name: '드래곤', set: { pat: 'dragon' } }, { id: 'hmpk', name: '하프문 플라캇', set: { tail: 'hmpk', dbl: '1' } }, { id: 'star', name: '갤럭시', set: { pat: 'star' } }, { id: 'dbl', name: '더블테일', set: { dbl: '2' } },
    { id: 'rose', name: '로즈테일', set: { tail: 'rose', dbl: '1' } }, { id: 'metal', name: '코퍼', set: { met: 'm', bl: 'B', si: 'S' } }];
  const kindOf = id => KINDS.find(k => k.id === id) || KINDS[0];
  // 도장 하나가 겉으로 보이도록 유전자를 바꾼다. 도장 이름은 core.js의 stampsOf와 같다
  function show(f, key) {
    const [k, v] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
    if (k === 'tail') { f.g.tail = two(v.slice(0, -1)); f.g.dbl = two(v.slice(-1)); }
    else if (k === 'ear') { f.g.ear = two(v === 'n' ? 'n' : 'd'); f.ear = v === 'big' ? .2 + R() * .2 : v === 'd' ? .7 + R() * .25 : f.ear; }
    else if (k === 'size') { f.bulk = v === 'dwarf' ? .06 : Math.max(.3, f.bulk); f.g.size = two(v === 'G' ? 'G' : 'n'); }
    else if (k === 'color') { const p = Genes.LOCI.pig.a.map(x => x[0]), met = ['코퍼', '플래티넘', '골드'], w = v.split(' '), base = p.find(id => Genes.nameOf('pig', id) === w[0]), sh = base ? w[1] : w[0]; f.g.pig = two(base || { 플래티넘: 'clear', 골드: 'yellow' }[sh] || pick(['red', 'black', 'orange'])); f.g.si = !sh ? two('s') : base ? ['S', 's'] : two('S'); if (sh) { f.g.met = two(met.includes(sh) ? 'm' : 'n'); if (!met.includes(sh)) f.g.bl = [['b', 'b'], ['B', 'b'], ['B', 'B']][Genes.COD.bl.indexOf(sh)]; } }
    else f.g[k] = two(v);
  }
  // 전문의 겉모습과 부딪히는 도장인가: 전문을 입힌 아이에게 도장을 입혀도 전문이 그대로 보여야 한다
  const wears = (f, K) => { const t = Genes.traits(f); return Object.entries(K.set).every(([k, v]) => k === 'bl' ? t.bl === 2 : k === 'si' ? t.si === 2 : t[k] === v) && (!K.ear || !Genes.bigEar(f)); };
  const missing = () => Core.ALL_STAMPS.map(x => x.key).filter(k => !S().stamps[k] && !k.startsWith('wild'));
  const noCards = () => BREEDS.filter(b => !S().cards[b.id] && b.need.pat !== 'native');   // 야생형 무늬는 물가에서 만날 것이라 맨 나중이다
  function base(K) {
    const f = Core.dress(Genes.random(R)); for (const k of ['iris', 'pat', 'size', 'len', 'snout', 'brow']) if (!K.set[k]) f.g[k] = two(k === 'iris' ? pick(['n', 'button']) : k === 'pat' && R() < .5 ? pick(['marble', 'koi', 'tancho', 'solid']) : Genes.plain(k));   // 쇼베타답게 단정한 몸
    for (const [k, v] of Object.entries(K.set)) f.g[k] = two(v); if (K.ear) f.ear = .7 + R() * .25; if (f.bulk < .3) f.bulk = .4; return f;
  }
  // 귀한 형질 하나는 숨은 유전자로만 지닌다. 브리더가 핏줄을 적어 주니 무엇인지는 알고 데려온다. 새끼에게서 볼 수 있다
  const DEEP = { pat: ['dragon', 'samurai', 'grizzle', 'star'], tail: ['rose', 'spade', 'half', 'hmpk'], finp: ['flag', 'dalm', 'patch', 'stail', 'low', 'bars'], face: ['pie'], scale: ['pine'], pig: ['violet', 'melano'], iris: ['albino', 'odd', 'blue', 'speckB', 'speckG'], len: ['short'], eyes: ['big'], dbl: ['2'], ear: ['d'] };
  function hide(f, want) {
    const have = Core.stampsOf(f).join(), L = shuffle(Object.entries(DEEP).flatMap(([k, V]) => V.map(v => [k, v]))).sort((a, b) => want.has(b.join(':')) - want.has(a.join(':')));
    for (const [k, v] of L) { const old = f.g[k]; if (old.includes(v)) continue; f.g[k] = [old[0], v]; if (Core.stampsOf(f).join() === have) { f.poss[k] = [Genes.LOCI[k].a.findIndex(x => x[0] === v)]; return k; } f.g[k] = old; }
    return '';
  }
  const fresh = f => Core.stampsOf(f).filter(k => !S().stamps[k]), TRAIT = k => !/^(color|body|snout|brow|tone)/.test(k);
  // 데려올 셋. 저마다 도감에 없는 것을 하나씩 겉으로 보인다. 못 찾은 것이 모자라면 품종 카드, 그다음 귀한 조합으로 채운다
  function herd(K) {
    const miss = missing(), want = new Set(miss), L = [], used = new Set(), names = new Set(S().fish.map(f => f.name)), order = [...shuffle(miss.filter(TRAIT)), ...shuffle(miss.filter(k => !TRAIT(k)))].sort((a, b) => (a === 'pat:native') - (b === 'pat:native'));
    const own = base(K), mine = fresh(own).filter(k => Object.keys(K.set).some(s => k.startsWith(s + ':') || s === 'dbl' && k.startsWith('tail:')));   // 전문 자체가 도감에 없으면 그것이 먼저다
    const add = (f, o = {}) => { f.name = shuffle(Core.NAMES).find(n => !names.has(n)) || Core.freshName(); names.add(f.name); f.sex = L.length === 1 ? L[0].f.sex === 'm' ? 'f' : 'm' : f.sex; const line = hide(f, want); L.push({ f, cost: COST[Genes.tier(f)], news: fresh(f).sort((a, b) => TRAIT(b) - TRAIT(a)), line, ...o }); };
    if (mine.length) { mine.forEach(k => used.add(k)); add(own); }
    for (const key of order) { if (L.length > 2) break; if (used.has(key)) continue; for (let i = 0; i < 4; i++) { const f = base(K); show(f, key); if (wears(f, K) && fresh(f).includes(key)) { fresh(f).forEach(k => used.add(k)); add(f); break; } } }
    // 전문과 부딪히는 도장만 남았을 때: 전문 대신 도감에 없는 것을 먼저 지킨다
    if (miss.length && !L.some(x => x.news.length)) for (const key of order) { const f = base({ set: {} }); show(f, key); if (fresh(f).includes(key)) { add(f); break; } }
    for (const b of shuffle(noCards())) { if (L.length > 2) break; for (let i = 0; i < 6; i++) { const f = Rival.make(b); if (Genes.fits(f, b)) { add(f, { card: b.id }); break; } } }
    for (let i = 0; L.length < 3 && i < 4000; i++) { const f = base(K); if (Genes.tier(f) >= (i < 2500 ? 3 : 2)) add(f); }
    while (L.length < 3) add(base(K));
    return L;
  }
  // ---------- 오는 날 ----------
  // 아직 한 번도 못 만났으면 FIRST가 지난 첫 쇼에 꼭 온다. 저장에 적힌 next가 더 늦어도 기다리게 하지 않는다
  const comes = d => isDay(d) && (box().n ? d >= box().next : d >= FIRST);
  // 다음에 오는 날. 오늘 와 있으면 오늘
  function when() { let d = S().day; if (box().day === d) return d; do d = nextDay(d); while (!comes(d)); return d; }
  function morning() {
    const s = S(); if (s.act < 2) return null; const b = box(), h = b.hold; let out = null;
    if (h && h.paid < h.cost && s.day > h.until) { s.coin += h.paid; b.hold = null; s.today.refund = h.paid; out = 'refund'; }   // 다음 쇼까지 못 오면 예약금은 그대로 돌아온다
    if (b.day && b.day < s.day) { b.day = 0; b.L = []; }
    return come() ? 'breeder' : out;
  }
  // 오늘 올 날이면 자리를 편다. 아침을 거치지 않고 연 저장에서도 쇼 창을 열 때 부른다
  function come() {
    const s = S(), b = box(); if (s.act < 2 || b.day === s.day || !comes(s.day)) return false;
    const miss = new Set(missing()), P = KINDS.filter(k => !b.was.includes(k.id)), need = P.filter(k => { const f = base(k); return Core.stampsOf(f).some(x => miss.has(x) && Object.keys(k.set).some(q => x.startsWith(q + ':'))); }), K = pick(need.length && R() < .7 ? need : P);
    b.kind = K.id; b.day = s.day; b.L = herd(K); b.n++; b.was = [K.id, ...b.was].slice(0, 6); let d = s.day; for (let i = GAP[0] + (R() * (GAP[1] - GAP[0] + 1) | 0); i > 0; i--) d = nextDay(d); b.next = d; return true;
  }
  const here = () => !!(S().breeder && S().breeder.day === S().day && S().breeder.L.length), held = () => (S().breeder || {}).hold || null, left = h => h.cost - h.paid;
  // 고르기. 한 번 올 때 한 마리만 데려온다. all이면 값을 다 내고, 아니면 예약금만 낸다. 실패하면 까닭을 준다
  function take(i, all) {
    const s = S(), b = box(), x = b.L[i]; if (!here() || !x) return '오늘은 만날 수 없어요'; if (b.hold) return '맡긴 아이를 먼저 데려와요'; const pay = all ? x.cost : deposit(x); if (s.coin < pay) return '코인이 부족해요';
    s.coin -= pay; b.hold = { f: x.f, cost: x.cost, paid: pay, until: nextDay(s.day) }; b.L = []; Core.save(); return '';
  }
  const deposit = x => Math.round(x.cost * HOLD / 10) * 10;
  function pay() { const h = held(); if (!h) return ''; if (S().coin < left(h)) return '코인이 부족해요'; S().coin -= left(h); h.paid = h.cost; Core.save(); return ''; }
  // 집에 들어온 뒤에 부른다
  function done() { const b = box(); b.hold = null; Core.save(); }
  return { WHERE, COST, KINDS, kindOf, isDay, nextDay, box, morning, come, when, here, held, left, take, pay, done, deposit, herd, fresh, missing };
})();
if (typeof module !== 'undefined') module.exports = Breeder;
