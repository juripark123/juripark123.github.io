// 품종 카드. need는 Genes.traits() 결과와 견준다. 배열이면 그중 하나면 된다.
// star는 카드의 별이자 그 모습인 베타의 등급이다: 1 보통, 2 드묾, 3 희귀, 4 전설 (genes.js의 near). 실제 가게 값과 쇼 기준서를 보고 정했다. 까닭: compare/값기준/결정.md
// 카드마다 형질을 두 가지 넘게 적는다. 하나로는 카드가 되지 않는다(사용자 12-28)
// 새 카드는 맨 끝에 더한다. 카드마다 받는 장식이 차례로 정해져 있다
const BREEDS = [
  // 기획서 6장의 5장
  { id: 'dragonscale', name: '용의 비늘', star: 3, need: { pat: 'dragon', tail: 'half' }, text: '반달처럼 펼친 꼬리에 단단해 보이는 큰 비늘이 반짝여요.' },
  { id: 'redcrown', name: '붉은 왕관', star: 2, need: { pig: 'red', si: 0, tail: 'crown', pat: 'solid', finc: ['match', 'red', 'yellow'], tone: ['n', 'deep'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, text: '붉은 몸에 왕관처럼 뾰족뾰족한 꼬리를 가졌어요.' },
  { id: 'butterflygent', name: '나비 신사', star: 2, need: { pig: 'black', finp: 'fly', si: 0, pat: 'solid', finc: ['match', 'black', 'white'], tone: ['n', 'deep'] }, text: '까만 옷에 나비 날개 같은 지느러미를 두른 멋쟁이예요.' },
  { id: 'cloudear', name: '구름 귀', star: 3, need: { pig: 'clear', si: 0, ear: 'd', pat: ['solid', 'grizzle', 'dragon'], finc: ['match', 'white', 'cello'], finp: ['solid', 'edge', 'fly', 'clear'], tone: ['n', 'pale', 'milk'] }, text: '하얀 귀지느러미가 작은 구름처럼 팔랑거려요.' },
  { id: 'nishikigoi', name: '비단잉어', star: 3, need: { pat: 'koi', tail: ['plakat', 'hmpk'], tone: ['n', 'pale', 'milk'] }, shown: [[['red', 'orange', 'yellow', 'black'], .15, '얼룩이 뚜렷하게']], text: '짧고 야무진 꼬리에 비단잉어 같은 얼룩이 고와요.' },
  // 색을 모으는 카드
  { id: 'dawnlake', name: '새벽 호수', star: 1, need: { bl: 1, si: 2, met: 'n', pat: ['solid', 'star', 'grizzle'], finc: ['match', 'blue', 'red', 'black'], tone: 'n', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, text: '동트기 전 호수처럼 깊은 파랑이 몸을 덮었어요.' },
  { id: 'jade', name: '청록 보석', star: 1, need: { bl: 2, si: 2, met: 'n', pat: ['solid', 'star', 'grizzle'], finc: ['match', 'blue'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: 'n' }, text: '움직일 때마다 청록빛이 보석처럼 빛나요.' },
  { id: 'steelmoon', name: '은빛 달', star: 2, need: { tail: 'half', bl: 0, si: 2, met: 'n', pat: ['solid', 'star', 'grizzle'], finc: ['match', 'blue'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: 'n', pig: ['red', 'black', 'clear', 'choco', 'violet', 'melano'] }, text: '은청빛 반달이 떴어요. 달밤의 물처럼 고요해요.' },
  { id: 'copperpot', name: '구리 주전자', star: 3, need: { tail: 'round', met: 'm', si: 2, pig: ['red', 'black', 'orange', 'choco', 'violet'], pat: ['solid', 'star', 'grizzle'], finc: ['match', 'red', 'black'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale', 'deep'] }, text: '잘 닦은 구리 주전자처럼 둥글고 따뜻하게 반짝여요.' },
  { id: 'tangerine', name: '귤 한 알', star: 3, need: { tail: 'round', pig: 'orange', si: 0, pat: 'solid', finc: 'match', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale'] }, text: '겨울날 손에 쥔 귤처럼 꼬리까지 동글동글해요.' },
  { id: 'chick', name: '봄 병아리', star: 2, need: { tail: ['plakat', 'hmpk'], pig: 'yellow', si: 0, pat: 'solid', finc: ['match', 'yellow'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale'] }, text: '노란 몸에 짧은 꽁지. 어항을 종종거리며 돌아다녀요.' },
  { id: 'inkstick', name: '먹 한 방울', star: 3, need: { tail: 'spade', pig: 'black', si: 0, pat: 'solid', finc: ['match', 'black'], finp: ['solid', 'ray', 'edge', 'clear'], tone: ['n', 'deep'] }, text: '맑은 물에 떨어진 먹물처럼 꼬리 끝이 뾰족하게 모였어요.' },
  // 투명함을 모으는 카드
  { id: 'glassfan', name: '유리 부채', star: 3, need: { finc: 'cello', tail: 'half', finp: ['solid', 'ray', 'clear', 'fly'] }, text: '비치는 막에 지느러미 살이 부챗살처럼 또렷해요.' },
  { id: 'bubble', name: '비눗방울', star: 3, need: { body: 'glass', finc: 'cello', finp: ['solid', 'ray', 'clear', 'fly', 'tint'], pig: ['red', 'black', 'orange', 'yellow', 'clear', 'violet'], pat: ['solid', 'star', 'grizzle', 'dragon'] }, text: '몸도 지느러미도 비쳐서 금방 날아갈 것 같아요.' },
  // 무늬를 모으는 카드
  { id: 'stardress', name: '별밤 치마', star: 2, need: { pat: 'star', tail: 'veil', pig: ['black', 'melano', 'violet'], finc: ['match', 'blue', 'red', 'black'], tone: ['n', 'deep'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'], met: 'n' }, text: '길게 늘어진 꼬리까지 반짝이는 비늘이 별처럼 흩어졌어요.' },
  { id: 'bonfire', name: '모닥불', star: 2, need: { pig: 'orange', tail: 'crown', si: 0, pat: 'solid', finc: ['match', 'red', 'yellow'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale'] }, text: '갈라진 주황빛 꼬리 끝이 모닥불처럼 일렁여요.' },
  { id: 'fishnet', name: '햇살 그물', star: 3, need: { scale: 'pine', tail: 'delta', pig: ['orange', 'yellow'], si: 0, pat: 'solid', finc: ['match', 'yellow', 'red', 'white'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, text: '비늘 가장자리마다 얕은 물의 햇살 그물이 걸린 것 같아요.' },
  { id: 'ripple', name: '물결 치마', star: 1, need: { finc: 'blue', tail: 'veil', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], pat: ['solid', 'star', 'grizzle', 'dragon'], tone: ['n', 'pale', 'deep'], met: 'n', bl: [1, 2] }, text: '헤엄치면 푸른 꼬리가 물결처럼 넘실거려요.' },
  { id: 'puppy', name: '점박이 강아지', star: 3, need: { finp: 'dalm', ear: 'd', tone: ['n', 'pale'], finc: ['match', 'blue', 'red', 'yellow', 'white', 'cello'] }, text: '점박이 지느러미에 큰 귀를 팔랑이며 따라다녀요.' },
  { id: 'sprinter', name: '골목 달리기', star: 2, need: { pat: 'marble', tail: ['plakat', 'hmpk'], tone: ['n', 'pale'] }, text: '얼룩덜룩한 몸으로 쏜살같이 헤엄치는 개구쟁이예요.' },
  { id: 'twins', name: '마블 쌍둥이', star: 2, need: { pat: 'marble', dbl: '2', tone: ['n', 'pale'] }, text: '두 갈래 꼬리에 마블 무늬가 저마다 다르게 번졌어요.' },
  // 지느러미를 모으는 카드
  { id: 'redfan', name: '붉은 쥘부채', star: 1, need: { finc: 'red', finp: 'edge', tail: 'delta', si: 0, pat: ['solid', 'star', 'grizzle', 'dragon'], tone: 'n' }, text: '붉은 지느러미 끝에 테두리를 곱게 둘렀어요.' },
  { id: 'yellowfly', name: '유채꽃 나비', star: 2, need: { finc: 'yellow', finp: 'fly', si: 0, tone: ['n', 'pale'], pat: ['solid', 'star', 'grizzle', 'dragon', 'samurai', 'tancho'] }, text: '노란 나비가 유채꽃밭에 앉은 것 같은 지느러미예요.' },
  { id: 'elephant', name: '아기 코끼리', star: 2, need: { ear: 'd', dbl: '2' }, text: '코끼리 귀처럼 큰 가슴지느러미와 두 갈래 꼬리로 느릿느릿 헤엄쳐요.' },
  // 새 형질을 모으는 카드
  { id: 'king', name: '논두렁 대장', star: 3, need: { size: 'G', tail: ['plakat', 'hmpk'] }, text: '커다란 몸으로 느긋하게 지나가면 물풀이 길을 비켜요.' },
  { id: 'dumpling', name: '찐만두', star: 3, need: { tail: 'round', pig: 'clear', si: 0, finc: ['match', 'white', 'cello'], pat: ['solid', 'dragon'], finp: ['solid', 'edge', 'fly', 'clear'], tone: ['n', 'pale', 'milk'] }, text: '하얀 몸에 동그란 꼬리가 막 쪄 낸 만두 같아요. 호호 불어 줄까요?' },
  { id: 'chestnut', name: '알밤', star: 3, need: { tail: ['round', 'half', 'hmpk'], pig: 'choco', si: 0, pat: 'solid', finc: ['match', 'choco'], tone: ['n', 'deep'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], face: 'n' }, text: '동글동글한 꼬리까지 온통 갈색이에요. 가을에 주운 알밤 같아요.' },
  { id: 'peony', name: '모란', star: 3, need: { tail: 'rose', tone: ['pale', 'milk'], pig: ['red', 'orange', 'yellow', 'clear', 'violet'], si: [0, 1], finc: ['match', 'red', 'white'], pat: ['solid', 'star', 'grizzle', 'dragon'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, text: '겹겹이 주름진 꼬리가 활짝 핀 모란 같아요.' },
  { id: 'inkbrush', name: '먹 붓', star: 3, need: { tail: 'spade', pat: ['marble', 'grizzle'], pig: ['black', 'melano'], si: 0, finc: ['match', 'black', 'white'], tone: ['n', 'deep'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, shown: [[['black'], .35, '까만 곳이 많게'], [['blue', 'violet'], -.25]], text: '뾰족하게 모인 꼬리가 붓 같아요. 몸에는 먹이 번졌어요.' },
  { id: 'sunrise', name: '해돋이', star: 2, need: { tail: 'sun', pig: ['orange', 'yellow'], si: 0, pat: 'solid', finc: ['match', 'red', 'yellow'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale'] }, text: '반달 꼬리 끝에 햇살이 삐죽삐죽 돋았어요.' },
  { id: 'ladybug', name: '무당벌레', star: 3, need: { tail: ['round', 'half', 'hmpk'], finp: 'dalm', pig: ['red', 'orange'], si: 0, pat: 'solid', tone: 'n', finc: ['match', 'red', 'yellow', 'white', 'black'] }, text: '빨간 몸에 점박이 둥근 꼬리. 등딱지를 멘 것 같아요.' },
  { id: 'baektal', name: '하얀 탈', star: 1, need: { face: 'pie', pig: ['black', 'violet'], si: [0, 1], pat: ['solid', 'star', 'grizzle'], tone: ['n', 'deep'], met: 'n' }, shown: [[['black', 'brown'], 0.25, '몸이 짙게']], text: '짙은 몸에 하얀 얼굴이 탈춤을 추는 것 같아요.' },
  // 얼굴 모양을 모으는 카드
  { id: 'heron', name: '꼬마 왜가리', star: 2, need: { snout: 'long', bl: 0, si: [1, 2], met: 'n', pig: ['clear', 'black', 'choco', 'melano'], pat: ['solid', 'star', 'grizzle'], finc: ['match', 'black', 'white', 'cello'], finp: ['solid', 'ray', 'edge', 'fly', 'clear'] }, text: '긴 얼굴에 은회색 몸. 논가에 가만히 서서 물속을 살피는 왜가리 같아요.' },
  { id: 'scholar', name: '훈장님', star: 1, need: { brow: 'dome', pig: ['black', 'choco'], si: [0, 1] }, text: '둥근 이마를 보면 글을 아주 많이 읽었을 것 같아요.' },
  { id: 'owl', name: '아기 부엉이', star: 3, need: { eyes: 'big', snout: 'stub' }, text: '짧은 얼굴에 큰 눈으로 무엇이든 신기하게 바라봐요.' },
  // 눈 무늬를 모으는 카드
  { id: 'bean', name: '까만 콩', star: 1, need: { iris: 'button', pig: 'clear', si: 0, pat: ['solid', 'star', 'grizzle', 'marble'], finc: ['match', 'black', 'white', 'yellow', 'cello'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, shown: [[['white'], .4, '하얀 곳이 많게']], text: '하얀 얼굴에 까만 콩 두 알이 콕 박힌 것 같아요.' },
  { id: 'moonring', name: '달무리', star: 1, need: { iris: ['ring', 'gold', 'blue'], pig: 'black', si: [0, 1], pat: ['solid', 'star'], tone: ['n', 'deep'], met: 'n', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, shown: [[['black'], 0.4, '몸이 거의 까맣게']], text: '검은 몸에 밝은 눈테가 밤하늘의 달무리 같아요.' },
  // 실제로 부르는 이름이 있는 색
  { id: 'mustard', name: '톡 쏘는 겨자', real: '머스터드 가스', star: 3, need: { pig: 'black', si: [1, 2], met: 'n', finc: 'yellow', finp: 'edge', pat: ['solid', 'star'], tone: 'n' }, text: '푸르게 빛나는 짙은 몸에 겨자처럼 노란 지느러미, 그 끝에 가는 검은 테를 둘렀어요.' },
  { id: 'cambodian', name: '빨간 망토', real: '캄보디안', star: 2, need: { pig: 'clear', si: 0, finc: 'red', pat: 'solid', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale'] }, text: '옅은 몸에 붉은 지느러미를 망토처럼 둘렀어요. 늑대를 조심해요!' },
  { id: 'samuraicard', name: '밤의 무사', star: 3, need: { pat: 'samurai', tail: ['plakat', 'hmpk'], tone: ['n', 'deep'] }, not: { iris: 'albino' }, text: '까만 몸의 머리와 등에 은빛 비늘 갑옷. 짧은 꼬리가 날렵해요.' },
  { id: 'tanchocard', name: '붉은 정수리', star: 3, need: { pat: 'tancho', tail: ['half', 'hmpk'], tone: 'n', face: 'n', pig: ['red', 'black', 'clear', 'choco', 'violet', 'melano'] }, text: '하얀 몸, 정수리에 붉은 점 하나. 꼬리를 펴면 날개 편 두루미 같아요.' },
  { id: 'platinum', name: '백금 달빛', star: 4, need: { tail: 'half', met: 'm', si: 2, pig: 'clear', pat: ['solid', 'star', 'grizzle', 'dragon'], finc: ['match', 'white', 'cello'], finp: ['solid', 'ray', 'fly', 'clear'], tone: ['n', 'pale', 'milk'] }, text: '하얀 비늘이 백금처럼 번쩍! 꼬리는 반달처럼 활짝.' },
  { id: 'goldbar', name: '금빛 비늘', star: 4, need: { met: 'm', si: 2, pig: 'yellow', pat: ['solid', 'star', 'grizzle', 'dragon'], finc: ['match', 'white', 'yellow'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, text: '비늘 한 장 한 장이 금처럼 빛나요.' },
  { id: 'lemon', name: '레몬 조각', star: 3, need: { tail: ['hmpk', 'half'], pig: 'yellow', finp: ['fly', 'clear'], si: 0, pat: 'solid', finc: ['match', 'yellow', 'white'], tone: ['n', 'pale'] }, text: '반달로 썬 레몬 한 조각. 보기만 해도 침이 고여요.' },
  { id: 'onecolor', name: '한 붓 그림', star: 2, need: { pat: 'solid', finp: 'solid', finc: 'match', body: 'solid', si: 0, face: 'n' }, text: '머리부터 꼬리 끝까지 다른 색이 하나도 섞이지 않았어요.' },
  { id: 'bluerim', name: '파란 잉크', real: '블루림', star: 3, need: { pig: 'clear', si: 0, finc: 'blue', finp: 'edge', pat: 'solid', tone: 'n' }, text: '하얀 몸, 지느러미 끝에만 푸른 잉크가 번졌어요.' },
  { id: 'blacklace', name: '레이스 장갑', real: '블랙 레이스', star: 2, need: { pig: 'black', finp: 'clear', si: 0, pat: 'solid', finc: ['match', 'black'], tone: ['n', 'deep'] }, text: '까만 지느러미의 끝이 레이스처럼 맑게 비쳐요.' },
  { id: 'nativecard', name: '논물의 조상', star: 1, need: { pat: 'native', tail: ['plakat', 'hmpk', 'round'], tone: ['n', 'pale', 'deep'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], finc: ['match', 'blue', 'red', 'black'], pig: ['red', 'black', 'orange', 'yellow', 'choco', 'melano'] }, text: '갈색 몸에 청록 비늘 점, 아가미의 붉은 줄. 야생 베타를 닮은 모습이에요.' },
  { id: 'grizzlecard', name: '싸락눈', star: 2, need: { pat: 'grizzle', finp: 'solid', tone: ['n', 'deep'], pig: ['red', 'black', 'orange', 'choco', 'violet', 'melano'], met: 'n' }, text: '고운 붓으로 턴 듯 밝은 빛이 온몸에 흩어졌어요.' },
  { id: 'grape', name: '포도알', star: 3, need: { tail: ['round', 'half', 'hmpk'], pig: 'violet', si: [0, 1], pat: ['solid', 'star', 'grizzle'], finc: ['match', 'violet'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: 'n', met: 'n', bl: [0, 1] }, text: '동글동글 보랏빛 포도 한 알. 맛있어 보여도 먹으면 안 돼요.' },
  { id: 'palm', name: '야자수', star: 2, need: { tail: 'comb', bl: 2, si: 2, met: 'n', pat: ['solid', 'star', 'grizzle'], finc: ['match', 'blue'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale'] }, text: '삐죽한 초록 잎이 살랑살랑. 여기가 바로 남쪽 섬이에요.' },
  // 실제로 사고파는 이름난 품종
  { id: 'flagn', name: '운동회 깃발', real: '타이 플래그', star: 4, need: { bl: 1, si: 2, met: 'n', pat: 'solid', finp: 'flag', finc: ['match', 'blue'], tone: 'n' }, text: '파란 몸에 하양, 빨강 띠를 차례로 둘렀어요. 태국 국기를 닮았어요.' },
  { id: 'redgal', name: '딸기 은하수', real: '레드 갤럭시', star: 4, need: { pat: 'star', pig: 'red', si: 0, finc: ['match', 'red', 'black', 'white'], tone: 'n', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, text: '붉은 몸 위로 반짝이는 비늘이 은하수처럼 흩어졌어요.' },
  { id: 'nemo', name: '꼬마 광대', real: '니모', star: 3, need: { pat: 'koi', pig: 'orange', si: 0, finc: ['match', 'white', 'black'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, shown: [[['orange'], .25, '주황이 뚜렷하고 푸른빛은 적게'], [['blue', 'green', 'violet'], -.12]], text: '주황, 하양, 까망이 섞인 옷을 입고 산호 사이를 누빌 것 같아요.' },
  { id: 'dragbi', name: '은빛 기사', real: '드래곤 바이컬러', star: 3, need: { pat: 'dragon', finc: ['red', 'yellow', 'black'], finp: 'solid', tone: ['n', 'pale'], met: 'n' }, text: '은빛 갑옷에 또렷한 색 망토를 걸친 기사님이에요.' },
  { id: 'ironking', name: '철갑 장군', star: 4, need: { size: 'G', pat: ['dragon', 'samurai'], tail: ['plakat', 'hmpk'] }, text: '산만 한 몸에 은빛 갑옷까지! 어항에 장군님이 납셨어요.' },
  { id: 'blackrose', name: '흑장미', star: 4, need: { tail: 'rose', pig: ['black', 'melano'], si: 0, finc: ['match', 'black'], pat: 'solid', tone: ['n', 'deep'], finp: ['solid', 'ray', 'edge', 'clear'] }, text: '까만 꽃잎이 겹겹이. 가시는 없으니 안심하세요.' },
  { id: 'opaque', name: '우유 한 잔', real: '오페크 화이트', star: 3, need: { pig: 'clear', tone: 'milk', si: 0, pat: 'solid', finc: ['match', 'white'], finp: ['solid', 'ray', 'fly', 'clear'] }, text: '우유를 풀어 놓은 듯 온몸이 뽀얀 흰색이에요.' },
  { id: 'lav', name: '보라 솜사탕', real: '라벤더', star: 3, need: { pig: 'violet', pat: 'solid', finc: 'match', si: 0, finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'], tone: ['n', 'pale', 'milk'] }, text: '연한 보랏빛이 온몸에 감돌아요. 한입 베어 물면 녹을까요?' },
  { id: 'superred', name: '잘 익은 사과', real: '슈퍼레드', star: 2, need: { pig: 'red', si: 0, pat: 'solid', finc: ['match', 'red'], finp: 'solid', tone: 'n', face: 'n' }, not: { iris: 'albino' }, text: '몸도 지느러미도 고르게 새빨개요. 한입 아삭!' },
  { id: 'orchid', name: '밤에 핀 난초', real: '블랙 오키드', star: 3, need: { pig: ['black', 'melano'], si: 1, pat: 'solid', finc: 'match', finp: 'ray', met: 'n', tone: ['n', 'deep'] }, shown: [[['black'], 0.38, '짙은빛이나 멜라노처럼 까맣게']], text: '검은 지느러미 살 사이로 푸른 줄이 난초 꽃잎처럼 비쳐요.' },
  { id: 'redfly', name: '산타 망토', real: '레드 버터플라이', star: 2, need: { pig: 'red', si: 0, pat: 'solid', finp: 'fly', finc: ['match', 'red'], tone: ['n', 'deep'] }, text: '붉은 지느러미 끝에 하얀 띠를 둘렀어요. 선물은 어디 있을까요?' },
  { id: 'pinecard', name: '파인애플', star: 3, need: { scale: 'pine', pig: 'yellow', si: 0, pat: 'solid', finc: ['match', 'yellow'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, text: '노란 비늘마다 어두운 테가 있어 파인애플 껍질 같아요.' },
  { id: 'chococard', name: '초코 바나나', real: '초콜릿', star: 3, need: { pig: 'choco', si: 0, pat: 'solid', finc: 'yellow', tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, text: '갈색 몸에 노란 지느러미. 축제에서 파는 간식 같아요.' },
  { id: 'bluebird', name: '파랑새', star: 2, need: { ear: 'd', bl: 1, si: 2, met: 'n', pig: ['black', 'melano', 'violet'], pat: ['solid', 'star', 'grizzle'], finc: ['match', 'blue'], finp: ['solid', 'ray', 'clear'], tone: 'n' }, text: '푸른 날개를 파닥파닥. 멀리서 찾던 행복이 여기 있었네요.' },
  { id: 'pinkheart', name: '분홍 하트', star: 3, need: { dbl: '2', pig: 'red', tone: 'milk', si: 0, finc: ['match', 'red', 'white'], pat: 'solid', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, text: '두 갈래 분홍 꼬리가 하트예요. 누구한테 주는 걸까요?' },
  { id: 'moonbear', name: '반달곰', star: 3, need: { tail: 'half', pig: ['black', 'melano'], finc: 'white', si: 0, pat: 'solid', finp: ['solid', 'edge', 'fly', 'clear'], tone: 'n' }, text: '까만 몸에 하얀 반달을 달았어요. 겨울잠은 안 자요.' },
  // 실제로 불리는 품종 이름들. 생김새의 근거와 사진 자리는 compare/값기준/결정.md
  { id: 'hellboy', name: '빨간 도깨비', real: '헬보이', star: 3, need: { pig: 'red', si: 0, pat: 'solid', finp: ['ray', 'edge'], finc: ['match', 'red'], tail: ['plakat', 'hmpk'], tone: 'n' }, not: { iris: 'albino' }, text: '온몸이 핏빛처럼 붉어요. 얼굴이나 지느러미 끝이 까맣게 그을린 아이도 있어요.' },
  { id: 'blackstar', name: '불꽃놀이', real: '블랙스타', star: 4, need: { pat: 'star', pig: ['black', 'melano'], si: [0, 1], finc: ['match', 'black', 'red'], tone: ['n', 'deep'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'], met: 'n' }, shown: [[['black'], 0.3, '몸이 거의 까맣게']], text: '까만 밤하늘에 불꽃이 팡팡! 빛나는 비늘이 콕콕 박혔어요.' },
  { id: 'nebula', name: '별구름', real: '네뷸라', star: 4, need: { pat: 'star', pig: ['black', 'melano'], si: [0, 1], tone: ['n', 'deep'], met: 'n', finc: ['match', 'blue', 'black'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, dust: 1, text: '꼬리 끝까지 아주 잔 별이 구름처럼 가득해요.' },
  { id: 'avatar', name: '푸른 외계인', real: '아바타', star: 4, need: { pat: 'star', pig: ['black', 'melano'], si: [0, 1], finc: 'blue', tone: 'n', met: 'n', bl: [1, 2], finp: ['solid', 'ray', 'edge', 'fly', 'stail', 'low', 'bars'] }, shown: [[['black'], 0.3, '까만 몸이 보이게']], text: '까만 몸에 푸른 비늘, 푸른 지느러미. 먼 별에서 왔을지도 몰라요.' },
  { id: 'rgg', name: '붉은 금별', real: '레드 골드 갤럭시', star: 4, need: { pat: 'star', pig: 'red', si: [0, 1], met: 'm', finc: ['match', 'red', 'yellow'], tone: 'n', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, text: '붉은 몸에 금빛 비늘이 별처럼 박혔어요.' },
  { id: 'ygg', name: '노란 금별', real: '옐로 골드 갤럭시', star: 4, need: { pat: 'star', pig: 'yellow', met: 'm', finc: ['match', 'red', 'yellow', 'white'], tone: 'n', finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, text: '노란 몸에 희고 금빛 나는 비늘이 별처럼 박혔어요.' },
  { id: 'mamba', name: '눈 오는 밤', real: '블랙맘바', star: 3, need: { pig: ['black', 'melano'], si: 0, pat: 'solid', finp: 'ray', finc: 'match', tone: ['n', 'deep'] }, text: '새까만 몸에 하얀 비늘이 눈송이처럼 내려앉았어요.' },
  { id: 'vampire', name: '흡혈귀 백작', real: '뱀파이어', star: 3, need: { pig: ['black', 'melano', 'choco'], si: 0, pat: 'solid', finc: 'red', tone: ['n', 'deep'], finp: ['solid', 'ray', 'edge', 'clear'] }, text: '어두운 몸에 피처럼 붉은 망토 같은 지느러미를 둘렀어요.' },
  { id: 'candy', name: '사탕 봉지', real: '캔디', star: 3, need: { pat: ['koi', 'marble'], finp: 'patch', tone: ['n', 'pale'] }, shown: [['kinds', 3, '세 가지 넘게']], text: '몸도 지느러미도 알록달록해요. 봉지를 쏟은 것 같아요.' },
  { id: 'fancy', name: '알록달록 물감', real: '팬시', star: 2, need: { pat: 'marble', si: [1, 2], finc: ['blue', 'red', 'yellow'], tone: ['n', 'pale'] }, shown: [['kinds', 3, '세 가지 넘게']], text: '한 몸에 세 가지 넘는 색이 어우러졌어요.' },
  { id: 'tiger', name: '아기 호랑이', real: '타이거', star: 2, need: { pat: ['koi', 'marble'], pig: ['yellow', 'orange'], si: 0, finc: ['match', 'yellow', 'black', 'white', 'red'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'tint', 'stail', 'low', 'bars'] }, shown: [[['orange', 'yellow'], .3, '노랑이나 주황에 까만 얼룩'], [['black', 'brown'], .13], [['blue', 'green', 'violet'], -.15]], text: '노랗거나 주황인 몸에 까만 얼룩. 어흥 하고 뻐끔거려요.' },
  { id: 'redcopper', name: '구리 로봇', real: '레드 코퍼', star: 4, need: { pat: 'dragon', met: 'm', finc: 'red', pig: ['red', 'black', 'orange', 'choco', 'violet', 'melano'], tone: ['n', 'deep'], finp: ['solid', 'ray', 'fly', 'clear'] }, text: '구릿빛 비늘을 철컥철컥 두르고 붉은 지느러미를 펼쳐요.' },
  { id: 'coppermustard', name: '군고구마', real: '코퍼 머스터드', star: 3, need: { met: 'm', si: 2, pig: ['black', 'melano', 'choco'], finc: 'yellow', pat: ['solid', 'star', 'grizzle'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, text: '구릿빛으로 잘 구운 몸에 노란 지느러미. 호호 불어 드세요.' },
  { id: 'meteor', name: '별똥별', real: '메테오', star: 3, need: { pig: ['clear', 'yellow'], si: 0, pat: 'solid', finp: 'dalm', finc: ['match', 'cello'], tone: ['n', 'pale'] }, text: '밝은 몸, 지느러미에 붉은 점이 튀었어요. 얼른 소원을 비세요!' },
  { id: 'dalmatian', name: '주근깨 당근', real: '달마시안', star: 3, need: { pig: 'orange', pat: 'solid', finp: 'dalm', finc: ['match', 'cello'], si: 0, tone: ['n', 'pale'] }, text: '주황 지느러미에 붉은 주근깨가 콕콕 났어요.' },
  { id: 'armageddon', name: '부글부글 화산', real: '아마겟돈', star: 4, need: { pig: ['black', 'melano', 'choco', 'violet'], si: [1, 2], pat: 'solid', finc: 'yellow', finp: 'patch', met: 'n', tone: 'n' }, text: '푸르게 빛나는 몸, 노란 지느러미에 붉은 불꽃이 튀어요.' },
  { id: 'devil', name: '심술쟁이 악마', real: '데블', star: 4, need: { pig: ['black', 'melano'], si: 0, pat: 'solid', finc: 'red', finp: 'edge', tone: ['n', 'deep'], met: 'n' }, text: '까만 몸에 붉은 지느러미, 끝까지 새까매요. 사실은 마음이 여려요.' },
  { id: 'monster', name: '복면 레슬러', real: '몬스터', star: 3, need: { face: 'pie', si: 2, pig: ['black', 'melano'], pat: 'solid', tone: ['n', 'deep'] }, text: '빛나는 짙은 몸에 얼굴만 하얘요. 복면 속은 비밀이에요.' },
  // 판매 사이트에 나오는 품종. 근거: compare/새카드후보/후보.md
  { id: 'salamander', name: '불꽃 도롱뇽', real: '샐러맨더', star: 4, need: { pig: 'violet', si: [0, 1], pat: 'solid', finc: 'red', finp: 'fly', tone: ['n', 'pale'] }, text: '보랏빛 몸에 붉은 지느러미, 그 끝에는 하얀 띠를 둘렀어요.' },
  { id: 'panda', name: '아기 판다', real: '판다', star: 3, need: { pat: 'marble', pig: 'clear', si: 0, finc: ['match', 'black', 'white'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, shown: [[['black'], .18, '까만 얼룩이 큼직하게']], not: { iris: 'albino' }, text: '하얀 몸에 까만 얼룩이 큼직큼직. 대나무 대신 수초를 좋아해요.' },
  { id: 'superblack', name: '한밤의 그림자', real: '슈퍼블랙', star: 3, need: { pig: 'melano', si: 0, pat: 'solid', finc: ['match', 'black'], finp: 'solid', face: 'n', tone: ['n', 'pale', 'deep'] }, text: '머리부터 지느러미 끝까지 빛을 삼킨 듯 새까매요.' },
  { id: 'dumbolav', name: '팔랑 제비꽃', real: '덤보 라벤더', star: 3, need: { pig: 'violet', si: [0, 1], ear: 'd', finc: ['match', 'white', 'violet'], pat: ['solid', 'star'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, text: '보랏빛 몸에 꽃잎처럼 큰 가슴지느러미를 팔랑여요.' },
  { id: 'giantkoi', name: '연못의 왕', real: '자이언트 코이', star: 4, need: { size: 'G', pat: 'koi' }, shown: [[['red', 'orange', 'yellow', 'black'], .15, '얼룩이 뚜렷하게']], text: '커다란 몸에 비단잉어 얼룩. 정말 잉어로 착각하겠어요.' },
  { id: 'bluefly', name: '파도 거품', real: '블루 버터플라이', star: 2, need: { pig: ['black', 'melano'], bl: 1, si: 2, met: 'n', pat: 'solid', finp: 'fly', finc: ['match', 'blue'], tone: ['n', 'deep'] }, text: '푸른 지느러미 끝에서 하얀 거품이 부서져요.' },
  // 꼬리 이름뿐이던 카드를 새 카드로 바꾸며, 카드가 적던 꼬리에 하나씩 더했다. 까닭: compare/재미있는카드/결정.md
  { id: 'wedding', name: '면사포', star: 2, need: { tail: 'veil', pig: 'clear', si: 0, finc: ['match', 'white', 'cello'], pat: 'solid', finp: ['solid', 'fly', 'clear'], tone: ['n', 'pale', 'milk'] }, text: '새하얀 긴 자락을 끌며 사뿐사뿐. 부케는 누가 받을까요?' },
  { id: 'maple', name: '단풍잎', star: 2, need: { tail: 'spade', pig: ['orange', 'red'], si: 0, pat: 'solid', finc: ['match', 'red', 'yellow'], tone: ['n', 'pale'], finp: ['solid', 'ray', 'edge', 'clear'] }, text: '끝이 뾰족한 꼬리가 물에 뜬 단풍잎 같아요.' },
  { id: 'sunflower', name: '해바라기', star: 3, need: { tail: 'sun', pig: ['choco', 'black'], finc: 'yellow', si: 0, pat: 'solid' }, text: '까만 씨앗 둘레로 노란 꽃잎이 활짝! 해를 따라 돌지도 몰라요.' },
  { id: 'cheese', name: '치즈 한 조각', star: 3, need: { tail: ['delta', 'half', 'hmpk'], pig: ['yellow', 'orange'], finp: 'dalm', si: 0, finc: ['match', 'yellow', 'white', 'cello'], pat: 'solid', tone: ['n', 'pale'] }, text: '활짝 편 꼬리에 얼룩이 송송. 고양이보다 쥐가 탐내요.' },
  { id: 'albino', name: '알비노 토끼', star: 4, need: { iris: 'albino', pig: 'clear', si: 0, pat: 'solid', finc: ['match', 'white', 'cello'], finp: ['solid', 'edge', 'fly', 'clear'] }, text: '새하얀 몸에 빨간 눈! 당근을 줘도 안 먹어요.' },
  // 어느 카드에도 없던 형질(물들임, 얼룩눈, 오드아이, 노란 눈과 파란 눈)로 만든 카드
  { id: 'mermaid', name: '인어 공주', star: 2, need: { finp: 'tint', si: 2, bl: 2, met: 'n', pat: ['solid', 'star', 'grizzle'], finc: ['match', 'red', 'blue', 'black', 'white'], tone: ['n', 'pale'] }, text: '꼬리 끝으로 갈수록 빛깔이 스며들어요. 바닷속 드레스 같아요.' },
  { id: 'amber', name: '호박 구슬', star: 3, need: { iris: ['speck', 'speckY', 'speckB', 'speckG'], pig: 'orange', si: 0, pat: 'solid', tone: ['n', 'pale'] }, text: '주황빛 몸에 반짝이는 얼룩눈. 호박 속에 별을 가둔 것 같아요.' },
  { id: 'socks', name: '짝짝이 양말', star: 4, need: { iris: 'odd', pig: 'clear' }, text: '양쪽 눈빛이 서로 달라요. 양말도 짝짝이로 신을 것 같죠?' },
  { id: 'husky', name: '꼬마 허스키', star: 3, need: { iris: 'blue', pig: ['black', 'melano'], si: [0, 1], pat: ['solid', 'star', 'grizzle', 'samurai'], tone: ['n', 'deep'], met: 'n', finc: ['match', 'blue', 'white', 'black', 'cello'], finp: ['solid', 'ray', 'edge', 'fly', 'clear', 'stail', 'low', 'bars'] }, shown: [[['black'], 0.35, '몸이 거의 까맣게']], text: '까만 몸에 얼음처럼 파란 눈. 눈썰매도 끌 수 있을까요?' },
  { id: 'glasses', name: '금테 안경', star: 2, need: { iris: 'gold', pig: ['choco', 'black'], si: [0, 1], pat: ['solid', 'star', 'grizzle', 'samurai'], tone: ['n', 'deep'] }, text: '눈가에 금빛 테를 둘렀어요. 책 읽는 걸 좋아할 것 같아요.' },
];
// 카드에 적히지 않은 희귀 형질을 더 지녔을 때 분양 값에 더하는 코인. 태어나기 어려운 만큼 많이, 얼굴과 눈처럼 개성인 것은 뺀다
const EXTRA = {
  size: { G: 60 }, tail: { rose: 40, spade: 20, hmpk: 10 }, pat: { dragon: 40, samurai: 40, star: 30, tancho: 30, grizzle: 20, koi: 10 }, pig: { melano: 60, violet: 30, choco: 20 }, iris: { albino: 60, odd: 40, blue: 10, speckB: 10, speckG: 10 },
  finp: { flag: 30, bars: 30, dalm: 20, stail: 20, low: 20, patch: 10 }, scale: { pine: 20 }, finc: { cello: 20, choco: 20, violet: 10 }, met: { m: 20 }, dbl: { 2: 10 }, ear: { d: 10 }, tone: { milk: 10 } };
// 겹치면 서로를 가려 안 예쁜 짝. [무늬들, 자리, 형질들]. 값이 싼 쪽의 덤은 치지 않고 CLASH_COIN만큼 더 뺀다. 등급은 그대로 둔다
// 코이나 마블에 색 조각은 캔디처럼 사람들이 좋아하는 모습이라 넣지 않는다. 그려 본 그림은 compare/값기준/겹침-*.png
const CLASH_COIN = 20, CLASH = [
  [['dragon', 'samurai', 'tancho', 'star'], 'scale', ['pine']],
  [['tancho'], 'face', ['pie']],
  [['tancho', 'samurai', 'grizzle'], 'finp', ['patch']],
  [['tancho', 'koi', 'marble', 'dragon', 'star', 'grizzle'], 'finp', ['flag']],
  [['tancho', 'koi', 'marble', 'star', 'grizzle'], 'finp', ['dalm']],
];
