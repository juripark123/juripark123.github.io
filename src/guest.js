// 쉬어 가는 손님: 먼 길에 지쳐 색이 바랜 베타. 하루 한 번 돌보면 색이 돌아온다. 야생 베타는 물가로 보내고, 집 잃은 베타는 새 집을 찾아 준다. 함께 살 수도 있다.
// S.guest = { f, n: 돌아온 색(0~4), like: 좋아하는 돌봄, day: 마지막으로 돌본 날, tried: [해 본 돌봄] }. 하루를 걸러도 나빠지지 않는다
const Guest = (() => {
  const S = () => Core.S, FULL = 4, R = Math.random, pick = a => a[R() * a.length | 0];
  const CARE = [
    { id: 'leaf', name: '갈색 잎물', pic: 'almond', text: '마른 잎을 띄워 물빛을 어둑하게 해요', hint: '낙엽 그늘 밑에서 발견됐대요', yes: '갈색 물에 몸을 담그더니 지느러미를 살짝 폈어요.', no: '물을 한 바퀴 돌고는 구석에서 쉬어요.' },
    { id: 'quiet', name: '조용한 물풀 자리', pic: 'weed', text: '물풀을 가득 넣어 숨을 곳을 만들어요', hint: '사람 그림자를 보면 풀 사이로 쏙 숨는대요', yes: '물풀 사이에 자리를 잡고 스르르 잠들었어요.', no: '물풀을 톡톡 건드려 보기만 했어요.' },
    { id: 'food', name: '살아 있는 먹이', pic: '', text: '작은 먹이를 조금씩 자주 줘요', hint: '배가 홀쭉한데 눈은 자꾸 먹이를 찾는대요', yes: '순식간에 받아먹고 더 달라며 다가와요.', no: '한 입 먹고는 가만히 떠 있어요.' }];
  const now = () => S().guest, need = g => FULL - g.n;
  const FROM = ['뱃사공이 논둑 옆 웅덩이에서', '꼬마가 비 온 뒤 물가에서', '할머니가 마을 끝 수로에서'];
  // 색이 돌아온 모습이 바랜 모습과 확 달라야 하니, 하얗거나 검기만 한 아이는 손님으로 오지 않는다
  const vivid = f => { const t = Genes.traits(f); return !['milk', 'pale'].includes(t.tone) && !(t.met === 'm' && t.si) && (t.si > 1 || ['red', 'orange', 'yellow', 'violet'].includes(t.pig) || ['red', 'blue', 'yellow', 'violet', 'orange'].includes(t.finc)); };
  const bright = () => { let f; for (let i = 0; i < 40; i++) { f = Core.wildFish(undefined, R() < .3); if (vivid(f)) break; } return f; };
  function morning() {
    const s = S(); if (s.act < 3 || s.guest || s.day < (s.guestNext || 0) || s.day < 11 || s.guestNext != null && R() > .4) return null;   // 첫 손님은 새 일이 뜸해지는 열한째 날에 꼭 온다
   
    const f = R() < .1 && Land.openId('field') ? Core.wildKin('sp') : bright(); f.name = Core.freshName(); s.guest = { f, n: 0, like: R() * CARE.length | 0, day: 0, tried: [], from: R() * FROM.length | 0 }; return 'guest';
  }
  // 색이 바랜 만큼 그림의 색을 뺀다
  function view(g, w = 330, h = 220) { const c = View.picture(g.f, w, h, { flare: g.n >= FULL ? .8 : 0 }), k = g.n / FULL; c.style.filter = k < 1 ? `saturate(${(.12 + k * .7).toFixed(2)}) brightness(${(1.12 - k * .1).toFixed(2)})` : ''; c.style.transition = 'filter 1.2s'; return el('div', { class: 'tank' }, c); }
  function news() { const g = now(); if (!g) return; return new Promise(ok => { Sound.good(); let yes = 0; const p = sheet('지친 손님이 왔어요', [view(g), Easy.pips(0, FULL, 'shine'), el('p', {}, el('b', {}, Core.kindName(g.f)), '예요. 돌봐 주면 색이 돌아와요')], { foot: [btn('돌봐 주기', () => { yes = 1; p.close(); }, 'wide')], onclose: () => { ok(); if (yes) setTimeout(() => { if (!sheets.length) open(); }, 60); } }); }); }
  function open() {
    const g = now(); if (!g) return; const s = S(); if (g.n >= FULL) return bye(); const p = sheet('쉬어 가는 손님', []);
    const draw = msg => p.fill(view(g), el('div', { class: 'restback' }, el('span', {}, '돌아온 색'), Easy.pips(g.n, FULL, 'shine')), el('p', { class: 'center' }, msg || `귀띔 : ${CARE[g.like].hint}`), g.day === s.day ? el('p', { class: 'row muted', style: 'justify-content:center' }, pict('moon'), '내일 또 만나요') : [el('b', { class: 'restask' }, '오늘 해 줄 것을 하나 골라 주세요'), el('div', { class: 'tiles c3 restdo' }, CARE.map((c, i) => Easy.tile(c.pic ? World.pic(c.pic, 58, 'item') : FeedUI.pic('brine', 58), ['잎 띄우기', '물풀 넣기', '먹이 주기'][i], () => care(i), { full: `${c.name}. ${c.text}`, badge: g.tried.includes(i) ? el('span', { class: 'restgain', role: 'img', 'aria-label': `돌아오는 색 ${i === g.like ? 2 : 1}` }, Array.from({ length: i === g.like ? 2 : 1 }, () => pict('shine'))) : null })))]);
    const care = i => { const hit = i === g.like; g.day = s.day; g.n = Math.min(FULL, g.n + (hit ? 2 : 1)); if (!g.tried.includes(i)) g.tried.push(i); Core.save(); hit ? Sound.love() : Sound.pop(); if (g.n >= FULL) { p.close(); setTimeout(bye, 80); return; } draw(hit ? CARE[i].yes : CARE[i].no); p.box && (p.box.scrollTop = 0); };
    draw();
  }
  function bye() {
    const g = now(); if (!g) return; const s = S(), f = g.f; Sound.big();
    const p = sheet('색이 돌아왔어요', [view(g, 330, 240), el('div', { class: 'row' }, tier(f), el('span', {}, `${Core.breedName(f)} · ${f.sex === 'm' ? '수컷' : '암컷'}`)), el('p', {}, `${josa(f.name, '이', '가')} 온몸을 반짝이며 빙글빙글 돌아요!`), Easy.cardRow(f, '함께 살면 ')],
      { foot: [btn(Core.isWild(f) ? '물가로 보내기 · +60코인' : '새 집 찾아 주기 · +60코인', () => { const it = pick(['almond', 'stone', 'shell', 'marble', 'relic']); Mail.sent(f, 'boat'); Core.release(f); s.coin += 60; s.vital += 6; Core.give(it, 1); done(); p.close(); toast(`60코인과 '${World.itemName ? World.itemName(it) : Trip.itemName(it)}' 선물을 받았어요. 마을 활기가 올랐어요`, 4200); Home.ui(); }, 'sub'), btn('함께 살기', () => { p.close(); Tanks.keep(f, r => { done(); Arrive.play(f, () => { Book.got(r); toast(`${josa(f.name, '이', '가')} 우리집 식구가 됐어요`); Home.ui(); }); }); })], onclose: () => Home.ui() });
  }
  const done = () => { const s = S(); s.guest = null; s.guestNext = s.day + 5 + (R() * 4 | 0); s.guests = (s.guests || 0) + 1; Core.save(); };
  const due = () => { const g = now(); return !!g && (g.n >= FULL || g.day !== S().day); };
  const row = go => { const g = now(); return g ? go('쉬어 가는 손님' + (due() ? ' · 돌봐 주세요' : ''), `${g.f.name} · 돌아온 색 ${g.n}/${FULL}`, open) : null; };
  return { morning, news, open, due, row, CARE };
})();
