// 내 가게. 진열대를 열면 하루 한 번 손님 셋이 온다. 주민 둘은 구경만 하고, 떠돌이 상인만 베타를 사 간다. 보내고 싶을 때만 값을 흥정한다
// S.shop = { name, open: 연 날 수, ok: 만족한 손님, love: { 손님: 만난 횟수 }, help: 도우미가 받은 코인 }
const Keep = (() => {
  const S = () => Core.S, pick = a => a[Math.random() * a.length | 0], WHO = ['guest1', 'guest2', 'guest3', 'guest4', 'bro', 'sis', 'doctor'], DEALER = 'peddler';
  const D = () => S().shop = S().shop || { name: '', open: 0, ok: 0, love: {}, help: 0 }, STEP = [0, 5, 14, 30], RANK = ['작은 진열대', '소문난 진열대', '마을 명소', '물빛 마을의 자랑'];
  const level = () => STEP.filter(n => ((S().shop || {}).ok || 0) >= n).length - 1, name = () => (S().shop || {}).name || '진열대', shown = () => S().stand.map(x => x && Core.byId(x.id)).filter(f => f && S().fish.includes(f)), can = () => S().act >= 2 && !S().today.shop;
  // 손님마다 말투와 흥정하는 버릇이 다르다. rise: 값이 오르는 빠르기, tell: 한계가 가까울 때 보이는 버릇
  const TALK = {
    guest1: { hi: w => `빵 굽다 잠깐 나왔단다. ${w} 베타가 있을까?`, yes: '어머, 갓 구운 빵만큼 반갑네!', no: '곱긴 한데, 찾던 아이는 아니구나.', none: '그래, 다음에 또 들를게.', tell: '앞치마를 만지작거려요', rise: .2 },
    guest2: { hi: w => `그림에 담을 모델을 찾고 있어요. ${w} 베타를 볼 수 있을까요?`, yes: '이 빛이에요. 바로 이 빛이요.', no: '아름답지만, 제가 떠올린 모습은 아니에요.', none: '괜찮아요. 기다리는 것도 그림의 일부니까요.', tell: '스케치북을 덮으려고 해요', rise: .23 },
    guest3: { hi: w => `안녕! ${w} 베타 보러 왔어. 있어?`, yes: '우아! 진짜 있다!', no: '음, 이 아이 말고 다른 아이!', none: '그럼 내일 또 올래!', tell: '주머니 속 동전을 자꾸 세요', rise: .3 },
    guest4: { hi: w => `허허, 산책 나왔네. ${w} 베타를 한번 보고 싶구먼.`, yes: '그래그래, 이 아이일세.', no: '이 녀석도 좋네만, 내가 말한 건 아닐세.', none: '없으면 없는 대로 좋지.', tell: '헛기침을 해요', rise: .16 },
    bro: { hi: w => `가게 비우고 잠깐 왔어. ${w} 베타, 지금 있어?`, yes: '역시 여기 있을 줄 알았어.', no: '멋진데, 찾는 건 다른 쪽이야.', none: '알았어. 들어오면 알려 줘.', tell: '머리를 긁적여요', rise: .24 },
    sis: { hi: w => `친구들한테 자랑할 거야. ${w} 베타 보여 줘!`, yes: '꺄, 너무 예쁘다!', no: '예쁜데 이 아이는 아니야.', none: '치, 다음엔 꼭이야.', tell: '발끝으로 땅을 톡톡 쳐요', rise: .28 },
    peddler: { hi: w => `먼 마을 손님이 ${w} 베타를 기다려요. 제가 사 갈 만한 아이가 있을까요?`, yes: '이 아이예요! 손님이 좋아하겠어요.', no: '고운 아이지만 부탁받은 모습은 아니네요.', none: '괜찮아요. 내일 또 들를게요.', tell: '주판을 튕기다 멈춰요', rise: .22 },
    doctor: { hi: w => `연구에 도움이 될까 해서 왔네. ${w} 베타를 관찰하고 싶군.`, yes: '훌륭해! 표현이 아주 또렷하군.', no: '흥미롭지만 내 짐작과는 다르군.', none: '없다는 것도 중요한 자료일세.', tell: '안경을 자꾸 고쳐 써요', rise: .2 } };
  // 손님이 찾는 모습: 몸 빛깔(cb), 지느러미 빛깔(cf), 꼬리. 빛깔은 유전자가 아니라 그림에 보이는 색이다(see.js)
  // 손님은 뚜렷한 빛깔만 찾고(sure), 보여 준 아이에게 그 빛깔이 무늬로라도 있으면 맞는 것으로 친다(match)
  const hue = k => k === 'cb' || k === 'cf', tag = (k, id) => (Genes.LOCI[k].a.find(a => a[0] === id) || [])[1], match = (f, w) => hue(w.k) ? See.has(f, w.k, w.v) : Genes.traits(f)[w.k] === w.v, sure = (f, w) => hue(w.k) ? See.clear(f, w.k, w.v) : match(f, w);
  const traits = f => [...['cb', 'cf'].flatMap(k => See.KEYS.filter(v => See.clear(f, k, v)).map(v => [k, v])), ['tail', Genes.traits(f).tail]];
  const word = w => hue(w.k) ? See.say(w.k, w.v) : tag(w.k, w.v);
  const COMMON = { cb: ['red', 'black', 'orange', 'yellow', 'white', 'blue'], cf: ['red', 'blue', 'yellow', 'white', 'black'] };
  function wish(L, must, used = []) {
    if (must && L.length) { const all = L.flatMap(traits).map(([k, v]) => ({ k, v })), left = all.filter(w => !used.includes(w.k + w.v)), few = w => L.filter(f => match(f, w)).length, A = left.length ? left : all, low = Math.min(...A.map(few)); return pick(A.filter(w => few(w) === low)); }   // 진열대에서 눈에 띄는 모습을 찾는다
    const k = pick(['cb', 'tail', 'cf']); return { k, v: hue(k) ? pick(COMMON[k]) : pick(Genes.LOCI.tail.a.filter(x => x[2] >= .06 && x[0] !== 'hmpk'))[0] };
  }
  const line = (id, t) => World.portrait(id, t);
  async function open() {
    const s = S(), d = D(); if (!can()) return toast('오늘은 이미 손님을 맞았어요. 내일 또 와요'); if (!shown().length) return toast('진열대에 베타를 한 마리 놓으면 손님이 찾아와요', 3400);
    s.today.shop = 1; d.open++; const crew = [...WHO].sort(() => Math.random() - .5).slice(0, 2).concat(DEALER), sure = Math.random() * 3 | 0; let coin = 0, ok = 0, sold = [], old = level(); const used = []; Core.save();
    for (let i = 0; i < crew.length; i++) { const L = shown(); if (!L.length) break; const w = wish(L, i === sure || Math.random() < .45, used); used.push(w.k + w.v); const r = await serve(crew[i], w, i); if (!r) break; coin += r.coin; ok += r.ok; if (r.sold) sold.push(r.sold); }
    Core.save(); const now = level(); if (now > old) { s.vital += 8; coin += now * 60; s.coin += now * 60; Core.save(); Sound.big(); }
    if (window.stage && !document.hidden) Sound.coin(); const p = sheet(now > old ? `${josa(RANK[now], '이', '가')} 됐어요` : '오늘 장사 끝', [now > old ? World.picScene('village', Math.max(0, Scenes.SPOTS.village.stand[0] - .16)) : null, el('div', { class: 'row haul', role: 'img', 'aria-label': `손님 ${crew.length}명 가운데 ${ok}명이 웃으며 돌아갔어요. ${coin}코인` }, crew.map((_, i) => el('i', { class: 'h' + (i < ok ? ' on' : '') }, icon('heart'))), el('b', {}, `${coin}코인`)), sold.length ? el('p', {}, `${sold.join(', ')}, 좋은 집으로 갔어요. 며칠 뒤 편지가 올 거예요.`) : null, now > old ? el('div', { class: 'note' }, ['', '이제 손님들이 구경값을 더 내요.', '이제 잡화점 동생이 아침마다 가게를 봐 줘요. 진열대에 베타가 있으면 구경값을 모아 둬요.', '이제 손님들이 흥정할 때 훨씬 너그러워져요.'][now]) : STEP[now + 1] ? el('div', { class: 'row' }, pict('star'), el('div', { class: 'grow' }, meter(d.ok, STEP[now + 1])), el('b', {}, `${d.ok}/${STEP[now + 1]}`)) : null], { foot: [btn('가게 닫기', () => p.close(), 'wide')], onclose: () => Home.spend(1) });
  }
  // 손님 한 명. 말풍선 속 그림과 닮은 베타를 눌러 보여 주면 바로 다음 손님이 온다. 상인만 값을 이야기할지 묻는다
  function serve(id, w, i) {
    return new Promise(done => {
      const s = S(), d = D(), T = TALK[id], met = d.love[id] = (d.love[id] || 0) + 1, dear = met >= 4, L = shown(); let r = null, over = false; const fin = x => { if (over) return; over = true; r = x; p.close(); };
      const p = sheet(d.name || '우리 가게', [], { full: true, lock: true, onclose: () => done(r) }), tip = 6 + level() * 3 + (dear ? 4 : 0) + (Vital.level() >= 3 ? 3 : 0), pay = n => { s.coin += n; return n; };
      Sound.hold('shop', p.el); Sound.bell(); const guest = World.portrait(id, '').firstChild; guest.style.cssText = 'width:112px;height:126px;display:block';
      const said = el('p', { class: 'said', 'aria-live': 'polite' }, `${word(w)} 베타`), bubble = el('div', { class: 'wish', 'aria-label': T.hi(word(w)) }, Easy.trait(w.k, w.v, 120, 88), hue(w.k) ? See.dot(w.v) : null, said), front = el('div', { class: 'guest' }, el('div', { class: 'body' }, guest, dear ? el('span', { class: 'dear' }, icon('heart')) : null), bubble);
      const queue = el('div', { class: 'pips queue', role: 'img', 'aria-label': `손님 셋 가운데 ${i + 1}번째` }, [0, 1, 2].map(n => el('i', { class: 'pip' + (n < i ? ' on' : n === i ? ' on now' : '') })));
      const cards = L.map(f => el('button', { type: 'button', class: 'pickme', 'aria-label': `${nameOfFish(f)}. ${Core.breedName(f)}`, onclick: () => show(f, cards[L.indexOf(f)]) }, el('div', { class: 'tank' }, View.picture(f, 150, 108)), el('b', {}, nameOfFish(f)), hue(w.k) ? See.dots(f, w.k) : null)), foot = el('div', {}, btn('오늘은 없어요', () => none(), 'sub wide'));
      p.fill(queue, front, el('div', { class: 'counter' }, cards), foot); BookArt.watch(p.box);
      let busy = 0; const next = (x, ms) => setTimeout(() => fin(x), window.Pace && Pace.lock ? 60 : ms), react = (t, mark, cls) => { busy = 1; said.textContent = t; front.classList.add(cls); front.append(el('b', { class: 'pop-up' }, mark)); foot.replaceChildren(); };
      const show1 = () => { if (hue(w.k)) L.forEach((f, n) => match(f, w) && cards[n].lastChild.replaceWith(See.dots(f, w.k, w.v))); };   // 맞는 빛깔 점에 테두리를 둘러 까닭을 보여 준다
      function none() { if (busy) return; show1(); if (!L.some(f => sure(f, w))) { d.ok++; const c = pay(4); Core.save(); Sound.good(); react('솔직하게 말해 줘서 고마워요', `+${c}`, 'happy'); next({ ok: 1, coin: c }, 1300); } else { Sound.no(); L.forEach((f, n) => match(f, w) && cards[n].classList.add('was')); react('여기 있었는데…', '…', 'sad'); next({ ok: 0, coin: 0 }, 1700); } }
      function show(f, card) {
        if (busy) return; show1(); if (!match(f, w)) { Sound.no(); card.classList.add('no'); L.forEach((f, n) => match(f, w) && cards[n].classList.add('was')); react(T.no, '…', 'sad'); return next({ ok: 0, coin: 0 }, 1900); }
        Sound.love(); d.ok++; Core.love(f, 1); s.vital += 1; const c = pay(tip + Genes.tier(f) * 4), free = id === DEALER && !f.family && s.fish.length > 2; Core.save(); card.classList.add('yes'); card.firstChild.replaceChildren(View.picture(f, 150, 108, { flare: 1 })); react(T.yes, `+${c}`, 'happy'); setTimeout(Sound.coin, 260);
        if (!free) return next({ ok: 1, coin: c }, 1500); foot.replaceChildren(el('div', { class: 'two' }, btn('보여 주기만', () => fin({ ok: 1, coin: c }), 'sub'), btn('값 이야기하기', () => haggle(f, c))));
      }
      // 흥정: 부르는 값이 조금씩 오른다. 손님의 버릇이 보이면 멈춘다
      function haggle(f, c) {
        const base = Core.price(f), top = 1.3 + Math.random() * .5 + .06 * Core.stars(f) + (level() >= 3 ? .15 : 0) + (dear ? .05 : 0); let m = 1, stop = false, asked = false, mood = 0, rung = 0; const tag = el('div', { style: 'position:absolute;left:78px;top:-4px;min-width:44px;text-align:center;padding:3px 10px;background:var(--paper2);border:2px solid var(--ink);border-radius:14px;font-weight:700' }, '♪'), face = line(id, '값을 불러 보세요. 천천히 들어 볼게요.'), said = face.lastChild, big = el('b', { style: 'display:block;text-align:center;font-size:34px' }, `${base}코인`), go = btn('이 값에 할래요', () => settle(), 'wide'); face.style.position = 'relative'; face.append(tag); said.textContent = '손님이 듣고 있어요.';
        p.fill(face, el('div', { class: 'tank' }, View.picture(f, 330, 170)), big, el('p', { class: 'muted center' }, '값이 오르고 있어요. 손님이 망설이면 바로 눌러요'), go);
        let last = performance.now(); const step = t => { if (stop || !go.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (t - born > 900) m += dt * T.rise * .55; const near = (top - m) / (top - 1), n = near > .5 ? 0 : near > .2 ? 1 : 2; if (n !== mood) { mood = n; tag.textContent = ['♪', '음…', '!'][n]; said.textContent = ['손님이 듣고 있어요.', '고개를 갸웃해요.', `${T.tell}.`][n]; Sound.hmm(n); if (n === 2) Sound.buzz(20); } face.firstChild.style.transform = n === 2 ? `translateX(${Math.sin(t / 45) * 2}px)` : ''; big.textContent = `${Math.round(base * m)}코인`; if (Math.floor(m * 25) !== rung) { rung = Math.floor(m * 25); if (m > 1) Sound.tick(m - 1); } if (m >= top) return bust(); requestAnimationFrame(step); }, born = last; requestAnimationFrame(step);
        function bust() { stop = true; Sound.no(); tag.textContent = '…'; said.textContent = '손님이 고개를 저어요.'; end(1, '그 값은 어렵대요'); }
        function settle() { if (stop || asked) return; asked = stop = true; const near = (m - 1) / (top - 1); Sound.good(); tag.textContent = '♥'; said.textContent = '고개를 끄덕여요.'; end(m, near > .85 ? '딱 알맞은 값이었어요!' : near > .5 ? '서로 기분 좋은 값이에요.' : '손님이 아주 기뻐해요!'); }
        function end(k, t) { const v = Math.round(base * k); p.fill(face, el('div', { class: 'tank' }, View.picture(f, 330, 170)), el('p', {}, t), el('p', { class: 'muted' }, `${josa(nameOfFish(f), '을', '를')} 보낼까요?`), el('div', { class: 'two' }, btn('곁에 둘래요', () => fin({ ok: 1, coin: c }), 'sub'), btn(`${v}코인에 보내기`, () => { const n = nameOfFish(f), got = Core.adopt(f, k); if (!got) { toast('마지막 두 마리는 곁에 두어요'); return fin({ ok: 1, coin: c }); } Sound.coin(); fin({ ok: 1, coin: c + got, sold: n }); }))); }
      }
    });
  }
  function rename(after) {
    const d = D(), i = el('input', { type: 'text', maxlength: 10, value: d.name, placeholder: '예: 물방울 가게', 'aria-label': '가게 이름' }), p = sheet('가게 이름 짓기', [el('p', {}, '마을 그림의 이름표에도 이 이름이 걸려요.'), i, el('div', { class: 'choices' }, ['물방울 가게', '하늘 지느러미', '연잎 상점', '달빛 어항'].map(n => btn(n, () => { i.value = n; Sound.tap(); }, 'sub')))], { foot: [btn('이 이름으로', () => { d.name = i.value.trim().slice(0, 10); Core.save(); Sound.good(); p.close(); after && after(); }, 'wide')] });
  }
  // 잡화점 동생이 아침마다 받아 두는 구경값. 진열대에 베타가 있을 때만
  function morning() { if (!S().shop || level() < 2) return; const n = shown().length; if (n) { const c = 4 + n * 4; S().coin += c; D().help = c; } else D().help = 0; }
  function card(close, redraw) {
    if (S().act < 2) return null; const d = D(), n = level(); return el('div', { class: 'note keep' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, d.name || '이름 없는 가게'), btn('', () => rename(redraw), 'sub mini pen', 'pen')), el('div', { class: 'row', role: 'img', 'aria-label': `${RANK[n]}. 만족한 손님 ${d.ok}명` }, pict('star'), STEP[n + 1] ? el('div', { class: 'grow' }, meter(d.ok, STEP[n + 1])) : null, el('b', {}, STEP[n + 1] ? `${d.ok}/${STEP[n + 1]}` : RANK[n])), d.help ? el('p', { class: 'muted' }, `아침 구경값 +${d.help}코인`) : null, can() && !shown().length ? el('p', { class: 'row' }, pict('tank'), '한 마리 놓으면 손님이 와요') : !can() ? el('p', { class: 'row muted' }, icon('check'), '오늘은 마쳤어요') : btn('손님 맞이하기', () => { if (!shown().length) return toast('진열대에 베타를 한 마리 놓으면 손님이 찾아와요', 3400); close(); open(); }, 'wide'));
  }
  return { open, card, morning, name, level, can, wish, match, shown, word };
})();
