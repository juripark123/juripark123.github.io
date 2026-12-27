// 물길 달리기: 물살이 베타를 앞으로 밀어 준다. 손가락으로 위아래를 정해 고리를 지나고 돌과 나무를 피한다. 부딪혀도 잠깐 느려질 뿐이다.
// S.stream = { 물길: { best: 가장 빠른 때(초), star: 가장 많이 받은 별 } }
const Stream = (() => {
  const S = () => Core.S, TAU = Math.PI * 2, px = () => View.style === 'px', RUN = 270, FAST = 560;
  const COURSE = [
    { id: 'brook', name: '봄 시냇물', text: '넓고 느린 물길이에요. 고리를 따라 미끄러져요', water: 'field', len: 9200, gap: 440, bar: .35, rocks: ['bigrock', 'pebble', 'lily'], seed: 11, par: 27 },
    { id: 'rapid', name: '바위 여울', text: '돌과 나무 사이를 요리조리 빠져나가요', water: 'canal', len: 12400, gap: 420, bar: .75, rocks: ['bigrock', 'seiryu', 'drift', 'stump'], seed: 29, par: 35 },
    { id: 'night', name: '달밤 물길', text: '캄캄한 물속을 내 베타의 빛으로 밝히며 가요', water: 'canal', len: 11600, gap: 430, bar: .6, rocks: ['seiryu', 'stump', 'lantern', 'drift'], seed: 47, par: 36, dark: 1 }];
  const rec = () => S().stream = S().stream || {}, starOf = id => (rec()[id] || {}).star || 0, can = i => !i || starOf(COURSE[i - 1].id) > 0;
  const dice = s => () => { s = s * 16807 % 2147483647; return s / 2147483647; };
  // 물길은 번호로 정해져 있어 늘 같다. 그래야 내 기록과 겨룰 수 있다
  function lay(c) {
    const r = dice(c.seed), L = []; let y = .45, i = 0;
    for (let x = 620; x < c.len - 260; x += c.gap, i++) {
      y = Math.max(.24, Math.min(.72, y + (r() - .5) * .52)); L.push({ k: 'ring', x, y });
      for (let j = 1; j < 4; j++) L.push({ k: 'pearl', x: x + c.gap * (.16 + j * .1), y, i: j });
      if (i > 0 && r() < c.bar) { const low = y < .47, id = c.rocks[r() * c.rocks.length | 0], up = id === 'lily'; L.push({ k: 'rock', id: up && !low || up ? 'lily' : id, x: x + c.gap * .62, y: up ? .13 : low ? .84 : .2, top: !up && !low, r: .1 + r() * .035 }); }
    }
    return L;
  }
  // 하루의 첫 판만 코인을 받는다
  const settle = () => Home.ui();
  function run(f, c) {
    Home.arena(f, .34); if (Sound.glow) Sound.ambient(c.dark ? 'sea-lake' : 'play'); const old = rec()[c.id], sea = Play.water(Play.round('stream')); let d = 0, v = FAST + 60, t = 0, wait = .2, row = 0, bump = 0, rings = 0, over = false, last = 0, finger = null, shine = 0, ghost = old && old.run, log = [], ahead = 0, gone = false, wake = 0, shade = ghost && ghost.length > 7 ? View.snap(f, 150, 112) : null;
    const L = lay(c), all = L.filter(o => o.k === 'ring').length, layers = ['bg', 'fx'].map((n, i) => { const e = document.createElement('canvas'); e.className = n; stage.box.insertBefore(e, i ? stage.mateC : stage.decoB); return e; }), [bg, back] = layers, art = {};
    c.rocks.forEach(id => art[id] = World.pic(id, 130, 'decor', 1)); let bw = 0, bh = 0;
    const scene = () => { bw = stage.w; bh = stage.h; bg.width = Math.round(bw * 4); bg.height = Math.round(bh); bg.style.width = bw * 4 + 'px'; bg.style.height = bh + 'px'; const g = bg.getContext('2d'), one = document.createElement('canvas'), W = Math.round(bw * 1.5); one.width = W; one.height = bg.height; const q = one.getContext('2d'); q.imageSmoothingEnabled = !px(); View.water(c.water)(q, W, bh); if (sea !== 'field' && !(c.dark && sea === 'lake')) Land.grade(q, W, bh, sea, true);
      for (let i = 0; i < 3; i++) { g.save(); g.translate(i * W, 0); if (i % 2) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(one, 0, 0); g.restore(); } };   // 그림을 번갈아 뒤집어 이음매 없이 이어 붙인다
    scene(); stage.me.x = stage.w * .28; stage.me.face = 1;
    const k = () => (stage.u || stage.w) / 390, X = o => stage.w * .36 + (o.x - d) * k(), Y = o => stage.h * o.y;
    const clean = () => { stage.on = {}; stage.goal = null; stage.me.pace = 1; layers.forEach(e => e.remove()); }, quit = () => { if (over) return; over = true; clean(); Home.enter(); settle(); };
    const ringHalf = (g, o, front) => { const x = X(o), y = Y(o), ry = 50 * k(); g.globalAlpha = o.miss ? .35 : 1; const art = Pics.ring(g, x, y, ry, front); if (art && o.got && front) { g.globalAlpha = .5; g.lineWidth = 5; g.strokeStyle = '#fff3c4'; g.beginPath(); g.ellipse(x, y, ry * .36, ry, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; if (art) return; g.lineCap = 'round'; const go = () => { g.beginPath(); g.ellipse(x, y, ry * .32, ry, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); g.stroke(); }; g.globalAlpha = o.miss ? .35 : 1; g.strokeStyle = px() ? '#22303f' : 'rgba(74,52,26,.75)'; g.lineWidth = px() ? 11 : 9; go(); g.strokeStyle = o.got ? '#fff3c4' : front ? '#f2c14e' : '#c98f2f'; g.lineWidth = px() ? 6 : 6; go(); g.globalAlpha = 1; };
    const past = () => { const q = t / .25, i = Math.floor(q), a = i * 2; if (a + 3 >= ghost.length) return null; const u = q - i; return [ghost[a] + (ghost[a + 2] - ghost[a]) * u, (ghost[a + 1] + (ghost[a + 3] - ghost[a + 1]) * u) / 1000]; };
    function echo(g) {
      if (!shade) return; const p = past(); if (!p) return; const m = stage.me, z = 150 * k(), x = m.x + (p[0] - d) * k(), y = p[1] * stage.h, w = stage.w;
      if (x > -z / 2 && x < w + z / 2) { g.save(); g.globalAlpha = c.dark ? .5 : .38; g.drawImage(shade, x - z / 2, y - z * .373, z, z * .747); g.restore(); }
      const now = d > p[0] ? 1 : -1; if (t > 2 && ahead && now !== ahead) { if (now > 0) { Sound.good(); shine = 1; stage.splash(m.x, m.y, 12, 'rgba(255,223,122,.9)'); } } if (t > 1) ahead = now;
    }
    const hud = Play.hud(quit, null, old && old.best + '초', { marks: [Math.ceil(all * .6), Math.ceil(all * .9)], gain: { k: 'stream', at: [0, Math.ceil(all * .6), Math.ceil(all * .9)], unit: '고리', end: 1 } }); Play.tip('stream', '위아래로 끌어 고리를 지나고 돌을 피해요', 'updown');
    stage.on = { idle: false, down: (x, y) => { finger = y; return true; }, drag: (x, y) => { finger = y; }, tap: () => true, next: () => { const o = L.find(o => o.k === 'ring' && !o.got && !o.miss); return o ? Y(o) : stage.h * .45; },
      tick: dt => {
        if (over) return; const m = stage.me; m.face = 1; stage.goal = [stage.w * .3 + Idle.snout(stage), finger == null ? stage.h * .45 : finger]; m.pace = 1 + v / 260;
        if (wait > 0) { wait -= dt; return; } t += dt; bump = Math.max(0, bump - dt); shine = Math.max(0, shine - dt * 2); v += (RUN - v) * dt * (v > RUN ? .4 : 3); if (log.length / 2 <= t / .25) log.push(Math.round(d), Math.round(stage.me.y / stage.h * 1000)); d += v * dt; const p = stage.mouth();
        for (const o of L) {
          const x = X(o); if (o.done || x > stage.w) continue; if (x < -80) { o.done = 1; continue; } const y = Y(o);
          if (o.k === 'ring' && !o.got && !o.miss && x <= p[0]) { if (Math.abs(y - p[1]) < 58 * k()) { o.got = 1; rings++; row++; shine = 1; v = Math.min(FAST + Math.min(row, 10) * 14, v + 95 + Math.min(row, 10) * 5); Sound.glow ? Sound.glow(Math.min(9, row)) : Sound.pop(); Sound.buzz(12); Juice.ring(x, y, 60 + Math.min(row, 10) * 5, '#ffe48a', 5 + Math.min(row, 6)); Juice.burst(x, y, 6 + Math.min(row, 10), { v: 150 + row * 8, up: 0 }); Sound.heat(Math.min(1, row / 10)); if (row > 1) Juice.say('×' + row, x, y - 58 * k(), { c: '#ffe48a', z: .9 + Math.min(row, 10) * .05, t: .5 }); if (row === 5 || row === 10 || row === 15 || row === 20) Juice.cheer(row / 5 - 1); } else { o.miss = 1; if (row > 2) Sound.hmm(2); row = 0; Sound.heat(0); } }
          if (o.k === 'pearl' && !o.got && Math.hypot(x - p[0], y - p[1]) < 30 * k()) { o.got = 1; v = Math.min(FAST, v + 16); Sound.tick(o.i * .25); Juice.burst(x, y, 4, { v: 90, r: 5, life: .4, col: ['#fff', '#fff6cf'] }); }
          if (o.k === 'rock' && !bump && Math.hypot(x - m.x, (y - m.y) * .9) < o.r * stage.h * .62 + 24 * k()) { bump = 1; o.hit = 1; row = 0; v = 110; Juice.shake(.9); Juice.stop(70); Sound.heat(0); Juice.say('콩!', x, y - 40 * k(), { c: '#ffc0ae', z: 1.3 }); m.vy += (m.y < y ? -1 : 1) * 260 * k(); Sound.bonk ? Sound.bonk() : Sound.dash(); Sound.buzz(40); stage.splash((x + m.x) / 2, (y + m.y) / 2, 12); }
          // 돌 가까이를 스치면 물살을 타고 조금 빨라진다
          if (o.k === 'rock' && !o.hit && !o.near && x < m.x) { o.near = 1; const q = Math.hypot(0, (y - m.y) * .9) - o.r * stage.h * .62 - 24 * k(); if (q < 34 * k()) { v = Math.min(FAST + 60, v + 80); Sound.dash(); Juice.say('아슬아슬!', m.x, m.y - 50 * k(), { c: '#c9f7d4', z: 1.1 }); } }
        }
        const s = Math.floor(t * 5); if (s !== last) { last = s; hud.set(rings, 1 - d / c.len); }
        if (v > 380 && (wake += dt * (v - 330) / 9) > 1) { wake = 0; Juice.burst(m.x - 62 * k(), m.y + (Math.random() - .5) * 26 * k(), 1, { kind: 'dot', col: ['#fff', '#d8f3f7', '#ffe9a8'], v: 60, up: 0, fall: 0, r: 7, life: .5 }); } if (d >= c.len) finish();
      },
      under: () => {
        if (gone) return; if (bw !== stage.w || bh !== stage.h) scene(); const off = (d * k() * .8) % (Math.round(bw * 1.5) * 2); bg.style.transform = `translate3d(${-off}px,0,0)`;
        const w = Math.round(stage.w), h = Math.round(stage.h), g = back.getContext('2d'); if (back.width !== w || back.height !== h) { back.width = w; back.height = h; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = !px();
        // 물살 줄기: 빠를수록 길다
        g.strokeStyle = px() ? 'rgba(214,247,250,.4)' : 'rgba(255,255,255,.5)'; g.lineCap = px() ? 'butt' : 'round'; for (let i = 0; i < 12; i++) { const x = w - ((d * k() * (1.1 + i % 3 * .25) + i * 97) % (w + 160)), y = h * (.12 + (i * .37 % 1) * .78); g.lineWidth = 1.5 + i % 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + v * .28, y); g.stroke(); }
        for (const o of L) { const x = X(o); if (x < -120 || x > w + 120) continue; if (o.k === 'ring') ringHalf(g, o, false); if (o.k === 'rock') { const z = o.r * h * 2.5, y = Y(o); g.save(); g.translate(x, y); if (o.top) g.scale(1, -1); g.drawImage(art[o.id], -z / 2, -z / 2, z, z); g.restore(); } }
        echo(g); Land.air(g, w, h, sea, t);
        if (d > c.len - 700) { const x = stage.w * .36 + (c.len - d) * k(); for (let j = 0; j < 16; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#fff8e4' : '#c8493f'; g.fillRect(x + i * 11, h * .1 + j * h * .05, 11, h * .05); } }
      },
      draw: g => {
        if (gone) return; const m = stage.me, w = stage.w, h = stage.h; if (c.dark) { const r = (105 + shine * 55 + 5 * Math.sin(stage.t * 3)) * k(), q = g.createRadialGradient(m.x + 20 * k(), m.y, r * .35, m.x + 20 * k(), m.y, r * 1.5); q.addColorStop(0, 'rgba(8,16,40,0)'); q.addColorStop(1, 'rgba(8,16,40,.78)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
        for (const o of L) { const x = X(o); if (x < -60 || x > w + 60) continue; const y = Y(o); if (o.k === 'ring') { if (c.dark) { ringHalf(g, o, false); const R = 74 * k(), q = g.createRadialGradient(x, y, 4, x, y, R); q.addColorStop(0, 'rgba(255,229,154,.34)'); q.addColorStop(1, 'rgba(255,229,154,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } ringHalf(g, o, true); }
          if (o.k === 'pearl' && !o.got) { const r = 5.5 * k(); { g.save(); g.translate(x, y); const art = Pics.draw(g, 'pearl', r * 2.7); g.restore(); if (art) continue; } g.fillStyle = '#fff6da'; g.strokeStyle = px() ? '#22303f' : 'rgba(110,84,50,.6)'; g.lineWidth = px() ? 2.5 : 1.3; if (px()) { g.fillRect(x - r, y - r, r * 2, r * 2); g.strokeRect(x - r, y - r, r * 2, r * 2); } else { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); } } }
      } };
    // 결승선을 지나 조금 더 미끄러져 간 뒤 결과가 나온다
    function finish() { if (over) return; over = true; const good = old && +t.toFixed(1) < old.best; Juice.party(); Sound.buzz(40); log.push(Math.round(d), Math.round(stage.me.y / stage.h * 1000)); Juice.end(good ? '새 기록!' : '도착!', leave, { time: 1.15, good, go: dt => { v *= Math.exp(-1.3 * dt); d += v * dt; stage.goal = [stage.w * .3 + Idle.snout(stage), stage.h * .45]; } }); }
    function leave() {
      gone = true; clean(); const star = rings >= all * .9 ? 3 : rings >= all * .6 ? 2 : 1, fast = +t.toFixed(1), best = !old || fast < old.best, first = !old; rec()[c.id] = { run: best || !ghost ? log : ghost, best: best ? fast : old.best, star: Math.max(star, old ? old.star : 0) }; Core.love(f, 1); Core.save(); Home.enter(); const i = COURSE.indexOf(c), coin = Play.pay('stream', star, f); Core.save();
      Play.result({ name: c.name, f, star, big: `${rings} / ${all} · ${fast}초`, best: best && !first, top: rec()[c.id].best + '초', coin, goal: star < 3 ? [rings, [Math.ceil(all * .6), Math.ceil(all * .9)], '개'] : null, line: first && COURSE[i + 1] ? el('p', { style: 'text-align:center' }, `새 물길: ${COURSE[i + 1].name}`) : null, again: () => run(f, c) });
    }
  }
  function open() {
    const f = Home.cur(); if (Health.sick(f)) return toast('나을 때까지는 푹 쉬어요. 다른 베타와 놀아요');
    if (!can(1)) return run(f, COURSE[0]);                         // 처음에는 고를 것 없이 바로 달린다
    const p = sheet('물길 달리기', el('div', { class: 'pgrid' }, COURSE.map((c, i) => { const r = rec()[c.id], q = el('canvas', { width: 300, height: 190 }); Scenes.late(q, g => { g.imageSmoothingEnabled = !px(); View.water(c.water)(g, 300, 190); c.rocks.forEach((id, j) => g.drawImage(World.pic(id, 100), 10 + j * 72, j % 2 ? 6 : 92, 96, 96)); if (c.dark || !can(i)) { g.fillStyle = 'rgba(8,16,40,.6)'; g.fillRect(0, 0, 300, 190); } }); return el('button', { class: 'pcard', disabled: can(i) ? null : '', onclick: () => { Sound.tap(); p.close(); run(f, c); } }, q, el('b', {}, c.name), el('small', {}, r ? Play.stars(r.star) : '')); })));
  }
  return { open, run, lay, COURSE };
})();
