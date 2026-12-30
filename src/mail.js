// 안부 편지. 떠나보낸 베타가 며칠 뒤 새집 소식을 보내온다. 기다릴 일도 놓칠 일도 없고, 쌓이면 오래된 것부터 지운다
const Mail = (() => {
  const S = () => Core.S, R = Math.random, pick = a => a[R() * a.length | 0], KEEP = 20, GAP = 2;
  const FROM = [['숲길 끝 작은 집', '아침마다 어항 앞에 앉아 차를 마셔요.'], ['바닷가 등대', '등대 불빛이 어항에 비치면 물속이 반짝여요.'], ['언덕 위 도서관', '아이들이 책을 읽다가 자꾸 어항을 들여다봐요.'], ['골목 국수집', '손님들이 국수보다 이 아이를 먼저 찾아요.'], ['산 너머 꽃집', '꽃보다 예쁘다는 말을 하루에 열 번은 들어요.'], ['강 건너 음악실', '피아노를 치면 가까이 와서 가만히 있어요.'], ['기찻길 옆 역무실', '기차가 지나가면 꼬리를 살랑 흔들어요.'], ['달동네 옥상 집', '밤에는 함께 달을 봐요.']];
  const TEMPER = {
    calm: ['느긋한 성격 그대로예요. 물풀 위에 누워 낮잠을 자는 게 하루 일이에요.', '서두르는 법이 없어요. 밥도 천천히, 산책도 천천히 해요.', '물 위에 뜬 잎 밑이 제일 좋은가 봐요. 거기서 하루를 다 보내요.', '옆에서 청소기를 돌려도 눈만 한번 굴리고 그대로 있어요.'],
    curious: ['궁금한 게 많아서 새 돌을 하나 넣어 주면 종일 그 앞에 있어요.', '손가락을 대면 어디까지 따라오는지 몰라요.', '물방울이 올라오면 하나하나 쫓아가요. 터지면 또 다음 방울을 쫓아요.', '창밖에 새가 앉으면 유리 앞으로 와서 한참 구경해요.'],
    shy: ['처음 사흘은 물풀 뒤에만 있더니, 이제 이름을 부르면 살짝 얼굴을 보여 줘요.', '새침한 척하지만 제가 자리를 비웠다 돌아오면 앞유리에 나와 있어요.', '밥은 제가 안 볼 때만 먹더니, 어제 처음으로 보는 앞에서 먹었어요.', '낯선 손님이 오면 물풀 뒤로 쏙 숨어요. 저한테는 안 그래요.'],
    brave: ['거울을 보여 주면 지느러미를 활짝 펴고 으스대요. 정말 멋있어요.', '새 어항에 온 첫날부터 구석구석 순찰을 돌았어요.', '손가락을 대면 피하지 않고 콕 쪼아요. 하나도 안 아파요.', '어항을 옮긴 날에도 밥을 두 그릇이나 먹었어요.'],
    glut: ['밥때를 저보다 잘 알아요. 어항 앞에 서기만 해도 달려와요.', '브라인쉬림프를 처음 준 날, 춤을 추는 줄 알았어요.', '배가 볼록해져서 하루는 밥을 쉬었어요. 그날은 종일 저만 쳐다봤어요.', '사료 통 뚜껑 여는 소리를 알아들어요. 벌써 와서 기다려요.'] };
  const TRICK = { spin: '손님이 오면 빙글 돌기를 보여 줘요. 누가 가르쳤냐고 모두 물어요.', hoop: '고리를 넣어 주었더니 알아서 쏙 지나가지 뭐예요!', bell: '작은 종을 달아 주었어요. 아침마다 울려서 잠을 깨워 줘요.' };
  const LOVE = ['사람을 참 잘 따라요. 많이 예뻐해 주셨나 봐요.', '정성껏 돌보신 게 느껴져요. 지느러미가 아주 고와요.', '손을 가까이 대면 먼저 다가와요. 처음 본 날부터 그랬어요.', '아픈 데 하나 없이 튼튼해요. 잘 키워 보내 주셔서 고마워요.', '우리 집 식구들이 모두 이 아이 이름을 불러요.', '이름을 부르면 돌아봐요. 정말 알아듣는 걸까요?'];
  // 같은 말이 잇달아 오지 않게, 요즘 편지에 쓴 말을 빼고 고른다
  const other = (n, used) => { const L = Array.from({ length: n }, (_, i) => i).filter(i => !used.includes(i)); return pick(L.length ? L : [R() * n | 0]); };
  const box = () => S().mail = S().mail || [], queue = () => S().mailq = S().mailq || [];
  // 떠나보낼 때 부른다. to는 부탁한 주민
  function sent(f, to) {
    if (S().act < 2 || queue().length >= 6) return; const id = typeof Tricks !== 'undefined' && Tricks.known(f)[0];
    queue().push({ f: f.id, name: f.name || '', temper: f.temper, love: f.love || 0, trick: id ? id.id : '', to: to || '', due: S().day + 2 + (R() * 4 | 0) });
  }
  const put = m => { box().push(m); if (box().length > KEEP) box().splice(0, box().length - KEEP).forEach(Grand.file); return 'mail'; };
  function morning() {
    const s = S(), last = box().length ? box()[box().length - 1].day : -9; if (s.day - last < GAP) return null; const kin = Grand.morning(); if (kin) return put(kin); const i = queue().findIndex(q => q.due <= s.day && Core.byId(q.f)); s.mailq = queue().filter(q => Core.byId(q.f)); if (i < 0) return null; const q = s.mailq.splice(s.mailq.indexOf(s.mailq.find(x => x.due <= s.day)), 1)[0];
    const used = box().slice(-4).map(m => m.home), L0 = FROM.map((_, k) => k).filter(k => !used.includes(k)), L1 = L0.filter(k => !(k in Visit.stamps())), L = L1.length ? L1 : L0, gift = R() < .35 || S().town && S().town.post ? pick(ITEMS.slice(0, 8)).id : '', m = { f: q.f, name: q.name, to: q.to, home: pick(L), day: s.day, a: other((TEMPER[q.temper] || TEMPER.calm).length, box().filter(m => m.temper === q.temper).slice(-2).map(m => m.a)), temper: q.temper, trick: q.trick, love: q.love >= 10 ? R() < .6 ? 1 + other(LOVE.length, box().filter(m => m.love).slice(-4).map(m => m.love - 1)) : 99 : 0, gift, read: 0 }; Grand.wait(m); return put(m);
  }
  const unread = () => (S().mail || []).filter(m => !m.read).length;
  const from = m => m.to ? World.person(m.to).name : FROM[m.home][0];
  function read(m, after) {
    if (m.kids && Core.byId(m.f)) return Grand.read(m, after); const f = Core.byId(m.f), n = m.name || '이 아이', gift = m.gift && !m.read ? ITEMS.find(i => i.id === m.gift) : null; if (!m.read) { m.read = 1; if (gift) Core.give(gift.id, 1); Core.save(); }
    Sound.paper(); const p = sheet(`${from(m)}에서 온 편지`.replace(/(할머니|오빠|동생|박사|뱃사공|상인|아주머니|청년|꼬마|할아버지)에서/, '$1에게서'), [f ? el('div', { class: 'tank' }, View.picture(f, 330, 210)) : null, el('p', {}, `${josa(n, '은', '는')} 잘 지내요. ${m.to ? '정말 고마워요!' : FROM[m.home][1]} `, m.trick && TRICK[m.trick] || m.love && LOVE[m.love - 1] || (TEMPER[m.temper] || TEMPER.calm)[m.a]), gift ? el('div', { class: 'tiles c3 mid' }, Easy.loot(World.pic(gift.id, 54, 'item'), gift.name, '+1')) : null, f ? btn('놀러 가기', () => { after = null; p.close(); Visit.go(m); }) : null], { onclose: () => after && after() });
  }
  function open() {
    const p = sheet('안부 편지', [], { full: true }), draw = () => p.fill(box().length ? [Visit.line(), ...box().slice().reverse().map(m => el('button', { class: 'choice', onclick: () => { Sound.tap(); read(m, () => { draw(); Home.ui(); }); } }, el('span', { class: 'letter' }, Core.byId(m.f) ? el('span', { class: 'tank' }, View.picture(m.kids ? Grand.face(m) : Core.byId(m.f), 92, 68)) : null, el('b', {}, m.name || '베타', m.kids ? '의 새끼들' : '', el('small', { style: 'display:block' }, from(m)), Grand.open(m) && m.read ? el('small', { style: 'display:block' }, '하나 골라 주세요') : null), m.read ? null : pict('mail'), m.read ? null : Easy.vh('새 편지'))))] : el('p', {}, '떠나보낸 베타의 소식이 여기로 와요.')); draw();
  }
  const news = () => { const m = box()[box().length - 1]; if (m && !m.read) toast(m.kids ? `${m.name || '떠나보낸 아이'}에게 새끼가 생겼대요! 편지가 왔어요` : `${from(m)}에서 안부 편지가 왔어요. 위의 편지를 눌러 봐요`.replace(/(할머니|오빠|동생|박사|뱃사공|상인|아주머니|청년|꼬마|할아버지)에서/, '$1에게서'), 4200); };
  // 오늘 줄: 막 온 편지는 사흘 동안 보이고, 읽으면 사라진다
  const todo = () => { const m = (S().mail || []).at(-1); return m && !m.read && S().day - m.day < 3 ? { pic: 'mail', name: m.kids ? `${m.name || '떠나보낸 아이'}의 새끼 소식` : '안부 편지 읽기', fn: () => read(m, () => Home.ui()), why: m.kids ? 'fry' : el('i', { class: 'hiheart' }, icon('heart')) } : null; };
  return { FROM, sent, morning, unread, open, news, todo };
})();
