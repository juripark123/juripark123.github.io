// 마을 활기. 다섯 단계마다 마을에 무엇이 늘고 무엇이 좋아지는지 보여 준다. 규칙은 core.js의 vitality
const Vital = (() => {
  const S = () => Core.S, NEED = [0, 20, 50, 90, 140], level = () => Core.vitality();
  // 그림(활기 장식), 보이는 것, 좋아지는 것. 좋아지는 것은 daily.js, keep.js, rare.js, core.js가 쓴다
  const STEP = [null, null, { art: ['pot', 'flowers'], see: '꽃이 피어요', get: '마을에 떨어진 물건 +1', ic: 'bag' }, { art: ['barrel', 'flowers'], see: '꽃이 더 많아져요', get: '가게 손님마다 +3코인', ic: 'stand' }, { art: ['bunting', 'bench'], see: '깃발이 걸려요', get: '떠돌이 상인의 희귀한 물건 +1', ic: 'star' }, { art: ['koi', 'arch'], see: '잉어 깃발과 꽃문이 서요', get: '부탁마다 +10코인', ic: 'note' }];
  const sheetOf = {}; function art(id, n = 52) {
    const st = View.style, [x, y, w, h] = World.BLOOM[st][id], k = n / Math.max(w, h), c = el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px`, 'aria-hidden': 'true' }), im = sheetOf[st] ||= Object.assign(new Image(), { src: `art/flow/${st}-bloom.webp` });
    const go = () => { const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h, n - w * k, 2 * n - h * k * 2, w * k * 2, h * k * 2); }; if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true }); return c;
  }
  const next = () => level() < 5 ? level() + 1 : 0, part = () => { const n = level(); return n > 4 ? 1 : (S().vital - NEED[n - 1]) / (NEED[n] - NEED[n - 1]); };
  // 활기 막대. 누르면 단계마다 무엇이 달라지는지 보인다
  const bar = () => el('button', { type: 'button', class: 'vital', 'aria-label': `마을 활기 ${level()}단계. 눌러서 알아보기`, onclick: () => { Sound.tap(); open(); } }, pict('plaza'), el('span', { class: 'grow vin' }, el('span', { class: 'row' }, el('b', {}, `마을 활기 ${level()}`), el('span', { class: 'meter grow' }, el('i', { style: `width:${Math.round(part() * 100)}%` }))), next() ? el('small', {}, `다음 : ${STEP[next()].get}`) : el('small', {}, '가장 활기찬 마을이에요')), icon('right'));
  const card = (n, cls = '', mark) => el('div', { class: 'note step ' + cls }, el('b', { class: 'num' }, n), el('div', { class: 'arts' }, STEP[n].art.map(a => art(a))), el('div', { class: 'grow' }, el('span', {}, STEP[n].see), el('b', { class: 'gain1' }, pict(STEP[n].ic), el('span', {}, STEP[n].get))), mark || null);
  function open() { const v = level(); sheet('마을 활기', [bar0(), el('p', { class: 'center' }, '마을이 활기찰수록 좋은 일이 늘어요'), [2, 3, 4, 5].map(n => card(n, v >= n ? 'got' : n === v + 1 ? 'next' : 'far', v >= n ? icon('check') : null)), v < 5 ? el('p', { class: 'muted center', style: 'text-wrap:balance' }, '올리는 법 : 부탁 들어주기, 마을 가꾸기, 재료 기부, 새 등불') : null], { ic: 'plaza' }); }
  const bar0 = () => el('div', { class: 'row', role: 'img', 'aria-label': `마을 활기 ${level()}단계` }, el('b', {}, `활기 ${level()}`), el('span', { class: 'meter grow' }, el('i', { style: `width:${Math.round(part() * 100)}%` })));
  // 단계가 올랐으면 한 번 알린다. 예전 저장은 지금 단계부터 센다
  function check() { const s = S(), v = level(); if (s.vseen == null) { s.vseen = v; return false; } if (v <= s.vseen) return false; const from = s.vseen + 1; s.vseen = v; Core.save(); Sound.big(); sheet('마을이 더 활기차졌어요', Array.from({ length: v - from + 1 }, (_, i) => card(from + i, 'got')), { ic: 'plaza', tap: 1, onclose: () => { if (window.place === 'village' && !sheets.length) World.village(); } }); return true; }
  // 광장: 재료를 보태 활기를 올린다
  function give() {
    const s = S(), p = sheet('마을에 재료 기부하기', [], { ic: 'plaza' }), draw = () => {
      const L = ITEMS.filter(i => s.mats[i.id]), n = next(), need = n ? Math.ceil((NEED[n - 1] - s.vital) / 2) : 0;
      p.fill(bar0(), n ? [el('p', { class: 'center' }, `재료를 눌러 ${need}개 더 기부하면`), card(n, 'next')] : el('p', { class: 'center' }, '마을이 가장 활기차요. 남는 재료는 잡화점에 팔 수 있어요.'),
        n && L.length ? el('div', { class: 'tiles gives' }, L.map(i => Easy.tile(World.pic(i.id, 52, 'item'), i.name, () => { Core.give(i.id, -1); s.vital += 2; Core.save(); Sound.pop(); draw(); check(); }, { badge: s.mats[i.id], full: `${i.name} ${s.mats[i.id]}개. 하나 기부하기` }))) : n ? el('p', { class: 'center' }, '재료는 모험에서 주워 와요.') : null);
    }; if (s.vseen == null) check(); draw();
  }
  return { NEED, STEP, level, bar, open, check, give };
})();
