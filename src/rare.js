// 떠돌이 상인만 파는 희귀한 장식의 그림. 물건 모음(art/flow/{wc,px}-things.webp)에 있는 그림을 어항 장식으로 쓴다
const Rare = (() => {
  const ART = { pearl: 'pearl', chime: 'bell', starbit: 'fallen', ring: 'hoop', glowbox: 'lamp', minifount: 'fount', toyball: 'ball' };
  const old = Scenes.decor; Scenes.decor = (g, id, size, o = {}) => { if (!ART[id] || !Pics.draw(g, ART[id], size, { style: o.style || 'wc', foot: 1 })) old(g, id, size, o); };
  const list = () => DECOR.filter(d => ART[d.id]);
  // ---------- 떠돌이 상인의 보따리. 이레마다 바뀌고 개수가 정해져 있다. 잡화점에서는 살 수도 만들 수도 없는 것만 판다 ----------
  // S.cart = { day: 온 날, got: { 물건: 산 개수 } }
  const S = () => Core.S, COST = { marble: 35, relic: 60 }, OFF = 30;
  function goods() {
    const s = S(), n = Math.floor(s.day / 7), L = list(), turn = L.map((_, i) => L[(n * 2 + i) % L.length]), fresh = [...turn.filter(d => !s.decor[d.id]), ...turn.filter(d => s.decor[d.id])];
    const cart = s.cart && s.cart.day === s.day ? s.cart : (s.cart = { day: s.day, got: {}, L: fresh.slice(0, Vital.level() >= 4 ? 3 : 2).map(d => d.id) });   // 아직 없는 것부터 가져온다
    const deco = cart.L.map(id => { const d = Core.decorOf(id); return { id, name: d.name, cost: d.cart, n: 1, deco: 1 }; }), it = ITEMS.filter(i => i.season != null && i.season !== Core.season()), mats = [['marble', 'relic'][n % 2], it[n % it.length].id].map((id, i) => ({ id, name: ITEMS.find(x => x.id === id).name, cost: COST[id] || OFF, n: i ? 2 : 3 }));
    return [...deco, ...mats].map(x => ({ ...x, left: x.n - (cart.got[x.id] || 0) }));
  }
  function open() {
    const s = S(), p = sheet('떠돌이 상인의 보따리', [], { ic: 'bag' });
    const buy = x => { if (s.coin < x.cost) return toast('코인이 부족해요'); s.coin -= x.cost; s.cart.got[x.id] = (s.cart.got[x.id] || 0) + 1; if (x.deco) s.decor[x.id] = (s.decor[x.id] || 0) + 1; else Core.give(x.id, 1); Core.save(); Sound.coin(); toast(`${josa(x.name, '을', '를')} 샀어요`); draw(); World.ui(); };
    const draw = () => p.fill(el('p', { class: 'muted center' }, '잡화점에는 없는 물건이에요. 이레 뒤에 바뀌어요.'), el('div', { class: 'two' }, goods().map(x => el('div', { class: 'fishcard good cart' + (x.left ? '' : ' far') }, x.deco ? Easy.decor(x.id, 76) : World.pic(x.id, 76, 'item'), el('b', {}, x.name), el('span', { class: 'muted' }, x.left ? `${x.left}개 남음` : '다 팔렸어요'), x.left ? btn(`${x.cost}코인`, () => buy(x), s.coin < x.cost ? 'sub' : '') : null))));
    draw();
  }

  // ---------- 잡화점에 남는 것 팔기 ----------
  const PAY = { straw: 3, wood: 4, weed: 3, almond: 5, stone: 4, shell: 4, marble: 12, relic: 20 }, pay = id => PAY[id] || 8;
  const asked = id => S().quests.map(q => QUESTS.find(x => x.id === q)).filter(Boolean).flatMap(Core.itemsOf).filter(x => x[0] === id).reduce((n, x) => n + x[1], 0);   // 부탁받은 만큼은 '모두'에서 뺀다
  const used = id => Object.values(S().tanks).reduce((n, t) => n + t.items.filter(i => i.id === id).length, 0), spare = d => (S().decor[d.id] || 0) - used(d.id);
  const worth = d => d.cart ? Math.round(d.cart * .3) : d.price ? Math.round(d.price * .3) : d.craft ? Object.entries(d.craft).reduce((n, [k, m]) => n + pay(k) * m, 0) : 0;
  // 몇 개를 팔지 고르는 창. have: 가진 수, keep: 부탁에 쓸 수, done(n): 판 뒤에 할 일
  function many(name, pic, have, keep, each, done) {
    let n = 1, held = 0; const free = have - keep, p = sheet(name, [], { ic: 'coin', onclose: () => clearTimeout(held) });
    const num = el('output', { class: 'sellnum', 'aria-live': 'polite' }), sum = el('b', { class: 'won big row', style: 'justify-content:center' }), warn = el('p', { class: 'center sellwarn' }), bar = el('input', { type: 'range', min: 1, max: have, step: 1, value: 1, 'aria-label': '팔 개수', oninput: () => set(+bar.value) });
    const set = v => { n = Math.max(1, Math.min(have, v)); bar.value = n; num.textContent = n; sum.replaceChildren(pict('coin'), (each * n).toLocaleString()); less.disabled = n <= 1; more.disabled = n >= have; warn.replaceChildren(...(n > free ? [pict('note'), `부탁에 쓸 것이 ${n - free}개 모자라져요`] : [])); go.textContent = `${n}개 팔기`; go.setAttribute('aria-label', `${name} ${n}개 팔기. ${each * n}코인`); };
    // 꾹 누르면 이어서 바뀐다
    const step = (d, t, label) => el('button', { type: 'button', class: 'btn sub sellstep', 'aria-label': label, onclick: e => { if (!e.detail) set(n + d); }, onpointerdown: e => { if (e.button) return; clearTimeout(held); Sound.tap(); set(n + d); const run = w => held = setTimeout(() => { set(n + d); run(Math.max(45, w * .8)); }, w); run(420); }, onpointerup: () => clearTimeout(held), onpointerleave: () => clearTimeout(held), onpointercancel: () => clearTimeout(held), oncontextmenu: e => e.preventDefault() }, t);
    const less = step(-1, '−', '하나 줄이기'), more = step(1, '+', '하나 늘리기'), go = btn('', () => { p.close(); done(n); }, 'wide');
    p.fill(el('div', { class: 'sellpic' }, pic), have > 1 ? el('div', { class: 'row sellrow' }, less, num, more) : null, have > 1 ? el('div', { class: 'row sellbar' }, bar, free > 1 ? btn(keep ? '남는 것 모두' : '모두', () => set(free), 'sub mini') : null) : null, sum, warn, go); set(1);
  }
  function sell() {
    const s = S(), p = sheet('남는 물건 팔기', [], { full: true, ic: 'coin', onclose: () => World.ui() }), got = n => { s.coin += n; Core.save(); Sound.coin(); toast(`${n}코인을 받았어요`, 1500); draw(); };
    const draw = () => {
      const M = ITEMS.filter(i => s.mats[i.id]), D = DECOR.filter(d => spare(d) > 0 && worth(d));
      p.fill(el('div', { class: 'row', style: 'justify-content:center' }, el('b', { class: 'won big' }, pict('coin'), s.coin.toLocaleString())),
        M.length ? el('div', { class: 'tiles c3 sells' }, M.map(i => { const n = s.mats[i.id], keep = Math.min(n, asked(i.id)); return el('div', { class: 'sellbox' }, Easy.tile(World.pic(i.id, 54, 'item'), i.name, () => many(i.name, World.pic(i.id, 84, 'item'), n, keep, pay(i.id), v => { Core.give(i.id, -v); got(pay(i.id) * v); }), { badge: n, full: `${i.name} 팔기. 하나에 ${pay(i.id)}코인` }), el('span', { class: 'fchip' }, `${pay(i.id)}코인`, keep ? el('span', { role: 'img', 'aria-label': `부탁받은 것 ${keep}개` }, pict('note')) : null)); })) : el('p', { class: 'center' }, '지금은 남는 재료가 없어요'),
        D.length ? el('h3', { class: 'row' }, pict('plant'), '안 쓰는 장식') : null,
        D.length ? el('div', { class: 'tiles c3 sells' }, D.map(d => el('div', { class: 'sellbox' }, Easy.tile(Easy.decor(d.id, 58), d.name, () => many(d.name, Easy.decor(d.id, 84), spare(d), 0, worth(d), v => { s.decor[d.id] -= v; got(worth(d) * v); }), { badge: spare(d), full: `${d.name} 팔기. ${worth(d)}코인` }), el('span', { class: 'fchip' }, `${worth(d)}코인`)))) : null);
    };
    draw();
  }
  return { ART, list, goods, open, sell, pay, worth };
})();
