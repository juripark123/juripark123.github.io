// 어항 방: 한 어항에 한 마리. 탁자와 축양장에 놓인 어항을 보고, 사고, 옮겨 다닌다
// 규칙과 저장은 core.js의 "어항" 부분에 있다. S.tanks = { t1: { n, rack(0 탁자, 1부터 축양장), slot, fish, items, floor, water } }
const Tanks = (() => {
  const S = () => Core.S, wood = n => `background-image:url(img/tanks/${View.style}-${n}.webp)`, ill = f => typeof Health !== 'undefined' && Health.sick && Health.sick(f);
  const single = () => Core.tankList().filter(t => t.fish).map(t => S().fish.find(f => f.id === t.fish)).filter(Boolean), among = f => !!f && !!(Core.tankFor(f) || {}).girls;
  const homes = () => { const G = Girls.list(), c = Home.cur(); return [...single(), ...(G.length ? [G.includes(c) ? c : G[0]] : [])]; };   // 어항이 놓인 차례대로
  const whereIs = t => t.rack ? `축양장 ${t.rack}` : '탁자';

  // 작은 어항 그림: 물과 뒤 장식, 베타, 앞 장식을 겹친다. 베타만 살랑살랑 움직인다
  function tile(t, w, h, still) {
    const px = View.style === 'px', d = px ? 1 : Math.min(2, window.devicePixelRatio || 1), f = t.f || t.fish && Core.byId(t.fish), box = el('div', { class: 'tk', style: `aspect-ratio:${w}/${h}` });
    const lay = (cls, fn) => { const c = el('canvas', { class: cls, width: Math.round(w * d), height: Math.round(h * d) }), g = c.getContext('2d'); g.scale(d, d); g.imageSmoothingEnabled = !px; try { fn(g); } catch (e) {} box.append(c); return c; };
    const mini = typeof Decorate !== 'undefined' && Decorate.mini, dress = 1;
    lay('', g => { if (mini && dress) mini(g, t, w, h, 'back'); else View.water('tank')(g, w, h); if (Core.S.slot === 3) { g.fillStyle = 'rgba(18,28,74,.3)'; g.fillRect(0, 0, w, h); } });
    if (f) { const k = f.sex === 'f' ? .84 : .98, a = w * k, b = a * .76, s = View.snap(f, Math.round(a), Math.round(b), { flare: .1 }), c = el('canvas', { class: 'swim' + (still ? ' still' : ''), width: s.width, height: s.height, style: `width:${k * 100}%;left:${(1 - k) * 50}%;top:${Math.max(6, 46 - b / h * 50)}%;animation-duration:${5 + t.n * 1.7 % 3}s;animation-delay:-${t.n * 1.3 % 5}s` }); c.getContext('2d').drawImage(s, 0, 0); box.append(c); }
    if (f && mini && t.items.length) lay('', g => mini(g, t, w, h, 'front'));
    return box;
  }

  // 화면에 가까워진 어항부터 그린다
  function lazy(root) {
    const todo = new Map(), eye = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting && todo.has(x.target)) { const make = todo.get(x.target); todo.delete(x.target); eye.unobserve(x.target); x.target.replaceWith(make()); } }, { root, rootMargin: '240px 0px' });
    return (t, w, h) => { const box = el('div', { class: 'tk', style: `aspect-ratio:${w}/${h}` }); todo.set(box, () => tile(t, w, h)); eye.observe(box); return box; };
  }

  // ---------- 어항 방 ----------
  function open() {
    const p = sheet('어항 방', [], { full: true }), W = Math.min(480, $('#app').clientWidth || 390), cw = Math.round((W - 64) / 3), ch = Math.round(cw * 1.16); let swap = false, from = null, born = 0, aqua = false, sift = null, mark = ''; const shy = lazy(p.box);
    p.box.style.background = `#efe2c6 url(art/flow/${View.style}-tankroom.webp) center top/cover`;
    const visit = f => { S().cur = S().fish.indexOf(f); p.close(); while (sheets.length) { const x = sheets[sheets.length - 1]; if (x.lock) break; x.close(); } Home.enter(); };
    function tap(t) {
      Sound.tap(); const f = t.fish && Core.byId(t.fish);
      if (swap) { if (!from) { if (!f) return toast('먼저 옮길 베타를 골라 주세요'); from = t; return draw(); } if (from !== t) { Core.swapTanks(from, t); Sound.plop(); born = t.n; } from = null; swap = false; return draw(); }
      f ? visit(f) : empty(t);
    }
    function empty(t) {
      const q = sheet('빈 어항', [el('p', {}, '새 식구를 기다리는 어항이에요.'), t.items.length ? el('p', { class: 'muted' }, `장식 ${t.items.length}개가 놓여 있어요. 다음에 오는 아이가 그대로 써요.`) : null, el('div', { class: 'two' }, btn('베타 옮겨 오기', () => { q.close(); World.pickFish('누구를 옮길까요', single(), f => { Core.swapTanks(Core.tankFor(f), t); Sound.plop(); born = t.n; draw(); }); }, 'sub'), t.items.length ? btn('장식 거두기', () => { t.items.length = 0; Core.save(); Sound.pop(); q.close(); draw(); }, 'sub') : null)]);
    }
    const cell = t => { const f = t.fish && Core.byId(t.fish); return el('button', { class: 'cell' + (from === t ? ' on' : '') + (born === t.n ? ' pop' : ''), type: 'button', 'aria-label': f ? `${nameOfFish(f)}의 어항` : '빈 어항', onclick: () => tap(t) }, shy(t, cw, ch), el('span', { class: 'plate' }, f ? [ill(f) ? el('i', { class: 'sick', role: 'img', 'aria-label': '아파요' }) : null, sexMark(f), nameOfFish(f)] : '빈 어항')); };
    // 수족관과 암컷 어항에 있는 아이도 한 칸으로 보여 준다
    const where = f => Aqua.all().includes(f) ? '수족관' : among(f) ? '암컷 어항' : whereIs(Core.tankFor(f)), away = f => Aqua.all().includes(f);
    const one = (f, i, tag) => el('button', { class: 'cell', type: 'button', 'aria-label': `${nameOfFish(f)}. ${where(f)}`, onclick: () => { Sound.tap(); away(f) ? Aqua.meet(f, draw) : visit(f); } }, shy(away(f) || among(f) ? { n: i, f, items: [] } : Core.tankFor(f), cw, ch), tag ? el('span', { class: 'spot' }, where(f)) : null, el('span', { class: 'plate' }, ill(f) ? el('i', { class: 'sick', role: 'img', 'aria-label': '아파요' }) : null, sexMark(f), nameOfFish(f)));
    const sifted = () => { const L = [...S().fish, ...Aqua.all()].filter(sift.pass); return [el('p', { class: 'center' }, L.length ? `${L.length}마리` : '이런 아이는 없어요'), el('div', { class: 'cells wrap' }, L.map((f, i) => one(f, i, true)))]; };
    function hall() {
      const L = Aqua.all(); if (!L.length) return null;
      return [el('button', { class: 'choice girlcard', type: 'button', 'aria-expanded': String(aqua), onclick: () => { Sound.tap(); aqua = !aqua; draw(); } }, pict('tank'), el('span', { class: 'grow' }, el('b', {}, '물빛 수족관'), el('small', {}, `${L.length}마리`)), aqua ? icon('x') : el('span', { class: 'girlpics' }, L.slice(0, 3).map(x => el('span', { class: 'tank' }, View.picture(x, 60, 45))))), aqua ? el('div', { class: 'cells wrap' }, L.map((f, i) => one(f, i))) : null];
    }
    const spare = (rack, cost) => el('button', { class: 'cell spare', type: 'button', onclick: () => buy(rack) }, el('div', { class: 'tk', style: `aspect-ratio:${cw}/${ch}` }, el('span', {}, el('b', {}, '어항 놓기'), el('span', { class: 'cost' }, cost))));
    function buy(rack) { const t = Core.buyTank(rack); if (!t) return toast('코인이 부족해요'); Sound.coin(); born = t.n; toast('새 어항에 물을 채웠어요'); draw(); }
    function rows(rack) {
      const max = rack ? Core.RACK : Core.DESK, L = Core.tankList().filter(t => t.rack === rack), cost = Core.tankCost(rack), out = []; let sold = false;
      for (let r = 0; r * 3 < max; r++) { if (!rack && r && L.length < r * 3) break; const row = []; for (let c = 0; c < 3; c++) { const t = L.find(t => t.slot === r * 3 + c); row.push(t ? cell(t) : !sold && cost ? (sold = true, spare(rack, cost)) : el('div', { class: 'cell', style: rack ? `aspect-ratio:${cw}/${ch}` : '' })); } out.push(row); }
      return out;
    }
    function draw() {
      const s = S(), n = Core.freeTanks().length, kids = s.nursery || s.opened, racks = s.racks || 0, price = Core.rackCost(), every = [...s.fish, ...Aqua.all()], now = every.map(f => f.id).join(); if (mark !== now) { mark = now; if (!sift || !sift.on()) sift = every.length > Sift.MANY ? Sift.make(every, draw) : null; } const only = !swap && sift && sift.on();
      p.fill(el('div', { class: 'row' }, el('p', { class: 'grow fchip', 'aria-label': `어항 ${s.cap}개, 빈 어항 ${n}개` }, swap ? (from ? '어디로?' : '누구를?') : [pict('tank'), el('b', {}, `${s.cap - n}/${s.cap}`)]), s.fish.length > 1 ? btn(swap ? '그만두기' : '자리 바꾸기', () => { swap = !swap; from = null; draw(); }, 'sub') : null),
        swap || !sift ? null : sift.el, ...(only ? sifted() : [rows(0).map(r => el('div', { class: 'desk' }, el('div', { class: 'cells' }, r), el('div', { class: 'top3', style: wood('desk') }))),
        Girls.card(() => p.close()), hall(),
        kids ? el('button', { class: 'choice', onclick: () => { Sound.tap(); p.close(); Home.breedOpen(); } }, el('b', {}, '치어장'), el('small', {}, s.opened || Core.stage() === 3 ? '다 자란 새끼들이 새 어항을 기다려요' : `${Core.STAGE[Core.stage()]} ${kids.crowd || kids.kids.length}마리가 함께 자라고 있어요`)) : null,
        Array.from({ length: racks }, (_, i) => el('div', { class: 'rack' }, el('h3', {}, `축양장 ${racks > 1 ? i + 1 : ''}`), el('div', { class: 'frame' }, el('i', { class: 'post', style: wood('post') }), el('i', { class: 'post r', style: wood('post') }), rows(i + 1).map(r => [el('div', { class: 'cells' }, r), el('div', { class: 'board', style: wood('shelf') })])))),
        price ? el('div', { class: 'note' }, el('div', { class: 'row', style: 'flex-wrap:nowrap' }, pict('rack'), el('b', { class: 'grow' }, '축양장', el('small', { class: 'muted' }, ' 어항 2개 포함')), btn(`들이기 · ${price.toLocaleString()}코인`, () => { if (!Core.buyRack()) return toast('코인이 부족해요'); Sound.coin(); toast('축양장이 생겼어요. 어항 둘이 함께 왔어요', 3400); draw(); const r = p.box.querySelector('.rack:last-of-type'); r && r.scrollIntoView({ block: 'center' }); }, 'sub'))) : null]));
      born = 0; if (window.place === 'tank' || window.place === 'room' || window.place === 'shop') Home.ui();
    }
    draw(); return p;
  }

  // 새 식구를 어항에 들인다. 빈 어항이 없으면 그 자리에서 살 수 있고, 들였을 때만 then을 부른다
  function keep(f, then) {
    const r = Core.keep(f); if (typeof r !== 'string') { then && then(r); return true; }
    const s = S(), n = Core.nextTank(), gift = n && !s.kept && s.coin < n.cost, poor = !gift && (!n || s.coin < n.cost); let ok = null;
    const send = () => { q.close(); World.pickFish('누구를 보낼까요', s.fish.filter(x => !x.family), async x => { if (!await ask('떠나보낼까요?', `${josa(nameOfFish(x), '은', '는')} ${Core.price(x)}코인에 좋은 집으로 가요. ${Core.priceNote(x)}`, '보내기')) return; if (!Core.adopt(x)) return toast('마지막 두 마리는 곁에 두어요'); Sound.coin(); keep(f, then); }, x => `${Core.price(x)}코인`); };
    // 사지 않고도 지낼 자리: 수족관의 빈자리와 암컷 어항
    const spots = () => {
      const key = Aqua.has() && Aqua.lack().map(x => [x, [...(Core.matches(f, x.need) && !ill(f) ? [f] : []), ...(s.fish.length > 2 ? Aqua.fits(x.need) : [])]]).filter(x => x[1].length).sort((a, b) => b[1].includes(f) - a[1].includes(f))[0], G = Core.girlTank(), ok = x => x.sex === 'f' && !x.family && !Core.girlNo(x) && !among(x), L = s.fish.filter(ok), girls = L.length + (ok(f) ? 1 : 0) >= (G ? Math.max(1, Core.GIRLS.min - G.girls.length) : Core.GIRLS.min) && L.length && (G ? G.girls.length < Core.GIRLS.max : s.coin >= Core.GIRLS.cost && L.length >= Core.GIRLS.min), T = [];
      if (key) T.push(Easy.tile('tank', '수족관에 전시', () => World.pickFish('누구를 전시할까요', key[1], x => { if (x === f) { ok2(Aqua.welcome(key[0].key, f)); return; } if (!Aqua.put(key[0].key, x)) return; Sound.plop(); ok2(Core.keep(f)); }, x => x === f ? '새 식구' : nameOfFish(x)), { full: '수족관 빈자리에 전시하고 어항 비우기' }));
      if (girls && (!G || G.girls.length + L.length >= Core.GIRLS.min)) T.push(Easy.tile('family', '암컷 옮기기', () => { Girls.open(); toast('암컷을 옮기면 어항이 비어요', 3000); const t = setInterval(() => { if (!sheets.includes(q)) return clearInterval(t); if (sheets[sheets.length - 1] === q && Core.freeTanks().length) { clearInterval(t); Sound.plop(); ok2(Core.keep(f)); } }, 300); }, { full: '암컷 여럿이 함께 사는 어항으로 옮기고 어항 비우기' }));
      return T.length ? el('div', { class: 'tiles c2 mid' }, T) : null;
    }, ok2 = r => { if (!r || typeof r === 'string') return toast(r || '자리가 없어요'); ok = r; q.close(); };
    const q = sheet('어항이 하나 더 필요해요', [el('p', { class: 'row' }, pict('tank'), el('b', {}, `${s.cap - Core.freeTanks().length}/${s.cap}`), '한 어항에 한 마리씩 살아요'), gift ? el('p', { class: 'muted' }, '할머니가 쓰던 어항을 보내 주셨어요') : n && n.rack ? el('p', { class: 'row' }, pict('rack'), '축양장에 어항 둘이 딸려 와요') : null, spots(), poor && n ? el('div', { class: 'row', role: 'img', 'aria-label': `${n.cost}코인 가운데 ${s.coin}코인` }, pict('coin'), el('div', { class: 'grow' }, meter(s.coin, n.cost)), el('b', {}, `${s.coin.toLocaleString()} / ${n.cost.toLocaleString()}`)) : null],
      { foot: [btn('나중에', () => q.close(), 'sub'), poor ? btn('한 마리 보내기', send) : btn(gift ? '고맙게 받기' : `${n.rack ? '축양장' : '어항'} 사기 · ${n.cost.toLocaleString()}코인`, () => { if (Core.freeTanks().length) {} else if (gift) Core.addTank(); else if (!Core.buyNext()) return toast('코인이 부족해요'); const r = Core.keep(f); if (typeof r === 'string') return toast(r); Sound.coin(); ok = r; q.close(); })], onclose: () => { if (ok && then) then(ok); } });
    return false;
  }

  // ---------- 어항 사이 옮겨 다니기 ----------
  let busy = 0;
  function go(d) {                                                // 옆 어항으로 미끄러져 간다. 사이에 어항 벽이 지나간다
    const L = homes(), i = L.indexOf(Home.cur()), f = L[(i + d + L.length) % L.length]; if (!f || L.length < 2 || busy > performance.now()) return; Sound.tap();
    const box = $('#stage'), w = stage.w, h = stage.h, gap = 30, turn = () => { S().cur = S().fish.indexOf(f); Home.show(); const m = stage.me; m.x = stage.W * (.38 + Math.random() * .24); m.y = stage.H * (.36 + Math.random() * .16); m.vx = m.vy = 0; m.face = d; stage.goal = null; stage.bits = []; };
    if (stage.calm || !box.animate) return turn();
    const c = el('canvas', { width: Math.round(w), height: Math.round(h), style: 'position:absolute;inset:0;width:100%;height:100%' }), g = c.getContext('2d'); stage.show(0);
    for (const k of box.querySelectorAll(':scope > canvas')) if (k.width > 1 && k.style.display !== 'none' && k.style.opacity !== '0') { if (k.style.width && k !== stage.bg) continue; if (k === stage.bg) g.drawImage(k, -stage.cam[0], -stage.cam[1], stage.W, stage.H); else g.drawImage(k, 0, 0, w, h); }
    const old = el('div', { class: 'leaving' }, c), wall = el('div', { class: 'between', style: `width:${gap}px;${d > 0 ? 'left:100%' : `left:-${gap}px`}` }, el('i', { style: wood('post') })); old.append(wall); box.parentNode.insertBefore(old, box); turn(); stage.show(0);
    const o = { duration: 430, easing: 'cubic-bezier(.35,.05,.2,1)' }; busy = performance.now() + 380; box.animate([{ transform: `translateX(${d * (w + gap)}px)` }, { transform: 'none' }], o); old.animate([{ transform: 'none' }, { transform: `translateX(${-d * (w + gap)}px)` }], { ...o, fill: 'forwards' }).onfinish = () => old.remove(); setTimeout(() => old.remove(), 3000);
  }
  // 집: 탁자 밑 선반에 다른 어항이 보인다. r은 탁자 다리 사이의 자리
  function shelf(r) {
    const me = Home.cur(), L = homes(), i = L.indexOf(me), rest = [...L.slice(i + 1), ...L.slice(0, i)], none = Core.freeTanks(), all = [...rest.filter(f => !among(f)).map(Core.tankFor), ...none], fit = Math.max(2, Math.floor((r.w + 5) / 47)), more = all.length > fit, show = all.slice(0, more ? fit - 1 : fit), h = Math.round(r.h), w = Math.min(Math.round(h * .92), Math.floor((r.w + 5) / fit) - 5);
    return el('div', { class: 'under', style: `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${h}px` }, show.map(t => { const f = t.fish && Core.byId(t.fish); return el('button', { type: 'button', style: `width:${w}px`, 'aria-label': f ? `${nameOfFish(f)}의 어항 앞으로` : '빈 어항 보기', onclick: () => { Sound.tap(); if (!f) return open(); S().cur = S().fish.indexOf(f); World.room(); } }, tile(t, w, h - 4), f ? nameTag(f) : null); }), more ? el('button', { type: 'button', class: 'more', style: `width:${w}px`, 'aria-label': '어항 방 보기', onclick: () => { Sound.tap(); open(); } }, `+${all.length - show.length}`) : null, el('i', { class: 'board', style: wood('shelf') }));
  }
  // 위쪽 단추: 지금 몇 번째 어항인지
  const chip = () => { const L = homes(), i = L.indexOf(Home.cur()); return el('button', { class: 'chip tankchip', type: 'button', 'aria-label': '어항 방 보기', onclick: () => { Sound.tap(); open(); } }, pict('tank'), innerWidth < 350 || S().coin > 9999 ? null : window.place === 'tank' ? among(L[i]) ? '♀' : `${i + 1}/${S().cap}` : `${S().cap}`); };
  return { open, keep, go, shelf, chip, tile, homes, whereIs };
})();
