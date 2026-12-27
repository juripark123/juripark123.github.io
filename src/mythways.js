// 찾아오는 환상의 베타. 모험에서 우연히 만나는 대신, 마을에서 어떤 일을 마치면 며칠 안에 집 앞 물가로 찾아온다
// 조건은 게임에서 이미 하던 일로만 정했다(어항, 이웃, 쇼, 놀이, 마을). 언제 마쳐도 되고, 못 맞이해도 물가에서 계속 기다린다
// 새 조건을 더할 때: W에 한 줄(say 할 일, at 지금까지 한 수, n 필요한 수, came 찾아온 까닭, land 물가 그림). from: 2면 둘째 해부터
// 저장: S.myth.call 지금 물가에서 기다리는 아이, last 마지막으로 찾아온 날, seen { 아이: 맞이한 날 }. 만난 날(met)은 모험과 같은 자리에 적는다
const MythWay = (() => {
  const S = () => Core.S, D = () => S().myth = S().myth || { met: {}, n: {}, wait: {} }, len = o => Object.keys(o || {}).length, sum = (o, f = x => +x || 0) => Object.values(o || {}).reduce((a, b) => a + f(b), 0);
  const GAP = 4, AGAIN = 28;                                      // 찾아오는 사이, 보내거나 인사만 한 아이가 다시 들르기까지의 날
  const W = {
    leaf: { say: '어항에 물풀 여섯 포기 심기', at: () => Plants.planted(), n: 6, came: '싱싱한 물풀 냄새를 따라왔어요', land: 'forest' },
    melon: { say: '마을 축제 놀이 두 번 하기', at: () => len((S().fair || {}).done), n: 2, came: '축제 소리를 듣고 굴러왔어요', land: 'farm' },
    ink: { say: '할머니의 일지 여섯 장 모으기', at: () => ((S().diary || {}).pages || []).length, n: 6, came: '일지의 먹 냄새를 따라왔어요', land: 'peat' },
    jade: { say: '어항 장식 열 가지 모으기', at: () => len(S().decor), n: 10, came: '고운 장식을 구경하러 왔어요', land: 'ruins' },
    puff: { from: 2, say: '떠난 베타의 새집 네 곳 구경하기', at: () => len(S().homeStamp), n: 4, came: '멀리 간 아이들의 소식을 싣고 왔어요', land: 'field' },
    lotus: { from: 2, say: '푹 쉬는 어항 세 개 만들기', at: () => Plants.cozies(), n: 3, came: '쉬기 좋은 어항이 있다는 말을 들었어요', land: 'lotus' },
    knit: { from: 2, say: '이웃의 사연 다섯 가지 듣기', at: () => sum(S().bond, b => b.told || 0), n: 5, came: '따뜻한 이야기가 들려서 왔어요', land: 'field' },
    honey: { from: 2, say: '할머니의 뜰에 열 가지 놓기', at: () => (S().yard || {}).n || 0, n: 10, came: '뜰에서 달콤한 냄새가 났어요', land: 'forest' },
    song: { from: 2, say: '리듬 헤엄에서 별 셋 모으기', at: () => sum(S().rhythm, r => (r && r.star) || 0), n: 3, came: '박자를 맞추는 소리를 들었어요', land: 'marsh' },
    silk: { from: 2, say: '이웃 네 명과 집들이하기', at: () => len((S().party || {}).got), n: 4, came: '손님이 많은 집이라고 들었어요', land: 'wash' },
    glass: { from: 2, say: '집에서 한 가지 테마로 방 꾸미기', at: () => len((S().nook || {}).full), n: 1, came: '창가에 비친 고운 방을 보았어요', land: 'ruins' },
    lamp: { from: 2, say: '마을에 세 가지 세우기', at: () => Town.PLAN.filter(p => Town.has(p.id)).length, n: 3, came: '마을 불빛이 밝아져서 왔어요', land: 'lotus' },
    gear: { from: 2, say: '기록이 있는 놀이 다섯 가지 해 보기', at: () => Object.values(S().play || {}).filter(r => r && r.best > 0).length, n: 5, came: '재미있는 소리가 나서 왔어요', land: 'mill' },
    pearl: { from: 2, say: '베타 쇼에서 금 리본 다섯 개 받기', at: () => sum((S().show || {}).gold), n: 5, came: '쇼 소문이 바다까지 들렸어요', land: 'nipa' },
    angel: { from: 2, say: '지친 손님 베타 다섯 마리 돌봐 주기', at: () => S().guests || 0, n: 5, came: '지친 아이들을 돌본 마음을 보았어요', land: 'lotus' },
    devil: { from: 2, say: '코인 3,000개를 한꺼번에 가져 보기', at: () => S().coin, n: 3000, came: '반짝이는 코인 소리에 솔깃했어요', land: 'marsh' } };
  const at = id => Math.min(W[id].n, Math.max(0, W[id].at() || 0)), open = id => !W[id].from || Core.year() >= W[id].from, home = id => S().fish.some(f => f.myth === id);
  // 코인은 쓰면 줄어드니, 한 번이라도 모은 적이 있으면 이룬 것으로 적어 둔다
  const done = id => { const d = D(); if ((d.did || {})[id]) return true; if (at(id) < W[id].n) return false; (d.did = d.did || {})[id] = S().day; return true; };
  for (const id in W) { const K = Myth.KIND[id], was = K.when; K.way = 1; K.hint = W[id].say; delete K.now; delete K.first; K.when = was ? T => !!(((S().myth || {}).n || {})[id] || ((S().myth || {}).wait || {})[id]) && was(T) : () => false; }   // 예전에 모험에서 찾던 네 아이는 쌓인 확률이 있으면 모험에서도 그대로 나온다
  // 새 아침: 조건을 마친 아이 하나가 물가에 온다. 한 번에 하나만 기다린다
  function morning() {
    const d = D(), day = S().day; for (const id in W) if (open(id)) done(id);
    if (d.call && !home(d.call)) return ''; delete d.call; if (day < 4 || day < (d.last || 0) + GAP) return '';
    const L = Object.keys(W).filter(id => open(id) && done(id) && !home(id) && (!d.met[id] || day - ((d.seen || {})[id] || d.met[id]) >= AGAIN)).sort((a, b) => !!d.met[a] - !!d.met[b]); if (!L.length) return '';
    d.call = L[0]; d.last = day; return 'myth';
  }
  const face = (id, w = 40) => BookArt.stamp('myth:' + id, !D().met[id], '물가에 온 손님', w * 2, w * 1.5);
  const todo = () => { const id = D().call; if (!id || home(id)) return null; const c = face(id); c.style.cssText = 'width:40px;height:30px'; return { pic: c, name: '물가에 온 손님 만나기', fn: () => go(), why: 'star' }; };
  function news() {
    const id = D().call; if (!id) return; return new Promise(ok => { let meet = 0; const p = sheet('물가에 손님이 왔어요', [face(id, 160), el('p', { class: 'center' }, W[id].came), el('p', { class: 'row muted', style: 'justify-content:center' }, pict('star'), W[id].say)], { foot: [btn('나중에', () => p.close(), 'sub'), btn('만나러 가기', () => { meet = 1; p.close(); })], onclose: () => { if (meet) go(ok); else ok(); } }); BookArt.watch(p.box); });
  }
  // 집 앞 물가에서 만난다. 하루의 시간은 쓰지 않는다. 자리가 없거나 그냥 와도 다음에 다시 만난다
  function go(after) {
    const id = D().call; if (!id || home(id)) return after && after(); while (sheets.length) { const q = sheets.at(-1); q.close(); if (sheets.at(-1) === q) break; }
    const T = { land: W[id].land, n: 1, max: 1, got: {}, life: [] };
    Myth.start(id, T, async () => { World.leave(); World.stageFull(); const own = S().fish[Math.max(0, S().cur)] || S().fish[0]; if (own) stage.put(own); World.room(); Home.ui(); if (T.kin && S().fish.includes(T.kin)) await new Promise(ok => Arrive.play(T.kin, ok)); after && after(); });
  }
  // 만난 뒤 myth.js가 부른다. room 0이면 자리가 없어서 계속 기다린다
  function greeted(id, room) { const d = D(); if (d.call !== id || !room) return; delete d.call; d.last = S().day; (d.seen = d.seen || {})[id] = S().day; }
  const word = f => (D().seen || {})[f.myth] ? '우리 집을 찾아온 환상의 베타예요.' : '모험에서 만난 환상의 베타예요.';
  // 도감: 얼마나 했는지. 아직 때가 아니면 언제부터인지
  const gauge = id => !W[id] ? null : D().call === id ? el('p', { class: 'row', style: 'justify-content:center' }, pict('star'), '지금 물가에서 기다려요') : !open(id) ? el('p', { class: 'muted center' }, '둘째 해부터 찾아와요') : done(id) ? el('p', { class: 'muted center' }, '다 했어요. 며칠 안에 찾아와요') : el('div', { class: 'row count', role: 'img', 'aria-label': `${at(id)} / ${W[id].n}` }, el('div', { class: 'grow' }, meter(at(id), W[id].n)), el('b', {}, `${at(id).toLocaleString()}/${W[id].n.toLocaleString()}`));
  return { W, at, open, done, morning, todo, news, go, greeted, word, gauge };
})();
