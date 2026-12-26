// 먹이와 영양제 목록. real은 자료로 확인한 실제 이야기, game은 게임 속 효과
// glow 윤기, vigor 활력(한 끼를 그 먹이로 채웠을 때), fill 한 입에 차는 배, n 한 번 톡 할 때 떨어지는 수, like 성격마다 좋아할 확률의 무게
const FOODS = [
  { id: 'pellet', name: '베타 사료', kind: 'pellet', n: 1, fill: 1, glow: 0, vigor: 0, free: 1, like: { calm: 2, glut: 1 }, move: '물에 떠 있다가 천천히 가라앉아요', real: '실제로도 전용 사료가 베타의 주식이에요.', game: '언제나 배불리 먹어요.' },
  { id: 'worm', name: '실지렁이', kind: 'worm', n: 1, fill: .7, glow: .4, vigor: .8, gift: 1, like: { glut: 4, brave: 2 }, move: '바닥에 뭉쳐서 살랑거려요. 여러 번 뜯어 먹어요', real: '실제로는 기생충이 묻어 있을 수 있어서 깨끗한 것이나 얼린 것을 골라요.', game: '활력이 잘 올라요. 게임에서는 늘 헹궈서 줘요.' },
  { id: 'brine', name: '브라인쉬림프', kind: 'naup', n: 7, fill: .34, glow: .8, vigor: .4, price: 90, box: '부화병', like: { curious: 3, shy: 2, calm: 1 }, move: '작은 주황 점들이 톡톡 헤엄쳐요. 한입에 여럿 먹어요', real: '실제로 알을 소금물에 넣으면 하루쯤 뒤에 깨어나요. 치어에게도 많이 줘요.', game: '부화병을 한 번 사면 매일 새로 깨어나요. 윤기가 잘 올라요.' },
  { id: 'blood', name: '깔따구 애벌레', kind: 'blood', n: 1, fill: 1, glow: .5, vigor: .5, price: 120, box: '냉동 한 상자', like: { brave: 3, glut: 2 }, move: '붉은 몸이 빙글 돌며 내려와요', real: '흔히 짱구벌레라고 불러요. 실제로는 주식보다 간식이에요.', game: '윤기와 활력이 고르게 올라요.' },
  { id: 'daphnia', name: '물벼룩', kind: 'flea', n: 2, fill: .6, glow: .4, vigor: .8, trip: 1, like: { curious: 3, brave: 2 }, move: '콕콕 튀어서 쫓는 재미가 있어요', real: '실제로 베타에게 주는 작은 물속 동물이에요.', game: '초록 논에서 떠 오면 집에서 저절로 늘어나요. 활력이 잘 올라요.' },
  { id: 'mosq', name: '장구벌레', kind: 'mosq', n: 1, fill: 1, glow: .8, vigor: .6, trip: 1, like: { shy: 3, calm: 2, curious: 1 }, move: '수면에 매달려 있다가 꿈틀 내려가요', real: '모기의 애벌레예요. 야생 베타도 물에 사는 작은 벌레를 먹어요.', game: '초록 논에서 떠 오면 계속 줄 수 있어요. 윤기가 잘 올라요.' },
];
const SUPPS = [
  { id: 'vita', name: '비타민', color: '#e9a83a', glow: 0, vigor: .6, love: 0, gift: 1, real: '실제로 사료의 비타민은 오래 두거나 물에 닿으면 줄어들어요.', game: '활력이 더 올라요. 오르는 정도는 게임 속 효과예요.' },
  { id: 'lacto', name: '유산균', color: '#f1e6ea', glow: .3, vigor: .3, love: 0, gut: 1, price: 80, real: '베타는 변비가 흔한 물고기예요. 유산균은 베타가 더 잘 컸다는 실험도, 뚜렷한 효과가 없었다는 실험도 있어요. 변비가 줄었다는 실험은 찾지 못했어요.', game: '먹이면 사흘 동안 속이 편해요. 윤기와 활력도 조금 올라요. 게임 속 효과예요.' },
  { id: 'spiru', name: '스피루리나', color: '#3f8f6a', glow: .6, vigor: 0, love: 0, price: 150, real: '베타에게 먹여 색이 더 좋아졌다는 실험이 있어요. 알맞은 양은 실험마다 달랐어요.', game: '윤기가 더 올라요. 오르는 정도는 게임 속 효과예요.' },
  { id: 'garlic', name: '마늘즙', color: '#cdbf9a', glow: 0, vigor: 0, love: 1, price: 120, real: '다른 물고기의 실험은 있지만, 베타가 더 잘 먹는다는 근거는 찾지 못했어요.', game: '친밀도가 1 더 올라요. 게임 속 효과예요.' },
];
// 치어는 이 두 가지만 먹는다. react는 먹이 반응(0~1, 게임 값)
const FRYFOODS = [
  { id: 'fryfood', name: '치어용 사료', react: .6, free: 1, text: '구하기 쉽지만 가만히 떠 있어서 덜 쫓아요.' },
  { id: 'brine', name: '브라인쉬림프', react: .95, text: '꼬물꼬물 움직여서 치어들이 잘 쫓아 먹어요.' },
];
