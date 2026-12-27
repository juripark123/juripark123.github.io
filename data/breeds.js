// 품종 카드 24장. need는 Genes.traits() 결과와 견준다. 배열이면 그중 하나면 된다.
const BREEDS = [
  // 기획서 6장의 5장
  { id: 'dragonscale', name: '용의 비늘', need: { pat: 'dragon', tail: 'half' }, text: '반달처럼 펼친 꼬리에 단단해 보이는 큰 비늘이 반짝여요.' },
  { id: 'redcrown', name: '붉은 왕관', need: { pig: 'red', si: 0, tail: 'crown' }, text: '붉은 몸에 왕관처럼 뾰족뾰족한 꼬리를 가졌어요.' },
  { id: 'butterflygent', name: '나비 신사', need: { pig: 'black', si: [0, 1], finp: 'fly' }, text: '까만 옷에 나비 날개 같은 지느러미를 두른 멋쟁이예요.' },
  { id: 'cloudear', name: '구름 귀', need: { pig: 'clear', si: 0, ear: 'd' }, text: '하얀 귀지느러미가 작은 구름처럼 팔랑거려요.' },
  { id: 'nishikigoi', name: '비단잉어', need: { pat: 'koi', tail: ['plakat', 'hmpk'] }, text: '짧고 야무진 꼬리에 비단잉어 같은 얼룩이 고와요.' },
  // 색을 모으는 카드
  { id: 'dawnlake', name: '새벽 호수', need: { bl: 1, si: 2, met: 'n' }, text: '동트기 전 호수처럼 깊은 파랑이 몸을 덮었어요.' },
  { id: 'jade', name: '청록 보석', need: { bl: 2, si: 2, met: 'n' }, text: '움직일 때마다 청록빛이 보석처럼 빛나요.' },
  { id: 'steelmoon', name: '은빛 달', need: { bl: 0, si: 2, met: 'n' }, text: '차분한 은청빛이 달밤의 물처럼 고요해요.' },
  { id: 'copperpot', name: '구리 주전자', need: { met: 'm', si: 2, pig: ['red', 'black', 'orange', 'choco', 'violet'] }, text: '잘 닦은 구리 주전자처럼 따뜻하게 반짝여요.' },
  { id: 'tangerine', name: '귤 한 알', need: { pig: 'orange', si: 0, pat: 'solid' }, text: '겨울날 손에 쥔 귤처럼 동글동글 주황빛이에요.' },
  { id: 'chick', name: '봄 병아리', need: { pig: 'yellow', si: 0, pat: 'solid' }, text: '노란 몸으로 어항을 종종거리며 돌아다녀요.' },
  { id: 'inkstick', name: '먹 한 방울', need: { pig: 'black', si: 0, pat: 'solid' }, text: '맑은 물에 떨어진 먹물처럼 까맣고 차분해요.' },
  // 투명함을 모으는 카드
  { id: 'glassfan', name: '유리 부채', need: { finc: 'cello', tail: 'half' }, text: '비치는 막에 지느러미 살이 부챗살처럼 또렷해요.' },
  { id: 'bubble', name: '비눗방울', need: { body: 'glass', finc: 'cello' }, text: '몸도 지느러미도 비쳐서 금방 날아갈 것 같아요.' },
  // 무늬를 모으는 카드
  { id: 'stardress', name: '별밤 치마', need: { pat: 'star', tail: 'veil' }, text: '길게 늘어진 꼬리까지 반짝이는 비늘이 별처럼 흩어졌어요.' },
  { id: 'bonfire', name: '모닥불', need: { pig: 'orange', si: [0, 1], tail: 'crown' }, text: '갈라진 주황빛 꼬리 끝이 모닥불처럼 일렁여요.' },
  { id: 'fishnet', name: '햇살 그물', need: { scale: 'pine', tail: 'delta' }, text: '비늘 가장자리마다 얕은 물의 햇살 그물이 걸린 것 같아요.' },
  { id: 'ripple', name: '물결 치마', need: { finc: 'blue', tail: 'veil' }, text: '헤엄치면 푸른 꼬리가 물결처럼 넘실거려요.' },
  { id: 'puppy', name: '점박이 강아지', need: { finp: 'dalm', ear: 'd' }, text: '점박이 지느러미에 큰 귀를 팔랑이며 따라다녀요.' },
  { id: 'sprinter', name: '골목 달리기', need: { pat: 'marble', tail: ['plakat', 'hmpk'] }, text: '얼룩덜룩한 몸으로 쏜살같이 헤엄치는 개구쟁이예요.' },
  { id: 'twins', name: '마블 쌍둥이', need: { pat: 'marble', dbl: '2' }, text: '두 갈래 꼬리에 마블 무늬가 저마다 다르게 번졌어요.' },
  // 지느러미를 모으는 카드
  { id: 'redfan', name: '붉은 쥘부채', need: { finc: 'red', finp: 'edge', tail: 'delta' }, text: '붉은 지느러미 끝에 테두리를 곱게 둘렀어요.' },
  { id: 'yellowfly', name: '유채꽃 나비', need: { finc: 'yellow', finp: 'fly' }, text: '노란 나비가 유채꽃밭에 앉은 것 같은 지느러미예요.' },
  { id: 'elephant', name: '아기 코끼리', need: { ear: 'd', dbl: '2' }, text: '코끼리 귀(엘리펀트 이어)라고도 부르는 덤보의 큰 지느러미와 두 갈래 꼬리로 느릿느릿 헤엄쳐요.' },
  // 새 형질을 모으는 카드
  { id: 'king', name: '논두렁 대장', need: { size: 2, tail: ['plakat', 'hmpk'] }, text: '커다란 몸으로 느긋하게 지나가면 물풀이 길을 비켜요.' },
  { id: 'dumpling', name: '찐만두', need: { len: 'short', tone: 'milk' }, text: '짧고 통통한 우윳빛 몸이 막 쪄 낸 만두 같아요.' },
  { id: 'chestnut', name: '알밤', need: { len: 'short', pig: 'choco', si: [0, 1] }, text: '동글동글한 갈색 몸이 가을에 주운 알밤 같아요.' },
  { id: 'peony', name: '모란', need: { tail: 'rose', tone: ['pale', 'milk'] }, text: '겹겹이 주름진 꼬리가 활짝 핀 모란 같아요.' },
  { id: 'inkbrush', name: '먹 붓', need: { tail: 'spade', tone: 'deep' }, text: '끝이 뾰족하게 모인 꼬리가 먹을 머금은 붓 같아요.' },
  { id: 'sunrise', name: '해돋이', need: { tail: 'sun', pig: ['orange', 'yellow'], si: [0, 1] }, text: '반달 꼬리 끝에 햇살이 삐죽삐죽 돋았어요.' },
  { id: 'ladybug', name: '무당벌레', need: { finp: 'dalm', pig: ['red', 'orange'], si: [0, 1] }, text: '붉은 지느러미에 점이 콕콕 박혀 있어요.' },
  { id: 'baektal', name: '하얀 탈', need: { face: 'pie', pig: ['black', 'violet'], si: [0, 1] }, text: '짙은 몸에 하얀 얼굴이 탈춤을 추는 것 같아요.' },
  // 얼굴 모양을 모으는 카드
  { id: 'heron', name: '꼬마 왜가리', need: { snout: 'long', brow: 'dip' }, text: '길고 날렵한 얼굴로 물속을 살피는 모습이 논가의 왜가리 같아요.' },
  { id: 'scholar', name: '훈장님', need: { brow: 'dome', pig: ['black', 'choco'], si: [0, 1] }, text: '둥근 이마를 보면 글을 아주 많이 읽었을 것 같아요.' },
  { id: 'owl', name: '아기 부엉이', need: { eyes: 'big', snout: 'stub' }, text: '짧은 얼굴에 큰 눈으로 무엇이든 신기하게 바라봐요.' },
  // 눈 무늬를 모으는 카드
  { id: 'bean', name: '까만 콩', need: { iris: 'button', pig: 'clear', si: 0 }, text: '하얀 얼굴에 까만 콩 두 알이 콕 박힌 것 같아요.' },
  { id: 'moonring', name: '달무리', need: { iris: 'ring', pig: 'black' }, text: '검은 몸에 밝은 눈테가 밤하늘의 달무리 같아요.' },
  // 실제로 부르는 이름이 있는 색
  { id: 'mustard', name: '머스터드 가스', need: { pig: 'black', si: [0, 1], finc: 'yellow', finp: 'edge' }, text: '어두운 몸에 겨자처럼 노란 지느러미, 그 끝에 가는 검은 테를 둘렀어요.' },
  { id: 'cambodian', name: '캄보디안', need: { pig: 'clear', si: 0, finc: 'red' }, text: '옅은 몸에 붉은 지느러미가 또렷해요.' },
  { id: 'samuraicard', name: '밤의 무사', need: { pat: 'samurai' }, text: '까만 몸의 머리와 등에 은빛 비늘 갑옷을 걸쳤어요.' },
  { id: 'tanchocard', name: '붉은 정수리', need: { pat: 'tancho' }, text: '하얀 몸, 정수리에 붉은 점 하나. 두루미를 닮았어요.' },
  { id: 'platinum', name: '백금 달빛', need: { met: 'm', si: 2, pig: 'clear' }, text: '하얀 비늘이 백금처럼 번쩍여요.' },
  { id: 'goldbar', name: '금빛 비늘', need: { met: 'm', si: 2, pig: 'yellow' }, text: '비늘 한 장 한 장이 금처럼 빛나요.' },
  { id: 'halfplakat', name: '작은 반달', need: { tail: 'hmpk' }, text: '짧은 꼬리를 반달처럼 활짝 펴요.' },
  { id: 'onecolor', name: '한 붓 그림', need: { pat: 'solid', finp: 'solid', finc: 'match', body: 'solid', si: 0, face: ['n', 'mask'] }, text: '머리부터 꼬리 끝까지 다른 색이 하나도 섞이지 않았어요. 보기보다 훨씬 귀해요.' },
  { id: 'bluerim', name: '블루림', need: { pig: 'clear', si: [0, 1], finc: 'blue', finp: 'edge' }, text: '하얀 몸, 지느러미 끝에만 푸른 물이 들었어요. 흰 몸, 푸른 지느러미, 테두리가 모인 모습에 붙인 이름이에요.' },
  { id: 'blacklace', name: '블랙 레이스', need: { pig: 'black', si: [0, 1], finp: 'clear' }, text: '까만 지느러미의 끝이 레이스처럼 맑게 비쳐요.' },
  { id: 'nativecard', name: '논물의 조상', need: { pat: 'native', tail: ['plakat', 'hmpk', 'round'] }, text: '갈색 몸에 청록 비늘 점, 아가미의 붉은 줄. 야생 베타의 모습이에요.' },
  { id: 'grizzlecard', name: '싸락눈', need: { pat: 'grizzle' }, text: '고운 붓으로 턴 듯 밝은 빛이 온몸에 흩어졌어요.' },
  { id: 'roundcard', name: '둥근 부채', need: { tail: 'round' }, text: '꼬리 끝에 모난 곳 없이 동그래요.' },
  { id: 'combcard', name: '참빗 꼬리', need: { tail: 'comb' }, text: '꼬리 끝이 빗살처럼 조금씩 갈라졌어요. 크라운테일과 다른 긴 꼬리 사이에서 나와요.' },
];
