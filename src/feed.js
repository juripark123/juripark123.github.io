// 먹이와 영양제의 규칙. 화면을 모르므로 node에서도 돌아간다.
// S.feed = { n: {id: 남은 횟수}, own: {id: 1}(구해 본 적 있음), last, supp, auto: 배달 }. 한 끼에 고른 것마다 하나씩 준다(마릿수와 상관없다).
// 꼭 필요한 사료, 물갈이약, 약은 코인이 없으면 이웃이 나눠 주므로 돌보기가 막히지 않는다
const Feed = (() => {
  const MAX = 20, FULL = 5, S = () => Core.S;
  const food = id => FOODS.find(x => x.id === id), supp = id => SUPPS.find(x => x.id === id), kit = id => KITS.find(x => x.id === id), item = id => food(id) || supp(id) || kit(id);
  const CAP = 999, FRYUSE = 2, WILD = 3, BULK = 5, NEW = { pellet: 7, worm: 4, vita: 4, cond: 7, med: 1 }, OLD = 30;
  // 예전 저장에는 없으므로 쓸 때 만든다
  function box() {
    const s = S(), b = s.feed = s.feed || { own: Object.fromEntries([...FOODS, ...SUPPS].filter(x => x.free || x.gift).map(x => [x.id, 1])), last: 'pellet', supp: '', n: s.day > 1 || s.broods > 1 ? null : { ...NEW } };
    if (!b.n) { b.n = { cond: OLD, med: 3 }; for (const x of [...FOODS, ...SUPPS]) if (b.own[x.id] || x.free) b.n[x.id] = OLD; }      // 한 번 사면 끝이던 때의 저장: 가지고 있던 것마다 서른 번 몫
    return b;
  }
  const count = id => box().n[id] || 0, add = (id, k) => { const b = box(); b.n[id] = Math.max(0, Math.min(CAP, count(id) + k)); if (k > 0) b.own[id] = 1; return b.n[id]; }, take = (id, k = 1) => add(id, -k);
  const log = f => f.fd || (f.fd = { glow: 0, vigor: 0, tried: {}, days: [], left: 0 });
  const have = id => id === 'fryfood' || count(id) > 0, known = id => !!box().own[id], any = () => FOODS.some(x => have(x.id));
  const where = id => { const x = item(id); return !x || have(id) ? '' : x.trip ? `${x.name}: 모험에서 돌아올 때 떠 와요` : `${x.name}: 잡화점에서 살 수 있어요`; };
  // 묶음 값. 다섯 묶음은 10% 싸다
  const cost = (id, k = 1) => k >= BULK ? Math.round(item(id).price * k * .9 / 5) * 5 : item(id).price * k;
  // 한 묶음으로 몇 번 주는지. 보관통은 먹이와 영양제에 두 번, 부화병은 브라인쉬림프에 세 번 더해 준다
  const kitOf = k => !!(S().health && S().health[k]), pack = id => { const x = item(id); return x.pack + (kitOf('keepjar') && !kit(id) ? 2 : 0) + (kitOf('hatch') && id === 'brine' ? 3 : 0); };
  function buy(id, k = 1) {
    const x = item(id); if (!x || !x.price) return ''; if (count(id) >= CAP) return '더 둘 자리가 없어요'; if (S().coin < cost(id, k)) return '코인이 부족해요';
    S().coin -= cost(id, k); if (typeof Boon !== 'undefined') Boon.spend(cost(id, k)); add(id, pack(id) * k); Core.save(); return 'ok';
  }
  // 꼭 필요한 것이 떨어졌는데 코인도 모자랄 때 이웃이 나눠 준다
  function help(id) { if (have(id) || S().coin >= cost(id)) return 0; const k = id === 'med' ? 1 : 3; add(id, k); Core.save(); return k; }
  // 곧 떨어질 것. 사료는 다른 먹이가 넉넉하면 급하지 않다
  function low() {
    const L = []; if (FOODS.reduce((a, x) => a + count(x.id), 0) <= 2) L.push('pellet'); if (count('cond') <= 2) L.push('cond');
    if (S().fryFood === 'brine' && S().broods > 1 && !safeFry() && count('brine') < FRYUSE) L.push('brine'); return L;
  }
  // 배달을 켜 두면 아침에 사료와 물갈이약이 하나 이하일 때 한 묶음씩 온다
  function morning() { if (!box().auto) return 0; let k = 0; for (const id of ['pellet', 'cond']) if (count(id) <= 1 && buy(id) === 'ok') k++; if (k) S().today.box = k; return k; }
  // 치어 한 떼의 브라인쉬림프. 떼마다 한 번만 쓴다(n.fed). 모자라면 치어용 사료를 먹는다
  const safeFry = () => S().broods <= 1 || !!(S().diff && S().diff.fry === 0);
  function fry(n) {
    if ((n.diet || S().fryFood) !== 'brine') return false; if (n.fed || !n.crowd || safeFry()) { n.diet = 'brine'; return true; }
    if (count('brine') < FRYUSE) { n.diet = 'fryfood'; return false; } take('brine', FRYUSE); n.fed = 1; n.diet = 'brine'; return true;
  }
  // 모험에서 돌아올 때마다 야생 먹이 하나를 조금 떠 온다. 적게 남은 쪽부터
  function fromTrip() { const x = FOODS.filter(x => x.trip).sort((a, b) => count(a.id) - count(b.id))[0]; if (!x) return null; const first = !known(x.id); add(x.id, WILD); Core.save(); return { ...x, got: WILD, first }; }
  // 가장 좋아하는 먹이. 성격에 기대되 베타마다 다르고, 언제 물어도 같다
  function favorite(f) {
    const L = FOODS.map(x => [x.id, (x.like[f.temper] || 0) + (x.free ? 0 : .5)]), sum = L.reduce((a, x) => a + x[1], 0), seed = f.pt ? f.pt.seed : 1;
    let r = Math.abs(Math.sin(seed * .7317 + 3.1) * 43758.5453) % 1 * sum; for (const [id, w] of L) if ((r -= w) < 0) return id; return 'pellet';
  }
  const found = f => { const id = favorite(f); return f.fd && f.fd.tried[id] ? id : ''; };
  // 한 끼. bites는 {먹이: 찬 배} 또는 먹이 id 하나. 오르기만 하고 내려가지 않는다
  function meal(list, bites, sup = '', left = 0) {
    if (typeof bites === 'string') bites = { [bites]: FULL };
    const sum = Object.values(bites).reduce((a, b) => a + b, 0) || 1, x = have(sup) && supp(sup), out = [];
    for (const f of list) {
      const d = log(f), fav = favorite(f), before = [level(f), power(f)]; let g = x ? x.glow : 0, v = x ? x.vigor : 0, rich = 0;
      for (const [id, n] of Object.entries(bites)) { const y = food(id), k = n / sum; g += y.glow * k; v += y.vigor * k; if (!y.free) rich += k; d.tried[id] = 1; if (id === fav) { g += .3; v += .3; } }
      d.glow = Math.min(MAX, +(d.glow + g).toFixed(2)); d.vigor = Math.min(MAX, +(d.vigor + v).toFixed(2)); d.left = left;
      if (x && x.gut) d.gut = S().day;
      d.days = [...d.days, rich > .5 ? 1 : 0].slice(-7);
      const perk = typeof Stress !== 'undefined' && Stress.meal(f, !!bites[fav], rich);   // 지쳤던 아이가 먹고 기운을 차렸는지
      if (bites[fav]) Core.love(f, 1); if (x && x.love) Core.love(f, x.love);
      out.push({ f, perk, fav: !!bites[fav], glowUp: level(f) > before[0], vigorUp: power(f) > before[1] });
    }
    for (const id of Object.keys(bites)) if (bites[id] > 0) take(id); if (x) take(sup);
    return out;
  }
  const level = f => f.fd ? Math.floor(f.fd.glow / 4) : 0, power = f => f.fd ? Math.floor(f.fd.vigor / 4) : 0;      // 0~5단계
  const bonus = f => f.fd ? Math.floor(f.fd.glow) / 100 : 0;                                                          // 분양가에 더해지는 몫, 많아야 20%
  const easy = f => !!(f.fd && f.fd.gut && S().day - f.fd.gut < 3);                                                   // 유산균을 먹은 날부터 사흘은 속이 편하다
  const status = f => f.fd ? { rich: f.fd.days.reduce((a, b) => a + b, 0), meals: f.fd.days.length, left: f.fd.left, gut: easy(f) } : { rich: 0, meals: 0, left: 0, gut: false };
  return { MAX, FULL, FRYUSE, BULK, FRY: FRYFOODS, box, count, add, take, have, known, any, where, cost, pack, buy, help, low, morning, fry, kit, item, fromTrip, favorite, found, meal, level, power, bonus, status, food, supp };
})();
if (typeof module !== 'undefined') module.exports = Feed;
