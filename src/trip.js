// 모험: 떠나기, 갈림길, 만나기, 물속 구간, 뜰채, 귀가
const Trip = (() => {
  const S = () => Core.S, pick = a => a[Math.random() * a.length | 0];
  let T = null; const FIND = { curious: ['marble', 'relic'], glut: ['almond'], brave: ['shell'], shy: ['stone'], calm: ['weed'] };
  const itemName = id => ITEMS.find(i => i.id === id).name;
  const get = (id, n = 1) => { T.got[id] = (T.got[id] || 0) + n; };
  function meet(where) { const L = FIELD.critters.filter(c => c.where === where && !S().critters[c.id]), c = L.length ? pick(L) : null; if (!c || Math.random() < .25) return null; S().critters[c.id] = S().day; T.life.push(c); return c; }
  function start() {
    const s = S(); Land.choose(land => { const take = (f, fast) => { const fresh = land === 'lake' && !s.lake; if (fresh && !f) return toast('호수의 길은 베타가 찾아 줘요', 3000); if (fresh && !Land.gate(f)) return; Scenes.load(View.style, Scenic.LIST[land].art).catch(() => {}); Sea.load(); T = { land, f, c0: S().coin, n: 0, max: 3, cost: 1, got: {}, water: 0, life: [], wild: null, jar: 0, plan: null, seenWild: 0, girl: 0, sure: Yard.clue(land) && !Winter.frozen(land) ? 1 : 0, saw: Land.saw(land) }; Sound.go(); if (fast) return skip(); fresh ? Land.opened(path) : path(); }; who(land, take); });
  }
  // 누구와 갈까. 이곳에서 잘하는 아이가 앞에 오고, 쉬는 아이와 아픈 아이는 까닭과 함께 뒤에 온다. 모두 쉬는 날에는 혼자 걸을 수 있다
  function who(land, take) {
    let fast = 0; const can = Land.been(land), ways = can ? waysOf(land, k => { fast = k; alone.lastChild.textContent = k ? '혼자 빨리 넘기기' : '혼자 걷기'; }) : null, alone = btn('혼자 걷기', () => { p.close(); take(null, fast); }, 'sub wide');
    const s = S(), like = Land.of(land).like, egg = Core.eggRoom ? Core.eggRoom() : !(s.jar && s.nursery), score = f => (Able.fit(f) ? 100 : 0) + Able.get(f, like) * 6 + Object.values(Able.of(f)).reduce((a, b) => a + b), L = s.fish.map(f => [score(f), f]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    const why = f => Health.sick(f) ? ['health', '아파요'] : Able.resting(f) ? ['moon', '어제 다녀와 쉬어요'] : null;
    const p = sheet('누구와 함께 갈까요', [ways, el('p', { class: 'goodat' }, `${Land.of(land).name}에서는`, el('b', {}, Able.word(like)), '좋은 아이가 잘해요'), egg ? null : el('p', { class: 'row muted', style: 'justify-content:center' }, pict('jar'), '치어장과 선반이 차서 오늘은 알을 못 담아요'),
      Sift.grid(L, f => { const no = why(f), c = fishCard(f, { sub: no ? el('span', { class: 'why' }, pict(no[0]), no[1]) : el('span', { class: 'why' }, `${Core.TEMPERS[f.temper]} ·`, FIND[f.temper].map(k => World.pic(k, 22, 'item')), '잘 찾음', Easy.vh(FIND[f.temper].map(itemName).join(', '))), onclick: () => { if (no) return toast(no[0] === 'moon' ? `${josa(nameOfFish(f), '은', '는')} 어제 모험을 다녀왔어요. 내일 다시 가요` : `${josa(nameOfFish(f), '은', '는')} 나을 때까지 쉬어요`); p.close(); take(f, fast); } });
        if (no) c.classList.add('nap'); c.append(Able.bars(f, like)); return c; }, { cls: 'two', first: '잘하는 순' })], { full: true, foot: [alone] }); if (ways) BookArt.watch(p.box);
  }
  // 직접 걷기와 빨리 넘기기. 무엇이 다른지 고르기 전에 나란히 보인다. 한 번이라도 걸어 본 곳에만 나온다
  function waysOf(land, set) {
    const ice = Winter.frozen(land), play = ice ? 'snow' : land, face = (pic, name, on) => el('span', { class: on ? '' : 'no' }, el('i', { class: 'face' }, pic, on ? null : icon('x')), el('em', {}, name)), why = Land.mapAt(land) ? ['map', '지도 조각은 직접 걸을 때 나와요'] : ice ? null : land === Land.needAt() && Easy.wildNeed() ? ['lantern', '여름 등불의 야생 베타는 직접 걸을 때 만나요'] : Yard.clue(land) || Land.saw(land) ? ['net', '베타가 와 있어요. 직접 걸으면 만나요'] : null;
    // 한 줄 단추 둘, 그 아래 고른 쪽의 한 줄. 그 줄을 누르면 둘의 비교가 펼쳐진다
    const SAY = [`재료와 코인 모두, ${ice ? '놀이도 있어요' : '새 베타도 만나요'}`, `재료와 코인 70%쯤, ${ice ? '놀이는 없어요' : '새 베타는 없어요'}`], line = el('span', {}, SAY[0]);
    const way = (k, name, ic) => { const b = el('button', { type: 'button', class: 'way', 'aria-pressed': String(!k), 'aria-label': `${name}. ${SAY[k]}`, onclick: () => { Sound.tap(); box.querySelectorAll('.way').forEach(x => x.setAttribute('aria-pressed', String(x === b))); line.textContent = SAY[k]; set(k); } }, pict(ic), name); return b; };
    const col = on => el('div', { class: 'waycol' }, el('span', { class: 'wgain' }, pict('bag'), pict('coin'), el('b', {}, on ? '모두 받아요' : '70%쯤 받아요')), el('span', { class: 'wmeet' }, ice ? null : face(pict('net'), '새 베타', on), face(Pics.art('ask') ? Scenes.late(el('canvas', { width: 60, height: 60 }), g => { g.translate(30, 30); Pics.draw(g, 'ask', 54); }) : pict('talk'), '깜짝 만남', on), face(Scenic.pic(play), '놀이', on)), el('span', { class: 'wday' }, pict('noon'), '시간 한 칸'));
    const box = el('div', { class: 'ways' }, way(0, '직접 걷기', 'hero'), way(1, '빨리 넘기기', 'timer'), el('details', { class: 'wayline' }, el('summary', {}, line, el('i', { class: 'warrow', 'aria-hidden': 'true' })), el('div', { class: 'waycols' }, col(1), col(0)), why ? el('p', { class: 'wwhy' }, pict(why[0]), why[1]) : null)); return box;
  }
  // 빨리 넘기기: 내가 다녀오는 모험을 짧게 본다. 칸, 베타의 쉬는 날, 모험 횟수는 직접 걸을 때와 같다
  function skip() { setup(); T.fast = 1; const { got, coin } = Land.quickLoot(T.land, T.f), c1 = coin >> 1; T.coin = coin; T.glimpse = Land.glimpse(T.land); const L = Object.entries(got); L.splice(1, 0, ['coin', c1]); L.push(['coin', coin - c1]); Walk.quick(T, L, home); }
  const setup = () => { World.leave(); World.stageFull(); $('#stage').style.visibility = 'hidden'; window.place = 'trip'; };
  function path() { if (!T) return; setup(); const rare = Myth.due(T); if (rare) { Walk.leave(); return Myth.start(rare, T, path); } if (Scenic.due(T)) { Walk.leave(); return Scenic.start(T, () => { T.n++; path(); }); } Walk.enter(T); }   // 둘째 화면은 그곳만의 놀이(scenic.js)
  const next = () => { if (T && window.place !== 'trip') path(); };   // 창을 닫으면 걷던 자리에서 이어진다
  const dive = () => { if (T && T.f) Swim.start(T, path); }, event = () => node('event');
  // 화면 끝에 닿았을 때: 세 곳을 지나면 더 갈지 고른다. 더 가면 한 칸을 더 쓴다
  function onward() {
    if (!T) return; if (T.n + 1 < T.max) { T.n++; return path(); } if (T.max > 3 || S().slot > 2) return home();
    const p = sheet('더 멀리 가 볼까요?', [el('p', { class: 'muted' }, '시간이 한 칸 더 가요'), el('div', { class: 'two' }, btn('집으로', () => { far = 0; p.close(); }, 'sub'), btn('더 멀리', () => { far = 1; p.close(); }))], { onclose: () => { if (far === 2) Walk.stay(); else if (far) { T.max = 5; T.cost = 2; T.n++; path(); } else home(); } }); let far = 2;   // 닫으면 이 자리에 더 있는다. 못 만난 베타가 보일 때 돌아설 수 있게
  }
  const box = (title, body, foot, o = {}) => { const p = sheet(title, body, { lock: true, foot, ...o }); return p; };
  function got(id, n = 1) { get(id, n); Sound.good(); return el('div', { class: 'row', style: 'flex-wrap:nowrap' }, World.pic(id, 64, 'item'), el('b', { class: 'grow' }, `${itemName(id)} ${n}개를 얻었어요`), Hero.view({ w: 84, h: 92, tall: 66, act: 'joy', style: View.style, look: S().look })); }
  const story = L => { const was = S().tales = S().tales || [], key = e => e.text.slice(0, 14), not = W => L.filter(e => !W.includes(key(e))), N = not(was), e = pick(N.length ? N : not(was.slice(-2))); was.push(key(e)); if (was.length > 14) was.shift(); return e; };
  function node(k) {
    const foe = false, l = Land.of(T.land), e = foe ? l.foe : story((Winter.frozen(T.land) ? Winter.TALES : l.foe ? l.events : FIELD.events).filter(e => e.id !== 'rain' || !Weather.now())), way = e.id === 'rain' && Walk.W && T.scr && T.scr.way;
    if (way) way.rain = 1;   // 비가 온다고 말하는 동안에는 화면에도 내린다
    const p = box(foe ? e.name : '길에서 생긴 일', [el('p', {}, e.text), e.options.map(o => el('button', { class: 'choice', onclick: () => { Sound.tap(); p.close(); if (way) setTimeout(() => { way.rain = 0; }, 2200); if (!foe && Walk.W) { toast(o.text, 3600); if (o.item) Walk.found(o.item); return next(); } if (foe) o.ok ? Sound.good() : Sound.no(); const q = box(foe ? (o.ok ? '잘 넘겼어요' : '길을 돌아가요') : '그랬더니', [el('p', {}, o.text), o.item ? got(o.item) : null, foe && o.ok ? got(pick(['weed', 'straw'])) : null], [btn('계속 가기', () => { q.close(); next(); })]); } }, el('b', {}, o.label)))]);
  }
  const life = c => c ? el('div', { class: 'note' }, el('b', {}, `${josa(c.name, '을', '를')} 만났어요`), el('p', {}, c.text)) : null;
  const shades = new WeakMap(); function shade(c) { if (!shades.has(c)) { const o = el('canvas', { width: c.width, height: c.height }), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#15393d'; g.fillRect(0, 0, o.width, o.height); shades.set(c, o); } return shades.get(c); }
  const LOST = ['사람을 봐도 달아나지 않아요', '어항을 떠나 길을 잃었나 봐요', '손을 내밀자 먹이를 주는 줄 알고 다가와요', '돌아갈 집을 찾고 있는 것 같아요'];
  // 야생 물터로 바로 갈 수 있는가. 여름 등불에 쓸 첫 야생 베타는 빈 어항이 있으면 집으로 온다
  const pool = w => !Core.pondNo(w) && !(Easy.wildNeed() && Core.helps(w, 'mate') && Core.freeTanks().length);
  function caught(w) {
    if (T.wild) return trade(w);
    const s = S(), pond = pool(w), full = !pond && !Core.freeTanks().length && !Core.bigFit(w) && !(s.kept > 2 && Core.cups().length < Core.CUPS), buy = full && !T.wild && Core.nextTank(), can = buy && s.coin >= buy.cost, take = () => { T.wild = w; T.pond = pond; w.name = Core.freshName(); toast(`${josa(nameOfFish(w), '이', '가')} 함께 가요`); p.close(); next(); Walk.after(1); }; const lv = Genes.tier(w); Sound.reveal(lv); const wild = Core.isWild(w), p = box(`${Core.kindName(w)}를 만났어요`, [el('div', { class: 'tank pop catch c' + Math.min(4, lv) }, View.picture(w, 330, 230, { flare: .9 }), !T.wild && (Easy.wildNeed() && Core.helps(w, 'mate') || Core.lampNow() > 1 && Core.helps(w)) ? lampMark() : null, Array.from({ length: 6 + lv * 4 }, (_, i) => el('i', { style: `left:${(i * 37 + 11) % 96}%;top:${(i * 53 + 7) % 88}%;animation-delay:${(i % 7) * .16}s` }))), el('div', { class: 'row' }, tier(w), oneMark(w), wild ? null : el('span', {}, pick(LOST))), T.wild ? null : Easy.cardRow(w, '함께 살면 '), el('p', { class: 'row muted', style: buy ? null : 'flex-wrap:nowrap' }, pond ? WildPond.token(34) : pict('tank'), pond ? '나루터 옆 야생 물터에서 살 수 있어요' : full && !T.wild ? ['빈 어항이 없어요', buy ? el('span', { class: 'row', style: 'gap:4px;margin-left:auto;flex-wrap:nowrap', 'aria-label': `가진 코인 ${s.coin}` }, '가진 코인', pict('coin'), el('b', {}, s.coin)) : null] : !T.wild && !Core.freeTanks().length ? Core.bigFit(w) ? w.sex === 'f' ? '암컷 어항에 자리가 있어요' : '큰 어항이 비어 있어요' : '빈 어항이 없어요. 데려가면 자기 전에 어항을 정해요' : '한 번에 한 마리만'), full || T.wild ? null : Easy.more(Land.of(T.land).gene)], [btn(wild ? '놓아주기' : '인사만 하기', () => { p.close(); s.wildSeen = (s.wildSeen || 0) + 1; next(); Walk.after(0); }, 'sub'), T.wild ? null : !full ? btn('데려가기', take) : can ? btn(`${buy.rack ? '축양장과 어항' : '어항'} 사고 데려가기 · ${buy.cost.toLocaleString()}코인`, () => { if (Core.buyNext()) { Sound.coin(); take(); } }) : btn('자리 만들기', () => Tanks.makeRoom(w, take, T.f))]);
  }
  const tight = w => T.pond && !pool(w) && !Core.freeTanks().length && !Core.bigFit(w) && Core.cups().length >= Core.CUPS;   // 물터로 갈 아이를 어항이 있어야 하는 아이로 바꿀 때
  // 가방에 이미 한 마리가 있을 때. 둘을 나란히 놓고 한 마리를 고른다
  function trade(w) {
    const s = S(), old = T.wild, lv = Genes.tier(w); Sound.reveal(lv); const face = (f, t) => el('div', {}, el('b', {}, t), el('div', { class: 'tank' }, View.picture(f, 150, 112, { flare: .9 })), el('div', { class: 'row', style: 'gap:6px' }, tier(f)), el('span', {}, Core.breedName(f)), Easy.wildNeed() && Core.helps(f, 'mate') || Core.lampNow() > 1 && Core.helps(f) ? el('span', { class: 'row muted' }, pict('lantern'), '등불에 보탬') : null, Easy.cardRow(f));
    const end = to => { p.close(); s.wildSeen = (s.wildSeen || 0) + 1; if (to) { w.name = Core.freshName(); T.pond = pool(w); T.wild = w; toast(`${josa(nameOfFish(old), '은', '는')} ${Core.isWild(old) ? '물가로 돌아갔어요' : '뱃사공이 새 집을 찾아 주기로 했어요'}`); } next(); Walk.after(to); };
    const p = box('누구를 데려갈까요', el('div', { class: 'swapwild pop' }, face(old, '지금 아이'), icon('swap'), face(w, '새로 만난 아이')), [btn('그대로', () => end(0), 'sub'), btn('바꾸기', () => tight(w) ? Tanks.makeRoom(w, () => end(1), T.f) : end(1))]);
  }
  // 집으로: 가방을 풀어 본다
  function home() {
    const s = S(), t = T; T = null; s.today.trip = 1; $('#toasts').replaceChildren();   // 길에서 뜬 귀띔이 집 창의 제목을 가리지 않게
    if (t.sure === 2) Yard.met(t.land); Walk.leave(); if (t.f) Able.went(t.f); const land = Land.of(t.land), ace = t.f && t.n && Able.get(t.f, land.like) >= 4 ? land.item[Math.random() * land.item.length | 0] : null, plus = t.fast ? 1 : 2; if (ace) t.got[ace] = (t.got[ace] || 0) + plus; if (t.sawOn) delete s.saw; for (const [k, n] of Object.entries(t.got)) Core.give(k, n); s.coin += 30 + (t.coin || 0); s.vital += 2; if (t.girl) s.noMate = 0; else if (t.water) s.noMate++; let r = null; if (t.wild && t.pond && !Core.pondNo(t.wild)) r = Core.toPond(t.wild); else if (t.wild) { t.pond = false; r = Core.keep(t.wild); if (typeof r === 'string') r = Core.keep(t.wild, 1); } World.leave(); World.room(); Sound.big(); Diary.find(.25, '모험 가방 속에서');
    const bits = Album.piece('trip'), word = Land.back(t.land, t.fast), food = Feed.fromTrip(), p = sheet('집에 돌아왔어요', [
      t.wild ? el('div', { class: 'note found' }, el('div', { class: 'tank' }, View.picture(t.wild, 132, 98)), el('div', {}, el('b', {}, nameOfFish(t.wild)), nameOfFish(t.wild) === Core.breedName(t.wild) ? null : el('span', { class: 'muted' }, Core.breedName(t.wild)), tier(t.wild), t.pond ? el('span', { class: 'row muted', style: 'flex-wrap:nowrap;gap:5px;font-size:14px' }, WildPond.token(26), '야생 물터에서 살아요') : null, Core.cups().some(c => c.fish === t.wild.id) ? el('span', { class: 'row muted', style: 'flex-wrap:nowrap;gap:5px;font-size:14px' }, pict('tank'), '자기 전에 어항을 정해 주세요') : null)) : null,
      t.kin ? el('div', { class: 'note found' }, el('div', { class: 'tank' }, View.picture(t.kin, 132, 98)), el('div', {}, el('b', {}, nameOfFish(t.kin)), tier(t.kin))) : null,
      ace ? el('div', { class: 'note row', style: 'flex-wrap:nowrap' }, (c => { c.style.cssText = 'width:60px;height:45px;flex:none'; return c; })(View.picture(t.f, 60, 45)), el('b', { class: 'grow' }, `${nameOfFish(t.f)} 덕분에 더 찾았어요`), World.pic(ace, 40, 'item'), '+' + plus) : null,
      t.glimpse ? el('div', { class: 'note row glimpse', style: 'flex-wrap:nowrap' }, t.glimpse === 'clue' ? pict('net') : shade(View.snap(t.glimpse, 150, 112)), el('b', { class: 'grow' }, `${land.name}에서 베타 그림자를 봤어요`, el('small', {}, t.glimpse === 'clue' ? '직접 걸으면 만나요' : '사흘 안에 직접 걸으면 만나요'))) : null,
      word.map(x => /지도/.test(x) ? el('div', { class: 'note maprow' }, Easy.pips(s.map, 4, 'map'), el('small', { class: 'muted' }, '낡은 지도 조각'), Easy.vh(x)) : el('div', { class: 'note row', style: 'flex-wrap:nowrap' }, pict('boat'), el('b', { class: 'grow' }, x))),
      el('div', { class: 'tiles' }, [['coin', null, '+' + Math.max(30 + (t.coin || 0), s.coin - t.c0)], bits && [Album.bit(54), '사진 조각', '+' + bits], ...Object.entries(t.got).map(([k, n]) => [World.pic(k, 54, 'item'), itemName(k), '+' + n]), food && [FeedUI.pic(food.id, 54), food.name, food.first ? '새 먹이' : '+' + food.got], t.jar && ['jar', s.jar ? '알 · 선반에' : '알 · 치어장에'], ...(Core.LIFE ? t.life : []).map(c => [BookArt.critter(c, false, 72, 60), c.name, '새'])].filter(Boolean).map((x, i) => Easy.loot(x[0], x[1], x[2], i)))], { tap: 1, foot: t.pond && Core.freeTanks().length ? [btn('집에서 키우기', () => { Core.fromPond([t.wild]); p.close(); }, 'sub'), btn('좋아요', () => p.close())] : [btn('좋아요', () => p.close(), 'wide')], onclose: async () => { if (t.kin && S().fish.includes(t.kin)) await new Promise(ok => Arrive.play(t.kin, ok)); if (r && r.stamps) { if (S().fish.includes(t.wild)) await new Promise(ok => Arrive.play(t.wild, ok)); Book.got(r); Truth.after('bag'); } await Home.spend(t.cost || 1); } }); BookArt.watch(p.box);
  }
  return { start, meet, life, dive, event, caught, home, onward, redraw: () => { if (T && T.fast) return Walk.again(); if (T && !stage.on.eat && !Scenic.refresh()) path(); }, get T() { return T; }, itemName, shade, FIND };
})();

// 물속 구간: 먹이를 쫓고, 숨은 것을 찾고, 다른 베타를 만난다. 모험과 수로가 함께 쓴다
const Swim = (() => {
  const S = () => Core.S, pick = a => a[Math.random() * a.length | 0];
  function open(f, kx, ky, paint, zoom = .44, roof = 0) {
    Sea.end(); World.leave(); World.stageFull(); $('#stage').style.visibility = ''; window.place = 'swim'; stage.items = []; stage.shade = ''; stage.zoom = zoom; stage.rest = null; stage.hideMe = 0; stage.wander = false; stage.home = null; stage.hungry = 0; stage.foods = []; stage.other = null; stage.goal = null; stage.flaring = 0; stage.air = 0; stage.floor = 0; stage.on = {}; stage.put(f); stage.stageOf = 3; stage.world(kx, ky, paint, roof); Sound.ambient('water');
  }
  function start(T, done) {
    const f = T.f, s = S(), sk = Core.skills(); open(f, 3.2, 1.55, Land.water(T.land), .44, 130); stage.boost = .95 + .08 * Able.get(f, 'speed'); Sound.land(T.land, 1); stage.me.x = stage.W * .3; stage.me.y = stage.H * .4; stage.cam = [stage.me.x - stage.w / 2, stage.H * .15]; const W = stage.W, H = stage.H, k = (stage.u || stage.w) / 390, surf = H * .1; stage.air = sk.jump; stage.floor = sk.dive ? H * .9 : H * .74;
    let met = 0, meal = 0, ended = false, deepSaid = false, sayFor = 0, wet = true, found = 0, pops = []; const max = 1 + (Math.random() * 3 | 0), FULL = 7, ALL = 8;
    // 반짝임 여덟: 지나가면 줍는다. 깊은 곳은 잠수할 수 있을 때만 쓴다
    const hides = Array.from({ length: ALL }, (_, i) => ({ x: W * (.07 + .12 * i + Math.random() * .05), y: i % 2 ? sk.dive ? H * (.8 + Math.random() * .08) : H * (.6 + Math.random() * .11) : H * (.2 + Math.random() * .3), deep: sk.dive && i % 2 }));
    const put = (kind, x, y) => stage.drop(kind, Math.max(30, Math.min(W - 30, x)), y), add = () => {                                            // 먹이는 떼로 온다
      const kind = pick(sk.jump ? ['flea', 'larva', 'shrimp', 'fly'] : ['flea', 'larva', 'shrimp']), x = 60 + Math.random() * (W - 120), y = H * (.18 + Math.random() * .4), dir = x < W / 2 ? 1 : -1; if (kind === 'fly' || kind === 'shrimp') return put(kind, x, kind === 'fly' ? H * .045 : stage.floor - 10);
      for (let i = 0; i < 5; i++) put(kind, x + dir * i * 30 * k, y + Math.sin(i * .9) * 26 * k); }; while (stage.foods.length < 24) add();
    let turfAt = Turf.due(T) ? 5 : 0;   // 그곳에 사는 수컷이 길을 막는다 (turf.js)
    let bigAt = !T.big && T.n && Math.random() < .55 ? 7 + Math.random() * 5 : 0;
    const stop = () => { if (ended) return; ended = true; stage.on = {}; Sea.end(); stage.fly = 0; stage.brisk = 0; stage.boost = 1; Lurk.end(); stage.other = null; stage.floor = 0; stage.air = 0; done(); };
    const num = el('b', { style: 'white-space:nowrap' }, `0/${ALL}`), bar = Easy.gauge('feed', '먹이를 다 채우면 다른 베타가 다가와요', 'breed'), msg = el('div', { class: 'swimsay' }), say = t => { if (msg.textContent !== t) msg.textContent = t; }, act = el('div', { class: 'tray', style: 'bottom:calc(30px + env(safe-area-inset-bottom))' });
    $('#ui').replaceChildren(el('div', { class: 'top' }, el('div', { class: 'chip', role: 'img', 'aria-label': '찾은 반짝임' }, pict('star'), num), el('div', { class: 'chip' }, bar.box), el('button', { class: 'chip', style: 'margin-left:auto', onclick: stop }, '물 밖으로')), msg, act); { const bar = $('#ui .top'), low = Math.max(...[...bar.children].map(e => e.getBoundingClientRect().bottom)) - stage.box.getBoundingClientRect().top; stage.head = Math.max(0, Math.min(130, low + 26 * k - H * (sk.jump ? .045 : .1))); bar.style.pointerEvents = 'none'; bar.lastChild.style.pointerEvents = 'auto'; }   /* 맨 위 먹이가 표시 아래로 내려온다. 표시 위를 끌어도 베타가 따라온다 */ if (!S().tips.dive) { S().tips.dive = 1; Play.hand('drag', '끌어서 반짝임을 찾아요'); } else if (S().tips.dive < 3) { S().tips.dive++; say('먹이를 먹으면 다른 베타가 와요'); sayFor = 5; } stage.brisk = 1;
    const pop = (x, y, s, id) => pops.push({ x, y, s, t: 1.3, im: id ? World.pic(id, 44, 'item') : null });
    function take(h) {
      h.done = 1; found++; num.textContent = `${found}/${ALL}`; stage.splash(h.x, h.y, 14, 'rgba(255,223,122,.95)'); Sound.pop(); Sound.buzz(12); const c = Math.random() < .4 ? Trip.meet(h.deep ? 'floor' : 'mid') || Trip.meet('top') : null;
      if (c) { Sound.good(); pop(h.x, h.y, c.name); } else { const it = h.deep ? pick(['marble', 'relic', 'shell', 'stone']) : pick(['weed', 'shell', 'almond', pick(Trip.FIND[f.temper])]); T.got[it] = (T.got[it] || 0) + 1; pop(h.x, h.y, '+1', it); }
      if (found === ALL) { S().coin += 20; Core.love(f, 1); Core.save(); Sound.big(); toast('모두 찾았어요! 20코인을 받았어요'); }
    }
    const low = ['falls', 'nipa', 'lotus', 'ruins'].includes(T.land), back = g => Wander.back(g, T, hides, found, H, W, k);   // 물살은 먹이 뒤에 그린다
    stage.on = { hides, under: g => { if (low) back(g); }, eat: () => { if (met < max && !stage.other && !Lurk.on) { meal++; bar.set(meal / FULL); if (meal >= FULL) { meal = 0; met++; encounter(T, met); } } },
      tick: dt => {
        if (ended) return; if (turfAt && !stage.other && !Lurk.on && (turfAt -= dt) <= 0) { turfAt = 0; say(''); return Turf.meet(T, low ? null : back); } if (bigAt && !stage.other && (bigAt -= dt) <= 0) { bigAt = 0; T.big = 1; Lurk.start(T, say); } Lurk.tick(dt); if (stage.foods.length < 22) add(); const m = stage.me, o = stage.mouth(); if (stage.goal) Play.pull(dt, 42 * k, 220 * k); if (!stage.other && !Lurk.on) Wander.push(T, dt, H, W, k);
        for (const h of hides) if (!h.done && Math.min(Math.hypot(h.x - o[0], h.y - o[1]), Math.hypot(h.x - m.x, h.y - m.y)) < 36 * k) take(h);
        if (!stage.other && !Lurk.on) { if (sayFor > 0) sayFor -= dt; else say(''); if (met < max) bar.set(meal / FULL); else bar.box.parentNode.style.visibility = 'hidden'; }
        if (sk.jump) { stage.fly = m.y < surf ? 1 : 0; if (m.y < surf) { m.vy += 900 * k * dt; if (wet) { wet = false; stage.splash(m.x, surf, 14); Sound.splash(); } } else if (!wet) { wet = true; stage.splash(m.x, surf, 18); Sound.plop(); } else if (m.y < surf + 34 * k && m.vy < -60 * k && stage.goal && stage.toWorld(stage.goal)[1] < surf) m.vy = Math.min(m.vy, -330 * k); }
        if (!sk.dive && !deepSaid && m.y > stage.floor - 4) { deepSaid = true; toast('깊은 곳은 여름 등불을 켜면 갈 수 있어요'); } other(dt, T, act, say);
      },
      draw: (g, dt) => {
        if (!low) back(g); for (const h of hides) if (!h.done) twinkle(g, h.x, h.y, stage.t + h.x, k * 1.35); Lurk.draw(g); if (!sk.dive) { const d = g.createLinearGradient(0, H * .74, 0, H); d.addColorStop(0, 'rgba(10,30,40,0)'); d.addColorStop(1, 'rgba(10,30,40,.75)'); g.fillStyle = d; g.fillRect(0, H * .74, W, H * .26); } heart(g, k);
        // 화면 밖의 가장 가까운 반짝임을 가장자리에서 가리킨다
        const c = stage.cam, m = stage.me, L = hides.filter(h => !h.done).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]; if (L && !Lurk.on && !stage.other && (L.x < c[0] || L.x > c[0] + stage.w || L.y < c[1] || L.y > c[1] + stage.h)) { const x = Math.max(c[0] + 24, Math.min(c[0] + stage.w - 24, L.x)), y = Math.max(c[1] + 84, Math.min(c[1] + stage.h - 40, L.y)), s = 1 + .12 * Math.sin(stage.t * 6); g.save(); g.translate(x, y); g.rotate(Math.atan2(L.y - y, L.x - x)); g.scale(k * s, k * s); g.lineJoin = 'round'; g.lineWidth = 3; g.fillStyle = '#ffdf7a'; g.strokeStyle = '#8a6420'; g.beginPath(); g.moveTo(15, 0); g.lineTo(-8, -12); g.lineTo(-3, 0); g.lineTo(-8, 12); g.closePath(); g.stroke(); g.fill(); g.restore(); }
        g.save(); g.textAlign = 'center'; g.font = `700 ${19 * k}px sans-serif`; for (const p0 of pops) { p0.t -= dt; p0.y -= dt * 44 * k; const hw = g.measureText(p0.s).width / 2 + 8, L0 = stage.cam[0] + hw + (p0.im ? 26 * k : 0), q = { ...p0, x: Math.max(L0, Math.min(stage.cam[0] + stage.w - hw - (p0.im ? 16 * k : 0), p0.x)), y: Math.max(stage.cam[1] + 100, p0.y) }; g.globalAlpha = Math.max(0, Math.min(1, q.t * 2)); if (q.im) g.drawImage(q.im, q.x - 40 * k, q.y - 26 * k, 40 * k, 40 * k); g.lineWidth = 4; g.strokeStyle = 'rgba(28,58,68,.85)'; g.fillStyle = '#fff'; g.strokeText(q.s, q.x + (q.im ? 16 * k : 0), q.y); g.fillText(q.s, q.x + (q.im ? 16 * k : 0), q.y); } g.restore(); pops = pops.filter(q => q.t > 0);
      } };
  }
  function twinkle(g, x, y, t, k) { const a = .74 + .26 * Math.sin(t * 2.4), r = (7 + 3 * Math.sin(t * 3)) * k; g.save(); g.translate(x, y); g.globalAlpha = a; g.fillStyle = '#fff3b8'; g.strokeStyle = '#a8791c'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .3 : r, b = i * Math.PI / 4; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
  // 다른 베타가 그림자로 나타났다가 모습을 드러낸다
  function encounter(T, n) {
    const f = T.f, s = S(), opp = f.sex === 'm' ? 'f' : 'm', must = s.noMate >= 2 && !T.girl, sex = must || Math.random() < .55 ? opp : f.sex, fancy = Math.random() < .22; let o = Land.wild(T.land, sex, fancy); for (let i = 0; i < 8 && sex === opp && Genes.apart(f, o); i++) o = Land.wild(T.land, sex, !Genes.farOf(f), Genes.farOf(f) ? 3 : 0); if (sex === opp) T.girl = 1; const m = stage.me, side = m.x < stage.W / 2 ? 1 : -1;
    stage.other = { f: o, x: m.x + side * stage.w * .62, y: m.y, vx: 0, vy: 0, face: -side, near: 1, flare: 0, full: .3, ph: 3, shadow: true, a: .7, t: 0, love: 0, mode: 'come', opp: sex === opp }; Sound.good();
  }
  function other(dt, T, act, say) {
    const o = stage.other; if (!o) { if (act.childElementCount) act.replaceChildren(); return; } const m = stage.me, k = (stage.u || stage.w) / 390, d = Math.hypot(o.x - m.x, o.y - m.y); o.t += dt; let gx = o.x, gy = o.y, v = 260 * k;
    if (o.mode === 'come') { gx = m.x + Math.sign(o.x - m.x || 1) * 130 * k; gy = m.y; if (d < 190 * k || o.t > 1.8) { o.mode = 'near'; o.shadow = false; o.a = 1; o.t = 0; say(`${Core.isWild(o.f) ? '야생' : '집 잃은'} ${o.f.sex === 'm' ? '수컷이' : '암컷이'} 왔어요. ${!o.opp ? `${o.f.sex === 'm' ? '수컷' : '암컷'}끼리는 인사만 해요` : T.jar ? '알은 벌써 담았어요' : '곁에서 함께 헤엄쳐요'}`); } }
    else if (o.mode === 'near') { const a = o.t * .8; gx = m.x + Math.cos(a) * 125 * k; gy = m.y + Math.sin(a) * 70 * k; v = Math.max(190 * k, Math.hypot(m.vx, m.vy) * 1.15); o.flare = m.flare = .5; if (o.opp && !T.jar) { if (d < 175 * k) o.love = Math.min(1, o.love + dt * (.2 + Math.min(.26, Math.hypot(m.vx, m.vy) / 800))); if (o.love >= 1) return ask1(o, T); if (o.t > 20) o.mode = 'go'; } else if (o.t > 2.6) o.mode = 'go'; }
    else if (o.mode === 'go') { gx = o.x + (o.x > m.x ? 400 : -400); gy = o.y - 40; v = 340 * k; o.a = Math.max(0, o.a - dt * 1.1); if (o.a <= 0) { stage.other = null; m.flare = 0; return; } }
    const dx = gx - o.x, dy = gy - o.y, L = Math.hypot(dx, dy) || 1, q = Math.min(1, L / 60), e = Math.min(1, dt * (o.mode === 'near' ? 5 : 2.5)); o.vx += (dx / L * v * q - o.vx) * e; o.vy += (dy / L * v * q - o.vy) * e; o.x += o.vx * dt; o.y = Math.max(stage.H * .12, Math.min(stage.floor, o.y + o.vy * dt)); if (Math.abs(o.vx) > 14 * k) o.face = Math.sign(o.vx);
    if (o.mode === 'near' && !act.childElementCount) act.replaceChildren(el('button', { onclick: () => { o.mode = 'go'; act.replaceChildren(); } }, '잘 가!')); if (o.mode === 'go') act.replaceChildren();
  }
  function heart(g, k) { const o = stage.other; if (!o || o.mode !== 'near' || !o.love) return; const x = (o.x + stage.me.x) / 2, y = Math.min(o.y, stage.me.y) - 84 * k; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = 'rgba(255,250,240,.9)'; g.fillRect(-42, -5, 84, 10); g.fillStyle = '#d0574a'; g.fillRect(-40, -3, 80 * o.love, 6); g.restore(); }
  function ask1(o, T) {
    o.mode = 'wait'; stage.paused = true; Sound.big(); const s = S(), full = !Core.eggRoom(), name = nameOfFish(T.f), no = full ? ['jar', '치어장과 선반이 모두 찼어요. 치어를 다 키우면 자리가 나요.'] : Health.sick(T.f) ? ['health', `${josa(name, '이', '가')} 나을 때까지 기다려요.`] : Genes.apart(T.f, o.f) ? ['breed', Genes.apart(T.f, o.f) + '.'] : !Core.ready(T.f) ? ['moon', `${josa(name, '은', '는')} 오늘 이미 짝을 맺었어요. 내일이면 다시 돼요.`] : null; let yes = false; const p = sheet('호흡이 잘 맞아요', [el('div', { class: 'two' }, fishCard(T.f), fishCard(o.f, { sub: Core.breedName(o.f) })), no ? el('div', { class: 'note row', style: 'flex-wrap:nowrap' }, pict(no[0]), el('b', { class: 'grow' }, no[1])) : el('p', {}, '짝이 되면 알이 가득한 거품집을 병에 담아 집으로 가져와요. 숨은 유전자는 새끼를 보고 추리해요.')], { foot: [btn('친구로 지내기', () => p.close(), 'sub'), (b => { b.disabled = !!no; return b; })(btn('짝이 되기', () => { yes = Core.jarMate(T.f, o.f); p.close(); }))], onclose: () => { stage.paused = false; o.mode = 'go'; if (yes) { T.jar = 1; Sound.good(); toast('알이 든 병을 가방에 담았어요'); for (let i = 0; i < 14; i++) stage.splash(stage.me.x, stage.me.y, 2, 'rgba(230,120,120,.8)'); } } });
  }
  return { start, open, encounter, other, twinkle, heart };
})();

// 큰 물고기 피하기: 가물치 그림자가 지나가는 동안 물풀에 숨어 가만히 있는다. 들켜도 놀라 달아날 뿐 잃는 것은 없다
const Lurk = (() => {
  let B = null; 
  function start(T, say) {
    const m = stage.me, k = (stage.u || stage.w) / 390, W = stage.W, side = m.x < W / 2 ? 1 : -1, y = Math.max(stage.H * .3, Math.min((stage.floor || stage.H * .8) - 70 * k, m.y)); const at = x => Math.max(50 * k, Math.min(W - 50 * k, x));
    B = { T, say, k, side, t: 0, ph: 'warn', x: 0, y, a: 0, seen: 0, hid: 0, grass: [[.36 * side, 20], [-.34 * side, 60], [.05, 95]].map(([d, dy], i) => ({ x: at(m.x + d * stage.w), y: Math.min((stage.floor || stage.H * .8) - 20 * k, y + (dy - 40) * k), s: 3 + i })) }; Sound.no(); say('물풀에 숨어요!');
  }
  const cover = () => { const m = stage.me; return B.grass.find(c => Math.abs(m.x - c.x) < 46 * B.k && m.y > c.y - 70 * B.k); };
  function tick(dt) {
    if (!B) return; const m = stage.me, k = B.k, slow = Math.hypot(m.vx, m.vy) < 70 * k; B.t += dt; B.a = Math.min(1, B.a + dt * 2); B.safe = cover() && slow; if (B.ph !== 'go' && B.t < (B.safe ? 1.3 : 2.4)) { B.say(B.safe ? '그대로 가만히' : '물풀에 숨어요!'); return; }
    if (B.ph === 'warn') { B.ph = 'pass'; B.x = m.x + B.side * stage.w * .95; B.y = m.y + (m.y > stage.H * .55 ? -98 : 98) * k; }
    if (B.ph === 'pass') { const near = Math.abs(B.x - m.x); B.x -= B.side * (B.seen ? 460 : near < 170 * k ? 240 : 430) * k * dt; const ty = m.y + (m.y > stage.H * .55 ? -98 : 98) * k; B.y += (ty - B.y) * dt * 1.6; B.say(B.safe ? '쉿' : '물풀에 숨어요!');
      const head = B.x - B.side * 120 * k; if (!B.seen && !B.safe && Math.abs(head - m.x) < 100 * k) { B.seen = 1; m.vx = -B.side * 620 * k; m.vy = -160 * k; m.face = -B.side; stage.goal = null; stage.splash(m.x, m.y, 18); Sound.splash(); Sound.buzz(40); toast('깜짝이야! 재빨리 달아났어요', 2200); }
      if ((m.x - B.x) * B.side > stage.w * .8) { B.ph = 'go'; if (!B.seen) { const it = ['marble', 'shell', 'relic', 'weed'][Math.random() * 4 | 0]; B.T.got[it] = (B.T.got[it] || 0) + 1; Core.love(B.T.f, 1); Sound.good(); toast(`잘 숨었어요! ${Trip.itemName(it)} +1`, 2400); } B.say(''); B.t = 0; } }
    else if (B.t > .7) B = null;
  }
  // 가물치: 길고 둥근 몸, 길게 이어진 등지느러미, 옆구리 얼룩
  function fish(g) {
    const k = B.k, L = 330 * k, w = t => Math.sin(stage.t * 4 - t * 5) * 13 * k * t, X = t => t * L, half = t => (t < .16 ? 15 + 22 * Math.sqrt(t / .16) : 37 - 25 * ((t - .16) / .84) ** 1.3) * k, line = (f, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X(t), w(t) + f(t)]; }), path = pts => pts.forEach(p => g.lineTo(...p));
    g.save(); g.translate(B.x - B.side * L * .4, B.y); if (B.side < 0) g.scale(-1, 1); { g.save(); g.translate(L * .62, 0); g.scale(-1, 1); const art = Pics.wave(g, 'snakehead', L * 1.24, stage.t * 4, .05, 24); g.restore(); if (art) return g.restore(); } g.lineJoin = 'round'; g.lineWidth = 1.6; g.strokeStyle = 'rgba(28,40,36,.6)';
    g.fillStyle = 'rgba(58,72,58,.92)'; g.beginPath(); path(line(t => -half(t) - 17 * k * Math.sin((t - .26) / .68 * Math.PI) ** .5 || -half(t), .27, .93)); path(line(t => -half(t) + 4, .27, .93).reverse()); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); path(line(t => half(t) + 13 * k * Math.sin((t - .46) / .46 * Math.PI) ** .5 || half(t), .47, .92)); path(line(t => half(t) - 4, .47, .92).reverse()); g.closePath(); g.fill(); g.stroke();
    const e = w(1); g.beginPath(); g.moveTo(X(.97), w(.97) - 11 * k); g.quadraticCurveTo(X(1.2), e - 40 * k, X(1.24), e); g.quadraticCurveTo(X(1.2), e + 40 * k, X(.97), w(.97) + 11 * k); g.closePath(); g.fill(); g.stroke();
    const body = () => { g.beginPath(); path(line(t => -half(t), 0, 1, 26)); path(line(t => half(t), 0, 1, 26).reverse()); g.closePath(); }; body(); { const q = g.createLinearGradient(0, -38 * k, 0, 38 * k); q.addColorStop(0, '#3f4a38'); q.addColorStop(.55, '#6d7355'); q.addColorStop(1, '#b7b08a'); g.fillStyle = q; } g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(38,46,34,.62)'; for (let i = 0; i < 8; i++) { const t = .27 + i * .088, y = w(t) + (i % 2 ? 9 : -7) * k; g.beginPath(); g.ellipse(X(t), y, 11 * k, (15 - i) * k, .2, 0, 7); g.fill(); } g.restore(); body(); g.stroke();
    g.beginPath(); g.moveTo(1 * k, w(0) + 3 * k); g.quadraticCurveTo(16 * k, 5 * k, 33 * k, 15 * k); g.stroke(); g.beginPath(); g.arc(X(.2), w(.2) + 4 * k, 26 * k, -1, 1); g.stroke(); g.beginPath(); g.arc(30 * k, -9 * k, 5.5 * k, 0, 7); g.fillStyle = '#e8d48a'; g.fill(); g.stroke(); g.beginPath(); g.arc(29 * k, -9 * k, 2.6 * k, 0, 7); g.fillStyle = '#14201e'; g.fill();
    g.fillStyle = 'rgba(84,92,68,.95)'; g.beginPath(); g.ellipse(X(.27), w(.27) + 16 * k, 23 * k, 10 * k, .5 + Math.sin(stage.t * 3) * .2, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  function grass(g, c, a) {
    const k = B.k; g.save(); g.globalAlpha = a; const foot = stage.H + 10; g.translate(c.x, foot); { const h = foot - c.y + 88 * k; g.save(); g.transform(1, 0, Math.sin(stage.t * 1.3 + c.s) * .05, 1, 0, 0); const art = Pics.fit(g, 'kelp', 0, -h / 2, 138 * k, h); g.restore(); if (art) return g.restore(); } for (let i = 0; i < 9; i++) { const x = (i - 4) * 10.5 * k, h = foot - c.y + (62 + 30 * Math.sin(i * 2.1 + c.s)) * k, s = Math.sin(stage.t * 1.3 + i * .7 + c.s) * 10 * k + (i - 4) * 3 * k; g.fillStyle = ['rgba(84,142,96,.86)', 'rgba(116,168,104,.86)', 'rgba(62,118,88,.86)'][i % 3]; g.strokeStyle = 'rgba(40,78,58,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 5 * k, 0); g.bezierCurveTo(x - 7 * k - s, -h * .35, x - 7 * k + s * .8, -h * .75, x + s, -h); g.bezierCurveTo(x + 7 * k + s * .8, -h * .75, x + 7 * k - s, -h * .35, x + 5 * k, 0); g.closePath(); g.fill(); g.stroke(); } g.restore();
  }
  function draw(g) { if (!B) return; const a = B.ph === 'go' ? Math.max(0, 1 - B.t) : B.a; if (B.ph === 'pass') fish(g); for (const c of B.grass) { if (B.ph === 'warn' && !B.safe) { g.save(); g.globalAlpha = .3 + .2 * Math.sin(stage.t * 5); g.translate(c.x, c.y + 8 * B.k); g.scale(1, 1.45); const q = g.createRadialGradient(0, 0, 0, 0, 0, 74 * B.k); q.addColorStop(0, '#fff0b0'); q.addColorStop(.5, 'rgba(255,240,176,.75)'); q.addColorStop(1, 'rgba(255,240,176,0)'); g.fillStyle = q; g.fillRect(-80 * B.k, -80 * B.k, 160 * B.k, 160 * B.k); g.restore(); } grass(g, c, a * (B.safe ? .8 : .95)); } }
  return { start, tick, draw, end: () => { B = null; }, get on() { return !!B; }, get B() { return B; } };
})();
