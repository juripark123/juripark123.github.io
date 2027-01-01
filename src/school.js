// 넷째 해 이야기: 스무 해 닫혀 있던 마을 교실. 아이가 들고 온 어항을 살펴 베타가 왜 아픈지 까닭을 찾아 준다
// 베타의 모습(증상)마다 의심할 물건이 정해져 있고, 돋보기 수가 모자라지 않게 낸다. 의심할 물건을 하나만 남기고 다 봤으면 남은 하나가 까닭이다
// S.school = { day: 문을 연 날, n: 고친 어항, k: 지금 제자의 수업 수, grads: [{ i, f, day }], f: 지금 제자의 베타, learn: { 까닭: 배운 날 }, stars, gift, last: 마지막 수업 날, c: 오늘의 어항 }
// c = { d, lvl, who: 0~3 제자 또는 'pal', by: 졸업한 뒤 놀러 온 제자, extra, f, props: [{ id, bad, v }], syms: [{ s, by: [까닭] }], looks, seen: [], fixed: [], miss, done, hunch: 제자가 짐작한 물건 }
const School = (() => {
  const S = () => Core.S, M = () => S().school, YEAR = 4, TERM = 7, D = 2, W = 360;
  const KIDS = [{ name: '보미', fish: '딸기', g: { pig: 'red', si: 's', finc: 'white', tail: 'veil' } }, { name: '바우', fish: '대장', g: { pig: 'black', bl: 'b', si: 'S', finc: 'blue', tail: 'plakat' } },
    { name: '단비', fish: '호박', g: { pig: 'orange', si: 's', finc: 'match', tail: 'crown' } }, { name: '하람', fish: '눈꽃', g: { pig: 'clear', si: 's', finc: 'white', tail: 'half' } }];
  // 살펴볼 물건: 이름표, 그림
  const PROP = { therm: '온도계', water: '물', food: '밥', mate: '친구', next: '옆 어항', mirror: '거울', filter: '여과기', plant: '물풀', hide: '숨을 집', lid: '뚜껑', tap: '물갈이약' };
  // 까닭. at: 어느 물건, see: 가까이 보면, fix: 고치는 법, fact: 배움 공책에 적히는 한 줄(자료는 합치기/교실/자료.md)
  const WHY = {
    cold: { at: 'therm', name: '찬물', see: v => `${v}도`, fix: '히터 달기', fact: '24~27도쯤이 좋아요. 물이 차면 기운이 빠지고 소화도 느려져요.' },
    hot: { at: 'therm', name: '뜨거운 물', see: v => `${v}도. 볕이 드는 창가예요`, fix: '그늘로 옮기기', fact: '볕이 드는 창가는 피하고, 24~27도를 지켜요.' },
    water: { at: 'water', name: '더러운 물', see: () => '뿌옇고 바닥에 찌꺼기가 있어요', fix: '물 갈기', fact: '남은 먹이와 똥이 물을 나쁘게 해요. 물은 조금씩 자주 갈아요.' },
    food: { at: 'food', name: '너무 많은 밥', see: v => `하루 ${v}번, 한 숟갈씩`, fix: '조금만 주기', fact: '하루 한두 번, 금방 다 먹을 만큼만 줘요.' },
    mate: { at: 'mate', name: '쪼는 친구', see: () => '줄무늬 물고기. 꼬리를 톡톡 건드려요', fix: '따로 살게 하기', fact: '수마트라처럼 지느러미를 쪼는 물고기와는 따로 살아요.' },
    next: { at: 'next', name: '마주 보는 수컷', see: () => '수컷이 하루 종일 마주 봐요', fix: '가림막 세우기', fact: '수컷끼리 계속 마주 보면 쉬지 못해요. 사이를 가려 줘요.' },
    mirror: { at: 'mirror', name: '하루 종일 거울', see: () => '하루 종일 붙여 뒀어요', fix: '거울 치우기', fact: '거울을 계속 보면 지쳐요. 어항에 붙여 두지 않아요.' },
    filter: { at: 'filter', name: '센 물살', see: () => '물살이 콸콸 세요', fix: '물살 줄이기', fact: '베타는 고요한 물에서 왔어요. 물살이 약해야 편해요.' },
    plant: { at: 'plant', name: '뾰족한 장식', see: () => '플라스틱이에요. 끝이 뾰족해요', fix: '부드러운 풀로', fact: '날카로운 장식에는 지느러미가 찢어져요. 매끈한 것을 골라요.' },
    hide: { at: 'hide', name: '막힌 집', see: () => '돌로 막혀서 못 들어가요', fix: '돌 치우기', fact: '숨어서 쉴 곳이 있으면 마음이 놓여요.' },
    lid: { at: 'lid', name: '열린 뚜껑', see: () => '늘 열어 둬요', fix: '뚜껑 덮기', fact: '베타는 높이 뛰어올라요. 뚜껑을 꼭 덮어요.' },
    tap: { at: 'tap', name: '그냥 수돗물', see: () => '아직 새것이에요. 수돗물만 부었대요', fix: '물갈이약 넣기', fact: '수돗물의 염소는 물고기에게 해로워요. 물갈이약을 먼저 넣어요.' } };
  const FINE = { therm: v => `${v}도`, water: () => '바닥까지 맑게 보여요', food: v => `하루 ${v === 1 ? '한' : '두'} 번, 세 알`, mate: () => '우렁이. 느릿느릿 기어가요', next: () => '사이에 가림막이 있어요', mirror: () => '가끔 잠깐만 보여 준대요', filter: () => '물살이 살랑살랑해요', plant: () => '진짜 풀이에요. 보들보들해요', hide: () => '쏙 들어가 쉴 수 있어요', lid: () => '잘 덮여 있어요', tap: () => '물 갈 때마다 넣는대요' };
  // 증상: 짧은 이름, 아이의 말, 의심할 까닭. move: 움직임으로 보이는 것(한 어항에 하나만), look: 몸에 보이는 것(health.js의 look과 같은 뜻)
  const SYM = {
    torn: { name: '찢긴 지느러미', say: '꼬리가 자꾸 찢어져요', by: ['mate', 'plant', 'water'], look: { ragged: 1 } },
    fat: { name: '볼록한 배', say: '배가 볼록해졌어요', by: ['food', 'cold'], look: { belly: 1 } },
    flare: { name: '종일 화남', say: '하루 종일 화가 나 있어요', by: ['next', 'mirror'], move: 1, look: {} },
    gasp: { name: '위에서 뻐끔', say: '물 위에서 뻐끔거리기만 해요', by: ['tap', 'hot'], move: 1, look: { clamp: .3 } },
    low: { name: '바닥에 축', say: '바닥에 누워만 있어요', by: ['cold', 'water'], move: 1, look: { clamp: .85, dark: .3 } },
    edge: { name: '구석에만', say: '구석에서 안 나와요', by: ['filter', 'hide'], move: 1, look: { clamp: .7, dark: .3 } },
    jump: { name: '뛰어오름', say: '자꾸 물 밖으로 뛰어올라요', by: ['lid', 'water'], move: 1, look: {} } };
  const LV = [[5, 1], [6, 1], [7, 2], [8, 2], [9, 3]], FACTS = Object.keys(WHY), PRIZE = [[15, 300], [40, 500], [80, 800], [150, 1200]], goal = () => PRIZE[M().gift] || [150 + (M().gift - PRIZE.length + 1) * 60, 600];   // 마지막 선물 뒤에도 별 예순 개마다 하나씩

  // ---------- 규칙 ----------
  const due = () => Core.year() >= YEAR && S().act >= 4, on = () => !!M(), grads = () => M().grads.length, learned = () => FACTS.filter(k => M().learn[k]).length;
  // 제자는 계절마다 한 명. 앞의 아이가 졸업해야 다음 아이가 온다. 늦어져도 사라지지 않는다
  const pupil = () => grads() < 4 && (Core.year() > YEAR || Core.season() >= grads()) ? grads() : -1;
  const level = () => Math.min(5, 1 + Math.floor(M().n / 5)), pick = (L, R) => L[R() * L.length | 0], done = () => M().last === S().day;
  function begin() { if (M() || !due()) return false; S().school = { day: S().day, n: 0, k: 0, grads: [], f: null, learn: {}, stars: 0, gift: 0, last: 0, c: null }; Core.save(); return true; }
  // 어항 하나를 낸다
  function deal(lvl, R = Math.random, know = {}) {
    const [np, nf] = LV[lvl - 1], quiet = ['torn', 'fat'], move = Object.keys(SYM).filter(k => SYM[k].move), twin = nf === 3 && R() < .7;
    const fresh = L => { const B = L.flatMap(k => know[k] ? [k] : [k, k, k, k]); return pick(B, R); };         // 아직 안 배운 까닭이 더 자주 나온다
    const first = FACTS.filter(k => !know[k]), all = Object.keys(SYM), lead = first.length && nf === 1 ? pick(all.filter(s => SYM[s].by.some(k => first.includes(k))), R) : pick(all, R);
    const names = nf === 1 ? [lead] : nf === 2 ? R() < .2 ? quiet : [pick(quiet, R), pick(move, R)] : twin ? [pick(quiet, R), pick(move, R)] : [...quiet, pick(move, R)], used = {}, syms = [];
    for (const s of names) { const L = SYM[s].by.filter(k => !used[WHY[k].at]), k = fresh(L); if (!k) return deal(lvl, R, know); used[WHY[k].at] = k; syms.push({ s, by: [k] }); }
    if (twin) { const T = syms.flatMap(t => SYM[t.s].by.filter(k => !used[WHY[k].at]).map(k => [t, k])), x = pick(T, R); if (!x) return deal(lvl, R, know); used[WHY[x[1]].at] = x[1]; x[0].by.push(x[1]); }   // 한 증상에 까닭이 둘
    const need = [...new Set(names.flatMap(s => SYM[s].by.map(k => WHY[k].at)))], rest = Object.keys(PROP).filter(p => !need.includes(p)); while (need.length < np && rest.length) need.push(rest.splice(R() * rest.length | 0, 1)[0]);
    const val = (p, bad) => p === 'therm' ? bad === 'cold' ? 19 + (R() * 3 | 0) : bad ? 31 + (R() * 3 | 0) : 24 + (R() * 4 | 0) : p === 'food' ? bad ? 5 + (R() * 3 | 0) : 1 + (R() * 2 | 0) : 0;
    const props = Object.keys(PROP).filter(p => need.includes(p)).map(id => ({ id, bad: used[id] || '', v: val(id, used[id]) }));
    return { lvl, props, syms, looks: Math.max(2, syms.reduce((n, x) => n + SYM[x.s].by.length - 1, 0) + (syms.some(x => x.by.length > 1) ? 1 : 0) + (lvl < 3 ? 1 : 0)), seen: [], fixed: [], miss: 0, done: 0 };
  }
  function today(R = Math.random) {
    const m = M(), s = S(), i = pupil(); if (m.c && m.c.d === s.day && !(m.c.extra && m.c.done)) return m.c; if (done()) return null; let f;
    if (i >= 0) { if (!m.f || m.f.kid !== i) { const k = KIDS[i], w = Core.wildFish('m'); w.g = Object.fromEntries(Genes.KEYS.map(q => [q, [k.g[q] || Core.COMMON[q], k.g[q] || Core.COMMON[q]]])); w.name = k.fish; m.f = { ...Core.slim(w), kid: i, x: { wild: [0, 0], nov: [0, 0] } }; } f = m.f; } else f = stray(R);
    const was = m.c ? m.c.syms.map(x => x.s).join() : ''; let c, n = 0; do c = deal(level(), R, m.learn); while (c.syms.map(x => x.s).join() === was && ++n < 9);   // 어제와 똑같은 증상은 잇달아 내지 않는다
    m.c = { ...c, d: s.day, who: i >= 0 ? i : 'pal', f }; if (i < 0 && grads() === 4 && s.day % 5 < 4) m.c.by = s.day % 5;   // 모두 졸업한 뒤에는 졸업한 아이들과 연못 꼬마가 번갈아 온다
    if (i > 0 || m.c.by != null) m.c.hunch = guess(m.c, m.c.by != null ? TERM - 1 : m.k, R); Core.save(); return m.c;
  }
  // 둘째 제자부터는 아이도 까닭을 하나 짐작해 본다. 처음에는 자주 틀리고 수업이 쌓이면 잘 맞힌다. 맞는지는 살펴봐야 안다
  function guess(c, k, R) { const bad = c.props.filter(o => o.bad), at = new Set(c.syms.flatMap(x => SYM[x.s].by.map(w => WHY[w].at))), fine = c.props.filter(o => !o.bad && at.has(o.id)); return pick(!fine.length || R() < .4 + k * .09 ? bad : fine, R).id; }
  const host = c => c.by == null ? c.who : c.by;   // 어항을 들고 온 아이
  const hunch = c => { const o = c.hunch && prop(c, c.hunch); return !o ? null : { id: o.id, open: !c.seen.includes(o.id), ok: !!o.bad }; };
  const stray = R => { const w = Core.wildFish('m'); w.name = pick(Core.NAMES.filter(n => !S().fish.some(f => f.name === n)), R); return { ...Core.slim(w), x: { wild: [0, 0], nov: [0, 0] } }; };
  function extra(R = Math.random) { const m = M(); if (!done()) return null; m.c = { ...deal(level(), R, m.learn), d: S().day, who: 'pal', extra: 1, f: stray(R) }; Core.save(); return m.c; }
  const prop = (c, id) => c.props.find(p => p.id === id), live = c => c.syms.filter(x => x.by.some(k => !c.fixed.includes(k)));
  function look(c, id) { if (c.seen.includes(id)) return true; if (c.looks < 1) return false; c.looks--; c.seen.push(id); Core.save(); return true; }
  // 고치기. 멀쩡한 것을 고치면 별이 하나 줄고, 그 물건은 멀쩡했다고 알게 된다
  function fix(c, id) {
    const p = prop(c, id); if (!p || c.done || c.fixed.includes(p.bad)) return null; if (!c.seen.includes(id)) c.seen.push(id); if (!p.bad) { c.miss++; Core.save(); return { ok: 0 }; }
    const before = live(c); c.fixed.push(p.bad); const r = { ok: 1, why: p.bad, cured: before.filter(x => !live(c).includes(x)).map(x => x.s), all: !live(c).length }; if (r.all) Object.assign(r, reward(c)); Core.save(); return r;
  }
  function reward(c) {
    const m = M(), s = S(), stars = Math.max(1, 3 - c.miss), r = { stars, coin: 0, news: [], grad: null }; c.done = stars; for (const k of c.fixed) if (!m.learn[k]) { m.learn[k] = s.day; r.news.push(k); } r.coin = r.news.length * 30;
    if (!c.extra) { r.coin += 40 + stars * 20; m.n++; m.stars += stars; m.last = s.day; if (c.who !== 'pal') { m.k++; const u = hunch(c); if (u && u.ok) r.hit = 1; if (m.k >= TERM) { m.grads.push({ i: c.who, f: m.f, day: s.day }); m.k = 0; m.f = null; r.grad = c.who; r.end = grads() === 4; s.vital += 10; s.invites++; r.gift = r.end ? 2000 : 500; s.coin += r.gift; } } else { const u = hunch(c); if (u && u.ok) r.hit = 1; } }
    s.coin += r.coin; return r;
  }
  function prize() { const m = M(), p = goal(); if (m.stars < p[0]) return 0; m.gift++; S().coin += p[1]; Core.save(); return p[1]; }
  const stays = c => M().grads.some(q => q.f.id === c.f.id);   // 졸업해서 창가에 남은 베타인가
  // 화면에 그릴 베타. 남은 증상이 몸에 보인다(health.js의 look이 sore를 읽는다)
  const kept = new WeakMap(); function fishOf(f, c) { let x = kept.get(f); if (!x) kept.set(f, x = Core.dress({ ...f }, { x: f.x, name: f.name, temper: 'calm' })); const L = c ? live(c) : [], o = {}; for (const y of L) for (const [k, v] of Object.entries(SYM[y.s].look)) o[k] = Math.max(o[k] || 0, v); x.sore = Object.keys(o).length ? { white: 0, gold: 0, ragged: 0, belly: 0, dark: 0, clamp: 0, slow: 0, low: 0, top: 0, tilt: 0, rub: 0, needle: 0, ...o } : null; x.soreKey = L.map(y => y.s).join(); return x; }

  // ---------- 그림 ----------
  const ims = {}, art = (g, id, x, y, n, foot) => { g.save(); g.translate(x, y); Pics.draw(g, id, n, { foot }); g.restore(); };
  function image(n) { const k = `${View.style}-${n}`; if (ims[k]) return ims[k]; const i = ims[k] = new Image(); i.onload = () => { i.ok = 1; Scenes.arrive(); }; i.onerror = () => setTimeout(() => delete ims[k], 9000); i.src = `art/flow/${k}.webp`; return i; }
  // 교실 그림을 바닥에 맞춰 화면에 채운다. 자리는 그림 속 비율 [가로, 세로]로 적는다
  const SILL = .527, DESK = .665, SEAT = [.2, .4, .6, .8];
  const BOARD = [.361, .1175, .284, .1025];   // 칠판의 초록 면
  const fitR = H => { const k = Math.max(W / 900, H / 1600), w = 900 * k, h = 1600 * k; return { x: (W - w) / 2, y: Math.min(0, (H - h) * .62), w, h }; };
  // 창밖의 언덕은 계절을 따른다. 유리 칸 안의 풀빛만 바꾼다
  const WINDOW = { views: [[190 / 900, 465 / 1612, 520 / 900, 328 / 1612]], below: 1 }; let aired = null; const airy = (im, n) => { const q = Core.season(), key = `${View.style}-${n}`; if (!q) return im; if (!aired || aired.of !== im || aired.q !== q) aired = { of: im, q, c: Scenes.inSeason(im, key, q, 'school', WINDOW) }; return aired.c; };
  function room(g, H, n = 'school') { const im = image(n), r = fitR(H); if (!im.ok) { Scenes.miss++; g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, W, H); if (Scenes.mist(g, n, r.x, r.y, r.w, r.h)) Scenes.mists++; return r; } g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(n === 'school' ? airy(im, n) : im, r.x, r.y, r.w, r.h); g.restore(); Scenes.unveil(g, n, () => Scenes.mist(g, n, r.x, r.y, r.w, r.h)); return r; }
  const kidArt = who => who === 'pal' ? null : 'pupil' + who, kidName = who => who === 'pal' ? '연못 꼬마' : KIDS[who].name;
  const kid = (g, who, x, y, h, t = 0) => { if (who === 'pal') return World.put(g, 'guest3', x, y, h * 1.36, Math.sin(t * 1.4) * .5, 1);   // 교실의 다른 아이들과 비슷한 키
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.4) * .012); art(g, kidArt(who), 0, 0, h, 1); g.restore(); };
  const canvas = (w, h, draw, cls) => Scenes.late(el('canvas', { width: w * D, height: h * D, class: cls, style: `width:${w}px;height:${h}px;display:block` }), g => { g.scale(D, D); draw(g); });
  // 아이 얼굴 한 칸: 전신 그림의 머리만 잘라 쓴다
  const face = (who, n = 52) => who === 'pal' ? Easy.face('guest3', n) : canvas(n, n, g => { const a = Pics.art(kidArt(who)); if (!a) return; const s = a.h * .36, k = n / s; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(a.im, a.x, a.y, a.w, s, (n - a.w * k) / 2, 0, a.w * k, n); }, 'pupilface');
  const say = (who, t) => el('div', { class: 'row kidsay' }, face(who, 58), el('p', { class: 'grow' }, el('b', {}, kidName(who)), ` "${t}"`));
  // 유리 어항의 앞면: 물 위의 빈 칸, 둥근 모서리, 비치는 빛
  const glass = (g, x, y, w, h, wide = 3) => { const R = 7, box = () => { g.beginPath(); g.roundRect(x, y, w, h, R); }; g.save(); box(); g.clip(); g.fillStyle = 'rgba(255,255,255,.34)'; g.beginPath(); g.moveTo(x + w * .07, y + h); g.lineTo(x + w * .2, y); g.lineTo(x + w * .27, y); g.lineTo(x + w * .14, y + h); g.fill(); g.restore(); box(); g.strokeStyle = 'rgba(62,88,100,.9)'; g.lineWidth = wide + 1.6; g.stroke(); box(); g.strokeStyle = 'rgba(224,242,244,.95)'; g.lineWidth = wide * .55; g.stroke(); };
  const jar = (g, f, x, y, n, t = 0, sink = 0) => { const h = n * .9, w = n * .96, X = x - w / 2, Y = y - h, s = View.snap(f, 150, 112, { flare: .45 }), bob = Math.sin(t * .9 + x) * 2; g.save(); g.save(); g.beginPath(); g.roundRect(X, Y, w, h, 7); g.clip(); g.fillStyle = 'rgba(235,246,246,.5)'; g.fillRect(X, Y, w, h); g.fillStyle = 'rgba(158,216,212,.88)'; g.fillRect(X, Y + h * .13, w, h); g.fillStyle = '#dcc79e'; g.fillRect(X, y - h * .1, w, h * .1); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(X, Y + h * .13, w, 1.5); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(s, x - n * .45, Y + h * .5 - n * .33 + sink * n + bob * (sink > 0 ? .3 : 1), n * .9, n * .672); g.restore(); glass(g, X, Y, w, h, n > 80 ? 3 : 1.8); g.restore(); };
  // 물건 하나. bad가 null이면 아직 안 본 모습
  function thing(g, id, x, y, n, p) {
    const bad = p && p.bad, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a * n, y + b * n, w * n, h * n); };
    if (id === 'therm') { art(g, 'sc_therm', x, y, n); if (p) { const a = Pics.art('sc_therm'), w = a ? n * a.w / Math.max(a.w, a.h) : n * .3, u = Math.max(.08, Math.min(1, (p.v - 12) / 24)); g.fillStyle = '#d6453a'; g.fillRect(x - w * .07, y + n * .28 - n * .62 * u, w * .14, n * .62 * u + n * .06); } }
    if (id === 'water') { if (bad) { g.fillStyle = 'rgba(122,120,52,.45)'; g.beginPath(); g.arc(x, y, n * .46, 0, 7); g.fill(); art(g, 'leafpile', x, y + n * .3, n * .5); } else art(g, 'bubble', x, y, n * .8); }
    if (id === 'food') { art(g, 'sc_food', x - (p ? n * .14 : 0), y, n * (p ? .74 : 1)); if (p) for (const [row, k] of (bad ? [6, 5, 4, 3, 2] : [3]).entries()) for (let i = 0; i < k; i++) art(g, 'pellet1', x + n * (.24 + (i - (k - 1) / 2) * .092 + (row * 7 % 3 - 1) * .008), y + n * (.42 - row * .075), n * .088); }
    if (id === 'mate') { if (!p) { g.save(); g.globalAlpha = .55; art(g, 'algae', x, y, n); g.restore(); } else bad ? art(g, 'sc_barb', x, y, n) : art(g, 'snail', x, y, n * .8); }
    if (id === 'next') { g.save(); if (p) { rival = rival || Core.dress(Genes.random(() => .37, 'm'), {}); g.drawImage(View.snap(rival, 130, 100, { flare: bad ? 1 : .3 }), x - n * .42, y - n * .3, n * .84, n * .646); } g.fillStyle = 'rgba(150,214,214,.4)'; g.fillRect(x - n * .46, y - n * .4, n * .92, n * .84); g.strokeStyle = '#5b747e'; g.lineWidth = 2; g.strokeRect(x - n * .46, y - n * .46, n * .92, n * .9); if (!p || !bad) { const a = Pics.art('cloth'), w = p ? .42 : 1; if (a) { g.imageSmoothingEnabled = true; g.drawImage(a.im, a.x, a.y, a.w * w, a.h, x - n * .5, y - n * .5, n * w, n * (p ? .97 : .8)); g.strokeStyle = 'rgba(90,70,50,.7)'; g.lineWidth = 1.5; g.strokeRect(x - n * .5, y - n * .5, n * w, n * (p ? .97 : .8)); } } g.restore(); }
    if (id === 'mirror') art(g, 'mirror', x, y, n);
    if (id === 'filter') { art(g, 'sc_filter', x, y, n); if (p) { g.strokeStyle = bad ? '#3d9fc4' : 'rgba(90,170,195,.8)'; g.lineWidth = bad ? 3.5 : 1.8; g.lineCap = 'round'; for (let i = 0; i < (bad ? 5 : 2); i++) { g.beginPath(); const yy = y + n * (-.1 + i * .13), l = n * (bad ? .75 : .3); g.moveTo(x - n * .3, yy); g.bezierCurveTo(x - n * .3 - l * .3, yy - 5, x - n * .3 - l * .6, yy + 6, x - n * .3 - l, yy); g.stroke(); } } }
    if (id === 'plant') art(g, bad ? 'sc_spike' : 'sc_soft', x, y, n);
    if (id === 'hide') { art(g, 'sc_pot', x, y, n); if (bad) art(g, 'boulder', x + n * HOLE[0], y + n * HOLE[1], n * .46); }
    if (id === 'lid') { g.save(); g.translate(x, y); if (bad) g.rotate(-.7); art(g, 'sc_lid', 0, 0, n); g.restore(); }
    if (id === 'tap') art(g, 'sc_drops', x, y, n);
  }
  let rival = null; const HOLE = [.24, .06], shot = (id, p, n = 60) => canvas(n, n, g => thing(g, id, n / 2, n / 2, n * .9, p)), whyPic = (k, n = 60) => canvas(n, n, g => { const c = { cold: 'rgba(96,160,214,.55)', hot: 'rgba(226,112,74,.5)' }[k]; if (c) { g.fillStyle = c; g.beginPath(); g.arc(n / 2, n / 2, n * .42, 0, 7); g.fill(); } thing(g, WHY[k].at, n / 2, n / 2, n * .9, { bad: k, v: { cold: 20, hot: 32, food: 6 }[k] || 0 }); });
  const rank = (n, all = 3) => el('span', { class: 'scstars', role: 'img', 'aria-label': `별 ${n} / ${all}` }, Array.from({ length: all }, (_, i) => pict('star')).map((x, i) => (i < n || x.classList.add('no'), x)));

  // ---------- 교실 ----------
  let view = null; const size = (c, box) => { const h = Math.max(280, Math.round(W * box.clientHeight / Math.max(1, box.clientWidth))); if (c.width !== W * D || c.height !== h * D) { c.width = W * D; c.height = h * D; c.blank = 1; } return h; };   // 크기를 바꾸면 그림이 지워지니, 위에 다른 창이 있어도 한 번은 다시 그린다
  function open() {
    if (!M() && !due()) return; if (view && view.p.el.isConnected) return; const p = sheet('물빛 베타 교실', [], { full: true, onclose: () => { view = null; window.place === 'village' ? World.ui(true) : Home.ui(); } }); p.el.classList.add('school'); Sound.hold('shop', p.el);
    const box = el('div', { class: 'scbox' }), c = el('canvas', { role: 'img', 'aria-label': '마을 교실' }), lay = el('div', { class: 'sclay' }), bar = el('div', { class: 'scbar' }), g = c.getContext('2d'); p.fill(box, bar); box.append(c, lay); let H = 500; const v = view = { p, draw };
    const spot = () => { H = size(c, box); const r = fitR(H), n = r.w * .275; return { r, n, x: r.x + .62 * r.w, y: r.y + DESK * r.h }; };
    // 아이 이름과 졸업까지 남은 수업은 칠판 위에 적는다. 화면이 낮아 칠판이 안 보이면 왼쪽 위 이름표로 둔다
    const board = () => { const q = lay.querySelector('.scgoal'); if (!q) return; const { r } = spot(), k = box.clientWidth / W, x = (r.x + BOARD[0] * r.w) * k, y = (r.y + BOARD[1] * r.h) * k, w = BOARD[2] * r.w * k, h = BOARD[3] * r.h * k, ok = y >= 0 && w >= 100 && h >= 62; key = ok ? [x, y, w, h].map(Math.round).join() : '-'; if (q.dataset.at === key) return; q.dataset.at = key; q.classList.toggle('chalk', ok); q.style.cssText = ok ? `left:${x}px;top:${y}px;width:${w}px;height:${h}px` : ''; };
    const place = () => { board(); if (!v.b || !v.b.isConnected) return; const { x, y, n } = spot(), k = box.clientWidth / W; v.b.style.cssText = `left:${(x - n / 2) * k}px;top:${(y - n) * k}px;width:${n * k}px;height:${n * k}px`; };
    function draw() {
      const k = today(), i = pupil(), n = M().k; v.c = k && !k.done ? k : null; const e = M().c; v.rest = !v.c && e && e.done && !e.extra && e.d === S().day ? e : null; lay.replaceChildren(); bar.replaceChildren();
      if (i >= 0) lay.append(el('div', { class: 'scgoal', role: 'img', 'aria-label': `${KIDS[i].name}의 수업 ${n} / ${TERM}` }, face(i, 34), el('b', {}, KIDS[i].name), Easy.pips(n, TERM), el('small', { 'data-far': `까지 ${TERM - n}번` }, '졸업')));
      else if (grads() < 4) lay.append(el('div', { class: 'scgoal', role: 'note' }, face(grads(), 34), el('b', {}, KIDS[grads()].name), el('small', {}, `${Core.SEASONS[grads()]}에 와요`)));
      if (v.c) { const b = el('button', { type: 'button', class: 'sctank', 'aria-label': '어항 살펴보기', onclick: () => { Sound.tap(); inspect(v.c); } }, el('span', { class: 'sctag' }, '살펴보기')); lay.append(b); v.b = b; if (M().n < 2) Easy.poke(b); }
      bar.append(v.c ? say(host(v.c), SYM[live(v.c)[0].s].say) : i < 0 && grads() < 4 ? el('p', { class: 'center' }, `${Core.SEASONS[grads()]}에 새 제자가 와요`) : v.rest ? say(host(v.rest), v.rest.by != null ? '또 놀러 올게요, 선생님!' : v.rest.who === 'pal' ? '고마워! 내일 또 올게' : stays(v.rest) ? '졸업해도 놀러 올게요!' : '고마워요! 내일 또 올게요') : el('p', { class: 'center' }, '오늘 수업은 끝! 내일 또 만나요'),
        el('div', { class: 'tiles c2 mid' }, v.c ? Easy.tile('loupe', '살펴보기', () => inspect(v.c)) : Easy.tile('loupe', '연습하기', () => { extra(); draw(); inspect(M().c); }, { full: '연습하기. 별과 졸업에는 들어가지 않아요' }), Easy.tile('note', '배움 공책', book, { badge: `${learned()}/${FACTS.length}`, dot: M().stars >= goal()[0] }))); place();
    }
    const start = () => { draw(); Games.run(c, (dt, t) => {
      if (sheets.at(-1) !== p && !c.blank) return; const { n, x, y } = spot(); c.blank = 0; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const r = room(g, H), X = u => r.x + u * r.w, Y = u => r.y + u * r.h;
      M().grads.forEach((q, i) => jar(g, fishOf(q.f), X(SEAT[i]), Y(SILL), r.w * .135, t)); const now = v.c || v.rest; if (!now) return; if (v.c || !stays(now)) jar(g, fishOf(now.f, v.c), x, y, n, t, v.c ? live(v.c).reduce((a, q) => a || ({ low: .13, gasp: -.17 })[q.s] || 0, 0) : 0); kid(g, host(now), X(.27), Math.min(H - 8, Y(.93)), Math.min(H * .47, r.h * .4), t);
      place();
    }); }; if (M()) start(); else dusty(p, box, c, lay, bar, start); return p;
  }
  // 먼지를 문질러 닦으면 옛 교실이 드러난다
  function dusty(p, box, c, lay, bar, then) {
    const g = c.getContext('2d'), dust = document.createElement('canvas'), q = dust.getContext('2d'), GX = 8, seen = new Set(); let H = 0, GY = 12, ok = 0, last = null, out = 0, press = 0; bar.append(World.portrait('granny', '"아이들이 돌아왔는데 가르칠 사람이 없구나. 이제 네가 선생님을 해 보렴."'), el('p', { class: 'center' }, '먼지를 문질러 닦아요'));
    const wipe = (x, y) => { const a = last || [x, y]; q.globalCompositeOperation = 'destination-out'; q.lineCap = 'round'; q.lineWidth = 74 * D; q.beginPath(); q.moveTo(a[0] * D, a[1] * D); q.lineTo(x * D + .01, y * D); q.stroke(); last = [x, y]; for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) if (Math.hypot((i + .5) / GX * W - x, (j + .5) / GY * H - y) < 42) seen.add(i + j * GX); if (!out && seen.size > GX * GY * .55) finish(); };
    const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }; c.style.touchAction = 'none';
    c.onpointerdown = e => { if (!ok || out) return; press = 1; last = null; try { c.setPointerCapture(e.pointerId); } catch (_) {} Sound.rustle(); wipe(...at(e)); }; c.onpointermove = e => { if (press && ok && !out) wipe(...at(e)); }; c.onpointerup = c.onpointercancel = () => { press = 0; last = null; };
    const hint = el('i', { class: 'hand pict p-hand rub', 'aria-hidden': 'true', style: 'left:50%;top:44%' }); lay.style.pointerEvents = 'none'; lay.append(hint);
    const finish = () => { out = .001; hint.remove(); begin(); Sound.big(); bar.replaceChildren(el('p', { class: 'center' }, '교실이 다시 문을 열었어요!')); setTimeout(() => { if (!p.el.isConnected) return; c.onpointerdown = c.onpointermove = null; lay.style.pointerEvents = ''; out = 2; then(); }, 1700); };
    Games.run(c, dt => { if (out > 1) return; const h = size(c, box); if (h !== H || !ok) { H = h; GY = Math.round(H / 45); dust.width = W * D; dust.height = H * D; q.setTransform(D, 0, 0, D, 0, 0); ok = image('school0').ok && image('school').ok ? 1 : 0; room(q, H, 'school0'); q.setTransform(1, 0, 0, 1, 0, 0); seen.clear(); } if (out) { out += dt * 1.1; if (out > 1) return; } g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); room(g, H, ok ? 'school' : 'school0'); if (ok) { g.globalAlpha = Math.max(0, 1 - out); g.drawImage(dust, 0, 0, W, H); g.globalAlpha = 1; } });
    return p;
  }

  // ---------- 살펴보기 ----------
  function inspect(c) {
    const p = sheet(`${josa(kidName(host(c)), '이', '가')} 데려온 ${c.f.name}`, [], { full: true, onclose: () => view && view.draw() }); p.el.classList.add('school', 'scsee'); p.el.querySelector('h2')?.append(' ', sexMark(c.f)); const box = el('div', { class: 'scbox' }), bg = el('canvas', { role: 'img', 'aria-label': '아이의 어항' }), fc = el('canvas', { class: 'scfish' + '', 'aria-hidden': 'true' }), lay = el('div', { class: 'sclay' }), bar = el('div', { class: 'scbar' }); p.fill(box, bar); box.append(bg, fc, lay);
    const g = bg.getContext('2d'), fv = new View.Fish(fc), q = { face: 1, joy: 0 }; let H = 500, back = null, marks = {}, splash = 0, asked = 0;
    const tank = () => { const y1 = H - 92, h = Math.min(236, y1 - 58); return { x0: 24, x1: 290, y0: y1 - h, y1, w: 266, h }; };
    const spot = (id, T) => ({ therm: [T.x0 + 17, T.y0 + T.h * .4, 62], filter: [T.x1 - 20, T.y0 + 14, 54], lid: [T.x0 + 84, T.y0 - 9, 118], water: [T.x0 + T.w * .56, T.y0 + 26, 34], plant: [T.x0 + 50, T.y1 - 40, 76], hide: [T.x1 - 46, T.y1 - 28, 64], mate: [T.x0 + T.w * .5, T.y1 - 24, 42], next: [327, T.y1 - 31, 60], food: [58, H - 44, 52], tap: [162, H - 46, 54], mirror: [258, H - 46, 58] })[id];
    function draw() {
      lay.replaceChildren(); bar.replaceChildren(); marks = {}; const L = live(c), first = !M().n && !c.seen.length;
      for (const o of c.props) { const seen = c.seen.includes(o.id), ok = o.bad && c.fixed.includes(o.bad), b = el('button', { type: 'button', class: 'scprop' + (ok ? ' ok' : seen ? ' seen' : ''), 'aria-label': `${PROP[o.id]}${ok ? ', 고쳤어요' : seen ? ', 봤어요' : ''}`, onclick: () => { Sound.tap(); close(o); } }, el('span', { class: 'sctag' }, ok ? icon('check') : seen ? icon('eye') : null, PROP[o.id])); lay.append(b); marks[o.id] = b; }
      const u = L.length ? hunch(c) : null; if (u) lay.append(el('button', { type: 'button', class: 'scgoal scguess', onclick: () => { Sound.tap(); if (u.open) close(prop(c, u.id)); } }, face(host(c), 30), el('span', {}, u.open ? [el('b', {}, PROP[u.id]), ' 때문일까요?'] : u.ok ? '제가 맞혔어요!' : '아니었네요')));   // 자리는 아래 칸을 채운 뒤에 잡는다(먼저 잡으면 그림 크기가 두 번 바뀌어 뒤가 지워진다)
      bar.append(el('div', { class: 'scsyms' }, c.syms.map(x => { const on = L.includes(x); return el('button', { type: 'button', class: 'scsym' + (on ? '' : ' ok'), 'aria-label': `${SYM[x.s].name}${on ? '. 의심할 것 보기' : ', 나았어요'}`, onclick: () => { Sound.tap(); if (on) suspects(x.s); } }, on ? el('b', { class: 'q' }, '?') : icon('check'), SYM[x.s].name); })), el('div', { class: 'scloupe', role: 'img', 'aria-label': `돋보기 ${c.looks}개` }, pict('loupe'), el('b', {}, `×${c.looks}`), el('span', {}, !L.length ? '다 나았어요' : !c.looks ? c.seen.some(id => !c.fixed.includes((prop(c, id) || {}).bad)) ? '본 것을 고치거나 짐작으로 골라요' : '이제 짐작으로 골라요' : first && !asked ? '아픈 곳을 먼저 눌러 봐요' : '수상한 것을 눌러 봐요')));
      if (first && L.length) { const b = asked ? marks[WHY[SYM[L[0].s].by[0]].at] : bar.querySelector('.scsym'); b && Easy.poke(b); if (b && !asked) b.lastChild.classList.add('down'); } place();
    }
    const place = () => { H = size(bg, box); const T = tank(), k = box.clientWidth / W; for (const [id, b] of Object.entries(marks)) { const [x, y, n] = spot(id, T), w = Math.max(50, Math.min(n, 74)) * k, h = Math.max(46, Math.min(n, 62)) * k; b.style.cssText = `left:${x * k - w / 2}px;top:${y * k - h / 2}px;width:${w}px;height:${h}px`; } };
    const scene = () => { const T = tank(), key = [View.style, H, c.seen.length, c.fixed.length, Scenes.miss].join(); if (back && back.key === key) return back.c; const k = document.createElement('canvas'); k.width = W * D; k.height = H * D; const z = k.getContext('2d'); z.scale(D, D); const m0 = Scenes.miss;
      { const im = image('school'); if (im.ok) { const s = 620, iw = im.naturalWidth / 900, sy = 1600 * DESK - s * (T.y1 - 4) / W, sh = s * H / W; z.imageSmoothingEnabled = true; z.drawImage(airy(im, 'school'), 140 * iw, Math.max(0, sy) * iw, s * iw, sh * iw, 0, 0, W, H); } else Scenes.miss++; }
      const dirty = prop(c, 'water') && prop(c, 'water').bad && !c.fixed.includes('water'); z.fillStyle = 'rgba(40,24,12,.22)'; z.fillRect(T.x0 + 4, T.y1, T.w - 8, 7); z.save(); z.beginPath(); z.rect(T.x0, T.y0, T.w, T.h); z.clip(); View.water('tank')(z, W, H); z.restore(); z.fillStyle = dirty && c.seen.includes('water') ? 'rgba(128,122,56,.4)' : 'rgba(255,255,255,.06)'; z.fillRect(T.x0, T.y0, T.w, T.h); z.fillStyle = 'rgba(217,195,154,.95)'; z.fillRect(T.x0, T.y1 - 13, T.w, 13);
      glass(z, T.x0, T.y0 - 16, T.w, T.h + 16);
      for (const o of c.props) { const [x, y, n] = spot(o.id, T), ok = c.fixed.includes(o.bad), seen = c.seen.includes(o.id), as = !seen ? null : ok ? { ...o, bad: '', v: o.id === 'therm' ? 25 : 1 } : o; if (o.id === 'water') { if (as) continue; art(z, 'bubble', x, y, 26); continue; } if (o.id === 'mirror' && ok || o.id === 'mate' && ok) continue; if (o.id === 'lid') { thing(z, 'lid', x, y, n, as && !as.bad ? as : { bad: as ? 'lid' : '' }); continue; } if (o.id === 'plant' && !as) { thing(z, 'plant', x, y, n, { bad: o.bad }); continue; } thing(z, o.id, x, y, n, as); }
      back = { key: Scenes.miss > m0 ? '' : [View.style, H, c.seen.length, c.fixed.length, Scenes.miss].join(), c: k }; return k; };
    Games.run(bg, (dt, t) => {
      if (sheets.at(-1) !== p && !q.joy && !bg.blank) return; H = size(bg, box); bg.blank = 0; const T = tank(), k = box.clientWidth / W; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bg.width, bg.height); g.drawImage(scene(), 0, 0); g.setTransform(D, 0, 0, D, 0, 0);
      const f = fishOf(c.f, c), mv = (live(c).find(x => SYM[x.s].move) || {}).s, mid = (T.x0 + T.x1) / 2, a = t * .55; let x = mid + Math.sin(a) * 48, y = T.y0 + T.h * .46 + Math.sin(a * 1.7) * T.h * .12, fl = .12, gape = 0, snap = 1.8;
      if (mv === 'low') { x = mid + Math.sin(t * .18) * 22; y = T.y1 - 50; fl = 0; } if (mv === 'gasp') { x = mid + Math.sin(t * .3) * 34; y = T.y0 + 38; gape = Math.max(0, Math.sin(t * 5)); } if (mv === 'edge') { x = T.x0 + 86; y = T.y1 - 104 + Math.sin(t * 6) * 1.2; fl = 0; } if (mv === 'flare') { x = mid + 26 + Math.sin(t * 1.7) * 24; fl = 1; snap = 4; }
      if (mv === 'jump') { const u = t % 3.4; x = mid + Math.sin(a) * 40; if (u < .75) { y = T.y0 + 30 - Math.sin(u / .75 * Math.PI) * 74; snap = 20; } else { y = T.y0 + T.h * .4; } if (u > .62 && u < .74) splash = 1; }
      if (q.x == null) { q.x = x; q.y = y; } const ox = q.x; q.x += (x - q.x) * Math.min(1, dt * snap); q.y += (y - q.y) * Math.min(1, dt * snap); const vx = (q.x - ox) / Math.max(dt, .001); if (Math.abs(vx) > 5 && mv !== 'flare') q.face = Math.sign(vx); if (mv === 'flare') q.face = 1; if (mv === 'edge') q.face = -1; q.fl = (q.fl || 0) + (Math.max(fl, q.joy > 0 ? .75 : 0) - (q.fl || 0)) * Math.min(1, dt * 5); q.joy = Math.max(0, q.joy - dt); splash = Math.max(0, splash - dt * 1.6);
      const e = View.extent(f, 3), s = Math.min(156, T.h * .78) / (e.r - e.l) * k, d = View.density(s); fv.size(box.clientWidth, box.clientHeight, d); fv.ready().steer(q.face, t); fv.draw(f, { d, scale: s, x: q.x * k + (500 - (e.l + e.r) / 2) * s * q.face * .55, y: q.y * k, stage: 3, now: t, time: t * (mv === 'low' ? .4 : 1), flare: q.fl, gill: mv === 'flare' ? q.fl : 0, gape, tilt: 0 });
      if (splash) { g.strokeStyle = `rgba(255,255,255,${splash})`; g.lineWidth = 2.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(q.x, T.y0 + 2, 16 + i * 12 + (1 - splash) * 20, 4 + i * 2, 0, 0, 7); g.stroke(); } }
      place();
    });
    // 증상을 누르면 의심할 것. 배운 까닭만 이름이 나온다
    function suspects(s) { const w = sheet(SYM[s].name, [el('p', { class: 'center' }, '이럴 때 살펴볼 것'), el('div', { class: 'tiles c3 mid' }, [...new Set(SYM[s].by.map(k => WHY[k].at))].map(id => { const k = SYM[s].by.filter(k => WHY[k].at === id && M().learn[k])[0]; return Easy.tile(k ? whyPic(k, 62) : shot(id, null, 62), PROP[id], () => { w.close(); close(prop(c, id)); }, { badge: c.seen.includes(id) ? '봤음' : null }); }))], { onclose: () => { if (!asked) { asked = 1; draw(); } } }); }
    // 가까이 보기. 좋은지 나쁜지는 말해 주지 않고, 보이는 것만 알려 준다
    function close(o) {
      const ok = o.bad && c.fixed.includes(o.bad); if (ok) return toast(`${PROP[o.id]}: 고쳤어요`); const had = c.seen.includes(o.id), saw = look(c, o.id); if (saw && !had) { Sound.pop(); draw(); } const fixes = o.id === 'therm' ? o.bad ? [WHY[o.bad].fix] : [o.v < 26 ? WHY.cold.fix : WHY.hot.fix] : [WHY[o.id].fix], know = FACTS.find(k => WHY[k].at === o.id && M().learn[k]);
      const w = sheet(PROP[o.id], [el('div', { class: 'scnear' }, shot(o.id, saw ? o : null, 150)), el('p', { class: 'center scread' }, saw ? o.bad ? WHY[o.bad].see(o.v) : FINE[o.id](o.v) : '돋보기를 다 써서 자세히 볼 수 없어요'), know ? el('p', { class: 'muted center' }, pict('note'), ` ${WHY[know].fact}`) : null], { foot: [btn('그대로 두기', () => w.close(), 'sub'), btn(saw ? fixes[0] : '짐작으로 고치기', () => { w.close(); mend(o); }, 'sub')] });
    }
    function mend(o) {
      const r = fix(c, o.id); if (!r) return; draw(); if (!r.ok) { Sound.bad ? Sound.bad() : Sound.tap(); return toast('여기는 멀쩡했어요. 별이 하나 줄어요', 2800); }
      Sound.good(); q.joy = 2.2; if (!r.all) return toast(r.cured.length ? `${SYM[r.cured[0]].name}: 나았어요!` : '좋아졌어요. 그런데 까닭이 하나 더 있나 봐요', 2800); lay.style.pointerEvents = 'none'; Easy.tell('star', `${josa(c.f.name, '이', '가')} 다 나았어요!`); setTimeout(() => p.el.isConnected && result(c, r, p), 1900);
    }
    draw(); return p;
  }
  function result(c, r, p) {
    Sound.big(); const f = fishOf(c.f, c), w = sheet('고마워요, 선생님!', [el('div', {}, el('div', { class: 'tank scwell' }, View.picture(f, 220, 150, { flare: .8 }))), rank(r.stars), say(host(c), c.by != null ? r.hit ? '제 짐작이 맞았죠? 친구한테 알려 줄래요!' : '아직 선생님한테 배울 게 많아요!' : c.who === 'pal' ? '우아, 지느러미를 활짝 폈어!' : r.hit ? '제가 맞혔죠? 저도 이제 보여요!' : `${josa(c.f.name, '이', '가')} 다시 헤엄쳐요!`),
      r.coin ? el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${r.coin}`)) : null, c.extra || c.who === 'pal' ? null : el('div', { class: 'row scgrow' }, face(c.who, 34), Easy.pips(r.grad == null ? M().k : TERM, TERM), el('small', {}, '졸업')),
      r.news.map(k => el('div', { class: 'note row sccard' }, whyPic(k, 56), el('div', { class: 'grow' }, el('b', {}, `새로 배움 : ${WHY[k].name}`), el('p', {}, WHY[k].fact))))], { full: true, foot: [btn('좋아요', () => w.close(), 'wide')], onclose: () => { p.close(); if (r.grad != null) party(r); } }); w.el.classList.add('school');
  }
  // 졸업: 아이의 베타가 교실 창가에 남는다
  const photo = who => { const last = who == null, H = 330, L = M().grads; return canvas(W, H, g => { const k = room(g, 640), up = 640 * .5; g.clearRect(0, 0, W, H); g.save(); g.translate(0, -Math.max(0, k.y + k.h * SILL - 120)); room(g, 640); L.forEach((q, i) => jar(g, fishOf(q.f), k.x + k.w * SEAT[i], k.y + k.h * SILL, k.w * .135)); g.restore(); const n = last ? 4 : 1; for (let i = 0; i < n; i++) kid(g, last ? i : who, W * (last ? .16 + i * .225 : .5), H + (last ? 4 : 30), last ? 168 : 200); }, 'scphoto'); };   // 넷이 함께, 또는 한 아이
  function party(r) {
    Sound.big(); const last = r.end, pic = photo(last ? null : r.grad);
    const w = sheet(last ? '모두 졸업했어요' : `${KIDS[r.grad].name}의 졸업`, [pic, last ? World.portrait('granny', '"내가 너에게 알려 준 것을, 네가 아이들에게 알려 주었구나."') : say(r.grad, `${c0(r.grad)} 여기 창가에 둘게요. 보러 올 거예요!`), el('div', { class: 'tiles c2 mid' }, Easy.loot('coin', null, `+${r.gift}`), Easy.loot('invite', '초대장', '+1', 1)), last ? el('p', { class: 'muted center' }, '이제 아이들이 번갈아 놀러 와요') : null], { full: true, foot: [btn('좋아요', () => w.close(), 'wide')], onclose: () => view && view.draw() }); w.el.classList.add('school');
  }
  const c0 = i => josa(KIDS[i].fish, '은', '는');

  // ---------- 배움 공책 ----------
  function book() {
    const m = M(); let paid = 0; for (let n; n = prize();) paid += n; if (paid) { Sound.coin(); toast(`별 선물 +${paid}코인`, 3200); } const g = goal();
    const w = sheet('배움 공책', [g ? el('div', { class: 'note row', 'aria-label': `별 ${m.stars} / ${g[0]}. ${g[1]}코인` }, pict('star'), el('span', { class: 'grow' }, meter(m.stars, g[0])), el('b', {}, `${m.stars}/${g[0]}`), pict('gift'), el('span', {}, `${g[1]}코인`)) : null,
      el('div', { class: 'tiles c3' }, FACTS.map(k => Easy.tile(m.learn[k] ? whyPic(k, 62) : el('b', { class: 'scq' }, '?'), m.learn[k] ? WHY[k].name : '아직', () => m.learn[k] ? sheet(WHY[k].name, [el('div', { class: 'scnear' }, whyPic(k, 150)), el('p', { class: 'center' }, WHY[k].fact)], { tap: 1 }) : toast('어항을 고치면 채워져요'), { off: !m.learn[k] }))),
      m.grads.length ? [el('b', {}, '졸업한 아이들'), el('div', { class: 'two' }, m.grads.map(q => el('div', { class: 'fishcard' }, el('div', { class: 'tank' }, View.picture(fishOf(q.f), 160, 118)), el('span', { class: 'row' }, face(q.i, 34), el('b', {}, KIDS[q.i].fish), el('small', {}, KIDS[q.i].name)))))] : null], { full: true, onclose: () => view && view.draw() }); w.el.classList.add('school'); return w;
  }

  // "오늘" 줄, 아침 창, 물 건너 지도
  // once: 바쁜 날에도 오늘 줄에서 밀려나지 않게 한다. 밤 창에서는 내일 할 일로 알려 놓고 낮에는 안 보였다
  function todo() {
    if (!due()) return null; if (!M()) return { pic: front(), name: '닫혀 있던 교실 문 열기', fn: open, why: 'star', once: 1 }; const c = today(); if (c && !c.done) return { pic: face(host(c), 38), name: `${josa(kidName(host(c)), '이', '가')} 교실에서 기다려요`, fn: open, why: 'study', once: +(c.who !== 'pal') };
    return Across.has('bridge') ? null : { pic: front(), name: '마을 교실', fn: open, why: 'star' };
  }
  const front = (n = 40) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => art(g, 'schoolhouse', n, n, n * 2));   // 공부의 돋보기와 헷갈리지 않게 건물 그림
  const chip = () => !due() ? null : !M() ? [front(), '교실 문 열기'] : pupil() >= 0 ? [face(pupil(), 40), '교실'] : null;
  // 물 건너 지도의 학교 건물(그림 900x1600)
  const house = g => { if (due()) art(g, 'schoolhouse', 742, 330, 300, 1); };
  const sign = () => due() ? el('button', { type: 'button', class: 'spot2 scspot', style: 'left:66%;width:33%;top:3%;height:19%', 'aria-label': '마을 교실', onclick: () => { Sound.tap(); open(); } }, el('span', { class: 'acsign' }, '교실', !M() || !done() ? el('i', { class: 'dot' }) : null)) : null;
  return { YEAR, TERM, KIDS, PROP, WHY, FINE, SYM, LV, PRIZE, due, on, begin, deal, today, extra, look, fix, live, prop, pupil, level, grads, learned, done, prize, open, inspect, book, party, photo, face, say, front, todo, chip, sign, house, fishOf };
})();
