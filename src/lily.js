// 수련 온실: 수련 두 송이를 짝지어 이틀 뒤 새 꽃을 본다. 아홉 가지를 모으고, 피운 꽃은 주문받은 사람이나 정자의 이웃에게 준다
// S.lily = { seen: { l1: 날 }, own: { l1: 송이 }, tubs: [{ a, b, r, day }], miss: { 'l1l2': 1 }, order: { day, id, who, done }, full: 날, wave: 꽃물결 기록(lilywave.js) }
const Lily = (() => {
  const S = () => Core.S, IDS = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9'], NAME = { l1: '흰 수련', l2: '분홍 수련', l3: '노랑 수련', l4: '빨강 수련', l5: '보라 수련', l6: '파랑 수련', l7: '노을 수련', l8: '별 수련', l9: '달빛 수련' }, COIN = { l1: 20, l2: 20, l3: 20, l4: 45, l7: 45, l5: 65, l6: 90, l8: 120, l9: 160 };
  const MIX = { l2l2: 'l4', l2l3: 'l7', l1l4: 'l5', l5l5: 'l6', l1l6: 'l8', l5l8: 'l9' }, GROW = 2, TUBS = 3;
  const from = id => { const k = Object.keys(MIX).find(k => MIX[k] === id); return k ? k.match(/l\d/g) : null; };   // 피워 본 꽃은 무엇과 무엇을 섞었는지 모음에 남긴다
  const L = () => S().lily = S().lily || { seen: { l1: S().day, l2: S().day, l3: S().day }, own: { l1: 1, l2: 1, l3: 1 }, tubs: Array(TUBS).fill(null), miss: {}, order: null }, has = () => !!(S().across || {}).green;
  const key = (a, b) => [a, b].sort().join(''), ripe = t => t && S().day - t.day >= GROW, stock = () => IDS.filter(id => L().own[id] > 0);
  function cross(i, a, b, R = Math.random) { const l = L(); if (l.tubs[i] || !l.seen[a] || !l.seen[b]) return false; const k = key(a, b), m = MIX[k]; let r = R() < .5 ? a : b; if (m) { if (l.miss[k] || R() < .6) { r = m; l.miss[k] = 0; } else l.miss[k] = 1; } l.tubs[i] = { a, b, r, day: S().day }; Core.save(); return true; }   // 한 번 빗나가면 다음에는 꼭 핀다
  function pickUp(i) { const l = L(), t = l.tubs[i]; if (!ripe(t)) return null; l.tubs[i] = null; l.own[t.r] = (l.own[t.r] || 0) + 2; const fresh = !l.seen[t.r]; if (fresh) { l.seen[t.r] = S().day; S().coin += 60; S().vital += 2; } let all = 0; if (fresh && IDS.every(id => l.seen[id])) { l.full = S().day; all = 1; S().coin += 800; S().decor.lily = (S().decor.lily || 0) + 3; } Core.save(); return { id: t.r, fresh, all }; }
  function order() { const l = L(), s = S(); if (l.order && l.order.day === s.day) return l.order; const K = Object.keys(l.seen), x = Math.abs(Math.imul(s.day * 7919 + 13, 2654435761) >> 7); return l.order = { day: s.day, id: K[x % K.length], who: ['guest1', 'guest2', 'guest4', 'granny', 'sis'][(x >> 5) % 5], done: 0 }; }
  function deliver() { const o = order(), l = L(); if (o.done || !(l.own[o.id] > 0)) return 0; l.own[o.id]--; o.done = 1; const c = COIN[o.id]; S().coin += c; S().vital += 1; Pal.add(o.who, 1); Core.save(); return c; }
  const pic = (id, w = 84, dark) => { const c = el('canvas', { width: w * 2, height: Math.round(w * 1.7), style: `width:${w}px;height:${Math.round(w * .85)}px;display:block${dark ? ';filter:brightness(0) opacity(.28)' : ''}` }); return Scenes.late(c, g => { g.scale(2, 2); Across.draw(g, id, w / 2, w * .43, w * .92); }); };
  const todo = () => has() && L().tubs.some(ripe) ? { pic: 'plant', name: '수련이 피었어요', fn: open, why: 'star' } : null, dot = () => has() && (L().tubs.some(t => !t || ripe(t)));

  function open() {
    const p = sheet('수련 온실', [], { full: true, ic: 'plant', onclose: () => Home.ui() }); Across.back(p, 'green'); let born = '';
    function tap(i) {
      const l = L(), t = l.tubs[i]; if (!t) return choose(i); if (!ripe(t)) return toast(`${GROW - (S().day - t.day)}일 뒤에 피어요`); const r = pickUp(i); r.fresh ? Sound.big() : Sound.good(); born = r.id; draw();
      if (r.fresh) sheet(NAME[r.id], [el('div', { class: 'lilybig' }, pic(r.id, 210)), el('div', { class: 'tiles c3 mid' }, Easy.loot('coin', null, `+${r.all ? 860 : 60}`), Easy.loot('book', '수련', `${Object.keys(l.seen).length}/9`, 1), r.all ? Easy.loot(Easy.decor('lily', 58), '연잎', '+3', 2) : null)], { tap: 1 }); else toast(`${NAME[r.id]} 두 송이`);
    }
    function choose(i) {
      let pick = []; const l = L(), q = sheet('어느 꽃을 짝지을까요', [], { foot: [btn('심기', () => { if (pick.length < 2) return toast('두 송이를 골라 주세요'); cross(i, ...pick); q.close(); Sound.plop(); draw(); }, 'wide')] });
      const face = id => el('div', { class: 'face' }, id ? pic(id, 90) : el('b', {}, '?')), paint = () => { const k = pick.length === 2 && key(...pick), m = k && MIX[k]; q.fill(el('div', { class: 'lilymix' }, face(pick[0]), el('b', {}, '+'), face(pick[1]), icon('right'), el('div', { class: 'face' + (m ? ' glow' : '') }, m ? l.seen[m] ? pic(m, 90) : el('b', {}, '새 꽃?') : pick.length === 2 ? el('span', { class: 'muted' }, '둘 중 하나') : el('b', {}, '?'))), el('div', { class: 'tiles c3' }, IDS.filter(id => l.seen[id]).map(id => Easy.tile(pic(id, 84), NAME[id].replace(' 수련', ''), () => { if (pick.length === 2) pick = []; pick.push(id); paint(); }, { full: NAME[id] })))); }; paint();
    }
    const tub = () => { const c = el('canvas', { class: 'lilytub', width: 264, height: 146 }); return Scenes.late(c, g => { Pics.fit(g, 'lilytub', 132, 73, 264, 146); }); };
    function draw() {
      const l = L(), o = order(), n = Object.keys(l.seen).length, ok = !o.done && l.own[o.id] > 0;
      p.fill(pond(), LilyWave.bar(), el('div', { class: 'tiles c3 tubs' }, l.tubs.map((t, i) => el('button', { type: 'button', class: 'tile', 'aria-label': !t ? '빈 물통. 수련 심기' : ripe(t) ? '꽃이 피었어요. 거두기' : `자라는 중. ${GROW - (S().day - t.day)}일`, onclick: () => { Sound.tap(); tap(i); } }, el('span', { class: 'face' }, tub(), !t ? el('b', { class: 'plus' }, '+') : ripe(t) ? pic(t.r, 62) : el('span', { class: 'grow2' }, pict('plant')), ripe(t) ? el('i', { class: 'dot' }) : null, t && !ripe(t) ? el('b', { class: 'badge' }, `${GROW - (S().day - t.day)}일`) : null), el('span', { class: 'nm' }, !t ? '심기' : ripe(t) ? '거두기' : '자라는 중')))),
        el('div', { class: 'note row lilyask', 'aria-label': `${World.person(o.who).name}의 꽃 주문. ${NAME[o.id]}` }, Easy.face(o.who, 48), pic(o.id, 58), el('b', { class: 'grow' }, o.done ? '고마워요!' : `${COIN[o.id]}코인`), o.done ? icon('check') : ok ? btn('건네주기', () => { const c = deliver(); if (!c) return; Sound.coin(); toast(`${c}코인을 받았어요`); draw(); }) : el('span', { class: 'muted' }, '0송이')),
        el('div', { class: 'note lilybook' }, el('div', { class: 'row' }, el('b', { class: 'grow' }, '수련 모음'), el('b', {}, `${n}/9`)), el('div', { class: 'tiles c3' }, IDS.map(id => el('div', { class: 'tile' + (born === id ? ' loot' : ''), role: 'img', 'aria-label': l.seen[id] ? `${NAME[id]} ${l.own[id] || 0}송이` : '아직 못 본 수련' }, el('span', { class: 'face' }, pic(id, 88, !l.seen[id]), l.own[id] ? el('b', { class: 'badge' }, l.own[id]) : null), el('span', { class: 'nm' }, l.seen[id] ? NAME[id].replace(' 수련', '') : '?'), l.seen[id] && from(id) ? el('span', { class: 'lilyof', 'aria-label': from(id).map(q => NAME[q]).join(' 더하기 ') }, pic(from(id)[0], 28), '+', pic(from(id)[1], 28)) : null))))); born = '';
    }
    draw(); return p;
  }
  // 온실 가운데 연못: 피워 본 수련이 떠 있고 우리 집 베타 그림자가 지나간다
  function pond() {
    const W = 360, H = 170, c = el('canvas', { width: W * 2, height: H * 2, class: 'lilypond', role: 'img', 'aria-label': '수련이 뜬 연못' }), g = c.getContext('2d'), K = IDS.filter(id => L().seen[id]), f = S().fish[S().day % S().fish.length], px = View.style === 'px';
    Games.run(c, (dt, t) => { g.setTransform(2, 0, 0, 2, 0, 0); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#9fcfca'); q.addColorStop(1, '#4f8f97'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const y = 14 + i * 18, x = (i * 71 + t * 7) % (W + 80) - 60; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16, y - 4, x + 34, y); g.stroke(); }
      const k = t * .09 % 2, dir = k < 1 ? 1 : -1, x = (dir > 0 ? k : 2 - k) * (W + 160) - 80, s = View.snap(f, 120, 90); g.save(); g.globalAlpha = .8; g.imageSmoothingEnabled = !px; g.translate(x, H * .56 + Math.sin(t * .8) * 12); g.scale(dir, 1); g.drawImage(s, -58, -43, 116, 87); g.restore();
      K.forEach((id, i) => { const r = i % 2, n = Math.ceil(K.length / 2), y = r ? .76 : .27; Across.draw(g, id, W * ((i >> 1) + .5 + (r ? .18 : -.04)) / n + Math.sin(t * .5 + i) * 3, H * y + Math.sin(t * .9 + i * 2) * 2, Math.min(82, W / n * .92)); }); LilyWave.kin(g, W, H, t); }); return el('div', { class: 'pondbox' }, c, nameTag(f));
  }
  return { IDS, NAME, MIX, GROW, has, L, cross, pickUp, order, deliver, stock, ripe, pic, todo, dot, open };
})();
