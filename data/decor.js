// use는 베타가 그 장식에서 하는 놀이(src/behavior.js의 TOYS)
// 어항 장식. 사는 것은 price, 만드는 것은 craft가 있고 나머지는 null이다.
// cat 서랍 칸, size 처음 놓을 때 크기(화면 너비 기준), sway 물결에 흔들리는 정도, ledge 위에 다른 것을 올릴 자리 [반너비, 높이], glow 빛나는 자리, base 'top'은 수면에 매달고 'side'는 옆벽에 붙인다
const DECOR = [
  { id: 'fern', name: '고사리 수초', cat: 'plant', size: 0.38, use: 'weave', sway: 0.5, price: 30, craft: null, mood: ['green'], text: '잎이 잘게 갈라진 푹신한 수초예요.' },
  { id: 'vallis', name: '긴 수초', cat: 'plant', size: 0.6, use: 'weave', sway: 1, price: 40, craft: null, mood: ['green', 'cool'], text: '수면까지 길게 자라 하늘하늘 흔들려요.' },
  { id: 'lily', name: '연잎', cat: 'plant', size: 0.5, use: 'rest', pad: [.26, .72], sway: 0.6, price: 50, craft: null, mood: ['green', 'light'], text: '베타가 올라앉아 쉬기 좋은 둥근 잎이에요.' },
  { id: 'moss', name: '이끼 공', cat: 'plant', size: 0.24, use: 'push', nose: [.5, .5], ledge: [.18, .96], price: null, craft: { weed: 2 }, mood: ['green'], text: '물풀을 동글동글 뭉쳐 만든 초록 공이에요.' },
  { id: 'pebble', name: '자갈 더미', cat: 'stone', size: 0.3, use: 'peck', price: 30, craft: null, mood: ['cool'], text: '매끈한 자갈을 소복이 쌓았어요.' },
  { id: 'bigrock', name: '큰 돌', cat: 'stone', size: 0.5, use: 'around', ledge: [.25, .7], price: 80, craft: null, mood: ['dark', 'cool'], text: '뒤에 숨기 좋은 듬직한 돌이에요.' },
  { id: 'arch', name: '돌 아치', cat: 'stone', size: 0.55, use: 'gate', ledge: [.2, .7], price: null, craft: { stone: 2, shell: 1 }, mood: ['cool'], text: '베타가 드나들며 놀 수 있는 돌문이에요.' },
  { id: 'drift', name: '유목', cat: 'wood', size: 0.6, use: 'around', ledge: [.16, .36], price: 90, craft: null, mood: ['dark', 'warm'], text: '물길을 오래 떠다닌 나뭇가지예요.' },
  { id: 'maple', name: '단풍잎 유목', cat: 'wood', size: 0.6, use: 'around', ledge: [.12, .36], price: 150, craft: null, mood: ['warm'], text: '유목 끝에 붉은 단풍잎이 달려 있어요.' },
  { id: 'stump', name: '그루터기', cat: 'wood', size: 0.4, use: 'in', ledge: [.24, .93], price: null, craft: { wood: 2, weed: 1 }, mood: ['dark', 'green'], text: '이끼 낀 작은 나무 밑동이에요.' },
  { id: 'pot', name: '항아리', cat: 'home', size: 0.42, use: 'in', ledge: [.15, .8], price: 100, craft: null, mood: ['warm', 'dark'], text: '옆으로 누운 항아리 속은 아늑한 잠자리예요.' },
  { id: 'house', name: '작은 집', cat: 'home', size: 0.5, use: 'cave', ledge: [.2, .92], price: 200, craft: null, mood: ['warm', 'light'], text: '창문까지 달린 베타의 집이에요.' },
  { id: 'lantern', name: '물등불', cat: 'home', size: 0.4, use: 'glow', glow: [0, -0.55], price: null, craft: { marble: 1, straw: 1, stone: 1 }, mood: ['light', 'warm'], text: '물속을 은은하게 밝히는 작은 등불이에요.' },
  { id: 'shellbed', name: '조개 장식', cat: 'deco', size: 0.32, use: 'peck', price: null, craft: { shell: 2, stone: 1 }, mood: ['light', 'cool'], text: '하얀 조개를 바닥에 예쁘게 늘어놓았어요.' },
  { id: 'glass', name: '유리구슬 장식', cat: 'deco', size: 0.28, use: 'mirror', price: null, craft: { marble: 2, stone: 1 }, mood: ['light', 'cool'], text: '빛을 받으면 구슬마다 작은 무지개가 생겨요.' },
  { id: 'nest', name: '볏짚 둥지', cat: 'wood', size: 0.36, use: 'in', ledge: [.24, .6], price: null, craft: { straw: 2, almond: 1 }, mood: ['warm'], text: '포근한 볏짚에 아몬드잎을 덮었어요.' },
  { id: 'bridge', name: '작은 다리', cat: 'wood', size: 0.5, use: 'gate', ledge: [.2, .38], price: null, craft: { wood: 2, relic: 1 }, mood: ['dark'], text: '옛 마을의 다리를 본떠 만들었어요.' },
  { id: 'anubias', name: '넓은잎 수초', cat: 'plant', size: 0.38, use: 'rest', pad: [.12, .74], sway: 0.35, price: 45, craft: null, mood: ['green'], text: '잎이 두툼해서 베타가 기대어 쉬기 좋아요.' },
  { id: 'redleaf', name: '붉은 수초', cat: 'plant', size: 0.46, use: 'weave', sway: 0.6, price: 70, craft: null, mood: ['warm', 'green'], text: '줄기마다 붉은 잎이 촘촘히 달려요.' },
  { id: 'grass', name: '잔디 수초', cat: 'plant', size: 0.42, use: 'peck', sway: 0.2, price: 40, craft: null, mood: ['green'], text: '앞쪽 바닥에 깔면 작은 풀밭이 돼요.' },
  { id: 'duckweed', name: '개구리밥', cat: 'plant', size: 0.5, use: 'shade', base: 'top', price: 35, craft: null, mood: ['green', 'light'], text: '물 위에 떠서 잔잔한 그늘을 만들어요.' },
  { id: 'leafbed', name: '잎사귀 침대', cat: 'home', size: 0.32, use: 'rest', pad: [.35, .5], base: 'side', bed: 1, price: 60, craft: null, mood: ['green', 'light'], text: '옆벽에 붙이는 베타 전용 낮잠 자리예요.' },
  { id: 'seiryu', name: '푸른 돌산', cat: 'stone', size: 0.55, use: 'around', price: 130, craft: null, mood: ['cool', 'dark'], text: '세워 두면 어항에 산이 하나 생겨요.' },
  { id: 'cairn', name: '소원 돌탑', cat: 'stone', size: 0.38, use: 'around', ledge: [.1, .98], price: null, craft: { stone: 3 }, mood: ['cool', 'dark'], text: '하나씩 올리며 소원을 빌었대요.' },
  { id: 'bonsai', name: '이끼 나무', cat: 'wood', size: 0.62, use: 'weave', ledge: [.16, .97], price: 190, craft: null, mood: ['green', 'dark'], text: '유목에 이끼를 얹어 만든 물속 나무예요.' },
  { id: 'cup', name: '이 빠진 찻잔', cat: 'home', size: 0.34, use: 'in', ledge: [.2, .7], price: 55, craft: null, mood: ['light', 'warm'], text: '버려진 찻잔도 베타에게는 멋진 방이에요.' },
  { id: 'pavilion', name: '물속 정자', cat: 'home', size: 0.56, use: 'gate', ledge: [.2, .2], price: 220, craft: null, mood: ['warm', 'dark'], text: '옛 물가 마을 사람들이 쉬던 정자를 본떴어요.' },
  { id: 'boat', name: '가라앉은 나룻배', cat: 'home', size: 0.56, use: 'in', ledge: [.26, .4], price: null, craft: { wood: 3, relic: 1 }, mood: ['dark', 'cool'], text: '오래전 물길을 오가던 작은 배예요.' },
  { id: 'shroom', name: '물빛 버섯', cat: 'deco', size: 0.34, use: 'glow', glow: [0, -.55], tint: '120,220,255', price: null, craft: { marble: 1, almond: 1 }, mood: ['cool', 'light'], text: '밤이 되면 푸르스름하게 빛나요.' },
  { id: 'sign', name: '이름 팻말', cat: 'deco', size: 0.36, use: 'push', nose: [.46, .35], price: 50, craft: null, mood: ['warm'], text: '이 어항에 사는 베타의 이름이 적혀요.' },
  { id: 'stars', name: '별 조명줄', cat: 'deco', size: 0.62, use: 'glow', base: 'top', glow: [0, -.22], price: 110, craft: null, mood: ['light', 'warm'], text: '작은 별이 줄줄이 달려 밤에 반짝여요.' },
  { id: 'bell', name: '유리 풍경', cat: 'deco', size: 0.26, use: 'push', nose: [.2, .42], base: 'top', sway: .7, price: null, craft: { marble: 1, shell: 1 }, mood: ['light', 'cool'], text: '물결이 지나갈 때마다 살랑살랑 흔들려요.' },
  { id: 'bond', name: '하트 조약돌', cat: 'deco', size: .24, use: 'push', nose: [.4, .4], price: null, craft: null, mood: ['warm', 'light'], text: '베타가 물어다 준 것처럼 꼭 닮은 하트 모양 돌이에요. 아주 친해진 사이에만 생겨요.' },
  // cart: 떠돌이 상인만 파는 값. 그림은 src/rare.js
  { id: 'pearl', name: '달빛 진주', cat: 'deco', size: .24, use: 'mirror', price: null, craft: null, cart: 380, mood: ['light', 'cool'], text: '달이 뜬 호수에서 건졌다는 커다란 진주예요.' },
  { id: 'chime', name: '황금 방울', cat: 'deco', size: .3, use: 'push', nose: [.4, .4], price: null, craft: null, cart: 260, mood: ['warm', 'light'], text: '먼 마을 축제에서 쓰던 방울이에요.' },
  { id: 'starbit', name: '별 조각', cat: 'deco', size: .28, use: 'glow', glow: [0, -.5], price: null, craft: null, cart: 420, mood: ['light', 'warm'], text: '산 너머에 떨어진 별이라고 상인이 우겨요.' },
  { id: 'ring', name: '황금 고리', cat: 'deco', size: .5, use: 'gate', price: null, craft: null, cart: 340, mood: ['warm'], text: '베타가 쏙 지나다니는 커다란 고리예요.' },
  { id: 'glowbox', name: '꽃빛 등', cat: 'home', size: .34, use: 'glow', glow: [0, -.5], price: null, craft: null, cart: 300, mood: ['warm', 'light'], text: '꽃물 들인 종이로 만든 등이에요. 물에 젖지 않아요.' },
  { id: 'minifount', name: '물고기 분수', cat: 'stone', size: .46, use: 'around', price: null, craft: null, cart: 480, mood: ['cool', 'dark'], text: '옛 도시의 분수를 작게 본떴어요.' },
  { id: 'toyball', name: '알록달록 공', cat: 'deco', size: .24, use: 'push', nose: [.5, .5], price: null, craft: null, cart: 220, mood: ['light', 'warm'], text: '코로 톡톡 밀며 놀아요.' },
  { id: 'crown', name: '축제 왕관', cat: 'deco', size: 0.24, use: 'mirror', price: null, craft: null, mood: ['light', 'warm'], text: '등불 축제의 주인공에게만 주는 왕관이에요.' },
];

