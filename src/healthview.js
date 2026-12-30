// 병을 살피고 돌보는 화면, 건강 수첩, 난이도 조절 창
const HealthView = (() => {
  const S = () => Core.S, rows = [];                              // rows: 난이도 조절 창에 줄을 더할 때 쓴다. (d, draw) => 요소
  const WHERE = { body: ['몸', 'eye'], fin: ['지느러미', 'play'], move: ['움직임', 'right'], water: ['물', 'drop'] };
  const REAL = '게임에 맞게 줄인 이야기예요. 실제 베타가 아플 때는 물 온도와 수질을 먼저 재고, 물고기를 보는 수의사와 상의해 주세요.';
  // 지금 손이 필요한지: 아직 살펴보지 않았거나, 낫는 중인데 오늘 물갈이를 안 했을 때
  const due = () => { const f = Health.patient(); return !!f && (f.ill.phase !== 'care' || !S().fedClean[1] && !f.ill.tended); };
  // 앓는 베타의 어항으로 가서 살펴보기 창을 연다
  function go(f) { S().cur = S().fish.indexOf(f); if (window.place === 'tank' && !Home.mode) Home.show(); else { World.stageFull(); Home.enter(); } open(f); }
  // 돌보기 줄의 맨 앞 단추. 아픈 아이가 없으면 나오지 않는다
  const button = () => { const f = Health.patient(); return f ? el('button', { class: 'sickbtn', 'aria-label': `${nameOfFish(f)} ${f.ill.phase === 'care' ? '낫는 중' : '아파요'}`, onclick: () => { Sound.tap(); go(f); } }, el('span', { class: 'sickpic' }, View.picture(f, 60, 44)), f.ill.phase === 'care' ? '낫는 중' : '아파요', due() ? el('i', { class: 'dot' }) : null) : null; };
  // 돌보는 차례. 지금 어디쯤인지 그림으로 보인다
  const STEPS = [['study', '살피기'], ['star', '맞히기'], ['care', '돌보기'], ['health', '낫기']];
  const road = n => el('div', { class: 'sickroad', role: 'img', 'aria-label': `넷 가운데 ${n + 1}번째, ${STEPS[n][1]}` }, STEPS.map(([ic, t], i) => el('span', { class: i === n ? 'now' : i < n ? 'past' : '' }, pict(ic), t)));
  // 어항 화면 위의 알림. 다른 어항의 베타가 앓으면 그쪽으로 데려간다
  function chip(cur) {
    const f = Health.patient(); if (!f) return null; const i = f.ill, n = nameOfFish(f), mine = f === cur;
    const t = i.phase === 'care' ? `${n} ${Health.of(i.id).days - i.left + 1}/${Health.of(i.id).days}일` : `${n} 아파요`;
    return el('div', { class: 'tray', style: 'top:calc(122px + env(safe-area-inset-top));bottom:auto;pointer-events:none' }, el('button', { style: 'pointer-events:auto', onclick: () => { Sound.tap(); if (!mine) { S().cur = S().fish.indexOf(f); if (window.place === 'tank') Home.show(); else { World.stageFull(); Home.enter(); } } open(f); } }, pict('health'), t, icon('right')));
  }
  const icOf = c => typeof CARE[c][0] === 'function' ? CARE[c][0]() : CARE[c][0];   // 약은 가게와 다 떨어진 창에서 보는 병과 같은 그림
  const CARE = { water: ['water', '물갈이'], warm: ['heater', '따뜻하게'], med: [() => FeedUI.pic('med', 58), '박사의 약'], fast: ['nofeed', '먹이 쉬기'], smooth: ['plant', '장식 다듬기'], tools: ['net', '뜰채 따로'], rest: ['moon', '푹 쉬기'] };
  // 그 병에 걸린 모습을 내 베타로 보여 준다
  const sample = (f, id, w = 150, h = 108) => View.picture({ ...f, id: 'ill' + id + f.id, ill: { id, phase: 'look', seen: {}, done: [], pick: [], left: Health.of(id).days } }, w, h);
  function open(f) {
    if (!Health.sick(f)) return; const p = sheet(`${nameOfFish(f)} 살펴보기`, [], { full: true, onclose: () => Home.ui() }); let msg = null, help = null;
    const face = (id, t) => el('div', { class: 'note' }, el('b', {}, World.person(id).name), el('p', {}, t));
    function draw() {
      if (!Health.sick(f)) return p.close(); const i = f.ill, k = Health.of(i.id), pic = el('div', { class: 'tank' }, View.picture(f, 330, innerHeight < 640 ? 140 : 230)), note = msg ? el('div', { class: 'note', role: 'status' }, msg) : null;
      if (i.phase === 'look') {
        const seen = Object.keys(i.seen), left = 2 - seen.length;
        p.fill(pic, road(left > 0 ? 0 : 1), left > 0 ? el('p', { class: 'center' }, '달라 보이는 곳을 두 군데 눌러 보세요') : null,
          el('div', { class: 'two' }, Object.entries(WHERE).map(([w, [t, ic]]) => el('button', { class: 'choice', style: innerHeight < 640 ? null : 'min-height:115px', 'aria-pressed': i.seen[w] ? 'true' : null, onclick: () => { Sound.pop(); Health.observe(f, w); draw(); if (Object.keys(i.seen).length === 2) { const h = p.box.querySelector('h3'); h && h.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } }, el('b', { style: 'display:flex;gap:6px;align-items:center' }, icon(ic), t), el('small', {}, i.seen[w] ? Health.clue(f, w) : '?')))),
          note, help, left > 0 ? null : [el('h3', {}, '무엇 때문일까요'), el('div', { class: 'tiles c3' }, i.pick.map(id => { const h = Health.of(id); return Easy.tile(el('div', { class: 'tank' }, sample(f, id)), h.name, () => say(id), { full: `${h.name}. ${h.key}` }); })), el('div', { class: 'tiles c2' }, Easy.tile(Easy.face('granny', 60), '여쭤보기', () => { help = face('granny', k.tip); draw(); }, { full: '할머니께 여쭤보기' }), Easy.tile(Easy.face('doctor', 60), '정답 듣기', () => { help = face('doctor', `오, 이건 ${josa(k.name, '이라네', '라네')}! ${k.why}`); draw(); }, { full: '박사에게 묻기' }))]);
      } else if (i.phase === 'plan') {
        const cards = Health.choices(f); p.fill(pic, road(2), el('div', { class: 'row' }, el('h3', { class: 'grow' }, k.name), Easy.pips(i.done.length, 2, 'breed')), el('p', { class: 'center' }, '알맞은 돌봄 두 가지를 골라 주세요'), el('div', { class: 'tiles c2' }, cards.map(c => { const wall = c === 'smooth' && !Health.hard(f), t = Easy.tile(wall ? Rinse.pic() : icOf(c), wall ? '어항 벽 닦기' : CARE[c][1], () => care(c), { full: `${wall ? '어항 벽 닦기. 미끈거리는 벽을 스펀지로 닦아요' : `${CARES[c].name}. ${CARES[c].text}`}${missed.has(c) ? '. 이번에는 아니에요' : ''}`, on: i.done.includes(c) }); if (missed.has(c)) t.style.opacity = .45; return t; })), note, Easy.more(k.why));
      } else {
        const ok = i.tended || S().fedClean[1];
        p.fill(pic, road(3), el('h3', { class: 'center' }, k.name), Easy.pips(k.days - i.left + (ok ? 1 : 0), k.days, 'health'), ok ? el('p', { class: 'center' }, '오늘 돌보기 끝! 자고 나면 더 나아요') : btn('오늘은 물갈이만 해 주세요', () => { p.close(); Home.clean(); }, 'wide'), Easy.more(k.how, i.id === 'bloat' && typeof Feed !== 'undefined' ? Health.gut(f) ? '유산균을 먹어서 하루 일찍 나아요. 게임 속 효과예요.' : '유산균을 먹이면 하루 일찍 나아요. 게임 속 효과예요.' : null, '낫는 동안 교배와 모험은 쉬어요. 거르는 날이 있어도 나빠지지 않아요.'), el('p', { class: 'muted' }, REAL));
      }
    }
    function say(id) { const r = Health.guess(f, id); help = null; if (!r.ok) { Sound.tap(); msg = r.why + ' 다시 살펴볼까요?'; } else { Sound.good(); msg = null; toast(r.first ? `맞았어요! 건강 수첩에 ${josa(Health.of(id).name, '을', '를')} 적었어요. ${r.coin}코인` : '맞았어요!', 3400); if (r.all) toast('건강 수첩을 모두 채웠어요', 4200); } draw(); p.box.scrollTop = r.ok ? 0 : p.box.scrollTop; }
    const missed = new Set();                                    // 골라 봤지만 이번에는 아닌 돌봄. 흐리게 보여 다시 누르지 않게
    function care(c) { if (c === 'med' && Health.of(f.ill.id).care.includes(c) && !f.ill.done.includes(c) && !Feed.have(c)) return FeedUI.need(c, () => care(c)); const r = Health.treat(f, c); if (r.ok) { Sound.good(); msg = null; if (r.go) { toast(`${josa(nameOfFish(f), '이', '가')} 한결 편해 보여요`); p.box.scrollTop = 0; } } else { Sound.tap(); missed.add(c); msg = `${c === 'smooth' && !Health.hard(f) ? '어항 벽 닦기' : CARE[c][1]} : ${r.why}`; } draw(); }
    draw();
  }
  // 아침 소식. World.news가 부른다
  function news(n) {
    const [kind, fid, id, mine] = n.split(':'), f = S().fish.find(x => x.id === fid) || S().fish.find(x => String(x.id) === fid); if (!f) return Promise.resolve(); const h = Health.H(), name = nameOfFish(f);
    if (kind === 'well') { Sound.good(); const k = Health.of(id); return new Promise(ok => { const p = sheet('다 나았어요', [el('div', { class: 'tank' }, View.picture(f, 330, 220, { flare: .6 })), el('p', {}, mine === '1' ? `${josa(name, '이', '가')} 다시 힘차게 헤엄쳐요!` : `밤사이 할머니가 돌봐 주셨대요. ${josa(name, '이', '가')} 다시 힘차게 헤엄쳐요!`), mine === '1' && !f.family ? el('div', { class: 'kindheart' }, icon('heart'), icon('heart'), icon('heart'), Easy.vh('친밀도가 크게 올랐어요')) : null, Easy.more(`미리 막으려면: ${k.prevent}`)], { foot: [btn('다행이에요', () => p.close(), 'wide')], onclose: ok }); }); }
    if (kind === 'worn') return new Promise(ok => { const p = sheet('할머니가 들르셨어요', [el('div', { class: 'tank' }, View.picture(f, 330, 150)), World.portrait('granny', `"${josa(name, '이', '가')} 지느러미를 접고 구석에 있구나. 지친 게야. 그냥 두면 병이 나기 쉽단다."`), el('div', { class: 'tiles' }, Easy.loot('moon', '쉬기'), Easy.loot('feed', '좋아하는 먹이'), Easy.loot('water', '맑은 물'), Easy.loot('plant', Stress.droop(f) ? '넓은 잎' : '수초')), Stress.droop(f) ? el('p', { class: 'center' }, '꼬리가 큰 아이는 넓은 잎에서 쉬면 금방 기운을 차려요') : null], { foot: [btn('쉬게 해 줄게요', () => p.close(), 'wide')], onclose: ok }); });
    if (!Health.sick(f)) return Promise.resolve();
    if (h.told) { const why = Health.whyText ? Health.whyText(f) : ''; return new Promise(ok => { let act = null; const p = sheet(`${josa(name, '이', '가')} 아파요`, [el('div', { class: 'tank' }, View.picture(f, 330, 200)), why ? el('p', {}, why) : null, Stress.droop(f) ? el('p', {}, '꼬리가 커서 더 힘들었나 봐요. 어항에 넓은 잎을 놓아 주면 금방 기운을 차려요') : null, el('p', { class: 'muted' }, '돌보기 단추에서 언제든 돌볼 수 있어요.')], { foot: [btn('나중에', () => p.close(), 'sub'), btn('돌보러 가기', () => { act = go; p.close(); })], onclose: () => { ok(); setTimeout(() => act && act(f), 0); } }); }); }
    h.told = 1; Core.save(); return new Promise(ok => { let act = null; const p = sheet('할머니가 들르셨어요', [World.portrait('granny', `"${josa(name, '이', '가')} 좀 달라 보이는구나. 잘 보고 돌봐 주면 금세 낫지."`), el('p', { class: 'muted' }, '병으로 떠나지 않아요.')], { foot: [btn('난이도 조절', () => { act = difficulty; p.close(); }, 'sub'), btn('돌보러 가기', () => { act = () => go(f); p.close(); })], onclose: () => { ok(); setTimeout(() => act && act(), 0); } }); });
  }
  // 건강 수첩
  function book() {
    const h = Health.H(), n = Object.keys(h.book).length; const any = S().fish.find(f => !f.family) || S().fish[0]; sheet('건강 수첩', [el('div', { class: 'row' }, el('span', { class: 'grow' }, meter(n, ILLNESS.length)), el('b', {}, `${n}/${ILLNESS.length}`)), n ? null : el('p', { class: 'muted center' }, '아픈 베타를 돌보면 하나씩 채워져요'), Health.on() ? null : el('p', { class: 'muted' }, '난이도 조절에서 병이 꺼져 있어요.'),
      el('div', { class: 'tiles c3' }, ILLNESS.map(k => h.book[k.id] ? Easy.tile(el('div', { class: 'tank' }, sample(any, k.id)), k.name, () => page(k, any)) : el('div', { class: 'tile off' }, el('span', { class: 'face' }, el('b', { style: 'font-size:26px' }, '?'))))), Easy.fold('진짜 베타가 아프다면', REAL)], { full: true });
  }
  const page = (k, f) => sheet(k.name, [el('div', { class: 'tank' }, sample(f, k.id, 330, 190)), el('p', {}, k.key), el('div', { class: 'tiles c2' }, k.care.map(c => Easy.loot(icOf(c), CARE[c][1]))), Easy.more(k.why, k.how, `미리 막기: ${k.prevent}`, '실제로는 낫는 데 더 오래 걸리고, 약의 종류와 양은 물의 상태에 따라 달라져요.')]);
  // 잡화점의 돌봄 용품
  function shop() {
    const all = Object.entries(Health.GOODS).filter(([k, g]) => Health.H()[k] || Stock.open(g)), rank = k => Health.H()[k] ? 2 : Stock.isNew(k) ? 0 : 1, pay = k => { if (!Health.buy(k)) return toast(lackCoin(Health.GOODS[k].price)); Sound.coin(); draw(); World.ui(); };
    // 안 산 것이 위, 산 것은 아래. 쓰면 없어지는 것(uses)은 몇 번이고 산다
    const row = ([k, g]) => el('div', { class: 'note goodrow' }, Stock.badge(k), g.uses ? World.pic(k, 58, 'item') : pict(k), el('div', {}, el('b', {}, g.name), el('span', { class: 'muted' }, g.short)), Health.H()[k] && !g.uses ? el('span', { style: 'color:var(--teal)' }, icon('check'), Easy.vh('쓰고 있어요')) : btn(`사기 · ${g.price}코인`, () => pay(k), 'sub'));
    const p = sheet('돌봄 용품', [], { onclose: () => { if (Stock.saw(all.map(x => x[0]))) World.ui(); } }), draw = () => p.fill(Stock.hint('goods'), [...all].sort((a, b) => rank(a[0]) - rank(b[0])).map(row)); draw();
  }
  // 난이도 조절. 새 게임을 고를 때는 d를 넘겨서 저장 전에 고른다
  function controls(d, change) {
    const pickRow = (list, now, fn) => el('div', { class: 'row' }, list.map(([k, n]) => el('button', { type: 'button', class: 'choice', style: 'flex:1;text-align:center;min-height:48px;justify-content:center', 'aria-pressed': String(now === k), onclick: () => { Sound.tap(); fn(k); } }, n)));
    const line = (ic, name, row) => el('div', { class: 'opt', role: 'group', 'aria-label': name }, el('span', {}, pict(ic), name), row), what = d.lantern ? ['5개', '새 형질 4개'] : ['3개', '새 형질 2개'];
    return [line('health', '병', pickRow([[1, '켜기'], [0, '끄기']], d.ill, v => change('ill', v))), d.ill ? line('cal', '병 횟수', pickRow(Object.entries(Health.RATE).map(([k, r]) => [k, r.name]), d.rate, v => change('rate', v))) : null,
      line('lantern', '등불', pickRow([[0, '느긋하게'], [1, '보통']], d.lantern, v => change('lantern', v))), Core.fryLoss === undefined ? null : line('fry', '치어 탈락', pickRow([[1, '켜기'], [0, '끄기']], d.fry, v => change('fry', v))),
      Easy.more(`등불: 가을은 새 형질 ${what[0]}, 겨울은 새 카드 1장이나 ${what[1]}예요.`, Core.fryLoss === undefined ? null : '치어 탈락: 켜면 치어용 사료만 먹일 때 끝까지 자라는 치어가 줄어요. 끄면 모두 자라요.', '언제든 다시 바꿀 수 있어요.')];
  }
  function difficulty() { const p = sheet('난이도 조절', []), draw = () => { const d = Health.diff(); p.fill(controls(d, (k, v) => { const n = Health.set(k, v); if (n) toast('앓던 베타가 다 나았어요'); draw(); Home.ui(); }), rows.map(r => r(d, draw))); }; draw(); }
  return { due, go, button, chip, open, news, book, shop, controls, difficulty, rows };
})();
