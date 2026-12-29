// 꽃물결: 수련 온실의 연못 놀이. 한 번 톡 누르면 물결이 번지고, 물결에 닿은 봉오리가 피며 제 물결을 또 낸다. 정한 만큼 피우면 다음 단
// 단마다 피워 본 수련 가운데 하나를 골라 띄우고, 꽃마다 다른 힘이 쌓인다. 베타가 숨 쉬러 오르는 때(실제 베타는 물 위 공기도 마신다)에 맞추면 물결이 하나 더
// S.lily.wave = { best: 가장 높이 깬 단, n: 한 판 수, day: 날, got: 그날 받은 송이, kin: 연못에 온 식구 수 }. 없어도 열린다
const LilyWave = (() => {
  const S = () => Core.S, V = () => ({ best: 0, n: 0, day: 0, got: 0, kin: 0, ...(Lily.L().wave || {}) }), px = () => View.style === 'px', TAU = Math.PI * 2;
  // 꽃의 힘: 이름과 한 줄 설명
  const POWER = { l1: ['넓은 물결', '물결이 더 멀리'], l2: ['긴 물결', '물결이 더 오래'], l3: ['봉오리 셋', '봉오리가 셋 더'], l4: ['두 번 출렁', '핀 꽃이 가끔 또 출렁'], l5: ['다시 한 번', '모자랄 때 물결 하나 더'], l6: ['베타 물결', '베타의 숨이 더 크게'], l7: ['모여라', '봉오리가 다가와요'], l8: ['톡톡 별', '먼 봉오리도 깨워요'], l9: ['물방울', '물방울 하나 더'] };
  const GIVE = [3, 6, 10], STAR = [7, 14], KIN = [[5, 'treefrog', '청개구리', 60], [9, 'duckling', '새끼 오리', 100], [13, 'clayboat', '꽃배', 150], [18, 'lotuslamp', '연꽃 등불', 250]];
  // ---------- 규칙 (화면 없이도 돈다) ----------
  const CAP = { l1: 5, l2: 5, l3: 5, l4: 4, l5: 2, l6: 3, l7: 2, l8: 4, l9: 9 }, MOST = 5, START = 3, TIGHT = .042, GROWS = .42, FADES = .38;
  // 우리 베타가 숨 쉬러 오르는 버릇: every 초마다 한 번, big 물결의 크기. 수줍은 아이는 뜸하고 용감한 아이는 크게 오른다
  const AIR = { calm: { every: 4.6, big: 1 }, curious: { every: 3.6, big: .8 }, shy: { every: 5.6, big: 1.15 }, brave: { every: 5, big: 1.25 }, glut: { every: 6.4, big: 1.4 } };
  const buds = lv => Math.min(34, 13 + lv), share = lv => Math.min(.92, lv < 9 ? .1 + lv * .06 : .58 + (lv - 8) * .034), goalOf = lv => Math.max(2, Math.round(buds(lv) * share(lv)));   // 단이 오르면 봉오리도, 피워야 할 몫도 는다
  // 연못 하나. has: { 꽃: 띄운 수 }, 넓이가 달라도 붐비는 정도가 같게 u로 맞춘다
  function pond(lv, has, box, { air, rain, R = Math.random } = {}) {
    const [x0, y0, w, h] = box, u = Math.sqrt(w * h / (390 * 560)) / (1 + Math.max(0, lv - 4) * TIGHT + Math.max(0, lv - 8) ** 2 * .007), of = id => has[id] || 0, n = buds(lv) + of('l3') * 3, v = (24 + Math.min(20, lv) * 1.5) * u, size = 21 * u;
    const q = { lv, u, goal: goalOf(lv), n, size, open: 0, live: false, done: 0, waves: [], stars: [], buds: [], more: of('l5'), wet: 1, t: 0, fish: air ? { x: x0 + w * R(), y: y0 + h * .5, a: R() * 6, dir: R() < .5 ? -1 : 1, left: air.every * (.5 + R() * .5), up: 0 } : null };
    for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2; q.buds.push({ x: x0 + size + R() * (w - size * 2), y: y0 + size + R() * (h - size * 2), vx: Math.cos(a) * v, vy: Math.sin(a) * v, ph: R() * 6, on: 0 }); }
    const wide = 50 * u * (1 + of('l1') * .09), long = .8 + of('l2') * .16, wave = (x, y, k = 1, id = 0) => { const o = { x, y, r: 0, max: wide * k, t: 0, long, id }; q.waves.push(o); return o; };
    q.on = {};                                                     // 화면이 듣는 일: open, star, more, breath, done
    q.tap = (x, y) => { if (q.live) return false; q.live = true; wave(x, y, 1.12); return true; };
    const bloom = b => { b.on = 1; q.open++; b.again = R() < of('l4') * .22; wave(b.x, b.y, 1, b); q.on.open && q.on.open(b, q.open); if (of('l8') && q.open % (8 - of('l8')) === 0) { const L = q.buds.filter(o => !o.on && !o.mark); if (L.length) { const o = L[R() * L.length | 0]; o.mark = 1; q.stars.push({ x: b.x, y: b.y, to: o, t: 0 }); q.on.star && q.on.star(b, o); } } };
    q.step = dt => {
      q.t += dt; const act = q.waves.filter(o => o.r > o.max * .3), pull = of('l7');
      for (const b of q.buds) {
        if (b.on) continue; let vx = b.vx, vy = b.vy;
        if (pull && act.length) { let m = null, d0 = 150 * u; for (const o of act) { const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < d0) { d0 = d; m = o; } } if (m && d0 > 1) { vx += (m.x - b.x) / d0 * 15 * u * pull; vy += (m.y - b.y) / d0 * 15 * u * pull; } }
        b.x += vx * dt; b.y += vy * dt; if (b.x < x0 + size || b.x > x0 + w - size) { b.vx = Math.abs(b.vx) * (b.x < x0 + size ? 1 : -1); b.x = Math.max(x0 + size, Math.min(x0 + w - size, b.x)); } if (b.y < y0 + size || b.y > y0 + h - size) { b.vy = Math.abs(b.vy) * (b.y < y0 + size ? 1 : -1); b.y = Math.max(y0 + size, Math.min(y0 + h - size, b.y)); }
      }
      const F = q.fish; if (F) { F.a += dt * .55; F.x += F.dir * 26 * u * dt * (F.left < 1 ? .35 : 1); F.y += Math.cos(F.a) * 15 * u * dt; const m = 46 * u; if (F.x < x0 + m) F.dir = 1; if (F.x > x0 + w - m) F.dir = -1; F.y = Math.max(y0 + m, Math.min(y0 + h - m, F.y)); F.left -= dt; F.up = Math.max(0, 1 - Math.abs(F.left < 1 ? F.left : F.left > air.every - 1 ? air.every - F.left : 9)); if (F.left <= 0) { F.left += air.every * (1 - of('l6') * .1); if (q.live) wave(F.x, F.y, air.big * (1 + of('l6') * .4)); q.on.breath && q.on.breath(F, q.live); } }
      if (!q.live) return; if (rain && (q.wet -= dt) <= 0) { q.wet = 2.6; wave(x0 + w * (.08 + R() * .84), y0 + h * (.08 + R() * .84), .34).drip = 1; }
      for (const o of q.waves) { o.t += dt; const e = o.t - GROWS - o.long; o.r = o.max * (o.t < GROWS ? 1 - (1 - o.t / GROWS) ** 2 : e < 0 ? 1 : Math.max(0, 1 - e / FADES)); if (e >= FADES) { o.end = 1; if (o.id && o.id.again) { o.id.again = 0; o.end = 0; o.t = 0; q.on.again && q.on.again(o); } } }
      q.waves = q.waves.filter(o => !o.end);
      for (const s of q.stars) { s.t += dt * 2.6; if (s.t >= 1 && !s.to.on) bloom(s.to); } q.stars = q.stars.filter(s => s.t < 1);
      for (const b of q.buds) if (!b.on) for (const o of q.waves) if ((o.x - b.x) ** 2 + (o.y - b.y) ** 2 < (o.r + size * .42) ** 2) { bloom(b); break; }
      if (q.open === q.n && !q.full) { q.full = 1; }
      if (!q.waves.some(o => !o.drip) && !q.stars.length || q.full && q.waves.every(o => o.t > .7)) {
        if (q.open < q.goal && q.more > 0) { q.more--; const L = q.buds.filter(b => !b.on), near = b => L.filter(o => Math.hypot(o.x - b.x, o.y - b.y) < wide * 1.6).length, b = L.sort((p, o) => near(o) - near(p))[0]; wave(b.x, b.y, .85); q.on.more && q.on.more(b); return; }
        q.done = q.open >= q.goal ? 1 : -1; q.live = false;
      }
    };
    return q;
  }
  // 빗방울(drip)만 남으면 끝난 것으로 친다
  // 띄울 꽃 셋: 피워 본 색 가운데서만 나온다
  function deal(seen, has, lives, R = Math.random) { const L = seen.filter(id => (has[id] || 0) < CAP[id] && !(id === 'l9' && lives >= MOST)), o = []; while (L.length && o.length < 3) o.push(L.splice(R() * L.length | 0, 1)[0]); return o; }

  // ---------- 화면 ----------
  const art = (id, n) => Scenes.late(el('canvas', { width: n * 2, height: n * 2, style: `width:${n}px;height:${n}px;display:block` }), g => { g.scale(2, 2); g.translate(n / 2, n / 2); Pics.draw(g, id, n * .94); });
  const got = () => V().day === S().day ? V().got : 0, swimmer = () => [Home.cur(), ...S().fish].find(f => f && !Health.sick(f)) || null;
  let tile = null, tileOf = '';
  function water(g, W, H) { const a = Pics.art('top-pond'); if (tileOf !== View.style) { tile = null; tileOf = View.style; } if (a && !tile) { tile = el('canvas', { width: a.w, height: a.h }); tile.getContext('2d').drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h); } if (!tile) { g.fillStyle = '#7fb3a8'; return g.fillRect(0, 0, W, H); } const s = Math.max(W / tile.width, H / tile.height), w = W / s, h = H / s; g.drawImage(tile, (tile.width - w) / 2, (tile.height - h) / 2, w, h, 0, 0, W, H); }

  // 시작하기 전: 가진 수련 한 송이를 먼저 띄울 수 있다
  function ready(back) {
    const L = Lily.stock(); if (!L.length) return play(); let pick = '', went = 0;
    const q = sheet('꽃물결', [], { foot: [btn('꽃 없이 시작', () => { if (pick) Lily.L().own[pick]--; Core.save(); went = 1; q.close(); play(pick); }, 'wide')], onclose: () => { if (!went && back) back(); } });
    const draw = () => { q.fill(el('p', { class: 'center' }, '가진 꽃 한 송이를 먼저 띄울까요?'), el('div', { class: 'tiles c3 lwstart' }, L.map(id => el('button', { type: 'button', class: 'tile' + (pick === id ? ' on' : ''), 'aria-pressed': String(pick === id), 'aria-label': `${Lily.NAME[id]} ${Lily.L().own[id]}송이. ${POWER[id][0]}. ${POWER[id][1]}`, onclick: () => { Sound.pop(); pick = pick === id ? '' : id; draw(); } }, el('span', { class: 'face' }, Lily.pic(id, 84), el('b', { class: 'badge' }, Lily.L().own[id])), el('span', { class: 'nm' }, POWER[id][0]), el('small', {}, POWER[id][1]))))); const b = q.el.querySelector('.foot .btn, .btn.wide'); if (b) b.textContent = pick ? `${Lily.NAME[pick]} 띄우고 시작` : '꽃 없이 시작'; }; draw();
  }

  function play(first) {
    sheets.slice().forEach(s => s.close()); const me = Home.cur(), f = swimmer(); Home.arena(me, .3); stage.hideMe = 1; Sound.ambient('play');
    const W = stage.W, H = stage.H, seen = Lily.IDS.filter(id => Lily.L().seen[id]), has = {}, order = [], was = V().best, had = got(), rain = Weather.rain(), air = f && (AIR[f.temper] || AIR.calm); let lv = 1, lives = START, cleared = 0, over = false, rest = 0, q = null, puffs = [], picking = null, total = 0, told = 0;
    const add = id => { has[id] = (has[id] || 0) + 1; if (!order.includes(id)) order.push(id); if (id === 'l9') lives = Math.min(MOST, lives + 1); }; if (first) add(first);
    const box = () => [6, 112, W - 12, H - 112 - 16], left = el('div', { class: 'pleft' }), top = el('div', { class: 'lwtop', role: 'status' }), clean = () => { stage.on = {}; stage.hideMe = 0; if (picking) picking.remove(); };
    $('#ui').replaceChildren(el('div', { class: 'phud' }, left, top, el('button', { class: 'round', 'aria-label': '그만하기', onclick: () => { if (over) return; over = true; finish(); } }, icon('x')))); Juice.clear();
    const gain = Reward.show({ host: left }).steps(GIVE.map(at => ({ at, ic: art('lotusbud', 26), id: 'lily', n: 1 })).slice(had)); gain.set(0, '단');
    const num = el('b', {}), bar = el('i', {}), drops = el('span', { class: 'lwdrops' }), stepName = el('small', {}); top.append(stepName, num, el('span', { class: 'pbar' }, bar), drops);
    const score = () => { num.textContent = `${q.open}/${q.goal}`; num.classList.toggle('ok', q.open >= q.goal); bar.style.width = Math.min(1, q.open / q.goal) * 100 + '%'; }, hearts = () => { drops.setAttribute('aria-label', `물방울 ${lives}개`); drops.replaceChildren(...Array.from({ length: Math.max(START, lives) }, (_, i) => { const c = art('drop', 20); if (i >= lives) c.className = 'off'; return c; })); };
    const tint = () => { const L = order.length ? order : seen.slice(0, 3); return L[Math.random() * L.length | 0]; };
    function begin() {
      q = pond(lv, has, box(), { air, rain }); stepName.textContent = lv + '단'; score(); hearts(); q.buds.forEach(b => { b.id = tint(); b.in = -Math.random() * .4; });
      q.on = { open: (b, n) => { b.pop = 0; total++; score(); Sound.glow(Math.min(9, Math.floor(n * 9 / Math.max(6, q.goal)))); Sound.buzz(6); Juice.burst(b.x, b.y, 5, { kind: 'leaf', col: Juice.FEST, v: 110, r: 5, life: .6 }); if (n === q.goal) { Sound.good(); Juice.say('채웠어요!', W / 2, Math.max(H * .23, 146), { z: 1.5, c: '#ffe48a', t: 1.1, up: 14 }); Juice.shake(.25); } else if (n > q.goal && (n - q.goal) % 4 === 0) Juice.say(['좋아요!', '멋져요!', '대단해요!'][Math.min(2, (n - q.goal) / 4 - 1)], W / 2, H * .46, { z: 1.6, c: '#ffe48a', t: .9, up: 14 }); },
        breath: (F, live) => { puffs.push({ x: F.x, y: F.y, t: 0 }); if (live) { Sound.pop(); Juice.say('뻐끔', F.x, F.y - 34 * q.u, { z: .9, t: .7 }); } }, more: b => { Sound.dash(); Juice.say('다시 한 번!', b.x, b.y - 30 * q.u, { z: 1.2, c: '#e3ccff' }); }, star: () => Sound.tick(1), again: () => Sound.plop() };
      if (lv === 1 && lives === START) Play.tip('lily', '톡 눌러 물결을 띄워요', 'tap'); if (lv === 2 && f && told++ < 1) Play.tip('lilyair', '노란 고리가 작아질 때 톡! 물결이 하나 더');
    }
    const next = () => { if (picking) return; const born = performance.now();   // 연못을 누르던 손가락에 눌리지 않게 잠깐 기다린다
      const L = deal(seen, has, lives); if (!L.length) { lv++; return begin(); } const card = id => el('button', { type: 'button', class: 'tile', 'aria-label': `${Lily.NAME[id]}. ${POWER[id][0]}. ${POWER[id][1]}`, onclick: () => { if (over || !picking || performance.now() - born < 380) return; add(id); Sound.plop(); picking.remove(); picking = null; lv++; begin(); } }, el('span', { class: 'face' }, Lily.pic(id, 88), has[id] ? el('b', { class: 'badge' }, '×' + has[id]) : null), el('b', {}, POWER[id][0]), el('small', {}, POWER[id][1])); picking = el('div', { class: 'lwpick', role: 'group', 'aria-label': '띄울 꽃 고르기' }, el('b', {}, '어떤 꽃을 띄울까요?'), el('div', { class: 'tiles c3' }, L.map(card))); document.querySelectorAll('#ui .psay, #ui .phand').forEach(e => e.remove()); $('#ui').append(picking); };
    function finish() {
      clean(); if (!cleared && !total) return home(); const l = Lily.L(), v = V(), s = S(), best = Math.max(was, cleared), n = GIVE.filter((at, i) => i >= had && cleared >= at).length, from = order.length ? order : seen, F = {}; for (let i = 0; i < n; i++) { const id = from[i % from.length]; F[id] = (F[id] || 0) + 1; l.own[id] = (l.own[id] || 0) + 1; }
      const fresh = KIN.filter((k, i) => i >= v.kin && best >= k[0]), coin = fresh.reduce((a, k) => a + k[3], 0); s.coin += coin; l.wave = { best, n: v.n + 1, day: s.day, got: had + n, kin: v.kin + fresh.length }; if (cleared && f) Core.love(f, 1); Core.save();
      const c = el('canvas', { width: 660, height: 250, style: 'width:100%;display:block' }); Scenes.late(c, g => { water(g, 660, 250); const L = (order.length ? order : seen).slice(0, 5); L.forEach((id, i) => { g.save(); g.translate(660 * (i + .5) / L.length, 130 + (i % 2 ? 16 : -10)); Pics.draw(g, id, Math.min(150, 600 / L.length)); g.restore(); }); });
      const star = cleared >= STAR[1] ? 3 : cleared >= STAR[0] ? 2 : 1, nextAt = GIVE[had + n], more = [...Object.entries(F).map(([id, n]) => el('span', { class: 'pgot1' }, Lily.pic(id, 44), el('b', {}, `${Lily.NAME[id]} +${n}`))), ...fresh.map(k => el('span', { class: 'pgot1' }, art(k[1], 40), el('b', {}, `${josa(k[2], '이', '가')} 연못에 왔어요`)))];
      Home.enter(); Play.result({ name: '꽃물결', pic: c, star, big: `${cleared}단`, best: cleared > was && was > 0, top: best + '단', goal: [cleared, STAR, '단', best], coin, paid: n || coin, spent: !nextAt && 'all', again: () => ready(home), done: home, line: more.length || nextAt ? el('div', { class: 'pgain' }, more.length ? el('div', { class: 'row' }, more) : null, nextAt ? el('small', { class: 'pmore1' }, `오늘 ${nextAt}단을 깨면 수련 한 송이 더`) : null) : null });
    }
    const home = () => { if (window.place === 'swim') Home.enter(); Across.open(); Lily.open(); };
    stage.on = { idle: false, dry: 1, tap: () => true, down: (x, y) => { if (over || picking || rest > 0 || !q || q.live || q.done) return true; const b = box(); if (y < b[1] - 14) return true; if (q.tap(Math.max(b[0], Math.min(b[0] + b[2], x)), Math.max(b[1], Math.min(b[1] + b[3], y)))) { Sound.plop(); Sound.buzz(14); } return true; },
      tick: dt => {
        if (over || !q) return; dt = Math.min(dt, .05); q.step(dt); for (const b of q.buds) { b.in = Math.min(1, b.in + dt * 3); if (b.on) b.pop = Math.min(1, b.pop + dt * 4); } puffs = puffs.filter(p => (p.t += dt) < .8); if (!q.done || picking) return;
        if (!rest) { if (q.done > 0) { rest = q.full ? 1.1 : .55; cleared = lv; gain.set(cleared, '단'); if (q.full) { if (lives < START) lives++; hearts(); Sound.big(); Juice.party(); Juice.say(`모두 활짝!`, W / 2, H * .42, { z: 1.9, c: '#ffe48a', t: 1.1, up: 8 }); } else Sound.win(1); } else { rest = 1.15; lives--; hearts(); if (lives > 0) { document.querySelectorAll('#ui .psay, #ui .phand').forEach(e => e.remove()); Play.tip('lilydrop', '모자라면 물방울이 하나 줄어요'); } Sound.no(); Sound.buzz(40); Juice.shake(.4); Juice.say(`${q.goal - q.open}송이 모자라요`, W / 2, H * .42, { z: 1.4, c: '#ffc0ae', t: 1.1, up: 8 }); } return; }
        rest -= dt; if (rest > 0) return; rest = 0; if (q.done > 0) next(); else if (lives > 0) begin(); else { over = true; const good = was && cleared > was; Juice.end(good ? '새 기록!' : '끝!', finish, { time: .9, good }); }
      },
      draw: g => {
        water(g, W, H); if (!q) return; const P = px(), u = q.u; g.save();
        for (const o of q.waves) { const a = Math.min(1, o.r / o.max); g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.fill(); g.lineWidth = P ? 3 : 2.2; g.strokeStyle = 'rgba(255,255,255,.92)'; g.stroke(); g.globalAlpha = a * .5; g.beginPath(); g.arc(o.x, o.y, o.r * (.55 + .25 * Math.sin(o.t * 5)), 0, TAU); g.stroke(); } g.globalAlpha = 1;
        const F = q.fish; if (F && f) {                                // 물속의 우리 베타. 오르기 전에 고리가 좁아진다
          const s = View.snap(f, 132, 99), z = u * (.8 + F.up * .22); g.save(); g.globalAlpha = .62 + F.up * .38; g.imageSmoothingEnabled = true; g.translate(F.x, F.y); g.save(); g.scale(F.dir * z, z); g.drawImage(s, -58, -43, 116, 87); g.restore(); if (F.left < 1.6) { g.globalAlpha = 1 - F.left / 1.8; g.lineWidth = P ? 3 : 2.6; g.strokeStyle = '#ffe48a'; g.beginPath(); g.arc(0, 0, (24 + F.left * 34) * u, 0, TAU); g.stroke(); } g.restore();
        }
        for (const p of puffs) { g.globalAlpha = 1 - p.t / .8; g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, (8 + p.t * 40) * u, 0, TAU); g.stroke(); } g.globalAlpha = 1;
        for (const b of q.buds) { if (b.in <= 0) continue; const bob = Math.sin(stage.t * 2 + b.ph) * 1.6 * u; g.save(); g.translate(b.x, b.y + bob); if (b.on) { const e = b.pop, z = .55 + .6 * Math.sin(Math.min(1, e) * 2.05); Pics.draw(g, b.id, q.size * 2.7 * z); } else { g.globalAlpha = b.in; Pics.draw(g, 'lotusbud', q.size * 2.35); } g.restore(); }
        for (const s of q.stars) { const x = s.x + (s.to.x - s.x) * s.t, y = s.y + (s.to.y - s.y) * s.t - Math.sin(s.t * Math.PI) * 40 * u; g.save(); g.translate(x, y); g.rotate(s.t * 6); Pics.draw(g, 'fallen', 26 * u); g.restore(); }
        if (rain) Weather.draw(g, W, H, 1 / 60); g.restore();
      } };
    begin(); LilyWave.peek = () => ({ q, lv, lives, cleared, picking: !!picking, over, has });
  }

  // 온실 창에 놓는 것: 놀이 단추와 연못에 올 식구
  const bar = () => { const v = V(); return el('div', { class: 'note lwbar' }, el('button', { type: 'button', class: 'btn wide', onclick: () => { Sound.tap(); ready(); } }, art('lotusbud', 30), '꽃물결 놀이', v.best ? el('small', {}, `최고 ${v.best}단`) : null), el('small', { class: 'center' }, '높은 단을 깨면 연못에 식구가 와요'), el('div', { class: 'lwkin' }, KIN.map(([at, id, name], i) => el('span', { class: i < v.kin ? 'on' : '', role: 'img', 'aria-label': i < v.kin ? `${name}. 연못에 왔어요` : `${at}단을 깨면 ${josa(name, '이', '가')} 와요` }, art(id, 38), el('b', {}, i < v.kin ? name : `${at}단`))))); };
  // 온실 연못에 식구들을 그린다
  function kin(g, W, H, t) { const n = V().kin; [[.13, .5, 26], [.5, .5, 36], [.88, .52, 34], [.69, .5, 34]].slice(0, n).forEach(([x, y, s], i) => { g.save(); g.translate(W * x + Math.sin(t * .35 + i * 2) * 10, H * y + Math.sin(t + i) * 2); Pics.draw(g, KIN[i][1], s); g.restore(); }); }
  return { POWER, KIN, pond, deal, ready, play, bar, kin, V };
})();
