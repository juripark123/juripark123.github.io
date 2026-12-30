// 한 해의 이름: 한 해 동안 가장 많이 한 일로 다섯 가지 결말 가운데 하나가 정해진다. 해마다 새로 정해지고, 지난 이야기는 다시 볼 수 있다
// S.titles = [{ y: 해, id, n: 그해의 발자국 }], S.base = 해가 시작될 때의 수
const Ending = (() => {
  const S = () => Core.S, sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), told = () => Object.values(S().bond || {}).reduce((a, b) => a + (b.told || 0), 0), gold = () => sum((S().show || {}).gold);
  const COUNT = { stamps: () => Object.keys(S().stamps).length, cards: () => Object.keys(S().cards).length, broods: () => S().broods, trips: () => Land.trips(), life: () => Object.keys(S().critters).length, quests: () => S().questDone, told, town: () => Town.PLAN.filter(p => Town.has(p.id)).length, shows: () => (S().show || {}).n || 0, gold, sold: () => S().sold, guests: () => S().guests || 0, legend: () => Object.keys((S().diary || {}).made || {}).length, pond: () => Object.keys((S().marsh || {}).pic || {}).length, taught: () => (S().school || {}).n || 0, grads: () => ((S().school || {}).grads || []).length };
  const WORD = { stamps: '새 형질', cards: '새 카드', broods: '태어난 치어 떼', trips: '다녀온 모험', life: '만난 물속 생물', quests: '들어준 부탁', told: '들은 사연', town: '마을에 세운 것', shows: '나간 베타 쇼', gold: '금 리본', sold: '새집으로 보낸 베타', guests: '돌봐 준 손님', legend: '전설의 베타', pond: '연못에서 찍은 손님', taught: '교실 수업', grads: '졸업한 아이' };
  const PIC = { stamps: ['dna', '새 형질'], cards: ['card', '새 카드'], broods: ['fry', '치어 떼'], trips: ['boat', '모험'], life: ['study', '물속 생물'], quests: ['note', '부탁'], told: ['talk', '사연'], town: ['plant', '가꾸기'], shows: ['show', '베타 쇼'], gold: ['star', '금 리본'], sold: ['adopt', '새집으로'], guests: ['gift', '손님'], legend: ['piece', '전설'], pond: [() => Marsh.thumb('duck', 62), '연못 손님'], taught: [() => School.front(56), '교실 수업'], grads: [() => School.face(0, 56), '졸업'] };
  const LIST = [
    { id: 'breeder', name: '물빛 육종가', rate: n => n.cards + n.stamps * .2 + n.broods * .5 + n.legend * 5, text: '아무도 본 적 없던 빛깔이 당신의 어항에서 태어났어요. 박사님은 공책의 새 장에 당신 이름을 적었어요.', said: '"다음 빈 장도 자네 몫일세!"', who: 'doctor', act: 'joy' },
    { id: 'walker', name: '물길 탐험가', rate: n => n.trips * 2 + n.life + n.pond + (S().lake ? 5 : 0), text: '논과 숲과 습지에 당신의 발자국이 이어졌어요. 뱃사공은 배의 이름을 새로 지었어요. 당신 베타의 이름으로요.', said: '"물은 다 이어진다. 네가 그걸 보여 줬다."', who: 'boat', act: 'wave' },
    { id: 'keeper', name: '마을 지킴이', rate: n => n.quests * 1.6 + n.told * 2 + n.town * 4, text: '당신이 지나간 자리마다 창문에 불이 켜졌어요. 이제 마을 사람들은 길을 잃으면 당신 집 불빛을 찾아요.', said: '"이 마을에 네가 있어서 참 다행이구나."', who: 'granny', act: 'wave' },
    { id: 'star', name: '빛나는 무대', rate: n => n.shows * 2.5 + n.gold * 4, text: '베타 쇼가 열리는 날이면 옆 마을 사람들까지 당신의 베타를 보러 와요. 광장 벽에는 리본을 단 베타 그림이 걸렸어요.', said: '"이 순간을 그릴 수 있어서 정말 기뻐요."', who: 'guest2', act: 'joy' },
    { id: 'friend', name: '베타의 다정한 친구', rate: n => 9 + n.guests * 4 + n.sold * .7 + Math.min(4, S().fish.filter(f => f.love >= 30).length) * 2.5, text: '지친 아이는 쉬어 가고, 떠난 아이는 편지를 보내요. 당신 곁의 베타들은 오늘도 유리 앞으로 헤엄쳐 와요.', said: '"나도 커서 너처럼 될 거야!"', who: 'guest3', act: 'joy' },
    { id: 'teacher', name: '물빛 선생님', rate: n => n.grads * 9 + n.taught * .5, text: '스무 해 닫혀 있던 교실에 아이들 웃음소리가 돌아왔어요. 창가의 작은 어항들은 오늘도 선생님을 기다려요.', said: '저도 커서 선생님처럼 될래요!', kid: 1, act: 'wave' }];
  const now = () => Object.fromEntries(Object.entries(COUNT).map(([k, f]) => [k, f()])), of = id => LIST.find(l => l.id === id), titles = () => S().titles = S().titles || [];
  const photo = () => { const c = School.photo(School.grads() < 4 ? School.grads() - 1 : null); Object.assign(c.style, { maxHeight: '46vh', objectFit: 'cover', objectPosition: 'bottom' }); return c; };   // 낮거나 넓은 화면에서 아이의 말이 창 아래로 숨지 않게
  const kid = () => Math.max(0, School.grads() - 1);   // 가장 늦게 졸업한 아이
  const steps = () => { const n = now(), b = S().base || {}; for (const k in n) n[k] = k === 'pond' && S().base && !('pond' in b) ? 0 : Math.max(0, n[k] - (b[k] || 0));   /* 예전 저장의 지난해 수에는 연못 손님이 없다 */ return n; };
  // 지난해와 같은 이름은 뚜렷하게 앞설 때만 다시 준다. 정든 베타가 많은 집이 해마다 같은 이름을 받았다
  const best = n => { const was = (titles().at(-1) || {}).id, r = l => l.rate(n) * (l.id === was ? .7 : 1); return [...LIST].sort((a, b) => r(b) - r(a))[0]; };
  function body(t, won) {
    const l = of(t.id), top = Object.entries(t.n).filter(([k, v]) => v > 0 && (Core.LIFE || k !== 'life')).sort((a, b) => b[1] - a[1]).slice(0, 6), star = [...S().fish].sort((a, b) => b.love - a.love)[0];
    const low = innerHeight < 640; return [l.kid && School.grads() ? photo() : el('div', { class: 'tank pop yearname' }, View.picture(star, 330, low ? 150 : 210, { flare: 1 }), null), el('div', { class: 'yearrow' }, l.kid ? School.say(kid(), l.said) : World.portrait(l.who, l.said), Hero.view({ w: 84, h: 88, tall: 78, style: View.style, look: S().look, act: l.act })), won, el('div', { class: 'tiles c3 yeartiles' }, top.map(([k, v], i) => Easy.loot(typeof PIC[k][0] === 'string' ? PIC[k][0] : PIC[k][0](), PIC[k][1], v, i))), top.length ? Easy.more(l.text) : el('p', { class: 'center' }, l.text)];   // 셀 것이 없던 해에는 이야기를 바로 보여 준다
  }
  // 해가 넘어가는 날 한 번. 이미 보았으면 바로 지나간다
  function show() {
    const s = S(), y = Core.year() - 1; if (y < 1 || titles().some(t => t.y === y) || !s.fish.length) return Promise.resolve(); const n = steps(), t = { y, id: best(n).id, n }, again = titles().some(x => x.id === t.id); titles().push(t); s.base = now(); if (!again) s.coin += 200; Core.save(); Sound.big();
    return new Promise(ok => { const p = sheet(`${y}년째 이름: ${of(t.id).name}`, [body(t, again ? null : el('p', { class: 'row', style: 'justify-content:center' }, pict('gift'), el('b', {}, '200코인')))], { full: true, foot: [btn('소중히 간직하기', () => p.close(), 'wide')], onclose: ok }); });
  }
  function open() { const p = sheet('지난해 이야기', [el('div', { class: 'tiles c2' }, LIST.map(l => { const t = titles().filter(t => t.id === l.id).at(-1); return t ? Easy.tile(l.kid ? School.face(kid(), 60) : Easy.face(l.who, 60), l.name, () => { Sound.page(); sheet(`${t.y}년째 이름: ${l.name}`, body(t), { full: true }); }, { badge: `${t.y}년째` }) : el('div', { class: 'tile off' }, el('span', { class: 'face' }, el('b', { style: 'font-size:26px' }, '?'))); })), el('p', { class: 'muted center' }, '한 해가 끝날 때마다, 그해 가장 많이 한 일이 이야기 한 편으로 남아요')]); }
  const row = go => (S().titles || []).length ? go('지난해 이야기', of(titles().at(-1).id).name, open) : null;
  return { LIST, show, open, row, best, steps };
})();
