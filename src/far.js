// 마을에 놀러 온 외지인. 등불이 켜지고 활기가 오르고 물 건너 동네가 생길수록 더 멀리서, 더 많이 온다. 베타를 달라고 하지 않고 구경만 한다.
// 누가 어디에 서는지는 날과 시간대로 정해져서, 마을에 다시 들어가도 그대로다. 저장: S.far = { 외지인 아이디: 처음 인사한 날 }
const Far = (() => {
  const S = () => Core.S, lit = () => S().lanterns.filter(Boolean).length;
  // 앞에 적은 사람부터 차례로 찾아온다. gift: 처음 인사할 때 주는 고향 선물(재료 하나), say: 그 사람만의 말
  const WHO = [
    { id: 'far1', name: '바닷가에서 온 사진사', gift: 'shell', say: ['물가에 비친 마을이 참 예뻐요. 벌써 열 장이나 찍었어요.', '움직이는 지느러미는 찍기가 어렵네요. 그래서 더 찍고 싶어요.'] },
    { id: 'far2', name: '온천 마을에서 온 부인', gift: 'marble', say: ['공기가 맑아서 하루 더 묵기로 했어요.', '우리 마을은 물이 따뜻하답니다. 베타도 따뜻한 물을 좋아한다지요?'] },
    { id: 'far3', name: '길 위의 악사', gift: 'wood', say: ['물소리에 맞춰 새 노래를 짓고 있어요.', '이 마을은 물소리가 다르네요. 낮고 둥글어요.'] },
    { id: 'far4', name: '이웃 마을 엄마와 아이', gift: 'straw', say: ['아이가 물고기를 보러 가자고 새벽부터 졸랐어요.', '바람개비는 다리 위에서 가장 잘 돌아요!'] },
    { id: 'far5', name: '산 너머 노부부', gift: 'almond', say: ['젊을 때 함께 걷던 길이라오. 나무가 그새 이만큼 자랐구려.', '천천히 걸으니 물속까지 다 보이는구먼.'] },
    { id: 'far6', name: '읍내에서 온 학생', gift: 'weed', say: ['책에서만 보던 베타를 진짜로 보러 왔어요.', '베타는 물 위로 올라와 숨을 쉬기도 한대요. 정말이었어요!'] },
    { id: 'far7', name: '눈 마을에서 온 산지기', gift: 'stone', say: ['산에서만 살다가 이렇게 넓은 논은 처음 보오.', '우리 마을은 봄에도 눈이 남아 있다오.'] },
    { id: 'far8', name: '먼 항구의 선원', gift: 'relic', say: ['지도에 이 마을을 크게 그려 넣었어요.', '바다를 여러 번 건넜지만 이런 물빛은 드물어요.'] }];
  const IDS = WHO.map(w => w.id), SAY = {
    // i는 외지인의 차례. 같은 날 같은 것을 보러 온 두 사람이 똑같은 말을 하지 않게
    lantern: (f, i) => [`등불이 ${lit()}개나 켜졌다는 소문을 듣고 왔어요.`, '밤에 등불 켜진 광장을 꼭 보고 싶었어요.', '우리 동네에서도 이 마을 등불 이야기를 해요.', '등불이 켜지니 물길까지 환하네요.'][i % 4],
    stand: (f, i) => [`진열대에서 ${josa(nameOfFish(f), '을', '를')} 한참 구경했어요. 어쩜 저렇게 고울까요.`, `진열대의 ${josa(nameOfFish(f), '이', '가')} 저를 빤히 보던걸요. 발이 안 떨어져요.`, `${josa(nameOfFish(f), '을', '를')} 보러 먼 길을 왔어요. 오길 잘했네요.`, `${nameOfFish(f)}의 지느러미가 물결 같아요. 한 바퀴만 더 보고 갈래요.`][i % 4],
    show: (f, i) => ['베타 쇼에서 금 리본을 받은 마을이 여기 맞지요?', '금 리본을 받은 베타가 산다고 들었어요. 두근거려요.'][i % 2],
    tea: (f, i) => ['베타 빛깔 유리를 만드는 공방이 유명하다면서요?', '유리 공방 창가가 반짝여서 한참 서 있었어요.'][i % 2], map: (f, i) => ['물 건너 동네까지 둘러보고 오는 길이에요.', '새로 놓인 다리를 건너 봤어요. 물소리가 참 좋아요.'][i % 2], plaza: (f, i) => ['활기찬 마을이라는 말이 정말이네요.', '큰 나무 아래에 앉아 있으니 시간 가는 줄 모르겠어요.'][i % 2] };
  // 마을에서 볼거리가 된 것. 외지인마다 하나씩 보러 온다
  const why = () => { const s = S(); return [lit() && 'lantern', Keep.shown().length && 'stand', Object.keys((s.show || {}).gold || {}).length && 'show', Town.has('tea') && 'tea', Across.has('bridge') && 'map', 'plaza'].filter(Boolean); };
  // 마을이 얼마나 알려졌나(0~8): 활기 2단계와 4단계, 등불 하나마다, 다리, 둘째 해
  const fame = () => (Core.vitality() > 1) + (Core.vitality() > 3) + lit() + (Across.has('bridge') ? 1 : 0) + (Core.year() > 1 ? 1 : 0);
  // 지금 마을에 와 있는 수. 밤에는 둘까지, 비 오는 날은 절반, 쇼나 축제 날은 둘 더
  function count() { let n = fame(); if (!n) return 0; if (Contest.isDay(S().day) || Fair.due()) n += 2; if (Weather.rain()) n = Math.ceil(n / 2); return Math.min(S().slot > 2 ? 2 : 8, n); }
  const hash = (...a) => { let h = 2166136261; for (const c of a.join()) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; };
  const mix = (L, ...k) => L.map(x => [hash(...k, typeof x === 'object' ? x.id || x.join() : x), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const today = () => mix(WHO.slice(0, Math.min(8, fame() + 2)), S().day, 'who').slice(0, count());
  // 지도마다 사람이 설 수 있는 길 [발밑 y, 왼쪽, 오른쪽, 여기서 보러 온 것]과 어귀에서 걸어 들어오는 길. 값은 그림에 대한 비율(world.js의 MAPS와 같다)
  const ZONE = {
    'village-map': [[.762, .29, .44, 'stand'], [.8, .44, .5], [.84, .46, .52], [.55, .335, .39, 'lantern'], [.545, .69, .73, 'lantern'], [.632, .36, .58], [.435, .712, .74, 'map'], [.325, .56, .72], [.36, .69, .73], [.29, .4, .46], [.885, .46, .52]],
    'village-square': [[.8, .33, .4, 'stand'], [.745, .36, .42, 'stand'], [.345, .32, .42], [.335, .56, .74, 'map'], [.46, .37, .41, 'lantern'], [.52, .35, .39], [.68, .42, .56], [.85, .3, .38], [.54, .62, .68, 'lantern'], [.6, .66, .74], [.86, .65, .7]],
    'wide-village': [[.86, .435, .475, 'stand'], [.375, .2, .28], [.385, .262, .3], [.32, .53, .61], [.385, .7, .77], [.53, .625, .67, 'map'], [.6, .3, .37], [.56, .385, .44, 'lantern'], [.56, .59, .65, 'lantern'], [.665, .4, .49], [.945, .55, .6], [.945, .74, .84, 'map'], [.94, .4, .45]] }, MOST = { 'village-map': 6, 'village-square': 5, 'wide-village': 8 };
  const ROAD = { 'village-map': [[.515, .87], [.485, .8], [.46, .745], [.475, .69], [.415, .635]], 'village-square': [[.68, .84], [.635, .76], [.59, .7], [.575, .655]], 'wide-village': [[.655, .925], [.6, .86], [.585, .78], [.565, .73], [.607, .605]] };
  let came = '';   // 이번 시간대에 걸어 들어오는 모습을 이미 보였나
  const cross = (a, b, m = 3) => a[0] < b[1] + m && a[1] > b[0] - m && a[2] < b[3] + m && a[3] > b[2] - m;
  // 마을에 들어올 때 한 번. busy는 비켜야 할 네모들 [왼쪽, 오른쪽, 위, 아래](이름표, 아래 단추, 주민, 주인공, 떨어진 물건)
  function arrive(lay, scene, tall, busy, wave) {
    const L = today(); if (!L.length || !ZONE[scene.art]) return []; const s = S(), { W, map: M } = scene, Y = y => Math.round(M.y + y * M.h), R = why(), out = [], used = [...busy];
    const near = tall * .27, body = (x, y, w = 0) => [x - near - w, x + near + w, y - tall, y], free = (x, y, w) => { const b = body(x, y, w); return !used.some(u => cross(b, u)); };
    // 길에서 비어 있는 곳을 찾는다. 서성이는 폭은 좌우 8픽셀쯤
    const seat = (z, id) => { const y = Y(z[0]), l = z[1] * W, r = z[2] * W, m = Math.floor((r - l) / 5) + 1, k = hash(s.day, s.slot, id) % m; for (let i = 0; i < m; i++) { const x = l + (i * 7 + k) % m * 5; if (free(x, y, 5)) return { x, y, home: x, lo: x - 8, hi: x + 8 }; } return null; };
    const spots = mix(ZONE[scene.art], s.day, s.slot, 'at'); let n = 0;
    for (const w of L.slice(0, MOST[scene.art])) {
      const see = R[(hash(s.day, w.id, 'why')) % R.length], key = s.day + '-' + s.slot, road = ROAD[scene.art].map(([x, y]) => [x * W, Y(y)]), end = road[road.length - 1];
      let f = null; if (!n++ && s.slot < 3 && free(end[0], end[1], 5)) { const at = { lo: end[0] - 8, hi: end[0] + 8, home: end[0] }; f = came === key ? { ...at, x: end[0], y: end[1], a: 1 } : { ...at, x: road[0][0], y: road[0][1], road: road.slice(1), a: 0 }; came = key; used.push(body(...end, 5)); }
      else { for (const z of [...spots.filter(z => z[3] === see), ...spots]) if (f = seat(z, w.id)) { f.a = 1; f.see = z[3] === see ? see : ''; break; } if (!f) continue; used.push(body(f.x, f.y, 6)); }
      Object.assign(f, w, { why: see, tall, t: 1 + hash(w.id, s.slot) % 40 / 10, pop: 1.5 + n * 1.7, dir: hash(w.id, s.day) & 1 ? 1 : -1, step: 0 }); if (f.see) f.dir = -1;
      f.b = el('button', { class: 'spot', 'aria-label': `${w.name} 만나기`, style: `width:36px;height:${tall}px;top:${f.y - tall}px;left:${f.x - 18}px`, onclick: () => { Sound.tap(); f.stop = 1; wave(); talk(f); } }); lay.append(f.b); out.push(f);
    } return out;
  }
  const pics = {}, icon1 = k => { const key = `${View.style}-${k}`, im = pics[key] ||= Object.assign(new Image(), { src: `art/ui/${key}.webp` }); return im.naturalWidth ? im : null; };
  // 머리 위에 잠깐 뜨는 그림: 무엇을 보러 왔는지
  function bubble(g, f) {
    const im = icon1(f.id === 'far3' && f.pop % 2 < 1 ? 'music' : f.why); if (!im) return; const k = Math.min(1, f.up / .25, (2.2 - f.up) / .25), r = Math.max(9, f.tall * .3) * Math.max(0, k), x = f.x, y = f.y - f.tall - r - 3; if (r < 1) return; 
    g.save(); const w = r * 1.9, h = w * im.naturalHeight / im.naturalWidth; g.imageSmoothingEnabled = true; g.drawImage(im, x - w / 2, y - h / 2, w, h); g.restore();
  }
  // 한 장마다: 걸어 들어오고, 서성이고, 가끔 한 사람만 머리 위에 그림을 띄운다
  function draw(g, L, dt) {
    for (const f of L) {
      if (f.a < 1) f.a = Math.min(1, f.a + dt * 1.6); const v = f.tall * .62;
      if (f.stop) f.step = 0; else if (f.road) { const [X, Y] = f.road[0], dx = X - f.x, dy = Y - f.y, d = Math.hypot(dx, dy), go = v * dt; if (Math.abs(dx) > 1) f.dir = Math.sign(dx); f.step += dt * 7; if (d <= go) { f.x = X; f.y = Y; f.road.shift(); if (!f.road.length) { f.road = null; f.step = 0; } } else { f.x += dx / d * go; f.y += dy / d * go; } f.b.style.top = f.y - f.tall + 'px'; }
      else { f.t -= dt; if (f.t < 0) { f.t = 2.5 + Math.random() * 5; f.go = Math.random() < .55 ? f.lo + Math.random() * (f.hi - f.lo) : null; if (f.go == null && !f.see) f.dir *= -1; } if (f.go != null) { const d = f.go - f.x; if (Math.abs(d) < 1.5) { f.go = null; f.step = 0; if (f.see) f.dir = -1; } else { f.dir = Math.sign(d); f.x += f.dir * v * .75 * dt; f.step += dt * 6; } } }
      f.b.style.left = f.x - 18 + 'px'; g.save(); g.globalAlpha = f.a; World.put(g, f.id, f.x, f.y + 2, f.tall, f.step, f.dir); g.restore();
    }
    const up = L.find(f => f.up > 0); if (up) { up.up += dt; if (up.up < 2.2) bubble(g, up); else { up.up = 0; up.pop = 6 + Math.random() * 9; } } else for (const f of L) if (!f.road && (f.pop -= dt) < 0) { f.up = .01; break; }
  }
  function talk(f) {
    const s = S(), M = s.far = s.far || {}, first = !M[f.id], n = hash(s.day, f.id, 'say'), k = f.why === 'stand' && !Keep.shown().length ? 'plaza' : f.why, fish = Keep.shown(), line = first || n % 3 === 0 ? SAY[k](fish[n % (fish.length || 1)], IDS.indexOf(f.id)) : f.say[(n >>> 3) % f.say.length], it = ITEMS.find(i => i.id === f.gift);
    if (first) { M[f.id] = s.day; Core.give(f.gift, 1); Core.save(); Sound.good(); }
    return sheet(f.name, [World.portrait(f.id, line), first ? el('p', { class: 'center' }, '고향에서 가져온 선물을 주었어요') : null, first ? el('div', { class: 'tiles c3 mid' }, Easy.loot(World.pic(f.gift, 60, 'item'), it.name, '+1')) : null], { onclose: () => { f.stop = 0; } });
  }
  return { IDS, WHO, fame, count, today, arrive, draw, talk, ZONE, ROAD };
})();
