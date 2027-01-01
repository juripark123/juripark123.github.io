// 내 캐릭터 꾸미기. Maker.open()은 나중에 바꿀 때, Maker.open({ first: true, done })은 새 게임을 시작할 때
// 고른 것은 Core.S.look에 담는다. 고르지 않은 것은 비워 두고, 비어 있으면 원래 모습이다
const Maker = (() => {
  ICON.dice ||= 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01'; ICON.undo = 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 8';
  const CUTS = [['crew', '스포츠머리'], ['block', '투블럭'], ['part', '옆가르마'], ['short', '짧은 머리'], ['curl', '곱슬머리'], ['bob', '단발'], ['tail', '묶은 머리'], ['braid', '땋은 머리'], ['long', '긴 머리'], ['none', '민머리']], WHO = [[null, '동그란 눈'], ['boy', '진한 눈썹']],   // 성별은 묻지도 적지도 않는다. 얼굴과 머리는 따로 고른다. 'boy'는 예전 저장과 맞추려고 남긴 이름
    base = L => L.who === 'boy' ? 'part' : 'bob';   // base: 머리를 고르지 않았을 때의 모양(hero.js의 wig와 같게)
  // 맨 앞의 null은 원래 그림의 색. 두 번째 값은 보여 줄 색
  const C = {
    skin: ['피부', [[null, '#fad0ac', '복숭아빛'], ['#fbe0cb', 0, '밝은 빛'], ['#e3b083', 0, '꿀빛'], ['#c48e62', 0, '구릿빛'], ['#9a673f', 0, '갈색빛'], ['#7f523a', 0, '짙은 갈색빛']]],
    hair: ['머리색', [[null, '#684630', '밤색'], ['#302b31', 0, '검정'], ['#96603a', 0, '갈색'], ['#d0974a', 0, '꿀색'], ['#a4482f', 0, '붉은 갈색'], ['#b9b3aa', 0, '은색'], ['#4d6c86', 0, '물빛'], ['#c57f8c', 0, '분홍']]],
    vest: ['조끼', [[null, '#809670', '풀빛'], ['#4d7e92', 0, '물빛'], ['#7f659a', 0, '보라'], ['#b0596a', 0, '산딸기'], ['#c98f3f', 0, '귤빛'], ['#5a5f6c', 0, '먹빛'], ['#d9cdb2', 0, '아이보리']]],
    shirt: ['셔츠', [[null, '#ece0c4', '크림'], ['#f7f4ee', 0, '하양'], ['#c3d9de', 0, '하늘'], ['#efc9c0', 0, '연분홍'], ['#d6dcb2', 0, '연두'], ['#8a8f9c', 0, '회색']]],
    scarf: ['스카프', [[null, '#d66452', '빨강'], ['#e0a640', 0, '노랑'], ['#4f9590', 0, '청록'], ['#5877a8', 0, '파랑'], ['#8d6bab', 0, '보라'], ['#efe6d2', 0, '하양']]],
    pants: ['바지', [[null, '#7a563e', '갈색'], ['#50617c', 0, '청바지'], ['#6d7650', 0, '올리브'], ['#4b4a50', 0, '먹빛'], ['#b99c70', 0, '모래'], ['#87505a', 0, '자두']]],
    boots: ['신발', [[null, '#9e6c42', '가죽'], ['#4e4340', 0, '검정'], ['#8f4a3e', 0, '붉은색'], ['#5c7486', 0, '파랑'], ['#c7ab80', 0, '모래']]],
    hat: ['모자 색', [[null, '#e2c07c', '밀짚'], ['#f4ead2', 0, '하양'], ['#b28a5c', 0, '갈색'], ['#a8b48a', 0, '연두'], ['#e8b93e', 0, '노랑'], ['#d98a94', 0, '분홍'], ['#b5524c', 0, '빨강'], ['#5f83a8', 0, '파랑'], ['#565a66', 0, '먹빛']]],
    ribbon: ['모자 리본', [[null, '#d66c58', '빨강'], ['#4d7e92', 0, '물빛'], ['#e0a640', 0, '노랑'], ['#7f659a', 0, '보라'], ['#4b4a50', 0, '먹빛']]],
    pack: ['배낭', [[null, '#967044', '갈색'], ['#6f7f5c', 0, '풀빛'], ['#5c7486', 0, '파랑'], ['#a35a4a', 0, '벽돌'], ['off', 0, '벗기']]] };
  const TABS = [['body', '모습', ['who', 'cut', 'hair', 'skin']], ['wear', '옷', ['wear', 'vest', 'shirt', 'scarf', 'pants', 'boots']], ['item', '소품', ['cap', 'hat', 'ribbon', 'pack']]];
  // 모자 종류와 원래 색 이름. 밀짚모자는 저장에 적지 않는다(cap 없음). 벗기는 off에 적는다
  const CAPS = [['off', '벗기'], [null, '밀짚모자'], ['rain', '비모자', '#f4cd52', '노랑'], ['knit', '털모자', '#d5c0a2', '크림'], ['sailor', '선원 모자', '#eceff2', '하양'], ['beret', '베레모', '#bb4c5e', '산딸기'], ['bucket', '벙거지', '#ceb58e', '모래'], ['flower', '꽃 머리띠', '#f0b8b4', '여러 빛깔']], capRow = L => CAPS.find(c => c[0] === L.cap) || CAPS[1], STRIPE = ['sailor'];   // STRIPE: 밀짚모자 말고 띠 색을 바꿀 수 있는 모자
  const WEARS = [[null, '조끼 차림'], ['rain', '노란 비옷'], ['knit', '뜨개 스웨터'], ['overall', '멜빵바지'], ['sailor', '선원복'], ['coat', '겨울 외투'], ['hanbok', '생활한복']], DYED = ['vest', 'shirt', 'scarf', 'pants', 'boots'];   // 옷 한 벌. 색 고르기는 조끼 차림에서만 쓴다
  const pick = a => a[Math.random() * a.length | 0], isOff = (L, k) => (L.off || []).includes(k);
  const clean = L => { const o = {}; for (const [k, v] of Object.entries(L)) if (v != null && !(k === 'off' && !v.length) && !(k === 'cut' && v === base(L))) o[k] = v; return o; };
  function set(L, k, v) { if (k === 'cap') { L.off = (L.off || []).filter(x => x !== 'hat'); if (v === 'off') { L.off.push('hat'); return; } if ((L.cap || null) === v) return; delete L.hat; delete L.ribbon; }   // 다른 모자를 고르면 그 모자의 원래 색부터
    if (k === 'hat' || k === 'pack') { L.off = (L.off || []).filter(x => x !== k); if (v === 'off') { L.off.push(k); return; } } if (k === 'who' && !L.cut) L.cut = base(L);   // 얼굴을 바꿔도 머리는 그대로
    if (v == null) delete L[k]; else L[k] = v; }
  const has = (L, k, v) => (k === 'hat' || k === 'pack') && isOff(L, k) ? v === 'off' : (L[k] || null) === v;
  function dice(L) { for (const k in C) { const v = pick(C[k][1])[0]; set(L, k, v === 'off' && Math.random() < .6 ? null : v); } { const h = L.hat, r = L.ribbon; set(L, 'cap', Math.random() < .2 ? 'off' : pick(CAPS.slice(1))[0]); if (h) L.hat = h; if (r) L.ribbon = r; } set(L, 'who', pick(WHO)[0]); set(L, 'cut', pick(CUTS)[0]); set(L, 'wear', Math.random() < .5 ? null : pick(WEARS)[0]); }

  function open({ first, done } = {}) {
    const S = Core.S, L = { ...(S.look || {}), off: [...((S.look || {}).off || [])] }; if (L.skin === '#70462f') L.skin = '#7f523a'; let tab = 'body', saved = false; const small = innerHeight < 700, h = innerHeight < 600 ? 122 : small ? 196 : 270, w = Math.min(Math.round(h * 1.02), innerWidth - 164);
    const me = Hero.view({ w, h, tall: h * .8, style: View.style, look: L, act: 'wave' }), acts = ['wave', 'joy', 'peek'];
    const box = el('button', { type: 'button', class: 'me', 'aria-label': '내 캐릭터. 누르면 움직여요', onclick: () => { const n = acts[0]; acts.push(acts.shift()); me.hero.act(n); if (n === 'peek') setTimeout(() => me.hero.doing() === 'peek' && me.hero.act(null), 2600); Sound.tap(); } }, me);
    const tabs = el('div', { class: 'tabs', role: 'tablist' }), list = el('div', { class: 'makes' }), change = (k, v) => { Sound.tap(); set(L, k, v); draw(); };
    const swatches = k => { const own = (k === 'hat' || k === 'ribbon') && L.cap && capRow(L), name = own && k === 'hat' && L.cap === 'flower' ? '꽃 색' : own && k === 'ribbon' ? '모자 띠' : C[k][0], L2 = own ? [k === 'hat' ? [null, own[2], own[3]] : [null, '#425274', '남색'], ...C[k][1].slice(1)] : C[k][1], now = L2.find(o => has(L, k, o[0])); return el('div', { class: 'make' }, el('h3', {}, name, el('small', {}, now ? now[2] : '')), el('div', { class: 'dots' }, L2.map(([v, show, n]) => el('button', { type: 'button', class: v === 'off' ? 'none' : null, style: v === 'off' ? null : `--c:${show || v}`, 'aria-label': `${name} ${n}`, 'aria-pressed': String(has(L, k, v)), onclick: () => change(k, v) }, v === 'off' ? icon('x') : null)))); };
    const wears = () => el('div', { class: 'make' }, el('h3', {}, '옷'), el('div', { class: 'cuts wears' }, WEARS.map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String((L.wear || null) === k), onclick: () => change('wear', k) }, Hero.outfit(k, L, 78, 100, View.style), n))));
    const cuts = () => el('div', { class: 'make' }, el('h3', {}, '머리 모양'), el('div', { class: 'cuts faces' }, CUTS.map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String((L.cut || base(L)) === k), onclick: () => change('cut', k) }, Hero.face(k, L.who, 58, View.style), n))));
    const hats = {}, caps = () => el('div', { class: 'make' }, el('h3', {}, '모자'), el('div', { class: 'cuts faces hats' }, CAPS.map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(isOff(L, 'hat') ? k === 'off' : (L.cap || null) === k), onclick: () => change('cap', k) }, k === 'off' ? icon('x') : hats[k] ||= Hero.hatIcon(k), n))));
    const who = () => el('div', { class: 'make' }, el('h3', {}, '얼굴'), el('div', { class: 'cuts two' }, WHO.map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String((L.who || null) === k), onclick: () => change('who', k) }, Hero.face(L.cut || base(L), k, 64, View.style), n))));
    const draw = () => { tabs.replaceChildren(...TABS.map(([k, n]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === k), onclick: () => { Sound.tap(); tab = k; draw(); p.box.scrollTop = 0; } }, n))); list.replaceChildren(...TABS.find(t => t[0] === tab)[2].filter(k => !((k === 'ribbon' || k === 'hat') && isOff(L, 'hat')) && !(k === 'ribbon' && L.cap && !STRIPE.includes(L.cap)) && !(L.wear && DYED.includes(k))).map(k => k === 'cap' ? caps() : k === 'wear' ? wears() : k === 'cut' ? cuts() : k === 'who' ? who() : swatches(k))); };
    const save = () => { saved = true; const o = clean(L); if (Object.keys(o).length) S.look = o; else delete S.look; if (!first) Core.save(); p.close(); };
    const p = sheet('내 캐릭터', list, { full: true, lock: first, tabs: el('div', { class: 'maker' }, el('div', { class: 'stand' }, el('button', { type: 'button', class: 'side', onclick: () => { for (const k of Object.keys(L)) delete L[k]; Sound.tap(); draw(); } }, icon('undo'), '처음 모습'), box, el('button', { type: 'button', class: 'side', onclick: () => { dice(L); Sound.pop(); me.hero.act('joy'); draw(); } }, icon('dice'), '아무렇게나')), tabs),
      foot: [btn(first ? '이 모습으로 시작하기' : '이 모습으로 하기', save, 'wide')], onclose: () => { if (first) { if (saved) done && done(); return; } if (saved) { toast('새 모습이 마음에 들어요'); if (window.place === 'room') World.room(); else if (window.place === 'village') World.ui(true); } } });
    draw(); return p;
  }
  return { open, dice, clean, C, CUTS };
})();
