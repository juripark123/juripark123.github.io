// 게임 규칙. 화면을 모르므로 node에서도 돌아간다. 상태는 S 하나에 모두 들어 있다.
const Core = (() => {
  const SLOTS = ['아침', '낮', '저녁', '밤'], SEASONS = ['봄', '여름', '가을', '겨울'];
  const TEMPERS = { calm: '느긋함', curious: '호기심', shy: '새침', brave: '용감', glut: '먹보' };
  const PRICE = [18, 32, 60, 160, 500], BREED = 40, TEST = 60, GROW = 6, YEAR = 56;
  const NAMES = ['보리', '노을', '단추', '모래', '여울', '콩이', '자두', '이슬', '호두', '바람', '나루', '유자', '감자', '달래', '구름', '솔잎', '매실', '물결', '참깨', '살구', '두부', '하루', '별이', '모과', '앵두', '쑥이', '머루', '온새', '버들', '도토리'];
  const now = () => Date.now();
  let S = null, R = Math.random;
  const pick = a => a[Math.floor(R() * a.length)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const rank = (k, id) => Genes.LOCI[k].a.findIndex(x => x[0] === id);
  const COD = Genes.COD;                                   // 겉모습만 보고 유전자를 다 알 수 있는 자리

  // ---------- 베타 ----------
  function dress(f, o = {}) {                                     // 유전 정보에 게임용 정보를 더한다
    return Object.assign(f, { name: '', temper: pick(Object.keys(TEMPERS)), love: 0, loveDay: [0, 0], cared: S ? S.day : 1, rest: 0, gen: 0, poss: {}, x: { wild: [0, 0], nov: [0, 0] } }, o);
  }
  const blood = f => !!(f && f.kin && Object.keys(f.kin).length);   // 야생 종의 피가 흐르는가
  const shown = (f, kind) => {                                    // 새 변이는 정해진 우성/열성대로 보인다
    const [a, b] = f.x ? f.x[kind] : [0, 0];
    for (const id of [a, b]) if (id && (S.novel[id].dom || a === b)) return id;
    return 0;
  };
  if (Genes.coverBy) Genes.coverBy(f => { if (!f.x || !S) return ''; const n = shown(f, 'nov'), v = n && S.novel[n]; return v && v.pat ? 'pat pig' : ''; });   // fishview.js가 덮어 그리는 것과 같은 자리
  const colorName = f => {
    const t = Genes.traits(f), shine = t.met === 'm' ? Genes.metalOf(t.pig) : ['스틸', '로얄블루', '터콰이즈'][t.bl];
    return t.si === 2 ? shine : (Genes.nameOf('pig', t.pig) + (t.si ? ' ' + shine : ''));
  };
  function breedName(f) {
    const n = shown(f, 'nov');
    return (n ? S.novel[n].name + ' ' : '') + Genes.name(f);
  }
  const NEW = ['size', 'face', 'tone', 'scale', 'snout', 'brow', 'eyes', 'iris', 'film'];       // 나중에 생긴 자리
  const newCards = f => f.family || f.myth || typeof BREEDS === 'undefined' ? 0 : BREEDS.filter(b => !S.cards[b.id] && Genes.fits(f, b)).length;   // 식구로 맞으면 도감에 새로 들어올 카드 수
  const stampsOf = f => {
    if (f.myth) return [];                                       // 환상의 베타는 진짜 형질이 아니라 도장을 찍지 않는다
    const t = Genes.traits(f);
    return ['color:' + colorName(f), 'pat:' + t.pat, 'finc:' + t.finc, 'body:' + t.body, 'finp:' + t.finp, ...(t.finq ? ['finp:' + t.finq] : []), 'tail:' + t.tail + t.dbl, 'ear:' + (t.ear === 'd' && Genes.bigEar(f) ? 'big' : t.ear), ...NEW.map(k => k + ':' + (k === 'size' && Genes.dwarf(f) ? 'dwarf' : t[k]))];
  };
  const ALL_STAMPS = (() => {
    const L = Genes.LOCI, sh = ['스틸', '로얄블루', '터콰이즈', '코퍼'], out = [];
    const add = (group, key, name) => out.push({ group, key, name });
    for (const p of L.pig.a) add('색', 'color:' + p[1], p[1]);
    for (const p of L.pig.a) for (const s0 of sh) { const s = s0 === '코퍼' ? Genes.metalOf(p[0]) : s0; add('색', `color:${p[1]} ${s}`, `${p[1]} ${s}`); }
    for (const s of [...sh, '플래티넘', '골드']) add('색', 'color:' + s, s);
    for (const p of L.pat.a) add('무늬', 'pat:' + p[0], p[1]);
    for (const p of L.tail.a) for (const d of L.dbl.a) add('꼬리', 'tail:' + p[0] + d[0], (d[0] === '2' ? '더블 ' : '') + p[1]);
    for (const p of L.finc.a) add('지느러미 색', 'finc:' + p[0], p[1]);
    for (const p of L.finp.a) add('지느러미 무늬', 'finp:' + p[0], p[1]);
    for (const p of L.body.a) add('몸 비침', 'body:' + p[0], p[1]);
    for (const [k, n] of [['n', '보통'], ['big', '빅이어'], ['d', '덤보']]) add('가슴지느러미', 'ear:' + k, n);
    for (const k of NEW) (k === 'size' ? [['n', '보통'], ['G', '자이언트'], ['dwarf', '드워프']] : L[k].a).forEach(p => add(L[k].label, k + ':' + p[0], p[1]));
    return out;
  })();
  const matches = (f, need) => { if (f.myth) return false; const t = Genes.traits(f); return Object.entries(need).every(([k, v]) => [].concat(v).some(x => Genes.shows(t, k, x))); };

  // ---------- 알아낸 유전자 ----------
  // poss[k] = 숨은 자리 후보(순위 목록). 하나로 좁혀지면 알아낸 것이다.
  function candidates(f, k) {
    if (f.poss[k]) return f.poss[k];
    if (k === 'met') return [rank(k, hiddenOf(f, k))];   // 하나만 있어도 은은하게 보이므로 눈으로 안다
    const m = Genes.main(k, ...f.g[k]), see = Genes.clue(k, ...f.g[k]); return Genes.order(k).filter(id => Genes.clue(k, m, id) === see && Genes.main(k, m, id) === m).map(id => rank(k, id));
  }
  const knows = (f, k) => COD[k] || candidates(f, k).length === 1 || studyLevel(topicOf(k)) >= 4;
  const hiddenOf = (f, k) => { const v = Genes.lead(f, k); return f.g[k][0] === v ? f.g[k][1] : f.g[k][0]; };
  function reveal(f) { for (const k of Genes.KEYS) if (!COD[k]) f.poss[k] = [rank(k, hiddenOf(f, k))]; }
  function deduce(a, b, kids) {
    const found = [];
    for (const k of Genes.KEYS) {
      if (COD[k]) continue;
      const id = i => Genes.LOCI[k].a[i][0], born = (x, y) => Genes.births(k, id(x), id(y)), show = (x, y) => born(x, y).map(b => Genes.clue(k, b[0], b[1])), sign = c => Genes.clue(k, ...c.g[k]);
      const va = rank(k, Genes.lead(a, k)), vb = rank(k, Genes.lead(b, k)), seen = [...new Set(kids.filter(c => !(c.odd || []).includes(k)).map(sign))];
      const ok = [];
      for (const x of candidates(a, k)) for (const y of candidates(b, k)) {
        const can = new Set([...show(va, vb), ...show(va, y), ...show(x, vb), ...show(x, y)]);
        if (seen.every(t => can.has(t))) ok.push([x, y]);
      }
      if (!ok.length) continue;                                   // 돌연변이가 섞이면 추리하지 않는다
      [[a, 0], [b, 1]].forEach(([p, i]) => {
        const before = candidates(p, k).length, next = [...new Set(ok.map(o => o[i]))];
        p.poss[k] = next; if (before > 1 && next.length === 1) found.push({ f: p, k, id: Genes.LOCI[k].a[next[0]][0] });
      });
      for (const c of kids) {
        if ((c.odd || []).includes(k)) continue;
        const t = rank(k, Genes.lead(c, k)), set = new Set();   // 보이는 것이 t이면 나머지 하나가 숨은 것
        for (const [x, y] of ok) for (const p of [va, x]) for (const q of [vb, y]) for (const [g, h] of born(p, q)) { const u = rank(k, g), w = rank(k, h); if (Genes.clue(k, g, h) === sign(c) && (u === t || w === t)) set.add(u === t ? w : u); }
        if (set.size) c.poss[k] = [...set];
      }
    }
    return found;
  }
  // 교배 예상. 모르는 자리가 있으면 unknown
  function predict(a, b) {
    const ga = awake(a), gb = awake(b), none = !!Genes.apart(a, b);   // 새끼가 안 생기는 짝은 나올 것이 없다
    return Genes.KEYS.map(k => {
      const L = Genes.LOCI[k].a, sure = knows(a, k) && knows(b, k) && (k !== 'film' || knows(a, 'finc') && knows(b, 'finc')), map = {}; if (none) return { k, label: Genes.LOCI[k].label, sure: true, odds: [], pct: true };
      if (sure) for (const x of ga.g[k]) for (const y of gb.g[k]) {
        for (const [g, h, p] of Genes.births(k, x, y)) { const id = COD[k] ? [g, h].filter(z => z === L[0][0]).length : Genes.clue(k, g, h); map[id] = (map[id] || 0) + .25 * p; }
      } else for (const p of [ga, gb]) map[Genes.traits(p)[k]] = 0;
      if (sure && k === 'film') { let c = 0; for (const x of ga.g.finc) for (const y of gb.g.finc) for (const [g, h, p] of Genes.births('finc', x, y)) if (Genes.over('finc', g, h) === 'cello') c += .25 * p; if (c) { map.film = c + (1 - c) * (map.film || 0); if (map.n) map.n *= 1 - c; if (!map.n) delete map.n; } }   // 투명 지느러미로 태어나면 셀로판 유전자가 없어도 비친다
      const nm = id => Genes.seen(k, id);
      return { k, label: Genes.LOCI[k].label, sure, odds: Object.entries(map).map(([id, p]) => ({ id, name: nm(id), p })).sort((x, y) => y.p - x.p), pct: studyLevel(topicOf(k)) >= 3 };
    });
  }

  // 이 짝에게서 정말로 나올 수 있는 모습인가. 숨은 유전자까지 본다. 짝을 권할 때만 쓰고, 화면에는 숨은 것을 말하지 않는다
  // 보이는 모습만으로 어림해 권하면 아무리 교배해도 안 나오는 짝을 며칠씩 권할 수 있다
  function able(a, b, need) {
    const ga = awake(a), gb = awake(b); if (Genes.apart(a, b)) return false;
    const pairs = k => { const P = []; for (const x of new Set(ga.g[k])) for (const y of new Set(gb.g[k])) P.push(...Genes.births(k, x, y).map(b => b.slice(0, 2))); return P; };
    // 자리마다 따로 본다. 모든 짝을 곱하면 조건이 여덟 개일 때 수만 가지가 된다. 다른 자리를 바꾸는 것은 눈(알비노)뿐이라 눈만 먼저 정한다
    return (need.iris ? pairs('iris') : [ga.g.iris]).some(iris => Object.keys(need).every(k => k === 'film' ? [].concat(need.film).some(v => v === 'film' ? pairs('film').some(p => Genes.over('film', ...p) === 'film') || !need.finc && pairs('finc').some(p => Genes.over('finc', ...p) === 'cello') : pairs('film').some(p => Genes.over('film', ...p) === 'n')) : (k === 'iris' ? [iris] : pairs(k)).some(p => matches({ ...ga, myth: 0, g: { ...ga.g, iris, [k]: p } }, { [k]: need[k] }))));
  }

  // 이 짝에게서 나올 수 있는, 아직 없는 품종 카드. p는 한 배에서 한 마리라도 나올 어림값, sure가 0이면 숨은 유전자를 몰라 셈하지 못한다
  // 숨은 유전자나 보이는 빛깔에 달린 카드는 셈할 수 없어, 새끼 스물넷을 미리 낳아 본 셈으로 어림한다. 전에는 언제나 나오는 것으로 쳐서 거의 안 나올 카드를 날마다 먼저 권했다
  const tried = new Map();
  function tryOut(a, b, c, rough) {
    const key = a.id + ',' + b.id; let t = tried.get(key), q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
    if (!t) { if (tried.size > 400) tried.clear(); tried.set(key, t = { looks: {}, n: {}, kids: Array.from({ length: 24 }, (_, i) => ({ ...Genes.breed(a, b, rnd), id: 'try' + i, sex: 'm', parents: [a.id, b.id] })) }); }
    const L = t.n[c.id] = t.n[c.id] || (plain => t.kids.filter(k => Genes.fits(k, plain)))({ ...c, shown: 0 }), n = Math.max(L.length, .3) / 24; if (!c.shown) return n; if (rough) return n / 2;
    // 그림을 그려 빛깔을 재는 일은 느려서 네 마리까지만, 한 마리씩 쉬는 틈에 잰다. 다 재기 전에는 권하지 않는다
    if (t.looks[c.id] == null) { t.looks[c.id] = -1; const six = L.slice(0, 4), all = six.length; let ok = 0; const end = () => { t.looks[c.id] = all ? ok / all : 0; }; if (!all) end(); else if (typeof window === 'undefined') { ok = all; end(); } else six.forEach((k, i) => { later(() => See.half(k)); later(() => { if (Genes.fits(k, c)) ok++; if (i === all - 1) end(); }); }); }
    return n * Math.max(0, t.looks[c.id]);
  }
  // 쉬는 틈에 하나씩 하는 일
  const jobs = []; let busy = 0, touched = 0; if (typeof window !== 'undefined' && window.addEventListener) for (const e of ['pointerdown', 'pointermove', 'scroll']) window.addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true });
  function later(fn, first) { first ? jobs.unshift(fn) : jobs.push(fn); if (!busy) { busy = 1; setTimeout(work, 60); } }
  function work() { if (typeof window !== 'undefined' && window.place && !['room', 'village', 'tank'].includes(window.place)) return void setTimeout(work, 1500);   // 놀이와 모험 중에는 쉰다
    if (typeof sheets !== 'undefined' && sheets.length && !sheets.some(q => q.warm)) return void setTimeout(work, 700);   // 창을 보는 동안에도 쉰다. 교실과 놀이도 창이다
    if (Date.now() - touched < 1200) return void setTimeout(work, 700);   // 손이 화면에 있는 동안에도 쉰다
    const t = performance.now(); do { const fn = jobs.shift(); try { fn && fn(); } catch (e) { console.warn(e); } } while (jobs.length && performance.now() - t < 4);   // 금방 끝나는 일은 몰아서 하고, 오래 걸린 일 뒤에는 그만큼 길게 쉰다(걸린 시간의 여섯 배, 길어야 1.5초)
    if (jobs.length) setTimeout(work, Math.min(1500, Math.max(200, (performance.now() - t) * 6))); else busy = 0; }
  // 집에 있는 동안 우리 집 짝들을 미리 셈해 둔다. 교배 창을 열 때 멈추지 않는다
  let warmed = '', seen = '';
  function warm() {
    if (typeof World !== 'undefined' && World.rooms) World.rooms(later);   // 다른 방을 미리 칠해 둔다
    if (typeof Boon !== 'undefined') Boon.ahead();
    if (typeof Book !== 'undefined' && Book.ahead) Book.ahead(later);
    if (typeof Land !== 'undefined' && Land.ahead) Land.ahead(later);
    if (typeof See !== 'undefined') { const own = [View.style, ...S.fish.map(f => f.id)].join(); if (own !== seen) { seen = own; const L = S.fish.slice(); (typeof Drawn === 'undefined' ? Promise.resolve() : Drawn.ready).then(() => { for (const f of L) later(() => See.prep([f])); }); } }
    const L = S.fish.filter(f => !f.family && !f.myth), key = [Object.keys(S.cards).length, ...L.map(f => f.id)].join(); if (!S.broods || key === warmed) return; warmed = key; const best = new Map();
    for (const m of L) if (m.sex === 'm') for (const f of L) if (f.sex === 'f') later(() => { if (key === warmed) for (const x of cardsFrom(m, f, 1)) if (x.c.shown && !((best.get(x.c) || {}).p >= x.p)) best.set(x.c, { m, f, p: x.p }); });
    later(() => { if (key === warmed) for (const b of best.values()) later(() => { if (key === warmed) cardsFrom(b.m, b.f); }); });
  }
  // rough: 짝이 많을 때 빛깔은 재지 않고 빠르게
  function cardsFrom(a, b, rough) {
    if (!a || !b || a.family || b.family) return []; const M = Object.fromEntries(predict(a, b).map(o => [o.k, o])), out = [];
    for (const c of BREEDS) { if (S.cards[c.id]) continue; let p = 1, sure = c.dust || c.shown || c.tip ? 0 : 1; for (const [k, v] of Object.entries(c.need)) { const o = M[k], hit = o ? o.odds.filter(x => [].concat(v).some(y => String(y) === (x.id === 'nm' ? 'n' : String(x.id)))) : []; if (!hit.length) { p = 0; break; } if (o.sure) p *= hit.reduce((n, x) => n + x.p, 0); else sure = 0; } if (p > 0 && !sure) p = able(a, b, c.need) ? tryOut(a, b, c, rough) : 0; if (p > 0) out.push({ c, p: 1 - (1 - p) ** 8, sure }); }
    return out.sort((x, y) => y.p - x.p || y.sure - x.sure);
  }

  // ---------- 공부 ----------
  const TOPICS = { tail: ['tail', 'dbl', 'ear'], shape: ['size', 'scale', 'snout', 'brow', 'eyes', 'iris'], color: ['pig', 'finc', 'film', 'body', 'tone', 'face'], shine: ['bl', 'si', 'met'], pattern: ['pat', 'finp'], mutation: [], nature: [], legend: [] };
  const topicOf = k => Object.keys(TOPICS).find(t => TOPICS[t].includes(k));
  const STEPS = [1, 3, 6, 10];
  const studyLevel = t => STEPS.filter(n => (S.study[t] || 0) >= n).length;
  const learn = (t, n) => { const a = studyLevel(t); S.study[t] = (S.study[t] || 0) + n; return studyLevel(t) > a ? studyLevel(t) : 0; };

  // ---------- 스스로 발전하는 변이 ----------
  // 이미 있는 이름은 권하지 않는다. 아이가 서른을 넘으면 MORE에서, 그것도 다 쓰면 번호를 붙인다. MORE는 엽서가 번호로 적지 않는 이름이라 NAMES에 넣지 않는다
  const MORE = ['초롱', '송이', '다래', '오디', '수수', '박하', '마루', '가람', '은하', '보름', '단비', '들깨', '모란', '동백', '산들', '풀잎', '햇살', '메밀', '가지', '토란', '미나리', '방울', '도담', '새싹', '돌돌이', '찰랑', '몽글', '포도', '귤이', '밤이'];
  function freshName() { const used = new Set([...S.fish, ...(typeof Aqua !== 'undefined' ? Aqua.all() : []), ...(S.opened && S.opened.kids || []), ...(S.guest && S.guest.f ? [S.guest.f] : []), ...Object.values(S.homes || {}).map(h => h && h.f).filter(Boolean)].map(f => f.name)), gone = new Set([...Object.values(S.past || {}), ...(S.mail || []), ...(S.mailq || [])].map(f => f && f.name)), free = L => L.filter(n => !used.has(n)), first = L => free(L).filter(n => !gone.has(n)), L = [first(NAMES), first(MORE), free(NAMES), free(MORE)].find(L => L.length) || [];   // 떠나보낸 아이의 이름은 남은 이름이 있는 동안 다시 쓰지 않는다. 편지에서 누구인지 헷갈린다
    if (L.length) return pick(L); const n = pick(NAMES); let i = 2; while (used.has(n + i)) i++; return n + i; }
  const NOVEL_NAMES = [['물안개', '새벽', '한지', '은실', '노을', '서리', '달무리', '꽃물', '먹빛', '비단', '윤슬', '여우비'], ['결', '꼬리', '무늬', '빛', '날개', '물결']];
  const dist = (a, b) => Math.hypot(a.len - b.len, a.spread - b.spread, a.fins - b.fins) * 2 + (a.pat === b.pat ? 0 : .6) + a.v.reduce((s, x, i) => s + Math.abs(x - b.v[i]), 0) / 9;
  function makeNovel(a, b) {
    const olds = [...a.x.nov, ...b.x.nov].filter(Boolean).map(id => S.novel[id]), base = olds.length ? pick(olds) : null;
    for (let i = 0; i < 40; i++) {
      const j = s => (R() + R() - 1) * s, r = Genes.pattern(Math.floor(R() * Genes.SEEDS));
      const n = base
        ? { ...base, v: base.v.map(x => clamp(x + j(.4))), len: clamp(base.len + j(.22) + (base.len - 1) * .25, .7, 1.45), spread: clamp(base.spread + j(.12), .7, 1.12), fins: clamp(base.fins + j(.2) + (base.fins - 1) * .25, .7, 1.4), from: base.id }
        : { pat: R() < .7 ? pick(['marble', 'koi', 'star']) : '', v: r.v, col: r.col, len: clamp(1 + j(.4), .7, 1.4), spread: clamp(1 + j(.2), .75, 1.12), fins: clamp(1 + j(.35), .75, 1.35) };
      n.id = 'n' + (Object.keys(S.novel).length + 1); n.dom = R() < .5; n.day = S.day;
      n.name = pick(NOVEL_NAMES[0]) + pick(NOVEL_NAMES[1]);
      if (Object.values(S.novel).every(o => dist(o, n) > .35 && o.name !== n.name)) { S.novel[n.id] = n; return n; }
    }
    return null;
  }

  // ---------- 교배와 성장 ----------
  const COMMON = Object.fromEntries(Genes.KEYS.map(k => { const p = COD[k] ? Genes.LOCI[k].a.map(x => x[2]) : Genes.chances(k); return [k, Genes.LOCI[k].a[p.indexOf(Math.max(...p))][0]]; }));   // 가장 자주 보이는 모습
  function awake(f) {                                             // 우리집 베타의 잠든 유전자는 가장 흔한 것으로 이어진다
    if (!f.family) return f;
    const g = {}; for (const k of Genes.KEYS) g[k] = f.g[k].map(id => S.seenGenes[k + id] ? id : COMMON[k]);
    return { ...f, g };
  }
  // 새끼들만 만든다. 배를 세거나 새 변이를 만들지 않는다. 떠난 베타의 새끼(grand.js)도 같은 규칙으로 태어난다
  function litter(a, b, n = 8) {
    if (Genes.frail(a) || Genes.frail(b)) n = 2;                  // 멜라노 암컷의 알은 둘쯤만 깬다. 아주 막지는 않는다
    const A = awake(a), B = awake(b), asleep = Genes.KEYS.filter(k => A.g[k].join() !== a.g[k].join() || B.g[k].join() !== b.g[k].join());   // 겉모습과 다르게 이어진 자리는 추리에 쓰지 않는다
    return Array.from({ length: n }, () => {
      const c = Genes.breed(A, B, R), x = {};
      x.wild = [0, 0]; x.nov = [a, b].map(p => (p.x ? p.x.nov : [0, 0])[R() < .5 ? 0 : 1]);
      if (asleep.length) c.odd = [...new Set([...(c.odd || []), ...asleep])];
      return dress(c, { x, gen: Math.max(a.gen, b.gen) + 1, muts: c.muts, parents: c.parents });
    });
  }
  const novelOdds = () => (studyLevel('mutation') >= 4 ? .05 : .03) + (typeof Boon !== 'undefined' ? Boon.scoped() : 0);   // 새 변이가 한 배에 태어날 확률. 박사님의 현미경을 볼 때마다 조금씩 오른다(boon.js)
  function brood(a, b, n = 8) {
    const kids = litter(a, b, n);
    // 나만의 변이는 배마다 따로 정한다. 오래 안 나왔다고 꼭 나오게 하지 않는다
    if (S.broods > 0 && R() < novelOdds()) {
      const n = makeNovel(a, b);
      if (n) { const c = pick(kids); c.x.nov = n.dom ? [n.id, c.x.nov[1]] : [n.id, n.id]; c.novel = n.id; }
    }
    S.broods++;
    return kids;
  }
  const fee = () => typeof Weather !== 'undefined' && Weather.rain() ? BREED / 2 : BREED;   // 비 오는 날은 반값
  const byId = id => S.fish.find(f => f.id === id) || myths().find(f => f.id === id) || pondAll().find(f => f.id === id) || S.past[id];
  const ill = f => typeof Health !== 'undefined' && Health.sick(f), ready = f => f.rest <= S.day && !ill(f);
  // 치어장. S.nursery가 가장 많이 자란 떼이고 나머지는 S.pens에 있다. S.pools는 치어장 수(없으면 1)
  const POOL_COST = [300, 900], POOLS = 3, pools = () => Math.min(POOLS, S.pools || 1), broodsNow = () => [S.nursery, ...(S.pens || [])].filter(Boolean), penFree = () => broodsNow().length < pools(), eggRoom = () => penFree() || !S.jar;   // eggRoom: 모험에서 알을 더 담아 올 자리가 있는가
  const poolCost = () => POOL_COST[pools() - 1] || 0; let newest = null;
  function line(L) { L = L.map((n, i) => [n, i]).sort((x, y) => y[0].step - x[0].step || x[1] - y[1]).map(x => x[0]); S.nursery = L[0] || null; S.pens = L.slice(1); }
  function settleIn(n) { newest = n; if (typeof Feed !== 'undefined') Feed.fry(n); line([...broodsNow(), n]); }
  const growAll = k => broodsNow().forEach(n => n.step = Math.min(GROW, n.step + k));
  function buyPool() { const c = poolCost(); if (!c || S.coin < c) return false; S.coin -= c; S.pools = pools() + 1; if (S.jar) { const j = S.jar; S.jar = null; settleIn(j); } save(); return true; }
  function whyNot(a, b) {
    if (!penFree()) return '치어장이 모두 찼어요';
    if (!a || !b) return '수컷과 암컷을 골라 주세요';
    if (Genes.apart(a, b)) return Genes.apart(a, b);
    if (ill(a) || ill(b)) return '몸이 나을 때까지 쉬어요';
    const nap = [a, b].filter(f => !ready(f)), left = Math.max(0, ...nap.map(f => f.rest - S.day)); if (nap.length) return `${nap.map(f => f.name).filter(Boolean).join(', ') || '이 아이'} 쉬는 중. ${left > 1 ? left + '일 뒤에' : '내일'} 또 할 수 있어요`;
    if (S.coin < fee() && S.broods > 0 && S.helpDay === S.day) return '코인이 부족해요';
    return '';
  }
  function mate(a, b) {
    const no = whyNot(a, b); if (no) return no;
    if (S.broods > 0) { if (S.coin >= fee()) S.coin -= fee(); else S.helpDay = S.day; }
    const more = S.broods && typeof Cook !== 'undefined' ? Cook.eggs() : 0; let kids = brood(a, b, 8 + Math.min(3, more + (S.broods && typeof Foam !== 'undefined' ? Foam.eggs(a.sex === 'm' ? a : b) : 0))); if (more) Cook.laid();   // 미리 지은 거품집이 있으면 고를 새끼가 늘어난다
    if (S.broods === 1) kids.forEach((c, i) => { c.sex = i % 2 ? 'f' : 'm'; });   // 첫 배는 암수만 고르게. 형질은 정해 두지 않는다
    if (S.broods === 1) {   // 첫 배에 똑같이 생긴 아이가 나란히 나오면 다른 형제로 바꾼다. 카드 아이로는 바꾸지 않는다
      const look = c => c.sex + JSON.stringify(Genes.traits(c)), seen = new Set();
      kids = kids.map(c => { let k = c; for (let i = 0; i < 9 && seen.has(look(k)); i++) { const n = litter(a, b, 1)[0]; n.sex = c.sex; if (!seen.has(look(n)) && !BREEDS.some(x => Genes.fits(n, x))) k = n; } seen.add(look(k)); return k; });
    }
    settleIn({ kids, step: S.broods === 1 ? GROW : 0, a: a.id, b: b.id, crowd: crowd() }); S.mated = a.sex === 'm' ? [a.id, b.id] : [b.id, a.id]; a.rest = b.rest = S.day + 1; if (typeof Stress !== 'undefined') Stress.pair(a, b); bond(a, b); save(); return '';
  }
  const STAGE = ['알', '치어', '어린 베타', '다 큰 베타'], stage = () => S.nursery ? (S.nursery.step < 1 ? 0 : S.nursery.step < 3 ? 1 : S.nursery.step < GROW ? 2 : 3) : -1;
  // 치어 떼. 고를 수 있는 새끼(kids)는 8마리 그대로이고 crowd는 떼의 수다
  const crowd = () => 40 + Math.floor(R() * 21);
  // 브라인쉬림프를 주면 떼의 90%, 치어용 사료만 주면 65%가 끝까지 자란다(게임 값). 사료만 주면 고를 새끼도 둘 준다.
  // 누가 빠지는지는 희귀도와 상관없이 고른다. 첫 배, 예전 저장, 난이도에서 끈 경우, 먹이 규칙(feed.js)이 없을 때는 빠지지 않는다
  function fryLoss(n) {
    if (!n.crowd) return; const safe = S.broods === 1 || (S.diff && S.diff.fry === 0) || typeof Feed === 'undefined', live = !safe && Feed.fry(n);
    n.grown = safe ? n.crowd : Math.round(n.crowd * (S.health && S.health.sponge ? live ? .97 : .82 : live ? .9 : .65)); if (safe || live) return;
    for (let i = S.health && S.health.sponge ? 1 : 0; i < 2 && n.kids.length > 4; i++) { let j = Math.floor(R() * n.kids.length); if (n.duet && n.kids[j].id === n.duet.id) j = (j + 1) % n.kids.length; n.kids.splice(j, 1); }   // 춤으로 부탁한 닮은 새끼(dance.js)는 빠지지 않는다
  }
  // 다 자란 새끼를 공개한다: 추리, 가설, 도장을 한꺼번에 정리한다
  function open() {
    const n = S.nursery; fryLoss(n);
    const a = byId(n.a), b = byId(n.b), out = { kids: n.kids, found: [], fresh: [], guess: null };
    if (a && b) out.found = deduce(a, b, n.kids);
    if (a && b && S.broods === 1 && n.kids.some(k => Genes.traits(k).tail === 'half' && !k.odd.includes('tail'))) for (const f of [a, b]) if (hiddenOf(f, 'tail') === 'half' && candidates(f, 'tail').length > 1) { f.poss.tail = [rank('tail', 'half')]; out.found.push({ f, k: 'tail', id: 'half' }); }
    if (S.guess) {
      const hit = n.kids.some(c => Genes.shows(Genes.traits(c), S.guess.k, S.guess.id)), up = learn(S.guess.topic, hit ? 3 : 1);
      out.guess = { ...S.guess, hit, up }; S.guess = null;
    }
    S.opened = n; S.nursery = null; line(broodsNow());
    if (S.jar && penFree()) { const j = S.jar; S.jar = null; settleIn(j); }
    save(); return out;
  }
  function keep(f, cup) {                                         // cup: 어항 대신 통에 잠시 둔다
    if (cup ? !cupIn(f) : !house(f)) return '빈 어항이 없어요';
    S.fish.push(f); S.kept++; const r = record(f); save(); return r;
  }
  // 새 식구가 큰 어항에 바로 들어갈 수 있는가: 암컷은 암컷 어항의 남는 자리에, 수컷은 비어 있는 큰 어항에
  function bigFit(f) { const t = girlTank(); if (!t || f.family || f.myth) return false; return f.sex === 'm' ? !t.girls.length : !bigSolo() && t.girls.length + 1 >= GIRLS.min && t.girls.length < GIRLS.max && !girlNo(f); }
  function keepBig(f) { if (!bigFit(f)) return '큰 어항에 자리가 없어요'; const t = girlTank(); t.girls.push(f.id); t.day = S.day; S.fish.push(f); S.kept++; const r = record(f); save(); return r; }
  // 도장과 품종 카드. 우리집 베타는 세지 않는다
  function record(f) {
    const out = { stamps: [], cards: [], coin: 0 };
    if (f.family || f.myth) return out;
    for (const k of Genes.KEYS) for (const id of COD[k] ? f.g[k] : [Genes.traits(f)[k], ...(k === 'finp' && Genes.traits(f).finq ? [Genes.traits(f).finq] : [])]) S.seenGenes[k + id] = 1;
    S.seenGenes.blB = S.seenGenes.blb = S.seenGenes.siS = S.seenGenes.sis = 1;
    for (const k of stampsOf(f)) if (!S.stamps[k]) { S.stamps[k] = S.day; out.stamps.push(k); out.coin += 20; }
    { const k = 'wild:' + Genes.species(f); if (k.length > 5 && !S.stamps[k]) { S.stamps[k] = S.day; out.stamps.push(k); out.coin += 20; } }
    if (blood(f) && f.parents) { S.wildDay = S.day; S.wildChild = 1; }
    for (const c of (typeof BREEDS === 'undefined' ? [] : BREEDS)) if (!S.cards[c.id] && Genes.fits(f, c)) { S.cards[c.id] = { day: S.day, g: slim(f) }; out.cards.push(c); out.coin += 100; }
    const nv = shown(f, 'nov'); if (nv && !S.novelSeen[nv]) S.novelSeen[nv] = { day: S.day, g: slim(f) };
    if (typeof DECOR !== 'undefined') { const L = DECOR.filter(d => d.craft && !d.fresh); out.cards.forEach(c => { const d = c.decor = L[BREEDS.indexOf(c) % L.length].id; S.decor[d] = (S.decor[d] || 0) + 1; }); }   // 카드마다 장식 하나
    S.coin += out.coin; return out;
  }
  const slim = f => ({ ...(f.myth ? { myth: f.myth } : {}), ...(f.ear != null ? { ear: f.ear } : {}), ...(f.bulk != null ? { bulk: f.bulk } : {}), ...(f.kin ? { kin: f.kin } : {}), ...(f.turn ? { turn: f.turn } : {}), id: f.id, name: f.name, g: f.g, sex: f.sex, seed: f.seed, fin: f.fin, tint: f.tint, pt: f.pt, x: f.x, parents: f.parents, gen: f.gen });
  const stampCount = () => Object.keys(S.stamps).filter(k => !k.startsWith('wild')).length;

  // ---------- 어항: 한 어항에 한 마리 ----------
  // S.tanks = { t1: { n, rack: 0 탁자 / 1부터 축양장, slot, fish: 베타 id 또는 '', items, floor, water } }. 베타가 떠나도 어항과 장식은 남는다. S.cap은 어항 수
  const DESK = 6, RACK = 6, DESK_COST = [50, 120, 220, 350], RACK_COST = [500, 1200, 1600], WITH = 2, CELL_COST = [120, 200, 350], cellCost = n => CELL_COST[Math.min(n, CELL_COST.length) - 1];   // 축양장 수에는 끝이 없다. 넷째부터는 rackCost가 값을 정한다
  const tankList = () => Object.values(S.tanks).filter(t => !t.girls && !t.cup && !t.pot).sort((a, b) => a.rack - b.rack || a.slot - b.slot), inRack = n => tankList().filter(t => t.rack === n);
  const girlTank = () => S.tanks.girls || null, potTank = () => S.tanks.pot || null, tankFor = f => tankList().find(t => t.fish === f.id || t.mate === f.id) || (girlTank() && girlTank().girls.includes(f.id) ? girlTank() : potTank() && potTank().fish === f.id ? potTank() : cups().find(t => t.fish === f.id || t.mate === f.id)), freeTanks = () => tankList().filter(t => !t.fish);
  const tankCost = n => n > S.racks || inRack(n).length >= (n ? RACK : DESK) ? 0 : n ? cellCost(n) : DESK_COST[Math.max(0, inRack(0).length - 2 - (S.first && S.first.desk ? 1 : 0) - (S.gift === 2 ? 1 : 0))];   // 0이면 자리가 없다. 선물로 받은 어항은 다음 값을 올리지 않는다
  const rackCost = () => RACK_COST[S.racks] || Math.min(3000, 1900 + 300 * Math.max(0, S.racks - RACK_COST.length));
  function addTank(n) {                                           // 자리를 정하지 않으면 빈 곳에, 없으면 축양장을 더해서 놓는다
    if (n == null) { n = 0; while (n <= S.racks && inRack(n).length >= (n ? RACK : DESK)) n++; if (n > S.racks) S.racks = n; }
    const used = inRack(n).map(t => t.slot); let slot = 0; while (used.includes(slot)) slot++;
    const id = Math.max(0, ...tankList().map(t => t.n)) + 1, t = S.tanks['t' + id] = { n: id, rack: n, slot, fish: '', items: [] }; S.cap = tankList().length; return t;
  }
  function buyTank(n) { const c = tankCost(n); if (!c || S.coin < c) return null; S.coin -= c; const t = addTank(n); save(); return t; }
  function buyRack() { const c = rackCost(); if (!c || S.coin < c) return false; S.coin -= c; S.racks++; for (let i = 0; i < WITH; i++) addTank(S.racks); save(); return true; }   // 축양장에는 어항 둘이 딸려 온다
  // 지금 가장 싸게 어항을 하나 더 놓는 법. rack이 1이면 축양장까지 함께 산다
  function nextTank() { const L = []; for (let n = 0; n <= S.racks; n++) if (tankCost(n)) L.push({ n, cost: tankCost(n), rack: 0 }); if (!L.length && rackCost()) L.push({ n: S.racks + 1, cost: rackCost(), rack: 1 }); return L.sort((a, b) => a.cost - b.cost)[0] || null; }
  function buyNext() { const o = nextTank(); if (!o || S.coin < o.cost) return null; S.coin -= o.cost; if (o.rack) S.racks++; const t = addTank(o.n); if (o.rack) for (let i = 1; i < WITH; i++) addTank(o.n); save(); return t; }
  // ---------- 야생 한 쌍 (girls.js의 Couple) ----------
  // 같은 야생 종의 암수가 교배하면 짝이 된다. 짝은 서로의 id를 mate에 적는다. 한쪽이 떠나거나 새 짝을 만나면 저절로 풀린다
  // 함께 사는 어항은 { fish: 한 아이, mate: 다른 아이 }. mate만 있고 fish가 빈 어항은 없다. 정리할 때는 둘이 한 묶음으로 움직인다
  const folk = t => !t ? [] : t.girls ? [...t.girls] : [t.fish, t.mate].filter(Boolean), sit = (t, L) => { t.fish = L[0] || ''; if (L[1]) t.mate = L[1]; else delete t.mate; };
  const kindred = (a, b) => !!a && !!b && a !== b && a.sex !== b.sex && !!Genes.species(a) && Genes.species(a) === Genes.species(b), here = id => S.fish.find(f => f.id === id) || null;
  const mateOf = f => { const m = f && f.mate && S.fish.includes(f) ? here(f.mate) : null; return m && m.mate === f.id && kindred(f, m) ? m : null; };
  const withMate = f => { const t = f && S.fish.includes(f) ? tankFor(f) : null; return t && t.mate ? here(t.mate === f.id ? t.fish : t.mate) : null; };
  function bond(a, b) { if (!S.fish.includes(a) || !S.fish.includes(b) || !kindred(a, b) || mateOf(a) === b || withMate(a) || withMate(b)) return false; a.mate = b.id; b.mate = a.id; delete a.alone; delete b.alone; return true; }
  // 짝의 어항으로 합친다. 장식이 많은 어항이 둘의 집이 되고, 다른 어항은 장식째 빈다
  function moveIn(f) {
    const m = mateOf(f); if (!m || withMate(f)) return false; const own = x => { const t = tankFor(x); return t && !t.girls && !t.cup && !t.pot ? t : null; }, a = own(f), b = own(m), to = a && b ? a.items.length > b.items.length || a.items.length === b.items.length && f.sex === 'm' ? a : b : a || b || freeTanks()[0]; if (!to) return false;
    quit(f); quit(m); sit(to, f.sex === 'm' ? [f.id, m.id] : [m.id, f.id]); delete f.alone; delete m.alone; save(); return true;
  }
  // 따로 살기. 빈 어항으로 가고, 없으면 통에 잠시 둔다. 짝인 것은 그대로라 언제든 다시 합칠 수 있다
  function split(f) { const m = withMate(f), to = freeTanks()[0]; if (!m || !to && cups().length >= CUPS) return ''; quit(f); if (to) sit(to, [f.id]); else cupIn(f); f.alone = m.alone = 1; save(); return to ? 'tank' : 'cup'; }
  // 예전 저장: 이미 함께 새끼를 낳은 같은 야생 종은 짝으로 본다
  function oldPairs() { if (S.couples) return; S.couples = 1; for (const k of [...S.fish, ...broodsNow().flatMap(n => n.kids || []), ...((S.opened || {}).kids || [])]) if (k.parents) { const [a, b] = k.parents.map(here); if (a && b && !mateOf(a) && !mateOf(b)) bond(a, b); } }
  function house(f, t = tankFor(f) || freeTanks()[0]) { if (t && t.mate === f.id) return t; if (!t || t.fish && t.fish !== f.id) return null; if (!t.girls) t.fish = f.id; return t; }
  // ---------- 잠시 빼두기: 어항을 정리하는 동안 작은 통에 둔다 ----------
  // S.tanks['c_' + 베타 id] = { cup: 1, fish, from: 있던 어항 번호, items: [] }. 베타는 늘 S.fish에 있으므로 껐다 켜도 사라지지 않는다. 자기 전에 모두 어항에 넣는다(tanks.js의 tidy)
  const CUPS = 6, cups = () => Object.values(S.tanks).filter(t => t.cup);
  function cupIn(f, from = 0, mate) { if (cups().length >= CUPS) return null; return S.tanks['c_' + f.id] = { n: 0, rack: -1, slot: 0, cup: 1, fish: f.id, ...(mate ? { mate } : {}), from, items: [] }; }
  function dropCup(c) { for (const k of Object.keys(S.tanks)) if (S.tanks[k] === c) delete S.tanks[k]; }
  function quit(f) { const t = tankFor(f); if (!t) return; if (t.girls) t.girls = t.girls.filter(id => id !== f.id); else { const L = folk(t).filter(id => id !== f.id); if (t.cup) { dropCup(t); if (L.length) S.tanks['c_' + L[0]] = t; } sit(t, L); } }   // 살던 자리를 비운다
  function takeOut(f) {
    const t = tankFor(f), me = S.fish[S.cur]; if (!t || t.cup || cups().length >= CUPS) return false; const m = withMate(f); quit(f); if (m) quit(m); cupIn(f, t.n, m && m.id);
    if (me === f) { const i = S.fish.findIndex(x => !(tankFor(x) || { cup: 1 }).cup); if (i >= 0) S.cur = i; } save(); return true;
  }
  function putBack() { for (const c of cups()) { const L = freeTanks(), t = L.find(t => t.n === c.from) || L[0]; if (!t) break; dropCup(c); sit(t, folk(c)); } save(); return cups().length; }   // 있던 어항이 비어 있으면 거기로. 못 넣은 수를 돌려준다
  // 베타를 어항 t로 옮긴다. 누가 살고 있으면 자리를 바꾼다. 안 되면 까닭을 돌려준다
  function move(f, t) {
    const a = tankFor(f), at = id => S.fish.find(x => x.id === id); if (!a || a === t) return 'same';
    const two = a.mate ? folk(a) : [f.id]; if ((t.girls || t.pot) && two[1] || a.pot && t.mate) return 'pair'; if (!two[1] && t.fish && !t.girls && !t.pot && !a.pot && !t.mate && mateOf(f) && mateOf(f).id === t.fish) { quit(f); sit(t, [t.fish, f.id]); delete f.alone; delete at(t.fish).alone; save(); return ''; }   // 짝의 어항을 고르면 함께 산다
    if (t.girls) {
      if (f.sex === 'f') return !t.girls.length ? 'few' : bigSolo() ? 'solo' : girlNo(f) || (t.girls.length >= GIRLS.max ? 'full' : girlsIn([f]) ? '' : 'few');
      if (t.girls.length && !bigSolo()) return 'girls'; const old = bigSolo(); quit(f); t.girls = [f.id]; if (old) { if (a.cup) cupIn(old); else a.fish = old.id; } save(); return '';
    }
    const old = t.fish && at(t.fish), was = folk(t); if (old && a.girls && t.mate) return 'pair'; if (old && a.girls && !(old.sex === 'm' && bigSolo())) return 'girls';
    for (const id of two) quit(at(id)); sit(t, two); if (old) { if (a.girls) a.girls = [old.id]; else if (a.cup) cupIn(old, t.n, was[1]); else sit(a, was); } save(); return '';
  }
  function arrange(L) { const M = tankList().filter(t => t.mate).map(folk); tankList().forEach((t, i) => sit(t, L[i] ? M.find(m => m.includes(L[i].id)) || [L[i].id] : [])); save(); }                  // 어항에 사는 아이들을 이 차례로 다시 앉힌다. 장식은 어항에 남는다
  // ---------- 큰 어항: 암컷 여럿이 함께, 또는 수컷 한 마리가 넓게 (girls.js). 저장 이름은 예전 그대로 girls다 ----------
  const bigSolo = () => { const t = girlTank(), f = t && t.girls.length && S.fish.find(f => f.id === t.girls[0]); return f && f.sex === 'm' ? f : null; };
  // ---------- 옹기 어항: 위에서 내려다보는 그릇에 한 마리 (pot.js) ----------
  // S.tanks.pot = { pot: 1, fish, items: [](늘 빈다), skin: 그릇, own: [산 것], floats: [{ k, x, y, r }] }. 어항 수(S.cap)에는 들지 않는다
  const POT = 800;
  function buyPot(floats = []) { if (potTank() || S.coin < POT) return false; S.coin -= POT; S.tanks.pot = { pot: 1, n: 0, rack: -1, slot: 0, fish: '', items: [], skin: 'onggi', own: [], floats }; save(); return true; }
  function potBuy(k, cost) { const t = potTank(); if (!t || t.own.includes(k) || S.coin < cost) return false; S.coin -= cost; t.own.push(k); save(); return true; }
  const GIRLS = { min: 4, max: 6, cost: 600, hide: 3, meet: 2 };
  const girlHide = () => girlTank() ? girlTank().items.filter(i => { const d = decorOf(i.id); return d.cat === 'plant' || d.size >= .3; }).length : 0;   // 숨을 만한 장식의 수
  // 함께 살 수 없는 까닭. 살 수 있으면 ''
  const girlNo = f => withMate(f) ? 'pair' : ill(f) ? 'sick' : f.temper === 'brave' ? 'brave' : f.temper === 'shy' && girlHide() < GIRLS.hide ? 'shy' : '';
  function girlMood() { const t = girlTank(), L = t ? t.girls.map(id => S.fish.find(f => f.id === id)).filter(Boolean) : []; return bigSolo() ? 'solo' : L.length < GIRLS.min ? 'few' : L.some(f => f.temper === 'shy') && girlHide() < GIRLS.hide ? 'hide' : S.day - t.day < GIRLS.meet ? 'meet' : 'good'; }
  function buyGirls() {
    if (girlTank() || S.coin < GIRLS.cost) return false; S.coin -= GIRLS.cost; const id = decorOf('fern').mood.length ? 'fern' : 'pebble'; S.decor[id] = (S.decor[id] || 0) + 2;   // 수초 두 포기가 심겨 온다
    S.tanks.girls = { n: 0, rack: -1, slot: 0, fish: '', girls: [], day: S.day, items: [{ id, x: .2, y: .86, s: .38, flip: 0 }, { id, x: .8, y: .86, s: .34, flip: 1 }] }; save(); return true;
  }
  function girlsIn(L) {                                           // 한꺼번에 넣는다. 식구가 늘면 다시 알아 가는 날이 필요하다
    const t = girlTank(); if (!t || !L.length || bigSolo() || t.girls.length + L.length > GIRLS.max || t.girls.length + L.length < GIRLS.min || L.some(f => f.sex !== 'f' || t.girls.includes(f.id) || girlNo(f))) return false;
    for (const f of L) { quit(f); t.girls.push(f.id); } t.day = S.day; save(); return true;
  }
  function girlOut(f) { const t = girlTank(), to = freeTanks()[0]; if (!t || !to || !t.girls.includes(f.id)) return false; t.girls = t.girls.filter(id => id !== f.id); to.fish = f.id; save(); return true; }
  function bigEmpty() {                                           // 큰 어항을 비운다. 빈 어항부터 쓰고 모자라면 통에 둔다. 다 못 옮기면 아무도 옮기지 않는다
    const t = girlTank(); if (!t || freeTanks().length + CUPS - cups().length < t.girls.length) return false;
    for (const id of [...t.girls]) { const f = S.fish.find(f => f.id === id), to = freeTanks()[0]; quit(f); if (to) to.fish = id; else cupIn(f); } save(); return true;
  }
  function swapTanks(a, b) { const x = folk(a); sit(a, folk(b)); sit(b, x); save(); }
  // ---------- 환상의 베타는 어항이 아니라 환상의 정원에서 산다 (mythgarden.js) ----------
  // S.dream.home = { 아이: 베타 }. 한 종에 한 마리. S.fish에 없으니 돌보기, 어항 수, 쇼, 부탁과 상관없다
  const garden = () => { const d = S.dream = S.dream || { day: 0, in: [], got: {} }; return d.home = d.home || {}; };
  const myths = () => Object.values((S.dream || {}).home || {}), mythOf = id => ((S.dream || {}).home || {})[id] || S.fish.find(f => f.myth === id) || null;
  function toGarden(f) { const h = garden(); if (!h[f.myth]) { if (f.since == null) f.since = S.day; h[f.myth] = f; } save(); return h[f.myth]; }
  // 예전 저장: 어항에 살던 아이는 이름과 친밀도 그대로 옮기고 어항은 장식째 비운다. 전에 만났지만 함께 살지 않던 아이도 온다
  // 저장에는 보통 베타가 한 마리는 있어야 해서, 환상의 베타뿐이면 마지막 한 마리는 식구가 생길 때까지 어항에 남는다
  function toDream() {
    const met = (S.myth || {}).met || {}; if (!S.fish.some(f => f.myth) && Object.keys(met).every(mythOf)) return;
    const h = garden(), me = S.fish[S.cur]; let L = S.fish.filter(f => f.myth); if (L.length === S.fish.length) L = L.slice(1);
    for (const f of L) { quit(f); delete f.ill; S.fish = S.fish.filter(x => x !== f); S.stand = (S.stand || []).map(s => s && s.id === f.id ? null : s); if (h[f.myth]) continue; h[f.myth] = f; (S.dream.moved = S.dream.moved || []).push(f.myth); }
    S.cur = Math.max(0, S.fish.indexOf(me));
    for (const id of Object.keys(met)) if (Genes.MYTH[id] && !mythOf(id)) { const f = dress(Genes.makeMyth(id, R)); f.since = met[id]; h[id] = f; }
  }
  // ---------- 야생 물터: 야생 베타가 집 어항 밖에서 산다 (wildpond.js) ----------
  // S.wildpond = { day: 처음 온 날, home: { 종: { m: 수컷, f: 암컷 } } }. S.fish에 없으니 어항 수, 돌보기, 쇼, 부탁과 상관없다. 교배와 쇼는 집에 데려와서 한다
  const pondHome = () => { const p = S.wildpond = S.wildpond || { day: 0, home: {} }; return p.home = p.home || {}; }, pondAt = (k, sex) => (((S.wildpond || {}).home || {})[k] || {})[sex] || null;
  const pondAll = () => Object.values((S.wildpond || {}).home || {}).flatMap(x => [x.m, x.f]).filter(Boolean), pondOpen = () => { pondHome(); const first = !S.wildpond.day; if (first) { S.wildpond.day = S.day; save(); } return first; };
  // 못 보내는 까닭: 야생 종이 아님, 아픔, 그 자리에 이미 누가 있음, 집에 두 마리뿐
  const pondNo = f => !f || f.family || f.myth || !Genes.species(f) ? 'kind' : ill(f) ? 'sick' : pondAt(Genes.species(f), f.sex) ? 'full' : S.fish.includes(f) && S.fish.length <= 2 ? 'last' : '';
  // 보낸다. 모험에서 바로 온 아이면 도장과 카드를 돌려준다. swap: 물터의 같은 자리 아이가 이 아이의 어항 자리로 온다
  function toPond(f, swap) {
    const no = pondNo(f), k = Genes.species(f), own = S.fish.includes(f); if (no && !(swap && own && no === 'full')) return null; const h = pondHome(), old = pondAt(k, f.sex), me = S.fish[S.cur]; let r = {};
    if (own) {
      const t = tankFor(f), m = withMate(f); if (old && t) { const L = folk(t).map(id => id === f.id ? old.id : id); if (t.girls) t.girls = L; else { if (t.cup) { dropCup(t); S.tanks['c_' + L[0]] = t; } sit(t, L); } if (m) { old.mate = m.id; m.mate = old.id; } } else quit(f);
      S.fish = S.fish.filter(x => x !== f); S.stand = (S.stand || []).map(s => s && s.id === f.id ? null : s); if (old) { rested(old); S.fish.push(old); } S.cur = Math.max(0, S.fish.indexOf(me === f ? old : me));
    } else { S.kept++; r = record(f); }
    (h[k] = h[k] || {})[f.sex] = f; delete f.st; f.cared = 1e9;   // 물터에서는 돌보지 않아도 되고, 지친 것도 풀린다
    const o = pondAt(k, f.sex === 'm' ? 'f' : 'm'), away = x => { const m = here(x.mate); return m && m.mate === x.id; }; if (o && !away(o) && !away(f)) { o.mate = f.id; f.mate = o.id; } save(); return r;
  }
  // 한 쌍이 집의 어항 하나에 함께 들어온다(물길 끝 섬). 빈 어항이 없으면 까닭을 돌려준다
  function keepPair([a, b]) { const t = freeTanks()[0]; if (!t) return '빈 어항이 없어요'; S.fish.push(a, b); a.mate = b.id; b.mate = a.id; sit(t, a.sex === 'm' ? [a.id, b.id] : [b.id, a.id]); S.kept += 2; const x = record(a), y = record(b); save(); return { stamps: [...x.stamps, ...y.stamps], cards: [...x.cards, ...y.cards], coin: x.coin + y.coin }; }
  function rested(f) { f.cared = S.day; delete f.st; delete f.alone; }
  // 집으로 데려온다. 한 쌍은 한 어항에, 집에 짝이 혼자 살면 그 어항에. 돌려주는 값: tank, mate, cup(통에 잠시), 자리가 없으면 빈 글자
  function fromPond(L) {
    L = L.filter(f => pondAll().includes(f)).sort((a, b) => a.sex === 'm' ? -1 : 1); if (!L.length) return ''; const f = L[0], m = L.length < 2 ? here(f.mate) : null, t = m && m.mate === f.id && kindred(f, m) ? tankFor(m) : null, free = freeTanks()[0]; let to = 'tank';
    if (t && !t.girls && !t.cup && !t.pot && !t.mate) { sit(t, f.sex === 'm' ? [f.id, m.id] : [m.id, f.id]); to = 'mate'; } else if (free) sit(free, L.map(x => x.id)); else if (cupIn(f, 0, L[1] && L[1].id)) to = 'cup'; else return '';
    if (L[1]) { L[0].mate = L[1].id; L[1].mate = L[0].id; } const h = pondHome(), k = Genes.species(f); for (const x of L) { delete h[k][x.sex]; rested(x); S.fish.push(x); } if (!h[k].m && !h[k].f) delete h[k]; save(); return to;
  }
  function settle() {                                             // 예전 저장을 옮기고, 집 없는 베타가 없게 한다
    const old = S.tanks, L = Object.values(old);
    if (!L.length || L.some(t => t.fish == null)) { S.tanks = {}; S.racks = 0; const n = Math.max(2, S.fish.length, Math.min(DESK + RACK * RACK_COST.length, S.fish.length + Math.max(0, (S.cap || 0) - 6))); for (let i = 0; i < n; i++) { const t = addTank(), f = S.fish[i]; if (f) Object.assign(t, old[f.id] || {}, { fish: f.id }); } }   // 예전에 돈 주고 늘린 칸도 어항으로 돌려준다
    for (const t of [...tankList(), ...cups()]) if (t.mate) { const a = here(t.fish), b = here(t.mate); if (!a || !b || a === b || a.sex === b.sex || tankFor(b) !== t) sit(t, a ? [a.id] : b && tankFor(b) === t ? [b.id] : []); }
    for (const t of tankList()) if (t.fish && (!S.fish.some(f => f.id === t.fish) || tankFor({ id: t.fish }) !== t)) t.fish = '';
    if (girlTank()) girlTank().girls = girlTank().girls.filter((id, i, a) => a.indexOf(id) === i && S.fish.some(f => f.id === id) && !tankList().some(t => t.fish === id || t.mate === id));
    { const t = potTank(); if (t) { t.items = []; t.floats = Array.isArray(t.floats) ? t.floats : []; t.own = t.own || []; delete t.mate; if (t.fish && (!S.fish.some(f => f.id === t.fish) || tankFor({ id: t.fish }) !== t)) t.fish = ''; } }
    for (const c of cups()) if (!S.fish.some(f => f.id === c.fish) || tankFor({ id: c.fish }) !== c) for (const k of Object.keys(S.tanks)) if (S.tanks[k] === c) delete S.tanks[k];
    for (const f of S.fish) if (!tankFor(f)) house(f, freeTanks()[0] || addTank());
    S.cap = tankList().length; oldPairs(); toDream();
  }

  // ---------- 분양과 진열 ----------
  // 등급의 값에 희귀 형질마다의 덤(Genes.near의 coin)을 더한다. 안 어울리게 겹쳐 덤이 0보다 작으면 그만큼 빼고, 아무리 내려도 5코인은 받는다. 고급(60코인)이거나 덤이 있는 아이는 같은 등급을 잇달아 보낼수록 값이 LOW 쪽으로 내려가고, 하루에 두 마리만큼 다시 오른다. S.glut = { 등급: [보낸 수, 날] }
  const LOW = [18, 32, 35, 45, 60], glut = t => { const q = (S.glut || {})[t]; return q ? Math.max(0, q[0] - 2 * (S.day - q[1])) : 0; }, extra = f => Genes.near(f).coin, fancy = f => Genes.tier(f) > 1 || extra(f) > 0, sent = f => { const t = Genes.tier(f); if (fancy(f)) (S.glut = S.glut || {})[t] = [glut(t) + 1, S.day]; };
  const priceAt = (f, n) => { const t = Genes.tier(f); const x = extra(f); return Math.round(Math.max(5, LOW[t] + (PRICE[t] - LOW[t] + Math.max(0, x)) * .7 ** n + Math.min(0, x)) * (1 + Math.floor(f.fd ? f.fd.glow : 0) / 100)); }, price = f => priceAt(f, glut(Genes.tier(f)));
  const priceAll = L => { const n = {}; return L.reduce((a, f) => { const t = Genes.tier(f); n[t] = n[t] ?? glut(t); return a + priceAt(f, fancy(f) ? n[t]++ : n[t]); }, 0); };   // 차례로 모두 보냈을 때 받는 값
  const priceNote = f => (leaves(f).trim() + ' ' + worth(f)).trim(), worth = f => fancy(f) && glut(Genes.tier(f)) ? '요즘 귀한 아이를 많이 분양해서 값이 내렸어요. 며칠 쉬면 다시 올라요.' : '', leaves = f => { const m = withMate(f); return m ? ` 함께 살던 짝 ${m.name || breedName(m)}만 남아요.` : ''; };      // 윤기만큼 많아야 20% 더
  function part(f) {                                              // 떠나보내도 가계도와 사진은 남는다
    S.past[f.id] = { ...slim(f), poss: f.poss, left: S.day }; S.fish = S.fish.filter(x => x !== f); S.hall = S.hall.filter(x => x); S.stand = S.stand.map(s => s && s.id === f.id ? null : s);
    quit(f); if (S.cur >= S.fish.length) S.cur = 0;
  }
  function adopt(f, mult = 1) {
    if (f.family || f.myth) return 0;
    if (S.fish.includes(f) && S.fish.length <= 2) return 0;      // 마지막 두 마리는 남겨 둔다
    const c = Math.round(price(f) * mult); if (typeof Mail !== 'undefined' && S.fish.includes(f)) Mail.sent(f); S.coin += c; S.sold++; sent(f); if (S.fish.includes(f)) part(f); else S.past[f.id] = { ...slim(f), poss: f.poss, left: S.day }; save(); return c;
  }
  const MOOD = f => { const t = Genes.traits(f), m = new Set(); if (blood(f)) m.add('green');
    if (t.si === 2) m.add(t.met === 'm' ? t.pig === 'clear' ? 'light' : 'warm' : 'cool'); else { m.add({ red: 'warm', orange: 'warm', yellow: 'warm', black: 'dark', clear: 'light', choco: 'warm', violet: 'cool', melano: 'dark' }[t.pig]); if (t.si) m.add(t.met === 'm' ? 'warm' : 'cool'); }
    if (t.finc === 'white' || t.film === 'film' && t.finc !== 'black') m.add('light'); if (t.finc === 'black') m.add('dark'); return m; };
  const nightPrice = f => Math.round(price(f) * 1.2 * (1 + .1 * stars(f)));   // 진열대에 팔려고 내놓은 아이가 밤에 떠날 때의 값
  function stars(f) {
    const its = (tankFor(f) || { items: [] }).items, m = MOOD(f), hit = its.filter(i => (decorOf(i.id).mood || []).some(x => m.has(x))).length;
    return !its.length ? 0 : hit >= 3 ? 3 : hit >= 1 ? 2 : 1;
  }
  const decorOf = id => (typeof DECOR === 'undefined' ? [] : DECOR).find(d => d.id === id) || { id, name: id, mood: [] };

  // ---------- 시간 ----------
  const season = () => Math.floor((S.day - 1) % YEAR / 14), yearDay = () => (S.day - 1) % YEAR + 1, year = () => Math.floor((S.day - 1) / YEAR) + 1;
  function step(n = 1) {
    const out = { days: 0, sold: [], news: [] };
    for (let i = 0; i < n; i++) {
      growAll(1);
      if (++S.slot > 3) morning(out);
    }
    save(); return out;
  }
  function sleep() { growAll(4 - S.slot); const out = { days: 0, sold: [], news: [] }; morning(out); save(); return out; }
  let turned = null;                                              // 오늘 무늬가 바뀐 마블과 바뀌기 전 모습
  function morning(out) {
    if (cups().length) putBack();                                 // 자지 않고 밤을 넘겨도 빈 어항이 있으면 들어간다
    if (typeof Night !== 'undefined') Night.dusk();
    const before = season(), kept = [S.fedClean[1], S.fedClean[0] && S.fedClean[1]]; S.slot = 0; S.day++; out.days++; S.today = {}; S.fedClean = [0, 0];
    if (typeof Annex !== 'undefined') Annex.morning(out);
    S.stand.forEach((s, i) => { if (s && s.sell) { const f = byId(s.id); if (!f || f.myth || !S.fish.includes(f) || S.fish.length <= 2) return; const c = nightPrice(f); S.coin += c; S.sold++; sent(f); out.sold.push({ name: f.name || breedName(f), coin: c }); if (typeof Mail !== 'undefined') Mail.sent(f); part(f); S.stand[i] = null; S.vital += 2; } });
    for (const t of tankList()) if (t.mate) for (const f of folk(t).map(here)) if (f) love(f, 1);   // 함께 사는 짝도 날마다 조금씩 더 친해진다
    { const t = potTank(), f = t && t.fish && t.floats.length && here(t.fish); if (f) love(f, 1); }   // 물에 뜬 잎이 있는 옹기에서도 날마다 조금씩
    if (girlTank() && ['good', 'solo'].includes(girlMood())) for (const id of girlTank().girls) { const f = S.fish.find(f => f.id === id); if (f) love(f, 1); }   // 사이좋은 어항에서는 날마다 조금씩 더 친해진다
    if (season() !== before) driftWild();
    if (S.day === YEAR + 1) { out.news.push('festival'); if (S.act < 4) S.act = 4; }
    if (S.day > YEAR + 1 && yearDay() === 1) { out.news.push('wish'); S.wish = null; }
    if (S.mode === 'story' && [12, 26, 40, 54].includes(S.day) && !S.lanterns[season()]) out.news.push('soon');
    if (S.act >= 2 && S.day % 7 === 0) out.news.push('peddler');
    S.order = null; ordersOfDay(); refillQuests(); if (typeof Keep !== 'undefined') Keep.morning();
    if (typeof Health !== 'undefined') out.news.push(...Health.morning({ clean: kept[0], cared: kept[1], busy: out.news.length > 0 }));
    if (S.act >= 2 && typeof Contest !== 'undefined' && Contest.isDay(S.day)) out.news.push('show');
    if (typeof Breeder !== 'undefined') { const m = Breeder.morning(); if (m) out.news.push(m); }
    if (typeof Weather !== 'undefined' && Weather.of(S.day)) out.news.push('sky');
    if (typeof Mail !== 'undefined') { const m = Mail.morning(); if (m) out.news.push(m); }
    if (typeof Birthday !== 'undefined') { const m = Birthday.morning(); if (m) out.news.push(m); }
    if (typeof Fair !== 'undefined') { const m = Fair.morning(); if (m) out.news.push(m); }
    if (typeof Rival !== 'undefined' && (!out.news.length || Rival.over() && out.news.every(n => ['show', 'peddler', 'birth', 'fair', 'sky'].includes(n)))) {   /* 겨루기가 끝난 날은 창이 안 뜨는 소식이 있어도 결과를 알린다. 그러지 않으면 '오늘까지'가 며칠씩 이어진다 */  const m = Rival.morning(); if (m) out.news.push(m); }
    if (typeof Guest !== 'undefined' && !out.news.length) { const m = Guest.morning(); if (m) out.news.push(m); }
    if (typeof Native !== 'undefined') Native.morning(); if (typeof Plants !== 'undefined') Plants.morning();   // 푹 쉬는 어항
    if (typeof MythWay !== 'undefined') { const m = MythWay.morning(); if (m) out.news.push(m); }   // 찾아오는 환상의 베타
    if (typeof Land !== 'undefined') { const m = Land.morning(); if (m) out.news.push(m); }
    if (typeof Boon !== 'undefined' && Boon.come()) out.news.push('art');   // 화가의 그림이 도착한다
    if (typeof Feed !== 'undefined') Feed.morning(); if (typeof Stock !== 'undefined') Stock.morning(); if (typeof Plants !== 'undefined' && Plants.opened()) out.news.push('plants');
    if (typeof Helper !== 'undefined') Helper.morning();
    turned = null; if (S.day % 7 === 3 && !out.news.length) {     // 마블 한 마리의 무늬가 조금 바뀐다. 한 주에 많아야 한 마리, 다른 소식이 없는 날만
      const L = S.fish.filter(f => !f.family && !shown(f, 'nov') && !Genes.settled(f)), f = L.length ? pick(L) : null, old = f && { ...f, id: f.id + ':old', pt: f.pt };
      if (f && Genes.shift(f, R)) { turned = { f, old }; out.news.push('marble'); }
    }
    if (typeof Night !== 'undefined') Night.dawn();
  }
  const cared = () => S.fedClean[0] && S.fedClean[1];
  function care(which) {                                          // 0 먹이, 1 물갈이. 시간은 쓰지 않고, 둘 다 끝나면 치어가 한 칸 더 자란다
    if (S.fedClean[which]) return null;
    S.fedClean[which] = 1;
    if (which === 0) for (const f of S.fish) love(f, 1);
    if (!cared()) { save(); return null; }
    for (const f of S.fish) f.cared = S.day;
    growAll(1);
    save(); return { days: 0, sold: [], news: [] };
  }
  function love(f, n) {
    if (f.loveDay[0] !== S.day) f.loveDay = [S.day, 0];
    const add = Math.min(n, 5 - f.loveDay[1]); if (add <= 0) return 0;
    const a = f.love; f.loveDay[1] += add; f.love += add;
    const hit = [10, 30, 60].find(v => a < v && f.love >= v) || 0; if (hit === 60) { const d = decorOf('bond').mood.length ? 'bond' : 'crown'; S.decor[d] = (S.decor[d] || 0) + 1; }
    return hit;
  }
  const dull = f => f.family && !f.cared ? 0 : clamp((S.day - f.cared - 1) * .07, 0, .2);
  // 꺼둔 동안: 2시간에 한 칸, 최대 네 칸. 날짜와 코인은 멈춰 있다
  function away(t = now()) {
    const n = Math.min(4, Math.floor((t - S.last) / 72e5)); S.last = t;
    if (n < 1 || S.broods < 1) return null;
    let grew = 0; if (S.nursery) { const a = S.nursery.step; growAll(n); grew = S.nursery.step - a; }
    const got = {}; for (let i = 0; i < Math.min(3, n); i++) { const m = pick(['weed', 'stone', 'shell', 'straw']); got[m] = (got[m] || 0) + 1; give(m, 1); }
    save(); return { n, grew, got };
  }
  const give = (m, n) => { S.mats[m] = Math.max(0, (S.mats[m] || 0) + n); };

  // ---------- 야생 ----------
  const KEYSW = () => Object.fromEntries(Genes.KEYS.map(k => [k, Genes.LOCI[k].a.map(x => x[2])]));
  function driftWild() {                                          // 계절마다 야생의 유전자 비율이 조금씩 변한다
    for (const k of Genes.KEYS) {
      const w = S.wildPop[k].map((p, i) => { const id = Genes.LOCI[k].a[i][0], hide = { black: 1.12, clear: .92, red: .95 }[id] || 1; return Math.max(Math.min(.02, Genes.LOCI[k].a[i][2] * .6), p * hide * (.85 + R() * .3)); }), s = w.reduce((a, b) => a + b);
      S.wildPop[k] = w.map(x => x / s);
    }
  }
  function release(f) { if (!isWild(f) && !f.myth) for (const k of Genes.KEYS) for (const id of f.g[k]) S.wildPop[k][rank(k, id)] += .02; for (const k of Genes.KEYS) { const s = S.wildPop[k].reduce((a, b) => a + b); S.wildPop[k] = S.wildPop[k].map(x => x / s); } part(f); save(); }
  // 물가에서 만나는 베타는 둘이다. 야생 베타(wild: 그 장소에 사는 진짜 야생 종)와 집 잃은 베타(lost: 사람이 기르던 쇼베타 모습).
  const isWild = f => !!f && !!f.wild && blood(f), kindName = f => isWild(f) ? '야생 베타' : '집 잃은 베타';
  // 집 잃은 베타. fancy: 드물게 오는 유난히 화려한 아이. 둘을 뽑아 더 귀한 쪽
  function wildFish(sex, fancy) {
    let f = Genes.random(R, sex); if (fancy) { const b = Genes.random(R, f.sex); if (Genes.tier(b) > Genes.tier(f)) f = b; }
    if (!fancy) for (const k of Genes.KEYS) f.g[k] = f.g[k].map(() => { let r = R(); const i = S.wildPop[k].findIndex(p => (r -= p) < 0); return Genes.LOCI[k].a[Math.max(0, i)][0]; });
    f.g.pat = f.g.pat.map(p => p === 'native' ? 'solid' : p);      // 야생형 무늬는 진짜 야생 종에게만
    return dress(f, { x: { wild: [0, 0], nov: [0, 0] }, lost: 1 });
  }
  // 장소마다 사는 야생 종.
  const wildKin = (id, sex) => dress(Genes.wildKin(id, R, sex), { x: { wild: [0, 0], nov: [0, 0] }, wild: 1 });
  // 물속에서 짝을 맺음: 알 여덟 개를 병에 담아 온다
  function jarMate(mine, other) {
    if (Genes.apart(mine, other)) return false;
    const kids = brood(mine, other), n = { kids, step: 0, a: mine.id, b: other.id, crowd: crowd() };
    S.past[other.id] = { ...slim(other), poss: {}, met: S.day }; mine.rest = S.day + 1;
    if (penFree()) settleIn(n); else if (!S.jar) S.jar = n; else return false;
    save(); return true;
  }

  // ---------- 목표 ----------
  const easy = () => !!(S && S.diff && S.diff.lantern === 0);     // 난이도 조절: 느긋한 등불
  const GOALS = [
    { name: '봄 등불', get text() { return `꼬리가 서로 다른 베타 3마리를 진열대에 전시하기 (${this.own} 마리는 우리 집에서 태어난 아이)`; }, get own() { return easy() ? '한' : '두'; }, at: () => { const L = S.stand.filter(Boolean).map(s => byId(s.id)).filter(f => f && !f.family), k = new Set(L.map(f => Genes.traits(f).tail)).size; return Math.min(k, 3 - Math.max(0, (easy() ? 1 : 2) - L.filter(f => f.parents).length)); }, n: 3 },
    { name: '여름 등불', text: '여름이 온 뒤, 야생 베타의 피를 이은 새끼를 간직하기', at: () => S.wildDay > 14 || (S.wildChild && !S.wildDay) ? 1 : 0, n: 1 },
    { name: '가을 등불', get text() { return `가을이 온 뒤 새 형질 ${this.n}개 찾기 (모두 ${this.all}개를 모아도 켜져요)`; }, all: 66, at() { return stampCount() >= this.all ? this.n : Object.entries(S.stamps).filter(([k, d]) => d > 28 && !k.startsWith('wild')).length; }, get n() { return easy() ? 3 : 5; } },
    { name: '겨울 등불', get text() { return `겨울이 온 뒤 새 카드 1장 찾기 (새 형질 ${this.n}개도 괜찮아요)`; }, at() { const L = Object.values(S.cards); return L.length >= 18 || L.some(c => c.day > 42) ? this.n : Object.entries(S.stamps).filter(([k, d]) => d > 42 && !k.startsWith('wild')).length; }, get n() { return easy() ? 2 : 4; } }];
  const LIFE = false;                                             // 물속 생물을 화면에 보이는가. 만난 기록(S.critters)은 꺼져 있어도 계속 적는다. true로 바꾸면 도감 탭, 소원, 모험과 결말의 표시가 함께 돌아온다
  const WISHES = [
    { id: 'stamp', name: '형질 75개 찾기', at: () => stampCount(), n: 75 },
    { id: 'card', ic: 'card', name: '카드 15장 모으기', at: () => Object.keys(S.cards).length, n: 15 },
    { id: 'rare', name: '희귀 이상인 베타 3마리 진열하기', at: () => S.stand.filter(s => s && byId(s.id) && !byId(s.id).family && Genes.tier(byId(s.id)) >= 3).length, n: 3 },
    { id: 'show', ic: 'show', name: '베타 쇼에서 금 리본 5개 받기', at: () => Object.values((S.show || {}).gold || {}).reduce((a, b) => a + b, 0), n: 5 },
    { id: 'strain', ic: 'breed', name: '내 품종 하나 완성하기', at: () => ((S.strain || {}).done || []).length, n: 1 },
    { id: 'aqua', ic: 'tank', name: '수족관에 베타 12마리 전시하기', at: () => Object.keys((S.aqua || {}).fish || {}).length, n: 12 },
    { id: 'life', ic: 'study', name: '물속 생물 모두 만나기', at: () => Object.keys(S.critters || {}).length, n: 12 },
    { id: 'card2', after: 'card', ic: 'card', name: '카드 30장 모으기', at: () => Object.keys(S.cards).length, n: 30 },
    { id: 'stamp2', after: 'stamp', ic: 'dna', name: '형질 100개 찾기', at: () => stampCount(), n: 100 },
    { id: 'strain3', after: 'strain', ic: 'breed', name: '내 품종 세 가지 완성하기', at: () => ((S.strain || {}).done || []).length, n: 3 },
    { id: 'marsh', from: 3, ic: 'plant', name: '옛 연못 손님 열둘 찍기', at: () => Object.keys((S.marsh || {}).pic || {}).filter(k => !/^x/.test(k)).length, n: 12 },
    { id: 'school', from: 4, ic: 'study', name: '교실에서 어항 열다섯 고치기', at: () => (S.school || {}).n || 0, n: 15 }];
  // 아직 이루지 못한 소원만 고를 수 있다. 하나를 이루면 그 자리에서 다음 소원을 고른다
  const wishOf = () => WISHES.find(w => w.id === S.wish && (LIFE || w.id !== 'life')), wishOn = () => { const w = wishOf(); return w && !S.wishDone.includes(w.id + year()) ? w : null; };
  const openWishes = () => WISHES.filter(w => (LIFE || w.id !== 'life') && w.at() < w.n && !(w.from > year()) && !(w.after && (x => x.at() < x.n)(WISHES.find(x => x.id === w.after))));
  const opens = i => S.day > i * 14;                              // 등불은 제 계절이 와야 켜진다
  // 지금 켤 수 있는 등불(제 계절 것이 먼저, 없으면 못 켠 옛 등불). 없으면 -1
  const lampNow = () => { if (!S || S.act < 2 || S.mode !== 'story') return -1; const L = [0, 1, 2, 3].filter(i => !S.lanterns[i] && opens(i)); return L.includes(season()) ? season() : L.length ? L[0] : -1; };
  const springOpen = () => !!S && S.act >= 2 && S.mode === 'story' && !S.lanterns[0];   // 봄 등불은 봄이 지나도 켤 수 있으니, 켤 때까지는 길을 계속 알려 준다
  // 봄 등불에 가장 가까운 진열대 셋. 꼬리마다 집에서 태어난 아이를 먼저 고르고, 이미 진열한 아이는 되도록 그대로 둔다
  function bestStand(list) {
    const on = id => S.stand.some(x => x && x.id === id), own = easy() ? 1 : 2, m = new Map();
    for (const f of list) { if (f.family) continue; const t = Genes.traits(f).tail, v = (f.parents ? 4 : 0) + (on(f.id) ? 2 : 0) + Genes.tier(f) * .1, o = m.get(t); if (!o || v > o.v) m.set(t, { f, v }); }
    const L = [...m.values()].sort((a, b) => b.v - a.v).slice(0, 3).map(x => x.f); return { L, n: Math.min(L.length, 3 - Math.max(0, own - L.filter(f => f.parents).length)) };
  }
  // 봄 등불의 두 조건을 따로 센다. tails: 서로 다른 꼬리, kids: 집에서 태어난 아이, own: 그 가운데 필요한 수
  function springOf(L = S.stand.map(x => x && byId(x.id))) {
    L = L.filter(f => f && !f.family); const own = easy() ? 1 : 2, tails = new Set(L.map(f => Genes.traits(f).tail)).size, kids = L.filter(f => f.parents).length;
    return { tails, kids: Math.min(kids, own), own, n: Math.min(tails, 3 - Math.max(0, own - kids)) };
  }
  // fix는 그대로 두고 나머지 자리를 채우는 가장 좋은 셋. 같은 값이면 지금 진열대를 가장 적게 바꾼다
  function springPlan(fix = []) {
    const on = f => S.stand.some(x => x && x.id === f.id), m = new Map(); let best = null;
    for (const f of S.fish) { if (f.family || fix.includes(f)) continue; const k = Genes.traits(f).tail + (f.parents ? 1 : 0), v = (on(f) ? 9 : 0) + Genes.tier(f) * .1, o = m.get(k); if (!o || v > o.v) m.set(k, { f, v }); }
    const C = [...m.values()], go = (L, v, i) => { const p = springOf(L), w = p.n * 100 + v; if (!best || w > best.v) best = { L, n: p.n, v: w }; if (L.length < 3) for (; i < C.length; i++) go([...L, C[i].f], v + (C[i].v >= 9 ? 9 : -9) + C[i].v % 9 * .1, i + 1); };
    go(fix, 0, 0); return best;
  }
  // 이 자리들(rest) 옆에 놓으면 등불에 보탬이 되는가. 놓고도 가장 좋은 셋으로 갈 수 있어야 한다
  function springFit(rest) { const now = springOf(rest).n, top = springPlan(rest).n; return f => !f.family && top > now && springOf([...rest, f]).n > now && springPlan([...rest, f]).n === top; }
  const fillsSpring = f => { const L = S.fish.filter(x => x.id !== f.id), a = bestStand(L).n; return a < 3 && bestStand([...L, f]).n > a; };
  // 이 아이가 지금 등불에 보탬이 되는가. as: 'mate'면 짝으로 골랐을 때, 'now'면 못 켠 봄 등불은 빼고 이 계절의 등불만
  function helps(f, as) {
    const i = lampNow(); if (i < 0 || !f || f.family) return false;
    if (i && !as && springOpen() && fillsSpring(f)) return true;
    if (i === 1) return GOALS[1].at() < GOALS[1].n && blood(f) && (as === 'mate' ? !Genes.farOf(f) : !!f.parents); if (as === 'mate') return false;
    if (i === 0) return fillsSpring(f);
    if (S.fish.some(x => x.id === f.id) || GOALS[i].at() >= GOALS[i].n) return false;   // 다 모았으면 더 보탤 것이 없다
    return stampsOf(f).some(k => !S.stamps[k] && !k.startsWith('wild')) || (i === 3 && BREEDS.some(b => !S.cards[b.id] && Genes.fits(f, b)));
  }
  function checkGoals() {
    const lit = [];
    if (S.act >= 2) GOALS.forEach((g, i) => { if (!S.lanterns[i] && opens(i) && g.at() >= g.n) { S.lanterns[i] = S.day; S.invites++; S.vital += 15; lit.push(i); } });
    const w = wishOf(); let wish = null;
    if (w && !S.wishDone.includes(w.id + year()) && w.at() >= w.n) { S.wishDone.push(w.id + year()); S.invites++; S.coin += 200; S.vital += 10; wish = w; }
    if (lit.length || wish) save(); return { lit, wish };
  }
  const skills = () => ({ jump: S.act >= 3, dive: !!S.lanterns[1], glow: S.act >= 4 });
  const vitality = () => Math.min(5, 1 + [20, 50, 90, 140].filter(v => S.vital >= v).length);

  // ---------- 의뢰와 부탁 ----------
  // 부탁받는 것: 재료(item, mix), 베타 보여 주기(fish 형질, look 빛깔, temper 성격, bond 친한 아이, born 집에서 태어난 아이), 함께 놀고 오기(play)
  const itemsOf = q => q.need.mix || (q.need.item ? [[q.need.item, q.need.n]] : []), PLAYS = ['hunt', 'stream', 'foam', 'rhythm', 'tower', 'sort', 'trio', 'drill', 'mirror'];
  const wanted = (f, q) => { const n = q.need; return !f.family && !f.myth && (n.fish ? matches(f, n.fish) : n.look ? typeof See !== 'undefined' && See.has(f, ...n.look) : n.temper ? f.temper === n.temper : n.bond ? f.love >= n.bond : n.born ? !!f.parents : false); };
  const isShow = q => !itemsOf(q).length && !q.need.play, canDo = q => q.need.play ? PLAYS.some(k => S.today[k]) : isShow(q) ? S.fish.some(f => wanted(f, q)) && (!q.sell || S.fish.length > 2) : itemsOf(q).every(([k, n]) => (S.mats[k] || 0) >= n);
  const questPay = q => q.coin + (vitality() >= 5 ? 10 : 0);       // 활기 5단계의 보답
  function ordersOfDay() {
    const see = typeof See !== 'undefined'; if (S.order && !S.order.done && (S.order.id === 'solid' || see && S.order.k === 'finc')) S.order = null;   // 예전 저장에 남은 헷갈리는 주문은 바꾼다
    if (S.act < 2 || S.order) return;
    if (see && R() < .5) { const k = pick(['cb', 'cf']), v = pick(k === 'cb' ? ['red', 'black', 'orange', 'yellow', 'white', 'blue'] : ['red', 'blue', 'yellow', 'white', 'black']); S.order = { k, id: v, text: `${See.PART[k]}에 ${See.HUES[v][1]}` }; return; }
    const k = pick(see ? ['tail', 'pat', 'finp'] : ['finc', 'tail', 'pat', 'finp']), P = Genes.chances(k), L = Genes.LOCI[k].a.filter((x, i) => P[i] >= .0045 && x[0] !== 'match' && x[0] !== 'solid'), a = pick(L);   // 너무 드문 모습은 의뢰하지 않는다
    S.order = { k, id: a[0], text: { finc: `${a[1]} 지느러미`, tail: a[1], pat: `${a[1]} 무늬`, finp: `${a[1]} 지느러미` }[k] };
  }
  const fits = (f, o) => o.k === 'cb' || o.k === 'cf' ? typeof See !== 'undefined' && See.has(f, o.k, o.id) : Genes.shows(Genes.traits(f), o.k, o.id);   // 빛깔은 눈에 보이는 대로
  function fillOrder(f) { if (!S.order || f.family || !fits(f, S.order)) return 0; const c = adopt(f, 2); if (c) { S.order.done = 1; S.vital += 3; save(); } return c; }
  function refillQuests() {
    if (S.act < 2 || typeof QUESTS === 'undefined') return;
    const of = id => QUESTS.find(q => q.id === id), open = q => q && (!q.who.startsWith('guest') || S.lanterns.some(Boolean)) && (q.season == null || q.season === season()) && (typeof Land === 'undefined' || itemsOf(q).every(([k]) => Land.finds(k)));   // 아직 갈 수 없는 곳의 재료는 부탁하지 않는다
    // 오래 못 들어준 부탁은 하루에 하나씩 저절로 물러난다: 지금 가진 베타로 못 하면 이레, 할 수 있으면 열흘. 물러난 부탁은 보름 동안 다시 오지 않는다
    const since = S.askSince = S.askSince || {}, away = S.askAway = S.askAway || {}; for (const id of Object.keys(since)) if (!S.quests.includes(id)) delete since[id];
    if (S.askOn !== S.day) { S.quests.forEach(id => { since[id] = since[id] || S.day; }); const old = S.quests.find(id => S.day - since[id] >= (of(id) && makeable(of(id)) ? 10 : 7)); if (old) { away[old] = S.day; S.quests = S.quests.filter(id => id !== old); } }
    // 처음에는 셋, 그다음부터는 아침마다 하나씩 새로 온다. 이야기가 있는 부탁이 먼저고, 되풀이되는 작은 부탁은 한 번에 하나만
    S.quests = S.quests.filter(id => { const q = of(id); return q && (q.season == null || q.season === season()); });   // 제철이 지난 부탁은 거둔다
    if (S.quests.length >= 2 && S.askOn === S.day) return; const start = !S.askOn && !S.quests.length, room = start ? 3 : Math.min(3, Math.max(2, S.quests.length + 1)); S.askOn = S.day;
    const past = S.asked = S.asked || {}, lately = q => q.rep && itemsOf(q).some(([k]) => S.day - ((S.askedItem || {})[k] || -9) < 5), all = QUESTS.filter(q => !S.quests.includes(q.id) && open(q) && S.day - (away[q.id] || -99) > 15 && (q.rep ? S.day - (past[q.id] || -9) > 9 && !lately(q) && makeable(q) : !S.questLog.includes(q.id)) && (S.day > 14 || makeable(q)));
    // 한꺼번에 같은 재료나 같은 사람의 부탁이 겹치지 않게 고른다. 적어도 하나는 재료 부탁
    while (S.quests.length < room) {
      const now = S.quests.map(of).filter(Boolean), left = all.filter(q => !S.quests.includes(q.id) && !(q.rep && now.some(x => x.rep))), clear = left.filter(q => !now.some(x => x.who === q.who || itemsOf(x).some(([k]) => itemsOf(q).some(y => y[0] === k)))), F = left.find(q => q.first); if (!left.length) break;
      const items = clear.filter(q => itemsOf(q).length), base = now.some(x => itemsOf(x).length) || !items.length ? clear.length ? clear : left : items, story = base.filter(q => !q.rep), small = base.filter(q => q.rep), L = !small.length || story.length && (start || R() > .4) ? story : small;
      const add = (F || L[Math.floor(R() * L.length)]).id; S.quests.push(add); since[add] = S.day;
    }
    if (!S.quests.length && !QUESTS.some(q => !q.rep && !S.questLog.includes(q.id))) S.questLog = [];
  }
  function makeable(q) {   // 빛깔, 성격, 친한 아이처럼 지금 있는지 보면 되는 부탁
    if (isShow(q) && !q.need.fish) return S.fish.some(f => wanted(f, q));
                                          // 지금 가진 베타들을 이어서 만들 수 있는 부탁인가
    if (!q.need.fish) return true; const own = S.fish.map(f => awake(f).g);
    return Object.entries(q.need.fish).every(([k, v]) => COD[k] || [].concat(v).some(id => own.some(g => g[k].includes(id))));
  }
  // 어려운 부탁은 하루에 한 번 다른 부탁과 바꿀 수 있다
  function swapQuest(id) { const L = QUESTS.filter(q => !q.rep && !S.questLog.includes(q.id) && !S.quests.includes(q.id) && S.day - ((S.askAway || {})[q.id] || -99) > 15 && (!q.who.startsWith('guest') || S.lanterns.some(Boolean))), easy1 = L.filter(makeable), q = pick(easy1.length ? easy1 : L); if (!q) return 0; S.quests = S.quests.map(x => x === id ? q.id : x); (S.askAway = S.askAway || {})[id] = S.day; S.today.swap = 1; save(); return q.id; }
  // 주민과 친해지면 받는 것. 두 번째 부탁에는 장식, 나머지는 아직 없는 품종 카드의 귀띔
  const GIFTS = { granny: 'nest', bro: 'lantern', sis: 'shellbed', doctor: 'glass', boat: 'bridge', peddler: 'arch', guest1: 'pot', guest2: 'maple', guest3: 'moss', guest4: 'lily' };
  function thank(who) {
    const n = S.friend[who] || 0, d = GIFTS[who]; if (n === 2 && d) { S.decor[d] = (S.decor[d] || 0) + 1; save(); return { decor: d }; }
    const L = (typeof BREEDS === 'undefined' ? [] : BREEDS).filter(b => !S.cards[b.id]), own = L.filter(b => makeable({ need: { fish: b.need } })); const P = own.length ? own : L, want = b => Object.values(b.need).filter(v => !Array.isArray(v)).length, few = Math.min(...P.map(want)); return P.length ? { card: pick(P.filter(b => want(b) <= Math.max(2, few))) } : {};   // 맞출 것이 적은 카드부터. 여섯 가지를 한꺼번에 맞추라는 귀띔은 처음 보는 사람이 읽지 못한다
  }
  // 할머니가 보내 준 세 번째 꼬리. 봄 등불을 운에만 맡기지 않게 한다
  // S.giftDay: 맡기러 오는 날. 새 게임은 닷새째(셋째 날의 초대장과 이레째의 쇼 사이)이다. 어항도 늘 함께 준다
  const giftDue = () => !S.gift && S.day >= S.giftDay;
  function gift() {
    if (!giftDue()) return null; let tank = 0; const o = nextTank(); if (o && !o.rack) { addTank(o.n); tank = 1; } else if (!freeTanks().length) return '빈 어항이 없어요';   // 새끼가 쓸 빈 어항을 빼앗지 않는다
    const n = S.fish.filter(f => !f.family && f.sex === 'm').length * 2 > S.fish.filter(f => !f.family).length ? 'f' : 'm', any = typeof Starter !== 'undefined', f = any ? Starter.gift(n, S.fish.filter(f => !f.family), R) : Genes.random(R, n);
    if (!any) f.g = { ...Object.fromEntries(Genes.KEYS.map(k => [k, [COMMON[k], COMMON[k]]])), tail: ['delta', 'half'], pig: ['orange', 'clear'], finc: ['match', 'yellow'], pat: ['solid', 'marble'] };
    dress(f, any ? {} : { temper: 'brave' }); S.gift = tank ? 2 : 1; return { f, got: keep(f), tank };
  }
  // 생일 선물: 베타가 그 주민 곁으로 간다
  function present(f, who) { if (!f || f.family || f.myth || S.fish.length <= 2 || (S.homes || {})[who]) return 0; S.homes = { ...(S.homes || {}), [who]: { f: { ...slim(f), temper: f.temper }, day: S.day } }; S.friend[who] = (S.friend[who] || 0) + 3; part(f); save(); return 1; }
  function doQuest(id, f) {
    const q = QUESTS.find(q => q.id === id);
    if (q.need.play) { if (!canDo(q)) return 0; }
    else if (!isShow(q)) { if (!canDo(q)) return 0; for (const [k, n] of itemsOf(q)) { give(k, -n); (S.askedItem = S.askedItem || {})[k] = S.day; } }
    else { if (!f || f.family || !wanted(f, q)) return 0; if (!q.sell) love(f, 2); else { if (S.fish.length <= 2) return 0; if (typeof Mail !== 'undefined') Mail.sent(f, q.who); part(f); } }
    S.quests = S.quests.filter(x => x !== id); if (q.rep) (S.asked = S.asked || {})[id] = S.day; else S.questLog.push(id); S.questDone++; const pay = questPay(q); S.coin += pay; S.vital += 6; S.friend[q.who] = (S.friend[q.who] || 0) + 1; save(); return pay;
  }

  // ---------- 저장 ----------
  function fresh(mode = 'story') {
    mine = false;
    S = { v: 1, law: 11, huntV: 2, mode, day: 1, slot: 0, coin: 60, act: 3, fish: [], cur: 0, cap: 2, racks: 0, nursery: null, opened: null, jar: null, past: {}, stamps: {}, cards: {}, seenGenes: {}, novel: {}, novelSeen: {}, breedNames: {}, hall: [], photos: [],
      study: {}, guess: null, mats: {}, decor: { fern: 1, pebble: 1 }, tanks: {}, stand: [null, null, null], lanterns: [0, 0, 0, 0], invites: 0, vital: 0, order: null, quests: [], questLog: [], questDone: 0, friend: {}, critters: {},
      wildPop: KEYSW(), wildChild: 0, noMate: 0, broods: 0, kept: 0, sold: 0, helpDay: 0, fedClean: [0, 0], today: {}, wish: null, wishDone: [], last: now(), stock: { open: {}, fresh: {} }, tips: {}, set: { style: 'wc', sound: 1, music: 1, buzz: 1 } };
    const g = o => Object.assign(Object.fromEntries(Genes.KEYS.map(k => [k, [COMMON[k], COMMON[k]]])), o);
    const base = (sex, o, seed) => { const f = Genes.random(R, sex); f.g = g(o); f.pt = Genes.pattern(seed); f.tint = .3; f.fin = .6; return f; };
    const m = dress(base('m', { pig: ['red', 'clear'], bl: ['B', 'b'], si: ['S', 's'], tail: ['veil', 'half'], pat: ['solid', 'marble'], finc: ['match', 'white'], body: ['solid', 'solid'] }, 20261225), { temper: 'curious' });
    const f = dress(base('f', { pig: ['orange', 'yellow'], bl: ['b', 'b'], si: ['s', 's'], tail: ['veil', 'half'], pat: ['solid', 'koi'], finp: ['solid', 'fly'] }, 3141592), { temper: 'calm' });
    begin([m, f]); return S;
  }
  // 새 게임의 첫 두 마리를 넣는다(starter.js에서 고른 쌍). 앞서 넣은 두 마리의 도장과 카드는 지운다
  // 새 게임은 두 마리와 빈 어항 하나로 시작한다. 빈 어항은 첫 새끼의 자리다
  function begin(pair) { Object.assign(S, { fish: pair, tanks: {}, racks: 0, cap: 2, stamps: {}, cards: {}, seenGenes: {}, decor: { fern: 1, pebble: 1 } }); settle(); addTank(); S.giftDay = 5; for (const x of S.fish) record(x); S.coin = 60; S.dawn = null; today(); }
  let store = typeof localStorage === 'undefined' ? null : localStorage, hook = null, failed = false, rescued = '';
  // 따로 보관하는 기록 둘(사진 그림은 빼고 번호만 둔다). DAY: 날이 바뀔 때마다 하나, 지금 기록을 읽을 수 없을 때 쓴다. OLD: 다른 기록이 덮어쓰기 바로 전의 것
  const thin = o => JSON.stringify({ ...o, photos: (o.photos || []).filter(x => x.id && !x.src) }), put = (k, v) => { try { store && store.setItem(k, v); return true; } catch (e) { return false; } }, got = k => { try { return store && store.getItem(k); } catch (e) { return null; } }, drop = k => { try { store && store.removeItem(k); } catch (e) {} };
  // 세이브 슬롯 셋. 칸마다 기록과 보관본이 따로 있다(betta-save-1, -2, -3). 예전부터 하던 기록은 첫 칸이다
  const FILES = 3, LAST = 'betta-slot', path = (n, k = '') => 'betta-save-' + n + k, SAVE = () => path(file), DAY = () => path(file, '-day'), OLD = () => path(file, '-old'), BAD = () => path(file, '-bad'), had = n => !!(got(path(n)) || got(path(n, '-day')));
  let file = (() => { const n = +got(LAST) || 1, L = [n, 1, 2, 3].filter(had); return L[0] || 1; })();   // 마지막으로 하던 칸. 비었으면 기록이 있는 칸
  let kept = '', mine = false;                                    // mine: 저장된 기록이 지금 하는 이 기록이다. 새로 시작하면 거짓이 되고, 첫 저장 때 앞 기록을 OLD로 옮긴다
  function aside(raw, n = file) {                                           // 하루도 안 지난 기록이 오래 키운 기록을 밀어내지는 않는다
    let o = null; try { o = JSON.parse(raw); } catch (e) {} if (!o || !Array.isArray(o.fish) || !o.fish.length) return put(path(n, '-bad'), raw);
    return !!(peek(path(n, '-old')) && o.day < 2) || put(path(n, '-old'), thin(o));
  }
  const peek = k => { try { const o = JSON.parse(got(k)); return o && Array.isArray(o.fish) && o.fish.length ? { day: o.day, fish: o.fish.length, name: o.fish[0].name || '', mode: o.mode, last: o.last || 0, face: o.fish[o.cur] || o.fish[0] } : null; } catch (e) { return null; } };
  // S.raw: 오프닝을 마치지 않은 새 기록. 마칠 때까지 저장하지 않아서, 하다 그만두면 하던 기록이 그대로 있다
  const oldOne = () => !mine && peek(SAVE()) || peek(OLD());        // 새로 시작해서 아직 저장하기 전이면 하던 기록이 제자리에 그대로 있다
  function takeOld() { if (!mine && peek(SAVE())) { const was = S, r = load(got(SAVE())); if (!r) { S = was; return false; } mine = true; save(); return true; } const j = got(OLD()), was = S; if (!j || !load(j)) { S = was; return false; } const now = got(SAVE()); mine = true; save(); drop(OLD()); if (now) aside(now); return true; }   // 저장돼 있던 것과 자리를 바꾼다
  function save() { if (!S || S.raw) return; if (typeof Long !== 'undefined') Long.mark(); if (!mine) { mine = true; const was = got(SAVE()); if (was) aside(was); put(LAST, String(file)); } S.last = now(); const j = JSON.stringify(S); failed = !put(SAVE(), j); if (failed) for (const k of [BAD(), DAY(), OLD(), ...[1, 2, 3].filter(n => n !== file).flatMap(n => [path(n, '-bad'), peek(path(n)) ? path(n, '-day') : ''])]) if (k && got(k)) { drop(k); if (!(failed = !put(SAVE(), j))) break; } const k = file + '/' + (S.seed || '') + '/' + S.day; if (!failed && k !== kept && S.fish.length) { kept = k; put(DAY(), thin(S)); } hook && hook(j); }
  // 칸 바꾸기. 지금 기록을 먼저 저장하고 옮긴다. 저장이 안 되거나 그 칸을 읽을 수 없으면 옮기지 않는다. 빈 칸이면 null을 주고 시작 화면으로 간다
  function moveTo(n) {
    if (n === file && mine) return S; if (mine) { save(); if (failed) return 0; }
    const was = [S, file, mine, late]; file = n; mine = false; if (!had(n)) return null; const r = load(); if (r) { put(LAST, String(n)); return r; } [S, file, mine, late] = was; return 0;
  }
  const files = () => Array.from({ length: FILES }, (_, i) => { const n = i + 1; return { n, now: n === file && mine, ...(peek(path(n)) || peek(path(n, '-day')) || (had(n) ? { broken: 1 } : { old: peek(path(n, '-old')) })) }; });
  // 하고 있지 않은 칸 비우기. 마지막 기록은 그 칸에 하나 남겨 되살릴 수 있다
  function clear(n) { if (n === file && mine) return false; const raw = got(path(n)) || got(path(n, '-day')); if (raw && !aside(raw, n)) return false; drop(path(n)); drop(path(n, '-day')); return true; }
  function revive(n) { const j = got(path(n, '-old')); if (!j || had(n)) return false; if (!put(path(n), j)) return false; drop(path(n, '-old')); return true; }
  // 새 형질이 생기기 전의 저장: 빈 자리를 '보통'으로 채운다. 모습과 희귀도는 그대로다
  function grow(o) {
    // 먹이 사냥이 톡 덮치기로 바뀌었다. 예전 점수는 견줄 수 없어 was로 옮기고, 별과 레벨은 그대로 둔다
    if (o.huntV !== 2) { const q = o.play && o.play.hunt, b = o.best && o.best.hunt; if (q && q.best) { if (!b || !b.t) { o.best = o.best || {}; (o.best.hunt = o.best.hunt || {}).t = { best: 0, was: q.best, star: q.star || 0 }; } q.was = q.best; q.best = 0; } for (const m of ['t', 'r']) if (b && b[m] && b[m].best) { const x = b[m]; x.was = x.best; x.best = 0; if (x.past) x.past = x.past.map(() => 0); } o.huntV = 2; }
    if (o.stamps) for (const [a, b] of [['화이트 코퍼', '화이트 플래티넘'], ['옐로 코퍼', '옐로 골드']]) if (o.stamps['color:' + a]) { o.stamps['color:' + b] ||= o.stamps['color:' + a]; delete o.stamps['color:' + a]; }   // 이름이 바뀐 도장
    let aging = Genes.fill;
    { const fill = v => { if (!v || typeof v !== 'object') return; if (v.g && v.g.pig && v.g.tail && v.temper) { const x = v.x && typeof v.x === 'object' ? v.x : {}; v.x = { ...x, wild: [0, 0], nov: x.nov || [0, 0] }; } Object.values(v).forEach(fill); }; fill(o); }   // 야생의 피와 변이 칸이 없는 베타
    for (const k of Object.keys(o.breedNames || {})) if (k.includes('야생형')) { o.breedNames[k.replace('야생형', '비늘점')] ||= o.breedNames[k]; delete o.breedNames[k]; }   // 무늬 이름이 바뀌었다. 지어 준 품종 이름은 이어 간다
    const walk = x => { if (!x || typeof x !== 'object') return; if (x.g && x.g.pig && x.g.tail) aging(x); Object.values(x).forEach(walk); };
    const old = o.wildPop && !o.wildPop.iris, gone = Genes.GONE, step = o.wildPop && !o.wildPop.size ? 0 : 1, few = !o.wildPop || (o.wildPop.finp || []).length === 4; if (few) aging = Genes.aged; walk(o);
    if (few && !old && o.wildPop) {                               // 지느러미 무늬가 네 가지이던 저장. 야생에서 그동안 변한 만큼은 이어 간다
      const was = o.wildPop.finp, b = Genes.RATE4.finp, a = Genes.LOCI.finp.a.map(x => { const i = b.findIndex(y => y[0] === x[0]); return x[2] * (i < 0 ? 1 : clamp(was[i] / b[i][1], .4, 3)); }), s = a.reduce((x, y) => x + y, 0); o.wildPop.finp = a.map(x => x / s);
    }
    if (!old && o.wildPop && !o.law) for (const k of Object.keys(Genes.DOM)) { if (k === 'finc') continue;   // 지느러미 색은 아래 law 4에서 옮긴다. 실제에 맞춘 우열 전의 저장. 보이는 비율이 비슷하도록 유전자 비율을 새로 잡고, 그동안 변한 만큼은 이어 간다
      if (k === 'finp' && few) continue;
      const was = o.wildPop[k], b = Genes.RATE5[k], a = Genes.LOCI[k].a.map((x, i) => x[2] * (b[i] && was[i] != null ? clamp(was[i] / b[i][1], .4, 3) : 1)), s = a.reduce((x, y) => x + y, 0); o.wildPop[k] = a.map(x => x / s);
    }
    if (!o.law) {                                                 // 우열이 바뀌어 모습이 달라진 베타가 있다. 옛 우열로 한 추리는 지우고, 받은 카드의 그림은 받을 때 모습으로 굳힌다
      const redo = x => { if (!x || typeof x !== 'object') return; if (x.g && x.g.pig && x.poss) for (const k of [...Object.keys(Genes.DOM), 'met']) delete x.poss[k]; Object.values(x).forEach(redo); }; redo(o);
      for (const c of Object.values(o.cards || {})) if (c && c.g && c.g.g) for (const k of Object.keys(Genes.DOM)) { const p = c.g.g[k], v = rank(k, p[0]) <= rank(k, p[1]) ? p[0] : p[1]; c.g.g = { ...c.g.g, [k]: [v, v] }; }
      for (const f of o.fish) if (!f.family) for (const k of stampsOf(f)) o.stamps[k] ||= o.day;
    }
    const rim = !(o.law >= 9) && o.wildPop && o.wildPop.finp && o.wildPop.finp.length === 10;   // 블루림이 유전자이던 저장인가. 별꼬리가 생겨 길이만으로는 알 수 없다
    if (o.wildPop) for (const k of ['pat', 'tail', 'finp', 'iris', 'pig']) { const p = o.wildPop[k], L = Genes.LOCI[k].a; if (p && p.length < L.length) { const q = L.map((x, i) => p[i] ?? x[2]), s = q.reduce((x, y) => x + y, 0); o.wildPop[k] = q.map(x => x / s); } }   // 새 유전자가 생기기 전의 저장
    if (!(o.law >= 4)) {                                          // 온몸 한 색이 귀해졌다. 야생의 광택과 지느러미 색은 새 비율에 그동안 변한 만큼을 곱한다
      if (o.wildPop) for (const k of ['si', 'finc']) { const p = o.wildPop[k], b = Genes.RATE6[k]; if (!p) continue; const a = Genes.LOCI[k].a.map((x, i) => x[2] * (p.length === b.length ? clamp(p[i] / b[i][1], .4, 3) : 1)), s = a.reduce((x, y) => x + y, 0); o.wildPop[k] = a.map(x => x / s); }
    }
    { const p = o.wildPop && o.wildPop.finc, L = Genes.LOCI.finc.a; if (p && p.length < L.length) { const q = L.map((x, i) => p[i] ?? x[2]), s = q.reduce((x, y) => x + y, 0); o.wildPop.finc = q.map(x => x / s); } }   // 보라와 초콜릿 지느러미가 생기기 전의 저장. 위의 law 4 다음이어야 한다
    { const L = Genes.LOCI.finp.a, p = o.wildPop && o.wildPop.finp, more = rim;   // 블루림이 유전자이던 저장. 모든 베타의 유전자는 fill에서 테두리로 옮겼고, 야생의 비율과 추리도 테두리로 옮긴다
      if (more) { p[L.findIndex(x => x[0] === 'edge')] += p.pop(); p.push(L[9][2]); const s = p.reduce((x, y) => x + y, 0); o.wildPop.finp = p.map(x => x / s); }
      const to = L.findIndex(x => x[0] === 'edge'), redo = x => { if (!x || typeof x !== 'object') return; if (x.g && x.g.pig && x.poss && x.poss.finp && x.poss.finp.some(i => i >= 9)) x.poss.finp = [...new Set(x.poss.finp.map(i => i >= 9 ? to : i))]; Object.values(x).forEach(redo); }; if (more) redo(o);
      if (o.stamps && o.stamps['finp:rim']) { o.stamps['finp:edge'] ||= o.stamps['finp:rim']; delete o.stamps['finp:rim']; }
      if (o.seenGenes && o.seenGenes.finprim) { o.seenGenes.finpedge ||= o.seenGenes.finprim; delete o.seenGenes.finprim; }
      if (o.guess && o.guess.k === 'finp' && o.guess.id === 'rim') Object.assign(o.guess, { id: 'edge', name: '테두리' }); if (o.order && o.order.k === 'finp' && o.order.id === 'rim') Object.assign(o.order, { id: 'edge', text: '테두리 지느러미' }); }
    if (!(o.law >= 7)) {                                          // 하프자이언트를 자이언트로 합쳤다. 도장, 부탁, 맞혀 보기에 적힌 0, 1, 2를 보통(n)과 자이언트(G)로 옮긴다. 베타의 유전자는 그대로다
      const to = v => v === 'dwarf' ? v : +v ? 'G' : 'n', key = s => /^size:[012]$/.test(s) ? 'size:' + to(s.slice(5)) : s;
      const move = (x, at) => {
        if (!x || typeof x !== 'object') return;
        if (x.k === 'size' && /^[012]$/.test(x.id)) { x.id = to(x.id); x.name = x.id === 'G' ? '자이언트' : '보통'; }
        if ((at === 'need' || at === 'fish') && !Array.isArray(x) && !x.g && /^[012](,[012])*$/.test(String(x.size))) x.size = [].concat(x.size).some(v => +v) ? 'G' : 'n';
        for (const k of Object.keys(x)) { if (typeof x[k] === 'string') x[k] = key(x[k]); else move(x[k], k); const n = Array.isArray(x) ? k : key(k); if (n !== k) { if (x[n] == null || +x[k] < +x[n]) x[n] = x[k]; delete x[k]; } }
      }; move(o);
      const p = o.wildPop && o.wildPop.size; if (p) { const g = clamp(p[0] / 3, .0005, .03); o.wildPop.size = [g, 1 - g]; }
    }
    if (!(o.law >= 8)) {                                          // 등급이 품종 카드의 별에서 나온다(genes.js의 near). 처음 열 때 한 번 알리고, 이미 키우는 아이로 새 카드를 채운다(Cards.regrade)
      if (o.fish.length) o.regrade = 1; for (const x of (o.show || {}).log || []) if (!x.rank) for (const y of (o.strain || {}).done || []) if (y.m && y.m.includes(String(x.id).split('.')[0])) y.gold ||= x.day;
    }
    if (!(o.law >= 11)) {                                         // 옛 규칙으로 남겨 둔 것을 모두 뺀다(주리 12-31). 키우는 베타는 유전자대로 보이고, 카드와 내 카드의 그림은 만들 때 모습을 유전자로 굳힌다
      const first = (k, p) => { const O = Genes.order(k); return O.indexOf(p[0]) <= O.indexOf(p[1]) ? p[0] : p[1]; }, is = x => x && x.g && x.g.pig && x.g.tail && x.g.finp;
      const bake = f => { const t = f.tail0 || !(o.law >= 3) && first('tail', f.g.tail), p = f.finp0 || !(o.law >= 10) && Genes.duoOf(...f.g.finp) && first('finp', f.g.finp); if (t) f.g.tail = [t, t]; if (p) f.g.finp = [p, p]; };
      const free = (x, pic) => { if (!x || typeof x !== 'object') return; if (is(x)) { if (pic) bake(x); else if (x.poss) { if (x.tail0) delete x.poss.tail; if (x.finp0) delete x.poss.finp; } for (const k of ['tail0', 'finp0', 'pat0', 'was']) delete x[k]; } for (const k of Object.keys(x)) free(x[k], pic || k === 'g' && is(x[k]) || k === 'album'); }; free(o);
      if (o.fish.length) o.regrade = 1; o.giftDay ||= 5; if (o.nook) { delete o.nook.old; delete o.nook.slow; }
      if (typeof BREEDS !== 'undefined') { const has = id => BREEDS.some(b => b.id === id); for (const id of Object.keys(o.cards || {})) if (!has(id)) { (o.cardsOff = o.cardsOff || {})[id] = o.cards[id]; delete o.cards[id]; } if (o.rival && o.rival.card && !has(o.rival.card)) Object.assign(o.rival, { card: '', end: '', f: null }); }   // 카드책에서 내린 카드는 cardsOff에 옮겨만 둔다. 아무 데서도 읽지 않는다
    }
    if (o.stamps) delete o.stamps['wild:moss'];                    // 이끼빛은 게임에서 뺐다
    {                                                             // 숏바디와 오목이마도 뺐다. 베타의 유전자와 추리는 Genes.fill이 고치고, 여기서는 도장, 맞혀 보기, 야생의 비율, 내 품종, 수족관 전시를 고친다
      const gone = (k, v) => k === 'len' || k === 'brow' && v === 'dip', w = o.wildPop, st = o.strain, my = o.aqua && o.aqua.my;
      for (const k of ['len:n', 'len:short', 'brow:dip']) if (o.stamps) delete o.stamps[k]; for (const k of ['lenn', 'lenshort', 'browdip']) if (o.seenGenes) delete o.seenGenes[k];
      if (o.guess && gone(o.guess.k, o.guess.id)) o.guess = null; if (w) { delete w.len; if (w.brow && w.brow.length === 3) w.brow = [w.brow[0], w.brow[1] + w.brow[2]]; }
      if (st) { for (const x of [st.now, ...(st.done || [])]) if (x && x.need) delete x.need.len; if (st.now && Object.keys(st.now.need).length < 2) st.now = null; }   // 모습이 하나만 남은 이어 가던 품종은 그만둔다. 완성한 품종은 남긴다
      if (my && gone(my.k, my.v)) my.k = my.v = '';                // 전시의 이름과 베타는 그대로, 주제만 자유가 된다
    }
    if (o.wildPop && !o.wildPop.film) {                             // 지느러미 비침(셀로판)이 유전자가 되기 전의 저장. 예전의 셀로판 지느러미는 '투명'으로 이름이 바뀌었다
      o.wildPop.film = Genes.LOCI.film.a.map(x => x[2]); if (o.stamps) for (const f of o.fish || []) if (!f.family && !f.myth && f.g) o.stamps['film:' + Genes.traits(f).film] = 1;   // 오늘 찾은 것으로 세면 계절 등불이 저절로 켜진다
      for (const k of Object.keys(o.breedNames || {})) if (/(^| )셀로판/.test(k)) { o.breedNames[k.replace('셀로판', '투명 셀로판')] ||= o.breedNames[k]; delete o.breedNames[k]; }
      for (const x of [o.order, o.guess]) if (x && x.k === 'finc' && x.id === 'cello') { if (x.text) x.text = '투명 지느러미'; if (x.name) x.name = '투명'; }
    }
    o.law = 11;                                                    // 이 저장은 새 우열과 새 비율로 옮겼다
    if (!old) return;
    for (const k of Genes.KEYS) {                                 // 야생의 비율은 새 비율에 그동안 변한 만큼을 곱해 옮긴다
      const was = o.wildPop[k], base = Genes.RATE3[k], a = Genes.LOCI[k].a.map(x => { const i = base ? base.findIndex(y => y[0] === x[0]) : -1; return x[2] * (step && was && was.length === (base || []).length && i >= 0 ? clamp(was[i] / base[i][1], .4, 3) : 1); }), s = a.reduce((x, y) => x + y, 0);
      o.wildPop[k] = a.map(x => x / s);
    }
    const now = id => gone[id] ? 'marble' : id;                   // 뺀 무늬를 가리키던 부탁, 가설, 변이도 마블로 잇는다. 이미 찍은 옛 도장은 지우지 않는다
    for (const n of Object.values(o.novel || {})) n.pat = now(n.pat);
    if (o.guess && o.guess.k === 'pat' && gone[o.guess.id]) Object.assign(o.guess, { id: 'marble', name: '마블' });
    if (o.order && o.order.k === 'pat' && gone[o.order.id]) Object.assign(o.order, { id: 'marble', text: '마블 무늬' });
    if (o.seenGenes && Object.keys(gone).some(x => o.seenGenes['pat' + x])) o.seenGenes.patmarble = 1;
    for (const f of o.fish) if (!f.family) for (const k of stampsOf(f)) o.stamps[k] ||= o.day;
  }
  // 부탁과 오늘 일을 채운다. 베타 그림을 재야 하는 것이 있어 켜는 중에는 못 할 수 있다. 그래도 기록은 열고, 그림이 준비되면 다시 채운다(main.js)
  let late = false;
  function today() { if (typeof View !== 'undefined' && !View.art) { late = true; return; } refillQuests(); ordersOfDay(); if (typeof Night !== 'undefined' && (!S.dawn || S.dawn.day !== S.day)) Night.dawn(); }
  const ripen = () => { if (!late || !S) return; late = false; try { today(); } catch (e) { late = true; } };
  function load(j) {
    if (!j) {                                                      // 켤 때. 기록이 깨져 있으면 그대로 옮겨 두고, 날마다 보관한 것으로 잇는다
      rescued = ''; j = got(SAVE()); const r = j && load(j); if (r) { mine = true; return r; } const d = got(DAY()); if (!d) { if (j) put(BAD(), j); return null; }
      if (j) put(BAD(), j); const q = load(d); if (q) { rescued = 'day'; mine = true; save(); } return q;
    }
    try { const o = JSON.parse(j); if (o.v !== 1 || !Array.isArray(o.fish) || !o.fish.length) return null; grow(o); const base = fresh(); S = Object.assign(base, { tanks: {}, racks: 0, giftDay: 5, couples: 0 }, o); S.set.style = 'wc'; for (const f of [...S.fish, ...myths()]) if (f.myth) Genes.fixMyth(f); settle(); if (S.act < 3) S.act = 3; late = false; try { today(); } catch (e) { late = true; } if (typeof Long !== 'undefined') Long.mark(); return S; } catch (e) { S = null; return null; }
  }
  function importText(t) { const old = S; if (load(t)) { mine = false; save(); return true; } S = old; return false; }
  const exportCode = () => btoa(unescape(encodeURIComponent(thin(S))));
  function importCode(c) { const old = S; try { const t = decodeURIComponent(escape(atob(c.trim()))); const r = load(t); if (r) { mine = false; save(); return true; } } catch (e) {} S = old; return false; }

  return { get turned() { return turned; }, newCards, COMMON, get S() { return S; }, set rnd(r) { R = r; }, set onSave(f) { hook = f; }, get failed() { return failed; }, get rescued() { return rescued; }, oldOne, takeOld, ripen, moveTo, files, clear, revive, get mine() { return mine; }, get file() { return file; }, get SAVE() { return SAVE(); },
    SLOTS, SEASONS, TEMPERS, NAMES, NOVEL_NAMES, freshName, PRICE, BREED, fee, TEST, GROW, YEAR, STAGE, TOPICS, GOALS, WISHES, LIFE, wishOn, openWishes, ALL_STAMPS, STEPS,
    GIFTS, fresh, begin, load, save, exportCode, importCode, importText, awake, dress, wildKin, shown, colorName, breedName, stampsOf, matches, candidates, knows, hiddenOf, reveal, deduce, predict, able, topicOf, studyLevel, learn, novelOdds, brood, litter, freshName, byId, ready, whyNot, mate, POOLS, pools, broodsNow, penFree, eggRoom, poolCost, buyPool, get newest() { return newest; }, stage, open, keep, record, slim, stampCount,
    myths, mythOf, toGarden, pondAt, pondAll, pondOpen, pondNo, toPond, fromPond, keepPair, folk, kindred, mateOf, withMate, bond, moveIn, split, leaves, CUPS, cups, takeOut, putBack, move, arrange, bigSolo, bigEmpty, bigFit, keepBig, GIRLS, POT, potTank, buyPot, potBuy, girlTank, girlHide, girlNo, girlMood, buyGirls, girlsIn, girlOut, DESK, RACK, tankList, tankFor, freeTanks, tankCost, rackCost, addTank, buyTank, buyRack, nextTank, buyNext, house, swapTanks,
    price, nightPrice, priceAll, priceNote, part, adopt, stars, moodOf: MOOD, decorOf, present, season, yearDay, year, step, sleep, care, cared, love, dull, away, give, driftWild, release, wildFish, isWild, kindName, jarMate, fryLoss, checkGoals, cardsFrom, warm, lampNow, springOpen, bestStand, springOf, springPlan, springFit, helps, skills, vitality, opens, makeable, thank, gift, giftDue, fits, questPay, fillOrder, itemsOf, wanted, isShow, canDo, doQuest, refillQuests, swapQuest, ordersOfDay };
})();
if (typeof module !== 'undefined') module.exports = Core;
