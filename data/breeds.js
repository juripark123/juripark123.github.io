// 품종 카드. need는 Genes.traits() 결과와 견준다. 배열이면 그중 하나면 된다.
// star는 카드의 별이자 그 모습인 베타의 등급이다: 1 보통, 2 드묾, 3 희귀, 4 전설 (genes.js의 near). 실제 가게 값과 쇼 기준서를 보고 정했다. 까닭: compare/값기준/결정.md
// 카드마다 형질을 두 가지 넘게 적는다. 하나로는 카드가 되지 않는다(사용자 12-28)
// 새 카드는 맨 끝에 더한다. 카드마다 받는 장식이 차례로 정해져 있다
const BREEDS = [
  // 기획서 6장의 5장
  { id: 'dragonscale', name: '용의 비늘', star: 3, need: { pat: 'dragon', tail: 'half' }, text: '반달처럼 펼친 꼬리에 단단해 보이는 큰 비늘이 반짝여요.' },
  { id: 'redcrown', name: '붉은 왕관', star: 2, need: { pig: 'red', si: 0, tail: 'crown' }, text: '붉은 몸에 왕관처럼 뾰족뾰족한 꼬리를 가졌어요.' },
  { id: 'butterflygent', name: '나비 신사', star: 2, need: { pig: 'black', si: [0, 1], finp: 'fly' }, text: '까만 옷에 나비 날개 같은 지느러미를 두른 멋쟁이예요.' },
  { id: 'cloudear', name: '구름 귀', star: 3, need: { pig: 'clear', si: 0, ear: 'd' }, text: '하얀 귀지느러미가 작은 구름처럼 팔랑거려요.' },
  { id: 'nishikigoi', name: '비단잉어', star: 3, need: { pat: 'koi', tail: ['plakat', 'hmpk'] }, text: '짧고 야무진 꼬리에 비단잉어 같은 얼룩이 고와요.' },
  // 색을 모으는 카드
  { id: 'dawnlake', name: '새벽 호수', star: 1, need: { bl: 1, si: 2, met: 'n' }, text: '동트기 전 호수처럼 깊은 파랑이 몸을 덮었어요.' },
  { id: 'jade', name: '청록 보석', star: 1, need: { bl: 2, si: 2, met: 'n' }, text: '움직일 때마다 청록빛이 보석처럼 빛나요.' },
  { id: 'steelmoon', name: '은빛 달', star: 1, need: { bl: 0, si: 2, met: 'n' }, text: '차분한 은청빛이 달밤의 물처럼 고요해요.' },
  { id: 'copperpot', name: '구리 주전자', star: 2, need: { met: 'm', si: 2, pig: ['red', 'black', 'orange', 'choco', 'violet'] }, text: '잘 닦은 구리 주전자처럼 따뜻하게 반짝여요.' },
  { id: 'tangerine', name: '귤 한 알', star: 2, need: { pig: 'orange', si: 0, pat: 'solid' }, text: '겨울날 손에 쥔 귤처럼 동글동글 주황빛이에요.' },
  { id: 'chick', name: '봄 병아리', star: 2, need: { pig: 'yellow', si: 0, pat: 'solid' }, text: '노란 몸으로 어항을 종종거리며 돌아다녀요.' },
  { id: 'inkstick', name: '먹 한 방울', star: 2, need: { pig: 'black', si: 0, pat: 'solid' }, text: '맑은 물에 떨어진 먹물처럼 까맣고 차분해요.' },
  // 투명함을 모으는 카드
  { id: 'glassfan', name: '유리 부채', star: 2, need: { finc: 'cello', tail: 'half' }, text: '비치는 막에 지느러미 살이 부챗살처럼 또렷해요.' },
  { id: 'bubble', name: '비눗방울', star: 1, need: { body: 'glass', finc: 'cello' }, text: '몸도 지느러미도 비쳐서 금방 날아갈 것 같아요.' },
  // 무늬를 모으는 카드
  { id: 'stardress', name: '별밤 치마', star: 2, need: { pat: 'star', tail: 'veil' }, text: '길게 늘어진 꼬리까지 반짝이는 비늘이 별처럼 흩어졌어요.' },
  { id: 'bonfire', name: '모닥불', star: 1, need: { pig: 'orange', si: [0, 1], tail: 'crown' }, text: '갈라진 주황빛 꼬리 끝이 모닥불처럼 일렁여요.' },
  { id: 'fishnet', name: '햇살 그물', star: 1, need: { scale: 'pine', tail: 'delta' }, text: '비늘 가장자리마다 얕은 물의 햇살 그물이 걸린 것 같아요.' },
  { id: 'ripple', name: '물결 치마', star: 1, need: { finc: 'blue', tail: 'veil' }, text: '헤엄치면 푸른 꼬리가 물결처럼 넘실거려요.' },
  { id: 'puppy', name: '점박이 강아지', star: 2, need: { finp: 'dalm', ear: 'd' }, text: '점박이 지느러미에 큰 귀를 팔랑이며 따라다녀요.' },
  { id: 'sprinter', name: '골목 달리기', star: 2, need: { pat: 'marble', tail: ['plakat', 'hmpk'] }, text: '얼룩덜룩한 몸으로 쏜살같이 헤엄치는 개구쟁이예요.' },
  { id: 'twins', name: '마블 쌍둥이', star: 2, need: { pat: 'marble', dbl: '2' }, text: '두 갈래 꼬리에 마블 무늬가 저마다 다르게 번졌어요.' },
  // 지느러미를 모으는 카드
  { id: 'redfan', name: '붉은 쥘부채', star: 1, need: { finc: 'red', finp: 'edge', tail: 'delta' }, text: '붉은 지느러미 끝에 테두리를 곱게 둘렀어요.' },
  { id: 'yellowfly', name: '유채꽃 나비', star: 2, need: { finc: 'yellow', finp: 'fly' }, text: '노란 나비가 유채꽃밭에 앉은 것 같은 지느러미예요.' },
  { id: 'elephant', name: '아기 코끼리', star: 2, need: { ear: 'd', dbl: '2' }, text: '코끼리 귀처럼 큰 가슴지느러미와 두 갈래 꼬리로 느릿느릿 헤엄쳐요.' },
  // 새 형질을 모으는 카드
  { id: 'king', name: '논두렁 대장', star: 3, need: { size: 'G', tail: ['plakat', 'hmpk'] }, text: '커다란 몸으로 느긋하게 지나가면 물풀이 길을 비켜요.' },
  { id: 'dumpling', name: '찐만두', star: 1, need: { len: 'short', tone: 'milk' }, text: '짧고 통통한 우윳빛 몸이 막 쪄 낸 만두 같아요.' },
  { id: 'chestnut', name: '알밤', star: 1, need: { len: 'short', pig: 'choco', si: [0, 1] }, text: '동글동글한 갈색 몸이 가을에 주운 알밤 같아요.' },
  { id: 'peony', name: '모란', star: 3, need: { tail: 'rose', tone: ['pale', 'milk'] }, text: '겹겹이 주름진 꼬리가 활짝 핀 모란 같아요.' },
  { id: 'inkbrush', name: '먹 붓', star: 1, need: { tail: 'spade', tone: 'deep' }, text: '끝이 뾰족하게 모인 꼬리가 먹을 머금은 붓 같아요.' },
  { id: 'sunrise', name: '해돋이', star: 1, need: { tail: 'sun', pig: ['orange', 'yellow'], si: [0, 1] }, text: '반달 꼬리 끝에 햇살이 삐죽삐죽 돋았어요.' },
  { id: 'ladybug', name: '무당벌레', star: 2, need: { finp: 'dalm', pig: ['red', 'orange'], si: [0, 1] }, text: '붉은 지느러미에 점이 콕콕 박혀 있어요.' },
  { id: 'baektal', name: '하얀 탈', star: 1, need: { face: 'pie', pig: ['black', 'violet'], si: [0, 1] }, text: '짙은 몸에 하얀 얼굴이 탈춤을 추는 것 같아요.' },
  // 얼굴 모양을 모으는 카드
  { id: 'heron', name: '꼬마 왜가리', star: 1, need: { snout: 'long', brow: 'dip' }, text: '길고 날렵한 얼굴로 물속을 살피는 모습이 논가의 왜가리 같아요.' },
  { id: 'scholar', name: '훈장님', star: 1, need: { brow: 'dome', pig: ['black', 'choco'], si: [0, 1] }, text: '둥근 이마를 보면 글을 아주 많이 읽었을 것 같아요.' },
  { id: 'owl', name: '아기 부엉이', star: 1, need: { eyes: 'big', snout: 'stub' }, text: '짧은 얼굴에 큰 눈으로 무엇이든 신기하게 바라봐요.' },
  // 눈 무늬를 모으는 카드
  { id: 'bean', name: '까만 콩', star: 1, need: { iris: 'button', pig: 'clear', si: 0 }, text: '하얀 얼굴에 까만 콩 두 알이 콕 박힌 것 같아요.' },
  { id: 'moonring', name: '달무리', star: 1, need: { iris: ['ring', 'gold', 'blue'], pig: 'black' }, text: '검은 몸에 밝은 눈테가 밤하늘의 달무리 같아요.' },
  // 실제로 부르는 이름이 있는 색
  { id: 'mustard', name: '머스터드 가스', star: 3, need: { pig: 'black', si: [1, 2], met: 'n', finc: 'yellow', finp: 'edge' }, text: '푸르게 빛나는 짙은 몸에 겨자처럼 노란 지느러미, 그 끝에 가는 검은 테를 둘렀어요.' },
  { id: 'cambodian', name: '캄보디안', star: 2, need: { pig: 'clear', si: 0, finc: 'red' }, text: '옅은 몸에 붉은 지느러미가 또렷해요.' },
  { id: 'samuraicard', name: '밤의 무사', star: 3, need: { pat: 'samurai', tail: ['plakat', 'hmpk'] }, text: '까만 몸의 머리와 등에 은빛 비늘 갑옷. 짧은 꼬리가 날렵해요.' },
  { id: 'tanchocard', name: '붉은 정수리', star: 3, need: { pat: 'tancho', tail: ['half', 'hmpk'] }, text: '하얀 몸, 정수리에 붉은 점 하나. 꼬리를 펴면 날개 편 두루미 같아요.' },
  { id: 'platinum', name: '백금 달빛', star: 4, need: { met: 'm', si: 2, pig: 'clear' }, text: '하얀 비늘이 백금처럼 번쩍여요.' },
  { id: 'goldbar', name: '금빛 비늘', star: 4, need: { met: 'm', si: 2, pig: 'yellow' }, text: '비늘 한 장 한 장이 금처럼 빛나요.' },
  { id: 'halfplakat', name: '작은 반달', star: 1, need: { tail: 'hmpk', pat: 'solid' }, text: '짧은 꼬리를 작은 반달처럼 활짝 펴요.' },
  { id: 'onecolor', name: '한 붓 그림', star: 2, need: { pat: 'solid', finp: 'solid', finc: 'match', body: 'solid', si: 0, face: ['n', 'mask'] }, text: '머리부터 꼬리 끝까지 다른 색이 하나도 섞이지 않았어요.' },
  { id: 'bluerim', name: '블루림', star: 3, need: { pig: 'clear', si: [0, 1], finc: 'blue', finp: 'edge' }, text: '하얀 몸, 지느러미 끝에만 푸른 물이 들었어요. 유전자가 아니라 이 모습을 부르는 이름이에요.' },
  { id: 'blacklace', name: '블랙 레이스', star: 2, need: { pig: 'black', si: [0, 1], finp: 'clear' }, text: '까만 지느러미의 끝이 레이스처럼 맑게 비쳐요.' },
  { id: 'nativecard', name: '논물의 조상', star: 1, need: { pat: 'native', tail: ['plakat', 'hmpk', 'round'] }, text: '갈색 몸에 청록 비늘 점, 아가미의 붉은 줄. 야생 베타를 닮은 모습이에요.' },
  { id: 'grizzlecard', name: '싸락눈', star: 2, need: { pat: 'grizzle', finp: 'solid' }, text: '고운 붓으로 턴 듯 밝은 빛이 온몸에 흩어졌어요.' },
  { id: 'roundcard', name: '둥근 부채', star: 1, need: { tail: 'round', finp: 'solid' }, text: '무늬 없는 꼬리가 모난 곳 없이 동그래요.' },
  { id: 'combcard', name: '참빗 꼬리', star: 1, need: { tail: 'comb', pat: 'solid' }, text: '무늬 없는 몸에 꼬리 끝이 빗살처럼 갈라졌어요. 크라운테일과 다른 긴 꼬리 사이에서 나와요.' },
  // 실제로 사고파는 이름난 품종
  { id: 'flagn', name: '타이 플래그', star: 4, need: { bl: [0, 1], si: 2, met: 'n', pat: 'solid', finp: 'flag', finc: ['match', 'blue'] }, text: '파란 몸에 하양, 빨강 띠를 차례로 둘렀어요. 태국 국기를 닮은 이름난 베타예요.' },
  { id: 'redgal', name: '레드 갤럭시', star: 4, need: { pat: 'star', pig: 'red', si: 0 }, text: '붉은 몸 위로 반짝이는 비늘이 은하수처럼 흩어졌어요.' },
  { id: 'nemo', name: '니모', star: 3, need: { pat: 'koi', pig: 'orange', si: 0 }, text: '주황, 빨강, 검정이 어우러진 코이예요. 흰동가리가 떠올라요.' },
  { id: 'dragbi', name: '드래곤 바이컬러', star: 3, need: { pat: 'dragon', finc: ['red', 'yellow', 'black'], finp: 'solid' }, text: '은빛 비늘 갑옷과 또렷이 다른 색 지느러미가 멋져요.' },
  { id: 'giant', name: '자이언트', star: 3, need: { size: 'G', pat: 'solid' }, text: '무늬 없이 말끔한 몸이 보통 베타보다 훌쩍 커요.' },
  { id: 'rose', name: '로즈테일', star: 3, need: { tail: 'rose', pat: 'solid' }, text: '무늬 없는 몸에 지느러미 살이 장미 꽃잎처럼 겹쳐요.' },
  { id: 'opaque', name: '오페크 화이트', star: 3, need: { pig: 'clear', tone: 'milk', si: 0, pat: 'solid', finc: ['match', 'white'] }, text: '우유를 풀어 놓은 듯 온몸이 뽀얀 흰색이에요.' },
  { id: 'lav', name: '라벤더', star: 3, need: { pig: 'violet', si: [0, 1], pat: 'solid', finc: 'match' }, text: '좀처럼 보기 힘든 연한 보랏빛이 온몸에 감돌아요.' },
  { id: 'superred', name: '슈퍼레드', star: 2, need: { pig: 'red', si: 0, pat: 'solid', finc: ['match', 'red'], finp: 'solid' }, text: '몸도 지느러미도 고르게 새빨개요.' },
  { id: 'orchid', name: '블랙 오키드', star: 2, need: { pig: ['black', 'melano'], si: 1, pat: 'solid', finc: 'match', finp: 'ray' }, text: '검은 지느러미 살 사이로 푸른 줄이 난초 꽃잎처럼 비쳐요.' },
  { id: 'redfly', name: '레드 버터플라이', star: 2, need: { pig: 'red', si: 0, pat: 'solid', finp: 'fly', finc: ['match', 'red'] }, text: '붉은 지느러미 끝에 하얀 띠를 나비 날개처럼 둘렀어요.' },
  { id: 'pinecard', name: '파인애플', star: 2, need: { scale: 'pine', pig: 'yellow', si: 0, pat: 'solid' }, text: '노란 비늘마다 어두운 테가 있어 파인애플 껍질 같아요.' },
  { id: 'chococard', name: '초콜릿', star: 2, need: { pig: 'choco', si: 0, pat: 'solid', finc: 'yellow' }, text: '갈색 몸에 노란 지느러미. 달콤한 이름이 붙은 베타예요.' },
  { id: 'dumbo', name: '덤보 하프문', star: 2, need: { ear: 'd', tail: 'half' }, text: '귀처럼 큰 가슴지느러미를 팔랑이고, 꼬리는 반달처럼 펴요.' },
  { id: 'dbl', name: '더블 하프문', star: 1, need: { dbl: '2', tail: 'half' }, text: '두 갈래로 나뉜 꼬리를 펴면 커다란 반달이 돼요.' },
  { id: 'halfcard', name: '하프문', star: 1, need: { tail: 'half', pat: 'solid' }, text: '꼬리를 활짝 펴면 커다란 반달이 떠올라요.' },
  // 실제로 불리는 품종 이름들. 생김새의 근거와 사진 자리는 compare/값기준/결정.md
  { id: 'hellboy', name: '헬보이', star: 3, need: { pig: 'red', si: 0, pat: 'solid', finp: ['ray', 'edge'], finc: ['match', 'red'], tail: ['plakat', 'hmpk'] }, text: '온몸이 핏빛처럼 붉어요. 얼굴이나 지느러미 끝이 까맣게 그을린 아이도 있어요.' },
  { id: 'blackstar', name: '블랙스타', star: 4, need: { pat: 'star', pig: ['black', 'melano'], si: [0, 1], finc: ['match', 'black', 'red'] }, text: '까만 몸에 빛나는 비늘이 별처럼 콕콕 박혔어요.' },
  { id: 'nebula', name: '별구름', star: 4, need: { pat: 'star', pig: ['black', 'melano'], si: [0, 1] }, dust: 1, text: '큰 비늘 별 사이로 아주 잔 별이 구름처럼 가득해요.' },
  { id: 'avatar', name: '아바타', star: 4, need: { pat: 'star', pig: ['black', 'melano'], si: [0, 1], finc: 'blue' }, text: '까만 몸에 푸른 비늘, 푸른 지느러미가 신비로워요.' },
  { id: 'rgg', name: '붉은 금별', star: 4, need: { pat: 'star', pig: 'red', si: [0, 1], met: 'm' }, text: '붉은 몸에 금빛 비늘이 별처럼 박혔어요.' },
  { id: 'ygg', name: '노란 금별', star: 4, need: { pat: 'star', pig: 'yellow', met: 'm' }, text: '노란 몸에 희고 금빛 나는 비늘이 별처럼 박혔어요.' },
  { id: 'mamba', name: '블랙맘바', star: 3, need: { pig: ['black', 'melano'], si: 0, pat: 'solid', finp: 'ray', finc: 'match' }, text: '새까만 몸에 하얀 비늘이 점점이 박히고, 꼬리에 흰 줄기가 뻗어요.' },
  { id: 'vampire', name: '뱀파이어', star: 3, need: { pig: ['black', 'melano', 'choco'], si: 0, pat: ['solid', 'star'], finc: 'red' }, text: '어두운 몸에 피처럼 붉은 망토 같은 지느러미를 둘렀어요.' },
  { id: 'candy', name: '캔디', star: 3, need: { pat: ['koi', 'marble'], finp: 'patch' }, text: '몸도 지느러미도 알록달록해요. 사탕 봉지를 쏟은 것 같아요.' },
  { id: 'fancy', name: '팬시', star: 2, need: { pat: 'marble', si: [1, 2], finc: ['blue', 'red', 'yellow'] }, text: '한 몸에 세 가지 넘는 색이 어우러졌어요.' },
  { id: 'tiger', name: '타이거', star: 2, need: { pat: ['koi', 'marble'], pig: ['yellow', 'orange'], si: 0 }, text: '노랗거나 주황인 몸에 까만 얼룩이 호랑이를 떠올리게 해요.' },
  { id: 'redcopper', name: '레드 코퍼', star: 4, need: { pat: 'dragon', met: 'm', finc: 'red' }, text: '구릿빛 비늘 갑옷 아래로 붉은 지느러미가 펼쳐져요.' },
  { id: 'coppermustard', name: '코퍼 머스터드', star: 3, need: { met: 'm', si: 2, pig: ['black', 'melano', 'choco'], finc: 'yellow' }, text: '구릿빛 몸에 겨자처럼 노란 지느러미가 어울려요.' },
  { id: 'meteor', name: '메테오', star: 3, need: { pig: ['clear', 'yellow'], si: 0, pat: 'solid', finp: 'dalm', finc: ['match', 'cello'] }, text: '희거나 금빛인 밝은 몸, 지느러미에 붉은 점이 별똥별처럼 튀었어요.' },
  { id: 'dalmatian', name: '달마시안', star: 3, need: { pig: 'orange', si: [0, 1], pat: 'solid', finp: 'dalm', finc: ['match', 'cello'] }, text: '주황 지느러미에 붉은 점이 살을 따라 길쭉하게 흩어졌어요.' },
  { id: 'armageddon', name: '아마겟돈', star: 4, need: { pig: ['black', 'melano', 'choco', 'violet', 'yellow'], si: [1, 2], pat: 'solid', finc: 'yellow', finp: 'patch' }, text: '푸르게 빛나는 몸, 노란 지느러미에 붉은 불꽃이 튀어요.' },
  { id: 'devil', name: '데블', star: 4, need: { pig: ['black', 'melano'], si: 0, pat: 'solid', finc: 'red', finp: 'edge' }, text: '까만 몸의 비늘이 쇠처럼 번득이고, 붉은 지느러미 끝도 새까매요.' },
  { id: 'monster', name: '몬스터', star: 3, need: { face: 'pie', si: 2, pig: ['black', 'melano'], pat: 'solid' }, text: '빛나는 짙은 몸에 얼굴만 하얘요. 다른 물고기의 머리 같아요.' },
  // 판매 사이트에 나오는 품종. 근거: compare/새카드후보/후보.md
  { id: 'salamander', name: '샐러맨더', star: 4, need: { pig: 'violet', si: [0, 1], pat: 'solid', finc: 'red', finp: 'fly' }, text: '보랏빛 몸에 붉은 지느러미, 그 끝에는 하얀 띠를 둘렀어요.' },
  { id: 'panda', name: '판다', star: 3, need: { pat: 'marble', pig: 'clear', si: 0, finc: ['match', 'black', 'white'] }, text: '하얀 몸에 까만 얼룩이 큼직큼직, 영락없는 판다예요.' },
  { id: 'superblack', name: '슈퍼블랙', star: 3, need: { pig: 'melano', si: 0, pat: 'solid', finc: ['match', 'black'], finp: 'solid' }, text: '머리부터 지느러미 끝까지 빛을 삼킨 듯 새까매요.' },
  { id: 'dumbolav', name: '덤보 라벤더', star: 3, need: { pig: 'violet', si: [0, 1], ear: 'd' }, text: '보랏빛 몸에 귀처럼 큰 가슴지느러미를 팔랑여요.' },
  { id: 'giantkoi', name: '자이언트 코이', star: 4, need: { size: 'G', pat: 'koi' }, text: '커다란 몸에 비단잉어 얼룩. 정말 잉어로 착각하겠어요.' },
  { id: 'bluefly', name: '블루 버터플라이', star: 2, need: { pig: ['black', 'melano'], bl: 1, si: 2, met: 'n', pat: 'solid', finp: 'fly', finc: ['match', 'blue'] }, text: '푸른 지느러미 끝에 하얀 띠를 나비 날개처럼 둘렀어요.' },
];
// 카드에 적히지 않은 희귀 형질을 더 지녔을 때 분양 값에 더하는 코인. 태어나기 어려운 만큼 많이, 얼굴과 눈처럼 개성인 것은 뺀다
const EXTRA = {
  size: { G: 60 }, tail: { rose: 40, spade: 20, hmpk: 10 }, pat: { dragon: 40, samurai: 40, star: 30, tancho: 30, grizzle: 20, koi: 10 }, pig: { melano: 60, violet: 30, choco: 20 }, iris: { albino: 60, odd: 40, blue: 10, speckB: 10, speckG: 10 },
  len: { short: 30 }, finp: { flag: 30, dalm: 20, patch: 10 }, scale: { pine: 20 }, finc: { cello: 20 }, met: { m: 20 }, dbl: { 2: 10 }, ear: { d: 10 }, tone: { milk: 10 } };
// 겹치면 서로를 가려 안 예쁜 짝. [무늬들, 자리, 형질들]. 값이 싼 쪽의 덤은 치지 않고 CLASH_COIN만큼 더 뺀다. 등급은 그대로 둔다
// 코이나 마블에 색 조각은 캔디처럼 사람들이 좋아하는 모습이라 넣지 않는다. 그려 본 그림은 compare/값기준/겹침-*.png
const CLASH_COIN = 20, CLASH = [
  [['dragon', 'samurai', 'tancho', 'star'], 'scale', ['pine']],
  [['tancho'], 'face', ['pie']],
  [['tancho', 'samurai', 'grizzle'], 'finp', ['patch']],
  [['tancho', 'koi', 'marble', 'dragon', 'star', 'grizzle'], 'finp', ['flag']],
  [['tancho', 'koi', 'marble', 'star', 'grizzle'], 'finp', ['dalm']],
];
