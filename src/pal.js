// 단짝: 사연 둘을 다 들은 이웃과 이어지는 다음 세 걸음. 수족관 도우미가 되고, 소포를 두고 가고, 평생 친구가 된다
// 마음은 bond.js의 것을 그대로 쓴다. S.bond[주민].pal = 걸은 걸음 수(0~3), S.parcel = 마지막으로 소포를 받은 날
const Pal = (() => {
  const S = () => Core.S, NEED = [18, 30, 45], COIN = [150, 250, 500];
  const SAY = {
    granny: ['수족관에 앉아 있으면 옛날 논둑 생각이 나는구나. 나도 거들게 해 다오.', '새벽에 산책하다 주운 거란다. 너 쓰려무나.', '이제 이 마을 걱정은 안 한다. 네가 있으니까.'],
    bro: ['수족관 받침대, 내가 매일 봐 줄게. 삐걱거리면 못 참거든.', '깎다가 남은 건데 버리긴 아깝더라.', '가게 간판 뒤에 네 이름도 새겼어. 안 보이는 데라 비밀이야.'],
    sis: ['입장권은 내가 셀게. 하나도 안 틀릴 자신 있어!', '이건 장부에 없는 거니까 그냥 가져가.', '내 장부에 새 칸이 생겼어. 제목은 "돈으로 못 사는 것"이야.'],
    doctor: ['수족관이야말로 살아 있는 공책일세! 설명은 내게 맡기게.', '연구하다 나온 표본이라네. 자네라면 잘 쓰겠지.', '내 연구의 마지막 장은 자네와 함께 쓰고 싶네.'],
    boat: ['먼 데서 온 손님은 내가 태워 오지.', '물길에 떠 있더군. 네 것 같았다.', '배에 자리를 하나 비워 뒀다. 언제나 네 자리다.'],
    peddler: ['다니는 마을마다 수족관 소문을 내고 있어요!', '이번 길에서 제일 좋은 걸로 골라 왔어요.', '저한테도 집이 생긴 것 같아요. 바로 여기요.'],
    guest1: ['구경하다 배고프면 안 되지. 빵은 내가 구워 가마.', '빵 굽다가 네 생각이 났단다.', '화덕 옆에 네 의자를 놨어. 추우면 언제든 오렴.'],
    guest2: ['안내 그림을 제가 그려도 될까요?', '물감 사러 갔다가 같이 샀어요.', '전시 마지막 그림에 우리 둘을 그렸어요.'],
    guest3: ['나 꼬마 안내원 할래! 물고기 이름 다 외웠어!', '내 보물 이 번이야. 특별히 줄게!', '우리 할머니 할아버지 될 때까지 친구다. 약속!'],
    guest4: ['의자 두 개 들고 가서 입구를 지키고 있겠네.', '물가에 앉아 있으니 떠내려오더군.', '빈 의자 얘기 기억하나? 이젠 빈자리가 아닐세.'] };
  const GET = ['수족관 도우미', '가끔 소포', '평생 친구'];
  const of = id => (S().bond || {})[id], step = id => (of(id) || {}).pal || 0, full = id => step(id) >= NEED.length, on = id => !!SAY[id] && (of(id) || {}).told >= 2;
  const early = id => step(id) === 0 && !Across.has('aqua');       // 첫걸음은 수족관 도우미라, 수족관을 세운 뒤에 이어진다
  const ready = id => on(id) && !full(id) && !early(id) && Bond.points(id) >= NEED[step(id)], count = n => Object.keys(SAY).filter(id => step(id) >= n), pct = id => full(id) ? 100 : Math.round(Bond.points(id) / NEED[step(id)] * 100);
  // 선물 말고 다른 일로 쌓은 마음
  function add(id, n) { const b = S().bond = S().bond || {}; (b[id] = b[id] || { n: 0, day: 0, told: 0 }).n += n; }
  const pips = id => el('span', { class: 'pips palpips' }, NEED.map((_, i) => el('i', { class: 'h' + (i < step(id) ? ' on' : '') }, icon('heart'))));
  function next(id) {
    const k = step(id), s = S(); of(id).pal = k + 1; s.coin += COIN[k]; s.vital += 6; let d = null; if (k === 2) { d = DECOR.find(x => x.id === ['stars', 'bonsai', 'house', 'maple', 'seiryu'][count(3).length % 5]); s.decor[d.id] = (s.decor[d.id] || 0) + 1; } Core.save(); Sound.big();
    sheet(GET[k], [World.portrait(id, `"${SAY[id][k]}"`), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${COIN[k]}`), k === 0 ? Easy.loot('tank', '수족관 도우미', null, 1) : k === 1 ? Easy.loot('gift', '가끔 소포', null, 1) : Easy.loot(Easy.decor(d.id, 56), d.name, '+1', 1)), k < 2 ? el('p', { class: 'muted center' }, ['수족관의 하루 수입이 6코인 늘어요', '사흘마다 정자에 소포가 와요'][k]) : null], { onclose: () => Home.ui() });
  }
  // 이웃 창의 한 줄. give(id)는 bond.js의 선물 창, sent는 오늘 이미 선물했는지
  function row(id, close, give, sent) {
    const k = step(id); return el('div', { class: 'note', style: 'display:grid;gap:9px' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, full(id) ? '평생 친구' : '단짝'), pips(id)), full(id) ? null : early(id) ? el('div', { class: 'row palnext' }, pict('tank'), el('span', { class: 'grow' }, '물 건너에 수족관을 세우면 도우러 와요')) : el('div', { class: 'row palnext' }, pict(['tank', 'gift', 'star'][k]), el('span', { class: 'grow' }, meter(Bond.points(id), NEED[k])), el('span', { class: 'muted' }, `${Math.min(Bond.points(id), NEED[k])}/${NEED[k]}`)),
      ready(id) ? btn('이야기 나누기', () => { close(); next(id); }, 'wide') : full(id) ? null : sent ? el('p', { class: 'muted' }, '오늘은 선물을 드렸어요.') : btn('선물하기', give, 'sub'));
  }
  // 소포: 두 걸음을 함께 걸은 이웃이 돌아가며 정자에 두고 간다. 사흘에 하나, 쌓이지 않는다
  const waiting = () => count(2).length && S().day - (S().parcel || 0) >= 3 ? count(2)[S().day % count(2).length] : null;
  function parcel(done) {
    const id = waiting(); if (!id) return; const s = S(), like = Bond.WHO[id].like, it = ITEMS.find(i => i.id === like) || ITEMS[0], coin = 20 + 5 * count(2).length; s.parcel = s.day; Core.give(it.id, 3); s.coin += coin; Core.save(); Sound.good();
    sheet('작은 소포', [World.portrait(id, `"${SAY[id][1]}"`), el('div', { class: 'tiles c3 mid' }, Easy.loot(World.pic(it.id, 60, 'item'), it.name, '+3'), Easy.loot('coin', null, `+${coin}`, 1))], { tap: 1, onclose: done });
  }
  return { NEED, on, step, full, ready, next, pct, pips, row, add, count, waiting, parcel };
})();