// 베타가 안으로 들어가는 장식. mouth는 옆으로 난 입구, bowl은 위로 열린 그릇의 앉을 자리(장식 그림의 너비와 높이에 대한 비율), deep은 안에서 보이는 크기, side는 옆모습으로 앉는 것
const DECOR_IN = {
  pot: { mouth: [.79, .42], seat: .42, deep: .64 }, cup: { bowl: [.4, .04], deep: .9 }, boat: { bowl: [.5, .3], deep: .72, side: 1 }, nest: { bowl: [.5, .14], deep: .92 }, stump: { bowl: [.5, .0], deep: .74 },
  pavilion: { through: .62, deep: .62 }, bridge: { through: .22, deep: .7 }, ring: { through: .5, deep: .62 },
};

// 바닥재와 물빛. 한 번 구하면 모든 어항에서 쓴다. act가 있으면 그 막이 열릴 때 생긴다
const TANK_FLOORS = [
  { id: '', name: '강모래', price: 0 }, { id: 'white', name: '흰 모래', price: 0 }, { id: 'soil', name: '수초 흙', price: 50 }, { id: 'black', name: '검은 자갈', price: 60 },
  { id: 'pink', name: '산호 모래', price: 80 }, { id: 'pebble', name: '알록 조약돌', price: 90 }, { id: 'grass', name: '이끼 융단', price: 120 },
];
// 뒤 유리에 붙이는 배경지. 그림은 src/decorate.js의 POSTER와 FILM. id가 비면 방이 비쳐 보인다
const TANK_WATERS = [
  { id: '', name: '맑은 유리', price: 0 }, { id: 'hill', name: '물풀 언덕', price: 0 }, { id: 'clear', name: '맑은 물', price: 0 }, { id: 'blue', name: '파란 필름', price: 30 }, { id: 'black', name: '검은 필름', price: 30 },
  { id: 'dusk', name: '노을 물', price: 70 }, { id: 'deep', name: '깊은 물', price: 90 }, { id: 'rock', name: '이끼 돌벽', price: 100 }, { id: 'jungle', name: '수초 숲', price: 100 }, { id: 'bloom', name: '벚꽃 연못', price: 110 }, { id: 'forest', name: '숲속 물길', price: 110 },
  { id: 'root', name: '나무뿌리', price: 120 }, { id: 'coral', name: '산호 바위', price: 120 }, { id: 'marsh', name: '노을 들판', price: 120 }, { id: 'lake', name: '달밤 호수', price: 140 }, { id: 'field', name: '초록 논', price: 0, act: 3 }, { id: 'canal', name: '옛 물길', price: 0, act: 4 },
];
// 어항 위에 다는 조명
const TANK_LIGHTS = [{ id: '', name: '없음', price: 0 }, { id: 'white', name: '맑은 등', price: 60 }, { id: 'warm', name: '따뜻한 등', price: 60 }, { id: 'rose', name: '노을 등', price: 90 }, { id: 'moon', name: '달빛 등', price: 90 }];
// 장식을 알맞게 놓으면 나타나는 풍경. hint는 찾기 전에 보인다. 조건은 src/decorate.js의 FOUND
const TANK_SCENES = [
  { id: 'garden', name: '비밀 물풀 정원', hint: '수초를 다섯 포기 넘게 심으면 무엇이 될까요?' },
  { id: 'valley', name: '이끼 낀 골짜기', hint: '돌이 셋, 그리고 이끼 공이 하나.' },
  { id: 'autumn', name: '물속의 가을', hint: '단풍잎 유목에게 어울리는 물빛이 있어요.' },
  { id: 'hamlet', name: '물속 작은 마을', hint: '집과 다리, 그리고 밤길을 비출 것.' },
  { id: 'treasure', name: '보물이 쏟아진 바닥', hint: '반짝이는 것 두 가지를 가까이 모아 봐요.' },
  { id: 'nap', name: '낮잠 자는 자리', hint: '들어가 쉴 곳 양옆을 수초로 가려 주세요.' },
  { id: 'pond', name: '연꽃 핀 연못', hint: '연잎은 혼자보다 둘이 좋아요.' },
  { id: 'gate', name: '돌문 너머 숲', hint: '돌 아치 바로 뒤에 수초를 심어 봐요.' },
  { id: 'tower', name: '아슬아슬 물속 탑', hint: '올리고, 그 위에 또 올려 봐요.' },
  { id: 'night', name: '등불 켜진 밤', hint: '물등불은 밤에 더 예뻐요.' },
  { id: 'throne', name: '왕의 자리', hint: '왕관은 바닥보다 높은 곳이 어울려요.' },
  { id: 'mirror', name: '마주 보는 정원', hint: '같은 장식 둘을 양옆에 똑같이 놓아 봐요.' },
];
// 처음 놓았을 때 한 번 들려주는 진짜 베타 이야기. 맞추지 않아도 손해는 없다. at은 장식 id나 서랍 칸
// 참고: RSPCA Australia(kb.rspca.org.au, How should I care for my Siamese fighting fish), Aquarium Co-Op(Betta fish enrichment)
const TANK_FACTS = [
  { at: 'leafbed', text: '진짜 베타도 물 위 가까운 잎 침대에서 쉬어요' }, { at: 'duckweed', text: '진짜 수컷은 물에 뜬 풀 밑에 거품집을 짓기도 해요' }, { at: 'lily', text: '진짜 베타도 물 위 가까운 넓은 잎에서 곧잘 쉬어요' }, { at: 'nest', text: '진짜 베타는 가라앉은 아몬드잎을 요리조리 살펴봐요' }, { at: 'pebble', text: '긴 지느러미에는 매끈한 돌이 좋아요' },
  { at: 'plant', text: '진짜 베타도 수초 사이에 숨고 쉬는 걸 좋아해요' }, { at: 'home', text: '진짜 베타도 동굴 같은 곳을 드나들며 놀아요' }, { at: 'wood', text: '유목은 모서리를 다듬어 주면 지느러미가 안 다쳐요' },
];

