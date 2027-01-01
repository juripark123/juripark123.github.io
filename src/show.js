// 베타 쇼의 규칙. 화면을 모르므로 node에서도 돌아간다.
// 실제 대회처럼 "아쉬운 점"에 점수를 매기고(0, 3, 5, 9, 17) 합이 가장 적은 베타가 이긴다. 희귀도는 보지 않는다.
const Contest = (() => {
  const DAYS = [4, 10], COIN = [30, 22, 16, 10], RIBBON = ['금', '은', '동', '참가'], STEP = [0, 3, 5, 9, 17], LEVEL = ['동네 쇼', '물가 쇼', '큰 쇼'];
  // 부문. ok는 나갈 수 있는 모습, make는 상대 베타를 그 모습으로 만든다
  const same = (k, id) => g => { g[k] = [id, id]; }, LONG = ['half', 'delta', 'sun', 'spade', 'rose', 'comb'];
  const DIVS = [
    { id: 'open', name: '자유 부문', text: '어떤 베타든 나갈 수 있어요', ok: () => true, make: () => {} },
    { id: 'veil', name: '베일테일 부문', text: '길게 늘어지는 꼬리', ok: t => t.tail === 'veil', make: same('tail', 'veil') },
    { id: 'girl', name: '암컷 부문', text: '당찬 아가씨들의 무대', ok: (t, f) => f.sex === 'f', make: (g, f) => { f.sex = 'f'; } },
    { id: 'long', name: '활짝 꼬리 부문', text: '하프문, 델타, 하프선, 스페이드, 로즈, 콤테일', ok: t => LONG.includes(t.tail), make: (g, f, r) => { const id = LONG[Math.floor(r() * LONG.length)]; g.tail = [id, id]; } },
    { id: 'short', name: '플라캇 부문', text: '짧고 힘찬 꼬리', ok: t => t.tail === 'plakat' || t.tail === 'hmpk', make: same('tail', 'plakat') },
    { id: 'pat', name: '무늬 부문', text: '몸에 무늬가 있는 베타', ok: t => t.pat !== 'solid', make: (g, f, r) => { if (g.pat.includes('solid')) { const L = Genes.LOCI.pat.a.filter(x => x[0] !== 'solid' && x[2] > 0), id = L[Math.floor(r() * L.length)][0]; g.pat = [id, id]; } } },
    { id: 'ear', name: '큰 귀 부문', text: '커다란 가슴지느러미', ok: t => t.ear === 'd', make: same('ear', 'd') },
    { id: 'crown', name: '크라운테일 부문', text: '왕관처럼 갈라진 꼬리', ok: t => t.tail === 'crown', make: same('tail', 'crown') },
    { id: 'dbl', name: '더블테일 부문', text: '두 갈래로 나뉜 꼬리', ok: t => t.dbl === '2', make: same('dbl', '2') },
    { id: 'giant', name: '자이언트 부문', text: '몸집이 아주 큰 베타', ok: t => t.size === 'G', make: same('size', 'G') },
    { id: 'solid', name: '단색 부문', text: '몸에 얼룩무늬가 없는 베타', ok: t => t.pat === 'solid', make: same('pat', 'solid') },
    // 야생 부문은 돌아가는 차례에 넣지 않고 쇼마다 열린다. 진짜 야생 종만 나가고, 같은 종 암수 한 쌍이면 짝 점수를 더 받는다
    { id: 'wild', name: '야생 부문', text: '모험에서 만난 야생 종. 한 마리나 한 쌍', always: 1, ok: (t, f) => !!Genes.species(f), make: (g, f, r) => { const id = f.id, k = Genes.KIN[Math.floor(r() * Genes.KIN.length)][0]; Object.assign(f, Genes.wildKin(k, r, f.sex), { id }); } }];
  // 올해의 베타: 한 해의 마지막 쇼에만 열린다. 그해 금이나 은 리본을 받은 아이가 순위표 맨 앞의 이웃 셋과 만난다
  const GRAND = { id: 'grand', name: '올해의 베타', text: '올해 금이나 은 리본을 받은 아이들', ok: (t, f) => proud(f), make: () => {} };
  const div = id => id === 'grand' ? GRAND : DIVS.find(d => d.id === id), S = () => Core.S;
  const data = () => S().show = S().show || { n: 0, best: {}, gold: {}, log: [] };       // 예전 저장에는 없으므로 처음 볼 때 만든다. pts(날마다의 순위 점수)와 crown(올해의 베타)은 처음 쓸 때 만든다
  const inSeason = day => (day - 1) % 14 + 1, isDay = day => DAYS.includes(inSeason(day));
  const next = day => { let n = 0; while (!isDay(day + n)) n++; return n; };               // 0이면 오늘
  // 자유 부문은 늘 있고, 나머지는 두 개씩 돌아가며 열린다. 다섯 번이면 모두 한 번씩 만난다
  function today(day) { day += next(day); const k = Math.floor((day - 1) / 14) * DAYS.length + DAYS.indexOf(inSeason(day)), L = DIVS.slice(1).filter(d => !d.always), i = k * 2 % L.length; return [DIVS[0], L[i], L[i + 1], ...DIVS.filter(d => d.always)]; }
  const YEAR = 56, yearOf = day => Math.floor((day - 1) / YEAR), last = day => (day - 1) % YEAR + 1 === 52;   // 겨울 10일째가 한 해의 마지막 쇼
  const proud = f => data().log.some(x => x.id === f.id && x.div !== 'grand' && x.rank < 2 && yearOf(x.day) === yearOf(S().day));
  // 심사마다 놀이가 두 가지이고 쇼가 열릴 때마다 돌아가며 바뀐다. 처음 나가는 쇼는 늘 [0, 0, 0]
  // 색: 천 고르기 / 등불 비추기. 몸가짐: 고리 지나기 / 볼 때 멈추기. 지느러미: 거울 / 사진 찍기
  const KINDS = [[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 0]], KIND = [['천', '불빛'], ['고리', '멈추기'], ['거울', '사진']];
  const nth = day => { day += next(day); return Math.floor((day - 1) / 14) * 2 + DAYS.indexOf(inSeason(day)); };   // 몇 번째 쇼인가(0부터)
  const kinds = day => data().n ? KINDS[nth(day) % 4] : KINDS[0];
  // 심사위원 [색, 몸가짐, 지느러미]. 동네 쇼는 마을 사람들이고, 단계가 오를수록 다른 고장에서 온 사람들이 앉는다. 쇼마다 자리가 조금 바뀐다
  const BENCH = [[['doctor', 'granny', 'boat']], [['tea', 'granny', 'photo'], ['doctor', 'diver', 'photo'], ['tea', 'diver', 'boat']], [['curator', 'master', 'smith'], ['tea', 'master', 'smith'], ['curator', 'diver', 'photo']], [['elder', 'scholar', 'genius']]];
  const bench = (stage, day) => { const L = BENCH[stage]; return L[nth(day) % L.length]; };
  // 오늘 잘 돌본 만큼 쇼에서 힘이 난다: 먹이, 물갈이, 같이 놀기. 안 해도 깎이지 않는다
  const ready = f => [S().fedClean[0], S().fedClean[1], f.loveDay && f.loveDay[0] === S().day && f.loveDay[1] > 0].map(x => !!x), pep = f => ready(f).filter(Boolean).length;
  const sick = f => typeof Health !== 'undefined' && !!Health.sick(f);
  const can = (f, d) => !sick(f) && !f.myth && d.ok(Genes.traits(f), f);
  // 친밀도. 하트 하나가 12이다. 동네 쇼는 하트 하나, 물가 쇼는 둘, 큰 쇼는 셋이 있어야 나간다. 연습은 누구나 한다
  // 생애 첫 쇼만은 하트 반 칸이면 된다. 넷째 날까지 돌보기만 한 아이도, 그날 쓰다듬고 놀아 주면 나갈 수 있게
  const HEART = 12, hearts = f => Math.min(5, Math.floor((f.love || 0) / HEART)), needs = d => d.id === 'grand' ? 3 : level(d.id) + 1, novice = () => !data().n, close = (f, d) => hearts(f) >= needs(d) || novice() && (f.love || 0) >= HEART / 2, trust = f => Math.min(1, (f.love || 0) / 60);
  const level = id => id === 'grand' ? 2 : Math.min(2, data().gold[id] || 0);                                   // 그 부문에서 금 리본을 받을수록 상대가 노련해진다

  // ---------- 심사 ----------
  const swim = got => got >= 7 ? 0 : got === 6 ? 3 : got === 5 ? 5 : got >= 3 ? 9 : 17;     // 빛 고리 일곱 개 가운데 지난 수
  const flare = v => v >= .9 ? 0 : v >= .76 ? 3 : v >= .6 ? 5 : v >= .25 ? 9 : 17;        // 심사위원이 볼 때 지느러미를 편 정도의 평균
  const light = v => v >= .9 ? 0 : v >= .78 ? 3 : v >= .62 ? 5 : v >= .35 ? 9 : 17;       // 등불 속에 베타가 있던 시간
  const TRICK = 2;                                                                         // 쇼 첫머리의 연습 점수(drill.js). 그 부문 춤의 별 하나에 2점씩 더해진다. 모르면 0점이고 깎이지는 않는다
  const PAIR = 2;                                                                          // 야생 부문에 같은 종 한 쌍으로 나가면
  const pts = m => 20 - m;                                                                 // 화면에 보이는 점수. 심사마다 20점이 가득이라 클수록 좋다
  const total = m => pts(m.color) + pts(m.swim) + pts(m.flare) - m.care + (m.trick || 0) + (m.pair || 0);
  const care = f => Core.dull(f) > 0 ? 3 : 0;                                              // 돌보기를 며칠 쉬어 색이 흐려졌으면
  const sum = m => m.color + m.swim + m.flare + m.care - (m.trick || 0) - (m.pair || 0);
  // 성격마다 거울 앞에서 다르다: 펴지는 빠르기, 지치는 빠르기, 기운이 돌아오는 빠르기. 더 좋은 성격은 없다(시험으로 잰다)
  const MIRROR = { calm: [3, .32, .28, '천천히 펴지만 오래 버텨요. 조금 일찍 비춰 주세요'], curious: [3.8, .37, .35, '거울 속 친구가 궁금해요. 비추면 바로 관심을 보여요'], shy: [3.4, .38, .43, '금방 지치지만 금방 기운을 차려요. 짧게 나눠 비춰 주세요'], brave: [5, .42, .38, '번쩍 펴지만 빨리 지쳐요. 딱 맞춰 비춰 주세요'], glut: [3.4, .35, .32, '간식 생각을 하다가 펴요. 느긋하게 비춰 주세요'] };
  const mirror = f => { const m = MIRROR[f.temper] || MIRROR.glut; return { up: m[0], tire: m[1] * (1 - .16 * trust(f)) * (1 - .03 * pep(f)) * (typeof Cook !== 'undefined' && Cook.starry() ? .85 : 1), rest: m[2], tip: m[3] }; };   // 친할수록 더 버틴다(하트 다섯이면 16%)

  // 거울 앞의 한순간. q = { open 편 정도, power 기운, tired }. 끝까지 지치면 기운이 돌아올 때까지 쉰다
  function hold(q, M, on, dt) {
    on = on && !q.tired; q.open = Math.max(0, Math.min(1, q.open + (on ? M.up * (1.15 - q.open) : -M.up * .55) * dt)); q.power = Math.max(0, Math.min(1, q.power + (on ? -M.tire : M.rest) * dt));
    if (q.power <= 0 && !q.tired) { q.tired = true; return 'tired'; } if (q.tired && q.power > .5) { q.tired = false; return 'back'; } return '';
  }
  const LOOK = { n: 5, soon: .85, look: 1.7, gap: r => .8 + r() * 1.5 };                    // 심사위원이 고개를 드는 횟수와 때(초)

  const ODDS = [{ color: [.3, .35, .35], swim: [.05, .2, .35, .4], flare: [.05, .2, .35, .4], care: .3 }, { color: [.45, .35, .2], swim: [.2, .4, .25, .15], flare: [.15, .4, .3, .15], care: .15 }, { color: [.6, .3, .1], swim: [.35, .4, .2, .05], flare: [.25, .45, .25, .05], care: .05 }];
  const roll = (p, r) => { let x = r(), i = 0; while (i < p.length - 1 && (x -= p[i]) >= 0) i++; return STEP[i]; };
  // 이웃마다 부문마다 기르는 베타가 한 해 동안 같다. 이름과 모습을 저장하지 않고 씨앗으로 다시 만든다
  const WHO = ['guest1', 'guest2', 'guest3', 'guest4', 'bro', 'sis', 'peddler'], seeded = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let x = Math.imul(h ^ h >>> 15, 1 | h); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
  const shuffle = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  function betta(who, d, day) { const r = seeded(`${who}/${d.id}/${yearOf(day)}`), f = Genes.random(r); d.make(f.g, f, r); return Object.assign(f, { name: Core.NAMES[Math.floor(r() * Core.NAMES.length)], temper: 'calm', love: 0, cared: day, x: { wild: [0, 0], nov: [0, 0] }, poss: {} }); }
  function rivals(d, lv, r = Math.random) {
    const day = S().day, who = d.id === 'grand' ? league(day).filter(x => x.who !== 'me').slice(0, 3).map(x => x.who) : shuffle(WHO, r).slice(0, 3), o = ODDS[lv], B = S().breeder || {}, used = new Set([...S().fish, ...(B.day === day ? B.L : []).map(x => x.f), ...(B.hold ? [B.hold.f] : [])].map(f => f.name));   // 오늘 온 브리더의 아이나 맡겨 둔 아이와도 이름이 겹치지 않게
    return who.map(w => { const f = betta(w, d, day); if (used.has(f.name)) { const N = Core.NAMES, a = N.indexOf(f.name); f.name = N.map((_, i) => N[(a + i * 7) % N.length]).find(n => !used.has(n)) || '물결'; } used.add(f.name); const two = d.id === 'wild' && r() < [.3, .5, .7][lv], mate = two ? { ...f, ...Genes.wildKin(Genes.species(f), seeded(w + '짝' + yearOf(day)), f.sex === 'm' ? 'f' : 'm'), id: f.id + '짝' } : null; return { who: w, f, ...(mate ? { mate } : null), marks: { ...(mate ? { pair: PAIR } : null), color: roll(o.color, r), swim: roll(o.swim, r), flare: roll(o.flare, r), care: r() < o.care ? 3 : 0, trick: d.id === 'open' || d.id === 'wild' ? 0 : TRICK * (r() < [0, .3, .7][lv] ? 1 : 0) } }; });   // 큰 쇼일수록 상대도 춤을 연습해 온다
  }
  // ---------- 올해 순위 ----------
  // 쇼마다 1등 5점, 2등 3점, 3등 2점, 4등 1점. 내가 만나지 않은 이웃은 다른 부문에서 점수를 받는다. 내가 쉰 날도 이웃들은 나간다
  const POINT = [5, 3, 2, 1];
  function others(day, met = []) { const r = seeded('쇼' + day), out = {}, rest = shuffle(WHO, r).filter(w => !met.includes(w)); rest.slice(0, 4).forEach((w, i) => { out[w] = POINT[i]; }); return out; }
  function league(day = S().day) {
    const y = yearOf(day), D = data(), sum = { me: 0 }; for (const w of WHO) sum[w] = 0;
    for (let d = y * YEAR + 1; d <= day; d++) { if (!isDay(d) || d === day && !(D.pts || {})[d]) continue; const old = D.log.find(x => x.day === d), P = (D.pts || {})[d] || { ...others(d), ...(old ? { me: POINT[old.rank] } : null) }; for (const [w, n] of Object.entries(P)) sum[w] += n; }
    return Object.entries(sum).map(([who, n]) => ({ who, n })).sort((a, b) => b.n - a.n || (b.who === 'me') - (a.who === 'me'));
  }
  // 순위표. 합이 같으면 내 베타가 앞선다
  const table = (f, marks, others) => [{ me: 1, f, marks }, ...others].map(x => ({ ...x, sum: sum(x.marks) })).sort((a, b) => a.sum - b.sum || (b.me || 0) - (a.me || 0));
  const prize = d => d.id === 'grand' ? [150, 90, 60, 40] : COIN.map(c => Math.round(c * [1, 1.5, 2][level(d.id)]));   // 큰 쇼일수록 상이 크다
  // 쇼에서 1등 한 아이들: { 베타 id: { g: 그때 모습, w: [[날, 부문]] } }. 도감의 액자에 저절로 걸린다. 떠난 뒤에도 모습이 남는다
  // 예전 저장은 지난 쇼 기록에서 어느 아이였는지 아는 것만 옮긴다
  const lookOf = id => Core.byId(id) || [...Object.values((S().aqua || {}).fish || {}), ...Object.values(S().homes || {}).map(h => h && h.f), ...S().hall].find(f => f && f.id === id);
  function won(L, id, day, div, f = lookOf(id)) { if (!f) return; const o = L[id] = L[id] || { w: [] }; o.g = Core.slim(f); if (!o.w.some(x => x[0] === day && x[1] === div)) o.w.push([day, div]); }
  function champs() { const D = data(); if (!D.champ) { const L = {}; for (const c of D.crown || []) won(L, c.id, (c.year - 1) * YEAR + 52, 'grand'); for (const x of [...D.log].reverse()) if (!x.rank) won(L, x.id, x.day, x.div); D.champ = L; } return D.champ; }
  // 금 리본 집안: 금 리본을 받은 부모, 그 부모로 거슬러 올라간 줄(먼 조상부터). 이 아이는 넣지 않는다
  function house(f, n = 0) { const C = champs(); return n > 30 || !f ? [] : (f.parents || []).filter(id => C[id]).map(id => [...house(C[id].g, n + 1), id]).sort((a, b) => b.length - a.length)[0] || []; }
  const lines = () => Object.entries(champs()).map(([id, c]) => [...house(c.g), id]).sort((a, b) => b.length - a.length || champs()[b.at(-1)].w.at(-1)[0] - champs()[a.at(-1)].w.at(-1)[0]);   // 가장 긴 집안부터
  const HOUSE = 100, date = day => `${yearOf(day) + 1}년째 ${Core.SEASONS[Math.floor((day - 1) / 14) % 4]} ${inSeason(day)}일`;
  function finish(d, f, marks, others0, practice) {
    const list = table(f, marks, others0), rank = list.findIndex(x => x.me), out = { list, rank, coin: 0, first: false, star: rank === 0 && list[0].sum <= 3, lead: false };
    if (typeof Stress !== 'undefined') Stress.show(f, practice); if (practice) return out; const s = S(), D = data(), pay = prize(d); out.first = D.best[d.id] == null || rank < D.best[d.id];
    if (!rank && !champs()[f.id]) { const up = house(f), far = Math.max(1, (lines()[0] || []).length); if (up.length) { out.house = [...up, f.id]; if (out.house.length > far) { out.bonus = HOUSE * Math.min(5, out.house.length); s.coin += out.bonus; } } }   // 대를 이은 첫 금 리본. 우리 집에서 가장 긴 집안이 되면 상을 더 받는다
    if (!rank) { won(champs(), f.id, s.day, d.id, f); if (typeof Strain !== 'undefined') out.own = Strain.win(f); }   // 내 품종이 처음 금 리본을 받으면 그 이름
    D.n++; if (out.first) D.best[d.id] = rank; if (!rank) D.gold[d.id] = (D.gold[d.id] || 0) + 1; D.log.unshift({ day: s.day, div: d.id, id: f.id, name: f.name || Core.breedName(f), rank, star: out.star ? 1 : 0 }); D.log.length = Math.min(30, D.log.length);
    const P = others(s.day, others0.map(x => x.who)); list.forEach((x, i) => { P[x.me ? 'me' : x.who] = POINT[i]; }); D.pts = Object.fromEntries(Object.entries(D.pts || {}).filter(([k]) => yearOf(+k) === yearOf(s.day))); D.pts[s.day] = P;
    if (d.id === 'grand') { if (!rank) (D.crown = D.crown || []).push({ year: yearOf(s.day) + 1, id: f.id, name: f.name || Core.breedName(f) }); out.lead = league()[0].who === 'me'; if (out.lead) s.decor.crown = (s.decor.crown || 0) + 1; }
    out.coin = pay[rank]; s.coin += out.coin; s.vital += 2; s.today.show = 1; Core.save(); return out;
  }
  // 연습 기록: 베타와 부문마다 [지난 점수, 가장 높은 점수]. 최근에 연습한 마흔만 둔다
  // *: 놀이가 바뀐 부문은 예전 놀이의 점수와 견주지 않고 새로 센다
  function rehearse(d, f, marks) { const P = data().prac = data().prac || {}, k = `${d.id}${d.id === 'open' || d.id === 'wild' ? '' : '**'}/${f.id}`, old = P[k], n = total(marks); delete P[k]; P[k] = [n, Math.max(n, old ? old[1] : n)]; const K = Object.keys(P); if (K.length > 40) delete P[K[0]]; return { n, last: old ? old[0] : null, best: old ? old[1] : null }; }
  const ribbons = f => data().log.filter(x => x.id === f.id), crowned = f => (data().crown || []).filter(x => x.id === f.id);
  return { TRICK, PAIR, GRAND, KIND, WHO, BENCH, bench, nth, kinds, last, yearOf, proud, ready, pep, light, pts, total, betta, league, prize, crowned, champs, house, lines, date, DIVS, COIN, RIBBON, LEVEL, MIRROR, ODDS, div, data, isDay, next, today, can, close, novice, needs, hearts, trust, sick, level, swim, flare, care, sum, mirror, hold, LOOK, rivals, table, finish, rehearse, ribbons };
})();
if (typeof module !== 'undefined') module.exports = Contest;
