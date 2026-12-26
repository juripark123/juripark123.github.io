// 초록 논 모험의 글. foes의 선택지는 항상 [숨기, 먹이로 달래기, 플레어로 놀라게 하기] 순서다.
const FIELD = {
  hints: {
    item: ['반짝이는 게 보인다.', '풀숲에 무언가 걸려 있다.', '바닥에 뭔가 반쯤 묻혀 있다.', '논두렁 옆에 작은 더미가 있다.', '물살에 무언가 빙글 돈다.'],
    event: ['누군가 흥얼거리는 소리가 난다.', '풀이 바스락거린다.', '작은 발자국이 이어져 있다.', '허수아비가 손짓하는 것 같다.', '어디선가 맛있는 냄새가 난다.'],
    pool: ['물소리가 들린다.', '개구리 소리가 가까워진다.', '벼 사이로 하늘이 비친다.', '발밑의 흙이 촉촉해진다.', '시원한 바람이 불어온다.'],
    wild: ['수면에 작은 거품이 모여 있다.', '물그림자가 살짝 움직인다.', '물풀이 혼자 흔들린다.', '잎 밑에서 빛이 반짝했다.', '동그란 물결이 번진다.'],
    water: ['맑고 깊은 웅덩이가 있다.', '수로가 넓어진다.', '연잎이 빽빽한 물가다.', '발을 담그고 싶은 물이다.', '물속에 낙엽이 고요히 깔려 있다.'],
  },
  events: [
    { id: 'scarecrow', text: '허수아비의 모자가 바람에 날아갈 듯해요.', options: [
      { label: '모자를 눌러 씌운다', text: '모자 속에서 볏짚이 한 줌 떨어졌어요.', item: 'straw' },
      { label: '인사하고 지나간다', text: '허수아비가 바람에 끄덕였어요.' } ] },
    { id: 'farmer', text: '농부 아저씨가 볏단을 나르고 있어요.', options: [
      { label: '함께 나른다', text: '고맙다며 볏짚을 나눠 주었어요.', item: 'straw' },
      { label: '응원한다', text: '아저씨가 손을 흔들었어요.' } ] },
    { id: 'duck', text: '오리 가족이 길을 건너요.', options: [
      { label: '기다린다', text: '오리가 지나간 자리에 반짝이는 돌이 있어요.', item: 'stone' },
      { label: '돌아서 간다', text: '멀리서 꽥꽥 인사 소리가 들려요.' } ] },
    { id: 'log', text: '논도랑에 나뭇가지가 걸려 물이 막혔어요.', options: [
      { label: '나뭇가지를 치운다', text: '물이 졸졸 흐르고, 쓸 만한 유목 조각을 얻었어요.', item: 'wood' },
      { label: '그냥 둔다', text: '누군가 곧 치워 주겠지요.' } ] },
    { id: 'crab', text: '작은 게가 조개를 붙들고 낑낑대요.', options: [
      { label: '구경한다', text: '게가 빈 조개를 남기고 갔어요.', item: 'shell' },
      { label: '길을 비켜 준다', text: '게가 옆걸음으로 총총 사라졌어요.' } ] },
    { id: 'kid', text: '아이가 구슬을 놓쳤다며 두리번거려요.', options: [
      { label: '같이 찾는다', text: '찾아 주니 아이가 여벌 구슬을 하나 주었어요.', item: 'marble' },
      { label: '있을 만한 곳을 알려 준다', text: '아이가 논두렁 쪽으로 달려갔어요.' } ] },
    { id: 'dragonfly', text: '잠자리가 앞서 날며 길을 안내하는 듯해요.', options: [
      { label: '따라간다', text: '잠자리가 앉은 곳에 물풀이 수북해요.', item: 'weed' },
      { label: '가던 길을 간다', text: '잠자리는 하늘로 높이 올라갔어요.' } ] },
    { id: 'tree', text: '물가 나무에서 넓은 잎이 떨어져요.', options: [
      { label: '잘 마른 잎을 줍는다', text: '베타가 좋아할 아몬드잎이에요.', item: 'almond' },
      { label: '그늘에서 쉰다', text: '바람이 시원해서 기분이 좋아졌어요.' } ] },
    { id: 'jar', text: '흙 속에 낡은 그릇 조각이 보여요.', options: [
      { label: '살살 파 본다', text: '옛 문양이 그려진 물건이에요.', item: 'relic' },
      { label: '표시만 해 둔다', text: '박사님에게 알려 주면 좋아할 거예요.' } ] },
    { id: 'rain', text: '갑자기 가랑비가 내려요.', options: [
      { label: '연잎을 우산 삼는다', text: '빗방울 소리를 듣다 보니 비가 그쳤어요.' },
      { label: '빗속을 걷는다', text: '젖은 길에 반짝이는 돌이 드러났어요.', item: 'stone' } ] },
    { id: 'snail', text: '우렁이가 벼 줄기를 아주 천천히 올라가요.', options: [
      { label: '끝까지 지켜본다', text: '한참 보고 있으니 마음이 느긋해졌어요.' },
      { label: '아래를 살펴본다', text: '줄기 밑에서 예쁜 조개를 찾았어요.', item: 'shell' } ] },
    { id: 'bridge', text: '작은 나무다리가 삐걱거려요.', options: [
      { label: '다리 밑을 살핀다', text: '기둥에 유목 조각이 걸려 있었어요.', item: 'wood' },
      { label: '살금살금 건넌다', text: '무사히 건넜어요.' } ] },
  ],
  foes: [
    { id: 'heron', name: '왜가리', text: '긴 다리의 왜가리가 어항을 들여다봐요.', options: [
      { label: '숨기', ok: true, text: '벼 사이에 숨었더니 왜가리가 날아갔어요.' },
      { label: '먹이로 달래기', ok: false, text: '왜가리가 더 가까이 와서, 길을 돌아가기로 했어요.' },
      { label: '플레어로 놀라게 하기', ok: false, text: '화려한 지느러미를 더 구경하려고 해서 돌아갔어요.' } ] },
    { id: 'frog', name: '큰 개구리', text: '큰 개구리가 길 한가운데에 앉아 있어요.', options: [
      { label: '숨기', ok: false, text: '개구리가 비킬 생각이 없어 돌아갔어요.' },
      { label: '먹이로 달래기', ok: true, text: '먹이를 따라 폴짝 뛰어 길이 열렸어요.' },
      { label: '플레어로 놀라게 하기', ok: true, text: '활짝 편 지느러미에 놀라 풀숲으로 뛰어갔어요.' } ] },
    { id: 'flood', name: '불어난 물', text: '갑자기 물이 불어나 물살이 빨라졌어요.', options: [
      { label: '숨기', ok: true, text: '큰 돌 뒤에서 기다리니 물살이 잦아들었어요.' },
      { label: '먹이로 달래기', ok: false, text: '물살은 먹이를 먹지 않아요. 길을 돌아갔어요.' },
      { label: '플레어로 놀라게 하기', ok: false, text: '물살은 놀라지 않아요. 길을 돌아갔어요.' } ] },
  ],
  critters: [
    { id: 'daphnia', name: '물벼룩', where: 'top', text: '콕콕 튀어 다니는 아주 작은 먹이 친구예요.' },
    { id: 'strider', name: '소금쟁이', where: 'top', text: '긴 다리로 물 위를 미끄러져요.' },
    { id: 'duckweed', name: '개구리밥', where: 'top', text: '동글동글한 잎이 물 위에 떠 있어요.' },
    { id: 'tadpole', name: '올챙이', where: 'mid', text: '꼬리를 살랑이며 무리 지어 다녀요.' },
    { id: 'ricefish', name: '송사리', where: 'mid', text: '눈이 동그란 작은 물고기예요.' },
    { id: 'hornwort', name: '붕어마름', where: 'mid', text: '가는 잎이 층층이 난 물풀이에요.' },
    { id: 'shrimp', name: '새우', where: 'floor', text: '눈치가 빨라 다가가면 톡 튀어 달아나요.' },
    { id: 'snail', name: '우렁이', where: 'floor', text: '집을 지고 바닥을 느릿느릿 다녀요.' },
    { id: 'bloodworm', name: '장구벌레', where: 'floor', text: '꿈틀꿈틀 춤추듯 움직여요.' },
    { id: 'treefrog', name: '청개구리', where: 'land', text: '벼 잎에 앉아 볼을 부풀려요.' },
    { id: 'dragonfly', name: '잠자리', where: 'land', text: '얇은 날개가 햇빛에 반짝여요.' },
    { id: 'firefly', name: '반딧불이', where: 'land', text: '밤이 되면 논두렁에 작은 불을 켜요.' },
  ],
};
