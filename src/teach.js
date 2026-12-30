// 할머니 한마디: 게임의 중요한 개념을 처음 만나는 그 자리에서 하나씩, 한두 문장으로 알려 준다
// 창에서는 제목 아래 한 줄로(into), 방과 마을과 가게에서는 말풍선으로(look) 나온다. 하던 것을 막지 않는다
// S.teach = { 이야기: 들은 날, off }. 오프닝을 마칠 때 만든다. 없으면 예전부터 하던 기록이라 아무 말도 하지 않는다. 다시 보기는 더보기 > 기록
const Teach = (() => {
  const S = () => Core.S, T = () => S().teach, on = () => !!S() && !S().raw && !!T() && !T().off, heard = k => !!T()[k];
  // in: 이 제목의 창이 열릴 때. at: 방이나 마을에서 볼 때. ok: 아직 이르면 false
  // ring: 말하는 동안 밝힐 자리(방과 마을). lit: 창 안에서 밝힐 자리. 쉼표로 나누지 않고 [차례로 찾을 것]으로 적는다. 앞의 것이 없으면 뒤의 것
  const LIST = [
    { k: 'slot', pic: 'noon', name: '하루', at: 'room village', ring: ['.clock'], ok: () => S().slot > 0, say: () => '해가 한 칸 옮겨 갔지? 모험, 진열대 장사, 베타 공부, 베타 쇼를 하면 시간이 간단다. 돌보기와 놀이는 마음껏 해도 괜찮아.' },
    { k: 'hidden', pic: 'dna', name: '숨은 형질', in: t => t === '숨은 꼬리가 나타났어요' || t === '교배' && S().broods > 0, lit: ['.gfold', '.tank'], say: () => '겉으로 안 보여도 속에 숨기고 있는 모습이 있단다. 엄마 아빠가 같은 걸 숨기고 있으면 새끼에게서 나타나지.' },
    { k: 'keep', pic: 'tank', name: '한 집에 하나', lit: ['.brood'], say: () => '베타는 저희끼리 싸워서 어항 하나에 한 마리씩 산단다. 함께 살 아이만 간직하고, 나머지는 좋은 집으로 분양하고 코인을 받으렴.' },
    { k: 'fry', pic: 'fry', name: '새끼', in: t => t === '치어장', lit: ['.pens .pen:not(.more)', '.growth'], say: () => '새끼는 해가 한 칸 옮겨 갈 때마다 자라서, 하루 반이면 다 큰단다. 무슨 색인지는 다 자라야 알 수 있어.' },
    { k: 'lamp', pic: 'lantern', name: '등불', in: t => /^(봄|여름|가을|겨울) \d+일/.test(t), at: 'village', ring: ['.lampbtn'], lit: () => [`.lamps .tile:nth-child(${Core.season() + 1})`], ok: () => Core.lampNow() >= 0,
      say: () => '계절마다 등불을 하나씩 켜 보자꾸나. ' + (S().lanterns[0] || Core.season() ? '무엇을 하면 켜지는지는 달력에 적혀 있단다.' : `봄 등불은 꼬리가 서로 다른 세 마리를 진열대에 놓으면 켜져. ${Core.GOALS[0].own} 마리는 우리 집에서 태어난 아이로 말이야.`) },
    { k: 'ask', pic: 'note', name: '부탁', in: t => /의 부탁$/.test(t) && !/할머니/.test(t), lit: ['.note.ask:has(.fchip)', '.note.ask'], say: () => '이웃이 찾는 걸 구해 주면 코인을 준단다. 재료는 모험에서 줍고, 어려운 부탁은 안 들어줘도 괜찮아.' },
    { k: 'stand', pic: 'stand', name: '진열대', in: t => t === '집 앞 진열대', lit: ['.shelf'], say: () => '여기 놓아도 네 아이란다. 손님은 구경값만 내고 가고, 떠돌이 상인이 사고 싶어 해도 보낼지는 네가 정하면 돼.' },
    { k: 'bag', pic: 'bag', name: '재료', in: t => t === '집에 돌아왔어요', ok: () => Object.values(S().mats).some(n => n > 0), lit: ['.tiles'], say: () => '주워 온 재료는 가방에 모인단다. 이웃의 부탁을 들어주거나 잡화점에서 장식을 만들 때 쓰렴.' },
    { k: 'goods', pic: 'basket', name: '장보기', at: 'shop', ring: ['.tray :is([aria-label="먹이와 영양제"],[aria-label="돌봄 용품"])'], ok: () => !!$('#ui .tray [aria-label="먹이와 영양제"]'), say: () => '먹이와 물갈이약은 쓸 때마다 줄어든단다. 떨어지기 전에 여기서 사 두렴.' },
    { k: 'study', pic: 'study', name: '공부', in: t => t === '베타 공부', say: () => '공부를 하면 베타가 속에 숨긴 모습을 더 잘 알아본단다. 교배할 때 어떤 새끼가 나올지 짐작하기 쉬워지지.' },
    { k: 'book', pic: 'book', name: '도감', in: t => t === '도감', lit: ['.tabs button'], say: () => '처음 만난 색과 꼬리는 여기에 남고 코인도 받는단다. 카드에 적힌 모습을 다 갖춘 아이를 간직하면 카드도 얻지.' },
    { k: 'show', pic: 'show', name: '베타 쇼', in: t => t === '베타 쇼', say: () => '베타 쇼에는 너와 친한 아이만 나갈 수 있단다. 쓰다듬고 놀아 주면 하트가 차지.' },
    { k: 'ill', pic: 'health', name: '아플 때', say: () => '지느러미를 접고 구석에 있으면 지친 거란다. 하루 쉬게 하고 물을 갈아 주렴. 아파도 돌봐 주면 꼭 낫는단다.' },   // 처음 지치거나 아픈 날의 이야기는 healthview.js가 한다. 여기서는 다시 보기에만 나온다
  ];
  const of = k => LIST.find(x => x.k === k), learn = k => { if (S() && T() && !heard(k)) { T()[k] = S().day; Core.save(); } };
  const stop = () => { T().off = 1; Core.save(); drop(); document.querySelectorAll('.teach').forEach(x => x.remove()); toast('더보기의 기록에서 다시 볼 수 있어요', 3400); };
  // 얼굴, 말, 닫기. 닫기는 어디를 눌러도 되고 "그만 듣기"는 앞으로의 말도 멈춘다
  function card(x, cls, end) {
    return el('div', { class: 'teach ' + cls, role: 'status', onclick: e => { if (e.target.closest('.tstop')) return; Sound.tap(); learn(x.k); end(); } }, Easy.face('granny', cls === 'inrow' ? 58 : 76),
      el('div', { class: 'grow' }, el('p', {}, x.say()), el('div', { class: 'tends' }, el('button', { type: 'button', class: 'tstop', onclick: () => { Sound.tap(); stop(); } }, '그만 듣기'), el('button', { type: 'button', class: 'tok' }, '알겠어요'))));
  }
  // 말하는 자리만 밝히고 나머지는 어둡게. 밝힌 것은 통통 튄다. 화면이 새로 그려져도 따라가고, 말(c)이 사라지면 함께 걷힌다
  // 어두운 곳을 누르면 "알겠어요"와 같고, 밝힌 단추를 누르면 말을 닫고 그 단추가 눌린다
  function spot(c, root, list, end, box) {
    if (!list) return; const born = performance.now(), hole = el('i'), veil = el('div', { class: 'tspot', hidden: true, onclick: e => { if (performance.now() - born < 600) return; const b = L.find(x => { const r = x.getBoundingClientRect(); return e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6; }); end(); const go = b && (b.matches('button') ? b : null); if (go) go.click(); else Sound.tap(); } }, hole);
    let L = [], was = '', back = null; c.before(veil);
    const off = () => { L.forEach(x => x.classList.remove('tring')); veil.remove(); if (back !== null && box.isConnected) box.scrollTop = back; };
    function find() { for (const q of list) { const M = [...root().querySelectorAll(q)].filter(x => x.offsetWidth); if (M.length) return M; } return []; }
    { const s = getComputedStyle(veil.parentNode); veil.style.inset = ['Top', 'Right', 'Bottom', 'Left'].map(k => -parseFloat(s['border' + k + 'Width']) + 'px').join(' '); }   // 테두리 그림이 있는 창은 테두리까지 덮는다
    (function tick() {
      if (!c.isConnected) return off(); const M = find(); for (const x of L) if (!M.includes(x)) x.classList.remove('tring'); L = M;
      const h = veil.parentNode.getBoundingClientRect(), v = box && L[0] && box.contains(L[0]) ? box.getBoundingClientRect() : h; let a = 1e4, b = 1e4, r = -1e4, d = -1e4;
      for (const x of L) { const q = x.getBoundingClientRect(), w = x.offsetWidth / 2, t = x.offsetHeight / 2, X = (q.left + q.right) / 2, Y = (q.top + q.bottom) / 2; a = Math.min(a, X - w); r = Math.max(r, X + w); b = Math.min(b, Y - t); d = Math.max(d, Y + t); if (!x.classList.contains('tring')) { x.style.setProperty('--tk', (1 + Math.min(.16, 16 / x.offsetWidth)).toFixed(3)); x.classList.add('tring'); } }
      if (v !== h && back === null && performance.now() - born > 350 && Math.min(d, v.bottom) - Math.max(b, v.top) < Math.min(90, d - b)) { back = box.scrollTop; box.scrollTop += Math.min(b - v.top - 12, Math.max(0, d - v.bottom + 40)); }   // 창 아래에 숨은 자리는 보이게 올린다. 말이 끝나면 되돌린다
      const P = 8, y0 = Math.max(b - P, v.top), y1 = Math.min(d + P, v.bottom), key = L.length && y1 - y0 > 24 ? [a - P - h.left, y0 - h.top, r - a + P * 2, y1 - y0].map(Math.round).join() : '';
      if (key !== was) { was = key; veil.hidden = !key; const k = key.split(','); if (key) hole.style.cssText = `left:${k[0]}px;top:${k[1]}px;width:${k[2]}px;height:${k[3]}px`; } requestAnimationFrame(tick);
    })();
  }
  const litOf = x => typeof x.lit === 'function' ? x.lit() : x.lit;
  function into(p, k) {
    const x = of(k); if (!on() || heard(k) || p.el.querySelector('.teach')) return; const c = card(x, 'inrow', () => c.remove()); p.box.before(c); spot(c, () => p.el, litOf(x), () => { learn(k); c.remove(); }, p.box); if (pop && pop.k === k) drop();
    setTimeout(() => c.isConnected && learn(k), 1500);            // 열자마자 닫은 창은 들은 것으로 치지 않는다
  }
  const sheet1 = (title, p) => { if (!on()) return; const x = LIST.find(x => x.in && !heard(x.k) && x.in(title) && (!x.ok || x.ok())); if (x) into(p, x.k); };
  // 말풍선: 창이 없고 손이 빈 때만. 자리를 옮기거나 창을 열면 걷고, 다 듣지 못했으면 다음에 다시 나온다
  let pop = null, quiet = { place: '', t: 0 };
  function drop() { if (!pop) return; pop.e.remove(); pop = null; }
  function look() {
    const place = window.place, free = on() && !document.hidden && ['room', 'village', 'shop'].includes(place) && !Opening.on && !$('#sheets').childElementCount;
    if (pop && (!free || pop.place !== place || heard(pop.k) || !pop.x.ok())) drop();
    if (pop) return;
    if (!free || quiet.place === place && performance.now() - quiet.t < 40000) return;   // 한자리에서 잇달아 말하지 않는다
    const x = LIST.find(x => x.at && x.at.includes(place) && !heard(x.k) && x.ok()); if (!x) return;
    const end = () => { learn(x.k); quiet = { place, t: performance.now() }; drop(); }, e = card(x, 'pop at-' + place, end); $('#sheets').before(e); pop = { k: x.k, x, e, place }; spot(e, () => $('#ui'), x.ring, end); Sound.pop();
  }
  setInterval(look, 600);
  // 다시 보기. 아직 못 들은 말도 미리 볼 수 있다
  function open() {
    const p = sheet('할머니 말씀', []), L = () => LIST.filter(x => x.k !== 'lamp' || S().mode === 'story');
    const draw = () => p.fill(el('div', { class: 'tiles c3' }, L().map(x => Easy.tile(x.pic, x.name, () => { const q = sheet(x.name, [World.portrait('granny', x.say())], { ic: x.pic, tap: 1, foot: [btn('알겠어요', () => q.close(), 'wide')] }); }))),
      el('button', { type: 'button', class: 'btn sub wide', 'aria-pressed': String(on()), onclick: () => { Sound.tap(); if (on()) T().off = 1; else { S().teach = { ...(T() || {}) }; delete T().off; } Core.save(); draw(); } }, on() ? '새 말씀 그만 듣기' : '새 말씀 듣기')); draw();
  }
  const row = tile => tile(Easy.face('granny', 54), '할머니 말씀', open, { full: '할머니 말씀. 게임의 기본을 다시 봐요' });
  return { LIST, on, into, sheet: sheet1, look, open, row, start: () => { S().teach = {}; }, get pop() { return pop && pop.k; } };
})();
