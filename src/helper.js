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
  // 스펀지 여과기 그림
  function pic(w = 60, on) {
    const c = el('canvas', { width: w * 2, height: w * 2, style: `width:${w}px;height:${w}px` }), g = c.getContext('2d'); g.scale(w / 30, w / 30); g.lineJoin = 'round'; const box = (x, y, a, b, f) => { g.fillStyle = f; g.strokeStyle = '#4a4238'; g.lineWidth = 1.6; g.beginPath(); View.style === 'px' || !g.roundRect ? g.rect(x, y, a, b) : g.roundRect(x, y, a, b, 3); g.fill(); g.stroke(); };
    box(27, 8, 6, 26, '#dfe9ea'); box(16, 28, 28, 20, '#5f7f86'); box(20, 48, 20, 5, '#3f5459'); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 12; i++) g.fillRect(19 + i * 7 % 22, 31 + i * 5 % 14, 2, 2); g.strokeStyle = on === false ? '#b9c4c6' : '#58b4cf'; g.lineWidth = 1.7; for (const [x, y, r] of [[38, 18, 3.4], [44, 10, 2.4], [36, 7, 1.8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } return c;
  }
  function open() {
    const p = sheet('돌보기 도우미', []);
    const card = (art, name, does, foot) => el('div', { class: 'note helper' }, el('span', { class: 'art' }, art), el('div', { class: 'grow' }, el('b', {}, name), does), foot);
    // 오늘부터 엿새. 도와주는 날에 그림이 있다. 아직 없으면 오늘 시작한다고 보고 그린다
    const beat = (does, ic, name) => el('span', { class: 'beat', role: 'img', 'aria-label': name }, Array.from({ length: 6 }, (_, i) => el('span', {}, el('i', { class: does(S().day + i) ? 'on' : '' }, does(S().day + i) ? pict(ic) : null), el('small', {}, i ? '' : '오늘'))));
    const draw = () => {
      const h = H(), k = knows(); p.fill(
        card(pic(62, !!h.filter), '스펀지 여과기', beat(d => (d - (h.filter || S().day)) % 3 !== 0, 'water', '사흘에 두 번'), h.filter ? el('span', { class: 'row' }, icon('check'), '돌아가는 중') : btn(`달기 · ${COST}코인`, async () => { if (S().coin < COST) return toast('코인이 부족해요'); if (!await ask('여과기를 달까요?', `${COST}코인`, '달기') || !buy()) return; Home.ui(); Sound.build(); toast('이제 물갈이를 사흘에 한 번만 해요', 3200); draw(); }, S().coin < COST ? 'sub' : '')),
        card(face(58), '연못 꼬마', k ? beat(d => (d - (h.kid || S().day)) % 2 === 1, 'feed', '이틀에 한 번') : el('span', { class: 'row', 'aria-label': `부탁 들어주기 ${friend()} / ${FRIEND}` }, pict('note'), el('span', { class: 'grow' }, meter(friend(), FRIEND)), `${friend()}/${FRIEND}`), !k ? el('p', { class: 'muted' }, '꼬마의 부탁을 들어주면 와요') : h.kid ? btn('쉬게 하기', () => { set({ kid: 0 }); Sound.tap(); draw(); }, 'sub') : btn('먹이 부탁하기', () => { set({ kid: S().day }); Sound.good(); toast('"내일부터 이틀에 한 번 올게!"', 3200); draw(); })));
        p.box.append(el('p', { class: 'muted center' }, '그림이 있는 날은 대신 해 줘요'));
    }; draw(); return p;
  }
  // 처음 얻을 수 있게 되면 "오늘" 줄에 한 번 알린다. 눌러 보면 사라진다
  function todo() { const s = S(), t = s.tips; if (s.day < 10) return null; const k = knows() && H().kid == null && !t.kid, f = !H().filter && s.coin >= COST + 200 && !t.filter; return k || f ? { pic: k ? face(38) : pic(38), name: k ? '꼬마가 도와준대요' : '여과기를 달 수 있어요', fn: () => { if (k) t.kid = 1; if (f) t.filter = 1; Core.save(); open(); }, why: 'care' } : null; }
  return { COST, FRIEND, buy, set, morning, did, open, todo, face, pic, kidDay, dirty, knows };
})();
