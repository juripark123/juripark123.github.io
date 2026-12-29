// 둘째 해 이야기: 옛 사진첩. 이 집에 살던 할아버지가 남긴 사진 넷을 계절마다 하나씩 되살린다
// 조각을 줍고(모험, 마을), 맞추고, 닮은 아이를 보여 주면 옛 사진 옆에 오늘의 사진이 붙고 사진 속 어항을 하나 받는다
// S.album = { got: 조각 0~6, day: 사진을 맞춘 날, f: 사진 속 베타, need, done: [{ f: 닮은 아이, day }], last: 마지막 사진의 베타 }
const Album = (() => {
  const S = () => Core.S, A = () => S().album, SIZE = 6, PAY = 120, PATIENT = 8, ANY = 14;
  const PAGES = [
    { who: 'granny', find: '네 할아버지가 남긴 사진첩이란다.', done: '그래, 꼭 이렇게 헤엄쳤지. 다시 보게 될 줄이야.' },
    { who: 'boat', find: '내 배에 처음 탄 물고기다.', done: '닮았다. 노 젓는 소리에 귀 기울이던 녀석이었지.' },
    { who: 'doctor', find: '내 공책 첫 장의 주인공이라네!', done: '이 모습일세! 공책을 처음부터 다시 읽고 싶군.' },
    { who: 'guest4', find: '겨울밤이면 이 아이를 보러 왔다네.', done: '허허, 오랜 친구를 다시 만난 것 같구먼.' }];
  const open4 = () => Core.year() >= 2, at = () => A() ? A().done.length : 0, page = () => PAGES[at()];
  const ready = () => !!A() && !!page() && S().day - Core.YEAR > at() * 14;      // 계절마다 한 장씩 열린다. 못 마친 장은 다음 계절에도 이어진다
  const canFind = () => ready() && A().got < SIZE;

  // ---------- 규칙 ----------
  function begin() {                                              // 둘째 해의 첫 선물: 축양장과 어항 둘, 사진첩
    if (A() || !open4()) return false; const s = S(); s.album = { got: 0, day: 0, f: null, need: null, done: [], last: null };
    const n = ++s.racks; Core.addTank(n); Core.addTank(n); Core.save(); return true;
  }
  // 조각은 하루에 모험에서 두 개, 마을에서 두 개
  function piece(from) { if (!canFind() || S().today['album' + from]) return 0; S().today['album' + from] = 1; A().got = Math.min(SIZE, A().got + 2); Core.save(); return 2; }
  const folks = () => [...S().fish, ...Aqua.all()];                    // 수족관에 전시한 아이도 보여 줄 수 있다
  const fits = () => { const a = A(); return a && a.day && a.need ? folks().filter(f => !f.family && !Health.sick(f) && Core.matches(f, needNow())) : []; };
  // 여드레가 지나면 꼬리만 닮아도 알아보고, 열나흘이 지나면 누구든 좋다(그 꼬리를 낳을 부모가 떠나도 이야기가 막히지 않게)
  const waited = () => S().day - A().day, needNow = () => waited() >= ANY ? {} : waited() >= PATIENT ? { tail: A().need.tail } : A().need;
  const PLAIN = ['match', 'solid'], KEYS = ['finc', 'pat', 'finp'];
  // 사진 속 모습: 지금은 없지만 집에 있는 아이들에게서 나올 수 있는 꼬리와 무늬. 너무 쉽지도 어렵지도 않은 것을 고르고, 앞 장에 나온 모습은 되풀이하지 않는다
  function choose() {
    const L = S().fish.filter(f => !f.family), best = {}, hit = (P, k, v) => { const o = P[k], q = o.odds.filter(x => String(x.id) === v); return !q.length ? 0 : o.sure ? q.reduce((n, x) => n + x.p, 0) : .2; };
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f') {
      const P = Object.fromEntries(Core.predict(m, f).map(o => [o.k, o]));
      for (const t of Genes.LOCI.tail.a) { const a = hit(P, 'tail', t[0]); if (a) for (const k of KEYS) for (const v of Genes.LOCI[k].a) { if (PLAIN.includes(v[0])) continue; const p = a * hit(P, k, v[0]); if (p > (best[t[0] + '|' + k + '|' + v[0]] || 0)) best[t[0] + '|' + k + '|' + v[0]] = p; } }
    }
    const all = Object.entries(best).map(([id, p]) => { const [t, k, v] = id.split('|'); return { p, need: { tail: t, [k]: v } }; }).filter(x => !folks().some(f => Core.matches(f, x.need)) && !A().done.some(d => Core.matches(d.old, x.need))), good = all.filter(x => x.p >= .06 && x.p <= .5), real = x => L.some(m => m.sex === 'm' && L.some(f => f.sex === 'f' && Core.able(m, f, x.need))), pool = []; for (const x of [...good.sort((a, b) => Math.abs(a.p - .2) - Math.abs(b.p - .2)), ...all.filter(x => !good.includes(x))]) { if (pool.length > 5 || pool.length && !good.includes(x)) break; if (real(x)) pool.push(x); }   // 숨은 유전자 때문에 집의 누구에게서도 안 나오는 모습은 고르지 않는다
    return pool.length ? pool[Math.random() * pool.length | 0].need : { tail: 'veil', finc: 'red' };
  }
  function model() {
    const a = A(); if (a.f) return a.f; a.need = choose(); const f = Genes.random(Math.random, at() % 2 ? 'f' : 'm');
    f.g = { ...Object.fromEntries(Genes.KEYS.map(k => [k, [Core.COMMON[k], Core.COMMON[k]]])), ...Object.fromEntries(Object.entries(a.need).map(([k, v]) => [k, [v, v]])) };
    a.f = Core.slim(Core.dress(f)); Core.save(); return a.f;
  }
  function solve() { A().day = S().day; Core.save(); }
  // 사진 속 아이를 찾는 중인가, 이 아이가 닮았는가. 교배 창과 치어장이 묻는다
  const seeking = () => { const a = A(); return !!a && !!a.day && !!a.need && !!page() && waited() < ANY; }, like = f => seeking() && !f.family && Core.matches(f, needNow());
  function show(f) {                                              // 닮은 아이를 보여 준다. 베타는 그대로 집에 있다. 갓 자란 새끼도 보여 줄 수 있고, 받은 어항에서 살면 된다
    const a = A(), s = S(); if (!fits().includes(f) && !(s.opened && s.opened.kids.includes(f) && like(f))) return null; a.done.push({ f: Core.slim(f), old: a.f, day: s.day }); Object.assign(a, { got: 0, day: 0, f: null, need: null });
    const who = PAGES[at() - 1].who; Core.love(f, 3); s.coin += PAY; s.vital += 8; s.friend[who] = (s.friend[who] || 0) + 2; Core.addTank(); Core.save(); return { coin: PAY, who, end: at() === PAGES.length };
  }

  // ---------- 그림 ----------
  // 물가에 선 사람과 어항 속 베타. 옛 사진은 갈색으로 바랜다
  const alive = f => Core.dress({ ...f }, { x: f.x, temper: f.temper || 'calm' });
  function photo(c, folk, f, old) {
    const W = c.width, H = c.height, g = c.getContext('2d'), px = View.style === 'px'; g.save(); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = !px;
    View.water('tank')(g, W, H); g.fillStyle = 'rgba(255,246,222,.28)'; g.fillRect(0, 0, W, H);
    const n = folk.length, tall = n > 1 ? H * .6 : H * .9; folk.forEach((id, i) => World.put(g, id, n > 1 ? W * (i + .6) / (n + .2) : W * .2, H * 1.03, tall, 0, n > 1 && i > n / 2 ? -1 : 1));
    if (f) { const w = Math.round(n > 1 ? W * .46 : W * .6), h = Math.round(w * .76); g.drawImage(View.snap(alive(f), w, h, { flare: .8 }), n > 1 ? (W - w) / 2 : W * .37, n > 1 ? -H * .04 : H * .08, w, h); }
    if (old) { g.globalCompositeOperation = 'color'; g.fillStyle = '#b08a58'; g.globalAlpha = .82; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const v = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .66); v.addColorStop(0, 'rgba(90,58,24,0)'); v.addColorStop(1, 'rgba(90,58,24,.38)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
    g.restore();
  }
  // 사람 그림이 늦게 오면 그때 다시 그린다
  function frame(folk, f, old, w = 300, h = 222, label = '') {
    const c = el('canvas', { width: w * 2, height: h * 2, role: 'img', 'aria-label': label }), draw = () => photo(c, folk, f, old); draw(); let n = 0; const t = setInterval(() => { if (++n > 8 || n > 1 && !c.isConnected) return clearInterval(t); draw(); c.onlate && c.onlate(); }, 450); return el('span', { class: 'shot' + (old ? ' old' : '') }, c);
  }

  // ---------- 화면 ----------
  // 새해 선물을 이레가 지나도록 안 열면 할머니가 아침에 직접 가져온다(한 해 내내 "오늘" 줄의 한 자리를 차지했다)
  const late = () => !open4() || S().act < 4 || A() || S().day - Core.YEAR <= 7 ? null : new Promise(ok => gift(ok));
  function gift(then) {
    if (!begin()) return A() && book(); Sound.big();
    const p = sheet('새해 선물', [World.portrait('granny', `"${PAGES[0].find}"`), el('div', { class: 'tiles c2 mid' }, Easy.loot('rack', '축양장', null), Easy.loot('tank', '어항', '+2', 1)), el('div', { class: 'albumcover' }, PAGES.map(() => el('i', {}, '?')))], { ic: 'gift', foot: [btn('사진첩 받기', () => p.close(), 'wide')], onclose: () => { window.place === 'village' ? World.village() : Home.ui(); toast('모험과 마을에서 사진 조각을 찾아요', 3600); typeof then === 'function' && then(); } });
  }
  // 여섯 조각 맞추기: 두 조각을 차례로 누르거나 끌어다 놓으면 자리를 바꾼다
  function puzzle() {
    const f = model(), w = 300, h = 222, src = el('canvas', { width: w * 2, height: h * 2 }), cw = w * 2 / 3, ch = h; let order = [0, 1, 2, 3, 4, 5], on = -1, over = false, from = -1;
    const draw = () => photo(src, [page().who], f, 1); draw(); do { for (let i = 5; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; } } while (order.some((x, i) => x === i));
    const cells = order.map((_, i) => { const c = el('canvas', { width: cw, height: ch, 'data-i': i }); return el('button', { type: 'button', 'aria-label': `${i + 1}번째 자리` }, c); }), box = el('div', { class: 'jig' }, cells);
    const paint = () => cells.forEach((b, i) => { const g = b.firstChild.getContext('2d'), k = order[i]; g.clearRect(0, 0, cw, ch); g.drawImage(src, k % 3 * cw, (k / 3 | 0) * ch, cw, ch, 0, 0, cw, ch); b.setAttribute('aria-pressed', String(on === i)); b.classList.toggle('ok', k === i); });
    const swap = (a, b) => { if (order[a] === a || order[b] === b) return; [order[a], order[b]] = [order[b], order[a]]; on = -1; Sound.pop(); if (order[a] === a || order[b] === b) Sound.good(); paint(); if (order.every((x, i) => x === i)) { over = true; box.classList.add('done'); Sound.big(); solve(); setTimeout(() => { p.close(); want(); }, 1100); } };
    const spot = e => { const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest('.jig button'); return b ? cells.indexOf(b) : -1; };
    box.onpointerdown = e => { if (over) return; from = spot(e); if (from >= 0 && order[from] === from) from = -1; if (from >= 0 && box.setPointerCapture) try { box.setPointerCapture(e.pointerId); } catch (x) {} };
    box.onpointerup = e => { if (over || from < 0) return; const i = spot(e), a = from; from = -1; if (i < 0) return; if (i !== a) return swap(a, i); if (on >= 0 && on !== i) return swap(on, i); on = on === i ? -1 : i; Sound.tap(); paint(); };
    const p = sheet('사진 맞추기', [box, el('p', { class: 'muted center' }, '두 조각을 눌러 바꿔요. 제자리에 가면 딱 붙어요')], { onclose: () => { clearInterval(t); Home.ui(); } }); let n = 0; const t = setInterval(() => { if (++n > 8) return clearInterval(t); draw(); paint(); }, 450); paint();
  }
  // 사진 속 아이와 닮은 아이를 기다린다
  function want() {
    const q = page(), a = A(), L = fits(), need = needNow(), b = L.length ? null : Aqua.pairFor(need);
    const p = sheet('옛 사진과 닮은 아이', [el('div', { class: 'shots one' }, frame([q.who], a.f, 1, 260, 180)), el('div', { class: 'traits' }, Easy.wants(need)), waited() >= ANY ? null : el('b', { class: 'center' }, called(need)), el('p', { class: 'center' }, waited() >= ANY ? '이제 마음에 드는 아이면 누구든 좋아요' : waited() >= PATIENT ? '꼬리만 닮아도 좋아요' : L.length ? '옛 사진과 같은 자리에서 찍어요' : Core.penFree() ? '닮은 아이가 태어나면 보여 주세요' : Core.stage() === 3 || S().opened ? '다 자란 새끼들부터 만나 봐요' : '치어가 다 자라면 알맞은 짝을 알려 드려요'), prize()],
      { ic: 'star', foot: [L.length ? btn('사진 찍기', () => { const go = f => { p.close(); pose(f); }; L.length === 1 ? go(L[0]) : World.pickFish('누가 닮았나요', L, go); }, 'wide', 'camera') : b ? btn('닮은 새끼가 나올 짝 보기', () => { p.close(); Home.breedOpen(b); }, 'wide') : S().nursery || S().opened ? btn('치어장 가기', () => { p.close(); S().opened || Core.stage() === 3 ? Nursery.reveal() : Nursery.open(); }, 'wide') : btn('좋아요', () => p.close(), 'sub wide')], onclose: () => Home.ui() }); BookArt.watch(p.box);
  }
  const OF = { finc: ' 지느러미', finp: ' 지느러미', pat: ' 무늬' }, called = need => Object.entries(need).map(([k, v]) => Genes.seen(k, v) + (OF[k] || '')).join(', ');
  // 교배 창과 치어장의 작은 줄. 누르면 옛 사진과 닮아야 할 모습, 보여 주면 받는 것이 나온다. b: 더 알맞은 짝
  const line = (text, small, b, set) => el('button', { type: 'button', class: 'bchip memo', onclick: () => { Sound.tap(); about(small, b, set); } }, bit(26), el('span', {}, text), icon('right'));
  const prize = () => el('div', { class: 'tiles c2 mid' }, Easy.loot('coin', null, `+${PAY}`), Easy.loot('tank', '사진 속 어항', '+1', 1));
  function about(small, b, set) {
    const p = sheet('옛 사진과 닮은 아이', [el('div', { class: 'shots one' }, frame([page().who], A().f, 1, 230, 160, '옛 사진')), el('b', { class: 'center' }, called(needNow())), small ? el('p', { class: 'center' }, small) : null, el('p', { class: 'center muted' }, '닮은 아이가 태어나 보여 주면 받아요'), prize()],
      { ic: 'camera2', foot: [b ? btn('나올 수 있는 짝으로 바꾸기', () => { p.close(); set(b.m, b.f); }, 'wide') : btn('좋아요', () => p.close(), 'sub wide')] });
  }
  // 교배 창의 한 줄: 이 짝에게서 사진 속 아이가 나올까. 안 나올 짝이면 알맞은 짝으로 바꿔 준다
  function hope(m, f, set) {
    if (!seeking() || m.family || f.family) return null; const need = needNow(), o = Aqua.odds(m, f, need), q = o.p > 0 && o.sure ? null : Aqua.pairFor(need), b = q && !(q.m === m && q.f === f) ? q : null, yes = o.p > 0 && (o.sure || q && !b), n = Math.max(1, Math.round((1 - (1 - o.p) ** 8) * 100));
    return yes ? line('옛 사진과 닮은 아이가 나올 수 있어요', o.sure ? `이 짝의 새끼 가운데 ${n}%쯤 나와요` : '이 짝에게서 나올 수 있어요') : o.p > 0 && !b ? line('옛 사진과 닮은 아이가 나올지도 몰라요', '숨은 모습을 아직 몰라서 확실하지 않아요') : b ? line('옛 사진과 닮은 아이가 나올 짝 보기', o.p > 0 ? '지금 짝은 숨은 모습을 몰라서 확실하지 않아요' : '지금 짝에게서는 나오기 어려워요', b, set) : null;
  }
  // 치어장의 한 줄: 자라는 동안에는 무엇을 기다리는지, 다 자라면 닮은 아이가 있는지
  const wait = kids => !seeking() ? null : line(!kids ? '옛 사진과 닮은 아이가 있을까요?' : kids.some(like) ? '옛 사진과 닮은 아이가 있어요!' : '이번에는 옛 사진과 닮은 아이가 없어요', !kids ? '다 자라면 알려 드려요' : kids.some(like) ? '사진 표시가 있는 아이를 눌러 보세요' : '다음 새끼들을 기다려요');
  const mark = k => like(k) ? el('span', { class: 'memomark', role: 'img', 'aria-label': '옛 사진과 닮았어요' }, bit(26)) : null;
  const pair = i => { const d = A().done[i]; return el('div', { class: 'shots' }, frame([PAGES[i].who], d.old, 1, 200, 156, '옛 사진'), frame([PAGES[i].who], d.f, 0, 200, 156, nameOfFish(d.f))); };
  // 닮은 아이를 옛 사진과 같은 자리에서 찍는다. 그만두면 아무것도 바뀌지 않는다
  const pose = (f, then) => Meet.shoot({ who: page().who, old: A().f, f, pic: el('div', { class: 'shots one' }, frame([page().who], A().f, 1, 230, 170, '옛 사진')) }, () => reveal(show(f), f, then));
  function reveal(r, f, then = () => Home.ui()) {
    if (!r) return; Sound.big(); Easy.hearts && window.place === 'tank' && Easy.hearts(5);
    sheet('그때와 지금', [pair(at() - 1), World.portrait(r.who, `"${PAGES[at() - 1].done}"`), el('div', { class: 'tiles c2 mid' }, Easy.loot('coin', null, `+${r.coin}`), Easy.loot('tank', '사진 속 어항', '+1', 1))], { tap: 1, onclose: () => r.end ? finale(then) : then() });
  }
  // 빈 다섯째 장: 넷과 나, 가장 아끼는 베타가 함께 찍는다
  function finale(then = () => Home.ui()) {
    const s = S(), a = A(), star = [...s.fish].sort((x, y) => y.love - x.love)[0]; if (!a.last) { a.last = Core.slim(star); s.coin += 500; s.vital += 15; s.invites++; Core.save(); }
    Sound.big(); sheet('마지막 장', [last(), World.portrait('granny', '"빈 장은 네 것이었구나. 이제 이 집은 네 집이란다."'), el('div', { class: 'tiles c2 mid' }, Easy.loot('coin', null, '+500'), Easy.loot('invite', '초대장', '+1', 1))], { full: true, onclose: () => then() });
  }
  const last = () => el('div', { class: 'shots one' }, frame(['guest4', 'boat', 'hero', 'granny', 'doctor'], A().last, 0, 330, 250, '모두 함께 찍은 사진'));
  const book = () => Book.open('photo', 'old');
  // 도감의 사진첩에 들어가는 옛 사진. shut: 도감 창을 닫는다
  function pages(shut) {
    const a = A(), n = at(), wait = ready() ? null : page() && `${Core.SEASONS[n]}에 다음 장이 열려요`;
    return [a.last ? last() : null, !page() ? null : wait ? el('p', { class: 'center muted' }, wait) : a.day ? el('div', { class: 'shots one' }, frame([page().who], a.f, 1, 260, 180)) : el('div', { class: 'note bits', 'aria-label': `사진 조각 ${a.got} / ${SIZE}` }, el('div', { class: 'jig small' }, Array.from({ length: SIZE }, (_, i) => el('i', { class: i < a.got ? 'on' : '' }))), el('p', {}, a.got < SIZE ? '모험과 마을에서 조각을 찾아요' : '조각을 다 모았어요')), canFind() || !ready() ? null : btn(a.day ? '닮은 아이 찾기' : '사진 맞추기', () => { shut(); a.day ? want() : puzzle(); }, 'wide'), a.done.map((_, i) => pair(i)).reverse()];
  }
  // "오늘" 줄. 지금 할 수 있는 것이 있을 때만 보인다
  function todo() {
    if (!open4() || S().act < 4) return null; if (!A()) return { pic: 'gift', name: '새해 선물 열기', fn: gift, why: 'star' }; if (!ready()) return null; const a = A();
    if (a.got < SIZE) return !S().today.albumtown ? { pic: 'camera2', name: `사진 조각 찾기 ${a.got}/${SIZE}`, fn: () => a.got >= SIZE ? puzzle() : S().today.albumtown ? toast('오늘 마을에서는 다 주웠어요. 모험에도 있어요') : window.place === 'village' ? toast('마을 어딘가에 반짝이는 사진 조각이 있어요') : World.village(), why: 'village' } : null;
    if (!a.day) return { pic: 'camera2', name: '사진 맞추기', fn: puzzle, why: 'star' };
    return fits().length ? { pic: 'camera2', name: '옛 사진처럼 다시 찍기', fn: want, why: 'star' } : mateable() ? { pic: 'camera2', name: '옛 사진과 닮은 새끼 교배하기', fn: want, why: 'breed' } : null;
  }
  let memo = {}; function mateable() { const s = S(), k = [s.day, s.fish.length, !!s.nursery, !!s.opened, at()].join(); if (memo.k !== k) memo = { k, v: Core.penFree() && !!Aqua.pairFor(needNow()) }; return memo.v; }
  const row = go => A() ? go(bit(44), '사진첩', book, { full: `옛 사진첩 ${at()} / ${PAGES.length}`, badge: `${at()}/${PAGES.length}` }) : null;
  // 마을에 떨어진 조각 그림
  function bit(n = 34) { const c = el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g = c.getContext('2d'); g.scale(n / 17, n / 17); g.translate(17, 17); g.rotate(-.22); g.fillStyle = '#fffaf0'; g.strokeStyle = '#6b4f2c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12, -10); g.lineTo(11, -10); g.lineTo(8, -3); g.lineTo(12, 3); g.lineTo(7, 11); g.lineTo(-12, 11); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c9a26c'; g.beginPath(); g.moveTo(-9, -7); g.lineTo(7, -7); g.lineTo(5, -2); g.lineTo(8, 3); g.lineTo(5, 7); g.lineTo(-9, 7); g.fill(); g.fillStyle = '#7d5a30'; g.beginPath(); g.ellipse(-3, 0, 4.2, 2.3, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(6, -4); g.lineTo(6, 4); g.fill(); return c; }
  return { PAGES, SIZE, begin, piece, canFind, fits, needNow, choose, model, solve, show, seeking, like, hope, wait, mark, pose, reveal, todo, late, row, book, pages, gift, puzzle, want, finale, bit, ready, at };
})();
