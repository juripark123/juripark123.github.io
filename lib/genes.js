// 유전 규칙. 화면이나 그리기에 의존하지 않으므로 그대로 다른 엔진으로 옮길 수 있다.
const Genes = (() => {
  // 각 자리의 대립유전자: [id, 이름, 출현 빈도]. 앞에 있을수록 우성. 아래 DOM에 적힌 자리는 거기 순서를 따른다
  const LOCI = {
    pig:  { label: '바탕색', a: [['red', '레드', .27], ['black', '블랙', .17], ['orange', '오렌지', .14], ['yellow', '옐로', .12], ['clear', '화이트', .13],
                              ['choco', '초콜릿', .07], ['violet', '바이올렛', .06], ['melano', '멜라노', .04]] },
    bl:   { label: '광택색', a: [['B', '터콰이즈', .5], ['b', '스틸', .5]] },        // Bb = 로얄블루
    si:   { label: '광택 범위', a: [['S', '넓음', .58], ['s', '없음', .42]] },        // Ss = 절반
    met:  { label: '금속광', a: [['n', '보통', .72], ['m', '코퍼', .28]] },
    pat:  { label: '무늬', a: [['solid', '단색', .56], ['marble', '마블', .08], ['koi', '코이', .115], ['star', '갤럭시', .05], ['dragon', '드래곤', .085], ['samurai', '사무라이', .02], ['tancho', '단정', .02], ['native', '비늘점', .03], ['grizzle', '그리즐', .04]] },
    finc: { label: '지느러미 색', a: [['match', '몸과 같음', .29], ['blue', '블루', .13], ['red', '레드', .14], ['yellow', '옐로', .09], ['white', '화이트', .09], ['black', '블랙', .06], ['cello', '투명', .07], ['violet', '바이올렛', .04], ['choco', '초콜릿', .03], ['orange', '오렌지', .06]] },
    body: { label: '몸 비침', a: [['solid', '보통', .82], ['glass', '반투명', .18]] },
    finp: { label: '지느러미 무늬', a: [['ray', '부챗살', .105], ['tint', '물들임', .09], ['solid', '단색', .28], ['edge', '테두리', .18], ['fly', '버터플라이', .045], ['clear', '맑은 끝', .025], ['patch', '색 조각', .09], ['dalm', '달마시안', .05], ['flag', '세 빛깔 띠', .05], ['stail', '별꼬리', .025], ['low', '아래만 다른 색', .04], ['bars', '가로줄', .02]] },
    tail: { label: '꼬리', a: [['veil', '베일테일', .19], ['plakat', '플라캇', .24], ['delta', '델타테일', .10], ['crown', '크라운테일', .12], ['half', '하프문', .08],
                              ['sun', '하프선', .035], ['spade', '스페이드', .02], ['rose', '로즈테일', .005], ['hmpk', '하프문 플라캇', .17], ['comb', '콤테일', 0], ['round', '라운드테일', .04]] },
    dbl:  { label: '갈래', a: [['1', '한 갈래', .80], ['2', '더블테일', .20]] },
    ear:  { label: '가슴지느러미', a: [['n', '보통', .78], ['d', '빅이어·덤보', .22]] },
    size: { label: '몸 크기', a: [['G', '자이언트', .005], ['n', '보통', .995]] },      // 하나만 있어도 자이언트다. 자이언트끼리의 크기 차이는 몸집(f.bulk)이 정한다 (giantSize)
    face: { label: '얼굴', a: [['mask', '풀마스크', .03], ['n', '보통', .82], ['pie', '흰얼굴', .15]] },
    tone: { label: '발색', a: [['milk', '우윳빛', .025], ['n', '보통', .735], ['pale', '연한빛', .14], ['deep', '짙은빛', .10]] },
    scale: { label: '비늘', a: [['n', '보통', .83], ['pine', '파인애플', .17]] },
    snout: { label: '주둥이', a: [['long', '긴 주둥이', .025], ['n', '보통', .855], ['stub', '짧은 주둥이', .12]] },
    brow: { label: '이마', a: [['dome', '볼록이마', .025], ['n', '보통', .975]] },
    eyes: { label: '눈 크기', a: [['n', '보통', .86], ['big', '왕눈', .14]] },
    iris: { label: '눈 무늬', a: [['n', '보통', .36], ['button', '단추눈', .36], ['ring', '은빛 반지눈', .06], ['speck', '은빛 얼룩눈', .03], ['albino', '알비노', .015], ['gold', '노란 반지눈', .045], ['blue', '파란 반지눈', .035], ['odd', '오드아이', .03], ['speckY', '노란 얼룩눈', .025], ['speckB', '파란 얼룩눈', .02], ['speckG', '풀빛 얼룩눈', .02]] },
    film: { label: '지느러미 비침', a: [['n', '보통', .8], ['film', '셀로판', .2]] },   // 실제로 이렇게 이어지는지는 자료가 없어 게임이 정했다. compare/반투명셀로판새로/결정.md
  };
  // 새 유전자는 목록의 끝에만 더한다. 저장된 추리(poss)가 순서 번호를 쓰기 때문이다. 우열은 DOM에서 따로 정한다
  // 실제 자료에 맞춘 우열(앞이 우성). 근거는 compare/유전/결정.md
  const DOM = {
    finc: ['match', 'blue', 'red', 'orange', 'yellow', 'white', 'violet', 'black', 'choco', 'cello'],                             // 보라와 초콜릿의 우열은 자료가 없어 게임이 정했다. compare/지느러미색/결정.md
    iris: ['n', 'button', 'ring', 'gold', 'blue', 'speck', 'speckY', 'speckB', 'speckG', 'odd', 'albino'],                                            // 눈색의 우열은 자료가 없어 게임이 정했다. compare/눈색/결정.md
    tail: ['veil', 'delta', 'crown', 'comb', 'half', 'sun', 'spade', 'rose', 'round', 'plakat', 'hmpk'],                      // 긴 지느러미가 짧은 것(플라캇)을 가린다
    pat: ['marble', 'solid', 'koi', 'tancho', 'native', 'star', 'grizzle', 'samurai', 'dragon'],                        // 마블은 하나만 있어도 보인다
    finp: ['fly', 'clear', 'ray', 'tint', 'stail', 'low', 'bars', 'solid', 'edge', 'patch', 'dalm', 'flag'],                 // 버터플라이처럼 끝이 비는 무늬가 우성. 별꼬리, 아래만 다른 색, 가로줄의 우열은 자료가 없어 게임이 정했다. compare/별꼬리/결정.md, compare/실제모습/결정.md
  };
  const KEYS = Object.keys(LOCI);
  // 둘이 섞이면 가운데 모습이 되는 자리. 겉모습은 첫 유전자의 개수(0~2)이고, 그 이름은 여기 있다
  const COD = { bl: ['스틸', '로얄블루', '터콰이즈'], si: ['없음', '절반', '넓음'] };
  // 아무 특징이 없는 유전자. 나중에 생긴 자리가 없는 예전 베타는 이 값으로 채워 모습이 그대로다
  const plain = k => LOCI[k].a.some(x => x[0] === 'n') ? 'n' : LOCI[k].a.some(x => x[0] === 'solid') ? 'solid' : LOCI[k].a[0][0];
  // 실제 베타에 없어서 뺀 무늬. 그 유전자는 마블로 잇되, 다른 무늬에 가려 있던 것은 겉에 보이던 무늬로 이어 겉모습의 갈래가 바뀌지 않게 한다
  const GONE = { spot: '점박이', stripe: '줄무늬', wave: '물결', net: '그물', flame: '불꽃' }, PATS0 = ['solid', 'marble', 'spot', 'stripe', 'koi', 'wave', 'net', 'flame', 'star', 'dragon'];
  function modern(f) {
    const p = f.g.pat, top = p && PATS0[Math.min(...p.map(x => PATS0.indexOf(x)))], to = x => !GONE[x] ? x : ['koi', 'star', 'dragon'].includes(top) ? top : 'marble';
    if (p && p.some(x => GONE[x])) f.g.pat = p.map(to);
    if (f.g.iris || !f.poss) return;                              // 추리는 순서 번호로 적혀 있어 새 목록의 번호로 옮긴다
    if (f.poss.pat) f.poss.pat = [...new Set(f.poss.pat.map(i => LOCI.pat.a.findIndex(x => x[0] === to(PATS0[i]))))];
    if (f.poss.finc) f.poss.finc = f.poss.finc.map(i => i ? i + 1 : 0);
  }
  // 기형에 가까워 뺀 숏바디(len)와 오목이마(dip). 예전 저장과 엽서의 베타는 보통 몸과 보통 이마가 된다. 까닭: compare/기형빼기/결정.md
  function sound(f) {
    const g = f.g, p = f.poss, b = g.brow, m = f.muts; if (g.len) { delete g.len; if (m && m.includes('len')) f.muts = m.filter(k => k !== 'len'); }
    if (b && (b[0] === 'dip' || b[1] === 'dip')) { g.brow = b.map(x => x === 'dip' ? 'n' : x); if (f.muts && !g.brow.includes('dome')) f.muts = f.muts.filter(k => k !== 'brow'); }
    if (p) { if (p.len) delete p.len; if (p.brow && p.brow.some(i => i > 1)) p.brow = [...new Set(p.brow.map(i => Math.min(i, 1)))]; }
  }
  const fill = f => { modern(f); sound(f); if (f.g.finp && f.g.finp.includes('rim')) f.g.finp = f.g.finp.map(x => x === 'rim' ? 'edge' : x); for (const k of KEYS) if (!f.g[k]) f.g[k] = [plain(k), plain(k)]; return f; };
  // 지느러미 무늬가 네 가지이던 저장의 베타. core.js가 저장을 열 때 한 번만 부른다. 단색 앞에 두 가지가 생겨 추리의 번호를 그만큼 민다
  const aged = f => { fill(f); if (f.poss && f.poss.finp) f.poss.finp = f.poss.finp.map(i => i + 2 < 5 ? i + 2 : 7); return f; };
  const MUTATION = 0.0012;                                        // 유전자 하나를 물려줄 때마다

  const pick = (k, rnd) => {
    let r = rnd();
    for (const x of LOCI[k].a) if ((r -= x[2]) < 0) return x[0];
    return LOCI[k].a[0][0];
  };
  const rank = (k, id) => LOCI[k].a.findIndex(x => x[0] === id);
  const nameOf = (k, id) => LOCI[k].a[rank(k, id)][1];
  // 우열의 차례. 작을수록 우성
  const order = k => DOM[k] || LOCI[k].a.map(x => x[0]);
  const place = (k, id) => DOM[k] ? DOM[k].indexOf(id) : rank(k, id);
  // 크라운은 중간 유전: 다른 긴 꼬리와 하나씩 만나면 끝만 조금 갈라진다. 하프문과는 하프선, 나머지와는 콤테일. 짧은 플라캇은 가려져 크라운 그대로다
  const HALFCROWN = { veil: 'comb', delta: 'comb', spade: 'comb', rose: 'comb', round: 'comb', half: 'sun' };
  const mixed = (k, x, y) => k !== 'tail' ? null : x === 'crown' ? HALFCROWN[y] || null : y === 'crown' ? HALFCROWN[x] || null : null;
  const over = (k, x, y) => mixed(k, x, y) || (place(k, x) <= place(k, y) ? x : y);   // 겉에 보이는 것
  const main = (k, x, y) => mixed(k, x, y) ? 'crown' : over(k, x, y);                 // 둘 가운데 겉모습을 이끄는 유전자. 나머지 하나가 숨은 것이다
  const lead = (f, k) => main(k, ...f.g[k]);
  // 귀한 형질: 유전자가 맞아도 새끼 절반(KEEP)에게만 나온다. 나머지는 적힌 흔한 모습으로 보이고, 귀한 유전자는 하나 숨긴 채 남는다(하나만 있어도 보이는 자이언트만 사라진다)
  // 유전자 하나로 정해진다고 알려진 것(더블테일, 덤보, 알비노, 크라운, 드래곤, 멜라노)은 넣지 않는다. 근거: compare/귀한형질/결정.md
  const KEEP = .5, SHY = { tail: { half: 'delta', hmpk: 'plakat', sun: 'delta', rose: 'delta' }, pat: { koi: 'marble', star: 'marble', tancho: 'marble', samurai: 'marble' }, pig: { violet: 'red' }, finc: { violet: 'red' }, iris: { odd: 'n' }, size: { G: 'n' } };
  const shy = (k, id) => !!(SHY[k] && SHY[k][id]);
  // 귀한 모습이 되지 못했을 때의 유전자 둘. 귀한 모습이 아니면 null. 크라운과 하프문이 섞인 하프선은 덜 펴진 콤테일이 된다
  const fade = (k, x, y) => { const v = over(k, x, y); return !shy(k, v) ? null : k === 'size' ? ['n', 'n'] : mixed(k, x, y) ? ['crown', SHY[k].half] : [SHY[k][v], v]; };
  // 부모가 준 유전자 둘에서 태어나는 새끼들 [유전자, 유전자, 확률]. 예상, 추리, 유전 정보가 모두 이것으로 센다
  const births = (k, x, y) => { const d = fade(k, x, y); return d ? [[x, y, KEEP], [...d, 1 - KEEP]] : [[x, y, 1]]; };
  // 금속광은 하나만 있어도 은은하게 보인다(메탈릭). 도장과 희귀도는 '보통'으로 센다
  const semi = f => f.g.met[0] !== f.g.met[1] && f.g.met.includes('m') && f.g.met.includes('n');
  // 유전자 둘이 겉에 주는 단서. 같은 단서면 눈으로 가릴 수 없다
  const twin = (k, x, y) => { const d = k === 'finp' && duoOf(x, y); return d ? d.join('+') : ''; }, shows = (t, k, v) => t[k] === v || k === 'finp' && t.finq === v;   // twin: 둘 다 보이는 짝의 이름표, shows: 겉에 그 모습이 있는가
  const clue = (k, x, y) => twin(k, x, y) ? twin(k, x, y) : k === 'met' && semi({ g: { met: [x, y] } }) ? 'nm' : over(k, x, y);
  // 유전자 비율 p(LOCI 순서)일 때 각 모습이 보이는 비율
  const chances = (k, p = LOCI[k].a.map(x => x[2])) => { if (k === 'tail') { const L = LOCI[k].a.map(x => x[0]), out = L.map(() => 0); p.forEach((a, i) => p.forEach((b, j) => { out[rank(k, over(k, L[i], L[j]))] += a * b; })); return out; } let rest = 1; const out = []; for (const id of order(k)) { const i = rank(k, id), next = Math.max(0, rest - p[i]); out[i] = rest * rest - next * next; rest = next; } if (k === 'finp') for (const [a, b] of DUO) { const low = place(k, a) < place(k, b) ? b : a; out[rank(k, low)] += 2 * p[rank(k, a)] * p[rank(k, b)]; } return out; };
  // 지느러미 무늬 섞기: 실제 사진에서 함께 보이는 짝만, 유전자를 하나씩 지니면 둘 다 보인다. [바탕, 위에 얹히는 무늬]. 무늬는 많아야 둘이다. 근거: compare/무늬섞기/결정.md
  const DUO = [['stail', 'fly'], ['ray', 'fly'], ['tint', 'fly'], ['patch', 'fly'], ['patch', 'stail'], ['patch', 'ray'], ['patch', 'edge'], ['patch', 'clear'], ['flag', 'ray'], ['dalm', 'clear'], ['ray', 'edge'], ['fly', 'low'], ['edge', 'low'], ['ray', 'low'], ['stail', 'low'], ['bars', 'low'], ['tint', 'edge']];
  const duoOf = (x, y) => DUO.find(([a, b]) => a === x && b === y || a === y && b === x) || null, duo = f => f.myth ? null : duoOf(...f.g.finp);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const uid = rnd => Math.floor(rnd() * 2 ** 48).toString(36);

  // 무늬 번호(시드) 하나로 무늬의 모든 값이 정해진다. 같은 번호면 언제나 같은 무늬다.
  // v: 크기, 방향, 늘어남, 넓이, 휘어짐, 둘째 색의 양, 나타나는 곳, 지느러미, 번짐 (모두 0~1)
  // col: 바탕, 첫째 무늬, 둘째 무늬의 색 번호. -1은 그 베타의 몸 색
  const COLORS = 14, SEEDS = 1e8;
  const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function pattern(seed) {
    const r = dice(seed), v = Array.from({ length: 9 }, r), col = Array.from({ length: 3 }, () => Math.floor(r() * COLORS));
    const own = r(); col[own < .55 ? 0 : own < .8 ? 1 : 2] = -1;
    return { seed, v, col };
  }
  // 새끼의 무늬: 자리는 새 번호로 정하고, 크기나 방향 같은 성질과 색은 부모에게서 하나씩 물려받아 조금 바뀐다
  function inherit(a, b, rnd) {
    const p = pattern(Math.floor(rnd() * SEEDS)), from = () => rnd() < .5 ? a : b;
    p.v = p.v.map((x, i) => rnd() < .06 ? x : clamp(from().v[i] + (rnd() + rnd() - 1) * .12));
    p.col = p.col.map((x, i) => rnd() < .06 && x >= 0 ? x : from().col[i]);
    return p;
  }

  function random(rnd = Math.random, sex) {
    const g = {};
    for (const k of KEYS) g[k] = [pick(k, rnd), pick(k, rnd)];
    return { id: uid(rnd), g, sex: sex || (rnd() < .5 ? 'm' : 'f'), seed: rnd() * 100, fin: rnd(), tint: rnd(), pt: pattern(Math.floor(rnd() * SEEDS)), ear: rnd(), bulk: .5 + (rnd() + rnd() - 1) * .45 };
  }

  function breed(a, b, rnd = Math.random) {
    if (a.sex === b.sex) throw new Error('수컷과 암컷이 필요해요');
    fill(a); fill(b); const g = {}, wild = farOf(a) && farOf(b);
    const muts = [], odd = [];                                  // odd: 준 부모에게 없던 유전자. 추리에서 뺀다
    for (const k of KEYS) {
      g[k] = [a, b].map(p => {
        if (!wild && rnd() < MUTATION) {
          const m = pick(k, rnd);
          if (!p.g[k].includes(m)) odd.push(k);
          if (![...a.g[k], ...b.g[k]].includes(m)) muts.push([k, m]);  // 두 부모 모두에게 없던 유전자만
          return m;
        }
        return p.g[k][rnd() < .5 ? 0 : 1];
      });
      const d = fade(k, ...g[k]); if (d && rnd() >= KEEP) g[k] = d;
    }
    const shows = ([k, m]) => COD[k] || over(k, ...g[k]) === m || !!twin(k, ...g[k]);   // 숨어서 안 보이는 것은 돌연변이로 알리지 않는다
    const mix = key => clamp((a[key] + b[key]) / 2 + (rnd() + rnd() - 1) * .35);
    const kin = mixKin(a.kin, b.kin);
    return { ...(kin ? { kin } : {}), id: uid(rnd), g, sex: rnd() < .5 ? 'm' : 'f', seed: rnd() * 100, fin: mix('fin'), tint: mix('tint'), pt: inherit(a.pt, b.pt, rnd), muts: muts.filter(shows).map(x => x[0]), odd, parents: [a.id, b.id], ear: clamp((earOf(a) + earOf(b)) / 2 + (rnd() + rnd() - 1) * .35), bulk: clamp((bulkOf(a) + bulkOf(b)) / 2 + (rnd() + rnd() - 1) * .3) };
  }

  // 마블과 코이는 자라면서 얼룩이 넓어지거나 줄어든다. 무늬의 자리와 색은 그대로 두고 넓이만 조금 옮긴다. 갈수록 덜 바뀌고 네 번이면 자리를 잡는다
  // 얼룩이 아주 없어지거나 온몸을 덮지는 않게 한다. 바꿀 것이 없으면 false
  const TURNS = ['marble', 'koi'], settled = f => !TURNS.includes(traits(f).pat) || (f.turn || 0) >= 4;
  function shift(f, rnd = Math.random) {
    if (settled(f)) return false;
    const n = f.turn || 0, big = [.5, .4, .3, .2][n], v = [...f.pt.v], go = (i, by) => { v[i] = v[i] + by > .95 || v[i] + by < .05 ? v[i] - by : v[i] + by; };
    go(3, (rnd() < .5 ? -1 : 1) * big); go(5, (rnd() < .5 ? -1 : 1) * big * .8); f.pt = { ...f.pt, v: v.map(x => clamp(x)) }; f.turn = n + 1; return true;
  }

  // 야생 종의 피. 유전자 하나가 아니라 혈통이라, 저마다 16분의 몇인지를 f.kin에 적고 새끼는 두 부모의 가운데가 된다. 적지 않은 나머지는 기르던 베타의 피다
  // 순서는 엽서가 번호로 쓰므로 끝에만 더한다. 근거는 compare/야생종/결정.md
  const KIN = [['sp', '스플렌덴스'], ['im', '임벨리스'], ['si', '시암오리엔탈리스'], ['mh', '마하차이엔시스'], ['sm', '스마라그디나'], ['br', '브라우노룸'], ['ma', '마크로스토마'], ['ch', '칸노이데스'], ['di', '디미디아타'], ['ru', '루틸란스'], ['an', '안투타'], ['he', '헨드라'], ['pe', '페르세포네'], ['rb', '루브라'], ['md', '만도르'], ['fo', '포이르스키'], ['st', '스트로히'], ['ap', '아피아피'], ['al', '알비마르기나타'], ['co', '코키나'], ['ub', '우베리스'], ['be', '벨리카'], ['pa', '파토티'], ['mm', '미니마하캄'], ['ja', '제이드'], ['bu', '부르디갈라'], ['mi', '미다스'], ['un', '우니마쿨라타'], ['wa', '와세리'], ['li', '리비다'], ['so', '시모룸']];   // 엽서는 예순세 종까지 적는다
  // 스플렌덴스 무리와 먼 종. 같은 종끼리만 새끼를 낳고, 기르던 베타의 변이도 섞이지 않는다. apart: 둘 사이에 새끼가 안 생기면 까닭
  const FAR = ['br', 'ma', 'ch', 'di', 'ru', 'an', 'he', 'pe', 'rb', 'md', 'fo', 'st', 'ap', 'al', 'co', 'ub', 'be', 'pa', 'mm', 'ja', 'bu', 'mi', 'un', 'wa', 'li', 'so'], MOUTHY = ['ma', 'ch', 'di', 'an', 'rb', 'md', 'fo', 'st', 'al', 'pa', 'mm', 'mi', 'un', 'wa'], SPEAR = ['di', 'be', 'mi', 'so'], mouthy = f => MOUTHY.includes(farOf(f)), farOf = f => f && f.kin && FAR.find(k => f.kin[k] >= 14) || '';
  // 다 자란 몸 전체 길이(cm). 사용자가 준 크기 비교 글의 값이 먼저이고, 거기 없는 종은 논문과 Seriously Fish의 몸길이(꼬리 뺀 길이)에 1.35를 곱했다. 미니마하캄은 확인하지 못해 짐작한 값
  const CM = { sp: 7, im: 6.5, si: 6, mh: 6.5, sm: 7, br: 3.5, ma: 10, ch: 5.5, di: 8, ru: 4.7, an: 11, he: 5.5, pe: 4, rb: 7, md: 7, fo: 6.7, st: 7, ap: 4, al: 4.5, co: 5.5, ub: 5, be: 12, pa: 10.7, mm: 8, ja: 3.3, bu: 4.8, mi: 8.9, un: 11, wa: 15, li: 4.9, so: 12 };
  // 같은 종 안의 다른 모습. 부모를 닮으며 조금씩 다른 무늬 값(pt.v[1])으로 정해서 새끼도 대개 닮는다
  const FORMS = { sm: ['', '기타', '부리람'], pa: ['', '레드페서', '미니'] }, formOf = f => { const v = f.pt && f.pt.v ? f.pt.v[1] : 0; return FORMS[species(f)] ? v < .5 ? 0 : v < .75 ? 1 : 2 : 0; };
  const apart = (a, b) => { const m = [a, b].find(f => f && f.myth); if (m) return `${mythName(m)}는 새끼를 낳지 않아요`; const x = farOf(a), y = farOf(b); return x === y ? '' : `${kinName(x || y)}${['br', 'mm', 'so'].includes(x || y) ? '은' : '는'} 같은 종끼리만 새끼를 낳아요`; };
  const mixKin = (a = {}, b = {}) => { const o = {}; for (const [k] of KIN) { const x = ((a[k] || 0) + (b[k] || 0)) / 2, n = x < 1 ? 0 : Math.round(x); if (n) o[k] = n; } return Object.keys(o).length ? o : null; };
  // 겉모습까지 그 종인 아이. 피가 16분의 14를 넘고 야생형 무늬가 보여야 한다
  const species = f => { const k = f.kin && KIN.find(([k]) => f.kin[k] >= 14); return k && over('pat', ...f.g.pat) === 'native' ? k[0] : ''; };
  const kinName = id => KIN.find(x => x[0] === id)[1], kinText = f => f.kin ? KIN.filter(([k]) => f.kin[k]).sort((a, b) => f.kin[b[0]] - f.kin[a[0]]).map(([k, n]) => `${n} ${Math.min(100, Math.round(f.kin[k] * 6.25))}%`).join(' · ') : '';
  // 물에서 만나는 그 종 한 마리. 기르면서 생긴 변이가 하나도 없는 원래 모습이다
  function wildKin(id, rnd = Math.random, sex) {
    const f = random(rnd, sex); for (const k of KEYS) f.g[k] = COD[k] ? k === 'size' ? ['n', 'n'] : k === 'si' ? ['s', 's'] : f.g[k] : [plain(k), plain(k)];
    f.g.pig = ['choco', 'choco']; f.g.pat = ['native', 'native']; f.g.finc = ['match', 'match']; f.g.tail = ['plakat', 'plakat']; if (id === 'sm') f.g.finp = ['bars', 'bars']; if (SPEAR.includes(id)) f.g.tail = ['spade', 'spade']; f.kin = { [id]: 16 }; f.bulk = .5; return f;   // 디미디아타, 벨리카, 미다스, 시모룸은 원래 꼬리 끝이 뾰족하다
  }

  // 큰 가슴지느러미의 길이(f.ear, 0~1). 유전자는 하나이고 길이만 부모를 닮으며 조금씩 다르다. 몸길이의 절반보다 짧으면 빅이어, 절반 이상이면 덤보라고 부른다
  // 길이를 적기 전부터 있던 베타(EAR0)는 덤보 그대로다. 근거는 compare/빅이어/결정.md
  const EAR0 = .64, earOf = f => f.ear == null ? EAR0 : f.ear, bigEar = f => earOf(f) < .5, earName = f => bigEar(f) ? '빅이어' : '덤보';
  // 보통 지느러미의 몇 배로 그리는지. 빅이어와 덤보 사이를 일부러 띄워 한눈에 구분되게 한다
  const earSize = f => { const e = earOf(f); return e < .5 ? 1.35 + .4 * e : 2.45 + .9 * (e - .5); };

  // 몸집(f.bulk, 0~1). 유전자 하나로 확인된 것이 없어서, 부모를 닮는 값으로 둔다. 작은 아이끼리 여러 세대 이으면 아주 작아지고 그때 드워프라고 부른다
  // 적기 전부터 있던 베타는 .5로 보아 크기가 그대로다. 자이언트 유전자가 있으면 드워프라고 부르지 않는다. 근거는 compare/크기와검정/결정.md
  const bulkOf = f => f.bulk == null ? .5 : f.bulk, dwarf = f => bulkOf(f) < .125 && !giant(f);
  // 자이언트의 크기 배율. 가장 작은 자이언트(1.32)도 예전 하프자이언트의 가장 큰 아이(1.26)보다 크다. 가운데가 예전 자이언트 크기다
  const giant = f => f.g.size.includes('G'), giantSize = f => 1.32 + .2 * bulkOf(f);
  const bulkSize = f => giant(f) ? giantSize(f) : dwarf(f) ? .72 : .95 + .1 * bulkOf(f);

  // 멜라노 암컷의 알은 거의 깨지 않는다. 마블이나 금속 유전자가 섞인 멜라노 암컷은 잘 깬다고 알려져 있다. 알비노가 가려도 유전자는 같다
  const frail = f => f.sex === 'f' && over('pig', ...f.g.pig) === 'melano' && over('pat', ...f.g.pat) !== 'marble' && !f.g.met.includes('m');

  // 크라운테일의 살 모양: 0 싱글 레이, 1 더블 레이, 2 크로스 레이(킹 크라운). 유전자 하나로 확인된 자료를 못 찾아, 부모 한쪽을 닮으며 조금씩 다른 무늬 값(pt.v[1])으로 정한다
  // 저장과 엽서에 이미 들어 있는 값이라 따로 적지 않는다. 근거는 compare/크라운살/결정.md
  const rayOf = f => { const v = f.pt && f.pt.v ? f.pt.v[1] : 0; return v < .55 ? 0 : v < .85 ? 1 : 2; }, crownName = f => ['', '더블 레이 ', '킹 '][rayOf(f)] + '크라운테일';

  // 오버하프문: 하프문이 더 활짝 펴진 정도의 이름. 크라운의 살처럼 부모를 닮는 무늬 값으로 정한다. 근거는 compare/꼬리다듬기/결정.md
  const wideOpen = f => !!(f.pt && f.pt.v && f.pt.v[1] >= .75);

  // 페더테일: 로즈테일 가운데 살이 더 잘게 갈라진 아이. 크라운의 살처럼 부모를 닮는 무늬 값으로 정한다. 근거는 compare/꼬리다듬기/결정.md
  const plumed = f => !!(f.pt && f.pt.v && f.pt.v[1] >= .5);

  // 겉으로 드러나는 형질
  function traits(f) {
    const t = {}; fill(f);
    for (const k of KEYS) t[k] = COD[k] ? f.g[k].filter(x => x === LOCI[k].a[0][0]).length : over(k, ...f.g[k]);
    const d = duo(f); if (d && d.includes(t.finp)) t.finq = d[0] === t.finp ? d[1] : d[0];   // 함께 보이는 둘째 지느러미 무늬
    if (t.finc === 'cello') t.film = 'film';                      // 색이 없는 지느러미는 막이 비친다
    if (t.iris === 'albino') {                                    // 검은 색소를 만들지 못한다. 어두운 색 유전자는 지니고만 있고 겉에는 옅은 색으로 보인다
      if (['black', 'choco', 'violet', 'melano'].includes(t.pig)) t.pig = 'clear';
      if (t.finc === 'black') t.finc = 'match'; if (t.tone === 'deep') t.tone = 'n'; if (t.scale === 'pine') t.scale = 'n'; if (t.face === 'mask') t.face = 'n';
    }
    return t;
  }

  // 겉에는 안 보이지만 자손에게 갈 수 있는 유전자
  function hidden(f) {
    const t = traits(f), out = [];
    for (const k of KEYS) {
      if (COD[k]) continue;
      for (const x of f.g[k]) if (k === 'film' ? x !== over(k, ...f.g[k]) : !shows(t, k, x)) out.push({ k, id: x, name: nameOf(k, x) });
    }
    return out;
  }

  // 겉모습의 이름. 섞이는 자리는 개수를, 나머지는 유전자를 받는다
  const seen = (k, v) => k === 'met' && v === 'nm' ? '메탈릭' : COD[k] ? COD[k][v] : k === 'finp' && String(v).includes('+') ? v.split('+').map(x => nameOf(k, x)).join(' + ') : nameOf(k, v);
  // 금속 유전자가 둘일 때의 빛 이름. 화이트는 플래티넘, 옐로는 골드, 나머지는 코퍼
  const metalOf = pig => ({ clear: '플래티넘', yellow: '골드' })[pig] || '코퍼';
  function name(f) {
    if (mythName(f)) return mythName(f);
    const t = traits(f), sp = species(f);
    if (sp) return ['야생', kinName(sp), ...(formOf(f) ? [FORMS[sp][formOf(f)]] : []), ...(t.dbl === '2' ? ['더블'] : []), ...(t.tail === (SPEAR.includes(sp) ? 'spade' : 'plakat') ? [] : [nameOf('tail', t.tail)])].join(' ');
    const shine = t.met === 'm' ? metalOf(t.pig) : (semi(f) ? '메탈릭 ' : '') + COD.bl[t.bl];
    const color = t.si === 2 && !(t.pat === 'koi' && ['red', 'orange', 'yellow'].includes(t.pig)) ? shine : t.si === 2 ? nameOf('pig', t.pig) + ' ' + shine : t.si === 1 ? nameOf('pig', t.pig) + ' ' + shine : nameOf('pig', t.pig);
    const parts = t.pat === 'tancho' ? [] : [color];               // 단정은 바탕색이 무엇이든 흰 몸에 이마만 붉다
    if (t.pat !== 'solid') parts.push(nameOf('pat', t.pat));
    if (t.body === 'glass') parts.unshift('반투명');
    if (t.tone !== 'n') parts.unshift(nameOf('tone', t.tone));
    if (t.iris === 'albino') parts.unshift('알비노');
    if (t.size === 'G') parts.unshift('자이언트'); else if (dwarf(f)) parts.unshift('드워프');
    if (t.scale === 'pine') parts.push('파인애플');
    if (t.face !== 'n') parts.push(nameOf('face', t.face));
    if (t.film === 'film') parts.push(t.finc === 'cello' ? '투명 셀로판' : '셀로판');
    for (const x of duo(f) && t.finq ? duo(f) : [t.finp]) if (['fly', 'patch', 'dalm', 'flag', 'stail', 'low', 'bars'].includes(x)) parts.push(nameOf('finp', x)); if (blueRim(f, t)) parts.push('블루림');
    if (t.ear === 'd') parts.push(earName(f));
    if (t.dbl === '2') parts.push('더블');
    parts.push(t.tail === 'crown' ? t.dbl === '2' ? crownName(f).replace('더블 레이 ', '') : crownName(f) : t.tail === 'half' && wideOpen(f) ? '오버하프문' : t.tail === 'rose' && plumed(f) ? '페더테일' : nameOf('tail', t.tail));
    return parts.join(' ');
  }

  // 드문 정도: 야생 분포에서 이 겉모습이 나올 확률이 낮을수록 높다. 등급이 같은 아이들을 줄 세울 때만 쓴다
  // 몸과 지느러미가 깨끗한 한 색인가. 무늬도 다른 색 지느러미도 없고, 광택도 없어야 한다. 광택이 넓은 아이는 바탕색이 군데군데 비쳐 한 색이 아니다
  // 실제로는 푸른 광택과 붉은 물이 잘 빠지지 않고, 마블이 섞인 혈통은 되돌리기 어렵다. 그래서 야생의 비율로 센 점수에 더 얹는다
  // 블루림: 유전자 하나가 아니라 흰 몸, 흰 지느러미에 끝이 푸른 버터플라이가 모인 모습에 붙인 이름이다
  const blueRim = (f, t = traits(f)) => t.pig === 'clear' && t.si < 2 && (t.finc === 'match' || t.finc === 'white') && t.finp === 'fly' && tip(f) === 'blue';
  const oneColor = (f, t = traits(f)) => t.pat === 'solid' && t.finp === 'solid' && t.finc === 'match' && t.body === 'solid' && t.film === 'n' && t.si === 0 && t.face !== 'pie';
  const ONE = 8.5;
  let TAILS_SEEN;
  function score(f) {
    const t = traits(f), L = k => order(k).map(id => [id, LOCI[k].a[rank(k, id)][2]]);
    let s = 0;
    for (const k of KEYS) {
      let p; if (k === 'film' && t.finc === 'cello') continue;   // 투명 지느러미의 드문 정도는 색에서 이미 셌다
      if (COD[k]) {
        const q = L(k)[0][1];
        p = [(1 - q) ** 2, 2 * q * (1 - q), q * q][t[k]];
      } else if (k === 'tail') {
        p = (TAILS_SEEN ||= chances(k))[rank(k, t[k])] || .0005;
      } else {
        const i = Math.max(0, L(k).findIndex(x => x[0] === t[k]));
        const rest = L(k).slice(i).reduce((n, x) => n + x[1], 0);
        p = rest ** 2 - Math.max(0, rest - L(k)[i][1]) ** 2; if (k === 'finp' && t.finq) p = 2 * LOCI.finp.a[rank(k, t.finp)][2] * LOCI.finp.a[rank(k, t.finq)][2];   // 두 무늬가 함께 보일 확률
      }
      if (k === 'pat' && t.pat === 'native') p = .3;   // 야생형은 물속에서 흔한 원래 모습이라 귀한 무늬로 세지 않는다
      s -= Math.log2(p);
    }
    if (oneColor(f, t)) s += ONE;
    return s;
  }
  const TIERS = ['흔함', '보통', '드묾', '희귀', '전설'];
  // 예전 저장을 옮길 때 쓰는 옛 비율
  const L3 = { pig: 'red .27 black .21 orange .14 yellow .12 clear .13 choco .07 violet .06', bl: 'B .5 b .5', si: 'S .45 s .55', met: 'n .72 m .28', pat: 'solid .34 marble .11 spot .1 stripe .09 koi .08 wave .07 net .06 flame .06 star .05 dragon .04',
    finc: 'match .46 red .14 yellow .11 white .11 black .09 cello .09', body: 'solid .74 glass .26', finp: 'solid .49 edge .2 fly .19 dalm .12', tail: 'veil .24 plakat .17 delta .14 crown .12 half .12 sun .08 spade .07 rose .06', dbl: '1 .72 2 .28', ear: 'n .74 d .26',
    size: 'G .13 n .87', len: 'n .76 short .24', face: 'mask .06 n .74 pie .2', tone: 'milk .05 n .65 pale .17 deep .13', scale: 'n .75 pine .25', snout: 'long .1 n .66 stub .24', brow: 'dome .12 n .64 dip .24', eyes: 'n .75 big .25' };
  const rates = o => Object.fromEntries(Object.entries(o).map(([k, s]) => { const w = s.split(' '), out = []; for (let i = 0; i < w.length; i += 2) out.push([w[i], +w[i + 1]]); return [k, out]; }));
  const RATE3 = rates(L3);
  // 실제에 맞춘 우열 전의 비율(옛 우열 순서). 옛 기준으로 잴 때 지금 비율이 섞이지 않게 RATE4도 이것을 바탕으로 한다
  const RATE5 = rates({ size: 'G .015 n .985', pig: 'red .27 black .21 orange .14 yellow .12 clear .13 choco .07 violet .06', pat: 'solid .5 marble .2 koi .14 star .07 dragon .09', finp: 'ray .09 tint .08 solid .3 edge .13 fly .12 clear .09 patch .09 dalm .05 flag .05', tail: 'veil .24 plakat .17 delta .14 crown .12 half .12 sun .08 spade .07 rose .06', si: 'S .45 s .55', finc: 'match .4 blue .13 red .13 yellow .1 white .1 black .07 cello .07' });
  const RATE4 = { ...RATE5, ...rates({ finp: 'solid .57 edge .18 fly .15 dalm .1' }) };
  // 야생형, 그리즐, 블루림, 라운드테일이 생기기 전의 비율(우열 순서). seen은 꼬리마다 보이던 비율. now는 뺀 옛 무늬를 따지지 않는 판이라는 표시
  const RATE7 = { ...rates({ size: 'G .015 n .985', pig: 'red .27 black .21 orange .14 yellow .12 clear .13 choco .07 violet .06', pat: 'marble .08 solid .6 koi .13 tancho .02 star .06 samurai .02 dragon .09', finp: 'fly .045 clear .025 ray .105 tint .09 solid .365 edge .18 patch .09 dalm .05 flag .05' }), now: 1, seen: { veil: 0.32550, plakat: 0.13920, delta: 0.14640, crown: 0.12120, half: 0.08160, sun: 0.05088, spade: 0.01700, rose: 0.00413, hmpk: 0.02890, comb: 0.08520 } };
  // '온몸 한 색'이 귀해지기 전의 비율
  const RATE6 = { ...RATE7, ...rates({ si: 'S .45 s .55', finc: 'match .4 blue .13 red .13 yellow .1 white .1 black .07 cello .07' }) };
  // 등급: 맞는 품종 카드 가운데 가장 많은 별(data/breeds.js). 맞는 카드가 없으면 흔함이다. 다른 무늬가 섞여도 등급은 그대로다
  // 카드에 적히지 않은 희귀 형질을 더 지녔으면 등급 대신 값이 오른다(data/breeds.js의 EXTRA). 까닭: compare/값기준/결정.md
  // 네뷸라: 큰 칩 사이에 아주 잔 칩이 가득한 갤럭시. 유전자로 확인된 자료를 못 찾아, 부모를 닮으며 조금씩 다른 무늬 값으로 정한다.
  const nebula = f => !!(f.g.pat && f.pt && f.pt.v && f.pt.v[8] > .72) && over('pat', ...f.g.pat) === 'star';
  const FLOOR = { br: 2, ma: 3, ch: 2, di: 2, ru: 2, an: 3, he: 2, pe: 3, rb: 3, md: 2, fo: 2, st: 3, ap: 2, al: 3, co: 2, ub: 2, be: 2, pa: 3, mm: 3, ja: 3, bu: 3, mi: 3, un: 2, wa: 3, li: 3, so: 2 };   // 먼 야생 종은 카드가 없어도 이 등급부터
  let own = () => null; const ownBreed = fn => { own = fn; };     // 내 품종(strain.js)이면 { name, star, need }를 준다
  let look = () => true; const lookBy = fn => { look = fn; };   // 화면에 그려진 빛깔로 보는 조건(see.js). 코이 얼룩의 색과 넓이는 유전자만으로 알 수 없다. 그림이 없는 시험에서는 언제나 맞다
  let cover = () => ''; const coverBy = fn => { cover = fn; };  // 유전자의 색이나 무늬를 덮어 가린 자리들(core.js). 새로 찾은 무늬는 몸의 무늬를 바꿔 그린다
  let tip = () => null; const tipBy = fn => { tip = fn; };      // 테두리와 버터플라이의 끝 빛깔(render.js). black, white, red, blue. 그림이 없는 시험에서는 null이고 언제나 맞다
  // 이 카드의 베타인가. tip은 지느러미 끝의 빛깔, dust는 유전자가 아니라 잔 칩(네뷸라), not은 이러면 안 되는 형질. 카드가 색이나 무늬를 보는데 그것이 덮여 있으면 유전자가 맞아도 아니다. 등급도 카드도 같은 조건을 쓴다
  const fits = (f, c, t = traits(f)) => !f.myth && has(t, c.need) && (!c.dust || nebula(f)) && (!c.tip || [null, c.tip].includes(tip(f))) && !(c.not && Object.keys(c.not).some(k => t[k] === c.not[k])) && !cover(f).split(' ').some(k => k in c.need) && (!c.shown || look(f, c.shown));
  const has = (t, need) => { if (need.finp && t.finq && !(Array.isArray(need.finp) && need.finp.includes(t.finq))) return false; for (const k in need) { const v = need[k]; if (Array.isArray(v) ? !v.includes(t[k]) : v !== t[k]) return false; } return true; };
  // extra: 더할 형질들, clash: 안 어울리는 짝들 [[자리, 형질, 자리, 형질, 뺄 값]], coin: 둘을 합친 값(0보다 작을 수 있다)
  const extras = (t, need) => {
    if (t.finq && (EXTRA.finp[t.finq] || 0) > (EXTRA.finp[t.finp] || 0)) t = { ...t, finp: t.finq };   // 무늬가 둘이면 더 귀한 쪽만 값에 친다
    const L = [], bad = [], of = k => need[k] == null && EXTRA[k] && EXTRA[k][t[k]] || 0; let coin = 0;
    for (const k in EXTRA) if (of(k)) { L.push([k, t[k], of(k)]); coin += of(k); }
    for (const [pats, k, v] of CLASH) if (pats.includes(t.pat) && v.includes(t[k]) && !(need.pat && need[k])) { const n = Math.min(of('pat'), of(k)) + CLASH_COIN; bad.push(['pat', t.pat, k, t[k], n]); coin -= n; }
    return { extra: L, clash: bad, coin };
  };
  // { card: 가장 가까운 카드(없으면 null), tier, extra: [[자리, 형질, 더할 값]], coin: 더할 값의 합 }. 별이 같으면 더 자세한 카드, 그것도 같으면 희귀 형질의 값이 더 큰 카드
  function near(f) {
    if (f.myth) return { card: null, tier: 4, extra: [], clash: [], coin: 0 }; fill(f); const t = traits(f), cards = typeof BREEDS === 'undefined' ? [] : BREEDS, mine = own(f); let best = null;
    for (const c of mine ? [...cards, mine] : cards) {
      if (best && c.star < best.tier || c !== mine && !fits(f, c, t)) continue;
      const x = extras(t, c.need), n = Object.keys(c.need).length + (c.dust || 0) + (c.tip ? 1 : 0); if (!best || c.star > best.tier || n > best.n || n === best.n && x.coin > best.coin) best = { card: c, tier: c.star, n, ...x };
    }
    return best || { card: null, tier: 0, ...(typeof EXTRA === 'undefined' ? { extra: [], clash: [], coin: 0 } : extras(t, {})) };
  }
  const tier = f => Math.max(f.myth ? 0 : FLOOR[farOf(f)] || 0, near(f).tier);

  // 이 게임에만 있는 환상의 베타. 진짜 품종도 야생 종도 아니다. 모습이 언제나 똑같고, 형질을 뽑지 않고, 새끼를 낳지 않는다
  // g는 꼬리의 뼈대와 이름 없는 계산에만 쓰고, 색과 무늬는 셰이더가 f.myth를 보고 그린다. 까닭: compare/환상의베타/결정.md
  const V = [.4, .2, .5, .5, .5, .5, .5, .5, .5], MYTH = {
    maple: { name: '단풍 베타', n: 5, g: { pig: 'orange', tail: 'crown' }, v: V, fin: .7, tint: .2, seed: 51 },
    ink: { name: '먹물 베타', n: 6, g: { pig: 'clear', tail: 'veil' }, v: V, fin: .7, tint: .2, seed: 62 },
    leaf: { name: '새잎 베타', n: 7, g: { pig: 'yellow', tail: 'crown' }, v: V, fin: .6, tint: .2, seed: 73 },
    coral: { name: '산호 베타', n: 8, g: { pig: 'orange', tail: 'crown' }, v: V, fin: .6, tint: .2, seed: 84 },
    bow: { name: '무지개 베타', n: 9, g: { pig: 'clear', tail: 'sun' }, v: V, fin: .8, tint: .2, seed: 95 },
    bolt: { name: '번개 베타', n: 10, g: { pig: 'violet', tail: 'crown' }, v: V, fin: .8, tint: .2, seed: 106 },
    fire: { name: '불씨 베타', n: 11, g: { pig: 'black', tail: 'crown' }, v: V, fin: .8, tint: .2, seed: 117 },
    dusk: { name: '노을 베타', n: 12, g: { pig: 'orange', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 128 },
    jade: { name: '청자 베타', n: 13, g: { pig: 'clear', tail: 'delta' }, v: V, fin: .5, tint: .2, seed: 139 },
    melon: { name: '수박 베타', n: 14, g: { pig: 'red', tail: 'half' }, v: V, fin: .5, tint: .2, seed: 140 },
    // 여기부터 스물한 종은 둘째 해부터 만난다(mythlate.js, mythways.js)
    peony: { name: '모란 베타', n: 15, g: { pig: 'clear', tail: 'rose' }, v: V, fin: .7, tint: .2, seed: 151 },
    lotus: { name: '연꽃 베타', n: 16, g: { pig: 'clear', tail: 'crown' }, v: V, fin: .7, tint: .2, seed: 162 },
    moss: { name: '이끼 베타', n: 17, g: { pig: 'clear', tail: 'crown' }, v: V, fin: .7, tint: .2, seed: 173 },
    candy: { name: '솜사탕 베타', n: 18, g: { pig: 'clear', tail: 'veil' }, v: V, fin: .7, tint: .2, seed: 184 },
    honey: { name: '꿀 베타', n: 19, g: { pig: 'clear', tail: 'veil' }, v: V, fin: .7, tint: .2, seed: 195 },
    knit: { name: '뜨개 베타', n: 20, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 206 },
    puff: { name: '민들레 베타', n: 21, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 217 },
    pearl: { name: '자개 베타', n: 22, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 228 },
    glass: { name: '색유리 베타', n: 23, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 239 },
    fold: { name: '종이접기 베타', n: 24, g: { pig: 'clear', tail: 'delta' }, v: V, fin: .7, tint: .2, seed: 250 },
    silk: { name: '자수 베타', n: 25, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 261 },
    lamp: { name: '등불 베타', n: 26, g: { pig: 'clear', tail: 'crown' }, v: V, fin: .7, tint: .2, seed: 272 },
    song: { name: '악보 베타', n: 27, g: { pig: 'clear', tail: 'delta' }, v: V, fin: .7, tint: .2, seed: 283 },
    gear: { name: '태엽 베타', n: 28, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 294 },
    wave: { name: '파도 베타', n: 29, g: { pig: 'clear', tail: 'veil' }, v: V, fin: .7, tint: .2, seed: 305 },
    mist: { name: '안개 베타', n: 30, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 316 },
    aurora: { name: '오로라 베타', n: 31, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 327 },
    comet: { name: '별똥별 베타', n: 32, g: { pig: 'clear', tail: 'veil' }, v: V, fin: .7, tint: .2, seed: 338 },
    dragon: { name: '용 베타', n: 33, g: { pig: 'clear', tail: 'crown' }, v: V, fin: .7, tint: .2, seed: 349 },
    angel: { name: '천사 베타', n: 34, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 360 },
    devil: { name: '악마 베타', n: 35, g: { pig: 'clear', tail: 'crown' }, v: V, fin: .7, tint: .2, seed: 371 },
    shell: { name: '조가비 베타', n: 36, g: { pig: 'clear', tail: 'half' }, v: V, fin: .7, tint: .2, seed: 382 },   // 물길 끝 섬에만 산다(isle.js)
    ice: { name: '얼음 베타', n: 1, g: { pig: 'clear', bl: 'b', si: 's', tail: 'crown', finc: 'white' }, v: [.4, .2, .5, .5, .5, .5, .5, .5, .5], fin: .7, tint: .2, seed: 21 },
    glow: { name: '반딧불 베타', n: 2, g: { pig: 'melano', bl: 'B', si: 's', tail: 'half', finc: 'match' }, v: [.4, .3, .5, .5, .5, .5, .5, .5, .5], fin: .75, tint: .2, seed: 33 },
    drop: { name: '물방울 베타', n: 3, g: { pig: 'clear', bl: 'b', si: 's', tail: 'veil', finc: 'match' }, v: [.5, .3, .5, .5, .5, .5, .5, .5, .5], fin: .75, tint: .2, seed: 47 },
    moon: { name: '밤하늘 베타', n: 4, g: { pig: 'melano', bl: 'B', si: 's', tail: 'round', finc: 'match' }, v: [.5, .3, .5, .5, .5, .5, .5, .5, .5], fin: .8, tint: .2, seed: 58 } };
  const mythName = f => f && MYTH[f.myth] ? MYTH[f.myth].name : '';
  function makeMyth(id, rnd = Math.random) {
    const m = MYTH[id], g = {}; for (const k of KEYS) { const x = m.g[k] || (k === 'size' ? 'n' : plain(k)); g[k] = [x, x]; }
    return { id: uid(rnd), myth: id, g, sex: 'm', seed: m.seed, fin: m.fin, tint: m.tint, ear: .5, bulk: .5, pt: { seed: 1000 + m.n, v: [...m.v], col: [-1, 1, 1] } };
  }

  // 저장을 읽을 때 모습을 되돌려 놓는다. 유전자 자리나 우열이 바뀌어도 환상의 베타는 그대로다
  function fixMyth(f) { if (!MYTH[f.myth]) { delete f.myth; return f; } const { id, ...form } = makeMyth(f.myth); return Object.assign(f, form); }
  const tierName = f => f.myth ? '환상' : TIERS[tier(f)];

  return { lookBy, coverBy, tipBy, MYTH, mythName, makeMyth, fixMyth, tierName, plumed, wideOpen, rayOf, crownName, frail, bulkOf, dwarf, giant, giantSize, bulkSize, earOf, SPEAR, CM, FORMS, formOf, farOf, mouthy, apart, bigEar, earName, earSize, KIN, mixKin, species, nebula, fits, kinName, kinText, wildKin, blueRim, settled, shift, oneColor, ONE, RATE6, RATE7, metalOf, DOM, DUO, duoOf, duo, twin, shows, KEEP, SHY, shy, births, order, over, main, lead, semi, clue, chances, LOCI, KEYS, COD, GONE, RATE3, RATE4, RATE5, plain, fill, aged, seen, TIERS, SEEDS, pattern, random, breed, traits, hidden, name, nameOf, score, tier, near, ownBreed };
})();
