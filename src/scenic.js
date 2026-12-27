// 모험의 가운데 화면: 장소마다 조작이 전혀 다른 대표 놀이 하나. 걷는 화면 하나를 대신한다
// 논: 참새 쫓기(톡톡). 연못: 연잎 건너기(골라 뛰기). 숲: 도토리 받기(끌기). 야자 숲: 썰물 조개잡이(누르고 있기)
// 습지: 개구리 합창(외워 따라 하기). 폭포: 뗏목 타기(좌우 피하기). 사원: 물길 잇기(돌리는 퍼즐). 호수: 별자리 잇기(한붓그리기)
// 져도 잃는 것은 없다. 별 셋이면 다음 화면에 그 지역다운 야생 베타가 꼭 온다. 한 지역에서 별 여섯 개를 모으면 기념 장식 하나
// S.scenic = { 지역: { n: 한 횟수, star: 가장 많이 받은 별, sum: 모은 별, gift: 장식을 받은 날 } }
const Scenic = (() => {
  const S = () => Core.S, R = Math.random, TAU = Math.PI * 2, px = () => View.style === 'px', pick = a => a[R() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = L => [...L].sort(() => R() - .5), EACH = 6;
  const LIST = {
    field: { name: '참새 쫓기', tip: '볏단에 오는 참새를 톡! 오리는 그냥 둬요', art: 'field5', gift: 'nest', items: ['straw', 'straw', 'wood'], make: sparrows },
    lotus: { name: '연잎 건너기', tip: '가라앉기 전에 다음 연잎을 눌러 뛰어요', art: 'lotus', gift: 'pavilion', items: ['weed', 'marble', 'shell'], make: pads },
    forest: { name: '도토리 받기', tip: '좌우로 끌어 열매를 받아요. 밤송이는 피해요', art: 'forest', low: 1, gift: 'stump', items: ['almond', 'wood', 'almond'], make: nuts },
    nipa: { name: '썰물 조개잡이', tip: '누르면 바다로, 떼면 뭍으로! 파도를 피해요', art: 'nipa', gift: 'shellbed', items: ['shell', 'shell', 'relic'], make: tide },
    marsh: { name: '개구리 합창', tip: '개구리가 노래한 차례대로 눌러요', art: 'marsh', gift: 'lantern', items: ['almond', 'relic', 'marble'], make: choir },
    falls: { name: '뗏목 타기', tip: '왼쪽이나 오른쪽을 눌러 바위를 피해요', art: 'falls', gift: 'minifount', items: ['stone', 'marble', 'stone'], make: rapids },
    ruins: { name: '물길 잇기', tip: '돌을 눌러 돌려 물을 상자까지 이어요', art: 'ruins', gift: 'arch', items: ['relic', 'stone', 'relic'], make: pipes },
    lake: { name: '별자리 잇기', tip: '별에서 별로 끌어, 모든 선을 한 번씩만 지나요', art: 'lake', gift: 'starbit', items: ['stone', 'marble', 'stone'], make: stars } };
  const rec = id => { const s = S(), a = s.scenic = s.scenic || {}; return a[id] = a[id] || { n: 0, star: 0, sum: 0 }; }, look = id => (S().scenic || {})[id];
  const due = T => !!LIST[T.land] && T.n === 1 && !T.feat;

  // ---------- 공통 화면 ----------
  let live = null;
  // 별마다 받는 것. 하는 동안 보이는 것과 끝나고 받는 것이 모두 여기서 나온다
  function loot(id, star) { const o = LIST[id], r = rec(id), got = {}; for (let i = 0; star && i <= star; i++) { const it = o.items[i % o.items.length]; got[it] = (got[it] || 0) + 1; } return { got, coin: star * 3, wild: star === 3 && !o.cold, gift: star > 0 && !r.gift && r.sum + star >= EACH ? DECOR.find(x => x.id === o.gift) : null }; }
  // 하는 동안의 별: 잘한 만큼(play.star)이되, 놀이가 나아가야 하나씩 오른다. 그만두면 이때의 별만큼 받는다
  const GO = [0, .4, .75], reach = p => p >= GO[2] ? 3 : p >= GO[1] ? 2 : 1;
  function start(T, done) {
    const kid = Winter.key(T), o = LIST[kid], lv = Math.min(8, rec(kid).n), sc = World.backdrop(LIST[T.land].art), d = px() ? 1 : Math.min(Games.slow ? 1.25 : 2, devicePixelRatio || 1), W = sc.W, H = sc.H, k = Math.min(W / 390, H / 620);
    const layer = more => el('canvas', { width: W * d, height: H * d, style: `width:${W}px;height:${H}px;left:0;top:0;${more}` }), low = layer(`filter:${World.dark()}`), top = layer('pointer-events:none'), me = World.heroBox(92 * k), pad = el('div', { style: 'position:absolute;inset:0;touch-action:none' }), g = low.getContext('2d'), q = top.getContext('2d');
    $('#scene').append(low, me.c, top, pad);
    const bits = [], pops = [], my = live = { over: 0 }; let hud = null, tipOff = null;
    // C: 놀이마다 받는 도구. man은 주인공의 자리(x, y는 발밑, z는 크기)
    const C = { T, lv, sc, W, H, k, t: 0, man: { x: W / 2, y: H * .9, z: 1, speed: 0, face: 1 }, hero: me.hero,
      spark: (x, y, c, n = 9) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (R() - .5) * 190, vy: -40 - R() * 150, c, t: .7 }); }, say: (s, x, y, c = '#fff', z = 1) => { pops.push({ s, x, y, c, z, t: 1.1 }); if (pops.length > 12) pops.shift(); },
      set: (v, left) => { hud.set(v, left); if (left != null) C.go = 1 - left; }, go: 0, end: (star, wait = .7) => { if (!my.over) { my.over = 1; my.star = now() ? star : 0; my.skip = my.none = !my.star; my.wait = wait; } }, item: (c, id, x, y, s) => { c.save(); c.translate(x, y); Scenes.item(c, id, s, { style: View.style }); c.restore(); },
      pic: (c, id, x, y, s, m) => { c.save(); c.translate(x, y); if (m && m.flip) c.scale(-1, 1); const ok = Pics.draw(c, id, s, m || {}); c.restore(); return ok; },
      fish: (c, x, y, w, face = 1, a = 1) => { if (T.f) { c.save(); c.globalAlpha *= a; Play.wave(c, C.im = C.im || View.snap(T.f, 132, 99, { flare: .5 }), x, y, w, face, C.t); c.restore(); } } };
    // 한 번도 누르지 않았거나 하나도 해내지 못했으면 별도 보상도 없다
    const play = o.make(C), go = () => play.go ? play.go() : C.go, now = () => my.used && play.score && play.score() ? Math.min(play.star(), reach(go())) : 0, quit = () => { if (my.over) return; my.star = now(); my.over = 1; my.skip = !my.star; my.wait = 0; };
    const small = {}, art = it => small[it] = small[it] || (it === 'gift' ? World.pic(o.gift, 40) : World.pic(it, 40, 'item')), what = n => { const z = loot(kid, n); return [...(z.gift ? [[art('gift'), '']] : []), ...(z.wild ? [['net', '']] : []), ...Object.entries(z.got).map(([it, c]) => [art(it), c]), ...(z.coin ? [['coin', z.coin]] : [])]; };
    let shown = ''; function gain() { const n = my.over ? my.star : now(), q = play.star(), next = n < 3 && !my.over && (n < q || play.rise) ? n + 1 : 0, was = GO[Math.max(0, n - 1)], part = !next ? 0 : play.part ? play.part(next) : n ? (go() - was) / (GO[n] - was) : 0, key = n + '|' + next + '|' + Math.round(part * 40); if (key === shown) return; shown = key; const w = next ? what(next) : null, a = loot(kid, n).got, more = w && (w.find(x => x[1] === '' && !(n && what(n).some(y => y[0] === x[0]))) || ['coin', 3]); hud.gain.now(what(n), next ? { next: more, left: '별 ' + next, part } : {}); hud.gain.el.classList.toggle('stuck', !next && n < 3); }
    hud = Play.hud(quit, null, null, { gain: { own: 1, steps: [] } }); hud.gain.most = 6; hud.gain.el.classList.add('wide'); if (play.bare) $('#ui .pmid .pbar').style.visibility = 'hidden'; hud.set(0, 1); Play.tip('sc' + kid, o.tip); { const say = $('#ui .psay'); if (say) { say.style.top = o.low ? 'auto' : 'calc(122px + env(safe-area-inset-top))'; if (o.low) say.style.bottom = 'calc(8px + env(safe-area-inset-bottom))'; tipOff = say; } }
    const at = e => { const b = pad.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; }; let on = false;
    pad.addEventListener('pointerdown', e => { if (my.over || live !== my) return; on = true; my.used = 1; try { pad.setPointerCapture(e.pointerId); } catch (_) {} play.down && play.down(...at(e)); });
    pad.addEventListener('pointermove', e => { if (on && !my.over) play.move && play.move(...at(e)); }); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, () => { if (on) { on = false; play.up && play.up(); } });
    my.C = C; my.play = play; Sound.land(T.land);
    Games.run(low, dt => {
      if (live !== my) return; const stop = sheets.length > 0; if (stop) dt = 0; C.t += dt;
      if (!my.over) play.tick(dt); else if (!stop && (my.wait -= dt) <= 0) return finish(); else play.after && play.after(dt); gain();
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = !px(); play.draw(g, dt);
      const m = C.man, e = m.z || 1; if (m.hide) me.c.style.visibility = 'hidden'; else { me.c.style.visibility = ''; me.c.style.transformOrigin = '50% 100%'; if (me.draw(dt, m.x, m.y, { speed: m.speed, face: m.face })) me.c.style.transform += ` rotate(${(m.turn || 0).toFixed(2)}rad) scale(${e.toFixed(3)})`; else World.put(q, 'hero', m.x, m.y, 92 * k * e, 0, m.face); }
      q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = !px(); play.over && play.over(q, dt);
      for (const b of bits) { b.t -= dt; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; q.globalAlpha = Math.max(0, b.t / .7); q.fillStyle = b.c; q.fillRect(b.x - 2.5, b.y - 2.5, 5, 5); } for (let i = bits.length; i--;) if (bits[i].t <= 0) bits.splice(i, 1);
      q.textAlign = 'center'; q.lineJoin = 'round'; for (const p of pops) { p.t -= dt; p.y -= dt * 36 * k; q.globalAlpha = clamp(p.t * 2.5, 0, 1); q.font = `700 ${22 * k * p.z}px sans-serif`; q.lineWidth = 5; q.strokeStyle = 'rgba(28,44,52,.85)'; const hw = Math.min(W / 2, q.measureText(p.s).width / 2 + 8), tx = clamp(p.x, hw, W - hw), ty = Math.max(84 + 22 * k * p.z, p.y); q.strokeText(p.s, tx, ty, W - 16); q.fillStyle = p.c; q.fillText(p.s, tx, ty, W - 16); } for (let i = pops.length; i--;) if (pops[i].t <= 0) pops.splice(i, 1); q.globalAlpha = 1;
    });
    function finish() {
      live = null; if (tipOff) tipOff.remove(); T.feat = 1; if (my.none) toast('이번에는 빈손이에요. 다음에 또 해 봐요', 2600); if (my.skip) return done(); const id = kid, r = rec(id), star = clamp(my.star || 1, 1, 3), { got, coin, wild, gift: D0 } = loot(id, star); r.n++; r.star = Math.max(r.star, star); r.sum += star;
      S().coin += coin; for (const it in got) T.got[it] = (T.got[it] || 0) + got[it]; if (wild) T.sure = 1; if (T.f) Core.love(T.f, 1);
      const D = DECOR.find(x => x.id === o.gift), gift = !!D0; if (gift) { r.gift = S().day; S().decor[D.id] = (S().decor[D.id] || 0) + 1; } Core.save(); Sound.win(star); if (gift) Sound.big();
      const n = Math.min(EACH, r.sum), p = sheet(o.name, [el('p', { class: 'pstars', 'aria-label': `별 ${star}개` }, [0, 1, 2].map(i => el('i', { class: i < star ? 'on' : '', style: `animation-delay:${.1 + i * .16}s` }, i < star ? '★' : '☆'))),
        el('div', { class: 'tiles' }, [...Object.entries(got).map(([it, c]) => [World.pic(it, 54, 'item'), Trip.itemName(it), '+' + c]), ['coin', null, '+' + coin]].map((x, i) => Easy.loot(x[0], x[1], x[2], i))),
        wild ? el('p', { class: 'row', style: 'justify-content:center' }, pict('net'), el('b', {}, '이곳을 닮은 베타가 기다려요')) : null,
        gift ? el('div', { class: 'note row', style: 'flex-wrap:nowrap' }, World.pic(D.id, 72), el('b', { class: 'grow' }, `기념으로 ${josa(D.name, '을', '를')} 받았어요`)) : r.gift || !D ? null : el('div', { class: 'note row scgoal', style: 'flex-wrap:nowrap', 'aria-label': `별 ${EACH - n}개를 더 모으면 ${D.name}` }, el('span', { class: 'pdots grow' }, Array.from({ length: EACH }, (_, i) => el('i', { class: i < n ? 'on' : '' }, i < n ? '★' : '☆'))), World.pic(D.id, 52))],
        { tap: 1, foot: [btn('계속 가기', () => p.close(), 'wide')], onclose: () => done() });
    }
  }
  // 배경 그림이 늦게 오면 놀이는 그대로 두고 배경만 다시 칠한다
  function refresh() { if (!live) return false; const { sc } = live.C, g = sc.c.getContext('2d'); g.save(); g.imageSmoothingEnabled = !px(); Scenes.paint(g, sc.name, sc.w, sc.h, World.look()); g.restore(); return true; }
  const ink = () => px() ? '#22303f' : 'rgba(58,44,30,.8)', pen = (g, w) => { g.strokeStyle = ink(); g.lineWidth = px() ? 3 : w || 1.8; g.lineJoin = g.lineCap = 'round'; };
  const oval = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
  const glow = (g, x, y, r, c) => { const s = g.createRadialGradient(x, y, 1, x, y, r); s.addColorStop(0, c); s.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // 위에서 본 물: 바탕빛과 흐르는 물결. go는 흘러간 거리
  function water(g, C, a, b, go, y0 = 0) {
    const { W, H, k } = C, q = g.createLinearGradient(0, y0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = px() ? 3 : 2; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < 26; i++) { const x = (i * 149.3) % (W + 60) - 30, y = y0 + (((i * 83.7 + go) % (H - y0 + 40)) + H - y0 + 40) % (H - y0 + 40) - 20, w = (14 + i % 4 * 9) * k, s = Math.sin(C.t * 1.3 + i) * 4 * k; if (y < y0 + 6) continue; g.moveTo(x - w, y + s); g.quadraticCurveTo(x, y - 6 * k + s, x + w, y + s); } g.stroke();
  }
  // 배경 그림의 위쪽 띠를 다시 덮는다(물 위로 먼 산이 보이게)
  const sky = (g, C, part) => { const { sc, W } = C, y1 = sc.y + sc.h * part, d = sc.c.width / sc.w; if (y1 <= 0) return 0; g.drawImage(sc.c, -sc.x * d, Math.max(0, -sc.y * d), W * d, (y1 - Math.max(0, sc.y)) * d, 0, Math.max(0, sc.y), W, y1 - Math.max(0, sc.y)); return y1; };

  // ---------- 초록 논: 참새 쫓기 ----------
  function sparrows(C) {
    const { W, H, k, lv } = C, TIME = 24, base = H * .8, L = Array.from({ length: 5 }, (_, i) => ({ x: W * (.14 + i * .18), y: base + (i % 2) * 26 * k, hp: 3, j: 0, p: i * 1.3 })), B = [], D = []; let t = 0, next = .5, n = 0, duck = 6 + R() * 3; C.man.x = W * .88; C.man.y = H * .97; C.man.face = -1;
    const left = () => L.reduce((a, b) => a + b.hp, 0), star = () => left() >= 12 ? 3 : left() >= 7 ? 2 : 1;
    function bird(from) { const to = pick(L.filter(s => s.hp > 0)); if (!to) return; const side = from == null ? R() < .5 ? -1 : 1 : from; B.push({ x: side < 0 ? -30 : W + 30, y: H * (.2 + R() * .3), to, dx: (R() - .5) * 34 * k, m: 'in', t: 0, face: -side, v: (150 + lv * 8 + R() * 50) * k, p: R() * 6 }); }
    return { star, score: () => n, birds: () => B,
      down(x, y) {
        const b = B.filter(b => b.m !== 'out').map(b => [Math.hypot(b.x - x, b.y - y), b]).sort((a, b) => a[0] - b[0])[0], d = D.find(d => Math.hypot(d.x - x, d.y - 18 * k - y) < 36 * k);
        if (b && b[0] < 50 * k) { b[1].m = 'out'; b[1].face = b[1].x < x ? -1 : 1; n++; Sound.flap(); Sound.buzz(12); C.spark(b[1].x, b[1].y, '#e7cfa5', 7); C.say('훠이!', b[1].x, b[1].y - 16 * k, '#ffe48a'); C.man.face = b[1].x < C.man.x ? -1 : 1; if (n % 6 === 0) C.hero.act('wave'); return; }
        if (d && !d.run) { d.run = 1; Sound.quack(1); C.say('꽥!', d.x, d.y - 40 * k, '#ffc0ae'); const s = L.filter(s => s.hp > 0).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0]; if (s) { s.hp--; s.j = 1; } }
      },
      tick(dt) {
        t += dt; if ((next -= dt) <= 0) { const wave = t > 8 && R() < .22 + lv * .015, side = R() < .5 ? -1 : 1; for (let i = 0; i < (wave ? 3 : 1); i++) bird(wave ? side : null); next = Math.max(.5, 1.12 - lv * .03 - t * .014) * (wave ? 1.7 : 1); }
        if ((duck -= dt) <= 0) { duck = 9; const s = R() < .5 ? 1 : -1; for (let i = 0; i < 3; i++) D.push({ x: s > 0 ? -30 - i * 42 * k : W + 30 + i * 42 * k, y: base - 34 * k, s, i }); }
        for (const b of B) { b.t += dt; if (b.m === 'in') { const gx = b.to.x + b.dx, gy = b.to.y - 58 * k, dx = gx - b.x, dy = gy - b.y, l = Math.hypot(dx, dy), v = b.v * dt; b.face = Math.sign(dx) || b.face; if (l < v) { b.m = 'eat'; b.x = gx; b.y = gy; b.t = 0; } else { b.x += dx / l * v; b.y += dy / l * v + Math.sin(C.t * 7 + b.p) * 1.2 * k; } if (b.to.hp <= 0) b.to = pick(L.filter(s => s.hp > 0)) || b.to; }
          else if (b.m === 'eat') { if (b.t > Math.max(.8, 1.15 - lv * .04)) { b.t = 0; if (b.to.hp > 0) { b.to.hp--; b.to.j = 1; Sound.rustle(); C.spark(b.x, b.y + 20 * k, '#e8c25a', 8); } if (b.to.hp <= 0) b.m = 'out'; } } else { b.x += b.face * 330 * k * dt; b.y -= 260 * k * dt; } }
        for (let i = B.length; i--;) if (B[i].y < -50) B.splice(i, 1); for (const d of D) d.x += d.s * (d.run ? 210 : 62) * k * dt; for (let i = D.length; i--;) if (D[i].s * (D[i].x - W / 2) > W / 2 + 150 * k) D.splice(i, 1); for (const s of L) s.j = Math.max(0, s.j - dt * 3);
        C.set(n, 1 - t / TIME); if (t >= TIME || left() <= 0) { if (left() >= 12) C.hero.act('joy'); C.end(star()); }
      },
      draw(g) {
        for (const d of D) C.pic(g, d.i ? 'duckling' : 'duck', d.x, d.y - Math.abs(Math.sin(C.t * (d.run ? 16 : 7) + d.i)) * 4 * k, (d.i ? 32 : 48) * k, { foot: 1, flip: d.s < 0 });
        for (const s of L) { if (s.hp <= 0) continue; const z = (50 + s.hp * 12) * k; g.fillStyle = 'rgba(40,50,30,.26)'; oval(g, s.x, s.y, z * .4, z * .11); g.save(); g.translate(s.x, s.y + z * .05); g.rotate(Math.sin(s.j * 16) * s.j * .16); g.translate(0, -z * .56); g.rotate(-.62); Pics.draw(g, 'straw', z); g.restore(); }   // 볏단은 세워 두고, 다 빼앗기면 그림자도 없앤다
        for (const b of B) { const fly = b.m !== 'eat' && Math.sin(C.t * 24 + b.p) > 0; g.save(); g.translate(b.x, b.y); g.scale(b.face, 1); if (b.m === 'eat') g.rotate(Math.max(0, Math.sin(b.t * 14)) * .5); Pics.draw(g, b.m === 'eat' ? 'sparrow' : fly ? 'sparrowfly' : 'sparrow', 46 * k); g.restore(); }
      } };
  }

  // ---------- 연꽃 연못: 연잎 건너기 ----------
  function pads(C) {
    const { W, H, k, lv } = C, N = 10 + Math.min(5, lv), GAP = 112 * k, L = [], hold = Math.max(1.05, 2.4 - lv * .13), man = C.man; let cam = 0, on = null, jump = null, falls = 0, n = 0, sink = 0, wet = 0, all = 0, ghost = [W / 2, 0], last = null;
    let x = W / 2; for (let r = 1; r <= N; r++) { x = clamp(x + (R() < .5 ? -1 : 1) * (50 + R() * 85) * k, 60 * k, W - 60 * k); const good = R() < .55; L.push({ r, x, y: r * GAP, z: 1, dew: good, p: R() * 6, sway: r > 3 && R() < .25 + lv * .06 ? (16 + R() * 20) * k : 0 }); if (good) all++;
      if (R() < .7) { const o = x < W / 2 ? x + (112 + R() * 50) * k : x - (112 + R() * 50) * k; if (o > 44 * k && o < W - 44 * k) { L.push({ r, x: o, y: r * GAP + (R() - .5) * 26 * k, z: .7, weak: 1, dew: !good, p: R() * 6, sway: 0 }); if (!good) all++; } } }
    const end = (N + 1) * GAP, Y = y => H * .79 - y + cam, X = p => p.x + Math.sin(C.t * .9 + p.p) * p.sway, star = () => !falls && n >= all * .6 ? 3 : falls <= 2 ? 2 : 1; man.z = .8;
    const from = () => on ? [X(on), on.y] : last ? [X(last), last.y] : [W / 2, -56 * k];
    return { star, go: () => C.t && C.far || 0, score: () => n, bare: 0, L, get on() { return on; }, get falls() { return falls; }, to: p => [X(p), Y(p.y)],
      down(x, y) {
        if (jump || wet > 0) return; const [ax, ay] = from(), row = on ? on.r : 0, wy = H * .79 + cam - y; if (row === N && wy > end - 90 * k) { jump = { a: [ax, ay], b: [W / 2, end + 14 * k], t: 0, out: 1 }; Sound.dash(); return; }
        const c = L.filter(p => p !== on && p.r > row - 1 && p.r <= row + 1 && !p.gone).map(p => [Math.hypot(X(p) - x, p.y - wy), p]).sort((a, b) => a[0] - b[0])[0]; if (!c || c[0] > 78 * k) return; const p = c[1]; jump = { a: [ax, ay], p, t: 0 }; man.face = X(p) < ax ? -1 : 1; Sound.dash();
      },
      tick(dt) {
        if (wet > 0) { if ((wet -= dt) <= 0) { man.hide = 0; sink = 0; if (on) on.down = 0; } } else if (jump) { jump.t += dt / .34; if (jump.t >= 1) { if (jump.out) { man.x = W / 2; man.y = Y(end + 14 * k); jump = null; C.hero.act('joy'); return C.end(star(), 1); } last = on = jump.p; jump = null; sink = 0; Sound.pop(); Sound.buzz(8); C.spark(X(on), Y(on.y), '#dff6fb', 5); if (on.dew) { on.dew = 0; n++; Sound.glow(Math.min(9, n - 1)); C.spark(X(on), Y(on.y) - 20 * k, '#ffd9e6', 10); } } }
        else if (on) { sink += dt / (hold * (on.weak ? .6 : 1)); on.down = sink; if (sink >= 1) { falls++; wet = .75; man.hide = 1; Sound.plop(); Sound.buzz(40); C.spark(X(on), Y(on.y), '#dff6fb', 24); C.say('풍덩!', X(on), Y(on.y) - 30 * k, '#c9efff'); on.down = 0; } }
        for (const p of L) if (p !== on && p.down) p.down = Math.max(0, p.down - dt * 2);
        let fx, fy, up = 0; if (jump) { const b = jump.b || [X(jump.p), jump.p.y], u = Math.min(1, jump.t); fx = jump.a[0] + (b[0] - jump.a[0]) * u; fy = jump.a[1] + (b[1] - jump.a[1]) * u; up = Math.sin(u * Math.PI) * 46 * k; man.speed = 0; } else [fx, fy] = from();
        cam += (Math.max(0, Math.min(end - H * .5, fy - GAP * .4)) - cam) * Math.min(1, dt * 5); man.x = fx; man.y = Y(fy) - up + (on && !jump ? clamp(sink, 0, 1) ** 2 * 12 * k : 0) + 4 * k; ghost[0] += (fx - ghost[0]) * Math.min(1, dt * 2.2); ghost[1] += (fy - 46 * k - ghost[1]) * Math.min(1, dt * 2.2); C.set(n, clamp(fy / end, 0, 1)); C.far = clamp(fy / end, 0, 1);
      },
      draw(g) {
        const t = C.t; water(g, C, px() ? '#a5d6cf' : '#bfe0d6', px() ? '#6fb5b0' : '#8cc4b8', cam);
        for (let i = 0; i < 9; i++) { const y = Y(i * 190 * k + 40 * k); if (y > -60 && y < H + 60) { C.pic(g, i % 3 ? 'duckweed' : 'lotusopen', i % 2 ? 14 * k : W - 14 * k, y, 74 * k); } }
        C.fish(g, ghost[0], Y(ghost[1]), 78 * k, man.face, .6);
        const bank = (y, h) => { g.fillStyle = px() ? '#7fae5a' : '#9dbb78'; g.beginPath(); g.moveTo(0, y); for (let i = 0; i <= 8; i++) g.lineTo(W * i / 8, y + Math.sin(i * 2.1) * 9 * k); g.lineTo(W, y + h); g.lineTo(0, y + h); g.fill(); g.fillStyle = px() ? '#e6cf9c' : '#ecd9ae'; oval(g, W / 2, y + Math.sign(h) * 44 * k, 92 * k, 27 * k); }; const a = Y(-26 * k); if (a < H + 30) { bank(a, H); C.pic(g, 'bush', W * .12, a + 22 * k, 60 * k); C.pic(g, 'bush', W * .9, a + 30 * k, 54 * k); } const b = Y(end - 22 * k); if (b > -140 * k) { bank(b, -H); C.pic(g, 'gazebo', W * .78, b - 14 * k, 128 * k, { foot: 1 }); }
        for (const p of [...L].sort((a, b) => b.y - a.y)) { const y = Y(p.y), x0 = X(p); if (y < -50 || y > H + 50) continue; const s = clamp(p.down || 0, 0, 1), r = 43 * k * p.z * (1 - s * .22), shake = s > .55 ? Math.sin(t * 34) * 2.5 * k : 0, next = !jump && (p.r === (on ? on.r : 0) + 1); if (next) { g.strokeStyle = `rgba(255,255,255,${.5 + .35 * Math.sin(t * 5)})`; g.lineWidth = 3 * k; g.beginPath(); g.ellipse(x0, y, r * 1.22, r * .62, 0, 0, TAU); g.stroke(); }
          g.save(); g.translate(x0 + shake, y + s * 5 * k); g.globalAlpha = 1 - s * .45; pen(g, 1.8); g.fillStyle = p.weak ? (px() ? '#a9c65f' : '#b9cb7c') : (px() ? '#5f9f4e' : '#7dac68'); g.beginPath(); g.moveTo(0, 0); g.ellipse(0, 0, r, r * .5, 0, .5, TAU + .18); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1.2; g.globalAlpha *= .5; for (let i = 0; i < 7; i++) { const a = .8 + i * .82; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * .86, Math.sin(a) * r * .42); g.stroke(); } g.restore(); if (p.dew) C.pic(g, 'lotusbud', x0, y + 6 * k + Math.sin(t * 2 + p.p) * 2, 44 * k, { foot: 1 }); }
      } };
  }

  // ---------- 숲속 개울: 도토리 받기 ----------
  function nuts(C) {
    const { W, H, k, lv, man } = C, TIME = 25, L = [], foot = H * .93; let t = 0, want = W / 2, next = .6, n = 0, good = 0, seen = 0, ouch = 0, sq = { x: W * .3, to: W * .7, face: 1, toss: 0 }, run = 0; man.y = foot; man.x = W / 2;
    const KIND = [['nut', 1, 1], ['almond', 1, .55], ['nut', 1, 1], ['berry', 2, .9], ['maple', 1, .5]], star = () => { const r = good / Math.max(1, seen); return r >= .78 ? 3 : r >= .48 ? 2 : 1; };
    return { star, rise: 1, score: () => n, L, down: x => want = x, move: x => want = x,
      tick(dt) {
        t += dt; ouch = Math.max(0, ouch - dt); sq.toss = Math.max(0, sq.toss - dt * 3); const v = (190 + lv * 14) * k * dt; sq.face = Math.sign(sq.to - sq.x) || 1; if (Math.abs(sq.to - sq.x) < v) sq.to = W * (.1 + R() * .8); else sq.x += sq.face * v;
        if ((next -= dt) <= 0 && t < TIME - 1.6) { const bad = t > 3 && R() < .2 + lv * .025, c = bad ? ['burr', 0, 1.1] : R() < .06 ? ['relic', 4, .9] : pick(KIND); L.push({ id: c[0], v: c[1], x: sq.x, y: H * .2, vy: (70 + R() * 40) * k, vx: (R() - .5) * 120 * k, w: c[2], a: 0, p: R() * 6 }); sq.toss = 1; next = Math.max(.34, .82 - lv * .035 - t * .013); if (!bad) seen++; if (R() < .15) Sound.chit(); }
        const dx = want - man.x, m = (ouch ? 0 : 560 * k) * dt, go = clamp(dx, -m, m); man.x = clamp(man.x + go, 34 * k, W - 34 * k); man.speed = Math.abs(go) > .4 ? 2.4 : 0; if (Math.abs(dx) > 5) man.face = Math.sign(dx); const cy = foot - 96 * k;
        for (const o of L) { o.vy += 240 * o.w * k * dt; if (o.w < .6) { o.vy = Math.min(o.vy, 150 * k); o.x += Math.sin(C.t * 3 + o.p) * 70 * k * dt; } o.y += o.vy * dt; o.x = clamp(o.x + o.vx * dt, 18 * k, W - 18 * k); o.vx *= 1 - dt; o.a += dt * (o.id === 'burr' ? 4 : 2.4);
          if (!o.off && o.y > cy - 14 * k && o.y < cy + 26 * k && Math.abs(o.x - man.x) < 48 * k) { o.off = 1; if (o.id === 'burr') { ouch = .7; run = 0; n = Math.max(0, n - 2); Sound.bonk(); Sound.buzz(50); C.say('따가워!', man.x, cy - 24 * k, '#ffc0ae'); C.spark(o.x, o.y, '#8a6a3a', 12); } else { good++; run++; const v = o.v + (run >= 8 ? 1 : 0); n += v; Sound.bite(Math.min(9, run)); Sound.buzz(8); C.say('+' + v, o.x, cy - 18 * k, run >= 8 ? '#ffe48a' : '#fff'); C.spark(o.x, o.y, '#e6b36a', 5); } }
          if (!o.off && o.y > foot + 4 * k) { o.off = 1; if (o.id !== 'burr') { run = 0; C.spark(o.x, foot, '#c9a070', 4); } } }
        for (let i = L.length; i--;) if (L[i].off) L.splice(i, 1); C.set(n, 1 - t / TIME); if (t >= TIME) { if (star() === 3) C.hero.act('joy'); C.end(star()); }
      },
      draw(g) {
        g.strokeStyle = px() ? '#4a3524' : '#6b4d34'; g.lineWidth = 15 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, H * .215); g.quadraticCurveTo(W / 2, H * .19, W + 10, H * .22); g.stroke(); g.strokeStyle = px() ? '#6d5036' : '#8d6a49'; g.lineWidth = 6 * k; g.beginPath(); g.moveTo(-10, H * .211); g.quadraticCurveTo(W / 2, H * .186, W + 10, H * .216); g.stroke(); for (let i = 0; i < 7; i++) C.pic(g, 'bush', W * (i / 6), H * .19 + (i % 2) * 8 * k - 16 * k, 54 * k);
        C.pic(g, 'squirrel', sq.x, H * .2 - Math.abs(Math.sin(C.t * 12)) * 5 * k + sq.toss * 5 * k, 60 * k, { foot: 1, flip: sq.face < 0 });
        for (const o of L) { g.fillStyle = 'rgba(20,30,20,.22)'; const u = clamp((o.y - H * .2) / (foot - H * .2), 0, 1); oval(g, o.x, foot + 2 * k, 17 * k * u, 5 * k * u); g.save(); g.translate(o.x, o.y); g.rotate(o.w < .6 ? Math.sin(C.t * 3 + o.p) * .7 : o.a); if (o.id === 'burr') burr(g, 17 * k); else Pics.draw(g, o.id, 38 * k); g.restore(); }
      },
      over(q) { const y = man.y - 96 * k; q.save(); q.translate(man.x, y + (ouch ? Math.sin(C.t * 50) * 4 * k : 0)); Pics.draw(q, 'raft', 104 * k); q.restore(); } };
  }
  function burr(g, r) { pen(g, 1.4); g.strokeStyle = px() ? '#3c3a1c' : '#5c5a2c'; g.fillStyle = px() ? '#8f9a3f' : '#a3a857'; g.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, b = i % 2 ? r * .72 : r * 1.28; g.lineTo(Math.cos(a) * b, Math.sin(a) * b); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 2.4, b = r * .16 * (i % 4); g.moveTo(Math.cos(a) * b, Math.sin(a) * b); g.lineTo(Math.cos(a) * (b + r * .3), Math.sin(a) * (b + r * .3)); } g.stroke(); }

  // ---------- 바닷가 야자 숲: 썰물 조개잡이 ----------
  function tide(C) {
    const { W, H, k, lv, man } = C, TIME = 32, shore = H * .87, sea = H * .3, span = shore - sea - 26 * k, warn = Math.max(.62, 1.1 - lv * .06); let t = 0, d = 0, held = false, bag = [], bank = 0, wave = { m: 'low', t: 3.4 + R() * 1.4, y: 0, reach: 0 }, back = 0, L = [], lost = 0, fast = 0;
    const X = u => W / 2 + Math.sin(u * 7) * 74 * k, Y = u => shore - u * span, KIND = [['shell', 1], ['shell', 1], ['stone', 2], ['marble', 3], ['relic', 5]], star = () => bank >= 38 ? 3 : bank >= 20 ? 2 : 1;
    const lay = () => { L = KIND.map(([id, v], i) => ({ id, v, u: .24 + i * .178 + (R() - .5) * .04, p: R() * 6 })); }; lay(); const crabs = [0, 1, 2].map(i => ({ x: W * (.1 + i * .37), y: shore - span * (.2 + i * .25), s: i % 2 ? 1 : -1 }));
    return { star, go: () => 1, rise: 1, part: n => n === 3 ? (bank - 20) / 18 : n === 2 ? bank / 20 : 0, score: () => bank, get d() { return d; }, get wave() { return wave; }, down: () => { held = true; fast = 1; }, up: () => { held = false; },
      tick(dt) {
        t += dt; if (back > 0) { back -= dt; d = Math.max(0, d - dt * 1.7); man.turn = Math.sin(C.t * 20) * .3; if (back <= 0) man.turn = 0; }
        else { const u = held ? .36 : -.66, was = d; d = clamp(d + u * dt, 0, 1); man.speed = d !== was ? 2 : 0; const s = X(d) - X(was); if (Math.abs(s) > .05) man.face = Math.sign(s); for (const o of [...L]) if (Math.abs(o.u - d) < .035) { L.splice(L.indexOf(o), 1); bag.push(o); Sound.pop(); Sound.buzz(10); C.say('+' + o.v, X(d) + 26 * k, Y(d) - 60 * k, '#fff'); }
          if (d <= .02 && was > .02 && bag.length) { const v = bag.reduce((a, o) => a + o.v, 0) + (bag.length === 5 ? 3 : 0); bank += v; Sound.good(); Sound.buzz(25); C.say((bag.length === 5 ? '싹쓸이! +' : '+') + v, W / 2, shore - 104 * k, '#ffe48a', 1.35); C.spark(W / 2, shore - 50 * k, '#ffd966', 16); bag = []; lay(); } if (d <= .02 && L.length < 5 && !bag.length) lay(); }
        const w = wave; w.t -= dt; if (w.m === 'low' && w.t <= 0) { w.m = 'warn'; w.t = warn; Sound.splash(); C.say('쏴아', W / 2, sea + 14 * k, '#eafcff', 1.2); } else if (w.m === 'warn' && w.t <= 0) { w.m = 'in'; w.reach = R() < .3 ? .96 : .5 + R() * .4; } else if (w.m === 'in') { w.y += dt * (1.15 + lv * .05); if (w.y >= w.reach) { w.m = 'out'; } } else if (w.m === 'out') { w.y -= dt * .85; if (w.y <= 0) { w.y = 0; w.m = 'low'; w.t = Math.max(1.6, 2.6 + R() * 3.2 - lv * .1); } }
        if (w.m === 'in' && back <= 0 && d > .04 && 1 - d < w.y) { back = .7; Sound.splash(); Sound.buzz(60); lost++; C.spark(man.x, man.y - 20 * k, '#e4f8ff', 26); C.say(bag.length ? '앗, 놓쳤다!' : '첨벙!', man.x, man.y - 70 * k, '#c9efff'); bag = []; held = false; }
        man.x = X(d); man.y = Y(d); man.z = 1 - d * .3; for (const c of crabs) { c.x += c.s * 26 * k * dt; if (c.x < 20 || c.x > W - 20) c.s *= -1; } C.set(bank, 1 - t / TIME); if (t >= TIME && (d <= .02 || t > TIME + 3)) { if (star() === 3) C.hero.act('joy'); C.end(star()); }
      },
      draw(g) {
        const P = px(), y0 = sky(g, C, .2), q = g.createLinearGradient(0, sea, 0, H); q.addColorStop(0, P ? '#a68f63' : '#c2ad84'); q.addColorStop(.75, P ? '#d9be86' : '#e6d2a4'); q.addColorStop(1, P ? '#ead6a2' : '#f1e2bd'); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); g.strokeStyle = 'rgba(120,96,58,.25)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = sea + 20 * k + i * 27 * k, x = (i * 113) % W; g.beginPath(); g.moveTo(x - 40 * k, y); g.quadraticCurveTo(x, y - 7 * k, x + 40 * k, y); g.stroke(); }
        g.setLineDash([2, 14 * k]); g.lineCap = 'round'; g.lineWidth = 6 * k; g.strokeStyle = 'rgba(130,102,62,.4)'; g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(X(i / 30), Y(i / 30)); g.stroke(); g.setLineDash([]); for (const c of crabs) C.pic(g, 'crab', c.x, c.y - Math.abs(Math.sin(C.t * 8 + c.x * .1)) * 2, 28 * k, { foot: 1 });
        for (const o of L) { glow(g, X(o.u), Y(o.u) - 10 * k, (20 + o.v * 3) * k, 'rgba(255,246,190,.8)'); C.item(g, o.id, X(o.u), Y(o.u) - 12 * k - Math.abs(Math.sin(C.t * 2.4 + o.p)) * 3 * k, (27 + o.v * 2) * k); }
        const w = wave, sh = w.m === 'warn' ? -10 * k * (1 - w.t / warn) : 0, y = sea + sh + w.y * span + 26 * k * w.y, s = g.createLinearGradient(0, y0, 0, y); s.addColorStop(0, P ? '#5aa6b2' : '#8fc3c4'); s.addColorStop(1, w.m === 'warn' ? '#3f8c9e' : 'rgba(112,190,194,.82)'); g.fillStyle = s; const edge = () => { for (let i = 0; i <= 14; i++) g.lineTo(W * i / 14, y + Math.sin(i * 1.3 + C.t * 2.4) * 7 * k); }; g.beginPath(); g.moveTo(0, y0); edge(); g.lineTo(W, y0); g.closePath(); g.fill(); g.strokeStyle = '#fbffff'; g.lineWidth = (w.m === 'in' ? 13 : w.m === 'warn' ? 8 : 5) * k; g.beginPath(); edge(); g.stroke(); if (w.m === 'warn' && Math.sin(C.t * 26) > 0) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5 * k; g.beginPath(); for (let i = 0; i <= 14; i++) g.lineTo(W * i / 14, y - 26 * k + Math.sin(i * 1.6 + C.t * 5) * 7 * k); g.stroke(); }
        g.fillStyle = P ? '#8fae5a' : '#a9bd7c'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, shore + 26 * k); for (let i = 0; i <= 8; i++) g.lineTo(W * i / 8, shore + (20 + Math.sin(i * 2) * 6) * k); g.lineTo(W, H); g.fill(); C.pic(g, 'bush', W * .08, shore + 40 * k, 74 * k); C.pic(g, 'bush', W * .94, shore + 44 * k, 66 * k);
      },
      over(q) { const n = bag.length; bag.forEach((o, i) => C.item(q, o.id, man.x + (i - (n - 1) / 2) * 22 * k, man.y - 112 * k * man.z - 6 * k, 25 * k)); } };
  }

  // ---------- 붉은 습지: 개구리 합창 ----------
  function choir(C) {
    const { W, H, k, lv, man } = C, F = [[.27, .5, 'l2', 0], [.73, .5, 'l4', 2], [.27, .7, 'l7', 4], [.73, .7, 'l8', 5]].map(([x, y, pad, note]) => ({ x: W * x, y: H * y, pad, note, j: 0 })), ROUNDS = 4, first = Math.min(4, 2 + (lv / 3 | 0)), beat = Math.max(.3, .56 - lv * .03); let seq = [], m = 'wait', i = 0, t = .9, round = 0, miss = 0, fog = 1, cheer = 0; man.x = W * .5; man.y = H * .97; man.z = .9;
    const add = () => { let a; do a = R() * 4 | 0; while (seq.length > 1 && seq.at(-1) === a && seq.at(-2) === a); seq.push(a); }; for (let n = 0; n < first; n++) add(); const sing = a => { const f = F[a]; f.j = 1; Sound.glow(f.note); Sound.croak(); C.say('♪', f.x + 34 * k, f.y - 66 * k, '#fff2a8', 1.3); }, star = () => miss === 0 ? 3 : miss === 1 ? 2 : 1;
    return { star, bare: 1, go: () => round / ROUNDS, score: () => round, get seq() { return seq; }, get mode() { return m; },
      down(x, y) {
        if (m !== 'you') return; const a = F.map((f, n) => [Math.hypot(f.x - x, f.y - 26 * k - y), n]).sort((a, b) => a[0] - b[0])[0]; if (a[0] > 82 * k) return; const n = a[1]; sing(n); Sound.buzz(12);
        if (n !== seq[i]) { miss++; Sound.no(); Sound.buzz(50); F[n].bad = .6; C.say(miss > 2 ? '다음에 또!' : '다시 들어요', W / 2, H * .36, '#ffc0ae', 1.1); if (miss > 2) return C.end(1); m = 'wait'; t = 1.1; i = 0; return; }
        if (++i === seq.length) { round++; cheer = 1; Sound.good(); C.set(round); for (const f of F) C.spark(f.x, f.y - 30 * k, '#ffe48a', 6); if (round === ROUNDS) { C.hero.act('joy'); F.forEach((f, n) => setTimeout(() => { if (live && live.C === C) sing(n); }, 180 * n)); return C.end(star(), 1.4); } add(); if (lv > 5 && round > 2) add(); i = 0; m = 'wait'; t = 1.15; }
      },
      tick(dt) { fog += ((1 - round / ROUNDS) - fog) * Math.min(1, dt * 1.6); cheer = Math.max(0, cheer - dt); for (const f of F) { f.j = Math.max(0, f.j - dt * 2.6); f.bad = Math.max(0, (f.bad || 0) - dt); } if (m === 'you') return; if ((t -= dt) > 0) return; if (m === 'wait') { m = 'show'; i = 0; } if (i < seq.length) { sing(seq[i++]); t = beat; } else { m = 'you'; i = 0; C.say('따라 해요', W / 2, H * .36, '#fff', 1.1); } }, after(dt) { fog *= Math.max(0, 1 - dt * 2); for (const f of F) f.j = Math.max(0, f.j - dt * 2.6); },
      draw(g) {
        const P = px(), y0 = sky(g, C, .33); { g.save(); g.beginPath(); g.moveTo(0, y0); for (let i = 0; i <= 10; i++) g.lineTo(W * i / 10, y0 + Math.sin(i * 1.7) * 6 * k); g.lineTo(W, H); g.lineTo(0, H); g.clip(); water(g, C, P ? '#d9824e' : '#e0a071', P ? '#8a3a24' : '#a5553a', C.t * 6, y0 - 8 * k); g.restore(); } for (const [x, y, s] of [[.03, .44, 70], [.97, .43, 78], [.5, .4, 50], [.04, .86, 84], [.95, .87, 80]]) C.pic(g, 'bush', W * x, H * y, s * k);
        C.fish(g, W / 2 + Math.sin(C.t * .7) * W * .16, H * .605, (86 + cheer * 24) * k, Math.cos(C.t * .7) < 0 ? -1 : 1, .95);
        F.forEach((f, n) => { if (f.j > .1) glow(g, f.x, f.y - 26 * k, 92 * k, 'rgba(255,236,150,.85)'); if (f.bad) glow(g, f.x, f.y - 26 * k, 80 * k, 'rgba(230,80,60,.7)'); if (m === 'you') { g.strokeStyle = `rgba(255,250,220,${.35 + .25 * Math.sin(C.t * 4)})`; g.lineWidth = 3 * k; g.beginPath(); g.ellipse(f.x, f.y + 4 * k, 66 * k, 26 * k, 0, 0, TAU); g.stroke(); } C.pic(g, f.pad, f.x + (n % 2 ? 36 : -36) * k, f.y + 2 * k, 66 * k); g.fillStyle = P ? '#5f9f4e' : '#7dac68'; pen(g, 1.8); g.beginPath(); g.ellipse(f.x, f.y + 6 * k, 48 * k, 19 * k, 0, 0, TAU); g.fill(); g.stroke(); const up = Math.sin(Math.min(1, f.j) * Math.PI) * 22 * k; g.save(); g.translate(f.x, f.y + 10 * k - up); g.scale(n % 2 ? -1 : 1, 1 + f.j * .1); Pics.draw(g, 'treefrog', 82 * k, { foot: 1 }); g.restore(); });
      },
      over(q) { if (fog < .03) return; const n = 7; q.fillStyle = `rgba(240,206,182,${fog * .16})`; q.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { const x = ((i * 137 + C.t * (10 + i * 3)) % (W + 320)) - 160, y = H * (.3 + i * .1), r = 150 * k, s = q.createRadialGradient(x, y, 4, x, y, r); s.addColorStop(0, `rgba(255,232,214,${fog * .5})`); s.addColorStop(1, 'rgba(255,232,214,0)'); q.fillStyle = s; q.fillRect(x - r, y - r, r * 2, r * 2); } } };
  }

  // ---------- 폭포 골짜기: 뗏목 타기 ----------
  const rock = (g, x, y, s) => { g.save(); g.translate(x, y); Scenes.decor(g, 'bigrock', s, { style: View.style }); g.restore(); };
  function rapids(C) {
    const { W, H, k, lv, man } = C, TIME = 26, LANE = [W * .23, W * .5, W * .77], ry = H * .8, L = []; let t = 0, lane = 1, x = LANE[1], go = 0, next = 0, n = 0, hits = 0, all = 0, air = 0, spin = 0, safe = 0; man.z = .82;
    const speed = () => (225 + lv * 9 + t * 4.5) * k * (safe > 0 ? .6 : 1), star = () => hits === 0 && n >= all * .5 ? 3 : hits <= 2 ? 2 : 1, shift = d => { lane = clamp(lane + d, 0, 2); man.face = d; Sound.dash(); };
    let free = 1; function row() { free = clamp(free + pick([-1, 0, 1]), 0, 2); const y = -60 * k, hard = R() < .4 + lv * .03; const S3 = [0, 1, 2].filter(i => i !== free), rocks = hard ? S3 : [pick(S3)]; for (const i of rocks) L.push({ k: 'rock', i, y: y + (R() - .5) * 30 * k, s: .9 + R() * .25, p: R() * 6 }); const r = R(); if (r < .5) for (let j = 0; j < 3; j++) { L.push({ k: 'coin', i: free, y: y - j * 40 * k }); all++; } else if (r < .72) { L.push({ k: 'item', id: pick(['stone', 'marble']), i: free, y, v: 3 }); all += 3; } else if (r < .86) L.push({ k: 'ramp', i: free, y }); }
    return { star, score: () => n, L, LANE, get lane() { return lane; }, get hits() { return hits; }, down: px0 => { if (Math.abs(px0 - x) > 16 * k) shift(px0 < x ? -1 : 1); },
      tick(dt) {
        t += dt; safe = Math.max(0, safe - dt); spin = Math.max(0, spin - dt * 1.6); air = Math.max(0, air - dt / .85); const v = speed() * dt; go += v; if ((next -= v) <= 0 && t < TIME - 2.2) { row(); next = (205 - Math.min(30, lv * 5)) * k; } x += (LANE[lane] - x) * (1 - Math.exp(-dt * 13)); const up = Math.sin(air * Math.PI) * 54 * k;
        for (const o of L) { o.y += v; const near = Math.abs(LANE[o.i] - x) < 46 * k && Math.abs(o.y - ry) < (o.k === 'rock' ? 36 : 44) * k; if (!near || o.off) continue; if (o.k === 'rock') { if (air > .08 || safe > 0) continue; o.off = 1; hits++; safe = 1.1; spin = 1; n = Math.max(0, n - 2); Sound.bonk(); Sound.buzz(60); C.spark(x, ry, '#e8fbff', 20); C.say('쿵!', x, ry - 90 * k, '#ffc0ae'); } else if (o.k === 'ramp') { o.off = 1; air = 1; Sound.good(); Sound.buzz(20); C.spark(x, ry, '#ffffff', 18); C.say('휘익!', x, ry - 100 * k, '#c9f7ff', 1.2); } else { o.off = 1; n += o.v || 1; o.v ? Sound.good() : Sound.coin(); C.spark(x, ry - 20 * k, '#ffd966', 6); C.say('+' + (o.v || 1), x, ry - 80 * k, '#ffe48a'); } }
        for (let i = L.length; i--;) if (L[i].y > H + 60 || L[i].off && L[i].k !== 'rock') L.splice(i, 1); man.x = x - 6 * k; man.y = ry + 8 * k - up + Math.sin(C.t * 6) * 2 * k; man.turn = Math.sin(spin * 12) * spin * .3; C.set(n, 1 - t / TIME); if (t >= TIME) { if (star() === 3) C.hero.act('joy'); C.end(star()); }
      },
      draw(g) {
        const P = px(), y0 = sky(g, C, .27); water(g, C, P ? '#8ed8dc' : '#a9dcdc', P ? '#3f9fae' : '#6bbcc4', go, y0); const f = g.createLinearGradient(0, y0 - 16 * k, 0, y0 + 46 * k); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(.35, 'rgba(255,255,255,.92)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, y0 - 16 * k, W, 62 * k); g.save(); g.beginPath(); g.rect(0, y0 + 4 * k, W, H); g.clip();
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3 * k; g.beginPath(); for (let i = 0; i < 18; i++) { const a = (i * 67.7) % W, b = (i * 91 + go * 1.25) % (H + 60) - 30; g.moveTo(a, b); g.lineTo(a, b + 26 * k); } g.stroke(); for (let i = 0; i < 9; i++) { const y = (i * 104 * k + go) % (936 * k) - 60 * k; if (i % 2) { C.pic(g, 'bush', 4 * k, y, 84 * k); rock(g, W - 4 * k, y + 76 * k, 104 * k); } else { rock(g, 4 * k, y + 76 * k, 96 * k); C.pic(g, 'bush', W - 2 * k, y, 80 * k); } }
        for (const o of L) { const ox = LANE[o.i]; if (o.k === 'rock') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5 * k; g.beginPath(); g.ellipse(ox, o.y + 10 * k, 50 * k * o.s, 27 * k * o.s, 0, 0, Math.PI); g.stroke(); rock(g, ox, o.y + 32 * k * o.s, 118 * k * o.s); } if (o.k === 'coin') C.pic(g, 'coin', ox, o.y, 27 * k); if (o.k === 'item') { glow(g, ox, o.y, 34 * k, 'rgba(255,246,190,.9)'); C.item(g, o.id, ox, o.y, 42 * k); } if (o.k === 'ramp') { for (let j = 0; j < 3; j++) { g.strokeStyle = `rgba(255,255,255,${.95 - j * .2})`; g.lineWidth = 8 * k; g.lineCap = g.lineJoin = 'round'; const b = o.y + j * 17 * k - (C.t * 60 % 17) * k * .4; g.beginPath(); g.moveTo(ox - 32 * k, b + 12 * k); g.lineTo(ox, b - 8 * k); g.lineTo(ox + 32 * k, b + 12 * k); g.stroke(); } } } g.restore();
        const up = Math.sin(air * Math.PI) * 54 * k; g.fillStyle = `rgba(20,70,80,${.3 - air * .1})`; oval(g, x, ry + 14 * k, 46 * k, 18 * k); if (safe > 0 && Math.sin(C.t * 40) > .4) g.globalAlpha = .55; g.save(); g.translate(x, ry - up); g.rotate(Math.sin(spin * 12) * spin * .3 + (LANE[lane] - x) * .003); pen(g, 1.8); for (let i = -2; i <= 2; i++) { g.fillStyle = i % 2 ? '#b98549' : '#a87440'; g.beginPath(); g.roundRect(i * 18 * k - 9 * k, -30 * k, 18 * k, 64 * k, px() ? 0 : 8 * k); g.fill(); g.stroke(); } g.fillStyle = '#e6cf9c'; for (const y of [-18, 16]) { g.beginPath(); g.rect(-46 * k, y * k, 92 * k, 6 * k); g.fill(); g.stroke(); } if (C.T.f) { C.pic(g, 'jar', 31 * k, 12 * k, 52 * k, { foot: 1 }); C.fish(g, 31 * k, -8 * k, 25 * k, 1); } g.restore(); g.globalAlpha = 1;
      } };
  }

  // ---------- 잠긴 옛 사원: 물길 잇기 ----------
  // 칸의 길은 위1 오른2 아래4 왼8. 톡 누르면 시계 방향으로 돈다
  const turn = v => (v << 1 | v >> 3) & 15, DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  function board(cols, rows) {
    for (;;) { const s = R() * cols | 0, e = R() * cols | 0, path = [[s, 0]], used = new Set([s]); let ok = false; for (let i = 0; i < 90; i++) { const [x, y] = path.at(-1); if (y === rows - 1 && x === e) { ok = true; break; } const L = DIR.map(d => [x + d[0], y + d[1]]).filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !used.has(b * cols + a)); if (!L.length) break; const c = pick(L); used.add(c[1] * cols + c[0]); path.push(c); }
      if (!ok || path.length < rows + 2 || path.length > cols * rows * .72) continue; const B = Array.from({ length: cols * rows }, () => pick([5, 10, 3, 6, 12, 9, 7, 14])); let need = 0;
      path.forEach(([x, y], i) => { const go = (a, b) => DIR.find(d => d[0] === b[0] - a[0] && d[1] === b[1] - a[1]), v = (i ? go([x, y], path[i - 1])[2] : 1) | (i < path.length - 1 ? go([x, y], path[i + 1])[2] : 4); let r = R() * 4 | 0, w = v; for (let j = 0; j < r; j++) w = turn(w); let c = 0, z = w; while (z !== v) { z = turn(z); c++; } need += c; B[y * cols + x] = w; }); if (need < path.length * .7 || flow(B, cols, rows, s).has((rows - 1) * cols + e) && B[(rows - 1) * cols + e] & 4) continue; return { B, s, e, need, path }; }
  }
  function flow(B, cols, rows, s) { const got = new Map(); if (!(B[s] & 1)) return got; got.set(s, 0); const Q = [s]; while (Q.length) { const c = Q.shift(), x = c % cols, y = c / cols | 0; for (const [dx, dy, a, b] of DIR) { const X = x + dx, Y = y + dy, n = Y * cols + X; if (B[c] & a && X >= 0 && Y >= 0 && X < cols && Y < rows && B[n] & b && !got.has(n)) { got.set(n, got.get(c) + 1); Q.push(n); } } } return got; }
  function pipes(C) {
    const { W, H, k, lv, man } = C, cols = lv < 2 ? 3 : lv < 6 ? 4 : 5, rows = lv < 1 ? 4 : lv < 4 ? 5 : 6, z = Math.min((W - 40 * k) / cols, (H * .56) / rows, 84 * k), G = board(cols, rows), { B, s, e } = G, x0 = (W - z * cols) / 2, y0 = H * .5 - z * rows / 2 - 6 * k, ang = B.map(() => 0); let wet = flow(B, cols, rows, s), taps = 0, won = 0, way = null; const star = () => { const x = taps - G.need; return x <= Math.max(4, G.need * .4) ? 3 : x <= G.need * 1.2 ? 2 : 1; }; man.x = W * .16; man.y = H * .97; man.z = .9;
    const spot = c => [x0 + (c % cols + .5) * z, y0 + ((c / cols | 0) + .5) * z];
    return { star, bare: 1, go: () => won ? 1 : Math.min(.74, wet.size / G.path.length * .8), score: () => taps, G, spot, cols, rows, turn,
      down(x, y) { if (won) return; const a = Math.floor((x - x0) / z), b = Math.floor((y - y0) / z); if (a < 0 || b < 0 || a >= cols || b >= rows) return; const c = b * cols + a, was = wet.size; B[c] = turn(B[c]); ang[c] = -1; taps++; C.set(taps); Sound.dig(); Sound.buzz(8); wet = flow(B, cols, rows, s); if (wet.size > was) Sound.glow(Math.min(9, wet.size - 1)); const end = (rows - 1) * cols + e; if (wet.has(end) && B[end] & 4) { won = .01; way = []; let n = end; while (n !== s) { way.unshift(n); const d = wet.get(n), X = n % cols, Y = n / cols | 0; n = DIR.map(([dx, dy, p, q]) => [Y * cols + dy * cols + X + dx, p, q, X + dx, Y + dy]).find(([m, p, q, u, v]) => u >= 0 && v >= 0 && u < cols && v < rows && B[n] & p && B[m] & q && wet.get(m) === d - 1)[0]; } way.unshift(s); Sound.big(); C.hero.act('joy'); C.end(star(), 1.9); } },
      tick(dt) { for (let i = 0; i < ang.length; i++) ang[i] = Math.min(0, ang[i] + dt * 7); }, after(dt) { this.tick(dt); if (won) won += dt; },
      draw(g) {
        const P = px(); g.fillStyle = 'rgba(28,48,40,.42)'; g.fillRect(0, 0, W, H); pen(g, 2); g.fillStyle = P ? '#6f7a6c' : '#8a9484'; g.beginPath(); g.roundRect(x0 - 10 * k, y0 - 10 * k, z * cols + 20 * k, z * rows + 20 * k, P ? 0 : 14 * k); g.fill(); g.stroke();
        const [sx] = spot(s), [ex] = spot(e), yb = y0 + z * rows; const pipe = (x, a, b, c) => { g.lineCap = 'butt'; g.strokeStyle = P ? '#3c4a42' : '#56645a'; g.lineWidth = z * .36; g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); g.strokeStyle = c; g.lineWidth = z * .22; g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); }, BLUE = P ? '#4fc6d8' : '#6fd0dc'; pipe(sx, y0 - 26 * k, y0, BLUE); pipe(ex, yb, yb + 22 * k, won ? BLUE : '#39443d'); C.pic(g, 'fount', sx, y0 - 14 * k, 74 * k, { foot: 1 }); if (won) glow(g, ex, yb + 40 * k, 80 * k, 'rgba(255,236,150,.95)'); C.pic(g, 'stonechest', ex, yb + 76 * k - (won ? Math.abs(Math.sin(C.t * 9)) * 8 * k : 0), 68 * k, { foot: 1 });
        B.forEach((v, c) => { const [x, y] = spot(c), on = wet.has(c); g.save(); g.translate(x, y); if (Pics.fit(g, 'tile', 0, 0, z * .97, z * .97) === false) { g.fillStyle = '#a7b19c'; g.fillRect(-z * .47, -z * .47, z * .94, z * .94); } g.rotate(ang[c] * Math.PI / 2); g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [col, w] of [[P ? '#3c4a42' : '#56645a', .36], [on ? BLUE : (P ? '#8f9a86' : '#a3ab98'), .22]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = z * w; for (const [dx, dy, a] of DIR) if (v & a) { g.beginPath(); g.moveTo(0, 0); g.lineTo(dx * z * .485, dy * z * .485); g.stroke(); } g.beginPath(); g.arc(0, 0, z * w / 2, 0, TAU); g.fill(); } if (on) { g.fillStyle = 'rgba(255,255,255,.75)'; oval(g, Math.sin(C.t * 3 + c) * z * .05, Math.cos(C.t * 2 + c) * z * .05, z * .045, z * .03); } g.restore(); });
        if (won && way) { const u = clamp(won / 1.5, 0, 1) * (way.length - 1), i = Math.min(way.length - 2, u | 0), [ax, ay] = spot(way[i]), [bx, by] = spot(way[i + 1]); C.fish(g, ax + (bx - ax) * (u - i), ay + (by - ay) * (u - i), z * .74, bx < ax ? -1 : 1); }
      } };
  }

  // ---------- 달빛 호수: 별자리 잇기 ----------
  // [이름, 별의 자리, 선]. 모두 한붓에 그려진다(홀수 별이 없거나 둘)
  const SKY = [
    ['물고기', [[.06, .5], [.36, .2], [.36, .8], [.66, .5], [.95, .22], [.95, .78]], [[0, 1], [1, 3], [3, 2], [2, 0], [3, 4], [4, 5], [5, 3]]],
    ['돛단배', [[.05, .62], [.95, .62], [.74, .92], [.26, .92], [.5, .06]], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 0], [4, 1]]],
    ['나비', [[.5, .5], [.1, .12], [.1, .86], [.9, .12], [.9, .86]], [[0, 1], [1, 2], [2, 0], [0, 3], [3, 4], [4, 0]]],
    ['초롱', [[.2, .95], [.8, .95], [.8, .4], [.2, .4], [.5, .05]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]]],
    ['베타', [[.04, .5], [.32, .2], [.32, .8], [.56, .5], [.8, .06], [.97, .5], [.8, .94]], [[0, 1], [1, 3], [3, 2], [2, 0], [1, 2], [3, 4], [4, 5], [5, 6], [6, 3]]],
    ['별', [[.5, .03], [.79, .94], [.03, .37], [.97, .37], [.21, .94]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]],
    ['산', [[.5, .06], [.03, .93], [.97, .93], [.265, .495], [.735, .495], [.5, .93]], [[0, 3], [3, 1], [1, 5], [5, 2], [2, 4], [4, 0], [3, 4], [4, 5], [5, 3]]],
    ['수정', [[.5, .02], [.1, .35], [.9, .35], [.5, .52], [.5, .97]], [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [0, 3]]],
    ['꽃', [[.5, .02], [.96, .37], [.79, .94], [.21, .94], [.04, .37]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]]];
  const odd = Q => { const d = Q[1].map((_, i) => Q[2].filter(e => e.includes(i)).length), o = d.map((n, i) => n % 2 ? i : -1).filter(i => i >= 0); return o; };
  function stars(C) {
    const { W, H, k, lv, man } = C, top = Math.max(0, Math.min(3, lv >> 1)), set = mix([0, 1, 2, 3, 4, 5, 6, 7, 8].slice(top, top + 5)).slice(0, 3).sort((a, b) => SKY[a][2].length - SKY[b][2].length), box = { w: Math.min(W * .74, 300 * k), h: Math.min(H * .4, 270 * k) }; box.x = (W - box.w) / 2; box.y = H * .2; let no = 0, Q = SKY[set[0]], at = -1, used = [], trail = [], finger = null, miss = 0, bad = 0, done = 0, pulse = 0; man.x = W * .5; man.y = H * .95; man.z = .85;
    const P = i => [box.x + Q[1][i][0] * box.w, box.y + Q[1][i][1] * box.h], star = () => miss === 0 ? 3 : miss <= 2 ? 2 : 1, near = (x, y, r) => { let b = -1, m = r; Q[1].forEach((_, i) => { const [a, c] = P(i), d = Math.hypot(a - x, c - y); if (d < m) { m = d; b = i; } }); return b; }, edge = (a, b) => Q[2].findIndex((e, i) => !used.includes(i) && e.includes(a) && e.includes(b));
    function step(i) {
      if (i < 0 || i === at) return; if (at < 0) { at = i; trail = [i]; Sound.glow(0); Sound.buzz(8); pulse = 1; return; } const e = edge(at, i); if (e < 0) return; used.push(e); trail.push(i); at = i; Sound.glow(Math.min(9, used.length)); Sound.buzz(10); C.spark(...P(i), '#fff6c8', 6);
      if (used.length === Q[2].length) { done = 1.15; finger = null; Sound.good(); C.say(Q[0] + '자리', W / 2, box.y - 14 * k, '#fff2a8', 1.2); C.set(no + 1); Q[1].forEach((_, i) => C.spark(...P(i), '#fff6c8', 7)); if (no === 2) { C.hero.act('joy'); C.end(star(), 1.9); } } else if (!Q[2].some((e, n) => !used.includes(n) && e.includes(at))) { miss++; bad = .75; Sound.no(); Sound.buzz(40); C.say('길이 막혔어요', W / 2, box.y + box.h + 40 * k, '#ffc0ae'); }
    }
    return { star, bare: 1, go: () => (no + used.length / Q[2].length) / 3, score: () => no + (used.length ? 1 : 0), get Q() { return Q; }, P, get no() { return no; }, get busy() { return done > 0 || bad > 0; },
      down(x, y) { if (done || bad) return; const i = near(x, y, 46 * k); if (i < 0) { finger = [x, y]; return; } if (used.length && edge(at, i) < 0 && i !== at) return; if (!used.length) { at = -1; } step(i); finger = [x, y]; }, move(x, y) { if (done || bad) return; finger = [x, y]; if (at >= 0) step(near(x, y, 27 * k)); }, up() { finger = null; if (!used.length) at = -1; },
      tick(dt) { pulse = Math.max(0, pulse - dt * 2); if (bad && (bad -= dt) <= 0) { bad = 0; used = []; trail = []; at = -1; } if (done && (done -= dt) <= 0) { done = 0; no++; Q = SKY[set[no]]; used = []; trail = []; at = -1; } }, after() {},
      draw(g) {
        const t = C.t; const s = g.createRadialGradient(W / 2, box.y + box.h / 2, 20, W / 2, box.y + box.h / 2, W * .75); s.addColorStop(0, 'rgba(14,20,58,.72)'); s.addColorStop(1, 'rgba(14,20,58,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.lineCap = 'round'; Q[2].forEach((e, i) => { const [a, b] = P(e[0]), [c, d] = P(e[1]), on = used.includes(i); g.strokeStyle = on ? bad ? '#ff9c86' : '#fff0a0' : 'rgba(214,226,255,.42)'; g.lineWidth = (on ? 6 : 3) * k; g.setLineDash(on ? [] : [3 * k, 9 * k]); if (on) { g.shadowColor = '#ffe27a'; g.shadowBlur = px() ? 0 : 10; } g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.shadowBlur = 0; }); g.setLineDash([]);
        if (finger && at >= 0) { const [a, b] = P(at); g.strokeStyle = 'rgba(255,240,160,.65)'; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(a, b); g.lineTo(...finger); g.stroke(); } const O = odd(Q), hint = lv < 3 && !used.length && O.length; Q[1].forEach((_, i) => { const [x, y] = P(i), here = i === at, z = (30 + Math.sin(t * 3 + i * 2) * 3 + (here ? 12 : 0) + (hint && O.includes(i) ? 9 + 5 * Math.sin(t * 6) : 0) + (done || no === 2 && used.length === Q[2].length ? 6 : 0)) * k; glow(g, x, y, z * 1.25, `rgba(255,248,200,${here ? .95 : .6})`); C.pic(g, 'fallen', x, y, z); });
        if (used.length === Q[2].length && no === 2) C.fish(g, W / 2, H * .77, 128 * k, 1); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i++) { g.fillStyle = i < no || i === no && used.length === Q[2].length ? '#ffe27a' : 'rgba(255,255,255,.35)'; oval(g, W / 2 + (i - 1) * 22 * k, box.y + box.h + 62 * k, 6 * k, 6 * k); }
      } };
  }

  // 장소 고르는 창의 한 줄: 무엇을 하는 곳인지와 가장 많이 받은 별
  const tag = id => { const o = LIST[id], r = look(id); return o ? el('span', { class: 'feat', 'aria-label': o.name + (r ? `, 별 ${r.star}개` : '') }, o.name, r && r.star ? el('i', {}, '★'.repeat(r.star)) : null) : null; };
  // 고르는 창에 놓는 놀이 그림. [그림, 가운데에서 벗어난 x, y, 크기, 기울기] (모두 칸의 크기에 대한 비율)
  const PIC = { field: [['rice', .02, .14, .72], ['sparrow', .2, .2, .46], ['sparrowfly', -.2, -.2, .5]], lotus: [['pad', -.12, .2, .64], ['pad', .2, -.12, .44], ['lotusopen', -.1, .02, .4]], forest: [['squirrel', -.08, -.1, .6], ['nut', .24, .02, .26, .4], ['nut', .1, .3, .3, -.3]], nipa: [['shell', -.12, .02, .56], ['crab', .18, .2, .44]], marsh: [['treefrog', -.06, .12, .66], ['note1', .24, -.2, .36]], falls: [], ruins: [['stonelit', .02, .18, .62], ['stonetile', -.1, -.14, .56]], lake: [['fallen', -.22, .16, .34], ['fallen', .04, -.2, .4], ['fallen', .26, .14, .3]] };
  function pic(id, w = 62) {
    const c = el('canvas', { width: w * 2, height: w * 2, style: `width:${w}px;height:${w}px` }), q = w * 2; Scenes.late(c, g => { g.clearRect(0, 0, q, q); if (id === 'falls') { g.strokeStyle = '#6cc3d4'; g.lineWidth = q * .05; g.lineCap = 'round'; for (const [y, a] of [[.72, 0], [.84, 1.5]]) { g.beginPath(); for (let x = .16; x <= .85; x += .03) g.lineTo(x * q, (y + .025 * Math.sin(x * 26 + a)) * q); g.stroke(); } } if (id === 'falls') { g.save(); g.translate(q * .5, q * .52); g.rotate(-.08); g.strokeStyle = View.style === 'px' ? '#3a2a22' : '#5a3b26'; g.lineWidth = q * .022; for (let i = 0; i < 4; i++) { g.fillStyle = ['#c08a50', '#b07a44', '#c99659', '#a9713d'][i]; g.beginPath(); g.roundRect(-q * .36, (i * .095 - .1) * q, q * .72, q * .1, q * .05); g.fill(); g.stroke(); } g.fillStyle = '#ead9a8'; for (const x of [-.24, .19]) { g.beginPath(); g.rect(x * q, -q * .115, q * .05, q * .41); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(0, -q * .1); g.lineTo(0, -q * .4); g.stroke(); g.fillStyle = '#e07a5f'; g.beginPath(); g.moveTo(q * .01, -q * .4); g.lineTo(q * .22, -q * .29); g.lineTo(q * .01, -q * .2); g.closePath(); g.fill(); g.stroke(); g.restore(); } if (id === 'lake') { g.strokeStyle = '#f7e7a0'; g.lineWidth = q * .03; g.setLineDash([q * .05, q * .04]); g.beginPath(); for (const [, x, y] of PIC.lake) g.lineTo((.5 + x) * q, (.5 + y) * q); g.stroke(); g.setLineDash([]); } for (const [k, x, y, s, turn] of PIC[id] || []) { g.save(); g.translate((.5 + x) * q, (.5 + y) * q); Pics.draw(g, k, s * q, { turn: turn || 0 }); g.restore(); } }); return c;
  }
  const medal = id => { const r = look(id); return r && r.star ? el('i', {}, '★'.repeat(r.star)) : null; };
  return { LIST, PIC, pic, medal, start, due, tag, refresh, SKY, odd, board, flow, turn, leave: () => { live = null; }, get live() { return live; } };
})();
if (typeof module !== 'undefined') module.exports = Scenic;
