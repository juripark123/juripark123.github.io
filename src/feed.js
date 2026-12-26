// 먹이와 영양제의 규칙. 화면을 모르므로 node에서도 돌아간다. 개수는 세지 않는다: 한 번 구하면 계속 줄 수 있다
const Feed = (() => {
  const MAX = 20, FULL = 5, S = () => Core.S;
  const food = id => FOODS.find(x => x.id === id), supp = id => SUPPS.find(x => x.id === id);
  // 예전 저장에는 없으므로 쓸 때 만든다
  const box = () => S().feed || (S().feed = { own: Object.fromEntries([...FOODS, ...SUPPS].filter(x => x.free || x.gift).map(x => [x.id, 1])), last: 'pellet', supp: '' });
  const log = f => f.fd || (f.fd = { glow: 0, vigor: 0, tried: {}, days: [], left: 0 });
  const have = id => id === 'fryfood' || !!box().own[id];
  const where = id => { const x = food(id) || supp(id); return !x || have(id) ? '' : x.trip ? `${x.name}: 초록 논으로 모험을 가면 만날 수 있어요` : `${x.name}: 잡화점에서 ${x.box || '한 병'}${x.box === '부화병' ? '을' : x.box ? '를' : '을'} 살 수 있어요`; };
  function buy(id) {
    const x = food(id) || supp(id); if (!x || !x.price || have(id)) return ''; if (S().coin < x.price) return '코인이 부족해요';
    S().coin -= x.price; box().own[id] = 1; Core.save(); return 'ok';
  }
  // 모험에서 돌아오면 아직 없는 야생 먹이를 하나 데려온다
  function fromTrip() { const x = FOODS.find(x => x.trip && !have(x.id)); if (!x) return null; box().own[x.id] = 1; Core.save(); return x; }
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
      if (bites[fav]) Core.love(f, 1); if (x && x.love) Core.love(f, x.love);
      out.push({ f, fav: !!bites[fav], glowUp: level(f) > before[0], vigorUp: power(f) > before[1] });
    }
    return out;
  }
  const level = f => f.fd ? Math.floor(f.fd.glow / 4) : 0, power = f => f.fd ? Math.floor(f.fd.vigor / 4) : 0;      // 0~5단계
  const bonus = f => f.fd ? Math.floor(f.fd.glow) / 100 : 0;                                                          // 분양가에 더해지는 몫, 많아야 20%
  const easy = f => !!(f.fd && f.fd.gut && S().day - f.fd.gut < 3);                                                   // 유산균을 먹은 날부터 사흘은 속이 편하다
  const status = f => f.fd ? { rich: f.fd.days.reduce((a, b) => a + b, 0), meals: f.fd.days.length, left: f.fd.left, gut: easy(f) } : { rich: 0, meals: 0, left: 0, gut: false };
  return { MAX, FULL, FRY: FRYFOODS, box, have, where, buy, fromTrip, favorite, found, meal, level, power, bonus, status, food, supp };
})();
if (typeof module !== 'undefined') module.exports = Feed;
