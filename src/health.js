// 병 규칙. 화면을 모르므로 node에서도 돌아간다.
// 지키는 것: 죽지 않는다. 더 나빠지지 않는다. 한 번에 한 마리만 앓는다. 꺼둔 동안에는 아무 일도 없다. 우리집 베타(family)는 앓지 않는다.
// 저장: S.diff {ill, rate, lantern, fry}, S.health {...}, 베타마다 f.ill. 예전 저장에 없으면 건강한 것으로 본다.
const Health = (() => {
  let R = Math.random;
  const RATE = { less: { name: '드물게', gap: 11, base: .07 }, mid: { name: '보통', gap: 6, base: .12 }, more: { name: '자주', gap: 3, base: .26 } };
  // 돌봄 용품. short는 가게에서 보이는 한 줄. from, fresh는 stock.js. uses는 쓰면 없어지는 것(살 때마다 재료 가방에 uses개). 효과는 모두 게임 속 효과
  const GOODS = {
    net: { name: '새 식구용 뜰채', price: 80, short: '기생충이 덜 옮아요', text: '기생충이 다른 어항으로 옮는 일을 크게 줄여요' },
    almond: { name: '아몬드잎 3장', price: 30, uses: 3, fresh: 1, short: '지친 베타를 쉬게 해요', text: '돌보기에서 물에 띄우면 물이 홍차빛이 되고 며칠 동안 푹 쉬어요' },
    pipette: { name: '스포이트', price: 70, from: 'path', fresh: 1, short: '남긴 먹이를 치워서 물 때문에 덜 아파요', text: '바닥에 남은 먹이를 쏙 빨아들여요' },
    heater: { name: '히터와 온도계', price: 120, from: 'three', short: '찬물 탈을 막아요', text: '물이 차가워져서 생기는 탈을 막고, 바늘꼬리병도 줄여요' },
    hatch: { name: '알 깨우는 부화병', price: 90, from: 'baby', fresh: 1, short: '브라인쉬림프 한 봉지로 세 번 더 줘요', text: '알이 더 많이 깨어나요' },
    magnet: { name: '이끼 자석', price: 90, from: 'help', fresh: 1, short: '물갈이 때 절반만 닦아도 돼요', text: '유리 안팎에 붙여 쓱쓱 밀어요' },
    carry: { name: '보온 이동 가방', price: 140, from: 'forest', fresh: 1, short: '모험과 베타 쇼를 다녀와도 덜 지쳐요', text: '가는 동안 물이 식거나 흔들리지 않아요' },
    keepjar: { name: '먹이 보관통', price: 110, from: 'lamp', fresh: 1, short: '먹이와 영양제 한 묶음으로 두 번 더 줘요', text: '눅눅해지지 않아 끝까지 먹여요' },
    sponge: { name: '치어용 스펀지 여과기', price: 130, from: 'pair', fresh: 1, short: '더 많은 치어가 끝까지 자라요', text: '물살이 약해서 치어가 빨려 들지 않아요' },
    loupe: { name: '돋보기', price: 80, from: 'nurse', fresh: 1, short: '아플 때 까닭을 둘로 좁혀 줘요', text: '작은 점과 상처까지 크게 보여요' },
    divider: { name: '칸막이', price: 120, from: 'cards', fresh: 1, short: '짝을 만난 날에도 덜 지쳐요', text: '낯을 익힐 때까지 사이에 세워 둬요' },
    timer: { name: '조명 타이머', price: 150, from: 'deep', fresh: 1, short: '밤에 더 푹 쉬어요', text: '저녁이면 불이 저절로 꺼져요' },
  };
  const PUSH = 1.15;                                               // 56일에 보통 난이도로 네 번쯤이 되도록 맞춘 값(test/health.test.js)
  const S = () => Core.S, NONE = { risk: () => 0, why: () => '', look: () => null, level: () => 0, weary: () => 0, night() {}, newcomer() {}, clear() {} }, X = () => typeof Stress === 'undefined' ? NONE : Stress;   // stress.js 없이 규칙만 시험할 때도 돌아간다
  const diff = () => S().diff = Object.assign({ ill: 1, rate: 'mid', lantern: 1, fry: 1 }, S().diff);
  const H = () => S().health && 'all' in S().health ? S().health : S().health = Object.assign({ last: 0, count: 0, dirty: 0, guest: 0, known: null, book: {}, heater: 0, net: 0, told: 0, all: 0 }, S().health);
  const of = id => ILLNESS.find(x => x.id === id);
  const sick = f => !!(f && f.ill && of(f.ill.id));
  const patient = () => S().fish.find(sick) || null;
  const on = () => !!diff().ill;

  // 난이도 조절. 끄면 앓던 베타도 바로 낫는다
  function set(k, v) { diff()[k] = v; let n = 0; if (k === 'ill' && !v) for (const f of S().fish) { delete f.st; if (f.ill) { delete f.ill; n++; } } Core.save(); return n; }

  const gut = f => typeof Feed !== 'undefined' && !!(Feed.status && Feed.status(f).gut);   // 유산균을 먹여 속이 편한지
  // 앓을 까닭. 까닭이 없는 베타는 앓지 않는다. 모험, 쇼, 교배, 플레어링, 낯선 물, 거른 물갈이, 찬물은 모두 숨은 스트레스(stress.js) 하나로 모이고, 과식만 따로다. [까닭, 무게]를 큰 것부터 돌려준다
  const WHY = { trip: '모험이 조금 고됐나 봐요', show: '베타 쇼에 나가느라 긴장했나 봐요', mate: '짝짓기를 하고 기운이 빠졌나 봐요', flare: '지느러미를 너무 오래 펴고 있었나 봐요', dirty: '물갈이를 거른 날이 있었어요', guest: '낯선 물에 익숙해지는 중이에요', cold: '밤 물이 차가웠나 봐요', glut: '먹보라서 탈이 나기 쉬워요' };
  function risks(f) {
    const L = [], n = X().risk(f); if (n) L.push([X().why(f), n]); if (f.temper === 'glut' && !gut(f)) L.push(['glut', .2]);
    return L.sort((a, b) => b[1] - a[1]);
  }
  const risk = f => risks(f).reduce((n, x) => n + x[1], 0), whyText = f => f.ill && WHY[f.ill.why] || '';
  // 무엇에 걸리기 쉬운지. 돌본 모습에 따라 달라지고, 아직 못 만난 병이 조금 더 잘 나온다
  function weights(f) {
    const h = H(), se = Core.season(), guest = S().day <= h.guest, w = {
      ich: guest ? 3 : .6, velvet: guest ? 2 : .5, finrot: h.dirty ? 2.5 : .7, ammonia: h.dirty ? 4 : .4, needle: h.dirty ? 3 : 1.1,
      chill: h.heater ? 0 : [.3, .1, 1.2, 2.5][se], bloat: (f.temper === 'glut' ? 3 : 1.9) * (gut(f) ? .15 : 1) };   // 변비는 흔한 편. 유산균을 먹이면 드물다
    if (typeof Feed !== 'undefined' && Feed.status && Feed.status(f).left > 0 && !h.pipette) w.ammonia *= 1.6; if (h.pipette) w.ammonia *= .5;   // 남긴 먹이가 물을 흐린다
    const why = (risks(f)[0] || [])[0]; if (/trip|show|mate|flare/.test(why)) { w.ich *= 2.5; w.velvet *= 2; w.finrot *= why === 'trip' || why === 'show' ? 1.6 : 3; } if (why === 'glut') w.bloat *= 4; if (why === 'cold') w.chill *= 2;   // 까닭에 어울리는 병이 온다
    if (h.net) { w.ich *= .25; w.velvet *= .25; }
    if (h.heater) w.needle *= .6;
    for (const k in w) if (!h.book[k]) w[k] *= 1.8;
    return w;
  }
  function chance(L = S().fish) {                                 // 까닭을 가진 베타가 많고 무거울수록 잦다
    const h = H(), r = RATE[diff().rate] || RATE.mid, all = Math.min(2.5, L.reduce((n, f) => n + risk(f), 0)); if (!all) return 0; if (!h.count) return .35;
    return Math.min(.7, r.base * PUSH * all) * (h.heater ? .85 : 1) * (h.net ? .85 : 1);
  }
  function fall(f, id) {
    const h = H(), k = of(id), like = [...k.like]; f.ill = { why: (w => id === 'chill' && w === 'dirty' ? 'cold' : w)((risks(f)[0] || [''])[0]), id, day: S().day, phase: 'look', seen: {}, left: k.days, tended: 0, tries: 0, pick: [id, ...(h.loupe ? like.sort(() => R() - .5).slice(0, 1) : like)].map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]) };
    h.last = S().day; h.count++; return f.ill;
  }
  // 아침마다 부른다. clean: 어제 물갈이를 했는지, cared: 어제 돌보기를 마쳤는지, busy: 다른 큰 소식이 있는지
  function morning({ clean, cared, busy } = {}) {
    if (!S()) return []; const h = H(), s = S(), out = [];
    h.dirty = clean ? 0 : h.dirty + 1;
    const ids = s.fish.map(f => f.id); if (h.known) { const N = s.fish.filter(f => (f.wild || f.lost) && !h.known.includes(f.id)).map(f => f.id); if (N.length) { h.guest = s.day + 3; h.fresh = N; } } h.known = ids;
    if (!on()) { for (const f of s.fish) { delete f.ill; delete f.st; } return out; }
    X().night({ clean, dirty: h.dirty, cold: Core.season() >= 2 && !h.heater && !(s.warm >= s.day) }); if (h.guest === s.day + 3) for (const f of s.fish) if ((h.fresh || []).includes(f.id)) X().newcomer(f, h.net);
    const p = patient();
    if (p) {
      const i = p.ill; if (i.phase === 'care' && (i.tended || clean || cared)) { i.left -= i.id === 'bloat' && gut(p) ? 2 : 1; i.tended = 0; }
      if (i.phase === 'care' && i.left <= 0) { out.push(recover(p, 1)); } else if (s.day - i.day >= 8) out.push(recover(p, 0));   // 놓아두어도 할머니가 돌봐 준다
      return out;
    }
    if (!busy && !h.worn) { const f = s.fish.find(X().weary); if (f) { h.worn = s.day; out.push('worn:' + f.id); return out; } }   // 처음 한 번만 할머니가 알려 준다
    if (busy || s.act < 2 || s.day < 4 || s.day - h.last < (RATE[diff().rate] || RATE.mid).gap && h.count) return out;
    const sell = s.stand.filter(x => x && x.sell).map(x => x.id), L = s.fish.filter(f => !f.family && !sell.includes(f.id) && s.day - (f.well || -99) >= 10 && risk(f) > 0); if (!L.length || R() >= chance(L)) return out;
    let at = R() * L.reduce((n, f) => n + risk(f), 0); const f = L.find(f => (at -= risk(f)) < 0) || L[0], w = weights(f); let r = R() * Object.values(w).reduce((a, b) => a + b, 0), id = 'bloat';
    for (const k in w) if ((r -= w[k]) < 0) { id = k; break; }
    fall(f, id); out.push('ill:' + f.id); return out;
  }
  function recover(f, mine) { const id = f.ill.id; f.well = S().day; H().last = S().day; delete f.ill; X().clear(f); if (mine) Core.love(f, 3); return `well:${f.id}:${id}:${mine}`; }

  // ---------- 살피고, 맞히고, 돌보기 ----------
  // 그 아이의 어항에 돌, 나무, 집, 장식처럼 딱딱한 것이 있는지. 없으면 모서리나 장식 다듬기 대신 어항 벽 이야기를 한다
  const hard = f => { const T = Core.tankFor && Core.tankFor(f); return !!(T && (T.items || []).some(i => (DECOR.find(d => d.id === i.id) || { cat: 'plant' }).cat !== 'plant')); };
  // 살핀 곳의 글. 물은 지금 어항과 맞춘다: 장식이 없는데 모서리 이야기를 하거나, 방금 물을 갈았는데 흐리다고 하지 않게
  function clue(f, w) {
    const id = f.ill.id, s = of(id).clues[w]; if (w !== 'water') return s; const now = (S().fedClean || [])[1];
    if (id === 'finrot') return (now ? '갈기 전 물이 조금 흐렸고' : '물이 조금 흐리고') + (hard(f) ? ', 장식에 까끌한 모서리가 있어요.' : ', 어항 벽이 미끈거려요.').replace('미끈거려요', now ? '미끈거렸어요' : '미끈거려요');
    if (id === 'ammonia' && now) return '갈기 전에는 남은 먹이가 바닥에 쌓여 있었어요. 그 물은 시험지 색이 짙게 변해요.';
    return now ? s : s.replace('물은 맑아요.', '물은 맑고, 벽에 이끼만 조금 있어요.');
  }
  function look4(f, where) { f.ill.seen[where] = 1; Core.save(); return clue(f, where); }
  const canGuess = f => Object.keys(f.ill.seen).length >= 2;
  function guess(f, id) {                                         // 틀려도 벌은 없고, 왜 아닌지 알려 준다
    const i = f.ill, k = of(i.id); if (id !== i.id) { i.tries++; i.pick = i.pick.filter(x => x !== id); Core.save(); return { ok: 0, why: `${of(id).name}이라면 ${of(id).key}${batchim(of(id).key) ? '이' : '가'} 보여야 해요.` }; }
    const h = H(), first = !h.book[id], s = S(); i.phase = 'plan'; h.book[id] = h.book[id] || { day: s.day, n: 0 }; h.book[id].n++; let coin = 0, all = 0;
    if (first) { coin = 30; Core.learn('nature', 1); if (!h.all && ILLNESS.every(x => h.book[x.id])) { h.all = s.day; all = 1; coin += 150; } s.coin += coin; }
    Core.save(); return { ok: 1, first, coin, all };
  }
  const batchim = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 > 0; };
  function choices(f) {                                           // 돌봄 카드 네 장: 맞는 것 둘, 아닌 것 둘
    const i = f.ill, k = of(i.id); if (!i.cards) { const no = Object.keys(CARES).filter(c => !k.care.includes(c)).map(c => [R(), c]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]); i.cards = [...k.care, ...no].map(c => [R(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]); i.done = []; }
    return i.cards;
  }
  function treat(f, c) {
    const i = f.ill, k = of(i.id); if (k.care.includes(c)) { if (!i.done.includes(c)) { i.done.push(c); if (c === 'med' && typeof Feed !== 'undefined') Feed.take('med'); } const go = k.care.every(x => i.done.includes(x)); if (go) { i.phase = 'care'; i.tended = 1; } Core.save(); return { ok: 1, go }; }
    return { ok: 0, why: k.also.includes(c) ? '해도 괜찮지만, 먼저 할 일이 따로 있어요.' : c === 'med' ? '약은 꼭 필요할 때만 써요. 이번에는 다른 돌봄이 맞아요.' : c === 'fast' ? '잘 먹는 것도 힘이 돼요. 이번에는 굶길 까닭이 없어요.' : '나쁜 일은 아니지만 이번 까닭과는 맞지 않아요.' };
  }
  function buy(k) { const s = S(), h = H(), g = GOODS[k]; if (h[k] && !g.uses || s.coin < g.price) return false; s.coin -= g.price; if (typeof Boon !== 'undefined') Boon.spend(g.price); if (g.uses) Core.give(k, g.uses); else h[k] = 1; if (typeof Stock !== 'undefined') Stock.saw([k]);
    const i = k === 'loupe' && (patient() || {}).ill; if (i && i.phase === 'look' && i.pick.length > 2) { const no = i.pick.filter(x => x !== i.id), one = no[Math.floor(R() * no.length)]; i.pick = i.pick.filter(x => x === i.id || x === one); }   // 이미 앓는 아이에게도 바로 쓴다
    Core.save(); return true; }

  // 그림에 넘기는 값. 건강하면 null. 나아 갈수록 옅어진다
  const memo = new WeakMap();                                     // 매 프레임 부르므로 상태가 바뀔 때만 새로 만든다
  function look(f) { if (f.sore) return f.sore; const w = typeof Warm !== 'undefined' && Warm.look(f); if (w) return w; if (!sick(f)) return X().look(f); const key = sig(f), m = memo.get(f); if (m && m.key === key) return m.o; const k = of(f.ill.id), p = f.ill.phase === 'care' ? .25 + .55 * f.ill.left / k.days : 1, o = { white: 0, gold: 0, ragged: 0, belly: 0, dark: 0, clamp: 0, slow: 0, low: 0, top: 0, tilt: 0, rub: 0, needle: 0 }; for (const x in k.look) o[x] = k.look[x] * p; memo.set(f, { key, o }); return o; }
  const sig = f => f.sore ? 'sc' + f.soreKey : sick(f) ? f.ill.id + (f.ill.phase === 'care' ? f.ill.left : 'x') : X().level(f) || '';

  return { risks, risk, whyText, RATE, GOODS, diff, H, of, sick, patient, on, set, morning, fall, chance, weights, observe: look4, clue, hard, canGuess, guess, choices, treat, buy, look, sig, gut, set rnd(r) { R = r; } };
})();
if (typeof module !== 'undefined') module.exports = Health;
