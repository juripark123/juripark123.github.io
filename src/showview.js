// 베타 쇼 화면. 색, 몸가짐, 지느러미 세 심사를 직접 하고 리본을 받는다. 심사마다 놀이가 둘이고(show.js KINDS) 쇼마다 바뀐다. 규칙은 show.js
const Show = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wait = ms => new Promise(r => setTimeout(r, ms));
  // 심사위원: 이름과 한마디 셋(훌륭할 때, 괜찮을 때, 아쉬울 때). 그림은 art/flow/people/wc-이름.webp
  const JUDGE = {
    doctor: ['', '흠잡을 데 없군!', '꽤 좋군', '다음을 기대하지'], granny: ['', '어쩜 이리 고울까', '보기 좋구나', '천천히 하렴'], boat: ['', '이야, 시원하군!', '제법인데', '한 번 더 해 보게'],
    tea: ['연꽃 마을 찻집 어른', '차향처럼 그윽하오', '은은하니 좋소', '서두르지 마시오'], photo: ['떠돌이 사진가', '완벽한 한 장!', '예쁘게 나왔어요', '앗, 살짝 아쉽다'], diver: ['바닷마을 해녀', '물을 아는 아이네!', '잘한다, 잘해', '숨 한번 고르자'],
    curator: ['물빛 전시관 관장', '전시하고 싶네요', '좋은 점수예요', '조금 더 볼게요'], master: ['태국 베타 명인', '참 훌륭한 베타요', '잘 길렀소', '더 친해져 보시오'], smith: ['어항 공방 아저씨', '유리보다 반짝여!', '허허, 좋구먼', '다시 닦아 보세'],
    elder: ['큰 쇼 심사장', '오늘 최고군요', '훌륭합니다', '아쉽군요'], scholar: ['달밤의 학자', '별처럼 빛나는군요', '기록해 두지요', '더 지켜볼게요'], genius: ['꼬마 베타 박사', '이건 연구감이야!', '음, 합격!', '관찰이 더 필요해'] };
  const OLD = ['doctor', 'granny', 'boat'], PART = ['색', '몸가짐', '지느러미'], judgeName = id => JUDGE[id][0] || World.person(id).name, line = (id, m) => JUDGE[id][m <= 0 ? 1 : m <= 5 ? 2 : 3];
  // 그림이 아직 없거나 못 받으면 그 자리의 마을 사람이 대신 나온다
  const judgePic = (id, i) => { const im = el('img', { src: `art/flow/people/${View.style}-${id}.webp`, alt: judgeName(id), draggable: 'false' }); im.onerror = () => { im.onerror = null; if (G && G.bench && G.bench[i] === id) G.bench[i] = OLD[i]; im.src = `art/flow/people/${View.style}-${OLD[i]}.webp`; }; return im; };
  const CLOTH = [['쪽빛', '#33588a'], ['이끼', '#6c8553'], ['크림', '#f0e4c8'], ['먹색', '#3d4247'], ['살구', '#eab08a'], ['자두', '#74486a'], ['하늘', '#a9cfdc'], ['벽돌', '#a95a43']];
  let G = null;                                                   // 지금 하고 있는 쇼

  // ---------- 접수 ----------
  const when = () => { const n = Contest.next(S().day); return n ? n === 1 ? '내일' : `${n}일 뒤` : '오늘'; };
  function open() {
    const s = S(), on = Contest.isDay(s.day), done = s.today.show, free = !on || done, D = Contest.data(), L = Contest.today(s.day), big = on && !done && Contest.last(s.day), K = Contest.kinds(s.day); L.concat(big ? Contest.GRAND : []).forEach(d => { const i = d.id === 'grand' ? 3 : Contest.level(d.id); i && warm(i); });
    if (big) L.unshift(Contest.GRAND); else if (free) L.push(...Contest.DIVS.filter(d => !L.includes(d)));   // 연습은 다른 날 열리는 부문도 할 수 있다
    const playOf = (d, F) => d.id === 'wild' ? '건강 보기' : d.id === 'grand' ? '' : DivShow.of(d) ? DivShow.NAME[d.id] : ['거울 앞에서', '사진 찍기'][K[2]];
    const go = L.map(d => ({ d, F: s.fish.filter(f => Contest.can(f, d)) })).filter(x => x.F.length), ready = (d, F) => free || F.some(f => Contest.close(f, d)), first = (d, F) => { const L = F.filter(f => Contest.close(f, d)); return d.id === 'solid' && L.find(f => Genes.oneColor(f)) || L[0] || F[0]; }, p = sheet('베타 쇼', [
      el('div', { class: 'note dayline' }, pict(free ? 'cal' : 'show'), el('b', {}, done ? '오늘 다녀왔어요' : on ? '오늘이에요!' : when()), free ? el('span', { class: 'muted' }, '지금은 연습') : el('span', { class: 'muted' }, '나가기만 해도'), !free && ribbon(3, 36)),
      Contest.novice() && Core.S.day < 15 ? null : BreederView.row(() => p.close()),
      el('p', { class: 'row showkinds', 'aria-label': '이번 심사' }, el('small', {}, '심사'), K.map((k, i) => el('span', { class: 'chip' }, i > 1 ? '부문 춤' : Contest.KIND[i][k])), free ? null : el('span', { class: 'showpep', role: 'img', 'aria-label': '먹이, 물갈이, 놀기. 오늘 돌본 만큼 쇼에서 힘이 나요' }, el('small', {}, '돌봄'), ['feed', 'water', 'play'].map((ic, i) => el('i', { class: `pict p-${ic}${s.fish.some(f => Contest.ready(f)[i]) ? '' : ' no'}` })))),
      big && !s.fish.some(f => Contest.proud(f)) ? el('p', { class: 'center muted' }, '올해의 베타 : 올해 금이나 은 리본을 받은 아이만 나가요') : null,   // 아침에 알린 날이니 까닭을 부문보다 먼저 말한다
      go.length ? el('h3', { class: 'showask' }, free ? '어느 부문을 연습할까요?' : '어느 부문에 나갈까요?') : null,
      go.length ? el('div', { class: 'two', style: go.length === 1 ? 'grid-template-columns:minmax(0,210px);justify-content:center' : null }, go.map(({ d, F }) => { const b = D.best[d.id], lv = Contest.level(d.id); return el('button', { class: 'fishcard showcard' + (d.id === 'grand' ? ' grand' : ''), 'aria-label': `${d.name}${free ? ' 연습' : ''}. ${d.text}${free ? '' : `. 상대: ${Contest.LEVEL[lv]}`}`, onclick: () => { Sound.tap(); if (F.length < 2 && !ready(d, F)) return shyOf(F[0], d); p.close(); F.length > 1 ? pick(d, free) : enter(d, F[0], free); } }, el('b', {}, d.name.replace(' 부문', '')), playOf(d, F) ? el('small', { class: 'showplay' }, playOf(d, F)) : null, el('div', { class: 'tank' }, View.picture(first(d, F), ...(d.id === 'grand' ? [330, 150] : [160, 112]), { flare: .8, later: 1 }), el('span', { class: 'showwho' }, F.length > 1 ? (n => n > 1 ? `${n}마리 중 고르기` : '나갈 아이 고르기')(free ? F.length : F.filter(f => Contest.close(f, d)).length) : !ready(d, F) ? `${F[0].name || '이 아이와'} 더 친해지기` : F[0].name ? `${josa(F[0].name, '이', '가')} 나가요` : '이 아이가 나가요')), ready(d, F) ? null : needRow(d), b == null ? null : ribbon(b, 44), free ? null : el('span', { class: 'showfoe' }, el('small', {}, '상대'), Easy.pips(lv + 1, 3, 'star'))); })) : el('p', { class: 'center muted' }, '나갈 수 있는 베타가 아직 없어요'),
      !free && heirs().length ? el('p', { class: 'row showheir' }, ribbon(0, 30), '금 리본 베타의 새끼가 또 받으면 대가 이어져요') : null,
      WildShow.met() && !WildShow.owned() ? el('p', { class: 'center muted' }, '모험에서 야생 종을 데려오면 야생 부문도 열려요') : null,
      el('div', { class: 'row two2' }, btn('올해 순위', league, 'sub'), btn('리본 모음', shelf, 'sub'))]);
  }
  // 야생 부문에서 함께 나갈 짝이 있으면 혼자인지 한 쌍인지 묻는다
  function enter(d, f, practice) { const L = d.id === 'wild' ? WildShow.mates(f, d, practice) : []; L.length ? WildShow.ask(f, L, m => start(d, f, practice, m ? { mate: m } : {})) : start(d, f, practice); }
  // 아직 덜 친한 아이: 필요한 하트를 보여 준다
  const needRow = d => Contest.novice() ? el('span', { class: 'needlove', role: 'img', 'aria-label': '처음에는 하트 반 칸이면 나가요' }, el('span', { class: 'love' }, el('i', { style: '--v:50%' }, icon('heart'), icon('heart')))) : el('span', { class: 'needlove', role: 'img', 'aria-label': `하트 ${Contest.needs(d)}개가 필요해요` }, Array.from({ length: Contest.needs(d) }, () => icon('heart')));
  // 덜 친한 아이를 고르면: 얼마나 남았는지 보여 주고, 친해지러 바로 데려간다. 오늘 쓰다듬을 만큼 다 했으면 놀이로, 그것도 다 했으면 연습으로
  const need = d => Contest.novice() ? 6 : Contest.needs(d) * 12, left = f => f.loveDay && f.loveDay[0] === S().day ? 5 - f.loveDay[1] : 5, warmth = (f, d) => el('span', { class: 'meter' }, el('i', { style: `width:${clamp((f.love || 0) / need(d), .03, 1) * 100}%` }));
  function shyOf(f, d) {
    const pet = left(f) > 0, play = !pet && (S().today.rhythm || 0) < 3, name = nameOfFish(f), go = then => { p.close(); S().today.want = [f.id, d.id]; Core.save(); Tanks.visit(f); then(); };
    const p = sheet('조금 더 친해져요', [el('div', { class: 'tank' }, View.picture(f, 300, 170)), el('div', { class: 'row warmrow' }, icon('heart'), warmth(f, d), needRow(d)), el('p', { class: 'center' }, pet ? `${josa(name, '을', '를')} 쓰다듬으면 하트가 차요` : play ? '오늘은 실컷 쓰다듬었어요. 리듬 헤엄을 하면 하트가 더 차요' : '오늘은 많이 친해졌어요. 다음 쇼에서 만나요')],
      { foot: [btn('연습하기', () => { sheets.slice().forEach(q => q.close()); start(d, f, true); }, pet || play ? 'sub' : 'wide'), pet ? btn('쓰다듬으러 가기', () => go(() => toast(`${josa(name, '을', '를')} 톡톡 쓰다듬어 주세요`))) : play ? btn('리듬 헤엄 하러 가기', () => go(Home.playOpen)) : null].filter(Boolean) });
  }
  // 친해지러 간 어항 위의 알림: 얼마나 남았는지, 다 차면 바로 쇼로
  function chip(f) {
    const w = S().today.want; if (!w || !f || w[0] !== f.id || S().today.show || S().slot > 2 || !Contest.isDay(S().day)) return null; const d = Contest.div(w[1]); if (!d || !Contest.can(f, d)) return null; const ok = Contest.close(f, d);
    return el('div', { class: 'tray wantchip', style: 'top:calc(122px + env(safe-area-inset-top));bottom:auto;pointer-events:none' }, ok ? el('button', { style: 'pointer-events:auto', onclick: () => { Sound.tap(); enter(d, f, false); } }, pict('show'), '쇼에 나가요', icon('right')) : el('span', { class: 'chip', role: 'img', 'aria-label': `쇼까지 친밀도 ${f.love} / ${need(d)}` }, pict('show'), left(f) > 0 ? '쓰다듬으면' : '쇼까지', warmth(f, d), icon('heart')));
  }
  function pick(d, practice) {
    const okay = f => practice || Contest.close(f, d), L = S().fish.filter(f => Contest.can(f, d)).sort((a, b) => okay(b) - okay(a) || (d.id === 'solid' ? !!Genes.oneColor(b) - !!Genes.oneColor(a) : 0) || (practice ? 0 : b.love - a.love)), p = sheet('누구와 나갈까요', [el('p', { class: 'center muted' }, `${d.name} : ${d.text}`), practice || L.every(okay) ? null : el('p', { class: 'row', style: 'justify-content:center' }, needRow(d), L.some(okay) ? '하트가 이만큼 차야 나가요' : '차면 나가요. 누구와 친해질까요?'), Sift.grid(L, f => { const c = fishCard(f, { sub: L.length > 6 ? nameOfFish(f) : Core.breedName(f), onclick: () => { if (!okay(f)) return shyOf(f, d); p.close(); enter(d, f, practice); } }); c.append(Easy.love(f)); const up = Contest.house(f).length, won = Contest.champs()[f.id]; if (won || up) c.append(el('span', { class: 'heir' + (won ? '' : ' yet') }, ribbon(0, 22), won ? up ? `${up + 1}대째` : null : `${up + 1}대째 도전`)); if (!okay(f)) c.classList.add('notyet'); return c; }, { first: '나갈 수 있는 순' })], { full: true });
  }
  // 올해 순위: 쇼마다 받은 점수를 한 해 동안 모은다
  function league() {
    const L = Contest.league(), top = Math.max(1, L[0].n), n = 52 - ((S().day - 1) % 56 + 1), w = L.findIndex(x => x.who === 'me');
    sheet('올해 순위', [el('p', { class: 'row muted' }, pict('cal'), n < 0 || !n && S().today.show ? '올해 쇼는 끝났어요. 봄에 새로 시작해요' : n ? `올해의 베타까지 ${n}일` : '오늘 올해의 베타를 뽑아요'), n < 0 || !n && S().today.show ? null : el('p', { class: 'row', style: 'flex-wrap:nowrap' }, Easy.decor('crown', 34), el('span', {}, '올해의 베타에 나가고 여기서 1등이면 왕관을 받아요')), L.map((x, i) => el('div', { class: 'showrow' + (i === w ? ' me' : '') }, el('b', {}, `${i + 1}`), x.who === 'me' ? Hero.view({ w: 40, h: 44, tall: 40, act: 'idle', style: View.style, look: S().look, still: true }) : Easy.face(x.who, 40), el('span', { class: 'grow' }, el('b', {}, x.who === 'me' ? '나' : World.person(x.who).name), el('span', { class: 'meter' }, el('i', { style: `width:${x.n / top * 100}%` }))), el('b', {}, `${x.n}`)))]);
  }
  function shelf() {
    const D = Contest.data(), n = Contest.DIVS.filter(d => D.best[d.id] === 0).length;
    sheet('리본 모음', [el('div', { class: 'row' }, ribbon(0, 40), el('div', { class: 'grow' }, meter(n, Contest.DIVS.length)), el('b', {}, `${n}/${Contest.DIVS.length}`)), el('div', { class: 'grid' }, Contest.DIVS.map(d => { const b = D.best[d.id]; return el('div', { class: 'fishcard showcell', style: b == null ? 'opacity:.6' : '' }, ribbon(b == null ? -1 : b, 58), el('b', {}, d.name.replace(' 부문', ''))); })),
      houseNote(),
      (D.crown || []).length ? [el('h3', {}, '올해의 베타'), D.crown.map(x => el('div', { class: 'row' }, Easy.decor('crown', 40), el('span', { class: 'grow' }, el('b', {}, x.name), ` · ${x.year}년째`)))] : null,
      D.log.length ? [el('h3', {}, '지난 쇼'), D.log.slice(0, 10).map(x => el('div', { class: 'row' }, ribbon(x.rank, 34), el('span', { class: 'grow' }, `${Contest.date(x.day)} ${Contest.div(x.div).name}`, el('br'), el('small', { class: 'muted' }, x.name + (x.star ? ' · 오늘의 최고 베타' : '')))))] : null], { full: true });
  }
  // 금 리본 집안: 부모부터 아이까지 금 리본을 받은 아이들을 왼쪽부터 늘어놓는다
  const oldSelf = id => Core.byId(id) || (g => Core.dress({ ...g }, { x: g.x || { wild: [0, 0], nov: [0, 0] }, cared: S().day, name: g.name }))(Contest.champs()[id].g);
  const family = ids => el('div', { class: 'showhouse', role: 'img', 'aria-label': `${ids.length}대째 금 리본 집안` }, ids.slice(-4).flatMap((id, i) => { const f = oldSelf(id); return [i ? icon('right') : null, el('span', {}, el('span', { class: 'tank' }, View.picture(f, 72, 54), el('i', {}, ribbon(0, 24))), el('small', {}, nameOfFish(f)))]; }).filter(Boolean));
  const heirs = () => S().fish.filter(f => !Contest.champs()[f.id] && Contest.house(f).length);
  function houseNote() { const L = Contest.lines()[0]; return L ? el('div', { class: 'note' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, '금 리본 집안'), el('b', {}, `${L.length}대째`)), family(L), el('small', { class: 'muted' }, '금 리본을 받은 아이의 새끼도 금 리본을 받으면 대가 이어져요')) : null; }
  // 리본. rank 0 금, 1 은, 2 동, 3 참가, -1 아직 없음
  function ribbon(rank, n) {
    const q = n * 2, c = el('canvas', { width: q, height: q, class: 'rib', style: `width:${n}px;height:${n}px`, role: 'img', 'aria-label': rank < 0 ? '아직 받지 않은 리본' : Contest.RIBBON[rank] + ' 리본' }), g = c.getContext('2d'), u = q / 100, [a, b] = [['#e8b43c', '#b47a16'], ['#c9d2d6', '#8b989f'], ['#cf8a55', '#97562c'], ['#86b9a4', '#4b806c']][rank] || ['#e6dec9', '#c4baa0'], ink = 'rgba(70,52,38,.7)';
    if (rank >= 0 && !Pics.load(View.style).bad) { c.width = c.height = n * 2; return Scenes.late(c, g => { g.translate(n, n); Pics.draw(g, ['gold', 'silver', 'bronze', 'plain'][rank], n * 1.94); }); }
    g.scale(u, u); g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = ink; g.fillStyle = b;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50 + s * 4, 52); g.lineTo(50 + s * 30, 92); g.lineTo(50 + s * 17, 88); g.lineTo(50 + s * 10, 98); g.lineTo(50 - s * 6, 60); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); for (let i = 0; i <= 96; i++) { const t = i / 96 * TAU, r = 35 + 3.5 * Math.cos(t * 12); g.lineTo(50 + Math.cos(t) * r, 40 + Math.sin(t) * r); } g.closePath(); g.fillStyle = a; g.fill(); g.stroke();
    g.lineWidth = 1; g.strokeStyle = b; for (let i = 0; i < 24; i++) { const t = i / 24 * TAU; g.beginPath(); g.moveTo(50 + Math.cos(t) * 23, 40 + Math.sin(t) * 23); g.lineTo(50 + Math.cos(t) * 33, 40 + Math.sin(t) * 33); g.stroke(); }
    g.beginPath(); g.arc(50, 40, 21, 0, TAU); g.fillStyle = '#fff8e8'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = b; g.stroke();
    if (rank >= 0) { g.fillStyle = b; g.beginPath(); g.ellipse(54, 40, 9, 5.5, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(47, 40); g.quadraticCurveTo(38, 29, 35, 36); g.lineTo(35, 45); g.quadraticCurveTo(39, 51, 47, 40); g.fill(); } return c;
  }

  // ---------- 무대 ----------
  // opt: { others: [{ who, f, marks, owner }], done(결과), kinds } 정해진 상대와 나란히 나간다. 상과 하루 칸을 쓰지 않는다
  function start(d, f, practice, opt = {}) {
    if (opt.others) practice = true;
    World.leave(); window.place = 'show'; const lv = opt.drill ? opt.drill.lv : opt.others ? 0 : Contest.level(d.id); G = { d, f, practice, opt, lv, place: d.id === 'grand' ? 3 : lv, bench: Contest.bench(d.id === 'grand' ? 3 : lv, S().day), kinds: opt.kinds || Contest.kinds(S().day), pep: Contest.pep(f), marks: { color: 0, swim: 0, flare: 0, care: Math.max(Contest.care(f), opt.mate ? Contest.care(opt.mate) : 0), trick: 0, ...(opt.mate ? { pair: Contest.PAIR } : null) }, solo: practice && !opt.others, others: opt.others || (practice ? [] : Contest.rivals(d, lv)), cloth: CLOTH[2][1], dead: false };
    stage.foods = []; stage.other = null; stage.goal = null; stage.hungry = 0; stage.flaring = 0; stage.air = 0; stage.floor = 0; stage.home = null; stage.follow = false; stage.hideMe = 0; stage.shade = ''; if (stage.me) stage.me.strike = null; stage.items = []; stage.zoom = .6; stage.stageOf = 3; stage.cam = [0, 0]; stage.on = {}; stage.wander = true; stage.rest = null; stage.put(f); $('#stage').style.visibility = '';
    layout(); stage.me.x = stage.w * .5; stage.me.y = stage.h * .5; Sound.ambient(G.place === 3 ? 'festival' : 'show'); Sound.good(); opt.drill ? opt.drill.go(kit()) : opening();
  }
  function layout() {
    const box = $('#scene'), W = box.clientWidth, H = box.clientHeight, k = Math.min(1.5, devicePixelRatio || 1), d = k, t = G.t = Wide.showtank(W, H) || { x: Math.round(W * .045), y: Math.round(H * .385), w: Math.round(W * .91), h: Math.round(H * .345) }, c = el('canvas', { width: Math.round(W * d), height: Math.round(H * d), style: `width:${W}px;height:${H}px` }); G.size = W + 'x' + H;
    Scenes.late(c, g => { g.scale(d, d); venue(g, W, H, G ? G.place : 0); bunting(g, W, H); });
    box.replaceChildren(c);
    G.judges = G.bench.map((id, i) => { const jh = Math.round(H * .31), jw = Math.round(jh * .594), im = judgePic(id, i), say = el('span', { class: 'gaze' }), e = el('div', { class: 'judge', style: `left:${Math.round((Fit.wide ? t.x + t.w * (.17 + i * .33) : W * (.18 + i * .3)) - jw / 2)}px;top:${Math.round(t.y - jh * .72)}px;width:${jw}px;height:${jh}px` }, im, say); box.append(e); return { e, say, id }; });
    const b = el('canvas', { width: Math.round(W * d), height: Math.round((H - t.y) * d), style: `width:${W}px;height:${H - t.y}px;top:${t.y}px` }), q = b.getContext('2d'); Scenes.late(b, g => { g.save(); g.scale(d, d); table(g, W, H - t.y, t); g.restore(); }); box.append(b);
    Object.assign($('#stage').style, { transition: '', inset: 'auto', left: t.x + 'px', top: t.y + 'px', width: t.w + 'px', height: t.h + 'px', pointerEvents: '' }); drape(G.cloth); beside(t);
  }
  // 짝은 바로 옆 작은 어항에서 함께 나온다
  function beside(t) { document.querySelectorAll('.wside').forEach(x => x.remove()); const m = G.opt.mate; if (!m) return; const w = Math.round(t.w * .23), h = Math.round(w * .74); $('#scene').append(el('div', { class: 'wside', style: `left:${t.x + t.w - w}px;top:${t.y - h + 1}px;width:${w}px;height:${h}px` }, View.picture(m, w, h), el('b', {}, nameOfFish(m)))); }
  // 쇼가 열리는 곳: 광장, 연꽃 물가, 물빛 전시관, 달밤의 호수. 단계가 오를수록 옮겨 간다
  const PLACE = ['village', 'lotus', 'aquahall', 'lake'], HALL = {}, warm = i => i === 2 ? hall() : Scenes.load(View.style, PLACE[i]);
  // 전시관 그림은 장면 목록에 없는 한 장이라 따로 읽는다
  function hall() { const st = View.style; if (HALL[st]) return HALL[st]; const im = HALL[st] = new Image(); im.onload = () => { im.ok = 1; Scenes.arrive(); }; im.onerror = () => { im.bad = 1; Scenes.arrive(); }; im.src = `art/flow/${st}-aquahall.webp`; return im; }
  function venue(g, W, H, i, pale = 1) {
    if (i === 2) { const im = hall(); if (im.ok) { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.save(); g.imageSmoothingEnabled = true; g.drawImage(im, (W - w) / 2, (H - h) * .2, w, h); g.restore(); return; } if (!im.bad) { Scenes.miss++; g.fillStyle = '#e9dcc4'; g.fillRect(0, 0, W, H); if (Scenes.mist(g, 'aquahall', 0, 0, W, H, 0, .2)) Scenes.mists++; return; } i = 0; }
    g.save(); if (!i) { const h = Math.max(H * 1.02, W * .53), w = h * 2.4; g.translate(-(w * .605 - W / 2), -(h - H * 1.02) * .5); Scenes.paint(g, 'village', w, h, { ...World.look() }); }   // 광장: 마을 그림에서 큰 나무가 있는 곳. 아주 넓은 창에서는 오른쪽이 비지 않을 만큼 키운다
    else { const h = Math.max(H, W * 844 / 390), w = h * 390 / 844; g.translate((W - w) / 2, -(h - H) * .2); Scenes.paint(g, PLACE[i], w, h, { ...World.look(), phase: 1 }); }
    g.restore(); if (i < 2) { g.fillStyle = `rgba(251,246,234,${.34 * pale})`; g.fillRect(0, 0, W, H); }
  }
  function bunting(g, W, H) {
    if (Pics.ready(View.style)) { for (let i = 0; i < 3; i++) Pics.fit(g, 'bunting', W * (i + .5) / 3, H * .165, W / 3 + 4, H * .085); return; }
    const y0 = H * .135, sag = H * .035, C = ['#c9604b', '#e9b95a', '#6f9c8c', '#f2e6cc', '#6f8fb3'], n = 11; g.strokeStyle = '#7a5b40'; g.lineWidth = 1.6; const at = x => y0 + Math.sin(x / W * Math.PI) * sag; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, at(x)); g.stroke();
    for (let i = 0; i < n; i++) { const x = (i + .5) * W / n, y = at(x), w = W / n * .4, h = w * 1.9; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.lineTo(x, y + h); g.closePath(); g.fillStyle = C[i % 5]; g.globalAlpha = .92; g.fill(); g.globalAlpha = 1; g.lineWidth = 1; g.stroke(); }
  }
  function table(g, W, H, t) {                                 // 어항을 올려 둔 긴 탁자와 천
    const y = t.h - H * .02, T = Pics.art('showtable'); if (T === 0) return;
    if (T) { const w = W * 1.06, x = (W - w) / 2, k = w / T.w, cut = Math.round(T.h * .33), y0 = y - cut * k * .55, y1 = y0 + cut * k; g.save(); g.imageSmoothingEnabled = true; g.drawImage(T.im, T.x, T.y + cut, T.w, T.h - cut, x, y1 - .5, w, Math.max((T.h - cut) * k, H - y1 + (T.h - cut) * k * .1)); g.drawImage(T.im, T.x, T.y, T.w, cut, x, y0, w, cut * k); g.restore(); g.fillStyle = 'rgba(40,30,20,.22)'; g.beginPath(); g.ellipse(W / 2, y + H * .006, t.w * .5, 7, 0, 0, TAU); return g.fill(); }
    g.fillStyle = '#a9794f'; g.fillRect(0, y - H * .05, W, H * .09); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(0, y - H * .05, W, 3); g.fillStyle = '#f7efdc'; g.fillRect(0, y + H * .035, W, H); g.fillStyle = 'rgba(171,71,52,.75)'; g.fillRect(0, y + H * .035, W, 5);
    const hang = Pics.art('cloth'); if (hang) { const y1 = y + H * .035 + 5; g.save(); g.globalCompositeOperation = 'multiply'; for (let x = 0; x < W; x += (H - y1) * 1.6) g.drawImage(hang.im, hang.x, hang.y, hang.w, hang.h, x, y1, (H - y1) * 1.6 + 1, H - y1); g.restore(); }
    for (let i = hang ? 9 : 0; i < 9; i++) { const x = (i + .5) * W / 9, l = g.createLinearGradient(x - 16, 0, x + 16, 0); l.addColorStop(0, 'rgba(120,95,60,0)'); l.addColorStop(.5, `rgba(120,95,60,${.13})`); l.addColorStop(1, 'rgba(120,95,60,0)'); g.fillStyle = l; g.fillRect(x - 16, y + H * .05, 32, H); }
    g.fillStyle = 'rgba(40,30,20,.22)'; g.beginPath(); g.ellipse(W / 2, y + H * .012, t.w * .51, 8, 0, 0, TAU); g.fill();
  }
  // 어항 뒤에 거는 천. 물속이라 조금 푸르게 비친다
  function drape(col) {
    G.cloth = col; stage.world(1, 1, G.studio ? Strike.cloth(G.f) : back(G, col));   // 사진 심사 동안은 사진관의 천
  }
  const back = (g, col) => g.nature ? WildShow.water(g.nature) : curtain(col);   // 야생 부문은 천 대신 물가
  Pics.came.push(() => { if (window.stage && stage.paint) stage.backdrop(); });   // 천 그림이 늦게 오면 다시 건다
  function curtain(col) {
    const c = rgb(col); return (g, W, H) => {
      const css = (k, a = 1) => `rgba(${c.map(x => Math.round(clamp(x * k, 0, 1) * 255)).join()},${a})`; g.fillStyle = css(1); g.fillRect(0, 0, W, H); const hang = Pics.art('cloth'); if (hang) { g.drawImage(hang.im, hang.x, hang.y, hang.w, hang.h, 0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = css(1); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
      for (let i = hang ? 10 : 0; i < 10; i++) { const x = (i + .35 + .25 * Math.sin(i * 2.3)) * W / 10, w = W / 22; { const l = g.createLinearGradient(x - w, 0, x + w, 0); l.addColorStop(0, css(1.12, 0)); l.addColorStop(.35, css(1.14, .7)); l.addColorStop(.6, css(.8, .55)); l.addColorStop(1, css(.8, 0)); g.fillStyle = l; g.fillRect(x - w, 0, w * 2, H); } }
      const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, 'rgba(255,255,255,.2)'); l.addColorStop(.2, 'rgba(150,205,205,.10)'); l.addColorStop(1, 'rgba(20,60,70,.24)'); g.fillStyle = l; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, H * .055); g.lineTo(W, H * .055); g.stroke(); g.strokeStyle = '#6f9a99'; g.lineWidth = 5; g.strokeRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(W * .03, H * .12, 5, H * .5);
    };
  }
  function hud(title, ...body) {
    $('#ui').replaceChildren(el('div', { class: 'top' }, el('div', { class: 'chip', 'aria-live': 'polite' }, el('div', {}, el('b', {}, title), el('div', { class: 'slots' }, [0, 1, 2].map(i => el('i', { class: i <= G.step ? 'on' : '' }))))), el('button', { class: 'chip', style: 'margin-left:auto', 'aria-label': '그만하기', onclick: quit }, icon('x'))), el('div', { class: 'showbox' }, ...body));
  }
  const say = t => { G.msg.textContent = t; };
  const gone = g => g !== G || g.dead || window.place !== 'show';
  async function quit() { const g = G; if (g.opt.drill) return g.opt.drill.quit(); g.hold = 1; const y = await ask('쇼를 그만할까요?', g.practice ? '연습을 마치고 광장으로 돌아가요.' : '아직 시간이 가지 않았어요. 오늘 안에 다시 나올 수 있어요.', '그만하기', '계속하기'); g.hold = 0; if (y && !gone(g)) leave(); }
  function leave() { document.querySelectorAll('.wside').forEach(x => x.remove()); if (G) { G.dead = true; G.clean && G.clean(); } stage.on = {}; stage.boost = 1; stage.soft = 0; stage.flaring = 0; if (stage.me) stage.me.strike = null; stage.wander = true; stage.rest = null; $('#ui').replaceChildren(); if (G && G.opt.drill) { World.leave(); World.stageFull(); return Home.enter(); } World.village('plaza'); }
  const paused = () => G.hold || sheets.length;
  // 한 심사가 끝나면 맡은 심사위원이 바로 한마디 한다
  async function verdict(i, k, miss) { const g = G, m = g.marks[k]; g.judges[i].e.classList.add('up'); g.judges[i].say.textContent = line(g.bench[i], miss ? 9 : m); g.judges[i].say.className = 'gaze talk'; m <= 3 ? Sound.good() : Sound.pop(); g.over = 1; await wait(1500); if (gone(g)) return false; g.judges[i].e.classList.remove('up'); g.judges[i].say.className = 'gaze'; await board(i); if (gone(g)) return false; g.over = 0; return true; }
  // 함께 나온 베타들의 줄. 심사가 끝날 때마다 점수가 오르고 자리가 바뀐다. 맨 왼쪽이 1등
  const KEY = ['color', 'swim', 'flare'], upto = (m, n) => KEY.slice(0, n).reduce((a, k) => a + Contest.pts(m[k]), 0) - (n ? m.care : 0) + (m.trick || 0) + (m.pair || 0);
  async function board(i) {
    if (G.solo) return score(i); const g = G, L = g.list = g.list || [{ me: 1, f: g.f, mate: g.opt.mate, marks: g.marks }, ...g.others], N = L.length, seat = n => [...L].sort((a, b) => upto(b.marks, n) - upto(a.marks, n) || (b.me || 0) - (a.me || 0));
    if (!g.line) g.line = L.map(x => { const num = el('b', { class: 'pt' }, '0'), e = el('div', { class: 'seat' + (x.me ? ' me' : '') }, el('span', { class: 'tank' }, View.picture(x.f, 96, 70, { flare: .9 }), x.mate ? el('span', { class: 'wmate' }, View.picture(x.mate, 46, 34)) : null), el('span', { class: 'by' }, x.me ? Hero.view({ w: 30, h: 34, tall: 68, drop: 38, act: 'idle', style: View.style, look: S().look, still: true }) : x.who ? Easy.face(x.who, 30) : null, num)); return { x, e, num, at: 0 }; });
    const put = n => { const O = seat(n); g.line.forEach(l => { const k = O.indexOf(l.x); l.e.style.transform = `translateX(${k * 100}%)`; l.e.classList.toggle('first', n > 0 && !k); }); return O; };
    const box = el('div', { class: 'lineup', style: `--n:${N}` }, g.line.map(l => l.e)), head = el('p', {}, el('b', {}, i < 0 ? (g.d.id === 'grand' ? '올해의 베타' : g.opt.others ? '나란히 나가요' : Contest.LEVEL[g.lv]) : i < 2 ? '지금은…' : '마지막 점수는…')); $('.showbox').replaceChildren(head, box); put(Math.max(0, i));
    let skip = 0; const tap = () => { skip = 1; }, nap = async ms => { for (let t = 0; t < ms && !skip && !gone(g); t += 50) await wait(50); }; await nap(i < 0 ? 200 : i < 2 ? 350 : 900); box.addEventListener('pointerdown', tap); if (gone(g)) return;
    if (i < 0) { for (let k = 0; k < 3 && !skip && !gone(g); k++) { const J = g.judges[k]; J.e.classList.add('up'); J.say.textContent = judgeName(g.bench[k]); J.say.className = 'gaze talk'; await nap(750); J.e.classList.remove('up'); J.say.className = 'gaze'; } return; }   // 오늘의 심사위원을 한 명씩 알린다
    for (let k = 1; k <= 10; k++) { g.line.forEach(l => { l.num.textContent = Math.round(l.at + (upto(l.x.marks, i + 1) - l.at) * k / 10); }); Sound.tap(); await nap(45); if (gone(g)) return; }
    g.line.forEach(l => { l.at = upto(l.x.marks, i + 1); }); const n = put(i + 1).findIndex(x => x.me) + 1; head.replaceChildren(el('b', {}, i < 2 ? `지금 ${n}등` : `${n}등!`)); n < 2 ? Sound.good() : Sound.pop(); if (i > 1 && n < 2) confetti(); skip = 0; await nap(i < 2 ? 1300 : 1700);
  }
  // 연습: 상대도 순위도 없이 내 점수만 쌓인다. 심사마다 20점, 모두 60점
  async function score(i) {
    const g = G, was = i < 0 ? 0 : i ? g.sofar : upto(g.marks, 0), now = i < 0 ? 0 : upto(g.marks, i + 1), num = el('b', { class: 'pt' }, `${was}`), fill = el('i', { style: `width:${clamp(was / 60, 0, 1) * 100}%` }), head = el('p', {}, el('b', {}, i < 0 ? '연습이에요' : `${PART3(i)} ${Contest.pts(g.marks[KEY[i]])}점`));
    $('.showbox').replaceChildren(head, el('div', { class: 'soloscore' }, el('div', { class: 'grow' }, el('span', {}, num, el('small', {}, '/ 60점')), el('div', { class: 'meter' }, fill))));
    let skip = 0; const nap = async ms => { for (let t = 0; t < ms && !skip && !gone(g); t += 50) await wait(50); }; $('.soloscore').addEventListener('pointerdown', () => { skip = 1; });
    if (i < 0) { for (let k = 0; k < 3 && !skip && !gone(g); k++) { const J = g.judges[k]; J.e.classList.add('up'); J.say.textContent = judgeName(g.bench[k]); J.say.className = 'gaze talk'; await nap(750); J.e.classList.remove('up'); J.say.className = 'gaze'; } return; }
    await nap(350); for (let k = 1; k <= 10; k++) { if (gone(g)) return; const v = was + (now - was) * k / 10; num.textContent = Math.round(v); fill.style.width = clamp(v / 60, 0, 1) * 100 + '%'; Sound.tap(); await nap(45); }
    g.sofar = now; g.marks[KEY[i]] <= 3 ? Sound.good() : Sound.pop(); skip = 0; await nap(1300);
  }
  const PART3 = i => i > 1 && wild() ? '건강' : i > 1 && G.play ? DivShow.PART[G.play] : PART[i];
  function confetti() { const w = stage.w, h = stage.h; for (let i = 0; i < 5; i++) setTimeout(() => { if (window.place === 'show') stage.splash(w * (.1 + .8 * Math.random()), h * (.2 + .4 * Math.random()), 12, ['#f0bd4e', '#d8604a', '#6fa58f', '#fff3d6'][i % 4]); }, i * 130); }
  async function opening() { const g = G; g.step = -1; hud(g.d.name); await board(-1); if (!gone(g)) trick(); }
  // ---------- 첫머리: 이 부문의 춤을 연습해 왔으면 자세를 한 번 뽐내고 연습 점수를 받는다 ----------
  function trick() {
    const g = G, n = g.opt.others ? 0 : Drill.star(g.f, DivShow.of(g.d, g.f)); if (!n) return color(); const m = stage.me, id = Strike.deck(g.f)[0]; let t = 0, told = 0;
    hud(g.d.name, g.msg = el('p', {}, el('b', {}, '연습해 온 춤이에요!')), el('p', { class: 'dstars', role: 'img', 'aria-label': `연습 별 ${n}개` }, '★'.repeat(n) + '☆'.repeat(3 - n))); stage.wander = false; stage.rest = null; stage.goal = null;
    g.clean = () => { m.strike = null; m.near = 1; m.flare = 0; g.clean = null; };
    stage.on = { idle: false, down: () => true, tick: dt => { if (gone(g) || paused()) return; t += dt; const z = Strike.ready(Math.min(1, t * 1.6, (3 - t) * 2)), s = stage.scaleOf(), [l, u, r, d] = View.poseBox(g.f, id), e = View.extent(g.f, 3), near = clamp(Math.min(stage.w * .9 / ((r - l) * s), stage.h * .88 / ((d - u) * s)), .6, 1.35), q = Math.min(1, dt * 7); m.face = 1; m.vx = m.vy = 0; m.flare = Math.max(0, z); m.near = 1 + (near - 1) * z; m.strike = { id, k: z }; m.x += (stage.w * .5 - (500 - (e.l + e.r) / 2) * s * .55 * z - (l + r) / 2 * s * near * z - m.x) * q; m.y += (stage.h * (.52 - .02 * z) - (u + d) / 2 * s * near * z - m.y) * q;
      if (t > .8 && !told) { told = 1; g.marks.trick = n * Contest.TRICK; confetti(); Sound.good(); Sound.buzz(20); g.judges.forEach((j, i) => { j.e.classList.add('up'); j.say.textContent = ['와!', '멋지다!', '짝짝짝!'][i]; j.say.className = 'gaze talk'; }); g.msg.replaceChildren(el('b', {}, `연습 점수 +${n * Contest.TRICK}`)); }
      if (t > 3) { g.judges.forEach(j => { j.e.classList.remove('up'); j.say.className = 'gaze'; }); g.clean(); stage.on = {}; stage.wander = true; color(); } } };
  }
  const wild = () => G.d.id === 'wild', kit = () => ({ G, hud, say, gone, paused, verdict, halo, posture, result, drape, contrast });
  const color = () => wild() && !G.kinds[0] ? WildShow.place(kit()) : G.kinds[0] ? lantern() : intro(), posture = () => G.kinds[1] ? still() : swim(), fins = () => wild() ? WildShow.check(kit()) : !G.opt.others && DivShow.of(G.d, G.f) ? DivShow.play(kit()) : G.kinds[2] ? photo() : mirror();

  // ---------- 1. 배경 천: 베타가 또렷해 보이는 색을 고른다 ----------
  const lab = c => { const f = x => x > .04045 ? ((x + .055) / 1.055) ** 2.4 : x / 12.92, [r, g, b] = c.map(f), h = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = h((.4124 * r + .3576 * g + .1805 * b) / .9505), y = h(.2126 * r + .7152 * g + .0722 * b), z = h((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  // 실제로 그려진 베타의 색과 천 색이 얼마나 다른지 잰다
  function contrast(f) {
    const c = View.snap(f, 120, 90), q = document.createElement('canvas'); q.width = 40; q.height = 30; const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 40, 30); const d = g.getImageData(0, 0, 40, 30).data, L = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 170) L.push(lab([d[i] / 255, d[i + 1] / 255, d[i + 2] / 255]));
    return col => { const b = lab(rgb(col)); return L.reduce((s, a) => s + Math.min(70, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])), 0) / Math.max(1, L.length); };
  }
  function cloths(f) {
    const v = contrast(f), all = CLOTH.map(([name, col]) => ({ name, col, v: v(col) })).sort((a, b) => b.v - a.v), L = [all[Math.random() * 2 | 0], all[3 + (Math.random() * 2 | 0)], all[6 + (Math.random() * 2 | 0)]], top = L[0].v;
    L.forEach(x => { x.mark = x.v > top * .93 ? 0 : x === L[2] ? 5 : 3; }); return L.sort(() => Math.random() - .5);
  }
  function intro() { G.step = 0; const L = cloths(G.f); let on = L[0]; const pickOne = x => { on = x; drape(x.col); row.querySelectorAll('.swatch').forEach((b, i) => b.setAttribute('aria-pressed', String(L[i] === x))); };
    const row = el('div', { class: 'swatches' }, L.map(x => el('button', { class: 'swatch', type: 'button', 'aria-label': x.name + ' 천', onclick: () => { Sound.tap(); pickOne(x); } }, el('i', { style: `background:${x.col}` }), x.name)), btn('이 천으로', async () => { if (G.over) return; G.marks.color = on.mark; G.clothName = on.name; row.inert = true; if (await verdict(0, 'color')) posture(); }));
    G.msg = el('p', {}, el('b', {}, '가장 잘 보이는 천은?')); hud('색', G.msg, row); pickOne(on); if (!S().tips.show1) { S().tips.show1 = 1; const u = $('#ui').getBoundingClientRect(), q = row.children[1].getBoundingClientRect(); Easy.hand([(q.left + q.width / 2 - u.left) / u.width, (q.bottom - 2 - u.top) / u.height]); row.addEventListener('pointerdown', () => Easy.hand(null), { once: true }); }
  }

  // ---------- 1-2. 등불: 어두운 어항에서 헤엄치는 베타를 등불로 따라 비춘다 ----------
  const GLOW = 11;
  function lantern() {
    const g = G, bar = el('i', { style: 'width:0' }), clock = el('i', { style: 'width:100%' }); g.step = 0; g.msg = el('p', {}, el('b', {}, '불빛으로 베타를 따라 비춰요')); hud('색', g.msg, el('div', { class: 'row', style: 'flex-wrap:nowrap' }, pict('lantern'), el('div', { class: 'meter grow' }, bar)), el('div', { class: 'meter thin' }, clock)); if (wild()) g.nature = WildShow.home(g.f); drape(cloths(g.f).find(x => !x.mark).col);
    const k = stage.w / 350, R = stage.w * [.2, .175, .155][g.lv], fast = [105, 145, 190][g.lv] * k, m = stage.me; let L = null, left = GLOW, on = 0, all = 0, to = null, turn = 0, dark = 0, over = 0, was = false; stage.goal = null; stage.wander = false; stage.rest = null;
    const next = () => { const b = stage.limits(1), x = m.x > stage.w / 2 ? b.l + Math.random() * stage.w * .15 : b.r - Math.random() * stage.w * .15; to = { x, y: b.t + Math.random() * (b.b - b.t), v: fast * (.75 + Math.random() * .6) }; turn = .25 + Math.random() * .4; }; next(); Play.hand('drag'); g.lamp = () => [m.x, m.y];
    const end = async () => { over = 1; stage.on = { idle: false, draw: q => shade(q, dark = Math.max(0, dark - .05)) }; g.marks.color = Contest.light(on / all); g.lit = on / all; if (await verdict(0, 'color')) { stage.on = {}; posture(); } };
    const shade = (q, a) => { if (a <= 0) return; q.save(); q.beginPath(); q.rect(-4, -4, stage.w + 8, stage.h + 8); if (L) { q.moveTo(L[0] + R, L[1]); q.arc(L[0], L[1], R, 0, TAU, true); } q.fillStyle = `rgba(16,26,48,${a * [.74, .8, .85][g.lv]})`; q.fill(); if (L) { const l = q.createRadialGradient(L[0], L[1], R * .3, L[0], L[1], R); l.addColorStop(0, 'rgba(255,225,140,0)'); l.addColorStop(1, `rgba(255,214,120,${a * .42})`); q.fillStyle = l; q.beginPath(); q.arc(L[0], L[1], R, 0, TAU); q.fill(); q.lineWidth = 3; q.strokeStyle = `rgba(255,226,150,${a})`; q.stroke(); } q.restore(); };
    stage.on = { idle: false, down: (x, y) => { L = [x, y]; return true; }, drag: (x, y) => { L = [x, y]; }, tick: dt => {
      if (gone(g) || over || paused()) return; dark = Math.min(1, dark + dt * 2.5); if (turn > 0) turn -= dt; else { const dx = to.x - m.x, dy = to.y - m.y, d = Math.hypot(dx, dy) || 1, q = Math.min(1, dt * 5), v = Math.min(to.v, d * 3 + 20); m.vx += (dx / d * v - m.vx) * q; m.vy += (dy / d * v - m.vy) * q; if (Math.abs(dx) > 14) m.face = Math.sign(dx); if (d < stage.w * .09) next(); }
      if (!L) return; left -= dt; all += dt; const hit = Math.hypot(L[0] - m.x, L[1] - m.y) < R * .92; if (hit) on += dt; if (hit !== was) { was = hit; if (hit) Sound.tap(); } bar.style.width = on / GLOW * 100 + '%'; clock.style.width = clamp(left / GLOW, 0, 1) * 100 + '%'; if (left <= 0) end(); },
      draw: q => shade(q, dark) };
  }

  // ---------- 2. 헤엄: 빛 고리를 따라 양쪽 옆모습을 보여 준다 ----------
  const RINGS = 7, TIME = 17;
  function swim() {
    const g = G; g.step = 1; const bar = el('i', { style: 'width:100%' }), num = el('b', {}, `0 / ${RINGS}`); g.msg = el('p', {}, el('b', {}, '베타를 끌어 고리를 지나가요')); hud('몸가짐', g.msg, el('div', { class: 'row', style: 'flex-wrap:nowrap' }, num, el('div', { class: 'meter grow' }, bar)));
    stage.boost = 1 + .2 * Contest.trust(g.f);                     // 친할수록 손짓에 빨리 따라온다. 느려지는 일은 없다
    let left = TIME, got = 0, begun = false, ring = null, side = stage.me.x < stage.w / 2 ? 1 : -1, pop = []; stage.wander = true;
    const put = () => { const b = stage.limits(), m = Idle.snout(stage), a = stage.w * .13, y0 = stage.h * .22, y1 = stage.h * .8; let y; do y = y0 + Math.random() * (y1 - y0); while (ring && Math.abs(y - ring.y) < stage.h * .16); ring = { x: side > 0 ? stage.w - a - Math.random() * stage.w * .1 : a + Math.random() * stage.w * .1, y: clamp(y, b.t, b.b), t: 0 }; side = -side; }; put(); g.ring = () => ring; Play.hand('drag');
    const end = async () => { stage.on = {}; stage.boost = 1; stage.goal = null; stage.down = null; g.marks.swim = Contest.swim(got); if (await verdict(1, 'swim')) fins(); };
    stage.on = { idle: false, down: null, tick: dt => { if (gone(g) || g.over || paused()) return; if (stage.goal) begun = true; if (!begun) return; left -= dt; ring.t += dt; ring.x = Math.min(ring.x, stage.w * .88); ring.y = Math.min(ring.y, stage.h * .84); bar.style.width = clamp(left / TIME, 0, 1) * 100 + '%'; const o = stage.mouth(), r = stage.w * .066; if (Math.hypot(o[0] - ring.x, o[1] - ring.y) < r * 1.15) { got++; num.textContent = `${got} / ${RINGS}`; pop.push({ ...ring, a: 1 }); stage.splash(ring.x, ring.y, 7); Sound.bite(got); Sound.buzz(12); if (got >= RINGS) { ring = null; return end(); } put(); } if (left <= 0) { ring = null; end(); } },
      draw: (q, dt) => { const R = stage.w * .066; for (const p of pop) { p.a -= dt * 2.2; if (p.a > 0) halo(q, p.x, p.y, R * (1.9 - p.a * .9), p.a); } pop = pop.filter(p => p.a > 0); if (ring) halo(q, ring.x, ring.y, R * (1 + .06 * Math.sin(stage.t * 5)), Math.min(1, .35 + ring.t * 4 + (begun ? 0 : 1))); } };
  }
  // ---------- 2-2. 멈추기: 심사위원이 적는 동안 빛을 모으고, 고개를 들면 의젓하게 멈춘다 ----------
  function still() {
    const g = G, bar = el('i', { style: 'width:100%' }), num = el('b', {}, `0 / ${RINGS}`), T = [22, 19, 16][g.lv], J = g.judges[1]; g.step = 1; g.msg = el('p', {}, el('b', {}, '베타를 끌어 고리로 가요. 심사위원이 보면 멈춰요')); hud('몸가짐', g.msg, el('div', { class: 'row', style: 'flex-wrap:nowrap' }, num, el('div', { class: 'meter grow' }, bar)));
    stage.boost = 1 + .2 * Contest.trust(g.f); stage.wander = false; stage.rest = null; let left = T, got = 0, begun = false, ring = null, side = stage.me.x < stage.w / 2 ? 1 : -1, pop = [], state = 'write', t = 2, seen = 0, caught = 0; const m = stage.me, r = stage.w * .066;
    const put = () => { const b = stage.limits(), a = stage.w * .13; ring = { x: side > 0 ? stage.w - a - Math.random() * stage.w * .1 : a + Math.random() * stage.w * .1, y: clamp(stage.h * (.22 + Math.random() * .58), b.t, b.b), t: 0 }; side = -side; }; put(); g.ring = () => ring; g.eye = () => state; Play.hand('drag');
    const face = (c, txt) => { J.e.classList.toggle('up', c === 'look'); J.say.className = 'gaze ' + c; J.say.textContent = txt; }, count = () => { num.textContent = `${got} / ${RINGS}`; };
    const end = async () => { ring = null; stage.on = {}; stage.boost = 1; stage.goal = null; stage.down = null; stage.wander = true; face('', ''); g.marks.swim = Contest.swim(got); if (await verdict(1, 'swim')) fins(); };
    stage.on = { idle: false, down: null, tick: dt => {
      if (gone(g) || g.over || paused()) return; if (stage.goal) begun = true; if (!begun) { m.vx *= .9; m.vy *= .9; m.y += (stage.h * .52 - m.y) * Math.min(1, dt * 1.6); return; } left -= dt; t -= dt; ring.t += dt; bar.style.width = clamp(left / T, 0, 1) * 100 + '%';
      if (state === 'look') { seen += dt; if (seen > .3 && !caught && Math.hypot(m.vx, m.vy) > 55 * stage.w / 350) { caught = 1; got = Math.max(0, got - 1); count(); face('look', '어머, 움직였네'); Sound.no(); Sound.buzz(30); num.classList.remove('oops'); void num.offsetWidth; num.classList.add('oops'); } }
      else { const o = stage.mouth(); if (Math.hypot(o[0] - ring.x, o[1] - ring.y) < r * 1.15) { got++; count(); pop.push({ ...ring, a: 1 }); stage.splash(ring.x, ring.y, 7); Sound.bite(got); Sound.buzz(12); if (got >= RINGS) return end(); put(); } }
      if (left <= 0) return end(); if (t > 0) return;
      if (state === 'write') { state = 'soon'; t = [.75, .6, .45][g.lv]; face('soon', '고개를 들어요'); Sound.tap(); } else if (state === 'soon') { state = 'look'; t = 1.15 + Math.random() * .5; seen = caught = 0; face('look', '멈춰요!'); } else { state = 'write'; t = 1.3 + Math.random() * 1.5; if (!caught) { stage.splash(m.x, m.y - 20, 4, '#ffd966'); Sound.good(); } face('', ''); } },
      draw: (q, dt) => { for (const p of pop) { p.a -= dt * 2.2; if (p.a > 0) halo(q, p.x, p.y, r * (1.9 - p.a * .9), p.a); } pop = pop.filter(p => p.a > 0); if (ring) halo(q, ring.x, ring.y, r * (1 + .06 * Math.sin(stage.t * 5)), state === 'look' ? .3 : Math.min(1, .35 + ring.t * 4 + (begun ? 0 : 1))); if (state === 'look') { q.save(); q.lineWidth = 10; q.strokeStyle = 'rgba(201,75,58,.55)'; q.strokeRect(3, 3, stage.w - 6, stage.h - 6); q.restore(); } } };
  }
  function halo(g, x, y, r, a) { g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(70,50,20,.55)'; g.lineWidth = 7.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.strokeStyle = '#ffd966'; g.lineWidth = 4.5; g.stroke(); g.globalAlpha = a * .25; g.fillStyle = '#fff3c0'; g.fill(); g.restore(); }

  // ---------- 3. 거울: 심사위원이 고개를 들 때 맞춰 지느러미를 편다 ----------
  function mirror() {
    const g = G, M = Contest.mirror(g.f), pow = el('i', { style: 'width:100%' }), b = el('button', { class: 'btn wide hold', type: 'button' }, pict('mirror'), el('span', {}, '기다려요')); const cue = (now, t) => { b.classList.toggle('now', now); b.lastChild.textContent = t; }; g.step = 2; g.msg = el('p', {}, el('b', {}, '심사위원이 고개를 들면 꾹 눌러요')); hud('지느러미', g.msg, el('div', { class: 'row', style: 'flex-wrap:nowrap' }, pict('vigor'), el('div', { class: 'meter grow' }, pow)), b);
    stage.goal = null; stage.wander = false; stage.rest = null; const K = Contest.LOOK, q = { open: 0, power: 1, tired: false }; let hold = false, looks = [], n = 0, cur = null, t = 1.4, state = 'gap', slide = 0; const press = v => { if (hold === v) return; hold = v; b.classList.toggle('on', v); if (v) Sound.tap(); };
    b.onpointerdown = e => { e.preventDefault(); press(true); }; b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } }; b.onkeyup = b.onblur = () => press(false); const off = () => press(false); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, off); const clean = () => { for (const k of ['pointerup', 'pointercancel']) removeEventListener(k, off); }; g.clean = clean;
    const face = (i, cls, txt) => g.judges.forEach((j, q) => { j.e.classList.toggle('up', q === i && cls === 'look'); j.say.className = 'gaze' + (q === i ? ' ' + cls : ''); j.say.textContent = q === i ? txt : ''; }); g.probe = () => ({ state, t, ...q, hold, n }); let last = -1;
    const end = async () => { clean(); press(false); stage.on = { idle: false }; stage.flaring = 0; face(-1, '', ''); g.marks.flare = Contest.flare(looks.reduce((a, x) => a + x, 0) / looks.length); g.avg = looks; if (await verdict(2, 'flare')) { stage.wander = true; stage.rest = null; stage.on = {}; result(); } };
    stage.on = { idle: false, down: () => { press(true); return true; }, drop: () => press(false), tick: dt => {
      if (gone(g)) { clean(); return; } if (g.over || paused()) return; slide += ((hold ? 1 : 0) - slide) * Math.min(1, dt * 11); const now = Contest.hold(q, M, hold, dt); if (now === 'tired') { say('지쳤어요. 잠깐 쉬어요'); Sound.no(); } if (now === 'back') { say('기운이 났어요!'); }
      pow.style.width = q.power * 100 + '%'; pow.parentNode.classList.toggle('low', q.tired || q.power < .25); const m = stage.me; stage.flaring = hold && !q.tired ? 1 : 0; m.flare = q.open; m.vx *= .9; m.x += (stage.w * .5 - m.x) * Math.min(1, dt * 1.6); m.y += (stage.h * .52 - m.y) * Math.min(1, dt * 1.6); t -= dt;
      if (state === 'look') { cur.v += q.open * dt; cur.d += dt; }
      if (t > 0) return; if (state === 'gap') { if (n >= K.n) return end(); let i; do i = Math.random() * 3 | 0; while (i === last); last = i; state = 'soon'; t = K.soon; face(i, 'soon', '고개를 들어요'); cue(false, '곧 봐요'); Sound.tap(); } else if (state === 'soon') { state = 'look'; t = K.look; cur = { v: 0, d: 0 }; face(last, 'look', '보고 있어요'); cue(true, '지금 꾹!'); } else { const v = cur.v / cur.d; looks.push(v); n++; state = 'gap'; t = n >= K.n ? .3 : K.gap(Math.random); face(-1, '', ''); cue(false, '기다려요'); if (v > .82) { Sound.good(); say('활짝!'); } else say(v > .48 ? '조금 더 일찍!' : '고개를 들면 꾹!'); }
    }, draw: g => { if (slide > .02) glass(g, stage.me.face, slide); } };
  }
  // ---------- 3-2. 사진: 베타가 특별한 자세를 잡는다. 가장 활짝 편 순간에 찍는다. 세 장. 자세는 strike.js ----------
  function photo() {
    const g = G, film = [0, 1, 2].map(() => el('span', { class: 'shot' })), b = el('button', { class: 'btn wide hold', type: 'button', 'aria-label': '찰칵' }, icon('camera'), el('span', {}, '찰칵')), clock = el('i', { style: 'width:100%' }), T = 20; g.step = 2; g.shots = []; hud('지느러미', g.msg = el('p', {}, el('b', {}, '멋진 자세로 활짝 폈을 때 찍어요')), el('div', { class: 'film' }, film), el('div', { class: 'meter thin' }, clock), b);
    const m = stage.me, HOLD = [.6, .44, .32][g.lv] + .04 * g.pep, L = Strike.deck(g.f); let left = T, begun = 0, state = 'rest', t = 1.2, open = 0, peak = 1, n = 0, flash = 0, over = 0, glow = 0, dim = 0, id = L[0]; stage.goal = null; stage.wander = false; stage.rest = null; g.film = () => ({ state, open, peak, n, id }); g.studio = 1; stage.world(1, 1, Strike.cloth(g.f));
    L.forEach((x, i) => setTimeout(() => { if (!gone(g) && !over) View.poseBox(g.f, x); }, 120 + i * 160));   // 자세마다의 크기를 쉬는 동안 하나씩 미리 잰다. 찍는 순간에 멈칫하지 않는다
    // 자세가 화면 가운데에 꼭 차게 자리와 다가온 정도를 맞춘다
    const place = dt => {
      const k = Strike.ready(open), s = stage.scaleOf(), [l, u, r, d] = View.poseBox(g.f, id), e = View.extent(g.f, 3), head = stage.fish.r ? Math.cos(stage.fish.r.yaw(MID, stage.t)) : m.face, near = clamp(Math.min(stage.w * .9 / ((r - l) * s), stage.h * .88 / ((d - u) * s)), .6, 1.35), q = Math.min(1, dt * 7);
      m.near = 1 + (near - 1) * k; m.strike = { id, k }; m.vx *= .9; m.vy *= .9; m.x += (stage.w * .5 - (500 - (e.l + e.r) / 2) * s * head * .55 * k - (l + r) / 2 * s * near * head * k - m.x) * q; m.y += (stage.h * (.52 - .02 * k) - (u + d) / 2 * s * near * k - m.y) * q;
    };
    const end = async () => { over = 1; stage.flaring = 0; while (g.shots.length < 3) g.shots.push(0); g.avg = g.shots; g.marks.flare = Contest.flare(g.shots.reduce((a, x) => a + x, 0) / 3); await wait(450); if (gone(g)) return; if (await verdict(2, 'flare')) { stage.wander = true; stage.rest = null; stage.on = {}; m.strike = null; result(); } };
    const snap = () => { if (gone(g) || over || paused() || flash > .35) return; const v = open > .9 ? 1 : open; g.shots.push(v); if (!g.best || v > g.best.v) g.best = { id, v }; film[n].replaceChildren(Strike.picture(g.f, 104, 78, id, Math.max(.05, v)), Easy.pips(v > .9 ? 3 : v > .7 ? 2 : v > .4 ? 1 : 0, 3, 'star')); film[n].classList.add('on'); n++; flash = 1; Sound.photo(); Sound.buzz(15); say(v > .9 ? `${Strike.POSE[id].name}!` : v > .7 ? '거의 다 폈어요' : '조금 더 기다려요'); state = 'rest'; t = .7 + Math.random() * .5; if (n > 2) end(); };
    b.onpointerdown = e => { e.preventDefault(); snap(); }; b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); snap(); } };
    stage.on = { idle: false, down: () => { snap(); return true; }, tick: dt => {
      if (gone(g)) return; if (over) { flash = Math.max(0, flash - dt * 2.4); glow = Math.max(0, glow - dt * 2); open += (.06 - open) * Math.min(1, dt * 5); m.flare = open; return place(dt); } if (paused()) return; left -= dt; clock.style.width = clamp(left / T, 0, 1) * 100 + '%'; t -= dt; flash = Math.max(0, flash - dt * 2.4); dim = Math.min(1, dim + dt * 3); const aim = state === 'rise' || state === 'hold' ? peak : .06; open += (aim - open) * Math.min(1, dt * (aim > open ? [5.5, 6.5, 7.5][g.lv] : 6)); glow = Math.max(0, glow - dt * 2);
      stage.flaring = open > .5 ? 1 : 0; m.flare = open; place(dt);
      if (state === 'rise' && peak > .9 && open > .9) { state = 'hold'; t = HOLD; glow = 1; } if (left <= 0) return end(); if (t > 0) return;
      if (state === 'rest' && stage.fish.r && Math.abs(Math.cos(stage.fish.r.yaw(MID, stage.t))) < .97) { m.look = -9; return; }   // 다 돌아선 뒤에 자세를 잡는다
      if (state === 'rest') { state = 'rise'; id = L[begun % L.length]; begun++; peak = begun > 1 && Math.random() < [.25, .35, .45][g.lv] ? .5 + Math.random() * .12 : 1; t = peak < .9 ? .75 : 3; Sound.tap(); } else { state = 'rest'; t = .5 + Math.random() * 1; if (Math.random() < .5) m.face = -m.face; } },
      draw: q => { finder(q, dim, glow); if (flash > 0) { q.save(); q.fillStyle = `rgba(255,255,255,${flash * .8})`; q.fillRect(0, 0, stage.w, stage.h); q.restore(); } } };
  }
  // 사진기로 들여다보는 네 귀퉁이. 다 편 순간에는 금빛으로 반짝인다
  function finder(g, a, glow) { const w = stage.w, h = stage.h, m = 13, n = Math.min(w, h) * .1; g.save(); g.lineWidth = 3; g.strokeStyle = glow > 0 ? `rgba(255,217,102,${Math.min(1, .55 + glow)})` : `rgba(255,255,255,${.55 * a})`; for (const [x, y, u, v] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { g.beginPath(); g.moveTo(x + u * n, y); g.lineTo(x, y); g.lineTo(x, y + v * n); g.stroke(); } if (glow > 0) { g.lineWidth = 8; g.globalAlpha = glow; g.strokeRect(3, 3, w - 6, h - 6); } g.restore(); }
  function glass(g, dir, a) { const w = stage.w, h = stage.h, x = dir > 0 ? w + 34 - 62 * a : -34 + 62 * a, r = h * .23; g.save(); g.translate(x, h * .5); g.beginPath(); g.ellipse(0, 0, r * .42, r, 0, 0, TAU); const l = g.createLinearGradient(-r * .4, -r, r * .4, r); l.addColorStop(0, '#f6fdff'); l.addColorStop(.5, '#bcdde4'); l.addColorStop(1, '#e8f7f8'); g.fillStyle = l; g.fill(); Flaunt.frame(g, 0, 0, r * .42, r); g.restore(); }

  // ---------- 결과 ----------
  const NEXT2 = { color: '불빛을 베타의 몸 가운데에 맞춰요', swim: '심사위원이 고개를 들면 손가락을 멈춰요', flare: '지느러미가 다 펴질 때까지 기다렸다 찍어요' };
  const NEXT = { color: '베타와 가장 달라 보이는 천을 걸어요', swim: '시간 안에 고리를 더 많이 지나가요', flare: '심사위원이 고개를 드는 동안만 꾹 눌러요' };
  function result() {
    const g = G, low = ['color', 'swim', 'flare'].sort((a, b) => g.marks[b] - g.marks[a])[0], r = Contest.finish(g.d, g.f, g.marks, g.others, g.practice), kin = x => wild() ? WildShow.kin(x) : '', who = x => x.me ? nameOfFish(g.f) : nameOfFish(x.f), talk = KEY.map((k, i) => [judgeName(g.bench[i]), k, line(g.bench[i], g.marks[k])]); g.result = r; if (g.play && g.avg && !g.opt.others && g.lv <= Drill.now(g.f, g.play).L - 1) Drill.note(g.f, g.play, g.lv, Math.round(g.avg.reduce((a, x) => a + x, 0) / g.avg.length * 100)); const mine = g.solo ? Contest.rehearse(g.d, g.f, g.marks) : null, up = mine && mine.last != null ? mine.n - mine.last : 0, fine = mine ? mine.n >= 45 : r.rank < 3; if (typeof Friend !== 'undefined') Friend.mark(g.f, g.marks); if (fine) Sound.big(); else Sound.good();
    let warmth = 0; if (g.practice && !g.opt.others && !S().today.rehearse) { S().today.rehearse = 1; warmth = Core.love(g.f, 2); } if (mine) Core.save();   // 하루 첫 연습은 조금 친해진다
    const pose = g.best = g.best || { id: Strike.deck(g.f)[0], v: 1 };
    const hero = Hero.view({ w: 92, h: 116, tall: 88, act: fine ? 'joy' : 'wave', style: View.style, look: S().look }), shot = r.practice || g.practice ? null : btn('기념사진', () => { if (g.photo && S().photos.includes(g.photo)) return Book.photo(g.photo, () => {}); g.photo = Book.keep(portrait(g, r), `${nameOfFish(g.f)}의 베타 쇼`, true); }, 'sub'), art = btn('작품사진', () => { if (g.art && S().photos.includes(g.art)) return Book.photo(g.art, () => {}); g.art = Book.keep(artwork(g, r), `${nameOfFish(g.f)}, ${Strike.POSE[pose.id].name}`, true); }, 'sub');
    const p = sheet(mine ? '연습을 마쳤어요' : g.d.id === 'grand' && !r.rank ? '올해의 베타가 됐어요!' : r.star && !g.practice ? '오늘의 최고 베타' : g.opt.others ? `친구와 함께 ${r.rank + 1}등` : r.rank < 3 ? `${Contest.RIBBON[r.rank]} 리본을 받았어요` : `${r.rank + 1}등, 참가 리본을 받았어요`, [
      el('div', { class: 'showwin' }, hero, el('div', { class: 'tank pop' }, Strike.picture(g.f, 200, 170, pose.id, 1)), mine ? null : ribbon(r.rank, 66)),
      mine ? el('div', { class: 'soloscore' }, el('div', { class: 'grow' }, el('span', {}, el('b', { class: 'pt' }, `${mine.n}`), el('small', {}, `/ 60점${g.marks.care ? ` · 돌봄 -${g.marks.care}` : ''}`), mine.best != null && mine.n > mine.best ? el('span', { class: 'tier t4' }, '새 기록') : null), el('div', { class: 'meter' }, el('i', { style: `width:${clamp(mine.n / 60, 0, 1) * 100}%` })), el('small', {}, mine.last == null ? '다음 연습부터 지난 점수와 견줘요' : `지난 연습 ${mine.last}점${up > 0 ? `보다 ${up}점 올랐어요` : up ? '' : '과 같아요'} · 최고 ${Math.max(mine.best, mine.n)}점`))) : null, r.lead ? el('p', { class: 'row', style: 'justify-content:center' }, Easy.decor('crown', 44), '올해 순위 1등! 왕관을 받았어요') : null, r.own ? el('p', { class: 'row', style: 'justify-content:center' }, pict('star'), `내 품종 ${josa(r.own, '이', '가')} 희귀 등급이 됐어요`) : null, warmth ? el('p', { class: 'row', style: 'justify-content:center' }, icon('heart'), '연습하며 조금 친해졌어요') : null, g.practice ? null : el('p', { class: 'center' }, `+${r.coin}코인`, r.first && r.rank < 3 ? el('span', { class: 'tier t4' }, '새 기록') : null),
      r.house ? el('div', { class: 'note' }, el('b', {}, `${r.house.length}대째 금 리본!`), family(r.house), r.bonus ? el('p', { class: 'center' }, `우리 집에서 가장 긴 집안이에요. +${r.bonus}코인`) : null) : null,
      el('div', { class: 'note judged' }, talk.map(([n, k, t], i) => el('div', {}, el('span', { class: 'jface' }, judgePic(g.bench[i], i)), Easy.pips(g.marks[k] <= 0 ? 3 : g.marks[k] <= 5 ? 2 : g.marks[k] <= 9 ? 1 : 0, 3, 'star'), PART3(i), mine ? el('b', { class: 'pt' }, `${Contest.pts(g.marks[k])}점`) : null, Easy.vh(`${n}: ${t}`)))),
      mine ? null : r.list.map((x, i) => el('div', { class: 'showrow' + (x.me ? ' me' : '') }, el('b', {}, `${i + 1}`), el('div', { class: 'tank' }, View.picture(x.f, 96, 70)), el('span', { class: 'grow' }, el('b', {}, who(x)), x.me ? kin(x.f) ? el('small', {}, kin(x.f)) : null : el('small', {}, `${x.owner || World.person(x.who).name}의 ${kin(x.f) || '베타'}`)), el('b', { class: 'pt' }, `${Contest.total(x.marks)}`))),
      g.marks.pair ? el('p', { class: 'row', style: 'flex-wrap:nowrap' }, icon('heart'), el('span', {}, `${nameOfFish(g.opt.mate)}와 한 쌍 : 짝 점수 +${g.marks.pair}`.replace(`${nameOfFish(g.opt.mate)}와`, josa(nameOfFish(g.opt.mate), '과', '와')))) : null,
      (mine || r.rank) && g.marks[low] > 0 ? el('p', { class: 'row', style: 'flex-wrap:nowrap' }, pict('star'), el('span', {}, `다음에는 : ${low === 'flare' && g.play ? DivShow.TIP[g.play] : (wild() && (low === 'flare' || !g.kinds[KEY.indexOf(low)]) ? WildShow.TIP : g.kinds[KEY.indexOf(low)] ? NEXT2 : NEXT)[low]}`)) : null,
      g.opt.others || !g.play ? null : el('p', { class: 'row', style: 'flex-wrap:nowrap' }, pict('show'), el('span', {}, g.marks.trick ? `춤 연습 : 연습 점수 +${g.marks.trick}` : '춤을 연습해 오면 점수를 더 받아요. 놀이에서 쇼 춤 연습을 해 봐요')),
      g.marks.care ? el('p', { class: 'row' }, pict('care'), '돌봐 주면 색이 더 또렷해져요') : null], { lock: true, foot: [shot, art, btn(g.opt.others ? '답장 쓰기' : '광장으로', () => p.close())].filter(Boolean), onclose: () => { if (!r.coin) { leave(); return void (g.opt.done && g.opt.done(r)); } Sound.coin(); leave(); Home.spend(1); } });
  }
  // 기념사진: 광장의 무대에 다 같이 모여 찍은 한 장. 화면을 옮기지 않고 새로 그린다
  function portrait(g0, r) {
    const W = 600, H = 800, M = 20, w = W - M * 2, h = 610, c = el('canvas', { width: W, height: H }), g = c.getContext('2d'), v = n => getComputedStyle($('#app')).getPropertyValue(n).trim(), ink = '#4b3a2b', win = r.rank < 3;
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); g.save(); g.translate(M, M); g.beginPath(); g.rect(0, 0, w, h); g.clip();
    g.save(); g.translate(0, -h * .06); venue(g, w, h * 1.1, g0.place, .7); g.restore();
    g.save(); g.translate(0, -h * .105); bunting(g, w, h); g.restore();
    const t = { x: 118, y: 232, w: 424, h: 290 }, R = n => { const x = Math.sin((n + g0.f.seed % 97) * 91.7) * 43758.5; return x - Math.floor(x); };
    if (win) for (let i = 0; i < 46; i++) { g.save(); g.translate(R(i) * w, 34 + R(i + 60) * 200); g.rotate(R(i + 120) * 6); g.fillStyle = ['#d8604a', '#f0bd4e', '#6fa58f', '#fff3d6', '#6f8fc0'][i % 5]; const q = 5 + R(i + 180) * 6; g.fillRect(-q / 2, -q / 4, q, q / 2); g.restore(); }   // 흩날리는 종이
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g0.judges.forEach((j, i) => { const im = j.e.querySelector('img'), jh = 262, jw = jh * .594; if (im && im.naturalWidth) g.drawImage(im, t.x + t.w * (.2 + i * .31) - jw / 2, t.y - 172 + (i === 1 ? 6 : 0), jw, jh); });   // 심사위원 셋이 어항 뒤에
    const top = t.y + t.h - 8; g.fillStyle = '#a9794f'; g.fillRect(0, top, w, 30); g.fillStyle = 'rgba(255,240,210,.28)'; g.fillRect(0, top, w, 3); g.fillStyle = '#f7efdc'; g.fillRect(0, top + 26, w, h); g.fillStyle = 'rgba(171,71,52,.8)'; g.fillRect(0, top + 26, w, 5);
    for (let i = 0; i < 9; i++) { const x = (i + .5) * w / 9, l = g.createLinearGradient(x - 18, 0, x + 18, 0); l.addColorStop(0, 'rgba(120,95,60,0)'); l.addColorStop(.5, 'rgba(120,95,60,.13)'); l.addColorStop(1, 'rgba(120,95,60,0)'); g.fillStyle = l; g.fillRect(x - 18, top + 34, 36, h); }
    g.fillStyle = 'rgba(40,30,20,.26)'; g.beginPath(); g.ellipse(t.x + t.w / 2, t.y + t.h + 2, t.w * .53, 10, 0, 0, TAU); g.fill();
    g.save(); g.translate(t.x, t.y); g.beginPath(); g.rect(0, 0, t.w, t.h); g.clip(); back(g0, g0.cloth)(g, t.w, t.h);
    const e = g.createRadialGradient(t.w / 2, t.h * .5, 20, t.w / 2, t.h * .5, t.w * .56); e.addColorStop(0, 'rgba(255,255,255,.3)'); e.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = e; g.fillRect(0, 0, t.w, t.h);
    g.imageSmoothingEnabled = true; const fw = t.w - 18, fh = t.h - 26; g.drawImage(View.posed(g0.f, fw, fh, (g0.best || { id: 'skirt' }).id, 1), 9, 17, fw, fh); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 9; i++) { const a = 2 + R(i + 9) * 3; g.beginPath(); g.arc(t.w * (.08 + R(i + 31) * .84), t.h * (.12 + R(i + 77) * .7), a, 0, TAU); g.fill(); } g.restore();
    const me = Hero.create({ style: View.style, look: S().look, still: true }); if (win) me.act('joy'); for (let i = 0; i < 40 && !(me.act && win && i > 13); i++) me.update(.03, {}); me.draw(g, 80, top + 92, 330);   // 나는 어항 옆에서
    g.restore(); g.strokeStyle = 'rgba(60,50,35,.25)'; g.lineWidth = 1.5; g.strokeRect(M, M, w, h);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const by = M + h, d = S().day, at = `${Core.year()}년째 ${Core.SEASONS[Core.season()]} ${(d - 1) % 14 + 1}일`, what = g0.d.id === 'grand' && !r.rank ? '금 리본' : r.star ? '오늘의 최고 베타' : `${Contest.RIBBON[r.rank]} 리본`;
    g.fillStyle = ink; g.font = `700 46px ${v('--title')}`; g.fillText(nameOfFish(g0.f), M + 8, by + 62, 390); g.font = `700 27px ${v('--body')}`; g.fillStyle = '#a8442f'; g.fillText(`${g0.d.name} · ${what}`, M + 8, by + 104, 390); g.fillStyle = '#7d6b57'; g.font = `24px ${v('--body')}`; g.fillText(`물빛 마을 베타 쇼, ${at}`, M + 8, by + 140, 390);
    g.save(); g.translate(W - 92, by + 48); g.rotate(.09); if (!Pics.load(View.style).bad) Pics.draw(g, ['gold', 'silver', 'bronze', 'plain'][r.rank], 176); else g.drawImage(ribbon(r.rank, 170), -85, -85, 170, 170); g.restore(); return c;
  }
  // 작품 사진: 가장 잘 나온 자세 한 장을 어두운 배경에 크게 담는다
  function artwork(g0, r) {
    const W = 600, H = 800, M = 20, w = W - M * 2, h = 640, c = el('canvas', { width: W, height: H }), g = c.getContext('2d'), v = n => getComputedStyle($('#app')).getPropertyValue(n).trim(), at = `${Core.year()}년째 ${Core.SEASONS[Core.season()]} ${(S().day - 1) % 14 + 1}일`;
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); g.save(); g.translate(M, M); g.beginPath(); g.rect(0, 0, w, h); g.clip(); Strike.cloth(g0.f)(g, w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(View.posed(g0.f, w, h, g0.best.id, 1), 0, 0, w, h); g.restore();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#4b3a2b'; g.font = `700 44px ${v('--title')}`; g.fillText(nameOfFish(g0.f), M + 8, M + h + 58, 400); g.fillStyle = '#7d6b57'; g.font = `24px ${v('--body')}`; g.fillText(`${Strike.POSE[g0.best.id].name} · 베타 쇼, ${at}`, M + 8, M + h + 98, 420);
    if (g0.solo) return c; g.save(); g.translate(W - 80, M + h + 56); if (!Pics.load(View.style).bad) Pics.draw(g, ['gold', 'silver', 'bronze', 'plain'][r.rank], 112); else g.drawImage(ribbon(r.rank, 110), -55, -55, 110, 110); g.restore(); return c;
  }
  addEventListener('resize', () => setTimeout(() => { if (window.place !== 'show' || !G || G.dead) return; const b = $('#scene'); if (b.clientWidth + 'x' + b.clientHeight !== G.size) layout(); }, 260));
  // 베타 정보 창에 받은 리본을 보인다
  function card(f) { const L = Contest.ribbons(f), C = Contest.crowned(f); if (!L.length && !C.length) return null; const n = [0, 1, 2].map(i => L.filter(x => x.rank === i).length); return el('div', { class: 'row showown', role: 'img', 'aria-label': `쇼에서 받은 리본. 금 ${n[0]}, 은 ${n[1]}, 동 ${n[2]}` }, C.length ? el('span', {}, Easy.decor('crown', 34), '올해의 베타') : null, n.map((k, i) => k ? el('span', {}, ribbon(i, 34), `${k}`) : null), n.some(Boolean) || C.length ? null : ribbon(3, 34)); }
  // 아침에 알려 주는 말
  const news = () => toast(Contest.last(S().day) ? '오늘은 올해의 베타를 뽑는 날이에요!' : `오늘 베타 쇼가 열려요. ${Contest.today(S().day).slice(1).filter(d => !d.always || WildShow.owned()).map(d => d.name).join(', ')}`, 4600);
  const judge = id => ({ name: judgeName(id), pic: judgePic(id, 0) });   // 다른 화면에 손님으로 나올 때
  return { judge, open, start, card, chip, shelf, league, ribbon, portrait, artwork, news, leave, cloths, kit, get G() { return G; } };
})();
