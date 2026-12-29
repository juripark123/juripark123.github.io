// 날마다 달라지는 것. 오늘의 물가, 마을에 떨어진 것, 오늘 할 수 있는 일 그림 줄
const Daily = (() => {
  const S = () => Core.S, roll = (n, salt) => { let t = Math.imul((S().day + 1) * 7919 ^ salt * 104729 ^ ((S().seed ||= 1 + Math.random() * 1e9 | 0)), 0x5bd1e995); t ^= t >>> 13; t = Math.imul(t, 0x5bd1e995); return ((t ^ t >>> 15) >>> 0) % n; };
  // 오늘 물가에 많은 것. 첫날은 베타를 꼭 만난다. 어제와 같은 것이 이어지지 않게 다섯 가지를 섞어 돌린다
  const KIND = [{ id: 'betta', text: '베타가 많이 보여요' }, { id: 'coin', text: '동전이 반짝여요' }, { id: 'dig', text: '묻힌 것이 많아요' }, { id: 'item', text: '재료가 가득해요' }, { id: 'life', text: '풀숲이 자꾸 흔들려요' }];
  function order(w) { const L = [0, 1, 2, 3, 4]; let x = w * 31 + ((S().seed ||= 1 + Math.random() * 1e9 | 0) % 97) + 1; for (let i = 4; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } if (!w) { L.splice(L.indexOf(0), 1); L.unshift(0); } else if (order(w - 1)[4] === L[0]) L.push(L.shift()); return L; }
  function kind() { const d = S().day - 1; return KIND[order(Math.floor(d / 5))[d % 5]]; }
  const item = () => ITEMS[roll(6, 5)].id;                          // 오늘 많이 나는 재료
  // 지금 부탁받은 재료 가운데 아직 모자란 것. 모험길에서 조금 더 자주 눈에 띈다
  const wanted = () => S().quests.map(id => QUESTS.find(q => q.id === id)).filter(Boolean).flatMap(q => Core.itemsOf(q).filter(([k, n]) => (S().mats[k] || 0) < n).map(x => x[0]));
  // 이 계절에만 나는 재료
  const inSeason = () => ITEMS.find(i => i.season === Core.season()).id;
  // 마을에 떨어진 것 셋. [재료 또는 coin, 문, 문에서 벗어난 정도]
  function drops() { const D = ['home', 'adopt', 'goods', 'plaza', 'lab', 'gate']; return (Vital.level() >= 2 ? [0, 1, 2, 3] : [0, 1, 2]).map(i => ({ i, id: i === 1 ? 'coin' : ITEMS[roll(6, 11 + i * 3)].id, k: D[(roll(6, 2) + i * 2 + (i > 2 ? 1 : 0)) % 6], o: (roll(7, 20 + i) - 3) / 9 })).filter(d => !((S().today.drop || 0) >> d.i & 1)).concat(Album.canFind() && !S().today.albumtown ? [{ i: 9, id: 'photo', k: D[roll(6, 41)], o: (roll(7, 42) - 3) / 9 }] : []); }
  function take(d) { const s = S(); if (d.id === 'photo') { const n = Album.piece('town'); Sound.good(); toast(`사진 조각 ${s.album.got}/${Album.SIZE}`, 2600); return '+' + n; } s.today.drop = (s.today.drop || 0) | 1 << d.i; if (d.id === 'coin') { const n = 6 + roll(8, 9); s.coin += n; Sound.coin(); Core.save(); return `+${n}`; } Core.give(d.id, 1); Sound.pop(); Core.save(); return '+1'; }
  const coin = (g, n) => { g.beginPath(); g.arc(n / 2, n / 2, n * .36, 0, 7); g.fillStyle = '#f2c14e'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#7a5a2c'; g.stroke(); g.beginPath(); g.arc(n / 2, n / 2, n * .2, 0, 7); g.strokeStyle = '#b9822b'; g.stroke(); };
  function icon(id, n = 34) { if (id === 'photo') return Album.bit(n); if (ITEMS.some(i => i.id === id)) return World.pic(id, n, 'item'); const c = el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g = c.getContext('2d'), art = { coin: 'coin', dig: 'dig', life: 'bush' }[id]; if (art && !Pics.load(View.style).bad) return Scenes.late(c, g => { g.translate(n, n); Pics.draw(g, art, n * 1.8); }); /* 'dig', n */ g.scale(2, 2);
    if (id === 'coin') coin(g, n);
    if (id === 'dig') { g.fillStyle = '#a5763f'; g.beginPath(); g.ellipse(n / 2, n * .7, n * .4, n * .3, 0, Math.PI, Math.PI * 2); g.ellipse(n / 2, n * .7, n * .4, n * .12, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#fff3cf'; g.lineWidth = 3; g.beginPath(); g.moveTo(n * .38, n * .48); g.lineTo(n * .62, n * .68); g.moveTo(n * .62, n * .48); g.lineTo(n * .38, n * .68); g.stroke(); }
    if (id === 'life') { for (let i = 0; i < 7; i++) { g.fillStyle = ['#5f9449', '#7db35a', '#4b7d41'][i % 3]; g.beginPath(); const x = n * (.2 + i * .1); g.moveTo(x - 3, n * .85); g.lineTo(x + (i - 3) * 1.6, n * (.22 + Math.abs(i - 3) * .07)); g.lineTo(x + 3, n * .85); g.fill(); } }
    if (id === 'betta') { const f = S().fish[0]; if (f) { g.globalAlpha = .85; g.drawImage(Trip.shade(View.snap(f, 90, 68)), 1, n * .13, n - 2, (n - 2) * .75); } }
    return c; }
  const face = id => { const p = World.portrait(id, '').firstChild; p.style.cssText = 'width:38px;height:42px;display:block'; return p; };
  // 오늘 눈에 띄는 일. 누르면 바로 간다
  function list(all) {                                             // all: 자리가 모자라 빠지던 것까지 모두
    const s = S(), L = [], add = (pic, name, fn, dot, why) => L.push({ pic, name, fn, dot, why }), once = (...a) => { add(...a); L.at(-1).once = 1; }, k = kind(), b = Birthday.today();
    if (!s.today.trip) add(pict('boat'), `모험 떠나기. ${k.text}`, () => Trip.start(), 1, icon(k.id === 'item' ? item() : k.id, 21));
    if (Core.giftDue()) once(face('granny'), '할머니가 새 식구를 맡기고 싶대요', () => { World.enter('adopt'); World.newcomer(); }, 1, 'tank');
    const out = Feed.low().find(id => s.coin >= Feed.cost(id)); if (out) add(FeedUI.pic(out, 38), `${josa(Feed.item(out).name, '이', '가')} 곧 떨어져요`, () => FeedUI.shop(out), 0, 'basket');
    if (Guest.due()) { const c = View.picture(s.guest.f, 40, 30); c.style.cssText = 'width:40px;height:30px'; once(c, '지친 손님 돌보기', Guest.open, 1, 'care'); }
    if (b && !Birthday.done()) once(face(b), `${World.person(b).name}의 생일`, () => World.talk(b), 1, 'gift');
    const cart = () => { const c = Town.thumb('cart'); c.style.cssText = 'width:42px;height:42px'; return c; }; if (s.day % 7 === 0) once(b === 'peddler' ? cart() : face('peddler'), '떠돌이 상인의 장식 수레', World.peddler, 0, 'plant');
    for (const x of [Market.todo(), Warm.todo()]) if (x) once(x.art ? x.art() : pict(x.pic), x.name, x.fn, 1, x.why);
    const goods = Stock.today(); if (goods) add(goods.pic(40), goods.name, goods.go, 0, 'basket');   // 가게 이름표에도 NEW가 붙으니, 바쁜 날에는 오늘만 있는 일에 자리를 내준다
    if (Contest.isDay(s.day) && !s.today.show) once(pict('show'), '오늘은 베타 쇼', () => Show.open(), 1);
    const breeder = BreederView.todo(); if (breeder) once(breeder.pic, breeder.name, breeder.fn, 1, 'show');
    const bow = Debut.todo(); if (bow) once(bow.pic, bow.name, bow.fn, 1, bow.why);
    const duo = Couple.todo(); if (duo) once(pict('breed'), duo.name, duo.fn, 0, window.icon('heart'));
    const pal = Invite.todo(); if (pal) once(pict(pal.pic), pal.name, pal.fn, 0, window.icon('camera'));
    if (Fair.due()) once(Fair.pic(40), '마을 축제', () => Fair.play(), 1);
    const tb = Town.canBuild(); const seen = s.canTown = s.canTown || {}; if (tb && s.day - (seen[tb.id] = seen[tb.id] || s.day) < 2) { const c = Town.thumb(tb.id); c.style.cssText = 'width:42px;height:42px'; add(c, `${josa(tb.name, '을', '를')} 세울 수 있어요`, Town.open, 1, 'plaza'); }   // 처음 세울 수 있게 된 이틀만 알린다
    const nt = s.day > 3 && !(s.giftDay && Core.giftDue()) && !Core.freeTanks().length && Core.nextTank(); if (nt && s.coin >= nt.cost) add(pict(nt.rack ? 'rack' : 'tank'), nt.rack ? '새 축양장을 들일 수 있어요' : '새 어항을 놓을 수 있어요', () => Tanks.open('buy'), 0, 'coin');   // 꽉 찼을 때만. 할머니가 어항을 들고 온 날에는 권하지 않는다
    const q = s.quests.map(x => QUESTS.find(y => y.id === x)).find(q => q && World.ready(q)); if (q) add(face(q.who), `${World.person(q.who).name}의 부탁을 들어줄 수 있어요`, () => World.askOne(q), 1, 'note'); const tale = s.day > 3 && !s.today.tale && Bond.told();   // 이웃 여럿의 사연이 한꺼번에 밀려도 줄에는 하루 하나
    if (tale) add(face(tale), `${World.person(tale).name}의 사연 듣기`, () => Bond.hear(tale), 1, 'talk');
    if (s.day > 3 && Core.springOpen() && Core.bestStand(s.fish).n > Core.GOALS[0].at()) L.splice(s.today.trip ? 0 : 1, 0, { pic: pict('lampoff'), name: '봄 등불 채우기', fn: World.toStand, dot: 1, why: 'star', once: 1 });
    const aim = Aim.todo(); if (aim) L.splice(s.today.trip ? 0 : 1, 0, { ...aim, dot: 1, why: 'star' });
    const lateLamp = Core.lampNow() > 0 && Easy.springStep(); if (lateLamp) add(pict('lampoff'), lateLamp.name, lateLamp.fn, 0, lateLamp.why);   // 지난 봄 등불은 뒤쪽에 조용히
    const wild = Easy.wildStep(); if (wild) L.splice(s.today.trip ? 0 : 1, 0, { pic: pict(wild.pic || 'lampoff'), name: wild.name, fn: wild.fn, dot: 1, why: wild.find ? icon('betta', 21) : wild.pic ? 'book' : wild.why });
    const paper = Parade.step(); if (paper) L.splice(s.today.trip ? 0 : 1, 0, { pic: pict(paper.pic), name: paper.name, fn: paper.fn, dot: 1, why: paper.why });
    const kin = Parade.kin() || Easy.broodStep(); if (kin) add(pict(kin.pic), kin.name, kin.fn, 1, kin.why || 'book');
    const hope = s.act >= 4 && Core.lampNow() < 0 && Core.wishOn(); if (hope) add(pict(hope.ic || 'star'), `올해의 소원. ${hope.name}`, Home.dayOpen, 0, 'star');
    const vow = Festival.todo(); if (vow) L.splice(s.today.trip ? 0 : 1, 0, { pic: pict(vow.pic), name: vow.name, fn: vow.fn, dot: 1, why: 'star', once: 1 });
    const wonder = MythWay.todo(); if (wonder) L.unshift({ ...wonder, dot: 1 });
    const pond = WildPond.todo(); if (pond) L.splice(s.today.trip ? 0 : 1, 0, { ...pond, dot: 1 });
    const garden = MythGarden.todo(); if (garden) L.splice(s.today.trip ? 0 : 1, 0, { ...garden, dot: 1 });
    const boon = Boon.todo(); if (boon) L.splice(s.today.trip ? 0 : 1, 0, { pic: face(boon.id), name: boon.name, fn: boon.fn, dot: 1, why: 'star' });
    const deco = Nook.todo(); if (deco) L.splice(s.today.trip ? 0 : 1, 0, { pic: pict('nook'), name: deco.name, fn: deco.fn, dot: 1, why: 'star' });
    const expo = Expo.todo(); if (expo) L.splice(s.today.trip ? 0 : 1, 0, { ...expo, dot: 1, once: expo.fresh });
    const more = Annex.todo(); if (more) L.splice(s.today.trip ? 0 : 1, 0, { pic: pict(more.pic), name: more.name, fn: more.fn, dot: 1, why: 'star' });
    const post = Mail.todo(); if (post) once(pict(post.pic), post.name, post.fn, 1, post.why);   // 오늘만 있는 일들의 맨 뒤에 선다
    const kinline = Strain.todo(); if (kinline) add(pict(kinline.pic), kinline.name, kinline.fn, 1, kinline.why);
    const memo = Album.todo(); if (memo) L.splice(s.today.trip ? 0 : 1, 0, { pic: memo.pic === 'camera2' ? Album.bit(38) : pict(memo.pic), name: memo.name, fn: memo.fn, dot: 1, why: memo.why, once: memo.pic === 'gift' }); const aid = Helper.todo(); if (aid) add(aid.pic, aid.name, aid.fn, 1, aid.why);
    const yard = Yard.todo(); if (yard) L.splice(s.today.trip ? 0 : 1, 0, { pic: Yard.pic(40), name: yard.name, fn: yard.fn, dot: 1, why: 'star' }); const old = Marsh.todo(); if (old) L.splice(s.today.trip ? 0 : 1, 0, { ...old, dot: 1 }); const cls = School.todo(); if (cls) L.splice(s.today.trip ? 0 : 1, 0, { ...cls, dot: 1 }); const far = Across.news() || Across.todo(); if (far) L.splice(s.today.trip ? 0 : 1, 0, { pic: far.pic === 'bridge' ? Easy.decor('bridge', 40) : pict(far.pic), name: far.name, fn: far.fn, dot: 1, why: far.why });
    const nat = Native.todo(); if (nat) L.splice(s.today.trip ? 0 : 1, 0, { ...nat, dot: 1 });
    if (s.day > 3) {                                              // 넷째 날부터는 오후에도 할 일이 줄에 남는다. 아픈 아이 돌보기는 바쁜 날에도 밀려나지 않는다
      const p = HealthView.due() && Health.patient(); if (p) { const c = View.picture(p, 40, 30); c.style.cssText = 'width:40px;height:30px'; L.splice(s.today.trip ? 0 : 1, 0, { pic: c, name: `${nameOfFish(p)} 돌보기`, fn: () => HealthView.go(p), dot: 1, why: 'health', once: 1 }); }
      const fit = s.fish.find(f => !f.family && !Health.sick(f)); if (s.today.trip && s.slot < 3 && fit && !['hunt', 'stream', 'foam', 'rhythm'].some(k => s.today[k])) add(pict('play'), '베타와 놀기', () => { if (Health.sick(Home.cur())) s.cur = s.fish.indexOf(fit); World.stageFull(); Home.enter(); Home.playOpen(); }, 0, 'coin');
    }
    // 다 자란 새끼들이 기다리면 할 일이 많은 날에도 줄에서 밀려나지 않는다
    if (s.opened || Core.stage() === 3) { const i = L.findIndex(x => /새끼 만나기/.test(x.name)), x = i < 0 ? { pic: pict('fry'), name: '새끼 만나기', fn: () => Home.breedOpen(), dot: 1, why: 'gift' } : L.splice(i, 1)[0]; L.push({ ...x, once: 2 }); }
    // 오늘만 있는 일은 다른 할 일에 밀려나지 않게 모험 바로 뒤로 모은다
    // 그 가운데 오늘이 지나면 없어지는 것이 먼저, 다 자란 새끼가 다음, 며칠 기다려 주는 것이 끝
    const rank = x => /베타 쇼|축제|의 생일|장식 수레/.test(x.name) ? 2 : x.once === 2 ? 1 : 0;
    { const go = L.findIndex(x => /^모험 떠나기/.test(x.name)); if (go > 1) L.splice(1, 0, L.splice(go, 1)[0]);   // 물가 손님이 맨 앞에 서는 날에도 모험이 밀려나지 않는다
      const at = s.today.trip ? 0 : go > 0 ? 2 : 1, now = L.filter(x => x.once).sort((a, b) => rank(b) - rank(a)), rest = L.filter(x => !x.once); if (now.length) L.splice(0, L.length, ...rest.slice(0, at), ...now, ...rest.slice(at)); }
    // 낮이 남아 있으면 가게와 한 번 더 가는 모험을, 밤이면 맨 앞에 잠자기를 보여 준다
    if (s.slot < 3 && s.act >= 2 && s.today.trip && Keep.can() && Keep.shown().length) add(pict('stand'), '진열대에서 손님 맞이하기', () => { World.village(); World.stand(); }, 1);
    if (s.slot < 3 && s.today.trip) add(pict('boat'), '모험 한 번 더 가기', () => Trip.start(), 0);
    if (s.act >= 4) { const n = s.slot < 3 ? 5 : 4; if (!all) L.splice(n); if ((s.today.canal || 0) < 3 || Object.keys(s.murals || {}).length < 4 || Deep.due()) add(pict('water'), '물길로 나가기', Deep.open, 0); }
    if (s.slot < 3 && s.today.trip && (Core.cared() || s.slot > 1)) return [...L.slice(0, all ? 99 : 5), { pic: pict('moon'), name: '잠자기', fn: Home.bed }];   // 할 일을 마쳤으면 저녁 전에도 잘 수 있다
    if (s.slot < 3) return L.slice(0, all ? 99 : 6); return [{ pic: pict('moon'), name: '잠자기', fn: Home.bed, bed: 1 }, ...L.slice(0, all ? 99 : s.act >= 4 ? 5 : 4)];
  }
  // 그림만으로는 무슨 일인지 몰라서 두세 글자 이름을 붙인다
  const TAG = [[/^모험 한 번 더/, '또 모험'], [/ 등불\. .*교배하기$/, '등불 짝'], [/새끼 소식$/, '새끼 소식'], [/^안부 편지/, '편지'], [/^처음 해 보기/, '이웃 보답'], [/고향 알아보기/, '고향'], [/^목표를 이뤘/, '목표'], [/^집 증축/, '증축'], [/^베타의 꿈/, '베타의 꿈'], [/^젤리 먹이/, '젤리'], [/^어항 전시회/, '전시회'], [/교실/, '교실'], [/밤배/, '밤배 장터'], [/^추운 날/, '따뜻하게'], [/옛 연못/, '연못'], [/우리집 베타/, '초대'], [/의 첫인사$/, '첫인사'], [/^집 꾸미기/, '꾸미기'], [/곧 떨어져요/, '장보기'], [/새 물건/, '새 물건'], [/^수초 가게가/, '수초 가게'], [/의 뜰/, '뜰'], [/정원/, '정원'], [/^새해 선물/, '선물'], [/사진/, '사진'], [/꼬마가 도와|여과기/, '도우미'], [/생일/, '생일'], [/모험|찾으러/, '모험'], [/다리 놓기/, '다리'], [/세울 수/, '짓기'], [/잠자기/, '잠자기'], [/새 식구/, '새 식구'], [/진열대/, '진열대'], [/물가에 온/, '물가'], [/손님/, '지친 손님'], [/수레/, '상인'], [/베타 쇼/, '베타 쇼'], [/브리더/, '브리더'], [/맡긴 아이/, '데려오기'], [/^마을 축제/, '축제'], [/축양장|새 어항/, '어항'], [/부탁/, '부탁'], [/사연/, '사연'], [/소원/, '소원'], [/초롱 걸기/, '초롱'], [/새끼 만나기/, '새끼'], [/교배|이어 가기/, '교배'], [/특별전|전시/, '수족관'], [/소포/, '소포'], [/수련이/, '수련'], [/돌보기/, '돌보기'], [/놀기/, '놀이'], [/물길/, '물길'], [/나들이|꽃구경|다과회|모임|소풍/, '모임']];
  const LAMP = /^(봄|여름|가을|겨울) 등불/, tag = n => { const d = LAMP.test(n) && 14 - (Core.yearDay() - 1) % 14; return d ? d < 6 && Core.lampNow() === Core.season() ? d > 1 ? `${d - 1}일 남음` : '오늘까지' : LAMP.exec(n)[0] : name(n); }, name = n => (TAG.find(x => x[0].test(n)) || [0, ''])[1];
  // 마친 일은 체크로 바뀌었다가 사라지고, 남은 일이 차례를 지키며 당겨진다(flow). 새로 생긴 일은 뒤에 붙고 잠자기는 늘 끝이다
  // 모험이나 사진처럼 며칠 이어지는 일은 다음 날에도 어제 자리로 돌아간다. s.seats: 이름 -> [자리, 마지막으로 본 날]
  let seat = {}, lead = null; const KEEP = 5, key = x => LAMP.test(x.name) ? '등불' : /부탁을 들어줄| 돌보기$|의 첫인사$/.test(x.name) ? x.name : tag(x.name) || x.name, BED = '잠자기';
  const was = x => { const m = (S().seats || {})[key(x)]; return m && S().day - m[1] <= KEEP ? m[0] : -1; };
  function settle(L) {
    const s = S(), bed = L.filter(x => key(x) === BED), A = L.filter(x => key(x) !== BED), old = A.filter(x => was(x) >= 0).sort((a, b) => was(a) - was(b)), fresh = A.filter(x => was(x) < 0);
    if (s.slot === 3) return [...bed, ...old, ...fresh];
    const out = Array(A.length).fill(null); let last = -1; old.forEach((x, i) => { last = Math.max(last + 1, Math.min(was(x), A.length - old.length + i)); out[last] = x; });
    return [...out.map(x => x || fresh.shift()), ...bed];
  }
  function remember(out, late) {                               // 낮에 빈자리를 메운 일은 원래 자리를 잊지 않는다
    const s = S(); if (s.slot === 3 || s.day < 4) return out; const M = s.seats = s.seats || {}; for (const k in M) if (s.day - M[k][1] > KEEP) delete M[k];
    for (let i = out.length - 1; i >= 0; i--) if (out[i] && key(out[i]) !== BED) { const k = key(out[i]); M[k] = [late && M[k] ? M[k][0] : i, s.day]; } return out;
  }
  function seats() {
    const s = S(), L = list(), at = s.day + (s.slot === 3 ? 'n' : ''); lead = L.find(x => x.dot); if (s.day < 2) return L;
    if (seat.at !== at || seat.s !== s) { const A = settle(L); seat = { at, s, L: A.map(key) }; return remember(A); }
    const kept = seat.L.map(k => { const i = L.findIndex(x => key(x) === k); return i < 0 ? null : L.splice(i, 1)[0]; }).filter(Boolean), out = [...kept, ...L];
    if (s.slot < 3) out.sort((a, b) => (key(a) === BED) - (key(b) === BED));
    seat.L = out.map(key); return remember(out, 1);
  }
  // 좁은 줄(마을)에는 n가지만. 가장 먼저 할 일은 꼭 넣는다
  function few(A, n) { const L = A.slice(0, n); if (lead && A.includes(lead) && !L.includes(lead)) L[n - 1] = lead; return L; }
  const onLamp = (x, lamp) => x && lamp && (LAMP.test(x.name) && lamp.classList.contains('forlamp') || /^목표를 이뤘/.test(x.name) && lamp.classList.contains('foraim') || /^올해의 소원/.test(x.name) && lamp.classList.contains('forwish'));
  function strip(lamp, n) {
    let A = seats(); if (n) { if (onLamp(lead, lamp)) lamp.append(el('i', { class: 'dot' })); A = few(A.filter(x => !onLamp(x, lamp)), n); }
    const L = A.filter(x => { if (!onLamp(x, lamp)) return true; if (x === lead) lamp.append(el('i', { class: 'dot' })); }), long = x => x.bed && (n || Fit.wide || L.length < 6),   // 밤에 여섯 가지면 잠자기도 낮처럼 동그란 단추로. 넓은 단추면 끝 그림이 화면 밖으로 나간다
      box = el('div', { class: 'today', 'aria-label': '오늘 할 수 있는 일' }, L.map(x => el('button', { class: 'todo' + (long(x) ? ' bed' : ''), 'aria-label': x.name, title: x.name, onclick: () => { Sound.tap(); x.fn(); } }, x.pic, long(x) ? el('b', {}, x.name) : null, x.why ? el('span', { class: 'why' }, typeof x.why === 'string' ? pict(x.why) : x.why) : null, long(x) || !tag(x.name) ? null : el('small', { class: 'tag2' }, tag(x.name)), x === lead ? el('i', { class: 'dot' }) : null)));
    flow(box, L, n ? 'town' : 'home'); return box;
  }
  // 마친 일이 체크로 바뀌고 사라지면 옆의 일이 미끄러져 온다. 단추는 처음부터 마지막 자리에 두고 그림만 예전 자리에서 옮겨 오므로, 중간에 화면을 다시 그려도 어긋나지 않는다
  // seen: 줄마다 사람이 마지막으로 본 차례. 창이나 다른 화면에 가려 있으면 보일 때까지 기다렸다가 시작한다
  const GO = 850, END = 1650; let seen = {}, run = null;
  // 시간이 지났거나 코인이 모자라 빠진 일은 마친 것이 아니니 체크를 붙이지 않는다
  function finished(x, left) {
    const s = S(), n = x.name; if (left.has(key(x)) || key(x) === BED) return false;
    if (/^모험 한 번 더|^진열대/.test(n)) return s.slot < 3;
    if (n === '베타와 놀기') return ['hunt', 'stream', 'foam', 'rhythm'].some(k => s.today[k]);
    if (/곧 떨어져요$/.test(n)) return !Feed.low().length;
    if (/축양장을 들일|어항을 놓을/.test(n)) return Core.freeTanks().length > 0;
    return true;
  }
  function flow(box, L, where) {
    const s = S(), next = L.map(x => ({ id: key(x), x })), ids = next.map(o => o.id).join('|'), settled = () => { seen[where] = { s, day: s.day, L: next, ids }; }, live = run && run.where === where && run.s === s && run.ids === ids && performance.now() - run.t0 < END ? run : null;
    const old = live ? live.old : seen[where] && seen[where].s === s && seen[where].day === s.day ? seen[where] : null;
    if (!old || old.ids === ids || !box.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return settled();
    const left = new Set(list(true).map(key)), gone = live ? live.gone : old.L.map((o, i) => ({ ...o, i, done: finished(o.x, left) })).filter(o => !next.some(q => q.id === o.id));
    queueMicrotask(() => {                                         // 줄이 화면에 붙은 다음, 그려지기 전에
      if (!box.isConnected) return; const B = [...box.children], rect = b => b.getBoundingClientRect(), to = B.map(rect); if (getComputedStyle(box).position === 'static') Object.assign(box.style, { position: 'relative', inset: 'auto' });
      const base = rect(box), G = gone.map(o => el('span', { class: 'todo past', 'aria-hidden': 'true' }, el('span', { class: 'was' }, o.x.pic, o.x.bed ? el('b', {}, o.x.name) : tag(o.x.name) ? el('small', { class: 'tag2' }, tag(o.x.name)) : null, o.x.why ? el('span', { class: 'why' }, typeof o.x.why === 'string' ? pict(o.x.why) : o.x.why) : null), o.done ? window.icon('check') : null));
      // 예전 차례대로 잠깐 늘어놓고 자리를 잰다
      const order = old.L.map(o => { const g = gone.findIndex(q => q.id === o.id); return g < 0 ? B[next.findIndex(q => q.id === o.id)] : G[g]; }), extra = B.filter(b => !order.includes(b)); box.replaceChildren(...order); G.forEach((g, i) => gone[i].x.bed && g.classList.add('bed'));
      const from = new Map(order.map(b => [b, rect(b)])); box.replaceChildren(...B, ...G);
      let slid = 0; const A = [], play = (n, k, o) => { const a = n.animate(k, { fill: 'both', ...o }); a.pause(); A.push(a); }, late = gone.some(o => o.done) ? GO : 0, soft = 'cubic-bezier(.4,0,.2,1)';
      G.forEach((g, i) => {
        const r = from.get(g); Object.assign(g.style, { position: 'absolute', margin: 0, left: r.left - base.left - box.clientLeft + 'px', top: r.top - base.top - box.clientTop + 'px', width: r.width + 'px', height: r.height + 'px' });
        if (gone[i].done) { play(g.firstChild, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.6)' }], { duration: 220, easing: 'ease-in' }); play(g.lastChild, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.25)', offset: .6 }, { opacity: 1, transform: 'none' }], { delay: 170, duration: 330, easing: 'ease-out' }); }
        play(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.5)' }], { delay: Math.max(0, late - 130), duration: 260, easing: 'ease-in' });
      });
      B.forEach((b, i) => {
        const r = from.get(b); if (extra.includes(b)) { b.style.pointerEvents = 'none'; return play(b, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], { delay: late + 330, duration: 260, easing: 'ease-out' }); }
        const x = r.left - to[i].left, y = r.top - to[i].top; if (Math.abs(x) + Math.abs(y) > .5 && (slid = 1)) play(b, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { delay: late, duration: 420, easing: soft });
      });
      const lock = v => B.forEach(b => { if (slid || !v) b.style.pointerEvents = v; }), finish = () => { G.forEach(g => g.remove()); A.forEach(a => a.cancel()); lock(''); };
      const start = () => {
        const now = performance.now(); if (!live) { run = { where, s, ids, old, gone, t0: now }; settled(); const away = new Set(gone.map(o => o.id)); for (const k in seen) if (k !== where) { const q = seen[k]; q.L = q.L.filter(o => !away.has(o.id)); q.ids = q.L.map(o => o.id).join('|'); } }
        const at = now - run.t0; A.forEach(a => { a.currentTime = at; a.play(); });
        setTimeout(lock, Math.max(0, late - 60 - at), 'none'); setTimeout(finish, Math.max(0, late + 800 - at));   // 옮겨 가는 동안과 멈춘 직후에는 눌리지 않는다
      };
      if (live) return start();
      const clear = () => { const e = G[0] || B[0], r = rect(e), v = e.style.pointerEvents; e.style.pointerEvents = 'auto'; const q = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); e.style.pointerEvents = v; return !document.hidden && !!q && box.contains(q); };   // 마친 일과 새 일은 눌리지 않아, 재는 동안만 잡히게 한다. 안 그러면 맨 오른쪽 일은 줄 밖이라 끝내 못 찾고 눌리지 않는 채로 남는다
      let n = 0; const wait = setInterval(() => { if (!box.isConnected) return clearInterval(wait); n = clear() ? n + 1 : 0; if (n > 3) { clearInterval(wait); start(); } }, 100);
    });
  }
  // 마을 아래 줄에 다 못 놓은 것까지 한 창에. 이름을 다 적는다
  const rest = (n, lamp) => list(true).filter(x => !onLamp(x, lamp)).length - n, more = (n, lamp) => { const c = rest(n, lamp); return c > 0 ? el('button', { class: 'allbtn', 'aria-label': `오늘 할 일 모두 보기. ${c}가지 더`, onclick: () => { Sound.tap(); openAll(); } }, el('span', { class: 'plus' }, `+${c}`), el('small', { class: 'tag2' }, '모두')) : null; };
  function openAll() { const p = sheet('오늘 할 일', [el('div', { class: 'tiles c3 allday' }, list(true).map(x => el('button', { type: 'button', class: 'tile', 'aria-label': x.name, onclick: () => { Sound.tap(); p.close(); x.fn(); } }, el('span', { class: 'face' }, x.pic), el('span', { class: 'nm' }, x.name))))], { ic: 'cal' }); return p; }
  return { lampTag: tag, kind, item, wanted, inSeason, drops, take, icon, coin, strip, rest, more, openAll, list };
})();
