// 하루 마무리. 잠들면 오늘 얻은 것과 친해진 사람을 그림으로 모아 보여 주고, 아래에 새 날의 특별한 일을 미리 보여 준다
// S.dawn: 아침의 모습(코인, 재료, 물고기, 마음). 밤에 견주어 보고 새로 적는다. 없으면(예전 저장) 새 날의 일만 보인다
const Night = (() => {
  const S = () => Core.S, hearts = () => { const o = {}, s = S(); for (const k of new Set([...Object.keys(s.friend || {}), ...Object.keys(s.bond || {})])) o[k] = 2 * (+s.friend[k] || 0) + ((s.bond || {})[k] ? s.bond[k].n : 0); return o; };
  const PEOPLE = ['granny', 'bro', 'sis', 'doctor', 'boat', 'peddler', 'guest1', 'guest2', 'guest3', 'guest4'];
  const look = () => { const s = S(); return { day: s.day, coin: s.coin, mats: { ...s.mats }, decor: { ...s.decor }, fish: s.fish.map(f => f.id), heart: hearts(), pages: s.diary ? s.diary.pages.length : 0 }; };
  let last = null;                                                 // 방금 끝난 하루. 보여 줄 때까지만 들고 있다
  function dawn() { S().dawn = look(); }
  // 날이 바뀌기 바로 전에 부른다
  function dusk() {
    const s = S(), a = s.dawn, b = look(); last = null; if (!a || a.day !== s.day) return;
    const mats = Object.entries(b.mats).map(([k, n]) => [k, n - (a.mats[k] || 0)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]);
    const decor = a.decor ? Object.entries(b.decor).map(([k, n]) => [k, n - (a.decor[k] || 0)]).filter(x => x[1] > 0) : [];   // 오늘 받거나 산 어항 장식
    last = { day: s.day, coin: b.coin - a.coin, mats, decor, fish: s.fish.filter(f => !a.fish.includes(f.id)), pages: b.pages - a.pages, who: PEOPLE.filter(k => (b.heart[k] || 0) > (a.heart[k] || 0)), stamps: Object.keys(s.stamps).filter(k => s.stamps[k] === s.day), cards: BREEDS.filter(c => s.cards[c.id] && s.cards[c.id].day === s.day), trip: s.today.trip, show: s.today.show, bits: 2 * ((s.today.albumtrip || 0) + (s.today.albumtown || 0)) };
  }
  const night = d => `${Core.SEASONS[Math.floor((d - 1) % Core.YEAR / 14)]} ${(d - 1) % 14 + 1}일`;
  // 어제의 한 장: 새 식구, 새 품종, 새 도장 차례로 가장 반가운 것
  const REST = ['새근새근 잤어요', '잎사귀에 기대 잤어요', '바닥에 배를 대고 잤어요', '물풀 사이에서 잤어요', '지느러미를 접고 잤어요', '수면 가까이에서 잤어요'];   // 베타가 정말로 쉬는 모습들. 잎과 물풀은 그 어항에 수초가 있을 때만
  const restOf = f => { const T = Core.tankFor(f), green = T && (T.items || []).some(i => (Core.decorOf(i.id) || {}).cat === 'plant'); return green ? REST : REST.filter(t => !/^(잎|물풀)/.test(t)); };
  function best(l) {
    const lamp = S().lanterns.indexOf(l.day); if (lamp >= 0) { const c = World.lampScene(); return [c, `${Core.SEASONS[lamp]} 등불을 켠 날`]; }   // 등불을 켠 날은 해마다 넷뿐이라 새 식구보다 먼저
    const won = l.show && (Contest.data().log || []).find(x => x.day === l.day && !x.rank), star = won && Core.byId(won.id); if (star) return [View.picture(star, 300, 150, { flare: 1 }), `${nameOfFish(star)}, 금 리본을 받은 날`];
    const grad = ((S().school || {}).grads || []).find(q => q.day === l.day); if (grad) return [View.picture(School.fishOf(grad.f), 300, 150, { flare: .8 }), `${josa(School.KIDS[grad.i].name, '이', '가')} 졸업한 날`];
    const hung = (S().expo || {}).done, mine = hung && hung.day === l.day && hung.place < 4 && Core.byId(S().expo.f); if (mine) return [View.picture(mine, 300, 150, { flare: .8 }), `${josa(nameOfFish(mine), '과', '와')} 전시회에서 ${hung.place}등 한 날`];
    const built = Across.PLAN.find(x => (S().across || {})[x.id] === l.day); if (built) return [Across.card(built.id, 300, 150), `${josa(built.name, '이', '가')} 생긴 날`];
    const met = (S().myth || {}).met || {}, myth = Object.keys(met).find(k => met[k] === l.day && Core.mythOf(k)); if (myth) return [View.picture(Core.mythOf(myth), 300, 150), `${josa(Genes.MYTH[myth].name, '을', '를')} 만난 날`];
    if (l.fish.length) return [View.picture(l.fish[l.fish.length - 1], 300, 150, { flare: .8 }), `${nameOfFish(l.fish[l.fish.length - 1])}, 우리 집에 온 날`];
    if (S().marsh && S().marsh.day === l.day) return [Marsh.card(300, 150), '옛 연못에 물이 돌아온 날'];
    if (S().marsh && S().marsh.step && S().marsh.at === l.day) return [Marsh.card(300, 150, 1), ['', '야생 베타가 연못에 돌아온 날', '연못에 거품집이 생긴 날', '연못에 새끼들이 태어난 날'][S().marsh.step]];
    if (l.cards.length) return [BookArt.card(l.cards[0], S().cards[l.cards[0].id].g ? Core.dress({ ...S().cards[l.cards[0].id].g }, { x: S().cards[l.cards[0].id].g.x }) : null, 300, 150), `${l.cards[0].name}, 처음 만난 날`];
    const H = S().fish, f = l.day % (H.length > 6 ? 4 : 2) && H.length > 1 ? H[(H.length > 6 ? l.day * 5 : l.day >> 1) % H.length] : Home.cur(); return f ? [View.picture(f, 300, 150), `${josa(nameOfFish(f), '이', '가')} ${(q => q[(l.day * 7 + 3) % q.length])(restOf(f))}`] : null;
  }
  function got(l) {
    const L = []; if (l.coin > 0) L.push(['coin', '', '+' + l.coin]); const at = L.length;
    for (const [k, n] of (l.decor || []).slice(0, 2)) L.push([Easy.decor(k, 42), '', '+' + n]);
    if (l.cards.length) L.push(['card', '새 카드', '+' + l.cards.length]); if (l.bits) L.push([Album.bit(40), '사진 조각', '+' + l.bits]); if (l.stamps.length) L.push(['book', '새 형질', '+' + l.stamps.length]); if (l.pages > 0) L.push(['piece', '카드 조각', '+' + l.pages]); if (l.show) { const w = (Contest.data().log || []).filter(x => x.day === l.day).sort((a, b) => a.rank - b.rank)[0]; L.push(w ? [Show.ribbon(w.rank, 42), ['금 리본', '은 리본', '동 리본'][w.rank] || '참가 리본', null] : ['show', '', null]); }   // 그날 받은 리본의 색 그대로
    for (const k of l.who.slice(0, 3)) L.push([Easy.face(k, 42), '', el('i', { class: 'h on' }, icon('heart'))]); L.splice(at, 0, ...l.mats.slice(0, Math.max(1, Math.min(4, 8 - L.length))).map(([k, n]) => [World.pic(k, 40, 'item'), '', '+' + n])); return L.slice(0, 8);   // 자리가 모자라면 재료부터 줄인다. 친해진 사람이 빠지지 않게
  }
  // 새 날의 특별한 일. [그림, 짧은 말]
  function ahead() {
    const s = S(), L = [], b = Birthday.today(), k = Daily.kind(), w = Weather.now(), n = s.nursery;
    if (s.day > 1 && s.day % 14 === 1) L.push([World.pic(ITEMS.find(i => i.season === Core.season()).id, 40, 'item'), `${Core.SEASONS[Core.season()]} 시작`]);
    { const id = Annex.fresh(); if (id) L.push([pict('home'), `${Annex.ROOM[id].name} 완성`]); }
    const goods = Stock.today(); if (goods) L.push([goods.pic(40), goods.short]);
    if (S().today.box) L.push([FeedUI.pic('pellet', 38), '배달 왔어요']);
    { const h = Helper.did(); if (h & 1) L.push([Helper.face(40), '먹이 줬어요']); if (h & 2 && (h === 2 || L.length < 1)) L.push([Helper.pic(38), '물이 맑아요']); }
    { const m = Marsh.chip(); if (m) L.push(m); const c = School.chip(); if (c) L.unshift(c); } if (b && !Birthday.done()) L.push([Easy.face(b, 40), '생일']); if (Market.on()) L.unshift([pict('boat'), '밤배 장터']); if (Warm.on()) L.unshift([pict('heater'), '추운 날']); if (Fair.due()) L.push([Fair.pic(40), '축제']); { const x = Expo.todo(); if (x && x.fresh) L.push([x.pic, '전시회']); } if (Contest.isDay(s.day)) L.push([pict('show'), '베타 쇼']); if (Breeder.here()) L.unshift([Easy.face('breeder', 40), '브리더']); if (s.day % 7 === 0) L.push([pict('plant'), '장식 수레']);
    if (n) L.push([pict('fry'), Core.nurseryStage ? Core.nurseryStage() : '새끼들']); if (w === 'rain' && Myth.rainy()) L.unshift([BookArt.stamp('myth:drop', !((s.myth || {}).met || {}).drop, '비 오는 날에만 만나는 아이', 60, 45), '비 손님']); if (w) L.push([pict(w), w === 'rain' ? '교배 반값' : '눈']);
    L.push([Daily.icon(k.id === 'item' ? Daily.item() : k.id, 34), { betta: '물가의 베타', coin: '동전', dig: '묻힌 것', item: '재료', life: '풀숲 친구' }[k.id]]);
    // 자리가 남으면 사흘 안에 올 일을 흐리게 미리 보여 준다
    for (let n = 1; n < 4 && L.length < 4; n++) { const d = s.day + n; if (d % 14 === 1) { const q = Math.floor((d - 1) % Core.YEAR / 14); L.push([World.pic(ITEMS.find(i => i.season === q).id, 40, 'item'), '시작', n]); } if (Weather.of(d) === 'rain' && !w && !L.some(x => x[1] === '비')) L.push([pict('rain'), '비', n]); if (d === Parade.DAY && s.mode === 'story') L.push([pict('lantern'), '등불 축제', n]); const who = Object.keys(Birthday.DAY).find(k => Birthday.DAY[k] === (d - 1) % Core.YEAR + 1); if (who) L.push([Easy.face(who, 40), '생일', n]); if (d === Plants.OPEN && L.length < 4) L.push([Easy.face('sis', 40), '수초 가게', n]); if (Contest.isDay(d) && L.length < 4) L.push([pict('show'), '베타 쇼', n]); if ((d - 1) % 14 + 1 === Fair.DAY && L.length < 4) L.push([Fair.pic(40), '축제', n]); if (d % 7 === 0 && L.length < 4) L.push([pict('plant'), '수레', n]); }
    return L.slice(0, 4);
  }
  function show(sold = []) {
    return new Promise(ok => {
      const s = S(), l = last; last = null; const g = l && got(l), top = l && best(l);
      const p = sheet(l ? night(l.day) : night(s.day), [l ? el('div', { class: 'nightcap' }, top ? el('div', { class: 'tank' }, top[0]) : null, top ? el('b', {}, top[1]) : null) : null, g && g.length ? el('small', { class: 'gotsay' }, '오늘 얻은 것') : null, g && g.length ? el('div', { class: 'tiles gotten' + (g.length < 4 ? ' mid' : '') }, g.map(([ic, name, n], i) => Easy.loot(ic, name, n, i))) : null, sold.length ? el('p', { class: 'center' }, `${sold.map(x => x.name).join(', ')}, 좋은 집으로 갔어요 +${sold.reduce((a, x) => a + x.coin, 0)}코인`) : null,
        el('div', { class: 'ahead' }, Easy.date(), ahead().map(([ic, t, n]) => el('div', { class: 'come' + (n ? ' soon' : '') }, el('span', { class: 'face' }, ic), el('small', {}, n ? [night(s.day + n).slice(night(s.day + n).split(' ')[0] === night(s.day).split(' ')[0] ? 2 : 0).trim(), el('br'), t] : t)))), Truth.night()], { full: false, ic: 'moon', foot: [btn(`${night(s.day)} 시작`, () => p.close(), 'wide')], onclose: ok });
      p.el.classList.add('night'); Sound.hold('night', p.el); BookArt.watch(p.box);
    });
  }
  // 계절이 바뀐 아침: 새 계절의 마을, 이 계절에만 나는 것, 등불, 축제, 생일을 한 장에 보여 준다
  function turn() {
    return new Promise(ok => {
      const n = Core.season(), ways = Land.withSeason(), late = Core.SEASONS.filter((x, i) => Core.S.day > (i + 1) * 14 && !Core.S.lanterns[i]), it = ITEMS.find(i => i.season === n), chip = (ic, t) => el('div', { class: 'come' }, el('span', { class: 'face' }, ic), el('small', {}, t)); Sound.season(n);
      const p = sheet(`${josa(Core.SEASONS[n], '이', '가')} 왔어요`, [ways ? el('p', { class: 'row' }, pict('boat'), el('b', {}, '새 길이 열렸어요')) : null, ways || el('div', { class: 'season1' }, World.picScene('field1')), el('div', { class: 'ahead', style: 'justify-content:space-around' }, chip(World.pic(it.id, 46, 'item'), it.name), Core.S.lanterns[n] ? null : chip(pict('lantern'), `${Core.SEASONS[n]} 등불`), chip(Easy.decor(Fair.gift(n), 46), `${Fair.LIST[n].name} ${Fair.DAY}일`)), late.length && S().mode === 'story' ? el('p', { class: 'row', style: 'justify-content:center' }, pict('lampoff'), `${late.join(', ')} 등불도 언제든 켤 수 있어요`) : null, Easy.births(n)], { foot: [btn('좋아요', () => p.close(), 'wide')], onclose: ok });
      p.el.classList.add('night');
    });
  }
  return { dawn, dusk, show, ahead, turn };
})();
