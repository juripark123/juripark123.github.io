// 떠돌이 상인만 파는 희귀한 장식의 그림. 물건 모음(art/flow/{wc,px}-things.webp)에 있는 그림을 어항 장식으로 쓴다
const Rare = (() => {
  const ART = { pearl: 'pearl', chime: 'bell', starbit: 'fallen', ring: 'hoop', glowbox: 'lamp', minifount: 'fount', toyball: 'ball', clayboat: 'clayboat', lotuslamp: 'lotuslamp', gourd: 'gourd' };
  const old = Scenes.decor; Scenes.decor = (g, id, size, o = {}) => { if (!ART[id] || !Pics.draw(g, ART[id], size, { style: o.style || 'wc', foot: 1 })) old(g, id, size, o); };
  const list = () => DECOR.filter(d => ART[d.id] && d.cart);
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
    const s = S(), p = sheet('상인의 보따리', [], { ic: 'bag' });
    const buy = x => { if (s.coin < x.cost) return toast(lackCoin(x.cost)); s.coin -= x.cost; s.cart.got[x.id] = (s.cart.got[x.id] || 0) + 1; if (x.deco) s.decor[x.id] = (s.decor[x.id] || 0) + 1; else Core.give(x.id, 1); Core.save(); Sound.coin(); toast(`${josa(x.name, '을', '를')} 샀어요`); draw(); World.ui(); };
    const draw = () => p.fill(el('p', { class: 'muted center' }, '잡화점에는 없는 물건이에요. 7일 뒤에 바뀌어요'), el('div', { class: 'two' }, goods().map(x => el('div', { class: 'fishcard good cart' + (x.left ? '' : ' far') }, x.deco ? Easy.decor(x.id, 76) : World.pic(x.id, 76, 'item'), el('b', {}, x.name), el('span', { class: 'muted' }, `${x.deco ? '어항 장식' : '선물, 재료'} · ${x.left ? `${x.left}개 남음` : '다 팔렸어요'}`), x.left ? btn(`사기 · ${x.cost}코인`, () => buy(x), s.coin < x.cost ? 'sub' : '') : null))));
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

// ===== 겨울 밤배 장터 =====
// 겨울에 사흘만 열린다. 따뜻한 남쪽 강으로 밤배를 타고 가서, 지나가는 배와 물건을 바꾸고 또 바꿔 장터에만 있는 장식을 얻는다
// S.market = { n: 다녀온 횟수, won: 장식을 얻은 횟수 }, S.today.market = 오늘 다녀왔음
const Market = (() => {
  const S = () => Core.S, R = Math.random, FROM = 47, DAYS = 3, SLOTS = 3, PRIZE = ['clayboat', 'lotuslamp', 'gourd'];
  const LOW = ['straw', 'wood', 'weed'], MID = ['stone', 'shell', 'almond'], HIGH = ['marble', 'relic', 'blossom', 'berry', 'mapleaf', 'frost'], BOAT = ['nboat1', 'nboat2', 'nboat3', 'nboat4'];
  const nth = () => Core.season() === 3 ? Core.yearDay() - FROM : -1, on = () => { const n = nth(); return n >= 0 && n < DAYS && S().day > 6; }, data = () => S().market = S().market || { n: 0, won: 0 };
  // 오늘의 큰 물건: 아직 없는 것부터, 다 있으면 날마다 돌아가며
  const prize = () => { const own = id => S().decor[id] || 0, L = PRIZE.map((_, i) => PRIZE[(nth() + i + 9) % 3]); return L.sort((a, b) => own(a) - own(b))[0]; };
  const mix = L => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, worth = id => PRIZE.includes(id) ? 90 : Rare.pay(id);

  // 오늘 지나갈 배들. 큰 물건까지 가는 길(낮은 것 → 가운데 것 → 귀한 것 둘 → 큰 물건)이 꼭 두 번 넘게 지나가고, 사이사이에 딴 길로 꾀는 배가 섞인다
  function plan(lv = 0) {
    const [s1, s2, s3] = mix(LOW), [m1, m2, m3] = mix(MID), [a, b, c, d] = mix(HIGH), P = prize(), t = (w, g) => ({ want: w, give: g }), up = [t([s1], m1), t([s2], m2)], top = [t([m1], a), t([m2], b)], big = t([a, b], P);
    const side = mix([t([m1], d), t([m2], c), t([s1], m3), t([a], m3), t([b], c)]).slice(0, 2 + Math.min(3, lv));
    const L = [...mix([...up, t([s3], m3)]), ...mix([...up, ...top, side[0]]), ...mix([t([m3], c), ...top, side[1]]), big, ...mix([up[R() * 2 | 0], ...top, ...side.slice(2)]), big, ...mix(top), t([m3], c), big];
    return { P, need: [a, b], have: [s1, s2, s3], L: L.map(x => ({ ...x })) };
  }

  const pics = {}, back = () => { const k = View.style; if (pics[k]) return pics[k]; const i = pics[k] = new Image(); i.onload = () => { i.ok = 1; }; i.onerror = () => { setTimeout(() => delete pics[k], 9000); }; i.src = `art/flow/${k}-peat.webp`; return i; };
  let live = null;
  function open() {
    if (!on() || S().today.market) return; const lv = nth() + Math.min(4, Math.floor(data().n / DAYS) * 2), q = plan(lv), bag = [...q.have]; let my = null, t = 0, next = 0, first = 0, ended = 0, no = 0, over = 0; const boats = [], pops = [], bits = [];
    const p = sheet('겨울 밤배 장터', [], { full: true, ic: 'boat', onclose: () => finish() }); p.el.classList.add('nmarket'); Sound.hold('festival', p.el); back();
    const c = el('canvas', { role: 'img', 'aria-label': '밤 강을 지나가는 배들. 바구니에 있는 것을 받는 배를 누르면 바꿔요' }), slots = el('div', { class: 'nmbag' }), bar = el('i', {}), tip = el('p', { class: 'nmtip' }, data().n < 2 ? '초록 테두리 배를 눌러요. ★은 모을 것' : '초록 테두리 배를 누르면 바꿔요'), chain = el('div', { class: 'nmgoal' });
    const icon1 = (id, n) => PRIZE.includes(id) ? Easy.decor(id, n) : World.pic(id, n, 'item'), nameOf = id => PRIZE.includes(id) ? Core.decorOf(id).name : ITEMS.find(i => i.id === id).name;
    p.fill(el('div', { class: 'nmbox' }, c, chain, el('i', { class: 'nmtime' }, bar), tip, el('div', { class: 'nmfoot' }, slots)));
    const goal = () => { const got = bag.includes(q.P), left = [...bag]; chain.replaceChildren(el('small', {}, got ? '얻었어요' : '모으면'), ...q.need.flatMap((id, i) => { const j = left.indexOf(id), y = got || j >= 0; if (j >= 0) left.splice(j, 1); return [i ? el('b', {}, '+') : null, el('span', { class: y ? 'on' : '' }, icon1(id, 34), y ? icon('check') : null)]; }).filter(Boolean), icon('right'), el('span', { class: 'big' + (got ? ' on' : '') }, icon1(q.P, 52), got ? icon('check') : null)); chain.setAttribute('role', 'img'); chain.setAttribute('aria-label', `${josa(nameOf(q.need[0]), '과', '와')} ${josa(nameOf(q.need[1]), '을', '를')} 모으면 ${nameOf(q.P)}`); };
    const show = hot => { slots.replaceChildren(...Array.from({ length: SLOTS }, (_, i) => el('span', { class: bag[i] ? bag[i] === hot ? 'pop' : '' : 'none', role: 'img', 'aria-label': bag[i] ? nameOf(bag[i]) : '빈 칸' }, bag[i] ? icon1(bag[i], 46) : null))); goal(); }; show();
    const can = b => { const left = [...bag]; return b.want.every(w => { const i = left.indexOf(w); if (i < 0) return false; left.splice(i, 1); return true; }); };
    const D = Math.min(Games.slow ? 1.25 : 2, devicePixelRatio || 1); let W = 0, H = 0, k = 1; const fit = () => { const r = c.parentNode, w = r.clientWidth, h = r.clientHeight; if (w === W && h === H || !w) return; W = w; H = h; k = Math.min(1.25, W / 390, H / 560); c.width = W * D; c.height = H * D; c.style.cssText = `width:${W}px;height:${H}px`; };
    const lanes = 3, laneY = i => H * .3 + (H - 96 - H * .3) * (i + .82) / lanes, half = () => 82 * k, speed = () => (W + half() * 2) / Math.max(5.4, 8.2 - lv * .45);
    const boxOf = b => { const n = b.want.length, w = (n * 38 + 64) * k + 12 * k, h = 50 * k, x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, b.x)); return [x - w / 2, b.y - 122 * k, w, h]; };
    function spawn() { const free = [0, 1, 2].filter(i => boats.every(b => b.lane !== i || b.x < W - half() * 1.4)); if (!free.length) return false; const lane = free[R() * free.length | 0], b = { ...q.L[next], lane, x: W + half(), y: laneY(lane), v: speed() * (.94 + R() * .12), art: BOAT[(next + (q.need[0].length)) % 4], p: R() * 6, shake: 0 }; for (const o of boats) if (o.lane === lane) b.v = Math.min(b.v, o.v); boats.push(b); next++; return true; }
    function tap(x, y) {
      if (ended) return; const hit = boats.filter(b => !b.done).map(b => { const [bx, by, bw, bh] = boxOf(b), inn = x > Math.min(bx, b.x - half()) - 8 && x < Math.max(bx + bw, b.x + half()) + 8 && y > by - 8 && y < b.y + 16 * k; return [inn ? Math.abs(y - (b.y - 60 * k)) + Math.abs(x - b.x) * .4 : 1e9, b]; }).sort((a, b) => a[0] - b[0])[0]; if (!hit || hit[0] === 1e9) return; const b = hit[1];
      if (!can(b)) { b.shake = 1; Sound.no(); return; }
      for (const w of b.want) bag.splice(bag.indexOf(w), 1); bag.push(b.give); b.done = 1; b.hop = 1; first = 1; tip.classList.add('off'); const big = b.give === q.P; big ? Sound.big() : Sound.good(); Sound.buzz(big ? 40 : 14); pops.push({ s: big ? '받았어요!' : '바꿨어요!', x: b.x, y: b.y - 100 * k, t: 1.1, z: big ? 1.3 : 1 }); for (let i = 0; i < (big ? 34 : 14); i++) bits.push({ x: b.x, y: b.y - 60 * k, vx: (R() - .5) * 220, vy: -50 - R() * 170, t: .8, c: ['#ffe48a', '#fff6d8', '#ffc46b'][i % 3] }); show(b.give); if (big) over = Math.max(over, 0);
    }
    c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); tap((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); });
    // 남은 배로는 큰 물건에 닿을 수 없게 되면, 다음 배가 남는 물건을 모자란 것과 바꿔 준다. 막다른 길에서 기다리기만 하지 않게
    const reach = () => { const seen = new Set(), L = q.L, up = boats.filter(b => !b.done), go = (B, i) => { if (B.includes(q.P)) return true; if (i >= up.length + L.length - next) return false; const key = [...B].sort().join() + i; if (seen.has(key)) return false; seen.add(key); if (go(B, i + 1)) return true; const o = i < up.length ? up[i] : L[next + i - up.length], left = [...B]; for (const w of o.want) { const j = left.indexOf(w); if (j < 0) return false; left.splice(j, 1); } return go([...left, o.give], i + 1); }; return go(bag, 0); };
    let helps = lv ? 1 : 2; const rescue = () => { if (!first || !helps || next >= LONG - 1 || reach() || lv > 2 && q.L.slice(next).concat(boats.filter(b => !b.done)).some(can)) return; const left = [...bag]; for (const id of q.need) { const j = left.indexOf(id); if (j >= 0) left.splice(j, 1); } const miss = q.need.find(id => !bag.includes(id)); if (!miss || !left.length) return; helps--; q.L[next] = { want: [left[R() * left.length | 0]], give: miss }; };
    const EVERY = Math.max(1.9, 2.5 - lv * .08), LONG = q.L.length; let gap = .2;
    const boatPic = (g, b, y) => { const s = half() * 2; g.save(); g.translate(b.x, y); g.rotate(Math.sin(t * 1.3 + b.p) * .025); Pics.draw(g, b.art, s, { foot: 1 }); g.restore(); };
    live = my = { bag, q, boats, can, get next() { return next; }, get t() { return t; }, get ended() { return ended; }, at: b => { const r = boxOf(b); return [r[0] + r[2] / 2, r[1] + r[3] / 2]; }, step: n => { for (; n > 0; n -= .05) tick(.05); draw(); } };
    function tick(dt) {
      t += dt; if (!ended) { gap -= dt; if (gap <= 0) rescue(); if (gap <= 0 && next < LONG && spawn()) gap = EVERY; } for (const b of boats) { b.x -= b.v * dt; b.shake = Math.max(0, b.shake - dt * 3); b.hop = Math.max(0, (b.hop || 0) - dt * 2); } for (let i = boats.length; i--;) if (boats[i].x < -half()) boats.splice(i, 1);
      if (!ended && next >= LONG && !boats.some(b => !b.done)) { ended = 1; no = .7; } if (!ended && bag.includes(q.P) && !q.L.slice(next).concat(boats.filter(b => !b.done)).some(can)) { ended = 1; no = 1.4; } if (ended === 1 && (no -= dt) <= 0) { ended = 2; p.close(); }
      bar.style.width = Math.max(0, 100 - (next + (boats.length ? 1 - boats.at(-1).x / W : 1) - 1) / LONG * 100) + '%';
    }
    function draw() {
      const g = c.getContext('2d'), im = back(), px = View.style === 'px'; g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingEnabled = !px; g.fillStyle = '#1b2f4f'; g.fillRect(0, 0, W, H);
      if (im.ok) { const h = im.naturalHeight, w = h * 780 / 1688, s = Math.max(W / w, H / h), v = Math.max(0, h - H / s); const x0 = w * 3 + (w - W / s) / 2; if (im.naturalWidth > w * 3.5) g.drawImage(im, x0, v * .12, W / s, H / s, 0, 0, W, H); }
      // 물에 비친 등불빛의 잔물결
      g.strokeStyle = 'rgba(255,214,130,.34)'; g.lineWidth = px ? 3 : 2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 16; i++) { const x = (i * 97.3 + t * 9) % (W + 40) - 20, y = H * .36 + (i * 53.7) % (H * .6), w = (8 + i % 4 * 6) * (.7 + .3 * Math.sin(t * 1.7 + i)); g.moveTo(x - w, y); g.lineTo(x + w, y); } g.stroke();
      for (const b of [...boats].sort((a, z) => a.y - z.y)) {
        const y = b.y + Math.sin(t * 1.6 + b.p) * 3 * k - Math.sin(b.hop * Math.PI) * 9 * k; { const s = g.createRadialGradient(b.x, y - 30 * k, 4, b.x, y - 30 * k, 110 * k); s.addColorStop(0, 'rgba(255,206,110,.34)'); s.addColorStop(1, 'rgba(255,206,110,0)'); g.fillStyle = s; g.fillRect(b.x - 110 * k, y - 140 * k, 220 * k, 220 * k); } g.fillStyle = 'rgba(8,18,40,.3)'; g.beginPath(); g.ellipse(b.x, y - 3 * k, 74 * k, 9 * k, 0, 0, 7); g.fill(); boatPic(g, b, y);
        if (b.done) continue; const ok = can(b), [x0, y0, w, h] = boxOf(b), x = x0 + Math.sin(b.shake * 22) * 7 * b.shake; g.fillStyle = ok ? '#fffdf2' : 'rgba(236,234,224,.9)'; g.strokeStyle = ok ? '#4fae52' : 'rgba(60,60,70,.45)'; g.lineWidth = ok ? 4 * k : 1.6; g.beginPath(); px ? g.rect(x, y0, w, h) : g.roundRect(x, y0, w, h, 14 * k); g.moveTo(b.x + 7 * k, y0 + h); g.lineTo(b.x, y0 + h + 9 * k); g.lineTo(b.x - 7 * k, y0 + h); g.fill(); g.stroke(); if (ok) { g.fillRect(b.x - 6 * k, y0 + h - 3 * k, 12 * k, 5 * k); }
        const mid = y0 + h / 2; b.want.forEach((id, i) => item(g, id, x + (25 + i * 38) * k, mid, 34 * k)); const ax = x + (b.want.length * 38 + 14) * k; g.strokeStyle = ok ? '#4fae52' : '#8b8578'; g.lineWidth = 3.4 * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(ax - 7 * k, mid); g.lineTo(ax + 7 * k, mid); g.moveTo(ax + 2 * k, mid - 5 * k); g.lineTo(ax + 7 * k, mid); g.lineTo(ax + 2 * k, mid + 5 * k); g.stroke(); item(g, b.give, x + w - 27 * k, mid, 40 * k); if (data().n < 2 && (b.give === q.P || q.need.includes(b.give) && !bag.includes(b.give) && !bag.includes(q.P))) { g.save(); g.translate(x + w - 8 * k, y0 + 4 * k); g.font = `700 ${22 * k}px ${Juice.face()}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5 * k; g.strokeStyle = '#7a4a10'; g.strokeText('★', 0, 0); g.fillStyle = '#ffd23f'; g.fillText('★', 0, 0); g.restore(); }
      }
      for (const b of bits) { g.globalAlpha = Math.max(0, b.t / .8); g.fillStyle = b.c; g.fillRect(b.x - 2.5, b.y - 2.5, 5, 5); } g.textAlign = 'center'; g.lineJoin = 'round'; for (const q of pops) { g.globalAlpha = Math.min(1, q.t * 2.5); g.font = `700 ${21 * k * q.z}px ${Juice.face()}`; g.lineWidth = 5; g.strokeStyle = 'rgba(24,34,60,.9)'; const x = Math.max(60, Math.min(W - 60, q.x)); g.strokeText(q.s, x, q.y); g.fillStyle = '#fff3c4'; g.fillText(q.s, x, q.y); } g.globalAlpha = 1;
    }
    const item = (g, id, x, y, s) => { g.save(); g.translate(x, y); if (PRIZE.includes(id)) Pics.draw(g, id, s); else Scenes.item(g, id, s, { style: View.style }); g.restore(); };
    Games.run(c, dt => { fit(); if (live !== my || sheets.at(-1) !== p) dt = 0; if (my.hand) return; tick(dt); for (const b of bits) { b.t -= dt; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } for (let i = bits.length; i--;) if (bits[i].t <= 0) bits.splice(i, 1); for (const q of pops) { q.t -= dt; q.y -= dt * 34 * k; } for (let i = pops.length; i--;) if (pops[i].t <= 0) pops.splice(i, 1); draw(); });
    function finish() {
      live = null; const s = S(), ui = () => { if (window.place === 'village') World.ui(true); else Home.ui(); }; if (!first) { if (ended) toast('아무것도 바꾸지 않고 돌아왔어요. 오늘 다시 가도 돼요', 3400); return ui(); }   // 아직 하나도 바꾸지 않고 닫았으면 오늘 다시 올 수 있다
      s.today.market = 1; const d = data(), won = bag.includes(q.P), n = {}; d.n++; for (const id of bag) if (id === q.P) s.decor[id] = (s.decor[id] || 0) + 1; else { Core.give(id, 1); n[id] = (n[id] || 0) + 1; } if (won) d.won++; Core.save(); Sound.win(won ? 3 : 1); const left = DAYS - 1 - nth();
      const r = sheet(won ? '장터의 보물을 얻었어요' : '장터에서 돌아왔어요', [won ? el('div', { class: 'pbig pop' }, World.pic(q.P, 150)) : null, el('div', { class: 'tiles c3 mid' }, [...(won ? [[Easy.decor(q.P, 54), nameOf(q.P), '+1']] : []), ...Object.entries(n).map(([id, m]) => [World.pic(id, 54, 'item'), nameOf(id), '+' + m])].map((x, i) => Easy.loot(x[0], x[1], x[2], i))), el('p', { class: 'center muted' }, left > 0 ? `밤배는 ${left === 1 ? '내일까지' : '모레까지'} 와요` : '밤배는 내년 겨울에 다시 와요')], { tap: 1, foot: [btn('좋아요', () => r.close(), 'wide')], onclose: ui });
    }
    return p;
  }
  const todo = () => on() && !S().today.market ? { pic: 'boat', art: () => { const c = el('canvas', { width: 84, height: 84, style: 'width:42px;height:42px' }); return Scenes.late(c, g => { g.translate(42, 42); Pics.draw(g, 'nboat2', 82); }); }, name: '겨울 밤배 장터', fn: open, why: 'lantern' } : null;
  return { on, nth, plan, open, todo, prize, PRIZE, worth, DAYS, get live() { return live; } };
})();
