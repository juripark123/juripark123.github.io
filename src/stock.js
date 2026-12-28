// 가게에 물건이 차례로 들어오는 규칙. 잡화점의 용품, 장식, 바닥, 배경지, 조명이 함께 쓴다. 다른 가게도 Stock.add로 자기 선반을 넣어 쓴다
// 물건의 from이 선반 이름이다. 그 선반이 열리기 전에는 보이지 않는다. from이 없으면 처음부터 있다. fresh: 1은 이 규칙과 함께 새로 생긴 물건
// 선반은 한 일(when)로 열리고, 안 해도 day가 되면 열린다. 빨리 해도 min보다 먼저 열리지는 않는다. 가게마다 하루에 하나, 이틀은 띄운다
// 저장: S.stock = { old: 1, open: { 선반: 열린 날 }, fresh: { 물건: 1 } }. 예전 저장(old)은 전부터 팔던 것이 다 보이고, 새로 생긴 것만 날마다 한 선반씩 들어온다
const Stock = (() => {
  const S = () => Core.S, SHOPS = {}, WAIT = 2, size = o => Object.keys(o || {}).length;
  // [when: 지금까지 한 만큼, need: 이만큼 하면 열린다]. say는 "다음 새 물건"에 보이는 말
  const add = (shop, shelves, o = {}) => { SHOPS[shop] = { ...o, shelves }; };
  add('goods', [
    { id: 'path', say: '모험 두 번', when: s => s.trips, need: 2, day: 4, min: 3 },
    { id: 'three', say: '베타 세 마리', when: s => s.fish.filter(f => !f.family).length, need: 3, day: 7, min: 4 },
    { id: 'ra', say: '모험 네 번', when: s => s.trips, need: 4, day: 9, min: 5 },
    { id: 'baby', say: '첫 새끼 만나기', when: s => s.broods, need: 1, day: 10, min: 6 },
    { id: 'help', say: '부탁 들어주기 세 번', when: s => s.questDone, need: 3, day: 13, min: 8 },
    { id: 'rb', say: '부탁 들어주기 다섯 번', when: s => s.questDone, need: 5, day: 15, min: 9 },
    { id: 'forest', say: '모험 여섯 번', when: s => s.trips, need: 6, day: 16, min: 10 },
    { id: 'lamp', say: '첫 등불 켜기', when: s => s.lanterns.filter(Boolean).length, need: 1, day: 19, min: 12 },
    { id: 'rc', say: '모험 열 번', when: s => s.trips, need: 10, day: 21, min: 13 },
    { id: 'pair', say: '새끼 떼 세 번', when: s => s.broods, need: 3, day: 22, min: 14 },
    { id: 'nurse', say: '아픈 베타 돌보기', when: s => size((s.health || {}).book), need: 1, day: 25, min: 8 },
    { id: 'rd', say: '새끼 떼 다섯 번', when: s => s.broods, need: 5, day: 27, min: 17 },
    { id: 'cards', say: '카드 여섯 장', when: s => size(s.cards), need: 6, day: 28, min: 18 },
    { id: 'deep', say: '모험 열네 번', when: s => s.trips, need: 14, day: 31, min: 20 },
    { id: 're', say: '부탁 들어주기 아홉 번', when: s => s.questDone, need: 9, day: 33, min: 21 },
    { id: 'lamp2', say: '등불 두 개', when: s => s.lanterns.filter(Boolean).length, need: 2, day: 35, min: 22 },
    { id: 'tanks', say: '어항 여섯 개', when: s => s.cap, need: 6, day: 39, min: 25 },
    { id: 'rf', say: '모험 스무 번', when: s => s.trips, need: 20, day: 41, min: 26 },
    { id: 'town', say: '부탁 들어주기 열두 번', when: s => s.questDone, need: 12, day: 43, min: 28 },
    { id: 'lamp3', say: '등불 세 개', when: s => s.lanterns.filter(Boolean).length, need: 3, day: 47, min: 30 },
    { id: 'rg', say: '카드 열 장', when: s => size(s.cards), need: 10, day: 49, min: 31 },
    { id: 'master', say: '카드 열두 장', when: s => size(s.cards), need: 12, day: 51, min: 33 },
    { id: 'rh', say: '부탁 들어주기 스무 번', when: s => s.questDone, need: 20, day: 57, min: 36 },
    { id: 'ri', say: '모험 서른 번', when: s => s.trips, need: 30, day: 64, min: 42 },
  ], { name: '잡화점', go: () => World.enter('goods') });

  const swatches = () => typeof TANK_FLOORS === 'undefined' ? [] : [['floor', TANK_FLOORS], ['water', TANK_WATERS], ['light', TANK_LIGHTS]].flatMap(([k, L]) => L.map(o => ({ ...o, id: k + ':' + o.id })));
  const every = () => [...(typeof DECOR === 'undefined' ? [] : DECOR), ...(typeof Health === 'undefined' ? [] : Object.entries(Health.GOODS).map(([id, g]) => ({ ...g, id }))), ...swatches()];
  const shopOf = shelf => Object.keys(SHOPS).find(k => SHOPS[k].shelves.some(x => x.id === shelf));
  function box() {
    const s = S(); if (s.stock) { if (!s.stock.v) shut(s.stock); return s.stock; } s.stock = { v: 1, old: 1, open: {}, fresh: {} };
    for (const k in SHOPS) SHOPS[k].shelves[0] && !SHOPS[k].door && arrive(SHOPS[k].shelves[0]);                     // 하던 저장은 첫 선반을 바로 받는다
    return s.stock;
  }
  // door 가게(수초 가게)는 첫 선반과 함께 문을 연다. 예전 판에서 너무 일찍 열린 가게는 한 번 닫는다. 산 물건은 그대로 남는다
  function shut(b) {
    b.v = 1; for (const k in SHOPS) { const o = SHOPS[k], x = o.shelves[0]; if (!o.door || !b.open[x.id] || S().day >= x.min) continue; const ids = o.shelves.map(x => x.id); for (const id of ids) delete b.open[id]; for (const d of every()) if (ids.includes(d.from)) delete b.fresh[d.id]; if (o.shut) o.shut(); }
  }
  const open = d => !d.from || !shopOf(d.from) || (box().old && !d.fresh) || !!box().open[d.from];
  const of = shelf => every().filter(d => d.from === shelf && !(box().old && !d.fresh));            // 이 선반이 열리면 새로 보이는 것
  function arrive(x) { const b = box(), L = of(x.id); b.open[x.id] = S().day; for (const d of L) b.fresh[d.id] = 1; return L.length; }
  const count = x => Math.min(x.need || 1, Math.floor(+x.when(S()) || 0)), done = x => count(x) >= (x.need || 1), ready = x => S().day >= x.day || S().day >= (x.min || 0) && done(x);
  const rest = k => SHOPS[k].shelves.filter(x => !box().open[x.id] && of(x.id).length);
  // 아침마다 core.js가 부른다. 새 물건이 온 가게를 S.today.stock에 적는다
  function morning() {
    const s = S(), b = box(), out = [];
    for (const k in SHOPS) { const last = Math.max(0, ...SHOPS[k].shelves.map(x => b.open[x.id] || 0)); if (last && s.day - last < (b.old ? 1 : WAIT)) continue; const x = rest(k).find(ready); if (x && arrive(x)) out.push(k); }
    if (out.length) s.today.stock = out; return out;
  }
  const isNew = id => !!box().fresh[id], sort = L => [...L].sort((a, b) => isNew(b.id) - isNew(a.id));
  const saw = ids => { const b = box(); let n = 0; for (const id of ids) if (b.fresh[id]) { delete b.fresh[id]; n++; } if (n) Core.save(); return n; };
  // 가게에 아직 안 본 새 물건이 있는지. want로 좁혀 볼 수 있다. 바닥, 배경지, 조명은 꾸미기 화면에서만 보이므로 뺀다
  const news = (shop, want = () => true) => { const b = box(); if (!size(b.fresh)) return false; return every().some(d => b.fresh[d.id] && !d.id.includes(':') && shopOf(d.from) === shop && want(d)); };
  const lately = d => S().day - (box().open[d.from] || 0) < 4;   // 마을 이름표의 NEW는 나흘만. 안 들르면 한 해 내내 붙어 있었다
  const next = shop => SHOPS[shop] ? rest(shop)[0] || null : null;

  // ---------- 화면 ----------
  const badge = id => isNew(id) ? el('b', { class: 'new' }, 'NEW') : null;
  function hint(shop) {
    const x = next(shop); if (!x) return null; const n = count(x), need = x.need || 1, s = S();
    return el('div', { class: 'stocknext' }, pict('basket'), el('span', {}, el('b', {}, '다음 새 물건 : '), ready(x) ? '곧 들어와요' : done(x) ? x.min - s.day < 2 ? '내일 들어와요' : `${x.min - s.day}일 뒤에 들어와요` : `${x.say}${need > 1 ? ` (${n}/${need})` : ''}`.replace(/ (?=[^ ]*번)/, '\u00a0')), ready(x) || done(x) ? null : el('small', {}, x.day - s.day < 2 ? '늦어도 내일' : `늦어도 ${x.day - s.day}일 뒤`));
  }
  // 새 물건이 놓인 선반을 바로 편다. 가게 안의 빨간 점을 하나씩 눌러 찾지 않아도 된다
  const see = d => !d.cat ? HealthView.shop() : World.shop(!d.price);
  // 오늘 새 물건이 온 가게. 아침 소식과 "오늘" 줄에 쓴다. 보고 나면 사라진다
  function today() {
    const L = (S().today.stock || []).filter(k => SHOPS[k] && news(k)), k = L.find(k => SHOPS[k].door && box().open[SHOPS[k].shelves[0].id] === S().day) || L[0]; if (!k) return null; const d = every().find(d => isNew(d.id) && !d.id.includes(':') && shopOf(d.from) === k);
    const door = SHOPS[k].door && box().open[SHOPS[k].shelves[0].id] === S().day;
    return { name: door ? `${josa(SHOPS[k].name, '이', '가')} 문을 열었어요` : `${SHOPS[k].name}에 새 물건이 왔어요`, short: door ? SHOPS[k].name : '새 물건', go: () => { SHOPS[k].go(); if (k === 'goods') see(d); }, pic: n => typeof DECOR !== 'undefined' && DECOR.includes(d) ? Easy.decor(d.id, n) : pict(d.id) };
  }
  return { add, box, open, isNew, sort, saw, news, lately, next, morning, badge, hint, today, shelves: k => SHOPS[k].shelves, of };
})();
if (typeof module !== 'undefined') module.exports = Stock;
