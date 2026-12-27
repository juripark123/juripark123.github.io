// 모험에서 구하는 재료 8개와, 제 계절에만 나는 제철 재료 4개(season)
const ITEMS = [
  { id: 'straw', name: '볏짚', text: '논에서 거둬 말린 볏짚이에요. 엮어서 장식을 만들어요.' },
  { id: 'wood', name: '유목 조각', text: '물에 씻겨 반들반들해진 나뭇조각이에요.' },
  { id: 'weed', name: '물풀', text: '싱싱한 초록 물풀 한 줌이에요.' },
  { id: 'almond', name: '아몬드잎', text: '베타가 좋아하는 마른 잎이에요. 물에 띄우면 홍차빛으로 물들어요.' },
  { id: 'stone', name: '반짝이는 돌', text: '햇빛에 대면 반짝여요. 선물로도 좋아요.' },
  { id: 'shell', name: '조개', text: '작고 하얀 조개껍데기예요.' },
  { id: 'marble', name: '유리구슬', text: '누가 잃어버렸을까요? 속에 색 띠가 들어 있어요.' },
  { id: 'relic', name: '옛 물건', text: '물빛이 빛나던 시절의 물건 같아요.' },
  { id: 'blossom', season: 0, name: '벚꽃 가지', text: '봄에만 피는 가지예요. 누구에게 주어도 기뻐해요.' },
  { id: 'berry', season: 1, name: '산딸기', text: '여름 풀숲에서 익은 열매예요. 누구에게 주어도 기뻐해요.' },
  { id: 'mapleaf', season: 2, name: '고운 단풍잎', text: '가을에 가장 붉은 잎이에요. 누구에게 주어도 기뻐해요.' },
  { id: 'frost', season: 3, name: '얼음꽃', text: '겨울 물가에 피는 꽃 모양 얼음이에요. 누구에게 주어도 기뻐해요.' },
];
