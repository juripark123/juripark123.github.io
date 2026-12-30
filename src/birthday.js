// 주민의 생일. 그날 베타를 선물하면 그 사람의 가게나 곁에서 계속 산다. 한 사람에게 한 마리만 선물할 수 있다
// S.homes = { 주민: { f: 선물한 베타, day: 선물한 날 } }
const Birthday = (() => {
  const S = () => Core.S, DAY = { sis: 6, granny: 13, doctor: 16, guest3: 19, boat: 25, bro: 29, guest1: 33, peddler: 42, guest2: 45, guest4: 51 };
  const today = () => Object.keys(DAY).find(id => DAY[id] === Core.yearDay()) || null, at = id => (S().homes || {})[id] || null;
  const SHOP = { adopt: ['granny'], goods: ['bro', 'sis'], lab: ['doctor'] }, done = () => (S().today.birth || 0) > 0;
  const YES = {
    granny: '아이고, 이 고운 아이를 나한테? 분양소 창가에 두고 아침마다 인사하마.', bro: '진짜? 나 주는 거야? 계산대 옆 제일 좋은 자리에 둘게!', sis: '꺄! 내 베타야! 장부보다 이 아이를 더 볼 것 같아.', doctor: '오오, 연구가 아니라 친구로 지내겠네. 약속하지!', boat: '배 옆에 작은 어항을 두마. 이제 혼자 노를 젓지 않겠구나.', peddler: '물건은 많이 받아 봤지만 이런 선물은 처음이에요. 이 아이는 절대 안 팔아요.', guest1: '세상에, 빵 굽는 새벽이 외롭지 않겠구나!', guest2: '매일 그릴게요. 매일 다르게 보일 거예요.', guest3: '내 첫 베타야! 별표라고 불러도 돼?', guest4: '허허, 늘그막에 새 친구가 생겼구먼.' };
  const SAY = [n => `${josa(n, '이', '가')} 오늘 아침 거품집을 지었어요.`, n => `${josa(n, '은', '는')} 밥때를 누구보다 잘 알아요.`, n => `${josa(n, '이', '가')} 유리 앞까지 나와서 인사했어요.`, n => `${josa(n, '은', '는')} 잎 위에서 낮잠 자는 걸 좋아해요.`];
  // 선물한 베타가 사는 어항. 사람마다 취향이 다르다. [장식, x, y, 크기 배율]
  const deco = (water, floor, light, ...L) => ({ water, floor, light, items: L.map(([id, x, y, k = 1], n) => ({ id, x, y, s: DECOR.find(d => d.id === id).size * k, flip: x > .5 && id !== 'boat' ? 1 : 0, n: 1, k: n + 1, on: 0 })) });
  const DRESS = {
    granny: deco('bloom', '', 'warm', ['lily', .18, .82], ['anubias', .84, .82], ['cup', .66, .89], ['moss', .36, .92]), bro: deco('blue', 'pebble', 'white', ['vallis', .14, .81], ['arch', .62, .85], ['fern', .88, .83], ['shellbed', .34, .92]),
    sis: deco('clear', 'pink', 'rose', ['redleaf', .15, .82], ['house', .7, .86], ['shellbed', .36, .92], ['glass', .54, .94, .8]), doctor: deco('black', 'black', 'white', ['seiryu', .28, .85], ['bonsai', .76, .84], ['shroom', .5, .92, .8]),
    boat: deco('canal', 'pebble', '', ['vallis', .12, .81], ['boat', .62, .88], ['fern', .9, .82]), peddler: deco('marsh', 'soil', 'warm', ['redleaf', .15, .82], ['pot', .68, .87], ['lantern', .38, .86, .8]),
    guest1: deco('hill', '', 'warm', ['fern', .16, .83], ['pot', .7, .87], ['nest', .36, .92, .8]), guest2: deco('lake', 'white', 'moon', ['bonsai', .3, .85], ['lantern', .76, .86], ['glass', .54, .93]),
    guest3: deco('deep', 'pink', 'moon', ['stump', .28, .86], ['shroom', .78, .86], ['crown', .52, .93]), guest4: deco('forest', 'grass', '', ['pavilion', .66, .86], ['anubias', .16, .83], ['cairn', .36, .89, .8]),
  };
  const dressed = items => Object.values(DRESS).find(t => t.items === items) || null, tank = id => ({ ...DRESS[id], items: DRESS[id].items, n: id.length, f: at(id).f });
  // 이야기 창에 들어가는 한 줄: 생일 선물, 그리고 함께 사는 베타
  function row(id, close) {
    const h = at(id), out = []; if (h) out.push(el('div', { class: 'note found' }, el('div', { class: 'gifted' }, Tanks.tile({ ...tank(id), fore: 1 }, 150, 124)), el('div', {}, el('b', {}, h.f.name || '선물한 베타'), el('span', { class: 'muted' }, SAY[(S().day + id.length) % SAY.length](h.f.name || '이 아이')), S().act < 2 && !S().broods ? null : (h.f.rest || 0) > S().day ? el('small', {}, '오늘은 쉬어요') : btn('짝 맞추기', () => { close(); Home.breedOpen({ guest: h.f }); }, 'sub', 'heart'))));
    if (today() === id && !done()) out.unshift(el('div', { class: 'note bday' }, el('h3', {}, pict('gift'), '선물을 골라 주세요'), el('div', { class: 'tiles' + (h ? ' one' : '') }, h ? null : Easy.tile('tank', '베타', () => pick(id, close), { full: '베타 선물하기' }), Easy.tile('bag', '재료', () => things(id, close), { full: '재료 선물하기' }))));
    return out;
  }
  function finish(id, text, body) { const s = S(); s.today.birth = 1; s.vital += 6; Core.save(); Sound.party(); sheet('생일 축하해요!', [World.portrait(id, text), body], { tap: 1, onclose: () => World.ui(window.place !== 'tank') }); }
  function pick(id, close) {
    const s = S(), L = s.fish.filter(f => !f.family && !f.myth); if (s.fish.length <= 2) return toast('마지막 두 마리는 곁에 두어요');
    World.pickFish('누구를 선물할까요', L, async f => { if (!await ask('선물할까요?', [el('span', { class: 'tank', style: 'display:block;width:148px;margin:0 auto 10px' }, View.picture(f, 148, 111)), TraitPic.lastNote([f]), Show.card(f), `${josa(nameOfFish(f), '은', '는')} ${World.person(id).name} 곁에서 살아요. 언제든 보러 가고, 짝도 맞출 수 있어요.`], '선물하기')) return; if (!Core.present(f, id)) return toast('마지막 두 마리는 곁에 두어요'); close(); finish(id, YES[id], el('div', { class: 'tank pop' }, View.picture(f, 330, 220, { flare: .6 }))); });
  }
  // 생일날 찾아가면 하는 첫마디. 그날은 생일 선물이 먼저라 여느 날의 선물 단추는 나오지 않는다(world.js talk)
  const HI = { granny: '오늘이 내 생일이란다. 네가 와 주니 참 좋구나.', bro: '어떻게 알고 왔어? 나 오늘 생일이야!', sis: '나 오늘 생일이야! 장부는 오늘 하루 쉬기로 했어.', doctor: '허허, 연구하다 보니 오늘이 내 생일이더군!', boat: '생일이라고 배를 쉬진 않는다. 그래도 와 줘서 고맙다.', peddler: '길 위에서 맞는 생일도 나쁘지 않네요. 이렇게 찾아와 주셨으니까요.', guest1: '생일이라 아침부터 큰 빵을 구웠단다. 어서 오렴!', guest2: '오늘이 제 생일이에요. 하늘색이 유난히 곱죠?', guest3: '나 오늘 한 살 더 먹었어! 이제 꼬마 아니야!', guest4: '이 나이에도 생일은 좋구먼. 여기 앉게.' };
  const THANKS = { granny: '내 생일을 기억해 주었구나. 고맙다.', bro: '생일을 기억해 줬네! 고마워!', sis: '기억하고 있었어? 고마워.', doctor: '생일을 기억해 주다니, 고맙네!', boat: '기억해 줬군. 고맙다.', guest1: '생일을 기억해 줬구나! 고마워.', guest3: '내 생일 알고 있었어? 최고야!', guest4: '내 생일을 다 기억하고, 고맙구먼.' };
  function things(id, close) {
    const L = ITEMS.filter(i => S().mats[i.id] > 0); if (!L.length) return toast('선물할 재료가 없어요. 모험에서 주워 와요');
    const p = sheet('무엇을 선물할까요', [Bond.WHO[id] ? el('p', { class: 'center' }, `귀띔 : ${Bond.WHO[id].hint}`) : null, el('div', { class: 'grid' }, L.map(i => el('button', { class: 'fishcard', onclick: () => { Core.give(i.id, -1); const n = Bond.gift(id, i); S().friend[id] = (S().friend[id] || 0) + 1; p.close(); close(); finish(id, Bond.WHO[id].like === i.id ? Bond.WHO[id].yes : (THANKS[id] || '생일을 기억해 줘서 고마워요!'), el('div', { class: 'kindheart' }, World.pic(i.id, 70, 'item'), Array.from({ length: n }, () => icon('heart')), Easy.vh(n > 1 ? '마음이 많이 가까워졌어요' : '마음이 조금 가까워졌어요'))); } }, World.pic(i.id, 56, 'item'), el('b', {}, i.name), Bond.WHO[id] && Bond.knows(id, i.id) ? Bond.hearts(Bond.worth(id, i)) : el('span', { class: 'muted' }, `${S().mats[i.id]}개`))))]);
  }
  function guests() { return Object.keys(S().homes || {}).map(id => { const f = at(id).f, old = S().past[f.id]; f.poss = old && old.poss || f.poss || {}; if (old) old.poss = f.poss; f.rest = f.rest || 0; f.love = f.love || 0; return f; }); }
  const hostOf = f => Object.keys(S().homes || {}).find(id => at(id).f === f), hostName = f => World.person(hostOf(f)).name.split(' ').pop();   // '분양소 할머니'는 '할머니'로 짧게
  const thank = f => { const id = hostOf(f); if (!id) return ''; S().friend[id] = (S().friend[id] || 0) + 1; Core.save(); return id; };      // 새끼 소식에 마음이 조금 가까워진다. 하루 쉬므로 하루에 한 번뿐이다
  const inShop = k => (k === 'plants' ? ['sis'] : SHOP[k] || []).filter(id => at(id) && !(k === 'goods' && id === 'sis' && Plants.on())), morning = () => today() ? 'birth' : null;
  return { HI, guests, hostOf, hostName, thank, DRESS, dressed, tank, DAY, today, at, row, inShop, morning, done };
})();
