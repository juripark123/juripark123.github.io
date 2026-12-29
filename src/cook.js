// 젤리 먹이: 주방에서 재료 둘을 굳혀 만든다. 실제로도 갈아 둔 먹이를 젤라틴이나 한천으로 굳혀서 젤리 먹이를 만드는 집이 있다(플로리다대 FA097)
// 재료 둘의 짝을 찾아 요리책 열두 가지를 채운다. 여덟은 베타의 간식, 넷은 이웃과 나눠 먹는 제철 젤리. 하루 한 접시만 나눈다. 안 만들어도 잃는 것은 없다
// S.annex.cook = { n: { 번호: 남은 접시 }, got: { 번호: 처음 만든 날 }, bad: { '재료+재료': 1 (모둠 젤리가 되는 짝) }, day: 접시를 나눈 날, egg: 다음 배에 더할 새끼 수, star: 별 젤리를 먹은 날, all: 다 채운 날 }
const Cook = (() => {
  // ---------- 규칙 (화면 없이도 돈다. test/cook.test.js) ----------
  // mix: 재료 둘(차례 상관없음), clue: 아직 모를 때 보이는 재료 하나와 나머지의 귀띔, tint: 냄비의 빛깔
  const LIST = [
    { name: '노을 새우 젤리', mix: ['brine', 'spiru'], clue: '초록 가루', glow: 1.6, text: '윤기가 올라요', tint: '#f08a5c' },
    { name: '마늘 지렁이 젤리', mix: ['worm', 'garlic'], clue: '냄새가 솔솔 나는 즙', love: 2, text: '친밀도가 2 올라요', tint: '#ead9b4' },
    { name: '붉은 힘 젤리', mix: ['blood', 'vita'], clue: '노란 영양제', vigor: 1.6, text: '활력이 올라요', tint: '#c2333c' },
    { name: '톡톡 물벼룩 젤리', mix: ['daphnia', 'lacto'], clue: '속이 편해지는 하얀 가루', gut: 1, text: '사흘 동안 속이 편해요', tint: '#a8d8b8' },
    { name: '홍차빛 젤리', mix: ['mosq', 'almond'], clue: '물을 물들이는 마른 잎', calm: 1, text: '지친 아이가 기운을 차려요', tint: '#a8602a' },
    { name: '두 빛 젤리', mix: ['brine', 'daphnia'], clue: '모험에서 떠 오는, 톡톡 튀는 먹이', glow: .9, vigor: .9, text: '윤기와 활력이 함께 올라요', tint: '#f3b063' },
    { name: '든든 젤리', mix: ['worm', 'blood'], clue: '붉은 애벌레', egg: 2, text: '다음 교배에서 고를 새끼가 둘 늘어요', tint: '#7d1f2c' },
    { name: '별 젤리', mix: ['spiru', 'vita'], clue: '노란 영양제', star: 1, text: '오늘 베타 쇼에서 지느러미를 더 오래 펴요', tint: '#8fae3c' },
    { name: '벚꽃 젤리', mix: ['blossom', 'blossom'], season: 0, tint: '#f6d3dc' }, { name: '산딸기 젤리', mix: ['berry', 'berry'], season: 1, tint: '#cf2f4a' }, { name: '단풍 젤리', mix: ['mapleaf', 'mapleaf'], season: 2, tint: '#e2662c' }, { name: '얼음꽃 젤리', mix: ['frost', 'frost'], season: 3, tint: '#bfe0f2' }];
  const PLAIN = 12, NEW = 100, ALL = 600, FOAM = 14, TIME = 16, KEEP = 9, key = (a, b) => [a, b].sort().join('+'), find = (a, b) => LIST.findIndex(x => key(...x.mix) === key(a, b)), people = i => i > 7 && i < PLAIN;
  const nameOf = i => i === PLAIN ? '모둠 젤리' : LIST[i].name, textOf = i => i === PLAIN ? '윤기와 활력이 아주 조금 올라요' : people(i) ? '이웃 모두와 마음이 가까워져요' : LIST[i].text;
  const plates = pop => pop >= FOAM - 2 ? 4 : pop >= FOAM * .6 ? 3 : 2, star = pop => plates(pop) - 1;
  const STUFF = ['worm', 'brine', 'blood', 'daphnia', 'mosq', 'spiru', 'vita', 'lacto', 'garlic', 'almond', 'blossom', 'berry', 'mapleaf', 'frost'];

  // ---------- 기록 ----------
  const S = () => Core.S, A = () => S().annex || {}, V = () => ({ n: {}, got: {}, bad: {}, day: 0, egg: 0, star: 0, all: 0, ...(A().cook || {}) }), W = () => A().cook = V(), px = () => View.style === 'px';
  const mat = id => ITEMS.some(x => x.id === id), have = id => mat(id) ? S().mats[id] || 0 : Feed.count(id), label = id => mat(id) ? ITEMS.find(x => x.id === id).name : Feed.item(id).name, use = id => mat(id) ? Core.give(id, -1) : Feed.take(id);
  const ready = () => !!S() && !!A().kitchen, stock = () => Object.entries(V().n).filter(x => x[1] > 0).map(x => +x[0]), count = () => Object.keys(V().got).length, served = () => V().day === S().day, enough = (a, b) => a && b && (a === b ? have(a) >= 2 : have(a) > 0 && have(b) > 0);
  function make(a, b, pop) {
    if (!enough(a, b)) return null; use(a); use(b); const v = W(), f = find(a, b), i = f < 0 ? PLAIN : f, n = plates(pop), o = { i, n, first: i !== PLAIN && !v.got[i], coin: 0, all: 0 }; v.n[i] = Math.min(KEEP, (v.n[i] || 0) + n);
    if (i === PLAIN) v.bad[key(a, b)] = 1; else if (o.first) { v.got[i] = S().day; o.coin = NEW; } if (!v.all && count() === LIST.length) { v.all = S().day; o.all = ALL; } S().coin += o.coin + o.all; Core.save(); return o;
  }
  // 한 접시를 나눈다. 베타 간식은 모든 아이에게, 제철 젤리는 이웃 모두에게
  function serve(i) {
    const v = W(), s = S(), x = LIST[i] || { glow: .4, vigor: .4 }; if (!v.n[i] || v.day === s.day) return null; if (!--v.n[i]) delete v.n[i]; v.day = s.day; const o = { i, up: 0, who: [] };
    if (people(i)) { o.who = Bond.here(); Bond.treat(o.who); s.vital += 2; }
    else { for (const f of s.fish) { if (f.family || f.myth) continue; const d = f.fd || (f.fd = { glow: 0, vigor: 0, tried: {}, days: [], left: 0 }), was = [Feed.level(f), Feed.power(f)]; d.glow = Math.min(Feed.MAX, +(d.glow + (x.glow || 0)).toFixed(2)); d.vigor = Math.min(Feed.MAX, +(d.vigor + (x.vigor || 0)).toFixed(2)); if (x.gut) d.gut = s.day; if (x.love) Core.love(f, x.love); if (x.calm && Stress.level(f)) { Stress.leaf(f); o.up++; } if (Feed.level(f) > was[0] || Feed.power(f) > was[1]) o.up++; o.who.push(f); }
      if (x.egg) v.egg = x.egg; if (x.star) v.star = s.day; }
    Core.save(); return o;
  }
  // 든든 젤리를 먹은 뒤의 첫 교배에 새끼를 더 고른다. 거품집의 몫과 합쳐 셋까지
  const eggs = () => ready() ? V().egg : 0, laid = () => { if (ready() && A().cook) A().cook.egg = 0; }, starry = () => ready() && V().star === S().day;

  // ---------- 그림: art/flow/{wc,px}-cook.webp (합치기/증축할일/bake.py) ----------
  const PLACE = /*PLACE*/{"wc":{"cspoon":[0,0,239,242,24],"cpot":[241,0,305,232,24],"cbook":[548,0,309,200,24],"jl7":[859,0,192,183,24],"jl6":[0,244,184,182,24],"jlx":[186,244,198,175,24],"jl2":[386,244,167,173,24],"jl0":[555,244,185,170,24],"jl4":[742,244,178,170,24],"jl8":[0,428,228,165,24],"jl9":[230,428,229,165,24],"jl11":[461,428,229,165,24],"jl10":[692,428,230,163,24],"cfoam":[924,428,174,163,24],"jl5":[0,595,185,162,24],"jl1":[187,595,185,158,24],"jl3":[374,595,183,158,24],"ctray":[559,595,300,138,24]},"px":{"cspoon":[0,0,48,48,24],"jl6":[50,0,46,46,24],"jl7":[98,0,48,46,24],"cpot":[148,0,61,46,24],"jlx":[0,50,50,44,24],"jl2":[52,50,42,43,24],"jl0":[96,50,46,42,24],"jl4":[144,50,44,42,24],"jl8":[190,50,57,41,24],"jl9":[0,96,57,41,24],"jl10":[59,96,58,41,24],"jl11":[119,96,57,41,24],"cfoam":[178,96,44,41,24],"jl1":[0,139,46,40,24],"jl3":[48,139,46,40,24],"jl5":[96,139,46,40,24],"cbook":[144,139,62,40,24],"ctray":[0,181,60,28,24]}}/*PLACE*/; if (typeof THINGS !== 'undefined') for (const st of ['wc', 'px']) Object.assign(THINGS[st], PLACE[st]);
  const art = i => i === PLAIN ? 'jlx' : 'jl' + i, jelly = (i, n = 64, no) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, class: 'ckpic' + (no ? ' no' : ''), style: `width:${n}px;height:${n}px`, 'aria-hidden': 'true' }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, art(i), n * .94); });
  const stuff = (id, n = 44) => mat(id) ? World.pic(id, n, 'item') : FeedUI.pic(id, n);
  // 식탁 위에 만들어 둔 젤리를 둘까지 놓는다. 방 그림을 390 x 844로 본 자리(annex.js의 식탁)
  function table(g, spots) { if (!ready()) return; stock().slice(0, spots.length).forEach((i, k) => { const [x, y, n] = spots[k]; g.save(); g.translate(x, y); g.fillStyle = 'rgba(60,34,18,.22)'; g.beginPath(); g.ellipse(0, -2, n * .46, n * .12, 0, 0, 7); g.fill(); Pics.draw(g, art(i), n, { foot: 1 }); g.restore(); }); }

  // ---------- 창 ----------
  function open(tab) {
    if (!ready()) return Annex.open(); let A1 = '', B1 = ''; const p = sheet('젤리 만들기', [], { full: true, ic: 'jelly', onclose: () => Home.ui() });
    const known = () => STUFF.filter(id => { const x = ITEMS.find(x => x.id === id); return !x || x.season == null || have(id) || Core.season() === x.season; });
    const put = id => { const n = have(id) - (A1 === id) - (B1 === id); if (n <= 0) { if (A1 === id || B1 === id) return toast(`${josa(label(id), '이', '가')} 하나뿐이에요`); const x = !mat(id) && Feed.item(id); if (x && x.price) return FeedUI.buyer(id, () => { put(id); }); Sound.no(); return toast(mat(id) ? `${josa(label(id), '은', '는')} 모험에서 주워요` : Feed.where(id), 3000); } if (!A1) A1 = id; else if (!B1) B1 = id; else B1 = id; Sound.plop(); draw(); };
    const slot = (id, clear) => el('button', { type: 'button', class: 'ckslot' + (id ? ' on' : ''), 'aria-label': id ? `${label(id)} 빼기` : '빈 자리', onclick: () => { if (id) { Sound.tap(); clear(); draw(); } } }, id ? [stuff(id, 52), el('small', {}, label(id))] : el('b', {}, '+'));
    function draw() {
      const v = V(), i = A1 && B1 ? find(A1, B1) : -1, sure = A1 && B1 && (i >= 0 ? v.got[i] : v.bad[key(A1, B1)]) ? i < 0 ? PLAIN : i : -1, L = stock(), y = p.box.scrollTop;
      p.fill(el('div', { class: 'note ckmix' }, el('div', { class: 'ckrow' }, slot(A1, () => { A1 = B1; B1 = ''; }), el('b', {}, '+'), slot(B1, () => { B1 = ''; }), icon('right'), el('span', { class: 'ckout' }, sure >= 0 ? jelly(sure, 64) : el('b', {}, '?'), el('small', {}, sure >= 0 ? nameOf(sure) : A1 && B1 ? '처음 해 보는 짝' : '재료 둘'))), btn(A1 && B1 ? '끓이기' : '재료를 두 가지 골라 주세요', () => { if (!A1 || !B1) return; const a = A1, b = B1; p.close(); play(a, b); }, 'wide' + (A1 && B1 ? '' : ' sub dim'))),
        el('div', { class: 'ckstuff' }, known().map(id => { const n = have(id), on = (A1 === id) + (B1 === id); return el('button', { type: 'button', class: (n ? '' : 'none') + (on ? ' on' : ''), 'aria-label': `${label(id)}. ${n}개 있어요`, onclick: () => put(id) }, stuff(id, 42), el('small', {}, label(id).replace('인쉬', '인 쉬')), el('b', { class: 'ckn' }, n)); })),
        L.length ? [el('h3', {}, '만들어 둔 젤리'), served() ? el('p', { class: 'muted' }, '오늘은 나눠 줬어요. 내일 또 나눠요') : null, el('div', { class: 'ckhave' }, L.map(k => el('div', { class: 'note ckserve' }, jelly(k, 58), el('div', { class: 'grow' }, el('b', {}, `${nameOf(k)} ${v.n[k]}접시`), el('small', {}, textOf(k))), served() ? null : btn(people(k) ? '나눠 먹기' : '나눠 주기', () => { p.close(); give(k); }))))] : null,
        el('div', { class: 'row drhead' }, el('h3', { class: 'grow' }, `요리책 ${count()} / ${LIST.length}`), v.all ? icon('check') : el('span', { class: 'row' }, '다 채우면', pict('coin'), el('b', {}, `+${ALL}`))),
        el('div', { class: 'ckbook' }, LIST.map((x, k) => { const g = v.got[k]; return el('button', { type: 'button', class: 'ckcard' + (g ? '' : ' no'), 'aria-label': g ? `${x.name}. ${textOf(k)}` : `아직 모르는 젤리. ${clue(k)}`, onclick: () => { Sound.tap(); if (g) { A1 = x.mix[0]; B1 = x.mix[1]; if (!enough(A1, B1)) { A1 = B1 = ''; about(k); } draw(); p.box.scrollTop = 0; } else about(k); } }, jelly(k, 60, !g), el('span', { class: 'ckmixs' }, stuff(x.mix[0], 26), g ? stuff(x.mix[1], 26) : el('b', {}, '?')), el('small', {}, g ? x.name : '???')); })));
      p.box.scrollTop = y;
    }
    draw(); if (tab === 'book') p.box.scrollTop = 1e4; return p;
  }
  const clue = k => people(k) ? `${label(LIST[k].mix[0])}만 두 번 넣어 봐요` : `${label(LIST[k].mix[0])}에 ${josa(LIST[k].clue, '을', '를')} 넣어 봐요`;
  const about = k => { const x = LIST[k], g = V().got[k]; return sheet(g ? x.name : '아직 모르는 젤리', [el('div', { class: 'ckrow' }, jelly(k, 96, !g)), el('p', { class: 'center' }, g ? `${x.mix[0] === x.mix[1] ? `${label(x.mix[0])} 둘` : x.mix.map(label).join(' + ')}` : clue(k)), el('p', { class: 'center muted' }, g ? textOf(k) : people(k) ? `${Core.SEASONS[x.season]}에 모험에서 주워요` : `처음 만들면 ${NEW}코인`)], { tap: 1 }); };
  // 나눠 준 뒤의 장면
  function give(i) {
    const o = serve(i); if (!o) return; Sound.good(); const kin = people(i), L = o.who.slice(0, 6), show = kin ? L.map(id => Easy.face(id, 62)) : L.map(f => el('div', { class: 'tank' }, View.picture(f, 104, 78, { flare: .9 })));
    sheet(kin ? '이웃과 나눠 먹었어요' : '모두 냠냠', [el('div', { class: 'ckrow' }, jelly(i, 92)), el('div', { class: 'ckeat' + (kin ? ' kin' : '') }, show), o.who.length > 6 ? el('p', { class: 'center muted' }, kin ? '다른 이웃도 함께 먹었어요' : '다른 아이들도 함께 먹었어요') : null, el('div', { class: 'cksay' }, el('b', {}, kin ? '이웃 모두와 마음 +1' : textOf(i)))], { ic: 'jelly', tap: 1, onclose: () => { Home.ui(); if (window.place === 'room') World.room(); } }); setTimeout(() => { Sound.bite(3); Easy.hearts && Easy.hearts(4); }, 350);
  }

  // ---------- 젓기: 냄비에 거품이 떠오르면 숟가락으로 걷어 낸다. 많이 걷을수록 접시가 는다. 못 걷어도 두 접시는 나온다 ----------
  let peek = null; const TAU = Math.PI * 2, hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  function play(a, b0) {
    const f = find(a, b0), i = f < 0 ? PLAIN : f, col = hex(i === PLAIN ? '#d9a860' : LIST[i].tint), b = BoonPlay.board('젤리 만들기', null, { bg: 'cook-table', tip: '숟가락을 끌어 거품을 걷어요', color: '#c89a64', ic: 'jelly', sound: 'shop' }), g = b.g; b.p.el.classList.add('ckplay');
    let t = -1.1, pop = 0, born = 0, lost = 0, end = 0, spoon = null, stir = 0, turn = 0, wet = 0, last = 0; const F = [], num = el('b', {}), show = () => { num.textContent = `${pop} / ${FOAM}`; }; const spot = Pics2('cfoam', 28); b.top.append(spot, num, pips()); show();
    function pips() { return el('span', { class: 'ckdish' }, el('small', {}, '접시'), [2, 3, 4].map(n => el('i', { 'data-n': n }, jelly(PLAIN, 20)))); }
    const lit = () => b.top.querySelectorAll('.ckdish i').forEach(e => e.classList.toggle('on', plates(pop) >= +e.dataset.n)); lit();
    const mid = () => [b.W / 2, b.H * .5], R = () => Math.min(b.W * .31, b.H * .25, 190); peek = { b, F, get pop() { return pop; }, get t() { return t; }, mid, R };
    const sweep = (x, y) => { const [cx, cy] = mid(), r = R(); if (spoon) { const d = Math.hypot(x - spoon[0], y - spoon[1]); if (Math.hypot(x - cx, y - cy) < r) { stir = Math.min(1, stir + d / 2600); turn += d / r * .16 * Math.sign((spoon[0] - cx) * (y - cy) - (spoon[1] - cy) * (x - cx) || 1); wet += d; if (wet > 90) { wet = 0; Sound.stroke(); } } } const p0 = spoon || [x, y]; spoon = [x, y];
      if (end) return; for (const q of F) { if (q.out || q.t < .12) continue; const X = cx + q.x * r, Y = cy + q.y * r, vx = x - p0[0], vy = y - p0[1], k = Math.max(0, Math.min(1, ((X - p0[0]) * vx + (Y - p0[1]) * vy) / (vx * vx + vy * vy || 1))), D = Math.hypot(p0[0] + vx * k - X, p0[1] + vy * k - Y); if (D < 30 * b.k + 8) { q.out = 1; pop++; const now = performance.now(), quick = now - last < 900; last = now; show(); lit(); Sound.snap(quick ? Math.min(8, pop) : 1); Sound.buzz(8); b.burst(X, Y, 8, ['#ffffff', '#fff6e0'], 130); if (pop === FOAM) b.say('싹 걷었어요!', cx, cy - r * .4, 1.1); } } };
    b.down = (x, y) => { spoon = null; sweep(x, y); }; b.move = (x, y, on) => { if (on) sweep(x, y); else spoon = [x, y]; }; b.up = () => {};
    b.p.el.addEventListener('keydown', e => { if (e.key !== ' ' && e.key !== 'Enter' || e.target.closest('button')) return; e.preventDefault(); e.stopPropagation(); const q = F.find(q => !q.out && q.t > .12), [cx, cy] = mid(); if (q) { spoon = null; sweep(cx + q.x * R(), cy + q.y * R()); } });
    b.run(dt => {
      b.back(); t += dt; const [cx, cy] = mid(), r = R(), w = r / .302, A1 = Pics.art('cpot'); if (!A1) return; g.fillStyle = 'rgba(60,34,18,.24)'; g.beginPath(); g.ellipse(cx + 6, cy + 12, r * 1.26, r * 1.24, 0, 0, TAU); g.fill(); g.save(); g.translate(cx, cy); Pics.draw(g, 'cpot', w);
      const mixd = Math.min(1, Math.max(0, t / 2) * .35 + stir * .75 + (end ? end : 0)); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(${col.map(c => Math.round(255 + (c - 255) * .92 * mixd)).join()},1)`; g.fillRect(-r, -r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
      turn += dt * .25; g.lineCap = 'round'; for (let k = 0; k < 7; k++) { const q = r * (.2 + k * .115), s = turn * (1.5 - k * .13) + k * 1.9; g.strokeStyle = k % 2 ? `rgba(255,255,255,${.12 + stir * .16})` : `rgba(${col.map(c => Math.round(c * .72)).join()},${.12 + stir * .22})`; g.lineWidth = r * .035; if (px()) g.setLineDash([6, 4]); g.beginPath(); g.arc(0, 0, q, s, s + 1.5 + k * .1); g.stroke(); } g.setLineDash([]); g.restore();
      [a, b0].forEach((id, k) => { const u = (t + 1.1 - k * .42) / .5; if (u < 0 || t > 1.6) return; const e = Math.min(1, u), X = cx + (k ? .34 : -.34) * r, Y = cy - (1 - e * e) * r * 2.2, z = 1 - Math.max(0, t - .2) * .7; if (z <= 0) return; if (u >= 1 && !peek['p' + k]) { peek['p' + k] = 1; Sound.plop(); b.burst(X, cy, 12, [LIST[i] ? LIST[i].tint : '#d9a860', '#fff6e0'], 150); } drop(g, id, X, Y, r * .5 * z, z); });
      if (t > .7 && born < FOAM && !end && t > .7 + born * (TIME - 4) / FOAM) { let x, y, n = 0; do { const h = Math.random() * TAU, q = Math.sqrt(Math.random()) * .78; x = Math.cos(h) * q; y = Math.sin(h) * q; } while (n++ < 20 && F.some(q => !q.out && Math.hypot(q.x - x, q.y - y) < .4)); F.push({ x, y, t: 0, s: .8 + Math.random() * .35 }); born++; }
      for (const q of F) { if (q.out > 1) continue; q.t += dt; if (q.out) { q.out += dt * 5; continue; } if (q.t > 3.4) { q.out = 2; lost++; continue; } const z = Math.min(1, q.t * 5) * (q.t > 2.7 ? 1 - (q.t - 2.7) / .7 : 1) * q.s * (1 + Math.sin(t * 7 + q.x * 9) * .05); g.save(); g.translate(cx + q.x * r, cy + q.y * r); g.globalAlpha = Math.min(1, z * 1.3); Pics.draw(g, 'cfoam', r * .46 * z); g.restore(); }
      for (let k = 0; k < 4; k++) { const e = (t * .22 + k / 4 + 1) % 1; g.fillStyle = `rgba(255,252,244,${(1 - e) * .2 * Math.min(1, Math.max(0, t))})`; g.beginPath(); g.arc(cx + (k - 1.5) * r * .4 + Math.sin(e * 5 + k) * 12, cy - r * .3 - e * r * 1.3, r * (.09 + e * .16), 0, TAU); g.fill(); }
      const sp = spoon || [cx + r * .5, cy + r * .4]; if (!end) { g.save(); g.translate(sp[0], sp[1]); g.scale(-1, 1); g.translate(-r * .47, r * .47); g.rotate(0); Pics.draw(g, 'cspoon', r * 1.5); g.restore(); }
      b.clock(1 - Math.max(0, t - .7) / (TIME - .7)); if (t > 4 && !end) b.tip('');
      if (!end && (t > TIME || born === FOAM && F.every(q => q.out > 1))) { end = .001; Sound.good(); b.tip(''); }
      if (end) { end += dt; const e = Math.min(1, end * 1.6), up = 1 - (1 - e) ** 3; g.fillStyle = `rgba(60,34,18,${.3 * e})`; g.fillRect(0, 0, b.W, b.H); g.save(); g.translate(cx, cy + (1 - up) * 40); const wob = Math.sin(end * 13) * Math.exp(-end * 2.4) * .14; g.scale(1 + wob, 1 - wob); Pics.draw(g, art(i), r * 1.35 * up); g.restore(); if (end > 1.7 && !b.over) { const o = make(a, b0, pop); b.close(); o && done(o, a, b0, pop); } }
    }); b.left = () => { peek = null; };
  }
  const Pics2 = (id, n) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px` }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, id, n * .94); });
  // 냄비로 떨어지는 재료
  function drop(g, id, x, y, n, a) { g.save(); g.globalAlpha = Math.min(1, a * 1.4); g.translate(x, y); if (mat(id)) Scenes.item(g, id, n, { style: View.style }); else Pics.draw(g, id, n); g.restore(); }
  function done(o, a, b0, pop) {
    const { i } = o, can = enough(a, b0); Sound.win(star(pop)); const L = [Easy.loot(jelly(i, 60), '접시', '+' + o.n), o.coin ? Easy.loot('coin', '새 젤리', '+' + o.coin, 1) : null, o.all ? Easy.loot('coin', '요리책 완성', '+' + o.all, 2) : null].filter(Boolean);
    const p = sheet(o.first ? '새 젤리를 찾았어요' : nameOf(i), [el('div', { class: 'ckrow' + (o.first ? ' pop' : '') }, jelly(i, 132)), o.first ? el('b', { class: 'center ckname' }, nameOf(i)) : null, el('p', { class: 'center' }, i === PLAIN ? '이 짝은 모둠 젤리가 돼요. 요리책의 귀띔을 봐요' : textOf(i)), el('div', { class: 'tiles c3 mid' }, L)], { ic: 'jelly', foot: [btn('요리책', () => { p.close(); open(); }, 'sub'), served() ? can ? btn('또 만들기', () => { p.close(); play(a, b0); }) : btn('좋아요', () => p.close()) : btn(people(i) ? '나눠 먹기' : '나눠 주기', () => { p.close(); give(i); })], onclose: () => { Home.ui(); if (window.place === 'room') World.redress(); } }); return p;
  }
  // 지은 뒤 한 번도 안 만들었으면 사흘 동안 오늘 줄에서 알린다
  function todo() { if (!ready() || Annex.fresh() === 'kitchen' || count() || Object.keys(V().bad).length) return null; const a = A(), d = a.tellCook = a.tellCook || S().day; return S().day - d < 3 ? { pic: 'jelly', name: '젤리 먹이 만들어 보기', fn: () => { Annex.go('kitchen'); open(); } } : null; }
  return { LIST, PLAIN, FOAM, STUFF, find, plates, make, serve, eggs, laid, starry, stock, count, open, play, give, table, todo, peek: () => peek };
})();
if (typeof module !== 'undefined') module.exports = Cook;