// 장식 그림 모음(art/flow/wc-decor.webp, px-decor.webp)에서의 자리: [왼쪽, 위, 너비, 높이, 그릴 너비, 그릴 높이]. 그릴 크기는 100이 장식 하나. waters는 그림이 있는 물빛
const DECOR_ART = {"posters":["rock","root","jungle","coral"],"wc":{"vallis":[0,0,232,398,74.6,128.0],"maple":[234,0,398,375,108.0,101.8],"pavilion":[634,0,371,365,116.0,114.1],"drift":[1007,0,398,359,108.0,97.4],"bonsai":[0,400,400,351,118.0,103.5],"lily":[402,400,291,332,103.4,118.0],"seiryu":[695,400,365,310,108.0,91.7],"redleaf":[1062,400,289,305,109.9,116.0],"house":[0,753,332,296,108.0,96.3],"lantern":[334,753,191,265,80.7,112.0],"arch":[527,753,365,256,108.0,75.7],"stump":[894,753,265,254,108.0,103.5],"cairn":[1161,753,212,252,90.9,108.0],"bigrock":[0,1051,332,248,108.0,80.7],"boat":[334,1051,371,237,108.0,69.0],"fern":[707,1051,252,231,108.0,99.0],"shroom":[961,1051,180,225,86.4,108.0],"sign":[1143,1051,202,225,97.0,108.0],"pot":[0,1301,278,215,108.0,83.5],"anubias":[280,1301,252,211,108.0,90.4],"bridge":[534,1301,332,207,108.0,67.3],"nest":[868,1301,239,193,108.0,87.2],"bell":[1109,1301,63,172,41.0,112.0],"cup":[1174,1301,225,170,108.0,81.6],"shellbed":[0,1518,212,161,108.0,82.0],"moss":[214,1518,159,151,108.0,102.6],"stars":[375,1518,398,140,132.0,46.4],"glass":[775,1518,186,138,108.0,80.1],"grass":[963,1518,278,128,130.0,59.9],"leafbed":[1243,1518,212,125,108.0,63.7],"crown":[0,1681,159,121,108.0,82.2],"duckweed":[161,1681,332,118,132.0,46.9],"pebble":[495,1681,199,97,108.0,52.6]},"px":{"vallis":[0,0,90,152,75.8,128.0],"bonsai":[92,0,145,128,118.0,104.2],"pavilion":[239,0,129,127,116.0,114.2],"maple":[370,0,128,121,108.0,102.1],"lily":[0,154,104,117,104.9,118.0],"drift":[106,154,128,116,108.0,97.9],"redleaf":[236,154,101,106,110.5,116.0],"seiryu":[339,154,118,101,108.0,92.4],"house":[0,273,107,96,108.0,96.9],"lantern":[109,273,65,89,81.8,112.0],"arch":[176,273,118,83,108.0,76.0],"stump":[296,273,86,83,108.0,104.2],"cairn":[384,273,69,82,90.9,108.0],"bigrock":[0,371,107,81,108.0,81.8],"boat":[109,371,120,77,108.0,69.3],"fern":[231,371,82,76,108.0,100.1],"shroom":[315,371,60,74,87.6,108.0],"sign":[377,371,67,74,97.8,108.0],"pot":[0,454,90,70,108.0,84.0],"anubias":[92,454,82,69,108.0,90.9],"bridge":[176,454,107,67,108.0,67.6],"nest":[285,454,78,63,108.0,87.2],"bell":[365,454,23,59,43.7,112.0],"cup":[390,454,74,56,108.0,81.7],"stars":[0,526,156,56,132.0,47.4],"shellbed":[158,526,69,53,108.0,83.0],"grass":[229,526,108,51,130.0,61.4],"moss":[339,526,53,50,108.0,101.9],"duckweed":[0,584,131,48,132.0,48.4],"glass":[133,584,61,46,108.0,81.4],"crown":[196,584,53,41,108.0,83.5],"leafbed":[251,584,69,41,108.0,64.2],"pebble":[322,584,65,33,108.0,54.8]}};
