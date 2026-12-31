// 도감, 공부, 사진, 카드, 가계도, 설정
const Book = (() => {
  const S = () => Core.S;
  function got(r) {                                               // 새 도장과 카드를 알린다
    if (!r || !r.stamps) return; if (r.stamps.length) { S().newStamp = 1; Sound.good(); toast(`새 형질 ${r.stamps.length}개 · ${r.coin - r.cards.length * 100}코인`); } Cards.deal(r.cards); Home.ui();
  }
  // 유전자 이름이 아니라 부르는 이름이거나, 다른 이름이 있는 형질. 근거: compare/블루림이름/결정.md
  const CALLED = { 'film:film': '막이 비치는 지느러미예요. 색이 있어도 뒤가 비치고, 비치는 정도는 베타마다 달라요.', 'finc:cello': '색이 없어 유리처럼 맑은 지느러미예요. 실제로는 이런 지느러미를 셀로판이라고 불러요.', 'finc:orange': '귤빛 지느러미예요. 푸른 몸과 만나면 아주 뚜렷해 보여요.', 'finp:low': '꼬리와 등은 푸르거나 까만데 배 쪽 지느러미만 붉거나 노래요. 까만 갤럭시와 머스터드 베타에게서 자주 보여요.', 'finp:bars': '밝은 지느러미를 짧고 어두운 줄이 가로질러요. 야생 스마라그디나의 피가 섞인 베타에게 많고, 파는 곳에서는 에일리언이라고 불러요.', 'finp:stail': '꼬리 뿌리에서 흰 줄기가 별처럼 뻗어요. 파는 곳에서는 스타테일이라고도 불러요. 게임에서는 줄기의 길이가 부모를 닮아요.', 'finc:violet': '붉은 물 위에 푸른 광택이 겹쳐 보랏빛으로 보여요. 실제로도 드문 빛깔이에요.', 'finc:choco': '갈색 지느러미예요. 실제 베타는 몸까지 갈색인 아이에게서만 찾았어요. 다른 몸빛과의 짝은 게임이 더한 모습이에요.', 'wild:sp': '논에 사는 종이에요. 갈색 몸, 아가미 뒤쪽의 붉은 줄, 붉은 지느러미. 어항의 베타 대부분이 이 종에서 왔어요.', 'wild:im': '남쪽의 작은 종이에요. 아가미의 푸른 줄 둘, 꼬리 끝의 붉은 초승달.', 'wild:si': '동쪽의 작은 종이에요. 까만 몸, 아가미의 붉은 줄 둘, 꼬리 끝의 붉은 초승달.', 'wild:mh': '바닷물이 섞이는 야자 숲의 종이에요. 붉은 데가 없고 비늘마다 청록 점이 커요.', 'wild:sm': '동북쪽의 종이에요. 아가미를 푸른 비늘판이 덮고, 꼬리살 옆에 검은 점이 있어요.', 'wild:br': '보르네오의 홍차빛 습지에 사는 꼬리까지 3.5cm쯤의 작은 종이에요. 붉은 몸에 초록 비늘이 한 무더기 있어요. 어항의 베타와 멀어서 같은 종끼리만 새끼를 낳아요.', 'wild:ma': '브루나이와 사라왁의 폭포 위 웅덩이에 사는 꼬리까지 10cm쯤의 큰 종이에요. 수컷은 뺨이 주홍빛이고 등지느러미에 눈알 점이 있어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:ch': '보르네오 동쪽의 숲속 개울에 사는 꼬리까지 5.5cm쯤의 작은 종이에요. 수컷은 주홍빛이고 꼬리와 뒷지느러미에 검은 띠와 흰 테가 있어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:di': '보르네오 서쪽의 얕은 숲 웅덩이와 개울에 사는 꼬리까지 8cm쯤의 날씬한 종이에요. 붉은 갈색 몸에 뒷지느러미가 푸르고, 꼬리 끝이 뾰족해요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:ru': '보르네오 서쪽의 홍차빛 습지에 사는 꼬리까지 4.5cm쯤의 작은 종이에요. 온몸이 붉고 배지느러미 끝만 하얘요. 같은 종끼리만 새끼를 낳아요.', 'wild:an': '보르네오 북쪽의 산골 개울에 사는 꼬리까지 11cm쯤의 큰 종이에요. 수컷은 온몸이 청록 비늘로 빛나요. 아빠가 입에 알을 물고 지켜요. 아직 정식 이름을 받지 못했어요. 같은 종끼리만 새끼를 낳아요.', 'wild:he': '보르네오의 사방가우 습지에서만 알려진 꼬리까지 5.5cm쯤의 종이에요. 옆구리의 비늘이 청록으로 빛나고 뺨에 붉은 줄이 둘 있어요. 같은 종끼리만 새끼를 낳아요.', 'wild:pe': '말레이반도 끝의 습지에 사는 꼬리까지 4cm쯤의 작은 종이에요. 까만 몸에 지느러미가 푸르게 빛나요. 같은 종끼리만 새끼를 낳아요.', 'wild:rb': '수마트라 서북쪽의 검은 물 습지에 사는 꼬리까지 7cm쯤의 작은 종이에요. 붉은 몸에 어두운 가로줄이 있고 뺨에 검은 막대가 있어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:md': '보르네오 서쪽의 얕은 숲 웅덩이에 사는 꼬리까지 7cm쯤의 종이에요. 수컷은 까만 몸에 푸른 지느러미, 뺨에 붉은 줄이 둘 있어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:fo': '보르네오 남쪽의 그늘진 숲 웅덩이에 사는 꼬리까지 6.5cm쯤의 종이에요. 갈색 몸의 아래쪽이 초록으로 빛나고 뺨의 줄은 주홍빛이에요. 만도르와 많이 닮았어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:st': '보르네오 남쪽의 검은 물에 사는 종이에요. 푸르스름한 짙은 몸에 뺨의 줄이 금빛이에요. 포이르스키와 같은 종으로 보는 학자도 있어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:ap': '수마트라 리아우의 습지에서 찾은 꼬리까지 4cm쯤의 종이에요. 온몸이 붉고 꼬리와 등지느러미에 흰 테가 있어요. 2025년에 베타 물리아디라는 정식 이름을 받았어요. 같은 종끼리만 새끼를 낳아요.', 'wild:al': '보르네오 동쪽 세부쿠강의 얕은 숲 개울에 사는 꼬리까지 4.5cm쯤의 종이에요. 칸노이데스와 닮았지만 지느러미의 흰 띠와 검은 띠가 더 넓어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:co': '수마트라와 말레이반도의 습지에 사는 꼬리까지 5.5cm쯤의 종이에요. 포도줏빛 몸 옆에 푸른 비늘이 모여 있어요. 같은 종끼리만 새끼를 낳아요.', 'wild:ub': '보르네오 남쪽의 습지에 사는 꼬리까지 5cm쯤의 종이에요. 붉은 몸에 초록 비늘 무리가 있는 아이가 많고, 지느러미 막에도 초록빛이 있어요. 같은 종끼리만 새끼를 낳아요.', 'wild:be': '말레이반도와 수마트라의 습지에 사는 꼬리까지 12cm쯤의 큰 종이에요. 몸이 풀빛으로 빛나고 꼬리 끝이 뾰족해요. 크지만 거품집을 지어요. 같은 종끼리만 새끼를 낳아요.', 'wild:pa': '보르네오 동쪽 발릭파판 가까이에 사는 꼬리까지 10.5cm쯤의 큰 종이에요. 몸 아래쪽에 가로줄이 열 개 넘게 있어요. 줄이 까만 곳도, 붉은 곳도 있어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:mm': '마하캄강 쪽에서 온 작은 아이들을 부르는 이름이에요. 분홍빛 몸에 뺨이 하늘빛으로 빛나요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:ja': '수마트라 잠비의 작은 습지에서 찾은 꼬리까지 3.5cm쯤의 아주 작은 종이에요. 몸 뒤쪽은 까맣고 푸르게, 지느러미는 붉게 빛나요. 2025년에 베타 이아스피스라는 정식 이름을 받았어요. 같은 종끼리만 새끼를 낳아요.', 'wild:bu': '방카섬의 습지에만 사는 꼬리까지 5cm쯤의 종이에요. 포도줏빛 몸에 등과 뒷지느러미 안쪽만 초록으로 빛나요. 같은 종끼리만 새끼를 낳아요.', 'wild:mi': '보르네오 서쪽의 검은 물에 사는 종이에요. 비늘이 금빛으로 빛나고, 입에서 눈을 지나 아가미까지 검은 줄이 있어요. 같은 종끼리만 새끼를 낳아요.', 'wild:un': '보르네오 동쪽 카얀강과 마하캄강 위쪽의 맑은 개울에 사는 큰 종이에요. 갈색 몸에 뺨과 아가미 비늘이 푸르고 희게 빛나요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:wa': '말레이반도 동쪽의 그늘진 검은 물에 사는 아주 큰 종이에요. 황갈색 몸이고, 턱 밑에 물방울 같은 검은 무늬가 둘 있어요. 아빠가 입에 알을 물고 지켜요. 같은 종끼리만 새끼를 낳아요.', 'wild:li': '말레이반도 셀랑고르의 습지에만 사는 작은 종이에요. 검붉은 몸, 뺨의 금빛 줄 둘, 옆구리의 작은 초록 점. 사는 숲이 많이 사라져서 멸종 위기예요. 같은 종끼리만 새끼를 낳아요.', 'wild:so': '수마트라와 보르네오 서쪽의 검은 물에 사는 큰 종이에요. 벨리카와 아주 닮았지만 눈 뒤의 등이 오목하고 배지느러미가 더 길어요. 거품집을 지어요. 같은 종끼리만 새끼를 낳아요.', 'pat:koi': '마블 가운데 비단잉어를 닮은 모습을 골라 키우며 부르는 이름이에요. 마블처럼 자라면서 무늬가 조금씩 바뀌어요.', 'pat:star': '코이나 마블에 반짝이는 비늘이 흩어진 모습을 부르는 이름이에요.', 'pat:samurai': '까만 몸에 은빛 비늘이 두껍게 덮인 모습을 파는 사람들이 부르는 이름이에요.', 'pat:dragon': '두꺼운 은빛 비늘을 여러 세대 골라 키운 계통의 이름이에요. 은백색 비늘이 갑옷처럼 몸을 덮어요. 메탈릭은 몸 색이 그대로 보이면서 반짝여요.', 'iris:gold': '눈동자 둘레가 진한 노란빛이에요. 은빛 반지눈보다 드물어요.', 'iris:blue': '눈동자 둘레가 옅은 파란빛이에요. 노란 반지눈보다 드물어요.', 'iris:speck': '까만 눈에 은빛 얼룩이 있어요. 얼룩의 모양은 아이마다 달라요.', 'iris:speckY': '까만 눈에 노란 얼룩이 있어요. 은빛 얼룩눈보다 드물어요.', 'iris:speckB': '까만 눈에 파란 얼룩이 있어요. 노란 얼룩눈보다 드물어요.', 'iris:speckG': '까만 눈에 풀빛 얼룩이 있어요. 얼룩눈 가운데 가장 드물어요. 야생 베타의 눈에도 이런 빛이 있어요.', 'iris:odd': '양쪽 눈의 색이 달라요. 한쪽은 파랗고, 다른 쪽은 아이마다 달라요. 유전자 두 개가 모여야 보여요. 실제로 봤다는 사람은 있지만 기록이 아주 적어요.', 'iris:albino': '검은 색소를 만들지 못해서 몸이 옅고 눈이 붉어요. 유전자 두 개가 모여야 보여요. 달빛 호수의 베타가 가끔 숨기고 있어요.', 'color:멜라노': '빛나지 않는 새까만 검정이에요. 블랙보다 훨씬 짙어요. 유전자 두 개가 모여야 보여요. 멜라노 암컷의 알은 거의 깨지 않아서, 멜라노를 숨긴 암컷이 귀해요.', 'size:G': '유전자가 하나만 있어도 커요. 자이언트끼리도 크기가 조금씩 달라요.', 'size:dwarf': '온몸이 작고 비율은 보통과 같아요. 유전자 하나가 아니라, 작은 아이끼리 여러 세대 이은 몸집에 붙인 이름이에요.', 'tail:delta1': '하프문보다 조금 덜 펴지는 꼬리는 슈퍼델타라고도 불러요. 꼬리가 펴지는 각도로 나눈 이름이에요.', 'ear:big': '가슴지느러미가 몸길이의 절반보다 조금 짧아요. 절반이 넘으면 덤보라고 불러요. 유전자는 같아요.', 'ear:d': '가슴지느러미가 몸길이의 절반이 넘어요. 엘리펀트 이어라고도 불러요. 길이는 부모를 닮아요.', 'tail:crown1': '살 끝의 모양에 따라 이름이 달라요. 살이 하나씩 뻗으면 싱글 레이, 끝이 둘로 갈라지면 더블 레이, 두 살이 휘어 엇갈리면 크로스 레이예요. 크로스 레이는 킹 크라운이라고도 불러요.', 'tail:half1': '180도보다 더 활짝 펴지는 아이는 오버하프문이라고 불러요.', 'tail:rose1': '살이 더 잘게 갈라져 깃털처럼 보이는 아이는 페더테일이라고 불러요.', 'tail:comb1': '크라운테일과 베일테일이나 델타테일의 새끼예요. 반달보다 좁게 펴지고, 끝이 빗살처럼 얕게 갈라져요.', 'tail:sun1': '크라운테일과 하프문의 새끼예요. 하프문처럼 반달로 활짝 펴지고, 끝만 뾰족하게 갈라져요.', 'face:mask': '몸의 빛깔이 머리까지 덮은 얼굴이에요. 보통은 머리가 몸보다 어두워요.', 'face:pie': '머리에 색소가 없는 얼굴이에요. 몽키 페이스라고도 불러요.' };
  const called = key => CALLED[key] || (/^color:초콜릿/.test(key) ? '검은 색소와 노란 색소가 겹친 빛깔을 부르는 이름이에요.' : '');
  // 몸의 모양 때문에 더 살펴 주면 좋은 것. 근거와 확실하지 않은 정도: compare/기형빼기/결정.md
  const CARE = [[/^tail:.*2$/, '몸이 짧아서 부레가 탈 나기 쉽다고 해요. 잘 뜨고 잘 가라앉는지 살펴 주세요.'], [/^tail:half1$/, '큰 지느러미가 무거워서 스스로 물어뜯기도 한대요. 꼬리 끝을 살펴 주세요.'], [/^ear:(big|d)$/, '눈이 약한 아이가 많다는 이야기가 있어요. 눈을 잘 살펴 주세요.'], [/^pat:dragon$/, '비늘이 자라 눈을 덮는 일이 있대요. 눈이 맑은지 살펴 주세요.'], [/^size:G$/, '몸이 커서 더 넓은 어항이 좋다고 해요.']];
  const care = key => (CARE.find(c => c[0].test(key)) || [])[1];
  const needText = n => Object.entries(n).map(([k, v]) => k === 'pig' && Array.isArray(v) && v.length === 5 ? '화이트와 옐로가 아닌 바탕' : [].concat(v).map(x => k === 'bl' ? ['스틸', '로얄블루', '터콰이즈'][x] : k === 'si' ? ['광택 없음', '광택 절반', '넓은 광택'][x] : k === 'size' && x === 'n' ? '보통 크기' : k === 'tone' && x === 'n' ? '보통 발색' : k === 'body' && x === 'solid' ? '비치지 않는 몸' : k === 'film' ? x === 'n' ? '비치지 않는 지느러미' : '셀로판 지느러미' : k === 'finp' && x === 'solid' ? '무늬 없는 지느러미' : k === 'met' ? x === 'n' ? '금속광이 아님' : '금속 유전자 두 개' : Genes.nameOf(k, x) + (k === 'finc' ? ' 지느러미' : k === 'pat' ? ' 무늬' : '')).join(' 또는 ')).join(' + ');
  // 도감의 차례. 큰 묶음 안에 비슷한 갈래를 모은다. 새 형질 자리(유전자)를 더하면 여기에 이름을 넣는다. 안 넣으면 맨 끝 '그 밖'에 보인다
  const SHELF = [['색', ['color', 'tone']], ['무늬와 비늘', ['pat', 'scale', 'body']], ['지느러미', ['tail', 'finc', 'film', 'finp', 'ear']], ['몸', ['size']], ['얼굴과 눈', ['face', 'snout', 'brow', 'eyes', 'iris']], ['야생 베타', ['wild']]];
  const SHORT = ['plakat', 'hmpk'];                               // 짧은 꼬리. 새로 더하면 여기에도 적는다
  const GROW = { ear: ['n', 'big', 'd'], size: ['dwarf', 'n', 'G'] };   // 크기를 견주는 갈래는 흔한 순서가 아니라 작은 것부터 큰 것으로
  const kindOf = x => x.key.slice(0, x.key.indexOf(':')), valOf = x => x.key.slice(x.key.indexOf(':') + 1), odds = {};
  // 겉에 보일 확률. 유전자 빈도와 우열로 세므로 값이 바뀌거나 새 형질이 생기면 차례도 저절로 맞는다
  function oddsOf(k) {
    if (odds[k] || !Genes.LOCI[k]) return odds[k] || {}; const A = Genes.LOCI[k].a, o = odds[k] = {};
    for (const x of A) for (const y of A) { const v = Genes.COD[k] ? (x === A[0]) + (y === A[0]) : Genes.over(k, x[0], y[0]); o[v] = (o[v] || 0) + x[2] * y[2]; if (Genes.twin(k, x[0], y[0])) { const w = v === x[0] ? y[0] : x[0]; o[w] = (o[w] || 0) + x[2] * y[2]; } } return o;
  }
  const common = (k, val) => { const o = oddsOf(k), plain = Genes.LOCI[k] ? Genes.COD[k] ? '0' : Genes.plain(k) : '', p = x => { const v = val(x); return v === plain ? 9 : o[v] || 0; }; return (a, b) => p(b) - p(a); };
  // 한 갈래의 도장을 [작은 제목, 도장들]로 나눈다. 작은 제목이 없으면 한 줄로 이어진다
  function rowsOf(k, M) {
    if (k === 'color') {                                          // 바탕색마다 모으고, 그 안은 광택 없음, 스틸, 로얄블루, 터콰이즈, 금속광
      const P = Genes.LOCI.pig.a, o = oddsOf('pig'), sheen = ['', ...Genes.COD.bl, '코퍼', '플래티넘', '골드'], rest = x => valOf(x).split(' ').at(-1), at = x => { const i = sheen.indexOf(rest(x)); return i < 0 ? 0 : i; }, by = (a, b) => at(a) - at(b);
      const rows = [...P].sort((a, b) => o[b[0]] - o[a[0]]).map(p => [p[1], M.filter(x => valOf(x).split(' ')[0] === p[1]).sort(by)]), used = new Set(rows.flatMap(r => r[1])); return [...rows, ['온몸 광택', M.filter(x => !used.has(x)).sort(by)]].filter(r => r[1].length);
    }
    if (k === 'tail') {
      const type = x => valOf(x).slice(0, -1), two = x => valOf(x).endsWith('2'), L = [...M].sort(common(k, type)), short = x => SHORT.includes(type(x)), one = L.filter(x => !two(x)), dbl = L.filter(two);
      return [['긴 꼬리', one.filter(x => !short(x))], ['짧은 꼬리', one.filter(short)], ['더블테일', [...dbl.filter(x => !short(x)), ...dbl.filter(short)]]].filter(r => r[1].length);
    }
    const g = GROW[k]; if (g) return [['', [...M].sort((x, y) => g.indexOf(valOf(x)) - g.indexOf(valOf(y)))]];
    return [['', [...M].sort(common(k, valOf))]];
  }
  function shelves(L) {                                           // [큰 묶음 이름, [[갈래 이름, 갈래, 도장 줄들]]]
    const G = new Map(); for (const x of L) { const k = kindOf(x); if (!G.has(k)) G.set(k, []); G.get(k).push(x); }
    const known = SHELF.flatMap(x => x[1]), more = [...G.keys()].filter(k => !known.includes(k));
    return [...SHELF, ['그 밖', more]].map(([n, ks]) => [n, ks.filter(k => G.has(k)).map(k => [G.get(k)[0].group, k, rowsOf(k, G.get(k))])]).filter(x => x[1].length);
  }
  const everyStamp = () => Core.ALL_STAMPS.concat(Genes.KIN.map(([k, n]) => ({ group: '야생 모습', key: 'wild:' + k, name: n, hint: Land.home(k) || '아직 모르는 물가' })));
  const leadOf = (rows, on) => { const M = rows.flatMap(r => r[1]), have = M.filter(on); return [have.find(x => /^finc:(blue|red|yellow)/.test(x.key)) || have.at(-1) || M[0], have, M]; };   // 묶음의 얼굴이 되는 도장
  // 집에 있는 동안 미리 그려 둘 그림: 도감 첫 화면, 어항 방과 고르는 창의 베타, 묶음마다 앞줄, 카드책마다 앞줄
  let primed = ''; function ahead(later) {
    const s = S(), key = [s.day, View.style, ...['stamps', 'cards'].map(k => Object.keys(s[k] || {}).length), Object.keys((s.myth || {}).met || {}).length, ...s.fish.map(f => f.id)].join(); if (key === primed) return; primed = key;
    const on = x => s.stamps[x.key], G = shelves(everyStamp()).flatMap(x => x[1]).map(x => x[2]), n = BookArt.ROOMY ? 15 : 6, own = s.fish.filter(f => !f.family);
    BookArt.ahead(later, [...G.map(rows => () => { const [x, have] = leadOf(rows, on); return BookArt.stamp(x.key, !have.length, ''); }), ...Tanks.first(15), ...own.slice(0, 8).map(f => () => void View.snap(f, 160, 118)), ...Play.first(), ...G.flatMap(rows => rows.flatMap(r => r[1]).slice(0, n)).map(x => () => BookArt.stamp(x.key, !on(x), '')), ...Cards.first(n)]);
  }
  // 사진첩의 갈래: [이름, 보일 때, 담긴 것(다시 그리기, 창 닫기)]. 옛 사진, 모임, 연못은 저마다의 파일이 그린다
  const SHOTS = { mine: ['내 베타', () => 1, draw => S().photos.length ? [el('p', { class: 'muted' }, `사진 ${S().photos.length}장`), album(S().photos, draw)] : [el('div', { class: 'note' }, '어항에서 카메라를 누르면 사진이 여기 모여요.')]], old: ['옛 사진', () => S().album, (draw, shut) => Album.pages(shut)], meet: ['모임', () => S().gather && (Object.keys(S().gather.got || {}).length || Crowd.count()), () => Gather.pages()], party: ['집들이', () => Party.count(), () => Party.pages()], dream: ['환상의 정원', () => MythGarden.on(), () => MythGarden.pages()], home: ['고향', () => Native.count(), () => Native.pages()], expo: ['전시회', () => Expo.count(), () => Expo.pages()], pond: ['옛 연못', () => typeof Marsh !== 'undefined' && Marsh.pages && S().marsh, () => Marsh.pages()] };
  // 내가 거는 액자는 베타(S.hall)와 사진(사진 기록의 hung: 건 차례)을 더해 HANG개까지. 사진 기록이 지워지거나 다른 기기로 옮기며 빠지면 액자도 같이 내려간다
  const HANG = 12, hung = () => S().hall.length + S().photos.filter(x => x.hung).length, full = () => hung() >= HANG && (toast(`액자 ${HANG}개를 다 걸었어요. 하나를 내리고 걸어 주세요`), true);
  function hangPhoto(x) { if (x.hung) delete x.hung; else { if (full()) return false; x.hung = Math.max(0, ...S().photos.map(y => y.hung || 0)) + 1; Sound.good(); toast('액자에 걸었어요'); } Core.save(); return true; }
  // part: 사진첩에서 먼저 볼 갈래, 카드 탭이면 먼저 펼칠 책, after: 닫은 뒤에 할 일
  function open(tab = Diary.fresh() ? 'card' : 'stamp', part = '', after) {
    const s = S(); s.newStamp = 0; let wall = tab !== 'photo'; let book = tab === 'card' ? part || (Diary.fresh() ? 'granny' : '') : { nov: 'mine', name: 'mine', mine: 'mine', myth: 'myth' }[tab] || ''; tab = { photo: 'hall', nov: 'card', name: 'card', mine: 'card', myth: 'card' }[tab] || tab; if (tab === 'life' && !Core.LIFE) tab = 'stamp';   // wall: 액자 탭에서 벽을 보는가(아니면 사진첩). book: 카드 탭에서 펼친 책(없으면 책장). 예전 탭 이름으로 열어도 제자리로 간다
    const T = [['stamp', '형질', '형질', 'dna'], ['card', '카드', '카드', 'card'], ['hall', '액자와 사진첩', '액자', 'frame'], ...(Core.LIFE ? [['life', '물속 생물', '생물', 'fry']] : [])], tabs = el('div', { class: 'tabs pics', style: `--n:${T.length}` }, T.map(([k, n, nm, ic]) => el('button', { type: 'button', 'aria-label': n, 'aria-pressed': String(k === tab), onclick: e => { tab = k; book = ''; [...tabs.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.page(); draw(); p.box.scrollTop = 0; } }, pict(ic), nm)));
    const p = sheet('도감', [], { full: true, tabs, onclose: () => after ? after() : Home.ui() });
    const thaw = g => Core.dress({ ...g }, { x: g.x || { wild: [0, 0], nov: [0, 0] }, cared: s.day, name: g.name });
    const stampBox = ({ key, name, hint = name }, group, L) => { const on = s.stamps[key]; return el('button', { type: 'button', class: 'stamp has' + (on ? ' on' : ''), onclick: () => { Sound.tap(); stampOpen(L.findIndex(x => x.key === key), group, L); } }, BookArt.stamp(key, !on, name), TraitPic.ofStamp(key), on ? name : hint); };
    function stampOpen(at, group, L) {                              // 도장을 누르면 크게 본다. 옆으로 넘기면 같은 창에 옆 칸이 온다
      const title = x => s.stamps[x.key] ? x.name : x.hint || x.name, page = x => { const key = x.key, name = title(x), on = s.stamps[key], mine = on ? [...s.fish, ...Core.pondAll()].filter(f => /^wild:/.test(key) ? Genes.species(f) === key.slice(5) : Core.stampsOf(f).includes(key)) : [];
      return [on && /^wild:/.test(key) ? BookArt.couple(key, name) : el('div', { class: 'tmarked' }, BookArt.stamp(key, !on, name, 320, 240), TraitPic.ofStamp(key)), el('p', { class: 'muted' }, group + (on ? ` · ${on}일째에 처음 찾았어요` : ' · 아직 못 만났어요')), on && called(key) ? el('p', { class: 'muted' }, called(key)) : null, on && care(key) ? el('p', { class: 'note carenote' }, el('b', {}, '돌볼 때'), ' : ' + care(key)) : null, (D => on && D.length ? el('p', {}, '한 마리에 함께 보이기도 해요: ' + D.map(x => Genes.nameOf('finp', x)).join(', ')) : null)(Genes.DUO.filter(d => d.includes(key.slice(5)) && key.startsWith('finp:')).map(d => d[0] === key.slice(5) ? d[1] : d[0])), mine.length ? el('p', {}, '함께 사는 베타: ' + mine.slice(0, 3).map(nameOfFish).join(', ') + (mine.length > 3 ? ` 외 ${mine.length - 3}마리` : '')) : null, on && group === '꼬리' && Alike.of(key.slice(5, -1)) ? btn('비슷한 꼬리와 견주기', () => Alike.open(key.slice(5, -1)), 'sub wide') : null]; };
      const q = sheet(title(L[at]), page(L[at]), { onclose: () => { back(); BookArt.watch(p.box); } }), back = leaf(q, L, at, x => { q.el.querySelector('h2').textContent = title(x); q.el.setAttribute('aria-label', title(x)); q.fill(page(x)); BookArt.watch(q.box); }); BookArt.watch(q.box);
    }
    // 야생 종을 진짜 비율로 나란히. 작은 종부터
    function sizes() {
      const q = sheet('크기 견주기', [el('div', { class: 'row' }, el('span', { class: 'rule', role: 'img', 'aria-label': '10cm 자', style: 'width:180px' }), el('b', {}, '10cm')), el('div', { class: 'spans' }, Genes.KIN.map(([k, n]) => [k, n, !s.stamps['wild:' + k]]).sort((a, b) => Genes.CM[a[0]] - Genes.CM[b[0]]).map(([k, n, no]) => el('div', {}, el('p', {}, el('b', {}, n), el('i', {}, `${Math.round(Genes.CM[k] * 2) / 2}cm쯤`)), BookArt.span(k, no, n)))), el('p', { class: 'muted' }, '꼬리까지 잰 다 자란 길이예요. 먹이와 고향에 따라 달라요.')], { full: true, onclose: () => BookArt.watch(p.box) }); BookArt.watch(q.box);
    }
    function groupOpen(g, rows) { const all = rows.flatMap(r => r[1]), q = sheet(g, [rows.some(r => r[1].some(x => x.key === 'wild:sp')) ? btn('크기 견주기', sizes, 'sub wide') : null, ...rows.flatMap(([n, M]) => [n ? el('h3', { class: 'part' }, n) : null, el('div', { class: 'stamps' }, M.map(x => stampBox(x, g, all)))])], { full: true, onclose: () => BookArt.watch(p.box) }); BookArt.watch(q.box); }
    // 벽: 위는 쇼에서 1등 한 아이(금빛 액자, 저절로), 아래는 내가 건 베타와 사진(나무 액자)
    const awards = w => { const G = w.filter(x => x[1] === 'grand'), L = G.length ? G : w; return `${G.length ? '올해의 베타' : `금 리본 ${w.length}개`} · ${Contest.date(Math.max(...L.map(x => x[0])))}`; };
    const crown = (w, n) => w.some(x => x[1] === 'grand') ? el('span', { class: 'crownat' }, Easy.decor('crown', n)) : Show.ribbon(0, n);
    function champOpen(f, w) {
      sheet(nameOfFish(f), [el('div', { class: 'framed gold big' }, el('div', { class: 'tank' }, View.picture(f, 280, 206, { flare: 1 }))), [...w].reverse().map(([day, div]) => el('div', { class: 'row' }, crown([[day, div]], 34), el('span', { class: 'grow' }, div === 'grand' ? '올해의 베타' : `${Contest.div(div) ? Contest.div(div).name : '베타 쇼'} 1등`), el('span', { class: 'muted' }, Contest.date(day))))], { foot: [btn('베타 정보 보기', () => Home.detail(f), 'sub wide')] });
    }
    function wallOf(count) {
      const now = g => { const f = Core.byId(g.id); return f && f.temper ? f : thaw(g); }, last = o => Math.max(...o.w.map(x => x[0])), W = Object.values(Contest.champs()).sort((a, b) => last(b) - last(a)), P = s.photos.filter(x => x.hung).sort((a, b) => a.hung - b.hung);
      const hang = (f, cls, say, mark, fn) => el('button', { type: 'button', class: 'fishcard hang', onclick: () => { Sound.tap(); fn(); } }, el('div', { class: 'framed ' + cls }, el('div', { class: 'tank' }, View.picture(f, 160, 118, { flare: .8 })), mark), el('b', {}, nameOfFish(f)), say === nameOfFish(f) ? null : el('span', { class: 'muted' }, say));
      const shots = P.map(x => { const i = el('img', { alt: '' }), b = el('button', { type: 'button', class: 'hang shot3', 'aria-label': `${x.name}, 액자에 건 사진 보기`, onclick: () => { Sound.tap(); photo(x, draw); } }, el('div', { class: 'framed wood' }, i), el('span', {}, x.name)); Shots.mini(x).then(src => { if (src) i.src = src; else b.remove(); }); return b; });
      return [el('h3', { class: 'part' }, '베타 쇼에서 빛난 아이'), W.length ? el('div', { class: 'two' }, W.map(o => { const f = now(o.g); return hang(f, 'gold', awards(o.w), crown(o.w, 40), () => champOpen(f, o.w)); })) : el('div', { class: 'note' }, '베타 쇼에서 1등을 하면 금빛 액자가 저절로 걸려요.'),
        el('h3', { class: 'part' }, '내가 건 액자'), count(hung(), HANG), s.hall.length ? Sift.grid(s.hall.map(now), f => hang(f, 'wood', Core.breedName(f), null, () => Home.detail(f)), { cls: 'two', first: '걸어 둔 순' }) : null, shots.length ? el('div', { class: 'shots3' }, shots) : null, hung() ? null : el('div', { class: 'note' }, "베타 정보나 사진첩의 사진에서 '액자에 걸기'를 눌러요.")];
    }
    function draw() { page(); BookArt.watch(p.box); }
    function page() {
      const count = (n, all) => el('div', { class: 'row count', role: 'img', 'aria-label': `${n} / ${all}` }, el('div', { class: 'grow' }, meter(n, all)), el('b', {}, `${n}/${all}`));
      if (tab === 'stamp') {                                      // 묶음마다 그림 한 칸. 누르면 그 묶음의 도장이 모두 보인다
        const L = everyStamp(), on = x => s.stamps[x.key];
        p.fill(count(Core.stampCount(), Core.ALL_STAMPS.length), shelves(L).flatMap(([n, G]) => [el('h3', { class: 'part' }, n), el('div', { class: 'tiles c3 book' }, G.map(([g, , rows]) => { const [x, have, M] = leadOf(rows, on); return Easy.tile(BookArt.stamp(x.key, !have.length, g), g, () => groupOpen(g, rows), { full: `${g} 형질. ${have.length} / ${M.length}`, badge: have.length === M.length ? '✓' : `${have.length}/${M.length}` }); }))]));
      }
      if (tab === 'card') {                                       // 카드책. 한 권뿐이면 바로 펼친다
        const L = Cards.list(), one = L.length < 2 ? L[0] : L.includes(book) ? book : ''; p.fill(one ? Cards.pages(one, { count, again: () => { draw(); Home.ui(); }, back: L.length > 1 ? () => { book = ''; draw(); p.box.scrollTop = 0; } : null }) : Cards.shelf(k => { book = k; draw(); p.box.scrollTop = 0; }));
      }
      if (tab === 'hall') {
        const pick = el('div', { class: 'walltabs', role: 'group', 'aria-label': '액자와 사진첩' }, [['벽', true], ['사진첩', false]].map(([n, v]) => el('button', { type: 'button', 'aria-pressed': String(wall === v), onclick: () => { Sound.page(); wall = v; draw(); p.box.scrollTop = 0; } }, n)));
        if (wall) return p.fill(pick, wallOf(count));
        const K = Object.keys(SHOTS).filter(k => SHOTS[k][1]()); if (!K.includes(part)) part = 'mine';
        p.fill(pick, K.length > 1 ? el('div', { class: 'siftrow opts', role: 'group', 'aria-label': '사진 갈래' }, K.map(k => el('button', { type: 'button', 'aria-pressed': String(k === part), onclick: () => { Sound.page(); part = k; draw(); p.box.scrollTop = 0; } }, SHOTS[k][0]))) : null, SHOTS[part][2](draw, () => p.close()));
      }
      if (tab === 'life') p.fill(count(Object.keys(s.critters).length, FIELD.critters.length), el('div', { class: 'tiles c3 book' }, FIELD.critters.map(c => s.critters[c.id] ? Easy.tile(BookArt.critter(c, false), c.name, () => { const q = sheet(c.name, [BookArt.critter(c, false, 320, 220), el('p', {}, c.text)], { onclose: () => BookArt.watch(p.box) }); BookArt.watch(q.box); }) : el('div', { class: 'tile' }, el('span', { class: 'face' }, BookArt.critter(c, true))))));
    }
    draw();
  }
  // 사진첩. 작은 그림만, 화면에 가까워진 것부터 읽는다. 많아도 느려지지 않게 60장씩 붙인다
  function album(L, draw) {
    const box = el('div', { class: 'pshots' }), more = el('div', { class: 'shotmore' }); let n = 0;
    const eye = new IntersectionObserver(E => { for (const e of E) { if (!e.isIntersecting) continue; if (e.target === more) { add(); continue; } eye.unobserve(e.target); const b = e.target; Shots.mini(b.shot).then(src => { if (src) b.querySelector('img').src = src; else b.classList.add('lost'); }); } }, { rootMargin: '400px' });
    function add() { for (const x of L.slice(n, n + 60)) { const b = el('button', { type: 'button', class: 'pshot', 'aria-label': `${x.name}, ${x.day}일째 사진 보기`, onclick: () => { Sound.tap(); photo(x, draw); } }, el('img', { alt: '' }), el('span', {}, x.name)); b.shot = x; box.append(b); eye.observe(b); } n += 60; if (n < L.length) { eye.unobserve(more); eye.observe(more); } else { eye.disconnect(); more.remove(); for (const b of box.children) if (!b.querySelector('img').src) eye.observe(b); } }
    add(); return n < L.length ? el('div', {}, box, more) : box;
  }
  function photo(x, redraw) {
    let moved = 0; const p = sheet(x.name, [], { onclose: () => { if (moved && redraw) redraw(); }, foot: [btn('지우기', drop, 'sub'), Exit.canShare() ? btn('보내기', () => out(1), 'sub') : null, btn('폰에 저장', () => out())].filter(Boolean) }), step = d => { const L = S().photos, i = L.indexOf(x), y = i < 0 ? null : L[i + d]; if (y) { x = y; show(); } return !!y; };
    async function out(send) { const me = x, src = await Shots.full(me); if (src) saveImage(src, me.name, send); else toast('이 기기에서 찾을 수 없는 사진이에요'); }
    async function drop() { const me = x; if (!await ask('사진을 지울까요?', (me.hung ? '액자에서도 내려가요. ' : '') + '지운 사진은 되돌릴 수 없어요.', '지우기')) return; S().photos = S().photos.filter(y => y !== me); Core.save(); moved = 0; p.close(); redraw(); }
    async function show() {
      const me = x, L = S().photos, i = L.indexOf(x), src = await Shots.full(x); if (me !== x) return; const h = p.el.querySelector('h2'); if (h) h.textContent = x.name;
      const side = (d, t) => el('button', { type: 'button', class: 'btn sub', 'aria-label': t, disabled: !L[i + d], onclick: () => { Sound.tap(); step(d); } }, t);
      p.fill(src ? el('img', { src, alt: x.name, class: 'photo' }) : el('div', { class: 'note' }, '이 기기에서 찾을 수 없는 사진이에요.'), i >= 0 && L.length > 1 ? el('div', { class: 'shotnav' }, side(-1, '이전'), el('span', {}, `${i + 1} / ${L.length}`), side(1, '다음')) : null, src && i >= 0 ? btn(me.hung ? '액자에서 내리기' : '액자에 걸기', () => { if (hangPhoto(me)) { moved = 1; show(); } }, 'sub wide') : null);
    }
    show(); swipes(p, step);
  }
  // 화면의 어항을 보이는 그대로 찍는다. 모든 층을 보이는 차례대로 겹친다
  function shoot(f) { if (!Shots.room()) return toast('사진첩이 가득 찼어요. 도감에서 정리해 주세요'); keep(frame(), nameOfFish(f)); }
  function frame() {
    const w = Math.round(Shots.wide ? Math.min(720, Math.max(420, stage.bg.width)) : 420), h = Math.round(w * stage.h / stage.w), c = el('canvas', { width: w, height: h }), g = c.getContext('2d'); stage.show(0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (stage.y0) { const q = w / stage.w; Decorate.room(g, 0, -stage.y0 * q, w, h + stage.y0 * q); }
    for (const l of stage.box.querySelectorAll(':scope > canvas')) {
      if (l.width < 2 || l.style.display === 'none' || l.style.opacity === '0' || l === stage.mateC && !stage.other) continue; const all = l === stage.bg, k = l.width / (all ? stage.W : stage.w), v = l === stage.fishC && stage.over && stage.over.part && stage.over.clip; g.save();
      if (v) { const x = v[0] * w / stage.w; g.beginPath(); v[1] > 0 ? g.rect(x, 0, w, h) : g.rect(0, 0, x, h); g.clip(); } if (l === stage.fishC && l.classList.contains('natglow') && 'filter' in g) g.filter = 'saturate(1.5) brightness(1.06)'; g.drawImage(l, all ? stage.cam[0] * k : 0, all ? stage.cam[1] * k : 0, stage.w * k, stage.h * k, 0, 0, w, h); g.restore();
    }
    return c;
  }
  // 그림 한 장을 사진첩에 넣는다. open이면 바로 크게 보여 준다. 넣었으면 그 사진을 돌려준다
  function keep(c, name, open) {
    if (!Shots.room()) return void toast('사진첩이 가득 찼어요. 도감에서 정리해 주세요');
    let src = c.toDataURL('image/webp', .84); if (!src.startsWith('data:image/webp')) src = c.toDataURL('image/jpeg', .8);
    const x = Shots.add(src, name); if (!x) return; Sound.photo(); Sound.buzz(20);
    document.querySelectorAll('.polaroid,.flash').forEach(e => e.remove()); const fl = el('div', { class: 'flash', 'aria-hidden': 'true' }); if (open) { photo(x, () => {}); $('#toasts').before(fl); setTimeout(() => fl.remove(), 500); return x; } const p = el('button', { type: 'button', class: 'polaroid', 'aria-label': '찍은 사진 보기. 도감에 넣었어요', onclick: () => { p.remove(); photo(x, () => {}); } }, el('img', { src, alt: '' }), pict('book')); $('#toasts').before(fl, p); setTimeout(() => fl.remove(), 500); setTimeout(() => p.remove(), 3200); return x;
  }
  async function saveImage(src, name, send) {
    if (src.startsWith('data:image/webp')) { const i = new Image(); i.src = src; await i.decode(); const c = el('canvas', { width: i.width, height: i.height }), g = c.getContext('2d'); g.drawImage(i, 0, 0); src = c.toDataURL('image/jpeg', .92); }   // 갤러리에서 잘 열리는 형식으로
    const blob = await (async () => { const b = atob(src.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: src.slice(5, src.indexOf(';')) }); })();
    const fn = `${name}.${blob.type.includes('png') ? 'png' : 'jpg'}`; if (send) return Exit.share(blob, fn); if (await Exit.save(blob, fn)) return;
    try { const d = window.claude && claude.use ? await Promise.race([claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 2500))]) : null; if (d) return void await d.save({ filename: `${name}.${blob.type.includes('png') ? 'png' : 'jpg'}`, data: blob }); } catch (e) { return toast('저장하지 않았어요'); }
    if (location.hostname.includes('claude')) return toast('그림을 길게 눌러 저장해 주세요'); const u = URL.createObjectURL(blob), a = el('a', { href: u, download: fn }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast('폰에 저장했어요');
  }
  function card(f) {
    const w = 640, h = 860, c = el('canvas', { width: w, height: h }), g = c.getContext('2d'), cs = getComputedStyle($('#app')), v = n => cs.getPropertyValue(n).trim(); g.fillStyle = v('--paper'); g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true;
    const im = View.art.bg; g.save(); g.beginPath(); g.rect(34, 34, w - 68, 560); g.clip(); g.drawImage(im, 14, 160, im.naturalWidth - 28, (im.naturalWidth - 28) * 560 / (w - 68), 34, 34, w - 68, 560); const p = View.snap(f, 540, 420, { flare: 1 }); g.drawImage(p, 50, 110, 540, 420); g.restore();
    g.fillStyle = v('--ink'); g.textAlign = 'center'; const ti = v('--title'), bo = v('--body'); g.font = `700 52px ${ti}`; g.fillText(nameOfFish(f), w / 2, 675); g.font = `27px ${bo}`; const n = Core.breedName(f), named = S().breedNames[n] || S().breedNames[n.replace(/(레드|오렌지|옐로) (.*코이)/, '$2')]; g.fillText(named ? named.name : n, w / 2, 726, w - 90); g.fillStyle = v('--soft'); g.font = `23px ${bo}`; g.fillText(`${f.family ? '우리 가족' : Genes.tierName(f)} · ${f.sex === 'm' ? '수컷' : '암컷'} · ${Core.TEMPERS[f.temper]} · ${f.gen}세대`, w / 2, 775); g.fillText('물빛 마을 베타', w / 2, 822);
    const src = c.toDataURL('image/png'); sheet('사진 저장', el('img', { src, alt: nameOfFish(f) + ' 사진', style: 'width:100%' }), { foot: [Exit.canShare() ? btn('보내기', () => saveImage(src, nameOfFish(f), 1), 'sub') : null, btn('폰에 저장하기', () => saveImage(src, nameOfFish(f)))].filter(Boolean) });
  }
  function hall(f) { const s = S(), i = s.hall.findIndex(h => h.id === f.id); if (i >= 0) s.hall.splice(i, 1); else if (full()) return; else { s.hall.push(Core.slim(f)); Sound.good(); toast('액자에 걸었어요'); } Core.save(); }
  function tree(f) {
    const get = id => { const x = id && Core.byId(id); return x || null; }, one = (x, name) => x ? el('div', { class: 'fishcard kinone' }, el('div', { class: 'tank' }, View.picture(x, 96, 72, { later: 1 })), el('span', { class: 'kinname' }, x.sex ? sexMark(x) : null, typeof name === 'string' ? name : x.name || Core.breedName(x))) : el('div', { class: 'fishcard' }, el('span', { class: 'muted' }, '알 수 없어요'));
    // 자손과 손주. 떠난 아이가 새집에서 본 새끼(grand.js)도 함께. 처음부터 함께한 아이도 자손은 보인다
    const line = [...new Map([...Grand.all(), ...Object.values(S().past), ...S().fish].map(x => [x.id, x])).values()].filter(x => x.parents), kids = line.filter(x => x.parents.includes(f.id)), near = new Set(kids.map(x => x.id)), grand = line.filter(x => x.parents.some(id => near.has(id)));
    const label = x => x.name || Genes.nameOf('tail', Genes.traits(x).tail), every = (n, L) => sheet(`${n} ${L.length}마리`, [Sift.grid([...L].reverse(), x => one(x, label(x)), { cls: 'grid kingrid' })], { full: true });   // 여덟이 넘으면 모두 보기에서 고르고 줄 세워 본다
    const row = (n, L) => L.length ? [el('p', { class: 'row muted' }, el('span', { class: 'grow' }, `${n} ${L.length}마리`), L.length > 8 ? btn('모두 보기', () => every(n, L), 'sub kinall') : null), el('div', { class: 'grid', style: 'grid-template-columns:repeat(4,1fr)' }, L.slice(-8).map(x => one(x, label(x))))] : [], after = [...row('자손', kids), ...row('손주', grand)];
    if (!f.parents) return el('div', { style: 'display:grid;gap:8px' }, el('p', { class: 'muted' }, f.myth ? MythWay.word(f) : f.wild || f.lost ? `물가에서 만난 ${Core.kindName(f)}예요.` : f.family ? '우리집에서 온 가족이에요.' : '처음부터 함께한 베타예요.'), after); const P = f.parents.map(get), G = P.flatMap(p => p && p.parents ? p.parents.map(get) : []);
    return el('div', { style: 'display:grid;gap:8px' }, el('p', { class: 'muted' }, '부모'), el('div', { class: 'two' }, P.map(one)), G.length ? el('p', { class: 'muted' }, '조부모') : null, G.length ? el('div', { class: 'grid', style: 'grid-template-columns:repeat(4,1fr)' }, G.map(one)) : null, after);
  }
  const study = () => Play.study();
  function settings() {
    const s = S(), p = sheet('설정과 백업', []); const code = el('textarea', { rows: 3, 'aria-label': '백업 코드', placeholder: '백업 코드를 붙여 넣는 곳' });
    const draw = () => p.fill(Easy.tiles(Easy.tile('music', '음악', () => { Sound.setMusic(!Sound.musicOn()); draw(); }, { full: Sound.musicOn() ? '음악 켜짐' : '음악 꺼짐', off: !Sound.musicOn() }), Easy.tile('sound', '효과음', () => { Sound.setSfx(!Sound.sfxOn()); draw(); }, { full: Sound.sfxOn() ? '효과음 켜짐' : '효과음 꺼짐', off: !Sound.sfxOn() }), Easy.tile('buzz', '진동', () => { s.set.buzz = s.set.buzz ? 0 : 1; Core.save(); draw(); }, { full: s.set.buzz ? '진동 켜짐' : '진동 꺼짐', off: !s.set.buzz }), Easy.tile('level', '난이도', HealthView.difficulty, { full: '난이도 조절' }), Easy.tile('moon', '잠자기 확인', () => { s.set.bedask = s.set.bedask === 0 ? 1 : 0; Core.save(); draw(); }, { full: s.set.bedask === 0 ? '잠자기 전에 물어보기 꺼짐' : '잠자기 전에 물어보기 켜짐', off: s.set.bedask === 0 }), Full.can() ? Easy.tile('full', '전체 화면', async () => { await Full.toggle(); draw(); }, { full: Full.on() ? '전체 화면 켜짐' : '전체 화면 꺼짐', off: !Full.on() }) : null),
      Easy.fold('기록 옮기기와 백업', '기록은 이 기기에만 있어요. 가끔 코드를 복사해 두세요.', code, el('div', { class: 'two' }, btn('코드 만들기', async () => { code.value = Core.exportCode(); code.select(); try { await navigator.clipboard.writeText(code.value); toast('백업 코드를 복사했어요'); } catch (e) { toast('코드를 길게 눌러 복사해 주세요'); } }, 'sub'), btn('불러오기', async () => { if (!code.value.trim()) return toast('코드를 붙여 넣어 주세요'); if (!await ask('불러올까요?', '지금 기록이 백업 코드의 기록으로 바뀌어요.', '불러오기')) return; if (Core.importCode(code.value)) { toast('기록을 불러왔어요'); p.close(); await setStyle(); Home.enter(); Shots.adopt().then(Shots.trim); } else toast('코드를 읽을 수 없어요'); }, 'sub')), s.photos.length || Shots.wide ? el('p', {}, '코드에는 사진이 들어가지 않아요. 사진까지 옮기려면 파일로 옮기세요.') : null, el('div', { class: 'two' }, btn('파일로 저장', saveFile, 'sub'), btn('파일 불러오기', () => pickFile(p), 'sub')), Pace.fps ? el('p', { class: 'muted' }, `그리는 빠르기: 1초에 약 ${Pace.fps}장${Pace.at ? ' · 가볍게 그리는 중' : ''}`) : null),
      btn('세이브 슬롯', () => Main.files(() => p.close()), 'sub wide'), Main.keepBtn(() => p.close()), btn('게임 정보', () => Exit.about(), 'sub wide'),
      btn('처음부터 다시 하기', async () => { if (await ask('처음부터 할까요?', '이 칸에서 새 이야기를 시작해요. 지금 기록도 두고 싶으면 세이브 슬롯의 빈 칸에서 시작하세요. 앞 기록은 하나만 따로 보관해요.' + (Shots.wide ? '' : ' 찍은 사진은 사라져요.'), '새로 하기')) { p.close(); Main.intro(); } }, 'sub wide')); draw();
  }
  // 기록과 사진을 파일 하나로 옮기기
  async function saveFile() {
    const blob = await Shots.pack(), name = `물빛마을-${S().day}일째.txt`;
    try { const d = window.claude && claude.use ? await Promise.race([claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 2500))]) : null; if (d) return void await d.save({ filename: name, data: blob }); } catch (e) { return toast('저장하지 않았어요'); }
    if (location.hostname.includes('claude')) return toast('여기서는 파일을 만들 수 없어요. 코드로 옮겨 주세요'); const u = URL.createObjectURL(blob), a = el('a', { href: u, download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast('내려받기 폴더에 저장했어요');
  }
  function pickFile(p) {
    const i = el('input', { type: 'file', accept: '.txt,text/plain' }); i.onchange = async () => {
      const f = i.files[0]; if (!f || !await ask('불러올까요?', '지금 칸의 기록이 파일의 기록으로 바뀌어요. 다른 칸은 그대로예요.', '불러오기')) return; toast('불러오고 있어요'); const r = await Shots.unpack(f); if (r < 0) return toast('기록 파일이 아니에요');
      p.close(); await setStyle(); Home.enter(); toast(r ? `기록을 불러왔어요. 사진 ${r}장은 자리가 모자라 못 옮겼어요` : '기록과 사진을 불러왔어요', 4000); Shots.adopt().then(Shots.trim);
    }; i.click();
  }
  // 다른 기록을 연 뒤 그림을 그 기록에 맞춰 다시 놓는다. 그림체는 수채화 하나다(12-30 픽셀을 뺌)
  async function setStyle() { const k = 'wc'; try { Pics.load(k); await Promise.all([View.use(k), Scenes.load(k, window.place === 'village' ? Scenes.FLOW['village-map'].when() ? 'village-map' : 'village-square' : 'home').catch(() => {})]); } catch (e) { return toast(e.message); } if (S() && Core.mine) Core.save(); $('#app').className = k; World.ahead(); stage.resize(); if (S() && window.place && ['room', 'village', 'shop'].includes(window.place)) World.ui(true); }
  return { ahead, shelves, needText, open, got, shoot, frame, keep, photo, card, hall, tree, study, settings, setStyle, saveImage };
})();
