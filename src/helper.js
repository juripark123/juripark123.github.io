// 돌보기 도우미: 벌어서 얻는 편리함. 여과기는 물갈이를 사흘에 한 번으로, 연못 꼬마는 이틀에 한 번 먹이를 대신 준다
// S.help = { filter: 산 날, kid: 부탁한 날(0이면 쉬는 중) }, S.today.helped = 1 먹이 + 2 물
const Helper = (() => {
  const S = () => Core.S, COST = 900, FRIEND = 5, H = () => S().help || {}, set = o => { S().help = { ...H(), ...o }; Core.save(); };
  const friend = () => S().friend.guest3 || 0, knows = () => friend() >= FRIEND;
  const kidDay = d => !!H().kid && (d - H().kid) % 2 === 1, dirty = d => !H().filter || (d - H().filter) % 3 === 0;
  function buy() { if (H().filter || S().coin < COST) return false; S().coin -= COST; set({ filter: S().day }); return true; }
  // 아침마다 core.js가 부른다. 먹이를 쉬는 아픈 아이는 빼고 준다
  function morning() {
    const s = S(); let n = 0; if (!s.help) return 0;
    if (kidDay(s.day)) { const fast = f => Health.sick(f) && f.ill.phase === 'care' && Health.of(f.ill.id).care.includes('fast'), L = s.fish.filter(f => !fast(f)); if (typeof Feed !== 'undefined') Feed.meal(L, Feed.have(Feed.box().last) ? Feed.box().last : 'pellet'); Core.care(0); n |= 1; }
    if (!dirty(s.day)) { Core.care(1); n |= 2; }
    if (n) s.today.helped = n; return n;
  }
  const did = () => S().today.helped || 0, face = n => Easy.face('guest3', n);
  // 그림은 art/ui/{wc,px}-aid.webp의 세 칸: kid 양동이를 든 꼬마, food 먹이 병을 든 꼬마, filter 스펀지 여과기
  const art = (id, w) => el('i', { class: 'pict p-aid aid-' + id, style: `width:${w}px;height:${w}px`, 'aria-hidden': 'true' }), aidpic = w => art('kid', w), pic = (w = 60) => art('filter', w);
  function open() {
    const p = sheet('돌보기 도우미', []);
    const does = (say, ...L) => [el('span', { class: 'say' }, say), ...L.map(x => typeof x === 'string' ? el('span', { class: 'say' }, x) : x)];
    const card = (art, name, what, foot) => el('div', { class: 'note helper' }, el('span', { class: 'art' }, art), el('div', { class: 'grow' }, el('b', {}, name), what), foot);
    // 오늘부터 엿새, 아래는 날짜. 도와주는 날에 그림이 있다. 아직 없으면 오늘 시작한다고 보고 그린다
    const beat = (does, ic, name) => el('span', { class: 'beat', role: 'img', 'aria-label': name }, Array.from({ length: 6 }, (_, i) => el('span', {}, el('i', { class: does(S().day + i) ? 'on' : '' }, does(S().day + i) ? pict(ic) : null), el('small', {}, i ? (S().day + i - 1) % 14 + 1 : '오늘'))));
    const draw = () => {
      const h = H(), k = knows(); p.fill(
        card(pic(66), '스펀지 여과기', does('사흘에 이틀, 물갈이를 대신해요', beat(d => (d - (h.filter || S().day)) % 3 !== 0, 'water', '사흘에 두 번'), h.filter ? null : '한 번 달면 계속 써요'), h.filter ? el('span', { class: 'row' }, icon('check'), '돌아가는 중') : btn(`달기 · ${COST}코인`, async () => { if (S().coin < COST) return toast(lackCoin(COST)); if (!await ask('여과기를 달까요?', `${COST}코인`, '달기') || !buy()) return; Home.ui(); Sound.build(); toast('이제 물갈이를 사흘에 한 번만 해요', 3200); draw(); }, S().coin < COST ? 'sub' : '')),
        card(art('food', 66), '연못 꼬마', does('이틀에 하루, 먹이를 대신 줘요', k ? beat(d => (d - (h.kid || S().day)) % 2 === 1, 'feed', '이틀에 한 번') : el('span', { class: 'row', 'aria-label': `친한 정도 ${friend()} / ${FRIEND}` }, '친한 정도', el('span', { class: 'grow' }, meter(friend(), FRIEND)), `${friend()}/${FRIEND}`)), !k ? el('p', { class: 'muted' }, '부탁을 들어주거나 선물해서 친해지면 와요') : h.kid ? btn('쉬게 하기', () => { set({ kid: 0 }); Sound.tap(); draw(); }, 'sub') : btn('먹이 부탁하기', () => { set({ kid: S().day }); Sound.good(); toast('"내일부터 이틀에 한 번 올게!"', 3200); draw(); })));
        p.box.append(el('p', { class: 'muted center' }, '그림이 있는 날은 도우미가, 빈 날은 내가 해요'));
    }; draw(); return p;
  }
  // 처음 얻을 수 있게 되면 "오늘" 줄에 한 번 알린다. 눌러 보면 사라진다
  function todo() { const s = S(), t = s.tips; if (s.day < 10) return null; const k = knows() && H().kid == null && !t.kid, f = !H().filter && s.coin >= COST + 200 && !t.filter; return k || f ? { pic: k ? face(38) : pic(38), name: k ? '꼬마가 도와준대요' : '여과기를 달 수 있어요', fn: () => { if (k) t.kid = 1; if (f) t.filter = 1; Core.save(); open(); }, why: 'care' } : null; }
  return { COST, FRIEND, buy, set, morning, did, open, todo, face, pic, aidpic, kidDay, dirty, knows };
})();
