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
  // 손님이 찾는 모습 하나: 몸 빛깔(cb), 지느러미 빛깔(cf), 어디든 그 빛깔(mood), 꼬리. 둘을 함께 찾으면 { k, v, and: { k, v } }
  // 빛깔은 유전자가 아니라 그림에 보이는 색이다(see.js). 보기에 애매한 것은 묻지 않는다(plain)
  const MOOD = { red: ['잘 익은 딸기', '빨간 단풍잎'], orange: ['동글동글한 귤', '주황 당근'], yellow: ['노란 병아리', '활짝 핀 개나리'], green: ['봄날의 새싹', '초록 청개구리'], blue: ['맑은 바다', '파란 하늘'], violet: ['탱글한 포도', '제비꽃'], pink: ['벚꽃', '분홍 솜사탕'], brown: ['가을 밤톨', '초콜릿'], black: ['까만 밤', '갓 갈아 낸 먹물'], white: ['첫눈', '하얀 우유'] };
  const NEAR = { red: ['pink', 'orange'], orange: ['red', 'yellow', 'brown'], yellow: ['orange'], green: ['yellow'], blue: ['violet'], violet: ['blue', 'pink'], pink: ['red', 'violet'], brown: ['orange', 'black'], black: ['brown'], white: [] };
  const TWINS = [['delta', 'half'], ['plakat', 'hmpk'], ['comb', 'crown'], ['half', 'sun'], ['veil', 'spade'], ['half', 'rose'], ['delta', 'round'], ['half', 'round'], ['half', 'hmpk']];
  // 빛깔 말고 생김새로 찾는 것. 값: [앞에 올 때, 뒤에 올 때]. names는 카드 아래에 적는 이름. mb, mf는 몸과 지느러미의 빛깔 점이 여럿인지 하나인지
  const SHAPE = { mb: { of: 'cb', many: ['몸은 여러 빛깔', '몸이 여러 빛깔인'], one: ['몸은 한 빛깔', '몸이 한 빛깔인'] }, mf: { of: 'cf', many: ['지느러미는 여러 빛깔', '지느러미가 여러 빛깔인'], one: ['지느러미는 한 빛깔', '지느러미가 한 빛깔인'] },
    dbl: { 2: ['두 갈래 꼬리', '꼬리가 두 갈래인'], names: { 1: '한 갈래', 2: '두 갈래' } }, ear: { d: ['큰 가슴지느러미', '가슴지느러미가 큰'], names: { n: '보통 가슴지느러미', d: '큰 가슴지느러미' } }, len: { short: ['짤막한 몸', '몸이 짤막한'], names: { n: '보통 몸', short: '짧은 몸' } }, sex: { f: ['암컷', '암컷인'], m: ['수컷', '수컷인'], names: { f: '암컷', m: '수컷' } } };
  const PARTS = { cb: ['cb'], cf: ['cf'], mood: ['cb', 'cf'] }, hue = k => !!PARTS[k], list = w => w.and ? [w, w.and] : [w], tag = (k, id) => (Genes.LOCI[k].a.find(a => a[0] === id) || [])[1];
  const val = (f, k) => k === 'sex' ? f.sex : SHAPE[k] && SHAPE[k].of ? (n => n > 1 ? 'many' : n ? 'one' : '')(See.list(f, SHAPE[k].of).length) : Genes.traits(f)[k];
  const part = (f, w) => hue(w.k) ? PARTS[w.k].some(k => See.has(f, k, w.v)) : String(val(f, w.k)) === String(w.v), hits = (f, w) => list(w).filter(x => part(f, x)).length, match = (f, w) => hits(f, w) === list(w).length;
  // 진열대의 모두가 뚜렷이 맞거나 뚜렷이 아닐 때만 묻는다. 옅게 섞인 빛깔, 이웃한 빛깔, 닮은 꼬리는 피한다
  const plain = (L, x) => L.every(f => { if (SHAPE[x.k] && SHAPE[x.k].of) { const [a = 0, b = 0] = Object.values(See.of(f)[SHAPE[x.k].of]).sort((a, b) => b - a); return b >= .24 || a >= .5 && b < .1; } if (SHAPE[x.k]) return true; if (!hue(x.k)) { const t = Genes.traits(f)[x.k]; return t === x.v || !TWINS.some(p => p.includes(t) && p.includes(x.v)); } const n = Math.max(...PARTS[x.k].map(k => See.share(f, k, x.v))); return n >= .36 || n < .08 && !PARTS[x.k].some(k => NEAR[x.v].some(v => See.clear(f, k, v))); });
  const traits = f => [...['cb', 'cf'].flatMap(k => See.KEYS.filter(v => See.clear(f, k, v)).map(v => ({ k, v }))), { k: 'tail', v: Genes.traits(f).tail }, ...Object.keys(SHAPE).filter(k => k !== 'sex' && SHAPE[k][val(f, k)]).map(k => ({ k, v: val(f, k) }))];
  const say1 = (w, end) => w.k === 'mood' ? `${MOOD[w.v][w.n || 0]} ${end ? '같은 빛깔' : '같은'}` : SHAPE[w.k] ? SHAPE[w.k][w.v][end ? 0 : 1] : hue(w.k) ? `${See.PART[w.k]}${w.k === 'cb' ? '은' : '는'} ${See.HUES[w.v][1]}` : `꼬리는 ${tag(w.k, w.v)}`;
  const word = w => w.and ? `${say1(w, 1)}, ${say1(w.and)}${SHAPE[w.and.k] ? '' : '인'}` : w.k === 'cb' || w.k === 'cf' ? See.say(w.k, w.v) : w.k === 'mood' ? say1(w) : SHAPE[w.k] ? SHAPE[w.k][w.v][1] : tag(w.k, w.v);
  const COMMON = { cb: ['red', 'black', 'orange', 'yellow', 'white', 'blue', 'brown', 'violet'], cf: ['red', 'blue', 'yellow', 'white', 'black', 'orange', 'violet'] }, id = w => list(w).map(x => x.k + x.v).join('+'), mix = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const TAILS = () => Genes.LOCI.tail.a.filter(x => x[2] >= .06 && x[0] !== 'hmpk').map(x => ({ k: 'tail', v: x[0] }));
  // 물은 것을 적어 둔다. 며칠 동안 같은 것, 같은 빛깔을 다시 묻지 않으려고
  const ASKED = 18, note = w => { const d = D(); d.asked = [...(d.asked || []), ...list(w).map(x => x.k + ':' + x.v)].slice(-ASKED); const t = S().today; t.asked = [...(t.asked || []), ...list(w).map(x => x.k + ':' + x.v)]; };
  // 오늘 이미 나온 모습인가. 같은 빛깔은 몸이든 지느러미든 느낌이든 같은 것으로 친다. 하루에 두 번 묻지 않는다
  const again = w => { const T = S().today.asked || []; return list(w).filter(x => T.some(q => { const [k, v] = q.split(':'); return v === String(x.v) && (k === x.k || hue(k) && hue(x.k)); })).length * 20 + list(w).filter(x => T.some(q => q.split(':')[0] === x.k)).length * 1.2; };
  // 얼마나 최근에 물었나. 0이면 새것. 자리만 다른 같은 빛깔은 절반, 같은 갈래(꼬리만 되풀이)는 조금
  const stale = (w, A) => { const n = A.length, at = t => { for (let i = n - 1; i >= 0; i--) if (t(...A[i].split(':'))) return Math.max(0, 1 - (n - 1 - i) / ASKED); return 0; };
    const L = list(w).map(x => Math.max(at((k, v) => k === x.k && v === String(x.v)) * 8, hue(x.k) ? at((k, v) => hue(k) && v === x.v) * (x.k === 'mood' ? 8 : 5) : 0) + A.slice(-4).filter(q => q.split(':')[0] === x.k).length * .6); return L.reduce((a, b) => a + b, 0) / L.length + again(w); };
  // must: 진열대에 꼭 있는 모습. A: 지금까지 물은 것. lv: 가게 단계(0 하나만, 1 둘을 함께, 2부터 느낌으로도)
  function wish(L, must, A = D().asked || [], lv = level()) {
    const soft = w => lv >= 2 && Math.random() < .6 ? (x => plain(L, x) ? x : w)({ k: 'mood', v: w.v, n: Math.random() * 2 | 0 }) : w, seen = L.flatMap(traits), count = w => L.filter(f => match(f, w)).length, some = w => L.filter(f => hits(f, w) === 1).length;
    const single = seen.filter((w, i) => seen.findIndex(x => id(x) === id(w)) === i && plain(L, w)), where = x => SHAPE[x.k] && SHAPE[x.k].of || x.k;
    // 덜 물은 것이 먼저. 비슷하면 여럿이 맞는 것보다 한 아이만 맞는 것, 빛깔이 먼저
    const choose = (P, plus) => P.map(w => [stale(w, A) + plus(w) + Math.random() * 1.6, w]).sort((a, b) => a[0] - b[0])[0], safe = (m, w) => (must ? count(m) > 0 : !count(m)) ? m : w;
    const one = choose(must ? single : [...['cb', 'cf'].flatMap(k => COMMON[k].map(v => ({ k, v }))), ...TAILS().map(w => ({ ...w, far: 1 })), { k: 'dbl', v: '2', far: 1 }, { k: 'ear', v: 'd', far: 1 }, { k: 'mb', v: 'many' }, { k: 'mb', v: 'one' }].filter(w => plain(L, w) && !count(w)), w => (must ? (count(w) - 1) * .8 : 0) + (w.far ? 1.5 : 0) + (SHAPE[w.k] && SHAPE[w.k].of ? 1 : 0));
    if (lv >= 1 && Math.random() < .3 + lv * .15 || !one || one[0] > 4) {   // 둘을 함께. 하나만 맞는 아이가 섞여 있을수록 좋다
      const B = [...single, ...['f', 'm'].map(v => ({ k: 'sex', v }))], P = []; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (where(B[i]) !== where(B[j])) { const w = { ...B[i], and: B[j] }, n = count(w); if (must ? n === 1 : n === 0) P.push(w); }
      const two = choose(P, w => -some(w) * .8); if (two && (!one || one[0] <= 4 && two[0] < 12 || two[0] < one[0])) { const w = two[1], m = hue(w.k) && !hue(w.and.k) && where(w.and) === w.and.k ? { ...soft(w), and: w.and } : w; return (must ? count(m) === 1 : count(m) === 0) ? m : w; }
    }
    if (one) { const { far, ...w } = one[1]; return hue(w.k) ? safe(soft(w), w) : w; }
    const any = pick(seen); return any ? { ...any, open: 1 } : { k: 'tail', v: 'half' };   // 모두 애매하면 처음부터 빛깔 점을 보여 준다
  }
  // 손님 한 명이 찾을 것. sure면 꼭 있는 것. 아니면 있는 것과 없는 것 가운데 덜 물은 쪽
  function ask(L, sure) {
    const A = D().asked || [], want = sure || Math.random() < .6; let w = wish(L, want, A); if (!sure && stale(w, A) > 3) { const x = wish(L, !want, A); if (!x.open && stale(x, A) < stale(w, A)) w = x; } note(w); return w;
  }
  // 맞는 아이가 여럿이면 그 빛깔이 가장 넓은 아이를 더 좋아한다. 비슷하면 모두 으뜸이다
  const power = (f, w) => list(w).filter(x => hue(x.k)).reduce((n, x) => n + Math.max(...PARTS[x.k].map(k => See.share(f, k, x.v))), 0), best = (L, f, w) => L.filter(x => match(x, w)).every(x => power(f, w) >= power(x, w) - .12);
  // 카드 아래의 까닭: 묻는 자리의 빛깔 점과 꼬리 이름. ring이면 맞는 것에 테두리
  const why = (f, w, ring) => el('span', { class: 'whys' }, list(w).flatMap(x => hue(x.k) ? PARTS[x.k].map(k => See.dots(f, k, ring && x.v)) : SHAPE[x.k] && SHAPE[x.k].of ? (h => { if (ring && part(f, x)) h.querySelectorAll('.hue').forEach(d => d.classList.add('hit')); return [h]; })(See.dots(f, SHAPE[x.k].of)) : [el('span', { class: 'tailis' + (ring && part(f, x) ? ' hit' : '') }, SHAPE[x.k] ? SHAPE[x.k].names[val(f, x.k)] || '' : Genes.seen(x.k, Genes.traits(f)[x.k]))]));
  // 새 얼굴: 진열대에 새로 온 베타는 가게를 FACE번 여는 동안 구경값 덤을 준다. 그 뒤에는 보통 값이고, 나온 지 REST일이 지나면 다시 새 얼굴이다
  const FACE = 3, REST = 7, extra = () => 3, seenAt = f => ((S().shop || {}).faces || {})[f.id], again7 = f => { const x = seenAt(f); return x ? Math.max(0, REST - (S().day - x[1])) : 0; };
  const fresh = f => { const x = seenAt(f); return S().act < 2 ? 0 : !x || !again7(f) ? FACE : Math.max(0, FACE - x[0]); };   // 남은 횟수
  function greet() {   // 문을 열 때 한 번. 새 얼굴의 수를 돌려준다
    const L = shown(), old = D().faces || {}, n = L.filter(fresh).length, on = new Map(L.map(f => [f.id, [Math.min(FACE, FACE - fresh(f) + 1), S().day]])), F = {};
    for (const f of S().fish) { const x = on.get(f.id) || old[f.id]; if (x) F[f.id] = x; } D().faces = F; return n;
  }
  const line = (id, t) => World.portrait(id, t);
  async function open() {
    const s = S(), d = D(); if (!can()) return toast('오늘은 이미 손님을 맞았어요. 내일 또 와요'); if (!shown().length) return toast('진열대에 베타를 한 마리 놓으면 손님이 찾아와요', 3400);
    s.today.shop = 1; d.open++; const crew = [...WHO].sort(() => Math.random() - .5).slice(0, 2).concat(DEALER), sure = Math.random() * 3 | 0; let coin = 0, ok = 0, sold = [], old = level(), had = false; const news = greet(), plus = news * extra(); s.coin += plus; coin += plus; Core.save();
    for (let i = 0; i < crew.length; i++) { const L = shown(); if (!L.length) break; const first = d.open === 1 && !i, w = ask(L, first || i >= sure && !had); if (first) w.open = 1; had = had || L.some(f => match(f, w)); const r = await serve(crew[i], w, i); if (!r) break; coin += r.coin; ok += r.ok; if (r.sold) sold.push(r.sold); }
    Core.save(); const now = level(); if (now > old) { s.vital += 8; coin += now * 60; s.coin += now * 60; Core.save(); Sound.big(); }
    if (window.stage && !document.hidden) Sound.coin(); const p = sheet(now > old ? `${josa(RANK[now], '이', '가')} 됐어요` : '오늘 장사 끝', [now > old ? World.picScene('village', Math.max(0, Scenes.SPOTS.village.stand[0] - .16)) : null, el('div', { class: 'row haul', role: 'img', 'aria-label': `손님 ${crew.length}명 가운데 ${ok}명이 웃으며 돌아갔어요. ${coin}코인` }, crew.map((_, i) => el('i', { class: 'h' + (i < ok ? ' on' : '') }, icon('heart'))), el('b', {}, `${coin}코인`)), news ? el('p', { class: 'row faceplus' }, el('span', { class: 'newface' }, '새 얼굴'), `${news}마리 덤 +${plus}코인`) : null, sold.length ? el('p', {}, `${sold.join(', ')}, 좋은 집으로 갔어요. 며칠 뒤 편지가 올 거예요.`) : null, now > old ? el('div', { class: 'note' }, ['', '이제 손님들이 구경값을 더 내요.', '이제 잡화점 동생이 아침마다 가게를 봐 줘요. 진열대에 베타가 있으면 구경값을 모아 둬요.', '이제 손님들이 흥정할 때 훨씬 너그러워져요.'][now]) : STEP[now + 1] ? el('div', { class: 'row' }, pict('star'), el('div', { class: 'grow' }, meter(d.ok, STEP[now + 1])), el('b', {}, `${d.ok}/${STEP[now + 1]}`)) : null], { foot: [btn('가게 닫기', () => p.close(), 'wide')], onclose: () => Home.spend(1) });
  }
  // 여러 빛깔인 몸이나 지느러미의 그림. 묻지 않는 자리는 회색
  function mixed(k, w, h) {
    const N = [.66, .67, .68], sam = (id, need, over) => { const f = { ...BookArt.sampleOf({ id: 'mix' + id, need: { tail: 'half', ...need } }), id: 'mix:' + id }; Object.assign(View.lookOf(f), over); return f; };
    const f = sam('mf', { finp: 'fly', pig: 'clear' }, { pig: N, irid: N, finc: [.14, .28, .82], ink1: [.7, .08, .16], ink2: [.7, .08, .16], edgec: [.93, .72, .12], shine: 0, finShine: 0, metal: 0 }); let c = View.picture(f, w, h);
    if (k === 'mb') {   // 몸은 얼룩, 지느러미는 회색. 몸이 놓인 자리만 얼룩진 그림에서 옮긴다
      const g = { pig: N, irid: N, finc: N, ink1: N, ink2: N, edgec: N, shine: 0, finShine: 0, metal: 0, finp: 0 }, px = f => { const q = View.snap(f, w, h); return [q, q.getContext('2d').getImageData(0, 0, q.width, q.height)]; };
      const [a, out] = px(sam('g', { pig: 'clear' }, g)), [, koi] = px(sam('k', { pat: 'koi', pig: 'orange' }, {})), [, map] = px(sam('m', { pig: 'clear' }, { ...g, pig: [1, 0, 0], irid: [1, 0, 0], finc: [0, 0, 1], ink1: [0, 0, 1], ink2: [0, 0, 1], edgec: [0, 0, 1] }));
      for (let i = 0; i < out.data.length; i += 4) if (map.data[i] > map.data[i + 2] + 40 && koi.data[i + 3] > 200) for (let n = 0; n < 4; n++) out.data[i + n] = koi.data[i + n];
      c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.style.cssText = `width:${w}px;height:${h}px;display:block`; c.getContext('2d').putImageData(out, 0, 0); c.setAttribute('role', 'img');
    }
    c.setAttribute('aria-label', SHAPE[k].many[0]); return el('div', { class: 'tank' }, c);
  }
  // 말풍선 속 그림. 느낌으로 말할 때는 그림 없이 말만 한다
  const asked = w => { const L = list(w).filter(x => x.k !== 'mood' && x.k !== 'sex' && x.v !== 'one'), n = L.length > 1 ? 74 : 120; return L.length ? el('div', { class: 'askeds' }, L.map(x => el('span', {}, SHAPE[x.k] && SHAPE[x.k].of ? mixed(x.k, n, Math.round(n * .74)) : Easy.trait(x.k, x.v, n, Math.round(n * .74)), hue(x.k) ? See.dot(x.v) : null))) : pict('talk'); };
  // 손님 한 명. 말풍선 속 그림과 닮은 베타를 눌러 보여 주면 바로 다음 손님이 온다. 상인만 값을 이야기할지 묻는다
  function serve(id, w, i) {
    return new Promise(done => {
      const s = S(), d = D(), T = TALK[id], met = d.love[id] = (d.love[id] || 0) + 1, dear = met >= 4, L = shown(); let r = null, over = false; const fin = x => { if (over) return; over = true; r = x; p.close(); };
      const p = sheet(d.name || '우리 가게', [], { full: true, lock: true, onclose: () => done(r) }), tip = 6 + level() * 3 + (dear ? 4 : 0) + (Vital.level() >= 3 ? 3 : 0), pay = n => { s.coin += n; return n; };
      Sound.hold('shop', p.el); Sound.bell(); const guest = World.portrait(id, '').firstChild; guest.style.cssText = 'width:112px;height:126px;display:block';
      const said = el('p', { class: 'said', 'aria-live': 'polite' }, `${word(w)} 베타`), bubble = el('div', { class: 'wish', 'aria-label': T.hi(word(w)) }, asked(w), said), front = el('div', { class: 'guest' }, el('div', { class: 'body' }, guest, dear ? el('span', { class: 'dear' }, icon('heart')) : null), bubble);
      const queue = el('div', { class: 'pips queue', role: 'img', 'aria-label': `손님 셋 가운데 ${i + 1}번째` }, [0, 1, 2].map(n => el('i', { class: 'pip' + (n < i ? ' on' : n === i ? ' on now' : '') })));
      const cards = L.map(f => el('button', { type: 'button', class: 'pickme', 'aria-label': `${nameOfFish(f)}. ${Core.breedName(f)}`, onclick: () => show(f, cards[L.indexOf(f)]) }, el('div', { class: 'tank' }, View.picture(f, 150, 108)), el('b', {}, nameOfFish(f)), w.open ? why(f, w) : el('span', { class: 'whys' }))), clue = w.open ? null : btn('귀띔', () => { if (busy) return; clue.disabled = true; peeked = 1; L.forEach((f, n) => cards[n].lastChild.replaceWith(why(f, w))); }, 'sub', 'eye'), foot = el('div', { class: 'row footrow' }, clue, btn('오늘은 없어요', () => none(), 'sub'));
      p.fill(queue, front, d.open === 1 && !i ? el('p', { class: 'center' }, '손님이 찾는 베타를 눌러 주세요') : null, el('div', { class: 'counter' }, cards), foot); BookArt.watch(p.box);
      let busy = 0, peeked = 0; const next = (x, ms) => setTimeout(() => fin(x), window.Pace && Pace.lock ? 60 : ms), react = (t, mark, cls) => { busy = 1; said.textContent = t; front.classList.add(cls); front.append(el('b', { class: 'pop-up' }, mark)); foot.replaceChildren(); };
      const show1 = () => L.forEach((f, n) => cards[n].lastChild.replaceWith(why(f, w, 1)));   // 고른 뒤에는 빛깔 점과 꼬리 이름으로 까닭을 보여 준다
      function none() { if (busy) return; show1(); if (!L.some(f => match(f, w))) { d.ok++; const c = pay(4); Core.save(); Sound.good(); react('솔직하게 말해 줘서 고마워요', `+${c}`, 'happy'); next({ ok: 1, coin: c }, 1300); } else { Sound.no(); L.forEach((f, n) => match(f, w) && cards[n].classList.add('was')); react('여기 있었는데…', '…', 'sad'); next({ ok: 0, coin: 0 }, 2600); } }
      function show(f, card) {
        if (busy) return; show1(); if (!match(f, w) && hits(f, w)) { const c = pay(Math.ceil(tip / 2)); Core.save(); Sound.good(); card.classList.add('half'); L.forEach((f, n) => match(f, w) && cards[n].classList.add('was')); react('하나는 맞아요!', `+${c}`, 'near'); return next({ ok: 0, coin: c }, 2600); }
        if (!match(f, w)) { Sound.no(); card.classList.add('no'); L.forEach((f, n) => match(f, w) && cards[n].classList.add('was')); react(L.some(f => match(f, w)) ? T.no : '오늘은 없는 모습이었어요', '…', 'sad'); return next({ ok: 0, coin: 0 }, 2600); }
        Sound.love(); d.ok++; Core.love(f, 1); s.vital += 1; const top = !peeked && !w.open && best(L, f, w) && (w.and || w.k === 'mood' || L.filter(x => match(x, w)).length > 1), c = pay(tip + Genes.tier(f) * 4 + (top ? 5 : 0)), free = id === DEALER && !f.family && !f.myth && s.fish.length > 2; Core.save(); card.classList.add('yes'); { const pic = View.picture(f, 150, 108, { flare: 1 }), old = card.firstChild.querySelector('canvas,img'); old ? old.replaceWith(pic) : card.firstChild.replaceChildren(pic); } react(top ? '바로 이 아이예요! 눈썰미가 좋네요' : T.yes, `+${c}`, 'happy'); if (top) front.querySelector('.body').append(el('span', { class: 'topheart' }, icon('heart'), icon('heart'))); setTimeout(Sound.coin, 260);
        if (!free) return next({ ok: 1, coin: c }, top ? 2000 : 1500); foot.replaceChildren(el('div', { class: 'two' }, btn('보여 주기만', () => fin({ ok: 1, coin: c }), 'sub'), btn('값 이야기하기', () => haggle(f, c))));
      }
      // 흥정: 부르는 값이 조금씩 오른다. 손님의 버릇이 보이면 멈춘다
      function haggle(f, c) {
        const base = Core.price(f), top = 1.3 + Math.random() * .5 + .06 * Core.stars(f) + (level() >= 3 ? .15 : 0) + (dear ? .05 : 0); let m = 1, stop = false, asked = false, mood = 0, rung = 0; const tag = el('div', { style: 'position:absolute;left:78px;top:-4px;min-width:44px;text-align:center;padding:3px 10px;background:var(--paper2);border:2px solid var(--ink);border-radius:14px;font-weight:700' }, '♪'), face = line(id, '값을 불러 보세요. 천천히 들어 볼게요.'), said = face.lastChild, big = el('b', { style: 'display:block;text-align:center;font-size:34px' }, `${base}코인`), go = btn('이 값에 할래요', () => settle(), 'wide'); face.style.position = 'relative'; face.append(tag); said.textContent = '손님이 듣고 있어요.';
        p.fill(face, el('div', { class: 'tank' }, View.picture(f, 330, 170)), big, el('p', { class: 'muted center' }, '값이 오르고 있어요. 손님이 망설이면 바로 눌러요'), go);
        let last = performance.now(); const step = t => { if (stop || !go.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (t - born > 900) m += dt * T.rise * .55; const near = (top - m) / (top - 1), n = near > .5 ? 0 : near > .2 ? 1 : 2; if (n !== mood) { mood = n; tag.textContent = ['♪', '음…', '!'][n]; said.textContent = ['손님이 듣고 있어요.', '고개를 갸웃해요.', `${T.tell}.`][n]; Sound.hmm(n); if (n === 2) Sound.buzz(20); } face.firstChild.style.transform = n === 2 ? `translateX(${Math.sin(t / 45) * 2}px)` : ''; big.textContent = `${Math.round(base * m)}코인`; if (Math.floor(m * 25) !== rung) { rung = Math.floor(m * 25); if (m > 1) Sound.tick(m - 1); } if (m >= top) return bust(); requestAnimationFrame(step); }, born = last; requestAnimationFrame(step);
        function bust() { stop = true; Sound.no(); tag.textContent = '…'; said.textContent = '손님이 고개를 저어요.'; end(1, '그 값은 어렵대요'); }
        function settle() { if (stop || asked) return; asked = stop = true; const near = (m - 1) / (top - 1); Sound.good(); tag.textContent = '♥'; said.textContent = '고개를 끄덕여요.'; end(m, near > .85 ? '딱 알맞은 값이었어요!' : near > .5 ? '서로 기분 좋은 값이에요.' : '손님이 아주 기뻐해요!'); }
        function end(k, t) { const v = Math.round(base * k); p.fill(face, el('div', { class: 'tank' }, View.picture(f, 330, 170)), el('p', {}, t), el('p', { class: 'muted' }, `${josa(nameOfFish(f), '을', '를')} 분양할까요?`), btn([pict('note'), '자세히 보기'], () => Home.detail(f), 'sub wide dealbtn'), el('div', { class: 'two' }, btn('곁에 둘래요', () => fin({ ok: 1, coin: c }), 'sub'), btn(`${v}코인에 분양`, async () => { if (!await TraitPic.lastAsk([f])) return; const n = nameOfFish(f), got = Core.adopt(f, k); if (!got) { toast('마지막 두 마리는 곁에 두어요'); return fin({ ok: 1, coin: c }); } Sound.coin(); fin({ ok: 1, coin: c + got, sold: n }); }))); }
      }
    });
  }
  function rename(after) {
    const d = D(), i = el('input', { type: 'text', maxlength: 10, value: d.name, placeholder: '예: 물방울 가게', 'aria-label': '가게 이름' }), p = sheet('가게 이름 짓기', [el('p', {}, '마을 그림의 이름표에도 이 이름이 걸려요.'), i, el('div', { class: 'choices' }, ['물방울 가게', '하늘 지느러미', '연잎 상점', '달빛 어항'].map(n => btn(n, () => { i.value = n; Sound.tap(); }, 'sub')))], { foot: [btn('이 이름으로', () => { d.name = i.value.trim().slice(0, 10); Core.save(); Sound.good(); p.close(); after && after(); }, 'wide')] });
  }
  // 잡화점 동생이 아침마다 받아 두는 구경값. 진열대에 베타가 있을 때만
  // 새 얼굴이 있으면 받을 덤, 없는데 바꿔 놓을 아이가 있으면 작은 알림
  function faceRow() {
    const L = shown(), n = L.filter(fresh).length, sign = el('span', { class: 'newface' }, '새 얼굴'); if (!can() || !L.length) return null; if (n) return el('p', { class: 'row faceplus' }, sign, `구경값 덤 +${n * extra()}코인`);
    return S().fish.some(f => !L.includes(f) && fresh(f)) ? el('p', { class: 'row faceplus muted' }, sign, `새로 놓으면 덤 +${extra()}코인`) : null;
  }
  function morning() { if (!S().shop || level() < 2) return; const n = shown().length; if (n) { const c = 4 + n * 4; S().coin += c; D().help = c; } else D().help = 0; }
  function card(close, redraw) {
    if (S().act < 2) return null; const d = D(), n = level(); return el('div', { class: 'note keep' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, d.name || '이름 없는 가게'), btn('', () => rename(redraw), 'sub mini pen', 'pen')), el('div', { class: 'row', role: 'img', 'aria-label': `${RANK[n]}. 만족한 손님 ${d.ok}명` }, pict('star'), STEP[n + 1] ? el('div', { class: 'grow' }, meter(d.ok, STEP[n + 1])) : null, el('b', {}, STEP[n + 1] ? `${d.ok}/${STEP[n + 1]}` : RANK[n])), d.help ? el('p', { class: 'muted' }, `아침 구경값 +${d.help}코인`) : null, faceRow(), can() && !shown().length ? el('p', { class: 'row' }, pict('tank'), '한 마리 놓으면 손님이 와요') : !can() ? el('p', { class: 'row muted' }, icon('check'), '오늘은 마쳤어요') : btn('손님 맞이하기', () => { if (!shown().length) return toast('진열대에 베타를 한 마리 놓으면 손님이 찾아와요', 3400); if (close() !== false) open(); }, 'wide'));
  }
  return { open, card, morning, name, level, can, wish, match, hits, best, plain, shown, word, ask, why, asked, fresh, greet, again7 };
})();
