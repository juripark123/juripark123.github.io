// 주민과 친해지기. 하루에 한 사람마다 재료 하나를 선물한다. 마음이 차면 두 번에 걸쳐 사연을 들려준다
// S.bond = { 주민: { n: 선물로 쌓은 마음, day: 마지막으로 선물한 날, told: 들은 사연 수 } }. 부탁을 들어준 것도 마음 둘로 친다
const Bond = (() => {
  const S = () => Core.S, NEED = [4, 10], COIN = [80, 200];
  const WHO = {
    granny: { like: 'almond', also: 'weed', hint: '베타 물에 띄우는 마른 잎', yes: '아이고, 마른 잎이구나. 베타 물에 띄우면 딱이겠어.', yes2: '물풀이 싱싱하구나. 새끼들 집에 넣어 줘야지.', tell: [['처음 키운 베타', '내가 너만 할 때 말이다, 논에서 작은 베타 한 마리를 데려왔단다. 밤마다 어항이 은은하게 빛나서 등잔이 필요 없었지. 그 아이 이름이 물빛이었어. 이 마을 이름은 그 아이에게서 온 거란다.'], ['꺼진 등불', '물길이 막히던 해에 마을 사람들이 하나둘 떠났단다. 나는 남았지. 누군가 돌아왔을 때 문이 닫혀 있으면 쓸쓸하지 않겠니. 네가 온 날, 스무 해 만에 창문을 활짝 열었어.']] },
    bro: { like: 'wood', also: 'stone', hint: '깎아서 만들 수 있는 것', yes: '이 나무 결 좀 봐! 바로 깎고 싶어지는데?', yes2: '이 돌, 장식 받침으로 딱이야!', tell: [['삐뚤빼뚤한 첫 작품', '진열장 맨 뒤에 있는 삐뚤어진 집 장식 봤지? 여덟 살 때 만든 거야. 동생이 울길래 달래려고 깎았거든. 아직도 못 팔겠더라.'], ['가게를 연 이유', '사실 큰 도시 공방에서 오라고 했어. 그런데 동생이 장부를 펴 놓고 ‘우리 가게는 언제 열어?’ 하는 거야. 그 말에 짐을 도로 풀었지. 후회한 적은 없어. 거의.']] },
    sis: { like: 'shell', also: 'marble', hint: '물가에서 줍는 단단하고 예쁜 껍데기', yes: '조개네! 이건 장부에 안 적고 내가 가질래.', yes2: '구슬 안에 색이 들었네. 장부 옆에 둘래.', tell: [['비밀 저금통', '동전을 모으는 이유? 오빠가 도시에 가고 싶어 했던 거 알아. 언젠가 보내 주려고 모으는 거야. 오빠한테 말하면 안 돼.'], ['열린 저금통', '저금통을 오빠한테 줬어. 그랬더니 그 돈으로 내 의자를 새로 사 왔더라. 바보 같지? 그래서 그냥 여기서 같이 하기로 했어. 장부는 아직도 내가 맡지만.']] },
    doctor: { like: 'weed', also: 'relic', hint: '작은 생물이 붙어사는 것', yes: '이 물풀에 붙은 작은 생물 좀 보게! 최고의 선물일세!', yes2: '옛 물건이라니! 이것도 연구해 봐야겠군!', tell: [['틀린 예측', '젊을 때 나는 하얀 부모에게서 하얀 새끼만 나온다고 큰소리쳤다네. 그런데 파란 아이가 태어났지! 다들 웃었지만 나는 그날 밤 신이 나서 한숨도 못 잤네.'], ['공책의 첫 장', '이 공책의 첫 장은 할머니 글씨라네. 어릴 때 할머니 어깨너머로 베타를 배웠거든. 다음 빈 장은 자네가 쓰게. 연구란 그렇게 이어지는 거야.']] },
    boat: { like: 'straw', also: 'wood', hint: '배 바닥에 깔 것', yes: '볏짚이군. 배 바닥에 깔기 좋다. 고맙다.', yes2: '노를 고칠 나무군. 고맙다.', tell: [['등 없는 밤', '물이 빛나던 시절엔 노를 저을 때마다 빛이 번졌다. 아내가 그걸 별을 젓는다고 했지. 좋은 말이었다.'], ['기다리는 배', '아내는 먼 물길 건너 딸네에 있다. 물길이 이어지면 데리러 갈 생각이다. 네가 길을 열고 있으니, 배를 닦아 둬야겠군.']] },
    peddler: { like: 'marble', also: 'relic', hint: '속이 비치는 동그란 것', yes: '유리구슬! 이 안에 온 마을이 비쳐 보여요.', yes2: '오래된 물건엔 이야기가 있지요. 잘 간직할게요.', tell: [['수레의 첫 물건', '처음 판 물건은 제 신발이었어요. 배고픈 날이었거든요. 산 사람이 하루 뒤에 도로 돌려주더라고요. 바로 당신 할머니였죠.'], ['돌아오는 까닭', '세상 끝까지 가 봤는데, 돌아올 곳이 있어야 떠나는 것도 즐겁더라고요. 그래서 꼭 여기로 돌아와요. 비밀이에요, 장사꾼이 정에 약하다는 건.']] },
    guest1: { like: 'berry', also: 'straw', hint: '여름에 익는 새콤한 것', yes: '산딸기구나! 오늘은 새콤한 빵을 구워야겠다!', yes2: '볏짚으로 빵 바구니를 엮으면 되겠구나!', tell: [['타 버린 빵', '첫 가게에서는 빵을 매일 태웠단다. 창밖 물고기를 보다가 말이야. 그래서 아예 물고기 모양 빵을 구웠더니 그게 제일 잘 팔렸지.'], ['새벽 화덕', '새벽마다 불을 켜면 마을이 하나씩 깨어나는 게 보여. 네 집 창문이 제일 먼저 켜지더라. 그 불빛 보고 나도 힘을 낸단다.']] },
    guest2: { like: 'relic', also: 'shell', hint: '세월이 묻은 오래된 것', yes: '옛 물건이네요. 이 색은 물감으로 못 만들어요.', yes2: '조개 안쪽의 분홍색, 꼭 그려 보고 싶었어요.', tell: [['안 그려지는 그림', '전시회에서 떨어지고 나서 한 해 동안 아무것도 못 그렸어요. 여기 와서 물에 번진 노을을 봤을 때 손이 먼저 움직였어요.'], ['첫 초대장', '도시에서 전시를 하자는 편지가 왔어요. 제목은 정했어요. 물빛 마을. 첫 그림은 당신 어항이에요. 괜찮죠?']] },
    guest3: { like: 'stone', also: 'shell', hint: '반짝반짝 빛나는 것', yes: '우아, 반짝반짝! 내 보물 상자 일 번이야!', yes2: '귀에 대니까 바다 소리 난다!', tell: [['보물 지도', '이거 비밀 지도야. 여기는 개구리 집, 여기는 제일 큰 나무. 그리고 여기 별표는 네 집이야. 베타가 있으니까!'], ['꼬마 육종가', '나 커서 뭐 될지 정했어. 너처럼 베타 키우는 사람! 이름도 정했어. 첫 베타는 별표라고 부를 거야.']] },
    guest4: { like: 'mapleaf', also: 'almond', hint: '가을에 붉게 물든 것', yes: '참 붉구먼. 친구와 줍던 그 잎이 생각나네.', yes2: '낙엽 냄새가 나는구먼. 차 끓일 때 생각나겠어.', tell: [['낚시를 그만둔 날', '예전엔 낚시꾼이었지. 어느 날 잡은 물고기가 나를 빤히 보더군. 그대로 놓아주고, 그날부터 낚싯대 대신 의자만 들고 나온다네.'], ['빈 의자 하나', '의자를 늘 두 개 들고 나오지. 하나는 먼저 간 친구 자리야. 요즘은 자네가 앉아 주니 그 친구도 좋아할 걸세.']] } };
  // 흔한 선물을 받았을 때의 말: [보통, 제철]. 사람마다 말투가 다르다
  const SAY = {
    granny: [n => `${n}? 고맙구나. 잘 쓰마.`, n => `${josa(n, '이로구나', '로구나')}. 이 계절이 다 들어 있네.`], bro: [n => `${n}? 고마워! 잘 쓸게.`, n => `우와, ${n}! 딱 이 계절 빛깔이네.`], sis: [n => `${n}? 고마워. 잘 쓸게.`, n => `${n}! 이 계절이 다 들어 있네.`],
    doctor: [n => `오, ${n}! 고맙네. 잘 쓰겠네.`, n => `오, ${n}! 이 계절이 다 들어 있군.`], boat: [n => `${josa(n, '이군', '군')}. 고맙다. 잘 쓰마.`, n => `${josa(n, '이군', '군')}. 벌써 그 계절이다.`], peddler: [n => `${n}? 고마워요. 잘 쓸게요.`, n => `우와, ${n}! 이 계절이 다 들어 있네요.`], guest2: [n => `${n}? 고마워요. 잘 쓸게요.`, n => `우와, ${n}! 이 계절이 다 들어 있네요.`],
    guest1: [n => `${n}? 고마워라. 잘 쓸게.`, n => `어머, ${n}! 이 계절이 다 들어 있구나.`], guest3: [n => `${n}! 나 주는 거야? 고마워!`, n => `우아, ${n}! 내 보물 할래!`], guest4: [n => `${n}? 고맙구먼. 잘 쓰겠네.`, n => `${josa(n, '이구먼', '구먼')}. 이 계절이 다 들었네.`] };
  const B = id => { const b = S().bond = S().bond || {}; return b[id] = b[id] || { n: 0, day: 0, told: 0 }; }, peek = id => (S().bond || {})[id] || { n: 0, day: 0, told: 0 };
  const points = id => peek(id).n + 2 * (S().friend[id] || 0), next = id => NEED[peek(id).told], ready = id => peek(id).told < NEED.length ? points(id) >= next(id) : Pal.ready(id);
  // 선물 하나가 주는 마음과, 전에 드려 봐서 아는지. 예전 저장의 like는 가장 좋아하는 것을 알아냈다는 표시
  const worth = (id, i) => WHO[id].like === i.id ? 3 : WHO[id].also === i.id || i.season != null ? 2 : 1, knows = (id, it) => { const p = peek(id); return !!(p.seen && p.seen[it]) || !!p.like && WHO[id].like === it && !['guest1', 'guest4'].includes(id); };
  const hearts = n => el('span', { class: 'hearts', role: 'img', 'aria-label': `마음 ${n}` }, Array.from({ length: n }, () => icon('heart')));
  // 생일에 받은 재료: 좋아하는 것이면 마음이 더 오르고, 다음부터 하트가 보인다
  function gift(id, i) { if (!WHO[id]) return 1; const b = B(id), n = worth(id, i); b.n += n - 1; (b.seen = b.seen || {})[i.id] = 1; if (n === 3) b.like = 1; return n; }
  const stuff = () => ITEMS.filter(i => S().mats[i.id] > 0), can = id => S().act >= 2 && !!WHO[id], today = id => peek(id).day === S().day;
  const here = () => ['granny', 'bro', 'sis', 'doctor', 'boat', ...(S().day % 7 === 0 ? ['peddler'] : []), ...(S().act >= 3 ? ['guest1', 'guest2', 'guest3', 'guest4'] : [])];
  const heart = id => { const k = peek(id).told; return '♥'.repeat(k) + '♡'.repeat(NEED.length - k); };
  function give(id, done) {
    const v = World.person(id), L = stuff(); if (!L.length) return toast('선물할 재료가 없어요. 모험에서 주워 와요');
    const p = sheet(`${v.name}에게 무엇을 줄까요`, [el('p', { class: 'center' }, `귀띔 : ${WHO[id].hint}`), el('div', { class: 'grid' }, L.map(i => el('button', { class: 'fishcard', onclick: () => { const b = B(id), n = worth(id, i); Core.give(i.id, -1); b.n += n; b.day = S().day; (b.seen = b.seen || {})[i.id] = 1; if (n === 3) b.like = 1; S().vital += 1; Core.save(); n > 1 ? Sound.love() : Sound.good(); p.close(); done(n === 3 ? WHO[id].yes : WHO[id].also === i.id ? WHO[id].yes2 : (SAY[id] || SAY.peddler)[i.season != null ? 1 : 0](i.name), n); } }, World.pic(i.id, 56, 'item'), el('b', {}, i.name), el('span', { class: 'row', style: 'width:100%;justify-content:space-between' }, knows(id, i.id) || i.season != null && worth(id, i) === 2 ? hearts(worth(id, i)) : el('span', { class: 'muted' }, '?'), el('span', { class: 'muted' }, `${S().mats[i.id] || 0}개`)))))]);
  }
  function tell(id) {
    const b = B(id), k = b.told, [t, text] = WHO[id].tell[k]; b.told++; S().today.tale = 1; S().coin += COIN[k]; S().vital += 4; let d = ''; if (k === 1) { d = Core.GIFTS[id]; S().decor[d] = (S().decor[d] || 0) + 1; } Core.save(); Sound.big();
    World.alone(id); sheet(t, [World.portrait(id, `"${text}"`), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${COIN[k]}`), d ? Easy.loot(World.pic(d, 56), Core.decorOf(d).name, '+1', 1) : null)], { onclose: () => { World.alone(null); Home.ui(); if (k === 1) Boon.hello(id); } });   // 둘째 사연을 들으면 그 이웃만의 보답이 열린다
  }
  // 이야기 창에 들어가는 한 줄: 하트, 선물, 사연
  function row(id, close, again) {
    if (!can(id)) return null; const b = peek(id), full = b.told >= NEED.length; if (full) return Pal.row(id, close, () => give(id, line => { close(); again(line); }), today(id));   // 사연을 다 들은 뒤는 pal.js
    return el('div', { class: 'note', style: 'display:grid;gap:9px' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, `마음 ${heart(id)}`), el('span', { class: 'muted' }, full ? '둘도 없는 사이예요' : `${Math.min(points(id), next(id))} / ${next(id)}`)), full ? null : meter(points(id), next(id)),
      ready(id) ? btn('사연 듣기', () => { close(); tell(id); }, 'wide') : today(id) ? el('p', { class: 'muted' }, '오늘은 선물을 드렸어요.') : el('div', { class: 'row' }, btn('선물하기', () => give(id, (line, n) => { close(); again(line); toast(el('span', { class: 'tell' }, hearts(n), el('b', {}, `+${n}`))); }), 'sub'), el('span', { class: 'muted grow' }, '하루에 하나, 드리고 싶을 때')));
  }
  const fav = id => [WHO[id].like, WHO[id].also].find(x => knows(id, x));   // 알아낸 것 가운데 가장 좋아하는 것
  const told = () => can('granny') ? here().find(ready) : null, hear = id => ready(id) && (peek(id).told < NEED.length ? tell(id) : Pal.next(id));   // 사연을 다 들은 뒤는 단짝 이야기
  function open() {
    const p = sheet('마을 사람들', [el('div', { class: 'folk' }, here().map(id => { const c = World.portrait(id, '').firstChild, k = peek(id), full = k.told >= NEED.length, bday = Birthday.today() === id && !Birthday.done(); c.style.cssText = 'width:64px;height:72px;display:block'; return el('button', { type: 'button', class: 'tile', 'aria-label': `${World.person(id).name}. 마음 ${points(id)}. ${ready(id) ? '들려줄 이야기가 있어요' : today(id) ? '오늘 선물했어요' : ''}${Boon.can(id) ? ` ${Boon.LIST[id].name}` : ''}`, onclick: () => { Sound.tap(); p.close(); World.talk(id); } }, el('span', { class: 'face' }, c, bday ? el('span', { class: 'why' }, pict('gift')) : ready(id) ? el('span', { class: 'why' }, pict('talk')) : Boon.can(id) ? el('span', { class: 'why' }, pict('star')) : null, el('span', { class: 'fav', role: 'img', 'aria-label': fav(id) ? `${ITEMS.find(i => i.id === fav(id)).name}을(를) 좋아해요` : '좋아하는 것을 아직 몰라요' }, fav(id) ? World.pic(fav(id), 26, 'item') : '?'), bday || ready(id) ? el('i', { class: 'dot' }) : null), el('span', { class: 'nm' }, World.person(id).name.split(' ').pop()), el('span', { class: 'heartbar', style: `--v:${full ? Pal.pct(id) : Math.round(points(id) / next(id) * 100)}%` }), el('span', { class: 'pips' }, NEED.map((_, i) => el('i', { class: 'h' + (i < k.told ? ' on' : '') }, icon('heart'))))); })), el('p', { class: 'muted center' }, here().some(ready) ? '막대가 가득 차면 사연을 들려줘요' : '선물을 주면 막대가 차요', here().some(id => !fav(id)) ? [el('br'), el('b', {}, '?'), ' 좋아하는 선물을 아직 몰라요'] : null)]);
  }
  const news = () => can('granny') && here().some(ready);
  const treat = L => { for (const id of L) B(id).n++; };                                 // 이웃 모두와 나눠 먹은 제철 젤리(cook.js)
  return { WHO, treat, gift, knows, hearts, told, hear, worth, row, open, news, here, points, ready };
})();
