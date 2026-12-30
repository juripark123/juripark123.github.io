// 물길 달리기: 물길이 위에서 내려오고 베타는 세 갈래 길을 옮겨 다닌다. 좌우로 짧게 밀거나 톡 누르면 한 칸. 손은 아래쪽에 있어 앞길을 가리지 않는다(12-30 주리)
// 고리를 이어 지날수록 빨라지고, 부딪혀도 잠깐 느려질 뿐이다
// S.stream = { 물길: { v: 2, best: 가장 빠른 때(초), star: 가장 많이 받은 별, run: 그때 지나온 자리, was: 옆으로 달리던 예전 길의 기록 } }
const Stream = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px';
  // slow에서 시작해 끝으로 갈수록 most까지 빨라진다. two: 두 칸을 옮기는 고리가 나올 몫, bar: 돌이 나올 몫, shut: 있던 길까지 막을 몫
  const COURSE = [
    { id: 'brook', name: '봄 시냇물', text: '넓은 물길이에요. 고리를 따라 미끄러져요', len: 9200, gap: 440, slow: 300, most: 420, two: 0, bar: .45, shut: 0, rocks: ['pad1', 'pad3', 'pad2'], seed: 11 },
    { id: 'rapid', name: '바위 여울', text: '바위 사이를 요리조리 빠져나가요', len: 12400, gap: 430, slow: 340, most: 500, two: .25, bar: .8, shut: .5, rocks: ['boulder', 'wetrock', 'boulder'], seed: 29 },
    { id: 'night', name: '달밤 물길', text: '캄캄한 물속을 내 베타의 빛으로 밝히며 가요', len: 11600, gap: 430, slow: 320, most: 470, two: .2, bar: .65, shut: .4, rocks: ['pad6', 'boulder', 'stump'], seed: 47, dark: 1 }];
  const rec = () => S().stream = S().stream || {}, starOf = id => (rec()[id] || {}).star || 0, can = i => !i || Play.sum(rec()[COURSE[i - 1].id]) > 0, mine = id => { const r = rec()[id]; return r && r.v === 2 && r.best ? r : null; };
  // 레벨 2부터의 물길. 같은 레벨이면 늘 같은 길이다
  const harder = (c, L) => { if (L < 2) return c; const h = Play.hard(L); return { ...c, slow: c.slow * (1 + .9 * h), most: c.most * (1 + .9 * h), two: Math.min(.7, c.two + .45 * h), bar: Math.min(1, c.bar + .6 * h), shut: Math.min(.95, c.shut + .6 * h), seed: c.seed + L * 1009 }; };
  const dice = s => () => { s = s * 16807 % 2147483647; return s / 2147483647; };
  // 물길은 번호로 정해져 있어 늘 같다. 그래야 내 기록과 겨룰 수 있다. 돌은 다음 고리로 가는 길을 막지 않는다
  function lay(c) {
    const r = dice(c.seed), L = [], N = []; let n = 1, far = 0; r();
    for (let x = 620; x < c.len - 260; x += c.gap) { N.push(n); const jump = !far && N.length > 4 && n !== 1 && r() < c.two; far = jump; n = jump ? 2 - n : n === 1 ? r() < .2 ? 1 : r() < .5 ? 0 : 2 : r() < .3 ? n : 1; }
    N.forEach((n, i) => {
      const x = 620 + i * c.gap, to = N[i + 1] ?? n; L.push({ k: 'ring', x, lane: n }); if (i === N.length - 1) return;
      for (let j = 1; j < 4; j++) L.push({ k: 'pearl', x: x + c.gap * (.42 + j * .12), lane: to, i: j });
      const stone = (lane, at) => L.push({ k: 'rock', id: c.rocks[r() * c.rocks.length | 0], x: x + c.gap * at, lane, turn: r() * 6 }), free = [0, 1, 2].filter(q => q !== to && q !== n && (q - n) * (q - to) > 0);
      if (i > 1 && r() < c.bar && free.length) stone(free[r() * free.length | 0], .5);
      if (i > 3 && to !== n && r() < c.shut) stone(n, .7);
    });
    return L;
  }
  // 하루의 첫 판만 코인을 받는다
  const settle = () => Home.ui();
  // 위에서 본 물길 그림을 위아래로 번갈아 뒤집어 이음매 없이 잇는다
  function river(g, w, h, a, tint) { const th = Math.round(w * a.h / a.w); for (let y = 0, i = 0; y < h; y += th, i++) { g.save(); g.translate(0, y); if (i % 2) { g.translate(0, th); g.scale(1, -1); } g.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, w, th + .5); g.restore(); } if (tint) tint(g, w, h); return th; }
  const hoop = (g, x, y, r, front) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 2); Pics.ring(g, 0, 0, r, front); g.restore(); };
  // 기록 찾기: 레벨 고르는 창이 쓴다
  const me = c => Object.assign(() => rec()[c.id], { unit: '초', up: o => delete o.run });
  function run(f, c0) {
    const LV = Play.rise(me(c0), o => delete o.run), r0 = rec()[c0.id], low = !!(r0 && r0.at), c = harder(c0, LV);
    Home.arena(f, .34); if (Sound.glow) Sound.ambient(c.dark ? 'sea-lake' : 'play'); const app = $('#app'), old = low ? Play.old1(r0) : mine(c.id), sea = Play.water(Play.round('stream')), m = stage.me; let d = 0, v = c.slow, t = 0, wait = .35, row = 0, bump = 0, rings = 0, over = false, last = 0, shine = 0, ghost = old && old.run, log = [], ahead = 0, gone = false, wake = 0, vx = 0, shade = null;
    const L = lay(c), all = L.filter(o => o.k === 'ring').length, [bg, back] = ['fx', 'fx'].map((n, i) => { const e = document.createElement('canvas'); e.className = n; stage.box.insertBefore(e, i ? stage.mateC : stage.decoB); return e; }); let bw = 0, bh = 0, long = 0, cell = 1, press = null;
    const k = () => (stage.u || stage.w) / 390, LX = n => stage.w * .5 + (n - 1) * Math.min(stage.w * .3, 150 * k()), LINE = .56, X = o => LX(o.lane), Y = o => stage.h * LINE - (o.x - d) * k(), RR = () => 60 * k(), ROCK = () => 92 * k(), HIT = () => 37 * k();
    const scene = () => {
      const a = Pics.art('top-river'); if (!a) return; bw = stage.w; bh = stage.h; const D = Math.min(1.5, devicePixelRatio || 1); long = Math.round(bw * a.h / a.w) * 2; bg.width = Math.round(bw * D); bg.height = Math.round((bh + long) * D); bg.style.width = bw + 'px'; bg.style.height = bh + long + 'px'; const g = bg.getContext('2d'); g.scale(D, D); g.imageSmoothingEnabled = !px(); const th = long / 2;
      const one = document.createElement('canvas'); one.width = Math.round(bw * D); one.height = Math.round(th * D); const q = one.getContext('2d'); q.imageSmoothingEnabled = !px(); q.drawImage(a.im, a.x, a.y, a.w, a.h, 0, 0, one.width, one.height); if (sea !== 'field' && !(c.dark && sea === 'lake')) Land.grade(q, one.width, one.height, sea, true); river(g, bw, bh + long, { im: one, x: 0, y: 0, w: one.width, h: one.height }, (g, w, h) => { g.fillStyle = 'rgba(18,74,88,.2)'; g.fillRect(0, 0, w, h); });   // 물을 조금 가라앉혀 베타와 고리가 또렷하게 보이게 한다
    };
    const top = new Above(f), SZ = () => .27 * k(), seen = top.paint(document.createElement('canvas').getContext('2d'), 0, 0, SZ()), nose = () => seen ? top.noseAt(SZ()) : Idle.snout(stage); stage.hideMe = seen ? 1 : 0;   /* 그래픽 연결을 하나 더 못 여는 폰에서는 예전 모습 그대로 */
    app.classList.add('upstream'); m.x = LX(1); m.y = stage.h * .62; m.face = 1; scene();
    const clean = () => { stage.on = {}; stage.goal = null; m.pace = 1; m.roll = 0; stage.hideMe = 0; top.done(); app.classList.remove('upstream'); bg.remove(); back.remove(); }, quit = () => { if (over) return; over = true; clean(); Home.enter(); settle(); };
    const ring = (g, o, front) => { const x = X(o), y = Y(o), r = RR(); g.globalAlpha = o.miss ? .35 : 1; hoop(g, x, y, r, front); if (o.got && front) { g.globalAlpha = .5; g.lineWidth = 5; g.strokeStyle = '#fff3c4'; g.beginPath(); g.ellipse(x, y, r, r * .36, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; };
    const rock = (g, o) => { g.save(); g.translate(X(o), Y(o)); Pics.draw(g, o.id, ROCK(), /^pad/.test(o.id) ? { turn: o.turn } : {}); g.restore(); };
    const past = () => { const q = t / .25, i = Math.floor(q), a = i * 2; if (a + 3 >= ghost.length) return null; const u = q - i; return [ghost[a] + (ghost[a + 2] - ghost[a]) * u, (ghost[a + 1] + (ghost[a + 3] - ghost[a + 1]) * u) / 1000]; };
    // 가장 빨랐던 나의 그림자. 옆 자리는 길의 번호(0~2)로 적는다
    function echo(g) {
      if (!ghost || ghost.length < 8 || !seen) return; const p = past(); if (!p) return; if (!shade && t > .1) { shade = document.createElement('canvas'); shade.width = shade.height = Math.round(top.reach * 2 * SZ() * top.size); top.paint(shade.getContext('2d'), shade.width / 2, shade.width / 2, SZ()); } if (!shade) return; const z = shade.width, x = LX(p[1]), y = m.y - (p[0] - d) * k(), h = stage.h;
      if (y > -z / 2 && y < h + z / 2) { g.save(); g.globalAlpha = c.dark ? .5 : .38; g.drawImage(shade, x - z / 2, y - z / 2, z, z); g.restore(); }
      const now = d > p[0] ? 1 : -1; if (t > 2 && ahead && now !== ahead) { if (now > 0) { Sound.good(); shine = 1; stage.splash(m.x, m.y, 12, 'rgba(255,223,122,.9)'); } } if (t > 1) ahead = now;
    }
    const seat = () => 1 + (m.x - LX(1)) / (LX(2) - LX(1)), step = n => { if (over) return; const to = Math.max(0, Math.min(2, cell + n)); if (to !== cell) { cell = to; Sound.dash(); } };
    const hud = Play.hud(quit, null, old && old.best + '초', { lv: LV, marks: [Math.ceil(all * .6), Math.ceil(all * .9)], gain: { k: 'stream', L: LV, at: [0, Math.ceil(all * .6), Math.ceil(all * .9)], unit: '고리', end: 1 } }); Play.tip('stream3', '좌우로 짧게 밀거나 톡 눌러요', 'side');
    stage.on = { idle: false, tap: () => true, step, down: x => { press = { x, end: x, dir: 0 }; return true; },
      // 한 번 밀면 한 칸. 손을 떼지 않고 되돌리면 다시 한 칸, 아주 길게 밀면 두 칸
      drag: x => { const p = press; if (!p) return; const u = k(); if (!p.dir) { if (Math.abs(x - p.x) > 22 * u) { p.dir = Math.sign(x - p.x); p.x = p.end = x; step(p.dir); } return; } if ((x - p.end) * p.dir > 0) p.end = x; if ((x - p.x) * p.dir > 110 * u) { p.x = x; step(p.dir); } else if ((p.end - x) * p.dir > 26 * u) { p.dir = -p.dir; p.x = p.end = x; step(p.dir); } },
      drop: () => { const p = press; press = null; if (p && !p.dir) step(p.x < stage.w / 2 ? -1 : 1); },
      next: () => { const o = L.find(o => o.k === 'ring' && !o.got && !o.miss); return o ? o.lane - cell : 0; }, get now() { return { L, d, v, t, cell, rings, all, row, y: Y, line: m.y - nose() }; },
      tick: dt => {
        if (over) return; if (bw !== stage.w || bh !== stage.h) scene(); swim(dt); m.pace = 1 + v / 260;
        if (wait > 0) { wait -= dt; return; } t += dt; bump = Math.max(0, bump - dt); shine = Math.max(0, shine - dt * 2);
        const want = c.slow + (c.most - c.slow) * Math.min(1, d / c.len * 1.15) + Math.min(row, 12) * 5; v += (want - v) * dt * (v > want ? .9 : 2.2); if (log.length / 2 <= t / .25) log.push(Math.round(d), Math.round(seat() * 1000)); d += v * dt; const nx = m.x, ny = m.y - nose();
        for (const o of L) {
          if (o.done) continue; const x = X(o), y = Y(o); if (y < -80 * k()) continue; if (y > stage.h + 80 * k()) { o.done = 1; continue; }
          if (o.k === 'ring' && !o.got && !o.miss && y >= ny) { if (Math.abs(x - nx) < 74 * k()) { o.got = 1; rings++; row++; shine = 1; v += 30; Sound.glow ? Sound.glow(Math.min(9, row)) : Sound.pop(); Sound.buzz(12); Juice.ring(x, y, 60 + Math.min(row, 10) * 5, '#ffe48a', 5 + Math.min(row, 6)); Juice.burst(x, y, 6 + Math.min(row, 10), { v: 150 + row * 8, up: 0 }); Sound.heat(Math.min(1, row / 10)); if (row > 1) Juice.say('×' + row, x, y - 58 * k(), { c: '#ffe48a', z: .9 + Math.min(row, 10) * .05, t: .5 }); if (row === 5 || row === 10 || row === 15 || row === 20) Juice.cheer(row / 5 - 1); } else { o.miss = 1; if (row > 2) Sound.hmm(2); row = 0; Sound.heat(0); } }
          if (o.k === 'pearl' && !o.got && Math.hypot(x - nx, y - ny) < 42 * k()) { o.got = 1; v += 6; Sound.tick(o.i * .25); Juice.burst(x, y, 4, { v: 90, r: 5, life: .4, col: ['#fff', '#fff6cf'] }); }
          if (o.k === 'rock' && !bump && !o.hit && Math.hypot(x - m.x, (y - m.y) * .9) < HIT()) { bump = 1; o.hit = 1; row = 0; v = 120; Juice.shake(.9); Juice.stop(70); Sound.heat(0); Juice.say('콩!', x, y - 40 * k(), { c: '#ffc0ae', z: 1.3 }); vx += (m.x < x ? -1 : 1) * 420 * k(); Sound.bonk ? Sound.bonk() : Sound.dash(); Sound.buzz(40); stage.splash((x + m.x) / 2, (y + m.y) / 2, 12); }
          // 돌 바로 옆을 스치면 물살을 타고 조금 빨라진다
          if (o.k === 'rock' && !o.hit && !o.near && y > m.y) { o.near = 1; if (Math.abs(x - m.x) < 98 * k()) { v += 50; Sound.dash(); Juice.say('아슬아슬!', m.x, m.y - 80 * k(), { c: '#c9f7d4', z: 1.1 }); } }
        }
        const s = Math.floor(t * 5); if (s !== last) { last = s; hud.set(rings, 1 - d / c.len); }
        if (v > 360 && (wake += dt * (v - 300) / 9) > 1) { wake = 0; Juice.burst(m.x + (Math.random() - .5) * 26 * k(), m.y + 62 * k(), 1, { kind: 'dot', col: ['#fff', '#d8f3f7', '#ffe9a8'], v: 60, up: 0, fall: 0, r: 7, life: .5 }); } if (d >= c.len) finish();
      },
      under: () => {
        if (gone) return; if (long) bg.style.transform = `translate3d(0,${(d * k()) % long - long}px,0)`;
        const w = Math.round(stage.w), h = Math.round(stage.h), D = Math.min(2, devicePixelRatio || 1), g = back.getContext('2d'); if (back.width !== Math.round(w * D) || back.height !== Math.round(h * D)) { back.width = Math.round(w * D); back.height = Math.round(h * D); back.style.width = w + 'px'; back.style.height = h + 'px'; } g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = !px();
        // 물살 줄기: 빠를수록 길다
        g.strokeStyle = px() ? 'rgba(214,247,250,.4)' : 'rgba(255,255,255,.5)'; g.lineCap = px() ? 'butt' : 'round'; for (let i = 0; i < 14; i++) { const y = (d * k() * (1.1 + i % 3 * .25) + i * 97) % (h + 160) - 160, x = w * (.08 + (i * .37 % 1) * .84); g.lineWidth = 1.5 + i % 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + v * .26); g.stroke(); }
        if (d > c.len - 900) { const y = h * LINE - (c.len - d) * k(), z = w / 16; for (let j = 0; j < 16; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#fff8e4' : '#c8493f'; g.fillRect(j * z, y + i * 11, z + .5, 11); } }
        for (const o of L) { const y = Y(o); if (y < -120 || y > h + 120) continue; if (o.k === 'ring') ring(g, o, false); if (o.k === 'rock' && !c.dark) rock(g, o); }
        echo(g); if (seen) top.paint(g, m.x, m.y, SZ(), { shadow: 9 * k() }); Land.air(g, w, h, sea, t);
      },
      draw: g => {
        if (gone) return; const w = stage.w, h = stage.h; if (c.dark) { const r = (125 + shine * 55 + 5 * Math.sin(stage.t * 3)) * k(), y = m.y - 40 * k(), q = g.createRadialGradient(m.x, y, r * .35, m.x, y, r * 1.6); q.addColorStop(0, 'rgba(8,16,40,0)'); q.addColorStop(1, 'rgba(8,16,40,.74)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
        for (const o of L) { const y = Y(o); if (y < -80 || y > h + 80) continue; const x = X(o); if (o.k === 'rock' && c.dark) { g.globalAlpha = .82; rock(g, o); g.globalAlpha = 1; }
          if (o.k === 'ring') { if (c.dark) { ring(g, o, false); const R = 84 * k(), q = g.createRadialGradient(x, y, 4, x, y, R); q.addColorStop(0, 'rgba(255,229,154,.34)'); q.addColorStop(1, 'rgba(255,229,154,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } ring(g, o, true); }
          if (o.k === 'pearl' && !o.got) { g.save(); g.translate(x, y); Pics.draw(g, 'pearl', 15 * k()); g.restore(); } }
      } };
    // 베타를 고른 길 가운데로 옮긴다. 앞뒤 자리는 늘 같다
    function swim(dt) { const u = k(), fast = 760 * u, to = Math.max(-fast, Math.min(fast, (LX(cell) - m.x) * 12)); vx += (to - vx) * (1 - Math.exp(-dt * 24)); m.x += vx * dt; m.y = stage.h * .62; m.vx = m.vy = 0; m.rush = m.dash = null; m.face = 1; stage.goal = null; const a = -Math.PI / 2 + Math.max(-.6, Math.min(.6, vx / (620 * u))); m.roll = a; if (seen) top.swim(dt, a, Math.min(1.2, v / 420)); }
    // 결승선을 지나 조금 더 미끄러져 간 뒤 결과가 나온다
    function finish() { if (over) return; over = true; const good = old && +t.toFixed(1) < old.best; Juice.party(); Sound.buzz(40); log.push(Math.round(d), Math.round(seat() * 1000)); Juice.end(good ? '새 기록!' : '도착!', leave, { time: 1.15, good, y: .5, go: dt => { v *= Math.exp(-1.3 * dt); d += v * dt; swim(dt); } }); }
    function leave() {
      gone = true; clean(); const star = rings >= all * .9 ? 3 : rings >= all * .6 ? 2 : 1, fast = +t.toFixed(1), best = !old || fast < old.best, had = rec()[c.id], first = !had, was = had && (had.v === 2 ? had.was : { best: had.best, run: had.run }); if (low) Play.again1(had, best ? fast : old.best); else rec()[c.id] = { ...(had && had.L ? { L: had.L, past: had.past } : {}), v: 2, run: best || !ghost ? log : ghost, best: best ? fast : old.best, star: Math.max(star, had ? had.star || 0 : 0), ...(was ? { was } : {}) }; Core.love(f, 1); Core.save(); Home.enter(); const i = COURSE.indexOf(c0), coin = Play.pay('stream', star, f, LV); Core.save();
      Play.result({ name: c.name, lv: LV, f, star, big: `${rings} / ${all} · ${fast}초`, best: best && !!old, top: (best ? fast : old.best) + '초', coin, goal: star < 3 ? [rings, [Math.ceil(all * .6), Math.ceil(all * .9)], '개'] : null, line: first && COURSE[i + 1] ? el('p', { style: 'text-align:center' }, `새 물길: ${COURSE[i + 1].name}`) : null, again: () => run(f, c0) });
    }
  }
  // 놀이 카드와 물길 고르는 창의 그림: 위에서 본 물길에 고리와 돌
  function card(g, w, h, c = COURSE[0], fish) {
    const a = Pics.art('top-river'); if (a) river(g, w, h, a); const R = w * .1, at = (n, y) => [w * (.2 + n * .3), h * y]; c.rocks.slice(0, 2).forEach((id, j) => { const [x, y] = at(j ? 0 : 2, j ? .26 : .7); g.save(); g.translate(x, y); Pics.draw(g, id, w * .2); g.restore(); }); [[1, .56], [2, .2]].forEach(([n, y]) => { const [x, q] = at(n, y); hoop(g, x, q, R, false); }); if (fish) fish(...at(1, .62)); [[1, .56], [2, .2]].forEach(([n, y]) => { const [x, q] = at(n, y); hoop(g, x, q, R, true); });
  }
  function open() {
    const f = Home.cur(); if (Health.sick(f)) return toast('나을 때까지는 푹 쉬어요. 다른 베타와 놀아요');
    if (!can(1)) return run(f, COURSE[0]);                         // 처음에는 고를 것 없이 바로 달린다
    const p = sheet('물길 달리기', el('div', { class: 'pgrid' }, COURSE.map((c, i) => { const r = rec()[c.id], q = el('canvas', { width: 300, height: 190 }); Scenes.late(q, g => { g.imageSmoothingEnabled = !px(); View.water('field')(g, 300, 190); card(g, 300, 190, c); if (c.dark || !can(i)) { g.fillStyle = 'rgba(8,16,40,.6)'; g.fillRect(0, 0, 300, 190); } }); return el('button', { class: 'pcard', disabled: can(i) ? null : '', onclick: () => { Sound.tap(); p.close(); run(f, c); } }, q, el('b', {}, c.name), r ? Play.badge(Play.now(r), Play.chooser(me(c), '초', () => { p.close(); run(f, c); })) : el('small', can(i) ? {} : { class: 'why' }, can(i) ? '' : `${COURSE[i - 1].name}에서 별을 받으면 열려요`)); })));
  }
  return { open, run, lay, card, COURSE };
})();
